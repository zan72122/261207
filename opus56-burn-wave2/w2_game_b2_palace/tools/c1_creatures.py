"""生き物：B2 の部品を軽くし、頭が +z の姿のまま、真上寄りの陽の光で頂点へ焼く（どちらを向いても破綻しないように）→ $W2TMP/cr_*.npz"""
from common import *; from orient import orient
from scene import LIGHTS, ENV
CR = dict(seahorseG=('海馬金', .0016, .010), seahorseL=('海馬藤', .0016, .010), anthiasA=('anthias0', .0065, .02), anthiasB=('anthias1', .0065, .02), silver=('silver0f', .007, .02), tangA=('tang0', .0045, .02), tangB=('tang1f', .0065, .02), butterfly=('butter0', .0032, .02), butterflyB=('butter1', .0032, .02), angel=('angel0', .003, .02), angelB=('angel1', .003, .02), veil=('veil1', .0035, .02), puffer=('puff0', .003, .02), manta=('鱏0', .0022, .03), turtle=('亀1', .0022, .02), jellyA=('海月1', .0042, .02), jellyB=('海月3', .0042, .02), whale=('鯨母', .0011, .01), calf=('鯨子', .0014, .01))
if __name__ == '__main__':
    t0 = time.time(); obs, m, L = world(); only = sys.argv[2:] ; spp = int(sys.argv[1]) if len(sys.argv) > 1 else 48; F = {}
    for k, (n, e, lift) in CR.items(): F[k] = [o for o in obs if o['name'] == n]
    lods([(o['path'], f'{TMP}/cr_{k}_{i}.tsg', CR[k][1]) for k in CR for i, o in enumerate(F[k])], tag='cr'); tick(t0, 'lod')
    P, N, I, S, R, ob, off, mi = [], [], [], [], [], [], [], {}; o_ = 0; MK = list(m); x = 0
    for k in CR:
        p0, n0, i0, s0, a = [], [], [], [], 0
        for i, o in enumerate(F[k]):
            q = read(f'{TMP}/cr_{k}_{i}.tsg'); sl = o.get('mats') or [o['mat']]; p0.append(q['P']); n0.append(q['N']); i0.append(q['I'].astype(np.int64) + a); mv = np.zeros(len(q['P']), int); mv[q['I'].ravel()] = np.repeat([MK.index(sl[z]) for z in q['S']], 3); s0.append(mv); a += len(q['P'])
            M = np.eye(3, 4, dtype=np.float32); M[0, 3] = x; f = f'{TMP}/crb_{k}_{i}.ins'; np.r_[M.ravel(), 1, 1, 1].astype(np.float32).tofile(f); ob.append(dict(file=o['path'], insts=f, **({'mats': o['mats']} if o.get('mats') else {'mat': o['mat']})))
        p0, n0 = np.concatenate(p0), np.concatenate(n0); v, n0, i0 = orient(p0, n0, np.concatenate(i0), 'or_' + k); p0 = p0[v]; F[k] = (p0, n0, i0, np.concatenate(s0)[v], x); print(k, len(p0), len(F[k][2]), end=' | '); x += 40
    print(); f = f'{TMP}/cr_sand.tsg'; write(f, np.array([[-300, -5, -300], [1100, -5, -300], [1100, -5, 300], [-300, -5, 300]], np.float32), np.tile([0, 1., 0], (4, 1)), np.tile([.34, .33, .36], (4, 1)), np.array([[0, 2, 1], [0, 3, 2]])); ob.append(dict(file=f, mat='sand')); s = scene(ob, m); s['lights'] = [dict(LIGHTS[0], p=[.05, .97, .24])]; s['env'] = {a: b for a, b in s['env'].items() if a != 'swell'}; s['env']['glow_dir'] = [0, 1, 0]
    pp = np.concatenate([F[k][0] + [F[k][4], 0, 0] for k in CR]); nn = np.concatenate([F[k][1] for k in CR]); ft = np.concatenate([np.full(len(F[k][0]), .0035) for k in CR]); lf = np.concatenate([np.full(len(F[k][0]), .004) for k in CR]); r = bake(s, pp, nn, spp, ft, lf, .06, 'cr'); tick(t0, 'bake', len(pp), 'ok', (r['k'] > 0).mean()); a = 0
    for k in CR:
        n = len(F[k][0]); sl = slice(a, a + n); a += n; np.savez(f'{TMP}/cr_{k}.npz', P=F[k][0], N=F[k][1], I=F[k][2], m=np.array(MK)[F[k][3]], c=r['c'][sl], s=r['s'][sl], a=r['a'][sl], ok=r['k'][sl] > 0)

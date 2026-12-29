"""焼いた光と形を、表示側が読む一つの入れ物に詰める。pack.py <場面の名> <出力.bin>
入れ物：[u32 見出しの長さ][見出し JSON][deflate の列…]。画像ファイルは使わない。"""
from kit import *
import zlib, struct, pickle
from concurrent.futures import ThreadPoolExecutor
name, outp = sys.argv[1:3]; D = f'{BUILD}/{name}'; B = D + '/bake'; P = pickle.load(open(D + '/scene.pkl', 'rb')); AT = P['atlas']; ms = P['meshes']; W = 35; NS = 8
MATS = ['marble', 'floor', 'porph', 'plaster', 'wood', 'stone', 'mosaic', 'terracotta', 'soil', 'stem', 'leaf', 'fruit', 'petal']
segs, meta = [], dict(idx={}, mats=MATS); jobs = []
def put(n, a): jobs.append((n, np.ascontiguousarray(a).tobytes(), a.dtype.str))
def oct16(n):
    n = np.nan_to_num(np.asarray(n, float)); l = np.linalg.norm(n, axis=1, keepdims=True); n = np.where(l > 1e-9, n / np.maximum(l, 1e-9), [0., 1., 0.]); s = np.abs(n).sum(1, keepdims=True); p = n / s; q = p[:, :2].copy(); neg = p[:, 2] < 0; q[neg] = (1 - np.abs(p[neg][:, 1::-1])) * np.where(p[neg][:, :2] >= 0, 1, -1); return np.round(q * 32000).astype('i2')
def split(a):  # バイトの桁ごとに並べると縮みやすい
    a = np.ascontiguousarray(a); k = a.dtype.itemsize; return a.view(np.uint8).reshape(-1, k).T.copy()
def delta(a, ax=0): d = a.copy(); s = [slice(None)] * a.ndim; s[ax] = slice(1, None); s2 = [slice(None)] * a.ndim; s2[ax] = slice(None, -1); d[tuple(s)] = a[tuple(s)] - a[tuple(s2)]; return d
# ================= 光 =================
lm = np.fromfile(B + '/slm.f32', 'f4').reshape(AT, AT, W); pos = np.fromfile(B + '/pos.f32', 'f4').reshape(AT, AT, 4); sun = np.fromfile(B + '/sun.u8', 'u1').reshape(AT * 2, AT * 2); vt = np.fromfile(B + '/svt.f32', 'f4').reshape(-1, W); vs = np.fromfile(B + '/svsun.f32', 'f4'); pt = np.fromfile(B + '/spt.f32', 'f4').reshape(-1, W); ptp = np.fromfile(D + '/points.f32', 'f4').reshape(-1, 6)
ok = pos[..., 3] > 0; HU = int(np.where(ok.any(1))[0].max()) + 2; HU = (HU + 7) // 8 * 8; lm, pos, ok = lm[:HU], pos[:HU], ok[:HU]; sun = sun[:HU * 2]
def smooth(lm, it=2):
    """粒をならす：同じ面で隣り合う点だけを、近さで重み付けて混ぜる"""
    p = pos[..., :3]; tex = np.full(ok.shape, 9.); 
    for ax in (0, 1): d = np.linalg.norm(np.roll(p, -1, ax) - p, axis=-1); d[~(ok & np.roll(ok, -1, ax))] = 9; tex = np.minimum(tex, d)
    tex = np.clip(tex, .004, .10)
    for _ in range(it):
        acc = lm * 1.; w = np.ones(ok.shape)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dy == dx == 0: continue
                q = np.roll(p, (dy, dx), (0, 1)); o2 = np.roll(ok, (dy, dx), (0, 1)); d = np.linalg.norm(q - p, axis=-1); k = np.where(ok & o2 & (d < tex * 2.2), 1. if dy == 0 or dx == 0 else .7, 0); acc += np.roll(lm, (dy, dx), (0, 1)) * k[..., None]; w += k
        lm = (acc / w[..., None]).astype('f4')
    return lm
lm = smooth(lm)
def dilate(a, m, it=3):
    a = a.copy(); m = m.copy()
    for _ in range(it):
        s = np.zeros_like(a); c = np.zeros(m.shape, 'f4')
        for ax, sh in ((0, 1), (0, -1), (1, 1), (1, -1)): k = np.roll(m, sh, ax); s += np.roll(a, sh, ax) * k[..., None]; c += k
        f = ~m & (c > 0); a[f] = s[f] / c[f][:, None]; m |= f
    return a
lm = dilate(lm, ok); pf = dilate(pos[..., :3], ok)
nv, npt = len(vt), len(pt); R = int(np.ceil((nv + npt) / AT)); HT = HU + R; ext = np.zeros((R * AT, W), 'f4'); ext[:nv] = vt; ext[nv:nv + npt] = pt; L = np.concatenate([lm, ext.reshape(R, AT, W)]); lo = np.array([-10., -1., -10.]); hi = np.array([10., 10., 10.])
pe = np.zeros((R * AT, 3)); vb = {l.split()[0]: [int(x) for x in l.split()[1:]] for l in open(B + '/vtx.txt')}
for m in ms:
    if m['name'] in vb:
        b, n, two = vb[m['name']]; V = m['V'] if m.get('inst') is None else (np.einsum('kij,nj->kni', m['inst'][:, :3, :3], m['V']) + m['inst'][:, None, :3, 3]).reshape(-1, 3); pe[b:b + n] = V; 
        if two: pe[b + n:b + 2 * n] = V
pe[nv:nv + npt] = ptp[:, :3]; PX = np.concatenate([pf, pe.reshape(R, AT, 3)]); Pq = np.clip(np.round((PX - lo) / (hi - lo) * 255), 0, 255).astype('u1'); vsun = np.zeros(R * AT, 'u1'); vsun[:nv] = np.round(vs * 255); A = np.concatenate([(ok * 255).astype('u1'), vsun.reshape(R, AT)])
put('pos', np.stack([delta(Pq[..., k], 1) for k in range(3)] + [A]))
# 土台は明るさを対数 12 bit、色味は緑との比
b = np.maximum(L[..., :3], 1e-4); Y = np.clip(np.round((np.log2(b[..., 1]) + 14) / 18 * 4095), 0, 4095).astype('u2'); rr = np.clip(np.round(b[..., 0] / b[..., 1] * 100), 0, 255).astype('u1'); bb = np.clip(np.round(b[..., 2] / b[..., 1] * 80), 0, 255).astype('u1')
dy = delta(Y.astype('i2'), 1); z = ((dy.astype('i4') << 1) ^ (dy.astype('i4') >> 15)).astype('u2'); put('baseY', split(z)); put('baseR', delta(rr, 1)); put('baseB', delta(bb, 1))
S = L[..., 3:].reshape(HT, AT, NS, 4); smax = np.array([np.quantile(S[..., c], .99995) for c in range(4)]) * 1.02; Q = np.clip(np.round(np.sqrt(np.clip(S / smax, 0, 1)) * 255), 0, 255).astype('u1')
for k in range(NS): put(f'slot{k}', np.stack([delta(Q[:, :, k, c], 1) for c in range(4)]))
put('sun', delta(sun, 1)); meta.update(AT=AT, HT=HT, HU=HU, smax=smax.tolist(), lo=lo.tolist(), hi=hi.tolist())
# 場の格子（計算側でも読む）
pr = json.load(open(D + '/probe.json')); meta['probe'] = dict(x=pr['x'], y=pr['y'], z=pr['z']); n = len(pr['x']) * len(pr['y']) * len(pr['z']) * 6; put('probe', pt[pr['at']:pr['at'] + n].astype('f2'))
# ================= 形 =================
lo2 = np.array([-10.2, -.5, -10.2]); ex2 = np.array([20.4, 11., 20.4]); meta['glo'] = lo2.tolist(); meta['gex'] = ex2.tolist()
G = [m for m in ms if m['kind'] == 'lm']; V = np.concatenate([m['V'] for m in G]); N_ = np.concatenate([m['N'] for m in G]); UV = np.concatenate([m['UV'] for m in G]); ST = np.concatenate([m['ST'] for m in G]); C = np.concatenate([m['C'] for m in G]); M = np.concatenate([np.full(len(m['V']), MATS.index(m['mat'])) for m in G]); I = []; b0 = 0; groups = []; ii = 0
for m in G: I.append(m['I'] + b0); b0 += len(m['V']); groups.append([m['name'], ii, len(m['I']) * 3, MATS.index(m['mat'])]); ii += len(m['I']) * 3
def putmesh(key, V, N_, I, C, M, lo, ex, UV=None, ST=None):
    # 三角形の並びに沿って頂点を並べ替える（GPU の使い回しと縮みのため）
    I = np.concatenate(I) if isinstance(I, list) else I; put(key + '.p', split(delta(np.round((V - lo) / ex * 65535).astype('u2')))); put(key + '.n', split(delta(oct16(N_)))); put(key + '.c', delta(np.concatenate([np.round(np.sqrt(np.clip(C, 0, 1)) * 255), np.broadcast_to(np.asarray(M).reshape(-1, 1), (len(V), 1))], 1).astype('u1')))
    if UV is not None: put(key + '.u', split(delta(np.round(UV * 32).astype('u2')))); put(key + '.s', split(delta(np.round(np.clip(ST + 40, 0, 80) / 80 * 65535).astype('u2'))))
    i = I.reshape(-1).astype('i4'); d = delta(i); put(key + '.i', split(((d << 1) ^ (d >> 31)).astype('u4'))); return dict(nv=len(V), ni=len(i))
meta['static'] = putmesh('st', V, N_, I, C, M, lo2, ex2, UV, ST); meta['groups'] = groups; inst = []
for m in ms:
    if m['kind'] == 'lm': continue
    V = m['V']; l, h = V.min(0), V.max(0); 
    if 'bud' in m['meta']: q = m['meta']['bud'][0]; l, h = np.minimum(l, q.min(0)), np.maximum(h, q.max(0))
    e = np.maximum(h - l, 1e-6); k = m['name']; r = putmesh('i_' + k, V, m['N'], m['I'], m['C'], np.full(len(V), MATS.index(m['mat'])), l, e); r.update(name=k, mat=MATS.index(m['mat']), lo=l.tolist(), ex=e.tolist(), two=m['two'], n=1 if m['inst'] is None else len(m['inst']))
    if k in vb: r['light'] = HU * AT + vb[k][0]; r['lm'] = 'vtx'
    else: r['light'] = HU * AT + nv + m['meta']['cube']; r['lm'] = 'cube'
    if m['inst'] is not None: put('i_' + k + '.m', split(delta(m['inst'][:, :3, :].reshape(-1, 12).astype('f4').view('u4')))); put('i_' + k + '.k', np.round(np.clip((m['icol'] if m['icol'] is not None else np.ones((len(m['inst']), 3))), 0, 1.99) * 127).astype('u1'))
    if 'bud' in m['meta']: q = m['meta']['bud']; put('i_' + k + '.p2', split(delta(np.round((q[0] - l) / e * 65535).astype('u2')))); put('i_' + k + '.n2', split(delta(oct16(q[1]))))
    inst.append(r)
meta['inst'] = inst; Lg = {k: np.asarray(v).tolist() for k, v in P['light'].items()}; meta['light'] = Lg; meta['tau'] = dict(leaf=lch(.42, .10, 125).tolist())
with ThreadPoolExecutor(4) as ex: zs = list(ex.map(lambda j: zlib.compress(j[1], 9), jobs))
o = 0; blob = []
for (n, raw, ty), z in zip(jobs, zs): meta['idx'][n] = [o, len(z), len(raw), ty]; blob.append(z); o += len(z)
h = json.dumps(meta, separators=(',', ':')).encode(); open(outp, 'wb').write(struct.pack('<I', len(h)) + h + b''.join(blob)); big = sorted(zip([len(z) for z in zs], [j[0] for j in jobs]), reverse=True)[:12]
print(f'光の地図 {AT}×{HT}、頂点の光 {nv}、点の光 {npt}、粒ならし後。大きさ {(o + len(h)) / 1e6:.1f} MB。上位: ' + ', '.join(f'{n} {s / 1e6:.2f}' for s, n in big)); print('上限', smax)

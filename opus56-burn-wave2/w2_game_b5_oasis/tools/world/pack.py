"""焼いた世界を、ゲームが読む入れ物に詰める。
使い方: python pack.py <作業フォルダ> <出力 assets>   → near.bin（近い物の原型）, far.bin（遠い町・都の原型）, objs.bin（物の表）, ground.bin, dune.bin, objs.json（照合用）"""
import sys, os, json, pickle, numpy as np, time
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..')); import mo; from packer import Pack, plane16, chan
OUT, DST = sys.argv[1:3]; t0 = time.time(); log = lambda *a: print('%.0fs' % (time.time() - t0), *a, flush=True)
B = pickle.load(open(os.path.join(OUT, 'baked.pkl'), 'rb')); PR, OBJ = B['PR'], B['OBJ']; MATS = json.load(open(os.path.join(HERE, 'mats.json'))); MI = {m: i for i, m in enumerate(MATS)}
CB = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], 'f8')
def oct8(n): s = np.abs(n).sum(1, keepdims=True); q = n / np.maximum(s, 1e-9); x, y = q[:, 0].copy(), q[:, 1].copy(); m = q[:, 2] < 0; x2 = (1 - np.abs(y)) * np.where(x >= 0, 1, -1); y2 = (1 - np.abs(x)) * np.where(y >= 0, 1, -1); return np.clip(np.round(np.stack([np.where(m, x2, x), np.where(m, y2, y)], 1) * 127), -127, 127).astype('i1').view('u1')
def quat(R):
    t = np.trace(R)
    if t > 0: s = np.sqrt(t + 1) * 2; return [(R[2, 1] - R[1, 2]) / s, (R[0, 2] - R[2, 0]) / s, (R[1, 0] - R[0, 1]) / s, s / 4]
    i = int(np.argmax(np.diag(R))); j, k = (i + 1) % 3, (i + 2) % 3; s = np.sqrt(max(1e-12, 1 + R[i, i] - R[j, j] - R[k, k])) * 2; q = [0, 0, 0, 0]; q[i] = s / 4; q[j] = (R[j, i] + R[i, j]) / s; q[k] = (R[k, i] + R[i, k]) / s; q[3] = (R[k, j] - R[j, k]) / s; return q
def verts(m, lo, ex, seed):
    """16バイト：位置 u16×3・部品 u16／法線 八面体 i8×2・AO・灯り／材質・明暗・揺れ・位相"""
    n = len(m['P']); o = np.zeros((n, 16), 'u1'); o[:, :8] = np.concatenate([np.round((m['P'] - lo) / ex * 65535).clip(0, 65535), m['Q'][:, None]], 1).astype('u2').view('u1'); o[:, 8:10] = oct8(m['N']); qz = lambda a, st: (np.round(a * 255 / st) * st).clip(0, 255); o[:, 10] = qz(m['ao'].clip(0, 1), 8); o[:, 11] = qz(np.sqrt(m['la'] / 4).clip(0, 1), 8); o[:, 12] = m['M']; o[:, 13] = qz((1 + .45 * np.clip(m['T'], -1.6, 1) - .25) / 1.25, 6); o[:, 14] = qz(m['w'].clip(0, 1), 8); return o
def emit(ms):
    """網の並びを整えて、頂点と索引を続けて書く"""
    V, I, rng, nv, ni = [], [], [], 0, 0
    for o, F in ms: f = mo.cache(F, len(o)); u = mo.fetch_order(f); rm = np.zeros(len(o), 'i8'); rm[u] = np.arange(len(u)); V.append(o[u]); I.append(rm[f] + nv); rng.append([ni, len(f)]); nv += len(u); ni += len(f)
    V = np.concatenate(V); I = np.concatenate(I).astype('u4'); return V, I, rng
def chunks(P, V, I): vs = [dict(P.raw(mo.enc_v(V[a:a + 262144])), c=int(min(262144, len(V) - a))) for a in range(0, len(V), 262144)]; st = 3 * 262144; ix = [dict(P.raw(mo.enc_i(I[a:a + st], int(I[a:a + st].max()) + 1)), c=int(min(st, len(I) - a))) for a in range(0, len(I), st)]; return vs, ix
KIND, kid = [], {}
for v in PR: kid[id(v)] = len(KIND); KIND.append(v['name'])
sizes = {}
for part in ('near', 'fine', 'far'):
    ms, meta, INS = [], [], []
    for v in PR:
        idx = v['farI'] if part == 'far' else v['near']
        if not len(idx): continue
        lvs = sorted(v['lv'])
        if part != 'far':
            use = [k for k in lvs if k <= 4 and len(v['lv'][k]['F'])]; fine = [k for k in use if k == 0 and len(v['lv'][0]['F']) > 60 and len(use) > 1]; use = fine if part == 'fine' else [k for k in use if k not in fine]
            if not use and part == 'fine': continue
        else: use = sorted({int(b) for b in v['base'][idx]} | {int(b) + 1 for b in v['base'][idx] if int(b) + 1 in lvs})  # 一段粗い形も入れ、軽い画質と映り込みで使う
        use = [k for k in use if len(v['lv'][k]['F'])] or [next(k for k in lvs if len(v['lv'][k]['F']))]; al = np.concatenate([v['lv'][k]['P'] for k in use]); lo, hi = al.min(0) - 1e-4, al.max(0) + 1e-4; ex = np.maximum(hi - lo, 65535 * (.004 if part == 'far' else .0005) / np.abs(v['scl'][idx]).max(1).mean()); e = dict(k=kid[id(v)], lo=[round(float(q), 4) for q in lo], ex=[round(float(q), 4) for q in ex], l=[], i=[len(INS), len(idx)], t=v['ty'], c=[round(float(q), 3) for q in (lo + hi) / 2], r=round(float(np.linalg.norm(hi - lo) / 2), 3))
        for k in use: m = v['lv'][k]; e['l'].append([int(k), len(ms), len(m['P'])]); ms.append((verts(m, lo, ex, 0), m['F']))
        meta.append(e)
        for i in idx: INS.append([*v['pos'][i], v['go'][i], *quat(v['R'][i]), *v['scl'][i], v['ilm'][i] if part != 'far' else v['base'][i], *v['X'][i][9:12], v['iam'][i] if part != 'far' else 1])
    V, I, rng = emit(ms)
    for e in meta: e['l'] = [[k, *rng[j]] for k, j, n in e['l']]
    if part == 'far':  # 段ごとの頂点の範囲も要る（読み込み時に展開するため）
        o = 0; vr = []
        for (a, F) in ms: vr.append([o, len(np.unique(F))]); o += vr[-1][1]
        j = 0
        for e in meta:
            for q in e['l']: q += vr[j]; j += 1
    P = Pack(); vs, ix = chunks(P, V, I); m = dict(protos=meta, v=vs, i=ix, nv=len(V), ni=len(I), **({} if part == 'fine' else dict(inst=P.add(np.array(INS, 'f4'))))); f = os.path.join(DST, part + '.bin'); sizes[part] = P.write(f, m); log(part, '頂点', len(V), '面', len(I) // 3, '原型', len(meta), '配置', len(INS))
# 物の表
n = len(OBJ); T = ['scatter', 'prop', 'door', 'house', 'character', 'window', 'tree', 'building', 'lamp', 'tower', 'bridge', 'shop', 'water']; kn = {}
for v in PR:
    for g in v['go']: kn[g] = kid[id(v)]
par = np.array([o.get('of', -1) + 1 for o in OBJ], 'u2'); kd = np.array([kn.get(i, kn.get(o.get('of', -1), 0)) for i, o in enumerate(OBJ)], 'u2'); ty = np.array([T.index(o['t']) for o in OBJ], 'u1'); vis = np.array([o.get('v', 1) for o in OBJ], 'u1'); MV = []; SUB = {}
for i, o in enumerate(OBJ):
    if o.get('mv'): q = o['mv']; a, d = CB @ np.array(q['axis_pos']), CB @ np.array(q['axis_dir']); MV.append([i, q['kind'], *[round(float(x), 3) for x in a], *[round(float(x), 3) for x in d], q.get('angle_deg', q.get('distance', q.get('dist', 1)))])
    if 'of' in o: SUB[i] = o['id'].split('.')[-1]
P = Pack(); m = dict(n=n, types=T, kinds=KIND, pos=P.add(np.array([o['p'] for o in OBJ], 'f4')), size=P.add(np.array([o['s'] for o in OBJ], 'f4')), yaw=P.add(np.array([o['y'] for o in OBJ], 'f4')), par=P.add(par), kind=P.add(kd), ty=P.add(ty), vis=P.add(vis), mv=MV, sub=SUB, lamps=P.add(B['LP'])); sizes['objs'] = P.write(os.path.join(DST, 'objs.bin'), m); json.dump([dict(i=i, id=o['id'], t=o['t'], k=o['k'], of=o.get('of'), v=o.get('v', 1), p=o['p'], s=o['s'], a=(o.get('it') or {}).get('action'), mv=(o.get('mv') or {}).get('kind')) for i, o in enumerate(OBJ)], open(os.path.join(OUT, 'objs.json'), 'w'), ensure_ascii=False)
# 地面
G = np.load(os.path.join(OUT, 'ground.npz')); P = Pack(); d, lo = plane16(G['near_h'], .002); q = lambda a, s: np.round(a.astype('f4') / s) * s
m = dict(near=dict(N=2048, c=.125, s=.002, lo=lo, d=P.add(d))); d, lo = plane16(np.maximum(B['surf'], -9), .002); m['surf'] = dict(N=512, c=.25, s=.002, lo=lo, d=P.add(d)); d, lo = plane16(B['top'], .02); m['top'] = dict(N=512, c=.25, s=.02, lo=lo, d=P.add(d)); d, lo = plane16(B['ceil'], .02); m['ceil'] = dict(N=512, c=.25, s=.02, lo=lo, d=P.add(d)); mh = nd.gaussian_filter(G['mid_h'], 1.)[::4, ::4]; d, lo = plane16(mh, .02); m['mid'] = dict(N=512, c=4., s=.02, lo=lo, d=P.add(d)); m['walk'] = dict(N=512, c=.25, d=P.add(np.packbits(B['ok'])))
cA, cB = G['cA'].copy(), G['cB'].copy(); cB[..., 3] = np.round(B['gao'].clip(0, 1) * 255); cA = q(cA, 4).clip(0, 255).astype('u1'); cB[..., :3] = q(cB[..., :3], 5).clip(0, 255).astype('u1'); cB[..., 3] = q(cB[..., 3], 3).clip(0, 255); m['cA'] = dict(N=1024, d=P.add(chan(cA))); m['cB'] = dict(N=1024, d=P.add(chan(cB))); m['lamp'] = dict(N=1024, d=P.add(chan(np.round(np.sqrt(B['gla'] / 4).clip(0, 1) * 127).astype('u1')[..., None])))
for k, vk in (('cmid', 'vmid'), ('cfar', 'vfar')): a = G[k]; r = np.stack([q(a[..., 0], 10), q(a[..., 2], 8), q(a[..., 3], 8), q(G[vk], 8)], -1).clip(0, 255).astype('u1'); m[k] = dict(N=r.shape[0], d=P.add(chan(r)))
sizes['ground'] = P.write(os.path.join(DST, 'ground.bin'), m); log('地面')
# 遠い砂丘の網：方角と距離で切り分ける
D = np.load(os.path.join(OUT, 'dune.npz')); dP, dN, dF = D['P'], D['N'], D['F']; c = dP[dF].mean(1); r = np.hypot(c[:, 0], c[:, 2]); a = ((np.arctan2(c[:, 0], -c[:, 2]) / (2 * np.pi)) % 1 * 24).astype(int); rb = np.digitize(r, [420, 1500, 5200]); key = rb * 24 + a; P = Pack(); L = []; tot = 0
for k in np.unique(key):
    f = dF[key == k]; u, inv = np.unique(f, return_inverse=True); p, nn = dP[u], dN[u]; f = mo.cache(inv.reshape(-1, 3), len(u)); od = mo.fetch_order(f); rm = np.zeros(len(u), 'i8'); rm[od] = np.arange(len(od)); f = rm[f]; p, nn = p[od], nn[od]; lo, hi = p.min(0), p.max(0); ex = np.maximum(hi - lo, 1e-3); o = np.zeros((len(p), 8), 'u1'); o[:, :6] = np.round((p - lo) / ex * 65535).astype('u2').view('u1'); o[:, 6:8] = oct8(nn); L.append(dict(lo=[round(float(x), 3) for x in lo], ex=[round(float(x), 3) for x in ex], v=dict(P.raw(mo.enc_v(o)), c=len(o)), i=dict(P.raw(mo.enc_i(f, len(o))), c=len(f)))); tot += len(f) // 3
sizes['dune'] = P.write(os.path.join(DST, 'dune.bin'), dict(parts=L)); log('砂丘', len(L), tot)
import zlib
for k in ('near', 'fine', 'far', 'objs', 'ground', 'dune'): f = os.path.join(DST, k + '.bin'); print(k, '%.2f MB → %.2f MB' % (sizes[k] / 1e6, len(zlib.compress(open(f, 'rb').read(), 6)) / 1e6))

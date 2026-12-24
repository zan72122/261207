"""近くで角ばって見えた珊瑚の作り直し：指珊瑚・こん棒珊瑚・脳珊瑚は元の部品から細かめの網を取り直し、イソギンチャクは触手 1 本ずつを先細りの帯にする。色は元の世界の中で焼く → refine.npz（a6 で元の粗い網と入れ替える）"""
from a3_cull import *
from kelp import coo_matrix, connected_components
from scipy.spatial import cKDTree
MESH = dict(clubA=1500, clubB=1500, fingA=1700, fingB=1300, fingC=1000, brainA=2500, brainB=2200, puff=0); ANE = ('aneA', 'aneB', 'aneC', 'aneD'); DN, DF = 4.4, 8.
def remesh(q, n):
    P, I = q['P'].astype(np.float32), q['I'].astype(np.uint32); sz = np.ptp(P, axis=0).max(); A = np.c_[q['N'], q['C']].astype(np.float32); lo, hi = 1e-5, .05
    for _ in range(11):
        e = np.sqrt(lo * hi); J, _r = simp([0, len(I)], I, P, A, [.05] * 3 + [.12] * 3, [e * sz], sloppy=0)
        if len(J) > n: lo = e
        else: hi = e; B = J
    return np.unique(B, return_inverse=True)
def tentacles(q, half):
    """網のかたまり（触手・台）ごとに、触手は 3 点の先細りの帯（3 三角。小さい株は本数を半分にして太く）、台はそのまま粗く"""
    P, I, N = q['P'].astype(float), q['I'].astype(np.int64), q['N']; u, r = np.unique(P.round(5), axis=0, return_inverse=True); w = r.reshape(-1); J = w[I]; _, l = connected_components(coo_matrix((np.ones(len(J) * 2), (np.r_[J[:, 0], J[:, 1]], np.r_[J[:, 1], J[:, 2]])), shape=(len(u),) * 2), directed=False); lt = l[J[:, 0]]; n = np.bincount(lt); V, F, NN = [], [], []; o = nt = 0; big = n.argmax() if n.max() > 1.5 * np.median(n[n > 0]) else -1
    for a in np.flatnonzero(n):
        x = np.unique(P[I[lt == a]].reshape(-1, 3), axis=0)
        if a == big:
            Ib = I[lt == a].astype(np.uint32); B, _r = simp([0, len(Ib)], Ib, P.astype(np.float32), N.astype(np.float32), [.02] * 3, [.02], sloppy=1); g, f = np.unique(B, return_inverse=True); V.append(P[g]); NN.append(N[g]); F.append(f.reshape(-1, 3) + o); o += len(g); continue
        c = x.mean(0); h = np.linalg.norm(x - [0, x[:, 1].min(), 0], axis=1); y = x @ np.linalg.svd(x - c, full_matrices=False)[2][0]; y = y if x[y.argmax()][1] + np.hypot(*x[y.argmax()][[0, 2]]) > x[y.argmin()][1] + np.hypot(*x[y.argmin()][[0, 2]]) else -y; e = np.quantile(y, [0, .5, 1]); m = [x[np.abs(y - v) <= max(np.ptp(y) * .12, 1e-4)].mean(0) for v in e]; rr = np.linalg.norm(x[np.abs(y - e[1]) <= np.ptp(y) * .12] - m[1], axis=1).max(); t = m[2] - m[0]; s = np.cross([m[1][0], 0, m[1][2]], [0, 1, 0]); s = np.cross(t, np.cross(s, t)); s /= max(np.linalg.norm(s), 1e-9); k = np.cross(s, t); k /= max(np.linalg.norm(k), 1e-9); k = k if k[1] > 0 else -k; tip = m[2] + t / np.linalg.norm(t) * rr * 1.6; nt += 1
        if half and nt % 2: continue
        rr *= 1.45 if half else 1; X = np.array([m[0] - s * rr * 1.25, m[0] + s * rr * 1.25, m[1] - s * rr * 1.3, m[1] + s * rr * 1.3, tip]); V.append(X); NN.append(np.array([k - s * .6, k + s * .6] * 2 + [k])); F.append(np.array([[0, 1, 3], [0, 3, 2], [2, 3, 4]]) + o); o += 5
    return np.concatenate(V), np.concatenate(NN), np.concatenate(F)
if __name__ == '__main__':
    t0 = time.time(); spp = int(sys.argv[1]); dry = len(sys.argv) > 2; O, m, L, tr = world2(); MK = list(m); z = np.load(f'{TMP}/m1.npz'); nm, D = z['names'], z['D']; c0 = {}; PP, NN, KK, II, n = [], [], [], [], 0; st = {}
    for k, (j, i) in enumerate(nm):
        o = O[j]; a = o['name']; dk = float(D[k, 0])
        if dk > DF or not (MESH.get(a) or a in ANE): continue
        near = dk < DN; key = (a, near); M = o['M'][i].astype(float); s = np.cbrt(abs(np.linalg.det(M[:, :3])))
        if a in ANE:
            if dk > DN: continue
            near = s > .40; key = (a, near)
        if key not in c0:
            q = read(o['path'])
            if a in ANE: c0[key] = tentacles(q, not near)
            else: g, f = remesh(q, MESH[a] if near else MESH[a] // 5); c0[key] = (q['P'][g].astype(float), q['N'][g].astype(float), f.reshape(-1, 3))
        V, N, F = c0[key]; PP.append(V @ M[:, :3].T + M[:, 3]); NN.append(N @ M[:, :3].T / s); KK.append(np.full(len(V), k)); II.append(F + n); n += len(V); st[a] = st.get(a, 0) + len(F)
    P, N, K, I = np.concatenate(PP).astype(np.float32), np.concatenate(NN).astype(np.float32), np.concatenate(KK), np.concatenate(II); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); print('株', len(PP), '三角', len(I), st, {k: len(v[2]) for k, v in c0.items()})
    if dry: sys.exit()
    from a6_final import smooth_irr, lum
    ane = np.isin(np.array([O[nm[k][0]]['name'] in ANE for k in range(len(nm))])[K], True); s = scene(sceneobs(O), m); q = bake(s, P, N, spp, .008, .006, .05, 'rf'); ok = (q['k'] > 0) & (q['c'].sum(1) > 1e-3); print('当たらず', (~ok).mean(), 'いそぎんちゃく', (~ok)[ane].mean()); c, sn = smooth_irr(I, N, q['c'], q['s'], q['a'], ok, 1); bad = ~np.isfinite(c).all(1) | (c.sum(1) < 1e-3); T = cKDTree(P[~bad]); _, ii = T.query(P[bad]); c[bad] = c[~bad][ii]; sn[bad] = sn[~bad][ii]
    np.savez(f'{TMP}/refine.npz', P=P, N=N, K=K, I=I, c=c, lit=np.clip(lum(sn) / np.maximum(lum(c), 1e-5), 0, 1).astype(np.float32), mat=np.full(len(P), MK.index('coral')), R=np.unique(K)); print('色', c.mean(0).round(3)); tick(t0, 'done')

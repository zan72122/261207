"""ウミウチワ（s3 の扇 3 種）：面を減らすと細い横糸（1 株 約 1,000 本）が消えて「筋だけ」になるので、近くの株の横糸と細い枝を、扇の面に沿った軽い帯として戻す。色は元の世界の中で焼く → fans.npz（a6 で網へ足す）"""
from a3_cull import *
from scipy.spatial import cKDTree
def lattice(q, keep, wide, rg):
    """元の曲線 → 帯（区間ごとの両端・半径・色）。横糸は 1 区間、枝は曲がりに合わせて数区間"""
    X, off = q['CP'].astype(float), q['off'].astype(int); A = []
    for a, b in zip(off[:-1], off[1:]):
        x = X[a:b]; L = np.linalg.norm(np.diff(x[:, :3], axis=0), axis=1).sum(); r = x[:, 3].mean()
        if r > .011: continue                       # 太い枝は今の網に残っている
        link = L < .06
        if link and rg.random() > keep: continue
        n = 1 if link else int(np.clip(round(L / .07), 1, 9)); i = np.round(np.linspace(0, len(x) - 1, n + 1)).astype(int); i = np.unique(i)
        for u, v in zip(i[:-1], i[1:]): A.append(np.r_[x[u, :3], x[v, :3], max(x[u, 3], .0036) * (wide if link else 1.1), max(x[v, 3], .0036) * (wide if link else 1.1)])
    return np.array(A)
if __name__ == '__main__':
    t0 = time.time(); D1, D2, spp = float(sys.argv[1]), float(sys.argv[2]), int(sys.argv[3]); O, m, L, tr = world2(); MK = list(m); z = np.load(f'{TMP}/m1.npz'); nm, D = z['names'], z['D']; rg = np.random.default_rng(3); PP, NN, KK, II, n = [], [], [], [], 0; dry = len(sys.argv) > 4; T = []
    for k, (j, i) in enumerate(nm):
        o = O[j]
        if o['name'] not in ('fanA', 'fanB', 'fanC'): continue
        dk = D[k, 0]; T.append((o['name'], round(float(dk), 1)))
        if dk > D2: continue
        A = lattice(read(o['path']), 1. if dk < D1 else .5, 1.15 if dk < D1 else 1.7, rg); M = o['M'][i].astype(float); R = M[:, :3]; s = np.cbrt(abs(np.linalg.det(R))); a, b = A[:, :3], A[:, 3:6]; t = b - a; t /= np.maximum(np.linalg.norm(t, axis=1, keepdims=True), 1e-9); sd = np.cross(np.array([0, 0, 1.]), t); sd /= np.maximum(np.linalg.norm(sd, axis=1, keepdims=True), 1e-9); V = np.stack([a - sd * A[:, 6:7], a + sd * A[:, 6:7], b - sd * A[:, 7:8], b + sd * A[:, 7:8]], 1) @ R.T + M[:, 3]; N = np.cross(t, sd) @ R.T; N /= np.linalg.norm(N, axis=1, keepdims=True); m_ = len(V); F = (np.arange(m_)[:, None, None] * 4 + np.array([[0, 1, 3], [0, 3, 2]])[None]).reshape(-1, 3) + n
        PP.append(V.reshape(-1, 3)); NN.append(np.repeat(N, 4, 0)); KK.append(np.full(m_ * 4, k)); II.append(F); n += m_ * 4
    print(sorted(T, key=lambda q: q[1])[:60]); P, N, K, I = np.concatenate(PP).astype(np.float32), np.concatenate(NN).astype(np.float32), np.concatenate(KK), np.concatenate(II); print('株', len(PP), '三角', len(I))
    if dry: sys.exit()
    Q = P.reshape(-1, 4, 3).mean(1); Nq = N[::4]; s = scene(sceneobs(O), m); C = np.zeros((len(Q), 3)); Sn = C.copy(); W = np.zeros(len(Q))
    for d in (Nq, -Nq, Nq * .6 + [0, .8, 0], -Nq * .6 + [0, .8, 0]):
        d = d / np.linalg.norm(d, axis=1, keepdims=True); w = np.full(len(Q), .012); q = bake(s, Q + d * .02, d, spp, w * .5, w * .4, w * 2.2, 'fb'); g = (q['k'] > 0) & (q['c'].sum(1) > 1e-3); C[g] += q['c'][g]; Sn[g] += q['s'][g]; W += g
    ok = W > 0; print('当たらず', (~ok).mean()); C[ok] /= W[ok][:, None]; Sn[ok] /= W[ok][:, None]; Tq = cKDTree(Q[ok]); _, i = Tq.query(Q, k=7); C = C[ok][i].mean(1); Sn = Sn[ok][i].mean(1); lum = lambda a: a @ np.array([.3, .55, .15]); lit = np.clip(lum(Sn) / np.maximum(lum(C), 1e-5), 0, 1)
    j0 = next(j for j, o in enumerate(O) if o['name'] == 'fanA'); mt = z['M'][z['I'][np.flatnonzero(np.isin(z['K'], np.unique(K)))[0], 0]]; np.savez(f'{TMP}/fans.npz', P=P, N=N, K=K, I=I, c=np.repeat(C, 4, 0), lit=np.repeat(lit, 4).astype(np.float32), mat=np.full(len(P), mt)); print('色', C.mean(0).round(3), MK[mt]); tick(t0, 'done')

"""石灰藻の丸玉（こぶが 25〜35 個ある木の実のような玉）：面を減らすと角ばった石に見えるので、中の玉＋見える側のこぶを、本物の球として並べる（玉飾りと同じ並べ役）。色は元の世界の中で焼く → rho.npz"""
from a3_cull import *
from scipy.spatial import cKDTree
def knobs(q):
    P = q['P'].astype(float); c = np.array([0, (P[:, 1].max() + P[:, 1].min()) / 2, 0]); r = np.linalg.norm(P - c, axis=1); R = np.percentile(r, 99); nb = cKDTree(P).query_ball_point(P, .19 * R); k = np.array([r[i] >= r[n].max() - 1e-9 for i, n in enumerate(nb)]); n = (P[k] - c) / r[k][:, None]; o = np.sqrt(4 / len(n)) * .80 * R; return c, np.percentile(r, 12), c + n * (r[k] - o)[:, None], np.full(k.sum(), o), n
if __name__ == '__main__':
    t0 = time.time(); D1, D2, spp = float(sys.argv[1]), float(sys.argv[2]), int(sys.argv[3]); O, m, L, tr = world2(); MK = list(m); z = np.load(f'{TMP}/m1.npz'); nm, D = z['names'], z['D']; A, R_, kc = [], [], {}
    for k, (j, i) in enumerate(nm):
        o = O[j]
        if o['name'] not in ('rhoA', 'rhoB', 'rhoC') or D[k, 0] > D2: continue
        if o['name'] not in kc: kc[o['name']] = knobs(read(o['path']))
        c, r0, X, rr, n = kc[o['name']]; M = o['M'][i].astype(float); s = np.cbrt(abs(np.linalg.det(M[:, :3]))); near = D[k, 0] < D1; A.append(np.r_[M[:, :3] @ c + M[:, 3], r0 * s * (.97 if near else 1.12), 0, 0, 0, 0]); R_.append(k)
        if near: nw = n @ M[:, :3].T / s; g = nw[:, 1] > -.12; A.extend(np.c_[X @ M[:, :3].T + M[:, 3], rr * s, nw, np.ones(len(X))][g])
    A = np.array(A); P, r, n, kb = A[:, :3], A[:, 3], A[:, 4:7], A[:, 7] > 0; print('玉', len(R_), '粒', len(A), '半径', np.percentile(r, [5, 50, 95]).round(4)); s = scene(sceneobs(O), m); sun = np.array([-.45, .80, .40]) / np.linalg.norm([-.45, .80, .40]); v = np.array([-1., 1.6, 0]) - P; v /= np.linalg.norm(v, axis=1, keepdims=True); C = np.zeros((len(P), 3)); Sn = C.copy(); W = np.zeros(len(P))
    for d in (np.tile(sun, (len(P), 1)) + n * .8, v + n * .8, n + [0, .5, 0]):
        d = d / np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-6); q = bake(s, P + d * r[:, None], d, spp, r * .4, np.maximum(r * .3, .003), r * 1.2 + .004, 'rh'); g = (q['k'] > 0) & (q['c'].sum(1) > 1e-3); C[g] += q['c'][g]; Sn[g] += q['s'][g]; W += g
    ok = W > 0; print('当たらず', (~ok).mean()); C[ok] /= W[ok][:, None]; Sn[ok] /= W[ok][:, None]; _, i = cKDTree(P[ok]).query(P[~ok]); C[~ok] = C[ok][i]; Sn[~ok] = Sn[ok][i]; _, i = cKDTree(P[kb]).query(P[~kb], k=6); C[~kb] = C[kb][i].mean(1) * np.where(D[np.array(R_), 0] < D1, .80, .92)[:, None]; Sn[~kb] = Sn[kb][i].mean(1) * .8; np.savez(f'{TMP}/rho.npz', P=P, r=r, c=C, s=Sn, ax=P * 0, mat=np.full(len(P), MK.index('coral')), R=np.array(R_)); print('色', C.mean(0).round(3)); tick(t0, 'done')

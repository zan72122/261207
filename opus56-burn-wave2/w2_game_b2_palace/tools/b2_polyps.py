"""丸い刈り込み珊瑚（先の丸い粒 1,500 個の玉）：網の面を減らすと「ばらばらのかけら」に見えるので、近くの株は粒の先を本物の球として並べる（玉飾りと同じ並べ役）。色は元の世界の中で焼く → polyps.npz"""
from a3_cull import *
from scipy.sparse.csgraph import connected_components; from scipy.sparse import coo_matrix
def kites(q):
    """元の網 → 粒ごとの（先の球の中心・半径・色・どの玉か）と、玉の中心"""
    I = q['I'].astype(np.int64); P = q['P'].astype(float); C = q['C']; _, w = np.unique(np.round(P / 2e-5).astype(np.int64), axis=0, return_inverse=True); w = w.ravel(); e = np.concatenate([w[I[:, [0, 1]]], w[I[:, [1, 2]]]]); k, c = connected_components(coo_matrix((np.ones(len(e), np.int8), (e[:, 0], e[:, 1])), shape=(w.max() + 1,) * 2), directed=False); cc = c[w]; nt = np.bincount(cc[I[:, 0]], minlength=k); o = np.argsort(cc, kind='stable'); st = np.r_[0, np.cumsum(np.bincount(cc, minlength=k))]
    B = np.array([(lambda p: (p.max(0) + p.min(0)) / 2)(P[o[st[a]:st[a + 1]]]) for a in np.flatnonzero(nt == 5120)]); R = np.array([np.ptp(P[o[st[a]:st[a + 1]]], axis=0).max() / 2 for a in np.flatnonzero(nt == 5120)]); out = []
    for a in np.flatnonzero(nt == 40):
        v = o[st[a]:st[a + 1]]; b = np.argmin(np.linalg.norm(B - P[v].mean(0), axis=1) / R); r = np.linalg.norm(P[v] - B[b], axis=1); lo, hi = v[r.argmin()], v[r.argmax()]; t = P[hi] - P[lo]; t /= max(np.linalg.norm(t), 1e-9); X = P[v] - P[lo]; X = X - (X @ t)[:, None] * t; s = np.linalg.svd(X, full_matrices=False)[2][0]; h = X @ s; rr = np.ptp(h) / 2; out.append(np.r_[P[hi] - t * rr, rr, C[hi], b])
    return np.array(out), B
if __name__ == '__main__':
    t0 = time.time(); DM, KEEP, spp, GR = float(sys.argv[1]), float(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4]); O, m, L, tr = world2(); MK = list(m); cm = np.load(f'{TMP}/cams.npy'); cm = cm.reshape(-1, cm.shape[-1])[:, :3]; cm = cm[::max(1, len(cm) // 400)]; rg = np.random.default_rng(4); A, T = [], []
    for j, o in enumerate(O):
        if o['name'] not in ('topA', 'topB', 'topC'): continue
        q = read(o['path']); K, B = kites(q); print(o['name'], '粒', len(K), '玉', len(B), '半径', np.median(K[:, 3]).round(4))
        for i, M in enumerate(o['M']):
            dt_ = tube(M[None, :, 3])[0]
            if dt_ > DM: continue
            kp, big = (KEEP, 1.) if dt_ < 5 else (KEEP * .42, 1.5)      # 遠い株は粒を減らして太く
            R = M[:, :3].astype(float); s = np.cbrt(abs(np.linalg.det(R))); X = K[:, :3] @ R.T + M[:, 3]; ce = (B @ R.T + M[:, 3])[K[:, 7].astype(int)]; n = X - ce; n /= np.linalg.norm(n, axis=1, keepdims=True); near = cm[np.linalg.norm(cm - M[:, 3], axis=1) < 12]; g = np.array([((near - x) / np.linalg.norm(near - x, axis=1, keepdims=True) @ a).max() if len(near) else -1 for x, a in zip(X, n)]); k = (g > -.10) & (X[:, 1] > ce[:, 1] - .8 * np.linalg.norm(X - ce, axis=1)) & (rg.random(len(X)) < kp); A.append(np.c_[X, K[:, 3] * s * big, K[:, 4:7] * o['tn'][i], n][k]); T.append((j, i))
    A = np.concatenate(A); print('株', len(T), '粒', len(A)); P, r = A[:, :3], A[:, 3]; s = scene(sceneobs(O), m); sun = np.array([-.45, .80, .40]) / np.linalg.norm([-.45, .80, .40]); C = np.zeros((len(P), 3)); Sn = C.copy(); W = np.zeros(len(P))
    v = np.array([-1., 1.6, 0]) - P; v /= np.linalg.norm(v, axis=1, keepdims=True)
    for d in (np.tile(sun, (len(P), 1)) + A[:, 7:10] * .6, v + A[:, 7:10] * .6, A[:, 7:10] + [0, .5, 0]):
        d = d / np.linalg.norm(d, axis=1, keepdims=True); q = bake(s, P + d * r[:, None], d, spp, r * .35, np.maximum(r * .12, .0015), r * .6 + .004, 'bp'); g = (q['k'] > 0) & (q['c'].sum(1) > 1e-3); C[g] += q['c'][g]; Sn[g] += q['s'][g]; W += g
    ok = W > 0; print('当たらず', (~ok).mean()); C[ok] /= W[ok][:, None]; Sn[ok] /= W[ok][:, None]; from scipy.spatial import cKDTree
    _, i = cKDTree(P[ok]).query(P[~ok]); C[~ok] = C[ok][i]; Sn[~ok] = Sn[ok][i]; np.savez(f'{TMP}/polyps.npz', P=P, r=r * GR, c=C, s=Sn, ax=A[:, 7:10], mat=np.full(len(P), MK.index('coral')), T=np.array(T)); print('半径', np.percentile(r * GR, [5, 50, 95]).round(4), '色', C.mean(0).round(2)); tick(t0, 'done')

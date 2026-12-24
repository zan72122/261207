"""工程B0：網の中に混ざっている「まん丸の部品」（柱の上の真珠など）を探し、中心と半径を取り出す。球の並べ役（B1）へ回せば、簡略化で角ばらない → $W2TMP/balls.npz（P, r, c, mat, obj, inst）"""
from a3_cull import *
from b1_beads import isball
from scipy.sparse.csgraph import connected_components; from scipy.sparse import coo_matrix
if __name__ == '__main__':
    t0 = time.time(); RMIN = float(sys.argv[1]) if len(sys.argv) > 1 else .012; O, m, L, tr = world2(); MK = list(m); out = []; st = {}
    for j, o in enumerate(O):
        if o.get('dyn') or isball(o) or head(o['path'])[1] != 0 or o['name'] in FLOOR1 or is_floor(o) or o['name'].startswith(('泡', 's6_seabed')): continue
        sz = os.path.getsize(o['path']); 
        if sz > 9e8: print('大きすぎ', o['name'], sz); continue
        g = read(o['path']); I = g['I'].astype(np.int64); P = g['P'].astype(np.float64); C = g.get('C'); SL = g.get('S'); sl = o.get('mats') or [o['mat']]
        _, w = np.unique(np.round(P / 2e-5).astype(np.int64), axis=0, return_inverse=True); w = w.ravel(); n = w.max() + 1; e = np.concatenate([w[I[:, [0, 1]]], w[I[:, [1, 2]]]]); _, cc = connected_components(coo_matrix((np.ones(len(e), np.int8), (e[:, 0], e[:, 1])), shape=(n, n)), directed=False); c = cc[w]; k = c.max() + 1; nv = np.bincount(c, minlength=k).astype(float)
        # 部品ごとに球をあてはめる（|p|^2 = 2 p·c + s の最小二乗）
        lo = np.full((k, 3), 1e9); hi = -lo; [np.minimum.at(lo[:, a], c, P[:, a]) for a in range(3)]; [np.maximum.at(hi[:, a], c, P[:, a]) for a in range(3)]; b = hi - lo; mid = (hi + lo) / 2; mx = b.max(1); cand = (nv >= 40) & (b.min(1) > .55 * mx) & (mx > 1e-4)
        if not cand.any(): continue
        q = P - mid[c]; A = np.c_[2 * q, np.ones(len(q))]; y = (q ** 2).sum(1); H = np.zeros((k, 4, 4)); G = np.zeros((k, 4))
        for a in range(4):
            G[:, a] = np.bincount(c, A[:, a] * y, k)
            for b_ in range(4): H[:, a, b_] = np.bincount(c, A[:, a] * A[:, b_], k)
        w_ = np.flatnonzero(cand); s = np.linalg.solve(H[w_] + np.eye(4) * 1e-12, G[w_][..., None])[..., 0]; ce = np.zeros((k, 3)); r = np.zeros(k); ce[w_] = s[:, :3]; r[w_] = np.sqrt(np.maximum(s[:, 3] + (s[:, :3] ** 2).sum(1), 0)); dv = np.abs(np.linalg.norm(q - ce[c], axis=1) - r[c]); mxd = np.zeros(k); np.maximum.at(mxd, c, dv); ok = cand & (mxd < .035 * r) & (r > 0) & (mx > 1.5 * r) & (mx < 2.08 * r)
        if not ok.any(): continue
        ce = ce + mid; col = np.stack([np.bincount(c, C[:, a], k) for a in range(3)], 1) / np.maximum(nv, 1)[:, None] if C is not None else np.ones((k, 3)); ms = np.zeros(k, int)
        if SL is not None: ms[c[I[:, 0]]] = SL
        ar = np.bincount(c[I[:, 0]], .5 * np.linalg.norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), axis=1), k); fr = ar / np.maximum(4 * np.pi * r * r, 1e-12); ok &= (fr > .90) & (fr < 1.08)      # 円柱や船底のように、頂点だけがたまたま球に乗る物を除く
        if not ok.any(): continue
        g_ = np.flatnonzero(ok); num = 0
        for i, M in enumerate(o['M']):
            M = M.astype(float); s = np.linalg.svd(M[:, :3], compute_uv=False)
            if s[0] / s[2] > 1.06: continue
            R = r[g_] * s.mean(); u = R > RMIN; num += u.sum(); X = ce[g_] @ M[:, :3].T + M[:, 3]; out.append(np.c_[X, R, col[g_] * o['tn'][i], [MK.index(sl[a]) for a in ms[g_]], np.full(len(g_), j), np.full(len(g_), i)][u])
        if num: st[o['name']] = (int(num), round(float(r[g_].max()), 3))
    A = np.concatenate(out); np.savez(f'{TMP}/balls.npz', A=A); print(len(A), sorted(st.items(), key=lambda a: -a[1][0])[:60]); tick(t0, 'balls')

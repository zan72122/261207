"""部品の検査：python3 world/s6_sea/holes.py [名前の一部...]。全部品を真上と斜め（仰角 60°・30°、8 方位ずつ）から平行な光線で撃ち、
 抜け＝物の輪郭の内側なのに何にも当たらない割合（天面の穴から下へ抜ける）、裏＝一番手前の面が裏返しの割合（部品全体の巻きが逆なら先に揃える。描画は裏表を自動で直す）、黒＝面は表なのに補間した法線が目の反対を向く割合（輪郭の黒い三角）を数える。開いた縁の輪の数も出す。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import json, numba as nb
from world.s6_sea.common import *
@nb.njit(cache=True)
def shoot(U, V, W, I, NW, n):
    """U,V=画面座標 0..n、W=目への近さ、NW=頂点法線の目の向き成分 → 画素の種 0=外れ 1=表 2=裏 3=黒"""
    Z = np.full((n, n), -1e18); K = np.zeros((n, n), np.int8)
    for f in range(len(I)):
        a, b, c = I[f]; e = (U[b] - U[a]) * (V[c] - V[a]) - (U[c] - U[a]) * (V[b] - V[a])
        if abs(e) < 1e-14: continue
        for i in range(max(0, int(np.ceil(min(U[a], U[b], U[c]) - .5))), min(n - 1, int(np.floor(max(U[a], U[b], U[c]) - .5))) + 1):
            for j in range(max(0, int(np.ceil(min(V[a], V[b], V[c]) - .5))), min(n - 1, int(np.floor(max(V[a], V[b], V[c]) - .5))) + 1):
                x, y = i + .5, j + .5; s = ((x - U[a]) * (V[c] - V[a]) - (U[c] - U[a]) * (y - V[a])) / e; t = ((U[b] - U[a]) * (y - V[a]) - (x - U[a]) * (V[b] - V[a])) / e
                if s < 0 or t < 0 or s + t > 1: continue
                w = W[a] + s * (W[b] - W[a]) + t * (W[c] - W[a])
                if w > Z[i, j]: Z[i, j] = w; K[i, j] = 2 if e < 0 else (3 if NW[a] + s * (NW[b] - NW[a]) + t * (NW[c] - NW[a]) < -.02 else 1)
    return K
def views(P, I, N, n=420, el=(90, 60, 30)):
    from scipy.ndimage import binary_fill_holes
    r = []
    for e in el:
        for a in (0,) if e == 90 else range(0, 360, 45):
            t, u = np.radians(a), np.radians(e); w = np.array([np.sin(t) * np.cos(u), np.sin(u), np.cos(t) * np.cos(u)]); s = np.array([np.cos(t), 0, -np.sin(t)]); v = np.cross(w, s); A, B = P @ s, P @ v; k = (n - 2) / max(np.ptp(A), np.ptp(B), 1e-9); K = shoot((A - A.min()) * k + 1, (B - B.min()) * k + 1, P @ w, I.astype(np.int64), N @ w, n); r.append((e, (K > 0).sum(), (K == 2).sum(), (K == 3).sum(), (binary_fill_holes(K > 0) & (K == 0)).sum()))
    return np.array(r, float)
def rings(P, I):
    """同じ位置の頂点を溶接してから、開いた縁の輪を数える → [(辺の数, 平均の高さ, さしわたし)...]"""
    q, v = np.unique(np.round(P / max(np.ptp(P, 0).max(), 1e-9), 6), axis=0, return_inverse=True); J = v.ravel()[I]; J = J[(J[:, 0] != J[:, 1]) & (J[:, 1] != J[:, 2]) & (J[:, 2] != J[:, 0])]; E = np.sort(np.concatenate([J[:, [0, 1]], J[:, [1, 2]], J[:, [2, 0]]]), 1); u, c = np.unique(E, axis=0, return_counts=True); b = u[c == 1]
    if not len(b): return []
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    m = connected_components(coo_matrix((np.ones(len(b)), (b[:, 0], b[:, 1])), shape=(len(q), len(q))), directed=False)[1]; X = np.zeros((len(q), 3)); X[v.ravel()] = P; return [(int((m[b[:, 0]] == g).sum()), round(float(X[b[m[b[:, 0]] == g, 0], 1].mean()), 2), round(float(np.ptp(X[b[m[b[:, 0]] == g, 0]], 0).max()), 2)) for g in np.unique(m[b[:, 0]])]
def check(pat=(), names=None):
    T = []; fs = names or sorted({(o['file'], str(o.get('mat') or o.get('mats'))) for o in json.load(open(CACHE + '/s6.json'))['objects']})
    for f, mt in fs:
        k = os.path.basename(f)
        if 'seabed' in k or (pat and not any(p in k for p in pat)): continue
        d = load(f)
        if 'I' not in d or not len(d['I']): continue
        P, I, N = d['P'].astype(float), d['I'].astype(np.int64), d['N'].astype(float); r = views(P, I, N); inv = r[0, 2] > .5 * r[0, 1]
        if inv: I = I[:, ::-1]; N = N * np.sign((N * normals(P, I)).sum()); r = views(P, I, N)
        h = r[:, 1].sum(); bk = r[:, 2] / r[:, 1]; top = r[0, 2] / r[0, 1]; L = rings(P, I); T.append((k + ('~' if inv else ''), len(I), (r[:, 4] / r[:, 1]).max(), bk.max(), r[:, 3].sum() / h, len(L), sorted(L, reverse=True)[:4], mt))
    return T
if __name__ == '__main__':
    T = check(sys.argv[1:]); T.sort(key=lambda t: -t[2]); print('部品', len(T), ' 列：三角 | 抜けの最大% | 裏の最大% | 黒% | 開いた輪（~＝巻きが逆だった部品）')
    for t in T: print(f'{t[0]:22s} {t[1]:7d} {t[2] * 100:6.2f} {t[3] * 100:6.2f} {t[4] * 100:6.2f} {t[5]:4d} {t[6]} {t[7][:50]}')

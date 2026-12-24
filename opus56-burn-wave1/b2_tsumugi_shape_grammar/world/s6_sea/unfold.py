"""指摘のあった 2 か所だけの直し（detail.py の最後に呼ぶ）：TOP＝滝の一番上・大階段の右外の砂の斜面、GATE＝回廊の入口の下の岩。円の中を細かく割り、折り重なりをならして砂紋を付ける。範囲の外の頂点は 1 ビットも動かさない。
 他区画の物が海底に触れている点（occupy.py が作る foot.npz）のそばの頂点も動かさない。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.s6_sea.common import *
from world.s6_sea.common import _bins, _hit
from witness import refine
from scipy.sparse import coo_matrix
from scipy.spatial import cKDTree
TOP, GATE = (11.2, -112.6, 5.6), (-15.7, 13.5, 4.0)                                       # (x, z, 半径)
def lift_(P, I):
    """網 P,I の高さを引く関数"""
    q = (P.astype(np.float64).copy(), I) + _bins(P.astype(np.float64), I, 800, 760, 2.5); return lambda x, z: _hit(*q, 800, 760, 2.5, np.ascontiguousarray(x, float).copy(), np.ascontiguousarray(z, float).copy(), ground(x, z).astype(float).copy())
def ring(n, I): E = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); A = coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (n, n)).tocsr(); A = ((A + A.T) > 0).astype(float).tocsr(); return A, np.asarray(A.sum(1)).ravel()
def apply(P, I, N, C, S):
    for c, nm in ((TOP, '滝の一番上の斜面'), (GATE, '回廊の入口の下')): P, I, N, C, S = smooth(P, I, N, C, S, c, nm)
    return P, I, N, C, S
def smooth(P, I, N, C, S, TOP, note):
    from world.s6_sea.seabed import ripple
    P, N, C = (np.asarray(q, float) for q in (P, N, C)); I = I.astype(np.int64); H = lift_(P, I); c = P[I].mean(1); m = np.hypot(c[:, 0] - TOP[0], c[:, 2] - TOP[1]) < TOP[2] + .4; u, J = np.unique(I[m], return_inverse=True); J = J.reshape(-1, 3); n0 = len(u); E = np.sort(np.concatenate([J[:, [0, 1]], J[:, [1, 2]], J[:, [2, 0]]]), 1); e, k = np.unique(E, axis=0, return_counts=True); rm = np.zeros(n0); rm[np.unique(e[k == 1])] = 1.
    F = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'foot.npz'))['P'].astype(float); F = F[np.hypot(F[:, 0] - TOP[0], F[:, 1] - TOP[1]) < TOP[2] + 1.5]; d_ = lambda Q: np.hypot(Q[:, 0] - TOP[0], Q[:, 2] - TOP[1])
    Q, J, r2, n2, c2 = refine(P[u], J, lambda Q: np.where(Q[:, 3] > .49, 9., .135 + .20 * ss(TOP[2] - 1.4, TOP[2], d_(Q))), att=(rm, N[u], C[u]), it=6); Q = Q.astype(float); c2 = c2.astype(float); n = len(Q); A, dg = ring(n, J); w = (1 - ss(0, .3, r2)) * ss(TOP[2], TOP[2] - 1.2, d_(Q)) * ss(.20, .55, cKDTree(F).query(Q[:, [0, 2]])[0]); q0 = Q.copy()
    for _ in range(130): Q += (A @ Q / dg[:, None] - Q) * (.6 * w)[:, None]
    nn = normals(Q, J).astype(float); sl = np.hypot(nn[:, 0], nn[:, 2]) / np.maximum(nn[:, 1], .05); x, z = Q[:, 0], Q[:, 2]; r1, s1 = ripple(x, z, .58, 921, spread=.24); pat = np.clip(.75 + 1.3 * fbm(Q * [1, 0, 1], 1 / 2.6, 3, 922).astype(float), .25, 1.2); fr = w * ss(1.5, .8, sl); Q[:, 1] += fr * (r1 * .060 * pat + .030 * fbm(Q * [1, 0, 1], 1 / .9, 4, 923).astype(float)); lo, hi = lch(np.array([.76]), np.array([.085]), np.array([24.]))[0], lch(np.array([.90]), np.array([.048]), np.array([58.]))[0]; t = (fr * .55)[:, None]; g = np.clip(s1 * .8 + .5 * fbm(Q, 1 / 1.4, 3, 924).astype(float), 0, 1)[:, None]; c2 = c2 * (1 - t) + (lo * (1 - g) + hi * g) * t
    nn = norm(normals(Q, J).astype(float) + 1e-9); PP, NN, CC = (np.concatenate([X, Y[n0:]]) for X, Y in ((P, Q), (N, nn), (C, c2))); i = np.flatnonzero(rm == 0); PP[u[i]], NN[u[i]], CC[u[i]] = Q[i], nn[i], c2[i]; mp = np.r_[u, len(P) + np.arange(n - n0)]; rk = (np.hypot(*nn[J].mean(1)[:, [0, 2]].T) > .74).astype(np.uint8); I2 = np.concatenate([I[~m], mp[J]]); h = lift_(PP, I2)(F[:, 0], F[:, 1]) - H(F[:, 0], F[:, 1]); k = np.hypot(F[:, 0] - TOP[0], F[:, 1] - TOP[1]) < TOP[2]; dv = np.linalg.norm(Q - q0, axis=1)
    print(f'  {note}：三角 {int(m.sum())} → {len(J)}、動き 最大 {dv.max():.2f}m（中心から {d_(q0)[dv > 1e-4].max():.2f}m まで）、触れている点 {int(k.sum())} の高さの差 {h[k].min() * 1000:.0f}〜{h[k].max() * 1000:.0f}mm'); return PP, I2, NN, CC, np.concatenate([S[~m], rk])

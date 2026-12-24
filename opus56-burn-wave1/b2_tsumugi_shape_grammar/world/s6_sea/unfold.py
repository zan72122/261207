"""海底の折れ目をならす（detail.py の最後に呼ぶ）。①滝の一番上・大階段の右外の砂の斜面だけを細かく割り、なめらかにして砂紋を付ける  ②他区画の物から 8m 以内で「隣り合う面の角 50 度超・辺 40cm 超」の折れ目を、その 4 頂点だけを隣の平均へ寄せて消す。三角は増やさない
 他区画の足もと（touch.npz の hard と S1 の升）の高さは守る：下がる所の頂点は水平に動かし、高さは元の面より 2cm 以上は下げない。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.s6_sea.common import *
from world.s6_sea.common import _bins, _hit
from witness import refine
from scipy.sparse import coo_matrix
from scipy.ndimage import binary_dilation
TOP, ANG, LEN, FAR = (11.2, -112.6, 5.6), 50., .40, 8.
def lift_(P, I):
    """網 P,I の高さを引く関数"""
    q = (P.astype(np.float64).copy(), I) + _bins(P.astype(np.float64), I, 800, 760, 2.5); return lambda x, z: _hit(*q, 800, 760, 2.5, np.ascontiguousarray(x, float).copy(), np.ascontiguousarray(z, float).copy(), ground(x, z).astype(float).copy())
def nor(P, I, f): T = P[I[f]]; q = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); return q / np.maximum(np.linalg.norm(q, axis=1), 1e-12)[:, None]
def ring(n, I): E = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); A = coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (n, n)).tocsr(); A = ((A + A.T) > 0).astype(float).tocsr(); return A, np.asarray(A.sum(1)).ravel()
def pairs(P, I):
    """他区画の物の近くの内側の辺：両端・両側の三角・向かいの頂点"""
    E = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); f = np.tile(np.arange(len(I)), 3); op = np.concatenate([I[:, 2], I[:, 0], I[:, 1]]); s = np.sort(E, 1); k = s[:, 0] * len(P) + s[:, 1]; o = np.argsort(k, kind='stable'); k = k[o]; j = np.flatnonzero(k[1:] == k[:-1]); a, b = o[j], o[j + 1]; e = s[a]; m = (P[e[:, 0]] + P[e[:, 1]]) / 2; ok = near(m[:, 0], m[:, 2]) < FAR + .5; return e[ok], f[a][ok], f[b][ok], op[a][ok], op[b][ok]
def bent(P, I, q, ang=ANG, el=LEN, far=FAR):
    """目につく折れ目の番号"""
    e, fa, fb, _, _ = q; c = (nor(P, I, fa) * nor(P, I, fb)).sum(1); m = (P[e[:, 0]] + P[e[:, 1]]) / 2; j = np.flatnonzero((c < np.cos(np.radians(ang))) & (np.linalg.norm(P[e[:, 0]] - P[e[:, 1]], axis=1) > el)); return j[near(m[j, 0], m[j, 2]) < far]
def relax(P, I, q, A, dg, lock, H=None, it=60):
    """折れた辺の 4 頂点を隣の平均へ半分ずつ寄せる。lock の頂点は動かさない（H があれば水平には動かし、高さは元の面より 2cm 以上は下げない）"""
    P = P.copy(); e, fa, fb, oa, ob = q; n = len(P); act = np.arange(len(e))
    for t in range(it):
        if t % 12 == 0: act = np.arange(len(e))
        c = (nor(P, I, fa[act]) * nor(P, I, fb[act])).sum(1); b = act[(c < np.cos(np.radians(ANG - 3))) & (np.linalg.norm(P[e[act, 0]] - P[e[act, 1]], axis=1) > LEN - .01)]; i = np.unique(np.r_[e[b].ravel(), oa[b], ob[b]])
        if t % 12 == 0: g = np.zeros(n); g[i] = 1; g = A @ (A @ g + g) + g > 0; act = np.flatnonzero(g[e].any(1))
        u = i[~lock[i]]
        if not len(i): break
        P[u] += .5 * (A[u] @ P / dg[u][:, None] - P[u])
        if H is not None: u = i[lock[i]]; P[u] += .5 * (A[u] @ P / dg[u][:, None] - P[u]); h = H(P[u, 0], P[u, 2]); P[u, 1] = np.clip(P[u, 1], h - .02, h + np.where(np.hypot(P[u, 0], P[u, 2]) < 200, .06, .35))
    return P
def feet():
    Z = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'touch.npz')); return np.unpackbits(Z['hard'])[:3800000].reshape(2000, 1900).astype(bool) | np.unpackbits(Z['s1'])[:3800000].reshape(2000, 1900).astype(bool)
def cells(x, z): return np.clip((np.asarray(x) + 1000).astype(int), 0, 1999), np.clip((np.asarray(z) + 1400).astype(int), 0, 1899)
def top(P, I, N, C, S):
    """滝の一番上の砂の斜面：半径 TOP[2] の中を 13cm へ割り、強くならして砂紋を付ける。S1・S4 の足の升では元の高さから 3cm 以上は離さない"""
    from world.s6_sea.seabed import ripple
    H = lift_(P, I); c = P[I].mean(1); m = np.hypot(c[:, 0] - TOP[0], c[:, 2] - TOP[1]) < TOP[2] + .5; u, J = np.unique(I[m], return_inverse=True); J = J.reshape(-1, 3); n0 = len(u); E = np.sort(np.concatenate([J[:, [0, 1]], J[:, [1, 2]], J[:, [2, 0]]]), 1); e, k = np.unique(E, axis=0, return_counts=True); rm = np.zeros(n0); rm[np.unique(e[k == 1])] = 1.
    d_ = lambda Q: np.hypot(Q[:, 0] - TOP[0], Q[:, 2] - TOP[1]); Q, J, r2, n2, c2 = refine(P[u], J, lambda Q: np.where(Q[:, 3] > .49, 9., .135 + .20 * ss(TOP[2] - 1.4, TOP[2], d_(Q))), att=(rm, N[u], C[u]), it=6); Q = Q.astype(float); c2 = c2.astype(float); n = len(Q); A, dg = ring(n, J); w = (1 - ss(0, .3, r2)) * ss(TOP[2], TOP[2] - 1.2, d_(Q)); q0 = Q.copy()
    for r in range(3):                                                                      # ならす → 足もとの升だけ元の高さの近くへ戻す → その境目をもう一度ならす
        for _ in range((90, 30, 10)[r]): Q += (A @ Q / dg[:, None] - Q) * (.6 * w)[:, None]
        if r < 2: h = H(Q[:, 0], Q[:, 2]); a = ss(.9, .1, near(Q[:, 0], Q[:, 2])) * w; Q[:, 1] += (np.clip(Q[:, 1], h - .02, h + .05) - Q[:, 1]) * a
    nn = normals(Q, J).astype(float); sl = np.hypot(nn[:, 0], nn[:, 2]) / np.maximum(nn[:, 1], .05); x, z = Q[:, 0], Q[:, 2]; r1, s1 = ripple(x, z, .58, 921, spread=.24); pat = np.clip(.75 + 1.3 * fbm(Q * [1, 0, 1], 1 / 2.6, 3, 922).astype(float), .25, 1.2); fr = w * ss(1.5, .8, sl); Q[:, 1] += fr * (r1 * .060 * pat + .030 * fbm(Q * [1, 0, 1], 1 / .9, 4, 923).astype(float)); lo, hi = lch(np.array([.76]), np.array([.085]), np.array([24.]))[0], lch(np.array([.90]), np.array([.048]), np.array([58.]))[0]; t = (fr * .55)[:, None]; g = np.clip(s1 * .8 + .5 * fbm(Q, 1 / 1.4, 3, 924).astype(float), 0, 1)[:, None]; c2 = c2 * (1 - t) + (lo * (1 - g) + hi * g) * t
    nn = normals(Q, J).astype(float); PP = np.concatenate([P, Q[n0:]]); NN = np.concatenate([N, norm(nn[n0:])]); CC = np.concatenate([C, c2[n0:]]); i = np.flatnonzero(rm == 0); PP[u[i]], NN[u[i]], CC[u[i]] = Q[i], norm(nn[i]), c2[i]; mp = np.r_[u, len(P) + np.arange(n - n0)]; T = Q[J].mean(1); rk = (np.interp(np.hypot(*normals(Q, J)[J].mean(1)[:, [0, 2]].T), [.70, .78], [0, 1]) > .5).astype(np.uint8); print(f'  滝の一番上の斜面：三角 {int(m.sum())} → {len(J)}、動き 最大 {np.linalg.norm(Q - q0, axis=1).max():.2f}m'); return PP, np.concatenate([I[~m], mp[J]]), NN, CC, np.concatenate([S[~m], rk])
def apply(P, I, N, C, S):
    P, N, C = (np.asarray(q, float) for q in (P, N, C)); I = I.astype(np.int64); P, I, N, C, S = top(P, I, N, C, S); q = pairs(P, I); n0 = len(bent(P, I, q)); A, dg = ring(len(P), I); H = lift_(P, I); F = feet(); lock = np.zeros(len(P), bool); P0 = P
    for r in range(3):
        P = relax(P0, I, q, A, dg, lock, H if r else None); mv = np.abs(P - P0).max(1) > 1e-4; G = np.zeros_like(F); G[cells(P0[mv, 0], P0[mv, 2])] = 1; G[cells(P[mv, 0], P[mv, 2])] = 1; i, j = np.nonzero(binary_dilation(G) & F); o = np.array([(a, b) for a in (.17, .5, .83) for b in (.17, .5, .83)]); x = (i[:, None] + o[:, 0]).ravel() - 1000; z = (j[:, None] + o[:, 1]).ravel() - 1400; dh = lift_(P, I)(x, z) - H(x, z); nr = np.hypot(x, z) < 200; bad = (dh < -.03) | (dh > .06) & nr; left = len(bent(P, I, q)); print(f'  折れ目 {n0} → {left}、動かした頂点 {int(mv.sum())}（最大 {np.linalg.norm(P - P0, axis=1).max():.2f}m）、足もとの高さが 3cm 超下がる点 {int((dh < -.03).sum())} / {len(dh)}（最大 {-dh.min():.2f}m）、うち 200m 以内 {int(((dh < -.03) & nr).sum())} / {int(nr.sum())}（最大 {-dh[nr].min():.2f}m）')
        if r == 2 or not bad.any(): break
        B = np.zeros_like(F); B[cells(x[bad], z[bad])] = 1; B = binary_dilation(B); lock = lock | B[cells(P0[:, 0], P0[:, 2])]
    f = mv[I].any(1); v = np.unique(I[f]); nn = normals(P, I).astype(float); N = N.copy(); N[v] = norm(nn[v]); return P, I, N, C, S

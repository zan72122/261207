"""海底の「近くだけの直し」：seabed.py が作った網（s6_seabed0）を受け取り、決めた範囲の中だけを細かく割って彫り足し、s6_seabed を書く。範囲の外の頂点は 1 ビットも動かさない。
 ①船着き場の下の岩（x 26〜48, z -315〜-298）：三角の大きな面に、薄い層の段と割れ目  ②庭の礁の床の端（x 40〜80, z -94〜-89.5）：S3 の床が海底を突き抜ける真っ直ぐな線を、砂の盛り上がりで不規則に埋める"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.s6_sea.common import *
from witness import refine
from scipy.ndimage import map_coordinates
DOCK = (np.array([31., -309.]), np.array([43., -303.]))                                    # 船着き場の下：この線分から 4m までが本体、6.5m で元に戻る
def seg(x, z, a, b): d = b - a; t = np.clip(((x - a[0]) * d[0] + (z - a[1]) * d[1]) / (d @ d), 0, 1); return np.hypot(x - a[0] - t * d[0], z - a[1] - t * d[1])
def dock(x, z): return ss(6.5, 4., seg(x, z, *DOCK))
def shore(x, z): return ss(40, 45, x) * ss(80, 76, x) * ss(-94.4, -93.2, z) * ss(-87.9, -89.1, z)
def reef(x, z):
    """S3 の礁の床の高さ（occupy.py が作る表 seam.npz）"""
    q = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'seam.npz')); return map_coordinates(q['H'], [(x - q['o'][0]) / q['h'], (z - q['o'][1]) / q['h']], order=1, mode='nearest')
def apply():
    d = load('s6_seabed0'); P, I, N, C, S = d['P'].astype(float), d['I'].astype(np.int64), d['N'].astype(float), d['C'].astype(float), np.frombuffer(open(path('s6_seabed0'), 'rb').read()[-len(d['I']):], np.uint8); c = P[I].mean(1); m = (dock(c[:, 0], c[:, 2]) > 0) | (shore(c[:, 0], c[:, 2]) > 0); u, J = np.unique(I[m], return_inverse=True); J = J.reshape(-1, 3); n0 = len(u)
    rk = np.bincount(J.ravel(), np.repeat(S[m], 3), n0) / np.maximum(np.bincount(J.ravel(), minlength=n0), 1); E = np.sort(np.concatenate([J[:, [0, 1]], J[:, [1, 2]], J[:, [2, 0]]]), 1); e, k = np.unique(E, axis=0, return_counts=True); rim_ = np.zeros(n0); rim_[np.unique(e[k == 1])] = 1.      # 範囲の縁の頂点は動かさない・割らない
    def want(Q): a, b = dock(Q[:, 0], Q[:, 2]), shore(Q[:, 0], Q[:, 2]); L = np.minimum(np.where(a > .02, .135 + .22 * (1 - a), 9.), np.where(b > .05, .21 + .30 * (1 - b), 9.)); return np.where(Q[:, 3] > .49, 9., L)
    Q, J, r2, n2, c2, s2 = refine(P[u], J, lambda X: want(X), att=(rim_, N[u], C[u], rk), it=6); Q = Q.astype(float); n2 = norm(n2.astype(float)); c2 = c2.astype(float); x, y, z = Q.T; f = lambda s_, o, t, k=(1, 1, 1): fbm(Q * k, s_, o, t).astype(float); keep = 1 - ss(.0, .3, r2)
    # ---- ① 薄い層（.15〜.5m）ごとに出入りを変え、縦の割れ目で塊に切る。層の境は細い溝
    w = dock(x, z) * keep * ss(.10, .55, near(x, z, 'hard')); ly = layer(x, z, y); v = ly / .34 + .75 * fbm(np.stack([0 * x, ly, 0 * x], 1), 1 / .8, 2, 401).astype(float) + .30 * f(1 / 1.6, 3, 402); i = np.floor(v); t = v - i; ck = cell(np.stack([x + .25 * f(1 / .7, 3, 403), i * 7.31, z + .25 * f(1 / .7, 3, 404)], 1), 1 / .95, 405); jo = ss(.10, .0, ck[:, 1] - ck[:, 0]); bed = ss(.16, .0, np.minimum(t, 1 - t)); flat = norm(n2 * [1, .45, 1] + [0, 1e-6, 0]); dd = (.21 * (hash1(i, 11) - .5) + .17 * (ck[:, 2] - .5)) * (1 - .5 * bed) - .085 * jo - .055 * bed + .05 * f(1 / .5, 4, 406) + .022 * f(1 / .13, 3, 407); Q = Q + flat * (dd * w)[:, None]
    c2 = c2 * (1 - w * (.40 * jo + .26 * bed) + w * (.20 * (hash1(i, 12) - .5) + .10 * (ck[:, 2] - .5)))[:, None]
    # ---- ② 礁の床より少し高く砂を盛り、内側の端は大小の揺らぎで出入りさせる
    b = np.flatnonzero(shore(x, z) > 0); xb, zb = x[b], z[b]; g = lambda s_, o, t_: fbm(np.stack([xb, 0 * xb, zb], 1), s_, o, t_).astype(float); zr = np.maximum(zb, -91.1); over = np.mean([reef(xb + a_, zr + c_) for a_ in (-.5, 0, .5) for c_ in (0., .3)], 0) - y[b];      # 縁の形をなぞらず、縁の内側の床の高さへ向けて手前から緩く上げる
    end = np.maximum(-90.1 + 1.2 * g(1 / 4.5, 3, 411) + .7 * g(1 / 1.2, 3, 412), -90.75); inn = ss(end + .55, end - .35, zb) * ss(-94.4, -91.7, zb); up = np.clip(over + .045 + .05 * g(1 / .8, 4, 413) + .012 * np.sin(6.283 * (zb * .9 + xb * .25 + .6 * g(1 / 2.5, 2, 414)) / .55), 0, .50); Q[b, 1] += up * inn * shore(xb, zb) * keep[b]
    nn = normals(Q, J).astype(float); mv = np.zeros(len(Q)); mv[:] = 1 - ss(.0, .3, r2); nn = norm(nn * mv[:, None] + n2 * (1 - mv[:, None])); mp = np.full(len(Q), -1, np.int64); mp[:n0] = u; mp[n0:] = len(P) + np.arange(len(Q) - n0); PP = np.concatenate([P, Q[n0:]]); NN = np.concatenate([N, nn[n0:]]); CC = np.concatenate([C, c2[n0:]]); PP[u], NN[u], CC[u] = Q[:n0], nn[:n0], c2[:n0]; ed = rim_ > 0; PP[u[ed]], NN[u[ed]], CC[u[ed]] = P[u[ed]], N[u[ed]], C[u[ed]]
    II = np.concatenate([I[~m], mp[J]]); SS = np.concatenate([S[~m], (s2[J].mean(1) > .5).astype(np.uint8)]); mesh('s6_seabed', PP, II, N=NN, C=CC, A=None, S=SS); import world.s6_sea.common as K; K._SB = None
    mvd = np.abs(PP[u, 1] - P[u, 1]); print(f'  近くだけの直し：三角 {len(I)} → {len(II)}（+{len(II) - len(I)}）、動いた範囲 x {P[u[mvd > .005], 0].min():.1f}〜{P[u[mvd > .005], 0].max():.1f}、床の端の盛り 最大 {float((up * inn).max()):.2f}m、岩の彫り ±{float(np.abs(dd * w).max()):.2f}m')
if __name__ == '__main__': apply()

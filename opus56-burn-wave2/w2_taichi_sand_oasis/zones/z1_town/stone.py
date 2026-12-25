"""石組み: 目地の浅い石（芯に詰め物）・扇形の石段・砂に埋まる敷石・すり減った敷居。水ぎわの石は濡れて黒ずみ、上端は段差なしで乾いた色へ移る"""
import numpy as np, math
import core.kit as K
from core.kit import Mesh, join
WET, DRY = 'ceramic_cream', 'rock_pale'
def _strips(R, mats, T, flip=False):
    """R: (行, 列, 3) の点。行と行の間を帯にし、mats[行][列] の材質で張る。つぶれた面は捨てる"""
    a, b = R.shape[:2]; I = np.arange(a * b).reshape(a, b); Q = np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4); M = np.repeat(np.asarray(mats).reshape(-1), 2); F = np.stack([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]], 1).reshape(-1, 3); P = R.reshape(-1, 3); F = F[:, ::-1] if flip else F
    ar = np.linalg.norm(np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]), axis=1); k = ar > 1e-7; o = []
    for m, nm in enumerate((DRY, WET, DRY)):  # T[2] は行ごとの明暗（濡れから乾きへの移り目）
        q = k & (M == m)
        if q.any(): u, i = np.unique(F[q], return_inverse=True); o.append(Mesh(P[u], i.reshape(-1, 3), names=[nm], T=np.full(len(u), T[m]) if np.isscalar(T[m]) else np.asarray(T[m], float)[u // b]))
    return join(o)
def wetline(x, y): return .195 + .035 * np.sin(x * 1.7 + 1.1 * np.sin(y * 1.7)) + .014 * np.sin(x * 4.3 + y * 3.3)
def block(O, I, z, zb, r, x0=0., y0=0., bev=.018):
    """1つの石。O: 外（手前）の縁, I: 奥の縁（同じ点数）, z: 天端, zb: 下端"""
    D = np.linalg.norm(I - O, axis=1); d = (I - O) / D[:, None]; W = wetline(O[:, 0] + x0, O[:, 1] + y0); e = z - bev; t0 = float(r.uniform(-.34, .20)); jz = r.normal(0, .0035, (4, len(O)))
    w1 = np.clip(W, zb, e); w2 = np.clip(W + .075 + .02 * np.sin(O[:, 0] * 2.9 + z * 40), zb, e); q = np.clip((W - z + .035) / .07, 0, 1) * D; q1 = np.where(W > z - .03, np.maximum(q, bev), bev); q2 = np.where((q1 > bev) & (q1 < D), np.minimum(q1 + .10 + .03 * np.sin(O[:, 0] * 3.7 + z * 31), D), q1)
    row = lambda k, h: np.c_[O + d * np.broadcast_to(k, D.shape)[:, None], np.broadcast_to(h, D.shape)]; R = np.stack([row(0, zb), row(0, w1), row(0, w2), row(0, e), row(bev, z + jz[0]), row(q1, z + jz[1]), row(q2, z + jz[1]), row((q2 + D) / 2, z + jz[2]), row(D, z)])
    n = len(O) - 1; wt = (W[:-1] + W[1:]) / 2 > z - .02; m = np.zeros((8, n), int); m[0] = 1; m[1] = 2; m[2] = np.where(wt, 1, 0); m[3] = m[2]; m[4] = 1; m[5] = 2; m[6] = m[7] = 0
    if W.max() < zb: m[:] = 0
    o = [_strips(R, m, (t0, -1.72 + t0 * .3, [0, -1.25, t0 + .06, 0, 0, -1.25, t0 + .06, 0, 0]))]; fl = 1 if z < .16 else 0
    for s, f in ((0, False), (-1, True)):  # 石の横（目地の壁）
        P = np.array([[*O[s], zb], [*O[s], e], [*(O[s] + d[s] * bev), z], [*I[s], z], [*I[s], zb]]); F = np.array([[0, 1, 2], [0, 2, 3], [0, 3, 4]]); o.append(Mesh(P, F[:, ::-1] if f else F, names=[WET if fl else DRY], T=np.full(5, -1.6 if fl else -.35)))
    return join(o)
def flag(poly, zt, th=.13, bev=.014, tint=0.):
    """砂に埋まる敷石。poly 反時計回り、zt: 各頂点の天端の高さ"""
    p = np.asarray(poly, float); c = p.mean(0); q = c + (p - c) * (1 - bev / np.maximum(np.linalg.norm(p - c, axis=1), .05))[:, None]; n = len(p); P = np.concatenate([np.c_[p, zt - th], np.c_[p, zt - bev * .8], np.c_[q, zt]]); i = np.arange(n); j = (i + 1) % n; F = [np.stack([i + a, j + a, j + a + n], -1) for a in (0, n)] + [np.stack([i + a, j + a + n, i + a + n], -1) for a in (0, n)] + [np.stack([np.full(n - 2, 2 * n), 2 * n + i[1:-1], 2 * n + i[2:]], -1)]
    return Mesh(P, np.concatenate(F), names=[DRY], T=np.full(3 * n, tint))
def corners(p, r, k=.22):
    """角を落として川石のような形にする（内側へだけ動かすので隣と重ならない）"""
    o = []; n = len(p)
    for i in range(n): a, b, c = p[i - 1], p[i], p[(i + 1) % n]; o += [b + (a - b) * k * r.uniform(.5, 1.2), b + (c - b) * k * r.uniform(.5, 1.2)]
    return np.array(o)
def paving(L, wd, H, r, row=.58, gap=.035, dens=1., up=.012, keep=None, cell=.62):
    """道の中心線 L に沿う敷石。長さ方向の列ごとに幅をずらして割り、隙間 gap を必ず残す。H(x,y)=地面。戻り値 (網, 石の数)。座標は L[0] を原点に、z は絶対値のまま"""
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]; t = np.gradient(L, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); at = lambda a, u: np.array([np.interp(a, s, L[:, 0]) - u * np.interp(a, s, t[:, 1]), np.interp(a, s, L[:, 1]) + u * np.interp(a, s, t[:, 0])]); a = 0.; o = []; k = 0; x0, y0 = L[0]
    while a < s[-1] - row * .6:
        h = row * r.uniform(.82, 1.18); u = u0 = -wd + r.uniform(-.14, .15); rl = wd + r.uniform(-.17, .13); k += 1  # 両の縁は列ごとに出入りさせる
        while u < rl - .12:
            w = cell * r.uniform(.70, 1.30); w = rl - u if u + w > rl - .24 else w; eg = -1 if u == u0 else 1 if u + w > rl - .01 else 0
            if w > .22 and r.random() < dens * (1 if abs(u + w / 2) < wd * .6 else .86):
                g = gap / 2; q = np.array([at(a + g + r.uniform(0, g), u + w - g - r.uniform(0, g)), at(a + g + r.uniform(0, g), u + g + r.uniform(0, g)), at(a + h - g - r.uniform(0, g), u + g + r.uniform(0, g)), at(a + h - g - r.uniform(0, g), u + w - g - r.uniform(0, g))])
                if keep is None or keep(*q.mean(0)):
                    q = q if K._area(q) > 0 else q[::-1]; z = H(q[:, 0], q[:, 1]); A = np.c_[q - q.mean(0), np.ones(4)]; f = np.linalg.lstsq(A, z, rcond=None)[0]; p = corners(q, r); hp = H(p[:, 0], p[:, 1]); zt = np.clip(np.c_[p - q.mean(0), np.ones(len(p))] @ f + up + r.normal(0, .004), hp + .002, hp + .032); v = (p - q.mean(0)) @ (at(a, 1.) - at(a, 0.)) * eg / (w / 2); zt = zt - .055 * np.clip(v * r.uniform(.7, 1.2) + r.uniform(-.25, .45), 0, 1) * abs(eg); o.append(flag(p - [x0, y0], zt, tint=r.uniform(-.40, .15)))
            u += w
        a += h
    return join(o), len(o)
def ring_paving(x, y, R0, R1, H, r, a0=0., a1=360., row=.55, gap=.035, up=.012, keep=None, cell=.62):
    """円環の敷石"""
    o = []; q0 = R0
    while q0 < R1 - .2:
        h = row * r.uniform(.85, 1.1); n = max(5, int(math.radians(a1 - a0) * (q0 + h / 2) / cell)); e = np.cumsum(np.r_[0, r.uniform(.75, 1.25, n)]); e = np.radians(a0 + (a1 - a0) * e / e[-1] + r.uniform(0, 30))
        for k in range(n):
            g = gap / 2; b0, b1 = e[k] + (g + r.uniform(0, g)) / (q0 + .1), e[k + 1] - (g + r.uniform(0, g)) / (q0 + .1); q = np.array([[c * math.cos(b), c * math.sin(b)] for c, b in ((q0 + g, b0), (q0 + h - g, b0), (q0 + h - g, b1), (q0 + g, b1))]) + [x, y]
            if keep is None or keep(*q.mean(0)): z = H(q[:, 0], q[:, 1]); A = np.c_[q - q.mean(0), np.ones(4)]; f = np.linalg.lstsq(A, z, rcond=None)[0]; p = corners(q, r); hp = H(p[:, 0], p[:, 1]); o.append(flag(p - [x, y], np.clip(np.c_[p - q.mean(0), np.ones(len(p))] @ f + up + r.normal(0, .004), hp + .002, hp + .032), tint=r.uniform(-.40, .15)))
        q0 += h
    return join(o), len(o)
# ---- 扇形の石段 ----
class Fan:
    """正面 -y、中心 (x,y)。段 j の外縁は楕円 (a_j, b_j)、天端 z_j。clip[j]=(ta,tb) は砂から出ている角の範囲"""
    def __init__(s, x, y, W, z0, n, rise=.175, tr=.68, side=.42): s.x, s.y, s.W, s.z0, s.n, s.rise, s.tr, s.side = x, y, W, z0, n, rise, tr, side; s.clip = [(np.pi, 2 * np.pi)] * n; s.back = 1.3
    def a(s, j): return s.W / 2 + j * s.side
    def b(s, j): return 1. + j * s.tr
    def z(s, j): return s.z0 - j * s.rise
    def tread(s, X, Y):
        """段の上の点の高さ（段の外は None）"""
        u, v = X - s.x, Y - s.y
        if v >= 0: return s.z0 if abs(u) < s.W / 2 and v < s.back else None
        for j in range(s.n):
            if (u / s.a(j)) ** 2 + (v / s.b(j)) ** 2 <= 1: return s.z(j)
        return None
    def fit(s, H):
        """砂の面が段より高くなる所で段を砂に潜らせる"""
        for j in range(s.n):
            t = np.linspace(np.pi, 2 * np.pi, 121); g = H(s.x + (s.a(j) - .1) * np.cos(t), s.y + (s.b(j) - s.tr * .5) * np.sin(t)) < s.z(j) + .04; m = 60; g[45:76] = True; i = m
            while i > 0 and g[i - 1]: i -= 1
            k = m
            while k < 120 and g[k + 1]: k += 1
            s.clip[j] = (t[i], t[k])
        return s
    def cuts(s, H, m=.15, seg=2.0):
        """段のすぐ下に砂が来る所だけ、砂を切り下げる矩形の列"""
        o = []
        for j in range(s.n):
            ta, tb = s.clip[j]; e = np.linspace(ta, tb, 80); c = np.c_[s.a(j) * np.cos(e), s.b(j) * np.sin(e)]; L = np.linalg.norm(np.diff(c, axis=0), axis=1).sum(); k = max(1, int(round(L / seg)))
            for q in range(k):
                t = np.linspace(ta + (tb - ta) * q / k, ta + (tb - ta) * (q + 1) / k, 7); P = np.c_[s.x + (s.a(j) - s.side * .5) * np.cos(t), s.y + (s.b(j) - s.tr * .5) * np.sin(t)]
                if max(float(H(s.x + (s.a(j) - s.side * f) * np.cos(t), s.y + (s.b(j) - s.tr * f) * np.sin(t)).max()) for f in (.05, .5, .95)) > s.z(j) - m + .02: d = P[-1] - P[0]; o.append((*P[3], float(np.linalg.norm(d)) + .1, s.tr + .16, s.z(j) - m - .03, math.degrees(math.atan2(d[1], d[0]))))
        return o
    def mesh(s, seed=0):
        r = np.random.default_rng(seed); o = []; prev = np.zeros(0)
        for j in range(s.n):
            a, b, z = s.a(j), s.b(j), s.z(j); ta, tb = s.clip[j]; dl = .5 / b; ta, tb = max(np.pi, ta - .45 / math.hypot(a * math.sin(ta), b * math.cos(ta))), min(2 * np.pi, tb + .45 / math.hypot(a * math.sin(tb), b * math.cos(tb))); T = np.linspace(ta, tb, 400); S = np.r_[0, np.cumsum(np.hypot(np.diff(a * np.cos(T)), np.diff(b * np.sin(T))))]; pv = np.interp(prev, T, S) if len(prev) else np.array([-9.]); J = [0.]
            while J[-1] < S[-1] - 1.15:
                c = J[-1] + r.uniform(.60, 1.02, 14); J.append(float(c[np.argmax(np.minimum(np.abs(c[:, None] - pv[None]).min(1), .30))]))
            J.append(S[-1]); J = np.array(J); prev = np.interp(J[1:-1], S, T); D = min(b - .05, s.tr + .07); wet = z < .16; zb = z - .9
            for k in range(len(J) - 1):
                u = np.interp(np.linspace(J[k] + .009, J[k + 1] - .009, 10 if -.1 < z < .5 else 5), S, T); O = np.c_[a * np.cos(u), b * np.sin(u)]; I = np.c_[(a - D) * np.cos(u), (b - D) * np.sin(u)]; o.append(block(O, I, z + r.normal(0, .004), zb, r, s.x, s.y))
            e = np.linspace(ta, tb, 40); q = np.concatenate([np.c_[(a - .024) * np.cos(e), (b - .024) * np.sin(e)], np.c_[(a - D - .02) * np.cos(e), (b - D - .02) * np.sin(e)][::-1]]); o.append(K.extrude(q, .9 - .026, (), WET if wet else DRY, z=zb).tint(-1.75 if wet else -.62))
        # 天端の踊り場: 石をずらして敷く
        X = np.linspace(-(s.W / 2 - .77), s.W / 2 - .77, 8)
        for k in range(7): u = np.linspace(X[k] + .009, X[k + 1] - .009, 4); O = np.c_[u, -.25 * np.sqrt(np.clip(1 - (u / (s.W / 2 - .75)) ** 2, 0, 1)) - .01]; o.append(block(O, np.c_[u, np.full(4, .10)], s.z0, s.z0 - .3, r, s.x, s.y))
        y = .115; hw = s.W / 2; k = 0
        while y < s.back - .15:
            h = min(r.uniform(.50, .64), s.back - y); h = s.back - y if s.back - y - h < .25 else h; e = np.r_[-hw, np.arange(-hw + (.42 if k % 2 else .84), hw - .35, .84) + r.uniform(-.08, .08), hw]
            for p, q in zip(e[:-1], e[1:]): u = np.linspace(p + .009, q - .009, 3); o.append(block(np.c_[u, np.full(3, y + .009)], np.c_[u, np.full(3, y + h - .009)], s.z0 + r.normal(0, .003), s.z0 - .9, r, s.x, s.y))
            y += h; k += 1
        o.append(K.box(s.W - .05, s.back + .22, .9 - .026, 0, DRY, z=s.z0 - .9).move(0, (s.back - .24) / 2, 0).tint(-.62)); return join(o)
    def border(s, H, r):
        """段と砂の境に置く捨て石 [(x,y,大きさ)]"""
        o = []
        for sd in (0, 1):
            sg = -1 if sd == 0 else 1; o += [(s.x + sg * (s.W / 2 + .16), s.y + v, r.uniform(.24, .36)) for v in np.arange(.15, s.back + .1, .46)]
            for j in range(s.n):
                t = s.clip[j][sd]; p = np.array([s.a(j) * math.cos(t), s.b(j) * math.sin(t)]); q = np.array([(s.a(j) - s.side) * math.cos(t), (s.b(j) - s.tr) * math.sin(t)]); tn = np.array([-math.sin(t) * s.a(j), math.cos(t) * s.b(j)]); tn = tn / np.linalg.norm(tn) * (1 if sd else -1)
                for f in (.15, .65): c = p + (q - p) * f + tn * r.uniform(.08, .20); o.append((s.x + c[0], s.y + c[1], r.uniform(.32, .50)))
                c = p + tn * r.uniform(.45, .75) + r.normal(0, .12, 2); o.append((s.x + c[0], s.y + c[1], r.uniform(.10, .20)))
        return o
def sill(w, d, r, th=.55):
    """門の敷居: 大きな板石を敷き、真ん中が踏まれてすり減っている"""
    o = []; ys = np.array([-d / 2, -d / 2 + d * .36, -d / 2 + d * .66, d / 2]); f = lambda x, y: .035 - .055 * np.exp(-(x / .62) ** 2) * (1 + .25 * np.cos(y * 2)) - .012 * np.exp(-((np.abs(y) - d / 2) / .10) ** 2)
    for k in range(3):
        e = np.r_[-w / 2, np.linspace(-w / 2, w / 2, 5 + k % 2)[1:-1] + r.uniform(-.08, .08, 3 + k % 2), w / 2]
        for p, q in zip(e[:-1], e[1:]):
            X, Y = np.meshgrid(np.linspace(p + .01, q - .01, 9), np.linspace(ys[k] + .01, ys[k + 1] - .01, 6), indexing='ij'); m = np.minimum(np.minimum(X - X.min(), X.max() - X), np.minimum(Y - Y.min(), Y.max() - Y)); Z = f(X, Y) - .012 * (m < 1e-6) + r.normal(0, .002); t = float(r.uniform(-.35, .1)); G = np.stack([X, Y, Z], -1); o.append(K.grid(G, mat=DRY).tint(t))
            b = np.concatenate([G[:, 0], G[-1, 1:], G[-2::-1, -1], G[0, -2:0:-1]]); o.append(K.grid(np.stack([b, b - [0, 0, th]], 1), wrapu=True, flip=True, mat=DRY).tint(t - .3))
    o.append(K.box(w - .04, d - .04, th - .05, 0, DRY, z=-th).tint(-.7)); return join(o)

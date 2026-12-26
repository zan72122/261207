"""小道具：噴水と水、バラのアーチ、緋色の絹のカーテン、オレンジの鉢、散った花びら。"""
from kit import *
from arch import MARBLE, MARBLE2, TURQ, GOLD, UP, HX, HZ, BAY, YS, WOOD
FC = np.array([-1.75, 0, -2.7]); AC = np.array([1.25, 0, -.62]); AW, AH = 1.18, 1.86   # 噴水の中心／アーチの中心、内側の半幅、直線部の高さ
ROSE = lch(.455, .178, 21); ROSE_T = np.array(lch(.40, .155, 25)) * .75; LEAF = lch(.47, .085, 138); LEAF_T = lch(.42, .10, 125) * .55; SILK = lch(.400, .148, 19); SILK_T = np.array(lch(.42, .16, 24)) * .8; SHEER = lch(.365, .135, 18); SHEER_T = np.array(lch(.56, .180, 20)) * .88
# ------------------------------------------------ 噴水
def fountain(S):
    c = FC; m, mo = [], []; ap = 1.32  # 八角の水盤（内接半径）
    out = Prof(.10, 0).line(.10, .07).line(.075, .07).arc(.0, .05, .5, 7).line(.045, .125).arc(-.03, .035, -.28).line(.015, .39).arc(.05, .045, .25, 6).line(.085, .435).arc(0, .075, .5, 9).line(.02, .51).line(-.115, .51).line(-.13, .495); inn = Prof(-.13, .495).line(-.13, .06)
    for k in range(8):
        a = np.radians(45 * k + 22.5); n = np.array([np.sin(a), 0, np.cos(a)]); d = np.array([np.cos(a), 0, -np.sin(a)]); hw = ap * np.tan(np.pi / 8); C = c + n * ap + np.array([-hw, hw])[:, None] * d; t = np.tan(np.pi / 8)
        for pr, L in ((out, m), (inn, mo)):
            p, nn = pr.build(); L.append(Grid(C[:, None] + n * p[None, :, :1] + d * (np.array([-1, 1.])[:, None, None] * p[None, :, :1] * t) + UP * p[None, :, 1:], N=np.repeat((n * nn[:, :1] + UP * nn[:, 1:])[None], 2, 0), dens=1.2))
        # 側面の浅い鏡板
        pp = np.array([[-hw + .08, .165], [hw - .08, .165], [hw - .08, .355], [-hw + .08, .355]]); pr = Prof(0, 0).line(0, .014).line(.014, .014).arc(.018, -.012, .3, 4); p, nn = pr.build(); nn = -nn
        for q in range(4): A, B = pp[q], pp[(q + 1) % 4]; tt = (B - A) / np.linalg.norm(B - A); ii = np.array([-tt[1], tt[0]]); P0 = A + p[:, :1] * (ii + tt); P1 = B + p[:, :1] * (ii - tt); F = lambda q2: c + n * (ap + .0155) + d * q2[..., :1] + UP * q2[..., 1:]; m.append(Grid(np.stack([F(P0) + n * p[:, 1:], F(P1) + n * p[:, 1:]]), N=np.repeat(((d * ii[0] + UP * ii[1]) * nn[:, :1] + n * nn[:, 1:])[None], 2, 0)))
    th = np.linspace(0, 2 * np.pi, 41); r = np.linspace(.20, 1.0, 9); ph = ((th - np.pi / 8 + np.pi / 8) % (np.pi / 4)) - np.pi / 8; R8 = (ap - .13) / np.cos(((th) % (np.pi / 4)) - np.pi / 8 if 0 else ((th + np.pi / 8 - np.pi / 8) % (np.pi / 4)) - np.pi / 8); mo.append(Grid(c + np.stack([np.sin(th)[:, None] * r * R8[:, None], np.full((41, 9), .06), np.cos(th)[:, None] * r * R8[:, None]], -1), N=UP, toward=UP))
    def bowl(y, R, rin, lobes, h):  # 襞（ひだ）のある水盤：下面は花びら形のふくらみ、縁は丸く返る
        n = 128; a = np.linspace(0, 2 * np.pi, n + 1); v = np.linspace(0, 1, 15); lob = np.abs(np.sin(a * lobes / 2)) ** .7; rr = rin + (R - rin) * np.sin(v * np.pi / 2) ** .9; yy = y - h + h * (1 - np.cos(v * np.pi / 2)) ** .95; amp = .030 * R / .8 * np.sin(np.pi * np.clip(v * 1.02, 0, 1)) ** .8; r2 = rr[None] + (lob[:, None] - .5) * amp; P = np.stack([np.sin(a)[:, None] * r2, np.broadcast_to(yy, r2.shape), np.cos(a)[:, None] * r2], -1); o = [Grid(c + P, away=c + [0, y + .3, 0], dens=1.3)]
        q = Prof(R, y).line(R + .012, y).arc(0, .045, .5, 9).line(R - .03, y + .042).arc(-(R - .03) + .10, -h * .62, .16, 14); o.append(revolve(q, c, 64, dens=1.2)); return o
    ped = Prof(.34, .06).line(.34, .16).arc(-.04, .06, .3).line(.27, .24).line(.27, .30).arc(-.06, .16, -.22, 9).line(.19, .48).arc(0, .05, .5, 7).line(.17, .53).arc(.04, .22, .18, 9).arc(-.09, .16, -.12, 9).line(.12, .93).arc(0, .04, .5, 7).line(.13, .98).arc(.10, .10, .22, 7); m.append(revolve(ped, c, 40, dens=1.2)); m += bowl(1.26, .82, .20, 20, .22)
    st2 = Prof(.10, 1.10).line(.13, 1.12).line(.13, 1.30).arc(-.05, .06, -.25).line(.07, 1.38).arc(.03, .16, .2, 9).arc(-.05, .10, -.14, 7).line(.05, 1.66).arc(0, .03, .5, 5).line(.055, 1.70).arc(.05, .06, .22); m.append(revolve(st2, c, 32, dens=1.3)); m += bowl(1.90, .45, .10, 14, .15); st3 = Prof(.05, 1.80).line(.07, 1.82).line(.07, 1.92).arc(-.035, .05, -.25).line(.030, 1.99).arc(.0, .03, .5, 5).line(.03, 2.02).arc(.03, .07, .16, 7).arc(-.045, .11, .10, 9).line(.012, 2.215).line(.0, 2.22); m.append(revolve(st3, c, 24, dens=1.4))
    S.lm('fountain', m, MARBLE, 'marble', h=.07, dens=1.25); S.lm('mosaic', mo, TURQ, 'mosaic', h=.08, dens=1.2)
    # 水：動く物なので光の計算では光を遮らない（受けるだけ）
    rng = np.random.default_rng(3); w = []
    def disc(y, R, n=48, k=8, octa=False):
        t = np.linspace(0, 2 * np.pi, n + 1); r = np.linspace(0, 1, k); Rr = R / np.cos((t % (np.pi / 4)) - np.pi / 8) if octa else np.full(n + 1, R); return merge([Grid(c + np.stack([np.sin(t)[:, None] * r * Rr[:, None], np.full((n + 1, k), y), np.cos(t)[:, None] * r * Rr[:, None]], -1), N=UP, toward=UP)])[:3]
    S.mesh('waterpool', disc(.40, ap - .13, 64, 14, True), TURQ, 'water', h=.2, cast=0); S.mesh('waterbowl', cat([disc(1.275, .80, 48, 8), disc(1.915, .43, 40, 6)])[:3], TURQ, 'water', h=.2, cast=0)
    def stream(p0, v0, y1, r0, seed):  # 落ちる水：重力の放物線。速くなるほど細り、終わりは粒に分かれる
        tt = (v0[1] + np.sqrt(v0[1] ** 2 + 2 * 9.8 * max(p0[1] - y1, 0))) / 9.8; t = np.linspace(0, tt, 26); P = p0 + v0 * t[:, None] + np.array([0, -4.9, 0]) * t[:, None] ** 2; sp = np.sqrt(v0[1] ** 2 + v0[0] ** 2 + v0[2] ** 2 + (9.8 * t) ** 2 + .25); g = np.random.default_rng(seed); r = r0 * np.sqrt(sp[0] / sp) * (1 + .22 * np.sin(t / tt * g.uniform(16, 26) + g.uniform(0, 6)) * (t / tt)); P[:, [0, 2]] += (t / tt)[:, None] ** 2 * .008 * np.sin(np.outer(t / tt * 9, [1, 1.3]) + g.uniform(0, 6, 2)); V, N, I = tube(P, r, 7); a = np.repeat(t / tt, 7); return V, N, I, np.concatenate([a, [0, 1]])
    parts, at = [], []
    for k in range(20): a = 2 * np.pi * (k + .5) / 20 + rng.uniform(-.03, .03); d = np.array([np.sin(a), 0, np.cos(a)]); o = stream(c + d * .845 + UP * 1.292, d * .38 + UP * .12, .40, .0075, k); parts.append(o[:3]); at.append(np.stack([o[3], np.full(len(o[3]), k * .37 % 1)], 1))
    for k in range(14): a = 2 * np.pi * (k + .5) / 14 + rng.uniform(-.03, .03); d = np.array([np.sin(a), 0, np.cos(a)]); o = stream(c + d * .472 + UP * 1.93, d * .30 + UP * .10, 1.275, .0060, 40 + k); parts.append(o[:3]); at.append(np.stack([o[3], np.full(len(o[3]), k * .53 % 1)], 1))
    for k in range(10): a = 2 * np.pi * k / 10; d = np.array([np.sin(a), 0, np.cos(a)]); o = stream(c + d * .012 + UP * 2.215, d * .62 + UP * 1.75, 1.915, .0055, 80 + k); parts.append(o[:3]); at.append(np.stack([o[3], np.full(len(o[3]), k * .71 % 1)], 1))
    V, N, I, _ = cat(parts); S.mesh('stream', (V, N, I), lch(.92, .03, 215), 'stream', h=.2, cast=0, attr=np.concatenate(at)); 
    u, v = np.meshgrid(np.linspace(0, np.pi, 6), np.linspace(0, 2 * np.pi, 9), indexing='ij'); B = merge([Grid(np.stack([np.sin(u) * np.cos(v), np.cos(u), np.sin(u) * np.sin(v)], -1), away=[0, 0, 0])])[:3]; M = []
    for k in range(260):
        z = rng.uniform(); a = rng.uniform(0, 6.283); lev = rng.choice(3, p=[.5, .3, .2]); R0, yb = [(.95, .40), (.56, 1.275), (.25, 1.93)][lev]; r = R0 + rng.normal(0, .05); h = rng.exponential(.045) if z < .7 else rng.uniform(0, [.8, .6, .6][lev]); M.append(xf(np.eye(3), c + [np.sin(a) * r, yb + .008 + h, np.cos(a) * r], rng.uniform(.0018, .0048)))
    S.mesh('drops', B, lch(.95, .02, 215), 'drop', h=.2, cast=0, inst=np.array(M))
# ------------------------------------------------ バラ
def rose(n, op, seed, nu=5, nv=6):
    """渦を巻く花びらを内から外へ。op=開き具合 0..1。半径およそ 1 の花"""
    g = np.random.default_rng(seed); P_, C_ = [], []; u = np.linspace(-1, 1, nu); v = 1 - (1 - np.linspace(0, 1, nv)) ** 1.55; U, V = np.meshgrid(u, v, indexing='ij'); phi = g.uniform(0, 6.28)
    for k in range(n):
        t = k / (n - 1); phi += 2.39996 + g.normal(0, .12); T = t ** .9; a0 = np.radians(-14 + 34 * T ** 1.3 * (.4 + op)); a1 = np.radians(-16 + (30 + 85 * op) * T ** 2.0) ; L = 1.0 + .10 * g.normal() - .12 * T + .25 * op * T; w0 = np.radians(118 - 66 * T); rb = .055 + .16 * T; curl = (.25 + 1.0 * op) * T ** 1.2
        rnd = np.sqrt(np.clip(1 - np.clip((V - .46) / .54, 0, 1) ** 2.8, .004, 1)); Q = U * rnd; ln = L * (1 + (.035 * np.exp(-(Q / .30) ** 2) + .022 * np.sin(Q * 3.7 + g.uniform(0, 6))) * T * V ** 2);  # 先へ向かって丸く閉じる輪郭
        s = np.linspace(0, 1, 24); al = a0 + (a1 - a0) * s ** 1.3 + curl * np.clip((s - .74) / .26, 0, 1) ** 1.6; dr = np.concatenate([[0], np.cumsum(np.sin((al[1:] + al[:-1]) / 2)) / 23]); dy = np.concatenate([[0], np.cumsum(np.cos((al[1:] + al[:-1]) / 2)) / 23]); X = V * ln / L
        r = rb + np.interp(X.ravel(), s, dr).reshape(X.shape) * L + .02 * T * np.sin(Q * 5 + g.uniform(0, 6)) * V; y = np.interp(X.ravel(), s, dy).reshape(X.shape) * L - .12 * T; r = np.maximum(r, .035 + .02 * T); W = w0 * 1.10 * rnd * (.42 + .72 * np.sin(np.clip(V, 0, 1) * 2.0) ** .8) * (.92 if t < .3 else 1); th = phi + U * W * np.interp(t, [0, .25, .5, 1], [.95, .85, .74, .66]); back = (.10 * T * Q ** 2 * V + .045 * T * np.abs(Q) ** 5 * V) * (1 + op); P = np.stack([np.sin(th) * (r + back), y, np.cos(th) * (r + back)], -1)
        P_.append(P); C_.append((T, X))
    parts = []
    for P, (T, X) in zip(P_, C_):
        L = .415 + .050 * T + .05 * X - .06 * (1 - X) ** 2; col = lchv(L, .172 + .012 * X, 20 + 5 * (1 - X)); parts.append(merge([Grid(P, away=[0, -.6, 0], col=col)]))
    # 萼と子房
    q = np.linspace(0, np.pi, 6); O = merge([revolve((np.stack([np.sin(q) * .13, -.24 - .13 * np.cos(q)], 1), norm(np.stack([np.sin(q), -np.cos(q)], 1))), [0, 0, 0], 8, col=lch(.50, .09, 130))]); parts.append(O)
    for k in range(5): a = k * 1.2566 + .3; ss_ = np.linspace(0, 1, 5); r = .10 + .42 * ss_; y = -.18 + .10 * np.sin(ss_ * 3) - .22 * ss_ ** 2; w = .10 * (1 - ss_) ** .7 * (1 + ss_); d = np.array([np.sin(a), 0, np.cos(a)]); e = np.array([np.cos(a), 0, -np.sin(a)]); parts.append(merge([Grid(np.stack([d * r[:, None] + UP * y[:, None] + e * w[:, None] * s for s in (-1, 1)], 0), away=[0, 1, 0], col=lch(.48, .09, 132))]))
    return cat(parts)
def leaflet(nu=3, nv=5):
    u = np.linspace(-1, 1, nu); v = np.linspace(0, 1, nv); U, V = np.meshgrid(u, v, indexing='ij'); w = .30 * np.sin(np.pi * V ** .82) ** .85 * (1 - .15 * V) + .004; P = np.stack([U * w, .10 * abs(U) * w / .3 * .8 - .16 * V ** 2 * .7 + .03 * V, V], -1); return merge([Grid(P, toward=UP)])[:3]
def basis(n, up=None, spin=0.):
    """n を +y とする回転行列"""
    n = norm(n); a = np.array([0, 0, 1.]) if up is None else np.asarray(up, float); x = np.cross(a, n); x = norm(x) if np.linalg.norm(x) > 1e-6 else np.array([1., 0, 0]); z = np.cross(x, n); R = np.stack([x, n, z], 1); return R @ rot([0, 1, 0], spin)
def arch_path(s):
    """s: 0..1 → 位置と外向き法線（アーチの面内）"""
    L = np.array([AH, np.pi * AW, AH]); c = np.cumsum(L); t = np.asarray(s) * c[-1]; P = np.zeros(t.shape + (3,)); N = np.zeros_like(P); a = t < c[0]; b = (t >= c[0]) & (t < c[1]); e = t >= c[1]; P[a] = np.stack([np.full(a.sum(), -AW), t[a], 0 * t[a]], -1); N[a] = [-1, 0, 0]; th = np.pi - (t[b] - c[0]) / AW; P[b] = np.stack([np.cos(th) * AW, AH + np.sin(th) * AW, 0 * th], -1); N[b] = np.stack([np.cos(th), np.sin(th), 0 * th], -1); P[e] = np.stack([np.full(e.sum(), AW), AH - (t[e] - c[1]), 0 * t[e]], -1); N[e] = [1, 0, 0]; return P + AC, N
def rosearch(S, dens=1.):
    rng = np.random.default_rng(11); parts = []; s = np.linspace(0, 1, 90)
    for dz in (-.26, .26): P, N = arch_path(s); parts.append(tube(P + [0, .0, dz], .017, 10))
    for q in np.linspace(.03, .97, 30): P, N = arch_path(np.array([q])); parts.append(tube(np.stack([P[0] + [0, 0, -.26], P[0] + [0, 0, .26]]), .0085, 7))
    V, N, I, _ = cat(parts); S.mesh('trellis', (V, N, I), lch(.86, .03, 85), 'enamel', h=.12)
    # 蔓：足元から巻き付いて上る
    parts = []; canes = []
    for k in range(12):
        left = k % 2; e = rng.uniform(.55, .80); q = np.linspace(0, e, 80); P, N = arch_path(q if left else 1 - q); f = rng.uniform(5, 9); ph = rng.uniform(0, 6.28); r = .035 + .09 * rng.uniform(.4, 1) * np.minimum(1, q * 6); off = N * (r * (.6 + .6 * np.sin(q * f * 6.28 + ph)))[:, None] + np.array([0, 0, 1.]) * (.20 * np.cos(q * f * 3.1 + ph) + rng.normal(0, .05))[:, None]; X = P + off; X += .012 * np.sin(q[:, None] * [61, 47, 53] + ph); parts.append(tube(X, np.linspace(.013, .004, 80), 7)); canes.append(X)
    # 葉：房（複葉）ごとに 5 枚
    M, col = [], []; n = int(1750 * dens)
    def twig(a, b, r0, seed):  # 房や花を蔓につなぐ小枝
        g = np.random.default_rng(seed); t = np.linspace(0, 1, 5)[:, None]; L = np.linalg.norm(b - a); parts.append(tube(a + (b - a) * t + np.array([0, -.16 * L, 0]) * np.sin(np.pi * t) + g.normal(0, .05 * L, 3) * np.sin(np.pi * t), np.linspace(r0, r0 * .6, 5), 4))
    for k in range(n):
        q = rng.uniform(.0, 1) if k % 4 else np.clip(rng.normal(.5, .17), .1, .9); P, N = arch_path(np.array([q])); P, N = P[0], N[0]; z = np.clip(rng.normal(0, .23), -.46, .46); top = np.sin(np.pi * np.clip((q - .2) / .6, 0, 1)); o = (.02 + min(abs(rng.normal(0, .10 + .06 * top)), .21 + .06 * top)) * (1 if rng.uniform() < .87 else -.55); p = P + N * o + [0, 0, z]; p[1] = max(p[1], .42 + rng.uniform(0, .1)); nn = norm(N * .8 * np.sign(o) + [0, .55, np.sign(z) * .6 * abs(z) / .25] + rng.normal(0, .45, 3)); d = norm(np.cross(nn, rng.normal(0, 1, 3)) + [0, -.25, 0]); d = norm(d - nn * (d @ nn)); x = np.cross(nn, d); sz = rng.uniform(.045, .072); (o > .06 or o < -.05) and twig(P + [0, 0, np.clip(z, -.27, .27)], p - d * sz * .1, .0024, k); c = rng.uniform(.80, 1.22) * np.array([rng.uniform(.9, 1.25), 1, rng.uniform(.8, 1.1)])
        for (a, l, tt) in ((0, 1.0, 1.55), (52, .92, .95), (-52, .92, .95), (60, .72, .30), (-60, .72, .30)):
            R = np.stack([x, nn, d], 1) @ rot([0, 1, 0], a) @ rot([1, 0, 0], rng.normal(-6, 14)) @ rot([0, 0, 1], rng.normal(0, 12)); M.append(xf(R, p + d * sz * tt, sz * l)); col.append(c * rng.uniform(.92, 1.08))
    S.mesh('leaf', leaflet(), LEAF, 'leaf', h=.14, two=1, tau=LEAF_T, inst=np.array(M), icol=np.array(col))
    # 花：外側と上に多く、数輪ずつ寄り合う
    kinds = [(rose(24, 1.0, 1, 7, 7), [], []), (rose(18, .55, 2, 7, 7), [], []), (rose(11, .12, 3), [], [])]; pts = []; tries = 0; want = int(300 * dens)
    while len(pts) < want and tries < 20000:
        tries += 1; q = rng.uniform(.03, .97) if rng.uniform() < .55 else np.clip(rng.normal(.5, .15), .2, .8); P, N = arch_path(np.array([q])); P, N = P[0], N[0]; a = rng.uniform(-1.25, 1.25) if rng.uniform() < .9 else rng.uniform(1.5, 4.7); a = a + (.35 if rng.uniform() < .5 else 0); nn = N * np.cos(a) + np.array([0, 0, 1.]) * np.sin(a); rr = .20 + rng.uniform(-.02, .07); p = P + N * np.cos(a) * rr * .95 + np.array([0, 0, 1.]) * np.sin(a) * (rr + .17); 
        if p[1] < .40: continue
        sz = rng.uniform(.038, .056); kd = rng.choice(3, p=[.55, .29, .16]); sz *= [1, .84, .62][kd]
        if any(np.linalg.norm(p - o) < (sz + s2) * 1.25 for o, s2 in pts): continue
        pts.append((p, sz)); twig(P + N * .02 + [0, 0, np.clip(p[2] - AC[2], -.26, .26)], p - .3 * sz * norm(nn), .0032, len(pts)); d = norm(nn + [0, .30, .12] + rng.normal(0, .22, 3)); kinds[kd][1].append(xf(basis(d, spin=rng.uniform(0, 360)), p, sz)); kinds[kd][2].append(rng.uniform(.86, 1.12) * np.array([1, rng.uniform(.8, 1.3), rng.uniform(.8, 1.3)]))
    V, N, I, _ = cat(parts); S.mesh('cane', (V, N, I), lch(.44, .055, 95), 'stem', h=.12)
    for i, (g, M, c) in enumerate(kinds): S.mesh(f'rose{i}', g, ROSE, 'petal', h=.05, two=1, tau=ROSE_T, inst=np.array(M), icol=np.array(c))
    print('roses', len(pts), 'leaflets', len(col))
    # 鉢（大理石の箱）と土
    m, soil = [], []
    for sx in (-1, 1):
        c = AC + [sx * AW, 0, 0]; hw, hd, h = .36, .44, .40
        for k in range(4):
            n = rot([0, 1, 0], 90 * k) @ [0, 0, 1.]; d = rot([0, 1, 0], 90 * k) @ [1., 0, 0]; a, b = (hd, hw) if k % 2 == 0 else (hw, hd); p, nn = Prof(.05, 0).line(.05, .06).arc(-.03, .03, -.3).line(.0, .10).line(0, .33).arc(.04, .03, .25).line(.055, .36).line(.055, .40).line(-.05, .40).line(-.05, .34).build(); m.append(Grid(np.stack([c + n * (a + p[:, :1]) - d * (b + p[:, :1]) + UP * p[:, 1:], c + n * (a + p[:, :1]) + d * (b + p[:, :1]) + UP * p[:, 1:]]), N=np.repeat((n * nn[:, :1] + UP * nn[:, 1:])[None], 2, 0)))
        soil.append(rect(c + [-hw + .05, .35, -hd + .05], [2 * hw - .1, 0, 0], [0, 0, 2 * hd - .1], UP))
    S.lm('planter', m, MARBLE, 'marble', h=.07, dens=1.3); S.lm('soil', soil, lch(.38, .035, 60), 'soil', h=.1, dens=.6)
    # 床に散った花びら
    u = np.linspace(-1, 1, 5); U, V = np.meshgrid(u, u, indexing='ij'); r = np.sqrt(np.clip(U ** 2 + V ** 2 - U ** 2 * V ** 2, 0, 1)); k = np.where((U == 0) & (V == 0), 0, np.maximum(abs(U), abs(V)) / np.maximum(np.hypot(U, V), 1e-9)); X, Z = U * k, V * k; pet = merge([Grid(np.stack([X * .9, .22 * (X ** 2 + .6 * Z ** 2) + .10 * Z ** 3, Z], -1), toward=UP)])[:3]; M, c = [], []
    for i in range(int(150 * dens)):
        a = rng.uniform(0, 6.28); d = abs(rng.normal(0, .95)); q = rng.integers(0, 9); g_ = np.random.default_rng(100 + q); cl = g_.normal(0, .75, 2) if i % 3 else rng.normal(0, 1.2, 2); d *= .42 if i % 3 else 1.; p = AC + [cl[0] * 1.2 + np.cos(a) * d * 1.2, .004, .25 + cl[1] * .8 + np.sin(a) * d]; 
        if abs(p[0] - AC[0]) > AW - .42 and abs(p[0] - AC[0]) < AW + .42 and abs(p[2] - AC[2]) < .5: continue
        M.append(xf(rot([0, 1, 0], rng.uniform(0, 360)) @ rot([1, 0, 0], rng.normal(0, 9)) @ rot([0, 0, 1], 180 if rng.uniform() < .3 else rng.normal(0, 9)), p + ([0, .005, 0]), rng.uniform(.014, .023))); c.append(np.ones(3) * rng.uniform(.85, 1.15))
    S.mesh('fallen', pet, ROSE, 'petal', h=.06, two=1, tau=ROSE_T, inst=np.array(M), icol=np.array(c))
    M, c = [], []; g_ = np.random.default_rng(77)  # 舞い落ちる花びら：道のりの真ん中の光を焼き、動きは表示側
    for i in range(14): q = g_.uniform(.24, .76); P, N = arch_path(np.array([q])); M.append(xf(rot([0, 1, 0], g_.uniform(0, 360)) @ rot([1, 0, 0], g_.uniform(0, 360)), [P[0][0] + g_.normal(0, .15), P[0][1] * .5, AC[2] + g_.uniform(.15, .75)], g_.uniform(.015, .022))); c.append(np.ones(3) * g_.uniform(.9, 1.15))
    S.mesh('petalfall', pet, ROSE, 'fall', h=.06, two=1, tau=ROSE_T, cast=0, inst=np.array(M), icol=np.array(c))
# ------------------------------------------------ カーテン
def curtain(S, zs=(-3.6, -1.2, 1.2), shut=(-3.6,)):
    """shut の間は閉め切った薄絹。日を透かして、奥の白い壁・床・天井を赤く染める仕掛け"""
    parts, tr, rods, veil = [], [], [], []; rng = np.random.default_rng(5); nu, nv = 150, 56
    for zc in zs:
        for sg in (-1, 1):
            u = np.linspace(0, 1, nu); v = np.linspace(0, 1, nv); y = 3.12 * (1 - v) + .012 * v; tie = 1.28; ph = rng.uniform(0, 6.28); yy = y[None]
            # 内側の縁（開口の中央寄り）と柱側の縁。結び目でしぼられて、下で少し広がる
            up_ = np.clip((yy - tie) / (3.12 - tie), 0, 1); lo = np.clip((tie - yy) / tie, 0, 1); inner = (.965 + .012 * np.sin(yy * 2.3 + sg)) + 0 * yy if zc in shut else np.where(yy >= tie, .145 + (.955 - .145) * up_ ** 1.75, .145 + .20 * np.sin(lo * np.pi / 2) ** .8 - .02 * lo); outer = np.where(yy >= tie, .0 + .0 * up_, .0); wid = inner - outer; nf0 = 9
            nf = 6 if zc in shut else 9; a = u[:, None] * nf * 2 * np.pi + ph + .55 * np.sin(yy * 2.1 + ph) + .35 * np.sin(u[:, None] * 13 + yy * 1.3); amp = np.clip((1.75 / nf) ** 2 / 4 - (wid / nf / 2) ** 2 * .62, .0009, None) ** .5 * .62 * (.70 + .30 * np.sin(u[:, None] * 7 + ph + yy)); amp = np.minimum(amp, .085); sag = .05 * np.sin(np.pi * up_) * u[:, None]; X = HX + .02 + amp * np.sin(a) + .22 * amp * np.sin(2 * a + 1) + .03 * np.exp(-((yy - tie) / .10) ** 2) * 0
            wv = outer + (u[:, None] + .30 / nf * np.sin(a + 1.57) * .55) * wid; Z = zc + sg * (.935 - wv); Y = np.broadcast_to(yy - sag, X.shape).copy(); P = np.stack([X, Y, Z], -1); c = np.where((u[:, None] > .965)[..., None], lch(.74, .11, 82), SILK); c = np.where((Y < .10)[..., None] & (Y > .055)[..., None], lch(.74, .11, 82), c); g = Grid(P, toward=[-1, 0, 0], col=np.broadcast_to(c, P.shape)); (veil if zc in shut else parts).append(merge([g]))
            if zc in shut: continue
            t = np.linspace(0, 2 * np.pi, 40); w = .083; ring = np.stack([HX + .02 + np.cos(t) * .072, tie + .015 * np.sin(t * 2), zc + sg * (.935 - .072 + np.sin(t) * w)], 1); tr.append(tube(ring, .013, 8)); 
            for j in range(14): b = rng.uniform(-.018, .018, 2); tr.append(tube(np.stack([np.linspace(HX - .06, HX - .062 + b[0], 6), np.linspace(tie, tie - .24, 6), zc + sg * (.90 + b[1] * np.linspace(.2, 1, 6))], 1), .0032, 5))
            tr.append(xform(merge([revolve(Prof(.0, 0).arc(.0, .05, .75, 9).line(0, .05), [0, 0, 0], 12)])[:3], xf(t=[HX - .06, tie - .035, zc + sg * .90], s=1)))
        rods.append(tube(np.array([[HX + .02, 3.15, zc - .97], [HX + .02, 3.15, zc + .97]]), .016, 10))
        for k in range(18): t = np.linspace(0, 2 * np.pi, 14); z = zc - .92 + k * .108; rods.append(tube(np.stack([HX + .02 + np.cos(t) * .026, 3.146 + np.sin(t) * .026, z + 0 * t], 1), .0045, 5))
    S.mesh('curtain', cat(parts), SILK, 'silk', h=.12, two=1, tau=SILK_T); veil and S.mesh('veil', cat(veil), SHEER, 'silk', h=.12, two=1, tau=SHEER_T); V, N, I, _ = cat(tr); S.mesh('tassel', (V, N, I), GOLD, 'gold', h=.1); V, N, I, _ = cat(rods); S.mesh('rod', (V, N, I), GOLD, 'gold', h=.12)
# ------------------------------------------------ オレンジの鉢
def oranges(S, at=((-4.75, -6.0), (4.75, -6.0), (-4.75, 6.0), (4.75, 6.0), (-4.75, .0))):
    rng = np.random.default_rng(21); pot = []; tr = []; M, C, O = [], [], []; so = []
    for (x, z) in at:
        c = np.array([x, 0, z]); p = Prof(.20, 0).line(.22, .0).line(.22, .05).arc(-.02, .02, -.3).line(.19, .08).arc(.10, .30, .12, 9).line(.29, .40).arc(0, .035, .5, 5).line(.315, .44).line(.315, .50).arc(-.0, .02, .5, 4).line(.27, .52).line(.26, .46); pot.append(revolve(p, c, 32)); so.append(revolve(Prof(.265, .46).line(.0001, .47), c, 16)); t = np.linspace(0, 1, 14); T = c + np.stack([.025 * np.sin(t * 4 + x), .45 + 1.0 * t, .02 * np.cos(t * 5 + z) - .02], 1); tr.append(tube(T, np.linspace(.030, .022, 14), 9)); cc = c + [0, 1.72, 0]; R = .50
        for k in range(7): a = k * .9; tr.append(tube(np.stack([T[-1] + (cc + np.array([np.sin(a) * .33, .10 + .1 * np.cos(a * 2), np.cos(a) * .33]) - T[-1]) * q for q in np.linspace(0, 1, 6)]), np.linspace(.015, .006, 6), 6))
        n = 1500; i = np.arange(n) + .5; y = 1 - 2 * i / n; a = i * 2.39996; r = np.sqrt(1 - y ** 2); D = np.stack([np.cos(a) * r, y, np.sin(a) * r], 1)
        for d in D:
            d = norm(d + rng.normal(0, .12, 3)); rr = R * (1 - abs(rng.normal(0, .13))) * (1 + .05 * np.sin(d[0] * 9 + x) * np.cos(d[1] * 8)); nn = norm(d + rng.normal(0, .42, 3) + [0, .25, 0]); e = norm(np.cross(nn, rng.normal(0, 1, 3)) + [0, -.35, 0]); e = norm(e - nn * (e @ nn)); M.append(xf(np.stack([np.cross(nn, e), nn, e], 1), cc + d * rr * [1, .96, 1] - e * .03, rng.uniform(.055, .085))); C.append(rng.uniform(.75, 1.2) * np.array([rng.uniform(.85, 1.2), 1, rng.uniform(.8, 1.05)]))
        for k in range(16): d = norm(rng.normal(0, 1, 3) * [1, .8, 1]); O.append(xf(np.eye(3), cc + d * R * .97, rng.uniform(.030, .037)))
    S.lm('pot', pot, lch(.60, .085, 48), 'terracotta', h=.09, dens=1.0); S.lm('potsoil', so, lch(.38, .035, 60), 'soil', h=.1, dens=.5); V, N, I, _ = cat(tr); S.mesh('trunk', (V, N, I), lch(.47, .045, 70), 'stem', h=.1); S.mesh('oleaf', leaflet(), lch(.43, .085, 142), 'leaf', h=.16, two=1, tau=LEAF_T, inst=np.array(M), icol=np.array(C)); u, v = np.meshgrid(np.linspace(0, np.pi, 9), np.linspace(0, 2 * np.pi, 13), indexing='ij'); B = merge([Grid(np.stack([np.sin(u) * np.cos(v), np.cos(u) * .96, np.sin(u) * np.sin(v)], -1), away=[0, 0, 0])])[:3]; S.mesh('orange', B, lch(.70, .165, 55), 'fruit', h=.05, inst=np.array(O))
def build(S): fountain(S); rosearch(S); curtain(S); oranges(S)
if __name__ == '__main__':
    from light import light; import arch
    S = Scene(); S.light = light(); arch.build(S); build(S); r = S.write(BUILD + '/t_props', 2048, 37.); print(sum(len(m['I']) * (len(m['inst']) if m.get('inst') is not None else 1) for m in r), 'tris', sum((len(m['V']) * (len(m['inst']) if m.get('inst') is not None else 1)) * (2 if m['two'] else 1) for m in r if m['kind'] == 'vtx'), 'light verts')
    for m in r:
        if m['kind'] == 'vtx': print(m['name'], len(m['V']), len(m['inst']) if m.get('inst') is not None else 1, end=' | ')

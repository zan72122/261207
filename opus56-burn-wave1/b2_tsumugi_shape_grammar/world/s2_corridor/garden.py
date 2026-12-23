"""門塔と左の庭：円堂・東屋・養い床・巻き貝の塔・珊瑚垣の迷路・大階段・散歩道、および痕跡（砂だまり・小貝・滴り）。"""
from small import *
# ---- 彫る
def podium(R=5.6, n=4, shape=octa):
    k = Kit(); pr = []; h = .17
    for j in range(n): r = R - .42 * j; y = -h * (n - 1 - j); pr += [(r, y - h), (r, y - .05), *arc((r - .02, y - .022), .022, -60, 90, 5)]
    pr = [(R, -2.6)] + pr + [(R - .42 * (n - 1) - .5, .0)]; P, I = ngon(pr, shape, 256); k.add((P, I), 'pearl', paint(P, (.895, .030, 60), dL=.025, seed=91)); r0 = R - .42 * (n - 1) - .55
    for q0, q1, m, c in ((.9, 1.7, 16, 0), (1.76, 2.6, 24, 1), (2.66, r0, 32, 2)):
        for a in range(m): w = np.pi / m * .97; t = np.linspace(-1, 1, 7); q = np.concatenate([np.stack([np.sin(t * w), np.cos(t * w)], 1) * q0, np.stack([np.sin(-t * w), np.cos(-t * w)], 1) * (q1 - .03 + .0 * t)[:, None]]); A = 2 * np.pi * a / m; P, I = extrude(q @ np.array([[np.cos(A), -np.sin(A)], [np.sin(A), np.cos(A)]]), .05, .012); k.add((P - [0, .028, 0], I), 'tile', [(.90, .045, 200), (.915, .028, 60), (.89, .045, 20), (.88, .045, 310)][(a + c) % 2 * (c + 1)])
    P, I, u = star(.86, 8, .05, 200, 20); k.add((P, I), 'nacre', paint(P, (.92, .04, 40), seed=92)); return k
def rotunda_top():
    """円堂の上：八角の軒 → 胸壁の貝 → 大きな葱花の屋根。y=0 が弧の上端"""
    k = Kit(); a = 4.25; o = octa; P, I = ngon(mold((a - .5, -.02), (a + .22, 0), arc((a + .22, .05), .05, -90, 90, 6), (a + .20, .12), (a + .20, .42), arc((a + .26, .47), .06, 180, 90, 5), (a + .44, .62), arc((a + .46, .68), .06, -90, 90, 6), (a + .1, .80), (a - .25, .95), (a - .30, 1.35), arc((a - .26, 1.42), .06, -90, 90, 6), (a - .6, 1.55), (3.3, 1.56)), o, 176, caps=False); k.add((P, I), 'pearl', paint(P, IVORY, ROSE, ss(.15, 0, np.abs(P[:, 1] - .27)) * .45, seed=93)); k.balls(np.concatenate([xf(np.c_[np.linspace(-1.75, 1.75, 22), np.full(22, .52), np.full(22, a + .34)], TRS(yaw=45 * j)) for j in range(8)]), .055); q, J, w, v = scallop(.20, 9, .3, .08, 38, 10, 150, .05); c = ribc(q, SH[0], 1 - w)
    for j in range(8):
        for x in np.linspace(-1.5, 1.5, 7): k.add((q, J), 'nacre', c, M=mul(TRS(yaw=45 * j), TRS([x, .17, a + .19])))
        Q, L, W_, V = scallop(1.15, 15, .30, .05, 62, 14, 156, .04); k.add((Q, L), 'pearl', ribc(Q, ((.915, .034, 50), (.82, .075, 15)), (1 - W_) * (.3 + .7 * V)), M=mul(TRS(yaw=45 * j), TRS([0, .84, a + .08], R=rot([1, 0, 0], -6)))); k.balls([xf([[0, .98, a + .34]], TRS(yaw=45 * j))[0]], .13); S, L, _, vv = spire(1.5, .17, 7, .9, 0, 0, 16); k.add((S, L), 'pearl', ribc(S, SH[1], np.abs(vv - .5)), M=mul(TRS(yaw=45 * j + 22.5), TRS([0, .78, (a + .15) / np.cos(np.pi / 8)]))); k.balls([xf([[0, 2.21, (a + .15) / np.cos(np.pi / 8)]], TRS(yaw=45 * j + 22.5))[0]], .08, GOLD, 'gold')
    P, I, v, r = onion(3.45, 5.9, 32, .05, 224, 64); k.add((P + [0, 1.5, 0], I), 'pearl', paint(P, (.905, .034, 35), (.80, .080, 10), (1 - r) * .75 + .25 * ss(.3, .9, v), seed=94)); P, I = lathe(mold((.42, 7.0), (.50, 7.18), (.26, 7.32), (.20, 7.6), (.36, 7.78), (.12, 8.0), (.04, 9.6)), 48, sub=60); k.add((P, I), 'gold'); k.balls([[0, 8.12, 0], [0, 9.66, 0]], [.30, .17]); return k
def arbor(i):
    """東屋の屋根：0=帆立八枚の傘 1=平たい巻き貝の笠 2=葱花。y=0 が柱の頂、柱は半径 1.7 の輪"""
    k = Kit(); P, I = tube(ring(1.7, .04, 72), .10, 14, closed=True); k.add((P, I), 'gold')
    if i == 0:
        q, J, w, v = scallop(2.55, 11, .24, .035, 78, 40, 60, .035); c = ribc(q, ((.915, .032, 45), (.81, .085, 15)), (1 - w) * (.4 + .6 * v))
        for a in range(8): M = mul(TRS([0, 1.12, 0], 45 * a), TRS(R=rot([1, 0, 0], 112))); k.add((q * [1, 1, -1], J[:, ::-1]), 'nacre', c, M=M); k.balls([xf([[0, 2.52, -.12]], M)[0]], .07)
        P, I, u, v = spire(1.25, .30, 6, .9, 0, 0, 22); k.add((P + [0, .98, 0], I), 'nacre', ribc(P, SH[1], np.abs(v - .5))); k.balls([[0, 2.18, 0]], .10, GOLD, 'gold')
    elif i == 1: P, I, u, v = spire(2.5, 2.15, 6, 1.0, 9, 900, 40); k.add((P + [0, -.05, 0], I), 'nacre', ribc(P, ((.92, .032, 60), (.80, .085, 30)), ss(.25, .5, np.abs(v - .5)) * .9)); k.balls([[0, 2.33, 0]], .14); k.balls(ring(2.0, .02, 40), .055)
    else: P, I, v, r = onion(1.95, 2.9, 20, .06, 300, 100); k.add((P + [0, .06, 0], I), 'pearl', paint(P, (.905, .030, 200), (.80, .07, 230), (1 - r) * .8, seed=95)); k.balls(ring(1.98, .06, 44), .055); P, I = lathe(mold((.14, 2.75), (.20, 2.9), (.08, 3.0), (.02, 3.7)), 32, sub=24); k.add((P, I), 'gold'); k.balls([[0, 3.05, 0], [0, 3.72, 0]], [.13, .08])
    return k
_POOL = None
def pools():
    """池の中心 (x,z)・半径・水面の高さ・色相・縁の波。間隔はポアソン、半径は間隔より大きく取り、高い池が低い池へ被さる"""
    global _POOL
    if _POOL is None:
        rg = np.random.default_rng(31); q = lambda x, z: (((x + 38 + .15 * (z + 109.5)) / 10.5) ** 2 + ((z + 109.5) / 10.0) ** 2 < 1.0).astype(float); C = poisson([-51, -121], [-25, -98], lambda x, z: 1.7 + 1.0 * ss(-.2, .25, fbm(np.stack([x, 0 * x, z], -1), .2, 2, 46)), 40000, 12, q); n = len(C); from scipy.spatial import cKDTree
        d = cKDTree(C).query(C, 3)[0][:, 1:].mean(1); R = np.minimum(d * rg.uniform(.92, 1.22, n), 2.65); H = ground(C[:, 0], C[:, 1]) + .30 + rg.uniform(0, .22, n); e = np.array([[-38.5, -97.4]]); _POOL = np.r_[C, e], np.r_[R, 2.75], np.r_[H, float(ground(*e[0])) + .95], np.r_[rg.choice([20, 200, 320, 60, 185], n), 190], np.r_[rg.integers(7, 12, n), 11]      # 最後の一つは滝の足元、大貝の池
    return _POOL
def terrace(x, z):
    """養い床の高さ：石灰華段丘と同じ成り立ち。各池は「平らな底→丸い縁→外へ膨らんで落ちる壁」の輪郭を持ち、全体は最大値で重ねる。
    戻り値 (高さ, 輪郭の位置 d（<.84 が底、≈.93 が縁、>1 が壁）, 池の番号 (-1=池の外), 壁の襞)"""
    x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); C, R, H, _, M = pools(); y = ground(x, z) - .5; dd = np.full(x.shape, 9.); idx = np.full(x.shape, -1); fl = np.zeros(x.shape)
    for j in range(len(C)):
        u, v = x - C[j, 0], z - C[j, 1]; r = np.hypot(u, v) / R[j]
        if not (r < 1.9).any(): continue
        t = np.arctan2(u, v); lobe = np.abs(np.cos(M[j] * t / 2 + j)); d = r / (1 + .085 * (lobe ** .6 - .5) + .05 * np.sin(2 * t + j)); w = np.maximum(d - .95, 0) * R[j]; f2 = np.abs(np.cos(M[j] * 2 * t)); h = H[j] - .15 * (1 - ss(.80, .90, d)) + .05 * np.exp(-((d - .925) / .035) ** 2) - (1.25 * w + 5.5 * w ** 2) * (1 + .22 * f2) - .05 * ss(0, .1, w); k = h > y; y = np.where(k, h, y); dd = np.where(k, d, dd); idx = np.where(k, j, idx); fl = np.where(k, f2, fl)
    return y, dd, idx, fl
def cascade():
    nx, nz = 350, 340; X, Z = np.meshgrid(np.linspace(-53, -23, nx), np.linspace(-124, -93, nz), indexing='ij'); Y, d, j, fl = terrace(X, Z); P = np.stack([X, Y, Z], -1).reshape(-1, 3); I = tri_grid(nx, nz)[:, ::-1]; keep = (Y > ground(X, Z) - .30).ravel(); I = I[keep[I].any(1)]; u, inv = np.unique(I, return_inverse=True); d, j, fl = d.ravel(), j.ravel(), fl.ravel(); hu = pools()[3][np.maximum(j, 0)]; c = paint(P, (.920, .024, 62), seed=120); c = mixc(c, lch(np.full(len(P), .81), .075, hu), (1 - ss(.78, .88, d)) * .9); c = mixc(c, lch(np.full(len(P), .79), .075, np.where(hu > 100, hu, 15)), ss(.97, 1.12, d) * (.20 + .75 * (1 - fl))); return Kit().add((P[u], inv.reshape(-1, 3)), 'pearl', c[u])
def clampearl():
    """口を開けたシャコ貝と大粒の真珠（半径1）"""
    k = Kit(); c = ((.92, .035, 40), (.78, .10, 350))
    for s in (0, 1): q, J, v = clam(1.0, 5, .42, 180, 54, .05); w = np.abs(np.sin(np.arctan2(q[:, 0], q[:, 1]) * 9)); k.add((q, J), 'nacre', ribc(q, c, ss(.75, 1.0, v) * .9 + .15 * w), M=TRS([0, .30, -.55], R=rot([1, 0, 0], 72) if not s else rot([1, 0, 0], 6) @ np.diag([1, 1, -1.])))
    P, I = lathe(mold((0, .02), (.55, .06), (.62, .12), (.5, .20), (.3, .22), (0, .20)), 120, mod=lambda T, K: 1 + .10 * np.sin(8 * T) * K * (1 - K) * 4, sub=40); k.add((P + [0, .02, .0], I), 'soft', (.86, .07, 5)); k.balls([[0, .46, .05]], .27, (.95, .022, 60)); k.balls([[.34, .28, .22], [-.36, .27, .12], [.20, .27, .40]], [.07, .055, .05], (.93, .035, 330)); return k
def shelltower(i):
    """巻き貝の塔：螺旋の縁に玉、窓明かり、足元に扉と段。高さ 1 でなく実寸"""
    H, R, tn = [(15.0, 2.5, 9), (11.5, 2.3, 7), (19.0, 2.7, 12)][i]; k = Kit(); c = [((.915, .034, 45), (.80, .085, 15)), ((.91, .030, 200), (.78, .070, 230)), ((.91, .034, 320), (.79, .080, 335))][i]; nu, nv = tn * 56, 26; P, I, u, v = spire(H, R, tn, .85, 0, nu, nv); G = P.reshape(nu, nv, 3); rb = np.abs(np.sin(u * tn * 2 * np.pi * 7)) ** .7; k.add((P * np.c_[1 + .035 * rb, 1 + 0 * rb, 1 + .035 * rb], I), 'pearl', paint(P, c[0], c[1], np.clip(ss(.22, .5, np.abs(v - .5)) * .75 + (1 - rb) * .22, 0, 1), seed=97)); out = G[:, 0]; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(out, axis=0), axis=1))]; n = int(d[-1] * .93 / .34); q = np.linspace(0, d[-1] * .93, n); X = np.stack([np.interp(q, d, out[:, j]) for j in range(3)], 1); k.balls(X * [1.03, 1, 1.03], np.linspace(.115, .035, n))
    fr = curve('ogee', .62, 1.25, 25); pr = np.concatenate([mold((-.12, .02), arc((-.06, .06), .06, 180, 0, 7), (0, 0)), [[0, -.2], [-.12, -.2]]]); F = Kit(); C3 = np.c_[np.concatenate([[[fr[0, 0], -.3]], fr, [[fr[-1, 0], -.3]]]), np.zeros(51)]; p, j = sweep(C3, pr, up=(0, 0, 1)); F.add((p, j), 'pearl', IVORY); p, j = extrude(np.concatenate([[[-.31, -.3]], fr, [[.31, -.3]]])[::-1], .05); F.add((p[:, [0, 2, 1]] * [1, 1, 1] - [0, 0, .04], j[:, ::-1]), 'window', (.95, .05, 75)); L = [(np.stack([np.zeros(9), np.linspace(-.3, 1.2, 9)], 1), .018)] + [(np.stack([np.linspace(-.3, .3, 7), np.full(7, y)], 1), .014) for y in (0, .35, .7)]; p, j = lace(L, .013, 1.); F.add((p + [0, 0, .03], j), 'gold'); q, J, w, vv = scallop(.24, 9, .4, .07, 40, 14, 150, .05); F.add((q, J), 'nacre', ribc(q, SH[0], 1 - w), M=TRS([0, 1.12, .08]))
    for t in range(1, int(tn * 1.9)):            # 窓：各段の膨らみの上へ（外法線の向きに取り付く）
        U = (t * .53 + .15) / tn
        if U > .72: break
        a = int(U * nu); p = G[a, 0]; yaw = np.degrees(np.arctan2(p[0], p[2])); s = (1 - U) * 1.12; o = np.array([p[0], p[1] - .45 * s, p[2]]) * [1.0, 1, 1.0]; k.join(F, TRS(o, yaw, s))
    D = Kit(); fr2 = curve('ogee', 1.3, 2.7, 41); C3 = np.c_[np.concatenate([[[fr2[0, 0], -.1]], fr2, [[fr2[-1, 0], -.1]]]), np.zeros(83)]; p, j = sweep(C3, pr * 2.0, up=(0, 0, 1)); D.add((p, j), 'pearl', paint(p, IVORY, seed=98)); p, j = extrude(np.concatenate([[[-.65, -.1]], fr2, [[.65, -.1]]])[::-1], .06); D.add((p[:, [0, 2, 1]] - [0, 0, .10], j[:, ::-1]), 'pearl', (.82, .060, 200)); s = .30; L = [(np.array([(e + .5 * (f % 2)) * s, f * s * .3]) + np.stack([np.cos(t), np.sin(t)], 1) * s * .5, .016) for t in [np.linspace(0, np.pi, 24)] for f in range(30) for e in range(-3, 4)]; p, j = lace(clip(L, np.concatenate([[[-.65, 0]], fr2, [[.65, 0]]])), .016, 1.); D.add((p, j), 'gold'); D.balls([[0, 1.2, .08]], .07); q, J, w, vv = scallop(.55, 13, .4, .06, 90, 30, 156, .04); D.add((q, J), 'nacre', ribc(q, SH[0], 1 - w), M=TRS([0, 2.55, .16])); k.join(D, TRS([0, .15, R * .93], 0, 1))
    P, I = ngon([(R * 1.55, -3), (R * 1.55, -.32), (R * 1.52, -.28), (R * 1.38, -.28), (R * 1.38, -.12), (R * 1.35, -.08), (R * 1.22, -.08), (R * 1.22, .10), (R * 1.18, .14), (R * .8, .16)], lambda T: 1 + .022 * (np.abs(np.cos(11 * T)) ** .7 - .5), 220, True); k.add((P, I), 'pearl', paint(P, (.89, .032, 60), seed=99)); t = H * (1 - .5 / tn); k.balls([[0, t + .06, 0]], .16, GOLD, 'gold'); k.balls([[0, t + .40, 0]], .24); return k
def hedge(i):
    """珊瑚垣の一枚（長さ 1.6、幅 .55、高さ 1.0）。丸く刈り込んだ芯に小枝がふわりと乗る"""
    rg = np.random.default_rng(700 + i); k = Kit(); c = [(.83, .075, 20), (.855, .060, 48), (.83, .068, 355)][i % 3]; dc = (.91, .045, c[2] + 15); P, I = box(1.74, 1.0, .56, .23); P, I = adapt(P, I, .055)[:2]; e = np.maximum(np.abs(P - [0, .5, 0]) - [.60, .24, .02], 0); q = np.clip(P - [0, .5, 0], [-.60, -.6, -.02], [.60, .24, .02]) + [0, .5, 0]; P = np.where((P[:, 1] > .1)[:, None], q + norm(P - q) * .27, P); N = normals(P, I); P = P + N * (.055 * fbm(P + i * 7, 3.0, 3, i))[:, None]; k.add((P, I), 'coral', mixc(lch(c[0] - .08, c[1], c[2]) + 0 * P, lch(*c) + 0 * P, ss(0, 1, P[:, 1]))); X, N, _ = on_mesh(P, I, 800, i); m = (X[:, 1] > .10) & (np.abs(X[:, 0]) < .84); br = []
    for x, n in zip(X[m], N[m]): br += branch(rg, x - n * .02, n + [0, .35, 0], .050, .0125, 1, (2, 3), (25, 45), (.7, .9), .8, 8, .1, seg=2)
    p, j, K = tubes(br, 5); k.add((p, j), 'coral', mixc(lch(*c) + 0 * p, lch(*dc) + 0 * p, K)); return k
def flag(i):
    """散歩道の敷石：不揃いの多角形、真ん中が踏まれて窪む"""
    rg = np.random.default_rng(800 + i); n = 7; a = np.sort(np.arange(n) * 2 * np.pi / n + rg.uniform(-.25, .25, n)); q = np.stack([np.sin(a), np.cos(a)], 1) * rg.uniform(.42, .54, n)[:, None]; q = spline(np.c_[np.concatenate([q, q[:1]]), np.zeros(n + 1)], 40)[:-1, :2]; P, I = extrude(q, .16, .03); P[:, 1] -= .10; P, I = adapt(P, I, .06)[:2]; t = P[:, 1] > .05; P[t, 1] -= .022 * np.exp(-(P[t, 0] ** 2 + P[t, 2] ** 2) / .07); return Kit().add((P, I), 'tile', paint(P, [(.91, .034, 60), (.90, .040, 25), (.90, .034, 200), (.90, .034, 315)][i % 4], seed=100 + i, dL=.03))
def drift(i):
    """砂の吹きだまり（風下へ尾を引く低い山、砂紋つき）"""
    n = 90; A_, Q_ = np.meshgrid(np.arange(n) * 2 * np.pi / n, np.linspace(0, 1, n), indexing='ij'); U, V = np.sin(A_) * Q_, np.cos(A_) * Q_; r = np.hypot(U, V * (1 + .5 * (V > 0))); h = np.maximum(.21 * np.exp(-r ** 2 * 3.2) - .008, -.03) * (1 + .3 * fbm(np.stack([U, V, 0 * U], -1).reshape(-1, 3), 2, 3, i).reshape(n, n)); h += .010 * np.sin(V * 34 + 3 * np.sin(U * 4)) * ss(.03, .1, h) - .05 * ss(.62, 1, Q_); G = np.stack([U * 1.0, h, V * .8], -1); P = G.reshape(-1, 3); return Kit().add((P, tri_grid(n, n, True)[:, ::-1]), 'sand', tone(P, (.86, .036, 52), .02, .006, 5, 3))
def limpets(i):
    """付着した小貝：+z を向いた壁面に寄り集まる"""
    rg = np.random.default_rng(900 + i); k = Kit(); X = poisson([-.32, -.18], [.32, .18], .052, 3000, i, keep=lambda x, y: np.exp(-(x / .2) ** 2 - (y / .11) ** 2)); 
    for x, y in X[:34]:
        r = rg.uniform(.018, .040); c = SH[rg.integers(4)]
        if rg.random() < .7: P, I = lathe(mold((0, r * .75), (r * .3, r * .55), (r * .8, r * .18), (r, 0)), 26, mod=lambda T, K: 1 + .10 * np.abs(np.cos(6 * T)) * K, sub=8); k.add((P[:, [0, 2, 1]] * [1, 1, 1] + [x, y, 0], I[:, ::1]), 'chalk', ribc(P, c, np.abs(np.cos(6 * np.arctan2(P[:, 0], P[:, 2]))) * .7))
        else: q, J, w, v = scallop(r * 1.7, 7, .4, .08, 26, 10, 140, .05); k.add((q, J), 'nacre', ribc(q, c, 1 - w), M=TRS([x, y - r, 0], R=rot([0, 0, 1], rg.uniform(-90, 90)) @ rot([1, 0, 0], 8)))
    return k
def drips(i):
    """軒から垂れた真珠層の滴り（y=0 が軒下）"""
    rg = np.random.default_rng(950 + i); k = Kit(); n = 17
    for x in np.linspace(-.8, .8, n) + rg.uniform(-.03, .03, n): h = .06 + .34 * np.exp(-(x / .45) ** 2) * rg.uniform(.35, 1); r = .020 + .03 * h; P, I = lathe(mold((r * 2.0, .02), (r * 1.2, -.02), (r * .7, -h * .5), (r * .62, -h * .8), (r * .8, -h * .95), (r * .5, -h * 1.02), (0, -h * 1.05)), 20, sub=20); k.add((P + [x, 0, rg.uniform(-.02, .02)], I[:, ::-1]), 'nacre', (.92, .032, 50 + rg.uniform(-30, 30)))
    return k
def crab():
    """小さなやどかり：巻き貝の家、つぶらな目"""
    k = Kit(); P, I, u, v = spire(.40, .15, 6, .9, 0, 0, 22); k.add((P, I), 'nacre', ribc(P, ((.92, .035, 60), (.76, .11, 20)), ss(.2, .5, np.abs(v - .5))), M=TRS([0, .14, -.02], R=rot([1, 0, 0], -52))); c = (.78, .12, 35); P, I = lathe(mold((0, .11), (.05, .105), (.085, .07), (.09, .04), (.06, .012), (0, .01)), 32, sub=20); k.add((P + [0, .01, .10], I[:, ::-1]), 'coral', c)
    for s in (-1, 1):
        p, j = tube(np.array([[s * .03, .10, .15], [s * .035, .15, .17], [s * .04, .175, .185]]), .008, 8); k.add((p, j), 'coral', c); k.balls([[s * .04, .185, .19]], .017, (.25, .05, 280)); k.balls([[s * .10, .055, .20]], .034, c, 'coral'); p, j = tube(np.array([[s * .05, .05, .13], [s * .09, .05, .16], [s * .10, .055, .19]]), .013, 8); k.add((p, j), 'coral', c); k.balls([[s * .085, .062, .238], [s * .115, .055, .232]], [.017, .013], (.86, .08, 45), 'coral')
        for a in range(3): t = np.linspace(0, 1, 7); p, j = tube(np.stack([s * (.05 + .13 * t), .05 + .045 * np.sin(t * np.pi) - .045 * t, .10 - .05 * a + .02 * t], 1), .011 - .006 * t, 7); k.add((p, j), 'coral', c)
    return k
def fold_window(k, w, h, M, glow='window'):
    """枠・格子・明かりの付いた窓を k へ"""
    F = Kit(); fr = curve('ogee', w, h * .45, 25) + [0, h * .55]; pr = np.concatenate([mold((-.14, .04), arc((-.07, .09), .07, 180, 0, 7), (0, .02)), [[0, -.1], [-.14, -.1]]]); C3 = np.c_[np.concatenate([[[fr[0, 0], 0]], fr, [[fr[-1, 0], 0]]]), np.zeros(51)]; p, j = sweep(C3, pr, up=(0, 0, 1)); F.add((p, j), 'pearl', IVORY); poly = np.concatenate([[[-w / 2, 0]], fr, [[w / 2, 0]]]); p, j = extrude(poly[::-1], .04); F.add((p[:, [0, 2, 1]] - [0, 0, .04], j[:, ::-1]), glow, (.95, .05, 75)); s = w / 2.5; t = np.linspace(0, 2 * np.pi, 33); L = clip([(np.array([(e + .5 * (f % 2)) * s, f * s * .866]) + np.stack([np.cos(t), np.sin(t)], 1) * s * .5, .017) for f in range(int(h / s) + 3) for e in range(-3, 4)], poly); p, j = lace(L, .024, .9); F.add((p + [0, 0, .02], j), 'gold'); q, J, wv, v = scallop(w * .32, 11, .4, .07, 60, 20, 156, .05); F.add((q, J), 'nacre', ribc(q, SH[0], 1 - wv), M=TRS([0, h - .05, .10])); P, I = box(w + .5, .16, .30, .04); F.add((P - [0, .16, -.06], I), 'pearl', IVORY); F.balls(np.stack([np.linspace(-w / 2, w / 2, 9), np.full(9, -.22), np.full(9, .13)], 1), .04, GOLD, 'gold'); k.join(F, M)
def gatetower():
    """門塔の片方：礎石 → 半柱の付いた胴 → 帯 → 窓の胴 → 迫り出しの回廊 → 吹き抜けの楼 → 葱花の屋根"""
    k = Kit(); R = 1.75; c = ((.912, .028, 62), (.80, .075, 20)); fl = lambda T, Y: R * (1 + .028 * np.abs(np.cos(8 * T)) ** .5) * (1 - .010 * Y); ys = np.r_[np.linspace(.9, 5.6, 30), np.linspace(6.2, 11.4, 34)]; P, I = turned(fl, ys, 160); r = np.hypot(P[:, 0], P[:, 2]) / (R * (1 - .010 * P[:, 1])); k.add((P, I), 'pearl', paint(P, c[0], c[1], ss(1.022, 1.0, r) * .6, dL=.025, seed=101))
    k.add(ngon(mold((2.35, -3), (2.35, .25), arc((2.31, .27), .04, 0, 90, 4), (2.15, .40), (2.12, .75), arc((2.12, .82), .07, -90, 90, 7), (1.95, .95), (1.7, 1.0)), octa, 144), 'pearl', (.895, .032, 55)); q, J, w, v = scallop(.42, 13, .32, .06, 48, 14, 156, .05); cq = ribc(q, SH[0], 1 - w)
    for y0, dr in ((5.55, 0), (11.35, .10)):
        P, I = lathe(mold((1.6, y0), (1.86, y0 + .02), arc((1.88, y0 + .10), .08, -90, 90, 7), (1.80, y0 + .22), (1.80, y0 + .62), arc((1.86, y0 + .70), .08, 180, 90, 5), (2.06 + dr, y0 + .86), arc((2.08 + dr, y0 + .94), .08, -90, 90, 7), (1.7, y0 + 1.08)), 144); k.add((P, I), 'pearl', paint(P, IVORY, ROSE, ss(.25, 0, np.abs(P[:, 1] - y0 - .42)) * .5, seed=102)); k.balls(ring(1.96 + dr, y0 + .74, 44), .062)
        for a in range(14): k.add((q * .72, J), 'nacre', cq, M=mul(TRS(yaw=a * 360 / 14), TRS([0, y0 + .26, 1.79])))
    for a in range(8):                           # 半柱と窓
        M = TRS(yaw=45 * a + 22.5)
        for y0, y1 in ((1.0, 5.5), (6.6, 11.3)): P, I = lathe(mold((.26, y0), (.26, y0 + .12), arc((.22, y0 + .18), .05, -60, 90, 5), (.15, y0 + .3), (.14, y1 - .5), (.17, y1 - .42), (.15, y1 - .36), (.26, y1 - .1), (.28, y1), (.28, y1 + .06)), 28); k.add((P, I), 'pearl', IVORY, M=mul(M, TRS([0, 0, R + .04])))
    y = 12.35; P, I = ngon(mold((1.5, y - .1), (2.30, y + .05), arc((2.30, y + .13), .08, -90, 90, 6), (2.2, y + .25), (0, y + .25)), octa, 144); k.add((P, I), 'pearl', IVORY)
    for a in range(8):
        P, I = lathe(mold((.17, 0), (.17, .1), (.10, .2), (.09, 2.1), (.15, 2.3), (.18, 2.45)), 28, mod=lambda T, K: 1 + .08 * np.cos(6 * T + 18 * K) * ss(.15, .3, K) * ss(.9, .75, K), sub=50); k.add((P, I), 'pearl', c[0], M=mul(TRS([0, y + .25, 0], 45 * a + 22.5), TRS([0, 0, 1.95]))); C = curve('ogee', 1.25, 1.0, 21) ; pr = mold((-.16, .10), arc((-.08, .12), .08, 180, 0, 6), (0, .05), (0, -.05), arc((-.08, -.12), .08, 0, -180, 6), (-.16, -.10)); P, I = sweep(np.c_[C, 0 * C[:, 0]], pr, up=(0, 0, 1)); k.add((P, I), 'pearl', c[0], M=mul(TRS([0, y + 2.65, 0], 45 * a), TRS([0, 0, 1.84]))); n = 21; xs = np.linspace(-.80, .80, 41); ye = np.where(np.abs(xs) <= .625, np.interp(xs, C[:, 0], C[:, 1]), 0) + .08 * (np.abs(xs) < .63); G = np.stack(np.broadcast_arrays(xs[:, None], ye[:, None] + (1.35 - ye[:, None]) * np.linspace(0, 1, 9)[None], np.zeros((1, 1))), -1); P, I = thick(G, .16); k.add((P, I), 'pearl', paint(P, c[0], seed=103), M=mul(TRS([0, y + 2.65, 0], 45 * a), TRS([0, 0, 1.84])))
        k.add((q * .9, J), 'nacre', cq, M=mul(TRS([0, y + .28, 0], 45 * a), TRS([0, 0, 2.12]))); S, L, _, vv = spire(1.1, .15, 7, .9, 0, 0, 14); k.add((S, L), 'pearl', ribc(S, SH[1], np.abs(vv - .5)), M=mul(TRS([0, y + 4.2, 0], 45 * a + 22.5), TRS([0, 0, 2.06])))
    P, I = ngon(mold((1.7, y + 3.95), (2.1, y + 4.0), arc((2.12, y + 4.08), .08, -90, 90, 6), (2.02, y + 4.2), (1.7, y + 4.36)), octa, 144, caps=False); k.add((P, I), 'pearl', paint(P, IVORY, seed=104)); k.balls(ring(2.12, y + 4.18, 52), .055); P, I, v, r = onion(1.78, 3.9, 24, .055, 160, 64, twist=.10); k.add((P + [0, y + 4.25, 0], I), 'pearl', paint(P, (.900, .042, 25), (.79, .09, 8), (1 - r) * .75 + .25 * ss(.3, .9, v), seed=105)); P, I = lathe(mold((.22, y + 7.9), (.28, y + 8.05), (.12, y + 8.15), (.10, y + 8.35), (.2, y + 8.48), (.05, y + 8.65), (.02, y + 9.8)), 40, sub=50); k.add((P, I), 'gold'); k.balls([[0, y + 8.72, 0], [0, y + 9.85, 0], [0, y + 2.0, 0]], [.17, .10, .34]); P, I = lathe(mold((.05, y + 2.26), (.13, y + 2.30), (.05, y + 2.42), (.035, y + 2.5), (.035, y + 4.5)), 20, sub=20); k.add((P, I), 'gold'); return k      # 楼の真珠は屋根裏から金の棹で吊る
WIN = [('窓大', mul(TRS(yaw=90 * a), TRS([0, 7.6, 1.75 * .93]))) for a in range(4)] + [('窓小', mul(TRS(yaw=45 * a), TRS([0, 2.6, 1.75 * .985]))) for a in range(8)]     # 門塔の窓（枠の部品は一つ、並べるだけ）
def window(w, h, glow): k = Kit(); fold_window(k, w, h, TRS(), glow); return k
def gatehouse():
    """門の本体：二塔の間の大アーチ、頂に大帆立、上に胸壁。局所 x=±2.6、z=厚み"""
    k = Kit(); w, h, top = 3.5, 6.6, 9.6; C = curve('ogee', w, 3.0, 61) + [0, h - 3.0]; C = np.concatenate([[[-w / 2, 0]], C, [[w / 2, 0]]]); f = ARCHI(1.0) * [1.5, 1]; pr = np.concatenate([f, f[::-1] * [1, -1]]); P3 = np.c_[C, 0 * C[:, 0]]; P, I = sweep(P3, pr, up=(0, 0, 1)); s = np.r_[np.tile(pr[:, 0], len(P3)), 0, 0]; k.add((P, I), 'pearl', paint(P, IVORY, (.80, .075, 15), ss(.08, 0, np.abs(s + .19)) * .8, seed=106)); M_ = offs(C, .19); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(M_, axis=0), axis=1))]; n = int(d[-1] / .13); t = np.linspace(.05, d[-1] - .05, n); X = np.stack([np.interp(t, d, M_[:, j]) for j in (0, 1)], 1); k.balls(np.concatenate([np.c_[X, 0 * t + z] for z in (1.0, -1.0)]), .048); xs = np.linspace(-2.6, 2.6, 181); E = offs(C, .42); ye = 0 * xs
    for (x0, y0), (x1, y1) in zip(E[:-1], E[1:]): i = (xs - x0) * (xs - x1) <= 0; ye[i] = np.maximum(ye[i], np.maximum(y0, y1) if abs(x1 - x0) < 1e-6 else y0 + (y1 - y0) * (xs[i] - x0) / (x1 - x0))
    X, V = np.meshgrid(xs, np.linspace(0, 1, 150), indexing='ij'); Y = ye[:, None] + (top - ye[:, None]) * V; r = np.hypot(X, Y - h + .3); a = np.arctan2(X, Y - h + .3); fl = np.abs(np.cos(a * 11)); sh = ss(2.45 + .06 * fl, 2.38 + .06 * fl, r); z = .86 + sh * (.03 + .15 * fl ** .8 * ss(.3, 1.2, r) + .10 * np.sin(np.pi * np.clip(r / 2.45, 0, 1)))
    for s in (1, -1): P = np.stack([X, Y, s * z], -1).reshape(-1, 3); I = tri_grid(181, 150); k.add((P, I if s > 0 else I[:, ::-1]), 'pearl', paint(P, (.912, .028, 55), (.80, .080, 15), (sh * (1 - fl) * .8).ravel(), seed=107)); k.balls([[0, h + .15, s * 1.12]], .26)
    for s in (0, 1): kk = Kit(); cn = cornice(); kk.join(cn, TRS([0, top - TOP, 0], 0, (1.16, 1, 3.6))); pp = parapet(1); kk.join(pp, TRS([0, top - TOP, 0], 0, (1.16, 1, 1.4))) if s == 0 else None; k.join(kk) if s == 0 else None
    return k
def baluster():
    P, I = lathe(mold((.10, 0), (.10, .05), (.05, .09), (.095, .24), (.045, .48), (.04, .56), (.09, .62), (.09, .66)), 30, sub=36); return Kit().add((P, I), 'pearl', (.905, .030, 50)).balls([[0, .66 + .02, 0]], .055)
def newel(d=1.2):
    k = Kit(); P, I = ngon(mold((.27, -d), (.27, .06), arc((.25, .08), .02, 0, 90, 3), (.21, .13), (.21, .82), arc((.25, .86), .04, 180, 90, 4), (.27, .92), (.27, .98), (.2, 1.02)), quad, 80); k.add((P, I), 'pearl', paint(P, IVORY, seed=110)); q, J, w, v = scallop(.17, 9, .3, .08, 46, 14, 150, .05); [k.add((q, J), 'nacre', ribc(q, SH[0], 1 - w), M=mul(TRS(yaw=90 * a), TRS([0, .40, .205]))) for a in range(4)]; P, I = lathe(mold((.10, 1.0), (.07, 1.08), (.17, 1.18), (.21, 1.28), (.17, 1.27), (0, 1.22)), 40, mod=lambda T, K: 1 + .06 * np.cos(8 * T) * K, sub=24); k.add((P, I), 'gold'); k.balls([[0, 1.40, 0]], .175, (.94, .025, 40)); return k
PARTS = {'窓大': lambda: window(.78, 2.5, 'window'), '窓小': lambda: window(.56, 1.7, 'windowc'), '欄': baluster, '親柱': newel, '親柱短': lambda: newel(.40), '門塔': gatetower, '門': gatehouse, '円堂_基': podium, '円堂_上': rotunda_top, **{f'東屋{i}': (lambda i=i: arbor(i)) for i in range(3)}, '東屋_基': lambda: podium(2.75, 3, lambda T: 1 + .020 * (np.abs(np.cos(12 * T)) ** .7 - .5)), '大貝': clampearl, **{f'塔{i}': (lambda i=i: shelltower(i)) for i in range(3)}, **{f'垣{i}': (lambda i=i: hedge(i)) for i in range(2)}, **{f'石{i}': (lambda i=i: flag(i)) for i in range(4)}, '砂0': lambda: drift(0), '砂1': lambda: drift(5), **{f'着{i}': (lambda i=i: limpets(i)) for i in range(3)}, **{f'滴{i}': (lambda i=i: drips(i)) for i in range(2)}, 'やど': crab}
from gardenlay import lay

"""門塔と左の庭：円堂・東屋・養い床・巻き貝の塔・珊瑚垣の迷路・大階段・散歩道、および痕跡（砂だまり・小貝・滴り）。"""
from small import *
# ---- 彫る
def podium(R=5.6, n=4, shape=octa):
    k = Kit(); pr = []; h = .17
    for j in range(n): r = R - .42 * j; y = -h * (n - 1 - j); pr += [(r, y - h), (r, y - .05), *arc((r - .02, y - .022), .022, -60, 90, 5)]
    pr = [(R, -4.4)] + pr + [(R - .42 * (n - 1) - .5, .0)]; P, I = ngon(pr, shape, 256); k.add((P, I), 'pearl', paint(P, (.895, .030, 60), dL=.025, seed=91)); r0 = R - .42 * (n - 1) - .55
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
    return bivalve(1.0, 5, .40, 180, 48, .045, .05, ((.895, .055, 25), (.78, .10, 350)), (.86, .07, 5), .27, (78, -12))
def shelltower(i):
    """巻き貝の塔：螺旋に沿う一枚の帯。隣り合う巻きが縫い目の線を共有するので、段の間に隙間が出来ない。窓と扉は面に穴を開け、奥行きのある額と敷居を付ける"""
    H, R, tn = [(15.0, 2.5, 9), (11.5, 2.3, 7), (19.0, 2.7, 12)][i]; k = Kit(); c = [((.915, .034, 45), (.80, .085, 15)), ((.91, .030, 200), (.78, .070, 230)), ((.91, .034, 320), (.79, .080, 335))][i]; q = .90; E = q ** tn
    lev = lambda t: (1 - q ** np.clip(t, 0, tn)) / (1 - E); Y = lambda t: H * lev(t); Rk = lambda t: R * (1 - lev(t)) + .035      # 高さも太さも等比で縮む（本物の巻き貝の成長）
    def wall(a, V):                              # a=回った数、V=帯の中の位置（0,1 が縫い目）
        t = a + V; b = np.sin(np.pi * V); w = .79 + .25 * b ** .62 + .030 * np.exp(-((V - .80) / .045) ** 2) * b; rb = 1 + .012 * np.cos(2 * np.pi * a * 14) * b; r = Rk(t) * w * rb; y = Y(t) - .16 * (Y(a + 1) - Y(a)) * b ** 1.2; th = 2 * np.pi * a; return np.stack([np.sin(th) * r, y, np.cos(th) * r], -1)
    nu, nv = (tn + 1) * 120, 27; A, V = np.meshgrid(np.linspace(-1, tn, nu), np.linspace(0, 1, nv), indexing='ij'); P = wall(A, V).reshape(-1, 3); I = tri_grid(nu, nv); I = I[:, ::-1] if np.cross(*(P[I[len(I) // 2, 1:]] - P[I[len(I) // 2, 0]])) @ (P[I[len(I) // 2, 0]] * [1, 0, 1]) < 0 else I; V = V.ravel(); rb = .5 + .5 * np.cos(2 * np.pi * A.ravel() * 14); keep = np.ones(len(I), bool); m = P[I].mean(1)
    def cut(o, yaw, s, poly, d): X = ((m - o) @ TRS(yaw=yaw)[:, :3]) / s; keep[inside(poly, X[:, :2]) & (X[:, 2] > -d) & (X[:, 2] < d)] = False
    fr = curve('ogee', .62, 1.25, 25); pr = np.concatenate([mold((-.17, .02), arc((-.07, .07), .07, 180, 0, 7), (0, 0)), [[0, -.80], [-.17, -.80]]]); lo = -.18; F = Kit(); C3 = np.c_[np.concatenate([[[fr[0, 0], lo]], fr, [[fr[-1, 0], lo]]]), np.zeros(len(fr) + 2)]; p, j = sweep(C3, pr, up=(0, 0, 1)); F.add((p, j), 'pearl', paint(p, IVORY, (.82, .07, 20), ss(-.05, -.35, p[:, 2]) * .6, seed=98)); poly = np.concatenate([[[-.31, lo]], fr, [[.31, lo]]])
    p, j = extrude(poly[::-1], .05); F.add((p[:, [0, 2, 1]] - [0, 0, .52], j[:, ::-1]), 'window', (.95, .05, 75)); L = [(np.stack([np.zeros(9), np.linspace(lo, 1.2, 9)], 1), .020)] + [(np.stack([np.linspace(-.3, .3, 7), np.full(7, y)], 1), .016) for y in (.12, .46, .80)]; p, j = lace(L, .014, 1.); F.add((p - [0, 0, .42], j), 'gold')
    P1, I1 = box(1.12, .10, 1.0, .03); F.add((P1 + [0, lo - .10, -.28], I1), 'pearl', (.90, .036, 40)); Q, J, w, vv = scallop(.40, 11, .5, .07, 44, 14, 150, .05); F.add((Q * [1, -.62, 1], J[:, ::-1]), 'nacre', ribc(Q, SH[0], 1 - w), M=TRS([0, lo - .06, .10])); Q, J, w, vv = scallop(.27, 9, .4, .07, 40, 14, 150, .05); F.add((Q, J), 'nacre', ribc(Q, SH[0], 1 - w), M=TRS([0, 1.16, .08])); F.balls(np.stack([np.linspace(-.46, .46, 9), np.full(9, lo + .03), np.full(9, .16)], 1), .040)
    t = 1.35
    while t < tn * .66:                          # 窓：巻きの高さの半分ほどの丈。上へ行くほど小さく
        s = .50 * float(Y(t + 1) - Y(t)); p = wall(np.array(t), np.array(.42)); yaw = t * 360 % 360; f = norm(p * [1, 0, 1]); o = np.array([p[0], p[1] - .52 * s, p[2]]) - f * .12; cut(o, yaw, s, poly * [1.12, 1.03], .75); k.join(F, TRS(o, yaw, s)); t += .47 if t < 4 else .61
    D = Kit(); fr2 = curve('ogee', 1.3, 2.35, 41); pd = np.concatenate([mold((-.26, .04), arc((-.13, .12), .12, 180, 0, 8), (0, 0)), [[0, -1.5], [-.26, -1.5]]]); C3 = np.c_[np.concatenate([[[fr2[0, 0], -.1]], fr2, [[fr2[-1, 0], -.1]]]), np.zeros(len(fr2) + 2)]; p, j = sweep(C3, pd, up=(0, 0, 1)); D.add((p, j), 'pearl', paint(p, IVORY, (.82, .07, 20), ss(-.1, -.7, p[:, 2]) * .6, seed=98)); poly2 = np.concatenate([[[-.65, -.1]], fr2, [[.65, -.1]]]); p, j = extrude(poly2[::-1], .06); D.add((p[:, [0, 2, 1]] - [0, 0, .80], j[:, ::-1]), 'pearl', (.80, .070, 200))
    s = .30; L = [(np.array([(e + .5 * (f % 2)) * s, f * s * .3]) + np.stack([np.cos(t), np.sin(t)], 1) * s * .5, .016) for t in [np.linspace(0, np.pi, 24)] for f in range(30) for e in range(-3, 4)]; p, j = lace(clip(L, poly2), .016, 1.); D.add((p - [0, 0, .72], j), 'gold'); D.balls([[0, 1.1, -.66]], .07); Q, J, w, vv = scallop(.55, 13, .4, .06, 80, 24, 156, .04); D.add((Q, J), 'nacre', ribc(Q, SH[0], 1 - w), M=TRS([0, 2.22, .20])); p, j = box(1.9, .12, 1.7, .04); D.add((p + [0, -.14, -.55], j), 'pearl', (.90, .036, 40))
    o = np.array([0, .30, R * 1.0]); cut(o, 0, 1, poly2 * [1.10, 1.02], 1.4); k.join(D, TRS(o, 0, 1)); u, inv = np.unique(I[keep], return_inverse=True); k.add((P[u], inv.reshape(-1, 3)), 'pearl', paint(P, c[0], c[1], np.clip(ss(.26, .02, np.minimum(V, 1 - V)) * .80 + (1 - rb) * .12, 0, 1), seed=97)[u])
    a = np.linspace(0, tn * .985, 6000); X = wall(a, 0 * a); f = norm(X * [1, 0, 1]); rr = .034 + .085 * Rk(a) / R; d = np.cumsum(np.linalg.norm(np.diff(X, axis=0, prepend=X[:1]), axis=1) / (rr * 2.7)); g = np.searchsorted(d, np.arange(1, int(d[-1]))); k.balls(X[g] + f[g] * (rr[g] * .75)[:, None], rr[g])        # 縫い目の溝に載る真珠
    P, I = ngon([(R * 1.55, -5.5), (R * 1.55, -.32), (R * 1.52, -.28), (R * 1.38, -.28), (R * 1.38, -.12), (R * 1.35, -.08), (R * 1.22, -.08), (R * 1.22, .10), (R * 1.18, .14), (R * .7, .16)], lambda T: 1 + .022 * (np.abs(np.cos(11 * T)) ** .7 - .5), 220, True); k.add((P, I), 'pearl', paint(P, (.89, .032, 60), seed=99)); t = float(Y(tn)); k.balls([[0, t + .10, 0]], .16, GOLD, 'gold'); k.balls([[0, t + .44, 0]], .24); return k
HEDGE = [((.875, .042, 45), (.945, .022, 70)), ((.865, .044, 165), (.94, .022, 150)), ((.865, .042, 315), (.945, .020, 330)), ((.875, .048, 15), (.945, .024, 40))]
def polyp(k, X, N, rg, r, cs, n=6):
    """垣に咲く小さな花（花弁 n 枚の実体）を点 X・法線 N に"""
    U, V = np.meshgrid(np.linspace(-1, 1, 5), np.linspace(0, 1, 6), indexing='ij'); w = .42 * np.sin(np.pi * np.clip(V * .80 + .12, 0, 1)) ** .7; q, j = thick(np.stack([U * w, .30 * V - .28 * V ** 2.4 + .10 * U ** 2 * V, V], -1), .05); f = Kit(); [f.add((q, j), 'soft', V_, M=TRS(yaw=360 * a / n)) for a in range(n) for V_ in [np.tile(V.ravel(), 2)[:, None] * [0, 0, 0] + 1.]]; p, i, _, _, _ = f.g.arrays(); P2, I2 = lathe(mold((.20, 0), (.16, .16), (0, .20)), 10, sub=5)
    for x, m in zip(X, N): c = cs[rg.integers(len(cs))]; b = np.linalg.svd(m[None])[2][1:]; R = np.stack([b[0], m, np.cross(b[0], m)], 1); M = TRS(x, R=R, s=r * rg.uniform(.75, 1.25)); t = np.clip(np.hypot(p[:, 0], p[:, 2]), 0, 1); k.add((p, i), 'soft', mixc(lch(c[0] - .10, c[1] * 1.7, c[2]) + 0 * p, lch(*c) + 0 * p, ss(.1, .7, t)), M=M); k.add((P2, I2), 'gold', GOLD, M=M)
def hedge(i):
    """珊瑚垣の一枚（長さ 1.6、幅 .7、高さ 1.35）。瘤のある芯から枝珊瑚が立ち、先に杯（莢）、合間に花が咲く"""
    rg = np.random.default_rng(700 + i); k = Kit(); c, dc = HEDGE[i % 4]; P, I = box(1.60, .98, .36, .15); P, I = adapt(P, I, .050)[:2]; N = normals(P, I); f = np.abs(fbm(P + i * 7, 5.0, 2, i)); P = P + N * (.17 * f + .06 * fbm(P + i * 3, 1.7, 2, i + 9))[:, None]; k.add((P, I), 'coral', mixc(lch(c[0] - .07, c[1] * 1.10, c[2]) + 0 * P, lch(*c) + 0 * P, ss(.05, .35, f)))
    X, N, _ = on_mesh(P, I, 900, i); m = X[:, 1] > .10; X, N = X[m], N[m]; br = []; from scipy.spatial import cKDTree; g = []
    for j in range(len(X)):                      # 芽の間隔をとる
        if all(np.linalg.norm(X[j] - X[q]) > .137 for q in g): g.append(j)
    for j in g: x, n = X[j], N[j]; br += branch(rg, x - n * .03, n * [.6, .8, 1] + [0, .75, 0], rg.uniform(.13, .19) * (1 + .35 * (n[1] > .6)), rg.uniform(.024, .031), 2, (2, 3), (24, 44), (.62, .82), .78, 9, .25, seg=2)
    p, j, K = tubes(br, 5); h = ss(.2, 1.35, p[:, 1]); k.add((p, j), 'coral', mixc(mixc(lch(c[0] - .06, c[1] * 1.2, c[2]) + 0 * p, lch(*c) + 0 * p, h), lch(*dc) + 0 * p, ss(.6, 2, K) * .9))
    cup, ci = lathe(mold((.55, -.6), (.95, .2), (1.05, .55), (.90, .62), (.62, .25), (0, .05)), 9, sub=8); T = [(q[-1], norm(q[-1] - q[-2]), r[-1]) for q, r, d in br if d == 2]
    for x, n, r in T[::3]: b = np.linalg.svd(n[None])[2][1:]; k.add((cup, ci), 'coral', lch(*dc) + (cup[:, 1:2] < .5) * (np.hypot(cup[:, 0], cup[:, 2])[:, None] < .8) * -.10, M=TRS(x, R=np.stack([b[0], n, np.cross(b[0], n)], 1), s=r * 1.9))
    q = rg.permutation(len(T))[:11]; polyp(k, [T[a][0] for a in q], [norm(T[a][1] + [0, .5, 0]) for a in q], rg, .105, [(.95, .025, 20), (.94, .05, 90), (.93, .045, 330)]); return k
def mazegate():
    """迷路の口：珊瑚の幹を撚り合わせた門。幅 1.35、高さ 2.5。帆立の要と花"""
    rg = np.random.default_rng(77); k = Kit(); br = []; t = np.linspace(0, 1, 60); a = np.pi * t
    for j in range(3): w = 2 * np.pi * (t * 3.0 + j / 3); r = .105; x = -.86 * np.sign(np.cos(a)) * np.abs(np.cos(a)) ** .55; y = 2.35 * np.sin(a) ** .42; nx, ny = x / 1.0, np.clip(y - 1.3, 0, 9); l = np.hypot(nx, ny) + 1e-6; br.append((np.stack([x + np.cos(w) * r * nx / l, y + np.cos(w) * r * ny / l - .12, np.sin(w) * r], 1), .070 - .018 * np.sin(a), 0))
    P, I = skin(br, .022, .8); k.add((P, I), 'coral', mixc(lch(.88, .045, 25) + 0 * P, lch(.94, .022, 60) + 0 * P, ss(-.3, .5, fbm(P, 4, 3, 5)))); tw = []; X = np.concatenate([b[0][4:-4:4] for b in br])
    for x in X: n = norm(np.array([x[0], max(x[1] - 1.3, 0), rg.normal(0, .8)]) + rg.normal(0, .2, 3)); tw += branch(rg, x, n + [0, .4, 0], .13, .022, 2, (2, 3), (24, 44), (.65, .85), .76, 9, .2, seg=2)
    p, j, K = tubes(tw, 6); k.add((p, j), 'coral', mixc(lch(.86, .055, 20) + 0 * p, lch(.945, .022, 60) + 0 * p, ss(0, 2, K))); T = [(q[-1], norm(q[-1] - q[-2])) for q, r, d in tw if d == 2]; q = rg.permutation(len(T))[:26]; polyp(k, [T[a][0] for a in q], [T[a][1] for a in q], rg, .12, [(.95, .025, 20), (.94, .05, 90), (.93, .045, 330)])
    Q, J, w, v = scallop(.40, 13, .4, .06, 80, 24, 156, .04); [k.add((Q, J), 'nacre', ribc(Q, SH[0], 1 - w), M=TRS([0, 2.18, .13 * s], 90 - 90 * s)) for s in (-1, 1)]; k.balls([[0, 2.24, .24], [0, 2.24, -.24]], .075); return k
_BED, _SEA = [], []
def sea():
    """S6 の海底の網。1回の生成では同じ版を使い回す。書き換えの途中に当たったら待って読み直す"""
    import time
    for t in range(40):
        if _SEA: break
        try: _SEA.append(load('s6_seabed'))
        except (ValueError, OSError): time.sleep(3)
    return _SEA[0]
def bed(x, z):
    """実際に彫られた海底の網（S6）の高さ。ground() の式との差は所により 0.4m を超えるので、小物と砂の盛りはこちらへ載せる。網が無い所・段丘の下へ掘り込まれた所は ground()"""
    x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); g0 = ground(x, z)
    if not os.path.exists(os.path.join(CACHE, 's6_seabed.tsg')): return g0
    if not _BED:
        from scipy.spatial import cKDTree; d = sea(); P, I = d['P'].astype(float), d['I']; c = P[I].mean(1); m = (c[:, 0] > -82) & (c[:, 0] < 8) & (c[:, 2] > -142) & (c[:, 2] < 30); T = P[I[m]]; _BED.extend((T, cKDTree(c[m][:, [0, 2]])))
    T, tr = _BED; q = np.stack([x.ravel(), z.ravel()], 1); _, j = tr.query(q, 14); A, B, C = (T[j][:, :, a] for a in range(3)); d = (B[..., 0] - A[..., 0]) * (C[..., 2] - A[..., 2]) - (C[..., 0] - A[..., 0]) * (B[..., 2] - A[..., 2]); d = np.where(np.abs(d) < 1e-12, 1e-12, d); X, Z = q[:, :1] - A[..., 0], q[:, 1:] - A[..., 2]
    u = (X * (C[..., 2] - A[..., 2]) - (C[..., 0] - A[..., 0]) * Z) / d; v = ((B[..., 0] - A[..., 0]) * Z - X * (B[..., 2] - A[..., 2])) / d; h = np.where((u > -1e-4) & (v > -1e-4) & (u + v < 1.0002), A[..., 1] + u * (B[..., 1] - A[..., 1]) + v * (C[..., 1] - A[..., 1]), -1e9).max(1).reshape(x.shape); return np.where(h > g0 - .6, h, g0)
PILES, _PT = [], []                             # 海底の上に盛った物（砂だまり・株の盛り・根石）の網。gardenlay が作った順に入れる
def _topmesh(T, tr, x, z, k=14):
    """三角形の束 T への真上からの光線：当たった一番高い点の y（外れは -1e9）"""
    q = np.stack([x.ravel(), z.ravel()], 1); _, j = tr.query(q, k); A, B, C = (T[j][:, :, a] for a in range(3)); d = (B[..., 0] - A[..., 0]) * (C[..., 2] - A[..., 2]) - (C[..., 0] - A[..., 0]) * (B[..., 2] - A[..., 2]); d = np.where(np.abs(d) < 1e-12, 1e-12, d); X, Z = q[:, :1] - A[..., 0], q[:, 1:] - A[..., 2]
    u = (X * (C[..., 2] - A[..., 2]) - (C[..., 0] - A[..., 0]) * Z) / d; v = ((B[..., 0] - A[..., 0]) * Z - X * (B[..., 2] - A[..., 2])) / d; return np.where((u > -1e-4) & (v > -1e-4) & (u + v < 1.0002), A[..., 1] + u * (B[..., 1] - A[..., 1]) + v * (C[..., 1] - A[..., 1]), -1e9).max(1).reshape(x.shape)
def top(x, z):
    """小物が実際に載る面：海底・段丘・砂の盛り・根石のうち一番高い所"""
    from scipy.spatial import cKDTree; x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); h = np.maximum(bed(x, z), terrace(x, z)[0])
    if len(_PT) != len(PILES): _PT[:] = [(lambda T: (T, cKDTree(T.mean(1)[:, [0, 2]])))(np.asarray(P, float)[np.asarray(I)]) for P, I in PILES]
    for T, tr in _PT: h = np.maximum(h, _topmesh(T, tr, x, z, 24))
    return h
def _slope(x, z, e): return norm(np.stack([(top(x - e, z) - top(x + e, z)) / (2 * e), 0 * x + 1, (top(x, z - e) - top(x, z + e)) / (2 * e)], -1))
def _retilt(M, n):
    """向き（回り）を保ったまま上向きを n へ回す"""
    U = norm(M[:, :, 1]); ax = np.cross(U, n); s_ = np.linalg.norm(ax, axis=1); c = (U * n).sum(1); K = np.zeros((len(M), 3, 3)); K[:, 0, 1], K[:, 0, 2], K[:, 1, 0], K[:, 1, 2], K[:, 2, 0], K[:, 2, 1] = -ax[:, 2], ax[:, 1], ax[:, 2], -ax[:, 0], -ax[:, 1], ax[:, 0]; R = np.eye(3) + K + (K @ K) * ((1 - c) / np.maximum(s_ ** 2, 1e-12))[:, None, None]; M = M.copy(); M[:, :, :3] = R @ M[:, :, :3]; return M
def settle(b, parts, R=.24):
    """小物の後始末。①盛りに沈んだ物を盛りの面へ載せ直す ②それでも見えない物は置かない ③蛤は下の椀の縁の8割と真珠の上半分が面より上に出ることを条件に、持ち上げる → 2m 以内の平らな所へ移す → 外す"""
    size = lambda M: np.cbrt(np.abs(np.linalg.det(M[:, :, :3]))); at = lambda M, P: np.einsum('nij,mj->nmi', M[:, :, :3], P) + M[:, None, :, 3]; over = lambda W: W[..., 1] - top(W[..., 0], W[..., 2]); log = {}
    for n in [n for n in b.buf if n.startswith(('貝', '花', '珠', '壺', '片', 'やど')) and b.buf[n]]:
        M = np.concatenate([np.array(m, float).reshape(-1, 3, 4) for m, _ in b.buf[n]]); T = np.concatenate([np.asarray(t, float).reshape(-1, 3) for _, t in b.buf[n]]); s = size(M); x, y, z = M[:, :, 3].T; h = top(x, z); g = np.maximum(bed(x, z), terrace(x, z)[0]); k = (h > g + .012) & (y < h - .03 * s) & (y > g - .6)
        if k.any(): M[k] = _retilt(M[k], _slope(x[k], z[k], .18 * np.maximum(s[k], .8))); M[k, 1, 3] = np.minimum(h[k], top(x[k], z[k] + .08 * s[k])) - .012 * s[k]
        kit = parts[n](); L = np.concatenate([q for q in ([kit.g.arrays()[0]] if kit.g.n else []) + [p + [0, 1, 0] * np.asarray(r)[:, None] for v in kit.b.values() for p, r, _ in v] + [q[:, :3] for v in kit.t.values() for S, _ in v for q in S]]); L = L[::max(1, len(L) // 160)]; vis = (over(at(M, L)) > .004).mean(1); keep = vis >= .15; log[n] = (int(k.sum()), int((~keep).sum())); b.buf[n] = [(M[keep], T[keep])]
    print('盛りへ載せ直し／見えず外した', {k: v for k, v in log.items() if any(v)})
    P, _, v, _ = valve(R, 5, .38, 92, 22, .05); P = xf(P, TRS([0, .28 * R, -.6 * R], R=rot([1, 0, 0], 80))); P = P[(v > .97) & (P[:, 2] > -.02)][::4]; a = np.radians(80); o = np.array([[0, .28 * R + .56 * R * np.cos(a) - .38 * R * np.sin(a) + .29 * R + .025 * R, -.6 * R + .56 * R * np.sin(a) + .38 * R * np.cos(a)]]); pe = o + .29 * R * np.array([[0, 0, 0]] + [[np.sin(t), .05, np.cos(t)] for t in np.arange(0, 6.28, .785)])
    ok = lambda M: ((over(at(M, P)) > 0).mean(1) >= .85) & (over(at(M, pe)) > 0).all(1); M, T = b.buf['貝5'][0]; s = size(M); M[:, 1, 3] += np.clip(.012 * s - np.quantile(over(at(M, P)), .10, axis=1), 0, .020 * s); good = ok(M); from scipy.spatial import cKDTree; oth = cKDTree(np.concatenate([m[:, [0, 2], 3] if np.ndim(m) == 3 else np.asarray(m, float).reshape(-1, 3, 4)[:, [0, 2], 3] for n, B in b.buf.items() if n != '貝5' for m, _ in B])); mv = 0
    for i in np.flatnonzero(~good):
        A = np.arange(24) * 2.39996; q = M[i, [0, 2], 3] + np.stack([np.sin(A), np.cos(A)], 1) * np.linspace(.4, 2.0, 24)[:, None]; n = _slope(q[:, 0], q[:, 1], .2 * s[i]); C = _retilt(np.repeat(M[i:i + 1], 24, 0), n); C[:, 0, 3], C[:, 2, 3] = q.T; C[:, 1, 3] = top(q[:, 0], q[:, 1]) - .004 * s[i]; f = np.flatnonzero(ok(C) & (n[:, 1] > .86) & (oth.query(q)[0] > .32 * s[i]) & (np.abs(C[:, 1, 3] - bed(*q.T)) < .7))
        if len(f): M[i] = C[f[0]]; good[i] = True; mv += 1
    b.buf['貝5'] = [(M[good], T[good])]; print('蛤', len(good), '→', int(good.sum()), '（移した', mv, '・外した', int((~good).sum()), '）')
def _rays(scn, q):
    """他区画が書き換えの途中なら待って撃ち直す"""
    import time
    for a in range(12):
        try: return rays(scn, q, np.array([[0, 1., 0]]), 's2chk')['t']
        except (RuntimeError, OSError, ValueError):
            if a == 11: raise
            time.sleep(5)
def crossings(scn, W, up=2.0, k=12):
    """点から真上へ面を横切る回数（奇数＝何かの中）。描画核の光線で実物を数える"""
    w = W.reshape(-1, 3); q = w + [0, .002, 0]; y1 = w[:, 1] + up; n = np.zeros(len(w), int); act = np.arange(len(w))
    for _ in range(k):
        if not len(act): break
        t = np.asarray(_rays(scn, q[act])); h = (t > 0) & (q[act][:, 1] + t < y1[act]); act = act[h]; n[act] += 1; q[act, 1] += t[h] + .001
    return n.reshape(W.shape[:2])
def clam_probe(R=.24):
    """蛤の検査点：下の椀の前縁と、真珠の赤道から上"""
    P, _, v, _ = valve(R, 5, .38, 92, 22, .05); P = xf(P, TRS([0, .28 * R, -.6 * R], R=rot([1, 0, 0], 80))); P = P[(v > .97) & (P[:, 2] > -.02)][::3]; a = np.radians(80); o = np.array([0, .28 * R + .56 * R * np.cos(a) - .38 * R * np.sin(a) + .315 * R, -.6 * R + .56 * R * np.sin(a) + .38 * R * np.cos(a)]); t = np.arange(0, 6.28, .52); f = lambda r, y: np.stack([np.sin(t) * r, y + 0 * t, np.cos(t) * r], 1)
    return P, o + .29 * R * np.concatenate([[[0, 1, 0]], f(.98, .2), f(.7, .7)])
def unbury(n='貝5', nc=14):
    """書き出しの後の検査：全区画の実物に対し、蛤の椀の縁の8割と真珠の上半分が何の中にも入っていないかを光線で確かめ、だめなら 2m 以内へ移す。移せない物は外す"""
    import json; f = os.path.join(CACHE, f's2__{n}.ins'); D = np.fromfile(f, np.float32).reshape(-1, 15); scn = []
    for z in range(1, 7):
        j = os.path.join(CACHE, f's{z}.json')
        if os.path.exists(j): scn += [{**o, **({'insts': os.path.join(ROOT, o['insts'])} if 'insts' in o else {})} for o in json.load(open(j))['objects'] if not o.get('insts', '').endswith(f's2__{n}.ins')]
    from scipy.spatial import cKDTree; tr = cKDTree(D[:, [3, 7, 11]].astype(float)); seen = {}
    def near(o):                                 # 蛤に届き得る物だけへ絞る（場面の読み直しを軽くする）。海底は soil が見るので外す
        k = o['file']; g = seen.get(k)
        if 's6_seabed' in k: return False
        if g is None: q = load(k); V = [q[c][:, :3] for c in ('P', 'S', 'CP') if c in q and len(q[c])]; V = np.concatenate(V).astype(float) if V else np.zeros((1, 3)); g = seen[k] = (V.min(0), V.max(0), float(np.linalg.norm(V, axis=1).max()), V[::max(1, len(V) // 20000)] if 'insts' not in o else None)
        if 'insts' not in o: return bool((tr.query(g[3], distance_upper_bound=4.)[0] < 4.).any())
        M = np.fromfile(o['insts'], np.float32).reshape(-1, 15); s = np.linalg.norm(M[:, [0, 4, 8]], axis=1); return bool((tr.query(M[:, [3, 7, 11]].astype(float))[0] < g[2] * np.maximum(s, 1e-6) * 1.8 + 2.5).any())
    n0 = len(scn); scn = [o for o in scn if near(o)]; print('光線の相手', n0, '→', len(scn))
    E, B = clam_probe(); Q = np.concatenate([E, B]); at = lambda M: np.einsum('nij,mj->nmi', M[:, :, :3], Q) + M[:, None, :, 3]; soil = lambda W: W[..., 1] > top(W[..., 0], W[..., 2])
    def ok(M): W = at(M); c = (crossings(scn, W) % 2 == 0) & soil(W); return (c[:, :len(E)].mean(1) >= .9) & c[:, len(E):].all(1)      # 条件は8割。点の取り方で割れないよう9割で通す
    M = D[:, :12].reshape(-1, 3, 4).astype(float); good = ok(M); bad = np.flatnonzero(~good); s = np.cbrt(np.abs(np.linalg.det(M[:, :, :3]))); C, I = [], []; A = np.arange(40) * 2.39996
    for i in bad:
        q = M[i, [0, 2], 3] + np.stack([np.sin(A), np.cos(A)], 1) * np.linspace(.35, 2.0, 40)[:, None]; h = top(*q.T); m = _slope(q[:, 0], q[:, 1], .2 * s[i]); c = _retilt(np.repeat(M[i:i + 1], 40, 0), m); c[:, 0, 3], c[:, 2, 3] = q.T; c[:, 1, 3] = h - .004 * s[i]; W = at(c); z = soil(W); k = np.flatnonzero((m[:, 1] > .84) & (z[:, :len(E)].mean(1) >= .85) & z[:, len(E):].all(1) & (np.abs(h - M[i, 1, 3]) < 1.4))[:nc]; C.append(c[k]); I += [i] * len(k)
    mv = 0; I = np.array(I, int); done = [M[good][:, :, 3]]
    if len(I):
        C = np.concatenate(C); g = ok(C)
        for i in bad:
            for a in np.flatnonzero((I == i) & g):
                if np.linalg.norm(np.concatenate(done) - C[a, :, 3], axis=1).min() > .55 * s[i]: M[i] = C[a]; good[i] = True; done.append(C[a][None, :, 3]); mv += 1; break
    D[:, :12] = M.reshape(-1, 12); D[good].astype(np.float32).tofile(f); print('蛤の光線の検査', len(D), '→', int(good.sum()), '（不合格', len(bad), '・移した', mv, '・外した', int((~good).sum()), '）')
def rim_points(P, flat=True):
    """部品の縁（平たい物）か底の縁（立つ物）：24方位それぞれで外周の一番低い点"""
    hy = np.ptp(P[:, 1]); B = P[P[:, 1] < P[:, 1].min() + (max(.25 * hy, .02) if flat else .04 * hy)]; c = B.mean(0); a = np.arctan2(B[:, 0] - c[0], B[:, 2] - c[2]); r = np.hypot(B[:, 0] - c[0], B[:, 2] - c[2]); E = []
    for t in range(24):
        m = np.abs((a - t * np.pi / 12 + np.pi) % (2 * np.pi) - np.pi) < np.pi / 24 + .02
        if m.any(): q = B[m]; q = q[r[m] >= r[m].max() * .88]; E.append(q[q[:, 1].argmin()])
    return np.array(E)
def floor_fn(FR):
    """回廊の床の高さ（柱間の枠 FR の列。床の外は nan）"""
    def f(x, z):
        h = np.full(np.shape(x), np.nan)
        for F in FR: r, d, c = F[:, 0], F[:, 2], F[:, 3]; det = r[0] * d[2] - d[0] * r[2]; X, Z = x - c[0], z - c[2]; u = (X * d[2] - d[0] * Z) / det; v = (r[0] * Z - X * r[2]) / det; h = np.where((np.abs(u) <= 2.98) & (np.abs(v) <= 2.27), np.fmax(h, c[1] + u * r[1] + v * d[1]), h)
        return h
    return f
def seat_floor(b, parts, FR, KL):
    """坂の床に載る物：砂の盛り・貝・真珠は床の傾きへ合わせて傾ける。盛りは縁の全周を 1cm 沈め、平たい貝は縁を床へ下ろす。皿（鉢・水盤）は水平のまま、浮いた縁が付くまで沈める"""
    fl = floor_fn(FR); log = {}
    for n in [n for n in b.buf if n.startswith(('砂', '貝', '珠', '鉢', '水盤', '壺')) and b.buf[n]]:
        M = np.concatenate([np.array(m, float).reshape(-1, 3, 4) for m, _ in b.buf[n]]); T = np.concatenate([np.asarray(t, float).reshape(-1, 3) for _, t in b.buf[n]]); f0 = fl(M[:, 0, 3], M[:, 2, 3]); on = np.flatnonzero(np.isfinite(f0) & (np.abs(M[:, 1, 3] - f0) < .12))
        if not len(on): continue
        kit = parts[n](); P = np.concatenate([q for q in ([kit.g.arrays()[0]] if kit.g.n else []) + [p - [0, 1, 0] * np.asarray(r)[:, None] for v in kit.b.values() for p, r, _ in v] + [q[:, :3] for v in kit.t.values() for S, _ in v for q in S]]); dish = n.startswith(('鉢', '水盤')); E = rim_points(P, not dish); hy = np.ptp(P[:, 1])
        for i in on:
            at = lambda: E @ M[i, :, :3].T + M[i, :, 3]
            if n[0] == '鉢':                     # 底が床の端から出る鉢は、出た分だけ内へ寄せる
                c = KL[np.linalg.norm(KL - M[i, :, 3], axis=1).argmin()]; d = norm((c - M[i, :, 3]) * [1, 0, 1])
                for _ in range(20):
                    w = (E * [1.12, 1, 1.12]) @ M[i, :, :3].T + M[i, :, 3]      # 床の端から少し余裕を取る
                    if np.isfinite(fl(w[:, 0], w[:, 2])).all(): break
                    M[i, :, 3] += d * .015
            if not dish:
                if n[0] == '砂':                 # 床の縁からはみ出す分だけ軸の側へ寄せる
                    c = KL[np.linalg.norm(KL - M[i, :, 3], axis=1).argmin()]; d = norm((c - M[i, :, 3]) * [1, 0, 1])
                    for _ in range(12):
                        w = at()
                        if np.isfinite(fl(w[:, 0], w[:, 2])).all(): break
                        M[i, :, 3] += d * .04
                w = at(); h = fl(w[:, 0], w[:, 2]); k = np.isfinite(h); dy = M[i, 1, 3] - f0[i]
                if k.sum() < 5 or np.ptp(w[k, 0]) < .02: X = M[i, :, 3] + np.array([[a, 0, c] for a in (-.15, 0, .15) for c in (-.15, 0, .15)]); h = fl(X[:, 0], X[:, 2]); k = np.isfinite(h); w = X
                co = np.linalg.lstsq(np.c_[w[k][:, [0, 2]] - M[i, [0, 2], 3], np.ones(k.sum())], h[k], rcond=None)[0]; M[i:i + 1] = _retilt(M[i:i + 1], norm(np.array([[-co[0], 1, -co[1]]]))); M[i, 1, 3] = co[2] + (0 if n[0] == '砂' else dy)
            if n in ('壺', '貝3'): E = rim_points(P, False)     # 倒れた胴は底の帯で測り、残った隙間だけ沈める（こぼれた真珠は埋めない）
            w = at(); g = np.nanmax(w[:, 1] - fl(w[:, 0], w[:, 2])); s = np.cbrt(np.abs(np.linalg.det(M[i, :, :3])))
            M[i, 1, 3] -= g + .010 if n[0] == '砂' else max(g + .003, 0) if dish else np.clip(g + .002, 0, .035) if n in ('壺', '貝3', '貝2') else np.clip(g + .002, 0, .55 * hy * s) if n in ('貝0', '貝1', '貝4', '貝6') else 0
        log[n] = len(on); b.buf[n] = [(M, T)]
    print('床に合わせて据えた物', log)
def support_fn(FR):
    """回廊に立つ物の下の面：床 → 基壇の二段（幅 3.02 と 3.42）→ その外は海底"""
    fl = floor_fn(FR)
    def f(x, z):
        h = fl(x, z); u0 = np.full(np.shape(x), 99.); y0 = np.zeros(np.shape(x))
        for F in FR: r, d, c = F[:, 0], F[:, 2], F[:, 3]; det = r[0] * d[2] - d[0] * r[2]; X, Z = x - c[0], z - c[2]; u = (X * d[2] - d[0] * Z) / det; v = (r[0] * Z - X * r[2]) / det; k = (np.abs(v) <= 2.4) & (np.abs(u) < np.abs(u0)); u0 = np.where(k, u, u0); y0 = np.where(k, c[1] + u * r[1] + v * d[1], y0)
        q = np.abs(u0); return np.where(np.isfinite(h), h, np.where(q <= 3.02, y0 - .010, np.where(q <= 3.41, y0 - .165, top(x, z))))
    return f
def _stone(k, S, Yt, Yb, hw, end, c, bev=.012):
    """面取りの石：芯の線 S (n,2) に沿い、上面 Yt・底 Yb（n 個）・半幅 hw。両端は塞ぐ"""
    n = len(S); t = norm(np.gradient(S, axis=0)); N = np.stack([-t[:, 1], t[:, 0]], 1); pr = [(-hw, 0, 1), (-hw, bev, 0), (-hw + bev, 0, 0), (0, 0, 0), (hw - bev, 0, 0), (hw, bev, 0), (hw, 0, 1)]
    P = np.stack([np.stack([S[:, 0] + N[:, 0] * o, np.where(b_, Yb, Yt - d), S[:, 1] + N[:, 1] * o], -1) for o, d, b_ in pr], 1); m = len(pr); I = tri_grid(n, m); Q = P.reshape(-1, 3); q = np.cross(Q[I[:, 1]] - Q[I[:, 0]], Q[I[:, 2]] - Q[I[:, 0]]); mid = Q[I].mean(1) - np.r_[S.mean(0)[0], (Yt.mean() + Yb.mean()) / 2, S.mean(0)[1]]; I = I if (q[:, 1].sum() > 0) else I[:, ::-1]
    k.add((Q, I), 'pearl', c)
    for e in (0, n - 1): f = np.stack([np.zeros(m - 2, int), np.arange(1, m - 1), np.arange(2, m)], 1) + e * m; w = np.cross(Q[f[:, 1]] - Q[f[:, 0]], Q[f[:, 2]] - Q[f[:, 0]]).sum(0); o = Q[e * m + 3] - Q[(n - 1 - e) * m + 3]; k.add((Q, f if w @ o > 0 else f[:, ::-1]), 'pearl', c)
def curbs(b, FR):
    """回廊の両端の見切り石：床板の底（-11.8cm）と土台の上面（-17cm）の間を、床の縁石と同じ石の縁取りでふさぐ（左右は基壇の段が受けている）。目地が抜けないよう裏に一続きの石を通す"""
    k = Kit(); rg = np.random.default_rng(91); n = 7; L = 5.94 / n
    for F, s in ((FR[0], 1), (FR[-1], -1)):
        def st(u0, u1, v, hw, y1, y0, c): u = np.linspace(u0, u1, 7); X = np.stack([u, 0 * u, 0 * u + s * v], 1) @ F[:, :3].T + F[:, 3]; _stone(k, X[:, [0, 2]], X[:, 1] + y1, X[:, 1] + y0, hw, 0, c)
        st(-2.97, 2.97, 2.255, .045, -.014, -.29, (.86, .040, 60))
        for j in range(n): st(-2.97 + j * L + .003, -2.97 + (j + 1) * L - .003, 2.265, .055, -.006, -.30, (.90 + rg.uniform(-.02, .02), .030 + rg.uniform(-.006, .008), 65 + rg.uniform(-14, 14)))
    b.obj(k.save('curb', 30)[0]); print('両端の見切り石', 2 * n)
def sills(b, FR, KN):
    """坂に立つ物の受け石：扉の葉の下に床と同じ石の敷居を一段（段の外へ出る分は砂まで下ろす）、長椅子の低い側の脚の下に台石"""
    k = Kit(); sp = support_fn(FR); fl = floor_fn(FR); rg = np.random.default_rng(77); nd = nb = 0; col = lambda: (.90 + rg.uniform(-.015, .015), .030, 65 + rg.uniform(-12, 12))
    for m, _ in b.buf.get('扉', []):
        for M in np.asarray(m, float).reshape(-1, 3, 4):
            if not np.isfinite(fl(M[0, 3], M[2, 3])): continue
            t = np.linspace(.0, 1.76, 45); X = np.stack([t, 0 * t + .027, 0 * t], 1) @ M[:, :3].T + M[:, 3]; g = np.min([sp(X[:, 0] + a, X[:, 2] + c) for a in (-.13, 0, .13) for c in (-.13, 0, .13)], 0); _stone(k, X[:, [0, 2]], X[:, 1] + .004, np.minimum(g, X[:, 1]) - .06, .115, 0, col()); nd += 1
    for m, _ in b.buf.get('長椅子', []):
        for M in np.asarray(m, float).reshape(-1, 3, 4):
            if not np.isfinite(fl(M[0, 3], M[2, 3])) or abs(M[1, 3] - fl(M[0, 3], M[2, 3])) > .12: continue
            for s in (-1, 1):
                x = np.linspace(.54, .94, 9) * s; X = np.stack([x, 0 * x - .032, 0 * x], 1) @ M[:, :3].T + M[:, 3]; h = sp(X[:, 0], X[:, 2])
                if (X[:, 1] - h)[4] > .010: _stone(k, X[:, [0, 2]], X[:, 1] + .010, h - .05, .17, 0, col()); nb += 1
    sup = lambda S, r: np.min([sp(S[:, 0] + a, S[:, 1] + c) for a in (-r, 0, r) for c in (-r, 0, r)], 0); ns = nc = 0
    for n in ('像0', '像1', '像2'):              # 像の台が段の上へ張り出す側に受け石
        for m, _ in b.buf.get(n, []):
            for M in np.asarray(m, float).reshape(-1, 3, 4):
                if not np.isfinite(fl(M[0, 3], M[2, 3])): continue
                for ax, sg in ((0, 1), (0, -1), (2, 1), (2, -1)):
                    e = np.zeros(3); e[ax] = sg; q = M[:, :3] @ (e * .6 + [0, -.05, 0]) + M[:, 3]
                    if np.isfinite(fl(q[0], q[2])): continue
                    t = np.linspace(-.64, .64, 13); L = np.outer(np.ones(13), e * .50 + [0, -.05, 0]); L[:, 2 - ax] += t; X = L @ M[:, :3].T + M[:, 3]; _stone(k, X[:, [0, 2]], X[:, 1] + .004, sup(X[:, [0, 2]], .12) - .05, .155, 0, col()); ns += 1
    for v in range(3):                           # 柱の台座の根石：台座の底に隠れる大きさ。床の端から出る台座は砂まで下ろす
        for m, _ in b.buf.get(f'座{v}', []):
            for M in np.asarray(m, float).reshape(-1, 3, 4):
                if np.cbrt(np.linalg.det(M[:, :3])) < .9 or np.linalg.norm(KN - M[:, 3], axis=1).min() > 2.6: continue
                z = np.linspace(-.525, .525, 9); X = np.stack([0 * z, 0 * z - .12, z], 1) @ M[:, :3].T + M[:, 3]; _stone(k, X[:, [0, 2]], X[:, 1] + .006, np.minimum(sup(X[:, [0, 2]], .45), X[:, 1]) - .09, .525, 0, col()); nc += 1
    b.obj(k.save('sill', 30)[0]); print('像の受け石', ns, '台座の根石', nc, end=' ／ '); print('受け石：扉の敷居', nd, '長椅子の台石', nb)
def _cells(P, size, seed):
    """立体のボロノイ（急斜面でも石が伸びない）：近い核の乱数3つと、割れ目（二つの核から等距離の面）までの近さ"""
    q = P / size; i0 = np.floor(q); hs = lambda c, k: np.modf(np.abs(np.sin(c @ np.array([127.1, 311.7, 191.3]) + k * 74.7 + seed * 19.19) * 43758.5453))[0]; D, H = [], []
    for o in np.stack(np.meshgrid(*[(-1, 0, 1)] * 3, indexing='ij'), -1).reshape(-1, 3): c = i0 + o; D.append(np.linalg.norm(c + .12 + .76 * np.stack([hs(c, k) for k in (1, 2, 6)], -1) - q, axis=-1)); H.append(np.stack([hs(c, k) for k in (3, 4, 5)]))
    D, H = np.stack(D), np.stack(H); o = D.argsort(0)[:2]; d = np.take_along_axis(D, o, 0); return np.take_along_axis(H, o[:1, None], 0)[0], (d[1] - d[0]) * size
FN = (340, 58)
def footing(n, spot):
    """橋脚の根石の面（格子 FN）：海底の網に沿う裾を、割れた石と水平な棚に彫る。押し出しは斜面の法線の向き → 点・法線・石の乱数・割れ目への近さ・外へ Q"""
    na, nr = FN; A, Q = np.meshgrid(np.arange(na) * 2 * np.pi / na, np.linspace(0, 1, nr), indexing='ij'); x, z, yaw = spot; hx, hz = 2.12, 3.62; e = (np.abs(np.sin(A) / hx) ** 6 + np.abs(np.cos(A) / hz) ** 6) ** (-1 / 6); wob = fbm(np.stack([np.sin(A) * 1.3, np.cos(A) * 1.3, 0 * A + n * 3.7], -1).reshape(-1, 3), 1.0, 3, 91).reshape(A.shape); r = e - .30 + (2.3 + 1.3 * wob) * Q
    lx, lz = np.sin(A) * r, np.cos(A) * r; c, s = np.cos(np.radians(yaw)), np.sin(np.radians(yaw)); X = x + c * lx + s * lz; Z = z - s * lx + c * lz; B = np.stack([X, bed(X, Z) + .30 * (1 - Q) ** 1.6 - .12 * ss(.84, 1., Q), Z], -1)
    N = np.cross(np.roll(B, -3, 0) - np.roll(B, 3, 0), np.gradient(B, axis=1)); N = norm(N * np.sign(N[..., 1:2] + 1e-9)); N = norm(sum(np.roll(N, k, 0) for k in range(-4, 5))); F = B.reshape(-1, 3); W = F + .16 * np.stack([fbm(F + o, 1.3, 2, 96) for o in (0, 7, 13)], -1); H, d = _cells(W * [1, 1.35, 1], .86, n + 1); t = (F[:, 1] + .30 * H[0] + .12 * fbm(F, .8, 2, 97)) / .52; t = t - np.floor(t); flat = N.reshape(-1, 3)[:, 1]
    h = .30 * (H[1] - .35) + (.30 * ss(0, .85, t) * ss(1., .90, t)) * ss(.93, .70, flat) - .20 * ss(.13, .0, d) + .030 * fbm(F, 4.2, 3, 93); h = (h * ss(1., .78, Q.ravel())).reshape(A.shape); return B + N * h[..., None], N, H, d, Q
def aprons(spots):
    """橋脚の根石：割れ目と棚のある石の面。石ごとに砂岩の桃・乳・薔薇へ振り、所々に藻の衣。外の縁だけ海底の色へ溶ける。spots=[(x,z,yaw)]"""
    k = Kit()
    for n, sp in enumerate(spots):
        P, N, H, d, Q = footing(n, sp); P = P.reshape(-1, 3); pal = np.array([[.87, .054, 38], [.89, .046, 72], [.85, .054, 345], [.86, .056, 18], [.87, .050, 55]])[(H[2] * 5).astype(int) % 5]; C = lch(pal[:, 0] + .06 * (H[1] - .5), pal[:, 1], pal[:, 2] + 14 * (H[0] - .5)); C = mixc(C, lch(.87, .055, 165) + 0 * P, ss(.10, .30, fbm(P, 1.9, 3, 95)) * .6 * ss(.03, .14, d) * ss(.3, .7, N.reshape(-1, 3)[:, 1])); C = mixc(C, lch(.66, .085, 355) + 0 * P, ss(.10, .0, d) * .85); C = mixc(C, seabed_col(P), ss(.86, 1., Q.ravel()))
        k.add((P, tri_grid(*FN, True)[:, ::-1]), 'chalk', C.astype(np.float32))
    return k
def rubble_foot(b, spots, tint):
    """根石の上と際：大きな角岩 → 中の岩 → 崩れ石 → 小株・花・貝。面の広さに応じて散らし（急斜面ほど多い）、斜面の法線に沿わせる。乱数はこの規則だけの物（ほかの配置を動かさない）"""
    from scipy.spatial import cKDTree; r = np.random.default_rng(3301); m = 0; RK = ['岩1', '岩1', '岩1', '岩1', '岩0']
    for n, sp in enumerate(spots):
        P, N, _, _, Q = footing(n, sp); w = np.linalg.norm(np.cross(np.roll(P, -1, 0) - P, np.gradient(P, axis=1)), axis=-1).ravel(); P, N, Q = P.reshape(-1, 3), N.reshape(-1, 3), Q.ravel(); done = np.zeros((0, 3))
        for names, num, gap, q, k, up, pr in ((RK, 40, 1.15, (.03, .55), (.95, 1.5), .10, .022), (RK + ['片2'], 60, .72, (.10, .93), (.50, .85), .10, .022), (['岩0', '岩1', '岩2', '片2', '片0'], 70, .42, (.35, .99), (.25, .48), .10, .022), (['珊0', '珊1', '珊4', '珊7', '珊8', '珊6'], 16, .75, (.10, .95), (.9, 1.6), .9, .02), (['花0', '花1', '花2', '花3', '藻1'], 24, .45, (.2, .98), (1.0, 1.9), .5, .02), (['貝0', '貝1', '貝2', '貝6'], 10, .5, (.5, .97), (.9, 1.5), .0, .02)):
            pw = w * (Q > q[0]) * (Q < q[1]); j = r.choice(len(P), num * 12, p=pw / pw.sum()); s = r.uniform(*k, len(j)); yw = r.uniform(0, 360, len(j)); nm = r.integers(len(names), size=len(j)); hu = r.choice([30., 70., 345., 300., 15.], len(j)); l = r.uniform(1.0, 1.10, len(j)); got = 0
            for a, i in enumerate(j):
                if got >= num: break
                if len(done) and np.linalg.norm(done - P[i], axis=1).min() < gap: continue
                done = np.vstack([done, P[i]]); got += 1; b.put(names[nm[a]], TRSn((P[i] - N[i] * .03 * s[a])[None], yw[a:a + 1], s[a:a + 1], norm(N[i] + [0, up, 0])[None]), tint(float(hu[a]), pr, l[a]))
            m += got
    print('橋脚の根石', len(spots), '脚に', m, '個')
def dunes(X, S, rg):
    """散らした砂だまり：斜面の高さに沿い、潮の流れる側へ尾を引いて、縁は地面の中へ薄く消える"""
    k = Kit(); na, nr = 48, 22; A, Q = np.meshgrid(np.arange(na) * 2 * np.pi / na, np.linspace(0, 1, nr), indexing='ij'); t = norm(np.array([-.8, .6]))
    for n, ((x, z), s) in enumerate(zip(X, S)): th = rg.normal(0, .25); d = np.array([t[0] * np.cos(th) - t[1] * np.sin(th), t[0] * np.sin(th) + t[1] * np.cos(th)]); w = 1 + .28 * fbm(np.stack([np.sin(A[:, 0]), np.cos(A[:, 0]), 0 * A[:, 0] + n * 2.3], -1), 1.1, 3, 92)[:, None]; u = np.cos(A) * Q * s * w; u = np.where(u > 0, u * 1.55, u * .85); v = np.sin(A) * Q * s * .74 * w; gx, gz = x + d[0] * u - d[1] * v, z + d[1] * u + d[0] * v; h = .125 * s * (1 - Q ** 2) ** 2; h = h + .011 * np.sin(u * 13 + 1.6 * np.sin(v * 2.2)) * ss(0, .35, 1 - Q); P = np.stack([gx, bed(gx, gz) + h - .06 * Q ** 4, gz], -1).reshape(-1, 3); c = seabed_col(P); f = (ss(.0, .8, 1 - Q) * .45).reshape(-1, 1); I = tri_grid(na, nr, True); N = np.cross(P[I[nr, 1]] - P[I[nr, 0]], P[I[nr, 2]] - P[I[nr, 0]]); k.add((P, I if N[1] > 0 else I[:, ::-1]), 'sand', c * (1 - f) + lch(.88, .034, 55) * f)
    return k
def seabed_col(P):
    """海底の網の色を最も近い頂点から借りる（継ぎ目の色の線を消す）。海底が無ければ砂の既定色"""
    f = os.path.join(CACHE, 's6_seabed.tsg')
    if not os.path.exists(f): return tone(P, (.86, .036, 52), .02, .006, 5, 3)
    from scipy.spatial import cKDTree; d = sea(); m = (np.abs(d['P'][:, 0]) < 60) & (d['P'][:, 2] < 20) & (d['P'][:, 2] > -150); w, j = cKDTree(d['P'][m]).query(P, 6); w = 1 / (w + .05); return ((d['C'][m][j] * w[..., None]).sum(1) / w.sum(1)[:, None]).astype(np.float32)
def flag(i):
    """散歩道の敷石：不揃いの多角形、真ん中が踏まれて窪む"""
    rg = np.random.default_rng(800 + i); n = 7; a = np.sort(np.arange(n) * 2 * np.pi / n + rg.uniform(-.25, .25, n)); q = np.stack([np.sin(a), np.cos(a)], 1) * rg.uniform(.42, .54, n)[:, None]; q = spline(np.c_[np.concatenate([q, q[:1]]), np.zeros(n + 1)], 40)[:-1, :2]; P, I = extrude(q, .16, .03); P[:, 1] -= .10; P, I = adapt(P, I, .06)[:2]; t = P[:, 1] > .05; P[t, 1] -= .022 * np.exp(-(P[t, 0] ** 2 + P[t, 2] ** 2) / .07); return Kit().add((P, I), 'tile', paint(P, [(.91, .034, 60), (.90, .040, 25), (.90, .034, 200), (.90, .034, 315)][i % 4], seed=100 + i, dL=.03))
def drift(i):
    """床の砂の吹きだまり：不揃いな輪郭の低い山。縁へ向かって薄くなり、最後は床の下へ潜る（皿の縁に見えない）。色は床の桃と乳へ寄せる"""
    na, nr = 84, 60; A_, Q_ = np.meshgrid(np.arange(na) * 2 * np.pi / na, np.linspace(0, 1, nr), indexing='ij'); w = np.clip(.86 + .22 * fbm(np.stack([np.sin(A_), np.cos(A_), 0 * A_ + i * 2.7], -1).reshape(-1, 3), 1.6, 3, 40 + i).reshape(A_.shape), .62, 1.0); U, V = np.sin(A_) * Q_ * w, np.cos(A_) * Q_ * w
    h = .17 * (1 - Q_ ** 2) ** 1.5 * (1 + .35 * fbm(np.stack([U, V, 0 * U], -1).reshape(-1, 3), 2, 3, i).reshape(A_.shape)) * (1 + .35 * V) + .009 * np.sin(V * 34 + 3 * np.sin(U * 4)) * ss(1, .7, Q_) - .034 * ss(.86, 1., Q_); P = np.stack([U, h, V * .8], -1).reshape(-1, 3); q = Q_.reshape(-1, 1); C = tone(P, (.885, .088, 44), .02, .008, 7, 3); return Kit().add((P, tri_grid(na, nr, True)[:, ::-1]), 'sand', C * (1 - .55 * ss(.35, .95, q)) + lch(.890, .082, 30) * .55 * ss(.35, .95, q))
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
PARTS = {'窓大': lambda: window(.78, 2.5, 'window'), '窓小': lambda: window(.56, 1.7, 'windowc'), '欄': baluster, '親柱': newel, '親柱短': lambda: newel(.40), '門塔': gatetower, '門': gatehouse, '円堂_基': podium, '円堂_上': rotunda_top, **{f'東屋{i}': (lambda i=i: arbor(i)) for i in range(3)}, '東屋_基': lambda: podium(2.75, 3, lambda T: 1 + .020 * (np.abs(np.cos(12 * T)) ** .7 - .5)), '大貝': clampearl, **{f'塔{i}': (lambda i=i: shelltower(i)) for i in range(3)}, **{f'垣{i}': (lambda i=i: hedge(i)) for i in range(4)}, '垣門': mazegate, **{f'石{i}': (lambda i=i: flag(i)) for i in range(4)}, '砂0': lambda: drift(0), '砂1': lambda: drift(5), **{f'着{i}': (lambda i=i: limpets(i)) for i in range(3)}, **{f'滴{i}': (lambda i=i: drips(i)) for i in range(2)}, 'やど': crab}
from gardenlay import lay

"""小物：貝・真珠・鉢・燈・長椅子・水盤・珊瑚・海の花・幕・像・扉・欠けた柱・瓦礫。すべて足元が y=0、正面が +z。"""
from base import *
from cols import *
SH = [((.92, .035, 45), (.78, .10, 15)), ((.91, .040, 320), (.76, .09, 320)), ((.92, .035, 90), (.80, .095, 60)), ((.90, .035, 200), (.76, .075, 225))]
def ribc(q, c, t): return mixc(lch(*c[0]) + 0 * q, lch(*c[1]) + 0 * q, t)
def shell_flat(i):                               # 伏せた帆立・巻き貝・法螺・オウムガイ・海星・蛤（真珠入り）・タコノマクラ
    k = Kit(); c = SH[i % 4]
    if i in (0, 1): q, J, w, v = scallop(.20, 11, .42, .06, 60, 22, 150, .05); k.add((q, J), 'nacre', ribc(q, c, (1 - w) * .5 + .4 * np.sin(v * 9) ** 2), M=TRS([0, .014, .09], R=rot([1, 0, 0], -80)))
    elif i == 2: P, I, u, v = spire(.42, .11, 7, .9, 5, 0, 16); k.add((P, I), 'nacre', ribc(P, c, np.abs(v - .5) * 1.4), M=TRS([0, .075, -.18], R=rot([1, 0, 0], 84)))
    elif i == 3: q, J, u, v = nautilus(.22, 2.3, 3.0, .7, 110, 20); k.add((q, J), 'nacre', ribc(q, c, u ** 2 * np.abs(np.sin(u * 60)) ** .5), M=TRS([0, .10, 0], R=rot([1, 0, 0], 72)))
    elif i == 4: P, I, u = star(.17, 5, .30, 100, 16); P = P + [0, .016, 0]; k.add((P, I), 'coral', ribc(P, ((.80, .12, 45), (.70, .15, 25)), np.sin(u * 14) ** 2 * .6)); k.balls([[np.sin(a) * r, .049 * (1 - r / .2) + .022, np.cos(a) * r] for a in np.arange(5) * 2 * np.pi / 5 for r in (.03, .06, .09, .12)], .006)
    elif i == 5:
        for s in (0, 1): q, J, v = clam(.24, 5, .40, 90, 26, .05); k.add((q, J), 'nacre', ribc(q, SH[0], v * .7), M=TRS([0, .06, -.14], R=rot([1, 0, 0], 74) if not s else rot([1, 0, 0], 16) @ np.diag([1, 1, -1.])))
        k.balls([[0, .075, .0]], .055, (.95, .02, 60))
    else: P, I = lathe(mold((0, .055), (.05, .052), (.11, .034), (.145, .012), (.14, 0), (0, 0)), 70, mod=lambda T, K: 1 + .03 * np.cos(5 * T), sub=24); k.add((P + [0, .014, 0], I[:, ::-1]), 'chalk', ribc(P, ((.90, .035, 70), (.76, .07, 40)), ss(.35, .9, np.abs(np.cos(2.5 * np.arctan2(P[:, 0], P[:, 2])))) * ss(.02, .06, np.hypot(P[:, 0], P[:, 2])) * .8 * (np.hypot(P[:, 0], P[:, 2]) < .10)))
    return k
def pearls(n, r=.05, spread=.22, seed=0):
    rg = np.random.default_rng(seed); X = poisson([-spread, -spread], [spread, spread], r * 2.02, 4000, seed)[:n]; k = Kit(); q = rg.uniform(.55, 1, len(X)) * r; k.balls(np.c_[X[:, 0], q * .92, X[:, 1]], q, (.93, .03, 30), var=.05); return k
SOFT = [(.76, .125, 28), (.80, .105, 8), (.80, .095, 350), (.83, .095, 55), (.79, .085, 322), (.86, .070, 88), (.81, .070, 300), (.82, .062, 190)]   # 庭に合わせた淡い珊瑚の色
def coral(i, seed=0):
    """珊瑚：0=枝 1=扇 2=卓 3=指 4=薔薇のひだ 5=脳の丸石"""
    rg = np.random.default_rng(300 + i + seed); k = Kit(); c = SOFT[(i + seed) % 8]; dc = (min(c[0] + .13, .93), c[1] * .55, c[2] + 20)
    if i in (0, 3):
        br = branch(rg, L=.20 if i == 0 else .16, r=.030 if i == 0 else .040, depth=5 if i == 0 else 3, n=(2, 3), spread=(20, 40), ratio=(.74, .90), wander=8, up=.25, taper=.80); P, I, K = tubes(br, 9, 7); k.add((P, I), 'coral', mixc(lch(*c) + 0 * P, lch(*dc) + 0 * P, ss(.25, .85, P[:, 1] / P[:, 1].max()))); k.balls([q[-1] for q, r, d in br if d == max(b[2] for b in br)], [r[-1] * 1.25 for q, r, d in br if d == max(b[2] for b in br)], dc, 'coral')
    elif i == 1:
        a = np.linspace(-1.25, 1.25, 40); poly = np.concatenate([[[0, .02]], np.stack([np.sin(a) * .62, .10 + np.cos(a) * .80 * (1 + .06 * np.cos(7 * a))], 1)]); L = fan2d(poly, [(0, 0)], 7 + seed, 900, .024, .45, .040, .0042, 2.35, .034); P, I = lace(L, .0078, 1.0, .5); P[:, 2] += .10 * (P[:, 0] ** 2) + .05 * np.sin(P[:, 1] * 4); k.add((P, I), 'coral', mixc(lch(*c) + 0 * P, lch(*dc) + 0 * P, ss(.2, .9, np.hypot(P[:, 0], P[:, 1]))))
    elif i == 2:
        for j in range(3): r = [.42, .32, .22][j]; y = [.22, .38, .52][j]; o = rg.uniform(-.12, .12, 2); P, I = lathe(mold((.05, -y), (.06, -.12), (.14, -.05), (r * .8, -.012), (r, .008), (r * .97, .026), (r * .5, .006), (0, -.015)), 80, mod=lambda T, K: 1 + .07 * np.sin(5 * T + j) * K, sub=36); k.add((P + [o[0], y, o[1]], I), 'coral', mixc(lch(*c) + 0 * P, lch(*dc) + 0 * P, ss(.4 * r, r, np.hypot(P[:, 0], P[:, 2]))))
    elif i == 4:
        for j in range(4): R = .30 - .065 * j; f = lambda U, V: np.stack([np.sin(2 * np.pi * U) * (R * (.35 + .75 * V) + .035 * np.sin(2 * np.pi * U * (7 - j)) * V), .02 + .23 * V ** .8 + .04 * j + .022 * np.cos(2 * np.pi * U * (7 - j)) * V, np.cos(2 * np.pi * U) * (R * (.35 + .75 * V) + .035 * np.sin(2 * np.pi * U * (7 - j)) * V)], -1); U, V = np.meshgrid(np.linspace(0, 1, 110), np.linspace(0, 1, 12), indexing='ij'); P, I = thick(f(U, V), .014); k.add((P, I), 'coral', mixc(lch(*c) + 0 * P, lch(*dc) + 0 * P, np.tile(V.ravel(), 2)))
    else:
        P, I = lathe(mold((.26, 0), (.30, .08), (.27, .20), (.16, .29), (0, .32)), 120, sub=50); g = np.abs(np.sin(9 * fbm(P, 5.5, 2, 9) * 2)); P, I = displace(P, I, .016 * g ** .6); k.add((P, I), 'coral', mixc(lch(*c) + 0 * P, lch(*dc) + 0 * P, g))
    return k
def flower(i):
    """海の花（磯巾着を花に見立てる）：0=蓮形 1=菊形 2=鈴蘭の列 3=ひまわり形の羽"""
    k = Kit(); c = [((.90, .06, 10), (.76, .13, 5)), ((.92, .05, 85), (.80, .12, 60)), ((.90, .05, 320), (.72, .12, 310)), ((.90, .06, 190), (.74, .10, 215))][i % 4]; H = [.22, .30, .55, .40][i]
    if i != 2:
        t = np.linspace(0, 1, 9); S = np.stack([.04 * np.sin(t * 2), H * t, .03 * t], 1); p, j = tube(S, np.interp(t, [0, 1], [.022, .015]), 10); k.add((p, j), 'soft', (.74, .09, 150)); top = S[-1]
        for l, (n, R, e, w) in enumerate({0: ((8, .13, 28, .05), (7, .11, 52, .045), (5, .07, 72, .035)), 1: ((18, .15, 12, .016), (16, .13, 34, .015), (12, .10, 58, .013)), 3: ((13, .16, 6, .032), (13, .11, 40, .024))}[i]):
            U, V = np.meshgrid(np.linspace(-1, 1, 9), np.linspace(0, 1, 12), indexing='ij'); ww = w * np.sin(np.pi * np.clip(V * .82 + .10, 0, 1)) ** .7; G = np.stack([U * ww, .035 * np.sin(V * 2.6) - .012 * U ** 2 * 0 + .25 * w * U ** 2, V * R], -1); q, j = thick(G, .005)
            for a in range(n): k.add((q, j), 'soft', mixc(lch(*c[1]) + 0 * q, lch(*c[0]) + 0 * q, np.tile(V.ravel(), 2)), M=mul(TRS(top, yaw=360 * a / n + 11 * l), TRS(R=rot([1, 0, 0], -e))))
        k.balls(top + np.array([[0, .02, 0]]) + ring(.022, 0, 7), .013, GOLD, 'gold'); k.balls([top + [0, .032, 0]], .022)
        for a in range(3): U, V = np.meshgrid(np.linspace(-1, 1, 7), np.linspace(0, 1, 12), indexing='ij'); G = np.stack([U * .035 * np.sin(np.pi * np.clip(V * .9 + .08, 0, 1)), .16 * V - .10 * V ** 3, .16 * V], -1); q, j = thick(G, .005); k.add((q, j), 'weed', (.66, .10, 150), M=TRS(yaw=120 * a + 40))
    else:
        for s in range(3): t = np.linspace(0, 1, 14); a = s * 2.1; S = np.stack([np.sin(a) * .22 * t ** 2, H * (t - .28 * t ** 3) * (1 - .12 * s), np.cos(a) * .22 * t ** 2], 1); p, j = tube(S, .010, 8); k.add((p, j), 'soft', (.70, .10, 150)); B = S[5::2]; k.balls(B - [0, .035, 0], .012, GOLD, 'gold'); q, j2 = lathe(mold((.004, 0), (.018, -.006), (.026, -.024), (.036, -.044)), 18, mod=lambda T, K: 1 + .10 * np.cos(6 * T) * K, sub=10); [k.add((q, j2), 'soft', c[0], M=TRS(b)) for b in B]
    return k
def pot(i):
    """鉢植え：0=帆立の鉢 1=壺 2=水盤形。中に花・珊瑚"""
    k = Kit(); pr = [mold((.20, 0), (.22, .03), (.16, .06), (.14, .10), (.27, .20), (.36, .36), (.40, .46), (.37, .47), (.32, .40), (0, .38)), mold((.17, 0), (.18, .04), (.12, .08), (.13, .12), (.26, .24), (.30, .40), (.22, .54), (.19, .60), (.25, .66), (.22, .66), (.17, .60), (0, .58)), mold((.30, 0), (.32, .05), (.12, .10), (.11, .24), (.22, .32), (.48, .40), (.52, .46), (.48, .46), (.40, .42), (0, .40))][i]; P, I = lathe(pr, 100, mod=lambda T, K: 1 + (.045 if i != 1 else .02) * np.abs(np.cos([8, 6, 9][i] * T)) * np.sin(np.pi * K) ** .5, sub=52); a = np.arctan2(P[:, 0], P[:, 2]); k.add((P, I), 'pearl', paint(P, [(.905, .040, 25), (.90, .035, 200), (.905, .035, 75)][i], ROSE, (1 - np.abs(np.cos([8, 6, 9][i] * a))) * .6, seed=81)); y = [.39, .59, .41][i]; k.balls(ring([.38, .235, .50][i], [.475, .665, .465][i], [26, 18, 34][i]), .020)
    P, I = lathe(mold(([.33, .18, .42][i], y - .02), (0, y + .02)), 24); k.add((P, I), 'sand', (.84, .04, 60)); rg = np.random.default_rng(i)
    if i == 0: [k.join(flower([0, 1, 0, 3, 1][j]), TRS([np.sin(j * 1.256) * .17, y - .02, np.cos(j * 1.256) * .17], 70 * j, 1.15)) for j in range(5)]
    elif i == 1: [k.join(flower([2, 3, 2, 1][j]), TRS([np.sin(j * 1.57) * .08, y - .02, np.cos(j * 1.57) * .08], 80 * j, 1.25)) for j in range(4)]
    else: k.join(coral(0, 2), TRS([0, y - .02, 0], 0, .8)); [k.join(flower(j % 2), TRS([np.sin(j * 1.05) * .30, y - .02, np.cos(j * 1.05) * .30], 50 * j, .8)) for j in range(6)]
    return k
def bench():
    """貝の長椅子：脚は巻き貝、座は波形、背は帆立三枚"""
    k = Kit(); 
    for s in (-1, 1): q, J, u, v = nautilus(.30, 2.1, 2.8, .55, 120, 20); k.add((q, J), 'pearl', ribc(q, SH[0], u ** 2 * .6), M=TRS([s * .70, .20, 0], R=np.diag([s * 1., 1, 1]) @ rot([0, 0, 1], -20) if s > 0 else np.diag([-1., 1, 1]) @ rot([0, 0, 1], -20)))
    x = np.linspace(-1.0, 1.0, 40); P, I = sweep(np.stack([x, .47 - .035 * np.cos(x * np.pi / 2) , 0 * x], 1), mold((-.27, -.04), (.27, -.04), arc((.27, 0), .04, -90, 90, 7), (.2, .032), (0, .018), (-.2, .032), arc((-.27, 0), .04, 90, 270, 7))[::-1], up=(0, 1, 0)); k.add((P, I), 'pearl', paint(P, (.90, .036, 40), seed=82))
    for j, R in ((-1, .46), (0, .62), (1, .46)): q, J, w, v = scallop(R, 11, .24, .05, 90, 30, 140, .04); k.add((q, J), 'nacre', ribc(q, SH[0], (1 - w) * v), M=TRS([j * .56, .44, -.24], R=rot([0, 0, 1], -j * 10) @ rot([1, 0, 0], -8))); k.balls([[j * .56, .52, -.14]], .042)
    k.balls(np.stack([np.linspace(-.95, .95, 22), 0 * np.arange(22) + .425, 0 * np.arange(22) + .30], 1), .020, GOLD, 'gold'); return k
def fountain():
    """水盤：二段の貝皿、溢れる真珠の筋、頂に小さな巻き貝"""
    k = Kit()
    for y, R, h in ((0, .80, .62), (.62, .46, .46)): P, I = lathe(mold((R * .46, y), (R * .50, y + .05), (R * .24, y + .12), (R * .20, y + h * .5), (R * .34, y + h * .72), (R * .92, y + h * .92), (R, y + h), (R * .94, y + h + .01), (R * .7, y + h * .90), (0, y + h * .86)), 160, mod=lambda T, K: 1 + .06 * np.abs(np.cos(8 * T)) * ss(.5, .8, K), sub=70); a = np.arctan2(P[:, 0], P[:, 2]); k.add((P, I), 'nacre', paint(P, (.905, .036, 50), ROSE, (1 - np.abs(np.cos(8 * a))) * .5, seed=83)); k.balls(ring(R * .97, y + h + .02, int(R * 60)), .022)
    P, I, u, v = spire(.50, .13, 6, .9, 0, 0, 18); k.add((P + [0, 1.0, 0], I), 'nacre', ribc(P, SH[1], np.abs(v - .5))); k.balls([[0, 1.495, 0]], .05); t = np.linspace(0, 1, 12)
    for a in range(8): A = a * np.pi / 4; k.balls(np.stack([np.sin(A) * (.46 + .16 * t), 1.08 - .5 * t ** 2, np.cos(A) * (.46 + .16 * t)], 1), .015, (.90, .05, 200))
    return k
def lantern(hang=True):
    """貝の燈籠：四枚の帆立が光の玉を抱く。hang=y=0 が吊り元、下へ下がる"""
    k = Kit(); 
    for a in range(4): q, J, w, v = scallop(.26, 9, .55, .07, 60, 22, 118, .05); k.add((q, J), 'nacre', ribc(q, SH[0], (1 - w) * .6), M=mul(TRS(yaw=90 * a), TRS([0, -.13, .055], R=rot([1, 0, 0], 6))))
    k.balls([[0, .0, 0]], .125, (.95, .04, 75), 'lamp'); P, I = lathe(mold((.02, .24), (.10, .20), (.13, .14), (.15, .13), (.13, .17), (.05, .27), (.02, .34)), 40, sub=24); k.add((P, I), 'gold'); P, I = lathe(mold((0, -.30), (.03, -.26), (.05, -.20), (.12, -.14), (.09, -.12), (0, -.12)), 40, sub=24); k.add((P, I), 'gold'); k.balls([[0, -.34, 0], [0, -.41, 0]], [.040, .024])
    if hang: o = Kit(); o.join(k, TRS([0, -1.5, 0])); o.balls(np.c_[np.zeros(26), np.linspace(-1.14, -.02, 26), np.zeros(26)], .020); o.balls(np.c_[np.zeros(5), np.linspace(-1.1, -.1, 5), np.zeros(5)], .030, GOLD, 'gold'); return o
    return k
def lamppost():
    k = Kit(); P, I = lathe(mold((.24, 0), (.25, .06), (.18, .10), (.16, .20), (.08, .30), (.055, .5), (.05, 1.7), (.07, 1.78), (.05, 1.84), (.11, 1.92), (.03, 1.95)), 60, mod=lambda T, K: 1 + .10 * np.cos(6 * T + K * 20) * ss(.1, .3, K) * ss(.95, .8, K), sub=90); k.add((P, I), 'pearl', paint(P, (.90, .036, 40), seed=84)); k.join(lantern(False), TRS([0, 2.24, 0], 0, 1.0)); k.balls(ring(.17, .14, 14), .022, GOLD, 'gold'); return k
def swag(sag=1.0, n=62, drop=True, seed=0):
    """真珠の連なり：x=±1.9、y=0 の両端から垂れる懸垂線"""
    from scipy.optimize import brentq
    k = Kit(); a = 1.9; c = brentq(lambda c: c * (np.cosh(a / c) - 1) - sag, .15, 40); x = np.linspace(-a, a, 600); y = c * (np.cosh(x / c) - np.cosh(a / c)); d = np.r_[0, np.cumsum(np.hypot(np.diff(x), np.diff(y)))]; q = np.linspace(0, d[-1], n); X, Y = np.interp(q, d, x), np.interp(q, d, y); r = .024 + .020 * np.cos(X / a * np.pi / 2) ** 2; k.balls(np.c_[X, Y, 0 * X], r, var=.05, seed=seed)
    if drop: k.balls([[0, -sag - .09, 0]], .05, GOLD, 'gold'); k.balls([[0, -sag - .20, 0]], .085, (.93, .035, 340)); q, J, w, v = scallop(.10, 7, .4, .08, 30, 12, 140, .05); k.add((q, J), 'nacre', ribc(q, SH[0], 1 - w), M=TRS([0, -sag - .34, 0], R=rot([1, 0, 0], 180) @ np.diag([1, -1., -1])))
    return k
def drape(i=0):
    """潮に揺れる海藻の薄絹：アーチの脇に吊られ、中ほどで金の輪に束ねられて裾が潮下(-x,+z)へ流れる。上端 y=0、長さ 5.6"""
    k = Kit(); nu, nv = 90, 130; U, V = np.meshgrid(np.linspace(-1, 1, nu), np.linspace(0, 1, nv), indexing='ij'); w = np.interp(V, [0, .35, .55, .62, .8, 1], [.62, .50, .22, .16, .34, .50]); ph = U * 11 + 2.0 * V; f = .075 * np.sin(ph) * (.5 + .7 * V) * np.interp(V, [0, .5, .6, .7, 1], [1, .7, .35, .7, 1.2]); fl = ss(.62, 1.0, V); G = np.stack([U * w + .30 * V * (V < 2) - .75 * fl * (.6 + .4 * U), -5.3 * V + .5 * fl ** 2 * (.5 + .5 * np.sin(U * 3 + 1)), f + .25 * fl + .10 * np.sin(V * 9)], -1); P, I = thick(G, .006); c = [((.965, .014, 180), (.935, .030, 185)), ((.965, .014, 350), (.935, .030, 355)), ((.965, .014, 95), (.94, .030, 110))][i % 3]; k.add((P, I), 's2_silk', ribc(P, c, np.tile((.5 + .5 * np.sin(ph) * .8).ravel(), 2) * .8 + .2 * np.tile((V > .97).ravel(), 2))); y = 5.3 * .61; k.add(torus_ring(.17, .022, 0, 40, 10), 'gold', None, M=TRS([.185, -y, .10])); e = np.stack([G[::6, -1]], 0)[0]; k.balls(e - [0, .02, 0], .020); return k
def seahorse():
    """像：真珠の竜の落とし子（高さ約2.1m、台の上に立つ）"""
    from sculpt import Clay, bake, polygonize
    c = Clay(); n = 90; Q = np.array([[.34, .30], [.26, .16], [.10, .13], [-.03, .24], [-.02, .40], [.12, .46], [.20, .38], [.14, .30], [.08, .33]])[::-1]; tail = spline(np.c_[Q, 0 * Q[:, :1]], 70); body = spline(np.array([[.34, .30, 0], [.33, .52, 0], [.20, .78, 0], [.06, 1.02, 0], [.02, 1.26, 0], [.10, 1.48, 0], [.12, 1.64, 0], [.06, 1.78, 0]]), n); t = np.linspace(0, 1, 70); c.loft(tail, .018 + .062 * t * (1 + .10 * np.abs(np.sin(t * 40))), k=.012); u = np.linspace(0, 1, n); r = np.interp(u, [0, .15, .35, .52, .68, .82, 1], [.080, .115, .185, .205, .150, .100, .105]) * (1 + .07 * np.abs(np.sin(u * 46)) ** .7); c.loft(body, r, fs=.80, k=.05); P = np.array
    c.ball([-.00, 1.80, 0], .135, fs=.85, ax=(1, -.25, 0), fa=.35, k=.06); c.loft([[-.08, 1.78, 0], [-.24, 1.70, 0], [-.38, 1.66, 0], [-.43, 1.665, 0]], [.075, .048, .042, .058], k=.03)
    for s in (-1, 1): c.ball([-.055, 1.835, s * .092], .034, k=.012)
    for a, l in ((-35, .11), (-12, .16), (10, .15), (32, .11)): d = np.array([np.sin(np.radians(a)), np.cos(np.radians(a)), 0]); c.loft([[.03, 1.88, 0], np.array([.03, 1.88, 0]) + d * l], [.036, .012], k=.02); c.ball(np.array([.03, 1.88, 0]) + d * (l + .02), .022, k=.01)
    sp = body[8:-6:7]; T = norm(np.gradient(body, axis=0))[8:-6:7]; N = np.stack([T[:, 1], -T[:, 0], 0 * T[:, 0]], 1)
    for p, m, q in zip(sp, N, r[8:-6:7]): c.loft([p + m * q * .8, p + m * (q + .055)], [.030, .008], k=.02)
    P, I = polygonize(bake(c, [-.62, .02, -.36], [.70, 2.2, .36], .0125)); k = Kit(); k.add((P, I), 'pearl', paint(P, (.915, .026, 65), (.80, .075, 20), ss(.03, .0, np.abs(np.sin(P[:, 1] * 30)) * .1) * .35 + ss(.12, -.2, P[:, 0]) * .15, seed=85)); G = lambda a, b: np.stack([.24 + .02 * b + .26 * b * np.sin(np.pi * (a * .8 + .12)), .62 + .50 * a + .05 * b, .018 * np.sin(a * 40) * b], -1); U, V = np.meshgrid(np.linspace(0, 1, 90), np.linspace(0, 1, 14), indexing='ij'); q, J = thick(G(U, V), .012); k.add((q, J), 'nacre', ribc(q, SH[0], .5 + .5 * np.tile(np.sin(U * 40).ravel(), 2)))
    for s in (-1, 1): k.balls([[-.075, 1.845, s * .112]], .024, (.30, .06, 270), 'pearl_s'); q, J, w, v = scallop(.15, 7, .3, .08, 40, 14, 120, .05); k.add((q, J), 'nacre', ribc(q, SH[0], 1 - w), M=TRS([.12, 1.62, s * .085], R=rot([0, 1, 0], 90 * s) @ rot([0, 0, 1], -70 * s) @ rot([1, 0, 0], 25)))
    k.balls(np.stack([.10 + .115 * np.cos(np.linspace(0, 6.28, 15)[:-1]), 1.50 + .03 * np.cos(np.linspace(0, 6.28, 15)[:-1]), .108 * np.sin(np.linspace(0, 6.28, 15)[:-1])], 1), .021, GOLD, 'gold'); o = Kit(); o.join(plinth()); o.join(k, TRS([-.10, .98, 0], 0, 1.05)); return o
def dolphin():
    from sculpt import Clay, bake, polygonize
    c = Clay(); B = spline(np.array([[-.78, .92, 0], [-.55, 1.12, 0], [-.20, 1.28, 0], [.20, 1.20, 0], [.52, .88, 0], [.66, .48, 0], [.62, .18, 0]]), 70); u = np.linspace(0, 1, 70); c.loft(B, np.interp(u, [0, .08, .16, .40, .65, .88, 1], [.032, .055, .13, .215, .17, .075, .05]), fs=.92, k=.05); c.ball([-.52, 1.16, 0], .13, k=.08)
    c.loft([[.02, 1.42, 0], [.13, 1.58, 0], [.24, 1.62, 0]], [.10, .055, .012], fs=.22, k=.05)
    for s in (-1, 1): c.loft([[-.28, 1.10, s * .14], [-.22, .92, s * .34], [-.10, .80, s * .44]], [.075, .055, .012], side=(1, 0, 0), fs=1, fn=.30, k=.04); c.loft([[.62, .20, 0], [.66, .06, s * .16], [.76, .04, s * .32]], [.055, .070, .014], side=(1, 0, 0), fs=1, fn=.28, k=.03)
    P, I = polygonize(bake(c, [-1, -.1, -.6], [1, 1.8, .6], .0135)); k = Kit(); k.add((P, I), 'pearl', paint(P, (.90, .028, 220), (.93, .025, 60), ss(.0, -.6, P[:, 0]) * .4, seed=86)); 
    for s in (-1, 1): k.balls([[-.545, 1.16, s * .118]], .018, (.30, .06, 270))
    f = Kit(); t = np.linspace(0, 1, 50)
    for a in range(7): A = a * .9; S = np.stack([.42 + np.sin(A) * .30 * t * (1 + .3 * np.sin(6 * t)), .05 + .62 * t * (1 - .15 * a % .4), np.cos(A) * .34 * t], 1); p, i = tube(S, .062 * (1 - t) ** .6 + .006, 12); f.add((p, i), 'nacre', (.90, .05, 200))
    o = Kit(); o.join(plinth()); o.join(k, TRS([-.05, 1.10, 0], 0, .95)); o.join(f, TRS([.0, .92, 0], 0, .95)); return o
def shellstatue():
    k = Kit(); k.join(plinth()); P, I, u, v = nautilus(.72, 2.7, 3.0, .60, 300, 48, .006); k.add((P, I), 'nacre', ribc(P, ((.92, .03, 65), (.74, .11, 25)), ss(.35, .8, np.abs(np.sin(u * 44 + np.sin(v * 6.28)))) * ss(.1, .6, u) * .75), M=TRS([0, 1.62, 0], R=rot([0, 0, 1], 18))); P, I = lathe(mold((.24, .96), (.13, 1.0), (.11, 1.06), (.20, 1.14)), 40, sub=16); k.add((P, I), 'gold'); return k
def plinth():
    k = Kit(); pr = mold((.60, -.05), (.60, .10), arc((.57, .11), .03, 0, 90, 4), (.50, .20), (.44, .24), (.44, .72), (.50, .78), arc((.52, .82), .03, -90, 90, 6), (.46, .90), (.44, .98)); P, I = ngon(pr, octa, 128); k.add((P, I), 'pearl', paint(P, (.90, .034, 50), ROSE, ss(.3, 0, np.abs(P[:, 1] - .48)) * .35, seed=87)); q, J, w, v = scallop(.19, 9, .3, .07, 50, 16, 150, .05)
    for a in range(8): k.add((q, J), 'nacre', ribc(q, SH[0], 1 - w), M=mul(TRS(yaw=45 * a), TRS([0, .38, .435]))); k.balls([[0, .37, .475]], .02, GOLD, 'gold', M=TRS(yaw=45 * a))
    return k
def door():
    """透かしの扉一枚：蝶番が x=0、+x へ 1.70、高さ 4.9。金の枠に青海波と扇珊瑚の透かし"""
    k = Kit(); a, b = 1.70, 4.05; x = np.linspace(0, a, 40); top = b + 1.0 * (x / a) ** 1.6; fr = np.concatenate([[[0, .06]], np.stack([x, top], 1), [[a, .06]], [[0, .06]]]); L = [(fr, .035), (np.array([[0, 2.35], [a, 2.35]]), .030), (np.array([[0, 1.15], [a, 1.15]]), .030)]; poly = np.concatenate([[[0, 2.35]], np.stack([x, top], 1), [[a, 2.35]]]); L += fan2d(poly, [(0, 2.4), (a * .5, 2.36)], 3, 700, .030, .5, .070, .009, 2.6, .030); s = .34; W_ = []
    for j in range(0, 14):
        for i in range(0, 7): t = np.linspace(0, np.pi, 26); W_ += [(np.array([(i + .5 * (j % 2)) * s, 1.15 + j * s * .29]) + np.stack([np.cos(t), np.sin(t)], 1) * s * q, .011) for q in (.5, .28)]
    L += clip(W_, np.array([[0, 1.15], [a, 1.15], [a, 2.35], [0, 2.35]])); 
    for i in range(6): L.append((np.array([[a * (i + .5) / 6, .06], [a * (i + .5) / 6, 1.15]]), .013))
    P, I = lace(L, .019, .8, .5); k.add((P, I), 'gold'); q, J, w, v = scallop(.30, 11, .3, .06, 60, 20, 156, .05); [k.add((q, J), 'nacre', ribc(q, SH[0], 1 - w), M=TRS([a / 2, 2.22, z], 0 if z > 0 else 180)) for z in (.035, -.035)]; k.balls([[a - .07, 1.75, .06], [a - .07, 1.75, -.06]], .05); return k
def rough_cut(P, I, y, sgn=1, seed=0):
    """柱を y の辺りでざらりと割る：越えた頂点を割れ口の面へ寄せる"""
    P = P.copy(); c = y + .16 * fbm(P * [1, 0, 1], 5, 3, seed) + .10 * P[:, 0] / .3; d = (P[:, 1] - c) * sgn; m = d > 0; s = np.exp(-d[m] * 26)[:, None]; P[m] = np.c_[P[m][:, :1] * s, (c[m] + sgn * .05 * fbm(P[m] * 9, 1, 3, seed + 2) * (1 - s[:, 0]))[:, None], P[m][:, 2:] * s]; keep = ~((d[I] > .16).all(1)); return P, I[keep]
def broken():
    """折れた束ね柱：上半分は柱頭にぶら下がり、珊瑚が両者を継いで支えている（この区画の小さな物語）"""
    k = Kit(); s = Kit(); s.join(shaft('bundle')); P, I, C, A, S = s.g.arrays(); J = I[S == s.g.m.index('pearl')]
    for y, sg, sd in ((2.35, 1, 3), (3.75, -1, 4)): q, i = rough_cut(P, J, y, sg, sd); u, inv = np.unique(i, return_inverse=True); k.add((q[u], inv.reshape(-1, 3)), 'pearl', mixc(C[u], lch(.86, .05, 40) + 0 * q[u], .15))
    rg = np.random.default_rng(4); br = []
    for a in range(7): t = np.linspace(0, 1, 26); A0 = a * .897; r = .27 + .17 * np.sin(np.pi * t) * (1 + .3 * np.sin(a * 2)); th = A0 + 1.1 * t * (1 if a % 2 else -1) + .2 * np.sin(5 * t + a); br.append((np.stack([np.sin(th) * r, 1.55 + 3.0 * t, np.cos(th) * r], 1), .040 - .012 * np.abs(2 * t - 1) + .004 * np.sin(t * 40), 0))
    tw = []
    for a in range(64): m = br[a % 7][0]; j = rg.integers(3, 23); o = norm(m[j] * [1, 0, 1]); tw += branch(rg, m[j], o + [0, .7, 0], .11, .017, 2, (2, 3), (22, 45), (.7, .9), .75, 9, .2)
    P, I = skin([(p, r * (1 + .12 * np.sin(np.arange(len(r)) * 1.9)), 0) for p, r, _ in br], .0205, .9); k.add((P, I), 'coral', mixc(lch(.76, .085, 195) + 0 * P, lch(.86, .060, 180) + 0 * P, ss(-.3, .5, fbm(P, 3, 3, 5)))); P, I, K = tubes(tw, 8, 6); k.add((P, I), 'coral', mixc(lch(.77, .085, 200) + 0 * P, lch(.93, .035, 160) + 0 * P, ss(.30, .62, np.hypot(P[:, 0], P[:, 2])))); T = np.array([p[-1] for p, r, d in tw if d == 2]); k.balls(T, .021, (.94, .03, 90)); fl = flower(0)
    for t in T[::34]: o = norm(t * [1, 0, 1]); k.join(fl, mul(TRS(t - [0, .10, 0], np.degrees(np.arctan2(o[0], o[2])), .62), TRS()))
    return k
def rubble(i):
    """落ちた破片：0=柱胴の輪切り 1=透かしの折れ枝 2=切石 3=軒の貝"""
    k = Kit(); rg = np.random.default_rng(500 + i)
    if i == 0:
        s = Kit(); s.join(shaft('bundle')); P, I, C, A, S = s.g.arrays(); J = I[S == s.g.m.index('pearl')]; P, J = rough_cut(P, J, 3.4, 1, 8); P, J = rough_cut(P, J, 2.55, -1, 9); u, inv = np.unique(J, return_inverse=True); q = P[u] - [0, 2.95, 0]; k.add((q, inv.reshape(-1, 3)), 'pearl', C[u], M=TRS([0, .25, 0], R=rot([0, 0, 1], 90)))
    elif i == 1: L = fan2d(np.array([[0, 0], [.9, .1], [.8, .7], [.1, .6]]), [(0, 0)], 3, 160, .04, .6, .10, .013, 2.5, .034); P, I = lace(L, .013, 1.2); k.add((P[:, [0, 2, 1]] * [1, 1, -1] + [-.45, .03, .3], I), 'pearl', (.90, .032, 40))
    elif i == 2: P, I = box(.52, .30, .34, .05); P, I = adapt(P, I, .035)[:2]; P, I = displace(P, I, .04 * fbm(P, 4, 3, 2)); k.add((P, I), 'pearl', paint(P, (.88, .035, 60), seed=88), M=TRS([0, -.03, 0], 12))
    else: q, J, w, v = scallop(.30, 11, .30, .06, 74, 20, 156, .05); k.add((q, J), 'pearl', ribc(q, SH[0], (1 - w) * .8), M=TRS([0, .02, -.14], R=rot([1, 0, 0], 72)))
    return k
def harp():
    """忘れられた貝の竪琴"""
    k = Kit(); t = np.linspace(0, 1, 60); a = np.radians(200 - 250 * t); S = np.stack([.30 * np.cos(a) * (1 - .25 * t), .42 + .36 * np.sin(a), 0 * a], 1); p, i = tube(S, .040 - .02 * t, 14); k.add((p, i), 'nacre', (.90, .05, 25)); q, J, w, v = scallop(.36, 11, .4, .06, 70, 20, 120, .04); k.add((q, J), 'nacre', ribc(q, SH[0], 1 - w), M=TRS([-.16, .02, -.03], R=rot([0, 0, 1], -28))); 
    st = []
    for j in range(9): x = -.18 + j * .045; y1 = .42 + .33 * np.sqrt(max(1 - (x / .30) ** 2, .05)); st.append(np.array([[x, .22, .03, .0028], [x + .05, y1, 0, .0028]]))
    k.yarn(st, (.85, .09, 85), 'gold'); k.balls([S[-1]], .035, GOLD, 'gold'); return k
def jar():
    """割れた壺と、こぼれた真珠"""
    k = Kit(); P, I = lathe(mold((0, 0), (.13, 0), (.15, .03), (.24, .16), (.27, .32), (.20, .46), (.13, .52), (.18, .58), (.16, .58), (.11, .52), (.17, .44), (.235, .31), (.21, .16), (0, .04)), 96, sub=70); a = np.arctan2(P[:, 0], P[:, 2]); cut = (np.abs(a - .6) < .55 + .25 * fbm(P, 9, 3, 3)) & (P[:, 1] > .24 + .10 * fbm(P, 7, 3, 1)); J = I[~cut[I].any(1)]; k.add((P, J), 'pearl', paint(P, (.88, .045, 200), (.80, .08, 230), .5 + .5 * np.sin(P[:, 1] * 50), seed=89), M=TRS([0, .20, -.1], R=rot([0, 1, 0], 90) @ rot([1, 0, 0], 82) @ rot([0, 1, 0], -40))); rg = np.random.default_rng(3); X = rg.gamma(2.0, .13, 70); z = rg.normal(0, .05 + .30 * X, 70); q = rg.uniform(.018, .036, 70); k.balls(np.c_[.22 + X, q * .9, z], q, (.93, .03, 30), var=.05); return k
def weed(i):
    """小さな海藻：帯の葉を束ねる（厚みと捻れのある立体）"""
    rg = np.random.default_rng(600 + i); k = Kit(); c = [(.70, .090, 135), (.72, .070, 170), (.74, .085, 112)][i % 3]
    for j in range(11):
        H = rg.uniform(.5, 1.25); a = rg.uniform(0, 6.28); t = np.linspace(0, 1, 26); r = .03 + .10 * rg.random(); tw = rg.uniform(1, 4); w = (.022 + .014 * rg.random()) * np.sin(np.pi * np.clip(t * .93 + .06, 0, 1)) ** .5; S = np.stack([np.sin(a) * r * (1 + 1.5 * t) - .22 * t ** 2 * H + .05 * np.sin(t * 7 + j), H * (t - .06 * t ** 2), np.cos(a) * r * (1 + 1.5 * t) + .10 * t ** 2 * H], 1); P, I = sweep(S, np.stack([np.cos(np.arange(8) * np.pi / 4), .20 * np.sin(np.arange(8) * np.pi / 4)], 1), scale=np.maximum(w, .002), mode='pt', twist=tw * t); k.add((P, I), 'weed', mixc(lch(c[0] - .05, c[1], c[2]) + 0 * P, lch(c[0] + .16, c[1] * .8, c[2] - 18) + 0 * P, P[:, 1] / 1.2))
    return k

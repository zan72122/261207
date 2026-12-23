"""柱：台座・柱身6種・柱頭3種。柱身は y=0..3.72、台座の高さ .92、柱頭 .96 で合計 5.6m。"""
from lib import *
YS, YC = .92, 4.64                              # 柱身の下端・上端
HS = YC - YS
def pedestal(var=0):
    """貝の刳形の台座：方形の踏み石 → 反り → 胴（四面に帆立の浮彫）→ 帽子 → 円い礎盤（玉の輪入り）"""
    k = Kit(.008); base = [MILK, (.90, .036, 45), (.89, .030, 320)][var % 3]; pr = mold((.52, -.12), (.52, .07), arc((.50, .07), .02, 0, 90, 4), (.485, .10), arc((.485, .14), .035, -80, 80, 7), (.455, .185), arc((.455, .235), .045, 260, 180, 6), (.405, .25), (.40, .27), (.40, .52), (.41, .535), arc((.46, .53), .05, 180, 90, 6), (.475, .585), arc((.475, .612), .026, -90, 90, 7), (.44, .645))
    P, I = ngon(pr, quad, 176); k.add((P, I), 'pearl', paint(P, base, ROSE, ss(.22, .18, P[:, 1]) * .3, seed=3))
    q, J, w, v = scallop(.17, 11, .30, .07, 74, 20, 150, .04)                         # 胴の四面の帆立
    for a in range(4): k.add((q, J), 'nacre', mixc(lch(*(.915, .035, 35)) + 0 * q, lch(*(.80, .085, 15)) + 0 * q, 1 - w), M=mul(TRS(yaw=90 * a), TRS([0, .335, .385]))); k.balls([[0, .315, .425]], .024, GOLD, 'gold', M=TRS(yaw=90 * a)); k.balls([[s * .33, y, .398] for s in (-1, 1) for y in (.33, .46)], .013, M=TRS(yaw=90 * a))
    r2 = mold((.40, .645), arc((.375, .69), .045, -90, 90, 9), (.352, .737), arc((.375, .775), .046, 235, 125, 7), (.345, .815), arc((.34, .845), .03, -90, 90, 7), (.318, .878), (.312, .90), (.312, .928), (.16, .934), (0, .934)); P, I = lathe(r2, 112); k.add((P, I), 'pearl', paint(P, MILK, ROSE, ss(.03, 0, np.abs(P[:, 1] - .775)) * .5, seed=5)); k.balls(ring(.352, .775, 34), .0245); return k
def _rings(k, ys, R, base=MILK, n=28):
    """柱身の節：玉入りの帯"""
    for y in ys: P, I = lathe(mold((R - .03, y - .07), arc((R, y - .052), .018, -90, 90, 6), (R - .006, y - .03), (R - .006, y + .03), arc((R, y + .052), .018, -90, 90, 6), (R - .03, y + .07)), 96); k.add((P, I), 'gold'); k.balls(ring(R + .004, y, n), .0235)
def shaft(kind, res=1.0):
    k = Kit(.008); ys = np.linspace(YS, YC, int(270 * res)); n = int(150 * res); u = lambda Y: (Y - YS) / HS; ent = lambda Y: (1.0 - .13 * u(Y) ** 1.7)
    if kind == 'bundle':                         # 束ね柱：太4＋細8
        def f(T, Y):
            r = 0 * T + .19
            for m, d, q, a0 in ((4, .165, .128, 0), (8, .245, .052, np.pi / 8)):
                for i in range(m): D = (T - a0 - i * 2 * np.pi / m + np.pi) % (2 * np.pi) - np.pi; e = q * q - (d * np.sin(D)) ** 2; r = np.maximum(r, np.where((e > 0) & (np.abs(D) < 1.2), d * np.cos(D) + np.sqrt(np.maximum(e, 0)), 0))
            return r * ent(Y)
        P, I = turned(f, ys[::3], int(n * 1.6)); r = np.hypot(P[:, 0], P[:, 2]) / ent(P[:, 1]); k.add((P, I), 'pearl', paint(P, MILK, ROSE, ss(.265, .205, r) * .75, seed=11)); _rings(k, (YS + 1.18, YS + 2.42), .305)
    elif kind == 'conch':                        # 巻き貝：6条のねじれ溝と谷を伝う玉
        tw = 1.55; f = lambda T, Y: .30 * ent(Y) * (1 + .20 * (np.abs(np.cos(3 * T)) ** .75 - .62)) * (1 + .010 * np.sin(Y * 64)); P, I = turned(f, ys, n, tw); r = np.hypot(P[:, 0], P[:, 2]) / ent(P[:, 1]); k.add((P, I), 'pearl', paint(P, (.905, .034, 34), (.80, .075, 12), ss(.315, .265, r) * .85, seed=12))
        for j in range(0, 6, 2): y = np.arange(YS + .06, YC - .05, .062); a = np.pi / 6 + j * np.pi / 3 + tw * y; q = .278 * ent(y); k.balls(np.stack([np.sin(a) * q, y, np.cos(a) * q], 1), .0245)
    elif kind == 'vine':                         # 珊瑚の唐草：滑らかな柱身に育てたつる
        f = lambda T, Y: .285 * ent(Y) * (1 + .012 * np.cos(16 * T)); P, I = turned(f, ys[::3], n); k.add((P, I), 'pearl', paint(P, (.915, .024, 82), AQUA, .25 + .5 * fbm(P, 1.3, 3, 4), seed=13)); R = .285; W = 2 * np.pi * R; rg = np.random.default_rng(5)
        root = np.concatenate([np.stack([j * W / 2 + y * .62 + .09 * np.sin(y * 5 + j), YS + y, 0 * y], 1) for j in range(2) for y in [np.arange(0, HS - .1, .035)]]); par0 = np.concatenate([np.r_[-1, np.arange(len(root) // 2 - 1) + j * (len(root) // 2)] for j in range(2)]); A = np.stack([rg.uniform(0, W * 1.9, 900), rg.uniform(YS + .1, YC - .08, 900), 0 * np.arange(900)], 1)
        X, par = colonize(A, root, di=.24, dk=.055, step=.026, seed=3, bias=(.3, .5, 0)); par[:len(par0)] = par0; Rr = np.minimum(pipes(X, par, .0055, 2.5), .034); Rr[:len(par0)] = np.maximum(Rr[:len(par0)], .021); V = lambda Q, q: np.stack([np.sin(Q[:, 0] / R) * (R * ent(Q[:, 1]) + q * .45), Q[:, 1], np.cos(Q[:, 0] / R) * (R * ent(Q[:, 1]) + q * .45)], 1); br = [(V(p, r), r, d) for p, r, d in chains(X, par, Rr) if len(p) > 2]
        p, i, _ = tubes(br, 8); k.add((p, i), 'coral', paint(p, (.80, .115, 22), (.86, .09, 45), .5 + fbm(p, 2.2, 3, 9), seed=2)); tip = [(q[-1], r[-1]) for q, r, _ in br]; T = np.array([t for t, _ in tip]); o = norm(T * [1, 0, 1]); m = rg.random(len(T)); k.balls((T + o * .012)[m < .45], .017); q, J, w, v = scallop(.062, 7, .4, .09, 22, 9, 140, .05)
        for t, d in zip(T[m > .55], o[m > .55]): a = rg.uniform(-60, 60); z = np.degrees(np.arctan2(d[0], d[2])); k.add((q, J), 'nacre', mixc(lch(.90, .05, 160) + 0 * q, lch(.78, .085, 175) + 0 * q, 1 - w), M=mul(TRS(t + d * .004, yaw=z), TRS(R=rot([0, 0, 1], a) @ rot([1, 0, 0], 18))))
    elif kind == 'scale':                        # 縦溝（下は葦、中は貝鱗の帯、上は溝）
        def f(T, Y):
            t = u(Y); fl = np.abs(np.cos(10 * T)); a = ss(.30, .32, t); b = ss(.52, .54, t); reed = 1 + .035 * (fl ** .5 - .5); flu = 1 - .075 * (1 - fl) ** .6 * ss(.54, .58, t) * ss(.985, .95, t); q = 12 * T / (2 * np.pi) * 1.0; row = (Y - YS) / .105; j = np.floor(row); g = (q + .5 * (j % 2)) % 1 - .5; h = row - j; s = ss(1.05, .80, np.sqrt((g * 1.75) ** 2 + (h * .95) ** 2)); g2 = (q + .5 * ((j + 1) % 2)) % 1 - .5; s2 = ss(1.05, .8, np.sqrt((g2 * 1.75) ** 2 + ((h - 1) * .95) ** 2)); sc = 1 + .055 * np.maximum(s * (1 - .55 * h), s2 * .0) ; return .295 * ent(Y) * np.where(t < .31, reed, np.where(t < .53, sc, flu))
        P, I = turned(f, ys, n); r = np.hypot(P[:, 0], P[:, 2]) / ent(P[:, 1]); t = u(P[:, 1]); k.add((P, I), 'pearl', paint(P, (.905, .024, 190), (.80, .060, 235), np.where((t > .31) & (t < .53), ss(.312, .294, r), ss(.294, .274, r)) * .8, seed=14)); _rings(k, (YS + HS * .31, YS + HS * .53), .302, n=30)
    elif kind == 'net':                          # 菱格子の浮彫、交点に玉
        nn, tw = 5, 1.75
        def f(T, Y): a = np.abs(np.sin(nn / 2 * (T + tw * Y))); b = np.abs(np.sin(nn / 2 * (T - tw * Y))); return .272 * ent(Y) * (1 + .095 * np.maximum(ss(.20, .04, a), ss(.20, .04, b)) + .055 * ss(.75, 1.1, np.minimum(a, b)))
        P, I = turned(f, ys, int(n * 1.25)); r = np.hypot(P[:, 0], P[:, 2]) / ent(P[:, 1]); k.add((P, I), 'pearl', paint(P, (.905, .030, 55), (.81, .065, 335), ss(.29, .272, r) * .65, seed=15)); Q = []
        for m in range(-40, 60):
            for l in range(nn): y = np.pi * m / nn / tw; a = 2 * np.pi * l / nn + np.pi * m / nn; Q.append((a, y))
        Q = np.array(Q); Q = Q[(Q[:, 1] > YS + .06) & (Q[:, 1] < YC - .05)]; q = .272 * ent(Q[:, 1]) * 1.09; k.balls(np.stack([np.sin(Q[:, 0]) * q, Q[:, 1], np.cos(Q[:, 0]) * q], 1), .030)
    else:                                        # 三つ編みの透き柱：3本の捻れ棒と、中を通る真珠の連なり
        y = np.linspace(YS + .10, YC - .08, int(260 * res)); w = np.sin(np.pi * np.clip(u(y), 0, 1)) ** .35
        for j in range(3): a = j * 2 * np.pi / 3 + 2.35 * y; q = (.172 * w + .035); p, i = tube(np.stack([np.sin(a) * q, y, np.cos(a) * q], 1), .098 - .012 * u(y), 28); k.add((p, i), 'pearl', paint(p, [MILK, (.895, .038, 28), (.895, .032, 320)][j], None, seed=16 + j))
        k.balls(np.stack([0 * y[::9], y[::9], 0 * y[::9]], 1), .040, (.93, .03, 340)); P, I = lathe(mold((.30, YS), (.30, YS + .05), arc((.27, YS + .08), .035, -60, 90, 6), (.10, YS + .16)), 80); k.add((P, I), 'pearl', MILK); P, I = lathe(mold((.10, YC - .16), arc((.24, YC - .07), .035, -90, 60, 6), (.262, YC)), 80); k.add((P, I), 'pearl', MILK)
    return k
def capital(var=0):
    """柱頭：玉縁 → 二段の帆立の葉 → 四隅に巻き貝 → 反りのある冠板"""
    k = Kit(.008); y0 = YC; col = [((.918, .022, 70), (.82, .058, 32)), ((.914, .028, 45), (.81, .062, 12)), ((.912, .020, 170), (.80, .050, 222))][var % 3]; P, I = lathe(mold((.0, y0 - .045), (.28, y0 - .045), arc((.278, y0 - .012), .033, -90, 90, 8), (.262, y0 + .025), arc((.275, y0 + .045), .022, -90, 90, 8), (.262, y0 + .07), (.268, y0 + .20), (.29, y0 + .45), (.345, y0 + .66), (.40, y0 + .74), (.40, y0 + .78)), 72); k.add((P, I), 'pearl', paint(P, col[0], col[1], .45, seed=21)); k.balls(ring(.268, y0 + .088, 30), .0215)
    n1, n2 = (8, 8) if var != 1 else (10, 10)
    for m, hh, w, cu, yy, a0 in ((n1, .36, .118 * 8 / n1, .105, .10, 0), (n2, .60, .128 * 8 / n2, .135, .11, 180 / n2)):
        q, J, d, v = leaf(w, hh, cu, 7, .272 + (.012 if hh < .5 else 0), .07); c = paint(q, col[0], col[1], d * .8 * (1 - .4 * v), seed=22)
        for a in range(m): k.add((q, J), 'pearl', c, M=TRS([0, y0 + yy, 0], a0 + a * 360 / m))
        k.balls(np.stack([np.sin(np.radians(a0 + np.arange(m) * 360 / m)) * (.272 + .07 + cu + .012), 0 * np.arange(m) + y0 + yy + hh * .725, np.cos(np.radians(a0 + np.arange(m) * 360 / m)) * (.272 + .07 + cu + .012)], 1), .020)
    q, J, u, v = nautilus(.165, 2.2, 2.9, .62, 72, 14, .01); mo = q[-14:].mean(0); q = np.concatenate([q, [mo]]); J = np.concatenate([J, np.stack([np.arange(14) + 71 * 14, (np.arange(14) + 1) % 14 + 71 * 14, np.full(14, 1008)], 1)]); u = np.r_[u, 1.]
    for a in range(4):
        M = mul(TRS([0, y0 + .665, 0], 45 + 90 * a), TRS([0, 0, .47], R=rot([0, 1, 0], -90) @ rot([0, 0, 1], -30))); k.add((q, J), 'nacre', mixc(lch(.90, .045, 45) + 0 * q, lch(.80, .09, 10) + 0 * q, u ** 2), M=M)
    con = lambda T: quad(T, 22) * (1 - .11 * np.cos(2 * ((T + np.pi / 4) % (np.pi / 2) - np.pi / 4)) ** 3); pr = mold((.40, y0 + .775), arc((.46, y0 + .80), .02, 180, 90, 4), (.475, y0 + .83), arc((.475, y0 + .855), .024, -90, 90, 7), (.462, y0 + .885), (.50, y0 + .90), (.50, y0 + .945), arc((.49, y0 + .95), .01, 0, 90, 3)); P, I = ngon(pr, con, 176); k.add((P, I), 'pearl', paint(P, MILK, col[1], ss(.02, 0, np.abs(P[:, 1] - y0 - .885)) * .5, seed=23))
    s, J, w, v = scallop(.13, 9, .35, .09, 50, 14, 150, .05)
    for a in range(4): k.add((s, J), 'nacre', mixc(lch(.92, .03, 60) + 0 * s, lch(.82, .08, 20) + 0 * s, 1 - w), M=mul(TRS(yaw=90 * a), TRS([0, y0 + .775, .435]))); k.balls([[0, y0 + .775, .465]], .02, GOLD, 'gold', M=TRS(yaw=90 * a))
    return k
KINDS = ['bundle', 'conch', 'vine', 'scale', 'net', 'braid']

"""アーチと上部：透かしのアーチ6種・軒・胸壁・小尖塔・交差ヴォールト・屋根・丸屋根の楼。局所座標は x=柱間に沿う(±2.25)、y=0 が柱の頂(5.6m)、z=厚み。"""
from lib import *
W, TOP = 3.62, 2.92                             # 開口の幅、軒の下端
def bez(P, n): t = np.linspace(0, 1, n)[:, None]; P = np.asarray(P, float); return (1 - t) ** 3 * P[0] + 3 * (1 - t) ** 2 * t * P[1] + 3 * (1 - t) * t * t * P[2] + t ** 3 * P[3]
def curve(kind, w=W, h=RISE, n=61):
    """開口の線 (2n-1,2)：左足元→頂→右足元"""
    a = w / 2
    if kind == 'ogee': L = bez([(-a, 0), (-a, .74 * h), (-.10 * w, .66 * h), (0, h)], n)
    elif kind == 'point': L = bez([(-a, 0), (-a * .98, .55 * h), (-.55 * a, .88 * h), (0, h)], n)
    elif kind == 'round': t = np.linspace(0, np.pi / 2, n); L = np.stack([-np.cos(t) * a, np.sin(t) * h * .94], 1)
    else:                                        # 三つ葉の貝形：脇の弧 → 節 → 頂の弧
        k = n // 2; A = bez([(-a, 0), (-a * 1.02, .52 * h), (-a * .74, .72 * h), (-a * .52, .60 * h)], k + 1); B = bez([(-a * .52, .60 * h), (-a * .60, .86 * h), (-a * .24, .98 * h), (0, h)], n - k); L = np.concatenate([A[:-1], B])
    return np.concatenate([L, L[-2::-1] * [-1, 1]])
def offs(C, d): """平面の線を外側（左手）へ d だけずらす"""; T = np.gradient(C, axis=0); N = np.stack([-T[:, 1], T[:, 0]], 1); return C + N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9) * np.broadcast_to(d, (len(C),))[:, None]
ARCHI = lambda t=.24: mold((-.30, t - .05), (-.30, t), arc((-.255, t), .045, 180, 0, 8), (-.205, t - .02), arc((-.125, t + .025), .085, 200, 340, 9), (-.035, t - .02), arc((-.012, t - .045), .042, 140, -70, 9), (0.0, t - .12)); 
def archivolt(k, C, cols, t=.24):
    f = ARCHI(t); prof = np.concatenate([f, f[::-1] * [1, -1]]); P3 = np.c_[C, 0 * C[:, 0]]; P3 = np.concatenate([[P3[0] - [0, .05, 0]], P3, [P3[-1] - [0, .05, 0]]]); P, I = sweep(P3, prof, up=(0, 0, 1)); s = np.tile(prof[:, 0], len(P3)); s = np.r_[s, 0, 0]; k.add((P, I), 'pearl', paint(P, cols[0], cols[1], ss(.055, 0, np.abs(s + .125)) * .8, seed=31))
    M = offs(C, .125); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(M, axis=0), axis=1))]; n = int(d[-1] / .088); q = (np.arange(n) + .5) * d[-1] / n; X = np.stack([np.interp(q, d, M[:, j]) for j in (0, 1)], 1); k.balls(np.concatenate([np.c_[X, 0 * q + z] for z in (t + .0, -t)]), .030)
def keystone(k, h, t, R=.40):
    q, J, w, v = scallop(R, 13, .42, .06, 110, 34, 156, .04); Q = q.copy(); c = mixc(lch(*(.915, .035, 45)) + 0 * q, lch(*(.80, .09, 12)) + 0 * q, (1 - w) * (.4 + .6 * v))
    for s in (1, -1): M = mul(TRS([0, h - .20, s * (t + .02)], 0 if s > 0 else 180), TRS(R=rot([1, 0, 0], 10))); k.add((q, J), 'nacre', c, M=M); k.balls([[0, h - .215, s * (t + .11)]], .052, (.94, .02, 60)); g = np.linspace(-1.9, 1.9, 9); k.balls(np.stack([np.sin(g) * .085, h - .215 - np.cos(g) * .085 * .7 - .0, 0 * g + s * (t + .08)], 1), .017, GOLD, 'gold')
def cusps(C, sc, lobes, dep):
    """透かしの下縁：開口の線を縮めた弧の上に、上へ膨らむ小弧を連ねる。戻り値 (線, 節の点)"""
    B = C * np.array([1.0, sc]); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(B, axis=0), axis=1))]; X = np.stack([np.interp(np.linspace(0, d[-1], 24 * lobes + 1), d, B[:, j]) for j in (0, 1)], 1); t = np.linspace(0, lobes, len(X)); return offs(X, dep * np.abs(np.sin(np.pi * t)) ** .72), X[24:-1:24]
def fill(kind, poly, C, low, seed):
    """透かしの模様（平面の線）"""
    rg = np.random.default_rng(seed); L = []; lo, hi = poly.min(0), poly.max(0); h = C[:, 1].max(); n = len(C)
    if kind == 'coral': r = [C[int(n * f)] for f in (.10, .24, .38, .5, .62, .76, .90)]; L = fan2d(poly, r, seed, 1100, .030, .45, .056, .0120, 2.7, .034)
    elif kind == 'shell':                        # 頂の要から下りる扇の肋と、貝の成長線
        o = np.array([0, h * .30]); 
        for a in np.linspace(-1.75, 1.75, 23): L.append((np.stack([o + np.array([np.sin(a), np.cos(a)]) * r for r in np.linspace(.1, 3, 90)]), .0165))
        for r in np.arange(.55, 2.6, .235): a = np.linspace(-1.9, 1.9, 23 * 8 - 7); L.append((o + np.stack([np.sin(a), np.cos(a)], 1) * (r + .055 * np.abs(np.sin((a + 1.75) / 3.5 * 22 * np.pi)))[:, None], .0135))
        L = clip(L, poly)
    elif kind == 'flower':                       # 花形の飾り格子
        s = .40
        for i in range(-7, 8):
            for j in range(-1, 9):
                c = np.array([(i + .5 * (j % 2)) * s, j * s * .866]); a = np.linspace(0, 2 * np.pi, 73); L.append((c + np.stack([np.cos(a), np.sin(a)], 1) * (.128 + .038 * np.cos(6 * a))[:, None], .0135)); L += [(np.stack([c, c + np.array([np.cos(b), np.sin(b)]) * s]), .0125) for b in (0, np.pi / 3, 2 * np.pi / 3)]
        L = clip(L, poly)
    elif kind == 'wave':                         # 青海波
        s = .46
        for j in range(-1, 14):
            for i in range(-6, 7):
                c = np.array([(i + .5 * (j % 2)) * s, j * s * .29]); a = np.linspace(0, np.pi, 40); L += [(c + np.stack([np.cos(a), np.sin(a)], 1) * s * q, r) for q, r in ((.5, .0165), (.30, .0125))]
        L = clip(L, poly)
    return L
SPAN = 2.25
def tympanum(k, C, kind, lo_sc, lobes, dep, cols, seed, h=.0215):
    low, cu = cusps(C, lo_sc, lobes, dep); poly = np.concatenate([offs(C, .02), low[::-1]]); L = fill(kind, poly, C, low, seed); F = [(low[::2], .036), (offs(low, .075)[1:-1:2], .014)]; P, I = lace(L + F, h, 1.15, .7); v = P[:, 1]; k.add((P, I), 'pearl', paint(P, cols[0], cols[1], ss(.045, .0, np.abs(P[:, 2])) * .55, seed=33)); c = np.c_[cu, 0 * cu[:, 0]]; k.balls(c - [0, .035, 0], .050); k.balls(c - [0, .11, 0], .028, GOLD, 'gold'); k.balls(c - [0, .165, 0], .034, (.92, .035, 340)); k.balls(c - [0, .215, 0], .019)
def spandrel(k, C, kind, cols, seed):
    """アーチの肩：0=帆立の浮彫（石の壁） 1=扇珊瑚の透かし"""
    E = offs(C, .27); n = 91; xs = np.linspace(-SPAN, SPAN, 2 * n - 1); ye = 0 * xs
    for (x0, y0), (x1, y1) in zip(E[:-1], E[1:]):    # 開口の外縁の一番高い所
        i = (xs - x0) * (xs - x1) <= 0; ye[i] = np.maximum(ye[i], np.maximum(y0, y1) if abs(x1 - x0) < 1e-6 else y0 + (y1 - y0) * (xs[i] - x0) / (x1 - x0))
    ye = np.minimum(np.maximum(ye, 0), TOP - .02); v = np.linspace(0, 1, 50); X, V = np.meshgrid(xs, v, indexing='ij'); Y = ye[:, None] + (TOP + .02 - ye[:, None]) * V
    if kind == 0:
        de = np.minimum.reduce([(Y - ye[:, None]) * .8, TOP - Y, SPAN - np.abs(X)]); pan = ss(.05, .085, de) * ss(.10, .16, TOP - ye[:, None]); cx = np.sign(X) * SPAN; r = np.hypot(X - cx, Y - .12); a = np.arctan2(np.abs(X - cx), Y - .12); fl = np.abs(np.cos(a * 9)); R = 1.92 * (1 + .025 * fl); sh = ss(R, R - .035, r) * pan; z = .165 - .045 * pan + sh * (.0 + .085 * fl ** .8 * ss(0, .7, r) + .03 * np.sin(np.pi * np.clip(r / R, 0, 1))); z2 = z
        t = np.clip(pan * .38 - sh * .33 + sh * (1 - fl) * .75, 0, 1)
        for s in (1, -1): P = np.stack([X, Y, s * z], -1).reshape(-1, 3); I = tri_grid(len(xs), 50); k.add((P, I if s > 0 else I[:, ::-1]), 'pearl', paint(P, cols[0], cols[1], t.ravel(), seed=35))
        q = np.array([((i + .5 * (j % 2)) * .235, 2.12 + j * .135) for i in range(-7, 8) for j in range(-5, 6)]); i = np.clip(((q[:, 0] + SPAN) / (2 * SPAN) * (len(xs) - 1)).round().astype(int), 0, len(xs) - 1); ok = (q[:, 1] > ye[i] + .15) & (q[:, 1] < TOP - .13) & (np.hypot(np.abs(np.abs(q[:, 0]) - SPAN), q[:, 1] - .12) > 2.03); q = q[ok]
        if len(q): k.balls(np.concatenate([np.c_[q, 0 * q[:, 0] + s * .118] for s in (1, -1)]), .021, GOLD, 'gold')
    else:
        for s in (-1, 1):
            i = np.flatnonzero((np.sign(xs) == s) & (np.abs(xs) > .02)); i = i if s < 0 else i[::-1]; q = i[np.linspace(0, len(i) - 1, 40).astype(int)]; b = np.c_[xs[q], ye[q]]; poly = np.concatenate([b, [[s * .05, TOP]], [[s * SPAN, TOP]]]); g = [(s * SPAN, .10), (s * (SPAN - .22), .28), (s * SPAN, .9), (s * SPAN, 1.8)]; L = fan2d(poly, g, seed + s, 640, .036, .6, .075, .0135, 2.5, .042); L += [(np.array([[s * SPAN, 0], [s * SPAN, TOP]]), .05), (np.array([[s * .05, TOP - .03], [s * SPAN, TOP - .03]]), .04)]; P, I = lace(L, .0205, 1.3, .7); k.add((P, I), 'pearl', paint(P, cols[0], cols[1], ss(.05, 0, np.abs(P[:, 2])) * .5, seed=36))
SCH = [((.920, .022, 78), (.82, .058, 35)), ((.914, .028, 48), (.81, .064, 14)), ((.912, .020, 185), (.81, .050, 225)), ((.910, .022, 320), (.80, .055, 330))]
#        開口   透かし    下縁(縮み,弧数,深さ) 肩  配色
ARCHES = [('ogee', 'coral', (.60, 7, .16), 0, 0), ('shell', 'shell', (.56, 5, .20), 1, 1), ('point', 'flower', (.62, 9, .13), 0, 0), ('ogee', 'wave', (.58, 7, .16), 1, 0), ('shell', 'coral', (.62, 7, .15), 0, 1), ('point', 'coral', (.55, 5, .20), 1, 2)]
def arch_part(i, bare=False):
    """i 番のアーチ一式。bare=透かし無し（扉や像の柱間）"""
    o, f, (a, l, d), sp, c = ARCHES[i]; k = Kit(.008); C = curve(o); cols = SCH[c]; archivolt(k, C, cols); keystone(k, RISE, .24)
    if o == 'shell':                             # 三つ葉の節には貝と真珠の止め飾り
        q, J, w, v = scallop(.21, 9, .40, .08, 54, 18, 156, .05); j = np.argmin(np.hypot(C[:, 0] + W * .26, C[:, 1] - .60 * RISE))
        for s in (1, -1):
            for x in (-1, 1): M = mul(TRS([x * (W * .26 + .10), .60 * RISE - .02, s * .255], 0 if s > 0 else 180), TRS(R=rot([0, 0, 1], x * s * 38))); k.add((q, J), 'nacre', mixc(lch(.92, .035, 40) + 0 * q, lch(.80, .09, 12) + 0 * q, 1 - w), M=M); k.balls([[x * (W * .26 + .10), .60 * RISE - .03, s * .30]], .045)
    if not bare: tympanum(k, C, f, a, l, d, cols, 40 + i)
    spandrel(k, C, sp, cols, 60 + i); return k
def straight(prof, x0=-SPAN, x1=SPAN): return sweep(np.array([[x0, 0, 0], [x1, 0, 0]]), prof, up=(0, 1, 0))
def cornice():
    """軒：玉縁→小壁に帆立の列→歯飾りの真珠→張り出す蛇腹。z 方向は両面同じ"""
    k = Kit(.008); f = mold((.20, TOP), arc((.21, TOP + .035), .035, -90, 90, 6), (.19, TOP + .085), (.19, TOP + .30), arc((.23, TOP + .345), .045, 180, 90, 6), (.27, TOP + .40), arc((.36, TOP + .40), .09, 180, 100, 7), (.385, TOP + .50), arc((.385, TOP + .53), .03, -90, 90, 7), (.33, TOP + .585)); prof = np.concatenate([f, f[::-1] * [-1, 1]]); P, I = straight(prof[::-1]); k.add((P, I), 'pearl', paint(P, MILK, ROSE, ss(.1, 0, np.abs(P[:, 1] - TOP - .19)) * .5, seed=41))
    q, J, w, v = scallop(.155, 9, .30, .08, 46, 12, 150, .05); c = mixc(lch(.92, .032, 50) + 0 * q, lch(.80, .09, 12) + 0 * q, 1 - w); n = 16; x = (np.arange(n) + .5) * 2 * SPAN / n - SPAN
    for i, a in enumerate(x):
        for s in (1, -1): k.add((q if i % 2 == 0 else q * [1, -1, 1], J if i % 2 == 0 else J[:, ::-1]), 'nacre', c, M=mul(TRS(yaw=0 if s > 0 else 180), TRS([a, TOP + (.115 if i % 2 == 0 else .275), .185])))
    n = 38; x = (np.arange(n) + .5) * 2 * SPAN / n - SPAN; k.balls(np.concatenate([np.stack([x, 0 * x + TOP + .405, 0 * x + s * .305], 1) for s in (1, -1)]), .036); return k
CT = TOP + .585                                  # 軒の天端
def parapet(var=0):
    """胸壁：低い台 → 帆立の狭間（大小交互）と真珠"""
    k = Kit(.008); P, I = straight(mold((-.13, CT - .02), (.13, CT - .02), (.13, CT + .12), arc((.13, CT + .145), .025, -90, 90, 5), (-.13, CT + .17), arc((-.13, CT + .145), .025, 90, 270, 5))[::-1]); k.add((P, I), 'pearl', paint(P, MILK, None, seed=42)); n = [7, 9, 5][var % 3]; x = (np.arange(n) + .5) * 2 * SPAN / n - SPAN; R = 2 * SPAN / n * .60
    q, J, w, v = scallop(R, 11, .26, .055, 74, 20, 156, .05); c = mixc(lch(*[(.91, .035, 40), (.905, .028, 70), (.90, .035, 330)][var % 3]) + 0 * q, lch(.80, .085, 10) + 0 * q, (1 - w) * .9)
    for i, a in enumerate(x):
        for s in (1, -1): k.add((q, J), 'pearl', c, M=mul(TRS([a, CT + .13, 0], 0 if s > 0 else 180), TRS([0, 0, .0])))
        k.balls([[a, CT + .19, z] for z in (.155, -.155)], .03, GOLD, 'gold')
    b = np.r_[x - SPAN / n]; k.balls(np.stack([b, 0 * b + CT + .235, 0 * b], 1), .070); k.balls(np.stack([b, 0 * b + CT + .345, 0 * b], 1), .040, (.92, .04, 30)); return k
def pinnacle(var=0):
    """柱の真上の小尖塔。y=0 が軒の天端。0=巻き貝 1=葱花の小堂 2=真珠を抱く貝 3=高い巻き貝の槍"""
    k = Kit(.008); P, I = ngon(mold((.34, -.45), (.34, .02), (.36, .04), arc((.36, .075), .035, -90, 90, 6), (.31, .13), (.29, .16), (.29, .48), arc((.33, .52), .04, 180, 90, 5), (.36, .57), arc((.36, .60), .03, -90, 90, 6), (.27, .65)), quad, 96); k.add((P, I), 'pearl', paint(P, MILK, ROSE, ss(.18, 0, np.abs(P[:, 1] - .32)) * .3, seed=43)); q, J, w, v = scallop(.20, 9, .3, .08, 50, 14, 150, .05); c = mixc(lch(.92, .035, 40) + 0 * q, lch(.80, .09, 15) + 0 * q, 1 - w)
    for a in range(4): k.add((q, J), 'nacre', c, M=mul(TRS(yaw=90 * a), TRS([0, .20, .285])))
    y0 = -CT + .0; y1 = -.42                     # 柱頭から軒へ続く壁付きの束ね柱（左右の壁の継ぎ目を受ける）
    P, I = lathe(mold((.0, y0 - .01), (.40, y0), (.40, y0 + .07), arc((.37, y0 + .11), .04, -80, 90, 6), (.30, y0 + .17), (.27, y0 + .24), (.255, y1 - .5), (.27, y1 - .42), arc((.27, y1 - .36), .04, -90, 90, 6), (.27, y1 - .30), (.33, y1 - .06), (.36, y1)), 96, mod=lambda T, K: 1 + .05 * (np.abs(np.cos(4 * T)) ** .6 - .4) * ss(.18, .26, K) * ss(.86, .78, K)); k.add((P, I), 'pearl', paint(P, (.915, .022, 70), (.82, .055, 30), (1 - np.abs(np.cos(4 * np.arctan2(P[:, 0], P[:, 2])))) * .5, seed=48)); k.balls(ring(.285, y1 - .36, 24), .026); k.add((q * 1.25, J), 'nacre', c, M=mul(TRS(yaw=0), TRS([0, y0 + .95, .245]))); k.add((q * 1.25, J), 'nacre', c, M=mul(TRS(yaw=90), TRS([0, y0 + .95, .245]))); k.add((q * 1.25, J), 'nacre', c, M=mul(TRS(yaw=270), TRS([0, y0 + .95, .245]))); k.balls([xf([[0, y0 + .97, .30]], TRS(yaw=a))[0] for a in (0, 90, 270)], .034, GOLD, 'gold')
    if var in (0, 3):
        H = 1.75 if var == 0 else 2.7; P, I, u, v = spire(H, .30 if var == 0 else .27, 8 if var == 0 else 12, .9, 0, 0, 22); k.add((P + [0, .60, 0], I), 'pearl', paint(P, (.905, .040, 30), (.80, .085, 350), ss(.25, .5, np.abs(v - .5)) * .8, seed=44)); t = .60 + H * (1 - .5 / (8 if var == 0 else 12)); k.balls([[0, t + .02, 0]], .06, GOLD, 'gold'); k.balls([[0, t + .14, 0]], .075)
    elif var == 1:
        for a in range(6): t = np.radians(60 * a); p, i = tube(np.array([[np.sin(t) * .20, .62, np.cos(t) * .20], [np.sin(t) * .20, 1.18, np.cos(t) * .20]]), .028, 12); k.add((p, i), 'pearl', MILK)
        k.balls([[0, .84, 0]], .13, (.94, .03, 330)); P, I = lathe(mold((.0, 1.16), (.25, 1.16), arc((.26, 1.20), .04, -90, 90, 7), (.2, 1.25), (0, 1.25)), 60); k.add((P, I), 'gold'); P, I, v, r = onion(.225, .78, 12, .07, 96, 44); k.add((P + [0, 1.24, 0], I), 'pearl', paint(P, (.89, .050, 20), (.80, .09, 5), 1 - r, seed=45)); k.balls([[0, 2.04, 0]], .045, GOLD, 'gold'); k.balls([[0, 2.12, 0]], .055)
    else:
        P, I = lathe(mold((.20, .62), (.10, .72), (.09, .80), (.15, .90), (.24, 1.02), (.26, 1.10), (.22, 1.13), (.12, 1.08), (0, 1.06)), 64, sub=40); k.add((P, I), 'pearl', paint(P, (.90, .04, 40), seed=46)); k.balls([[0, 1.28, 0]], .21, (.945, .022, 70)); q, J, w, v = scallop(.42, 11, .55, .07, 70, 22, 150, .05); k.add((q, J), 'nacre', mixc(lch(.92, .035, 50) + 0 * q, lch(.80, .09, 15) + 0 * q, 1 - w), M=mul(TRS([0, .98, -.20]), TRS(R=rot([1, 0, 0], -4) @ rot([0, 1, 0], 180)))); 
    return k
# ---- 天井。局所座標：x=廊下の横(±2.4)、z=廊下の奥行(±2.25)、y=0 が柱の頂
def vault_y(x, z, h=RISE + .02): f = lambda t: h * np.sqrt(np.clip(1 - np.abs(t) ** 2.0, 0, 1)) * .80 + h * .20 * (1 - np.abs(t)); return np.maximum(f(x / HW), f(z / SPAN))
def ribs(k, cols=SCH[0], cross=True, trans=True):
    f = mold((-.07, -.11), (-.02, -.12), arc((.055, 0), .062, -100, 100, 9), (-.02, .12), (-.07, .11)); t = np.linspace(-1, 1, 81); L = []
    if trans: L.append((np.stack([t * HW, vault_y(t * HW, 0 * t + SPAN), 0 * t - SPAN], 1), 1.45))
    if cross: L += [(np.stack([t * HW, vault_y(t * HW, t * SPAN), s * t * SPAN], 1), 1.0) for s in (1, -1)]
    for q, s in L:
        q = spline(q, 90); T, S, U = frames(q, (0, 1, 0)); P, I = sweep(q, f[:, ::-1] * s * [1, -1]); k.add((P, I), 'pearl', paint(P, cols[0], None, seed=51)); m = q[3:-3:3]; 
        k.balls(m - [0, .062 * s + .055 * s * 0, 0] - U[3:-3:3] * .055 * s, .022 * s)
def web(k, cols=SCH[1]):
    """肋の間の貝殻の曲面：四隅の柱頭から放射する襞（扇ヴォールト）"""
    n = 97; u = np.linspace(-1, 1, n); X, Z = np.meshgrid(u * HW, u * SPAN, indexing='ij'); Y = vault_y(X, Z); ax, az = HW - np.abs(X), SPAN - np.abs(Z); a = np.arctan2(ax, az); r = np.hypot(ax, az); fl = np.abs(np.sin(a * 14)); R = 2.05; e = ss(R + .06 * fl + .03, R + .06 * fl, r); y = Y + .05 - .055 * (fl ** .8) * e * ss(.15, .7, r) - .015 * e; G = np.stack([X, y, Z], -1); P, I = thick(G, .05); k.add((P, I), 'nacre', paint(P, cols[0], cols[1], np.tile(((1 - fl) * e * .75).ravel(), 2), seed=52))
def boss(k):
    P, I = lathe(mold((.02, RISE - .34), (.10, RISE - .30), (.16, RISE - .22), (.30, RISE - .14), (.32, RISE - .08), (.25, RISE - .0), (0, RISE)), 72, mod=lambda T, V: 1 + .10 * np.abs(np.cos(6 * T)), sub=40); k.add((P, I), 'nacre', paint(P, (.91, .04, 30), seed=53)); k.balls(ring(.28, RISE - .13, 12), .03, GOLD, 'gold'); k.balls([[0, RISE - .40, 0]], .085)
def vault(full=True, cols=0):
    k = Kit(.008); ribs(k, SCH[cols])
    if full: web(k, SCH[(cols + 1) % 4])
    boss(k); return k
def skeleton():
    """骨組みだけの天井：肋の間に扇珊瑚の細い枝を渡す（床へ影の模様を落とす）"""
    k = Kit(.008); ribs(k, SCH[0]); boss(k); rg = np.random.default_rng(8); poly = np.array([[-HW, -SPAN], [HW, -SPAN], [HW, SPAN], [-HW, SPAN]]) * .99; r = [(s * HW * .93, t * SPAN * .93) for s in (-1, 1) for t in (-1, 1)] ; L = fan2d(poly, r, 5, 520, .06, .9, .19, .017, 2.3, .05); br = [(np.c_[q[:, 0], vault_y(q[:, 0], q[:, 1]) + .02, q[:, 1]], rr, 0) for q, rr in L]; P, I, _ = tubes(br, 8); k.add((P, I), 'pearl', paint(P, (.90, .045, 25), seed=54)); return k
def roof(var=0):
    """貝の瓦を葺いた蒲鉾屋根（軒の上、胸壁の裏）。上から見える面"""
    k = Kit(.008); c = SCH[var % 4]; nu, nv = 140, 112; U, V = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); a = (U - .5) * np.pi * .86; row = U * 26; j = np.floor(row); h = np.where(U < .5, 1 - (row - j), row - j); g = (V * 14 + .5 * (j % 2)) % 1 - .5; d = np.sqrt((g * 1.9) ** 2 + (1 - h) ** 2 * .0 + np.maximum(h - .45, 0) ** 2 * 3.2); s = ss(1.02, .86, d) * (.4 + .6 * h); R = 1.0 + .035 * s; G = np.stack([np.sin(a) * 2.28 * R, CT - .12 + (np.cos(a) - np.cos(np.pi * .43)) * 1.05 * R, (V - .5) * 2 * SPAN], -1); P, I = thick(G, .04); k.add((P, I), 'pearl', paint(P, (c[0][0] - .02, c[0][1] + .012, c[0][2]), c[1], np.tile((1 - s).ravel(), 2) * .55, seed=55)); z = np.linspace(-SPAN, SPAN, 13)[:-1] + SPAN / 12; k.balls(np.stack([0 * z, 0 * z + CT - .12 + .78 + .07 + .05, z], 1), .075); return k
DOMEWIN = [mul(TRS([0, CT + .74, 0], 45 * a), TRS([0, 0, 1.80])) for a in range(8)]
def domewin():
    """楼の胴の窓（一つ彫って八つ並べる）"""
    Hh = 1.55; C = curve('ogee', 1.02, .95, 21); Cc = C + [0, .52]; k2 = Kit(.008); f = mold((-.10, .06), arc((-.055, .07), .045, 180, 0, 6), (0, .03)); pr = np.concatenate([f, f[::-1] * [1, -1]]); P3 = np.c_[np.concatenate([[[C[0, 0], 0]], Cc, [[C[-1, 0], 0]]]), np.zeros(len(C) + 2)]; P, I = sweep(P3, pr, up=(0, 0, 1)); k2.add((P, I), 'pearl', (.905, .030, 40)); L = [(np.c_[np.interp(np.linspace(0, 1, 9), np.linspace(0, 1, 3), [0, x * .5, x]), np.linspace(0, 1.5, 9)], .016) for x in (-.42, 0, .42)] + [(np.stack([np.cos(t) * .26, .62 + np.sin(t) * .26], 1), .016) for t in [np.linspace(0, 2 * np.pi, 41)]]; poly = P3[:, :2]; P, I = lace(clip(L, poly), .018, 1.2); k2.add((P, I), 'gold'); n = 26; xs = np.linspace(-.75, .75, 2 * n + 1); ye = np.where(np.abs(xs) < .51, np.interp(xs, Cc[:, 0], Cc[:, 1]), 0) * 1.0 + .05 * (np.abs(xs) < .51); G = np.stack(np.broadcast_arrays(xs[:, None], ye[:, None] + (Hh - ye[:, None]) * np.linspace(0, 1, 12)[None], np.zeros((1, 1))), -1); P, I = thick(G, .12); k2.add((P, I), 'pearl', paint(P, MILK, seed=57))
    return k2
def lantern_dome(var=0):
    """楼：四隅の迫り出し → 八角の胴（窓八つ） → 貝殻の葱花の丸屋根 → 尖塔。軒の上に載る"""
    k = Kit(.008); c = [((.900, .046, 22), (.80, .09, 8)), ((.895, .038, 200), (.78, .075, 230)), ((.895, .040, 320), (.78, .08, 330))][var % 3]; o = lambda T: octa(T); P, I = ngon(mold((2.42, CT - .05), (2.42, CT + .12), arc((2.42, CT + .16), .04, -90, 90, 6), (2.25, CT + .22), (2.02, CT + .42), (1.95, CT + .50), (1.95, CT + .62), arc((1.95, CT + .66), .04, -90, 90, 6), (1.82, CT + .74), (1.55, CT + .74)), o, 208, caps=False); k.add((P, I), 'pearl', paint(P, MILK, ROSE, ss(.2, 0, np.abs(P[:, 1] - CT - .35)) * .4, seed=56))
    y0 = CT + .74; Hh = 1.55
    for a in range(8):
        p, i = lathe(mold((.13, 0), (.13, .08), arc((.10, .12), .03, -60, 90, 5), (.075, .2), (.068, 1.25), (.09, 1.30), (.13, 1.45), (.13, Hh)), 28); k.add((p, i), 'pearl', c[0], M=mul(TRS([0, y0, 0], 45 * a + 22.5), TRS([0, 0, 1.96]))); sp, si, _, vv = spire(.75, .13, 6, .9, 0, 0, 12); k.add((sp, si), 'pearl', c[0], M=mul(TRS([0, y0 + Hh + .22, 0], 45 * a + 22.5), TRS([0, 0, 1.98]))); k.balls([xf([[0, 0, 0]], mul(TRS([0, y0 + Hh + .93, 0], 45 * a + 22.5), TRS([0, 0, 1.98])))[0]], .055, GOLD, 'gold')
    P, I = ngon(mold((1.80, y0 + Hh - .02), (1.92, y0 + Hh), arc((1.98, y0 + Hh + .05), .05, -90, 90, 7), (1.90, y0 + Hh + .13), arc((2.0, y0 + Hh + .18), .05, -90, 90, 7), (1.7, y0 + Hh + .26)), o, 208, caps=False); k.add((P, I), 'pearl', paint(P, MILK, seed=58)); k.balls(ring(1.97, y0 + Hh + .12, 60), .042)
    yb = y0 + Hh + .22; P, I, v, r = onion(1.60, 2.95, 24, .055, 192, 72); k.add((P + [0, yb, 0], I), 'pearl', paint(P, c[0], c[1], (1 - r) * .7 + .3 * ss(.3, .9, v), seed=59)); P, I = lathe(mold((.20, yb + 2.72), (.24, yb + 2.80), (.12, yb + 2.88), (.10, yb + 3.0), (.17, yb + 3.08), (.05, yb + 3.2), (.02, yb + 3.9)), 40, sub=50); k.add((P, I), 'gold'); k.balls([[0, yb + 3.93, 0]], .11); k.balls([[0, yb + 3.26, 0]], .15); return k

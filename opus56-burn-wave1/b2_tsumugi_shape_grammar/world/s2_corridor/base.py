"""足元：螺鈿の床・基壇・水道橋の橋脚・門塔・長椅子・水盤・鉢・燈籠・像・扉・欠けた柱。床の局所座標は x=横(±2.4)、z=奥行(±2.25)、y=0 が床の上面。"""
from arches import *
def tilecap(poly, h=.05, b=.012, y=0.0): """面取りした敷石1枚（上面 y）"""; P, I = extrude(poly, h, b); P[:, 1] += y - h; return P, I
def floor(var=0):
    """敷石：0=青海波 1=市松 2=大輪の貝の円盤 3=菱の寄木。周りに金の筋と縁石"""
    k = Kit(); rg = np.random.default_rng(100 + var); hw, hl = 1.86, SPAN; P, I = box(2 * hw + .1, .10, 2 * hl, 0, False); k.add((P - [0, .068, 0], I), 'tile', (.80, .050, 300)); pal = [(.915, .026, 70), (.875, .050, 200), (.89, .046, 20), (.875, .046, 310)]; bl = lambda c: (c[0] + rg.uniform(-.02, .02), c[1] + rg.uniform(-.006, .008), c[2] + rg.uniform(-14, 14))
    def put(poly, c, y=0.0): poly = np.asarray(poly); k.add(tilecap(poly, .045, .010, y + rg.uniform(-.0025, .0025)), 'tile', bl(c))
    box_ = np.array([[-hw, -hl], [hw, -hl], [hw, hl], [-hw, hl]])
    def cut(poly):                               # 縁で切る（凸多角形の半平面クリップ）
        for n, d in (((1, 0), hw - .006), ((-1, 0), hw - .006), ((0, 1), hl - .006), ((0, -1), hl - .006)):
            out = []; n = np.array(n, float)
            for a, b in zip(poly, np.roll(poly, -1, 0)):
                da, db = a @ n - d, b @ n - d
                if da <= 0: out.append(a)
                if (da < 0) != (db < 0) and da != db: out.append(a + (b - a) * da / (da - db))
            poly = np.array(out)
            if len(poly) < 3: return None
        d = np.linalg.norm(poly - np.roll(poly, -1, 0), axis=1); poly = poly[d > 2e-3]; return poly if len(poly) >= 3 and np.ptp(poly, 0).min() > .03 else None
    inner = 1.42 if var == 2 else 0
    if var == 0:
        s = hw * 2 / 7; r = s / 2
        for j in range(-2, int(2 * hl / r) + 3):  # 扇形の瓦：上の弧から下二つの弧を引いた鱗
            for i in range(-5, 6):
                c = np.array([(i + .5 * (j % 2)) * s, -hl + j * r]); g = .010; a = np.linspace(0, np.pi, 17); top = c + np.stack([np.cos(a), np.sin(a)], 1) * (r - g); a2 = np.linspace(np.pi / 2, 0, 9); lft = c + [-r, -0 * r] + np.stack([np.cos(a2) * (r + g), np.sin(a2) * (r + g) - r], 1) * [1, 1]; a3 = np.linspace(np.pi, np.pi / 2, 9); rgt = c + [r, 0] + np.stack([np.cos(a3) * (r + g), np.sin(a3) * (r + g) - r], 1); q = np.concatenate([top, lft[1:-1], rgt[1:-1]]); 
                if np.abs(q[:, 0]).max() > hw + .01 or np.abs(q[:, 1]).max() > hl + .01:
                    if np.abs(c[0]) > hw + r * .8 or np.abs(c[1]) > hl + r * .8: continue
                    q = np.clip(q, [-hw + .008, -hl + .006], [hw - .008, hl - .006]); q = q[np.linalg.norm(q - np.roll(q, -1, 0), axis=1) > 2e-3]
                    if len(q) < 4 or np.ptp(q, 0).min() < .05: continue
                put(q, pal[(j + (i % 2) * 2) % 4 if j % 3 else 0])
    elif var in (1, 3, 2):
        s = hw * 2 / 8 if var != 3 else hw * 2 / 6
        for i in range(-9, 10):
            for j in range(-10, 11):
                c = np.array([(i + .5) * s, (j + .5) * s]) if var != 3 else np.array([(i + j) * s / 2, (i - j) * s / 2]); h = s / 2 - .006
                q = np.array([[-h, -h], [h, -h], [h, h], [-h, h]]) if var != 3 else np.array([[0, -h], [h, 0], [0, h], [-h, 0]]); q = cut(c + q)
                if q is None or (inner and np.hypot(*(q.mean(0))) < inner + .12): continue
                put(q, pal[(i + j) % 2 * (1 if var == 1 else 2)] if var != 3 else pal[[0, 1, 0, 3][(i - 2 * j) % 4]])
    if var == 2:                                 # 大輪の円盤：帆立の放射＋金の輪＋真珠の芯
        P, I = lathe(mold((0, -.03), (inner + .14, -.03), (inner + .14, -.004), arc((inner + .115, -.006), .014, 0, 180, 5), (inner + .08, -.02), (0, -.02)), 120); k.add((P, I), 'gold')
        for r0, r1, n, sh in ((.20, .62, 12, 0), (.66, 1.12, 24, 1), (1.16, inner + .05, 24, 2)):
            for a in range(n): t = np.linspace(0, 1, 9); w = np.pi / n * (.93 if sh else .95); q = np.concatenate([np.stack([np.sin((2 * t - 1) * w * 1.0) * r0, np.cos((2 * t - 1) * w) * r0], 1), np.stack([np.sin((1 - 2 * t) * w) * (r1 - .05 + .05 * np.sin(np.pi * t)), np.cos((1 - 2 * t) * w) * (r1 - .05 + .05 * np.sin(np.pi * t))], 1)]); A = 2 * np.pi * (a + .5 * (sh == 1)) / n; R2 = np.array([[np.cos(A), np.sin(A)], [-np.sin(A), np.cos(A)]]); put(q @ R2.T, pal[(a + sh) % 2 * [2, 1, 3][sh]], .004)
        P, I = lathe(mold((0, .03), (.09, .026), (.15, .008), (.17, -.03)), 40, sub=20); k.add((P[:, :], I[:, ::-1]), 'nacre', (.93, .03, 50))
    for s in (-1, 1):                            # 縁石と金の筋、玉の筋
        P, I = box(.03, .05, 2 * hl, .006); k.add((P + [s * (hw + .02), -.044, 0], I), 'gold')
        n = 6; L = 2 * hl / n
        for j in range(n): P, I = box(1.06, .16, L - .008, .018); k.add((P + [s * (hw + .57), -.156 + rg.uniform(-.002, .002), -hl + (j + .5) * L], I), 'pearl', bl((.90, .030, 65)))
    return k
def steps(C):
    """基壇の二段：回廊の曲線に沿う一続きの掃引（柱間ごとに置くと継ぎ目がずれる）。石の目地と金の象嵌を入れる"""
    k = Kit(); T = norm(np.gradient(C, axis=0) * [1, 0, 1]); N = np.stack([-T[:, 2], 0 * T[:, 0], T[:, 0]], 1); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]
    for s in (-1, 1):
        for w, y, jl in ((3.02, -.01, 1.52), (3.42, -.165, 1.14)):
            f = mold((w - .62, y - .165), (w - .62, y), (w - .20, y), (w - .19, y + .004), (w - .165, y + .004), (w - .155, y), (w - .03, y), arc((w - .022, y - .025), .025, 90, -80, 7), (w - .045, y - .055), (w - .055, y - .10), (w - .045, y - .165)); jn = np.exp(-((((d + .5) % jl) - jl / 2) / .012) ** 2)
            P = (C[:, None] + N[:, None] * (s * (f[None, :, 0] - .010 * jn[:, None] * (f[None, :, 0] > w - .1)))[..., None] + np.array([0, 1., 0]) * (f[None, :, 1] - .012 * jn[:, None] * (f[None, :, 1] > y - .03))[..., None]).reshape(-1, 3); I = tri_grid(len(C), len(f)); blk = np.floor((d + .5) / jl); v = (np.sin(blk * 12.9898 + s * 4 + w) * 43758.5) % 1; c = paint(P, (.900, .034, 50), (.80, .055, 30), (jn[:, None] * .9 + 0 * f[None, :, 0]).ravel(), seed=61); hv = np.array([15., 340., 50., 310., 30.])[(v * 5).astype(int)]; c = mixc(c, lch(.885, .056, np.repeat(hv, len(f))), .45); c = c * (1 + .07 * (np.repeat(v, len(f)) - .5))[:, None]; g = ((f[:, 1] > y + .002)); c = c.reshape(len(C), len(f), 3); c[:, g] = lch(.80, .10, 82); k.add((P, I if s > 0 else I[:, ::-1]), 'pearl', c.reshape(-1, 3)); 
            for e, o in ((0, 1), (len(C) - 1, 0)): q = np.arange(len(f)) + e * len(f); i = np.stack([np.full(len(f) - 2, q[0]), q[1:-1], q[2:]], 1); k.add((P, i if (o > 0) == (s > 0) else i[:, ::-1]), 'pearl', (.89, .03, 60))
    return k
def stylobate():
    """床下の躯体（柱間ごと）"""
    k = Kit()
    for s in ():
        for w, y in ((3.02, -.01), (3.40, -.165)):
            f = mold((-.6, y), (w - .03, y), arc((w - .022, y - .025), .025, 90, -80, 7), (w - .045, y - .055), (w - .045, y - .165), (-.6, y - .165)); P, I = sweep(np.array([[0, 0, -SPAN], [0, 0, 0], [0, 0, SPAN]]), (f * [1, 1])[::1]); P = P * [-s, 1, 1]; k.add((P, I if s < 0 else I[:, ::-1]), 'pearl', paint(P, (.895, .030, 62), ROSE, ss(-.02, -.10, P[:, 1] % .155 - .155) * .2, seed=61))
    P, I = box(6.3, .5, 2 * SPAN, 0, False); k.add((P + [0, -.42, 0], I), 'pearl', (.86, .035, 60)); return k
def course(var=0):
    """腰の石積み一段（高さ .55、外面 x=±3.3）。欠き面のある切石を千鳥に"""
    k = Kit(); rg = np.random.default_rng(200 + var); P, I = box(6.5, .55, 2 * SPAN, 0); k.add((P - [0, .55, 0], I), 'pearl', (.80, .042, 45))
    for s in (-1, 1):
        z = -SPAN; j = var % 2
        while z < SPAN - .05:
            w = min(rg.uniform(.7, 1.15), SPAN - z); w = SPAN - z if SPAN - z - w < .4 else w; P, I = box(.22, .53, w - .02, .035); k.add((P + [s * 3.28, -.54, z + w / 2], I), 'pearl', (.875 + rg.uniform(-.03, .025), .036 + rg.uniform(-.008, .012), rg.uniform(20, 80))); z += w
    return k
# ---- 水道橋。局所座標：x=谷を渡る向き(±BAY)、z=厚み、y=0 が上端
def viaduct_arch(var=0, span=2 * BAY, h=4.6, top=1.0):
    """二柱間ぶんの大アーチ（上端が y=0、脚は y=-(h+top) で橋脚に載る）。脇に円窓、軒に玉"""
    k = Kit(); a = span / 2; w = span - 2.0; t = 2.55; C = curve('round' if var == 0 else 'point', w, h, 61) - [0, h + top]; f = mold((-.55, t), arc((-.48, t + .02), .07, 180, 0, 7), (-.36, t), (-.30, t), arc((-.15, t + .06), .15, 200, 340, 9), (0, t), arc((0, t - .05), .05, 90, -60, 6), (-.02, t - .3)); prof = np.concatenate([f, f[::-1] * [1, -1]]); P3 = np.c_[C, 0 * C[:, 0]]; P, I = sweep(P3, prof, up=(0, 0, 1)); s_ = np.r_[np.tile(prof[:, 0], len(P3)), 0, 0]; k.add((P, I), 'pearl', paint(P, (.895, .034, 55), (.78, .08, 15), ss(.12, 0, np.abs(s_ + .15)) * .7, seed=62)); E = offs(C, .5); xs = np.linspace(-a, a, 161); ye = 0 * xs - h - top
    for (x0, y0), (x1, y1) in zip(E[:-1], E[1:]): i = (xs - x0) * (xs - x1) <= 0; ye[i] = np.maximum(ye[i], np.maximum(y0, y1) if abs(x1 - x0) < 1e-6 else y0 + (y1 - y0) * (xs[i] - x0) / (x1 - x0))
    X, V = np.meshgrid(xs, np.linspace(0, 1, 70), indexing='ij'); Y = ye[:, None] * (1 - V); row = np.floor(-Y / .5); off = (row % 2) * .5; ed = np.minimum(np.abs(((X / 1.1 + off) % 1) - .5) * 0 + np.minimum((X / 1.1 + off) % 1, 1 - (X / 1.1 + off) % 1) * 1.1, np.minimum((-Y) % .5, .5 - (-Y) % .5)); r = np.hypot(np.abs(X) - a + .15, Y + 1.55); fl = np.abs(np.cos(np.arctan2(np.abs(X) - a + .15, Y + 1.55) * 6)); sh = ss(1.02 + .05 * fl, .98 + .05 * fl, r); z = 2.42 - .035 * (1 - ss(.0, .035, ed)) * (1 - sh) + sh * (.06 + .09 * fl * ss(.1, .5, r))
    for s in (1, -1): P = np.stack([X, Y, s * z], -1).reshape(-1, 3); I = tri_grid(161, 70); k.add((P, I if s > 0 else I[:, ::-1]), 'pearl', paint(P, (.885, .034, 60), (.79, .07, 25), np.maximum((1 - ss(.0, .035, ed)) * (1 - sh) * .6, sh * (1 - fl) * .8).ravel(), dL=.03, seed=63)); k.balls([[x * (a - .15), -1.55, s * 2.53] for x in (-1, 1)], .16)
    f = mold((2.45, -.42), arc((2.52, -.36), .07, -90, 90, 6), (2.50, -.28), (2.75, -.12), arc((2.78, -.06), .06, -90, 90, 6), (2.6, .02)); P, I = sweep(np.array([[-a, 0, 0], [a, 0, 0]]), np.concatenate([f, f[::-1] * [-1, 1]])[::-1], up=(0, 1, 0)); k.add((P, I), 'pearl', paint(P, IVORY, seed=64)); n = 40; x = (np.arange(n) + .5) * span / n - a; k.balls(np.concatenate([np.stack([x, 0 * x - .2, 0 * x + s * 2.66], 1) for s in (1, -1)]), .075)
    q, J, wv, v = scallop(.95, 13, .40, .06, 90, 30, 156, .04)
    for s in (1, -1): k.add((q, J), 'nacre', mixc(lch(.915, .035, 45) + 0 * q, lch(.80, .09, 12) + 0 * q, (1 - wv) * v), M=mul(TRS([0, -top - .42, s * 2.6], 0 if s > 0 else 180), TRS(R=rot([1, 0, 0], 8)))); k.balls([[0, -top - .46, s * 2.82]], .14)
    return k
def pier(kind=0):
    """橋脚の一節（高さ 1.6m、y=0 が上端、2.0×5.2 の平面。四隅に付け柱）。kind 1=帯のある節 2=脚元の広がり"""
    k = Kit(); sx, sz = 1.0, 2.6; H = 1.6
    if kind == 0:
        for i in range(3):
            for s in (-1, 1):
                w = [.5, .5][s > 0]; P, I = box(2 * sx - (.0 if i % 2 else .06), H / 3 - .025, 2 * sz / 2 - .02, .05); k.add((P + [0, -H + i * H / 3 + .012, s * sz / 2 + (0.0)], I), 'pearl', paint(P + [i * 3, s * 7, 0], (.880, .034, 62), dL=.03, seed=70 + i))
        P, I = box(2 * sx - .1, H, 2 * sz - .1, 0); k.add((P - [0, H, 0], I), 'pearl', (.78, .05, 40))
        for x in (-1, 1):
            for z in (-1, 1): P, I = lathe([(.20, -H), (.20, 0)], 40, mod=lambda T, K: 1 - .10 * np.abs(np.cos(6 * T)) ** .6); k.add((P + [x * sx, 0, z * sz], I), 'pearl', paint(P, (.90, .036, 30), seed=74))
    elif kind == 1:
        P, I = ngon(mold((1.0, -.8), (1.0, -.74), arc((1.03, -.66), .08, -90, 90, 6), (1.0, -.56), (1.0, -.26), (1.12, -.16), arc((1.13, -.08), .08, -90, 90, 6), (1.0, 0)), lambda T: quad(T, 24), 160); P = P * [1.12, 1, 2.72]; k.add((P, I), 'pearl', paint(P, IVORY, ROSE, ss(.2, 0, np.abs(P[:, 1] + .41)) * .5, seed=75)); q, J, w, v = scallop(.34, 11, .35, .07, 60, 20, 156, .05); c = mixc(lch(.92, .035, 45) + 0 * q, lch(.80, .09, 15) + 0 * q, 1 - w)
        for s in (0, 180): [k.add((q, J), 'nacre', c, M=mul(TRS(yaw=s), TRS([x, -.60, 2.74]))) for x in (-.55, .55)]
        for s in (90, 270): [k.add((q, J), 'nacre', c, M=mul(TRS(yaw=s), TRS([x, -.60, 1.14]))) for x in (-1.8, -.9, 0, .9, 1.8)]
    else:
        P, I = ngon(mold((2.0, -3.4), *[q for y in (-2.62, -1.67) for q in ((2.0, y - .05), (1.955, y - .02), (1.955, y + .02), (2.0, y + .05))], (2.0, -.72), arc((1.93, -.68), .07, 0, 90, 5), (1.55, -.56), (1.55, -.26), arc((1.49, -.22), .06, 0, 90, 5), (1.12, -.1), (1.05, .02)), lambda T: quad(T, 24), 160); P = P * [1.05, 1, 1.0]; P[:, 2] += np.sign(P[:, 2]) * 1.6; k.add((P, I), 'pearl', paint(P, (.87, .034, 60), (.74, .06, 15), np.maximum(ss(-.4, -2.6, P[:, 1]) * .35, ss(.06, .0, np.minimum(np.abs(P[:, 1] + 2.62), np.abs(P[:, 1] + 1.67))) * .8), dL=.04, seed=76))
    return k

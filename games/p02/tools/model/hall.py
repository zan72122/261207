"""広間と本島。中央の木、本棚、家具、回廊、天井画、外壁、テラス、南の庭"""
from arch import *

RI, RO, RT = 9.0, 10.2, 13.2
DOOR = (1.35, 0.0, 2.55)          # 幅の半分・下端・アーチの起点
WIN = (.80, 6.35, 8.25)
OPEN = (0, 3, 6, 9)               # 南・東・北・西
BAY = np.pi / 6
WOOD = 'walnut'


def island_radius(a):
    """本島の縁。南に庭が張り出す"""
    a = (np.asarray(a, float) + np.pi) % TAU - np.pi
    lobe = 8.6 * np.exp(-(np.abs(a) / .46) ** 3.2)
    return 14.7 + lobe + .35 * np.sin(a * 7 + 1) + .22 * np.sin(a * 13)


def build(sc, nav):
    shell(sc); dome(sc); floor(sc, nav); shelves(sc, nav); outside(sc, nav); tree(sc, nav); furniture(sc, nav); lamps(sc)
    # 歩ける所
    nav.disk(0, 0, 8.55, 0); nav.annulus(10.45, 12.85, 0)
    for k in OPEN: nav.sector_rect(k * BAY, 8.0, 10.8, 1.02, 0)
    nav.func(lambda x, z: (np.hypot(x, z) > 12.0) & (np.hypot(x, z) < island_radius(np.arctan2(x, z)) - .95) & (np.abs(np.arctan2(x, z)) < .62), garden_h)
    nav.block_disk(0, 0, 2.28)


def garden_h(x, z):
    r = np.hypot(x, z); return .10 * smooth(13.4, 16, r) * np.sin(x * .5) * np.cos(z * .37) * 0 + 0.0


def shell(sc):
    for k in range(12):
        ac = k * BAY; door = k in OPEN
        for p in wall_bay(ac, RI, 0, 4.42, DOOR if door else None): sc.add(p, 'ashlar', 'lm')
        for p in wall_bay(ac, RO, 0, 5.2, DOOR if door else None, inside=False): sc.add(p, 'ashlar', 'lm', density=.6)
        for p in wall_bay(ac, RI, 5.42, 9.32, WIN): sc.add(p, 'ashlar', 'lm', density=.7)
        for p in wall_bay(ac, RO, 5.2, 9.5, WIN, inside=False): sc.add(p, 'ashlar', 'lm', density=.5)
        if door:
            sc.add(reveal(ac, DOOR, RI, RO), 'ashlar', 'lm')
            for r, s in ((RI, -1), (RO, 1)):
                sc.add(archivolt(ac, DOOR, r, s, [(0, -.01), (0, .10), (.05, .13), (.20, .13), (.26, .09), (.26, -.01)], 'balls'), 'trim', 'vl')
                sc.add(archivolt(ac, DOOR, r, s, [(.26, .0), (.26, .06), (.30, .09), (.52, .09), (.56, .05), (.56, 0)], 'vine'), 'trim', 'vl')
        sc.add(reveal(ac, WIN, RI, RO), 'ashlar', 'lm', density=.5)
        for r, s in ((RI, -1), (RO, 1)):
            sc.add(archivolt(ac, WIN, r, s, [(0, -.01), (0, .07), (.04, .10), (.17, .10), (.22, .06), (.22, 0)], 'roses'), 'trim', 'vl')
        # 色ガラス：窓ごとに図柄を変える
        pts, _ = outline(*WIN); s = np.cos(np.linspace(np.pi, 0, 15)) * WIN[0]; t = np.linspace(0, 1, 10)
        top = WIN[2] + np.sqrt(np.maximum(WIN[0] ** 2 - s * s, 0)); S = np.repeat(s[:, None], 10, 1); Y = lerp(WIN[1], top[:, None], t[None])
        H = WIN[2] + WIN[0] - WIN[1]; UV = np.stack([((S / WIN[0] * .5 + .5) * .984 + .008 + (k % 4)) / 4, (Y - WIN[1]) / H * .99 + .005], -1)
        sc.add(grid(onwall(ac, S, Y, 9.62), UV, flip=True), 'glass', 'vl')
        # 石の桟
        for ss in (0,):
            y = np.linspace(WIN[1], WIN[2] + WIN[0], 8); sc.add(tube(onwall(ac, np.full(8, ss), y, 9.60), .034, n=6, uv=(.06, .3)), 'trim', 'vl')
        for yy in (WIN[1] + .62, WIN[1] + 1.24, WIN[2]):
            q = np.linspace(-WIN[0], WIN[0], 7); sc.add(tube(onwall(ac, q, np.full(7, yy), 9.60), .016, n=5, uv=(.03, .3)), 'iron', 'vl')
        a = np.linspace(0, TAU, 21); sc.add(tube(onwall(ac, np.cos(a) * .36, WIN[2] + .30 + np.sin(a) * .36, 9.60), .026, n=6, uv=(.06, .3), up=(.3, .2, 1)), 'trim', 'vl')
    # 内側の梁と回廊
    for p in (band(8.86, 4.42, 8.80, 4.60, 'plain', inside=True), band(8.80, 4.60, 8.76, 4.94, 'vine', inside=True), band(8.76, 4.94, 8.58, 5.08, 'dentil', inside=True), band(8.58, 5.08, 8.06, 5.20, 'ogee', inside=True, curve=-.05), band(8.06, 5.20, 8.00, 5.42, 'balls', inside=True)):
        sc.add(p, 'trim', 'lm', density=.8)
    sc.add(ring(8.0, 9.02, 5.42, n=72), 'flags', 'lm', density=.4); g = ring(8.78, 9.10, 4.43, n=72, rows=1); sc.add(orient(g, (0, 9, 0)), 'trim', 'vl')
    # 梁を受ける持ち送り
    q = np.linspace(0, 1, 9); prof = [(0, 0), (.62, 0), (.62, -.10)] + [(.62 - .50 * t - .10 * np.sin(t * np.pi * 2), -.10 - .52 * t) for t in q] + [(0, -.66)]
    c = extrude(np.array(prof)[::-1], .16, .012, 2.0); c.uv = c.uv * .35 + np.array([0, .74]); c.turn(-np.pi / 2); c.pos[:, 2] *= 1
    for k in range(24):
        a = (k + .5) * TAU / 24 + (0 if True else 0)
        if k % 2 == 0: a = (k // 2) * BAY + BAY / 2 - .165
        else: a = (k // 2) * BAY + BAY / 2 + .165
        q = c.copy(); q.turn(np.pi); q.move(0, 5.08, 8.84); q.turn(a); sc.add(q, 'trim', 'vl')
    # 柱
    col = column(4.42, .24); up = column(3.95, .13, base=.18, cap=.34, flutes=12, simple=True)
    for k in range(12):
        a = (k + .5) * BAY
        sc.add(col.copy().move(0, 0, 8.70).turn(a), 'trim'); sc.add(up.copy().move(0, 5.42, 8.82).turn(a), 'trim')
    # 窓の上の帯
    for p in (band(9.03, 9.26, 8.92, 9.62, 'roses', inside=True), band(8.92, 9.62, 8.74, 9.74, 'dentil', inside=True), band(8.74, 9.74, 8.60, 9.86, 'ogee', inside=True, curve=-.03), band(8.60, 9.86, 8.96, 9.90, 'plain', inside=True)):
        sc.add(p, 'trim', 'lm', density=.6)
    balustrade(sc, 8.14, 5.42, 0, TAU, h=.78, step=.28, lod=1, seg=.8)


def dome_prof(t, r0=9.0, r1=3.0, y0=9.88, h=4.9):
    f = np.asarray(t) * np.pi / 2; return r1 + (r0 - r1) * np.cos(f), y0 + h * np.sin(f)


def dome(sc):
    t = np.linspace(0, 1, 25); R, Y = dome_prof(t)
    for k in range(12):
        A = np.linspace(k * BAY - BAY / 2, k * BAY + BAY / 2, 13)
        P = polar(A[:, None], R[None], Y[None]); UV = np.stack(np.broadcast_arrays(np.linspace(1, 0, 13)[:, None] * .996 + .002, t[None] * .996 + .002), -1)
        sc.add(grid(P, UV, flip=True), 'dome_night', 'lm', density=.55)
        # 肋骨
        a = (k + .5) * BAY; path = polar(np.full(25, a), R - .02, Y); outw = polar(a, 1.0)
        n = np.stack([np.gradient(Y), -np.gradient(R)], 1); n = norm(n); upv = outw[None] * n[:, :1] + np.array([0, 1, 0])[None] * n[:, 1:2]
        g = sweep([(.15, .02), (.15, -.05), (.10, -.10), (.055, -.105), (.03, -.15), (-.03, -.15), (-.055, -.105), (-.10, -.10), (-.15, -.05), (-.15, .02)], path, up=upv, uv=(.5, np.linspace(.0, .07, 10)), flip=False); sc.add(hard(g, 50), 'trim', 'vl', tint=(1.0, .86, .62))
    # 天窓の輪
    for p in (band(3.02, 14.72, 2.86, 14.92, 'rope', inside=True), band(2.86, 14.92, 2.80, 15.30, 'roses', inside=True), band(2.80, 15.30, 2.96, 15.42, 'balls', inside=True)): sc.add(p, 'trim', 'vl')
    sc.add(ring(2.94, 3.55, 15.42, rows=1, n=48), 'trim', 'vl')
    # 外の屋根：緑青の銅板
    r2, y2 = dome_prof(np.linspace(0, 1, 15), 9.95, 3.5, 10.35, 4.95)
    sc.add(lathe(np.stack([r2, y2], 1), n=96, uv=(24, 1 / 1.4)), 'copper', 'vl')
    for k in range(48):
        a = k / 48 * TAU; sc.add(tube(polar(np.full(15, a), r2 + .012, y2 + .012), .032 if k % 4 else .06, n=5, uv=(.1, .5)), 'copper', 'vl')
    sc.add(band(3.52, 15.25, 3.50, 15.44, 'balls'), 'trim', 'vl')


def floor(sc, nav):
    sc.add(ring(2.04, 4.62, 0, turns=9, n=144, rows=6), 'flags', 'lm', density=1.25)
    sc.add(ring(4.62, 5.02, 0, turns=40, n=144, rows=2, mat_tile=1.0), 'setts', 'lm', tint=(.62, .60, .66))
    sc.add(ring(5.02, 8.98, 0, turns=18, n=144, rows=8, vshift=.31), 'flags', 'lm', density=1.25)
    for k in OPEN:
        a = k * BAY; h = 1.42 / 9.6; sc.add(ring(8.92, 10.26, .002, n=6, a0=a - h, a1=a + h, turns=1, rows=3), 'flags', 'lm')
    # 鉢：木の根もとを囲む石の縁
    for p in (band(2.06, 0, 2.02, .06, 'plain'), band(2.02, .06, 2.0, .36, 'vine'), band(2.0, .36, 2.08, .46, 'ogee', curve=.02)): sc.add(p, 'trim', 'vl')
    sc.add(ring(1.70, 2.08, .46, rows=2), 'trim', 'vl')
    A = np.linspace(0, TAU, 73); R = np.linspace(.2, 1.74, 10); P = polar(A[:, None], R[None], .40 + .16 * np.cos(R[None] / 1.74 * np.pi / 2) + .05 * fbm3(np.stack([np.sin(A)[:, None] * R[None], 0 * A[:, None] * R[None], np.cos(A)[:, None] * R[None]], -1) * 2.2, 3))
    sc.add(grid(P, P[..., [0, 2]] / 2.0, flip=True), 'woodland', 'vl')


# ---- 本棚 ---------------------------------------------------------------------------------------
SHELF = dict(w=3.72, d=.44, y0=.24, rows=[.52, .47, .45, .43, .41, .39, .38, .37], th=.032)


def case():
    W, D = SHELF['w'], SHELF['d']; ps = []; y = SHELF['y0']; H = y + sum(SHELF['rows'])
    ps.append((WOOD, rbox(W + .10, .20, D + .06, .02, seg=(8, 1, 1)).move(0, .10, .02)))
    ps.append((WOOD, rbox(W + .06, .04, D + .03, .012, seg=(8, 1, 1)).move(0, .22, .012)))
    for i, x in enumerate((-W / 2 + .04, -W / 6, W / 6, W / 2 - .04)):
        ps.append((WOOD, rbox(.07, H - y + .02, D, .006, seg=(1, 10, 1)).move(x, (H + y) / 2, 0)))
        # 付け柱
        n = 26; u = np.linspace(-.062, .062, n); z = .020 - .008 * np.abs(np.sin(np.linspace(0, np.pi * 4, n))) ** .7; z[[0, -1]] = 0
        Y = np.linspace(y + .02, H - .02, 9); P = np.stack(np.broadcast_arrays(u[:, None] + x, Y[None], D / 2 + z[:, None]), -1); g = grid(P, np.stack(np.broadcast_arrays(Y[None] / 1.6, u[:, None] / 1.6 + .2 * i), -1)); ps.append((WOOD, g))
        for yy in (y + .05, H - .05): ps.append((WOOD, rbox(.15, .10, .05, .010).move(x, yy, D / 2 + .012)))
    yy = y
    for r in SHELF['rows'] + [0]:
        b = rbox(W - .06, SHELF['th'], D - .02, .007, seg=(10, 1, 1)).move(0, yy, -.004); ps.append((WOOD, b)); yy += r
    X = np.linspace(-W / 2, W / 2, 11); Y = np.linspace(y, H, 11); P = np.stack([*np.meshgrid(X, Y, indexing='ij')] + [np.full((11, 11), -D / 2 + .012)], -1)
    ps.append((WOOD, grid(P, P[..., [1, 0]] / 1.6, flip=False).tint((.55, .5, .46))))
    # 上の彫り帯と軒
    lo, hi = TRIM['vine']; X = np.linspace(-W / 2 - .02, W / 2 + .02, 13); Y = np.linspace(H + .01, H + .30, 3); P = np.stack([*np.meshgrid(X, Y, indexing='ij')] + [np.full((13, 3), D / 2 + .015)], -1)
    ps.append(('trim', grid(P, np.stack([P[..., 0] / 2 * 1.25, lerp(lo + .005, hi - .005, (P[..., 1] - H - .01) / .29)], -1)).tint(WOODCARVE)))
    ps.append((WOOD, rbox(W + .02, .32, D, .004, seg=(8, 1, 1)).move(0, H + .155, 0)))
    pr = [(0, 0), (.02, 0), (.03, .02), (.06, .035), (.075, .07), (.12, .085), (.12, .115), (.13, .125), (0, .125)]
    pth = np.array([(-W / 2 - .02, H + .31, -D / 2), (-W / 2 - .02, H + .31, D / 2 + .01), (W / 2 + .02, H + .31, D / 2 + .01), (W / 2 + .02, H + .31, -D / 2)])
    q = np.concatenate([np.linspace(pth[i], pth[i + 1], 2 if i != 1 else 10)[:-1] for i in range(3)] + [pth[-1:]]); 
    # 角を留め継ぎに：断面を角で外へ伸ばす
    P = []
    for i, p in enumerate(q):
        if i == 0: o = np.array([-1, 0, 0]); 
        elif i == len(q) - 1: o = np.array([1, 0, 0])
        elif abs(p[0]) > W / 2 and p[2] > 0: o = np.array([np.sign(p[0]), 0, 1.0])
        else: o = np.array([0, 0, 1.0])
        P.append([p + o * a + np.array([0, b, 0]) for a, b in pr])
    P = np.array(P); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); c = np.linspace(0, .16, len(pr)); g = grid(P, np.stack(np.broadcast_arrays(L[:, None] / 1.6, c[None]), -1)); ps.append((WOOD, hard(g, 35)))
    # 中央の彫り板
    lo, hi = TRIM['roses']; pan = extrude(np.array([(-.62, 0), (.62, 0), (.56, .08), (.34, .12), (.22, .30), (0, .40), (-.22, .30), (-.34, .12), (-.56, .08)]), .06, .012); f = pan.nrm[:, 2] > .9; pan.uv[f] = pan.pos[f][:, :2] / 1.24 * np.array([.8, .8]) + np.array([.5, .12]); 
    ps.append(('panel', pan.tint(WOODCARVE).move(0, H + .43, D / 2 + .02)))
    return ps


def books_for(bay, a, D0, r):
    """棚の本。戻り値は [x,y,z, yaw, roll, 厚み, 高さ, 奥行, 装丁番号, 棚番号]（世界座標）"""
    W, D = SHELF['w'], SHELF['d']; out = []; y = SHELF['y0'] + SHELF['th'] / 2
    for ri, h in enumerate(SHELF['rows']):
        clear = h - SHELF['th']
        for c in range(3):
            x0, x1 = -W / 2 + .085 + c * W / 3 - (0 if c == 0 else .045), -W / 2 + (c + 1) * W / 3 - .040 - (.045 if c == 2 else 0)
            x = x0 + .004; style = r.integers(0, 16); left = r.random()
            while x < x1 - .0245:
                if r.random() < .018 and x + .30 < x1 and ri > 0:
                    # 横積み
                    yy = y; k = r.integers(2, 5); wmax = r.uniform(.19, .25)
                    for j in range(k):
                        t = r.uniform(.028, .05)
                        if yy + t - y > clear * .8: break
                        out.append((x + wmax / 2, yy + t / 2, D / 2 - .10 - r.uniform(0, .03), r.uniform(-.12, .12), np.pi / 2, t, wmax - j * .012, .16, r.integers(0, 16), ri)); yy += t
                    x += wmax + .012; continue
                if r.random() < .010 and x + .12 < x1: x += r.uniform(.05, .12); continue
                run = r.integers(1, 7) if r.random() < .5 else 1
                if r.random() < .35: style = r.integers(0, 16)
                bh = clear * r.uniform(.66, .95); th = r.uniform(.024, .058); dp = r.uniform(.17, .25)
                for j in range(run):
                    if x + th > x1: break
                    s = style if run > 1 else r.integers(0, 16)
                    out.append((x + th / 2, y + bh / 2, D / 2 - .045 - dp / 2 - r.uniform(0, .012), 0, 0, th, bh * (1 if run > 1 else r.uniform(.97, 1.0)), dp, s, ri)); x += th + r.uniform(.0004, .0016)
                if x + .10 < x1 and r.random() < .035:
                    # 隣にもたれる本
                    bh = clear * r.uniform(.6, .8); th = r.uniform(.026, .045); lean = r.uniform(.12, .24); out.append((x + th / 2 + np.sin(lean) * bh / 2 + .002, y + np.cos(lean) * bh / 2 + np.sin(lean) * th / 2, D / 2 - .15, 0, lean, th, bh, .19, r.integers(0, 16), ri)); x += th + np.sin(lean) * bh + .006
        y += h
    o = np.array(out, float); p = rot_y(o[:, :3], a + np.pi) + polar(a, D0); o[:, :3] = p; o[:, 3] += a + np.pi
    return o


def shelves(sc, nav):
    D0 = 8.38; r = np.random.default_rng(77); cs = case(); allb = []
    for k in range(12):
        if k in OPEN: continue
        a = k * BAY
        for m, p in cs: sc.add(p.copy().turn(a + np.pi).move(polar(a, D0)), m, 'vl')
        b = books_for(k, a, D0, r); allb.append(np.concatenate([b, np.full((len(b), 1), k)], 1))
        nav.block_rect(*polar(a, D0 + .1)[[0, 2]], SHELF['w'] / 2 + .30, .62, a)
        sc.touch(f'shelf{k}', 'shelf', polar(a, D0 - .02, 2.05), box=(SHELF['w'] / 2, 2.05, .30), yaw=a, stand=polar(a, 7.15))
    sc.inst['books'] = np.concatenate(allb)


# ---- 外 -----------------------------------------------------------------------------------------
def outside(sc, nav):
    sc.add(ring(10.18, 13.06, 0, turns=36, n=180, rows=6, mat_tile=2.0), 'setts', 'lm', density=.9)
    # 外壁の飾り
    for p in (band(10.42, 0, 10.42, .34, 'plain'), band(10.42, .34, 10.24, .44, 'ogee'), band(10.24, 5.02, 10.34, 5.12, 'ogee'), band(10.34, 5.12, 10.34, 5.42, 'roses'), band(10.34, 5.42, 10.22, 5.50, 'plain')):
        # 出入口は空ける
        pass
    h = (DOOR[0] + .56) / REF
    for k in range(12):
        ac = k * BAY; seg = [(ac - BAY / 2, ac + BAY / 2)] if k not in OPEN else [(ac - BAY / 2, ac - h), (ac + h, ac + BAY / 2)]
        for a0, a1 in seg:
            sc.add(band(10.44, 0, 10.44, .36, 'plain', n=8, a0=a0, a1=a1), 'trim', 'vl'); sc.add(band(10.44, .36, 10.20, .48, 'ogee', n=8, a0=a0, a1=a1), 'trim', 'vl')
        a = ac + BAY / 2
        # 控え柱
        for (w, d, y0, y1, m) in ((.62, .42, 0, .5, 'plain'), (.46, .30, .5, 5.0, 'plain'), (.62, .42, 5.0, 5.55, 'plain'), (.40, .24, 5.55, 9.3, 'plain')):
            b = rbox(w, y1 - y0, d, .02, seg=(1, 5, 1)); b.uv = b.uv * .22 + np.array([0, .82]); sc.add(b.move(0, (y0 + y1) / 2, 10.2 + d / 2 - .04).turn(a), 'trim', 'vl')
        if k not in OPEN:
            # 彫り板とベンチ
            n = 10; S, Y = np.meshgrid(np.linspace(-.86, .86, n), np.linspace(1.75, 3.47, n), indexing='ij'); P = onwall(ac, S, Y, 10.235)
            sc.add(grid(P, np.stack([(S + .86) / 1.72, (Y - 1.75) / 1.72], -1)), 'net' if k % 2 else 'panel', 'vl')
            sq = np.array([(-.86, 1.75), (-.86, 3.47), (.86, 3.47), (.86, 1.75), (-.86, 1.75)]); pr = np.array([(0, .03), (0, .09), (.06, .11), (.13, .07), (.15, 0)])
            for i in range(4):
                p0, p1 = sq[i], sq[i + 1]; t = np.linspace(0, 1, 4); d = norm(p1 - p0); nn = np.array([-d[1], d[0]])
                m0, m1 = p0 + 0, p1 + 0; C = lerp(p0, p1, t[:, None]); ext = (t * 2 - 1)[:, None] * d
                Q = C[:, None] + nn[None, None] * pr[None, :, :1] + ext[:, None] * pr[None, :, :1]
                g = grid(onwall(ac, Q[..., 0], Q[..., 1], 10.2 + pr[None, :, 1]), np.stack(np.broadcast_arrays(t[:, None] * .86, np.linspace(.505, .595, 5)[None]), -1), flip=False); sc.add(g, 'trim', 'vl')
            be = rbox(2.3, .12, .46, .03, seg=(6, 1, 1)); be.uv = be.uv * .4 + np.array([0, .8]); sc.add(be.move(0, .46, 10.60).turn(ac), 'trim', 'vl')
            for s in (-.85, .85): 
                lg = rbox(.22, .40, .38, .03); lg.uv = lg.uv * .4 + np.array([0, .8]); sc.add(lg.move(s, .20, 10.60).turn(ac), 'trim', 'vl')
            nav.block_rect(*polar(ac, 10.6)[[0, 2]], 1.25, .38, ac)
    for p in (band(10.24, 5.02, 10.36, 5.12, 'ogee'), band(10.36, 5.12, 10.36, 5.40, 'roses'), band(10.36, 5.40, 10.18, 5.50, 'plain'), band(10.24, 9.30, 10.30, 9.62, 'vine'), band(10.30, 9.62, 10.44, 9.80, 'dentil'), band(10.44, 9.80, 10.72, 10.02, 'ogee', curve=.04), band(10.72, 10.02, 10.72, 10.14, 'plain')):
        sc.add(p, 'trim', 'vl')
    sc.add(ring(9.85, 10.72, 10.14, rows=1), 'trim', 'vl')
    balustrade(sc, 10.45, 10.14, 0, TAU, h=.70, step=.40, lod=1, seg=1.0)
    # テラスの手すり：橋（東・北・西）と南の庭は空ける
    gap = 1.25 / RT; S = .56
    for a0, a1 in ((S, np.pi / 2 - gap), (np.pi / 2 + gap, np.pi - gap), (np.pi + gap, np.pi * 1.5 - gap), (np.pi * 1.5 + gap, TAU - S)):
        balustrade(sc, RT, 0, a0, a1, h=.74, step=.29)
        for a in (a0, a1):
            for (w, y0, y1) in ((.46, 0, .12), (.36, .12, .84), (.50, .84, .94)):
                b = rbox(w, y1 - y0, w, .02); b.uv = b.uv * .3 + np.array([0, .82]); sc.add(b.move(0, (y0 + y1) / 2, RT).turn(a), 'trim', 'vl')
            f = ball(.19, 20, 12); f.uv = f.uv * np.array([.4, .15]) + np.array([0, .82]); sc.add(f.move(*polar(a, RT, 1.14)), 'trim', 'vl'); p = lathe([(.10, .94), (.07, .97), (.09, 1.0)], n=14, uv=(.2, [.8, .85, .9])); sc.add(p.move(*polar(a, RT)), 'trim', 'vl')
    for a in (np.pi / 2, np.pi, np.pi * 1.5): sc.add(ring(13.0, 13.97, .0, n=8, a0=a - .105, a1=a + .105, turns=1, rows=2), 'setts', 'lm', density=.8)
    # 縁の草地と南の庭
    A = np.linspace(0, TAU, 241); Rm = island_radius(A); t = np.linspace(0, 1, 14); R = lerp(13.04, Rm[:, None], t[None])
    X, Z = np.sin(A)[:, None] * R, np.cos(A)[:, None] * R
    Y = .02 + .10 * smooth(0, .15, t)[None] * (.5 + .5 * fbm3(np.stack([X, 0 * X, Z], -1) * .6, 3, 4)) - YDROP * np.clip((t[None] - .90) / .10, 0, 1) ** 2
    lob = (R > 13.4); dp = np.minimum(np.abs(X) + 9 * (Z < 0) - 1.45, np.hypot(X, Z - 18.7) - 2.7); Y = np.where(R > Rm[:, None] * .97, Y, lerp(.012, Y, smooth(0, .7, dp)))  # 庭の小道は平ら
    P, UV = skirt(np.stack([X, Y, Z], -1), 2.0); sc.add(grid(P, UV, flip=True), 'meadow', 'lm', density=.75)
    # 小道
    s = np.linspace(12.9, 21.4, 20); x = np.linspace(-1.45, 1.45, 9); wob = .10 * fbm3(np.stack([s, 0 * s, 0 * s], -1) * .9, 2, 8)
    P = np.stack(np.broadcast_arrays(x[:, None] * (1 + wob[None]), .034 - .03 * np.abs(x[:, None] / 1.45) ** 6, s[None]), -1); sc.add(grid(P, P[..., [0, 2]] / 2.4, flip=True), 'mossstone', 'lm', density=1.0)
    a = np.linspace(0, TAU, 49); R = np.linspace(.0, 2.66, 8); P = np.stack([np.sin(a)[:, None] * R[None], .036 - .03 * (R[None] / 2.66) ** 8 + 0 * a[:, None], 18.7 + np.cos(a)[:, None] * R[None]], -1); sc.add(grid(P, P[..., [0, 2]] / 2.4, flip=True), 'mossstone', 'lm', density=1.0)
    underside(sc, island_radius, 17.0, 3, -.55)


YDROP = .34


def skirt(P, tile):
    """地面の縁を下へ折り返して、岩とのすきまをふさぐ"""
    c = P[:, -1:]; o = c * np.array([1, 0, 1]); k = [c * np.array([f, 1, f]) + np.array([0, -d, 0]) for f, d in ((1.003, .10), (.994, .26), (.968, .46), (.92, .60))]; Q = np.concatenate([P] + k, 1); UV = Q[..., [0, 2]] / tile; r = np.maximum(np.linalg.norm(o[..., [0, 2]], axis=-1), 1e-3)
    for i, d in enumerate((.10, .26, .46, .60)): UV[:, P.shape[1] + i] = P[:, -1][:, [0, 2]] / tile * (1 + (d / r))
    return Q, UV


def underside(sc, radius, depth, seed, y0=-.5, cx=0, cz=0, cy=0, group=None, anchor=None, na=120, nt=26, moss=1.0, base=(1.0, .97, .93)):
    """島の裏：地層のある逆さの山と、つららのように下がる岩"""
    A = np.linspace(0, TAU, na + 1); t = np.linspace(0, 1, nt); R0 = radius(A)
    prof = np.where(t < .12, lerp(1.0, 1.045, t / .12), 1.045 * (1 - (np.maximum(t - .12, 0) / .88) ** 1.55) + .02)
    R = R0[:, None] ** .999 * prof[None]; k = smooth(.25, 1, t)[None]; R = R * (1 - k) + (R0.mean() * prof[None]) * k
    P = np.stack([np.sin(A)[:, None] * R, y0 - depth * t[None] ** 1.05 + 0 * R, np.cos(A)[:, None] * R], -1)
    d = fbm3(P * .28 + seed, 5, seed)[..., None]; s = fbm3(P * np.array([.12, .9, .12]) + seed * 2, 4, seed + 5)[..., None]
    out = norm(P * np.array([1, .15, 1])); amp = smooth(0, .10, t)[None, :, None]; P = P + out * (d * 2.2 + s * 1.1) * amp; P[..., 1] += (d[..., 0] * 1.4 * amp[..., 0]); P[-1] = P[0]; P[:, -1] = P[:-1, -1].mean(0) - np.array([0, .25, 0])
    lid = P[:, :1] * np.array([.78, 1, .78]) + np.array([0, .12, 0]); P = np.concatenate([lid, P], 1) # 縁の内側に棚をつけて、草とのすきまから裏が見えないようにする
    L = np.concatenate([np.zeros((na + 1, 1)), np.cumsum(np.linalg.norm(np.diff(P, axis=1), axis=2), 1)], 1).mean(0); g = orient(grid(P, np.stack(np.broadcast_arrays(A[:, None] / TAU * round(TAU * R0.mean() / 4), -L[None] / 4), -1), flip=False), (0, y0 - depth * .3, 0)); q = P.reshape(-1, 3)
    F_ = g.tri; fn = np.cross(q[F_[:, 1]] - q[F_[:, 0]], q[F_[:, 2]] - q[F_[:, 0]]) * np.array([1, .8, 1]); ax = np.argmax(np.abs(fn), 1); u_, inv = np.unique((F_ * 3 + ax[:, None]).ravel(), return_inverse=True); vi, va = u_ // 3, u_ % 3; N_ = g.nrm[vi]; q = q[vi]; g = Patch(q, N_, np.where((va == 0)[:, None], q[:, [2, 1]], np.where((va == 1)[:, None], q[:, [0, 2]], q[:, [0, 1]])) / 4.0, inv.reshape(-1, 3))
    m = smooth(-.2, .5, g.nrm[:, 1]) * .8 + smooth(y0 - 1.6, y0, q[:, 1]) * .8; g.tint(lerp(np.array(base), np.array([.55, .78, .36]), np.clip(m * moss, 0, 1)[:, None]))
    r = np.random.default_rng(seed); ps = [(g, 'cliff')]
    for i in range(16):
        a = r.uniform(0, TAU); f = r.uniform(.15, .8); rr = radius(np.array([a]))[0] * f; h = r.uniform(1.6, 4.6) * (1.2 - f * .5); w = r.uniform(.6, 1.4); q = rock((w, h, w * r.uniform(.8, 1.2)), seed * 50 + i, 3, tile=4.0)
        q.pos[:, 0] *= 1 - .55 * np.clip(-q.pos[:, 1] / h, 0, 1); q.pos[:, 2] *= 1 - .55 * np.clip(-q.pos[:, 1] / h, 0, 1); q.nrm = tri_normals(q.pos, q.tri); q.move(np.sin(a) * rr, y0 - depth * (1 - f) ** .75 - h * .2, np.cos(a) * rr); ps.append((q, 'cliff'))
    for i in range(int(radius(np.array([0.])).mean() * 1.1) + 8):
        a = i / (int(radius(np.array([0.])).mean() * 1.1) + 8) * TAU + r.uniform(-.1, .1); rr = radius(np.array([a]))[0]
        w = r.uniform(.35, .95); q = rock((w, w * r.uniform(.5, .9), w), seed * 90 + i, 3); up = smooth(.2, .8, q.nrm[:, 1])[:, None]; q.tint(lerp(np.array(base), np.array([.62, .82, .42]), up * .8 * moss)); q.move(np.sin(a) * (rr - .1), y0 + .15 + r.uniform(-.1, .1), np.cos(a) * (rr - .1)); ps.append((q, 'boulder'))
    for p, m in ps: p.move(cx, cy, cz); sc.add(p, m, 'vl', group, anchor=anchor)


# ---- 真ん中の木 ---------------------------------------------------------------------------------
def tree(sc, nav):
    y = np.linspace(.32, 9.6, 26); tr = np.stack([.16 * np.sin(y * .55) * smooth(.4, 4, y), y, .14 * np.cos(y * .47 + .6) * smooth(.4, 4, y)], 1)
    def clear(p):
        p = p.copy(); r = np.hypot(p[0], p[2])
        lim = 6.6 if p[1] < 9.5 else np.interp(p[1], [9.5, 11, 12.5, 13.6, 14.4], [6.4, 5.6, 4.6, 3.3, 2.35]) if p[1] < 15.6 else 5.2
        if r > lim: p[[0, 2]] *= lim / r
        if p[1] < 6.0: p[1] = 6.0 + (p[1] - 6.0) * .2
        return p
    parts, lv, tips = grow_tree(5, tr, .62, gens=4, n0=9, length=4.4, spread=.62, up=.42, clear=clear, leaf_every=.13, leaf_from=2, flare=1.9, ratio=.50)
    # 天窓から抜ける梢
    y2 = np.linspace(9.2, 16.6, 12); tr2 = np.stack([tr[-1, 0] + .2 * np.sin(y2 - 9.2), y2, tr[-1, 2] + .25 * np.sin((y2 - 9.2) * .7)], 1)
    parts.append(tube(tr2, np.linspace(.27, .10, 12), n=12, uv=(2, .45)))
    r = np.random.default_rng(3)
    for i in range(9):
        a = i * 2.4; k = r.integers(8, 12); p0 = tr2[min(k, 11)]; d = norm(np.array([np.sin(a), .55, np.cos(a)])); L = r.uniform(2.0, 3.1); q = [p0]
        for j in range(6): d = norm(d + r.normal(size=3) * .16 + np.array([0, .05, 0])); q.append(q[-1] + d * L / 6)
        q = np.array(q); parts.append(tube(q, np.linspace(.085, .022, 7), n=6, uv=(1, .45))); tips = np.concatenate([tips, q[-1:]])
        L2 = []
        for j in range(3):
            i0 = r.integers(2, 7); dd = norm(d + r.normal(size=3) * .7); s = np.array([q[i0] + dd * t for t in np.linspace(0, L * .5, 5)]); parts.append(tube(s, np.linspace(.03, .012, 5), n=5, uv=(1, .45))); L2.append(s)
        for s in [q[2:]] + L2:
            for m in range(16): f = r.uniform(0, len(s) - 1.001); c = lerp(s[int(f)], s[int(f) + 1], f % 1); lv = np.concatenate([lv, [[*c, *norm(r.normal(size=3) + np.array([0, .5, 0])), r.uniform(.8, 1.3)]]])
    # 根
    for i in range(7):
        a = i / 7 * TAU + .3; L = np.linspace(0, 1, 9); q = polar(a + .5 * np.sin(L * 2.4 + i), .35 + 1.25 * L, .62 * (1 - L) ** 2.2 + .40 - .10 * L); parts.append(tube(q, .17 * (1 - L) ** .6 + .015, n=9, uv=(1, .45)))
    sc.add(parts, 'bark', 'vl'); sc.inst['tree_leaves'] = lv; sc.inst['tree_tips'] = tips
    # らせんの本棚：15 冊ぶん
    n = 15; turns = 1.42; seg = 64; T = np.linspace(-.02, 1.02, seg); A = -T * turns * TAU + .30; Y = .98 + 2.95 * T
    def trunk_r(y): return np.interp(y, [.3, .9, 1.6, 3, 5], [1.30, .82, .66, .56, .50])
    r0 = trunk_r(Y) - .10; r1 = r0 + .52; prof = lambda q0, q1: None
    # 板（上・前・下）
    c0 = np.stack([np.interp(Y, tr[:, 1], tr[:, 0]), 0 * Y, np.interp(Y, tr[:, 1], tr[:, 2])], 1)
    def rail(rr, yy): return polar(A, rr, Y + yy) + c0
    P = np.stack([rail(r0, 0), rail(lerp(r0, r1, .5), 0), rail(r1 - .012, 0), rail(r1, -.012), rail(r1, -.045), rail(r1 - .012, -.057), rail(r0, -.057)], 1); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(rail(r1, 0), axis=0), axis=1))])
    g = grid(P, np.stack(np.broadcast_arrays(L[:, None] / 1.6, np.array([0, .26, .5, .515, .55, .565, .9])[None] / 1.6), -1), flip=True); orient(g, np.broadcast_to((polar(A, (r0 + r1) / 2, Y - .028) + c0)[:, None], P.shape)); sc.add(hard(g, 40), 'oak', 'vl')
    slots = []
    for i in range(n):
        t = (i + .5) / n; a = -t * turns * TAU + .30; yy = .98 + 2.95 * t; rr = np.interp(yy, Y, r1); c = np.array([np.interp(yy, tr[:, 1], tr[:, 0]), 0, np.interp(yy, tr[:, 1], tr[:, 2])])
        slots.append((*(polar(a, rr - .17, yy) + c), a))
        # 支えの腕木
        q = np.linspace(0, 1, 7); br = np.stack([polar(a + .10, rr - .06 - .40 * s, yy - .06 - .34 * s ** 1.6) + c for s in q]); sc.add(tube(br, np.linspace(.020, .034, 7), n=7, uv=(.3, .5)), 'oak', 'vl')
        # 空き段を示す真鍮の小皿
        d = lathe([(.0, .004), (.055, .004), (.066, .010), (.070, .004), (.068, 0)][::-1], n=20, uv=(.5, 1)); sc.add(d.move(*(polar(a, rr - .17, yy + .001) + c)), 'brass', 'vl')
    sc.data['slots'] = slots
    sc.touch('tree', 'tree', (0, 1.6, 0), cyl=(1.05, 3.2), stand=polar(.35, 2.75))


# ---- 家具 ---------------------------------------------------------------------------------------
def turned_leg(h, r=.035):
    p = [(.7, 0), (.95, .02), (.6, .06), (.55, .10), (1, .22), (.62, .34), (.62, .38), (.9, .40), (.9, .43), (.6, .46), (.78, .70), (.6, .84), (1, .86), (1, 1)]
    return lathe(np.array(p) * np.array([r, h]), n=12, uv=(.2, np.linspace(0, h, len(p))))


def table(w, d, h):
    ps = [rbox(w, .045, d, .012, seg=(5, 1, 3)).move(0, h - .022, 0), rbox(w - .16, .09, .03, .004).move(0, h - .09, d / 2 - .09), rbox(w - .16, .09, .03, .004).move(0, h - .09, -d / 2 + .09), rbox(.03, .09, d - .16, .004).move(w / 2 - .09, h - .09, 0), rbox(.03, .09, d - .16, .004).move(-w / 2 + .09, h - .09, 0)]
    for x in (-1, 1):
        for z in (-1, 1): ps.append(turned_leg(h - .05).move(x * (w / 2 - .09), 0, z * (d / 2 - .09)))
    return join(ps)


def chair():
    s = .42; ps = [rbox(s, .035, s, .012).move(0, .40, 0)]
    for x in (-1, 1):
        ps.append(turned_leg(.39, .024).move(x * (s / 2 - .035), 0, s / 2 - .035)); q = np.linspace(0, 1, 9); ps.append(tube(np.stack([np.full(9, x * (s / 2 - .03)), q * .95, -s / 2 + .03 - .10 * np.clip(q - .42, 0, 1) ** 1.2], 1), np.full(9, .019), n=8, uv=(.12, .6)))
    a = np.linspace(-1, 1, 11); ps.append(sweep([(-.012, -.055), (.012, -.055), (.012, .055), (-.012, .055), (-.012, -.055)], np.stack([a * (s / 2 - .02), .90 + .05 * np.cos(a * np.pi / 2), np.full(11, -s / 2 - .055)], 1), uv=(.6, .6)))
    for x in (-.10, 0, .10): ps.append(tube(np.stack([np.full(5, x), np.linspace(.41, .88, 5), np.linspace(-s / 2 + .03, -s / 2 - .05, 5)], 1), np.array([.009, .012, .014, .012, .009]), n=7, uv=(.1, .6)))
    cu = rbox(s - .05, .06, s - .05, .028); return join(ps), cu.move(0, .445, 0)


def open_book(w=.24, h=.32, th=.035):
    """開いた本（頁の丸み、表紙）。XZ 平面、上が -Z"""
    n = 13; u = np.linspace(0, 1, n); ps = []
    prof = th * (.30 + .70 * np.sin(np.clip(u * 1.15, 0, 1) * np.pi) ** .6 * (1 - u * .35)) * (1 - .0 * u); prof[0] = th * .25; prof[-1] = th * .30
    for s in (1, -1):
        X = s * u * w; P = np.stack(np.broadcast_arrays(X[:, None], prof[:, None], np.linspace(-h / 2, h / 2, 4)[None]), -1); ps.append(('paper', grid(P, np.stack(np.broadcast_arrays(u[:, None], np.linspace(1, 0, 4)[None]), -1), flip=s > 0)))
        for z, f in ((h / 2, s > 0), (-h / 2, s < 0)):
            P = np.stack([np.stack([X, np.full(n, .006), np.full(n, z)], 1), np.stack([X, prof, np.full(n, z)], 1)], 1); ps.append(('paper', grid(P, np.stack([np.stack([u, 0 * u], 1), np.stack([u, 0 * u + .06], 1)], 1), flip=not f)))
        P = np.array([[(s * w, .006, -h / 2), (s * w, prof[-1], -h / 2)], [(s * w, .006, h / 2), (s * w, prof[-1], h / 2)]]); ps.append(('paper', grid(P, np.zeros((2, 2, 2)) + .02, flip=s < 0)))
        c = rbox(w + .012, .006, h + .02, .002).move(s * (w + .012) / 2, .003, 0); ps.append(('leather', c))
    return ps


def candle_lamp():
    """卓上ランプ：真鍮の足とすりガラスの球"""
    b = lathe([(.085, 0), (.085, .012), (.060, .024), (.022, .034), (.016, .06), (.026, .075), (.014, .09), (.012, .20), (.022, .21), (.040, .222), (.042, .232), (.02, .236)], n=24, uv=(.8, 1)); g = ball(.075, 24, 14, 1.08).move(0, .305, 0); return b, g


def sconce():
    q = np.linspace(0, 1, 13); arm = np.stack([0 * q, -.16 * np.sin(q * np.pi) + .02 * q, .02 + .22 * q], 1); pl = lathe([(.0, .03), (.05, .025), (.07, .010), (.07, 0)][::-1], n=20, uv=(.5, 1)).tilt((1, 0, 0), np.pi / 2)
    cup = lathe([(.014, -.03), (.02, -.01), (.050, .012), (.056, .026), (.03, .03)], n=20, uv=(.5, 1)).move(0, .02, .24); return join([tube(arm, np.full(13, .012), n=8, uv=(.1, 1)), pl, cup]), ball(.075, 24, 14, 1.1).move(0, .125, .24)


def furniture(sc, nav):
    d45 = np.pi / 4
    # 絨毯
    def rug(mat, w, l, pos, yaw):
        X, Z = np.meshgrid(np.linspace(-w / 2, w / 2, 13), np.linspace(-l / 2, l / 2, 19), indexing='ij'); Yy = .016 + .006 * fbm3(np.stack([X, 0 * X, Z], -1) * 1.6 + yaw * 9, 3)
        E = np.minimum(w / 2 - np.abs(X), l / 2 - np.abs(Z)); Yy = np.where(E < .01, .004, Yy); g = grid(np.stack([X, Yy, Z], -1), np.stack([X / w + .5, .5 - Z / l], -1), flip=True); sc.add(g.turn(yaw).move(pos), mat, 'lm', density=1.2)
    for i, a in enumerate((d45, 3 * d45, 5 * d45, 7 * d45)): rug('rug_a', 2.4, 3.6, polar(a, 6.35), a)
    for a in (0, np.pi / 2, np.pi, np.pi * 1.5): rug('rug_b', 1.5, 4.6, polar(a, 7.3, .001), a)
    # 読書机 x2
    for i, a in enumerate((d45, 7 * d45)):
        c = polar(a, 6.9); yaw = a; sc.add(table(1.5, .82, .66).turn(yaw).move(c), 'oak'); nav.block_rect(c[0], c[2], .95, .62, yaw)
        for s, (dx, dz) in enumerate(((-.35, -.72), (.42, .70))):
            w, cu = chair(); y2 = 0 if s == 0 else np.pi; q = rot_y(v(dx, 0, dz), yaw) + c; [sc.add(p.turn(y2 + yaw + (.12 if s else -.1)).move(q), m, 'vl', tint=t) for p, m, t in ((w, 'oak', (.8, .72, .62)), (cu, 'velvet', (.45, .06, .09)))]; nav.block_disk(q[0], q[2], .34)
        b, g = candle_lamp(); lp = rot_y(v(.52, .66, -.18), yaw) + c; sc.add(b.move(lp), 'brass'); sc.add(g.move(lp), 'lampglass'); sc.lamps.append((*(lp + v(0, .305, 0)), 1.0, .075)); sc.touch(f'desklamp{i}', 'lamp', lp + v(0, .22, 0), r=.24, stand=rot_y(v(0, 0, -1.25), yaw) + c, lamp=len(sc.lamps) - 1)
        for m, p in open_book(): sc.add(p.turn(yaw + np.pi + .15).move(rot_y(v(-.18, .66, -.05), yaw) + c), m, 'vl', tint=(.30, .07, .05) if m == 'leather' else None)
        sc.touch(f'deskbook{i}', 'pagebook', rot_y(v(-.18, .72, -.05), yaw) + c, r=.30, stand=rot_y(v(-.1, 0, -1.25), yaw) + c)
        stack(sc, rot_y(v(.45, .66, .20), yaw) + c, 4, 60 + i, yaw)
    # 地球儀
    c = polar(3 * d45, 6.6); globe(sc, nav, c)
    # ひじ掛け椅子と床の燭台
    c = polar(5 * d45, 6.9); armchair(sc, c, 5 * d45 + np.pi); nav.block_disk(c[0], c[2], .62); sc.touch('armchair', 'chair', c + v(0, .5, 0), r=.62, stand=polar(5 * d45, 5.95), seat=(*polar(5 * d45, 6.86, .43), 5 * d45 + np.pi))
    stack(sc, polar(5 * d45 + .13, 6.9), 6, 71, .3); nav.block_disk(*polar(5 * d45 + .13, 6.9)[[0, 2]], .28)
    # 床の燭台
    for i, a in enumerate((d45 + .30, 3 * d45 - .30, 5 * d45 - .30, 7 * d45 - .30)):
        c = polar(a, 5.55); st = lathe([(.17, 0), (.17, .02), (.13, .045), (.04, .07), (.025, .12), (.034, .16), (.018, .20), (.016, .70), (.034, .73), (.016, .76), (.014, 1.18), (.03, 1.20), (.05, 1.23), (.02, 1.25)], n=20, uv=(.8, 1)); sc.add(st.move(c), 'brass')
        for j in range(4):
            aa = j / 4 * TAU; q = np.linspace(0, 1, 9); arm = np.stack([.22 * q, 1.12 - .10 * np.sin(q * np.pi) + .06 * q, 0 * q], 1); arm = rot_y(arm, aa) + c; sc.add(tube(arm, np.full(9, .008), n=6, uv=(.1, 1)), 'brass'); e = arm[-1]
            sc.add(lathe([(.03, -.005), (.034, .006), (.012, .008)], n=12, uv=(.2, 1)).move(e), 'brass'); sc.add(ball(.046, 16, 10, 1.15).move(e + v(0, .055, 0)), 'lampglass')
        sc.lamps.append((c[0], 1.25, c[2], 1.1, .20)); nav.block_disk(c[0], c[2], .26); sc.touch(f'candle{i}', 'lamp', c + v(0, .95, 0), cyl=(.30, 1.5), base=c, stand=polar(a, 4.75), lamp=len(sc.lamps) - 1)
    # はしご（レールつき、動く）
    a = 2 * BAY; pivot = polar(a, 7.86); L = []
    for x in (-.21, .21): q = np.linspace(0, 1, 5); L.append(tube(np.stack([np.full(5, x), .07 + 3.55 * q, .30 - .52 * q], 1), np.full(5, .020), n=8, uv=(.12, .6)))
    for i in range(11): q = (i + 1) / 12; L.append(tube(np.stack([np.linspace(-.21, .21, 3), np.full(3, .07 + 3.55 * q), np.full(3, .30 - .52 * q)], 1), np.full(3, .013), n=7, uv=(.08, .6)))
    lad = join(L); wh = join([ball(.05, 14, 8).scale(1).move(x, .05, .30) for x in (-.21, .21)] + [tube(np.stack([np.linspace(-.30, .30, 3), np.full(3, 3.60), np.full(3, -.215)], 1), np.full(3, .014), n=7, uv=(.1, 1))])
    sc.node('ladder', pivot, a + np.pi, [(lad, 'oak'), (wh, 'brass')]); sc.touch('ladder', 'ladder', pivot + v(0, 1.5, 0), box=(.36, 1.8, .32), yaw=a, stand=polar(a, 6.9), node='ladder')
    rl = np.linspace(-1.75, 1.75, 9); sc.add(tube(rot_y(np.stack([rl, np.full(9, 3.60), np.full(9, .245)], 1), a + np.pi) + polar(a, 8.38), np.full(9, .012), n=7, uv=(.1, 1)), 'brass')
    # 書見台の大きな本
    c = polar(0, 3.15); lec = join([rbox(.62, .10, .46, .015).move(0, .05, 0), lathe([(.13, .10), (.13, .14), (.07, .20), (.055, .30), (.085, .40), (.05, .52), (.05, .70), (.11, .78), (.12, .82)], n=20, uv=(.4, 1 / 1.6))]); sc.add(lec.move(c), 'walnut')
    tp = rbox(.78, .03, .56, .008, seg=(4, 1, 2)).move(0, 0, 0); lip = rbox(.78, .04, .03, .008).move(0, .03, .27); sc.add(join([tp, lip]).tilt((1, 0, 0), .42).move(c + v(0, .90, 0)), 'walnut'); nav.block_disk(c[0], c[2], .46)
    parts = [(p.tilt((1, 0, 0), .42).move(0, 0, 0), m) for m, p in open_book(.34, .46, .055)]; sc.node('bigbook', c + v(0, .925, .0), 0, [(p.tint((.05, .07, .20)) if m == 'leather' else p, m) for p, m in parts]); sc.touch('bigbook', 'storybook', c + v(0, .95, 0), r=.48, stand=polar(0, 4.15), node='bigbook')
    # 積まれた本（一段ずつ崩れる）
    c = polar(10.9 * BAY, 7.2)
    # 花台
    for i, k in enumerate((1, 5, 7, 11)):
        a = (k + .5 * (1 if k in (1, 7) else -1)) * BAY
    garden_props(sc, nav); lawn(sc); birds_place(sc, nav)


def stack(sc, base, n, seed, yaw=0.0):
    r = np.random.default_rng(seed); y = base[1]; out = []
    for i in range(n):
        t = r.uniform(.03, .055); h = .27 - i * .012 + r.uniform(-.01, .01); out.append((base[0] + r.uniform(-.012, .012), y + t / 2, base[2] + r.uniform(-.012, .012), yaw + r.uniform(-.3, .3), np.pi / 2, t, h, .19, r.integers(0, 16), 0, -1)); y += t
    b = np.array(out, float); sc.inst['loose_books'] = np.concatenate([sc.inst['loose_books'], b]) if 'loose_books' in sc.inst else b


def globe(sc, nav, c):
    base = [turned_leg(.40, .032).move(.19 * np.cos(a), 0, .19 * np.sin(a)) for a in np.arange(3) * TAU / 3 + .5]
    rg = lathe([(.30, .40), (.36, .40), (.365, .415), (.36, .43), (.30, .43), (.295, .415), (.30, .40)], n=36, uv=(1, 1 / 1.6)); sc.add(join(base + [rg]).move(c), 'walnut')
    a = np.linspace(0, TAU, 41); mer = tube(np.stack([np.cos(a) * .315, np.sin(a) * .315 + .46, 0 * a], 1), np.full(41, .009), n=6, uv=(.1, 1), up=(0, 0, 1)); sc.add(mer.move(c), 'brass')
    b = ball(.285, 48, 30); b.uv = b.uv / np.array([b.uv[:, 0].max(), b.uv[:, 1].max()]); sc.node('globe', c + v(0, .46, 0), 0, [(b, 'globe')]); sc.touch('globe', 'globe', c + v(0, .46, 0), r=.42, stand=c * (1 - 1.05 / np.hypot(c[0], c[2])), node='globe'); nav.block_disk(c[0], c[2], .48)


def armchair(sc, c, yaw):
    ps = [rbox(.74, .20, .66, .05).move(0, .30, 0), rbox(.62, .12, .56, .055).move(0, .43, .04)]
    b = rbox(.72, .74, .16, .07, seg=(4, 4, 1)); b.pos[:, 2] += -.10 * (b.pos[:, 1] + .37) ; b.pos[:, 1] += .05 * np.cos(b.pos[:, 0] / .36 * 1.4) * (b.pos[:, 1] > 0); ps.append(b.move(0, .78, -.30))
    for x in (-1, 1): ps.append(rbox(.14, .30, .62, .06).move(x * .37, .54, -.02))
    sc.add(join(ps).turn(yaw).move(c), 'velvet', 'vl', tint=(.055, .16, .15)); lg = join([turned_leg(.20, .03).move(x * .30, 0, z * .26) for x in (-1, 1) for z in (-1, 1)]); sc.add(lg.turn(yaw).move(c), 'walnut')


def garden_props(sc, nav):
    # 種の鉢（鳥の餌場）：低い石の水盤。まわりが広く空いている
    c = v(0, 0, 18.7)
    bowl = join([lathe([(.30, 0), (.30, .08), (.20, .14), (.13, .22), (.12, .40), (.17, .48), (.44, .60), (.50, .68), (.52, .72)], n=40, uv=(1, np.linspace(.72, .98, 9))), lathe([(.52, .72), (.49, .735), (.45, .70), (.30, .63), (.0, .60)], n=40, uv=(1, np.linspace(.8, .9, 5)))])
    sc.add(bowl.move(c), 'trim'); sc.add(lathe([(.455, .698), (.38, .722), (.28, .742), (.14, .757), (.0, .762)], n=32, uv=(2, 1)).tint((.22, .19, .17)).move(c), 'seed')
    r = np.random.default_rng(12); O = np.array([(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)], float); OT = np.array([(0, 2, 4), (4, 2, 1), (1, 2, 5), (5, 2, 0), (4, 3, 0), (1, 3, 4), (5, 3, 1), (0, 3, 5)])[:, ::-1]; ps = []; cols = [(.70, .46, .16), (.86, .66, .30), (.16, .12, .10), (.52, .27, .13), (.92, .82, .60)]
    for i in range(620):
        q = .435 * np.sqrt(r.random()); a = r.uniform(0, TAU); k = r.integers(0, 5); sz = np.array([(.020, .009, .012), (.013, .011, .012), (.022, .008, .012), (.017, .009, .011), (.021, .008, .013)][k]) * r.uniform(.85, 1.2); w = Patch(O * sz, O, O[:, :2] * .02, OT).tilt((0, 0, 1), r.normal() * .5).tilt((1, 0, 0), r.normal() * .4).turn(r.uniform(0, TAU)); ps.append(w.tint(np.array(cols[k]) * r.uniform(.8, 1.15)).move(np.sin(a) * q, .762 - .062 * (q / .455) ** 1.7 + .004 + r.random() * .008, np.cos(a) * q))
    sc.add(join(ps).move(c), 'plainseed'); nav.block_disk(c[0], c[2], .62)
    sc.touch('seedbowl', 'seeds', c + v(0, .6, 0), r=.62, stand=c + v(0, 0, 1.15))
    # 鐘
    c = polar(.40, 16.6); posts = [tube(np.stack([np.full(6, x), np.linspace(0, 2.03, 6), np.full(6, 0)], 1), np.linspace(.055, .042, 6), n=9, uv=(.3, .6)) for x in (-.55, .55)]
    q = np.linspace(-1, 1, 11); posts.append(tube(np.stack([q * .72, 1.98 + .12 * np.cos(q * np.pi / 2), 0 * q], 1), np.full(11, .048), n=9, uv=(.3, .6))); 
    for x in (-1, 1): posts.append(tube(np.stack([x * np.linspace(.54, .22, 5), np.linspace(1.55, 2.085, 5), np.zeros(5)], 1), np.full(5, .025), n=7, uv=(.2, .6))); posts.append(ball(.0482, 14, 9).move(x * .72, 1.98, 0))   # 梁の中まで伸ばし、梁の端は丸く閉じる
    sc.add(join(posts).turn(.40).move(c), 'oak'); nav.block_rect(c[0], c[2], .72, .30, .40)
    bell = lathe([(.235, -.46), (.225, -.44), (.185, -.36), (.155, -.24), (.140, -.12), (.10, -.045), (.03, -.02), (.02, 0)], n=36, uv=(1.4, 1)); bi = lathe([(.215, -.455), (.17, -.35), (.135, -.12), (.02, -.05)], n=36, uv=(1.4, 1), flip=True); lip = lathe([(.215, -.455), (.235, -.46)], n=36, uv=(1, 1)); cl = join([ball(.045, 14, 10).move(0, -.42, 0), tube(v([0, -.40, 0], [0, -.2, 0], [0, -.05, 0]), np.full(3, .010), n=6, uv=(.05, 1))])
    lp = tube(np.stack([np.zeros(9), .03 + .04 * np.sin(np.linspace(0, TAU, 9)), .04 * np.cos(np.linspace(0, TAU, 9))], 1), np.full(9, .010), n=6, uv=(.05, 1), up=(1, 0, 0))
    sc.node('bell', c + v(0, 2.02, 0), .40, [(join([bell, bi, lip, lp]), 'brass')]); sc.node('clapper', c + v(0, 2.02, 0), .40, [(cl, 'brass')]); sc.touch('bell', 'bell', c + v(0, 1.7, 0), r=.48, stand=c + rot_y(v(0, 0, 1.0), .40), node='bell')
    # 石のベンチ
    c = polar(-.42, 16.4); be = rbox(1.5, .11, .44, .03, seg=(4, 1, 1)); be.uv = be.uv * .4 + np.array([0, .8]); sc.add(be.move(0, .43, 0).turn(-.42 + np.pi).move(c), 'trim')
    for x in (-.52, .52): lg = rbox(.20, .38, .36, .03); lg.uv = lg.uv * .4 + np.array([0, .8]); sc.add(lg.move(x, .19, 0).turn(-.42 + np.pi).move(c), 'trim')
    nav.block_rect(c[0], c[2], .85, .34, -.42); sc.touch('bench', 'chair', c + v(0, .4, 0), box=(.78, .42, .34), yaw=-.42, stand=c + rot_y(v(0, 0, -1.0), -.42) * -1 * 1.0, seat=(*(c + v(0, .48, 0)), -.42 + np.pi))
    # 入口の壺
    urn = join([lathe([(.20, 0), (.20, .06), (.11, .12), (.09, .18), (.15, .24), (.30, .44), (.33, .62), (.29, .74), (.34, .80), (.36, .84)], n=32, uv=(1, np.linspace(.72, .98, 10))), lathe([(.36, .84), (.30, .84), (.28, .76), (0, .76)], n=32, uv=(1, .1))])
    for s in (-1, 1):
        for a in (0, np.pi / 2, np.pi, np.pi * 1.5):
            c = polar(a + s * .205, 11.0); sc.add(urn.copy().move(c), 'trim'); nav.block_disk(c[0], c[2], .42); sc.inst.setdefault('urns', []).append((c[0], .78, c[2]))


def birds_place(sc, nav):
    """とまり木の輪（真鍮。鎖で天井から下がる）、ふくろうの止まり木、止まれる場所の一覧"""
    R = 2.75; ps = []; a = np.linspace(0, TAU, 97); ps.append(tube(polar(a, R), np.full(97, .040), n=10, uv=(.3, 1))); ps.append(tube(polar(a, R, -.17), np.full(97, .018), n=7, uv=(.2, 1)))
    for i in range(48): t = i / 48 * TAU; ps.append(tube(np.array([polar(t, R, -.03), polar(t + .02, R + .012, -.10), polar(t, R, -.165)]), np.full(3, .008), n=5, uv=(.1, 1)))
    for i in range(4):
        t = i / 4 * TAU + np.pi / 4; ps.append(ball(.095, 18, 12).move(polar(t, R, 0))); ps.append(lathe([(.0, -.40), (.018, -.385), (.035, -.33), (.016, -.28), (.012, -.17)], n=12, uv=(.2, 1)).move(polar(t, R)))
        # 鎖：楕円の輪をつなぐ
        L = 11.0; m = 80; d = norm(polar(t, 2.9 - R, L)); e = np.linspace(0, TAU, 8)
        for j in range(m): c = polar(t, R, .09) + d * (L * (j + .5) / m); u = polar(t + (np.pi / 2 if j % 2 else 0), 1.0); ps.append(tube(c + u * (np.cos(e) * .034)[:, None] + d * (np.sin(e) * .086)[:, None], np.full(8, .0085), n=3, uv=(.1, 1)))
    sc.node('ring', (0, 4.75, 0), 0, [(join(ps), 'brass')]); ps = []
    for i in range(4):   # 天窓の縁に残る鎖。輪が下がっても上が切れない
        t = i / 4 * TAU + np.pi / 4; d = norm(polar(t, .15, 11.0)); e = np.linspace(0, TAU, 8)
        for j in range(60, 80): c = polar(t, R, 4.84) + d * (11.0 * (j + .5) / 80); u = polar(t + (np.pi / 2 if j % 2 else 0), 1.0); ps.append(tube(c + u * (np.cos(e) * .034)[:, None] + d * (np.sin(e) * .086)[:, None], np.full(8, .0085), n=3, uv=(.1, 1)))
    sc.add(join(ps), 'brass')
    c = polar(-.74, 3.45); st = join([lathe([(.19, 0), (.19, .03), (.14, .06), (.055, .10), (.035, .18), (.05, .24), (.030, .32), (.028, .78), (.045, .84), (.030, .90), (.034, .97), (.0, .985)], n=24, uv=(.5, .6)), tube(np.stack([np.linspace(-.24, .24, 9), .985 + .012 * np.cos(np.linspace(-3, 3, 9)), np.zeros(9)], 1), np.interp(np.linspace(0, 1, 9), [0, .1, .9, 1], [.030, .022, .022, .030]), n=10, uv=(.2, .6))]); sc.add(st.turn(-.74).move(c), 'walnut'); nav.block_disk(c[0], c[2], .24); sc.data['owl'] = [(c[0], 1.0, c[2], -.74 + .25)]; sc.touch('owl', 'owl', c + v(0, 1.22, 0), r=.34, stand=polar(-.74, 4.35))
    P = []; r = np.random.default_rng(6); arc = lambda R, y, a0, a1, n, z, inw: [P.append((*polar(t, R, y), t + (np.pi if r.random() < inw else 0), z)) for t in np.linspace(a0, a1, n)]
    arc(8.14, 5.42 + .785, 0, TAU * 59 / 60, 60, 0, .8); gap = 1.25 / RT; S = .56
    for a0, a1 in ((S, np.pi / 2 - gap), (np.pi / 2 + gap, np.pi - gap), (np.pi + gap, np.pi * 1.5 - gap), (np.pi * 1.5 + gap, TAU - S)): arc(RT, .745, a0 + .05, a1 - .05, 13, 1, .5)
    arc(10.45, 10.14 + .705, 0, TAU * 71 / 72, 72, 2, .3)
    c = polar(.40, 16.6); [P.append((*(c + rot_y(v(q * .7, 2.026 + .12 * np.cos(q * 1.57), 0), .40)), .40 + (np.pi if i % 2 else 0), 1)) for i, q in enumerate(np.linspace(-1, 1, 6))]; b = v(0, 0, 18.7); [P.append((*(b + polar(t, .505, .735)), t + np.pi, 6)) for t in np.arange(8) / 8 * TAU]
    for q in sc.inst['urns']: P.append((q[0] + .33, .84, q[2], r.uniform(0, TAU), 1))
    sc.data['perch'] = P


def lawn(sc):
    r = np.random.default_rng(8); g, fl = [], []; beds = [(-.36, 19.6), (.34, 20.4), (-1.25, 14.0), (2.2, 13.95)]
    while len(g) < 5200:
        a = r.uniform(-np.pi, np.pi) if r.random() < .35 else r.normal() * .34; R1 = float(island_radius(a)); d = np.sqrt(r.uniform(13.25 ** 2, (R1 - .15) ** 2)); x, z = np.sin(a) * d, np.cos(a) * d
        if z > 0 and abs(x) < 1.25 or np.hypot(x, z - 18.7) < 2.5: continue
        if any(abs((a - k * np.pi / 2 + np.pi) % TAU - np.pi) < .12 for k in (1, 2, 3)): continue
        if r.random() > .55 + .45 * smooth(1.6, 4, abs(x)): continue
        g.append((x, .05 - YDROP * max(0, ((d - 13.04) / (R1 - 13.04) - .90) / .10) ** 2, z, r.uniform(.45, 1.0), r.uniform(0, TAU), 0))
    for a in np.linspace(-np.pi, np.pi, 620): # 縁から垂れる草
        a = a + r.normal() * .01; R1 = float(island_radius(a)); q = r.random(); d = R1 - .02 - .75 * q
        if abs(np.sin(a) * d) < 1.0 and np.cos(a) > 0 or any(abs((a - k * np.pi / 2 + np.pi) % TAU - np.pi) < .10 for k in (1, 2, 3)): continue
        g.append((np.sin(a) * d, .05 - YDROP * max(0, ((d - 13.04) / (R1 - 13.04) - .90) / .10) ** 2, np.cos(a) * d, r.uniform(.6, 1.15), r.uniform(0, TAU), 0))
    # 小道のふち：石の切れ目に草がかぶさる
    for i in range(900):
        z = r.uniform(13.1, 21.5); s = r.choice([-1, 1]); x = s * (1.20 + .10 * np.sin(z * 2.3 + s) + r.normal() * .13); d = np.hypot(x, z - 18.7)
        if d < 2.5: k = r.uniform(0, TAU); q = 2.38 + r.normal() * .12 + .08 * np.sin(k * 5); x, z = np.sin(k) * q, 18.7 + np.cos(k) * q
        if abs(x) < .98 and z < 21.0: continue
        g.append((x, .035, z, r.uniform(.42, .85), r.uniform(0, TAU), 0))
    for i in range(110): g.append((r.uniform(-1.15, 1.15), .03, 21.38 + r.normal() * .07, r.uniform(.4, .8), r.uniform(0, TAU), 0))
    sc.inst['grass_base'] = np.array(g)
    for b, (a, d) in enumerate(beds):
        c = polar(a, d); k = 1.15 if d > 16 else .72
        for i in range(24): q = .20 * np.sqrt(i + .5) * k; t = i * 2.39996; fl.append((c[0] + np.cos(t) * q, .05, c[2] + np.sin(t) * q, r.uniform(.8, 1.2), r.uniform(0, TAU), b + 7, i, r.uniform(0, 1)))
        sc.touch(f'bed{b + 7}', 'flowers', c + v(0, .25, 0), r=.95 * k + .1, stand=c + (polar(a, -1.45) if d > 16 else polar(a, 12.2) - c), bed=b + 7)
    sc.inst['flowers'] = np.array(fl)


def lamps(sc):
    b, g = sconce(); cols = [(k + .5) * BAY for k in range(12)]
    for i, a in enumerate(cols):
        T = lambda p: p.copy().turn(a + np.pi).move(polar(a, 8.47, 2.75)); sc.add(T(b), 'brass'); sc.add(T(g), 'lampglass'); q = polar(a, 8.23, 2.875); sc.lamps.append((*q, 1.35, .075)); sc.touch(f'sconce{i}', 'lamp', q, r=.30, stand=polar(a - .2618 if i in (1, 10) else a, 7.3), lamp=len(sc.lamps) - 1)
    for a in (0, np.pi / 2, np.pi, np.pi * 1.5):  # 外の入口
        for s in (-1, 1):
            aa = a + s * .245; sc.add(b.copy().turn(aa).move(polar(aa, 10.24, 2.6)), 'brass'); sc.add(g.copy().turn(aa).move(polar(aa, 10.24, 2.6)), 'lampglass'); q = polar(aa, 10.48, 2.725); sc.lamps.append((*q, 1.0, .075))

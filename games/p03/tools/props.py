# 里の家と道具。使い方: python props.py <assets> [名前...]   （名前を省くと全部）
import sys; from geo import *
GLOW = 12  # 夜に内側から灯る障子紙
W0, W1, W2, W3 = (.62, .54, .47), (.80, .72, .63), (.42, .36, .31), (1.02, .95, .85)
GRN, YEL, IRON = lin([.42, .54, .24]), lin([.74, .66, .38]), lin([.20, .20, .22]); r = np.random.default_rng(3)
def pole(m, a, b, rad=.045, col=YEL, node=.32, seg=8, layer=TAKE):  # 竹の丸竿。節を盛る
    a, b = np.asarray(a, float), np.asarray(b, float); L = np.linalg.norm(b - a); n = max(int(L / node), 1); t, k, cc = [0], [1], [1]
    for i in range(1, n): q = i / n + r.normal(0, .02); t += [q - .012 / L, q, q + .012 / L]; k += [1, 1.10, 1]; cc += [.96, .62, 1.04]
    t.append(1); k.append(1); cc.append(1); t = np.array(t); m.tube(a + (b - a) * t[:, None], rad * np.array(k), seg, layer, col, (1, 1.5), var=.06); C = m.C[-3 if len(m.C) >= 3 else -1]; C *= np.repeat(np.array(cc), seg + 1)[:, None][:len(C)] if len(C) == len(t) * (seg + 1) else 1; return m
def rope(m, p, rad=.012, col=lin([.68, .56, .34]), seg=5): return m.tube(curve(p, 5), rad, seg, KAYA, col, (1, 6), var=.05)
def wrap(m, c, rad, d=(0, 1, 0), n=3, w=.012, col=lin([.36, .27, .17])):
    B = basis(d)
    for i in range(n): a = np.linspace(0, TAU, 11); m.tube(np.asarray(c) + (np.stack([np.cos(a) * rad, np.full(11, (i - (n - 1) / 2) * w * 1.7), np.sin(a) * rad], 1)) @ B.T, w * .55, 4, KAYA, col, cap=False)
def thatch(m, ex, ez, rx, y0, y1, th=.46, inx=.8, bulge=.24, nu=88, nv=20):
    def out(u, e=4.6): a = u * TAU; c, s = np.cos(a), np.sin(a); return np.sign(c) * np.abs(c) ** (2 / e), np.sign(s) * np.abs(s) ** (2 / e)
    def f(u, v):
        x, z = out(u); q = v ** .94; X = x * (ex + (rx - ex) * q); Z = z * (ez + (.10 - ez) * q); b = np.sin(np.pi * np.clip(v, 0, 1)) * bulge; nn = np.stack([x * .35, np.ones_like(x), z], -1); P = np.stack([X, y0 + (y1 - y0) * q ** 1.03 - .10 * np.abs(x) ** 6 * 0 + .10 * (np.abs(x) * np.abs(z)) ** 3 * (1 - v), Z], -1) + nn * b[..., None] * .7; w = noise3(P.reshape(-1, 3) * 1.7).reshape(X.shape) * .05 + noise3(P.reshape(-1, 3) * 6).reshape(X.shape) * .018; return P + nn * w[..., None] * (1 - v ** 6)[..., None]
    def cf(u, v): P = f(u, v).reshape(-1, 3); n = np.clip(noise3(P * .9) * .5 + .5, 0, 1); g = np.clip((noise3(P * 1.6 + 9) - .12) * 2.2, 0, 1) * np.clip(v.ravel() * 1.3 + .15, 0, 1); c = (.62 + .40 * n)[:, None] * np.array([1.0, .95, .86]); return (c * (1 - g[:, None]) + g[:, None] * np.array([.50, .66, .28]) * .85).reshape(*u.shape, 3)
    m.grid(f, nu, nv, KAYA, uv=(26, 5.2), flip=True, colf=cf)
    def edge(u, v): x, z = out(u); a = f(u, np.zeros_like(u)); lip = np.sin(v * np.pi) * .035; jag = noise3(np.stack([u * 220, v * 2, u * 0], -1).reshape(-1, 3)).reshape(u.shape) * .02 * v; return np.stack([a[..., 0] - x * (.10 * v - lip) , a[..., 1] - th * v + jag, a[..., 2] - z * (.10 * v - lip)], -1)
    m.grid(edge, nu * 2, 4, KAYA, uv=(60, .5), flip=False, colf=lambda u, v: np.repeat((.52 + .30 * (1 - v) + .10 * np.sin(v * 9))[..., None], 3, -1) * np.array([1, .92, .78]))
    def und(u, v): a = edge(u, np.ones_like(u)); return a * np.array([1, 1, 1]) - np.stack([a[..., 0] * v * inx, -v * .55, a[..., 2] * v * inx], -1)
    m.grid(und, nu, 3, KAYA, (.34, .30, .24), (30, 2), flip=False)
def shoji(m, c, w, h, nx=3, ny=5, lit=True):
    c = np.asarray(c, float); m.box(c, (w - .05, h - .05, .012), GLOW if lit else SHIKKUI, (.98, .95, .86), .002, var=0)
    for x in (-w / 2 + .025, w / 2 - .025): m.box(c + (x, 0, 0), (.05, h, .036), WOOD, W0, .006)
    for y in (-h / 2 + .03, h / 2 - .03): m.box(c + (0, y, 0), (w, .06, .034), WOOD, W0, .006)
    m.box(c + (0, -h / 2 + .20, .002), (w - .08, .30, .02), WOOD, W1, .004)
    for i in range(1, nx + 1): m.box(c + (-w / 2 + w * i / (nx + 1), .14, .008), (.014, h - .42, .018), WOOD, W0, .003)
    for j in range(1, ny + 1): m.box(c + (0, -h / 2 + .34 + (h - .42) * j / (ny + 1), .008), (w - .08, .014, .016), WOOD, W0, .003)
def stone(m, c, s, seed, col=(.92, .92, .9), tris=260, flat=0, k=1.6):
    f = lambda p: np.maximum(ell(p, (0, 0, 0), s) + fbm3(p / max(s) * k + seed * 3.1) * max(s) * .24 + np.abs(fbm3(p / max(s) * 1.1 + seed)) * max(s) * .16, (p[:, 1] - s[1] * flat) if flat else -1e3); e = max(s) * 1.35; V, F, N = field(f, [-e] * 3, [e] * 3, max(s) / 13, tris); mo = np.clip((N[:, 1] - .45) * 1.6 + fbm3(V / max(s) * 2 + seed) * .9, 0, 1)[:, None]; C = np.asarray(col) * (1 - mo * .62) + np.array([.50, .58, .30]) * mo * .62; m.push(c); m.trimesh(V, F, N, IWA, C, .42 if max(s) > .4 else .9); return m.pop()
def daikon(m, a, b, n, col, L=.3, rad=.035, leaf=True):
    a, b = np.asarray(a, float), np.asarray(b, float); rope(m, [a, (a + b) / 2 - (0, .06, 0), b], .01)
    for i in range(n):
        q = a + (b - a) * (i + .5) / n - (0, .06 * np.sin(np.pi * (i + .5) / n), 0); l = L * r.uniform(.85, 1.15); m.tube([q - (0, .03, 0), q - (0, .06, 0), q - (0, l * .6, 0), q - (r.normal(0, .02), l, 0)], [.012, rad, rad * .9, .004], 7, NUNO, col, var=.08)
def firewood(m, c, w, h, d=.42):
    y = .05
    while y < h:
        x = -w / 2 + .05
        while x < w / 2 - .03: q = r.uniform(.045, .065); m.push(np.asarray(c) + (x, y, r.normal(0, .02))); a = r.random() * 6; m.tube([(0, 0, -d / 2), (0, 0, d / 2)], q, 6, SUGI, (.95, .9, .8), (1, 1), squash=lambda w_, t: np.where(np.cos(w_ - a) > .45, .62, 1.0)); [np.multiply(k, 1.0) for k in ()]; m.pop(); x += q * 1.85
        y += .098
M = {}
def model(f): M[f.__name__] = f; return f

@model
def house():
    m = Mesh(1); X, Z, fl = 3.9, 2.7, .52; xs = np.linspace(-X, X, 5)
    for i, x in enumerate(np.linspace(-X - .1, X + .1, 9)):
        for z in (Z + .95, -Z): stone(m, (x, .03, z), (.24, .13, .22), i + z, tris=70, flat=.6)
    m.box((0, .14, -.0), (X * 2 - .1, .3, Z * 2 - .1), ISHIGAKI, (.72, .7, .66), .03)
    m.box((0, fl - .04, -.0), (X * 2, .08, Z * 2), WOOD, W0)
    for x in xs:
        for z in (-Z, Z): m.box((x, 1.45, z), (.15, 2.75, .15), WOOD, W2, .02)
    for z in (-Z, Z): m.box((0, 2.52, z), (X * 2 + .5, .20, .16), WOOD, W2, .02); m.box((0, 2.06, z), (X * 2, .10, .10), WOOD, W2)
    for x in (-X, X): m.box((x, 2.52, 0), (.16, .20, Z * 2 + .4), WOOD, W2, .02); m.box((x, 1.45, 0), (.15, 2.75, .15), WOOD, W2, .02)
    def wall(c, w, ax):  # 荒壁＋腰板
        R = rot('y', np.pi / 2 if ax else 0); c = np.asarray(c, float); m.push(c, R); m.box((0, 1.62, 0), (w, 1.75, .07), ARAKABE, (1, .97, .9), .005, var=.03); n = max(int(w / .2), 1)
        for i in range(n): m.box((-w / 2 + w * (i + .5) / n, .68, .045), (w / n - .008, .58, .03), WOOD, W0, .006, var=.12); m.box((-w / 2 + w * (i + .5) / n, .68, -.045), (w / n - .008, .58, .03), WOOD, W0, .006, var=.12)
        for y in (.40, .98): m.box((0, y, .055), (w, .06, .05), WOOD, W2, .008); m.box((0, y, -.055), (w, .06, .05), WOOD, W2, .008)
        m.pop()
    for i in range(4): wall(((xs[i] + xs[i + 1]) / 2, 0, -Z), xs[1] - xs[0] - .14, 0)
    for x in (-X, X):
        for z in (-Z / 2, Z / 2): wall((x, 0, z), Z - .14, 1)
    m.push((X + .06, 1.55, .0 - Z / 2)); m.box((0, 0, 0), (.03, .62, .9), GLOW, (.95, .85, .62), .002)  # 連子窓
    for i in range(8): m.box((.03, 0, -.42 + i * .12), (.035, .66, .035), WOOD, W2, .005)
    for y in (-.36, .36): m.box((.03, y, 0), (.07, .07, 1.04), WOOD, W2, .01)
    m.pop()
    y = fl + .02; hh = 1.44
    for i, x in enumerate((-3.42, -2.46, -1.50)): shoji(m, (x, y + hh / 2 + .02, Z - .02 - .04 * (i % 2)), .97, hh)
    for i, x in enumerate((1.46, 2.42, 3.38)): shoji(m, (x, y + hh / 2 + .02, Z - .02 - .04 * (i % 2)), .97, hh)
    m.box((0, 1.0, -.5), (1.9, 1.5, .04), WOOD, (.16, .13, .11), .005)  # 開いた間口の奥
    m.box((0, fl + .03, .6), (2.0, .04, 2.0), KAGO, (.62, .66, .42), .004, uvs=.45); m.box((0, 2.28, Z), (X * 2, .34, .05), SHIKKUI, (.92, .87, .76), .004)
    n = 7
    for i in range(n): m.box((0, fl - .03, Z + .14 + i * .125), (X * 2 + .2, .045, .118), WOOD, W1, .008, var=.09)  # 縁側
    for x in np.linspace(-X, X, 5): m.box((x, .25, Z + .86), (.10, .50, .10), WOOD, W2, .015)
    m.box((0, fl - .1, Z + .90), (X * 2 + .2, .10, .07), WOOD, W2, .01)
    for x in (-X - .05, X + .05): m.box((x, 1.35, Z + .92), (.12, 2.5, .12), WOOD, W2, .018)
    stone(m, (0, .13, Z + 1.32), (.62, .22, .28), 4, tris=260, flat=.55)
    thatch(m, 5.15, 4.35, 2.75, 2.68, 6.35)
    m.tube([(x, 6.42 + .05 * np.cos(x * 1.1) , 0) for x in np.linspace(-3.05, 3.05, 12)], [.12, .26] + [.28] * 8 + [.26, .12], 12, KAYA, (.55, .48, .38), (2, .8))
    for x in np.linspace(-2.6, 2.6, 6):
        for sg in (-1, 1): m.beam((x, 6.95, sg * -.16), (x, 5.98, sg * .74), .11, .09, SUGI, (.8, .72, .62), .015)
        wrap(m, (x, 6.72, 0), .16, (1, 0, 0), 3, .022)
    for z, yy in ((-.40, 6.38), (.40, 6.38), (-.56, 6.12), (.56, 6.12)): pole(m, (-3.0, yy, z), (3.0, yy, z), .04, YEL * .8, .4)
    daikon(m, (-3.6, 2.42, Z + .75), (-1.9, 2.42, Z + .75), 9, lin([.93, .90, .80]), .36, .036); daikon(m, (2.1, 2.42, Z + .75), (3.6, 2.42, Z + .75), 8, lin([.86, .52, .18]), .13, .042)
    return m
@model
def shed():
    m = Mesh(2); X, Z = 2.5, 1.7
    for x in (-X, 0, X):
        for z in ((-Z,) if x == 0 else (-Z, Z)): stone(m, (x, .02, z), (.2, .1, .2), x + z, tris=60, flat=.6); m.beam((x, .05, z), (x, 2.5 if z > 0 else 2.15, z), .14, col=W0, bev=.02)
    for z, y in ((Z, 2.52), (-Z, 2.17)): m.beam((-X - .45, y, z), (X + .45, y, z), .15, .22 if z > 0 else .15, col=W0)
    for x in np.linspace(-X - .3, X + .3, 6): m.beam((x, 2.16, -Z - .55), (x, 2.72, Z + .75), .09, .10, col=W0)
    n = 26
    for k, (z0, z1, dy) in enumerate(((-Z - .7, -.02, 0), (-.25, 1.35, .045), (1.0, Z + .9, .09))):
        for i in range(n): x = -X - .55 + (X * 2 + 1.1) * (i + .5) / n; f = lambda z: 2.24 + (z + Z + .55) * .142 + dy; m.beam((x, f(z0), z0), (x + r.normal(0, .006), f(z1), z1), (X * 2 + 1.1) / n - .006, .022, col=np.array(W1) * r.uniform(.72, 1.12), bev=.004, up=(0, 1, 0))
    for z in (-1.7, -.35, .95, 2.1): y = 2.31 + (z + Z + .55) * .142 + .06; pole(m, (-X - .7, y, z), (X + .7, y, z), .035, YEL * .75); [stone(m, (x + r.normal(0, .2), y + .07, z + .07), (.13, .08, .12), x + z * 3, tris=60) for x in (-2.2, -.9, .6, 2.0)]
    for i in range(24): m.box((-X + .1 + (X * 2 - .2) * (i + .5) / 24, 1.12, -Z), ((X * 2 - .2) / 24 - .008, 1.95, .03), WOOD, np.array(W0) * r.uniform(.8, 1.2), .006)
    for y in (.5, 1.7): m.box((0, y, -Z + .06), (X * 2, .09, .06), WOOD, W2)
    for i in range(9): m.box((-X, 1.12, -Z + .1 + i * .19), (.03, 1.95, .182), WOOD, np.array(W0) * r.uniform(.8, 1.2), .006)
    for i, (L, rr) in enumerate(((.5, .10), (.42, .08), (.55, .12))): m.lathe([(rr * .5, 0), (rr * .9, .02), (rr, .1), (rr * 1.05, .16)], 12, KAGO, YEL, (3, 1)) if 0 else None
    for i, x in enumerate((-1.9, -1.5, -1.15, 1.2, 1.55)): m.tube([(x, 1.70, -Z + .11), (x, 1.05 - i * .04, -Z + .11)], .016, 6, WOOD, W1); m.box((x, 1.0 - i * .04, -Z + .12), (.05 + .03 * (i % 3), .20, .012), NUNO, IRON, .003)
    return m
@model
def bench():
    m = Mesh(3); m.box((0, .56, 0), (1.9, .10, .72), WOOD, W3, .02); [m.beam((x * 1.15, 0, z * 1.1), (x, .52, z), .10, col=W1) for x in (-.76, .76) for z in (-.24, .24)]; m.box((0, .24, 0), (1.55, .06, .07), WOOD, W1)
    for i in range(14): a = r.random() * 6; q = r.random(2) * (1.5, .5) - (.75, .25); m.tube(curve([(q[0], .625, q[1]), (q[0] + np.cos(a) * .05, .65, q[1] + np.sin(a) * .05), (q[0] + np.cos(a + 1) * .09, .62, q[1] + np.sin(a + 1) * .09)], 4), .004, 4, TAKE, YEL)
    return m
@model
def kura():
    m = Mesh(4); X, Z = 2.0, 1.6; m.box((0, .22, 0), (X * 2 + .5, .5, Z * 2 + .5), ISHIGAKI, (.9, .9, .88), .05, uvs=.45); m.box((0, 1.95, 0), (X * 2, 3.0, Z * 2), SHIKKUI, (1, .985, .95), .05, var=0, uvs=.35)
    for sz in (1, -1):
        for i in range(20): m.box((-X + (i + .5) * X / 10, .93, sz * (Z + .02)), (X / 10 - .008, .95, .035), WOOD, np.array(W2) * r.uniform(.7, 1.05), .006)
        m.box((0, 1.43, sz * (Z + .035)), (X * 2 + .08, .07, .06), WOOD, W2)
    for sx in (1, -1):
        for i in range(16): m.box((sx * (X + .02), .93, -Z + (i + .5) * Z / 8), (.035, .95, Z / 8 - .008), WOOD, np.array(W2) * r.uniform(.7, 1.05), .006)
        m.box((sx * (X + .035), 1.43, 0), (.06, .07, Z * 2 + .08), WOOD, W2)
    m.box((0, 1.42, Z + .05), (1.25, 1.95, .10), SHIKKUI, (.95, .93, .88), .02); m.box((0, 1.38, Z + .10), (.95, 1.75, .05), WOOD, W2, .012)
    for x in (-.24, .24): m.box((x, 1.38, Z + .135), (.44, 1.68, .03), WOOD, W0, .01); m.lathe([(0, 0), (.03, .004), (.035, .012)], 8, NUNO, IRON) if 0 else None
    for y in (.8, 1.4, 2.0): m.box((0, y, Z + .155), (.93, .05, .02), NUNO, IRON, .004)
    m.box((0, 2.95, Z + .03), (.55, .42, .08), WOOD, W2, .012); [m.box((-.18 + i * .12, 2.95, Z + .08), (.035, .36, .03), NUNO, IRON, .005) for i in range(4)]
    P = lambda x, s, t: np.stack([x, 3.42 + 1.35 * (1 - t) - .16 * np.sin(np.pi * t) , s * t * 2.25], -1)
    for sx in (-1, 1): m.raw([(sx * X, 3.42, -Z), (sx * X, 3.42, Z), (sx * X, 4.62, 0)], [(sx, 0, 0)] * 3, [(0, 0), (1, 0), (.5, .5)], [[0, 1, 2], [0, 2, 1]], SHIKKUI, (1, .985, .95))
    C = lin([.30, .32, .35])
    for s in (-1, 1):
        m.grid(lambda u, v: P((u - .5) * (X * 2 + 1.0), s, v), 10, 8, SHIKKUI, C * .8, (4, 2), flip=s < 0); m.grid(lambda u, v: P((u - .5) * (X * 2 + 1.0), s, v) - np.array([0, .09, 0]), 6, 4, WOOD, W2, (3, 2), flip=s > 0)
        for i in range(21):
            x = -X - .45 + i * (X * 2 + .9) / 20; t = np.linspace(.02, 1.02, 9); m.tube(P(np.full(9, x), s, t) + np.array([0, .035, 0]), .075, 8, SHIKKUI, C * r.uniform(.8, 1.25), (1, 2), var=.05)
        m.tube([(-X - .5, 3.42 + .02, s * 2.25), (X + .5, 3.42 + .02, s * 2.25)], .05, 8, SHIKKUI, C)
    for k in range(3): m.box((0, 4.80 + k * .055, 0), (X * 2 + 1.05, .05, .30 - k * .05), SHIKKUI, C * (.8 + k * .1), .012)
    m.tube([(-X - .55, 4.99, 0), (X + .55, 4.99, 0)], .085, 10, SHIKKUI, C * 1.1); [m.lathe([(0, 0), (.13, .01), (.15, .05), (.0, .07)], 14, SHIKKUI, C * 1.2) if 0 else m.box((sx * (X + .58), 4.98, 0), (.08, .34, .30), SHIKKUI, C * 1.15, .05) for sx in (-1, 1)]
    return m
@model
def kamado():
    m = Mesh(5); f = lambda p: smax(smin(smin(cap(p, (-.62, .30, 0), (-.62, .42, 0), .52, .46), cap(p, (.62, .30, 0), (.62, .42, 0), .52, .46), .25), ell(p, (0, .28, 0), (1.05, .42, .5)), .12), p[:, 1] - .78, .05) + noise3(p * 5) * .012
    def g(p): q = smax(f(p), -cap(p, (-.62, .16, .75), (-.62, .20, .05), .19), .05); q = smax(q, -cap(p, (.62, .16, .75), (.62, .20, .05), .19), .05); q = smax(q, -cap(p, (-.62, .6, 0), (-.62, 1.2, 0), .30), .03); return smax(q, -cap(p, (.62, .6, 0), (.62, 1.2, 0), .27), .03)
    V, F, N = field(g, (-1.35, -.1, -.75), (1.35, .95, .85), .035, 3400); soot = np.clip((.30 - np.minimum(np.linalg.norm(V - (-.62, .30, .42), axis=1), np.linalg.norm(V - (.62, .30, .42), axis=1))) * 3.2, 0, .85)[:, None]; m.trimesh(V, F, N, ARAKABE, np.array([1.02, .93, .80]) * (1 - soot) + .10 * soot, .7)
    return m
@model
def kama():  # 羽釜（原点=口のまん中の高さ0.78）
    m = Mesh(6); m.lathe([(0, -.36), (.16, -.34), (.27, -.22), (.31, -.06), (.31, 0), (.42, .005), (.425, .02), (.32, .03), (.315, .10), (.28, .16), (.275, .18), (.255, .18), (.25, .12), (.24, -.05), (.0, -.10)], 28, NUNO, IRON, (4, 3)); return m
@model
def futa():
    m = Mesh(7); m.lathe([(0, 0), (.285, 0), (.295, .012), (.295, .045), (.285, .055), (0, .055)], 24, WOOD, W3, (1, .5)); m.box((0, .085, 0), (.46, .06, .06), WOOD, W3); return m
@model
def shelter():
    m = Mesh(8)
    for x in (-1.75, 1.75):
        for z in (-1.15, 1.15): m.beam((x, 0, z), (x, 2.3, z), .12, col=W0, bev=.02); stone(m, (x, .02, z), (.17, .09, .17), x * z, tris=60, flat=.6)
    for z in (-1.15, 1.15): m.beam((-2.1, 2.32, z), (2.1, 2.32, z), .13, col=W0)
    for x in (-1.75, 1.75): m.beam((x, 2.36, -1.4), (x, 2.36, 1.4), .12, col=W0); m.beam((x, 2.4, 0), (x, 3.05, 0), .10, col=W0)
    thatch(m, 2.65, 1.95, 1.35, 2.42, 3.75, .26, .7, .14, 56, 10); m.tube([(-1.5, 3.80, 0), (-1.3, 3.83, 0), (1.3, 3.83, 0), (1.5, 3.80, 0)], [.05, .13, .13, .05], 9, KAYA, (.55, .48, .38)); [pole(m, (-1.5, 3.76, z), (1.5, 3.76, z), .028, YEL * .8) for z in (-.2, .2)]; [wrap(m, (x, 3.80, 0), .17, (1, 0, 0), 3, .016) for x in (-.9, 0, .9)]
    firewood(m, (1.25, 0, -.85), 1.0, .72); return m
@model
def jar():
    m = Mesh(9); C = lin([.44, .30, .21]); m.lathe([(0, 0), (.24, 0), (.27, .03), (.37, .22), (.43, .45), (.42, .62), (.36, .76), (.355, .80), (.40, .83), (.40, .86), (.36, .865), (.335, .82), (.36, .70), (.39, .5), (.36, .3), (.0, .26)], 32, SHIKKUI, C, (2, 2), wob=.006, cols=[C * k for k in (.7, .7, .75, .85, 1, 1.08, 1.5, 1.8, 1.9, 1.9, 1.6, .8, .6, .5, .4, .35)]); return m
@model
def well():
    m = Mesh(10); a = .62
    for k in range(7): y = .06 + k * .115; [m.beam((-a - .14, y, s * a), (a + .14, y, s * a), .11, .105, col=np.array(W1) * r.uniform(.75, 1.05), bev=.012) if k % 2 == 0 else m.beam((s * a, y, -a - .14), (s * a, y, a + .14), .11, .105, col=np.array(W1) * r.uniform(.75, 1.05), bev=.012) for s in (-1, 1)]; [m.beam((-a, y + .001, s * a), (a, y + .001, s * a), .09, .104, col=W0) if k % 2 else m.beam((s * a, y + .001, -a), (s * a, y + .001, a), .09, .104, col=W0) for s in (-1, 1)]
    for i in range(16): t = i / 16 * TAU + r.normal(0, .08); stone(m, (np.cos(t) * 1.12, .02, np.sin(t) * 1.12), (.22, .10, .18), i, tris=70, flat=.6)
    for s in (-1, 1): m.beam((s * .86, 0, 0), (s * .86, 2.15, 0), .12, col=W0, bev=.02)
    m.beam((-1.15, 2.12, 0), (1.15, 2.12, 0), .11, col=W0); m.push((0, 1.86, 0), rot('x', np.pi / 2)); m.lathe([(.05, -.05), (.17, -.05), (.17, -.03), (.13, 0), (.17, .03), (.17, .05), (.05, .05)], 18, WOOD, W2); m.pop(); m.beam((0, 2.08, 0), (0, 1.86, .0), .04, col=W2)
    for s in (-1, 1):
        for i in range(9): x = -1.2 + i * .3; m.beam((x, 2.62, 0), (x + r.normal(0, .01), 2.12, s * .82), .29, .025, col=np.array(W1) * r.uniform(.7, 1.05), bev=.005, up=(0, 1, 0))
    m.tube([(-1.4, 2.66, 0), (1.4, 2.66, 0)], .06, 8, WOOD, W0); rope(m, [(0, 1.72, .15), (0, 1.3, .16), (.02, .95, .16)], .014); return m
@model
def bridge():  # x方向 8.4m。中央が高い太鼓橋
    m = Mesh(11); L = 8.4; y = lambda x: np.sin((x / L + .5) * np.pi) * .52
    for s in (-1, 1):
        q = np.linspace(-L / 2, L / 2, 13); m.tube(np.stack([q, y(q) - .16, np.full(13, s * .78)], 1), .13, 10, SUGI, (.95, .85, .74), (1, .6))
    n = 44
    for i in range(n): x = -L / 2 + (i + .5) * L / n; a = np.arctan((y(x + .05) - y(x - .05)) / .1); m.box((x, y(x) - .025, 0), (L / n - .014, .05, 2.0 + r.normal(0, .02)), WOOD, np.array(W1) * r.uniform(.8, 1.2), .008, rot('z', a))
    for s in (-1, 1):
        for x in np.linspace(-L / 2 + .1, L / 2 - .1, 6): m.beam((x, y(x) - .25, s * .95), (x, y(x) + .78, s * .95), .10, col=W0, bev=.018); m.box((x, y(x) + .82, s * .95), (.13, .05, .13), WOOD, W0, .02)
        q = np.linspace(-L / 2 - .1, L / 2 + .1, 13); m.tube(np.stack([q, y(q) + .70, np.full(13, s * .95)], 1), .042, 8, WOOD, W1, (1, .5)); m.tube(np.stack([q, y(q) + .36, np.full(13, s * .95)], 1), .03, 7, WOOD, W1, (1, .5))
    for x in (-1.6, 1.6):
        for s in (-1, 1): m.beam((x, -1.9, s * .8), (x, y(x) - .2, s * .72), .16, col=W2, bev=.03, layer=SUGI)
        m.beam((x, y(x) - .34, -1.0), (x, y(x) - .34, 1.0), .15, col=W2)
    return m
@model
def wheel():  # 水車（軸=z、中心原点、半径1.25）
    m = Mesh(12); R, n = 1.25, 16
    for s in (-1, 1):
        for i in range(n): a, b = i / n * TAU, (i + 1) / n * TAU; m.beam((np.cos(a) * R * .95, np.sin(a) * R * .95, s * .26), (np.cos(b) * R * .95, np.sin(b) * R * .95, s * .26), .17, .05, col=np.array(W1) * r.uniform(.75, 1.05), bev=.008, up=(0, 0, 1))
        for i in range(4): a = i / 4 * np.pi + .2; m.beam((np.cos(a) * -R * .95, np.sin(a) * -R * .95, s * .26), (np.cos(a) * R * .95, np.sin(a) * R * .95, s * .26), .06, .09, col=W0, up=(0, 0, 1))
    for i in range(n): a = (i + .5) / n * TAU; m.push((np.cos(a) * (R - .06), np.sin(a) * (R - .06), 0), rot('z', a)); m.box((0, 0, 0), (.34, .025, .50), WOOD, np.array(W0) * r.uniform(.8, 1.1), .006); m.box((-.13, .07, 0), (.025, .16, .50), WOOD, W0, .006); m.pop()
    m.push((0, 0, 0), rot('x', np.pi / 2)); m.tube([(0, -.75, 0), (0, .75, 0)], .10, 12, SUGI, W2); m.pop(); return m
@model
def wheelframe():
    m = Mesh(13)
    for s in (-1, 1): m.beam((-.55, -.9, s * .62), (0, 1.12, s * .62), .13, col=W0, bev=.02); m.beam((.55, -.9, s * .62), (0, 1.12, s * .62), .13, col=W0, bev=.02); m.beam((-.4, -.25, s * .62), (.4, -.25, s * .62), .09, col=W0); m.box((0, 1.08, s * .62), (.30, .16, .16), WOOD, W2, .02)
    return m
@model
def jizo():
    m = Mesh(14); f = lambda p: smin(smin(smax(cap(p, (0, .10, 0), (0, .46, 0), .175, .135), -p[:, 1] + .04, .02), ell(p, (0, .70, .005), (.125, .142, .128)), .035), smin(cap(p, (-.14, .42, .02), (-.03, .36, .13), .05), cap(p, (.14, .42, .02), (.03, .36, .13), .05), .03), .03) + fbm3(p * 9) * .006
    def g(p):
        d = f(p); q = p.copy(); q[:, 0] = np.abs(q[:, 0]); d = smin(d, ell(q, (.125, .69, 0), (.018, .045, .025)), .015); d = smin(d, ell(q, (0, .685, .128), (.014, .022, .016)), .012); a = np.abs(np.hypot(q[:, 0] - .047, (q[:, 1] - .722) * 1.0) - .030); eye = np.where((q[:, 1] < .715) & (q[:, 2] > 0), np.hypot(a, 0), 9); d = d + .007 * np.exp(-(eye / .006) ** 2); s = np.abs(np.hypot(q[:, 0], q[:, 1] - .665) - .034); mouth = np.where((q[:, 1] < .642) & (q[:, 2] > 0), s, 9); return d + .006 * np.exp(-(mouth / .006) ** 2)
    V, F, N = field(g, (-.26, .0, -.26), (.26, .90, .26), .0095, 5200); mo = np.clip((N[:, 1] - .3) * .9 + fbm3(V * 7) * .8, 0, 1)[:, None] * .6; m.trimesh(V, F, N, IWA, np.array([1.25, 1.22, 1.16]) * (1 - mo) + np.array([.62, .85, .34]) * mo, .7)
    m.box((0, .02, 0), (.52, .12, .46), IWA, (.95, .95, .92), .03); m.lathe([(.20, .03), (.215, .07), (.17, .10)], 20, IWA, (1.1, 1.08, 1.02)); R = lin([.78, .16, .13])
    def bib(u, v): a = (u - .5) * 2.5; q = .128 + .055 * v + .012 * np.sin(u * 26) * v; return np.stack([np.sin(a) * q * 1.12, .575 - .17 * v * (1 - .35 * (np.abs(u - .5) * 2) ** 2), np.cos(a) * q * 1.12 + .012 + .022 * v], -1)
    m.grid(bib, 26, 6, NUNO, R, (2, 1), flip=True); m.grid(lambda u, v: bib(u, v) * np.array([.985, 1, .985]), 26, 3, NUNO, R * .6, (2, 1)); a = np.linspace(0, TAU, 25); m.tube(np.stack([np.sin(a) * .132, np.full(25, .578), np.cos(a) * .134 + .008], 1), .011, 6, NUNO, R, cap=False); return m
@model
def jizoroof():
    m = Mesh(15)
    for x in (-1.15, 1.15):
        for z in (-.38, .42): m.beam((x, 0, z), (x, 1.42 + (.12 if z < 0 else 0), z), .085, col=W0, bev=.014)
    for s in (-1, 1):
        for i in range(12): x = -1.38 + i * .25; m.beam((x, 1.86, 0), (x, 1.42, s * .74), .243, .025, col=np.array(W1) * r.uniform(.68, 1.05), bev=.005, up=(0, 1, 0))
    m.tube([(-1.5, 1.89, 0), (1.5, 1.89, 0)], .05, 8, WOOD, W0); [m.beam((-1.3, 1.42, z), (1.3, 1.42, z), .08, col=W0) for z in (-.38, .42)]; m.box((0, .05, 0), (2.7, .12, 1.0), ISHIGAKI, (.95, .95, .92), .03); return m
@model
def hokora():
    m = Mesh(16); m.box((0, .25, 0), (1.5, .5, 1.3), ISHIGAKI, (.95, .95, .9), .04, uvs=.6); m.box((0, .95, 0), (.86, .9, .72), WOOD, W1, .02); [m.box((x, .97, .37), (.36, .74, .03), WOOD, W0, .01) for x in (-.2, .2)]; [m.box((x, .95, z), (.08, .92, .08), WOOD, W0, .012) for x in (-.45, .45) for z in (-.38, .38)]
    for s in (-1, 1): m.grid(lambda u, v: np.stack([(u - .5) * 1.7, 1.95 - .62 * v + .10 * v * v * 1.5, s * v * .92], -1), 8, 6, KAYA, (.62, .55, .42), (3, 1), flip=s < 0); m.grid(lambda u, v: np.stack([(u - .5) * 1.7, 1.87 - .62 * v + .10 * v * v * 1.5, s * v * .92], -1), 4, 4, KAYA, (.3, .26, .2), (3, 1), flip=s > 0); m.box((0, 1.44, s * .90), (1.7, .10, .05), KAYA, (.5, .44, .34), .012)
    m.tube([(-.9, 1.98, 0), (.9, 1.98, 0)], .07, 9, WOOD, W2); a = curve([(-.42, 1.42, .45), (-.2, 1.34, .47), (0, 1.36, .47), (.2, 1.34, .47), (.42, 1.42, .45)], 8); m.tube(a, .032 + .022 * np.sin(np.linspace(0, np.pi, len(a))), 8, KAYA, lin([.82, .72, .46]), (2, 4)); [m.box((x, 1.24, .48), (.055, .16, .006), SHIKKUI, (1, 1, .97), .001) for x in (-.24, 0, .24)]; return m
@model
def torii():
    m = Mesh(17); C = np.array(W1) * (1.02, .86, .74)
    for s in (-1, 1): m.tube([(s * 1.12, -.1, 0), (s * 1.0, 2.45, 0)], [.115, .095], 12, SUGI, C); stone(m, (s * 1.12, .04, 0), (.24, .14, .24), s, tris=100, flat=.7)
    q = np.linspace(-1.55, 1.55, 9); m.tube(np.stack([q, 2.52 + .05 * (q / 1.55) ** 2, q * 0], 1), .115, 12, SUGI, C); m.tube(np.stack([q, 2.70 + .07 * (q / 1.55) ** 2, q * 0], 1), .10, 10, SUGI, C * .8); m.beam((-1.35, 2.02, 0), (1.35, 2.02, 0), .10, .13, col=C, layer=SUGI); a = curve([(-.95, 2.0, .10), (-.4, 1.86, .13), (0, 1.90, .13), (.4, 1.86, .13), (.95, 2.0, .10)], 8); m.tube(a, .03 + .03 * np.sin(np.linspace(0, np.pi, len(a))), 9, KAYA, lin([.84, .74, .48]), (2, 3)); [m.box((x, 1.70, .14), (.09, .24, .008), SHIKKUI, (1, 1, .97), .001) for x in (-.55, -.18, .18, .55)]; return m
@model
def fence():  # 四つ目垣 2m
    m = Mesh(18); global pole; P0 = pole; pole = lambda *a, **k: P0(*a, **{'seg': 6, **k}); [m.tube([(x, -.1, 0), (x, 1.0, 0)], .045, 9, SUGI, W2) for x in (-1, 1)]; [pole(m, (-1.05, y, .045), (1.05, y, .045), .021, GRN * 1.3, .3) for y in (.22, .52, .82)]
    for i, x in enumerate(np.linspace(-.78, .78, 6)): s = .0 if i % 2 else .09; pole(m, (x, -.05, s), (x + r.normal(0, .008), .96 + r.normal(0, .015), s), .019, YEL * r.uniform(.85, 1.15), .28); [wrap(m, (x, y, .045), .034, (0, 0, 1), 1, .010, lin([.20, .15, .10])) for y in (.22, .52, .82)]
    pole = P0; return m
def basket(m, R0, R1, H, rows=9, col=YEL, rim=.014, mt=1.0):  # 編み籠
    p = [(0, .004), (R0 * .9, .004), (R0, .02)] + [(R0 + (R1 - R0) * np.sin(t * np.pi / 2) ** .8, .02 + (H - .02) * t) for t in np.linspace(.1, 1, rows)]; q = [(a - .012, b + .01) for a, b in p[::-1]]; m.lathe(p + q, 26, KAGO, col * 1.35, (TAU * R1 * 3.6 * mt, 3.6 * mt)); a = np.linspace(0, TAU, 27); [m.tube(np.stack([np.cos(a) * (R1 + .002), np.full(27, H + d), np.sin(a) * (R1 + .002)], 1), rim, 6, TAKE, col * 1.05, cap=False) for d in (0, -.03)]; return m
@model
def kago(): m = Mesh(19); basket(m, .13, .20, .24, mt=1.3); a = np.linspace(0, np.pi, 15); m.tube(np.stack([np.cos(a) * .20, .24 + np.sin(a) * .20, a * 0], 1), .010, 6, TAKE, YEL); return m
@model
def shoikago():  # 背負い籠
    m = Mesh(20); basket(m, .115, .175, .36, 10, YEL * .95, .011, 1.2); [m.tube(curve([(s * .10, .33, -.145), (s * .115, .30, -.24), (s * .10, .16, -.27), (s * .09, .06, -.125)], 6), .011, 6, NUNO, lin([.72, .20, .16])) for s in (-1, 1)]; return m
@model
def zaru(): m = Mesh(21); basket(m, .30, .46, .09, 5, YEL * 1.02, .013, 1.0); return m
@model
def oke():  # 手桶（底0、高さ.27）
    m = Mesh(22); n = 14
    for i in range(n): a = i / n * TAU; m.push((0, 0, 0), rot('y', a)); m.beam((.118, 0, 0), (.142, .27, 0), .056, .016, col=np.array(W3) * r.uniform(.85, 1.1), layer=NEWWOOD, bev=.003, up=(1, 0, 0)); m.pop()
    m.lathe([(0, .025), (.118, .025), (.118, .04), (0, .04)], 16, NEWWOOD, W3); a = np.linspace(0, TAU, 23); [m.tube(np.stack([np.cos(a) * q, np.full(23, y), np.sin(a) * q], 1), .009, 5, TAKE, YEL * .85, cap=False) for y, q in ((.06, .134), (.21, .150))]; [m.beam((s * .14, .20, 0), (s * .148, .46, 0), .045, .018, col=W3, layer=NEWWOOD, up=(1, 0, 0)) for s in (-1, 1)]; m.tube([(-.17, .43, 0), (.17, .43, 0)], .014, 8, NEWWOOD, W3); return m
@model
def hishaku():
    m = Mesh(23); m.lathe([(0, 0), (.05, 0), (.052, .008), (.055, .085), (.047, .085), (.045, .01), (0, .01)], 14, TAKE, YEL * 1.05); m.tube([(.03, .045, 0), (.45, .12, 0)], .008, 6, TAKE, YEL * .95); return m
@model
def kuwa():  # 唐鍬。柄は y 方向、刃は +z
    m = Mesh(24); m.tube([(0, 0, 0), (0, .4, .004), (0, .95, 0)], [.017, .015, .017], 8, NEWWOOD, W1, (1, 1)); m.box((0, .93, .11), (.13, .018, .22), NUNO, IRON * 1.5, .004, rot('x', .10)); m.box((0, .92, .215), (.13, .010, .04), NUNO, lin([.62, .64, .67]), .002, rot('x', .10)); m.box((0, .93, .0), (.06, .05, .055), NUNO, IRON, .008); return m
@model
def nokogiri():
    m = Mesh(25); m.tube([(0, 0, 0), (0, 0, .15)], [.014, .017], 8, KAYA, (.8, .7, .5), (2, 4)); m.raw([(-.001, -.02, .15), (-.001, .02, .15), (-.001, -.045, .45), (-.001, .035, .47), (.001, -.02, .15), (.001, .02, .15), (.001, -.045, .45), (.001, .035, .47)], [(-1, 0, 0)] * 4 + [(1, 0, 0)] * 4, [(0, 0)] * 8, [[0, 1, 2], [1, 3, 2], [4, 6, 5], [5, 6, 7]], NUNO, lin([.66, .68, .72])); return m
def shoot(m, h, R, seed, tip=(0, 0)):  # 筍。皮を根元から互いちがいに重ねる
    q = np.random.default_rng(seed); prof = lambda t: R * (np.sin(np.clip(.62 + .9 * t, 0, np.pi / 2 + .5)) if t < .3 else np.cos((t - .3) / .7 * np.pi / 2) ** .72) * (1 - .10 * np.exp(-t * 12)); ax = lambda t: np.array([.09 * h * t * t * np.cos(seed), h * t, .09 * h * t * t * np.sin(seed)]); t = np.linspace(0, 1, 16); m.tube([ax(k) for k in t], [max(prof(k) * .93, .002) for k in t], 14, NUNO, lin([.90, .82, .60]), colend=lin([.55, .52, .26])); n = 17
    for i in range(n):
        t0 = .01 + .80 * (i / n) ** 1.02; a0 = i * 2.62 + q.normal(0, .12); wd = 1.62 * (1 - .25 * i / n); ln = min(.36 + .10 * q.random(), 1.06 - t0); base = lin([.33, .215, .13]) * q.uniform(.85, 1.2); up = lin([.52, .41, .24]); age = i / n
        def f(u, v): s = (u - .5) * 2; w = wd * np.clip(1 - v ** 1.7, .02, 1) ** .75; an = a0 + s * w; tt = np.clip(t0 + ln * v, 0, 1.0); rr = np.vectorize(prof)(tt) * (1.05 + .035 * (1 - np.abs(s)) + .10 * v ** 3) + .003 + R * .03 * np.sin(np.pi * v); A = np.stack([ax(k) for k in tt.ravel()]).reshape(*u.shape, 3); return A + np.stack([np.cos(an) * rr, tt * 0, np.sin(an) * rr], -1)
        def cf(u, v): s = np.abs(u - .5) * 2; k = np.sin(u * 60 + q.random()) * .5 + .5; c = base + (up - base) * np.clip(v * .8 + s * .35, 0, 1)[..., None]; c = c * (.80 + .30 * k)[..., None]; g = np.clip((v - .72) * 3.2, 0, 1)[..., None]; return c * (1 - g) + g * lin([.44, .52, .20])
        m.grid(f, 7, 5, NUNO, uv=(3, 2), flip=True, colf=cf)
        for sd in (-.5, 0, .5): b = f(np.array([[.5 + sd * .05]]), np.array([[1.0]]))[0, 0]; an = a0 + sd * .8; e = b + np.array([np.cos(an) * .035, .055, np.sin(an) * .035]) * (h / .3) ** .5; m.raw([b - (.004, 0, .004), b + (.004, 0, .004), e], [(0, 1, 0)] * 3, [(0, 0)] * 3, [[0, 1, 2], [0, 2, 1]], NUNO, lin([.46, .56, .22]))
    for i in range(22): a = q.random() * TAU; m.lathe([(0, 0), (.008, .004), (.006, .010), (0, .013)], 5, NUNO, lin([.62, .28, .34]) ) if 0 else m.box((np.cos(a) * prof(0) * .96, .012 + .03 * q.random(), np.sin(a) * prof(0) * .96), (.012, .010, .012), NUNO, lin([.66, .34, .36]), .004)
@model
def takenoko(): m = Mesh(26); shoot(m, .34, .066, 1); return m
@model
def takenoko2(): m = Mesh(27); shoot(m, .28, .072, 4); return m
def cutring(m, y, R, th=.010, d=1, col=lin([.88, .84, .62])): a = np.linspace(0, TAU, 17); P = np.concatenate([np.stack([np.cos(a) * k, np.full(17, y), np.sin(a) * k], 1) for k in (R, R - th)]); I = np.array([[j, j + 17, j + 1, j + 1, j + 17, j + 18] for j in range(16)]); I = I.reshape(-1, 3); m.raw(P, np.tile([0, d, 0], (34, 1)), P[:, [0, 2]] * 8, I if d > 0 else I[:, ::-1], NEWWOOD, col)
@model
def kirikabu():  # 切り株。節の上で切るので水がたまる
    m = Mesh(28); R = .064; m.tube([(0, y, 0) for y in (-.1, 0, .09, .10, .11, .28, .29, .30, .42)], [R * k for k in (1.1, 1.05, 1.0, 1.10, 1, .98, 1.08, .98, .97)], 14, TAKE, GRN * 1.25, cap=False); cutring(m, .42, R * .97); m.lathe([(R * .86, .42), (R * .86, .31), (0, .31)], 14, NEWWOOD, lin([.80, .76, .54])); return m
@model
def sao(): m = Mesh(29); pole(m, (0, 0, 0), (0, 2.6, 0), .052, GRN * 1.35, .33, 10); return m
@model
def kakehi():  # 筧：割り竹の樋。+x へ流れる長さ1の部品（実際の長さは拡大で合わせる）
    m = Mesh(30); R = .088
    def f(u, v): a = np.pi * (1 + u); return np.stack([v - .5 + 0 * u, R * (np.sin(a) + .35), R * np.cos(a)], -1)
    def g(u, v): a = np.pi * (1 + u); q = R - .011; return np.stack([v - .5 + 0 * u, q * (np.sin(a) + .35) + .003, q * np.cos(a)], -1)
    nod = lambda u, v: (GRN * 1.35)[None, None] * (1 - .35 * (np.abs(((v * 12) % 1) - .5) < .06))[..., None]; m.grid(f, 14, 24, TAKE, uv=(1, 6), colf=nod, flip=True); m.grid(g, 14, 12, TAKE, lin([.86, .80, .56]), (1, 6)); [m.box((0, R * .35, s * (R - .005)), (1, .006, .013), NEWWOOD, lin([.88, .84, .62]), .002) for s in (-1, 1)]; return m
@model
def matagi():  # 筧を受ける又木（高さ1）
    m = Mesh(31); m.tube([(-.10, -.15, -.10), (0, .92, -.02), (.0, 1.0, -.10), (0, 1.13, -.15)], [.035, .03, .024, .018], 7, SUGI, W1); m.tube([(.10, -.15, .10), (0, .90, .02), (0, 1.0, .10), (0, 1.13, .15)], [.035, .03, .024, .018], 7, SUGI, W1); wrap(m, (0, .92, 0), .05, (0, 1, 0), 4, .011); return m
@model
def shishi():  # 鹿威しの筒。支点が原点、口は +x
    m = Mesh(32); R = .055; m.tube([(x, 0, 0) for x in (-.50, -.49, -.18, -.17, -.16, .14, .15, .16, .34)], [R * k for k in (.9, 1, 1, 1.12, 1, 1, 1.12, 1, 1)], 14, TAKE, GRN * 1.4, cap=True); m.push((.34, 0, 0), rot('z', -np.pi / 2)); a = np.linspace(0, TAU, 17); P = np.stack([np.cos(a) * R, .11 - np.cos(a) * -.10, np.sin(a) * R], 1); Q = np.stack([np.cos(a) * R, a * 0, np.sin(a) * R], 1); I = np.array([[j, j + 17, j + 1, j + 1, j + 17, j + 18] for j in range(16)]).reshape(-1, 3); m.raw(np.concatenate([Q, P]), np.tile(np.stack([np.cos(a), a * 0, np.sin(a)], 1), (2, 1)), np.zeros((34, 2)), I, TAKE, GRN * 1.4); m.raw(np.concatenate([Q * (.8, 1, .8), P * (.8, 1, .8)]), np.tile(-np.stack([np.cos(a), a * 0, np.sin(a)], 1), (2, 1)), np.zeros((34, 2)), I[:, ::-1], NEWWOOD, lin([.88, .82, .58])); m.raw(np.concatenate([P, P * (.8, 1, .8)]), np.tile([-.5, 1, 0], (34, 1)), np.zeros((34, 2)), np.concatenate([I, I[:, ::-1]]), NEWWOOD, lin([.90, .86, .64])); m.pop(); m.push((0, 0, 0), rot('x', np.pi / 2)); m.tube([(0, -.13, 0), (0, .13, 0)], .011, 7, WOOD, W1); m.pop(); return m
@model
def shishidai():  # 支柱と打ち石と手水鉢
    m = Mesh(33); [pole(m, (0, -.2, s * .11), (0, .60, s * .11), .026, YEL * .9) for s in (-1, 1)]; stone(m, (-.52, .10, 0), (.24, .20, .22), 8, tris=300, flat=.72); f = lambda p: smax(smax(ell(p, (.72, .16, 0), (.42, .34, .36)) + fbm3(p * 3 + 3) * .06, p[:, 1] - .36, .03), -ell(p, (.72, .44, 0), (.24, .22, .20)), .03); V, F, N = field(f, (.1, -.25, -.55), (1.35, .55, .55), .032, 1500); mo = np.clip((N[:, 1] - .4) * 1.3 + fbm3(V * 3) * .9, 0, 1)[:, None] * .7; m.trimesh(V, F, N, IWA, np.array([.95, .95, .92]) * (1 - mo) + np.array([.52, .74, .26]) * mo, .6); return m
@model
def toro():  # 竹灯籠：斜めに切った竹＋花の透かし穴
    m = Mesh(34); R = .062; H = .30; n = 40; a = np.linspace(0, TAU, n + 1); top = H + .10 * np.cos(a)
    def f(u, v): w = u * TAU; return np.stack([np.cos(w) * R * (1 + .06 * (np.abs(v - .12) < .02)), v * (H + .10 * np.cos(w)), np.sin(w) * R * (1 + .06 * (np.abs(v - .12) < .02))], -1)
    U, Vv = np.meshgrid(np.linspace(0, 1, n + 1), np.linspace(0, 1, 27)); P = f(U, Vv); hole = np.zeros(U.shape, bool); cu, cv = U * TAU * R, P[..., 1]
    for k in range(4):
        ce = (k + .5) / 4 * TAU * R; hole |= np.hypot(cu - ce, cv - .165) < .011
        for j in range(5): hole |= np.hypot(cu - ce - .024 * np.sin(j * TAU / 5), cv - .165 - .024 * np.cos(j * TAU / 5)) < .0105
    I = []; J = []
    for j in range(26):
        for i in range(n): q = j * (n + 1) + i; (J if hole[j:j + 2, i:i + 2].sum() >= 2 else I).extend([q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2])
    N = np.stack([np.cos(U * TAU), U * 0, np.sin(U * TAU)], -1).reshape(-1, 3); UV = np.stack([U, Vv], -1).reshape(-1, 2); m.raw(P.reshape(-1, 3), N, UV, I, TAKE, GRN * 1.4); m.raw((P * (.84, 1, .84)).reshape(-1, 3), -N, UV, np.array(I).reshape(-1, 3)[:, ::-1], GLOW, lin([.95, .84, .52])); m.raw((P * (.97, 1, .97)).reshape(-1, 3), N, UV, J, 13, lin([1, .80, .40])); t = np.concatenate([P[-1], P[-1] * (.84, 1, .84)]); K = np.array([[j, j + n + 1, j + 1, j + 1, j + n + 1, j + n + 2] for j in range(n)]).reshape(-1, 3); m.raw(t, np.tile([-.3, 1, 0], (len(t), 1)), t[:, [0, 2]] * 6, np.concatenate([K, K[:, ::-1]]), NEWWOOD, lin([.90, .86, .64])); m.lathe([(0, .04), (.018, .04), (.017, .10), (0, .103)], 8, SHIKKUI, (1, .97, .88)); return m
@model
def honoo(): m = Mesh(35); m.lathe([(0, 0), (.010, .008), (.012, .018), (.007, .038), (0, .058)], 8, 13, lin([1, .82, .42])); return m
@model
def taketombo():
    m = Mesh(36); m.tube([(0, 0, 0), (0, .17, 0)], .0045, 6, TAKE, YEL)
    for s in (-1, 1): m.grid(lambda u, v: np.stack([s * (.006 + v * .092), .172 + (u - .5) * s * .016 * np.sin(np.pi * np.clip(v * .9 + .1, 0, 1)), (u - .5) * (.022 + .010 * np.sin(v * np.pi))], -1), 3, 6, TAKE, YEL * 1.15); m.grid(lambda u, v: np.stack([s * (.006 + v * .092), .170 + (u - .5) * s * .016 * np.sin(np.pi * np.clip(v * .9 + .1, 0, 1)), (u - .5) * (.022 + .010 * np.sin(v * np.pi))], -1), 3, 6, TAKE, YEL, flip=True)
    return m
@model
def monohoshi():
    m = Mesh(37); [(m.beam((s * 1.5, 0, 0), (s * 1.5, 2.0, 0), .08, col=W0), m.tube([(s * 1.5, 1.86, 0), (s * 1.5, 1.95, .14), (s * 1.5, 2.06, .16)], [.02, .017, .012], 6, SUGI, W1)) for s in (-1, 1)]; pole(m, (-1.85, 1.97, .13), (1.85, 1.97, .13), .026, YEL)
    for x, w, h, c in ((-.95, .62, .95, lin([.34, .47, .66])), (-.12, .56, .72, lin([.94, .91, .84])), (.78, .74, 1.05, lin([.86, .62, .60]))):
        for fl in (0, 1): m.grid(lambda u, v: np.stack([x + (u - .5) * w * (1 - .05 * v), 1.99 - v * h, .13 + .035 + .03 * np.sin(u * 11 + x * 5) * v - fl * .004], -1), 14, 8, NUNO, c, (2, 2), flip=bool(fl)); m.grid(lambda u, v: np.stack([x + (u - .5) * w * (1 - .05 * v), 1.99 - v * h * .35, .13 - .035 - .02 * np.sin(u * 9 + x * 3) * v - fl * .004], -1), 14, 4, NUNO, c, (2, 1), flip=bool(fl))
    return m
@model
def mushiro(): m = Mesh(38); m.box((0, .012, 0), (2.3, .024, 1.5), KAYA, (1.05, 1.0, .84), .008, uvs=.9); [m.box((x, .016, 0), (.05, .028, 1.5), NUNO, lin([.30, .34, .46]), .004) for x in (-1.13, 1.13)]; return m
@model
def zen():  # 筍ごはんの膳（姫たちの食事）
    m = Mesh(39); m.box((0, .15, 0), (.40, .02, .40), NUNO, lin([.36, .12, .09]), .006); [m.box((x, .16, 0), (.012, .035, .40), NUNO, lin([.30, .09, .07]), .003) for x in (-.2, .2)]; [m.box((0, .16, z), (.40, .035, .012), NUNO, lin([.30, .09, .07]), .003) for z in (-.2, .2)]; [m.box((x, .07, 0), (.02, .14, .30), NUNO, lin([.30, .09, .07]), .004) for x in (-.13, .13)]; bowl = lambda c, k, col: (m.push(c, None, k), m.lathe([(0, 0), (.028, 0), (.03, .012), (.058, .035), (.066, .062), (.061, .062), (.05, .036), (0, .02)], 20, NUNO, col), m.pop()); bowl((-.09, .165, .05), 1, lin([.26, .10, .08])); bowl((.10, .165, .05), .95, lin([.22, .09, .08])); bowl((0, .165, -.10), .8, lin([.86, .84, .78])); V, F, N = field(lambda p: ell(p, (-.09, .215, .05), (.056, .036, .056)) + noise3(p * 90) * .004, (-.16, .17, -.02), (-.02, .27, .12), .006, 420); m.trimesh(V, F, N, NUNO, lin([.93, .86, .68]), 3)
    for i in range(7): a = r.random() * TAU; q = r.random() * .034; m.box((-.09 + np.cos(a) * q, .248 - q * .3, .05 + np.sin(a) * q), (.022, .006, .014), NUNO, lin([.90, .74, .42]), .002, rot('y', a))
    m.lathe([(0, .042), (.05, .042)], 14, NUNO, lin([.55, .34, .14])) if 0 else None; [m.tube([(-.13, .180, .165 + k * .012), (.13, .180, .165 + k * .012)], [.004, .0025], 5, NUNO, lin([.42, .14, .10])) for k in (0, 1)]; return m
def rocks(name, s, seed, n): M[name] = lambda: stone(Mesh(40 + seed), (0, 0, 0), s, seed, tris=n, k=1.3)
for q in ((.62, .46, .54), (.42, .34, .48), (.80, .42, .60), (1.2, .95, 1.05)): rocks(f'iwa{len([k for k in M if k.startswith("iwa")]) + 1}', q, len(M), 620)
@model
def tobiishi(): m = Mesh(50); return stone(m, (0, -.02, 0), (.40, .20, .36), 12, tris=300, flat=.6)
@model
def spring():  # 泉の岩組。+x 側の口から水が落ちる
    m = Mesh(51); [stone(m, c, s, i + 30, tris=520, flat=f) for i, (c, s, f) in enumerate((((-.9, .5, 0), (.9, 1.05, .9), 0), ((-.2, .3, -.95), (.85, .75, .7), 0), ((-.2, .3, 1.0), (.8, .65, .7), 0), ((.35, .05, 0), (.75, .55, .65), .8), ((-1.5, .9, -.7), (.9, 1.2, .8), 0), ((-1.4, .7, .9), (.8, .95, .8), 0), ((.9, .0, .75), (.4, .3, .35), 0), ((.95, .0, -.7), (.35, .28, .4), 0)))]; return m
@model
def seki():  # 泉の堰板（引きぬくと水が出る）
    m = Mesh(52); m.box((0, .28, 0), (.05, .56, .46), NEWWOOD, W3, .008); m.box((0, .60, 0), (.07, .08, .56), NEWWOOD, W1, .014); m.tube(curve([(0, .60, -.12), (0, .76, -.08), (0, .76, .08), (0, .60, .12)], 6), .014, 6, NUNO, lin([.74, .18, .14])); return m
@model
def tana():  # 竹細工の棚
    m = Mesh(53); [m.beam((x, 0, z), (x, 1.42, z), .06, col=W1) for x in (-.95, .95) for z in (-.2, .2)]; [(m.box((0, y, 0), (2.05, .04, .48), WOOD, W3, .008)) for y in (.30, .82, 1.34)]; return m
@model
def kakeru():  # 竹竿の掛け台
    m = Mesh(54); [(m.beam((x, 0, -.32), (x, .95, -.05), .07, col=W1), m.beam((x, 0, .32), (x, .95, .05), .07, col=W1), m.beam((x, .42, -.42), (x, .42, .42), .06, col=W1), m.beam((x, .42, -.40), (x, .74, -.46), .05, col=W1), m.beam((x, .42, .40), (x, .74, .46), .05, col=W1)) for x in (-.8, .8)]; return m
@model
def tawara(): # 米俵
    m = Mesh(55); m.push((0, .24, 0), rot('x', np.pi / 2)); m.tube([(0, y, 0) for y in (-.38, -.36, -.3, 0, .3, .36, .38)], [.10, .20, .23, .245, .23, .20, .10], 16, KAYA, lin([.86, .76, .50]), (3, 1.5)); [wrap(m, (0, y, 0), .243, (0, 1, 0), 2, .016) for y in (-.22, 0, .22)]; m.pop(); return m
@model
def ishidan(): m = Mesh(56); [m.box((0, -.02 - k * .16, .28 * k), (1.5, .2, .36), IWA, (.98, .97, .94), .03) for k in range(4)]; return m
@model
def itabashi():  # 溝をまたぐ石の板
    m = Mesh(57); [m.box((x, 0, 0), (.62, .14, 1.9 + .08 * k), IWA, (.98, .97, .94), .035, rot('y', .02 * (k - .5))) for k, x in enumerate((-.33, .33))]; return m
@model
def ana():  # 掘り返した土：ふちが盛り上がり、まん中が暗い
    m = Mesh(58); f = lambda p: smax(smin(ell(p, (0, -.06, 0), (.46, .15, .46)) , 1e3 + 0 * p[:, 0], .01) + fbm3(p * 7 + 5) * .05 + noise3(p * 26) * .012, -(ell(p, (0, .10, 0), (.21, .13, .21)) + noise3(p * 20) * .01), .05); V, F, N = field(f, (-.6, -.12, -.6), (.6, .2, .6), .024, 1500); r_ = np.hypot(V[:, 0], V[:, 2]); k = np.clip((r_ - .02) / .24, .16, 1)[:, None]; c = lin([.33, .27, .215]) * k * (1 + .35 * noise3(V * 24))[:, None]; m.trimesh(V, F, N, ARAKABE, np.clip(c * 2.2, 0, 1), 1.4)
    for i in range(26): a = r.random() * TAU; d = r.uniform(.3, .62); s_ = r.uniform(.012, .040); stone(m, (np.cos(a) * d, .02, np.sin(a) * d), (s_, s_ * .8, s_), i, col=lin([.36, .30, .24]) * 1.8, tris=26, k=1.2)
    return m
@model
def hibi():  # 筍の上でひび割れた土の盛り上がり
    m = Mesh(59); f = lambda p: ell(p, (0, -.10, 0), (.30, .17, .30)) + fbm3(p * 8 + 2) * .035 + .05 * np.exp(-(np.abs(np.sin(np.arctan2(p[:, 0], p[:, 2]) * 2.5 + .6)) * np.hypot(p[:, 0], p[:, 2]) / .018) ** 2); V, F, N = field(f, (-.42, -.1, -.42), (.42, .14, .42), .020, 900); m.trimesh(V, F, N, ARAKABE, np.clip(lin([.36, .30, .24]) * 1.9 * (1 + .3 * noise3(V * 24))[:, None], 0, 1), 1.4)
    for i in range(12): a = r.random() * TAU; d = r.uniform(.1, .36); s_ = r.uniform(.010, .026); stone(m, (np.cos(a) * d, .05 - d * .12, np.sin(a) * d), (s_, s_ * .8, s_), i, col=lin([.36, .30, .24]) * 1.8, tris=26, k=1.2)
    return m
@model
def fumidai():  # 踏み台
    m = Mesh(61); m.box((0, .180, 0), (.66, .036, .36), WOOD, W3, .008); [m.box((x, .082, 0), (.034, .166, .31), WOOD, W1, .006) for x in (-.26, .26)]; m.box((0, .09, 0), (.50, .05, .026), WOOD, W1, .004); return m
@model
def kizuchi():  # 木槌。柄 y0→.26、頭は上
    m = Mesh(62); m.tube([(0, 0, 0), (0, .27, 0)], .011, 8, NEWWOOD, W3); m.lathe([(0, -.062), (.036, -.062), (.040, -.052), (.040, .052), (.036, .062), (0, .062)], 14, NEWWOOD, lin([.80, .66, .46])) if 0 else m.box((0, .275, 0), (.066, .074, .135), NEWWOOD, lin([.82, .68, .48]), .014); return m
@model
def kogatana():  # 竹をけずる小刀。柄 y0→.11、刃はその先
    m = Mesh(63); m.tube([(0, 0, 0), (0, .115, 0)], .012, 8, WOOD, W1); m.box((0, .165, .001), (.004, .11, .022), NUNO, lin([.72, .74, .76]), .001); return m
@model
def wan():  # 手に持つ椀（筍ごはん）
    m = Mesh(60); m.lathe([(0, 0), (.024, 0), (.024, .010), (.030, .012), (.052, .034), (.058, .058), (.054, .058), (.048, .036), (0, .030)], 18, NUNO, lin([.40, .12, .09])); m.lathe([(0, .070), (.030, .066), (.052, .050)][::-1], 16, NUNO, lin([.95, .90, .78]))
    for i in range(8): a = r.random() * TAU; q = r.random() * .036; m.box((np.cos(a) * q, .070 - q * .25, np.sin(a) * q), (.020, .006, .013), NUNO, lin([.90, .74, .42]), .002, rot('y', a))
    return m
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    import time; out = sys.argv[1]; names = sys.argv[2:] or list(M); t = time.time(); D = {k: (M[k](), {'ground': k not in ('wheel', 'bridge', 'kakehi', 'shishi', 'honoo', 'sao'), 'ao': k not in ('honoo',)}) for k in names}; print('造形', round(time.time() - t, 1)); meta = pack(D, out + '/props.bin'); print('AO', round(time.time() - t, 1)); print({k: e['i'] // 3 for k, e in meta.items()}, sum(e['i'] // 3 for e in meta.values()), os.path.getsize(out + '/props.bin') // 1024, 'KB')

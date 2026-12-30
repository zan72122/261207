"""村の建物と道具。動かない物は S に、動く物は PARTS に、くり返し置く小物は PROPS に入れる。"""
from layout import *

S = Mesh(); PARTS = {}; PROPS = {}; LAMPS = []; ANCH = {}; PERCH = []
BLUE = [(.20, .34, .52), (.16, .30, .42), (.26, .40, .34)]     # よろい戸と扉：藍・紺青・緑青
def part(name, pivot, r=None): m = Mesh(); PARTS[name] = dict(mesh=m, pivot=[float(q) for q in pivot], rot=r); return m
def prop(name): m = Mesh(); PROPS[name] = m; return m
def world(m, p): q = m.M[-1] @ np.array([*p, 1.]); return q[:3]
def lamp(m, p, power=1.0): LAMPS.append((*world(m, p), power))
def perch(m, a, b, n):
    """鳥が止まれる線"""
    a, b = world(m, a), world(m, b); [PERCH.append([*(a + (b - a) * (i + .5) / n)]) for i in range(n)]


# ---- 壁・窓・扉 -------------------------------------------------------------------------------------
def cuts(lo, hi, extra, step):
    c = sorted({lo, hi, *[e for e in extra if lo < e < hi]}); o = []
    for a, b in zip(c[:-1], c[1:]): n = max(1, int(np.ceil((b - a) / step))); o += list(np.linspace(a, b, n + 1)[:-1])
    return np.array(o + [hi])
def wall(m, w, h, holes=(), mat='limewash', tint=(1, 1, 1), gable=0., th=.24, und=.02, base=None):
    """外向き +z の壁。holes=(x0,x1,y0,y1)。gable>0 で三角の妻壁を足す"""
    xs = cuts(-w / 2, w / 2, [q for o in holes for q in o[:2]], .42); ys = cuts(0, h, [q for o in holes for q in o[2:4]], .42); X, Y = np.meshgrid(xs, ys, indexing='ij'); o = world(m, (0, 0, 0))
    ed = np.ones_like(X)
    for a in holes: dx = np.maximum(np.maximum(a[0] - X, X - a[1]), 0); dy = np.maximum(np.maximum(a[2] - Y, Y - a[3]), 0); ed = np.minimum(ed, ss(0, .4, np.hypot(dx, dy)))
    ed = np.minimum(ed, ss(0, .3, w / 2 - np.abs(X))); Z = und * fbm(np.stack([X * .9 + o[0], Y * .9, 0 * X + o[2]], -1), 3, 5) * ed; P = np.stack([X, Y, Z], -1); cx, cy = (xs[:-1] + xs[1:]) / 2, (ys[:-1] + ys[1:]) / 2; H = np.zeros((len(cx), len(cy)), bool)
    for a in holes: H |= ((cx > a[0]) & (cx < a[1]))[:, None] & ((cy > a[2]) & (cy < a[3]))[None]
    uo = A(o[0] * .37 % 5, 0); m.grid(P, mat, tint, P[..., :2] / SIZE[mat] + uo, hole=H)
    if gable: t = np.linspace(0, 1, int(gable / .4) + 2); G = np.stack([X[:, :1] * (1 - t * .999), h + t * gable * 1.0 + 0 * X[:, :1], 0 * X[:, :1] + 0 * t], -1); m.grid(G, mat, tint, G[..., :2] / SIZE[mat] + uo)
    for a in holes:   # 壁の厚み
        for p, q, n in (((a[0], a[2]), (a[1], a[2]), (0, 1, 0)), ((a[1], a[3]), (a[0], a[3]), (0, -1, 0)), ((a[0], a[3]), (a[0], a[2]), (1, 0, 0)), ((a[1], a[2]), (a[1], a[3]), (-1, 0, 0))):
            G = np.array([[(*p, 0), (*p, -th)], [(*q, 0), (*q, -th)]], float); m.grid(G, mat, tint, np.stack([(G[..., 0] + G[..., 1]), G[..., 2]], -1) / SIZE[mat], N=np.broadcast_to(A(*n), G.shape), flip=False) if np.cross(G[1, 0] - G[0, 0], G[0, 1] - G[0, 0]) @ A(*n) > 0 else m.grid(G[::-1], mat, tint, np.stack([(G[::-1][..., 0] + G[::-1][..., 1]), G[::-1][..., 2]], -1) / SIZE[mat], N=np.broadcast_to(A(*n), G.shape))
def quad(m, x0, x1, y0, y1, z, mat, tint=(1, 1, 1), grp=0):
    G = np.array([[(x0, y0, z), (x0, y1, z)], [(x1, y0, z), (x1, y1, z)]], float); m.grid(G, mat, tint, np.array([[(0, 0), (0, 1)], [(1, 0), (1, 1)]], float), grp=grp, N=np.broadcast_to(A(0, 0, 1), G.shape))
def foliage(m, w, d, h, n, cols, seed=0, petals=(.80, .10, .07), leaf=(.13, .23, .05), nf=10):
    """窓辺や鉢の、葉と花のかたまり"""
    g = np.random.default_rng(seed); P, N, U, I, T = [], [], [], [], []
    def add(p, n, sz, col, k):
        t = unit(np.cross(n, g.normal(size=3))); b = np.cross(n, t); c = len(P)
        if k: ring = [(np.cos(a) * r, np.sin(a) * r) for a, r in zip(np.linspace(0, TAU, 11)[:-1], [1, .55] * 5)]; pts = [p + sz * .22 * n * -1] + [p + sz * (x * t + y * b) for x, y in ring]; P.extend(pts); N.extend([n] * 11); U.extend([(0, 0)] * 11); T.extend([np.array(col) * .55] + [col] * 10); I.extend([(c, c + 1 + i, c + 1 + (i + 1) % 10) for i in range(10)])
        else: pts = [p - t * sz * .2, p + b * sz * .42 + n * sz * .12, p + t * sz, p - b * sz * .42 + n * sz * .12]; P.extend(pts); nn = unit(n * .7 + A(0, .5, 0)); N.extend([nn] * 4); U.extend([(0, 0)] * 4); T.extend([np.array(col) * .7, col, np.array(col) * 1.25, col]); I.extend([(c, c + 1, c + 2), (c, c + 2, c + 3)])
    for i in range(n + nf):
        q = A((g.random() - .5) * w, 0, (g.random() - .5) * d); dome = np.sqrt(max(0, 1 - (q[0] / w * 1.7) ** 4)); y = h * dome * (.25 + .75 * g.random()); fl = i >= n; q[1] = y if not fl else h * dome * (.8 + .3 * g.random()); no = unit(A(q[0] / w * 1.5, .55 + .5 * g.random(), q[2] / d * 1.4 + .3) + g.normal(size=3) * .3)
        add(q, no, .034 * (1 + .5 * g.random()) if fl else .055 * (.8 + .6 * g.random()), np.array(cols[i % len(cols)] if fl else leaf) * (.75 + .5 * g.random()), fl)
    m.add(P, N, U, np.array(I), 'plain', np.array(T)); m.add(np.array(P) - np.array(N) * .002, -np.array(N), U, np.array(I)[:, ::-1], 'plain', np.array(T) * .8)
FLOWER = [[(.80, .075, .05), (.86, .30, .22)], [(.85, .62, .20), (.90, .80, .62)], [(.72, .16, .32), (.88, .58, .62)]]
def window(m, x, y, w, h, shut, grp, box=True, seed=0, sill='ashlar', shutters=True):
    """x,y は窓の中心と下端。壁の面 z=0 から奥へ"""
    z = -.13; fr = (.80, .74, .62); j = lambda a, b, c, d: m.box((x + (a + b) / 2, y + (c + d) / 2, z), (b - a, d - c, .07), 'painted', fr, .008, 1 if d - c > b - a else 0)
    t = .055; j(-w / 2, -w / 2 + t, 0, h); j(w / 2 - t, w / 2, 0, h); j(-w / 2 + t, w / 2 - t, 0, t); j(-w / 2 + t, w / 2 - t, h - t, h); m.box((x, y + h / 2, z + .004), (.035, h - 2 * t, .045), 'painted', fr, .006, 1); m.box((x, y + h * .62, z + .004), (w - 2 * t, .032, .045), 'painted', fr, .006)
    quad(m, x - w / 2 + t * .6, x + w / 2 - t * .6, y + t * .6, y + h - t * .6, z - .012, 'glass', (1, 1, 1), grp); m.box((x, y - .035, .05), (w + .22, .075, .24), sill, (1, 1, 1), .012); m.box((x, y + h + .075, .012), (w + .30, .15, .10), 'beam', (1.5, 1.4, 1.3), .015)
    if shutters:
        for sg in (-1, 1):
            c = x + sg * (w / 2 + w * .27 + .02); hw = w * .27; a = sg * .10
            with m.at((c, y + h / 2, .045), a):
                m.box((0, 0, 0), (hw * 2, h, .032), 'painted', shut, .006, 1); [m.box((0, q, .024), (hw * 1.8, .055, .022), 'painted', np.array(shut) * .9, .005) for q in (-h * .33, h * .33)]; m.box((0, 0, .022), (.04, h * .80, .018), 'painted', np.array(shut) * .85, .004, 1, r=rotm((0, 0, 1), sg * .30)); [m.box((-sg * hw * .72, q, .028), (hw * .5, .025, .012), 'iron', (1, 1, 1), .003) for q in (-h * .33, h * .33)]
    if box:
        with m.at((x, y - .16, .17)): m.box((0, 0, 0), (w + .10, .15, .18), 'weathered', (.9, .8, .7), .01); m.at; [m.box((q * w * .38, -.10, -.05), (.04, .10, .10), 'beam') for q in (-1, 1)]
        with m.at((x, y - .10, .17)): foliage(m, w + .16, .26, .20, 60, FLOWER[seed % 3], seed, nf=16)
def door(m, x, w, h, tint, grp=0, arch=False):
    z = -.12; n = 5; bw = (w - .12) / n
    for i in range(n): m.box((x - w / 2 + .06 + bw * (i + .5), h / 2, z), (bw - .006, h - .08, .05), 'painted', np.array(tint) * (1 + .12 * (rng.random() - .5)), .007, 1)
    [m.box((x + sg * (w / 2 - .02), h / 2, z + .03), (.09, h, .12), 'beam', (1.3, 1.2, 1.1), .012, 1) for sg in (-1, 1)]; m.box((x, h + .09, .015), (w + .42, .20, .16), 'beam', (1.35, 1.25, 1.15), .02)
    for y in (h * .22, h * .78): m.box((x - w * .12, y, z + .034), (w * .62, .05, .014), 'iron', bev=.004); m.lathe([(.034, 0), (.03, .012), (0, .016)], 8, 'iron') if False else None
    with m.at((x + w * .30, h * .47, z + .05), rotm((1, 0, 0), np.pi / 2)): m.tube([(np.sin(a) * .055, .0, np.cos(a) * .055) for a in np.linspace(0, TAU, 13)], .009, 6, 'iron', cap=False)
    m.box((x, -.02, .26), (w + .42, .16, .52), 'ashlar', bev=.03); m.box((x, -.12, .55), (w + .8, .16, .5), 'ashlar', bev=.03)


# ---- 屋根 -------------------------------------------------------------------------------------------
def tiles(m, w, L, tint=(1, 1, 1), tw=.27, ex=.35, seed=0, cut=None):
    """瓦の面。原点は棟、x は棟に沿う、下り坂は +z へ L。面の法線は +y。cut(x,s)→True の所は葺かない"""
    g = np.random.default_rng(seed + 1000); nx = int(round(w / tw)); tw = w / nx; ns = int(np.ceil(L / ex)); P, N, U, I, T = [], [], [], [], []
    a = np.array([-.5, -.27, 0., .27, .5]); hh = np.array([0, .040, .052, .040, 0]); nxn = np.array([-.75, -.42, 0, .42, .75])
    for r in range(ns):
        s0, s1 = max(0, r * ex - .05), min(L + .06, (r + 1) * ex + .03)
        for i in range(nx):
            x = -w / 2 + tw * (i + .5)
            if cut and cut(x, (s0 + s1) / 2): continue
            j = g.normal(size=4); y0, y1 = .012 + .006 * j[0], .046 + .008 * j[1]; dx = .010 * j[2]; c = len(P); tn = (.80 + .38 * g.random()) * np.array([1, .96 + .10 * g.random(), .92 + .2 * g.random()]); uo = g.random(2)
            for k in range(5): xx = x + a[k] * tw * 1.03 + dx; n = unit(A(nxn[k], 1, -(y1 - y0) / ex)); P.append((xx, y0 + hh[k] * .85, s0)); P.append((xx + .012 * j[3], y1 + hh[k], s1)); P.append((xx + .012 * j[3], y1 + hh[k], s1)); P.append((xx + .012 * j[3], y1 + hh[k] - .030, s1 - .004)); N += [n, n, A(0, .25, 1), A(0, -.3, 1)]; q = (k / 4 * .26 + uo[0], uo[1]); U += [q, (q[0], q[1] + .3), (q[0], q[1] + .3), (q[0], q[1] + .33)]; T += [tn * .82, tn, tn * .95, tn * .6]
            for k in range(4): b = c + k * 4; I += [(b, b + 5, b + 4), (b, b + 1, b + 5), (b + 2, b + 7, b + 6), (b + 2, b + 3, b + 7)]
    m.add(P, N, U, I, 'clay', np.array(T) * np.asarray(tint, float))
    G = np.array([[(-w / 2, -.012, 0), (-w / 2, -.012, L)], [(w / 2, -.012, 0), (w / 2, -.012, L)]], float); xs = np.linspace(-w / 2, w / 2, max(2, int(w / .28) + 1)); zs = np.linspace(0, L, max(2, int(L / .30) + 1)); G = np.stack(np.broadcast_arrays(xs[:, None], -.010, zs[None]), -1); H = None if cut is None else np.array([[bool(cut((x0 + x1) / 2, (z0 + z1) / 2)) for z0, z1 in zip(zs[:-1], zs[1:])] for x0, x1 in zip(xs[:-1], xs[1:])]); m.grid(G if H is not None else G[[0, -1]][:, [0, -1]], 'clay', (.20, .13, .10), None, N=np.broadcast_to(A(0, 1, 0), (G if H is not None else G[[0, -1]][:, [0, -1]]).shape), hole=H)   # 瓦の下地
def gable_roof(m, w, d, h, pitch, over=.42, eave=.40, tint=(1, 1, 1), seed=0, chim=None):
    """棟は x 方向。壁の上端 y=h。奥行 d"""
    rise = d / 2 * np.tan(pitch); L = (d / 2 + eave) / np.cos(pitch); W = w + 2 * over; top = h + rise + .10
    for sg in (1, -1):
        R = ry(0 if sg > 0 else np.pi) @ rotm((1, 0, 0), pitch)
        with m.at((0, top, 0), R):
            cu = None if chim is None or chim[1] != sg else (lambda x, s: abs(x * sg - chim[0]) < .30 and chim[2] - .34 < s < chim[2] + .30); tiles(m, W, L, tint, seed=seed + sg, cut=cu); G = np.array([[(-W / 2, -.035, L), (-W / 2, -.035, 0)], [(W / 2, -.035, L), (W / 2, -.035, 0)]], float); uv = G[..., [2, 0]] / 1.6; m.grid(G[::-1], 'beam', (2.0, 1.8, 1.6), uv[::-1], N=np.broadcast_to(A(0, -1, 0), G.shape))
            for x in np.arange(-W / 2 + .25, W / 2 - .1, .62): m.box((x, -.085, L - .42), (.075, .10, .95), 'beam', (1.5, 1.4, 1.2), .01, 2)
            for x in (-W / 2, W / 2): m.box((x, -.03, L / 2), (.05, .17, L + .05), 'beam', (1.6, 1.45, 1.3), .012, 2)
    n = int(W / .34)
    for i in range(n):   # 棟瓦
        x = -W / 2 + W * (i + .5) / n; a = np.linspace(-1.25, 1.25, 7); q = np.random.default_rng(seed + i + 1000); t = np.array(tint) * (.8 + .35 * q.random()); X = np.array([-.5, .5]) * W / n * 1.12; G = np.stack([np.broadcast_to(x + X[:, None], (2, 7)), top + .02 + .015 * q.random() + (np.cos(a) - 1)[None] * .15 + .135 + X[:, None] * .05, np.broadcast_to(np.sin(a) * .15, (2, 7))], -1); m.grid(G[:, ::-1], 'clay', t)
    perch(m, (-W / 2 + .2, top + .15, 0), (W / 2 - .2, top + .15, 0), int(W / .30)); return top
def thatch(m, w, L, pitch_y=0., th=.30, seed=0, tint=(1, 1, 1), nx=None):
    """かやぶきの一面。原点は棟、+z へ下る。軒先は丸く、段をつけて葺く"""
    nx = nx or int(w / .22) + 1; x = np.linspace(-w / 2, w / 2, nx); s = np.concatenate([np.linspace(0, L, int(L / .13) + 1)]); X, Q = np.meshgrid(x, s, indexing='ij'); q = np.stack([X * 1.6 + seed, Q * 1.6, 0 * X], -1); st = .5; fr = (Q + .10 * noise(q * 1.7, 4)) / st % 1; lay = .05 * fr - .055 * ss(.86, 1.0, fr); Y = th + lay * (Q > .2) + .05 * fbm(q, 3, seed) + .018 * noise(q * 5, 9); sag = .10 * np.sin(np.pi * np.clip(Q / L, 0, 1)); Y = Y - sag * .5
    P = np.stack([X, Y, Q], -1); a = np.linspace(0, np.pi * .62, 6)[1:]; R = th * .52; e = np.stack([np.broadcast_to(X[:, -1:], (nx, 5)), Y[:, -1:] - R + R * np.cos(a), np.broadcast_to(L + R * np.sin(a) * .9, (nx, 5))], -1); b = np.stack([X[:, -1:], 0 * X[:, -1:], L + 0 * X[:, -1:] - .05], -1); P = np.concatenate([P, e, b], 1); dv = np.concatenate([np.zeros((nx, 1)), np.cumsum(np.linalg.norm(np.diff(P, axis=1), axis=2), 1)], 1); uv = np.stack([X[:, :1] / .9 + 0 * dv, -dv / .9], -1); sh = np.ones(P.shape[:2]); sh[:, :len(s)] = .80 + .30 * fr; sh[:, len(s):] = np.linspace(1.0, .55, 6); tn = np.array(tint)[None, None] * sh[..., None]
    m.grid(P[::-1], 'straw', tn[::-1], uv[::-1]); u = np.array([[(-w / 2, 0, 0), (-w / 2, 0, L)], [(w / 2, 0, 0), (w / 2, 0, L)]], float); m.grid(u, 'straw', np.array(tint) * .42, u[..., [0, 2]] / .9, N=np.broadcast_to(A(0, -1, 0), u.shape))
    for sg, k in ((-1, 0), (1, -1)):   # けらばの切り口
        E_ = np.stack([P[k], np.stack([P[k, :, 0], np.minimum(P[k, :, 1], 0) + 0 * P[k, :, 0], P[k, :, 2]], -1)]); E_ = E_ if sg < 0 else E_[::-1]; m.grid(E_, 'straw', np.array(tint) * .72, E_[..., [1, 2]] / .9, N=np.broadcast_to(A(sg, 0, 0), E_.shape))
def chimney(m, x, z, y0, y1):
    m.box((x, (y0 + y1) / 2, z), (.62, y1 - y0, .56), 'rubble', (1.05, 1, .95), .03, 1); m.box((x, y1 + .05, z), (.78, .12, .72), 'ashlar', bev=.03); [m.lathe([(.105, 0), (.12, .04), (.10, .30), (.115, .34), (.08, .34), (.07, .1)], 10, 'clay') for _ in [0] if False]
    with m.at((x, y1 + .10, z)): m.lathe([(.13, 0), (.125, .05), (.105, .32), (.13, .36), (.09, .365), (.08, .10)], 12, 'clay', (.9, .85, .8))
    return world(m, (x, y1 + .5, z))
SMOKE = []


def house(i, b):
    w, d, h, k = b['w'], b['d'], b['h'], b['kind']; y = house_y(i); shut = BLUE[b['shut']]; g = i + 3; lime = [(1, 1, 1), (1, .95, .86), (1, .93, .88), (1, 1, .97), (.99, .96, .90), (1, .94, .84)][i]; tone = [(1, 1, 1), (.93, .95, .98), (1.05, 1, .92), (.96, .9, .88), (1.02, 1, 1), (.92, .92, .95)][i]
    with S.at((b['p'][0], y, b['p'][1]), b['r']) as m:
        pl = .46; m.box((0, pl / 2 - .25, 0), (w + .10, pl + .5, d + .10), 'rubble', bev=.03); H = h - pl; dx = -w * .16 if k == 0 else w * .02; dw, dh = .98, 1.92
        with m.at((0, 0, d / 2)):   # 正面
            wn = [(dx + 1.75, .98 + .0, .86, 1.02), (dx - 1.55, .98, .74, .96)] if k == 0 else [(dx + 1.95, .98, .92, 1.0), (dx - 1.95, .98, .92, 1.0)]; wn = [q for q in wn if abs(q[0]) + q[2] / 2 < w / 2 - .25]; holes = [(dx - dw / 2, dx + dw / 2, 0, dh - 0)] + [(q[0] - q[2] / 2, q[0] + q[2] / 2, q[1], q[1] + q[3]) for q in wn]
            with m.at((0, pl - .02, 0)): wall(m, w, H, [(o[0], o[1], max(0, o[2] - pl), o[3] - pl) for o in holes], tint=lime)
            m.box((dx, .24, -.06), (dw, .50, .14), 'ashlar'); 
            with m.at((0, .0, 0)): door(m, dx, dw, dh, shut); [window(m, q[0], q[1], q[2], q[3], shut, g, True, i * 2 + j) for j, q in enumerate(wn)]
            if k == 1: [m.box((q, pl + H / 2, .02), (.17, H, .10), 'beam', (1.3, 1.2, 1.1), .02, 1) for q in (-w / 2 + .10, dx - .92, dx + .92, w / 2 - .10)]; m.box((0, h - .10, .025), (w, .20, .11), 'beam', (1.3, 1.2, 1.1), .02); [m.beam((dx + sg * 1.05, pl + .1, .02), (dx + sg * 1.32, h - .2, .02), .09, .15, 'beam', (1.3, 1.2, 1.1)) for sg in (-1, 1)]
            # 扉の灯り
            with m.at((dx + dw / 2 + .30, 1.78, .02)): lantern_wall(m, g)
        pitch = .80 if k == 0 else .88; rise = d / 2 * np.tan(pitch)
        for sg in (-1, 1):   # 妻側
            with m.at((sg * w / 2, 0, 0), sg * np.pi / 2):
                q = (0., 1.0, .78, .95); u = (0., h + rise * .22, .56, .66)
                with m.at((0, pl - .02, 0)): wall(m, d, H, [(q[0] - q[2] / 2, q[0] + q[2] / 2, q[1] - pl, q[1] - pl + q[3])] if sg > 0 or k else [], tint=lime, gable=rise)
                if sg > 0 or k: window(m, *q, shut, g, True, i + 9)
                if k == 1: [m.box((e, pl + H / 2, .02), (.17, H, .10), 'beam', (1.3, 1.2, 1.1), .02, 1) for e in (-d / 2 + .10, d / 2 - .10)]; m.box((0, h - .02, .025), (d, .20, .11), 'beam', (1.3, 1.2, 1.1), .02); m.box((0, h + rise * .45, .02), (.15, rise * .85, .09), 'beam', (1.3, 1.2, 1.1), .02, 1); [m.beam((e * d * .40, h + .1, .02), (e * .1, h + rise * .72, .02), .08, .14, 'beam', (1.3, 1.2, 1.1)) for e in (-1, 1)]
        with m.at((0, 0, -d / 2), np.pi):
            with m.at((0, pl - .02, 0)): wall(m, w, H, [(-.45, .35, 1.0 - pl, 1.9 - pl)], tint=lime)
            window(m, -.05, 1.0, .8, .9, shut, g, False)
        cx = w * .27 * (1 if i % 2 else -1); chim = (cx, -1, .75); top = gable_roof(m, w, d, h, pitch, tint=tone, seed=i * 10, chim=chim); SMOKE.append(chimney(m, cx, -.62, h + rise * .4, top + .62))
        # 扉のわきの鉢とたる
        with m.at((dx - dw / 2 - .42, 0, d / 2 + .34)): pot(m, .20, i)
        if i % 2 == 0:
            with m.at((w / 2 - .5, 0, d / 2 + .42)): barrel(m)
        else:
            with m.at((w / 2 - .75, 0, d / 2 + .40), .1): bench(m, 1.15)
        solid_b(b['p'][0], b['p'][1], w / 2 + .12, d / 2 + .12, b['r'], y + top)
def pot(m, r, seed): m.lathe([(r * .66, 0), (r * .70, .02), (r * .95, r * 1.35), (r * 1.08, r * 1.4), (r * 1.08, r * 1.6), (r * .92, r * 1.6), (r * .9, r * 1.4)], 16, 'clay', (.95, .85, .8)); m.disc((0, r * 1.42, 0), r * .9, 16, 'tilth', (.6, .6, .6)); foliage_at(m, (0, r * 1.45, 0), r * 2.5, r * 2.5, r * 1.5, 70, FLOWER[seed % 3], seed + 50)
def foliage_at(m, p, *a, **k):
    with m.at(p): foliage(m, *a, **k)
def barrel(m, r=.30, h=.78):
    y = np.linspace(0, h, 9); m.lathe([(r * (.80 + .20 * np.sin(np.pi * t / h)), t) for t in y] + [(r * .74, h), (r * .74, h - .04)], 20, 'weathered', (1, .9, .8), uvk=2); m.disc((0, h - .04, 0), r * .75, 20, 'weathered', (.8, .7, .6)); [m.lathe([(r * (.805 + .20 * np.sin(np.pi * t / h)) + .006, t - .018), (r * (.805 + .20 * np.sin(np.pi * t / h)) + .009, t), (r * (.805 + .20 * np.sin(np.pi * t / h)) + .006, t + .018)], 20, 'iron') for t in (.10, .26, h - .26, h - .10)]
def bench(m, w=1.2, d=.30, h=.42, mat='weathered'): m.box((0, h, 0), (w, .055, d), mat, bev=.015); [m.box((sg * (w / 2 - .14), h / 2, 0), (.06, h, d * .82), mat, (.9, .85, .8), .012, 1) for sg in (-1, 1)]; m.box((0, h * .45, 0), (w - .3, .06, .04), mat, (.85, .8, .75), .01)
def lantern(m, s=1., grp=9):
    """鉄の角灯。原点は吊り輪"""
    with m.at((0, 0, 0), None, s):
        m.tube([(np.sin(a) * .03, -.03 + np.cos(a) * .03, 0) for a in np.linspace(0, TAU, 9)], .006, 5, 'iron', cap=False); m.lathe([(.12, -.155), (.10, -.12), (.035, -.075), (.022, -.06), (0, -.055)], 8, 'iron'); m.lathe([(.075, -.40), (.115, -.40), (.118, -.375), (.098, -.37)], 8, 'iron'); m.disc((0, -.40, 0), .11, 8, 'iron', up=-1); [m.box((np.sin(a) * .098, -.265, np.cos(a) * .098), (.014, .22, .014), 'iron', bev=.002, grain=1) for a in np.arange(8) * TAU / 8 if True]; m.lathe([(.082, -.375), (.086, -.265), (.082, -.155)], 8, 'glow', (1, .72, .36), grp=grp)
def lantern_wall(m, grp): m.tube([(0, .16, 0), (0, .20, .10), (0, .20, .20), (0, .17, .22)], .011, 6, 'iron'); m.box((0, .12, .012), (.05, .14, .02), 'iron', bev=.004); m.at; _l(m, (0, .15, .22), .72, grp)
def _l(m, p, s, grp, power=.8):
    with m.at(p): lantern(m, s, grp); lamp(m, (0, -.26 * s, .0), power)


# ---- 風車 -------------------------------------------------------------------------------------------
HUB_Y, HUB_Z, TILT = 10.7, 3.75, .135
def mill():
    y0 = MILL_Y; R0, R1, HB = 4.35, 3.55, 3.55; aw = .42   # 台の外半径・内半径・高さ・アーチの半角
    with S.at((MILL[0], y0, MILL[1]), FACE) as m:
        th = np.linspace(-np.pi, np.pi, 145); arches = [0., np.pi / 2, -np.pi / 2]; af = np.linspace(-1, 1, 15); th = np.unique(np.round(np.concatenate([[t for t in th if all(abs((t - a + np.pi) % TAU - np.pi) > aw + .015 for a in arches)]] + [a + aw * af for a in arches]), 6))
        def foot(t):
            f = np.zeros_like(t)
            for a in arches: d = np.abs((t - a + np.pi) % TAU - np.pi) / aw; f = np.where(d <= 1.0001, 1.45 + 1.25 * np.sqrt(np.clip(1 - np.minimum(d, 1) ** 2, 0, 1)), f)
            return f
        T, V = np.meshgrid(th, np.linspace(0, 1, 9), indexing='ij'); F = foot(T); ins = np.zeros(len(th), bool)
        for a in arches: ins |= np.abs((th - a + np.pi) % TAU - np.pi) < aw - 1e-4
        # アーチのすそは垂直なので、開口の両わきで列を 2 重にする
        cols = []
        for i, t in enumerate(th):
            e = [a for a in arches if abs(abs((t - a + np.pi) % TAU - np.pi) - aw) < 1e-4]
            if e: left = ((t - e[0] + np.pi) % TAU - np.pi) < 0; cols += [(t, 0.), (t, 1.45)] if left else [(t, 1.45), (t, 0.)]
            else: cols.append((t, float(foot(np.array(t)))))
        tt, ff = np.array(cols).T; ys = np.linspace(0, 1, 9); Y = ff[:, None] + (HB - ff[:, None]) * ys; r = R0 - .10 * Y / HB; wob = .03 * fbm(np.stack([np.sin(tt)[:, None] * 4 + 0 * Y, Y, np.cos(tt)[:, None] * 4 + 0 * Y], -1), 3, 6)
        for rad, fl, mt in ((r + wob, False, 'rubble'), (0 * r + R1, True, 'limewash')):
            P = np.stack([np.sin(tt)[:, None] * rad, Y, np.cos(tt)[:, None] * rad], -1); uv = np.stack([np.broadcast_to(tt[:, None] / TAU * round(TAU * R0 / SIZE[mt]), Y.shape), Y / SIZE[mt]], -1); m.grid(P, mt, (1, 1, 1) if not fl else (.95, .9, .82), uv, flip=fl)
        # アーチの内側の厚みと、縁の石
        for a in arches:
            q = np.linspace(0, 1, 23); path = [(-1, y) for y in np.linspace(0, 1.45, 5)[:-1]] + [(np.sin(b), 1.45 + 1.25 * np.cos(b)) for b in np.linspace(-np.pi / 2, np.pi / 2, 15)] + [(1, y) for y in np.linspace(1.45, 0, 5)[1:]]; path = np.array(path); an = a + path[:, 0] * aw
            G = np.stack([np.stack([np.sin(an) * rr, path[:, 1], np.cos(an) * rr], -1) for rr in (R1, R0 + .02)], 1); m.grid(G, 'ashlar', (.95, .92, .88))
            n = 15
            for j in range(n):
                b0 = -np.pi / 2 + np.pi * (j + .5) / n; px, py = np.sin(b0), np.cos(b0); al = a + px * aw * 1.10; c = (np.sin(al) * (R0 - .10), 1.45 + 1.25 * py * 1.12, np.cos(al) * (R0 - .10)); key = j == n // 2; m.box(c, (.40 if not key else .46, .27 if not key else .32, .46 if not key else .54), 'ashlar', (1.02, 1, .96), .025, r=ry(al) @ rotm((0, 0, 1), np.pi / 2 - b0 * 1.0))
            for sg in (-1, 1): [m.box((np.sin(a + sg * aw * 1.10) * (R0 - .10), .18 + .36 * j, np.cos(a + sg * aw * 1.10) * (R0 - .10)), (.42 if j % 2 else .32, .345, .46), 'ashlar', (1.02, 1, .96), .025, r=ry(a + sg * aw * 1.10)) for j in range(4)]
        m.disc((0, .05, 0), R1 + .1, 40, 'flags'); m.lathe([(R0 + .55, -.7), (R0 + .5, .0), (R0 + .30, .06), (R1, .055)], 64, 'flags', uvk=12)
        # 梁の見える天井
        m.disc((0, HB - .10, 0), R1, 40, 'deal', (.62, .55, .48), up=-1); [m.box((x, HB - .22, 0), (.16, .20, 2 * np.sqrt(max(.1, (R1 + .05) ** 2 - x * x))), 'beam', (1.6, 1.5, 1.35), .015, 2) for x in (-2.7, -1.75, 1.75, 2.7)]; [m.box((0, HB - .24, z), (3.5, .24, .20), 'beam', (1.6, 1.5, 1.35), .015) for z in (-1.7, 2.3)]
        # 塔
        rt = lambda y: 4.02 + (2.72 - 4.02) * ((y - HB) / (9.85 - HB)) ** .92
        m.lathe([(R0 - .02, HB - .02), (R0 + .16, HB + .02), (R0 + .18, HB + .13), (R0 + .02, HB + .20), (4.0, HB + .26)], 72, 'ashlar', uvk=12, wob=(.012, 2.)); perchring(m, R0 + .10, HB + .17, 46)
        ys = np.linspace(HB + .2, 9.85, 17); n = 72; an = np.linspace(-np.pi, np.pi, n + 1); wins = [(0.0, 5.05, .74, .98), (1.75, 6.2, .60, .80), (-1.9, 5.4, .60, .80), (.95, 7.9, .54, .70), (3.0, 7.0, .56, .72)]; ex = []
        yy = np.unique(np.round(np.concatenate([ys] + [np.array([q[1], q[1] + q[3]]) for q in wins]), 4)); aa = np.unique(np.round(np.concatenate([an] + [np.array([q[0] - q[2] / 2 / rt(q[1]), q[0] + q[2] / 2 / rt(q[1])]) for q in wins]), 5)); T, Y = np.meshgrid(aa, yy, indexing='ij'); rr = rt(Y); w = .045 * fbm(np.stack([np.sin(T) * 3, Y * .8, np.cos(T) * 3], -1), 3, 15); e = np.ones_like(T)
        for q in wins: e = np.minimum(e, ss(0, .35, np.hypot(np.maximum(np.abs(T - q[0]) * rr - q[2] / 2, 0), np.maximum(np.maximum(q[1] - Y, Y - q[1] - q[3]), 0))))
        rr = rr + w * e; P = np.stack([np.sin(T) * rr, Y, np.cos(T) * rr], -1); cT, cY = (aa[:-1] + aa[1:]) / 2, (yy[:-1] + yy[1:]) / 2; H = np.zeros((len(cT), len(cY)), bool)
        for q in wins: H |= (np.abs(cT - q[0])[:, None] * rt(q[1]) < q[2] / 2) & ((cY > q[1]) & (cY < q[1] + q[3]))[None]
        m.grid(P, 'limewash', (1, 1, 1), np.stack([T / TAU * 8, Y / 3.0], -1), hole=H, closed=True)
        for j, q in enumerate(wins):
            sl = np.arctan2(rt(q[1]) - rt(q[1] + 1), 1.); 
            with m.at((np.sin(q[0]) * rt(q[1]), q[1], np.cos(q[0]) * rt(q[1])), ry(q[0]) @ rotm((1, 0, 0), -sl)):
                w_, h_ = q[2], q[3]
                for p, r_, nn in (((-w_ / 2, 0), (w_ / 2, 0), (0, 1, 0)), ((-w_ / 2, h_), (w_ / 2, h_), (0, -1, 0)), ((-w_ / 2, 0), (-w_ / 2, h_), (1, 0, 0)), ((w_ / 2, 0), (w_ / 2, h_), (-1, 0, 0))): G = np.array([[(*p, .02), (*p, -.30)], [(*r_, .02), (*r_, -.30)]], float); f = np.cross(G[1, 0] - G[0, 0], G[0, 1] - G[0, 0]) @ A(*nn) > 0; G = G if f else G[::-1]; m.grid(G, 'limewash', (.95, .93, .9), np.stack([G[..., 0] + G[..., 1], G[..., 2]], -1) / 3, N=np.broadcast_to(A(*nn), G.shape))
                with m.at((0, 0, -.06)): window(m, 0, 0, w_, h_, BLUE[0], 1, j == 0, j, shutters=j == 0)
        m.lathe([(rt(HB + .24) + .012, HB + .26), (rt(HB + .7) + .012, HB + .72)], 72, 'painted', (.22, .36, .58), uvk=16, wob=(.045, 1.)) if False else None
        # 帽子の屋根
        m.lathe([(2.70, 9.75), (3.02, 9.86), (3.02, 10.02), (2.75, 10.04)], 48, 'beam', (1.6, 1.5, 1.3), uvk=10); prof = lambda t: (3.10 * np.cos(t * np.pi / 2) ** .72 * (1 - .10 * t) + .02, 9.95 + 3.35 * np.sin(t * np.pi / 2) ** .92)
        shingles(m, prof, 15); m.lathe([(2.95, 9.98), (2.6, 10.6), (1.9, 11.7), (.9, 12.7), (0, 13.1)], 24, 'beam'); m.lathe([(.16, 13.12), (.20, 13.2), (.10, 13.34), (.05, 13.42), (.045, 13.75), (0, 13.80)], 10, 'iron'); perch(m, (0, 13.8, 0), (.01, 13.8, 0), 1)
        # 風見（鳥の形）
        vane(m, (0, 13.70, 0))
        # 帆の軸が出る所
        with m.at((0, HUB_Y, 0), rotm((1, 0, 0), -TILT)): m.box((0, .0, 2.55), (1.35, 1.25, .9), 'weathered', bev=.04, grain=2); m.box((0, .68, 2.62), (1.65, .10, 1.10), 'weathered', (.8, .75, .7), .02, 2); m.tube([(0, 0, 2.6), (0, 0, HUB_Z - .1)], .20, 16, 'beam', (1.6, 1.4, 1.2), uvv=1)
        # 尾の棒（風車の向きを変える支え）
        for sg in (-1, 1): m.beam((sg * 1.5, 10.1, -2.4), (sg * .25, .9, -7.0), .14, .16, 'weathered')
        m.beam((0, 10.3, -2.6), (0, .45, -7.4), .20, .22, 'weathered'); m.box((0, .35, -7.35), (.36, .9, .36), 'ashlar', bev=.03)
        # 石臼の台と漏斗
        with m.at((0, .05, 1.35)):
            [m.box((sx * .62, .46, sz * .56), (.13, .92, .13), 'beam', (1.7, 1.55, 1.4), .014, 1) for sx in (-1, 1) for sz in (-1, 1)]; [m.box((0, .86, sz * .56), (1.46, .16, .12), 'beam', (1.7, 1.55, 1.4), .014) for sz in (-1, 1)]; [m.box((sx * .62, .86, 0), (.12, .16, 1.1), 'beam', (1.7, 1.55, 1.4), .014, 2) for sx in (-1, 1)]; m.box((0, .955, 0), (1.52, .045, 1.32), 'deal', bev=.01)
            m.lathe([(.66, .98), (.665, 1.0), (.665, 1.15), (.65, 1.16), (.05, 1.17)], 36, 'ashlar', (.95, .93, .9), uvk=2)      # 下臼
            m.lathe([(.76, .98), (.775, .985), (.775, 1.22), (.745, 1.225), (.745, 1.0)], 30, 'weathered', (1.1, 1., .9), uvk=3)  # 桶の枠
            [m.box((sx * .60, 1.55, 0), (.07, 1.1, .07), 'beam', (1.7, 1.55, 1.4), .01, 1) for sx in (-1, 1)]; [m.box((0, 1.92, sz * .33), (1.3, .06, .06), 'beam', (1.7, 1.55, 1.4), .01) for sz in (-1, 1)]; [m.box((sx * .60, 1.92, 0), (.06, .06, .72), 'beam', (1.7, 1.55, 1.4), .01, 2) for sx in (-1, 1)]
            for a in range(4):   # 漏斗
                with m.at((0, 0, 0), a * np.pi / 2): G = np.array([[(-.10, 1.52, .10), (-.42, 2.08, .42)], [(.10, 1.52, .10), (.42, 2.08, .42)]]); m.grid(G, 'deal', (.95, .9, .85), np.stack([G[..., 1], G[..., 0]], -1) / 1.6); m.grid(G[::-1] - A(0, 0, .025), 'deal', (.7, .65, .6), np.stack([G[..., 1], G[..., 0]], -1) / 1.6); m.box((0, 2.08, .42), (.90, .05, .05), 'beam', (1.7, 1.55, 1.4), .008)
            m.beam((.30, 1.02, .62), (.52, .70, 1.02), .20, .05, 'deal', (.9, .85, .8)); [m.beam((.30 + q, 1.05, .62), (.52 + q, .73, 1.02), .025, .10, 'deal', (.85, .8, .75)) for q in (-.10, .10)]   # 粉の樋
        ANCH.update(hopper=world(m, (0, 2.0, 1.35)), spout=world(m, (.53, .72, 2.40)), sackAt=world(m, (.55, .06, 2.50)), millStand=world(m, (-.62, .06, 3.05)), sackStand=world(m, (.2, .06, 3.6)), pile=world(m, (3.7, .116, 4.4)), millFront=world(m, (0, 0, 7.5)), hub=world(m, (0, HUB_Y, 0) + rotm((1, 0, 0), -TILT) @ A(0, 0, HUB_Z)))
        # 外の道具：手押し車、樽、積み場の台、織り機の小屋
        with m.at((-4.6, 0, 3.9), .5): cart(m)
        with m.at((-3.1, 0, 4.75), .2): barrel(m)
        with m.at((3.7, .0, 4.4), -.2): m.box((0, .09, 0), (2.3, .05, 1.5), 'weathered', bev=.012); [m.box((x, .035, 0), (.10, .09, 1.5), 'beam', (1.5, 1.4, 1.3), .012, 2) for x in (-1, 0, 1)]
        with m.at((6.1, 0, .9), .55): loom(m)
        for a in (-1, 1):
            with m.at((np.sin(a * .66) * (R0 + .02), 2.55, np.cos(a * .66) * (R0 + .02)), a * .66): lantern_wall(m, 1)
        _l(m, (0, HB - .35, 2.3), .8, 1, 1.3)
        for a0, a1 in ((aw + .02, np.pi / 2 - aw - .02), (np.pi / 2 + aw + .02, TAU - np.pi / 2 - aw - .02), (TAU - np.pi / 2 + aw + .02, TAU - aw - .02)):
            for a in np.linspace(a0, a1, max(3, int((a1 - a0) / .19))): p = world(m, (np.sin(a) * 3.95, 0, np.cos(a) * 3.95)); solid_c(p[0], p[2], .52, y0 + 9, cam=False)
        solid_c(MILL[0], MILL[1], 4.4, y0 + 13); SOLIDS[-1]['camonly'] = True; p = world(m, (0, 0, 1.35)); solid_c(p[0], p[2], .95, y0 + 2, cam=False); p = world(m, (0, 0, 0)); solid_c(p[0], p[2], .35, y0 + 3, cam=False); p = world(m, (0, 0, -7.35)); solid_c(p[0], p[2], .5, y0 + 1, cam=False); p = world(m, (-4.6, 0, 3.9)); solid_c(p[0], p[2], .95, y0 + 1, cam=False); p = world(m, (3.7, 0, 4.4)); solid_b(p[0], p[2], 1.2, .8, FACE - .2, y0 + 1, cam=False); p = world(m, (6.1, 0, .9)); solid_b(p[0], p[2], 1.25, .95, FACE + .55, y0 + 2.4, cam=False)
    # 動くところ
    sx = part('shaft', (MILL[0], y0, MILL[1]), FACE); sx.lathe([(.13, .05), (.17, .10), (.17, 3.45)], 8, 'beam', (1.7, 1.5, 1.3), uvk=1); gear(sx, 2.86, 1.12, 40, True); [sx.lathe([(.185, y), (.19, y + .03), (.185, y + .06)], 12, 'iron') for y in (.35, 2.3)]
    nt = part('nut', world_of((0, 0, 1.35)), FACE); nt.lathe([(.05, 1.1), (.05, 3.3)], 8, 'iron'); gear(nt, 2.86, .245, 9, False); nt.lathe([(.62, 1.165), (.64, 1.18), (.64, 1.32), (.61, 1.34), (.16, 1.355), (.13, 1.30), (0, 1.29)], 40, 'ashlar', (.92, .90, .88), uvk=2); [nt.box((0, 1.365, 0), (.42, .035, .07), 'iron', bev=.006)]; [nt.box((np.sin(a) * .40, 1.36, np.cos(a) * .40), (.035, .02, .30), 'ashlar', (.55, .52, .5), .006, 2, r=ry(a)) for a in np.arange(8) * TAU / 8]
    sails()
def world_of(p): c, s = np.cos(FACE), np.sin(FACE); return (MILL[0] + p[0] * c + p[2] * s, MILL_Y + p[1], MILL[1] - p[0] * s + p[2] * c)
def perchring(m, r, y, n): [PERCH.append([*world(m, (np.sin(a) * r, y, np.cos(a) * r))]) for a in np.arange(n) * TAU / n]
def shingles(m, prof, rows):
    ts = np.linspace(0, .985, rows + 1); g = np.random.default_rng(3); P, N, U, I, T = [], [], [], [], []
    for r in range(rows):
        r0, y0 = prof(ts[r]); r1, y1 = prof(min(ts[r + 1] + .018, 1.)); n = max(7, int(TAU * r0 / .26)); sl = unit(A(y1 - y0, r0 - r1)); 
        for i in range(n):
            a = TAU * (i + .5 * (r % 2) + .12 * g.random()) / n; hw = TAU / n * .49; j = .02 + .018 * g.random(); c = len(P); tn = np.array([1, .96, .9]) * (.72 + .55 * g.random()); uo = g.random(2) * 4; dy = .05 * g.random()
            for q, rr, yy, o, nn, sh in ((0, r0, y0 - dy, j + .025, sl, 1.), (1, r1, y1, .004, sl, .7), (2, r0, y0 - dy, j + .025, A(sl[0] * .2, -1), .8), (3, r0, y0 - dy, 0, A(sl[0] * .2, -1), .5)):
                for e in (-1, 1): b = a + e * hw * (1 if q != 1 else .98); R = rr + o * sl[0]; P.append((np.sin(b) * R, yy + o * sl[1], np.cos(b) * R)); N.append((np.sin(b) * nn[0], nn[1], np.cos(b) * nn[0])); U.append((uo[0] + (.0 if q != 1 else .32), uo[1] + e * .075)); T.append(tn * sh)
            I += [(c, c + 1, c + 3), (c, c + 3, c + 2), (c + 4, c + 6, c + 7), (c + 4, c + 7, c + 5)]
    m.add(P, N, U, I, 'weathered', T)
def vane(m, p):
    with m.at(p): m.tube([(-.55, 0, 0), (.55, 0, 0)], .014, 6, 'iron'); q = np.array([(-.10, .02), (.06, .02), (.17, .10), (.26, .12), (.20, .17), (.13, .22), (.06, .16), (-.04, .13), (-.24, .24), (-.20, .10)]) * 1.6; P = np.concatenate([np.c_[q, 0 * q[:, 0] + .012], np.c_[q, 0 * q[:, 0] - .012]]); c = [(0, 1, 7), (1, 6, 7), (1, 2, 6), (2, 5, 6), (2, 4, 5), (2, 3, 4), (0, 7, 9), (7, 8, 9)]; m.add(P[:10], np.broadcast_to(A(0, 0, 1), (10, 3)), q, c, 'iron', (2.2, 1.9, 1.3)); m.add(P[10:], np.broadcast_to(A(0, 0, -1), (10, 3)), q, [t[::-1] for t in c], 'iron', (2.2, 1.9, 1.3))
def gear(m, y, r, n, spokes):
    m.lathe([(r - .13, y - .07), (r - .02, y - .07), (r, y - .05), (r, y + .05), (r - .02, y + .07), (r - .13, y + .07), (r - .13, y - .07)] if spokes else [(.05, y - .13), (r, y - .13), (r, y - .10), (.05, y - .10)], 48 if spokes else 18, 'weathered', (1.25, 1.1, .9), uvk=4 if spokes else 1)
    if not spokes: m.lathe([(.05, y + .10), (r, y + .10), (r, y + .13), (.05, y + .13)], 18, 'weathered', (1.25, 1.1, .9), uvk=1)
    for i in range(n):
        a = TAU * i / n
        if spokes: m.box((np.sin(a) * (r + .045), y, np.cos(a) * (r + .045)), (.055, .085, .13), 'deal', (.9, .85, .75), .01, 2, r=ry(a))
        else: m.tube([(np.sin(a) * (r - .035), y - .12, np.cos(a) * (r - .035)), (np.sin(a) * (r - .035), y + .12, np.cos(a) * (r - .035))], .020, 6, 'deal', (.9, .85, .75))
    if spokes: [m.box((0, y, 0), (.11, .11, 2 * r - .16), 'beam', (1.7, 1.55, 1.4), .012, 2, r=ry(a)) for a in (0, np.pi / 2)]
SAIL_L0, SAIL_L1, SAIL_W = 1.55, 7.75, 1.72
def sails():
    m = part('sails', world_of(A(0, HUB_Y, 0) + rotm((1, 0, 0), -TILT) @ A(0, 0, HUB_Z)), FACE); m.lathe([(.0, -.26), (.30, -.24), (.33, -.1), (.33, .1), (.28, .22), (0, .25)], 16, 'iron', (1.3, 1.2, 1.1)) if False else None
    with m.at((0, 0, 0), rotm((1, 0, 0), np.pi / 2)): m.lathe([(.24, -.45), (.30, -.36), (.30, .16), (.26, .26), (.12, .32), (0, .33)], 16, 'iron', (1.4, 1.3, 1.2))
    for k in range(4):
        with m.at((0, 0, 0), rotm((0, 0, 1), -k * np.pi / 2)):
            m.beam((0, 0, 0), (0, SAIL_L1 + .10, .02), .17 if k % 2 else .17, .20, 'weathered', (1.05, 1, .95), up=(0, 0, 1), bev=.02); tw = lambda y: .30 - .22 * (y - SAIL_L0) / (SAIL_L1 - SAIL_L0)   # ねじれ：根もとほど寝かせる
            def pt(u, y, z=.0): a = tw(y); return A(u * np.cos(a), y, .11 + z - u * np.sin(a) * 1.)
            for y in np.linspace(SAIL_L0, SAIL_L1, 17): m.beam(pt(-.30, y), pt(SAIL_W, y), .032, .042, 'weathered', (1.1, 1.05, 1), up=(0, 0, 1), bev=.006)
            for u in (-.30, .42, 1.06, SAIL_W): m.beam(pt(u, SAIL_L0 - .04, .03), pt(u, SAIL_L1 + .04, .03), .034, .045, 'weathered', (1.1, 1.05, 1), up=(0, 0, 1), bev=.006)
        c = part(f'cloth{k}', PARTS['sails']['pivot'], FACE); 
        with c.at((0, 0, 0), rotm((0, 0, 1), -k * np.pi / 2)):
            U_, Y_ = np.meshgrid(np.linspace(.10, SAIL_W + .03, 9), np.linspace(SAIL_L0 + .06, SAIL_L1 - .05, 41), indexing='ij'); u = (U_ - .10) / (SAIL_W - .07); v = (Y_ - Y_.min()) / np.ptp(Y_); a = tw(Y_); seg = np.abs(np.sin(v * np.pi * 4)); bil = (.10 + .16 * np.sin(np.pi * u)) * (.80 + .20 * seg) * ss(0, .06, v) * ss(1, .94, v); bil += .018 * np.sin(v * 60 + 4 * u) * (1 - seg) + .012 * fbm(np.stack([U_ * 3, Y_ * 2, 0 * U_ + k], -1), 3, k); P = np.stack([U_ * np.cos(a), Y_, .16 + bil - U_ * np.sin(a)], -1); uv = np.stack([U_, Y_], -1) / .32 * .45; tn = np.broadcast_to(np.array([1.16, 1.08, .94]), (*U_.shape, 3)).copy(); tn *= (1 - .10 * (np.abs(((v * 4) % 1) - .5) > .47))[..., None]
            c.grid(P, 'canvas', tn, uv, grp=np.round(v * 200)); c.grid((P - A(0, 0, .012))[::-1], 'canvas', tn[::-1] * .92, uv[::-1], grp=np.round(v * 200)[::-1])
def cart(m):
    m.box((0, .52, 0), (.92, .05, 1.35), 'weathered', bev=.012, grain=2); [m.box((sg * .46, .68, 0), (.04, .30, 1.38), 'weathered', (.95, .9, .85), .01, 2) for sg in (-1, 1)]; m.box((0, .68, -.68), (.92, .30, .04), 'weathered', bev=.01)
    for sg in (-1, 1): wheel(m, (sg * .60, .42, -.08), .42); m.beam((sg * .36, .50, .6), (sg * .30, .62, 1.75), .055, .07, 'weathered'); m.box((sg * .34, .26, .62), (.06, .5, .06), 'weathered', grain=1)
    m.tube([(-.62, .42, -.08), (.62, .42, -.08)], .035, 8, 'iron')
def wheel(m, c, r, n=10):
    with m.at(c, rotm((0, 0, 1), np.pi / 2)):
        m.lathe([(r - .07, -.03), (r - .005, -.03), (r - .005, .03), (r - .07, .03), (r - .07, -.03)], 28, 'weathered', uvk=2); m.lathe([(r - .005, -.032), (r + .008, -.03), (r + .008, .03), (r - .005, .032)], 28, 'iron', uvk=4); m.lathe([(0, -.09), (.05, -.09), (.065, -.04), (.065, .04), (.05, .09), (0, .09)], 12, 'weathered'); [m.beam((np.sin(a) * .05, 0, np.cos(a) * .05), (np.sin(a) * (r - .05), 0, np.cos(a) * (r - .05)), .035, .045, 'weathered', bev=.008) for a in np.arange(n) * TAU / n]
def loom(m):
    """帆布を織る機。差しかけ屋根の下"""
    [m.box((sx * 1.15, 1.10 if sz > 0 else 1.28, sz * .85), (.11, 2.2 if sz > 0 else 2.56, .11), 'weathered', bev=.015, grain=1) for sx in (-1, 1) for sz in (-1, 1)]; sl = np.arctan2(.36, 1.7)
    with m.at((0, 2.62, -1.05), rotm((1, 0, 0), sl)): thatch(m, 2.95, 2.25, th=.16, seed=4, tint=(1.25, 1.06, .80))
    [m.box((sx * .72, .62, 0), (.09, 1.24, .09), 'beam', (1.8, 1.6, 1.4), .012, 1) for sx in (-1, 1)]; [m.box((sx * .72, .55, .38), (.09, .10, .9), 'beam', (1.8, 1.6, 1.4), .012, 2) for sx in (-1, 1)]; [m.box((sx * .72, .30, .78), (.09, .60, .09), 'beam', (1.8, 1.6, 1.4), .012, 1) for sx in (-1, 1)]; m.tube([(-.82, 1.18, 0), (.82, 1.18, 0)], .055, 12, 'deal'); m.tube([(-.82, .62, .80), (.82, .62, .80)], .065, 12, 'deal')
    G = np.array([[(-.60, 1.215, .02), (-.60, .665, .84)], [(.60, 1.215, .02), (.60, .665, .84)]]); m.grid(G, 'canvas', (1.1, 1.03, .9), G[..., [0, 2]] / .32 * .5, flip=False); m.grid(G[::-1] - A(0, .01, .01), 'canvas', (.9, .85, .75), G[..., [0, 2]] / .32 * .5); [m.box((0, 1.40 - q * .1, .16 + q * .24), (1.44, .05, .05), 'beam', (1.8, 1.6, 1.4), .008) for q in (0, 1)]
    m.lathe([(.26, .02), (.30, .04), (.34, .36), (.37, .38), (.33, .39), (.30, .06)], 18, 'straw', (.85, .75, .6)) if False else None; ANCH['loom'] = world(m, (0, 1.0, .45)); ANCH['loomStand'] = world(m, (0, 0, 1.75)); ANCH['woolBin'] = world(m, (-.95, .3, 1.15))
    with m.at((-.95, 0, 1.15)): basket(m, .34, .36)
def basket(m, r, h, fill=None):
    n = 22; ys = np.linspace(0, h, 9)
    for k, y in enumerate(ys[:-1]):   # 編み目：段ごとに位相をずらした波
        a = np.linspace(0, TAU, n * 2 + 1); R = r * (.78 + .22 * y / h) + .010 * np.where(np.arange(len(a)) % 2 == k % 2, 1, -1); R[-1] = R[0]; m.tube([(np.sin(b) * q, y + h / 16, np.cos(b) * q) for b, q in zip(a, R)], h / 15, 4, 'straw', (.82, .62, .42), cap=False)
    m.tube([(np.sin(b) * r * 1.01, h, np.cos(b) * r * 1.01) for b in np.linspace(0, TAU, 25)], .022, 6, 'straw', (.75, .55, .36), cap=False); m.disc((0, .02, 0), r * .8, 16, 'straw', (.5, .4, .3))


# ---- パン窯 ------------------------------------------------------------------------------------------
def oven():
    with S.at((OVEN[0], .06, OVEN[1]), OVEN_ROT) as m:
        m.box((0, .36, -.55), (2.9, .82, 2.5), 'rubble', bev=.04, grain=0); m.box((0, .82, -.52), (3.06, .11, 2.66), 'ashlar', bev=.03)
        w, h0, hh = .36, .87, .50
        def dome(na, nt, sx, sy, sz, wob):
            a = np.linspace(0, TAU, na); t = np.linspace(0, 1, nt); R = np.cos(t * np.pi / 2) ** .62; Y = np.sin(t * np.pi / 2); P = np.stack([np.sin(a)[:, None] * R * sx, h0 + Y * sy + 0 * a[:, None], np.cos(a)[:, None] * R * sz - .62], -1); P += wob * fbm(P * 1.8, 3, 2)[..., None] * unit(P - A(0, .87, -.62)); P[-1] = P[0]; c = (P[:-1, :-1] + P[1:, :-1] + P[1:, 1:] + P[:-1, 1:]) / 4; return P, (np.abs(c[..., 0]) < w + .11) & (c[..., 2] > -.62) & (c[..., 1] < h0 + .16 + np.sqrt(np.clip((w + .11) ** 2 - c[..., 0] ** 2, 0, 1)) * (hh - .05) / (w + .11)), np.stack(np.broadcast_arrays(a[:, None] / TAU * 2.5, t * .55), -1)
        P, H, uv = dome(97, 27, 1.18, 1.12, 1.12, .03); m.grid(P, 'limewash', (.95, .86, .74), uv, closed=True, hole=H)
        P, H, uv = dome(61, 17, .98, .80, .92, .0); so = lerp(A(.34, .22, .16), A(.10, .07, .06), ss(h0 + .1, h0 + .7, P[..., 1])[..., None]); m.grid(P, 'rubble', so, uv, closed=True, hole=H, flip=True); m.disc((0, h0 + .010, -.62), 1.0, 28, 'ashlar', (.42, .30, .24))
        m.box((0, 1.20, .42), (1.62, .68, .50), 'ashlar', (1, .95, .9), .04) if False else None
        # 焚き口：アーチの石組み
        for j in range(9): b = -np.pi / 2 + np.pi * (j + .5) / 9; m.box((np.sin(b) * (w + .12), h0 + .16 + np.cos(b) * (hh - .16 + .12), .50), (.27, .175, .46), 'ashlar', (1, .92, .84), .02, r=rotm((0, 0, 1), np.pi / 2 - b))
        [m.box((sg * (w + .13), h0 + .10, .50), (.28, .22, .46), 'ashlar', (1, .92, .84), .02) for sg in (-1, 1)]; g = [(-w, 0), (-w, .16)] + [(np.sin(b) * w, .16 + np.cos(b) * (hh - .16)) for b in np.linspace(-np.pi / 2, np.pi / 2, 11)] + [(w, .16), (w, 0)]; g = np.array(g); G = np.stack([np.c_[g[:, 0], h0 + g[:, 1], 0 * g[:, 0] + z] for z in (.20, .42, .62)], 1); m.grid(G, 'rubble', (.42, .33, .28)); m.box((0, h0 - .02, .25), (.8, .05, .9), 'ashlar', (.6, .5, .42))
        ge = np.random.default_rng(12)   # 奥の薪と熾火
        for i, (x, z, r, l) in enumerate(((-.34, -.55, .5, .62), (.05, -.66, 1.4, .70), (.40, -.52, 2.5, .60), (-.10, -.44, .15, .66), (.20, -.78, .9, .55))): d_ = A(np.cos(r), .06 * (-1) ** i, np.sin(r)) * l / 2; c_ = A(x, h0 + .075 + .055 * (i % 3), z); m.tube([c_ - d_, c_ + d_], .050 + .008 * (i % 2), 8, 'weathered', (.34, .22, .16))
        for i in range(34): r_ = .46 * np.sqrt(ge.random()); a_ = ge.random() * TAU; s_ = .035 + .045 * ge.random(); m.box((r_ * np.sin(a_) * 1.15, h0 + .02 + s_ * .35, -.60 + r_ * np.cos(a_) * .7), (s_ * 1.5, s_ * .8, s_), 'glow', (1, .30 + .22 * ge.random(), .05), .008, r=ry(ge.random() * TAU), grp=2)
        lamp(m, (0, h0 + .30, -.45), .9); ANCH['fire'] = world(m, (0, h0 + .04, -.55))
        m.box((0, h0 - .015, .95), (1.2, .07, .50), 'ashlar', bev=.02)
        SMOKE.insert(0, chimney(m, 0, -1.45, 1.4, 3.75))
        # かやぶきの屋根と柱
        for sx in (-1, 1):
            for z in (1.75, -2.05): m.box((sx * 1.95, 1.20, z), (.17, 2.4, .17), 'weathered', bev=.02, grain=1); m.box((sx * 1.95, .05, z), (.34, .24, .34), 'ashlar', bev=.03); m.beam((sx * 1.95, 1.85, z), (sx * 1.95, 2.36, z + (-.5 if z > 0 else .5)), .09, .11, 'weathered')
            m.box((sx * 1.95, 2.44, -.15), (.18, .18, 4.5), 'weathered', bev=.02, grain=2)
        [m.box((0, 2.42, z), (4.1, .17, .16), 'weathered', bev=.02) for z in (1.75, -2.05)]; pt = .72; L = 2.55 / np.cos(pt); top = 2.42 + 2.05 * np.tan(pt)
        for sg in (1, -1):
            with m.at((0, top, -.15), ry(np.pi / 2 * sg) @ rotm((1, 0, 0), pt)): thatch(m, 5.0, L, th=.24, seed=6 + sg, tint=(1.25, 1.06, .80))
        ridge(m, (0, top + .215, -.15), 4.96, np.pi / 2)
        for z in (1.72, -2.02): [m.beam((sx * 1.9, 2.5, z), (0, top - .1, z), .12, .13, 'weathered') for sx in (-1, 1)]
        # 棚と薪
        with m.at((-1.45, 0, 1.25), .0): shelf(m)
        g_ = np.random.default_rng(5)
        for r in range(5): [m.tube([(1.38 + .165 * (q + .5 * (r % 2)) - .25, .12 + r * .135, .55 + .04 * g_.normal()), (1.38 + .165 * (q + .5 * (r % 2)) - .25, .12 + r * .135, 1.45 + .04 * g_.normal())], .072 + .012 * g_.random(), 8, 'weathered', (1, .8, .62) if q % 2 else (.8, .7, .6)) for q in range(4)]
        _l(m, (0, 2.32, 1.55), .85, 2, 1.0); ANCH.update(ovenMouth=world(m, (0, 1.05, .45)), ovenStand=world(m, (.1, 0, 2.05)), ovenOut=world(m, (0, .92, .95)), shelf=world(m, (-1.45, .9, 1.25)), baker=world(m, (1.12, 0, 1.75)))
        with m.at((1.55, 0, 2.55), .3): barrel(m, .26, .62)
        m.beam((1.05, .1, .70), (1.25, 2.2, .62), .04, .04, 'weathered'); m.box((1.03, .12, .72), (.30, .40, .03), 'weathered', bev=.01, grain=1)   # パンべら
        solid_b(OVEN[0], OVEN[1], 1.75, 1.9, OVEN_ROT, 4.5); [solid_c(*world(m, (sx * 1.95, 0, z))[[0, 2]], .2, 2.4, cam=False) for sx in (-1, 1) for z in (1.75, -2.05)]; solid_c(*world(m, (1.55, 0, 2.55))[[0, 2]], .32, .7, cam=False); solid_c(*world(m, (-1.45, 0, 1.25))[[0, 2]], .5, 1.4, cam=False); solid_c(*world(m, (1.4, 0, 1.0))[[0, 2]], .55, 1.4, cam=False)
def ridge(m, p, w, r=0.):
    with m.at(p, r): a = np.linspace(-1.9, 1.9, 13); x = np.linspace(-w / 2, w / 2, int(w / .2)); X, T = np.meshgrid(x, a, indexing='ij'); rr = .24 + .03 * fbm(np.stack([X * 3, T, 0 * X], -1), 2, 3) + .035 * (np.abs(np.sin(X * 3.6)) ** 3) * (np.abs(T) > 1.2); P = np.stack([X, np.cos(T) * rr * .72 - .10 - .17 * np.clip(np.abs(T) / 1.9, 0, 1) ** 2, np.sin(T) * rr * 1.75], -1); m.grid(P[:, ::-1], 'straw', (.80, .72, .62), np.stack([X, T * .42], -1)[:, ::-1] / .9); [m.grid(np.stack([P[i], np.broadcast_to(P[i].mean(0), P[i].shape)], 1)[::(1 if i else -1)], 'straw', (.62, .52, .42)) for i in (0, -1)]; [m.tube([(e, np.cos(b) * .262 * .74 - .10 - .17 * (abs(b) / 1.9) ** 2, np.sin(b) * .262 * 1.78) for b in np.linspace(-1.7, 1.7, 9)], .016, 5, 'beam', (2, 1.7, 1.3)) for e in np.arange(-w / 2 + .3, w / 2, .62)]; perch(m, (-w / 2 + .2, .09, 0), (w / 2 - .2, .09, 0), int(w / .3))
def shelf(m): [m.box((sx * .42, .62, 0), (.05, 1.24, .34), 'deal', (.8, .7, .6), .008, 1) for sx in (-1, 1)]; [m.box((0, y, 0), (.88, .035, .36), 'deal', (.95, .85, .75), .008) for y in (.12, .50, .88, 1.22)]


# ---- 広場 -------------------------------------------------------------------------------------------
def plaza():
    m = S; y = 0.
    with m.at((WELL[0], y, WELL[1]), .5):   # 井戸
        m.lathe([(.98, -.1), (1.0, 0), (1.0, .66), (.98, .68)], 28, 'rubble', uvk=3); n = 14; [m.box((np.sin(a) * .88, .74, np.cos(a) * .88), (.385, .15, .34), 'ashlar', bev=.025, r=ry(a)) for a in np.arange(n) * TAU / n]; m.lathe([(.72, .8), (.72, -.6)], 24, 'rubble', (.6, .6, .6), uvk=2); m.disc((0, .10, 0), .74, 24, 'plain', (.03, .08, .10)); [m.box((sg * .92, 1.35, 0), (.14, 1.35, .14), 'weathered', bev=.02, grain=1) for sg in (-1, 1)]; m.tube([(-1.05, 1.52, 0), (1.05, 1.52, 0)], .075, 12, 'weathered'); m.tube([(1.05, 1.52, 0), (1.16, 1.52, 0), (1.16, 1.30, .06), (1.30, 1.30, .06)], .018, 6, 'iron')
        [m.tube([(x, 1.52 + np.cos(b) * .092, np.sin(b) * .092) for b in np.linspace(0, TAU, 9)], .016, 5, 'straw', (.8, .7, .5), cap=False) for x in np.linspace(-.22, .22, 11)]
        for sg in (1, -1):
            with m.at((0, 2.62, 0), ry(0 if sg > 0 else np.pi) @ rotm((1, 0, 0), .78)): tiles(m, 2.5, 1.10, seed=70 + sg); m.box((0, -.02, .55), (2.45, .04, 1.1), 'beam', (1.8, 1.6, 1.4), .008)
        m.tube([(-1.27, 2.66, 0), (1.27, 2.66, 0)], .10, 10, 'clay'); perch(m, (-1.1, 2.76, 0), (1.1, 2.76, 0), 7); [m.beam((sg * .92, 2.0, 0), (sg * .92, 2.55, 0), .13, .13, 'weathered', up=(0, 0, 1)) for sg in (-1, 1)]; solid_c(WELL[0], WELL[1], 1.08, 2.8); ANCH['well'] = world(m, (0, .9, 0)); ANCH['wellStand'] = world(m, (0, 0, 1.7)); ANCH['wellHook'] = world(m, (0, 1.44, 0))
    b = part('bucket', ANCH['wellHook'], .5); b.lathe([(.125, -.62), (.15, -.42), (.16, -.36), (.145, -.36), (.12, -.59), (0, -.59)], 16, 'weathered', uvk=1); [b.lathe([(r, y_ - .012), (r + .006, y_), (r + .004, y_ + .012)], 16, 'iron') for r, y_ in ((.133, -.56), (.156, -.40))]; b.tube([(-.155, -.36, 0), (-.12, -.22, 0), (0, -.17, 0), (.12, -.22, 0), (.155, -.36, 0)], .008, 5, 'iron'); b.disc((0, -.40, 0), .148, 14, 'plain', (.10, .22, .28))
    with m.at((TABLE[0], 0, TABLE[1]), TABLE_ROT):   # 長い食卓
        L = 7.4; [m.box((0, .66, -.40 + .20 * j), (L, .055, .195), 'weathered', (1.15, 1.05, .95), .012) for j in range(5)]
        for x in (-3.0, -1.0, 1.0, 3.0): m.box((x, .60, 0), (.10, .08, .92), 'weathered', bev=.012, grain=2); [m.beam((x, .02, sg * .42), (x, .60, -sg * .30), .09, .10, 'weathered', bev=.012) for sg in (-1, 1)]
        m.box((0, .30, 0), (6.2, .09, .06), 'weathered', bev=.01); G = tablecloth(L); m.grid(G, 'canvas', cloth_tint(G), cloth_uv(G)); m.grid(G[:, ::-1] - A(0, .006, 0), 'canvas', (.8, .75, .68), G[:, ::-1][..., [0, 2]] / .32 * .5)
        for sg in (-1, 1):
            for x in (-1.9, 1.9):
                with m.at((x, 0, sg * 1.02)): bench(m, 3.3)
        solid_b(TABLE[0], TABLE[1], L / 2 + .1, 1.15, TABLE_ROT, .7, cam=False); ANCH['table'] = world(m, (0, .72, 0)); ANCH['plates'] = [world(m, (-3.15 + 6.3 * i / 7 * 1., .722, (.20 if i % 2 else -.20))).tolist() for i in range(8)] + [world(m, (-2.7 + 6.3 * i / 7 * 1., .722, (-.20 if i % 2 else .20))).tolist() for i in range(7)]; ANCH['tableStand'] = world(m, (0, 0, -1.65))
        for i, q in enumerate(ANCH['plates']): pass
    for q in ANCH['plates']:
        with m.at(q): m.lathe([(0, .004), (.105, .005), (.155, .022), (.160, .028), (.150, .024), (.10, .012), (0, .010)], 24, 'plain', (.66, .64, .58)); m.lathe([(.140, .0225), (.152, .0285), (.158, .0290)], 24, 'plain', (.12, .22, .42))
    for i, f in enumerate(FEED):   # 古い石臼の餌台
        with m.at((f[0], 0, f[1]), i * 1.3): m.lathe([(.70, -.05), (.72, .02), (.71, .17), (.68, .20), (.15, .205), (.13, .16), (0, .16)], 40, 'ashlar', (.95, .93, .90), uvk=2, wob=(.010, 3.)); [m.box((np.sin(a) * .42, .207, np.cos(a) * .42), (.028, .012, .44), 'ashlar', (.55, .52, .48), .004, 2, r=ry(a + .35)) for a in np.arange(12) * TAU / 12]
        solid_c(f[0], f[1], .74, .2, cam=False)
    with m.at((BELFRY[0], 0, BELFRY[1]), 2.1):   # 村の鐘
        for sg in (-1, 1): [m.box((sg * .95, .22 + .44 * j, 0), (.56 if j % 2 else .50, .435, .56 if j % 2 else .62), 'ashlar', bev=.025) for j in range(6)]
        for j in range(11): b_ = -np.pi / 2 + np.pi * (j + .5) / 11; m.box((np.sin(b_) * .95, 2.62 + np.cos(b_) * .95, 0), (.50, .31, .54), 'ashlar', bev=.025, r=rotm((0, 0, 1), np.pi / 2 - b_))
        for sg in (1, -1):
            with m.at((0, 4.30, 0), ry(0 if sg > 0 else np.pi) @ rotm((1, 0, 0), .62)): tiles(m, 2.9, .66, seed=90 + sg)
        m.box((0, 4.02, 0), (2.7, .26, .60), 'ashlar', bev=.03); m.tube([(-1.45, 4.34, 0), (1.45, 4.34, 0)], .09, 10, 'clay'); perch(m, (-1.3, 4.43, 0), (1.3, 4.43, 0), 8); m.box((0, 3.20, 0), (1.7, .16, .16), 'beam', (1.8, 1.6, 1.4), .02); ANCH['bigbell'] = world(m, (0, 3.10, 0)); ANCH['bellStand'] = world(m, (.0, 0, .34)); [solid_c(*world(m, (sg * .95, 0, 0))[[0, 2]], .42, 4.4, cam=False) for sg in (-1, 1)]
    bell('bigbell', ANCH['bigbell'], 2.1, .46, rope=1.75)
    # 灯りの柱と、張り綱
    PO = [(-11.6, -5.8), (-4.6, -12.0), (6.6, -11.4), (12.0, 1.8), (9.2, 10.0), (-3.0, 12.6), (-11.8, 4.2)]
    for i, (x, z) in enumerate(PO):
        with m.at((x, 0, z), np.arctan2(-x, -z)): m.box((0, .10, 0), (.40, .26, .40), 'ashlar', bev=.03); m.tube([(0, .1, 0), (0, 3.55, 0)], [.075, .055], 10, 'weathered', uvv=1); m.beam((0, 3.1, 0), (0, 3.22, .62), .06, .07, 'weathered'); m.beam((0, 2.72, .02), (0, 3.12, .40), .045, .05, 'weathered'); m.lathe([(.085, 3.54), (.095, 3.58), (.05, 3.68), (0, 3.70)], 10, 'iron'); _l(m, (0, 3.16, .56), 1.0, 9, 1.5); solid_c(x, z, .2, 3.6, cam=False)
    for i, j in ((0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (5, 6), (6, 0)): garland(m, (PO[i][0], 3.42, PO[i][1]), (PO[j][0], 3.42, PO[j][1]), i)
    for x, z, r in ((10.4, -1.2, .1), (-10.2, -7.8, .8)): 
        with m.at((x, 0, z), r): bench(m, 1.3, mat='weathered'); solid_b(x, z, .7, .2, r, .5, cam=False)
def tablecloth(L):
    x = np.linspace(-L / 2 + .55, L / 2 - .55, 60); s = np.concatenate([np.linspace(-.86, -.505, 5), np.linspace(-.49, .49, 9), np.linspace(.505, .86, 5)]); X, Q = np.meshgrid(x, s, indexing='ij'); d = np.clip(np.abs(Q) - .50, 0, 1); w = np.sin(X * 7.3 + np.sin(X * 2.1) * 1.4); Z = np.clip(Q, -.505, .505) + np.sign(Q) * d * (.10 + .16 * w); Y = .694 - d * .97 + .002 * noise(np.stack([X * 6, Q * 6, 0 * X], -1), 2); return np.stack([X, Y, Z], -1)[:, ::-1]
CS = np.concatenate([np.linspace(-.86, -.505, 5), np.linspace(-.49, .49, 9), np.linspace(.505, .86, 5)])
def cloth_uv(G): return np.stack([G[..., 0], np.broadcast_to(CS, G.shape[:2])], -1) / .32 * .5
def cloth_tint(G): a = np.abs(((G[..., 0] * 1.0) / .34) % 1 - .5) * 0; t = np.full((*G.shape[:2], 3), 1.18) * np.array([1, .97, .90]); q = np.broadcast_to(np.abs(np.concatenate([np.linspace(-.86, -.505, 5), np.linspace(-.49, .49, 9), np.linspace(.505, .86, 5)]))[None, ::-1], G.shape[:2]); band = (q > .74) & (q < .82); t[band] = np.array([.20, .34, .62]); return t
def garland(m, a, b, k):
    a, b = A(*a), A(*b); L = np.linalg.norm(b - a); t = np.linspace(0, 1, 25); p = a + (b - a) * t[:, None]; p[:, 1] -= .085 * L * 4 * t * (1 - t) * .55; m.tube(p, .010, 4, 'straw', (.6, .5, .4), cap=False); d = unit(b - a); n = int(L / .46); col = [(.72, .13, .07), (.85, .60, .18), (.16, .30, .55), (.80, .74, .62)]
    for i in range(1, n):
        u = i / n; q = a + (b - a) * u; q[1] -= .085 * L * 4 * u * (1 - u) * .55
        if i % 4 == 2: 
            with m.at(q): m.lathe([(.03, -.235), (.066, -.222), (.093, -.190), (.105, -.140), (.095, -.092), (.066, -.058), (.03, -.042)], 14, 'glow', (1, .70, .34), grp=10); m.disc((0, -.235, 0), .032, 8, 'iron', up=-1); m.tube([(0, 0, 0), (0, -.045, 0)], .006, 4, 'iron'); lamp(m, (0, -.14, 0), .28)
        else: s_ = .105; w = .05 * np.sin(i * 2.4); c = np.array(col[(i + k) % 4]) * 1.5; P = [q + d * s_, q - d * s_, q + A(0, -.25, 0) + np.cross(d, (0, 1, 0)) * w]; no = unit(np.cross(P[1] - P[0], P[2] - P[0])); uv = np.array([(0, 0), (.6, 0), (.3, .7)]); m.add(P, [no] * 3, uv, [(0, 1, 2)], 'canvas', c); m.add(P, [-no] * 3, uv, [(0, 2, 1)], 'canvas', c)
        if i % 1 == 0: PERCH.append([*(q + A(0, .012, 0))]) if i % 4 != 2 else None
def bell(name, p, r, s, rope=0.):
    m = part(name, p, r); m.lathe([(s * .98, -s * 1.25), (s, -s * 1.22), (s * .90, -s * 1.02), (s * .68, -s * .62), (s * .60, -s * .30), (s * .48, -s * .10), (s * .22, -.0), (0, .01)], 28, 'plain', (.52, .33, .115)); m.lathe([(s * .94, -s * 1.24), (s * .83, -s * 1.0), (s * .60, -s * .6), (s * .5, -s * .3), (0, -s * .1)], 28, 'plain', (.22, .13, .05), flip=True); m.lathe([(s * .98, -s * 1.25), (s * .94, -s * 1.24)], 28, 'plain', (.52, .33, .115)); [m.lathe([(s * a_, -s * y_ - .012), (s * a_ + .016, -s * y_), (s * a_, -s * y_ + .012)], 28, 'plain', (.60, .40, .15)) for a_, y_ in ((.925, 1.08), (.70, .66))]; m.tube([(0, -s * .1, 0), (0, -s * 1.12, 0)], .014, 6, 'iron'); m.lathe([(0, -s * 1.30), (s * .13, -s * 1.22), (s * .13, -s * 1.12), (0, -s * 1.04)], 10, 'iron')
    if rope: m.tube([(0, -s * 1.28, 0), (.01, -s * 1.28 - rope * .5, .015), (0, -s * 1.28 - rope, 0)], .016, 6, 'straw', (.95, .85, .65)); m.lathe([(0, -s * 1.28 - rope - .12), (.035, -s * 1.28 - rope - .10), (.03, -s * 1.28 - rope), (.012, -s * 1.28 - rope + .02)], 8, 'straw', (.95, .85, .65))


# ---- 橋・牧場 -----------------------------------------------------------------------------------------
BR_L, BR_W = 8.6, 1.35
def bridge_top(u): return .22 + 1.02 * np.cos(np.clip(u / (BR_L / 2), -1, 1) * np.pi / 2) ** 1.25
def bridge():
    """石のたいこ橋。x が渡る向き"""
    y0 = float(height(BRIDGE[0] - 4.6, BRIDGE[1])); 
    with S.at((BRIDGE[0], 0, BRIDGE[1]), BRIDGE_ROT) as m:
        u = np.linspace(-BR_L / 2, BR_L / 2, 41); top = bridge_top(u); P = np.stack([np.broadcast_to(u[:, None], (41, 7)), top[:, None] + 0 * u[:, None] + .0 * np.arange(7), np.broadcast_to(np.linspace(BR_W, -BR_W, 7), (41, 7))], -1); m.grid(P, 'cobble', (1, 1, 1), P[..., [0, 2]] / 2.4)
        span = 2.35; ar = np.where(np.abs(u) < span, -.72 + 1.32 * np.sqrt(np.clip(1 - (u / span) ** 2, 0, 1)), -2.6)
        for sg in (1, -1):
            uu = np.concatenate([u[u <= -span], [-span], np.linspace(-span, span, 25)[1:-1], [span], u[u >= span]]); lo = np.where(np.abs(uu) < span - 1e-6, -.72 + 1.32 * np.sqrt(np.clip(1 - (uu / span) ** 2, 0, 1)), -2.6); hi = bridge_top(uu) + .52; v = np.linspace(0, 1, 8); Y = lo[:, None] + (hi - lo)[:, None] * v; G = np.stack([np.broadcast_to(uu[:, None], Y.shape), Y, np.full(Y.shape, sg * (BR_W + .26))], -1); m.grid(G if sg > 0 else G[::-1], 'rubble', (1.05, 1, .95), (G if sg > 0 else G[::-1])[..., :2] / 2.4)
            Gi = np.stack([np.stack([u, bridge_top(u) - .03, 0 * u + sg * BR_W], -1), np.stack([u, bridge_top(u) + .52, 0 * u + sg * BR_W], -1)], 1); m.grid(Gi[::-1] if sg > 0 else Gi, 'rubble', (1, .97, .92), (Gi[::-1] if sg > 0 else Gi)[..., :2] / 2.4)
            for i in range(17): a = (i + .5) / 17 * 2 - 1; q = a * BR_L / 2; sl = np.arctan2(bridge_top(q + .05) - bridge_top(q - .05), .1); m.box((q, bridge_top(q) + .58, sg * (BR_W + .13)), (BR_L / 17 * 1.04 / np.cos(sl), .15, .44), 'ashlar', bev=.03, r=rotm((0, 0, 1), sl))
            for j in range(15): b = -np.pi / 2 + np.pi * (j + .5) / 15; m.box((np.sin(b) * (span + .10), -.72 + np.cos(b) * (1.32 + .13), sg * (BR_W + .19)), (.34, .47, .26), 'ashlar', (1.03, 1, .95), .025, r=rotm((0, 0, 1), np.pi / 2 - b) @ rotm((0, 0, 1), 0))
            for e in (-1, 1):
                q = e * (BR_L / 2 + .05); m.box((q, bridge_top(q) + .30, sg * (BR_W + .13)), (.50, 1.15, .50), 'ashlar', bev=.04); m.box((q, bridge_top(q) + .92, sg * (BR_W + .13)), (.60, .12, .60), 'ashlar', bev=.03)
        a = np.linspace(-np.pi / 2, np.pi / 2, 21); G = np.stack([np.stack([np.sin(a) * span, -.72 + 1.32 * np.cos(a), 0 * a + z], -1) for z in (BR_W + .27, -BR_W - .27)], 1); m.grid(G[::-1], 'rubble', (.8, .76, .7))
        with m.at((-BR_L / 2 - .05, bridge_top(-BR_L / 2) + .98, BR_W + .13)): m.tube([(0, 0, 0), (0, .85, 0), (.10, .98, 0), (.26, .96, 0)], .016, 6, 'iron'); _l(m, (.26, .95, 0), .8, 12, 1.0)
        for sg in (-1, 1): c = world(m, (0, 0, sg * (BR_W + .15))); solid_b(c[0], c[2], BR_L / 2 + .3, .20, BRIDGE_ROT, 1.8, cam=False)
        ANCH['gate'] = world(m, (-BR_L / 2 - .15, bridge_top(-BR_L / 2) - .02, 0)); ANCH['gateStand'] = world(m, (-BR_L / 2 - 1.3, 0, .1)); ANCH['bridge'] = world(m, (0, 1.2, 0))
    g = part('gate', ANCH['gate'] - ry(BRIDGE_ROT) @ A(0, 0, 1.18), BRIDGE_ROT)   # 蝶番は北側
    [g.box((0, y, 1.18), (.045, .10, 2.30), 'weathered', bev=.01, grain=2) for y in (.22, .52, .82, 1.08)]; [g.box((0, .64, z), (.055, 1.08, .09), 'weathered', bev=.01, grain=1) for z in (.06, 1.18, 2.30)]; g.beam((.0, .20, .1), (.0, 1.06, 2.26), .05, .08, 'weathered'); g.box((-.04, .64, 2.16), (.05, .10, .16), 'iron', bev=.01)
    with g.at((-.06, .78, 1.18), -np.pi / 2): pass
def fence(m, pts, gate=None, seed=0):
    g = np.random.default_rng(seed)
    for a, b in zip(pts[:-1], pts[1:]):
        a, b = A(*a), A(*b); L = np.linalg.norm(b - a); n = max(1, round(L / 1.9)); q = [a + (b - a) * i / n for i in range(n + 1)]; Y = [float(height(*p)) for p in q]
        for i in range(n):
            [m.beam((q[i][0], Y[i] + y + .03 * g.normal(), q[i][1]), (q[i + 1][0], Y[i + 1] + y + .03 * g.normal(), q[i + 1][1]), .05, .10, 'weathered', (1.1, 1.05, 1), bev=.014, warp=0) for y in (.36, .74)]; c = (q[i] + q[i + 1]) / 2; d = q[i + 1] - q[i]; solid_b(c[0], c[1], np.linalg.norm(d) / 2, .10, -np.arctan2(d[1], d[0]), .9, cam=False)
        for i in range(n + 1): r = .058 + .01 * g.random(); m.tube([(q[i][0], Y[i] - .2, q[i][1]), (q[i][0] + .02 * g.normal(), Y[i] + 1.0, q[i][1] + .02 * g.normal())], [r * 1.1, r], 8, 'weathered', (1, .95, .9), uvv=.5); PERCH.append([q[i][0], Y[i] + 1.01, q[i][1]])
def pasture():
    y = 1.15
    with S.at((FOLD[0], y, FOLD[1]), FOLD_ROT) as m:   # 羊小屋。+z が正面
        w, d = 7.6, 3.6; z0 = -4.2
        with m.at((0, 0, z0), np.pi): wall(m, w, 1.75, mat='rubble', th=.3, und=.04)
        with m.at((0, 0, z0 + .30)): wall(m, w, 1.75, mat='rubble', tint=(.8, .77, .72), und=.03)
        for sg in (-1, 1):
            with m.at((sg * w / 2, 0, z0 + d * .5), sg * np.pi / 2): wall(m, d, 1.75, mat='rubble', und=.04)
            with m.at((sg * (w / 2 - .30), 0, z0 + d * .5), -sg * np.pi / 2): wall(m, d, 1.75, mat='rubble', tint=(.8, .77, .72), und=.03)
            m.box((sg * (w / 2 - .15), 1.78, z0 + d * .5), (.42, .12, d + .1), 'ashlar', bev=.03)
        m.box((0, 1.78, z0 + .15), (w + .1, .12, .42), 'ashlar', bev=.03)
        for x in (-w / 2 + .15, -1.25, 1.25, w / 2 - .15): m.box((x, 1.12, z0 + d), (.18, 2.24, .18), 'weathered', bev=.02, grain=1); m.box((x, .05, z0 + d), (.34, .22, .34), 'ashlar', bev=.03); [m.beam((x, 1.65, z0 + d), (x + e * .48, 2.18, z0 + d), .08, .10, 'weathered', up=(0, 0, 1)) for e in (-1, 1) if abs(x + e * .5) < w / 2]
        m.box((0, 2.30, z0 + d), (w + .5, .20, .20), 'weathered', bev=.02); m.box((0, 1.98, z0 + .15), (w + .3, .20, .20), 'weathered', bev=.02); pf, pb = .60, .74; zr = z0 + d * .42; yr = 2.30 + (d * .58) * np.tan(pf) + .02
        for x in (-w / 2 + .1, -1.3, 1.3, w / 2 - .1): m.beam((x, yr, zr), (x, 2.36, z0 + d + .1), .12, .13, 'weathered'); m.beam((x, yr, zr), (x, 2.02, z0 + .1), .12, .13, 'weathered'); m.beam((x, 1.9, zr), (x, yr, zr), .12, .12, 'weathered', up=(0, 0, 1)); m.beam((x, 2.02, z0 + .2), (x, 2.25, z0 + d), .13, .14, 'weathered')
        with m.at((0, yr + .06, zr), rotm((1, 0, 0), pf)): thatch(m, w + 1.1, (d * .58 + 1.0) / np.cos(pf), th=.32, seed=21, tint=(1.42, 1.12, .74))
        with m.at((0, yr + .06, zr), ry(np.pi) @ rotm((1, 0, 0), pb)): thatch(m, w + 1.1, (d * .42 + .45) / np.cos(pb), th=.32, seed=33, tint=(1.42, 1.12, .74))
        ridge(m, (0, yr + .38, zr), w + 1.15)
        G = np.linspace(-w / 2 + .3, w / 2 - .3, 20); X, Z = np.meshgrid(G, np.linspace(z0 + .3, z0 + d + .9, 12), indexing='ij'); Y = .03 + .05 * np.maximum(0, fbm(np.stack([X * 1.2, Z * 1.2, 0 * X], -1), 3, 4) + .3) * ss(z0 + d + .9, z0 + d, Z); P = np.stack([X, Y, Z], -1); m.grid(P[:, ::-1], 'straw', (.85, .78, .66), P[:, ::-1][..., [0, 2]] / .9)
        with m.at((-2.3, 0, z0 + .85)): rack(m)
        with m.at((2.3, 0, z0 + .85)): rack(m)
        for x, z, r in ((3.0, .6, .2), (2.9, 1.7, 1.5), (3.35, 1.1, .8)): bale(m, (x, (.0 if r != .8 else .62), z), r)
        _l(m, (0, 2.18, z0 + d + .1), .9, 11, 1.2); solid_b(*world(m, (0, 0, z0 + .15))[[0, 2]], w / 2, .3, FOLD_ROT, 2.5, cam=False); [solid_b(*world(m, (sg * (w / 2 - .15), 0, z0 + d / 2))[[0, 2]], .3, d / 2, FOLD_ROT, 2.5, cam=False) for sg in (-1, 1)]; [solid_c(*world(m, (x, 0, z0 + d))[[0, 2]], .2, 2.4, cam=False) for x in (-1.25, 1.25)]; solid_c(*world(m, (3.1, 0, 1.1))[[0, 2]], .95, 1.2, cam=False); solid_b(*world(m, (0, 0, z0 + d * .5))[[0, 2]], w / 2 + .3, d / 2 + .4, FOLD_ROT, 4.3); SOLIDS[-1]['camonly'] = True
        L = lambda x, z: world(m, (x, 0, z))[[0, 2]]; fence(m0, [L(-w / 2, z0 + d - .1), L(-6.4, 1.2), L(-6.0, 6.0), L(-2.0, 7.4)], seed=1); fence(m0, [L(w / 2, z0 + d - .1), L(5.6, 1.4), L(5.8, 5.6), L(1.6, 7.4)], seed=2)
        ANCH.update(fold=world(m, (0, 0, 2.6)), foldHut=world(m, (0, 0, z0 + 2.0)), foldEave=world(m, (0, 0, z0 + d + .9)), foldPen=world(m, (-1.0, 0, 3.8)), foldGate=world(m, (-.2, 0, 7.4)), brush=world(m, (-3.6, 0, 4.9)), brushStand=world(m, (-2.5, 0, 4.5)), woolPile=world(m, (-4.6, 0, 3.4)))
        with m.at((-4.6, 0, 3.4)): basket(m, .42, .40)
        solid_c(*world(m, (-4.6, 0, 3.4))[[0, 2]], .5, .4, cam=False)
    yb = float(height(*BELL))
    with S.at((BELL[0], yb, BELL[1]), .6) as m: m.tube([(0, -.3, 0), (0, 2.45, 0)], [.085, .07], 10, 'weathered', uvv=1); m.beam((0, 2.30, 0), (.74, 2.42, 0), .09, .10, 'weathered', bev=.015); m.beam((0, 1.75, 0), (.48, 2.32, 0), .06, .07, 'weathered'); m.lathe([(.10, 2.44), (.12, 2.48), (.03, 2.60), (0, 2.6)], 10, 'weathered'); [m.rock((.24 * np.sin(a), .02, .24 * np.cos(a)), (.30, .22, .28), 'cliff', seed=int(a * 9), sub=1) for a in np.arange(6)]; ANCH['sheepbell'] = world(m, (.62, 2.34, 0)); ANCH['sheepbellStand'] = world(m, (.62, 0, .34)); solid_c(BELL[0], BELL[1], .3, 2.4, cam=False); PERCH.append([*world(m, (.4, 2.43, 0))])
    bell('sheepbell', ANCH['sheepbell'], .6, .17, rope=1.30)
    fence(m0, [(30.6, 5.6), (33, 8), (37, 11.6)], seed=5); fence(m0, [(30.8, 1.0), (32.4, -2.5), (33.6, -7)], seed=6)
def rack(m): [m.beam((sg * .72, 0, .0), (sg * .72, 1.0, .0), .07, .07, 'weathered', up=(0, 0, 1)) for sg in (-1, 1)]; [m.beam((-.72 + 1.44 * i / 9, .45, .05), (-.72 + 1.44 * i / 9, 1.0, .34), .025, .025, 'weathered', bev=.004) for i in range(10)]; m.beam((-.76, 1.0, .34), (.76, 1.0, .34), .05, .05, 'weathered'); m.beam((-.76, .45, .05), (.76, .45, .05), .05, .05, 'weathered'); haystack(m, (0, .86, .16), (1.4, .42, .40), 3)
def haystack(m, c, size, seed):
    P, I = icosphere(3); d = 1 + .22 * fbm(P * 2.2 + seed, 3, seed); Q = P * d[:, None] * np.array(size) / 2 + A(*c); g = np.random.default_rng(seed); m.boxmap(Q, I, 'straw', (1, .98, .80))
    for _ in range(60): i = g.integers(len(P)); p = Q[i]; n = unit(P[i] + g.normal(size=3) * .7); t = unit(np.cross(n, g.normal(size=3))) * .004; e = p + n * (.05 + .08 * g.random()); m.add([p - t, p + t, e], [P[i]] * 3, [(0, 0), (.01, 0), (0, .15)], [(0, 1, 2), (0, 2, 1)], 'straw', (1.1, 1.05, .85))
def bale(m, p, r):
    with m.at(p, r): P = np.zeros((9, 17, 3)); w, h, l = .46, .62, .98; a = np.linspace(0, TAU, 17); se = lambda c, e: np.sign(c) * np.abs(c) ** e; x = np.linspace(-l / 2, l / 2, 9); X, T = np.meshgrid(x, a, indexing='ij'); k = 1 - .10 * (np.abs(np.sin(X * 6.4)) < .30); P = np.stack([X, h / 2 + se(np.cos(T), .38) * h / 2 * k, se(np.sin(T), .38) * w / 2 * k], -1); P += .012 * fbm(P * 9, 2, int(r * 9))[..., None]; m.grid(P[:, ::-1], 'straw', (1, .92, .74), np.stack([T / TAU * 2.4, X / .9], -1)[:, ::-1]); [m.add(np.concatenate([P[e], [[x[e], h / 2, 0]]]), np.broadcast_to(A(-1 if e == 0 else 1, 0, 0), (18, 3)), np.concatenate([P[e][:, [2, 1]], [[0, h / 2]]]) / .9, [(17, j, j + 1) if e != 0 else (17, j + 1, j) for j in range(16)], 'straw', (.8, .7, .5)) for e in (0, -1)]; [m.tube([(q, h / 2 + se(np.cos(b), .38) * h / 2 * .92, se(np.sin(b), .38) * w / 2 * .92) for b in a], .009, 4, 'straw', (.6, .45, .3), cap=False) for q in (-.25, .25)]
def stonewall(pts, seed=0, h=.72):
    """低い石垣"""
    p = np.array(pts, float); q = spline(p, int(np.linalg.norm(np.diff(p, axis=0), axis=1).sum() / .45) + 2); Y = height(q[:, 0], q[:, 1]); t = unit(np.gradient(q, axis=0)); n = np.stack([-t[:, 1], t[:, 0]], 1); g = np.random.default_rng(seed); prof = [(.30, -.35), (.27, .0), (.25, h * .5), (.22, h)]; P = []
    for sg in (1, -1): P.append(np.stack([np.stack([q[:, 0] + sg * n[:, 0] * w, Y + y, q[:, 1] + sg * n[:, 1] * w], -1) for w, y in prof], 1))
    S.grid(P[0][::-1] if False else P[0], 'rubble', flip=False) if False else None
    for k, G in enumerate(P): d = G + .05 * fbm(G * 2.2, 3, seed)[..., None]; f = np.cross(d[1, 0] - d[0, 0], d[0, 1] - d[0, 0]) @ A(n[0, 0], 0, n[0, 1]) * (1 if k == 0 else -1); S.grid(d if f > 0 else d[::-1], 'rubble')
    for i in range(len(q) - 1): c = (q[i] + q[i + 1]) / 2; a = -np.arctan2(*(q[i + 1] - q[i])[::-1]); le = float(np.linalg.norm(q[i + 1] - q[i])); S.box((c[0], (Y[i] + Y[i + 1]) / 2 + h + .03 + .02 * g.random(), c[1]), (le * 1.03, .13 + .04 * g.random(), .54 + .06 * g.random()), 'ashlar', (1.0 - .10 * g.random(), .96 - .10 * g.random(), .88 - .08 * g.random()), .035, r=ry(a + .02 * g.normal()) @ rotm((0, 0, 1), np.arctan2(Y[i + 1] - Y[i], le)) @ rotm((1, 0, 0), .025 * g.normal())); d = q[i + 1] - q[i]; solid_b(c[0], c[1], np.linalg.norm(d) / 2, .30, a, h, cam=False)
    for i in range(0, len(q) - 1, 2): PERCH.append([q[i][0], Y[i] + h + .13, q[i][1]])
ROCKS = ((-34.4, -30.4, 1.6), (-32.6, -36.6, 1.1), (-16.0, -29.0, .9), (-19.4, -22.0, .8), (-30.6, -20.6, .7), (41.0, 11.6, 1.3), (57.6, -4.0, 1.5), (52.6, 11.4, .9), (-15.6, 24.2, .8), (20.0, 20.0, 1.0), (27.8, -9.2, .8), (38.6, -17.4, 1.2))
def scatter():
    g = np.random.default_rng(17)
    for k in range(150):   # 小川の石
        t = g.random(); i = int(t * (len(STREAM) - 2)); p = STREAM[i] + (STREAM[i + 1] - STREAM[i]) * g.random(); d = unit(STREAM[i + 1] - STREAM[i]); o = g.choice([-1, 1]) * (1.2 + 1.5 * g.random() ** .7); x, z = p[0] - d[1] * o, p[1] + d[0] * o
        if abs(z) > 66 or np.hypot(x - BRIDGE[0], z - BRIDGE[1]) < 3.6: continue
        s = .16 + .55 * g.random() ** 2.2; S.rock((x, float(height(x, z)) + s * .12, z), (s * 1.3, s * .85, s * 1.1), 'cliff', (1.05, 1.02, .98), seed=k, sub=2 if s > .35 else 1)
    for x, z, s in ROCKS:
        for j in range(3): a = g.random() * TAU; r = s * (.0 if j == 0 else .75); q = s * (1 if j == 0 else .45); S.rock((x + np.sin(a) * r, float(height(x, z)) + q * .22, z + np.cos(a) * r), (q * 1.35, q * .95, q * 1.1), 'cliff', seed=int(x * 7 + j) % 97, sub=3 if j == 0 else 2)
        solid_c(x, z, s * .72, s, cam=False)
def props():
    """手で運ぶ物・並ぶ物"""
    m = prop('sheaf'); g = np.random.default_rng(8)   # 麦の束：茎と穂を一本ずつ
    for i in range(64):
        a = g.random() * TAU; r = np.sqrt(g.random()); f = lambda y: r * (.055 + .16 * abs(y) ** 1.35); b = lambda y: A(np.sin(a) * f(y - .34), y, np.cos(a) * f(y - .34)); q = [b(y) for y in (0, .18, .34, .52, .70)]; q[-1] = q[-1] + A(np.sin(a), -.25, np.cos(a)) * .05; ear(m, q, g)
    m.tube([(np.sin(b) * .072, .34 + .012 * np.sin(b * 2), np.cos(b) * .072) for b in np.linspace(0, TAU, 13)], .015, 5, 'straw', (.75, .6, .4), cap=False)
    m = prop('sack'); sack(m); m = prop('loaf'); loaf(m, .125, .115, 3); m = prop('apple'); fruit(m, (0, 0, 0), .05, APPLE[0], 'apple', 2); m = prop('batard'); loaf(m, .095, .085, 5, 1.75)
    m = prop('wool'); P, I = icosphere(3); c = unit(np.random.default_rng(4).normal(size=(70, 3))); d = np.arccos(np.clip(P @ c.T, -1, 1)); b = np.sqrt(np.clip(1 - (d.min(1) / .28) ** 2, 0, 1)); Q = P * (.15 + .035 * b)[:, None]; N = np.zeros_like(Q); fn = np.cross(Q[I[:, 1]] - Q[I[:, 0]], Q[I[:, 2]] - Q[I[:, 0]]); [np.add.at(N, I[:, k], fn) for k in range(3)]; m.add(Q, unit(N), P[:, :2], I, 'plain', np.array([.86, .80, .70]) * (.62 + .38 * b)[:, None])
    m = prop('roll'); m.tube([(-.42, 0, 0), (.42, 0, 0)], .085, 14, 'canvas', (1.2, 1.12, .98), uvv=3); m.tube([(-.40, .085, .0), (-.40, .0, .088)], .001, 3, 'canvas'); [m.tube([(x, np.cos(b) * .088, np.sin(b) * .088) for b in np.linspace(0, TAU, 11)], .008, 4, 'straw', (.6, .5, .4), cap=False) for x in (-.22, .22)]
    m = prop('basket'); basket(m, .15, .13); P, I = icosphere(2); m.boxmap(P * A(.115, .045, .115) + A(0, .10, 0), I, 'straw', (1.1, .85, .5)); m.tube([(np.cos(b) * .145, .12 + np.sin(b) * .16, 0) for b in np.linspace(0, np.pi, 11)], .011, 5, 'straw', (.7, .5, .34))
    m = prop('brush'); m.box((0, .0, 0), (.058, .022, .125), 'deal', (1.05, .80, .55), .010); m.box((0, .020, 0), (.044, .020, .10), 'deal', (.85, .62, .42), .009); [m.box((x, -.026, z), (.0085, .032, .0085), 'straw', (.95, .82, .62), .002) for x in np.linspace(-.021, .021, 4) for z in np.linspace(-.052, .052, 8)]   # 羊のブラシ：背の木と、下向きの毛
    m = prop('stubble'); g = np.random.default_rng(3); [m.tube([(x, 0, z), (x + .02 * g.normal(), .07 + .05 * g.random(), z + .02 * g.normal())], .004, 3, 'straw', (1.1, .95, .65)) for x, z in g.normal(size=(9, 2)) * .05]
def ear(m, q, g, k=1.0):
    """茎一本と穂。q=道すじ"""
    q = np.array(q); m.tube(q, .0032 * k, 3, 'straw', (1.15, .95, .58), cap=False, uvv=.02); e = q[-1]; d = unit(q[-1] - q[-2]); u = unit(np.cross(d, g.normal(size=3))); L = .085 * k; P, N, T, I = [], [], [], []
    for j in range(5):
        a = j * 2.4; o = np.cos(a) * u + np.sin(a) * np.cross(d, u); c = e + d * L * (j + .3) / 5; s = .011 * k * (1.1 - .10 * j); t = np.cross(d, o); n0 = len(P); P += [c - d * s, c + o * s * 1.05 + t * s * .62, c + o * s * 1.05 - t * s * .62, c + d * s * 2.0 + o * s * .5]; N += [unit(o - d), unit(o + t), unit(o - t), unit(o + d)]; T += [(.62, .42, .16), (.90, .66, .28), (.90, .66, .28), (1.0, .80, .42)]; I += [(n0, n0 + 1, n0 + 3), (n0, n0 + 3, n0 + 2), (n0, n0 + 2, n0 + 1)]
    m.add(P, N, np.zeros((len(P), 2)), I, 'plain', np.array(T) * .92); aw = [e + d * L * .9, e + d * (L + .075 * k)]; [m.add([aw[0], aw[0] + s * .0022, aw[1] + s * .02 * k], [d] * 3, [(0, 0)] * 3, [(0, 1, 2), (0, 2, 1)], 'plain', (.80, .60, .28)) for s in (u, -u, np.cross(d, u))]
def sack(m):
    a = np.linspace(0, TAU, 25); prof = np.array([(.0, 0), (.13, .0), (.185, .03), (.205, .12), (.205, .24), (.18, .34), (.115, .405), (.052, .44), (.060, .47), (.095, .53), (.085, .535), (.04, .48)]); T, K = np.meshgrid(a, np.arange(len(prof)), indexing='ij'); r = prof[:, 0][K]; y = prof[:, 1][K]; pl = np.cos(T * 9) * .010 * ss(.30, .42, y) + .010 * fbm(np.stack([np.sin(T) * 3, y * 8, np.cos(T) * 3], -1), 2, 4) * (r > .05); r = np.maximum(0, r + pl); P = np.stack([np.sin(T) * r, y, np.cos(T) * r * .86], -1); P[-1] = P[0]; m.grid(P, 'canvas', (1.08, .98, .80), np.stack([T / TAU * 4, np.cumsum(np.r_[0, np.hypot(*np.diff(prof, axis=0).T)])[K] / .32], -1), closed=True); m.tube([(np.sin(b) * .062, .445, np.cos(b) * .055) for b in np.linspace(0, TAU, 13)], .011, 5, 'straw', (.7, .5, .35), cap=False)
def loaf(m, r, h, seed, long=1.):
    n, k = 41, 13; a = np.linspace(0, TAU, n); t = np.linspace(0, 1, k); T, V = np.meshgrid(a, t, indexing='ij'); p = -.30 + V * 1.30; rr = r * np.sqrt(np.clip(1 - np.where(p < 0, p / .42, p) ** 2, 0, 1)) ** .85; y = np.where(p < 0, p * .32, p) * h + .32 * .30 * h; X, Z = np.sin(T) * rr * long, np.cos(T) * rr; q = np.stack([X, y, Z], -1); d = .006 * fbm(q * 26, 3, seed); cut = np.zeros_like(X); C = [(0, 0, .9)] if long == 1 else [(e * r * .62, 0, .45) for e in (-1.2, 0, 1.2)]
    for cx, cz, L in C: u = (X - cx) * np.cos(.7) + (Z - cz) * np.sin(.7); v = -(X - cx) * np.sin(.7) + (Z - cz) * np.cos(.7); cut = np.maximum(cut, np.exp(-(u / .009) ** 2) * ss(r * L, r * L * .6, np.abs(v)) * (y > h * .5))
    y = y + d - .012 * cut; P = np.stack([X, y, Z], -1); P[-1] = P[0]; tn = np.ones((*X.shape, 3)) * (.82 + .22 * ss(.1, .9, y / h))[..., None]; tn = lerp(tn, np.array([1.45, 1.6, 2.1]), cut[..., None] * .9); tn = tn * (1 - .45 * ss(.16 * h, 0, y))[..., None]; m.grid(P, 'crust', tn, np.stack([X, Z], -1) / .30 + seed, closed=True)


def misc():
    with S.at((-12.6, float(height(-12.6, 8.8)), 8.8), .4) as m: hand = None
    stonewall([(-18.6, 9.6), (-17.0, 13.0), (-16.9, 14.2)], 3); stonewall([(-22.0, 9.4), (-28, 8.2), (-36, 8.0), (-44.0, 9.4)], 4); stonewall([(20.4, 7.4), (21.0, 11.0)], 5); stonewall([(12.6, 18.4), (13.4, 21.0), (10.0, 23.6)], 6); stonewall([(-7.6, -21.4), (-4.0, -23.4), (1.6, -23.4), (4.6, -21.8)], 7); stonewall([(-20.8, -7.2), (-22.6, -4.0), (-22.4, -.2)], 8)
    for x, z, r, n in ((-20.6, 14.4, .4, 3), (-20.9, 17.2, 1.2, 1)):
        y = float(height(x, z)); 
        for j in range(n): bale(S, (x + (j % 2) * .62, y + (.6 if j == 2 else 0), z + (j // 2) * .3), r)
        solid_c(x + .3, z, .8, 1.2, cam=False)
    y = float(height(-19.6, 10.0)); 
    with S.at((-20.2, y, 10.0), 2.3) as m: cart(m); solid_c(-20.2, 10.0, .95, .9, cam=False)
    for x, z, s in ((5.4, 16.0, 1), (-1.6, -14.6, 2), (14.4, 11.4, 0)):
        with S.at((x, float(height(x, z)), z)) as m: pot(m, .24, s)
    # 井戸端のおけ、果物かご
    with S.at((8.7, 0, -1.9), .3) as m: m.lathe([(.26, 0), (.30, .28), (.31, .29), (.28, .285), (.25, .04)], 18, 'weathered', uvk=2); m.disc((0, .20, 0), .275, 16, 'plain', (.10, .20, .25)); solid_c(8.7, -1.9, .33, .3, cam=False)
m0 = S
def fruit(m, c, r, col, k, sub=1):
    """りんご・梨・かぼちゃ・キャベツ"""
    P, I = icosphere(sub); y = P[:, 1:2]; h = np.hypot(P[:, 0], P[:, 2])[:, None]
    if k == 'pumpkin': b = np.arctan2(P[:, 0], P[:, 2])[:, None]; Q = P * np.array([1, .72, 1]) * (1 - .10 * np.abs(np.sin(b * 4.5)) ** .5 * h) ; Q[:, 1:2] -= .22 * np.exp(-(h / .3) ** 2) * np.sign(y)
    elif k == 'pear': Q = P * np.array([1, 1.25, 1]) * (1 - .30 * ss(-.1, 1, y) * np.array([1, 0, 1]))
    else: Q = P.copy(); Q[:, 1:2] -= .20 * np.exp(-(h / .34) ** 2) * np.sign(y)
    N = np.zeros_like(Q); fn = np.cross(Q[I[:, 1]] - Q[I[:, 0]], Q[I[:, 2]] - Q[I[:, 0]]); [np.add.at(N, I[:, j], fn) for j in range(3)]; t = np.array(col)[None] * (.80 + .30 * ss(-.8, .8, y)); m.add(Q * r + A(*c), unit(N), P[:, :2], I, 'plain', t)
    if sub > 0: m.tube([(c[0], c[1] + r * .62, c[2]), (c[0] + r * .10, c[1] + r * 1.18, c[2] + r * .05)], r * .07, 4, 'plain', (.16, .10, .05))
APPLE = [(.62, .07, .035), (.70, .16, .05), (.55, .05, .04)]; PEAR = [(.50, .52, .12), (.58, .54, .16)]; PUMP = [(.72, .27, .04), (.66, .22, .04)]; CABB = [(.24, .38, .12), (.30, .44, .16)]
def crate(m, p, r, fill=None, seed=0, tilt=0., n=9):
    """すき間のある木箱"""
    g = np.random.default_rng(seed)
    with m.at(p, ry(r) @ rotm((1, 0, 0), tilt)):
        w, d, h = .56, .40, .26; [m.box((0, .05 + .095 * j, sg * d / 2), (w, .075, .018), 'deal', (1.05, .95, .82), .004) for j in range(3) for sg in (-1, 1)]; [m.box((sg * w / 2, .05 + .095 * j, 0), (.018, .075, d), 'deal', (1, .9, .78), .004, 2) for j in range(3) for sg in (-1, 1)]; [m.box((sx * (w / 2 - .02), h / 2, sz * (d / 2 - .02)), (.035, h, .035), 'deal', (.85, .75, .62), .004, 1) for sx in (-1, 1) for sz in (-1, 1)]; m.box((0, .02, 0), (w, .02, d), 'deal', (.7, .6, .5), .004)
        if fill: k, cols, fr = fill; nx, nz = max(2, int(w / (fr * 2.05))), max(2, int(d / (fr * 2.05))); [fruit(m, ((i - (nx - 1) / 2) * fr * 2 + .01 * g.normal(), h - fr * .35 + .02 * g.random(), (j - (nz - 1) / 2) * fr * 2 + .01 * g.normal()), fr * (.94 + .12 * g.random()), cols[g.integers(len(cols))], k) for i in range(nx) for j in range(nz)]; m.box((0, h - fr * 1.2, 0), (w - .03, .02, d - .03), 'straw', (.7, .6, .4), .004)
def woodpile(m, w, h, d=.42, seed=0):
    """壁ぎわに積んだ薪"""
    g = np.random.default_rng(seed); rr = .062
    for j in range(int(h / (rr * 1.72))):
        for i in range(int(w / (rr * 2)) - j % 2): x = -w / 2 + rr + (i + .5 * (j % 2)) * rr * 2; y = rr + j * rr * 1.72; q = rr * (.92 + .10 * g.random()); e = .03 * g.normal(); m.tube([(x, y, -d / 2 + e), (x, y, d / 2 + e)], q, 7, 'weathered', [(1, .80, .60), (.85, .70, .56), (1.1, .9, .7)][g.integers(3)], uvv=1)
    [m.box((sg * (w / 2 + .05), h * .55, 0), (.06, h * 1.1, .06), 'weathered', bev=.008, grain=1) for sg in (-1, 1)]
def tub(m, seed, r=.36):
    """たるを半分に切った花おけ"""
    m.lathe([(r * .86, 0), (r * .96, .16), (r, .34), (r * .93, .345), (r * .90, .27)], 20, 'weathered', (1, .9, .8), uvk=2); [m.lathe([(r * (.862 + .1 * y / .16) + .004, y - .018), (r * (.862 + .1 * y / .16) + .008, y), (r * (.862 + .1 * y / .16) + .004, y + .018)], 20, 'iron') for y in (.07, .24 * .8)]; m.disc((0, .28, 0), r * .92, 18, 'tilth', (.6, .6, .6)); foliage_at(m, (0, .27, 0), r * 2.1, r * 2.1, .34, 90, FLOWER[seed % 3], seed + 40, nf=30)
def dress():
    """暮らしの小物：果物の台、木箱、薪、花おけ、牛乳入れ"""
    PO = [(-11.6, -5.8), (-4.6, -12.0), (6.6, -11.4), (12.0, 1.8), (9.2, 10.0), (-3.0, 12.6), (-11.8, 4.2)]; tubs = []
    for i, (x, z) in enumerate(PO):
        o = unit(A(x, z)); t = A(-o[1], o[0]); 
        for sg in ((-1, 1) if i % 2 else (1,)): q = A(x, z) + o * .25 + t * sg * .68; S_ = S.at((q[0], 0, q[1]), i * 1.7 + sg); m = S_.__enter__(); tub(m, i * 2 + (sg > 0)); S_.__exit__(None, None, None); solid_c(q[0], q[1], .42, .5, cam=False); tubs.append([q[0], .42, q[1]])
    ANCH['tubs'] = np.array(tubs); box = []
    with S.at((STALL[0], 0, STALL[1]), STALL_ROT) as m:   # 果物の台
        w, d = 2.1, .95; m.box((0, .78, 0), (w, .05, d), 'weathered', (1.1, 1, .9), .012); [m.box((sx * (w / 2 - .06), 1.12 if sz > 0 else 1.22, sz * (d / 2 + .02)), (.075, 2.24 if sz > 0 else 2.44, .075), 'weathered', bev=.012, grain=1) for sx in (-1, 1) for sz in (-1, 1)]; [m.box((0, y, sz * (d / 2 + .02)), (w, .07, .05), 'weathered', bev=.01) for y, sz in ((.70, 1), (.70, -1), (2.22, 1), (2.42, -1))]; m.box((0, .20, 0), (w - .1, .04, d - .1), 'weathered', (.9, .8, .7), .01)
        n = 11; W = w + .5; q = np.linspace(-.72, .78, 9); sag = -.05 * np.sin(np.linspace(0, np.pi, 9)); ya = 2.36 - .20 * (q + .0) + sag
        for j in range(n):   # しまの日よけ
            x0, x1 = -W / 2 + W * j / n, -W / 2 + W * (j + 1) / n; col = (1.25, .30, .20) if j % 2 == 0 else (1.35, 1.25, 1.08); X = np.linspace(x0, x1, 5); sc = .17 + .06 * np.sin(np.linspace(0, np.pi, 5)); G = np.array([[(x, y, z) for y, z in zip(ya, q)] + [(x, ya[-1] - s_ * .5, q[-1] + .02), (x, ya[-1] - s_, q[-1] + .015)] for x, s_ in zip(X, sc)]); uv = np.stack([G[..., 0], np.broadcast_to(np.arange(11) * .19, G.shape[:2])], -1) / .32 * .5; m.grid(G[::-1], 'canvas', col, uv[::-1]); m.grid(G - A(0, .008, .006), 'canvas', np.array(col) * .8, uv)
        crate(m, (-.70, .84, .18), .0, ('apple', APPLE, .052), 1, .30); crate(m, (-.06, .84, .18), .0, ('pear', PEAR, .048), 2, .30); crate(m, (.62, .84, .16), .0, ('cabbage', CABB, .090), 3, .30)
        for x, z, r_, s_ in ((-.72, .70, .20, 1), (-.28, .74, .15, 2), (.80, .72, .23, 3)): fruit(m, (x, r_ * .70, z), r_, PUMP[s_ % 2], 'pumpkin', 2)
        with m.at((.28, 0, .78)): basket(m, .22, .20); g = np.random.default_rng(6); [fruit(m, (np.sin(a) * .11 * (k < 6), .19 + .05 * (k >= 6), np.cos(a) * .11 * (k < 6)), .055, APPLE[k % 3], 'apple') for k, a in enumerate(np.linspace(0, TAU, 7))]
        crate(m, (-.45, .22, 0), .1, None, 4); crate(m, (.4, .22, 0), -.1, ('apple', APPLE, .052), 5); ANCH['stall'] = world(m, (-.3, 1.05, .25)); ANCH['stallTop'] = np.array([world(m, (x, 1.12, .3)) for x in (-.7, 0., .6)]); solid_b(STALL[0], STALL[1], w / 2 + .12, d / 2 + .28, STALL_ROT, 2.4, cam=False); PERCH.extend([[*world(m, (x, 2.36 + .16, -.70))] for x in np.linspace(-1.0, 1.0, 6)])
    for i, b in enumerate(HOUSES):   # 家ごとに、薪・木箱・牛乳入れ
        w, d = b['w'], b['d']
        with S.at((b['p'][0], house_y(i), b['p'][1]), b['r']) as m:
            if i in (1, 3, 5):
                with m.at((-w / 2 - .36, 0, -.3), np.pi / 2): woodpile(m, 1.9, .95, .44, i); p = world(m, (0, 0, 0)); solid_b(p[0], p[2], 1.05, .32, b['r'] + np.pi / 2, 1.0, cam=False)
            if i in (0, 2, 4):
                f = [('apple', APPLE, .052), ('cabbage', CABB, .090), ('pear', PEAR, .048)][i // 2]; crate(m, (-w / 2 + .50, 0, d / 2 + .40), .12, None, i); crate(m, (-w / 2 + .53, .27, d / 2 + .39), -.10, f, i + 9); p = world(m, (-w / 2 + .5, .40, d / 2 + .4)); box.append(p); solid_c(p[0], p[2], .36, .6, cam=False)
            if i in (0, 4):   # 牛乳入れ
                with m.at((w / 2 - 1.12, 0, d / 2 + .34)): m.lathe([(.13, 0), (.135, .02), (.135, .34), (.10, .44), (.075, .48), (.075, .55), (.10, .57), (.095, .60), (0, .62)], 18, 'plain', (.42, .44, .46)); m.tube([(-.135, .30, 0), (-.18, .34, 0), (-.17, .42, 0), (-.105, .43, 0)], .009, 5, 'iron')
    ANCH['boxes'] = np.array(box)


def build():
    dress(); mill(); [house(i, b) for i, b in enumerate(HOUSES)]; oven(); plaza(); bridge(); pasture(); scatter(); misc(); props(); return S
if __name__ == '__main__':
    build(); print('static', S.tris(), 'tris', S.n, 'verts', 'lamps', len(LAMPS), 'perch', len(PERCH)); print({k: v['mesh'].tris() for k, v in PARTS.items()}); print({k: v.tris() for k, v in PROPS.items()})

"""形の増幅器。全て立体メッシュ（板ポリ・ビルボードなし）。単位 m、z が上、部品は底面中心が原点。
 使い方: m = box(4,3,3) + dome(1.5).move(0,0,3); m = m.mat('adobe')
 Mesh: P 頂点(n,3) / F 三角形(k,3) / M 面ごとの材質番号 / names 材質名 / T 頂点ごとの明暗(-1..1)"""
import numpy as np, math
class Mesh:
    __slots__ = ('P', 'F', 'M', 'names', 'T')
    def __init__(s, P=None, F=None, M=None, names=None, T=None):
        s.P = np.zeros((0, 3), np.float32) if P is None else np.asarray(P, np.float32).reshape(-1, 3); s.F = np.zeros((0, 3), np.int32) if F is None else np.asarray(F, np.int32).reshape(-1, 3)
        s.M = np.zeros(len(s.F), np.int16) if M is None else np.asarray(M, np.int16); s.names = list(names or ['adobe']); s.T = np.zeros(len(s.P), np.float32) if T is None else np.asarray(T, np.float32)
    def copy(s): return Mesh(s.P.copy(), s.F.copy(), s.M.copy(), s.names, s.T.copy())
    def __add__(s, o): return join([s, o])
    def __radd__(s, o): return s if o == 0 else join([o, s])
    def mat(s, name): r = s.copy(); r.names = [name]; r.M[:] = 0; return r
    def tint(s, v): r = s.copy(); r.T = r.T + np.float32(v); return r
    def move(s, x=0, y=0, z=0): r = s.copy(); r.P += np.array([x, y, z], np.float32); return r
    def scale(s, x, y=None, z=None):
        y = x if y is None else y; z = x if z is None else z; r = s.copy(); r.P *= np.array([x, y, z], np.float32)
        if x * y * z < 0: r.F = r.F[:, ::-1]
        return r
    def rot(s, axis, deg):
        a = math.radians(deg); c, q = math.cos(a), math.sin(a); R = {'x': [[1, 0, 0], [0, c, -q], [0, q, c]], 'y': [[c, 0, q], [0, 1, 0], [-q, 0, c]], 'z': [[c, -q, 0], [q, c, 0], [0, 0, 1]]}[axis]; r = s.copy(); r.P = (r.P @ np.array(R, np.float32).T).astype(np.float32); return r
    def warp(s, f): r = s.copy(); r.P = np.asarray(f(r.P.copy()), np.float32); return r
    def bounds(s): return s.P.min(0), s.P.max(0)
    def ntri(s): return len(s.F)
def join(ms):
    ms = [m for m in ms if m is not None and len(m.F)]; 
    if not ms: return Mesh()
    names = []; P, F, M, T = [], [], [], []; o = 0
    for m in ms:
        mp = []
        for n in m.names:
            if n not in names: names.append(n)
            mp.append(names.index(n))
        P.append(m.P); F.append(m.F + o); M.append(np.array(mp, np.int16)[m.M]); T.append(m.T); o += len(m.P)
    return Mesh(np.concatenate(P), np.concatenate(F), np.concatenate(M), names, np.concatenate(T))
def quads(P, Q, **k): Q = np.asarray(Q, np.int32).reshape(-1, 4); return Mesh(P, np.concatenate([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]]), **k)
def grid(P, wrapu=False, wrapv=False, flip=False, mat='adobe'):
    """P[i,j,3] の曲面。外向きは (di x dj)"""
    P = np.asarray(P, np.float32); n, m = P.shape[:2]; I = np.arange(n * m).reshape(n, m)
    if wrapu: I = np.concatenate([I, I[:1]])
    if wrapv: I = np.concatenate([I, I[:, :1]], 1)
    q = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4); return quads(P.reshape(-1, 3), q[:, ::-1] if flip else q, names=[mat])
def _noise(P, s, seed=0):  # 安い滑らかなゆらぎ -1..1
    r = np.random.default_rng(seed); K = r.normal(0, 1, (6, 3)) * s; ph = r.uniform(0, 6.28, 6); return np.sin(P @ K.T.astype(np.float32) + ph.astype(np.float32)).mean(-1) * 1.6
def wobble(m, amp=.03, scale=1.2, seed=0):
    """手塗りの土壁の歪み（頂点が十分ある面に効く）"""
    r = m.copy(); r.P = r.P + np.stack([_noise(m.P, scale, seed + k) for k in range(3)], -1) * amp; return r.move()
def poly(outline, holes=(), z=0., flip=False, mat='adobe'):
    """2D 多角形（穴つき）を三角形に割る"""
    import mapbox_earcut as ec
    rings = [np.asarray(outline, np.float64)] + [np.asarray(h, np.float64) for h in holes]; V = np.concatenate(rings); T = ec.triangulate_float64(V, np.cumsum([len(r) for r in rings]).astype(np.uint32)).reshape(-1, 3).astype(np.int32); a = V[T]; u, w = a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]; ar = u[:, 0] * w[:, 1] - u[:, 1] * w[:, 0]; T = np.where((ar < 0)[:, None], T[:, ::-1], T); T = T[np.abs(ar) > 1e-10]
    return Mesh(np.c_[V, np.full(len(V), z)], T[:, ::-1] if flip else T, names=[mat])
def _area(r): r = np.asarray(r); return .5 * np.sum(r[:, 0] * np.roll(r[:, 1], -1) - np.roll(r[:, 0], -1) * r[:, 1])
def extrude(outline, h, holes=(), mat='adobe', cap=True, z=0.):
    """2D 輪郭（xy）を z 方向へ押し出す。穴は側面つきの本当の穴になる"""
    o = np.asarray(outline, float); o = o if _area(o) > 0 else o[::-1]; H = [np.asarray(k, float) for k in holes]; H = [k if _area(k) < 0 else k[::-1] for k in H]; out = []
    if cap: out += [poly(o, H, z + h, mat=mat), poly(o, H, z, True, mat)]
    for r in [o] + H: n = len(r); P = np.concatenate([np.c_[r, np.full(n, z)], np.c_[r, np.full(n, z + h)]]); i = np.arange(n); j = (i + 1) % n; out.append(quads(P, np.stack([i, j, j + n, i + n], -1), names=[mat]))
    return join(out)
def rbox_outline(w, d, r, n=4):
    if r <= 0: return np.array([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]])
    a = np.linspace(0, np.pi / 2, n + 1); P = []
    for k, (cx, cy) in enumerate(((w / 2 - r, d / 2 - r), (-w / 2 + r, d / 2 - r), (-w / 2 + r, -d / 2 + r), (w / 2 - r, -d / 2 + r))): P.append(np.c_[cx + r * np.cos(a + k * np.pi / 2), cy + r * np.sin(a + k * np.pi / 2)])
    return np.concatenate(P)
def box(w, d, h, bevel=.0, mat='adobe', z=0., taper=0.):
    """角を落とした箱（底面中心が原点）。taper: 上端で片側あたり狭まる量 m"""
    b = min(bevel, w / 2.01, d / 2.01, h / 2.01)
    if b <= 0: rings = [(w, d, 0, 0), (w - 2 * taper, d - 2 * taper, h, 0)]; o = lambda w, d: rbox_outline(w, d, 0)
    else: rings = [(w - .8 * b, d - .8 * b, 0, b), (w, d, b * .5, b), (w - 2 * taper, d - 2 * taper, h - b, b), (w - 2 * taper - .6 * b, d - 2 * taper - .6 * b, h - .3 * b, b), (w - 2 * taper - 2 * b, d - 2 * taper - 2 * b, h, b)]; o = lambda w, d: rbox_outline(w, d, b, 3)
    R = [np.c_[o(a, c), np.full(len(o(a, c)), z + e)] for a, c, e, _ in rings]; m = grid(np.stack(R, 0), wrapv=True, flip=True, mat=mat); n = len(R[0]); return join([m, poly(R[-1][:, :2], (), z + h, mat=mat), poly(R[0][:, :2], (), z, True, mat)])
def lathe(prof, n=24, mat='adobe', ribs=0, rib=0., twist=0.):
    """(半径, z) の断面を回す。ribs/rib: 縦のうね（花びら状のドーム、玉ねぎ形）。twist: ねじり（rad/m）"""
    p = np.asarray(prof, float); a = np.linspace(0, 2 * np.pi, n, endpoint=False); r = p[:, :1] * (1 + rib * np.abs(np.sin(ribs * a / 2))[None] if ribs else np.ones((1, n))); t = a[None] + twist * p[:, 1:2]; return grid(np.stack([r * np.cos(t), r * np.sin(t), np.broadcast_to(p[:, 1:2], r.shape)], -1), wrapv=True, flip=True, mat=mat)
def cyl(r, h, n=16, r1=None, mat='adobe', bevel=0., z=0.):
    r1 = r if r1 is None else r1; b = min(bevel, h / 3); p = [(1e-4, z), (r, z)] + ([(r1, z + h - b), (r1 - b, z + h)] if b else [(r1, z + h)]) + [(1e-4, z + h)]; return lathe(p, n, mat)
def spline(pts, n=24):
    p = np.asarray(pts, float); k = len(p); t = np.linspace(0, k - 1, n); i = np.clip(t.astype(int), 0, k - 2); f = (t - i)[:, None]; g = lambda q: p[np.clip(q, 0, k - 1)]; a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2); return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - a - 3 * c + d) * f ** 3)
DOMES = {'hemi': [(1, 0), (.97, .26), (.87, .5), (.71, .71), (.5, .87), (.26, .97), (0, 1)], 'pointed': [(1, 0), (1.0, .28), (.93, .58), (.76, .90), (.50, 1.18), (.22, 1.40), (0, 1.56)], 'onion': [(.86, 0), (1.02, .22), (1.10, .50), (1.02, .84), (.76, 1.18), (.42, 1.46), (.17, 1.72), (.05, 1.98), (0, 2.1)], 'flat': [(1, 0), (.95, .16), (.80, .32), (.55, .45), (.28, .52), (0, .54)], 'spire': [(1, 0), (.96, .4), (.80, 1.1), (.56, 2.0), (.30, 3.0), (.10, 3.9), (0, 4.4)]}
def dome(r, kind='pointed', h=1., n=32, mat='adobe', ribs=0, rib=.05, rings=18, finial=None):
    """ドーム。kind: hemi/pointed/onion/flat/spire。h は高さの倍率、finial='gold' で月と玉の飾り"""
    p = spline(DOMES[kind], rings); p[:, 0] = np.maximum(p[:, 0], 0) * r; p[:, 1] *= r * h; p[-1, 0] = 1e-4; m = lathe(p, n, mat, ribs, rib)
    if finial: m = m + moon_finial(r * .5, finial).move(0, 0, p[-1, 1] - r * .03)
    return m
def moon_finial(h, mat='gold'):
    """玉を重ねた軸の先に三日月"""
    p = [(1e-4, 0), (.10, 0), (.05, .08), (.045, .12), (.12, .20), (.13, .26), (.05, .34), (.035, .40), (.075, .46), (.03, .53), (.022, .62), (1e-4, .64)]; m = lathe(np.array(p) * h, 14, mat); a = np.linspace(-2.45, 2.45, 26); R = .22 * h; c = np.stack([R * np.sin(a), np.zeros_like(a), .84 * h - R * np.cos(a)], -1); w = .048 * h * np.cos(a / 2.5 * 1.45) ** .7 + .003 * h; return m + tube(c, w, 8, mat)
def tube(path, r, n=8, mat='wood', caps=True, squash=1.):
    """経路に沿う管（スプライン掃引）。r は数または点ごとの配列"""
    c = np.asarray(path, float); k = len(c); r = np.broadcast_to(np.asarray(r, float), (k,)); t = np.gradient(c, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-12; u = np.zeros_like(c); v0 = np.array([0, 0, 1.]) if abs(t[0, 2]) < .9 else np.array([1., 0, 0]); x = np.cross(v0, t[0]); x /= np.linalg.norm(x)
    for i in range(k): x = x - t[i] * (x @ t[i]); x /= np.linalg.norm(x) + 1e-12; u[i] = x
    w = np.cross(t, u); a = np.linspace(0, 2 * np.pi, n, endpoint=False); P = c[:, None] + r[:, None, None] * (np.cos(a)[None, :, None] * u[:, None] + squash * np.sin(a)[None, :, None] * w[:, None]); m = grid(P, wrapv=True, flip=True, mat=mat)
    if caps:
        for i, f in ((0, True), (k - 1, False)): I = np.arange(1, n - 1); T = np.stack([np.zeros_like(I), I, I + 1], -1); m = m + Mesh(P[i], T[:, ::-1] if f else T, names=[mat])
    return m
def sweep(path, prof, up=(0, 0, 1), closed=False, mat='adobe', caps=True):
    """断面 prof[(横, 縦)] を経路に沿って掃引（城壁・水路・手すり・道）。横は経路の右、縦は上"""
    c = np.asarray(path, float); t = np.gradient(c, axis=0) if not closed else (np.roll(c, -1, 0) - np.roll(c, 1, 0)); t[:, 2] = 0; t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-12; rt = np.stack([t[:, 1], -t[:, 0], np.zeros(len(c))], -1); q = np.asarray(prof, float); P = c[:, None] + rt[:, None] * q[None, :, :1] + np.array(up)[None, None] * q[None, :, 1:2]; m = grid(P, wrapu=closed, wrapv=True, mat=mat); m = m if _area(q) > 0 else Mesh(m.P, m.F[:, ::-1], m.M, m.names, m.T)
    if caps and not closed:
        for i, f in ((0, False), (len(c) - 1, True)): w = poly(q, (), mat=mat); T = w.F[:, ::-1] if f == (_area(q) > 0) else w.F; m = m + Mesh(P[i], T, names=[mat])
    return m
def arch_outline(w, h, kind='arch', n=10):
    """開口の輪郭（底辺中央が原点、x-z 平面）。rect/arch/pointed/horseshoe/round/keel"""
    r = w / 2
    if kind == 'rect': return np.array([[-r, 0], [r, 0], [r, h], [-r, h]])
    if kind == 'round': a = np.linspace(0, 2 * np.pi, 20, endpoint=False); return np.c_[r * np.cos(a), h / 2 + h / 2 * np.sin(a)]
    if kind == 'arch': a = np.linspace(0, np.pi, n); y = max(h - r, .01); top = np.c_[r * np.cos(a), y + r * np.sin(a)]
    elif kind == 'pointed': s = max(h - 1.25 * r, .01); t = np.linspace(0, 1, n // 2 + 1); q = np.c_[r * (1 - t ** 1.75), s + 1.25 * r * np.sin(t * np.pi / 2) ** .92]; top = np.concatenate([q, q[-2::-1] * [-1, 1]])
    elif kind == 'keel': s = max(h - 1.5 * r, .01); t = np.linspace(0, 1, n // 2 + 1); q = np.c_[r * np.where(t < .7, np.cos(t / .7 * 1.12), np.cos(1.12) * np.clip(1 - (t - .7) / .3, 0, 1) ** 1.4), s + 1.5 * r * np.where(t < .7, .70 * np.sin(t / .7 * 1.12) / np.sin(1.12), .70 + .30 * np.clip((t - .7) / .3, 0, 1) ** .85)]; top = np.concatenate([q, q[-2::-1] * [-1, 1]])
    elif kind == 'horseshoe': a = np.linspace(-.42, np.pi + .42, n + 4); R = r * 1.06; y = max(h - R, .01); top = np.c_[R * np.cos(a), y + R * np.sin(a)]; return np.concatenate([[[-r * .92, 0], [r * .92, 0]], top])
    return np.concatenate([[[-r, 0], [r, 0]], top])
def wall(w, h, t=.4, openings=(), mat='adobe', top=None):
    """開口が本当に貫通した壁。xz 平面、厚さは y 方向 (0..-t が外→内ではなく y=-t/2..t/2)。
    openings: dict(x=中心, z=下端, w, h, kind)。底まで届く開口（z=0）は戸口として輪郭に切り込む。top: 上端の輪郭 [(x,z)...]（右→左）"""
    o = [[-w / 2, 0]]; H = []
    for q in sorted(openings, key=lambda q: q['x']):
        a = arch_outline(q['w'], q['h'], q.get('kind', 'arch'), q.get('n', 10)) + [q['x'], q.get('z', 0)]
        if q.get('z', 0) <= 1e-6: o += a[[0]].tolist() + a[2:][::-1].tolist() + a[[1]].tolist() if q.get('kind', 'arch') != 'rect' else [a[0].tolist(), a[3].tolist(), a[2].tolist(), a[1].tolist()]
        else: H.append(a)
    o += [[w / 2, 0]] + ([[w / 2, h], [-w / 2, h]] if top is None else [list(q) for q in top]); m = extrude(np.array(o), t, H, mat); return m.rot('x', 90).move(0, t / 2, 0)
def room(w, d, h, t=.35, front=(), back=(), left=(), right=(), mat='adobe', roof=True, plinth=1.8, taper=0., parapet=.5):
    """四方の壁に開口を持つ部屋。前は -y。plinth: 地面の下まで延ばす基礎（起伏を吸う）"""
    a = [wall(w, h, t, front, mat).move(0, -d / 2 + t / 2, 0), wall(w, h, t, back, mat).rot('z', 180).move(0, d / 2 - t / 2, 0), wall(d - 2 * t, h, t, left, mat).rot('z', -90).move(-w / 2 + t / 2, 0, 0), wall(d - 2 * t, h, t, right, mat).rot('z', 90).move(w / 2 - t / 2, 0, 0)]
    if roof: a.append(box(w - .02, d - .02, .22, mat=mat).move(0, 0, h - parapet - .22))
    if plinth: a.append(box(w + .16, d + .16, plinth + .06, .04, mat, z=-plinth))
    m = join(a); return m.warp(lambda P: np.c_[P[:, :2] * (1 - taper * np.clip(P[:, 2:], 0, None) / max(h, .1)), P[:, 2]]) if taper else m
def frame(w, h, kind='arch', b=.10, t=.12, mat='wood', n=12):
    """開口の縁取り（額）"""
    a = arch_outline(w, h, kind, n); o = arch_outline(w + 2 * b, h + b, kind, n)
    if len(a) != len(o): return Mesh()
    m = extrude(np.concatenate([o[1:], o[:1], a[:1], a[1:][::-1]]) if kind != 'round' else o, t, () if kind != 'round' else [a], mat); return m.rot('x', 90).move(0, t / 2, 0)
def pane(w, h, kind='arch', t=.03, mat='glass_warm'): return extrude(arch_outline(w, h, kind), t, (), mat).rot('x', 90).move(0, t / 2, 0)
def lattice(w, h, cell=.16, bar=.03, t=.05, kind='diamond', mat='wood', arch=None):
    """透かし格子（マシュラビーヤ）。棒は立体"""
    o = []; from math import hypot
    segs = []
    if kind == 'grid':
        for x in np.arange(-w / 2 + cell, w / 2, cell): segs.append(((x, 0), (x, h)))
        for z in np.arange(cell, h, cell): segs.append(((-w / 2, z), (w / 2, z)))
    else:
        L = w + h
        for c in np.arange(-L, L, cell * 1.414):
            for sg in (1, -1):
                pts = []
                for x in (-w / 2, w / 2):
                    z = sg * x + c + h / 2
                    if 0 <= z <= h: pts.append((x, z))
                for z in (0, h):
                    x = (z - c - h / 2) * sg
                    if -w / 2 < x < w / 2: pts.append((x, z))
                if len(pts) >= 2: segs.append((pts[0], pts[1]))
    a = arch_outline(w, h, arch) if arch else None
    for (x0, z0), (x1, z1) in segs:
        if a is not None:
            k = 40; q = np.linspace(0, 1, k); X = x0 + (x1 - x0) * q; Z = z0 + (z1 - z0) * q; s = inside(a, np.c_[X, Z]); 
            if s.sum() < 2: continue
            i = np.nonzero(s)[0]; x0, z0, x1, z1 = X[i[0]], Z[i[0]], X[i[-1]], Z[i[-1]]
        L = hypot(x1 - x0, z1 - z0); o.append(box(L, t, bar, mat=mat).move(L / 2, 0, -bar / 2).rot('y', -math.degrees(math.atan2(z1 - z0, x1 - x0))).move(x0, 0, z0))
    return join(o)
def inside(poly2, pts):
    x, y = pts[:, 0], pts[:, 1]; r = np.zeros(len(pts), bool); q = np.asarray(poly2); j = len(q) - 1
    for i in range(len(q)):
        c = ((q[i, 1] > y) != (q[j, 1] > y)) & (x < (q[j, 0] - q[i, 0]) * (y - q[i, 1]) / (q[j, 1] - q[i, 1] + 1e-12) + q[i, 0]); r ^= c; j = i
    return r
def window(w, h, kind='arch', mat='wood', glass='glass_warm', cell=.15, depth=.30, sill=True):
    """窓ひと揃い（格子＋光る奥＋縁＋窓台）。壁の外面 y=0 に貼る。開口は wall() 側で開けておく"""
    m = lattice(w, h, cell, .025, .04, 'diamond', mat, kind).move(0, .10, 0) + pane(w * .99, h * .99, kind, .03, glass).move(0, depth, 0) + frame(w, h, kind, .07, .10, mat).move(0, -.01, 0)
    return m + box(w + .26, .20, .07, .02, mat).move(0, -.04, -.07) if sill else m
def door(w, h, kind='arch', mat='wood_dark', studs=True, open_deg=0., panels=2):
    """両開きの扉（板・桟・鋲）。蝶番は左右の端"""
    a = arch_outline(w, h, kind, 14); o = []
    for sg in (-1, 1):
        q = a.copy(); q = q[(q[:, 0] * sg) >= -1e-6]; q = np.concatenate([[[0, 0]], q[np.argsort(np.arctan2(q[:, 1] - h * .45, q[:, 0] * sg))], [[0, h if kind != 'rect' else h]]]) if sg > 0 else np.concatenate([[[0, h]], q[np.argsort(-np.arctan2(q[:, 1] - h * .45, -q[:, 0]))], [[0, 0]]]); m = extrude(q, .06, (), mat).rot('x', 90)
        for z in (.18, .5, .8): m = m + box(w * .44, .035, .09, .01, mat).move(sg * w * .24, -.06, h * z * .86).tint(-.15)
        if studs: 
            for z in (.18, .5, .8):
                for x in (.09, .20, .31, .42): m = m + dome(.022, 'hemi', n=8, rings=4, mat='gold').rot('x', 90).move(sg * w * x, -.077, h * z * .86 + .045)
        m = m.move(-sg * w / 2, 0, 0).rot('z', sg * open_deg).move(sg * w / 2, 0, 0); o.append(m)
    return join(o)
def stairs(w, run, rise, n, mat='adobe', base=1.2):
    """+y へ上る階段。段の下は詰まっている"""
    p = [[0, -base]] + sum([[[k * run, k * rise], [k * run, (k + 1) * rise]] for k in range(n)], [])[0:] + [[n * run, n * rise], [n * run, -base]]; return extrude(np.array(p), w, (), mat).rot('x', 90).rot('z', 90).move(-w / 2, 0, 0)
def crenel(L, h=.5, w=.45, gap=.3, t=.35, kind='step', mat='adobe'):
    """胸壁の飾り（段々・丸・三角）を x 方向に並べる"""
    n = max(1, int(L / (w + gap))); s = L / n; o = []
    for k in range(n):
        x = -L / 2 + s * (k + .5); q = {'step': [[-.5, 0], [.5, 0], [.5, .34], [.30, .34], [.30, .68], [.12, .68], [.12, 1], [-.12, 1], [-.12, .68], [-.30, .68], [-.30, .34], [-.5, .34]], 'tri': [[-.5, 0], [.5, 0], [0, 1]], 'round': [[-.5, 0], [.5, 0], [.46, .5], [.30, .84], [0, 1], [-.30, .84], [-.46, .5]]}[kind]; o.append(extrude(np.array(q) * [w, h], t, (), mat).rot('x', 90).move(x, t / 2, 0))
    return join(o)
def column(h, r=.16, mat='plaster', n=16, cap=True):
    p = [(1e-4, 0), (r * 1.6, 0), (r * 1.6, r * .5), (r * 1.15, r * .8), (r, r * 1.3), (r * .88, h - r * 2.2), (r * 1.05, h - r * 1.9), (r * 1.7, h - r * .5), (r * 1.7, h), (1e-4, h)]; return lathe(p, n, mat)
def arcade(n, bay, h, t=.45, kind='pointed', mat='plaster', pier=.42, top=.8):
    """連続アーチ（回廊・水道橋・橋の下部）"""
    return wall(n * bay, h, t, [dict(x=(k - (n - 1) / 2) * bay, z=0, w=bay - pier, h=h - top, kind=kind) for k in range(n)], mat)
def tower(w, h, floors=5, kind='square', mat='adobe', seed=0, taper=.10, win='glass_warm', crown='crenel', beams=True, plinth=3.):
    """塔の文法: 先細りの胴＋階ごとの窓（奥が光る本当のくぼみ）＋突き出した梁＋帯＋冠（crenel/dome/onion/spire/badgir）。遠景用に軽い（数千三角形）。
    戻り値 (Mesh, 窓の一覧[(x,y,z,w,h,yaw)])"""
    r = np.random.default_rng(seed); o = []; W = []; n = 4 if kind == 'square' else (8 if kind == 'oct' else 14); rad = w / 2 / math.cos(math.pi / n) if n < 9 else w / 2; fh = h / floors; prof = lambda z: rad * (1 - taper * z / h)
    zs = [(-plinth, 1.03), (0, 1.03), (.25, 1.0)]; 
    for f in range(1, floors): zs += [(f * fh - .16, 1.), (f * fh - .14, 1.035), (f * fh + .10, 1.035), (f * fh + .12, 1.)] if f % 2 == 0 else [(f * fh, 1.)]
    zs += [(h, 1.)]; m = lathe([(prof(max(z, 0)) * k, z) for z, k in zs], n, mat).rot('z', 45 if n == 4 else 22.5); o.append(m); 
    faces = n if n < 9 else 8
    for f in range(floors):
        z = f * fh + fh * .32
        for k in range(faces):
            a = 2 * math.pi * k / faces; ap = prof(z) * math.cos(math.pi / n) if n < 9 else prof(z); fw = 2 * ap * math.tan(math.pi / n) if n < 9 else ap * .7; c = max(1, int(fw / 2.0)) if n == 4 else 1
            for j in range(c):
                if r.random() < .22: continue
                ww, wh = min(.75, fw / c * .42) * r.uniform(.8, 1.15), fh * r.uniform(.30, .48); x = (j - (c - 1) / 2) * fw / c; g = pane(ww, wh, 'arch', .05, win if r.random() < .62 else 'shade') + frame(ww, wh, 'arch', .10, .16, 'plaster' if r.random() < .4 else mat).move(0, -.04, 0); o.append(g.move(x, -ap - .02, z).rot('z', math.degrees(a) + 90)); W.append((x * -math.sin(a) + ap * math.cos(a), x * math.cos(a) + ap * math.sin(a), z, ww, wh, math.degrees(a) + 90))
        if beams and f > 0 and f % 2 == 1:
            for k in range(faces):
                a = 360 * k / faces; ap = prof(f * fh) * (math.cos(math.pi / n) if n < 9 else 1); fw = 2 * ap * math.tan(math.pi / n) if n < 9 else ap * .6; q = max(2, int(fw / .9)); o += [cyl(.07, .55, 6, mat='wood').rot('x', 90).move((j - (q - 1) / 2) * fw / q, -ap + .1, f * fh - .5).rot('z', a + 90) for j in range(q)]
    R = prof(h)
    if crown == 'crenel':
        if n == 4:
            for k in range(4): L = 2 * R * math.cos(math.pi / 4); o.append(crenel(L, h * .035 + .4, .5, .3, .3, 'step', mat).move(0, -L / 2 + .15, h).rot('z', 90 * k))
        else: o.append(lathe([(R, h), (R * 1.12, h + .3), (R * 1.12, h + .9), (R * .98, h + .9), (R * .98, h + .1), (1e-4, h + .1)], n, mat))
    elif crown in ('dome', 'onion', 'spire'):
        k = {'dome': 'pointed', 'onion': 'onion', 'spire': 'spire'}[crown]; o += [lathe([(R * 1.10, h - .1), (R * 1.16, h + .15), (R * 1.0, h + .3), (R * .92, h + .9), (R * .92, h + 1.0)], 20, mat), dome(R * .92, k, 1, 24, ['tile_turq', 'plaster_rose', 'gold', 'tile_blue'][r.integers(4)], ribs=int(r.choice([0, 8, 12])), finial='gold').move(0, 0, h + .9)]
    elif crown == 'badgir': o.append(badgir(R * 1.2, h * .16 + 1.5, mat).move(0, 0, h))
    return join(o), W
def badgir(w, h, mat='adobe', fins=4):
    """風採り塔の頭（縦のひれと暗い口）"""
    o = [box(w, w, .15, .03, mat), box(w * .8, w * .8, h * .9, mat='shade').move(0, 0, .1), box(w * 1.1, w * 1.1, .18, .04, mat).move(0, 0, h - .1)]
    for k in range(4):
        for j in range(fins + 1): o.append(box(.10, .16, h - .1, mat=mat).move((j / fins - .5) * (w - .1), -w / 2 + .08, .08).rot('z', 90 * k))
        o.append(box(w, .10, .12, mat=mat).move(0, -w / 2 + .06, h * .5).rot('z', 90 * k))
    return join(o)
def rock(r=1., seed=0, n=3, rough=.35, flat=.7, mat='rock'):
    """割れた岩（正二十面体を細分して平面で削る）"""
    from itertools import product
    t = (1 + 5 ** .5) / 2; V = np.array([[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]], float); F = np.array([[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]])
    for _ in range(n):
        e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); u, inv = np.unique(np.sort(e, 1), axis=0, return_inverse=True); inv = inv.ravel(); k = len(F); mid = V[u].mean(1); o = len(V); V = np.concatenate([V, mid]); a, b, c = inv[:k] + o, inv[k:2 * k] + o, inv[2 * k:] + o; F = np.concatenate([np.stack([F[:, 0], a, c], -1), np.stack([F[:, 1], b, a], -1), np.stack([F[:, 2], c, b], -1), np.stack([a, b, c], -1)])
    V /= np.linalg.norm(V, axis=1, keepdims=True); g = np.random.default_rng(seed); V = V * (1 + rough * .5 * _noise(V, 1.6, seed))[:, None]
    for _ in range(9): d = g.normal(size=3); d /= np.linalg.norm(d); c = g.uniform(.55, .92); s = V @ d; V = V - np.outer(np.maximum(s - c, 0) * .92, d)
    V = V * (1 + rough * .10 * _noise(V, 7, seed + 5))[:, None] * g.uniform(.8, 1.2, 3); V[:, 2] *= flat; return Mesh(V * r, F, names=[mat])
def pot(h=.6, seed=0, mat='terracotta', n=20):
    r = np.random.default_rng(seed); b = r.uniform(.30, .42); p = spline([(.0, 0), (.16, 0), (b * .85, .22), (b, .48), (b * .72, .74), (.13, .88), (.12, .93), (.18, 1.0)], 18); q = p[::-1][:5] * [1, 1] - [.03, .0]; q = np.concatenate([p, q[1:], [[1e-4, .72]]]); q[0, 0] = 1e-4; return lathe(q * h, n, mat)
def _trunk_scales(c, t, rad, h, seed, lod):
    """幹をらせんに巻く、古い葉の付け根の切り株。1つずつ楔形の立体"""
    q = np.random.default_rng(seed + 977); dz = [.115, .20][lod]; per = [7, 5][lod]; n = int(h * .97 / dz * per); k = np.arange(n); z = .02 + k * dz / per; u = np.clip(z / h, 0, 1); R = np.interp(u, t, rad); cx, cy = np.interp(u, t, c[:, 0]), np.interp(u, t, c[:, 1]); a = k * 2 * np.pi / (per + .382) + q.normal(0, .05, n); w = R * 2 * np.pi / per * q.uniform(.42, .56, n); hh = dz * q.uniform(1.15, 1.6, n); ou = R * q.uniform(.08, .19, n) * (1 + 1.2 * smooth01((u - .82) / .18)); ca, sa = np.cos(a), np.sin(a)
    f = lambda r, s, zz: np.stack([cx + ca * r - sa * s, cy + sa * r + ca * s, zz], -1)
    V = np.stack([f(R * .90, -w * .30, z - hh * .55), f(R * .90, w * .30, z - hh * .55), f(R * .80, -w, z + hh * .25), f(R * .80, w, z + hh * .25), f(R + ou, -w * .62, z + hh * .45), f(R + ou, w * .62, z + hh * .45), f(R * .84, 0 * w, z + hh * .62)], 1); F = np.array([[0, 1, 5], [0, 5, 4], [0, 4, 2], [1, 3, 5], [2, 4, 6], [4, 5, 6], [5, 3, 6]]); return Mesh(V.reshape(-1, 3), (k[:, None, None] * 7 + F[None]).reshape(-1, 3), names=['palm_trunk'], T=np.repeat(q.uniform(-.15, .12, n), 7))
def smooth01(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def palm(h=7., seed=0, fronds=26, leaflets=34, lean=.12, dates=True, lod=0):
    """なつめ椰子: 葉柄の跡が重なる幹＋弓なりの葉（小葉は1枚ずつ厚みを持つ）。lod=1 は中景、2 は遠景用"""
    r = np.random.default_rng(seed); leaflets = [leaflets, 20, 15][lod]; fronds = [fronds, 20, 14][lod]; a0 = r.uniform(0, 6.28); L = r.uniform(.3, 1.) * lean; t = np.linspace(0, 1, [26, 12, 6][lod]); c = np.stack([np.cos(a0) * L * h * t ** 1.8, np.sin(a0) * L * h * t ** 1.8, h * t - .8 * (1 - t) * 0], -1); c[0, 2] = -1.0; rad = .19 * (1 - .32 * t) * (h / 7) ** .4 + .10 * np.exp(-t * 14); o = [tube(c, rad * (1 + .10 * (np.arange(len(t)) % 2)), [12, 8, 6][lod], 'palm_trunk')]; top = c[-1]
    if lod < 2: o.append(_trunk_scales(c, t, rad, h, seed, lod))
    for k in range(fronds):
        u = k / fronds; az = k * 2.39996 + r.normal(0, .12); el = 1.30 - 1.75 * u ** .85 + r.normal(0, .07); Lf = h ** .5 * r.uniform(.92, 1.18) * (.72 + .5 * math.sin(math.pi * min(u + .25, 1))); m = [14, 9, 6][lod]; s = np.linspace(0, 1, m); bend = r.uniform(1.0, 1.5); e = el - bend * s ** 1.4; ds = Lf / (m - 1); dx = np.cos(e) * ds; dz = np.sin(e) * ds; R = np.r_[0, np.cumsum(dx[:-1])]; Z = np.r_[0, np.cumsum(dz[:-1])]; sw = r.normal(0, .12) * s ** 2 * Lf; ca, sa = math.cos(az), math.sin(az); P = np.stack([top[0] + R * ca - sw * sa, top[1] + R * sa + sw * ca, top[2] + Z], -1); dry = u > .86; mt = 'palm_dry' if dry else 'palm_leaf'
        o.append(tube(P, .028 * [1, 1.2, 1.7][lod] * (1 - .8 * s), [5, 4, 3][lod], mt)); q = np.linspace(.13, .99, leaflets); 
        pi = np.stack([np.interp(q, s, P[:, j]) for j in range(3)], -1); T = np.gradient(pi, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); S = np.cross(T, [0, 0, 1.]); S /= np.linalg.norm(S, axis=1, keepdims=True) + 1e-9; U = np.cross(S, T); ll = .42 * (h / 7) ** .5 * np.sin(np.pi * np.clip(q * .9 + .12, 0, 1)) ** .6 * r.uniform(.85, 1.15, leaflets); wd = (.016 if lod == 0 else (.028 if lod == 1 else .044)) * (h / 7) ** .5
        for sg in (-1, 1):
            d = S * sg * .80 + T * .55 + U * .30 + r.normal(0, .06, S.shape); d /= np.linalg.norm(d, axis=1, keepdims=True); mid = pi + d * ll[:, None] * [.5, .36, .24][lod]; tip = pi + d * ll[:, None] - np.array([0, 0, 1]) * (ll * .22)[:, None]; w = np.cross(d, U); w /= np.linalg.norm(w, axis=1, keepdims=True); th = U * .004; V = np.stack([pi - d * [0, .02, .05][lod], mid + w * wd, tip, mid - w * wd, mid + th * 2 + U * .012, mid - th], 1).reshape(-1, 3); I = np.arange(leaflets)[:, None] * 6; f = np.array([[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [1, 0, 5], [2, 1, 5], [3, 2, 5], [0, 3, 5]]); o.append(Mesh(V, (I[:, :, None] + f[None]).reshape(-1, 3), names=[mt], T=np.repeat(r.uniform(-.25, .25, leaflets), 6)))
    if dates and lod < 2:
        for k in range(4):
            az = r.uniform(0, 6.28); b = top + np.array([math.cos(az) * .25, math.sin(az) * .25, -.15]); p = np.stack([b + np.array([math.cos(az) * .5 * v, math.sin(az) * .5 * v, .10 * v - .9 * v * v]) for v in np.linspace(0, 1, 6)]); o.append(tube(p, .012, 4, 'cloth_saffron')); 
            for j in range(12 if lod == 0 else 6):  # 房: 主枝の先から細い枝が垂れ、実は枝に触れて並ぶ
                q = r.uniform(.62, 1.); i = q * 5; i0 = min(int(i), 4); st = p[i0] + (p[i0 + 1] - p[i0]) * (i - i0); a = r.uniform(0, 6.28); sp = r.uniform(.07, .20); ln = r.uniform(.30, .52); v = np.linspace(0, 1, 5); g = st + np.stack([np.cos(a) * sp * v ** .7, np.sin(a) * sp * v ** .7, .05 * v - ln * v ** 1.7], -1); o.append(tube(g, .006 if lod == 0 else .009, 3, 'cloth_saffron')); k2 = 5 if lod == 0 else 3; vv = np.linspace(.35, 1., k2); rr = .025 if lod == 0 else .042
                for e, z in enumerate(vv): c2 = np.array([np.interp(z, v, g[:, n]) for n in range(3)]); an = e * 2.4 + a; o.append(rock(rr, 1, 1 if lod == 0 else 0, .0, 1.25, 'dates').move(c2[0] + rr * .75 * math.cos(an), c2[1] + rr * .75 * math.sin(an), c2[2] - rr * .6))
    return join(o)
def tuft(h=.6, seed=0, blades=26, spread=.35, mat='reed', w=.012, droop=.5):
    """草・葦の株（刃は三角柱の立体）"""
    r = np.random.default_rng(seed); o = []; k = 5; s = np.linspace(0, 1, k)
    az = r.uniform(0, 6.28, blades); L = h * r.uniform(.55, 1.1, blades); sp = spread * r.uniform(.2, 1, blades); b = r.normal(0, .06 * h, (blades, 2)); P = []; F = []
    for i in range(blades):
        ca, sa = math.cos(az[i]), math.sin(az[i]); R = sp[i] * L[i] * (s ** 1.6); Z = L[i] * (s - droop * sp[i] * s ** 3); c = np.stack([b[i, 0] + R * ca, b[i, 1] + R * sa, Z - .03], -1); wd = w * (1 - s ** 2 * .95); side = np.array([-sa, ca, 0]); up = np.array([ca, sa, .3]) * .3; V = np.stack([c - side * wd[:, None], c + side * wd[:, None], c + up * wd[:, None]], 1); o0 = len(P) * 0; I = np.arange(k - 1)[:, None] * 3 + i * k * 3
        P.append(V.reshape(-1, 3)); f = np.array([[0, 4, 1], [0, 3, 4], [1, 5, 2], [1, 4, 5], [2, 3, 0], [2, 5, 3]]); F.append((I[:, :, None] + f[None]).reshape(-1, 3))
    return Mesh(np.concatenate(P), np.concatenate(F), names=[mat], T=np.repeat(r.uniform(-.3, .3, blades), k * 3))
def shrub(r=.5, seed=0, n=60, mat='leaf_green', flower=None):
    """小枝と葉の茂み。flower: 花の材質名"""
    g = np.random.default_rng(seed); o = []; f = np.array([[0, 1, 3], [0, 3, 2], [1, 0, 4], [3, 1, 4], [2, 3, 4], [0, 2, 4]])
    for k in range(9): a = g.uniform(0, 6.28); e = g.uniform(.4, 1.4); o.append(tube(np.array([[0, 0, -.05], [math.cos(a) * .3 * r, math.sin(a) * .3 * r, .4 * r * math.sin(e) + .1 * r], [math.cos(a) * r * math.cos(e), math.sin(a) * r * math.cos(e), r * math.sin(e) * .9]]), [.02 * r, .014 * r, .006 * r], 4, 'wood'))
    m = n * 8; d = g.normal(size=(m, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); d[:, 2] = np.abs(d[:, 2]) * .9; c = d * r * g.uniform(.55, 1.02, m)[:, None] * (1 + .25 * _noise(d, 3, seed))[:, None]; t = np.cross(d, g.normal(size=(m, 3))); t /= np.linalg.norm(t, axis=1, keepdims=True); b = np.cross(d, t); s = r * .11 * g.uniform(.7, 1.3, m)[:, None]; nn = d * .25 + g.normal(0, .3, (m, 3)); V = np.stack([c - t * s, c - b * s * .4 + nn * s * .3, c + b * s * .4 + nn * s * .3, c + t * s, c - d * s * .1], 1).reshape(-1, 3); o.append(Mesh(V, (np.arange(m)[:, None, None] * 5 + f[None]).reshape(-1, 3), names=[mat], T=np.repeat(g.uniform(-.35, .35, m), 5)))
    if flower:
        for x in c[g.choice(m, max(6, n // 5), replace=False)] * 1.04: o.append(flower_head(r * .10, flower, int(g.integers(1e6))).rot('x', g.uniform(-40, 40)).rot('z', g.uniform(0, 360)).move(*x))
    return join(o)
def flower_head(r=.05, mat='flower_pink', seed=0, petals=5):
    o = [dome(r * .28, 'hemi', n=6, rings=3, mat='gold')]
    for k in range(petals): p = np.array([[0, 0, 0], [.35, .30, .12], [.80, .26, .30], [1, 0, .34], [.80, -.26, .30], [.35, -.30, .12], [.5, 0, .05], [.5, 0, -.02]]) * r; f = np.array([[0, 6, 1], [1, 6, 2], [2, 6, 3], [3, 6, 4], [4, 6, 5], [5, 6, 0], [1, 7, 0], [2, 7, 1], [3, 7, 2], [4, 7, 3], [5, 7, 4], [0, 7, 5]]); o.append(Mesh(p, f, names=[mat]).rot('z', 360 * k / petals))
    return join(o)
def lantern(h=.5, mat='gold', glass='lamp_glow', n=8):
    """吊り・置き両用の透かし灯籠。光る芯は別材質"""
    p = [(1e-4, 0), (.26, 0), (.28, .05), (.22, .09)]; q = [(.22, .62), (.30, .66), (.22, .76), (.08, .90), (.03, .94), (1e-4, .95)]; o = [lathe(np.array(p) * h, n, mat), lathe(np.array(q) * h, n, mat), lathe(np.array([(1e-4, .10), (.15, .12), (.18, .30), (.15, .55), (1e-4, .60)]) * h, n, glass)]
    for k in range(n): o.append(box(.018 * h, .03 * h, .56 * h, mat=mat).move(.215 * h, 0, .08 * h).rot('z', 360 * k / n))
    o.append(tube(np.stack([.05 * h * np.cos(np.linspace(0, 6.28, 9)), np.zeros(9), 1.0 * h + .05 * h * np.sin(np.linspace(0, 6.28, 9))], -1), .008 * h, 4, mat)); return join(o)
def cloth(name, w=1., d=1., h=1., mat='cloth_saffron', thick=.012, var=0):
    """Taichi の布で作った形（sim/cloth.py の書棚）。awning/flag/banner/tent/curtain/rug。単位の大きさを w,d,h に伸ばす"""
    from core.paths import cache
    P = np.load(cache('cloth_lib.npz'))[f'{name}{var}']; P = P * [w, d, h]; n = np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1)); n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9; A, B = P + n * thick / 2, P - n * thick / 2; a, b = P.shape[:2]; m = grid(A, mat=mat) + grid(B, flip=True, mat=mat); I = np.arange(a * b).reshape(a, b); e = np.concatenate([I[:-1, 0], I[-1, :-1], I[1:, -1][::-1], I[0, 1:][::-1]]); e2 = np.roll(e, -1); r = quads(np.concatenate([A.reshape(-1, 3), B.reshape(-1, 3)]), np.stack([e, e2, e2 + a * b, e + a * b], -1), names=[mat]); return m + r

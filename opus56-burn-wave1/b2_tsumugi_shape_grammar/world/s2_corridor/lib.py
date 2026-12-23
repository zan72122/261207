"""S2 の道具：部品の束 Kit（網＋玉＋糸を同じ変換で置く）、角ばった回転体、厚みのある葉、平面の透かし彫り、色の塗り分け。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.layout import *
from world.palette import *
BAY, HW, HC, RISE = 4.5, 2.4, 5.6, 2.36        # 柱間・柱心の半幅・柱の高さ・アーチの立ち上がり
IVORY = (.905, .034, 50)                       # 区画の白。色相を黄から桃へ寄せ、青い陰の中でも灰にならないようにする
MILK = (.905, .028, 72)                        # 柱・台座・柱頭・アーチの乳白（床と小物の IVORY より桃に寄らない）
LIFT = ('pearl', 'tile', 'nacre', 'chalk')
def lively(c, up=.016):
    """白い石の彩度の底上げ：C の低い所ほど +up まで持ち上げ、濃い所はそのまま（明るさと色相は変えない）"""
    if isinstance(c, tuple): return (c[0], c[1] + up * np.exp(-(c[1] / .05) ** 2), c[2])
    q = lin2lab(np.asarray(c, float)); C = np.hypot(q[..., 1], q[..., 2]); k = 1 + up * np.exp(-(C / .05) ** 2) / np.maximum(C, .004); q = np.stack([q[..., 0], q[..., 1] * k, q[..., 2] * k], -1); return np.maximum(lab2lin(q), 1e-4)
def mixc(a, b, t): t = np.asarray(t, float).reshape(-1, 1); return np.asarray(a) * (1 - t) + np.asarray(b) * t
def paint(P, base, deep=None, t=None, dL=.018, dC=.008, dh=7, f=.9, seed=0):
    """基準色＋場所のゆらぎ。t(0..1) の所（溝・陰の谷）を deep の色へ寄せる"""
    c = tone(P, base, dL, dC, dh, f, seed)
    return c if deep is None else mixc(c, tone(P, deep, dL, dC, dh, f, seed + 7), np.clip(t, 0, 1))
class Kit:
    """部品：網(Geo)・玉(球)・糸(曲線)を物質ごとに溜め、save で Bag.part に渡す札の列を返す"""
    def __init__(s, up=.016): s.g, s.b, s.t, s.up = Geo(), {}, {}, up      # up=白い石の彩度の底上げ。柱とアーチは .008（乳白を保つ）
    def add(s, PI, mat='pearl', col=None, M=None, aux=None): s.g.add(PI, mat, lively(col, s.up) if mat in LIFT and col is not None else col, M, aux); return s
    def balls(s, P, r, col=(.93, .022, 60), mat='pearl_s', M=None, var=.03, seed=1):
        P = np.asarray(P, float).reshape(-1, 3); P = P if M is None else xf(P, M); rg = np.random.default_rng(seed + len(P)); c = lch(col[0] + rg.uniform(-var, var, len(P)) * .7, col[1] + rg.uniform(0, var, len(P)) * .6, col[2] + rg.uniform(-25, 25, len(P))) if np.ndim(col) == 1 else np.asarray(col)
        s.b.setdefault(mat, []).append((P, np.broadcast_to(np.asarray(r, float), (len(P),)), c)); return s
    def yarn(s, strands, col, mat='coral'):
        """strands=[(n,4)…]、col=(n,3)の列 か 1色(L,C,h)"""
        s.t.setdefault(mat, []).append((strands, [np.broadcast_to(lch(*col), (len(q), 3)) for q in strands] if np.ndim(col) == 1 else col)); return s
    def join(s, k, M=None):
        """他の部品を変換して取り込む（倍率は一様を仮定して玉の半径へ掛ける）"""
        z = 1. if M is None else float(np.cbrt(abs(np.linalg.det(np.asarray(M, float).reshape(3, 4)[:, :3])))); f = (lambda P: P) if M is None else (lambda P: xf(P, M))
        if k.g.n: s.g.join(k.g, M)
        for m, L in k.b.items(): s.b.setdefault(m, []).extend((f(P), r * z, c) for P, r, c in L)
        for m, L in k.t.items(): s.t.setdefault(m, []).extend(([np.c_[f(q[:, :3]), q[:, 3] * z] for q in S], C) for S, C in L)
        return s
    def save(s, name, deg=38, smooth=False):
        out = [s.g.save('s2_' + name, deg, smooth)] if s.g.n else []
        for m, L in s.b.items(): n = f's2_{name}_{m}'; spheres(n, np.concatenate([a for a, _, _ in L]), np.concatenate([b for _, b, _ in L]), np.concatenate([c for _, _, c in L])); out.append(dict(file=n, mat=m))
        for m, L in s.t.items(): n = f's2_{name}_y{m}'; curves(n, [q for S, _ in L for q in S], C=np.concatenate([np.asarray(c) for _, C in L for c in C])); out.append(dict(file=n, mat=m))
        return out
def turned(f, ys, n=128, twist=0.0):
    """回転体の一般形：半径 f(角度T, 高さY)。ys=高さの列"""
    T, Y = np.meshgrid(np.arange(n) * 2 * np.pi / n, np.asarray(ys, float), indexing='ij'); r = f(T, Y); a = T + twist * Y
    return np.stack([np.sin(a) * r, Y, np.cos(a) * r], -1).reshape(-1, 3), tri_grid(n, len(ys), True)[:, ::-1]
def quad(T, p=9): """丸角の正方形（半幅1）の動径""" ; return (np.abs(np.cos(T)) ** p + np.abs(np.sin(T)) ** p) ** (-1 / p)
def octa(T, p=26): """丸角の八角形（内接半径1）の動径"""; return sum(np.maximum(np.cos(T - k * np.pi / 4), 0) ** p for k in range(8)) ** (-1 / p)
def ngon(prof, shape=quad, n=128, caps=True, rnd=0.0):
    """断面の輪郭 prof=[(半幅,高さ)…] を角柱の平面形で回す（隅で留めの合う刳形）。天端と底は塞ぐ"""
    p = np.asarray(prof, float); p = np.concatenate([[[0, p[0, 1]]], p, [[0, p[-1, 1]]]]) if caps else p; T = np.arange(n) * 2 * np.pi / n; k = shape(T) if shape else 1 + 0 * T; r = k[:, None] * p[None, :, 0]
    return np.stack([np.sin(T)[:, None] * r, np.broadcast_to(p[:, 1], r.shape), np.cos(T)[:, None] * r], -1).reshape(-1, 3), tri_grid(n, len(p), True)[:, ::-1]
def arc(c, r, a0, a1, n=6): a = np.radians(np.linspace(a0, a1, n)); return np.stack([c[0] + r * np.cos(a), c[1] + r * np.sin(a)], 1)
def mold(*it):
    """刳形の輪郭：点と弧を継いで (m,2) に"""
    return np.concatenate([np.atleast_2d(np.asarray(q, float)) for q in it])
def torus_ring(R, r, y, n=72, m=12): a = np.arange(n) * 2 * np.pi / n; return tube(np.stack([np.sin(a) * R, 0 * a + y, np.cos(a) * R], 1), r, m, closed=True)
def ring(R, y, n, a0=0.0): a = a0 + np.arange(n) * 2 * np.pi / n; return np.stack([np.sin(a) * R, 0 * a + y, np.cos(a) * R], 1)
def thick(G, th):
    """格子面 G(nu,nv,3) に厚み th を与えて縁を閉じる"""
    nu, nv = G.shape[:2]; N = norm(np.cross(np.gradient(G, axis=0), np.gradient(G, axis=1))); t = np.asarray(th, float); t = t if t.ndim == 0 else t[..., None]; Q = np.concatenate([(G + N * t / 2).reshape(-1, 3), (G - N * t / 2).reshape(-1, 3)]); n = nu * nv; I = tri_grid(nu, nv); q = np.arange(n).reshape(nu, nv); b = np.concatenate([q[0, :], q[1:, -1], q[-1, ::-1][1:], q[::-1, 0][1:]]); return Q, np.concatenate([I, I[:, ::-1] + n, np.stack([b[:-1], b[1:] + n, b[1:]], 1), np.stack([b[:-1], b[:-1] + n, b[1:] + n], 1)])
def leaf(w=.13, h=.36, curl=.13, ribs=7, r0=.31, bell=.05, nu=29, nv=20, th=.012):
    """柱頭の貝の葉：柱身に沿って立ち、先で外へ巻く帆立の扇。中心は +z"""
    U, V = np.meshgrid(np.linspace(-1, 1, nu), np.linspace(0, 1, nv), indexing='ij'); fl = np.abs(np.cos(U * ribs * np.pi / 2)) ** .8; wid = w * (.55 + .45 * np.sin(np.pi * np.clip(V * .62 + .12, 0, 1))) * np.sqrt(np.clip(1 - np.maximum(V - .72, 0) ** 2 / .30 ** 2 * .82, .03, 1)); y = h * (V - .30 * V ** 5) * (1 - .10 * U ** 2 * V) + .012 * fl * V ** 5; rad = r0 + bell * V ** 1.5 + curl * V ** 4 + .022 * (fl - .4) * V ** .5 + .030 * (1 - U ** 2); a = U * wid / r0
    G = np.stack([np.sin(a) * rad, y, np.cos(a) * rad], -1); P, I = thick(G, th); return P, I, np.tile(1 - fl.ravel(), 2), np.tile(V.ravel(), 2)
def inside(poly, X):
    """点 X(n,2) が多角形の内か"""
    x, y = X[:, 0], X[:, 1]; p = np.asarray(poly, float); a, b = p, np.roll(p, -1, 0); r = np.zeros(len(X), bool)
    for (x0, y0), (x1, y1) in zip(a, b):
        if y0 != y1: r ^= ((y0 > y) != (y1 > y)) & (x < (x1 - x0) * (y - y0) / (y1 - y0) + x0)
    return r
def clip(L, poly, step=.02):
    """平面の線(点列(n,2),半径) を多角形の内側だけに切る"""
    out = []
    for q, r in L:
        q = np.asarray(q, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; n = max(3, int(d[-1] / step)); t = np.linspace(0, d[-1], n); X = np.stack([np.interp(t, d, q[:, k]) for k in (0, 1)], 1); R = np.interp(t, d, np.broadcast_to(r, (len(q),))); k = inside(poly, X); e = np.flatnonzero(np.diff(np.r_[0, k.astype(int), 0]))
        out += [(X[a:b], R[a:b]) for a, b in zip(e[::2], e[1::2]) if b - a > 2]
    return out
def lace(L, h=.016, th=1.0, k=.5):
    """平面の線の束 → 滑らかに融け合う石の透かし（xy 平面、厚みは半径×th）"""
    from sculpt import Clay, bake, polygonize
    c = Clay(); lo, hi = np.full(3, 1e9), np.full(3, -1e9); m = np.concatenate([np.asarray(r).ravel() for _, r in L]).max()
    for q, r in L: P = np.c_[q, 0 * q[:, 0]]; r = np.maximum(np.broadcast_to(r, (len(P),)), h * 1.05); s = max(2, len(P)); c.loft(P, r, side=(0, 0, 1), fs=th, k=max(float(r.mean()) * k, h)); lo = np.minimum(lo, P.min(0)); hi = np.maximum(hi, P.max(0))
    return polygonize(bake(c, lo - m * max(th, 1) * 1.3 - 3 * h, hi + m * max(th, 1) * 1.3 + 3 * h, h))
def thin(q, n): """線を n 点へ間引く"""; i = np.unique(np.linspace(0, len(q[0]) - 1, n).astype(int)); return (np.asarray(q[0])[i], np.broadcast_to(q[1], (len(q[0]),))[i])
def fan2d(poly, roots, seed=1, n=420, step=.035, di=.6, dk=.075, r0=.0105, p=2.5, rmax=.045, bias=(0, 0, 0)):
    """扇珊瑚の枝ぶり：多角形の中の養分点へ roots から育てた平面の枝"""
    rg = np.random.default_rng(seed); q = np.asarray(poly); lo, hi = q.min(0), q.max(0); X = lo + rg.random((n * 6, 2)) * (hi - lo); X = X[inside(poly, X)][:n]; Y, par = colonize(np.c_[X, 0 * X[:, 0]], np.c_[np.asarray(roots, float), np.zeros(len(roots))], di=di, dk=dk, step=step, seed=seed, bias=bias); Y[:, 2] = 0; R = pipes(Y, par, r0, p, rmax)
    out = []
    for P, r, _ in chains(Y, par, R):
        if len(P) < 3: continue
        out.append(thin((spline(np.c_[P[:, :2], 0 * r], len(P))[:, :2], r), max(3, len(P) // 2 + 1)))
    return out
def seg_col(P, base, deep, y0, y1, seed=0): """下ほど deep に寄る（潮だまりの色）""" ; return paint(P, base, deep, ss(y1, y0, P[:, 1]) * .55, seed=seed)
GOLD = (.88, .05, 80)

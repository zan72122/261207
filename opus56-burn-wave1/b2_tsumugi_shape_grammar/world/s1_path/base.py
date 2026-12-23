"""S1 の土台：参道の枠（u=姫の足元から奥へ測った道のり、x=右）と、石を一枚ずつ彫る stone()。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.layout import *
from world.palette import *
from scipy.spatial import Delaunay, cKDTree
from scipy.ndimage import gaussian_filter1d
_P = PATH.copy(); _u = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(_P, axis=0), axis=1))]); _k = np.argmin(np.hypot(_P[:, 0], _P[:, 2])); _u = _u - (_u[_k] + _P[_k, 2])
_y = _P[:, 1].copy(); _w = ss(5.0, 2.2, np.abs(_u)); _P[:, 1] = _y * (1 - _w) + (float(ground(0, 0)) + .35) * _w          # 姫のまわりは厳密に水平
from scipy.interpolate import CubicSpline
_cs = CubicSpline(_u, _P); U0, U1 = float(_u[0]), float(_u[-1]); HW = PATH_W / 2
def u_at_z(z): return float(np.interp(-z, -_P[:, 2], _u))
def frame(u):
    """道のり u → (位置, 右, 上, 手前向き) 各 (n,3)"""
    u = np.atleast_1d(np.asarray(u, float)); P = _cs(u); T = norm(_cs(u, 1)); R = norm(np.cross(T, [0, 1., 0])); return P, R, np.cross(R, T), -T
def at(u, x=0.0, y=0.0):
    """(道のり, 右へ, 上へ) → 世界。配列可"""
    u, x, y = np.broadcast_arrays(np.asarray(u, float), np.asarray(x, float), np.asarray(y, float)); P, R, U, _ = frame(u.ravel()); return (P + R * x.ravel()[:, None] + U * y.ravel()[:, None]).reshape(u.shape + (3,))
def Ms(u, x=0.0, y=0.0, yaw=0.0, s=1.0, level=False):
    """参道の枠に沿う 3x4 変換 (n,3,4)。+z=手前、+x=右。level=True で鉛直に立てる"""
    u = np.atleast_1d(np.asarray(u, float)); n = len(u); P, R, U, B = frame(u); p = P + R * np.broadcast_to(x, (n,))[:, None]
    if level: B = norm(B * [1, 0, 1]); U = np.broadcast_to([0, 1., 0], (n, 3)); R = np.cross(U, B)
    p = p + U * np.broadcast_to(y, (n,))[:, None]; a = np.radians(np.broadcast_to(yaw, (n,)))[:, None]; X = R * np.cos(a) - B * np.sin(a); Z = B * np.cos(a) + R * np.sin(a); s = np.broadcast_to(np.asarray(s, float).reshape(-1, 1) if np.ndim(s) == 1 else s, (n, 3)); return np.concatenate([np.stack([X * s[:, :1], U * s[:, 1:2], Z * s[:, 2:]], -1), p[:, :, None]], -1)
def to_ux(p):
    """世界 → (道のり, 右への距離)"""
    p = np.asarray(p, float).reshape(-1, 3); g = np.arange(U0, U1, .05); G = _cs(g); _, i = cKDTree(G[:, [0, 2]]).query(p[:, [0, 2]]); _, R, _, _ = frame(g[i]); return g[i], ((p - G[i]) * R).sum(1)
def tilt(M, rg, deg):
    """わずかな傾きのゆれ"""
    n = len(M); a = np.radians(rg.normal(0, deg, (n, 2))); L = np.tile(np.eye(3), (n, 1, 1)); L[:, 1, 0] = a[:, 0]; L[:, 0, 1] = -a[:, 0]; L[:, 1, 2] = -a[:, 1]; L[:, 2, 1] = a[:, 1]; return mul(M, np.concatenate([L, np.zeros((n, 3, 1))], -1))
EYE, HEADY = np.array([-2.6, 2.0, 9.2]), 1.70
def ratio(p): """全景の目から見た横の比 (x+2.6)/(9.2-z)。姫の頭は約 .283"""; p = np.asarray(p, float); return (p[..., 0] - EYE[0]) / np.maximum(EYE[2] - p[..., 2], 1e-3)
def crowns(p, top):
    """姫の頭の後ろに立って見えるか：比が .20〜.36 で、頂 top(y) が目と頭頂を結ぶ線より上へ出る物は True（置かない規則）"""
    p = np.asarray(p, float); r = ratio(p); d = EYE[2] - p[..., 2]; return (d > 9.2) & (r > .20) & (r < .36) & (np.asarray(top) > EYE[1] + (HEADY - EYE[1]) * d / 9.2)
# ---------- 平面図形の内側距離（正=内側、m） ----------
def s_circ(c, r, out=False): return (lambda X: (np.linalg.norm(X - np.asarray(c, float), axis=1) - r) * (1 if out else -1))
def s_half(p, n): n = np.asarray(n, float) / np.linalg.norm(n); return lambda X: (np.asarray(p, float) - X) @ n          # n の側が外
def s_and(*f): return lambda X: np.min([g(X) for g in f], 0)
def s_box(x0, x1, z0, z1): return lambda X: np.min([X[:, 0] - x0, x1 - X[:, 0], X[:, 1] - z0, z1 - X[:, 1]], 0)
def s_round(f, k):
    """角を丸める（内側へ k 縮めた形の外側距離で測り直す近似）"""
    return f
def _thin(X, r):
    if len(X) < 2: return X
    k = cKDTree(X); keep = np.ones(len(X), bool)
    for i, j in sorted(map(tuple, k.query_pairs(r))): keep[j] &= not keep[i]
    return X[keep]
def stone(sd, box_, H=.05, b=.006, res=.006, gap=.004, edge_=.003, relief=None, chip=1.0, sand=.5, seed=0, base=(.93, .010, 70), crown=.0008, wear=.0, core=None):
    """一枚の石を彫る：丸みのある縁・欠け・浮彫り・溜まった砂。sd=内側距離、box_=(x0,x1,z0,z1)。上面が y=0。戻り値 (P,I),色,aux"""
    rg = np.random.default_rng(seed); x0, x1, z0, z1 = box_; f = lambda X: sd(X) - gap; e = 1e-4
    def proj(X, t, it=6):
        for _ in range(it): d = f(X) - t; g = np.stack([f(X + [e, 0]) - f(X - [e, 0]), f(X + [0, e]) - f(X - [0, e])], 1) / (2 * e); l = (g * g).sum(1); X = X - (d / np.maximum(l, .2))[:, None] * g
        return X[np.abs(f(X) - t) < 3e-4]
    nx, nz = int((x1 - x0) / edge_) + 2, int((z1 - z0) / edge_) + 2; G = np.stack(np.meshgrid(np.linspace(x0, x1, nx), np.linspace(z0, z1, nz), indexing='ij'), -1).reshape(-1, 2); G = G + rg.uniform(-.15, .15, G.shape) * edge_; dG = f(G); rings = []; ts = [0, .10 * b, .32 * b, .65 * b, b, 1.7 * b] if edge_ < .006 else ([0, .3 * b, b] if edge_ < .02 else [0, b])
    for t in ts: rings.append(_thin(proj(G[np.abs(dG - t) < edge_ * .8], t), edge_ * .72))
    ny, nw = int((x1 - x0) / res) + 2, int((z1 - z0) / res) + 2; Q = np.stack(np.meshgrid(np.linspace(x0, x1, ny), np.linspace(z0, z1, nw), indexing='ij'), -1); Q[1::2, :, 1] += .5 * (z1 - z0) / (nw - 1); Q = Q.reshape(-1, 2); Q = Q + rg.uniform(-.12, .12, Q.shape) * res; Q = Q[f(Q) > ts[-1] + .55 * min(res, 3 * edge_)]; n0 = len(rings[0]); X = np.concatenate(rings + [Q]); T = Delaunay(X).simplices; c = X[T].mean(1); a = X[T[:, 1]] - X[T[:, 0]]; q = X[T[:, 2]] - X[T[:, 0]]; ar = a[:, 0] * q[:, 1] - a[:, 1] * q[:, 0]
    k = (f(c) > 1e-5) & (np.abs(ar) > 1e-10); T = np.where(ar[:, None] > 0, T[:, ::-1], T)[k]; d = np.maximum(f(X), 0); P3 = np.c_[X[:, 0], 0 * d, X[:, 1]] + [seed * 3.7, 0, 0]
    y = -b * (1 - np.sqrt(np.maximum(1 - (1 - np.minimum(d / b, 1)) ** 2, 0))) + crown * ss(0, .06, d) - crown; v = np.zeros(len(X))
    if relief is not None: r = relief(X); v = r * ss(b * .8, b * 3.2, d); y = y + v
    if chip: q = ss(.215, .245, fbm(P3, 21, 3, seed + 5)) * min(chip, 1.4); y = y - q * np.maximum(.0085 - .55 * d, 0) * (1 + .7 * fbm(P3, 130, 3, seed + 9)); q2 = ss(.37, .40, fbm(P3, 60, 3, seed + 6)) * chip; y = y - q2 * .0011
    if wear: y = y - wear * ss(.02, .10, d) * (.6 + .8 * fbm(P3, 7, 2, seed + 3))
    y = y + .00022 * fbm(P3, 110, 3, seed + 2) + .0006 * fbm(P3, 8, 2, seed + 4)
    # 底面の縁を下ろす：外周は n0 個。隣は T の境界辺から拾う
    E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); key = E[:, 0].astype(np.int64) * len(X) + E[:, 1]; rk = E[:, 1].astype(np.int64) * len(X) + E[:, 0]; B = E[~np.isin(key, rk)]; m = len(X); P = np.c_[X[:, 0], y, X[:, 1]]; L = P.copy(); L[:, 1] = -H; V = np.concatenate([P, L]); W = np.concatenate([np.stack([B[:, 1], B[:, 0], B[:, 0] + m], 1), np.stack([B[:, 1], B[:, 0] + m, B[:, 1] + m], 1)])
    I = np.concatenate([T, W]); use = np.unique(I); mp = np.full(2 * m, -1); mp[use] = np.arange(len(use)); V = V[use]; I = mp[I]
    vv = np.r_[v, 0 * v]; dd = np.r_[d, 0 * d]; Lc, Cc, hc = base; n1 = fbm(np.r_[P3, P3], 9, 3, seed + 21); n2 = fbm(np.r_[P3, P3], 34, 3, seed + 22); s = np.clip(sand * (ss(.05, .35, n2 + .5 * n1 + .10 - vv * 90) * .8 + .9 * (1 - ss(.0, .010, dd))), 0, 1)
    if core is not None: base_c = core(np.r_[X, X]); 
    C = lch(np.clip(Lc + .030 * n1 + 7 * np.minimum(vv, 0.002) - .05 * (1 - ss(0, .012, dd)), .3, .96), Cc + .010 * np.abs(n2), hc + 26 * n1)
    if core is not None: C = C * base_c
    Cs = lch(.80 + .03 * n2, .040, 58); C = C * (1 - s[:, None] * .75) + Cs * s[:, None] * .75; A = np.zeros((2 * m, 4)); A[:, 0] = .32 * s + .05 * n1; A[:, 2] = np.clip(s * 1.1, 0, .95); A[:, 3] = .22 * n1; return (V, I), C[use], A[use]
def tri_n(x): return len(x[0][1])
def Mcat(*a): return np.concatenate([np.asarray(q).reshape(-1, 3, 4) for q in a])
def dev(modules, name):
    """一部の部品群だけを cache/s1_<name>.json に書く（下見用）"""
    b = Bag(name)
    for m in modules: m.go(b)
    return b.write()

"""幾何を組む道具。座標はゲームと同じ：X=東, Y=上, Z=南（手前）。単位はメートル。

面は Patch（位置・法線・UV・光の受け方）として Scene に集める。
光の受け方は 2 通り：
  'lm' … ライトマップ。格子 1 枚が 1 枚の図版（チャート）になる。大きな面用
  'vl' … 頂点ごとに焼く。細かい造形用
"""
import json, struct, zlib
import numpy as np

TAU = np.pi * 2
rng = np.random.default_rng(20261230)


def v(*a): return np.array(a, float)
def lerp(a, b, t): return a + (b - a) * t
def smooth(a, b, x):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def polar(a, r, y=0.0):
    """a=0 が南(+z)、a=90° が東(+x)"""
    a, r, y = np.broadcast_arrays(np.asarray(a, float), np.asarray(r, float), np.asarray(y, float))
    return np.stack([np.sin(a) * r, y, np.cos(a) * r], -1)
def norm(a): return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)
def rot_y(p, a):
    c, s = np.cos(a), np.sin(a); p = np.asarray(p, float)
    return np.stack([p[..., 0] * c + p[..., 2] * s, p[..., 1], -p[..., 0] * s + p[..., 2] * c], -1)
def rot_axis(p, ax, a):
    ax = norm(np.asarray(ax, float)); p = np.asarray(p, float)
    return p * np.cos(a) + np.cross(ax, p) * np.sin(a) + ax * (p @ ax)[..., None] * (1 - np.cos(a))


# ---- 値ノイズ（形のゆらぎ用） ------------------------------------------------------------------
def _h(ix, iy, iz, s):
    n = (ix * 374761393 + iy * 668265263 + iz * 2147483647 + s * 1274126177) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffffff) / 0xffffff * 2 - 1
def noise3(p, s=0):
    p = np.asarray(p, float); i = np.floor(p).astype(np.int64); f = p - i; f = f * f * f * (f * (f * 6 - 15) + 10)
    r = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (f[..., 0] if dx else 1 - f[..., 0]) * (f[..., 1] if dy else 1 - f[..., 1]) * (f[..., 2] if dz else 1 - f[..., 2])
                r = r + w * _h(i[..., 0] + dx, i[..., 1] + dy, i[..., 2] + dz, s)
    return r
def fbm3(p, octv=4, s=0, gain=0.5):
    p = np.asarray(p, float); a, r, t = 1.0, 0, 0
    for o in range(octv):
        r = r + a * noise3(p * 2 ** o + o * 17.3, s + o); t += a; a *= gain
    return r / t


class Patch:
    __slots__ = ('pos', 'nrm', 'uv', 'tri', 'luv', 'size', 'mat', 'group', 'col', 'anchor', 'light')
    def __init__(s, pos, nrm, uv, tri, luv=None, size=None):
        s.pos = np.asarray(pos, np.float32).reshape(-1, 3); s.nrm = np.asarray(nrm, np.float32).reshape(-1, 3)
        s.uv = np.asarray(uv, np.float32).reshape(-1, 2); s.tri = np.asarray(tri, np.int32).reshape(-1, 3)
        s.luv = None if luv is None else np.asarray(luv, np.float32).reshape(-1, 2); s.size = size
        s.mat = None; s.group = None; s.anchor = None; s.light = 'vl'
        s.col = np.ones((len(s.pos), 3), np.float32)
    def map(s, f):
        """位置を写し、法線を作り直す（滑らかな面用）"""
        s.pos = np.asarray(f(s.pos), np.float32); s.nrm = tri_normals(s.pos, s.tri); return s
    def move(s, *d): s.pos = s.pos + np.array(d if len(d) == 3 else d[0], np.float32); return s
    def turn(s, a): s.pos = rot_y(s.pos, a).astype(np.float32); s.nrm = rot_y(s.nrm, a).astype(np.float32); return s
    def tilt(s, ax, a): s.pos = rot_axis(s.pos, ax, a).astype(np.float32); s.nrm = rot_axis(s.nrm, ax, a).astype(np.float32); return s
    def scale(s, k): s.pos = s.pos * np.float32(k); return s
    def tint(s, c): s.col = s.col * np.broadcast_to(np.asarray(c, np.float32), s.col.shape); return s
    def copy(s):
        p = Patch(s.pos.copy(), s.nrm.copy(), s.uv.copy(), s.tri, s.luv, s.size); p.mat, p.group, p.anchor, p.light, p.col = s.mat, s.group, s.anchor, s.light, s.col.copy(); return p


def tri_normals(P, T, weld=True):
    P = np.asarray(P, float); a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]
    fn = np.cross(b - a, c - a); N = np.zeros_like(P)
    if weld:
        _, inv = np.unique(np.round(P, 4), axis=0, return_inverse=True); inv = inv.ravel()
        M = np.zeros((inv.max() + 1, 3))
        for k in range(3): np.add.at(M, inv[T[:, k]], fn)
        N = M[inv]
    else:
        for k in range(3): np.add.at(N, T[:, k], fn)
    return norm(N).astype(np.float32)


def grid(P, uv, size=None, flip=False, flat=False):
    """P: (nu, nv, 3)。表は cross(dP/du, dP/dv) の側"""
    P = np.asarray(P, float); nu, nv = P.shape[:2]
    i = np.arange((nu - 1) * nv).reshape(nu - 1, nv)[:, :-1].ravel()
    a, b, c, d = i, i + nv, i + nv + 1, i + 1
    T = np.concatenate([np.stack([a, b, c], 1), np.stack([a, c, d], 1)])
    if flip: T = T[:, ::-1]
    # つぶれた三角形を捨てる
    Q = P.reshape(-1, 3); ar = np.linalg.norm(np.cross(Q[T[:, 1]] - Q[T[:, 0]], Q[T[:, 2]] - Q[T[:, 0]]), axis=1)
    T = T[ar > 1e-9]
    N = tri_normals(Q, T)
    if size is None:
        du = np.linalg.norm(np.diff(P, axis=0), axis=-1).sum(0).max(); dv = np.linalg.norm(np.diff(P, axis=1), axis=-1).sum(1).max()
        size = (float(du), float(dv))
    # 図版の座標は実寸に沿わせる（伸びを減らす）
    lu = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=-1).mean(1))]); lv = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=1), axis=-1).mean(0))])
    lu /= max(lu[-1], 1e-9); lv /= max(lv[-1], 1e-9)
    L = np.stack(np.meshgrid(lu, lv, indexing='ij'), -1)
    return Patch(Q, N, np.asarray(uv, float).reshape(-1, 2), T, L, size)


def lathe(prof, n=48, a0=0.0, a1=TAU, uv=None, su=None, flip=False):
    """prof: [(r, y), ...] を下から上へ。表は外向き。uv=(u の繰り返し/一周ぶん, v の値の列 または倍率)"""
    prof = np.asarray(prof, float); A = np.linspace(a0, a1, n + 1)
    P = polar(A[:, None], prof[None, :, 0], prof[None, :, 1])
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(prof, axis=0), axis=1))])
    if uv is None: uv = (None, 1.0)
    ur, vr = uv
    if ur is None: ur = abs(a1 - a0) * max(prof[:, 0].max(), 0.05)
    V = np.asarray(vr, float) if np.ndim(vr) else s * vr
    UV = np.stack(np.broadcast_arrays((np.linspace(0, 1, n + 1) * ur)[:, None], V[None, :]), -1)
    return grid(P, UV, flip=flip)


def lathe_hard(prof, hard, **k):
    """hard の番号で角を立てる"""
    cuts = [0] + sorted(hard) + [len(prof) - 1]
    return [lathe(prof[a:b + 1], **k) for a, b in zip(cuts[:-1], cuts[1:]) if b > a]


def orient(g, ref):
    """ref（中身の点）から外へ向くように、必要なら裏返す"""
    d = g.pos - np.broadcast_to(np.asarray(ref, np.float32), (len(g.pos), 3)) if np.ndim(ref) < 2 else g.pos - np.asarray(ref, np.float32).reshape(-1, 3)
    if np.einsum('ij,ij->i', norm(d), g.nrm).mean() < 0: g.tri = g.tri[:, ::-1].copy(); g.nrm = -g.nrm
    return g


def frames(path, up=(0, 1, 0), closed=False):
    path = np.asarray(path, float)
    if closed: t = np.roll(path, -1, 0) - np.roll(path, 1, 0)
    else: t = np.gradient(path, axis=0)
    t = norm(t); up = np.broadcast_to(np.asarray(up, float), t.shape)
    s = norm(np.cross(t, up)); u = np.cross(s, t)
    return t, s, u


def sweep(prof, path, up=(0, 1, 0), closed=False, uv=None, flip=False, scale=None):
    """断面 prof[(横, 上)] を道 path に沿って押し出す。uv=(u の倍率/m, v の列 または倍率/m)"""
    path = np.asarray(path, float); prof = np.asarray(prof, float)
    if closed: path = np.concatenate([path, path[:1]])
    _, s, u = frames(path, up)
    if closed: s[0] = s[-1] = norm(s[0] + s[-1]); u[0] = u[-1] = norm(u[0] + u[-1])
    k = np.ones(len(path)) if scale is None else np.asarray(scale, float)
    P = path[:, None] + (s[:, None] * prof[None, :, :1] + u[:, None] * prof[None, :, 1:2]) * k[:, None, None]
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))])
    c = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(prof, axis=0), axis=1))])
    ur, vr = uv or (1.0, 1.0)
    V = np.asarray(vr, float) if np.ndim(vr) else c * vr
    g = grid(P, np.stack(np.broadcast_arrays(L[:, None] * ur, V[None, :]), -1), flip=flip); c = path[:, None] + (s[:, None] * prof[:, :1].mean() + u[:, None] * prof[:, 1:2].mean()) * k[:, None, None]
    return orient(g, np.broadcast_to(c, P.shape))


def tube(path, r, n=8, uv=(1.0, 1.0), up=(0, 1, 0), cap=True):
    """太さの変わる管。ねじれを抑えた枠を使う"""
    path = np.asarray(path, float); r = np.broadcast_to(np.asarray(r, float), (len(path),))
    t = norm(np.gradient(path, axis=0)); u0 = np.asarray(up, float)
    if abs(t[0] @ u0) > 0.95: u0 = np.array([1.0, 0, 0])
    s = norm(np.cross(t[0], u0)); S = [s]
    for i in range(1, len(path)):
        s = S[-1] - t[i] * (S[-1] @ t[i]); S.append(s / max(np.linalg.norm(s), 1e-9))
    S = np.array(S); U = np.cross(S, t); a = np.linspace(0, TAU, n + 1)
    P = path[:, None] + (S[:, None] * np.cos(a)[None, :, None] + U[:, None] * np.sin(a)[None, :, None]) * r[:, None, None]
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))])
    g = grid(P, np.stack(np.broadcast_arrays(a[None] / TAU * uv[0], L[:, None] * uv[1]), -1), flip=True)
    return orient(g, np.broadcast_to(path[:, None], P.shape))


def rbox(sx, sy, sz, b=0.008, uv='wood', seg=(1, 1, 1), tile=1.6):
    """角を落とした箱。中心が原点。木目は長い辺に沿う。seg で長い面を割る（頂点光のため）"""
    h = np.array([sx, sy, sz], float) / 2; b = min(b, h.min() * 0.45)
    out = []
    long = int(np.argmax(h)); off = rng.random(2) * 3
    for ax in range(3):
        o1, o2 = [(1, 2), (2, 0), (0, 1)][ax]
        for sg in (-1, 1):
            n1, n2 = seg[o1], seg[o2]
            a = np.linspace(-h[o1] + b, h[o1] - b, n1 + 1); c = np.linspace(-h[o2] + b, h[o2] - b, n2 + 1)
            A, C = np.meshgrid(a, c, indexing='ij'); P = np.zeros(A.shape + (3,)); P[..., ax] = sg * h[ax]; P[..., o1] = A; P[..., o2] = C
            if o1 == long or (long == ax and h[o1] >= h[o2]): UV = np.stack([A, C], -1)
            else: UV = np.stack([C, A], -1)
            g = grid(P, UV / tile + off, flip=sg < 0); nn = np.zeros(3); nn[ax] = sg; g.nrm[:] = nn; out.append(g)
    # 辺
    for ax in range(3):
        o1, o2 = [(1, 2), (2, 0), (0, 1)][ax]
        for s1 in (-1, 1):
            for s2 in (-1, 1):
                a = np.linspace(-h[ax] + b, h[ax] - b, seg[ax] + 1)
                P = np.zeros((len(a), 2, 3)); N = np.zeros_like(P)
                P[..., ax] = a[:, None]
                P[:, 0, o1] = s1 * h[o1]; P[:, 0, o2] = s2 * (h[o2] - b); N[:, 0, o1] = s1
                P[:, 1, o1] = s1 * (h[o1] - b); P[:, 1, o2] = s2 * h[o2]; N[:, 1, o2] = s2
                UV = np.stack(np.broadcast_arrays(a[:, None], np.array([0, b])[None]), -1)
                g = grid(P, UV / tile + off, flip=s1 * s2 < 0); g.nrm = N.reshape(-1, 3).astype(np.float32); out.append(g)
    # 隅
    P, N, T = [], [], []
    for s in np.array(np.meshgrid([-1, 1], [-1, 1], [-1, 1])).T.reshape(-1, 3):
        k = len(P)
        for ax in range(3):
            q = s * (h - b); q = q.astype(float); q[ax] = s[ax] * h[ax]; P.append(q); nn = np.zeros(3); nn[ax] = s[ax]; N.append(nn)
        T.append([k, k + 1, k + 2] if s.prod() > 0 else [k, k + 2, k + 1])
    out.append(Patch(np.array(P), np.array(N), np.zeros((len(P), 2)), np.array(T)))
    return join(out)


def join(ps):
    ps = list(ps); T, k = [], 0
    for p in ps: T.append(p.tri + k); k += len(p.pos)
    q = Patch(np.concatenate([p.pos for p in ps]), np.concatenate([p.nrm for p in ps]), np.concatenate([p.uv for p in ps]), np.concatenate(T))
    q.col = np.concatenate([p.col for p in ps]); return q


def ball(r=1.0, n=24, m=14, squash=1.0):
    t = np.linspace(-np.pi / 2, np.pi / 2, m + 1)
    return lathe(np.stack([np.maximum(np.cos(t), 0) * r, np.sin(t) * r * squash], 1), n=n)


def icosphere(sub=3):
    f = (1 + 5 ** .5) / 2
    V = [(-1, f, 0), (1, f, 0), (-1, -f, 0), (1, -f, 0), (0, -1, f), (0, 1, f), (0, -1, -f), (0, 1, -f), (f, 0, -1), (f, 0, 1), (-f, 0, -1), (-f, 0, 1)]
    F = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
    V = norm(np.array(V, float)); F = np.array(F)
    for _ in range(sub):
        E = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); u, inv = np.unique(E, axis=0, return_inverse=True); inv = inv.ravel()
        M = norm(V[u[:, 0]] + V[u[:, 1]]) if True else None; k = len(V); V = np.concatenate([V, M]); n = len(F); a, b, c = inv[:n] + k, inv[n:2 * n] + k, inv[2 * n:] + k
        F = np.concatenate([np.stack([F[:, 0], a, c], 1), np.stack([F[:, 1], b, a], 1), np.stack([F[:, 2], c, b], 1), np.stack([a, b, c], 1)])
    return V, F


def rock(size, seed, sub=3, rough=0.30, facet=0.88, tile=1.5):
    """岩：球を平面で割り、割れ口の角だけ欠けさせ、細かく荒らす。模様は面の向きごとに三方向から貼る"""
    V, F = icosphere(sub); r = np.random.default_rng(seed); D = V.copy(); R = np.ones(len(V)) * 1.02; ns = [norm(r.normal(size=3) * np.array([1, .8, 1])) for _ in range(9)] + [np.array([0, 1., 0]) + r.normal(size=3) * .16]
    for n in ns:
        n = norm(n); d = r.uniform(0.60, 0.88); k = D @ n; q = np.where(k > 1e-3, d / np.maximum(k, 1e-3), 9); w = np.clip((R - q) / .05 * .5 + .5, 0, 1); R = np.minimum(R, q) - .0125 * 4 * w * (1 - w)
    R = lerp(1.0, R, facet); P = D * R[:, None]; P = P * (1 + rough * (.30 * fbm3(P * 1.6 + seed * 3.1, 3, seed) + .16 * fbm3(P * np.array([4.5, 8, 4.5]) + seed, 3, seed + 1))[:, None]); P = P * np.asarray(size, float); N = tri_normals(P, F)
    fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); ax = np.argmax(np.abs(fn), 1); key = F * 3 + ax[:, None]; u, inv = np.unique(key.ravel(), return_inverse=True); vi, va = u // 3, u % 3; Q = P[vi]; o = r.uniform(0, 1, 2)
    uv = np.where((va == 0)[:, None], Q[:, [2, 1]], np.where((va == 1)[:, None], Q[:, [0, 2]], Q[:, [0, 1]])) / tile + o; return Patch(Q, N[vi], uv, inv.reshape(-1, 3))


def boxuv(P, N, tile):
    a = np.argmax(np.abs(N), 1); uv = np.where((a == 0)[:, None], P[:, [2, 1]], np.where((a == 1)[:, None], P[:, [0, 2]], P[:, [0, 1]])); return uv / tile


# ---- 場面 ---------------------------------------------------------------------------------------
class Scene:
    def __init__(s, name): s.name = name; s.patches = []; s.inst = {}; s.nodes = {}; s.lamps = []; s.probes = {}; s.group = 'base'; s.touches = []; s.data = {}
    def node(s, name, pivot, yaw, parts):
        """動く部品。parts は支点を原点・向き 0 とした Patch。焼き込みは置いた姿勢で行う"""
        s.nodes[name] = (np.asarray(pivot, float), float(yaw))
        for p, m in parts: q = p.copy(); q.turn(yaw).move(pivot); s.add(q, m, 'vl', 'node:' + name)
    def touch(s, id, kind, pos, r=None, box=None, cyl=None, yaw=0.0, stand=None, **k):
        """触れるもの。意味は src/semantics.js、置き場はここ"""
        d = dict(id=id, kind=kind, pos=[round(float(c), 3) for c in pos])
        if r is not None: d['r'] = r
        if box is not None: d['box'] = [round(float(c), 3) for c in box]
        if cyl is not None: d['cyl'] = list(cyl)
        if yaw: d['yaw'] = round(float(yaw), 4)
        if stand is not None: d['stand'] = [round(float(c), 3) for c in stand]
        for a, b in k.items(): d[a] = [round(float(c), 4) for c in b] if np.ndim(b) else b
        s.touches.append(d)
    def add(s, p, mat, light='vl', group=None, tint=None, anchor=None, density=1.0):
        for q in (p if isinstance(p, (list, tuple)) else [p]):
            q.mat = mat; q.light = light; q.group = group or s.group
            if tint is not None: q.tint(tint)
            if anchor is not None: q.anchor = np.broadcast_to(np.asarray(anchor, np.float32), q.pos.shape).copy()
            if light == 'lm': q.size = (q.size[0] * density, q.size[1] * density)
            s.patches.append(q)
        return p
    def stats(s):
        t = sum(len(p.tri) for p in s.patches); vv = sum(len(p.pos) for p in s.patches); return f'{s.name}: {len(s.patches)} patches {vv} verts {t} tris'


def pack_charts(patches, W=2048, pad=3):
    """lm の図版を W x W に詰める。戻り値は 1 m あたりの画素数"""
    ch = [p for p in patches if p.light == 'lm']
    if not ch: return 0
    lo, hi = 1.0, 400.0
    def attempt(d, commit=False):
        it = []
        for p in ch:
            w, h = max(3, int(np.ceil(p.size[0] * d))), max(3, int(np.ceil(p.size[1] * d))); it.append((max(w, h), min(w, h), w < h, p))
        if max(i[0] for i in it) + 2 * pad > W: return False
        it.sort(key=lambda i: (-i[1], -i[0])); sky = np.zeros(W, int)
        for w, h, sw, p in it:
            w2, h2 = w + pad, h + pad
            if w2 > W: return False
            c = np.lib.stride_tricks.sliding_window_view(sky, w2).max(1); x = int(np.argmin(c)); y = int(c[x])
            if y + h2 > W: return False
            sky[x:x + w2] = y + h2
            if commit:
                l = p.luv[:, ::-1] if sw else p.luv
                p.luv = ((l * np.array([w - 1, h - 1]) + np.array([x + 0.5 + pad / 2, y + 0.5 + pad / 2])) / W).astype(np.float32)
        return True
    for _ in range(22):
        m = (lo * hi) ** .5
        if attempt(m): lo = m
        else: hi = m
    attempt(lo, True); return lo


class Nav:
    """歩ける所の格子。高さは 0.25 m ごと"""
    def __init__(s, half=48.0, step=.25):
        s.half, s.step = half, step; n = s.n = int(half * 2 / step); c = (np.arange(n) + .5) * step - half; s.X, s.Z = np.meshgrid(c, c, indexing='ij'); s.ok = np.zeros((n, n), np.uint8); s.h = np.zeros((n, n), np.float32); s.blocks = []
        s.tag = 1
    def put(s, m, h): s.ok[m] = s.tag; s.h[m] = h[m] if np.ndim(h) else h
    def disk(s, x, z, r, h): s.put(np.hypot(s.X - x, s.Z - z) < r, h)
    def annulus(s, r0, r1, h): d = np.hypot(s.X, s.Z); s.put((d > r0) & (d < r1), h)
    def sector_rect(s, a, r0, r1, half, h): u = s.X * np.sin(a) + s.Z * np.cos(a); w = s.X * np.cos(a) - s.Z * np.sin(a); s.put((u > r0) & (u < r1) & (np.abs(w) < half), h)
    def func(s, f, hf): s.put(f(s.X, s.Z), hf(s.X, s.Z))
    def block_disk(s, x, z, r): s.blocks.append(np.hypot(s.X - x, s.Z - z) < r + .12)
    def block_rect(s, x, z, hx, hz, a): dx, dz = s.X - x, s.Z - z; u = dx * np.cos(a) - dz * np.sin(a); w = dx * np.sin(a) + dz * np.cos(a); s.blocks.append((np.abs(u) < hx + .12) & (np.abs(w) < hz + .12))
    def finish(s):
        for b in s.blocks: s.ok[b] = 0

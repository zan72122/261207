"""形を組む道具箱。座標はゲームと同じ：X=東, Y=上, Z=南。単位はメートル。

Mesh に面を足していく。頂点ごとに 位置・法線・UV（素材タイル単位）・素材番号・色あい・灯りの組 を持つ。
素材番号は tools/matgen の並び順と同じ（src/engine/mats.js も同じ表を持つ）。
"""
import numpy as np

TAU = np.pi * 2
MATS = 'cobble flags lane meadow tilth limewash rubble ashlar cliff weathered beam deal painted clay straw canvas iron crust pebbles plain glass glow'.split()
SIZE = dict(cobble=2.4, flags=2.4, lane=2.4, meadow=2.4, tilth=2.4, limewash=3.0, rubble=2.4, ashlar=2.4, cliff=3.0, weathered=1.6, beam=1.6, deal=1.6, painted=1.6, clay=1.2, straw=.9, canvas=.32, iron=.6, crust=.3, pebbles=2.4, plain=1., glass=1., glow=1.)
ALB = dict(cobble=.29, flags=.38, lane=.28, meadow=.13, tilth=.18, limewash=.74, rubble=.29, ashlar=.44, cliff=.24, weathered=.15, beam=.06, deal=.30, painted=.6, clay=.28, straw=.36, canvas=.48, iron=.1, crust=.36, pebbles=.24, plain=.7, glass=.05, glow=.5)
rng = np.random.default_rng(7207)


def A(*a): return np.array(a, float)
def lerp(a, b, t): return a + (b - a) * t
def ss(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def unit(a): a = np.asarray(a, float); return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12)
def rotm(ax, a):
    ax = unit(ax); c, s = np.cos(a), np.sin(a); x, y, z = ax
    return np.array([[c + x * x * (1 - c), x * y * (1 - c) - z * s, x * z * (1 - c) + y * s], [y * x * (1 - c) + z * s, c + y * y * (1 - c), y * z * (1 - c) - x * s], [z * x * (1 - c) - y * s, z * y * (1 - c) + x * s, c + z * z * (1 - c)]])
def ry(a): return rotm((0, 1, 0), a)


# ---- 値ノイズ -------------------------------------------------------------------------------------
def _h(ix, iy, iz, s):
    n = (ix * 374761393 + iy * 668265263 + iz * 1440662683 + s * 1274126177) & 0xffffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffffff) / 0xffffff * 2 - 1
def noise(p, s=0):
    p = np.asarray(p, float); i = np.floor(p).astype(np.int64); f = p - i; f = f * f * f * (f * (f * 6 - 15) + 10); r = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1): r = r + _h(i[..., 0] + dx, i[..., 1] + dy, i[..., 2] + dz, s) * (f[..., 0] if dx else 1 - f[..., 0]) * (f[..., 1] if dy else 1 - f[..., 1]) * (f[..., 2] if dz else 1 - f[..., 2])
    return r
def fbm(p, oct=4, s=0, gain=.5):
    p = np.asarray(p, float); r, a, t = 0, 1, 0
    for o in range(oct): r = r + a * noise(p * 2 ** o + o * 17.3, s + o); t += a; a *= gain
    return r / t


class Mesh:
    def __init__(s): s.v = []; s.i = []; s.n = 0; s.M = [np.eye(4)]
    # 置き場所の積み重ね： with m.at((x,y,z), 回転) : …
    def at(s, p=(0, 0, 0), r=None, k=1.0):
        m = np.eye(4); R = np.eye(3) if r is None else (ry(r) if np.isscalar(r) else np.asarray(r)); m[:3, :3] = R * k; m[:3, 3] = p; return _At(s, m)
    def add(s, P, N, UV, I, mat, tint=(1, 1, 1), grp=0):
        P = np.asarray(P, float).reshape(-1, 3); N = np.asarray(N, float).reshape(-1, 3); UV = np.asarray(UV, float).reshape(-1, 2); I = np.asarray(I).reshape(-1, 3); m = s.M[-1]; n = len(P)
        P = P @ m[:3, :3].T + m[:3, 3]; N = unit(N @ np.linalg.inv(m[:3, :3])); t = np.broadcast_to(np.asarray(tint, float), (n, 3)); g = np.broadcast_to(np.asarray(grp, float), (n,))
        if np.linalg.det(m[:3, :3]) < 0: I = I[:, ::-1]
        k = MATS.index(mat) if isinstance(mat, str) else mat; s.v.append(np.concatenate([P, N, UV, np.full((n, 1), k), t, g[:, None]], 1)); s.i.append(I + s.n); s.n += n
    def out(s): return (np.concatenate(s.v), np.concatenate(s.i)) if s.v else (np.zeros((0, 13)), np.zeros((0, 3), int))
    def tris(s): return sum(len(i) for i in s.i)

    # ---- 形 ----
    def box(s, c, size, mat, tint=(1, 1, 1), bev=.012, grain=0, grp=0, r=None, jit=.10, uvo=None):
        """角を落とした箱。grain=木目の向き（0=x,1=y,2=z）"""
        h = np.asarray(size, float) / 2; b = min(bev, h.min() * .49); P, N, U = [], [], []; k = SIZE[mat]; uo = rng.random(2) * 7 if uvo is None else uvo; tint = np.asarray(tint, float) * (1 + (rng.random() - .5) * 2 * jit)
        idx = {}
        for ax in range(3):
            o = [q for q in range(3) if q != ax]
            for sg in (-1, 1):
                for a_ in (-1, 1):
                    for b_ in (-1, 1):
                        p = np.zeros(3); p[ax] = sg * h[ax]; p[o[0]] = a_ * (h[o[0]] - b); p[o[1]] = b_ * (h[o[1]] - b); key = [0, 0, 0]; key[ax] = sg; key[o[0]] = a_; key[o[1]] = b_; idx[(ax, *key)] = len(P); P.append(p); n = np.zeros(3); n[ax] = sg; N.append(n)
                        g = grain if grain != ax else o[0]; q = [w for w in o if w != g][0]; U.append((p[g] / k + uo[0], p[q] / k + uo[1] + ax * .37))
        I = []
        def quad(a, b_, c_, d, out):
            n = np.cross(P[b_] - P[a], P[c_] - P[a]); I.extend([(a, b_, c_), (a, c_, d)] if n @ out > 0 else [(a, c_, b_), (a, d, c_)])
        for ax in range(3):
            o = [q for q in range(3) if q != ax]
            for sg in (-1, 1):
                def K(a_, b_): key = [0, 0, 0]; key[ax] = sg; key[o[0]] = a_; key[o[1]] = b_; return idx[(ax, *key)]
                n = np.zeros(3); n[ax] = sg; quad(K(-1, -1), K(1, -1), K(1, 1), K(-1, 1), n)
            for sa in (-1, 1):
                for sb in (-1, 1):
                    def E(axis, t): key = [0, 0, 0]; key[ax] = t; key[o[0]] = sa; key[o[1]] = sb; return idx[(axis, *key)]
                    n = np.zeros(3); n[o[0]] = sa; n[o[1]] = sb; quad(E(o[0], -1), E(o[0], 1), E(o[1], 1), E(o[1], -1), n)
        for sx in (-1, 1):
            for sy in (-1, 1):
                for sz in (-1, 1):
                    a, b_, c_ = idx[(0, sx, sy, sz)], idx[(1, sx, sy, sz)], idx[(2, sx, sy, sz)]; n = np.cross(P[b_] - P[a], P[c_] - P[a]); I.append((a, b_, c_) if n @ A(sx, sy, sz) > 0 else (a, c_, b_))
        with s.at(c, r): s.add(P, N, U, I, mat, tint, grp)
    def beam(s, a, b, w, h, mat='beam', tint=(1, 1, 1), up=(0, 1, 0), bev=.014, warp=.0, jit=.12):
        """a から b へ渡す角材"""
        a, b = np.asarray(a, float), np.asarray(b, float); d = b - a; L = np.linalg.norm(d); x = d / L; u = np.asarray(up, float); z = np.cross(x, u); z = z / np.linalg.norm(z) if np.linalg.norm(z) > 1e-6 else unit(np.cross(x, (1, 0, .01))); y = np.cross(z, x); R = np.stack([x, y, z], 1); s.box((a + b) / 2 + warp * y, (L, h, w), mat, tint, bev, 0, r=R, jit=jit)
    def grid(s, P, mat, tint=(1, 1, 1), uv=None, flip=False, grp=0, hole=None, N=None, closed=False):
        """P: (nu, nv, 3) の格子。uv 省略時は弧の長さから作る"""
        P = np.asarray(P, float); nu, nv = P.shape[:2]; k = SIZE[mat]
        if uv is None: du = np.concatenate([np.zeros((1, nv)), np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=2), 0)]); dv = np.concatenate([np.zeros((nu, 1)), np.cumsum(np.linalg.norm(np.diff(P, axis=1), axis=2), 1)], 1); uv = np.stack([np.broadcast_to(du.mean(1, keepdims=True), (nu, nv)), dv], -1) / k + rng.random(2) * 5
        if N is None:
            gu, gv = np.gradient(P, axis=0), np.gradient(P, axis=1)
            if closed: gu[0] = gu[-1] = (P[1] - P[-2]) / 2
            N = unit(np.cross(gu, gv))
            bad = np.linalg.norm(np.cross(gu, gv), axis=-1) < 1e-12
            if bad.any(): N[bad] = np.roll(N, 1, 1)[bad]
        a = np.arange(nu * nv).reshape(nu, nv); q = np.stack([a[:-1, :-1], a[1:, :-1], a[1:, 1:], a[:-1, 1:]], -1)
        if hole is not None: q = q[~hole]
        q = q.reshape(-1, 4); I = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
        if flip: N = -N; I = I[:, ::-1]
        pt = P.reshape(-1, 3); d = pt[I]; ok = np.linalg.norm(np.cross(d[:, 1] - d[:, 0], d[:, 2] - d[:, 0]), axis=1) > 1e-10; t = np.asarray(tint, float); t = t.reshape(-1, 3) if t.ndim == 3 else t; g = np.asarray(grp, float); g = g.reshape(-1) if g.ndim == 2 else g
        s.add(P, N, uv, I[ok], mat, t, g)
    def lathe(s, prof, n, mat, tint=(1, 1, 1), a0=0., a1=TAU, cap=(False, False), grp=0, wob=None, uvk=None, flip=False):
        """prof: [(半径, 高さ)…] 下から上。外向きの面"""
        p = np.asarray(prof, float); a = np.linspace(a0, a1, n + 1); r = np.broadcast_to(p[:, 0], (n + 1, len(p))).copy(); y = np.broadcast_to(p[:, 1], (n + 1, len(p))).copy()
        P = np.stack([np.sin(a)[:, None] * r, y, np.cos(a)[:, None] * r], -1)
        if wob is not None: q = P * wob[1]; d = fbm(q, 3, 5) * wob[0]; P[..., 0] += np.sin(a)[:, None] * d; P[..., 2] += np.cos(a)[:, None] * d; P[-1] = P[0] if abs(a1 - a0 - TAU) < 1e-6 else P[-1]
        k = SIZE[mat]; rm = max(p[:, 0].max(), 1e-6); per = max(1, round((a1 - a0) * rm / k)) if uvk is None else uvk; L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))]); uo = rng.random(2) * 5; uv = np.stack(np.broadcast_arrays((a - a0)[:, None] / (a1 - a0) * per + uo[0], L[None] / k + uo[1]), -1)
        dp = np.gradient(p, axis=0); nn = np.stack([dp[:, 1], -dp[:, 0]], 1); nn = unit(nn); N = np.stack([np.sin(a)[:, None] * nn[:, 0], np.broadcast_to(nn[:, 1], (n + 1, len(p))), np.cos(a)[:, None] * nn[:, 0]], -1)
        if wob is not None: N = None
        s.grid(P, mat, tint, uv, flip, grp, N=N, closed=abs(a1 - a0 - TAU) < 1e-6)
        for e, on in ((0, cap[0]), (-1, cap[1])):
            if on: s.disc((0, p[e, 1], 0), p[e, 0], n, mat, tint, up=1 if e else -1, grp=grp)
    def disc(s, c, r, n, mat, tint=(1, 1, 1), up=1, grp=0, r0=0.):
        a = np.linspace(0, TAU, n + 1); rr = np.linspace(r0, r, max(2, int((r - r0) / .5) + 2)); P = np.stack([np.sin(a)[:, None] * rr, np.zeros((n + 1, len(rr))), np.cos(a)[:, None] * rr], -1) + np.asarray(c, float); s.grid(P, mat, tint, P[..., [0, 2]] / SIZE[mat], False, grp, N=np.broadcast_to(A(0, up, 0), P.shape)) if up < 0 else s.grid(P[::-1], mat, tint, P[::-1][..., [0, 2]] / SIZE[mat], False, grp, N=np.broadcast_to(A(0, up, 0), P.shape))
    def tube(s, path, rad, n, mat, tint=(1, 1, 1), cap=True, grp=0, uvv=None, flat=None):
        """道すじに沿った管。rad は数か並び"""
        p = np.asarray(path, float); r = np.broadcast_to(np.asarray(rad, float), (len(p),)); t = unit(np.gradient(p, axis=0)); u = np.cross(t[0], (0, 1, 0)); u = unit(u) if np.linalg.norm(u) > .1 else A(1, 0, 0); F = []
        for k in range(len(p)): u = unit(u - t[k] * (u @ t[k])); F.append((u, np.cross(t[k], u)))
        a = np.linspace(0, TAU, n + 1); F = np.array(F); o = np.cos(a)[None, :, None] * F[:, None, 0] + np.sin(a)[None, :, None] * F[:, None, 1] * (1 if flat is None else flat); P = p[:, None] + o * r[:, None, None]; k = SIZE[mat]; L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); per = max(1, round(TAU * r.max() / k * 2) / 2) if uvv is None else uvv; uo = rng.random(2) * 5
        uv = np.stack(np.broadcast_arrays(L[:, None] / k + uo[0], a[None] / TAU * per + uo[1]), -1); s.grid(P, mat, tint, uv, True, grp, closed=False, N=-unit(o) if flat is None else None)  # u×v は内向きなので裏返す
        if cap:
            for e, sg in ((0, -1), (-1, 1)):
                q = P[e, :-1]; c = q.mean(0); m = len(q); I = [(m, (j + 1) % m, j) if sg < 0 else (m, j, (j + 1) % m) for j in range(m)]; I = np.array(I); pts = np.concatenate([q, c[None]]); w = np.cross(pts[I[0, 1]] - pts[I[0, 0]], pts[I[0, 2]] - pts[I[0, 0]]); I = I if w @ (t[e] * sg) > 0 else I[:, ::-1]; s.add(pts, np.broadcast_to(t[e] * sg, pts.shape), np.concatenate([np.stack([np.cos(a[:-1]), np.sin(a[:-1])], 1), [[0, 0]]]) * r[e] / k + uo, I, mat, tint, grp)
    def rock(s, c, size, mat='cliff', tint=(1, 1, 1), seed=0, sub=2, rough=.22, flat=0.):
        """割れ面のある岩。面ごとに投影の向きを選ぶ"""
        P, I = icosphere(sub); d = 1 + rough * fbm(P * 1.3 + seed * 3.7, 3, seed); g = np.random.default_rng(seed + 11)
        for _ in range(7): n = unit(g.normal(size=3)); h = .70 + .22 * g.random(); q = (P * d[:, None]) @ n; d = np.where(q > h, d * h / np.maximum(q, 1e-6) * .93 + d * .07, d)
        Q = P * d[:, None] * np.asarray(size, float) / 2
        if flat: Q[:, 1] = np.maximum(Q[:, 1], -size[1] / 2 * (1 - flat))
        s.boxmap(Q + np.asarray(c, float), I, mat, tint)
    def boxmap(s, Q, I, mat, tint=(1, 1, 1), N=None, grp=0):
        """面の向きごとに 3 方向から投影して UV を付ける"""
        fn = np.cross(Q[I[:, 1]] - Q[I[:, 0]], Q[I[:, 2]] - Q[I[:, 0]])
        if N is None: N = np.zeros_like(Q); [np.add.at(N, I[:, k], fn) for k in range(3)]; N = unit(N)
        ax = np.abs(fn).argmax(1); k = SIZE[mat]; t = np.asarray(tint, float)
        for a, o in ((0, (2, 1)), (1, (0, 2)), (2, (0, 1))):
            f = I[ax == a]
            if len(f): u, inv = np.unique(f, return_inverse=True); s.add(Q[u], N[u], Q[u][:, o] / k, inv.reshape(-1, 3), mat, t[u] if t.ndim == 2 else t, grp)


class _At:
    def __init__(s, m, x): s.m, s.x = m, x
    def __enter__(s): s.m.M.append(s.m.M[-1] @ s.x); return s.m
    def __exit__(s, *a): s.m.M.pop()


_ico = {}
def icosphere(n):
    if n in _ico: return _ico[n]
    t = (1 + 5 ** .5) / 2; P = [(-1, t, 0), (1, t, 0), (-1, -t, 0), (1, -t, 0), (0, -1, t), (0, 1, t), (0, -1, -t), (0, 1, -t), (t, 0, -1), (t, 0, 1), (-t, 0, -1), (-t, 0, 1)]
    I = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]; P = [unit(p) for p in P]
    for _ in range(n):
        c = {}; J = []
        def mid(a, b):
            k = (min(a, b), max(a, b))
            if k not in c: c[k] = len(P); P.append(unit(P[a] + P[b]))
            return c[k]
        for a, b, d in I: x, y, z = mid(a, b), mid(b, d), mid(d, a); J += [(a, x, z), (b, y, x), (d, z, y), (x, y, z)]
        I = J
    _ico[n] = (np.array(P), np.array(I)); return _ico[n]


def poly_dist(p, line):
    """点の並び p(...,2) から折れ線までの距離と、折れ線の上での割合"""
    p = np.asarray(p, float); L = np.asarray(line, float); best = np.full(p.shape[:-1], 1e9); at = np.zeros(p.shape[:-1]); seg = np.linalg.norm(np.diff(L, axis=0), axis=1); tot = seg.sum(); acc = 0
    for a, b, l in zip(L[:-1], L[1:], seg): d = b - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1); r = np.linalg.norm(p - a - t[..., None] * d, axis=-1); m = r < best; best = np.where(m, r, best); at = np.where(m, (acc + t * l) / tot, at); acc += l
    return best, at
def spline(pts, n):
    """通過点をなめらかに結ぶ（Catmull-Rom）"""
    P = np.asarray(pts, float); P = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]]); out = []; m = len(P) - 3
    for t in np.linspace(0, m, n):
        i = min(int(t), m - 1); f = t - i; a, b, c, d = P[i:i + 4]; out.append(.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3))
    return np.array(out)

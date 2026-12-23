"""場の彫刻：断面を並べた紐（ロフト）と楕円体を滑らかに足し引きし、狭帯域だけを細かく評価して網にする。氷像はすべてこれで彫る。"""
from kit import *
from kit import _h, _vn

class Clay:
    def __init__(s): s.seg = []; s.grp = []
    def loft(s, P, r, side=(0, 0, 1), fs=1.0, fn=1.0, k=.02, op=0, n=None):
        """P:(m,3) 中心線, r: 半径, fs/fn: 横(side)方向・厚み方向の倍率。n を与えると滑らかに補間"""
        P = np.asarray(P, float).reshape(-1, 3); m = len(P); f = lambda a: np.broadcast_to(np.asarray(a, float), (m,)); q = np.concatenate([P, np.stack([f(r), f(fs), f(fn)], 1)], 1); sd = np.broadcast_to(np.asarray(side, float), (m, 3))
        if n and m > 2: q = spline(q, n); sd = np.stack([np.interp(np.linspace(0, 1, n), np.linspace(0, 1, m), sd[:, c]) for c in range(3)], 1); q[:, 3:] = np.maximum(q[:, 3:], 1e-4)
        g = len(s.grp); m = len(q); a = len(s.seg)
        if m == 1: q = np.concatenate([q, q + [1e-6, 0, 0, 0, 0, 0]]); sd = np.concatenate([sd, sd]); m = 2
        for i in range(m - 1): s.seg.append(np.concatenate([q[i], q[i + 1], norm(sd[i]), norm(sd[i + 1])]))
        s.grp.append((a, len(s.seg), k, op)); return s
    def ball(s, c, r, side=(0, 0, 1), fs=1.0, fn=1.0, ax=(0, 1, 0), fa=0.0, **kw):
        """楕円体：ax 方向に fa だけ伸ばした短い紐"""
        ax = norm(ax); fa = max(fa, .02); return s.loft([np.asarray(c) - ax * fa * r, np.asarray(c) + ax * fa * r], r, side, fs, fn, **kw)
    def arrays(s): return np.array(s.seg), np.array([g[:2] for g in s.grp], np.int64), np.array([g[2] for g in s.grp]), np.array([g[3] for g in s.grp], np.int64)
@nb.njit(cache=True, fastmath=True)
def _seg(q, x, y, z):
    bx = q[6] - q[0]; by = q[7] - q[1]; bz = q[8] - q[2]; px = x - q[0]; py = y - q[1]; pz = z - q[2]; bb = bx * bx + by * by + bz * bz + 1e-14; t = (px * bx + py * by + pz * bz) / bb; t = min(max(t, 0.0), 1.0)
    dx = px - bx * t; dy = py - by * t; dz = pz - bz * t; r = q[3] + (q[9] - q[3]) * t; fs = q[4] + (q[10] - q[4]) * t; fn = q[5] + (q[11] - q[5]) * t; l = np.sqrt(bb); ax = bx / l; ay = by / l; az = bz / l
    sx = q[12] + (q[15] - q[12]) * t; sy = q[13] + (q[16] - q[13]) * t; sz = q[14] + (q[17] - q[14]) * t; k = sx * ax + sy * ay + sz * az; sx -= ax * k; sy -= ay * k; sz -= az * k; k = np.sqrt(sx * sx + sy * sy + sz * sz) + 1e-12
    if k < .02:  # 軸と横方向が平行：別の垂直を選ぶ
        if abs(ax) < .7: sx = 1 - ax * ax; sy = -ax * ay; sz = -ax * az
        else: sx = -ax * ay; sy = 1 - ay * ay; sz = -ay * az
        k = np.sqrt(sx * sx + sy * sy + sz * sz)
    sx /= k; sy /= k; sz /= k
    nx = ay * sz - az * sy; ny = az * sx - ax * sz; nz = ax * sy - ay * sx; a = dx * ax + dy * ay + dz * az; b = dx * sx + dy * sy + dz * sz; c = dx * nx + dy * ny + dz * nz
    e = np.sqrt((a * a) + (b / fs) ** 2 + (c / fn) ** 2) + 1e-12; g = np.sqrt(a * a + (b / (fs * fs)) ** 2 + (c / (fn * fn)) ** 2) + 1e-12   # 一次近似の距離
    return (e - r) * (e / g if e > .3 * r else min(fs, fn))
@nb.njit(cache=True, fastmath=True)
def _eval(S, G, K, O, use, x, y, z):
    d = 1e3
    for g in range(len(G)):
        if use[g] == 0: continue
        m = 1e3
        for i in range(G[g, 0], G[g, 1]): m = min(m, _seg(S[i], x, y, z))
        k = K[g]
        if O[g] == 0: h = max(k - abs(d - m), 0.0) / k; d = min(d, m) - h * h * k * .25
        else: m = -m; h = max(k - abs(d - m), 0.0) / k; d = max(d, m) + h * h * k * .25
    return d
@nb.njit(parallel=True, cache=True, fastmath=True)
def _grid(S, G, K, O, lo, h, nx, ny, nz, B):
    F = np.empty((nx, ny, nz), np.float32); bx = (nx + B - 1) // B; by = (ny + B - 1) // B; bz = (nz + B - 1) // B; R = h * B * .5 * 1.7321; ng = len(G)
    for q in nb.prange(bx * by * bz):
        i = q // (by * bz); j = (q // bz) % by; k = q % bz; cx = lo[0] + (i * B + B * .5) * h; cy = lo[1] + (j * B + B * .5) * h; cz = lo[2] + (k * B + B * .5) * h; al = np.ones(ng, np.int64); d = _eval(S, G, K, O, al, cx, cy, cz); far = abs(d) > R * 2.0 + .012
        if not far:
            for g in range(ng):
                m = 1e3
                for t in range(G[g, 0], G[g, 1]): m = min(m, _seg(S[t], cx, cy, cz))
                al[g] = 1 if m < R * 2.2 + K[g] + .01 else 0
        for a in range(i * B, min(i * B + B, nx)):
            for b in range(j * B, min(j * B + B, ny)):
                for c in range(k * B, min(k * B + B, nz)): F[a, b, c] = d if far else _eval(S, G, K, O, al, lo[0] + a * h, lo[1] + b * h, lo[2] + c * h)
    return F
def bake(cl, lo, hi, h): lo = np.array(lo, float); n = np.ceil((np.array(hi) - lo) / h).astype(int) + 1; S, G, K, O = cl.arrays(); return dict(o=lo, h=h, g=_grid(S, G, K, O, lo, h, *n, 12))
@nb.njit(cache=True)
def _nets(F, lo, h):
    nx, ny, nz = F.shape; cap = 0
    idx = np.full((2, ny, nz), -1, np.int64); V = []; I = []
    for i in range(nx - 1):
        cur = idx[i % 2]; prv = idx[(i + 1) % 2]; cur[:] = -1
        for j in range(ny - 1):
            for k in range(nz - 1):
                m = 0; 
                f0 = F[i, j, k]
                if abs(f0) > 4 * h: continue
                v = (f0, F[i, j, k + 1], F[i, j + 1, k], F[i, j + 1, k + 1], F[i + 1, j, k], F[i + 1, j, k + 1], F[i + 1, j + 1, k], F[i + 1, j + 1, k + 1])
                for t in range(8): m |= (1 << t) if v[t] < 0 else 0
                if m == 0 or m == 255: continue
                sx = 0.0; sy = 0.0; sz = 0.0; c = 0
                for t in range(8):
                    for ax in (1, 2, 4):
                        if t & ax: continue
                        u = t | ax
                        if (v[t] < 0) != (v[u] < 0): w = v[t] / (v[t] - v[u]); sx += ((t >> 2) & 1) + (w if ax == 4 else 0); sy += ((t >> 1) & 1) + (w if ax == 2 else 0); sz += (t & 1) + (w if ax == 1 else 0); c += 1
                cur[j, k] = len(V); V.append((lo[0] + (i + sx / c) * h, lo[1] + (j + sy / c) * h, lo[2] + (k + sz / c) * h))
                if j > 0 and k > 0 and (v[0] < 0) != (v[4] < 0):
                    a, b, cc, d = cur[j, k], cur[j - 1, k], cur[j - 1, k - 1], cur[j, k - 1]
                    if min(a, b, cc, d) >= 0:
                        if v[0] < 0: I.append((a, d, cc)); I.append((a, cc, b))
                        else: I.append((a, cc, d)); I.append((a, b, cc))
                if i > 0 and k > 0 and (v[0] < 0) != (v[2] < 0):
                    a, b, cc, d = cur[j, k], cur[j, k - 1], prv[j, k - 1], prv[j, k]
                    if min(a, b, cc, d) >= 0:
                        if v[0] < 0: I.append((a, d, cc)); I.append((a, cc, b))
                        else: I.append((a, cc, d)); I.append((a, b, cc))
                if i > 0 and j > 0 and (v[0] < 0) != (v[1] < 0):
                    a, b, cc, d = cur[j, k], prv[j, k], prv[j - 1, k], cur[j - 1, k]
                    if min(a, b, cc, d) >= 0:
                        if v[0] < 0: I.append((a, d, cc)); I.append((a, cc, b))
                        else: I.append((a, cc, d)); I.append((a, b, cc))
    return V, I
def polygonize(f):
    V, I = _nets(f['g'], f['o'], f['h']); P = np.array(V, np.float64); I = np.array(I, np.int64); N = normals(P, I)
    # 向きの確認：法線は場の増える方向
    from scipy.ndimage import map_coordinates as mc
    s = np.random.default_rng(0).choice(len(P), 4000); g = lambda q: mc(f['g'], ((q - f['o']) / f['h']).T, order=1); e = (g(P[s] + N[s] * f['h']) - g(P[s] - N[s] * f['h'])).mean()
    if e < 0: I = I[:, ::-1]
    return P, I
def fnormals(f, P):
    """場の勾配から法線（網の段差を消す）"""
    from scipy.ndimage import map_coordinates as mc
    q = ((P - f['o']) / f['h']).T; e = .7; g = [mc(f['g'], q + np.eye(3)[k][:, None] * e, order=1, mode='nearest') - mc(f['g'], q - np.eye(3)[k][:, None] * e, order=1, mode='nearest') for k in range(3)]; return norm(np.stack(g, 1)).astype(np.float32)
@nb.njit(parallel=True, cache=True)
def _smooth(F, w, it):
    for _ in range(it):
        for ax in range(3):
            A = F.copy()
            for i in nb.prange(1, F.shape[0] - 1):
                for j in range(1, F.shape[1] - 1):
                    for k in range(1, F.shape[2] - 1):
                        if abs(A[i, j, k]) < w:
                            if ax == 0: F[i, j, k] = .5 * A[i, j, k] + .25 * (A[i - 1, j, k] + A[i + 1, j, k])
                            elif ax == 1: F[i, j, k] = .5 * A[i, j, k] + .25 * (A[i, j - 1, k] + A[i, j + 1, k])
                            else: F[i, j, k] = .5 * A[i, j, k] + .25 * (A[i, j, k - 1] + A[i, j, k + 1])
def band(f, w):
    """表面近くの格子点の座標と添字"""
    i = np.nonzero(np.abs(f['g']) < w); return i, np.stack([f['o'][k] + i[k] * f['h'] for k in range(3)], 1)

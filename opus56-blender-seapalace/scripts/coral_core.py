"""coral_core — sparse SDF toolkit for the coral assets (numpy + numba, no bpy).

Pipeline:  tapered segments -> smooth-min SDF in sparse 16^3 blocks -> corallites /
bumps splatted into the field -> surface nets -> projection -> quadric decimation.
"""
import os
os.environ.setdefault("NUMBA_CACHE_DIR", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "cache", "coral", "numba")))
os.environ.setdefault("NUMBA_NUM_THREADS", "8")
import math, time
import numpy as np
import numba as nb
from numba import njit, prange

B = 16                       # block edge in voxels
FM = dict(fastmath=False, cache=True)


# ------------------------------------------------------------------ noise
@njit(inline="always")
def _h(i, j, k, s):
    n = (i * 374761393 + j * 668265263 + k * 1103515245 + s * 1274126177) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((n ^ (n >> 16)) & 0xFFFFFF) / 16777215.0


@njit(cache=True)
def noise1(x, y, z, s):
    """smooth value noise [-1,1]"""
    i = math.floor(x); j = math.floor(y); k = math.floor(z)
    fx = x - i; fy = y - j; fz = z - k
    i = int(i); j = int(j); k = int(k)
    ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10)
    uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10)
    uz = fz * fz * fz * (fz * (fz * 6 - 15) + 10)
    a = _h(i, j, k, s) * (1 - ux) + _h(i + 1, j, k, s) * ux
    b = _h(i, j + 1, k, s) * (1 - ux) + _h(i + 1, j + 1, k, s) * ux
    c = _h(i, j, k + 1, s) * (1 - ux) + _h(i + 1, j, k + 1, s) * ux
    d = _h(i, j + 1, k + 1, s) * (1 - ux) + _h(i + 1, j + 1, k + 1, s) * ux
    return ((a * (1 - uy) + b * uy) * (1 - uz) + (c * (1 - uy) + d * uy) * uz) * 2 - 1


@njit(parallel=True, cache=True)
def fbm(P, freq, octv, seed):
    out = np.empty(len(P), np.float32)
    for n in prange(len(P)):
        x = P[n, 0] * freq; y = P[n, 1] * freq; z = P[n, 2] * freq
        a = 1.0; s = 0.0; t = 0.0
        for o in range(octv):
            s += a * noise1(x, y, z, seed + 17 * o); t += a
            a *= 0.5; x = x * 2.03 + 11.7; y = y * 2.03 + 5.3; z = z * 2.03 + 7.9
        out[n] = s / t
    return out


@njit(parallel=True, cache=True)
def worley(P, freq, seed):
    """returns F1, F2, cell random (P in world units * freq)"""
    n = len(P)
    f1 = np.empty(n, np.float32); f2 = np.empty(n, np.float32); rid = np.empty(n, np.float32)
    for a in prange(n):
        x = P[a, 0] * freq; y = P[a, 1] * freq; z = P[a, 2] * freq
        i = int(math.floor(x)); j = int(math.floor(y)); k = int(math.floor(z))
        d1 = 1e9; d2 = 1e9; r = 0.0
        for di in range(-1, 2):
            for dj in range(-1, 2):
                for dk in range(-1, 2):
                    ii = i + di; jj = j + dj; kk = k + dk
                    px = ii + _h(ii, jj, kk, seed); py = jj + _h(ii, jj, kk, seed + 1); pz = kk + _h(ii, jj, kk, seed + 2)
                    d = (px - x) ** 2 + (py - y) ** 2 + (pz - z) ** 2
                    if d < d1:
                        d2 = d1; d1 = d; r = _h(ii, jj, kk, seed + 3)
                    elif d < d2:
                        d2 = d
        f1[a] = math.sqrt(d1); f2[a] = math.sqrt(d2); rid[a] = r
    return f1, f2, rid


# ------------------------------------------------------------------ SDF primitives
@njit(inline="always")
def _seg(px, py, pz, S, n):
    """distance to a tapered capsule; returns d, t"""
    ax = S[n, 0]; ay = S[n, 1]; az = S[n, 2]
    bx = S[n, 3] - ax; by = S[n, 4] - ay; bz = S[n, 5] - az
    x = px - ax; y = py - ay; z = pz - az
    L = bx * bx + by * by + bz * bz
    t = (x * bx + y * by + z * bz) / L if L > 1e-18 else 0.0
    if t < 0: t = 0.0
    elif t > 1: t = 1.0
    x -= t * bx; y -= t * by; z -= t * bz
    r = S[n, 6] + (S[n, 7] - S[n, 6]) * t
    fl = S[n, 8]
    if fl != 1.0:     # flattened cross-section: squash along unit axis (9,10,11)
        q = x * S[n, 9] + y * S[n, 10] + z * S[n, 11]
        e = q * (fl - 1.0)
        x += e * S[n, 9]; y += e * S[n, 10]; z += e * S[n, 11]
        return (math.sqrt(x * x + y * y + z * z) - r) / (0.5 + 0.5 * fl), t
    return math.sqrt(x * x + y * y + z * z) - r, t


@njit(inline="always")
def _smin(a, b, k):
    h = k - abs(a - b)
    if h <= 0: return a if a < b else b
    return (a if a < b else b) - h * h * 0.25 / k


@njit(cache=True)
def _csr(lo, hi, nb3, bs, org, idx_act):
    """pairs (block, item) for item AABBs lo/hi. idx_act: block -> active id or -1 (or all if empty)"""
    nx, ny, nz = nb3
    nB = nx * ny * nz
    cnt = np.zeros(nB + 1, np.int64)
    n = len(lo)
    rng = np.empty((n, 6), np.int32)
    for i in range(n):
        for a in range(3):
            m = nb3[a]
            u = int(math.floor((lo[i, a] - org[a]) / bs)); v = int(math.floor((hi[i, a] - org[a]) / bs))
            rng[i, a] = max(0, u); rng[i, a + 3] = min(m - 1, v)
        for x in range(rng[i, 0], rng[i, 3] + 1):
            for y in range(rng[i, 1], rng[i, 4] + 1):
                for z in range(rng[i, 2], rng[i, 5] + 1):
                    cnt[(x * ny + y) * nz + z + 1] += 1
    for b in range(nB):
        cnt[b + 1] += cnt[b]
    items = np.empty(cnt[nB], np.int32)
    pos = cnt[:-1].copy()
    for i in range(n):
        for x in range(rng[i, 0], rng[i, 3] + 1):
            for y in range(rng[i, 1], rng[i, 4] + 1):
                for z in range(rng[i, 2], rng[i, 5] + 1):
                    b = (x * ny + y) * nz + z
                    items[pos[b]] = i; pos[b] += 1
    return cnt, items


@njit(inline="always")
def _union(px, py, pz, S, G, items, a, b, k, kc):
    """per-branch hard min, then smooth-min across branches. returns d"""
    d = 1e3; cur = -1; db = 1e3
    for q in range(a, b):
        n = items[q]
        e, t = _seg(px, py, pz, S, n)
        if G[n] != cur:
            if cur >= 0: d = _smin(d, db, k)
            cur = G[n]; db = e
        else:
            db = _smin(db, e, kc)
    if cur >= 0: d = _smin(d, db, k)
    return d


@njit(parallel=True, cache=True)
def _activity(S, G, cnt, items, nb3, bs, org, k, kc, reach):
    nx, ny, nz = nb3
    act = np.zeros(nx * ny * nz, np.uint8)
    hd = bs * 0.8660254
    for b in prange(len(act)):
        if cnt[b + 1] == cnt[b]: continue
        x = b // (ny * nz); y = (b // nz) % ny; z = b % nz
        d = _union(org[0] + (x + .5) * bs, org[1] + (y + .5) * bs, org[2] + (z + .5) * bs, S, G, items, cnt[b], cnt[b + 1], k, kc)
        if abs(d) < hd + reach: act[b] = 1
    return act


@njit(parallel=True, cache=True)
def _fill(S, G, cnt, items, blocks, nb3, vox, org, k, kc, nz_amp, nz_frq, seed):
    nx, ny, nz = nb3
    pool = np.empty((len(blocks), B, B, B), np.float32)
    nn = len(nz_amp)
    for q in prange(len(blocks)):
        b = blocks[q]
        bx = (b // (ny * nz)) * B; by = ((b // nz) % ny) * B; bz = (b % nz) * B
        for i in range(B):
            px = org[0] + (bx + i) * vox
            for j in range(B):
                py = org[1] + (by + j) * vox
                for l in range(B):
                    pz = org[2] + (bz + l) * vox
                    d = _union(px, py, pz, S, G, items, cnt[b], cnt[b + 1], k, kc)
                    for o in range(nn):
                        f = nz_frq[o]
                        d += nz_amp[o] * noise1(px * f, py * f, pz * f, seed + 31 * o)
                    pool[q, i, j, l] = d
    return pool


@njit(parallel=True, cache=True)
def _splat(pool, blocks, cnt, items, nb3, vox, org, C):
    """corallites. C rows: base xyz, tip xyz, r0, r1, cup radius, cup depth, k, mode"""
    nx, ny, nz = nb3
    for q in prange(len(blocks)):
        b = blocks[q]
        if cnt[b + 1] == cnt[b]: continue
        bx = (b // (ny * nz)) * B; by = ((b // nz) % ny) * B; bz = (b % nz) * B
        for it in range(cnt[b], cnt[b + 1]):
            n = items[it]
            ax, ay, az, tx, ty, tz, r0, r1, cr, cd, k = C[n, 0], C[n, 1], C[n, 2], C[n, 3], C[n, 4], C[n, 5], C[n, 6], C[n, 7], C[n, 8], C[n, 9], C[n, 10]
            R = max(r0, r1) + k + 2 * vox
            i0 = max(0, int(math.floor((min(ax, tx) - R - org[0]) / vox)) - bx); i1 = min(B - 1, int(math.ceil((max(ax, tx) + R - org[0]) / vox)) - bx)
            j0 = max(0, int(math.floor((min(ay, ty) - R - org[1]) / vox)) - by); j1 = min(B - 1, int(math.ceil((max(ay, ty) + R - org[1]) / vox)) - by)
            l0 = max(0, int(math.floor((min(az, tz) - R - org[2]) / vox)) - bz); l1 = min(B - 1, int(math.ceil((max(az, tz) + R - org[2]) / vox)) - bz)
            dx = tx - ax; dy = ty - ay; dz = tz - az
            L2 = dx * dx + dy * dy + dz * dz; L = math.sqrt(L2) + 1e-12
            for i in range(i0, i1 + 1):
                x = org[0] + (bx + i) * vox - ax
                for j in range(j0, j1 + 1):
                    y = org[1] + (by + j) * vox - ay
                    for l in range(l0, l1 + 1):
                        z = org[2] + (bz + l) * vox - az
                        t = (x * dx + y * dy + z * dz) / L2
                        tc = min(1.0, max(0.0, t))
                        ex = x - tc * dx; ey = y - tc * dy; ez = z - tc * dz
                        d = math.sqrt(ex * ex + ey * ey + ez * ez) - (r0 + (r1 - r0) * tc)
                        v = _smin(pool[q, i, j, l], d, k)
                        if cr > 0:      # shallow cup: subtract an ellipsoid sitting on the rounded end
                            h = t * L - (L + r1)          # height above the apex
                            rx = x - t * dx; ry = y - t * dy; rz = z - t * dz
                            rad = math.sqrt(rx * rx + ry * ry + rz * rz)
                            e = (math.sqrt((rad / cr) ** 2 + (h / cd) ** 2) - 1.0) * min(cr, cd)
                            v = -_smin(-v, e, k * 0.35)
                        pool[q, i, j, l] = v
    return pool


# ------------------------------------------------------------------ surface nets on the sparse pool
@njit(inline="always")
def _get(pool, bid, nb3, i, j, k):
    x = i // B; y = j // B; z = k // B
    if i < 0 or j < 0 or k < 0 or x >= nb3[0] or y >= nb3[1] or z >= nb3[2]: return np.float32(1e3)
    q = bid[(x * nb3[1] + y) * nb3[2] + z]
    if q < 0: return np.float32(1e3)
    return pool[q, i - x * B, j - y * B, k - z * B]


@njit(parallel=True, cache=True)
def _net_verts(pool, bid, blocks, nb3):
    nq = len(blocks)
    ids = np.full((nq, B, B, B), -1, np.int32)
    cnt = np.zeros(nq + 1, np.int64)
    ny, nz = nb3[1], nb3[2]
    for q in prange(nq):
        b = blocks[q]
        bx = (b // (ny * nz)) * B; by = ((b // nz) % ny) * B; bz = (b % nz) * B
        c = 0
        for i in range(B):
            for j in range(B):
                for l in range(B):
                    s = 0; bad = False
                    for u in range(8):
                        v = _get(pool, bid, nb3, bx + i + (u & 1), by + j + ((u >> 1) & 1), bz + l + (u >> 2))
                        if v > 500: bad = True; break
                        if v < 0: s += 1
                    if not bad and s != 0 and s != 8:
                        ids[q, i, j, l] = c; c += 1
        cnt[q + 1] = c
    for q in range(nq):
        cnt[q + 1] += cnt[q]
    V = np.empty((cnt[nq], 3), np.float32)
    for q in prange(nq):
        b = blocks[q]
        bx = (b // (ny * nz)) * B; by = ((b // nz) % ny) * B; bz = (b % nz) * B
        w = np.empty(8, np.float32)
        for i in range(B):
            for j in range(B):
                for l in range(B):
                    n = ids[q, i, j, l]
                    if n < 0: continue
                    n += cnt[q]; ids[q, i, j, l] = n
                    for u in range(8):
                        w[u] = _get(pool, bid, nb3, bx + i + (u & 1), by + j + ((u >> 1) & 1), bz + l + (u >> 2))
                    sx = 0.0; sy = 0.0; sz = 0.0; m = 0
                    for u in range(8):
                        for a in range(3):
                            if u & (1 << a): continue
                            v = u | (1 << a)
                            if (w[u] < 0) != (w[v] < 0):
                                t = w[u] / (w[u] - w[v])
                                sx += (u & 1) + (t if a == 0 else 0)
                                sy += ((u >> 1) & 1) + (t if a == 1 else 0)
                                sz += (u >> 2) + (t if a == 2 else 0)
                                m += 1
                    V[n, 0] = bx + i + sx / m; V[n, 1] = by + j + sy / m; V[n, 2] = bz + l + sz / m
    return V, ids


@njit(inline="always")
def _gid(ids, bid, nb3, i, j, k):
    if i < 0 or j < 0 or k < 0: return -1
    x = i // B; y = j // B; z = k // B
    if x >= nb3[0] or y >= nb3[1] or z >= nb3[2]: return -1
    q = bid[(x * nb3[1] + y) * nb3[2] + z]
    if q < 0: return -1
    return ids[q, i - x * B, j - y * B, k - z * B]


@njit(cache=True)
def _net_faces(pool, ids, bid, blocks, nb3, cap):
    F = np.empty((cap, 4), np.int32); m = 0
    ny, nz = nb3[1], nb3[2]
    for q in range(len(blocks)):
        b = blocks[q]
        bx = (b // (ny * nz)) * B; by = ((b // nz) % ny) * B; bz = (b % nz) * B
        for i in range(B):
            for j in range(B):
                for l in range(B):
                    v = pool[q, i, j, l]
                    X = bx + i; Y = by + j; Z = bz + l
                    for a in range(3):
                        w = _get(pool, bid, nb3, X + (a == 0), Y + (a == 1), Z + (a == 2))
                        if w > 500 or (v < 0) == (w < 0): continue
                        if a == 0:
                            c0 = _gid(ids, bid, nb3, X, Y - 1, Z - 1); c1 = _gid(ids, bid, nb3, X, Y, Z - 1); c2 = _gid(ids, bid, nb3, X, Y, Z); c3 = _gid(ids, bid, nb3, X, Y - 1, Z)
                        elif a == 1:
                            c0 = _gid(ids, bid, nb3, X - 1, Y, Z - 1); c1 = _gid(ids, bid, nb3, X - 1, Y, Z); c2 = _gid(ids, bid, nb3, X, Y, Z); c3 = _gid(ids, bid, nb3, X, Y, Z - 1)
                        else:
                            c0 = _gid(ids, bid, nb3, X - 1, Y - 1, Z); c1 = _gid(ids, bid, nb3, X, Y - 1, Z); c2 = _gid(ids, bid, nb3, X, Y, Z); c3 = _gid(ids, bid, nb3, X - 1, Y, Z)
                        if c0 < 0 or c1 < 0 or c2 < 0 or c3 < 0 or m >= cap: continue
                        if v < 0:
                            F[m, 0] = c0; F[m, 1] = c1; F[m, 2] = c2; F[m, 3] = c3
                        else:
                            F[m, 0] = c3; F[m, 1] = c2; F[m, 2] = c1; F[m, 3] = c0
                        m += 1
    return F[:m].copy()


@njit(inline="always")
def _tri(pool, bid, nb3, x, y, z):
    i = int(math.floor(x)); j = int(math.floor(y)); k = int(math.floor(z))
    fx = x - i; fy = y - j; fz = z - k
    s = 0.0
    for u in range(8):
        v = _get(pool, bid, nb3, i + (u & 1), j + ((u >> 1) & 1), k + (u >> 2))
        if v > 500: return 1e3
        s += v * (fx if u & 1 else 1 - fx) * (fy if (u >> 1) & 1 else 1 - fy) * (fz if u >> 2 else 1 - fz)
    return s


@njit(parallel=True, cache=True)
def _sample(pool, bid, nb3, V):
    out = np.empty(len(V), np.float32)
    for n in prange(len(V)):
        out[n] = _tri(pool, bid, nb3, V[n, 0], V[n, 1], V[n, 2])
    return out


@njit(parallel=True, cache=True)
def _project(pool, bid, nb3, V, vox, h):
    N = np.zeros_like(V)
    for n in prange(len(V)):
        x, y, z = V[n]
        d = _tri(pool, bid, nb3, x, y, z)
        a = _tri(pool, bid, nb3, x + h, y, z); a2 = _tri(pool, bid, nb3, x - h, y, z)
        b = _tri(pool, bid, nb3, x, y + h, z); b2 = _tri(pool, bid, nb3, x, y - h, z)
        c = _tri(pool, bid, nb3, x, y, z + h); c2 = _tri(pool, bid, nb3, x, y, z - h)
        if max(max(max(a, a2), max(b, b2)), max(max(c, c2), d)) > 500: continue
        gx = (a - a2) / (2 * h); gy = (b - b2) / (2 * h); gz = (c - c2) / (2 * h)
        g2 = gx * gx + gy * gy + gz * gz
        g = math.sqrt(g2) + 1e-12
        N[n, 0] = gx / g; N[n, 1] = gy / g; N[n, 2] = gz / g
        st = d / max(g2, 0.25 * vox * vox)
        lim = 0.5
        st = max(-lim / g, min(lim / g, st))
        V[n, 0] -= gx * st; V[n, 1] -= gy * st; V[n, 2] -= gz * st
    return N


@njit(cache=True)
def _relax(V, F, N, lam):
    S = np.zeros_like(V); c = np.zeros(len(V), np.int32)
    for f in range(len(F)):
        for a in range(4):
            i = F[f, a]; j = F[f, (a + 1) & 3]
            for x in range(3):
                S[i, x] += V[j, x]; S[j, x] += V[i, x]
            c[i] += 1; c[j] += 1
    for i in range(len(V)):
        if c[i] == 0: continue
        dx = S[i, 0] / c[i] - V[i, 0]; dy = S[i, 1] / c[i] - V[i, 1]; dz = S[i, 2] / c[i] - V[i, 2]
        q = dx * N[i, 0] + dy * N[i, 1] + dz * N[i, 2]
        V[i, 0] += lam * (dx - q * N[i, 0]); V[i, 1] += lam * (dy - q * N[i, 1]); V[i, 2] += lam * (dz - q * N[i, 2])


# ------------------------------------------------------------------ quadric edge-collapse decimation
@njit(inline="always")
def _qerr(q, x, y, z):
    return (q[0] * x * x + 2 * q[1] * x * y + 2 * q[2] * x * z + 2 * q[3] * x + q[4] * y * y + 2 * q[5] * y * z + 2 * q[6] * y
            + q[7] * z * z + 2 * q[8] * z + q[9])


@njit(cache=True)
def _edge(Q, V, i, j, p):
    q = np.empty(10)
    for a in range(10): q[a] = Q[i, a] + Q[j, a]
    det = q[0] * (q[4] * q[7] - q[5] * q[5]) - q[1] * (q[1] * q[7] - q[5] * q[2]) + q[2] * (q[1] * q[5] - q[4] * q[2])
    mx = (V[i, 0] + V[j, 0]) * .5; my = (V[i, 1] + V[j, 1]) * .5; mz = (V[i, 2] + V[j, 2]) * .5
    l2 = (V[i, 0] - V[j, 0]) ** 2 + (V[i, 1] - V[j, 1]) ** 2 + (V[i, 2] - V[j, 2]) ** 2
    if abs(det) > 1e-9:
        a, b, c, d, e, f, g, h, k = q[0], q[1], q[2], q[1], q[4], q[5], q[2], q[5], q[7]
        x = -(q[3] * (e * k - f * h) - b * (q[6] * k - f * q[8]) + c * (q[6] * h - e * q[8])) / det
        y = -(a * (q[6] * k - f * q[8]) - q[3] * (d * k - f * g) + c * (d * q[8] - q[6] * g)) / det
        z = -(a * (e * q[8] - q[6] * h) - b * (d * q[8] - q[6] * g) + q[3] * (d * h - e * g)) / det
        if (x - mx) ** 2 + (y - my) ** 2 + (z - mz) ** 2 < 1.0 * l2:
            p[0] = x; p[1] = y; p[2] = z
            return max(0.0, _qerr(q, x, y, z)) + 1e-4 * l2
    p[0] = mx; p[1] = my; p[2] = mz
    e0 = _qerr(q, mx, my, mz)
    e1 = _qerr(q, V[i, 0], V[i, 1], V[i, 2]); e2 = _qerr(q, V[j, 0], V[j, 1], V[j, 2])
    if e1 < e0 and e1 <= e2:
        p[0] = V[i, 0]; p[1] = V[i, 1]; p[2] = V[i, 2]; e0 = e1
    elif e2 < e0:
        p[0] = V[j, 0]; p[1] = V[j, 1]; p[2] = V[j, 2]; e0 = e2
    return max(0.0, e0) + 1e-4 * l2


@njit(cache=True)
def _flipped(V, T, dele, refs, ts, tc, i0, i1, p, mark):
    for k in range(tc[i0]):
        r = refs[ts[i0] + k]; t = r // 3; s = r % 3
        if dele[t]: continue
        a = T[t, (s + 1) % 3]; b = T[t, (s + 2) % 3]
        if a == i1 or b == i1:
            mark[k] = True; continue
        ax = V[a, 0] - p[0]; ay = V[a, 1] - p[1]; az = V[a, 2] - p[2]
        bx = V[b, 0] - p[0]; by = V[b, 1] - p[1]; bz = V[b, 2] - p[2]
        la = math.sqrt(ax * ax + ay * ay + az * az) + 1e-20; lb = math.sqrt(bx * bx + by * by + bz * bz) + 1e-20
        if abs((ax * bx + ay * by + az * bz) / (la * lb)) > 0.985: return True
        nx = ay * bz - az * by; ny = az * bx - ax * bz; nz = ax * by - ay * bx
        l = math.sqrt(nx * nx + ny * ny + nz * nz) + 1e-20
        ox = V[a, 0] - V[i0, 0]; oy = V[a, 1] - V[i0, 1]; oz = V[a, 2] - V[i0, 2]
        qx = V[b, 0] - V[i0, 0]; qy = V[b, 1] - V[i0, 1]; qz = V[b, 2] - V[i0, 2]
        mx = oy * qz - oz * qy; my = oz * qx - ox * qz; mz = ox * qy - oy * qx
        m = math.sqrt(mx * mx + my * my + mz * mz) + 1e-20
        if (nx * mx + ny * my + nz * mz) / (l * m) < 0.35: return True
        mark[k] = False
    return False


@njit(cache=True)
def _decimate(V, T, W, target, maxiter):
    nv = len(V); nt = len(T)
    Q = np.zeros((nv, 10))
    for t in range(nt):
        a, b, c = T[t]
        ux = V[b, 0] - V[a, 0]; uy = V[b, 1] - V[a, 1]; uz = V[b, 2] - V[a, 2]
        wx = V[c, 0] - V[a, 0]; wy = V[c, 1] - V[a, 1]; wz = V[c, 2] - V[a, 2]
        nx = uy * wz - uz * wy; ny = uz * wx - ux * wz; nz = ux * wy - uy * wx
        l = math.sqrt(nx * nx + ny * ny + nz * nz)
        if l < 1e-20: continue
        nx /= l; ny /= l; nz /= l
        d = -(nx * V[a, 0] + ny * V[a, 1] + nz * V[a, 2])
        w = (W[a] + W[b] + W[c]) / 3
        for v in (a, b, c):
            q = Q[v]
            q[0] += w * nx * nx; q[1] += w * nx * ny; q[2] += w * nx * nz; q[3] += w * nx * d; q[4] += w * ny * ny
            q[5] += w * ny * nz; q[6] += w * ny * d; q[7] += w * nz * nz; q[8] += w * nz * d; q[9] += w * d * d
    E = np.empty((nt, 4)); p = np.empty(3)
    for t in range(nt):
        for j in range(3): E[t, j] = _edge(Q, V, T[t, j], T[t, (j + 1) % 3], p)
        E[t, 3] = min(E[t, 0], E[t, 1], E[t, 2])
    dele = np.zeros(nt, np.bool_)
    live = nt
    cap = nt * 3 * 3
    refs = np.empty(cap, np.int64)
    ts = np.zeros(nv, np.int64); tc = np.zeros(nv, np.int64)
    end = 0
    m0 = np.zeros(4096, np.bool_); m1 = np.zeros(4096, np.bool_)
    rebuild = True
    for it in range(maxiter):
        if live <= target: break
        if rebuild or it % 4 == 0:
            k = 0
            for t in range(nt):
                if not dele[t]:
                    if k != t:
                        T[k, 0] = T[t, 0]; T[k, 1] = T[t, 1]; T[k, 2] = T[t, 2]
                        for j in range(4): E[k, j] = E[t, j]
                    k += 1
            nt = k
            dele[:nt] = False
            tc[:] = 0
            for t in range(nt):
                for j in range(3): tc[T[t, j]] += 1
            s = 0
            for v in range(nv):
                ts[v] = s; s += tc[v]; tc[v] = 0
            for t in range(nt):
                for j in range(3):
                    v = T[t, j]; refs[ts[v] + tc[v]] = t * 3 + j; tc[v] += 1
            end = s
            rebuild = False
        dirty = np.zeros(nt, np.bool_)
        thr = 1e-7 * (it + 3) ** 4.5
        for t in range(nt):
            if dele[t] or dirty[t] or E[t, 3] > thr: continue
            for j in range(3):
                if E[t, j] > thr: continue
                i0 = T[t, j]; i1 = T[t, (j + 1) % 3]
                if tc[i0] + tc[i1] > 40: continue
                _edge(Q, V, i0, i1, p)
                # link condition: exactly two shared neighbours
                sh = 0
                for k in range(tc[i0]):
                    r = refs[ts[i0] + k]
                    if dele[r // 3]: continue
                    a = T[r // 3, (r % 3 + 1) % 3]
                    for k2 in range(tc[i1]):
                        r2 = refs[ts[i1] + k2]
                        if dele[r2 // 3]: continue
                        if T[r2 // 3, (r2 % 3 + 1) % 3] == a: sh += 1
                if sh > 2: continue
                if _flipped(V, T, dele, refs, ts, tc, i0, i1, p, m0): continue
                if _flipped(V, T, dele, refs, ts, tc, i1, i0, p, m1): continue
                if end + tc[i0] + tc[i1] >= cap:
                    rebuild = True; break
                V[i0, 0] = p[0]; V[i0, 1] = p[1]; V[i0, 2] = p[2]
                for a in range(10): Q[i0, a] += Q[i1, a]
                st = end
                for w in range(2):
                    iv = i0 if w == 0 else i1
                    mk = m0 if w == 0 else m1
                    for k in range(tc[iv]):
                        r = refs[ts[iv] + k]; u = r // 3; s = r % 3
                        if dele[u]: continue
                        if mk[k]:
                            dele[u] = True; live -= 1; continue
                        T[u, s] = i0; dirty[u] = True
                        for e in range(3): E[u, e] = _edge(Q, V, T[u, e], T[u, (e + 1) % 3], p)
                        E[u, 3] = min(E[u, 0], E[u, 1], E[u, 2])
                        refs[end] = r; end += 1
                ts[i0] = st; tc[i0] = end - st; tc[i1] = 0
                break
            if rebuild or live <= target: break
    keep = np.empty((live, 3), np.int32); k = 0
    for t in range(nt):
        if not dele[t]:
            keep[k, 0] = T[t, 0]; keep[k, 1] = T[t, 1]; keep[k, 2] = T[t, 2]; k += 1
    return keep[:k]


def decimate(V, F, target, weight=None, scale=1.0, maxiter=200):
    """V (n,3) metres, F quads or tris -> decimated triangles. scale = voxel size (normalises error).
    Re-run with a larger maxiter (and/or call again on the result) if it stops short of target."""
    T = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]]) if F.shape[1] == 4 else F.copy()
    if len(T) <= target:
        return V, T.astype(np.int32)
    c = V.mean(0)
    P = ((V - c) / scale).astype(np.float64)
    W = np.ones(len(V)) if weight is None else np.asarray(weight, float)
    T = _decimate(P, T.astype(np.int64), W, int(target), maxiter)
    used = np.zeros(len(P), bool); used[T.ravel()] = True
    mp = np.cumsum(used) - 1
    return (P[used] * scale + c).astype(np.float32), mp[T].astype(np.int32)


@njit(parallel=True, cache=True)
def _seg_attr(P, S, G, cnt, items, nb3, bs, org):
    """nearest segment index and t for each point"""
    idx = np.full(len(P), -1, np.int32); tt = np.zeros(len(P), np.float32); dd = np.full(len(P), 1e3, np.float32)
    for n in prange(len(P)):
        x = int((P[n, 0] - org[0]) / bs); y = int((P[n, 1] - org[1]) / bs); z = int((P[n, 2] - org[2]) / bs)
        if x < 0 or y < 0 or z < 0 or x >= nb3[0] or y >= nb3[1] or z >= nb3[2]: continue
        b = (x * nb3[1] + y) * nb3[2] + z
        for q in range(cnt[b], cnt[b + 1]):
            d, t = _seg(P[n, 0], P[n, 1], P[n, 2], S, items[q])
            if d < dd[n]: dd[n] = d; idx[n] = items[q]; tt[n] = t
    return idx, tt, dd


# ------------------------------------------------------------------ public field object
class Field:
    """segs: (n,8) [ax ay az bx by bz ra rb] or (n,12) with flatten + axis; grp: branch id per segment (sorted)."""

    def __init__(self, segs, grp, vox, k=0.006, kc=0.0, noise=(), reach=0.004, seed=0, verbose=True):
        t0 = time.time()
        S = np.asarray(segs, np.float64)
        if S.shape[1] == 8:
            S = np.hstack([S, np.ones((len(S), 1)), np.zeros((len(S), 3))])
        o = np.argsort(np.asarray(grp), kind="stable")
        self.S, self.G = S[o], np.asarray(grp, np.int64)[o]
        self.order = o
        self.vox, self.k = float(vox), float(k)
        kc = kc if kc > 0 else 1e-9
        self.kc = kc
        na = sum(a for a, f in noise)
        reach = reach + na + 2.5 * vox
        R = np.maximum(S[o][:, 6], S[o][:, 7])[:, None]
        lo = np.minimum(self.S[:, 0:3], self.S[:, 3:6]) - R
        hi = np.maximum(self.S[:, 0:3], self.S[:, 3:6]) + R
        self.bs = B * self.vox
        self.org = lo.min(0) - reach - k - 2 * vox
        self.nb3 = np.ceil((hi.max(0) + reach + k + 2 * vox - self.org) / self.bs).astype(np.int64)
        nb3 = tuple(int(x) for x in self.nb3)
        self.nb3t = nb3
        e = k + reach + self.bs * 0.0
        dummy = np.zeros(1, np.int32)
        self.cnt, self.items = _csr(lo - e, hi + e, nb3, self.bs, self.org, dummy)
        act = _activity(self.S, self.G, self.cnt, self.items, nb3, self.bs, self.org, self.k, kc, reach)
        # the centre test uses only the block's own candidates; keep neighbours of candidates' surface too
        self.blocks = np.flatnonzero(act).astype(np.int64)
        self.bid = np.full(len(act), -1, np.int32)
        self.bid[self.blocks] = np.arange(len(self.blocks), dtype=np.int32)
        amp = np.array([a for a, f in noise], np.float64); frq = np.array([f for a, f in noise], np.float64)
        self.pool = _fill(self.S, self.G, self.cnt, self.items, self.blocks, nb3, self.vox, self.org, self.k, kc, amp, frq, seed)
        if verbose:
            print(f"  field {nb3} blocks={len(self.blocks)} segs={len(S)} pool={self.pool.nbytes / 1e6:.0f}MB {time.time() - t0:.1f}s", flush=True)

    def dist(self, P):
        """field value at world points (1e3 where no data)"""
        return _sample(self.pool, self.bid, self.nb3t, ((np.asarray(P, np.float64) - self.org) / self.vox).astype(np.float64))

    def splat(self, C):
        """C (n,11): base xyz, tip xyz, r0, r1, cup_r, cup_depth, k"""
        C = np.asarray(C, np.float64)
        if not len(C): return
        R = (np.maximum(C[:, 6], C[:, 7]) + C[:, 10] + 2 * self.vox)[:, None]
        lo = np.minimum(C[:, 0:3], C[:, 3:6]) - R; hi = np.maximum(C[:, 0:3], C[:, 3:6]) + R
        cnt, items = _csr(lo, hi, self.nb3t, self.bs, self.org, np.zeros(1, np.int32))
        _splat(self.pool, self.blocks, cnt, items, self.nb3t, self.vox, self.org, C)

    def apply(self, fn, chunk=4000):
        """pool <- fn(P (n,3), d (n,)) for arbitrary vectorised edits"""
        ny, nz = self.nb3t[1], self.nb3t[2]
        g = np.stack(np.meshgrid(*[np.arange(B)] * 3, indexing="ij"), -1).reshape(-1, 3)
        for s in range(0, len(self.blocks), chunk):
            b = self.blocks[s:s + chunk]
            o = np.stack([b // (ny * nz), (b // nz) % ny, b % nz], -1) * B
            P = (o[:, None] + g[None]).reshape(-1, 3) * self.vox + self.org
            d = self.pool[s:s + chunk].reshape(-1)
            self.pool[s:s + chunk] = fn(P, d).reshape(-1, B, B, B).astype(np.float32)

    def mesh(self, relax=2):
        t0 = time.time()
        V, ids = _net_verts(self.pool, self.bid, self.blocks, self.nb3t)
        F = _net_faces(self.pool, ids, self.bid, self.blocks, self.nb3t, len(V) * 2 + 1000)
        del ids
        V = V.astype(np.float64)
        N = _project(self.pool, self.bid, self.nb3t, V, self.vox, 0.5)
        for _ in range(relax):
            _relax(V, F, N, 0.5)
            N = _project(self.pool, self.bid, self.nb3t, V, self.vox, 0.5)
        W = (V * self.vox + self.org)
        print(f"  mesh verts={len(V)} quads={len(F)} {time.time() - t0:.1f}s", flush=True)
        return W, F, N

    def seg_attr(self, P):
        i, t, d = _seg_attr(np.asarray(P, np.float64), self.S, self.G, self.cnt, self.items, self.nb3t, self.bs, self.org)
        return np.where(i >= 0, self.order[np.maximum(i, 0)], -1), t, d

    def ao(self, P, N, dists):
        """cheap SDF cavity 0 (open) .. 1 (occluded) for small distances inside the narrow band"""
        s = 0; w = 0
        for h in dists:
            d = self.dist(P + N * h)
            d = np.where(d > 500, h, d)
            s = s + np.clip((h - d) / h, 0, 1); w += 1
        return s / w


def keep_big(V, F, min_verts=200):
    """drop tiny disconnected crumbs"""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    n = len(V)
    e = np.concatenate([F[:, [i, (i + 1) % F.shape[1]]] for i in range(F.shape[1])])
    _, lab = connected_components(coo_matrix((np.ones(len(e), np.int8), (e[:, 0], e[:, 1])), shape=(n, n)), directed=False)
    c = np.bincount(lab)
    ok = c[lab] >= min_verts
    mp = np.cumsum(ok) - 1
    return V[ok], mp[F[ok[F[:, 0]]]].astype(np.int32), ok


def vnormals(V, F):
    N = np.zeros_like(V, dtype=np.float64)
    n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    for a in range(F.shape[1]):
        for x in range(3):
            N[:, x] += np.bincount(F[:, a], n[:, x], len(V))
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-20)


def icosphere(subdiv=3):
    """unit icosphere, pure numpy. returns V (n,3) float64, F (m,3) int32 triangles."""
    t = (1 + 5 ** 0.5) / 2
    V = [np.array(v, float) for v in
         [(-1, t, 0), (1, t, 0), (-1, -t, 0), (1, -t, 0), (0, -1, t), (0, 1, t), (0, -1, -t), (0, 1, -t),
          (t, 0, -1), (t, 0, 1), (-t, 0, -1), (-t, 0, 1)]]
    V = [v / np.linalg.norm(v) for v in V]
    F = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6),
         (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
    for _ in range(subdiv):
        cache = {}
        newF = []

        def mid(a, b):
            key = (a, b) if a < b else (b, a)
            if key in cache:
                return cache[key]
            v = V[a] + V[b]
            v /= np.linalg.norm(v)
            V.append(v)
            cache[key] = len(V) - 1
            return cache[key]
        for a, b, c in F:
            ab, bc, ca = mid(a, b), mid(b, c), mid(c, a)
            newF += [(a, ab, ca), (b, bc, ab), (c, ca, bc), (ab, bc, ca)]
        F = newF
    return np.array(V, np.float64), np.array(F, np.int32)


def tube_np(path, radius, sides=10, cap=True, up=None):
    """pure-numpy swept tube (duplicate of sealib.tube, kept independent of bpy)."""
    P = np.asarray(path, float)
    n = len(P)
    r = np.broadcast_to(np.asarray(radius, float), (n,))
    T = np.gradient(P, axis=0)
    T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-12
    ref = np.array(up if up is not None else ([0, 0, 1] if abs(T[0][2]) < 0.9 else [1, 0, 0]), float)
    N = np.zeros_like(P)
    N[0] = np.cross(T[0], np.cross(ref, T[0]))
    N[0] /= np.linalg.norm(N[0]) + 1e-12
    for i in range(1, n):
        v = N[i - 1] - T[i] * np.dot(N[i - 1], T[i])
        N[i] = v / (np.linalg.norm(v) + 1e-12)
    Bn = np.cross(T, N)
    a = np.linspace(0, 2 * np.pi, sides, endpoint=False)
    V = P[:, None] + r[:, None, None] * (np.cos(a)[None, :, None] * N[:, None] + np.sin(a)[None, :, None] * Bn[:, None])
    V = V.reshape(-1, 3)
    iu = np.arange(n - 1); jv = np.arange(sides)
    I, J = np.meshgrid(iu, jv, indexing="ij")
    J2 = (J + 1) % sides
    F = np.stack([I * sides + J, (I + 1) * sides + J, (I + 1) * sides + J2, I * sides + J2], -1).reshape(-1, 4)
    if cap:
        c0, c1 = len(V), len(V) + 1
        V = np.vstack([V, P[0], P[-1]])
        j = np.arange(sides); j2 = (j + 1) % sides
        F = np.vstack([F, np.stack([np.full(sides, c0), j2, j, j], -1), np.stack([np.full(sides, c1), (n - 1) * sides + j, (n - 1) * sides + j2, (n - 1) * sides + j2], -1)])
    return V, F


def broad_occlusion(V, N, P_occ, W_occ, cell=0.012, scales=(0.02, 0.05)):
    """large-scale occlusion from a blurred occupancy grid (P_occ weighted points = solid volume samples)."""
    from scipy.ndimage import gaussian_filter, map_coordinates
    lo = np.minimum(V.min(0), P_occ.min(0)) - 4 * max(scales); hi = np.maximum(V.max(0), P_occ.max(0)) + 4 * max(scales)
    n = np.ceil((hi - lo) / cell).astype(int) + 1
    g = np.zeros(n, np.float32)
    ij = ((P_occ - lo) / cell).astype(int)
    np.add.at(g, (ij[:, 0], ij[:, 1], ij[:, 2]), W_occ / cell ** 3)
    g = np.minimum(g, 1.0)
    out = 0
    for s in scales:
        b = gaussian_filter(g, s / cell)
        q = ((V + N * s * 1.2 - lo) / cell).T
        out = out + map_coordinates(b, q, order=1, mode="nearest")
    return out / len(scales)

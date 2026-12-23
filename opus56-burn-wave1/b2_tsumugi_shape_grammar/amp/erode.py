"""水で削る：高さの場 H[ix,iz]（格子間隔 cell m）に、雨粒の浸食・崩落・堆積を与える。"""
import numpy as np, numba as nb
@nb.njit(cache=True)
def _drops(H, n, seed, cell, inertia, cap, dep, ero, evap, life, hard, S, F):
    np.random.seed(seed); nx, nz = H.shape
    for _ in range(n):
        x = np.random.random() * (nx - 2); z = np.random.random() * (nz - 2); dx = 0.0; dz = 0.0; v = 1.0; w = 1.0; s = 0.0
        for t in range(life):
            i = int(x); j = int(z); a = x - i; b = z - j; h0 = H[i, j]; h1 = H[i + 1, j]; h2 = H[i, j + 1]; h3 = H[i + 1, j + 1]; gx = (h1 - h0) * (1 - b) + (h3 - h2) * b; gz = (h2 - h0) * (1 - a) + (h3 - h1) * a; h = (h0 * (1 - a) + h1 * a) * (1 - b) + (h2 * (1 - a) + h3 * a) * b
            dx = dx * inertia - gx * (1 - inertia); dz = dz * inertia - gz * (1 - inertia); l = np.sqrt(dx * dx + dz * dz)
            if l < 1e-9: break
            dx /= l; dz /= l; X = x + dx; Z = z + dz
            if X < 1 or Z < 1 or X >= nx - 2 or Z >= nz - 2: break
            I = int(X); J = int(Z); A = X - I; B = Z - J; hn = (H[I, J] * (1 - A) + H[I + 1, J] * A) * (1 - B) + (H[I, J + 1] * (1 - A) + H[I + 1, J + 1] * A) * B; dh = hn - h; c = max(-dh / cell, .005) * v * w * cap; F[i, j] += w
            if s > c or dh > 0:
                q = min(min(dh, s) if dh > 0 else (s - c) * dep, .10 * cell); s -= q; H[i, j] += q * (1 - a) * (1 - b); H[i + 1, j] += q * a * (1 - b); H[i, j + 1] += q * (1 - a) * b; H[i + 1, j + 1] += q * a * b; S[i, j] += q
            else:
                q = min((c - s) * ero, -dh * .5, .06 * cell) * (1 - hard[i, j]); s += q
                for p in range(-1, 2):
                    for r in range(-1, 2): k = .25 if p == 0 and r == 0 else (.125 if p == 0 or r == 0 else .0625); H[min(max(i + p, 0), nx - 1), min(max(j + r, 0), nz - 1)] -= q * k
                S[i, j] -= q
            v = np.sqrt(max(v * v - dh * 4 / cell, 0.01)); v = min(v, 3.0); w *= 1 - evap; x = X; z = Z
def erode(H, cell, drops=300000, seed=1, inertia=.10, cap=.55, dep=.20, ero=.30, evap=.018, life=64, hard=None):
    """雨粒の浸食。戻り値 (高さ, 堆積量, 流量)。hard=0..1 の固さ（1なら削れない＝建物の敷地を守る）"""
    H = np.ascontiguousarray(H, np.float64).copy(); S = np.zeros_like(H); F = np.zeros_like(H); _drops(H, int(drops), seed, cell, inertia, cap * cell, dep, ero, evap, life, np.zeros_like(H) if hard is None else np.ascontiguousarray(hard, np.float64), S, F); return H, S, F
@nb.njit(cache=True)
def _slump(H, t, it, hard):
    nx, nz = H.shape
    for _ in range(it):
        for i in range(1, nx - 1):
            for j in range(1, nz - 1):
                for p, q in ((1, 0), (0, 1), (-1, 0), (0, -1)):
                    d = H[i, j] - H[i + p, j + q] - t
                    if d > 0: m = d * .24 * (1 - hard[i, j]); H[i, j] -= m; H[i + p, j + q] += m
def slump(H, cell, angle=34, it=20, hard=None): """安息角より急な所を崩す"""; H = np.ascontiguousarray(H, np.float64).copy(); _slump(H, np.tan(np.radians(angle)) * cell, it, np.zeros_like(H) if hard is None else np.ascontiguousarray(hard, np.float64)); return H

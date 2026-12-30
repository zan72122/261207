"""雲の全天図。積雲を立体の濃さとして作り、朝・昼・夕の三つの太陽で光を通して焼く。python clouds.py OUT.webp
横=方位、縦=1-sqrt(仰角の sin)。RGB=三つの太陽ごとの明るさ、A=濃さ"""
import sys
import numpy as np, numba as nb
from PIL import Image
R = np.random.default_rng(11)
def tile_noise(n, f):  # くり返せる値ノイズ（なめらか）
    g = R.random((f, f, f)).astype('f4'); x = np.arange(n) / n * f; i = x.astype(int); t = x - i; t = t * t * t * (t * (t * 6 - 15) + 10); j = (i + 1) % f
    a = g[i] * (1 - t)[:, None, None] + g[j] * t[:, None, None]; a = a[:, i] * (1 - t)[None, :, None] + a[:, j] * t[None, :, None]; return a[:, :, i] * (1 - t) + a[:, :, j] * t
def worley(n, f):
    from scipy.spatial import cKDTree
    p = (np.stack(np.meshgrid(*[np.arange(f)] * 3, indexing='ij'), -1).reshape(-1, 3) + R.random((f ** 3, 3))) / f; q = np.stack(np.meshgrid(*[(np.arange(n) + .5) / n] * 3, indexing='ij'), -1).reshape(-1, 3); d, _ = cKDTree(p % 1.0, boxsize=1.0).query(q, workers=4); return np.clip(1 - d.reshape(n, n, n) * f * 1.05, 0, 1).astype('f4')
N = 96
base = sum(tile_noise(N, f) * w for f, w in ((4, .5), (8, .27), (16, .15), (32, .08))); base = (base - base.min()) / (base.max() - base.min())
wo = worley(N, 5) * .55 + worley(N, 10) * .3 + worley(N, 20) * .15; det = worley(N, 8) * .55 + worley(N, 16) * .3 + worley(N, 32) * .15
@nb.njit(fastmath=True)
def smp(v, x, y, z):
    n = v.shape[0]; x = (x % 1.0) * n; y = (y % 1.0) * n; z = (z % 1.0) * n; i = int(x) % n; j = int(y) % n; k = int(z) % n; a = x - int(x); b = y - int(y); c = z - int(z); i1 = (i + 1) % n; j1 = (j + 1) % n; k1 = (k + 1) % n
    return ((v[i, j, k] * (1 - c) + v[i, j, k1] * c) * (1 - b) + (v[i, j1, k] * (1 - c) + v[i, j1, k1] * c) * b) * (1 - a) + ((v[i1, j, k] * (1 - c) + v[i1, j, k1] * c) * (1 - b) + (v[i1, j1, k] * (1 - c) + v[i1, j1, k1] * c) * b) * a
B0, B1 = 1.0, 2.9
_c = np.sort((base[:, 35][::3, ::3].ravel() * .62)[:, None] + (base[:, 10][::3, ::3].ravel()[::-1] * .38)[:, None], 0).ravel(); print('c', np.percentile(_c, [5, 50, 65, 80, 95])); TH0 = float(np.percentile(_c, 38))
_s = wo * .7 + base * .3; SM, SD = float(_s.mean()), float(_s.std()); print('s', SM, SD)
@nb.njit(fastmath=True)
def den(base, wo, det, x, y, z, fine, TH=TH0):
    h = (y - B0) / (B1 - B0)
    if h <= 0 or h >= 1: return 0.0
    c = smp(base, x / 30.0, .37, z / 30.0) * .62 + smp(base, x / 11.0 + .3, .11, z / 11.0) * .38; cov = (c - TH) * 4.2
    if cov <= 0: return 0.0
    if cov > 1: cov = 1.0
    top = .25 + .75 * cov
    if h > top: return 0.0
    prof = min(1.0, h / .07) * (1 - (h / top) ** 2.2); s = smp(wo, x / 5.2, y / 4.4, z / 5.2) * .7 + smp(base, x / 4.1, y / 3.3, z / 4.1) * .3; d = (s - SM) / SD * .16 + cov * .66 - .62 + prof * .34
    if d <= 0: return 0.0
    if fine: d -= (1 - smp(det, x / 1.9, y / 1.9, z / 1.9)) * .30 * (1 - min(d * 2.2, 1) * .6)
    return max(d, 0.0) * min(1.0, h / .10) * 1.0
@nb.njit(parallel=True, fastmath=True)
def run(base, wo, det, suns, W, H, SS):
    out = np.zeros((H, W, 4), np.float32)
    for r in nb.prange(H):
        for c in range(W):
            v = (r + .5) / H; y = (1 - v) ** 2; y = max(y, .0016); ph = (c + .5) / W * 2 * np.pi; q = np.sqrt(1 - y * y); dx, dy, dz = q * np.cos(ph), y, q * np.sin(ph); t0, t1 = B0 / dy, B1 / dy; t1 = min(t1, t0 + 9.0)
            if t0 > 60: continue
            n = SS; ds = (t1 - t0) / n; T = 1.0; L = np.zeros(3); jit = ((c * 7 + r * 13) % 16) / 16.0
            for i in range(n):
                t = t0 + (i + jit) * ds; x, yy, z = dx * t, dy * t, dz * t; d = den(base, wo, det, x, yy, z, True)
                if d <= 0: continue
                a = np.exp(-d * ds * 12.0)
                for s in range(3):
                    od = 0.0; st = .05
                    p = .03
                    for k in range(5): od += den(base, wo, det, x + suns[s, 0] * p, yy + suns[s, 1] * p, z + suns[s, 2] * p, k < 2) * st; p += st; st *= 1.75
                    e = np.exp(-od * 4.0) * .75 + np.exp(-od * .8) * .25; pw = 1 - np.exp(-d * 9.0) * .55; L[s] += T * (1 - a) * e * pw
                T *= a
                if T < .01: break
            A = 1 - T; f = np.exp(-max(t0 - 14, 0) / 16.0)
            if A > .004:
                for s in range(3): out[r, c, s] = L[s] / A
            out[r, c, 3] = A * f
    return out
S = np.array([[.80, .44, .42], [.30, .82, .49], [-.84, .25, .48]]); S /= np.linalg.norm(S, axis=1, keepdims=True)
o = run(base.astype('f4'), wo.astype('f4'), det.astype('f4'), S, int(sys.argv[2]) if len(sys.argv) > 2 else 2048, int(sys.argv[2]) // 4 if len(sys.argv) > 2 else 512, 64)
from scipy.ndimage import gaussian_filter
w = o[..., 3:] + 1e-3; m = np.stack([gaussian_filter(o[..., k] * w[..., 0], 3, mode=('nearest', 'wrap')) / gaussian_filter(w[..., 0], 3, mode=('nearest', 'wrap')) for k in range(3)], -1); o[..., :3] = np.where(o[..., 3:] > .02, o[..., :3], m)
print('cover', (o[..., 3] > .3).mean(), 'lum', o[..., :3][o[..., 3] > .5].mean(0)); Image.fromarray((np.clip(o, 0, 1) * 255).astype('u1'), 'RGBA').save(sys.argv[1], quality=84, method=6, exact=True)

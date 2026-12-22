"""距離の場：任意の網を符号つき距離の格子にし、髪・布・水が触れて曲がるための『手触り』を与える。"""
from kit import *
from scipy.spatial import cKDTree
def bake(v, I, lo, hi, h, band=.12):
    N = normals(v, I); t = cKDTree(v); n = np.ceil((np.array(hi) - lo) / h).astype(int) + 1; ax = [lo[k] + np.arange(n[k]) * h for k in range(3)]; g = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3)
    d, i = t.query(g, k=3, distance_upper_bound=band, workers=-1); ok = np.isfinite(d[:, 0]); r = np.full(len(g), band); i = np.where(np.isfinite(d), i, i[:, :1]); i = np.where(ok[:, None], i, 0)
    s = ((g[:, None] - v[i]) * N[i]).sum(-1); sg = np.sign(s[:, 0] + .5 * s[:, 1] + .5 * s[:, 2]); pl = np.abs(s).min(1); q = np.where(d[:, 0] < 2 * h, np.minimum(d[:, 0], np.maximum(pl, d[:, 0] * .5)), d[:, 0]); r[ok] = (sg * q)[ok]
    return dict(o=np.array(lo, float), h=float(h), g=r.reshape(n).astype(np.float32))
@nb.njit(cache=True)
def samp(g, o, h, x, y, z):
    a = (x - o[0]) / h; b = (y - o[1]) / h; c = (z - o[2]) / h; nx, ny, nz = g.shape; a = min(max(a, 0.0), nx - 1.001); b = min(max(b, 0.0), ny - 1.001); c = min(max(c, 0.0), nz - 1.001)
    i = int(a); j = int(b); k = int(c); a -= i; b -= j; c -= k
    return ((g[i, j, k] * (1 - a) + g[i + 1, j, k] * a) * (1 - b) + (g[i, j + 1, k] * (1 - a) + g[i + 1, j + 1, k] * a) * b) * (1 - c) + ((g[i, j, k + 1] * (1 - a) + g[i + 1, j, k + 1] * a) * (1 - b) + (g[i, j + 1, k + 1] * (1 - a) + g[i + 1, j + 1, k + 1] * a) * b) * c
@nb.njit(cache=True)
def grad(g, o, h, x, y, z):
    e = h * .8; a = samp(g, o, h, x + e, y, z) - samp(g, o, h, x - e, y, z); b = samp(g, o, h, x, y + e, z) - samp(g, o, h, x, y - e, z); c = samp(g, o, h, x, y, z + e) - samp(g, o, h, x, y, z - e); l = np.sqrt(a * a + b * b + c * c) + 1e-12; return a / l, b / l, c / l

"""姫の髪の体積：107,040 本の糸を 2.2mm の升へ細かく刻んで入れ、6 方向＋斜め 8 方向の光の通りにくさ（光学的な深さ）から「外からどれだけ見えるか」を求める → hairvol.npz"""
from common import *; from kit import rot; import stance; from scipy.ndimage import gaussian_filter
t0 = time.time(); R0 = rot([0, 1, 0], -stance.YAW); h = read(f'{CA}/hair.tsg'); CP = h['CP']; off = h['off'].astype(np.int64); X = ((np.asarray(CP[:, :3], float) - stance.ORIGIN) @ R0.T).astype(np.float32); r = CP[:, 3]; print('r mm', np.percentile(r * 1000, [1, 50, 99]).round(4))
v = .0022; lo = X.min(0) - .035; dim = np.ceil((X.max(0) + .035 - lo) / v).astype(int); D = np.zeros(dim, np.float32); g = np.ones(len(X) - 1, bool); g[off[1:-1] - 1] = 0; a = np.flatnonzero(g); sl = np.linalg.norm(X[a + 1] - X[a], axis=1); print('segment mm', np.percentile(sl * 1000, [1, 50, 99]).round(2)); m = 5
for b in range(0, len(a), 3000000):
    i = a[b:b + 3000000]
    for j in range(m): f = (j + .5) / m; p = X[i] * (1 - f) + X[i + 1] * f; np.add.at(D, tuple(np.floor((p - lo) / v).astype(int).T), (sl[b:b + 3000000] / m * 2 * (r[i] * (1 - f) + r[i + 1] * f)).astype(np.float32))
D /= v * v; D = gaussian_filter(D, .7); print('tau/voxel', np.percentile(D[D > .001], [10, 50, 90, 99]).round(3)); tick(t0, 'density', dim)      # 1 升を横切る時の光学的な深さ
# 体（頭・首・肩）も光をさえぎる
import glob; from kit import CACHE as CC
B = np.zeros(dim, np.float32); fb = sorted(glob.glob(f'{CA}/body*.tsg'))[0]; b = read(fb); BP = ((np.asarray(b['P'], float) - stance.ORIGIN) @ R0.T).astype(np.float32); I = b['I'].astype(np.int64); c = BP[I].mean(1); k = (c > lo + .01).all(1) & (c < lo + dim * v - .01).all(1); I = I[k]; print('body tris', len(I))
E1, E2 = BP[I[:, 1]] - BP[I[:, 0]], BP[I[:, 2]] - BP[I[:, 0]]; ml = np.maximum(np.linalg.norm(E1, axis=1), np.linalg.norm(E2, axis=1)); nn = np.clip(np.ceil(ml / v * 2), 1, 8).astype(int)
for q in np.unique(nn):
    w = nn == q
    for i in range(q + 1):
        for j in range(q + 1 - i): p = BP[I[w, 0]] + E1[w] * i / q + E2[w] * j / q; o = ((p > lo) & (p < lo + dim * v)).all(1); B[tuple(np.floor((p[o] - lo) / v).astype(int).T)] = 1
tick(t0, 'body', B.sum()); H = D; D = D + B * 6
T = []
def cum(A, ax, rev): B = np.flip(A, ax) if rev else A; C = np.cumsum(B, ax) - B * .5; return np.flip(C, ax) if rev else C
for ax in range(3):
    for rv in (0, 1): T.append(np.exp(-cum(D, ax, rv)))
# 斜め 8 方向：升を 1 つずつずらしながら足す
for sx in (1, -1):
    for sy in (1, -1):
        for sz in (1, -1):
            A = np.zeros_like(D); src = D * 1.732; prev = np.zeros(dim[1:], np.float32); o = range(dim[0]) if sx > 0 else range(dim[0] - 1, -1, -1)
            for i in o:
                q = np.zeros_like(prev); q[(slice(1, None) if sy > 0 else slice(None, -1)), :] = prev[(slice(None, -1) if sy > 0 else slice(1, None)), :]; w = np.zeros_like(q); w[:, (slice(1, None) if sz > 0 else slice(None, -1))] = q[:, (slice(None, -1) if sz > 0 else slice(1, None))]; A[i] = w + src[i] * .5; prev = w + src[i]
            T.append(np.exp(-A))
T = np.stack(T); mx = T.max(0); av = T.mean(0); tick(t0, 'dirs', len(T)); np.savez(f'{TMP}/hairvol.npz', D=H, B=B, mx=mx.astype(np.float32), av=av.astype(np.float32), lo=lo, v=v)
from scipy.ndimage import map_coordinates; p = X[np.random.default_rng(1).choice(len(X), 200000)]; print('vis of pts', np.percentile(map_coordinates(mx, ((p - lo) / v - .5).T, order=1), [1, 10, 25, 50, 75, 90, 99]).round(3))

"""姫の髪の筋：殻の絵の画素ごとに、本物の糸（元の 107,040 本）の流れの向きへ細かな粒をなぞって伸ばし（線の積分）、毛の筋を絵にする。根元から毛先への色の移りも → pt_hairstreak.npz"""
from common import *; from uvtex import raster; from kit import rot; import stance; import numba as nb; from scipy.spatial import cKDTree
t0 = time.time(); R0 = rot([0, 1, 0], -stance.YAW); h = read(f'{CA}/hair.tsg'); CP = h['CP']; off = h['off'].astype(np.int64); X = ((CP[:, :3].astype(np.float32) - stance.ORIGIN.astype(np.float32)) @ R0.T.astype(np.float32)).astype(np.float32); n = len(off) - 1; ln = np.diff(off); fid = np.repeat(np.arange(n), ln); tt = (np.arange(len(X)) - off[fid]) / np.maximum(ln[fid] - 1, 1)
D = np.zeros_like(X); D[1:-1] = X[2:] - X[:-2]; D[off[:-1]] = X[off[:-1] + 1] - X[off[:-1]]; D[off[1:] - 1] = X[off[1:] - 1] - X[off[1:] - 2]; D /= np.maximum(np.linalg.norm(D, axis=1, keepdims=True), 1e-9)
z = np.load(f'{TMP}/pm_hair.npz'); V = z['P']; H = W = 2048; P, N, ok = raster(z['uv'], V, z['N'], z['I'], W, H); Q = P[ok]; k = cKDTree(V).query(X, distance_upper_bound=.012, workers=2)[0] < .012; X, D, tt = X[k], D[k], tt[k]; T = cKDTree(X); tick(t0, 'texels', len(Q), 'pts', len(X))
d, i = T.query(V, k=12, workers=2); G = D[i]; G = G * np.sign((G * G[:, :1]).sum(-1, keepdims=True) + 1e-9); G = G.mean(1); G /= np.maximum(np.linalg.norm(G, axis=1, keepdims=True), 1e-9); G = (G - z['N'] * (G * z['N']).sum(1, keepdims=True)).astype(np.float32); G /= np.maximum(np.linalg.norm(G, axis=1, keepdims=True), 1e-9); KV = cKDTree(V)
@nb.njit(parallel=True)
def noise(q, c, sd):
    o = np.empty(len(q), np.float32)
    for a in nb.prange(len(q)):
        x, y, z_ = q[a, 0] / c + 1000., q[a, 1] / c + 1000., q[a, 2] / c + 1000.; ix, iy, iz = int(x), int(y), int(z_); fx, fy, fz = x - ix, y - iy, z_ - iz; s = 0.
        for u in range(8):
            jx, jy, jz = ix + (u & 1), iy + (u >> 1 & 1), iz + (u >> 2); w = (fx if u & 1 else 1 - fx) * (fy if u >> 1 & 1 else 1 - fy) * (fz if u >> 2 else 1 - fz); k = (jx * 73856093) ^ (jy * 19349663) ^ (jz * 83492791) ^ (sd * 2654435761); k = (k ^ (k >> 13)) * 1274126177 & 0xffffffff; k ^= k >> 16; s += w * ((k & 0xffff) / 65535. - .5)
        o[a] = s
    return o
out = {}
for nm, c, st, m in (('s1', .0008, .0014, 16), ('s2', .0024, .0030, 14)):
    acc = np.zeros(len(Q), np.float32)
    for sg in (1, -1):
        q = Q.copy(); prev = None
        for a in range(m):
            _, j = KV.query(q, workers=3); g = G[j] * sg if prev is None else G[j] * np.sign((G[j] * prev).sum(1, keepdims=True) + 1e-9); prev = g; q = q + g * st; _w = 1 - a / m; acc += noise(q, c, 7 if nm == 's1' else 11) * _w
    out[nm] = acc / acc.std(); tick(t0, nm)
_, i = T.query(Q[::1], workers=3); F = lambda x: (lambda o: (o.__setitem__(ok, x), o)[1])(np.zeros((H, W), np.float32)); np.savez(f'{TMP}/pt_hairstreak.npz', s1=F(out['s1']), s2=F(out['s2']), t=F(tt[i]), ok=ok); tick(t0, 'done')

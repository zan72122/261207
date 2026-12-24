"""UV と面のテクスチャ：xatlas で展開 → 画素ごとの位置・法線 → 焼き込み → 粒均し → すき間の塗り広げ"""
from common import *
import numba as nb
def unwrap(P, N, C, I, res=2048, pad=4, texels=None, **kw):
    import xatlas
    a = xatlas.Atlas(); a.add_mesh(np.ascontiguousarray(P, np.float32), np.ascontiguousarray(I, np.uint32), np.ascontiguousarray(N, np.float32)); po = xatlas.PackOptions(); po.padding = pad; po.resolution = res; po.bilinear = True; po.create_image = False
    if texels: po.texels_per_unit = texels
    co = xatlas.ChartOptions()
    for k, v in kw.items(): setattr(co, k, v)
    a.generate(chart_options=co, pack_options=po); vm, J, uv = a[0]; print('xatlas charts', a.chart_count, 'atlas', a.width, a.height, 'util', round(float(a.utilization), 3), 'verts', len(vm), flush=True); return P[vm], N[vm], C[vm], J.astype(np.int64), uv
def smooth_for_uv(P, I, it=20):
    """展開用の下敷き：毛穴やしわで島が細切れにならないよう、位置だけ均した写し"""
    from scipy.sparse import coo_matrix
    from kit import normals
    q = np.round(P / 1e-6).astype(np.int64); _, f, r = np.unique(q, axis=0, return_index=True, return_inverse=True); r = r.ravel(); X = P[f].astype(float); J = r[I]; E = np.concatenate([J[:, [0, 1]], J[:, [1, 2]], J[:, [2, 0]]]); E = np.unique(np.sort(E, 1), axis=0); A = coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(len(X),) * 2).tocsr(); d = np.maximum(np.asarray(A.sum(1)), 1)
    for _ in range(it): X = X + .6 * (A @ X / d - X)
    return X[r].astype(np.float32), normals(X, J)[r].astype(np.float32)
@nb.njit(cache=True)
def _rast(uv, P, N, I, W, H, oP, oN, oT, over):
    for t in range(len(I)):
        a, b, c = I[t]; x0, y0 = uv[a, 0] * W, uv[a, 1] * H; x1, y1 = uv[b, 0] * W, uv[b, 1] * H; x2, y2 = uv[c, 0] * W, uv[c, 1] * H; d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(d) < 1e-12: continue
        xa = max(int(np.floor(min(x0, x1, x2) - over)), 0); xb = min(int(np.ceil(max(x0, x1, x2) + over)), W - 1); ya = max(int(np.floor(min(y0, y1, y2) - over)), 0); yb = min(int(np.ceil(max(y0, y1, y2) + over)), H - 1); s = 1.0 / d
        ex = over * max(abs(y1 - y2) + abs(x1 - x2), abs(y2 - y0) + abs(x2 - x0), abs(y0 - y1) + abs(x0 - x1)) * abs(s)
        for y in range(ya, yb + 1):
            for x in range(xa, xb + 1):
                px, py = x + .5, y + .5; w1 = ((px - x0) * (y2 - y0) - (x2 - x0) * (py - y0)) * s; w2 = ((x1 - x0) * (py - y0) - (px - x0) * (y1 - y0)) * s; w0 = 1 - w1 - w2; m = min(w0, w1, w2)
                if m < -ex: continue
                if oT[y, x] >= 0 and m < 0: continue
                if m < 0: w0 = max(w0, 0.); w1 = max(w1, 0.); w2 = max(w2, 0.); q = w0 + w1 + w2; w0 /= q; w1 /= q; w2 /= q
                oT[y, x] = t if m >= 0 else max(oT[y, x], 0)
                for k in range(3): oP[y, x, k] = P[a, k] * w0 + P[b, k] * w1 + P[c, k] * w2; oN[y, x, k] = N[a, k] * w0 + N[b, k] * w1 + N[c, k] * w2
def raster(uv, P, N, I, W, H, over=.75):
    oP = np.zeros((H, W, 3), np.float32); oN = np.zeros((H, W, 3), np.float32); oT = np.full((H, W), -1, np.int64); _rast(np.asarray(uv, np.float64), np.asarray(P, np.float64), np.asarray(N, np.float64), np.asarray(I, np.int64), W, H, oP, oN, oT, over); return oP, oN / np.maximum(np.linalg.norm(oN, axis=-1, keepdims=True), 1e-9), oT >= 0
def dilate(img, mask, it=24):
    from scipy.ndimage import distance_transform_edt
    i = distance_transform_edt(~mask, return_distances=False, return_indices=True); return img[i[0], i[1]]
def denoise(c, a, n):
    import oidn_run
    return oidn_run.run(np.ascontiguousarray(c, np.float32), np.ascontiguousarray(np.clip(a, 0, 1), np.float32), np.ascontiguousarray(n, np.float32), True)
def texbake(s, uv, P, N, I, W, H, spp, texel, lift=.004, reach=.03, tag='tex', dn=True, blend=.0):
    """戻り値 dict(c, s, a, m=有効, k=当たりの割合) すべて (H,W,…)"""
    oP, oN, M = raster(uv, P, N, I, W, H); r = bake(s, oP[M], oN[M], spp, texel * .6, lift, reach, tag); F = lambda x, k: (lambda o: (o.__setitem__(M, x), o)[1])(np.zeros((H, W, k) if k > 1 else (H, W), np.float32)); ok = np.zeros((H, W), bool); ok[M] = r['k'] > 0; c, su, al = F(r['c'], 3), F(r['s'], 3), F(r['a'], 3); k = F(np.minimum(r['k'] / spp, 1), 1); c, su, al = [dilate(x, ok) for x in (c, su, al)]
    if dn: d = denoise(c, al, oN); c = d * (1 - blend) + c * blend; su = denoise(su, al, oN)
    return dict(c=c, s=su, a=al, m=M, ok=ok, k=k, P=oP, N=oN)

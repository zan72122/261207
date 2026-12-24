"""敷地の規則: 見える高さの表・崖の前面・等高線の道・通り道の探索・盆地の水位"""
import math, numpy as np
from scipy import ndimage as nd
from core import terrain as TR
from render.shots import sight
CAM = np.array([3., -61., 9.6]); _S = None
def mc(M, i, j): i, j = np.broadcast_arrays(np.asarray(i, float), np.asarray(j, float)); return nd.map_coordinates(M, [np.atleast_1d(i), np.atleast_1d(j)], order=1, mode='nearest').reshape(i.shape)[()]
def need(x, y):
    """全景カメラからその地点が見え始めるのに要る高さ（地面から m）"""
    global _S
    if _S is None:
        T = TR.load(); az = np.linspace(9, 62, 531); d = np.concatenate([np.arange(16, 400, 3), np.arange(400, 1100, 5), np.arange(1100, 2700, 12)]); A, D = np.meshgrid(az, d, indexing='ij'); X, Y = TR.bearing(A, D); _S = (az, d, np.maximum.accumulate((T.height(X, Y) - CAM[2]) / D, 1))
    az, d, M = _S; x, y = np.asarray(x, float), np.asarray(y, float); a = np.degrees(np.arctan2(x - CAM[0], y - CAM[1])); q = np.hypot(x - CAM[0], y - CAM[1]); i = np.interp(a, az, np.arange(len(az))); j = np.interp(q, d, np.arange(len(d))); return np.maximum(mc(M, i, j) * q + CAM[2] - TR.load().height(x, y), 0)
def azd(x, y): return math.degrees(math.atan2(x - CAM[0], y - CAM[1])), math.hypot(x - CAM[0], y - CAM[1])
class Cliff:
    """方位×距離の格子で崖の面を読む"""
    def __init__(s, a0=18.8, a1=28.6, d0=2240, d1=2640):
        s.az = np.arange(a0, a1, .02); s.d = np.arange(d0, d1, 4.); A, D = np.meshgrid(s.az, s.d, indexing='ij'); X, Y = TR.bearing(A, D); s.H = TR.load().height(X, Y); s.C = np.maximum.accumulate(s.H, 1)
    def front(s, z):
        """各方位で、手前から見て初めて高さ z に届く距離"""
        k = np.argmax(s.C >= z, 1); ok = s.C[:, -1] >= z; k0 = np.maximum(k - 1, 0); i = np.arange(len(s.az)); h0, h1 = s.C[i, k0], s.C[i, k]; t = np.clip((z - h0) / np.maximum(h1 - h0, 1e-3), 0, 1); return np.where(ok, s.d[k0] + 4. * t * (k > 0), np.nan)
    def env(s, z, w=14., sm=9.):
        """谷を埋めた道の線（手前側の包絡）"""
        f = s.front(z); f = np.where(np.isnan(f), np.nanmax(f), f); m = 2430 * math.radians(.02); e = nd.gaussian_filter1d(nd.minimum_filter1d(f, max(3, int(w / m))), sm / m)
        for _ in range(3): e = nd.gaussian_filter1d(np.minimum(e, f), sm / m * .5)  # 岩に潜る所は手前へ寄せ直す
        return np.minimum(e, f), f
    def at(s, arr, az): return np.interp(az, s.az, arr)
def yaw_of(fx, fy): return math.degrees(math.atan2(fx, -fy))  # 正面 -y が向く水平方向 (fx,fy) → yaw
def route(x0, y0, x1, y1, step, a, b, keep=None, k=.17):
    """斜面をきらう通り道（最小費用路）。a,b は始点と終点"""
    from skimage.graph import route_through_array
    T = TR.load(); x, y = np.arange(x0, x1, step), np.arange(y0, y1, step); X, Y = np.meshgrid(x, y, indexing='ij'); H = T.height(X, Y); g = np.hypot(*np.gradient(H, step)); c = 1 + (g / k) ** 2 * 3 + (0 if keep is None else keep(X, Y)); ij = lambda p: (int(np.clip((p[0] - x0) / step, 0, len(x) - 1)), int(np.clip((p[1] - y0) / step, 0, len(y) - 1))); p, _ = route_through_array(c, ij(a), ij(b), fully_connected=True, geometric=True); p = np.array(p, float); q = np.stack([x[0] + p[:, 0] * step, y[0] + p[:, 1] * step], -1); s = max(1., 14. / step); return np.stack([nd.gaussian_filter1d(q[:, i], s, mode='nearest') for i in (0, 1)], -1)
def basin(x0, y0, x1, y1, step=4., mind=.3, score=None):
    """閉じた窪地を水位で探す。戻り値 (水位, マスク関数用の X,Y,H, マスク, 中心)"""
    from skimage.morphology import reconstruction; from skimage.measure import label, regionprops
    x, y = np.arange(x0, x1, step), np.arange(y0, y1, step); X, Y = np.meshgrid(x, y, indexing='ij'); H = TR.load().height(X, Y).astype(float); s = H.copy(); s[1:-1, 1:-1] = H.max(); W = reconstruction(s, H, method='erosion'); L = label(W - H > mind); best = []
    for q in regionprops(L): i, j = q.coords[:, 0], q.coords[:, 1]; best.append((score(q.area * step * step, float((W - H)[i, j].max()), X[i, j].mean(), Y[i, j].mean()), q.label))
    k = max(best)[1]; m = L == k; return float(W[m].max()), X, Y, H, m, (float(X[m].mean()), float(Y[m].mean()))
def flats(Z, r, box, n, rad=5., smax=7., mind=30., occ=(), pref=None, tries=2500):
    """平らで離れた敷地を投下して選ぶ"""
    x, y = r.uniform(box[0], box[2], tries), r.uniform(box[1], box[3], tries); a = np.arange(8) * np.pi / 4; h = np.stack([Z.h(x + rad * math.cos(t), y + rad * math.sin(t)) for t in a], -1); s = h.max(-1) - h.min(-1); sc = s / (2 * rad) + (0 if pref is None else pref(x, y)); out = list(occ); res = []
    for i in np.argsort(sc):
        if s[i] / (2 * rad) > math.tan(math.radians(smax)): continue
        if all(math.hypot(x[i] - q[0], y[i] - q[1]) > max(mind, q[2]) for q in out): out.append((x[i], y[i], mind)); res.append((float(x[i]), float(y[i])))
        if len(res) >= n: break
    return res

"""S6 の共通の道具：段（stage）ごとの袋、潮の向き、カメラの画面座標、束の合成。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import pickle, time
from world.layout import *
from world.palette import *
TIDE = norm(np.array([-.80, 0, .60]))            # 潮の流れ：右奥から左手前へ（姫の髪・裾と同じ向き）
EYE = np.array(CAMS['wide']['pos'], float); _f = norm(np.array(CAMS['wide']['look'], float) - EYE); _r = norm(np.cross(_f, [0, 1., 0])); _u = np.cross(_r, _f); _t = np.tan(np.radians(CAMS['wide']['fov'] / 2))
def screen(P):
    """世界座標 → 全景の画面座標（0..1100, 0..688）と奥行き"""
    q = np.asarray(P, float) - EYE; z = q @ _f; return 550 + (q @ _r) / z / _t * 344, 344 - (q @ _u) / z / _t * 344, z
def unscreen(x, y, d):
    """全景の画面座標（1100×688 の画素）と目からの距離 → 世界座標"""
    x, y, d = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float), np.asarray(d, float)); v = norm(_f + ((x - 550) / 344 * _t)[..., None] * _r + ((344 - y) / 344 * _t)[..., None] * _u); return EYE + v * d[..., None]
def basis(T, up=(0, 1, 0), roll=None):
    """進行方向 T(n,3) を +z、背を +y にする回転の列 (n,3,3)。roll=傾き(rad)"""
    T = norm(T); U = np.broadcast_to(np.asarray(up, float), T.shape); X = norm(np.cross(U, T)); Y = np.cross(T, X)
    if roll is not None: c, s = np.cos(roll)[:, None], np.sin(roll)[:, None]; X, Y = X * c + Y * s, Y * c - X * s
    return np.stack([X, Y, T], -1)
def place(P, R, s=1.0): s = np.broadcast_to(np.asarray(s, float).reshape(-1, 1, 1) if np.ndim(s) else np.asarray(s, float), (len(P), 1, 1)); return np.concatenate([R * s, np.asarray(P, float)[:, :, None]], -1)
def lathe_like(path, R, prof, n): """線に沿う断面の網。prof(t,ang)->(横,縦) の倍率"""
import numba as nb
@nb.njit(cache=True)
def _bins(P, I, nx, nz, c):
    st = np.zeros(nx * nz + 1, np.int64)
    for ps in range(2):
        if ps == 1: st = np.cumsum(st); ad = np.empty(st[-1], np.int32); fl = st.copy()
        for f in range(len(I)):
            a, b, d = P[I[f, 0]], P[I[f, 1]], P[I[f, 2]]; x0 = int((min(a[0], b[0], d[0]) + 1000) / c); x1 = int((max(a[0], b[0], d[0]) + 1000) / c); z0 = int((min(a[2], b[2], d[2]) + 1400) / c); z1 = int((max(a[2], b[2], d[2]) + 1400) / c)
            for i in range(max(x0, 0), min(x1, nx - 1) + 1):
                for j in range(max(z0, 0), min(z1, nz - 1) + 1):
                    k = i * nz + j
                    if ps == 0: st[k + 1] += 1
                    else: ad[fl[k]] = f; fl[k] += 1
    return st, ad
@nb.njit(cache=True)
def _hit(P, I, st, ad, nx, nz, c, X, Z, H):
    for q in range(len(X)):
        i = int((X[q] + 1000) / c); j = int((Z[q] + 1400) / c); best = -1e9
        if i < 0 or j < 0 or i >= nx or j >= nz: continue
        for t in range(st[i * nz + j], st[i * nz + j + 1]):
            a, b, d = P[I[ad[t], 0]], P[I[ad[t], 1]], P[I[ad[t], 2]]; e = (b[0] - a[0]) * (d[2] - a[2]) - (d[0] - a[0]) * (b[2] - a[2])
            if abs(e) < 1e-12: continue
            u = ((X[q] - a[0]) * (d[2] - a[2]) - (d[0] - a[0]) * (Z[q] - a[2])) / e; v = ((b[0] - a[0]) * (Z[q] - a[2]) - (X[q] - a[0]) * (b[2] - a[2])) / e
            if u >= -1e-5 and v >= -1e-5 and u + v <= 1.00001: best = max(best, a[1] + u * (b[1] - a[1]) + v * (d[1] - a[1]))
        if best > -1e8: H[q] = best
    return H
_SB = None
def stick(x, z):
    """実際に彫った海底の網の高さ（三角形を平面へ投じて引く）。小物・株を浮かせも埋もれさせもしないため"""
    global _SB
    x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); h = ground(x, z)
    if not os.path.exists(path('s6_seabed')): return h
    if _SB is None: d = load('s6_seabed'); P, I = d['P'].astype(np.float64), d['I'].astype(np.int64); _SB = (P, I) + _bins(P, I, 800, 760, 2.5)
    P, I, st, ad = _SB; return _hit(P, I, st, ad, 800, 760, 2.5, x.ravel().copy(), z.ravel().copy(), h.ravel().copy()).reshape(x.shape)
_TD, _SG = {}, None
def near(x, z, who='all'):
    """他区画の足元（touch.npz の 1m 升）までの水平距離 m"""
    from scipy.ndimage import distance_transform_edt, map_coordinates
    if who not in _TD: T = np.unpackbits(np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'touch.npz'))[who])[:3800000].reshape(2000, 1900).astype(bool); _TD[who] = distance_transform_edt(~T).astype(np.float32) if T.any() else np.full(T.shape, 999., np.float32)
    x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); return map_coordinates(_TD[who], [(x + 999.5).ravel(), (z + 1399.5).ravel()], order=1, mode='nearest').reshape(x.shape)
def steep(x, z):
    """地面の勾配（格子 2.5m の表を引く）"""
    global _SG
    from scipy.ndimage import map_coordinates, gaussian_filter
    if _SG is None: import world.layout as L; H = gaussian_filter(L._grid().astype(float), .5); a, b = np.gradient(H, CELL); _SG = np.hypot(a, b).astype(np.float32)
    x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); return map_coordinates(_SG, [((x - LO[0]) / CELL).ravel(), ((z - LO[1]) / CELL).ravel()], order=1, mode='nearest').reshape(x.shape)
LY = (1.9, .62)                                                                           # 地層の厚さ m：大きい層と細い層
PLAZA = (-20.3, 64.6, 9.5)                                                                 # 参道の端の円い広場と帆立の門（S1）。この円には何も置かず、砂も盛らない
def apron(x, z):
    """広場の階段の下り口 (-22.4,72) から先 6m の空き地の中心線までの距離（この 2m 以内は砂だけ）"""
    a, d = np.array([-22.4, 71.]), np.array([-1.7, 6.9]); x, z = np.asarray(x, float), np.asarray(z, float); t = np.clip(((x - a[0]) * d[0] + (z - a[1]) * d[1]) / (d @ d), 0, 1); return np.hypot(x - a[0] - t * d[0], z - a[1] - t * d[1])
_BAND = np.array([[.865, .050, 42], [.775, .062, 330], [.83, .046, 200], [.90, .035, 70], [.80, .075, 18], [.785, .055, 290], [.855, .055, 165]])
def layer(x, z, h):
    """地層の座標（m）。ゆるく波打ち、少し傾く。海底の網も、置く岩棚も同じ層の色と段を使う"""
    x, z, h = (np.asarray(q, float) for q in (x, z, h)); return h + 1.5 * fbm(np.stack([x, h, z], 1), 1 / 22., 3, 51).astype(float) + .025 * x
def hash1(i, k=0): return (np.sin(i * 12.9898 + k * 4.1) * 43758.5453) % 1
def band(ly):
    """層の色 (L, C, 色相)：大きい層の札を細い層が 3 割だけ揺らす"""
    a, b = _BAND[(hash1(np.floor(ly / LY[0])) * 7).astype(int)], _BAND[(hash1(np.floor(ly / LY[1]), 3) * 7).astype(int)]; return a[:, 0] * .72 + b[:, 0] * .28, a[:, 1] * .75 + b[:, 1] * .25, a[:, 2]
_RIM = {}
def rim(file):
    """部品の裾の輪：方位48等分ごとの、いちばん低い点（下から1割の高さの中で選ぶ）"""
    if file not in _RIM:
        P = load(file)['P'].astype(float); y0, y1 = P[:, 1].min(), P[:, 1].max(); P = P[P[:, 1] < y0 + .10 * (y1 - y0)]; c = P.mean(0); a = ((np.arctan2(P[:, 0] - c[0], P[:, 2] - c[2]) / (2 * np.pi) % 1) * 48).astype(int); o = np.lexsort((P[:, 1], a)); _RIM[file] = P[o[np.unique(a[o], return_index=True)[1]]]
    return _RIM[file]
def gap(file, M): W_ = xf(rim(file), M); return W_, W_[:, 1] - stick(W_[:, 0], W_[:, 2])
def settle(file, M, bury=.05, slope=.55):
    """大きな物を斜面へ据える：裾の下の地面へ平面を当てて鉛直に剪断し（柱や峰は立ったまま、裾だけ斜面に沿う）、残る隙間は沈めて埋める"""
    M = M.copy(); W_, q = gap(file, M); X = np.c_[np.ones(len(W_)), W_[:, [0, 2]] - M[[0, 2], 3]]; b = np.linalg.lstsq(X, W_[:, 1] - q, rcond=None)[0][1:]; b = b * min(1, slope / max(np.hypot(*b), 1e-9)); M[1, :3] += b[0] * M[0, :3] + b[1] * M[2, :3]; M[1, 3] -= max(0., float(gap(file, M)[1].max()) + bury); return M
class Stage:
    """段：一つの主題（海底・魚・海藻…）が作った袋を保存し、後で合わせる"""
    def __init__(s, name): s.name = name; s.b = Bag('s6', name); s.t = time.time()
    def save(s): pickle.dump(dict(parts=s.b.parts, buf=s.b.buf, objs=s.b.objs, log=s.b.log, mats=s.b.mats), open(os.path.join(CACHE, f's6_stage_{s.name}.pkl'), 'wb')); print(f'  段 {s.name}: {time.time() - s.t:.1f}s', flush=True)
def merge(names):
    b = Bag('s6', '海底・海藻林・泳ぐ者・海山'); 
    for n in names:
        f = os.path.join(CACHE, f's6_stage_{n}.pkl')
        if not os.path.exists(f): continue
        q = pickle.load(open(f, 'rb')); b.parts.update(q['parts']); b.objs += q['objs']; b.mats.update(q['mats'])
        for k, v in q['buf'].items(): b.buf.setdefault(k, []).extend(v)
        for k, v in q['log'].items(): b.log[k] = (max(b.log.get(k, 0), v) if '深さ' in k else b.log.get(k, 0) + v)
    return b

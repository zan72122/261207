"""多層の高さ場。細かい層ほど上に重なり、縁で下の層へなめらかに溶ける。全ての配置と描画はこの1つの関数 H(x,y) を見る。
 座標: x=東, y=北, z=上（m）。原点は泉の中心、水面が z=0。"""
import numpy as np, os
from concurrent.futures import ThreadPoolExecutor
from core.paths import cache
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def _cub(f):
    f2 = f * f; f3 = f2 * f; return (-.5 * f3 + f2 - .5 * f, 1.5 * f3 - 2.5 * f2 + 1, -1.5 * f3 + 2 * f2 + .5 * f, .5 * f3 - .5 * f2)
def sample(a, x, y, wrap=False, cubic=True):
    """a[i,j] を格子座標 (x,y) で読む"""
    i = np.floor(x).astype(np.int64); j = np.floor(y).astype(np.int64); u = (x - i).astype(np.float32); v = (y - j).astype(np.float32); n, m = a.shape
    I = (lambda k: (i + k) % n) if wrap else (lambda k: np.clip(i + k, 0, n - 1)); J = (lambda k: (j + k) % m) if wrap else (lambda k: np.clip(j + k, 0, m - 1))
    if not cubic: return (a[I(0), J(0)] * (1 - u) + a[I(1), J(0)] * u) * (1 - v) + (a[I(0), J(1)] * (1 - u) + a[I(1), J(1)] * u) * v
    wu, wv = _cub(u), _cub(v); JJ = [J(k - 1) for k in range(4)]; r = 0
    for p in range(4):
        ip = I(p - 1); r = r + wu[p] * sum(wv[q] * a[ip, JJ[q]] for q in range(4))
    return r
class Patch:
    def __init__(s, x0, y0, dx, h, fade, **ch): s.x0, s.y0, s.dx, s.h, s.fade, s.ch = x0, y0, dx, h.astype(np.float32), fade, ch
    def weight(s, x, y):
        gx, gy = (x - s.x0) / s.dx, (y - s.y0) / s.dx; n, m = s.h.shape; d = np.minimum(np.minimum(gx, n - 1 - gx), np.minimum(gy, m - 1 - gy)) * s.dx; return smooth(0, s.fade, d)
class Terrain:
    def __init__(s, base, patches, rocks=(), stamps=(), ground=None): s.ground = ground; s.base, s.patches, s.rocks, s.stamps = base, patches, list(rocks), list(stamps)
    def _h(s, x, y):
        top = np.zeros(x.shape, bool); W = [p.weight(x, y) for p in s.patches]; 
        cover = np.zeros(x.shape, bool)
        for w in W: cover |= w >= 1
        z = np.zeros(x.shape, np.float32); m = ~cover
        if m.any(): z[m] = s.base(x[m], y[m])
        for k, (p, w) in enumerate(zip(s.patches, W)):
            hid = np.zeros(x.shape, bool)
            for w2 in W[k + 1:]: hid |= w2 >= 1
            m = (w > 0) & ~hid
            if m.any(): z[m] = z[m] * (1 - w[m]) + w[m] * sample(p.h, (x[m] - p.x0) / p.dx, (y[m] - p.y0) / p.dx)
        for (cx, cy, c, sn, R, ox, dx, D, g) in s.stamps:  # MPM の崩れ跡の刻印（局所座標 u=斜面の下り向き）
            m = (x - cx) ** 2 + (y - cy) ** 2 < R * R
            if m.any(): a, b = x[m] - cx, y[m] - cy; u, v = (a * c + b * sn) / dx + ox, (-a * sn + b * c) / dx + D.shape[1] / 2; ok = (u > 0) & (v > 0) & (u < D.shape[0] - 1) & (v < D.shape[1] - 1); q = np.zeros(a.shape, np.float32); q[ok] = sample(D, u[ok], v[ok], cubic=False); z[m] += q * g
        for p in s.rocks:  # 岩: 砂の面に吹き寄せの増減を足し、岩肌が上に出る所は岩
            w = p.weight(x, y); m = w > 0
            if m.any(): gx, gy = (x[m] - p.x0) / p.dx, (y[m] - p.y0) / p.dx; z[m] = np.maximum(z[m] + w[m] * sample(p.ch['drift'], gx, gy), sample(p.h, gx, gy) * w[m] - 200 * (1 - w[m]))
        return s.ground.cut(x, y, z) if s.ground else z
    def rock(s, x, y, z):
        """岩が表に出ている度合い 0..1"""
        x, y, z = np.broadcast_arrays(np.atleast_1d(x).astype(float), np.atleast_1d(y).astype(float), np.atleast_1d(z).astype(float)); r = np.zeros(x.shape, np.float32)
        for p in s.rocks:
            w = p.weight(x, y); m = w > .5
            if m.any(): r[m] = np.maximum(r[m], smooth(-.45, -.05, sample(p.h, (x[m] - p.x0) / p.dx, (y[m] - p.y0) / p.dx) - z[m]))
        return r
    def height(s, x, y):
        x = np.asarray(x, np.float64); y = np.asarray(y, np.float64); sh = np.broadcast(x, y).shape; x, y = np.broadcast_to(x, sh).ravel(), np.broadcast_to(y, sh).ravel()
        if x.size < 200000: return s._h(x, y).reshape(sh)
        if s.ground: s.ground.build()
        n = 24; ix = np.array_split(np.arange(x.size), n)
        with ThreadPoolExecutor(4) as e: r = list(e.map(lambda k: s._h(x[k[0]:k[-1] + 1], y[k[0]:k[-1] + 1]), ix))
        return np.concatenate(r).reshape(sh)
    def normal(s, x, y, e=.25):
        gx = (s.height(np.asarray(x) + e, y) - s.height(np.asarray(x) - e, y)) / (2 * e); gy = (s.height(x, np.asarray(y) + e) - s.height(x, np.asarray(y) - e)) / (2 * e)
        n = np.stack([-gx, -gy, np.ones_like(gx)], -1); return n / np.linalg.norm(n, axis=-1, keepdims=True)
    def slope_deg(s, x, y, e=.5): return np.degrees(np.arccos(np.clip(s.normal(x, y, e)[..., 2], -1, 1)))
    def channel(s, name, x, y, default=0.):
        """湿り・堆積などの重ね合わせ（ある層にだけ存在する）"""
        x = np.asarray(x, np.float64); y = np.asarray(y, np.float64); z = np.full(np.broadcast(x, y).shape, default, np.float32); b = getattr(s, 'bch', {}).get(name); z = z if b is None else np.broadcast_to(b(x, y), z.shape).astype(np.float32).copy()
        for p in s.patches:
            if name in p.ch:
                w = p.weight(x, y); m = w > 0
                if m.any(): a = p.ch[name]; k = p.h.shape[0] / a.shape[0]; z[m] = z[m] * (1 - w[m]) + w[m] * sample(a, (x[m] - p.x0) / (p.dx * k), (y[m] - p.y0) / (p.dx * k), cubic=False)
        if name == 'slide':  # 崩れ跡の刻印: 溜まった舌は新しい明るい砂、えぐれた所は下の暗い粒
            for (cx, cy, c, sn, R, ox, dx, D, g) in s.stamps:
                m = (x - cx) ** 2 + (y - cy) ** 2 < 4 * R * R
                if m.any(): a, b = x[m] - cx, y[m] - cy; u, v = (a * c + b * sn) / (dx * 1.9) + ox, (-a * sn + b * c) / dx + D.shape[1] / 2; ok = (u > 0) & (v > 0) & (u < D.shape[0] - 1) & (v < D.shape[1] - 1); q = np.zeros(a.shape, np.float32); q[ok] = sample(D, u[ok], v[ok], cubic=False) * g; k = v * dx; q *= np.clip(.55 + .9 * np.sin(k * 2.3 / g + cx) * np.sin(k * .9 / g + cy), .1, 1.4); z[m] = np.maximum(z[m] + 3.2 * q, np.minimum(z[m], .2))  # 色は形より長く下へ引き、斜面に沿った筋に割る（遠目に楕円の斑に見せない）
        return s.ground.channel(name, x, y, z) if s.ground else z
# ---- 泉の形: 大円から小円を引いた三日月 ----
R0, C0 = 34.0, (0.0, 0.0); R1, C1 = 29.0, (0.0, 12.5)
def _wob(x, y): return .9 * np.sin(x * .19 + 1.3) * np.cos(y * .23 + .4) + .5 * np.sin(x * .41 + y * .33) + .25 * np.sin(x * .93 - y * .71 + 2.)
def shore(x, y):
    """水ぎわまでの符号つき距離（負=水の中）。凹凸つき"""
    a = np.hypot(x - C0[0], y - C0[1]) - R0; b = R1 - np.hypot(x - C1[0], y - C1[1]); k = 4.0; h = np.clip(.5 + .5 * (a - b) / k, 0, 1); d = b * (1 - h) + a * h + k * h * (1 - h); return d + _wob(x, y) * .75
CITY = (163.0, 1245.0)      # 塔の都の中心
SUN_AZ, SUN_EL = 80.0, 10.5  # 方位は北から東回り
_T = None
def load(force=False):
    global _T
    if _T is not None and not force: return _T
    d3 = np.load(cache('dunes_L3.npz')); d4 = np.load(cache('dunes_L4.npz') if os.path.exists(cache('dunes_L4.npz')) else cache('dunes_L3.npz')); o = np.load(cache('layout.npz')); h3, h4 = d3['h'], d4['h']; dx3, dx4 = float(d3['dx']), float(d4['dx']); ox, oy = o['off3']; sk = np.load(cache('skin_L3.npz')) if os.path.exists(cache('skin_L3.npz')) else None; h3 = h3 if sk is None else sk['h']; n3 = h3.shape[0]; n4 = h4.shape[0]
    def base(x, y):
        r = np.hypot(x, y); a = sample(h3, x / dx3 + ox, y / dx3 + oy, wrap=True); g = smooth(2200, 6500, r)
        far = sample(h4, x / dx4 + n4 * .37, y / dx4 + n4 * .61, wrap=True); return (a * (1 - .25 * g) + 3.0 + g * (.72 * far - 20)).astype(np.float32)
    bch = {} if sk is None else {k: (lambda x, y, a=sk[k]: sample(a, x / dx3 + ox, y / dx3 + oy, wrap=True, cubic=False) * smooth(6500, 2200, np.hypot(x, y))) for k in ('slide', 'streak')}  # 外海の滑落面と風の筋
    P = []
    for n in ('C', 'N2', 'N1', 'P'):
        f = cache(f'patch_{n}.npz')
        if os.path.exists(f): d = np.load(f); P.append(Patch(float(d['x0']), float(d['y0']), float(d['dx']), d['h'], float(d['fade']), **{k: d[k] for k in d.files if k not in ('x0', 'y0', 'dx', 'h', 'fade')}))
    f = cache('blown.npz')
    if os.path.exists(f):
        for p in P:
            if abs(p.dx - .95) < .01: q = np.load(f)['dep']; p.ch['dep'] = q if q.shape == p.h.shape else p.ch.get('dep')
    R = []
    for n in ('R', 'C'):
        f = cache(f'rock_{n}.npz')
        if os.path.exists(f): d = np.load(f); R.append(Patch(float(d['x0']), float(d['y0']), float(d['dx']), d['h'], float(d['fade']), drift=d['drift']))
    S = []; f = cache('stamps.npz')
    if os.path.exists(f):
        d = np.load(f)
        for q in d['S']: S.append((*q[:5], q[5], q[6], d[f'D{int(q[7])}'], q[8]))
    from core.ground import Ground
    _T = Terrain(base, P, R, S, Ground().load()); _T.bch = bch; return _T
def dip(x, y, city):
    """地層の傾き（層の厚さ per を1とした上下のずれ）。sim/rock.py の硬さと render/world.py の色が同じ式を使う"""
    k = np.where(city, .55, 1.); return k * (1.15 * np.sin(x * .0019 + 1.3 * np.sin(y * .0013)) + .70 * np.sin(y * .0031 + x * .0023))
def strata(u): return u + 1.0 * np.sin(u * .357) + .5 * np.sin(u * .83 + 1.)  # u=高さ/per → 層の番号（厚さは 0.56〜4 倍でばらつく。単調）
def visible(x, y, z, cam=(3., -61., 9.6), n=220):
    """全景カメラ（または cam）からその点が地形に隠れず見えるか（建物による隠れは見ない）。x,y,z は配列可"""
    T = load(); x, y, z = [np.atleast_1d(np.asarray(q, float)) for q in np.broadcast_arrays(x, y, z)]; t = np.linspace(.0, .995, n)[1:] ** 1.35; X = cam[0] + (x[:, None] - cam[0]) * t; Y = cam[1] + (y[:, None] - cam[1]) * t; Z = cam[2] + (z[:, None] - cam[2]) * t; return (T.height(X, Y) < Z).all(1)
def bearing(az, d, cam=(3., -61.)):
    """全景カメラから方位 az 度・距離 d の点 (x,y)"""
    a = np.radians(az); return cam[0] + np.asarray(d) * np.sin(a), cam[1] + np.asarray(d) * np.cos(a)

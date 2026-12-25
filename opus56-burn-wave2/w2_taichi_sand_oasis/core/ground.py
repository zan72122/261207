"""地面への書き込み: 区画が「踏み道・轍・足跡・湿りの輪・切り下げ」を宣言すると、共通の地形がそれを取り込む。
 物を砂の上に載せて跡に見せるのではなく、砂の側をへこませ、色と風紋を変える。zones/<区画>/out/ground.json"""
import numpy as np, json, os, threading
_LK = threading.RLock()
from core.paths import ROOT
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def resample(p, st):
    p = np.asarray(p, float)[:, :2]; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    if len(p) > 2:  # 折れ線の角を丸める
        from scipy.interpolate import CubicSpline
        k = np.r_[True, np.diff(s) > 1e-6]; f = CubicSpline(s[k], p[k], bc_type='natural'); q = lambda t: f(t)
    else: q = lambda t: np.stack([np.interp(t, s, p[:, j]) for j in (0, 1)], 1)
    t = np.linspace(0, s[-1], max(2, int(s[-1] / st) + 1)); return q(t), t, s[-1]
class Ground:
    def __init__(s): s.z = {}; s.dirty = True
    def load(s):
        d = os.path.join(ROOT, 'zones')
        for z in sorted(os.listdir(d)) if os.path.isdir(d) else []:
            f = os.path.join(d, z, 'out', 'ground.json')
            if not z.startswith('_') and os.path.exists(f): s.z[z] = json.load(open(f))
        s.dirty = True; return s
    def reset(s, zone): s.z[zone] = dict(path=[], wet=[], cut=[], heap=[]); s.dirty = True
    def add(s, zone, kind, q): s.z.setdefault(zone, {}).setdefault(kind, []).append(q); s.dirty = True
    def build(s):
        if not s.dirty: return
        with _LK:  # 地形の高さは4スレッドで引く。先に入った1本だけが組み立てる（以前は4重に組み立てられ、切り下げが4回掛かっていた）
            if s.dirty: s._build()
    def _build(s):
        from scipy.spatial import cKDTree
        P, A, D = [], [], []; W, WA = [], []; cuts = []; heaps = []
        for z in sorted(s.z):
            for k, q in enumerate(s.z[z]['path']):
                p, t, L = resample(q['pts'], min(.35, q['w'] * .3)); T = np.gradient(p, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9; f = np.minimum(sm(0, min(4., L * .25), t), sm(L, L - min(4., L * .25), t)) if q.get('fade', 1) else np.ones(len(t)); cart = q.get('tracks') == 'cart'
                P.append(p); A.append(np.c_[np.full(len(p), q['w']), q['s'] * f, T, np.full(len(p), float(cart)), f]); r = np.random.default_rng(len(z) * 1000 + k * 7 + int(abs(p[0, 0]) * 10))
                if q.get('tracks') in ('foot', 'camel', 'many'):
                    cam = q['tracks'] == 'camel'; lanes = max(1, int(q['w'] / .8)) if q['tracks'] == 'many' else int(q.get('lanes', 1))
                    for ln in range(lanes):
                        st = (.62 if cam else .36) * r.uniform(.92, 1.08); n = int(L / st); u = (np.arange(n) + r.random()) * st + r.normal(0, .05, n); i = np.clip(np.searchsorted(t, u), 0, len(t) - 1); side = np.where(np.arange(n) % 2, 1, -1); lat = side * (.17 if cam else .095) + (r.uniform(-.38, .38) * q['w'] if lanes > 1 else 0) + r.normal(0, .025, n); nrm = np.stack([-T[i, 1], T[i, 0]], 1); c = p[i] + nrm * lat[:, None]; rev = r.random() < .4 and q['tracks'] == 'many'; an = np.arctan2(T[i, 1], T[i, 0]) + (np.pi if rev else 0) - side * .12 + r.normal(0, .09, n); D.append(np.c_[c, np.cos(an), np.sin(an), np.full(n, float(cam)), f[i] * r.uniform(.7, 1.1, n)])
            for q in s.z[z]['wet']: p, t, L = resample(np.r_[q['pts'], q['pts'][:1]], .35); W.append(p); WA.append(np.c_[np.full(len(p), q['band']), np.full(len(p), q['salt'])])
            cuts += s.z[z]['cut']; heaps += s.z[z].get('heap', [])
        mk = lambda a, b: (cKDTree(np.concatenate(a)), np.concatenate(b)) if a else None
        s.cuts = cuts; s.heaps = heaps; s.P = mk(P, A); s.W = mk(W, WA); s.CA = np.array([[*q, np.hypot(q[2], q[3]) / 2 + q[7]] for q in s.cuts], float).reshape(-1, 10); s.HA = np.array([[*q, max(q[2], q[3])] for q in s.heaps], float).reshape(-1, 8); s.D = (cKDTree(np.concatenate(D)[:, :2]), np.concatenate(D)) if D else None; s.dirty = False
    def _near(s, t, x, y, R):
        q = np.stack([x.ravel(), y.ravel()], -1); lo, hi = t.mins - R, t.maxes + R; ok = ((q > lo) & (q < hi)).all(1); d = np.full(len(q), np.inf); i = np.full(len(q), t.n)
        if ok.any(): d[ok], i[ok] = t.query(q[ok], distance_upper_bound=R, workers=3)
        return d, i, q
    def channel(s, name, x, y, z):
        """踏み固めと湿りを、既にある値に重ねる"""
        s.build(); x, y = np.broadcast_arrays(x, y)
        if name == 'path' and s.P:
            d, i, _ = s._near(s.P[0], x, y, 7.); m = np.isfinite(d)
            if m.any(): a = s.P[1][i[m]]; wb = .16 * np.sin(x.ravel()[m] * 2.1 + np.sin(y.ravel()[m] * 1.7) * 1.3) * a[:, 0]; v = a[:, 1] * sm(a[:, 0] * .80, a[:, 0] * .30, d[m] + wb); r = z.ravel().copy(); r[m] = np.maximum(r[m], v); z = r.reshape(z.shape)
        if name in ('wet', 'salt') and s.W:
            d, i, q = s._near(s.W[0], x, y, 9.); m = np.isfinite(d)
            if m.any():
                a = s.W[1][i[m]]; dd = d[m] + .22 * a[:, 0] * np.sin(q[m, 0] * 1.3 + 1.7 * np.sin(q[m, 1] * .9)); v = .95 * sm(a[:, 0], a[:, 0] * .15, dd) if name == 'wet' else a[:, 1] * np.exp(-((dd - a[:, 0] * .92) / (.10 * a[:, 0] + .05)) ** 2); r = z.ravel().copy(); r[m] = np.maximum(r[m], v); z = r.reshape(z.shape)
        return z
    def cut(s, x, y, z):
        s.build()
        if not x.size: return z
        if len(s.heaps): z = s.heap(x, y, z)
        if not len(s.cuts): return z
        C = s.CA; k = (C[:, 0] > x.min() - C[:, 9]) & (C[:, 0] < x.max() + C[:, 9]) & (C[:, 1] > y.min() - C[:, 9]) & (C[:, 1] < y.max() + C[:, 9])  # 囲みの重なる物だけ（宣言の順は守る）
        for cx, cy, w, d, zc, c, sn, fd, md, _ in C[k]:
            R = np.hypot(w, d) / 2 + fd; m = (x - cx) ** 2 + (y - cy) ** 2 < R * R
            if m.any(): a, b = x[m] - cx, y[m] - cy; u, v = np.abs(a * c + b * sn) - w / 2, np.abs(-a * sn + b * c) - d / 2; g = sm(fd, 0, np.hypot(np.maximum(u, 0), np.maximum(v, 0))); z[m] = z[m] * (1 - g) + g * (np.minimum(z[m], zc) if md == 0 else zc)
        return z
    def heap(s, x, y, z):
        """吹きだまり: 砂の面そのものを盛り上げる（裾は傾き0で周りの砂へ続き、風紋も材質も同じ）"""
        A = s.HA; k = (A[:, 0] > x.min() - A[:, 7]) & (A[:, 0] < x.max() + A[:, 7]) & (A[:, 1] > y.min() - A[:, 7]) & (A[:, 1] < y.max() + A[:, 7])
        for cx, cy, rx, ry, h, c, sn, R in A[k]:
            m = (x - cx) ** 2 + (y - cy) ** 2 < R * R
            if m.any():
                a, b = x[m] - cx, y[m] - cy; u, v = (a * c + b * sn) / rx, (-a * sn + b * c) / ry; an = np.arctan2(v, u); r = np.hypot(u, v) * (1 + .09 * np.sin(2 * an + cx) + .06 * np.sin(5 * an + cy * 1.7)); z[m] = z[m] + h * np.clip(1 - r * r, 0, 1) ** 2
        return z
    def tracks(s, x, y):
        """足跡と轍のへこみ（m、負）。地形の網が十分に細かい所だけで使う"""
        s.build(); x, y = np.broadcast_arrays(x, y); o = np.zeros(x.size)
        if s.P:
            d, i, q = s._near(s.P[0], x, y, 1.6); m = np.isfinite(d)
            if m.any():
                a = s.P[1][i[m]]; p = s.P[0].data[i[m]]; lat = np.abs((q[m, 0] - p[:, 0]) * -a[:, 3] + (q[m, 1] - p[:, 1]) * a[:, 2]); e = np.abs(lat - .62); o[m] += a[:, 4] * a[:, 5] * (-.065 * sm(.10, .03, e) + .022 * np.exp(-((e - .13) / .045) ** 2)) - .034 * np.clip(a[:, 1], 0, 1) * sm(a[:, 0] * .7, a[:, 0] * .2, d[m])
        if s.D:
            d, i, q = s._near(s.D[0], x, y, .30); m = np.isfinite(d)
            if m.any(): a = s.D[1][i[m]]; X, Y = q[m, 0] - a[:, 0], q[m, 1] - a[:, 1]; u, v = X * a[:, 2] + Y * a[:, 3], -X * a[:, 3] + Y * a[:, 2]; cam = a[:, 4] > .5; r = np.where(cam, np.hypot(u / .155, v / .140), np.hypot(u / .135, (v + .012 * np.sin(u * 22)) / (.046 + .012 * np.clip(u / .1, -1, 1)))); o[m] += a[:, 5] * (np.where(cam, -.062 * sm(1.20, .20, r), -.050 * sm(1.05, .55, r)) + np.where(cam, .016, .011) * np.exp(-((r - 1.35) / .28) ** 2) + np.where(cam & (u > .02), .012 * np.exp(-(v / .016) ** 2), 0) * sm(1., .5, r))
        return o.reshape(x.shape)

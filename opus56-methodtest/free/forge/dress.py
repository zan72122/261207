"""ドレス：胴着は体の場から採寸した曲面、スカートと薄絹は布の力学。チュールは本物の網の糸、刺繍は一針ずつの糸。"""
from kit import *
import field, cloth, stance, sys
from field import samp
RB = rot([0, 1, 0], stance.YAW)
def tw(p): return np.asarray(p) @ RB.T + stance.ORIGIN      # 体座標→世界
def tb(p): return (np.asarray(p) - stance.ORIGIN) @ RB
def cen(y): t = np.clip((np.asarray(y) - .88) / .33, 0, 1); return np.stack([.004 * np.sin(t * 3), np.asarray(y) * 1.0, .003 + .040 * t], -1)
def wrapdeg(a): return (np.degrees(a) + 180) % 360 - 180
def top(th):  # 襟ぐり：ハート形。th=0 が正面、度
    a = np.abs(wrapdeg(th)); return np.interp(a, [0, 6, 16, 30, 46, 64, 84, 104, 130, 180], [1.196, 1.208, 1.232, 1.246, 1.243, 1.226, 1.204, 1.186, 1.168, 1.160])
def bot(th):  # 腰の線：前がV字に下がるバスク
    a = np.abs(wrapdeg(th)); return np.interp(a, [0, 12, 40, 90, 180], [.972, .990, 1.020, 1.034, 1.030])
def bodyfield():
    B = np.load(os.path.join(CACHE, 'posed.npz')); return field.bake(B['v'], B['I'], stance.ORIGIN + [-.45, .0, -.42], stance.ORIGIN + [.45, 1.40, .45], .006)
def bodice(f, nu=1440, nv=420, off=.0032):
    from scipy.ndimage import gaussian_filter, maximum_filter
    th = np.arange(nu) * 2 * np.pi / nu; v = np.linspace(0, 1, nv); T, V = np.meshgrid(th, v, indexing='ij'); y0, y1 = bot(th)[:, None], top(th)[:, None]; YY = np.linspace(.94, 1.27, 170); d = np.stack([np.sin(th[::4]), np.cos(th[::4])], 1); R = np.zeros((len(d), len(YY)))
    r = np.arange(.03, .20, .0015)
    for i, (sx, cz) in enumerate(d):
        c = cen(YY); p = c[:, None] + np.stack([sx * r, 0 * r, cz * r], -1)[None]; w = tw(p); s = np.array([[samp(f['g'], f['o'], f['h'], *q) for q in row] for row in w]) if False else _batch(f, w.reshape(-1, 3)).reshape(len(YY), -1); k = np.argmax(s > off, 1); cap = np.interp(abs(wrapdeg(np.arctan2(sx, cz))), [0, 45, 70, 90, 110, 140, 180], [.2, .185, .150, .124, .124, .13, .2]); R[i] = np.minimum(np.where((s > off).any(1), r[np.maximum(k, 1)] - (s[np.arange(len(YY)), np.maximum(k, 1)] - off) * .9, .2), cap)
    pad = 60; Q = np.concatenate([R[-pad:], R, R[:pad]]); Q = gaussian_filter(maximum_filter(Q, (9, 5)), (7, 6)); Q = np.maximum(gaussian_filter(maximum_filter(Q, (31, 3)), (11, 7)) - .002, Q); Q = gaussian_filter(Q, (6, 6))[pad:-pad]
    from scipy.interpolate import RegularGridInterpolator as RG
    g = RG((np.append(th[::4], 2 * np.pi), YY), np.concatenate([Q, Q[:1]]), method='linear')
    def surf(T, V, lift=0.0):
        T = np.asarray(T) % (2 * np.pi); y = bot(T) + (top(T) - bot(T)) * V; r = g(np.stack([T, np.clip(y, YY[0], YY[-1])], -1)) + lift; return tw(cen(y) + np.stack([np.sin(T) * r, 0 * r, np.cos(T) * r], -1))
    return th, v, surf
def _batch(f, p):
    from scipy.ndimage import map_coordinates
    return map_coordinates(f['g'], ((p - f['o']) / f['h']).T, order=1, mode='nearest')
def cone(y, y0=1.03):
    """ペチコートの半径"""
    t = np.clip((y0 - y) / y0, 0, 1); return np.interp(t, [0, .08, .2, .4, .7, 1], [.098, .140, .195, .275, .385, .470])
def petti(f):
    n = f['g'].shape; ax = [f['o'][k] + np.arange(n[k]) * f['h'] for k in range(3)]; lo = stance.ORIGIN + [-1.15, -.02, -1.15]; hi = stance.ORIGIN + [1.15, 1.32, 1.15]; h = .011; m = np.ceil((hi - lo) / h).astype(int); P = np.stack(np.meshgrid(*[lo[k] + np.arange(m[k]) * h for k in range(3)], indexing='ij'), -1); b = tb(P.reshape(-1, 3)); t = np.clip((1.03 - b[:, 1]) / 1.03, 0, 1); c = np.stack([.0 + 0 * t, -.17 * t ** 1.6 + .02], 1); rho = np.hypot(b[:, 0] - c[:, 0], b[:, 2] - c[:, 1]); d = (rho - cone(b[:, 1])) * .9; d = np.where(b[:, 1] > 1.0, d + (b[:, 1] - 1.0) * 3, d)
    s = _batch(f, P.reshape(-1, 3)); inside = ((P.reshape(-1, 3) > f['o']) & (P.reshape(-1, 3) < f['o'] + (np.array(n) - 1) * f['h'])).all(1); s = np.where(inside, s, 1); return dict(o=lo, h=h, g=np.minimum(d, s).reshape(P.shape[:3]).astype(np.float32))
def skirt_init(surf, nu, nv, length, gather, hem, lift, front=0.0, jitter=0.0, seed=0, flare=1.0):
    """腰の輪から円錐状に広げた初期形と休止長"""
    rg = np.random.default_rng(seed); th = np.arange(nu) * 2 * np.pi / nu; w = surf(th, np.full(nu, .015), lift); cw = np.linalg.norm(np.roll(w, -1, 0) - w, axis=1).sum(); s = np.linspace(0, 1, nv); L = length(th) if callable(length) else np.full(nu, length); wb = tb(w); c = cen(1.03)
    dr = np.stack([np.sin(th), 0 * th, np.cos(th)], 1); sl = np.radians(33); X = np.zeros((nu, nv, 3)); rip = 1 + jitter * np.sin(th[:, None] * 0 + 0)
    ph = sum(a * np.sin(th * k + rg.uniform(0, 6.28)) for k, a in ((41, 1), (67, .8), (97, .6), (23, .9))) * jitter
    for j in range(nv): X[:, j] = wb + dr * ((np.sin(sl) * L * s[j] * flare + ph * s[j] ** .5)[:, None]) + np.array([0, -1, 0]) * (np.cos(sl) * L * s[j])[:, None] + np.array([0, 0, -.10]) * s[j] ** 2
    X[..., 1] = np.maximum(X[..., 1], .008); C = cw * gather + (hem - cw * gather) * s ** .9; Lu = np.broadcast_to(C / nu, (nu, nv)).copy(); Lv = np.broadcast_to((L / (nv - 1))[:, None], (nu, nv)).copy(); Ld = np.sqrt(Lu ** 2 + Lv ** 2); W = np.ones((nu, nv)); W[:, 0] = 0; return tw(X).reshape(-1, 3), W.reshape(-1), (Lu, Lv, Ld), cw
def twolevel(surf, f, name, nu, nv, length, gather, hem, lift, thick, T1, T2, bend, selfr, seed, jitter=.012, wind=(0, 0, 0), floor=.004, flare=1.0):
    X, W, r, cw = skirt_init(surf, nu, nv, length, gather, hem, lift, jitter=jitter, seed=seed, flare=flare); print(name, 'waist', round(cw, 3), 'grid', nu, nv, flush=True); X = cloth.sim(X, W, nu, nv, r, f, T=T1, sub=8, bend=bend, thick=thick, selfr=selfr, wind=wind, floor=floor, damp=.02)
    X, nu2, nv2 = cloth.upsample(X, nu, nv); W = np.ones((nu2, nv2)); W[:, 0] = 0; L = length(np.arange(nu2) * 2 * np.pi / nu2) if callable(length) else np.full(nu2, length); s = np.linspace(0, 1, nv2); C = cw * gather + (hem - cw * gather) * s ** .9; Lu = np.broadcast_to(C / nu2, (nu2, nv2)).copy(); Lv = np.broadcast_to((L / (nv2 - 1))[:, None], (nu2, nv2)).copy()
    X = cloth.sim(X, W.reshape(-1), nu2, nv2, (Lu, Lv, np.sqrt(Lu ** 2 + Lv ** 2)), f, T=T2, sub=14, bend=bend * .3, thick=thick, selfr=selfr * .5 if selfr else None, wind=wind, floor=floor, damp=.02); np.savez(os.path.join(CACHE, name + '.npz'), X=X.astype(np.float32), nu=nu2, nv=nv2, C=C, L=L); return X, nu2, nv2
def envelope(X, pf, lift):
    """下の布の外包絡（角度×高さごとの最大半径）を次の布の土台にする"""
    from scipy.ndimage import gaussian_filter
    b = tb(X); t = np.clip((1.03 - b[:, 1]) / 1.03, 0, 1); x = b[:, 0]; z = b[:, 2] + .17 * t ** 1.6 - .02; na, ny = 360, 130; ia = ((np.degrees(np.arctan2(x, z)) % 360) / 360 * na).astype(int) % na; iy = np.clip((b[:, 1] / 1.06 * ny).astype(int), 0, ny - 1); R = np.zeros((na, ny)); np.maximum.at(R, (ia, iy), np.hypot(x, z)); Q = np.concatenate([R[-20:], R, R[:20]])
    for j in range(ny - 2, -1, -1): Q[:, j] = np.where(Q[:, j] > 0, Q[:, j], Q[:, j + 1])
    Q = gaussian_filter(Q, (2.0, 1.2), mode='nearest')[20:-20] + lift; n = pf['g'].shape; P = np.stack(np.meshgrid(*[pf['o'][k] + np.arange(n[k]) * pf['h'] for k in range(3)], indexing='ij'), -1).reshape(-1, 3); b = tb(P); t = np.clip((1.03 - b[:, 1]) / 1.03, 0, 1); x = b[:, 0]; z = b[:, 2] + .17 * t ** 1.6 - .02
    from scipy.ndimage import map_coordinates
    e = map_coordinates(np.concatenate([Q, Q[:2]]), [(np.degrees(np.arctan2(x, z)) % 360) / 360 * na, np.clip(b[:, 1] / 1.06 * ny - .5, 0, ny - 1)], order=1, mode='nearest'); d = (np.hypot(x, z) - e) * .85; d = np.where(b[:, 1] > 1.0, d + (b[:, 1] - 1.0) * 3, d); return dict(o=pf['o'], h=pf['h'], g=np.minimum(d.reshape(n), pf['g']).astype(np.float32))
def drape(which='all'):
    f = bodyfield(); th, v, surf = bodice(f); pf = petti(f)
    if which in ('all', 'satin'): X, nu, nv = twolevel(surf, pf, 'sk_satin', 440, 150, 1.095, 1.9, 4.7, .0010, .006, 2.4, .6, 3e-7, .010, 1)
    else: X = np.load(os.path.join(CACHE, 'sk_satin.npz'))['X']
    len2 = lambda t: 1.035 + .022 * np.abs(np.sin(t * 7)); X2, _, _ = twolevel(surf, envelope(X, pf, .002), 'sk_tulle1', 520, 130, len2, 2.5, 6.0, .0030, .004, 2.0, .5, 4e-7, .009, 2, jitter=.018, flare=1.05)
def stage(k):
    if k == 'drape': drape()
if __name__ == '__main__': stage(sys.argv[1])

"""MPM で解いた砂の形を地形へ刻む。
 1) 滑落面の崩れ跡: 泉のまわり 450m の砂丘から、上が緩く下が急な場所を規則で探し、舌の形を斜面の向きに合わせて置く → cache/stamps.npz
 2) 姫の足跡（P 層 1.25cm）: 全景の手前の斜面を下りて岸を歩く道に沿い、湿りの度合いで湿った足跡と乾いた足跡を使い分ける → cache/patch_P.npz"""
import numpy as np, math, time, os
from scipy import ndimage as nd
from core.paths import cache
from core import terrain as TR
from core.terrain import smooth
from render.shots import PRINCESS
HERO = .80; PX0, PY0, PD, PN, PM = -23., -59., .0125, 2000, 2240
WAY = np.array([(-21.5, -58.5), (-18, -53.5), (-13.6, -48.2), (-9.4, -43.4), (-5.6, -39.6), (-3.2, -38.3), PRINCESS['xy'], (1.2, -38.25)], float)
def tile(n, s):
    d = np.load(cache(f'mpm_{n}.npz')); H0 = d['H0'] if n.startswith('foot') else np.repeat(nd.gaussian_filter1d(np.percentile(d['H0'], 35, axis=1), 4)[:, None], d['H0'].shape[1], 1); D = nd.gaussian_filter(d['H'], s) - nd.gaussian_filter(H0, s); D = D if n.startswith('foot') else np.clip(D, -.35, 1.2); e = 6; w = np.minimum.reduce(np.meshgrid(np.minimum(np.arange(D.shape[0]), np.arange(D.shape[0])[::-1]), np.minimum(np.arange(D.shape[1]), np.arange(D.shape[1])[::-1]), indexing='ij')); return D * smooth(3, 14, w), float(d['dx'])
if __name__ == '__main__':
    t0 = time.time(); r = np.random.default_rng(12); T = TR.load(); T.stamps = []; T.patches = [p for p in T.patches if p.dx > .02]; names = [n for n in ('slip1', 'slip2', 'slip3', 'slip_a') if os.path.exists(cache(f'mpm_{n}.npz'))]; Ts = [tile(n, 1.1) for n in names]
    m = 60000; a = r.uniform(0, 2 * np.pi, m); q = 34 + 420 * r.random(m) ** .8; x, y = q * np.cos(a), q * np.sin(a); e = 1.5; g = np.stack([T.height(x + e, y) - T.height(x - e, y), T.height(x, y + e) - T.height(x, y - e)], -1) / (2 * e); sl = np.hypot(*g.T); dn = -g / np.maximum(sl, 1e-6)[:, None]
    f = lambda t: T.height(x + dn[:, 0] * t, y + dn[:, 1] * t); h0, hu, h3 = f(0), f(-6), f(4); ok = (np.degrees(np.arctan((h0 - h3) / 4)) > 27) & (np.degrees(np.arctan((hu - h0) / 6)) < 22) & (TR.shore(x, y) > 6); x, y, dn = x[ok], y[ok], dn[ok]; tt = np.arange(0, 60, 1.5); prof = np.stack([T.height(x + dn[:, 0] * t, y + dn[:, 1] * t) for t in tt], 1); st = np.degrees(np.arctan(-np.diff(prof, axis=1) / 1.5)) > 23; L = np.where(st.all(1), 60, np.argmin(st, 1) * 1.5); S = []
    for i in np.argsort(np.hypot(x, y)):
        if L[i] < 6: continue
        k = float(np.clip(L[i] / 16., .38, 1.6)) * r.uniform(.8, 1.1)
        if any((x[i] - s[0]) ** 2 + (y[i] - s[1]) ** 2 < (13 * max(k, s[9])) ** 2 for s in S): continue
        if r.random() < .22: continue
        j = int(r.integers(len(Ts))); D, dx = Ts[j]; dz = dx * .84 * k; S.append((x[i], y[i], dn[i, 0], dn[i, 1], 30 * k + 4, 30., dz, j, 1.15 * k, k))
        if len(S) >= 90: break
    np.savez(cache('stamps.npz'), S=np.array(S)[:, :9], **{f'D{j}': t[0].astype('f4') for j, t in enumerate(Ts)}); print('崩れ跡', len(S), names, '%.0fs' % (time.time() - t0)); T = TR.load(force=True); T.patches = [p for p in T.patches if p.dx > .02]
    X, Y = np.meshgrid(PX0 + np.arange(PN) * PD, PY0 + np.arange(PM) * PD, indexing='ij'); H = T.height(X, Y).astype(np.float32); path = np.zeros_like(H); from sim.spring import spline
    W = spline(WAY, 4000); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(W, axis=0), axis=1))]; s0 = s[np.argmin(np.hypot(*(W - PRINCESS['xy']).T))]; tan = np.gradient(W, axis=0); tan /= np.linalg.norm(tan, axis=1)[:, None]; F = {k: tile('foot_' + k, .9) for k in ('wet', 'dry')}
    from scipy.spatial import cKDTree
    near = np.zeros(H.shape, bool); c = 4; dd = cKDTree(W[::8]).query(np.c_[X[::c, ::c].ravel(), Y[::c, ::c].ravel()], workers=3)[0].reshape(X[::c, ::c].shape); dd = nd.zoom(dd, c, order=1)[:PN, :PM]; path = (.55 * smooth(.42, .12, dd)).astype('f4'); H -= .006 * smooth(.30, .05, dd)
    fL, fR = np.array([.12, -.284 * HERO]), np.array([-.12, .238 * HERO]); step = (.284 + .238) * HERO; nstep = 0; P = []
    for k in range(int(s0 / step)):
        P += [(s0 + fR[1] - 2 * step * k, 1), (s0 + fL[1] - 2 * step * k, -1)]
    for d, side in P:  # side=+1 右足
        if d < .3: continue
        i = np.searchsorted(s, d); i = min(i, len(W) - 1); t = tan[i]; nl = np.array([t[1], -t[0]]); jit = r.normal(0, .015, 2) * (0 if nstep < 2 else 1); c0 = W[i] + nl * side * .10 + t * jit[0] + nl * jit[1]; ang = math.atan2(t[1], t[0]) - side * .10 + r.normal(0, .05) * (nstep > 1); wet = float(T.channel('wet', np.array([c0[0]]), np.array([c0[1]]))[0]); kw = float(smooth(.10, .35, wet)); ca, sa = math.cos(ang), math.sin(ang); R = .26; i0, i1 = int((c0[0] - R - PX0) / PD), int((c0[0] + R - PX0) / PD); j0, j1 = int((c0[1] - R - PY0) / PD), int((c0[1] + R - PY0) / PD)
        if i0 < 0 or j0 < 0 or i1 >= PN or j1 >= PM: continue
        b = np.s_[i0:i1, j0:j1]; xx, yy = X[b] - c0[0], Y[b] - c0[1]; u, v = (xx * ca + yy * sa) / .92, (-xx * sa + yy * ca) * side / .92; z = 0
        for key, w in (('wet', kw), ('dry', 1 - kw)): D, dx = F[key]; z = z + w * nd.map_coordinates(D, [u / dx + D.shape[0] / 2, v / dx + D.shape[1] / 2], order=1, cval=0.)
        H[b] += z * (1.25 + .5 * (1 - kw)); path[b] = np.maximum(path[b], smooth(.20, .13, np.hypot(u, v * 1.7))); nstep += 1
    H += .0012 * nd.gaussian_filter(r.normal(0, 1, H.shape), 1.0).astype('f4') * 3 * path; np.savez(cache('patch_P.npz'), x0=PX0, y0=PY0, dx=PD, h=H.astype('f4'), fade=1.2, path=path.astype('f4')); print('足跡', nstep, '%.0fs' % (time.time() - t0))

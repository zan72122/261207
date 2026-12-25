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
WAY = np.array([(-1.2, -58.2), (-1.6, -54.5), (-3.0, -50.6), (-5.6, -47.0), (-7.4, -43.6), (-6.6, -40.6), (-4.0, -38.7), PRINCESS['xy'], (1.2, -38.25)], float)  # 画面の下端から弧を描いて姫の足もとへ
def asave(n, **k): np.savez(cache('_tmp_' + n), **k); os.replace(cache('_tmp_' + n), cache(n))  # 描画が途中の版を読まないように
def tile(n, s):
    """MPM の前後の差。足跡は前の面との差。崩れ跡は「元の斜面」との差をとり、縁の値を引いて 0 へ寄せ、楕円の不揃いな窓で溶け込ませる（四角い縁を残さない）"""
    d = np.load(cache(f'mpm_{n}.npz'))
    if n.startswith('foot'):
        D = nd.gaussian_filter(d['H'], s) - nd.gaussian_filter(d['H0'], s); u, v = np.linspace(-1, 1, D.shape[0])[:, None], np.linspace(-1, 1, D.shape[1])[None]; rr = np.sqrt(u * u + v * v); D = D - np.median(D[(rr > .70) & (rr < .82)]); return D * smooth(.84, .58, rr), float(d['dx'])  # 楕円の窓で縁を 0 へ
    H0 = np.repeat(nd.gaussian_filter1d(np.percentile(d['H0'], 35, axis=1), 4)[:, None], d['H0'].shape[1], 1); D = nd.gaussian_filter(d['H'], s) - H0; N, M = D.shape; u, v = np.linspace(-1, 1, N)[:, None], np.linspace(-1, 1, M)[None]; k = max(3, M // 8)
    side = nd.gaussian_filter1d(np.stack([np.median(D[:, 2:k], 1), np.median(D[:, -k:-2], 1)], 1), 5, axis=0); D = D - (side[:, :1] * (1 - v) / 2 + side[:, 1:] * (1 + v) / 2); D = np.clip(D, -.35, 1.0); D = D - .85 * nd.gaussian_filter(D, (26, 15)) - .10 * np.exp(-((u + .62) / .22) ** 2 - (v / .55) ** 2); D = nd.zoom(D, (1.7, 1.), order=1); N, M = D.shape; u, v = np.linspace(-1, 1, N)[:, None], np.linspace(-1, 1, M)[None]  # 量の釣り合い: 上をえぐり、舌の縁の段だけを残す。斜面に沿って 1.7 倍に伸ばす
    q = np.random.default_rng(len(n) + N); wb = nd.gaussian_filter(q.normal(0, 1, D.shape), 9); wb = wb / wb.std() * .07; rr = (np.abs(u) ** 2.6 + np.abs(v) ** 2.6) ** (1 / 2.6) + wb; return D * smooth(.93, .52, rr), float(d['dx'])
if __name__ == '__main__':
    t0 = time.time(); r = np.random.default_rng(12); T = TR.load(); T.ground = None; T.stamps = []; T.patches = [p for p in T.patches if p.dx > .02]; names = [n for n in ('slip1', 'slip2', 'slip3') if os.path.exists(cache(f'mpm_{n}.npz'))]; Ts = [tile(n, 1.1) for n in names]; Ts = Ts + [(D[:, ::-1], dx) for D, dx in Ts]  # 左右を裏返した型も使う
    m = 60000; a = r.uniform(0, 2 * np.pi, m); q = 34 + 420 * r.random(m) ** .8; x, y = q * np.cos(a), q * np.sin(a); e = 1.5; g = np.stack([T.height(x + e, y) - T.height(x - e, y), T.height(x, y + e) - T.height(x, y - e)], -1) / (2 * e); sl = np.hypot(*g.T); dn = -g / np.maximum(sl, 1e-6)[:, None]
    f = lambda t: T.height(x + dn[:, 0] * t, y + dn[:, 1] * t); h0, hu, h3 = f(0), f(-6), f(4); ok = (np.degrees(np.arctan((h0 - h3) / 4)) > 27) & (np.degrees(np.arctan((hu - h0) / 6)) < 22) & (TR.shore(x, y) > 6); x, y, dn = x[ok], y[ok], dn[ok]; tt = np.arange(0, 60, 1.5); prof = np.stack([T.height(x + dn[:, 0] * t, y + dn[:, 1] * t) for t in tt], 1); st = np.degrees(np.arctan(-np.diff(prof, axis=1) / 1.5)) > 23; L = np.where(st.all(1), 60, np.argmin(st, 1) * 1.5); S = []
    for i in np.argsort(np.hypot(x, y)):
        if L[i] < 6: continue
        k = float(np.clip(L[i] / 16., .38, 1.6)) * r.uniform(.8, 1.1)
        if any((x[i] - s[0]) ** 2 + (y[i] - s[1]) ** 2 < (8.5 * max(k, s[9])) ** 2 for s in S): continue
        if r.random() < .22: continue
        j = int(r.integers(len(Ts))); D, dx = Ts[j]; dz = dx * .62 * k; S.append((x[i], y[i], dn[i, 0], dn[i, 1], float(np.hypot(max(60., D.shape[0] - 60.), D.shape[1] / 2)) * dz, 60., dz, j, .80 * k, k))
        if len(S) >= 170: break
    S = [q for q in S if math.hypot(q[0] + 119, q[1] - 150) > 16]  # 影と日なたの境に1つだけ離れて乗り、俯瞰で明るい楕円に見えた物を除く（他の配置は変えない）
    asave('stamps.npz', S=np.array(S)[:, :9], **{f'D{j}': t[0].astype('f4') for j, t in enumerate(Ts)}); print('崩れ跡', len(S), names, '%.0fs' % (time.time() - t0)); T = TR.load(force=True); T.ground = None; T.patches = [p for p in T.patches if p.dx > .02]
    X, Y = np.meshgrid(PX0 + np.arange(PN) * PD, PY0 + np.arange(PM) * PD, indexing='ij'); H = T.height(X, Y).astype(np.float32); path = np.zeros_like(H); from sim.spring import spline
    W = spline(WAY, 4000); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(W, axis=0), axis=1))]; s0 = s[np.argmin(np.hypot(*(W - PRINCESS['xy']).T))]; tan = np.gradient(W, axis=0); tan /= np.linalg.norm(tan, axis=1)[:, None]; F = {k: tile('foot_' + k, .9) for k in ('wet', 'dry')}
    from scipy.spatial import cKDTree
    near = np.zeros(H.shape, bool); c = 4; dd = cKDTree(W[::8]).query(np.c_[X[::c, ::c].ravel(), Y[::c, ::c].ravel()], workers=3)[0].reshape(X[::c, ::c].shape); dd = nd.zoom(dd, c, order=1)[:PN, :PM]; path = (.55 * smooth(.42, .12, dd)).astype('f4'); H -= .006 * smooth(.30, .05, dd)
    fL, fR = np.array([.12, -.284 * HERO]), np.array([-.12, .238 * HERO]); step = (.284 + .238) * HERO; nstep = 0; P = []
    for k in range(int(s0 / step)):
        P += [(s0 + fR[1] - 2 * step * k, 1), (s0 + fL[1] - 2 * step * k, -1)]
    for d, side in P:  # side=+1 右足
        if d < .3: continue
        i = np.searchsorted(s, d); i = min(i, len(W) - 1); t = tan[i]; nl = np.array([t[1], -t[0]]); jit = r.normal(0, .034, 2) * (0 if nstep < 2 else 1); c0 = W[i] + nl * side * .10 + t * jit[0] + nl * jit[1]; ang = math.atan2(t[1], t[0]) - side * .10 + r.normal(0, .05) * (nstep > 1); wet = float(T.channel('wet', np.array([c0[0]]), np.array([c0[1]]))[0]); kw = float(smooth(.10, .35, wet)); ca, sa = math.cos(ang), math.sin(ang); R = .34; i0, i1 = int((c0[0] - R - PX0) / PD), int((c0[0] + R - PX0) / PD); j0, j1 = int((c0[1] - R - PY0) / PD), int((c0[1] + R - PY0) / PD)
        if i0 < 0 or j0 < 0 or i1 >= PN or j1 >= PM: continue
        b = np.s_[i0:i1, j0:j1]; xx, yy = X[b] - c0[0], Y[b] - c0[1]; sz = 1.04 * (1 + .30 * (1 - kw)) * (r.uniform(.93, 1.09) if nstep > 1 else 1.); u, v = (xx * ca + yy * sa) / sz, (-xx * sa + yy * ca) * side / sz; z = 0
        for key, w in (('wet', kw), ('dry', 1 - kw)): D, dx = F[key]; z = z + w * nd.map_coordinates(D, [u / dx + D.shape[0] / 2, v / dx + D.shape[1] / 2], order=1, cval=0.)
        H[b] += z * (1.65 + .45 * (1 - kw)) * (r.uniform(.74, 1.10) if nstep > 1 else 1.); path[b] = np.maximum(path[b], smooth(.20, .13, np.hypot(u, v * 1.7))); nstep += 1
    # フェネックの小さな足跡: 姫の左手うしろを、少しふらつきながら付いていく
    o = .62 + .22 * np.sin(s * .9) + .10 * np.sin(s * 2.3 + 1); fw = W + np.stack([tan[:, 1], -tan[:, 0]], 1) * o[:, None]
    for k, d in enumerate(np.arange(.5, s0 - 1.1, .125)):
        i = min(np.searchsorted(s, d), len(W) - 1); nl = np.array([tan[i][1], -tan[i][0]]); c0 = fw[i] + nl * (.032 if k % 2 else -.032) + r.normal(0, .008, 2); i0, j0 = int((c0[0] - PX0) / PD) - 7, int((c0[1] - PY0) / PD) - 7
        if i0 < 0 or j0 < 0 or i0 + 15 >= PN or j0 + 15 >= PM: continue
        b = np.s_[i0:i0 + 15, j0:j0 + 15]; q = np.hypot(X[b] - c0[0], Y[b] - c0[1]); H[b] += -.016 * np.exp(-(q / .024) ** 2) + .005 * np.exp(-((q - .045) / .016) ** 2)
    H += .0012 * nd.gaussian_filter(r.normal(0, 1, H.shape), 1.0).astype('f4') * 3 * path; asave('patch_P.npz', x0=PX0, y0=PY0, dx=PD, h=H.astype('f4'), fade=1.2, path=path.astype('f4')); print('足跡', nstep, '%.0fs' % (time.time() - t0))

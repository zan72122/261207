"""姫の衣装を Taichi の布カーネルで着せる。座標は姫の局所（x=左手側, -y=正面, z=上、大人寸法 m）。風は向かいやや左から。
 身頃は身体の距離場の外側の等値面、スカート・上掛け・袖・ヴェール・帯は布。 python -m princess.dress [q=1] → cache/dress.npz"""
import sys, json, time, math, numpy as np, taichi as ti
from scipy.spatial import cKDTree
from scipy import ndimage as nd
from core.paths import cache
from sim.cloth import Cloth
D = cache('princess_hi'); Y = lambda p: np.stack([p[..., 0], -p[..., 2], p[..., 1]], -1)
def body():
    P = Y(np.load(f'{D}/body_P.npy')).astype(np.float64); F = np.load(f'{D}/body_F.npy').astype(np.int64); J = json.load(open(f'{D}/manifest.json')); u, inv = np.unique(P.round(6), axis=0, return_inverse=True); F = inv.ravel()[F]; use, k2 = np.unique(F, return_inverse=True); u = u[use]; F = k2.reshape(F.shape); n = np.zeros_like(u); a, b, c, d = [u[F[:, k]] for k in range(4)]; fn = np.cross(c - a, d - b)
    for k in range(4): np.add.at(n, F[:, k], fn)
    n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12; return u, F, n, {k: Y(np.array(v)) for k, v in J.items() if isinstance(v, list) and len(v) == 3 and not isinstance(v[0], dict) and not isinstance(v[0], list)}
def sdf(P, N, lo, hi, h, smooth=0.):
    n = np.ceil((hi - lo) / h).astype(int) + 1; G = np.stack(np.meshgrid(*[lo[i] + np.arange(n[i]) * h for i in range(3)], indexing='ij'), -1); d, i = cKDTree(P).query(G.reshape(-1, 3), k=4, workers=3); q = G.reshape(-1, 3)[:, None] - P[i]; s = np.einsum('kij,kij->ki', q, N[i]).mean(1); e = d[:, 0] * np.sign(s); near = np.abs(e) < .012; e[near] = np.clip(s[near], -.02, .02); e = e.reshape(n); return (nd.gaussian_filter(e, smooth / h) if smooth else e), i[:, 0].reshape(n), G
def seg(P, a, b): d = b - a; t = np.clip((P - a) @ d / (d @ d), 0, 1); return np.linalg.norm(P - a - t[..., None] * d, axis=-1), t
def quad(n, m, wrap): i, j = np.meshgrid(np.arange(n if wrap else n - 1), np.arange(m - 1), indexing='ij'); a = (i * m + j).ravel(); b = (((i + 1) % n) * m + j).ravel(); return np.stack([a, b, b + 1, a + 1], -1)
if __name__ == '__main__':
    q = float(dict(a.split('=') for a in sys.argv[1:]).get('q', 1)); t0 = time.time(); P, F, N, J = body(); O = {}; ti.init(arch=ti.cpu, cpu_max_num_threads=3, random_seed=3)
    lo, hi = np.array([-.75, -.62, -.03]), np.array([.65, .95, 1.78]); fc = cache('princess_sdf.npy'); import os; S = np.load(fc) if os.path.exists(fc) else sdf(P, N, lo, hi, .0125)[0]; np.save(fc, S); print('距離場 %.0fs' % (time.time() - t0), S.shape, flush=True); C = (S, lo, .0125); wind = np.array([-.31, .95, .05]); ZW = .985
    # 腰まわりの輪: 身体の表面 + 9mm
    def ring(z, off, n):
        th = np.linspace(0, 2 * np.pi, n, endpoint=False); ax = np.array([0., float(np.median(P[np.abs(P[:, 2] - z) < .01][:, 1]))]); R = np.linspace(.02, .30, 160); g = ax[None, None] + R[None, :, None] * np.stack([np.cos(th), np.sin(th)], -1)[:, None]; v = nd.map_coordinates(S, [(g[..., 0] - lo[0]) / .0125, (g[..., 1] - lo[1]) / .0125, np.full(g.shape[:2], (z - lo[2]) / .0125)], order=1); k = np.argmax(v > off, 1); r = nd.gaussian_filter1d(R[k], 3, mode='wrap'); return th, ax, r
    def skirt(name, n, m, L, hem, pl, train, off, zt, windk, T, pleat, mass=.16, bend=5e-5):
        th, ax, r = ring(zt, off, n); v = np.linspace(0, 1, m); back = np.clip(np.sin(th), 0, 1) ** 1.5; LL = L * (1 + train * back); X = np.zeros((n, m, 3)); R = X.copy(); 
        for j, t in enumerate(v):
            w = t ** .8; rr = r * (1 - w) + (hem * .62) * w + pleat * np.sin(th * pl + 1.3 * np.sin(th * 2)) * min(1, t * 3); X[:, j] = np.c_[ax[0] + rr * np.cos(th), ax[1] + rr * np.sin(th) + .05 * w, zt - LL * t * .93]; X[:, j, 2] = np.maximum(X[:, j, 2], .012); rest = r * (1 - w) + hem * w; R[:, j] = np.c_[rest * np.cos(th), rest * np.sin(th), -np.sqrt(np.maximum((LL * t) ** 2 - (hem * w * .55) ** 2, 1e-6))]
        w = np.ones((n, m)); w[:, 0] = 0; c = Cloth(X, wrap=True, rest=R, mass=mass, bend=bend, inv=w, sdf=C, ground=.008, fric=.25); x = c.run(T, dt=1 / 600., wind=wind * windk, drag=1.5, gust=.45, th=off * .8); O[name + '_P'], O[name + '_F'] = x.reshape(-1, 3), quad(n, m, True); O[name + '_UV'] = np.stack(np.meshgrid(np.arange(n) / n, v, indexing='ij'), -1).reshape(-1, 2); print(name, '%.0fs' % (time.time() - t0), np.isnan(x).any(), flush=True)
    a4 = lambda x: int(round(x / 4)) * 4
    skirt('under', a4(208 * q), int(100 * q), .945, .50, 14, .10, .012, ZW, 2.6, 1.8, .006)
    skirt('over', a4(260 * q), int(116 * q), .985, .74, 22, .42, .020, ZW + .004, 4.2, 2.0, .010, mass=.09, bend=2e-5)
    # ヴェール: ティアラの後ろに留め、風下へ
    hd = J['head']; n, m = int(120 * q), int(200 * q); W, H = 1.05, 1.75; u, v = np.meshgrid(np.linspace(-1, 1, n), np.linspace(0, 1, m), indexing='ij'); top = np.array([hd[0], hd[1] + .035, hd[2] + .150]); arc = u * 1.25; X = np.stack([top[0] + (.098 + .16 * v) * np.sin(arc) * (1 + .1 * v), top[1] + .02 + .075 * np.cos(arc) + v * H * .55, top[2] - .055 * (1 - np.cos(arc)) * 1.4 - v * H * .62 + .012 * np.sin(u * 14) * v], -1); R = np.stack([u * (.125 + (W / 2 - .125) * np.minimum(v * 2.6, 1) ** .8) * 1.0, 0 * u, -v * H], -1); w = np.ones((n, m)); w[:, 0] = 0; w[:, 1] = 0
    Sh = S.copy(); g = np.stack(np.meshgrid(*[lo[i] + np.arange(S.shape[i]) * .0125 for i in range(3)], indexing='ij'), -1); hairc = np.minimum(np.linalg.norm((g - (hd + [0, .03, .035])) / [.118, .125, .135], axis=-1) - 1, 9) * .118; a, _ = seg(g, hd + np.array([0, .06, -.02]), np.array([hd[0], hd[1] + .13, 1.02])); hairb = a - .085; Sv = np.minimum(np.minimum(S, hairc), hairb); c = Cloth(X, rest=R, mass=.045, bend=8e-6, shear=2e-6, inv=w, sdf=(Sv, lo, .0125), ground=.02, fric=.12); x = c.run(2.3, wind=wind * 7.5 + np.array([0, 0, 1.4]), drag=1.6, gust=.5, th=.010); O['veil_P'], O['veil_F'] = x.reshape(-1, 3), quad(n, m, False); O['veil_UV'] = np.stack([(u + 1) / 2, v], -1).reshape(-1, 2); print('veil %.0fs' % (time.time() - t0), np.isnan(x).any(), flush=True)
    # 袖: 上腕から手首の先まで開く薄い筒
    for s in 'LR':
        a, e, w0 = J[f'upperarm01.{s}'], J[f'lowerarm01.{s}'], J[f'wrist.{s}']; a2 = a + (e - a) * .30; L1, L2 = np.linalg.norm(e - a2), np.linalg.norm(w0 - e); n, m = a4(84 * q), int(90 * q); t = np.linspace(0, 1, m); X = np.zeros((n, m, 3)); R = X.copy(); th = np.linspace(0, 2 * np.pi, n, endpoint=False); tot = (L1 + L2) * 1.02
        for j, k in enumerate(t):
            d = k * tot; c0 = a2 + (e - a2) * d / L1 if d < L1 else e + (w0 - e) * (d - L1) / L2; ax = (e - a2) / L1 if d < L1 * .8 else ((w0 - e) / L2 if d > L1 * 1.2 else ((e - a2) / L1 * (1.2 - d / L1) + (w0 - e) / L2 * (d / L1 - .8)) / .4); ax = ax / np.linalg.norm(ax); b1 = np.cross(ax, [0, 1, 0]); b1 /= np.linalg.norm(b1); b2 = np.cross(ax, b1); rr = .056 + .035 * k; X[:, j] = c0 + rr * (np.cos(th)[:, None] * b1 + np.sin(th)[:, None] * b2); rs = .062 + .150 * k ** 1.6; R[:, j] = np.c_[rs * np.cos(th), rs * np.sin(th), np.full(n, -d * 1.03 - .10 * k ** 2 * (1 + np.sin(th)))]
        w = np.ones((n, m)); w[:, :2] = 0; c = Cloth(X, wrap=True, rest=R, mass=.05, bend=8e-6, inv=w, sdf=C, fric=.3); x = c.run(1.4, wind=wind * 4.5, drag=1.4, gust=.4, th=.007); O[f'sleeve{s}_P'], O[f'sleeve{s}_F'] = x.reshape(-1, 3), quad(n, m, True); O[f'sleeve{s}_UV'] = np.stack(np.meshgrid(np.arange(n) / n, t, indexing='ij'), -1).reshape(-1, 2)
    print('袖 %.0fs' % (time.time() - t0), flush=True)
    # 帯の垂れ: 左腰から2本
    for k, (dx, L) in enumerate(((.02, .95), (.055, .78))):
        th, ax, r = ring(ZW, .022, 64); i = int((.42 + .05 * k) * 64) % 64; p0 = np.array([ax[0] + r[i] * math.cos(th[i]) * 1.06, ax[1] + r[i] * math.sin(th[i]) * 1.06, ZW - .01]); n, m = 10, int(110 * q); u, v = np.meshgrid(np.linspace(-.5, .5, n), np.linspace(0, 1, m), indexing='ij'); wd = .075; X = np.stack([p0[0] - .012 - .25 * v * L * .4, p0[1] + u * wd + v * L * .25, p0[2] - v * L * .86], -1); R = np.stack([0 * u, u * wd, -v * L], -1); w = np.ones((n, m)); w[:, 0] = 0; sk = O['over_P']; c = Cloth(X, rest=R, mass=.10, bend=1e-5, inv=w, sdf=C, ground=.01); x = c.run(1.5, wind=wind * 6.5 + np.array([-2.2, 0, .6]), drag=1.6, gust=.6, th=.03); O[f'sash{k}_P'], O[f'sash{k}_F'] = x.reshape(-1, 3), quad(n, m, False); O[f'sash{k}_UV'] = np.stack([u + .5, v], -1).reshape(-1, 2)
    # 身頃・肩掛け: 細かい距離場の等値面
    from skimage.measure import marching_cubes
    h = .0045; l2, h2 = np.array([-.30, -.24, .90]), np.array([.29, .22, 1.42]); E, near, G = sdf(P, N, l2, h2, h, .007); arm = np.full(G.shape[:3], 9.); tt = np.zeros(G.shape[:3])
    for s in 'LR':
        a, e, w0 = J[f'upperarm01.{s}'], J[f'lowerarm01.{s}'], J[f'wrist.{s}']; d1, t1 = seg(G, a, e); d2, _ = seg(G, e, w0); m1 = d1 < arm; arm = np.where(m1, d1, arm); tt = np.where(m1, t1, tt); d3, _ = seg(G, w0, w0 + (w0 - e)); E = np.where(np.minimum(d2, d3) < np.minimum(d1, .11) * .75, 1., E)
    neck = J['neck01']; rn = np.hypot(G[..., 0] - neck[0], (G[..., 1] - neck[1] + .004) * .95); cut_arm = np.where(arm < .10, (tt - .40) * .28, -.12); z = G[..., 2]
    bod = np.maximum.reduce([E - .010, cut_arm, .968 - z, np.where(z > 1.20, .078 - rn, -.12), z - 1.345]); yoke = np.maximum.reduce([E - .0165, np.abs(rn - .1135) - .045, 1.18 - z, z - 1.335, np.where(arm < .10, (tt - .25) * .28, -.12)])
    for nme, f in (('bodice', bod), ('yoke', yoke)): V, Fc, _, _ = marching_cubes(nd.gaussian_filter(f, .6).astype('f4'), 0., spacing=(h,) * 3); O[nme + '_P'], O[nme + '_F'] = V + l2, Fc[:, ::-1]; O[nme + '_UV'] = np.c_[np.arctan2((V + l2)[:, 1], (V + l2)[:, 0]) / 6.283 + .5, (V + l2)[:, 2]]
    l3, h3 = np.array([-.26, -.42, -.02]), np.array([.26, .50, .16]); E, _, G = sdf(P, N, l3, h3, .005, .009); V, Fc, _, _ = marching_cubes(np.maximum(E - .007, G[..., 2] - .085 - .030 * np.cos(np.arctan2(G[..., 1], .1))).astype('f4'), 0., spacing=(.005,) * 3); O['shoe_P'], O['shoe_F'] = V + l3, Fc[:, ::-1]; O['shoe_UV'] = (V + l3)[:, :2]
    O.update({f'J_{k}': v for k, v in J.items()}); th, ax, r = ring(ZW, .016, 128); O['waist'] = np.c_[ax[0] + r * np.cos(th), ax[1] + r * np.sin(th), np.full(128, ZW)]; np.savez_compressed(cache('dress.npz'), **{k: (v.astype('f4') if v.dtype.kind == 'f' else v.astype('i4')) for k, v in O.items()}); print('計 %.0fs' % (time.time() - t0), {k: v.shape for k, v in O.items() if k.endswith('_P')})

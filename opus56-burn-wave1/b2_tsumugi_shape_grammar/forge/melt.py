"""融け：触れた一点から熱が広がり、水が氷の肌を実際に流れ下って溝を彫り、縁で滴になる。氷像の仕上げはこの過程で決まる。"""
import sys; from unicorn import *; from sculpt import _smooth; import field, scene, ground
from field import samp, grad
from scipy.ndimage import gaussian_filter, map_coordinates as mc
@nb.njit(cache=True)
def flow(P0, g, o, h, W, n, st, rnd):
    """水の粒：重力を面に射影して下る。面から離れるほどの庇に出たら滴になる。W に通り道の濡れを積む"""
    out = np.empty((len(P0), 4)); nx, ny, nz = W.shape
    for i in range(len(P0)):
        p = P0[i].copy(); v = np.array([0., -1., 0.]); k = 0
        for k in range(n):
            gx, gy, gz = grad(g, o, h, p[0], p[1], p[2]); G = np.array([gx, gy, gz]); G /= np.sqrt(G @ G) + 1e-9; sd = samp(g, o, h, p[0], p[1], p[2]); p = p - G * (sd * .8)
            if G[1] < -.86: break
            t = np.array([0., -1., 0.]) + v * .55; t = t + rnd[(i * 7 + k // 9) % len(rnd)] * .28; t = t - G * (t @ G); l = np.sqrt(t @ t)
            if l < 1e-4: break
            v = t / l; p = p + v * st; a = int((p[0] - o[0]) / h + .5); b = int((p[1] - o[1]) / h + .5); c = int((p[2] - o[2]) / h + .5)
            if a < 1 or b < 1 or c < 1 or a >= nx - 1 or b >= ny - 1 or c >= nz - 1: break
            W[a, b, c] += 1
        out[i, 0] = p[0]; out[i, 1] = p[1]; out[i, 2] = p[2]; out[i, 3] = k
    return out
def vsample(f, A, P): return mc(A, ((P - f['o']) / f['h']).T, order=1, mode='nearest')
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def unicorn(h=.0030):
    R, t = scene.uni_place(); s = scene.SCU; Q = R / s; lc = lambda p: (np.asarray(p) - t) @ Q / s; wd = lambda p: p @ R.T + t; lo, hi = [-1.45, -.02, -.42], [.95, 2.0, .42]
    c, H, a, n, tip = horse(); F = bake(c, lo, hi, h); G = F['g'].copy(); k = max(1, int(round((.0105 / h) ** 2 / 3))); _smooth(G, .05, k); X = np.stack(np.meshgrid(*[F['o'][q] + np.arange(F['g'].shape[q]) * h for q in range(2)], indexing='ij'), -1).astype(np.float32)
    u = X - np.array(H(.10, -.02)[:2], np.float32); hd = ss(-.03, .06, u @ np.array(a[:2], np.float32) + .0) * (X[..., 1] > 1.05); leg = 1 - ss(.55, .75, X[..., 1]); keep = np.maximum(hd, leg)[..., None].astype(np.float32); g = F['g'] * keep + G * (1 - keep); del G; g = np.maximum(g, (-.004 - (F['o'][1] + np.arange(g.shape[1]) * h))[None, :, None]).astype(np.float32)   # 蹄の底を地面で切る
    m = Clay(); mane(m, H, a, n); M = bake(m, lo, hi, h)['g']; _smooth(M, .02, 1); g = smin(g, M, .010).astype(np.float32); del M; f = dict(o=F['o'], h=h, g=g); print('baked', g.shape, flush=True)
    # 手：体の場をこの格子へ写し、指の形に氷を窪ませる
    B = np.load(os.path.join(CACHE, 'posed.npz')); tp = B['tip']; hb = field.bake(B['v'], B['I'], tp - .13, tp + .13, .0028); T = lc(tp); i, P = band(f, .03); near = np.linalg.norm(P - T, axis=1) < .13; Pn = P[near]; q = ((wd(Pn) - hb['o']) / hb['h']).T; hs = mc(hb['g'], q, order=1, mode='constant', cval=1.0) / s; ix = tuple(k_[near] for k_ in i); d = np.linalg.norm(Pn - T, axis=1)
    heat = np.exp(-(d / .042) ** 2) * (.6 + .5 * fbm(Pn, 1 / .02, 3, 3)); g[ix] = np.maximum(g[ix] + .0045 * heat, -(hs - .0022)).astype(np.float32); print('contact depth mm', round(float((-hs).max() * 1e3), 1), 'min gap', round(float(np.min(np.where(np.abs(g[ix]) < h, hs, 9)) * 1e3), 2))
    # 水の道
    rg = np.random.default_rng(2); i, P = band(f, h * .8); d = np.linalg.norm(P - T, axis=1); w = np.exp(-(d / .085) ** 2) * 1.0 + .010 * np.exp(-(d / .42) ** 2) + .0011 * (P[:, 1] > .9); src = P[rg.choice(len(P), 1500, p=w / w.sum())]; W = np.zeros_like(g); rnd = norm(rg.normal(0, 1, (997, 3))); E = flow(src, g.astype(np.float64), f['o'], h, W, 1100, h, rnd); W = gaussian_filter(np.minimum(W, 14), 1.15) * 3.0; W = np.minimum(W, 3.2).astype(np.float32); ax_ = [((f['o'][q] + np.arange(g.shape[q]) * h - T[q]) ** 2).astype(np.float32) for q in range(3)]; W *= .22 + .78 * np.exp(-(ax_[0][:, None, None] + ax_[1][None, :, None] + ax_[2][None, None, :]) / .42 ** 2);  # 触れた所から遠い筋ほど細く弱い
    hot = lambda P: np.exp(-(np.linalg.norm(P - T, axis=1) / .128) ** 2)
    i, P = band(f, .014); w = W[i]; ho = hot(P) * (.75 + .5 * fbm(P, 1 / .05, 3, 8)); ch = cell(P, 1 / .021, 4); ch2 = cell(P, 1 / .0085, 5); dry = np.clip(1 - w * .6 - ho * 1.6, 0, 1); fine = fbm(P, 1 / .05, 4, 6); g[i] = g[i] + (.0011 * w + dry * (.0018 * (.45 - ch[:, 0]) * (.3 + ch[:, 2]) + .0006 * (.45 - ch2[:, 0]) + .0016 * fine)).astype(np.float32); print('carved', flush=True)
    # 滴とつらら：庇に集まった水の量に比例して伸びる
    E = E[(E[:, 3] > 4) & (E[:, 1] > .50)]; ic = Clay(); dr = []; left = E[:, :3].copy(); cnt = 0
    while len(left) and cnt < 60:
        dd = np.linalg.norm(left[:, None] - left[None, ::max(1, len(left) // 200)], axis=2) < .020; j = dd.sum(0).argmax(); p0 = left[::max(1, len(left) // 200)][j]; m_ = np.linalg.norm(left - p0, axis=1) < .020; k_ = m_.sum(); left = left[~m_]
        if k_ < 3: break
        p = left.mean(0) * 0 + p0; ln = np.clip(.008 + .0065 * np.sqrt(k_), .010, .075) * rg.uniform(.7, 1.2); r = np.clip(.0028 + .0004 * np.sqrt(k_), .003, .007); ic.loft([p + [0, .006, 0], p + [0, -ln * .35, 0], p + [.0, -ln, 0]], [r * 1.25, r * .75, .0011], k=.012); dr.append([*(p - [0, ln + .0012, 0]), .0026, k_]); cnt += 1
    if len(ic.seg): I_ = bake(ic, lo, hi, h)['g']; g = smin(g, I_, .012).astype(np.float32); del I_
    f['g'] = g; _smooth(f['g'], .01, 1); P, I = polygonize(f); N = fnormals(f, P); w = vsample(f, W, P); ho = hot(P); wet = np.clip(np.maximum(ss(.25, 1.1, w), ss(.28, .62, ho + .16 * fbm(P, 1 / .04, 3, 9))), 0, 1); A = np.zeros((len(P), 4)); A[:, 0] = -.32 * wet + .06 * fbm(P, 1 / .10, 3, 7); up_ = N[:, 1]; A[:, 1] = -1.0 * wet + (1 - wet) * (.42 * ss(-.2, .8, up_) - .14 * ss(.1, .8, -up_) + .55 * fbm(P * [1, .5, 1], 1 / .13, 4, 17) - .20 * (1 - ss(.55, .85, P[:, 1]))) - .35 * ss(.9, 1.9, P[:, 1]) * hot(P) ** .3; mesh('unicorn', wd(P), I, N=N @ Q.T, A=A); print('unicorn', len(P), 'icicles', cnt)
    ey = wd(np.array([H(.285, .080, .121 * q) for q in (1,)])); spheres('uni_eye', ey, .0132 * s)
    # 宙の滴：つららの先から水面まで、加速に合わせて間隔が開く
    S = []; dr = np.array(dr); o = np.argsort(-dr[:, 4]); np.save(os.path.join(CACHE, 'drips.npy'), np.concatenate([wd(dr[o, :3]), dr[o, 4:]], 1))
    for q in o: p = wd(dr[q, :3]); S.append([*p, .0027]); 
    for q in o[:9]:
        p = wd(dr[q, :3]); ph = rg.uniform(.02, .16)
        for k in range(6): y = p[1] - 4.9 * (ph + .13 * k) ** 2; (y > .12) and S.append([p[0] + rg.normal(0, .0008), y, p[2], rg.uniform(.0024, .0036)])
    S = np.array(S); V, I = blob(); P = (V[None] * S[:, None, 3:] * np.array([1, 1.18, 1]) + S[:, None, :3]).reshape(-1, 3); mesh('drops', P, (I[None] + np.arange(len(S))[:, None, None] * len(V)).reshape(-1, 3)); print('drops', len(S), 'main drips', np.round(wd(dr[o[:6], :3]), 2).tolist())
def blob(n=24):
    """雫：上がすぼまる水玉"""
    a = np.arange(n) * 2 * np.pi / n; th = np.linspace(0, np.pi, 18); r = np.sin(th) * (1 - .16 * np.cos(th)) + 1e-4; P = np.stack([r[:, None] * np.cos(a), np.cos(th)[:, None] * np.ones(n), r[:, None] * np.sin(a)], -1).reshape(-1, 3); i = np.arange(17)[:, None]; j = np.arange(n)[None]; q = lambda i, j: i * n + j % n; return P, np.stack([q(i, j), q(i, j + 1), q(i + 1, j + 1), q(i, j), q(i + 1, j + 1), q(i + 1, j)], -1).reshape(-1, 3)
def base(h=.0045):
    """台座：切り出した青氷の二段の板に、削り粉の雪が載る。手前の縁から融け水がこぼれる"""
    R, t = scene.uni_place(); y1 = scene.PL; c0 = R @ np.array([-.27, 0, .0]) + t; rr = R / scene.SCU; lo = np.array([-1.12, -.03, -.62]); n = np.array([2.24, .24, 1.24]) / h; n = n.astype(int); ax = [lo[k] + np.arange(n[k]) * h for k in range(3)]; P = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3); x, y, z = P.T
    def box(cx, cz, hx, hz, a, b, r): q = np.stack([np.abs(x - cx) - hx, np.abs(y - (a + b) / 2) - (b - a) / 2, np.abs(z - cz) - hz], 1) + r; return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r
    wob = .010 * fbm(P * [1, .25, 1], 5, 3, 3) + .0035 * fbm(P * [1, .3, 1], 22, 3, 4); ch = cell(P * [1, .5, 1], 1 / .045, 4); saw = .0022 * (.5 - ch[:, 0]) * ch[:, 2]
    A = box(0, 0, .90, .50, -.02, .058, .008) + wob + saw; B_ = box(0, -.01, .78, .395, .050, y1 + .004, .012) + wob * 1.4 + saw * 1.5; top = y1 - .001 + .005 * fbm(P * [1, 0, 1], 9, 4, 6); d = smin(A, B_, .012); d = np.maximum(d, y - top); g = d.reshape(n).astype(np.float32)
    ic = Clay(); rg = np.random.default_rng(6)
    for k in range(46): u = rg.uniform(-.74, .74); ln = rg.uniform(.012, .034); zz = .398 + rg.normal(0, .004); ic.loft([[u, y1 - .004, zz - .004], [u, y1 - .012, zz + .002], [u + rg.normal(0, .002), y1 - .012 - ln, zz + .001]], [.007, .0055, .0014], k=.010)
    f = dict(o=lo, h=h, g=smin(g, bake(ic, lo, lo + (n - 1) * h, h)['g'][:n[0], :n[1], :n[2]], .012).astype(np.float32)); _smooth(f['g'], .02, 1); V, I = polygonize(f); N = fnormals(f, V); up = ss(.5, .9, N[:, 1]) * (V[:, 1] > .03); wet = ss(-.05, .25, fbm(V * [1, 0, 1], 3.5, 3, 12) + .25 * V[:, 0]); A = np.zeros((len(V), 4)); A[:, 0] = up * (.10 - .16 * wet) + .05 * fbm(V, 30, 2, 3); A[:, 1] = up * (.92 * (1 - wet) + .25 * fbm(V, 14, 3, 5)) - .02 + (1 - up) * .55 * ss(.18, .5, fbm(V * [1, .4, 1], 7, 4, 6)); mesh('base', V @ rr.T + c0 * [1, 0, 1], I, N=N @ rr.T, A=A); print('base', len(V), c0)
    # 内部の割れ（薄い空気のレンズ）と気泡
    V, I = blob(); V = V[:, [0, 1, 2]]; M = []
    for k in range(70): s = rg.uniform(.012, .06); q = rot(norm(rg.normal(0, 1, 3)), rg.uniform(0, 360)) if rg.uniform() < .5 else rot([1, 0, 0], rg.normal(0, 25)); p = np.array([rg.uniform(-.74, .74), rg.uniform(.012, y1 - .022), rg.uniform(-.40, .40)]); M.append(np.concatenate([rr @ q * [s, s * .012, s * rg.uniform(.4, 1)] * 1.0, (rr @ p + c0 * [1, 0, 1])[:, None]], 1))
    for k in range(900): s = rg.lognormal(np.log(.0009), .55); p = np.array([rg.uniform(-.80, .80), rg.uniform(.006, y1 - .015), rg.uniform(-.45, .45)]); M.append(np.concatenate([rr * s, (rr @ p + c0 * [1, 0, 1])[:, None]], 1))
    mesh('voids', V, I); insts('voids', M)
if __name__ == '__main__':
    a = sys.argv[1:]; 
    if not a or 'uni' in a: unicorn(float(a[1]) if len(a) > 1 else .0030)
    if not a or 'base' in a: base()

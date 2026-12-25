"""岩の浸食（遠景の岩山と都の台地）。卓状の原型を規則で並べ、Taichi の水滴粒子（走りながら削り、溜め、落とす）と
 地層ごとの硬さ・崖錐の崩れで谷と崖を彫る。そのあと風のカーネルで岩の足元に砂を吹き寄せる。
 python -m sim.rock R|C  → cache/rock_<名>.npz（h=岩の絶対高さ, drift=砂の増減）"""
import sys, time, math, numpy as np, taichi as ti
from core.paths import cache
from core.terrain import smooth, CITY, load, dip, strata
from core.shade import shade
from sim.dunes import Dunes, fractal
@ti.data_oriented
class Erode:
    def __init__(s, h, base, dx, seed=0, per=17., off=None):
        s.n, s.m = h.shape; s.dx = dx; s.h = ti.field(ti.f32, h.shape); s.b = ti.field(ti.f32, h.shape); s.d = ti.field(ti.f32, h.shape); s.h.from_numpy(h.astype('f4')); s.b.from_numpy(base.astype('f4')); s.seed = seed; s.per = per; s.o = ti.field(ti.f32, h.shape); s.o.from_numpy(off.astype('f4'))
        ij = np.argwhere(h > base + 1.).astype('i4'); s.k = len(ij); s.src = ti.Vector.field(2, ti.i32, max(s.k, 1)); s.src.from_numpy(ij)
    @ti.func
    def hard(s, z, i, j):  # 地層の硬さ 0..1（硬い冠岩は崖に、軟らかい層は斜面になる）
        q = z / s.per + s.o[i, j]; t = q + ti.sin(q * .357) + .5 * ti.sin(q * .83 + 1.); f = t - ti.floor(t); return .25 + .75 * ti.math.smoothstep(.45, .60, f) * (1 - ti.math.smoothstep(.93, 1., f))
    @ti.func
    def grad(s, x, y):
        i = ti.math.clamp(ti.floor(x, ti.i32), 1, s.n - 3); j = ti.math.clamp(ti.floor(y, ti.i32), 1, s.m - 3); u = x - i; v = y - j; a, b, c, d = s.h[i, j], s.h[i + 1, j], s.h[i, j + 1], s.h[i + 1, j + 1]
        return ti.Vector([(b - a) * (1 - v) + (d - c) * v, (c - a) * (1 - u) + (d - b) * u]) / s.dx, (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v, i, j, u, v
    @ti.kernel
    def drops(s, N: ti.i32, life: ti.i32, ke: ti.f32, kd: ti.f32, cap: ti.f32):
        for q in range(N):
            p = s.src[ti.random(ti.i32) % s.k if False else ti.cast(ti.random() * s.k, ti.i32) % s.k]; x = p[0] + ti.random(); y = p[1] + ti.random(); dr = ti.Vector([0., 0.]); v = 1.; w = 1.; sed = 0.
            for t in range(life):
                g, z, i, j, u, r = s.grad(x, y); dr = dr * .25 - g * .75; L = dr.norm()
                if L < 1e-5: break
                dr /= L; X = x + dr[0]; Y = y + dr[1]
                if X < 2 or Y < 2 or X > s.n - 4 or Y > s.m - 4: break
                _, z2, _, _, _, _ = s.grad(X, Y); dz = z2 - z; c = ti.max(-dz / s.dx, .02) * v * w * cap * s.dx
                wt = ti.Vector([(1 - u) * (1 - r), u * (1 - r), (1 - u) * r, u * r]); A = 0.
                if dz > 0 or sed > c: A = ti.min(dz, sed) if dz > 0 else (sed - c) * kd
                else: A = -ti.min((c - sed) * ke * (1.15 - s.hard(z, i, j)), -dz)
                s.h[i, j] += A * wt[0]; s.h[i + 1, j] += A * wt[1]; s.h[i, j + 1] += A * wt[2]; s.h[i + 1, j + 1] += A * wt[3]; sed -= A
                v = ti.sqrt(ti.max(v * v - dz * .25, .05)); v = ti.min(v, 6.); w *= .975; x = X; y = Y
    @ti.kernel
    def talus(s, k: ti.f32):  # 軟らかい層ほど緩い角度まで崩れる
        for i, j in s.h:
            h = s.h[i, j]; q = 0.
            if 0 < i < s.n - 1 and 0 < j < s.m - 1:
                for a in range(-1, 2):
                    for b in range(-1, 2):
                        if a != 0 or b != 0:
                            g = s.h[i + a, j + b]; L = s.dx * ti.sqrt(ti.cast(a * a + b * b, ti.f32)); H = s.hard(ti.max(g, h), i, j); tn = .72 + 5.5 * H * H * H; e = ti.abs(g - h) - tn * L
                            if e > 0: q += e if g > h else -e
            s.d[i, j] = q * k
        for i, j in s.h: s.h[i, j] = ti.max(s.h[i, j] + s.d[i, j], s.b[i, j] - 60)
    def run(s, rounds, N, life=60, ke=.22, kd=.12, cap=2.6):
        for _ in range(rounds):
            s.drops(N, life, ke, kd, cap)
            for _ in range(5): s.talus(.09)
        return s.h.to_numpy()
def refine(R, base, drift, dx, per, off, seed):
    """格子を2倍に細かくして、崖に縦の割れ溝と、地層どおりの鋭い段を彫り足す（溝は水平に掘り込む量×傾き）"""
    from scipy import ndimage as nd
    up = lambda a, o: nd.zoom(a, 2, order=o, grid_mode=False, mode='nearest'); n = R.shape[0]; H = up(np.maximum(R, base - 60), 1); B = up(base, 1); O = up(off, 1); D = up(drift, 1); d2 = dx * (n - 1) / (2 * n - 1); r = np.random.default_rng(seed); H = np.where(H > B - 30, nd.gaussian_filter(H, .8), H); g = np.hypot(*np.gradient(H, d2)); cl = smooth(.45, 1.1, nd.gaussian_filter(g, 1.2)) * (H > B - 4); de = 0.
    for wl, a in ((62 / 10 * dx, .15), (27 / 10 * dx, .15), (13 / 10 * dx, .13)):
        q = nd.gaussian_filter(r.normal(0, 1, H.shape), wl / d2 / 3.2); q /= q.std(); de = de + a * wl * (np.clip(1.15 - np.abs(q) * 1.5, 0, 1.15) ** 1.5 - .25)  # 尾根に折れ目のある溝
    H = H - cl * np.minimum(g, 2.6) * de; u = H / per + O; t = strata(u); f = t - np.floor(t); f2 = np.where(f < .45, f * .50, .225 + (f - .45) * 1.409); dt = 1 + .357 * np.cos(u * .357) + .415 * np.cos(u * .83 + 1.); H = H + .85 * cl * (f2 - f) / dt * per
    return H.astype('f4'), D.astype('f4'), d2
def vnoise(ang, seed, oct=5, k0=3):  # 角度まわりの滑らかなゆらぎ
    r = np.random.default_rng(seed); z = 0
    for o in range(oct): k = k0 * 2 ** o; z = z + .62 ** o * (np.cos(k * ang + r.uniform(0, 6.28)) * r.uniform(.4, 1) + np.sin((k + 1) * ang + r.uniform(0, 6.28)) * r.uniform(.3, .8))
    return z / 1.7
def mesa(X, Y, x, y, r, h, base, seed, stretch=1., yaw=0., tiers=2, talus=.95):
    c, s = math.cos(yaw), math.sin(yaw); u = ((X - x) * c + (Y - y) * s) / stretch; v = -(X - x) * s + (Y - y) * c; d = np.hypot(u, v); a = np.arctan2(v, u); R = r * (1 + .20 * vnoise(a, seed)); q = d - R; o = np.full(X.shape, -1e3)
    for t in range(tiers):
        H = h * (1 - .42 * t); off = r * .30 * t + (18 * vnoise(a, seed + 9 + t, 6, 5) if t else 0); e = q - off; cl = H * (.42 if t == 0 else .30); w = 14.; z = np.where(e < 0, H + 3 * np.sin(u * .02 + seed) * np.cos(v * .017), np.where(e < w, H - cl * smooth(0, w, e), (H - cl) * np.exp(-np.maximum(e - w, 0) / (talus * max(H - cl, 1)) * 1.) * 1.06 - (H - cl) * .06)); o = np.maximum(o, z)
    return base + np.where(o < 0, -1e3, o)
def field(which, seed=11):
    r = np.random.default_rng(seed)
    if which == 'R':  # 遠い岩山: 都の背後は空けて、右手と左奥に群れを置く規則（方位, 距離, 半径, 高さ, 数）
        dx = 10.; x0, y0 = -7600., -6400.; n, m = 1500, 1500; X, Y = np.meshgrid(x0 + np.arange(n) * dx, y0 + np.arange(m) * dx, indexing='ij'); T = load(); T.ground = None; T.rocks = []; base = T.height(X, Y); h = np.full(X.shape, -1e3); L = []
        G = [((21, 38), (2500, 4600), (130, 420), (150, 300), 7), ((19, 26), (4700, 6200), (300, 620), (260, 380), 3), ((-34, -17), (3600, 6200), (160, 520), (110, 230), 6), ((-14, -4), (5600, 7000), (180, 420), (90, 170), 3), ((60, 150), (1500, 5000), (120, 420), (90, 240), 6), ((165, 300), (1800, 5600), (120, 480), (90, 260), 9)]
        def put(x, y, w, f):  # 必要な窓だけ計算する
            i0, i1 = np.clip([(x - w * 1.6 - x0) / dx, (x + w * 1.6 - x0) / dx], 0, n).astype(int); j0, j1 = np.clip([(y - w * 1.6 - y0) / dx, (y + w * 1.6 - y0) / dx], 0, m).astype(int)
            if i1 > i0 and j1 > j0: q = np.s_[i0:i1, j0:j1]; h[q] = np.maximum(h[q], f(X[q], Y[q]))
        for g, (az, D, R, H, k) in enumerate(G):
            for i in range(k):
                for _ in range(40):
                    a = math.radians(r.uniform(*az)); d = r.uniform(*D); x, y = d * math.sin(a), d * math.cos(a); ra = r.uniform(*R)
                    if all(math.hypot(x - p[0], y - p[1]) > (ra + p[2]) * .9 for p in L): break
                L.append((x, y, ra)); HH, st, yw = r.uniform(*H), r.uniform(1, 1.9), r.uniform(0, 3.14); b = float(np.median(T.height(x + np.linspace(-1, 1, 9) * ra, np.full(9, y)))) - 6; put(x, y, ra * 2.2 + 900, lambda A, B: mesa(A, B, x, y, ra, HH, b, seed * 100 + g * 20 + i, st, yw))
                for _ in range(int(r.integers(1, 4))):  # はぐれた岩の塔
                    a2 = r.uniform(0, 6.28); q = ra * r.uniform(1.4, 2.4); xx, yy, rr, hh, sd = x + q * math.cos(a2), y + q * math.sin(a2), r.uniform(22, 60), r.uniform(.35, .8) * H[0], int(r.integers(1e6)); put(xx, yy, rr * 2 + 600, lambda A, B: mesa(A, B, xx, yy, rr, hh, b, sd, tiers=1, talus=.7))
        return x0, y0, dx, h, base, (3, 90000, 46), 500.
    dx = 1.6; n = m = 720; x0, y0 = CITY[0] - n * dx / 2, CITY[1] - m * dx / 2; X, Y = np.meshgrid(x0 + np.arange(n) * dx, y0 + np.arange(m) * dx, indexing='ij'); T = load(); T.ground = None; T.rocks = []; base = T.height(X, Y); a = np.arctan2(Y - CITY[1], X - CITY[0]); d = np.hypot(X - CITY[0], (Y - CITY[1]) * 1.12); h = np.full(X.shape, -1e3); b = float(np.median(base[d < 260]))
    nz = np.random.default_rng(77); from scipy import ndimage as nd; rough = nd.gaussian_filter(nz.normal(0, 1, h.shape), 5) * 18; gul = lambda sd: np.abs(vnoise(a, sd, 4, 17)) ** .8  # 縦の谷筋（鋭い切れ込み）
    for k, (R, H, w) in enumerate(((292, 34, 15), (206, 50, 9), (128, 66, 8), (62, 84, 7))):  # 4段の台地。縁は「硬い層＝垂直の崖／軟らかい層＝棚」の積み重ねと、足もとの崖錐
        e = d - R * (1 + .06 * vnoise(a, 40 + k, 5, 3)); 
        if k == 0:
            e = e + 3.4 * gul(61) - 1.2 + .9 * rough; n = 6; z = np.full(X.shape, -1e3); off = 0.
            for q in range(n): top = H * (1 - .115 * q); z = np.maximum(z, np.where(e < off, top, np.where(e < off + 1.0, top - H * .115 * np.clip(e - off, 0, 1), -1e3))); off += (1.2, 3.8, 1.6, 5.2, 2.2, 3.0)[q] * (1 + .45 * vnoise(a, 90 + q, 4, 7))
            z = np.maximum(z, np.where(e > 0, H * .40 * (1.25 - .5 * gul(63)) * np.exp(-np.maximum(e - 9, 0) / 21.) - 1.0 + .5 * rough, -1e3)); h = np.maximum(h, z)
        else: h = np.maximum(h, np.where(e < 0, H, np.where(e < w, H - H * .26 * smooth(0, w, e), -1e3)))
    return x0, y0, dx, h + max(b, 0) * .3, base, (2, 26000, 30), 60.
if __name__ == '__main__':
    w = sys.argv[1]; t0 = time.time(); x0, y0, dx, h, base, (rd, N, life), fade = field(w); t1 = time.time(); ti.init(arch=ti.cpu, cpu_max_num_threads=4, random_seed=5); h0 = h.copy(); top = None
    if w == 'C': X, Y = np.meshgrid(x0 + np.arange(h.shape[0]) * dx, y0 + np.arange(h.shape[1]) * dx, indexing='ij')
    per = 17. if w == 'R' else 6.5; off = dip(*np.meshgrid(x0 + np.arange(h.shape[0]) * dx, y0 + np.arange(h.shape[1]) * dx, indexing='ij'), w == 'C'); E = Erode(np.maximum(h, base - 30), base, dx, per=per, off=off); R = E.run(rd, N, life); 
    if w == 'C': g = np.hypot(*np.gradient(h0, dx)); from scipy import ndimage as nd; flat = nd.gaussian_filter((nd.maximum_filter(g, 5) < .08).astype('f4') * (h0 > base + 8), 1.2); R = R * (1 - flat) + h0 * flat  # 街の敷地は平らに保つ
    t2 = time.time(); n = h.shape[0]; sand0 = np.maximum(base, np.minimum(R, base)); D = Dunes(n, dx, bed=np.minimum(R, 1e4)); D.h.from_numpy(np.maximum(R, base).astype('f4')); D.S.copy_from(D.h); D.run(48 if w == 'R' else 160, 40. if w == 'R' else 8., 2.2 if w == 'R' else .45, ((196, .6), (168, .25), (226, .15)), 5, cap=2.6, episode=24 if w == 'R' else 45, log=False)
    H = D.h.to_numpy(); full = np.maximum(R, base); from scipy import ndimage as nd2
    near = np.clip(nd2.gaussian_filter((R > base + 2).astype('f4'), (170. if w == 'R' else 26.) / dx) * 3.5, 0, 1); drift = nd2.gaussian_filter(np.clip(H - full, -8, 25), 2.2 if w == 'R' else 1.2) * near  # 岩のまわりだけ、砂丘の移動でなく吹き寄せだけを残す
    if w == 'R': XX, YY = np.meshgrid(x0 + np.arange(n) * dx, y0 + np.arange(h.shape[1]) * dx, indexing='ij'); drift *= smooth(1300, 1900, np.hypot(XX, YY)); R = np.where(np.hypot(XX, YY) < 480, -60., R)  # 泉のまわりに岩は無い（古い砂面が顔を出すのを防ぐ）
    h2, dr2, d2 = refine(R.astype('f4'), base.astype('f4'), drift.astype('f4'), dx, per, off, 31)
    if w == 'R': XX = np.hypot(*np.meshgrid(x0 + np.arange(h2.shape[0]) * d2, y0 + np.arange(h2.shape[1]) * d2, indexing='ij')); h2 = np.where(XX < 480, -60., h2).astype('f4')
    else: from scipy import ndimage as nd3; fl = np.clip(nd3.zoom(flat, 2, order=1, mode='nearest'), 0, 1); h2 = (h2 * (1 - fl) + fl * nd3.zoom(R, 2, order=1, mode='nearest')).astype('f4')
    np.savez(cache(f'_rk_{w}.npz'), x0=x0, y0=y0, dx=d2, h=h2, top=H.astype('f4'), drift=dr2, fade=fade); import os; os.replace(cache(f'_rk_{w}.npz'), cache(f'rock_{w}.npz'))
    print(f'岩 {w}: {h.shape} 準備 {t1-t0:.0f}s 浸食 {t2-t1:.0f}s 砂 {time.time()-t2:.0f}s 高さ {H.min():.0f}..{H.max():.0f} 岩の占有 {(R>base).mean():.3f}'); shade(h2 if w == 'C' else np.maximum(h2, np.repeat(np.repeat(base, 2, 0), 2, 1)), d2, az=80, el=10.5, size=1500, out=cache(f'rock_{w}.png'))

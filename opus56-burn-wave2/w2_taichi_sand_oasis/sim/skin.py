"""砂丘の肌（窪地 N2 と外海 L3 の仕上げ）。風のカーネルで育った大きな砂丘に、格子が粗くて丸まる細部を Taichi で彫り直す。
 1) 滑落面: 最も急な向きへ粒を流した跡（ノイズを斜面に沿って運ぶ線積分）＝縦に走る砂の流れ跡。流れた所は新しい明るい砂
 2) 風の筋: 斜面で曲げられた風に沿ってノイズを運ぶ。低い筋と、風下に溜まった細かい砂の色
 3) 二次の低い砂丘: 風紋カーネルの結果を 60 倍と 140 倍の大きさで、むらを付けて重ねる（波長 6m と 13m、高さ 10〜50cm）
 python -m sim.skin → patch_N2.npz（元は patch_N2raw.npz）、skin_L3.npz"""
import sys, os, time, math, numpy as np, taichi as ti
from scipy import ndimage as nd
from core.paths import cache
from core.terrain import smooth, shore
from core.shade import shade
W0 = math.radians(196.); WX, WY = math.cos(W0), math.sin(W0)
@ti.func
def wr(q, n): return ((q % n) + n) % n
@ti.kernel
def lic(h: ti.types.ndarray(), no: ti.types.ndarray(), out: ti.types.ndarray(), dx: ti.f32, L: ti.i32, st: ti.f32, mode: ti.i32, wx: ti.f32, wy: ti.f32, wrap: ti.i32):
    n, m = h.shape[0], h.shape[1]
    for i, j in ti.ndrange(n, m):
        s = 0.; w = 0.
        for sg in range(2):
            x, y = ti.cast(i, ti.f32), ti.cast(j, ti.f32)
            for k in range(L):
                a, b = ti.floor(x, ti.i32), ti.floor(y, ti.i32); u, v = x - a, y - b
                if wrap == 0 and (a < 1 or b < 1 or a > n - 3 or b > m - 3): break
                gx = ((h[wr(a + 1, n), wr(b, m)] - h[wr(a - 1, n), wr(b, m)]) * (1 - u) + (h[wr(a + 2, n), wr(b, m)] - h[wr(a, n), wr(b, m)]) * u) / (2 * dx); gy = ((h[wr(a, n), wr(b + 1, m)] - h[wr(a, n), wr(b - 1, m)]) * (1 - v) + (h[wr(a, n), wr(b + 2, m)] - h[wr(a, n), wr(b, m)]) * v) / (2 * dx)
                d = ti.Vector([-gx, -gy])
                if mode == 1: d = ti.Vector([wx, wy]) - .9 * ti.Vector([gx, gy]) * ti.cast((gx * wx + gy * wy) > 0, ti.f32) - .5 * ti.Vector([gx, gy])
                l = d.norm(1e-6); d = d / l * st * (1. if sg == 0 else -1.)
                q = (no[wr(a, n), wr(b, m)] * (1 - u) + no[wr(a + 1, n), wr(b, m)] * u) * (1 - v) + (no[wr(a, n), wr(b + 1, m)] * (1 - u) + no[wr(a + 1, n), wr(b + 1, m)] * u) * v; g = 1. - ti.cast(k, ti.f32) / L; s += q * g; w += g; x += d[0]; y += d[1]
                if mode == 0 and l < .18: break
        out[i, j] = s / ti.max(w, 1e-6)
def shift(H, d, dx, wrap):  # 風下へ d m ずらした点の値
    n, m = H.shape; i, j = np.meshgrid(np.arange(n) + WX * d / dx, np.arange(m) + WY * d / dx, indexing='ij'); return nd.map_coordinates(H, [i, j], order=1, mode='grid-wrap' if wrap else 'nearest')
def norm(a): a = a - a.mean(); return a / a.std()
def skin(H, dx, X, Y, seed, near, wrap=False, crest=(), lam=60., amp2=.72, sh=.13, sw=.24, ll=44., lw=40., cs=1.1):
    """near: 0..1 の「触ってよい度合い」。返り値: 高さ、流れ跡 slide、風の筋 dep"""
    r = np.random.default_rng(seed); md = 'wrap' if wrap else 'nearest'; G = lambda a, s: nd.gaussian_filter(a, s, mode=md); H = H.astype(np.float32); H1 = G(H, .75)  # 格子1つ分のがたつきだけ均す
    for a, b, mx in crest:
        g = (shift(H1, 2 * dx, dx, wrap) - shift(H1, -2 * dx, dx, wrap)) / (4 * dx); W = shift(H1, -a, dx, wrap) + a * np.clip(shift(g, -a, dx, wrap), 0, .32); L = shift(H1, b, dx, wrap) + b * .62; lee = smooth(.30, .50, -shift(g, b, dx, wrap)); up = np.clip(np.minimum(W, L) - H1, 0, mx) * lee; H1 = H1 + near * G(up, .55)
    gx, gy = np.gradient(H1, dx); sl = np.degrees(np.arctan(np.hypot(gx, gy))); gw = gx * WX + gy * WY; lee = smooth(23, 29, G(sl, .8)) * smooth(-.10, -.30, G(gw, 1.))
    no = norm(G(r.normal(0, 1, H.shape), cs)).astype('f4'); o = np.zeros(H.shape, 'f4'); lic(H1.astype('f4'), no, o, dx, int(ll / dx), 1., 0, WX, WY, int(wrap)); A = np.clip(norm(o), -2.2, 2.6); patchy = smooth(-.2, 1.1, norm(G(r.normal(0, 1, H.shape), 16 / max(dx, 1))))
    tong = smooth(.15, 1.3, A) * (.12 + .88 * patchy); H2 = H1 + near * lee * sh * (1.35 * tong - .55 * smooth(.2, -1.4, A)); slide = lee * (.10 + 2.3 * smooth(.05, 1.5, A) * (.5 + .5 * patchy))  # 色は形より広く見せる（日陰の面でも流れ跡が読めるように）
    no = norm(G(r.normal(0, 1, H.shape), cs * 1.2)).astype('f4'); o2 = np.zeros(H.shape, 'f4'); lic(G(H1, 3.).astype('f4'), no, o2, dx, int(lw / dx), 1., 1, WX, WY, int(wrap)); B = np.clip(norm(o2), -2.2, 2.6); fl = 1 - smooth(16, 24, sl)
    H2 = H2 + near * fl * sw * B * (.4 + .6 * patchy); dep = fl * smooth(.35, 1.8, B)
    from core.terrain import sample
    a = np.load(cache('ripples.npy')); c, s = WX, WY; q = lam / 60.
    for lm, am, cover, k2 in ((lam * 2.3, amp2 * .62, (-.1, 1.3), 1), (lam, amp2, (-.5, 1.3), 2)):  # 大（波長 13m）と小（6m）を、別々のむらで重ねる
        z = lm / 60.; wob = z * (9 * np.sin(X * .021 / z + Y * .013 / z + k2) + 6 * np.sin(Y * .033 / z - X * .008 / z) + 3 * np.sin(X * .071 / z + 2 * np.sin(Y * .043 / z))); u, v = X * c + Y * s + wob, -X * s + Y * c + wob * .6; k = 100. / lm; mm = smooth(.3, .7, .5 + .5 * np.sin(X * .0157 / z + 1.3 * np.sin(Y * .0117 / z)) * np.sin(Y * .0139 / z + 1.1 * np.sin(X * .0087 / z)))
        rp = sample(a, u * k + 137 * k2, v * k, wrap=True, cubic=False) * (1 - mm) + sample(a, u * k * .71 + 311, v * k * .71 + 97 * k2, wrap=True, cubic=False) * 1.25 * mm; env = smooth(*cover, norm(G(r.normal(0, 1, H.shape), 30 * q / max(dx, 1)))); H2 = H2 + near * (1 - smooth(13, 21, sl)) * env * .0062 * lm * am * rp
    return H2.astype('f4'), slide.astype('f4'), dep.astype('f4')
if __name__ == '__main__':
    t0 = time.time(); ti.init(arch=ti.cpu, cpu_max_num_threads=3); f = cache('patch_N2raw.npz')
    if not os.path.exists(f) or os.path.getmtime(cache('patch_N2.npz')) > os.path.getmtime(f) and 'skin' not in np.load(cache('patch_N2.npz')).files: import shutil; shutil.copy(cache('patch_N2.npz'), f)
    d = dict(np.load(f)); H = d['h']; dx = float(d['dx']); X, Y = np.meshgrid(float(d['x0']) + np.arange(H.shape[0]) * dx, float(d['y0']) + np.arange(H.shape[1]) * dx, indexing='ij'); sd = shore(X, Y); rr = np.hypot(X, Y - 20)
    near = smooth(10, 34, sd) * smooth(44, 74, np.hypot(X, Y - 27)) * (1 - .75 * smooth(1.25, .7, np.hypot((X - 2) / 44, (Y + 50) / 40))) * (.70 + .45 * smooth(90, 220, rr)); a2 = np.degrees(np.arctan2(X - 3, Y + 61)); cor = smooth(-7, -3, a2) * smooth(21, 17, a2) * (Y > -40); near = near * (1 - .15 * cor)  # 都への見通しでは控えめに
    H2, sl, dp = skin(H, dx, X, Y, 5, near)
    w = smooth(1.5, .7, np.hypot((X + 5) / 9, (Y + 63) / 15)) * smooth(-45, -49, Y); H2 = (H2 * (1 - w) + w * nd.gaussian_filter(H2, 6. / dx)).astype('f4'); sl = (sl * (1 - w)).astype('f4')  # 全景カメラの足もとの細い砂丘の角（俯瞰で黒い舌に見えた）をなだらかに
    print(f'N2 稜線と肌 {time.time()-t0:.0f}s 変化 {np.abs(H2-H).mean():.3f} 最大 {np.abs(H2-H).max():.2f} m'); d.update(h=H2, slide=sl, streak=dp, skin=1); np.savez(cache('_n2.npz'), **d); os.replace(cache('_n2.npz'), cache('patch_N2.npz')); shade(H2[500:1100, 500:1200], dx, az=80, el=10.5, size=1200, out=cache('skin_n2.png')); shade(H[500:1100, 500:1200], dx, az=80, el=10.5, size=1200, out=cache('skin_n2_0.png')); t1 = time.time()
    e = np.load(cache('dunes_L3.npz')); H = e['h']; dx = float(e['dx']); n = H.shape[0]; X, Y = np.meshgrid(np.arange(n) * dx, np.arange(n) * dx, indexing='ij'); H3, sl, dp = skin(H, dx, X, Y, 6, np.ones(H.shape), wrap=True, crest=(), lam=420., amp2=.55, sh=.45, sw=.5, ll=170., lw=200., cs=.8); np.savez(cache('skin_L3.npz'), h=H3, slide=sl, streak=dp, dx=dx); shade(H3[:500, :600], dx, az=80, el=10.5, size=1200, out=cache('skin_l3.png')); print(f'L3 {time.time()-t1:.0f}s 変化 {np.abs(H3-H).mean():.2f} 最大 {np.abs(H3-H).max():.1f} m')

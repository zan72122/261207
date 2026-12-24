"""風紋（Nishimori-Ouchi 1993 の跳躍＋匍行）。高い所の粒ほど遠くへ跳ぶだけで、分岐や欠陥を持つ風紋が育つ。周期タイル。
 1格子=1cm、波長 約10cm。 python -m sim.ripples"""
import sys, time, numpy as np, taichi as ti
from core.paths import cache
N = 1024
ti.init(arch=ti.cpu, cpu_max_num_threads=int(sys.argv[1]) if len(sys.argv) > 1 else 3, random_seed=5)
h = ti.field(ti.f32, (N, N)); d = ti.field(ti.f32, (N, N))
@ti.kernel
def hopk(L0: ti.f32, b: ti.f32, q: ti.f32, ang: ti.f32):
    for i, j in d: d[i, j] = 0.0
    for i, j in h:
        L = ti.max(L0 + b * h[i, j], .5); x = i + L * ti.cos(ang) ; y = j + L * ti.sin(ang); a = ti.cast(ti.floor(x), ti.i32); c = ti.cast(ti.floor(y), ti.i32); u = x - a; v = y - c
        d[i, j] -= q
        d[a % N, c % N] += q * (1 - u) * (1 - v); d[(a + 1) % N, c % N] += q * u * (1 - v); d[a % N, (c + 1) % N] += q * (1 - u) * v; d[(a + 1) % N, (c + 1) % N] += q * u * v
@ti.kernel
def creep(D: ti.f32):
    for i, j in h: h[i, j] += d[i, j]
    for i, j in d:
        p, m, r, l = (i + 1) % N, (i - 1) % N, (j + 1) % N, (j - 1) % N
        d[i, j] = D * ((h[p, j] + h[m, j] + h[i, r] + h[i, l]) / 6 + (h[p, r] + h[p, l] + h[m, r] + h[m, l]) / 12 - h[i, j])
    for i, j in h: h[i, j] += d[i, j]
if __name__ == '__main__':
    r = np.random.default_rng(2); h.from_numpy((r.random((N, N)) * .15).astype('f4')); t0 = time.time(); n = 1500
    for k in range(n): hopk(5.6, 1.7, .10, .16 * np.sin(k / 170.)); creep(.42)
    a = h.to_numpy(); a -= a.mean(); print('風紋', a.std(), np.percentile(a, [1, 99]), f'{time.time()-t0:.0f}s'); 
    from scipy.ndimage import gaussian_filter
    a = gaussian_filter(a, .7, mode='wrap'); a /= np.percentile(a, 99) - np.percentile(a, 1); f = np.abs(np.fft.rfft(a, axis=0)).mean(1); print('波長 cm', N / (np.argmax(f[4:]) + 4)); np.save(cache('ripples.npy'), a.astype('f4'))
    from core.shade import shade
    shade(a[:512, :512] * 1.4, 1., az=80, el=16, size=700, out=cache('ripples.png'))

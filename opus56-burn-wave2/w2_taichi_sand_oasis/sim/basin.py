"""泉の窪地（N2 層）: 大きな砂丘列の中から場所を選び、窪地・光の通り道・都への見通しを敷いてから、
 同じ風のカーネルをもう一度流して稜線と吹きだまりを組み直す。 python -m sim.basin [it]"""
import sys, time, numpy as np, taichi as ti
from core.paths import cache
from core.terrain import sample, shore, smooth, CITY
from core.shade import shade
from sim.dunes import Dunes, fractal
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def gauss(X, Y, x, y, sx, sy=None): return np.exp(-.5 * (((X - x) / sx) ** 2 + ((Y - y) / (sy or sx)) ** 2))
def pick():  # 砂丘列の中で、窪地にふさわしい場所を点数で選ぶ
    d = np.load(cache('dunes_L3.npz')); h = d['h']; dx = float(d['dx']); n = h.shape[0]; from scipy import fft as sf
    f = np.fft.fftfreq(n) * n * dx; X, Y = np.meshgrid(f, f, indexing='ij'); r = np.hypot(X, Y); az = np.degrees(np.arctan2(X, Y)) % 360
    K = lambda m: m / m.sum(); W = 1.5 * K((r < 60) * 1.) + .9 * K(((r > 60) & (r < 330) & (az > 62) & (az < 100)) * 1.) + .8 * K(((r > 60) & (r < 700) & ((az > 350) | (az < 28))) * 1.) - .9 * K(((r > 95) & (r < 190) & (az > 230) & (az < 330)) * 1.) - .5 * K(((r > 110) & (r < 200) & (az > 150) & (az < 215)) * 1.)
    S = sf.irfft2(sf.rfft2(h) * np.conj(sf.rfft2(W)), s=h.shape); i, j = np.unravel_index(np.argmin(S), S.shape); return i, j
if __name__ == '__main__':
    it = int(sys.argv[1]) if len(sys.argv) > 1 else 260; sc = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0; off = pick(); np.savez(cache('layout.npz'), off3=off); print('L3 の原点', off)
    from core.terrain import load
    T = load(); T.patches = []; dx = .95 * sc; n = int(1600 / sc); x0, y0 = -760., -560.; X, Y = np.meshgrid(x0 + np.arange(n) * dx, y0 + np.arange(n) * dx, indexing='ij')
    h = T.height(X, Y); r = np.hypot(X, Y); az = np.degrees(np.arctan2(X, Y)) % 360; d = shore(X, Y); shade(h, dx, out=cache('basin0.png'))
    e = smooth(50, 62, az) * smooth(118, 104, az); h = h * (1 - e) + e * smin(h, 2.5 + .115 * r, 9)               # 朝日の通り道
    a2 = (az + 180) % 360 - 180; c = smooth(-14, -4, a2) * smooth(44, 32, a2) * smooth(900, 600, r); h = h * (1 - c) + c * smin(h, 8.5 + .010 * r, 8)  # 都への見通し
    h += 15 * gauss(X, Y, -34, -112, 30, 24) + 16 * gauss(X, Y, -150, 40, 38, 60) + 10 * gauss(X, Y, 92, -78, 26, 22)  # 手前・西・南東の肩（このあと風で崩す）
    wob = 6 * np.sin(X * .035 + 1) * np.cos(Y * .031) + 3 * np.sin(X * .083 - Y * .06)
    outer = smooth(10, 74, d + wob); floor = np.where(d < 0, -2.6 * (1 - np.exp(d / 5.5)), 2.6 * (1 - np.exp(-d / 24.)) + .02 * d)
    inn = np.hypot(X - 1, Y - 34); town = 5.6 * smooth(40, 6, inn) * smooth(0, 14, d); floor = floor + town
    h = h * outer + floor * (1 - outer); keep = 1 - smooth(6, 26, d + wob * .4) * smooth(40, 58, np.hypot(X - 1, (Y - 30) * .8))
    bed = np.where(keep > .02, h - .25 - 6 * (1 - keep), -40.); ti.init(arch=ti.cpu, cpu_max_num_threads=4, random_seed=3); D = Dunes(n, dx, bed=bed); D.h.from_numpy(h.astype('f4')); D.S.copy_from(D.h)
    t = D.run(it, 7.0, .30, ((196, .6), (168, .25), (226, .15)), 5, cap=2.8, episode=70); H = D.h.to_numpy(); H = H * (1 - keep) + h * keep
    np.savez(cache('patch_N2.npz'), x0=x0, y0=y0, dx=dx, h=H.astype('f4'), fade=130., slide=np.clip(D.slide.to_numpy(), 0, 4).astype('f4'), dep=np.clip(D.dep.to_numpy(), 0, 8).astype('f4'))
    shade(H, dx, az=80, el=10.5, size=1000, out=cache('basin1.png')); print(f'N2 {n} {dx} {it}回 {t:.0f}s 高さ {H.min():.1f}..{H.max():.1f}')

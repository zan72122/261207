"""泉の窪地（N2 層）: 大きな砂丘列の中から場所を選び、窪地・光の通り道・都への見通しを敷いてから、
 同じ風のカーネルをもう一度流して稜線と吹きだまりを組み直す。 python -m sim.basin [it]"""
import sys, time, numpy as np, taichi as ti
from core.paths import cache
from core.terrain import sample, shore, smooth, CITY
from core.shade import shade
from sim.dunes import Dunes, fractal
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def gauss(X, Y, x, y, sx, sy=None): return np.exp(-.5 * (((X - x) / sx) ** 2 + ((Y - y) / (sy or sx)) ** 2))
def shoulder(X, Y, h):
    """全景の立ち位置の肩: 風の計算のあいだに南の砂丘が立ち位置へ動いてくるので、視野のくさびの中だけ「目線の下」に抑える。
    もとの斜面と 14.8 度の規則面の滑らかな小さい方なので、安息角は超えない"""
    f = smooth(1.0, .45, np.hypot((X - 2) / 44, (Y + 50 + 4 * np.sin(X * .09)) / 40)) * smooth(-33, -38, Y); c = 1.25 + .265 * np.maximum(-37 - Y, 0) - .045 * np.maximum(-64 - Y, 0) + .35 * np.sin(X * .11 + Y * .05); return h * (1 - f) + f * np.where(h > c - 3, smin(h, c, 1.6), h)
def pick():  # 砂丘列の中で、窪地にふさわしい場所を点数で選ぶ
    d = np.load(cache('dunes_L3.npz')); h = d['h']; dx = float(d['dx']); n = h.shape[0]; from scipy import fft as sf
    f = np.fft.fftfreq(n) * n * dx; X, Y = np.meshgrid(f, f, indexing='ij'); r = np.hypot(X, Y); az = np.degrees(np.arctan2(X, Y)) % 360
    K = lambda m: m / m.sum(); W = 1.5 * K((r < 60) * 1.) + .9 * K(((r > 60) & (r < 330) & (az > 62) & (az < 100)) * 1.) + .8 * K(((r > 60) & (r < 700) & ((az > 352) | (az < 18))) * 1.) - .9 * K(((r > 95) & (r < 190) & (az > 230) & (az < 330)) * 1.) - .5 * K(((r > 110) & (r < 200) & (az > 150) & (az < 215)) * 1.)
    S = sf.irfft2(sf.rfft2(h) * np.conj(sf.rfft2(W)), s=h.shape); i, j = np.unravel_index(np.argmin(S), S.shape); return i, j
if __name__ == '__main__':
    it = int(sys.argv[1]) if len(sys.argv) > 1 else 260; sc = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0; off = pick(); np.savez(cache('layout.npz'), off3=off); print('L3 の原点', off)
    from core.terrain import load
    T = load(); T.ground = None; T.patches = []; T.rocks = []; dx = .95 * sc; n = int(1600 / sc); x0, y0 = -760., -560.; X, Y = np.meshgrid(x0 + np.arange(n) * dx, y0 + np.arange(n) * dx, indexing='ij')
    h = T.height(X, Y); r = np.hypot(X, Y); az = np.degrees(np.arctan2(X, Y)) % 360; d = shore(X, Y); shade(h, dx, out=cache('basin0.png'))
    e = smooth(50, 62, az) * smooth(118, 104, az); h = h * (1 - e) + e * smin(h, 2.5 + .115 * r, 9)               # 朝日の通り道
    a2 = (az + 180) % 360 - 180; c = smooth(-12, -3, a2) * smooth(24, 15, a2) * smooth(900, 600, r); h = h * (1 - c) + c * smin(h, 8.5 + .010 * r, 8)  # 都への見通し
    v = smooth(-52, -40, a2) * smooth(48, 36, a2) * smooth(1000, 760, r); h = h * (1 - v) + v * h * np.clip((8 + .058 * r) / 50, .26, 1)           # 砂の海が幾重にも見えるよう、正面の近い尾根を抑える
    h += 11 * gauss(X, Y, -86, -14, 17, 26) + 5 * gauss(X, Y, 46, 66, 11, 26) + 9 * gauss(X, Y, 62, -62, 22, 20) + 10 * gauss(X, Y, -52, -84, 26, 18)  # 西・北東・南東・南西の肩（このあと風で崩す）
    f = smooth(44, 26, np.abs(X - 3)) * smooth(-30, -36, Y); h = h * (1 - f) + f * smin(h, 1.2 + .255 * np.maximum(-37 - Y, 0), 2.5)          # 手前の肩（全景の立ち位置）
    # 西の細い流れの通り道（泉の角から北西へ下る浅い谷。このあと風で縁が崩れる）
    from sim.spring import CH, spline; Q = spline(CH, 60); sq = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; w = (X > -190) & (X < 0) & (Y > -60) & (Y < 170); vx, vy = X[w], Y[w]; val = np.full(vx.shape, 1e3)
    for q, sk in zip(Q, sq): dd = np.hypot(vx - q[0], vy - q[1]); val = np.minimum(val, .35 - .012 * sk + np.maximum(dd - 5, 0) * (.055 + .075 * np.clip(dd / 60, 0, 1)))
    h[w] = smin(h[w], val, 2.5)
    wob = 6 * np.sin(X * .035 + 1) * np.cos(Y * .031) + 3 * np.sin(X * .083 - Y * .06)
    outer = smooth(9, 46, d + wob); floor = np.where(d < 0, -2.3 * (1 - np.exp(d / 4.5)), 2.6 * (1 - np.exp(-d / 24.)) + .02 * d)
    inn = np.hypot(X, (Y - 27) * .85); town = 4.6 * smooth(34, 6, inn) * smooth(0, 11, d); floor = floor + town
    from scipy.ndimage import gaussian_filter as gf; bl = smooth(3, 9, d) * smooth(34, 26, np.hypot(X, Y - 12.5)); floor = floor * (1 - bl) + gf(floor, 4.5 / dx) * bl  # 盛り土の中心の折れ目を消す
    h = h * outer + floor * (1 - outer); keep = 1 - smooth(6, 26, d + wob * .4) * smooth(30, 46, np.hypot(X, (Y - 27) * .8)); kv = np.ones(h.shape); kv[w] = smooth(4, 14, np.min([np.hypot(vx - q[0], vy - q[1]) for q in Q], 0)); keep = np.maximum(keep, 1 - kv)
    bed = np.where(keep > .02, h - .25 - 6 * (1 - keep), -40.); ti.init(arch=ti.cpu, cpu_max_num_threads=4, random_seed=3); D = Dunes(n, dx, bed=bed); D.h.from_numpy(h.astype('f4')); D.S.copy_from(D.h)
    t = D.run(it, 7.0, .42, ((196, .6), (168, .25), (226, .15)), 5, cap=2.8, episode=70); H = D.h.to_numpy(); H = shoulder(X, Y, H * (1 - keep) + h * keep)
    from scipy.ndimage import gaussian_filter as g2; Hs = g2(H, 1.7 * .95 / dx); wc = smooth(.05, .16, g2(np.abs(H - Hs), .8)); H = Hs * (1 - wc) + H * wc  # 数値のさざなみだけ均し、稜線の鋭さは残す
    np.savez(cache('patch_N2.npz'), x0=x0, y0=y0, dx=dx, h=H.astype('f4'), fade=130., slide=np.clip(D.slide.to_numpy(), 0, 4).astype('f4'), dep=np.clip(D.dep.to_numpy(), 0, 8).astype('f4'))
    shade(H, dx, az=80, el=10.5, size=1000, out=cache('basin1.png')); print(f'N2 {n} {dx} {it}回 {t:.0f}s 高さ {H.min():.1f}..{H.max():.1f}')

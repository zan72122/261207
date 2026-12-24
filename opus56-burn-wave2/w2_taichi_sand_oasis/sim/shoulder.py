"""全景の立ち位置の肩: 風の計算のあいだに南の砂丘が立ち位置へ動いてくるので、視野のくさびの中だけ「目線の下」に抑える。
 N2 と N1 に同じ規則を掛ける（斜面の上限はもとの斜面と規則面 14.8 度の滑らかな小さい方なので、安息角は超えない）。 python -m sim.shoulder"""
import numpy as np
from core.paths import cache
from core.terrain import smooth
from sim.basin import smin
def cap(X, Y, h):
    f = smooth(40, 20, np.abs(X - 2)) * smooth(-33, -38, Y); c = 1.25 + .265 * np.maximum(-37 - Y, 0) - .045 * np.maximum(-64 - Y, 0) + .35 * np.sin(X * .11 + Y * .05); return h * (1 - f) + f * np.where(h > c - 3, smin(h, c, 1.6), h)
if __name__ == '__main__':
    for f in ('patch_N2.npz', 'patch_N1.npz'):
        d = dict(np.load(cache(f))); n, m = d['h'].shape; dx = float(d['dx']); X, Y = np.meshgrid(float(d['x0']) + np.arange(n) * dx, float(d['y0']) + np.arange(m) * dx, indexing='ij'); h0 = d['h'].copy(); d['h'] = cap(X, Y, d['h']).astype('f4'); np.savez(cache(f), **d); print(f, '最大の低下 %.2f m' % (h0 - d['h']).max())

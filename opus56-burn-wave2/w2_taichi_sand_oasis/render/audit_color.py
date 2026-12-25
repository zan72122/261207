"""納品画像（8bit PNG）の色の監査。純白・純黒・R=G=B の画素を全数で数え、OKLCH の明度と彩度の範囲も出す。 python -m render.audit_color [フォルダ=shots] → 表（Markdown）"""
import sys, glob, os, numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
def oklch(a):
    c = a.astype(np.float32) / 255; c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
    l = np.cbrt(c @ np.array([.4122214708, .5363325363, .0514459929], 'f4')); m = np.cbrt(c @ np.array([.2119034982, .6806995451, .1073969566], 'f4')); s = np.cbrt(c @ np.array([.0883024619, .2817188376, .6299787005], 'f4'))
    return .2104542553 * l + .793617785 * m - .0040720468 * s, np.hypot(1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s)
if __name__ == '__main__':
    d = sys.argv[1] if len(sys.argv) > 1 else 'shots'; tot = np.zeros(4, np.int64); print('| 画像 | 大きさ | 純白 | 純黒 | R=G=B | 明度 L（0.1%〜99.9%） | 彩度 C の最小 |\n|---|---|---|---|---|---|---|')
    for n in ('full', 'nohero', 'princess', 'face', 'mid', 'far', 'aerial', 'material'):
        f = f'{d}/{n}.png'
        if not os.path.exists(f): print(f'| {n} | なし |'); continue
        a = np.asarray(Image.open(f).convert('RGB')); w = int((a == 255).all(-1).sum()); k = int((a == 0).all(-1).sum()); g = int(((a[..., 0] == a[..., 1]) & (a[..., 1] == a[..., 2])).sum()); L, C = oklch(a.reshape(-1, 3)); tot += [a.shape[0] * a.shape[1], w, k, g]
        print(f'| {n} | {a.shape[1]}×{a.shape[0]} | {w} | {k} | {g} | {np.percentile(L, .1):.2f}〜{np.percentile(L, 99.9):.2f} | {C.min():.4f} |')
    print(f'| 計 | {tot[0]:,} 画素 | {tot[1]} | {tot[2]} | {tot[3]} | | |')

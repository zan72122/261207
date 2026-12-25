# measure_image.py — what the picture is made of: every pixel of a picture in OKLab.
#   python3 -I tools/worldview/measure_image.py NAME=DIR_OR_FILES… > image.json      (X.mask.png next to X.png = which pixels shine by themselves)
import sys, json, os, glob
from multiprocessing import Pool
import numpy as np
from PIL import Image
A = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]]); B = np.array([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .7827717662, -.8086757660]])
LUT = np.array([(v / 255 / 12.92) if v <= 10 else ((v / 255 + .055) / 1.055) ** 2.4 for v in range(256)])
def measure(fn):
    im = Image.open(fn).convert('RGB'); p = np.asarray(im).reshape(-1, 3); q = np.cbrt(LUT[p] @ A.T) @ B.T; L, a, b = q.T; C = np.hypot(a, b); H = np.degrees(np.arctan2(b, a)) % 360; N = len(L); f = lambda m: round(100 * float(np.count_nonzero(m)) / N, 2)
    r = {'明るさL平均': round(float(L.mean()), 3), 'a平均': round(float(a.mean()), 3), 'b平均': round(float(b.mean()), 3), '暖色%': f(b > .0075), '寒色%': f(b < -.0075), '中間%': f(np.abs(b) <= .0075), '彩度C_中央': round(float(np.median(C)), 3), '彩度C_99%': round(float(np.percentile(C, 99)), 3), '彩度C_99.9%': round(float(np.percentile(C, 99.9)), 3), '彩度C_最大': round(float(C.max()), 3), '濃い色%': f((C > .11) & (L > .45)), '緑から青緑%': f((C > .04) & (H >= 100) & (H < 250)), '濃い寒色%': f((C > .11) & (L > .45) & (H >= 100) & (H < 350)), '純白': int((p.min(1) == 255).sum()), '純黒': int((p.max(1) == 0).sum()), '灰': int(((p[:, 0] == p[:, 1]) & (p[:, 1] == p[:, 2])).sum()), '色相10度ごと%': [f((H >= h) & (H < h + 10)) for h in range(0, 360, 10)]}
    m = fn[:-4] + '.mask.png'
    if os.path.exists(m): s = np.asarray(Image.open(m).convert('L')).reshape(-1) >= 128; r['自発光%'] = f(s); r['自発光の色相'] = [round(float(v)) for v in np.percentile(H[s & (C > .03)], [5, 50, 95])] if (s & (C > .03)).sum() > 50 else None
    return r
if __name__ == '__main__':
    jobs = []
    for a in sys.argv[1:]:
        n, d = a.split('=', 1); fs = sorted(glob.glob(d + '/*.png')) if os.path.isdir(d) else [d]; jobs += [(n, f) for f in fs if not f.endswith('.mask.png')]
    R = {}
    with Pool(4) as P:
        for (n, f), r in zip(jobs, P.map(measure, [f for _, f in jobs], chunksize=1)): R.setdefault(n, {})[os.path.basename(f)[:-4]] = r
    json.dump(R, sys.stdout, ensure_ascii=False, indent=1)

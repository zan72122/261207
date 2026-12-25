# measure_ideas.py DIR > ideas.json — the reactions, shot by tests/worldview/shoot_ideas.mjs: colour of what was added (X.added.png), or of what changed against the view just before (X前.png)
import sys, json, os, glob
from multiprocessing import Pool
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from measure_image import A, B, LUT, measure
def lab(fn): p = np.asarray(Image.open(fn).convert('RGB')).reshape(-1, 3); return np.cbrt(LUT[p] @ A.T) @ B.T
def one(fn):
    b = fn[:-4]; q = lab(fn); r = {k: v for k, v in measure(fn).items() if k in ('暖色%', '寒色%', '彩度C_最大', '濃い色%', '緑から青緑%', '濃い寒色%', '自発光%', '純白', '純黒', '灰')}
    m = np.asarray(Image.open(b + '.added.png').convert('L')).reshape(-1) >= 128; s = np.asarray(Image.open(b + '.mask.png').convert('L')).reshape(-1) >= 128
    def col(m): L, C, H = q[m, 0], np.hypot(q[m, 1], q[m, 2]), np.degrees(np.arctan2(q[m, 2], q[m, 1])) % 360; k = C > .03; return {'画面%': round(100 * m.mean(), 3), 'L中央': round(float(np.median(L)), 2), 'C最大': round(float(C.max()), 3), '色相5-50-95%': [round(float(v)) for v in np.percentile(H[k], [5, 50, 95])] if k.sum() > 9 else None}
    if m.sum() > 20: r['足した物'] = {**col(m), 'うち自発光%': round(100 * (m & s).mean(), 3)}
    f = b + '前.png'
    if os.path.exists(f): o = lab(f); d = np.abs(q - o).max(1) > .03; r['変わった所'] = {**(col(d) if d.sum() > 20 else {}), '明るさの差': round(float((q[d, 0] - o[d, 0]).mean()), 3) if d.any() else 0, '青黄軸bの差': round(float((q[d, 2] - o[d, 2]).mean()), 3) if d.any() else 0}
    return os.path.basename(b), r
if __name__ == '__main__':
    fs = sorted(f for f in glob.glob(sys.argv[1] + '/*.png') if '.mask' not in f and '.added' not in f and '前' not in f)
    with Pool(4) as P: json.dump(dict(P.map(one, fs, chunksize=1)), sys.stdout, ensure_ascii=False, indent=1)

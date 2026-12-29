# visual.js の出力を集計： python3 verify/visual.py 名前=フォルダ ...
import sys, glob, numpy as np
from PIL import Image
def lab(p):
    c = np.asarray(Image.open(p).convert('RGB').resize((299, 209), Image.BOX), dtype=np.float32) / 255
    c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); M1 = np.array([[.4122, .5363, .0515], [.2119, .6807, .1074], [.0883, .2817, .6300]]); M2 = np.array([[.2105, .7936, -.0041], [1.9780, -2.4286, .4506], [.0259, .7828, -.8087]])
    return np.cbrt(c @ M1.T) @ M2.T
for a in sys.argv[1:]:
    n, d = a.split('='); mv = []; ch = []; ar = []; lm = []
    for f in sorted(glob.glob(d + '/*a.png')):
        A, B = lab(f), lab(f.replace('a.png', 'b.png')); e = np.linalg.norm(A - B, axis=2); mv.append(e.mean() * 100); ar.append((e > .02).mean() * 100); C = np.hypot(A[..., 1], A[..., 2]); ch.append((C.mean(), np.percentile(C, 95))); lm.append(A[..., 0].mean())
    mv, ar, ch = np.array(mv), np.array(ar), np.array(ch); print(f'{n:5s} 動き(平均ΔE×100) 中央 {np.median(mv):.3f} 最大 {mv.max():.3f} | 動いた面積 中央 {np.median(ar):.2f}% 最大 {ar.max():.1f}% | 彩度C 平均 {ch[:,0].mean():.3f} 95% {ch[:,1].mean():.3f} | 明るさL {np.mean(lm):.2f}')

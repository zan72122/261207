"""検査：書き出した絵に純白・純黒・無彩色が無いこと、影が寒色（青紫）で光が暖色へ寄ることを数で確かめる。 python3 forge/check.py [画像…]"""
import sys, glob, os; sys.path.insert(0, os.path.dirname(__file__)); from kit import *
from PIL import Image
bad = 0
for p in sys.argv[1:] or sorted(glob.glob('shots/*.png')):
    a = np.asarray(Image.open(p).convert('RGB')); w = (a == 255).all(-1).sum(); k = (a == 0).all(-1).sum(); g = ((a[..., 0] == a[..., 1]) & (a[..., 1] == a[..., 2])).sum(); s = a[::4, ::4].reshape(-1, 3) / 255.; lin = np.where(s <= .04045, s / 12.92, ((s + .055) / 1.055) ** 2.4); lab = lin2lab(lin); L = lab[:, 0]; C = np.hypot(lab[:, 1], lab[:, 2]); hu = lambda m: np.degrees(np.arctan2(lab[m, 2].mean(), lab[m, 1].mean())) % 360; q = np.quantile(L, [.05, .95]); bad += int(w + k + g)
    print(f'{os.path.basename(p):12s} {a.shape[1]}x{a.shape[0]}  純白{w} 純黒{k} 無彩色{g} | L {L.min():.2f}–{L.max():.2f} 彩度の最小 {C.min():.4f} | 影の色相 {hu(L <= q[0]):.0f}° 光の色相 {hu(L >= q[1]):.0f}°')
print('合格' if bad == 0 else f'不合格 {bad} 画素'); sys.exit(bad > 0)

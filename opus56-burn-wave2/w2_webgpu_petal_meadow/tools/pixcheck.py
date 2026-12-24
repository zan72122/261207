"""最終画像の色の決まりを数える：純白 #ffffff・純黒 #000000・R=G=B の画素が 0 か。使い方: python3 tools/pixcheck.py shots/*.png"""
import sys, numpy as np
from PIL import Image
bad = 0
for f in sys.argv[1:]:
    a = np.asarray(Image.open(f).convert("RGB")).reshape(-1, 3).astype(int); w = int((a == 255).all(1).sum()); k = int((a == 0).all(1).sum()); g = int(((a[:, 0] == a[:, 1]) & (a[:, 1] == a[:, 2])).sum()); bad += w + k + g
    print(f"{f}: 画素 {len(a):,}  純白 {w}  純黒 {k}  R=G=B {g}  最大 {a.max(0).tolist()}  最小 {a.min(0).tolist()}")
print("合計 違反画素", bad); sys.exit(1 if bad else 0)

# 画像の輝度統計（線形 Y）。使い方: lum.py a.png b.jpg ...
import sys, numpy as np
from PIL import Image
for p in sys.argv[1:]:
    a = np.asarray(Image.open(p).convert('RGB'), float) / 255
    l = np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
    Y = l @ [.2126, .7152, .0722]
    mx, mn = a.max(-1), a.min(-1)
    q = np.percentile(Y, [5, 25, 50, 75, 95, 99]) * 100
    print(f"{p.split('/')[-1]:28s} mean {Y.mean()*100:5.2f}% med {q[2]:5.2f} p5 {q[0]:.2f} p25 {q[1]:.2f} p75 {q[3]:5.2f} p95 {q[4]:5.1f} p99 {q[5]:5.1f}  Y<.5%: {(Y<.005).mean()*100:4.1f}%  白 {(mn>=.996).mean()*100:.3f}% 黒 {(mx<=.004).mean()*100:.2f}% 灰 {((mx-mn)<.004).mean()*100:.2f}%")

"""雲の描画器（tools/bake）の生データを、ゲーム用の webp にまとめる。雲のふちの粒子ノイズはここで消す。

  python sky_pack.py RAW W H PUFF OUT
"""
import sys,numpy as np
from PIL import Image, ImageFilter
d,w,h,n,o=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
s0=np.fromfile(f'{d}/sky0.raw','u1').reshape(h,w,3); s1=np.fromfile(f'{d}/sky1.raw','u1').reshape(h,w,3)
# 地平より上に散ったかけらを消す（開処理）
cov=Image.fromarray(s0[...,2]); op=np.asarray(cov.filter(ImageFilter.GaussianBlur(1.2)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.GaussianBlur(3))).astype(float)/255
lat=60-105*(np.arange(h)+.5)/h; k=np.clip((lat+1.5)/2.5,0,1)[:,None]; keep=np.clip(op*2.2-.25,0,1); m=1-k*(1-keep)
s0=s0.astype(float); s1=s1.astype(float); q=np.sqrt(m)[...,None]; a=s0.copy(); a[...,:2]*=q; a[...,2]*=m; b=s1.copy(); b[...,:2]*=q
from scipy.ndimage import gaussian_filter, uniform_filter
def soft(x, g):  # 被り(cov)が細かく暴れる所だけを、線形・乗算済みのままぼかす
    out = x.copy()
    for ch, enc in ((0, 1), (1, 1), (2, g)):
        l = (x[..., ch] / 255) ** (2 if enc else 1); b = gaussian_filter(l, (1.7, 2.0), mode=('nearest', 'wrap')); b = np.sqrt(b) if enc else b; out[..., ch] = x[..., ch] * (1 - W) + b * 255 * W
    return out
cv = a[..., 2] / 255; hi = cv - gaussian_filter(cv, 1.5, mode=('nearest', 'wrap')); v = np.sqrt(np.maximum(uniform_filter(hi * hi, 9, mode=('nearest', 'wrap')), 0)); W = np.clip(gaussian_filter(np.clip((v - .008) / .03, 0, 1), 3), 0, 1); a = soft(a, 0); b = soft(b, 1); a = np.clip(a + .5, 0, 255); b = np.clip(b + .5, 0, 255)
Image.fromarray(a.astype('u1')).save(f'{o}/sky0.webp',quality=88,method=5); Image.fromarray(b.astype('u1')).save(f'{o}/sky1.webp',quality=88,method=5)
p=np.fromfile(f'{d}/puff.raw','u1').reshape(2*n,2*n,4); Image.fromarray(p,'RGBA').save(f'{o}/puff.webp',quality=88,method=5,exact=True)

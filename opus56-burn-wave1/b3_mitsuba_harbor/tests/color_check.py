#!/usr/bin/env python
"""納品画像の色検査: 保存済みの shots/*.png を読み直し、純白・純黒・R=G=B(無彩色)の画素を数え、OKLCH の分布を出す。
 使い方: tests/color_check.py  → docs/color_check.md と標準出力"""
import sys,os,glob,numpy as np,cv2
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def oklch(e):
    c=e.astype(np.float32)/255;c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
    l=np.cbrt(c@np.array([.4122214708,.5363325363,.0514459929],np.float32));m=np.cbrt(c@np.array([.2119034982,.6806995451,.1073969566],np.float32));s=np.cbrt(c@np.array([.0883024619,.2817188376,.6299787005],np.float32))
    return .2104542553*l+.7936177850*m-.0040720468*s,np.hypot(1.9779984951*l-2.4285922050*m+.4505937099*s,.0259040371*l+.7827717662*m-.8086757660*s),np.degrees(np.arctan2(.0259040371*l+.7827717662*m-.8086757660*s,1.9779984951*l-2.4285922050*m+.4505937099*s))%360
L=['| 画像 | 画素数 | 純白 | 純黒 | R=G=B | 明度 L 0.1%〜99.9% | 彩度 C 最小 / 中央 | 暖色(色相20〜110°) | 寒色(200〜310°) |','|---|---|---|---|---|---|---|---|---|'];bad=0
for f in sorted(glob.glob(R+'/shots/0*.png')):
    e=cv2.imread(f,cv2.IMREAD_UNCHANGED)[...,2::-1].reshape(-1,3);w=int((e==255).all(1).sum());k=int((e==0).all(1).sum());g=int(((e[:,0]==e[:,1])&(e[:,1]==e[:,2])).sum());bad+=w+k+g;l,c,h=oklch(e)
    L.append(f"| {os.path.basename(f)[:-4]} | {len(e)/1e6:.2f}M | {w} | {k} | {g} | {np.percentile(l,.1):.3f}〜{np.percentile(l,99.9):.3f} | {c.min():.4f} / {np.median(c):.3f} | {100*((h>=20)&(h<=110)).mean():.0f}% | {100*((h>=200)&(h<=310)).mean():.0f}% |")
t='\n'.join(L)+f'\n\n純白・純黒・無彩色の合計: {bad} 画素';open(R+'/docs/color_check.md','w').write(t+'\n');print(t)

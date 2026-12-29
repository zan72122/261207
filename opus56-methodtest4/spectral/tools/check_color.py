#!/usr/bin/env python3
"""色の約束の実測: 純黒・純白・完全な灰の画素数と、いちばん暗い部分の色相(OKLCH)。使い方: check_color.py [png のあるフォルダ]"""
import sys,glob,os,numpy as np
from PIL import Image
D=sys.argv[1] if len(sys.argv)>1 else 'out/final'
M=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]]);N=np.array([[.2104542553,.793617785,-.0040720468],[1.9779984951,-2.428592205,.4505937099],[.0259040371,.7827717662,-.808675766]])
def lch(c): c=np.asarray(c,float)/255;l=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);o=np.cbrt(l@M.T)@N.T;return o[...,0],np.hypot(o[...,1],o[...,2]),np.degrees(np.arctan2(o[...,2],o[...,1]))%360
for f in sorted(glob.glob(D+'/*_spec.png')):
    a=np.asarray(Image.open(f).convert('RGB'));mx,mn=a.max(2),a.min(2);L,C,H=lch(a);k=L<=np.percentile(L,5);l,c,h=lch(a[k].mean(0));g=mx==mn
    print(f"{os.path.basename(f)[:-9]:7s} 純黒 {(mx==0).sum()} 純白 {(mn==255).sum()} 完全な灰 {100*g.mean():.2f}%  暗い方5%の平均: L {l:.2f} C {c:.3f} 色相 {h:3.0f}°  青紫(250〜330°)の割合 {100*((H[k]>250)&(H[k]<330)).mean():3.0f}%")

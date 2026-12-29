#!/usr/bin/env python3
"""接触影の色の実測。check_shadow.py 画像.png 接触範囲.bin [名前:x0,y0,x1,y1 ...]
接触範囲(tools/contact.cpp が測った、まわりに物が迫っている割合)が 0.35 以上の画素を平均し、明度・彩度・色相(OKLCH)を出す。枠を付ければその中だけ"""
import sys,numpy as np,cv2
from PIL import Image
M=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]]);N=np.array([[.2104542553,.793617785,-.0040720468],[1.9779984951,-2.428592205,.4505937099],[.0259040371,.7827717662,-.808675766]])
a=np.asarray(Image.open(sys.argv[1]).convert('RGB'))/255.;h,w=a.shape[:2];b=open(sys.argv[2],'rb').read();W,H=np.frombuffer(b[:8],'<i4');m=cv2.resize(np.frombuffer(b[8:],'u1').reshape(H,W).astype(np.float32)/255,(w,h),interpolation=cv2.INTER_AREA);m=cv2.GaussianBlur(m,(0,0),1.5)
for q in ['全体:0,0,1,1']+sys.argv[3:]:
    n,_,q=q.rpartition(':');x0,y0,x1,y1=map(float,q.split(','));s=(slice(int(y0*h),int(y1*h)),slice(int(x0*w),int(x1*w)));k=m[s]>.35
    if k.sum()<20: print(n,'該当画素なし');continue
    c=a[s][k];l=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);o=np.cbrt(l@M.T)@N.T;e=o.mean(0);hh=np.degrees(np.arctan2(o[:,2],o[:,1]))%360;H_=np.degrees(np.arctan2(e[2],e[1]))%360
    print(f"{n}: 平均 L {e[0]:.2f} C {np.hypot(e[1],e[2]):.3f} 色相 {H_:.0f}°  青紫(250〜330°)の画素 {100*((hh>250)&(hh<330)).mean():.0f}%")

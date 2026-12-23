import numpy as np
from PIL import Image, ImageFilter
D='/home/user/261207/opus56-burn-wave1/p3_remake_o28/_tmp/diag/D08/split/'
def lab(n):
    a=np.asarray(Image.open(D+n+'.jpg').convert('RGB').filter(ImageFilter.GaussianBlur(1))).astype(float)
    c=a/255; c=np.where(c>.04045,((c+.055)/1.055)**2.4,c/12.92)
    M=np.array([[.4124,.3576,.1805],[.2126,.7152,.0722],[.0193,.1192,.9505]]); x=c@M.T/np.array([.9505,1,1.089])
    f=np.where(x>.008856,np.cbrt(x),7.787*x+16/116); return np.stack([116*f[...,1]-16,500*(f[...,0]-f[...,1]),200*(f[...,1]-f[...,2])],-1)
H,W=768,1024; yy,xx=np.mgrid[:H,:W]
town=(yy>290)&(yy<690); T=town.sum()
for t in ['1just','2_5s','3_15s','4_30s']:
    F=lab(t+'_full')
    for k in ['W','GR','B','S','House']:
        G=lab(t+'_no'+k); d=np.sqrt(((F-G)**2).sum(-1))*town; m=d>5; s=d>15
        big=(d*m).sum()/max(1,m.sum())
        cx=(xx*m).sum()/max(1,m.sum())
        dl=(F-G)[m].mean(0) if m.sum() else [0,0,0]
        print(f'{t:6} {k:6} area dE>5 {100*m.sum()/T:5.1f}%  dE>15 {100*s.sum()/T:5.1f}%  mean dE in area {big:5.1f}  dLab {np.round(dl,1)}  cx {cx:.0f}')
    if t in('1just','4_30s'):
        for k in ['W','GR','B','House']:
            G=lab(t+'_no'+k); d=np.sqrt(((F-G)**2).sum(-1)); Image.fromarray(np.clip(d*6,0,255).astype('uint8')).save(D+f'../s_{t}_{k}.png')
# 画面を縦3分割：建物の変化がどこに出たか（雨の柱は x=420-600 くらい）
F=lab('1just_full');G=lab('1just_noHouse');d=np.sqrt(((F-G)**2).sum(-1))*town>5
G2=lab('1just_noW');dw=np.sqrt(((F-G2)**2).sum(-1))*town>5
for nm,q in (('house',d),('wet',dw)):
    h=[q[:,i*128:(i+1)*128].sum()/q.sum() for i in range(8)]; print(nm,np.round(h,2))

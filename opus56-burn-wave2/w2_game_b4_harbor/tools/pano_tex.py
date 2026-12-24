#!/usr/bin/env python3
"""pano_tex.py PDIR SKYBIN OUTDIR — パストレーサーで描いた遠景・映り込み・空を、画像（webp）に直す。形の無い画素は隣の山や家の色で埋め、輪郭に空がにじまないようにする"""
import sys,os,numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
P,SKY,O=sys.argv[1:4];os.makedirs(O,exist_ok=True)
def raw(n):
    f=np.memmap(f'{P}/{n}.raw',np.uint8,'r');w,h=np.frombuffer(f[:8],np.int32);return np.frombuffer(f[8:8+int(w)*int(h)*12],np.float32).reshape(h,w,3)
def fill(a,m):
    lv=[(a*m[...,None],m)]
    while min(lv[-1][1].shape)>=4 and lv[-1][1].shape[0]%2==0 and lv[-1][1].shape[1]%2==0:
        x,w=lv[-1];lv.append((x.reshape(x.shape[0]//2,2,x.shape[1]//2,2,3).sum((1,3)),w.reshape(w.shape[0]//2,2,w.shape[1]//2,2).sum((1,3))))
    y=lv[-1][0]/np.maximum(lv[-1][1],1e-5)[...,None]
    for x,w in lv[-2::-1]:
        up=y.repeat(2,0).repeat(2,1);k=np.clip(w,0,1)[...,None];y=np.where(w[...,None]>1e-3,x/np.maximum(w,1e-3)[...,None],up)*k+up*(1-k)
    return y
def save(a,scale,name,q,size=None):
    c=np.clip(a/scale,0,1)**(1/2.2);im=Image.fromarray((c*255+.5).astype(np.uint8))
    if size: im=im.resize(size,Image.LANCZOS)
    im.save(f'{O}/{name}.webp',quality=q,method=5);print(name,im.size,os.path.getsize(f'{O}/{name}.webp')//1024,'KB','p99.9',np.percentile(a,99.9).round(2),'max',a.max().round(2))
for what in sys.argv[4:]:
    if what=='far_day': d=raw('far_day');m=np.clip(raw('far_day.a')[...,0]*1.0,0,1);m=np.where(m>.6,m,0);save(fill(d,m),2.5,'far_day',84)
    if what=='far_lamps': d=raw('far_lamps').copy();save(d,3.0,'far_lamps',88,(4096,640))
    if what=='ref_day': save(raw('ref_day'),2.5,'ref_day',84)
    if what=='ref_lamps': save(raw('ref_lamps'),3.0,'ref_lamps',88,(1024,256))
    if what=='sky':
        s=np.fromfile(SKY,np.float32).reshape(1100,4096,3)[::-1]   # top row = zenith
        s=np.roll(s,1024,axis=1)                                    # u=0 becomes north (-z), growing to the east
        im=np.stack([np.array(Image.fromarray(s[...,k]).resize((4096,1024),Image.BICUBIC)) for k in range(3)],-1);save(np.maximum(im,0),2.5,'sky',88)

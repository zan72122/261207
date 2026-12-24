#!/usr/bin/env python3
"""cloth_tex.py DIR — satin.raw / cape.raw（材質の評価結果）を webp と金糸マスク png に直す。UV の無い所は周りの色で埋める"""
import sys,numpy as np
from PIL import Image,ImageFilter
D=sys.argv[1]
def load(n):
    b=open(f'{D}/{n}.raw','rb').read();w,h=np.frombuffer(b,np.int32,2);a=np.frombuffer(b,np.float32,w*h*5,8).reshape(h,w,5).copy();c=np.frombuffer(b,np.uint8,w*h,8+w*h*20).reshape(h,w)>0
    return a,c
def fill(a,c):
    lv=[(a*c[...,None],c.astype(np.float32))]
    while min(lv[-1][1].shape)>4:
        x,w=lv[-1];x=x.reshape(x.shape[0]//2,2,x.shape[1]//2,2,-1).sum((1,3));w=w.reshape(w.shape[0]//2,2,w.shape[1]//2,2).sum((1,3));lv.append((x,w))
    out=lv[-1][0]/np.maximum(lv[-1][1],1e-6)[...,None]
    for x,w in lv[-2::-1]:
        up=out.repeat(2,0).repeat(2,1);k=np.minimum(w,1)[...,None];out=np.where(w[...,None]>0,x/np.maximum(w,1e-6)[...,None],up)*k+up*(1-k)
    return out
def srgb(c): c=np.clip(c,0,1);return np.where(c<=.0031308,12.92*c,1.055*np.maximum(c,1e-9)**(1/2.4)-.055)
M=np.zeros((1024,2048,3),np.uint8)
for i,(n,q) in enumerate((('satin',90),('cape',88))):
    a,c=load(n);a=fill(a,c);im=Image.fromarray((srgb(a[...,:3])*255+.5).astype(np.uint8));im.save(f'{D}/{n}.webp',quality=q,method=6);m=a[...,3]/max(1e-6,a[...,3].max());M[...,i]=np.array(Image.fromarray((np.clip(m,0,1)*255).astype(np.uint8)).resize((2048,1024),Image.BOX))
Image.fromarray(M).save(f'{D}/thread.png',optimize=True)

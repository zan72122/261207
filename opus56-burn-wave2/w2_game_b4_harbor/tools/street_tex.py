#!/usr/bin/env python3
"""street_tex.py STREET.bin OUTDIR — the street chart as two grey WebP pictures: street_l (lightness, 1 cm) and street_n (lean in x | lean in z, side by side, 2 cm)"""
import sys,numpy as np
from PIL import Image
b=open(sys.argv[1],'rb').read();nx,nz=np.frombuffer(b[:8],np.int32);A,X,Z=(np.frombuffer(b[8+k*nx*nz:8+(k+1)*nx*nz],np.uint8).reshape(nz,nx) for k in range(3))
m=A>0;print('covered',m.mean())
# hollows (footprints, wheel ruts, joints between stones) get less sky: compare the height with its surroundings
def G(h,s):  # three box passes along each axis
    r=max(1,round(s))
    for ax in(0,1):
        for _ in range(3):
            q=np.pad(h.astype(np.float64),[(r+1,r) if a==ax else (0,0) for a in(0,1)],mode='edge').cumsum(ax);n=h.shape[ax];h=((np.take(q,range(2*r+1,2*r+1+n),ax)-np.take(q,range(0,n),ax))/(2*r+1)).astype(np.float32)
    return h
H=np.frombuffer(b[8+3*nx*nz:],np.float32).reshape(nz,nx);dp=np.maximum(0,G(H,5)-H)/.022+np.maximum(0,G(H,14)-H)/.05;ao=1-.62*(1-np.exp(-1.1*dp));print('hollow light',np.percentile(ao[m],[1,5,20,50]).round(2))
L=np.clip(A*np.cbrt(ao),1,255).astype(np.uint8);L[~m]=int(np.median(A[m]));half=lambda q:np.asarray(Image.fromarray(q).resize((nx//2,nz//2),Image.BOX))
g=lambda a:Image.fromarray(np.stack([a]*3,-1));g(L).save(sys.argv[2]+'/street_l.webp',quality=72,method=6);N=np.concatenate([half(X),half(Z)],1);g(N).save(sys.argv[2]+'/street_n.webp',quality=80,method=6)
import os
for f in('street_l','street_n'):print(f,os.path.getsize(f'{sys.argv[2]}/{f}.webp')/1e6,'MB')
for q in(X,Z):print('lean',np.percentile(q[m].astype(float)/127.5-1,[1,10,50,90,99]).round(2))
print('light',np.percentile(A[m]/255.,[1,10,30,50,70,90,99]).round(2))

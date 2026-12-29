"""パンを真上から見た輪郭（抜き型・黒板の絵・ふきだしに使う）"""
import sys,json,os,numpy as np
from skimage.measure import find_contours
from scipy.ndimage import gaussian_filter1d
from gen_breads import B
from sdf import *
D=sys.argv[1]; os.makedirs(D+'/json',exist_ok=True); out={}; n=161; ax=np.linspace(-1.2,1.2,n)
for k,f in B.items():
    if k=='giant': continue
    m=np.full((n,n),9.0)
    for y in np.linspace(0.08,0.6,9):
        P=np.stack(np.meshgrid(ax,[y],ax,indexing='ij'),-1).reshape(-1,3).astype(F); m=np.minimum(m,f(P)['d'].reshape(n,n))
    c=max(find_contours(m,0.055),key=len)[:-1]; p=c/(n-1)*2.4-1.2; s=np.r_[0,np.cumsum(np.hypot(*np.diff(np.r_[p,p[:1]],axis=0).T))]; t=np.linspace(0,s[-1],97)[:-1]; q=np.r_[p,p[:1]]; r=np.stack([np.interp(t,s,q[:,i]) for i in(0,1)],-1); r=gaussian_filter1d(r,0.8,axis=0,mode='wrap')
    a=np.sum(r[:,0]*np.roll(r[:,1],-1)-np.roll(r[:,0],-1)*r[:,1]); r=r if a>0 else r[::-1]; out[k]=[[round(float(x),3),round(float(z),3)] for x,z in r]
json.dump(out,open(D+'/json/outline.json','w')); print({k:len(v) for k,v in out.items()})

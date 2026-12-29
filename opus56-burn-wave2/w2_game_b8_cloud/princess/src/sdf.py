"""距離の式から閉じた面を作る道具。左右対称の物は x>=0 だけ計算して鏡写しにする。"""
import numpy as np
from skimage.measure import marching_cubes
from common import *
def smin(a,b,k): h=np.maximum(k-np.abs(a-b),0)/k; return np.minimum(a,b)-h*h*k*.25
def smax(a,b,k): return -smin(-a,-b,k)
def cone(p,a,b,ra,rb):
    a=np.asarray(a,np.float32);b=np.asarray(b,np.float32); ab=b-a; t=np.clip(((p-a)@ab)/(ab@ab),0,1); return np.linalg.norm(p-a-t[...,None]*ab,axis=-1)-(ra+(rb-ra)*t)
def ellipsoid(p,c,r):
    q=(p-np.asarray(c,np.float32))/np.asarray(r,np.float32); k=np.linalg.norm(q,axis=-1); return (k-1)*min(r)
def loft(p,ax,tab,power=2.0):
    """軸 ax に沿った断面の表 tab=[(位置, 中心u, 中心v, 半径u, 半径v)…]。両端は丸く閉じる"""
    from scipy.interpolate import PchipInterpolator as PI
    tab=np.asarray(tab,float); i=np.argsort(tab[:,0]); tab=tab[i]; o=[k for k in range(3) if k!=ax]; s=p[...,ax]; c=np.clip(s,tab[0,0],tab[-1,0]); g=np.linspace(tab[0,0],tab[-1,0],600)
    v=[np.interp(c,g,PI(tab[:,0],tab[:,k])(g)).astype(np.float32) for k in range(1,5)]
    q=((np.abs(p[...,o[0]]-v[0])/v[2])**power+(np.abs(p[...,o[1]]-v[1])/v[3])**power)**(1/power); d=(q-1)*np.minimum(v[2],v[3]); e=np.abs(s-c); return np.where(e>0,np.sqrt(np.maximum(d,0)**2+e**2)+np.minimum(d,0)*0+np.where(d<0,0,0),d)
def mesh(f,lo,hi,h,mirror=False):
    lo=np.array(lo,float);hi=np.array(hi,float)
    if mirror: lo[0]=-1.5*h
    n=np.ceil((hi-lo)/h).astype(int)+1
    if mirror:
        x=(np.arange(n[0])-1)*h; lo[0]=-h
    else: x=lo[0]+np.arange(n[0])*h
    y=lo[1]+np.arange(n[1])*h;z=lo[2]+np.arange(n[2])*h; vol=np.empty(n,np.float32)
    for i in range(0,n[0],24):
        p=np.stack(np.meshgrid(x[i:i+24],y,z,indexing='ij'),-1).astype(np.float32); vol[i:i+24]=f(p)
    if mirror:
        vol=np.concatenate([vol[:1:-1],vol[1:]],0); org=np.array([-x[-1],lo[1],lo[2]])
    else: org=np.array([x[0],lo[1],lo[2]])
    vol[[0,-1]]=np.maximum(vol[[0,-1]],h);vol[:,[0,-1]]=np.maximum(vol[:,[0,-1]],h);vol[:,:,[0,-1]]=np.maximum(vol[:,:,[0,-1]],h)
    vol=np.where(np.abs(vol)<.02*h,.02*h,vol)       # 格子点ちょうどを通ると細かい割れ目が出るので、わずかにずらす
    V,T,_,_=marching_cubes(vol,0,spacing=(h,h,h),allow_degenerate=False); V=V+org; T=T[:,::-1]
    if ((np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])*V[T[:,0]]).sum()<0): T=T[:,::-1]
    return V.astype(float),T.astype(np.int64)
def relax(f,V,T,it=3,h=.0006):
    """網目を均してから距離 0 の面に戻す"""
    A=lap(T,len(V))
    for _ in range(it):
        V=V+.5*(A@V-V); V=project(f,V,h)
    return V
def project(f,V,h=.0006,n=2):
    for _ in range(n):
        d=f(V); g=np.stack([(f(V+e)-f(V-e))/(2*h) for e in np.eye(3)*h],-1); V=V-np.clip(d,-.004,.004)[:,None]*g/np.maximum((g*g).sum(-1,keepdims=True),.05)
    return V

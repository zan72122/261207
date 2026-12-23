"""盆地の雪面メッシュ。近い帯ほど細かい入れ子格子。区画の cut / ground_delta を反映する。"""
import numpy as np
from . import terrain as T, native as nt
from scipy.ndimage import map_coordinates
from matplotlib.path import Path
def _apply(X,Y,Z,cuts,deltas):
    P=np.stack([X.ravel(),Y.ravel()],-1)
    for d in deltas:
        a=d['dz'];u=(X-d['x0'])/d['res'];v=(Y-d['y0'])/d['res'];k=(u>=0)&(v>=0)&(u<=a.shape[1]-1)&(v<=a.shape[0]-1)
        if k.any(): Z[k]+=map_coordinates(a,[v[k],u[k]],order=1)
    for poly,dz in cuts:
        b0,b1=poly.min(0),poly.max(0);k=(X>=b0[0])&(X<=b1[0])&(Y>=b0[1])&(Y<=b1[1]);i=np.flatnonzero(k.ravel())
        if len(i): m=Path(poly).contains_points(P[i]);Z.ravel()[i[m]]+=dz
    return Z
ZONES=[(-46.,46.,-30.,60.,.16),(-150.,130.,-70.,222.,.6),(-420.,420.,-160.,960.,1.8),(T.BASIN[0],T.BASIN[1],T.BASIN[2],T.BASIN[3],6.)]
def build(cuts=(),deltas=(),fine=True,quality=1.):
    """zones を (V,N,UV,F) の mesh dict で返す"""
    out=[];zs=ZONES if fine else ZONES[1:]
    for i,(x0,x1,y0,y1,r) in enumerate(zs):
        r=r/quality;x=np.arange(x0,x1+r*.5,r);y=np.arange(y0,y1+r*.5,r);X,Y=np.meshgrid(x,y);Z=T.height(X,Y);P=np.stack([X,Y],-1)
        fade=1. if r<1 else .0
        Z=Z+np.where(Z>1.,.05*nt.fbm(P,1/3.1,3,seed=21)*fade+(.012*nt.fbm(P,1/.55,2,seed=22) if r<.3 else 0),0)
        Z=_apply(X,Y,Z,cuts,deltas)
        ny,nx=Z.shape;I=np.arange(nx*ny).reshape(ny,nx);q=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1);keep=np.maximum.reduce([Z[:-1,:-1],Z[:-1,1:],Z[1:,1:],Z[1:,:-1]])>-1.1
        if i>0:   # 内側の細かい帯と重なる面を除く(1.5セル重ねる)
            a=zs[i-1];m=1.5*r;keep&=~((X[:-1,:-1]>a[0]+m)&(X[1:,1:]<a[1]-m)&(Y[:-1,:-1]>a[2]+m)&(Y[1:,1:]<a[3]-m))
            e=(X>a[0]+m*.3)&(X<a[1]-m*.3)&(Y>a[2]+m*.3)&(Y<a[3]-m*.3);Z=np.where(e,Z-.12*r,Z)
        q=q[keep];F=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);u,inv=np.unique(F,return_inverse=True);V=np.stack([X.ravel()[u],Y.ravel()[u],Z.ravel()[u]],-1)
        gy,gx=np.gradient(Z,r);N=np.stack([-gx,-gy,np.ones_like(gx)],-1).reshape(-1,3)[u];N/=np.linalg.norm(N,axis=1,keepdims=True)
        out.append(dict(V=V.astype(np.float32),N=N.astype(np.float32),UV=V[:,:2].astype(np.float32),F=inv.reshape(-1,3).astype(np.uint32),M=np.zeros(len(F),np.int32),R=np.full(len(F),.5,np.float32),mats=['snow' if r<3 else 'snow_far']))
    return out

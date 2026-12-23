"""町の地形整形: 横道の平坦化・敷地の切土・踏み跡を1枚の高さ格子(0.6m)に集め、最後に ground_delta へ渡す。"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import numpy as np
from core import terrain as T, native as nt, out as O
from core.mb import nrm
from scipy.ndimage import map_coordinates, gaussian_filter1d, distance_transform_edt
from matplotlib.path import Path
CAMO=np.array([.35,-5.3,35.95])
def ss(a,b,x): t=np.clip((np.asarray(x,float)-a)/(b-a),0,1);return t*t*(3-2*t)
def street_gap(x,y):
    """主街路の回廊からの離れ(m)。負=街路区画の中"""
    x=np.asarray(x,float);y=np.asarray(y,float);gx=np.abs(x-T.street_x(y))-18.;gy=np.maximum(-64-y,y-204);return np.maximum(gx,gy)
def allowed(x,y,m=0.):
    """town が使ってよい場所"""
    d=T.coast_dist(x,y);y=np.asarray(y,float);return (street_gap(x,y)>m)&(d>24.5+m)&(y<660-m)
class Field:
    def __init__(s,x0=-484.,x1=424.,y0=-324.,y1=668.,res=.6):
        s.x0,s.y0,s.res=x0,y0,res;s.nx=int((x1-x0)/res)+1;s.ny=int((y1-y0)/res)+1;f=O.BUILD+'/town_base.npz'
        s.x=x0+np.arange(s.nx)*res;s.y=y0+np.arange(s.ny)*res
        if os.path.exists(f): q=np.load(f);s.base=q['b'];s.mask=q['m']
        else:
            X,Y=np.meshgrid(s.x,s.y);s.base=T.height(X,Y).astype(np.float32);s.mask=(ss(-.2,2.5,street_gap(X,Y))*ss(24.,26.5,T.coast_dist(X,Y))*(1-ss(655,662,Y))).astype(np.float32);np.savez(f,b=s.base,m=s.mask)
        s.Z=s.base.copy();s.extra=np.zeros_like(s.base)
    def _win(s,b0,b1):
        i0=max(int((b0[0]-s.x0)/s.res)-1,0);j0=max(int((b0[1]-s.y0)/s.res)-1,0);i1=min(int((b1[0]-s.x0)/s.res)+3,s.nx);j1=min(int((b1[1]-s.y0)/s.res)+3,s.ny);return i0,i1,j0,j1
    def H(s,x,y):
        x,y=np.broadcast_arrays(np.asarray(x,float),np.asarray(y,float));Z=s.base+(s.Z-s.base+s.extra)*s.mask if not hasattr(s,'_F') else s._F
        return map_coordinates(Z,[np.atleast_1d((y-s.y0)/s.res),np.atleast_1d((x-s.x0)/s.res)],order=1,mode='nearest').reshape(x.shape)
    def freeze(s): s._F=s.base+(s.Z-s.base+s.extra)*s.mask
    def thaw(s):
        if hasattr(s,'_F'): del s._F
    def road(s,line,half,blend=2.2,z=None,smooth=6.,sink=0.):
        """折れ線の帯を中心線の高さで平らにする。戻り: 中心線 (n,3)"""
        line=np.asarray(line,float);L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(line,axis=0),axis=1))]);n=max(int(L[-1]/.4),2);t=np.linspace(0,L[-1],n);p=np.stack([np.interp(t,L,line[:,0]),np.interp(t,L,line[:,1])],-1)
        if z is None: z=s.H(p[:,0],p[:,1]);z=gaussian_filter1d(z,smooth/.4,mode='nearest') if smooth else z
        R=half+blend+1;i0,i1,j0,j1=s._win(p.min(0)-R,p.max(0)+R);m=np.ones((j1-j0,i1-i0),bool);idx=np.zeros(m.shape,int);a=np.round((p[:,1]-s.y0)/s.res).astype(int)-j0;b=np.round((p[:,0]-s.x0)/s.res).astype(int)-i0;k=(a>=0)&(b>=0)&(a<m.shape[0])&(b<m.shape[1]);m[a[k],b[k]]=False;idx[a[k],b[k]]=np.flatnonzero(k)
        d,(ja,ib)=distance_transform_edt(m,return_indices=True);d=d*s.res;w=1-ss(half,half+blend,d);tz=z[idx[ja,ib]]-sink;q=s.Z[j0:j1,i0:i1];s.Z[j0:j1,i0:i1]=q*(1-w)+tz*w
        return np.concatenate([p,z[:,None]],1)
    def pad(s,poly,z,blend=1.8,grow=.3,mode='both'):
        """多角形の敷地を高さ z に。mode: 'cut' 削るだけ / 'fill' 盛るだけ / 'both'"""
        P=np.asarray(poly,float);R=blend+grow+1;i0,i1,j0,j1=s._win(P.min(0)-R,P.max(0)+R);X,Y=np.meshgrid(s.x[i0:i1],s.y[j0:j1]);d=pdist(X,Y,P)-grow;w=1-ss(0,blend,d);q=s.Z[j0:j1,i0:i1];t=np.full_like(q,z)
        if mode=='cut': t=np.minimum(q,z)
        elif mode=='fill': t=np.maximum(q,z)
        s.Z[j0:j1,i0:i1]=q*(1-w)+t*w
    def dent(s,line,half,depth,edge=.5):
        """雪の踏み固め: 帯を depth だけ凹ませる(加算)"""
        line=np.asarray(line,float)[:,:2];L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(line,axis=0),axis=1))]);n=max(int(L[-1]/.3),2);t=np.linspace(0,L[-1],n);p=np.stack([np.interp(t,L,line[:,0]),np.interp(t,L,line[:,1])],-1);R=half+edge+1.
        i0,i1,j0,j1=s._win(p.min(0)-R,p.max(0)+R);m=np.ones((j1-j0,i1-i0),bool);a=np.round((p[:,1]-s.y0)/s.res).astype(int)-j0;b=np.round((p[:,0]-s.x0)/s.res).astype(int)-i0;k=(a>=0)&(b>=0)&(a<m.shape[0])&(b<m.shape[1]);m[a[k],b[k]]=False
        if m.all(): return
        d=distance_transform_edt(m)*s.res;w=1-ss(half,half+edge,d);e=s.extra[j0:j1,i0:i1];s.extra[j0:j1,i0:i1]=np.minimum(e,-depth*w)
    def delta(s): return (s.Z-s.base+s.extra)*s.mask
def pdist(X,Y,P):
    """多角形への符号付き距離(内側負)"""
    Q=np.stack([X.ravel(),Y.ravel()],-1);d=np.full(len(Q),1e9)
    for i in range(len(P)): a=P[i];e=P[(i+1)%len(P)]-a;t=np.clip(((Q-a)@e)/(e@e+1e-12),0,1);d=np.minimum(d,np.linalg.norm(Q-a-t[:,None]*e,axis=1))
    return np.where(Path(P).contains_points(Q),-d,d).reshape(X.shape)
def quad_along(p,q,half):
    """線分 p→q の幅 2*half の四辺形"""
    p=np.asarray(p[:2],float);q=np.asarray(q[:2],float);t=nrm(q-p);n=np.array([-t[1],t[0]])*half;return np.stack([p-n,q-n,q+n,p+n])
def elev(x,y,z): return np.degrees(np.arctan2(z-CAMO[2],np.hypot(x-CAMO[0],y-CAMO[1])))

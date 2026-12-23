"""遠岸区画の共有部品: 道の割り付け、低面数の灯り、小物の複製元。"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import numpy as np
from core.mb import *
from core import out as O, terrain as T, grammar as G, snow as S, scatter as SC, trees as TR, sdf as D, native as nt
LQ=O.Out.light_quad;LM=O.Out.light_mesh;LS=O.Out.light_sphere
CASTLE=(50.,866.);PLAZA=(-62.,787.)
_HG=None
def H(x,y):
    """遠岸の地形高さ(1m格子の表を双一次補間。少数点の呼び出しが多いので表引きにする)"""
    global _HG
    x=np.asarray(x,float);y=np.asarray(y,float)
    if _HG is None:
        X,Y=np.meshgrid(np.arange(-470,371.),np.arange(630,1161.));_HG=T.height(X,Y)
    if x.size and (x.min()<-470 or x.max()>370 or y.min()<630 or y.max()>1160): return T.height(x,y)
    from scipy.ndimage import map_coordinates
    return map_coordinates(_HG,[np.atleast_1d(y-630),np.atleast_1d(x+470)],order=1,mode='nearest').reshape(np.broadcast(x,y).shape)
def h1(x,y): return float(H(x,y))
def normal1(x,y): return nrm(np.array([h1(x-1,y)-h1(x+1,y),h1(x,y-1)-h1(x,y+1),2.]))
def ball(c,r,n=6,k=4):
    m=MB();m.sphere(c,r,'x',n,k);return m
def snowed(m,depth=.18,res=.12,**k):
    """build 済み + 積雪"""
    b=m.build() if hasattr(m,'build') else m;c=S.cap(b,depth=depth,res=res,**k);f=MB();f.add(b);f.add(c);return f.build()
def fan(m,P,mat,**k): m.poly(np.asarray(P,float),mat,**k)
def lights_filter(L,back=.35,maxn=None):
    """遠岸では北向き(裏)の窓灯りの多くは見えない: 点灯確率を落として灯り数を節約"""
    o=[]
    for l in L:
        if l['kind']=='mesh':
            V,F=l['V'],l['F'];n=np.cross(V[F[0,1]]-V[F[0,0]],V[F[0,2]]-V[F[0,0]])
            if n[1]>.7*np.linalg.norm(n): l=dict(l,p=l['p']*back)
            if l['spd'] in('oil','tungsten') and l['L']<60: l=dict(l,spd='window' if l['spd']=='tungsten' else 'window_dim')
        o.append(l)
    return o
def road_lines(d,xr=(-420,330),yr=(655,1130)):
    """遠岸側の等距離線。向きは必ず『左=内陸』にそろえる"""
    o=[]
    for q in T.iso_road(d,step=3.,xr=xr,yr=yr):
        if len(q)<8: continue
        i=len(q)//2;t=nrm(q[i+1]-q[i-1]);n=np.array([-t[1],t[0]]);
        if T.coast_dist(*(q[i]+n*6))<T.coast_dist(*(q[i]-n*6)): q=q[::-1]
        # 角を丸める
        k=np.array([1,2,3,2,1.]);k/=k.sum();p=np.pad(q,((2,2),(0,0)),'edge');q=np.stack([np.convolve(p[:,j],k,'valid') for j in(0,1)],-1);o.append(q)
    return o
def resample(L,step):
    L=np.asarray(L,float);s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(L[:,:2],axis=0),axis=1))]);n=max(2,int(s[-1]/step)+1);t=np.linspace(0,s[-1],n);return np.stack([np.interp(t,s,L[:,j]) for j in range(L.shape[1])],-1),t
def tangents(P): t=nrm(np.gradient(P[:,:2],axis=0));return t,np.stack([-t[:,1],t[:,0]],-1)
class Raster:
    """占有格子(0.4m)。SC.Occupancy と同じ呼び方で、件数に依らず一定時間"""
    def __init__(s,x0=-460,x1=360,y0=640,y1=1150,r=.4): s.x0,s.y0,s.r=x0,y0,r;s.m=np.zeros((int((y1-y0)/r),int((x1-x0)/r)),bool)
    def _k(s,q,m=0.):
        q=np.asarray(q,float)
        if m: c=q.mean(0);d=q-c;q=c+d*(1+m/np.maximum(np.linalg.norm(d,axis=1,keepdims=True),.1))
        g=(q-[s.x0,s.y0])/s.r;a=np.floor(g.min(0)).astype(int);b=np.ceil(g.max(0)).astype(int)+1
        if (a<0).any() or b[0]>s.m.shape[1] or b[1]>s.m.shape[0]: return None,None
        X,Y=np.meshgrid(np.arange(a[0],b[0])+.5,np.arange(a[1],b[1])+.5);k=np.ones(X.shape,bool);n=len(g);ar=np.sum(g[:,0]*np.roll(g[:,1],-1)-np.roll(g[:,0],-1)*g[:,1]);sg=1 if ar>0 else -1
        for i in range(n): e=g[(i+1)%n]-g[i];k&=sg*(e[0]*(Y-g[i,1])-e[1]*(X-g[i,0]))>=-.35*np.hypot(*e)
        return (slice(a[1],b[1]),slice(a[0],b[0])),k
    def free(s,q,m=0.):
        w,k=s._k(q,m);return False if w is None else not (s.m[w]&k).any()
    def add(s,q):
        w,k=s._k(q)
        if w is not None: s.m[w]|=k
def road_z(d,p):
    from scipy.ndimage import gaussian_filter1d
    return gaussian_filter1d(H(p[:,0],p[:,1]),3,mode='nearest')+.10
def on_road(x,d,off=0.):
    """道 d の、東西位置 x に最も近い点から山側へ off(m) の枠(局所 +Y=山側)と、その道の路面高さ"""
    best=None
    for q in road_lines(d):
        p,s=resample(q,2.2);t,n=tangents(p);z=road_z(d,p);i=int(np.argmin(np.abs(p[:,0]-x)))
        if best is None or abs(p[i,0]-x)<best[0]: best=(abs(p[i,0]-x),trans(p[i,0]+n[i,0]*off,p[i,1]+n[i,1]*off,z[i])@rotz(np.degrees(np.arctan2(n[i,1],n[i,0]))-90),z[i])
    return best[1],float(best[2])
def quad_at(M,w,d,m=.5): return xf(np.array([(-w/2-m,-m,0),(w/2+m,-m,0),(w/2+m,d+m,0),(-w/2-m,d+m,0)]),M)[:,:2]
CHURCH=dict(x=-138,d=82.,off=4.4,w=31,dp=12.5);CHAPEL=dict(x=-252,d=59.5,off=4.2,w=16,dp=9.);CHURCH2=dict(x=186,d=82.,off=4.4,w=24,dp=11.);RES=[CHURCH,CHAPEL,CHURCH2]
COURT=dict(x=-62,d=8.5,off=5.2,w=35,dp=21.)   # 岸に開いた下の広場(市庁舎への眺めを通す)
def res_quads(): return [quad_at(on_road(COURT['x'],COURT['d'],COURT['off'])[0],COURT['w'],COURT['dp'],0.)]+[quad_at(on_road(r['x'],r['d'],r['off'])[0],r['w'],r['dp'],1.) for r in RES]

class Clash:
    """建物どうしの厳密な重なり検査(分離軸)。壁の矩形は重なり0、付属物まで含む外接箱は相手の壁へ slack まで許す"""
    def __init__(s,lib):
        s.B={};s.W=[];s.X=[];s.C=[]
        for n,v in lib.items():
            V=v[1]['V'];k=(V[:,2]>1.)&(V[:,2]<2.5);s.B[n]=np.percentile(V[k][:,:2],[2,98],axis=0) if k.sum()>8 else np.array([[-1,-1],[1,1.]])
    @staticmethod
    def pen(A,B):
        m=1e9
        for P in(A,B):
            e=np.roll(P,-1,0)-P;n=np.stack([-e[:,1],e[:,0]],-1);n/=np.linalg.norm(n,axis=1,keepdims=True);a=A@n.T;b=B@n.T;m=min(m,(np.minimum(a.max(0),b.max(0))-np.maximum(a.min(0),b.min(0))).min())
            if m<=0: return 0.
        return m
    def quads(s,n,x,y,yaw,w,dp,sc=1.):
        a=np.radians(yaw);R=np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]])*sc;(x0,y0),(x1,y1)=s.B[n];X=np.array([[x0,y0],[x1,y0],[x1,y1],[x0,y1]])   # 原点は正面中央、奥行きは +Y
        W=np.array([[-w/2,0],[w/2,0],[w/2,dp],[-w/2,dp]]);return W@R+[x,y],X@R+[x,y]
    def hit(s,n,x,y,yaw,w,dp,sc=1.,slack=.45):
        W,X=s.quads(n,x,y,yaw,w,dp,sc)
        if len(s.C):
            for i in np.nonzero(np.hypot(*(np.array(s.C)-W.mean(0)).T)<34)[0]:
                if s.pen(W,s.W[i])>0 or s.pen(X,s.X[i])>min(slack,.30): return True
        return False
    def add(s,n,x,y,yaw,w,dp,sc=1.): s.raw(*s.quads(n,x,y,yaw,w,dp,sc))
    def raw(s,W,X): s.W.append(W);s.X.append(X);s.C.append(np.mean(W,0))
    def inside(s,x,y,m=.5):
        """点が建物(付属物込み)の中か"""
        p=np.array([x,y]);C=np.array(s.C)
        for i in np.nonzero(np.hypot(*(C-p).T)<20)[0]:
            Q=s.X[i];e=np.roll(Q,-1,0)-Q;o=p-Q;c=(e[:,0]*o[:,1]-e[:,1]*o[:,0])/np.linalg.norm(e,axis=1)
            if (c>-m).all() or (c<m).all(): return True
        return False

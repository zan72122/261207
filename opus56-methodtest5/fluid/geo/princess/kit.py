"""形づくりの共通道具。単位は m、Y が上、+Z がカメラ側。"""
import numpy as np, os, struct
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))   # fluid/
HERE=os.path.dirname(os.path.abspath(__file__)); G=os.environ.get('PRINCESS_WORK',os.path.join(ROOT,'work/princess')); C_=os.path.join(G,'cache'); os.makedirs(C_,exist_ok=True); BIN=os.path.join(G,'bin'); BODY=os.path.join(G,'dl/body/anny/data')
def nrm(a): a=np.asarray(a,float); return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-12)
def write_mesh(name,P,I,N=None,C=None,A=None):
    P=np.asarray(P,np.float32); I=np.asarray(I,np.uint32).reshape(-1,3); fl=(N is not None)|((C is not None)<<1)|((A is not None)<<2)
    assert len(I)==0 or I.max()<len(P),name; assert np.isfinite(P).all(),name
    q=P[I].astype(float); I=I[np.linalg.norm(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1)>1e-13]   # つぶれた三角形は書かない
    if N is not None: N=np.array(N,np.float32); z=np.linalg.norm(N,axis=1)<.5; N[z]=nrm(P[z]-P.mean(0)+1e-9) if z.any() else N[z]
    if C is not None: C=np.array(C,np.float32); C*=np.minimum(1,.93/np.maximum(C.max(1),1e-6))[:,None]   # 反射率は 1 を越えさせない（色味は保つ）
    with open(os.path.join(G,name),'wb') as f:
        f.write(struct.pack('<4I',0x3148534d,len(P),len(I),int(fl))); f.write(P.tobytes())
        for a in (N,C):
            if a is not None: a=np.asarray(a,np.float32); assert a.shape==(len(P),3),(name,a.shape); f.write(a.tobytes())
        if A is not None: f.write(np.asarray(A,np.float32).tobytes())
        f.write(I.tobytes())
def write_curves(name,X,C=None):
    """X: (本数, 点数, 4) xyz＋半径。端は B スプラインが端点に届くよう延長する"""
    X=np.asarray(X,np.float32); a=2*X[:,:1]-X[:,1:2]; b=2*X[:,-1:]-X[:,-2:-1]; a[...,3]=X[:,:1,3]; b[...,3]=X[:,-1:,3]; X=np.concatenate([a,X,b],1); assert np.isfinite(X).all(),name
    with open(os.path.join(G,name),'wb') as f:
        f.write(struct.pack('<4I',0x31565243,X.shape[0],X.shape[1],(C is not None)<<1)); f.write(X.tobytes())
        if C is not None: f.write(np.asarray(C,np.float32).tobytes())
def write_inst(name,M):
    """M: (n,3,4) 行列"""
    M=np.asarray(M,np.float32); open(os.path.join(G,name),'wb').write(np.transpose(M,(0,2,1)).astype(np.float32).tobytes())
def vnormals(P,I):
    P=np.asarray(P,float); n=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); N=np.zeros_like(P)
    for k in range(3):
        for c in range(3): N[:,c]+=np.bincount(I[:,k],n[:,c],len(P))
    return nrm(N)
def oklch(L,C,h):
    L,C,h=np.broadcast_arrays(np.asarray(L,float),np.asarray(C,float),np.asarray(h,float)); assert (C>0).all() and (L>0).all() and (L<1).all(); h=np.radians(h); a,b=C*np.cos(h),C*np.sin(h)
    l=(L+.3963377774*a+.2158037573*b)**3; m=(L-.1055613458*a-.0638541728*b)**3; s=(L-.0894841775*a-1.2914855480*b)**3
    return np.maximum(np.stack([4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.7076147010*s],-1),5e-4)
def grid_faces(nu,nv,cu=False,cv=False):
    """(nu,nv) 格子の三角形。cu/cv は輪に閉じる"""
    a=np.arange(nu if cu else nu-1); b=np.arange(nv if cv else nv-1); i,j=np.meshgrid(a,b,indexing='ij'); i=i.ravel(); j=j.ravel(); i2=(i+1)%nu; j2=(j+1)%nv; q=lambda x,y:x*nv+y
    return np.concatenate([np.stack([q(i,j),q(i2,j),q(i2,j2)],1),np.stack([q(i,j),q(i2,j2),q(i,j2)],1)]).astype(np.int64)
def spline(P,n,closed=False):
    """向心 Catmull-Rom で n 点へ"""
    from scipy.interpolate import CubicSpline
    P=np.asarray(P,float); d=np.linalg.norm(np.diff(P,axis=0),axis=1)**.5; t=np.r_[0,np.cumsum(np.maximum(d,1e-9))]
    return CubicSpline(t,P,bc_type='natural')(np.linspace(0,t[-1],n))
def lathe(prof,n=256,mod=None,closed=True):
    """断面 prof:(m,2)=(半径,高さ) を回す。mod(theta,r,y,k)->(dr,dy) で縁の波や溝。断面が閉じていれば closed"""
    prof=np.asarray(prof,float); m=len(prof); th=np.linspace(0,2*np.pi,n,endpoint=False); T,K=np.meshgrid(th,np.arange(m),indexing='ij'); r=prof[K,0]; y=prof[K,1]
    if mod is not None: dr,dy=mod(T,r,y,K); r=r+dr; y=y+dy
    P=np.stack([r*np.cos(T),y,r*np.sin(T)],-1).reshape(-1,3); I=grid_faces(n,m,True,closed); 
    a=P[I]; ok=np.linalg.norm(np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]),axis=1)>1e-14; return P,I[ok]
def orient(P,I):
    """閉じた網の向きを外向きにそろえる（体積の符号）"""
    a,b,c=P[I[:,0]],P[I[:,1]],P[I[:,2]]; return I if np.einsum('ij,ij->',a,np.cross(b,c))>0 else I[:,[0,2,1]]
def weld_axis(P,I,tol=1e-6):
    r=np.hypot(P[:,0],P[:,2]); k=np.round(P/tol).astype(np.int64); k[r<tol,0]=0; k[r<tol,2]=0; _,f,inv=np.unique(k,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); I=inv[I]; I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])]; return P[f],I
def rot(ax,deg):
    ax=nrm(ax); t=np.radians(deg); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def merge(parts):
    P=[];I=[];n=0
    for p,i in parts: P.append(p); I.append(i+n); n+=len(p)
    return np.concatenate(P),np.concatenate(I)
def tube(path,rad,n=16,cap=True,flat=None):
    """道のりに沿う管。rad は数か配列"""
    path=np.asarray(path,float); m=len(path); rad=np.broadcast_to(np.asarray(rad,float),(m,)); t=nrm(np.gradient(path,axis=0)); u=np.cross(t[0],[0,1,0]); u=u if np.linalg.norm(u)>.1 else np.cross(t[0],[1,0,0]); u=nrm(u); U=[u]
    for k in range(1,m): u=nrm(u-t[k]*(u@t[k])); U.append(u)
    U=np.array(U); V=np.cross(t,U); a=np.linspace(0,2*np.pi,n,endpoint=False); P=path[:,None]+rad[:,None,None]*(np.cos(a)[None,:,None]*U[:,None]+np.sin(a)[None,:,None]*V[:,None]); P=P.reshape(-1,3); I=grid_faces(m,n,False,True)
    if cap: c=len(P); P=np.concatenate([P,path[[0,-1]]]); j=np.arange(n); k=(j+1)%n; I=np.concatenate([I,np.stack([np.full(n,c),j,k],1),np.stack([np.full(n,c+1),(m-1)*n+k,(m-1)*n+j],1)])
    a,b,c=P[I[:,0]],P[I[:,1]],P[I[:,2]]; s=np.einsum('ij,ij->',a-P.mean(0),np.cross(b-P.mean(0),c-P.mean(0))); return P,(I if s>0 else I[:,[0,2,1]])
def sphere(r,nu=48,nv=24,c=(0,0,0)):
    v=np.linspace(0,np.pi,nv); P,I=lathe(np.stack([r*np.sin(v),r*np.cos(v)],1),nu,closed=False); P,I=weld_axis(P,I); I=orient(P,I); return P+np.asarray(c),I

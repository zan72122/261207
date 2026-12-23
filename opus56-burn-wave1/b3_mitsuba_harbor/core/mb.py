"""MeshBuilder: 立体部品を積む土台。単位 m、Z上。UVは「面上のメートル」で持ち、材質の手続き模様(板・石・レンガ等)がそれを使う。
使い方:
  m=MB(); m.box((0,0,1),(2,1,2),'plank_red',bevel=.02); m.add(other,M=trans(1,0,0)@rotz(90)); mesh=m.build()
mesh は dict(V,N,UV,F,M,R,mats): M=面ごとの材質番号(mats のindex), R=面(部品)ごとの乱数0..1(部品単位の色むらに使う)
"""
import numpy as np, mapbox_earcut as _ec
def I4(): return np.eye(4)
def trans(x,y=0,z=0): m=np.eye(4);m[:3,3]=(x,y,z);return m
def scale(x,y=None,z=None): return np.diag([x,x if y is None else y,x if z is None else z,1.])
def rot(axis,deg):
    a=np.asarray(axis,float);a=a/np.linalg.norm(a);t=np.radians(deg);c,s=np.cos(t),np.sin(t);x,y,z=a
    m=np.eye(4);m[:3,:3]=[[c+x*x*(1-c),x*y*(1-c)-z*s,x*z*(1-c)+y*s],[y*x*(1-c)+z*s,c+y*y*(1-c),y*z*(1-c)-x*s],[z*x*(1-c)-y*s,z*y*(1-c)+x*s,c+z*z*(1-c)]];return m
def rotx(d): return rot((1,0,0),d)
def roty(d): return rot((0,1,0),d)
def rotz(d): return rot((0,0,1),d)
def frame(o,x,y,z): m=np.eye(4);m[:3,0]=x;m[:3,1]=y;m[:3,2]=z;m[:3,3]=o;return m
def xf(P,M): return np.asarray(P)@M[:3,:3].T+M[:3,3]
def nrm(v): v=np.asarray(v,float);return v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-20)
def smooth_normals(V,F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);o=np.zeros_like(V,dtype=float)
    for k in range(3): np.add.at(o,F[:,k],n)
    return nrm(o)
def smooth_normals_fast(V,F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);f=F.ravel();c=len(V)
    return nrm(np.stack([np.bincount(f,np.repeat(n[:,i],3),c) for i in range(3)],-1))
class MB:
    def __init__(s,seed=0): s.V=[];s.N=[];s.T=[];s.F=[];s.M=[];s.R=[];s.mats=[];s.n=0;s.rng=np.random.default_rng(seed)
    def _mat(s,m):
        if m not in s.mats: s.mats.append(m)
        return s.mats.index(m)
    def raw(s,V,F,mat,uv=None,N=None,smooth=True,r=None):
        """任意メッシュ追加。smooth=False は面ごとに分割して平面法線。uv 省略時は主軸平面で投影(メートル)"""
        V=np.asarray(V,float).reshape(-1,3);F=np.asarray(F,np.int64).reshape(-1,3)
        if len(F)==0: return s
        if not smooth and N is None:
            if uv is not None: uv=np.asarray(uv,float)[F.ravel()]
            V=V[F.ravel()];F=np.arange(len(V)).reshape(-1,3);n=nrm(np.cross(V[1::3]-V[0::3],V[2::3]-V[0::3]));N=np.repeat(n,3,0)
        elif N is None: N=smooth_normals_fast(V,F)
        if uv is None:
            a=np.abs(N);k=a.argmax(-1);uv=np.where((k==2)[:,None],V[:,[0,1]],np.where((k==0)[:,None],V[:,[1,2]],V[:,[0,2]]))
        s.V.append(V);s.N.append(np.asarray(N,float));s.T.append(np.asarray(uv,float));s.F.append(F+s.n);s.n+=len(V)
        mi=s._mat(mat) if isinstance(mat,str) else np.array([s._mat(q) for q in mat])
        s.M.append(np.broadcast_to(np.asarray(mi,np.int32),(len(F),)).copy())
        rr=s.rng.random() if r is None else r; s.R.append(np.broadcast_to(np.asarray(rr,np.float32),(len(F),)).copy()); return s
    def poly(s,P,mat,uv=None,holes=None,r=None,flip=False):
        """平面多角形(凹・穴可)。P: (n,3) 反時計回りが表"""
        P=np.asarray(P,float);rings=[P]+[np.asarray(h,float) for h in (holes or [])];A=np.concatenate(rings)
        n=nrm(sum(np.cross(P[i]-P[0],P[(i+1)%len(P)]-P[0]) for i in range(1,len(P)-1)))
        z=np.array([0,0,1.]);u=np.cross(z,n) if abs(n[2])<.95 else np.array([1.,0,0]);u=nrm(u);v=np.cross(n,u)
        q=np.stack([A@u,A@v],-1)
        F=np.array([[0,1,2]] if len(A)==3 else ([[0,1,2],[0,2,3]] if len(A)==4 and not holes else _ec.triangulate_float64(q,np.cumsum([len(x) for x in rings]).astype(np.uint32)).reshape(-1,3)),np.int64)
        nn=np.cross(A[F[:,1]]-A[F[:,0]],A[F[:,2]]-A[F[:,0]])@n;F[nn<0]=F[nn<0][:,::-1]
        if flip: F=F[:,::-1];n=-n
        return s.raw(A,F,mat,uv=q if uv is None else uv,N=np.repeat(n[None],len(A),0),r=r)
    def quad(s,a,b,c,d,mat,r=None): return s.poly([a,b,c,d],mat,r=r)
    def box(s,c,size,mat,M=None,bevel=0.,r=None,skip=''):
        """中心 c, 寸法 size。bevel>0 で面取り。skip に '-x+x-y+y-z+z' の面名を並べると省略"""
        h=np.asarray(size,float)/2;c=np.asarray(c,float);M=I4() if M is None else M;r=s.rng.random() if r is None else r;b=min(bevel,h.min()*.9)
        if b<=0:
            for ax in range(3):
                for sg in (-1,1):
                    if ('-+'[sg>0]+'xyz'[ax]) in skip: continue
                    u=np.zeros(3);v=np.zeros(3);n=np.zeros(3);n[ax]=sg;u[(ax+1)%3]=1;v[(ax+2)%3]=1
                    if sg<0: u,v=v,u
                    P=[c+n*h-u*h-v*h,c+n*h+u*h-v*h,c+n*h+u*h+v*h,c+n*h-u*h+v*h];s.poly(xf(P,M),mat,r=r)
            return s
        # 面取り箱: 24頂点(各角3頂点)→ 6面+12稜+8角。法線は面取り部だけ滑らか
        sg=np.array([[x,y,z] for x in(-1,1) for y in(-1,1) for z in(-1,1)],float);P=[];N=[]
        for k in range(8):
            for ax in range(3):
                p=sg[k]*(h-b);p[ax]=sg[k][ax]*h[ax];P.append(c+p);n=np.zeros(3);n[ax]=sg[k][ax];N.append(n)
        P=np.array(P);N=np.array(N);id=lambda k,ax:3*k+ax
        idx=lambda x,y,z:(x>0)*4+(y>0)*2+(z>0)*1;F=[]
        for ax in range(3):
            a,b_=[(1,2),(2,0),(0,1)][ax]
            for g in(-1,1):
                q=[]
                for (i,j) in((-1,-1),(1,-1),(1,1),(-1,1)): e=[0,0,0];e[ax]=g;e[a]=i;e[b_]=j;q.append(id(idx(*e),ax))
                if g<0:q=q[::-1]
                F+=[[q[0],q[1],q[2]],[q[0],q[2],q[3]]]
            for i in(-1,1):
                for j in(-1,1):
                    e0=[0,0,0];e1=[0,0,0];e0[ax]=-1;e1[ax]=1;e0[a]=e1[a]=i;e0[b_]=e1[b_]=j;k0,k1=idx(*e0),idx(*e1);q=[id(k0,a),id(k1,a),id(k1,b_),id(k0,b_)]
                    F+=[[q[0],q[1],q[2]],[q[0],q[2],q[3]]]
        for k in range(8): F.append([id(k,0),id(k,1),id(k,2)])
        F=np.array(F);nn=np.einsum('ij,ij->i',np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]),P[F].mean(1)-c);F[nn<0]=F[nn<0][:,::-1]
        a=np.abs(N).argmax(-1);uv=np.where((a==2)[:,None],P[:,[0,1]],np.where((a==0)[:,None],P[:,[1,2]],P[:,[0,2]]))
        return s.raw(xf(P,M),F,mat,uv=uv,N=nrm(N@M[:3,:3].T),r=r)
    def lathe(s,prof,n,mat,M=None,smooth=True,caps=True,ang=360.,r=None):
        """回転体。prof: [(r,z)...] 下から上。M で配置"""
        prof=np.asarray(prof,float);M=I4() if M is None else M;t=np.radians(np.linspace(0,ang,n+1));k=len(prof);r=s.rng.random() if r is None else r
        V=np.stack([np.outer(np.cos(t),prof[:,0]),np.outer(np.sin(t),prof[:,0]),np.broadcast_to(prof[:,1],(n+1,k))],-1);L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(prof,axis=0),axis=1))])
        R=max(prof[:,0].max(),1e-3);UV=np.stack([np.broadcast_to((t*R)[:,None],(n+1,k)),np.broadcast_to(L,(n+1,k))],-1)
        s._grid(V,UV,mat,M,smooth,r,wrap=ang>=359.9)
        if caps and ang>=359.9:
            if prof[0,0]>1e-6: s.poly(xf(np.stack([np.cos(t[:-1])*prof[0,0],np.sin(t[:-1])*prof[0,0],np.full(n,prof[0,1])],-1)[::-1],M),mat,r=r)
            if prof[-1,0]>1e-6: s.poly(xf(np.stack([np.cos(t[:-1])*prof[-1,0],np.sin(t[:-1])*prof[-1,0],np.full(n,prof[-1,1])],-1),M),mat,r=r)
        return s
    def _grid(s,V,UV,mat,M,smooth,r,wrap=False,wrapv=False):
        a,b=V.shape[:2];i=np.arange(a*b).reshape(a,b);q=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4);F=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]])
        P=xf(V.reshape(-1,3),M);ar=np.linalg.norm(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]),axis=1);F=F[ar>1e-14]
        N=None
        if smooth:
            N=smooth_normals_fast(P,F).reshape(a,b,3)
            if wrap: N[0]=N[-1]=nrm(N[0]+N[-1])
            if wrapv: N[:,0]=N[:,-1]=nrm(N[:,0]+N[:,-1])
            N=N.reshape(-1,3)
        s.raw(P,F,mat,uv=UV.reshape(-1,2),N=N,smooth=smooth,r=r)
    def grid(s,V,mat,UV=None,smooth=True,M=None,r=None,wrapu=False,wrapv=False):
        """格子面 V:(a,b,3)。(b方向)×(a方向)... 表は dV/da × dV/db"""
        V=np.asarray(V,float)
        if UV is None: 
            du=np.concatenate([np.zeros((1,V.shape[1])),np.cumsum(np.linalg.norm(np.diff(V,axis=0),axis=-1),0)]);dv=np.concatenate([np.zeros((V.shape[0],1)),np.cumsum(np.linalg.norm(np.diff(V,axis=1),axis=-1),1)],1);UV=np.stack([du,dv],-1)
        s._grid(V,np.asarray(UV,float),mat,I4() if M is None else M,smooth,s.rng.random() if r is None else r,wrapu,wrapv);return s
    def cyl(s,p0,p1,r0,mat,r1=None,n=12,caps=True,smooth=True,r=None):
        p0=np.asarray(p0,float);p1=np.asarray(p1,float);d=p1-p0;L=np.linalg.norm(d);z=d/L;x=nrm(np.cross(z,[0,0,1.] if abs(z[2])<.9 else [1.,0,0]));y=np.cross(z,x)
        return s.lathe([(r0,0),(r0 if r1 is None else r1,L)],n,mat,frame(p0,x,y,z),smooth,caps,r=r)
    def sphere(s,c,r,mat,nu=16,nv=10,M=None,rr=None):
        a=np.linspace(-np.pi/2,np.pi/2,nv+1);sc=np.broadcast_to(np.asarray(r,float),(3,))
        return s.lathe(np.stack([np.cos(a),np.sin(a)],-1).clip(-1,1)*[1,1],nu,mat,(I4() if M is None else M)@trans(*c)@scale(*sc),caps=False,r=rr)
    def sweep(s,path,sec,mat,up=(0,0,1),closed_sec=True,scl=None,twist=None,caps=True,smooth=True,closed=False,r=None):
        """断面 sec:(k,2) を path:(n,3) に沿って掃引(平行移動標構)。scl:(n,) or (n,2)"""
        P=np.asarray(path,float);sec=np.asarray(sec,float);n=len(P);r=s.rng.random() if r is None else r
        T=np.gradient(P,axis=0) if not closed else np.roll(P,-1,0)-np.roll(P,1,0);T=nrm(T);u0=np.asarray(up,float)
        if abs(T[0]@nrm(u0))>.95:u0=np.array([1.,0,0]) if abs(T[0][0])<.9 else np.array([0,1.,0])
        X=np.zeros_like(P);x=nrm(np.cross(T[0],u0))
        for i in range(n): x=nrm(x-T[i]*(x@T[i]));X[i]=x
        Y=np.cross(X,T)
        S=np.ones((n,2)) if scl is None else np.broadcast_to(np.asarray(scl,float).reshape(n,-1),(n,2))
        q=sec[None]*S[:,None]
        if twist is not None: c,sn=np.cos(twist)[:,None],np.sin(twist)[:,None];q=np.stack([q[...,0]*c-q[...,1]*sn,q[...,0]*sn+q[...,1]*c],-1)
        V=P[:,None]+X[:,None]*q[...,:1]+Y[:,None]*q[...,1:]
        if closed_sec: V=np.concatenate([V,V[:,:1]],1)
        if closed: V=np.concatenate([V,V[:1]],0)
        L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(V[:,0],axis=0),axis=1))]);W=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(V[0],axis=0),axis=1))])
        UV=np.stack(np.broadcast_arrays(L[:,None],W[None]),-1);s._grid(V,UV,mat,I4(),smooth,r,closed,closed_sec)
        if caps and closed_sec and not closed:
            s.poly(V[0,:-1],mat,r=r);s.poly(V[-1,:-1][::-1],mat,r=r)
        return s
    def tube(s,path,rad,mat,n=8,caps=True,closed=False,r=None):
        t=np.linspace(0,2*np.pi,n,endpoint=False);path=np.asarray(path,float);rad=np.broadcast_to(np.asarray(rad,float),(len(path),))
        return s.sweep(path,np.stack([np.cos(t),np.sin(t)],-1),mat,scl=rad,caps=caps,closed=closed,r=r)
    def extrude(s,poly,h,mat,M=None,holes=None,side=None,r=None,smooth=False):
        """XY多角形 poly(反時計回り) を z=0..h に押し出す"""
        M=I4() if M is None else M;p=np.asarray(poly,float);r=s.rng.random() if r is None else r;hs=[np.asarray(q,float) for q in (holes or [])]
        z=lambda q,v:np.concatenate([q,np.full((len(q),1),v)],1)
        s.poly(xf(z(p,h),M),mat,holes=[xf(z(q,h),M) for q in hs],r=r);s.poly(xf(z(p,0),M),mat,holes=[xf(z(q,0),M) for q in hs],r=r,flip=True)
        for q in [p]+hs:
            A=np.concatenate([q,q[:1]]);V=np.stack([z(A,0),z(A,h)],1);L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(A,axis=0),axis=1))])
            s._grid(V if q is p else V[::-1],np.stack([np.repeat(L[:,None],2,1),np.repeat([[0,h]],len(A),0)],-1),side or mat,M,smooth,r)
        return s
    def add(s,o,M=None,r=None):
        """他の MB / build済mesh を変換付きで取り込む"""
        m=o.build() if isinstance(o,MB) else o
        if len(m['F'])==0: return s
        M=I4() if M is None else M;V=xf(m['V'],M);A=np.linalg.inv(M[:3,:3]).T;N=nrm(m['N']@A.T);F=m['F'].astype(np.int64)
        if np.linalg.det(M[:3,:3])<0: F=F[:,::-1]
        s.V.append(V);s.N.append(N);s.T.append(m['UV']);s.F.append(F+s.n);s.n+=len(V);lut=np.array([s._mat(q) for q in m['mats']],np.int32);s.M.append(lut[m['M']]);s.R.append(m['R'] if r is None else np.full(len(F),r,np.float32));return s
    def build(s):
        if not s.V: return dict(V=np.zeros((0,3),np.float32),N=np.zeros((0,3),np.float32),UV=np.zeros((0,2),np.float32),F=np.zeros((0,3),np.uint32),M=np.zeros(0,np.int32),R=np.zeros(0,np.float32),mats=[])
        return dict(V=np.concatenate(s.V).astype(np.float32),N=np.concatenate(s.N).astype(np.float32),UV=np.concatenate(s.T).astype(np.float32),F=np.concatenate(s.F).astype(np.uint32),M=np.concatenate(s.M),R=np.concatenate(s.R).astype(np.float32),mats=list(s.mats))
def merge(meshes):
    m=MB()
    for x in meshes: m.add(x)
    return m.build()
def catenary(a,b,sag,n=24):
    """a→b の垂れ下がり線(ロープ・電飾・索具)"""
    t=np.linspace(0,1,n)[:,None];p=np.asarray(a,float)*(1-t)+np.asarray(b,float)*t;p[:,2]-=sag*4*(t*(1-t))[:,0];return p
def spline(P,n=64,closed=False):
    """Catmull-Rom で点列を滑らかに補間(弧長で等間隔に近づける)"""
    from scipy.interpolate import CubicSpline
    P=np.asarray(P,float)
    if closed: P=np.concatenate([P,P[:1]])
    d=np.concatenate([[0],np.cumsum(np.sqrt(np.linalg.norm(np.diff(P,axis=0),axis=1))+1e-9)]);c=CubicSpline(d,P,bc_type='periodic' if closed else 'natural');q=c(np.linspace(0,d[-1],n*4));L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]);t=np.linspace(0,L[-1],n,endpoint=not closed);return np.stack([np.interp(t,L,q[:,k]) for k in range(P.shape[1])],-1)

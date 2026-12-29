"""幾何ヘルパー: numpy でメッシュ/曲線を作り、レンダラー用バイナリに書き出す"""
import numpy as np, struct, os
DATA=os.path.join(os.path.dirname(os.path.abspath(__file__)),'data')
def nrm(v): v=np.asarray(v,float); return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-20)
class Mesh:
    def __init__(s,P,F,N=None,UV=None,C=None): s.P=np.asarray(P,float).reshape(-1,3); s.F=np.asarray(F,int).reshape(-1,3); s.N=N; s.UV=UV; s.C=C
    def copy(s): return Mesh(s.P.copy(),s.F.copy(),None if s.N is None else np.array(s.N),None if s.UV is None else np.array(s.UV),None if s.C is None else np.array(s.C))
    def xf(s,M=None,t=None,scale=None):
        m=s.copy()
        if scale is not None: m.P=m.P*np.asarray(scale,float); 
        if scale is not None and m.N is not None: m.N=nrm(m.N/np.asarray(scale,float))
        if M is not None: m.P=m.P@np.asarray(M).T; m.N=None if m.N is None else m.N@np.asarray(M).T
        if t is not None: m.P=m.P+np.asarray(t,float)
        return m
    def smooth(s,angle=None):
        m=s if angle is None else s.split(angle)
        fn=np.cross(m.P[m.F[:,1]]-m.P[m.F[:,0]],m.P[m.F[:,2]]-m.P[m.F[:,0]])
        if angle is None:
            N=np.zeros_like(m.P)
            for i in range(3): np.add.at(N,m.F[:,i],fn)
            m.N=nrm(N); return m
        return m
    def split(s,angle):
        """角度しきい値で法線を分割(ハードエッジ)。UV/色も複製"""
        P,F=s.P,s.F; fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); u=nrm(fn); c=np.cos(np.radians(angle))
        from collections import defaultdict
        # 位置で溶接した頂点キー
        key=np.unique(np.round(P,7),axis=0,return_inverse=True)[1].ravel(); inc=defaultdict(list)
        for f in range(len(F)):
            for k in range(3): inc[key[F[f,k]]].append(f)
        nP=P[F].reshape(-1,3); nN=np.zeros_like(nP)
        for f in range(len(F)):
            for k in range(3):
                q=inc[key[F[f,k]]]; w=[g for g in q if u[g]@u[f]>c]; nN[f*3+k]=fn[w].sum(0) if w else fn[f]
        return Mesh(nP,np.arange(len(nP)).reshape(-1,3),nrm(nN),None if s.UV is None else s.UV[F].reshape(-1,2),None if s.C is None else s.C[F].reshape(-1,3))
    def flat(s): return Mesh(s.P[s.F].reshape(-1,3),np.arange(len(s.F)*3).reshape(-1,3),None,None if s.UV is None else s.UV[s.F].reshape(-1,2),None if s.C is None else s.C[s.F].reshape(-1,3))
def join(ms):
    P=[];F=[];N=[];UV=[];C=[];o=0; hn=all(m.N is not None for m in ms); hu=all(m.UV is not None for m in ms); hc=all(m.C is not None for m in ms)
    for m in ms: P.append(m.P);F.append(m.F+o);o+=len(m.P);N.append(m.N);UV.append(m.UV);C.append(m.C)
    return Mesh(np.concatenate(P),np.concatenate(F),np.concatenate(N) if hn else None,np.concatenate(UV) if hu else None,np.concatenate(C) if hc else None)
def write_mesh(m,name,flat=False):
    P=m.P; fl=(1 if (m.N is not None and not flat) else 0)|(2 if m.UV is not None else 0)|(4 if m.C is not None else 0)
    os.makedirs(DATA,exist_ok=True)
    with open(os.path.join(DATA,name+'.msh'),'wb') as f:
        f.write(struct.pack('<4i',0x3148534D,len(P),len(m.F),fl)); f.write(P.astype('<f4').tobytes())
        if fl&1: f.write(np.asarray(m.N).astype('<f4').tobytes())
        if fl&2: f.write(np.asarray(m.UV).astype('<f4').tobytes())
        if fl&4: f.write(np.asarray(m.C).astype('<f4').tobytes())
        f.write(m.F.astype('<i4').tobytes())
    return 'data/'+name+'.msh'
def write_curves(strands,name,radius,taper=0.35):
    """strands: list of (K,3) 制御点。Catmull-Rom 用に端点を複製。radius: スカラー/配列(本ごと)"""
    cv=[];seg=[];sid=[];T=[];o=0; radius=np.broadcast_to(np.asarray(radius,float),(len(strands),))
    for i,s in enumerate(strands):
        s=np.asarray(s,float); k=len(s); q=np.vstack([2*s[0]-s[1],s,2*s[-1]-s[-2]]); t=np.concatenate([[0],np.linspace(0,1,k),[1]])
        r=radius[i]*(1-(1-taper)*np.clip((t-0.55)/0.45,0,1)**1.5); cv.append(np.column_stack([q,r])); T.append(t); seg.append(o+np.arange(k-1)); sid.append(np.full(k-1,i)); o+=k+2
    cv=np.concatenate(cv);T=np.concatenate(T);seg=np.concatenate(seg);sid=np.concatenate(sid); os.makedirs(DATA,exist_ok=True)
    with open(os.path.join(DATA,name+'.crv'),'wb') as f:
        f.write(struct.pack('<4i',0x31565243,len(cv),len(seg),0)); f.write(cv.astype('<f4').tobytes()); f.write(T.astype('<f4').tobytes()); f.write(seg.astype('<i4').tobytes()); f.write(sid.astype('<i4').tobytes())
    return 'data/'+name+'.crv'
def write_img(a,name):
    a=np.asarray(a,float); a=a[...,None] if a.ndim==2 else a; h,w,c=a.shape; os.makedirs(DATA,exist_ok=True)
    with open(os.path.join(DATA,name+'.tex'),'wb') as f: f.write(struct.pack('<3i',w,h,c)); f.write((np.clip(a,0,1)*65535+0.5).astype('<u2').tobytes())
    return 'data/'+name+'.tex'
def oklch(L,C,H):
    L,C,H=np.broadcast_arrays(np.asarray(L,float),C,H); a=C*np.cos(np.radians(H)); b=C*np.sin(np.radians(H))
    l=(L+0.3963377774*a+0.2158037573*b)**3; m=(L-0.1055613458*a-0.0638541728*b)**3; s=(L-0.0894841775*a-1.2914855480*b)**3
    return np.clip(np.stack([4.0767416621*l-3.3077115913*m+0.2309699292*s,-1.2684380046*l+2.6097574011*m-0.3413193965*s,-0.0041960863*l-0.7034186147*m+1.7076147010*s],-1),0,1)
# ---- 基本形 ----
def grid(nu,nv,fn,closeu=False,closev=False,flip=False):
    """fn(u,v)->(...,3) u,v は [0,1] の配列。四角格子"""
    u=np.linspace(0,1,nu+1);v=np.linspace(0,1,nv+1);U,V=np.meshgrid(u,v,indexing='ij');P=fn(U,V).reshape(-1,3);UV=np.stack([U,V],-1).reshape(-1,2)
    i,j=np.meshgrid(np.arange(nu),np.arange(nv),indexing='ij');a=(i*(nv+1)+j).ravel();b=((i+1)*(nv+1)+j).ravel();c=b+1;d=a+1
    F=np.concatenate([np.stack([a,b,c],1),np.stack([a,c,d],1)]); F=F[:,::-1] if flip else F
    m=Mesh(P,F,None,UV); 
    # 継ぎ目の法線を合わせる
    fn_=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);key=np.unique(np.round(P,7),axis=0,return_inverse=True)[1].ravel();N=np.zeros((key.max()+1,3))
    for k in range(3): np.add.at(N,key[F[:,k]],fn_)
    m.N=nrm(N[key]); return m
def lathe(prof,n=64,y=True):
    """prof: (r,y) 列(下から上、外側)。Y軸まわり回転体"""
    p=np.asarray(prof,float);k=len(p)-1
    def f(U,V): 
        t=V*k; r=np.interp(t,np.arange(k+1),p[:,0]); h=np.interp(t,np.arange(k+1),p[:,1]); a=-2*np.pi*U; return np.stack([r*np.cos(a),h,r*np.sin(a)],-1)
    return grid(n,k,f)
def spline(pts,n):
    """Catmull-Rom 補間で n 点へ"""
    p=np.asarray(pts,float);k=len(p);q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);t=np.linspace(0,k-1-1e-9,n);i=t.astype(int);u=(t-i)[:,None];a,b,c,d=q[i],q[i+1],q[i+2],q[i+3]
    return 0.5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u**3)
def sphere(c,r,nu=48,nv=24):
    return grid(nu,nv,lambda U,V:np.stack([np.sin(np.pi*(1-V))*np.cos(-2*np.pi*U),np.cos(np.pi*(1-V)),np.sin(np.pi*(1-V))*np.sin(-2*np.pi*U)],-1)).xf(scale=[r]*3 if np.isscalar(r) else r,t=c)
def box(a,b,uvs=1.0):
    a=np.asarray(a,float);b=np.asarray(b,float);P=[];F=[];UV=[]
    for ax in range(3):
        for s in (0,1):
            u,v=(ax+1)%3,(ax+2)%3;q=np.zeros((4,3));q[:,ax]=(a,b)[s][ax];q[:,u]=[a[u],b[u],b[u],a[u]];q[:,v]=[a[v],a[v],b[v],b[v]];o=len(P)*4;P.append(q);UV.append(q[:,[u,v]]*uvs);F+=[[o,o+1,o+2],[o,o+2,o+3]] if s else [[o,o+2,o+1],[o,o+3,o+2]]
    return Mesh(np.concatenate(P),F,None,np.concatenate(UV))
def frames(p):
    t=nrm(np.gradient(p,axis=0));n=np.zeros_like(p);a=np.array([0,1,0.]) if abs(t[0,1])<0.9 else np.array([1.,0,0]);n[0]=nrm(a-t[0]*(a@t[0]))
    for i in range(1,len(p)): q=n[i-1]-t[i]*(n[i-1]@t[i]); n[i]=nrm(q)
    return t,n,np.cross(t,n)
def tube(p,r,n=12,cap=True):
    p=np.asarray(p,float);r=np.broadcast_to(np.asarray(r,float),(len(p),)).copy()
    if cap: # 半球状の端
        t0=nrm(p[1]-p[0]);t1=nrm(p[-1]-p[-2]);a=np.linspace(0,np.pi/2,5)[:-1]
        p=np.vstack([[p[0]-t0*r[0]*np.cos(x) for x in a],p,[p[-1]+t1*r[-1]*np.cos(x) for x in a[::-1]]]);r=np.concatenate([[max(1e-6,r[0]*np.sin(x)) for x in a],r,[max(1e-6,r[-1]*np.sin(x)) for x in a[::-1]]])
    t,N,B=frames(p);k=len(p)-1
    def f(U,V):
        i=np.round(V*k).astype(int);a=2*np.pi*U;return p[i]+(N[i]*np.cos(a)[...,None]+B[i]*np.sin(a)[...,None])*r[i][...,None]
    return grid(n,k,f)
def rotm(axis,deg):
    a=nrm(np.asarray(axis,float));t=np.radians(deg);K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def hull(P):
    """凸包(宝石カット用): scipy。面法線は外向き"""
    from scipy.spatial import ConvexHull
    h=ConvexHull(P);F=h.simplices.copy();c=P[h.vertices].mean(0)
    for i,f in enumerate(F):
        n=np.cross(P[f[1]]-P[f[0]],P[f[2]]-P[f[0]])
        if n@(P[f[0]]-c)<0: F[i]=f[::-1]
    return Mesh(P,F)
class SceneW:
    def __init__(s): s.L=[]
    def mat(s,n,/,**k): s.L.append('material '+n+' '+' '.join(f"{a}={','.join(map(str,b)) if isinstance(b,(tuple,list)) else b}" for a,b in k.items()))
    def mesh(s,n,m,mat,flat=False): s.L.append(f'mesh {n} file={write_mesh(m,n,flat)} mat={mat}')
    def meshref(s,n,mat): s.L.append(f'mesh {n} file=data/{n}.msh mat={mat}')
    def curves(s,n,st,mat,radius,taper=0.35): s.L.append(f'curves {n} file={write_curves(st,n,radius,taper)} mat={mat}')
    def curvesref(s,n,mat): s.L.append(f'curves {n} file=data/{n}.crv mat={mat}')
    def raw(s,t): s.L.append(t)
    def save(s,fn): open(os.path.join(os.path.dirname(os.path.abspath(__file__)),fn),'w').write('\n'.join(s.L)+'\n')

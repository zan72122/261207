"""人物・動物の造形の共通部品：陰関数(SDF)→三角形、束の掃引、回転体、書き出し"""
import numpy as np, json, gzip, os
from skimage.measure import marching_cubes
import fast_simplification as fs
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../dist/assets/')
V=lambda *a:np.array(a,float)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def ell(p,c,r):
    q=(p-V(*c))/V(*r); k0=np.linalg.norm(q,axis=-1); k1=np.linalg.norm(q/V(*r),axis=-1); return k0*(k0-1)/np.maximum(k1,1e-9)
def sph(p,c,r): return np.linalg.norm(p-V(*c),axis=-1)-r
def cap(p,a,b,ra,rb=None):
    rb=ra if rb is None else rb; a=V(*a); b=V(*b); ab=b-a; t=np.clip(((p-a)@ab)/(ab@ab),0,1); return np.linalg.norm(p-a-t[...,None]*ab,axis=-1)-(ra+(rb-ra)*t)
def box(p,c,h,r): q=np.abs(p-V(*c))-(V(*h)-r); return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def poly(p,P,R):
    d=None
    for i in range(len(P)-1): e=cap(p,P[i],P[i+1],R[i],R[i+1]); d=e if d is None else np.minimum(d,e)
    return d
def rot(p,ax,a,c=(0,0,0)):
    c=V(*c); q=p-c; s,k=np.sin(a),np.cos(a); i,j={'x':(1,2),'y':(2,0),'z':(0,1)}[ax]; r=q.copy(); r[...,i]=q[...,i]*k-q[...,j]*s; r[...,j]=q[...,i]*s+q[...,j]*k; return r+c
def mesh(f,lo,hi,h,tris=None,iso=0.):
    lo,hi=V(*lo),V(*hi); n=np.ceil((hi-lo)/h).astype(int)+1; ax=[lo[i]+h*np.arange(n[i]) for i in range(3)]
    G=np.stack(np.meshgrid(*ax,indexing='ij'),-1); F=np.empty(G.shape[:3])
    for i in range(0,n[0],24): F[i:i+24]=f(G[i:i+24])
    v,t,_,_=marching_cubes(F,iso,spacing=(h,)*3); v=v+lo; t=t[:,::-1] if vol(v,t)<0 else t
    if tris and len(t)>tris: v,t=fs.simplify(v.astype(np.float32),t.astype(np.int32),target_count=int(tris),agg=5); v=v.astype(float)
    e=h*.6; g=np.stack([f(v+V(*(e if k==i else 0 for k in range(3))))-f(v-V(*(e if k==i else 0 for k in range(3)))) for i in range(3)],-1); g/=np.linalg.norm(g,axis=1,keepdims=True)+1e-9
    v=v-g*(f(v)-iso)[:,None]*.9; return v,t.astype(int),g
def vol(v,t): a,b,c=v[t[:,0]],v[t[:,1]],v[t[:,2]]; return (np.cross(a,b)*c).sum()/6
def vnorm(v,t):
    n=np.zeros_like(v); f=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    for i in range(3): np.add.at(n,t[:,i],f)
    return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
def grid(P,close_u=True,flip=False):
    """P[行,列,3] の面。列方向を閉じられる。uv=(列,行)"""
    r,c,_=P.shape; idx=np.arange(r*c).reshape(r,c); a=idx[:-1]; b=idx[1:]
    if close_u: a2=np.roll(a,-1,1); b2=np.roll(b,-1,1)
    else: a2=a[:,1:]; b2=b[:,1:]; a=a[:,:-1]; b=b[:,:-1]
    t=np.concatenate([np.stack([a,b,a2],-1).reshape(-1,3),np.stack([a2,b,b2],-1).reshape(-1,3)]); t=t[:,::-1] if flip else t
    v=P.reshape(-1,3); return v,t,vnorm(v,t)
def gridUV(P,flip=False):
    """列方向を閉じるが uv の継ぎ目で頂点を分ける面"""
    Q=np.concatenate([P,P[:,:1]],1); r,c,_=Q.shape; v,t,n=grid(Q,False,flip); n=n.reshape(r,c,3); m=n[:,0]+n[:,-1]; m/=np.linalg.norm(m,axis=1,keepdims=True)+1e-9; n[:,0]=m; n[:,-1]=m
    uv=np.stack(np.meshgrid(np.linspace(0,1,c),np.linspace(0,1,r)),-1).reshape(-1,2); return v,t,n.reshape(-1,3),uv
def cr(P,n):
    P=np.asarray(P,float); q=np.concatenate([[2*P[0]-P[1]],P,[2*P[-1]-P[-2]]]); s=np.linspace(0,len(P)-1-1e-9,n); i=s.astype(int); f=(s-i)[:,None] if P.ndim>1 else s-i
    a,b,c,d=q[i],q[i+1],q[i+2],q[i+3]; return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f**2+(3*b-a-3*c+d)*f**3)
def tube(C,N,W,H,k=8,sq=1.,ends=True):
    """C 中心線, N 面の法線（幅方向と直交）, W 半幅, H 半厚 → 掃引した束。v,t,n,uv,tan"""
    n=len(C); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9; N=N-T*(N*T).sum(1,keepdims=True); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; B=np.cross(T,N)
    a=np.arange(k)/k*2*np.pi; ca=np.sign(np.cos(a))*np.abs(np.cos(a))**sq; sa=np.sin(a); W=np.broadcast_to(W,(n,)); H=np.broadcast_to(H,(n,))
    P=C[:,None]+B[:,None]*(ca[None,:,None]*W[:,None,None])+N[:,None]*(sa[None,:,None]*H[:,None,None]); v,t,nn,uv=gridUV(P,True)
    if vol(v,t)<0: t=t[:,::-1]; nn=-nn
    return v,t,nn,uv,np.repeat(T,k+1,0)
class Fig:
    def __init__(s): s.p=[]; s.bones=[]; s.ix={}
    def bone(s,n,par,pos): s.ix[n]=len(s.bones); s.bones.append(dict(n=n,p=s.ix[par] if par else -1,pos=[round(float(x),5) for x in pos])); return s.ix[n]
    def add(s,v,t,n,col,mat,w,uv=None,tan=None):
        """col: (3,) か (N,3) 線形色。w: 骨名 か {骨名:重み配列}"""
        N=len(v); c=np.broadcast_to(np.asarray(col,float),(N,3)).copy(); uv=np.zeros((N,2)) if uv is None else uv; tan=np.broadcast_to(V(0,-1,0),(N,3)) if tan is None else tan
        if isinstance(w,str): w={w:np.ones(N)}
        M=np.zeros((N,max(4,len(w)))); I=np.zeros((N,max(4,len(w))),int)
        for i,(k,a) in enumerate(w.items()): M[:,i]=a; I[:,i]=s.ix[k]
        o=np.argsort(-M,1)[:,:4]; M=np.take_along_axis(M,o,1); I=np.take_along_axis(I,o,1); M/=M.sum(1,keepdims=True)+1e-9
        s.p.append(dict(v=v,t=t,n=n,c=c,m=np.broadcast_to(mat,(N,)),uv=uv,tan=tan,I=I,W=M)); return s
    def save(s,name,extra={}):
        o=0; T=[]
        for q in s.p: T.append(q['t']+o); o+=len(q['v'])
        C=lambda k:np.concatenate([q[k] for q in s.p]); v=C('v'); n=C('n'); W=np.round(C('W')*255); W[:,0]+=255-W.sum(1); u=C('uv')
        i8=lambda a:np.pad(np.clip(np.round(a*127),-127,127).astype(np.int8),((0,0),(0,1))); col=np.clip(np.round(np.sqrt(np.clip(C('c')/2,0,1))*255),0,255).astype(np.uint8)
        A=dict(pos=(np.round(v*32768)/32768).astype(np.float32),nrm=i8(n),tan=i8(C('tan')),col=np.concatenate([col,C('m')[:,None].astype(np.uint8)],1),uv=u.astype(np.float32),si=C('I').astype(np.uint8),sw=W.astype(np.uint8),idx=np.concatenate(T).astype(np.uint32 if len(v)>65535 else np.uint16)); write(name,dict(bones=s.bones,**extra),A); print(name,'頂点',len(v),'三角形',sum(len(t) for t in T))
def write(name,head,A):
    ix={}; b=b''
    for k,a in A.items(): b+=b'\0'*(-len(b)%4); ix[k]=[len(b),int(a.size),str(a.dtype)]; b+=a.tobytes()
    h=json.dumps(dict(head,idx=ix),separators=(',',':')).encode(); h+=b' '*(-len(h)%4); d=gzip.compress(b'P04F'+len(h).to_bytes(4,'little')+h+b,9,mtime=0); open(D+name,'wb').write(d); print(name,len(d)//1024,'KB')
def ss(a,b,x): x=np.clip((x-a)/(b-a),0,1); return x*x*(3-2*x)
def lerp(a,b,t): return a+(b-a)*t

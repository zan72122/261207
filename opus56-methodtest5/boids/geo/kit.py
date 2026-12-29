"""立体を組むための小さな道具箱。面の貼り合わせ・筒・回転体・詰め込み"""
import numpy as np, json, struct
nrm=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
def quad2tri(Q):Q=np.asarray(Q,int).reshape(-1,4);return np.concatenate([Q[:,[0,1,2]],Q[:,[0,2,3]]])
def grid(nu,nv,wrap=False,flip=False):
    m=nu if wrap else nu-1;j,i=np.meshgrid(np.arange(nv-1),np.arange(m),indexing='ij');a=j*nu+i;b=j*nu+(i+1)%nu;q=np.stack([a,b,b+nu,a+nu],-1).reshape(-1,4);t=quad2tri(q);return t[:,::-1] if flip else t
def normals(P,F):
    P=np.asarray(P,float);n=np.zeros_like(P);fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
    for k in range(3):np.add.at(n,F[:,k],fn)
    return nrm(n)
class Mesh:
    """頂点属性を自由な名前で持つ入れ物。足りない属性は 0 で埋める"""
    def __init__(s,**dims):s.dims=dims;s.V={k:[] for k in dims};s.F=[];s.n=0
    def add(s,P,F,**a):
        P=np.asarray(P,float).reshape(-1,3);F=np.asarray(F,int).reshape(-1,3);n=len(P)
        if 'N' not in a:a['N']=normals(P,F)
        a['P']=P
        for k,d in s.dims.items():
            v=a.get(k);v=np.zeros((n,d)) if v is None else np.asarray(v,float)
            if v.ndim==0:v=np.full((n,d),float(v))
            elif v.ndim==1 and d>1:v=np.tile(v.reshape(1,-1),(n,1))
            s.V[k].append(v.reshape(n,d))
        s.F.append(F+s.n);s.n+=n;return s
    def done(s):return {k:np.concatenate(v) for k,v in s.V.items()},np.concatenate(s.F)
def frames(L,up=(0,1,0)):
    L=np.asarray(L,float);T=nrm(np.gradient(L,axis=0));X=nrm(np.cross(np.asarray(up,float)+1e-4,T));
    for i in range(1,len(L)):
        v=X[i-1]-T[i]*np.dot(X[i-1],T[i]);X[i]=nrm(v)
    return T,X,np.cross(T,X)
def tube(L,r,k=6,up=(0,1,0),cap=True):
    L=np.asarray(L,float);n=len(L);r=np.broadcast_to(np.asarray(r,float),(n,));T,X,Y=frames(L,up);a=np.arange(k)/k*2*np.pi;D=X[:,None]*np.cos(a)[None,:,None]+Y[:,None]*np.sin(a)[None,:,None];P=(L[:,None]+D*r[:,None,None]).reshape(-1,3);F=grid(k,n,True);N=D.reshape(-1,3)
    if cap:
        for e,s in((0,1),(n-1,-1)):
            b=len(P);P=np.concatenate([P,L[e][None]]);N=np.concatenate([N,(-T[e]*s)[None]]);i=np.arange(k);f=np.stack([np.full(k,b),e*k+(i+1)%k,e*k+i],1);F=np.concatenate([F,f if s==1 else f[:,::-1]])
    return P,F,N
def ball(r=1.,nu=12,nv=8):
    th=np.linspace(0,np.pi,nv);ph=np.arange(nu)/nu*2*np.pi;T,Ph=np.meshgrid(th,ph,indexing='ij');D=np.stack([np.sin(T)*np.cos(Ph),np.cos(T),np.sin(T)*np.sin(Ph)],-1).reshape(-1,3);return D*r,grid(nu,nv,True),D
def lathe(prof,k=32,wrap=True):
    prof=np.asarray(prof,float);a=np.arange(k)/k*2*np.pi;P=np.stack([prof[:,0:1]*np.sin(a),np.tile(prof[:,1:2],(1,k)),prof[:,0:1]*np.cos(a)],-1).reshape(-1,3);return P,grid(k,len(prof),True)
def box(c,h,R=None):
    s=np.array([[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],float);q=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[2,3,7,6],[1,2,6,5],[0,4,7,3]];P=[];F=[];N=[]
    for f in q:
        v=s[f]*np.asarray(h);n=np.cross(v[1]-v[0],v[2]-v[0]);n/=np.linalg.norm(n);b=len(P);P+=list(v);N+=[n]*4;F+=[[b,b+1,b+2],[b,b+2,b+3]]
    P=np.array(P);N=np.array(N)
    if R is not None:P=P@np.asarray(R).T;N=N@np.asarray(R).T
    return P+np.asarray(c),np.array(F),N
def lch(L,C,h):# OKLCH → 線形 sRGB
    L,C,h=np.broadcast_arrays(np.asarray(L,float),np.asarray(C,float),np.radians(np.asarray(h,float)));a=C*np.cos(h);b=C*np.sin(h);l=(L+.3963377774*a+.2158037573*b)**3;m=(L-.1055613458*a-.0638541728*b)**3;s=(L-.0894841775*a-1.291485548*b)**3
    return np.clip(np.stack([4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s],-1),0,None)
TY={'f4':'<f4','i1':'i1','u1':'u1','i2':'<i2','u2':'<u2','u4':'<u4'}
def save(path,arrays,meta=None):
    """arrays: 名前 → (配列, 型, 要素数)。見出し JSON ＋ 4 バイト境界の生データ"""
    h=dict(meta=meta or {},a={});buf=[];off=0
    for k,(a,t) in arrays.items():
        a=np.asarray(a);d=1 if a.ndim==1 else a.shape[1];b=a.astype(TY[t]).tobytes();h['a'][k]=[t,d,len(a),off,len(b)];b+=b'\0'*((4-len(b)%4)%4);buf.append(b);off+=len(b)
    j=json.dumps(h,separators=(',',':'),ensure_ascii=False).encode();j+=b' '*((4-len(j)%4)%4);open(path,'wb').write(struct.pack('<II',0x424F4944,len(j))+j+b''.join(buf));return off+len(j)+8

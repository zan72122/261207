"""共通の道具：色（OKLCH）、面の細分、法線、滑らかなノイズ、glTF の書き出し。座標は m、+Y が上、+Z が正面、+X が本人の左。"""
import numpy as np, scipy.sparse as sp
S = .0735   # 素体の 1dm -> 仕上がりの m（B4 の姫と同じ縮尺）

# ---------- 色 ----------
def oklch(L,C,H):
    """OKLCH -> 線形 sRGB（glTF の COLOR_0 は線形）"""
    L,C,H=np.broadcast_arrays(np.asarray(L,float),np.asarray(C,float),np.radians(np.asarray(H,float)))
    a=C*np.cos(H);b=C*np.sin(H)
    l=(L+.3963377774*a+.2158037573*b)**3;m=(L-.1055613458*a-.0638541728*b)**3;s=(L-.0894841775*a-1.2914855480*b)**3
    return np.clip(np.stack([4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.7076147010*s],-1),.0015,.96)
def to_oklab(rgb):
    rgb=np.maximum(np.asarray(rgb,float),0)
    l=np.cbrt(rgb@[.4122214708,.5363325363,.0514459929]);m=np.cbrt(rgb@[.2119034982,.6806995451,.1073969566]);s=np.cbrt(rgb@[.0883024619,.2817188376,.6299787005])
    return np.stack([.2104542553*l+.7936177850*m-.0040720468*s,1.9779984951*l-2.4285922050*m+.4505937099*s,.0259040371*l+.7827717662*m-.8086757660*s],-1)
def from_oklab(lab):
    L,a,b=np.moveaxis(np.asarray(lab,float),-1,0); return oklch(L,np.hypot(a,b),np.degrees(np.arctan2(b,a)))
def srgb(lin): lin=np.asarray(lin); return np.where(lin<=.0031308,12.92*lin,1.055*np.maximum(lin,1e-9)**(1/2.4)-.055)

def sat(x): return np.clip(x,0,1)
def smooth(a,b,x): t=sat((np.asarray(x,float)-a)/(b-a)); return t*t*(3-2*t)
def mix(a,b,t):
    t=np.asarray(t,float); a=np.asarray(a,float); b=np.asarray(b,float)
    q=a if a.ndim>=b.ndim else b
    if t.ndim and q.ndim and q.shape!=t.shape: t=t[...,None]   # 色など、最後の軸が成分のとき
    return a*(1-t)+b*t
def norm(v): v=np.asarray(v,float); return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
def gauss(P,c,r): return np.exp(-.5*(((P-np.asarray(c))/np.asarray(r))**2).sum(-1))

# ---------- ノイズ ----------
_rng=np.random.default_rng(7); _perm=_rng.permutation(512); _perm=np.r_[_perm,_perm,_perm]; _val=_rng.uniform(-1,1,2048)
def noise(p):
    p=np.asarray(p,float); i=np.floor(p).astype(int); f=p-i; f=f*f*(3-2*f); i&=511; r=0
    h=lambda a,b,c:_val[_perm[_perm[_perm[a&511]+(b&511)]+(c&511)]]
    for dx in(0,1):
        for dy in(0,1):
            for dz in(0,1):
                w=(f[...,0] if dx else 1-f[...,0])*(f[...,1] if dy else 1-f[...,1])*(f[...,2] if dz else 1-f[...,2]); r=r+w*h(i[...,0]+dx,i[...,1]+dy,i[...,2]+dz)
    return r
def fbm(p,o=4): return sum(noise(np.asarray(p)*2**k+k*17.3)*.5**k for k in range(o))

# ---------- 面 ----------
def tris(F):
    F=np.asarray(F)
    return F if F.shape[1]==3 else np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]])
def vnormals(P,F):
    T=tris(F); n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); N=np.zeros_like(P,dtype=float)
    for k in range(3): np.add.at(N,T[:,k],n)
    return norm(N)
def edges(F):
    F=np.asarray(F);k=F.shape[1]; e=np.concatenate([F[:,[i,(i+1)%k]] for i in range(k)]); return np.unique(np.sort(e,1),axis=0)
def lap(F,n):
    e=edges(F); A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)).tocsr(); d=np.maximum(np.asarray(A.sum(1)).ravel(),1); return sp.diags(1/d)@A
def smooth_verts(P,F,w,it,taubin=False):
    """w: 頂点ごとの強さ 0..1"""
    A=lap(F,len(P)); w=np.broadcast_to(np.asarray(w,float),(len(P),))[:,None]; P=np.array(P,float)
    for k in range(it):
        P=P+w*(A@P-P)*(.6 if not taubin or k%2==0 else -.62)
    return P
def catmull_clark(P,F,attrs=()):
    """四角形だけの閉じた面を 1 段細かくする。attrs は頂点ごとの値の一覧（同じ重みで補間）"""
    V=np.concatenate([np.asarray(P,float)]+[np.asarray(a,float).reshape(len(P),-1) for a in attrs],1); n=len(V); m=len(F)
    fp=V[F].mean(1); e=np.stack([F,np.roll(F,-1,1)],-1).reshape(-1,2); ek=np.sort(e,1); u,inv,cnt=np.unique(ek,axis=0,return_inverse=True,return_counts=True); inv=inv.ravel()
    fi=np.repeat(np.arange(m),4); es=np.zeros((len(u),V.shape[1])); np.add.at(es,inv,fp[fi]); mid=(V[u[:,0]]+V[u[:,1]])/2; ep=np.where((cnt==2)[:,None],(V[u[:,0]]+V[u[:,1]]+es)/4,mid)
    val=np.zeros(n); np.add.at(val,u.ravel(),1); fc=np.zeros(n); np.add.at(fc,F.ravel(),1); fs=np.zeros_like(V); np.add.at(fs,F.ravel(),np.repeat(fp,4,0)); ms=np.zeros_like(V); np.add.at(ms,u[:,0],mid); np.add.at(ms,u[:,1],mid)
    val1=np.maximum(val,1)[:,None]; vp=(fs/np.maximum(fc,1)[:,None]+2*ms/val1+(val1-3)*V)/val1; vp[val==0]=V[val==0]
    N=np.concatenate([vp,ep,fp]); E=(n+inv).reshape(m,4); C=n+len(u)+np.arange(m)
    Q=np.stack([np.stack([F[:,k],E[:,k],C,E[:,(k-1)%4]],1) for k in range(4)],1).reshape(-1,4)
    out=[N[:,:3]]; c=3
    for a in attrs: k=np.asarray(a).reshape(len(P),-1).shape[1]; out.append(N[:,c:c+k].reshape((-1,)+np.asarray(a).shape[1:])); c+=k
    return out[0],Q,out[1:]
def compact(P,F,attrs=()):
    u,i=np.unique(F,return_inverse=True); return P[u],i.reshape(np.asarray(F).shape),[np.asarray(a)[u] for a in attrs]
def components(F,n):
    import scipy.sparse.csgraph as cg
    e=edges(F); return cg.connected_components(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)),directed=False)

# ---------- glTF（頂点色だけ・1ノード1メッシュ1プリミティブ） ----------
def write_glb(fn,P,N,C,F,name='princess',rough=.62):
    import json,struct
    P=np.asarray(P,'<f4');N=np.asarray(N,'<f4');F=np.asarray(F).astype('<u4').ravel(); c=np.concatenate([np.clip(C,0,1),np.ones((len(C),1))],1); C16=np.round(c*65535).astype('<u2')
    blobs=[P.tobytes(),N.tobytes(),C16.tobytes(),F.tobytes()]; off=0; bv=[]; b=b''
    for i,x in enumerate(blobs):
        bv.append(dict(buffer=0,byteOffset=len(b),byteLength=len(x),target=34963 if i==3 else 34962)); b+=x+b'\0'*(-len(x)%4)
    j=dict(asset=dict(version='2.0',generator='rig_redesign_princess/src/build.py'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name=name)],
      meshes=[dict(name=name,primitives=[dict(attributes=dict(POSITION=0,NORMAL=1,COLOR_0=2),indices=3,material=0,mode=4)])],
      materials=[dict(name='vertex_color',pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,1],metallicFactor=0,roughnessFactor=rough))],
      buffers=[dict(byteLength=len(b))],bufferViews=bv,
      accessors=[dict(bufferView=0,componentType=5126,count=len(P),type='VEC3',min=P.min(0).tolist(),max=P.max(0).tolist()),dict(bufferView=1,componentType=5126,count=len(P),type='VEC3'),dict(bufferView=2,componentType=5123,normalized=True,count=len(P),type='VEC4'),dict(bufferView=3,componentType=5125,count=len(F),type='SCALAR')])
    js=json.dumps(j).encode(); js+=b' '*(-len(js)%4)
    open(fn,'wb').write(struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(b))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(b),0x004E4942)+b)

"""SDF造形(有機形状の増幅器)。numpy 関数で距離場を書き、マーチングキューブで網目化する。人物・彫像・岩・動物用。
P は (...,3)。例: f=lambda P: smin(ellipsoid(P,(0,0,1),(.1,.12,.14)), capsule(P,a,b,.03,.02), .04);  V,F=mesh(f,lo,hi,res)
"""
import numpy as np
from .mb import smooth_normals_fast, nrm
def ln(v): return np.sqrt((v*v).sum(-1))
def sphere(P,c,r): return ln(P-np.asarray(c))-r
def ellipsoid(P,c,r,R=None):
    q=P-np.asarray(c,float);q=q if R is None else q@np.asarray(R)[:3,:3];r=np.asarray(r,float);k0=ln(q/r);k1=ln(q/(r*r));return k0*(k0-1)/np.maximum(k1,1e-9)
def capsule(P,a,b,r0,r1=None):
    """先細りカプセル"""
    r1=r0 if r1 is None else r1;a=np.asarray(a,float);b=np.asarray(b,float);d=b-a;t=np.clip(((P-a)@d)/(d@d+1e-12),0,1);return ln(P-a-t[...,None]*d)-(r0+(r1-r0)*t)
def polycapsule(P,pts,rad,k=0.):
    """折れ線に沿う丸棒(指・髪束・枝)"""
    o=None
    for i in range(len(pts)-1): q=capsule(P,pts[i],pts[i+1],rad[i],rad[i+1]);o=q if o is None else (np.minimum(o,q) if k<=0 else smin(o,q,k))
    return o
def box(P,c,h,r=0.,R=None):
    q=P-np.asarray(c,float);q=q if R is None else q@np.asarray(R)[:3,:3];d=np.abs(q)-(np.asarray(h,float)-r);return ln(np.maximum(d,0))+np.minimum(d.max(-1),0)-r
def torus(P,c,R0,r,ax=2): q=P-np.asarray(c,float);i=[k for k in range(3) if k!=ax];return np.sqrt((np.sqrt(q[...,i[0]]**2+q[...,i[1]]**2)-R0)**2+q[...,ax]**2)-r
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def bump(P,c,r,amp):
    """ガウスの盛り上げ量(距離場から引く)。r はスカラーか3軸"""
    q=(P-np.asarray(c,float))/np.asarray(r,float);return amp*np.exp(-(q*q).sum(-1))
def mesh(f,lo,hi,res,chunk=48,smooth_normals=True,project=2):
    """塊ごとに評価し、表面近傍だけ細かく網目化。戻り V,F,N(勾配法線)。project: 頂点をニュートン法で面へ寄せる回数"""
    from skimage.measure import marching_cubes
    lo=np.asarray(lo,float);hi=np.asarray(hi,float);n=np.ceil((hi-lo)/res).astype(int)+1;G=np.full(tuple(n),1.,np.float32)
    # 粗格子で遠い塊を飛ばす
    for i in range(0,n[0],chunk):
        for j in range(0,n[1],chunk):
            for k in range(0,n[2],chunk):
                s=[slice(a,min(a+chunk,b)) for a,b in zip((i,j,k),n)];ax=[lo[d]+res*np.arange(s[d].start,s[d].stop) for d in range(3)];c=np.array([[a.mean() for a in ax]]);R=.5*np.sqrt(sum((a[-1]-a[0]+res)**2 for a in ax));v=f(c)[0]
                if abs(v)>R*1.35+4*res: G[tuple(s)]=np.sign(v)*1.;continue
                P=np.stack(np.meshgrid(*ax,indexing='ij'),-1);G[tuple(s)]=f(P.reshape(-1,3)).reshape(P.shape[:3])
    V,F,_,_=marching_cubes(G,0.,spacing=(res,)*3);V=V+lo;g=lambda Q:np.stack([f(Q+e)-f(Q-e) for e in np.eye(3)*res*.4],-1)/(res*.8)
    for _ in range(project): d=g(V);V=V-np.clip(f(V),-res,res)[:,None]*d/np.maximum((d*d).sum(-1,keepdims=True),.25)
    N=nrm(g(V));fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);
    if (np.einsum('ij,ij->i',fn,N[F].mean(1))<0).mean()>.5: F=F[:,::-1]
    return V,F.astype(np.int64),N

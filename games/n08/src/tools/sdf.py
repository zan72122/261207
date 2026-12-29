"""Small vectorised SDF toolkit (numpy). y is up. Every primitive takes P=(N,3) float32."""
import numpy as np
from scipy.ndimage import map_coordinates
F=np.float32
def V(*a): return np.array(a,dtype=F)
def length(v): return np.sqrt(np.sum(v*v,-1))
def sphere(P,c,r): return length(P-V(*c))-r
def ellipsoid(P,c,r):
    q=P-V(*c); r=V(*r); k0=length(q/r); k1=length(q/(r*r))
    return k0*(k0-1.0)/np.maximum(k1,1e-6)
def rot(axis,deg):
    a=np.radians(deg); c,s=np.cos(a),np.sin(a)
    if axis=='x': m=[[1,0,0],[0,c,-s],[0,s,c]]
    elif axis=='y': m=[[c,0,s],[0,1,0],[-s,0,c]]
    else: m=[[c,-s,0],[s,c,0],[0,0,1]]
    return np.array(m,dtype=F)
def R(*ops):
    M=np.eye(3,dtype=F)
    for ax,d in ops: M=rot(ax,d)@M
    return M
def ellipsoid_r(P,c,r,M):
    """ellipsoid rotated by M (local->world)"""
    q=(P-V(*c))@M; return ellipsoid(q,(0,0,0),r)
def capsule(P,a,b,r):
    a=V(*a);b=V(*b);pa=P-a;ba=b-a
    h=np.clip((pa@ba)/np.dot(ba,ba),0,1); return length(pa-h[:,None]*ba)-r
def cone(P,a,b,r1,r2):
    """round cone approximated by lerped-radius capsule"""
    a=V(*a);b=V(*b);pa=P-a;ba=b-a
    h=np.clip((pa@ba)/np.dot(ba,ba),0,1); return (length(pa-h[:,None]*ba)-(r1+(r2-r1)*h))*0.92
def poly(P,pts,rs):
    """tube through points with varying radius"""
    d=None
    for i in range(len(pts)-1):
        c=cone(P,pts[i],pts[i+1],rs[i],rs[i+1]); d=c if d is None else np.minimum(d,c)
    return d
def bez(p0,p1,p2,n=10):
    t=np.linspace(0,1,n)[:,None]; p0,p1,p2=[np.array(p,float) for p in (p0,p1,p2)]
    return (1-t)**2*p0+2*t*(1-t)*p1+t*t*p2
def box(P,c,b,r=0.0):
    q=np.abs(P-V(*c))-(V(*b)-r); return length(np.maximum(q,0))+np.minimum(np.max(q,-1),0)-r
def cyl(P,c,r,h,rd=0.0):
    q=P-V(*c); dx=np.sqrt(q[:,0]**2+q[:,2]**2)-r+rd; dy=np.abs(q[:,1])-h+rd
    return np.minimum(np.maximum(dx,dy),0)+np.sqrt(np.maximum(dx,0)**2+np.maximum(dy,0)**2)-rd
def torus(P,c,Rm,r):
    q=P-V(*c); a=np.sqrt(q[:,0]**2+q[:,2]**2)-Rm; return np.sqrt(a*a+q[:,1]**2)-r
def smin(a,b,k):
    h=np.clip(0.5+0.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def smixw(a,b,k):
    """weight of a in smin(a,b)"""
    return np.clip(0.5+0.5*(b-a)/k,0,1)
def ss(e0,e1,x):
    t=np.clip((x-e0)/(e1-e0),0,1); return t*t*(3-2*t)
_rng=np.random.default_rng(7)
_G=[_rng.random((32,32,32)).astype(F) for _ in range(4)]
def noise(P,f,seed=0):
    q=(P*f+seed*7.31)%32; return map_coordinates(_G[seed%4],[q[:,0],q[:,1],q[:,2]],order=1,mode='grid-wrap')*2-1
def snoise(P,f,seed=0):
    q=P*f+seed*7.31; i=np.floor(q); t=q-i; t=t*t*(3-2*t); q=(i+t)%32
    return map_coordinates(_G[seed%4],[q[:,0],q[:,1],q[:,2]],order=1,mode='grid-wrap')*2-1
def fbm(P,f,oct=4,seed=0,g=0.5):
    a=1.0;s=0;t=0
    for i in range(oct): s=s+a*snoise(P,f,seed+i); t+=a; a*=g; f*=2.03
    return s/t
def worley(P,f,seed=0):
    """F1 distance on jittered grid"""
    q=P*f; b=np.floor(q).astype(int); best=np.full(len(P),9.0,dtype=F)
    rg=np.random.default_rng(100+seed); J=rg.random((16,16,16,3)).astype(F)
    for dx in(-1,0,1):
        for dy in(-1,0,1):
            for dz in(-1,0,1):
                c=b+np.array([dx,dy,dz]); j=J[c[:,0]%16,c[:,1]%16,c[:,2]%16]
                best=np.minimum(best,length(q-(c+j)))
    return best

def grid_eval(fn,lo,hi,res,chunk=2_000_000):
    lo=np.array(lo,float);hi=np.array(hi,float);n=np.ceil((hi-lo)/res).astype(int)+1
    ax=[lo[i]+np.arange(n[i])*res for i in range(3)]
    out=np.empty(n[0]*n[1]*n[2],dtype=F)
    G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3).astype(F)
    for i in range(0,len(G),chunk): out[i:i+chunk]=fn(G[i:i+chunk])
    return out.reshape(n),lo
def mesh(fn,lo,hi,res,tris):
    from skimage.measure import marching_cubes
    import fast_simplification as fs
    vol,o=grid_eval(fn,lo,hi,res)
    v,f,_,_=marching_cubes(vol,0.0,spacing=(res,)*3); v=v+o
    f=f[:,::-1]
    v=v.astype(F)
    if len(f)>tris: v,f=fs.simplify(v,f.astype(np.int64),target_count=tris,agg=4)
    v=v.astype(F)
    for _ in range(3): v=project(fn,v)
    # orientation
    a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]]; vol=np.einsum('ij,ij->i',a,np.cross(b,c)).sum()
    if vol<0: f=f[:,::-1]
    return v,f.astype(np.uint32)
def grad(fn,P,e=1e-3):
    g=np.empty_like(P)
    for i in range(3):
        d=np.zeros(3,dtype=F); d[i]=e; g[:,i]=fn(P+d)-fn(P-d)
    return g
def normal(fn,P,e=1e-3):
    g=grad(fn,P,e); return g/np.maximum(length(g)[:,None],1e-9)
def project(fn,P,e=1e-3):
    g=grad(fn,P,e)/(2*e); d=fn(P); return P-(d/np.maximum(np.sum(g*g,-1),1e-3))[:,None]*g
def ao(fn,P,N,dists=(0.03,0.07,0.14,0.25),k=1.0):
    """hemisphere-ish AO from several tilted directions"""
    up=np.where(np.abs(N[:,1:2])<0.9,V(0,1,0),V(1,0,0)); T=np.cross(up,N); T/=length(T)[:,None]; B=np.cross(N,T)
    occ=0;tot=0
    dirs=[(0,0,1)]+[(np.cos(a)*0.75,np.sin(a)*0.75,0.66) for a in np.arange(6)*np.pi/3]
    for dx,dy,dz in dirs:
        D=T*dx+B*dy+N*dz
        for h in dists:
            w=1.0/(1+4*h); occ=occ+w*np.clip(1-fn(P+D*h)/(h*dz),0,1); tot+=w
    return np.clip(1-k*occ/tot,0,1)
def smooth_normals(v,f):
    n=np.zeros_like(v); a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]]; fn=np.cross(b-a,c-a)
    for i in range(3): np.add.at(n,f[:,i],fn)
    return n/np.maximum(length(n)[:,None],1e-9)
def unwrap(v,f,res,pad=4):
    import xatlas
    at=xatlas.Atlas(); at.add_mesh(v,f,smooth_normals(v,f).astype(F))
    co=xatlas.ChartOptions(); co.max_iterations=4; co.normal_deviation_weight=1.0; co.max_cost=4.0
    po=xatlas.PackOptions(); po.padding=pad; po.resolution=res; po.bilinear=True; po.rotate_charts=True
    at.generate(co,po); vm,idx,uv=at[0]
    if at.width!=res or at.height!=res:
        # xatlas may overflow: scale to fit
        uv=uv
    return vm,idx,uv,at
def raster(v,idx,uv,res):
    """rasterise UV triangles -> (iy,ix) texel list with interpolated 3D positions, plus coverage"""
    pos=np.zeros((res,res,3),dtype=F); cov=np.zeros((res,res),dtype=bool)
    U=uv*res-0.5
    for t in idx:
        p=U[t]; a,b,c=p; lo=np.floor(p.min(0)-1).astype(int); hi=np.ceil(p.max(0)+1).astype(int)
        lo=np.maximum(lo,0); hi=np.minimum(hi,res-1)
        if (hi<lo).any(): continue
        X,Y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1))
        d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(d)<1e-9: continue
        w0=((b[1]-c[1])*(X-c[0])+(c[0]-b[0])*(Y-c[1]))/d; w1=((c[1]-a[1])*(X-c[0])+(a[0]-c[0])*(Y-c[1]))/d; w2=1-w0-w1
        e=0.6/np.sqrt(abs(d)); m=(w0>=-e)&(w1>=-e)&(w2>=-e)
        m&=~(cov[Y,X]&~((w0>=0)&(w1>=0)&(w2>=0)))
        yy=Y[m];xx=X[m]
        pos[yy,xx]=w0[m][:,None]*v[t[0]]+w1[m][:,None]*v[t[1]]+w2[m][:,None]*v[t[2]]; cov[yy,xx]=True
    return pos,cov
def dilate(img,cov,n=6):
    from scipy.ndimage import distance_transform_edt
    i=distance_transform_edt(~cov,return_distances=False,return_indices=True); return img[i[0],i[1]]
# OKLCH -> linear sRGB
def oklch(L,C,H):
    h=np.radians(H);a=C*np.cos(h);b=C*np.sin(h)
    l=(L+0.3963377774*a+0.2158037573*b)**3;m=(L-0.1055613458*a-0.0638541728*b)**3;s=(L-0.0894841775*a-1.2914855480*b)**3
    return np.clip(np.array([4.0767416621*l-3.3077115913*m+0.2309699292*s,-1.2684380046*l+2.6097574011*m-0.3413193965*s,-0.0041960863*l-0.7034186147*m+1.7076147010*s]),0.0005,1).astype(F)
def to_srgb(x): x=np.clip(x,0,1); return np.where(x<=0.0031308,x*12.92,1.055*x**(1/2.4)-0.055)

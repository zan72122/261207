"""numpy geometry kit: noise, rocks, tubes, boxes. Meshes are dicts v(N,3) f(M,3)."""
import numpy as np
def _h(i,j,k,s):
    n=(i.astype(np.int64)*374761393+j.astype(np.int64)*668265263+k.astype(np.int64)*2147483647+s*1274126177)&0xffffffff
    n=((n^(n>>13))*1274126177)&0xffffffff; n=((n^(n>>16))*2246822519)&0xffffffff
    return n^(n>>15)
_G=np.array([[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1],[1,1,0],[-1,1,0],[0,-1,1],[0,-1,-1]],float)
def noise(p,seed=0):
    p=np.asarray(p,float); i=np.floor(p).astype(np.int64); f=p-i; u=f*f*f*(f*(f*6-15)+10); r=0
    for a in (0,1):
        for b in (0,1):
            for c in (0,1):
                g=_G[_h(i[...,0]+a,i[...,1]+b,i[...,2]+c,seed)&15]; d=f-np.array([a,b,c]); w=(u[...,0] if a else 1-u[...,0])*(u[...,1] if b else 1-u[...,1])*(u[...,2] if c else 1-u[...,2]); r=r+w*(g*d).sum(-1)
    return r
def fbm(p,oct=4,seed=0,gain=.5,lac=2.03):
    a=1;s=0;p=np.asarray(p,float)
    for o in range(oct): s=s+a*noise(p,seed+o*17); p=p*lac+3.7; a*=gain
    return s
def ridged(p,oct=4,seed=0):
    a=.5;s=0;p=np.asarray(p,float)
    for o in range(oct): n=1-np.abs(noise(p,seed+o*13))*2; s=s+a*n*n; p=p*2.07+1.3; a*=.5
    return s
def worley(p,seed=0,k2=False):
    p=np.asarray(p,float); i=np.floor(p).astype(np.int64); f1=np.full(p.shape[:-1],9.);f2=f1.copy()
    for a in (-1,0,1):
        for b in (-1,0,1):
            for c in (-1,0,1):
                h=_h(i[...,0]+a,i[...,1]+b,i[...,2]+c,seed); q=np.stack([(h&1023)/1023,((h>>10)&1023)/1023,((h>>20)&1023)/1023],-1)+i+np.array([a,b,c]); d=np.sqrt(((q-p)**2).sum(-1)); n=d<f1; f2=np.where(n,f1,np.minimum(f2,d)); f1=np.where(n,d,f1)
    return (f1,f2) if k2 else f1
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def M(v,f): return dict(v=np.asarray(v,float),f=np.asarray(f,np.int64))
def merge(ms):
    v=[];f=[];o=0
    for m in ms: v.append(m['v']);f.append(m['f']+o);o+=len(m['v'])
    return M(np.concatenate(v),np.concatenate(f))
_ico={}
def ico(n):
    if n in _ico: return _ico[n]
    if n==0:
        t=(1+5**.5)/2; v=np.array([[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]],float); v/=np.linalg.norm(v[0]); f=np.array([[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]])
    else:
        v,f=ico(n-1); e=np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1); ue,inv=np.unique(e,axis=0,return_inverse=True); inv=inv.reshape(-1); m=v[ue].mean(1); m/=np.linalg.norm(m,axis=1,keepdims=True); o=len(v); k=len(f); a,b,c=inv[:k]+o,inv[k:2*k]+o,inv[2*k:]+o; v=np.concatenate([v,m]); f=np.concatenate([np.stack([f[:,0],a,c],1),np.stack([f[:,1],b,a],1),np.stack([f[:,2],c,b],1),np.stack([a,b,c],1)])
    _ico[n]=(v,f); return v,f
def rotm(ax,ang):
    ax=np.asarray(ax,float); ax/=np.linalg.norm(ax); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+np.sin(ang)*K+(1-np.cos(ang))*K@K
def rot_to(z,x=None):
    """matrix whose columns are frame (x,y,z) with given z"""
    z=np.asarray(z,float);z=z/np.linalg.norm(z); x=np.array([1,0,0.]) if x is None else np.asarray(x,float); 
    if abs(x@z)>.95: x=np.array([0,1,0.])
    x=x-z*(x@z);x/=np.linalg.norm(x); return np.stack([x,np.cross(z,x),z],1)
def rock(c,s,seed=0,sub=4,box=0.0,cuts=9,rough=.10,strata=0.0,rz=None,tilt=.25,smooth=.03,cut=(.62,.9)):
    """c centre, s half extents. box: 0 ellipsoid..1 blocky; cuts: chiselled planes; strata: bedding"""
    r=np.random.default_rng(seed); v,f=ico(sub); v=v.copy(); 
    if box>0: m=np.abs(v).max(1,keepdims=True); v=v*(1-box)+box*v/m*.82
    for k in range(cuts):
        n=r.normal(size=3); 
        if box>0 and k<6: n=np.eye(3)[k%3]*(1 if k<3 else -1)+n*.22
        n/=np.linalg.norm(n); d=r.uniform(*cut); e=v@n-d; e=smooth*np.logaddexp(0,e/smooth); v=v-n*e[:,None]*.96
    q=v*np.array(s)*1.0; L=float(np.mean(s)); sc=1/L; o=r.uniform(0,99,3)
    nr=v/np.linalg.norm(v,axis=1,keepdims=True)
    d=fbm(q*sc*1.3+o,3,seed)*.9+ (ridged(q*sc*2.4+o,4,seed+5)-.55)*.55
    if strata>0:
        z=q[:,2]*sc*4.5+fbm(q*sc*.9+o,2,seed+9)*1.1; fr=z-np.floor(z); layer=np.floor(z); hh=(_h(layer.astype(np.int64),layer.astype(np.int64)*0,layer.astype(np.int64)*0,seed)&255)/255.; d=d+strata*((hh-.5)*1.6-ss(.82,1,fr)*.8)
    v=q+nr*(d*rough*L)[:,None]
    rz=r.uniform(0,6.28) if rz is None else rz; R=rotm([0,0,1],rz)@rotm(r.normal(size=3),r.uniform(-tilt,tilt)); return M(v@R.T+np.array(c),f)
def boxm(c,h,R=None,bev=.12,div=(1,1,1),seed=None,wob=0):
    """bevelled closed box, half extents h, rotation R"""
    h=np.asarray(h,float); b=min(bev*min(h),.03) if bev<1 else bev; n=2; 
    g=[np.unique(np.concatenate([np.linspace(-h[i]+b,h[i]-b,div[i]+1),[-h[i],h[i]]])) for i in range(3)]; vs=[];fs=[];o=0
    for ax in range(3):
        for sg in (-1,1):
            a1,a2=(ax+1)%3,(ax+2)%3; u,w=np.meshgrid(g[a1],g[a2],indexing='ij'); p=np.zeros(u.shape+(3,)); p[...,a1]=u;p[...,a2]=w;p[...,ax]=sg*h[ax]
            nu,nw=u.shape; id=np.arange(nu*nw).reshape(nu,nw)+o; q=np.stack([id[:-1,:-1],id[1:,:-1],id[1:,1:],id[:-1,1:]],-1).reshape(-1,4); q=q if sg>0 else q[:,::-1]; fs.append(np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]])); vs.append(p.reshape(-1,3)); o+=nu*nw
    v=np.concatenate(vs); f=np.concatenate(fs); k=np.round(v*1e5).astype(np.int64); _,i,inv=np.unique(k,axis=0,return_index=True,return_inverse=True); v=v[i]; f=inv.reshape(-1)[f]
    cl=np.clip(v,-h+b,h-b); d=v-cl; l=np.linalg.norm(d,axis=1,keepdims=True); v=cl+d/np.maximum(l,1e-9)*np.minimum(l,b)
    if wob and seed is not None: v=v+np.stack([fbm(v*2.5+seed*3.1+k*7,2,seed+k) for k in range(3)],1)*wob
    if R is not None: v=v@np.asarray(R).T
    return M(v+np.asarray(c),f)
def tube(P,r,n=8,cap=True,up=None,flat=1.0,close=False):
    """swept tube along polyline P with radii r (scalar or array)"""
    P=np.asarray(P,float); k=len(P); r=np.broadcast_to(r,(k,)).astype(float); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-12; u=np.array([0,0,1.]) if up is None else np.asarray(up,float); 
    if abs(u@T[0])>.93: u=np.array([1,0,0.])
    N=np.zeros_like(P); x=u-T[0]*(u@T[0]); x/=np.linalg.norm(x)
    for i in range(k): x=x-T[i]*(x@T[i]); x/=np.linalg.norm(x)+1e-12; N[i]=x
    Bn=np.cross(T,N); a=np.linspace(0,2*np.pi,n,endpoint=False); ring=P[:,None]+(N[:,None]*np.cos(a)[None,:,None]+Bn[:,None]*np.sin(a)[None,:,None]*flat)*r[:,None,None]; v=ring.reshape(-1,3); id=np.arange(k*n).reshape(k,n); a0=id[:-1];a1=id[1:]; b0=np.roll(a0,-1,1);b1=np.roll(a1,-1,1); f=np.concatenate([np.stack([a0,b0,b1],-1).reshape(-1,3),np.stack([a0,b1,a1],-1).reshape(-1,3)])
    if cap:
        v=np.concatenate([v,P[:1],P[-1:]]); c0=k*n;c1=c0+1; i=np.arange(n);j=np.roll(i,-1); f=np.concatenate([f,np.stack([np.full(n,c0),j,i],1),np.stack([np.full(n,c1),id[-1][i],id[-1][j]],1)])
    return M(v,f)
def normals(m):
    v,f=m['v'],m['f']; n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); o=np.zeros_like(v); 
    for i in range(3): np.add.at(o,f[:,i],n)
    return o/(np.linalg.norm(o,axis=1,keepdims=True)+1e-12)
def write_tri(path,ms):
    with open(path,'wb') as g:
        g.write(np.int32(len(ms)).tobytes())
        for m in ms: g.write(np.int32(len(m['f'])).tobytes()); g.write(m['v'][m['f']].astype('<f4').tobytes())
def worley_id(p,seed=0):
    """nearest-cell random value (0..1, three channels) and border distance f2-f1"""
    p=np.asarray(p,float); i=np.floor(p).astype(np.int64); f1=np.full(p.shape[:-1],9.);f2=f1.copy(); H=np.zeros(p.shape[:-1],np.int64)
    for a in (-1,0,1):
        for b in (-1,0,1):
            for c in (-1,0,1):
                h=_h(i[...,0]+a,i[...,1]+b,i[...,2]+c,seed); q=np.stack([(h&1023)/1023,((h>>10)&1023)/1023,((h>>20)&1023)/1023],-1)*.86+.07+i+np.array([a,b,c]); d=np.sqrt(((q-p)**2).sum(-1)); n=d<f1; f2=np.where(n,f1,np.minimum(f2,d)); H=np.where(n,_h(h,h>>7,h>>13,seed+1),H); f1=np.where(n,d,f1)
    return np.stack([(H&1023)/1023,((H>>10)&1023)/1023,((H>>20)&1023)/1023],-1),f2-f1

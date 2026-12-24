"""毛皮：輪の形の管に、先のとがった毛束をうろこのように重ねた面。襟・袖口・裾・靴の口"""
import numpy as np
from common import *
import cloth
from cloth import grid_faces, two, skirt_r, WAIST, HEM
def ring(center,frameR,frameU,r,flow=1,A=.006,cell=(.0125,.0145),h=.00085,seed=1,rows=None,flat=1.):
    """center(t)->点, frameR(t)->外向き, frameU(t)->上向き（t=0..1 で一周）。管の角度 v=0 が内側の上、flow の向きへ毛が流れる"""
    t=np.linspace(0,1,2001)[:-1]; c=center(t); L=np.linalg.norm(np.roll(c,-1,0)-c,axis=1).sum(); nu=int(L/h); rm=float(np.mean(r(t))) if callable(r) else r; nv=int(2*np.pi*rm/h); u=np.arange(nu)/nu; v=np.arange(nv)/nv
    U,Vv=np.meshgrid(u,v,indexing='xy'); rg=np.random.default_rng(seed); ncol=max(6,int(round(L/cell[0]/2))*2); nrow=rows or max(5,int(round(2*np.pi*rm/(cell[1]*.52)))); H=np.zeros(U.shape)
    # 左右対称になるように、u と 1-u の束を同じ値にする
    for j in range(nrow):
        jj=(j+.0)/nrow; off=.5*(j%2); x=U*ncol+off; ci=np.floor(x).astype(int)
        for dc in(-1,0,1):
            k=ci+dc; ku=(k+.5-off)/ncol; sym=np.minimum(np.mod(ku,1),1-np.mod(ku,1)); q=np.round(sym*ncol*2).astype(int); h1=_h(q,j,seed);h2=_h(q,j,seed+7);h3=_h(q,j,seed+13); sg=np.where(np.mod(ku,1)<.5,1,-1)
            a=(x-(k+.5))-sg*(h1-.5)*.35; b=np.mod(Vv-jj-(h2-.5)*.35/nrow,1)*nrow/(2.35+.5*h3)
            a=a-sg*(h3-.5)*1.3*b*b; w=.80*(1-b**1.45)+1e-3; hh=(.18+.82*b**.85)*np.sqrt(np.maximum(0,1-(a/w)**2))*(b<1)*(.72+.42*h1); H=np.maximum(H,hh)
    c=center(u);R=frameR(u);Up=frameU(u); rr=r(u) if callable(r) else np.full(nu,r); an=np.pi*1.0-flow*2*np.pi*Vv; dirv=R[None]*(np.cos(an)*flat)[...,None]+Up[None]*np.sin(an)[...,None]; P=c[None]+dirv*(rr[None]+A*H)[...,None]
    j,i=np.meshgrid(np.arange(nv),np.arange(nu),indexing='ij'); a_=j*nu+i;b_=j*nu+(i+1)%nu;c_=((j+1)%nv)*nu+(i+1)%nu;d_=((j+1)%nv)*nu+i; T=np.r_[np.stack([a_,b_,c_],-1).reshape(-1,3),np.stack([a_,c_,d_],-1).reshape(-1,3)]; V=P.reshape(-1,3)
    if (np.cross(V[T[:,0]]-c.mean(0),V[T[:,1]]-c.mean(0))*(V[T[:,2]]-c.mean(0))).sum()<0: T=T[:,::-1]
    x=np.clip(H.ravel(),0,1.1); lab=mix(np.broadcast_to(to_oklab(oklch(.79,.038,296)),(len(x),3)),np.broadcast_to(to_oklab(oklch(.945,.016,60)),(len(x),3)),smooth(.05,.85,x)); N0=norm(dirv.reshape(-1,3)); return V,T,from_oklab(lab),norm(vnormals(V,T)*.50+N0*.50)                       # 陰影をやわらげて、ふわっと見せる
def _h(a,b,s): x=np.sin(a*127.1+b*311.7+s*74.7)*43758.5453; return x-np.floor(x)
def ell(cx,cy,cz,rx,rz,yf=None):
    """y 軸まわりの楕円の輪。t=0 が正面"""
    def cen(t): a=2*np.pi*t; y=cy+(0 if yf is None else yf(a)); return np.stack([cx+rx*np.sin(a),np.broadcast_to(y,a.shape),cz+rz*np.cos(a)],-1)
    def R(t): a=2*np.pi*t; return norm(np.stack([np.sin(a)/rx,0*a,np.cos(a)/rz],-1))
    def U(t): return np.broadcast_to([0,1.,0],(len(t),3))
    return cen,R,U
def collar():
    yf=lambda a:-.030*(.5+.5*np.cos(a))**1.5+.006*(1-np.cos(2*a))*.5; c,R,U=ell(0,.958,.010,.0720,.0575,yf); return ring(c,R,U,lambda t:.0205+.0025*np.cos(2*np.pi*t),1,.0085,(.0088,.0200),seed=3)
def hem():
    rx,rz=skirt_r(1.0); c,R,U=ell(0,HEM+.004,.026,rx+.001,rz+.001); return ring(c,R,U,.0185,1,.0085,(.0112,.0215),h=.0010,seed=5)
def cuffs():
    def cen(t): a=2*np.pi*t; return np.stack([np.full_like(a,.4235),.925+.0285*np.sin(a),.014+.0285*np.cos(a)],-1)
    R=lambda t:np.stack([0*t,np.sin(2*np.pi*t),np.cos(2*np.pi*t)],-1); U=lambda t:np.broadcast_to([-1.,0,0],(len(t),3)); return two(*ring(cen,R,U,.0118,1,.0062,(.0078,.0150),seed=9))
def bootcuffs():
    c,R,U=ell(.0866,.1665,.0075,.0350,.0365); return two(*ring(c,R,U,.0118,1,.0062,(.0078,.0150),seed=11))
def register(reg):
    import sys; m=sys.modules[__name__]
    reg('collar',m,collar,8000,wc=.25); reg('hem',m,hem,10500,wc=.25); reg('cuffs',m,cuffs,4000,wc=.25); reg('bootcuffs',m,bootcuffs,4000,wc=.25)

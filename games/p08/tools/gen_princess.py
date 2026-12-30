"""Builds assets/princess.bin : the princess (one skinned mesh, one draw).  units: metres, +z = forward, her left = +x
Head and hands are smooth-blended distance fields (cm inside this file, origin at eye level); cloth is lofted; hair is swept locks."""
import numpy as np, math, sys, os, time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from meshpack import save
from geo import ico, norm
from scipy.spatial import Delaunay
from scipy.interpolate import CubicSpline, PchipInterpolator
from skimage.measure import marching_cubes
import fast_simplification as fs
rng=np.random.default_rng(11); T0=time.time(); pi=math.pi
A=np.array
def sat(x): return np.clip(x,0,1)
def ss(a,b,x): t=sat((np.asarray(x,float)-a)/(b-a)); return t*t*(3-2*t)
def smin(a,b,k): h=np.maximum(k-np.abs(a-b),0)/k; return np.minimum(a,b)-h*h*k*.25
def smax(a,b,k): return -smin(-a,-b,k)
def gs(x,s): return np.exp(-(x/s)**2)
# ------------------------------------------------------------------ skeleton
BN='hips spine chest neck head armL foreL handL armR foreR handR legL shinL footL legR shinR footR'.split()
PAR=[None,'hips','spine','chest','neck','chest','armL','foreL','chest','armR','foreR','hips','legL','shinL','hips','legR','shinR']
AD=A([math.sin(math.radians(35)),-math.cos(math.radians(35)),0]); SH=A([.098,.982,-.006]); EL=SH+.172*AD; WR=EL+.152*AD
mir=A([-1,1,1])
POS=dict(hips=(0,.70,0),spine=(0,.80,0),chest=(0,.90,0),neck=(0,1.03,-.010),head=(0,1.078,-.006),armL=SH,foreL=EL,handL=WR,armR=SH*mir,foreR=EL*mir,handR=WR*mir,
  legL=(.055,.66,0),shinL=(.055,.36,.006),footL=(.055,.065,-.006),legR=(-.055,.66,0),shinR=(-.055,.36,.006),footR=(-.055,.065,-.006))
BI={b:i for i,b in enumerate(BN)}
def W1(b,n): w=np.zeros((n,17)); w[:,BI[b]]=1; return w
def Wmix(n,**k):
    w=np.zeros((n,17))
    for b,v in k.items(): w[:,BI[b]]+=v
    return w
# ------------------------------------------------------------------ palette (linear)
SKIN=A([.80,.515,.385]); HAIR=A([.50,.235,.078]); SATIN=A([.70,.745,.84]); LACE=A([.80,.83,.88]); VELV=A([.020,.042,.150]); LINING=A([.085,.165,.40]); GOLD=A([.86,.57,.20]); SILV=A([.78,.83,.90]); STONE=A([.62,.80,1.0])
CORAL=A([.80,.20,.13]); PEARL=A([.86,.82,.78]); LEAF=A([.10,.24,.10])
# ------------------------------------------------------------------ collector
parts=[]
def add(P,N,F,col,mat,W,uv=None,sway=0,ph=0,orn=0,blink=None,smile=None,ao=1,name='',tan=None):
    P=np.asarray(P,float); n=len(P); N=norm(np.asarray(N,float)); F=np.asarray(F,int).reshape(-1,3)
    g=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); F=F[np.linalg.norm(g,axis=1)>1e-11]; g=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
    s=(g*(N[F[:,0]]+N[F[:,1]]+N[F[:,2]])).sum(1)<0; F[s]=F[s][:,::-1]
    B=lambda a,k: np.zeros((n,k)) if a is None else np.broadcast_to(np.asarray(a,float),(n,k)).copy()
    f=lambda a: np.broadcast_to(np.asarray(a,float).reshape(-1) if np.ndim(a) else float(a),(n,)).copy()
    if isinstance(W,str): W=W1(W,n)
    parts.append(dict(P=P,N=N,F=F,C=B(col,3),M=f(mat),UV=B(uv,2),S=f(sway),H=f(ph),O=f(orn),W=W,B=B(blink,3),Sm=B(smile,3),T=B(tan,3),ao=ao,name=name)); return len(parts)-1
def vnorm(P,F,n=None):
    g=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); N=np.zeros((len(P),3))
    for k in range(3): np.add.at(N,F[:,k],g)
    return norm(N)
def loft(G,closed=False,ctr=None,out=None,lap=None):
    """G (r,c,3) -> P,N,F,uv(metres). closed repeats column 0. ctr (r,3) or (3,) = inside point, out = global outward vector"""
    r,c=G.shape[:2]; idx=np.arange(r*c).reshape(r,c)
    if closed: G=np.concatenate([G,G[:,:1]],1); idx=np.concatenate([idx,idx[:,:1]],1); c+=1
    a=np.arange(r*c).reshape(r,c); q=lambda m:np.concatenate([np.stack([m[:-1,:-1],m[:-1,1:],m[1:,:-1]],-1).reshape(-1,3),np.stack([m[:-1,1:],m[1:,1:],m[1:,:-1]],-1).reshape(-1,3)])
    P=G.reshape(-1,3); F=q(a); Fm=q(idx); P0=np.zeros((idx.max()+1,3)); P0[idx.ravel()]=P; N=vnorm(P0,Fm)[idx.ravel()]
    ref=np.broadcast_to(out,P.shape) if ctr is None else P-(np.repeat(np.asarray(ctr,float),c,0) if np.ndim(ctr)==2 else ctr)
    if (N*ref).sum()<0: N=-N
    du=np.linalg.norm(np.diff(G,axis=1),axis=2).mean(0); dv=np.linalg.norm(np.diff(G,axis=0),axis=2).mean(1)
    u,v=np.meshgrid(np.r_[0,np.cumsum(du)],np.r_[0,np.cumsum(dv)]); return P,N,F,np.stack([u.ravel(),v.ravel()],1)
def spline(pts,n,ts=None):
    pts=np.asarray(pts,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1)**.6)]; d/=d[-1]
    t=np.linspace(0,1,n) if ts is None else ts; return CubicSpline(d,pts,bc_type='natural')(t) if len(pts)>2 else pts[0]+(pts[1]-pts[0])*t[:,None]
def ftan(C,k): return np.repeat(norm(np.gradient(np.asarray(C,float),axis=0)),k,0)
def frames(C,ref):
    t=norm(np.gradient(C,axis=0)); n=np.broadcast_to(np.asarray(ref,float),C.shape); n=norm(n-t*(n*t).sum(1,keepdims=True)); return t,n,np.cross(t,n)
def tube(C,r,k=4,ref=(0,1,.01),flat=1.,closed=False,ph=0.):
    C=np.asarray(C,float); n=len(C); r=np.broadcast_to(r,(n,)); 
    if closed: t=norm(np.roll(C,-1,0)-np.roll(C,1,0))
    else: t=norm(np.gradient(C,axis=0))
    nn=np.broadcast_to(np.asarray(ref,float),C.shape); nn=norm(nn-t*(nn*t).sum(1,keepdims=True)); b=np.cross(t,nn); th=np.arange(k)/k*2*pi+ph
    G=C[:,None]+r[:,None,None]*(np.cos(th)[None,:,None]*nn[:,None]+flat*np.sin(th)[None,:,None]*b[:,None])
    if closed: G=np.concatenate([G,G[:1]]); C=np.concatenate([C,C[:1]])
    P,N,F,uv=loft(G,True,C)
    if closed:   # weld shading across the ring seam
        w=k+1; m=norm(N[:w]+N[-w:]); N[:w]=m; N[-w:]=m
    return P,N,F,uv
OCT=(A([(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)],float),A([(0,2,4),(2,1,4),(1,3,4),(3,0,4),(2,0,5),(1,2,5),(3,1,5),(0,3,5)]))
def ball(c,r,sub=1,sc=(1,1,1)):
    v,f=ico(sub) if sub>=0 else OCT; sc=A(sc,float); return A(c,float)+v*r*sc,norm(v/sc),f
# ================================================================== HEAD (cm, origin = eye level y=1.18)
O=A([0,1.180,0]); cm=lambda p: O+np.asarray(p,float)*.01
def ell(p,c,r): q=(p-A(c,float)); r=A(r,float); k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/r**2,axis=-1); return k0*(k0-1)/np.maximum(k1,1e-6)
def cap(p,a,b,ra,rb=None):
    a=A(a,float);b=A(b,float);rb=ra if rb is None else rb; h=sat(((p-a)@(b-a))/((b-a)@(b-a))); return np.linalg.norm(p-a-h[...,None]*(b-a),axis=-1)-(ra+(rb-ra)*h)
EC=A([3.55,-.05,3.0]); ER=6.25; EX=4.45                # eyeball centre / radius, x of the opening's middle
LT=.20                                                 # lid thickness
EA=2.62
def e_base(t): return -.28+(t+1)*.5*.46
def e_up(t): t=np.clip(t,-1,1); return e_base(t)+1.92*np.maximum(1-np.abs(t-.04*(1-t*t))**2.35,0)**.72
def e_lo(t): t=np.clip(t,-1,1); return e_base(t)-1.42*np.maximum(1-np.abs(t)**2.2,0)**.80
MW=1.85; MY=-6.75
def m_line(x): t=np.clip(x/MW,-1.2,1.2); return MY+.36*t*t-.06*np.cos(t*pi)*gs(t,.4)
def m_up(t): a=np.abs(t); return .50*np.maximum(1-a**2.2,0)**.75*(1+.22*gs(a-.24,.17)-.16*gs(a,.11))
def m_lo(t): return .74*np.maximum(1-np.abs(t)**2.4,0)**.8
def bumps(p):
    x,y,z=p[...,0],p[...,1],p[...,2]; ax=np.abs(x); fr=ss(3,6,z); h=0*x
    t=x/MW; ln=m_line(x); hu=np.maximum(m_up(t),.02); hl=np.maximum(m_lo(t),.02); inn=ss(1.06,.80,np.abs(t))
    u=(y-ln)/hu; h+=inn*.17*np.where(u>0,np.sin(pi*np.clip(u,0,1.25)/1.25)**.8,0); u=(ln-y)/hl; h+=inn*.27*np.where(u>0,np.sin(pi*np.clip(u,0,1.3)/1.3)**.8,0)
    h-=.17*gs(y-ln,.13)*ss(1.12,.85,np.abs(t)); h-=.13*gs(ax-MW-.12,.32)*gs(y-MY-.38,.34)      # mouth line, corners
    h-=.10*gs(x,.33)*gs(y+5.35,.55); h-=.22*gs(x,1.6)*gs(y+8.25,.5)                             # philtrum, chin fold
    e=ax-EX; te=e/EA; d=y-e_up(te); h-=.10*gs(d-.62,.16)*ss(1.15,.8,np.abs(te)); h-=.05*gs(y-e_lo(te)+.55,.3)*ss(1.1,.6,np.abs(te))   # lid crease
    return h*fr
def f_head(p,ears=False,bump=True):
    q=p.copy(); q[...,0]=np.abs(q[...,0]); 
    d=ell(q,(0,4.6,-1.6),(10.35,11.9,12.0)); d=smin(d,ell(q,(0,1.4,1.4),(9.7,8.6,8.5)),3.)      # cranium, face front
    d=smin(d,ell(q,(0,-3.2,1.6),(8.35,7.0,8.0)),3.5)                                            # jaw mass
    d=smin(d,np.linalg.norm(q-A([0,-8.35,6.0]),axis=-1)-2.55,4.2)                                 # chin
    d=smin(d,np.linalg.norm(q-A([4.75,-3.9,5.25]),axis=-1)-3.75,3.2)                                # cheek
    d=smin(d,ell(q,(0,-6.3,6.6),(3.3,2.5,2.75)),2.4)                                            # muzzle
    d=smin(d,np.linalg.norm(q-EC,axis=-1)-(ER+LT),1.1)                                          # lids over the eyeball
    d=smin(d,cap(q,(0,2.6,8.3),(0,-2.9,9.75),.85,.92),1.9); d=smin(d,np.linalg.norm(q-A([0,-3.25,10.05]),axis=-1)-1.02,.9)   # nose bridge, tip
    d=smin(d,np.linalg.norm(q-A([.86,-3.62,9.45]),axis=-1)-.62,.7); d=smax(d,-(np.linalg.norm(q-A([.50,-4.34,10.05]),axis=-1)-.26),.35)
    d=smin(d,cap(p,(0,-9,-2.2),(0,-24,-1.6),3.15,3.45),2.2)                                       # neck
    if ears: d=smin(d,f_ear(q),.5)
    return d-(bumps(p) if bump else 0)
def f_ear(q):
    # auricle: tilted flat shell with a raised rim, a bowl and a lobe
    c=A([9.75,-1.3,-1.6]); a=math.radians(24); R=A([[math.cos(a),0,-math.sin(a)],[0,1,0],[math.sin(a),0,math.cos(a)]]).T; l=(q-c)@R; b=math.radians(-12); y=l[...,1]*math.cos(b)-l[...,2]*math.sin(b); z=l[...,1]*math.sin(b)+l[...,2]*math.cos(b); x=l[...,0]
    rz=1.55+.22*y; rr=np.sqrt((y/2.75)**2+(z/np.maximum(rz,.5))**2); body=smax((rr-1)*1.5,np.abs(x-.35)-.32,.4)
    rim=np.sqrt(((rr-.88)*1.7)**2+(x-.62)**2)-.27; rim=np.where(y>-1.9,rim,rim+.2); bowl=np.sqrt(((y+.25)/1.35)**2+(z/.85)**2+((x-.95)/.62)**2)-1
    d=smin(body,rim,.3); d=smax(d,-bowl*.62,.3); return smin(d,np.sqrt((y+.4)**2+(z-1.15)**2+(x-.45)**2)-.42,.35)
def grad(f,p,e=.02):
    g=np.stack([f(p+A(v)*e)-f(p-A(v)*e) for v in np.eye(3)],-1); return norm(g)
def cast(f,o,d,t0=0.,n=70,k=.75):
    o=np.broadcast_to(o,d.shape); t=np.full(len(d),float(t0))
    for _ in range(n): t-=k*np.clip(f(o+t[:,None]*d),-3,3)
    return o+t[:,None]*d
def front(xy,z0=16):  # surface point seen from the front at (x,y)
    xy=np.asarray(xy,float); o=np.column_stack([xy,np.full(len(xy),z0)]); t=np.zeros(len(xy))
    for _ in range(90): t+=.7*np.clip(f_head(o-np.column_stack([0*t,0*t,t])),-2,2)
    return o-np.column_stack([0*t,0*t,t])
OC=A([0,-1.,0]); chart=lambda S: np.column_stack([np.arctan2(S[:,0],S[:,2]-OC[2])*10,np.arcsin((S[:,1]-OC[1])/np.linalg.norm(S-OC,axis=1))*10.5])
def blink_xy(x,y,sg):
    """where a face point (front view) goes when the lid is shut"""
    e=sg*x-EX; t=e/EA; yu=e_up(t); yl=e_lo(t); yc=yl+.05; yb=yu+1.75; on=np.abs(t)<.999
    up=on&(y>=(yu+yl)/2)&(y<yb); return np.where(up,yc+(y-yu)*(yb-yc)/(yb-yu),np.where(on&(y<(yu+yl)/2)&(y>yl-.6),y+.05*ss(yl-.6,yl,y),y))
def smile_d(S):
    ax=np.abs(S[:,0]); s=np.sign(S[:,0]); y=S[:,1]; f=ss(3,6,S[:,2]); d=np.zeros_like(S)
    g=gs(ax-MW-.1,1.15)*gs(y-MY-.3,1.15); d[:,0]+=s*.42*g; d[:,1]+=.62*g; d[:,2]-=.18*g
    c=gs(ax-4.7,2.3)*gs(y+3.7,1.7); d[:,1]+=.34*c; d[:,2]+=.30*c; d[:,0]+=s*.08*c
    e=(ax-EX)/EA; low=ss(1.1,.7,np.abs(e))*ss(-2.9,-1.4,y)*(y<e_base(np.clip(e,-1,1))-.02); d[:,1]+=.34*low*sat(e_base(np.clip(e,-1,1))-y)**.5
    return d*f[:,None]
def build_head():
    loops=[]; tE=np.cos(np.linspace(0,pi,14)); up=np.column_stack([tE*EA,e_up(tE)]); lo=np.column_stack([tE[::-1]*EA,e_lo(tE[::-1])])[1:-1]; ring=np.concatenate([up,lo])
    nx=np.roll(ring,-1,0)-np.roll(ring,1,0); nn=norm(np.column_stack([nx[:,1],-nx[:,0]])); nn*=np.sign((nn*(ring-A([0,.2]))).sum(1))[:,None]
    pts=[]; tag=[]
    R0={}
    for sg in(1,-1):
        for k,off in enumerate((0,.32,.75,1.45)):
            q=ring+nn*off*(1 if k<2 else .95); 
            if k==3: q=q[::2]
            if k==2: q=q[::1]
            Q=np.column_stack([sg*(q[:,0]+EX),q[:,1]]); 
            if k==0: R0[sg]=(sum(len(a) for a in pts),len(Q))
            pts.append(Q); tag+=[('e',k)]*len(Q)
    tm=np.sin(np.linspace(-1,1,15)*pi/2); xm=tm*MW; lm=m_line(xm); lipR=[lm+m_up(tm),lm+.5*m_up(tm),lm,lm-.5*m_lo(tm),lm-m_lo(tm)]
    M0=sum(len(a) for a in pts); lp=np.concatenate([np.column_stack([xm,lipR[0]]),np.column_stack([xm,lipR[4]])[1:-1][::-1]]); pts.append(lp); tag+=[('m',0)]*len(lp); nM=len(lp)
    mp=[]
    for t,x,l in list(zip(tm,xm,lm))[1:-1]: mp+=[(x*1.05,l+m_up(t)+.36),(x*1.05,l-m_lo(t)-.42)]
    mp+=[(s*(MW+q),MY+.32+d) for s in(1,-1) for q,d in((.32,0.),(.18,.33),(.20,-.36))]; pts.append(A(mp)); tag+=[('m',1)]*len(mp)
    ns=[(sx*x,y) for x,y in((.45,-2.6),(.62,-3.3),(.95,-3.05),(.50,-4.05),(1.0,-4.12),(1.42,-3.7),(1.35,-3.1),(.6,-1.7),(1.35,-2.4),(1.9,-4.2),(.45,-4.6),(1.2,-4.8)) for sx in(1,-1)]+[(0,y) for y in(-.4,-1.4,-2.4,-3.0,-3.5,-3.95,-4.35,-4.8,-5.3)]; pts.append(A(ns)); tag+=[('n',0)]*len(ns)
    F2=np.concatenate(pts); S=front(F2); 
    # background grid on the sphere of directions
    th=np.radians(np.r_[np.arange(-118,-60,9.7),np.arange(-60,61,6.),np.arange(69.7,119,9.7)]); ph=np.radians(np.r_[np.arange(-72,-48,6),np.arange(-48,20,6.2),np.arange(24,62,9)])
    a,b=np.meshgrid(th,ph); a=a+ (np.arange(len(ph))%2)[:,None]*0; d=np.stack([np.sin(a)*np.cos(b),np.sin(b),np.cos(a)*np.cos(b)],-1).reshape(-1,3); 
    a2,b2=np.meshgrid(np.radians(np.r_[np.arange(-180,-120,14),np.arange(124,181,14)]),np.radians(np.r_[np.arange(-72,2,12)])); d=np.concatenate([d,np.stack([np.sin(a2)*np.cos(b2),np.sin(b2),np.cos(a2)*np.cos(b2)],-1).reshape(-1,3)]); G=cast(f_head,OC,d,t0=4.)
    keep=np.ones(len(G),bool); fr=G[:,2]>4
    for q in F2: keep&=~(fr&(np.hypot(G[:,0]-q[0],G[:,1]-q[1])<.62))
    for sg in(1,-1):
        e=(sg*G[:,0]-EX)/(EA+1.5); keep&=~(fr&(e**2+((G[:,1]-.1)/3.2)**2<1))
    keep&=~(fr&(np.abs(G[:,0])<MW)&(np.abs(G[:,1]-MY)<1.1)); S=np.concatenate([S,G[keep]])
    # triangulate in the chart, cut the eye openings
    ch=chart(S); tr=Delaunay(ch).simplices; c=S[tr].mean(1); e1=np.ptp(ch[tr],axis=1).max(1); ok=np.ones(len(tr),bool)
    for sg in(1,-1):
        i0,n=R0[sg]; isr=((tr>=i0)&(tr<i0+n)).all(1); t=(sg*c[:,0]-EX)/EA; ok&=~(isr&(np.abs(t)<1)&(c[:,1]<e_up(t)+.02)&(c[:,1]>e_lo(t)-.02))
    ism=((tr>=M0)&(tr<M0+nM)).all(1); tr=tr[ok&~ism]     # lips are a regular grid that shares the outline vertices
    base=len(S); mid=np.concatenate([np.column_stack([xm,q])[1:-1] for q in lipR[1:4]]); S=np.concatenate([S,front(mid)]); c_=np.arange(15); row0=M0+c_; row4=np.r_[M0,M0+nM-np.arange(1,14),M0+14]; mk=lambda i: np.r_[M0,base+i*13+np.arange(13),M0+14]
    R_=np.stack([row0,mk(0),mk(1),mk(2),row4]); lt_=[]
    for i in range(4):
        for j in range(14): a,b,c2,d2=R_[i,j],R_[i,j+1],R_[i+1,j],R_[i+1,j+1]; lt_+=[q for q in((a,b,c2),(b,d2,c2)) if len(set(q))==3]
    nskin=len(tr); tr=np.concatenate([tr,A(lt_)]); N=grad(f_head,S); sgn=np.where(S[:,0]>=0,1.,-1.)
    blk=np.column_stack([S[:,0],blink_xy(S[:,0],S[:,1],sgn)]); mv=(np.abs(blk[:,1]-S[:,1])>1e-6)&(S[:,2]>4); B=np.zeros_like(S); B[mv]=front(blk[mv])-S[mv]
    x,y,z=S.T; ax=np.abs(x); col=np.tile(SKIN,(len(S),1))
    def tint(w,c): nonlocal col; w=np.asarray(w)[:,None]; col=col*(1-w)+A(c)*w
    tint(.62*gs(ax-5.7,2.3)*gs(y+3.55,1.75)*(z>2),(.80,.34,.28)); tint(.30*gs(ax,1.3)*gs(y+3.4,1.0)*(z>8),(.84,.40,.32)); tint(.22*gs(x,1.8)*gs(y+10.2,1.2)*(z>4),(.82,.42,.33))
    te=(ax-EX)/EA; tint(.42*sat(1-np.abs(y-e_up(te)-.25)/.75)*(np.abs(te)<1.08)*(z>4),(.42,.20,.17)); tint(.25*gs(y-e_lo(te)+.15,.4)*(np.abs(te)<1)*(z>4),(.62,.33,.27))
    tint(.5*gs(ax-.5,.3)*gs(y+4.3,.25)*(z>8),(.36,.13,.10))
    ln=m_line(x); t=x/MW; lip=(z>6)&(np.abs(t)<=1.001)&(y<=ln+m_up(t)+.02)&(y>=ln-m_lo(t)-.02); tint(lip*.80,(.70,.215,.20)); tint(lip*gs(y-ln,.09)*.85,(.26,.055,.055)); tint(.35*gs(ax-MW-.1,.25)*gs(y-MY-.38,.25)*(z>5),(.45,.17,.14))
    lt=np.arange(len(tr))>=nskin; W=W1('head',len(S)); nk=ss(-9.5,-12.5,y)*ss(6.5,4.0,z); W=W*(1-nk[:,None])+W1('neck',len(S))*nk[:,None]
    sm=smile_d(S); uv=S[:,:2]*.01
    for m,sel in((0,~lt),(9,lt)):
        u,i=np.unique(tr[sel],return_inverse=True); add(cm(S[u]),N[u],i.reshape(-1,3),col[u],m,W[u],uv[u],blink=B[u]*.01,smile=sm[u]*.01,name='face%d'%m)
    # lid rims: from the opening's edge back under the eyeball surface
    for sg in(1,-1):
        i0,n=R0[sg]; E=np.arange(i0,i0+n); a=S[E]; ce=EC*A([sg,1,1]); inn=np.column_stack([(a[:,0]-sg*EX)*.965+sg*EX,(a[:,1]-.2)*.955+.2]); 
        def back(xy): zz=ce[2]+np.sqrt(np.maximum((ER-.35)**2-(xy[:,0]-ce[0])**2-(xy[:,1]-ce[1])**2,.1)); return np.column_stack([xy,zz])
        b=back(inn); G=np.stack([a,b]); P,Nn,F,uvv=loft(G,True,out=(0,0,1)); m=norm(A([0,.2,8])*1.-0*P); Nn=norm(.35*(A([sg*EX,.2,9])-P)*A([1,1,0])+A([0,0,1.]))
        k=np.r_[np.arange(n),0]; bl=np.concatenate([B[E][k],B[E][k]]); s2=np.concatenate([sm[E][k],sm[E][k]]); upm=(a[k,1]>e_base((sg*a[k,0]-EX)/EA)); c1=np.where(upm[:,None],A([.10,.045,.035]),A([.60,.33,.28])); add(cm(P),Nn,F,np.concatenate([c1,c1*.8]),0,'head',uvv,blink=bl*.01,smile=s2*.01,ao=0,name='rim')
    # eyeballs: polar patch of the sphere, uv radius 1 = half width of the opening
    for sg in(1,-1):
        ce=EC*A([sg,1,1]); rr=np.r_[0,1.2,2.1,2.7,3.05]; th=np.arange(18)/18*2*pi; G=np.stack([np.column_stack([sg*EX+r*np.cos(th),.1+r*.80*np.sin(th),0*th]) for r in rr])
        G[...,2]=ce[2]+np.sqrt(ER**2-(G[...,0]-ce[0])**2-(G[...,1]-ce[1])**2); P,_,F,_=loft(G,True,out=(0,0,1)); add(cm(P),norm(P-ce),F,(.055,.17,.42),4,'head',np.column_stack([(P[:,0]-sg*EX)/EA,(P[:,1]-.1)/EA]),blink=np.column_stack([0*P[:,0],0*P[:,0],-.0042*ss(-1.0,.5,P[:,1])]),ao=0,name='eye')
    # upper lashes: a tapered solid band on the lid edge plus three flicks at the outer corner
    def edge(sg,t,shut):
        x=sg*(t*EA+EX); y=e_up(t); y=np.where(shut,blink_xy(x,y,sg),y) if np.ndim(shut) else (blink_xy(x,y,sg) if shut else y); return front(np.column_stack([x,y]))
    for sg in(1,-1):
        t=np.linspace(-.93,1.0,14); g=(t+.93)/1.93; L=.10+.38*ss(0,.75,g)+.22*ss(.7,1,g); L*=ss(-.05,.12,g); Gs=[]
        for shut in(0,1):
            e=edge(sg,t,shut); upv=A([0,-.55,.75]) if shut else A([0,.62,.80]); o=norm(np.column_stack([sg*(.15+1.0*np.maximum(t,0)**2-.4*np.maximum(-t,0)**2),np.full_like(t,upv[1]),np.full_like(t,upv[2])])); e=e+A([0,0,.03]); th=.17*ss(0,.2,g)+.05
            Gs.append(np.stack([e+A([0,-.06 if not shut else .06,-.10]),e+o*L[:,None]*.55+A([0,-.03,.02]),e+o*L[:,None],e+o*L[:,None]*.45+A([0,1 if not shut else 1,0])*th[:,None],e+A([0,1,0])*th[:,None]+A([0,0,-.10])]).transpose(1,0,2))
        P,N,F,uv=loft(Gs[0],True,Gs[0].mean(1)); P2,_,_,_=loft(Gs[1],True,Gs[1].mean(1)); add(cm(P),N,F,(.050,.024,.018),1,'head',uv,blink=(P2-P)*.01,ao=0,name='lash')
        for tt,ln_,an in((.78,1.30,40),(.97,1.45,20)):
            r=[]
            for shut in(0,1):
                e=edge(sg,A([tt]),shut)[0]; a_=math.radians(an if not shut else an-62); d=A([sg*math.cos(a_),math.sin(a_),.35]); bend=A([0,.16,0]) ; C=np.stack([e+d*ln_*q+bend*q*q*ln_ for q in(0.05,.5,1.)]); r.append(tube(C,A([.24,.13,.008]),4,ref=(0,1,.2),flat=.55))
            add(cm(r[0][0]),r[0][1],r[0][2],(.050,.024,.018),1,'head',r[0][3],blink=(r[1][0]-r[0][0])*.01,ao=0,name='lash')
        # brows: overlapping tapered tufts
        for q0,q1,w in((0,.62,.25),(.16,.82,.27),(.38,1,.22)):
            u=np.linspace(q0,q1,6); bx=EX-2.35+u*5.0; by=3.62+.72*np.sin(u*2.35)-.30*u+(q0-.2)*.12; C=front(np.column_stack([sg*bx,by])); NN=grad(f_head,C); pr=np.sin(np.linspace(.22,1,6)*pi)**.6; P,N,F,uv=tube(C+NN*.05,w*pr+.015,4,ref=NN,flat=1.); 
            k=np.repeat(np.arange(6),5); P=P-NN[k]*((P-(C+NN*.05)[k])*NN[k]).sum(1,keepdims=True)*.45; add(cm(P),N,F,HAIR*A([.42,.36,.34]),1,'head',uv,smile=(0,.0016,.0002),ao=0,name='brow')
    # neck
    ys=np.r_[-9.8,-10.8,-11.8,-13,-15,-17.5]; th=np.arange(18)/18*2*pi; G=[]
    for yy in ys: d=np.column_stack([np.sin(th),0*th,np.cos(th)]); G.append(cast(lambda p:f_head(p,bump=False),A([0,yy,-2.0]),d,t0=1.))
    P,N,F,uv=loft(np.stack(G),True,ctr=(0,-13,-2)); N=grad(f_head,P); y=P[:,1]; k=ss(-9.5,-12.5,y)*ss(6.5,4,P[:,2]); k2=ss(-13,-17,y); add(cm(P),N,F,SKIN*A([.94,.91,.90]),0,Wmix(len(P),head=1-k,neck=k*(1-k2),chest=k*k2),uv,name='neck')
    # ears by marching cubes on the same field
    for sg in(1,-1):
        g=[np.arange(8.4,12.4,.13),np.arange(-5.2,2.6,.13),np.arange(-4.6,1.6,.13)]; X=np.stack(np.meshgrid(*g,indexing='ij'),-1); f=f_head(X.reshape(-1,3),True).reshape(X.shape[:3]); v,F,_,_=marching_cubes(f,0); v=v*.13+A([8.4,-5.2,-4.6])
        v2,F2_=fs.simplify(v.astype(np.float32),F.astype(np.int32),target_count=180); v2=v2.astype(float); N=grad(lambda p:f_head(p,True),v2)
        ear=f_ear(v2); c=SKIN*(1-(.40*ss(.45,-.05,ear)*ss(10.0,10.9,v2[:,0]))[:,None]*A([.12,.5,.5])); add(cm(v2*A([sg,1,1])),N*A([sg,1,1]),F2_,c,0,'head',v2[:,1:]*.01,name='ear')
build_head()
print('head',sum(len(p['F']) for p in parts),round(time.time()-T0,1))
# ================================================================== HAIR (cm, same origin)
HC=A([0,4.6,-1.7]); HR=A([11.35,12.45,12.9])
def hs(th,ph,off=0.):   # point on the hair shell; th azimuth (0 = front, + = her left), ph elevation, degrees
    a=np.radians(np.asarray(th,float));b=np.radians(np.asarray(ph,float)); d=np.stack([np.sin(a)*np.cos(b),np.sin(b),np.cos(a)*np.cos(b)],-1); t=1/np.linalg.norm(d/HR,axis=-1); p=HC+d*t[...,None]; return p+norm((p-HC)/HR**2)*np.asarray(off)[...,None]
hn=lambda p: norm((p-HC)/HR**2)
def hw_hang(P,y0=-7.,y1=-24.):    # head -> neck -> chest -> hips down the length (cm)
    y=P[:,1]; a=ss(y0,y1,y); b=ss(-24,-44,y); c=ss(-40,-58,y); return Wmix(len(P),head=(1-a),chest=a*(1-b),spine=b*(1-c)*a,hips=c*b*a)
def clear(C,m):
    C=C.copy()
    for _ in range(6):
        for f,sc,mg in((f_head,1.,m),(lambda p:torso(cm(p))*100,1.,m+.5)): d=f(C); g=grad(f,C); C+=g*np.maximum(mg-d,0)[:,None]*np.r_[0,0,0,.5,np.ones(len(C)-4)][:,None]
    
    for _ in range(2): C[1:-1]=(C[:-2]+2*C[1:-1]+C[2:])/4
    return C
WH=norm(np.stack([0,math.sin(math.radians(76)),-math.cos(math.radians(76))]))   # whorl: every strand on the head starts here
def whorl(a,e,k,off): t=A([math.sin(math.radians(a))*math.cos(math.radians(e)),math.sin(math.radians(e)),math.cos(math.radians(a))*math.cos(math.radians(e))]); d=norm(WH*(1-k)+t*k); return HC+d/np.linalg.norm(d/HR)+hn(HC+d/np.linalg.norm(d/HR)[None])[0]*off
nl=[0]
def lock(ctl,w,th,seg=9,ref=None,open_=False,col=1.,root=.6,tipw=.0,sway=(0,0),hang=False,twist=0.,peak=.38,ln=.62,W=None,mat=1,base=HAIR,orn=0):
    """swept lens-section strand: widest at `peak`, tapering to a point; two ridges give the grain a highlight can follow"""
    u=np.linspace(0,1,seg+1); u=u**.92; C=clear(spline(ctl,0,u),th*.9+.25) if hang and ref is None else spline(ctl,0,u); nr=hn(C) if ref is None else (ref(C) if callable(ref) else np.broadcast_to(A(ref,float),C.shape)); t,n,b=frames(C,nr)
    if twist: a=twist*u[:,None]; n,b=n*np.cos(a)+b*np.sin(a),b*np.cos(a)-n*np.sin(a)
    pr=np.where(u<peak,root+(1-root)*np.sin(u/peak*pi/2),tipw+(1-tipw)*np.cos((np.maximum(u,peak)-peak)/(1-peak)*pi/2)**ln); pr=np.maximum(pr,.02); w_=w*.5*pr; t_=th*np.maximum(pr,.03)**.8
    sec=[(-1,-.05),(-.38,.74),(.42,.95),(1,-.05)] if open_ else [(-1,0),(-.40,.80),(.45,.95),(1,0),(0,-.75)]
    G=np.stack([C+b*(x*w_)[:,None]+n*(y*t_)[:,None] for x,y in sec],1); P,N,F,uv=loft(G,not open_,None if open_ else C,out=None if not open_ else np.repeat(n,len(sec),0)); k=len(P)//(seg+1); uu=np.repeat(u,k)
    j=nl[0]; nl[0]+=1; tone=(1+.16*math.sin(j*2.4)+rng.uniform(-.06,.06))*col; warm=1+.07*math.sin(j*1.7); c=np.outer((.80+.38*ss(0,1,uu)),base*A([1,warm,warm**2]))*tone
    rg=np.tile(A([.82,.98,1.06,.84] if open_ else [.82,.98,1.06,.84,.68,.82]),seg+1); c=c*rg[:,None]
    sw=(sway[0]+(sway[1]-sway[0])*uu**1.4); W=(hw_hang(P) if hang else W1('head',len(P))) if W is None else W(P)
    return add(cm(P),N,F,c,mat,W,np.column_stack([uv[:,0]*.01,uv[:,1]*.01]),sway=sw,ph=(j*1.3)%6.28,orn=orn,name='hair',tan=np.repeat(t,k,0))
def build_hair():
    # inner shell so that no scalp shows, with a combed relief toward the nape
    th=np.linspace(-180,180,29)[:-1]; rows=[88,74,58,42,26,10,-6,-22,-38,-52]; G=[]
    for ph in rows:
        lim=np.where(np.abs(th)<112,np.interp(np.abs(th),[0,30,60,80,95,112],[37,34,22,8,-2,-52]),-52); p_=np.maximum(ph,lim); G.append(hs(th,p_,-.45+.12*np.sin(np.radians(th)*22)))
    P,N,F,uv=loft(np.stack(G),True,ctr=HC); tn=np.cross(np.cross(N,A([0,1.,.001])),N); add(cm(P),N,F,HAIR*.74,1,'head',uv*.01,name='cap',tan=-tn)
    # crown of the head -> back and sides, combed into the root of the braid
    root=A([0,-10.4,-8.3])
    for i,a in enumerate(np.r_[np.linspace(70,180,8),-np.linspace(70,166,7)]):
        s=1 if a>=0 else -1; q=abs(a); k=(180-q)/110; lo=-44 
        pts=[whorl(a,52,.06,.35),whorl(a,52,.55,.62+.1*(i%2)),hs(a,40,.85+.12*(i%2)),hs(a+s*5*k,14,.95+.12*(i%2)),hs(a+s*20*k,-12,.95),hs(a+s*(50*k),lo+12*k,.55),root+A([s*(.4+2.0*k),1.6*k+.5,-.2+1.2*k])]
        lock(pts,5.2-.3*k,.85,seg=10,open_=True,root=.30,tipw=.40,peak=.42,col=1.0-.05*(i%3))
    for a in(152,-150,118,-116,90,-90,176,-131,134):          # narrower strands on top break up the broad ones
        s=1 if a>=0 else -1; k=(180-abs(a))/110; pts=[whorl(a,50,.35,.8),whorl(a,50,.92,1.2),hs(a+s*3*k,26,1.42),hs(a+s*16*k,-6,1.36),hs(a+s*40*k,-32,1.0),root+A([s*(.3+1.7*k),1.7*k,-.7+1.0*k])]; lock(pts,2.1,.7,seg=10,open_=True,root=.25,tipw=.4,peak=.5,col=1.14)
    # front: parted a little to her left; sweeps to both sides and leaves the brows free
    pt=8
    F_=[([(pt-3,80),(-2,60),(-14,40),(-31,20),(-50,3)],4.6,1.0),([(pt-6,82),(-14,62),(-30,43),(-47,22),(-66,-3)],4.8,.94),([(pt-9,84),(-30,64),(-50,44),(-64,22),(-77,-7)],5.0,1.03),([(pt-12,85),(-52,64),(-70,42),(-82,16),(-92,-13)],5.2,.95),
     ([(pt+3,80),(19,61),(31,42),(45,22),(60,3)],4.4,.97),([(pt+6,82),(30,63),(46,44),(59,22),(73,-3)],4.8,1.05),([(pt+9,84),(46,64),(64,43),(75,20),(84,-8)],5.0,.94),([(pt+12,85),(64,64),(80,42),(89,16),(97,-13)],5.2,1.0)]
    for i,(q,w,c) in enumerate(F_):
        pts=[whorl(q[1][0],q[1][1],.05,.30),whorl(q[1][0],q[1][1],.55,.70)]+[hs(a,e,.75+.60*math.sin(pi*min((j+.4)/3,1))+.10*(i%2)+(.25 if j==4 else 0)) for j,(a,e) in enumerate(q) if j]; lock(pts,w,1.0,seg=10,col=c*1.06,root=.32,peak=.42,ln=.7,sway=(0,.10))
    for q,w,c in(([(pt-1,79),(2,60),(-3,42),(-9,27),(-19,13)],2.7,1.1),([(pt+3,79),(15,60),(20,43),(25,28),(34,14)],2.5,1.0),([(pt,78),(9,60),(8,42),(4,28),(-3,17)],2.3,1.22),([(pt,78),(10,60),(10,42),(9,28),(8,14)],1.9,1.05),([(pt+1,78),(11,60),(13,44),(16,31),(20,20)],1.7,1.12),([(pt-7,80),(-22,60),(-38,42),(-54,24),(-68,6)],1.8,1.22),([(pt+8,80),(38,60),(54,42),(66,24),(77,6)],1.8,1.2),([(pt-10,82),(-44,62),(-61,42),(-73,20),(-84,-6)],1.6,1.18),([(pt+11,82),(56,62),(72,42),(82,20),(90,-6)],1.6,1.2)):
        lock([whorl(q[1][0],q[1][1],.40,.75)]+[hs(a,e,1.35+.65*math.sin(pi*min((j+.4)/3,1))) for j,(a,e) in enumerate(q) if j],w,.7,seg=9,col=c,root=.35,peak=.45,sway=(0,.12))
    # side locks: soft S-curves that frame the face and end on the collar bones; shorter wisps on top
    for s in(1,-1):
        for k,(az,w,L,x0,z0,am,c) in enumerate(((76,3.3,-21.0,9.0,3.4,1.2,1.02),(88,3.1,-17.5,9.8,1.2,1.0,.93),(68,1.8,-13.5,9.2,4.6,.8,1.2),(82,1.7,-23.0,9.6,2.4,-1.0,1.18),(100,3.0,-14.5,9.4,-1.6,.7,1.0))):
            pts=[hs(s*(az-8),56,.25),hs(s*(az-3),36,.95),hs(s*az,18,1.3),hs(s*(az+1),1,1.5)]; y0=float(pts[-1][1])
            for f,ax_,zz in((.30,.55,.55),(.55,-.55,.95),(.78,.50,.75),(1.,-.75,1.2)): pts.append(A([s*(x0+am*ax_-1.2*f),y0+(L-y0)*f,z0+zz*am*1.1-.8*f*(k==0)]))
            lock(pts,w,1.15,seg=12,col=c,root=.2,peak=.50,ln=.55,hang=True,sway=(0,.55),twist=s*.7)
# ================================================================== CLOTH (metres)
def Wlow(P):
    x,y=P[:,0],P[:,1]; L=.80*ss(.70,.16,y); l=ss(-.105,.105,x); up=ss(.74,.84,y); k=.50*ss(.42,.10,y); return Wmix(len(P),legL=L*l*(1-k),shinL=L*l*k,legR=L*(1-l)*(1-k),shinR=L*(1-l)*k,hips=(1-L)*(1-up),spine=up)
SKY=[.800,.788,.765,.72,.66,.58,.48,.37,.26,.16,.085,.032]; SKR=PchipInterpolator(SKY[::-1],[.083,.086,.103,.137,.168,.194,.217,.238,.257,.273,.285,.293][::-1])
NF=16
def fold(th): return np.sin(NF*(th+.055*np.sin(3*th+1)+.035*np.sin(5*th)))
def skirt(th,y,off=0.):
    th,y=np.broadcast_arrays(np.asarray(th,float),np.asarray(y,float)); r=SKR(np.clip(y,.032,.80)); k=ss(.80,.10,y); f=fold(th+.05*np.sin(y*7+2*th)*k); am=.0055+.0205*k; am=am*(1+.32*np.sin(2*th+.7)*k)
    bask=.030*gs((th+pi)%(2*pi)-pi,.42)*ss(.60,.80,y); s=np.sign(f)*np.abs(f)**.80; r=r+am*s+off; z=1+(.045*-np.cos(th))*ss(.7,.1,y)-.06*(np.cos(th)>0)*np.cos(th)*ss(.8,.6,y); t2=th+.055*k*np.cos(NF*(th+.055*np.sin(3*th+1)+.035*np.sin(5*th)))*.35
    return np.stack([r*np.sin(t2),y-bask+0*th,r*z*np.cos(t2)*.96],-1)
def torso(p):
    d=smin(ell(p,(0,.905,.002),(.092,.115,.071)),ell(p,(0,.80,0),(.074,.10,.062)),.05); q=p.copy(); q[...,0]=np.abs(q[...,0]); d=smin(d,cap(q,(0,.988,-.008),(.092,.972,-.006),.036,.036),.045); d=smin(d,ell(q,(.035,.925,.040),(.045,.040,.034)),.03)
    return smin(d,cap(p,(0,.98,-.012),(0,1.06,-.016),.036,.0335),.035)
def tors(th,s,off=0.):   # s 0 waist .. 1 collar
    th,s=np.broadcast_arrays(np.asarray(th,float),np.asarray(s,float)); e=np.radians(np.interp(s,[0,.45,.7,.85,1],[0,0,22,46,66])); oy=np.interp(s,[0,.45,.7,1],[.792,.895,.93,.955]); d=np.stack([np.sin(th)*np.cos(e),np.sin(e),np.cos(th)*np.cos(e)],-1).reshape(-1,3); o=np.stack([0*oy,oy,-.004+0*oy],-1).reshape(-1,3)
    g=lambda p:torso(p); t=np.zeros(len(d)); 
    for _ in range(60): t-=.8*g(o+t[:,None]*d)
    p=o+t[:,None]*d; n=grad(g,p,.0004); return (p+n*np.asarray(off if np.ndim(off)==0 else np.asarray(off).reshape(-1,1))).reshape(*th.shape,3),n.reshape(*th.shape,3)
def Wtor(P):
    ax,y=np.abs(P[:,0]),P[:,1]; c=ss(.80,.90,y); a=.45*ss(.070,.118,ax)*ss(.90,.96,y); nk=ss(1.005,1.045,y)*ss(.075,.05,ax)*.7; w=Wmix(len(P),spine=(1-c),chest=c*(1-a)*(1-nk),neck=c*nk); w[:,BI['armL']]+=c*a*(P[:,0]>0); w[:,BI['armR']]+=c*a*(P[:,0]<0); return w
def strip(path,nor,w,h,k_prof=((-1,0),(-.7,1),(.7,1),(1,0)),closed=False):  # raised ribbon along a path lying on a surface
    C=np.asarray(path,float); n=norm(np.asarray(nor,float)); t=norm(np.roll(C,-1,0)-np.roll(C,1,0)) if closed else norm(np.gradient(C,axis=0)); b=norm(np.cross(t,n)); w=np.broadcast_to(w,(len(C),))
    G=np.stack([C+b*(x*w*.5)[:,None]+n*(y*h) for x,y in k_prof],1); m=np.repeat(n,len(k_prof),0)
    if closed: G=np.concatenate([G,G[:1]]); m=np.concatenate([m,m[:len(k_prof)]])
    P,N,F,uv=loft(G,False,out=m)
    if closed: k=len(k_prof); q=norm(N[:k]+N[-k:]); N[:k]=q; N[-k:]=q
    return P,N,F,uv
def build_dress():
    # ---- skirt: 17 deep folds, 6 columns each
    nc=NF*6; th=np.arange(nc)/nc*2*pi; ys=A([.800,.780,.735,.68,.60,.50,.39,.28,.18,.10,.032]); G=[skirt(th,y) for y in ys]
    inn=skirt(th,.060,-.009); G+=[inn]; G=np.stack(G); P,N,F,uv=loft(G,True,np.stack([np.zeros(len(G)),np.r_[ys,.06],0*np.zeros(len(G))],1)); w=nc+1
    # outward shading for the outer rows is right already; the turned hem faces inward
    N0=loft(G[:len(ys)],True,np.stack([0*ys,ys,0*ys],1))[1]; N[:len(N0)]=N0; k=len(N0); Ni=N0[-w:]; N[k:k+w]=-Ni
    f=np.tile(np.r_[fold(th),fold(th[:1])],len(G)); dp=ss(.80,.45,P[:,1]); c=SATIN*(1-.20*(sat(-f)*dp)[:,None]*A([1,.85,.6])); y=P[:,1]; sw=.75*ss(.74,.05,y); add(P,N,F,c,8,Wlow(P),uv,sway=sw,ph=np.arctan2(P[:,0],P[:,2]),name='skirt')
    def onskirt(th,y,off): a=skirt(th,y,off); e=.01; du=skirt(th+e,y,off)-skirt(th-e,y,off); dv=skirt(th,y+.004,off)-skirt(th,y-.004,off); n=norm(np.cross(du,dv)); n*=np.sign((n*np.stack([np.sin(th),0*th,np.cos(th)],-1)).sum(-1))[...,None]; return a,n
    swf=lambda P:.75*ss(.74,.05,P[:,1])
    # hem embroidery: two gold ribbons, a wave between them and pearl drops
    for y,wd in((.050,.0085),(.112,.0052)):
        a,n=onskirt(th,np.full(nc,y),.0006); P,N,F,uv=strip(a,n,wd,.0016,((-1,1),(1,1)),True); add(P,N,F,GOLD,3,Wlow(P),uv,sway=swf(P),ph=np.arctan2(P[:,0],P[:,2]),name='hem')
    m=NF; t2=np.arange(m*9)/(m*9)*2*pi; q=t2*m; yy=.081+.0170*np.sin(q); a,n=onskirt(t2+.040*np.sin(2*q),yy,.0012); P,N,F,uv=strip(a,n,.0048*(1+.45*np.cos(2*q)),.0016,((-1,1),(1,1)),True); add(P,N,F,GOLD*A([1,1.02,1.1]),3,Wlow(P),uv,sway=swf(P),ph=np.arctan2(P[:,0],P[:,2]),name='hem')
    q=(np.arange(m)+.75)/m*2*pi; a,n=onskirt(q,np.full(m,.0890),.002)
    for p,nn in zip(a,n): P,N,F=ball(p,.0050,-1); add(P,N,F,PEARL,3,Wlow(P),sway=swf(P),ph=math.atan2(p[0],p[2]),name='hem')
    rt=np.linspace(-pi,pi,1441)[:-1]; fr=fold(rt); pk=rt[(fr>np.roll(fr,1))&(fr>=np.roll(fr,-1))]; pk=pk[np.abs(pk)<1.75]
    for i,t_ in enumerate(pk):
        for j,(y,r) in enumerate(((.165,.0125),(.212,.0160),(.264,.0125),(.312,.0095)) if i%2 else ((.150,.0110),(.190,.0135),(.232,.0100))):
            t3=np.linspace(-.12,.12,25)+t_; Q=skirt(t3,y+0*t3); k=np.argmax(np.hypot(Q[:,0],Q[:,2])); a,n=onskirt(A([t3[k]]),A([y]),.0012); a,n=a[0],n[0]; up_=norm(skirt(t3[k],y+.01)-skirt(t3[k],y-.01)); sd=np.cross(up_,n); V_=A([a+n*.0014,a+up_*r*1.5,a+sd*r*.42-n*.0005,a-up_*r*.8,a-sd*r*.42-n*.0005]); add(V_,np.stack([n,norm(n+up_*.5),norm(n+sd*.6),norm(n-up_*.5),norm(n-sd*.6)]),[(0,1,2),(0,2,3),(0,3,4),(0,4,1)],SILV,3,Wlow(V_),sway=swf(V_),ph=np.arctan2(V_[:,0],V_[:,2]),name='spray')
    # petticoat lace below the hem
    G=np.stack([skirt(th,.045,-.007),skirt(th,.0165,-.002+.0035*np.cos(np.arange(nc)*pi))-A([0,.004,0])*(np.arange(nc)%2)[:,None]]); P,N,F,uv=loft(G,True,(0,.05,0)); add(P,N,F,LACE,2,Wlow(P),uv,sway=swf(P),ph=np.arctan2(P[:,0],P[:,2]),name='lace')
    # ---- bodice
    tb=np.arange(36)/36*2*pi; sb=np.r_[0,.12,.26,.40,.52,.63,.73,.82,.90,.97]; T,Sg=np.meshgrid(tb,sb); a,n=tors(T,Sg,.0025); a[0,:,1]=skirt(tb,.794)[:,1]
    P,N,F,uv=loft(a,True,np.stack([0*sb,np.interp(sb,[0,1],[.79,.98]),0*sb],1)); add(P,N,F,SATIN*A([.96,.97,1.0]),8,Wtor(P),uv,name='bodice')
    # waist piping, front panel with silver lacing, seams
    q=np.arange(40)/40*2*pi; a=skirt(q,.796,.0035); P,N,F,uv=tube(a,.0052,3,closed=True); add(P,N,F,SILV,3,Wtor(P)*.0+W1('spine',len(P)),uv,name='trim')
    for s in(1,-1):
        u=np.linspace(0,.80,9); a,n=tors(s*np.interp(u,[0,.4,.8],[.20,.50,.42]),u,.0032); a[0,1]-=.012; P,N,F,uv=strip(a,n,.0062,.0022,((-1,0),(-.5,1),(.5,1),(1,0))); add(P,N,F,SILV,3,Wtor(P),uv,name='trim')
        a,n=tors(np.full(9,s*1.32),np.linspace(0,.62,9),.003); P,N,F,uv=strip(a,n,.003,.0014,((-1,0),(0,1),(1,0))); add(P,N,F,SATIN*.8,8,Wtor(P),uv,name='trim')
    for i,v in enumerate((.10,.24,.38,.51,.63)):   # small crescent-shaped festoons with a pearl
        w0=np.interp(v,[0,.4,.8],[.20,.50,.42])*.86; t=np.linspace(-1,1,7); a,n=tors(t*w0,v-.045*(1-t*t),.0030); P,N,F,uv=strip(a,n,.0040*(1.05-.7*np.abs(t)**2),.0020,((-1,0),(0,1),(1,0))); add(P,N,F,SILV,3,Wtor(P),uv,name='trim'); a,n=tors(A([0.]),A([v-.045]),.0045); P,N,F=ball(a[0],.0045,-1); add(P,N,F,PEARL,8,Wtor(P),name='trim')
    # ---- lace collar: standing band and a soft ruffle
    q=np.arange(32)/32*2*pi; rf=np.sin(q*8); C=A([0,1.024,-.0125]); cr=lambda r,y,am: np.stack([C[0]+(r+am*rf)*np.sin(q),y+.10*0+am*.9*np.sin(q*8+1.2)-.004*np.cos(q),C[2]+(r+am*rf)*np.cos(q)],-1)
    P,N,F,uv=loft(np.stack([cr(.0405,1.014,0),cr(.0395,1.036,.0004),cr(.0455,1.044,.0014),cr(.0535,1.041,.0032),cr(.0440,1.0375,.0010)]),True,C+A([0,.01,0])); 
    w=Wmix(len(P),chest=.5+0*P[:,0],neck=.5+0*P[:,0]); add(P,N,F,LACE,2,w,uv,name='collar'); a=cr(.0395,1.028,0); P,N,F,uv=tube(a,.0024,3,closed=True); add(P,N,F,SILV,3,Wmix(len(P),chest=.5+0*P[:,0],neck=.5+0*P[:,0]),uv,name='collar')
build_hair(); build_dress()
def armW(P,s):   # weights of a point near her left arm (mirrored by the caller)
    d=(P-SH)@AD; e=ss(.172-.035,.172+.035,d); a=ss(-.030,.030,d); return Wmix(len(P),**{'chest':1-a,'arm'+s:a*(1-e),'fore'+s:a*e})
def build_arms():
    f0=A([0,0,1.]); side=np.cross(AD,f0); Ltot=.172+.152; ang=np.arange(18)/18*2*pi
    S=A([-.045,-.02,.012,.045,.085,.125,.165,.20,.235,.262,.284,.298,.306]); R=PchipInterpolator([-.045,-.02,.012,.045,.085,.125,.165,.20,.235,.262,.284,.298,.306],[.012,.033,.0415,.0465,.0460,.0390,.0345,.0350,.0395,.0465,.0495,.0430,.029]); am=np.interp(S,[-.02,.03,.12,.17,.24,.284,.306],[.05,.17,.09,.06,.14,.22,.14])
    for s,sg in(('L',A([1,1,1.])),('R',mir*1.)):
        G=[];Cc=[]
        for i,d in enumerate(S):
            bow=A([0,0,-.006*math.sin(pi*sat(d/Ltot))]); c=(SH+AD*d if d>0 else SH+A([d*1.1,.002-.12*abs(d),0]))+bow-A([0,.006*gs(d-.26,.05),0]); r=R(d)*(1+am[i]*np.sin(ang*7+d*9+.7*np.sin(ang))+.07*np.sin(ang+d*70)*gs(d-.17,.05)); G.append(c+r[:,None]*(np.cos(ang)[:,None]*f0*.96+np.sin(ang)[:,None]*side)); Cc.append(c)
        P,N,F,uv=loft(np.stack(G),True,A(Cc)); add(P*sg,N*sg,F,SATIN*A([.98,.99,1.]),8,armW(P,s),uv,name='sleeve')
        # cuff: silver band, then a flared lace frill
        def ring(d,r,a2=0,n=18): q=np.arange(n)/n*2*pi; rr=r*(1+a2*np.sin(q*6.67*.9)*0+a2*np.sin(q*5)); return SH+AD*(d+0*a2)+rr[:,None]*(np.cos(q)[:,None]*f0+np.sin(q)[:,None]*side)
        c=SH+AD*.31; P,N,F,uv=loft(np.stack([ring(.299,.0285),ring(.301,.0320),ring(.313,.0315),ring(.316,.0280)]),True,c); add(P*sg,N*sg,F,SILV,3,armW(P,s),uv,name='cuff')
        P,N,F,uv=loft(np.stack([ring(.312,.0245),ring(.322,.0285,.04),ring(.337,.0405,.17),ring(.3345,.0380,.17),ring(.320,.0245,.03),ring(.324,.0110)]),True,SH+AD*.31); w=armW(P,s); w[:,BI['hand'+s]]+=.35; add(P*sg,N*sg,F,LACE,2,w,uv,sway=0,name='cuff')
    # ---- hands: distance field in a local frame  x = along the arm, y = palm side (toward the body), z = thumb side (forward);  cm
    pn=-side if (-side)[0]<0 else side; Rm=np.stack([AD,pn,f0]); 
    def hand(grip):
        def fing(b,ln,rs,cu,sp,q):
            p0=A(b,float); a=0.; d=1e9
            for l,r0,r1,c in zip(ln,rs[:-1],rs[1:],cu): a+=math.radians(c); p1=p0+l*A([math.cos(a)*math.cos(sp),math.sin(a),math.sin(sp)*math.cos(a)]); d=smin(d,cap(q,p0,p1,r0,r1),.10); p0=p1
            return d
        def f(q):
            d=smin(cap(q,(-2.6,0,0),(.5,0,.05),1.45,1.30),cap(q,(1.2,-.05,-1.0),(3.7,-.12,-1.15),.98,.80),1.1); d=smin(d,cap(q,(1.2,0,.75),(3.9,-.10,1.15),1.05,.82),1.0); d=smin(d,cap(q,(1.3,.35,-.9),(2.8,.30,-1.1),.80,.6),.7); d=smin(d,cap(q,(3.2,.02,-1.1),(3.5,.02,1.1),.78),.8)
            for i,(z,L,r) in enumerate(((-1.62,3.1,.44),(-.60,3.8,.49),(.46,4.05,.50),(1.48,3.7,.49))):
                cu=(62+4*i*0,78,58) if grip else (10+3*(3-i),16+3*(3-i),12+2*(3-i)); sp=0.02*(i-1.5) if grip else .10*(i-1.6); xb=4.05-.28*abs(i-2)-.15*(i==0); d=smin(d,fing((xb,-.08,z),(L*.42,L*.33,L*.25),(r*1.08,r*.98,r*.90,r*.78),cu,sp,q),.34)
            if grip: th=[(1.1,.45,1.35),(2.35,1.45,2.0),(3.55,2.45,1.55),(4.3,2.9,.75)]
            else: th=[(1.0,.35,1.35),(2.3,.95,2.45),(3.5,1.25,3.05),(4.45,1.25,3.3)]
            t=1e9
            for a,b,r0,r1 in zip(th[:-1],th[1:],(.72,.58,.52),(.58,.52,.40)): t=smin(t,cap(q,a,b,r0,r1),.25)
            return smin(d,t,.55)
        g=[np.arange(-3.2,9.2,.14),np.arange(-2.2,4.4,.14),np.arange(-2.9,4.2,.14)]; X=np.stack(np.meshgrid(*g,indexing='ij'),-1); v,F,_,_=marching_cubes(f(X.reshape(-1,3)).reshape(X.shape[:3]),0); v=v*.14+A([q[0] for q in g]); v,F=fs.simplify(v.astype(np.float32),F.astype(np.int32),target_count=700); v=v.astype(float); keep=~(v[F][:,:,0].max(1)<-1.6); F=F[keep]; return v,grad(f,v,.03),F
    global GRIP,PALM
    for s,sg,grip in(('L',A([1,1,1.]),False),('R',mir*1.,True)):
        v,N,F=hand(grip); P=WR+(v*.0100)@Rm; N=N@Rm; x=v[:,0]; tip=ss(5.6,7.4,x) if not grip else ss(3.2,4.4,v[:,1]); c=SKIN*(1-.10*tip[:,None]*A([0,1,1])); w=ss(-1.6,.3,x); add(P*sg,N*sg,F,c,0,Wmix(len(P),**{'hand'+s:w,'fore'+s:1-w}),v[:,[2,0]]*.01,name='hand')
    GRIP=(WR+A([5.05,1.45,-.1])*.01@Rm)*mir; PALM=WR+A([3.6,1.2,.2])*.01@Rm
build_arms()
print('cloth',sum(len(p['F']) for p in parts))
def build_mantle():
    nu,nv=46,15; a=np.linspace(-1,1,nu+1); b=np.linspace(0,1,nv+1)**1.0
    KH=A([0,.03,.065,.11,.17,.25,.34,.43,1.]); H=np.r_[0,.03,.065,.11,.17,.25,.34,.43,.53,.63,.73,.82,.90,.96,1.]; nv=len(H)-1
    KE=A([[.050,1.012,.037],[.073,1.023,.022],[.092,1.0205,-.004],[.109,.999,-.043],[.123,.952,-.070],[.130,.880,-.084],[.142,.800,-.090],[.172,.710,-.076],[.300,.165,-.030]]); KB=A([[1.040,-.060],[1.030,-.074],[1.010,-.090],[.970,-.102],[.915,-.109],[.850,-.114],[.780,-.124],[.700,-.170],[.120,-.345]])
    fE=PchipInterpolator(KH,KE); fB=PchipInterpolator(KH,KB)
    def surf(a,h,off=0.):
        a,h=np.broadcast_arrays(np.asarray(a,float),np.asarray(h,float)); f=a*pi/2; E=fE(h); Bk=fB(h); k=ss(.30,.52,h)
        sx=np.sign(f)*np.abs(np.sin(f))**(.72+.28*k); cz=np.abs(np.cos(f))**(.85+.15*k); x=E[...,0]*sx; y=E[...,1]+(Bk[...,0]-E[...,1])*cz; z=E[...,2]+(Bk[...,1]-E[...,2])*cz
        r=np.hypot(x,z); az=np.arctan2(x,-z); mn=SKR(np.clip(y,.032,.80))*(1+.045*np.cos(az))+.050; g=1+(np.maximum(mn/np.maximum(r,1e-4),1)-1)*ss(.28,.44,h); x=x*g; z=z*g; r=np.hypot(x,z)
        w=np.sin(az*15.5+.9*np.sin(az*2.3)+.5+.5*np.sin(h*5)); w=w*(1+.35*np.sin(az*5+1.)); fd=(np.sign(w)*np.abs(w)**.85*.5+.45)*(.040*ss(.12,1,h)**.75+.004*ss(.05,.2,h)); q=(r+fd+off)/np.maximum(r,1e-4); return np.stack([x*q,y,z*q],-1)
    global MZ; hh=np.linspace(.02,.8,60); bk=np.stack([surf(np.full(60,q),hh) for q in(-.12,-.06,0,.06,.12)]); yy=np.linspace(.4,1.03,80); zz=np.min([np.interp(yy,k[::-1,1],k[::-1,2]) for k in bk],0); MZ=lambda y: float(np.interp(y,yy,zz))
    Aa,Hh=np.meshgrid(a,H); G=surf(Aa,Hh); ctr=np.stack([0*H,1.0-.9*H,0*H+.02],1); P,N,F,uv=loft(G,False,out=(0,.35,-1)); Ng=N.reshape(G.shape)
    def Wm(P):
        w=Wlow(P); c=ss(.80,.92,P[:,1]); ax=np.abs(P[:,0]); ar=.22*ss(.075,.13,ax)*ss(.85,.95,P[:,1]); w=w*(1-c[:,None])+Wmix(len(P),chest=c*(1-ar),armL=c*ar*(P[:,0]>0),armR=c*ar*(P[:,0]<0)); return w
    swm=lambda P:.80*ss(.95,.10,P[:,1])
    f=np.sin(np.radians(85)*Aa*8.6); c=VELV*(1+.0*f.ravel())[:,None]; phs=lambda P:np.arctan2(P[:,0],P[:,2]); add(P,N,F,VELV,6,Wm(P),uv,sway=swm(P),ph=phs(P),name='mantle')
    sel=np.r_[0,1,2,3,4,5,7,9,11,13,nv]; G2=(G-Ng*.0045)[sel]; P2,N2,F2,uv2=loft(G2,False,out=(0,-.35,1)); add(P2,N2,F2,LINING,8,Wm(P2),uv2,sway=swm(P2),ph=phs(P2),name='mantle')
    # edge: closes the thickness, carries silver thread; a second thin line runs inside it
    def border(inset,wd,h_,prof,col,mat,step=1):
        ia=np.linspace(-1,1,nu//step*2//2+1); e=inset; path=[(-1+e*1.0,h) for h in H[::-1]]; pa=np.r_[np.full(len(H),-1+e),a[1:-1]*(1-e),np.full(len(H),1-e)]; ph=np.r_[H[::-1]*(1-e*.9),np.full(nu-1,0.),H*(1-e*.9)]; return pa,ph
    e=0.; pa=np.r_[a,np.full(nv,1.)]; 
    loop=[(q,1.) for q in a]+[(1.,h) for h in H[::-1][1:]]+[(q,0.) for q in a[::-4][1:]]+[(-1.,h) for h in H[1:-1]]; la,lh=A(loop).T; C=surf(la,lh)
    from scipy.interpolate import RegularGridInterpolator as RG
    nI=RG((H,a),Ng); n=norm(nI(np.column_stack([lh,la]))); C=C-n*.00225; P,N,F,uv=tube(C,.0042,3,ref=n,closed=True); 
    add(P,N,F,SILV,3,Wm(P),uv,sway=swm(P),ph=phs(P),name='edge')
    L2=[(-.945,h) for h in H[2:-1]]+[(-.945,.955)]+[(q*.945,.955) for q in a[1:-1]]+[(.945,.955)]+[(.945,h) for h in H[2:-1][::-1]]; la,lh=A(L2).T; n=norm(nI(np.column_stack([lh,la]))); C=surf(la,lh)+n*.0006; P,N,F,uv=strip(C,n,.0075,.0016,((-1,1),(1,1))); add(P,N,F,SILV*.92,3,Wm(P),uv,sway=swm(P),ph=phs(P),name='edge')
    # embroidered small stars / drops scattered over the back
    k=0
    for h,num in((.30,3),(.45,4),(.60,5),(.74,6),(.87,7)):
        for j in range(num):
            q=((j+.5)/num*2-1)*.80; p=surf(A([q]),A([h]))[0]; n=norm(nI([[h,q]]))[0]; p=p+n*.0010; tx=norm(np.cross((0,1,0),n)); ty=np.cross(n,tx); r=.0115 if (j+k)%2 else .0080; an=np.arange(8)/8*2*pi+pi/2; rr=np.where(np.arange(8)%2==0,r,r*.30); V_=np.concatenate([[p+n*.0022],p+(rr*np.cos(an))[:,None]*tx+(rr*np.sin(an))[:,None]*ty]); Fs=[(0,1+i,1+(i+1)%8) for i in range(8)]; add(V_,np.tile(n,(9,1)),Fs,SILV,3,Wm(V_),sway=swm(V_),ph=phs(V_),name='stars')
        k+=1
    # clasp: chain across the collar bones and a moonstone oval
    global CLASP; c0,c1=surf(A([-1.,1.]),A([.006,.006])); mid=tors(A([0.]),A([.84]),.010)[0][0]; CLASP=mid
    for e0 in(c0,c1):
        P,N,F=ball(e0+A([0,0,.004]),.0088,0,(1,1,.6)); add(P,N,F,SILV,3,Wm(P),name='clasp'); C=spline([e0+A([0,0,.006]),(e0+mid)/2+A([0,-.004,.007]),mid+A([0,.002,0])],8); P,N,F,uv=tube(C,.0021+.0008*(np.arange(8)%2),3); add(P,N,F,SILV,3,'chest',uv,name='clasp')
    P,N,F=ball(mid,.0098,1,(1,1.25,.55)); add(P,N,F,STONE,8,'chest',name='clasp'); q=np.arange(14)/14*2*pi; P,N,F,uv=tube(mid+np.column_stack([.0112*np.cos(q),.0140*np.sin(q),0*q]),.0024,3,ref=(0,0,1),closed=True); add(P,N,F,SILV,3,'chest',uv,name='clasp')
build_mantle()
def build_braid():
    zb=lambda ycm: MZ(1.18+ycm*.01)*100-2.5
    # loose braid
    n=27; u=np.linspace(0,1,n); BC=spline([(0,-9.4,-7.6),(0,-12.4,-10.2),*[(0.,y_,zb(y_)) for y_ in(-17.,-24.,-31.,-38.,-45.,-51.)]],n); t,nn,bb=frames(BC,(0,0,-1)); R=np.interp(u,[0,.10,.4,.85,1],[1.75,2.3,2.15,1.55,1.0]); wv=u*n*.62
    for k in range(3):
        p=wv+k*2*pi/3; C=BC+bb*(R*1.12*np.sin(p))[:,None]+nn*(R*.52*np.sin(2*p))[:,None]; tt=norm(np.gradient(C,axis=0)); r=R*.80; ref=nn
        G=[]; ne=norm(ref-tt*(ref*tt).sum(1,keepdims=True)); be=np.cross(tt,ne)
        for x,y in((-1.05,0),(-.42,.76),(.45,.84),(1.05,0),(0,-.8)): G.append(C+be*(x*r)[:,None]+ne*(y*r*.80)[:,None])
        P,N,F,uv=loft(np.stack(G,1),True,C); uu=np.repeat(u,6); rg=np.tile(A([.70,1.0,1.08,.72,.6,.70]),n); add(cm(P),N,F,np.outer(rg,HAIR*(1.0+.10*(k-1))),1,hw_hang(P),uv*.01,sway=.04+.62*uu**1.3,ph=.0,name='braid',tan=ftan(C,6))
    # tie: silver-blue ribbon with two loops and tails, then the tuft
    E=BC[-1]; sw=.66; WT=lambda P:hw_hang(P)
    P,N,F,uv=loft(np.stack([np.stack([E+A([r*1.35*math.cos(a),y,r*1.05*math.sin(a)]) for a in np.arange(10)/10*2*pi]) for y,r in((1.3,.95),(.9,1.18),(0,1.25),(-.9,1.18),(-1.2,.9))]),True,E); add(cm(P),N,F,LINING*1.6,8,hw_hang(P),uv*.01,sway=sw,name='tie')
    for s in(1,-1):
        c=spline([E+A([0,.2,-1.2]),E+A([s*2.4,1.9,-2.2]),E+A([s*4.4,1.2,-2.0]),E+A([s*3.4,-.7,-1.9]),E+A([0,0,-1.3])],9); P,N,F,uv=tube(c,np.r_[.35,.8,1.05,1.1,1.1,1.05,.9,.6,.3],4,ref=(0,0,1),flat=1.); 
        t_,n_,b_=frames(c,(0,0,1)); G=np.stack([c+n_*(w*np.r_[.4,.9,1.1,1.2,1.2,1.1,.9,.7,.4])[:,None]+b_*q for w,q in((-1,.0),(1,.0),(1,.14),(-1,.14))],1); P,N,F,uv=loft(G,True,c); add(cm(P),N,F,LINING*1.8,8,hw_hang(P),uv*.01,sway=sw,name='tie')
        c=spline([E+A([0,0,-1.3]),E+A([s*1.3,-2.6,-2.1]),E+A([s*1.6,-5.4,-2.0]),E+A([s*2.8,-8.2,-2.2])],6); G=np.stack([c+A([w*x,0,q]) for w,x,q in((-1,.75,0),(1,.75,0),(1,.75,.12),(-1,.75,.12))],1); P,N,F,uv=loft(G,True,c); add(cm(P),N,F,LINING*1.6,8,hw_hang(P),uv*.01,sway=sw+.1,name='tie')
    for i,(x,z,L,w) in enumerate(((0,-.2,-10.5,2.3),(1.0,.3,-9,1.9),(-1.1,.2,-9.4,1.9),(.4,-.9,-7.6,1.6),(-.5,-1.0,-8.4,1.6))): lock([E+A([x*.35,-.6,z*.4]),E+A([x*1.3,-3.6,z*1.5-.3]),E+A([x*1.1,-6.4,z-.4]),E+A([x*.5,L,z*.5])],w,.95,seg=6,ref=(0,0,-1),col=1.0+.08*(i%2),root=.6,peak=.35,hang=True,sway=(.62,.95))
build_braid()
def build_feet():
    for s,x in(('L',.055),('R',-.055)):
        def f(p):
            q=p-A([x,0,0]); d=smin(cap(q,(0,.036,-.030),(0,.026,.040),.0285,.0265),cap(q,(0,.024,.040),(0,.020,.085),.0265,.0200),.03); d=smin(d,cap(q,(0,.05,-.018),(0,.085,-.010),.030,.031),.02); d=smax(d,-(q[...,1]-.0145),.004); h=smax(np.linalg.norm(q[...,[0,2]]-A([0,-.040]),axis=-1)-.018,q[...,1]-.03,.006); d=smin(d,smax(h,-q[...,1],.003),.006); so=smax(np.abs(q[...,1]-.0125)-.0035,np.linalg.norm((q[...,[0,2]]-A([0,.040]))/A([1,1.75]),axis=-1)-.030,.003); d=smin(d,so,.003); return smax(d,q[...,1]-.078,.004)
        g=[np.arange(x-.045,x+.045,.0025),np.arange(-.004,.092,.0025),np.arange(-.075,.125,.0025)]; X=np.stack(np.meshgrid(*g,indexing='ij'),-1); v,F,_,_=marching_cubes(f(X.reshape(-1,3)).reshape(X.shape[:3]),0); v=v*.0025+A([q[0] for q in g]); v,F=fs.simplify(v.astype(np.float32),F.astype(np.int32),target_count=150); v=v.astype(float); add(v,grad(f,v,.0006),F,(.22,.30,.52),5,'foot'+s,v[:,[0,2]],name='shoe')
        a=np.arange(8)/8*2*pi; G=np.stack([np.stack([x+r*np.sin(a),y+0*a,z+r*np.cos(a)],-1) for y,r,z in((.065,.027,-.010),(.14,.028,-.006),(.24,.037,-.002),(.36,.038,.004))]); P,N,F,uv=loft(G,True,A([[x,y,0] for y in(.065,.14,.24,.36)])); k=ss(.10,.06,P[:,1]); add(P,N,F,LACE,2,Wmix(len(P),**{'shin'+s:1-k,'foot'+s:k}),uv,name='leg')
build_feet()
def flower(p,n,r,col,cc,W,orn,np_=5,sway=0,ph=0,ctr=.30,twist=0.):
    n=norm(n); tx=norm(np.cross((.13,1,.07),n)); ty=np.cross(n,tx)
    for i in range(np_):
        a=i/np_*2*pi+twist; d=tx*math.cos(a)+ty*math.sin(a); e=np.cross(n,d); V_=A([p+n*r*.05,p+d*r*.55+e*r*.40+n*r*.30,p+d*r*1.0+e*r*.20+n*r*.22,p+d*r*1.0-e*r*.20+n*r*.22,p+d*r*.55-e*r*.40+n*r*.30,p+d*r*.55+n*r*.14]); F=[(5,0,1),(5,1,2),(5,2,3),(5,3,4),(5,4,0)]; N=vnorm(V_,A(F)); N*=np.sign((N@n).sum()); N=norm(N+n*.5); c=np.tile(A(col),(6,1)); c[0]*=.6; c[5]*=.85; add(V_,N,F,c,2,W,orn=orn,sway=sway,ph=ph,name='orn%d'%orn); 
    P,N,F=ball(p+n*r*.16,r*ctr*1.1,-1); add(P,N,F,cc,2 if orn!=1 else 8,W,orn=orn,sway=sway,ph=ph,name='orn%d'%orn)
def build_crown():
    el=lambda a: 40+11*(1-np.cos(np.radians(a)))*.5; q=np.arange(40)/40*360; OF=lambda a:1.30+.80*(.5+.5*np.cos(np.radians(a)))**.7; ps=hs(q,el(q),OF(q)); n=hn(ps); up=norm(A([0,1,.0])-n*n[:,1:2]); G=np.stack([ps+n*a+up*b for a,b in((-.9,-.50),(.12,-.55),(.30,0),(.12,.55),(-.9,.50))],1); G=np.concatenate([G,G[:1]]); P,N,F,uv=loft(G,False,out=np.concatenate([np.repeat(n,5,0),np.repeat(n[:1],5,0)])); add(cm(P),N,F,SILV,3,'head',uv*.01,name='crown')
    def at(a,h,o=0.): p=hs(a,el(a),OF(a)); m=hn(p); u=norm(A([0,1,.10])-m*m[1]*.55); return p+u*(h+.4)+m*o,m,u
    pk=[(0,5.6,10.5),(22,3.9,9.5),(-22,3.9,9.5),(43,2.9,9),(-43,2.9,9),(63,2.0,8.5),(-63,2.0,8.5)]
    for a,h,w in pk:
        for s in(1,-1):
            C=A([at(a+s*w*x,h*y)[0] for x,y in((1,0),(1.0,.22),(.60,.46),(.20,.70),(0,1.0))]); P,N,F,uv=tube(spline(C,6),np.linspace(.27,.15,6),3,ref=at(a,0)[1]); add(cm(P),N,F,SILV,3,'head',uv*.01,name='crown')
        p,m,u=at(a,h+.15); P,N,F=ball(p,.36 if a else .48,-1 if a else 0); add(cm(P),N,F,PEARL,8,'head',name='crown')
        if a:
            p,m,u=at(a,h*.38,.1); P,N,F=ball(p,.50,-1,(.8,1.35,.8)); add(cm(P),N,F,STONE,8,'head',name='crown')
    p,m,u=at(0,2.05,.3); sx=norm(np.cross(u,m)); t=np.linspace(-1,1,10)*2.25-pi/2; C=p+1.22*(np.cos(t)[:,None]*sx+np.sin(t)[:,None]*u); w=.36*np.cos(np.linspace(-1,1,10)*pi/2)**.7+.04; P,N,F,uv=tube(C,w,4,ref=m); add(cm(P),N,F,SILV,3,'head',uv*.01,name='crown'); P,N,F=ball(p+u*.14+m*.12,.76,1); add(cm(P),N,F,STONE,8,'head',name='crown')
build_crown()
def build_ornaments():
    # 1 coral hairpin above her right ear
    o=hs(-74,18,2.6); n=hn(o); up=norm(A([0,1,0])-n*n[1]); fw=norm(np.cross(up,n)); fw=fw if fw[2]>0 else -fw
    def br(p,d,L,r,dep): 
        e=p+d*L; C=spline([p,p+d*L*.5+n*.18,e],4); P,N,F,uv=tube(C,np.linspace(r,r*.62,4),3,ref=n); add(cm(P),N,F,CORAL,8,'head',uv*.01,orn=1,name='orn1'); P,N,F=ball(e,r*.72,0); add(cm(P),N,F,CORAL*1.12,8,'head',orn=1,name='orn1')
        if dep:
            for a in(.62,-.55): q=d*math.cos(a)+np.cross(n,d)*math.sin(a); br(p+d*L*(.55 if a>0 else .8),norm(q+n*.18),L*.62,r*.72,dep-1)
    for a,L in((.15,3.0),(1.05,2.6),(-.75,2.4)): br(o,norm(up*math.cos(a)-fw*math.sin(a)*1.+n*.25),L,.30,1)
    P,N,F=ball(o+n*.35,.72,1); add(cm(P),N,F,PEARL,8,'head',orn=1,name='orn1')
    # 2 braided cord belt with a knot and two tassels
    q=np.arange(48)/48*2*pi; base=lambda q,off:skirt(q,.792,off)
    for k,col in enumerate(((.72,.16,.10),(.80,.62,.30))): C=base(q,.0085+.0032*np.sin(q*12+k*pi)); C[:,1]+=.0052*np.cos(q*12+k*pi); P,N,F,uv=tube(C,.0056,3,closed=True); add(P,N,F,col,2,W1('spine',len(P)),uv,orn=2,name='orn2')
    K=base(A([.42]),.016)[0]; P,N,F=ball(K,.0118,1,(1.1,.9,.8)); add(P,N,F,(.72,.16,.10),2,'spine',orn=2,name='orn2')
    for x,L in((-.010,.105),(.013,.130)):
        def Wt(P): k=ss(.79,.72,P[:,1]); w=Wlow(P); return w*k[:,None]+W1('spine',len(P))*(1-k)[:,None]
        yy=np.linspace(0,1,5); C=np.stack([skirt(A([.42+x*4*u]),K[1]+.028-L*u,.021)[0] for u in yy]); C[0]=K; P,N,F,uv=tube(C,.0036,3,ref=(0,0,1)); add(P,N,F,(.80,.62,.30),2,Wt(P),uv,orn=2,sway=.35*np.repeat(yy,4),ph=.4,name='orn2'); e=C[-1]; a=np.arange(6)/6*2*pi; G=np.stack([np.stack([e[0]+r*np.sin(a),e[1]-d+0*a,e[2]+.002+r*np.cos(a)],-1) for d,r in((-.004,.003),(.0,.0068),(.010,.0060),(.040,.0098))]); P,N,F,uv=loft(G,True,e-A([0,.015,0])); add(P,N,F,(.72,.16,.10),2,Wt(P),uv,orn=2,sway=.42,ph=.4,name='orn2')
    # 3 scallop shell brooch, on the chest a little to her left
    p,n=tors(A([.62]),A([.60]),.006); p,n=p[0],n[0]; ux=norm(np.cross((0,1,0),n)); uy=np.cross(n,ux); an=np.radians(np.linspace(-72,72,15)); G=[]
    for r in(.10,.45,.80,1.0): sc=1+.06*np.cos(np.arange(15)*pi)*r; rr=.0255*r*sc; G.append(p-uy*.013+rr[:,None]*(np.sin(an)[:,None]*ux+np.cos(an)[:,None]*uy)+n*((.0072*math.sin(r*pi*.62)+.0011*np.cos(np.arange(15)*pi)*r)[:,None] if False else (.0088*math.sin(r*pi*.62)+.0016*np.cos(np.arange(15)*pi)*r)[:,None]))
    P,N,F,uv=loft(np.stack(G),False,out=n); c=np.outer(np.repeat(A([.80,1.0,.92,1.05]),15),A([.86,.52,.46]))*np.tile(1-.16*(np.arange(15)%2),4)[:,None]; add(P,N,F,np.clip(c,0,1),8,Wtor(P),uv,orn=3,name='orn3'); P,N,F=ball(p-uy*.0135+n*.004,.0052,1); add(P,N,F,PEARL,8,Wtor(P),orn=3,name='orn3')
    for s in(1,-1): a_=p-uy*.0135; P,N,F=ball(a_+s*ux*.0065+n*.002,.0040,0,(1.3,.7,.6)); add(P,N,F,(.86,.52,.46),8,Wtor(P),orn=3,name='orn3')
    # 4 bracelet with three silver bells on the left cuff
    side=np.cross(AD,A([0,0,1.])); a=np.arange(20)/20*2*pi; c=SH+AD*.3075; C=c+.0350*(np.cos(a)[:,None]*A([0,0,1.])+np.sin(a)[:,None]*side); P,N,F,uv=tube(C,.0027,4,ref=AD,closed=True); w=W1('foreL',len(P)); add(P,N,F,SILV,3,w,uv,orn=4,name='orn4')
    for k in(-.62,.0,.62): 
        o=c+.0385*(math.cos(k)*A([0,0,1.])+math.sin(k)*side); pr=((.0010,.003),(.0050,.0),(.0074,-.006),(.0080,-.011),(.0100,-.0145)); a=np.arange(7)/7*2*pi; G=np.stack([o+np.stack([r*np.sin(a),y+0*a,r*np.cos(a)],-1) for r,y in pr]); P,N,F,uv=loft(G,True,o-A([0,.008,0])); add(P,N,F,SILV*A([1.08,1.05,1.0]),3,'foreL',uv,orn=4,sway=.12,ph=k*3,name='orn4'); P,N,F=ball(o-A([0,.0150,0]),.0036,-1); add(P,N,F,GOLD,3,'foreL',orn=4,sway=.12,ph=k*3,name='orn4')
    # 5 flower crown, just under the silver one
    q=np.arange(26)/26*360; ef=lambda a:28+11*(1-np.cos(np.radians(a)))*.5; ps=hs(q,ef(q)+1.2*np.sin(np.radians(q)*7),2.1); P,N,F,uv=tube(ps,.28,3,closed=True); add(cm(P),N,F,LEAF*.8,2,'head',uv*.01,orn=5,name='orn5')
    cols=[(.86,.84,.90),(.78,.40,.52),(.52,.48,.82),(.86,.72,.40)]
    for i in range(12):
        a=i/12*360+6; o=hs(a,ef(a)+1.5*math.sin(i*2.1),2.5); m=hn(o); r=(1.75,1.35,1.55)[i%3]; flower(cm(o),m+A([0,.15,0]),r*.01,cols[(i*3+i//4)%4],(.86,.62,.16),'head',5,twist=i*.7)
        for dl in((9,) if i%2 else (-10,)): b_=hs(a+dl,ef(a+dl)+2.6*(1 if dl>0 else -1),2.45); m=hn(b_); d=norm(hs(a+dl*1.6,ef(a)+5*(1 if dl>0 else -1),2.8)-b_); e=np.cross(m,d); V_=A([b_-d*.6,b_+e*.42+m*.05,b_+d*1.25+m*.3,b_-e*.42+m*.05,b_+m*.22]); add(cm(V_),np.tile(m,(5,1)),[(4,0,1),(4,1,2),(4,2,3),(4,3,0)],LEAF*(1.2+.3*(i%2)),2,'head',orn=5,name='orn5')
    # 6 pearl necklace, resting on the bodice below the ruffle
    for i,t in enumerate(np.linspace(-1,1,17)):
        az=t*1.45; s_=.865-.185*(1-t*t)**.8; p,n=tors(A([az]),A([s_]),.0068); r=.0058+.0022*(1-abs(t)); P,N,F=ball(p[0]+n[0]*(r-.005),r,0 if abs(t)>.02 else 1); add(P,N,F,PEARL,8,Wtor(P),orn=6,name='orn6')
    # 7 star shell mantle clasp, covers the moonstone
    p=CLASP+A([0,0,.0065]); n=norm(A([0,.30,1])); ux=A([1,0,0.]); uy=np.cross(n,ux); m=20; an=np.arange(m)/m*2*pi+pi/2; ph=np.cos(an*5-5*pi/2); G=[]
    for k,hh in((0.02,.0075),(.45,.0066),(.80,.0040),(1.0,.0),(.92,-.0025)): rr=(.0175+.0100*ph*k+.002*np.maximum(ph,0)**3)*k; G.append(p+rr[:,None]*(np.cos(an)[:,None]*ux+np.sin(an)[:,None]*uy)+n*(hh+.0016*np.maximum(ph,0)*(k<.9)*(k>.1))[:,None])
    P,N,F,uv=loft(np.stack(G),True,p-n*.004); f=np.tile(np.r_[ph,ph[:1]],5); add(P,N,F,A([.88,.70,.48])*(1-.14*sat(-f))[:,None],8,'chest',uv,orn=7,name='orn7'); P,N,F=ball(p+n*.0078,.0046,1); add(P,N,F,PEARL,8,'chest',orn=7,name='orn7')
build_ornaments()
# ================================================================== occlusion: march a voxel occupancy grid
def bake_ao(P,N,F,O_,M):
    h=.006; lo=P.min(0)-.05; dim=np.ceil((P.max(0)+.05-lo)/h).astype(int); occ=np.zeros(dim,bool); Fb=F[(O_[F[:,0]]==0)]; r=np.random.default_rng(3); a,b,c=P[Fb[:,0]],P[Fb[:,1]],P[Fb[:,2]]; ar=np.linalg.norm(np.cross(b-a,c-a),axis=1); m=np.minimum(1+(ar/(h*h)*3).astype(int),400); i=np.repeat(np.arange(len(Fb)),m); u,v=r.random((2,len(i))); fl=u+v>1; u[fl]=1-u[fl]; v[fl]=1-v[fl]; q=a[i]+(b-a)[i]*u[:,None]+(c-a)[i]*v[:,None]; k=((q-lo)/h).astype(int); occ[tuple(k.T)]=True
    nd=48; g=(np.arange(nd)+.5)/nd; ph=np.arange(nd)*2.39996; ct=np.sqrt(1-g*.97); st=np.sqrt(1-ct**2); D=np.stack([st*np.cos(ph),st*np.sin(ph),ct],1); t=norm(np.cross(N,np.where(np.abs(N[:,1:2])<.9,A([[0,1.,0]]),A([[1.,0,0]])))); b2=np.cross(N,t); res=np.zeros(len(P)); st_=np.r_[np.arange(.012,.06,.007),np.arange(.06,.20,.013)]
    for d in D:
        w=d[0]*t+d[1]*b2+d[2]*N; hit=np.zeros(len(P))
        for s in st_:
            k=((P+N*.006+w*s-lo)/h).astype(int); ok=((k>=0)&(k<dim)).all(1); o=np.zeros(len(P),bool); o[ok]=occ[tuple(k[ok].T)]; hit=np.maximum(hit,o*(1-(s/.20)**1.0))
        res+=hit
    o=res/nd; return np.clip((o-.05)*1.15,0,1)

# ================================================================== assemble
def finish(path):
    off=0; K={k:[] for k in 'P N F C M UV S H O W B Sm T ao'.split()}
    for p in parts:
        n=len(p['P']); 
        for k in 'P N C M UV S H O W B Sm T'.split(): K[k].append(p[k])
        K['F'].append(p['F']+off); K['ao'].append(np.full(n,p['ao'])); off+=n
    K={k:np.concatenate(v) for k,v in K.items()}; P,N,F=K['P'],K['N'],K['F']
    occ=bake_ao(P,N,F,K['O'],K['M'])*K['ao'] if 'bake_ao' in globals() else np.zeros(len(P))
    C=K['C']*(1-.45*occ[:,None]*A([.85,1,1.05])); W=K['W']; W=W/W.sum(1,keepdims=True); ix=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,ix,1); w/=w.sum(1,keepdims=True)
    f4=lambda a:np.asarray(a,np.float32); at=dict(position=f4(P),normal=f4(norm(N)),uv=f4(K['UV']),aCol=f4(np.column_stack([np.clip(C,0,1),K['M']])),aX=f4(np.column_stack([K['S'],K['H'],K['O'],occ])),skinIndex=ix.astype(np.uint8),skinWeight=f4(w),aBlink=f4(K['B']),aSmile=f4(K['Sm']),aTan=np.column_stack([np.round(norm(K['T'])*127),0*occ]).astype(np.int8))
    assert all(np.isfinite(v).all() for v in at.values())
    bones=[dict(name=b,parent=q,pos=[round(float(v),5) for v in POS[b]]) for b,q in zip(BN,PAR)]
    ex=dict(height=1.36,bones=bones,grip=dict(bone='handR',pos=[round(float(v),4) for v in globals().get('GRIP',WR*mir)],axis=[0,0,1]),eye=dict(L=[.0445,1.181,.092],R=[-.0445,1.181,.092]),hold=dict(L=[round(float(v),4) for v in globals().get('PALM',WR)]),orn=['coral','belt','brooch','bells','flowers','pearls','star'])
    save(path,[dict(name='princess',attrs=at,index=F,extra=ex)],dict(bones=bones,notes='aX.w = baked occlusion 0..1; uv metres except eyes (material 4)'))
    print('verts',len(P),'tris',len(F),'base',int((K['O'][F[:,0]]==0).sum()),'ornaments',{i:int((K['O'][F[:,0]]==i).sum()) for i in range(1,8)}); import collections; c=collections.Counter()
    for p in parts: c[p['name']]+=len(p['F'])
    print(dict(c)); print('bbox',P[K['O']==0].min(0).round(3),P[K['O']==0].max(0).round(3)); return P,N,F
finish(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../assets/princess.bin'))
print('done',round(time.time()-T0,1))

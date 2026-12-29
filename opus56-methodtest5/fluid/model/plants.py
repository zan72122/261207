"""real-geometry vegetation: base plants (every leaf, petal and blade is a folded, curved mesh) + instance lists placed on the terrain/rocks"""
import numpy as np
from geo import *; from layout import *; from packio import oklch,srgb,pal
def leaf(L,W,ns=5,fold=.35,curve=.6,prof=None,base=(0,0,0),az=0.,el=1.2,twist=0.,tip=.0):
    """one leaf: centre line starts at `base`, elevation `el`, bends by `curve` rad over its length; cross-section is a V fold (3 points)"""
    t=np.linspace(0,1,ns+1); w=(prof(t) if prof else np.sin(np.pi*np.clip(t*.92+.06,0,1))**.8)*W/2; a=el-curve*t**1.3; ds=L/ns; x=np.concatenate([[0],np.cumsum(np.cos((a[1:]+a[:-1])/2)*ds)]); z=np.concatenate([[0],np.cumsum(np.sin((a[1:]+a[:-1])/2)*ds)])
    c=np.stack([x,0*x,z],1); nrm=np.stack([-np.sin(a),0*a,np.cos(a)],1); sd=np.array([0,1.,0]); tw=twist*t; S=sd[None]*np.cos(tw)[:,None]+nrm*np.sin(tw)[:,None]; N=nrm*np.cos(tw)[:,None]-sd[None]*np.sin(tw)[:,None]
    l=c+S*w[:,None]+N*(w*fold)[:,None]; r=c-S*w[:,None]+N*(w*fold)[:,None]; v=np.stack([l,c,r],1).reshape(-1,3); id=np.arange(len(v)).reshape(-1,3); q=np.concatenate([np.stack([id[:-1,k],id[:-1,k+1],id[1:,k+1],id[1:,k]],1) for k in (0,1)]); f=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]])
    ca,sa=np.cos(az),np.sin(az); v=v@np.array([[ca,sa,0],[-sa,ca,0],[0,0,1.]])+np.asarray(base,float); n=np.repeat(N,3,0)@np.array([[ca,sa,0],[-sa,ca,0],[0,0,1.]]); tt=np.repeat(t,3); mid=np.tile([0,1,0],ns+1)
    A=v[f]; ar=np.linalg.norm(np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]),axis=1); return dict(v=v,f=f[ar>1e-10],n=n,t=tt,mid=mid)
class Plant:
    def __init__(s): s.p=[];s.o=0
    def add(s,m,col0,col1,vein=0.,rough=.5,flex=1.,n=None):
        t=m.get('t',np.zeros(len(m['v'])))[:,None]; c=np.asarray(col0)*(1-t)+np.asarray(col1)*t; c=c*(1+vein*m.get('mid',np.zeros(len(m['v'])))[:,None]); s.p.append((m['v'],m['f']+s.o,m['n'] if 'n' in m and n is None else (normals(m) if n is None else n),c,np.full(len(m['v']),rough),np.full(len(m['v']),flex))); s.o+=len(m['v'])
    def get(s,hscale=None):
        v,f,n,c,r,fl=[np.concatenate([q[k] for q in s.p]) for k in range(6)]; h=np.clip(v[:,2]/(hscale or max(v[:,2].max(),1e-3)),0,1); return dict(v=v,f=f,n=n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-9),c=np.concatenate([srgb(c),r[:,None]],1),m=np.stack([h**1.4*fl,h,0*h,0*h],1))
G0,G1=pal('grassDark'),pal('grassTip'); C=lambda *a:oklch(*a)
def stem(P,p0,p1,r,col,bend=(0,0,0),n=5): t=np.linspace(0,1,n)[:,None]; c=np.asarray(p0)*(1-t)+np.asarray(p1)*t+np.asarray(bend)*(4*t*(1-t)); P.add(tube(c,r,4),col,col); return c
def tuft(seed,nb=13,h=.13,sp=.035,w=.006,seg=4):
    r=np.random.default_rng(seed); P=Plant()
    for i in range(nb):
        L=h*r.uniform(.55,1.25); a=r.uniform(0,6.28); d=sp*np.sqrt(r.random()); j=r.normal(0,.02); hue=r.normal()*5; k=r.uniform(.85,1.1); P.add(leaf(L,w*r.uniform(.8,1.3),seg,.5,r.uniform(.5,1.7),lambda t:(1-t**2.2)*(.75+.25*np.sin(np.pi*t))+.0,(d*np.cos(a),d*np.sin(a),-.006),a+r.normal()*.7,r.uniform(1.15,1.5),r.normal()*.5),C(.36*k,.085,130+hue),C(.66*k,.125,118+hue),rough=.45)
    return P.get()
def cover(seed,n=9):
    r=np.random.default_rng(seed); P=Plant() # clover-like ground cover: three round leaflets on short stems
    for i in range(n):
        a=r.uniform(0,6.28);d=.055*np.sqrt(r.random()); b=np.array([d*np.cos(a),d*np.sin(a),0]); h=r.uniform(.018,.05); top=b+[r.normal()*.008,r.normal()*.008,h]; stem(P,b,top,.0007,C(.5,.09,128),n=3); s=r.uniform(.010,.017); a0=r.uniform(0,6.28)
        for k in range(3): P.add(leaf(s,s*1.02,3,.25,.35,lambda t:np.sin(np.pi*np.clip(t*.80+.10,0,1))**.7,top,a0+k*2.094,r.uniform(.05,.4)),C(.44,.10,133),C(.60,.125,126),vein=.18,rough=.5)
    return P.get(.06)
def fern(seed,nf=9,L=.34):
    r=np.random.default_rng(seed); P=Plant()
    for i in range(nf):
        az=2*np.pi*(i+r.uniform(-.3,.3))/nf; l=L*r.uniform(.7,1.1); el=r.uniform(1.0,1.32); cu=r.uniform(1.0,1.6); n=15; t=np.linspace(0,1,n+1); a=el-cu*t**1.2; ds=l/n; x=np.concatenate([[0],np.cumsum(np.cos(a[1:])*ds)]);z=np.concatenate([[0],np.cumsum(np.sin(a[1:])*ds)]); ca,sa=np.cos(az),np.sin(az); c=np.stack([x*ca,x*sa,z],1); P.add(tube(c,np.linspace(.0016,.0004,n+1),3,False),C(.42,.07,105),C(.5,.09,118)); hue=r.normal()*4
        for k in range(2,n+1):
            w=l*.30*np.sin(np.pi*np.clip(t[k]*.86+.13,0,1))**.9+.004
            for s in (-1,1): P.add(leaf(w,w*.30+.004,2,.2,.5,lambda q:np.array([.75,.9,.0]) if len(q)==3 else q,c[k],az+s*(1.25-.35*t[k]),a[k]*.45+.05),C(.40,.10,134+hue),C(.60,.13,124+hue),vein=.12,rough=.5)
    return P.get()
def daisy(seed,n=4,kind=0):
    r=np.random.default_rng(seed); P=Plant()
    for i in range(6): P.add(leaf(r.uniform(.03,.06),.014,3,.3,.9,None,(0,0,0),r.uniform(0,6.28),r.uniform(.3,.9)),C(.40,.10,132),C(.55,.12,124),rough=.55)
    for i in range(n):
        a=r.uniform(0,6.28); h=r.uniform(.06,.14); top=np.array([np.cos(a)*r.uniform(.01,.05),np.sin(a)*r.uniform(.01,.05),h]); c=stem(P,(0,0,0),top,.0009,C(.48,.10,128),(np.cos(a)*-.01,np.sin(a)*-.01,0),4); nn=np.array([top[0]*4+r.normal()*.2-.25,top[1]*4+r.normal()*.2-.25,1]); R=rot_to(nn,[.3,.2,0]); 
        if kind==0: k,s,w,c0,c1,cc,cu=13,.017,.0052,C(.93,.02,100),C(.97,.008,100),C(.82,.16,88),.35
        elif kind==1: k,s,w,c0,c1,cc,cu=5,.013,.0115,C(.80,.17,92),C(.88,.17,100),C(.75,.16,80),-.5
        else: k,s,w,c0,c1,cc,cu=6,.018,.0105,C(.62,.13,300),C(.78,.10,310),C(.85,.14,95),.2
        for q in range(k):
            m=leaf(s*r.uniform(.92,1.05),w,3,.22,cu,lambda t:np.sin(np.pi*np.clip(t*.80+.10,0,1))**.6,(.0022,0,.0012),0,.32); z=rotm([0,0,1],2*np.pi*q/k+r.normal()*.05); m['v']=m['v']@z.T@R.T+top; m['n']=m['n']@z.T@R.T; P.add(m,c0,c1,rough=.6)
        b=ico(1); P.add(M(b[0]*np.array([.0042,.0042,.0026])@R.T+top+R[:,2]*.0014,b[1]),cc,cc,rough=.9)
    return P.get()
def bell(seed):
    r=np.random.default_rng(seed); P=Plant()
    for i in range(7): P.add(leaf(r.uniform(.12,.20),.011,5,.45,1.5,lambda t:(1-t**3)*(.8+.2*t),(0,0,0),r.uniform(0,6.28),1.25),C(.38,.09,136),C(.55,.115,128),rough=.4)
    for i in range(3):
        a=r.uniform(0,6.28); h=r.uniform(.17,.26); c=stem(P,(0,0,0),(np.cos(a)*.05,np.sin(a)*.05,h),.0016,C(.40,.09,140),(np.cos(a)*-.02,np.sin(a)*-.02,.02),9)
        for q in range(7):
            k=3+q*.72; p=c[int(k)]*(1-k%1)+c[min(int(k)+1,8)]*(k%1); b=r.uniform(0,6.28)*0+a+(-1)**q*.9; d=np.array([np.cos(b),np.sin(b),0]); hang=p+d*.013+[0,0,-.004]; s=.0085*(1.15-.07*q); th=np.linspace(0,2*np.pi,12,endpoint=False); prof=[(0,.25),(.35,.62),(1.1,.72),(1.7,.80),(2.05,1.18+0)]; rr=[]; 
            for kk,(zz,rd) in enumerate(prof): e=1+(.16*np.cos(6*th) if kk==4 else 0); rr.append(np.stack([np.cos(th)*rd*e,np.sin(th)*rd*e,np.full(12,-zz)],1)*s)
            v=np.stack(rr); R=rot_to([d[0]*-.5,d[1]*-.5,1],[.3,.1,0]); v=v.reshape(-1,3)@R.T+hang; id=np.arange(60).reshape(5,12); q4=np.stack([id[:-1],np.roll(id[:-1],-1,1),np.roll(id[1:],-1,1),id[1:]],-1).reshape(-1,4); m=M(v,np.concatenate([q4[:,[0,1,2]],q4[:,[0,2,3]]])); m['t']=np.repeat(np.linspace(0,1,5),12); P.add(m,C(.45,.14,283),C(.64,.13,280),rough=.5); P.add(tube(np.array([p,p+d*.009+[0,0,.003],hang]),.0006,3),C(.42,.09,300),C(.42,.09,300))
    return P.get()
def ivy(seed,n=16,L=.42):
    """a trailing sprig along -z (hangs) with lobed leaves facing +x"""
    r=np.random.default_rng(seed); P=Plant(); t=np.linspace(0,1,12); y=np.cumsum(r.normal(0,.014,12)); c=np.stack([.012+.02*np.sin(t*5+seed),y,-t*L],1); P.add(tube(c,.0018,3,False),C(.36,.05,75),C(.42,.07,100)); prof=lambda t:np.interp(t,[0,.12,.30,.42,.60,1],[.25,.92,1.0,.60,.62,.0])
    for i in range(n):
        k=r.uniform(0,10.9); p=c[int(k)]*(1-k%1)+c[int(k)+1]*(k%1); s=r.uniform(.026,.046)*(1.1-.35*k/11); m=leaf(s,s*.98,6,.16,.5,prof,(0,0,0),0,0); X=np.array([r.normal()*.35,r.normal()*.9,-1.]);X/=np.linalg.norm(X); N=np.array([1,r.normal()*.35,r.uniform(.1,.7)]);N-=X*(N@X);N/=np.linalg.norm(N); R=np.stack([X,np.cross(N,X),N],1); pp=p+N*.016+[0,r.normal()*.03,0]; m['v']=m['v']@R.T+pp;m['n']=m['n']@R.T; y_=r.random(); P.add(m,C(.34+.12*y_,.075+.03*y_,136-12*y_),C(.44+.14*y_,.095+.03*y_,132-14*y_),vein=.35,rough=.32)
    g=P.get(); g['m'][:,0]=np.clip(-g['v'][:,2]/L,0,1)*.6; return g
def iris(seed):
    r=np.random.default_rng(seed); P=Plant()
    for i in range(10): a=r.uniform(0,6.28); P.add(leaf(r.uniform(.28,.50),.017,7,.35,r.uniform(.15,1.1),lambda t:(1-t**4)*(.7+.3*np.sin(np.pi*t)),(np.cos(a)*.018,np.sin(a)*.018,-.02),a,r.uniform(1.25,1.52),r.normal()*.6),C(.38,.08,140),C(.60,.115,126),vein=-.12,rough=.42)
    for i in range(2):
        h=r.uniform(.40,.52); top=np.array([r.normal()*.05,r.normal()*.05,h]); stem(P,(0,0,0),top,.0026,C(.42,.09,135),n=5); a0=r.uniform(0,2)
        for k in range(3):
            P.add(leaf(.052,.034,6,.18,2.6,lambda t:np.interp(t,[0,.3,.7,1],[.25,.45,1,.25]),top,a0+k*2.094,.75),C(.88,.12,95),C(.52,.17,292),vein=.25,rough=.55); P.add(leaf(.044,.022,5,.30,-.9,lambda t:np.sin(np.pi*np.clip(t*.85+.1,0,1)),top,a0+1.047+k*2.094,.85),C(.55,.15,292),C(.70,.12,300),rough=.55)
    return P.get()
def spray(seed,n=70,L=.62):
    """leafy twig for the trees: axis +x"""
    r=np.random.default_rng(seed); P=Plant(); tw=[]
    for i in range(9):
        k=r.uniform(.1,1); a=r.uniform(0,6.28); b=np.array([k*L*.75,0,0]); d=np.array([.75,np.cos(a)*.7,np.sin(a)*.55]); d/=np.linalg.norm(d); e=b+d*L*.38*(1.2-k*.6); tw.append((b,e)); P.add(tube(np.array([b,(b+e)/2+r.normal(0,.01,3),e]),.0028,3,False),C(.35,.04,60),C(.38,.05,80))
    P.add(tube(np.array([[0,0,0],[L*.4,.01,.01],[L*.85,0,0]]),.0055,3,False),C(.33,.035,55),C(.35,.04,60))
    for i in range(n):
        b,e=tw[r.integers(9)]; k=r.uniform(.15,1.05); p=b+(e-b)*k; s=r.uniform(.055,.085); m=leaf(s,s*.60,2,.28,.5,lambda t:np.array([.3,1.,0.]) if len(t)==3 else t,(0,0,0),r.uniform(0,6.28),r.uniform(-.7,.5)); m['v']+=p; h=r.normal()*5; k2=r.uniform(.88,1.12); P.add(m,C(.42*k2,.105,130+h),C(.60*k2,.135,120+h),vein=.15,rough=.42)
    g=P.get(); g['m'][:,0]=np.clip(g['v'][:,0]/L,0,1)*.6; g['m'][:,1]=1; return g
def quat(R): # batch rotation matrices -> xyzw
    m=R; t=np.trace(m,axis1=1,axis2=2); q=np.zeros((len(m),4)); w=np.sqrt(np.maximum(0,1+t))/2; x=np.sqrt(np.maximum(0,1+m[:,0,0]-m[:,1,1]-m[:,2,2]))/2; y=np.sqrt(np.maximum(0,1-m[:,0,0]+m[:,1,1]-m[:,2,2]))/2; z=np.sqrt(np.maximum(0,1-m[:,0,0]-m[:,1,1]+m[:,2,2]))/2
    q=np.stack([np.copysign(x,m[:,2,1]-m[:,1,2]),np.copysign(y,m[:,0,2]-m[:,2,0]),np.copysign(z,m[:,1,0]-m[:,0,1]),w],1); return q/np.linalg.norm(q,axis=1,keepdims=True)
def basis(n,az,k=1.): # frames with z along a blend of up and normal
    z=n*k+np.array([0,0,1.])*(1-k); z/=np.linalg.norm(z,axis=1,keepdims=True); x=np.stack([np.cos(az),np.sin(az),0*az],1); x-=z*(x*z).sum(1,keepdims=True); x/=np.linalg.norm(x,axis=1,keepdims=True); return np.stack([x,np.cross(z,x),z],2)
class HMap:
    """top height + normal of all solid scene meshes on a 2.5 cm grid (for planting)"""
    def __init__(s,ms,x0=-8,y0=-8,x1=8,y1=9,h=.03):
        s.x0,s.y0,s.h=x0,y0,h; s.w=int((x1-x0)/h);s.d=int((y1-y0)/h); s.Z=np.full((s.w,s.d),-9.); r=np.random.default_rng(0)
        for v,f in ms:
            A=v[f]; e=np.linalg.norm(np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]),axis=1)/2; k=np.minimum(np.ceil(e/(h*h)*3).astype(int)+1,4000); i=np.repeat(np.arange(len(f)),k); a,b=r.random(len(i)),r.random(len(i)); m=a+b>1;a[m]=1-a[m];b[m]=1-b[m]; p=A[i,0]+(A[i,1]-A[i,0])*a[:,None]+(A[i,2]-A[i,0])*b[:,None]; ix=((p[:,0]-x0)/h).astype(int);iy=((p[:,1]-y0)/h).astype(int); q=(ix>=0)&(iy>=0)&(ix<s.w)&(iy<s.d); np.maximum.at(s.Z,(ix[q],iy[q]),p[q,2])
    def at(s,x,y): ix=np.clip(((x-s.x0)/s.h).astype(int),0,s.w-1);iy=np.clip(((y-s.y0)/s.h).astype(int),0,s.d-1); return s.Z[ix,iy]
def scatter(r,n,dens,bed,hm,lim,xr=(-6,6),yr=(-7,7),dmin=.05,keep=None):
    """dart throwing with a density function; rejects points covered by rocks/buildings"""
    x=r.uniform(*xr,n);y=r.uniform(*yr,n); p=dens(x,y); k=r.random(n)<p; x,y=x[k],y[k]; z=bed(x,y); e=.05; nx=-(bed(x+e,y)-bed(x-e,y))/(2*e); ny=-(bed(x,y+e)-bed(x,y-e))/(2*e); nn=np.stack([nx,ny,np.ones_like(nx)],1); nn/=np.linalg.norm(nn,axis=1,keepdims=True); ok=(hm.at(x,y)<z+.05)&lim(x,y,z); x,y,z,nn=x[ok],y[ok],z[ok],nn[ok]
    from scipy.spatial import cKDTree
    pr=np.arange(len(x)); t=cKDTree(np.stack([x,y],1)); rm=np.zeros(len(x),bool)
    for i,j in t.query_pairs(dmin): 
        if not rm[i]: rm[j]=True
    k=~rm; return np.stack([x,y,z],1)[k],nn[k]

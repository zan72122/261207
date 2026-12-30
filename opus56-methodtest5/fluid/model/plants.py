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
def fern(seed,nf=9,L=.34,lean=0.,up=0.):
    r=np.random.default_rng(seed); P=Plant()
    for i in range(nf):
        az=2*np.pi*(i+r.uniform(-.3,.3))/nf; l=L*r.uniform(.55,1.15)*(1+lean*np.cos(az-1.)); el=r.uniform(.85,1.32)+up; cu=r.uniform(.7,1.7); n=15; t=np.linspace(0,1,n+1); a=el-cu*t**1.2; ds=l/n; x=np.concatenate([[0],np.cumsum(np.cos(a[1:])*ds)]);z=np.concatenate([[0],np.cumsum(np.sin(a[1:])*ds)]); ca,sa=np.cos(az),np.sin(az); c=np.stack([x*ca,x*sa,z],1); P.add(tube(c,np.linspace(.0016,.0004,n+1),3,False),C(.42,.07,105),C(.5,.09,118)); hue=r.normal()*4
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
    for i in range(6): P.add(leaf(r.uniform(.12,.20),.011,4,.45,1.5,lambda t:(1-t**3)*(.8+.2*t),(0,0,0),r.uniform(0,6.28),1.25),C(.38,.09,136),C(.55,.115,128),rough=.4)
    for i in range(3):
        a=r.uniform(0,6.28); h=r.uniform(.17,.26); c=stem(P,(0,0,0),(np.cos(a)*.05,np.sin(a)*.05,h),.0016,C(.40,.09,140),(np.cos(a)*-.02,np.sin(a)*-.02,.02),6)
        for q in range(6):
            k=1.6+q*.56; p=c[int(k)]*(1-k%1)+c[min(int(k)+1,5)]*(k%1); b=r.uniform(0,6.28)*0+a+(-1)**q*.9; d=np.array([np.cos(b),np.sin(b),0]); hang=p+d*.013+[0,0,-.004]; s=.0085*(1.15-.07*q); th=np.linspace(0,2*np.pi,8,endpoint=False); prof=[(0,.25),(.45,.66),(1.5,.78),(2.05,1.18)]; rr=[]; 
            for kk,(zz,rd) in enumerate(prof): e=1+(.16*np.cos(4*th) if kk==3 else 0); rr.append(np.stack([np.cos(th)*rd*e,np.sin(th)*rd*e,np.full(8,-zz)],1)*s)
            v=np.stack(rr); R=rot_to([d[0]*-.5,d[1]*-.5,1],[.3,.1,0]); v=v.reshape(-1,3)@R.T+hang; id=np.arange(32).reshape(4,8); q4=np.stack([id[:-1],np.roll(id[:-1],-1,1),np.roll(id[1:],-1,1),id[1:]],-1).reshape(-1,4); m=M(v,np.concatenate([q4[:,[0,1,2]],q4[:,[0,2,3]]])); m['t']=np.repeat(np.linspace(0,1,4),8); P.add(m,C(.45,.14,283),C(.64,.13,280),rough=.5); P.add(tube(np.array([p,p+d*.009+[0,0,.003],hang]),.0006,3),C(.42,.09,300),C(.42,.09,300))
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
def spray(seed,n=70,L=.62,ls=1.,seg=3):
    """leafy twig for the trees: axis +x"""
    r=np.random.default_rng(seed); P=Plant(); tw=[]
    for i in range(9):
        k=r.uniform(.1,1); a=r.uniform(0,6.28); b=np.array([k*L*.75,0,0]); d=np.array([.75,np.cos(a)*.7,np.sin(a)*.55]); d/=np.linalg.norm(d); e=b+d*L*.38*(1.2-k*.6); tw.append((b,e)); P.add(tube(np.array([b,(b+e)/2+r.normal(0,.01,3),e])[::(1 if seg==3 else 2)],.0028*(1 if seg==3 else 1.5),3,False),C(.35,.04,60),C(.38,.05,80))
    P.add(tube(np.array([[0,0,0],[L*.4,.01,.01],[L*.85,0,0]]),.0055,3,False),C(.33,.035,55),C(.35,.04,60))
    for i in range(n):
        b,e=tw[r.integers(9)]; k=r.uniform(.15,1.05); p=b+(e-b)*k; s=r.uniform(.065,.100)*ls; m=leaf(s,s*.62,2,.28,.5,lambda t:np.array([.3,1.,0.]) if len(t)==3 else t,(0,0,0),r.uniform(0,6.28),r.uniform(-.7,.5)); m['v']+=p; h=r.normal()*5; k2=r.uniform(.88,1.12); P.add(m,C(.42*k2,.105,130+h),C(.60*k2,.135,120+h),vein=.15,rough=.42)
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
def plant_world(P,W,ex_meshes,ck,wd):
    """fill the pack with plants. W = world module, ex_meshes = [(v,f)] solid things that keep plants away, ck = (x,y,z) of settled water particles (wet map)"""
    from layout import SEAT
    r=np.random.default_rng(21); solid=[(m['v'],m['f']) for nm,g,m,c in W.objs if g in('stone','cliff','pebble')]+ex_meshes; hm=HMap(solid); bed=lambda x,y:W.bed_view(np.asarray(x),np.asarray(y))
    wx=np.full((260,280),-9.); ix=((ck[0]+6.5)/.05).astype(int);iy=((ck[1]+7)/.05).astype(int); k=(ix>=0)&(iy>=0)&(ix<260)&(iy<280)&(ck[2]<1.); cnt=np.zeros_like(wx); np.add.at(cnt,(ix[k],iy[k]),1); np.maximum.at(wx,(ix[k],iy[k]),ck[2][k]); wet=cnt>=2
    from scipy.ndimage import distance_transform_edt as edt
    dw=edt(~wet)*.05; dW=lambda x,y:dw[np.clip(((x+6.5)/.05).astype(int),0,259),np.clip(((y+7)/.05).astype(int),0,279)]
    sx,sy=SEAT[0],SEAT[1]; hc=WHEEL['c']
    def free(x,y,z): # keep the stream, the mill, the wheel race and the skirt clear
        a=(x-hc[0])*WA[0]+(y-hc[1])*WA[1]; t=(x-hc[0])*WT[0]+(y-hc[1])*WT[1]; return (dW(x,y)>.06)&~((a>-.95)&(a<3.35)&(t>-1.65)&(t<1.8))&(np.hypot(x-sx+.2,y-sy+.15)>.62)
    nz=lambda x,y,s,k=0:noise(np.stack([x*s,y*s,0*x+k],-1),5)*.5+.5
    vis=lambda x,y:ss(-7,-5.2,y)*ss(6.2,4.5,np.abs(x)); D=lambda x,y:dW(x,y)
    sets=[]
    def inst(name,base,pos,nn,smin,smax,k=.5,tint=.10,sink=.0,wind=1.,az=None,shadow=True,drop=None,probe=None):
        n=len(pos); s=r.uniform(smin,smax,n); a=r.uniform(0,6.283,n) if az is None else az; q=quat(basis(nn,a,k)); tn=np.clip(1+r.normal(0,tint,(n,1))+r.normal(0,tint*.35,(n,3)),.6,1.5); P.addInst(name,'leaf',base,np.concatenate([pos-nn*sink,s[:,None]],1),q,tn,wind,shadow,drop,probe); sets.append((name,n,n*len(base['f'])))
    # lawn: short tufts, denser at the waterside in view
    area=lambda n,d:int(n)
    dn=lambda x,y:vis(x,y)*np.clip(.25+.9*nz(x,y,1.3),0,1)*(.30+.70*ss(3.2,.2,D(x,y)))*np.where(y>2.6,.25,1)
    p,n=scatter(r,30000,dn,bed,hm,free,(-6,6.2),(-6.6,2.9),.045); w=r.integers(0,3,len(p))
    for k in range(3): inst(f'grass{k}',tuft(k,(9,12,7)[k],(.075,.095,.13)[k],(.035,.03,.022)[k],(.0065,.0055,.006)[k],3),p[w==k],n[w==k],.75,1.35,.35,.12,.003,1.2,shadow=False,drop=.5)
    p,n=scatter(r,5200,lambda x,y:vis(x,y)*ss(.45,.75,nz(x,y,1.8,7))*ss(3.,.0,D(x,y)),bed,hm,free,(-5,5),(-6,2.6),.07); inst('cover',cover(2,8),p,n,.8,1.5,.8,.1,.002,.5,shadow=False,drop=.5)
    p,n=scatter(r,900,lambda x,y:vis(x,y)*ss(.55,.75,nz(x,y,1.1,3))*ss(3.2,.2,D(x,y))*ss(.0,.15,D(x,y)),bed,hm,free,(-5,5),(-6,2.6),.12); w=r.integers(0,3,len(p))
    for k in range(3): inst(f'daisy{k}',daisy(k,(4,5,3)[k],k),p[w==k],n[w==k],.85,1.35,.3,.05,.002,1.,drop=.8)
    p,n=scatter(r,420,lambda x,y:vis(x,y)*ss(.5,.72,nz(x,y,.9,11))*ss(3.4,.4,D(x,y)),bed,hm,free,(-5,5),(-6,2.6),.2); w=r.integers(0,2,len(p))
    for k in range(2): inst(f'bell{k}',bell(k),p[w==k],n[w==k],.8,1.25,.2,.05,.004,1.,drop=.8)
    p,n=scatter(r,170,lambda x,y:vis(x,y)*ss(3.0,.4,D(x,y))*ss(.35,.6,nz(x,y,1.1,23)),bed,hm,free,(-5,5),(-6,2.7),.38); w=r.integers(0,2,len(p))
    for k in range(2): inst(f'fern{k}',fern(k,(8,12)[k],(.38,.27)[k],(.45,.15)[k],(0.,.16)[k]),p[w==k],n[w==k],.65,1.5,.4,.13,.01,.8)
    p,n=scatter(r,1500,lambda x,y:ss(.02,.06,D(x,y))*ss(.34,.16,D(x,y))*ss(.5,.62,nz(x,y,1.0,31))*np.where(np.hypot(x-1.2,y+1.3)<1.0,0,1),bed,hm,lambda x,y,z:free(x,y,z)|((D(x,y)<.06)&(D(x,y)>.01)&(y<0)),(-4,4),(-5.6,1.2),.16); inst('iris',iris(1),p,n,.62,1.05,.1,.08,.03,1.)
    # ledges of the cliff and tops of boulders: ferns, tufts and hanging ivy away from the water
    cl=[m for nm,g,m,c in W.objs if g=='cliff']; V=np.concatenate([m['v'] for m in cl]);N=np.concatenate([normals(m) for m in cl]); wet3=__import__('scipy.spatial',fromlist=['cKDTree']).cKDTree(np.stack(ck,1)); u=(N[:,2]>.72)&(N[:,1]<.3)&(V[:,1]<3.5)&(V[:,2]>.35); I=np.where(u)[0]; I=I[r.permutation(len(I))[:9000]]; dd=wet3.query(V[I])[0]; I=I[(dd>.16)]; 
    def thinp(I,dm):
        from scipy.spatial import cKDTree
        t=cKDTree(V[I]); rm=np.zeros(len(I),bool)
        for i,j in t.query_pairs(dm):
            if not rm[i]: rm[j]=True
        return I[~rm]
    clear=lambda I:I[(np.abs(V[I][:,0]-1.6)>.0)&~((V[I][:,0]>.55)&(V[I][:,2]>1.2)&(V[I][:,1]<2.75))]
    J=clear(thinp(I,.24)); J=J[r.random(len(J))<.75]; J=J[wet3.query(V[J])[0]>.36]; k2=len(J)//2; inst('fernc',fern(5,5,.24,.6,-.15),V[J[:k2]],N[J[:k2]],.55,1.15,.4,.1,.012,.8); J2=clear(thinp(I,.085)); J2=J2[r.random(len(J2))<.7]; inst('grassc',tuft(9,11,.10,.028,.0055,3),V[J2],N[J2],.6,1.5,.3,.12,.004,1.2,shadow=False,drop=.6); J3=clear(thinp(I[::-1],.32)); J3=J3[wet3.query(V[J3])[0]>.26]; inst('bellc',bell(4),V[J3],N[J3],.5,.85,.2,.05,.004,1.)
    e=(N[:,1]<-.55)&(np.abs(N[:,2])<.5)&(V[:,2]>1.3)&(V[:,1]<3.3); I=np.where(e)[0]; dd=wet3.query(V[I])[0]; I=I[dd>.22]; I=thinp(I[r.permutation(len(I))[:6000]],.17); I=I[nz(V[I][:,0],V[I][:,2],1.1,77)>.44]; I=clear(I)
    if len(I): az=np.arctan2(N[I][:,1],N[I][:,0]); up=np.tile([0,0,1.],(len(I),1)); inst('ivyc',ivy(3,17,.44),V[I]+N[I]*.01,up,.7,1.3,0.,.12,0.,.5,az=az,probe=(V[I]+N[I]*.09,N[I]))
    # window box of the mill
    from mill import L2W
    R_,c_=L2W([*WHEEL['c'][:2],0]); m_=46; q_=np.stack([2.025+r.uniform(-.37,.37,m_),-1.75+r.uniform(-.05,.045,m_),np.full(m_,1.622)],1)@R_.T+c_; nn_=np.tile([0,0,1.],(m_,1))+R_[:,1]*-.35; nn_/=np.linalg.norm(nn_,axis=1,keepdims=True); pb_=lambda e:(q_[e]+[0,0,.10]-R_[:,1]*.06,nn_[e]); e=np.arange(m_)
    inst('boxa',daisy(7,6,1),q_[e%3==0],nn_[e%3==0],.9,1.25,.9,.06,.0,.7,probe=pb_(e%3==0)); inst('boxb',bell(9),q_[e%3==1],nn_[e%3==1],.55,.85,.9,.06,.01,.7,probe=pb_(e%3==1)); inst('boxc',cover(8,11),q_[e%3==2],nn_[e%3==2],1.5,2.3,.9,.08,.0,.5,probe=pb_(e%3==2))
    # gravel: small rounded stones on the bed and the banks (too small to matter for the flow)
    gk=lambda x,y,z:(dW(x,y)<.45)&(hm.at(x,y)<z+.02); p,n=scatter(r,16000,lambda x,y:np.clip(.25+ss(.35,.65,nz(x,y,2.1,51)),0,1)*ss(.45,.0,D(x,y))*ss(-6.2,-5.4,y),bed,hm,gk,(-3.6,3.6),(-6,2.3),.028); w=r.integers(0,3,len(p)); cg=['pebbleA','pebbleB','pebbleC']
    for k in range(3):
        m=rock((0,0,0),(1,.82,.56),900+k,1,.05,3,.06,0,smooth=.2); m['v']*=.5/np.abs(m['v']).max(); q=m['v']; nn_=normals(m); b=dict(v=q,f=m['f'],n=nn_,c=np.tile([*srgb(pal(cg[k])),.8],(len(q),1)),m=np.tile([.55,0,0,0],(len(q),1)).astype(float)); e=w==k; sz=r.beta(1.4,3.5,int(e.sum()))*.055+.012; a=r.uniform(0,6.283,int(e.sum())); tn=np.clip(1+r.normal(0,.14,(int(e.sum()),1))+r.normal(0,.05,(int(e.sum()),3)),.5,1.5); P.addInst(f'gravel{k}','rock',b,np.concatenate([p[e]+n[e]*(sz*.10)[:,None],sz[:,None]*1.6],1),quat(basis(n[e]+r.normal(0,.18,(int(e.sum()),3)),a,1.)),tn,0.,False,.55); sets.append((f'gravel{k}',int(e.sum()),int(e.sum())*len(m['f'])))
    # meadow around the scene: larger tufts, only for the views from the sides and from far below
    q_=np.random.default_rng(77); out=lambda x,y:np.maximum(ss(3.2,4.6,np.abs(x)),ss(-5.4,-6.6,y))*ss(2.4,1.2,y)*np.clip(.35+.9*nz(x,y,.8,13),0,1)
    p,n=scatter(q_,9000,out,bed,hm,free,(-9.4,9.4),(-10.8,2.4),.115); w=q_.integers(0,2,len(p))
    for k in range(2): inst(f'meadow{k}',tuft(40+k,(13,10)[k],(.15,.20)[k],(.07,.06)[k],(.0085,.0075)[k],3),p[w==k],n[w==k],.75,1.4,.4,.13,.006,1.2,shadow=False,drop=.55)
    return sets,hm,free,dW
def crown(seed,sub=2):
    """far tree crown: closed blob built from many overlapping leaf clumps (one displaced sphere, sharp creases between clumps)"""
    v,f=ico(sub); d1=worley(v*2.1+seed,seed); d2=worley(v*4.6+seed,seed+5); d1=d1[...,0] if d1.ndim>1 else d1; d2=d2[...,0] if d2.ndim>1 else d2; r=.88+(.30 if sub>2 else .24)*(.55-d1)+(.15 if sub>2 else .05)*(.5-d2)+(.10 if sub>2 else .04)*fbm(v*7.+seed,3,seed); lo=ss(-.95,-.1,v[:,2]); r*=.55+.45*lo; p=v*r[:,None]*np.array([1,1,[1.25,1.7][seed%2]]); m=M(p,f); nn=normals(m); h=np.clip(p[:,2]*.4+.5,0,1)[:,None]; c=(C(.36,.075,140) if seed%2 else C(.40,.085,130))*(1-h)+(C(.52,.095,130) if seed%2 else C(.60,.115,118))*h; c=c*np.clip(1.25-.6*d1-.3*d2,.5,1.2)[:,None]; return dict(v=p,f=f,n=nn,c=np.concatenate([srgb(c),np.full((len(p),1),.9)],1),m=np.stack([0*r,np.clip(1.2-d1-.5*d2,0,1),0*r,0*r],1))
def leafclump(seed,n=28,R=.36):
    """tuft of small leaves for the nearer far crowns, axis +z. every leaf is a diamond folded along its midrib (2 triangles): it is 12 m away or more"""
    r=np.random.default_rng(seed); v=[];nn=[];c=[]
    for i in range(n):
        a=r.uniform(0,6.283); e=np.arccos(r.uniform(-.10,1.)); d=np.array([np.sin(e)*np.cos(a),np.sin(e)*np.sin(a),np.cos(e)*.8]); p=d*R*r.uniform(.45,1.05); L=r.uniform(.09,.15); u=d+r.normal(0,.55,3)+[0,0,-.25]; u/=np.linalg.norm(u); s_=np.cross(u,[0,0,1.]+r.normal(0,.5,3)); s_/=np.linalg.norm(s_); up=np.cross(s_,u); up*=np.sign(up@(d+[0,0,.6])+1e-9); w=L*.32
        v.append(np.array([p,p+u*L*.45+s_*w+up*w*.35,p+u*L,p+u*L*.45-s_*w+up*w*.35])); m_=up*.7+d*.5; m_/=np.linalg.norm(m_); nn.append(np.tile(m_,(4,1))); h=r.normal()*6; k=r.uniform(.82,1.14)*(.70+.34*np.clip(np.linalg.norm(p)/R,0,1)); c.append(np.array([C(.40*k,.085,130+h),C(.50*k,.105,125+h),C(.58*k,.115,120+h),C(.50*k,.105,125+h)]))
    v,nn,c=map(np.concatenate,(v,nn,c)); f=np.concatenate([[[4*i,4*i+1,4*i+2],[4*i,4*i+2,4*i+3]] for i in range(n)]); t=np.linalg.norm(v,axis=1)/R; return dict(v=v,f=f,n=nn,c=np.concatenate([srgb(c),np.full((len(v),1),.5)],1),m=np.stack([0*t+.35,np.clip(.25+.75*t,0,1),0*t,0*t],1))
def clumps_on(hp,az,cr,r,per=40):
    """leaf tufts on the surface of crowns: hp = (x,y,z,scale) of the crowns, az = their turn, cr = crown mesh"""
    ok=np.where((cr['v'][:,2]>-.55))[0]; k=np.repeat(np.arange(len(hp)),per*2); j=r.choice(ok,len(k)); a=az[k]; fc=cr['n'][j]; fx=np.cos(a)*fc[:,0]-np.sin(a)*fc[:,1]; fy=np.sin(a)*fc[:,0]+np.cos(a)*fc[:,1]; q0=hp[k,:2]/np.linalg.norm(hp[k,:2],axis=1,keepdims=True); see=(fx*q0[:,0]+fy*q0[:,1])<.30 # the side that faces the scene
    k=k[see];j=j[see];a=a[see]; v=cr['v'][j]; n=cr['n'][j]+r.normal(0,.25,(len(k),3)); c,s=np.cos(a),np.sin(a); rot=lambda q:np.stack([c*q[:,0]-s*q[:,1],s*q[:,0]+c*q[:,1],q[:,2]],1); v,n=rot(v),rot(n); n/=np.linalg.norm(n,axis=1,keepdims=True); S=hp[k,3]; return np.concatenate([hp[k,:3]+v*S[:,None]*.97,(S*r.uniform(.75,1.2,len(k)))[:,None]],1),n,k
def conifer(seed):
    """far conifer: stacked drooping skirts, closed at the top"""
    r=np.random.default_rng(seed); ms=[];col=[]; T=11
    for i in range(T):
        k=i/(T-1); z0=-.75+2.35*k; R=.56*(1-k*.88)*r.uniform(.88,1.12); n=9; a=np.linspace(0,2*np.pi,n*2,endpoint=False)+r.random(); rr=R*np.where(np.arange(n*2)%2==0,1.,.58)*r.uniform(.88,1.12,n*2); lo=np.stack([np.cos(a)*rr,np.sin(a)*rr,np.full(2*n,z0-.22*R)+r.normal(0,.03,2*n)],1); hi=np.array([[0,0,z0+.40*(1-.45*k)]]); v=np.concatenate([lo,hi]); j=np.arange(2*n); f=np.stack([j,np.roll(j,-1),np.full(2*n,2*n)],1); ms.append(M(v,f)); c0=C(.34,.055,150); c1=C(.52,.075,142); col.append(np.concatenate([np.tile(c1*(.75+.35*k),(2*n,1)),(c0*.55)[None]]))
    m=merge(ms); c=np.concatenate(col); N=len(c); return dict(v=m['v'],f=m['f'],n=normals(m),c=np.concatenate([srgb(c),np.full((N,1),.9)],1),m=np.stack([np.zeros(N),np.ones(N)*.9,np.zeros(N),np.zeros(N)],1))
def tree(r,base,H,R,lean=(0,0),nspray=330):
    """trunk and branches as tapered tubes, twigs as instanced sprays"""
    P0=np.asarray(base,float); top=P0+[lean[0],lean[1],H]; t=np.linspace(0,1,14); w=np.stack([np.cumsum(r.normal(0,.035,14)),np.cumsum(r.normal(0,.035,14)),0*t],1)*H*.35; c=P0+(top-P0)*t[:,None]+w; ms=[tube(c,np.interp(t,[0,.06,.5,1],[.17,.115,.07,.02])*H/3.2,9)]; ends=[]
    nb=17
    for i in range(nb):
        k=.30+.68*(i+.5)/nb; p=np.array([np.interp(k,t,c[:,q]) for q in range(3)]); a=i*2.4+r.normal()*.4; L=R*(1.15-.62*abs(k-.52)/.5)*r.uniform(.8,1.1); el=r.uniform(.15,.65)+.5*(k-.4); d=np.array([np.cos(a)*np.cos(el),np.sin(a)*np.cos(el),np.sin(el)]); s=np.linspace(0,1,7); b=p+d*(s[:,None]*L)+np.stack([0*s,0*s,-.18*L*s**2],1)+np.cumsum(r.normal(0,.02*L,(7,3)),0)*s[:,None]; ms.append(tube(b,np.linspace(.035,.008,7)*H/3.2,5)); 
        for q in range(3):
            j=r.integers(2,6); dd=d+r.normal(0,.7,3); dd/=np.linalg.norm(dd); e=b[j]+dd*L*.45; ms.append(tube(np.array([b[j],(b[j]+e)/2+[0,0,.03],e]),np.array([.014,.010,.005])*H/3.2,4)); ends+=[(b[j],e)]
        ends+=[(b[3],b[6])]*2
    I=r.integers(len(ends),size=nspray); q=r.uniform(.15,1.,nspray)[:,None]; A=np.array([ends[i][0] for i in I]);B=np.array([ends[i][1] for i in I]); p=A+(B-A)*q; d=(B-A)/np.linalg.norm(B-A,axis=1,keepdims=True)+r.normal(0,.55,(nspray,3)); d/=np.linalg.norm(d,axis=1,keepdims=True); cc=P0+(top-P0)*.62; e=np.linalg.norm((p-cc)/np.array([R*1.1,R*1.1,H*.42]),axis=1)
    return merge(ms),p,d,e
def trees(P,W,r,defs,hm=None):
    tr=[];pos=[];q=[];tn=[]
    # shrubs along the top of the cliff and behind the mill: sprays growing out of the ground
    sh=[(x+r.normal(0,.12),y+r.normal(0,.12),s) for x,y,s in [(-4.6,3.7,1.1),(-3.9,3.9,.9),(-3.1,4.2,1.0),(-2.5,4.6,.9),(-1.9,5.6,1.0),(-.9,5.9,1.0),(.0,5.4,.95),(.55,4.6,.9),(1.1,4.2,1.0),(1.7,4.4,1.0),(2.3,4.9,1.1),(-5.4,2.9,1.2),(-5.2,1.9,1.),(-3.6,5.2,1.2),(3.2,5.2,1.2),(5.2,2.6,1.1),(5.0,1.2,.9),(-1.4,7.0,1.3),(1.6,6.3,1.3),(-4.9,.2,.9)]]
    for x,y,s in sh:
        n=26; z=max(float(W.bed(np.array([x]),np.array([y]))[0]),float(hm.at(np.array([x]),np.array([y]))[0]) if hm is not None else -9); a=r.uniform(0,6.283,n); e=np.arccos(r.uniform(.12,1.,n)); d=np.stack([np.sin(e)*np.cos(a),np.sin(e)*np.sin(a),np.cos(e)],1); p=np.array([x,y,z-.03])+d*r.uniform(.0,.30,n)[:,None]*s; z_=np.tile([0,0,1.],(n,1)); y_=np.cross(z_,d); y_/=np.linalg.norm(y_,axis=1,keepdims=True)+1e-9; pos.append(np.concatenate([p,(r.uniform(.6,1.0,n)*s)[:,None]],1)); q.append(quat(np.stack([d,y_,np.cross(d,y_)],2))); k=.80*(1+r.normal(0,.09,n)); tn.append(np.stack([k*.95,k,k*.9],1))
    for (x,y,H,R,lx,ly,ns) in defs:
        z=float(W.bed(np.array([x]),np.array([y]))[0])-.1; m,p,d,e=tree(r,(x,y,z),H,R,(lx,ly),ns); tr.append(m); z_=np.tile([0,0,1.],(len(d),1)); y_=np.cross(z_,d); y_/=np.linalg.norm(y_,axis=1,keepdims=True)+1e-9; F=np.stack([d,y_,np.cross(d,y_)],2); pos.append(np.concatenate([p,(r.uniform(.8,1.25,len(p))*H/3.4)[:,None]],1)); q.append(quat(F)); k=np.clip(.40+.62*e,.4,1.05)*(1+r.normal(0,.07,len(p))); tn.append(np.stack([k,k,k],1)*(1+r.normal(0,.04,(len(p),3))))
    pos,q,tn=map(np.concatenate,(pos,q,tn)); w=r.integers(0,2,len(pos))
    far=np.hypot(pos[:,0]+1.,pos[:,1]+6.5)>11.8
    for k in range(4):
        e=(w==k%2)&(far==(k>1)); b=spray(k%2,38,.66) if k<2 else spray(k,21,.66,1.42,2); P.addInst(f'spray{k}','leaf',b,pos[e],q[e],np.clip(tn[e],.2,1.6),.55,True,None); print('spray',k,e.sum(),e.sum()*len(b['f']))
    return merge(tr)
def hills(r,bed):
    """far wooded hills: ground sheet + crowns, low enough to leave the sky open"""
    a=np.radians(np.linspace(-150,150,190)); rd=np.concatenate([[7.6,8.4,9.2,10],np.linspace(11,95,54)]); A,Rd=np.meshgrid(a,rd,indexing='ij'); X=np.sin(A)*Rd;Yy=np.cos(A)*Rd+1.
    def h(x,y,q): az=np.arctan2(x,y); return 2.7*ss(1.75,.95,np.abs(az))-.3+ss(11,17,q)*.4+ss(22,44,q)*(3.2+3.4*fbm(np.stack([az*2.2,0*az,0*az+3],-1),3,4))+ss(52,92,q)*(7.5+9.*fbm(np.stack([az*1.7,0*az+5,0*az],-1),3,8))+1.6*ss(.5,1.25,np.abs(az))*ss(11,20,q)
    h1=h; h=lambda x,y,q:h1(x,y,q)*ss(9.,14.,q)+(bed(np.clip(x,-7.8,7.8),np.clip(y,-7.8,8.8))-.06)*(1-ss(9.,14.,q)); Z=h(X,Yy,Rd); v=np.stack([X,Yy,Z],-1).reshape(-1,3); id=np.arange(len(v)).reshape(A.shape); q=np.stack([id[:-1,:-1],id[:-1,1:],id[1:,1:],id[1:,:-1]],-1).reshape(-1,4); m=M(v,np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]))
    if normals(m)[:,2].mean()<0: m['f']=m['f'][:,::-1]
    n=1650; aa=np.radians(r.uniform(-146,146,n)); u=r.random(n); q=np.where(u<.30,r.uniform(12.5,21,n),np.where(u<.68,r.uniform(24,46,n),r.uniform(56,93,n))); x=np.sin(aa)*q;y=np.cos(aa)*q+1.; s=r.uniform(.7,1.3,n)*np.interp(q,[12,30,60,93],[.95,1.5,2.6,3.6]); return m,np.stack([x,y,h(x,y,q)+s*.75,s],1),h

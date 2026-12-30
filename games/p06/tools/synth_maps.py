"""素材生成器（MapSynth 方式の自作代替）
高さ場 h[m] を1枚だけ設計し、法線・粗さ・遮蔽・色をすべて h から導く。全層シームレス。
出力: assets/tex/<set>_a.webp（色, 縦に層を並べる） <set>_n.webp（灰: nx,ny,rough,height を横に4面）
使い方: python tools/synth_maps.py build|ground [層名...]
"""
import sys, os, numpy as np
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
from PIL import Image
OUT=os.path.join(os.path.dirname(__file__),'..','assets','tex'); os.makedirs(OUT,exist_ok=True)

def oklch(L,C,H):
    a=C*np.cos(np.radians(H)); b=C*np.sin(np.radians(H))
    l=(L+0.3963377774*a+0.2158037573*b)**3; m=(L-0.1055613458*a-0.0638541728*b)**3; s=(L-0.0894841775*a-1.2914855480*b)**3
    return np.stack([4.0767416621*l-3.3077115913*m+0.2309699292*s,-1.2684380046*l+2.6097574011*m-0.3413193965*s,-0.0041960863*l-0.7034186147*m+1.7076147010*s],-1)
def srgb(x):
    x=np.clip(x,0,1); return np.where(x<=.0031308,12.92*x,1.055*x**(1/2.4)-.055)

class S:
    def __init__(s,n,size,seed):
        s.n=n; s.size=size; s.r=np.random.default_rng(seed); g=(np.arange(n)+.5)/n
        s.u,s.v=np.meshgrid(g,g)              # u:右 v:下  0..1
        f=np.fft.fftfreq(n)*n; s.fx,s.fy=np.meshgrid(f,f)
    def noise(s,beta=2.0,lo=1,hi=1e9,ax=1.0,ay=1.0):
        """1/f^beta の周期雑音。ax,ay で方向性"""
        w=np.fft.fft2(s.r.standard_normal((s.n,s.n))); k=np.hypot(s.fx*ax,s.fy*ay)
        k0=np.where(k<1e-6,1,k); m=k0**(-beta/2)*(k0>=lo)*np.exp(-(k0/hi)**2); m[0,0]=0
        x=np.real(np.fft.ifft2(w*m)); return x/x.std()
    def warp(s,img,dx,dy):
        n=s.n; yy,xx=np.mgrid[0:n,0:n].astype(float)
        return ndi.map_coordinates(img,[yy+dy*n,xx+dx*n],order=1,mode='wrap')
    def cells(s,pts,du=0,dv=0):
        t=cKDTree(pts%1.0,boxsize=1.0); q=np.stack([(s.u+du)%1.0,(s.v+dv)%1.0],-1).reshape(-1,2)
        d,i=t.query(q,k=4,workers=-1); p=pts%1.0
        def dl(a): return (a+.5)%1.0-.5
        p0=p[i[:,0]]; e=np.full(len(q),9.)
        for k in range(1,4):
            pk=p[i[:,k]]; e=np.minimum(e,(d[:,k]**2-d[:,0]**2)/(2*np.linalg.norm(dl(pk-p0),axis=1)+1e-9))
        rel=dl(q-p0)
        return e.reshape(s.n,s.n), i[:,0].reshape(s.n,s.n), rel.reshape(s.n,s.n,2)
    def relaxed(s,nx,ny,jit=.75,it=3):
        gx,gy=np.meshgrid(np.arange(nx),np.arange(ny)); off=(gy%2)*.5
        p=np.stack([(gx+off+.5)/nx,(gy+.5)/ny],-1).reshape(-1,2)+(s.r.random((nx*ny,2))-.5)*jit/np.array([nx,ny])
        return p%1.0
    def blur(s,h,m): return ndi.gaussian_filter(h,m/s.size*s.n,mode='wrap')
    def ao(s,h,scales=(.01,.03,.08),k=9.):
        o=np.zeros_like(h)
        for m in scales: o+=np.clip((s.blur(h,m)-h)/m,0,None)
        return np.exp(-k*o/len(scales))
    def normal(s,h):
        d=s.size/s.n; gx=(np.roll(h,-1,1)-np.roll(h,1,1))/(2*d); gy=(np.roll(h,-1,0)-np.roll(h,1,0))/(2*d)
        l=np.sqrt(gx*gx+gy*gy+1); return -gx/l, gy/l
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def dome(e,r): t=np.clip(e/r,0,1); return np.sqrt(np.clip(1-(1-t)**2,0,1))
def pal(ids,seed,L,C,H,n=4096):
    r=np.random.default_rng(seed); f=lambda t:(t[0]+(r.random(n)-.5)*2*t[1])[ids]
    return f(L),f(C),f(H)
def bricks(s,nx,ny,shift=.5,jw=0.0,seed=1):
    """段積み。戻り: 目地までの距離[m], id, 局所座標"""
    r=np.random.default_rng(seed); v=s.v*ny; row=np.floor(v).astype(int); fv=v-row
    edges=[]; 
    for k in range(ny):
        b=(np.arange(nx)+(shift*(k%2)))/nx+(r.random(nx)-.5)*jw/nx; edges.append(np.sort(b%1.0))
    e=np.zeros((s.n,s.n)); ids=np.zeros((s.n,s.n),int); fu=np.zeros((s.n,s.n)); wid=np.zeros((s.n,s.n))
    for k in range(ny):
        m=row==k; b=edges[k]; bb=np.concatenate([[b[-1]-1],b,[b[0]+1]]); u=s.u[m]; j=np.searchsorted(bb,u,side='right')-1
        L,R=bb[j],bb[j+1]; fu[m]=(u-L)/(R-L); wid[m]=R-L; ids[m]=k*nx+(j%nx)
    dx=np.minimum(fu,1-fu)*wid*s.size; dy=np.minimum(fv,1-fv)/ny*s.size
    return dx,dy,ids,fu,fv,wid*s.size,s.size/ny
def rbox(dx,dy,rad):
    qx=np.clip(rad-dx,0,None); qy=np.clip(rad-dy,0,None); return rad-np.hypot(qx,qy)

# ---- 建材 512px ----
def plaster(s):
    h=.0035*s.noise(2.6,2,40)+.0009*s.noise(1.2,20,200); t=s.noise(2.4,3,60,1,2.2); h+=.0022*ss(.3,1.6,t)
    c=oklch(.86+.022*s.noise(2.6,1,12)-.03*ss(.8,2.2,s.noise(2.2,3,60)),.012+0*h,75+0*h); return h,c,.88+.03*s.noise(1.6,4,90)
def ashlar(s):
    dx,dy,i,fu,fv,w,hh=bricks(s,4,6,.5,.35,3); e=rbox(dx-.006,dy-.006,.022)
    n=s.noise(1.9,4,120); b=ss(0,.016,e); h=b*.016+.0016*n*b+.0012*s.noise(1.0,40,240)+(1-b)*.001*s.noise(1,30,240)
    L,C,H=pal(i,5,(.82,.034),(.030,.008),(78,5)); L=L+.018*n-.07*(1-b); return h,oklch(L,C,H),.84+.04*n-.02*b
def rubble(s):
    p=s.relaxed(6,8,.9); du,dv=.012*s.noise(2.4,2,14),.012*s.noise(2.4,2,14); e,i,rel=s.cells(p,du,dv); e=e*s.size
    r=np.random.default_rng(8); tx,ty=(r.random((2,4096))-.5)*.10; d=dome(e-.008,.05); n=s.noise(2.0,4,120)
    h=d*.032+(tx[i]*rel[...,0]+ty[i]*rel[...,1])*s.size*d+.0024*n*d; L,C,H=pal(i,9,(.70,.075),(.030,.014),(74,8)); m=1-ss(0,.02,e)
    return h,oklch(L+.025*n-.13*m,C,H),.86+.03*n
def timber(s):
    g=s.noise(1.9,2,150,.030,1); g2=s.noise(2.4,2,24,.08,1); ring=np.sin(2*np.pi*(s.u*7+.35*s.noise(2.6,1,6,.25,1)))
    cr=ss(2.0,3.0,s.noise(1.9,3,60,.045,1)); h=.00045*g+.0009*g2+.0004*ring-.0020*cr
    return h,oklch(.68+.020*g+.022*ring-.10*cr,.052+.005*g2,62-3*g2),.72+.04*g+.1*cr
def planks(s):
    n=5; x=s.u*n; k=np.floor(x).astype(int); f=x-k; e=np.minimum(f,1-f)/n*s.size; g=s.noise(1.6,2,220,.035,1); r=np.random.default_rng(4); o=r.random(n)
    ring=np.sin(2*np.pi*(f*2.4+o[k]*7+.5*s.noise(2.6,1,6,.25,1))); b=ss(0,.007,e); h=b*.007+.0005*g+.0005*ring
    return h,oklch(.70+.05*(o[k]-.5)+.02*g+.02*ring-.22*(1-b),.045,64-6*(o[k]-.5)),.70+.05*g+.1*(1-b)
def clay(s):
    n=s.noise(2.0,3,140); sp=ss(1.6,2.6,s.noise(1.0,24,120)); h=.0010*n+.0008*s.noise(1,40,240)-.0012*sp
    return h,oklch(.78+.030*n+.02*s.noise(2.6,1,5)-.09*sp,.03+0*n,52+5*s.noise(2.5,1,6)),.80+.05*n
def rooftile(s):
    nx,ny=8,6; x=s.u*nx; v=s.v*ny; row=np.floor(v).astype(int); fv=v-row; k=np.floor(x).astype(int); f=x-k
    barrel=np.abs(np.sin(np.pi*f))**.8; r=np.random.default_rng(6); id_=(row*nx+k)%4096; lift=(r.random(4096)*.012)[id_]
    h=.055*barrel+.045*fv+lift*fv+.0012*s.noise(1.8,4,140); L,C,H=pal(id_,7,(.78,.07),(.03,.01),(50,8)); sh=ss(.0,.16,fv)*ss(0,.12,np.minimum(f,1-f))
    return h,oklch(L+.02*s.noise(2.2,3,60)-.20*(1-sh),C,H),.80+.04*s.noise(1.8,4,120)
def brick(s):
    dx,dy,i,*_=bricks(s,4,12,.5,.05,3); e=rbox(dx-.004,dy-.004,.010); b=ss(0,.008,e); n=s.noise(1.9,4,140); h=b*.009+.0011*n
    L,C,H=pal(i,5,(.70,.07),(.045,.012),(46,7)); m=oklch(.80+0*h,.015+0*h,75+0*h); c=oklch(L+.03*n,C,H); return h,c*b[...,None]+m*(1-b[...,None]),.86+.03*n
def cloth(s):
    n=64; a=np.sin(2*np.pi*s.u*n); b=np.sin(2*np.pi*s.v*n); ck=(np.floor(s.u*n*2)+np.floor(s.v*n*2))%2; h=.0006*np.where(ck>0,np.abs(a),np.abs(b))+.0025*s.noise(3,1,6)
    return h,oklch(.88+.02*np.where(ck>0,np.abs(a),np.abs(b))+.012*s.noise(1.6,4,90),.008+0*h,80+0*h),.92+0*h
def metal(s):
    p=s.relaxed(13,13,.8); e,i,rel=s.cells(p); d=np.hypot(rel[...,0],rel[...,1])*s.size; h=.10*d*d+.0004*s.noise(1.6,4,160); pt=.45*ss(1.,2.4,s.noise(2.2,2,50))
    return h,oklch(.86-.10*pt+.02*s.noise(1.4,8,200),.02+.01*pt,80-10*pt),.34+.20*pt+.03*s.noise(1.4,8,200)
def wicker(s):
    n=10; x=s.u*n; y=s.v*n*2; ck=(np.floor(x)+np.floor(y))%2; fy=y-np.floor(y); fx=x-np.floor(x); a=np.sin(np.pi*fy); w=np.where(ck>0,np.sin(np.pi*fx),-np.sin(np.pi*fx))
    h=.005*a+.005*w*a+.0004*s.noise(1.5,6,200,.2,1); return h,oklch(.66+.10*(a*.5+.5*w*a)+.02*s.noise(1.5,6,200,.2,1),.07+0*h,70+0*h),.78+0*h
def sandfine(s):
    n=s.noise(1.0,30,250); h=.0010*n+.004*s.noise(3,1,8); sp=ss(2.0,3.0,s.noise(.3,60,256))
    return h,oklch(.86+.022*n+.05*sp,.045,80+0*h),.90-.35*sp
def hay(s):
    a=s.noise(1.1,6,230,1,.06); b=s.warp(s.noise(1.1,6,230,1,.08),.06*np.sin(2*np.pi*s.v),0*s.u); h=.004*np.maximum(a,b)
    return h,oklch(.76+.05*a+.05*b,.085,86+3*a),.88+0*h
def smooth(s):
    n=s.noise(2.2,3,120); return .0002*n,oklch(.90+.006*n,.004+0*n,75+0*n),.60+.03*n
def leaf(s):
    n=s.noise(2.0,3,120); a=np.abs(((s.u*6+s.v*3)%1)-.5); h=.0015*ss(0,.12,a)+.0006*n; return h,oklch(.84+.03*n-.06*(1-ss(0,.12,a)),.02+0*n,125+0*n),.62+.04*n
def scallop(s):
    nx,ny=8,10; best=np.full((s.n,s.n),-1.); ids=np.zeros((s.n,s.n),int); edge=np.zeros((s.n,s.n))
    for o in range(-1,3):
        v=s.v*ny; row=np.floor(v).astype(int)-o; x=s.u*nx+.5*(row%2); k=np.floor(x); fx=x-k-.5; fy=v-row; ins=(np.hypot(fx/.5,(fy-.9)/1.05*1.0)<1)&(fy>=0)&(fy<2.0); z=np.where(ins,fy,-1)
        z=np.where(ins,row+10,-1); m=z>best; m=ins&(row>=0-9)&((best<0)|(row<best-10)); best=np.where(m,row+10,best); ids=np.where(m,((row%ny)*nx+k%nx).astype(int),ids); edge=np.where(m,1-np.hypot(fx/.5,(fy-.9)/1.05),edge)
    h=.012*ss(0,.25,edge)+.004*edge+.0008*s.noise(1.8,4,140); L,C,H=pal(ids,7,(.80,.07),(.03,.012),(180,16)); return h,oklch(L+.02*s.noise(2.2,3,60)-.2*(1-ss(0,.12,edge)),C,H),.42+.06*s.noise(1.8,4,120)

def hair(s):
    g=s.noise(1.5,6,200,.012,1); g2=s.noise(2.2,2,26,.03,1); h=.00016*g+.00035*g2; return h,oklch(.93+.020*g+.030*g2,.010+0*g,75+0*g),.55+.04*g
def fur(s):
    w=.03*s.noise(2.4,1,6); g=s.warp(s.noise(1.2,10,220,.16,1),w,w*0); g2=s.warp(s.noise(1.8,3,40,.3,1),w,w*0); h=.00040*g+.0008*g2; return h,oklch(.93+.020*g+.018*g2,.010+0*g,78+0*g),.86+.03*g
def rockb(s):
    n=s.noise(2.6,1,60); f=s.noise(1.4,30,300); st=s.noise(3.0,1,14,1,.22); p=s.relaxed(4,5,1.0); e,i,rel=s.cells(p,.05*s.noise(2.6,1,14),.05*s.noise(2.6,1,14)); e*=s.size; cr=ss(0,.05,e); L,C,H=pal(i,6,(.86,.018),(.032,.006),(74,5))
    return .020*n+.0010*f+.010*st+.018*cr,oklch(L+.018*st+.016*n+.010*f-.10*(1-cr),C,H-2*st),.88+.02*n
BUILD=[('plaster',2.4,plaster),('ashlar',2.4,ashlar),('rubble',2.0,rubble),('timber',1.0,timber),('planks',1.0,planks),('clay',1.0,clay),('rooftile',2.0,rooftile),('brick',1.0,brick),
 ('cloth',.6,cloth),('metal',1.0,metal),('wicker',.5,wicker),('sandfine',1.0,sandfine),('hay',.8,hay),('smooth',1.0,smooth),('leaf',.5,leaf),('scallop',2.0,scallop),('rockb',3.0,rockb),('hair',.35,hair),('fur',.4,fur)]

# ---- 地面 1024px ----
def joint_fill(s,h,b,depth): return h
def cobble(s):
    p=s.relaxed(15,17,.85); du,dv=.0045*s.noise(2.4,3,20),.0045*s.noise(2.4,3,20); e,i,rel=s.cells(p,du,dv); e*=s.size
    r=np.random.default_rng(11); tx,ty=(r.random((2,4096))-.5)*.16; up=(r.random(4096)-.5)*.014; n=s.noise(2.0,6,300); fine=s.noise(.9,60,500)
    d=dome(e-.007,.055); h=d*.040+d*(up[i]+(tx[i]*rel[...,0]+ty[i]*rel[...,1])*s.size)+.0016*n*d+.0005*fine
    fill=.009+.0025*s.noise(2.2,4,60)+.0008*fine; m=ss(-.002,.003,h-fill); h=np.maximum(h,fill)
    L,C,H=pal(i,12,(.655,.075),(.030,.013),(73,9)); top=ss(.03,.05,h); st=oklch(L+.022*n+.035*top+.012*fine,C,H); sd=oklch(.60+.02*fine+.02*n,.050+0*n,76+0*n)
    return h,sd*(1-m[...,None])+st*m[...,None],.90-.16*top*m+.03*n
def setts(s):
    dx,dy,i,fu,fv,w,hh=bricks(s,16,20,.5,.42,13); e=rbox(dx-.006,dy-.006,.028); n=s.noise(2.0,6,300); fine=s.noise(.9,60,500); r=np.random.default_rng(14); tx,ty=(r.random((2,4096))-.5)*.07; up=(r.random(4096)-.5)*.008
    b=dome(e,.030); h=b*.022+b*(up[i]+tx[i]*(fu-.5)*w+ty[i]*(fv-.5)*hh)+.0012*n*b+.0005*fine; fill=.007+.002*s.noise(2.2,4,60)+.0008*fine; m=ss(-.002,.003,h-fill); h=np.maximum(h,fill)
    L,C,H=pal(i,15,(.73,.06),(.034,.012),(75,7)); top=ss(.018,.028,h); st=oklch(L+.02*n+.02*top+.01*fine,C,H); sd=oklch(.62+.02*fine,.05+0*n,78+0*n)
    return h,sd*(1-m[...,None])+st*m[...,None],.88-.20*top*m+.03*n
def grass(s):
    a=s.noise(1.2,20,420,1,.5); b=s.noise(1.2,20,420,.5,1); c=s.noise(2.4,2,24); f=np.maximum(a,b); h=.012*f+.012*c
    L=.47+.045*f+.035*c; return h,oklch(L,.085+.012*c,122-7*c+4*a),.94+0*h
def sand(s):
    wr=.055*s.noise(2.8,1,5); ph=2*np.pi*(s.v*22+s.u*0+wr*9); x=(ph/(2*np.pi))%1; rip=np.where(x<.72,x/.72,(1-x)/.28); amp=.55+.45*ss(-1.2,1,s.noise(3,1,3)); rip=s.blur(rip,.012)
    n=s.noise(1.0,60,500); h=.026*rip*amp+.0009*n+.05*s.noise(3.2,1,3)*.35; sp=ss(2.4,3.2,s.noise(.2,120,520))
    return h,oklch(.80+.030*rip*amp+.012*n+.05*sp,.066+0*n,79-2*rip),.92-.4*sp
def rock(s):
    v=s.v+.03*s.noise(2.6,1,8); st=np.zeros((s.n,s.n)); r=np.random.default_rng(3)
    for k in range(1,9): st+=np.sin(2*np.pi*(v*k*3+r.random()))/k
    st/=st.std(); p=s.relaxed(5,14,1.0); e,i,rel=s.cells(p,.03*s.noise(2.4,2,20),.03*s.noise(2.4,2,20)); e*=s.size; n=s.noise(2.1,3,300); r2=np.random.default_rng(5); up=(r2.random(4096)-.5)*.16; tx,ty=(r2.random((2,4096))-.5)*.5
    cr=ss(0,.09,e)*.55+.45; h=up[i]*cr+(tx[i]*rel[...,0]+ty[i]*rel[...,1])*s.size*cr*.5+.03*st+.022*n+.05*cr; h=.7*h+.3*np.round(h/.05)*.05; L,C,H=pal(i,6,(.70,.035),(.05,.012),(68,8))
    return h,oklch(L+.025*st+.02*n-.10*(1-cr)*.7,C,H-3*st),.90+.02*n
def flags(s):
    p=s.relaxed(6,7,.7); e,i,rel=s.cells(p,.004*s.noise(2.4,3,20),.004*s.noise(2.4,3,20)); e*=s.size; n=s.noise(2.0,6,300); fine=s.noise(.9,60,500); r=np.random.default_rng(21); up=(r.random(4096)-.5)*.010; tx,ty=(r.random((2,4096))-.5)*.03
    b=ss(.006,.030,e); h=b*(.022+up[i]+(tx[i]*rel[...,0]+ty[i]*rel[...,1])*s.size)+.0020*n*b+.0005*fine; fill=.006+.002*s.noise(2.2,4,60)+.0008*fine; m=ss(-.002,.003,h-fill); h=np.maximum(h,fill)
    L,C,H=pal(i,22,(.76,.045),(.036,.010),(77,7)); st=oklch(L+.025*n+.01*fine,C,H); gr=oklch(.58+.03*fine,.055+0*n,82+0*n); return h,gr*(1-m[...,None])+st*m[...,None],.86-.10*m+.03*n
GROUND=[('cobble',3.0,cobble),('setts',3.2,setts),('grass',3.0,grass),('sand',5.0,sand),('rock',6.0,rock),('flags',4.0,flags)]

def layer(a):
        name,k,n=a; nm,size,fn=(BUILD if name=='build' else GROUND)[k]
        s=S(n,size,100+k); h,c,r=fn(s)
        if nm=='rockb': c=np.clip(c*1.45,0,1)
        ao=s.ao(h,tuple(size*x for x in(.004,.012,.03)),7.); nx,ny=s.normal(h)
        c=np.clip(c,0,1)*(.45+.55*ao[...,None]); r=np.clip(r+.10*(1-ao),.12,1); lo,hi=np.percentile(h,[.5,99.5]); hh=np.clip((h-lo)/(hi-lo+1e-9),0,1)
        return (srgb(c)*255+.5).astype('uint8'),np.concatenate([np.clip(nx*.5+.5,0,1),np.clip(ny*.5+.5,0,1),r,hh],1),f"{nm} mean {srgb(c).mean((0,1)).round(2)} h {hi-lo:.4f}"
def run(name,defs,n,only):
    from multiprocessing import Pool
    with Pool(4) as p: o=p.map(layer,[(name,k,n) for k in range(len(defs))],1)
    al=[x[0] for x in o]; nr=[x[1] for x in o]; print('\n'.join(x[2] for x in o))
    import glob; [os.remove(f) for f in glob.glob(f'{OUT}/{name}_*.webp')]
    ch=8 if name=='build' else 2; tot=0   # iPad の画像・canvas の面積上限(約1600万画素)を超えないよう分割する
    for c in range(0,len(al),ch):
        A=np.concatenate(al[c:c+ch],0); N=(np.concatenate(nr[c:c+ch],0)*255+.5).astype('uint8'); fa,fn=f'{OUT}/{name}_a{c//ch}.webp',f'{OUT}/{name}_n{c//ch}.webp'
        Image.fromarray(A).save(fa,quality=80,method=4); Image.fromarray(N).convert('L').save(fn,quality=(46 if name=='build' else 38),method=4); tot+=os.path.getsize(fa)+os.path.getsize(fn)
    print(name,'total',tot//1024,'KB')
if __name__=='__main__':
    if sys.argv[1]=='build': run('build',BUILD,512,None)
    else: run('ground',GROUND,1024,None)

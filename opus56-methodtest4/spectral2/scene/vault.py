"""宝物庫: 石造りの半円筒天井、貝殻の壁龕、宝箱、台座、オパールの盆。すべて立体メッシュ、素材色は OKLCH 宣言"""
from common import *
import cv2,room,ornament as orn
from room import rounded_box,candle,extrude_path
from ornament import ss,noise
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as gf
SUN_EL=50.0;SUND=np.array([np.cos(np.radians(SUN_EL)),-np.sin(np.radians(SUN_EL)),0.0])
W2=2.20;ZB=-2.10;ZF=3.80;YS=2.30      # 半幅、奥壁、手前壁、天井の起点
NX,NR,NS=-0.40,0.80,1.24      # 壁龕の中心x、半径、アーチの起点の高さ
PED=np.array([-0.40,0,-1.18]);CH=np.array([-1.18,0,-0.52]);CHY=28.0;PL=np.array([1.47,0,-0.22])
AL=[(-1.76,0.27),(0.90,0.30),(1.70,0.30)]      # 棚のある小さなアーチ(中心x, 半幅)
# ---------- 文様 ----------
def ashlar(name,base,n=2048,rows=8,seed=2,mort=0.010):
    """切石積み。1枚 = 2.4 m 四方。石ごとの色の差、面のあばた、角の欠け"""
    r=np.random.default_rng(seed);y,x=np.mgrid[0:n,0:n]/n;L=np.zeros((n,n));C=np.zeros((n,n));H=np.zeros((n,n));E=np.zeros((n,n));k=n//rows;wx=(noise(n,n,1.2,seed+1)-.5)*0.004;wy=(noise(n,n,1.2,seed+2)-.5)*0.004
    for j in range(rows):
        m=r.integers(3,5);c=np.sort((np.arange(m)+r.uniform(-.18,.18,m)+(j%2)*.5)/m%1);sl=slice(j*k,(j+1)*k);X=(x[sl]+wx[sl])%1;Y=(y[sl]+wy[sl]-j/rows)*rows;i=np.searchsorted(c,X)%m;d=np.min(np.abs((X[...,None]-c+.5)%1-.5),-1)*rows;d=np.minimum(d,np.minimum(Y,1-Y));t=r.normal(size=(m,3));L[sl]=t[i,0];C[sl]=t[i,1];H[sl]=t[i,2];E[sl]=d
    f=noise(n,n,.55,seed+3);g=noise(n,n,1.7,seed+4);e=E+0.030*(f-.5);gap=1-ss(mort*rows*.35,mort*rows*.9,e);img=oklch(np.clip(base[0]*(1+0.055*L)*(0.80+0.24*f+0.17*g)*(1-0.20*gap),.05,.95),base[1]*(1+0.18*C),base[2]+5*H);write_img(img,name)
    write_img(np.clip(0.5+0.40*ss(0,.10,e)-0.35*gap+0.10*(f-.5)+0.14*(g-.5)-0.22*ss(.70,.80,noise(n,n,.8,seed+6)),0,1),name+'_b');return f'data/{name}.tex',f'data/{name}_b.tex'
def vein(n,seed,s=1.0):
    a=noise(n,n,1.5,seed)-.5;b=noise(n,n,1.9,seed+1)-.5;return np.exp(-(np.abs(a+.55*b)/(.012*s))**.8)+.55*np.exp(-(np.abs(b+.35*(noise(n,n,1.1,seed+2)-.5))/(.007*s))**.8)
def marble_floor(name,n=2048):
    """象牙色の大理石 + 深緑の蛇紋岩の市松、交点に白い菱形。1枚=0.88 m"""
    y,x=np.mgrid[0:n,0:n]/n*2;i=np.floor(x);j=np.floor(y);fx,fy=x-i,y-j;d=((i+j)%2)>0;va,vb=vein(n,3),vein(n,9,1.4);nn=noise(n,n,1.5,21);t=np.random.default_rng(4).normal(size=(2,2))[i.astype(int),j.astype(int)]
    A=oklch(np.clip(.735+.025*t+.06*(nn-.5)-.13*np.clip(va,0,1),0,1),.020+.010*np.clip(va,0,1),82+0*x);B=oklch(np.clip(.300+.02*t+.10*(nn-.5)+.22*np.clip(vb,0,1),0,1),.042-.012*np.clip(vb,0,1),168+0*x);c=np.where(d[...,None],B,A)
    q=np.abs(np.where(fx>.5,fx-1,fx))+np.abs(np.where(fy>.5,fy-1,fy));dia=q<.185;c=np.where(dia[...,None],oklch(np.clip(.52+.10*(nn-.5)-.10*np.clip(va,0,1),0,1),.085,28+0*x),c);e=np.minimum(np.minimum(np.minimum(fx,1-fx),np.minimum(fy,1-fy))*1.0+(q<.185)*9,np.abs(q-.185)*.8);gap=np.exp(-(e/.0050)**2);c=c*(1-.55*gap[...,None])
    write_img(c,name);write_img(np.clip(.6-.5*gap+.03*(nn-.5),0,1),name+'_b');write_img(np.clip(.80+.20*noise(n,n,1.2,33)+.25*gap,0,1)*.9,name+'_r');return [f'data/{name}{q}.tex' for q in ('','_b','_r')]
def star_tile(name,n=1024):
    """壁龕の内張り: 瑠璃色の漆喰に金の星。1枚=0.24 m"""
    c=orn.Canvas(n,n,1.0,1.0);a=np.arange(17)*np.pi/8;r=np.where(np.arange(17)%2==0,.105,.036);P=np.stack([r*np.sin(a),r*np.cos(a)],1);c.poly(P,1.0,False,True);m=np.clip(c.out(),0,1);nn=noise(n,n,1.0,5);g=noise(n,n,.6,6);write_img(oklch(np.clip(.300+.09*(nn-.5)+.04*(g-.5)+(.72-.30)*m,0,1),.090+(.105-.090)*m,262+(82-262)*m),name);write_img(np.clip(.4+.35*m+.12*(g-.5),0,1),name+'_b');return f'data/{name}.tex',f'data/{name}_b.tex'
def coin_bump(name,n=512):
    y,x=np.mgrid[0:n,0:n]/n*2-1;r=np.hypot(x,y);a=np.arctan2(y,x);h=.35+.30*ss(.86,.90,r)*(1-ss(.985,1,r))+.22*np.exp(-((r-.76)/.05)**2)*(.5+.5*np.cos(a*36))
    k=(np.abs(x)<.36);cr=k&(y<-.02)&(y>-.24);sp=np.zeros_like(x)
    for c0,hh in ((-.33,.26),(0,.36),(.33,.26)): sp=np.maximum(sp,(np.abs(x-c0)<.12*(1-(y+.02)/hh).clip(0,1))&(y>=-.03)&(y<hh))
    e=np.maximum(cr,sp).astype(float)+(np.hypot(x,y-.42)<.05)+(np.hypot(x-.33,y-.30)<.045)+(np.hypot(x+.33,y-.30)<.045);h=h+.32*np.clip(e,0,1);write_img(np.clip(cv2.GaussianBlur(h.astype(np.float32),(0,0),2.2)+.05*(noise(n,n,.8,3)-.5),0,1),name);return f'data/{name}.tex'
# ---------- 形の道具 ----------
def arch_pts(xc,hw,ys,n=40,z=0.0,lo=0.0): t=np.linspace(0,np.pi,n);return np.vstack([[[xc+hw,lo,z]],np.stack([xc+hw*np.cos(t),ys+hw*np.sin(t),0*t+z],1),[[xc-hw,lo,z]]])
def sweep(prof,path,nrm_):
    """断面 prof[(外側へ, 手前へ)] を平面内の折れ線 path に沿って押し出す。nrm_: 平面の法線(手前)"""
    p=np.asarray(path,float);nz=nrm(nrm_);t=nrm(np.gradient(p,axis=0));o=nrm(np.cross(nz,t))*-1;q=np.asarray(prof,float);k=len(q)-1;m=len(p)-1
    def f(U,V): i=np.rint(U*m).astype(int);j=np.rint(V*k).astype(int);return p[i]+o[i]*q[j,0][...,None]+nz*q[j,1][...,None]
    g=grid(m,k,f);g.UV=np.stack([np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))][np.rint(g.UV[:,0]*m).astype(int)]*.42,g.UV[:,1]*.10+.03],1);return g
def lathe_uv(pr,n,t=(0,0,0),k=0.42):
    m=lathe(pr,n).split(30);R=max(p[0] for p in pr);U=np.stack([m.UV[:,0]*2*np.pi*R*k,m.P[:,1]*k],1);f=np.abs(m.N[m.F].mean(1)[:,1])>.75;i=np.unique(m.F[f]);U[i]=m.P[i][:,[0,2]]*k+.5;m.UV=U;return m.xf(t=t)      # 上を向いた面は真上から貼る
def boxuv(m,k=1.0): m.UV=np.stack([m.P[:,0]*k+m.P[:,2]*k*.7,m.P[:,1]*k+m.P[:,2]*k*.3],1);return m
def quad(c,to,w,h): z=nrm(np.array(to,float)-np.array(c));x=nrm(np.cross([0,1,0],z));y=np.cross(z,x);c=np.array(c,float);return Mesh([c-x*w-y*h,c+x*w-y*h,c+x*w+y*h,c-x*w+y*h],[[0,1,2],[0,2,3]])
def tr(m,yaw,c): return m.xf(M=rotm([0,1,0],yaw),t=c)
def flatjoin(L): return join([Mesh(m.P,m.F,m.N) for m in L])
# ---------- 珠を落として転がし、すき間なく積む ----------
class Pile:
    """1粒ずつ落とし、触れた粒と地面の高さ場の上を低い方へ転がして落ち着かせる。めり込みは作らない"""
    def __init__(s,ground,inside,rmax=0.009): s.g,s.i,s.c=ground,inside,2.05*rmax;s.P=[];s.R=[];s.H={}
    def near(s,x,z): a,b=int(np.floor(x/s.c)),int(np.floor(z/s.c));return [k for i in (-1,0,1) for j in (-1,0,1) for k in s.H.get((a+i,b+j),())]
    def h(s,x,z,r,N):
        y=s.g(x,z)+r
        for k in N:
            q=s.P[k];d2=(q[0]-x)**2+(q[2]-z)**2;R=(s.R[k]+r)**2
            if d2<R: y=max(y,q[1]+np.sqrt(R-d2))
        return y
    def drop(s,x,z,r,it=70):
        st=r*.7;N=s.near(x,z);y=s.h(x,z,r,N);cx,cz=x,z
        for _ in range(it):
            b=None
            for k in range(8):
                a=k*np.pi/4;u,v=x+st*np.cos(a),z+st*np.sin(a)
                if not s.i(u,v,r): continue
                q=s.h(u,v,r,N)
                if q<y-1e-7 and (b is None or q<b[0]): b=(q,u,v)
            if b is None:
                st*=.5
                if st<r*.03: break
            else:
                y,x,z=b
                if abs(x-cx)+abs(z-cz)>s.c*.4: N=s.near(x,z);cx,cz=x,z;y=s.h(x,z,r,N)
        s.P.append((x,y,z));s.R.append(r);s.H.setdefault((int(np.floor(x/s.c)),int(np.floor(z/s.c))),[]).append(len(s.P)-1);return len(s.P)-1
DN=dict(p_white=385,p_rose=398,p_green=318,p_gold=345,p_dark=330)      # 真珠層の板厚[nm]
def spheres(P,R,nu,nv,sq=None,seed=0,dnm=None,dv=.045):
    """粒をまとめて1つのメッシュに。わずかにいびつにし、向きも変える"""
    b=sphere([0,0,0],1.0,nu,nv);q=np.random.default_rng(seed);out=[]
    for p,r in zip(P,R): e=q.normal(size=3)*(.012 if sq is None else sq);m=Mesh(b.P*(1+e)*r+p,b.F,nrm(b.N/(1+e)));m.C=None if dnm is None else np.full((len(b.P),3),dnm*(1+dv*np.clip(q.normal(),-2,2)));out.append(m)
    return join(out)
def strand(path,r,gap=1.02,rj=.03,seed=0):
    """糸に通した珠: 曲線に沿って、隣の珠との直線距離が珠の直径になる所へ順に置く(曲がり角でも食い込まない)"""
    p=np.asarray(path,float);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];t=np.linspace(0,L[-1],int(L[-1]/r*40)+2);q=np.stack([np.interp(t,L,p[:,k]) for k in range(3)],1);d=2*r*gap;i=0;C=[q[0]]
    while True:
        w=np.linalg.norm(q[i:i+400]-q[i],axis=1)>=d
        if not w.any(): break
        i+=int(w.argmax());C.append(q[i])
    return np.array(C),r*(1+np.clip(rj*np.random.default_rng(seed).normal(size=len(C)),-1.2*rj,gap-1))
# ---------- 材質 ----------
def nacre(s,n,lch,dnm,**k): s.mat(n,**{**dict(type='nacre',lch=lch,dnm=dnm,rough=.18,nrough=.40,jit=.055,nlay=140,dvar=.030,gs=.0050),**k})
def opal(s,n,lch,dnm,**k): s.mat(n,**{**dict(type='opal',lch=lch,dnm=dnm,rough=.055,tilt=.30,dvar=.05,gs=.0040,sub=.35,dep=.0003,mos=.11,mub=.008,rods=.35,lam=.00018,lamt=.035),**k})
def shell_tex(n,h=512,w=1024):
    """黒蝶貝の内側の地: 中央は銀白、縁へ向かって緑がかった黒へ。境目は放射状に乱れる"""
    q=np.random.default_rng(5);u=np.linspace(0,1,w,endpoint=False);V=np.linspace(0,1,h)[:,None];f=lambda ks,a:sum(a/np.sqrt(k)*np.sin(2*np.pi*k*u+q.uniform(0,6.28)) for k in ks);e=V+(f((2,3,5,8,13),.05)+f((29,47,71,113),.09))*V**2;t=np.clip((e-.34)/.62,0,1);t=t*t*(3-2*t)
    write_img(oklch(np.clip(.715-.050*np.sin(9*V+f((1,2),1.))*V-.36*t,.2,.9),.014+.022*t,225-40*t+0*u),n)
def materials(s):
    m=s.mat;t,b=ashlar('ashlar',(.50,.012,250),rows=10,mort=.0045);m('stone',type='princ',tex=t,bump=b,bumph=.0060,rough=.72,f0=.03);t,b=ashlar('ashlar2',(.70,.012,95),rows=4,seed=9,mort=.003);m('dress_stone',type='princ',tex=t,bump=b,bumph=.0030,rough=.55,f0=.035)
    t,b,r=marble_floor('mfloor');m('floor',type='princ',tex=t,bump=b,bumph=.00025,rtex=r,rough=.36,f0=.045);t,b=star_tile('stars');m('stars',type='princ',tex=t,bump=b,bumph=.0008,rough=.52,f0=.025)
    m('brass',type='cond',n='n_brass',k='k_brass',rough=.26);m('goldp',type='cond',n='n_au',k='k_au',rough=.24);m('goldr',type='cond',n='n_au',k='k_au',rough=.36);m('silver',type='cond',n='n_ag',k='k_ag',rough=.20);m('iron',type='princ',lch=(.27,.012,265),rough=.42,f0=.22,spec=(.75,.015,260));m('coin',type='cond',n='n_au',k='k_au',rough=.30,bump=coin_bump('coinb'),bumph=.0010)
    t,b=orn.wood('oak',(.330,.060,50),planks=5,seed=4,seam=.75);m('oak',type='princ',tex=t,bump=b,bumph=.0012,rough=.42,f0=.045);t,b=orn.velvet('velvet',(.200,.070,292));m('velvet',type='princ',tex=t,bump=b,bumph=.00006,rough=.9,f0=0,sheen=.32,sheenlch=(.50,.10,295),sheenr=.30);m('lining',type='princ',lch=(.30,.105,18),rough=.9,f0=0,sheen=.4,sheenlch=(.6,.12,18),sheenr=.35)
    m('wax',type='sss',lch=(.93,.035,85),mfp=.0022,rough=.42,f0=.035);m('wick',type='princ',lch=(.16,.01,50),rough=.9,f0=0);m('flame',type='emit',emit='flame',lum=1500,photon=1,vcol=1);m('marble',type='princ',tex='data/mwhite.tex',rough=.26,f0=.045)
    n=1024;v=vein(n,41,1.5);g=noise(n,n,1.7,44);write_img(oklch(np.clip(.80+.05*(g-.5)-.16*np.clip(v,0,1),0,1),.014+.010*np.clip(v,0,1),75+0*v),'mwhite')
    Q=dict(rough=.11,nrough=.31);nacre(s,'p_white',(.835,.024,85),385,**Q);nacre(s,'p_rose',(.81,.034,40),398,**Q);nacre(s,'p_green',(.80,.024,110),318,**Q);nacre(s,'p_gold',(.72,.085,82),345,**Q);nacre(s,'p_dark',(.33,.022,170),330,dvar=.09,gs=.007,**Q)
    nacre(s,'concha',(.60,.014,230),378,jit=.018,nlay=220,dvar=.18,gs=.080,rough=.24,nrough=.46);nacre(s,'shell',(.46,.022,215),376,jit=.020,nlay=240,dvar=.030,gs=.009,rough=.20,nrough=.36);shell_tex('shell_t');nacre(s,'shell_in',(.7,.012,220),376,jit=.020,nlay=240,dvar=.040,gs=.010,rough=.16,nrough=.33,tex='data/shell_t.tex')
    opal(s,'egg',(.145,.022,262),292,gs=.034,sub=.45,dep=.0025,lam=.0013,tilt=.30,dvar=.07,mub=.005,mos=.13)
    opal(s,'o_black',(.17,.020,265),302);opal(s,'o_white',(.50,.020,85),300,gs=.0078,sub=.30,mub=.002,tilt=.22,mos=.16,dvar=.085,lam=.0010,lamt=.07,rods=.6);opal(s,'o_sea',(.20,.030,240),238,gs=.0050);opal(s,'o_harl',(.18,.018,270),318,gs=.0058,sub=.08,lam=.00028);opal(s,'o_pin',(.60,.024,95),282,gs=.0014,sub=.2,dep=.0004);opal(s,'o_hand',(.15,.018,262),304,gs=.0078,sub=.40,lam=.00032,dep=.0006,tilt=.32,dvar=.06)
# ---------- 部屋 ----------
def shell_room(s):
    F=[[0,2,1],[0,3,2]];s.mesh('floor',Mesh([[-3,0,-3.4],[3,0,-3.4],[3,0,4.2],[-3,0,4.2]],F,None,np.array([[-3,-3.4],[3,-3.4],[3,4.2],[-3,4.2]])/.88),'floor',flat=True)
    # 奥壁: 開口(壁龕と3つの小アーチ)を抜く
    ops=sorted([(NX,NR,NS)]+[(x,w,1.52) for x,w in AL]);top=lambda x:YS+np.sqrt(np.maximum(0,W2*W2-x*x));B=[];xs=[-W2]+[v for x,w,_ in ops for v in (x-w,x+w)]+[W2]
    for k,(a,b) in enumerate(zip(xs[:-1],xs[1:])):
        o=ops[(k-1)//2] if k%2 else None;lo=(lambda x:o[2]+np.sqrt(np.maximum(0,o[1]**2-(x-o[0])**2))) if o else (lambda x:0*x)
        B.append(grid(48 if o else 6,30,lambda U,V:np.stack([a+(b-a)*(.5-.5*np.cos(np.pi*U) if o else U),0*U,0*U+ZB],-1)));m=B[-1];X=m.P[:,0];y0=lo(X);m.P[:,1]=y0+(top(X)-y0)*m.UV[:,1];m.UV=np.stack([X/2.4,m.P[:,1]/2.4],1);m.N=np.repeat([[0,0,1.]],len(X),0)
    s.mesh('back',join(B),'stone')
    for sg,n in ((-1,'wl'),(1,'wr')): m=grid(1,1,lambda U,V:np.stack([0*U+sg*W2,V*YS,ZB+(ZF-ZB)*U],-1));m.UV=np.stack([m.P[:,2]/2.4+.3,m.P[:,1]/2.4],1);s.mesh(n,m,'stone',flat=True)
    m=grid(64,8,lambda U,V:np.stack([-W2*np.cos(np.pi*U),YS+W2*np.sin(np.pi*U),ZB+(ZF-ZB)*V],-1));m.UV=np.stack([m.UV[:,0]*np.pi*W2/2.4,m.P[:,2]/2.4],1);s.mesh('vault',m,'stone')
    s.mesh('front',Mesh([[-W2,0,ZF],[W2,0,ZF],[W2,YS+W2,ZF],[-W2,YS+W2,ZF]],F,None,np.array([[0,0],[1.8,0],[1.8,1.9],[0,1.9]])),'stone',flat=True)
    # 壁龕: 円筒の内壁(瑠璃に金の星) + 貝殻形の半ドーム(真珠層)
    m=grid(64,1,lambda U,V:np.stack([NX+NR*np.cos(np.pi*U),V*NS,ZB-NR*np.sin(np.pi*U)],-1));m.UV=np.stack([m.UV[:,0]*np.pi*NR/.24,m.P[:,1]/.24],1);s.mesh('niche',m,'stars');nf=17
    def dome(U,V):
        a=np.pi*U;t=np.pi/2*(.06+.94*V);e=np.abs(np.sin(nf*a/2))**.75;d=NR*(1-.085*(1-e)*ss(.0,.5,V)+.012*np.sin(26*V)*V);lip=1+.0*V;return np.stack([NX+d*np.sin(t)*np.cos(a),NS+d*np.sin(t)*np.sin(a)*lip,ZB-d*np.cos(t)],-1)
    m=grid(nf*28,96,dome);m.UV=None;s.mesh('concha',m,'concha');back=lambda U,V:np.stack([NX+NR*1.022*np.sin(np.pi/2*V)*np.cos(np.pi*U),NS+NR*1.022*np.sin(np.pi/2*V)*np.sin(np.pi*U),ZB-NR*1.022*np.cos(np.pi/2*V)],-1);m=grid(96,48,back);m.UV=None;s.mesh('concha_b',m,'goldr');s.mesh('hinge',sphere([NX,NS+.035,ZB-NR+.035],[.085,.06,.05],30,18),'goldp');s.mesh('n_floor',Mesh([[NX-NR,.12,ZB+.03],[NX+NR,.12,ZB+.03],[NX+NR,.12,ZB-NR],[NX-NR,.12,ZB-NR]],F,None,np.array([[0,0],[1,0],[1,.5],[0,.5]])),'marble',flat=True);s.mesh('n_step',boxuv(rounded_box([NX,.055,ZB+.04],[NR+.10,.062,.075],.008)),'marble')
    # アーチの縁(迫石と金の縁取り)と要石
    big=[(0,0),(.0,.055),(.012,.070),(.030,.070),(.040,.050),(.105,.050),(.118,.066),(.150,.066),(.165,.046),(.165,0)];sm=[(0,0),(0,.035),(.010,.045),(.055,.045),(.070,.034),(.070,0)];G=[]
    s.mesh('arch0',sweep(big,arch_pts(NX,NR,NS,72,ZB),[0,0,1]),'dress_stone')
    G.append(tube(arch_pts(NX,NR+.073,NS,72,ZB+.054),.0075,10));G+=[tube(arch_pts(NX,NR-.004,NS,72,ZB+.010),.011,12)]
    for k in range(29): a=np.pi*(k+.5)/29;G.append(sphere([NX+(NR+.073)*np.cos(a),NS+(NR+.073)*np.sin(a),ZB+.057],.0165 if k%2 else .011,16,10))
    PR=[[NX+(NR+.073)*np.cos(np.pi*(k+1)/29),NS+(NR+.073)*np.sin(np.pi*(k+1)/29),ZB+.062] for k in range(28)];s.mesh('arch_pearl',spheres(PR,[.0125]*28,24,14,dnm=385),'p_white')
    for i,(x,w) in enumerate(AL):      # 小アーチ: 奥行 0.34 の棚
        s.mesh(f'arch{i+1}',sweep(sm,arch_pts(x,w,1.52,40,ZB),[0,0,1]),'dress_stone');G.append(tube(arch_pts(x,w+.034,1.52,40,ZB+.046),.0045,8));p=arch_pts(x,w,1.52,40,ZB);m=grid(len(p)-1,1,lambda U,V:p[np.rint(U*(len(p)-1)).astype(int)]-np.array([0,0,.34])*V[...,None]);m.UV=np.stack([m.UV[:,0]*1.4,m.UV[:,1]*.15],1);s.mesh(f'al{i}',m,'stone');s.mesh(f'alb{i}',Mesh([[x-w,0,ZB-.34],[x+w,0,ZB-.34],[x+w,1.52+w,ZB-.34],[x-w,1.52+w,ZB-.34]],F,None,np.array([[0,0],[2*w,0],[2*w,1.8],[0,1.8]])/.24*1.0),'stars',flat=True)
        for y in (.62,1.04,1.42): s.mesh(f'sh{i}_{int(y*100)}',boxuv(rounded_box([x,y-.018,ZB-.17],[w-.004,.018,.165],.006)),'marble')
    # 半円柱と金の柱頭、床の幅木、壁の帯
    cap=spline([(.100,0),(.112,.006),(.112,.016),(.100,.024),(.100,.040),(.106,.075),(.128,.125),(.160,.160),(.166,.166),(.166,.186),(.0005,.186)],80);bs=[(.165,0),(.165,.10),(.150,.108),(.156,.130),(.148,.150),(.122,.156),(.118,.172),(.130,.186),(.118,.200),(.104,.206)];C=[];
    for i,x in enumerate((NX-NR-.29,NX+NR+.16)):
        sh=lathe_uv([(.102,.20),(.104,.5),(.103,.9),(.097,NS+.02)],64);a=np.arctan2(sh.P[:,2],sh.P[:,0]);f=1-.055*np.abs(np.sin(10*a))**.6;sh.P[:,0]*=f;sh.P[:,2]*=f;sh.smooth();s.mesh(f'col{i}',sh.xf(t=[x,0,ZB+.05]),'marble');s.mesh(f'cbase{i}',lathe_uv(bs,48,[x,0,ZB+.05]),'dress_stone');G.append(lathe(cap,56).xf(t=[x,NS,ZB+.05]))
        for ro,(h0,l,nn,o) in enumerate(((.035,.062,12,0),(.075,.070,12,.5))):
            for k in range(nn):
                a=2*np.pi*(k+o)/nn;u=np.array([np.cos(a),0,np.sin(a)]);v=np.array([-u[2],0,u[0]]);r0=.104+.004*ro
                G.append(grid(8,14,lambda U,V:np.array([x,NS+h0,ZB+.05])+u*(r0+.034*V**2.2+.016*np.sin(np.pi*V)*(1-(2*U-1)**2))[...,None]+v*((U-.5)*.050*np.sin(np.pi*np.clip(V*.86+.12,0,1))**.7)[...,None]+np.array([0,1,0])*(l*(V-.24*V**4))[...,None]))
        s.mesh(f'imp{i}',boxuv(rounded_box([x,NS+.225,ZB+.05],[.19,.040,.14],.008),.4),'dress_stone')
    s.mesh('gilt',flatjoin(G),'goldr');MO=[]
    for a,b in (((-W2,ZF),(-W2,ZB)),((W2,ZB),(W2,ZF))): MO+=[extrude_path([(0,0),(.05,0),(.05,.16),(.040,.18),(.020,.20),(0,.21)],a,b),extrude_path([(0,YS-.10),(.030,YS-.10),(.040,YS-.07),(.075,YS-.03),(.085,YS),(0,YS+.01)],a,b)]
    for m in MO: m.UV=np.stack([m.P[:,2]*.42,m.P[:,1]*.42+m.P[:,0]*.3],1)
    s.mesh('mold',join(MO).flat(),'dress_stone',flat=True)
    yb=2.16;s.mesh('fz',Mesh([[-W2,yb-.075,ZB+.012],[W2,yb-.075,ZB+.012],[W2,yb+.075,ZB+.012],[-W2,yb+.075,ZB+.012]],F,None,np.array([[0,0],[4*W2/2/.24,0],[4*W2/2/.24,.62],[0,.62]])),'stars',flat=True);s.mesh('fz_au',flatjoin([tube([[-W2,yb+o,ZB+.014],[W2,yb+o,ZB+.014]],r,10) for o,r in ((-.078,.011),(.078,.011),(-.056,.004),(.056,.004))]+[tube([[x+.044*np.cos(a),yb+.044*np.sin(a),ZB+.018] for a in np.linspace(0,2*np.pi,37)],.0045,8,cap=False) for x in np.arange(-W2+.11,W2,.146)]),'goldr')
    d=lathe([(.0005,.010),(.020,.0095),(.036,.006),(.042,0)][::-1],40).xf(M=rotm([1,0,0],90));s.mesh('fz_np',join([d.xf(M=rotm([0,0,1],37*i),t=[x,yb,ZB+.014]) for i,x in enumerate(np.arange(-W2+.11,W2,.146))]),'shell')
    # 天井の肋: 半円の石の帯
    for i,z in enumerate((ZB+.16,-.35,1.4)):
        t=np.linspace(0,np.pi,73);p=np.stack([-W2*np.cos(t),YS+W2*np.sin(t),0*t+z],1);s.mesh(f'rib{i}',sweep([(-.0,-.13),(-.05,-.13),(-.075,-.09),(-.075,.09),(-.05,.13),(-.0,.13)],p,[0,0,-1]),'dress_stone')
def windows(s):
    """左手前の大窓(暖かい主光)、右手前と天窓(寒色の補助光)。鉄格子つき"""
    s.mat('key',type='emit',emit='curtain',lum=30,vcol=1);s.mat('skyl',type='emit',emit='sky',lum=4.6,vcol=1);s.mat('skyb',type='emit',emit='sky',lum=3.0)
    def win(n,p0,p1,ctr,w,y0,h,mat,nx=4,ny=7):
        a=np.array([p0[0],0,p0[1]],float);b=np.array([p1[0],0,p1[1]],float);u=nrm(b-a);nn=nrm(np.cross(u,[0,1,0]));o=a+u*ctr+np.array([0,y0,0]);M=np.stack([u,[0,1,0],nn],1);R=w/2;h1=h-R;put=lambda m:Mesh(m.P@M.T+o,m.F,None if m.N is None else m.N@M.T,m.UV,m.C)
        m=grid(18,24,lambda U,V:np.stack([(U*2-1)*R,V*(h1+np.sqrt(np.maximum(0,R*R-((U*2-1)*R)**2))),0*U+.004],-1));m.C=np.repeat((1.1-.2*m.P[:,1]/h)[:,None],3,1);m.N=None;q=put(m);f=np.cross(q.P[q.F[:,1]]-q.P[q.F[:,0]],q.P[q.F[:,2]]-q.P[q.F[:,0]])@nn
        if f.sum()<0: q.F=q.F[:,::-1]
        s.mesh(n+'_glass',q,mat,flat=True);B=[tube([[x,0,.03],[x,h1+np.sqrt(max(0,R*R-x*x)),.03]],.009,8) for x in np.linspace(-R,R,nx+1)[1:-1]]+[tube([[-R,h1*k/ny,.03],[R,h1*k/ny,.03]],.009,8) for k in range(1,ny+1)];s.mesh(n+'_bar',put(flatjoin(B)),'iron');pp=arch_pts(0,R,h1,40);s.mesh(n+'_frame',put(sweep([(0,0),(0,.05),(.02,.07),(.10,.07),(.13,.05),(.13,0)],pp,[0,0,1])),'dress_stone')
    win('wk',(-W2,ZF),(-W2,ZB),1.95,1.05,.95,1.85,'key');win('ws',(W2,ZB),(W2,ZF),3.65,1.10,.80,2.0,'skyl');rose_window(s);s.mesh('L_top',quad([.55,4.28,-.95],[.45,0,-.9],.50,.34),'skyb',flat=True)
def rose_window(s):
    """手前の壁(カメラの後ろ)の丸い薔薇窓。弱いが広いので、正面を向いた石の斑を光らせる"""
    c=np.array([-.35,2.75,ZF-.02]);R=.80;s.mat('rose',type='emit',emit='curtain',lum=6);t=np.linspace(0,2*np.pi,49);s.mesh('rose_g',Mesh(np.vstack([[c],np.stack([c[0]+R*np.cos(t),c[1]+R*np.sin(t),0*t+c[2]],1)]),[[0,k+2,k+1] for k in range(48)]),'rose',flat=True)
    s.mesh('rose_b',flatjoin([tube([c+[.14*np.cos(a),.14*np.sin(a),-.03],c+[R*np.cos(a),R*np.sin(a),-.03]],.018,8) for a in np.linspace(0,2*np.pi,12,endpoint=False)]+[tube(np.stack([c[0]+r*np.cos(t),c[1]+r*np.sin(t),0*t+c[2]-.03],1),.022,8,cap=False) for r in (.14,.50,R)]),'iron')
def candelabra(s,n,c,arms,h,R=.105,cl=.10,dim=1.0,wax=.011):
    """腕の付いた燭台(第1題材では room.build の中に埋まっていて呼べず、書き直した)"""
    c=np.array(c,float);B=[lathe(spline([(.0005,0),(.062,0),(.064,.006),(.050,.014),(.020,.026),(.012,.045),(.018,.060),(.010,.075),(.008,h*.55),(.016,h*.60),(.008,h*.66),(.007,h*.92),(.013,h),(.019,h+.008),(.0125,h+.012),(.0115,h+.012),(.0115,h+.002),(.0005,h+.002)],150),48).xf(t=c)];candle(s,n+'_c0',c+[0,h+.002,0],cl*1.25,r=wax,dim=dim)
    for k in range(arms): a=2*np.pi*(k+.25)/arms;u=np.array([np.cos(a),0,np.sin(a)]);e=c+u*R+[0,h*.86,0];B+=[tube(spline([c+[0,h*.60,0],c+u*R*.45+[0,h*.50,0],c+u*R*.95+[0,h*.62,0],e],40),.0042,12),lathe(spline([(.0005,-.006),(.007,-.004),(.022,.004),(.023,.006),(.013,.005),(.0125,.018),(.0115,.018),(.0115,.004),(.0005,.004)],60),36).xf(t=e)];candle(s,f'{n}_c{k+1}',e+[0,.004,0],cl*(1+.2*np.sin(3*k+1)),r=wax,lean=.05*np.sin(5*k),dim=dim)
    s.mesh(n+'_b',flatjoin(B),'brass')

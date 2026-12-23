"""山の起伏: 稜線の設計線 → 河川浸食(粗40m→細8m) → 地層の崖 → 積雪の安息角緩和 → 雪崩の粒子流 → build/mountains_h.npz
height(x,y): 自区画の仕上がり面 / snowd / flow などを標本する。盆地側は core.terrain.height へ滑らかに繋ぐ"""
import sys,os;os.environ.setdefault("OMP_WAIT_POLICY","passive");R_=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));sys.path.insert(0,R_)
import numpy as np,time
from scipy.ndimage import map_coordinates,gaussian_filter,zoom
from core import native as nt,terrain as T
import ctypes as C,subprocess
D_=os.path.dirname(os.path.abspath(__file__));SO=R_+'/build/mountains_erode.so'
if not os.path.exists(SO) or os.path.getmtime(SO)<os.path.getmtime(D_+'/erode.cpp'): subprocess.check_call(['g++','-O3','-march=native','-ffast-math','-fopenmp','-shared','-fPIC','-std=c++17','-o',SO,D_+'/erode.cpp'])
EL=C.CDLL(SO);EL.relax8.restype=C.c_double;_f=lambda a:a.ctypes.data_as(C.POINTER(C.c_float));_b=lambda a:a.ctypes.data_as(C.POINTER(C.c_uint8));cf=C.c_float
def river(H,U,fix,dx,steps,K,m=.45,p=1.6,seed=1):
    H=np.array(H,np.float32,order='C');U=np.ascontiguousarray(U,np.float32);A=np.zeros_like(H);EL.river(_f(H),_f(U),_b(np.ascontiguousarray(fix,np.uint8)),H.shape[1],H.shape[0],cf(dx),steps,cf(K),cf(m),cf(p),C.c_uint32(seed),_f(A));return H,A
def relax8(B,S,mk,dx,tan,it):
    B=np.ascontiguousarray(B,np.float32);S=np.array(S,np.float32,order='C');t=np.ascontiguousarray(np.broadcast_to(tan,S.shape),np.float32);mv=EL.relax8(_f(B),_f(S),_b(np.ascontiguousarray(mk,np.uint8)),S.shape[1],S.shape[0],cf(dx),_f(t),it);return S,mv
def drops(H,dx,n,wt,hard,life=70,inertia=.12,cap=5.,ero=.28,dep=.22,evap=.012,R=2.6,seed=5):
    h=np.array(H/dx,np.float32,order='C');t=np.zeros_like(h);EL.drops(_f(h),_f(np.ascontiguousarray(wt,np.float32)),_f(np.ascontiguousarray(hard,np.float32)),h.shape[1],h.shape[0],int(n),life,cf(inertia),cf(cap),cf(ero),cf(dep),cf(evap),cf(R),C.c_uint32(seed),_f(t));return h.astype(float)*dx,t
C_=R_+'/build/mountains_h.npz'
CG=dict(x0=-5600.,y0=-3600.,dx=40.,nx=301,ny=321)          # 粗: x..6400, y..9200
FG=dict(x0=-3000.,y0=1200.,dx=8.,nx=963,ny=876)             # 細: x..4696, y..8200(主カメラの視野)
ss=T._sstep
# 稜線 (x,y,標高,裾幅係数)。主カメラ(原点)からの方位で画面構図を決めてある
RIDGES=[
 dict(w=1.55,p=[(-2620,5950,40),(-2150,5750,200),(-1500,5600,330),(-900,5450,520),(-380,5250,735),(60,5050,620),(520,5150,740),(1040,4890,1010),(1500,4960,760),(2050,4640,930),(2600,4700,760),(3300,4300,940),(4300,3700,820),(5200,3000,760)]),   # 主稜線
 dict(w=1.35,p=[(1040,4890,1010),(860,4300,690),(760,3650,480),(640,3000,350),(560,2450,290)]),      # 主峰の南尾根
 dict(w=1.35,p=[(2050,4640,930),(1840,4000,640),(1650,3300,500),(1520,2650,390),(1380,2050,300)]),  # 東峰の南尾根
 dict(w=1.35,p=[(-380,5250,735),(-330,4550,500),(-440,3850,350),(-520,3200,270),(-560,2650,200)]),   # 小尖峰の南尾根
 dict(w=1.3,p=[(520,5150,740),(330,4500,480),(180,3900,330),(150,3500,250)]),
 dict(w=1.3,p=[(1500,4960,760),(1400,4300,520),(1290,3700,380),(1200,3200,300)]),
 dict(w=1.3,p=[(2600,4700,760),(2550,4000,560),(2500,3300,430),(2350,2600,330)]),
 dict(w=1.5,p=[(-900,5450,520),(-1250,4700,330),(-1500,4100,215),(-1720,3620,95),(-1800,3440,20)]),  # 西の岬
 dict(w=1.5,p=[(-560,2650,200),(-820,2850,170),(-1100,2980,110),(-1330,3100,30)]),                    # 手前の岬
 dict(w=1.6,p=[(-2100,7700,420),(-1450,7350,690),(-700,7500,840),(300,7700,930),(1300,7500,900),(2600,7300,980),(4200,6800,900)]), # 奥の連峰
 dict(w=1.6,p=[(-560,1900,105),(-330,1830,165),(-190,1800,175)]),                                      # 前山(谷の左)
 dict(w=1.7,p=[(130,1870,185),(480,2010,215),(860,1880,232),(1250,1760,285),(1700,1500,350),(2300,1300,430)]),   # 前山(谷の右)
 dict(w=1.6,p=[(2300,1300,430),(2500,500,410),(2350,-300,360),(2500,-1200,420),(1900,-2000,380),(900,-2300,330),(-200,-2000,300),(-1200,-1900,320),(-2300,-1500,240),(-3000,-1000,90)]), # 東・南の丘
 dict(w=1.6,p=[(2350,-300,360),(3600,-200,640),(4800,300,700)]),dict(w=1.6,p=[(-200,-2000,300),(-400,-3000,520)]),
 dict(w=1.5,p=[(-1200,-1900,320),(-1500,-1000,220),(-1700,-300,60)]),
]
def turn(x,y):
    """構図の手直し: 右手前の家並みに主峰が隠れないよう、遠方の山塊を主カメラまわりに西へ最大8.3°回す"""
    x=np.asarray(x,float);y=np.asarray(y,float);a=np.degrees(np.arctan2(x,y));r=np.hypot(x,y);b=np.radians(a-8.3*ss(-22,1,a)*ss(2100,2900,r)*(1-ss(45,80,a))*(y>0));return r*np.sin(b),r*np.cos(b)
for _r in RIDGES: _r['p']=[(*[float(v) for v in turn(px,py)],h) for px,py,h in _r['p']]
COASTN=np.array([(-700,1100),(-715,1250),(-735,1390),(-600,1500),(-500,1660),(-560,1950),(-760,2350),(-1000,2700),(-1340,3000),(-1360,3170),(-1200,3330),(-1500,3480),(-1800,3390),(-1900,3560),(-1780,3900),(-1900,4500),(-2250,5200),(-2650,5800),(-2700,6100),(-2350,6500),(-2500,7300),(-2900,8000),(-2900,9600),(7000,9600),(7000,1100)],float)
COASTS=np.array([(7000,1300),(-900,1300),(-990,60),(-1300,20),(-1800,-120),(-2300,-500),(-3100,-900),(-3300,-1500),(-2900,-2200),(-3400,-3000),(-3400,-4200),(7000,-4200)],float)
def land_mask(X,Y):
    from matplotlib.path import Path
    P=np.stack([X.ravel(),Y.ravel()],-1);return ((Path(COASTN).contains_points(P)&(P[:,1]>1200))|(Path(COASTS).contains_points(P)&(P[:,1]<=1200))).reshape(X.shape)
def seg_field(X,Y,p):
    """折れ線への距離と、そこでの稜線標高"""
    best=np.full(X.shape,1e9);hh=np.zeros(X.shape);p=np.asarray(p,float)
    for a,b in zip(p[:-1],p[1:]):
        d=b[:2]-a[:2];t=np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1])/(d@d),0,1);q=np.hypot(X-a[0]-t*d[0],Y-a[1]-t*d[1]);h=a[2]+(b[2]-a[2])*t;k=q<best;best=np.where(k,q,best);hh=np.where(k,h,hh)
    return best,hh
def samp3(A,g,x,y): return map_coordinates(A,[(y-g['y0'])/g['dx'],(x-g['x0'])/g['dx']],order=3,mode='nearest',prefilter=False)
def design(X,Y):
    """隆起の設計場(m)。稜線はノイズで大きく蛇行させ、鋭い稜そのものは浸食に作らせる"""
    P=np.stack([X,Y],-1);wx=X+330*nt.fbm(P,1/1500.,4,seed=31)+110*nt.fbm(P,1/420.,3,seed=33);wy=Y+330*nt.fbm(P,1/1500.,4,seed=32)+110*nt.fbm(P,1/420.,3,seed=34);s=np.zeros(X.shape)
    for r in RIDGES:
        d,h=seg_field(wx,wy,r['p']);jag=1+.20*nt.fbm(P,1/520.,4,seed=41);h=h*jag;w=np.maximum(h,60)*r['w']*1.5;u=np.clip(d/w,0,1);s+=np.maximum(h*(1-u*u)**1.5*(.55+.45*(1-u)),0)**8
    b=np.interp(Y,[-3000,-600,1200,1700,3000,6000],[120,120,130,120,150,200])*(.9+.35*nt.fbm(P,1/800.,4,seed=35));return (s+np.maximum(b,20)**8)**.125
SKY=np.array([(-60,1.),(-30,.3),(-27,.7),(-24,1.2),(-21,2.0),(-18,2.7),(-15,3.4),(-12,4.2),(-9,5.2),(-6,6.5),(-4,6.6),(-2,6.2),(1,5.6),(4,6.2),(7,7.0),(10,8.5),(12,8.5),(14,8.6),(17,6.9),(20,7.4),(23,8.7),(25,8.4),(28,7.6),(32,7.0),(36,7.3),(60,7.)]);SKY[:,0]-=8.3*ss(-22,1,SKY[:,0])*(1-ss(45,60,SKY[:,0]))
NEAR=np.array([(-60,.3),(-34,.4),(-28,.3),(-24,.8),(-20,1.5),(-15,2.2),(-9,3.0),(-5,3.6),(-1,2.9),(3,3.9),(8,4.5),(12,4.4),(17,4.8),(24,5.6),(32,6.2),(45,6.6),(60,6.6)])
def fit_sky(H,x,y,far=True,near=True):
    """主カメラから見た稜線の仰角が設計曲線に乗るよう、方位ごとの滑らかな倍率を掛ける(前山 NEAR → 主稜線 SKY)"""
    a=np.degrees(np.arctan2(x,y+5));d=np.hypot(x,y);az=np.radians(np.arange(-36,46,1.))
    for tab,r0,r1,on in((NEAR,1450,2350,near),(SKY,2600,6400,far)):
        if not on: continue
        r=np.arange(r0,r1,20.);R,A=np.meshgrid(r,az);k=ss(1300,1700,d)*(1-ss(2300,3000,d)) if r0<2000 else ss(2300,3000,d)*(1-.35*ss(5900,6900,d))
        for it in range(3):
            h=samp(H,FG,R*np.sin(A),R*np.cos(A)-5,1);e=(h-36)/R;want=np.tan(np.radians(np.interp(np.degrees(az),tab[:,0],tab[:,1])));i=e.argmax(1);hm=h[np.arange(len(az)),i];f=np.clip((want*r[i]+36)/np.maximum(hm,40),.35,2.2);f=gaussian_filter(np.pad(f,8,mode='edge'),1.6)[8:-8]
            H=np.where(H>0,H*(1+(np.interp(a,np.degrees(az),f)-1)*k),H)
    return H
def basin_w(x,y,L=230.):
    """盆地の縁からの外向き距離で 0→1"""
    b=T.BASIN;dx=np.maximum(np.maximum(b[0]-x,x-b[1]),0);dy=np.maximum(np.maximum(b[2]-y,y-b[3]),0);return ss(0,L,np.hypot(dx,dy))
def grid(g): return np.meshgrid(g['x0']+np.arange(g['nx'])*g['dx'],g['y0']+np.arange(g['ny'])*g['dx'])
def samp(A,g,x,y,order=1): return map_coordinates(A,[(np.asarray(y,float)-g['y0'])/g['dx'],(np.asarray(x,float)-g['x0'])/g['dx']],order=order,mode='nearest',prefilter=False) if order<2 else map_coordinates(A,[(np.asarray(y,float)-g['y0'])/g['dx'],(np.asarray(x,float)-g['x0'])/g['dx']],order=order,mode='nearest')
def erode(H,U,g,steps,K,X,Y,sea,chunk=5,tc=1.0,relax=25,seed=1):
    """河川の下刻 と 斜面の崩落(限界勾配 tc) を交互に進める。盆地は core.terrain を侵食基準面として固定"""
    A=None;bw=basin_w(X,Y);TH=T.height(X,Y);n=0;one=np.ones(H.shape,np.uint8);fix=sea|(bw<=.02)
    while n<steps:
        k=min(chunk,steps-n);H,A=river(H,U,fix,g['dx'],k,K,seed=seed+n*17);n+=k
        if tc is not None: B=H*0-60;q,_=relax8(B,np.maximum(H+60,0),one,g['dx'],tc,relax);H=q-60.
        H=TH*(1-bw)+H*bw;H=np.where(sea,np.minimum(H,-3),np.maximum(H,.5))
    return H,A
def bed(sd):
    """海岸からの距離(陸+)→低い磯の立ち上がり上限"""
    return np.where(sd>0,3+sd*.95,np.maximum(sd*.12,-14))
def run(t0=time.time()):
    log=lambda *a:print('[起伏]',*a,f'{time.time()-t0:.1f}s',flush=True)
    X,Y=grid(CG);D=design(X,Y);land=land_mask(X,Y);sd=(nt.edt(land)-nt.edt(~land))*CG['dx'];sea=~land
    P=np.stack([X,Y],-1);N=60;H=np.where(sea,-5,np.minimum(D*.55+20+70*nt.fbm(P,1/800.,5,seed=54),bed(sd)));U=np.where(sea,0,np.maximum(D-60,6)*.9/N);H,A=erode(H,U,CG,N,.0065,X,Y,sea,chunk=6,tc=.9);H=np.where(sea,-5,np.minimum(H,bed(sd)));log('粗',H.max().round())
    HC=(H*np.where(H>0,1-.40*ss(1500,3000,np.hypot(X,Y))*ss(150,500,H)*(Y>0),1)).astype(np.float32)
    M=dict(x0=FG['x0'],y0=FG['y0'],dx=16.,nx=482,ny=439);x,y=grid(M);land=land_mask(x,y);P=np.stack([x,y],-1);sd=(nt.edt(land)-nt.edt(~land))*16.;sea=~land;D1=design(x,y);H=samp(H.astype(np.float32),CG,x,y,3)+45*nt.fbm(P,1/280.,5,seed=55)+38*nt.fbm(P,1/620.,4,seed=57,kind='ridged')*ss(250,600,D1);H=np.where(sea,-5,np.maximum(H,2));H,A=erode(H,np.where(sea,0,np.maximum(D1-60,6)*.008),M,30,.0075,x,y,sea,chunk=5,tc=1.0,seed=99);HM=H;log('中',H.max().round())
    g=FG;x,y=grid(g);land=land_mask(x,y);P=np.stack([x,y],-1);sd=(nt.edt(land)-nt.edt(~land))*g['dx']+30*nt.fbm(P,1/160.,4,seed=51)+10*nt.fbm(P,1/45.,3,seed=52);sea=sd<0;bw=basin_w(x,y)
    H=samp(HM,M,x,y,3)+15*nt.fbm(P,1/120.,5,seed=53)*bw;H=fit_sky(H,x,y);H=np.where(sea,-5,np.minimum(np.maximum(H,1),bed(sd)));H,A=erode(H,sea*0.,g,4,.009,x,y,sea,chunk=2,tc=1.25,seed=299);log('細河川')
    wt=ss(60,400,H)*.75+.25*(H>8);hard=np.clip(.25+.6*nt.fbm(P,1/300.,4,seed=56),0,.8);H,tk=drops(H,g['dx'],150000,wt*bw,hard,life=110,cap=7.,ero=.14,dep=.16,R=5.2,seed=3);H,tk=drops(H,g['dx'],240000,wt*bw,hard,life=60,cap=4.,ero=.20,dep=.25,R=2.3,seed=5);H,_=relax8(H*0-60,H+60,np.ones(H.shape,np.uint8),g['dx'],1.35,12);H=H-60.;log('水滴')
    H=fit_sky(H,x,y);H=np.where(sea,-5,np.minimum(H,bed(sd)));log('細',H.max().round())
    np.savez(R_+'/build/mountains_h0.npz',HC=HC,H=H.astype(np.float32),A=A,sd=sd.astype(np.float32));return finish(t0)
def finish(t0=time.time()):
    log=lambda *a:print('[仕上]',*a,f'{time.time()-t0:.1f}s',flush=True)
    z=np.load(R_+'/build/mountains_h0.npz');HC,H,A,sd=z['HC'],z['H'].astype(float),z['A'],z['sd'];g=FG;x,y=grid(g);P=np.stack([x,y],-1);dx=g['dx'];sea=sd<0;bw=basin_w(x,y)
    sl=lambda h:np.hypot(*np.gradient(h,dx))
    # 稜を鋭く(曲率の強調)、主要な峰には三面の岩塔(ホルン)を立てる
    hk=ss(240,560,H)*bw;dH=H-gaussian_filter(H,3.2);H=H+hk*(.85*np.maximum(dH,0)+.25*np.minimum(dH,0))
    for (x0,x1,y0,y1,add,an,st) in HORNS:
        q=np.where((x>x0)&(x<x1)&(y>y0)&(y<y1),H,-1);j,i=np.unravel_index(q.argmax(),q.shape);px,py,top=x[j,i],y[j,i],H[j,i]+add;u=x-px+14*nt.fbm(P,1/90.,3,seed=82);v=y-py+14*nt.fbm(P,1/90.,3,seed=83);d=np.max([(u*np.sin(np.radians(a))+v*np.cos(np.radians(a)))*k for a,k in zip(an,st)],0);c=top-d*(1+.0011*np.clip(d,0,200)*-1)-18*np.abs(nt.fbm(P,1/75.,4,seed=84));t=np.clip((c-H)/26+.5,0,1);H=H*(1-t)+c*t+26*t*(1-t)*.5
    # 岩稜: 高いほど・急なほど強い、谷筋では弱い
    s0=gaussian_filter(sl(H),2);hi=ss(260,620,H);st=ss(.45,.95,s0);rg=nt.fbm(np.stack([x+30*nt.fbm(P,1/150.,3,seed=61),y+30*nt.fbm(P,1/150.,3,seed=62)],-1),1/105.,5,gain=.55,seed=63,kind='ridged')-.45
    H=H+rg*26*(.25+.75*hi)*(.15+.85*st)*bw
    # 傾いた地層の崖帯(周期を場所ごとに乱す)
    per=1+.55*nt.fbm(P,1/700.,3,seed=64);q=(H+.21*x-.09*y+34*nt.fbm(P,1/330.,4,seed=65)+7*nt.fbm(P,1/60.,3,seed=66))/(44*per);f=q-np.floor(q);ter=np.where(f<.62,f*.42,.62*.42+(f-.62)*(1-.62*.42)/.38)-f;m=ss(.5,.95,s0)*ss(200,480,H)*np.clip(.45+1.3*nt.fbm(P,1/500.,3,seed=67),0,1)*bw
    H=H+ter*44*per*m*.62
    H=np.where(sea,np.minimum(H,-3),np.maximum(H,.6))
    # 岩盤の安息限界 (tan 1.75)
    H,_=relax8(H*0-50,H+50,np.ones(H.shape,np.uint8),dx,1.7,30);H=H-50.
    # 降雪: 風下(東〜南東)に厚く、吹きさらしの稜で薄い → 安息角42°で崩れる
    gy,gx=np.gradient(gaussian_filter(H,2),dx);lee=np.clip(-(gx*.92-gy*.38)*.9,-1,1);cv=np.clip((gaussian_filter(H,6)-gaussian_filter(H,1.2))/9,-1,1);S0=np.clip(3.1+1.5*lee+1.4*cv+.8*nt.fbm(P,1/90.,3,seed=71),.35,7)*(.5+.5*ss(20,220,H));S0=np.where(sea,0,S0)
    S,mv=relax8(H,S0,~sea,dx,.80,150);log('雪崩れ移動',f'{mv/1e6:.1f}Mm3')
    # 雪崩: 破断線→粒の流下→堆積
    Fz=np.zeros(H.shape,np.float32);Dp=np.zeros(H.shape,np.float32);tot=H+S;gy,gx=np.gradient(gaussian_filter(tot,1.5),dx);rng=np.random.default_rng(8)
    for (ax,ay,rad,n) in AVAL:
        a=rng.uniform(0,2*np.pi,n);r=rad*np.sqrt(rng.random(n));px=ax+r*np.cos(a)*1.5;py=ay+r*np.sin(a)*.55;v=np.zeros((n,2));al=np.ones(n,bool)
        for it in range(260):
            ix=((px-g['x0'])/dx);iy=((py-g['y0'])/dx);o=[iy,ix];Gx=map_coordinates(gx,o,order=1,mode='nearest');Gy=map_coordinates(gy,o,order=1,mode='nearest');sp=np.hypot(Gx,Gy)
            v=v*.86+np.stack([-Gx,-Gy],-1)*3.4+rng.normal(0,.35,(n,2));sv=np.hypot(v[:,0],v[:,1]);stop=(sp<.30)&(sv<3.9)&(it>12)|(sp<.17);ii=np.clip(np.round(iy).astype(int),0,g['ny']-1);jj=np.clip(np.round(ix).astype(int),0,g['nx']-1)
            nw=al&stop;np.add.at(Dp,(ii[nw],jj[nw]),1);al&=~stop
            if not al.any(): break
            np.add.at(Fz,(ii[al],jj[al]),1);step=v/np.maximum(sv,1e-6)[:,None]*7.;px=np.where(al,px+step[:,0],px);py=np.where(al,py+step[:,1],py)
    Fz=gaussian_filter(Fz,.8);Dp=gaussian_filter(Dp,1.1);fl=np.clip(Fz/6,0,1);dep=5.2*(1-np.exp(-Dp/2.2));lump=.55+.9*np.clip(nt.fbm(P,1/17.,3,seed=81)+.35,0,1.4)
    S=S*(1-.72*fl)+dep*lump;log('雪崩',f'流路{(fl>.2).sum()*dx*dx/1e4:.0f}ha 堆積最大{dep.max():.1f}m')
    tot=H+S;sm=gaussian_filter(tot,.8);k=ss(.8,2.6,S)*(1-np.clip(dep/2,0,1));tot=tot*(1-k)+sm*k;H=tot
    H=shape_works(H,x,y)
    S=np.where(sea,0,S);np.savez(C_,sl=gaussian_filter(sl(H),1.).astype(np.float32),HC=HC,H=H.astype(np.float32),S=S.astype(np.float32),A=A.astype(np.float32),flow=(fl+np.clip(dep/2,0,1)).astype(np.float32),dep=dep.astype(np.float32),sd=sd);log('保存',H.max().round(1));return True
HORNS=[(-60,720,4500,5500,125,(205,318,82),(1.05,1.75,1.55)),(-1400,-620,4700,5700,85,(190,300,60),(1.2,1.7,1.4)),(1000,1850,4500,5300,60,(215,330,95),(.95,1.6,1.5))]
AVAL=[(*[float(v) for v in turn(px,py)],q,n) for px,py,q,n in ((-120,4560,60,2600),(1210,4300,85,4200),(2230,4150,70,3200),(700,3500,45,1500))]
def shape_works(H,x,y): return H   # 鉄道・道の切土盛土は works.py が後から加算する
# 監査3回目の手直し(x,y,半径m): 四角く見えた岩を雪に埋める所 / 隣り合う牙形の岩を1つの岩稜につなぐ所
BURY=((-606,4903,88),(-640,4930,60),(-805,4976,66),(-678,7340,80));BARE=((-806,7392,48),(-778,7372,42))
def touch(Z):
    from scipy.ndimage import gaussian_filter as gf
    for sp,s in((BURY,1),(BARE,-1)):
        for x,y,R in sp:
            i,j=int((y-FG['y0'])/FG['dx']),int((x-FG['x0'])/FG['dx']);n=int(R*1.6/FG['dx'])+12;a=(slice(i-n,i+n+1),slice(j-n,j+n+1));X=FG['x0']+np.arange(j-n,j+n+1)*FG['dx'];Y=FG['y0']+np.arange(i-n,i+n+1)*FG['dx'];w=1-ss(.65*R,1.35*R,np.hypot(X[None]-x,Y[:,None]-y))
            if s>0: h=Z['H'][a];Z['H'][a]=h+w*(gf(h,3.2)-h);Z['S'][a]=np.maximum(Z['S'][a],2.4*w);Z['sl'][a]*=1-.45*w
            else: Z['S'][a]*=1-w
_Z=None
def data():
    global _Z
    if _Z is None:
        z=np.load(C_);_Z={k:z[k] for k in z.files};from scipy.ndimage import spline_filter;touch(_Z);_Z['Hs']=spline_filter(_Z['H'],3,output=np.float32);_Z['HCs']=spline_filter(_Z['HC'],3,output=np.float32);from scipy.ndimage import gaussian_filter as gf;_Z['Sb']=gf(_Z['S'],1.0);_Z['Sc']=gf(_Z['S'],1.5);g2=gf(_Z['H'],2.5);_Z['gy'],_Z['gx']=np.gradient(g2,FG['dx'])   # Sb/Sc: 8m升の角が岩の縁に出ないようぼかした雪厚
    return _Z
def inF(x,y,m=24.): g=FG;return (x>g['x0']+m)&(x<g['x0']+(g['nx']-1)*g['dx']-m)&(y>g['y0']+m)&(y<g['y0']+(g['ny']-1)*g['dx']-m)
def fw(x,y):
    """細格子の重み(縁で0)"""
    g=FG;x1=g['x0']+(g['nx']-1)*g['dx'];y1=g['y0']+(g['ny']-1)*g['dx'];return ss(0,160,np.minimum(np.minimum(x-g['x0'],x1-x),np.minimum(y-g['y0']+160*0,y1-y)))
def height(x,y,detail=True,sites=2):
    x,y=np.broadcast_arrays(np.asarray(x,float),np.asarray(y,float));sh=x.shape;x=x.ravel();y=y.ravel();Z=data();w=basin_w(x,y);k=fw(x,y);h=np.zeros(len(x));o=w>0
    if o.any():
        q=samp3(Z['HCs'],CG,x[o],y[o]);a=k[o]
        if (a>0).any():
            i=a>0;q2=samp3(Z['Hs'],FG,x[o][i],y[o][i]);q[i]=q[i]*(1-a[i])+q2*a[i]
        if detail:
            P=np.stack([x[o],y[o]],-1);S=samp(Z['Sb'],FG,x[o],y[o])*a;S=np.where((np.hypot(x[o],y[o])<2050)&(samp(Z['sl'],FG,x[o],y[o])<.8),np.maximum(S,1.6),S);rk=np.clip(1.15-S/1.3,0,1)*(a>0)*(q>4);sl=samp(Z['sl'],FG,x[o],y[o])*a;st=np.clip((sl-.42)/.5,0,1)*np.clip((q-60)/160,.25,1);wq=np.stack([x[o]+7*nt.fbm(P,1/38.,3,seed=95),y[o]+7*nt.fbm(P,1/38.,3,seed=96)],-1)
            tq=(q+.21*x[o]-.09*y[o]+9*nt.fbm(P,1/70.,3,seed=97))/(12.5*(1+.35*nt.fbm(P,1/260.,2,seed=98)));fr=tq-np.floor(tq);led=np.where(fr<.6,fr*.35,.21+(fr-.6)*1.975)-fr
            q=q+rk*((3.+10.5*st)*(nt.fbm(wq,1/58.,5,seed=91,kind='ridged',gain=.6)-.42)+st*led*9.5+1.0*nt.fbm(P,1/8.,2,seed=94))+(1-rk)*(q>4)*.5*nt.fbm(P,1/26.,3,seed=92)
            c=a<=0;q=q+c*(q>4)*6*nt.fbm(P,1/120.,4,seed=93)
        h[o]=q
    h=carve(x,y,h) if (w>=0).any() else h
    if (w<1).any(): b=w<1;h[b]=h[b]*w[b]+T.height(x[b],y[b])*(1-w[b])
    if sites: import sites as ST;h=ST.apply(x,y,h,sites)   # 平場と道(0=自然の斜面, 1=平場まで, 2=道の切り込みまで)
    return h.reshape(sh)
RAIL=np.array([(-398,1760,114),(-405,1655,115.6),(-392,1550,117),(-342,1462,118.6),(-252,1404,120.4),(-160,1368,122),(-72,1334,123.8),(12,1303,125.5),(112,1276,127),(230,1266,128.8),(400,1266,131.4),(560,1268,133.8),(672,1290,135.6)],float)
_R=None
def rail():
    """鉄道の中心線(x,y,軌面標高)、2m間隔"""
    global _R
    if _R is None:
        from core.mb import spline
        _R=spline(RAIL,620)
    return _R
def carve(x,y,h):
    """線路の切土・盛土を高さへ反映"""
    from scipy.spatial import cKDTree
    b=(x>-560)&(x<760)&(y>1225)&(y<1830)
    if not b.any(): return h
    global _KT
    P=rail()
    try: _KT
    except NameError: _KT=cKDTree(P[:,:2])
    d,i=_KT.query(np.stack([x[b],y[b]],-1));z=P[i,2]-.75;q=h[b];cut=z+np.maximum(d-4.6,0)*1.45;q=np.minimum(q,cut);f=z-np.maximum(d-3.2,0)*.75;q=np.where(z-h[b]<2.4,np.maximum(q,f),q)
    B=bench()
    if B is not None:   # 高架橋の下: 線路を横切る向きの傾きを均した帯。基礎石の下端が牙形にとがらず、扇形の盛り雪も要らない(監査 E2-113)
        Tn=B[2][i];fi=np.clip(i+((x[b]-P[i,0])*Tn[:,0]+(y[b]-P[i,1])*Tn[:,1])/B[3],0,len(P)-1);ix=np.arange(len(P));w=(1-ss(6.5,22.,d))*np.interp(fi,ix,B[1]);q=q*(1-w)+w*(np.interp(fi,ix,B[0])+.5*nt.fbm(np.stack([x[b],y[b]],-1),1/11.,3,seed=99))
    h[b]=q;return h
_B=None
def bench():
    """線路に沿う帯の高さ(中心線の地面を約14m幅でならしたもの)と、その効き(地面から離れた区間だけ1)"""
    global _B
    if _B is None:
        from scipy.ndimage import gaussian_filter1d
        _B='busy';P=rail();h=height(P[:,0],P[:,1],False,0);g=gaussian_filter1d(h,7.);Tn=np.gradient(P[:,:2],axis=0);l=np.linalg.norm(Tn,axis=1);_B=(g,ss(2.5,6.,gaussian_filter1d(P[:,2]-h,3.)),Tn/l[:,None],l.mean())
    return None if isinstance(_B,str) else _B
def aux(name,x,y):
    q=samp(data()[name],FG,x,y)*inF(np.asarray(x),np.asarray(y),0)
    return q
def grad(x,y,e=4.): return (height(x+e,y,False)-height(x-e,y,False))/(2*e),(height(x,y+e,False)-height(x,y-e,False))/(2*e)
def preview(f=R_+'/wip/mountains/relief.png'):
    import cv2;z=data();H=z['H'];gy,gx=np.gradient(H,FG['dx']);n=1/np.sqrt(1+gx*gx+gy*gy);s=np.clip((gx*.5+gy*.35+.8)*n,0,1);S=z['S'];c=np.stack([s*255]*3,-1);rk=S<.35;c[rk]=c[rk]*[.55,.5,.5];c[H<0]=[120,70,30];c[z['flow']>.25]=c[z['flow']>.25]*[1,.8,.6];cv2.imwrite(f,c[::-1].astype(np.uint8))
    # 主カメラから見た稜線の仰角
    az=np.radians(np.arange(-38,37,2.));r=np.arange(1250,8000,12.);R,A=np.meshgrid(r,az);h=height(R*np.sin(A),R*np.cos(A)-5,False);e=np.degrees(np.arctan2(h-36,R));i=e.argmax(1);print('方位:仰角@距離',' '.join(f'{np.degrees(a):.0f}:{e[j,i[j]]:.1f}@{r[i[j]]/1000:.1f}' for j,a in enumerate(az)))
if __name__=='__main__':
    t=time.time();(finish if '--finish' in sys.argv and os.path.exists(R_+'/build/mountains_h0.npz') else run)(t);preview()

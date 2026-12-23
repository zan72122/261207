"""岸辺の増幅器: 汀線に沿って岩の護岸・小桟橋・舟小屋・網架・灯りを割り付ける(東岸 y330..690 と西の外れ x<-250)"""
import numpy as np
from core.mb import *
from core import out as O, terrain as T, native as nt, scatter as SC
from core.grammar import pick
from hull import *
from boats import ctx,finish
from quay import pier_part,pier_snow
from west import grad
import layout as Y
def rock(seed,sx=1.4,sy=1.1,sz=.8):
    c=ctx(seed);nu,nv=22,14;a=np.linspace(0,2*np.pi,nu+1);b=np.linspace(-np.pi/2,np.pi/2,nv+1);A,B=np.meshgrid(a,b,indexing='ij');D=np.stack([np.cos(B)*np.cos(A),np.cos(B)*np.sin(A),np.sin(B)],-1);r=np.random.default_rng(seed)
    R=1+sum(.34*np.clip(nt.fbm((D@r.normal(0,1,(3,2)))*.9+seed*3.1,1.,4,seed=seed+k),-1,1) for k in range(3))
    for _ in range(9): n=nrm(r.normal(0,1,3));h=r.uniform(.68,.95);R=np.minimum(R,np.where(D@n>.05,h/np.maximum(D@n,.05),9))   # 割れ面
    P=D*R[...,None]*np.array([sx,sy,sz]);P[-1]=P[0];P[:,0]=P[:,0].mean(0);P[:,-1]=P[:,-1].mean(0);c.dk.grid(P,'rock_dark' if seed%2 else 'rock',wrapu=True);return finish(c,depth=.20,res=.075,seed=seed)
def jetty(seed,L=13.,w=1.9):
    """小桟橋(局所: 岸の原点から +X 沖へ、床 z=1.5)"""
    c=ctx(seed);rng=c.rng;cp=MB(seed);pl=[];sl=[];pier_part(c.m,cp,(0,0),(L,0),w,1.5,pl,rng,slabs=sl);c.m.add(pier_snow(sl,cp,seed,res=.10))
    for p,h in pl: c.m.cyl((p[0],p[1],-3),(p[0],p[1],.45),.13,'harbor_weed',n=7);c.m.cyl((p[0],p[1],.45),(p[0],p[1],h),.125,'wood_wet',n=7);c.m.sphere((p[0],p[1],h+.02),(.15,.15,.10),'snow_fine',7,4);c.m.lathe([(.13,.05),(.23,.10),(.25,.17),(.14,.24)],8,'harbor_rim',M=trans(p[0],p[1],0),caps=False)
    c.m.cyl((L-.4,w*.4,1.5),(L-.4,w*.4,3.5),.05,'wood_dark',n=6);lantern(c,(L-.4,w*.4,3.75),.12,300.,'oil');return c
def workers(o,occ,rng,part,xr,yr,n):
    """既設の物の脇(足場・炉・材木・網・荷から 0.3〜1.6m)に、その物を向いた働き手を立たせる"""
    d=O.load('harbor_'+part);RR={'slipship':9.,'sheers':3.,'forge':4.6,'timber':4.2,'frames':4.,'logs':4.,'crates':2.6,'nets':2.6,'upboat':3.,'sacks':1.8,'barrels':2.2,'sledge':2.,'cart':2.2,'qlamp':.7,'anchor':2.,'rack1':4.2,'rack2':4.2,'rack3':4.2,'row0':2.6,'row1':2.6,'row2':2.6}
    ob=np.array([(M[0,3],M[1,3],RR.get(k,11. if k[:4]=='ware' else 6.5 if k[:2]=='bh' else 3.)) for k,I in d['inst'].items() for M,_,_ in I if k[:3]!='fis']);sl=np.array([(150.,250.),(178.,222.)]);u=nrm(sl[1]-sl[0]);nf=0
    for _ in range(9000):
        q=np.array([rng.uniform(*xr),rng.uniform(*yr)]);cd=float(T.coast_dist(*q))
        if cd<3.5 or cd>24 or nf>=n: continue
        r=np.hypot(ob[:,0]-q[0],ob[:,1]-q[1])-ob[:,2];v=q-sl[0];ds=abs(v@np.array([-u[1],u[0]])) if -4<v@u<44 else 99
        if r.min()<.25 or r.min()>1.6 or ds<8.6 or not occ.free(q+np.array([(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)]),.1): continue
        j=int(r.argmin());occ.add(q+np.array([(-1,-1),(1,-1),(1,1),(-1,1)])*.8);o.place(f'folk{int(rng.integers(10))}',trans(q[0],q[1],float(T.height(*q)))@rotz(np.degrees(np.arctan2(ob[j,1]-q[1],ob[j,0]-q[0]))+rng.normal(0,20)-90.),seed=700+nf);nf+=1
    return nf
def build(o):
    rng=np.random.default_rng(123)
    for k in range(6): c=rock(40+k,1.5-.12*k,1.1+.05*k,.75+.07*(k%3));o.proto(f'srock{k}',c.m)
    for k in range(2): c=jetty(50+k,12.+5*k);o.proto(f'jetty{k}',c.m,c.L)
    line=[q for q in T.iso_road(.6,step=2.2,xr=(-620,300),yr=(-20,556)) if len(q)>20];P=np.concatenate(line);occ=SC.Occupancy()
    for a,b,w in Y.west_piers(): occ.add(Y.strip(a-(b-a)/np.linalg.norm(b-a)*2,b,w+1.4))
    [occ.add(q) for q in Y.mole_strips(17.)]
    for part in('west','east'):   # 既設の舟小屋・船台を避ける
        try: d=O.load('harbor_'+part)
        except Exception: continue
        for n,(w,dp) in {'bh0':(6.4,9.),'bh1':(5.6,8.),'bh2':(6.8,9.5),'bh3':(5.8,8.5),'bh4':(7.6,10.5)}.items():
            for M,_,_ in d['inst'].get(n,[]): occ.add(SC.foot(M[0,3]-0*M[0,1],M[1,3],np.degrees(np.arctan2(M[1,0],M[0,0])),w,dp))
    occ.add(Y.strip((147.,253.),(180.,220.),20.))
    for x,y,L,w in((176.,262.,30.,3.2),(192.,298.,26.,2.8),(128.,211.,20.,2.8)): from west import shore;a=shore(x,y,2.8);g=grad(*a);occ.add(Y.strip(a+g*2,a-g*L,w+1.4))
    nj=nb=nr=0;s=0
    wild=lambda p:(p[1]>332 and p[0]>150) or p[0]<-252
    for i,p in enumerate(P):   # 小桟橋+舟小屋の組
        if not wild(p) or i%9: continue
        if rng.random()<.35: continue
        g=grad(*p);yaw=np.degrees(np.arctan2(g[1],g[0]))-90;a=p+g*2.4;k=int(rng.integers(2));f=Y.strip(a,a-g*(14+5*k),3.4)
        if occ.free(f,.6): occ.add(f);o.place(f'jetty{k}',trans(a[0],a[1],0)@rotz(yaw-90),seed=i);nj+=1;q=a-g*8+np.array([-g[1],g[0]])*rng.choice([-1,1])*2.1;o.place(pick(rng,['row0','row1','row2']),trans(q[0],q[1],0)@rotz(yaw+90+rng.uniform(-5,5)),seed=i)
        t=np.array([-g[1],g[0]]);b=p+t*rng.choice([-1,1])*rng.uniform(6.5,8)-g*2.6;g2=grad(*b);y2=np.degrees(np.arctan2(g2[1],g2[0]))-90;f=SC.foot(b[0],b[1],y2,6.8,9.5)
        if occ.free(f,.5) and rng.random()<.8: occ.add(f);o.place(f'bh{int(rng.integers(5))}',trans(b[0],b[1],0)@rotz(y2),seed=i);nb+=1
    for i,p in enumerate(P):   # 汀線の岩: 大きさは幂分布、すき間を小岩で埋める
        if -90.5<p[0]<91 and p[1]>190: continue
        g=grad(*p);t=np.array([-g[1],g[0]])
        for _ in range(1 if not wild(p) else 2):
            s=min(.45*(1-rng.random())**-.45,1.9);q=p+g*rng.uniform(-1.2,1.9)+t*rng.uniform(-1.1,1.1);d=float(T.coast_dist(*q));f=np.array([q+np.array(v)*s for v in((-1,-1),(1,-1),(1,1),(-1,1))])
            if not occ.free(f,-.2): continue
            z=-1.2+3.4*np.clip(d/3,0,1);o.place(f'srock{int(rng.integers(6))}',trans(q[0],q[1],max(z,-.15)+.10*s)@rotz(rng.uniform(0,360))@rotx(rng.uniform(-14,14))@scale(s),seed=i);nr+=1
    n2=0
    for k in range(260):   # 岸の道の灯りと荷
        p=P[int(rng.integers(len(P)))]
        if not wild(p): continue
        g=grad(*p);q=p+g*rng.uniform(8,20);yaw=np.degrees(np.arctan2(g[1],g[0]))-90;kd=pick(rng,['qlamp','rack1','row1','upboat','row0','nets','crates','barrels','logs','folk3','folk6']);r={'rack1':(7.6,2.4),'logs':(6.6,2.6),'upboat':(5,2.),'row0':(5,2.),'qlamp':(9.,9.),'folk3':(1,1),'folk6':(1,1)}.get(kd,(3.4,3.));f=SC.foot(q[0],q[1],yaw,*r)
        if not occ.free(f,.5): continue
        occ.add(f);c=f.mean(0);o.place(kd,trans(c[0],c[1],float(T.height(*c))+.02)@rotz(yaw+rng.normal(0,10)),seed=k,lit=1.);n2+=1
        if n2>70: break
    nf=workers(o,occ,rng,'east',(112,206),(190,322),22)+workers(o,occ,rng,'west',(-250,-96),(130,210),24)
    print('働き手',nf,'小桟橋',nj,'舟小屋',nb,'岩',nr,'物',n2)

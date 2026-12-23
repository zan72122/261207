"""H6 東: 造船所(船台・肋骨の並ぶ建造中の船・足場・支柱・木材・鍛冶場の炉)と倉庫。湾の東岸 y200..330"""
import numpy as np
from core.mb import *
from core import out as O, terrain as T, native as nt, snow as S, grammar as G, scatter as SC
from core.grammar import pick
from hull import *
from ship import line,coil,barrel,crate
from boats import ctx,finish
from quay import pier_part,pier_snow
from west import grad,shore,boathouse
import layout as Y
def slipship(o,cx,cy,yaw,zg):
    """建造中の船。局所: 舳先=+X(陸側が高い船台)、竜骨下端 z=1.1"""
    c=ctx(71);m=c.m;d=c.dk;h=Hull(L=26.,B=7.4,T=2.6,D=2.8,sf=1.3,sa=1.2,um=.5,pb=2.6,ps=2.3,tw=.5,Rb=2.2,Rs=1.5,eb=1.4,es=2.1);tilt=trans(0,0,3.7)@roty(-2.2);R=MB(1);rng=c.rng
    us=np.linspace(.03,.965,27)
    for i,u in enumerate(us):   # 肋骨
        zk,zs=float(h.zk(u)),float(h.zs(u));zt=zs-(0 if i%5 else -.35)-(rng.uniform(.0,1.6) if u>.72 or u<.14 else 0);z=zk+(zt-zk)*np.linspace(0,1,13)**1.35
        for s in(-1,1): q=h.P(np.full(13,u),np.minimum(z,zs),s);q[:,2]=z;R.sweep(q,[(-.10,-.11),(.10,-.11),(.10,.11),(-.10,.11)],'harbor_newwood',up=(1,0,0),smooth=False)
        if .1<u<.9: q=h.P(u,zk+.5);R.box((q[0],0,zk+.32),(.2,2*q[1],.34),'harbor_newwood')
        if i%3==1 and .15<u<.85: q=h.P(u,zs-.9);R.box((q[0],0,zs-.9),(.18,2*q[1],.2),'harbor_newwood')
    k=np.stack([np.linspace(-12.6,11.,9),np.zeros(9),np.full(9,-2.62)],-1);R.sweep(k,[(-.19,-.28),(.19,-.28),(.19,.28),(-.19,.28)],'wood_mid',smooth=False);z=np.linspace(-2.6,h.zs(1.)+.7,12);q=h.P(np.ones(12),np.minimum(z,h.zs(1.)));q[:,1]=0;q[:,2]=z;R.sweep(q,[(-.17,-.26),(.17,-.26),(.17,.26),(-.17,.26)],'wood_mid',up=(0,1,0),smooth=False);q=h.P(0.,h.zs(0.));R.sweep([h.P(0.,-2.6)*[1,0,1],h.P(0.,1.)*[1,0,1],q*[1,0,1]],[(-.17,-.24),(.17,-.24),(.17,.24),(-.17,.24)],'wood_mid',up=(0,1,0),smooth=False);yy=np.linspace(-1,1,9);[R.box((h.P(0.,zz)[0],0,zz),(.18,2*float(h.P(0.,zz)[1]),.2),'harbor_newwood') for zz in(.9,1.8,2.7,3.7)]
    for s,fr in((1,.46),(-1,.62)):   # 張りかけの外板
        uu=np.linspace(.03,.97,40);n=int(fr*14)
        for j in range(n):
            a,b=j/14,(j+1)/14-.008;e=.97 if j<n-3 else rng.uniform(.45,.85);u2=np.linspace(.03 if j<n-2 else rng.uniform(.05,.3),e,34);zz=lambda f:h.zk(u2)+(h.zs(u2)-h.zk(u2))*f;P_=np.stack([h.P(u2,zz(a),s)+[0,s*.14,0],h.P(u2,zz(b),s)+[0,s*.14,0]],1);emit(R,P_,'harbor_hull_oak' if j%4 else 'harbor_newwood',out=np.array([0,-s*50,0]))
            P2=P_-np.array([0,s*.07,0]);emit(R,P2,'harbor_newwood',out=np.array([0,s*50,0]))
    for fr in(.55,.80,.985):   # 縦通材
        for s in(-1,1): u2=np.linspace(.05,.95,30);R.sweep(h.P(u2,h.zk(u2)+(h.zs(u2)-h.zk(u2))*fr,s)+[0,s*.14,0],[(-.05,-.10),(.05,-.10),(.05,.10),(-.05,.10)],'harbor_newwood',smooth=False)
    d.add(R,tilt)
    for x in np.arange(-13,13,1.7): d.box((x,0,.5+.038*x+.02),(.35,3.2,.9),'wood_dark')
    for s in(-1.25,1.25): d.sweep([(-24.,s,-1.35),(-13,s,.02+.40),(12,s,1.40)],[(-.2,-.16),(.2,-.16),(.2,.16),(-.2,.16)],'wood_wet',smooth=False)
    for x in np.arange(-24,-13,1.6): d.box((x,0,-1.0+.12*(x+24)),(.3,3.4,.25),'wood_wet')
    for u in np.linspace(.12,.88,9):   # 支柱
        for s in(-1,1): q=xf(h.P(u,1.0,s),tilt);d.cyl(q+[0,s*.05,0],(q[0]+rng.normal(0,.1),q[1]+s*2.3,-.1),.09,'bark',n=7)
    for s in(-1,1):   # 足場3段と梯子
        X=np.linspace(-13,12.5,10)
        for x in X:
            for y in(4.75,6.0): d.cyl((x,s*y,-.4),(x+rng.normal(0,.05),s*y,8.4 if y<5 else 8.0),.065,'bark',n=6)
            for zz in(2.3,4.5,6.7): d.cyl((x,s*4.5,zz),(x,s*6.2,zz),.05,'bark',n=5)
        for zz in(2.3,4.5,6.7):
            for y in(4.95,5.32,5.70):
                x=-13.2
                while x<12.4: l=rng.uniform(3.4,5.0);x1=min(x+l,12.8);d.box(((x+x1)/2,s*y,zz+.08),(x1-x,.33,.05),'wood_light' if rng.random()<.7 else 'wood_mid');x=x1+(.1 if rng.random()<.8 else 1.6)
            d.cyl((-13.3,s*6.02,zz+1.),(12.9,s*6.02,zz+1.),.04,'bark',n=5)
        for i in range(0,9,2): d.cyl((X[i],s*6.05,0),(X[i+1],s*6.05,4.5),.045,'bark',n=5);d.cyl((X[i+1],s*6.05,2.3),(X[i],s*6.05,6.7),.045,'bark',n=5)
        for q in range(2): xa=-6+q*11;[d.cyl((xa+e,s*6.5,0),(xa+1.0+e,s*6.1,4.7),.035,'wood_mid',n=5) for e in(-.2,.2)];[d.cyl((xa-.2+.95*t,s*(6.5-.38*t),4.5*t),(xa+.2+.95*t,s*(6.5-.38*t),4.5*t),.02,'wood_mid',n=4) for t in np.linspace(.06,.97,13)]
        for i,x in enumerate((-9,-1.5,6.)): lantern(c,(x,s*5.95,3.95+2.2*(i%2)),.12,300.,'oil',hang=.25)
    lantern(c,(0.,0,4.6),.13,260.,'hearth',hang=.6);lantern(c,(7.,.6,4.9),.12,240.,'hearth',hang=.5)
    finish(c,depth=.13,res=.08,seed=7);o.proto('slipship',c.m,c.L);o.place('slipship',trans(cx,cy,zg)@rotz(yaw),seed=2)
def sheerlegs(o,x,y,z,yaw):
    c=ctx(72);m=c.m;top=np.array([0,4.5,15.5]);[m.cyl((s*3.2,0,-.2),top+[s*.15,0,0],.22,'harbor_spar',r1=.13,n=9) for s in(-1,1)];m.cyl((0,-7.5,0),top,.06,'harbor_line',n=5);[line(c,top,(s*7,-6,.2),.03,.2) for s in(-1,1)];[m.cyl(top+[e,.1,-.2],(e,4.6,6.2),.02,'harbor_line',n=4) for e in(-.08,.0,.08)];m.box((0,4.6,5.95),(.3,.25,.6),'wood_dark');m.cyl((-1.6,4.6,4.9),(1.6,4.6,5.1),.24,'bark',n=10);line(c,(0,4.6,5.7),(-1.1,4.6,5.1),.02,0);line(c,(0,4.6,5.7),(1.1,4.6,5.15),.02,0);lantern(c,top+[0,0,.45],.13,340.,'gas');o.proto('sheers',c.m,c.L);o.place('sheers',trans(x,y,z)@rotz(yaw),seed=1)
def forge(o,x,y,z,yaw):
    """鍛冶場: 開いた正面から炉の火"""
    c=ctx(73);m=c.m;d=c.dk;w,dp,h=6.4,5.4,2.9;st=dict(trim='wood_dark',wall='vplank_tar',roof='slate',r=.4);A=[trans(w/2,0,.3)@rotz(90),trans(w/2,dp,.3)@rotz(180),trans(-w/2,dp,.3)@rotz(-90)];m.box((0,dp/2,-.6),(w+.2,dp+.2,1.8),'rubble')
    for M,W in zip(A,(dp,w,dp)): G.facade(c,M,W,[(h,'vplank_tar')],st,ground='window',lit=.9)
    for xx in(-w/2,-.9,w/2): m.box((xx,.05,.3+h/2),(.22,.22,h),'wood_dark')
    m.box((0,.05,.3+h-.1),(w+.2,.25,.25),'wood_dark');G.roof_gable(c,w,dp,.3+h,40,st,axis='x',over=.7,chim=0);m.box((1.7,dp-1.1,2.8),(1.7,1.5,5.8),'brick');m.box((1.7,dp-2.0,.8),(1.9,1.3,1.0),'brick');m.box((1.7,dp-2.0,2.3),(2.1,1.5,.14),'iron');c.L.append(O.Out.light_quad((.95,dp-2.62,1.32),(2.45,dp-2.62,1.32),(2.45,dp-1.6,1.42),(.95,dp-1.6,1.42),spd='hearth',L=260.,p=1.,group=1));c.L.append(O.Out.light_quad((.95,dp-2.64,1.35),(2.45,dp-2.64,1.35),(2.45,dp-2.64,1.60),(.95,dp-2.64,1.60),spd='hearth',L=160.,p=1.,group=1));m.lathe([(.28,.3),(.24,.85)],9,'bark',M=trans(-.2,1.8,0));m.box((-.2,1.8,1.0),(.75,.24,.26),'iron');m.cyl((.15,1.8,1.03),(.5,1.8,1.1),.10,'iron',r1=.02,n=8);[m.cyl((-2.9+.18*i,dp-.35,.35),(-2.8+.18*i,dp-.2,2.4),.03,'iron',n=5) for i in range(6)];lantern(c,(-1.9,.6,2.6),.12,280.,'oil',hang=.3);c.info={};f=G.finish(c,{},.24,.08);o.proto('forge',f['mesh'],f['lights'],f['special']);o.place('forge',trans(x,y,z)@rotz(yaw),seed=1)
def timber():
    c=ctx(74);r=c.rng
    for lv in range(6):
        for j in range(5): c.dk.box((r.normal(0,.12),(j-2)*.52+r.normal(0,.01),.22+lv*.30),(6.4+r.normal(0,.3),.46,.22),['harbor_newwood','wood_light','wood_mid'][int(r.integers(3))])
        for x in(-2.2,0,2.2): c.dk.box((x,0,.08+lv*.30),(.10,2.7,.08),'wood_dark')
    return finish(c,depth=.16,res=.06,seed=4)
def frames():
    """曲げ木(肋骨材)の山と木挽き台"""
    c=ctx(75);r=c.rng
    for i in range(12): t=np.linspace(0,1,9);R=2.6+r.normal(0,.15);a=.2+t*1.35;c.dk.sweep(np.stack([R*np.cos(a)+r.normal(0,.08)-1.6,(i-6)*.24+0*t,R*np.sin(a)-.35],-1),[(-.09,-.10),(.09,-.10),(.09,.10),(-.09,.10)],'harbor_newwood',up=(0,1,0),smooth=False)
    for x in(-3.6,-5.6): [c.dk.sweep([(x-.4*s,yy,0),(x+.4*s,yy,1.15)],[(-.05,-.05),(.05,-.05),(.05,.05),(-.05,.05)],'wood_mid',smooth=False) for s in(-1,1) for yy in(-.5,.5)];c.dk.box((x,0,.72),(.12,1.2,.12),'wood_mid')
    c.dk.cyl((-6.6,0,1.05),(-2.6,.05,1.05),.22,'bark',n=10);return finish(c,depth=.12,res=.05,seed=5)
def build(o):
    rng=np.random.default_rng(66);p=shore(162.,238.,9.);g=grad(*p);t=np.array([-g[1],g[0]]);yaw=np.degrees(np.arctan2(g[1],g[0]));c=p+g*5.;slipship(o,c[0],c[1],yaw,2.15);W=lambda a,b:p+g*a+t*b;yt=yaw-90
    q=W(8,-15);sheerlegs(o,q[0],q[1],2.2,yaw-90+20);q=W(9,14);forge(o,q[0],q[1],2.2,yaw+90)
    for n,c in(('timber',timber()),('frames',frames())): o.proto(n,c.m,c.L)
    occ=SC.Occupancy();occ.add(Y.strip(p-g*16,p+g*24,15.));occ.add(SC.foot(*W(9,14),yaw+90,8,8))
    m=MB(1);pl=[];caps=MB(2)   # 艤装桟橋
    for (x,y,L,w) in((176.,262.,30.,3.2),(192.,298.,26.,2.8),(128.,211.,20.,2.8)):
        a=shore(x,y,2.8);g2=grad(*a);cp=MB(int(L));sl=[];pier_part(m,cp,a,a-g2*(L+3),w,1.8,pl,rng,slabs=sl);caps.add(pier_snow(sl,cp,30));o.place('qlamp',trans(*(a-g2*(L+2.4)),1.8)@scale(.85),seed=int(x));o.place('qlamp',trans(*(a-g2*L*.4),1.8)@scale(.85),seed=int(x)+1);occ.add(Y.strip(a+g2*5,a-g2*L,w+1.5))
        n2=np.array([-g2[1],g2[0]])
        for k,(s,kd) in enumerate(((1,'fish1'),(-1,'row1'),(-1,'row0'),(-1,'fish4'))): q=a-g2*({0:17,1:11.5,2:17,3:24.5}[k])+n2*s*(w/2+(2.6 if kd=='fish1' else 1.9 if kd=='fish4' else 1.4));o.place(kd,trans(q[0],q[1],0)@rotz(np.degrees(np.arctan2(g2[1],g2[0]))+(180 if k%2 else 0)),seed=k+int(x),lit=.8) if T.coast_dist(*q)<-3 else None
    o.mesh('epier_under',m);o.mesh('epier_deck',caps);c2=MB(5)
    for p_,h in pl: c2.cyl((p_[0],p_[1],-3),(p_[0],p_[1],.45),.15,'harbor_weed',n=8);c2.cyl((p_[0],p_[1],.45),(p_[0],p_[1],h),.145,'wood_wet',n=8);c2.sphere((p_[0],p_[1],h+.02),(.17,.17,.11),'snow_fine',8,5)
    o.mesh('epiles',c2);nb=0;wd=[9.4,8.2,10.5,8.8,9.]
    XY=np.stack([np.interp(np.linspace(0,1,80),[0,.3,.62,1],[96,140,176,206]),np.interp(np.linspace(0,1,80),[0,.3,.62,1],[206,216,251,330])],-1)
    last=-1
    for k,(x,y) in enumerate(XY[::2]):   # 岸沿いの倉庫と舟小屋
        d0=10.;p2=shore(x,y,d0);g2=grad(*p2);yw=np.degrees(np.arctan2(g2[1],g2[0]))-90+rng.normal(0,2);i=int(rng.choice([v for v in range(5) if v!=last]));f=SC.foot(p2[0],p2[1],yw,wd[i]+1.,12.5)
        if occ.free(f,.6) and rng.random()<.8: occ.add(f);o.place(f'ware{i}',trans(p2[0],p2[1],2.15)@rotz(yw),seed=400+k);nb+=1;last=i
    nr=0;LP=[]
    for k in range(400):
        i=int(rng.integers(80));p2=shore(*XY[i],rng.uniform(4,21));g2=grad(*p2);yw=np.degrees(np.arctan2(g2[1],g2[0]))-90+rng.normal(0,8);kd=pick(rng,['timber','timber','frames','logs','crates','barrels','upboat','anchor','sledge','cart','qlamp','qlamp','nets','sacks']);r={'timber':(7.,3.2),'frames':(7.4,3.4),'logs':(6.6,2.6),'upboat':(5,2.),'qlamp':(.8,.8)}.get(kd,(3.2,2.8));f=SC.foot(p2[0],p2[1],yw,*r)
        if not occ.free(f,.4): continue
        if kd=='qlamp':
            if any(np.hypot(*(p2-q))<16 for q in LP): continue
            LP.append(p2)
        occ.add(f);cx,cy=f.mean(0);o.place(kd,trans(cx,cy,float(T.height(cx,cy))+.02)@rotz(yw),seed=k);nr+=1
        if nr>60: break
    print('倉庫',nb,'置き物',nr,'船台',p,yaw)

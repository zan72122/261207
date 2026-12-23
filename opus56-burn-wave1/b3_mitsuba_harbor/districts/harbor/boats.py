"""湾内の船の複製元: 蒸気の曳船・客船, 漁船5種, 艀2種, 手漕ぎ舟, 灯籠舟, 浮標, 杭, 水鳥"""
import numpy as np
from core.mb import *
from core import out as O, snow as S, grammar as G, native as nt
from core.grammar import pick
from hull import *
from ship import line,coil,barrel,crate,rowboat,S_cap
WD=dict(trim='wood_dark',r=.5);WT=dict(trim='trim_white',r=.5)
def ctx(seed): c=G.Ctx(np.random.default_rng(seed));c.nl=0;c.dk=MB(seed);return c
def cabin(c,x,y,z,l,w,h,wall,roof='wood_dark',win=(2,1),wh=.5,ww=.5,L=22.,door='x+',st=WD,over=.18,lit=1.,camber=.10):
    """甲板室。win=(側面の窓数, 前後面の窓数)"""
    d=c.dk;d.box((x,y,z+h/2-.1),(l,w,h+.2),wall);t=np.linspace(-1,1,7);R=np.stack([np.stack([np.full(7,x+s*(l/2+over)),y+t*(w/2+over),z+h+.03+camber*(1-t*t)],-1) for s in(-1,1)],0);emit(d,R,roof,out=(x,y,-30));R2=R-[0,0,.09];emit(d,R2,roof,out=(x,y,60));
    for s in(-1,1): d.box((x,y+s*(w/2+over),z+h-.015),(l+2*over,.05,.10),roof);e=np.concatenate([R[(s+1)//2],R2[(s+1)//2][::-1]]);d.poly(e if s>0 else e[::-1],roof)
    for s in(-1,1):
        for q in (np.arange(win[0])+.5)/max(win[0],1)-.5: G.window(c,wallM(np.array([x+q*l*.92,y+s*(w/2+.012),z+h*.60]),(0,s,0)),ww,wh,st,lit=lit,L=L,spd='window',mull=(2,1),item=False,depth=.03,sill=False)
        fr='x+' if s>0 else 'x-'
        if fr==door: G.door(c,wallM(np.array([x+s*(l/2+.012),y,z]),(s,0,0)),.62,min(1.75,h-.2),st,lit=lit)
        else:
            for q in (np.arange(win[1])+.5)/max(win[1],1)-.5: G.window(c,wallM(np.array([x+s*(l/2+.012),y+q*w*.92,z+h*.60]),(s,0,0)),ww,wh,st,lit=lit,L=L,spd='window',mull=(2,1),item=False,depth=.03,sill=False)
    return z+h+.1
def pole(c,x,z0,H,r=.09,mat='harbor_spar',hl=None,shr=2,stay=True,rk=.02,aft=1.3):
    m=c.m;P=lambda z:np.array([x-rk*(z-z0),0,z]);m.cyl(P(z0-.2),P(H),r,mat,r1=r*.5,n=8);m.sphere(P(H+.04),r*.75,'harbor_gilt',6,4)
    if hl is not None:
        for s in(-1,1):
            for i in range(shr): u=x/hl.L+.5-(.25+i*.55)/hl.L*aft;line(c,hl.P(u,hl.zs(u),s),P(H*.86+z0*.14),.013,0)
        if stay: line(c,hl.P(.99,hl.zs(.99))*[1,0,1],P(H*.88+z0*.12),.014,.03)
    return P
def boomsail(c,a,b,r,mat,seed=1):
    a=np.asarray(a,float);b=np.asarray(b,float);Y=MB(seed);r=r*.62;l=np.linalg.norm(b-a);Y.cyl(a,b,.07,'harbor_spar',r1=.05,n=7);t=np.linspace(.05,.94,max(10,int(l*6)));n=nt.fbm(np.stack([t*l*1.2+seed,t*0],-1),1.,3,seed=seed);gk=np.abs((t*l/.8)%1-.5)<.15;q=np.linspace(0,2*np.pi,9)[:-1]
    Y.sweep(a+(b-a)*t[:,None]+np.array([0,0,r*1.05]),[(np.cos(k),1.2*np.sin(k)) for k in q],mat,scl=np.where(gk,.78,1)*r*(1+.4*n)*(1-.35*t));c.m.add(S_cap(Y,.045,.05,seed))
def sidelights(c,hl,u,dz=.7,r=.10,L=240.):
    for s,sp in((1,'lantern_red'),(-1,'lantern_green')): p=hl.P(u,hl.zs(u),s)+np.array([0,-s*.10,dz]);lantern(c,p,r*.6,L*.075,sp);c.m.box(p+[0,-s*.03,r*2.2],(r*4.6,r*3.8,.02),'iron');c.m.box(p+[0,-s*r*1.7,0],(r*5,.02,r*4.2),'timber_tar');c.m.box(p+[-r*2.2,-s*r*.2,0],(.02,r*3.2,r*4.2),'iron');c.m.cyl(p-[0,0,r*1.6],hl.P(u,hl.zs(u),s)-[0,s*.10,.05],.025,'wood_dark',n=4)
def netpile(m,c0,rx,ry,h,seed,mat='harbor_net',floats=10):
    """網の山: 凹凸のある塚+畳み筋+浮き"""
    rng=np.random.default_rng(seed);nu,nv=26,9;a=np.linspace(0,2*np.pi,nu+1);v=np.linspace(0,1,nv+1);A,V=np.meshgrid(a,v,indexing='ij');n=nt.fbm(np.stack([np.cos(A)*2+seed,np.sin(A)*2+V*2],-1),1.3,3,seed=seed);R=np.cos(V*np.pi/2)**.7*(1+.22*n)*(1+.05*np.sin(V*40+A*3));Z=h*np.sin(V*np.pi/2)*(1+.25*n);P=np.stack([c0[0]+rx*R*np.cos(A),c0[1]+ry*R*np.sin(A),c0[2]+Z],-1);P[-1]=P[0];m.grid(P,mat,wrapu=True)
    for k in range(floats): a=rng.uniform(0,6.28);v=rng.uniform(.2,.9);r=np.cos(v*np.pi/2)**.7*1.05;m.sphere((c0[0]+rx*r*np.cos(a),c0[1]+ry*r*np.sin(a),c0[2]+h*np.sin(v*np.pi/2)+.04),.075,pick(rng,['berry','harbor_newwood','harbor_flag_y']),7,5)
def finish(c,hl=None,depth=.12,res=.06,ice=True,seed=1,excl=('iron','brass','harbor_gilt')):
    excl=tuple(excl)+(tuple(hl.skin) if hl is not None else ());c.m.add(snowcap(c.dk,depth,res,seed,exclude=excl,edge=.09))
    if hl is not None and ice:
        for s in(1,-1): S.icicles(c.rng,hl.P(.93,hl.zs(.93)-.06,s)+[0,s*.05,0],hl.P(.62,hl.zs(.62)-.06,s)+[0,s*.05,0],lmax=.32,mb=c.ice,step=.22,rmax=.018)
    c.hl=hl;return c
def setsail(c,Q,mat='harbor_sail_tan',belly=.55,side=1,seed=1,battens=5):
    """張った帆: 四隅 Q(下前,下後,上後,上前) を膨らませた表裏の布と縫い目・綱"""
    Q=np.asarray(Q,float);nu,nv=18,16;U,V=np.meshgrid(np.linspace(0,1,nu+1),np.linspace(0,1,nv+1),indexing='ij');P=((1-U)*(1-V))[...,None]*Q[0]+(U*(1-V))[...,None]*Q[1]+(U*V)[...,None]*Q[2]+((1-U)*V)[...,None]*Q[3];n=nt.fbm(np.stack([U*5+seed,V*5],-1),1.,3,seed=seed);b=belly*side*(np.sin(U**.75*np.pi)*(.35+.65*np.sin(V*np.pi*.92)))+.05*n;P[...,1]+=b
    for s in(-1,1): emit(c.m,P+np.array([0,s*.012,0]),mat,out=np.array([P[...,0].mean(),P[...,1].mean()-s*60,P[...,2].mean()]))
    for e in(P[:,0],P[:,-1],P[0],P[-1]): c.m.tube(e,.028,'harbor_line',n=5)
    for j in range(2,nv,4): c.m.tube(P[:,j]+[0,side*.03,0],.012,'harbor_line',n=3,caps=False);[c.m.cyl(P[i,j]+[0,-.03,0],P[i,j]+[0,-.03,-.35],.010,'harbor_line',n=3) for i in range(1,nu,3)]
def fishing(seed,k,sail=False):
    """漁船5種。k=0:北方型両頭帆漁船(ノルドランド風) 1:木造カッター(操舵室後部) 2:小型蒸気トロール 3:二檣ケッチ 4:発動機の小舟"""
    c=ctx(seed);d=c.dk;rng=c.rng
    if k==0:
        h=Hull(L=11.,B=2.9,T=.7,D=.85,sf=1.35,sa=1.1,um=.5,pb=2.,ps=2.,tw=.05,Rb=.9,Rs=-.7,eb=1.2,es=1.2,mb=1.2,ms=1.2);h.shell(d,[(.7,'harbor_hull_oak'),(.86,'harbor_hull_green'),(1.,'harbor_hull_white')],zw=.2,nu=40,nl=4,nt=8,boot='timber_tar');h.rail(d,'wood_dark',w=.12,h=.07,n=36);z=lambda u:.32+0*np.asarray(u);h.deck(d,'harbor_deck',z,.06,.94,n=26,inset=.10,inner='wood_dark')
        p=h.P(1.,h.zs(1.))*[1,0,1];d.sweep(spline([p-[.1,0,.2],p+[.10,0,.5],p+[.02,0,1.0]],8),[(-.07,-.10),(.07,-.10),(.07,.10),(-.07,.10)],'harbor_hull_oak',up=(0,1,0),smooth=False)
        p=h.P(0.,h.zs(0.))*[1,0,1];d.sweep(spline([p+[.1,0,-.2],p+[-.12,0,.35],p+[-.05,0,.75]],8),[(-.06,-.09),(.06,-.09),(.06,.09),(-.06,.09)],'harbor_hull_oak',up=(0,1,0),smooth=False)
        zt=cabin(c,-3.1,0,.35,2.2,1.7,1.35,'harbor_hull_white',win=(2,1),wh=.36,ww=.42,L=24.,door='x+');P=pole(c,.5,.35,9.2,.12,hl=h,shr=3);boomsail(c,(-.1,.0,2.05),(-.1+.01,0,2.05)+np.array([2.6,2.0,.2])*0+np.array([5.2,0.,.35]),.19,'harbor_sail_tan',seed)
        for q in(1.5,3.):d.box((q,0,.75),(.28,2.*float(h.P(q/11+.5,.75)[1])-.1,.06),'wood_light')
        netpile(d,(-1.0,-.3,.36),.9,.7,.55,seed);[barrel(d,(2.2,y,.36),.24,.62) for y in(-.4,.35)];lantern(c,P(4.6)+[.35,0,0],.11,320.,'gas',hang=.2);sidelights(c,h,.72,.45);lantern(c,(-4.4,0,1.95),.09,240.,'oil');c.m.cyl((-4.4,0,1.8),(-4.4,0,1.1),.03,'wood_dark',n=5)
    if k==1:
        h=Hull(L=14.,B=4.2,T=1.3,D=1.35,sf=1.2,sa=.5,um=.5,pb=2.4,ps=2.2,tw=.5,Rb=.9,Rs=.9,eb=1.3,es=1.8);h.shell(d,[(.78,'harbor_hull_blue'),(1.,'harbor_hull_white')],nu=40,nl=4,nt=9);h.rail(d,'wood_mid',w=.16,h=.08,n=36);h.wale(d,'harbor_hull_white',.62,.05,.10,n=36);z=lambda u:.75+.9*np.clip(np.asarray(u)-.55,0,1)**1.5;h.deck(d,'harbor_deck',z,.02,.97,n=26,inset=.12,inner='harbor_hull_white')
        zt=cabin(c,-3.3,0,.75,2.6,2.2,2.05,'harbor_hull_white',win=(2,3),wh=.55,ww=.48,L=26.,door='x-');d.cyl((-3.9,.6,zt-.1),(-3.9,.6,zt+1.0),.09,'iron',n=8);d.box((-.9,0,1.05),(2.0,1.7,.6),'wood_dark');d.box((-.9,0,1.38),(1.8,1.5,.08),'sailcloth',bevel=.03)
        P=pole(c,2.0,.9,10.2,.12,hl=h,shr=3);boomsail(c,(1.75,0,2.5),(-2.8,0,3.5),.20,'harbor_sail',seed);P2=pole(c,-5.4,.75,6.2,.08,hl=h,shr=1,stay=False);boomsail(c,(-5.5,0,1.9),(-7.4,0,2.3),.13,'harbor_sail',seed+1);lantern(c,P(5.4)+[.35,0,0],.12,340.,'gas',hang=.2);sidelights(c,h,.42,1.0);lit_string(c,h.P(.99,h.zs(.99))*[1,0,1],P(9.9),.5,step=.9);lit_string(c,P(9.9),P2(6.0),.6,step=.9)
        netpile(d,(4.2,.2,1.0),.8,.9,.6,seed,'harbor_net_blue');coil(d,(.9,1.1,.80));crate(d,(.8,-1.1,.78),.55,12)
    if k==2:
        h=Hull(L=21.,B=5.4,T=1.9,D=1.9,sf=1.9,sa=.9,um=.5,pb=2.5,ps=2.4,tw=.45,Rb=.6,Rs=1.7,eb=1.3,es=2.);h.shell(d,[(.86,'harbor_iron_hull'),(1.,'harbor_hull_white')],nu=48,nl=4,nt=10);h.rail(d,'wood_dark',w=.18,h=.08,n=44);z=lambda u:1.05+1.4*np.clip(np.asarray(u)-.5,0,1)**1.4;h.deck(d,'harbor_deck',z,.02,.97,n=30,inset=.14,inner='harbor_hull_ochre')
        cabin(c,-3.8,0,1.05,6.4,2.7,1.9,'harbor_hull_ochre',win=(5,2),wh=.45,ww=.45,L=20.,door='x-');zt=cabin(c,-1.6,0,3.1,2.2,2.5,1.95,'harbor_hull_white',win=(2,3),wh=.65,ww=.52,L=26.,door='x-');funnel(c,-4.4,0,3.05,.52,3.3,'harbor_funnel');P=pole(c,5.0,1.4,11.5,.15,hl=h,shr=4);P2=pole(c,-8.1,1.05,8.6,.11,hl=h,shr=2,stay=False);boomsail(c,(-8.2,0,2.6),(-10.8,0,3.0),.15,'harbor_sail_tan',seed)
        c.m.cyl((4.8,0,2.9),(.9,0,5.4),.09,'harbor_spar',n=7);line(c,(.9,0,5.4),P(10.4),.018,.05);d.cyl((1.4,-.8,1.75),(1.4,.8,1.75),.32,'iron',n=12);[d.box((1.4,s*.9,1.5),(.7,.12,1.0),'iron') for s in(-1,1)]
        for s in(-1,1): g=np.array([[3.4,s*2.35,1.6],[3.3,s*2.45,3.5],[3.9,s*2.45,3.5],[4.0,s*2.35,1.6]]);c.m.tube(g,.07,'iron',n=6)
        for s in(1,-1): [porthole(c,p+n*.02,n,.14,20.,lit=.9) for p,n in h.ports((.14,.20,.26,.86,.90),1.15,s)]
        lantern(c,P(8.2)+[.4,0,0],.13,380.,'gas',hang=.3);lantern(c,P(5.2)+[-.45,0,0],.13,380.,'tungsten',hang=.3);sidelights(c,h,.47,2.6);netpile(d,(-6.2,1.2,1.1),.9,.7,.6,seed);[crate(d,(6.4+.6*(i%2),-.5+.62*(i//2),1.62),.5,rng.uniform(-8,8)) for i in range(4)];smoke_ring=None
    if k==3:
        h=Hull(L=17.,B=4.7,T=1.6,D=1.55,sf=1.1,sa=.6,um=.5,pb=2.4,ps=2.2,tw=.55,Rb=1.5,Rs=1.3,eb=1.4,es=1.9);h.shell(d,[(.80,'harbor_hull_tar'),(.9,'harbor_hull_red'),(1.,'harbor_hull_tar')],nu=44,nl=4,nt=10);h.rail(d,'wood_mid',w=.16,h=.08,n=40);z=lambda u:.95+.8*np.clip(np.asarray(u)-.5,0,1)**1.5;h.deck(d,'harbor_deck',z,.02,.97,n=28,inset=.12,inner='harbor_hull_green')
        cabin(c,-4.2,0,.95,2.8,2.4,1.15,'wood_mid',win=(3,2),wh=.32,ww=.42,L=24.,door='x+');d.box((.2,0,1.2),(2.4,2.,.5),'wood_dark');d.box((.2,0,1.48),(2.2,1.8,.08),'sailcloth',bevel=.03);P=pole(c,2.9,1.1,13.4,.16,hl=h,shr=4);P2=pole(c,-5.6,.95,10.2,.12,hl=h,shr=3,stay=False);
        if not sail: boomsail(c,(2.6,0,2.6),(-3.6,0,3.3),.24,'harbor_sail_tan',seed);boomsail(c,(-5.8,0,2.6),(-9.4,0,3.0),.17,'harbor_sail_tan',seed+3)
        else:
            c.m.cyl((2.6,0,2.4),(-4.2,1.3,3.0),.08,'harbor_spar',n=7);c.m.cyl((2.4,0,9.0),(-2.7,1.6,12.2),.07,'harbor_spar',n=7);setsail(c,[(2.55,.0,2.6),(-4.0,1.28,3.15),(-2.6,1.55,12.0),(2.35,.0,9.0)],seed=seed);c.m.cyl((-5.8,0,2.4),(-10.2,.9,2.8),.06,'harbor_spar',n=6);c.m.cyl((-5.9,0,7.4),(-9.2,1.,9.6),.05,'harbor_spar',n=6);setsail(c,[(-5.85,0,2.6),(-10.,.88,2.95),(-9.1,.98,9.5),(-5.95,0,7.4)],seed=seed+1,belly=.35);q0=np.array([12.4,0,3.5]);setsail(c,[q0,(3.6,1.4,3.2),(2.95,.12,11.4),(3.05,.1,11.6)],seed=seed+2,belly=.5)
        p=h.P(1.,h.zs(1.))*[1,0,1];c.m.cyl(p+[-1.6,0,.1],p+[4.2,0,1.1],.12,'harbor_spar',r1=.06,n=8);boomsail(c,p+[.2,0,.5],p+[3.4,0,1.05],.13,'harbor_sail_tan',seed+5);line(c,p+[4.1,0,1.1],P(12.6),.016,.1);line(c,p+[4.1,0,1.1],h.P(.99,.5)*[1,0,1],.018,0);tr=[p+[4.1,0,1.15],P(13.2),P2(10.1),h.P(0,h.zs(0))*[1,0,1]+[0,0,.4]]
        for a_,b_ in zip(tr[:-1],tr[1:]): lit_string(c,a_,b_,.05*np.linalg.norm(b_-a_),step=1.2)
        lantern(c,P(6.4)+[.4,0,0],.12,320.,'gas',hang=.2);sidelights(c,h,.62,.8);coil(d,(-1.7,1.2,1.0));coil(d,(-1.9,-1.3,1.0));[barrel(d,(5.0+.62*i,.1+.3*i,1.25),.26,.7) for i in range(3)];lantern(c,(-7.7,0,2.3),.11,260.,'oil');c.m.cyl((-7.7,0,2.1),(-7.7,0,1.2),.035,'wood_dark',n=5)
    if k==4:
        h=Hull(L=8.2,B=2.7,T=.7,D=.95,sf=.8,sa=.25,um=.48,pb=2.3,ps=2.1,tw=.6,Rb=.5,Rs=.35,eb=1.2,es=1.4);h.shell(d,[(.75,'harbor_hull_white'),(1.,'harbor_hull_red')],zw=.2,nu=32,nl=4,nt=7);h.rail(d,'wood_mid',w=.12,h=.06,n=30);h.deck(d,'harbor_deck',lambda u:.42+0*np.asarray(u),.03,.95,n=20,inset=.09,inner='wood_light');cabin(c,.7,0,.42,1.7,1.5,1.75,'harbor_hull_ochre',win=(2,2),wh=.45,ww=.42,L=26.,door='x-');P=pole(c,1.7,.42,5.2,.07,hl=h,shr=1);lantern(c,P(3.7)+[.28,0,0],.10,300.,'gas',hang=.15);sidelights(c,h,.60,.75,.085);netpile(d,(-1.8,.1,.44),.7,.6,.45,seed);crate(d,(-3.0,-.3,.44),.48,20);crate(d,(-2.9,.45,.44),.42,-8);d.box((3.,0,.95),(1.2,1.3,.07),'wood_mid')
    return finish(c,h,seed=seed)
def funnel(c,x,y,z,r,h,mat,rake=5.):
    M=trans(x,y,z)@roty(-rake);c.m.lathe([(r*1.12,0),(r*1.12,.15),(r,.2),(r,h*.70)],18,mat,M=M,caps=False);c.m.lathe([(r*1.02,h*.70),(r*1.02,h*.80)],18,'harbor_hull_white',M=M,caps=False);c.m.lathe([(r,h*.80),(r,h),(r*1.08,h+.02),(r*1.08,h+.10),(r*.86,h+.10),(r*.86,h-.8),(.01,h-.8)],18,'iron',M=M,caps=False);c.m.cyl(xf(np.array([r*1.15,0,.1]),M),xf(np.array([r*1.15,0,h*.92]),M),.05,'brass',n=6)
    for a in(60,180,300): p=xf(np.array([r*np.cos(np.radians(a)),r*np.sin(np.radians(a)),h*.75]),M);line(c,p,p+np.array([np.cos(np.radians(a))*1.6,np.sin(np.radians(a))*1.2,-h*.7]),.012,0)
def tug(seed=41):
    c=ctx(seed);d=c.dk;h=Hull(L=18.,B=5.2,T=1.8,D=1.55,sf=1.3,sa=.35,um=.48,pb=2.6,ps=2.6,tw=.35,Rb=.4,Rs=1.4,eb=1.2,es=2.);h.shell(d,[(.82,'harbor_iron_hull'),(1.,'harbor_hull_red')],nu=46,nl=4,nt=9);h.rail(d,'wood_dark',w=.22,h=.10,n=44);h.wale(d,'timber_tar',.72,.12,.22,n=46);z=lambda u:.95+.9*np.clip(np.asarray(u)-.5,0,1)**1.4;h.deck(d,'harbor_deck',z,.02,.97,n=28,inset=.14,inner='harbor_hull_white')
    cabin(c,-.6,0,.95,7.0,2.7,1.8,'harbor_hull_ochre',win=(5,2),wh=.45,ww=.45,L=22.,door='x-');zt=cabin(c,1.5,0,2.92,2.1,2.3,2.0,'harbor_hull_red',win=(2,3),wh=.72,ww=.52,L=28.,door='x-',st=WT);funnel(c,-1.6,0,2.85,.62,3.9,'harbor_funnel');P=pole(c,-3.6,2.9,9.5,.10,hl=None);lantern(c,P(7.6)+[.35,0,0],.13,380.,'gas',hang=.2);lantern(c,P(6.4)+[.35,0,0],.13,380.,'gas',hang=.2)
    c.m.tube(spline([(-4.6,-2.1,1.2),(-4.6,-1.6,2.5),(-4.6,0,2.9),(-4.6,1.6,2.5),(-4.6,2.1,1.2)],14),.07,'iron',n=6);d.lathe([(.22,0),(.16,.2),(.16,.6),(.26,.7)],10,'iron',M=trans(-5.4,0,.95));coil(d,(-6.6,0,1.0),.5,.06,4);coil(d,(6.2,.4,1.55),.32,.04,3)
    t=np.linspace(0,2*np.pi,15)[:-1]
    for s in(-1,1):   # 防舷の古タイヤ代わり: 綱の防舷物
        for u in(.25,.4,.55,.7): p=h.P(u,h.zs(u)-.55,s)+[0,s*.22,0];d.cyl(p+[0,0,.35],p-[0,0,.35],.16,'rope',n=8);line(c,p+[0,0,.3],h.P(u,h.zs(u),s),.02,0,'harbor_line')
        for p,n in h.ports((.80,.86),1.05,s): porthole(c,p+n*.02,n,.14,20.)
        d.lathe(np.stack([.38+.09*np.cos(np.linspace(0,2*np.pi,9)),.09*np.sin(np.linspace(0,2*np.pi,9))],-1),14,'harbor_flag_w',M=trans(-1.6,s*.70,4.35)@rotx(90),caps=False)
    q=h.P(1.,h.zs(1.))*[1,0,1];netpile(d,q+[.05,0,-.75],.30,.55,.8,3,'rope',0);sidelights(c,h,.60,2.5,.11,300.);lit_string(c,q+[0,0,.3],P(9.3),.6);lit_string(c,P(9.3),(-8.6,0,2.2),.5);flag(c.m,(-8.7,0,3.6),1.6,.95,nordic('harbor_flag_r','harbor_flag_w'),wind=(-.8,-.5));c.m.cyl((-8.6,0,1.6),(-8.75,0,3.7),.035,'harbor_spar',n=5);return finish(c,h,seed=seed)
PACKH=dict(L=38.,B=7.0,T=2.6,D=2.6,sf=1.7,sa=.8,um=.5,pb=3.0,ps=2.7,tw=.42,Rb=1.1,Rs=2.2,eb=1.35,es=2.)
def packet(seed=43):
    """沿岸客船: 灯りの点いた舷窓2段と遊歩甲板。水面に窓の列が映る"""
    c=ctx(seed);d=c.dk;h=Hull(**PACKH);h.shell(d,[(.70,'harbor_iron_hull'),(.76,'harbor_hull_ochre'),(1.,'harbor_hull_white')],nu=60,nl=4,nt=12);h.rail(d,'wood_mid',w=.18,h=.08,n=60);z=lambda u:1.75+1.5*np.clip(np.asarray(u)-.55,0,1)**1.4;h.deck(d,'harbor_deck',z,.01,.98,n=36,inset=.14,inner='harbor_hull_white')
    cabin(c,-1.,0,1.75,21.,4.7,2.35,'harbor_hull_white',win=(14,3),wh=.75,ww=.62,L=24.,door='x-',over=1.0,st=WD,camber=.05);zb=4.2;cabin(c,1.2,0,zb,12.5,3.3,2.1,'harbor_hull_oak',win=(9,3),wh=.65,ww=.58,L=24.,door='x-',over=.5,camber=.06);cabin(c,7.0,0,6.4,2.4,3.6,2.05,'harbor_hull_white',win=(2,4),wh=.72,ww=.52,L=28.,door='x-',over=.3);funnel(c,.2,0,6.35,.78,4.6,'harbor_hull_ochre',rake=8);P=pole(c,11.4,2.2,15.5,.17,hl=h,shr=3);P2=pole(c,-12.2,1.75,13.,.14,hl=h,shr=3,stay=False)
    for s in(-1,1):
        for x in np.linspace(-11.4,9.4,17): c.m.cyl((x,s*3.32,1.9),(x,s*3.32,4.12),.045,'harbor_hull_white',n=5);c.m.cyl((x,s*3.25,4.2),(x,s*3.25,5.15),.022,'iron',n=4)
        for zz in(4.55,4.85,5.15): c.m.tube([(-11.4,s*3.25,zz),(9.4,s*3.25,zz)],.016 if zz<5 else .035,'iron' if zz<5 else 'wood_mid',n=4)
        for p,n in h.ports(np.linspace(.10,.90,17),1.25,s): porthole(c,p+n*.02,n,.16,24.,lit=.92)
        for x in(-5.4,3.2):   # 救命艇とダビット
            h2=rowboat(d,5.2,1.6,'harbor_hull_white',M=trans(x,s*2.75,5.65),oars=False,cover=True)
            for e in(-1.9,1.9): c.m.tube(spline([(x+e,s*1.9,4.2),(x+e,s*2.0,6.4),(x+e,s*2.4,7.1),(x+e,s*2.8,7.0)],10),.05,'harbor_hull_white',n=6);line(c,(x+e,s*2.8,7.),(x+e,s*2.75,6.1),.018,0,'harbor_line')
        for x in(-9.,-4.,1.,6.): lantern(c,(x,s*3.05,3.75),.10,220.,'tungsten',hang=.2)
    sidelights(c,h,.70,4.3,.13,320.);lantern(c,P(12.5)+[.4,0,0],.14,420.,'gas',hang=.3);tr=[h.P(1.,h.zs(1.))*[1,0,1]+[0,0,.3],P(15.3),P2(12.8),h.P(0,h.zs(0))*[1,0,1]+[0,0,.4]]
    for a_,b_ in zip(tr[:-1],tr[1:]): lit_string(c,a_,b_,.05*np.linalg.norm(b_-a_),step=1.2)
    e=h.P(0,h.zs(0))*[1,0,1];c.m.cyl(e+[.1,0,0],e+[-.5,0,2.6],.04,'harbor_spar',n=5);flag(c.m,e+[-.5,0,2.5],2.2,1.3,nordic('harbor_flag_b','harbor_flag_y'),wind=(-.8,-.5));[crate(d,(13.2+.8*(i%2),-.8+.85*(i//2),2.45),.65,i*7) for i in range(4)];return finish(c,h,seed=seed,res=.08)
def barge(seed,kind):
    """艀。kind 0:石炭 1:木材・樅の木"""
    c=ctx(seed);d=c.dk;rng=c.rng;h=Hull(L=16.,B=4.8,T=.9,D=.95,sf=.45,sa=.35,um=.5,pb=5.,ps=5.,tw=.7,Rb=1.6,Rs=1.4,eb=1.2,es=1.4,a=4.5,c=3.);h.shell(d,[(.85,'harbor_hull_tar' if kind==0 else 'harbor_hull_oak'),(1.,'harbor_hull_ochre')],nu=36,nl=4,nt=7);h.rail(d,'wood_dark',w=.26,h=.10,n=34);h.deck(d,'harbor_deck',lambda u:.62+0*np.asarray(u),.01,.985,n=22,inset=.10,inner='wood_dark');cabin(c,-6.0,0,.62,2.2,2.6,1.55,'plank_green' if kind else 'plank_red',win=(2,2),wh=.42,ww=.42,L=24.,door='x+',st=WT);d.cyl((-6.5,.7,2.2),(-6.5,.7,3.0),.08,'iron',n=7)
    for s in(-1,1): d.box((1.2,s*1.75,.95),(10.6,.10,.7),'wood_dark')
    for s in(-1,1): d.box((1.2+s*5.3,0,.95),(.10,3.5,.7),'wood_dark')
    if kind==0:
        x=np.linspace(-4.,6.4,44);y=np.linspace(-1.7,1.7,16);X,Y=np.meshgrid(x,y,indexing='ij');n=nt.fbm(np.stack([X,Y],-1),1.2,4,seed=3);Z=.75+.95*np.clip(1-np.abs(Y/1.75)**1.6,0,1)*(.65+.35*np.sin(X*1.1)**2)+.22*n;d.grid(np.stack([X,Y,Z],-1),'harbor_coal')
    else:
        for i in range(7):
            for j in range(5-abs(i-3)//1 if i!=3 else 5): pass
        for lv in range(4):
            for j in range(7-lv): y=(j-(6-lv)/2)*.46;r=.21;x0=rng.uniform(-.2,.2);d.cyl((-3.6+x0,y,.86+lv*.39),(6.0+x0,y,.86+lv*.39),r,'bark',n=9)
        for x in(-1.8,1.2,4.2): c.m.tube([(x,-1.6,.75),(x,-1.0,2.0),(x,0,2.32),(x,1.0,2.0),(x,1.6,.75)],.025,'iron',n=4)
    lantern(c,(7.2,0,2.4),.12,320.,'oil');c.m.cyl((7.2,0,.7),(7.2,0,2.2),.05,'wood_dark',n=6);lantern(c,(-7.3,.9,1.9),.10,260.,'oil');c.m.cyl((-7.3,.9,.7),(-7.3,.9,1.75),.04,'wood_dark',n=5);coil(d,(6.8,.9,.68),.3,.035);return finish(c,h,seed=seed)
def lamp_boat(seed=51):
    """物語: 灯りを積んだ小舟。舳先に高い提灯、荷に灯籠の山、漕ぎ手は folk を後で乗せる"""
    c=ctx(seed);d=c.dk;h=rowboat(d,5.6,1.8,'harbor_hull_blue',oars='out',hi='harbor_hull_ochre')
    c.m.cyl((2.35,0,.3),(2.75,0,2.35),.035,'wood_dark',r1=.022,n=6);c.m.tube(spline([(2.75,0,2.35),(3.0,0,2.5),(3.2,0,2.35)],7),.02,'iron',n=5);lantern(c,(3.2,0,1.98),.11,240.,'oil',hang=.05)
    for i,(x,y,r) in enumerate([(1.25,-.3,.085),(1.25,.3,.085),(1.7,0,.08),(-1.8,.25,.08),(-1.75,-.28,.085),(1.45,.02,.08),(.9,.05,.075)]): lantern(c,(x,y,.33+(.26 if i==5 else 0)),r,95.,['oil','candle','paper_pink','oil','gas','oil','lantern_blue'][i])
    return finish(c,h,ice=False,seed=seed,depth=.05,res=.05)
def row(seed,col,hi,cover):
    c=ctx(seed);h=rowboat(c.dk,4.3,1.5,col,hi=hi,cover=cover);return finish(c,h,ice=False,seed=seed,depth=.07,res=.05)
def buoy(k):
    c=ctx(60+k);d=c.dk
    if k==0: d.lathe([(.02,-1.),(.55,-.5),(.72,.1),(.60,.5),(.18,.95),(.10,1.0)],16,'harbor_flag_r');d.lathe([(.72,.05),(.735,.10),(.72,.16)],16,'harbor_hull_white',caps=False);c.m.tube(np.stack([.14*np.cos(np.linspace(0,6.28,11)[:-1]),0*np.arange(10),1.10+.14*np.sin(np.linspace(0,6.28,11)[:-1])],-1),.03,'iron',n=5,closed=True)
    else:
        sp='lantern_green' if k==2 else 'lantern_red';mt='harbor_hull_green' if k==2 else 'harbor_hull_red';d.lathe([(.9,-.6),(1.05,-.1),(1.05,.35),(.9,.5)],18,mt)
        for a in range(4): t=a*np.pi/2+.4;c.m.cyl((.75*np.cos(t),.75*np.sin(t),.45),(.22*np.cos(t),.22*np.sin(t),2.6),.04,mt,n=5);t2=t+np.pi/2;c.m.cyl((.52*np.cos(t),.52*np.sin(t),1.4),(.52*np.cos(t2),.52*np.sin(t2),1.4),.025,mt,n=4)
        d.lathe([(.32,2.6),(.32,2.66)],12,mt);lantern(c,(0,0,2.95),.13,150.,sp)
    return finish(c,None,seed=k+1,depth=.09,res=.05,excl=('iron','brass'))
def candle_float():
    """灯り流し: 氷の皿に蝋燭"""
    c=ctx(70);t=np.linspace(0,2*np.pi,15)[:-1];c.m.lathe([(.01,-.06),(.24,-.05),(.30,.02),(.29,.09),(.24,.10),(.20,.04),(.01,.035)],14,'harbor_rim',caps=False);g=MB(1);g.lathe([(.095,.05),(.108,.13),(.100,.27)],10,'x',caps=False);c.m.lathe([(.104,.27),(.112,.285),(.085,.30)],10,'wood_dark',caps=False);[c.m.cyl((.107*np.cos(a),.107*np.sin(a),.04),(.107*np.cos(a),.107*np.sin(a),.29),.006,'wood_dark',n=3) for a in np.arange(5)*1.2566];c.g+=1;c.L.append(O.Out.light_mesh(g,spd='candle',L=85.,p=1.,group=c.g));return c   # 紙の灯籠: 小さく強い炎でなく、面で弱く光らせて粒に見せる
def pile(seed,h=2.4):
    c=ctx(seed);m=c.dk;m.cyl((0,0,-2.5),(0,0,.55),.17,'harbor_weed',n=9);m.cyl((0,0,.55),(0,0,h),.16,'wood_wet',r1=.15,n=9);m.lathe([(.165,h-.4),(.175,h-.38),(.175,h-.3),(.165,h-.28)],9,'iron',caps=False);m.lathe([(.16,.12),(.24,.16),(.25,.22),(.17,.30)],9,'harbor_rim',caps=False);return finish(c,None,depth=.16,res=.04,seed=seed)
def dolphin(seed):
    """三本組の係船杭"""
    c=ctx(seed);m=c.dk
    for a in(90,210,330): t=np.radians(a);m.cyl((1.1*np.cos(t),1.1*np.sin(t),-2.5),(.18*np.cos(t),.18*np.sin(t),3.6),.19,'wood_wet',r1=.17,n=9)
    m.lathe([(.44,2.75),(.46,2.8),(.46,3.0),(.44,3.05)],14,'iron',caps=False);[m.lathe([(.44,.0+z),(.50,.05+z),(.44,.1+z)],12,'rope',caps=False) for z in(2.3,2.4,2.5)];return finish(c,None,depth=.18,res=.05,seed=seed)
def duck(seed,kind):
    from core import sdf as D
    def f(P): b=D.ellipsoid(P,(0,0,.05),(.21,.105,.085));t=D.ellipsoid(P,(-.21,0,.09),(.08,.045,.025));n=D.capsule(P,(.13,0,.09),(.17,0,.20),.042,.036);h=D.ellipsoid(P,(.19,0,.225),(.055,.043,.045));return D.smin(D.smin(D.smin(b,t,.04),n,.05),h,.02)
    c=ctx(seed);V,F,N=D.mesh(f,(-.33,-.14,-.06),(.28,.14,.30),.022);cz=V[F].mean(1);gull=kind=='gull';mt=np.where(cz[:,2]>.175,'harbor_gull' if gull else 'harbor_duck_g',np.where((cz[:,2]>.085)&(cz[:,0]<.1)&(cz[:,0]>-.2),'harbor_gullw' if gull else 'harbor_duck','harbor_gull' if gull else 'harbor_duck'));c.m.raw(V*(1.15 if gull else 1),F,list(mt),N=N);c.m.box((.265*(1.15 if gull else 1),0,.215*(1.15 if gull else 1)),(.07,.035,.018),'harbor_bill');return c
def flygull(seed,ph):
    """飛ぶ鴎"""
    from core import sdf as D
    c=ctx(seed);f=lambda P:D.smin(D.smin(D.ellipsoid(P,(0,0,0),(.21,.06,.06)),D.ellipsoid(P,(.20,0,.02),(.06,.042,.042)),.03),D.ellipsoid(P,(-.24,0,0),(.09,.06,.012)),.04);V,F,N=D.mesh(f,(-.35,-.1,-.09),(.3,.1,.1),.022);c.m.raw(V,F,'harbor_gull',N=N);t=np.linspace(0,1,9);y=.05+t*.62;z=.02+ph*np.sin(t*np.pi*.62)*.26;x=.05+.10*np.sin(t*np.pi)-.16*t**2;w=.17*(1-t**2.2*.85)
    for s in(-1,1):
        for sd in(1,-1): P=np.stack([np.stack([x+w*.45-w*q,s*y,z+sd*.010*np.sin(max(q,.02)*np.pi)**.5],-1) for q in(0,.35,.7,1)],1);emit(c.m,P,'harbor_gullw' if sd>0 else 'harbor_gull',out=(0,0,-20.*sd))
    return c
def lograft():
    """筏: 造船所へ曳く丸太の筏と竿を持つ筏師の小屋"""
    c=ctx(76);r=c.rng;d=c.dk
    for q in range(4):
        for j in range(15): d.cyl((q*7.2+r.uniform(-.25,.25),(j-7)*.47,.02+r.normal(0,.03)),(q*7.2+6.7+r.uniform(-.2,.3),(j-7)*.47,.02+r.normal(0,.03)),r.uniform(.19,.24),'bark',n=8)
        for x in(1.2,5.6): d.cyl((q*7.2+x,-3.5,.28),(q*7.2+x,3.5,.28),.09,'wood_mid',n=6)
        if q<3: [line(c,(q*7.2+6.5,y,.3),(q*7.2+7.6,y,.3),.03,0,'harbor_line') for y in(-2.4,0,2.4)]
    for s in(-1,1): d.poly([(22.2,s*1.1-.0,.25),(25.2,s*1.1,.25),(23.7,s*1.1,2.1)],'sailcloth',flip=s<0)
    d.quad((22.1,-1.25,.2),(23.7,-1.25,2.15),(23.7,1.25,2.15),(22.1,1.25,.2),'sailcloth');d.quad((25.3,1.25,.2),(23.7,1.25,2.15),(23.7,-1.25,2.15),(25.3,-1.25,.2),'sailcloth');d.quad((22.1,1.25,.2),(23.7,1.25,2.13),(23.7,-1.25,2.13),(22.1,-1.25,.2),'sailcloth');d.quad((25.3,-1.25,.2),(23.7,-1.25,2.13),(23.7,1.25,2.13),(25.3,1.25,.2),'sailcloth')
    c.m.cyl((20.5,.6,.2),(20.5,.6,2.0),.05,'wood_dark',n=5);lantern(c,(20.5,.6,2.2),.12,320.,'oil');c.m.cyl((1.,-.5,.2),(1.,-.5,1.9),.05,'wood_dark',n=5);lantern(c,(1.,-.5,2.1),.11,60.,'lantern_red');finish(c,None,depth=.13,res=.09,seed=4,excl=('sailcloth',))
    for V in c.m.V: V[:,0]-=12.6
    for l in c.L: l['V'][:,0]-=12.6
    return c
def weir(seed=77):
    """定置網: 杭の列と網の垣、浮き"""
    c=ctx(seed);r=c.rng;m=c.m;P=[(i*2.2,0.) for i in range(13)]+[(26.4+4.2*np.sin(a),4.2-4.2*np.cos(a)) for a in np.linspace(.35,5.9,15)]
    for x,y in P: h=1.5+r.uniform(-.2,.35);m.cyl((x+r.normal(0,.08),y,-2.5),(x+r.normal(0,.1),y,h),.06,'bark',n=6);m.sphere((x,y,h),(.085,.085,.06),'snow_fine',6,4);m.lathe([(.06,.02),(.16,.07),(.17,.13),(.07,.18)],7,'harbor_rim',M=trans(x,y,0),caps=False)
    for a,b in zip(P[:-1],P[1:]):
        for z in(.95,.70,.45,.20): m.tube(catenary((*a,z),(*b,z),.07,5),.012,'harbor_net',n=3,caps=False)
        for t in np.linspace(.1,.9,6): x,y=a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t;m.cyl((x,y,.1),(x,y,.90),.010,'harbor_net',n=3,caps=False)
    m.cyl((26.4,4.2,-2),(26.4,4.2,2.2),.08,'wood_wet',n=7);lantern(c,(26.4,4.2,2.42),.10,60.,'lantern_green');return c

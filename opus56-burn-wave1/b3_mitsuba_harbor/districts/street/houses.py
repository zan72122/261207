"""坂道の家の文法(street 専用)。局所座標: 正面 -Y、X 右、原点=正面中央。s=dz/dx は敷地の傾き(東側の家 +.2 / 西側 -.2)。
原点の高さ = 坂上側の隅の地面 -0.05。g(x)=.05-|s|w/2+s x が正面の歩道の高さ。"""
import numpy as np
from core.mb import *
from core import out as O, snow as S, grammar as G, native as nt
from parts import *
import roof as RF, deco as DC
xq=lambda q,M:xf(np.array(q,float),M)
def room(c,M,w,h,dep,wall,floor='wood_mid',ceil='stucco_cream',mg=.22,lo=.25):
    """窓の奥の実体の部屋。M=穴の中心、奥 +Y"""
    m=c.m;x=w/2+mg;z0=-h/2-lo;z1=h/2+.25;y0=.03;q=lambda *p:[xf(np.array(a,float),M) for a in p]
    m.poly(q((-x,dep,z0),(x,dep,z0),(x,dep,z1),(-x,dep,z1)),wall);m.poly(q((-x,y0,z0),(-x,dep,z0),(-x,dep,z1),(-x,y0,z1)),wall);m.poly(q((x,dep,z0),(x,y0,z0),(x,y0,z1),(x,dep,z1)),wall)
    m.poly(q((-x,y0,z0),(x,y0,z0),(x,dep,z0),(-x,dep,z0)),floor);m.poly(q((-x,dep,z1),(x,dep,z1),(x,y0,z1),(-x,y0,z1)),ceil)
    # 壁の裏側(室内側)を塞ぐ
    m.poly(q((-x,y0,z0),(-x,y0,z1),(-w/2,y0,z1),(-w/2,y0,z0)),wall);m.poly(q((w/2,y0,z0),(w/2,y0,z1),(x,y0,z1),(x,y0,z0)),wall);m.poly(q((-w/2,y0,z0),(-w/2,y0,-h/2),(w/2,y0,-h/2),(w/2,y0,z0)),wall);m.poly(q((-w/2,y0,h/2),(-w/2,y0,z1),(w/2,y0,z1),(w/2,y0,h/2)),wall)
    return z0,z1
def frame(c,M,w,h,tr,mull=(2,3),sill=True,t=.055,ym=.055,fancy=False):
    m=c.m;hw,hh=w/2,h/2
    for sx in(-1,1): m.box((sx*(hw+t/2),-.02,0),(t*1.5,.10,h+2*t),tr,M=M,bevel=.008)
    m.box((0,-.025,hh+t),(w+4*t,.12,t*1.9),tr,M=M,bevel=.008);m.box((0,-.05,hh+2.3*t),(w+5.5*t,.17,t*.8),tr,M=M)
    if fancy:   # 低い櫛形の飾り(厚み3cm・高さ13cm)
        a=np.linspace(0,np.pi,13);q=[(hw*1.10*np.cos(b),hh+.135+.125*np.sin(b)) for b in a];m.extrude(q,.035,tr,M=M@trans(0,-.045,0)@rotx(90));[m.tube(xq([(hw*.16*np.cos(b),-.085,hh+.150+.018*np.sin(b)),(hw*.92*np.cos(b),-.082,hh+.140+.100*np.sin(b))],M),[.006,.013],tr,n=5) for b in np.linspace(.22,np.pi-.22,9)];m.sphere((0,-.085,hh+.150),(hw*.15,.020,.022),tr,10,6,M=M);m.tube(xq([(x*1.02,-.085,z+.012) for x,z in q],M),.014,tr,n=6)
    if sill: m.box((0,-.075,-hh-t*.6),(w+4.5*t,.23,t*1.2),tr,M=M,bevel=.01)
    for a,b in(((-hw,-hh),(-hw,hh)),((hw,hh),(hw,-hh)),((-hw,hh),(hw,hh)),((hw,-hh),(-hw,-hh))): m.quad(*[xf(np.array(p),M) for p in((a[0],0,a[1]),(b[0],0,b[1]),(b[0],.13,b[1]),(a[0],.13,a[1]))],tr)
    for i in range(1,mull[0]): m.box((-hw+w*i/mull[0],ym,0),(.030 if i*2!=mull[0] else .05,.035,h),tr,M=M)
    for j in range(1,mull[1]): m.box((0,ym,-hh+h*j/mull[1]),(w,.032,.028),tr,M=M)
def drape(c,M,w,h,mat,open_=.3,y=.12):
    k=13;m=c.m
    for sx in(-1,1):
        x=np.linspace(0,1,k);top=np.stack([sx*(w/2-w*open_*(1-x)),y+.018*np.cos(np.arange(k)*np.pi),np.full(k,h/2)],-1);mid=top.copy();mid[:,0]=sx*(w/2-w*open_*(1-x)*.55);mid[:,2]=-h*.12;low=top.copy();low[:,0]=sx*(w/2-w*open_*(1-x)*.85);low[:,2]=-h/2;V=xf(np.stack([top,mid,low],1).reshape(-1,3),M).reshape(k,3,3);m.grid(V,mat,smooth=True);m.grid(V[::-1]+(M[:3,1]*.004),mat,smooth=True)
def deepwin(c,M,w,h,st,lit=.8,L=1.,mull=(2,3),shutter=None,fancy=False,sw=None):
    """奥行きのある灯った部屋の窓(近景用)"""
    m,rng=c.m,c.rng;frame(c,M,w,h,st['trim'],mull,fancy=fancy)
    on=rng.random()<=lit;c.g+=1;c.L.append(LQ(*xq([(-w*.40,.030,h/2-.012),(w*.40,.030,h/2-.012),(w*.40,.085,h/2-.012),(-w*.40,.085,h/2-.012)][::-1],M),spd='window' if on else 'window_dim',L=(95. if on else 42.)*L,group=c.g))   # 帷の手前上に隠した灯り: 帷の襞を上から照らし、下へ暗くなる
    if not on:
        room(c,M,w,h,.95,'street_wallpaper');drape(c,M,w,h,G.pick(rng,['curtain_red','cloth_cream','cloth_cream']),rng.uniform(.30,.42),.11);m.tube(xq([(-w*.48,.105,h/2-.05),(w*.48,.105,h/2-.05)],M),.010,'brass',n=5);m.box((0,.90,-.05),(.40,.03,.50),'gold_paint',M=M);m.box((0,.88,-.05),(.32,.02,.42),'street_teal',M=M)
        if rng.random()<.8: garl_sill(c,M,w,h)
    else:
        dep=1.25;wl=G.pick(rng,['street_wallpaper','street_wallred','street_wallgreen','street_wallblue','street_wallpaper']);z0,z1=room(c,M,w,h,dep,wl);A=M
        m.box((rng.uniform(-.2,.2),dep-.02,.10),(.34,.03,.42),'gold_paint',M=A);m.box((0,dep-.02,-.35*h),(w+.4,.03,.05),'wood_dark',M=A)
        k=rng.integers(4)
        if k==0: m.box((w*.2,dep-.25,z0+.55),(.7,.4,1.1),'wood_dark',M=A);[m.box((w*.2-.25+.09*i,dep-.42,z0+1.2),(.05,.12,.2),G.pick(rng,['cloth_red','cloth_blue','door_green','cloth_cream']),M=A) for i in range(6)]
        elif k==1: m.lathe([(.16,0),(.02,.03),(.02,.5),(.03,.52)],10,'wood_dark',M=A@trans(-w*.15,.75,z0));m.sphere((-w*.15,.75,z0+.75),(.22,.22,.26),'fir',10,7,M=A)
        elif k==2: m.box((0,.7,z0+.72),(1.1,.6,.05),'wood_mid',M=A);[m.cyl(xf(np.array([x,.7,z0+.745]),A),xf(np.array([x,.7,z0+.745+q]),A),.018,'street_wax',n=7) for x,q in((-.2,.2),(0,.26),(.2,.18))]
        c.g+=1;zl=h*.24;x=rng.uniform(-.12,.12)*w;m.lathe([(.05,.13),(.17,-.02),(.165,-.025),(.045,.12)],14,G.pick(rng,['cloth_cream','cloth_red','door_green']),M=A@trans(x,.72,zl),caps=False);m.cyl(xf(np.array([x,.72,zl+.12]),A),xf(np.array([x,.72,z1]),A),.006,'iron',n=4);m.cyl(xf(np.array([x,.72,zl+.040]),A),xf(np.array([x,.72,zl+.128]),A),.020,'brass',n=6,r=.5)   # 口金: 電球と吊り線をつなぐ
        c.L.append(LS(xf(np.array([[x,.72,zl-.01]]),A)[0],.062,spd=G.pick(rng,['window','oil','tungsten','window_dim']),L=430*L*rng.uniform(.75,1.25),group=c.g));drape(c,M,w,h,G.pick(rng,['cloth_cream','curtain_red','curtain_red','cloth_cream']),rng.uniform(.2,.32))
        if rng.random()<.6: garl_sill(c,M,w,h)
    if shutter: DC.shutters2(m,M,w,h,sw or w*.44,shutter,rng)
def garl_sill(c,M,w,h):
    m=c.m;rng=c.rng;k=rng.integers(3)
    if k==0: [m.cyl(xf(np.array([x,.03,-h/2]),M),xf(np.array([x,.03,-h/2+q]),M),.012,'street_wax',n=6) for x,q in zip(np.linspace(-w*.3,w*.3,5),(.10,.14,.18,.14,.10))]
    elif k==1: m.lathe([(.05,0),(.07,.10)],9,'rooftile',M=M@trans(w*.2,.02,-h/2));m.sphere((w*.2,.02,-h/2+.19),(.10,.06,.11),getattr(c,'flower','leaf_red'),9,6,M=M)
    else: B=M@trans(-w*.15,.02,-h/2+.02);m.box((0,0,.07),(.05,.12,.10),'wood_mid',M=B);m.poly(xq([(-.02,-.10,.14),(.02,-.10,.14),(.02,.10,.14),(-.02,.10,.14)],B),'wood_mid')
def box_window(c,M,w,h,hh_sill,st): pass
# ------------------------------------------------ 店の中身
def shelf(m,M,w,y,z,d=.24,mat='wood_mid'): m.box((0,y,z),(w,d,.025),mat,M=M)
def stock(c,M,w,h,dep,kind,z0,z1):
    m,rng=c.m,c.rng;T_=lambda x,y,z:M@trans(x,y,z)
    zs=[-h/2+.02,-h/2+.02+h*.30,-h/2+.02+h*.60]
    if kind=='bakery':
        for i,z in enumerate(zs):
            y=(.36,.62,.86)[i];shelf(m,M,w*.98,y,z-.015,.26,'wood_light');x=-w*.45
            while x<w*.44:
                k=rng.integers(6);s=rng.uniform(.075,.105);A=T_(x+s,y,z)
                if k==0: m.sphere((0,0,s*.55),(s,s*.95,s*.62),'street_bread',14,9,M=A);[m.box((q*s,0,s*1.1),(.010,s*1.1,.012),'street_icing',M=A) for q in(-.4,0,.4)]
                elif k==1: m.sphere((0,0,s*.5),(s*1.75,s*.72,s*.55),'street_bread',14,9,M=A);x+=s*1.4
                elif k==2: m.lathe([(s,0),(s*1.05,s*.7),(s*.95,s*.75),(0,s*.76)],16,'street_choc',M=A);m.lathe([(s*1.06,s*.55),(s*1.0,s*.80),(0,s*.84)],16,'street_icing',M=A,caps=False);[m.sphere((s*.7*np.cos(a),s*.7*np.sin(a),s*.92),.014,'berry',7,5,M=A) for a in np.linspace(0,6.28,7)[:-1]]
                elif k==3: t=np.linspace(0,2*np.pi,15)[:-1];m.tube(xf(np.stack([s*.75*np.cos(t),s*.35*np.sin(t),s*.8+s*.72*np.sin(t)],-1),A),s*.26,'street_bread',n=8,closed=True)
                elif k==4: [m.sphere((dx*s,dy*s,s*.32+dz*s),s*.36,'street_bread',9,6,M=A) for dx,dy,dz in((-.4,-.3,0),(.4,-.3,0),(0,.35,0),(0,-.05,.5))]
                else: m.lathe([(s*.55,0),(s*.62,.02),(.012,.03),(.012,.09),(s*.9,.10),(s*.95,.115)],14,'silver',M=A);m.sphere((0,0,.15),(s*.75,s*.75,.045),'street_icing',12,7,M=A)
                x+=2*s+.03
        for i in range(5): x=-w*.4+w*.8*i/4;m.tube(xf(spline(np.array([(-.05,0,-.10),(.03,0,-.01),(.09,0,.05),(.05,0,.10),(0,0,.03),(-.05,0,.10),(-.09,0,.05),(-.03,0,-.01),(.05,0,-.10)]),26),T_(x,.22,h/2-.17)),.014,'street_bread',n=6);m.cyl(xf(np.zeros(3),T_(x,.22,h/2-.08)),xf(np.zeros(3),T_(x,.22,h/2+.05)),.003,'rope',n=4)
    elif kind=='lamps':
        for i,z in enumerate(zs[:2]): shelf(m,M,w*.98,(.4,.8)[i],z-.015,.26,'wood_dark')
        cols=['oil','lantern_green','stained_gold','oil','lantern_blue','candle','lantern_red']
        for i in range(max(4,int(w/.26))):
            x=-w*.44+w*.88*i/max(3,int(w/.26)-1);z=h/2-.18-.30*((i*7)%3)/2-.05;y=.25+.45*((i*5)%3)/2;A=T_(x,y,z);m.cyl(xf(np.array([0,0,.10]),A),xf(np.array([0,0,h/2+.2-z]),A),.004,'brass',n=4);m.lathe([(.02,-.10),(.045,-.085),(.02,-.075)],8,'brass',M=A);m.lathe([(.06,.055),(.035,.09),(.01,.105)],8,'brass',M=A)
            g=MB(1);g.lathe([(.03,-.07),(.068,-.01),(.055,.05)],10,'x',M=A,caps=False);c.g+=1;c.L.append(LM(g,spd=cols[i%7],L=70 if cols[i%7] in('lantern_blue','lantern_green') else 95,group=c.g))
        for i,z in enumerate(zs[:2]):
            for x in np.arange(-w*.42,w*.43,.21): A=T_(x,(.4,.8)[i],z);m.lathe([(.055,0),(.06,.02),(.02,.04),(.045,.10),(.02,.14),(.025,.15)],10,'brass',M=A);m.lathe([(.07,.17),(.03,.25)],10,G.pick(rng,['door_green','cloth_red','cloth_cream','street_teal']),M=A,caps=False)
    elif kind=='tailor':
        col=list(rng.permutation(['cloth_red','cloth_blue','cloth_cream','street_purple','street_teal','door_green']));xs=[-w*.30,w*.02,w*.32];md=list(rng.permutation([1,1,0]))
        for j in range(3): B=T_(xs[j]+w*.15*(1 if j<2 else -2.0),.24,-h/2+.02);m.lathe([(.05,0),(.012,.02),(.010,.22),(.03,.24)],9,'brass',M=B);m.lathe([(.13,.245),(.13,.255),(.07,.262),(.066,.35),(.03,.365),(0,.367)],16,col[j+3],M=B)
        for x,cl,dr in zip(xs,col,md):
            A=T_(x,.42+.14*(dr-.5),-h/2-.02)@scale(min(1.42,h/1.30));m.lathe([(.12,0),(.02,.04),(.018,.30)],10,'wood_dark',M=A);p=[(.30,.22),(.26,.30),(.16,.52),(.095,.66),(.12,.80),(.135,.90),(.10,.98),(.045,1.01),(.04,1.07),(0,1.09)] if dr else [(.02,.30),(.13,.42),(.10,.62),(.13,.82),(.13,.92),(.10,.98),(.045,1.01),(.04,1.07),(0,1.09)];a=np.linspace(0,2*np.pi,41);p=np.array(p);fl=np.clip((.66-p[:,1])/.44,0,1)*(.14 if dr else .07);V=np.stack([np.cos(a)[:,None]*p[:,0]*(1+fl*np.cos(9*a)[:,None]),np.sin(a)[:,None]*p[:,0]*(1+fl*np.cos(9*a)[:,None])*.8,np.broadcast_to(p[:,1],(41,len(p)))],-1);m.grid(xf(V.reshape(-1,3)*[1,1,min(1,h/1.25)],A).reshape(V.shape),cl,wrapu=True);m.lathe([(.098,.66),(.102,.68),(.098,.70)],16,'gold_paint',M=A@scale(1,.8,min(1,h/1.25)),caps=False)
        sidestock(c,M,w,h,dep,kind,z0,z1)
        for j in range(4): shelf(m,M,w*.95,dep-.16,-h/2+.25+.38*j,.22,'wood_dark');[m.cyl(xf(np.array([x,dep-.28,-h/2+.32+.38*j]),M),xf(np.array([x,dep-.05,-h/2+.32+.38*j]),M),.05,G.pick(rng,['cloth_red','cloth_blue','cloth_cream','street_purple','door_green','street_teal','stucco_ochre']),n=10) for x in np.arange(-w*.45,w*.46,.115)]
    elif kind=='books':
        sidestock(c,M,w,h,dep,kind,z0,z1)
        for j in range(5):
            z=-h/2+.02+.38*j;y=.35 if j==0 else dep-.18;shelf(m,M,w*.98,y,z-.015,.24,'wood_dark');x=-w*.46
            while x<w*.45:
                t=rng.uniform(.022,.05);hh=rng.uniform(.19,.29);m.box((x+t/2,y-.02,z+hh/2),(t*.94,.17,hh),G.pick(rng,['cloth_red','cloth_blue','door_green','wood_mid','street_purple','stucco_ochre','street_teal','trim_dark']),M=M);x+=t+(.09 if rng.random()<.06 else .001)
        m.sphere((w*.25,.30,-h/2+.52),.13,'street_teal',18,12,M=M);m.lathe([(.09,0),(.02,.03),(.015,.10)],10,'brass',M=T_(w*.25,.30,-h/2+.30))
    elif kind=='toys':
        for j in range(3):
            z=zs[j];y=(.36,.62,.86)[j];shelf(m,M,w*.98,y,z-.015,.26,'wood_light');x=-w*.44
            while x<w*.42:
                k=rng.integers(5);A=T_(x+.10,y,z);cl=G.pick(rng,['cloth_red','cloth_blue','door_green','stucco_ochre','street_teal','berry'])
                if k==0: m.box((0,0,.10),(.19,.055,.06),cl,M=A,bevel=.01);m.box((.075,0,.17),(.05,.05,.10),cl,M=A,bevel=.01);[m.cyl(xf(np.array([sx*.07,-.035,.03]),A),xf(np.array([sx*.07,.035,.03]),A),.03,'wood_mid',n=10) for sx in(-1,1)]
                elif k==1: m.cyl(xf(np.zeros(3),A),xf(np.array([0,0,.13]),A),.035,cl,n=10);m.sphere((0,0,.17),.034,'stucco_pink',9,6,M=A);m.cyl(xf(np.array([0,0,.19]),A),xf(np.array([0,0,.27]),A),.036,'trim_dark',n=10)
                elif k==2: [m.box((dx,0,.03+dz),(.055,.055,.055),q,M=A,bevel=.005) for dx,dz,q in((-.06,0,'berry'),(0,0,'cloth_blue'),(.06,0,'gold_paint'),(-.03,.058,'door_green'),(.03,.058,'cloth_cream'),(0,.116,'berry'))]
                elif k==3: m.sphere((0,0,.08),.08,cl,12,8,M=A)
                else: m.sphere((0,0,.07),(.06,.05,.07),'hay',10,7,M=A);m.sphere((0,-.01,.17),.048,'hay',10,7,M=A);[m.sphere((s*.035,-.01,.215),.018,'hay',7,5,M=A) for s in(-1,1)]
                x+=.24
    else:   # 酒場・食料
        for j in range(3):
            z=zs[j];y=(.36,.7,1.)[j];shelf(m,M,w*.98,y,z-.015,.26,'wood_dark')
            for x in np.arange(-w*.44,w*.45,.13): A=T_(x,y,z);k=rng.integers(3);r=rng.uniform(.03,.045);(m.lathe([(r,0),(r,.15),(r*.35,.20),(r*.35,.27)],9,G.pick(rng,['door_green','street_choc','cloth_cream','rooftile']),M=A) if k else m.sphere((0,0,.05),.05,G.pick(rng,['street_orange','street_apple']),9,6,M=A))
def sidestock(c,M,w,h,dep,kind,z0,z1):
    """坂下側の側壁いっぱいの棚。坂上の道から斜めに覗くと正面に見える"""
    m,rng=c.m,c.rng;x0=-w/2-.085;n=int((z1-z0-.35)/.36);m.box((x0+.012,dep/2+.06,(z0+z1)/2),(.02,dep-.16,z1-z0),'wood_mid',M=M)
    for y in(.16,dep*.55,dep-.04): m.box((x0+.14,y,(z0+z1)/2),(.27,.03,z1-z0),'wood_dark',M=M)
    for j in range(n):
        z=z0+.30+.36*j;m.box((x0+.14,dep/2+.06,z-.014),(.28,dep-.14,.026),'wood_dark',M=M);y=.19
        while y<dep-.12:
            if abs(y-dep*.55)<.05: y+=.07;continue
            if kind=='books':
                t=rng.uniform(.026,.055);hh=rng.uniform(.19,.30);q=G.pick(rng,['cloth_red','cloth_blue','door_green','wood_light','street_purple','stucco_ochre','street_teal','trim_red','cloth_cream']);m.box((x0+.17,y+t/2,z+hh/2),(.18,t*.93,hh),q,M=M);m.box((x0+.262,y+t/2,z+hh*.72),(.004,t*.94,.014),'gold_paint',M=M);y+=t+(.07 if rng.random()<.05 else .001)
            else:
                rr=rng.uniform(.046,.060)
                for i in range(2 if rng.random()<.75 else 1): q=G.pick(rng,['cloth_red','cloth_blue','cloth_cream','street_purple','door_green','street_teal','stucco_ochre','stucco_pink']);p=(y+rr+(rr*.35 if i else 0),z+rr+i*rr*1.86);m.cyl(xf(np.array([x0+.03,*p]),M),xf(np.array([x0+.30,*p]),M),rr,q,n=11);m.cyl(xf(np.array([x0+.30,*p]),M),xf(np.array([x0+.306,*p]),M),rr*.36,'wood_light',n=8)
                y+=rr*2.08
def shopfront(c,M,w,h,st,kind,mat,L=1.,nmull=3,aw=None):
    """M=窓の中心。大窓の奥に照明つき陳列部屋(パン屋だけは2つの窓をまたぐ1部屋を bakery_room で作る)"""
    m=c.m;dep=1.35;hw,hh=w/2,h/2;t=.09
    for sx in(-1,1): m.box((sx*(hw+t/2),-.02,0),(t*1.5,.10,h+2*t),mat,M=M,bevel=.008)
    m.box((0,-.025,hh+t),(w+4*t,.12,t*1.9),mat,M=M,bevel=.008);m.box((0,-.085,-hh-t*.6),(w+4*t,.25,t*1.2),mat,M=M,bevel=.012)
    for a,b in(((-hw,-hh),(-hw,hh)),((hw,hh),(hw,-hh)),((-hw,hh),(hw,hh)),((hw,-hh),(-hw,-hh))): m.quad(*[xf(np.array(p),M) for p in((a[0],0,a[1]),(b[0],0,b[1]),(b[0],.13,b[1]),(a[0],.13,a[1]))],mat)
    for i in range(1,nmull): m.box((-hw+w*i/nmull,.055,0),(.022,.030,h),mat,M=M)
    m.box((0,.055,h*.27),(w,.028,.024),mat,M=M)
    for s in(-1,1): m.box((s*(w/2+.15),-.05,-.0),(.14,.12,h+.24),mat,M=M,bevel=.012);m.box((s*(w/2+.15),-.115,-.05),(.08,.02,h*.8),mat,M=M,bevel=.005)
    if kind=='bakery': return
    z0,z1=room(c,M,w,h,dep,{'lamps':'street_wallblue','tailor':'street_wallpaper','books':'street_wallpaper','toys':'street_wallpaper'}.get(kind,'wood_mid'),lo=.05,mg=.09);stock(c,M,w,h,dep,kind,z0,z1);c.g+=1
    n=max(1,int(round(w/1.1)));k=.55 if kind=='lamps' else 1.
    for i in range(n): x=-w/2+w*(i+.5)/n;q=xq([(x-.20,.22,z1-.03),(x+.20,.22,z1-.03),(x+.20,.42,z1-.03),(x-.20,.42,z1-.03)][::-1],M);c.L.append(LQ(*q,spd='tungsten',L=(250 if kind=='lamps' else 120)*L*k,group=c.g));m.box((x,.32,z1-.012),(.46,.26,.03),'brass',M=M)
def fascia(c,M,x0,x1,zt,mat,aw,name):
    """店の間口を通す幕板と蛇腹(zt=窓の上端)。日除けの店は屋号の板を蛇腹の上に立てる"""
    m=c.m;xm=(x0+x1)/2;W=x1-x0;m.box((xm,-.07,zt+.29),(W+.42,.16,.32),mat,M=M,bevel=.012);m.box((xm,-.13,zt+.475),(W+.60,.34,.07),mat,M=M,bevel=.012);m.box((xm,-.105,zt+.425),(W+.48,.22,.035),mat,M=M)
    if aw: awn(c,M@trans(xm,-.14,zt+.42),W+.5,aw,int(c.rng.integers(99)))
    if name:
        B=M@trans(xm,0,zt+(.665 if aw else .285));Lt=DC.text(MB(9),np.eye(4),name,.185 if aw else .160,gap=.42);Wb=min(W*.86,Lt+.42);y=-.215 if aw else -.150;m.box((0,y+.014,0),(Wb,.030,.285 if aw else .235),'trim_dark',M=B,bevel=.006);[m.box((0,y-.004,e*(.128 if aw else .103)),(Wb-.03,.012,.012),'gold_paint',M=B) for e in(-1,1)];DC.text(m,B@trans(0,y-.001,0),name,.185 if aw else .160,gap=.42)
        if aw: [m.cyl(xf(np.array([e*Wb*.42,-.02,.05]),B),xf(np.array([e*Wb*.42,y+.02,.05]),B),.010,'iron',n=6) for e in(-1,1)]
def bakery_room(c,M,ws,fh,L=1.):
    """パン屋: 2つの窓の奥は1部屋。坂上(+X)の道から斜めに覗くと見える、坂下側の壁の棚・帳場・売り子を主に作る。奥ほど暗い"""
    m,rng=c.m,c.rng;x0=.17;x1=max(q[0]+q[2]/2 for q in ws)+.14;yb=3.2;z0=.06;z1=fh-.17;w='street_wallblue';q=lambda *p:xq(p,M);H=[q((a-b/2,.032,z-h/2),(a+b/2,.032,z-h/2),(a+b/2,.032,z+h/2),(a-b/2,.032,z+h/2)) for a,z,b,h in ws]
    m.poly(q((x0,yb,z0),(x1,yb,z0),(x1,yb,z1),(x0,yb,z1)),w);m.poly(q((x0,.03,z0),(x0,yb,z0),(x0,yb,z1),(x0,.03,z1)),w);m.poly(q((x1,yb,z0),(x1,.03,z0),(x1,.03,z1),(x1,yb,z1)),w);m.poly(q((x0,.03,z0),(x1,.03,z0),(x1,yb,z0),(x0,yb,z0)),'wood_mid');m.poly(q((x0,yb,z1),(x1,yb,z1),(x1,.03,z1),(x0,.03,z1)),'stucco_cream')
    P=np.array([(x0,.032,z0),(x0,.032,z1),(x1,.032,z1),(x1,.032,z0)]);m.poly(xf(P,M),'stucco_cream',holes=H)
    for x in np.arange(x0+.5,x1,.8): m.box((x,yb/2,z1-.06),(.12,yb,.13),'street_timber',M=M)
    # 坂下側の壁いっぱいの棚(+X 向き)
    A=M@trans(x0,0,0);zs=(.42,.78,1.14,1.50,1.88,2.26)
    for y in(.10,.95,1.80,2.65): m.box((.17,y,1.28),(.34,.035,2.4),'trim_cream',M=A)
    for j,z in enumerate(zs):
        m.box((.17,1.38,z-.014),(.34,2.56,.028),'trim_cream',M=A);y=.20
        while y<2.55 and j<5:
            if min(abs(y+.11-p) for p in(.95,1.80,2.65))<.12: y+=.10;continue
            k=int(rng.choice([0,1,1,2,3,4,5,1]));s=rng.uniform(.088,.115);lod=.62 if y<2.2 else .42
            if k==2: [bread_(m,A@trans(.17,y+.03+.075*i,z+(.055 if i==1 else 0))@rotz(rng.normal(0,4)),2,.062,rng,lod) for i in range(3)];y+=.30;continue
            if k==0: [bread_(m,A@trans(.16,y+.05+.13*i,z)@rotz(rng.normal(0,5)),0,.105,rng,lod) for i in range(2)];y+=.31;continue
            bread_(m,A@trans(.17,y+s,z)@rotz(rng.uniform(-25,25)+(90 if k in(3,5) else 0)),k,s*(1. if k!=5 else .7),rng,lod);y+=2*s+rng.uniform(.03,.08)
    for i,y in enumerate((.42,1.35,2.2)): DC.basket(m,A@trans(.19,y,zs[-1]),.15,.17,rng,i%2)
    # 窓辺の3段と籠
    for a,z,b,h in ws:
        B=M@trans(a,0,z-h/2+.012)
        for j in range(3): m.box((0,.20+.225*j,.085*j-.06),(b*.985,.225,.17*j+.16),'wood_light',M=B,bevel=.004);m.box((0,.092+.225*j,.17*j+.012),(b*.985,.010,.022),'cloth_cream',M=B)
        for j in range(3):
            x=-b*.46;y=.20+.225*j;zz=.17*j+.021
            while x<b*.40:
                k=int(rng.choice(([6,3,4,7],[1,4,5,3],[1,0,7,1])[j]));s=rng.uniform(.070,.088)*(1.12 if j==2 else 1.)
                if rng.random()<.26: DC.basket(m,B@trans(x+.115,y,zz),.112,.10,rng);x+=.27;continue
                bread_(m,B@trans(x+s*(1. if k!=5 else 1.7),y,zz)@rotz(rng.uniform(-22,22)),k,s,rng,.8);x+=(2.*s if k!=5 else 3.4*s)+rng.uniform(.025,.07)
        for i,(x,l,g_) in enumerate(((-.34,.10,.9),(.02,.19,1.15),(.37,.06,.8))):   # 大きさと向きの違う吊りパン
            C=B@trans(x*b,.20+.06*(i%2),h-.20-l)@rotz(35-40*i)@scale(g_);m.tube(xf(spline(np.array([(-.05,0,-.10),(.03,0,-.01),(.09,0,.05),(.05,0,.10),(0,0,.03),(-.05,0,.10),(-.09,0,.05),(-.03,0,-.01),(.05,0,-.10)]),36),C),np.interp(np.linspace(0,1,36),[0,.5,1],[.012,.022,.012]),'street_crust',n=9);m.cyl(xf(np.array([0,0,.085]),C),xf(np.array([0,0,.03+(l+.20)/g_]),C),.0032,'rope',n=5);m.tube(xf(np.array([(-.02,0,.10),(0,0,.125),(.02,0,.10)]),C),.0032,'rope',n=4)
    # 帳場と売り子
    m.box((2.12,1.25,.49),(.46,1.30,.92),'wood_dark',M=M,bevel=.012);m.box((2.12,1.25,.97),(.56,1.42,.05),'wood_light',M=M,bevel=.012);[m.box((2.36,.82+.43*i,.50),(.02,.34,.62),'wood_mid',M=M,bevel=.006) for i in range(3)]
    C=M@trans(2.12,0,.997);DC.basket(m,C@trans(0,.74,0),.15,.12,rng,1);m.lathe([(.07,0),(.075,.012),(.014,.03),(.014,.13),(.14,.145),(.145,.16)],18,'silver',M=C@trans(.03,1.08,0),caps=False);bread_(m,C@trans(.03,1.08,.15),7,.105,rng,1.);bread_(m,C@trans(0,1.42,0),1,.13,rng,.8);bread_(m,C@trans(.02,1.70,0)@rotz(80),5,.09,rng,.8)
    DC.seller(m,M@trans(1.44,.90,z0)@rotz(56))
    m.box((3.3,yb-.22,1.15),(2.0,.40,2.1),'wood_dark',M=M);[m.box((3.3,yb-.40,z),(1.9,.30,.03),'wood_mid',M=M) for z in(.7,1.15,1.6)];[bread_(m,M@trans(2.5+.24*i,yb-.42,z+.015),1,.10,rng,.4) for i in range(7) for z in(1.15,1.6)]
    c.g+=1;g=c.g
    for a,z,b,h in ws: c.L.append(LQ(*xq([(a-b/2+.05,.08,z+h/2+.10),(a+b/2-.05,.08,z+h/2+.10),(a+b/2-.05,.24,z+h/2+.10),(a-b/2+.05,.24,z+h/2+.10)][::-1],M),spd='tungsten',L=105*L,group=g))
    for x,y,z in((1.62,.92,2.02),(3.05,1.05,2.08)):
        P_=M@trans(x,y,z);m.lathe([(.035,.12),(.060,.105),(.17,.0),(.165,-.004),(.055,.098)],20,'door_green',M=P_,caps=False);m.lathe([(.05,.095),(.158,-.002)],20,'cloth_cream',M=P_,caps=False);m.cyl(xf(np.array([0,0,.11]),P_),xf(np.array([0,0,z1-z]),P_),.005,'iron',n=5);m.cyl(xf(np.array([0,0,.050]),P_),xf(np.array([0,0,.116]),P_),.018,'brass',n=6,r=.5);c.L.append(LS(xf(np.zeros((1,3)),P_@trans(0,0,.012))[0],.050,spd='oil',L=380*L,group=g))
def bread_(m,A,k,s,rng,lod=1.):
    DC.LOD=lod;DC.bread(m,A,k,s,rng)
def shopwin(c,M,w,h,st):
    """遠・中景の店窓: 浅い陳列箱。光る板を背にせず、窓上に隠した灯りで棚と品物を手前から照らす"""
    m,rng=c.m,c.rng;dep=.64;nx=max(2,int(round(w/.62)));frame(c,M,w,h,st['trim'],(nx,1));m.box((0,.055,h*.27),(w,.032,.03),st['trim'],M=M)
    z0,z1=room(c,M,w,h,dep,G.pick(rng,['street_wallgreen','street_wallblue','stucco_cream','street_wallpaper']),mg=.02,lo=.02)
    if not hasattr(c,'sg'): c.g+=1;c.sg=c.g
    c.L.append(LQ(*xq([(-w/2+.05,.10,z1-.03),(w/2-.05,.10,z1-.03),(w/2-.05,.25,z1-.03),(-w/2+.05,.25,z1-.03)][::-1],M),spd='tungsten',L=92,group=c.sg));T_=lambda x,y,z:M@trans(x,y,z)
    P_=['berry','door_blue','street_teal','stucco_ochre','cloth_cream','street_purple','door_green','street_orange','cloth_red','street_icing']
    for i,(y,z) in enumerate(((.17,-h/2+.02),(.36,-h/2+h*.27),(.54,-h/2+h*.52))):
        m.box((0,y,z-.014),(w*.99,.20,.026),'wood_dark',M=M);x=-w*.45;last=''
        while x<w*.42:
            k=int(rng.integers(6));s=h*rng.uniform(.045,.066);q=G.pick(rng,[p for p in P_ if p!=last]);last=q;A=T_(x+s*1.15,y,z)
            if k==0: m.lathe([(s*.75,0),(s*.85,s*1.5),(s*.32,s*2.1),(s*.30,s*2.9),(0,s*2.95)],9,q,M=A)
            elif k==1: m.lathe([(s*1.15,0),(s*1.2,s*.9),(s*.9,s*1.05),(0,s*1.08)],11,q,M=A)
            elif k==2: m.box((0,0,s*.85),(s*2.1,s*1.6,s*1.7),q,M=A);m.box((0,0,s*.86),(s*.34,s*1.66,s*1.74),'street_icing',M=A)
            elif k==3: m.sphere((0,0,s*1.05),s*1.05,q,10,7,M=A)
            elif k==4: [m.box((0,0,s*(.24+.46*j)),(s*(2.1-.25*j),s*1.5,s*.42),P_[(int(abs(x)*50)+j*3)%10],M=A) for j in range(4)]
            else: m.lathe([(s*.9,0),(s*.95,s*.15),(s*.18,s*.3),(s*.15,s*1.1),(s*1.05,s*1.25),(s*.6,s*2.1),(0,s*2.3)],10,q,M=A)
            x+=2.3*s+rng.uniform(.015,.06)
    for x in np.arange(-w*.38,w*.39,.36): m.cyl(xf(np.array([x,.20,h*.27]),M),xf(np.array([x,.20,z1]),M),.003,'rope',n=3);m.sphere((x,.20,h*.27-.05),(.05,.05,.055),G.pick(rng,['gold_paint','berry','street_foil']),9,6,M=M)
def awning_snow(m,M,w,d=.72,seed=1,t=.10):
    """日除けの上の雪: 縁の丸い厚みの板(ずり落ちた端は不揃い)"""
    nu,nv=max(8,int(w/.09)),11;u=np.linspace(-1,1,nu);v=np.linspace(0,1,nv);U,W=np.meshgrid(u,v,indexing='ij');n=nt.fbm(np.stack([U*w*.5,W*d],-1),2.6,3,seed=seed);lo=.86+.16*nt.fbm(np.stack([u*w*.5,0*u+3.],-1),2.2,2,seed=seed+5);V=.02+W*lo[:,None]*(d+.02);e=np.minimum((1-np.abs(U))*w*.5/.10,np.minimum(1.,(1-W)/.16));T_=t*np.sqrt(np.clip(1-(1-np.clip(e,0,1))**2,0,1))*(1+.45*n)+.004;x=U*w*.5*.985;y=-V;z=-V/ d*.34+T_
    P_=xf(np.stack([x,y,z],-1).reshape(-1,3),M).reshape(nu,nv,3);m.grid(P_[::-1],'snow_fine')
def awn(c,M,w,mat,seed): DC.awn2(c,M,w,mat,seed,awning_snow)
def steps(m,x,w,H,M,mat='street_kerb',n=None):
    """戸口の踏み段: 上端 z=0 から H 下がる"""
    n=max(1,int(np.ceil(H/.175)));r=H/n
    for i in range(n):
        y1=.62+.30*i;m.box((x,-y1/2,-r*(i+.5)-.15),(w+.12*i,y1,r+.30),mat,M=M,bevel=.012)
        for sd in(-1,1):   # 踏まれない両脇だけ雪が残る
            q=(w+.12*i)/2;dy=(.62 if i==0 else .30);m.box((x+sd*(q-.13-.02*((i*3)%2)),-y1+dy/2,-r*i+.022),(.25+.05*((i*5)%3),dy*.96,.085),'snow_fine',M=M,bevel=.035)
    return .62+.30*(n-1)
def rail(m,M,x,H,L):
    for s in(-1,1):
        pass
def flatwin(c,M,w,h,st,lit=.6,L=8.,mull=(2,2)):
    m=c.m;tr=st['trim'];t=.05
    for sx in(-1,1): m.box((sx*(w/2+t/2),-.03,0),(t*1.6,.08,h+2*t),tr,M=M)
    m.box((0,-.035,h/2+t),(w+4*t,.10,t*1.9),tr,M=M);m.box((0,-.07,-h/2-t*.6),(w+4.5*t,.18,t*1.2),tr,M=M);q=[(-w/2,-.006,-h/2),(w/2,-.006,-h/2),(w/2,-.006,h/2),(-w/2,-.006,h/2)];m.poly(xq(q,M),'pane_dark');c.g+=1;c.L.append(LQ(*xq([(a,-.012,z) for a,_,z in q],M),spd=G.pick(c.rng,['window','window_dim','oil']),L=L*c.rng.uniform(.7,1.3),p=lit,group=c.g))
    for i in range(1,mull[0]): m.box((-w/2+w*i/mull[0],-.022,0),(.04,.02,h),tr,M=M)
    for j in range(1,mull[1]): m.box((0,-.022,-h/2+h*j/mull[1]),(w,.02,.028),tr,M=M)
def oriel(c,M,w,h,z,st,wall,deep=True):
    """張出し窓: 3面の窓枠の奥に実体の部屋(家具・灯り・厚いカーテン)。下の持送りは階の床より上で終わる"""
    m,rng=c.m,c.rng;d=.62;a=.42;tr=st['trim'];P=np.array([(-w/2,0),(-w/2+a,-d),(w/2-a,-d),(w/2,0)]);cl=G.pick(rng,['curtain_red','cloth_cream','curtain'])
    for i in range(3):
        p,q=P[i],P[i+1];l=np.linalg.norm(q-p);t=(q-p)/l;A=M@frame4((p+q)/2,t);ww=l*.72;hh=h*.68;zc=.04;H=[(-ww/2,0,-hh/2+zc),(ww/2,0,-hh/2+zc),(ww/2,0,hh/2+zc),(-ww/2,0,hh/2+zc)];m.poly(xq([(-l/2,0,-h/2),(l/2,0,-h/2),(l/2,0,h/2),(-l/2,0,h/2)],A),wall,holes=[xq(H,A)],r=st['r'])
        l2=l-.03;m.poly(xq([(-l2/2,.045,-h/2),(-l2/2,.045,h/2),(l2/2,.045,h/2),(l2/2,.045,-h/2)],A),'stucco_cream',holes=[xq([(x,.045,z_) for x,_,z_ in H],A)]);frame(c,A@trans(0,0,zc),ww,hh,tr,(2 if i!=1 else 3,3),t=.045);drape(c,A@trans(0,0,zc),ww,hh,cl,.30 if i==1 else .36,.10)
        for e in(-1,1): m.box((e*(l/2-.02),-.01,0),(.09,.07,h),tr,M=A)
        m.box((0,-.012,-h/2+.13),(l*.70,.02,.15),tr,M=A,bevel=.006)
        pw=l*.70;zp=-h/2+.13;m.box((0,-.024,zp),(pw-.055,.012,.095),wall,M=A,bevel=.003);m.tube(xq([(x,-.032,zz) for x,zz in((-pw/2+.04,zp-.036),(pw/2-.04,zp-.036),(pw/2-.04,zp+.036),(-pw/2+.04,zp+.036))],A),.0045,tr,n=5,closed=True)   # 腰板: 縁取りと菱形の浮き彫り
        nd=max(1,int(pw/.24))
        for x in (np.arange(nd)-(nd-1)/2)*.20: m.lathe([(.036,0),(.030,.008),(.012,.013),(0,.018)],4,tr,M=A@trans(x,-.028,zp)@rotx(90),smooth=False);[m.sphere((x+e*.062,-.030,zp),(.022,.007,.011),tr,8,4,M=A) for e in(-1,1)]
    for z_,k in((-h/2,1.),(h/2,1.10)): Q=np.concatenate([P*k,[[w/2*k,.05],[-w/2*k,.05]]]);m.extrude(Q,.10,tr,M=M@trans(0,0,z_-.05))
    F=np.concatenate([P*.97,[[w/2*.97,.04],[-w/2*.97,.04]]]);m.poly(xq([(x,y,-h/2+.055) for x,y in F],M),'wood_mid');m.poly(xq([(x,y,h/2-.055) for x,y in F[::-1]],M),'stucco_cream')
    for i in range(3): p,q=P[i],P[i+1];m.poly(xq([(p[0]*1.10,p[1]*1.12,h/2+.05),(q[0]*1.10,q[1]*1.12,h/2+.05),(q[0]*.15,0,h/2+.40),(p[0]*.15,0,h/2+.40)],M),st['roof'])
    kz=.34
    for j in range(4):   # 浅い持送り: 4段の繰形
        k0,k1=[np.cos(np.pi/2*v)**.8 if v<1 else .0 for v in(j/4,(j+1)/4)];zz0,zz1=-h/2-.05-kz*j/4,-h/2-.05-kz*(j+1)/4;f=lambda p,k,zz:(p[0]*(.30+.70*k),p[1]*k,zz)
        for i in range(3): p,q=P[i],P[i+1];m.poly(xq([f(p,k1,zz1),f(q,k1,zz1),f(q,k0,zz0),f(p,k0,zz0)],M),tr);m.tube(xq([f(p,k0*1.01,zz0),f(q,k0*1.01,zz0)],M),.020 if j else .032,tr if j%2 else wall,n=7)
    # 部屋
    W,Hh=w*.84,h-.16;dep=2.1;wl=G.pick(rng,['street_wallgreen','street_wallred','street_wallblue']);z0,z1=room(c,M@trans(0,.0,0),W,Hh,dep,wl,mg=.55,lo=.0);m.box((-W*.30,dep-.20,z0+.75),(.80,.36,1.5),'wood_dark',M=M,bevel=.01)
    for j in range(3):
        x=-W*.30-.34
        while x<-W*.30+.32: t=rng.uniform(.03,.06);m.box((x+t/2,dep-.37,z0+.32+.42*j+.11),(t*.92,.14,rng.uniform(.18,.26)),G.pick(rng,['cloth_red','cloth_blue','door_green','cloth_cream','stucco_ochre']),M=M);x+=t
    m.box((W*.30,dep-.02,z0+1.35),(.52,.03,.42),'gold_paint',M=M);m.box((W*.30,dep-.04,z0+1.35),(.42,.02,.32),'street_teal',M=M);m.box((W*.25,.95,z0+.68),(.9,.6,.045),'wood_mid',M=M,bevel=.01);[m.cyl(xf(np.array([W*.25+sx*.38,.95+sy*.24,z0]),M),xf(np.array([W*.25+sx*.38,.95+sy*.24,z0+.66]),M),.022,'wood_mid',n=6) for sx in(-1,1) for sy in(-1,1)]
    m.lathe([(.08,0),(.085,.02),(.02,.05),(.03,.14),(.012,.22)],14,'brass',M=M@trans(W*.25,.95,z0+.705));m.lathe([(.075,.32),(.155,.17),(.150,.168),(.068,.318)],18,G.pick(rng,['cloth_cream','cloth_red','door_green']),M=M@trans(W*.25,.95,z0+.705),caps=False);c.g+=1;c.L.append(LS(xf(np.array([[W*.25,.95,z0+.705+.235]]),M)[0],.055,spd='oil',L=520,group=c.g))
    m.lathe([(.07,0),(.10,.14),(.10,.15)],12,'rooftile',M=M@trans(-W*.22,-.36,-h/2+.055));[m.sphere((-W*.22+.09*np.cos(q),-.36+.07*np.sin(q),-h/2+.30+.05*(j%2)),(.08,.06,.09),'leaf_red' if j%3==0 else 'fir',8,6,M=M) for j,q in enumerate(np.linspace(0,6.28,7)[:-1])]
def frame4(p,t): X=np.array([t[0],t[1],0.]);Y=np.array([-t[1],t[0],0.]);M=np.eye(4);M[:3,0]=X;M[:3,1]=Y;M[:3,3]=(p[0],p[1],0);return M
def pleat(m,A,xa,xb,z0,z1,y,mat,n=22):
    """縦ひだのある小さな掛け布(両面)。上は寄せ、下は少し開く。裾に縁取り"""
    t=np.linspace(0,1,n);w=.017*np.cos(t*np.pi*7.);X=xa+(xb-xa)*t;V=np.stack([np.stack([X*(1+.0*k)+(xb-xa)*.06*np.sin(t*9)*k,y+w*(.6+.6*k),0*t+z1+(z0-z1)*k],-1) for k in(0,.12,.5,.93,1.)],1);V=xf(V.reshape(-1,3),A).reshape(n,5,3);m.grid(V,mat,smooth=True);m.grid(V[::-1]+A[:3,1]*.003,mat,smooth=True);m.tube(xf(np.stack([X+(xb-xa)*.06*np.sin(t*9),y+w*1.2-.004,0*t+z0+.012],-1),A),.006,'gold_paint',n=4)
class _Dry(MB):
    """形は捨て、色の乱数だけ元の MB と共有して進める"""
    def __init__(s,m): MB.__init__(s,1);s.rng=m.rng
def door2(c,A,w,h,st,near):
    """core の戸に、密な輪飾りと縁の明るい枠を付ける(管だけの輪飾りは取り除く)"""
    m0,c.m=c.m,MB(4);q=st['trim'];st=dict(st,trim='trim_cream' if near and q in('trim_dark','street_timber') else q);G.door(c,A,w,h,st,lit=.95);t=c.m;c.m=m0;b=t.build();k=[i for i,n in enumerate(b['mats']) if n in('fir','berry')];had=np.isin(b['M'],k).any();s=~np.isin(b['M'],k);b=dict(b,F=b['F'][s],M=b['M'][s],R=b['R'][s]);c.m.add(b)
    for e in(-1,1): c.m.box((e*(w/2+.020),.085,h/2),(.05,.17,h),st['trim'],M=A)   # 戸当たり: 枠と戸の隙間から暗い室内が黒い帯に見えないよう塞ぐ
    c.m.box((0,.085,h+.020),(w+.09,.17,.05),st['trim'],M=A)
    c.m.box((0,.098,h*.793),(w,.056,.075),st['trim'],M=A)
    if had or near:   # 輪飾りは部品 doorwreath を1つ作って複製で掛ける(監査6回目 E1-601/E2-502)。ここでは色の乱数だけ従来どおり進める
        if not hasattr(c,'wr'): c.wr=[]
        c.wr.append(A@trans(0,.022,h*.60));DC.wreath2(_Dry(c.m),A,.17,560 if near else 130,int(abs(A[0,3])*100)%97,1. if near else 1.25)
def facade(c,M,W,floors,st,ops,near=False,lit=.62,shutters=None,zbase=0.,slope=0.,g0=0.,shop=None,shopmat='door_green',aw=None,timber=False,Lw=1.,doorH=2.12,name=None):
    """ops: 階ごとの柱間記号列。'd'戸口 's'店窓 'w'窓 'W'大窓 'o'張出し '.'壁 'v'地下明かり取り。g0+slope*x が正面の地面(M局所)"""
    rng=c.rng;m=c.m;z=zbase;out={}
    for f,((fh,wall),row) in enumerate(zip(floors,ops)):
        k=len(row);bw=W/k;H=[];O_=[]
        for i,ch in enumerate(row):
            x=(i+.5)*bw
            if ch=='.': continue
            if ch=='d': w,h=min(1.02,bw*.72),min(doorH,fh*.80);H.append([(x-w/2,z),(x+w/2,z),(x+w/2,z+h),(x-w/2,z+h)]);O_.append(('d',x,z,w,h));continue
            if ch=='o': w,h=min(bw*.95,2.5)*.80,fh*.80-.20;zc=z+fh*.58;H.append([(x-w/2,zc-h/2),(x+w/2,zc-h/2),(x+w/2,zc+h/2),(x-w/2,zc+h/2)]);O_.append(('o',x,zc,w,h));continue
            if ch=='s': w,h=bw*.80,fh*.60;zc=z+fh*.46
            elif ch=='W': w,h=min(bw*.70,1.5),fh*.62;zc=z+fh*.52
            else: w=min(bw*.54,st.get('win_w',1.02));h=min(fh*.57,st.get('win_h',1.55));zc=z+fh*.53
            H.append([(x-w/2,zc-h/2),(x+w/2,zc-h/2),(x+w/2,zc+h/2),(x-w/2,zc+h/2)]);O_.append((ch,x,zc,w,h))
        P=lambda q:xf(np.array([(a,0,b) for a,b in q]),M);base=[(0,z)]
        for o in O_:
            if o[0]=='d': x,w,h=o[1],o[3],o[4];base+=[(x-w/2,z),(x-w/2,z+h),(x+w/2,z+h),(x+w/2,z)]
        base+=[(W,z),(W,z+fh),(0,z+fh)];hs=[h for h,o in zip(H,O_) if o[0]!='d'];q=np.array(base,float);uv=np.concatenate([q]+[np.array(h) for h in hs]);m.poly(P(base),wall,holes=[P(h) for h in hs] or None,uv=uv,r=st['r'])
        for o in O_:
            A=M@trans(o[1],0,o[2])
            if o[0]=='d':
                door2(c,A,o[3],o[4],st,near);c.L[-1]=dict(c.L[-1],spd='window_dim',L=8.,p=1.);[pleat(m,A,e*o[3]*.47,e*o[3]*.10,o[4]*.805,o[4]*.995,.085,'curtain') for e in(-1,1)];HH=max(.12,z-(g0+slope*o[1]));y=steps(m,0,o[3]+.55,HH,A);out['door']=(o[1],HH,y)
                if rng.random()<.75: (DC.walllamp if near else G.lamp)(c,A@trans((o[3]/2+(.14 if near else .30))*(1 if o[1]<W/2 else -1)*getattr(c,'lampside',1),0,o[4]*.92-(.17 if near else 0)),L=300)
                if HH>.5:
                    for s in(-1,1):
                        xx=s*(o[3]/2+.24);m.tube(xq([(xx,-.10,.86),(xx,-.55,.86),(xx,-y+.06,.86-HH*.8)],A),.016,'iron',n=6);m.cyl(xf(np.array([xx,-.55,0]),A),xf(np.array([xx,-.55,.86]),A),.013,'iron',n=5);m.cyl(xf(np.array([xx,-y+.08,-HH]),A),xf(np.array([xx,-y+.06,.86-HH*.8]),A),.013,'iron',n=5);[m.cyl(xf(np.array([xx,-.55+(-y+.6)*t,-HH*t*.9]),A),xf(np.array([xx,-.55+(-y+.6)*t,.86-HH*.8*t]),A),.008,'iron',n=4) for t in(.33,.66)]
            elif o[0]=='o': pass
            elif o[0]=='s': (shopfront(c,A,o[3],o[4],st,shop or 'food',shopmat,L=Lw,nmull=max(2,int(round(o[3]/.80)))) if near else (shopwin(c,A,o[3],o[4],st),awn(c,A@trans(0,0,o[4]/2+.22),o[3]+.5,G.pick(rng,['canvas_red','canvas_green']),int(rng.integers(99))) if rng.random()<.6 else 0))
            elif near: deepwin(c,A,o[3],o[4],st,lit=lit,L=Lw,mull=st.get('mull',(2,3)),shutter=shutters if bw>o[3]*2.0 else None,sw=min(o[3]*.46,(bw-o[3])/2-.17),fancy=st.get('fancy',False) and f==1)
            else:
                G.window(c,A,o[3],o[4],st,lit=lit,L=rng.uniform(7,17)*Lw,mull=st.get('mull',(2,3)))
                if shutters and bw>o[3]*2.05: DC.LOD=.45;DC.shutters2(m,A,o[3],o[4],min(o[3]*.46,(bw-o[3])/2-.15),shutters,rng)
        S_=[o for o in O_ if o[0]=='s']
        if near and S_:
            for run in np.split(np.arange(len(S_)),np.flatnonzero(np.diff([o[1] for o in S_])>bw*1.2)+1):
                q=[S_[i] for i in run];x0_=q[0][1]-q[0][3]/2;x1_=q[-1][1]+q[-1][3]/2;fascia(c,M,x0_,x1_,q[0][2]+q[0][4]/2,shopmat,aw,name if run[0]==0 else None)
            if shop=='bakery': bakery_room(c,M,[(o[1],o[2],o[3],o[4]) for o in S_],fh,L=Lw)
        if timber and f>0:   # 木骨: 柱・胴差・筋違い
            tm='street_timber';D=.045
            for i in range(k+1): m.box((np.clip(i*bw,.08,W-.08),-D/2,z+fh/2),(.15,D,fh),tm,M=M)
            for zz in(z+.07,z+fh-.07): m.box((W/2,-D/2-.002,zz),(W,D,.15),tm,M=M)
            for i,ch in enumerate(row):
                if ch in'wW.' and not(ch=='.' and 'o' in row) and not('o' in row[max(0,i-1):i+2]):
                    x0,x1=i*bw+.08,(i+1)*bw-.08;ww=[o for o in O_ if abs(o[1]-(i+.5)*bw)<.01];lo=(ww[0][2]-ww[0][4]/2-.09) if ww else z+fh-.15;s=1 if (i+f)%2 else -1
                    if ww: m.box(((x0+x1)/2,-D/2-.001,lo),(x1-x0,D,.12),tm,M=M)
                    a,b=((x0,z+.12),(x1,lo-.03));a,b=(a,b) if s>0 else ((x1,a[1]),(x0,b[1]));a=np.array(a);b=np.array(b);d=b-a;l=np.linalg.norm(d);m.box((0,0,0),(l,D*.9,.12),tm,M=M@trans(*(np.array([(a+b)[0]/2,-D/2+.002,(a+b)[1]/2])))@roty(-np.degrees(np.arctan2(d[1],d[0]))))
                    if ww:
                        for e in(-1,1): xx=ww[0][1]+e*(ww[0][3]/2+.13);m.box((xx,-D/2-.001,(z+fh)/1*0+ (lo+z+fh)/2),(.11,D,z+fh-lo),tm,M=M)
        for i,ch in enumerate(row):
            if ch=='o': oriel(c,M@trans((i+.5)*bw,0,z+fh*.58),min(bw*.95,2.5),fh*.80,z,st,st.get('orielwall',wall))
        z+=fh
        if f<len(floors)-1: m.box((W/2,-.04,z),(W+.06,.12,.13),st['trim'] if not timber else 'street_timber',M=M)
    return out
def chimney(c,w,d,z,h,a,axis,x,y,H,seed,mat='brick',near=False):
    """屋根上の煙突。煤の位置を c.soot に残す。x=棟方向 y=勾配方向(-1..1)"""
    m=c.m;sp,ln=(d,w) if axis=='x' else (w,d);R=trans(0,d/2,0) if axis=='x' else trans(0,d/2,0)@rotz(90);yy=y*sp/2;zc=z+h-abs(yy)*np.tan(a);top=z+h+H;sx=.54
    m.box((x*ln,yy,(zc-.7+top)/2),(sx,.46,top-zc+.7),mat,M=R,bevel=.006 if near else 0);m.box((x*ln,yy,top-.12),(sx+.08,.54,.07),mat,M=R);m.box((x*ln,yy,top),(sx+.13,.59,.09),'street_kerb',M=R)
    for o in(-.13,.13): m.lathe([(.10,0),(.085,.05),(.075,.26),(.095,.30),(.095,.33),(.07,.33),(.065,.05)],10,'rooftile',M=R@trans(x*ln+o,yy,top+.05),caps=False)
    p=xf(np.array([[x*ln,yy,top]]),R)[0];c.soot.append(p)
def dormer(c,R,x,e,sp,z,h,a,st,near,wall,dw=1.25,dh=1.30,lit=.7):
    m=c.m;y=sp/2*.70;zr=z+h-y*np.tan(a);A=R@trans(x,e*y,zr)@(rotz(0) if e<0 else rotz(180));L=dh/np.tan(a)+.1;mt=st['roof'];tr=st['trim']
    hq=[(-.34,.28),(.34,.28),(.34,1.14),(-.34,1.14)];m.poly(xf(np.array([(-dw/2,0,-.3),(dw/2,0,-.3),(dw/2,0,dh),(0,0,dh+.62),(-dw/2,0,dh)]),A),wall,holes=[xf(np.array([(p,0,q) for p,q in hq]),A)],r=st['r']);B=A@trans(0,0,.71);m.sphere((0,0,0),(dw/2+.55,.46,.165),'snow_fine',22,9,M=A@rotx(np.degrees(a))@trans(0,-.10,.05));m.box((0,-.012,-.02),(dw+.08,.03,.50),'cloth_cream' if near else 'snow',M=A)   # 足元に寄った雪と水切り板
    (deepwin(c,B,.68,.86,st,lit=lit,mull=(2,2)) if near else G.window(c,B,.68,.86,st,lit=lit,L=c.rng.uniform(7,16),mull=(2,2),item=False))
    for s in(-1,1): m.poly(xf(np.array([(s*dw/2,0,-.3),(s*dw/2,L,dh),(s*dw/2,0,dh)][::s]),A),wall,r=st['r']);L2=(dh+.62)/np.tan(a)+.15;G.slab(m,xf(np.array([(s*(dw/2+.18),-.22,dh-.17),(s*(dw/2+.18),L,dh-.17),(0,L2,dh+.62),(0,-.22,dh+.62)][::s]),A),.10,mt,tr);m.box((s*(dw/2+.0),-.02,dh*.5-.1),(.10,.08,dh+.2),tr,M=A);p0,p1=np.array([s*(dw/2+.20),-.185,dh-.150]),np.array([0,-.185,dh+.640]);v=p1-p0;l_=np.linalg.norm(v);m.box((0,0,0),(l_+.02,.145,.17),tr,M=A@trans(*((p0+p1)/2))@roty(-np.degrees(np.arctan2(v[2],v[0]))))      # 破風板
def rowhouse(rng,w=6.5,d=8.,fl=((3.0,'ashlar'),(2.7,'brick')),ops=('dss','www'),side=.2,roof='slate',trim='trim_white',pitch=48,axis='y',base='stone',stepped=False,hip=0.,near=False,lit=.62,shutters=None,dormers=0,chim=1,snow=.24,res=.085,shop=None,shopmat='door_green',aw=None,timber=False,sign=None,Lw=1.,over=.36,extra=None,fancy=False,door=None,sides=(1,1),mull=(2,3),orielwall=None,chm='brick',win_w=1.02,garl=False,ice=.45,ice_step=.14,sidelit=.42,upside=None,gstar=False,cover=1.,title=None,sky=1,backlit=.70,gwall=None,hoist=False,slides=(),steps=(),lampside=1):
    roof={'rooftile':'street_rooftile','slate':'street_slate','shingle':'street_shingle'}.get(roof,roof);fl=[(q[0],{'ashlar':'street_ashlar','stone':'street_wallstone','stucco_blue':'street_blueboard'}.get(q[1],q[1])) for q in fl]
    c=G.Ctx(rng);c.soot=[];c.lampside=lampside;c.flower='street_flower' if shop=='books' else 'leaf_red';m=c.m;st=dict(wall=fl[-1][1],roof=roof,trim=trim,r=float(rng.random()),icicles=True,ice_len=ice,ice_step=ice_step,mull=mull,fancy=fancy,win_w=win_w);st.update(dict(door=door) if door else {});st.update(dict(orielwall=orielwall) if orielwall else {})
    b=.35;H=sum(f[0] for f in fl);a=np.radians(pitch);s=side;g=lambda x:.05-abs(s)*w/2+s*x
    m.box((0,d/2,-1.85),(w+.14,d+.14,4.4),base,skip='-z')
    A=[trans(-w/2,0,b),trans(w/2,0,b)@rotz(90),trans(w/2,d,b)@rotz(180),trans(-w/2,d,b)@rotz(-90)]
    inf=facade(c,A[0],w,fl,st,ops,near,lit,shutters,0.,s,g(-w/2)-b,shop,shopmat,aw,timber,Lw,name=title)
    kd=max(1,int(round(d/2.7)));ro=[''.join(rng.choice(list('w.'),kd,p=[.62,.38])) for _ in fl]
    for i in(1,3):
        if i==1 and upside: facade(c,A[i],d,fl,st,upside,True,.95,shutters,timber=timber,Lw=Lw)
        elif sides[0 if i==1 else 1]: facade(c,A[i],d,fl,st,ro if not near else ['.'+q[1:] if i==1 else q[:-1]+'.' for q in ro],False,sidelit,None,timber=timber,Lw=Lw)
        else: m.poly(xq([(0,0,0),(d,0,0),(d,0,H),(0,0,H)],A[i]),fl[-1][1])
    facade(c,A[2],w,fl,st,[''.join(rng.choice(list('w.'),len(ops[0]),p=[.7,.3])) for _ in fl],False,lit,None,Lw=Lw)
    lo=.11*np.tan(a)+.015   # 軒の帯と隅柱の頭は屋根板の下に収める(瓦の上へ帯が出ていた)
    if not timber or True:
        for x,y in((-w/2,0),(w/2,0),(w/2,d),(-w/2,d)): m.box((x,y,b+(H-lo)/2),(.20,.20,H-lo),'street_timber' if timber else trim)
    m.box((0,d/2,b+H-lo-.08),(w+.18,d+.18,.16),trim)
    # 地下室の明かり取り(坂下側に基礎が出る)
    xl=-np.sign(s)*w*.32
    if -g(xl)>.55: B=trans(xl,-.072,(g(xl)+b)/2-.02);m.box((0,-.02,0),(.72,.05,.42),'granite',M=B);c.g+=1;m.poly(xq([(-.29,-.05,-.14),(.29,-.05,-.14),(.29,-.05,.14),(-.29,-.05,.14)],B),'pane_dark');c.L.append(LQ(*xq([(-.28,-.055,-.13),(.28,-.055,-.13),(.28,-.055,.13),(-.28,-.055,.13)],B),spd='window_dim',L=7,p=.75,group=c.g));[m.cyl(xf(np.array([x,-.07,-.15]),B),xf(np.array([x,-.07,.15]),B),.009,'iron',n=5) for x in(-.18,-.06,.06,.18)]
    RF.roof(c,w,d,b+H,pitch,dict(st,near=near,gwall=gwall),axis=axis,over=over,stepped=stepped,hip=hip);z,h,_=c.eave;R=trans(0,d/2,0) if axis=='x' else trans(0,d/2,0)@rotz(90);sp,ln=(d,w) if axis=='x' else (w,d)
    # 屋根窓・天窓・煙突は別の塊にして、主屋根の雪を積もらせた後で差し込む
    dm=MB(5);cm=MB(6);holes=[];feet=[];c.m=dm;sd_=[-1]+([1] if dormers and axis=='y' else [])
    for e in sd_[:(1 if axis=='x' else 2)]:
        for k in range(dormers): x_=(k+.5)/dormers*ln*.86-ln*.43;dormer(c,R,x_,e,sp,z,h,a,st,near and axis=='x' and e<0,fl[-1][1]);holes.append((x_,e,1.25/2-.06,sp/2*.70-.02))
    c.m=m
    gab=stepped and axis=='y' and w<6.3;upe=-1 if s>=0 else 1   # 小さな段破風の家: 坂上から見える斜面の通り寄りに煙突と天窓を必ず置く
    kc=0 if gab else (int(w*10)+int(d*10)+int(pitch))%3
    for k in range(chim): x_=(-.30,.28,.02)[(k+kc)%3]+rng.uniform(-.05,.05);sg=rng.choice([-1,1]);sg=upe if gab and k==0 else sg;yc,hc=(sg*rng.uniform(.12,.4) if not(gab and k==0) else sg*(.13+0*rng.uniform(.12,.4))),rng.uniform(.30,.70);x_,yc,hc=(.0,-.80,-.30) if hoist else (x_,yc,hc);feet.append(RF.chimney(cm,c,w,d,z,h,a,axis,x_,yc,hc,k,chm,near))   # hoist=手前左の端の家: 全景の帆船の船体を隠さないよう、街路側の屋根窓の間に立てる
    r2=np.random.default_rng(int(w*1000+d*77+pitch*13+len(ops)*5));scars=[(e,-ln/2+t_,w_,dp_) for e in(-1,1) for t_,w_,dp_ in slides]
    if gab and sky: feet.append(RF.skylight(cm,c,w,d,z,h,a,axis,-.27,upe*.52))
    if hip<.5:
        for e in(-1,1):
            busy=[q[0] for q in holes if q[1]==e]+[q[0] for q in feet if q[1]*e>0]
            for _k in range((2 if ln>7.2 else 1) if sky and r2.random()<(.95 if e>0 or not dormers else .3) else 0):
                for _ in range(10):
                    x_=r2.uniform(-.38,.38);y_=e*r2.uniform(.38,.58)
                    if all(abs(x_*ln-q)>1.15 for q in busy): feet.append(RF.skylight(cm,c,w,d,z,h,a,axis,x_,y_));busy.append(x_*ln);break
            # 滑り落ちの浅い筋: 煙突・天窓の根元から1本、棟から1〜2本。端の窓や屋根窓には重ねない (棟方向の位置, 幅, 深さの割合)
            tc_=[q[0]+.05 for q in feet if q[1]*e>0][:2]+([-ln/2+r2.uniform(.85,1.25)] if axis=='y' else [])+list(np.array([-.38,-.19,.01,.20,.39])[r2.permutation(5)]*ln+r2.uniform(-.25,.25,5))
            for t_ in tc_:
                if sum(q[0]==e for q in scars)<max(2,int(ln/1.7)) and not any(q[1]==e and abs(q[0]-t_)<1.1 for q in holes) and not any(q[0]==e and abs(q[1]-t_)<(q[2]+.5)*.78 for q in scars): scars.append((e,t_,r2.choice([.42,.55,.75,1.05]),r2.uniform(.64,.84)))
    info=dict(w=w,d=d,H=b+H,b=b,g0=.05-abs(s)*w/2,s=s,fl=fl,st=st,door=inf.get('door'),ridge=z+h,ops=ops,wreaths=getattr(c,'wr',[]));hooks=[]
    if sign:   # 看板は1階の上。(絵柄, 位置[, 腕の長さ])
        xs=w/2*np.sign(s)*.02 if sign[1] is None else sign[1];DC.bracket2(m,trans(xs,-.02,b+fl[0][0]+.42+(sign[3] if len(sign)>3 else 0)),sign[0],sign[2] if len(sign)>2 else .85,sign_bracket)
    if garl:
        zg=b+fl[0][0]+.05;n=max(2,int(w/1.6));bw_=w/len(ops[min(1,len(ops)-1)]);ox=[-w/2+(i+.5)*bw_ for i,q in enumerate(ops[min(1,len(ops)-1)]) if q=='o'];kb=sum(q=='s' for q in ops[0])
        fr=lambda j:not 0<=j<n or any(-w/2+.24+(w-.48)*(j+1)/n>q-1.05 and -w/2+.24+(w-.48)*j/n<q+1.05 for q in ox)   # 隣が無い=自由な端
        for i in range(n):
            xa,xb=-w/2+.24+(w-.48)*i/n,-w/2+.24+(w-.48)*(i+1)/n
            if any(xb>q-1.05 and xa<q+1.05 for q in ox): continue   # 張出し窓の下には通さない
            up=.30 if aw and xa<-w/2+kb*w/len(ops[0]) else 0;DC.garland2(m,(xa,-.17,zg+up),(xb,-.17,zg+up),.20,seed=i,L=c.L if garl=='lit' else None,dens=520 if near else 260,**(dict(dense=900,ends=(fr(i-1),fr(i+1))) if near and shop in('bakery','books') else {}));DC.bow(m,(xa+(.24 if i==0 else 0),-.21,zg+up+(-.10 if i==0 else .02)),.085)
            hooks+=[((x_,-.17,zg+up),(0,1.,0)) for x_ in(xa,xb)]
            if i==n-1 or any(xb+w/n>q-1.05 and xb<q+1.05 for q in ox): DC.bow(m,(xb-(.24 if i==n-1 else 0),-.21,zg+up+(-.10 if i==n-1 else .02)),.085)
    if stepped and axis=='y':   # 段状破風の表に浅い窓を付ける(破風の壁は厚み .17 手前)
        for zz,ww,hh in((b+H+h*.24,.80,min(1.15,h*.30)),(b+H+h*.62,.50,min(.75,h*.22))):
            if ww<w*(1-(zz-b-H)/h)-.5: flatwin(c,trans(0,-.175,zz),ww,hh,st,lit=lit,L=8*Lw)
        for e in(-1,1):
            if w>6.: flatwin(c,trans(e*w*.24,-.175,b+H+h*.20),.55,min(.85,h*.24),st,lit=lit*.8,L=8*Lw)
    if gstar and axis=='x':   # 坂上側の破風: 木組みの飾りと明るい星窓・綱飾り
        B=trans(w/2+.012,d/2,b+H)@rotz(90);tm=trim;hh=h
        m.box((0,-.03,.10),(d,.05,.14),tm,M=B);m.box((0,-.03,hh*.30),(d*.66,.05,.12),tm,M=B)
        for e in(-1,1): m.box((e*d*.17,-.03,hh*.17),(.11,.05,hh*.30),tm,M=B)
        c.g+=1;B5=B@trans(0,-.05,hh*.80-.05);L5,R5=DC.star3(B5,.32,.135,.085,13.,c.g);c.L+=[dict(l,L=l['L']) for l in L5];m.tube(xf(R5,B5),.012,'gold_paint',n=5,closed=True);DC.garland2(m,xf(np.array([[-d*.46,-.10,.12]]),B)[0],xf(np.array([[0,-.10,.12]]),B)[0],.26,seed=3,L=c.L);DC.garland2(m,xf(np.array([[0,-.10,.12]]),B)[0],xf(np.array([[d*.46,-.10,.12]]),B)[0],.26,seed=4,L=c.L);hooks+=[(xf(np.array([[x_,-.10,.12]]),B)[0],B[:3,1]) for x_ in(-d*.46,0,d*.46)]
    if extra: extra(c,info)
    hs=int(w*10)*3+int(d*10)+int(pitch)*7
    if hip<.5 and feet and not stepped and hs%2==0:
        fx,fy=feet[0][0],feet[0][1];e=1 if fy>0 else -1;x_=fx+(.62 if fx<0 else -.62)
        if not any(q[1]==e and abs(q[0]-x_)<.95 for q in holes) and not any(q is not feet[0] and q[1]*e>0 and abs(q[0]-x_)<.65 for q in feet): 0 if hoist else RF.ladder(cm,w,d,z,h,a,axis,over,x_,e)
    if hip<.5 and hs%3==0: RF.vane(cm,w,d,z,h,axis,(-.40 if hs%2 else .40)*ln)
    if hoist and axis=='x':   # 坂上側の破風の軒灯(荷揚げの梁と麻袋は、遠目に折れた棒と円盤に見えたので外した)
        B=trans(w/2,d/2,b+H)@rotz(90)
        # 坂上側の1階の壁(監査3回目 E2-210): 笠木つきの縦板の腰板、窓の間の間柱と筋交い、大きな輪飾り
        W1=trans(w/2+.012,d/2,b)@rotz(90);tm='street_timber';zh=fl[0][0]
        for x in np.arange(-d/2+.12,d/2-.05,.205): m.box((x,-.018,.36),(.185,.036,.80),'trim_white' if False else 'trim_blue',M=W1,bevel=.008)
        m.box((0,-.045,.79),(d-.10,.09,.07),trim,M=W1);m.box((0,-.030,zh-.16),(d-.10,.06,.15),tm,M=W1)
        for x in(-.98,.98): m.box((x,-.026,(.82+zh-.24)/2),(.13,.052,zh-1.06),tm,M=W1)
        for e in(-1,1): p0=np.array([e*.90,-.022,.90]);p1=np.array([e*.10,-.022,zh-.26]);v=p1-p0;m.box((0,0,0),(np.linalg.norm(v),.044,.11),tm,M=W1@trans(*((p0+p1)/2))@roty(-np.degrees(np.arctan2(v[2],v[0]))))
        DC.wreath2(_Dry(m),W1,.27,900,11,1.55);c.wr=getattr(c,'wr',[])+[W1@trans(0,-.075,1.52)@scale(1.55)]
        C=B@trans(.52,-.16,h*.60);m.tube(xf(np.array([(0,.16,.16),(0,0,.20),(0,-.10,.14)]),C),.012,'iron',n=5);m.lathe([(.09,.05),(.03,.11),(.01,.14)],8,'iron',M=C@trans(0,-.10,0),caps=False);m.lathe([(0,-.16),(.075,-.16),(.075,-.13)],8,'iron',M=C@trans(0,-.10,0),caps=False);[m.cyl(xf(np.array([.065*np.cos(q),-.10+.065*np.sin(q),-.14]),C),xf(np.array([.075*np.cos(q),-.10+.075*np.sin(q),.06]),C),.007,'iron',n=4) for q in np.arange(4)*np.pi/2+.4];m.lathe([(.034,-.135),(.034,-.110),(.016,-.098),(.016,-.074)],8,'brass',M=C@trans(0,-.10,0),caps=False,r=.5);c.g+=1;c.L.append(LS(xf(np.array([[0,-.10,-.04]]),C)[0],.042,spd='oil',L=380,group=c.g))
    vg=0.;gs_=[e for e in(-1,1) if not any(q[1]==e for q in holes)]
    if hip<.5 and gs_ and (int(w*10)+int(d*10)+int(pitch))%5<3: vg=float(np.clip(sp*.16,.85,1.3));RF.snowguard(cm,w,d,z,h,a,axis,over,vg,gs_)
    raw=m.build();EX=('fir','berry','sailcloth','canvas_red','canvas_green','street_kerb','snow_fine','wood_wet','cloth_red','iron','gold_paint','trim_dark','curtain')
    cap=RF.cap2(raw,snow,res,int(rng.integers(9999)),(axis,w,d,z,h,a,over),EX,cover,scars,feet,holes=holes,guard=vg,sides=gs_,steps=steps);full=MB();full.add(raw);full.add(cap)
    if dm.n:
        q=dm.build();full.add(q);cp=S.cap(q,depth=snow*(.72 if not hoist else .95),res=min(res,.075) if not hoist else .065,seed=int(w*31+d*7),min_z=b+H,exclude=EX,noise=.45,edge=.10)
        if hoist and cp.n:   # 端の家の屋根窓の屋根(星の右の広い面): 無地の板に見えないよう、棟から軒への浅い滑り筋3本と段を厚みの割合で刻む
            cp=cp.build();r_=.03;x0_,y0_=cp['V'][:,0].min()-.1,cp['V'][:,1].min()-.1;nx_,ny_=[int((cp['V'][:,i].max()-o_)/r_)+5 for i,o_ in((0,x0_),(1,y0_))];Zb,_,_=nt.raster_top(q['V'],q['F'],x0_,y0_,r_,nx_,ny_);V_=cp['V'].copy();ix=np.clip(((V_[:,0]-x0_)/r_).astype(int),0,nx_-1);iy=np.clip(((V_[:,1]-y0_)/r_).astype(int),0,ny_-1);b_=Zb[iy,ix];h_=V_[:,2]-b_;ok_=(h_>0)&(h_<.45)
            rd_=np.clip((np.min([np.abs(V_[:,0]-q_[0]) for q_ in holes],0)-.06)/.36,0,1);rd_=rd_*rd_*(3-2*rd_)   # 棟の線は刻まない(横から見て歯の形になる)
            yy_=V_[:,1]+.05*np.sin(V_[:,0]*3.1);g_=np.zeros(len(V_));rm_=np.zeros(len(V_))
            for yc,wd_ in((1.22,.20),(1.86,.27),(2.50,.18)): s_=(yy_-yc)/wd_;g_=np.maximum(g_,np.exp(-s_**4));rm_=np.maximum(rm_,np.exp(-((np.abs(s_)-1.35)/.28)**2))
            V_[:,2]=np.where(ok_,b_+h_*(1-.74*g_*rd_)*(1+.34*rm_*rd_),V_[:,2]);cp=dict(cp,V=V_.astype(cp['V'].dtype),N=smooth_normals(V_,cp['F']).astype(cp['N'].dtype))
        full.add(cp)
    if cm.n: full.add(cm)
    c.L=DC.bake(c.L,np.random.default_rng(int(w*100+d*31+pitch)))
    for p_,e_ in hooks: DC.hook(full,raw,p_,np.asarray(e_,float))
    h_=dict(mesh=full.build(),lights=c.L,special={'icicle':c.ice.build()} if c.ice.n else {});mesh=h_['mesh']
    # 煤の着色は三角形単位で縁がぎざつき影のにじみに見えるため使わない
    if False and c.soot and 'snow_fine' in mesh['mats']:
        k=mesh['mats'].index('snow_fine');sel=np.flatnonzero(mesh['M']==k);cen=mesh['V'][mesh['F'][sel]].mean(1);n=nt.fbm(cen,3.,3,seed=3);dirt=np.zeros(len(sel),bool)
        for p in c.soot: q=cen-p;dd=np.sqrt((q[:,0]*1.0)**2+(q[:,1]*1.0)**2);dirt|=(dd+.38*n)<.42
        mesh['mats']=mesh['mats']+['street_soot'];mesh['M'][sel[dirt]]=len(mesh['mats'])-1
    h_['info']=info;return h_

"""坂道の家の文法(street 専用)。局所座標: 正面 -Y、X 右、原点=正面中央。s=dz/dx は敷地の傾き(東側の家 +.2 / 西側 -.2)。
原点の高さ = 坂上側の隅の地面 -0.05。g(x)=.05-|s|w/2+s x が正面の歩道の高さ。"""
import numpy as np
from core.mb import *
from core import out as O, snow as S, grammar as G, native as nt
from parts import *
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
    if fancy: a=np.linspace(0,np.pi,9);m.poly(xq(np.concatenate([np.stack([hw*1.08*np.cos(a),0*a-.06,hh+.12+.26*np.sin(a)],-1)]),M),tr);m.sphere((0,-.07,hh+.23),(.07,.03,.07),'gold_paint',8,5,M=M)
    if sill: m.box((0,-.075,-hh-t*.6),(w+4.5*t,.23,t*1.2),tr,M=M,bevel=.01)
    for a,b in(((-hw,-hh),(-hw,hh)),((hw,hh),(hw,-hh)),((-hw,hh),(hw,hh)),((hw,-hh),(-hw,-hh))): m.quad(*[xf(np.array(p),M) for p in((a[0],0,a[1]),(b[0],0,b[1]),(b[0],.13,b[1]),(a[0],.13,a[1]))],tr)
    for i in range(1,mull[0]): m.box((-hw+w*i/mull[0],ym,0),(.030 if i*2!=mull[0] else .05,.035,h),tr,M=M)
    for j in range(1,mull[1]): m.box((0,ym,-hh+h*j/mull[1]),(w,.032,.028),tr,M=M)
def drape(c,M,w,h,mat,open_=.3,y=.12):
    k=13;m=c.m
    for sx in(-1,1):
        x=np.linspace(0,1,k);top=np.stack([sx*(w/2-w*open_*(1-x)),y+.018*np.cos(np.arange(k)*np.pi),np.full(k,h/2)],-1);mid=top.copy();mid[:,0]=sx*(w/2-w*open_*(1-x)*.55);mid[:,2]=-h*.12;low=top.copy();low[:,0]=sx*(w/2-w*open_*(1-x)*.85);low[:,2]=-h/2;V=xf(np.stack([top,mid,low],1).reshape(-1,3),M).reshape(k,3,3);m.grid(V,mat,smooth=True);m.grid(V[::-1]+(M[:3,1]*.004),mat,smooth=True)
def deepwin(c,M,w,h,st,lit=.8,L=1.,mull=(2,3),shutter=None,fancy=False):
    """奥行きのある灯った部屋の窓(近景用)"""
    m,rng=c.m,c.rng;frame(c,M,w,h,st['trim'],mull,fancy=fancy)
    if rng.random()>lit:
        z=M@trans(0,.14,0);m.poly(xq([(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],z),'pane_dark')
        if rng.random()<.6: drape(c,M,w,h,'curtain',.28,.10)
    else:
        dep=1.25;wl=G.pick(rng,['street_wallpaper','street_wallred','street_wallgreen','street_wallblue','street_wallpaper']);z0,z1=room(c,M,w,h,dep,wl);A=M
        m.box((rng.uniform(-.2,.2),dep-.02,.10),(.34,.03,.42),'gold_paint',M=A);m.box((0,dep-.02,-.35*h),(w+.4,.03,.05),'wood_dark',M=A)
        k=rng.integers(4)
        if k==0: m.box((w*.2,dep-.25,z0+.55),(.7,.4,1.1),'wood_dark',M=A);[m.box((w*.2-.25+.09*i,dep-.42,z0+1.2),(.05,.12,.2),G.pick(rng,['cloth_red','cloth_blue','door_green','cloth_cream']),M=A) for i in range(6)]
        elif k==1: m.lathe([(.16,0),(.02,.03),(.02,.5),(.03,.52)],10,'wood_dark',M=A@trans(-w*.15,.75,z0));m.sphere((-w*.15,.75,z0+.75),(.22,.22,.26),'fir',10,7,M=A)
        elif k==2: m.box((0,.7,z0+.72),(1.1,.6,.05),'wood_mid',M=A);[m.cyl(xf(np.array([x,.7,z0+.745]),A),xf(np.array([x,.7,z0+.745+q]),A),.018,'street_wax',n=7) for x,q in((-.2,.2),(0,.26),(.2,.18))]
        c.g+=1;zl=h*.24;x=rng.uniform(-.12,.12)*w;m.lathe([(.05,.13),(.17,-.02),(.165,-.025),(.045,.12)],14,G.pick(rng,['cloth_cream','cloth_red','door_green']),M=A@trans(x,.72,zl),caps=False);m.cyl(xf(np.array([x,.72,zl+.12]),A),xf(np.array([x,.72,z1]),A),.006,'iron',n=4)
        c.L.append(LS(xf(np.array([[x,.72,zl-.01]]),A)[0],.062,spd=G.pick(rng,['window','oil','tungsten','window_dim']),L=430*L*rng.uniform(.75,1.25),group=c.g));drape(c,M,w,h,G.pick(rng,['curtain','curtain','curtain_red','cloth_cream']),rng.uniform(.2,.36))
        if rng.random()<.6: garl_sill(c,M,w,h)
    if shutter:
        sw=w*.48;t=.055
        for sx in(-1,1):
            A=M@trans(sx*(w/2+t*1.5+sw/2),-.035,0)@rotz(sx*rng.uniform(-5,3));m.box((0,0,0),(sw,.035,h+t),shutter,M=A,bevel=.004)
            for z in(-.3,.3):
                m.box((0,-.02,z*h),(sw*.78,.016,h*.34),shutter,M=A,bevel=.006)
                for j in range(5): m.box((0,-.030,z*h+(j-2)*h*.06),(sw*.66,.012,.018),shutter,M=A)
def garl_sill(c,M,w,h):
    m=c.m;rng=c.rng;k=rng.integers(3)
    if k==0: [m.cyl(xf(np.array([x,.03,-h/2]),M),xf(np.array([x,.03,-h/2+q]),M),.012,'street_wax',n=6) for x,q in zip(np.linspace(-w*.3,w*.3,5),(.10,.14,.18,.14,.10))]
    elif k==1: m.lathe([(.05,0),(.07,.10)],9,'rooftile',M=M@trans(w*.2,.02,-h/2));m.sphere((w*.2,.02,-h/2+.19),(.10,.06,.11),'leaf_red',9,6,M=M)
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
            A=T_(x,.42,-h/2-.02);m.lathe([(.12,0),(.02,.04),(.018,.30)],10,'wood_dark',M=A);p=[(.30,.22),(.26,.30),(.16,.52),(.095,.66),(.12,.80),(.135,.90),(.10,.98),(.045,1.01),(.04,1.07),(0,1.09)] if dr else [(.02,.30),(.13,.42),(.10,.62),(.13,.82),(.13,.92),(.10,.98),(.045,1.01),(.04,1.07),(0,1.09)];a=np.linspace(0,2*np.pi,41);p=np.array(p);fl=np.clip((.66-p[:,1])/.44,0,1)*.10*dr;V=np.stack([np.cos(a)[:,None]*p[:,0]*(1+fl*np.cos(9*a)[:,None]),np.sin(a)[:,None]*p[:,0]*(1+fl*np.cos(9*a)[:,None])*.8,np.broadcast_to(p[:,1],(41,len(p)))],-1);m.grid(xf(V.reshape(-1,3)*[1,1,min(1,h/1.25)],A).reshape(V.shape),cl,wrapu=True);m.lathe([(.098,.66),(.102,.68),(.098,.70)],16,'gold_paint',M=A@scale(1,.8,min(1,h/1.25)),caps=False)
        for j in range(3): shelf(m,M,w*.95,dep-.16,-h/2+.25+.38*j,.22,'wood_dark');[m.cyl(xf(np.array([x,dep-.28,-h/2+.32+.38*j]),M),xf(np.array([x,dep-.05,-h/2+.32+.38*j]),M),.05,G.pick(rng,['cloth_red','cloth_blue','cloth_cream','street_purple','door_green','street_teal','stucco_ochre']),n=10) for x in np.arange(-w*.45,w*.46,.115)]
    elif kind=='books':
        for j in range(3):
            z=-h/2+.02+.42*j;y=(.35,dep-.18,dep-.18)[j];shelf(m,M,w*.98,y,z-.015,.24,'wood_dark');x=-w*.46
            while x<w*.45:
                t=rng.uniform(.022,.05);hh=rng.uniform(.19,.29);m.box((x+t/2,y-.02,z+hh/2),(t*.94,.17,hh),G.pick(rng,['cloth_red','cloth_blue','door_green','wood_mid','street_purple','stucco_ochre','street_teal','trim_dark']),M=M@trans(0,0,0),bevel=.004);x+=t+(.09 if rng.random()<.06 else .001)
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
def shopfront(c,M,w,h,st,kind,mat,L=1.,nmull=3,aw=None):
    """M=窓の中心。大窓の奥に照明つき陳列部屋"""
    m=c.m;tr=st['trim'];dep=1.35;frame(c,M,w,h,mat,(nmull,1),t=.09);m.box((0,.055,h*.24),(w,.032,.03),mat,M=M);[m.box((-w/2+w*(i+.5)/nmull,.055,h*.37),(.022,.03,h*.26),mat,M=M) for i in range(nmull)]
    z0,z1=room(c,M,w,h,dep,{'bakery':'street_wallpaper','lamps':'street_wallblue','tailor':'street_wallblue','books':'street_wallgreen','toys':'street_wallpaper'}.get(kind,'wood_mid'),lo=.05,mg=.09);stock(c,M,w,h,dep,kind,z0,z1);c.g+=1
    n=max(1,int(round(w/1.1)));k=.55 if kind=='lamps' else 1.
    for i in range(n): x=-w/2+w*(i+.5)/n;q=xq([(x-.20,.22,z1-.03),(x+.20,.22,z1-.03),(x+.20,.42,z1-.03),(x-.20,.42,z1-.03)][::-1],M);c.L.append(LQ(*q,spd='tungsten',L=250*L*k,group=c.g));m.box((x,.32,z1-.012),(.46,.26,.03),'brass',M=M)
    # 上の幕板と持送り
    m.box((0,-.07,h/2+.30),(w+.42,.16,.34),mat,M=M,bevel=.012);m.box((0,-.13,h/2+.50),(w+.60,.34,.07),mat,M=M,bevel=.012);m.box((0,-.155,h/2+.30),(w*.8,.012,.20),'trim_dark',M=M)
    rng=c.rng;x=-w*.30
    while x<w*.30: hh=.11;q=rng.integers(4);A=M@trans(x,-.168,h/2+.30);(m.box((0,0,0),(.02,.012,hh),'gold_paint',M=A),m.box((.03,0,(hh/2-.01)*(1 if q<2 else -1)),(.055,.012,.018),'gold_paint',M=A),m.box((.03,0,0) if q%2 else (.055,0,0),(.05,.012,.018) if q%2 else (.018,.012,hh),'gold_paint',M=A));x+=.115
    for s in(-1,1): m.box((s*(w/2+.15),-.05,-.0),(.16,.12,h+.24),mat,M=M,bevel=.012);m.box((s*(w/2+.15),-.115,-.05),(.09,.02,h*.8),mat,M=M,bevel=.005)
    if aw: awn(c,M@trans(0,-.14,h/2+.44),w+.5,aw,int(rng.integers(99)))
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
def awn(c,M,w,mat,seed): G.awning(c,M,w,.72,mat);awning_snow(c.m,M@trans(0,0,.012),w,.72,seed)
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
    """張出し窓: 3面の窓と裾・屋根。M=壁左下原点系ではなく窓中心"""
    m=c.m;d=.62;a=.42;tr=st['trim'];P=[(-w/2,0),(-w/2+a,-d),(w/2-a,-d),(w/2,0)]
    for i in range(3):
        p,q=np.array(P[i]),np.array(P[i+1]);l=np.linalg.norm(q-p);t=(q-p)/l;A=M@frame4((p+q)/2,t);ww=l*.70;hh=h*.60;m.poly(xq([(-l/2,0,-h/2),(l/2,0,-h/2),(l/2,0,h/2),(-l/2,0,h/2)],A),wall,holes=[xq([(-ww/2,0,-hh/2+.05),(ww/2,0,-hh/2+.05),(ww/2,0,hh/2+.05),(-ww/2,0,hh/2+.05)],A)],r=st['r']);G.window(c,A@trans(0,0,.05),ww,hh,st,lit=1.,L=4.6,spd='window_dim',mull=(2 if i!=1 else 3,3),depth=.10,item=False)
        for e in(-1,1): m.box((e*(l/2-.02),-.01,0),(.09,.07,h),tr,M=A)
    for z_,k in((-h/2,1.),(h/2,1.12)):
        Q=np.array(P)*[1,1];Q=np.concatenate([Q*k,[[w/2*k,.05],[-w/2*k,.05]]]);m.extrude(Q,.11,tr,M=M@trans(0,0,z_-.05))
    Q=np.array(P);
    for i in range(3): p,q=Q[i],Q[i+1];m.poly(xq([(p[0]*1.12,p[1]*1.12,h/2+.06),(q[0]*1.12,q[1]*1.12,h/2+.06),(q[0]*.15,0,h/2+.62),(p[0]*.15,0,h/2+.62)],M),st['roof']);m.poly(xq([(p[0]*.25,0,-h/2-.62),(q[0]*.25,0,-h/2-.62),(q[0],q[1],-h/2-.05),(p[0],p[1],-h/2-.05)],M),tr)
    m.sphere((0,-.03,-h/2-.64),.09,tr,9,6,M=M)
def frame4(p,t): X=np.array([t[0],t[1],0.]);Y=np.array([-t[1],t[0],0.]);M=np.eye(4);M[:3,0]=X;M[:3,1]=Y;M[:3,3]=(p[0],p[1],0);return M
def facade(c,M,W,floors,st,ops,near=False,lit=.62,shutters=None,zbase=0.,slope=0.,g0=0.,shop=None,shopmat='door_green',aw=None,timber=False,Lw=1.,doorH=2.12):
    """ops: 階ごとの柱間記号列。'd'戸口 's'店窓 'w'窓 'W'大窓 'o'張出し '.'壁 'v'地下明かり取り。g0+slope*x が正面の地面(M局所)"""
    rng=c.rng;m=c.m;z=zbase;out={}
    for f,((fh,wall),row) in enumerate(zip(floors,ops)):
        k=len(row);bw=W/k;H=[];O_=[]
        for i,ch in enumerate(row):
            x=(i+.5)*bw
            if ch=='.': continue
            if ch=='d': w,h=min(1.02,bw*.72),min(doorH,fh*.80);H.append([(x-w/2,z),(x+w/2,z),(x+w/2,z+h),(x-w/2,z+h)]);O_.append(('d',x,z,w,h));continue
            if ch=='o': continue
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
                G.door(c,A,o[3],o[4],st,lit=.95);HH=max(.12,z-(g0+slope*o[1]));y=steps(m,0,o[3]+.55,HH,A);out['door']=(o[1],HH,y)
                if rng.random()<.75: G.lamp(c,A@trans((o[3]/2+.30)*(1 if o[1]<W/2 else -1),0,o[4]*.92),L=300)
                if HH>.5:
                    for s in(-1,1):
                        xx=s*(o[3]/2+.24);m.tube(xq([(xx,-.10,.86),(xx,-.55,.86),(xx,-y+.06,.86-HH*.8)],A),.016,'iron',n=6);m.cyl(xf(np.array([xx,-.55,0]),A),xf(np.array([xx,-.55,.86]),A),.013,'iron',n=5);m.cyl(xf(np.array([xx,-y+.08,-HH]),A),xf(np.array([xx,-y+.06,.86-HH*.8]),A),.013,'iron',n=5);[m.cyl(xf(np.array([xx,-.55+(-y+.6)*t,-HH*t*.9]),A),xf(np.array([xx,-.55+(-y+.6)*t,.86-HH*.8*t]),A),.008,'iron',n=4) for t in(.33,.66)]
            elif o[0]=='s': (shopfront(c,A,o[3],o[4],st,shop or 'food',shopmat,L=Lw,nmull=max(2,int(round(o[3]/.62))),aw=aw) if near else (shopwin(c,A,o[3],o[4],st),awn(c,A@trans(0,0,o[4]/2+.22),o[3]+.5,G.pick(rng,['canvas_red','canvas_green']),int(rng.integers(99))) if rng.random()<.6 else 0))
            elif near: deepwin(c,A,o[3],o[4],st,lit=lit,L=Lw,mull=st.get('mull',(2,3)),shutter=shutters if bw>o[3]*2.1 else None,fancy=st.get('fancy',False) and f>0)
            else: G.window(c,A,o[3],o[4],st,lit=lit,L=rng.uniform(7,17)*Lw,shutter=shutters if bw>o[3]*2.15 else None,mull=st.get('mull',(2,3)))
        if timber and f>0:   # 木骨: 柱・胴差・筋違い
            tm='street_timber';D=.045
            for i in range(k+1): m.box((np.clip(i*bw,.08,W-.08),-D/2,z+fh/2),(.15,D,fh),tm,M=M)
            for zz in(z+.07,z+fh-.07): m.box((W/2,-D/2-.002,zz),(W,D,.15),tm,M=M)
            for i,ch in enumerate(row):
                if ch in'wW.':
                    x0,x1=i*bw+.08,(i+1)*bw-.08;ww=[o for o in O_ if abs(o[1]-(i+.5)*bw)<.01];lo=(ww[0][2]-ww[0][4]/2-.09) if ww else z+fh-.15;s=1 if (i+f)%2 else -1
                    if ww: m.box(((x0+x1)/2,-D/2-.001,lo),(x1-x0,D,.12),tm,M=M)
                    a,b=((x0,z+.12),(x1,lo-.03));a,b=(a,b) if s>0 else ((x1,a[1]),(x0,b[1]));a=np.array(a);b=np.array(b);d=b-a;l=np.linalg.norm(d);m.box((0,0,0),(l,D*.9,.12),tm,M=M@trans(*(np.array([(a+b)[0]/2,-D/2+.002,(a+b)[1]/2])))@roty(-np.degrees(np.arctan2(d[1],d[0]))))
                    if ww:
                        for e in(-1,1): xx=ww[0][1]+e*(ww[0][3]/2+.13);m.box((xx,-D/2-.001,(z+fh)/1*0+ (lo+z+fh)/2),(.11,D,z+fh-lo),tm,M=M)
        for i,ch in enumerate(row):
            if ch=='o': oriel(c,M@trans((i+.5)*bw,0,z+fh/2),min(bw*.95,2.5),fh*.96,z,st,st.get('orielwall',wall))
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
    hq=[(-.34,.28),(.34,.28),(.34,1.14),(-.34,1.14)];m.poly(xf(np.array([(-dw/2,0,-.3),(dw/2,0,-.3),(dw/2,0,dh),(0,0,dh+.62),(-dw/2,0,dh)]),A),wall,holes=[xf(np.array([(p,0,q) for p,q in hq]),A)],r=st['r']);B=A@trans(0,0,.71)
    (deepwin(c,B,.68,.86,st,lit=lit,mull=(2,2)) if near else G.window(c,B,.68,.86,st,lit=lit,L=c.rng.uniform(7,16),mull=(2,2),item=False))
    for s in(-1,1): m.poly(xf(np.array([(s*dw/2,0,-.3),(s*dw/2,L,dh),(s*dw/2,0,dh)][::s]),A),wall,r=st['r']);L2=(dh+.62)/np.tan(a)+.15;G.slab(m,xf(np.array([(s*(dw/2+.18),-.22,dh-.17),(s*(dw/2+.18),L,dh-.17),(0,L2,dh+.62),(0,-.22,dh+.62)][::s]),A),.10,mt,tr);m.box((s*(dw/2+.0),-.02,dh*.5-.1),(.10,.08,dh+.2),tr,M=A)
def rowhouse(rng,w=6.5,d=8.,fl=((3.0,'ashlar'),(2.7,'brick')),ops=('dss','www'),side=.2,roof='slate',trim='trim_white',pitch=48,axis='y',base='stone',stepped=False,hip=0.,near=False,lit=.62,shutters=None,dormers=0,chim=1,snow=.24,res=.085,shop=None,shopmat='door_green',aw=None,timber=False,sign=None,Lw=1.,over=.36,extra=None,fancy=False,door=None,sides=(1,1),mull=(2,3),orielwall=None,chm='brick',win_w=1.02,garl=False,ice=.45,ice_step=.14,sidelit=.12,upside=None,gstar=False,cover=1.):
    c=G.Ctx(rng);c.soot=[];m=c.m;st=dict(wall=fl[-1][1],roof=roof,trim=trim,r=float(rng.random()),icicles=True,ice_len=ice,ice_step=ice_step,mull=mull,fancy=fancy,win_w=win_w);st.update(dict(door=door) if door else {});st.update(dict(orielwall=orielwall) if orielwall else {})
    b=.35;H=sum(f[0] for f in fl);a=np.radians(pitch);s=side;g=lambda x:.05-abs(s)*w/2+s*x
    m.box((0,d/2,-1.85),(w+.14,d+.14,4.4),base,skip='-z')
    A=[trans(-w/2,0,b),trans(w/2,0,b)@rotz(90),trans(w/2,d,b)@rotz(180),trans(-w/2,d,b)@rotz(-90)]
    inf=facade(c,A[0],w,fl,st,ops,near,lit,shutters,0.,s,g(-w/2)-b,shop,shopmat,aw,timber,Lw)
    kd=max(1,int(round(d/2.7)));ro=[''.join(rng.choice(list('w.'),kd,p=[.62,.38])) for _ in fl]
    for i in(1,3):
        if i==1 and upside: facade(c,A[i],d,fl,st,upside,True,.95,shutters,timber=timber,Lw=Lw)
        elif sides[0 if i==1 else 1]: facade(c,A[i],d,fl,st,ro if not near else ['.'+q[1:] if i==1 else q[:-1]+'.' for q in ro],False,sidelit,None,timber=timber,Lw=Lw)
        else: m.poly(xq([(0,0,0),(d,0,0),(d,0,H),(0,0,H)],A[i]),fl[-1][1])
    facade(c,A[2],w,fl,st,[''.join(rng.choice(list('w.'),len(ops[0]),p=[.7,.3])) for _ in fl],False,lit*.5,None,Lw=Lw)
    if not timber or True:
        for x,y in((-w/2,0),(w/2,0),(w/2,d),(-w/2,d)): m.box((x,y,b+H/2),(.20,.20,H),'street_timber' if timber else trim)
    m.box((0,d/2,b+H-.06),(w+.18,d+.18,.16),trim)
    # 地下室の明かり取り(坂下側に基礎が出る)
    xl=-np.sign(s)*w*.32
    if -g(xl)>.55: B=trans(xl,-.072,(g(xl)+b)/2-.02);m.box((0,-.02,0),(.72,.05,.42),'granite',M=B);c.g+=1;m.poly(xq([(-.29,-.05,-.14),(.29,-.05,-.14),(.29,-.05,.14),(-.29,-.05,.14)],B),'pane_dark');c.L.append(LQ(*xq([(-.28,-.055,-.13),(.28,-.055,-.13),(.28,-.055,.13),(-.28,-.055,.13)],B),spd='window_dim',L=7,p=.75,group=c.g));[m.cyl(xf(np.array([x,-.07,-.15]),B),xf(np.array([x,-.07,.15]),B),.009,'iron',n=5) for x in(-.18,-.06,.06,.18)]
    G.roof_gable(c,w,d,b+H,pitch,st,axis=axis,over=over,chim=0,dormers=0,stepped=stepped,hip=hip);z,h,_=c.eave;R=trans(0,d/2,0) if axis=='x' else trans(0,d/2,0)@rotz(90);sp,ln=(d,w) if axis=='x' else (w,d)
    for k in range(dormers): dormer(c,R,(k+.5)/dormers*ln*.86-ln*.43,-1,sp,z,h,a,st,near and axis=='x',fl[-1][1])
    if dormers and axis=='y':
        for k in range(dormers): dormer(c,R,(k+.5)/dormers*ln*.86-ln*.43,1,sp,z,h,a,st,False,fl[-1][1])
    for k in range(chim): chimney(c,w,d,z,h,a,axis,(-.30,.28,.05)[k]+rng.uniform(-.05,.05),rng.choice([-1,1])*rng.uniform(.12,.4),rng.uniform(.30,.70),k,chm,near)
    info=dict(w=w,d=d,H=b+H,b=b,g0=.05-abs(s)*w/2,s=s,fl=fl,st=st,door=inf.get('door'),ridge=z+h,ops=ops)
    if sign:   # 看板は坂上側の柱間境、1階の上
        xs=w/2*np.sign(s)*.02 if sign[1] is None else sign[1];sign_bracket(m,trans(xs,-.02,b+fl[0][0]+.42),sign[0])
    if garl:
        zg=b+fl[0][0]+.05;n=max(2,int(w/1.6))
        for i in range(n): xa,xb=-w/2+w*i/n,-w/2+w*(i+1)/n;garland(m,(xa,-.16,zg),(xb,-.16,zg),.24,seed=i,L=c.L if garl=='lit' else None);m.sphere((xa,-.18,zg),(.07,.05,.07),'cloth_red',9,6)
    if stepped and axis=='y':   # 段状破風の表に浅い窓を付ける(破風の壁は厚み .17 手前)
        for zz,ww,hh in((b+H+h*.24,.80,min(1.15,h*.30)),(b+H+h*.62,.50,min(.75,h*.22))):
            if ww<w*(1-(zz-b-H)/h)-.5: flatwin(c,trans(0,-.175,zz),ww,hh,st,lit=lit,L=8*Lw)
        for e in(-1,1):
            if w>6.: flatwin(c,trans(e*w*.24,-.175,b+H+h*.20),.55,min(.85,h*.24),st,lit=lit*.8,L=8*Lw)
    if gstar and axis=='x':   # 坂上側の破風: 木組みの飾りと明るい星窓・綱飾り
        B=trans(w/2+.012,d/2,b+H)@rotz(90);tm=trim;hh=h
        m.box((0,-.03,.10),(d,.05,.14),tm,M=B);m.box((0,-.03,hh*.30),(d*.66,.05,.12),tm,M=B)
        for e in(-1,1): m.box((e*d*.17,-.03,hh*.17),(.11,.05,hh*.30),tm,M=B)
        A_=np.linspace(0,2*np.pi,11)[:-1]+np.pi/2;q=np.where(np.arange(10)%2==0,.30,.125);st5=MB(3);st5.extrude(np.stack([q*np.cos(A_),q*np.sin(A_)],-1),.07,'x',M=B@trans(0,-.03,hh*.80-.05)@rotx(90));c.g+=1;c.L.append(LM(st5,spd='gas',L=26,group=c.g));garland(m,xf(np.array([[-d*.46,-.10,.12]]),B)[0],xf(np.array([[0,-.10,.12]]),B)[0],.26,seed=3,L=c.L);garland(m,xf(np.array([[0,-.10,.12]]),B)[0],xf(np.array([[d*.46,-.10,.12]]),B)[0],.26,seed=4,L=c.L)
    if extra: extra(c,info)
    raw=m.build();cap=S.cap(raw,depth=snow,res=res,seed=int(rng.integers(9999)),min_z=-1.,cover=cover,exclude=('fir','berry','sailcloth','canvas_red','canvas_green','street_kerb','snow_fine','wood_wet'));full=MB();full.add(raw);full.add(cap);h_=dict(mesh=full.build(),lights=c.L,special={'icicle':c.ice.build()} if c.ice.n else {});mesh=h_['mesh']
    # 煤: 煙突の周りの雪を汚す
    if c.soot and 'snow_fine' in mesh['mats']:
        k=mesh['mats'].index('snow_fine');sel=np.flatnonzero(mesh['M']==k);cen=mesh['V'][mesh['F'][sel]].mean(1);n=nt.fbm(cen,3.,3,seed=3);dirt=np.zeros(len(sel),bool)
        for p in c.soot: q=cen-p;dd=np.sqrt((q[:,0]*1.0)**2+(q[:,1]*1.0)**2);dirt|=(dd+.38*n)<.50
        mesh['mats']=mesh['mats']+['street_soot'];mesh['M'][sel[dirt]]=len(mesh['mats'])-1
    h_['info']=info;return h_

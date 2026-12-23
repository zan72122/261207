"""庭・道・広場の小物の複製元。すべて足元原点。戻り: 名前→dict(mesh, lights, box=(x0,x1,y0,y1))"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import numpy as np, pickle, hashlib, time
from core.mb import *
from core import out as O, grammar as G, snow as S, trees as TR, native as nt
from core.grammar import slab, pick
import houses as HS
LO=O.Out
ci=lambda r,n:[(r*np.cos(a),r*np.sin(a)) for a in np.linspace(0,2*np.pi,n+1)[:-1]]
def fin(m,L=(),depth=.18,res=.07,**k):
    b=m.build();c=S.cap(b,depth=depth,res=res,seed=len(b['F'])%997,min_z=k.pop('min_z',.05),exclude=k.pop('exclude',()),**k);f=MB();f.add(b);f.add(c);b=f.build();V=b['V'];return dict(mesh=b,lights=list(L),box=(V[:,0].min(),V[:,0].max(),V[:,1].min(),V[:,1].max()))
def lantern(m,L,M,s=1.,lum=420.,spd='gas'):
    """六角の火屋。M 原点=底"""
    m.lathe(np.array([(.05,-.05),(.075,0),(.075,.03)])*s,6,'iron',M=M);m.lathe(np.array([(.15,.36),(.08,.46),(.02,.55)])*s,6,'iron',M=M);[m.cyl(xf(np.array([.07*np.cos(a),.07*np.sin(a),.02])*s,M),xf(np.array([.125*np.cos(a),.125*np.sin(a),.37])*s,M),.008*s,'iron',n=4) for a in np.arange(6)*np.pi/3]
    g=MB();g.lathe(np.array([(.055,.04),(.10,.34)])*s,6,'x',M=M,caps=False,smooth=False);L.append(LO.light_mesh(g,spd=spd,L=lum,p=1.))
def lamp_post(h=3.1,arms=1,seed=0):
    m=MB(seed);L=[];m.lathe([(.16,-.6),(.16,.12),(.11,.2),(.09,.55),(.05,.62),(.042,h-.25),(.06,h-.2),(.045,h-.1)],8,'iron')
    if arms==1: lantern(m,L,trans(0,0,h))
    else:
        for s in(-1,1): m.tube([(0,0,h-.45),(s*.25,0,h-.25),(s*.48,0,h-.18),(s*.48,0,h-.05)],.018,'iron',n=5);lantern(m,L,trans(s*.48,0,h),.9)
        m.sphere((0,0,h-.02),.05,'gold_paint',6,4)
    if seed%2: t=np.linspace(0,2*np.pi,13)[:-1];m.tube(np.stack([.17*np.cos(t),np.full(12,-.08),h-.9+.17*np.sin(t)],-1),.045,'fir',n=5,closed=True);m.box((0,-.12,h-1.1),(.10,.03,.12),'berry')
    return fin(m,L,.10,.05)
def picket(L=3.,mat='trim_white',seed=0):
    m=MB(seed);r=np.random.default_rng(seed)
    for x in(-L/2,0,L/2-.05): m.box((x,.05,.2),(.09,.09,1.7),mat)
    for z in(.35,.8): m.box((0,.02,z),(L,.03,.07),mat)
    n=int(L/.15)
    for i in range(n): x=-L/2+(i+.5)*L/n;h=1.05+r.normal(0,.012);m.poly([(x-.04,-.015,-.1),(x+.04,-.015,-.1),(x+.04,-.015,h-.05),(x,-.015,h),(x-.04,-.015,h-.05)],mat);m.poly([(x+.04,.0,-.1),(x-.04,.0,-.1),(x-.04,.0,h-.05),(x,.0,h),(x+.04,.0,h-.05)],mat);m.box((x,-.007,h-.06),(.08,.02,.03),mat)
    return fin(m,(),.10,.05)
def rail(L=3.4,seed=0):
    m=MB(seed);r=np.random.default_rng(seed)
    for x in(-L/2,0,L/2): m.cyl((x,0,-.6),(x+r.normal(0,.03),r.normal(0,.03),1.15),.055,'wood_dark',n=6)
    for z in(.4,.75,1.05): m.cyl((-L/2-.15,.05,z+r.normal(0,.04)),(L/2+.15,.05,z+r.normal(0,.04)),.045,'vplank_grey',n=6)
    return fin(m,(),.10,.05)
def hedge(L=3.,h=1.1,w=.7,seed=0):
    m=MB(seed);n=14;t=np.linspace(0,np.pi,9);xs=np.linspace(-L/2,L/2,n);P=np.array([[(x,-w/2*np.cos(a)*(1 if np.sin(a)<.9 else 1),h*np.sin(a)**.45-.25) for a in t] for x in xs]);P[...,1:]+=.07*np.stack([nt.fbm(P[...,:2].reshape(-1,2)*1.,3.,3,seed=seed),nt.fbm(P[...,[0,2]].reshape(-1,2),3.,3,seed=seed+3)],-1).reshape(n,9,2);m.grid(P,'town_hedge');m.poly(P[0][::-1],'town_hedge');m.poly(P[-1],'town_hedge');return fin(m,(),.22,.09)
def lowwall(L=3.,h=.85,seed=0):
    m=MB(seed);m.box((0,0,h/2-.9),(L,.42,h+1.8),'rubble');m.box((0,0,h+.04),(L+.04,.50,.09),'stone',bevel=.02);return fin(m,(),.18,.07)
def shed(seed=0,w=2.6,d=2.2,mat='vplank_red',lit=False):
    m=MB(seed);L=[];h0,h1=2.0,2.5;P=lambda q:q
    m.box((0,d/2,-.5),(w+.1,d+.1,1.2),'rubble');m.poly([(-w/2,0,0),(w/2,0,0),(w/2,0,h1),(-w/2,0,h1)],mat);m.poly([(w/2,d,0),(-w/2,d,0),(-w/2,d,h0),(w/2,d,h0)],mat);m.poly([(w/2,0,0),(w/2,d,0),(w/2,d,h0),(w/2,0,h1)],mat);m.poly([(-w/2,d,0),(-w/2,0,0),(-w/2,0,h1),(-w/2,d,h0)],mat);slab(m,np.array([(-w/2-.2,-.3,h1+.12),(w/2+.2,-.3,h1+.12),(w/2+.2,d+.25,h0+.03),(-w/2-.2,d+.25,h0+.03)],float),.1,'shingle','wood_dark')
    m.box((-.4,-.03,.95),(.85,.06,1.8),'wood_dark');[m.box((-.4,-.07,z),(.8,.03,.09),'iron') for z in(.45,1.45)];m.box((.75,-.02,1.45),(.55,.06,.55),'trim_white');q=[(.52,-.06,1.22),(.98,-.06,1.22),(.98,-.06,1.68),(.52,-.06,1.68)];m.poly(q,'pane_dark')
    if lit: L.append(LO.light_quad(*[(a,-.065,c) for a,b,c in q],spd='oil',L=14.,p=.8))
    m.box((.75,-.08,1.45),(.03,.03,.5),'trim_white');[m.cyl((w/2+.10+.05*k,.4+.3*k,-.1),(w/2+.05,.4+.3*k,1.7),.018,'wood_light',n=5) for k in range(3)];return fin(m,L,.24,.08)
def well(seed=0):
    m=MB(seed);m.lathe([(.80,-.8),(.80,.75),(.62,.75),(.62,.1)],16,'rubble');m.lathe([(.86,.75),(.86,.85),(.58,.85),(.58,.75)],16,'stone',caps=False);[m.box((s*.72,0,1.35),(.11,.11,1.6),'wood_dark') for s in(-1,1)];m.cyl((-.85,0,1.75),(.95,0,1.75),.07,'wood_mid',n=7);m.cyl((0,0,1.7),(0,0,1.15),.012,'rope',n=4);m.lathe([(.12,0),(.15,.24)],8,'wood_mid',M=trans(0,0,.92));m.tube([(.95,0,1.75),(1.0,0,1.5),(1.12,0,1.5)],.02,'iron',n=4)
    for s in(-1,1): q=[(-1.05,s*.75,1.95),(1.05,s*.75,1.95),(1.05,0,2.5),(-1.05,0,2.5)];slab(m,np.array(q if s<0 else q[::-1],float),.07,'shingle','wood_dark')
    return fin(m)
def wood(seed=0,L=3.):
    m=MB(seed);r=np.random.default_rng(seed);HS.woodstack(m,trans(0,.3,.05),L,1.25,r);[m.box((s*(L/2+.08),.3,.7),(.1,.5,1.7),'wood_dark') for s in(-1,1)];slab(m,np.array([(-L/2-.3,-.1,1.42),(L/2+.3,-.1,1.42),(L/2+.3,.75,1.62),(-L/2-.3,.75,1.62)],float),.06,'shingle','wood_dark')
    m.cyl((L/2+.7,-.2,0),(L/2+.7,-.2,.42),.2,'bark',n=9);m.cyl((L/2+.7,-.2,.42),(L/2+.7,-.2,.43),.19,'wood_light',n=9);m.cyl((L/2+.72,-.2,.42),(L/2+.95,-.25,.95),.02,'wood_mid',n=5);m.box((L/2+.69,-.2,.5),(.2,.04,.13),'steel');return fin(m)
def laundry(seed=0,L=5.):
    m=MB(seed);r=np.random.default_rng(seed)
    for s in(-1,1): m.cyl((s*L/2,0,-.5),(s*L/2,0,2.1),.05,'wood_dark',n=6);m.box((s*L/2,0,2.0),(.08,1.1,.08),'wood_dark')
    for y in(-.4,.4):
        c=catenary((-L/2,y,2.02),(L/2,y,2.02),.12,16);m.tube(c,.008,'rope',n=3);x=-L/2+.4
        while x<L/2-.7:
            w=r.uniform(.35,.9);h=r.uniform(.5,1.05);u=np.linspace(0,1,6);z=2.0-.12*(1-(2*(x+w*u)/L)**2);v=np.linspace(0,1,5);V=np.array([[(x+w*a,y+.05*np.sin(a*9+x*3)*b+.03*b,z[i]-h*b) for b in v] for i,a in enumerate(u)]);mt=pick(r,['cloth_cream','cloth_red','cloth_blue','sailcloth','cloth_cream','canvas_green']);m.grid(V[::-1],mt);m.grid(V+[0,.012,0],mt);x+=w+r.uniform(.08,.5)
    return fin(m,(),.04,.05)
def boat(seed=0,L=4.2,up=False):
    m=MB(seed);n=17;k=9;t=np.linspace(-1,1,n);V=[]
    for a in t:
        b=.75*(1-abs(a)**2.6)**.6;h=.62+.25*a*a;q=np.linspace(-1,1,k);V.append([(b*np.sign(s)*abs(s)**.7,a*L/2,h-h*(1-abs(s)**2.4)*(1-abs(a)**6)) for s in q])
    V=np.array(V);M=trans(0,0,.80)@roty(180)@trans(0,0,-.0) if not up else trans(0,0,.18);mt=['hull_red','hull_blue','hull_green','hull_white'][seed%4];m.grid(V[:,::-1],mt,M=M);m.grid(V*[.95,.98,1]+[0,0,.03],'wood_mid',M=M);g=V[:,[0,-1]];[m.tube(xf(g[:,j],M),.03,'trim_white',n=5) for j in(0,1)]
    if up: [m.box((0,y,.45),(1.25,.24,.04),'wood_mid',M=M) for y in(-1.,.1,1.1)]
    else: [m.box((0,y,.0),(1.5,.14,.35),'wood_dark') for y in(-1.2,1.2)]
    return fin(m,(),.26,.07)
def snowman(seed=0):
    m=MB(seed);r=np.random.default_rng(seed)
    for z,q in((.40,.48),(1.02,.35),(1.48,.24)): m.sphere((0,0,z),(q,q,q*.94),'snow_fine',18,12)
    m.lathe([(.0,0),(.035,0),(.005,.26)],7,'canvas_red' if 0 else 'town_canvas_gold',M=trans(0,-.22,1.48)@rotx(95));[m.sphere((s*.08,-.215,1.56),.022,'timber_tar',6,4) for s in(-1,1)];[m.sphere((0,-.345+.02*k,.95+.13*k),.024,'timber_tar',6,4) for k in range(3)];[m.sphere((.10*np.sin(a),-.225,1.42-.03*np.cos(a)),.013,'timber_tar',5,3) for a in(-.9,-.45,0,.45,.9)]
    m.lathe([(.27,1.66),(.27,1.69),(.17,1.69),(.16,2.0),(.0,2.0)],12,'timber_tar',M=rotx(-4));t=np.linspace(0,2*np.pi,13)[:-1];m.tube(np.stack([.23*np.cos(t),.23*np.sin(t),np.full(12,1.27)],-1),.045,'cloth_red',n=6,closed=True);m.box((.13,-.26,1.08),(.11,.04,.36),'cloth_red')
    for s in(-1,1): m.tube([(s*.3,0,1.1),(s*.6,-.05,1.32),(s*.82,-.08,1.30)],.018,'bark',n=5);m.tube([(s*.6,-.05,1.32),(s*.72,-.1,1.5)],.012,'bark',n=4)
    m.cyl((.85,-.1,-.05),(.8,-.08,1.75),.015,'wood_light',n=5);m.lathe([(.16,1.7),(.05,2.0)],8,'hay',M=trans(.8,-.08,0));return fin(m,(),.04,.05)
def sled(seed=0,load=True):
    m=MB(seed);r=np.random.default_rng(seed)
    for s in(-1,1): m.sweep([(s*.38,.95,.08),(s*.38,-.75,.08),(s*.38,-1.05,.2),(s*.38,-1.15,.45)],[(-.025,-.03),(.025,-.03),(.025,.03),(-.025,.03)],'iron',smooth=False);[m.box((s*.38,y,.22),(.05,.05,.28),'wood_mid') for y in(-.6,0,.6)]
    m.box((0,.05,.38),(.9,1.9,.05),'wood_mid')
    if load:
        k=seed%3
        if k==0: [m.box((r.uniform(-.2,.2),-.5+.55*i,.62),(.6,.45,.42),pick(r,['wood_light','cloth_red','canvas_green']),bevel=.03,M=I4()) for i in range(3)];m.box((0,.05,.98),(.4,.4,.3),'cloth_red',bevel=.03)
        elif k==1: HS.woodstack(m,trans(0,.05,.42)@rotz(90),1.6,.5,r)
        else: t=TR.conifer(r,2.2,1,snow=0.);m.add(t,trans(0,1.0,.6)@rotx(90))
    m.tube([(-.3,-1.1,.4),(0,-1.9,.55),(.3,-1.1,.4)],.012,'rope',n=4);return fin(m,(),.08,.05)
def barrels(seed=0):
    m=MB(seed);r=np.random.default_rng(seed);[HS.barrel(m,trans(x,y,-.05),r,.9+.2*r.random()) for x,y in((0,0),(.72,.1),(.3,.62))];HS.barrel(m,trans(.35,.2,.80),r,.85) if seed%2 else None;m.box((-.75,.2,.25),(.62,.5,.6),'wood_mid',bevel=.02);m.box((-.72,.22,.75),(.45,.4,.36),'wood_light',bevel=.02);return fin(m)
def bench(seed=0):
    m=MB(seed);[m.box((0,y,.45),(1.7,.10,.045),'wood_mid') for y in(0,.13,.26,.39)];[m.box((0,.46+.03*k,.62+.14*k),(1.7,.035,.10),'wood_mid') for k in range(3)];[m.tube([(s*.7,.0,-.1),(s*.7,.02,.42),(s*.7,.42,.42),(s*.7,.55,.95)],.025,'iron',n=5) for s in(-1,1)];[m.tube([(s*.7,.42,.42),(s*.7,.5,-.1)],.025,'iron',n=5) for s in(-1,1)];return fin(m,(),.14,.05)
def hay(seed=0):
    m=MB(seed);m.lathe([(1.25,-.3),(1.45,.6),(1.35,1.5),(.8,2.4),(.1,2.95)],14,'hay');m.cyl((0,0,2.7),(0,0,3.5),.05,'wood_dark',n=6);m.cyl((1.3,-.7,0),(.95,-.55,1.9),.025,'wood_light',n=5);return fin(m,(),.3,.1)
def hives(seed=0):
    m=MB(seed);m.box((0,.2,.3),(3.,.5,.07),'wood_dark');[m.box((x,.2,.1),(.08,.4,.45),'wood_dark') for x in(-1.3,0,1.3)]
    for i in range(4): x=-1.1+i*.73;mt=['plank_ochre','plank_blue','plank_white','plank_red'][i];m.box((x,.2,.62),(.48,.46,.56),mt);m.box((x,.2,.93),(.56,.54,.06),'wood_mid');m.box((x,-.04,.40),(.2,.03,.03),'timber_tar')
    return fin(m)
def greenhouse(seed=0,w=3.4,d=6.,big=False):
    """灯りのともる小温室(中の棚と苗、白い桟、電球)"""
    m=MB(seed);L=[];r=np.random.default_rng(seed);h=2.0;hr=1.25*w/3.4;t='trim_white';m.box((0,d/2,-.3),(w+.12,d+.12,1.7),'brick',skip='-z')
    xs=np.linspace(-w/2,w/2,5);ys=np.linspace(0,d,int(d/.75)+1)
    for y in ys:
        for s in(-1,1): m.box((s*w/2,y,(h+.55)/2),(.05,.05,h-.55),t);m.sweep([(s*w/2,y,h),(0,y,h+hr)],[(-.025,-.025),(.025,-.025),(.025,.025),(-.025,.025)],t,smooth=False)
    for z in(.57,1.3,h):
        for s in(-1,1): m.box((s*w/2,d/2,z),(.05,d,.05),t);m.box((0,d*(s>0),z),(w,.05,.05),t)
    for x in xs:
        zz=h+hr*(1-abs(x)/(w/2));[m.box((x,y,(zz+.55)/2),(.045,.045,zz-.55),t) for y in(0,d)]
    m.box((0,d/2,h+hr),(.1,d+.1,.08),t)
    # ガラス: 桟で区切った一枚ごとに明るさを変えた弱い発光面。下の段は苗の緑、上は灯りの色。屋根は雪の残る面と融けた面が混じる
    g=.030;Q={};up=lambda z:(z-.57)/(h-.57)
    def pane(P,k): P=np.asarray(P,float);m.poly(P-nrm(np.cross(P[1]-P[0],P[2]-P[0]))*.02,'pane_dark');sp,l=k;Q.setdefault((sp,round(float(np.log(l))/.5)*.5),MB()).poly(P,'x')
    lamp_=[(r.uniform(.2,.8)*d,r.uniform(-.2,.2)*w) for _ in range(max(1,int(d/3)))];gl=lambda y,z,x=0.:.22+1.5*max(np.exp(-((y-a)**2+(x-b)**2)/3.)*np.exp(-(z-h)**2/1.2) for a,b in lamp_)
    for j in range(len(ys)-1):
        y0,y1=ys[j]+.03,ys[j+1]-.03;ym=(y0+y1)/2
        for s in(-1,1):
            X=s*(w/2-g);gz=r.uniform(.9,1.45)
            for z0,z1,kind in((.57,gz,'lantern_green' if r.random()<.35 else 'gas'),(gz,h,'oil')): p=[(X,y0,z0),(X,y1,z0),(X,y1,z1),(X,y0,z1)];pane(p if s>0 else p[::-1],(kind,(.34 if kind=='gas' else .16 if kind!='oil' else 1.)*gl(ym,(z0+z1)/2)*r.uniform(.6,1.2)+.06))
            for u0,u1 in((0.,.5),(.5,1.)):
                p=[(s*(w/2-g)*(1-u),y,h+(hr-g)*u) for y,u in((y0,u0),(y1,u0),(y1,u1),(y0,u1))];pane(p if s>0 else p[::-1],('oil',.62*gl(ym,h,s*w*.25)*r.uniform(.45,1.15)+.05))
            m.sweep([(s*w/4,y0,h+hr/2+.01),(s*w/4,y1,h+hr/2+.01)],[(-.022,-.02),(.022,-.02),(.022,.02),(-.022,.02)],t,smooth=False)
    for y,f_ in((g,1),(d-g,0)):
        for a in range(4):
            xa,xb=xs[a]+.03,xs[a+1]-.03;za,zb=[h+hr*(1-abs(x)/(w/2))-g for x in(xa,xb)];p=[(xa,y,.57),(xb,y,.57),(xb,y,1.25),(xa,y,1.25)];q_=[(xa,y,1.25),(xb,y,1.25),(xb,y,zb),(xa,y,za)];pane(p if f_ else p[::-1],('gas',.34*gl(y,1.)));pane(q_ if f_ else q_[::-1],('oil',gl(y,1.7,(xa+xb)/2)))
    for (sp,l),q in Q.items(): L.append(LO.light_mesh(q,spd=sp,L=float(np.exp(l))))
    for s in(-1,1):   # 棚の苗: ガラス越しの葉影
        for i in range(int(d*5)): y=r.uniform(.2,d-.2);z=r.uniform(.68,1.35);m.sphere((s*(w/2+.004),y,z),(.014,r.uniform(.08,.22),r.uniform(.14,.42)),'fir',7,5)
    return fin(m,L,.13,.06,cover=.42)
def gate(seed=0):
    m=MB(seed);L=[];[m.box((s*1.0,0,1.0),(.42,.42,2.6),'stone') for s in(-1,1)];[m.box((s*1.0,0,2.33),(.54,.54,.1),'ashlar') for s in(-1,1)];[lantern(m,L,trans(s*1.0,0,2.43),.9,300.) for s in(-1,1)];t=np.linspace(0,np.pi,13);m.tube(np.stack([1.0*np.cos(t),0*t,2.2+.9*np.sin(t)],-1),.03,'iron',n=5);m.tube(np.stack([1.0*np.cos(t),0*t,2.0+.9*np.sin(t)],-1),.02,'iron',n=5)
    for i in range(9): x=-.72+i*.18;m.cyl((x,.3+.0*x,.1),(x,.3,1.5+.2*np.cos(x*1.5)),.013,'iron',n=4)
    [m.box((0,.3,z),(1.5,.025,.035),'iron') for z in(.25,1.3)];return fin(m,L,.12,.05)
def dove(seed=0):
    m=MB(seed);m.cyl((0,0,-.6),(0,0,2.6),.07,'wood_dark',n=7);m.lathe([(.42,2.6),(.42,3.3)],8,'plank_white',smooth=False);m.lathe([(.58,3.28),(.02,3.95)],8,'shingle',smooth=False);[m.sphere((.41*np.cos(a),.41*np.sin(a),2.98),.07,'timber_tar',6,4) for a in np.arange(8)*np.pi/4+.39];m.lathe([(.5,2.58),(.5,2.63)],8,'trim_white');return fin(m)
def goat(seed=0):
    m=MB(seed);mt='town_goat';m.sphere((0,0,.55),(.20,.40,.22),mt,12,8);[m.cyl((x,y,.45),(x*1.05,y,-.02),.045,mt,r1=.03,n=6) for x in(-.11,.11) for y in(-.26,.26)];m.sweep([(0,-.30,.62),(0,-.42,.80),(0,-.50,.88)],ci(1,7),mt,scl=[.11,.08,.07]);m.sphere((0,-.58,.88),(.065,.13,.075),mt,8,6,M=I4());[m.tube([(s*.04,-.52,.94),(s*.06,-.46,1.06),(s*.08,-.36,1.08)],.014,'wood_mid',n=4) for s in(-1,1)];[m.sphere((s*.1,-.5,.92),(.06,.02,.025),mt,6,4) for s in(-1,1)];return fin(m,(),.05,.04)
def horse_sleigh(seed=0):
    m=MB(seed);c=['wood_dark','bark','wood_mid'][seed%3];S_=ci(1,10)
    m.sweep(spline([(0,.75,1.18),(0,.35,1.22),(0,-.3,1.18),(0,-.62,1.22)],9),S_,c,scl=np.array([.20,.29,.31,.30,.29,.29,.30,.30,.24])[:,None]*[.92,1.08]);m.sweep(spline([(0,-.55,1.30),(0,-.85,1.62),(0,-1.02,1.90)],6),S_,c,scl=np.array([.24,.21,.18,.15,.13,.11])[:,None]*[.62,1.15]);m.sweep(spline([(0,-.96,1.93),(0,-1.22,1.78),(0,-1.42,1.58)],6),S_,c,scl=np.array([.12,.13,.12,.09,.075,.065])[:,None]*[.8,1.]);[m.lathe([(.035,0),(.004,.15)],5,c,M=trans(s*.06,-.95,2.0)) for s in(-1,1)]
    for x,y,k in((-.15,-.48,.10),(.15,-.48,-.16),(-.16,.62,-.10),(.16,.62,.12)): m.sweep(spline([(x,y,1.1),(x,y+k*.4,.62),(x,y+k*.8+(.05 if y>0 else 0),.30),(x,y+k,.03)],7),ci(1,7),c,scl=[.12,.10,.075,.06,.05,.05,.07],up=(1,0,0));m.lathe([(.07,0),(.055,.09)],8,'timber_tar',M=trans(x,y+k,-.01))
    m.sweep(spline([(0,.78,1.30),(0,1.0,1.1),(0,1.02,.6)],6),ci(1,6),'timber_tar',scl=[.05,.07,.08,.08,.06,.02]);[m.box((0,-.60-.09*i,1.52+.105*i),(.05,.12,.14),'timber_tar') for i in range(4)];t=np.linspace(0,2*np.pi,15)[:-1];m.tube(np.stack([.27*np.cos(t),-.58-.12*np.sin(t),1.30+.36*np.sin(t)],-1),.05,'wood_mid',n=6,closed=True);m.box((0,.05,1.50),(.5,.55,.05),'cloth_red')
    for s in(-1,1): m.tube([(s*.36,-.6,1.1),(s*.42,.6,.95),(s*.45,1.8,.6)],.025,'wood_dark',n=5);m.sweep(spline([(s*.5,4.2,.10),(s*.5,2.2,.08),(s*.5,1.75,.22),(s*.5,1.6,.65),(s*.5,1.8,.85)],16),[(-.03,-.03),(.03,-.03),(.03,.03),(-.03,.03)],'gold_paint',smooth=False);[m.box((s*.5,y,.28),(.05,.05,.4),'iron') for y in(2.3,3.,3.8)]
    side=np.array([(0,0),(2.0,0),(2.25,.95),(1.7,1.0),(1.45,.55),(.75,.5),(.3,.95),(-.1,.8)]);[m.extrude(side,.05,'door_red',M=trans(s*.52+.025,2.1,.45)@np.array([[0,0,-1,0],[1,0,0,0],[0,1,0,0],[0,0,0,1.]])) for s in(-1,1)];m.box((0,3.1,.48),(1.04,2.0,.06),'door_red');m.box((0,4.15,.9),(1.04,.08,.95),'door_red',M=I4());m.box((0,3.5,.75),(1.0,.55,.35),'cloth_red',bevel=.05);m.box((0,2.55,.85),(.9,.9,.12),'town_coat',bevel=.04)
    L=[];[lantern(m,L,trans(s*.62,2.25,1.25),.6,300.,'oil') for s in(-1,1)];return fin(m,L,.05,.05,min_z=1.)
def stall(seed=0,w=2.6,d=1.7):
    m=MB(seed);L=[];r=np.random.default_rng(seed);c=['canvas_red','canvas_green','town_canvas_blue','town_canvas_gold'][seed%4]
    for x in(-w/2,w/2):
        for y in(0,d): m.box((x,y,1.1),(.07,.07,2.6),'wood_mid')
    n=12;X=np.linspace(-w/2-.2,w/2+.2,n+1);hr=3.05
    for i in range(n):
        mt=c if i%4 else 'sailcloth'   # 屋根は色布が主。俯瞰で赤・緑・青・金の屋根の列として読ませる
        for y0,y1,z0 in((-.55,d*.45,2.25),(d+.3,d*.45,2.35)): q=np.array([(X[i],y0,z0),(X[i+1],y0,z0),(X[i+1],y1,hr),(X[i],y1,hr)]);q=q if y0<0 else q[::-1];m.poly(q,mt,r=.5);m.poly(q-[0,0,.015],mt,r=.5,flip=True)
        xm=(X[i]+X[i+1])/2;q=np.array([(X[i],-.55,2.25),(X[i],-.55,2.05),(xm,-.55,1.98),(X[i+1],-.55,2.05),(X[i+1],-.55,2.25)]);m.poly(q,mt,r=.5);m.poly(q+[0,.012,0],mt,r=.5,flip=True)
    for s in(-1,1): q=np.array([(s*(w/2+.2),-.55,2.25),(s*(w/2+.2),d+.3,2.35),(s*(w/2+.2),d*.45,hr)]);m.poly(q if s>0 else q[::-1],c);m.poly((q if s>0 else q[::-1])-[s*.012,0,0],c,flip=True);m.poly(np.array([(s*w/2,.1,0),(s*w/2,d,0),(s*w/2,d,2.3),(s*w/2,.1,2.2)])[::s],'sailcloth');m.poly((np.array([(s*w/2,.1,0),(s*w/2,d,0),(s*w/2,d,2.3),(s*w/2,.1,2.2)])-[s*.012,0,0])[::s],'sailcloth',flip=True)
    m.poly([(w/2,d,0),(-w/2,d,0),(-w/2,d,2.3),(w/2,d,2.3)],'sailcloth');m.poly([(-w/2,d-.012,0),(w/2,d-.012,0),(w/2,d-.012,2.3),(-w/2,d-.012,2.3)],'sailcloth')
    m.box((0,-.05,.45),(w,.55,.95),['vplank_red','vplank_ochre','vplank_grey'][seed%3]);m.box((0,-.08,.95),(w+.1,.72,.05),'wood_light');G.goods(type('C',(),dict(m=m,rng=r))(),trans(0,-.22,1.32),w*1.02,.75) if 0 else None
    for row in range(3):
        x=-w/2+.15
        while x<w/2-.12:
            s=r.uniform(.05,.10);y=-.28+.2*row;z=.98+.06*row;k=r.integers(4);mt=pick(r,['berry','gold_paint','door_blue','brass','wood_light','cloth_cream','canvas_green','stucco_ochre'])
            if k==0: m.sphere((x+s,y,z+s*.9),s*.9,mt,7,5)
            elif k==1: m.box((x+s,y,z+s),(s*1.7,.12,s*2),mt)
            elif k==2: m.lathe([(s*.6,0),(s,s),(s*.4,s*2.),(s*.5,s*2.3)],7,mt,M=trans(x+s,y,z))
            else: m.cyl((x+s,y,z),(x+s,y,z+s*3),s*.35,mt,n=6)
            x+=2*s+.03
    for x in np.linspace(-w/2+.3,w/2-.3,5): m.tube([(x,-.40,2.08),(x,-.40,1.75)],.02,pick(r,['hay','berry','fir']),n=5);m.sphere((x,-.40,1.7),(.07,.07,.09),pick(r,['berry','gold_paint','fir','wood_mid']),7,5)
    lantern(m,L,trans(0,.35,2.0),.8,190.,'oil');P=[(-w/2-.2,-.60,2.24),(w/2+.2,-.60,2.24)];L.append(LO.light_mesh(HS.beads(P,.032,.3),spd=['tungsten','window','gas'][seed%3],L=50.));q=MB();q.poly([(-w/2+.05,d-.03,1.),(w/2-.05,d-.03,1.),(w/2-.05,d-.03,2.2),(-w/2+.05,d-.03,2.2)],'x');L.append(LO.light_mesh(q,spd='oil',L=4.));t=np.linspace(-w/2-.18,w/2+.18,15);j=.8+.35*r.random(15);j[[0,-1]]=.4
    m.sweep(np.stack([t,np.full(15,d*.45),np.full(15,hr+.02)],-1),[(.24*np.cos(a),.11*np.sin(a)-.02) for a in np.linspace(0,2*np.pi,9)[:-1]],'snow_fine',scl=j);m.sweep(np.stack([t,np.full(15,d+.10),np.full(15,2.50)],-1),[(.26*np.cos(a),.10*np.sin(a)) for a in np.linspace(0,2*np.pi,9)[:-1]],'snow_fine',scl=j[::-1])   # 雪は棟と奥の軒だけ(灯りの熱と手入れで布が見える)
    return fin(m,L,.17,.07,cover=.60,exclude=(c,'sailcloth'))
def tent_lights(P,spd,L,r=.045,step=.5): return LO.light_mesh(HS.beads(P,r,step),spd=spd,L=L)
def garden_tree(seed=0,h=4.):
    """豆電球を巻いた庭の樅"""
    r=np.random.default_rng(seed);t=TR.conifer(r,h,1);a=np.linspace(0,2*np.pi*5.5,140);u=np.linspace(.12,.97,140);R=h*.26*(1-u)**.8*.88+.04;P=np.stack([R*np.cos(a),R*np.sin(a),u*h-.10*h*(1-u)],-1);L=[LO.light_mesh(HS.beads(P,.035,.42),spd=['tungsten','window','oil'][seed%3],L=62.)];V=t['V'];return dict(mesh=t,lights=L,box=(V[:,0].min(),V[:,0].max(),V[:,1].min(),V[:,1].max()))
def tree(f,seed,*a,**k): t=f(np.random.default_rng(seed),*a,**k);V=t['V'];q=np.percentile(np.abs(V[:,:2]).max(1),60);return dict(mesh=t,lights=[],box=(-q,q,-q,q))
def make_all():
    P={}
    P['lamp_a']=lamp_post(3.1,1,0);P['lamp_b']=lamp_post(3.3,2,1);P['lamp_c']=lamp_post(2.9,1,3)
    P['fence_w']=picket(3.,'trim_white',1);P['fence_g']=picket(3.,'trim_green',2);P['fence_r']=rail(3.4,3);P['hedge']=hedge(3.,seed=4);P['lowwall']=lowwall(3.,seed=5)
    P['shed_a']=shed(1,lit=True);P['shed_b']=shed(2,3.2,2.4,'vplank_tar');P['shed_c']=shed(3,2.2,1.8,'vplank_ochre',lit=True);P['well']=well();P['wood_a']=wood(1);P['wood_b']=wood(2,2.2);P['laundry_a']=laundry(1);P['laundry_b']=laundry(2,4.)
    P['boat_a']=boat(0);P['boat_b']=boat(1);P['boat_c']=boat(2,3.6,True);P['snowman_a']=snowman(1);P['snowman_b']=snowman(2);P['sled_a']=sled(0);P['sled_b']=sled(1);P['sled_c']=sled(2);P['barrels_a']=barrels(1);P['barrels_b']=barrels(2);P['bench']=bench();P['hay']=hay();P['hives']=hives();P['green']=greenhouse(1);P['gate']=gate();P['dove']=dove();P['goat']=goat();P['sleigh_a']=horse_sleigh(0);P['sleigh_b']=horse_sleigh(1)
    for i in range(6): P[f'stall_{i}']=stall(i,w=[2.6,3.,2.4,2.8,2.6,3.2][i])
    for i,h in enumerate((3.2,4.4,5.6)): P[f'xtree_{i}']=garden_tree(i,h)
    for i,h in enumerate((5.,7.,9.,11.)): P[f'fir_{i}']=tree(TR.conifer,20+i,h,1)
    for i,h in enumerate((6.,8.,14.)): P[f'pine_{i}']=tree(TR.conifer,40+i,h,2)
    for i,(h,d) in enumerate(((4.5,5),(6.,6),(7.5,6),(3.6,5))): P[f'bare_{i}']=tree(TR.bare,30+i,h,d)
    return P
def load_all():
    f=O.BUILD+'/town_props.pkl';src=b''.join(open(x,'rb').read() for x in(os.path.abspath(__file__),TR.__file__));k=hashlib.md5(src).hexdigest()
    if os.path.exists(f):
        q=pickle.load(open(f,'rb'))
        if q['k']==k or os.environ.get('TOWN_KEEP'): return q['p']
    P=make_all();pickle.dump(dict(k=k,p=P),open(f,'wb'),4);return P
if __name__=='__main__':
    t=time.time();P=load_all();print(sum(len(p['mesh']['F']) for p in P.values()),time.time()-t);o=O.Out('town_view_props');x=y=0
    for n,p in P.items():
        print(n,len(p['mesh']['F']),end=' ');b=p['box'];w=b[1]-b[0]
        if x+w>46: x=0;y+=9
        o.proto(n,p['mesh'],p['lights']);o.place(n,trans(x-b[0],y,0));x+=w+1.2
    o.save()

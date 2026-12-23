"""家の複製元(様式30余り)。core.grammar.house に、増築・差し掛け・露台・外階段・看板・電飾などの付属を extra で足して差をつける。"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import numpy as np, pickle, hashlib, time
from core.mb import *
from core import out as O, grammar as G, snow as S
from core.grammar import Ctx, pick, slab, window, door, lamp
LO=O.Out
_RG,_FN=G.roof_gable,G.finish
def _roof(c,*a,**k):
    """煙突の筒は積雪の計算から外し(薄い雪の輪が紙の王冠に見えるため)、位置だけ覚えて後で載せる"""
    L=c.m.lathe;P=[]
    def lathe(p,n,mat,**kw):
        if mat=='rooftile' and n==8 and len(p)==3 and tuple(p[0])==(.10,0): P.append(np.asarray(kw['M'],float));return
        return L(p,n,mat,**kw)
    c.m.lathe=lathe
    try: r=_RG(c,*a,**k)
    finally: del c.m.__dict__['lathe']
    c.pots=getattr(c,'pots',[])+P;return r
def finish(c,info,*a,**k): h=_FN(c,info,*a,**k);h['pots']=getattr(c,'pots',[]);return h
G.roof_gable=_roof;G.finish=finish
def add_pots(h):
    """煙突の筒を雪の上へ出す(口は開いたまま、根元だけ雪に沈む)"""
    if not h.get('pots'): return h
    f=MB(1);f.add(h['mesh'])
    for i,M in enumerate(h['pots']): f.lathe([(.115,-.08),(.095,.32),(.125,.36),(.125,.42),(.085,.43)],9,'rooftile',M=M,caps=False);f.lathe([(.088,.40),(.001,.405)],9,'timber_tar',M=M,caps=False)
    h['mesh']=f.build();return h
def tl(l,M):
    """灯りを変換"""
    l=dict(l)
    if l['kind']=='sphere': l['c']=xf(l['c'][None],M)[0].astype(np.float32)
    else: l['V']=xf(l['V'],M).astype(np.float32)
    return l
def absorb(c,h,M):
    """別の家(雪なし)を部品として取り込む"""
    c.pots=getattr(c,'pots',[])+[M@p for p in h.get('pots',[])];c.m.add(h['mesh'],M);g0=c.g+1000*len(c.L)+1
    for l in h['lights']: q=tl(l,M);q['group']=l['group']+g0 if l['group'] else 0;c.L.append(q)
    c.g=g0+1000
    for k,v in h['special'].items(): c.ice.add(v,M)
def sub(c,M,**k): absorb(c,G.house(np.random.default_rng(int(c.rng.integers(1<<30))),snow=0,**k),M)
# ---- 付属
def wing(side=1,w=4.2,d=5.,y=1.5,floors=1,**k):
    def f(c,i):
        kk=dict(wall=i['st']['wall'],roof=i['st']['roof'],trim=i['st']['trim'],pitch=i['pitch'],axis='y',ground='window',dormers=0,chim=int(c.rng.random()<.4));kk.update(k);sub(c,trans(side*(i['w']/2-.1+d),y+w/2,0)@rotz(90*side),w=w,d=d,floors=floors,**kk)
    return f
def lean(side=1,L=3.2,d=1.9,y=1.,h0=2.5,h1=1.8,mat=None,open_=False):
    def f(c,i):
        m=c.m;w=mat or 'vplank_grey';x0=side*i['w']/2;x1=x0+side*d;P=lambda *q:[(a,b,z) for a,b,z in q];b=.1
        if not open_:
            for yy,fl in((y,1),(y+L,0)):
                q=[(x0,yy,-1.5),(x1,yy,-1.5),(x1,yy,b+h1),(x0,yy,b+h0)];m.poly(q if (side>0)==(fl==1) else q[::-1],w)
            q=[(x1,y,-1.5),(x1,y+L,-1.5),(x1,y+L,b+h1),(x1,y,b+h1)];m.poly(q if side>0 else q[::-1],w)
            m.box((x1+side*.03,y+L*.5,b+.95),(.06,.9,1.7),'wood_dark');m.box((x1+side*.06,y+L*.5,b+.95),(.05,.1,1.7),'iron')
        else:
            for yy in(y+.1,y+L-.1): m.box((x1-side*.1,yy,b+h1/2-.8),(.12,.12,h1+1.6),'wood_dark')
            woodstack(m,trans(x0+side*d*.45,y+L/2,b)@rotz(90),L*.8,1.2,c.rng)
        q=[(x0,y-.25,b+h0+.06),(x1+side*.25,y-.25,b+h1-.08),(x1+side*.25,y+L+.25,b+h1-.08),(x0,y+L+.25,b+h0+.06)];slab(m,np.array(q if side>0 else q[::-1],float),.1,i['st']['roof'],'wood_dark')
    return f
def woodstack(m,M,L,h,rng,ends=True):
    r=.07;nx=int(L/.15);nz=int(h/.14)
    for j in range(nz):
        for k in range(nx):
            if rng.random()<.06: continue
            x=-L/2+(k+.5+.5*(j%2))*L/nx;z=r+j*.135;rr=r*rng.uniform(.75,1.05);a=xf(np.array([(x,-.22+rng.normal(0,.02),z),(x,.22,z)]),M);m.cyl(a[0],a[1],rr,'bark',n=5,smooth=False);n=nrm(a[0]-a[1])
            m.cyl(a[0],a[0]+n*.006,rr*.86,'wood_light',n=5,smooth=False)
def balcony(z=3.3,w=2.6,d=1.,x=0.,side='front'):
    def f(c,i):
        m=c.m;t=i['st']['trim'];M=trans(x,0,z+.35);m.box((0,-d/2,0),(w,d,.10),t,M=M)
        for s in(-1,0,1): m.box((s*w*.42,-d*.45,-.22),(.09,d*.8,.10),t,M=M@trans(0,0,0));m.box((s*(w/2-.04),-d+.04,.5),(.08,.08,1.),t,M=M)
        for zz in(.12,.95): m.box((0,-d+.04,zz),(w,.06,.06),t,M=M);[m.box((s*(w/2-.04),-d/2,zz),(.06,d,.06),t,M=M) for s in(-1,1)]
        for k in range(int(w/.16)): m.box((-w/2+.08+k*.16,-d+.04,.53),(.035,.035,.8),t,M=M)
        for s in(-1,1):
            for k in range(int(d/.16)): m.box((s*(w/2-.04),-.1-k*.16,.53),(.035,.035,.8),t,M=M)
    return f
def porch(w=2.6,d=1.5,x=0.,h=2.5):
    def f(c,i):
        m=c.m;t=i['st']['trim'];b=.35;m.box((x,-d/2,b-.75),(w,d,1.4),'ashlar')
        for s in(-1,1): m.box((x+s*(w/2-.1),-d+.12,b+h/2),(.13,.13,h),t);[m.box((x+s*(w/2-.1-.0),-d+.12-0,b+h-.25),(.4,.08,.1),t)]
        a=.55;z=b+h
        for s in(-1,1): q=[(x+s*(w/2+.25),-d-.2,z),(x+s*(w/2+.25),.05,z),(x,.05,z+a*(w/2+.25)),(x,-d-.2,z+a*(w/2+.25))];slab(m,np.array(q if s>0 else q[::-1],float),.09,i['st']['roof'],t)
        m.poly([(x-w/2,-d,z-.02),(x+w/2,-d,z-.02),(x,-d,z+a*w/2)],i['st']['wall']);lamp(c,trans(x,-d+.05,z-.1)@rotx(0),L=380.)
    return f
def stairs(side=1,h=2.9,w=1.,y=.8):
    """外階段(側面)"""
    def f(c,i):
        m=c.m;n=int(h/.19);x=side*(i['w']/2+w/2);run=n*.26
        for k in range(n): m.box((x,y+run-(k+.5)*.26,.35+(k+.5)*h/n-.05),(w,.28,.06),'wood_mid')
        for s in(-1,1): m.sweep([(x+s*w/2,y+run,.25),(x+s*w/2,y,.25+h)],[(-.03,-.12),(.03,-.12),(.03,.12),(-.03,.12)],'wood_dark',smooth=False)
        xs=x+side*w/2;m.sweep([(xs,y+run,1.2),(xs,y,1.2+h),(xs,y-1.,1.2+h)],[(-.03,-.03),(.03,-.03),(.03,.03),(-.03,.03)],'wood_dark',smooth=False);[m.box((xs,y+run*t,.35+h*(1-t)+.42),(.05,.05,.95),'wood_dark') for t in(0,.25,.5,.75,1)]
        m.box((x,y-.55,.35+h-.04),(w,1.1,.08),'wood_mid');m.box((xs,y-1.05,.35+h/2-1.),(.1,.1,h+2),'wood_dark')
    return f
def sign(x=1.6,z=3.1,kind=0):
    def f(c,i):
        m=c.m;M=trans(x*np.sign(c.rng.normal()),0,z);m.tube(xf(np.array([(0,0,.25),(0,-.5,.33),(0,-1.,.25)]),M),.018,'iron',n=5);m.tube(xf(np.array([(0,0,-.1),(0,-.35,.02),(0,-.7,.26)]),M),.012,'iron',n=4)
        mat=pick(c.rng,['trim_red','trim_blue','trim_green','trim_dark']);k=int(c.rng.integers(4))
        if k==0: m.box((0,-.72,-.15),(.05,.6,.42),mat,M=M);m.box((0,-.72,-.15),(.07,.48,.30),'gold_paint',M=M)
        elif k==1: m.cyl(xf(np.array([-.03,-.72,-.15]),M),xf(np.array([.03,-.72,-.15]),M),.30,mat,n=18);m.cyl(xf(np.array([-.045,-.72,-.15]),M),xf(np.array([.045,-.72,-.15]),M),.2,'gold_paint',n=6)
        elif k==2: m.lathe([(.0,-.4),(.14,-.36),(.10,-.1),(.16,.1),(.13,.1),(.05,-.1)],10,'gold_paint',M=M@trans(0,-.72,0))
        else: a=np.linspace(0,2*np.pi,15);m.tube(xf(np.stack([np.zeros(15),-.72+.28*np.cos(a),-.15+.18*np.sin(2*a)],-1),M),.05,'brass',n=5)
        for y in(-.52,-.92): m.cyl(xf(np.array([0,y,.05]),M),xf(np.array([0,y,.28]),M),.006,'iron',n=3)
    return f
def beads(P,r=.035,step=.32,sag=0.):
    """豆電球の列(1枚の発光メッシュ)。8面体"""
    P=np.asarray(P,float);L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]);t=np.arange(step/2,L[-1],step);C=np.stack([np.interp(t,L,P[:,k]) for k in range(3)],-1);b=np.array([(1,0,0),(0,1,0),(-1,0,0),(0,-1,0),(0,0,1.2),(0,0,-1.2)])*r;f=np.array([(0,1,4),(1,2,4),(2,3,4),(3,0,4),(1,0,5),(2,1,5),(3,2,5),(0,3,5)]);V=(C[:,None]+b).reshape(-1,3);F=(f[None]+6*np.arange(len(C))[:,None,None]).reshape(-1,3);return dict(V=V.astype(np.float32),F=F.astype(np.uint32))
def eave_lights(spd='tungsten',L=70.,gable=True):
    def f(c,i):
        w,d,a=i['w'],i['d'],np.radians(i['pitch']);H=i['H']
        if i['axis']=='y': o=.42;zb=H-o*np.tan(a);P=[(-w/2-o,-.36,zb-.05),(0,-.36,i['ridge']-.12),(w/2+o,-.36,zb-.05)]
        else: P=[(-w/2,-.52,H-.38*np.tan(a)-.1),(w/2,-.52,H-.38*np.tan(a)-.1)]
        c.L.append(LO.light_mesh(beads(P),spd=spd,L=L,p=.9,group=0))
    return f
def hoist():
    def f(c,i):
        m=c.m;z=i['H']+1.9;m.box((0,-.75,z),(.18,1.7,.2),'wood_dark');m.box((0,-1.35,z-.18),(.1,.22,.3),'iron');m.cyl((0,-1.35,z-.3),(0,-1.35,1.6),.012,'rope',n=4);m.cyl((0,-1.35,1.6),(0,-1.35,1.3),.05,'iron',n=5);m.box((0,-1.35,.95),(.7,.6,.6),'wood_mid',bevel=.03)
        for k in range(1,max(2,int((i['H']-.4)//2.7))):
            zz=.35+k*2.75;m.box((0,-.03,zz+1.05),(1.5,.08,2.0),'wood_mid');m.box((0,-.08,zz+1.05),(.05,.06,2.),'iron');[m.box((s*.36,-.08,zz+q),(.68,.05,.10),'iron') for s in(-1,1) for q in(.4,1.7)]
    return f
def turret(x=None,r=1.25,z0=2.6,h=3.4):
    """隅の張り出し小塔(とんがり屋根)"""
    def f(c,i):
        m=c.m;X=i['w']/2 if x is None else x;H=i['H'];M=trans(X,0,0);top=H+.9;m.lathe([(.12,z0-1.2),(r*.7,z0-.35),(r,z0),(r,top)],10,i['st']['wall'],M=M,smooth=False,caps=False);m.lathe([(r+.12,top-.1),(r+.12,top+.1)],10,i['st']['trim'],M=M);m.lathe([(r+.32,top-.02),(r*.55,top+1.6),(.03,top+3.6)],10,i['st']['roof'],M=M,smooth=False);m.cyl((X,0,top+3.5),(X,0,top+4.3),.02,'iron',n=4);m.sphere((X,0,top+3.75),.09,'gold_paint',6,4)
        s=1 if X>0 else -1
        for z in np.arange(z0+1.2,top-.6,2.7):
            for a in(-90,-90+s*72): A=trans(X,0,z)@rotz(a+90)@trans(0,-r*np.cos(np.pi/10)-.0,0);window(c,A,.55,1.25,i['st'],lit=.75,mull=(2,3),item=False,depth=.05,sill=False)
    return f
def base_props(k=3):
    """壁際の生活の跡: 樽・木箱・ベンチ・除雪スコップ・雪山"""
    def f(c,i):
        m,rng=c.m,c.rng;w=i['w']
        for q in range(k):
            x=rng.uniform(-.45,.45)*w;y=-rng.uniform(.4,.6);t=int(rng.integers(5))
            if t==0: barrel(m,trans(x,y,-.25),rng)
            elif t==1: m.box((x,y,.05),(.6,.45,.55),'wood_mid',M=I4(),bevel=.02);m.box((x+.1,y,.5),(.42,.38,.36),'wood_light',bevel=.02)
            elif t==2: m.box((x,y,.22),(1.3,.36,.06),'wood_mid');[m.box((x+s*.55,y,-.1),(.08,.32,.62),'wood_dark') for s in(-1,1)];m.box((x,y+.17,.55),(1.3,.04,.3),'wood_mid')
            elif t==3: a=np.array([x,-.12,1.3]);b=np.array([x+.1,-.42,-.1]);m.cyl(a,b,.017,'wood_light',n=5);m.box((x+.1,-.42,.05),(.34,.05,.38),'steel',M=I4())
            else: m.sphere((x,-.55,-.2),(.9,.55,.55),'snow_fine',12,7)
    return f
def barrel(m,M,rng,s=1.):
    m.lathe(np.array([(.26,0),(.31,.22),(.33,.42),(.31,.62),(.26,.84)])*s,10,'wood_mid',M=M);[m.lathe(np.array([(r+.008,z),(r+.008,z+.05)])*s,10,'iron',M=M,caps=False) for r,z in((.285,.10),(.325,.30),(.325,.50),(.285,.70))]
def multi(*fs):
    def f(c,i):
        for q in fs: q(c,i)
    return f
def rowhouse(rng,n=3,walls=('plank_red','plank_ochre','plank_white'),w=5.2,d=8.,floors=2,snow_res=.12,axis='y',**k):
    """長屋: 壁材と高さの違う間口を連ねる"""
    c=Ctx(rng);W=n*w
    for i in range(n): sub(c,trans(-W/2+(i+.5)*w,0,0),w=w-.02,d=d+rng.uniform(-.3,.3),floors=floors,wall=walls[i%len(walls)],axis=axis,fh=(2.8+rng.uniform(-.15,.2),2.55+rng.uniform(-.1,.2)),dormers=1 if axis=='x' else 0,chim=1,**k)
    a=np.radians(k.get('pitch',46));info=dict(w=W,d=d,H=floors*2.7+.35,axis=axis,pitch=k.get('pitch',46),ridge=floors*2.75+.5+(w if axis=='y' else d)/2*np.tan(a),st={});return finish(c,info,.24,snow_res)
def court(rng,snow_res=.12,wall='stucco_ochre',**k):
    """中庭を囲むコの字の長屋(中庭は正面に開く)"""
    c=Ctx(rng);kk=dict(wall=wall,roof=k.get('roof','rooftile'),trim='trim_cream',pitch=42,floors=2)
    sub(c,trans(0,8.6,0),w=17,d=6.2,axis='x',dormers=3,chim=2,**kk);sub(c,trans(-6,0,0),w=5.4,d=9.,axis='y',ground='shop',dormers=0,chim=1,**kk);sub(c,trans(6,0,0),w=5.4,d=9.,axis='y',ground='window',dormers=0,chim=1,**kk)
    m=c.m;M=trans(0,4.4,.0);m.lathe([(.75,-.6),(.75,.75),(.6,.75),(.6,.2)],14,'rubble',M=M);[m.box((s*.68,4.4,1.3),(.1,.1,1.5),'wood_dark') for s in(-1,1)];slab(m,np.array([(-1,3.75,2.0),(1,3.75,2.0),(1,4.4,2.5),(-1,4.4,2.5)],float),.06,'shingle','wood_dark');slab(m,np.array([(1,5.05,2.0),(-1,5.05,2.0),(-1,4.4,2.5),(1,4.4,2.5)],float),.06,'shingle','wood_dark')
    for y in(1.6,4.,6.4): P=catenary((-3.4,y,5.),(3.4,y,5.),.7,14);m.tube(P,.012,'iron',n=3);c.L.append(LO.light_mesh(beads(P-[0,0,.06],.04,.45),spd='tungsten',L=80.,p=.95))
    return finish(c,dict(w=17.4,d=14.8,H=6.,ridge=8.6+.0,axis='x',pitch=42,st={}),.24,snow_res)
def barn(rng,w=9.,d=13.,wall='vplank_red',snow_res=.13,**k):
    def ex(c,i):
        m=c.m;m.box((0,-.05,1.75),(3.2,.12,2.9),'vplank_grey');[m.box((s*1.55,-.11,1.75),(.18,.08,2.9),'trim_white') for s in(-1,1)];m.box((0,-.11,3.2),(3.3,.08,.18),'trim_white');m.box((0,-.11,1.7),(.12,.08,2.9),'trim_white')
        for s in(-1,1): m.sweep([(s*1.5,-.12,.35),(s*.08,-.12,3.1)],[(-.06,-.03),(.06,-.03),(.06,.03),(-.06,.03)],'trim_white',smooth=False)
        m.box((0,-.05,i['H']+1.5),(1.3,.1,1.5),'vplank_grey');lamp(c,trans(2.1,0,3.1));lean(1,6.,2.6,4.,3.,2.1,open_=True)(c,i)
    return G.house(rng,w=w,d=d,floors=1,fh=(3.6,),wall=wall,axis='y',ground='blank',back=False,lit=.35,chim=0,quoins=True,extra=ex,snow_res=snow_res,base='rubble',**k)
W2=['plank_red','plank_ochre','plank_white','plank_blue','plank_green','stucco_cream','stucco_ochre','stucco_pink','stucco_blue','brick','stone']
def styles():
    H=lambda seed,**k:(seed,'house',k);g='trim_green';b='trim_blue';w='trim_white';r='trim_red'
    d=dict(
     # 低い平屋・一階半(手前の段。眺望を塞がない)
     cot_a=H(1,w=6.4,d=6.,floors=1,wall='plank_red',axis='x',pitch=44,dormers=1,extra=multi(porch(2.2,1.2),base_props(2))),
     cot_b=H(2,w=5.6,d=7.,floors=1,wall='plank_ochre',axis='y',pitch=46,shutters=g,extra=lean(1,3.,1.7,2.)),
     cot_c=H(3,w=8.,d=6.,floors=1,wall='plank_white',axis='x',pitch=42,dormers=2,roof='rooftile',extra=eave_lights()),
     cot_d=H(4,w=6.,d=6.2,floors=1,wall='stone',axis='x',pitch=45,dormers=0,trim='trim_dark',roof='shingle',base='rubble',extra=wing(1,3.4,3.,1.4)),
     cot_e=H(5,w=5.2,d=6.,floors=1,wall='plank_blue',axis='y',pitch=48,extra=wing(-1,3.6,3.2,1.5)),
     cot_f=H(6,w=7.2,d=5.8,floors=1,wall='vplank_tar',axis='x',pitch=43,roof='shingle',trim=r,dormers=1,extra=lean(-1,3.,1.8,1.,open_=True)),
     # 二階建て
     two_a=H(11,w=7.,d=8.,floors=2,wall='plank_red',axis='x',dormers=2,extra=base_props(3)),
     two_b=H(12,w=6.4,d=8.5,floors=2,wall='plank_ochre',axis='y',shutters=g,extra=multi(balcony(3.2,2.4),base_props(2))),
     two_c=H(13,w=7.6,d=8.,floors=2,wall='plank_white',axis='x',dormers=1,shutters=b,roof='rooftile',extra=wing(1,4.2,4.,2.)),
     two_d=H(14,w=6.,d=8.6,floors=2,wall='plank_blue',axis='y',extra=multi(lean(1,3.4,1.9,3.),eave_lights('tungsten',60))),
     two_e=H(15,w=8.6,d=7.6,floors=2,wall='stucco_cream',axis='x',dormers=3,shutters=r,roof='rooftile',ground='shop',extra=sign()),
     two_f=H(16,w=6.6,d=8.,floors=2,wall='plank_green',axis='y',extra=stairs(1)),
     two_g=H(17,w=9.,d=8.6,floors=2,wall='stucco_ochre',hip=1.,pitch=38,shutters=g,axis='x',dormers=0,extra=porch(2.8,1.6)),
     two_h=H(18,w=7.2,d=7.4,floors=2,wall='stone',axis='x',trim='trim_dark',roof='shingle',base='rubble',dormers=2,extra=wing(-1,3.8,4.4,1.2)),
     two_i=H(19,w=6.2,d=8.,floors=2,wall='plank_white',wall0='stone',axis='y',shutters=r,extra=multi(balcony(3.25,3.6,.9),sign(1.8))),
     two_j=H(20,w=7.8,d=8.2,floors=2,wall='stucco_pink',axis='x',dormers=2,shutters=w,roof='slate',extra=turret()),
     two_k=H(21,w=6.8,d=7.6,floors=2,wall='plank_red',axis='y',hip=.45,roof='shingle',extra=multi(wing(1,3.6,3.6,2.4),base_props(2))),
     two_l=H(22,w=8.,d=8.,floors=2,wall='stucco_blue',axis='x',dormers=2,ground='shop',extra=multi(sign(),eave_lights())),
     # 三階・四階(低い段と港際)
     thr_a=H(31,w=6.2,d=9.,floors=3,wall='brick',wall0='ashlar',axis='y',stepped=True,trim='trim_cream',ground='shop',extra=sign(2.)),
     thr_b=H(32,w=7.,d=8.6,floors=3,wall='stucco_cream',axis='x',dormers=2,shutters=b,ground='shop',roof='rooftile',extra=balcony(6.,2.4)),
     thr_c=H(33,w=5.8,d=9.,floors=3,wall='stucco_pink',axis='y',stepped=True,trim='trim_cream',extra=eave_lights()),
     thr_d=H(34,w=6.6,d=9.,floors=3,wall='plank_ochre',wall0='brick',axis='y',ground='shop',extra=balcony(6.1,2.8)),
     thr_e=H(35,w=8.4,d=9.,floors=3,wall='brick',axis='x',dormers=3,trim='trim_cream',ground='shop',extra=turret()),
     thr_f=H(36,w=6.4,d=8.4,floors=3,wall='stucco_blue',axis='y',shutters=w,extra=sign(1.9)),
     fou_a=H(41,w=6.6,d=10.,floors=4,wall='brick',wall0='ashlar',axis='y',stepped=True,trim='trim_cream',ground='shop',pitch=50,extra=sign(2.)),
     fou_b=H(42,w=7.4,d=9.6,floors=4,wall='stucco_ochre',axis='y',pitch=50,shutters=g,ground='shop',extra=balcony(3.2,3.)),
     ware_a=H(51,w=8.,d=12.,floors=3,wall='vplank_red',axis='y',pitch=48,ground='door',lit=.35,blank=.35,extra=hoist()),
     ware_b=H(52,w=7.4,d=12.,floors=3,wall='brick',axis='y',pitch=50,lit=.35,blank=.3,trim='trim_dark',extra=hoist()),
     ware_c=H(53,w=9.,d=11.,floors=2,wall='vplank_ochre',axis='y',pitch=46,lit=.4,blank=.3,extra=multi(hoist(),lean(-1,5.,2.4,3.))),
     inn=H(61,w=11.,d=9.4,floors=2,wall='stucco_cream',wall0='stone',axis='x',pitch=48,dormers=4,shutters=r,ground='shop',lit=.85,extra=multi(sign(3.),wing(1,5.2,5.,2.,2),eave_lights('tungsten',80),base_props(4))),
     # 特別な並び
     row_a=(71,'row',dict(n=3,walls=('plank_red','plank_white','plank_ochre'),w=5.)),
     row_b=(72,'row',dict(n=4,walls=('stucco_ochre','stucco_pink','stucco_cream','stucco_blue'),w=4.8,d=7.6,axis='x',roof='rooftile')),
     row_c=(73,'row',dict(n=3,walls=('brick','stucco_cream','brick'),w=5.6,d=9.,floors=3,stepped=True,trim='trim_cream',ground='shop')),
     court=(74,'court',{}),
     court_b=(75,'court',dict(wall='plank_white',roof='slate')),
     barn_a=(81,'barn',{}),barn_b=(82,'barn',dict(w=8.,d=10.5,wall='vplank_grey',roof='shingle')))
    return d
def lean_lights(L,seed):
    """灯りのスペクトルと明るさの段を家ごとに絞り、発光形状の数を減らす"""
    r=np.random.default_rng(seed+5);A=pick(r,['window','window','tungsten','oil'])
    o=[]
    for l in L:
        l=dict(l)
        if l['spd']=='skylight': l['spd']='window_dim';l['sky']=1
        elif l['spd'] in('window','tungsten','oil','window_dim') and l['L']<40: l['spd']=A if l['L']>8.5 else 'window_dim';l['L']=float(np.exp(np.round(np.log(l['L'])/.7)*.7))
        o.append(l)
    return o
def ss(a,b,x): t=np.clip((np.asarray(x,float)-a)/(b-a),0,1);return t*t*(3-2*t)
COCK=np.array([(-.05,.20),(.15,.22),(.32,.34),(.38,.50),(.36,.66),(.42,.70),(.46,.66),(.49,.74),(.47,.83),(.64,.87),(.50,.94),(.47,.99),(.46,1.10),(.41,1.04),(.36,1.14),(.31,1.05),(.25,1.11),(.24,.99),(.19,.87),(.11,.74),(.01,.65),(-.13,.62),(-.23,.72),(-.29,.92),(-.41,1.09),(-.59,1.14),(-.49,1.00),(-.68,.98),(-.55,.86),(-.75,.77),(-.58,.69),(-.72,.54),(-.52,.52),(-.40,.40),(-.26,.27)])   # 風見鶏の輪郭: 鶏冠・嘴・肉垂・四本の尾羽
class RoofMap:
    """積雪後の屋根を上から見た高さ。a=棟方向, b=流れ方向(正=奥/左)。空いている所だけに物を載せるために使う"""
    def __init__(s,h):
        from core import native as nt
        i=h['size'];d,H,rg,ax=i['d'],i['H'],i['ridge'],i['axis'];s.sp,s.ln=(d,i['w']) if ax=='x' else (i['w'],d);s.H=H;s.tn=(rg-H)/(s.sp/2);s.ax=ax
        s.R=trans(0,d/2,0) if ax=='x' else trans(0,d/2,0)@rotz(90);V,F=h['mesh']['V'],h['mesh']['F'];s.r=.13;s.x0,s.y0=float(V[:,0].min())-.3,float(V[:,1].min())-.3
        nx=int((V[:,0].max()-s.x0)/s.r)+4;ny=int((V[:,1].max()-s.y0)/s.r)+4;s.Z,_,_=nt.raster_top(V,F,s.x0,s.y0,s.r,nx,ny)
    def P(s,a,b,e=0.): a,b,e=np.broadcast_arrays(np.asarray(a,float),np.asarray(b,float),np.asarray(e,float));q=np.stack([a,b,s.H+(s.sp/2-abs(b))*s.tn+e],-1);return xf(q.reshape(-1,3),s.R).reshape(q.shape)
    def e(s,a,b):
        q=s.P(a,b);iy=np.clip(((q[...,1]-s.y0)/s.r).astype(int),0,s.Z.shape[0]-1);ix=np.clip(((q[...,0]-s.x0)/s.r).astype(int),0,s.Z.shape[1]-1);return s.Z[iy,ix]-q[...,2]
    def free(s,a,b,ra,rb,hi=.56,lo=.03):
        A,Bq=np.meshgrid(np.linspace(a-ra,a+ra,int(ra/.07)+2),np.linspace(b-rb,b+rb,int(rb/.07)+2));e=s.e(A,Bq);return bool(e.max()<hi and e.min()>lo)
def vent(m,Q,w,ht,e0,trim,tn):
    """三角の換気窓: 鎧板と白い縁、雪の載った小屋根。Q(u,v,z): u=棟方向, v=棟へ向かう水平距離, z=屋根面の足元からの高さ"""
    L,R_,T=Q(-w,0,.05),Q(w,0,.05),Q(0,0,e0+ht);n=np.cross(R_-L,T-L);f=1 if n@(Q(0,-1,0)-Q(0,0,0))>0 else -1;m.poly(np.array([L,R_,T][::f]),'timber_tar')
    for k in range(4):
        z=e0+ht*(.08+.20*k);u=w*(1-(z-.05)/(e0+ht-.05))-.05
        if u>.06: m.cyl(Q(-u,-.03,z),Q(u,-.03,z),.030,trim,n=4)
    for s in(-1,1): m.cyl(Q(s*w*1.05,-.05,.05),Q(0,-.05,e0+ht+.02),.040,trim,n=5)
    bk=(e0+ht)/tn+.10
    for s in(-1,1):
        q=[Q(s*(w+.12),-.16,.04),Q(s*(w+.12),.12,.04),Q(0,bk,e0+ht+.04),Q(0,-.16,e0+ht+.04)];n=np.cross(q[1]-q[0],q[2]-q[0]);q=q if n[2]>0 else q[::-1];slab(m,np.array(q),.05,'timber_tar',trim)
    t=np.linspace(-1,1,13);G_=[];ro=lambda s_:1-(np.sqrt(s_*s_+.05)-.2236)/(np.sqrt(1.05)-.2236)   # 雪: 小屋根をまたぐ低い丸い盛り。裾は屋根の雪へ続く
    for v,X,f in((-.22,w+.10,.0),(-.20,w+.13,.55),(-.12,w+.17,.9),(.06,w+.16,.62),(.22*bk,w+.30,.90),(.45*bk,w+.40,1.),(.70*bk,w+.40,.94),(bk,w+.34,.86),(bk+.25,w+.22,.45),(bk+.45,w*.7,.0)):
        base=v*tn if v>0 else 0.;top=e0+ht+.13;zz=np.array([(base+e0-.09+(max(top-base-e0,0)+.09)*ro(abs(u))*f if v>.05 else max(-.03, .03+(e0+ht)*max(0,1-abs(u)*X/(w+.12))+.11*f*np.sqrt(max(1-u**4,0)))) for u in t]);G_.append([Q(u*X,v,z) for u,z in zip(t,zz)])
    G_=np.array(G_);n=np.cross(G_[4,6]-G_[3,6],G_[3,8]-G_[3,6]);m.grid(G_ if n[2]>0 else G_[:,::-1],'snow_fine')
def roof_dress(h,seed,sides=(-1,1),nv=None,trim='trim_cream',guard=True,vents=True):
    """空いている屋根面へ: 三角の換気窓を0〜3個、軒の雪止め(上手に雪だまり)。場所は屋根の地図で確かめてから置く"""
    M_=RoofMap(h);r=np.random.default_rng(seed+4100);m=MB(seed);sp,ln,tn=M_.sp,M_.ln,M_.tn;out=[]
    for sg in sides:
        k=int(r.choice([0,1,2,3],p=[.30,.28,.27,.15])) if nv is None else nv;b=sg*sp/2*r.uniform(.40,.56);w=float(r.uniform(.34,.46)) if sp>7 else .30;ht=w*r.uniform(.85,1.05)
        for a in (np.linspace(-1,1,k+2)[1:-1]*ln*.5 if k else []):
            for da in(0,.5,-.5,.95,-.95):
                if vents and M_.free(a+da,b-sg*.12,w+.22,.55):
                    a_=a+da;e0=float(np.median(M_.e(np.array([a_-w,a_,a_+w]),np.full(3,b))));vent(m,lambda u,v,z:M_.P(a_+u,b-sg*v,z-v*tn),w,ht,min(e0,.30),trim,tn);out.append((sg,round(a_,2),round(b,2)));break
        if guard and (r.random()<.55 or nv):
            b=sg*(sp/2-.62);A=np.arange(-ln/2+.3,ln/2-.29,.12);e=M_.e(A,np.full(len(A),b));ok=(e>.05)&(e<.60);i=np.flatnonzero(np.diff(np.concatenate([[0],ok.astype(int),[0]])))
            for i0,i1 in zip(i[::2],i[1::2]):
                a0,a1=A[i0]+.05,A[i1-1]-.05
                if a1-a0<1.5: continue
                h0=float(np.median(e[i0:i1]))
                for z in(h0+.10,h0+.26): m.cyl(M_.P(a0-.08,b,z),M_.P(a1+.08,b,z),.028,'iron',n=6)
                for a in np.linspace(a0,a1,max(2,int(round((a1-a0)/1.25))+1)): m.cyl(M_.P(a,b,.0),M_.P(a,b,h0+.30),.026,'iron',n=5)
                t=np.linspace(a0-.05,a1+.05,max(8,int((a1-a0)/.3)));jt=np.interp(np.arange(len(t)),[0,1.5,len(t)-2.5,len(t)-1],[.45,1,1,.45])*r.uniform(.85,1.12,len(t));q=[(.40*np.cos(x),.17*np.sin(x)) for x in np.linspace(0,2*np.pi,11)[:-1]];m.sweep(M_.P(t,np.full(len(t),b-sg*.30),h0-.02),q,'snow_fine',scl=jt)   # 上手の雪だまり
    f=MB(seed);f.add(h['mesh']);f.add(m);h['mesh']=f.build();h['vents']=out;return h
def sculpt(h,seed,hip,n_bald=None,inner=(),force=()):
    """屋根雪の表情: 棟の下から軒まで続く浅い滑り落ちの帯(下地は出さない)・滑り割れの段・煙突まわりの融け・風の段。両斜面に入れる。inner: 隣の棟と谷を作る側の斜面。force: 帯を必ず付ける斜面。
    積雪メッシュの頂点を動かすだけなので三角は増えない。戻り: 斜面(±1)→滑落の有無"""
    from core import native as nt
    m=h['mesh'];V=m['V'].copy().astype(float);i=h['size'];w,d,H,rg,ax=i['w'],i['d'],i['H'],i['ridge'],i['axis'];sp,ln=(d,w) if ax=='x' else (w,d);tn=(rg-H)/(sp/2);r=np.random.default_rng(seed*31+7)
    sn=m['mats'].index('snow_fine');u=np.zeros(len(V),bool);u[m['F'][m['M']==sn].ravel()]=True
    A,Bv=(V[:,0],V[:,1]-d/2) if ax=='x' else (V[:,1]-d/2,-V[:,0]);run=sp/2-abs(Bv);run=np.minimum(run,ln/2-abs(A)) if hip>=.99 else run;zr=H+run*tn;th=V[:,2]-zr
    u&=(abs(A)<ln/2+.45)&(abs(Bv)<sp/2+np.where(Bv>0,-.05 if 1 in inner else .6,-.05 if -1 in inner else .6))&(th>-.25)&(th<.85)
    for M in h.get('pots',[]): q=np.asarray(M)[:3,3];u&=~((np.hypot(V[:,0]-q[0],V[:,1]-q[1])<.85)&(V[:,2]>q[2]-.35))   # 煙突の笠石の雪は動かさない
    P=np.stack([A,Bv],-1);dz=np.zeros(len(V));N1=nt.fbm(P,.42,2,seed=seed);N2=nt.fbm(P*[.45,1.],1.15,3,seed=seed+1);N3=nt.fbm(P*[1.,.2],.5,2,seed=seed+2)
    dz+=.05*N2-.009*np.cos(2*np.pi*abs(Bv)/.95)*(run>.25)
    q=(A*(.30 if seed%2 else -.30)+abs(Bv)*.80)/1.7+1.25*N2+.35*N1;q=q-np.floor(q);K=nt.fbm(np.stack([A*.32+17*(Bv>0),abs(Bv)*.40],-1),1.,2,seed=seed+8);dz+=.085*(q**1.4-ss(.86,1.,q)-.33)*ss(-.12,.18,K)*(run>.2)   # 風の段: 斜めに走る吹きだまりの段。まとまった所だけに出る
    # 重みで軒へずり下がった雪: 棟は薄く軒は厚い。流れに沿う滑り筋、けらばの角は不ぞろいに痩せる
    fl=1-np.clip(run/(sp/2),0,1);N4=nt.fbm(np.stack([A*1.7+.25*N1,abs(Bv)*.16+9*(Bv>0)],-1),1.,3,seed=seed+4);N5=nt.fbm(np.stack([A*.55+31*(Bv>0),abs(Bv)*.9],-1),1.,2,seed=seed+6);ek=np.clip(ln/2+.35-abs(A),0,9) if hip<.99 else np.full(len(V),9.)
    dz+=-.075+.17*fl**1.5+(.060 if hip<.99 else .018)*N4*ss(.10,.45,fl)-(.05+.16*np.clip(N5+.15,0,1))*np.exp(-ek/.30)+.07*N5*ss(.80,1.,fl);bald={};Z0=[];mb=MB(seed);bald_z=np.zeros(len(V),bool)
    PT=[]
    for M in h.get('pots',[]):
        q=np.asarray(M)[:3,3];pa,pb=(q[0],q[1]-d/2) if ax=='x' else (q[1]-d/2,-q[0])
        if abs(pa)<ln/2 and abs(pb)<sp/2: PT.append((pa,pb))
    for pa,pb in PT:   # 煙突の熱で融けたくぼみと、下手へ垂れた筋
        rr=np.hypot(A-pa,(Bv-pb)*1.15);dz-=.17*(1-np.clip((rr-.45)/.45,0,1)**2)*(rr<.9);sg=1 if pb>0 else -1;dn=(Bv-pb)*sg;dz-=.09*np.exp(-((A-pa-.12*N1)/.24)**2)*(dn>.3)*np.clip(1.6-dn/1.6,0,1)
    for sg in(-1,1):
        on=(Bv*sg>0);b=abs(Bv);n=0;k=2 if ln>9.5 else 1
        if sg in force or r.random()<(.55 if n_bald is None else n_bald):   # 滑り落ちの帯: 棟の少し下の弓なりの割れ目から軒まで。底に雪を残し、縁は丸い
            wd=r.uniform(1.2,max(1.5,min(2.8,ln*.34)));c0=r.uniform(-1,1)*max(0,ln/2-wd*.5-.5);tp=sp/2*r.uniform(.14,.30);ns=[a for a,b_ in PT if b_*sg>0 and abs(b_)<sp/2*.7]
            if ns: c0=ns[0]+r.choice([-1,1])*wd*.25;tp=max(tp,.35)
            tf=np.clip((b-tp)/(sp/2-tp),0,1);hw=wd/2*(.72+.28*tf**.8);e_=hw+.26*N1+.10*N2-abs(A-c0-.18*np.sin(b*1.1+seed));tq=b-tp-.42*((A-c0)/(wd/2))**2-.18*N1;q=np.minimum(e_,tq);w_=ss(0.,.17,q)*on*((hip<.99)|(run>.5));dz-=w_*(.150+.020*np.cos(2*np.pi*A/.55+3*N1));dz+=on*.040*np.exp(-((q+.13)/.13)**2)*(b>tp-.3);n+=1
        bald[sg]=n
        if r.random()<.72:   # 滑り割れ: 棟と平行な裂け目。下側の雪がわずかに盛り上がる
            y0=sp/2*r.uniform(.22,.55);a0,a1=sorted(r.uniform(-ln/2,ln/2,2));a0-=1.2;a1+=1.2;t=b-y0-.30*N3-.15*N1-.20*((A-(a0+a1)/2)/max(a1-a0,1))**2*4;z=on*ss(a0,a0+.8,A)*(1-ss(a1-.8,a1,A));dz+=z*(-.12*np.exp(-(t/.16)**2)+.06*np.exp(-((t-.42)/.28)**2))   # 両端は雪面へ消える
        if (n_bald!=0. and ln>6. and r.random()<.34) or ((n_bald==0. or hip>=.99) and sg<0):   # 雪下ろし: 棟から軒まで真っすぐ掻いた帯。底に薄い雪が残り、縁は切り立って両脇に寄せ雪
            c0=(ln*.24 if hip>=.99 else r.uniform(-.40,.40)*ln if n_bald!=0. else ln*.40);hw=r.uniform(.45,.70);e_=abs(A-c0-.05*np.sin(b*3.1+seed)-.10*N1)-hw;z=on&(b>sp/2*.10+.12*N1)&((hip<.99)|(ln/2-abs(A)>sp/2-b));dz[z]+=(-.135*(e_<0)*(1+.16*np.cos(2*np.pi*b/.52))+.075*np.exp(-((e_-.20)/.15)**2)*(e_>0))[z];h['trench']=(sg,c0,hw)
        for _ in range(int(r.integers(1,4))):   # 雪玉の転がり筋
            a0=r.uniform(-.44,.44)*ln;s0,s1=sp/2*r.uniform(.05,.35),sp/2*r.uniform(.55,.9);w_=r.normal(0,.10);t=A-a0-w_*(b-s0)-.10*np.sin(b*2.2+a0);z=on&(b>s0)&(b<s1);dz[z]-=(.12*np.exp(-(t/.12)**2))[z];q=(a0+w_*(s1-s0),sg*s1);R=.10+.09*r.random();hv=any(g==sg and x0-.6<q[0]<x1+.6 and s1>t0-.6 for g,x0,x1,t0 in Z0) or (hip>=.99 and sp/2-s1>ln/2-abs(q[0])-.3) or abs(q[0])>ln/2-.3;p=(q[0],q[1]+d/2) if ax=='x' else (-q[1],q[0]+d/2);None if hv else None
    h['bare']=Z0;nz_=V[:,2]+np.maximum(dz,-.165);keep=u&~bald_z&(th>.03);nz_=np.where(keep,np.maximum(nz_,np.minimum(zr+.075,V[:,2])),nz_);V[u,2]=nz_[u];f=MB(seed);f.add(dict(m,V=V.astype(np.float32)));f.add(mb);h['mesh']=f.build();return bald
def roof_bits(h,seed,hip,bald={}):
    """屋根の上の暮らしの道具(積雪後に足す): 煙突掃除の梯子・雪止め(上手に雪だまり)・風見・天窓"""
    i=h['size'];r=np.random.default_rng(seed+900);w,d,H,rg,ax=i['w'],i['d'],i['H'],i['ridge'],i['axis'];sp,ln=(d,w) if ax=='x' else (w,d);tn=(rg-H)/(sp/2);m=MB(seed);R=(trans(0,d/2,0) if ax=='x' else trans(0,d/2,0)@rotz(90))
    P=lambda a,b,e=0.:xf(np.array([a,b,H+(sp/2-abs(b))*tn+e]),R)   # a: 棟方向, b: 流れ方向
    sg=-1 if ax=='x' else r.choice([-1,1])
    HP=hip>=.99
    if r.random()<.7 or HP:   # 屋根梯子(棟へ鉤で掛け、雪に半分沈む)
        a=r.uniform(-.36,.36)*ln if not HP else .3;b0,b1=sg*(sp/2-.15),sg*(.05 if not HP else .55);[m.cyl(P(a+o,b0,.24),P(a+o,b1,.30),.032,'wood_mid',n=5) for o in(-.21,.21)];[m.cyl(P(a+o,b1,.30),P(a+o,-b1*5,.27),.022,'iron',n=5) for o in(-.21,.21)];n=int((sp/2)/.30);[m.cyl(P(a-.24,b0+(b1-b0)*(k+.5)/n,.29),P(a+.24,b0+(b1-b0)*(k+.5)/n,.29),.024,'wood_mid',n=5) for k in range(n)]
    if not hip and r.random()<.75:   # 風見(魚・鶏・船・矢)
        a=r.choice([-1,1])*(ln/2-.1);p=P(a,0,.0);m.cyl(p,p+[0,0,1.55],.022,'iron',n=5);m.sphere(p+[0,0,.75],.07,'gold_paint',7,5);k=int(r.integers(4));sh=[[(-.42,0),(-.2,.13),(.15,.12),(.32,.02),(.5,.16),(.5,-.14),(.32,-.02),(.15,-.10),(-.2,-.12)],[(x*.85,z*.85-.45) for x,z in COCK],[(-.45,.1),(-.3,-.1),(.3,-.1),(.45,.1),(.05,.1),(.3,.2),(.02,.55),(.0,.1)],[(-.5,0),(-.3,.12),(-.3,.03),(.25,.03),(.45,.14),(.45,-.14),(.25,-.03),(-.3,-.03),(-.3,-.12)]][k];m.extrude(sh[::-1] if k!=1 else sh,.025,pick(r,['iron','gold_paint','iron']),M=trans(*(p+[0,0,1.35]))@rotz(r.uniform(-60,60))@rotx(90))
    if (r.random()<.55 and not hip) or HP:   # 天窓: 桟入り。室内の弱い灯り
        a=r.uniform(-.3,.3)*ln if not HP else -1.25;b=(-sg if not HP else sg)*sp*.22 if ax=='x' else sg*sp*.24;t_=np.sign(b);U,W=(.36,.48);clash=[z for z in h.get('bare',[]) if z[0]==t_ and z[1]-.7<a<z[2]+.7];a=(clash[0][1]-1.1 if clash[0][1]-1.1>-ln/2+.8 else clash[0][2]+1.1) if clash else a;PT=[((q_[0],q_[1]-d/2) if ax=='x' else (q_[1]-d/2,-q_[0])) for q_ in (np.asarray(M_)[:3,3] for M_ in h.get('pots',[]))];a=next((c_ for c_ in sorted(np.linspace(-.36,.36,25)*ln,key=lambda c_:abs(c_-a)) if all(abs(c_-pa)>1.25 or abs(b-pb)>1.7 for pa,pb in PT)),a) if not HP else a;Q=lambda x,y,e:P(a+x,b+y*t_,e+.20);q=[Q(x,y,.36) for x,y in((-U,W),(U,W),(U,-W),(-U,-W))]
        nn=np.cross(q[1]-q[0],q[2]-q[0]);q=q if nn[2]>0 else q[::-1];up=np.array([0,0,1.]);[m.cyl(q[k],q[(k+1)%4],.055,'trim_dark',n=5) for k in range(4)];[m.quad(q[k]-up*.62,q[(k+1)%4]-up*.62,q[(k+1)%4],q[k],'trim_dark') for k in range(4)];h['lights'].append(LO.light_quad(*[v-up*.12 for v in q],spd='skylight',L=9.,p=.42));m.poly([v-up*.14 for v in q],'pane_dark')
        m.cyl(Q(0,-W,.37),Q(0,W,.37),.022,'trim_dark',n=4);[m.cyl(Q(-U,y,.37),Q(U,y,.37),.018,'trim_dark',n=4) for y in(-.16,.16)]
        m.sweep(np.array([Q(x,-W-.16,.34) for x in np.linspace(-U-.12,U+.12,6)]),[(-.14,-.1),(.14,-.1),(.10,.09),(-.10,.09)],'snow_fine')
    f=MB(seed);f.add(h['mesh']);f.add(m);h['mesh']=f.build();return h
def row_roof(h,seed,n,w):
    """切妻を並べた長屋(妻が正面)の屋根。間口ごとに、屋根面の実測から軒と棟の高さを決めて雪の表情・換気窓・雪止めを付ける"""
    from core import native as nt
    d=h['size']['d'];ps=[np.asarray(M,float) for M in h.get('pots',[])]
    for i in range(n):
        x=(i+.5-n/2)*w;S_=trans(-x,0,0);m=h['mesh'];V=m['V'].astype(float).copy();V[:,0]-=x;Z,_,_=nt.raster_top(V.astype(np.float32),m['F'],-w/2,1.,.1,int(w*10),int(d*10)-20);f=lambda u:float(np.median(np.concatenate([Z[:,int((w/2+s_*u)*10)] for s_ in(-1,1)])))
        u1,u2=w*.14,w*.36;tn=(f(u1)-f(u2))/(u2-u1);tn=float(np.clip(tn,.8,1.25));H=f(u2)-tn*(w/2-u2)-.27;inner=[sg for sg,e in((1,i==0),(-1,i==n-1)) if not e]
        q=dict(mesh=dict(m,V=V),size=dict(w=w,d=d,H=H,ridge=H+tn*w/2,axis='y'),pots=[S_@M for M in ps]);sculpt(q,seed+13*i,0.,inner=inner,force=(1,-1));q=roof_dress(q,seed+13*i,sides=(1,-1),nv=1+(i==0),guard=False);sg=1 if i%2 and i<n-1 else -1;M_=RoofMap(q);a=next((a for a in (np.array([.12,-.12,.24,-.24,.34,-.34])+.06*(i%2))*d if M_.free(a,sg*w*.24,.34,w*.17)),None)
        if a is not None:   # 煙突掃除の梯子: 棟へ鉤で掛け、雪に半分沈む
            m=MB(seed+i);P=lambda u,b,e:M_.P(a+u,sg*b,e);b0,b1=w*.42,.08;[m.cyl(P(o_,b0,.27),P(o_,b1,.31),.032,'wood_mid',n=5) for o_ in(-.21,.21)];[m.cyl(P(-.24,b0+(b1-b0)*(k_+.5)/8,.30),P(.24,b0+(b1-b0)*(k_+.5)/8,.30),.024,'wood_mid',n=5) for k_ in range(8)];[m.cyl(P(o_,b1,.31),P(o_,-.25,.28),.022,'iron',n=5) for o_ in(-.21,.21)];f=MB(seed);f.add(q['mesh']);f.add(m);q['mesh']=f.build()
        out=[sg for sg in(1,-1) if sg not in inner]
        if out: q=roof_dress(q,seed+13*i+5,sides=out,nv=0)
        V=q['mesh']['V'].astype(float).copy();V[:,0]+=x;h['mesh']=dict(q['mesh'],V=V.astype(np.float32))
    return h
def court_roof(h,seed):
    """コの字の長屋の奥棟(17×6.2m)の屋根にも、重みのついた雪・雪下ろしの帯・換気窓・雪止めを付ける。軒と棟の高さは屋根面の実測から決める"""
    from core import native as nt
    m=h['mesh'];V=m['V'].copy();V[:,1]-=8.6;Z,_,_=nt.raster_top(V,m['F'],-8.,.0,.1,160,62);z1,z2=float(np.median(Z[:,20:140][50])),float(np.median(Z[:,20:140][40]));tn=(z2-z1)/1.0;H=z1-tn*(6.2-5.05)-.27
    q=dict(mesh=dict(m,V=V),size=dict(w=17.,d=6.2,H=H,ridge=H+3.1*tn,axis='x'),pots=[]);sculpt(q,seed,0.);q=roof_dress(q,seed,nv=2);V=q['mesh']['V'].copy();V[:,1]+=8.6;h['mesh']=dict(q['mesh'],V=V);return h
def make(name,st,res):
    seed,kind,k=st;rng=np.random.default_rng(seed)
    h=dict(house=G.house,row=rowhouse,court=court,barn=barn)[kind](rng,snow_res=k.pop('snow_res',res),**k)
    ry=kind=='row' and k.get('axis','y')=='y'
    bald=sculpt(h,seed,k.get('hip',0.),force=(1,) if name=='cot_a' else ()) if h['size'].get('axis') and name not in('court','court_b') and not ry else {}
    if ry: h=row_roof(h,seed,k['n'],k.get('w',5.2))
    if kind=='house': h=roof_bits(h,seed,k.get('hip',0.),bald)
    if name in('court','court_b'): h=court_roof(h,seed)
    if ry: pass
    elif h['size'].get('axis') and name not in('court','court_b') and k.get('hip',0.)<.99: h=roof_dress(h,seed,trim=['trim_cream','trim_white','trim_dark'][seed%3],vents=name!='cot_d')   # cot_d は主カメラから屋根を真横に見るため、換気窓の雪が割れた板に見える
    elif k.get('hip',0.)>=.99: h=roof_dress(h,seed,nv=2)
    h=add_pots(h)
    h['lights']=lean_lights(h['lights'],seed)
    V=h['mesh']['V'];g=V[V[:,2]>.6];h['bbox']=(g[:,0].min(),g[:,0].max(),g[:,1].min(),g[:,1].max());h['top']=float(V[:,2].max());h['size']={q:h['size'][q] for q in('w','d','H','ridge','axis')};return h
def pin(P):
    """割り付けに使う外形は house_box.json(監査を通った配置)の値に固定する。屋根の飾りを変えても家の並びが動かない"""
    import json;J=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'house_box.json')))
    for n,h in P.items():
        if n in J: h['bbox']=tuple(J[n]['bbox']);h['top']=J[n]['top']
    return P
def load_all(res=.11,only=None,log=True):
    f=O.BUILD+'/town_houses.pkl';src=open(os.path.abspath(__file__),'rb').read();sg=open(G.__file__,'rb').read();sv=hashlib.md5(src+sg+str(res).encode()).hexdigest()
    if os.path.exists(f):
        q=pickle.load(open(f,'rb'))
        if q['key']==sv or os.environ.get('TOWN_KEEP'): return pin(q['h'])
    t=time.time();P={}
    for n,st in styles().items():
        P[n]=make(n,st,res)
        if log: print(n,len(P[n]['mesh']['F']),len(P[n]['lights']),[round(float(x),1) for x in P[n]['bbox']],round(P[n]['top'],1),round(time.time()-t,1),flush=True)
    pickle.dump(dict(key=sv,h=P),open(f,'wb'),4);return pin(P)
if __name__=='__main__': load_all()

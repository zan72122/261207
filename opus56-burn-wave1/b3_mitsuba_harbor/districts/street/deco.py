"""看板の文字・花綱・日除け・鎧戸・パンと売り子・灯りの束ね(street 専用)"""
import numpy as np
from core.mb import *
from core import out as O, grammar as G, native as nt, snow as S
PI=np.pi;LQ,LM,LS=O.Out.light_quad,O.Out.light_mesh,O.Out.light_sphere
_a=lambda cx,cy,rx,ry,a0,a1,n=7:[(cx+rx*np.cos(t),cy+ry*np.sin(t)) for t in np.radians(np.linspace(a0,a1,n))]
GL={'A':[[(0,0),(.32,1),(.64,0)],[(.13,.36),(.51,.36)]],'B':[[(0,0),(0,1)],[(0,1)]+_a(.27,.77,.25,.23,90,-90)+[(0,.54)],[(0,.54)]+_a(.29,.27,.29,.27,90,-90)+[(0,0)]],'E':[[(.52,1),(0,1),(0,0),(.52,0)],[(0,.52),(.42,.52)]],'I':[[(0,0),(0,1)]],'K':[[(0,0),(0,1)],[(.56,1),(0,.42)],[(.18,.60),(.58,0)]],
 'L':[[(0,1),(0,0),(.50,0)]],'M':[[(0,0),(0,1),(.36,.30),(.72,1),(.72,0)]],'N':[[(0,0),(0,1),(.60,0),(.60,1)]],'O':[_a(.36,.5,.36,.5,0,360,17)],'P':[[(0,0),(0,1)],[(0,1)]+_a(.28,.74,.27,.26,90,-90)+[(0,.48)]],'R':[[(0,0),(0,1)],[(0,1)]+_a(.28,.74,.27,.26,90,-90)+[(0,.48)],[(.25,.48),(.58,0)]],
 'S':[_a(.28,.75,.26,.25,40,270,8)+_a(.28,.25,.28,.25,90,-140,8)],'T':[[(0,1),(.64,1)],[(.32,1),(.32,0)]],'Y':[[(0,1),(.32,.50),(.64,1)],[(.32,.50),(.32,0)]],'H':[[(0,0),(0,1)],[(.58,0),(.58,1)],[(0,.52),(.58,.52)]]}
def text(m,M,s,h,mat='gold_paint',dep=.022,gap=.24,sw=.15):
    """中央揃えの立体文字。M: 面の中心、-Y が手前"""
    W=[max(x for st in GL[k] for x,_ in st) for k in s];L=(sum(W)+gap*(len(s)-1))*h;x=-L/2
    for k,w in zip(s,W):
        for st in GL[k]:
            for (a,b),(c,d) in zip(st[:-1],st[1:]): p=np.array([x+a*h,(b-.5)*h]);q=np.array([x+c*h,(d-.5)*h]);v=q-p;l=np.linalg.norm(v);m.box((0,0,0),(l+sw*h*.75,dep,sw*h),mat,M=M@trans((p[0]+q[0])/2,-dep/2,(p[1]+q[1])/2)@roty(-np.degrees(np.arctan2(v[1],v[0]))))
        x+=(w+gap)*h
    return L
def garland2(m,a,b,sag=.25,r=.062,dens=520,seed=1,L=None,bulb=.013,spd='tungsten',Lv=110,berry=True):
    """密な短い針葉の花綱: 芯は見えない。灯りは小さく、実は疎らに"""
    n=22;P=catenary(a,b,sag,n);ln=np.linalg.norm(np.diff(P,axis=0),axis=1).sum();rng=np.random.default_rng(seed);m.tube(P,r*.62*(1+.16*np.sin(np.arange(n)*2.1+seed)),'fir',n=7);k=int(ln*dens);t=rng.random(k);p=np.stack([np.interp(t,np.linspace(0,1,n),P[:,j]) for j in range(3)],-1);ax=nrm(np.asarray(b,float)-np.asarray(a,float));u=nrm(np.cross(ax,[0,0,1.]));w=np.cross(u,ax);th=rng.uniform(0,2*PI,k);o=np.cos(th)[:,None]*u+np.sin(th)[:,None]*w
    d=nrm(o*.62+ax*rng.choice([-1,1],k)[:,None]*.75+rng.normal(0,.16,(k,3)))*(r*rng.uniform(.60,.92,k))[:,None];q=p+o*r*.45;e=nrm(np.cross(d,o))*.0042;V=np.stack([q-e,q+e,q+d],1).reshape(-1,3);F=np.arange(3*k).reshape(-1,3);m.raw(V,np.concatenate([F,F[:,[0,2,1]]]),'fir',smooth=False)
    if berry:
        for t in np.linspace(.08,.92,max(3,int(ln*3.5))):
            c=np.array([np.interp(t,np.linspace(0,1,n),P[:,j]) for j in range(3)]);[m.sphere(c+u*rng.uniform(-.045,.045)+w*rng.uniform(-.05,.0)+ax*rng.normal(0,.02),.013,'berry',7,5) for _ in range(3)]
    for t in np.linspace(.03,.97,max(3,int(ln*4.5))): c=np.array([np.interp(t,np.linspace(0,1,n),P[:,j]) for j in range(3)]);m.sphere(c+[0,0,r*.62],(.055,.036,.018),'snow_fine',8,4)
    if L is not None:
        from parts import bulbs
        q=np.linspace(.04,.96,max(4,int(ln*4)));L.append(LM(bulbs(np.stack([np.interp(q,np.linspace(0,1,n),P[:,j]) for j in range(3)],-1)+u*r*.9*np.where(np.arange(len(q))%2,1,-1)[:,None]-[0,0,.012],bulb),spd=spd,L=Lv))
def bow(m,p,s=.10,mat='cloth_red'):
    A=trans(*p)
    for e in(-1,1): m.sphere((e*s*.62,-.02,.01),(s*.62,s*.22,s*.36),mat,12,8,M=A@roty(e*14));m.box((e*s*.30,-.02,-s*1.0),(s*.34,.010,s*1.5),mat,M=A@roty(-e*9))
    m.sphere((0,-.035,0),s*.24,mat,9,6,M=A)
def awn2(c,M,w,mat,seed,snowf,wall=.14,d=.72):
    """縞の日除け。支え棒は壁(+wall 奥)の受け金具まで届く"""
    n=int(w/.22);X=np.linspace(-w/2,w/2,n+1)
    for i in range(n):
        q=mat if i%2 else 'sailcloth';P=[(X[i],-.02,0),(X[i],-d,-.34),(X[i+1],-d,-.34),(X[i+1],-.02,0)];P2=[(X[i],-d,-.34),(X[i],-d,-.49),((X[i]+X[i+1])/2,-d,-.545),(X[i+1],-d,-.49),(X[i+1],-d,-.34)]
        for Q in(P,P2): V=xf(np.array(Q,float),M);c.m.poly(V,q,r=.5);c.m.poly(V[::-1],q,r=.5)
    for s in(-1,1): c.m.cyl(xf(np.array([s*(w/2-.02),wall,-.80]),M),xf(np.array([s*(w/2-.02),-d,-.335]),M),.012,'iron',n=7);c.m.box((s*(w/2-.02),wall-.01,-.80),(.07,.035,.13),'iron',M=M,bevel=.006);c.m.sphere((s*(w/2-.02),-d-.01,-.335),.022,'brass',8,6,M=M)
    c.m.cyl(xf(np.array([-w/2,-d,-.335]),M),xf(np.array([w/2,-d,-.335]),M),.011,'iron',n=6);snowf(c.m,M@trans(0,0,.012),w,d,seed)
def shutters2(m,M,w,h,sw,mat,rng):
    """羽根板の鎧戸を左右一対。壁から3cm離し、蝶番と止め金を付ける"""
    t=.055
    for sx in(-1,1):
        A=M@trans(sx*(w/2+t*1.6+.012),-.045,0)@rotz(-sx*rng.uniform(5,13))@trans(sx*sw/2,-.012,0);H=h+t
        for e in(-1,1): m.box((e*(sw/2-.035),0,0),(.07,.042,H),mat,M=A,bevel=.004)
        for z in(-H/2+.045,0,H/2-.045): m.box((0,0,z),(sw-.13,.040,.085),mat,M=A)
        for k in(0,1):
            z0,z1=((-H/2+.09,-.045),(.045,H/2-.09))[k];pt=.062 if LOD>.5 else .12;n=max(3,int((z1-z0)/pt))
            for i in range(n): m.box((0,0,0),(sw-.135,.010,pt),mat,M=A@trans(0,0,z0+(z1-z0)*(i+.5)/n)@rotx(-38),skip='-x+x')
        for z in(-H*.36,H*.36): m.box((-sx*(sw/2-.05),-.026,z),(.14,.010,.028),'iron',M=A)
def bracket2(m,M,emblem,L,old):
    """吊り看板。本・杯は絵柄を彫った板、ほかは従来の輪"""
    old(m,M,emblem if emblem not in('book','cup') else '',L);B=M@trans(0,-L+.28,-.42);g='gold_paint'
    for e in(-1,1):
        C=B@rotz(90*e)@trans(0,-.034,0)
        if emblem=='book':
            for s in(-1,1): m.poly(xf(np.array([(0,0,-.13),(s*.185,-.0,-.165),(s*.185,0,.115),(0,0,.15)][::s]),C),'door_red');V=xf(np.array([(0,-.008,-.10),(s*.165,-.004,-.135),(s*.165,-.004,.105),(0,-.008,.14)][::s]),C);m.poly(V,'cloth_cream');[m.box((s*.085,-.013,.085-.040*i-s*0),(.115,.005,.012),'trim_dark',M=C@roty(s*9)) for i in range(5)]
            m.box((0,-.012,.01),(.012,.012,.27),g,M=C);m.box((.03,-.016,-.16),(.022,.006,.10),'cloth_red',M=C)
        elif emblem=='cup':
            m.poly(xf(np.array([(-.13,-.004,.06),(-.085,-.004,-.13),(.085,-.004,-.13),(.13,-.004,.06)]),C),g);m.tube(xf(np.array([(.115+.055*np.cos(t),-.006,-.02+.055*np.sin(t)) for t in np.linspace(-1.9,1.7,9)]),C),.011,g,n=6);m.box((0,-.006,-.155),(.24,.010,.022),g,M=C)
            for x in(-.05,.0,.05): m.tube(xf(np.array([(x+.012*np.sin(t*4),-.006,.09+.11*t) for t in np.linspace(0,1,7)]),C),.006,'cloth_cream',n=5)
# ------------------------------------------------ パンと売り子
LOD=1.
class _Q:
    def __init__(s,m): s.m=m;s.box=m.box;s.tube=m.tube;s.sweep=m.sweep
    def sphere(s,c,r,mat,nu,nv,M=None): s.m.sphere(c,r,mat,max(6,int(nu*LOD+.5)),max(4,int(nv*LOD+.5)),M=M)
    def lathe(s,p,n,mat,M=None,**k): s.m.lathe(p,max(8,int(n*LOD+.5)),mat,M=M,**k)
def bread(m,A,k,s,rng):
    """k: 0 山形食パン 1 切れ目の丸パン 2 バゲット 3 三日月 4 小丸の山 5 編みパン 6 タルト 7 苺の菓子。s=半幅"""
    b,cr,fl='street_bread','street_crumb','street_flour';m=_Q(m)
    if k==0:
        m.box((0,0,s*.52),(s*2.,s*1.1,s*1.0),b,M=A,bevel=s*.16);[m.sphere((dx*s,0,s*1.05),(s*.40,s*.56,s*.42),'street_crust',12,8,M=A) for dx in(-.62,0,.62)]
    elif k==1:
        m.sphere((0,0,s*.52),(s,s*.96,s*.62),b,18,11,M=A);m.sphere((0,0,s*.60),(s*.80,s*.78,s*.60),'street_crust',16,9,M=A)
        for a in(35,125): m.sphere((0,0,s*.62),(s*.70,s*.085,s*.62),cr,12,8,M=A@rotz(a))
        m.sphere((s*.1,s*.05,s*.66),(s*.42,s*.4,s*.57),fl,12,7,M=A)
    elif k==2:
        m.sphere((0,0,s*.30),(s*2.3,s*.42,s*.36),b,20,9,M=A);[m.sphere((dx*s,0,s*.36),(s*.30,s*.10,s*.33),cr,9,6,M=A@trans(0,0,0)@trans(dx*s*.0,0,0)@rotz(0)) for dx in(-1.35,-.68,0,.68,1.35)]
    elif k==3:
        t=np.linspace(-1.25,1.25,15);P=np.stack([s*.95*np.sin(t),s*.75*(1-np.cos(t)),0*t+s*.36],-1);m.sweep(xf(P,A),circ_(10),'street_crust',scl=s*.40*np.cos(t*.98)**.8*(1+.16*np.abs(np.sin(t*5.2)))+.002)
    elif k==4: [m.sphere((dx*s,dy*s,s*.32+dz*s),s*rng.uniform(.33,.40),b if j%3 else 'street_crust',11,7,M=A) for j,(dx,dy,dz) in enumerate(((-.62,-.4,0),(0,-.45,0),(.62,-.4,0),(-.35,.25,0),(.35,.25,0),(-.3,-.15,.5),(.3,-.18,.5),(0,.05,.92)))]
    elif k==5:
        t=np.linspace(0,1,26)
        for ph in(0,2.09,4.19): m.tube(xf(np.stack([(t-.5)*s*3.4,s*.30*np.sin(t*15+ph),s*.34+s*.17*np.cos(t*15+ph)],-1),A),s*.27*np.sin(PI*np.clip(t,.06,.94))**.5,'street_crust' if ph else b,n=8)
    elif k==6: m.lathe([(s*.82,0),(s*1.02,s*.38),(s*.94,s*.40),(s*.90,s*.28),(0,s*.30)],18,'street_crust',M=A);[m.sphere((s*q*np.cos(a),s*q*np.sin(a),s*.36),s*.15,'berry',8,5,M=A) for q,nn in((.70,9),(.36,5),(0,1)) for a in np.linspace(0,2*PI,nn+1)[:-1]]
    else: m.lathe([(s*.9,0),(s*.92,s*1.0),(s*.85,s*1.08),(0,s*1.10)],18,'street_icing',M=A);m.lathe([(s*.93,s*.34),(s*.935,s*.52),(s*.93,s*.54)],18,'berry',M=A,caps=False);[m.sphere((s*.62*np.cos(a),s*.62*np.sin(a),s*1.16),s*.13,'berry',8,5,M=A) for a in np.linspace(0,2*PI,8)[:-1]]
circ_=lambda n:np.stack([np.cos(np.linspace(0,2*PI,n,endpoint=False)),np.sin(np.linspace(0,2*PI,n,endpoint=False))],-1)
def basket(m,A,r,h,rng,kind=None):
    """編み籠にパンの山"""
    n=20;z=np.linspace(0,h,6);a=np.linspace(0,2*PI,n+1);R=r*(.78+.24*z/h);V=np.stack([np.stack([R*(1+.035*np.where((np.arange(n+1)[i]+np.arange(6))%2,1,-1))*np.cos(a[i]),R*(1+.035*np.where((i+np.arange(6))%2,1,-1))*np.sin(a[i]),z],-1) for i in range(n+1)]);V[-1]=V[0];m.grid(V,'hay',M=A,smooth=False);m.tube(xf(np.stack([r*1.03*np.cos(a[:-1]),r*1.03*np.sin(a[:-1]),0*a[:-1]+h],-1),A),.012,'rope',n=6,closed=True);m.lathe([(0,h*.72),(r*.98,h*.70)],14,'cloth_cream',M=A,caps=False);m.lathe([(r*.98,h*.70),(0,h*.72)],14,'cloth_cream',M=A,caps=False)
    k=int(rng.integers(3)) if kind is None else kind
    if k==0:
        for i in range(7): b=rng.uniform(0,2*PI);B=A@trans(r*.35*np.cos(b),r*.35*np.sin(b),h*.45)@rotz(rng.uniform(0,360))@roty(-rng.uniform(58,80));m.sphere((r*1.1,0,0),(r*1.5,r*.20,r*.18),'street_bread' if i%2 else 'street_crust',14,8,M=B)
    else:
        for i in range(12): b=i*2.4;q=r*.68*np.sqrt((i%7)/7);m.sphere((q*np.cos(b),q*np.sin(b),h*.86+(.0 if i<7 else r*.42)),(r*.33,r*.31,r*.25),'street_bread' if i%3 else 'street_crust',11,7,M=A)
def seller(m,A,h=1.62):
    """売り子: 青い服と白い前掛け、頭巾、丸いパンの籠を抱える。-Y を向く"""
    B=A@scale(h/1.62);m.lathe([(.27,0),(.25,.30),(.19,.80),(.135,1.00),(.150,1.12),(.175,1.27),(.155,1.36),(.06,1.42),(.045,1.46)],20,'cloth_blue',M=B@scale(1.08,.92,1),caps=False)
    a=np.linspace(-1.15,1.15,9)-PI/2;z=np.array([.12,.45,.80,1.00,1.13,1.24]);R=np.array([.268,.238,.198,.143,.158,.172]);V=np.stack([np.stack([R*1.10*np.cos(q)*(1 if True else 1),R*.96*np.sin(q),z],-1) for q in a]);m.grid(V,'cloth_cream',M=B)
    for s in(-1,1): m.tube(xf(np.array([(s*.165,0,1.30),(s*.235,-.05,1.12),(s*.20,-.20,1.02),(s*.12,-.30,1.05)]),B),[.058,.052,.044,.036],'cloth_blue',n=10);m.sphere((s*.105,-.315,1.055),(.032,.042,.03),'street_skin',10,7,M=B)
    m.cyl(xf(np.array([0,0,1.42]),B),xf(np.array([0,-.005,1.50]),B),.042,'street_skin',n=12);m.sphere((0,-.012,1.565),(.078,.088,.104),'street_skin',22,16,M=B);m.sphere((0,.022,1.600),(.090,.094,.098),'wood_mid',18,12,M=B);m.sphere((0,.10,1.56),.048,'wood_mid',12,8,M=B)
    m.sphere((0,.020,1.628),(.098,.098,.085),'cloth_cream',18,9,M=B);m.lathe([(.094,1.602),(.104,1.606),(.104,1.622),(.094,1.628)],20,'cloth_cream',M=B@trans(0,.012,0),caps=False)
    for s in(-1,1): m.sphere((s*.029,-.092,1.578),(.0105,.006,.0075),'trim_dark',9,6,M=B);m.box((s*.030,-.093,1.597),(.026,.006,.004),'wood_mid',M=B@roty(0));m.sphere((s*.045,-.078,1.548),(.016,.010,.012),'street_blush',9,6,M=B)
    m.sphere((0,-.102,1.558),(.0085,.012,.013),'street_skin',9,6,M=B);m.sphere((0,-.095,1.529),(.019,.006,.0055),'street_blush',10,6,M=B);basket(m,B@trans(0,-.36,.99),.155,.11,np.random.default_rng(3),1)
# ------------------------------------------------ 窓明かりの束ね
def bake(L,rng,split=True,off=.30,scale_=1.):
    """窓明かり(L<40)を家ごとに焼き込む: 窓ごとに消灯か点灯を決め、上は明るく下は暗い2段に割り、正面/それ以外×3段の輝度の網目へ束ねる。値は中央値4前後"""
    out=[];B={};st={}
    for l in L:
        if l['kind']!='mesh' or l['L']>=40 or l['spd']=='gas': out.append(l);continue
        g=l['group'] or id(l);V=np.asarray(l['V'],float);F=np.asarray(l['F'])
        if g not in st: u=rng.random();st[g]=0 if u<off else 1 if u<off+.22 else 2 if u<off+.50 else 3
        k=st[g]
        if k==0: continue
        n=np.cross(V[F[0,1]]-V[F[0,0]],V[F[0,2]]-V[F[0,0]]);fr=n[1]<-.6*np.linalg.norm(n) if split else True;pane=len(V)==4 and len(F)==2
        def put(tag,V,F): b=B.setdefault((bool(fr),tag),[[],[],0]);b[0].append(V);b[1].append(np.asarray(F)+b[2]);b[2]+=len(V)
        if not pane: put('c',V,F);continue
        hi,lo=(('c','c'),('b','a'),('d','b'))[k-1] if fr else (('a','a'),('b','b'),('d','b'))[k-1];t=rng.uniform(.38,.55);q0=V[0]+(V[3]-V[0])*t;q1=V[1]+(V[2]-V[1])*t
        if hi==lo: put(hi,V,F)
        else: put(lo,np.array([V[0],V[1],q1,q0]),F);put(hi,np.array([q0,q1,V[2],V[3]]),F)
    lv=dict(a=(2.2,'window_dim'),b=(4.3,'window'),c=(1.25,'window_dim'),d=(7.2,'window'))
    for (fr,t),(V,F,_) in B.items(): out.append(dict(kind='mesh',V=np.concatenate(V).astype(np.float32),F=np.concatenate(F).astype(np.uint32),spd=lv[t][1],L=lv[t][0]*scale_,p=1.,group=0))
    return out

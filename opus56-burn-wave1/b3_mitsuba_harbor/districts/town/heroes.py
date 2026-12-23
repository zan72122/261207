"""各セクターの目玉: 市庁舎(T1) / 丘の館と温室(T2) / 風車(T4) / 玉葱屋根の礼拝堂(T5)。原点=正面中央の足元、正面 -Y。"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import numpy as np, pickle, hashlib
from core.mb import *
from core import out as O, grammar as G, snow as S, native as nt
from core.grammar import slab, window, lamp
import houses as HS, church as CH, props as PR
from church import arch, P3, lancet, clock, pinnacle, K
LO=O.Out
class _C: pass
def ctx(c): k=_C();k.m=c.m;k.L=c.L;k.rng=c.rng;return k
def ring(m,r0,r1,z,mat,n=8,M=None): m.lathe([(r0,z),(r1,z+.12),(r1,z+.28),(r0,z+.34)],n,mat,M=M)
def cupola(c,M,r=1.15,z=0.,h=3.2,spire=3.4,mat='town_verdigris',L=260.,onion=True):
    """八角の灯り塔: 開口のある鐘楼＋玉葱/釣鐘形の屋根"""
    m=c.m;A=M@trans(0,0,z)@rotz(22.5);m.lathe([(r*1.1,0),(r*1.1,.8)],8,'trim_cream',M=A,smooth=False);ring(m,r*1.05,r*1.32,.75,'trim_cream',8,A)
    for k in range(8): a=k*np.pi/4;m.box((r*np.cos(a),r*np.sin(a),1.1+h*.375),(.17,.17,h*.83),'trim_cream',M=A@I4());
    for k in range(8):
        B=M@trans(0,0,z)@rotz(k*45)@trans(0,-r*np.cos(np.pi/8),0);a=arch(r*.62,h*.45,6,.62,z=1.1);m.sweep(xf(P3(a,0),B),[(-.05,-.06),(.05,-.06),(.05,.06),(-.05,.06)],'trim_cream',smooth=False,up=B[:3,1])
    zt=1.1+h*.75;ring(m,r,r*1.35,zt,'trim_cream',8,A);p=[(r*1.30,zt+.3),(r*1.05,zt+.6),(r*.80,zt+.95),(r*.95,zt+1.35),(r*1.0,zt+1.7),(r*.78,zt+2.15),(r*.40,zt+2.6),(r*.16,zt+3.1),(.05,zt+spire+.6)] if onion else [(r*1.35,zt+.3),(r*.7,zt+1.1),(r*.3,zt+2.2),(.05,zt+spire)]
    m.lathe(p,8 if not onion else 16,mat,M=A,smooth=onion);tip=p[-1][1];m.cyl(xf(np.array([0,0,tip-.2]),A),xf(np.array([0,0,tip+1.4]),A),.03,'iron',n=5);m.sphere(xf(np.array([0,0,tip+.12]),A),.14,'gold',8,6);m.extrude([(0,0),(.7,.12),(.55,.28),(.7,.46),(0,.5)],.03,'gold',M=A@trans(0,0,tip+.8)@rotx(90))
    m.lathe([(.38,0),(.30,.1),(.22,.4),(.05,.5)],10,'brass',M=A@trans(0,0,1.5+h*.25));fl=MB(2);fl.poly([(.62*r*np.cos(x),-.62*r*np.sin(x),zt-.06) for x in np.linspace(0,2*np.pi,13)[:-1]],'x');fg=MB(3)   # 明かりの主役は天井の下向きの灯り(外から直接は見えない)。見えるのは鉄枠の小さな角灯だけ
    for x in(-.36,.36):
        fg.lathe([(.001,1.20),(.060,1.21),(.075,1.30),(.045,1.42),(.001,1.47)],8,'x',M=trans(x,0,0));m.lathe([(.11,1.06),(.11,1.12),(.085,1.16)],8,'iron',M=A@trans(x,0,0));m.lathe([(.12,1.50),(.05,1.60),(.012,1.68)],8,'iron',M=A@trans(x,0,0));[m.cyl(xf(np.array([x+.095*np.cos(e),.095*np.sin(e),1.12]),A),xf(np.array([x+.105*np.cos(e),.105*np.sin(e),1.52]),A),.010,'iron',n=4) for e in np.arange(6)*np.pi/3]
    [c.L.append(LO.light_mesh(dict(q_,V=xf(q_['V'].astype(float),A).astype(np.float32)),spd=sp_,L=l_)) for q_,sp_,l_ in((fl.build(),'oil',L*.22),(fg.build(),'oil',9.))];return z+tip+1.4
def townhall(rng,res=.12):
    """市庁舎: 煉瓦の段状破風、正面の尖頭アーケード、棟の灯り塔と大時計、二階の露台、電飾"""
    def ex(c,i):
        m=c.m;w=i['w'];b=.35
        # 正面中央の張り出し破風
        bw=4.6;zt=i['H']+3.3;bh=i['H']
        fw=np.array([(-bw/2,3.3),(bw/2,3.3),(bw/2,bh+.6),(0,zt+.3),(-bw/2,bh+.6)]);m.poly(P3(fw,-.9),'brick',uv=fw)
        for s in(-1,1): q=np.array([(s*bw/2,-.9,3.3),(s*bw/2,0.02,3.3),(s*bw/2,2.4,bh+.6),(s*bw/2,-.9,bh+.6)]);m.poly(q[::s],'brick');slab(m,np.array([(s*(bw/2+.12),-1.08,bh+.52),(s*(bw/2+.12),3.6,bh+.52),(0,4.4,zt+.42),(0,-1.08,zt+.42)][::s],float),.14,i['st']['roof'],'trim_cream')
        n=5
        for k in range(n): ww=bw*(1-k/n)+.2;z=bh+.4+(zt-bh)*(k+.5)/n;m.box((0,-.98,z),(ww,.22,(zt-bh)/n+.02),'brick');[m.box((e*(ww/2-.1),-.98,z+(zt-bh)/n/2+.05),(.34,.34,.10),'trim_cream') for e in(-1,1)]
        m.box((0,-.98,zt+.75),(.5,.3,.9),'brick');m.box((0,-.98,zt+1.25),(.64,.42,.1),'trim_cream')
        for x in(-1.45,0,1.45): window(c,trans(x,-.9,4.9),.95,1.9,i['st'],lit=.95,L=20.,mull=(2,4),item=False)
        clock(CHx(c),trans(0,-1.08,bh+1.05),.85)
        # アーケード
        for k in range(5):
            x=-4.8+k*2.4;A=trans(x,-1.7,.0);a=arch(1.75,1.75,8,.62,z=.2);H=3.35;q=np.array([(-1.2,.0),(1.2,.0),(1.2,H),(-1.2,H)]);base=np.concatenate([[(-1.2,0.0),(-.875,0.0)],a[1:-1],[(.875,0.0),(1.2,0.0),(1.2,H),(-1.2,H)]]);
            for y,f in((0,False),(.3,True)): m.poly(xf(P3(base,y),A),'ashlar',flip=f)
            m.grid(xf(np.stack([P3(a,0),P3(a,.3)],1),A),'ashlar',smooth=False);c.L.append(LO.light_sphere(xf(np.array([0,.9,2.35]),A),.085,spd='gas',L=420.))
        for s in(-1,1): m.box((s*6.0,-.75,H/2),(.3,2.0,H),'ashlar')
        m.box((0,-.85,H+.05),(12.4,2.1,.18),'trim_cream');[m.box((x,-1.78,H+.55),(.07,.07,.85),'trim_cream') for x in np.arange(-6,6.01,.3)];m.box((0,-1.78,H+1.0),(12.3,.12,.1),'trim_cream')
        m.box((0,-1.3,-1.2),(13.,3.4,2.6),'ashlar');[m.box((0,-3.1-.36*k,.0-.17*k-.4),(5.+.6*k,.4,.8),'ashlar') for k in range(3)]
        c.L.append(LO.light_mesh(HS.beads([(-6.1,-1.9,H+.95),(6.1,-1.9,H+.95)],.04,.4),spd='tungsten',L=90.,p=1.))
        for s in(-1,1): m.tube([(s*2.6,-1.9,H+1),(s*2.8,-2.9,H+2.6)],.035,'iron',n=5);V=np.array([[(s*2.62+s*.2*u,-2.0-.9*u+.08*np.sin(v*7)*1,H+1.2+1.4*u-1.3*v*(1-.2*u)) for v in np.linspace(0,1,6)] for u in np.linspace(0,1,6)]);m.grid(V,'cloth_red' if s<0 else 'cloth_blue');m.grid(V[::-1]+[0,.01,0],'cloth_red' if s<0 else 'cloth_blue')
        r=i['ridge'];m.box((0,i['d']/2,r-.95),(2.5,2.5,4.7),'brick');m.box((0,i['d']/2,r+.55),(2.68,2.68,.14),'trim_cream');m.box((-1.27,i['d']/2,r-.05),(.05,.9,.75),'pane_dark');m.box((0,i['d']/2,r+1.45),(2.9,2.9,.2),'trim_cream');cupola(c,trans(0,i['d']/2,r+1.5),1.12,h=3.0,spire=3.2)
    return G.house(rng,w=15.,d=10.5,floors=2,fh=(3.4,3.1),wall='brick',wall0='ashlar',trim='trim_cream',roof='slate',axis='x',stepped=True,pitch=47,dormers=2,chim=2,ground='window',lit=.8,shutters=None,extra=ex,snow_res=res)
def valley(h):
    """市庁舎の屋根の谷(張り出し破風と主屋根の取り合い、灯り塔の根元)に詰まった雪。縁は丸く、瓦の黒いぎざぎざを残さない"""
    i=h['size'];tn=np.tan(np.radians(47));bh=i['H'];m=MB(7);n=26;u=np.linspace(0,1,n)
    for s in(-1,1):
        x=s*2.42*(1.04-u*1.0);zg=bh+.52+3.2*(1-abs(x)/2.42);y=(zg-i['H'])/tn+.02;P=np.stack([x,y,zg+.16],-1);w=.50+.16*nt.fbm(np.stack([u*5+s*9,u*0],-1),1.,2,seed=3)
        a=np.linspace(0,2*np.pi,13)[:-1];m.sweep(P,[(1.05*np.cos(t),.62*np.sin(t)) for t in a],'snow_fine',scl=w*np.interp(u,[0,.06,.9,1],[.55,1,1,.8]))
    c=np.array([0,i['d']/2]);R=1.25   # 塔の根元: 四辺の吹きだまり
    a=np.linspace(0,2*np.pi,57)[:-1];sq=(abs(np.cos(a))**6+abs(np.sin(a))**6)**(-1/6);q=c+(R+.06)*sq[:,None]*np.stack([np.cos(a),np.sin(a)],-1);z=i['ridge']-abs(q[:,1]-c[1])*tn+.09-.42*np.exp(-(np.minimum(a,2*np.pi-a)/.62)**4)   # 角の丸い一周。右の面(煙突の側)は下の吹きだまりに任せて沈める
    m.sweep(np.stack([q[:,0],q[:,1],z],-1),[(.40*np.cos(x),.34*np.sin(x)) for x in np.linspace(0,2*np.pi,11)[:-1]],'snow_fine',scl=.92+.30*nt.fbm(np.stack([np.cos(a)*2.,np.sin(a)*2.],-1),1.,2,seed=4),closed=True)
    # 塔と煙突の間(右の斜面): 塔の壁と煙突の右面へなだらかに寄る、勾配に沿った低い吹きだまり一枚。自動の積雪の高い塊は外す
    q=h['mesh'];C=q['V'][q['F']].mean(1);sn=q['mats'].index('snow_fine');rf=lambda y:i['ridge']-(np.sqrt((y-c[1])**2+.16)-.12)*tn;xw=lambda y:1.24+.50*HS.ss(-4.62,-4.40,-y);hz=lambda x,y:rf(y)+.17+.21*np.exp(-(np.maximum(x-xw(y),0)/.40)**1.4)
    bad=(q['M']==sn)&(C[:,0]>1.0)&(C[:,0]<2.1)&(C[:,1]>3.55)&(C[:,1]<6.2)&(C[:,2]>hz(C[:,0],C[:,1])-.02);h['mesh']=q=dict(q,F=q['F'][~bad],M=q['M'][~bad],R=q['R'][~bad])
    Y=np.linspace(2.9,6.9,41);X=np.linspace(0,1,15)[:,None];x=1.18+1.37*X+0*Y;y=Y+0*X;ed=np.clip(np.minimum(np.minimum(X/1,1-X)*0+(1-X)/.22,np.minimum((Y-2.9)/.5,(6.9-Y)/.5)),0,1);z=hz(x,y)-.22*(1-ed*ed*(3-2*ed))+.05*nt.fbm(np.stack([x*1.3,y*1.1],-1).reshape(-1,2),1.,2,seed=12).reshape(x.shape);G_=np.stack([x,y,z],-1);nn=np.cross(G_[8,20]-G_[7,20],G_[7,21]-G_[7,20]);m.grid(G_ if nn[2]>0 else G_[:,::-1],'snow_fine')
    # 丸屋根: 自動の積雪(粗い三角の縁)を外し、波のような縁の雪を輪切りで作る
    q=h['mesh'];z0=i['ridge']+1.5;zt=z0+1.1+3.*.75;R0=1.12;C=q['V'][q['F']].mean(1);sn=q['mats'].index('snow_fine');rr=np.hypot(C[:,0],C[:,1]-i['d']/2);bad=(q['M']==sn)&(rr<1.9)&(C[:,2]>zt+.2);h['mesh']=q=dict(q,F=q['F'][~bad],M=q['M'][~bad],R=q['R'][~bad])
    zp=np.array([.3,.6,.95,1.35,1.7,2.15,2.6,3.1]);rp=np.array([1.30,1.05,.80,.95,1.0,.78,.40,.16])*R0;pr=lambda z:np.interp(z,zp,rp);a=np.linspace(0,2*np.pi,65);wv=.10*np.sin(3*a+.6)+.07*np.sin(5*a+2.)+.035*np.sin(9*a+1.);lee=.5+.5*np.cos(a-np.radians(205))
    def shell(lo,hi,th):
        T=np.array([0,.03,.10,.22,.42,.65,.85,.95,1.])[:,None];Z_=lo+(hi-lo)*T;t=th*np.array([0,.55,.9,1,1,1,.8,.45,0])[:,None]-.02;Rr=pr(Z_)+t*.8;m.grid(np.stack([Rr*np.cos(a),i['d']/2+Rr*np.sin(a),zt+Z_+t*.45],-1),'snow_fine')
    shell(1.72-.30*lee+wv,np.full(65,3.02),.13);shell(np.full(65,.31),.72+.16*lee+.8*wv,.11)
    ic=MB(3);rg=np.random.default_rng(8)
    for x in rg.uniform(0,2*np.pi,22): l=rg.uniform(.10,.30);p=np.array([1.27*R0*np.cos(x),i['d']/2+1.27*R0*np.sin(x),zt+.31]);ic.cyl(p-[0,0,l],p,.004,'icicle',r1=.022,n=5)
    sp_=h['special'].get('icicle');jj=MB(3);jj.add(sp_) if sp_ else None;jj.add(ic);h['special']['icicle']=jj.build()
    f=MB(1);f.add(h['mesh']);f.add(m);h['mesh']=f.build();return HS.roof_dress(h,5,nv=3,trim='trim_cream')
def CHx(c): return c
def mansion(rng,res=.12):
    def ex(c,i):
        m=c.m;w=i['w'];HS.porch(4.2,2.4,0.,2.9)(c,i)
        for s in(-1,1):   # 円塔
            r=1.9;X=s*(w/2);top=i['H']+1.6;m.lathe([(r+.1,-3.),(r+.1,.35),(r,.4),(r,top)],20,i['st']['wall'],M=trans(X,0,0),caps=False);m.lathe([(r+.05,top-.1),(r+.35,top+.05),(r+.35,top+.2)],20,'trim_white',M=trans(X,0,0));m.lathe([(r+.45,top+.1),(r*.62,top+2.0),(.04,top+4.6)],20,'slate',M=trans(X,0,0));m.sphere((X,0,top+4.7),.13,'gold',8,6);m.cyl((X,0,top+4.6),(X,0,top+5.6),.025,'iron',n=4)
            for z in(1.9,4.9,7.4):
                for a in(-35,0,35) if z<7 else(-20,20): B=trans(X,0,z)@rotz(a+s*22)@trans(0,-r-.01,0);window(c,B,.72,1.55 if z<7 else 1.,i['st'],lit=.75,mull=(2,3),item=False,depth=.03,sill=True)
        g=PR.greenhouse(4,4.6,9.);M=trans(w/2+4.4,1.2,0);m.add(g['mesh'],M);[c.L.append(HS.tl(l,M)) for l in g['lights']];HS.eave_lights('tungsten',80.)(c,i);m.box((w/2+1.6,4.,1.6),(2.,2.4,3.),i['st']['wall'])
    return G.house(rng,w=12.,d=10.,floors=2,fh=(3.3,3.1),wall='stucco_cream',trim='trim_white',roof='slate',axis='x',hip=1.,pitch=40,dormers=0,chim=3,lit=.72,shutters='trim_blue',extra=ex,snow_res=res)
def windmill(rng,ang=24.):
    c=G.Ctx(rng);m=c.m;st=dict(trim='trim_white',wall='stucco_cream',r=.4);m.lathe([(3.3,-3.5),(3.25,.4),(3.0,1.0),(2.1,8.6)],18,'stucco_cream');m.lathe([(3.45,-3.5),(3.4,.55),(3.1,.62)],18,'rubble');m.lathe([(2.05,8.5),(2.35,8.7),(2.35,8.95),(2.1,9.0)],18,'wood_dark');m.lathe([(2.3,8.95),(2.2,9.7),(1.5,10.8),(.6,11.4),(.05,11.6)],14,'shingle',M=I4())
    for z,a in((2.6,-40),(5.2,30),(2.8,120),(5.6,-150),(7.4,0)): r=3.0-.118*(z-1);B=rotz(a)@trans(0,-r-.03,z);window(c,B,.7,.95,st,lit=.9,mull=(2,2),item=False,depth=.05)
    G.door(c,trans(0,-3.22,.4)@rotx(6),1.1,2.1,st);G.lamp(c,trans(1.,-3.0,2.8));m.lathe([(3.1,3.9),(4.3,4.0),(4.3,4.12),(3.0,4.12)],18,'wood_mid');t=np.arange(18)*np.pi/9;[m.cyl((4.2*np.cos(a),4.2*np.sin(a),4.1),(4.2*np.cos(a),4.2*np.sin(a),5.0),.035,'wood_dark',n=4) for a in t];m.tube(np.stack([4.2*np.cos(t),4.2*np.sin(t),np.full(18,5.0)],-1),.04,'wood_dark',n=5,closed=True);[m.cyl((2.9*np.cos(a),2.9*np.sin(a),2.6),(4.1*np.cos(a),4.1*np.sin(a),3.95),.05,'wood_dark',n=4) for a in t[::2]]
    H_=trans(0,-2.9,9.9)@rotx(-6);m.cyl((0,.5,9.9),(0,-3.2,9.95),.22,'wood_dark',n=8)
    for k in range(4):
        A=H_@roty(ang+90*k);m.box((0,0,3.6),(.20,.14,7.2),'wood_dark',M=A);[m.box((.75,.02,z),(1.5,.05,.06),'wood_mid',M=A) for z in np.arange(1.2,7.2,.42)];[m.box((x,.02,4.1),(.05,.05,6.0),'wood_mid',M=A) for x in(.5,1.,1.48)]
        u=np.linspace(0,1,5);V=np.array([[(.08+1.38*a,-.04-.10*np.sin(a*3.1)*np.sin(b*3.1),1.2+(5.9 if k%2 else 3.6)*b) for b in np.linspace(0,1,7)] for a in u]);m.grid(V,'sailcloth',M=A);m.grid(V[::-1]+[0,.012,0],'sailcloth',M=A)
        [c.L.append(LO.light_mesh(HS.beads(xf(np.array([(x_,y_,.8 if x_<1 else 1.2),(x_,y_,7.1)]),A),.07,.5),spd='tungsten',L=75.,p=1.)) for x_,y_ in((0,-.14),(0,.14),(1.55,.02))]   # 表・裏・外縁の三本。裏からも俯瞰からも羽根の形が灯りで読める
    return G.finish(c,dict(w=6.8,d=6.8,H=9,ridge=11.6,axis='x'),.22,.10)
def chapel(rng):
    """白壁・玉葱屋根の礼拝堂"""
    c=G.Ctx(rng);m=c.m;ch=CH.Ch();ch.m=m;ch.L=c.L;ch.ice=c.ice;W='stucco_cream';tw=4.2;hT=12.
    m.box((0,tw/2,-3.6),(tw+.5,tw+.5,8.),'rubble',skip='-z')
    for i,A in enumerate([trans(-tw/2,0,0),trans(tw/2,0,0)@rotz(90),trans(tw/2,tw,0)@rotz(180),trans(-tw/2,tw,0)@rotz(-90)]):
        hs=([arch(1.4,1.6,x=tw/2,z=.4)] if i==0 else [])+[arch(.8,1.6,x=tw/2,z=8.7)]+([arch(.7,1.3,x=tw/2,z=5.)] if i!=2 else []);CH.wall(ch,A,tw,.4,hT,hs,mat=W)
        if i!=2: lancet(ch,A@trans(tw/2,0,5.),.7,1.3,L=9.)
        a=arch(.8,1.6);B=A@trans(tw/2,0,8.7);m.grid(np.stack([xf(P3(a,0),B),xf(P3(a,.4),B)],1),K,smooth=False);[m.box((0,.3,z),(.8,.25,.05),'wood_dark',M=B) for z in np.arange(.2,2.1,.3)]
        for z,e in((4.2,.12),(8.1,.12),(hT,.3)): m.box((tw/2,-e/2+.02,z),(tw+2*e,e+.1,.2),K,M=A)
        [m.box((tw/2+s*(tw/2-.2),-.06,hT/2+.2),(.42,.16,hT-.4),K,M=A) for s in(-1,1)]
    c.L.append(LO.light_sphere((1.,1.,10.),.13,spd='gas',L=600.));m.lathe([(.55,0),(.42,.2),(.3,.75),(.04,.85)],14,'brass',M=trans(0,tw/2,9.3))
    m.lathe([(tw*.62,hT+.1),(tw*.42,hT+.9),(tw*.36,hT+1.6)],8,'town_verdigris',M=trans(0,tw/2,0)@rotz(22.5),smooth=False);cupola(c,trans(0,tw/2,0),1.35,hT+1.4,2.6,3.6)
    D=trans(0,0,.4);[m.sweep(xf(P3(arch(1.4+.3*k,1.6),.2-.16*k),D),[(-.08,-.08),(.08,-.08),(.08,.08),(-.08,.08)],K,up=(0,1,0)) for k in range(3)];m.box((0,.4,1.5),(1.4,.1,2.3),'door_blue');q=MB();q.poly(P3(np.array([(x,z) for x,z in arch(1.3,.05,z=2.65)[1:-1]]),.33),'x');c.L.append(LO.light_mesh(q,spd='stained_gold',L=12.));lamp(c,trans(1.3,0,2.6));[m.box((0,-.3-.34*k,.25-.18*k-.4),(2.6+.35*k,.4,.8),'ashlar') for k in range(7)]
    n0,n1=tw-.1,15.;w=7.2;h=5.2
    m.box((0,(n0+n1)/2,-3.6),(w+.4,n1-n0,8.),'rubble',skip='-z')
    for s in(-1,1):
        A=trans(s*w/2,n0 if s>0 else n1,0)@rotz(90*s);L_=n1-n0;hs=[arch(1.,1.7,x=(i+.5)*L_/4,z=1.6) for i in range(4)];CH.wall(ch,A,L_,.4,h,hs,mat=W);[lancet(ch,A@trans((i+.5)*L_/4,0,1.6),1.,1.7,L=8.) for i in range(4)];m.box((L_/2,-.1,h-.1),(L_,.3,.24),K,M=A);S.icicles(c.rng,(s*(w/2+.45),n0,h-.5),(s*(w/2+.45),n1,h-.5),lmax=.6,mb=c.ice,skip=.3,step=.2)
    CH.roof(ch,-w/2,w/2,n0,n1+.1,h,5.)
    for y,f in((n0,1),(n1,0)): q=np.array([(-w/2,y,.4),(w/2,y,.4),(w/2,y,h),(0,y,h+4.9),(-w/2,y,h)]);m.poly(q if f else q[::-1],W)
    m.lathe([(2.6,-4.),(2.6,3.8)],12,W,M=trans(0,n1,0));m.lathe([(2.85,3.7),(.05,6.6)],12,'slate',M=trans(0,n1,0));mesh=m.build();cap=S.cap(mesh,depth=.26,res=.11,seed=3,min_z=-1.);f=MB();f.add(mesh);f.add(cap);return dict(mesh=f.build(),lights=c.L,special={'icicle':c.ice.build()},size=dict(w=w,d=n1+2.6,H=h,ridge=h+5))
def load_all():
    f=O.BUILD+'/town_heroes.pkl';D=os.path.dirname(os.path.abspath(__file__));k=hashlib.md5(b''.join(open(f'{D}/{x}.py','rb').read() for x in('heroes','church','houses','props'))).hexdigest()
    if os.path.exists(f):
        q=pickle.load(open(f,'rb'))
        if q['k']==k or os.environ.get('TOWN_KEEP'): return HS.pin(q['p'])
    P={}
    for n,fn in(('townhall',townhall),('mansion',mansion),('windmill',windmill),('windmill_b',lambda r:windmill(r,58.)),('chapel',chapel)):
        h=fn(np.random.default_rng(len(n)));HS.sculpt(h,dict(townhall=5,mansion=9)[n],0. if n=='townhall' else 1.,dict(townhall=0.,mansion=.3)[n]) if n in('townhall','mansion') else None;h=valley(h) if n=='townhall' else h;h=HS.add_pots(h);h['lights']=HS.lean_lights(h['lights'],3);V=h['mesh']['V'];g=V[V[:,2]>.6];h['bbox']=(g[:,0].min(),g[:,0].max(),g[:,1].min(),g[:,1].max());h['top']=float(V[:,2].max());P[n]=h;print(n,len(h['mesh']['F']),len(h['lights']),[round(float(x),1) for x in h['bbox']],round(h['top'],1),flush=True)
    pickle.dump(dict(k=k,p=P),open(f,'wb'),4);return HS.pin(P)
if __name__=='__main__':
    P=load_all();o=O.Out('town_view_heroes');x=0
    for n,p in P.items(): b=p['bbox'];o.proto(n,p['mesh'],p['lights'],p['special']);o.place(n,trans(x-b[0],0,.0));x+=b[1]-b[0]+4
    o.save()

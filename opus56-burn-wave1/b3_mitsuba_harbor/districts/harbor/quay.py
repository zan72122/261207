"""H1 正面岸壁: 切石の護岸・笠石・石段・鉄梯子・係船柱・起重機2種・切妻倉庫・屋台・荷・灯り。H2 桟橋"""
import numpy as np
from core.mb import *
from core import out as O, terrain as T, native as nt, snow as S, grammar as G
from core.grammar import pick
from hull import *
from ship import line,coil,barrel,crate,rowboat
from boats import ctx,finish,netpile
import layout as Y
QZ=2.2
def pave_z(x,y):
    """除雪・荷車の轍・踏み分け道の雪深。戻り (z, 材質番号) 0:敷石 1:踏み固め 2:新雪"""
    P=np.stack([x,y],-1);n=nt.fbm(P,1/3.,4,seed=41);n2=nt.fbm(P,1/.7,3,seed=42);s=.15+.05*n+.02*n2
    lane=lambda d,w,e=.8:1-ss(w,w+e,np.abs(d)+.35*n);k=np.maximum.reduce([lane(y-198.6-.8*np.sin(x*.05),2.6),lane(x-T.street_x(y),4.2)*(y>182),lane(y-203.2,.8,.5)*.8]);bank=np.clip(ss(.02,.35,k)*(1-ss(.45,.95,k)),0,1)
    s=s*(1-.93*k)+.16*bank*(1+.6*n)
    for a,b,w in(((-4,198),(-13,204.5),1.0),((-6,199),(-64,204),.7),((3,197),(18,203),.6),((-30,199),(-50,192),.7),((8,198),(46,204),.7),((-20,190),(-9,199),.6),((-36,189),(-30,199),.6),((14,189),(10,198),.6)):
        a,b=np.array(a,float),np.array(b,float);d=b-a;t=np.clip(((x-a[0])*d[0]+(y-a[1])*d[1])/(d@d),0,1);e=np.hypot(x-a[0]-t*d[0]+.4*n,y-a[1]-t*d[1]);q=1-ss(w,w+.5,e);s=s*(1-.72*q)+.03*q*(1-q)*4*.6
    for o in(-.75,.75,1.9,3.1): s-=.045*np.exp(-((y-198.4-.8*np.sin(x*.05)-o-.12*np.sin(x*.31+o))/.10)**2)*(s>.012)
    s=np.maximum(s,.002);return s,np.where(s<.028,0,np.where(s<.085,1,2))
def ground(o):
    # 敷石は切り下げ範囲より 1m 以上外まで伸ばし、縁を雪面の下へ潜らせて継ぎ目を消す
    for x0,x1 in((-91.,-6.4),(6.4,91.)): o.cut([(x0,184.7),(x1,184.7),(x1,207.),(x0,207.)],dz=-1.0)
    o.cut([(-6.5,204.3),(6.5,204.3),(6.5,207.),(-6.5,207.)],dz=-1.0)
    m=MB(1);mats=np.array(['harbor_setts','snow_packed','snow'])
    for x0,x1,y0 in((-90.5,-5.2,183.2),(-5.2,5.2,203.2),(5.2,90.5,183.2)):
        x=np.arange(x0,x1+.01,.20 if x1<=5.5 and x0>-6 else .2);x[-1]=x1;y=np.linspace(y0,204.35,int((204.35-y0)/.2)+1);X,Yy=np.meshgrid(x,y,indexing='ij');s,mt=pave_z(X,Yy);Z=QZ+s;w=ss(187.2,184.0,Yy) if y0<190 else ss(204.3,203.5,Yy);tz=T.height(X,Yy)+.05*nt.fbm(np.stack([X,Yy],-1),1/3.1,3,seed=21);wx=ss(8.2,6.0,np.abs(X))*(y0<190)*(Yy<204.2);w=np.maximum(w,wx);Z=Z*(1-w)+(tz+.014)*w;mt=np.where(w>.5,2,mt)
        ed=np.minimum(Yy-y0,9) if y0<190 else np.minimum(Yy-y0,9);ex=(np.minimum(np.abs(X)-5.2,9) if y0<190 else 9.);e=np.where(Yy<204.2,np.minimum(ed,ex),ed);Z-=.045*np.clip(1-e/.8,0,1)**1.3
        a,b=X.shape;I=np.arange(a*b).reshape(a,b);q=np.stack([I[:-1,:-1],I[1:,:-1],I[1:,1:],I[:-1,1:]],-1).reshape(-1,4);F=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);V=np.stack([X,Yy,Z],-1).reshape(-1,3);N=smooth_normals_fast(V,F);fm=np.tile(mt[:-1,:-1].ravel(),2)
        for k in range(3):
            f=F[fm==k]
            if len(f): u,inv=np.unique(f,return_inverse=True);m.raw(V[u],inv.reshape(-1,3),str(mats[k]),uv=V[u][:,:2],N=N[u],r=.5)
    o.mesh('pave',m);return m
def wall(o):
    """護岸: 笠石と切石4段(1個ずつ)、水際は海藻と氷の襞、鉄梯子・係船環・防舷材"""
    rng=np.random.default_rng(5);m=MB(5);cap=MB(6);x=-90.4
    while x<90: w=min(rng.uniform(1.2,1.9),90.6-x);cap.box((x+w/2,204.75,2.05+rng.uniform(-.01,.012)),(w-.025,1.0,.44),'harbor_block',bevel=.045);x+=w
    for k,(z0,z1) in enumerate(((1.12,1.82),(.42,1.12),(-.30,.42),(-1.1,-.30))):
        x=-90.4-rng.uniform(0,1)
        while x<90.4: w=rng.uniform(1.0,2.0);x1=min(x+w,90.6);xs=max(x,-90.5);m.box(((xs+x1)/2,205.02+rng.normal(0,.018),(z0+z1)/2),(x1-xs-.03,.42,z1-z0-.03),['harbor_block','harbor_wetstone','harbor_weed','harbor_weed'][k],bevel=.05);x+=w
    m.box((0,204.75,.3),(181,.36,3.0),'harbor_wetstone')
    ice=MB(7);S.icicles(rng,(-90,205.27,1.86),(90,205.27,1.86),lmax=.7,mb=ice,step=.33,skip=.55,rmax=.035)
    t=np.linspace(-90,90,700);n=nt.fbm(np.stack([t,t*0],-1),1/1.6,4,seed=3);m.sweep(np.stack([t,np.full(700,205.32),.10+.05*n],-1),[(np.cos(q),np.sin(q)) for q in np.linspace(0,2*np.pi,8)[:-1]],'harbor_rim',scl=.13+.10*np.clip(n+.3,0,1))
    for x in(-78,-40,-26,9,28,64,84):
        for s in(-.24,.24): m.cyl((x+s,205.42,-.6),(x+s,205.42,2.75),.030,'rust',n=6);m.tube(spline([(x+s,205.42,2.72),(x+s,205.3,2.95),(x+s,204.9,2.9),(x+s,204.7,2.3)],8),.030,'rust',n=6)
        for z in np.arange(-.3,2.6,.32): m.cyl((x-.24,205.42,z),(x+.24,205.42,z),.018,'rust',n=5)
    for x in np.arange(-86,88,7.3):
        if abs(x+13)<4: continue
        m.cyl((x,205.42,.25),(x,205.42,1.8),.15,'wood_wet',n=8);th=np.linspace(0,2*np.pi,13)[:-1];m.tube(np.stack([x+2.+.15*np.cos(th),np.full(12,205.27),1.3+.15*np.sin(th)],-1),.022,'rust',n=5,closed=True)
    for xs,d in((-64.,1),(37.,-1)):   # 石段
        for k in range(11): cap.box((xs+d*k*.42,206.15,1.0-.19*k*.5+.0),(.44,1.9,2.4-.19*k),'harbor_wetstone' if k>7 else 'ashlar',bevel=.02)
        cap.box((xs+d*(11*.42+1.1),206.2,-.5),(2.4,2.0,1.42),'harbor_wetstone',bevel=.03)
        for z in(0,1): pass
        P=[(xs-d*.3,207.0,3.2),(xs+d*4.4,207.0,1.3)];m.tube(P,.028,'iron',n=5);[m.cyl((xs+d*(k*1.45),207.0,2.1-.62*k),(xs+d*(k*1.45),207.0,3.1-.60*k),.024,'iron',n=5) for k in range(4)]
    o.mesh('wall',m);o.mesh('coping',snowcap(cap,.14,.09,3,edge=.10,cover=.75));o.special('quay_ice','icicle',ice)
def bollard():
    c=ctx(1);c.dk.lathe([(.26,0),(.24,.06),(.17,.14),(.16,.42),(.24,.52),(.26,.60),(.20,.68),(.02,.72)],14,'iron');t=np.linspace(0,2*np.pi*3,30);c.dk.tube(np.stack([.20*np.cos(t),.20*np.sin(t),.18+t*.012],-1),.028,'harbor_line',n=5);coil(c.dk,(.55,.2,.01),.28,.03,3);return finish(c,depth=.10,res=.03)
def qlamp(arms=1):
    c=ctx(2);m=c.m;m.lathe([(.20,0),(.20,.12),(.13,.22),(.10,.8),(.12,.86),(.06,1.0),(.05,3.7),(.09,3.78),(.04,3.86)],10,'iron');b=trans(0,0,3.86);m.lathe([(.10,0),(.13,.03),(.13,.06)],6,'iron',M=b);m.lathe([(.27,.52),(.29,.56),(.16,.74),(.06,.86),(.02,.98)],6,'iron',M=b)
    for k in range(6): a=k*np.pi/3;m.cyl((.13*np.cos(a),.13*np.sin(a),3.92),(.24*np.cos(a),.24*np.sin(a),4.38),.011,'iron',n=4)
    g=MB(1);g.lathe([(.09,.10),(.12,.12),(.17,.42),(.13,.48)],6,'x',M=b,smooth=False);c.L.append(O.Out.light_mesh(g,spd='gas',L=420.,p=1.,group=1));m.box((0,0,3.45),(.7,.035,.035),'iron');return finish(c,depth=.10,res=.04)
def stall(seed,mat):
    """冬至の市の屋台"""
    c=ctx(seed);d=c.dk;rng=c.rng;w,dp=3.2,1.7
    for x in(-w/2,w/2):
        for y,h in((0,2.15),(dp,2.55)): d.box((x,y,h/2),(.09,.09,h),'wood_mid')
    c.m.box((0,.12,.5),(w,.55,1.0),'vplank_red' if seed%2 else 'vplank_ochre');c.m.box((0,.10,1.03),(w+.15,.75,.06),'wood_light');d.box((0,dp-.02,1.3),(w,.05,2.3),'vplank_tar' if seed%2 else 'vplank_red');[d.box((0,dp+.02,q),(w,.04,.10),'trim_cream') for q in(.5,2.0)];t_=np.linspace(0,2*np.pi,15)[:-1];c.m.tube(np.stack([.34*np.cos(t_),np.full(14,dp+.07),1.35+.34*np.sin(t_)],-1),.075,'fir',n=6,closed=True);[c.m.sphere((.34*np.cos(q),dp+.14,1.35+.34*np.sin(q)),.035,'berry',6,4) for q in t_[::2]];n=int(w/.32);X=np.linspace(-w/2-.2,w/2+.2,n+1);y0,y1,z0,z1=-.55,dp+.25,2.12,2.72
    for i in range(n): a=[(X[i],y0,z0),(X[i+1],y0,z0),(X[i+1],y1,z1),(X[i],y1,z1)];mt=mat if i%2 else 'sailcloth';d.poly(a,mt,r=.5);d.poly(np.array(a)-[0,0,.02],mt,r=.5,flip=True);x0,x1=X[i],X[i+1];v=[(x0,y0,z0-.22),((x0+x1)/2,y0,z0-.30),(x1,y0,z0-.22),(x1,y0,z0),(x0,y0,z0)];d.poly(v,mt,r=.5);d.poly(v[::-1],mt,r=.5)
    G.goods(c,trans(0,-.12,1.55),w*.98,1.1)
    for i in range(9):
        x=rng.uniform(-w*.45,w*.45);c.m.sphere((x,rng.uniform(-.1,.32),1.12),rng.uniform(.05,.10),pick(rng,['berry','stucco_ochre','hay','cloth_cream','gold_paint']),8,6)
    for i,x in enumerate((-1.05,0,1.05)): lantern(c,(x,-.35,1.82),.09,80.,['oil','paper_pink','gas'][i%3],hang=.10)
    c.m.cyl((-w/2,-.35,2.12),(w/2,-.35,2.12),.018,'wood_dark',n=4);crate(d,(w/2+.5,.5,0),.6,14);barrel(d,(-w/2-.45,.4,0),.27,.75);f=G.lamp;return finish(c,depth=.14,res=.06,seed=seed)
def hoist_extra(c,i):
    """倉庫の妻: 滑車の腕木, 荷揚げ扉の縦列, 看板, 荷を吊る綱"""
    m,rng=c.m,c.rng;w,d,H,rg=i['w'],i['d'],i['H'],i['ridge']
    for y,s in((0,-1),(d,1)):
        M=trans(0,y,0) if s<0 else trans(0,y,0)@rotz(180);z=rg-1.3;m.box((0,-.75,z),(.20,1.9,.24),'wood_dark',M=M);[m.sweep(xf(np.array([(q*.62,-.06,z-.85),(q*.62,-1.0,z+.02)]),M),[(-.055,-.055),(.055,-.055),(.055,.055),(-.055,.055)],'trim_cream',smooth=False) for q in(-1,1)];m.box((0,-.95,z+.05),(1.5,.12,.12),'trim_cream',M=M)
        for q in(-1,1):   # 滑車の小屋根(切妻・雪): 妻壁から出た棒に見えないよう、庇の形で読ませる
            R_=[xf(np.array(v,float),M) for v in((q*.95,-1.95,z+.10),(q*.95,.02,z+.10),(0,.02,z+.92),(0,-1.95,z+.92))];G.slab(m,R_ if q>0 else R_[::-1],.07,'wood_dark','trim_cream');S_=[v+np.array([0,0,.12]) for v in R_];G.slab(m,S_ if q>0 else S_[::-1],.14,'snow_fine','snow_fine')
        m.poly([xf(np.array(v,float),M) for v in((-.86,-1.90,z+.12),(.86,-1.90,z+.12),(0,-1.90,z+.86))],'trim_cream');m.cyl(xf(np.array([-.05,-1.5,z-.28]),M),xf(np.array([.05,-1.5,z-.28]),M),.17,'iron',n=12)
        zl=rng.uniform(H*.35,H*.75);
        for e in(-.05,.05): m.cyl(xf(np.array([e,-1.5,z-.3]),M),xf(np.array([e,-1.5,zl+.9]),M),.015,'harbor_line',n=4)
        A=M@trans(0,-1.5,zl)
        m.box((0,0,.3),(.8,.8,.7),'wood_light',M=A,bevel=.02);m.tube(xf(np.array([(-.35,0,.6),(0,0,.9),(.35,0,.6)]),A),.014,'harbor_line',n=4)
        zz=3.3;fh=2.6
        while zz+1.9<z-.4:
            m.box((0,-.035,zz+.95),(1.35,.07,1.9),'wood_dark',M=M)
            for e in(-1,1): m.box((e*.32,-.08,zz+.95),(.58,.05,1.75),'door_green',M=M);[m.box((e*.35,-.11,zz+q),(.5,.02,.07),'iron',M=M) for q in(.4,1.45)]
            m.box((0,-.14,zz-.05),(1.6,.35,.10),'trim_cream',M=M);zz+=fh
        for xw in(-w*.36,w*.36): G.lamp(c,M@trans(xw,0,2.9),L=420.)
def warehouses(o):
    rng=np.random.default_rng(17);sty=[dict(w=9.4,d=11.5,floors=4,wall='brick',wall0='ashlar',trim='trim_cream',stepped=True,pitch=52,roof='rooftile'),dict(w=8.2,d=11.,floors=3,wall='stucco_ochre',wall0='ashlar',trim='trim_dark',stepped=True,pitch=54,roof='slate'),dict(w=10.5,d=12.,floors=3,wall='vplank_red',trim='trim_white',pitch=50,roof='shingle'),dict(w=8.8,d=11.5,floors=4,wall='vplank_tar',trim='trim_cream',pitch=52,roof='rooftile'),dict(w=9.,d=11.,floors=3,wall='brick',wall0='ashlar',trim='trim_white',stepped=False,pitch=56,roof='slate')]
    for i,s in enumerate(sty): h=G.house(np.random.default_rng(300+i),axis='y',ground='door',fh=(3.1,2.6),extra=hoist_extra,lit=.55,win_w=.85,win_h=1.15,snow=.28,snow_res=.10,dormers=0,chim=1,**s);o.proto(f'ware{i}',h['mesh'],h['lights'],h['special'])
    x=88.;seq=[0,3,1,2,4,0]
    for j,k in enumerate(seq):
        w=sty[k]['w'];x-=w/2+.3
        if x<31: break
        o.place(f'ware{k}',trans(x,196.2,QZ)@rotz(180),seed=70+j);x-=w/2+.35
    x=-88.
    for j,k in enumerate([2,1,3]): w=sty[k]['w'];x+=w/2+.3;o.place(f'ware{k}',trans(x,196.2,QZ)@rotz(180),seed=90+j);x+=w/2+.35
def treadcrane(o):
    """踏車の木造起重機(中世ハンザ風): 石の円台, 板壁の塔, 銅葺きの頭, 腕木, 両脇の踏車"""
    c=ctx(23);m=c.dk;m.lathe([(3.3,-.3),(3.3,.5),(3.0,.75)],28,'ashlar');m.lathe([(2.6,.7),(2.45,6.2)],10,'vplank_tar',smooth=False);m.lathe([(2.95,6.2),(3.0,6.35),(3.0,6.5),(2.9,6.6)],10,'wood_dark',smooth=False)
    m.box((0,0,8.1),(3.9,4.9,3.2),'vplank_tar');m.box((0,0,6.6),(4.3,5.3,.25),'wood_dark')
    for s in(-1,1):   # 切妻の銅屋根
        P=[(s*2.35,-2.8,9.45),(s*2.35,2.8,9.45),(0,2.8,12.3),(0,-2.8,12.3)];G.slab(m,P if s>0 else P[::-1],.14,'copper_green','wood_dark')
        m.poly([(s*0-1.95,s*2.46,9.6),(1.95,s*2.46,9.6),(0,s*2.46,12.1)][::1 if s<0 else -1],'vplank_tar')
    a=np.radians(38);p0=np.array([0,1.2,9.4]);p1=p0+np.array([0,np.cos(a),np.sin(a)])*11.;
    for s in(-.42,.42): m.sweep([p0+[s,0,0],p1+[s*.5,0,0]],[(-.16,-.24),(.16,-.24),(.16,.24),(-.16,.24)],'harbor_newwood',smooth=False);m.sweep([(s,2.4,7.0),p0+(p1-p0)*.52+[s*.75,0,-.1]],[(-.12,-.15),(.12,-.15),(.12,.15),(-.12,.15)],'wood_mid',smooth=False)
    for t in np.linspace(.2,.95,7): q=p0+(p1-p0)*t;m.box(q,(.95-.35*t,.14,.14),'wood_dark')
    up_=np.array([0,-np.sin(a),np.cos(a)]);lit_string(c,p0+(p1-p0)*.12+up_*1.55,p1+up_*1.25,.12,step=1.6,r=.07,L=70.,chunk=20);[m.cyl(p0+(p1-p0)*t_+up_*.3,p0+(p1-p0)*t_+up_*(1.55-.3*t_),.03,'iron',n=4) for t_ in(.13,.55,.985)]
    P=[p0+(p1-p0)*t+np.array([0,-np.sin(a),np.cos(a)])*.45 for t in(0,1)];m.sweep(P,[(-.62,-.05),(.62,-.05),(.0,.40)],'copper_green',smooth=False)
    m.cyl(p1+[-.3,0,-.15],p1+[.3,0,-.15],.34,'iron',n=16);hk=np.array([0,p1[1]+.32,8.0])
    for e in(-.06,.06): m.cyl((e,p1[1]+.32,p1[2]-.15),hk+[e,0,.6],.022,'harbor_line',n=4)
    m.box(hk+[0,0,.45],(.3,.2,.5),'wood_dark');rowboat(c.m,7.0,2.6,'harbor_haulred','harbor_hangwhite',M=trans(*(hk+[0,0,-2.35]))@rotz(84),oars=False,rng=np.random.default_rng(4),hi='harbor_haulred');c.m.box((0,0,.17),(5.0,1.35,.05),'harbor_hangwhite',M=trans(*(hk+[0,0,-2.35]))@rotz(84));cs,sn=np.cos(np.radians(84)),np.sin(np.radians(84));[m.cyl(hk+[0,0,.2],hk+[x*cs-y*sn,x*sn+y*cs,-1.75],.03,'harbor_line',n=4) for x in(-2.4,2.4) for y in(-.95,.95)]
    for s in(-1,1):   # 踏車
        R=2.6;t=np.linspace(0,2*np.pi,29)[:-1];cx=s*2.95
        for dx in(-.42,.42): m.sweep(np.stack([np.full(28,cx+dx),R*np.cos(t),8.0+R*np.sin(t)],-1),[(-.09,-.16),(.09,-.16),(.09,.16),(-.09,.16)],'harbor_newwood',up=(1,0,0),closed=True,smooth=False);[m.box((cx+dx,0,8.0),(.09,2*R,.12),'wood_mid',M=trans(0,0,8.)@trans(cx+dx,0,0)@rotx(q)@trans(-cx-dx,0,-8.)) for q in(0,45,90,135)]
        for q in t: m.box((cx,(R-.06)*np.cos(q),8.+(R-.06)*np.sin(q)),(.86,.24,.05),'wood_light',M=trans(0,0,8.)@rotx(0)@trans(0,0,-8.)) if False else m.box((0,0,-R+.06),(.86,.40,.05),'wood_light',M=trans(cx,0,8.)@rotx(np.degrees(q)))
        m.cyl((cx-.6*s*1.2,0,8.),(cx+.55*s,0,8.),.16,'iron',n=10);m.sweep([(cx+.55*s,0,8.1),(s*1.9,-0,6.4)],[(-.08,-.08),(.08,-.08),(.08,.08),(-.08,.08)],'wood_dark',smooth=False)
        A=wallM(np.array([s*0,-2.55 if s<0 else 2.55,8.5]),(0,s,0))
        if s>0: [G.window(c,wallM(np.array([x_,2.55,8.4]),(0,1,0)),.6,.8,dict(trim='trim_cream',r=.5),depth=.07,lit=1.,L=21,spd='window',mull=(2,2),item=False) for x_ in(-1.35,1.35)]
        if s<0: G.window(c,A,.8,.9,depth=.07,st=dict(trim='trim_cream',r=.5),lit=1.,L=22,spd='window',mull=(2,2),item=False)
    for zc in(.80,2.55,4.35,6.02): r_=2.6-(zc-.7)*.0273+.035;m.lathe([(r_-.05,zc-.09),(r_+.03,zc-.09),(r_+.03,zc+.09),(r_-.05,zc+.09)],10,'trim_cream',smooth=False)
    for k in range(10):   # 隅板
        q=np.radians(36*k);m.sweep([(2.61*np.cos(q),2.61*np.sin(q),.75),(2.46*np.cos(q),2.46*np.sin(q),6.2)],[(-.055,-.055),(.055,-.055),(.055,.055),(-.055,.055)],'trim_cream',smooth=False)
    for g_,z_ in((90,1.35),(90,3.1),(18,4.75),(162,4.75),(18,3.0),(162,1.35),(234,3.1),(306,4.75),(90,4.95)):
        q=np.radians(g_);rr=(2.6-(z_+.3-.7)*.0273)*np.cos(np.pi/10)+.105;G.window(c,wallM(np.array([rr*np.cos(q),rr*np.sin(q),z_]),(np.cos(q),np.sin(q),0)),.62,.85,dict(trim='trim_cream',r=.5),depth=.07,lit=1.,L=21,spd='window',mull=(2,2),item=False)
    q=np.radians(54);G.lamp(c,wallM(np.array([2.42*np.cos(q),2.42*np.sin(q),2.75]),(np.cos(q),np.sin(q),0)),L=500.);q=np.radians(126);G.lamp(c,wallM(np.array([2.42*np.cos(q),2.42*np.sin(q),2.75]),(np.cos(q),np.sin(q),0)),L=500.)
    G.door(c,wallM(np.array([0,-2.52,.75]),(0,-1,0)),1.0,2.0,dict(trim='trim_cream',r=.5),mat='door_green');G.window(c,wallM(np.array([0,-2.47,4.95]),(0,-1,0)),.6,.8,depth=.07,st=dict(trim='trim_cream',r=.5),lit=1.,L=20,spd='window',mull=(2,2),item=False);G.lamp(c,wallM(np.array([.9,-2.42,2.7]),(0,-1,0)),L=500.);lantern(c,(p1[0],p1[1]+.1,p1[2]+.75),.13,360.,'oil');c.m.cyl(p1,(p1[0],p1[1]+.1,p1[2]+.55),.03,'iron',n=5);c.m.lathe([(.05,0),(.02,.9),(.10,.95),(.02,1.05)],8,'harbor_gilt',M=trans(0,-2.6,12.35));finish(c,depth=.26,res=.08,seed=5);S.icicles(c.rng,(-2.35,-2.8,9.3),(-2.35,2.8,9.3),lmax=.7,mb=c.ice,step=.2);S.icicles(c.rng,(2.35,2.8,9.3),(2.35,-2.8,9.3),lmax=.7,mb=c.ice,step=.2);o.proto('treadcrane',c.m,c.L,{'icicle':c.ice.build()});o.place('treadcrane',trans(-50,199.6,QZ+.02)@rotz(-52)@scale(1.18),seed=1)
def ironcrane(o):
    c=ctx(24);m=c.dk;m.lathe([(1.5,-.2),(1.5,.35),(1.1,.5),(1.0,.9)],20,'granite')
    for k in range(4): a=k*np.pi/2+np.pi/4;m.cyl((.75*np.cos(a),.75*np.sin(a),.8),(.32*np.cos(a),.32*np.sin(a),6.4),.07,'iron',n=6)
    for i in range(6):
        for k in range(4): a,b=k*np.pi/2+np.pi/4,(k+1)*np.pi/2+np.pi/4;f=lambda z:.75-.43*(z-.8)/5.6;z0,z1=.8+i*.93,.8+(i+1)*.93;m.cyl((f(z0)*np.cos(a),f(z0)*np.sin(a),z0),(f(z1)*np.cos(b),f(z1)*np.sin(b),z1),.028,'iron',n=4);m.cyl((f(z1)*np.cos(a),f(z1)*np.sin(a),z1),(f(z1)*np.cos(b),f(z1)*np.sin(b),z1),.028,'iron',n=4)
    p1=np.array([0,7.0,8.6])
    for s in(-1,1): m.tube(spline([(s*.3,.2,2.6),(s*.28,2.4,5.6),(s*.2,4.8,7.6),(s*.08,7.0,8.6)],14),.085,'iron',n=6);m.cyl((s*.2,0,6.4),p1+[s*.08,0,0],.045,'iron',n=5)
    Q=spline([(0,.2,2.6),(0,2.4,5.6),(0,4.8,7.6),(0,7.0,8.6)],9);[m.cyl(q,(0,0+7.0*i/9.,6.4+2.2*i/9.),.03,'iron',n=4) for i,q in enumerate(Q) if 0<i<8]
    m.cyl((-.7,-.35,1.7),(.7,-.35,1.7),.26,'iron',n=12);t=np.linspace(0,2*np.pi,17)[:-1];[m.tube(np.stack([np.full(16,s*.78),-.35+.6*np.cos(t),1.7+.6*np.sin(t)],-1),.035,'iron',n=5,closed=True) for s in(-1,1)];[m.cyl((s*.78,-.35-.6*np.cos(q),1.7-.6*np.sin(q)),(s*.78,-.35+.6*np.cos(q),1.7+.6*np.sin(q)),.022,'iron',n=4) for s in(-1,1) for q in(0,np.pi/3,2*np.pi/3)]
    chain(m,[p1+[0,.05,-.1],(0,7.05,4.6)],.035);m.box((0,7.05,4.35),(.22,.22,.4),'harbor_hull_red');crate(m,(0,7.05,2.7),1.0,12);[line(c,(0,7.05,4.2),(x,7.05+y,3.7),.014,0,'harbor_line') for x in(-.4,.4) for y in(-.4,.4)];lantern(c,(0,7.0,8.95),.12,340.,'gas');finish(c,depth=.12,res=.05);o.proto('ironcrane',c.m,c.L);o.place('ironcrane',trans(21,201.6,QZ)@rotz(-14),seed=1)
def cargo(o):
    """荷の山の複製元と散布"""
    P={}
    c=ctx(61);r=c.rng
    for i,(x,y,z,s) in enumerate([(0,0,0,1.1),(1.2,.1,0,1.0),(-1.1,-.1,0,.95),(.1,1.1,0,1.),(.3,.1,1.1,.8),(-.7,.2,1.0,.7),(1.3,1.1,0,.75),(-1.0,.95,0,.8)]): crate(c.dk,(x,y,z),(s,s*r.uniform(.85,1),s*r.uniform(.8,1)),r.uniform(-9,9),['wood_light','wood_mid','harbor_newwood'][i%3])
    P['crates']=c;c=ctx(62)
    for i in range(3):
        for j in range(4-i): barrel(c.dk,None,.31,.88,M=trans(0,(j-(3-i)/2)*.66,.32+i*.56)@roty(90)@trans(0,0,-.44))
    [barrel(c.dk,(1.0,(j-1.)*.68,0),.31,.88) for j in range(3)];P['barrels']=c;c=ctx(63)
    netpile(c.dk,(0,0,0),1.3,1.0,.9,5);netpile(c.dk,(1.7,.6,0),.9,.8,.6,6,'harbor_net_blue');coil(c.dk,(-1.6,.2,0),.45,.05,5);coil(c.dk,(-1.2,1.2,0),.35,.04,4);P['nets']=c;c=ctx(64)
    for lv in range(3):
        for j in range(6-lv): c.dk.cyl((-3.+r.uniform(-.2,.2),(j-(5-lv)/2)*.42,.22+lv*.36),(3+r.uniform(-.2,.2),(j-(5-lv)/2)*.42,.22+lv*.36),.20,'bark',n=9)
    P['logs']=c;c=ctx(65)   # 荷ぞり
    for s in(-.45,.45): c.dk.sweep(spline([(-1.3,s,.06),(.9,s,.06),(1.45,s,.25),(1.55,s,.55)],14),[(-.03,-.05),(.03,-.05),(.03,.05),(-.03,.05)],'wood_mid',smooth=False);[c.dk.box((x,s,.22),(.07,.07,.3),'wood_dark') for x in(-1.,0,.8)]
    c.dk.box((-.1,0,.40),(2.5,1.1,.06),'wood_light');[crate(c.dk,(x,y,.43),.52,r.uniform(-8,8)) for x in(-.9,-.3) for y in(-.26,.28)];c.dk.lathe([(.26,0),(.32,.3),(.18,.62),(.08,.7)],10,'sailcloth',M=trans(.45,.15,.43));c.dk.lathe([(.24,0),(.30,.28),(.17,.55),(.08,.62)],10,'cloth_cream',M=trans(.55,-.3,.43));line(c,(1.5,-.45,.5),(2.7,0,.15),.016,.2,'harbor_line');lantern(c,(.95,0,.70),.075,85.,'oil');P['sledge']=c;c=ctx(66)
    for i in range(9): c.dk.lathe([(.05,-.42),(.24,-.36),(.30,0),(.24,.36),(.05,.42)],9,['sailcloth','hay','cloth_cream'][i%3],M=trans((i%3-1)*.62,(i//3-1)*.45,.24+.0*(i))@rotz(r.uniform(-15,15))@rotx(90)@scale(1,.75,1));[c.dk.lathe([(.05,-.42),(.24,-.36),(.30,0),(.24,.36),(.05,.42)],9,'sailcloth',M=trans((i-.5)*.62,(j-.5)*.5,.62)@rotx(90)@scale(1,.75,1)) for i in range(2) for j in range(2)]
    P['sacks']=c;c=ctx(67)   # 錨と鎖
    c.dk.cyl((-1.1,0,.25),(1.1,0,.30),.10,'rust',n=8);t=np.linspace(-1,1,13);c.dk.tube(np.stack([1.1-.45*t**2,t*.85,.25+0*t],-1),.09*(1-.5*np.abs(t)),'rust',n=7);c.dk.box((-.9,0,.45),(.14,.14,1.7),'wood_dark');chain(c.dk,spline([(-1.1,0,.2),(-1.7,.5,.08),(-1.2,1.1,.08),(-.4,1.0,.08),(-.8,1.5,.08)],30),.045,'rust');P['anchor']=c;c=ctx(68)
    rowboat(c.dk,4.4,1.5,'harbor_hull_blue',M=trans(0,0,.60)@rotx(180),upturned=True);[c.dk.box((x,0,.10),(.14,1.5,.2),'wood_mid') for x in(-1.2,1.2)];P['upboat']=c;c=ctx(69)   # 手押し車
    c.dk.box((0,0,.62),(1.5,.9,.06),'wood_mid');[c.dk.box((0,s*.45,.78),(1.5,.04,.28),'wood_mid') for s in(-1,1)];[c.dk.box((1.35,s*.38,.66),(1.3,.05,.06),'wood_dark') for s in(-1,1)];t=np.linspace(0,2*np.pi,17)[:-1];[c.dk.tube(np.stack([.48*np.cos(t)-.1,np.full(16,s*.56),.48+.48*np.sin(t)],-1),.04,'wood_dark',n=5,closed=True) for s in(-1,1)];[c.dk.cyl((-.1,s*.56,.48),(-.1+.46*np.cos(q),s*.56,.48+.46*np.sin(q)),.02,'wood_mid',n=4) for s in(-1,1) for q in np.arange(8)*np.pi/4];[c.dk.sphere((r.uniform(-.5,.5),r.uniform(-.3,.3),.78),.16,pick(r,['berry','hay','fir','stucco_ochre']),8,6) for _ in range(14)];P['cart']=c
    for n,c in P.items(): finish(c,depth=.13,res=.05,seed=3);o.proto(n,c.m,c.L)
    rng=np.random.default_rng(77);fixed=[('crates',-43,201.8,8),('barrels',-40,202,90),('nets',-33,202.3,20),('crates',-27,202.2,-12),('barrels',14,202.2,85),('crates',26,202.2,15),('sacks',29,201.8,0),('logs',44,202.,4),('logs',58,202,-3),('crates',66,202.1,5),('barrels',72,202,92),('anchor',-20,202.4,30),('sledge',-8,196.8,12),('sledge',10,199.4,185),('sledge',-57,197.4,170),('cart',-24,196.8,40),('cart',24.5,196.4,200),('upboat',-72,202.,10),('upboat',-76.5,202,-6),('upboat',80,202,4),('nets',-82,202,0),('sacks',-46.5,195.5,30),('crates',-60,202,40),('barrels',-86,201,0),('nets',35,202.6,10),('sacks',50,197.3,0),('crates',39,197.3,3),('barrels',62,197.2,0),('crates',84,197.4,9),('cart',76,199.6,95),('sledge',55,199.2,178),('anchor',7.5,202.6,-20),('sacks',-66,197.2,4),('crates',-83,197.3,0),('barrels',-75,197.2,0)]
    for i,(n,x,y,a) in enumerate(fixed): o.place(n,trans(x,y,QZ+.03)@rotz(a+rng.uniform(-8,8)),seed=i)
def furniture(o):
    c=bollard();o.proto('bollard',c.m)
    for x in np.arange(-87,90,8.7): o.place('bollard',trans(x,203.75,QZ+.0)@rotz(x*37%360))
    c=qlamp();o.proto('qlamp',c.m,c.L)
    for i,x in enumerate((-86,-72,-58,-41,-28,-17,-6.8,7.2,20,33,47,61,75,88)): o.place('qlamp',trans(x,202.9 if i%2 else 202.9,QZ+.0)@rotz(0),seed=i+1)
    for i,x in enumerate((-35,-16.6,18.)): o.place('qlamp',trans(x,193.6,QZ+.05),seed=i+31)
    for i,mt in enumerate(('canvas_red','canvas_green','canvas_red')): c=stall(81+i,mt);o.proto(f'stall{i}',c.m,c.L)
    for i,(x,y,a) in enumerate([(-44.,190.8,4),(-16.9,189.6,-3),(-20,190.4,4),(-24.8,191,-5),(-29.6,190.3,3),(-34.5,191,-6),(-39.2,190.6,5),(19.6,190.4,-6),(24.4,190.8,4),(29.2,190.4,-4),(-34.6,186.4,-4),(-18,185.4,3),(-23.4,186.5,-2),(-29,186.2,4),(20.2,186.2,3),(25.,186.4,-3)]): o.place(f'stall{i%3}',trans(x,y,QZ+.05)@rotz(a),seed=i+11)
def pier_snow(slabs,planks,seed,res=.11,cover=.80):
    """床板の隙間に影響されないよう、無垢の床を下地に雪を積もらせて載せる"""
    m=MB(seed);[m.box((L/2,0,z-.05),(L,w,.10),'wood_mid',M=M) for M,L,w,z in slabs];c=S.cap(m.build(),depth=.13,res=res,seed=seed,edge=.13,cover=cover,noise=.55);o=MB(seed);o.add(planks);o.add(c);return o
def pier_part(m,cap,a,b,w,z,piles,rng,ends=True,slabs=None):
    """桟橋: 杭(3m間隔・筋交い)・桁・床板。cap 側に雪を載せる床"""
    a=np.asarray(a,float);b=np.asarray(b,float);L=np.linalg.norm(b-a);d=(b-a)/L;M=np.eye(4);M[:3,0]=(d[0],d[1],0);M[:3,1]=(-d[1],d[0],0);M[:3,3]=(a[0],a[1],0);n=int(L/.27)
    for i in range(n): cap.box(((i+.5)*L/n,rng.normal(0,.03),z-.04+rng.normal(0,.006)),(L/n-.018,w+rng.uniform(-.05,.08),.08),'wood_mid' if rng.random()<.8 else 'wood_light',M=M)
    if slabs is not None: slabs.append((M,L,w,z))
    for y in(-w*.42,0,w*.42): m.box((L/2,y,z-.20),(L,.18,.24),'wood_wet',M=M)
    k=max(1,int(round(L/3.1)))
    for i in range(k+1):
        x=L*i/k*.985+.02;m.box((x,0,z-.40),(.22,w+.5,.24),'wood_wet',M=M)
        for s in(-1,1): h=z+(1.0 if i%2==0 else .25)+rng.uniform(-.06,.1);piles.append((xf(np.array([x,s*(w/2+.13),0]),M),h))
        if i%2==0: [m.sweep(xf(np.array([(x+.12,-s*w/2,z-.45),(x+.12,s*w/2,-.2)]),M),[(-.04,-.09),(.04,-.09),(.04,.09),(-.04,.09)],'wood_wet',smooth=False) for s in(-1,1)]
    return M,L
def pier(o):
    """H2 桟橋: 取付部+船に沿う頭部。船への渡り板・灯り・荷"""
    rng=np.random.default_rng(31);m=MB(1);cap=MB(2);pl=[];z=1.95;sl=[];a,b,w=Y.PIER_ARM;pier_part(m,cap,a,b,w,z-.02,pl,rng,slabs=sl);h0,h1,wh=Y.PIER_HEAD;M,L=pier_part(m,cap,h0,h1,wh,z,pl,rng,slabs=sl);c=ctx(3)
    for i in range(9):   # 桟橋灯(電飾で結ぶ)
        x=1.2+i*(L-2.4)/8;s=-1 if True else 1;y=-s*(wh/2-.25);p=xf(np.array([x,y,z]),M);p2=xf(np.array([x,-y,z]),M);q=p if p[1]<p2[1] else p2;o.place('qlamp',trans(*q)@scale(.86),seed=i+51)
    d=(b-a)/np.linalg.norm(b-a);nn=np.array([-d[1],d[0]])
    for i in range(1,10): q=a+(b-a)*(i/10.)+nn*(w/2-.22)*(1 if i%2 else -1);o.place('qlamp',trans(q[0],q[1],z)@scale(.86),seed=i+61)
    for i,(n,x,y,r) in enumerate([('crates',5,.6,10),('barrels',10.5,-.4,80),('nets',27,.5,0),('sacks',31.5,-.3,20),('crates',36,.5,-10),('sledge',20,.2,10),('barrels',34,1.0,10)]): q=xf(np.array([x,y,z+.02]),M);o.place(n,trans(*q)@scale(.85)@rotz(r+np.degrees(np.arctan2(M[1,0],M[0,0]))),seed=i)
    for i,(n,t,o_) in enumerate([('crates',.12,1.2),('nets',.2,-1.2),('barrels',.31,1.3),('sledge',.42,-.6),('crates',.5,-1.3),('nets',.58,1.2),('sacks',.67,-1.2),('cart',.75,.5),('barrels',.86,-1.3),('upboat',.37,1.2)]): q=a+(b-a)*t+nn*o_;o.place(n,trans(q[0],q[1],z)@rotz(np.degrees(np.arctan2(d[1],d[0]))+rng.uniform(-12,12))@scale(.62),seed=i+20)
    for i,x in enumerate(np.linspace(2,L-2,6)): q=xf(np.array([x,(wh/2-.3),z]),M);r=xf(np.array([x,-(wh/2-.3),z]),M);q=q if q[1]>r[1] else r;o.place('bollard',trans(*q)@scale(.8)@rotz(x*50),seed=i)
    o.mesh('pier_under',m);o.mesh('pier_deck',pier_snow(sl,cap,4,.12))
    c2=ctx(5);m2=c2.m
    for p,h in pl: m2.cyl((p[0],p[1],-3),(p[0],p[1],.45),.165,'harbor_weed',n=8);m2.cyl((p[0],p[1],.45),(p[0],p[1],h),.16,'wood_wet',r1=.15,n=8);m2.sphere((p[0],p[1],h+.02),(.19,.19,.12),'snow_fine',8,5);m2.lathe([(.16,.05),(.27,.10),(.29,.17),(.17,.24)],9,'harbor_rim',M=trans(p[0],p[1],0),caps=False)
    o.mesh('pier_piles',m2);return M,L,z
def build(o):
    ground(o);wall(o);warehouses(o);treadcrane(o);ironcrane(o);cargo(o);furniture(o);return pier(o)

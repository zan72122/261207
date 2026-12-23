"""港の教会(T3の目玉)。原点=塔の正面中央・床面、正面 -Y。塔7m角・頂部 z≒43、身廊・側廊・飛び梁・後陣。"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import numpy as np
from core.mb import *
from core.out import Out as LO
from core import snow as S, grammar as G
from core.grammar import slab
W='town_limestone';K='town_carved'
def arch(w,hs,n=9,k=1.,x=0.,z=0.):
    """尖頭アーチの輪郭(左下→上→右下)。hs: 起拱点の高さ"""
    R=w*k;cx=R-w/2;t1=np.arccos(cx/R);t=np.linspace(0,t1,n);r=np.stack([-cx+R*np.cos(t),hs+R*np.sin(t)],-1);l=np.stack([cx-R*np.cos(t),hs+R*np.sin(t)],-1)
    return np.concatenate([[(-w/2,0)],l,r[::-1][1:],[(w/2,0)]])+[x,z]
def P3(q,y=0.): q=np.asarray(q,float);return np.stack([q[:,0],np.full(len(q),y),q[:,1]],-1)
def area(g): x,y=g[:,0],g[:,1];return .5*np.sum(x*np.roll(y,-1)-y*np.roll(x,-1))
def clip(P,x0,x1,y0,y1):
    '''凸多角形(反時計)を矩形で切る'''
    P=[np.asarray(p,float) for p in P]
    for ax,v,sg in((0,x0,1),(0,x1,-1),(1,y0,1),(1,y1,-1)):
        o=[]
        for i in range(len(P)):
            a,b=P[i],P[(i+1)%len(P)];da,db=(a[ax]-v)*sg,(b[ax]-v)*sg
            if da>=0:o.append(a)
            if da*db<0:o.append(a+(b-a)*da/(da-db))
        P=o
        if len(P)<3:return np.zeros((0,2))
    P=np.array(P);k=np.linalg.norm(P-np.roll(P,1,0),axis=1)>1e-6;return P[k]
class Ch:
    def __init__(s): s.m=MB(5);s.L=[];s.g=1;s.rng=np.random.default_rng(5);s.ice=MB(3)
    def emit(s,q,M,spd,L,p=1.): s.L.append(dict(poly=xf(q,M),spd=spd,L=L))
def tri_light(P,spd,L):
    m=MB(1);m.poly(P,'x');return LO.light_mesh(m,spd=spd,L=L,p=1.,group=0)
def wall(c,M,w,z0,z1,holes=(),mat=W,top=None):
    """外壁(穴あき)。原点=左下、X右、-Y外"""
    q=np.array([(0,z0),(w,z0),(w,z1)]+([tuple(t) for t in top] if top is not None else [])+[(0,z1)],float);hs=[np.asarray(h) for h in holes];uv=np.concatenate([q]+hs) if hs else q
    c.m.poly(xf(P3(q),M),mat,holes=[xf(P3(h[::-1]),M) for h in hs] or None,uv=np.concatenate([q]+[h[::-1] for h in hs]) if hs else q,r=.4)
def lancet(c,M,w,hs,L=2.8,depth=.32,cols=('stained_blue','stained_gold','oil','stained_blue'),mull=True,frame=.13):
    """尖頭の色ガラス窓。M: 窓下端中央(壁外面)。壁側の穴は arch(w,hs)"""
    m=c.m;A=arch(w,hs);O=arch(w+2*frame,hs,x=0);n=len(A)
    V=np.stack([xf(P3(A,0),M),xf(P3(A,depth),M)],1);m.grid(V,K,smooth=False)
    m.sweep(xf(P3(np.concatenate([[A[0]-[0,.05]],A[1:-1],[A[-1]-[0,.05]]]),-.03),M),[(-.09,-.07),(.09,-.07),(.09,.07),(-.09,.07)],K,smooth=False,up=M[:3,1])
    m.box((0,-.08,-.08),(w+.5,.34,.16),K,M=M)
    # 下地と色ガラス: 帯状の小片に色を割り当てる
    top=A[:,1].max();rows=max(3,int(top/.55));nx=2 if w<1.3 else 4;
    PA=A[::-1]*[.97,.985]+[0,.01];acc={}
    for j in range(rows):
        for i in range(nx):
            g=clip(PA,-w/2+w*i/nx+.012,-w/2+w*(i+1)/nx-.012,top*j/rows+.012,top*(j+1)/rows-.012)
            if len(g)<3 or area(g)<.004: continue
            k=cols[int(c.rng.integers(len(cols)))] if (i+j)%2 else cols[0];acc.setdefault((k,int(c.rng.integers(2))),[]).append(xf(P3(g,depth-.02),M))
    for (k,h),ps in acc.items():
        q=MB(1);[q.poly(p,'x') for p in ps];c.L.append(LO.light_mesh(q,spd=k,L=L*(.75,1.3)[h]*(.62 if k=='stained_blue' else 1.),p=1.,group=0))
    m.poly(xf(P3(A,depth),M),'iron')
    for i in range(1,nx): x=-w/2+w*i/nx;zt=np.interp(abs(x),[0,w/2],[top,hs]);m.box((x,depth-.06,zt/2),(.07 if i*2==nx else .03,.10,zt),K if i*2==nx else 'iron',M=M)
def rose(c,M,R=1.7,L=2.3,depth=.3):
    m=c.m;t=np.linspace(0,2*np.pi,41);C=lambda r,y:np.stack([r*np.cos(t),np.full(41,y),r*np.sin(t)],-1);m.grid(np.stack([xf(C(R,0),M),xf(C(R,depth),M)],1)[::-1],K,smooth=True)
    for r,y,w in((R+.12,-.05,.13),(R*.62,depth*.55,.05),(R*.26,depth*.55,.05)): m.tube(xf(C(r,y)[:-1],M),w,K,n=6,closed=True)
    n=12
    for i in range(n):
        a=2*np.pi*(i+.5)/n;m.cyl(xf(np.array([R*.26*np.cos(a),depth*.55,R*.26*np.sin(a)]),M),xf(np.array([R*np.cos(a),depth*.55,R*np.sin(a)]),M),.045,K,n=5)
    m.poly(xf(C(R,depth)[:-1],M),'iron')
    def sec(r0,r1,k,ph,kk):
        q={}
        for i in range(k):
            a=np.linspace(i,i+1,5)*2*np.pi/k+ph;g=np.concatenate([np.stack([r1*np.cos(a),np.full(5,depth-.03),r1*np.sin(a)],-1),np.stack([r0*np.cos(a[::-1]),np.full(5,depth-.03),r0*np.sin(a[::-1])],-1)]);q.setdefault(kk[i%len(kk)],MB(1)).poly(xf(g,M),'x')
        for s_,b in q.items(): c.L.append(LO.light_mesh(b,spd=s_,L=L*(.8 if 'blue' in s_ else 1.),p=1.,group=0))
    f=2*np.pi/n/2;sec(R*.64,R*.98,n,f,('stained_blue','stained_gold'));sec(R*.28,R*.60,n,f,('oil','stained_blue','stained_gold'));sec(.02,R*.24,6,0,('stained_gold',))
def buttress(c,M,h,w=.7,d=1.1,steps=3):
    """段々に痩せる控え壁。原点=壁面の足元"""
    for i in range(steps):
        z0=h*i/steps;z1=h*(i+1)/steps;dd=d*(1-.28*i);c.m.box((0,-dd/2+.05,(z0+z1)/2-(1.5 if i==0 else 0)),(w,dd+.1,z1-z0+(3. if i==0 else 0)),W,M=M,r=.4)
        dn=d*(1-.28*(i+1)) if i<steps-1 else .0;q=np.array([(-w/2-.03,-dd-.04,z1),(w/2+.03,-dd-.04,z1),(w/2+.03,-dn,z1+(dd-dn)*1.1),(-w/2-.03,-dn,z1+(dd-dn)*1.1)]);c.m.poly(xf(q,M),K)
        for s in(-1,1): t=np.array([(s*w/2,-dd,z1),(s*w/2,-dn,z1),(s*w/2,-dn,z1+(dd-dn)*1.1)]);c.m.poly(xf(t if s>0 else t[::-1],M),W)
def clock(c,M,r=1.35):
    m=c.m;m.cyl(xf(np.array([0,.05,0]),M),xf(np.array([0,-.16,0]),M),r+.2,K,n=36);m.lathe([(r,0),(r+.14,0),(r+.14,.09),(r,.05)],36,'gold_paint',M=M@trans(0,-.16,0)@rotx(90),caps=False)
    t=np.linspace(0,2*np.pi,37)[:-1];c.L.append(tri_light(xf(np.stack([(r-.02)*np.cos(t),np.full(36,-.18),(r-.02)*np.sin(t)],-1),M),'moon',3.4))
    for i in range(12):
        A=M@trans(0,-.2,0)@roty(i*30);m.box((0,0,r*.83),(.10 if i%3 else .17,.03,r*.22),'trim_dark',M=A)
    for a,l,w in((139,r*.52,.14),(228,r*.80,.10)): m.box((0,-.24,l/2-.12),(w,.03,l+.24),'trim_dark',M=M@roty(a))
    m.cyl(xf(np.array([0,-.18,0]),M),xf(np.array([0,-.28,0]),M),.12,'gold_paint',n=10)
def pinnacle(m,M,h=2.6,w=.55):
    m.box((0,0,h*.2),(w,w,h*.4),W,M=M);m.lathe([(w*.78,h*.38),(w*.70,h*.44),(.03,h)],4,K,M=M@rotz(45),smooth=False);m.sphere(xf(np.array([0,0,h]),M),.09,K,6,4)
    for k in range(4):   # 角の拳花と、肩・頂に載る雪
        t=.12+.2*k;rr=w*.70*(1-t)+.03*t;[m.sphere(xf(np.array([rr*np.cos(a),rr*np.sin(a),h*(.44+.56*t)]),M@rotz(45)),.055*(1.25-t*.6),K,5,4) for a in np.arange(4)*np.pi/2]
    m.lathe([(w*.80,h*.385),(w*.83,h*.41),(w*.66,h*.47),(w*.52,h*.50)],4,'snow_fine',M=M@rotz(45),caps=False);m.sphere(xf(np.array([0,0,h+.06]),M),(.10,.10,.07),'snow_fine',7,5)
    for a in range(4): m.poly(xf(np.array([(-w/2,-w/2-.02,h*.36),(w/2,-w/2-.02,h*.36),(0,-w/2-.02,h*.6)]),M@rotz(a*90)),K)
def roof(c,x0,x1,y0,y1,z,h,ov=.45,mat='slate'):
    """棟が Y 方向の急な切妻"""
    m=c.m;xm=(x0+x1)/2;sl=h/((x1-x0)/2);zb=z-ov*sl
    for s in(-1,1):
        xe=x0-ov if s<0 else x1+ov;q=[(xe,y0,zb),(xm,y0,z+h),(xm,y1,z+h),(xe,y1,zb)];slab(m,np.array(q if s<0 else q[::-1],float),.2,mat,K)   # 上向きの面を屋根材に(滑落跡で下地が見えるため)
    m.sweep([(xm,y0,z+h+.05),(xm,y1,z+h+.05)],[(-.14,-.08),(.14,-.08),(.05,.16),(-.05,.16)],'town_verdigris',smooth=False)
    for y in np.arange(y0+.8,y1,.9): m.lathe([(.05,0),(.03,.22),(.09,.3),(0,.46)],5,'town_verdigris',M=trans(xm,y,z+h+.18),caps=False)
def ss(a,b,x): t=np.clip((np.asarray(x,float)-a)/(b-a),0,1);return t*t*(3-2*t)
def spire_snow(r0,z0,r1,z1,M,n=8,seed=3):
    '''尖塔の雪: 風下(西南西)の面にまとまって付き、境は高さ方向へゆるく波打つ一本の縁。ほかの面は裾の吹きだまりと稜線際の細い筋だけ'''
    from core import native as nt
    m=MB(seed);wn=nrm(np.array([-.9,-.42,0]));cw=[float((M[:3,:3]@np.array([np.cos(a),np.sin(a),0]))@wn) for a in np.radians(np.arange(n+1)*360/n)];hh=z1-z0
    for k in range(n):
        a0,a1=np.radians([k*360/n,(k+1)*360/n]);A=np.array([np.cos(a0),np.sin(a0)]);B=np.array([np.cos(a1),np.sin(a1)]);u=np.linspace(0,1,27);v=np.linspace(0,1,120);U,W_=np.meshgrid(u,v,indexing='ij');R=r0+(r1-r0)*W_;Z=z0+hh*W_
        X=(A[0]*(1-U)+B[0]*U)*R;Y=(A[1]*(1-U)+B[1]*U)*R;c=nrm(A+B);sl=(r0-r1)/hh;nn=nrm(np.array([c[0],c[1],sl]))
        w=cw[k]*(1-U)+cw[k+1]*U;lo=nt.fbm(np.stack([np.full_like(Z,seed*3.),Z],-1).reshape(-1,2),1/3.4,2,seed=seed).reshape(Z.shape);t=ss(-.05,.05,w-.42-.10*W_+.16*lo)   # 境は面をまたいで連続
        zb=(z1-z0)*W_;fo=.75+.35*nt.fbm(np.stack([(k+U)*2.3,np.zeros_like(U)],-1).reshape(-1,2),1.,2,seed=seed+5).reshape(U.shape);t=np.maximum(t,ss(fo+.16,fo-.16,zb))   # 裾
        ed=np.minimum(U if cw[k]>.12 else 9.,(1-U) if cw[k+1]>.12 else 9.)*R*.76;t=np.maximum(t,.55*ss(.15,.05,ed))   # 稜線際の筋
        if t.max()<.02: continue
        V=np.stack([X,Y,Z],-1)+nn*(t*(.13+.05*np.clip(1-W_*2,0,1))-.03)[...,None];m.grid(V,'snow_fine',M=M,smooth=True,r=.5)
    return m
def build_church():
    import houses as HS
    c=Ch();m=c.m;tw=7.;hT=23.8
    # --- 塔
    m.box((0,tw/2,-4),(tw+.7,tw+.7,8.4),'rubble',skip='-z');m.box((0,tw/2,.5),(tw+.4,tw+.4,1.),W)
    F=[trans(-tw/2,0,0),trans(tw/2,0,0)@rotz(90),trans(tw/2,tw,0)@rotz(180),trans(-tw/2,tw,0)@rotz(-90)]
    door=arch(2.3,2.5,x=tw/2,z=1.0);win=arch(1.0,2.6,x=tw/2,z=15.1)
    t=np.linspace(0,2*np.pi,41)[:-1];ros=np.stack([tw/2+1.7*np.cos(t),9.2+1.7*np.sin(t)],-1)
    for i,A in enumerate(F):
        lo=[] if i else [ros,door];side=arch(.8,2.2,x=tw/2,z=8.);lo=lo if i==0 else ([side] if i!=2 else [])
        wall(c,A,tw,1.0,14.2,lo)
        if i in(1,3): lancet(c,A@trans(tw/2,0,8.),.8,2.2)
        # 鐘楼階: 大きな二連の開口
        b=[arch(1.35,3.6,x=tw/2+s*1.25,z=15.) for s in(-1,1)];wall(c,A,tw,14.2,hT,b)
        for s in(-1,1):
            B=A@trans(tw/2+s*1.25,0,15.);a=arch(1.35,3.6);m.grid(np.stack([xf(P3(a,0),B),xf(P3(a,.8),B)],1),K,smooth=False);m.sweep(xf(P3(a,-.04),B),[(-.08,-.08),(.08,-.08),(.08,.08),(-.08,.08)],K,smooth=False,up=B[:3,1])
            for k in range(3): m.box((0,.40,.22+.34*k),(1.35,.50,.055),'wood_mid',M=B@trans(0,.40,.22+.34*k)@rotx(-32)@trans(0,-.40,-.22-.34*k))   # 下半分だけのよろい板(幅広・斜め)
            m.box((0,.40,.05),(1.35,.5,.12),K,M=B)
        for z,e in((1.0,.22),(6.6,.16),(14.2,.24),(19.6 if False else 14.6,.14),(hT,.36),(hT+.3,.5)): m.box((tw/2,-e/2+.02,z),(tw+2*e,e+.1,.24),K,M=A)
        for k in range(12): m.box((tw*(k+.5)/12,-.16,hT-.4),(.22,.34,.5),K,M=A)     # 軒下の持送り
        for k in range(9): a=arch(.5,.35,5,x=tw*(k+.5)/9,z=13.1);m.sweep(xf(P3(a,-.05),A),[(-.05,-.05),(.05,-.05),(.05,.05),(-.05,.05)],K,smooth=False,up=A[:3,1])
        clock(c,A@trans(tw/2,-.02,21.55),1.12)
        for k in range(3): a=arch(.7,1.3,6,x=tw*.5+(k-1)*1.25,z=11.35);(m.sweep(xf(P3(a,-.05),A),[(-.06,-.06),(.06,-.06),(.06,.06),(-.06,.06)],K,smooth=False,up=A[:3,1]))
        for s in(-1,1): buttress(c,A@trans(tw/2+s*(tw/2-.38),0,0),13.4,.76,1.25,4)
        # 胸壁と燭
        for k in range(5): m.box((tw*(k+.5)/5,-.1,hT+.85),(.75,.3,.85),W,M=A)
        m.box((tw/2,-.1,hT+.5),(tw+.5,.3,.3),W,M=A)
    for x in(-1,1):
        for y in(0,1): pinnacle(m,trans(x*(tw/2+.02),y*tw,hT+.3),3.6,.8)
    # 内部の鐘と灯り
    for x0_ in(-1.25,1.25):   # 開口ごとに一つずつ吊った鐘(中心を開口に合わせ、逆光の輪郭で見せる)
        for y in(tw/2-1.25,tw/2+1.25):
            x=x0_-(.34 if y<tw/2 else -.1)   # 主カメラの視線(東へ10度)に合わせ、正面の鐘を開口の中央に見せる
            m.lathe([(.60,0),(.62,.05),(.50,.16),(.41,.42),(.36,.78),(.27,.98),(.10,1.07),(.02,1.09)],22,'brass',M=trans(x,y,16.55));m.lathe([(.575,-.01),(.45,.2),(.01,.75)],16,'timber_tar',M=trans(x,y,16.55),caps=False);m.sphere((x,y,16.50),.11,'iron',10,7);m.cyl((x,y,16.5),(x,y,17.5),.025,'iron',n=5);m.box((x,y,17.78),(.16,.62,.24),'wood_dark');[m.box((x,y+e*.2,17.66),(.06,.05,.18),'iron') for e in(-1,1)]
    for y in(tw/2-1.25,tw/2+1.25): m.box((0,y,17.98),(tw-1.4,.22,.20),'wood_dark')
    for x in(-1.25,1.25): m.box((x,tw/2,18.18),(.20,tw-1.4,.20),'wood_dark')
    m.box((0,tw/2,14.7),(tw-.2,tw-.2,.1),'wood_mid');m.box((0,tw/2,21.0),(tw-.4,tw-.4,.1),'wood_mid')
    q=MB();q.poly([(1.1,tw/2-1.1,20.6),(-1.1,tw/2-1.1,20.6),(-1.1,tw/2+1.1,20.6),(1.1,tw/2+1.1,20.6)],'x');c.L.append(LO.light_mesh(q,spd='oil',L=26.))   # 開口の頂より上に隠した灯り(下向き)
    # 正面: 入口の段アーチ、扉、薔薇窓、上の三連窓
    D=trans(0,0,1.0)
    for k in range(4): a=arch(2.3+.42*k,2.5);m.sweep(xf(P3(a,.35-.22*k-.1),D),[(-.11,-.11),(.11,-.11),(.11,.11),(-.11,.11)],K,smooth=True,up=(0,1,0))
    a=arch(2.3,2.5);m.grid(np.stack([xf(P3(a,0),D),xf(P3(a,.55),D)],1),K,smooth=False)
    for s in(-1,1):
        m.box((s*.575,.5,2.2),(1.12,.10,2.4),'door_red');[m.box((s*.575,.44,z),(1.0,.04,.09),'iron') for z in(1.5,2.9)];m.sphere((s*.12,.42,2.1),.05,'brass',6,4)
    ty=np.array([(x,z) for x,z in arch(2.2,.1,z=3.4)[1:-1]]);q=MB();q.poly(P3(ty+[0,0],.46),'x');c.L.append(LO.light_mesh(q,spd='stained_gold',L=9.));m.box((0,.45,3.45),(2.3,.14,.14),K)
    for x in(-.55,0,.55): m.box((x,.42,4.1),(.05,.06,1.4),K)
    for s in(-1,1): G.lamp(_ctx(c),trans(s*1.95,-.35,3.6),L=700.)
    rose(c,trans(0,0,9.2),1.7)
    for k in range(5): m.box((0,-.55-.38*k+.1,.86-.19*k-.55),(4.6+.5*k,.9 if k==0 else .42,1.1),'ashlar',bevel=.02)
    g=np.array([(-2.6,0,6.9),(2.6,0,6.9),(0,0,6.9)]) # 入口の切妻飾り
    for s in(-1,1): m.sweep([(s*2.05,-.12,4.6),(0,-.12,7.35)],[(-.12,-.12),(.12,-.12),(.12,.12),(-.12,.12)],K,smooth=False)
    m.lathe([(.05,0),(.18,.25),(.05,.5)],6,K,M=trans(0,-.12,7.3))
    # --- 尖塔(八角・緑青)
    M=trans(0,tw/2,0)@rotz(22.5);r=tw/2*1.0;sp=MB(9);z0=hT+.45
    sp.lathe([(r*1.02,z0),(r*.93,z0+1.6),(.10,z0+16.2)],8,'town_verdigris',M=M,smooth=False)
    for k in range(8):
        a=np.radians(k*45);sp.sweep(xf(np.array([(r*.93*np.cos(a),r*.93*np.sin(a),z0+1.6),(.10*np.cos(a),.10*np.sin(a),z0+16.2)]),M),[(-.09,-.09),(.09,-.09),(.09,.09),(-.09,.09)],'town_verdigris',smooth=False)
    for k in range(4):   # 屋根窓
        A=trans(0,tw/2,0)@rotz(k*90)@trans(0,-r*.74,z0+2.6);sp.box((0,.35,.5),(.9,1.1,1.3),'town_verdigris',M=A);[slab(sp,xf(np.array([(s*.62,-.32,1.0),(s*.62,1.,1.0),(0,1.,1.9),(0,-.32,1.9)][::s]),A),.07,'town_verdigris') for s in(-1,1)];c.L.append(tri_light(xf(np.array([(-.25,-.215,.1),(.25,-.215,.1),(.25,-.215,.7),(0,-.215,1.0),(-.25,-.215,.7)]),A),'window',20.));sp.poly(xf(np.array([(-.5,-.25,1.1),(.5,-.25,1.1),(0,-.25,1.8)]),A),'town_verdigris')
    tip=z0+16.2;sp.cyl((0,tw/2,tip-.3),(0,tw/2,tip+2.6),.05,'iron',n=6);sp.sphere((0,tw/2,tip+.35),.30,'gold',14,10);sp.box((0,tw/2,tip+1.7),(1.0,.07,.07),'gold');sp.box((0,tw/2,tip+1.75),(.07,.07,1.3),'gold')
    sp.extrude(HS.COCK*1.25,.05,'gold',M=trans(0,tw/2-.025,tip+2.45)@rotx(90)@trans(0,0,-.05));[sp.cyl((x,tw/2,tip+2.42),(x*.6-.02,tw/2,tip+2.78),.022,'gold',n=5) for x in(-.10,.10)]   # 風見鶏
    spm=sp.build();m.add(spm)
    # --- 身廊と側廊
    y0,y1=tw-.1,28.;nw=8.;hn=11.4;aw=3.1;ha=5.0;hr=6.6
    m.box((0,(y0+y1)/2,-3.6),(nw+2*aw+.5,y1-y0,8.),'rubble',skip='-z');m.box((0,(y0+y1)/2,.55),(nw+2*aw+.25,y1-y0+.1,.5),K)
    nb=5;bl=(y1-y0)/nb
    for s in(-1,1):
        A=trans(s*(nw/2+aw),y0 if s>0 else y1,0)@rotz(90*s);L_=y1-y0
        hs=[arch(1.15,1.9,x=(i+.5)*bl,z=1.7) for i in range(nb)];wall(c,A,L_,.6,ha,hs);[lancet(c,A@trans((i+.5)*bl,0,1.7),1.15,1.9,L=3.2) for i in range(nb)]
        U=trans(s*nw/2,y0 if s>0 else y1,0)@rotz(90*s);hs=[arch(1.25,1.9,x=(i+.5)*bl,z=7.7) for i in range(nb)];wall(c,U,L_,ha,hn,hs);[lancet(c,U@trans((i+.5)*bl,0,7.7),1.25,1.9,L=3.2,cols=('oil','stained_gold','oil','stained_blue')) for i in range(nb)]
        m.box((L_/2,-.12,hn-.1),(L_,.36,.3),K,M=U);m.box((L_/2,-.10,ha-.1),(L_,.3,.24),K,M=A);[m.box((k*.55+.3,-.12,hn-.42),(.16,.26,.3),K,M=U) for k in range(int(L_/.55))]
        q=[(s*(nw/2+aw+.4),y0,ha-.12),(s*(nw/2+aw+.4),y1,ha-.12),(s*nw/2,y1,ha+2.1),(s*nw/2,y0,ha+2.1)];slab(m,np.array(q if s>0 else q[::-1],float),.18,'slate',K)
        for i in range(nb+1):
            y=np.clip(i*bl,.36,L_-.36);buttress(c,A@trans(y,0,0),ha+1.6,.62,1.1,3);B=A@trans(y,-.35,ha+1.6);pinnacle(m,B,2.6,.55)
            # 飛び梁: 側廊の控え壁の頂から身廊壁へ
            if i%2==0: continue   # 一つおき。斜めから見ても弧と隙間が分かれて読める間隔
            Y=A@trans(y,0,0);ph=np.linspace(0,np.pi/2,12);bx=lambda w_,h_:[(-w_/2,-h_/2),(w_/2,-h_/2),(w_/2,h_/2),(-w_/2,h_/2)]
            m.sweep(xf(np.array([(0,-.3,ha+2.7),(0,aw+.05,ha+5.3)]),Y),bx(.40,.26),W,smooth=False);ar=np.stack([0*ph,aw-(aw+.2)*np.cos(ph),ha+1.4+2.6*np.sin(ph)],-1);m.sweep(xf(ar,Y),bx(.36,.24),K,smooth=False)   # 弧の梁と上の斜めの桁(間は抜ける)
            for v in(.55,1.35,2.15,2.75): zt_=ha+2.7+2.6*(v+.3)/(aw+.35);zb_=ha+1.4+2.6*np.sqrt(max(1-((aw-v)/(aw+.2))**2,0));m.box((0,v,(zb_+zt_)/2),(.16,.13,zt_-zb_),K,M=Y)
            m.sweep(xf(np.array([(0,-.15,ha+2.95),(0,aw-.1,ha+5.42)]),Y),[(-.24,-.10),(.24,-.10),(.17,.10),(0,.16),(-.17,.10)],'snow_fine',scl=[.9,1.1],smooth=True)
            S.icicles(c.rng,xf(np.array([y-.2,.3,ha+1.5]),A),xf(np.array([y-.2,aw*.8,ha+3.2]),A),lmax=.5,mb=c.ice,skip=.3,step=.22)
        S.icicles(c.rng,(s*(nw/2+aw+.45),y0,ha-.3),(s*(nw/2+aw+.45),y1,ha-.3),lmax=.8,mb=c.ice,skip=.3,step=.2);S.icicles(c.rng,(s*(nw/2+.45),y0,hn-.6),(s*(nw/2+.45),y1,hn-.6),lmax=.9,mb=c.ice,skip=.3,step=.2)
    # 身廊の屋根と妻壁
    roof(c,-nw/2,nw/2,y0,y1+.1,hn,hr)
    m.poly([(nw/2,y1,ha),(-nw/2,y1,ha),(-nw/2,y1,hn),(0,y1,hn+hr-.1),(nw/2,y1,hn)],W);m.poly([(-nw/2-aw,y0,.6),(nw/2+aw,y0,.6),(nw/2+aw,y0,ha),(nw/2,y0,ha+2),(nw/2,y0,hn),(0,y0,hn+hr-.1),(-nw/2,y0,hn),(-nw/2,y0,ha+2),(-nw/2-aw,y0,ha)],W);m.poly([(nw/2+aw,y1,.6),(-nw/2-aw,y1,.6),(-nw/2-aw,y1,ha),(-nw/2,y1,ha+2),(nw/2,y1,ha+2),(nw/2+aw,y1,ha)],W)
    for s in(-1,1):   # 大屋根の小さな換気窓(ルカルヌ)
        for y in(y0+4.2,y0+10.4,y0+16.6):
            A=trans(0,y,0)@rotz(90*s);m.box((0,-2.05,14.0),(.86,1.4,1.1),'town_verdigris',M=A);m.box((0,-2.77,14.0),(.56,.04,.80),'wood_dark',M=A);[m.box((0,-2.80,13.72+.18*k),(.56,.05,.05),K,M=A) for k in range(4)];[slab(m,xf(np.array([(e*.66,-3.0,14.4),(e*.66,-1.5,14.4),(0,-1.5,15.3),(0,-3.0,15.3)][::e]),A),.08,'town_verdigris',K) for e in(-1,1)]
        for y in np.arange(y0+1.2,y1-.4,1.5): m.box((s*(nw/2-.55),y,hn+1.05),(.05,.05,.6),'iron')
        [m.tube([(s*(nw/2-.55),y0+.6,hn+z),(s*(nw/2-.55),y1-.3,hn+z)],.03,'iron',n=5) for z in(1.12,1.30)]
    # 後陣(半八角)
    R=nw/2-.1;an=np.radians(np.linspace(0,180,6));pt=np.stack([R*np.cos(an),y1+R*np.sin(an)*.92],-1);ze=8.4
    for i in range(5):
        a,b=pt[i],pt[i+1];w=np.linalg.norm(b-a);u=nrm(b-a);A=np.eye(4);A[:3,0]=(u[0],u[1],0);A[:3,1]=(-u[1],u[0],0);A[:3,3]=(a[0],a[1],0);wall(c,A,w,-6.,ze,[arch(.95,3.0,x=w/2,z=2.4)]);lancet(c,A@trans(w/2,0,2.4),.95,3.,L=3.2);buttress(c,A,7.6,.5,.9,3);m.box((w/2,-.1,ze),(w+.1,.35,.25),K,M=A)
        e=lambda p:np.array([p[0]*1.12,y1+(p[1]-y1)*1.12,ze-.1]);slab(m,np.array([e(a),e(b),(0,y1+.1,ze+5.6)]),.16,'slate',K)
    mesh=m.build()
    cap=S.cap(mesh,depth=.30,res=.13,seed=4,min_z=-1.,min_nz=.42,max_z=hT+3.);f=MB();f.add(mesh);f.add(cap);f.add(spire_snow(r*.93,z0+1.6,.10,z0+16.2,trans(0,tw/2,0)@rotz(22.5)));import houses as HS
    g=MB();g.add(f,trans(0,-y0,0));h=dict(mesh=g.build(),size=dict(w=nw,d=y1-y0,H=hn,ridge=hn+hr,axis='y'),pots=[]);HS.sculpt(h,6,0.,1.);f=MB();f.add(h['mesh'],trans(0,y0,0));return dict(mesh=f.build(),lights=c.L,special={'icicle':c.ice.build()})
def _ctx(c):
    k=G.Ctx(np.random.default_rng(1));k.m=c.m;k.L=c.L;return k
if __name__=='__main__':
    import time;t=time.time();from core import out as O;h=build_church();o=O.Out('town_church');o.proto('church',h['mesh'],h['lights'],h['special']);o.place('church',I4());o.save();print(h['mesh']['V'].max(0),h['mesh']['V'].min(0),len(h['lights']),time.time()-t)

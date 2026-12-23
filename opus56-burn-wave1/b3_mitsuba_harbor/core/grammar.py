"""建物の形状文法(増幅器)。局所座標: 正面の足元中央が原点、正面は -Y を向く、奥行き +Y、上 +Z。基礎は z=-4 まで伸び、斜面でも浮かない。
house(rng, **style) → dict(mesh, lights, special, size) を返す。Out.proto にそのまま渡せる。
 規則: 建物→(基礎, 階×n, 屋根, 付属) / 階→柱間×k / 柱間→{窓, 戸口, 店先, 出窓, 露台, 壁} / 窓→{枠, 桟, 窓台, 鎧戸, 発光面, カーテン, 小物}
 屋根→{切妻(平入り/妻入り), 寄棟, 腰折れ, 段状破風} + {屋根窓, 煙突, 棟飾り, 軒の持送り, 氷柱} → 最後に snow.cap で雪を積もらせる
"""
import numpy as np
from .mb import *
from . import snow as S
from .out import Out
def pick(rng,seq): return seq[int(rng.integers(len(seq)))]
class Ctx:
    def __init__(s,rng): s.rng=rng;s.m=MB(int(rng.integers(1<<31)));s.L=[];s.ice=MB(int(rng.integers(1<<31)));s.g=1
def window(c,M,w,h,st,lit=.62,L=None,spd=None,depth=.16,arch=False,shutter=None,sill=True,mull=(2,3),item=True):
    """M: 窓中心(壁の外面)を原点、-Y が外、X 右、Z 上 の局所枠。壁側の穴は facade が開ける"""
    m,rng=c.m,c.rng;tr=st['trim'];t=.055;hw,hh=w/2,h/2;y1=depth
    for sx in(-1,1): m.box((sx*(hw+t/2),-.02,0),(t*1.5,.10,h+2*t),tr,M=M)
    m.box((0,-.025,hh+t),(w+4*t,.12,t*1.9),tr,M=M);m.box((0,-.05,hh+2.3*t),(w+5.5*t,.17,t*.8),tr,M=M)
    if sill: m.box((0,-.075,-hh-t*.6),(w+4.5*t,.23,t*1.2),tr,M=M)
    # 見込み(窓の側面)
    for a,b in(((-hw,-hh),(-hw,hh)),((hw,hh),(hw,-hh)),((-hw,hh),(hw,hh)),((hw,-hh),(-hw,-hh))): m.quad(*[xf(np.array(p),M) for p in((a[0],0,a[1]),(b[0],0,b[1]),(b[0],y1,b[1]),(a[0],y1,a[1]))],tr)
    ym=.055
    for i in range(1,mull[0]): m.box((-hw+w*i/mull[0],ym,0),(.032 if i*2!=mull[0] else .055,.035,h),tr,M=M)
    for j in range(1,mull[1]): m.box((0,ym,-hh+h*j/mull[1]),(w,.032,.03),tr,M=M)
    q=lambda y,x0,x1,z0,z1:[xf(np.array(p),M) for p in((x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1))]
    m.poly(q(y1,-hw,hw,-hh,hh),'pane_dark')
    c.g+=1;g=c.g;L=L or rng.uniform(9,24);spd=spd or pick(rng,['window','window','window_dim','tungsten','oil'])
    c.L.append(Out.light_quad(*q(y1-.012,-hw,hw,-hh,hh),spd=spd,L=L,p=lit,group=g))
    if rng.random()<.72:   # 透けるカーテン(弱く光る布)
        cw=w*rng.uniform(.16,.30);k=7
        for sx in(-1,1):
            x=np.linspace(0,1,k);bot=1-.45*rng.random()*x if rng.random()<.4 else np.ones(k);X=sx*(hw-cw*(1-x)*1.);yy=y1-.035-.012*np.cos(np.arange(k)*np.pi)
            top=np.stack([X,yy,np.full(k,hh)],-1);low=np.stack([sx*(hw-(hw-np.abs(X))*bot[::-1]),yy,np.full(k,-hh)],-1);G=np.stack([top,low],1);G=G if sx<0 else G[::-1];mm=MB(1);mm.grid(G,'curtain',M=M,smooth=False);b=mm.build();fn=np.cross(b['V'][b['F'][0,1]]-b['V'][b['F'][0,0]],b['V'][b['F'][0,2]]-b['V'][b['F'][0,0]])
            if fn@M[:3,1]>0: b['F']=b['F'][:,::-1]
            c.L.append(Out.light_mesh(b,spd='window_dim',L=L*rng.uniform(.22,.42),p=lit,group=g))
    if item and rng.random()<.45:   # 窓辺の小物の影絵: 鉢・燭台・星
        k=rng.integers(3);x=rng.uniform(-.25,.25)*w
        if k==0: m.lathe([(.05,0),(.07,.10)],7,'rooftile',M=M@trans(x,y1-.075,-hh));m.sphere((x,y1-.075,-hh+.19),(.10,.05,.11),'fir',7,5,M=M)
        elif k==1:
            for i in range(3): m.cyl(xf(np.array([x+(i-1)*.07,y1-.07,-hh]),M),xf(np.array([x+(i-1)*.07,y1-.07,-hh+.13+.05*(i==1)]),M),.011,'cloth_cream',n=5)
        else:
            a=np.linspace(0,2*np.pi,11)[:-1]+np.pi/2;r=np.where(np.arange(10)%2==0,.12,.05);z0=hh*.35;m.poly(xf(np.stack([x+r*np.cos(a),np.full(10,y1-.06),z0+r*np.sin(a)],-1),M),'gold_paint')
    if shutter:
        sw=w*.48
        for sx in(-1,1):
            A=M@trans(sx*(hw+t*1.5+sw/2),-.035,0)@rotz(sx*rng.uniform(-6,4));m.box((0,0,0),(sw,.035,h+t),shutter,M=A)
            for z in(-.3,.3): m.box((0,-.022,z*h),(sw*.86,.02,h*.36),shutter,M=A)
def door(c,M,w,h,st,lit=.8,mat=None):
    m,rng=c.m,c.rng;tr=st['trim'];mat=mat or st.get('door') or pick(rng,['door_red','door_blue','door_green','wood_dark'])
    for sx in(-1,1): m.box((sx*(w/2+.07),-.04,h/2),(.14,.14,h),tr,M=M)
    m.box((0,-.05,h+.09),(w+.36,.18,.18),tr,M=M);m.box((0,-.12,h+.21),(w+.55,.36,.06),tr,M=M)
    m.box((0,.10,h*.39),(w,.05,h*.78),mat,M=M)
    for i in(-1,1):
        for z,hh in((.2,.24),(.56,.30)): m.box((i*w*.23,.068,h*z),(w*.34,.03,h*hh),mat,M=M,bevel=.012)
    m.box((0,.10,h*.89),(w,.05,.04),tr,M=M);q=[xf(np.array(p),M) for p in((-w/2,.11,h*.80),(w/2,.11,h*.80),(w/2,.11,h),(-w/2,.11,h))];c.g+=1;c.L.append(Out.light_quad(*q,spd='window',L=rng.uniform(9,18),p=lit,group=c.g));m.box((0,.09,h*.9),(.03,.03,h*.2),tr,M=M)
    m.sphere((w*.38,.04,h*.42),.03,'brass',7,5,M=M)
    if rng.random()<.6:   # 冬の輪飾り
        t=np.linspace(0,2*np.pi,15)[:-1];p=np.stack([.17*np.cos(t),np.full(14,.03),h*.60+.17*np.sin(t)],-1);m.tube(xf(p,M),.045,'fir',n=6,closed=True);[m.sphere(q,.022,'berry',6,4,M=M) for q in p[::3]+[0,-.04,0]]
def lamp(c,M,L=420.,spd='gas',arm=.32,lit=1.):
    """壁付け灯。M 原点=壁面、-Y へ張り出す"""
    m=c.m;m.tube(xf(np.array([(0,0,-.12),(0,-arm*.6,-.02),(0,-arm,.10)]),M),.014,'iron',n=5);b=M@trans(0,-arm,-.14);m.lathe([(.035,0),(.05,.02),(.05,.04)],6,'iron',M=b);m.lathe([(.10,.25),(.05,.31),(.012,.36)],6,'iron',M=b)
    for k in range(6): a=k*np.pi/3;m.cyl(xf(np.array([.05*np.cos(a),.05*np.sin(a),.03]),b),xf(np.array([.085*np.cos(a),.085*np.sin(a),.26]),b),.006,'iron',n=4)
    g=MB();g.lathe([(.040,.04),(.072,.25)],6,'x',M=b,caps=False,smooth=False);c.g+=1;c.L.append(Out.light_mesh(g,spd=spd,L=L,p=lit,group=c.g))
def facade(c,M,W,floors,st,bays=None,ground='door',lit=.62,shutters=None,zbase=0.):
    """M: 壁左下(外から見て)原点、X 右、Z 上、-Y 外。floors: [(階高, 壁材)]。ground: door|shop|window|blank"""
    rng=c.rng;m=c.m;k=bays or max(1,int(round(W/rng.uniform(1.9,2.5))));bw=W/k;z=zbase;di=int(rng.integers(k))
    for f,(fh,wall) in enumerate(floors):
        holes=[];ops=[]
        for i in range(k):
            x=(i+.5)*bw
            if f==0 and ground in('door','shop') and i==di: w,h=min(.98,bw*.6),min(2.15,fh*.8);holes.append([(x-w/2,z),(x+w/2,z),(x+w/2,z+h),(x-w/2,z+h)]);ops.append(('d',x,z,w,h));continue
            if ground=='blank' and f==0: continue
            if rng.random()<st.get('blank',.06): continue
            if f==0 and ground=='shop': w,h=bw*.80,fh*.62;zc=z+fh*.48
            else: w=min(bw*.52,st.get('win_w',1.05));h=min(fh*.56,st.get('win_h',1.55));zc=z+fh*.54
            holes.append([(x-w/2,zc-h/2),(x+w/2,zc-h/2),(x+w/2,zc+h/2),(x-w/2,zc+h/2)]);ops.append(('s' if f==0 and ground=='shop' else 'w',x,zc,w,h))
        lo=z-(.0);P=lambda q:xf(np.array([(a,0,b) for a,b in q]),M)
        # 戸口の穴は下端に接するので外形へ織り込む
        base=[(0,lo)]
        for o in ops:
            if o[0]=='d': x,w,h=o[1],o[3],o[4];base+=[(x-w/2,lo),(x-w/2,lo+h),(x+w/2,lo+h),(x+w/2,lo)]
        base+=[(W,lo),(W,z+fh),(0,z+fh)];hs=[h for h,o in zip(holes,ops) if o[0]!='d'];q=np.array(base);uv=np.concatenate([q]+[np.array(h) for h in hs]);m.poly(P(base),wall,holes=[P(h) for h in hs] or None,uv=uv,r=st['r'])
        for o in ops:
            A=M@trans(o[1],0,o[2])
            if o[0]=='d':
                door(c,A,o[3],o[4],st,lit=min(1,lit*1.3))
                if rng.random()<.8: lamp(c,A@trans(o[3]/2+.30,0,o[4]*.92))
                m.box((0,-.45,-.09),(o[3]+.7,.9,.18),'ashlar',M=A,bevel=.02);m.box((0,-.95,-.24),(o[3]+1.1,.5,.18),'ashlar',M=A,bevel=.02)
            elif o[0]=='s':
                window(c,A,o[3],o[4],st,lit=min(1,lit*1.45),L=rng.uniform(18,34),mull=(max(2,int(o[3]/.55)),2),item=False)
                goods(c,A,o[3],o[4])
                if rng.random()<.55: awning(c,A@trans(0,0,o[4]/2+.22),o[3]+.5)
            else: window(c,A,o[3],o[4],st,lit=lit,shutter=shutters if bw>o[3]*2.15 else None,mull=st.get('mull',(2,3)))
        z+=fh
        if f<len(floors)-1: m.box((W/2,-.04,z),(W+.06,.12,.13),st['trim'],M=M)
    return z
def goods(c,M,w,h):
    """店先の陳列棚"""
    m,rng=c.m,c.rng
    for z in(-h*.42,-h*.10): m.box((0,.10,z),(w*.96,.06,.02),'wood_mid',M=M)
    for z in(-h*.42+.01,-h*.10+.01):
        x=-w*.44
        while x<w*.42:
            s=rng.uniform(.05,.11);k=rng.integers(4);A=M@trans(x+s,.10,z)
            if k==0: m.lathe([(s*.7,0),(s,s*.6),(s*.8,s*1.5),(s*.3,s*1.9)],7,pick(rng,['berry','door_blue','brass','rooftile']),M=A)
            elif k==1: m.sphere((0,0,s*.8),s*.8,pick(rng,['berry','stucco_ochre','cloth_cream','gold_paint']),7,5,M=A)
            elif k==2: m.box((0,0,s),(s*1.5,.05,s*2),pick(rng,['cloth_red','cloth_blue','cloth_cream','wood_light']),M=A)
            else: m.cyl(xf(np.zeros(3),A),xf(np.array([0,0,s*2.6]),A),s*.32,pick(rng,['cloth_cream','door_green','wood_light']),n=6)
            x+=2*s+rng.uniform(.02,.08)
def awning(c,M,w,d=.75,mat=None):
    rng=c.rng;mat=mat or pick(rng,['canvas_red','canvas_green']);n=int(w/.22);X=np.linspace(-w/2,w/2,n+1)
    for i in range(n): c.m.poly(xf(np.array([(X[i],-.02,0),(X[i],-d,-.34),(X[i+1],-d,-.34),(X[i+1],-.02,0)]),M),mat if i%2 else 'sailcloth',r=.5);c.m.poly(xf(np.array([(X[i],-d,-.34),(X[i],-d,-.50),((X[i]+X[i+1])/2,-d,-.55),(X[i+1],-d,-.50),(X[i+1],-d,-.34)]),M),mat if i%2 else 'sailcloth',r=.5)
    for s in(-1,1): c.m.cyl(xf(np.array([s*w/2,0,-.42]),M),xf(np.array([s*w/2,-d,-.34]),M),.012,'iron',n=4)
def slab(m,P,t,mat,edge=None,uv=None):
    """厚み t の屋根板。P: 上面の四辺形/多角形(外から見て反時計)"""
    P=np.asarray(P,float);n=nrm(np.cross(P[1]-P[0],P[2]-P[0]));Q=P-n*t;m.poly(P,mat,r=.5);m.poly(Q,edge or mat,flip=True)
    for i in range(len(P)): j=(i+1)%len(P);m.poly([Q[i],Q[j],P[j],P[i]],edge or mat)
def roof_gable(c,w,d,z,pitch,st,axis='x',over=.38,rake=.28,chim=1,dormers=0,stepped=False,wall=None,hip=0.):
    """axis='x': 棟が間口方向(平入り) / 'y': 棟が奥行き方向(妻入り)。原点=正面中央地面"""
    m,rng=c.m,c.rng;R=trans(0,d/2,0) if axis=='x' else trans(0,d/2,0)@rotz(90);sp,ln=(d,w) if axis=='x' else (w,d);a=np.radians(pitch);h=sp/2*np.tan(a);mt=st['roof'];tr=st['trim'];t=.16;wall=wall or st['wall'];P=lambda *q:xf(np.array(q,float),R)
    ov=over;zb=z-ov*np.tan(a);rk=0.02 if stepped else rake;X=ln/2+rk;hh=min(hip*h,h*.9);hx=hh/np.tan(a) if hip else 0
    if hip>=.99: hx=min(sp/2,ln/2-.3);slab(m,P((-X,-sp/2-ov,zb),(X,-sp/2-ov,zb),(ln/2-hx,0,z+h),(-ln/2+hx,0,z+h)),t,mt,tr);slab(m,P((X,sp/2+ov,zb),(-X,sp/2+ov,zb),(-ln/2+hx,0,z+h),(ln/2-hx,0,z+h)),t,mt,tr);[slab(m,P((s*X,-s*(sp/2+ov),zb),(s*X,s*(sp/2+ov),zb),(s*(ln/2-hx),0,z+h)),t,mt,tr) for s in(1,-1)]
    else:
        for s in(-1,1): slab(m,P((-s*-X,s*(sp/2+ov),zb),(s*-X,s*(sp/2+ov),zb),(s*-X,0,z+h),(-s*-X,0,z+h)),t,mt,tr)
        for s in(-1,1):   # 破風壁 + 破風板 + 小窓
            q=[(s*ln/2,-s*sp/2,z),(s*ln/2,s*sp/2,z),(s*ln/2,0,z+h-.05)];m.poly(P(*q),wall,uv=np.array([(-sp/2,z),(sp/2,z),(0,z+h)]),r=st['r'])
            for e in(-1,1): A=P((s*(X+.02),e*(sp/2+ov),zb-.02),(s*(X+.02),0,z+h));m.sweep(A,[(-.02,-.17),(.03,-.17),(.03,.06),(-.02,.06)],tr,smooth=False)
            if h>1.7:
                F=R@trans(s*ln/2,0,z+h*.36)@rotz(90 if s>0 else -90);window(c,F,.62,min(.95,h*.34),st,lit=.55,mull=(2,2),item=False)
            if h>3.4: F=R@trans(s*ln/2,0,z+h*.70)@rotz(90 if s>0 else -90);window(c,F,.42,.5,st,lit=.3,mull=(2,2),item=False)
    m.sweep(P((-ln/2+hx-(0 if hip else rk),0,z+h+.02),(ln/2-hx+(0 if hip else rk),0,z+h+.02)),[(-.10,-.05),(.10,-.05),(.05,.06),(-.05,.06)],mt,smooth=False)
    if stepped:   # 段状破風(ハンザ風)
        n=max(3,int(h/.8))
        for s in(-1,1):
            for i in range(n): ww=sp*(1-i/n)+.25;m.box((s*ln/2,0,z+h*(i+.5)/n+.18),(.34,ww,h/n+.02),wall,M=R,r=st['r']);[m.box((s*ln/2,e*(ww/2-.18),z+h*(i+1)/n+.24),(.44,.44,.10),tr,M=R) for e in(-1,1)]
            m.box((s*ln/2,0,z+h+.45),(.40,.55,.75),wall,M=R,r=st['r']);m.box((s*ln/2,0,z+h+.87),(.5,.7,.1),tr,M=R)
    n=max(2,int(ln/.75))   # 軒の持送りと軒樋
    for e in(-1,1):
        for i in range(n+1): x=-ln/2+.1+(ln-.2)*i/n;m.box((x,e*(sp/2+ov*.45),z-.12-ov*.30*np.tan(a)),(.08,ov*.9,.11),tr,M=R)
        y=e*(sp/2+ov+.05);m.tube(P((-X,y,zb-.12),(X,y,zb-.12)),.055,'iron',n=6)
        if st.get('icicles',True): S.icicles(rng,P((-X,y,zb-.17))[0],P((X,y,zb-.17))[0],lmax=st.get('ice_len',.45),mb=c.ice,skip=.35,step=st.get('ice_step',.16))
    for k in range(chim):
        x=rng.uniform(-.38,.38)*ln;y=rng.choice([-1,1])*rng.uniform(.05,.22)*sp;zc=z+h-abs(y)*np.tan(a);H=zc+rng.uniform(.9,1.5);sx=rng.uniform(.5,.75);mat=st.get('chimney','brick');m.box((x,y,(zc-.6+H)/2),(sx,.55,H-zc+.6),mat,M=R);m.box((x,y,H),(sx+.14,.69,.12),'stone',M=R);[m.lathe([(.10,0),(.08,.28),(.10,.34)],8,'rooftile',M=R@trans(x+o,y,H+.06)) for o in((-.14,.14) if sx>.6 else (0,))]
    c.eave=(z,h,a);
    for k in range(dormers):
        x=(k+.5)/dormers*ln*.86-ln*.43;e=-1 if axis=='x' else rng.choice([-1,1]);dw,dh=1.25,1.35;y=sp/2*.62;zr=z+h-y*np.tan(a);A=R@trans(x,e*y,zr)@(rotz(0) if e<0 else rotz(180));L=dh/np.tan(a)+.1
        hq=[(-.33,.30),(.33,.30),(.33,1.15),(-.33,1.15)];m.poly(xf(np.array([(-dw/2,0,-.05),(dw/2,0,-.05),(dw/2,0,dh),(0,0,dh+.62),(-dw/2,0,dh)]),A),wall,holes=[xf(np.array([(p,0,q) for p,q in hq]),A)],r=st['r']);window(c,A@trans(0,0,.725),.66,.85,st,lit=.6,mull=(2,2),item=False,sill=True)
        for s in(-1,1): m.poly(xf(np.array([(s*dw/2,0,-.05),(s*dw/2,L,dh),(s*dw/2,0,dh)][::s]),A),wall,r=st['r']);L2=(dh+.62)/np.tan(a)+.15;slab(m,xf(np.array([(s*(dw/2+.18),-.22,dh-.17),(s*(dw/2+.18),L,dh-.17),(0,L2,dh+.62),(0,-.22,dh+.62)][::s]),A),.10,mt,tr)
def house(rng,w=7.,d=8.5,floors=2,fh=(2.9,2.7),wall='plank_red',base='stone',roof='slate',trim='trim_white',pitch=46,axis=None,ground='door',lit=.6,shutters=None,dormers=None,chim=None,stepped=False,hip=0.,over=.38,snow=.24,snow_res=.085,wall0=None,quoins=True,back=True,extra=None,icicles=True,**kw):
    """1棟を生成。extra(c,info) で区画独自の付属(看板・露台・外階段など)を足せる(雪は最後に積もる)"""
    c=Ctx(rng);m=c.m;st=dict(wall=wall,roof=roof,trim=trim,r=float(rng.random()),icicles=icicles,**kw);axis=axis or pick(rng,['x','y'])
    fl=[(fh[0] if i==0 else fh[min(1,len(fh)-1)],(wall0 or wall) if i==0 else wall) for i in range(floors)];H=sum(f[0] for f in fl);b=.35
    m.box((0,d/2,-1.85),(w+.16,d+.16,4.4),base,skip='-z')
    A=[trans(-w/2,0,b),trans(w/2,0,b)@rotz(90),trans(w/2,d,b)@rotz(180),trans(-w/2,d,b)@rotz(-90)]
    facade(c,A[0],w,fl,st,ground=ground,lit=lit,shutters=shutters)
    facade(c,A[1],d,fl,dict(st,blank=.30),ground='window',lit=lit*.8,shutters=shutters);facade(c,A[3],d,fl,dict(st,blank=.30),ground='window',lit=lit*.8,shutters=shutters)
    facade(c,A[2],w,fl,dict(st,blank=.25),ground='window' if back else 'blank',lit=lit*.8)
    if quoins:
        for x,y in((-w/2,0),(w/2,0),(w/2,d),(-w/2,d)): m.box((x,y,b+H/2),(.20,.20,H),trim)
    m.box((0,d/2,b+H-.06),(w+.18,d+.18,.16),trim)
    roof_gable(c,w,d,b+H,pitch,st,axis=axis,over=over,dormers=dormers if dormers is not None else int(rng.integers(0,3)) if axis=='x' else 0,chim=chim if chim is not None else int(rng.integers(1,3)),stepped=stepped,hip=hip)
    info=dict(w=w,d=d,H=b+H,axis=axis,pitch=pitch,ridge=b+H+(d if axis=='x' else w)/2*np.tan(np.radians(pitch)),st=st)
    if extra: extra(c,info)
    return finish(c,info,snow,snow_res)
def finish(c,info,snow=.24,snow_res=.085,**k):
    mesh=c.m.build()
    if snow>0: cap=S.cap(mesh,depth=snow,res=snow_res,seed=int(c.rng.integers(9999)),min_z=-1.,exclude=('fir','berry'),**k);full=MB();full.add(mesh);full.add(cap);mesh=full.build()
    return dict(mesh=mesh,lights=c.L,special={'icicle':c.ice.build()} if c.ice.n else {},size=info)

"""M5 山の暮らしの灯: 石の鉄道高架橋と汽車 / 山腹の修道院とつづら折り / 索道 / 山小屋と松明滑降 / 岬の見張り塔の篝火 / 氷瀑 / スキー跡。位置は主カメラからの可視区間に合わせてある"""
import numpy as np
from core.mb import *
from core import out as O,terrain as T,native as nt,snow as S
import relief as RL
Q=O.Out
def lamp_box(c,s,spd='oil',L=120.):
    """小さな八面体の灯(火屋)"""
    c=np.asarray(c,float);V=c+np.array([[1,0,0],[0,1,0],[-1,0,0],[0,-1,0],[0,0,1.3],[0,0,-1.1]])*s;F=np.array([[0,1,4],[1,2,4],[2,3,4],[3,0,4],[1,0,5],[2,1,5],[3,2,5],[0,3,5]]);return dict(kind='mesh',V=V.astype(np.float32),F=F.astype(np.uint32),spd=spd,L=float(L),p=1.,group=0)
def resample(P,d):
    P=np.asarray(P,float);L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P[:,:2],axis=0),axis=1))]);n=max(2,int(round(L[-1]/d))+1);t=np.linspace(0,L[-1],n);return np.stack([np.interp(t,L,P[:,k]) for k in range(P.shape[1])],-1),t
def H(x,y): return float(RL.height(np.array([float(x)]),np.array([float(y)]),False)[0])
def local(a,b,z=0.):
    """a→b を +X とする局所座標(鉛直保持)"""
    d=nrm(np.array([b[0]-a[0],b[1]-a[1],0.]));return frame(np.array([a[0],a[1],z]),d,np.array([-d[1],d[0],0]),np.array([0,0,1.])),float(np.hypot(b[0]-a[0],b[1]-a[1]))
# ------------------------------------------------ 鉄道
def rail_line(): return RL.rail()
def viaduct(o,log,keep):
    P=rail_line();C,s=resample(P,13.4);m=MB(3);rng=np.random.default_rng(4);W=2.7;n=len(C);dk=1.15;lamps=[];piers=0
    g=RL.height(C[:,0],C[:,1],False);ht=C[:,2]-dk-g
    for i in range(n-1):
        a,b=C[i],C[i+1];M,l=local(a,b,0.);za,zb=a[2],b[2];tall=max(ht[i],ht[i+1]);keep.append(((a+b)/2)[:2])
        zt=lambda x:za+(zb-za)*x/l
        if tall>2.2:   # アーチ橋
            pw=1.35;r=(l-2*pw)/2;gm=min(H(a[0],a[1]),H(b[0],b[1]))-3.;rise=min(r,max(1.2,tall-1.5));spring=min(za,zb)-dk-1.1-rise;th=np.linspace(np.pi,0,13);arc=np.stack([l/2+r*np.cos(th),spring+rise*np.sin(th)],-1);pts=[(0,min(gm,spring-2)),(pw,min(gm,spring-2)),*arc,(l-pw,min(gm,spring-2)),(l,min(gm,spring-2)),(l,zt(l)-dk+.02),(0,zt(0)-dk+.02)]
            m.extrude(np.array(pts),2*W,'ashlar',M@frame((0,W,0),(1,0,0),(0,0,1),(0,-1,0)),side='stone')
            # 迫石の縁取りと橋脚の控え
            for sy in(-1,1): m.sweep([xf(np.array([[p[0],sy*(W+.02),p[1]]]),M)[0] for p in arc],[(-.35,-.18),(.35,-.18),(.35,.18),(-.35,.18)],'ashlar',up=(0,0,1),caps=True,smooth=False)
            hp=spring-(H(a[0],a[1])-3.)
            if hp>0:
                k=min(.045*hp,2.2);V=[];bz=H(a[0],a[1])-3.
                for z,e in((bz,k),(spring,0.)): V+=[(-pw-e*.5,-W-.35-e,z),(pw+e*.5,-W-.35-e,z),(pw+e*.5,W+.35+e,z),(-pw-e*.5,W+.35+e,z)]
                V=xf(np.array(V),M);m.raw(V,[[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7],[4,5,6],[4,6,7]],'stone',smooth=False);m.box((0,0,spring+.1),(2*pw+.9,2*W+1.4,.45),'ashlar',M);m.box((0,0,spring+.42),(2*pw+.8,2*W+1.3,.22),'snow_far',M);piers+=1
        # 床版・胸壁・笠木・雪
        def bar(y0,y1,z0,z1,mat):
            V=np.array([(x,y,zt(x)+z) for x in(0,l) for y,z in((y0,z0),(y1,z0),(y1,z1),(y0,z1))]);m.raw(xf(V,M),[[0,4,5],[0,5,1],[1,5,6],[1,6,2],[2,6,7],[2,7,3],[3,7,4],[3,4,0]],mat,smooth=False)
        bar(-W-.5,W+.5,-dk,-.55,'ashlar');bar(-W,W,-.6,-.12,'snow_packed')
        for y in(-W-.35,W): bar(y,y+.35,-.55,.85,'stone');bar(y-.08,y+.43,.85,1.02,'ashlar');bar(y-.03,y+.38,1.02,1.24+.08*rng.random(),'snow_far')
        for y in(-.75,.75): bar(y-.05,y+.05,-.14,.04,'steel')
        if i%2==0:
            p=xf(np.array([[0,-W-.2,zt(0)]]),M)[0];m.cyl(p,p+[0,0,3.6],.09,'iron',n=5);m.box(tuple(p+[0,0,4.35]),(.62,.62,.10),'iron');m.lathe([(.42,0),(.12,.34),(.02,.42)],6,'snow_far',trans(*(p+[0,0,4.4])));lamps.append(p+[0,0,3.98])
    for p in lamps: o.light(lamp_box(p,.26,'gas',330))
    # 坑口
    for e,(a,b) in enumerate(((C[0],C[1]),(C[-1],C[-2]))):
        M,l=local(a,b,a[2]-1.);th=np.linspace(np.pi,0,15);arc=[(3.0*np.cos(t),2.9+3.0*np.sin(t)) for t in th];out=[(-6.2,-4),(6.2,-4),(6.2,6.4),(4.6,7.6),(-4.6,7.6),(-6.2,6.4)]
        m.extrude(np.array(out),1.6,'ashlar',M@frame((-1.,0,0),(0,1,0),(0,0,1),(1,0,0)),holes=[np.array([(-3.,-3.9),(3.,-3.9),*arc[::-1]])],side='stone');m.box((-.2,0,7.75),(1.9,9.6,.45),'snow_far',M);o.light(dict(lamp_box(xf(np.array([[.9,3.8,4.6]]),M)[0],.28,'gas',360)))
    o.mesh('viaduct',m);log('高架橋 スパン',n-1,'橋脚',piers,'灯',len(lamps),'最大高',ht.max().round(1));return C,s
def train(o,C,s,at,cars=6):
    m=MB(9);rng=np.random.default_rng(6);Lt=0;q=at
    def pose(q): x=[np.interp(q,s,C[:,k]) for k in range(3)];return np.array(x)
    for c in range(cars+1):
        ln=11.2 if c==0 else 13.2;a=pose(q);b=pose(q+ln);d=nrm(b-a);x=d;y=nrm(np.cross([0,0,1.],x));z=np.cross(x,y);M=frame(a+z*.05,x,y,z);r=rng.random()
        if c<cars:   # 客車(窓灯り)。機関車は進行方向の先頭 = 最後に置く
            col=('plank_green','plank_red','plank_ochre')[c%3] if c<cars-1 else 'vplank_tar'
            m.box((ln/2,0,.75),(ln-.6,2.5,.35),'iron',M);m.box((ln/2,0,2.05),(ln-.8,2.75,2.3),col,M,bevel=.05,r=r);t=np.linspace(0,np.pi,9);m.extrude(np.array([(-1.55,0),(1.55,0),*[(1.55*np.cos(k),.72*np.sin(k)) for k in t[1:-1]]]),ln-.5,'slate',M@frame((.25,0,3.2),(0,1,0),(0,0,1),(1,0,0)),smooth=True);m.extrude(np.array([(-1.40,.12),(1.40,.12),*[(1.5*np.cos(k),.72*np.sin(k)+.24) for k in t[1:-1]]]),ln-.7,'snow_far',M@frame((.35,0,3.2),(0,1,0),(0,0,1),(1,0,0)),smooth=True)
            for w in(1.7,ln-1.7):
                for yy in(-.75,.75):
                    for dx in(-.8,.8): m.cyl(xf(np.array([[w+dx,yy-.07,.45]]),M)[0],xf(np.array([[w+dx,yy+.07,.45]]),M)[0],.45,'iron',n=10)
            for sy in(-1,1):
                for k in range(7 if c<cars-1 else 2):
                    x0=1.35+k*1.62;P=np.array([[x0,sy*1.39,1.95],[x0+1.05,sy*1.39,1.95],[x0+1.05,sy*1.39,2.85],[x0,sy*1.39,2.85]]);P=xf(P if sy<0 else P[::-1],M);o.light(O.Out.light_quad(*P,spd='window',L=30.));q0=xf(np.array([[x0+.52,sy*1.40,3.0]]),M)[0];m.box((x0+.52,sy*1.395,1.88),(1.25,.08,.10),'trim_cream',M)
        else:
            m.box((ln/2,0,.85),(ln-.8,2.3,.4),'iron',M);m.cyl(xf(np.array([[3.4,0,2.35]]),M)[0],xf(np.array([[ln-.9,0,2.35]]),M)[0],1.0,'hull_black',n=16);m.cyl(xf(np.array([[ln-.9,0,2.35]]),M)[0],xf(np.array([[ln-.6,0,2.35]]),M)[0],.92,'iron',r1=.5,n=16);m.box((1.9,0,2.35),(2.9,2.6,2.7),'hull_red',M,bevel=.05);m.box((1.9,0,3.82),(3.3,3.0,.16),'iron',M);m.box((1.9,0,3.98),(3.1,2.8,.2),'snow_far',M);m.lathe([(.26,0),(.26,1.0),(.42,1.25),(.42,1.5),(.3,1.5)],10,'iron',M@trans(ln-1.9,0,3.25));m.lathe([(.42,0),(.40,.45),(.1,.75)],10,'brass',M@trans(6.2,0,3.2))
            for w in(2.2,4.3,6.0,7.7,9.6):
                rr=.8 if 3<w<8.5 else .42
                for yy in(-1.0,1.0): m.cyl(xf(np.array([[w,yy-.09,rr]]),M)[0],xf(np.array([[w,yy+.09,rr]]),M)[0],rr,'iron',n=14)
            for sy in(-1,1): P=np.array([[1.3,sy*1.32,2.5],[2.5,sy*1.32,2.5],[2.5,sy*1.32,3.4],[1.3,sy*1.32,3.4]]);P=xf(P if sy<0 else P[::-1],M);o.light(O.Out.light_quad(*P,spd='hearth',L=60.))
            o.light(lamp_box(xf(np.array([[ln-.45,0,3.35]]),M)[0],.30,'tungsten',900));stack=xf(np.array([[ln-1.9,0,4.9]]),M)[0];mv=x
        q+=ln+.45
    # 煙: 煙突から後ろへ流れる湯気の塊(雑音で変位した球の連なり = 不透明の雪雲状の立体)
    st=MB(12);k=0
    for i in range(64):
        t=i/63.;p=stack-mv*(1.+t*46)+np.array([rng.normal(0,.3+1.6*t),rng.normal(0,.3+1.5*t),.5+7.*t**.6+rng.normal(0,.3+t)]);r=(.5+1.9*t**.75)*rng.uniform(.6,1.25);n1,n2=22,13;u=np.linspace(0,2*np.pi,n1+1);v=np.linspace(-np.pi/2,np.pi/2,n2);U,Vv=np.meshgrid(u,v,indexing='ij');D=np.stack([np.cos(U)*np.cos(Vv),np.sin(U)*np.cos(Vv),np.sin(Vv)],-1);q1=nt.fbm((D*r+p).astype(np.float32),1/(r*.8),4,seed=5,kind='billow');st.grid(p+D*(r*(1+.42*q1))[...,None],'mountains_steam',smooth=True)
    o.mesh('train',m);o.mesh('steam',st);return q
# ------------------------------------------------ 建物の小道具
def gable(m,M,w,d,h,rh,wall,roof='slate',snowt=.35,eave=.5):
    """局所: 正面-Y、中心原点。壁+切妻+雪屋根"""
    m.box((0,0,h/2-1.5),(w,d,h+3),wall,M)
    for sy in(-1,1): m.poly(xf(np.array([(-w/2,sy*d/2,h),(w/2,sy*d/2,h),(0,sy*d/2,h+rh)])[::1 if sy<0 else -1],M),wall)
    for sx in(-1,1):
        L=np.hypot(w/2+eave,rh*(1+2*eave/w));a=np.arctan2(rh,w/2);x0,z0=sx*(w/2+eave),h-eave*np.tan(a)
        for t0,t1,mt,e in((0.,.22,roof,0.),(.22,.22+snowt,'snow_far',-.12)):
            n=np.array([np.sin(a)*sx,0,np.cos(a)]);p=[np.array([x0*(1+e*.1),-d/2-eave-e,z0]),np.array([x0*(1+e*.1),d/2+eave+e,z0]),np.array([0,d/2+eave+e,h+rh]),np.array([0,-d/2-eave-e,h+rh])];V=np.array([q+n*t0 for q in p]+[q+n*t1 for q in p]);F=[[0,1,2],[0,2,3],[4,6,5],[4,7,6],[0,5,1],[0,4,5],[1,6,2],[1,5,6],[2,7,3],[2,6,7],[3,4,0],[3,7,4]];F=np.array(F);F=F[:,::-1] if sx<0 else F;m.raw(xf(V,M),F,mt,smooth=False)
def win(o,m,M,x,y,z,w,h,n,L=18.,spd='window',arch=False,frame_mat='ashlar'):
    """法線 n=(±x|±y) を向く灯り窓。枠と十字桟つき"""
    n=np.asarray(n,float);u=np.array([-n[1],n[0],0.]);c=np.array([x,y,z]);b=c+n*.05
    P=[b-u*w/2,b+u*w/2,b+u*w/2+[0,0,h],b-u*w/2+[0,0,h]];o.light(O.Out.light_quad(*xf(np.array(P),M),spd=spd,L=L))
    F=M@frame(c+n*.09,u,np.array([0,0,1.]),np.cross(u,[0,0,1.]));t=.10
    for cx,cy,sx,sy in((0,-.06,w+.36,.16),(0,h+.05,w+.36,.18),(-w/2-.08,h/2,.18,h),(w/2+.08,h/2,.18,h),(0,h/2,.06,h),(0,h*.62,w,.06)): m.box((cx,cy,0),(sx,sy,.14),frame_mat,F)
def monastery(o,log,keep):
    x,y=152.,1352.;z=H(x,y)-.6;m=MB(21);M=trans(x,y,z)@rotz(7.);rng=np.random.default_rng(3)
    # 岩盤の基壇(擁壁)
    th=np.linspace(0,2*np.pi,15)[:-1];R=np.array([1.,.95,1.05,.92,1.,1.08,.95,1.,1.04,.93,1.,1.06,.95,1.])*1;b=np.stack([np.cos(th)*30*R,np.sin(th)*17*R],-1)
    m.extrude(b,17,'rubble',M@trans(0,0,-16.4));m.extrude(b*.985,.5,'snow_far',M@trans(0,0,.55))
    for i in range(14):   # 胸壁と控え壁
        a,c=b[i],b[(i+1)%14];F,l=local(a,c,0.);m.box((l/2,0,.75),(l,.6,1.5),'stone',M@F);m.box((l/2,0,1.62),(l,.9,.3),'snow_far',M@F);m.box((0,-.5,-5.5),(1.5,1.9,13),'stone',M@F);m.box((0,-.5,1.15),(1.5,1.9,.35),'snow_far',M@F)
    # 聖堂: 身廊+側廊+後陣+鐘楼
    N=M@trans(2,2,0);gable(m,N@rotz(90),9.5,27,10.5,7.2,'ashlar','slate');
    for sy in(-1,1):
        m.box((0,sy*6.8,2.3),(23,4.2,7.6),'ashlar',N);V=np.array([(-11.8,sy*4.75,8.6),(11.8,sy*4.75,8.6),(11.8,sy*9.2,5.9),(-11.8,sy*9.2,5.9)]);V=np.concatenate([V,V+[0,0,.5]]);F=np.array([[4,5,6],[4,6,7],[0,2,1],[0,3,2],[3,6,2],[3,7,6],[0,5,4],[0,1,5],[1,6,5],[1,2,6],[0,7,3],[0,4,7]]);m.raw(xf(V,N),F[:,::-1] if sy>0 else F,'snow_far',smooth=False)
        for k in range(6):
            X=-10+k*4.;win(o,m,N,X,sy*4.78,8.9,.95,1.5,(0,sy,0),20.,'stained_gold' if k%2 else 'window');win(o,m,N,X,sy*8.93,2.0,1.1,2.9,(0,sy,0),24.);m.box((X+2,sy*9.2,1.8),(.8,1.0,7.6),'stone',N)
    m.lathe([(4.6,-3),(4.6,8.2)],12,'ashlar',N@trans(13.5,0,0),caps=False);m.lathe([(5.0,8.2),(4.2,9.6),(2.4,11.4),(.05,12.4)],12,'snow_far',N@trans(13.5,0,0),caps=False)
    for a in(-60,-20,20,60): win(o,m,N@trans(13.5,0,0)@rotz(a),4.55,0,3.0,.9,3.2,(1,0,0),26.,'stained_gold')
    # 正面(西)の塔
    K=N@trans(-16.3,0,0);m.box((0,0,12),(6.6,6.6,30),'ashlar',K)
    for h_,e in((9.,.5),(17.5,.5),(27.,.8)): m.box((0,0,h_),(6.6+e,6.6+e,.5),'ashlar',K);m.box((0,0,h_+.36),(6.6+e*.9,6.6+e*.9,.24),'snow_far',K)
    m.lathe([(4.6,0),(3.4,2.2),(1.6,8.0),(.10,13.6)],8,'copper_green',K@trans(0,0,27.3)@rotz(22.5),smooth=False,caps=False);m.lathe([(4.7,.1),(3.52,2.25),(2.6,5.0),(2.45,5.0),(3.3,2.2),(4.45,.1)],8,'snow_far',K@trans(0,0,27.35)@rotz(22.5),smooth=False,caps=False);m.cyl(xf(np.array([[0,0,40.6]]),K)[0],xf(np.array([[0,0,43.6]]),K)[0],.12,'gold',n=6);m.box((0,0,42.6),(1.5,.2,.2),'gold',K@rotz(20))
    for n_ in((1,0,0),(-1,0,0),(0,1,0),(0,-1,0)):
        n3=np.array(n_,float);u=np.array([-n3[1],n3[0],0]);
        for s_ in(-1.35,1.35): c=n3*3.32+u*s_;win(o,m,K,c[0],c[1],19.6,1.35,4.9,n_,38.,'candle')
        c=n3*3.32;win(o,m,K,c[0],c[1],11.0,1.2,3.2,n_,15.)
    # 回廊・宿坊
    for (cx,cy,rz,w,d,h,rh,nw) in((-3,-11.6,0,8,30,7.6,4.2,8),(-23.5,-3,90,7.4,15,6.4,4.4,4),(22,-6.5,90,7,13,6.4,3.8,3)):
        B=M@trans(cx,cy,0)@rotz(90-rz);gable(m,B,w,d,h,rh,'stucco_cream' if w<8 else 'stone','rooftile')
        for k in range(nw):
            Y=-d/2+(k+.5)*d/nw
            for sx in(-1,1):
                for z0 in(1.75,4.5):
                    if rng.random()<.74 and z0+1.5<h: win(o,m,B,sx*(w/2+.02),Y,z0,1.15,1.6,(sx,0,0),rng.uniform(14,28),rng.choice(['window','window_dim','oil']),frame_mat='trim_dark')
        for sy in(-1,1): win(o,m,B,0,sy*(d/2+.02),h+.6,.9,1.2,(0,sy,0),16.)
        p=xf(np.array([[w*.22,d*.2,h+rh*.55]]),B)[0];m.box(tuple(p+[0,0,1.2]),(1.,1.,3.4),'brick',None);m.box(tuple(p+[0,0,3.05]),(1.3,1.3,.3),'snow_far')
    # 糸杉ならぬ唐檜の植え込み、中庭の灯
    for (lx,ly) in((-9,14.5),(9,14.8),(26,3),(-28,8),(14,-16),(-14,-16.5),(27,-12)): p=xf(np.array([[lx,ly,1.]]),M)[0];m.cyl(p,p+[0,0,2.8],.08,'iron',n=5);m.box(tuple(p+[0,0,3.5]),(.6,.6,.08),'iron');o.light(lamp_box(p+[0,0,3.14],.27,'oil',300))
    o.mesh('monastery',m);[keep.append((x+a,y+b_)) for a in range(-32,33,12) for b_ in range(-20,21,12)];log('修道院 z',round(z,1));return M
def zigzag(o,log,keep):
    """港町の裏から修道院へのつづら折り: 圧雪の道(両側に雪の土手)と灯りの列"""
    P=[(118,1118),(170,1122),(205,1136),(120,1158),(45,1180),(120,1207),(205,1228),(120,1250),(60,1272),(115,1296),(185,1312),(150,1334)];P=spline(np.array(P,float),150);x,y=P[:,0],P[:,1];z=RL.height(x,y);m=MB(31);t=nrm(np.gradient(P,axis=0));nn=np.stack([-t[:,1],t[:,0]],-1);prof=[(-6.4,-.9,0),(-2.5,.28,0),(-1.75,.34,0),(-1.3,-.02,1),(1.3,-.02,1),(1.75,.34,0),(2.5,.28,0),(6.4,-.9,0)];zz=np.maximum(np.maximum(RL.height(x+nn[:,0]*1.6,y+nn[:,1]*1.6),RL.height(x-nn[:,0]*1.6,y-nn[:,1]*1.6)),z)+.05
    ed=lambda a:np.minimum(RL.height(x+nn[:,0]*a,y+nn[:,1]*a)-.35,zz);G_=np.stack([np.stack([x+nn[:,0]*a,y+nn[:,1]*a,ed(a) if abs(a)>3 else zz+b],-1) for a,b,_ in prof],1);m.grid(G_[:,:4],'snow_far');m.grid(G_[:,3:5],'mountains_track');m.grid(G_[:,4:],'snow_far');n=0
    for i in range(0,len(P),4):
        s=1 if (i//4)%2 else -1;p=np.array([x[i]+nn[i,0]*2.6*s,y[i]+nn[i,1]*2.6*s,zz[i]]);m.cyl(p-[0,0,.8],p+[0,0,2.6],.07,'timber_tar',n=5);m.box(tuple(p+[0,0,3.25]),(.55,.55,.10),'iron');m.box(tuple(p+[0,0,3.36]),(.5,.5,.14),'snow_far');o.light(lamp_box(p+[0,0,2.92],.23,'oil',260));n+=1
    for i in range(0,len(P),3): keep.append((x[i],y[i]))
    o.mesh('zigzag',m);log('つづら折り 灯',n)
# ------------------------------------------------ 索道
def ropeway(o,log,keep):
    st=[(-22,1283),(18,1394),(70,2020),(120,2720),*[tuple(float(v) for v in RL.turn(*q)) for q in((905,3560),(1010,4010),(1190,4560))]];pts=[];m=MB(41)
    for i,(x,y) in enumerate(st):
        z=H(x,y);h=(9,17,22,24,26,20,9)[i];pts.append(np.array([x,y,z+h]));keep.append((x,y))
        if i in(0,len(st)-1):
            M=trans(x,y,z-.4)@rotz(-12);gable(m,M,11,15,6.5,4.2,'vplank_red' if i==0 else 'rubble','shingle');[win(o,m,M,sx*5.52,Y,2.2,1.5,1.7,(sx,0,0),24.,frame_mat='trim_cream') for sx in(-1,1) for Y in(-4.5,0,4.5)];[win(o,m,M,X,-7.52,2.2,1.4,1.7,(0,-1,0),26.,frame_mat='trim_cream') for X in(-3,3)];m.box((0,9.2,4.6),(6.5,4.,8.6),'vplank_tar',M);m.box((0,9.2,9.2),(7.2,4.8,.5),'snow_far',M);continue
        for sx in(-1,1):   # 四脚トラス塔
            for sy in(-1,1): m.cyl((x+sx*2.4,y+sy*2.4,z-2),(x+sx*.5,y+sy*.5,z+h),.16,'iron',n=5,r1=.10)
        for k in range(1,7):
            t=k/7.;w=2.4-1.9*t;Z=z+h*t
            for (a,b_) in(((-w,-w),(w,-w)),((w,-w),(w,w)),((w,w),(-w,w)),((-w,w),(-w,-w))): t2=(k+1)/7.;w2=2.4-1.9*min(t2,1);m.cyl((x+a[0],y+a[1],Z),(x+b_[0],y+b_[1],Z),.06,'iron',n=4,caps=False);m.cyl((x+a[0],y+a[1],Z),(x+b_[0]*w2/w,y+b_[1]*w2/w,min(z+h*t2,z+h)),.05,'iron',n=4,caps=False)
        m.box((x,y,z+h),(6.4,1.1,.45),'iron');m.box((x,y,z+h+.32),(6.2,1.,.2),'snow_far');o.light(lamp_box((x,y,z+h+1.0),.28,'lantern_red',420))
    cab=MB(42);cab.box((0,0,-3.2),(2.3,2.0,2.3),'hull_red',bevel=.12);cab.box((0,0,-1.95),(2.4,2.1,.2),'snow_far',bevel=.05);cab.cyl((0,0,-2.0),(0,0,.1),.05,'iron',n=5);cab.box((0,0,.1),(.9,.16,.2),'iron')
    lg=[]
    for n_ in((1,0),(-1,0),(0,1),(0,-1)): n3=np.array([n_[0],n_[1],0.]);u=np.array([-n3[1],n3[0],0]);c=n3*(1.16 if n_[0] else 1.01)+[0,0,-3.35];w=.8;lg.append(O.Out.light_quad(c-u*w,c+u*w,c+u*w+[0,0,.95],c-u*w+[0,0,.95],spd='window',L=60.))
    o.proto('gondola',cab,lg);n=0;rng=np.random.default_rng(2)
    for a,b in zip(pts[:-1],pts[1:]):
        d=nrm(np.array([b[0]-a[0],b[1]-a[1],0]));u=np.array([-d[1],d[0],0]);D=np.linalg.norm(b-a)
        for s in(-1,1):
            c=catenary(a+u*2.7*s+[0,0,.3],b+u*2.7*s+[0,0,.3],D*.022,40);m.tube(c,.085,'iron',n=4,caps=False)
            for k in range(max(1,int(D/170))): t=(k+rng.uniform(.3,.7))/max(1,int(D/170));p=np.array([np.interp(t,np.linspace(0,1,40),c[:,j]) for j in range(3)]);o.place('gondola',trans(*p)@rotz(np.degrees(np.arctan2(d[1],d[0]))+rng.normal(0,3)),seed=n);n+=1
    o.mesh('ropeway',m);log('索道 搬器',n)
# ------------------------------------------------ 山小屋・松明・塔・氷瀑・スキー跡
def hut(o,m,x,y,yaw,w=8,d=11,sc=1.,L=26.):
    z=H(x,y);M=trans(x,y,z-.3)@rotz(yaw)@scale(sc);wl=('plank_red','plank_ochre','vplank_tar','plank_green')[int(abs(x*7+y*3))%4];gable(m,M,w,d,3.6,3.2,wl,'shingle',.55);m.box((0,0,-2.1),(w+.36,d+.36,5.2),'rubble',M,bevel=.04)   # 石積みの基礎
    m.box((0,-d/2-.05,1.62),(1.15,.14,2.15),'vplank_tar',M);m.box((0,-d/2-.09,2.78),(1.6,.2,.18),'trim_cream',M);[m.box((sx*.68,-d/2-.09,1.62),(.18,.2,2.2),'trim_cream',M) for sx in(-1,1)];[m.box((sx*w/2,sy*d/2,2.05),(.26,.26,3.1),'trim_cream',M) for sx in(-1,1) for sy in(-1,1)]
    [m.box((0,-d/2-.75-.42*k,.32-.36*k-1.2),(1.9,.5,2.4),'rubble',M) for k in range(5)];[m.box((0,-d/2-.75-.42*k,.32-.36*k+.04),(1.8,.42,.10),'snow_far',M) for k in range(5)];[m.cyl(xf(np.array([[w/2+.45+.0*k,-1.6+.34*(k%6),.75+.30*(k//6)]]),M)[0],xf(np.array([[w/2+1.15,-1.6+.34*(k%6),.75+.30*(k//6)]]),M)[0],.15,'wood_light',n=6) for k in range(18)];[win(o,m,M,sx*(w/2+.02),Y,1.4,1.2,1.3,(sx,0,0),L,frame_mat='trim_red') for sx in(-1,1) for Y in(-2.8,2.8)];win(o,m,M,-2,-d/2-.02,1.4,1.3,1.4,(0,-1,0),L,frame_mat='trim_red');win(o,m,M,2,-d/2-.02,1.4,1.3,1.4,(0,-1,0),L,frame_mat='trim_red');win(o,m,M,0,-d/2-.02,4.2,.9,1.1,(0,-1,0),L*.8,frame_mat='trim_red');m.box((w*.2,d*.15,6.6),(1,1,3.),'rubble',M);m.box((w*.2,d*.15,8.2),(1.3,1.3,.35),'snow_far',M);p=xf(np.array([[0,-d/2-1.6,2.9]]),M)[0];m.cyl(p-[0,0,3.6],p,.07,'timber_tar',n=5);o.light(lamp_box(p+[0,0,.3],.3,'oil',380));return M
def trail(m,P,w=1.1,mat='mountains_track'):
    P=[tuple(float(v) for v in RL.turn(*q)) for q in P]
    P=spline(np.array(P,float),max(40,len(P)*8));t=nrm(np.gradient(P,axis=0));u=np.stack([-t[:,1],t[:,0]],-1);z=RL.height(P[:,0],P[:,1])
    R=[(-1.9,-.5),(-1.2,.32),(-.8,.10),(.8,.10),(1.2,.32),(1.9,-.5)];V=np.stack([np.stack([P[:,0]+u[:,0]*a*w,P[:,1]+u[:,1]*a*w,.6*RL.height(P[:,0]+u[:,0]*a*w,P[:,1]+u[:,1]*a*w)+.4*z+b if abs(a)<1.9 else RL.height(P[:,0]+u[:,0]*3.4*np.sign(a)*w,P[:,1]+u[:,1]*3.4*np.sign(a)*w)-.4],-1) for a,b in R],1);V[:,0,:2]-=u*1.5*w;V[:,-1,:2]+=u*1.5*w;m.grid(V[:,:3],'snow_far');m.grid(V[:,2:4],mat);m.grid(V[:,3:],'snow_far')
def stories(o,log,keep):
    m=MB(51);rng=np.random.default_rng(12)
    h1,h2=[tuple(float(v) for v in RL.turn(*q)) for q in((1330,4700),(-395,3985))];hut(o,m,*h1,10,sc=1.3,L=34.);hut(o,m,*h2,-20,sc=1.15,L=30.);hut(o,m,905,1935,14);hut(o,m,-4470,6860,0,sc=1.1,L=40.)
    keep+= [(905,1935),h2]
    # 松明滑降: 主峰の南東の谷を蛇行して下る列。各灯は人(滑り手)が持つ
    P=[];x,y=1150.,4330.;x0=x
    for i in range(30): t=i/29.;xx=870+150*t+62*np.sin(t*15)*(1-.35*t);yy=4120-330*t;P.append(tuple(float(v) for v in RL.turn(xx,yy)))
    sk=MB(5);sk.lathe([(.05,0),(.22,.3),(.27,.9),(.24,1.35),(.10,1.5)],7,'cloth_blue');sk.sphere((0,0,1.66),.15,'skin_tone' if False else 'cloth_red',nu=8,nv=6);[sk.box((sx*.12,0,.03),(.10,1.8,.04),'wood_light') for sx in(-1,1)];sk.cyl((.3,-.1,1.1),(.5,-.2,1.95),.03,'wood_dark',n=5);vb=MB(6);vb.lathe([(.30,0),(.33,.5),(.27,1.0),(.23,1.35),(.10,1.5)],8,'cloth_red');vb.sphere((0,0,1.62),.15,'cloth_cream',nu=8,nv=6);vb.lathe([(.17,1.62),(.15,1.75),(.03,1.92)],8,'cloth_blue');o.proto('villager',vb);sg=__import__('core.trees',fromlist=['x']).conifer(np.random.default_rng(70),16,2,snow=.09,slim=.25);o.proto('grove_single',sg);o.proto('skier',sk,[lamp_box((.5,-.2,2.12),.22,'candle',560)])
    for i,(a,b) in enumerate(P): o.place('skier',trans(a,b,H(a,b)-.02)@rotz(rng.uniform(0,360)),seed=i)
    # スキー跡(溝の両側が盛り上がった帯)
    trail(m,[(870+150*t+62*np.sin(t*15)*(1-.35*t),4120-330*t) for t in np.linspace(0,1,40)],1.5)
    for k,(cx,cy,ln,amp,fr) in enumerate(((-150,4990,380,34,17),(-95,4960,330,26,21),(40,5030,250,30,13),(2130,4480,330,36,15),(1480,2085,95,14,9),(1000,2075,100,13,10))): trail(m,[(cx+amp*np.sin(t*fr+k)*(.5+.5*t)+30*t,cy-ln*t) for t in np.linspace(0,1,46)],1.3 if cy>4000 else .6)
    # 岬の見張り塔(篝火)
    x,y=[float(v) for v in RL.turn(-600.,2950.)];z=H(x,y);M=trans(x,y,z-1);m.lathe([(5.6,-4),(4.9,3),(4.4,17),(5.3,18.2),(5.3,20.2),(4.5,20.2),(4.5,18.6),(0.01,18.6)],16,'rubble',M,smooth=False,caps=False)
    for k in range(8): a=k*np.pi/4;m.box((4.95*np.cos(a),4.95*np.sin(a),20.8),(1.3,1.3,1.4),'rubble',M@trans(0,0,0));m.box((4.95*np.cos(a),4.95*np.sin(a),21.6),(1.35,1.35,.3),'snow_far',M)
    m.lathe([(.4,18.6),(.5,20.6),(1.5,21.6),(1.6,22.0),(1.3,21.8),(.1,21.4)],10,'iron',M);o.light(dict(lamp_box((x,y,z+22.),1.25,'hearth',260)));win(o,m,M,0,-4.72,7,.9,1.8,(0,-1,0),30.);win(o,m,M,1.2,-4.6,12.5,.8,1.4,(0,-1,0),24.);hut(o,m,x+13,y-6,20,6.5,8);keep.append((x,y))
    # 沖の島の灯標
    x,y=-4430.,6880.;z=o_island(o);m.lathe([(2.2,-3),(1.7,9),(2.2,9.3),(2.2,9.9),(1.2,10)],10,'plank_white',trans(x,y,z));m.lathe([(1.4,12.2),(.1,13.6)],10,'hull_red',trans(x,y,z));o.light(lamp_box((x,y,z+11.2),.9,'lighthouse',700))
    o.mesh('stories',m);log('小物語 滑り手',len(P))
def hamlet(o,log,keep):
    """入り江の上の冬村(方位-20〜-15°, 距離1.4〜1.5km の棚地): 小屋・風車・焚き火を囲む人・橇道・干し草小屋"""
    m=MB(81);rng=np.random.default_rng(31);pol=lambda a,r:(.35+r*np.sin(np.radians(a)),-5.3+r*np.cos(np.radians(a)));SH=lambda a:-19.8+(a-20.5)*.62;SR=lambda r:1405+(r-1962)*1.15;pol0=pol;pol=lambda a,r:pol0(SH(a),SR(r));pts=[(21.2,2035),(21.9,2062),(22.5,2030),(23.3,2055),(24.0,2024),(24.7,2052),(25.5,2030),(26.4,2056),(20.6,2066),(27.6,2040)]
    for i,(a,r) in enumerate(pts): x,y=pol(a,r);hut(o,m,x,y,17+rng.uniform(-28,28),rng.uniform(6.5,9),rng.uniform(8,12),rng.uniform(.9,1.15),rng.uniform(20,32));keep.append((x,y))
    # 焚き火と輪になる人
    x,y=pol(21.85,2012);z=H(x,y);keep.append((x,y));o.light(dict(lamp_box((x,y,z+1.5),1.1,'candle',240)));[m.cyl((x+1.7*np.cos(t),y+1.7*np.sin(t),z-.2),(x-.2*np.cos(t),y-.2*np.sin(t),z+1.9),.13,'wood_dark',n=5) for t in np.arange(0,6.28,.785)]
    for k in range(16): t=k*2*np.pi/16+rng.normal(0,.08);R=rng.uniform(4.6,6.2);px,py=x+R*np.cos(t),y+R*np.sin(t);o.place('villager',trans(px,py,H(px,py))@rotz(np.degrees(t)+90)@scale(rng.uniform(.85,1.08)),seed=k)
    # 風車
    x,y=pol(28.9,2052);z=H(x,y);keep.append((x,y));M=trans(x,y,z-.5)@rotz(16);m.lathe([(4.3,-3),(3.9,2),(2.9,12.5)],12,'stucco_cream',M,smooth=False,caps=False);m.lathe([(3.3,12.5),(2.9,14.2),(1.4,16.2),(.05,16.8)],12,'shingle',M,caps=False);m.lathe([(2.95,14.3),(1.45,16.35),(.05,17.05)],12,'snow_far',M,caps=False);m.cyl(xf(np.array([[0,-2,14.]]),M)[0],xf(np.array([[0,-4.6,14.3]]),M)[0],.28,'wood_dark',n=8)
    m.lathe([(4.85,-4),(4.6,.2),(4.45,1.5),(3.9,1.7)],12,'rubble',M,smooth=False,caps=False);m.box((1.6,-3.95,2.6),(1.2,.5,2.3),'vplank_tar',M);m.box((1.6,-4.0,3.85),(1.6,.55,.2),'trim_cream',M);m.lathe([(4.9,6.2),(4.95,6.45),(3.3,6.5)],12,'wood_dark',M,smooth=False,caps=False);[m.cyl(xf(np.array([[4.85*np.cos(t),4.85*np.sin(t),6.4]]),M)[0],xf(np.array([[4.85*np.cos(t),4.85*np.sin(t),7.4]]),M)[0],.05,'wood_dark',n=4) for t in np.arange(0,6.28,.35)]
    for k in range(4):
        F=M@trans(0,-4.4,14.3)@roty(k*90+21);m.box((0,0,5.),(.24,.24,10.4),'wood_dark',F)
        for j in range(9): m.box((.85,0,1.6+j*.98),(1.7,.08,.09),'wood_mid',F)
        for xx in(.05,.85,1.68): m.box((xx,.02,5.4),(.08,.08,8.2),'wood_mid',F)
        m.box((.85,.05,4.4),(1.6,.05,5.6),'sailcloth',F)
    for zz,a in((3.,0),(7.,0),(5,90)): win(o,m,M@rotz(a),0,-(4.0-.1*zz),zz,.9,1.3,(0,-1,0),26.,frame_mat='trim_red')
    trail(m,[pol(a,r) for a,r in((20.3,2012),(21.4,2010),(22.6,2006),(23.75,2003),(25,2008),(26.3,2016),(27.8,2024),(28.7,2036))],1.0);trail(m,[pol(a,r) for a,r in((21.85,2004),(22.3,1992),(21.5,1982),(22.5,1972),(21.7,1962))],.9)
    for a,r in((20.9,2014),(22,2011),(23,2007),(24.4,2009),(25.6,2014),(27,2022),(28.2,2034)): x,y=pol(a,r);z=H(x,y);m.cyl((x,y,z-1),(x,y,z+3.),.08,'timber_tar',n=5);m.box((x,y,z+3.75),(.6,.6,.1),'iron');m.box((x,y,z+3.87),(.55,.55,.14),'snow_far');o.light(lamp_box((x,y,z+3.38),.25,'oil',280))
    # 村の飾り木(大きな唐檜に灯り)
    x,y=pol(22.74,2048);z=H(x,y);keep.append((x,y))
    for k in range(34): t=k/34.;an=k*2.4;rr=3.4*(1-t)**.85;o.light(lamp_box((x+rr*np.cos(an),y+rr*np.sin(an),z+1.8+13.*t),.13,('gas','lantern_red','oil','stained_gold')[k%4],300))
    o.place('grove_single',trans(x,y,z-.3)@scale(.92,.92,.92));o.mesh('hamlet',m);log('冬村 小屋',len(pts))
def outskirts(o,log,keep):
    """周囲の丘(東・南・西): 緩斜面を探して 3 か所の山の農家(母屋・納屋・干し草架・街灯・踏み跡)を置く"""
    m=MB(95);rng=np.random.default_rng(44);n=0
    for (cx,cy,R) in((1780,180,420),(520,-1150,420),(-900,-1080,380)):
        x=cx+rng.uniform(-R,R,900);y=cy+rng.uniform(-R,R,900);h=RL.height(x,y,False);gx,gy=RL.grad(x,y,14.);sl=np.hypot(gx,gy);w=RL.basin_w(x,y);k=np.flatnonzero((h>14)&(h<260)&(sl<.30)&(w>.5))
        if not len(k): log('周囲 候補なし',cx,cy);continue
        i=k[np.argmin(sl[k]+.0004*np.hypot(x[k]-cx,y[k]-cy))];x0,y0=x[i],y[i];yaw=np.degrees(np.arctan2(-x0,y0-200.))+rng.uniform(-15,15);c,s_=np.cos(np.radians(yaw)),np.sin(np.radians(yaw));L=lambda a,b:(x0+a*c-b*s_,y0+a*s_+b*c)
        for a,b,ww,d in((0,0,9,12),(17,7,7,9),(-16,9,6.5,8),(5,23,8,10)): q=L(a,b);hut(o,m,*q,yaw+rng.uniform(-12,12),ww,d,1.,rng.uniform(18,30));keep.append(q);n+=1
        for j in range(5):   # 干し草架(雪をかぶる)
            q=L(-26+j*4.2,-9+rng.uniform(-1,1));z=H(*q);m.cyl((*q,z-.5),(*q,z+2.6),.09,'wood_dark',n=5);m.lathe([(1.1,.4),(1.35,1.2),(.9,2.2),(.1,2.8)],8,'thatch' if False else 'wood_light',trans(*q,z));m.lathe([(1.0,2.05),(.55,2.6),(.02,3.0)],8,'snow_far',trans(*q,z))
        P=[L(a,b) for a,b in((-2,-8),(3,-22),(-6,-40),(4,-60),(-3,-82))];trail(m,P,.9)
        for q in P[1:]: z=H(q[0]+1.6,q[1]);m.cyl((q[0]+1.6,q[1],z-.8),(q[0]+1.6,q[1],z+2.8),.07,'timber_tar',n=5);o.light(lamp_box((q[0]+1.6,q[1],z+3.),.2,'oil',240))
    o.mesh('outskirts',m);log('周囲の農家',n)
def summit(o,log):
    """主峰の頂の十字架と塔守の小径"""
    az=np.radians(np.arange(-1,8,.05));r=np.arange(4400,5500,5.);R,A=np.meshgrid(r,az);X=.35+R*np.sin(A);Y=-5.3+R*np.cos(A);Z=RL.height(X,Y);k=np.unravel_index(Z.argmax(),Z.shape);x,y,z=X[k],Y[k],Z[k];m=MB(91);m.cyl((x,y,z-2),(x,y,z+9),.28,'timber_tar',n=6);m.box((x,y,z+6.6),(5.2,.5,.5),'timber_tar');m.box((x,y,z+6.95),(5.1,.55,.22),'snow_far');[m.cyl((x,y,z+7.5),(x+6*np.cos(t),y+6*np.sin(t),H(x+6*np.cos(t),y+6*np.sin(t))-.5),.05,'iron',n=4) for t in(0.6,2.7,4.7)]
    trail(m,[(-588,2944),(-570,2925),(-545,2915),(-520,2885),(-500,2850),(-515,2815),(-490,2780)],.8);o.mesh('summit',m);log('頂',round(x),round(y),round(z))
def o_island(o):
    V=o.d['meshes']['isle0']['V'];d=np.hypot(V[:,0]+4430,V[:,1]-6880);return float(V[d.argmin(),2])
def icefall(o,log):
    """崖の氷瀑: 岩壁に沿って垂れる氷柱の束(不透明の青氷)"""
    m=MB(61);rng=np.random.default_rng(5);best=[]
    r=np.arange(2700,3400,5.)
    for a in np.arange(-16.5,-8,.25):
        t=np.radians(a);h=RL.height(r*np.sin(t),r*np.cos(t)-5,False);i=int((h[8:]-h[:-8]).argmax());best.append((h[i+8]-h[i],a,r[i],h[i],h[i+8]))
    best.sort(reverse=True);a0=best[0][1];n=0
    for k in range(70):
        a=np.radians(a0+rng.normal(0,.28));h=RL.height(r*np.sin(a),r*np.cos(a)-5,False);i=int((h[8:]-h[:-8]).argmax());zt,zb=h[i+8]-rng.uniform(0,6),h[i]-1;R0=r[i]+18*rng.uniform(.2,.7);L=zt-zb;q=np.linspace(0,1,9);p=np.stack([np.sin(a)*(R0-q*rng.uniform(5,14)),np.cos(a)*(R0-q*rng.uniform(5,14))-5,zt-L*q*rng.uniform(.6,1.)],-1);p[:,2]=np.maximum(p[:,2],RL.height(p[:,0],p[:,1],False)-.5);m.sweep(p,[(np.cos(t),np.sin(t)) for t in np.linspace(0,2*np.pi,8)[:-1]],'mountains_ice',scl=np.interp(q,[0,.15,.7,1],[.5,1.,1.1,1.8])*rng.uniform(.5,1.5)*(1+.25*rng.random(9)));n+=1
    o.mesh('icefall',m);log('氷瀑',n,'方位',a0,'落差',round(best[0][0],1))
def cornices(o,log):
    """雪庇: 主カメラから見た稜線を抽出し、西風の風下(手前=南東)へ張り出す雪の庇を掃引する"""
    az=np.radians(np.arange(-15,37,.11));r=np.arange(2700,8000,11.);R,A=np.meshgrid(r,az);X=.35+R*np.sin(A);Y=-5.3+R*np.cos(A);Z=RL.height(X,Y,False);E=(Z-36)/R;i=E.argmax(1);j=np.arange(len(az));P=np.stack([X[j,i],Y[j,i],Z[j,i]],-1);rr=r[i];cut=np.flatnonzero(np.abs(np.diff(rr))>70)+1;m=MB(71);n=0;pr=np.array([(-7,-1.2),(-4,.5),(0,1.7),(3.4,1.6),(5.6,.5),(5.9,-.7),(4.2,-1.3),(2.,-2.2),(-1,-3.5)])
    from scipy.ndimage import gaussian_filter1d
    for q in np.split(P,cut):
        if len(q)<12 or q[:,2].max()<330: continue
        q=np.stack([gaussian_filter1d(q[:,k],1.2) for k in range(3)],-1);q,_=resample(q,7.);w=np.clip(nt.fbm(q[:,:2],1/210.,3,seed=72)*2.2+.35,0,1)*np.clip((q[:,2]-300)/120,0,1)
        u=np.array([.35,-5.3])-q[:,:2];u/=np.linalg.norm(u,axis=1,keepdims=True);G=lambda a:RL.height(q[:,0]+u[:,0]*a,q[:,1]+u[:,1]*a);g0=G(0.);z=np.clip(gaussian_filter1d(g0,1.5),g0+.1,g0+1.2);w=np.where(RL.aux('S',q[:,0],q[:,1])>.35,w,0);k=w>.15;d=np.flatnonzero(np.diff(np.concatenate([[0],k.astype(int),[0]])))
        for a,b in zip(d[::2],d[1::2]):
            if b-a<6: continue
            e=np.clip(np.minimum(np.arange(b-a),np.arange(b-a)[::-1])/4.,0,1)*w[a:b];c=slice(a,b);prof=[(-9,G(-9.)[c]-.5),(-4,np.maximum(G(-4.)[c]+.6*e,.6*z[c]+.4*G(-4.)[c])),(0,z[c]+1.5*e),(3.2*e,z[c]+1.4*e),(5.2*e,z[c]+.4*e),(5.4*e,z[c]-.6*e),(4.*e,z[c]-1.4*e),(1.5*e,z[c]-3.2)]
            m.grid(np.stack([np.stack([q[c,0]+u[c,0]*o_,q[c,1]+u[c,1]*o_,zz],-1) for o_,zz in prof],1),'mountains_snow');n+=1
    o.mesh('cornice',m);log('雪庇',n)
def build(o,log):
    keep=[];C,s=viaduct(o,log,keep);train(o,C,s,474.);monastery(o,log,keep);zigzag(o,log,keep);ropeway(o,log,keep);stories(o,log,keep);icefall(o,log);cornices(o,log);hamlet(o,log,keep);summit(o,log);outskirts(o,log,keep);return keep

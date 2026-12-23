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
def footing(m,M,w,d):
    """橋脚の根元: 二段に広がる基礎石と、根元を埋める吹きだまり(風下=東に長い)"""
    c=np.array([(sx*w/2,sy*d/2,0) for sx in(-1,1) for sy in(-1,1)]);q=xf(c,M);g=RL.height(q[:,0],q[:,1],False);lo,hi=g.min(),g.max()
    for e,z1 in((2.6,hi+1.0),(1.3,hi+2.1)): m.box((0,0,(lo-2+z1)/2),(w+e,d+e,z1-lo+2),'mountains_block',M);m.box((0,0,z1+.08),(w+e-.1,d+e-.1,.22),'snow_far',M)
    from scipy.ndimage import gaussian_filter1d;w+=2.6;d+=2.6;n=72;t=np.arange(n)/n*2*np.pi;co,si=np.cos(t),np.sin(t);k=1/np.maximum(np.abs(co)/(w/2),np.abs(si)/(d/2));P=np.stack([co*k,si*k],-1);N=np.stack([co,si],-1);V=[]
    A=[-.3,.5,1.5,2.8,4.4,6.2,8.4,11.,14.,18.];W0=xf(np.column_stack([P,np.zeros(n)]),M);g0=RL.height(W0[:,0],W0[:,1],False);wx=xf(np.column_stack([N,np.zeros(n)]),M)[:,0]-M[0,3];lee=np.clip(.75+.5*wx,.35,1.3);top=g0+np.minimum(hi+.9-g0,13.)*.95+.4*lee;top=gaussian_filter1d(top,1.6,mode='wrap')   # 斜面側へ安息角で崩れ落ちた雪の裾: 壁際は基礎の上端近くまで届く
    for a in A: p=xf(np.column_stack([P+N*a,np.zeros(n)]),M);g=RL.height(p[:,0],p[:,1],False);e=top-.74*max(a,0)+.55*nt.fbm(p[:,:2],1/7.,3,seed=9)*min(1,max(a,0));p[:,2]=np.where(e>g-.1,e,g-.45) if a<18 else g-.6;V.append(p)
    m.grid(np.stack(V[::-1],1),'snow_far',wrapu=True)
def viaduct(o,log,keep):
    P=rail_line();C,s=resample(P,13.4);m=MB(3);rng=np.random.default_rng(4);W=2.7;n=len(C);dk=1.15;lamps=[];piers=0
    g=RL.height(C[:,0],C[:,1],False);ht=C[:,2]-dk-g
    for i in range(n-1):
        a,b=C[i],C[i+1];M,l=local(a,b,0.);za,zb=a[2],b[2];tall=max(ht[i],ht[i+1]);keep.append(((a+b)/2)[:2])
        zt=lambda x:za+(zb-za)*x/l
        if tall>2.2:   # アーチ橋
            pw=1.35;r=(l-2*pw)/2;gm=min(H(a[0],a[1]),H(b[0],b[1]))-3.;rise=min(r,max(1.2,tall-1.5));spring=min(za,zb)-dk-1.1-rise;th=np.linspace(np.pi,0,13);arc=np.stack([l/2+r*np.cos(th),spring+rise*np.sin(th)],-1);pts=[(0,min(gm,spring-2)),(pw,min(gm,spring-2)),*arc,(l-pw,min(gm,spring-2)),(l,min(gm,spring-2)),(l,zt(l)-dk+.02),(0,zt(0)-dk+.02)]
            m.extrude(np.array(pts),2*W,'mountains_block',M@frame((0,W,0),(1,0,0),(0,0,1),(0,-1,0)),side='mountains_block')
            # 迫石の縁取りと橋脚の控え
            for sy in(-1,1): m.sweep([xf(np.array([[p[0],sy*(W+.02),p[1]]]),M)[0] for p in arc],[(-.35,-.18),(.35,-.18),(.35,.18),(-.35,.18)],'ashlar',up=(0,0,1),caps=True,smooth=False)
            hp=spring-(H(a[0],a[1])-3.)
            if hp>0:
                k=min(.045*hp,2.2);V=[];bz=H(a[0],a[1])-3.
                for z,e in((bz,k),(spring,0.)): V+=[(-pw-e*.5,-W-.35-e,z),(pw+e*.5,-W-.35-e,z),(pw+e*.5,W+.35+e,z),(-pw-e*.5,W+.35+e,z)]
                V=xf(np.array(V),M);m.raw(V,[[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7],[4,5,6],[4,6,7]],'mountains_block',smooth=False);footing(m,M,2*pw+k,2*W+.7+2*k);m.box((0,0,spring+.1),(2*pw+.9,2*W+1.4,.45),'ashlar',M);m.box((0,0,spring+.42),(2*pw+.8,2*W+1.3,.22),'snow_far',M);piers+=1
        # 床版・胸壁・笠木・雪
        def bar(y0,y1,z0,z1,mat):
            V=np.array([(x,y,zt(x)+z) for x in(0,l) for y,z in((y0,z0),(y1,z0),(y1,z1),(y0,z1))]);m.raw(xf(V,M),[[0,4,5],[0,5,1],[1,5,6],[1,6,2],[2,6,7],[2,7,3],[3,7,4],[3,4,0]],mat,smooth=False)
        bar(-W-.5,W+.5,-dk,-.55,'ashlar');bar(-W,W,-.6,-.12,'snow_packed')
        for y in(-W-.35,W): bar(y,y+.35,-.55,.85,'stone');bar(y-.08,y+.43,.85,1.02,'ashlar');bar(y-.03,y+.38,1.02,1.24+.08*rng.random(),'snow_far')
        for y in(-.75,.75): bar(y-.05,y+.05,-.14,.04,'steel')
        if i%2==0:
            p=xf(np.array([[0,-W-.2,zt(0)]]),M)[0];m.cyl(p,p+[0,0,3.6],.09,'iron',n=5);m.box(tuple(p+[0,0,4.35]),(.62,.62,.10),'iron');m.lathe([(.42,0),(.12,.34),(.02,.42)],6,'snow_far',trans(*(p+[0,0,4.4])));lamps.append(p+[0,0,3.98])
    for p in lamps: o.light(lamp_box(p,.19,'gas',150))
    # 坑口
    for e,(a,b) in enumerate(((C[0],C[1]),(C[-1],C[-2]))):
        M,l=local(a,b,a[2]-1.);th=np.linspace(np.pi,0,15);arc=[(3.0*np.cos(t),2.9+3.0*np.sin(t)) for t in th];out=[(-6.2,-4),(6.2,-4),(6.2,6.4),(4.6,7.6),(-4.6,7.6),(-6.2,6.4)]
        m.extrude(np.array(out),1.6,'ashlar',M@frame((-1.,0,0),(0,1,0),(0,0,1),(1,0,0)),holes=[np.array([(-3.,-3.9),(3.,-3.9),*arc[::-1]])],side='stone');m.box((-.2,0,7.75),(1.9,9.6,.45),'snow_far',M);o.light(dict(lamp_box(xf(np.array([[.9,3.8,4.6]]),M)[0],.2,'gas',140)))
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
                for k in range(5 if c<cars-1 else 1):
                    x0=1.45+k*2.35;P=np.array([[x0,sy*1.39,1.9],[x0+.92,sy*1.39,1.9],[x0+.92,sy*1.39,2.9],[x0,sy*1.39,2.9]]);P=xf(P if sy<0 else P[::-1],M);(o.light(O.Out.light_quad(*P,spd='window',L=float(np.clip(rng.lognormal(np.log(4.),.4),1.5,8)))) if rng.random()<.84 else m.quad(*P,'pane_dark'));q0=xf(np.array([[x0+.52,sy*1.40,3.0]]),M)[0];m.box((x0+.46,sy*1.395,1.84),(1.12,.08,.10),'trim_cream',M)
        else:
            m.box((ln/2,0,.85),(ln-.8,2.3,.4),'iron',M);m.cyl(xf(np.array([[3.4,0,2.35]]),M)[0],xf(np.array([[ln-.9,0,2.35]]),M)[0],1.0,'hull_black',n=16);m.cyl(xf(np.array([[ln-.9,0,2.35]]),M)[0],xf(np.array([[ln-.6,0,2.35]]),M)[0],.92,'iron',r1=.5,n=16);m.box((1.9,0,2.35),(2.9,2.6,2.7),'hull_red',M,bevel=.05);m.box((1.9,0,3.82),(3.3,3.0,.16),'iron',M);m.box((1.9,0,3.98),(3.1,2.8,.2),'snow_far',M);m.lathe([(.26,0),(.26,1.0),(.42,1.25),(.42,1.5),(.3,1.5)],10,'iron',M@trans(ln-1.9,0,3.25));m.lathe([(.42,0),(.40,.45),(.1,.75)],10,'brass',M@trans(6.2,0,3.2))
            for w in(2.2,4.3,6.0,7.7,9.6):
                rr=.8 if 3<w<8.5 else .42
                for yy in(-1.0,1.0): m.cyl(xf(np.array([[w,yy-.09,rr]]),M)[0],xf(np.array([[w,yy+.09,rr]]),M)[0],rr,'iron',n=14)
            for sy in(-1,1): P=np.array([[1.3,sy*1.32,2.5],[2.5,sy*1.32,2.5],[2.5,sy*1.32,3.4],[1.3,sy*1.32,3.4]]);P=xf(P if sy<0 else P[::-1],M);o.light(O.Out.light_quad(*P,spd='hearth',L=9.))
            o.light(lamp_box(xf(np.array([[ln-.45,0,3.35]]),M)[0],.24,'tungsten',420));stack=xf(np.array([[ln-1.9,0,4.9]]),M)[0];mv=x
        q+=ln+.45
    # 煙: 画素より小さい湯気の粒(四面体)を球状に散らした塊を複製する。粒の密度が縁と後ろほど薄いので、後ろの景色が透ける
    for nm,N_,rr in(('steam0',2600,.030),('steam1',1100,.030),('steam2',420,.030)):
        g=np.random.default_rng(N_);d=nrm(g.normal(size=(N_*3,3)));rad=np.abs(g.normal(0,.46,N_*3))**.85;c=d*rad[:,None];w=nt.fbm((c*2.2).astype(np.float32),1.,4,seed=N_%97,kind='billow');c=c[(rad<1.25)&(w>np.quantile(w,.45))][:N_];q=nrm(g.normal(size=(len(c),4,3)));sz=rr*g.uniform(.6,1.45,len(c));V=(c[:,None]+q*sz[:,None,None]).reshape(-1,3);I=np.arange(len(c))[:,None,None]*4;F=(I+np.array([[0,1,2],[0,2,3],[0,3,1],[1,3,2]])).reshape(-1,3);n_=nrm(c*.8+[0,0,.35]);b=MB(1);b.raw(V,F,'mountains_steam',N=np.repeat(n_,4,0));o.proto('mv_'+nm,b)
    for i in range(46):
        t=(i/45.)**1.15;p=stack-mv*(.4+t*74)+np.array([rng.normal(0,.15+1.9*t),rng.normal(0,.15+1.8*t),.7+8.5*t**.62+rng.normal(0,.2+1.3*t)]);R_=(.75+4.6*t**.8)*rng.uniform(.75,1.25);o.place('mv_steam%d'%(0 if t<.30 else 1 if t<.62 else 2),trans(*p)@rotz(rng.uniform(0,360))@rotx(rng.uniform(0,360))@scale(R_*1.25,R_,R_*.85),seed=i)
    o.mesh('train',m);return q
# ------------------------------------------------ 建物の小道具
def gable(m,M,w,d,h,rh,wall,roof='slate',snowt=.35,eave=.5):
    """局所: 正面-Y、中心原点。壁+切妻+雪屋根"""
    m.box((0,0,h/2-1.5),(w,d,h+3),wall,M)
    for sy in(-1,1): m.poly(xf(np.array([(-w/2,sy*d/2,h),(w/2,sy*d/2,h),(0,sy*d/2,h+rh)])[::1 if sy<0 else -1],M),wall)
    for sx in(-1,1):
        L=np.hypot(w/2+eave,rh*(1+2*eave/w));a=np.arctan2(rh,w/2);x0,z0=sx*(w/2+eave),h-eave*np.tan(a)
        for t0,t1,mt,e in((0.,.22,roof,0.),(.22,.22+snowt,'snow_far',-.12)):
            n=np.array([np.sin(a)*sx,0,np.cos(a)]);p=[np.array([x0*(1+e*.1),-d/2-eave-e,z0]),np.array([x0*(1+e*.1),d/2+eave+e,z0]),np.array([0,d/2+eave+e,h+rh]),np.array([0,-d/2-eave-e,h+rh])];V=np.array([q+n*t0 for q in p]+[q+n*t1 for q in p]);F=[[0,1,2],[0,2,3],[4,6,5],[4,7,6],[0,5,1],[0,4,5],[1,6,2],[1,5,6],[2,7,3],[2,6,7],[3,4,0],[3,7,4]];F=np.array(F);F=F[:,::-1] if sx<0 else F;m.raw(xf(V,M),F,mt,smooth=False)
_WR=np.random.default_rng(21)
def win(o,m,M,x,y,z,w,h,n,L=18.,spd='window',arch=False,frame_mat='ashlar'):
    """法線 n=(±x|±y) を向く灯り窓。枠と十字桟つき。輝度は L に比例した中央値(L=22→3)で1〜8に散らし、約3割は消灯か薄暗い"""
    q=_WR.random();L=float(np.clip(3*L/22*_WR.lognormal(0,.45),1,8)) if L>=30 or q>.30 else (.4 if q<.10 else 0.)
    n=np.asarray(n,float);u=np.array([-n[1],n[0],0.]);c=np.array([x,y,z]);b=c+n*.05
    P=[b-u*w/2,b+u*w/2,b+u*w/2+[0,0,h],b-u*w/2+[0,0,h]];(o.light(O.Out.light_quad(*xf(np.array(P),M),spd=spd,L=L)) if L>0 else m.quad(*xf(np.array(P),M),'pane_dark'))
    F=M@frame(c+n*.09,u,np.array([0,0,1.]),np.cross(u,[0,0,1.]));t=.10
    for cx,cy,sx,sy in((0,-.06,w+.36,.16),(0,h+.05,w+.36,.18),(-w/2-.08,h/2,.18,h),(w/2+.08,h/2,.18,h),(0,h/2,.06,h),(0,h*.62,w,.06)): m.box((cx,cy,0),(sx,sy,.14),frame_mat,F)
    if arch:   # 尖頭: 三角に近い上の硝子と、合掌形の石の縁
        q=np.array([b+u*w/2*k+[0,0,z_] for k,z_ in((-1,h+.12),(1,h+.12),(.12,h+w*.85),(-.12,h+w*.85))]);(o.light(O.Out.light_quad(*xf(q,M),spd=spd,L=L*.8)) if L>0 else m.quad(*xf(q,M),'pane_dark'))
        for k in(-1,1): m.box((0,0,0),(.20,w*1.02,.22),frame_mat,F@trans(k*w*.31,h+w*.52,.02)@rotz(k*31))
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
            X=-10+k*4.;win(o,m,N,X,sy*4.78,8.9,.95,1.3,(0,sy,0),20.,'stained_gold' if k%2 else 'window',arch=True);win(o,m,N,X,sy*8.93,2.0,1.1,2.4,(0,sy,0),24.,arch=True);m.box((X+2,sy*9.2,1.8),(.8,1.0,7.6),'stone',N)
    m.lathe([(4.6,-3),(4.6,8.2)],12,'ashlar',N@trans(13.5,0,0),caps=False);m.lathe([(5.0,8.2),(4.2,9.6),(2.4,11.4),(.05,12.4)],12,'snow_far',N@trans(13.5,0,0),caps=False)
    for a in(-60,-20,20,60): win(o,m,N@trans(13.5,0,0)@rotz(a),4.55,0,3.0,.9,2.7,(1,0,0),26.,'stained_gold',arch=True)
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
                    if rng.random()<.74 and z0+1.5<h: win(o,m,B,sx*(w/2+.02),Y,z0,1.15,1.6,(sx,0,0),rng.uniform(14,28),rng.choice(['window','window_dim','oil']),arch=z0>3,frame_mat='trim_dark')
        for k in range(nw+1):   # 控え壁: 二段の石組みと雪の笠
            Y=-d/2+k*d/nw
            for sx in(-1,1): m.box((sx*(w/2+.55),Y,h*.24),(1.1,.75,h*.48+2),'stone',B);m.box((sx*(w/2+.55),Y,h*.48+1.12),(1.2,.9,.26),'snow_far',B);m.box((sx*(w/2+.28),Y,h*.44),(.56,.62,h*.88),'stone',B);m.box((sx*(w/2+.30),Y,h*.88+.12),(.68,.78,.24),'snow_far',B)
        for sy in(-1,1): win(o,m,B,0,sy*(d/2+.02),h+.6,.9,1.2,(0,sy,0),16.)
        p=xf(np.array([[w*.22,d*.2,h+rh*.55]]),B)[0];m.box(tuple(p+[0,0,1.2]),(1.,1.,3.4),'brick',None);m.box(tuple(p+[0,0,3.05]),(1.3,1.3,.3),'snow_far')
    # 糸杉ならぬ唐檜の植え込み、中庭の灯
    for (lx,ly) in((-9,14.5),(9,14.8),(26,3),(-28,8),(14,-16),(-14,-16.5),(27,-12)): p=xf(np.array([[lx,ly,1.]]),M)[0];m.cyl(p,p+[0,0,2.8],.08,'iron',n=5);m.box(tuple(p+[0,0,3.5]),(.6,.6,.08),'iron');o.light(lamp_box(p+[0,0,3.14],.19,'oil',140))
    o.mesh('monastery',m);[keep.append((x+a,y+b_)) for a in range(-32,33,12) for b_ in range(-20,21,12)];log('修道院 z',round(z,1));return M
def boulder(m,M,R_,rng):
    """角のある転石: 雑音で凹ませた球。上向きの面は雪"""
    u=np.linspace(0,2*np.pi,10);v=np.linspace(-1.1,np.pi/2,7);U,Vv=np.meshgrid(u,v,indexing='ij');D=np.stack([np.cos(U)*np.cos(Vv),np.sin(U)*np.cos(Vv),np.sin(Vv)],-1);q=1+.55*nt.fbm((D*1.3+rng.uniform(0,90,3)).astype(np.float32),1.,3,seed=12);P=D*(R_*q)[...,None]*[1.2,1.,.8];m.grid(xf(P,M),'mountains_rock_edge',smooth=False);k=slice(3,None);m.grid(xf(P[:,k]*[1.04,1.04,1.]+[0,0,.16*R_],M),'snow_far',smooth=True)
def snow_skirt(m,x,y,R_):
    t=np.linspace(0,2*np.pi,13);m.grid(np.stack([np.column_stack([x+R_*a*np.cos(t)*1.2,y+R_*a*np.sin(t),RL.height(x+R_*a*np.cos(t)*1.2,y+R_*a*np.sin(t),False)+h*R_-(.1 if h==0 else 0)]) for a,h in((2.3,0),(1.5,.16),(1.05,.34),(.7,.36))],1),'snow_far')
def fbm_at(x,y): return float(nt.fbm(np.array([[x,y]],float),1/60.,3,seed=33)[0])
def zigzag(o,log,keep):
    """港町の裏から修道院へのつづら折り: 斜面を切った道(沈んだ路面と雪の縁)。灯りは折り返しに寄せ、提灯の人が三つの群れで登る"""
    import village as VL,sites as ST
    m=MB(31);C,hw=ST.line('zig');rng=np.random.default_rng(17);u=VL.walled(m,C,hw,5);t=nrm(np.gradient(C[:,:2],axis=0));k=np.abs(np.gradient(np.unwrap(np.arctan2(t[:,1],t[:,0]))));from scipy.ndimage import gaussian_filter1d;k=gaussian_filter1d(k,5);tn=[i for i in range(20,len(C)-20) if k[i]==k[max(0,i-30):i+31].max() and k[i]>.03];S=[]
    for i in tn: S+=[i-int(rng.integers(5,9)),i+int(rng.integers(4,10))]
    for a,b in zip([0]+tn,tn+[len(C)-1]):
        if b-a>50: S+=[a+int((b-a)*q) for q in ((.42,) if rng.random()<.5 else (.33,.64))]
    n=0
    for i in sorted(set(S)): p=np.array([*(C[i,:2]+u[i]*(hw+1.25)*(1 if rng.random()<.5 else -1)),0.]);p[2]=H(p[0],p[1]);VL.post(o,m,p,2.7,170,.17);n+=1
    for c,kk in((70,5),(200,7),(330,5),(440,4)):   # 登る人の群れ
        for j in range(kk): i=int(np.clip(c+j*4+rng.integers(-1,2),3,len(C)-4));d=VL.t_dir(C,i);q=C[i,:2]+u[i]*rng.uniform(-.8,.8);o.place(f'mv_carry{int(rng.integers(4))}' if j%3!=2 else ('mv_walk%d'%(j%4) if j%2 else 'mv_child0'),trans(q[0],q[1],C[i,2]-.08)@rotz(np.degrees(np.arctan2(d[0],-d[1]))),seed=i)
    for i in range(0,len(C),4): keep.append(tuple(C[i,:2]))
    # 折り返しの間の雪面: 雪をかぶった転石の群れ・若い樅・風紋
    from scipy.spatial import cKDTree
    kd=cKDTree(C[:,:2]);nq=0;clear=lambda a,b,d:kd.query((a,b))[0]>d and np.hypot((a-152)/38,(b-1352)/26)>1
    for _ in range(400):
        x_,y_=rng.uniform(20,255),rng.uniform(1085,1322)
        if not clear(x_,y_,9) or fbm_at(x_,y_)<.0: continue
        nq+=1
        if nq%2==0:
            for _k in range(int(rng.integers(1,4))): a_,b_=x_+rng.normal(0,3.2),y_+rng.normal(0,3.2);o.place('grove_single',trans(a_,b_,H(a_,b_)-.25)@rotz(rng.uniform(0,360))@scale(rng.lognormal(np.log(.36),.35)),seed=nq*5+_k)
        else:   # 大1・中2〜3・小4〜6 を寄せ、下半分は雪の中
            for R_ in np.concatenate([[rng.uniform(1.5,2.6)],rng.uniform(.7,1.3,int(rng.integers(2,4))),rng.uniform(.25,.6,int(rng.integers(4,7)))]):
                a_,b_=x_+rng.normal(0,1.2+2.2/R_**.5*.8),y_+rng.normal(0,1.6);zz=H(a_,b_);M=trans(a_,b_,zz-.18*R_)@rotz(rng.uniform(0,360))@roty(rng.normal(0,12));boulder(m,M,R_,rng);snow_skirt(m,a_,b_,R_)
        keep.append((x_,y_))
        if nq>=17: break
    for _ in range(90):   # 風紋: 風(西北西)に沿う低い雪の畝
        x_,y_=rng.uniform(10,262),rng.uniform(1075,1325);L_=rng.uniform(5,17);w_=rng.uniform(.8,1.9)
        if not clear(x_,y_,6+L_*.4): continue
        t_=np.linspace(-.5,.5,11);cx=x_+t_*L_*.95+.5*np.sin(t_*7+x_);cy=y_-t_*L_*.32;hh=rng.uniform(.22,.48)*(1-(2*t_)**2)**.8;m.grid(np.stack([np.column_stack([cx-.32*a_,cy-.95*a_,RL.height(cx-.32*a_,cy-.95*a_,False)+b_*hh-(.12 if b_==0 else 0)]) for a_,b_ in((w_,0),(.25*w_,1.),(0,.85),(-.45*w_,0))],1),'snow_far')
    for i in (tn[1]+16,tn[-1]-12):   # 道祠: 柱に小さな切妻と灯り
        q=C[i,:2]-u[i]*(hw+2.4);z_=H(*q);M=trans(q[0],q[1],z_)@rotz(8);m.box((0,0,.7),(.35,.35,2.2),'wood_dark',M);m.box((0,0,2.1),(.95,.6,1.0),'wood_mid',M);gable(m,M@trans(0,0,2.6),.95,.8,.02,.6,'wood_mid','shingle',.22,.18);o.light(lamp_box(xf(np.array([[0,-.36,2.05]]),M)[0],.11,'candle',150))
    o.mesh('zigzag',m);log('つづら折り 灯',n,'折り返し',len(tn))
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
        m.box((x,y,z+h),(6.4,1.1,.45),'iron');m.box((x,y,z+h+.32),(6.2,1.,.2),'snow_far');o.light(lamp_box((x,y,z+h+1.0),.2,'lantern_red',160))
    cab=MB(42);cab.box((0,0,-3.2),(2.3,2.0,2.3),'hull_red',bevel=.12);cab.box((0,0,-1.95),(2.4,2.1,.2),'snow_far',bevel=.05);cab.cyl((0,0,-2.0),(0,0,.1),.05,'iron',n=5);cab.box((0,0,.1),(.9,.16,.2),'iron')
    lg=[]
    for n_ in((1,0),(-1,0),(0,1),(0,-1)): n3=np.array([n_[0],n_[1],0.]);u=np.array([-n3[1],n3[0],0]);c=n3*(1.16 if n_[0] else 1.01)+[0,0,-3.35];w=.8;lg.append(O.Out.light_quad(c-u*w,c+u*w,c+u*w+[0,0,.95],c-u*w+[0,0,.95],spd='window',L=7.))
    o.proto('gondola',cab,lg);n=0;rng=np.random.default_rng(2)
    for a,b in zip(pts[:-1],pts[1:]):
        d=nrm(np.array([b[0]-a[0],b[1]-a[1],0]));u=np.array([-d[1],d[0],0]);D=np.linalg.norm(b-a)
        for s in(-1,1):
            c=catenary(a+u*2.7*s+[0,0,.3],b+u*2.7*s+[0,0,.3],D*.022,40);m.tube(c,.085,'iron',n=4,caps=False)
            for k in range(max(1,int(D/170))): t=(k+rng.uniform(.3,.7))/max(1,int(D/170));p=np.array([np.interp(t,np.linspace(0,1,40),c[:,j]) for j in range(3)]);o.place('gondola',trans(*p)@rotz(np.degrees(np.arctan2(d[1],d[0]))+rng.normal(0,3)),seed=n);n+=1
    o.mesh('ropeway',m);log('索道 搬器',n)
# ------------------------------------------------ 山小屋・松明・塔・氷瀑・スキー跡
def hut(o,m,x,y,yaw,w=8,d=11,sc=1.,L=26.,kind='gable',z=None):
    import village as VL
    wl=('plank_red','plank_ochre','vplank_tar','plank_green')[int(abs(x*7+y*3))%4];return VL.house(o,m,kind,x,y,yaw,w*sc,d*sc,wl,.95 if L>=30 else .6,np.random.default_rng(int(abs(x*13+y*7))),z)[0]
def torch_line(x0,y0,drop=300.):
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import dijkstra
    g=9.;X,Y=np.meshgrid(np.arange(60,760,g),np.arange(3760,4880,g));sh=X.shape;Z=RL.height(X,Y,False);S=RL.aux('S',X.ravel(),Y.ravel()).reshape(sh);R=np.hypot(X-.35,Y+5.3);E=(Z-35.95)/R;az=np.arctan2(X-.35,Y+5.3)
    # 主カメラから見えるか(手前の稜線の最大仰角と比べる)
    f=np.linspace(.25,.985,90);mx=np.full(sh,-9.);[np.maximum(mx,(RL.height(.35+(X-.35)*q,-5.3+(Y+5.3)*q,False)-35.95)/(R*q),out=mx) for q in f];vis=E>mx-.0004;gy,gx=np.gradient(Z,g);sl=np.hypot(gx,gy)
    c=1+7*(S<1.3)+5*(~vis)+6*np.clip(sl-.85,0,1);I=np.arange(X.size).reshape(sh);A=[];B=[];W_=[]
    for dy,dx in((0,1),(1,0),(1,1),(1,-1),(1,2),(2,1),(1,-2),(2,-1)):
        a=I[:sh[0]-dy,max(0,-dx):sh[1]-max(0,dx)].ravel();b=I[dy:,max(0,dx):sh[1]-max(0,-dx)].ravel();l=g*np.hypot(dx,dy);dz=Z.ravel()[b]-Z.ravel()[a];w=l*(c.ravel()[a]+c.ravel()[b])/2
        A+=[a,b];B+=[b,a];W_+=[w*(1+4*np.clip(dz/l+.02,0,1)*6),w*(1+4*np.clip(-dz/l+.02,0,1)*6)]
    src=int(np.hypot(X-x0,Y-y0).argmin());D,pr=dijkstra(coo_matrix((np.concatenate(W_),(np.concatenate(A),np.concatenate(B))),shape=(X.size,)*2).tocsr(),indices=src,return_predecessors=True);z0=Z.ravel()[src];end=np.where((Z<z0-drop)&(Z>z0-drop-40)&vis,D.reshape(sh),np.inf);k=int(end.argmin());P=[]
    while k!=src and k>=0: P.append((X.ravel()[k],Y.ravel()[k]));k=pr[k]
    P=np.array(P[::-1])[::6];P=spline(P,400);from scipy.ndimage import gaussian_filter1d;P=np.stack([gaussian_filter1d(P[:,k],6,mode='nearest') for k in(0,1)],-1);t=nrm(np.gradient(P,axis=0));u=np.stack([-t[:,1],t[:,0]],-1);L=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(P,axis=0).T))]);P=P+u*(13*np.sin(L/21.)*np.clip(L/60,0,1))[:,None];return P
def trail(m,P,w=1.1,mat='mountains_track',C=None):
    if C is None: P=[tuple(float(v) for v in RL.turn(*q)) for q in P]
    P=spline(np.array(P,float),max(40,len(P)*8)) if C is None else C;t=nrm(np.gradient(P,axis=0));u=np.stack([-t[:,1],t[:,0]],-1);z=RL.height(P[:,0],P[:,1])
    R=[(-1.9,-.5),(-1.2,.32),(-.8,.10),(.8,.10),(1.2,.32),(1.9,-.5)];V=np.stack([np.stack([P[:,0]+u[:,0]*a*w,P[:,1]+u[:,1]*a*w,.6*RL.height(P[:,0]+u[:,0]*a*w,P[:,1]+u[:,1]*a*w)+.4*z+b if abs(a)<1.9 else RL.height(P[:,0]+u[:,0]*3.4*np.sign(a)*w,P[:,1]+u[:,1]*3.4*np.sign(a)*w)-.4],-1) for a,b in R],1);V[:,0,:2]-=u*1.5*w;V[:,-1,:2]+=u*1.5*w;m.grid(V[:,:3],'snow_far');m.grid(V[:,2:4],mat);m.grid(V[:,3:],'snow_far')
def stories(o,log,keep):
    m=MB(51);rng=np.random.default_rng(12)
    h1,h2=[tuple(float(v) for v in RL.turn(*q)) for q in((1330,4700),(-395,3985))];hut(o,m,*h1,10,sc=1.3,L=34.);hut(o,m,*h2,-20,sc=1.15,L=30.);hut(o,m,905,1935,14);
    keep+= [(905,1935),h2]
    # 松明滑降: 肩の山小屋から、雪の厚い所だけを通る谷筋(最小費用路)を蛇行して下る。各灯は滑り手が持つ
    C=torch_line(*h1);L=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(C[:,:2],axis=0).T))]);trail(m,None,1.9,'mountains_path',C=C)
    for i in range(30): q=90+i*(L[-1]-170)/29.+rng.normal(0,3.);a,b=np.interp(q,L,C[:,0]),np.interp(q,L,C[:,1]);a2,b2=np.interp(q+4,L,C[:,0]),np.interp(q+4,L,C[:,1]);o.place(f'mv_ski{i%3}',trans(a,b,H(a,b)+.05)@rotz(np.degrees(np.arctan2(a2-a,-(b2-b)))),seed=i)
    # スキー跡(溝の両側が盛り上がった帯)
    for k,(cx,cy,ln,amp,fr) in enumerate(((1480,2085,95,14,9),(1000,2075,100,13,10))): trail(   # 主峰側の滑り跡は落書きに見えたので外した(監査 E3-110)
        m,[(cx+amp*np.sin(t*fr+k)*(.5+.5*t)+30*t,cy-ln*t) for t in np.linspace(0,1,46)],1.3 if cy>4000 else .6)
    # 岬の見張り塔(篝火)
    x,y=[float(v) for v in RL.turn(-600.,2950.)];z=H(x,y);M=trans(x,y,z-1);m.lathe([(5.6,-4),(4.9,3),(4.4,17),(5.3,18.2),(5.3,20.2),(4.5,20.2),(4.5,18.6),(0.01,18.6)],16,'rubble',M,smooth=False,caps=False)
    for k in range(8): a=k*np.pi/4;m.box((4.95*np.cos(a),4.95*np.sin(a),20.8),(1.3,1.3,1.4),'rubble',M@trans(0,0,0));m.box((4.95*np.cos(a),4.95*np.sin(a),21.6),(1.35,1.35,.3),'snow_far',M)
    m.lathe([(.4,18.6),(.5,20.6),(1.5,21.6),(1.6,22.0),(1.3,21.8),(.1,21.4)],10,'iron',M);o.light(dict(lamp_box((x,y,z+21.9),.85,'hearth',70)));win(o,m,M,0,-4.72,7,.9,1.8,(0,-1,0),30.);win(o,m,M,1.2,-4.6,12.5,.8,1.4,(0,-1,0),24.);hut(o,m,x+13,y-6,20,6.5,8);keep.append((x,y))
    o.mesh('stories',m);log('小物語 滑降路',round(L[-1]),'m')
def outskirts(o,log,keep):
    """周囲の丘(東・南・西): 緩斜面を探して 3 か所の山の農家(母屋・納屋・干し草架・街灯・踏み跡)を置く"""
    m=MB(95);rng=np.random.default_rng(44);n=0
    for (cx,cy,R) in((1780,180,420),(520,-1150,420),(-900,-1080,380)):
        x=cx+rng.uniform(-R,R,900);y=cy+rng.uniform(-R,R,900);h=RL.height(x,y,False);gx,gy=RL.grad(x,y,14.);sl=np.hypot(gx,gy);w=RL.basin_w(x,y);k=np.flatnonzero((h>14)&(h<260)&(sl<.30)&(w>.5))
        if not len(k): log('周囲 候補なし',cx,cy);continue
        i=k[np.argmin(sl[k]+.0004*np.hypot(x[k]-cx,y[k]-cy))];x0,y0=x[i],y[i];yaw=np.degrees(np.arctan2(-x0,y0-200.))+rng.uniform(-15,15);c,s_=np.cos(np.radians(yaw)),np.sin(np.radians(yaw));L=lambda a,b:(x0+a*c-b*s_,y0+a*s_+b*c)
        for a,b,ww,d,kd in((0,0,13,6.6,'long'),(19,7,8.4,12,'barn'),(-17,9,6.5,8,'gable'),(5,24,4.6,5.2,'stab')): q=L(a,b);hut(o,m,*q,yaw+rng.uniform(-25,25),ww,d,1.,24.,kd);keep.append(q);n+=1
        for j in range(5):   # 干し草架(雪をかぶる)
            q=L(-26+j*4.2,-9+rng.uniform(-1,1));z=H(*q);m.cyl((*q,z-.5),(*q,z+2.6),.09,'wood_dark',n=5);m.lathe([(1.1,.4),(1.35,1.2),(.9,2.2),(.1,2.8)],8,'thatch' if False else 'wood_light',trans(*q,z));m.lathe([(1.0,2.05),(.55,2.6),(.02,3.0)],8,'snow_far',trans(*q,z))
        P=[L(a,b) for a,b in((-2,-8),(3,-22),(-6,-40),(4,-60),(-3,-82))];trail(m,P,.9)
        for q in P[1:]: z=H(q[0]+1.6,q[1]);m.cyl((q[0]+1.6,q[1],z-.8),(q[0]+1.6,q[1],z+2.8),.07,'timber_tar',n=5);o.light(lamp_box((q[0]+1.6,q[1],z+3.),.16,'oil',120))
    o.mesh('outskirts',m);log('周囲の農家',n)
def summit(o,log):
    """主峰の頂の十字架と塔守の小径"""
    az=np.radians(np.arange(-1,8,.05));r=np.arange(4400,5500,5.);R,A=np.meshgrid(r,az);X=.35+R*np.sin(A);Y=-5.3+R*np.cos(A);Z=RL.height(X,Y);k=np.unravel_index(Z.argmax(),Z.shape);x,y,z=X[k],Y[k],Z[k];m=MB(91);m.cyl((x,y,z-2),(x,y,z+9),.28,'timber_tar',n=6);m.box((x,y,z+6.6),(5.2,.5,.5),'timber_tar');m.box((x,y,z+6.95),(5.1,.55,.22),'snow_far');[m.cyl((x,y,z+7.5),(x+6*np.cos(t),y+6*np.sin(t),H(x+6*np.cos(t),y+6*np.sin(t))-.5),.05,'iron',n=4) for t in(0.6,2.7,4.7)]
    trail(m,[(-588,2944),(-570,2925),(-545,2915),(-520,2885),(-500,2850),(-515,2815),(-490,2780)],.8);o.mesh('summit',m);log('頂',round(x),round(y),round(z))
def icefall(o,log,a0=-2.6,r0=4590.,r1=4744.,W=26.):
    """大氷瀑: 全景で高架橋の上に抜ける方位-2.6°の谷頭。棚ごとに垂れる氷の幕(青氷)を 5 段重ねる"""
    m=MB(61);n=5;a=np.radians(a0);u=np.linspace(-1,1,61);c,s_=np.cos(a),np.sin(a);rg=np.random.default_rng(64);q_=np.array([.7,1.5,.8,1.25,.6]);rk=r0+(r1-r0)*np.concatenate([[0],np.cumsum(q_)/q_.sum()])
    pos=lambda r,v:(.35+r*s_+v*c,-5.3+r*c-v*s_)
    for k in range(n):
        dr=rk[k+1]-rk[k];ww=W*(.74,.80,.66,.70,.50)[k];v=u*ww+(0.,-3.,2.,-1.,3.)[k];x1,y1=pos(rk[k+1]+4,v);x0,y0=pos(rk[k],v);zt=RL.height(x1,y1,False);zb=RL.height(x0,y0,False);f=nt.fbm(np.stack([v,np.full(61,k*31.)],-1),1/5.,4,seed=62,kind='ridged');g2=nt.fbm(np.stack([v,np.full(61,k*17.)],-1),1/9.,3,seed=63);ed=np.clip((np.abs(u)-.72)/.28,0,1)**2
        R=[]
        for fr,q,b in((1.05,1.,-.5),(.80,1.,1.6),(.52,.96,2.2),(.40,.80,1.6),(.36,.45,1.),(.30,.12,.8),(.12,.0,1.4),(-.12,-.04,-1.5)):
            rr=rk[k]+dr*fr-3.2*f*(0 if q in(1.,-.04) else 1)-2.*g2;x,y=pos(0,v);X_=.35+rr*s_+v*c;Y_=-5.3+rr*c-v*s_;gz=RL.height(X_,Y_,False);z=np.maximum(zb+(zt-zb)*q+b*(.6+f),gz+b*(.4+.8*f))-ed*(9+abs(b));R.append(np.column_stack([X_,Y_,z]))
        m.grid(np.stack(R,1),'mountains_ice');back=np.array([s_,c,0.])
        for _ in range(int(ww*1.5)):   # 氷の柱と氷柱: 棚の縁から下の棚へ
            i=int(rg.integers(4,57));p0=R[2][i]-back*rg.uniform(.3,1.6)+[0,0,-.4];p1=R[5][i]-back*rg.uniform(1.2,3.2)
            if rg.random()<.5: m.cyl(p1-[0,0,1.],p0,rg.uniform(.7,1.5),'mountains_ice',r1=rg.uniform(.35,.8),n=7)
            else: q=rg.uniform(.35,.85);m.cyl(p0+(p1-p0)*q,p0,.04,'mountains_ice',r1=rg.uniform(.3,.7),n=6)
    o.mesh('icefall',m);log('氷瀑 方位',a0,'落差',round(float(H(*pos(r1,0.))-H(*pos(r0,0.)))))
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
    import village as VL;VL.people(o);keep=[];C,s=viaduct(o,log,keep);train(o,C,s,474.);monastery(o,log,keep);zigzag(o,log,keep);ropeway(o,log,keep);stories(o,log,keep);icefall(o,log);cornices(o,log);__import__('village').village(o,log,keep);summit(o,log);outskirts(o,log,keep);return keep

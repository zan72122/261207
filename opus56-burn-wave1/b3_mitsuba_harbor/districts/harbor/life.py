"""暮らしと物語: 市の人々, 船乗り, 灯籠舟の漕ぎ手, 灯り流し, 舫い綱, 渡り板, 鴨・鴎"""
import numpy as np
from core.mb import *
from core import out as O, terrain as T, native as nt, folk as FK
from core.grammar import pick
from hull import *
from ship import line,coil
from boats import ctx,finish
import layout as Y
def dress(i,h,q):
    """肌と同じ色に見える帽子・頭巾を直す(納品採点 E2-902)。乱数と元の形には触らない"""
    if i==5:   # つばの帽子: 生成り→紺の毛織。手袋などの生成りはそのまま
        k=q['mats'].index('cloth_cream');z=q['V'][q['F']][...,2].min(1)/(h/1.65);q['mats']=q['mats']+['cloth_blue'];q['M']=np.where((q['M']==k)&(z>1.655),len(q['mats'])-1,q['M']).astype(q['M'].dtype)
    if i==6:   # 頭巾のふちに回す生成りの毛。顔と頭巾の境に沿う、太さの不ぞろいな輪
        g=np.random.default_rng(9);a=np.linspace(0,2*np.pi,30,endpoint=False);b=np.linspace(0,2*np.pi,8,endpoint=False);r=.0205*(1+g.uniform(-.24,.30,(30,8)));c,s=np.cos(a)[:,None],np.sin(a)[:,None];V=np.stack([(.086+r*np.cos(b))*c,-.046-.010*s+r*np.sin(b),1.607+(.104+r*np.cos(b))*s],-1)
        m=MB(7);m.grid(np.concatenate([V,V[:1]])[::-1][:,[0,1,2,3,4,5,6,7,0]],'cloth_cream',M=scale(h/1.65),r=.5);f=m.build();k=q['mats'].index('cloth_cream');q=dict(V=np.concatenate([q['V'],f['V']]),N=np.concatenate([q['N'],f['N']]),UV=np.concatenate([q['UV'],f['UV']]),F=np.concatenate([q['F'],f['F']+np.uint32(len(q['V']))]).astype(q['F'].dtype),M=np.concatenate([q['M'],np.full(len(f['F']),k,q['M'].dtype)]),R=np.concatenate([q['R'],f['R']]),mats=q['mats'])
    return q
def build(o):
    rng=np.random.default_rng(91);Q=2.24
    for i,(p,h) in enumerate([('stand',1.68),('stand',1.62),('stand',1.75),('walk',1.70),('walk',1.60),('walk',1.76),('carry',1.68),('carry',1.72),('child',1.1),('child',.98),('row',1.68)]): o.proto(f'folk{i}',dress(i,h,FK.folk(np.random.default_rng(500+i),p,h,coat=['cloth_blue','canvas_green','wood_mid','trim_blue','cloth_red','door_green','canvas_green','trim_dark','curtain_red','cloth_blue','wood_dark'][i])))   # folk6・9 の黄土と生成りの外套は肌の色に近く、顔に見えた(E2-902)
    fk=lambda i,x,y,z,a,s=1.:o.place(f'folk{i}',trans(x,y,z)@rotz(a)@scale(s))
    ST=[(-10.5,190.5,8),(-15.2,190.9,-3),(-20,190.4,4),(-24.8,191,-5),(-29.6,190.3,3),(-34.5,191,-6),(-39.2,190.6,5),(10.5,190.6,-6),(15.2,190.2,4),(20,190.8,-4),(-12.5,186.4,-4),(-18,186.2,3),(-23.4,186.5,-2),(-29,186.2,4),(12.5,186.4,3),(17.4,186.2,-3)]
    for x,y,a in ST:   # 屋台の売り手と客
        t=np.radians(a);f=np.array([np.sin(t),-np.cos(t)]);r=np.array([np.cos(t),np.sin(t)]);q=np.array([x,y])-f*.95+r*rng.uniform(-.6,.6);fk(int(rng.integers(0,3)),*q,Q,a)
        for k in range(int(rng.integers(1,4))): q=np.array([x,y])+f*rng.uniform(1.0,1.7)+r*rng.uniform(-1.5,1.5);fk(pick(rng,[0,1,2,8,9,6]),*q,Q,a+180+rng.uniform(-35,35))
    for k in range(46):   # 岸壁を行き交う人
        x=rng.uniform(-60,60);y=198.6+.8*np.sin(x*.05)+rng.uniform(-2.2,2.4);fk(pick(rng,[3,4,5,3,4,6,7]),x,y,Q-.02,rng.choice([90,-90])+rng.uniform(-20,20))
        if rng.random()<.25: fk(pick(rng,[8,9]),x+.6,y+.2,Q-.02,rng.choice([90,-90]))
    for x,y,a,i in((-62.6,204.1,180,0),(-61.8,204.2,200,8),(-60.9,204.0,170,1),(-62.1,206.1,95,2),(-19.5,203.4,165,1),(-3.,203.4,170,2),(-2.2,203.5,190,9),(4.2,203.3,180,0),(23.4,203.,120,2),(-48.,202.6,150,2),(39,203.4,200,1)): fk(i,x,y,Q if y<205 else 1.46,a)
    # 桟橋・帆船の人
    h0,h1,w=Y.PIER_HEAD;d=(h1-h0)/np.linalg.norm(h1-h0);n=np.array([-d[1],d[0]]);L=np.linalg.norm(h1-h0);a0=np.degrees(np.arctan2(d[1],d[0]))
    for k in range(13): x=rng.uniform(3,L-3);q=h0+d*x+n*rng.uniform(-1.5,1.5);fk(pick(rng,[0,1,2,3,5,6,7]),*q,1.99,rng.uniform(0,360))
    a,b,wa=Y.PIER_ARM;da=(b-a)/np.linalg.norm(b-a)
    for k in range(26): q=a+(b-a)*rng.uniform(.03,.97)+np.array([-da[1],da[0]])*rng.uniform(-1,1);fk(pick(rng,[3,4,5,6]),*q,1.97,np.degrees(np.arctan2(da[1],da[0]))+90+rng.choice([0,180]))
    import ship as SH,boats as BT;hs=Hull(**SH.SHIP1['hull']);x,y,yaw=Y.SHIP1;W1=trans(x,y,0)@rotz(yaw);zm=lambda u:hs.zs(.45)-SH.SHIP1['bul']+.35*(np.abs(np.asarray(u)-.45)/.5)**2
    for u,yy,i,aa in((.30,1.8,2,40),(.46,-2.6,6,120),(.50,2.9,0,180),(.57,-3.0,1,0),(.73,1.6,2,220),(.76,-1.9,7,60)): p=xf(np.array([hs.L*(u-.5),yy,float(zm(u))+.05]),W1);fk(i,*p,aa)
    zp=float(hs.zs(.24))-.35
    for u,yy,i,aa in((.08,.9,2,300),(.13,-1.6,0,120)): p=xf(np.array([hs.L*(u-.5),yy,zp+.5*float(np.maximum(hs.zs(u)-hs.zs(.24),0))+.12]),W1);fk(i,*p,aa)
    hl=Hull(**BT.PACKH);x,y,yaw=Y.PACKET;W=trans(x,y,0)@rotz(yaw)   # 船着きの客船: 甲板の客と船員
    for u,yy,i,aa in((.14,1.2,0,90),(.345,2.85,8,90),(.39,2.85,1,80),(.55,2.85,2,100),(.63,2.9,6,90),(.70,2.85,1,95),(.34,-2.85,0,270),(.60,-2.85,2,270),(.86,.5,2,40),(.89,-.4,6,200)): p=xf(np.array([hl.L*(u-.5),yy,1.80+1.5*max(u-.55,0)**1.4]),W);fk(i,*p,aa+yaw-90)
    lx,ly,la=Y.LAMPBOAT;import water as WA;Fo,cd=WA.field();M=trans(lx,ly,.03+float(WA.height(np.array([lx]),np.array([ly]),Fo,cd)[0]))@rotz(la);p=xf(np.array([.05,0,-.27]),M);o.place('folk10',trans(*p)@rotz(la-90),seed=1);p=xf(np.array([-1.35,0,-.20]),M);o.place('folk8',trans(*p)@rotz(la+90),seed=1)
    for x_,y_,a_ in((-126.,205.,20),(-149.,196.,80),(-172,190.,150),(-196,178,220),(-218,168,40)):
        for k in range(2): q=np.array([x_,y_])+rng.uniform(-8,-4)*np.array([.3,1.])+rng.normal(0,1.2,2);z=float(T.height(*q));fk(pick(rng,[0,2,5,6,7]),*q,max(z,1.72) if T.coast_dist(*q)>3 else 1.72,rng.uniform(0,360)) if T.coast_dist(*q)>4 else None
    for k in range(9):
        q=np.array([165.,236.])+rng.normal(0,11,2)
        if T.coast_dist(*q)>5: fk(pick(rng,[0,2,3,5,6,7]),*q,float(T.height(*q))+.02,rng.uniform(0,360))
    # 灯り流し: 石段から航跡沿いに漂う。遠いほど散る
    c=__import__('boats').candle_float();o.proto('candle',c.m,[]);S_=spline(Y.WAKE,240);CL=[(np.asarray(l['V']),np.asarray(l['F']),l['spd'],l['L']) for l in c.L];bag={}
    def cand(q,s_,k):
        z=.03+float(WA.height(np.array([q[0]]),np.array([q[1]]),Fo,cd)[0]);M=trans(q[0],q[1],z)@rotz(rng.uniform(0,360))@scale(s_);o.place('candle',M,seed=k)
        for V,F,sp,Lv in CL: bag.setdefault((sp,Lv,int(q[1]//26),int(q[0]//40)),[]).append((xf(V,M),F))
    for k in range(40):   # 舟の後ろに残る列: 半分は水路の中、残りは割れた氷の縁に寄る
        t=rng.random()**1.15*.93;i=int(t*239);tg=nrm(S_[min(i+1,239)]-S_[max(i-1,0)]);nn=np.array([-tg[1],tg[0]]);w=float(Y.WAKEW(t));sd=rng.choice([-1,1]);cand(S_[i]+nn*(rng.normal(0,.32)*w if rng.random()<.5 else sd*(w+rng.uniform(-.25,.5))),1.25,k)
    for k in range(16):   # 小舟の先、灯台へ流れていく灯り
        t=(k+.4+.5*rng.random())/16*.9;q=np.array([lx,ly])*(1-t)+np.array([-157.,449.])*t+rng.normal(0,1,2)*(2.2+4.4*t)
        if np.hypot(q[0]-lx,q[1]-ly)>4.5: cand(q,1.35,k+50)
    for (sp,Lv,*_),v in bag.items():
        n=0;VV=[];FF=[]
        for V,F in v: VV.append(V);FF.append(F+n);n+=len(V)
        o.light(O.Out.light_mesh(dict(V=np.concatenate(VV),F=np.concatenate(FF)),spd=sp,L=Lv))
    # 渡り板(舷梯)と舫い綱
    m=MB(5);c=ctx(5);A=np.array([4.6,4.55,1.98]);B=np.array([-2.0,3.75,float(hl.zs(.447))+.05]);dd=B-A;k=16
    for i in range(k): t=(i+.5)/k;m.box(xf(A+dd*t,W),(.34,.85,.05),'wood_light',M=trans(*xf(A+dd*t,W))@rotz(yaw)@trans(*-xf(A+dd*t,W)))
    for s in(-.45,.45):
        m.sweep(xf(np.stack([A+[0,s,-.05],B+[0,s,-.05]]),W),[(-.04,-.12),(.04,-.12),(.04,.12),(-.04,.12)],'wood_mid',smooth=False);m.tube(xf(np.stack([A+dd*t+[0,s,1.0-.10*np.sin(t*np.pi*4)**2] for t in np.linspace(0,1,17)]),W),.018,'harbor_line',n=4)
        for t in np.linspace(.03,.97,5): m.cyl(xf(A+dd*t+[0,s,0],W),xf(A+dd*t+[0,s,1.02],W),.025,'harbor_hull_white',n=5)
    c.m=m;zr=lambda u:hl.zs(u)-.35
    for u,xp,sg in((.97,20.,1.2),(.93,14.,.7),(.86,24.,1.1),(.06,-14.5,.8),(.03,-22.,1.2),(.12,-24.,1.3),(.5,8.,.5),(.45,-8.,.5)): p=hl.P(u,zr(u),1);line(c,xf(p+[0,.05,0],W),xf(np.array([np.clip(xp,-21,16.5),4.7,2.25]),W),.034,sg,'harbor_line',n=12,sides=5)
    p=hl.P(.97,zr(.97),-1);line(c,xf(p,W),(*Y.DOLPH[0],3.2),.034,1.4,'harbor_line',n=14,sides=5);p=hl.P(.03,zr(.03),-1);line(c,xf(p,W),(*Y.DOLPH[1],3.2),.034,1.4,'harbor_line',n=14,sides=5)
    o.mesh('lines',c.m)
    for i in range(10): t=np.linspace(0,1,2);u=.14+.08*i;p=hl.P(u,1.4,1);m2=c.m   # 防舷材
    # 灯り祭りの電飾: 長桟橋の灯柱どうし, 市の広場の上
    c=ctx(9);a,b,wa=Y.PIER_ARM;nn=np.array([-da[1],da[0]]);tp=[np.array([*(a+(b-a)*(i/10.)+nn*(wa/2-.22)*(1 if i%2 else -1)),1.95+3.45*.86]) for i in range(1,10)]
    for p_,q_ in zip(tp[:-1],tp[1:]): lit_string(c,p_,q_,.75,step=1.9,r=.075,L=110.,chunk=14)
    M2=np.eye(4);d2=(h1-h0)/L;M2[:3,0]=(*d2,0);M2[:3,1]=(-d2[1],d2[0],0);M2[:3,3]=(*h0,0);hp=[]
    for i in range(9): x=1.2+i*(L-2.4)/8;q1=xf(np.array([x,w/2-.25,1.95+3.45*.86]),M2);q2=xf(np.array([x,-(w/2-.25),1.95+3.45*.86]),M2);hp.append(q1 if q1[1]<q2[1] else q2)
    for p_,q_ in zip(hp[:-1],hp[1:]): lit_string(c,p_,q_,.45,step=1.7,r=.07,L=110.,chunk=14)
    G_=[(-41,202.9),(-35,193.6),(-28,202.9),(-16.6,193.6),(-17,202.9),(-28,202.9),(-16.6,193.6),(-6.8,202.9),(7.2,202.9),(18,193.6),(20,202.9),(33,202.9)]
    for (x0,y0),(x1,y1) in ((G_[0],G_[1]),(G_[1],G_[2]),(G_[2],G_[3]),(G_[3],G_[4]),(G_[4],G_[7]),(G_[8],G_[10]),(G_[9],G_[10]),(G_[10],G_[11]),(G_[1],G_[3])): lit_string(c,(x0,y0,2.2+3.5),(x1,y1,2.2+3.5),.9,step=1.05,r=.06,L=100.,chunk=14)
    o.mesh('festoon',c.m);[o.light(l) for l in c.L]
    # 水鳥
    D_=__import__('boats')
    for n,c in(('duck',D_.duck(1,'duck')),('gull',D_.duck(2,'gull')),('fly0',D_.flygull(3,.55)),('fly1',D_.flygull(4,-.25))): o.proto(n,c.m)
    for cx,cy,k,s in((-4,330,13,3.),(-46,322,11,3.),(-152,340,10,3.),(-9,216,14,3.),(12,220,10,2.6),(-76,222,16,3.2),(-60,262,9,2.4),(3,281,12,3.),(-118,236,12,3.),(30,262,8,2.),(-160,246,10,2.6)):
        for q in np.array([cx,cy])+rng.normal(0,s,(k,2))*[1.5,.8]:
            if T.coast_dist(*q)<-2: o.place('duck',trans(q[0],q[1],-.02)@rotz(rng.normal(150,40))@scale(rng.uniform(1.05,1.25)))
    for k in range(26): q=np.array([-24,330])+rng.normal(0,1,2)*[34,22];o.place(pick(rng,['fly0','fly1']),trans(q[0],q[1],rng.uniform(7,30))@rotz(rng.choice([-90,90])+rng.normal(0,28))@rotx(rng.uniform(-24,24))@scale(rng.uniform(1.6,2.0)))
    for k in range(9): q=np.array([-126,418])+rng.normal(0,1,2)*[16,9];o.place(pick(rng,['fly0','fly1']),trans(q[0],q[1],rng.uniform(12,32))@rotz(rng.choice([-90,90])+rng.normal(0,28))@rotx(rng.uniform(-24,24))@scale(rng.uniform(1.6,2.0)))
    for x in np.arange(-87,90,8.7)[::2]:
        if rng.random()<.6: o.place('gull',trans(x+.03,203.75,Q+.78)@rotz(rng.uniform(0,360))@scale(1.15))
    for k in range(18): q=np.array([rng.uniform(-60,40),rng.uniform(204.4,204.9)]);o.place('gull',trans(q[0],q[1],2.40)@rotz(rng.uniform(0,360))@scale(1.1))

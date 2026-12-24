# 小道具・欄干・灯籠・電飾・人・裏庭。build.py から exec される
LQ,LM,LS=P.LQ,P.LM,P.LS
ux=lambda u,y:SX(y)+u
def put(name,u,y,yaw=0.,dz=0.,s=1.,seed=0,z=None,M2=None,lit=1.):
    if abs(u)>4.1 and name[:4]!='folk' and LN.near(ux(u,y),y,1.25 if name in('fence','lgate') else 1.75): return 0.   # 横道は空ける
    if 4.6<abs(u)<6.4 and name[:4] not in('folk','lamp','fenc','shov','broo'):   # 戸口の踏み段を避けて横へずらす
        g=1.65 if name=='bench' else 1.12
        for sd_,dy in doors:
            if u*sd_>0 and abs(y-dy)<g: y=dy+g*(1 if y>=dy else -1)
    x=ux(u,y);zz=(zf(x,y) if z is None else z)+dz;M=trans(x,y,zz)@rotz(yaw)@scale(s);o.place(name,M if M2 is None else M@M2,seed=seed or int(abs(x*97+y*31)*10)%9973,lit=lit);return zz
def shear(sl): m=np.eye(4);m[2,1]=sl;return m
# ---------------------------------------------------------------- 欄干 y -8.6..43.65
UB=-4.90;part('pier',lambda:P.balus_pier(1.18));part('pierball',lambda:P.balus_pier(1.18,True))
part('bay',lambda:(P.balus_bay()[0],[],P.balus_bay()[1]));GATE=31.2;piers=[-8.6+P.BAY*k for k in range(20)]
for k,y in enumerate(piers):
    if k<19 and y<GATE+1.2 and piers[k+1]>GATE-1.2:   # 西の土手道の口: この間の欄干を抜き、門柱を立てる
        GB_=(y,piers[k+1])
    o.place('pierball' if k in(0,19) else 'pier',trans(ux(UB,y),y,ZS(y)),seed=k)
    if k<19 and not(y<GATE+1.2 and piers[k+1]>GATE-1.2):
        y1=piers[k+1];ya=(y+y1)/2;a=np.arctan((SX(y1)-SX(y))/(y1-y));o.place('bay',trans((ux(UB,y)+ux(UB,y1))/2,ya,(ZS(y)+ZS(y1))/2)@shear((ZS(y1)-ZS(y))/(y1-y))@rotz(-np.degrees(a)),seed=k)
# 石垣(テラスの擁壁): 控え柱と笠石つき
ys=np.linspace(-8.9,44.0,220);rw=MB(21);zt=np.array([0.12,-.4,-1.,-1.6,-2.2,-3.6]);off=np.array([.0,-.02,-.05,-.08,-.12,-.18]);V=np.stack([np.stack([T.street_x(ys)-5.17+f+.03*nt.fbm(np.stack([ys,0*ys+z],-1),.9,3,seed=6),ys,T.street_z(ys)+z],-1) for z,f in zip(zt,off)],1);rw.grid(V[:, ::-1][::-1],'rubble')
for y in np.arange(-7,43.5,3.4): rw.box((0,0,-1.55),(.34,.55,3.4),'ashlar',M=trans(ux(-5.30,y),y,ZS(y))@roty(3),bevel=.03)
for sgn,y in((-1,-8.9),(1,44.0)): rw.poly([(ux(-5.17,y),y,ZS(y)+.12),(ux(-5.17,y),y,ZS(y)-3.6),(ux(-9.,y),y,ZS(y)-3.6),(ux(-9.,y),y,ZS(y)-.1)][::-sgn],'rubble')
o.mesh('retain',rw)
# ---------------------------------------------------------------- 氷の灯籠
for k in range(6): part(f'ice{k}',eval(f'lambda:P.ice_lantern({k},{k+3},820.)'))
part('icef',lambda:P.ice_lantern_far(900.));SPOTS=[]
part('swan',P.swan);part('scope',P.telescope)
for k,y in enumerate(piers[1:19]):
    if k==4: put('swan',UB,y,z=ZS(y)+1.18+.09,yaw=-62,s=1.15);continue
    put(f'ice{(k*5+1)%6}' if y<8 else 'icef',UB,y,z=ZS(y)+1.18+.095,yaw=k*40,s=1.05)
r=np.random.default_rng(77)
for i,y in enumerate(np.arange(1.6,42,1.9)):
    if np.hypot(-4.30-KP[0],y-KP[1])<.75: continue   # 主光の街灯の台座
    put(f'ice{(i*3+2)%6}' if y<6 else 'icef',-4.30+r.normal(0,.05),y+r.normal(0,.2),yaw=r.uniform(0,360),dz=-.015,s=r.uniform(.85,1.1))
for i,y in enumerate(np.arange(4.4,24,2.9)): put('icef',4.35+r.normal(0,.04),y+r.normal(0,.25),yaw=r.uniform(0,360),dz=-.02,s=r.uniform(.85,1.05))
for i,y in enumerate(np.arange(26,58,4.2)):
    for sd in((-1,1) if y>46 else (1,)): put('icef',sd*4.2+r.normal(0,.05),y+r.normal(0,.6)+sd,dz=-.02,s=1.05)
# ---------------------------------------------------------------- 素材の見せ場: 石の露台(段つき)と氷細工
bz=[ZS(-.75)+.44,ZS(.85)+.40];bm=MB(31)
for (y0,y1),z in zip(((-1.62,.10),(.10,1.50)),bz):
    zc=(ZS(y0)+ZS(y1))/2;bm.box((ux(-4.42,0),(y0+y1)/2,z-.05),(.60,y1-y0-.01,.10),'granite',bevel=.022)
    for y in(y0+.18,(y0+y1)/2,y1-.18): bm.box((ux(-4.42,0),y,(z-.10+ZS(y)-.15)/2),(.46,.20,z-.10-ZS(y)+.15),'ashlar',bevel=.015)
b_=bm.build();cap=S.cap(b_,depth=.045,res=.014,edge=.05,noise=.5,seed=5,cover=.86,min_nz=.8,min_z=bz[1]-.02);bm.add(cap);o.mesh('bench_stone',bm);bz=[q+.018 for q in bz];X0=-4.42
def at(n,x,y,z,yaw=0,s=1.): o.place(n,trans(x,y,z)@rotz(yaw)@scale(s),seed=int((y+9)*100))
at('ice2',X0-.02,-.98,bz[0],20,.92);at('ice4',X0-.10,-.52,bz[0],8,1.06);at('ice5',X0-.12,.40,bz[1],0,.98);at('ice1',X0+.0,.84,bz[1],22,1.02);at('ice0',X0-.04,1.26,bz[1],60,.95);at('ice3',X0-.08,-1.38,bz[0],12,1.)
sp=MB(41);st_=MB(42)
def stand(x,y,z,h): st_.lathe([(.055,0),(.058,.008),(.02,.02),(.009,.04),(.008,h)],16,'brass',M=trans(x,y,z))
face=lambda x,y:np.degrees(np.arctan2(-3.4-y,-2.9-x))+90
P.snowflake(.165,.022,g=(f1:=MB(1)));stand(X0+.10,-.16,bz[0],.055);sp.add(f1,trans(X0+.10,-.16,bz[0]+.055+.155)@rotz(face(X0,-.16)+14))
P.snowflake(.095,.016,g=(f2:=MB(2)));stand(X0+.16,.62,bz[1],.03);sp.add(f2,trans(X0+.16,.62,bz[1]+.03+.09)@rotz(face(X0,.62)-22)@roty(18))
sp.add(P.crystal_spires(3,9,.92),trans(X0+.17,-.62,bz[0]-.004)@rotz(40));o.special('crystals','lead_crystal',sp)
g2=MB(43);g2.sphere((X0+.18,-1.06,bz[0]+.062),.062,'x',40,26);g2.add(P.crystal_spires(8,6,.55),trans(X0+.21,1.10,bz[1]-.004));o.special('gemice','ice',g2)
# 欄干の手すりから下げた涙形の氷飾り(分散の虹)
dr_=MB(44)
def hook(m,x,y):
    """手すりの側面に丸い座金で留め、先を上へ曲げた真鍮の鉤。返り値=糸を掛ける底の高さ"""
    for M,_,_ in o.d['inst']['bay']:
        M=np.asarray(M,float);l=np.linalg.inv(M)@[x,y,0,1]
        if abs(l[1])<(P.BAY-.44)/2+.02: break
    lx,ly=l[0],l[1];q=np.array([(.1985,1.034),(.212,1.0345),(lx-.007,1.0285),(lx-.001,1.0205),(lx+.006,1.0215),(lx+.0105,1.0300)]);m.tube(xf(spline(np.stack([q[:,0],0*q[:,0]+ly,q[:,1]],-1),11),M),np.r_[np.full(10,.0021),.0013],'brass',n=6,r=.5)
    m.lathe([(.0095,-.003),(.0095,0),(.0085,.0024),(.0045,.0042),(.0005,.0045)],14,'brass',M=M@trans(.2,ly,1.034)@roty(90),caps=False,r=.5);return float((M@[lx,ly,1.0195,1])[2])
for i,y in enumerate(np.arange(-1.55,2.3,.19)):
    z=ZS(y)+1.0;x=ux(UB+.235,y);L=(.05,.075,.06)[i%3];pk_=[q for q in piers if abs(y-q)<.30];st_.cyl((x,y,ZS(pk_[0])+1.108 if pk_ else hook(st_,x,y)),(x,y,z-.045-.05*(i%3)),.0012,'silver',n=4);dr_.lathe([(.0004,-L),(L*.28,-L*.62),(L*.34,-L*.35),(L*.16,-L*.08),(.0006,0)],8,'x',M=trans(x,y,z-.045-.05*(i%3)),smooth=False,caps=False)
o.special('drops','lead_crystal',dr_)
part('glamp',lambda:P.lantern_small(300.,'oil','brass'));at('glamp',X0+.14,.16,bz[1],30,1.);put('glamp',4.9,10.5,yaw=30);put('glamp',-3.75,3.35,yaw=10)
# 作りかけの灯籠: 桶とやかん(物語)
st_.lathe([(.13,0),(.155,.27),(.162,.275),(.162,.285),(.15,.285),(.125,.02),(0,.02)],22,'steel',M=trans(-4.05,1.35,zf(-4.05,1.35)-.055)@rotx(4));st_.tube(np.stack([-4.05+.16*np.cos(np.linspace(0,3.14,12)),1.35+.06*np.sin(np.linspace(0,3.14,12)),zf(-4.05,1.35)+.227+.05*np.sin(np.linspace(0,3.14,12))],-1),.004,'iron',n=5)
kz=zf(-4.0,.80)-.005;
for x_,y_,r_,h_ in((-4.05,1.35,.142,.060),(-4.0,.80,.097,.050)):   # 沈んだ底を囲む雪の縁
    a_=np.linspace(0,2*np.pi,37);R_=np.array([r_-.012,r_+.003,r_+.018,r_+.036,r_+.058,r_+.085,r_+.12]);H_=np.array([-.02,.66,1.,.80,.42,.0,-.9]);n_=nt.fbm(np.stack([x_+np.cos(a_)[:,None]*R_,y_+np.sin(a_)[:,None]*R_],-1).reshape(-1,2),1/.075,2,seed=4).reshape(37,7);X_,Y_=x_+R_*np.cos(a_)[:,None]*(1+.10*n_),y_+R_*np.sin(a_)[:,None]*(1+.10*n_);zf(x_,y_);G_=np.array([[zf(p,q) for p,q in zip(*r_)] for r_ in zip(X_,Y_)]);w_=np.clip((R_-r_)/.07,0,1);V_=np.stack([X_,Y_,np.maximum(G_,zf(x_,y_))*(1-w_)+G_*w_+h_*H_*(1+.55*n_)],-1);V_[-1]=V_[0];st_.grid(V_[:,::-1],'snow_fine')
KM=trans(-4.0,.80,kz-.004)@rotz(28)   # やかん: 胴・肩・蓋・つまみ・S字の注ぎ口・弓形の取っ手
st_.lathe([(.092,0),(.112,.018),(.118,.050),(.108,.088),(.078,.118),(.060,.126),(.060,.132),(.056,.136),(.030,.150),(.010,.156),(.010,.166),(.019,.174),(.019,.184),(0,.192)],26,'brass',M=KM);st_.tube(xf(spline(np.array([(.098,0,.050),(.150,0,.070),(.168,0,.115),(.205,0,.150)]),12),KM),np.linspace(.026,.012,12),'brass',n=10);a_=np.linspace(.12,np.pi-.12,16);st_.tube(xf(np.stack([.092*np.cos(a_),0*a_,.105+.150*np.sin(a_)],-1),KM),.0075,'iron',n=7);st_.tube(xf(np.stack([.040*np.cos(np.linspace(1.1,2.04,5))*1.0,0*np.arange(5.),.255+.0*np.arange(5.)],-1),KM),.013,'wood_mid',n=8)
for s_ in(-1,1): M=trans(X0+.17,1.30+.085*s_,bz[1]+.016)@rotz(70+25*s_);st_.sphere((0,0,.012),(.036,.062,.020),'cloth_red',12,8,M=M);st_.sphere((.036,.012,.012),(.014,.028,.014),'cloth_red',8,6,M=M);st_.cyl(xf(np.array([0,-.052,.012]),M),xf(np.array([0,-.085,.012]),M),.028,'cloth_cream',n=10)
o.mesh('stands',st_)
# ---------------------------------------------------------------- 雑貨
for n,f in dict(barrel=lambda:P.barrel(),barrel2=lambda:P.barrel(.7,.24,seed=4),applebarrel=lambda:P.barrel(.7,.27,fill='street_apple',seed=3),crate=lambda:P.crate(),crateo=lambda:P.crate(fill='street_orange',seed=2),cratea=lambda:P.crate(fill='street_apple',seed=5,w=.5),crateb=lambda:P.crate(fill='street_bread',seed=6,w=.55,h=.2),sled=lambda:P.sled(),sledload=lambda:P.sled(1.2,.46,2,True),shovel=lambda:P.shovel(),broom=lambda:P.broom(),wood=lambda:P.woodstack(),wood2=lambda:P.woodstack(2.4,1.3,.45,2),snowman=lambda:P.snowman(1),snowman2=lambda:P.snowman(5,.85,False),bench=lambda:P.bench(),milk=lambda:P.milkcan(),sack=lambda:P.sack(),cart=lambda:P.handcart(),well=lambda:P.well(),easel=lambda:P.easel(),cat=lambda:P.cat(),pfir=lambda:P.pottedfir(1.0,1),pfir2=lambda:P.pottedfir(1.35,2)).items(): part(n,f)
def chunks(seed):
    m=MB(seed);r=np.random.default_rng(seed)
    for i in range(13):
        s=.05+.16*r.random()**2.2;c=np.array([r.normal(0,.55),r.normal(0,.22),s*.35]);a=np.linspace(-np.pi/2,np.pi/2,8);t=np.linspace(0,2*np.pi,12);V=np.stack([np.outer(np.cos(t),np.cos(a)),np.outer(np.sin(t),np.cos(a)),np.broadcast_to(np.sin(a),(12,8))],-1);n=nt.fbm(V+i*7.,1.5,2,seed=seed);m.grid(c+V*np.array([s*1.2,s,s*.75])*(1+.28*n)[...,None],'snow_fine',wrapu=True)
    return m.build()
part('chunk0',lambda:chunks(1));part('chunk1',lambda:chunks(2));part('chunk2',lambda:chunks(3))
r=np.random.default_rng(5);GB=['barrel','barrel2','crate','sack','milk','crateo','cratea','bench','sled','wood','easel','applebarrel']
for j,(n,sd,y0,y1,M,i,dw) in enumerate(placed):
    if sd<0 and y0<-8: continue
    near=y1<62;door=dw[1];U=sd*5.5
    if y1>4 and door<200:   # 戸口の両脇
        for s_ in(-1,1):
            if near and r.random()<.8: put('pfir' if r.random()<.6 else 'pfir2',sd*5.52,door+s_*1.12,yaw=r.uniform(0,360))
    ys_=[q for q in np.arange(y0+.5,y1-.3,1.05) if abs(q-door)>1.5];r.shuffle(ys_)
    for q in ys_[:(4 if near else 2)]:
        k=GB[int(r.integers(len(GB)))]
        yaw=(90 if sd>0 else -90)
        if k=='bench': put(k,sd*5.42,q,yaw=-90*sd,seed=j)
        elif k=='wood': put(k,sd*5.58,q,yaw=90,seed=j)
        elif k=='sled': put(k,sd*5.62,q,yaw=0,M2=trans(0,0,.03)@roty(-72*sd),dz=.16)
        elif k=='easel': put(k,sd*4.95,q,yaw=0)
        else:
            put(k,sd*(5.45+r.uniform(-.08,.08)),q,yaw=r.uniform(-15,15)+90)
            if r.random()<.5: put(GB[int(r.integers(5))],sd*(5.35+r.uniform(-.1,.1)),q+.62,yaw=r.uniform(0,360),s=.92)
    if r.random()<.7: put('shovel' if r.random()<.6 else 'broom',sd*5.66,door+r.choice([-1,1])*.86,M2=rotx(0)@rotz(-90*sd)@rotx(-9))
    if r.random()<.75: put(f'chunk{j%3}',sd*r.uniform(4.9,5.3),r.uniform(y0+1,y1-1),yaw=90+r.uniform(-20,20))
# 手前右の店先(画面右端)の決め打ち
for n,u,y,yaw in(('crateb',5.45,5.6,90),('crateo',5.45,7.2,90),('cratea',5.42,7.85,84),('sledload',4.35,11.9,8),('easel',4.95,8.15,-6),('barrel',5.45,15.7,0),('applebarrel',5.40,15.0,0),('milk',5.55,4.75,0),('milk',5.50,4.40,40),('bench',5.42,18.0,-90),('sack',5.5,19.3,0),('barrel2',5.5,19.9,0)): put(n,u,y,yaw=yaw)
wq=[np.asarray(i['M'] if isinstance(i,dict) else i[0]) for i in o.d['inst']['wood']];wq=[q for q in wq if q[0,3]>0 and 3<q[1,3]<10]   # 猫: パン屋の窓下の薪棚の雪に座り、窓を見上げる
if wq: q=wq[0];o.place('cat',trans(q[0,3]-.02,q[1,3]-.12,q[2,3]+1.225)@rotz(4)@scale(1.25),seed=3)
put('snowman',-4.05,15.2,yaw=70);put('snowman2',-4.2,16.4,yaw=95);put('sled',-3.75,14.0,yaw=25);put('cart',-3.9,20.6,yaw=8);put('bench',-4.30,10.7,yaw=90,dz=-.02)
put('scope',-4.25,12.2,yaw=62,dz=-.03);put('snowman',4.0,33.6,yaw=-60);put('cart',3.95,51.5,yaw=184);put('sledload',-3.7,46.,yaw=-10);put('cart',-3.8,69.,yaw=5)
# ---------------------------------------------------------------- 道をまたぐ電飾と旗
def off_head(Q):
    """主カメラの全景(1280幅)で姫の頭(769,404)の両脇20画素分に来る電球を外す: 頭に光が刺さって見えないように"""
    k=np.ones(len(Q),bool)
    for o_,t_,fv,hx,hy,rx,ry,dm in(((.35,-5.3,35.95),(-6.6,80.,28.4),66.,769,406,37,34,62.),((.15,-3.1,35.55),(.62,0.,34.66),34.,642,32,130,150,45.)):   # 全景, 姫の画
        o_=np.array(o_);f=np.array(t_)-o_;f/=np.linalg.norm(f);r_=nrm(np.cross(f,[0,0,1.]));u_=np.cross(r_,f);K=640/np.tan(np.radians(fv/2));q=np.asarray(Q,float)-o_;d=q@f;x=640+q@r_/d*K;y=360-q@u_/d*K;k&=~((np.abs(x-hx)<rx)&(np.abs(y-hy)<ry)&(d<dm))   # dm より遠い小さな灯りは残す(監査4回目 E3-08)
    return np.asarray(Q)[k]
sm=MB(51);cols=['tungsten','window','gas'];FLAG=['cloth_red','cloth_cream','cloth_blue','stucco_ochre','door_green']
for i,(y,h_,flag) in enumerate(((46.4,3.7,1),(58.5,3.8,0),(70.,3.9,1),(86.,4.1,0),(103.,4.2,1),(121.,4.3,0),(141.,4.4,1),(163.,4.4,0))):
    a=np.array([ux(-5.62,y),y,ZS(y)+h_]);b=np.array([ux(5.62,y+1.2),y+1.2,ZS(y+1.2)+h_])
    for q in(a,b): sm.cyl(q-[0,0,h_+.5],q+[0,0,.12],.05,'street_timber',r1=.035,n=8);sm.sphere(q+[0,0,.18],.06,'gold_paint',8,6)
    W=catenary(a,b,.75,40);sm.tube(W,.007,'timber_tar',n=4)
    if not flag or i%2==0 or True:
        n=16 if y<62 else 12;t=np.linspace(.04,.96,n);Q=np.stack([np.interp(t,np.linspace(0,1,40),W[:,k]) for k in range(3)],-1)-[0,0,.06];Q=off_head(Q);len(Q) and o.light(LM(P.bulbs(Q,.030 if y<62 else .045),spd=cols[i%3],L=75));[sm.cyl(q+[0,0,.02],q+[0,0,.06],.014,'brass',n=5) for q in Q]
    if flag:
        W2=catenary(a-[0,0,.35],b-[0,0,.35],.80,60);sm.tube(W2,.005,'rope',n=3)
        for k,t in enumerate(np.linspace(.03,.95,21)):
            p,q=[np.array([np.interp(v,np.linspace(0,1,60),W2[:,c]) for c in range(3)]) for v in(t,t+.026)];d=np.array([0,.04*np.sin(k*2.1),-.30]);V=np.array([p,q,(p+q)/2+d]);sm.raw(V,[[0,1,2]],FLAG[k%5],smooth=False);sm.raw(V-[0,.003,0],[[0,2,1]],FLAG[k%5],smooth=False)
o.mesh('strings',sm)
# 東の家並み: 軒先の豆電球の列(俯瞰でも屋根の線が読める)。電線と金具は監査6回目に追加
import tie as TI;ew=MB(71)
for (n_,sd_,y0_,y1_,M_,i_,dw_) in placed:
    if sd_<0 or y0_<24 or n_[0]=='f': continue
    q_=np.arange(-i_['w']/2+.15,i_['w']/2-.1,.48);Q_=xf(np.stack([q_,0*q_-.40,0*q_+i_['H']+.02+.05*np.sin(q_*2.9)],-1),M_);TI.eave(ew,Q_,o.d['protos']['h_'+n_]['mesh'],M_);Q_=off_head(Q_);len(Q_) and o.light(LM(P.bulbs(Q_,.042),spd='tungsten',L=95))
o.mesh('eavewire',ew)

# ---------------------------------------------------------------- 祭りの樹と井戸の小広場(西 y91-105)
def ftree():
    h=8.2;m=MB(1);t=TR.conifer(np.random.default_rng(8),h,0,snow=.12,slim=.27);m.add(t);L=[];r=np.random.default_rng(3)
    for k,(spd,Lv) in enumerate((('tungsten',150),('gas',130),('window',120),('stained_gold',110))):
        a=(np.arange(46)+k*.25)/46;R=h*.27*(1-a)**.8*.86;A=a*52+k*1.6;B_=np.stack([R*np.cos(A),R*np.sin(A),.06*h+.92*h*a-.22*R],-1);L.append(LM(P.bulbs(B_,.042),spd=spd,L=Lv));b_=np.linspace(0,45,91);a_=(b_+k*.25)/46;R_=h*.27*(1-a_)**.8*.86;A_=a_*52+k*1.6;m.tube(np.stack([R_*np.cos(A_),R_*np.sin(A_),.06*h+.92*h*a_-.22*R_-.05*(np.arange(91)%2)],-1),.005,'timber_tar',n=3,r=.5)   # 電球をつなぐ線
    for i in range(60): a=r.random()**1.4;R=h*.27*(1-a)**.8*.88;A=r.uniform(0,6.28);m.sphere((R*np.cos(A),R*np.sin(A),.06*h+.92*h*a-.36*R),.07,['berry','gold','silver','street_foil'][i%4],9,6)
    s=MB(2);A=np.linspace(0,2*np.pi,11)[:-1]+np.pi/2;q=np.where(np.arange(10)%2==0,.38,.16);s.extrude(np.stack([q*np.cos(A),q*np.sin(A)],-1),.10,'x',M=trans(0,.05,h+.30)@rotx(90));L.append(LM(s,spd='gas',L=130));m.box((0,0,.10),(1.3,1.3,.5),'wood_mid',bevel=.03);return m.build(),L
part('ftree',ftree);PZ=98.5;px_=SX(PZ)-9.6;pz=float(T.height(px_,PZ));o.place('ftree',trans(px_,PZ,pz+.05),seed=1);wx,wy=SX(94.)-9.8,94.2;o.place('well',trans(wx,wy,float(T.height(wx,wy))+.02)@rotz(25),seed=1)
w2=lambda u,y:(SX(y)+u,y)
o.mesh('plaza',cached('plaza2',lambda:RD.plaza(px_,PZ,[[w2(-5.6,96.),w2(-7.2,97.),(px_+2.6,PZ-.6)],[w2(-5.6,95.),w2(-7.5,94.6),(wx+1.1,wy)],[w2(-5.6,101.5),w2(-7.,101.8),w2(-7.8,102.2)],[(wx,wy+1.1),(px_-1.5,PZ-2.6)],[w2(-7.4,93.9),w2(-6.4,95.2)]],np.random.default_rng(6),-15.2,-5.75,90.8,105.0),('road.py',)))
# ---------------------------------------------------------------- 町の人
from core import folk as FK
FP=[('walk',1.66),('row',1.70),('carry',1.6),('carry',1.58),('row',1.6),('skate',1.1),('row',1.0),('walk',1.72),('carry',1.68),('stand',1.55),('carry',1.64),('walk',1.6)]
FC={0:('cloth_blue','brim'),1:('street_purple','fur'),2:('street_mustard','bobble'),3:('street_teal','bobble'),4:('street_dusk','fur'),5:('cloth_blue','bobble'),6:('street_mustard','bobble'),7:('door_green','brim'),8:('cloth_red','brim'),9:('cloth_blue','hood'),10:('wood_mid','fur'),11:('curtain_red','bobble')}
def furrim(m,A):
    """頭巾のふちに回す生成りの毛。顔と頭巾の境に沿う、太さの不ぞろいな輪"""
    g=np.random.default_rng(9);a=np.linspace(0,2*np.pi,30,endpoint=False);b=np.linspace(0,2*np.pi,8,endpoint=False);r=.0205*(1+g.uniform(-.24,.30,(30,8)));c,s=np.cos(a)[:,None],np.sin(a)[:,None];o=1+0*r
    V=np.stack([(.086+r*np.cos(b))*c,-.046-.010*s*o+r*np.sin(b),1.607+(.104+r*np.cos(b))*s],-1);m.grid(np.concatenate([V,V[:1]])[::-1][:,[0,1,2,3,4,5,6,7,0]],'cloth_cream',M=A,r=.5)
def grip(m,c,h):
    """手が体の脇に下がる姿勢の灯籠: 柄を灯籠の横へ回し、握った手の中を通す"""
    v=h-np.array(c[:2]);L=np.linalg.norm(v);v=v/L;m.tube(spline([(c[0]+v[0]*q,c[1]+v[1]*q,c[2]+w) for q,w in((0,.166),(.045,.186),(L*.98,.145),(L*1.02,.07),(L*.98,-.02),(.066,-.080))],16),.0065,'iron',n=6)
def folk_(k,ps,hh):
    """町の人。奇数番は手に灯籠を提げる(遠くからも人の輪郭と分かるよう、鮮やかな外套を混ぜる)"""
    kw=dict(coat=FC[k][0],hat=FC[k][1]) if k in FC else {};q=FK.folk(np.random.default_rng(k+40),pose=ps,h=hh,**kw);q=q if isinstance(q,tuple) else (q,)
    import person as PE;b_,_=PE.hem(q[0],hh/1.65);b_,hr_=PE.hair(b_,hh/1.65);q=(b_,)+tuple(q[1:])   # 歩く脚を外套の中へ、肌に近い髪を濃い茶へ
    fc=MB(7);A=scale(hh/1.65);[(fc.sphere((s*.031,-.101,1.612),(.012,.006,.010),'timber_tar',7,5,M=A),fc.box((s*.032,-.103,1.632),(.026,.006,.006),'wood_dark',M=A)) for s in(-1,1)];fc.sphere((0,-.100,1.553),(.020,.008,.006),'street_blush',7,4,M=A);kw.get('hat')=='hood' and furrim(fc,A);kw.get('hat')!='hood' and fc.sphere((0,.040,1.548),(.066,.056,.050),hr_,9,6,M=A,rr=.5);fc.add(q[0]);q=(fc.build(),)+tuple(q[1:])   # 目・眉・口
    if k not in(1,3,7,9,11): return q
    m=MB(3);m.add(q[0]);x,y,z=.30*hh/1.6,-.16,.50*hh;m.cyl((x,y,z+.24),(x,y,z+.12),.006,'iron',n=5) if FP[k][0]!='stand' else grip(m,(x,y,z),np.array([.23,-.10])*hh/1.65);m.lathe([(.075,.10),(.03,.15),(.01,.17)],8,'iron',M=trans(x,y,z),caps=False);m.lathe([(0,-.09),(.07,-.09),(.07,-.07)],8,'iron',M=trans(x,y,z),caps=False);[m.cyl((x+.062*np.cos(a),y+.062*np.sin(a),z-.08),(x+.062*np.cos(a),y+.062*np.sin(a),z+.11),.006,'iron',n=4) for a in np.arange(4)*np.pi/2+.4];m.lathe([(.030,-.072),(.030,-.052),(.015,-.043),(.015,-.024)],8,'brass',M=trans(x,y,z),caps=False,r=.5);return m.build(),list(q[1] if len(q)>1 and q[1] else [])+[LS((x,y,z+.01),.038,spd='oil',L=330)]   # 火屋の玉は油皿の口金に立つ
for k,(ps,hh) in enumerate(FP): part(f'folk{k}',eval(f"lambda:folk_({k},'{ps}',{hh})"),files=('dress.py','person.py'))
def man(k,u,y,yaw,**q): put(f'folk{k}',u,y,yaw=yaw,**q)
for k,u,y,yaw in((0,2.9,27.5,190),(3,-2.6,31.,-80),(5,-3.3,31.7,-60),(2,4.9,30.2,80),(1,3.6,44.1,215),(7,.9,46.5,172),(6,1.6,47.0,150),(10,-2.9,41.5,12),(8,-4.9,38.,-80),(0,-1.6,56.,8),(2,2.9,60.6,-95),(9,-4.8,55.,-60),(5,-1.45,64.8,220),(6,.2,65.6,60),(11,-2.7,74.,15),(4,-2.0,74.6,-20),(3,2.0,81.,180),(1,-6.6,95.5,120),(4,-7.0,96.4,60),(9,-6.4,99.6,250),(0,-5.8,103.,0),(8,3.1,92.6,95),(2,-1.4,110.,10),(7,.7,120.,178),(10,-3.6,117.,30),(1,3.4,139.,220),(11,-2.6,133.,20),(0,1.2,151.,180),(9,-3.4,153.,-85),(8,2.6,168.,150),(2,-3.4,176.,30),(7,0.,184.,185),(1,2.8,190.,90),(4,3.4,190.5,240),(3,-2.8,194.,10)): man(k,u,y,yaw)
# 主街路の下段(監査3回目 E3-40): 俯瞰でも人と荷の動きが読めるよう、道の中ほどに連れ立つ人・橇・荷車を散らす(すべて既存の部品の複製)
for k,u,y,yaw in((7,-.4,86.,5),(4,.5,86.6,12),(6,1.2,86.2,20),(1,-1.7,99.,185),(11,-1.0,99.5,175),(3,.9,107.,182),(8,2.0,114.,30),(5,1.3,114.6,210),(9,-1.9,125.,0),(10,-.6,129.,190),(1,1.8,130.,185),(0,-1.2,144.,5),(4,-.4,144.5,-8),(11,1.6,159.,182),(7,-1.7,162.,10),(3,.2,171.,186),(9,1.0,171.7,170),(1,-.9,179.,0)): man(k,u,y,yaw)
for n_,u,y,yaw in(('sledload',.9,109.,184),('cart',-2.0,121.6,3),('sledload',-1.3,137.,8),('cart',2.2,152.4,182),('sled',.4,173.2,200),('sledload',1.9,133.2,186)): put(n_,u,y,yaw=yaw)
for k,j,t_,yaw in((10,0,.75,-80),(11,2,.6,90),(8,6,.55,95),(7,8,.7,-90),(3,10,.5,90),(0,4,.7,-85)): c=LN.PATHS[j][1][int(t_*89)];o.place(f'folk{k}',trans(c[0],c[1]-.3,c[2]+.02)@rotz(yaw),seed=j+50)
# 祭りの樹を囲む子供の輪
for k in range(7): a=k*2*np.pi/7+.3;x,y=px_+2.75*np.cos(a),PZ+2.75*np.sin(a);o.place(f'folk{5+k%2}',trans(x,y,float(T.height(x,y))-.01)@rotz(np.degrees(a)-90),seed=k)
# 点灯夫: 梯子をかけて街灯(東 y45)へ
ld=MB(61);lx,ly=lamps[3];lz=ZS(ly);a=np.array([lx-.55,ly+1.0,lz-.0]);b=np.array([lx-.04,ly+.10,lz+3.0]);d=nrm(b-a);sd_=nrm(np.cross(d,[0,0,1]))*.2
for s_ in(-1,1): ld.cyl(a+sd_*s_,b+sd_*s_*.8,.034,'wood_light',n=6)
for t in np.linspace(.06,.95,11): ld.cyl(a+(b-a)*t+sd_,a+(b-a)*t-sd_,.023,'wood_light',n=5)
o.mesh('ladder',ld);pz_=a+(b-a)*.42;o.place('folk8',trans(*(pz_+[-.02,.17,.02]))@rotz(np.degrees(np.arctan2(d[1],d[0]))+90),seed=3)
# ---------------------------------------------------------------- 横道の門と石段
def arch(w=2.3,h=3.1):
    m=MB(1);s='ashlar';a=np.linspace(np.pi,0,15);R=w/2;zc=h-R+.0
    for e in(-1,1): m.box((e*(R+.24),0,zc/2-.5),(.48,.55,zc+1.),s,bevel=.02);m.box((e*(R+.24),0,zc-.06),(.58,.65,.14),'granite',bevel=.02)
    for i in range(14):
        a0,a1=a[i],a[i+1];q=np.array([(R*np.cos(a0),R*np.sin(a0)),(R*np.cos(a1),R*np.sin(a1)),((R+.46)*np.cos(a1),(R+.46)*np.sin(a1)),((R+.46)*np.cos(a0),(R+.46)*np.sin(a0))]);m.extrude(q,.55,'granite',M=trans(0,.275,zc)@rotx(90))
    m.box((0,0,h+.62),(w+1.05,.50,.30),s,bevel=.02);m.box((0,0,h+.80),(w+1.25,.66,.10),'granite',bevel=.02)
    for e in(-1,1): m.extrude([(e*(R+.46)*.0+e*.2,h-.02),(e*(R+.48),h-.02),(e*(R+.48),h+.5),(e*.2,h+.5)][::e],.46,s,M=trans(0,.23,0)@rotx(90))
    m.cyl((0,0,h),(0,0,h-.35),.008,'iron',n=5);l=MB(2);l.lathe([(.06,-.13),(.10,.06)],6,'x',M=trans(0,0,h-.45),caps=False,smooth=False);m.lathe([(.12,.06),(.05,.14),(.01,.18)],6,'iron',M=trans(0,0,h-.45),smooth=False,caps=False);m.lathe([(.02,-.16),(.065,-.13)],6,'iron',M=trans(0,0,h-.45))
    return P.snowed(m,.16,.05,3),[LM(l,spd='oil',L=110)]
part('arch',arch)
for sd,y in((1,24.65),(1,61.6),(1,105.),(1,151.3),(-1,62.2),(-1,105.2),(1,92.8),(1,122.5),(1,175.6),(-1,122.5)): o.place('arch',trans(ux(sd*6.2,y),y,ZS(y)+.10)@rotz(yawof(y,sd)),seed=int(y))
# 横道の仕立て: 裏の端の門柱と灯、脇の荷、土手道の石垣と手すり
def lgate():
    m=MB(1);L=[];g=MB(2)
    for e in(-1,1):
        m.box((e*1.62,0,.45),(.40,.40,2.1),'ashlar',bevel=.02);m.box((e*1.62,0,1.55),(.54,.54,.12),'granite',bevel=.02)
        if e>0:
            for a in range(4): b=np.pi/2*a+np.pi/4;m.cyl((e*1.62+.13*np.cos(b),.13*np.sin(b),1.60),(e*1.62+.10*np.cos(b),.10*np.sin(b),2.00),.012,'iron',n=5)
            m.lathe([(.20,2.0),(.05,2.16),(.02,2.24),(0,2.25)],8,'iron',M=trans(e*1.62,0,0),smooth=False);g.sphere((e*1.62,0,1.80),(.055,.055,.09),'x',10,7)
        else: m.lathe([(.10,1.60),(.17,1.72),(.18,1.80),(.12,1.94),(0,1.98)],14,'granite',M=trans(e*1.62,0,0))
    return P.snowed(m,.13,.045,3),[LM(g,spd='oil',L=300)]
part('lgate',lgate);lw=MB(77);lw.box((ux(-5.10,31.27),31.27,ZS(31.27)+.02),(.62,2.74,.30),'granite',M=None,bevel=.02);rl=np.random.default_rng(31)
for j,(d,Pc) in enumerate(LN.PATHS):
    sd=1 if d[0]=='E' else -1;p,q=Pc[-4],Pc[-1];a=np.degrees(np.arctan2(q[1]-p[1],q[0]-p[0]))-90;c=Pc[-6];o.place('lgate',trans(c[0],c[1],c[2]-.03)@rotz(a),seed=j)
    for k_,(t_,e,n_) in enumerate(((.30,-1,'barrel'),(.38,-1,'crate'),(.52,1,'wood2'),(.70,-1,'sack'),(.62,-1,'sled'))):
        if (j+k_)%5 in(0,3) or (d[0]=='W' and d[1] in(31.2,92.9,152.4)): continue
        i=int(t_*(len(Pc)-1));c=Pc[i];o.place(n_,trans(c[0],c[1]+e*1.18,c[2]+.08)@rotz(rl.uniform(-12,12)+(0 if n_=='wood2' else 90)),seed=j*7+k_)
    if d[0]=='W' and d[1]==31.2:   # 庭を渡る土手道
        for e in(-1,1):
            for i in range(0,len(Pc)-3,3):
                a_,b_=Pc[i],Pc[min(i+3,len(Pc)-1)];mc=(a_+b_)/2;l=np.hypot(*(b_-a_)[:2]);lw.box((mc[0],mc[1]+e*1.62,mc[2]-1.55),(l+.02,.36,4.2),'rubble',bevel=.02);lw.box((mc[0],mc[1]+e*1.62,mc[2]+.60),(l+.02,.46,.12),'granite',bevel=.015)
    if d[0]=='W' and d[1]==152.4:
        for e in(-1,1): lw.box((Pc[0][0]-.1,Pc[0][1]+e*1.75,Pc[0][2]+.55),(.60,.60,2.6),'ashlar',bevel=.03);lw.box((Pc[0][0]-.1,Pc[0][1]+e*1.75,Pc[0][2]+1.9),(.74,.74,.14),'granite',bevel=.03);lw.sphere((Pc[0][0]-.1,Pc[0][1]+e*1.75,Pc[0][2]+2.16),.23,'granite',14,10)
lw.add(S.cap(lw.build(),depth=.13,res=.07,edge=.12,seed=2,min_nz=.7));o.mesh('lanewall',lw)
# 西の石段(テラスへ下りる)
sw=MB(71)
for i in range(15): u=-5.3-.31*i;y=45.2;sw.box((ux(u,y),y,ZS(y)-.17*(i+1)-.6),(.34,2.0,1.2),'ashlar',bevel=.015)
sw.add(S.cap(sw.build(),depth=.07,res=.06,edge=.06));o.mesh('wsteps',sw)
# ---------------------------------------------------------------- 欄干の下の庭のテラス(俯瞰と望遠で効く。頂部は手すりより低く)
r=np.random.default_rng(91);gh=lambda x,y:float(T.height(x,y))
part('bush0',lambda:TR.conifer(np.random.default_rng(1),1.3,1,snow=.09,slim=.52));part('bush1',lambda:TR.conifer(np.random.default_rng(2),2.4,1,snow=.10,slim=.36));part('bare0',lambda:P.bare2(3,3.4));part('bare1',lambda:P.bare2(4,4.6));part('fir4',lambda:TR.conifer(np.random.default_rng(6),4.4,1,snow=.12,slim=.27))
gz=lambda u,y:min(gh(ux(u,y),y),ZS(y)-1.95)
for y in np.arange(-7,43,1.9): put('bush0' if r.random()<.6 else 'bush1' if r.random()<.6 else 'fir4',-10.2+r.normal(0,.35),y+r.normal(0,.3),yaw=r.uniform(0,360),z=gz(-10.2,y)-.1)
for y in np.arange(-5,42,5.6): put('bench',-6.1,y,yaw=90,z=gz(-6.1,y)-.02);put('icef',-7.4,y+1.3,z=gz(-7.4,y+1.3)-.02);put('bare0',-8.6,y+2.7,yaw=r.uniform(0,360),z=gz(-8.6,y+2.7)-.1,s=.72);put('bush0',-7.7,y+.2,yaw=r.uniform(0,360),z=gz(-7.7,y+.2)-.08,s=.8);put('snowman' if r.random()<.3 else 'bush0',-9.4,y+1.2,yaw=r.uniform(0,360),z=gz(-9.4,y+1.2)-.06,s=.7)
hd=MB(81)
for u in(-11.6,):   # 生垣は1列にし、7mごとに切れ目を入れる(2列だと俯瞰で黒い溝に見えた)
    for y in np.arange(-8,43,1.0): (LN.near(ux(u,y),y,2.3) or int(y+8)%7>4) or hd.box((0,0,-.02+.10*np.sin(y*1.3+u)),(.60,1.02,1.1),'fir',M=trans(ux(u,y),y,gh(ux(u,y),y))@rotz(r.normal(0,2)),bevel=.12)
for y in np.arange(-7,43,2.3): put(('bush0','bush1','fir4','bush0','bare0')[int(r.integers(5))],-13.2+r.normal(0,.55),y+r.normal(0,.5),yaw=r.uniform(0,360),z=gh(ux(-13.2,y),y)-.1,s=r.uniform(.7,1.05))
hd.add(S.cap(hd.build(),depth=.36,res=.11,edge=.26,seed=4,min_nz=.7,noise=.6));o.mesh('hedge',hd)
# ---------------------------------------------------------------- 東の裏庭 u 14.6..18
def shed(k):
    c=G.Ctx(np.random.default_rng(k));st=dict(wall=('vplank_red','vplank_grey','vplank_tar')[k%3],roof='shingle',trim='trim_dark',r=.4,ice_len=.3);m=c.m;w,d,h=2.6,2.1,2.0;m.box((0,d/2,-1.),(w+.1,d+.1,2.2),'rubble')
    for a,b,q in(((-w/2,0),(w/2,0),'f'),((w/2,0),(w/2,d),''),((w/2,d),(-w/2,d),''),((-w/2,d),(-w/2,0),'')): m.poly([(a[0],a[1],0),(b[0],b[1],0),(b[0],b[1],h),(a[0],a[1],h)],st['wall'])
    m.box((-.5,-.03,.85),(.85,.05,1.65),'wood_dark');m.box((.65,-.03,1.2),(.5,.05,.5),'trim_dark');c.L.append(LQ((.42,-.06,.97),(.88,-.06,.97),(.88,-.06,1.43),(.42,-.06,1.43),spd='window_dim',L=7,p=.35));G.roof_gable(c,w,d,h,38,st,axis='x',over=.25,rake=.2,chim=0);h_=G.finish(c,{},.24,.09);return h_['mesh'],h_['lights'],h_['special']
for k in range(3): part(f'shed{k}',eval(f'lambda:shed({k})'),files=('dress.py',))
def fence():
    m=MB(1)
    for i in range(13): m.box((-1.2+.2*i,0,.55),(.10,.022,1.1+.05*np.sin(i*7)),'vplank_grey',bevel=.004)
    for z in(.35,.85): m.box((0,.03,z),(2.5,.035,.07),'wood_dark')
    for s in(-1,1): m.box((s*1.2,.03,.4),(.09,.09,1.7),'wood_dark')
    return P.snowed(m,.08,.03,1,edge=.05)
part('fence',fence)
def laundry():
    m=MB(1);r=np.random.default_rng(1)
    for x in(-2.2,2.2): m.cyl((x,0,-.4),(x,0,2.2),.05,'wood_dark',n=7);m.box((x,0,2.1),(.06,.7,.06),'wood_dark')
    for y in(-.28,.28):
        W=catenary((-2.2,y,2.1),(2.2,y,2.1),.12,20);m.tube(W,.006,'rope',n=4);x=-1.95
        while x<1.7:
            w=r.uniform(.35,.75);h=r.uniform(.5,1.05);k=9;t=np.linspace(0,1,k);z0=np.interp(x+t*w,W[:,0],W[:,2]);v=np.linspace(0,1,6);V=np.stack([np.stack([x+t*w,y+.05*np.sin(t*9+q*2+x)*q,z0-h*q],-1) for q in v],1);c=['cloth_cream','sailcloth','cloth_blue','cloth_red','street_teal','stucco_pink'][r.integers(6)];m.grid(V,c);m.grid(V[::-1]+[0,.004,0],c);x+=w+.09
    return m.build()
part('laundry',laundry)
for y in(8.,33.,71.,96.,131.): put('laundry',15.9,y,yaw=yawof(y,1),z=float(T.height(ux(15.9,y),y))-.05)
for y in np.arange(-25,177,2.52):
    yaw=yawof(y,1)
    for e in(1,):
        if not any(d[0]=='E' and abs(d[2]-y)<2.0 for d in LN.DEF): put('fence',17.4+r.normal(0,.05),y,yaw=yaw,z=gh(ux(17.4,y),y)-.05,M2=None)
    if r.random()<.30: put(f'shed{r.integers(3)}',15.6,y,yaw=yaw+180*(r.random()<.5),z=gh(ux(15.6,y),y)-.12)
    elif r.random()<.45: put(('bare0','bare1','fir4','bush1')[r.integers(4)],15.9+r.uniform(-.6,.8),y,yaw=r.uniform(0,360),z=gh(ux(15.9,y),y)-.1)
    elif r.random()<.5: put('wood2',15.2,y,yaw=90+yaw,z=gh(ux(15.2,y),y)-.04)
# 教会広場側(西 y131-176): 道際の低い石塀・並木・屋台
wl=MB(82)
for y in np.arange(131,176,1.5):
    if 150<y<155: continue
    wl.box((0,0,.40),(.42,1.52,1.3),'rubble',M=trans(ux(-6.0,y+.75),y+.75,ZS(y+.75))@rotz(-np.degrees(np.arctan(SX(y+1)-SX(y)))),bevel=.03)
wl.add(S.cap(wl.build(),depth=.20,res=.07,edge=.14,seed=2));o.mesh('cwall',wl)
for y in np.arange(133,175,5.2):
    if not 149<y<156: put('bare1',-7.6,y,yaw=r.uniform(0,360),z=gh(ux(-7.6,y),y)-.1,s=r.uniform(.9,1.25));put('icef',-6.0,y+2.4,z=ZS(y+2.4)+1.22)
def stall(k):
    c=G.Ctx(np.random.default_rng(k));m=c.m;w=2.3
    for x in(-w/2,w/2):
        for y,h in((0,2.15),(1.3,2.45)): m.box((x,y,h/2-.2),(.08,.08,h+.4),'wood_dark')
    m.box((0,.10,.88),(w+.1,.62,.05),'wood_mid');m.box((0,-.16,.45),(w,.03,.85),('plank_red','plank_green','plank_blue')[k%3]);m.box((0,1.3,1.2),(w,.03,2.3),'vplank_grey');mt=('canvas_red','canvas_green','canvas_red')[k%3];n=10
    for i in range(n):
        x0,x1=-w/2-.2+(w+.4)*i/n,-w/2-.2+(w+.4)*(i+1)/n;q=mt if i%2 else 'sailcloth';m.poly([(x0,-.45,2.02),(x1,-.45,2.02),(x1,1.5,2.52),(x0,1.5,2.52)],q);m.poly([(x0,-.45,2.01),(x0,1.5,2.51),(x1,1.5,2.51),(x1,-.45,2.01)],q);m.poly([(x0,-.45,2.02),(x0,-.45,1.84),((x0+x1)/2,-.45,1.79),(x1,-.45,1.84),(x1,-.45,2.02)],q)
    r=np.random.default_rng(k)
    for i in range(26): m.sphere((r.uniform(-w/2+.15,w/2-.15),r.uniform(-.12,.30),.95+r.uniform(0,.06)),r.uniform(.04,.07),['street_bread','street_apple','street_orange','berry','street_foil'][r.integers(5)],9,6)
    for x in(-.7,.7): g=MB(1);g.lathe([(.03,-.08),(.075,-.02),(.06,.05)],10,'x',M=trans(x,.1,1.82),caps=False);c.L.append(LM(g,spd='oil',L=150));m.cyl((x,.1,1.86),(x,.1,2.15),.005,'iron',n=4)
    c.m=m;b=m.build();f=MB();f.add(b);f.add(S.cap(b,depth=.16,res=.05,edge=.12,min_z=1.9));return f.build(),c.L
for k in range(3): part(f'stall{k}',eval(f'lambda:stall({k})'),files=('dress.py',))
for i,(u,y,sd) in enumerate(((-7.6,93.2,-1),(-7.9,103.2,-1),(-7.2,151.2,-1),(-7.3,154.,-1),(-7.6,161.,-1),(-7.5,165.,-1),(-7.6,170.,-1),(5.2,186.6,1),(5.2,197.,1))): put(f'stall{i%3}',u,y,yaw=yawof(y,sd),z=gh(ux(u,y),y)+.02)
# ---------------------------------------------------------------- 坂の足元(岸壁側)
r=np.random.default_rng(12)
for y in np.arange(178,202,1.7):
    for sd in(-1,1):
        for _ in range(2): put(['barrel','crate','barrel2','sack','crate','milk'][r.integers(6)],sd*(4.9+r.uniform(-.3,.4)),y+r.uniform(-.5,.5),yaw=r.uniform(0,360))
for sd in(-1,1):
    m=MB(5);m.box((0,0,.8),(.7,.7,2.6),'ashlar',bevel=.03);m.box((0,0,2.12),(.92,.92,.16),'granite',bevel=.03);o.proto(f'gatepost{sd}',P.snowed(m,.18,.05,1));o.place(f'gatepost{sd}',trans(ux(sd*4.9,202.),202.,2.2));o.place('icef',trans(ux(sd*4.9,202.),202.,2.2+2.34)@scale(1.6))
# ---------------------------------------------------------------- S5 目玉: 倉庫の荷揚げ(破風の張り出し梁・滑車・吊り荷・綱を引く人)
def hoist():
    """倉庫の正面を y=0(外は -y)とする局所座標。梁の高さ 8.75"""
    m=MB(1);z=8.75;m.box((0,-.55,z),(.22,2.7,.26),'street_timber',bevel=.02);m.cyl((0,-1.55,z-.12),(0,.02,z-1.05),.06,'street_timber',n=8);m.box((0,-.02,z-1.05),(.30,.06,.5),'iron')
    for s in(-1,1): m.box((s*.13,-1.72,z-.32),(.03,.16,.42),'iron')
    m.cyl((-.11,-1.72,z-.40),(.11,-1.72,z-.40),.17,'wood_dark',n=16);h=4.6;m.cyl((0,-1.72-.17,z-.40),(0,-1.80,h+1.15),.018,'rope',n=6);m.tube(np.array([(0,-1.55,z-.40),(.05,-1.7,5.),(.25,-2.35,1.30),(.30,-2.45,.75),(.1,-2.6,.10),(-.35,-2.5,.06),(-.1,-2.9,.06)]),.016,'rope',n=5)
    m.box((0,-1.80,h),(1.05,.85,.07),'wood_mid')   # 吊り板と荷
    for a in(-1,1):
        for b in(-1,1): m.cyl((a*.50,-1.80+b*.40,h+.02),(0,-1.80,h+1.18),.012,'rope',n=5)
    m.add(P.crate(),trans(-.22,-1.80,h+.035)@rotz(8)@scale(.85));m.add(P.sack(),trans(.30,-1.78,h+.03)@scale(.8));return P.snowed(m,.09,.03,2,edge=.06)
part('hoist',hoist,files=('dress.py',));hm=[p for p in placed if p[0]=='f0' and p[1]<0][0][4];o.place('hoist',hm@trans(-.55,0,0),seed=1)
q=xf(np.array([[-.55+.30,-2.75,0]]),hm)[0];o.place('folk2',trans(q[0],q[1],zf(q[0],q[1]))@rotz(80),seed=5);q=xf(np.array([[1.3,-2.6,0]]),hm)[0];o.place('folk4',trans(q[0],q[1],zf(q[0],q[1]))@rotz(100),seed=6)
# ---------------------------------------------------------------- S6 目玉: 坂の上の門 と 雪の室(かまくら)。物語: 子供が雪の塊を運んで室を仕上げる
def gate():
    m=MB(1);R=3.0;zc=2.6;W=.9;s='ashlar'
    for e in(-1,1): m.box((e*(R+.75),0,zc/2-1.2),(1.5,1.5,zc+2.4),s,bevel=.04);m.box((e*(R+.75),0,zc),(1.7,1.7,.20),'granite',bevel=.03);m.box((e*(R+.75),0,zc+1.95),(1.5,1.3,3.7),s,bevel=.04)
    a=np.linspace(np.pi,0,19);N=len(a)-1
    for i in range(N):
        g=.012;a0,a1=a[i]-g,a[i+1]+g;b=R+.62+.10*(i%2);m.extrude([(R*np.cos(a0),R*np.sin(a0)),(R*np.cos(a1),R*np.sin(a1)),(b*np.cos(a1),b*np.sin(a1)),(b*np.cos(a0),b*np.sin(a0))],1.36,'granite',M=trans(0,.68,zc)@rotx(90))
    # アーチの上の壁: 円弧の外側を細い柱に割って埋める
    x=np.linspace(-R,R,25)
    for x0,x1 in zip(x[:-1],x[1:]): xm=(x0+x1)/2;z0=zc+np.sqrt(max((R+.3)**2-xm*xm,0));m.box((xm,0,(z0+zc+R+.8)/2),(x1-x0+.004,1.16,zc+R+.8-z0),s)
    m.box((0,0,zc+R+.88),(2*R+3.3,1.6,.18),'granite',bevel=.03)
    for k in range(9): m.box((-4.0+k,0,zc+R+1.27),(.58,1.3,.62),s,bevel=.03)
    f=P.snowed(m,.20,.06,3,edge=.12);l=MB(2)
    m2=MB(3);m2.add(f)
    for e in(-1,1): p=(e*(R+.75),-.98,2.05);l.lathe([(.07,-.13),(.11,.07)],6,'x',M=trans(*p),caps=False,smooth=False);m2.lathe([(.14,.07),(.05,.16),(.01,.20)],6,'iron',M=trans(*p),smooth=False,caps=False);m2.tube([(p[0],-.74,2.45),(p[0],-.98,2.45),(p[0],-.98,2.24)],.014,'iron',n=5)
    return m2.build(),[LM(l,spd='oil',L=230)]
part('gate',gate,files=('dress.py',));o.place('gate',trans(SX(-25.),-25.,ZS(-25.)+.05)@rotz(180),seed=1)
def kama():
    from core import sdf as D
    n3=lambda q:nt.fbm(q.reshape(-1,3).astype(float),1.6,3,seed=4).reshape(q.shape[:-1])
    def f(p):
        d=np.maximum(D.ellipsoid(p,(0,0,0),(1.45,1.40,1.65)),-D.ellipsoid(p,(0,0,0),(1.02,.98,1.22)));door=D.smin(D.box(p,(0,-1.1,.30),(.33,.9,.42),.10),D.capsule(p,(0,-2.,.70),(0,-.3,.70),.33),.05);return D.smax(d,-door,.06)+.03*n3(p)
    V,F,N=D.mesh(f,(-1.6,-1.6,-.1),(1.6,1.6,1.8),.075);m=MB(1);m.raw(V,F,'snow',N=N);l=MB(2)
    m.cyl((0,.35,-.05),(0,.35,.26),.24,'snow_packed',n=14);m.cyl((0,.35,.26),(0,.35,.34),.035,'street_wax',n=10);l.sphere((0,.35,.41),(.028,.028,.07),'x',10,8);r=np.random.default_rng(3)
    for i in range(9): m.box((0,0,0),(.42,.26,.24),'snow',M=trans(-1.95-.44*(i%3)+.2*(i//6),-.55+.46*((i//3)%2),.12+.245*(i//6))@rotz(r.normal(0,9)),bevel=.03)
    return m.build(),[LM(l,spd='gas',L=420.)]
part('kama',kama,files=('dress.py',));kx,ky=-2.7,-16.6;o.place('kama',trans(kx,ky,zf(kx,ky)-.06)@rotz(150),seed=1)
for k,u,y,yaw in((6,.55,-17.2,95),(5,-.75,-15.5,150),(1,1.6,-20.4,10),(7,.7,-22.3,175)): man(k,u,y,yaw)
put('sled',.9,-18.3,yaw=70);put('shovel',-1.2,-15.95,M2=rotx(-14));put('snowman2',-3.75,-13.2,yaw=60);put('icef',-3.55,-18.9);put('icef',-1.75,-19.0)
r=np.random.default_rng(66)
for y in np.arange(-24.2,-9.5,1.15):   # 西の家の戸口まわり
    if min(abs(y-d) for s_,d in doors if s_<0 and d<-6)>1.35: put(['barrel','crate','sack','milk','barrel2','cratea','pfir2'][r.integers(7)],-5.45+r.uniform(-.08,.08),y,yaw=r.uniform(0,360))
# ---------------------------------------------------------------- 擁壁の妻側の笠石と踊り場(中景から見える隙間を塞ぐ)＋壁前の小物
kp=MB(91)
for y0,y1,sg in((43.82,45.4,1),(-10.2,-8.72,-1)):
    for k in range(9):
        u0=-5.02-.50*k;ua=u0-.25;ya=(y0+y1)/2;zt_=min(ZS(y0),ZS(y0))-.028*k+.17;kp.box((ux(ua,ya),ya,zt_-.45),(.505,y1-y0,.9),'granite',bevel=.02)
kp.add(S.cap(kp.build(),depth=.12,res=.06,edge=.09,seed=9));o.mesh('coping',kp)
gz2=lambda u,y:gz(u,y)-.02
for n,u,y,yaw in(('snowman',-8.0,40.6,150),('snowman2',-9.0,39.3,170),('sled',-6.9,39.4,65),('barrel',-5.75,43.2,0),('barrel2',-6.35,43.35,0),('crate',-7.1,43.3,8),('wood2',-8.3,43.45,0),('icef',-7.7,42.0,0),('icef',-6.2,41.8,0),('folk6',-7.6,39.9,200)): put(n,u,y,yaw=yaw,z=gz2(u,y),lit=1.)

# ---------------------------------------------------------------- 手前右の雪堤の細部: 切り出した塊・刺したままのスコップ・炉の灰・松葉
import bank as BK
SN=[(ux(3.10,4.40),4.40)];part('snowlamp',lambda:BK.snowlamp(LS),files=('bank.py',))
for x_,y_ in SN: o.place('snowlamp',trans(x_,y_,zf(x_,y_)-.012)@rotz(-15),seed=4)   # 雪堤から離し、除雪した石畳の上に単独で立てる
put('shovel',4.02,2.25,yaw=-70,dz=-.25,M2=rotx(-11));put('shovel',4.25,7.05,yaw=35,dz=-.25,M2=rotx(9))
KP_=[]
for n_,I_ in o.d['inst'].items():   # 雪堤の上や脇に置いた物: 塊を寄せず、足元の高さを合わせる
    for q_ in I_:
        M_=np.asarray(q_['M'] if isinstance(q_,dict) else q_[0],float);y_=M_[1,3];u_=M_[0,3]-SX(y_)
        if 3.3<u_<4.95 and -2<y_<18.5 and n_!='shovel': KP_.append((round(float(u_),3),round(float(y_),3),dict(icef=.15,snowlamp=.30,lampb=.20,lamp=.20,sledload=.42,easel=.28,glamp=.12).get(n_,.25),round(float(M_[2,3]-ZS(y_)),3) if n_ in('icef','snowlamp','glamp') else None))
o.mesh('bank',cached('bank'+repr((doors,KP_)),lambda:BK.build(doors,KP_).build(),('bank.py','road.py')))
for k in range(5): part(f'crumb{k}',eval(f'lambda:BK.crumbs({k+1})'),files=('bank.py',))
r=np.random.default_rng(322)
for y in np.arange(-.6,16.8,.34):
    u=3.62-abs(r.normal(0,.13))
    if min(abs(y-d) for s_,d in doors if s_>0)>.62: put(f'crumb{r.integers(5)}',u,y+r.uniform(-.1,.1),yaw=r.uniform(0,360),dz=-.006,s=r.uniform(.7,1.15))
o.mesh('litter',cached('litter4'+KEY,lambda:KL.litter(zf,np.random.default_rng(77)),('keylamp.py','road.py')))
for y in np.arange(27.,176.,7.2): put('icef',14.35,y,z=max(gh(ux(14.35,y),y),ZS(y)-3.)+.02,s=1.15)   # 裏庭の柵沿いの雪灯籠

"""F5 外海: 水平線の島と岩礁、帆船と汽船、流氷、灯浮標。望遠の寄りに耐えるよう島は本物の高さ場+家+灯。"""
from common import *
import harbor as HB, time
def isle(seed,R=(120,46),h=48,n=150):
    x=np.linspace(-1.25,1.25,n);X,Y=np.meshgrid(x*R[0],x*R[1]);P=np.stack([X,Y],-1);w=np.stack([nt.fbm(P,1/45.,4,seed=seed),nt.fbm(P,1/45.,4,seed=seed+1)],-1)*R[1]*.45;q=(P+w)/np.array(R);d=np.sqrt((q*q).sum(-1));Z=h*np.clip(1-d**1.5,-.3,1)*(.62+.55*nt.fbm(P,1/60.,5,seed=seed+2))+h*.24*nt.fbm(P,1/22.,5,seed=seed+3,kind='ridged')*np.clip(1.1-d,0,1);k=(Z+.24*X-.16*Y)/8.5+1.3*nt.fbm(P,1/40.,3,seed=seed+4);k=k+.28*np.sin(k*2.1+seed);f=k-np.floor(k);st=np.clip(.30+1.5*nt.fbm(P,1/28.,3,seed=seed+6),0,1);Z=np.where(Z>0,Z+(np.floor(k)+np.clip((f-.45)/.55,0,1)**1.6-k)*5.2*st*np.clip(Z/7,0,1)+h*.05*nt.fbm(P,1/8.,4,seed=seed+7,kind='ridged'),Z-1.5)   # 傾いた岩棚(厚みと強さを場で変え、等高の縞にしない)
    m=MB(seed);V=np.stack([X,Y,Z],-1);I=np.arange(n*n).reshape(n,n);qd=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1);k=np.maximum.reduce([Z[:-1,:-1],Z[1:,1:],Z[1:,:-1],Z[:-1,1:]])>-1.4;qd=qd[k];F=np.concatenate([qd[:,[0,1,2]],qd[:,[0,2,3]]]);u,inv=np.unique(F,return_inverse=True);m.raw(V.reshape(-1,3)[u],inv.reshape(-1,3),'farshore_isle',r=.5);b=m.build();c=S.cap(b,depth=1.4,res=R[1]/38,seed=seed,min_nz=.80,tan_rep=.8,edge=2.5,noise=.6,min_z=3.);f=MB();f.add(b);f.add(c)
    gh=lambda x_,y_:float(Z[np.clip(int((y_/R[1]/1.25+1)/2*n),0,n-1),np.clip(int((x_/R[0]/1.25+1)/2*n),0,n-1)]);return f,gh
def buoy(spd):
    m=MB(1);m.lathe([(.0,-1.2),(1.1,-.6),(1.25,.3),(1.1,.6),(.35,.75)],14,'hull_red' if spd=='lantern_red' else 'hull_green');[m.cyl((.8*np.cos(a),.8*np.sin(a),.6),(.22*np.cos(a),.22*np.sin(a),3.4),.05,'iron',n=5) for a in np.arange(4)*np.pi/2+.4];m.lathe([(.34,3.3),(.34,3.42)],10,'iron');m.lathe([(.28,3.95),(.05,4.25)],10,'iron');g=MB();g.lathe([(.2,3.45),(.22,3.9)],10,'x');return snowed(m,.10,.07),[LM(g,spd=spd,L=420,group=1)]
def build(o):
    rng=np.random.default_rng(88);t0=time.time();sh=HB.ships()
    for n in('schooner','bark','steamer','cutter','tug'): m,L,d=sh[n];o.proto(n,snowed(m,d,.22,seed=3,exclude=('rope','iron','gold_paint')),L)
    # 帆を揚げた船: 夕凪の沖へ出る横帆船
    m,L,d=sh['bark'];b=MB(3);b.add(m)
    for y,zz in((11.5,2.2),(0,2.2)):
        for i in range(3): h=26 if y>5 else 29;z0=zz+h*(.40+.13*i);z1=zz+h*(.40+.13*(i+1));w0=h*(.30-.055*i)*.92;w1=h*(.30-.055*(i+1))*.92;U,W=np.meshgrid(np.linspace(-1,1,9),np.linspace(0,1,7),indexing='ij');V=np.stack([U*(w0+(w1-w0)*W),y+.5+1.5*np.sin(np.pi*W)*(1-.3*U**2),z0+(z1-z0)*W],-1);b.grid(V,'sailcloth');b.grid(V[::-1]-[0,.03,0],'sailcloth')
    V=np.array([[(0,20.5,4.5),(0,16,10),(0,12.2,19)],[(.6,16.5,4.3),(.5,14.5,9),(0,12.2,19)],[(0,12.6,4.3),(0,12.4,9),(0,12.1,19)]]);b.grid(V,'sailcloth');b.grid(V[::-1]+[.02,0,0],'sailcloth');o.proto('sailing',snowed(b,.2,.25,seed=3,exclude=('rope','iron','gold_paint','sailcloth')),L)
    IS=[]
    for i,(R,h,sd) in enumerate((((130,50),52,1),((85,36),34,5),((60,40),22,9),((34,18),12,13),((20,12),7,17))): f,gh=isle(sd,R,h,(150,124,104,80,70)[i]);o.proto(f'isle{i}',f);IS.append(gh)
    hs=[]
    for i,kw in enumerate((dict(wall='plank_red',floors=2,w=8),dict(wall='plank_white',floors=1,w=7,axis='x'),dict(wall='plank_ochre',floors=2,w=6.5,axis='y'),dict(wall='vplank_red',floors=1,w=9,d=11,axis='y'))): h=G.house(np.random.default_rng(820+i),snow_res=.2,ice_step=1.,lit=.95,**kw);o.proto(f'ih{i}',h['mesh'],lights_filter(h['lights'],.6))
    from props import lamp_post
    lm,ll=lamp_post(3.6,L=480,r=.14);o.proto('lamp',lm,ll);fir=[TR.conifer(np.random.default_rng(870+i),(7,11)[i],2,snow=.15) for i in range(2)];[o.proto(f'fir{i}',f) for i,f in enumerate(fir)]
    # 小さな灯標塔
    m=MB(5);L=[];m.lathe([(2.6,-3),(2.4,.8),(1.9,1.2),(1.35,10.5),(1.9,11.),(1.9,11.4),(1.,11.45)],28,'farshore_lh_white');m.lathe([(1.72,4.4),(1.53,7.4)],28,'farshore_lh_red',M=scale(1.03,1.03,1),caps=False);m.lathe([(1.15,13.1),(1.2,13.3),(.6,14.2),(.05,14.7),(.04,15.9),(0,16)],20,'copper_green');[m.cyl((1.05*np.cos(a),1.05*np.sin(a),11.4),(1.05*np.cos(a),1.05*np.sin(a),13.2),.04,'iron',n=4) for a in np.arange(10)*np.pi/5];[m.cyl((1.85*np.cos(a),1.85*np.sin(a),11.4),(1.85*np.cos(a),1.85*np.sin(a),12.3),.03,'iron',n=4) for a in np.arange(16)*np.pi/8];m.tube([(1.85*np.cos(a),1.85*np.sin(a),12.3) for a in np.arange(20)*np.pi/10],.035,'iron',n=5,closed=True);g=MB();g.lathe([(.3,11.7),(.42,12.3),(.3,12.95)],12,'x');L.append(LM(g,spd='lighthouse',L=900,group=1));[L.append(LQ(*[(-.28+0,-r-.02,z-.45),(.28,-r-.02,z-.45),(.28,-r-.02,z+.45),(-.28,-r-.02,z+.45)],spd='window',L=20,group=2+i)) for i,(z,r) in enumerate(((3.,1.76),(6.,1.59),(9.,1.45)))];o.proto('minor_light',snowed(m,.18,.12),L)
    # 島の配置 (種, x, y, 拡大, 向き, 家数, 灯標)。カメラから方位 -45°〜-12° の水平線に重ねる
    PL=[(0,-820,1620,1.,10,7,False),(1,-560,1290,.9,-20,5,True),(2,-1180,1750,1.1,30,6,False),(0,-1560,2700,1.7,-8,9,True),(1,-980,2560,1.5,15,5,False),(2,-560,880,.55,0,2,False),(3,-690,1010,.9,40,0,True),(4,-450,760,.8,10,0,False),(4,-505,700,.55,70,0,False),(3,-900,1240,1.2,-30,1,False),(4,-770,1330,1.2,0,0,False),(1,-2150,3350,2.3,5,6,False),(2,-1350,3600,2.4,-10,6,True),(4,-1050,1420,1.3,15,0,False),(3,-1700,2100,1.6,20,2,True),(4,-610,640,.7,20,0,False),(3,-760,780,.8,-15,0,False)]
    for (k,x,y,s,yaw,nh,lt) in PL:
        M=trans(x,y,0)@rotz(yaw)@scale(s);o.place(f'isle{k}',M);gh=IS[k];R=((130,50),(85,36),(60,40),(34,18),(20,12))[k];j=0;tries=0
        while j<nh and tries<300:
            tries+=1;u,v=rng.uniform(-.75,.75)*R[0],-rng.uniform(.10,.85)*R[1];z=gh(u,v)
            if not 3<z<R[1]*.45: continue
            P=xf(np.array([u,v,z]),M);o.place(f'ih{rng.integers(4)}',trans(*P)@rotz(rng.normal(0,20)),seed=int(rng.integers(1e6)));o.place('lamp',trans(P[0]+5.,P[1]-1.5,P[2]-.8),seed=1) if rng.random()<.5 else None;j+=1
        for i in range(int(R[0]*.55)):
            u,v=rng.uniform(-.8,.8)*R[0],rng.uniform(-.7,.7)*R[1];z=gh(u,v)
            if z>5: P=xf(np.array([u,v,z]),M);o.place(f'fir{rng.integers(2)}',trans(*P)@trans(0,0,-.6)@scale(rng.uniform(.6,1.2)))
        if lt: u=max(((gh(a_,b_),a_,b_) for a_ in np.linspace(-.7,.7,9)*R[0] for b_ in np.linspace(-.6,.2,5)*R[1]));P=xf(np.array([u[1],u[2],u[0]]),M);o.place('minor_light',trans(*P)@scale(1.25),seed=2)
    for n,x,y,yaw,s in(('sailing',-430,1010,62,1.),('steamer',-640,1200,72,1.),('schooner',-395,650,40,1.),('sailing',-1010,2050,-70,1.),('cutter',-330,560,120,1.),('steamer',-1300,2350,-85,1.),('bark',-560,1120,15,1.),('schooner',-820,1130,-50,1.),('tug',-300,690,150,1.),('cutter',-470,870,75,1.),('schooner',-1230,1500,110,1.),('cutter',-640,900,20,1.),('sailing',-1650,3000,100,1.)): o.place(n,trans(x,y,0)@rotz(yaw)@roty(rng.normal(0,2)),seed=int(rng.integers(1e6)))
    for i,(spd,x,y) in enumerate((('lantern_red',-262,560),('lantern_green',-214,590),('lantern_red',-318,640),('lantern_green',-268,665),('lantern_red',-385,740),('lantern_green',-342,770),('lantern_red',-470,960),('lantern_green',-425,930))): (o.proto(f'buoy{i%2}',*buoy(spd)) if i<2 else None);o.place(f'buoy{i%2}',trans(x,y,0)@roty(rng.uniform(-9,9))@rotx(rng.uniform(-9,9)),seed=1)
    # 流氷帯
    for i in range(6): k=int(rng.integers(6,10));a=np.linspace(0,2*np.pi,k,endpoint=False)+rng.uniform(-.25,.25,k);r=rng.uniform(.7,1.15,k);m=MB(i);m.extrude(np.stack([r*np.cos(a)*1.3,r*np.sin(a)],-1),.5,'farshore_ice',M=trans(0,0,-.25));o.proto(f'floe{i}',snowed(m,.14,.10,seed=i,min_nz=.8))
    P=np.concatenate([SC.poisson(rng,-900,-200,520,1500,15.,mask=lambda q:np.clip(nt.fbm(q*[1,.45],1/90.,4,seed=25)*2.4-.30,0,.8)),SC.poisson(rng,-420,-205,520,800,6.5,mask=lambda q:np.clip(nt.fbm(q*[1,.6],1/45.,4,seed=26)*2.2-.35,0,.75))]);n=0
    for x,y in P:
        if float(T.coast_dist(x,y))>-4: continue
        s=rng.uniform(.8,3.0)*(1 if y<800 else 1.6);o.place(f'floe{rng.integers(6)}',trans(x,y,0)@rotz(rng.uniform(0,360))@scale(s,s,rng.uniform(.8,1.3)));n+=1
    print('外海 流氷',n,round(time.time()-t0,1),flush=True)

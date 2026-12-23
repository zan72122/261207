"""教会広場(T3): 段丘の広場・石垣・市の屋台・冬至の樅・氷の遊び場・人々。世界座標で組む。"""
from field import *
from core.mb import *
from core.out import Out as LO
from core import trees as TR, snow as S, native as nt, folk as FK
import church as CH, houses as HS, props as PR
Z0=9.0;CX,CY=-27.,147.3
POLY=np.array([(-17.7,124.),(-14.7,146.6),(-17.4,146.6),(-17.4,180.4),(-36.6,180.4),(-36.6,146.6),(-52.,146.6),(-52.,124.)],float)
STAIR=(-36.,-31.);DOWN=(-46.,-43.);RINK=(-23.3,131.6,5.6,4.2);TREE=(-33.6,136.2)
def rink_d(x,y): return np.hypot((x-RINK[0])/RINK[2],(y-RINK[1])/RINK[3])
def wallrun(m,F,p,q,zt,thick=.55,par=.85,mat='rubble',posts=True):
    """p→q の石垣(下は地面の下まで)＋胸壁"""
    p=np.array(p,float);q=np.array(q,float);L=np.linalg.norm(q-p);n=max(1,int(round(L/2.4)));a=np.degrees(np.arctan2(q[1]-p[1],q[0]-p[0]))
    for i in range(n):
        c=p+(q-p)*(i+.5)/n;zb=min(float(F.H(*c)),zt-1)-1.6;M=trans(c[0],c[1],0)@rotz(a);l=L/n;m.box((0,0,(zb+zt)/2),(l,thick,zt-zb),mat,M=M,r=.5)
        if par: m.box((0,0,zt+par/2-.08),(l-.36,.26,par-.16),'stone',M=M,r=.4);m.box((0,0,zt+par-.03),(l,.42,.12),'ashlar',M=M,r=.6)
        if posts:
            m.box((-l/2,0,zt+par/2+.05),(.40,.46,par+.22),'ashlar',M=M);m.box((-l/2,0,zt+par+.20),(.52,.56,.09),'ashlar',M=M)
def flight(m,x0,x1,y0,z0,dy,z1,rail=True,M=None):
    """石段: y0(高さz0) から y 方向へ dy、高さ z1 まで下る/上る"""
    M=I4() if M is None else M;n=max(2,int(round(abs(z1-z0)/.18)));w=x1-x0
    for i in range(n): t=(i+.5)/n;z=z0+(z1-z0)*(i+(0 if z1<z0 else 1))/n;m.box(((x0+x1)/2,y0+dy*t,z-.6),(w,abs(dy)/n+.02,1.2),'ashlar',M=M);m.box(((x0+x1)/2,y0+dy*t,z+.02),(w-.3,abs(dy)/n-.06,.05),'snow_packed',M=M)
    for s in(x0,x1): m.sweep(xf(np.array([(s,y0,z0+.25),(s,y0+dy,z1+.25)]),M),[(-.16,-.9),(.16,-.9),(.16,.12),(-.16,.12)],'ashlar',smooth=False)
def surface(rng):
    """踏み固められた広場の雪面: 足跡の列と橇の筋を実際に押し込む(0.12m格子)"""
    r=.12;x0,x1,y0,y1=-52.,-14.6,124.,147.2;x=np.arange(x0,x1,r);y=np.arange(y0,y1,r);X,Y=np.meshgrid(x,y);P=np.stack([X,Y],-1);Z=.05*nt.fbm(P,.35,3,seed=5)+.018*nt.fbm(P,1.6,3,seed=6);tr=np.zeros_like(Z)
    def stamp(cx,cy,ang,lx,ly,d):
        i0,i1=np.searchsorted(x,[cx-.5,cx+.5]);j0,j1=np.searchsorted(y,[cy-.5,cy+.5])
        if i1<=i0 or j1<=j0: return
        u=(X[j0:j1,i0:i1]-cx)*np.cos(ang)+(Y[j0:j1,i0:i1]-cy)*np.sin(ang);v=-(X[j0:j1,i0:i1]-cx)*np.sin(ang)+(Y[j0:j1,i0:i1]-cy)*np.cos(ang);q=(u/lx)**2+(v/ly)**2;Z[j0:j1,i0:i1]+=d*(-np.exp(-q*1.2)+.35*np.exp(-(np.sqrt(q)-1.6)**2*4));tr[j0:j1,i0:i1]+=np.exp(-q)
    hub=[(-33.5,128.5),(-27,144),(-44,133),(-29,133),(-20,138.5),(-44.5,141),(-39,132),(-31,142),(-18.5,127)]
    for k in range(150):
        a,b=[np.array(hub[i],float)+rng.normal(0,1.6,2) for i in rng.choice(len(hub),2,replace=False)];m=(a+b)/2+rng.normal(0,2.2,2);t=np.linspace(0,1,40)[:,None];p=(1-t)**2*a+2*t*(1-t)*m+t*t*b;L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))])
        for i,s in enumerate(np.arange(0,L[-1],.68)):
            c=np.array([np.interp(s,L,p[:,j]) for j in(0,1)]);e=np.array([np.interp(s+.1,L,p[:,j]) for j in(0,1)])-c;an=np.arctan2(e[1],e[0]);n=np.array([-np.sin(an),np.cos(an)])*(.11 if i%2 else -.11);stamp(c[0]+n[0],c[1]+n[1],an,.17,.09,.05)
    for off in(-.42,.42):   # 橇の筋
        t=np.linspace(0,1,260);px=-15.5-13*t;py=139.+2.6*np.sin(t*3)+off
        for a_,b_ in zip(px,py): stamp(a_,b_,0,.14,.06,.05)
    rd=rink_d(X,Y);tree=np.hypot(X-TREE[0],Y-TREE[1]);Z+=.30*np.exp(-((rd-1.10)/.06)**2)*(1+.4*nt.fbm(P,.9,2,seed=9))+.30*np.exp(-(tree/2.0)**2);Z=np.where(rd<1.02,-.13,Z)
    dw=(X>DOWN[0]-.2)&(X<DOWN[1]+.2)&(Y>142.2);Z=np.where(dw,-3.,Z);st=(X>STAIR[0]-.2)&(X<STAIR[1]+.2)&(Y<127.2)
    ed=np.minimum(X+52,Y-124);Z+=.35*np.exp(-np.clip(ed-.3,0,9)/.5)*(1-st)
    XE=-17.7+3.*(Y-124)/22.6;keep=(X<XE+.1)&~((Y>146.8)&(X<-36.6));ny,nx=X.shape;I=np.arange(nx*ny).reshape(ny,nx);q=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1)[keep[:-1,:-1]&keep[1:,1:]&keep[:-1,1:]&keep[1:,:-1]]
    F=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);u,inv=np.unique(F,return_inverse=True);V=np.stack([X.ravel(),Y.ravel(),Z.ravel()+Z0],-1);gy,gx=np.gradient(Z,r);N=nrm(np.stack([-gx,-gy,np.ones_like(gx)],-1)).reshape(-1,3)
    m=MB(1);t=tr.ravel()[F].mean(1);fz=nt.fbm(V[F].mean(1)[:,:2],.5,3,seed=12);mt=np.where(t+.45*fz>.55,'town_rut',np.where(t+.5*fz>-.05,'town_road','snow_fine'));m.raw(V[u],inv.reshape(-1,3),list(mt),uv=V[u][:,:2],N=N[u],r=rng.random(len(F)));return m
def star(m_or_none,c,r,L,h=.16):
    q=MB();a=np.linspace(0,2*np.pi,11)[:-1]+np.pi/2;R=np.where(np.arange(10)%2==0,r,r*.42);P=np.stack([c[0]+R*np.cos(a),np.full(10,c[1]),c[2]+R*np.sin(a)],-1)
    for i in range(10): q.poly([P[i],P[(i+1)%10],(c[0],c[1]-h,c[2])],'x');q.poly([P[(i+1)%10],P[i],(c[0],c[1]+h,c[2])],'x')
    L.append(LO.light_mesh(q,spd='gas',L=120.))
def bigtree(rng,h=17.):
    t=TR.conifer(rng,h,0,slim=.25,snow=0.);m=MB(2);m.add(t);m.add(S.cap(t,depth=.17,res=.095,min_nz=.10,tan_rep=2.6,edge=.10,seed=5,noise=.45,exclude=('bark',)));L=[];R=lambda u:h*.25*(1-u)**.8
    # 雪面側へ張り出した枝先に豆電球(螺旋の連なり)+色玉
    n=1100;u=1-np.sqrt(np.linspace(.001,.92,n));a=np.arange(n)*2.39996;col={}
    for i in range(0,n,1):
        rr=R(u[i])*rng.uniform(.86,1.05);z=u[i]*h-rr*.10;p=np.array([rr*np.cos(a[i]),rr*np.sin(a[i]),z])
        if i%4==0: m.sphere(p-[0,0,.12],.075+.03*rng.random(),['berry','gold','door_blue','silver'][i//4%4],8,6)
        else: col.setdefault((['tungsten','window','oil','tungsten','lantern_red','tungsten','lantern_blue'][i%7],int(u[i]*3)),[]).append(p)
    g=np.array([(1,0,0),(0,1,0),(-1,0,0),(0,-1,0),(0,0,1.2),(0,0,-1.2)])*.055;f=np.array([(0,1,4),(1,2,4),(2,3,4),(3,0,4),(1,0,5),(2,1,5),(3,2,5),(0,3,5)])
    for (s,_),ps in col.items(): C=np.array(ps);L.append(LO.light_mesh(dict(V=(C[:,None]+g).reshape(-1,3).astype(np.float32),F=(f[None]+6*np.arange(len(C))[:,None,None]).reshape(-1,3).astype(np.uint32)),spd=s,L=150. if 'lantern' not in s else 100.))
    star(None,(0,0,h+.55),.95,L);m.cyl((0,0,h-.3),(0,0,h+.2),.03,'brass',n=5)
    for k in range(9): m.box((1.6*np.cos(k*.7),1.6*np.sin(k*.7),.22),(.5,.4,.42),['cloth_red','gold_paint','cloth_blue','canvas_green'][k%4],bevel=.03)   # 根元の贈り物
    return dict(mesh=m.build(),lights=L)
def folks():
    P={};r=np.random.default_rng(7)
    for i,ps in enumerate(['stand']*7+['walk']*8+['carry']*4+['skate']*4+['child']*5): P[f'folk_{i}_{ps}']=FK.folk(np.random.default_rng(300+i),ps,1.55+.2*r.random() if ps!='child' else 1.05)
    return P
def cached(n,fn,deps):
    import pickle,hashlib
    from core import out as O
    D=os.path.dirname(os.path.abspath(__file__));src=b''.join(open(f'{D}/{x}.py','rb').read() for x in deps)
    if n=='bigtree': t=src.decode();src=t[t.index('def star('):t.index('def folks(')].encode()
    k=hashlib.md5(src).hexdigest();f=f'{O.BUILD}/town_c_{n}.pkl'
    if os.path.exists(f):
        q=pickle.load(open(f,'rb'))
        if q['k']==k: return q['p']
    p=fn();pickle.dump(dict(k=k,p=p),open(f,'wb'),4);return p
def build(o,F,occ,rng,log,B,PP,FO):
    m=MB(77);H=lambda x,y:float(F.H(x,y))
    zs=H(-34,122.)   # 上の横道の高さ
    # 石垣: 上の道側・西・北・聖堂の壇
    wallrun(m,F,(-52.,124.),(STAIR[0]-.2,124.),zs);wallrun(m,F,(STAIR[1]+.2,124.),(-17.7,124.),zs-.1)
    wallrun(m,F,(-52.,146.6),(-52.,124.),Z0);wallrun(m,F,(DOWN[0]-.2,146.6),(-52.,146.6),Z0);wallrun(m,F,(-36.6,146.6),(DOWN[1]+.2,146.6),Z0)
    wallrun(m,F,(-36.6,180.3),(-36.6,146.6),Z0);wallrun(m,F,(-17.3,180.3),(-36.6,180.3),Z0);wallrun(m,F,(-17.3,146.8),(-17.3,180.3),Z0);wallrun(m,F,(-17.7,124.),(-16.35,134.),Z0,par=.8);wallrun(m,F,(-15.75,138.6),(-14.7,146.6),Z0,par=.8);wallrun(m,F,(-14.7,146.7),(-17.3,146.7),Z0,par=.8)
    flight(m,STAIR[0],STAIR[1],123.9,zs,3.2,Z0);flight(m,DOWN[0],DOWN[1],142.2,Z0,4.4,H(-44.5,148.)+.05)
    m.box((-27,163.5,Z0-.25),(19.,33.8,.5),'ashlar');[m.box((x,144.4,Z0-1.4),(.3,4.6,2.7),'rubble') for x in(DOWN[0]-.1,DOWN[1]+.1)]
    for z in(140.,): pass
    # 壇の北面: 灯りのもれる地下室の窓(港から見える)
    for x in(-33,-30,-24,-21):
        a=np.linspace(0,np.pi,9);q=np.concatenate([[(x+.55,180.62,5.4)],np.stack([x+.55*np.cos(a),np.full(9,180.62),6.3+.55*np.sin(a)],-1),[(x-.55,180.62,5.4)]]);w=MB();w.poly(q,'x');B.add(f'crypt{x}',[LO.light_mesh(w,spd='oil',L=12.)],I4(),3,1.,30.);m.tube(q+[0,.03,0],.09,'ashlar',n=5)
    st=m.build();cap=S.cap(st,depth=.22,res=.13,seed=5,exclude=('snow_packed',),edge=.2);f=MB();f.add(st);f.add(cap);o.mesh('plaza_walls',f)
    o.mesh('plaza_snow',surface(rng))
    t=np.linspace(0,2*np.pi,49);ic=MB(3);ic.poly(np.stack([RINK[0]+RINK[2]*1.06*np.cos(t[:-1]),RINK[1]+RINK[3]*1.06*np.sin(t[:-1]),np.full(48,Z0-.07)],-1),'town_ice')
    for k in range(70):   # 滑った筋
        a=rng.uniform(0,6.28);r0=rng.uniform(.25,.85);w=rng.uniform(.4,1.8);u=np.linspace(0,w,12);rr=r0+rng.uniform(-.12,.12)*np.sin(u*rng.uniform(1,3));p=np.stack([RINK[0]+RINK[2]*rr*np.cos(a+u),RINK[1]+RINK[3]*rr*np.sin(a+u),np.full(12,Z0-.066)],-1);ic.sweep(p,[(-.018,0),(0,.004),(.018,0)],'town_icecut',caps=False,smooth=False)
    o.mesh('rink',ic)
    ch=cached('church',CH.build_church,('church',));o.proto('church',ch['mesh'],[],ch['special']);M=trans(CX,CY,Z0);o.place('church',M);B.add('church',ch['lights'],M,1,1.,11.)
    bt=cached('bigtree',lambda:bigtree(np.random.default_rng(12)),('plaza',));o.proto('bigtree',bt['mesh'],[]);M=trans(TREE[0],TREE[1],Z0-.02);o.place('bigtree',M);B.add('bigtree',bt['lights'],M,1,1.,11.);log('教会・大樅',len(ch['mesh']['F']),len(bt['mesh']['F']))
    def put(n,x,y,yaw,z=Z0,s=1.,seed=0): M=trans(x,y,z)@rotz(yaw)@scale(s);o.place(n,M);B.add(n,PP[n]['lights'],M,seed+int(abs(x*31+y*17)),1.,11.)
    # 市の屋台(12軒): 正面は -Y
    ST=[(-49.6,126.6,180),(-46.0,126.4,184),(-42.4,126.7,177),(-38.7,126.5,181),(-50.4,131.6,90),(-50.2,135.4,94),(-50.5,139.2,88),(-48.9,143.6,2),(-40.2,143.9,-3),(-38.6,139.6,-88),(-41.8,134.2,-30),(-45.6,136.8,20)]
    for i,(x,y,a) in enumerate(ST): put(f'stall_{i%6}',x,y,a,seed=i)
    for x,y,a in((-36.9,128.1,0),(-30.2,128.0,0),(-18.6,126.0,0),(-17.0,136.,90),(-16.0,144.5,0),(-30.6,145.2,0),(-23.4,145.2,0),(-37.,145.,0),(-51.,145.6,0),(-51.2,129.2,0),(-40.8,130.2,40),(-29.6,138.9,0)): put('lamp_b' if (x+y)%2<1 else 'lamp_a',x,y,a)
    # 氷の輪を囲む豆電球の柱と幕
    C=[np.array([RINK[0]+RINK[2]*1.22*np.cos(a),RINK[1]+RINK[3]*1.24*np.sin(a)]) for a in np.arange(8)*np.pi/4+.39];pm=MB(4);L=[]
    for i,c in enumerate(C): pm.cyl((*c,Z0-.4),(*c,Z0+3.2),.045,'wood_dark',n=6);pm.sphere((*c,Z0+3.25),.08,'gold_paint',6,4);d=C[(i+1)%8];P=catenary((*c,Z0+3.1),(*d,Z0+3.1),.45,12);pm.tube(P,.010,'iron',n=3);L.append(LO.light_mesh(HS.beads(P-[0,0,.06],.05,.42),spd=['tungsten','lantern_red','tungsten','lantern_blue'][i%4],L=95.))
    tip=np.array([TREE[0],TREE[1],Z0+13.6])
    for k,(x,y,z) in enumerate(((-51.6,125.,13.4),(-51.6,146.,13.),(-37.,125.,14.2),(-18.4,125.,14.),(-15.,146.,13.2))):
        pm.cyl((x,y,Z0-.5),(x,y,z),.06,'wood_dark',n=6);P=catenary((x,y,z),tip+nrm(np.array([x,y,0])-tip*[1,1,0])*.9,1.6,30);pm.tube(P,.012,'iron',n=3);L.append(LO.light_mesh(HS.beads(P-[0,0,.07],.055,.62),spd=['tungsten','gas'][k%2],L=95.))
    # 聖堂へ続く雪灯籠の小道
    lg=MB(5);cp=[]
    for y in np.arange(128.6,144.6,1.25):
        for s in(-1,1): x=-28.4+1.4*(y-128)/17+s*1.15+rng.normal(0,.05);cp.append((x,y)) if rink_d(x,y)>1.25 and np.hypot(x-TREE[0],y-TREE[1])>4.2 else None
    for x,y in cp+[(-36+.9*i,145.6) for i in range(4)]:
        [lg.sphere((x+.20*np.cos(a+j*.4),y+.20*np.sin(a+j*.4),Z0+.09+.15*j),.085,'snow_fine',7,5) for j in range(3) for a in np.arange(6-j)*2*np.pi/(6-j)];q=MB();q.sphere((x,y,Z0+.16),(.045,.045,.10),'x',6,4);L.append(LO.light_mesh(q,spd='candle',L=520.))
    o.mesh('plaza_misc',pm);o.mesh('plaza_lanterns',lg);B.add('plaza',L,I4(),1,1.,11.)
    # 小物
    for n,x,y,a in(('sleigh_a',-19.6,139.6,-80),('snowman_a',-30.6,142.8,20),('snowman_b',-20.4,143.2,-25),('sled_a',-36.6,132.2,40),('sled_c',-44.,139.6,110),('sled_b',-26.6,138.4,-60),('barrels_a',-47.6,129.2,0),('barrels_b',-37.2,142.6,30),('bench',-28.6,136.7,0),('bench',-18.2,136.5,-60),('bench',-30.8,130.0,80),('wood_b',-51.0,142.,90),('xtree_0',-31.4,146.0,0),('xtree_0',-22.4,146.0,40),('xtree_1',-19.6,125.9,0),('xtree_0',-51.,127.,0)): put(n,x,y,a)
    # 人々
    K=list(FO);g=lambda s:[k for k in K if k.endswith(s)];used=0
    def man(kind,x,y,a,z=Z0): nonlocal used;q=g(kind);o.place(q[int(rng.integers(len(q)))],trans(x,y,z)@rotz(a)@scale(rng.uniform(.95,1.05)));used+=1
    for i in range(9): a=i*2*np.pi/9+rng.normal(0,.2);rr=rng.uniform(.35,.8);x=RINK[0]+RINK[2]*rr*np.cos(a);y=RINK[1]+RINK[3]*rr*np.sin(a);man('skate' if i%3 else 'child',x,y,np.degrees(a)+180,Z0-.07)
    for i,(x,y,a) in enumerate(ST):
        c,s=np.cos(np.radians(a)),np.sin(np.radians(a));f=lambda u,v:(x+u*c-v*s,y+u*s+v*c);man('stand',*f(rng.uniform(-.5,.5),.75),a)
        for u in((-.6,.5) if i%3==0 else (rng.uniform(-.6,.6),)): man(['stand','carry','child'][int(rng.integers(3))],*f(u,-1.0-rng.uniform(0,.4)),a+180+rng.normal(0,18))
    for x,y in((-31.5,131.8),(-37.,130.),(-27.6,141.2),(-28.6,142.6),(-25.6,143.5),(-40.4,137.2),(-42.6,131.),(-34,129.),(-40.,128.4),(-22.,141.),(-46.6,140.6),(-35.6,141.8)): man('walk',x,y,rng.uniform(0,360))
    for x,y,a in((-31.4,141.9,200),(-30.2,141.6,150),(-29.9,132.6,-80),(-30.1,133.6,-100),(-20.9,142.2,20),(-34.8,130.9,10),(-33.4,130.8,-5),(-32.2,131.2,-20)): man(['child','stand'][int(rng.integers(2))],x,y,a)
    # 冬至の灯りの行列(聖堂へ向かう。先頭は冠に灯り)
    L=[]
    for i in range(11):
        y=141.6-1.18*i;x=-28.4+1.4*(y-128)/17+(.36 if i%2 else -.36)*(i>0);man('carry',x,y,180+rng.normal(0,5));q=MB();q.sphere((x,y+.34,Z0+1.22),(.045,.045,.085),'x',6,4)
        if i==0: [q.sphere((x+.10*np.cos(a),y+.10*np.sin(a),Z0+1.86),(.018,.018,.05),'x',5,4) for a in np.arange(6)*np.pi/3]
        L.append(LO.light_mesh(q,spd='candle',L=560.))
    B.add('procession',L,I4(),1,1.,11.);log('広場の人',used);return used

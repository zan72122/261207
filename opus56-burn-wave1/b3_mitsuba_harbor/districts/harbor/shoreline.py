"""岸辺の増幅器: 汀線に沿って岩の護岸・小桟橋・舟小屋・網架・灯りを割り付ける(東岸 y330..690 と西の外れ x<-250)"""
import numpy as np
from core.mb import *
from core import out as O, terrain as T, native as nt, scatter as SC
from core.grammar import pick
from hull import *
from boats import ctx,finish
from quay import pier_part,pier_snow
from west import grad
import layout as Y
def rock(seed,sx=1.4,sy=1.1,sz=.8):
    c=ctx(seed);nu,nv=22,14;a=np.linspace(0,2*np.pi,nu+1);b=np.linspace(-np.pi/2,np.pi/2,nv+1);A,B=np.meshgrid(a,b,indexing='ij');D=np.stack([np.cos(B)*np.cos(A),np.cos(B)*np.sin(A),np.sin(B)],-1);r=np.random.default_rng(seed)
    R=1+sum(.34*np.clip(nt.fbm((D@r.normal(0,1,(3,2)))*.9+seed*3.1,1.,4,seed=seed+k),-1,1) for k in range(3))
    for _ in range(9): n=nrm(r.normal(0,1,3));h=r.uniform(.68,.95);R=np.minimum(R,np.where(D@n>.05,h/np.maximum(D@n,.05),9))   # 割れ面
    P=D*R[...,None]*np.array([sx,sy,sz]);P[-1]=P[0];P[:,0]=P[:,0].mean(0);P[:,-1]=P[:,-1].mean(0);c.dk.grid(P,'rock_dark' if seed%2 else 'rock',wrapu=True);return finish(c,depth=.20,res=.075,seed=seed)
def jetty(seed,L=13.,w=1.9):
    """小桟橋(局所: 岸の原点から +X 沖へ、床 z=1.5)"""
    c=ctx(seed);rng=c.rng;cp=MB(seed);pl=[];sl=[];pier_part(c.m,cp,(0,0),(L,0),w,1.5,pl,rng,slabs=sl);c.m.add(pier_snow(sl,cp,seed,res=.10))
    for p,h in pl: c.m.cyl((p[0],p[1],-3),(p[0],p[1],.45),.13,'harbor_weed',n=7);c.m.cyl((p[0],p[1],.45),(p[0],p[1],h),.125,'wood_wet',n=7);c.m.sphere((p[0],p[1],h+.02),(.15,.15,.10),'snow_fine',7,4);c.m.lathe([(.13,.05),(.23,.10),(.25,.17),(.14,.24)],8,'harbor_rim',M=trans(p[0],p[1],0),caps=False)
    c.m.cyl((L-.4,w*.4,1.5),(L-.4,w*.4,3.5),.05,'wood_dark',n=6);lantern(c,(L-.4,w*.4,3.75),.12,300.,'oil');return c
def workers(o,occ,rng,part,xr,yr,n):
    """既設の物の脇(足場・炉・材木・網・荷から 0.3〜1.6m)に、その物を向いた働き手を立たせる"""
    d=O.load('harbor_'+part);RR={'slipship':9.,'sheers':3.,'forge':4.6,'timber':4.2,'frames':4.,'logs':4.,'crates':2.6,'nets':2.6,'upboat':3.,'sacks':1.8,'barrels':2.2,'sledge':2.,'cart':2.2,'qlamp':.7,'anchor':2.,'rack1':4.2,'rack2':4.2,'rack3':4.2,'row0':2.6,'row1':2.6,'row2':2.6}
    ob=np.array([(M[0,3],M[1,3],RR.get(k,11. if k[:4]=='ware' else 6.5 if k[:2]=='bh' else 3.)) for k,I in d['inst'].items() for M,_,_ in I if k[:3]!='fis']);sl=np.array([(150.,250.),(178.,222.)]);u=nrm(sl[1]-sl[0]);nf=0
    for _ in range(9000):
        q=np.array([rng.uniform(*xr),rng.uniform(*yr)]);cd=float(T.coast_dist(*q))
        if cd<3.5 or cd>24 or nf>=n or Y.in_haul(*q,1.): continue
        r=np.hypot(ob[:,0]-q[0],ob[:,1]-q[1])-ob[:,2];v=q-sl[0];ds=abs(v@np.array([-u[1],u[0]])) if -4<v@u<44 else 99
        if r.min()<.25 or r.min()>1.6 or ds<8.6 or not occ.free(q+np.array([(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)]),.1): continue
        j=int(r.argmin());occ.add(q+np.array([(-1,-1),(1,-1),(1,1),(-1,1)])*.8);o.place(f'folk{int(rng.integers(10))}',trans(q[0],q[1],float(T.height(*q)))@rotz(np.degrees(np.arctan2(ob[j,1]-q[1],ob[j,0]-q[0]))+rng.normal(0,20)-90.),seed=700+nf);nf+=1
    return nf
def haulboat():
    """曳き上げ中の無甲板の大舟: 雪を下ろした後なので、赤い舷と木の内側が俯瞰でも雪から浮く"""
    from boats import stern
    c=ctx(88);d=c.dk;m=c.m;h=Hull(L=14.5,B=4.6,T=.95,D=1.25,sf=1.3,sa=.7,um=.5,pb=2.2,ps=2.1,tw=.45,Rb=.8,Rs=.6,eb=1.2,es=1.4);h.shell(m,[(.72,'harbor_hull_red'),(.86,'harbor_hull_cream'),(1.,'harbor_haulred')],zw=.2,nu=40,nl=4,nt=8,boot='timber_tar');h.rail(m,'harbor_haulred',w=.26,h=.10,n=36);h.deck(m,'harbor_bilge',lambda u:.10+0*np.asarray(u),.05,.94,n=26,inset=.12,inner='harbor_bilge')
    for u in(.18,.32,.46,.60,.74): y=float(h.P(u,.85)[1]);m.box((h.L*(u-.5),0,.86),(.46,2*y-.1,.08),'harbor_thwart')
    for u in np.linspace(.1,.9,15): P=np.array([h.P(u,z,s_) for s_,z in [(-1,1.1),(-1,.6),(-1,.15)]]);m.tube(P*[1,.94,1],.05,'harbor_bilge',n=4);m.tube(P*[1,-.94,1],.05,'harbor_bilge',n=4)
    m.cyl((-4.5,.55,1.02),(4.6,.35,1.02),.13,'harbor_thwart',n=8);boomy=[m.sphere((-2.6+.8*i,.95,1.05),(.55,.26,.22),'harbor_haulred',9,6) for i in range(6)];stern(c,h,'harbor_hull_red','harbor_hull_cream','TOR',nk=5);m.add(d);return c
def haul(o):
    """舟曳き: 丸太ころの上の漁舟を、二列の人が綱で引き上げる。巻き胴を押す人、雪の上に広げた網、曳いた跡(溝)と踏み跡。俯瞰 c_aerial で 30px 以上の一組として読ませる"""
    from core import folk as FK
    p0,g=Y.HAUL;t=np.array([-g[1],g[0]]);yaw=np.degrees(np.arctan2(g[1],g[0]));at=lambda a,b:p0+g*a+t*b;m=MB(77);ax=np.linspace(-8,32,81);bx=np.linspace(-12,12,49);GA,GB=np.meshgrid(ax,bx,indexing='ij');Zg=np.asarray(T.height((p0[0]+g[0]*GA+t[0]*GB).ravel(),(p0[1]+g[1]*GA+t[1]*GB).ravel())).reshape(GA.shape)
    def zg(q): d=np.asarray(q[:2])-p0;i=int(np.clip(round((d@g+8)*2),0,80));j=int(np.clip(round((d@t+12)*2),0,48));return float(Zg[i,j])
    rng=np.random.default_rng(77);n=0
    b=at(8.2,0);zk=2.2;c_=haulboat();o.proto('haulboat',c_.m,c_.L);o.place('haulboat',trans(b[0],b[1],zk+1.24)@rotz(yaw)@rotx(4.),seed=771)   # 竜骨は丸太の上
    for a in np.arange(1.6,16.,1.35): q0,q1=at(a,-1.9-.4*rng.random()),at(a+rng.normal(0,.1),1.9+.4*rng.random());m.tube([(*q0,zk+.13),(*q1,zk+.13)],.15,'wood_light',n=8)
    for s_ in(-1,1):   # 船べりの支え材
        for a in(5.2,8.4,11.4): m.sweep([(*at(a,s_*3.3),zk-.05),(*at(a,s_*1.75),zk+2.1)],[(-.07,-.07),(.07,-.07),(.07,.07),(-.07,.07)],'harbor_newwood')
        # 引き綱: 船首から二手に開き、列の人の手を通って巻き胴へ
        P=[(*at(14.9,0),zk+2.6),(*at(16.6,s_*.75),zk+1.12)]+[(*at(a,s_*(1.0+.16*(a-17))),zk+1.0) for a in np.arange(17.4,25.6,1.)]+[(*at(26.2,s_*2.3),zk+.25)];m.tube(np.array(P),.075,'rope',n=5)
        for i,a in enumerate(np.arange(17.5,25.4,1.18)):   # 綱を引く人: 体重を後ろへ預けて、舟を向く
            q=at(a,s_*(1.0+.16*(a-17))+(.30 if i%2 else -.30));o.place(f'haul{int(rng.integers(4))}',trans(q[0],q[1],zg(q))@rotz(yaw-90+180-90*0+rng.normal(0,5))@rotx(-float(rng.uniform(17,25))),seed=780+i+20*(s_>0));n+=1
    for s_ in(-1,1): q=at(3.0,s_*2.35);o.place('haul1',trans(q[0],q[1],zg(q))@rotz(yaw+90-s_*18)@rotx(16),seed=830+s_);n+=1   # 艫を押す人
    q=at(12.6,-4.2);o.place('folk2',trans(q[0],q[1],zg(q))@rotz(yaw+20),seed=835);n+=1
    # 広げて干す網(雪の上の暗い網目)と浮子: 7 x 12 m
    for j,(sd,a0,mt) in enumerate(((1,4.,'harbor_net'),(1,15.6,'harbor_net'))):
        w,l=5.4,9.6 if j==0 else 7.6
        for i in range(int(w/.36)+1): u=np.linspace(0,l,14);y_=2.9+(i*.36)*(1+.04*np.sin(u*1.3+j))+.10*np.sin(u*2.1+i*.5);P=np.array([(*at(a0+a_,sd*yy),zg(at(a0+a_,sd*yy))+.045+.02*rng.random()) for a_,yy in zip(u,y_)]);m.tube(P,.040,mt,n=3)
        for i in range(int(l/.36)+1): u=np.linspace(0,w,9);P=np.array([(*at(a0+i*.36+.08*np.sin(a_*2.2+i*.4),sd*(2.9+a_)),zg(at(a0+i*.36,sd*(2.9+a_)))+.06+.02*rng.random()) for a_ in u]);m.tube(P,.040,mt,n=3)
        for i in range(int(l/.8)+1): q=at(a0+i*.8,sd*(2.85+rng.normal(0,.05)));m.sphere((*q,zg(q)+.10),.12,'harbor_hull_ochre' if i%2 else 'harbor_flag_w',7,5)
    for i,(a,y_,rt) in enumerate(((7.5,5.2,200),(11.,6.6,40),(18.6,6.2,150))): q=at(a,y_);o.place('folk7' if i%2 else 'folk3',trans(q[0],q[1],zg(q))@rotz(rt)@rotx(22.),seed=840+i);n+=1   # 網の上に屈む人
    for i,(k,a,y_) in enumerate((('crates',5.,-6.6),('barrels',10.6,-7.),('sledge',17.2,-6.2),('nets',22.6,-6.4),('qlamp',13.6,-5.4),('qlamp',14.0,8.6),('qlamp',26.2,0.),('qlamp',2.4,5.6))): q=at(a,y_);o.place(k,trans(q[0],q[1],zg(q)+.02)@rotz(yaw+90*(i%2)+rng.normal(0,8)),seed=850+i,lit=1.)
    q=at(26.2,0);m.cyl((q[0]+t[0]*1.2,q[1]+t[1]*1.2,2.1),(q[0]+t[0]*1.2,q[1]+t[1]*1.2,3.1),.28,'wood_dark',n=10)
    # 踏みしだかれて土の混じった雪: 人と舟の輪郭が俯瞰で浮く暗い地
    aa=np.linspace(3.2,27.5,50);bb=np.linspace(-1,1,17);wl=2.7+.9*np.clip((aa-15)/9,0,1)+.8*nt.fbm(np.stack([aa*.45,aa*0+3],-1),1.,3,seed=5);wr=2.6+.9*np.clip((aa-15)/9,0,1)+.8*nt.fbm(np.stack([aa*.45,aa*0+9],-1),1.,3,seed=6);tp=np.clip(np.minimum((aa-3.2)/2.5,(27.5-aa)/2.5),.05,1)**.5
    G_=np.zeros((50,17,3))
    for i,a in enumerate(aa):
        for j,b_ in enumerate(bb): q=at(a,(b_*wr[i] if b_>0 else b_*wl[i])*tp[i]);G_[i,j]=(*q,2.2+.030-.022*abs(b_)**6)
    m.grid(G_,'harbor_slush')
    q=at(20.6,0.);m.lathe([(.16,0),(.30,.42),(.34,.80)],10,'iron',M=trans(q[0],q[1],2.25),caps=False);g_=MB(1);g_.sphere((q[0],q[1],3.02),(.30,.30,.20),'x',9,6);o.light(O.Out.light_mesh(g_,spd='hearth',L=38.))   # 鉄籠の炭火
    # 曳いた跡: 土の見える二本の溝と、踏み固めた雪の道
    for y_,w_ in((-.55,.34),(.55,.34)): m.sweep([(*at(a,y_+.08*np.sin(a*.8)),zg(at(a,y_))+.03) for a in np.linspace(.8,16.8,18)],[(-w_/2,0),(w_/2,0),(w_/2*.7,.035),(-w_/2*.7,.035)],'wood_wet')
    for _ in range(260): a=rng.uniform(15.5,26);sd=rng.choice([-1,1]);q=at(a,sd*(1.0+.16*(a-17))+rng.normal(0,.62));m.sphere((*q,zg(q)+.012),(.15,.075,.020),'harbor_floe2',7,3)
    o.mesh('haul',m);return n
def trails(o):
    """浜の白い面を埋める踏み跡と橇の溝: 物から物へ人が歩いた道(少し撓む)に、左右交互の足形と2本の溝を置く。場(行き先)→歩み→痕跡"""
    rng=np.random.default_rng(55);Q=[];K=[]
    for part in('west','east'):
        for k,I in O.load('harbor_'+part)['inst'].items():
            if k[:3] in('fis','row') or k[:4]=='slip': continue
            Q+=[(M[0,3],M[1,3]) for M,_,_ in I];K+=[k]*len(I)
    Q=np.array(Q);cd=np.asarray(T.coast_dist(Q[:,0],Q[:,1]));Q=Q[(cd>3)&(cd<30)];W=[]
    from scipy.spatial import cKDTree
    D,I=cKDTree(Q).query(Q,k=7);ed=set()
    for i in range(len(Q)):
        for j,d in zip(I[i,1:],D[i,1:]):
            if 6<d<34 and rng.random()<.75: ed.add((min(i,int(j)),max(i,int(j))))
    V=[];F=[];n=0;st=0;VR=[];FR=[];nr=0
    for i,j in sorted(ed):
        a,b=Q[i],Q[j];L=np.hypot(*(b-a));u=(b-a)/L;v=np.array([-u[1],u[0]]);bow=rng.normal(0,.09)*L;t=np.arange(1.5,L-1.5,.62);
        if len(t)<4: continue
        C=a+np.outer(t,u)+np.outer(bow*np.sin(np.pi*t/L)+.25*np.sin(t*.9+i),v);W.append((C,u,v,rng.random()<.22))
    P=np.concatenate([w[0] for w in W]);Z=np.asarray(T.height(P[:,0],P[:,1]));cd=np.asarray(T.coast_dist(P[:,0],P[:,1]));o0=0;q=np.linspace(0,2*np.pi,8)[:-1];E=np.stack([.17*np.cos(q),.065*np.sin(q)*(1+.25*np.cos(q))],-1)
    for C,u,v,sl in W:
        m_=len(C);z=Z[o0:o0+m_];c_=cd[o0:o0+m_];o0+=m_
        for k in range(m_):
            if c_[k]<3 or rng.random()<.06: continue
            for lane in((0,) if rng.random()<.55 else (0,1)):
                th=rng.normal(0,.12);uu=u*np.cos(th)+v*np.sin(th);vv=v*np.cos(th)-u*np.sin(th);p=C[k]+v*((.13 if k%2 else -.13)+lane*.62+rng.normal(0,.03));X=p+np.outer(E[:,0],uu)+np.outer(E[:,1],vv);V.append(np.column_stack([X,np.full(7,z[k]+.022)]));V.append([[*p,z[k]+.026]]);F.append(np.stack([np.full(7,n+7),n+np.arange(7),n+(np.arange(7)+1)%7],-1));n+=8;st+=1
        if sl and c_.min()>3:
            for s_ in(-.42,.42):
                R=C+v*(s_-1.1);k=np.arange(m_-1)*2;VR.append(np.stack([np.column_stack([R-v*.055,z+.024]),np.column_stack([R+v*.055,z+.024])],1).reshape(-1,3));FR+=[np.stack([k,k+2,k+1],-1)+nr,np.stack([k+1,k+2,k+3],-1)+nr];nr+=2*m_
    m=MB(56);m.raw(np.concatenate(V),np.concatenate(F),'harbor_step');VR and m.raw(np.concatenate(VR),np.concatenate(FR),'harbor_step');o.mesh('trails',m);return st
def westshore(o,P,occ,rng):
    """西の岸線の帯(x<-250, 汀線から 0〜30m): 汀に押し上げられた氷の板、風下へ延びる吹きだまり、踏み固めた浜の道と橇の溝"""
    m=MB(61);Q=P[(P[:,0]<-251)&(P[:,0]>-560)];n=0;v=Y.DRIFT
    g=np.array([grad(*p) for p in Q])
    for i in range(len(Q)):   # 氷脚: 潮で押し上げられた板が汀に重なる
        for _ in range(3):
            if rng.random()<.25: continue
            t=np.array([-g[i][1],g[i][0]]);q=Q[i]+g[i]*rng.uniform(-2.6,.9)+t*rng.uniform(-1.2,1.2);s=min(.55*(1-rng.random())**-.42,2.1);nn=int(rng.integers(5,8));a=np.sort(rng.uniform(0,6.283,nn));P_=s*np.stack([np.cos(a),np.sin(a)],-1)*rng.uniform(.75,1.1,(nn,1));P_=np.stack([.8*P_+.2*np.roll(P_,1,0),.8*P_+.2*np.roll(P_,-1,0)],1).reshape(-1,2);d=float(np.dot(q-Q[i],g[i]))
            m.extrude(P_,.10+.06*s,'harbor_rim' if rng.random()<.6 else 'harbor_floe3',M=trans(q[0],q[1],max(-.02,.30+.5*d)+.10*s)@rotz(np.degrees(np.arctan2(g[i][1],g[i][0])))@roty(float(rng.normal(-13,11)))@rotx(float(rng.normal(0,8))),r=rng.random());n+=1
    # 吹きだまり: 風下へ尾を引く低い峰
    c=[];
    for _ in range(900):
        if len(c)>=120: break
        i=int(rng.integers(len(Q)));t=np.array([-g[i][1],g[i][0]]);dd=rng.uniform(3.,30.);
        if 7.5<dd<17.: continue
        q=Q[i]+g[i]*dd+t*rng.uniform(-2,2);L=float(np.clip(rng.lognormal(1.45,.45),2.2,11.))
        if not occ.free(q+np.array([(-1.,-1.),(1.,-1.),(1.,1.),(-1.,1.)]),.2): continue
        c.append((q,L,float(rng.uniform(.10,.17)*L),float(np.clip(.085*L,.22,.75)),float(rng.normal(0,.22))))
    if c:
        X=[];tt=np.linspace(-1,1,13);ww=np.linspace(-1,1,9)
        for q,L,w,h,a in c:
            u=np.array([v[0]*np.cos(a)-v[1]*np.sin(a),v[0]*np.sin(a)+v[1]*np.cos(a)]);n_=np.array([-u[1],u[0]]);TT,WW=np.meshgrid(tt,ww,indexing='ij');wd=w*(1-TT**2)**.55*(1.15-.5*TT);X.append(q+(TT*L/2)[...,None]*u+(WW*wd+.12*L*np.sin(TT*1.7))[...,None]*n_)
        X=np.array(X);Z=np.asarray(T.height(X[...,0].ravel(),X[...,1].ravel())).reshape(X.shape[:-1])
        for k,(q,L,w,h,a) in enumerate(c): TT,WW=np.meshgrid(tt,ww,indexing='ij');pr=np.where(WW<.25,((WW+1)/1.25)**1.4,np.clip((1-WW)/.75,0,1)**.8);z=Z[k]-.06+h*(1-TT**2)**.8*(.75-.35*TT)*1.2*pr;emit(m,np.concatenate([X[k],z[...,None]],-1),'snow_fine',out=(*q,-60.),r=rng.random())
    # 浜の道: 汀線から約12mを蛇行する踏み固めた道と二本の橇の溝
    line=max([l for l in T.iso_road(12.5,step=1.6,xr=(-560,-236),yr=(-20,240)) if len(l)>10],key=len);k=np.arange(len(line));tg=nrm(np.gradient(line,axis=0));nn=np.stack([-tg[:,1],tg[:,0]],-1);C=line+nn*(1.6*np.sin(k*.11)+.7*np.sin(k*.31+1))[:,None];w=1.25+.35*np.sin(k*.23+2)+.2*np.sin(k*.7);of=np.array([-1.,-.6,0,.6,1.]);X=C[:,None]+nn[:,None]*(of[None,:]*w[:,None])[...,None];Z=np.asarray(T.height(X[...,0].ravel(),X[...,1].ravel())).reshape(X.shape[:-1])+.035-.02*np.abs(of)**4;emit(m,np.concatenate([X,Z[...,None]],-1),'harbor_path',out=(C[:,0].mean(),C[:,1].mean(),-500.))
    for s_ in(-.45,.45): R=C+nn*(s_+.06*np.sin(k*.5))[:,None];z=np.asarray(T.height(*R.T))+.05;emit(m,np.stack([np.column_stack([R-nn*.07,z]),np.column_stack([R+nn*.07,z])],1),'harbor_step',out=(C[:,0].mean(),C[:,1].mean(),-500.))
    [occ.add(np.array([X[a,0],X[a+6,0],X[a+6,-1],X[a,-1]])) for a in range(0,len(X)-7,6)]
    # 道ばた: 風よけの雪垣(杭と板)、棒立ての樅の枝
    for a in range(4,len(C)-12,23):
        sd=rng.choice([-1,1]);A=C[a:a+9]+nn[a:a+9]*sd*(w[a:a+9]+1.6)[:,None];f=np.array([A[0]-nn[a]*.4,A[-1]-nn[a+8]*.4,A[-1]+nn[a+8]*.4,A[0]+nn[a]*.4])
        if not occ.free(f,.2): continue
        occ.add(f);z=np.asarray(T.height(*A.T))
        for j in range(9): m.cyl((*A[j],z[j]-.3),(*A[j],z[j]+1.25),.06,'wood_dark',n=5);m.sphere((*A[j],z[j]+1.26),(.10,.10,.07),'snow_fine',6,4)
        for hz in(.35,.70,1.05): m.sweep(np.column_stack([A,z+hz]),[(-.02,-.10),(.02,-.10),(.02,.10),(-.02,.10)],'wood_mid',smooth=False)
        m.sweep(np.column_stack([A,z+1.18]),[(-.06,-.03),(.06,-.03),(.03,.07),(-.03,.07)],'snow_fine')
    o.mesh('westshore',m);print('氷脚',n,'吹きだまり',len(c),'浜の道',len(C));return C
def build(o):
    from core import folk as FK
    for i in range(4): o.proto(f'haul{i}',FK.folk(np.random.default_rng(410+i),'row',h=1.62+.05*(i%3),coat=['trim_dark','cloth_blue','wood_dark','cloth_red'][i]))
    nh=haul(o);print('舟曳き',nh)
    rng=np.random.default_rng(123)
    for k in range(6): c=rock(40+k,1.5-.12*k,1.1+.05*k,.75+.07*(k%3));o.proto(f'srock{k}',c.m)
    for k in range(2): c=jetty(50+k,12.+5*k);o.proto(f'jetty{k}',c.m,c.L)
    line=[q for q in T.iso_road(.6,step=2.2,xr=(-620,300),yr=(-20,556)) if len(q)>20];P=np.concatenate(line);occ=SC.Occupancy();h0,hg=Y.HAUL;occ.add(Y.strip(h0-hg*5,h0+hg*27,17.))
    for a,b,w in Y.west_piers(): occ.add(Y.strip(a-(b-a)/np.linalg.norm(b-a)*2,b,w+1.4))
    [occ.add(q) for q in Y.mole_strips(17.)]
    for part in('west','east'):   # 既設の舟小屋・船台を避ける
        try: d=O.load('harbor_'+part)
        except Exception: continue
        for n,(w,dp) in {'bh0':(6.4,9.),'bh1':(5.6,8.),'bh2':(6.8,9.5),'bh3':(5.8,8.5),'bh4':(7.6,10.5)}.items():
            for M,_,_ in d['inst'].get(n,[]): occ.add(SC.foot(M[0,3]-0*M[0,1],M[1,3],np.degrees(np.arctan2(M[1,0],M[0,0])),w,dp))
    occ.add(Y.strip((147.,253.),(180.,220.),20.))
    for x,y,L,w in((176.,262.,30.,3.2),(192.,298.,26.,2.8),(128.,211.,20.,2.8)): from west import shore;a=shore(x,y,2.8);g=grad(*a);occ.add(Y.strip(a+g*2,a-g*L,w+1.4))
    nj=nb=nr=0;s=0
    wild=lambda p:(p[1]>332 and p[0]>150) or p[0]<-252
    for i,p in enumerate(P):   # 小桟橋+舟小屋の組
        if not wild(p) or i%8: continue
        if rng.random()<(.22 if p[0]<-250 else .35): continue
        g=grad(*p);yaw=np.degrees(np.arctan2(g[1],g[0]))-90;a=p+g*2.4;k=int(rng.integers(2));f=Y.strip(a,a-g*(14+5*k),3.4)
        if occ.free(f,.6): occ.add(f);o.place(f'jetty{k}',trans(a[0],a[1],0)@rotz(yaw-90),seed=i);nj+=1;q=a-g*8+np.array([-g[1],g[0]])*rng.choice([-1,1])*2.1;o.place(pick(rng,['row0','row1','row2']),trans(q[0],q[1],0)@rotz(yaw+90+rng.uniform(-5,5)),seed=i)
        t=np.array([-g[1],g[0]]);b=p+t*rng.choice([-1,1])*rng.uniform(6.5,8)-g*2.6;g2=grad(*b);y2=np.degrees(np.arctan2(g2[1],g2[0]))-90;f=SC.foot(b[0],b[1],y2,6.8,9.5)
        if occ.free(f,.5) and rng.random()<.8: occ.add(f);o.place(f'bh{int(rng.integers(5))}',trans(b[0],b[1],0)@rotz(y2),seed=i);nb+=1
    for i,p in enumerate(P):   # 汀線の岩: 大きさは幂分布、すき間を小岩で埋める
        if -90.5<p[0]<91 and p[1]>190: continue
        g=grad(*p);t=np.array([-g[1],g[0]])
        for _ in range(1 if not wild(p) else 7 if -470<p[0]<-250 else 2):
            west=-470<p[0]<-250;s=min((.55 if west else .45)*(1-rng.random())**-.45,2.1 if west else 1.9);q=p+g*rng.uniform(-3.2 if west else -1.2,2.6 if west else 1.9)+t*rng.uniform(-1.1,1.1);d=float(T.coast_dist(*q));f=np.array([q+np.array(v)*s for v in((-1,-1),(1,-1),(1,1),(-1,1))])
            if not occ.free(f,-.2): continue
            z=-1.2+3.4*np.clip(d/3,0,1);o.place(f'srock{int(rng.integers(6))}',trans(q[0],q[1],max(z,-.15)+.10*s)@rotz(rng.uniform(0,360))@rotx(rng.uniform(-14,14))@scale(s),seed=i);nr+=1
    westshore(o,P,occ,np.random.default_rng(62))
    n2=0
    for k in range(420):   # 岸の道の灯りと荷
        p=P[int(rng.integers(len(P)))]
        if not wild(p) or (k>=260 and not -480<p[0]<-250): continue
        g=grad(*p);q=p+g*(rng.uniform(4,27) if p[0]<-250 else rng.uniform(8,20));yaw=np.degrees(np.arctan2(g[1],g[0]))-90;kd=pick(rng,['qlamp','rack1','row1','upboat','row0','nets','crates','barrels','logs','folk3','folk6']);r={'rack1':(7.6,2.4),'logs':(6.6,2.6),'upboat':(5,2.),'row0':(5,2.),'qlamp':(9.,9.),'folk3':(1,1),'folk6':(1,1)}.get(kd,(3.4,3.));f=SC.foot(q[0],q[1],yaw,*r)
        if not occ.free(f,.5): continue
        occ.add(f);c=f.mean(0);o.place(kd,trans(c[0],c[1],float(T.height(*c))+.02)@rotz(yaw+rng.normal(0,10)),seed=k,lit=1.);n2+=1
        if n2>125: break
    nf=workers(o,occ,rng,'east',(112,206),(190,322),22)+workers(o,occ,rng,'west',(-250,-96),(130,210),24)
    nt_=trails(o);print('踏み跡',nt_,'働き手',nf,'小桟橋',nj,'舟小屋',nb,'岩',nr,'物',n2)

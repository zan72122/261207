# 髪：額から後ろへ流して結い上げ、肩と背へ波打って落ちる長い髪。頭の丸みに沿う土台＋何層もの房。冠と耳飾りもここ
HC=np.array([0,1.556,.030]) # 頭の中心
hm=trimesh.Trimesh(V[:nb],tri(Fb)[(V[tri(Fb)][:,:,1].min(1)>1.36)],process=False)
def skull(d):# 中心から見た頭の面までの距離（耳は均す）
    d=nrm(np.asarray(d,float));o=np.tile(HC,(len(d),1));loc,ir,_=hm.ray.intersects_location(o,d);r=np.zeros(len(d));np.maximum.at(r,ir,np.linalg.norm(loc-o[ir],axis=1));return r
# 向き → 半径の表（なめらかに）
nA,nE=96,64;az=np.linspace(-np.pi,np.pi,nA,endpoint=False);el=np.linspace(-np.pi/2,np.pi/2,nE);AZ,EL=np.meshgrid(az,el);dd=np.stack([np.cos(EL)*np.sin(AZ),np.sin(EL),np.cos(EL)*np.cos(AZ)],-1).reshape(-1,3);RT=skull(dd).reshape(nE,nA)
RT=np.where(RT<.05,.085,RT);RT[EL<-.9]=.075;RT=np.minimum(RT,.125);RT=gaussian_filter(RT,[1.5,2.4],mode=['nearest','wrap'])
from scipy.ndimage import map_coordinates
def rad(d):d=nrm(d);a=np.arctan2(d[...,0],d[...,2]);e=np.arcsin(np.clip(d[...,1],-1,1));u=(a+np.pi)/(2*np.pi)*nA;v=(e+np.pi/2)/np.pi*(nE-1);return map_coordinates(np.pad(RT,((0,0),(4,4)),mode='wrap'),[v,u+4],order=1)
def surf(d,off):d=nrm(d);return HC+d*(rad(d)+off)[...,None]
# 体を避ける：肩・胸・背（ドレスの分も足して）
from scipy.spatial import cKDTree
clo=np.concatenate([np.asarray(p) for p,m in zip(O.P,O.M) if m[0] in(SKIN,CLOTH,SILKW)]);cln=np.concatenate([np.asarray(n) for n,m in zip(O.N,O.M) if m[0] in(SKIN,CLOTH,SILKW)]);ok=(clo[:,1]<1.44)&(clo[:,1]>.62);clo=clo[ok];cln=cln[ok];ct=cKDTree(clo)
def push(P,gap):
    d,k=ct.query(P,k=6);w=1/(d+.003);w/=w.sum(1,keepdims=True);n=nrm((cln[k]*w[...,None]).sum(1));c=(clo[k]*w[...,None]).sum(1);h=((P-c)*n).sum(1);near=d[:,0]<.10;P=P+n*(np.clip(gap-h,0,.06)*near)[:,None];return P
slerp=lambda a,b,t:nrm(a*(1-t)[:,None]+b*t[:,None])
AF=lambda f:np.interp(f,[0,.40,.70,1],[.0,.60,1.02,1.30]);EF=lambda f:np.interp(f,[0,.22,.45,.70,.85,1],[.452,.446,.388,.205,.045,-.20])
hl=lambda side,f:np.array([side*np.sin(AF(f))*np.cos(EF(f)),np.sin(EF(f)),np.cos(AF(f))*np.cos(EF(f))])
WV=[]
def strand(side,f,ga,layer,length,wave,front,s0=None):
    """生え際 f（0=額の真ん中、1=耳の前）から頭の上を後ろへ流れ、方位 ga（0=真横、-=後ろ）で落ちる"""
    m=13;t=np.linspace(0,1,m)
    if s0 is None:s0=hl(side,f);s0=nrm(s0+np.array([0,1.,0])*(.012+.020*layer)*(1-.55*f)*rng.uniform(.3,1.6)-np.array([0,0,.5])*.02*layer*f)
    s1=nrm(np.array([[side*np.cos(ga),-.06-.10*f,np.sin(ga)]]))[0]
    mid=nrm(np.array([side*(.10+.62*f),1.0-.78*f,-.12-.10*f]));D=nrm(s0*((1-t)**2)[:,None]+mid*(2*t*(1-t))[:,None]*1.25+s1*(t**2)[:,None]);P=surf(D,(.0030+layer*.0040)*(.20+.80*ss(0,.30,t))+(.024-.014*f)*np.sin(np.pi*np.clip(t*1.15,0,1))**1.1+.004*t+.0022*np.sin(ga*31+layer*2.1)*ss(.1,.4,t))
    y1=P[-1,1];n=36;ye=length;q=np.linspace(0,1,n)[1:];y=y1+(ye-y1)*q**1.05
    # 落ちた先の目標：前の房は胸の前、後ろの房は背中
    if front:tx=side*(.088+.030*np.clip(-(y-1.36)/.3,-.2,1)+layer*.005);tz=.052+.075*ss(1.42,1.20,y)-.012*ss(1.18,1.0,y)
    else:tx=np.sin(np.arctan2(side*np.cos(ga),np.sin(ga)))*(.098+.022*ss(1.45,1.1,y));tz=np.minimum(np.sin(ga)*.115-.030,-.040)-.035*ss(1.45,1.25,y)+.0*y
    k=ss(0,.42,q);x=P[-1,0]*(1-k)+tx*k;z=P[-1,2]*(1-k)+tz*k;ph=wave[0];am=wave[1]*ss(.08,.55,q)*(1+.7*q);wq=15.5*q**.90;x=x+am*np.sin(wq+ph);z=z+am*.9*np.cos(wq+ph);
    if front:kc=ss(.45,1.,q)*.62;x=x*(1-kc)+(side*(.106+.012*np.sin(wq*.8+1.)))*kc;z=z*(1-kc)+(tz.mean()+.028)*kc
    x=x+side*.010*np.sin(np.pi*q)*(1 if front else .4)
    L=np.stack([x,y,z],1);L=push(L,.008+layer*.007);L=push(L,.008+layer*.007);P=np.concatenate([P,L])
    for _ in range(5):P[1:-1]=P[1:-1]*.5+(P[:-2]+P[2:])*.25
    if True:P[m:]=push(P[m:],.006+layer*.006)
    wv=np.concatenate([np.zeros(m),np.cos(wq+ph+.6)*ss(.08,.5,q)]);WV.append(wv);return P,m
# ---- 髪の骨：後ろ 5 本 × 4 節、前 左右 1 本ずつ × 4 節 ----
hch=[];HY=[1.46,1.34,1.21,1.08,.93]
def hchain(nm_,X):
    pv='head';r=[]
    for k in range(4):pv=bone(f'{nm_}_{k}',pv,X[k],X[k+1]);r.append(pv)
    hch.append((np.array([X[2][0],X[2][2]]),r[0],nm_))
for i,x in enumerate([-.105,-.055,0,.055,.105]):zb=[-.075+.45*abs(x),-.095+.35*abs(x),-.105+.3*abs(x),-.10+.3*abs(x),-.10+.3*abs(x)];hchain(f'hairB{i}',[np.array([x*(.85+.05*k),HY[k],zb[k]]) for k in range(5)])
for s,sg in(('L',1),('R',-1)):hchain('hairF'+s,[np.array([sg*(.085+.008*k),HY[k],[.05,.085,.115,.125,.12][k]]) for k in range(5)])
def hairw(P):
    W=np.zeros((len(P),len(names)));y=P[:,1];s=(HY[0]-y)/((HY[0]-HY[4])/4);top_=1-ss(-.10,.75,s);C_=np.array([h[0] for h in hch]);d=np.linalg.norm(P[:,None,[0,2]]-C_[None],axis=2);fr=ss(-.005,.045,P[:,2]);d=d+np.where(np.arange(7)[None]<5,fr[:,None]*.25,(1-fr)[:,None]*.25);o=np.argsort(d,1)[:,:2];dv=np.take_along_axis(d,o,1);w=1/(dv+.012)**3;w/=w.sum(1,keepdims=True)
    for q in range(2):
        base=np.array([h[1] for h in hch])[o[:,q]]
        for k in range(4):
            v=np.clip(1-np.abs(s-(k+.5)),0,1);v=np.where((k==0)&(s<.5),1,v);v=np.where((k==3)&(s>3.5),1,v);W[np.arange(len(P)),base+k]+=v*w[:,q]*(1-top_)
    W[:,bi('head')]+=top_;return W
RP_=[];RN=[];RU=[];RC=[];RT_=[];RF=[]
def ribbon(P,w,sd,dep,solid=0.,roll=0.):
    n=len(P);T=nrm(np.gradient(P,axis=0));cen=np.stack([0*P[:,0],np.minimum(P[:,1],1.60),np.where(P[:,1]>1.44,.03,.045)],1);o=P-cen;o=nrm(o-T*(o*T).sum(1,keepdims=True));
    for q_ in range(1,n):o[q_]=nrm(o[q_]*.35+(o[q_-1]-T[q_]*np.dot(o[q_-1],T[q_]))*.65)
    S_=nrm(np.cross(T,o));o=nrm(o+S_*roll);S_=nrm(np.cross(T,o));base=sum(len(x) for x in RP_);u=np.array([-1,0,1.]);t=np.linspace(0,1,n);ww=w*(.45+.55*ss(0,.18,t))*(1-.90*ss(.70,1.,t)**1.5)
    X=P[:,None]+S_[:,None]*(u[None,:,None]*ww[:,None,None])-o[:,None]*((u**2)[None,:,None]*ww[:,None,None]*.34);NN=nrm(o[:,None]+S_[:,None]*(u[None,:,None]*.62))
    RP_.append(X.reshape(-1,3));RN.append(NN.reshape(-1,3));RU.append(np.stack([np.tile((u+1)/2,(n,1)),np.tile(t[:,None],(1,3))],-1).reshape(-1,2));dp=dep*(.80+.20*ss(0,.25,t));
    if len(WV) and len(WV[-1])==n:dp=np.clip(dp*(1+.34*WV[-1]),0,1)
    RC.append(np.stack([np.repeat(dp,3),np.full(n*3,sd),np.full(n*3,solid),np.ones(n*3)],1));RT_.append(np.repeat(T,3,0));RF.append(grid(3,n)+base)
sd=0
for side in(-1,1):
    for layer in range(4):
        N_=[27,34,40,40][layer]
        for i in range(N_):
            f=np.clip((i+.5+rng.uniform(-.3,.3))/N_,0,1);front=f>(.80-.04*(layer%2));ga=(np.interp(f,[.72,1],[-.42,-.12]) if front else np.interp(f,[0,.4,.8,1],[-1.50,-1.12,-.62,-.42]))+rng.uniform(-.06,.06);ln=(rng.uniform(1.00,1.15) if front else rng.uniform(.90,1.08))+.02*layer
            P,m=strand(side,f,ga,layer,ln,(1.3*side+(0. if front else ga*2.6)+(.12 if front else .5)*layer+rng.uniform(-.28,.28)*(.55 if front else 1),rng.uniform(.021,.032)),front);ribbon(P,rng.uniform(.0145,.0215)*[1.2,.88,.70,.58][layer],(sd*37%61)/61,[.50,.70,.88,1.][layer],0.,rng.uniform(-.25,.25));sd+=1
    # 耳の後ろとうなじから落ちる房：首すじを隠し、肩の前へも回す
    for i in range(16):
        f=(i+.5)/16;front=i%3==0;s0=nrm(np.array([side*np.cos(-.25-1.1*f),-.10-.25*f,np.sin(-.25-1.1*f)]));ga=-.25-1.1*f if not front else -.18-.2*f;P,m=strand(side,1.,ga,i%3,rng.uniform(.95,1.10),(1.3*side+(0. if front else ga*2.6)+rng.uniform(-.28,.28)*(.55 if front else 1),rng.uniform(.020,.030)),front,s0);ribbon(P,rng.uniform(.015,.021),(sd*37%61)/61,.55+.1*(i%3),0.,rng.uniform(-.2,.2));sd+=1
# 髪の流れから浮く、細い毛の束（同じ道すじを少しずらしてなぞる）
for side in(-1,1):
    for i in range(64):
        f=rng.uniform(.02,1.);front=f>.78;ga=(np.interp(f,[.72,1],[-.42,-.12]) if front else np.interp(f,[0,.4,.8,1],[-1.50,-1.12,-.62,-.42]))+rng.uniform(-.09,.09);ln=(rng.uniform(.98,1.18) if front else rng.uniform(.88,1.10));P,m=strand(side,f,ga,3.4+rng.uniform(0,.9),ln,(1.3*side+(0. if front else ga*2.6)+(.12 if front else .5)*3+rng.uniform(-.55,.55),rng.uniform(.022,.038)),front);ribbon(P,rng.uniform(.0016,.0042),(sd*37%61)/61,rng.uniform(.85,1.05),0.,rng.uniform(-.4,.4));sd+=1
# 生え際：額の線をぼかす短く細い房
for side in(-1,1):
    for i in range(30):
        f=(i+.5)/30;m=12;t=np.linspace(0,1,m);s0=hl(side,f);ga=np.interp(f,[0,.4,.8,1],[-1.45,-1.0,-.55,-.35]);s1=nrm(np.array([side*np.cos(ga),.35-.45*f,np.sin(ga)]));mid=nrm(np.array([side*(.10+.62*f),1.0-.78*f,-.12-.10*f]));D=nrm(s0*((1-t)**2)[:,None]+mid*(2*t*(1-t))[:,None]*1.25+s1*(t**2)[:,None]);P=surf(D,-.0030+.0050*ss(0,.30,t)+(.0150-.010*f)*np.sin(np.pi*np.clip(t*1.1,0,1))+.004*t);ribbon(P,rng.uniform(.0085,.0125),(sd*37%61)/61,.74+.2*(i%2),0.,0.);sd+=1
# 生え際の細い毛：額の肌から一本ずつ立ち上がり、後ろへ寝て髪へまぎれる。始まりの高さをばらばらにして、線をなくす
for side in(-1,1):
    for i in range(300):
        f=np.clip((i+rng.uniform(0,1))/300,0,1)**.92;m=11;t=np.linspace(0,1,m);s0=hl(side,f);s0=nrm(s0+np.array([0,-1.,0])*(np.abs(rng.normal(0,.040))-.012)*(1-.45*f)+np.array([side*f,0,1-f])*.0);ga=np.interp(f,[0,.4,.8,1],[-1.45,-1.0,-.55,-.35])+rng.uniform(-.22,.22);s1=nrm(np.array([side*np.cos(ga),.55-.55*f,np.sin(ga)*.8]));mid=nrm(np.array([side*(.10+.62*f)+rng.uniform(-.10,.10),1.0-.78*f,-.02-.10*f]));tt=t*rng.uniform(.42,.75);D=nrm(s0*((1-tt)**2)[:,None]+mid*(2*tt*(1-tt))[:,None]*1.25+s1*(tt**2)[:,None]);P=surf(D,.0006+.0050*ss(0,.55,t)+(.0150-.009*f)*np.sin(np.pi*np.clip(tt*1.1,0,1))**1.4);ribbon(P,rng.uniform(.0005,.0012),(sd*37%61)/61,rng.uniform(.80,1.05),0.,0.);sd+=1
# こめかみから頬へ、ほつれた細い巻き毛
for side in(-1,1):
    for i in range(4):
        u=i/3;m=9;t=np.linspace(0,1,m);s0=nrm(hl(side,.70+.10*u));s1=nrm(np.array([side*(.93+.03*u),-.12-.05*u,.34-.20*u]));D=nrm(s0*(1-t)[:,None]+s1*t[:,None]+np.array([side*.22,.05,.05])*(t*(1-t)*2)[:,None]);P=surf(D,-.002+.011*np.sin(np.pi*np.clip(t*.8,0,1)))
        n=22;q=np.linspace(0,1,n)[1:];ye=[1.20,1.30,1.10,1.02][i];y1=P[-1,1];y=y1+(ye-y1)*q;tx=side*(.092+.020*np.clip(-(y-1.36)/.3,-.2,1)+.006*u);tz=.066+.055*ss(1.42,1.20,y);k=ss(0,.5,q);ph=1.3*side+u*2.5;am=rng.uniform(.007,.011)*ss(.0,.5,q);x=P[-1,0]*(1-k)+tx*k+am*np.sin(q*15+ph);z=P[-1,2]*(1-k)+tz*k+am*np.cos(q*15+ph);L=push(push(np.stack([x,y,z],1),.012),.012);P=np.concatenate([P,L])
        for _ in range(4):P[1:-1]=P[1:-1]*.5+(P[:-2]+P[2:])*.25
        ribbon(P,rng.uniform(.0052,.0075),(sd*37%61)/61,.95,0.,0.);sd+=1
O.add('hair',np.concatenate(RP_),np.concatenate(RF),HAIR,N=np.concatenate(RN),UV=np.concatenate(RU),C=np.concatenate(RC),T=np.concatenate(RT_),W=hairw(np.concatenate(RP_)))
# ---- 土台：地肌を隠す帽子（生え際から後ろの真ん中へ流れる） ----
nb_,nt_=48,22;t=np.linspace(0,1,nt_)
for side in(-1,1):
    PP=[]
    for f in np.linspace(0,1,nb_):
        if f<.52:s0=hl(side,f/.52)
        else:g_=(f-.52)/.48;a_=1.34+(2.55-1.34)*g_;e_=-.16-.62*g_**.8;s0=np.array([side*np.sin(a_)*np.cos(e_),np.sin(e_),np.cos(a_)*np.cos(e_)])
        e1=.30-1.15*f;s1=np.array([-side*.02,np.sin(e1),-np.cos(e1)]);om=np.arccos(np.clip(s0@s1,-1,1));w_=min(f/.52,1.);up_=np.array([side*.25*w_,1.,0])*.42*(1-w_)*np.sin(np.pi*t)[:,None];D=nrm((np.sin((1-t)*om)[:,None]*s0+np.sin(t*om)[:,None]*s1)/np.sin(om)+up_);PP.append(surf(D,.0002+.0066*ss(.02,.42,t)+(.0105*(1-w_)+.002)*np.sin(np.pi*np.clip(t*1.1,0,1))))
    PP=np.array(PP);TT=nrm(np.gradient(PP,axis=1));NNc=nrm(PP-HC);Uc=np.stack([np.tile(np.linspace(0,9,nb_)[:,None],(1,nt_)),np.tile(t*.5,(nb_,1))],-1);Cc=np.concatenate([np.full((nb_,nt_,1),.46)+.16*ss(0,.3,t)[None,:,None],np.full((nb_,nt_,1),.5),np.ones((nb_,nt_,1)),np.broadcast_to(ss(0,.15,t)[None,:,None],(nb_,nt_,1))],-1);O.add('scalp'+str(side),PP.reshape(-1,3),grid(nt_,nb_),HAIR,N=NNc.reshape(-1,3),UV=Uc.reshape(-1,2),C=Cc.reshape(-1,4),T=TT.reshape(-1,3),W=hairw(PP.reshape(-1,3)))
# ---- 冠：金の細い輪に、小さな弧と真珠と宝石 ----
hw_=one('head');ta=np.linspace(-1.42,1.42,73);tilt=.30;RB=sq(lch(.50,.195,20))
def crown(a,h):a=np.asarray(a,float);h=np.asarray(h,float);d=nrm(np.stack([np.sin(a)*1.02,np.cos(a)*np.cos(tilt)+.10,np.cos(a)*np.sin(tilt)],-1));return surf(d,.0238)+h[...,None]*nrm(d*np.array([.55,.55,.30])+np.array([0,.80,.10]))
hd=lambda n:np.tile(hw_,(n,1));tube('tiara_band',crown(ta,0*ta),.0023,GOLD,GC,hd(73),6);tube('tiara_band2',crown(ta*.985,0*ta+.0078),.0014,GOLD,GC,hd(73),5)
np_=46;ap_=np.linspace(-1.36,1.36,np_);balls('tiara_pearls',crown(ap_,0*ap_+.0040),.0028,GEM,PC,hd(np_),1)
npk=9;pk=np.linspace(-1.12,1.12,npk);gm=[];gr=[];gc_=[];dx=pk[1]-pk[0]
for i,c in enumerate(pk):
    H=.036*(1-.42*(abs(c)/1.12)**1.3)*(1.18 if i==npk//2 else 1);t=np.linspace(-1,1,17);x=np.abs(t);a_=c+np.sign(t)*dx*.50*(x**1.7*.65+x*.35);h=.0078+H*(1-x)**1.15;tube(f'tiara_arc{i}',crown(a_,h),.0014,GOLD,GC,hd(17),5);a2_=c+np.sin(t*np.pi)*dx*.17;h2=.0078+H*.40+H*.24*np.cos(t*np.pi);tube(f'tiara_ring{i}',crown(a2_,h2),.0010,GOLD,GC,hd(17),4)
    gm+=[crown(np.array([c]),np.array([.0078+H*.40]))[0],crown(np.array([c]),np.array([.0078+H+.0030]))[0]];gr+=[.0050 if i%2==0 else .0040,.0032];gc_+=[RB,PC]
    if i<npk-1:gm.append(crown(np.array([c+dx/2]),np.array([.0078+.0052]))[0]);gr.append(.0026);gc_.append(RB)
balls('tiara_gems',np.array(gm),np.array(gr),GEM,np.array(gc_),hd(len(gm)),2)
# 後ろで結い上げた所の金の髪留めと真珠
kb=nrm(np.array([[0,.06,-1.]]));kc=surf(kb,.030)[0];a_=np.linspace(0,2*np.pi,25);tube('clip',kc+np.stack([np.sin(a_)*.030,np.cos(a_)*.017,-.004+.012*np.abs(np.sin(a_))],1),.0022,GOLD,GC,hd(25),5);q_=np.linspace(-1,1,7);balls('clip_pearls',kc+np.stack([q_*.022,0*q_,-.006+.010*q_**2],1),np.array([.0036,.0042,.0048,.0056,.0048,.0042,.0036]),GEM,np.array([PC,PC,PC,RB,PC,PC,PC]),hd(7),2)
# 耳飾りと首飾り
for s,sg in(('l',1),('r',-1)):
    I=np.where((np.abs(V[:nb,0]-sg*.071)<.012)&(V[:nb,1]>1.47)&(V[:nb,1]<1.53)&(np.abs(V[:nb,2]-.03)<.03))[0];p=V[I[np.argmin(V[I,1])]] if len(I) else np.array([sg*.07,1.49,.035]);p=p+[sg*.002,-.004,.002];balls('ear_'+s,np.array([p,p-[0,.0085,0]]),np.array([.0024,.0046]),GEM,np.array([RB,PC]),np.tile(hw_,(2,1)),2)
nk=trimesh.Trimesh(Vs,tri(F1),process=False);n=72;a=np.linspace(0,2*np.pi,n,endpoint=False);Y=1.330-.022*np.cos(a)-.020*np.exp(-((a+np.pi)%(2*np.pi)-np.pi)**2/.18);o=np.stack([0*a,Y,0*a+.012],1);d=np.stack([np.sin(a),0*a,np.cos(a)],1);loc,ir,_=nk.ray.intersects_location(o,d);r=np.zeros(n);np.maximum.at(r,ir,np.linalg.norm(loc-o[ir],axis=1));r=np.where(r>.12,np.median(r[r<.12]),r);r=np.convolve(np.r_[r[-3:],r,r[:3]],np.ones(7)/7,'valid')+.0016;NP=o+d*r[:,None];cl,nn,ww,mm=bind(NP);NP=cl+nn*.0018;ww=np.pad(ww,((0,0),(0,len(names)-ww.shape[1])));tube('necklace',np.r_[NP,NP[:1]],.0009,GOLD,GC,np.r_[ww,ww[:1]],4);balls('pendant',np.array([NP[0]-[0,.006,-.0025],NP[0]-[0,.0135,-.0035]]),np.array([.0026,.0050]),GEM,np.array([PC,RB]),ww[[0,0]],2)
k_=np.array([5,10,15,20,-5,-10,-15,-20]);balls('neck_drops',NP[k_]-np.array([0,.0052,-.0015]),.0025,GEM,RB,ww[k_],2)
# 額の肌へ落ちる髪の影：生え際からの近さを、肌の色の三番目へ
_sk=O.P[0];_d=nrm(_sk-HC);_az=np.abs(np.arctan2(_d[:,0],_d[:,2]));_el=np.arcsin(np.clip(_d[:,1],-1,1));_fs=np.linspace(0,1,200);_he=np.interp(_az,AF(_fs),EF(_fs));_hp=np.concatenate([surf(np.array([hl(s,f) for f in _fs]),0.) for s in(-1,1)]);_dd=cKDTree(_hp).query(_sk)[0];O.C[0][:,2]=np.where((_el>_he)&(_az<1.35),1.,np.exp(-(_dd/.011)**1.15))*(_sk[:,1]>1.45)

# 髪：真ん中分けの長い髪。頭の丸みに沿う土台（帽子状）＋ 何層もの房の帯。冠と耳飾りもここ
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
clo=np.concatenate([np.asarray(p) for p,m in zip(O.P,O.M) if m[0] in(SKIN,CLOTH)]);cln=np.concatenate([np.asarray(n) for n,m in zip(O.N,O.M) if m[0] in(SKIN,CLOTH)]);ok=(clo[:,1]<1.44)&(clo[:,1]>.62);clo=clo[ok];cln=cln[ok];ct=cKDTree(clo)
def push(P,gap):
    d,k=ct.query(P,k=6);w=1/(d+.003);w/=w.sum(1,keepdims=True);n=nrm((cln[k]*w[...,None]).sum(1));c=(clo[k]*w[...,None]).sum(1);h=((P-c)*n).sum(1);near=d[:,0]<.10;P=P+n*(np.clip(gap-h,0,.06)*near)[:,None];return P
slerp=lambda a,b,t:nrm(a*(1-t)[:,None]+b*t[:,None])
def strand(side,b0,ga,layer,length,wave,front):
    """分け目の b0（前 +～後 -）から出て、耳の高さで方位 ga（0=真横、+前、-後ろ）へ回り、そこから下へ落ちる"""
    m=11;t=np.linspace(0,1,m);s0=nrm(np.array([[side*.006,np.cos(b0),np.sin(b0)]]))[0];s1=nrm(np.array([[side*np.cos(ga),-.10,np.sin(ga)]]))[0]
    lift=np.array([side*.35,.62,.10*np.sign(b0)]);D=nrm(s0*((1-t)**2)[:,None]+nrm(s0+s1+lift*.55)*(2*t*(1-t))[:,None]*1.15+s1*(t**2)[:,None]);P=surf(D,(.0035+layer*.0046)*(.25+.75*ss(0,.30,t))+.010*np.sin(np.pi*np.clip(t*1.1,0,1))*(1-.75*ss(.45,.92,b0))+.004*t)
    y1=P[-1,1];n=24;ye=length;q=np.linspace(0,1,n)[1:];y=y1+(ye-y1)*q**1.05
    # 落ちた先の目標：前の房は胸の前、後ろの房は背中
    if front:tx=side*(.088+.030*np.clip(-(y-1.36)/.3,-.2,1)+layer*.005);tz=.052+.075*ss(1.42,1.20,y)-.012*ss(1.18,1.0,y)
    else:tx=np.sin(np.arctan2(side*np.cos(ga),np.sin(ga)))*(.098+.022*ss(1.45,1.1,y));tz=np.minimum(np.sin(ga)*.115-.030,-.040)-.035*ss(1.45,1.25,y)+.0*y
    k=ss(0,.42,q);x=P[-1,0]*(1-k)+tx*k;z=P[-1,2]*(1-k)+tz*k;ph=wave[0];am=wave[1]*ss(.12,.75,q)*(1+.5*q);x=x+am*np.sin(q*10.5+ph);z=z+am*.9*np.cos(q*10.5+ph)
    L=np.stack([x,y,z],1);L=push(L,.008+layer*.007);L=push(L,.008+layer*.007);P=np.concatenate([P,L])
    for _ in range(3):P[1:-1]=P[1:-1]*.5+(P[:-2]+P[2:])*.25
    if True:P[m:]=push(P[m:],.006+layer*.006)
    return P,m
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
    S_=nrm(np.cross(T,o));o=nrm(o+S_*roll);S_=nrm(np.cross(T,o));base=sum(len(x) for x in RP_);u=np.array([-1,0,1.]);t=np.linspace(0,1,n);ww=w*(.45+.55*ss(0,.18,t))*(1-.88*ss(.58,1.,t)**1.2)
    X=P[:,None]+S_[:,None]*(u[None,:,None]*ww[:,None,None])-o[:,None]*((u**2)[None,:,None]*ww[:,None,None]*.34);NN=nrm(o[:,None]+S_[:,None]*(u[None,:,None]*.62))
    RP_.append(X.reshape(-1,3));RN.append(NN.reshape(-1,3));RU.append(np.stack([np.tile((u+1)/2,(n,1)),np.tile(t[:,None],(1,3))],-1).reshape(-1,2));dp=dep*(.80+.20*ss(0,.25,t));RC.append(np.stack([np.repeat(dp,3),np.full(n*3,sd),np.full(n*3,solid),np.ones(n*3)],1));RT_.append(np.repeat(T,3,0));RF.append(grid(3,n)+base)
sd=0
for side in(-1,1):
    for layer in range(4):
        N_=[26,28,28,22][layer]
        for i in range(N_):
            f=(i+.5+rng.uniform(-.3,.3))/N_;b0=np.interp(f,[0,1],[.80,-.95]);
            ga=np.interp(f,[0,.16,.30,.55,1],[.20,.05,-.35,-.95,-1.50])+rng.uniform(-.06,.06);front=f<(.27+.03*(layer%2));ln=(rng.uniform(1.00,1.10) if front else rng.uniform(.93,1.06))+.02*layer
            P,m=strand(side,b0,ga,layer,ln,(1.3*side+ga*2.6+.5*layer+rng.uniform(-.5,.5),rng.uniform(.010,.019)),front);ribbon(P,rng.uniform(.0155,.0235)*(1.25 if layer==0 else 1.),(sd*37%61)/61,[.50,.70,.88,1.][layer],0.,rng.uniform(-.25,.25));sd+=1
for side in(-1,1):
    for i in range(20):
        f=(i+.5)/20;m=12;t=np.linspace(0,1,m);aa=np.interp(f,[0,.45,1],[.06,.62,1.22]);ee=np.interp(f,[0,.25,.55,.8,1],[.70,.635,.385,.11,-.10]);s0=nrm(np.array([side*np.sin(aa)*np.cos(ee),np.sin(ee),np.cos(aa)*np.cos(ee)]));s1=nrm(np.array([side*1.0,.30-.55*f,-.25-.35*(1-f)]));D=nrm(s0*(1-t)[:,None]+s1*t[:,None]+np.array([side*.1,.42,0])*(t*(1-t))[:,None]);P=surf(D,-.0045+.0050*ss(0,.16,t)+.0085*ss(0,.7,t)+.003*t);ribbon(P,rng.uniform(.011,.015),(sd*37%61)/61,.72,0.,0.);sd+=1
# 顔まわりの房：分け目からこめかみへ流れ、頬に沿って胸へ落ちる
for side in(-1,1):
    for i in range(9):
        u=i/8;m=13;t=np.linspace(0,1,m);s0=nrm(np.array([side*.004,.655+.05*u,.755-.05*u]));s1=nrm(np.array([side*(.90+.05*u),.10-.05*u,.42-.22*u]));D=nrm(s0*((1-t)**2)[:,None]+nrm(np.array([side*(.56+.05*u),.44+.13*u,.72-.12*u]))*(2*t*(1-t))[:,None]*1.35+s1*(t**2)[:,None]);P=surf(D,.0045+.0085*np.sin(np.pi*np.clip(t*1.05,0,1))+.004*u*ss(0,.3,t)+.002*t)
        n=24;q=np.linspace(0,1,n)[1:];ye=rng.uniform(1.03,1.12);y1=P[-1,1];y=y1+(ye-y1)*q**1.03;tx=side*(.090+.026*np.clip(-(y-1.36)/.3,-.2,1)+.006*u);tz=.060+.070*ss(1.42,1.20,y)-.012*ss(1.18,1.0,y);k=ss(0,.40,q);ph=1.3*side+u*1.5;am=rng.uniform(.010,.018)*ss(.10,.7,q)*(1+.5*q);x=P[-1,0]*(1-k)+tx*k+am*np.sin(q*10.5+ph);z=P[-1,2]*(1-k)+tz*k+am*.9*np.cos(q*10.5+ph);L=np.stack([x,y,z],1)
        L=push(push(L,.016),.016);P=np.concatenate([P,L]);K_=np.arange(len(P));wj=np.exp(-((K_-m-1)/5.)**2)[1:-1,None]
        for _ in range(28):P[1:-1]+=((P[:-2]+P[2:])*.5-P[1:-1])*np.maximum(wj*.9,.12)
        P[m+4:]=push(P[m+4:],.014);d_=P-HC;l_=np.linalg.norm(d_,axis=1);rr=rad(d_)+.007;k_=(P[:,1]>1.47)&(l_<rr);P[k_]=HC+d_[k_]/l_[k_][:,None]*rr[k_][:,None];ribbon(P,rng.uniform(.013,.019),(sd*37%61)/61,.88+.12*(i%2),0.,rng.uniform(-.2,.2));sd+=1
O.add('hair',np.concatenate(RP_),np.concatenate(RF),HAIR,N=np.concatenate(RN),UV=np.concatenate(RU),C=np.concatenate(RC),T=np.concatenate(RT_),W=hairw(np.concatenate(RP_)))
# ---- 土台：地肌を隠す帽子（分け目から左右へ流れる） ----
nb_,nt_=40,18;P=[];T=[];U_=[];Cc=[];
for side in(-1,1):
    b=np.linspace(.82,-1.45,nb_);t=np.linspace(0,1,nt_);PP=[]
    for bb in b:
        f=(.82-bb)/2.27;ga=np.interp(f,[0,.16,.30,.55,1],[.16,.05,-.35,-.95,-1.50]);s0=nrm(np.array([side*.0,np.cos(bb),np.sin(bb)]));s1=nrm(np.array([side*np.cos(ga),-.30-.35*ss(.2,.9,f),np.sin(ga)]));lift=np.array([side*.35,.55,.1*np.sign(bb)]);D=nrm(s0*((1-t)**2)[:,None]+nrm(s0+s1+lift*.5)*(2*t*(1-t))[:,None]*1.15+s1*(t**2)[:,None]);PP.append(surf(D,.0035+.004*np.sin(np.pi*t)))
    PP=np.array(PP);TT=nrm(np.gradient(PP,axis=1));NNc=nrm(PP-HC);Uc=np.stack([np.tile(np.linspace(0,8,nb_)[:,None],(1,nt_)),np.tile(t*.5,(nb_,1))],-1);Cc=np.concatenate([np.full((nb_,nt_,1),.42)+.16*ss(0,.3,t)[None,:,None],np.full((nb_,nt_,1),.5),np.ones((nb_,nt_,1)),np.ones((nb_,nt_,1))],-1);O.add('scalp'+str(side),PP.reshape(-1,3),grid(nt_,nb_),HAIR,N=NNc.reshape(-1,3),UV=Uc.reshape(-1,2),C=Cc.reshape(-1,4),T=TT.reshape(-1,3),W=hairw(PP.reshape(-1,3)))
# ---- 冠：金の細い輪に、小さな弧と真珠と宝石 ----
hw_=one('head');ta=np.linspace(-1.28,1.28,61);tilt=.50
def crown(a,h):d=nrm(np.stack([np.sin(a),np.cos(a)*np.cos(tilt),np.cos(a)*np.sin(tilt)],-1));return surf(d,.026)+h[...,None]*nrm(d+np.array([0,.55,.05]))
L=crown(ta,0*ta);tube('tiara_band',L,.0024,GOLD,GC,np.tile(hw_,(61,1)),6)
npk=11;pk=np.linspace(-1.02,1.02,npk);gm=[];gr=[];gc_=[];dx=pk[1]-pk[0]
for i,c in enumerate(pk):
    H=.022*(1-.45*abs(c)/1.02)*(1.25 if i==npk//2 else 1);t=np.linspace(-1,1,13);a=c+t*dx*.52*np.cos(t*.4);h=H*(1-np.abs(t)**1.6);L=crown(a,h);tube(f'tiara_arc{i}',L,.0014,GOLD,GC,np.tile(hw_,(13,1)),5);gm.append(crown(np.array([c]),np.array([H+.0032]))[0]);gr.append(.0036);gc_.append(PC);gm.append(crown(np.array([c]),np.array([H*.42]))[0]);gr.append(.0042 if i%2 else .0052);gc_.append(sq(lch(.80,.075,215)) if i%2 else sq(lch(.80,.085,350)))
balls('tiara_gems',np.array(gm),np.array(gr),GEM,np.array(gc_),np.tile(hw_,(len(gm),1)),2)
# 耳飾りと首飾り
for s,sg in(('l',1),('r',-1)):
    I=np.where((np.abs(V[:nb,0]-sg*.071)<.012)&(V[:nb,1]>1.47)&(V[:nb,1]<1.53)&(np.abs(V[:nb,2]-.03)<.03))[0];p=V[I[np.argmin(V[I,1])]] if len(I) else np.array([sg*.07,1.49,.035]);p=p+[sg*.002,-.004,.002];balls('ear_'+s,np.array([p,p-[0,.0085,0]]),np.array([.0024,.0046]),GEM,np.array([PC,PC]),np.tile(hw_,(2,1)),2)
nk=trimesh.Trimesh(Vs,tri(F1),process=False);n=72;a=np.linspace(0,2*np.pi,n,endpoint=False);Y=1.330-.022*np.cos(a)-.020*np.exp(-((a+np.pi)%(2*np.pi)-np.pi)**2/.18);o=np.stack([0*a,Y,0*a+.012],1);d=np.stack([np.sin(a),0*a,np.cos(a)],1);loc,ir,_=nk.ray.intersects_location(o,d);r=np.zeros(n);np.maximum.at(r,ir,np.linalg.norm(loc-o[ir],axis=1));r=np.where(r>.12,np.median(r[r<.12]),r);r=np.convolve(np.r_[r[-3:],r,r[:3]],np.ones(7)/7,'valid')+.0016;NP=o+d*r[:,None];cl,nn,ww,mm=bind(NP);NP=cl+nn*.0018;ww=np.pad(ww,((0,0),(0,len(names)-ww.shape[1])));tube('necklace',np.r_[NP,NP[:1]],.0009,GOLD,GC,np.r_[ww,ww[:1]],4);balls('pendant',np.array([NP[0]-[0,.006,-.0025],NP[0]-[0,.0135,-.0035]]),np.array([.0026,.0050]),GEM,np.array([PC,sq(lch(.80,.08,215))]),ww[[0,0]],2)

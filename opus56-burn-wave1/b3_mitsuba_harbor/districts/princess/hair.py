"""P1 髪: 頭皮の地の面 + 流れ場に沿う房 + 片側へ流した三つ編み + 後れ毛。頭部局所(x,f,z)で梳かし、三つ編みは模型座標で編む"""
import numpy as np, sc, face as FC
from body import *
GX=A(.050,-.066,-.066)        # 髪を集める所(左うなじ)
PART=.014                     # 分け目の x(姫の左寄り)
def hairline(phi):
    """生え際の高さ z。phi: 0=正面 → π=後頭部"""
    d=np.degrees(np.abs(phi));return np.interp(d,[0,18,34,48,60,72,84,96,112,135,180],[.0610,.0620,.0590,.0500,.0350,.0150,-.0060,-.0280,-.0480,-.0660,-.0740])
def capsdf(P):    # 髪の流れる土台: 目鼻のない頭をなめらかに膨らませた形
    P=np.asarray(P,float);d=sc.skull(P);b=sc.Sculpt();b.ell((0,-.022,.020),(.0745,.0850,.0820));e=b(P);return SD.smin(d,e,.02)
def grad(P): return FC.grad(capsdf,P,5e-4)
def surf(P,h,it=4):
    for _ in range(it):
        g=grad(P);P=P-((capsdf(P)-h))[:,None]*g/np.maximum((g*g).sum(-1,keepdims=True),.3)
    return P
def phi_of(P): return np.arctan2(np.abs(P[:,0]),P[:,1]+.012)
def roots(n,rng,near=0.):
    """頭皮上の根元(生え際より上)"""
    out=[];
    while sum(len(o) for o in out)<n:
        d=nrm(rng.normal(size=(n*3,3)));P=surf(d*.085+[0,-.012,.02],0.,8);k=P[:,2]>hairline(phi_of(P))+rng.normal(0,.0012,len(P));out.append(P[k])
    return np.concatenate(out)[:n]
def comb_dir(P,rng_ph):
    """梳かす向き: 分け目から両側へ流れ、耳の上を通って左うなじへ集まる"""
    side=np.where(P[:,0]>=PART-.0,1.,-1.);f=P[:,1];z=P[:,2];top=SDs((z-.035)/.05)
    out=np.stack([side*1.0,-.35-0*f,-.55+0*f],-1);back=np.stack([side*.10,-1.0+0*f,-.42+0*f],-1);a=(1-top)[:,None];d=nrm(out*(1-a)+back*a)
    q=GX-P;l=np.linalg.norm(q,axis=1,keepdims=True);bk=SDs((-f+.010)/.055)[:,None];g=nrm(q);d=nrm(d*(1-bk*.88)+g*bk*.88);return d
def strands(n,rng,h0,step=.0055,kmax=52,P=None,rs=3.5,js=.0035):
    """根元から流れ場に沿って進む房の中心線 (n,k,3)"""
    P=roots(n,rng) if P is None else P;n=len(P);h=h0*rng.uniform(.25,1.,n);Q=[P.copy()];done=np.zeros(n,bool);cur=P.copy();ph=rng.random(n);J=rng.normal(0,.10,(n,3));lay=h.copy();mg=rng.normal(-.0005+.4*(js-.0035),js,n).clip(-.0048,None)
    for k in range(1,kmax):
        g=nrm(grad(cur));d=comb_dir(cur,ph)+J*(1-min(k/20,1))*.8+.22*np.stack([nt.fbm(cur+3.1,34.,2,seed=51),nt.fbm(cur+7.7,34.,2,seed=52),nt.fbm(cur-2.2,34.,2,seed=53)],-1);d=nrm(d-g*(d*g).sum(1,keepdims=True))
        nx=cur+d*step;rise=1-np.exp(-k/rs);nx=surf(nx,lay*rise*vol(nx)+.0012,1);ph_=phi_of(nx);df=np.where(ph_<1.45,np.maximum(hairline(ph_)+mg-nx[:,2],0),0);nx[:,2]+=.55*df;l=np.linalg.norm(GX-nx,axis=1);nd=l<.016;nx=np.where(done[:,None],cur,nx);done|=nd;cur=nx;Q.append(cur.copy())
        if done.all(): break
    Q=np.stack(Q,1);K=17;out=np.zeros((n,K,3))
    q0=Q[:,:1].copy();Q=gaussian_filter1d(Q,1.6,axis=1,mode='nearest');Q[:,:1]=q0;seg=np.linalg.norm(np.diff(Q,axis=1),axis=-1);L=np.concatenate([np.zeros((n,1)),np.cumsum(seg,1)],1)
    for i in range(n): t=np.linspace(0,max(L[i,-1],1e-4),K);out[i]=np.stack([np.interp(t,L[i],Q[i,:,c]) for c in range(3)],-1)
    ok=L[:,-1]>.012;return out[ok],L[ok,-1]
def scalp(mb,res=.0022):
    """地の髪の面。生え際では房に隠れて見えない"""
    f=lambda P:np.maximum(capsdf(P)-.0004,(hairline(phi_of(P))+.004-P[:,2])*.8)
    V,F,N=SD.mesh(f,(-.09,-.12,-.09),(.09,.10,.125),res,chunk=32);N=nrm(grad(V));C=V[F].mean(1);k=capsdf(C)>-.0004;F=F[k];mb.raw(xf(V,H),F[:,::-1],'princess_hair_d',N=nrm(N@np.linalg.inv(H[:3,:3])),r=.4)
def to_model(P): return P@H[:3,:3].T+H[:3,3]
def vol(P):
    '''ふくらみ: 頭頂と耳の上で厚く、生え際で薄い'''
    return .55+.75*SDs((P[:,2]-.02)/.06)+.75*np.exp(-((P[:,2]+.004)/.030)**2)*SDs((np.abs(P[:,0])-.045)/.02)
def baby_hair(mb):
    """生え際の境目を散らす: 産毛(生え際から額側へ密度が薄れる)・立ち上がる短い毛・こめかみの短い後れ毛"""
    rng=np.random.default_rng(101);sk=lambda P:FC.project(sc.head,P,14,.004)
    def seat(ph,sd,dl):   # 生え際から dl だけ額側の皮膚上の点
        z=hairline(ph)-dl;P=np.stack([sd*np.sin(ph)*.080,np.cos(ph)*.085-.012,z],-1);P=sk(P);P[:,2]=z;return sk(P)
    def put(P,L,r,k,spread,lift,droop,seed,tip=.12):
        n=nrm(FC.grad(sc.head,P));d=comb_dir(P,None);d=d+rng.normal(0,spread,P.shape)+n*lift;d=nrm(d-n*(d*n).sum(1,keepdims=True)*.75);t=np.linspace(0,1,k)[None,:,None];Q=P[:,None]-n[:,None]*.0004+d[:,None]*L[:,None,None]*t+n[:,None]*(L[:,None,None]*.22*np.sin(np.pi*t*.8))+A(0,0,-1.)*droop*L[:,None,None]*t**2
        g=sc.head(Q.reshape(-1,3)).reshape(Q.shape[:2]);Q=Q+n[:,None]*np.maximum(.00025*np.minimum(t[...,0]*6,1)-g,0)[...,None];add_tubes(mb,to_model(Q),r[:,None]*np.linspace(1,tip,k)[None],'princess_hair',3,seed=seed,Ns=n@H[:3,:3].T)
    up=A(0,0,1.)
    # 産毛: 生え際の下 0〜16mm に根を持ち、上と後ろへ寝る。額側ほど疎らで短く細い
    m=2300;ph=rng.uniform(0,1.42,m);sd=np.where(rng.random(m)<.5,1.,-1.);dl=np.minimum(rng.exponential(.0050,m),.017)+np.where(sd<0,.0050,.0020);P=seat(ph,sd,dl);f=np.clip(1.25-dl/.018,.12,1);put(P,rng.uniform(.0060,.0150,m)*(.45+.65*f),rng.uniform(.00006,.00011,m)*(.6+.7*f),5,.40,.10,-.30,61)
    # 立ち上がって束へ入る短い毛
    m=520;ph=rng.uniform(0,1.36,m);sd=np.where(rng.random(m)<.5,1.,-1.);P=seat(ph,sd,rng.uniform(.0005,.0090,m)+np.where(sd<0,.0035,0.));put(P,rng.uniform(.013,.028,m),rng.uniform(.00010,.00020,m),8,.34,.22,-.22,62)
    # 額とこめかみへ落ちる短い後れ毛
    m=190;ph=np.where(rng.random(m)<.55,rng.uniform(.70,1.36,m),rng.uniform(.05,.75,m));sd=np.where(rng.random(m)<.5,1.,-1.);P=seat(ph,sd,rng.uniform(-.003,.004,m));put(P,rng.uniform(.011,.030,m),rng.uniform(.00008,.00017,m),9,.34,.34,1.05,63)
def edge_wisps(mb):
    """前髪の束の縁からほつれる細い毛。縁の1本線(かつらの縁)を消す"""
    rng=np.random.default_rng(107);m=620;ph=rng.uniform(.02,1.40,m);sd=np.where(rng.random(m)<.62,-1.,1.);z=hairline(ph)+rng.normal(.0015,.0030,m);P=np.stack([sd*np.sin(ph)*.082,np.cos(ph)*.088-.012,z],-1);P=surf(P,rng.uniform(.0015,.0085,m),5);n=nrm(grad(P));d=comb_dir(P,None);d=d+rng.normal(0,.20,P.shape)+n*.10;d=nrm(d-n*(d*n).sum(1,keepdims=True)*.8)
    k=11;t=np.linspace(0,1,k)[None,:,None];L=rng.uniform(.012,.040,m)[:,None,None];dr=rng.uniform(.05,.75,m)[:,None,None];w=rng.normal(0,.0014,(m,1,3));Q=P[:,None]+L*d[:,None]*t+A(0,0,-1.)*dr*L*t**2*.62+w*np.sin(np.pi*t*1.6)+n[:,None]*.0015*np.sin(np.pi*t)
    g=sc.head(Q.reshape(-1,3)).reshape(m,k);N_=nrm(FC.grad(sc.head,Q.reshape(-1,3))).reshape(m,k,3);Q=Q+N_*np.maximum(.0006-g,0)[...,None];add_tubes(mb,to_model(Q),(rng.uniform(.00008,.00019,m)[:,None])*np.interp(t[...,0],[0,.15,.7,1],[.6,1,.8,.15]),'princess_hair',3,seed=108,Ns=n@H[:3,:3].T)
def braid_path():
    g=pt(H,GX);return spline(np.array([g+A(-.006,.004,.012),g+A(.010,.002,-.012),A(.092,.046,1.060),A(.112,-.008,1.054),A(.110,-.064,1.014),A(.098,-.098,.950),A(.092,-.112,.880),A(.094,-.118,.800),A(.098,-.124,.735)]),420)
def braid(mb,rng):
    C=braid_path();n=len(C);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];T=path_frame(C);X=np.zeros_like(C);x=nrm(np.cross(T[0],A(0,-1,.2)))
    for i in range(n): x=nrm(x-T[i]*(x@T[i]));X[i]=x
    out=np.where((C[:,1]<.0)[:,None],A(0,-1.,.25),A(.55,.3,.8));out=nrm(gaussian_filter1d(out,28,axis=0));Z=nrm(out-T*(out*T).sum(1,keepdims=True));X=np.cross(T,Z)   # Z=表向き, X=横
    s=l/l[-1];w=np.interp(s,[0,.08,.25,.6,.90,1],[.0125,.0165,.0180,.0160,.0115,.0085]);om=2*np.pi*l/np.interp(s,[0,1],[.062,.050]);end=int(n*.90)
    for q in range(3):
        ph=om+q*2*np.pi/3;a=np.sin(ph);b=np.sin(2*ph);c=C+X*(a*w)[:,None]+Z*(b*w*.50)[:,None];t2=path_frame(c);rs=w*.70;m=100
        u=np.sqrt(rng.random(m));v=rng.uniform(0,2*np.pi,m);e1=nrm(np.cross(t2,Z));e2=np.cross(e1,t2);tw=(l*16)[None]+v[:,None];wob=1+.10*np.sin(l[None]*rng.uniform(60,120,(m,1))+rng.uniform(0,6,(m,1)));rr=(np.where(u>.45,.90+.12*rng.random(m),u))[:,None]*rs[None]*wob
        P=c[None]+(np.cos(tw)*rr*1.0)[...,None]*e1[None]+(np.sin(tw)*rr*.72)[...,None]*e2[None];P=P[:,:end:5];k=P.shape[1];r=np.full((m,k),.00164)*rng.uniform(.6,1.15,(m,1));Ns=nrm((np.cos(tw)*1.0)[...,None]*e1[None]+(np.sin(tw)*1.0)[...,None]*e2[None])[:,:end:5];add_tubes(mb,P,r,'princess_hair',3,.7,seed=70+q,Ns=Ns);mb.tube(c[:end:4],rs[:end:4]*.70,'princess_hair_d',n=8,r=.5)
        fly=rng.choice(m,14,replace=False)   # 編み目から飛び出す短い毛
        for i in fly: j=rng.integers(4,k-12);p=P[i,j:j+9]+(np.linspace(0,1,9)[:,None]**1.6)*(nrm(P[i,j]-c[j*5])*rng.uniform(.004,.011)+rng.normal(0,.002,3));mb.tube(p,.00022*np.linspace(1,.3,9),'princess_hair',n=3,caps=False)
    # 結び目のリボンと毛先
    e=C[end-2];Tt=T[end-2];q=np.linspace(0,2*np.pi,24,endpoint=False)
    for j in range(4): cc=C[end-12+j*5];mb.tube(cc+(X[end]*np.cos(q)[:,None]*.0135+Z[end]*np.sin(q)[:,None]*.0105),.0026,'princess_ribbon',n=6,closed=True)
    for sx in(-1,1):   # 蝶結び
        for k_,(L,hh,zz) in enumerate(((.030,.0125,.006),)):
            a=np.linspace(0,2*np.pi,30);loop=np.stack([sx*L*(.5-.5*np.cos(a)),hh*np.sin(a)*(.45+.55*np.sin(a/2)),0*a],-1);
            for w_ in np.linspace(-.0045,.0045,1): Lp=e+Z[end]*.012+X[end]*loop[:,:1]+Z[end]*(.006*np.sin(a/2))[:,None]-Tt*loop[:,1:2];mb.sweep(Lp,np.array([[-.0006,-.0050],[.0006,-.0050],[.0006,.0050],[-.0006,.0050]]),'princess_ribbon',up=Z[end],smooth=False)
        t=np.linspace(0,1,14)[:,None];mb.sweep(e+Z[end]*.012+X[end]*sx*(.004+.016*t+.004*np.sin(t*5))+Tt*(.055*t)+Z[end]*(.004*np.sin(t*4)),np.array([[-.0055,-.0005],[.0055,-.0005],[.0055,.0005],[-.0055,.0005]]),'princess_ribbon',up=Z[end],smooth=False)
    m=240;u=np.sqrt(rng.random(m))*.0085;v=rng.uniform(0,6.28,m);t=np.linspace(0,1,14);L_=rng.uniform(.040,.066,m)[:,None];bul=1+.55*np.sin(np.pi*np.clip(t*1.15,0,1))-.55*t**2;P=e[None,None]+(X[end]*(np.cos(v)*u)[:,None]+Z[end]*(np.sin(v)*u)[:,None])[:,None]*bul[None,:,None]+Tt*(L_*t)[...,None]+X[end]*(.006*np.sin(t*3+.5)*t)[None,:,None];add_tubes(mb,P,np.full((m,1),.0009)*np.linspace(1,.2,14)[None],'princess_hair',4,.6,seed=77)
def capn(P):
    """頭の形の法線(模型座標)。髪の陰影をひとまとまりに見せる"""
    P=np.asarray(P);return (nrm(grad(P.reshape(-1,3)))@H[:3,:3].T).reshape(P.shape)
def build(mb,n1=1900,n2=1400):
    rng=np.random.default_rng(12);scalp(mb)
    for n,h,r,sd in((n1,.0130,.00100,1),(n2,.0165,.00055,2)):
        P,L=strands(n,rng,h);k=P.shape[1];t=np.linspace(0,1,k);prof=np.interp(t,[0,.06,.25,.8,1],[.25,.7,1,.95,.8]);add_tubes(mb,to_model(P),r*1.12*rng.uniform(.6,1.2,(len(P),1))*prof[None],'princess_hair',3,.65,seed=sd,Ns=capn(P))
    R0=roots(16000,rng);dz=R0[:,2]-hairline(phi_of(R0));ph=phi_of(R0);R0=np.concatenate([R0[(dz<.014)&(ph<1.75)][:1100],R0[(np.abs(R0[:,0]-PART)<.010)&(R0[:,1]>-.05)&(R0[:,2]>.05)][:350]]);yy=rng.uniform(-.055,.082,900);PL=surf(np.stack([PART+rng.normal(0,.0012,900),yy,.02+.085*np.sqrt(np.clip(1-((yy+.012)/.098)**2,0,1))],-1),0.,8);PL=PL[PL[:,2]>hairline(phi_of(PL))-.001];PL[:,0]=np.where(rng.random(len(PL))<.5,PART-.0011,PART+.0011)+rng.normal(0,.0004,len(PL));R0=np.concatenate([R0,PL]);P,L=strands(0,rng,.0085,P=R0,rs=1.4,js=.0062);t=np.linspace(0,1,P.shape[1]);add_tubes(mb,to_model(P),.00052*rng.uniform(.4,1.2,(len(P),1))*np.interp(t,[0,.05,.2,.8,1],[.55,.85,1,.95,.8])[None],'princess_hair',3,.65,seed=3,Ns=capn(P))   # 生え際と分け目を埋める細い房
    # 後れ毛: 耳前と生え際
    def lock(side,root,L,m,sp,cu,seed):
        g=np.random.default_rng(seed);t=np.linspace(0,1,22);c0=A(*root)
        base=c0+np.stack([side*(.0060*np.sin(np.pi*t*.9)+.0100*cu*np.sin(t*7.2+seed)*t),.0070*np.sin(t*3.0)+.0050*cu*np.cos(t*6.8+seed)*t,-L*t],-1);o=g.normal(0,1,(m,3))*[sp,sp,sp*.6];tw=g.uniform(.2,1.,(m,1))
        P=base[None]+o[:,None]*(.5+.9*t[None,:,None]-.55*t[None,:,None]**3)+(np.sin(t[None]*9+g.uniform(0,6,(m,1)))*.0012*t[None])[...,None]*g.normal(0,1,(m,1,3));d=capsdf(P.reshape(-1,3)).reshape(m,-1);gn=nrm(grad(P.reshape(-1,3))).reshape(m,-1,3);P=P+gn*np.maximum(.0022-d,0)[...,None];add_tubes(mb,to_model(P),.00040*g.uniform(.6,1.3,(m,1))*np.interp(np.linspace(0,1,22),[0,.15,.6,1],[.3,1,.8,.2])[None],'princess_hair',3,seed=seed)
    lock(1,(.0650,.0230,.0360),.108,34,.0020,1.0,5);lock(-1,(-.0650,.0230,.0360),.118,40,.0021,1.1,6);lock(-1,(-.0660,.0290,.0330),.074,16,.0014,1.4,8);lock(1,(.0655,.0290,.0330),.066,14,.0014,1.3,9)
    m=420;P=roots(6000,rng);ph=phi_of(P);k=(P[:,2]<hairline(ph)+.0075)&(ph<1.5);P=P[k][:m];gn=nrm(grad(P));d=comb_dir(P,None);d=nrm(d-gn*(d*gn).sum(1,keepdims=True));t=np.linspace(0,1,8)[None,:,None];L=rng.uniform(.010,.026,(len(P),1,1));Q=P[:,None]+d[:,None]*L*t+gn[:,None]*(.0045*np.sin(np.pi*t*.8)*rng.uniform(.3,1.4,(len(P),1,1)))+rng.normal(0,.0016,(len(P),1,3))*t**2;add_tubes(mb,to_model(Q),np.full((len(P),1),.00016)*np.linspace(1,.3,8)[None],'princess_hair',3,seed=15)
    m=120;P=roots(m,rng);gn=nrm(grad(P));P=P+gn*.008;d=comb_dir(P,None);t=np.linspace(0,1,9)[None,:,None];Q=P[:,None]+nrm(d)[:,None]*rng.uniform(.02,.05,(m,1,1))*t+gn[:,None]*.010*np.sin(np.pi*t*.7)*rng.uniform(.2,1.,(m,1,1));add_tubes(mb,to_model(Q),np.full((m,1),.00014)*np.linspace(1,.4,9)[None],'princess_hair',3,seed=16)   # 浮き毛
    baby_hair(mb);edge_wisps(mb);braid(mb,rng)

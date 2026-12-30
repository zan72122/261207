"""髪・眉・睫毛。根元から頭に沿って梳き、後ろで半分を留め、残りを重力で垂らす。房 → 細い房 → 毛 の三段でまとまりを作る。
編み込みの冠、額の両脇の後れ毛、生え際の短い産毛、浮いた毛は別に植える。出力は折れ線（kit.write_curves）で、並び順は乱数。"""
from cloth import *
rng=np.random.default_rng(11); NP=24       # 一本あたりの点の数
d_=np.load(C_+'/head.npz'); HP,HN,HI,HM,E=d_['P'],d_['N'],d_['I'],d_['H'],d_['E']; HR=HM[:3,:3]
h2w=lambda q:np.asarray(q)@HR.T+HM[:3,3]; mm=lambda *a:np.array(a,float)
lerp=lambda u,v,t:u+(v-u)*t
class Field:
    def __init__(s,S): s.S=S; D,lo,h=S; s.g=[(g,lo,h) for g in np.gradient(D,h)]
    def d(s,q): return sample(s.S,q)
    def n(s,q): return nrm(np.stack([sample(g,q) for g in s.g],-1))
def head_field(): return Field(sdf(HP[::2],HN[::2],E+[-.14,-.17,-.24],E+[.14,.17,.07],h=.0035,far=.09))
def cat(P,n):
    """(N,k,3) の通り道を弦長で滑らかに n 点へ"""
    k=P.shape[1]; d=np.maximum(np.linalg.norm(np.diff(P,axis=1),axis=2),1e-6)**.5; T=np.concatenate([np.zeros((len(P),1)),np.cumsum(d,1)],1); u=np.linspace(0,1,n)[None]*T[:,-1:]; j=np.clip((u[...,None]>=T[:,None,:]).sum(-1)-1,0,k-2); ar=np.arange(len(P))[:,None]; Tn=np.zeros_like(P); h=np.diff(T,axis=1)[...,None]; dl=np.diff(P,axis=1)/h; Tn[:,1:-1]=(dl[:,:-1]*h[:,1:]+dl[:,1:]*h[:,:-1])/(h[:,1:]+h[:,:-1]); Tn[:,0]=dl[:,0]; Tn[:,-1]=dl[:,-1]; H=h[ar,j]; t=((u-T[ar,j])[...,None])/H; p0,p1,m0,m1=P[ar,j],P[ar,j+1],Tn[ar,j]*H,Tn[ar,j+1]*H; return (2*t**3-3*t**2+1)*p0+(t**3-2*t**2+t)*m0+(-2*t**3+3*t**2)*p1+(t**3-t**2)*m1
def arc(X): return np.concatenate([np.zeros((len(X),1)),np.cumsum(np.linalg.norm(np.diff(X,axis=1),axis=2),1)],1)
def at(X,s,q):
    """折れ線の束 X（弧長 s）を、弧長 q の点で読む"""
    N,M=s.shape; j=np.clip((q[...,None]>=s[:,None,:]).sum(-1)-1,0,M-2) if M<80 else np.stack([np.clip(np.searchsorted(s[i],q[i],'right')-1,0,M-2) for i in range(N)]); ar=np.arange(N)[:,None]; t=((q-s[ar,j])/np.maximum(s[ar,j+1]-s[ar,j],1e-9)).clip(0,1)[...,None]; return X[ar,j]*(1-t)+X[ar,j+1]*t
def scalp(n,edge=-1.5,rg=rng):
    """頭皮から根元を選ぶ。生え際は乱れさせ、内側へ向かって濃くする"""
    p=(HP-E)*1e3; hl=hairline(p)+3.2*fb(HP,1/.006,2,77)+1.6*fb(HP,1/.0022,1,78); t=HI[(hl[HI]>edge).all(1)]; a,b,c=HP[t[:,0]],HP[t[:,1]],HP[t[:,2]]; w=np.linalg.norm(np.cross(b-a,c-a),axis=1); cm=((a+b+c)/3-E)*1e3; h=hairline(cm); w=w*(.16+.84*ss(-2,8,h))*(d_['ear'][t[:,0]]<.2); dp=np.abs(cm[:,0]-part(cm[:,2])); w=w*(1+(2.0*np.exp(-(dp/9.)**2)+11*np.exp(-(dp/3.4)**2))*ss(-110,-70,cm[:,2])*ss(30,45,cm[:,1]))*ss(.6,1.3,dp); w=w*np.where((cm[:,1]<-15)&(np.abs(cm[:,0])<62)&(cm[:,2]>-70),0,1); i=rg.choice(len(t),n,p=w/w.sum()); u=rg.random((n,2)); f=u.sum(1)>1; u[f]=1-u[f]; return a[i]+(b[i]-a[i])*u[:,:1]+(c[i]-a[i])*u[:,1:],nrm(HN[t[i,0]])
GATH=mm(4,16,-157)                      # 後ろで留める所
def comb(r,nr,F,kind,rg,m=30):
    """頭に沿って梳く。kind 0=後ろで留める毛、1=下ろす毛"""
    p=(r-E)*1e3; N=len(p); x,y,z=p.T; sd=np.where(x>part(z),1,-1.); j=rg.normal(0,1,(N,5)); a=np.clip((y-30)/62,0,1)*(1-.35*ss(30,60,np.abs(x)))
    M1=np.stack([sd*lerp(77,50,a),lerp(24,80,a),lerp(-66,-74,a)],1)+j[:,:3]*[1.2,2.2,2]; M2=np.stack([sd*lerp(58,28,a),lerp(14,50,a),lerp(-132,-143,a)],1)+j[:,2:5]*[2,2.2,1.2]; g=GATH+np.stack([sd*7+5*j[:,0],7*(a-.4)*2+3*j[:,1],3*j[:,2]],1)
    bk=ss(-38,-92,z)[:,None]; M1=M1*(1-bk)+(p*.55+M2*.45)*bk; bk2=ss(-100,-138,z)[:,None]; M2=M2*(1-bk2)+(p*.45+g*.55)*bk2; M1=M1*(1-bk2)+(p*.75+g*.25)*bk2
    nearp=(np.exp(-((x-part(z))/11.)**2)*ss(-50,5,z)*ss(35,60,y))[:,None]; M0=p+(np.stack([sd*9+j[:,0]*1.5,5+0*x,-10+j[:,2]*2],1)); M0=M0*nearp+(p*.72+M1*.28)*(1-nearp)
    A=np.stack([p,M0,M1,M2,g],1)
    n_=nr; dn=nrm(np.stack([sd*.10,-1+0*x,-.30+0*x],1)); D=np.stack([p,p+(n_*.75+dn*.65)*12,p+(n_*.55+dn)*26,p+(n_*.44+dn)*36,p+(n_*.30+dn)*46],1); X=cat(np.where((kind==0)[:,None,None],A,D)*1e-3+E,m); t=np.linspace(0,1,m)[None]
    fr=ss(-60,10,z)[:,None]; hh=.0030+(.0070+.0045*fr+.0015*j[:,3:4])*np.sin(np.pi*np.clip(t,0,1)**.65)*ss(0,.12,t)+.0025*t; pz=(X-E)*1e3; crown=ss(45,90,pz[...,1])*(1-ss(-150,-175,pz[...,2])); hh=hh+.0085*crown*ss(.03,.30,t)
    hh=hh*(1-.80*nearp*(1-ss(.10,.34,t)))+.0006*nearp   # 分け目の際は寝かせ、両側の毛で谷を作らない
    hh=np.where((kind==0)[:,None],hh,(.0026+.016*ss(0,1,t)+.004*np.abs(j[:,3:4])*t))
    for it in range(9):
        X=X+F.n(X)*np.clip(hh-F.d(X),-.010,.010)[...,None]*np.where(t<.02,0,.9)[...,None]
        if it<8: X[:,1:-1]=X[:,1:-1]*.4+.3*(X[:,:-2]+X[:,2:])
    X[:,0]=r-nr*.0006; return X,a,sd,nearp
def cluster(f,n,rg,it=5):
    c=f[rg.choice(len(f),n,replace=False)]
    for _ in range(it): l=KD(c).query(f)[1]; k=np.bincount(l,minlength=n); c=np.where((k>0)[:,None],np.stack([np.bincount(l,f[:,q],n) for q in range(f.shape[1])],1)/np.maximum(k,1)[:,None],c)
    l=KD(c).query(f)[1]; u,l=np.unique(l,return_inverse=True); return l,len(u)
def gmean(X,l,n): k=np.maximum(np.bincount(l,minlength=n),1); return np.stack([np.stack([np.bincount(l,X[:,i,q],n)/k for q in range(X.shape[2])],1) for i in range(X.shape[1])],1)
def lockup(X,l,n,F,t,sq=.42,dome=.0024,rg=rng,hold=0):
    """房へ寄せる：横幅を縮め、芯を盛り上げ、房ごとに高さを変えて重なりを作る"""
    G_=gmean(X,l,n); D=X-G_[l]; Nn=F.n(G_)[l]; h=(D*Nn).sum(-1,keepdims=True); La=D-Nn*h; r2=(La**2).sum(-1); R2=gmean(r2[...,None],l,n)[l][...,0]*2+1e-10; e=ss(.02,.25,t)[None]*(1-hold*(1-ss(.14,.42,t)[None])); z=np.clip(r2/R2,0,1.6); amp=np.minimum(np.sqrt(R2)*.55,dome); up=rg.normal(0,.0011,n)[l][:,None]; return G_[l]+La*(1-sq*e)[...,None]+Nn*(h*(1-.5*e[...,None])+((amp*(.8-z)+up)*e)[...,None]),G_
# ---- 垂れる毛の芯
def world_cols(B):
    lo,hi=(-.62,.40,.35),(.22,1.30,1.20); k=B.P[:,1]>.35; tp=np.load(C_+'/top.npz'); sl=np.load(C_+'/sleeves.npy'); S1=sdf(B.P[k],B.N[k],lo,hi,h=.009,far=.05); parts=[(tp['X'][::3,::3].reshape(-1,3),grid_faces(240,len(range(0,tp['X'].shape[1],3)),True))]; P,I=parts[0]; N=vnormals(P,I); N=N*np.sign((N*(P-P.mean(0))).sum()); Q=[(P,N)]
    for x in sl: P=x[::2,::2]; n,m=P.shape[:2]; P=P.reshape(-1,3); N=vnormals(P,grid_faces(n,m,True)); N=N*np.sign((N*(P-P.mean(0))).sum()); Q.append((P,N))
    sk=np.load(C_+'/skirt.npz')['X'][::4,:120:4]; n,m=sk.shape[:2]; P=sk.reshape(-1,3); N=vnormals(P,grid_faces(n,m,True)); N=N*np.sign(N[:,1].mean()); Q.append((P,N)); return [S1]+[sdf(P,N,lo,hi,h=.009,far=.045) for P,N in Q]
def fall(E0,T0,L,front,cols,rg,M=46,pin=3):
    """房の芯を出口 E0 から長さ L だけ垂らす。front の房は右の鎖骨の前へ回してから落とす"""
    n=len(E0); fw=nrm(mm(.56,0,.83)); lf=nrm(mm(.83,0,-.56)); nk=np.load(G+'/joints.npz')['neck01'][0]; X=np.zeros((n,M,3)); j=rg.normal(0,1,(n,3)); t=np.linspace(0,1,M)
    for i in range(n):
        if front[i]: w=np.stack([E0[i],E0[i]+T0[i]*.02,nk-lf*(.066+.010*j[i,0])-fw*(.020-.012*j[i,1])+mm(0,.050,0),nk-lf*(.080+.016*j[i,0])+fw*(.075+.010*j[i,1])+mm(0,.020,0),nk-lf*(.085+.022*j[i,0])+fw*(.135+.010*j[i,1])+mm(0,-.10,0),nk-lf*(.085+.022*j[i,0])+fw*(.150)+mm(0,-.45,0)])
        else: w=np.stack([E0[i],E0[i]+T0[i]*.02,E0[i]+T0[i]*.025-fw*.030+mm(0,-.05,0),E0[i]-fw*.050+mm(0,-.20,0),E0[i]-fw*.05+mm(0,-.60,0)])
        w=spline(w,200); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(w,axis=0),axis=1))]; X[i]=np.stack([np.interp(t*L[i],s,w[:,c]) for c in range(3)],1)
    im=np.ones((n,M)); im[:,:pin]=0; Lv=np.repeat((L/(M-1))[:,None],M-1,1); return simulate(X,im,np.full((n,M),-1.),Lv,[(S,.006,.25) for S in cols],1.6,dt=1/1500,self_h=.0105,damp=.992,closed=False,stiff=(1e-10,1,3e-7,1),vmax=2.5)
def frames(X,ref):
    """芯に沿う枠：接線・外向き・横"""
    T=nrm(np.gradient(X,axis=1)); n=nrm(ref-T*(ref*T).sum(-1,keepdims=True)); return T,n,np.cross(T,n)
def build(N=9800,NG=300):
    F=head_field(); B=Body(); r,nr=scalp(N); p=(r-E)*1e3; x,y,z=p.T; hl=hairline(p); line=30+4*np.sin(z/17.); kind=np.where((y>line)|((hl<16)&(z>-40)&(y>5)),0,1); X1,a,sd,hold=comb(r,nr,F,kind,rng); m1=X1.shape[1]; t1=np.linspace(0,1,m1)
    l,n=cluster(np.c_[p*[1,1,1],sd*60,kind*80],NG,rng); X1,G1=lockup(X1,l,n,F,t1,hold=hold); l2,n2=cluster(np.c_[p,l*1000],N//9,rng,3); X1,_=lockup(X1,l2,n2,F,t1,.30,.0007,hold=hold)
    k0=np.array([np.bincount(kind[l==i]).argmax() for i in range(n)]); gs=gmean(p[:,None],l,n)[:,0]; Gw=h2w(G1); E0=Gw[:,-1]; T0=nrm(Gw[:,-1]-Gw[:,-4]); gx=gs[:,0]
    front=np.where(k0==1,(gx<-34)|((gx<0)&(rng.random(n)<.35)),rng.random(n)<ss(18,-14,gx+rng.normal(0,14,n))*.62); L=np.where(k0==1,.40,.44)+rng.normal(0,.020,n)-.05*front; np.savez(C_+'/hguide.npz',E0=E0,T0=T0)
    cols=world_cols(B); Y=fall(E0,T0,L,front,cols,rng); Y=gf(Y,1.5,axis=1,mode='nearest'); Y=Y+(E0[:,None]-Y[:,:1]); M=Y.shape[1]; t=np.linspace(0,1,M)[None]; s=t*L[:,None]
    # 肩の上に載って横へはねた房は、いちばん近い素直な房の道へ合わせる
    bad=(Y[:,-1,1]>.80)&(Y[:,-1,0]<-.27); gd=np.where(~bad)[0]
    for i in np.where(bad)[0]: k_=gd[np.argsort(np.linalg.norm(E0[gd]-E0[i],axis=1)+.05*(front[gd]!=front[i]))[rng.integers(0,3)]]; Y[i]=Y[k_]+(E0[i]-E0[k_])*(.12+.88*np.exp(-(t[0]*L[i]/.09)**2))[:,None]; L[i]=L[k_]; front[i]=front[k_]
    print('はねた房を直した数',int(bad.sum())); s=t*L[:,None]
    # 大房：近くの房どうしを束ね、下へ行くほど寄せる。波も大房ごとにそろえる（ばらばらだと綿のように見える）
    lg,ng=cluster(np.c_[Y[:,8]*1e3,Y[:,26]*600,front*90],46,rng); Yg=gmean(Y,lg,ng)[lg]; Y=Y+(Yg-Y)*(.62*ss(.05,.24,s))[...,None]; S1=Field(cols[0]); ref=np.stack([gf(S1.n(Y)[...,c],3,axis=1,mode='nearest') for c in range(3)],-1)+HR@mm(0,0,-.15); T,nn,bb=frames(Yg*.7+Y*.3,ref)
    # ゆるい波：隣り合う房は位相がそろい、少しずつずれる。先へ行くほど大きく巻く
    ph=(rng.uniform(0,2*np.pi,ng)[lg]+rng.normal(0,.20,n)); lam=(.108*rng.uniform(.84,1.18,ng))[lg]*rng.uniform(.985,1.015,n); th=ph[:,None]+2*np.pi*(s+.25*s**2/L[:,None])/lam[:,None]; am=.0135*ss(.03,.16,s)*(.75+.55*t)*(rng.uniform(.75,1.2,ng)[lg]*rng.uniform(.93,1.07,n))[:,None]; Yw=Y+bb*(am*np.sin(th))[...,None]+nn*(am*.62*np.cos(th)+am*.55)[...,None]
    # 毛を芯のまわりに植える：細い房（各 5〜7）ごとに位置と開き具合を変える
    k=np.maximum(np.bincount(l,minlength=n),1); ns=6; sub_=l*ns+rng.integers(0,ns,N); q=rng.random((n*ns,3)); su=np.sqrt(q[:,0])*np.cos(2*np.pi*q[:,1]); sv=np.sqrt(q[:,0])*np.sin(2*np.pi*q[:,1]); rr=np.sqrt(rng.random(N)); an=rng.uniform(0,2*np.pi,N); hu,hv=rr*np.cos(an),rr*np.sin(an); R0=.0036+.0011*np.sqrt(k)[l]*.35; ln=1-.20*rng.random(N)**1.6-.07*rng.random(n*ns)[sub_]; M2=60; tt=np.linspace(0,1,M2)[None]*ln[:,None]; sL=L[l][:,None]*tt; ti=tt*(M-1); i0=np.minimum(ti.astype(int),M-2); f_=(ti-i0)[...,None]; rd=lambda Z:Z[l][np.arange(N)[:,None],i0]*(1-f_)+Z[l][np.arange(N)[:,None],i0+1]*f_
    C0,nn_,bb_=rd(Yw),rd(nn),rd(bb); op=(R0[:,None]*(1.15+.9*np.sin(np.pi*np.clip(tt*1.1,0,1))-.95*ss(.55,1.,tt))); sp=.19+.14*ss(.4,1,tt)*q[:,2][sub_][:,None]; tw=.9*np.sin(sL/.06+ph[l][:,None])*.5; cu=su[sub_][:,None]*np.cos(tw)-sv[sub_][:,None]*np.sin(tw); cv=su[sub_][:,None]*np.sin(tw)+sv[sub_][:,None]*np.cos(tw); subph=rng.normal(0,.24,n*ns)[sub_][:,None]; dw=am[l][np.arange(N)[:,None],i0]*subph
    Xf=C0+bb_*(op*(cu*1.35+hu[:,None]*sp)+dw*np.cos(sL*2*np.pi/.112+ph[l][:,None]))[...,None]+nn_*(op*(cv*.70+hv[:,None]*sp*.7))[...,None]
    W1=h2w(X1); dj=W1[:,-1]-Xf[:,0]; Xf=Xf+dj[:,None]*np.exp(-(sL/.045)**2)[...,None]; X=np.concatenate([W1,Xf[:,1:]],1); X[:,m1-6:m1+8]=gf(X,1.6,axis=1)[:,m1-6:m1+8]
    wv=np.stack([gf(rng.normal(0,1,(N,X.shape[1])),7,axis=1)*3.2 for _ in range(3)],-1); S=arc(X); loose=.00022+.0010*rng.random(N)[:,None]**5; X=X+wv*(loose*ss(.02,.12,S))[...,None]
    for C_i in cols[:2]: # 体と胴衣から押し出す
        FF=Field(C_i); dd=FF.d(X); X=X+FF.n(X)*(np.clip(.0025-dd,0,.02)*ss(.03,.08,S))[...,None]
    # 点の配り直し：頭の上は粗く、波の所は細かく
    S=arc(X); den=np.where(S<.12,.62,1.)*np.where(S<.018,2.0,1); c=np.concatenate([np.zeros((N,1)),np.cumsum((den[:,1:]+den[:,:-1])/2*np.diff(S,axis=1),1)],1); u=np.linspace(0,1,NP)[None]*c[:,-1:]; X=at(X,c,u); tq=np.linspace(0,1,NP)[None]
    rad=rng.uniform(.00016,.00026,N)[:,None]*(.55+.45*ss(0,.06,tq))*(1-.80*ss(.70,1,tq)**1.3); low=np.where(kind==1,1,0)*ss(10,-50,y); face=ss(16,2,hl)*ss(-60,-10,z); Lc=.560+rng.normal(0,.050,n)[l]+rng.normal(0,.034,n*ns)[sub_]+rng.normal(0,.016,N)-.055*low+.055*face; Cc=.089+rng.normal(0,.010,n)[l]+rng.normal(0,.006,N); Hc=69+rng.normal(0,5,n)[l]+rng.normal(0,3,N)-5*low+5*face; print('髪 房',n,'本数',N,'前へ回す房',int(front.sum())); return np.concatenate([X,(rad*np.ones_like(tq))[...,None]],-1),oklch(np.clip(Lc,.36,.78),np.clip(Cc,.05,.14),Hc),F,cols
def braid(F,sd,nh=104):
    """こめかみから後ろへ回る編み込み。三つの束を頭の面に沿って編む"""
    P=np.array([[sd*46+3,60,4],[sd*63,52,-18],[sd*75,43,-55],[sd*74,34,-95],[sd*54,25,-134],[sd*22,18,-156],[GATH[0]+sd*2,14,-158]])*1e-3+E; C=spline(P,240)
    for _ in range(6): C=C+F.n(C)*(.0125-F.d(C))[:,None]*.9; C[1:-1]=.5*C[1:-1]+.25*(C[:-2]+C[2:])
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; L=s[-1]; T=nrm(np.gradient(C,axis=0)); n=gf(F.n(C),6,axis=0); n=nrm(n-T*(n*T).sum(1)[:,None]); b=np.cross(T,n); M=96; out=[]; t=np.linspace(0,1,M); q=t*L; I=lambda A:np.stack([np.interp(q,s,A[:,c]) for c in range(3)],1); c_,n_,b_=I(C),nrm(I(n)),nrm(I(b)); w=ss(-.02,.30,t)*(1-.45*ss(.80,1,t)); lam=.044
    for k in range(3):
        th=2*np.pi*q/lam+k*2*np.pi/3; A=.0083*w; Bz=.0042*w; la,de=A*np.sin(th),Bz*np.sin(2*th); sl=np.arctan2(np.cos(th)*A*2*np.pi/lam,1.); r0=.0056*w+.0006
        for h in range(nh):
            rr=.62+.42*rng.random()**.6; a=rng.uniform(0,2*np.pi); u,v=rr*np.cos(a),rr*np.sin(a); tw=th*.5+k; cu=u*np.cos(tw)-v*np.sin(tw); cv=u*np.sin(tw)+v*np.cos(tw); X=c_+b_*(la+cu*r0*np.cos(sl)*1.10)[:,None]+n_*(de+cv*r0*.92)[:,None]+np.stack([gf(rng.normal(0,1,M),7) for _ in range(3)],1)*.0006*w[:,None]; out.append(X)
    X=np.stack(out); roots=HP[(np.abs(hairline((HP-E)*1e3)-5)<5)&((HP-E)[:,0]*sd>.020)&((HP-E)[:,1]>.030)&((HP-E)[:,2]>-.04)]; o=X[:,0]; j=KD(roots).query(o+rng.normal(0,.007,o.shape))[1]; rt=roots[j]; sL=arc(X); X=X+(rt-o)[:,None]*np.exp(-(sL/.020)**2)[...,None]; X=h2w(X)
    half=M//2; a_,b2=X[:,:half+3],X[:,half-3:]; X=np.concatenate([a_,b2]); S=arc(X); X=at(X,S,np.linspace(0,1,NP)[None]*S[:,-1:]); tq=np.linspace(0,1,NP)[None]; rad=rng.uniform(.00016,.00023,len(X))[:,None]*np.ones_like(tq); kk=np.tile(np.repeat(np.arange(3),nh),2); N=len(X); C=oklch(np.clip(.60+rng.normal(0,.045,N),.4,.78),.092+rng.normal(0,.007,N),70+rng.normal(0,4,N)); return np.concatenate([X,rad[...,None]],-1),C,(h2w(C if False else c_),n_@HR.T,b_@HR.T)
def tendrils(F,cols):
    """顔まわりの後れ毛：額の両脇から頬の外側へ流れて、ゆるく巻いて落ちる束"""
    p=(HP-E)*1e3; hl=hairline(p); out=[];col=[]
    # (側, 生え際の方位, 長さ, 本数, 巻きの半径, 外へ張り出す量)
    spec=[(-1,15,.200,70,.0070,24),(-1,24,.255,85,.0085,17),(-1,40,.300,80,.0105,10),(1,14,.165,55,.0065,20),(1,27,.215,70,.0080,13),(1,46,.260,60,.0095,8)]; M=70; Y=np.zeros((len(spec),M,3)); im=np.ones((len(spec),M)); roots=[]
    for q,(sd,az,L,n,am,ot) in enumerate(spec):
        a=np.degrees(np.arctan2((p[:,0]-0)*sd,p[:,2]+78)); i=np.argmin(np.abs(a-az)*1.5+np.abs(hl-4)); roots.append(i); r=p[i]; ay=ot/24.
        w=np.stack([r,r+mm(sd*7,8+5*ay,5),r+mm(sd*(17+ot*.3),7,1),mm(sd*(max(abs(r[0])+20,58+ot*.55)),r[1]-24,min(r[2]-6,-8)),mm(sd*(72+ot*.28),r[1]-66,-24),mm(sd*(74+ot*.10),r[1]-130,-30),mm(sd*70,r[1]-330,-30)])*1e-3+E; w=h2w(spline(w,300)); g_=mm(0,-1.,0); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(w,axis=0),axis=1))]; Y[q]=np.stack([np.interp(np.linspace(0,L,M),s,w[:,c]) for c in range(3)],1); im[q,:int(M*.105/L)]=0
    Lv=np.array([[x[2]/(M-1)]*(M-1) for x in spec]); Y=simulate(Y,im,np.full((len(spec),M),-1.),Lv,[(S,.007,.3) for S in cols],1.0,dt=1/1500,self_h=0,damp=.99,closed=False,stiff=(1e-10,1,2e-7,1)); Y=gf(Y,1.5,axis=1,mode='nearest')
    for q,(sd,az,L,n,am,ot) in enumerate(spec):
        C=Y[q]; m=60; t=np.linspace(0,1,M); T,nn,bb=[x[0] for x in frames(C[None],np.broadcast_to(HR@mm(0,0,1.),(1,M,3)))]; s=t*L; dp=p-p[roots[q]]; c=np.where((p[:,0]*sd>0)&(hl>1)&(hl<13)&(np.linalg.norm(dp*[1,1,.8],axis=1)<13))[0]; ri=rng.choice(c,n); w0=h2w(HP[ri]); wl=.082*rng.uniform(.9,1.1); ph0=rng.uniform(0,6.28); A=ph0+rng.normal(0,.24,(n,1))+2*np.pi*s[None]/wl*(1+.35*t[None]); g=am*ss(.05,.17,s)[None]*(.55+.75*t[None])*rng.normal(1,.12,(n,1)); W=.0062*(ss(-.02,.05,s)*(1-.72*ss(.35,1,t)))[None]; ns=5; sb=rng.integers(0,ns,n); ou,ov=rng.normal(0,.6,ns)[sb]+rng.normal(0,.34,n),rng.normal(0,.45,ns)[sb]+rng.normal(0,.30,n); X=C[None]+bb*(np.cos(A)*g+ou[:,None]*W)[...,None]+nn*(np.sin(A)*g*sd+ov[:,None]*W*.8)[...,None]; X=X+(w0-X[:,0])[:,None]*np.exp(-(s/.030)**2)[None,:,None]; X=X+np.stack([gf(rng.normal(0,1,(n,M)),7,axis=1)*3 for _ in range(3)],-1)*(.0009*ss(.03,.12,s))[None,:,None]
        wH=(X-HM[:3,3])@HR; X=X+(F.n(wH)*np.clip(.0022-F.d(wH),0,.01)[...,None]*ss(.006,.02,s)[None,:,None])@HR.T; S=arc(X); ct=rng.uniform(.74,1,n)[:,None]; X=at(X,S,np.linspace(0,1,NP)[None]*S[:,-1:]*ct); tq=np.linspace(0,1,NP)[None]; out.append(np.concatenate([X,(rng.uniform(.00012,.00020,n)[:,None]*(.6+.4*ss(0,.08,tq))*(1-.8*ss(.6,1,tq)**1.2))[...,None]],-1)); col.append(oklch(np.clip(.665+rng.normal(0,.04,n),.5,.8),.100+rng.normal(0,.007,n),68+rng.normal(0,4,n)))
    return np.concatenate(out),np.concatenate(col)
def fine(F,H,nb=950,nf=800,m=12):
    """産毛：生え際に沿って寝る短い毛。浮き毛：梳いた毛から外れて弧を描く毛"""
    p=(HP-E)*1e3; hl=hairline(p)+2.0*fb(HP,1/.006,2,77); c=np.where((np.abs(hl-.5)<4.5)&(p[:,2]>-75)&(p[:,1]>-22)&(d_['ear']<.2))[0]; i=rng.choice(c,nb); r,n=HP[i],HN[i]; q=p[i]; sd=np.where(q[:,0]>part(q[:,2]),1,-1.); up=ss(10,50,q[:,1])[:,None]; dr=np.stack([sd*(.55+.5*rng.random(nb)),rng.normal(.10,.45,nb),-.35+rng.normal(0,.3,nb)],1)*up+np.stack([sd*.15+rng.normal(0,.25,nb),-1+0*sd,-.35+rng.normal(0,.35,nb)],1)*(1-up); dr=nrm(dr-n*(dr*n).sum(1)[:,None]); L=rng.uniform(.007,.024,nb)*(1+.5*(1-up[:,0])); t=np.linspace(0,1,m); g=np.cross(n,dr)*rng.normal(0,.55,nb)[:,None]; X=r[:,None]+dr[:,None]*(L[:,None]*t)[...,None]+g[:,None]*(L[:,None]*t**2)[...,None]; 
    lift=(.0004+.0036*np.sin(np.pi*np.clip(t,0,1)*.8)[None]*rng.random(nb)[:,None])*(L/.02)[:,None]
    for _ in range(3): X=X+F.n(X)*(lift-F.d(X))[...,None]*(t>0)[None,:,None]
    X=h2w(X); rad=rng.uniform(.000045,.000075,nb)[:,None]*(1-.75*t[None]**1.5); A=np.concatenate([X,rad[...,None]],-1); Ca=oklch(np.clip(.66+rng.normal(0,.04,nb),.5,.8),.078+rng.normal(0,.008,nb),70+rng.normal(0,4,nb))
    # 分け目の短い毛：両側へ低く寝る
    np_=1500; dp=np.abs(p[:,0]-part(p[:,2])); c=np.where((dp>.15)&(dp<3.2)&(p[:,1]>38)&(p[:,2]>-105)&(hairline(p)>1))[0]; i=rng.choice(c,np_); r,n=HP[i],HN[i]; sd=np.sign(p[i,0]-part(p[i,2])); dr=np.stack([sd*(.9+.2*rng.random(np_)),rng.normal(0,.1,np_),-.75+rng.normal(0,.35,np_)],1); dr=nrm(dr-n*(dr*n).sum(1)[:,None]); L=rng.uniform(.012,.030,np_); X=r[:,None]+dr[:,None]*(L[:,None]*t)[...,None]; lift=(.0004+.0021*np.sin(np.pi*t*.85)[None]*rng.random(np_)[:,None])
    for _ in range(3): X=X+F.n(X)*(lift-F.d(X))[...,None]*(t>0)[None,:,None]
    A=np.concatenate([A,np.concatenate([h2w(X),(rng.uniform(.00009,.00016,np_)[:,None]*(1-.7*t[None]**1.5))[...,None]],-1)]); Ca=np.concatenate([Ca,oklch(np.clip(.58+rng.normal(0,.04,np_),.45,.72),.087+rng.normal(0,.008,np_),69+rng.normal(0,4,np_))])
    k=rng.integers(0,len(H),nf); S=arc(H[k][...,:3]); Lh=S[:,-1]; st=rng.uniform(.05,.72,nf)*Lh; ln=rng.uniform(.05,.15,nf); q=st[:,None]+ln[:,None]*t[None]; X=at(H[k][...,:3],S,np.minimum(q,Lh[:,None])); T=nrm(np.gradient(X,axis=1)); wH=(X-HM[:3,3])@HR; o=F.n(wH)@HR.T; o=nrm(o[:,:1]+rng.normal(0,.45,(nf,1,3))+[0,.25,0]); X=X+o*(ln[:,None]*t**1.6*rng.uniform(.10,.42,nf)[:,None])[...,None]+np.stack([gf(rng.normal(0,1,(nf,m)),2.6,axis=1)*2 for _ in range(3)],-1)*(.0040*t)[None,:,None]; X=np.where((q>Lh[:,None])[...,None],X+0,X); rad=rng.uniform(.000045,.00009,nf)[:,None]*(1-.7*t[None]**2); Bf=np.concatenate([X,rad[...,None]],-1); Cb=oklch(np.clip(.68+rng.normal(0,.05,nf),.5,.82),.090+rng.normal(0,.008,nf),68+rng.normal(0,5,nf)); return np.concatenate([A,Bf]),np.concatenate([Ca,Cb])
def brows(n=820,m=8):
    p=(HP-E)*1e3; fm=(p[:,2]>-25)&(p[:,1]>-5)&(p[:,1]<45); kd=KD(p[fm][:,:2]); Pf,Nf=HP[fm],HN[fm]; out=[]
    for sx in (1,-1):
        t=rng.random(n)**.85; w=np.interp(t,[0,.12,.55,1],[2.9,4.2,3.3,.8]); v=rng.uniform(-1,1,n); cx=np.interp(t,[0,.35,.68,1],[12.5,25,38.5,50.]); cy=np.interp(t,np.linspace(0,1,9),gf(np.interp(np.linspace(0,1,9),[0,.35,.66,1],[17.6,21.6,23.6,18.8]),.6)); ang=np.radians(np.interp(t,[0,.15,.6,1],[64,30,2,-27])-v*16+rng.normal(0,8,n)); l=np.interp(t,[0,.2,.7,1],[4.6,6.8,6.4,4.2])*rng.uniform(.7,1.15,n); s=np.linspace(0,1,m); X=np.zeros((n,m,4))
        for k in range(m): a=ang-np.radians(22)*s[k]; x=cx+np.cos(ang-.2*s[k])*l*s[k]; y=cy+v*w+np.sin(a)*l*s[k]; i=kd.query(np.stack([sx*x,y],1))[1]; X[:,k,:3]=Pf[i]+Nf[i]*(.00012+.0009*np.sin(s[k]*2.6)*rng.uniform(.6,1.2,(n,1)))
        X[...,:3]=gf(X[...,:3],.9,axis=1); X[...,3]=.000076*(1-.70*s**2); out.append(X)
    X=np.concatenate(out); X[...,:3]=h2w(X[...,:3]); N=len(X); return X,oklch(np.clip(.485+rng.normal(0,.035,N),.38,.6),.062+0*rng.random(N),58+rng.normal(0,4,N))
def lashes(m=8):
    """上は外ほど長く反る。下は短く疎ら。二、三本ずつ先が寄る"""
    out=[]
    for sd,sx in (('l',1),('r',-1)):
        L=d_['lid'+sd]; c=d_['c'+sd]; nb=len(L)
        for up,n,ln in ((1,130,11.2),(0,46,4.4)):
            cl=rng.normal(0,.10,n//3+1)
            for k in range(n):
                t=(k+rng.uniform(.1,.9))/n; a=(t*.90+.05)*np.pi*(1 if up else -1); f=(a+np.pi)/(2*np.pi)*nb-.5; i=int(np.floor(f))%nb; p=L[i]*(1-f%1)+L[(i+1)%nb]*(f%1); o=nrm((p-c)*[1,1,0]); l_=ln*1e-3*(.50+.62*np.sin(np.pi*min(1,t*.62+.36)) if up else .8)*rng.uniform(.82,1.1); fan=np.array([sx*(.75*(1-t)-.42*t)+cl[k//3]+(k%3-1)*-.06,0,0]); d0=nrm(np.array([0,-.30 if up else -.35,1.])+fan*.8+np.array([0,o[1]*.25,0])+rng.normal(0,.05,3)); d1=nrm(np.array([0,.95 if up else -.55,.55])+fan*.9); s=np.linspace(0,1,m); q=[p+np.array([0,0,.0002])]
                for j in range(1,m): q.append(q[-1]+nrm(d0*(1-s[j])**1.2+d1*s[j]**.9)*l_/(m-1))
                out.append(np.c_[np.array(q),(.000120 if up else .000062)*(1-.80*s**1.5)])
    X=np.stack(out); X[...,:3]=h2w(X[...,:3]); return X,np.broadcast_to(oklch(.24,.030,45),(len(X),3))
def shuffle(X,C): i=np.random.default_rng(5).permutation(len(X)); return X[i],np.asarray(C)[i]
if __name__=='__main__':
    t=time.time(); X,C,F,cols=build(); b=[braid(F,s) for s in (1,-1)]; np.savez(C_+'/braid.npz',**{f'{n}{i}':b[i][2][k] for i in (0,1) for k,n in enumerate(('c','n','b'))}); T,Ct=tendrils(F,cols); A,Ca=np.concatenate([X,b[0][0],b[1][0],T]),np.concatenate([C,b[0][1],b[1][1],Ct]); np.save(C_+'/hair_falls.npy',X[:,::4]); write_curves('hair.crv',*shuffle(A,Ca)); f,cf=fine(F,np.concatenate([X,T])); write_curves('hair_fine.crv',*shuffle(f,cf)); e1,c1=brows(); e2,c2=lashes(); write_curves('brow_lash.crv',*shuffle(np.concatenate([e1,e2]),np.concatenate([c1,c2]))); print('hair',A.shape,'fine',f.shape,'brow/lash',len(e1),len(e2),'点の総数',A.shape[0]*NP+f.shape[0]*12+(len(e1)+len(e2))*8,'%.1fs'%(time.time()-t))

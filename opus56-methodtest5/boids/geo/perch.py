"""手に止まるムクドリ：翼をたたみ、体を起こし、指をつかむ。原点=足場の上端、上 +y、向き +z、指の軸は x。
   頂点の属性: P, N, L=たたむ前の体の座標（羽の柄に使う）, U=(根→先, 幅方向, 番号, 材), H=(頭の重み, 尾の重み, 呼吸, 翼)"""
import sys,os;sys.path.insert(0,os.path.dirname(__file__));import bird as b;from bird import *
b.RX=RX*np.interp(Z,[-.06,-.03,.0,.03,.06,.09],[1,1.10,1.16,1.13,1.04,1.]);b.RY=RY*np.interp(Z,[-.06,-.03,.0,.03,.06,.09],[1,1.10,1.18,1.18,1.06,1.])
m=Mesh(P=3,N=3,J=4,U=4);b.body(m,64,56,0);b.beak(m,0);nb=sum(len(x) for x in m.V['P']) if hasattr(m,'V') else None
rxw=PI([-.140,-.115,-.095,-.075,-.055,-.030,-.012,.006,.022,.036,.050],[.0045,.0055,.0070,.0090,.0135,.0190,.0236,.0262,.0252,.0216,.0170]);ryw=PI([-.140,-.115,-.095,-.075,-.055,-.030,-.012,.006,.022,.036,.050],[.0030,.0036,.0050,.0070,.0105,.0172,.0226,.0252,.0244,.0212,.0170]);ycw=PI([-.140,-.095,-.056,-.030,-.012,.006,.022,.036,.050],[.0030,.0036,.0040,.0010,-.0015,-.0022,-.0015,.0008,.0040])
def surf(z,th,o):t=np.radians(th);return np.stack([(rxw(z)+o)*np.sin(t),ycw(z)+(ryw(z)+o)*np.cos(t),z],-1)
def lay(z0,t0,z1,t1,w,o0,o1,num,mat,seg=10,asym=.4,curve=0.):
    """体の側面に沿わせた羽一枚。(z,角度) の線を体の曲面へ写す"""
    t=np.linspace(0,1,seg+1);x=np.array([-1.,-.5,0,.5,1.]);prof=np.maximum(ss(-.12,.20,t)*(1-np.clip((t-.70)/.30,0,1)**2.6),.02);wl=np.where(x<0,asym*2,(1-asym)*2)*w*.5
    zc=z0+(z1-z0)*t;tc=t0+(t1-t0)*t+curve*np.sin(np.pi*t);rad=(rxw(zc)+ryw(zc))*.5+.004;Tg=np.stack([z1-z0+0*t,(np.radians(t1-t0)*rad)],1);Tg/=np.linalg.norm(Tg,axis=1,keepdims=True);Q=np.stack([-Tg[:,1],Tg[:,0]],1)
    zz=zc[:,None]+Q[:,:1]*(x*wl)*prof[:,None];tt=tc[:,None]+np.degrees(Q[:,1:]*(x*wl)*prof[:,None]/rad[:,None]);oo=(o0+(o1-o0)*t)[:,None]+w*.008*(1-x**2)-w*.030*x;P=surf(zz,tt,oo).reshape(-1,3);k=5;F=grid(k,seg+1);N=normals(P,F);c=np.stack([0*P[:,0],ycw(P[:,2]),P[:,2]],1)
    if ((P-c)*N).sum()<0:F=F[:,::-1];N=-N
    N=nrm(N*.55+nrm(P-c)*.45)
    return P,F,N,np.stack([np.repeat(t,k),np.tile(x,seg+1),np.full(k*(seg+1),num),np.full(k*(seg+1),8 if mat==WING else 9)],1)
W_=[]
for i in range(8):q=i/7;W_.append((.004-.010*q,104-16*q,-.108+.052*(1-q)**1.25*1.0-.0*q,58-18*q,.0095,.0012+.0002*i,.0014+.00022*i,i,WING,14,.30)) # 初列：下から順に、先は尾の上で重なる
for i in range(8):q=i/7;W_.append((.012-.008*q,100-56*q,-.036-.022*q,82-52*q,.0120,.0028+.0002*i,.0030+.0003*i,9+i,WING,11,.40))
for i in range(3):W_.append((.008-.004*i,50-14*i,-.044+.010*i,36-10*i,.0145,.0050+.0004*i,.0056+.0005*i,18+i,WING,10,.45))
for i in range(11):q=i/10;W_.append((.026+.002*q,112-78*q,.000-.004*q,104-70*q,.0112,.0036+.00016*i,.0046+.00020*i,30+i,COVERT,8,.44))
for i in range(10):q=i/9;W_.append((.034,110-74*q,.0165-.002*q,106-70*q,.0100,.0050+.00012*i,.0060+.00016*i,50+i,COVERT,7,.46))
for r in range(2):
    for i in range(9):q=(i+.5*r)/8.5;W_.append((.0405-.006*r,108-70*q,.0275-.006*r,105-68*q,.0092,.0056+.0003*r+.00010*i,.0070+.0002*r+.00012*i,70+i+10*r,COVERT,6,.48))
def wings(t):
    for a in W_:P,F,N,U=lay(*a);t.add(P,F,N=N,U=U,J=(0,0,0,0))
nb=len(m.done()[0]['P']);flipx(m,wings)
HACK=7;by=lambda z:PI(b.Z,b.YC)(z);bx_=PI(b.Z,b.RX);by_=PI(b.Z,b.RY)
def hackle(z,th,L,w,o0,o1,num,rng,mant=0.):
    # 細い小羽：(z,角度) の面の上を尾の方へ。根は埋め、先だけ浮かす
    t=np.linspace(0,1,5);x=np.array([-1.,0,1.]);pf=np.array([.55,.95,1.,.72,.10]);dth=rng.normal()*7;zc=z-L*t;o=(o0+(o1-o0)*t**1.3)[:,None]+w*.10*(1-np.abs(x));rad=(bx_(zc)+by_(zc))*.5+mant;tt=th+dth*t[:,None]+np.degrees(x*w*.5*pf[:,None]/rad[:,None]);rr=np.radians(tt);zz=np.repeat(zc[:,None],3,1);oo=o+mant
    P=np.stack([(bx_(zz)+oo)*np.sin(rr),by(zz)+(by_(zz)*np.where(np.cos(rr)<0,1.04,.96)+oo)*np.cos(rr),zz],-1).reshape(-1,3);F=grid(3,5);N=normals(P,F);c=np.stack([0*P[:,0],by(P[:,2]),P[:,2]*1.0],1);S_=nrm(P-c)
    if (S_*N).sum()<0:F=F[:,::-1];N=-N
    return P,F,nrm(N*.45+S_*.55),np.stack([np.repeat(t,3),np.tile(x,5),np.full(15,num),np.full(15,HACK)],1)
rg=np.random.default_rng(8);cnt=0
for zi,z_ in enumerate(np.r_[np.arange(.0795,.064,-.0021),np.arange(.064,-.048,-.0029)]):# 首から尾へ、瓦のように半分ずらして
    R_=float(bx_(z_));L_=np.interp(z_,[-.05,-.02,.01,.04,.064,.08],[.0150,.0140,.0112,.0088,.0062,.0040]);w_=np.interp(z_,[-.05,0,.04,.064,.08],[.0056,.0050,.0036,.0024,.0017]);nn=max(6,int(2*np.pi*R_/(w_*.74)))
    for j in range(nn):
        th=(j+.5*(zi%2)+rg.normal()*.16)/nn*360-180;ab=abs(th)
        if ab<96 and z_<.030 and z_>-.040:continue  # 翼の下は省く
        P,F,N,U=hackle(z_+rg.normal()*.0005,th,L_*rg.uniform(.85,1.15),w_*rg.uniform(.85,1.12),-.0002,(.0010+.0004*rg.random())*np.interp(z_,[.05,.08],[1,.45]),rg.random(),rg);m.add(P,F,N=N,U=U,J=(0,0,0,0));cnt+=1
for zi,z_ in enumerate(np.arange(.046,-.004,-.0036)):# 背と肩：翼の付け根にかぶさる
    lim=np.interp(z_,[-.004,.02,.046],[26,58,84]);w_=np.interp(z_,[0,.046],[.0062,.0042]);nn=int(2*lim/np.degrees(w_*.70/(float(bx_(z_))+.006)))
    for j in range(nn+1):
        th=-lim+2*lim*(j+.5*(zi%2))/nn+rg.normal()*2;P,F,N,U=hackle(z_+rg.normal()*.0006,th,np.interp(z_,[0,.046],[.0150,.0108])*rg.uniform(.85,1.15),w_*rg.uniform(.9,1.1),.0016,.0034+.0005*rg.random(),rg.random(),rg,np.interp(z_,[-.004,.018,.034,.046],[.0052,.0050,.0032,.0002]));m.add(P,F,N=N,U=U,J=(0,0,0,0));cnt+=1
print('小羽',cnt);nw=len(m.done()[0]['P'])
# 尾：閉じて重なる
for i in range(12):
    q=(i-5.5)/5.5;r=np.array([q*.0040,.0036+.0022*(1-abs(q)),-.050]);a=q*.045;tip=r+np.array([np.sin(a),-.03,-np.cos(a)])*(.0660-.002*(1-abs(q)));b.feather(m,r,tip,.0115,UPN,(0,0,0,1),q,TAIL,seg=8,camb=.10,asym=.36 if q<0 else .64)
for i in range(5):
    q=(i-2)/2
    for s in(1,-1):r=np.array([q*.0055,.0038+s*.0052,-.036]);tip=r+np.array([q*.003,-s*.0036,-.038]);b.feather(m,r,tip,.0125,UPN*s,(0,0,0,1),q,COVERT,seg=6,camb=.25,asym=.5)
V,F=m.done();ey=V['U'][:,3]==EYE;ec=np.array([.0108,.0100,.0725]);V['P'][ey]=(V['P'][ey]-ec*np.sign(V['P'][ey][:,:1])*[1,0,0]-ec*[0,1,1])*1.28+ec*np.sign(V['P'][ey][:,:1])*[1.03,0,0]+ec*[0,1,1];P,N,L=V['P'].copy(),V['N'].copy(),V['P'].copy();n0=len(P)
# 首を折る：体は起き、頭は前を向く
PITCH=np.radians(50);g=np.linspace(.0,.10,60);NK=np.radians(46);an=lambda z:NK*ss(.018,.064,z);cz=np.concatenate([[0],np.cumsum(np.cos(an((g[1:]+g[:-1])/2))*np.diff(g))]);cy=np.concatenate([[0],np.cumsum(-np.sin(an((g[1:]+g[:-1])/2))*np.diff(g))])
z=P[:,2];a=np.where(z>0,an(np.clip(z,0,.10)),0);z0=np.where(z>0,np.interp(np.clip(z,0,.1),g,cz)+np.maximum(z-.1,0)*np.cos(NK),z);y0=np.where(z>0,np.interp(np.clip(z,0,.1),g,cy)-np.maximum(z-.1,0)*np.sin(NK),0);yq=P[:,1];P=np.stack([P[:,0],y0+yq*np.cos(a),z0+yq*np.sin(a)],1);ny,nz=N[:,1],N[:,2];N=np.stack([N[:,0],ny*np.cos(a)-nz*np.sin(a),nz*np.cos(a)+ny*np.sin(a)],1)
c,s=np.cos(PITCH),np.sin(PITCH);rot=lambda A:np.stack([A[:,0],A[:,1]*c+A[:,2]*s,A[:,2]*c-A[:,1]*s],1);OFF=np.array([0,.0445,.004]);P=rot(P)+OFF;N=rot(N)
hw=np.where((np.arange(n0)<nb)|(V['U'][:,3]==HACK),ss(.036,.060,L[:,2]),0);tw=V['J'][:,3]*ss(-.045,-.075,L[:,2]);br=np.exp(-((L[:,2]-.012)/.030)**2)*(np.arange(n0)<nw)*(L[:,2]<.06);wi=((np.arange(n0)>=nb)&(np.arange(n0)<nw))*1.;hk=V['U'][:,3]==HACK;H=np.stack([hw,tw,br,wi],1);U=V['U']
# 足：すねは羽の中から足場へ、指は足場を巻く
R0=.0080;leg=Mesh(P=3,N=3,U=4)
def tb(Q,r,k=8):p,f,n=tube(np.asarray(Q),np.asarray(r),k);leg.add(p,f,N=n,U=[0,0,0,LEG])
for s_ in(-1,1):
    x=s_*.0095;tb([[x*.95,.0300,-.0090],[x,.0200,-.0088],[x,.0100,-.0050],[x,.0016,-.0004]],[.0030,.0017,.0013,.0015])
    P_,F_,N_=ball(1,12,9);leg.add(P_*[.0072,.0120,.0085]+[x*.92,.0330,-.0060],F_,N=nrm(N_/np.array([.0072,.0120,.0085])),U=[.4,1.,0,BODY])
    for k,(dx,a1) in enumerate([(-.0052,100),(0,118),(.0052,100),(.0,-96)]):
        t=np.linspace(0,1,8);ang=np.radians(a1*t);r=R0+.0011;Q=np.stack([x+dx*np.minimum(t*1.6,1),(r)*np.cos(ang)-R0,r*np.sin(ang)],1);tb(Q,np.linspace(.0012,.0009,8),7);tb([Q[-1],Q[-1]+[0,-.0018*np.sign(1)*.5,(-.0016 if a1>0 else .0016)],Q[-1]+[0,-.0018,(-.0040 if a1>0 else .0040)]],[.0008,.0005,.0001],5)
VL,FL=leg.done();F=np.concatenate([F,FL+n0]);P=np.concatenate([P,VL['P']]);N=np.concatenate([N,VL['N']]);U=np.concatenate([U,VL['U']]);L=np.concatenate([L,VL['P']*0+[0,-.02,0]]);H=np.concatenate([H,np.zeros((len(VL['P']),4))])
out=sys.argv[1] if len(sys.argv)>1 else 'work/perch.bin';piv=rot(np.array([[0,.004,.040]]))[0]+OFF
A=dict(p=(P,'f4'),n=(np.c_[np.round(N*127),0*N[:,0]],'i1'),l=(L,'f4'),u=(U,'f4'),h=(np.round(H*255),'u1'),i=(F.reshape(-1),'u4'));print('止まる鳥',len(P),len(F),'高さ',np.ptp(P[:,1]).round(3),'長さ',np.ptp(P,axis=0).round(3),round(save(out,A,dict(pivot=piv.tolist(),r=R0))/1e3),'KB')

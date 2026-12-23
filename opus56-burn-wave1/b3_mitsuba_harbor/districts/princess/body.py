"""P1 体: 姿勢の骨格、手、髪、衣装(布の計算)、毛皮、冠、ブーツ。模型座標=両足中心が原点、-Y が前、+X が姫の左"""
import numpy as np, sys, os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import sc, face as FC
from core.mb import *
from core import sdf as SD, native as nt, streetsurf as SS
from scipy.interpolate import RectBivariateSpline, interp1d
from scipy.ndimage import gaussian_filter1d, gaussian_filter, map_coordinates
A=lambda *v:np.array(v,float)
PX,PY=.62,0.;Z0=float(SS.base(PX,PY));SINK=.035;W0=trans(PX,PY,Z0-SINK)   # 靴が雪に沈むぶん下げる
SLOPE=float((SS.T.street_z(-.4)-SS.T.street_z(.4))/.8)   # 坂: -Y へ登る勾配
gz=lambda y:-SLOPE*y
# ---- 姿勢
PIV=A(0,-.030,1.119);HL=A(0,.012,-.050);HROT=rotz(-17)@rotx(1.5)@roty(3.5)
H=trans(*PIV)@HROT@trans(*(-HL))@FC.FL             # 頭部局所(x,f,z) → 模型
def SDs(t): t=np.clip(t,0,1);return t*t*(3-2*t)
NECK0=A(0,.012,1.015)
SHR,ELR,WRR=A(-.114,.006,.982),A(-.172,.004,.800),A(-.158,-.168,.868)
SHL,ELL_,WRL=A(.114,.006,.982),A(.196,.040,.802),A(.250,-.085,.730)
# 足: 左=前(着地)、右=後ろ(蹴り出し)
FTL=dict(c=A(.052,-.165,gz(-.165)),pitch=1.,yaw=4.);FTR=dict(c=A(-.050,.215,gz(.215)),pitch=-33.,yaw=-5.)
HIPL,HIPR=A(.062,.0,.70),A(-.062,.0,.70)
# ---------------- 汎用: 細い管の一括生成
def tubes(P,r,m=3,flat=1.,up=(0,0,1),phase=0.):
    """P:(n,k,3) r:(n,k) → V,F,N,UV。先端は細く閉じる"""
    P=np.asarray(P,float);n,k=P.shape[:2];T=np.gradient(P,axis=1);T/=np.linalg.norm(T,axis=-1,keepdims=True)+1e-12;u0=np.broadcast_to(np.asarray(up,float),(n,3)).copy();X=np.cross(T[:,0],u0);bad=np.linalg.norm(X,axis=1)<.1;X[bad]=np.cross(T[bad,0],[1.,0,.1]);X=nrm(X);Xs=np.zeros_like(P)
    for i in range(k): X=nrm(X-T[:,i]*(X*T[:,i]).sum(-1,keepdims=True));Xs[:,i]=X
    Ys=np.cross(Xs,T);a=np.arange(m)*2*np.pi/m+phase;c,s=np.cos(a),np.sin(a)*flat;N=Xs[:,:,None]*c[None,None,:,None]+Ys[:,:,None]*(np.sin(a)/max(flat,.2))[None,None,:,None];V=P[:,:,None]+(Xs[:,:,None]*c[None,None,:,None]+Ys[:,:,None]*s[None,None,:,None])*np.asarray(r)[...,None,None]
    L=np.concatenate([np.zeros((n,1)),np.cumsum(np.linalg.norm(np.diff(P,axis=1),axis=-1),1)],1);UV=np.stack(np.broadcast_arrays(L[:,:,None],(np.arange(m)*2*np.pi/m)[None,None]*np.asarray(r).max(1)[:,None,None]),-1)
    i=np.arange(n*k*m).reshape(n,k,m);j=np.roll(i,-1,2);q=np.stack([i[:,:-1],j[:,:-1],j[:,1:],i[:,1:]],-1).reshape(-1,4);F=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);id_=np.repeat(np.arange(n),(k-1)*m);R=np.concatenate([id_,id_])
    V=V.reshape(-1,3);N=nrm(N.reshape(-1,3));fn=np.einsum('ij,ij->i',np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),N[F].sum(1))
    if (fn<0).mean()>.5: F=F[:,::-1]
    return V,F,N,UV.reshape(-1,2),R
def add_tubes(mb,P,r,mat,m=3,flat=1.,up=(0,0,1),rnd=None,seed=0,Ns=None,**k):
    """Ns: 毛の生えている面の法線 (n,3)|(n,k,3)。毛の法線をこれに寄せ、細い円筒ごとに半分が暗く沈むのを防ぐ(毛どうしの多重散乱の近似)"""
    if len(P)==0: return
    V,F,N,UV,R=tubes(P,r,m,flat,up,**k)
    if Ns is not None: Ns=np.asarray(Ns,float);Ns=Ns[:,None] if Ns.ndim==2 else Ns;n_,k_=np.shape(P)[:2];N=nrm(.45*N+.85*np.broadcast_to(Ns[:,:,None],(n_,k_,m,3)).reshape(-1,3))
    rr=np.random.default_rng(seed).random(len(P)) if rnd is None else np.asarray(rnd);mb.raw(V,F,mat,uv=UV,N=N,r=rr[R].astype(np.float32))
def fur(mb,P,N,comb,L,r=.00050,mat='princess_fur',seed=0,k=3,curl=.25,spread=.34):
    """根元 P・法線 N・寝かせる向き comb・長さ L の短毛"""
    rng=np.random.default_rng(seed);n=len(P);d0=nrm(N+rng.normal(0,spread*.55,(n,3)));cl=nt.fbm(P,38.,2,seed=seed+3)[:,None]*np.cross(N,comb)*.5+nt.fbm(P,55.,2,seed=seed+4)[:,None]*comb*.4
    d1=nrm(comb*(.9+curl)+cl+N*.35+rng.normal(0,spread*.5,(n,3)));L=np.broadcast_to(L,(n,))*rng.uniform(.65,1.15,n);t=np.linspace(0,1,k)[None,:,None];Q=P[:,None]+L[:,None,None]*(d0[:,None]*(t-.42*t*t)+d1[:,None]*(.62*t*t))
    add_tubes(mb,Q,r*rng.uniform(.75,1.25,n)[:,None]*np.linspace(1,.18,k)[None],mat,3,seed=seed,Ns=N)
def path_frame(C):
    T=nrm(np.gradient(C,axis=0));return T
def fur_tube(mb,C,rad,L,n,seed=0,base='princess_furbase',mat='princess_fur',closed=False,comb_along=.4,gravity=.55,r=.00055,arc=None,squash=None,upv=None):
    """中心線 C に沿う毛皮の縁取り(芯の管+短毛)。arc=(中心角の向きベクトル(n,3), 半幅rad) で片側だけに生やす"""
    rng=np.random.default_rng(seed);C=np.asarray(C,float);rad=np.broadcast_to(np.asarray(rad,float),(len(C),));mb.tube(C,rad*.96,base,n=10,closed=closed,r=.5)
    T=path_frame(C) if not closed else nrm(np.roll(C,-1,0)-np.roll(C,1,0));l=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]);s=rng.random(n)*l[-1];f=lambda Q:np.stack([np.interp(s,l,Q[:,i]) for i in range(3)],-1)
    c=f(C);t=nrm(f(T));a=rng.uniform(0,2*np.pi,n);x=nrm(np.cross(t,[.13,.31,.94]));y=np.cross(t,x);N=x*np.cos(a)[:,None]+y*np.sin(a)[:,None];R=np.interp(s,l,rad);g=np.array([0,0,-1.]);g=g-N*(N@g)[:,None]
    fur(mb,c+N*R[:,None]*.95,N,t*comb_along*np.where(rng.random(n)<.5,1,-.3)[:,None]+g*gravity,L,r,mat,seed)
# ---------------- 手
FING=dict(index=((-.0215,.0660,.0),(.0325,.0205,.0165),(.0077,.0070,.0062,.0050)),middle=((-.0072,.0690,.0012),(.0355,.0235,.0175),(.0079,.0072,.0063,.0051)),ring=((.0072,.0660,.0005),(.0325,.0215,.0168),(.0075,.0068,.0060,.0049)),pinky=((.0205,.0590,-.0012),(.0255,.0165,.0150),(.0066,.0059,.0053,.0044)))
def finger(base,seg,flex,abd):
    """局所(+y=指先側, +z=手の甲)。flex: 各関節の屈曲角(度)、abd: 開き(度)"""
    P=[A(*base)];a=np.radians(abd);f=0.;side=A(np.sin(a),np.cos(a),0);D=[]
    for l,x in zip(seg,flex): f+=np.radians(x);d=side*np.cos(f)+A(0,0,-1)*np.sin(f);D.append(d);P.append(P[-1]+d*l)
    return np.array(P),np.array(D),side,f
def hand(pose):
    """pose: {指: (flex3, abd)}, thumb: (P 4点)。戻り Sculpt と 爪リスト"""
    S=sc.Sculpt();nails=[]
    S.ell((0,.006,-.001),(.0185,.020,.0125),.008);S.box((0,.036,-.0015),(.0270,.0310,.0098),.0092,.014);S.ell((-.004,.058,-.0005),(.0275,.0150,.0090),.012)
    S.ell((-.0165,.030,-.0070),(.0125,.0230,.0095),.012);S.ell((.0170,.028,-.0065),(.0095,.0230,.0085),.012)   # 母指球・小指球
    for k,(b,seg,rad) in FING.items():
        fl,ab=pose[k];P,D_,side,f=finger(b,seg,fl,ab);S.cap(A(b[0]*.55,.028,-.0005),P[0],.0070,rad[0]*1.02,.010)
        S.q[-1][2]=.010;F=sc.Sculpt()
        for i in range(3): S.cap(P[i],P[i+1],rad[i],rad[i+1],.0030 if i else .0065)
        d=D_[2];dn=np.cross(np.cross(d,A(0,0,1)),d) if abs(d[2])<.97 else -side*np.sign(-d[2]);x=nrm(np.cross(d,A(0,0,1))) if abs(d[2])<.97 else A(1,0,0);x=nrm(np.cross(side,A(0,0,1)));dn=nrm(np.cross(x,d));dn=dn if dn@ (A(0,0,1)*np.cos(f)+side*np.sin(f))>0 else -dn
        c=P[3]-d*rad[3]*.55+dn*rad[3]*.80;nails.append((c,x,d,dn,rad[3]*.72,rad[3]*1.02))
    T,trad=pose['thumb'],(.0118,.0088,.0074,.0058);T=np.asarray(T,float)
    for i in range(3): S.cap(T[i],T[i+1],trad[i],trad[i+1],.009 if i==0 else .0035)
    d=nrm(T[3]-T[2]);dn=nrm(np.asarray(pose['thumb_n'],float));dn=nrm(dn-d*(d@dn));nails.append((T[3]-d*.0030+dn*.0047,np.cross(d,dn),d,dn,.0046,.0064))
    for c,x,d,dn,a,b in nails: S.ell(c,(a,b,.0011),.0007,R=np.stack([x,d,dn],-1))
    # 腱と指の付け根のくぼみ
    for i,k in enumerate(FING): b=FING[k][0];S.bump((b[0],b[1]-.002,.0092),(.0052,.0060,.004),.0011)
    for x in(-.0143,0.,.0140): S.bump((x,.066,.0085),(.0024,.0060,.005),-.0012)
    # 手首
    S.cap(A(0,-.055,.0005),A(0,.006,.0),.0170,.0165,.010);return S,nails
def hand_mesh(mb,S,nails,M,mirror=False,res=.00135):
    lo,hi=(-.06,-.045,-.085),(.055,.15,.035);V,F,N=SD.mesh(S,lo,hi,res,chunk=32);C=V[F].mean(1);k=C[:,1]>-.040;F=F[k];C=C[k]
    red=np.zeros(len(F))
    for c,x,d,dn,a,b in nails: red=np.maximum(red,np.exp(-(((C-c)**2).sum(1))/.0085**2))
    for q in FING.values(): red=np.maximum(red,.75*np.exp(-(((C-A(*q[0])-A(0,0,.006))**2).sum(1))/.0075**2))
    R=np.clip(.14+.42*red+.05*nt.fbm(C,150.,3,seed=2),0,1);m=np.full(len(F),'princess_skin',object)
    for c,x,d,dn,a,b in nails:
        q=C-c;u,v,w=q@x/a,q@d/b,q@dn;k=(u*u+v*v<1.0)&(w>-.0007)&(w<.003);m[k]='princess_nail';R[k]=np.where(v[k]>.80,.02,.42)
    if np.linalg.det(M[:3,:3])<0: F=F[:,::-1]
    A_=np.linalg.inv(M[:3,:3]).T;FC.addmat(mb,xf(V,M),F,nrm(N@A_.T),m,R)
def hand_frame(w,fwd,dors): y=nrm(fwd);z=nrm(np.asarray(dors,float)-y*(y@np.asarray(dors,float)));return frame(w,np.cross(y,z),y,z)
GRIP=dict(index=((58,82,42),-3),middle=((62,84,44),0),ring=((64,84,44),3),pinky=((62,80,42),7),thumb=[(-.0185,.014,-.006),(-.0330,.040,-.0170),(-.0270,.0610,-.0260),(-.0130,.0720,-.0330)],thumb_n=(-.6,.55,.55))
GRIP_C=A(0,.0735,-.0205)      # 握りの軸の中心(手局所)
PINCH=dict(index=((38,42,22),-3),middle=((50,46,26),0),ring=((42,44,24),4),pinky=((26,36,20),9),thumb=[(-.0185,.014,-.006),(-.0320,.040,-.0190),(-.0290,.0640,-.0300),(-.0215,.0820,-.0390)],thumb_n=(-.75,.2,.6))
FRR=hand_frame(WRR,A(.02,-.90,.22),A(.05,.28,1.));FRL=hand_frame(WRL,A(.10,-.72,-.50),A(.55,-.35,.75))
FRL[:3,0]*=-1   # 左手は鏡像(右手形を x 反転して置く)
def pt(M,p): return M[:3,:3]@np.asarray(p,float)+M[:3,3]
PINCH_P=pt(FRL,A(.0,0,0)+A(-.0185,.0880,-.0405)*A(1,1,1))
GRIP_P=pt(FRR,GRIP_C)
def arms(mb):
    """袖(布の皺つき)と毛皮の袖口"""
    for s,S,E,W,M in((-1,SHR,ELR,WRR,FRR),(1,SHL,ELL_,WRL,FRL)):
        w=W+(E-W)*.10;P=spline(np.array([S+A(0,0,.012),S+(E-S)*.5+A(s*.006,.004,0),E+A(s*.004,.006,-.004),E+(W-E)*.5+A(0,0,.002),w]),70);t=np.linspace(0,1,70);r=np.interp(t,[0,.15,.5,.62,.85,1],[.040,.038,.032,.032,.029,.033])
        n=56;T=path_frame(P);X=nrm(np.cross(T,A(0,0,1)+0*T));Y=np.cross(X,T);a=np.linspace(0,2*np.pi,n+1);Q=P[:,None]+0
        cr=np.exp(-((t-.55)/.13)**2)[:,None];ph=(t*70*.5)[:,None];wr=.0028*np.sin(ph*2.1+1.6*np.cos(a)[None]+.8*np.sin(2*a))*cr*(1-.5*np.cos(a))+.0016*nt.fbm(np.stack(np.broadcast_arrays(np.cos(a)[None]*.03,np.sin(a)[None]*.03,(t*.35)[:,None]),-1),45.,3,seed=4+s)
        R=r[:,None]+wr;V=P[:,None]+X[:,None]*(np.cos(a)[None]*R)[...,None]+Y[:,None]*(np.sin(a)[None]*R)[...,None];mb.grid(V[::-1] if True else V,'princess_dress',wrapv=True)
        c=W+(E-W)*.06;d=nrm(W-E);x=nrm(np.cross(d,A(0,0,1)));y=np.cross(x,d);q=np.linspace(0,2*np.pi,40,endpoint=False);ring=c+.0235*(np.cos(q)[:,None]*x+np.sin(q)[:,None]*y);fur_tube(mb,ring,.0125,.0125,2600,seed=31+s,closed=True,comb_along=.2,gravity=.5,r=.00065)
def legs_caps():
    c=[]
    for h,f in((HIPL,FTL),(HIPR,FTR)):
        a=f['c']+A(0,.03,.075);k=.5*(h+a)+A(0,-.075 if f is FTL else -.035,.0);c+=[np.r_[h,.072,k,.052],np.r_[k,.052,a,.045]]
    return c
def boots(mb):
    for f,s in((FTL,1),(FTR,-1)):
        S=sc.Sculpt();S.ell((0,-.045,.030),(.0345,.062,.0290),.012);S.ell((s*-.004,-.088,.024),(.0310,.030,.0210),.014);S.ell((0,.040,.034),(.0285,.032,.0340),.016);S.cap((0,.034,.045),(0,.030,.170),.0320,.0400,.022);S.bump((0,-.012,.062),(.03,.020,.02),.004)
        for z in(.075,.092,.112): S.bump((0,.030,z),(.06,.06,.0035),-.0016)
        S.box((0,-.028,-.012),(.06,.13,.0125),.001,.001,op=1);M=trans(*(f['c']-A(0,0,.012 if f is FTL else .004)))@rotz(f['yaw'])@rotx(-np.degrees(np.arctan(SLOPE)))@(trans(0,-.085,0)@rotx(-f['pitch'])@trans(0,.085,0) if f['pitch']<0 else trans(0,.05,0)@rotx(-f['pitch'])@trans(0,-.05,0))
        V,F,N=SD.mesh(S,(-.06,-.14,-.004),(.06,.09,.19),.0032,chunk=32);C=V[F].mean(1);F=F[C[:,2]>.0012];mb.raw(xf(V,M),F,'princess_leather',N=N@M[:3,:3].T,r=.5)
        t=np.linspace(0,2*np.pi,60,endpoint=False);w=lambda y:np.interp(y,[-.125,-.10,-.06,-.01,.03,.075],[.012,.028,.036,.030,.029,.018]);y=-.028-.098*np.cos(t);p=np.stack([np.sign(np.sin(t))*w(y)*np.abs(np.sin(t))**.5,y],-1);mb.extrude(p[::-1] if True else p,.011,'princess_sole',M=M@trans(0,0,-.004))
        mb.box((0,.050,-.004),(.052,.050,.014),'princess_sole',M=M,bevel=.003)
        q=np.linspace(0,2*np.pi,36,endpoint=False);ring=xf(np.stack([.043*np.cos(q),.030+.043*np.sin(q),0*q+.172],-1),M);fur_tube(mb,ring,.013,.013,1200,seed=41+s,closed=True,r=.0009)
        # 靴ひもと銀の留め具
        for i,z in enumerate((.052,.066,.080)): a=np.linspace(-1.1,1.1,12);R=.0355+.0;mb.tube(xf(np.stack([R*np.sin(a),.030-R*np.cos(a)-.004,z+.006*np.cos(a*2)*0+0*a],-1),M),.0016,'princess_ribbon',n=5)
# ---------------- ドレス
def bodice(mb):
    z=A(.780,.800,.830,.870,.910,.950,.980,1.000,1.016,1.026);rx=A(.0960,.0945,.0965,.1025,.1090,.1150,.1170,.1100,.088,.066);ry=A(.0790,.0775,.0790,.0840,.0880,.0890,.0830,.0740,.063,.054);cy=A(.0,.0,-.001,-.003,-.004,-.002,.001,.004,.006,.006);Z=np.linspace(z[0],z[-1],80);n=160;a=np.linspace(0,2*np.pi,n+1);f=lambda q:interp1d(z,q,kind='cubic')(Z)[:,None]
    P=np.stack(np.broadcast_arrays(f(rx)*np.cos(a),f(cy)+f(ry)*np.sin(a),Z[:,None]),-1);w=.0007*np.sin(26*a+3*np.sin(3*a))[None]*np.clip((.86-Z)/.07,0,1)[:,None]+.0010*nt.fbm(P,30.,3,seed=8);d=P-np.stack([0*Z,interp1d(z,cy)(Z),Z],-1)[:,None];P=P+nrm(d)*w[...,None];mb.grid(P.transpose(1,0,2),'princess_dress',wrapu=True)
    front=lambda x,zz:A(x,float(np.interp(zz,z,cy)-np.interp(zz,z,ry)*np.sqrt(max(1-(x/np.interp(zz,z,rx))**2,0))),zz)
    # 前立て: 銀糸の編み上げ・真珠のボタン・刺繍の雪花
    for sx in(-1,1):
        L=np.array([front(sx*(.016+.020*t),.805+.185*t) for t in np.linspace(0,1,40)])+A(0,-.0012,0);mb.tube(L,.0013,'princess_thread',n=5);mb.tube(L+A(sx*.0045,.0006,0),.0009,'princess_thread',n=5)
    for i in range(7):
        t=(i+.5)/7;zz=.812+.165*t;mb.sphere(front(0,zz)+A(0,-.0022,0),.0036,'princess_silver',12,8)
        for sx in(-1,1): q=np.linspace(0,1,8);a0,b0=front(0,zz),front(sx*(.015+.020*t),zz+.007);mb.tube(np.array([a0*(1-u)+b0*u+A(0,-.0022-.0010*np.sin(np.pi*u),0) for u in q]),.0009,'princess_thread',n=4)
    # 帯(サッシュ)と背中のリボン
    a=np.linspace(0,2*np.pi,121)
    for j,(zz,rr) in enumerate(((.806,.0030),(.797,.0040),(.788,.0040),(.779,.0030))): mb.tube(np.stack([(.0955+rr)*np.cos(a[:-1]),(.0785+rr)*np.sin(a[:-1]),zz+.0012*np.sin(5*a[:-1]+j)],-1),A(.0062)*1.,'princess_ribbon',n=8,closed=True)
    mb.sphere((0,-.0890,.7925),(.011,.0050,.011),'princess_silver',20,10)
    return front
def bell(z):  # パニエの張り(半径)
    t=np.clip((.79-z)/.70,0,1);return .098+.040*SDs(t/.16)+.185*t**.80
SK_L=.668
def skirt(steps=300):
    a,b=288,76;j=np.linspace(0,1,b);Lt=SK_L;th=np.arange(a)*2*np.pi/a;zz=.785-(Lt-.03)*j**1.02*.93
    rng=np.random.default_rng(5);ph=np.cumsum(1+.35*nt.fbm(np.stack([np.cos(th)*1.3,np.sin(th)*1.3],-1),1.4,2,seed=3));ph=ph/ph[-1]*2*np.pi*21
    cw=1.02;ch=2.95;Lu=np.repeat((cw+(ch-cw)*j**.9)[None]/a,a,0);R=bell(zz)+.012;amp=np.zeros(b)
    for q in range(b):   # 襞の振幅: 周長が型紙の長さに合うよう解く
        lo,hi=0,.06
        for _ in range(24):
            m=(lo+hi)/2;r=R[q]+m*np.sin(ph);P=np.stack([r*np.cos(th),r*np.sin(th)],-1);l=np.linalg.norm(np.roll(P,-1,0)-P,axis=1).sum();lo,hi=(m,hi) if l<Lu[0,q]*a*.985 else (lo,m)
        amp[q]=lo
    amp=np.minimum(amp,.004+.045*j**.6);amp=gaussian_filter1d(amp,2);r=R[None]+amp[None]*np.sin(ph[:,None]+.5*np.sin(j*2.2)[None]);r[:,0]=1.
    X=np.stack([r*np.cos(th)[:,None],r*np.sin(th)[:,None],np.broadcast_to(zz,(a,b))],-1);X[:,0]=np.stack([.0965*np.cos(th),.0795*np.sin(th),0*th+.788],-1);X[:,1]=np.stack([.101*np.cos(th),.084*np.sin(th),0*th+.783],-1);X[...,1]+=.038*(j**1.4)[None]
    Lv=np.full((a,b),Lt/(b-1))*(1+.13*(.5+.5*np.sin(th))**1.5)[:,None];W=np.ones((a,b));W[:,:2]=0
    # つまむ手: 左前の布を手元へ引き上げる
    ang=np.arctan2(PINCH_P[1]*.9,PINCH_P[0]);ic=int(round((ang%(2*np.pi))/(2*np.pi)*a));jc=int(.40*b);ids=[];tg=[]
    for di in range(-4,5):
        for dj in range(-1,2): ids.append(((ic+di)%a)*b+jc+dj);tg.append(PINCH_P+A(.0016*di*.7,.0016*di,-.006*dj)+A(.0025*np.sin(di*2.1),0,0))
    nz=60;z0,dz=.02,.79/59;Zt=z0+dz*np.arange(nz);ax=np.stack([0*Zt,.040*np.clip((.78-Zt)/.7,0,1)**1.3],-1);tb=np.repeat((bell(Zt)*.955)[:,None],128,1);tt=np.arange(128)*2*np.pi/128;pp=np.interp(tt,np.r_[th,2*np.pi],np.r_[ph,ph[0]+2*np.pi*21]);tb=tb+((.004+.030*np.clip((.76-Zt)/.70,0,1)**.8)[:,None]*np.maximum(np.sin(pp)*(.8+.3*np.sin(3*tt+1)),-.4)[None])*(Zt<.77)[:,None]
    X=sc.cloth(X,W,Lu,Lv,True,steps,12,.010,wind=(.7,.8,.0),drag=1.2,damp=.03,kbend=.22,thick=.0075,caps=legs_caps(),table=(z0,dz,ax,tb),eps=.004,pins=(ids,tg),ramp=int(steps*.35),ground=(.052,0,-SLOPE),fr=.35);return X,ax,(z0,dz)
def upsample(X,ku,kv,wrap):
    a,b=X.shape[:2];pad=6 if wrap else 0;Y=np.concatenate([X[-pad:],X,X[:pad+1]]) if wrap else X;u=np.arange(-pad,a+pad+1) if wrap else np.arange(a);v=np.arange(b);U=np.linspace(0,a if wrap else a-1,(a if wrap else a-1)*ku+1);Vv=np.linspace(0,b-1,(b-1)*kv+1);return np.stack([RectBivariateSpline(u,v,Y[...,c],s=0)(U,Vv) for c in range(3)],-1)
def grid_normals(G,wrap):
    du=np.gradient(G,axis=0);dv=np.gradient(G,axis=1)
    if wrap: du[0]=du[-1]=(G[1]-G[-2])/2
    return nrm(np.cross(du,dv))
class Surf:
    """布の面上の写像 (周方向メートル, 丈方向メートル)→位置・法線"""
    def __init__(s,G,wrap): s.G=G;s.N=grid_normals(G,wrap);s.n=G.shape[:2]
    def __call__(s,u,v,off=0.):   # u,v ∈[0,1]
        c=[np.asarray(u)*(s.n[0]-1),np.asarray(v)*(s.n[1]-1)];P=np.stack([map_coordinates(s.G[...,k],c,order=1,mode='nearest') for k in range(3)],-1);N=nrm(np.stack([map_coordinates(s.N[...,k],c,order=1,mode='nearest') for k in range(3)],-1));return P+N*np.asarray(off)[...,None] if np.ndim(off) else P+N*off
def flake(r,seed):
    """雪の結晶の刺繍: 6回対称の枝 → 折れ線のリスト(2D)"""
    rng=np.random.default_rng(seed);L=[];br=sorted(rng.uniform(.28,.88,rng.integers(2,5)));ln=rng.uniform(.18,.42,len(br))*(1.15-np.array(br));tip=rng.random()<.5
    for k in range(6):
        a=k*np.pi/3;R=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]]);S=[np.array([[0,0],[r,0]])]
        for q,l in zip(br,ln):
            for s in(1,-1): S.append(r*np.array([[q,0],[q+l*.5,s*l*.866]]))
        if tip: S+= [r*np.array([[.9,0],[1.0,.10*s],[1.06,0]]) for s in(1,-1)]
        L+=[x@R.T for x in S]
    h=rng.uniform(.14,.26)*r;a=np.arange(7)*np.pi/3;L.append(np.stack([h*np.cos(a),h*np.sin(a)],-1));return L
def embroider(mb,S,wu,hv,lines,mat='princess_thread',rad=.0009,off=.0015,step=.004):
    """2D折れ線(メートル)を布面へ写し、細い立体の糸として縫い付ける。wu(v)=その丈での周長m, hv=丈m"""
    B={}
    for L in lines:
        L=np.asarray(L,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))];k=max(3,int(np.ceil(d[-1]/step))+1);t=np.linspace(0,d[-1],k);x=np.interp(t,d,L[:,0]);y=np.interp(t,d,L[:,1]);P=S((x/wu(y))%1. if S.wrap else np.clip(x/wu(y),0,1),np.clip(y/hv,0,1),off);B.setdefault(k,[]).append(P)
    for k,v in B.items(): add_tubes(mb,np.array(v),np.full((len(v),k),rad),mat,3,seed=k)

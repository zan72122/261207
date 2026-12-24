"""石の部材(欄干の柱・手すり子・手すり)と氷柱の根元。幅・高さ・間隔は前の版と同じで、断面の曲線・縁の摩耗・欠けだけを作る"""
import numpy as np
from core.mb import *
from core import snow as S, native as nt
S_='street_stone'
def arc(c,r,a0,a1,n):
    a=np.radians(np.linspace(a0,a1,n));r=np.broadcast_to(r,(2,));return [(c[0]+r[0]*np.cos(t),c[1]+r[1]*np.sin(t)) for t in a]
def rbox(m,c,size,b,k=3,mat=S_,r=0.,caps='+-'):
    """角を半径 b で丸めた直方体(法線は解析値なので面は平らに見える)"""
    c=np.asarray(c,float);h=np.asarray(size,float)/2;e=np.linspace(0,np.pi/2,k+1);z=np.concatenate([-h[2]+b*(1-np.sin(e[::-1])),h[2]-b*(1-np.sin(e))]);q=np.concatenate([b*np.cos(e[::-1]),b*np.cos(e)]);sg=np.concatenate([-np.sin(e[::-1]),np.sin(e)])
    P=[];N=[]
    for i in range(4):
        cx,cy=[(1,1),(-1,1),(-1,-1),(1,-1)][i];cx,cy=cx*(h[0]-b),cy*(h[1]-b)
        for t in np.linspace(i*np.pi/2,(i+1)*np.pi/2,k+1): P.append(np.stack([cx+q*np.cos(t),cy+q*np.sin(t),z],-1));cs=np.sqrt(np.clip(1-sg**2,0,1));N.append(np.stack([cs*np.cos(t),cs*np.sin(t),sg],-1))
    P=np.array(P);N=np.array(N);P=np.concatenate([P,P[:1]]);N=np.concatenate([N,N[:1]]);a,bb=P.shape[:2];i=np.arange(a*bb).reshape(a,bb);f=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4);F=np.concatenate([f[:,[0,1,2]],f[:,[0,2,3]]]);V=P.reshape(-1,3)+c
    ar=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1);m.raw(V,F[ar>1e-13],mat,N=N.reshape(-1,3),r=r)
    if '+' in caps: m.poly(np.array([P[j*(k+1),-1] for j in range(4)])+c,mat,r=r)
    if '-' in caps: m.poly(np.array([P[j*(k+1),0] for j in range(4)])[::-1]+c,mat,r=r)
    return m
def wear(V,N,seed,amp,f=9.):
    """縁や面のゆるい不ぞろい(手彫りと風化)。法線の向きに ±amp"""
    q=V.reshape(-1,3);n=nt.fbm(q,f,3,seed=seed).reshape(V.shape[:-1]);return V+N*(amp*n)[...,None]
def chip(V,c,rho,d,out,seed):
    """欠け: 中心 c、半径 rho の範囲を外向き out の逆へ d だけ、不ぞろいな底でくぼませる"""
    w=np.linalg.norm(V-np.asarray(c,float),axis=-1)/rho;n=nt.fbm(V.reshape(-1,3),55.,2,seed=seed).reshape(w.shape);k=np.clip(1-(w*(1+.35*n))**2,0,1)**.45;return V-nrm(np.asarray(out,float))*(d*k*(1+.25*n))[...,None]
def baluster():
    """手すり子の断面 (r,z)。下から: 玉縁・段・くぼみ・胴のふくらみ・細い首・玉縁・首・皿形。段の所だけ点を重ねて角を残す"""
    p=[(.052,.293),(.056,.293)]+arc((.056,.3065),(.0125,.0135),-90,90,7)+[(.052,.320)]                                      # 台座の上の玉縁
    p+=[(.052,.320),(.052,.325),(.052,.325)]+arc((.055,.337),(.0135,.0115),252,122,6)+[(.0505,.3485),(.0505,.3485),(.0505,.353),(.0505,.353)]   # 段・くぼみ・段
    q=spline(np.array([(.0415,.3535),(.0425,.368),(.052,.405),(.0665,.448),(.0775,.497),(.0800,.540),(.0755,.592),(.0640,.654),(.0510,.716),(.0410,.772),(.0350,.815),(.0335,.8315)]),20);p+=[tuple(x) for x in q]   # 胴
    p+=[(.0335,.8315),(.036,.8315)]+arc((.036,.8415),(.0095,.0100),-90,90,7)+[(.0345,.8515)]                                       # 首の玉縁
    p+=[(.0345,.8515)]+arc((.0445,.8665),(.0105,.0145),238,128,5)+[(.0375,.8785),(.0375,.8785),(.041,.8785)]                        # 首のくぼみ・段
    p+=arc((.041,.8965),(.0225,.0180),-90,0,7)+[(.0635,.8965),(.0635,.9035),(.0635,.9035),(.052,.9035)];return np.array(p)             # 皿形・縁
def turned(m,prof,n,M,r,seed,chips=(),amp=.0007):
    t=np.linspace(0,2*np.pi,n+1);V=np.stack([np.outer(np.cos(t),prof[:,0]),np.outer(np.sin(t),prof[:,0]),np.broadcast_to(prof[:,1],(n+1,len(prof)))],-1);V[-1]=V[0];N=V*[1,1,0];N=N/np.maximum(np.linalg.norm(N,axis=-1,keepdims=True),1e-9)
    V=wear(V+[seed*3.1,0,0],N,seed,amp,14.)-[seed*3.1,0,0]
    for c,rho,d,o in chips: V=chip(V,c,rho,d,o,seed)
    V[-1]=V[0];L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(prof,axis=0),axis=1))]);UV=np.stack([np.broadcast_to((t*prof[:,0].max())[:,None],V.shape[:2]),np.broadcast_to(L,V.shape[:2])],-1);m._grid(V,UV,S_,M,True,r,wrap=True)
def beam(m,sec,L,r,seed,nseg,amp=.0012,chips=()):
    """断面 sec (x,z) 反時計回り、点を重ねた所は角。Y 方向へ長さ L。縁の不ぞろいは曲がりの強い所ほど大きい"""
    sec=np.asarray(sec,float);sec=np.concatenate([sec,sec[:1]]);y=np.linspace(-L/2,L/2,nseg+1);k=len(sec);V=np.stack([np.broadcast_to(sec[:,0],(nseg+1,k)),np.broadcast_to(y[:,None],(nseg+1,k)),np.broadcast_to(sec[:,1],(nseg+1,k))],-1).copy()
    d=np.roll(sec[:-1],-1,0)-np.roll(sec[:-1],1,0);_,iu,iv=np.unique(sec[:-1].round(6),axis=0,return_index=True,return_inverse=True);iv=iv.ravel();dn=np.stack([np.bincount(iv,d[:,j])[iv] for j in(0,1)],-1);n=nrm(np.stack([dn[:,1],0*dn[:,0],-dn[:,0]],-1)+1e-12);n=np.concatenate([n,n[:1]]);V=wear(V,np.broadcast_to(n,V.shape),seed,amp,16.)
    for c,rho,dd,o in chips: V=chip(V,c,rho,dd,o,seed)
    W=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(sec,axis=0),axis=1))]);UV=np.stack([np.broadcast_to(W,V.shape[:2]),np.broadcast_to(y[:,None],V.shape[:2])],-1);m._grid(V,UV,S_,I4(),True,r,wrapv=True)
    for e,o in((0,1),(-1,-1)): m.poly(V[e,:-1][::o],S_,r=r)
def rail_sec():
    """上の手すりの断面。外寸は前と同じ 幅.40 高さ .95-1.11。下から: 受けの石(幅.28)・平らな下面・丸い角・細い段・丸い肩"""
    R=[(.125,.95)]+arc((.125,.965),.015,-90,0,4)+[(.14,1.),(.14,1.)]+arc((.180,1.020),.020,-90,0,5)+[(.200,1.045),(.200,1.045),(.194,1.047),(.194,1.047)]+arc((.166,1.076),(.034,.034),-22,90,8)
    return np.array(R+[(-x,z) for x,z in R[::-1]])
def slab_sec():
    R=[(.195,.11)]+arc((.198,.122),.012,-90,0,3)+[(.21,.205)]+arc((.180,.220),.030,0,90,6);return np.array(R+[(-x,z) for x,z in R[::-1]])
def drift(m,L,ys,seed,r):
    """下の石に吹き込んだ薄い雪。中ほどは 1〜2cm、台座のまわりで少し高く、石の縁で消える"""
    x=np.array([-.196,-.186,-.150,-.105,-.05,0,.05,.105,.150,.186,.196]);y=np.linspace(-L/2,L/2,111);X,Y=np.meshgrid(x,y,indexing='ij');n=nt.fbm(np.stack([X,Y+seed,0*X],-1).reshape(-1,3),7.,3,seed=seed).reshape(X.shape);dy=np.abs(Y[...,None]-np.asarray(ys)).min(-1);q=np.hypot(np.maximum(np.abs(X)-.07,0),np.maximum(dy-.07,0))
    e=np.clip((.196-np.abs(X))/.05,0,1);z=.250-.005+(.005+.013*(1+.7*n)+.012*np.exp(-(q/.035)**2)*(1+.6*n))*np.sqrt(1-(1-e)**2);z=np.maximum(z,np.where(e<=0,.244,.2465));m.grid(np.stack([X,Y,z],-1),'snow_fine',r=r)
def panel(m,M,w,z0,z1,face,op,r,seed):
    """柱の一面。face=面までの距離。くぼんだ枠(縁は丸い段)の中に、面取りした中板が立つ。中板の上の縁と枠の下の縁に薄い雪。op=(半幅,下,上)"""
    a,b0,b1=op
    def ring(i,d): return [(-a+i,b0+i,d),(a-i,b0+i,d),(a-i,b1-i,d),(-a+i,b1-i,d)]
    st=[ring(0,0),ring(0,0)]+[ring(.016*(1-np.cos(t)),-.020*np.sin(t)) for t in np.radians([25,50,72,90])]+[ring(.016,-.020),ring(.034,-.020),ring(.034,-.020)]+[ring(.034+.016*np.sin(t),-.020+.012*(1-np.cos(t))) for t in np.radians([30,60,90])]
    st[0]=[(-w,z0,0),(w,z0,0),(w,z1,0),(-w,z1,0)];st.insert(1,ring(0,0));st=[np.array(q,float) for q in st];T=lambda q:np.stack([q[:,0],np.full(len(q),-face)-q[:,2],q[:,1]],-1)   # 局所: 表は -Y
    for q0,q1 in zip(st[:-1],st[1:]):
        if np.abs(q0-q1).max()<1e-9: continue
        for i in range(4):
            j=(i+1)%4;Q=T(np.array([q0[i],q0[j],q1[j],q1[i]]))
            if np.linalg.norm(Q[1]-Q[0])>1e-9: m.poly(xf(Q,M),S_,r=r)
    m.poly(xf(T(st[-1]),M),S_,r=r)
    for z,hw,d,th in((b1-.048,a-.040,-.0125,.0070),(b0+.004,a-.012,-.013,.010)):   # 雪の細い山(厚みは不ぞろい、両端で消える)
        x=np.linspace(-hw,hw,17);n=nt.fbm(np.stack([x*1.,0*x+seed*1.7,0*x+z],-1),22.,3,seed=seed);h=th*np.clip(1-np.abs(x/hw)**7,0,1)*np.clip(.72+1.0*n,.10,1.4);e=np.radians(np.linspace(0,180,6));V=np.stack([np.broadcast_to(x[:,None],(17,6)),-face-d+(-.0075*np.cos(e))[None]*np.minimum(1,h/th+.3)[:,None],z-.002+h[:,None]*np.sin(e)[None]],-1);m.grid(V,'snow_fine',M=M,r=r)
def shaft(m,w,z0,z1,b,r):
    """柱の胴。四隅は半径 b の丸い稜(縁は不ぞろい、欠け2つ)、四面は panel"""
    k=4;z=np.linspace(z0,z1,19);t=np.radians(np.linspace(0,90,k+1));V=np.stack([np.broadcast_to((w-b+b*np.cos(t))[:,None],(k+1,19)),np.broadcast_to((w-b+b*np.sin(t))[:,None],(k+1,19)),np.broadcast_to(z,(k+1,19))],-1);N=np.stack([np.broadcast_to(np.cos(t)[:,None],(k+1,19)),np.broadcast_to(np.sin(t)[:,None],(k+1,19)),np.zeros((k+1,19))],-1)
    for i in range(4):
        Q=V-N*(np.sin(2*t)[:,None]*.0016*(1+1.6*nt.fbm((V+[i*3.,0,0]).reshape(-1,3),18.,3,seed=40+i).reshape(k+1,19)))[...,None]
        for zc,rho,d in(((.93,.045,.009),),((.44,.05,.010),),(),((.80,.04,.008),))[i]: Q=np.where(((np.arange(k+1)>0)&(np.arange(k+1)<k))[:,None,None],chip(Q,(w-b*.3,w-b*.3,zc),rho,d,(1,1,0),50+i),Q)
        m.grid(Q,S_,M=rotz(90*i),r=r);panel(m,rotz(90*i),w-b,z0,z1,w,(.145,.375,.880),r,60+i)
def under(g,sg):
    """石の下面の高さ z(x,y)。真下から見て最初に当たる面(欠け・風化も込み)。外れた点は nan"""
    T=np.asarray(g['V'],float)[g['F']];n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);k=(n[:,2]<-.04*np.linalg.norm(n,axis=1))&(T[:,:,2].min(1)>.985)&(T[:,:,2].max(1)<1.06)&((T[:,:,0]*sg).max(1)>.14);T=T[k];a=T[:,0,:2];u=T[:,1]-T[:,0];v=T[:,2]-T[:,0];D=u[:,0]*v[:,1]-u[:,1]*v[:,0];k=np.abs(D)>2e-6;T,a,u,v,D=T[k],a[k],u[k],v[k],D[k]
    def f(P):
        P=np.asarray(P,float);q=P.reshape(-1,1,2)-a;s=(q[...,0]*v[:,1]-q[...,1]*v[:,0])/D;t=(u[:,0]*q[...,1]-u[:,1]*q[...,0])/D;z=np.where((s>-1e-6)&(t>-1e-6)&(s+t<1+1e-6),T[:,0,2]+s*u[:,2]+t*v[:,2],9.).min(1);return np.where(z>8,np.nan,z).reshape(P.shape[:-1])
    return f
def seatxy(f,X,c):
    """水平位置 X を、石の下面が上にある所まで中心 c へ寄せる。戻り (X, 下面の高さ)"""
    X=X.copy();z=f(X)
    for _ in range(24):
        b=np.isnan(z)
        if not b.any(): break
        X[b]=(X+(c-X)*.12)[b];z=f(X)
    return X,np.where(np.isnan(z),1.,z)
def tubez(mb,V,mat,r):
    """輪を重ねた閉じた筒 V:(輪,周,3)。体積の符号で面を外向きにそろえ、つぶれた面は除く"""
    A=np.concatenate([V,V[:,:1]],1);h=np.r_[0,np.cumsum(np.linalg.norm(np.diff(V.mean(1),axis=0),axis=1))];w=np.r_[0,np.cumsum(np.linalg.norm(np.diff(A[len(A)//2],axis=0),axis=1))]
    n=V.shape[1];k=len(V);i=np.arange(k*(n+1)).reshape(k,n+1);q=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4);F=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);G=np.arange(k*n).reshape(k,n);j=np.roll(G,-1,1);b=np.stack([G[:-1],G[1:],j[1:],j[:-1]],-1).reshape(-1,4)
    c=V.reshape(-1,3);e=np.concatenate([b[:,[0,1,2]],b[:,[0,2,3]]]);top=np.stack([np.zeros(n-2,int),np.arange(1,n-1),np.arange(2,n)],-1);bot=top[:,::-1]+(k-1)*n;e=np.concatenate([e,top,bot]);t=c[e]-c.mean(0)
    if np.einsum('ij,ij->',t[:,0],np.cross(t[:,1],t[:,2]))<0: return tubez(mb,V[:,::-1],mat,r)
    N=smooth_normals(c,e).reshape(k,n,3);N=np.concatenate([N,N[:,:1]],1).reshape(-1,3)
    ft=top;fb=bot;m=lambda f:(f//n)*(n+1)+f%n;F=np.concatenate([F,m(ft),m(fb)]);A=A.reshape(-1,3);ar=np.linalg.norm(np.cross(A[F[:,1]]-A[F[:,0]],A[F[:,2]]-A[F[:,0]]),axis=1);mb.raw(A,F[ar>1e-13],mat,uv=np.stack(np.broadcast_arrays(h[:,None],w[None]),-1).reshape(-1,2),N=N,r=r);return mb
def spike(rng,f,c,l,r,mb,gl=None,mat='street_milkice',ay=(1.6,1.6),ax=.6,out=1,ns=9):
    """氷柱1本。石の下面に沿って裾を引き、段なしに細くなる。先は小さなしずく形の丸み。gl があれば先の約1/3は透ける氷で、白い芯はその中で消える"""
    c=np.asarray(c,float);z0=float(seatxy(f,c[None],c)[1][0]);lam=np.clip(l*.15,.0035,.015)*rng.uniform(.75,1.3);rt=min(rng.uniform(.0008,.0013),r*.35)
    d=np.concatenate([[-.0060,-.0038],np.array([.05,.18,.42,.80,1.35,2.1])*lam]);nb=int(np.clip((l-2.1*lam-1.5*rt)/.0075,4,22));d=np.concatenate([d,np.linspace(2.1*lam,l-1.5*rt,nb+1)[1:],[l-.55*rt,l-.12*rt,l]]);u=np.clip(d/l,0,1)
    R=(r-rt)*(1-u)**rng.uniform(.72,1.05)+rt*np.sqrt(np.clip((l-d)/(1.5*rt),0,1));k=rng.integers(1,4) if l>.05 else rng.integers(0,2)
    for _ in range(k): R=R*(1+rng.uniform(.14,.34)*np.exp(-((d-l*rng.uniform(.2,.88))/rng.uniform(.006,.011))**2))
    fl=np.exp(-(np.maximum(d,0)/lam)**.62)*np.where(d<0,1.10,1.);q=np.linspace(0,2*np.pi,ns,endpoint=False)+rng.uniform(0,6);cs,sn=np.cos(q),np.sin(q);p1,p2=rng.uniform(0,6,2);w=1+.07*np.cos(2*q+p1)[None]+.045*np.cos(3*q+p2+40*d[:,None])
    a=rng.normal(0,1);bx,by=np.clip(rng.normal(0,.045,2),-.06,.06)*l*[.6,1.4];wa=rng.uniform(.012,.028)*l;ph=rng.uniform(0,6);cx=c[0]+bx*u**2+.5*wa*(np.sin(5.2*u+ph)-np.sin(ph))*u;cy=c[1]+by*u**2+wa*(np.sin(4.6*u+p1)-np.sin(p1))*u
    ey=1+fl[:,None]*np.where(sn>0,ay[0],ay[1])*(1+.16*np.cos(3*q+p1));ex=1+fl[:,None]*np.where(cs*out>0,ax*.6,ax*1.5)
    g=np.exp(-(np.maximum(d,0)/.010)**2)[:,None];xo=R[:,None]*w*ex*cs;LM=.0125;xo=np.where(xo*out>0,xo*(1-g)+g*LM*np.tanh(xo/LM),xo)   # 根元は石の角の丸みの手前で止める
    X=np.stack([cx[:,None]+xo,cy[:,None]+R[:,None]*w*ey*sn],-1);X[0]=c+(X[1]-c)*.02;Z=np.full(X.shape[:2],z0);n=(d<.02).sum();o=X[:n].copy();X[:n],Z[:n]=seatxy(f,o,c);Z=z0+(Z-z0)*g-d[:,None];Z[0]=Z[1].max()+.0006
    V=np.concatenate([X,Z[...,None]],-1);r_=rng.random()
    if gl is None: return tubez(mb,V,mat,r_)
    C=np.stack([cx,cy],-1)[:,None];s=np.clip((u-rng.uniform(.52,.60))/.24,0,1);s=s*s*(3-2*s);A=V.copy();A[...,:2]=C+(V[...,:2]-C)*np.maximum(1-s,.03)[:,None,None];e=np.searchsorted(-(1-s),-.031)+1;tubez(mb,A[:min(e,len(A))],mat,r_)
    i=max(np.flatnonzero(s>0)[0]-2,2);G=V[i:].copy();G[:2,:,:2]=C[i:i+2]+(G[:2,:,:2]-C[i:i+2])*np.array([.5,.86])[:,None,None];return tubez(gl,G,'x',r_)
def web(rng,f,a,b,ra,rb,la,lb,mb,mat='street_milkice',n=10,tail=False):
    """隣りあう氷柱の根元をつなぐ薄い氷の帯。両端は氷柱の中で終わり、下の縁は弓なり。tail は片側だけの裾で、石の面へ薄く消える"""
    a=np.asarray(a,float);b=np.asarray(b,float);t=np.linspace(0,1,n+1);D=np.linalg.norm(b-a);dm=min(rng.uniform(.0035,.011),.3*min(la,lb));e=np.where(t<.5,min(.42*la,.030),min(.42*lb,.030));x=np.abs(2*t-1);dp=dm+(e-dm)*x**2.6
    if tail: x=1-t;dp=min(.45*la,.022)*x**2.2+.0010*(1-t**6)*(1+.5*np.sin(9*t+ra*999))
    m_=rng.uniform(-.12,.12);y=t+m_*t*(1-t)*2
    th=rng.uniform(.0011,.0019)*(np.sqrt(1.02-t) if tail else 1);k4=x**4;w=th*(1-k4)+np.where(t<.5,ra,rb)*.6*k4;lp=np.minimum(.9*w+.0012,.0028)*(1-.6*k4);C=a+(b-a)*y[:,None];q=np.linspace(0,np.pi,7);L=[]
    for i in range(n+1):
        s=np.concatenate([[w[i]+lp[i],w[i]+.4*lp[i]],w[i]*np.sign(np.cos(q[1:-1]))*np.abs(np.cos(q[1:-1]))**.7,[-w[i]-.4*lp[i],-w[i]-lp[i]]]);lo=min(.0012,.5*dp[i]);up=.0036+.0009*(1-abs(2*t[i]-1));h=np.concatenate([[-up-.0002,lo],dp[i]*np.sin(q[1:-1])**.8,[lo,-up]])-(.0028*t[i]**7 if tail else 0)
        P=np.stack([C[i,0]+s,np.full(len(s),C[i,1])],-1);P,z=seatxy(f,P,C[i]);z0=z[len(z)//2];L.append(np.concatenate([P,(z0+(z-z0)*np.exp(-(np.maximum(h,0)/.010)**2)-h)[:,None]],-1))
    V=np.array(L);return tubez(mb,V,mat,rng.random())
def drip(rng,g,sg,L,lmax,mb,gl=None,webs=.7,mat='street_milkice',gap=(.05,.24),x=.179,y0=0.):
    """欄干の氷柱の列。長い1本のそばに短い数本が寄る群れを、不ぞろいな間で並べる。近い隣とは根元の薄い帯でつながる"""
    f=under(g,sg);y=-L/2+y0+rng.uniform(.03,.10);out=[]
    while y<L/2-.03:
        k=int(rng.choice([1,2,3,4,5,6],p=[.12,.16,.24,.22,.16,.10]));j=int(rng.integers(0,k));l0=lmax*(.22+.78*rng.random()**1.15);G=[]
        for i in range(k):
            if i: y+=rng.uniform(.013,.040)*(1+.35*(abs(i-j)<=1))
            l=l0 if i==j else max(l0*rng.uniform(.10,.58)/(1+.25*(abs(i-j)-1)),.012);G.append((np.array([sg*(x+rng.uniform(-.004,.003)),y]),l,(.0020+.0056*(l/.2)**.62)*rng.uniform(.78,1.25)))
        out+=[[q for q in G if q[0][1]<L/2-.012]];y+=rng.uniform(*gap)
    for G in out:
        for i,(c,l,r) in enumerate(G):
            s=[(G[i+e][0][1]-c[1])*e if 0<=i+e<len(G) else .05 for e in(1,-1)];ay=[min(rng.uniform(1.4,4.2),max(q*(.95 if webs else .47)/r-1,.15)) for q in s]
            spike(rng,f,c,l,r,mb,gl if gl is not None and l>.045 and rng.random()<.8 else None,mat,ay,out=sg,ns=(10 if l>.09 else 8)-(not webs))
        if webs:
            for e,(c,l,r) in((-1,G[0]),(1,G[-1])):
                if l>.02 and rng.random()<.6: web(rng,f,c,c+[0,e*rng.uniform(.022,.055)*(1+l*3)],r,r,l,l,mb,mat,8,True)
        for (c,l,r),(c2,l2,r2) in zip(G,G[1:]):
            if webs and c2[1]-c[1]<.046 and rng.random()<webs: web(rng,f,c,c2,r,r2,l,l2,mb,mat)
    return sum(map(len,out))

def root(m,snap=None):
    """氷柱の束(1本=断面を並べた格子+上下のふた)の平らな上端を、上へ細くなる丸い付け根に替え、上の面へ食い込ませる。snap(中心列)で付け根の水平位置を直せる"""
    m=m.build() if hasattr(m,'build') else m;V=np.asarray(m['V'],float);c=len(V);o=None
    for ns,k in((7,7),(5,3)):
        q=k*(ns+1)+2*ns
        if c and c%q==0 and np.allclose(V.reshape(-1,q,3)[:,0],V.reshape(-1,q,3)[:,ns],atol=1e-6): o=(ns,k,q);break
    if o is None: return m
    ns,k,q=o;B=V.reshape(-1,q,3)[:,:k*(ns+1)].reshape(-1,k,ns+1,3).copy();C=B[:,0,:-1].mean(1);r=np.linalg.norm(B[:,0,0]-C,axis=-1)
    if snap is not None: d=snap(C)-C;B+=d[:,None,None];C=C+d
    up=np.array([0,0,1.]);ap=np.broadcast_to((C+up*(r*.95+.0015)[:,None])[:,None,None],(len(B),1,ns+1,3));rows=[ap]
    if ns==7: rows.append(((B[:,0]-C[:,None])*.70+C[:,None]+up*(r*.62)[:,None,None])[:,None])
    G=np.concatenate(rows+[B],1);f=MB(1);R=m['R'].reshape(-1) if 'R' in m else np.zeros(len(m['F']));nf=len(m['F'])//len(B) if len(m['F'])%len(B)==0 else 0
    for i in range(len(G)):
        rr=float(R[min(i*nf,len(R)-1)]) if nf else .5;g=G[i];f.grid(g,'snow',wrapv=True,r=rr);f.poly(g[-1,:-1][::-1],'snow',r=rr)
    return f.build()

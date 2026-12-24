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
def drip(rng,a,b,step,lmax,rmax,mb,skip,up=.010,ns=8,mat='snow'):
    """欄干の氷柱。乱数の使い方は core.snow.icicles と同じ(並びと長さは不変)。根元は石の下面に埋まり、裾の広がった丸い付け根から細くなる"""
    a=np.asarray(a,float);b=np.asarray(b,float);L=np.linalg.norm(b-a);n=max(1,int(L/step));ph=rng.uniform(0,99);sec=[(np.cos(q),np.sin(q)) for q in np.linspace(0,2*np.pi,ns,endpoint=False)]
    for i in range(n):
        if rng.random()<skip: continue
        t=(i+rng.uniform(.1,.9))/n;g=nt.fbm(np.array([[t*L*1.3+ph,0]]),1.,3,seed=5)[0];l=lmax*np.clip(.45+.8*g,.08,1)*rng.uniform(.5,1);r=rmax*(l/lmax)**.5*rng.uniform(.7,1.2);p=a+(b-a)*t;p0=rng.uniform(0,6);dx,dy=rng.normal(0,.012,2)*l
        nk=int(np.clip(l/.008,7,16));z=np.linspace(0,1,nk+1)[1:];rr=r*np.clip((1-z)**.75,.04,1)*(1+.10*np.sin(z*l*70+p0))*(1+.10*np.where(np.arange(nk)%2,1,-1)*(z<.97));h=min(.012,l*.13);zz=np.concatenate([[-up*1.6,-up*.5,0,h*.40,h],z*l]);R=np.concatenate([[1e-5,1.75*r,1.70*r,1.36*r,1.10*r],rr]);q=np.maximum(zz,0)/l
        mb.sweep(np.stack([p[0]+dx*q**2,p[1]+dy*q**2,p[2]-zz],-1),sec,mat,up=(1,0,0),scl=R)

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

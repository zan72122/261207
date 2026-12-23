"""路面: 雪の場(基準面+除雪+轍+踏み跡+雪堤+落雪+融け)を高さ格子で計算し、厚みの残り具合で材質を塗り分ける。露出部には丸石を1個ずつ敷く。
過程: 降雪(base) → 通行の移動(轍・足跡が雪を押し退け縁に盛る) → 除雪(歩道の雪を縁石際へ積む) → 灯りの熱(柱の根元が融ける)"""
import numpy as np
from scipy.ndimage import gaussian_filter
from core.mb import *
from core import terrain as T, streetsurf as SS, native as nt
SX=T.street_x;ST=T._sstep
def zs(y): return T.street_z(y)
def fb(x,y,f,o,seed): return nt.fbm(np.stack(np.broadcast_arrays(x,y),-1),f,o,seed=seed)
W_TER=(-8.4,43.9)      # 欄干テラスの区間
def ruts(y):
    """轍の中心線(u)。姫の足跡パッチ(x-1.9..2.6, y<17)を避けて左を通り、坂下では中央へ"""
    y=np.asarray(y,float);k=ST(17,30,y);a=-3.05*(1-k)+(-1.35+.25*np.sin(y/9.))*k+.10*np.sin(y/5.3)*(1-k)*.5;b=1.9+.35*np.sin(y/13.+1.)
    return [(a-.62,1.,-30,210),(a+.62,1.,-30,210),(b-.62,.8,18.5,210),(b+.62,.8,18.5,210)]
class Field:
    def __init__(s,doors=(),lamps=(),steps=(),prints=(),key=None): s.key=key;s.res=0.;s.doors=doors;s.lamps=lamps;s.steps=steps;s.prints=prints
    def z(s,x,y):
        """戻り: 高さ, 露出度(0=新雪 1=石畳), 汚れ"""
        x,y=np.broadcast_arrays(np.asarray(x,float),np.asarray(y,float));u=x-SX(y);z0=zs(y);b=SS.base(x,y);p=SS.PATCH
        dp=np.maximum.reduce([p[0]-x,x-p[1],p[2]-y,y-p[3]]);kp=ST(.02,.30,dp)     # パッチ境界では base に一致
        n1=fb(x,y,1/1.3,3,71);n2=fb(x,y,1/.35,3,72);n3=fb(x,y,1/.09,2,73)*ST(.09,.03,s.res);n2=n2*ST(.30,.08,s.res);Z=b.copy()   # 格子より細かい凹凸は消す
        near=ST(-8.,-6.5,y)*ST(22.,17.,y)*(u>0);ex=np.zeros_like(Z)
        # --- 坂下(y>17)中央は踏み固め
        pack=ST(17,23,y)*ST(3.2,2.4,np.abs(u))+ST(-3.7,-6,y)*ST(3.,2.2,np.abs(u));Z-=pack*(.035+.02*n1)
        # --- 轍
        for c,a,y0,y1 in ruts(y):
            d=(u-c)/.085;on=ST(y0,y0+1.5,y)*ST(y1,y1-1,y)*(.55+.45*ST(-.25,.25,n1+.25));q=np.exp(-d**4);Z-=a*on*q*(.075+.02*n2);Z+=a*on*.022*np.exp(-((np.abs(u-c)-.17)/.06)**2)*(1+n2);ex=np.maximum(ex,a*on*q*(.75+.5*n1))
        # --- 轍の間から手前の広い露出(左手前) と 右の店先沿いの除雪帯
        e1=ST(.05,.45,.62*np.exp(-((u+3.05)/.95)**2)*(ST(-7,-3,y)*ST(24,12,y)+.45*ST(20,30,y))+.62*n1+.28*n2-.10)*ST(1.7,1.1,np.abs(u+3.05))
        e2=ST(.10,.42,.75*np.exp(-((u-3.2)/.55)**4)*ST(-26,-20,y)*(ST(60,20,y)*.7+.42)+.45*n1+.25*n2-.05)*ST(1.0,.55,np.abs(u-3.15))
        ew=ST(.10,.46,(.44+.22*n1)*np.exp(-((u+3.35-.18*n1)/.38)**4)*ST(43,48,y)+.45*n1+.25*n2-.05)*ST(1.0,.55,np.abs(u+3.3))*ST(43,46,y)
        e=np.maximum.reduce([e1,e2,ew]);floor=z0-.063+.008*n2+.005*n3;Z=Z*(1-e)+np.minimum(Z,floor)*e;ex=np.maximum(ex,e)
        # --- 雪堤(縁石際)。戸口の前は切れ目。欄干側は低い
        gap=np.ones_like(Z);
        for sd,yd in s.doors:
            g0=1-np.exp(-((y-yd)/.85)**4);jy=.10*(hsh(np.floor(u/.24),yd)-.5);g1=ST(.80,.93,np.abs(y-yd)+jy);gap*=np.where(np.sign(u)==sd,g0*(1-near)+g1*near,1.)   # 近景は雪かきで切り立った端
        ter=ST(W_TER[1]+.5,W_TER[1]-.5,y)*ST(W_TER[0]-.5,W_TER[0]+.5,y)
        hE=(.17+.11*n1+.035*n2)*np.exp(-((u-4.10)/.42)**2)*(1+.35*fb(x,y,1/4.,2,75));hW=(.17+.11*n1+.035*n2)*np.exp(-((u+4.10)/.42)**2)*(1-ter)+ter*(.07+.08*n1)*np.exp(-((u+4.25)/.30)**2);fade=ST(196,186,y);hE=np.clip(hE,0,1)
        if near.any():   # 手前右の雪堤: 店の人がスコップで積んだ塊の山を、道側から切り立てて掻いた跡
            low=1-.62*np.exp(-((y-1.95)/.42)**4)-.55*np.exp(-((y-6.75)/.45)**4);top=(.165+.075*n1+.02*n2)*low;bk=np.exp(-((u-4.22)/.40)**4);lump=lumps(u,y)*ST(.0,.5,bk);hE=hE*(1-near)+near*(top*bk+lump*(.45+.8*np.clip(n1+.5,0,1))*low)
        Z+=(hE+np.clip(hW,0,1))*gap*fade
        if near.any():
            # 1掻き=幅26.5cm の平らな面。掻くごとに位置・向き・傾きが少し違い、境目は角が立つ。一部は二段掻きで棚が残る
            yy=y+.035*n1;k_=np.floor(yy/.265);fr=yy/.265-k_;r1,r2,r3,r4,r5=[hsh(k_,q) for q in(3.,7.,11.,19.,23.)];uf=3.76+.10*(r1-.5)+.10*n1+.085*(r3-.5)*(fr-.5)*2;d_=u-uf
            sl=4.2+2.8*r2;hl=.10+.07*r5;ld=np.where(r4<.42,.055+.05*r5,0.);dd=d_-np.clip(d_-hl/sl,0,ld);fl=z0+.012+.022*r2+.014*np.clip(np.abs(fr-.5)*2-.8,0,1)*5+.012*n2;cutz=fl+np.clip(dd,0,9)*sl;w_=near*ST(3.15,3.32,u)*(u<4.6);Z=Z*(1-w_)+np.minimum(Z,cutz)*w_;scr=w_*(d_<.01)*ST(-.55,-.10,d_);ex=np.maximum(ex,scr*(.46+.35*n1))
        cl=(1-gap)*ST(2.6,3.4,np.abs(u))*ST(6.,5.,np.abs(u));Z=Z*(1-cl)+(z0+.045+.01*n2)*cl;ex=np.maximum(ex,cl*(.55+.5*n1))
        # --- 歩道(家並み側): 縁石 +.12、踏み固めた雪
        for sd,on in((1,np.ones_like(Z)),(-1,1-ter)):
            a=ST(4.50,4.62,u*sd)*on*ST(203.5,202,y);side=z0+.135+.018*n1+.008*n2+.10*ST(5.55,5.95,u*sd)*(1+n1);w=ST(.0,.5,n1*.8+n2*.35+.22)*ST(5.5,5.2,u*sd)*ST(4.6,4.8,u*sd);Z=Z*(1-a)+(side-.028*w)*a;ex=np.where(a>.5,w*.9,ex)
        # --- 灯りの足元の融け
        for lx,ly in s.lamps:
            d=np.hypot(x-lx,y-ly)
            if s.key is not None and abs(lx-s.key[0])+abs(ly-s.key[1])<1e-6:   # 主光の街灯: 柱を巻く吹きだまり(風下 +y,-x へ尾を引く)と、台座に沿う細い溶け溝
                if d.min()>2.2: continue
                a_=(x-lx)*-.45+(y-ly)*.893;b_=(x-lx)*.893+(y-ly)*.45;th=np.arctan2(b_,a_);m_=.150*np.exp(-((d-.37)/.15)**2)*(1+.50*np.cos(th)+.5*n1)+.115*np.exp(-(b_/(.20+.10*np.clip(a_,0,2)))**2)*np.exp(-((a_-.72)/.52)**2)*(1+.6*n2);k_=np.clip(m_/.05,0,1);ex=ex*(1-k_);Z=np.maximum(Z,z0+.02)*k_+Z*(1-k_)+np.clip(m_,0,1);q=np.exp(-(d/.235)**8);Z=Z*(1-q)+(z0+.035+.01*n2)*q;ex=np.maximum(ex,q*.62);continue
            q=np.exp(-(d/.34)**2);Z-=q*.09;ex=np.maximum(ex,q*1.1);
        # --- 波止場側へは平らに
        Z=b*(1-kp)+Z*kp;ex=ex*kp
        # --- 足跡
        for (px,py,yaw,dep,L) in s.prints:
            k=(np.abs(x-px)<.35)&(np.abs(y-py)<.35)
            if not k.any(): continue
            c_,s_=np.cos(yaw),np.sin(yaw);dx,dy=x[k]-px,y[k]-py;a=dx*c_+dy*s_;q=-dx*s_+dy*c_;f1=((a-.055*L/.27)/(.085*L/.27))**2+(q/(.050*L/.27))**2;f2=((a+.085*L/.27)/(.045*L/.27))**2+(q/(.036*L/.27))**2;f=np.minimum(f1,f2);h=-dep*ST(1.25,.75,f)+dep*.30*np.exp(-((np.sqrt(f)-1.32)/.20)**2);kk=kp[k]*(1-np.clip(ex[k],0,1)*.8);Z[k]+=h*kk
        return Z,ex
def hsh(a,b): v=np.sin(np.asarray(a,float)*127.1+np.asarray(b,float)*311.7)*43758.5453;return v-np.floor(v)
def lumps(u,y,c=.215):
    """スコップ1杯ずつの雪塊: 向きの違う角ばった台形を格子ごとに1個置き、上端を取る"""
    i0,j0=np.floor(u/c),np.floor(y/c);H=np.zeros(np.broadcast(u,y).shape)
    for di in(-1,0,1):
        for dj in(-1,0,1):
            i,j=i0+di,j0+dj;r=[hsh(i+17.*k,j) for k in range(8)];cu,cy=(i+.15+.7*r[0])*c,(j+.15+.7*r[1])*c;a=r[2]*3.1416;p,q=(u-cu)*np.cos(a)+(y-cy)*np.sin(a),-(u-cu)*np.sin(a)+(y-cy)*np.cos(a);s1,s2=c*(.34+.42*r[3]),c*(.26+.34*r[4]);e=(np.abs(p/s1)**5+np.abs(q/s2)**5)**.2;h=(.028+.105*r[5]**1.6)*(1+.8*(r[6]-.5)*p/s1+.8*(r[7]-.5)*q/s2);H=np.maximum(H,h*np.clip((1.12-e)/.17,0,1)**.7)
    return H
def uaxis(u0,u1,rx):
    if np.isscalar(rx): return np.linspace(u0,u1,max(2,int(round((u1-u0)/rx))+1))
    rc,rf,a,b=rx;t=np.linspace(u0,u1,4001);w=np.where((np.abs(t)>a)&(np.abs(t)<b),1/rf,1/rc);w=gaussian_filter(w,60,mode='nearest');c=np.concatenate([[0],np.cumsum((w[1:]+w[:-1])/2*np.diff(t))]);n=int(round(c[-1]))+1;return np.interp(np.linspace(0,c[-1],n),c,t)
def grid(F,u0,u1,y0,y1,rx,ry,hole=None,rim=0.,coarse_tex=False):
    """u(=x-street_x) と y の格子を1枚。hole=(x0,x1,y0,y1) を抜く"""
    ua=uaxis(u0,u1,rx);nu=len(ua);ny=max(2,int(round((y1-y0)/ry))+1);rf=rx if np.isscalar(rx) else rx[1];F.res=max(rf,ry);U,Y=np.meshgrid(ua,np.linspace(y0,y1,ny));X=U+SX(Y);Z,E=F.z(X,Y);p=SS.PATCH;kp=ST(.05,.30,np.maximum.reduce([p[0]-X,X-p[1],p[2]-Y,Y-p[3]]));sm=1-.80*ST(3.2,3.4,U)*ST(5.0,4.8,U)*ST(-7,-6,Y)*ST(20,17,Y);Z=Z+(gaussian_filter(Z,(.028/ry,.028/rf),mode='nearest')-Z)*kp*sm
    E=E*(1-ST(-.030,.015,Z-zs(Y))*ST(4.55,4.40,np.abs(U))*np.maximum(ST(20,24,Y),ST(-7,-8.5,Y)))   # 路面より盛り上がった所(雪堤の斜面)には石畳の材質を回さない
    if rim>0: d=np.minimum(np.where(np.isclose(u0,-6.35),U-u0,9),np.where(np.isclose(u1,6.35),u1-U,9));Z=Z-np.clip(1-d/rim,0,1)**1.5*.55
    I=np.arange(nu*ny).reshape(ny,nu);q=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4);cx=X.ravel()[q].mean(1);cy=Y.ravel()[q].mean(1);ce=E.ravel()[q].mean(1);cu=U.ravel()[q].mean(1)
    k=np.ones(len(q),bool)
    if hole: k=~((cx>hole[0])&(cx<hole[1])&(cy>hole[2])&(cy<hole[3]))
    q=q[k];V=np.stack([X,Y,Z],-1).reshape(-1,3);gy,gx=np.gradient(Z,Y[:,0],U[0]);N=np.stack([-gx,-gy+gx*np.gradient(SX(Y[:,0]),Y[:,0])[:,None],np.ones_like(gx)],-1).reshape(-1,3);N/=np.linalg.norm(N,axis=1,keepdims=True)
    # 四角形は露出度の差が小さい対角線で割り、露出度の等値線で三角形を切って材質の境目を滑らかにする
    e=gaussian_filter(E,.7).ravel();alt=np.abs(e[q[:,0]]-e[q[:,2]])>np.abs(e[q[:,1]]-e[q[:,3]]);F1=np.where(alt[:,None],q[:,[0,1,3]],q[:,[0,1,2]]);F2=np.where(alt[:,None],q[:,[1,2,3]],q[:,[0,2,3]]);Fc=np.concatenate([F1,F2]);A=np.concatenate([V,N,np.stack([U,Y*1.02],-1).reshape(-1,2),U.reshape(-1,1),e[:,None]],1)
    for lv in(.38,.66): A,Fc=_cut(A,Fc,lv)
    c=A[Fc].mean(1);ce=c[:,-1];side=np.abs(c[:,-2])>4.62;m=np.zeros(len(Fc),int);m[ce>.38]=1;m[ce>.66]=2;m[(ce>.66)&side]=3
    if coarse_tex: m[(ce>.66)&~side]=4
    ac=A[Fc,:2].mean(1);an=fb(ac[:,0],ac[:,1],1/.16,3,93)
    for ax,ay,ar in((4.38,.62,.26),(3.95,.86,.17),(4.45,7.75,.20)): m[(np.hypot(ac[:,0]-ax,(ac[:,1]-ay)*.8)+.30*an<ar)&(m<2)]=5   # 炉の灰を捨てた跡
    u_,inv=np.unique(Fc,return_inverse=True);A=A[u_];n=A[:,3:6]/np.linalg.norm(A[:,3:6],axis=1,keepdims=True)
    return dict(V=A[:,:3].astype(np.float32),N=n.astype(np.float32),UV=A[:,6:8].astype(np.float32),F=inv.reshape(-1,3).astype(np.uint32),M=m.astype(np.int32),R=np.full(len(Fc),.5,np.float32),mats=['snow','snow_packed','street_slush','street_flag','street_cobtex','street_soot'])
def _cut(A,F,lv):
    """頂点属性 A の最終列=lv の等値線で三角形を分割"""
    s=A[F,-1]>lv;k=s.sum(1);x=(k==1)|(k==2);G=F[x];s=s[x];odd=np.where((s.sum(1)==1)[:,None],s,~s).argmax(1);r=np.arange(len(G));a,b,c=G[r,odd],G[r,(odd+1)%3],G[r,(odd+2)%3]
    def mid(i,j):
        p,q=np.minimum(i,j),np.maximum(i,j);d=A[q,-1]-A[p,-1];t=np.clip((lv-A[p,-1])/np.where(np.abs(d)<1e-9,1e-9,d),.02,.98);return A[p]*(1-t[:,None])+A[q]*t[:,None]
    n=len(A);P,Q=mid(a,b),mid(a,c);ip=n+r;iq=n+len(G)+r;return np.concatenate([A,P,Q]),np.concatenate([F[~x],np.stack([a,ip,iq],-1),np.stack([ip,b,c],-1),np.stack([ip,c,iq],-1)])
def cobbles(F,rng,u0,u1,y0,y1,skip=None,pu=.118,py=.158,lod=5):
    """露出部の丸石。煉瓦積み状の配列に揺らぎ。雪面より上に出る石だけ残す"""
    nu=int((u1-u0)/pu);ny=int((y1-y0)/py);j,i=np.mgrid[0:ny,0:nu];U=u0+(i+.5+.5*(j%2)*1.)*pu+rng.normal(0,.010,i.shape);Y=y0+(j+.5)*py+rng.normal(0,.010,i.shape)
    # 石は坂を横切る列。列ごとにわずかに弧を描く
    Y=Y+.05*np.sin(U*1.1);U,Y=U.ravel(),Y.ravel();X=U+SX(Y);h=zs(Y)-.030+rng.normal(0,.007,len(U))+.012*fb(X,Y,1/.9,2,77);Z,E=F.z(X,Y);k=(Z<h-.001)&(E>.4)
    if skip: k&=~((X>skip[0]-.1)&(X<skip[1]+.1)&(Y>skip[2]-.1)&(Y<skip[3]+.1))
    X,Y,h=X[k],Y[k],h[k];n=len(X);t=np.linspace(-1,1,lod);t=np.sign(t)*np.abs(t)**.45;A,B=np.meshgrid(t,t);r=(np.abs(A)**3.4+np.abs(B)**3.4)**(1/3.4);S=np.maximum(np.abs(A),np.abs(B));f=np.where(r>1e-6,S/np.maximum(r,1e-6),1.);A2,B2=A*f,B*f;H=np.clip(1-S**4.5,0,1)**.5
    hx=pu*.5*rng.uniform(.87,.97,n);hy=py*.5*rng.uniform(.87,.97,n);a=rng.normal(0,.07,n);tx,ty=rng.normal(0,.05,(2,n));H0=.034*rng.uniform(.8,1.15,n)
    P=np.stack([A2.ravel()[None]*hx[:,None],B2.ravel()[None]*hy[:,None]],-1);wob=1+.05*np.sin(np.arctan2(B2,A2).ravel()[None]*3+rng.uniform(0,6.28,n)[:,None]);P*=wob[...,None];c,s=np.cos(a)[:,None],np.sin(a)[:,None];px=P[...,0]*c-P[...,1]*s;py_=P[...,0]*s+P[...,1]*c
    V=np.stack([X[:,None]+px,Y[:,None]+py_,h[:,None]-H0[:,None]*(1-H.ravel()[None])+px*tx[:,None]+py_*(ty[:,None]-.2)],-1);I=np.arange(lod*lod).reshape(lod,lod);q=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4);f0=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);Fc=(f0[None]+np.arange(n)[:,None,None]*lod*lod).reshape(-1,3);V=V.reshape(-1,3)
    return dict(V=V.astype(np.float32),N=smooth_normals_fast(V,Fc).astype(np.float32),UV=V[:,:2].astype(np.float32),F=Fc.astype(np.uint32),M=np.zeros(len(Fc),np.int32),R=np.repeat(rng.random(n),len(f0)).astype(np.float32),mats=['street_cob']),n
def kerbs(rng,sd,y0,y1,gaps=()):
    m=MB(int(rng.integers(1<<30)));y=y0
    while y<y1:
        L=rng.uniform(.7,1.05);yc=y+L/2;u=sd*4.56;x=float(SX(yc))+u;dz=float(zs(yc+.5)-zs(yc-.5));yaw=-np.degrees(np.arctan(float(SX(yc+.5)-SX(yc-.5))));M=trans(x,yc,float(zs(yc))+.0)@rotz(yaw)@rotx(np.degrees(np.arctan(dz)));m.box((0,0,.03),(.17,L-.012,.24),'street_kerb',M=M,bevel=.018);y+=L
    return m
def trail(path,rng,step=.62,L=.27,dep=.045,wid=.10,jit=.02):
    """折れ線に沿う足跡列 [(x,y,yaw,深さ,足長)]"""
    P=np.asarray(path,float);P=spline(P,max(20,len(P)*20)) if len(P)>2 else P;s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]);o=[];t=rng.uniform(0,step);k=1
    while t<s[-1]-.1:
        p=np.array([np.interp(t,s,P[:,0]),np.interp(t,s,P[:,1])]);q=np.array([np.interp(t+.1,s,P[:,0]),np.interp(t+.1,s,P[:,1])]);d=q-p;yaw=np.arctan2(d[1],d[0]);n=np.array([-np.sin(yaw),np.cos(yaw)]);p=p+n*k*wid+rng.normal(0,jit,2);o.append((p[0],p[1],yaw+k*.12+rng.normal(0,.08),dep*rng.uniform(.6,1.2),L));t+=step*rng.uniform(.92,1.08);k=-k
    return o
def stamp(Z,x,y,prints,mul=1.):
    for (px,py,yaw,dep,L) in prints:
        k=(np.abs(x-px)<.35)&(np.abs(y-py)<.35)
        if not k.any(): continue
        c_,s_=np.cos(yaw),np.sin(yaw);dx,dy=x[k]-px,y[k]-py;a=dx*c_+dy*s_;q=-dx*s_+dy*c_;l=L/.27;f=np.minimum(((a-.055*l)/(.085*l))**2+(q/(.05*l))**2,((a+.085*l)/(.045*l))**2+(q/(.036*l))**2);Z[k]+=(-dep*ST(1.25,.75,f)+dep*.30*np.exp(-((np.sqrt(f)-1.32)/.20)**2))*mul
    return Z
def plaza(cx,cy,paths,rng,u0,u1,y0,y1,r=.075):
    """小広場の踏み跡: 樹を囲む輪と、店・井戸への小道が踏み固められる"""
    nu=int((u1-u0)/r);ny=int((y1-y0)/r);U,Y=np.meshgrid(np.linspace(u0,u1,nu),np.linspace(y0,y1,ny));X=U+SX(Y);Z=T.height(X,Y)+.05+.03*fb(X,Y,1/1.6,3,91);d=np.hypot(X-cx,Y-cy);n=fb(X,Y,1/.6,3,92);t=np.exp(-((d-2.75)/.75)**4)*.9
    for p in paths:
        p=np.asarray(p,float);P=spline(p,60) if len(p)>2 else np.linspace(p[0],p[1],60);q=np.full(X.shape,9.)
        for a in P: q=np.minimum(q,np.hypot(X-a[0],Y-a[1]))
        t=np.maximum(t,np.exp(-(q/.55)**4)*.85)
    t=np.clip(t+.30*n*(t>.05),0,1);Z-=.085*t;pr=[]
    for i in range(360):
        a=rng.uniform(0,6.28);R=rng.choice([2.75,rng.uniform(1.8,6.5)])+rng.normal(0,.3);pr.append((cx+R*np.cos(a),cy+R*np.sin(a),a+rng.choice([-1,1])*1.57+rng.normal(0,.5),rng.uniform(.02,.045),rng.choice([.19,.25,.28])))
    for p in paths: pr+=trail(p,rng,dep=.03)
    Z=stamp(Z,X,Y,pr);e=np.minimum.reduce([U-u0,u1-U,Y-y0,y1-Y]);Z-=np.clip(1-e/.45,0,1)**1.5*.45;I=np.arange(nu*ny).reshape(ny,nu);q=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4);V=np.stack([X,Y,Z],-1).reshape(-1,3);Fc=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);A=np.concatenate([V,smooth_normals_fast(V,Fc),V[:,:2],t.reshape(-1,1)],1);A,Fc=_cut(A,Fc,.5);m=(A[Fc,-1].mean(1)>.5).astype(np.int32)
    return dict(V=A[:,:3].astype(np.float32),N=nrm(A[:,3:6]).astype(np.float32),UV=A[:,6:8].astype(np.float32),F=Fc.astype(np.uint32),M=m,R=np.full(len(Fc),.5,np.float32),mats=['snow','snow_packed'])

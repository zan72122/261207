"""F1 灯台の小島と防波堤。局所座標: 原点=塔の中心の真下(海面)、-Y=主カメラの方、X=画面右。"""
from common import *
from props import woodpile,barrel,crate,ladder,fence,boat,hull_grid,lamp_post,extras,garland
import time
C0=np.array([-165.,480.]);YAW=float(np.degrees(np.arctan2(.3223,.9466)));ML=trans(*C0,0)@rotz(YAW)
def w2l(P): P=np.asarray(P,float);a=np.radians(-YAW);d=P-C0;return np.stack([d[...,0]*np.cos(a)-d[...,1]*np.sin(a),d[...,0]*np.sin(a)+d[...,1]*np.cos(a)],-1)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
TZ=7.1;HZ=6.2   # 塔の足元 / 灯台守の家の地面
def rock_h(X,Y):
    """波に削られた層状の岩礁。塊(塔の丘・家の段・岬・離れ岩)→節理の段→荒れ"""
    P=np.stack([X,Y],-1);w=np.stack([nt.fbm(P,1/9.,4,seed=71),nt.fbm(P,1/9.,4,seed=72)],-1)*2.6;q=P+w
    dome=lambda c,r,h,p=2.4,a=0.:(lambda d:h*(1-np.clip(((np.abs(d[...,0]*np.cos(a)+d[...,1]*np.sin(a))/r[0])**p+(np.abs(-d[...,0]*np.sin(a)+d[...,1]*np.cos(a))/r[1])**p),0,3)))(q-np.asarray(c,float))
    B=[((0,1),(14,12.5),8.0,3.),((-13,2.5),(14.5,11.5),7.2,3.2),((8,4),(17,11),5.3,2.6),((17,-3),(11,8),3.0,2.4),((-26,-2),(8,6.5),3.7,2.2),((-20,-9),(7,4.2),2.2,2.),((3,-13),(8,4.2),2.7,2.),((-7,-14.5),(4.6,2.6),1.5,2.),((27,6),(7,4.6),2.0,2.),((34,-6),(3.2,2.),1.1,2.),((-35,-7),(3.4,2.2),1.2,2.),((-31,-13.5),(2.4,1.5),.8,2.),((13,-15.5),(2.6,1.6),.9,2.),((-39,3),(5.,3.),1.7,2.),((40,9),(4.,2.6),1.3,2.)]
    H_=np.full(X.shape,-3.)
    for c,r,h,p in B: d=np.maximum(dome(c,r,h,p),-3.);H_=np.maximum(H_,d)+.35*np.exp(-np.abs(H_-d)/.8)*(np.minimum(H_,d)>-2.5)
    n=nt.fbm(P,1/5.5,5,seed=73);rg=nt.fbm(P,1/4.,4,seed=74,kind='ridged');H_=H_+.9*n+.55*(rg-.3)
    k=(H_+.16*X-.10*Y)/.95+.6*nt.fbm(P,1/14.,2,seed=75);f=k-np.floor(k);st=(np.floor(k)+ss(.62,.98,f)-k)*.95;H_=H_+st*.72*ss(.0,1.5,H_)
    k2=(X*.8+Y*.6)/1.7+1.1*nt.fbm(P,1/6.,2,seed=76);cr=np.abs(k2-np.round(k2));H_=H_-.5*np.exp(-(cr/.055)**2)*ss(.3,1.4,H_)   # 縦の割れ目
    H_=H_+.10*nt.fbm(P,1/.7,4,seed=77)
    def pad(h,cx,cy,rx,ry,z,s=1.6): e=np.maximum(np.abs(X-cx)-rx,np.abs(Y-cy)-ry);t=1-ss(0,s,e);return h*(1-t)+z*t
    r=np.hypot(X,Y);t=1-ss(5.2,7.2,r);H_=H_*(1-t)+(TZ+.05*n)*t
    H_=pad(H_,-13.2,3.6,6.8,5.0,HZ);H_=pad(H_,9.2,4.6,3.0,2.6,5.0,1.4);H_=pad(H_,19.3,-3.6,3.0,3.6,1.75,1.2);return H_
def split_iso(V,F,k,lev=0.):
    """三角形網を、頂点の列 k の値 = lev の等高線で割る。線は格子の辺の途中を通り、格子の目に沿わない。戻り (頂点, 上側の面, 下側の面)"""
    f=V[:,k]-lev;f=np.where(np.abs(f)<1e-6,1e-6,f);s=f[F]>0;c=s.sum(1);hi=F[c==3];lo=F[c==0];m=(c==1)|(c==2);G=F[m];s=s[m]
    if not len(G): return V,hi,lo
    odd=np.where(s.sum(1)==1,1,0);p=np.argmax(s==odd[:,None],1);r=np.arange(len(G));a,b,d=G[r,p],G[r,(p+1)%3],G[r,(p+2)%3];E=np.concatenate([np.stack([a,b],-1),np.stack([a,d],-1)]);E.sort(1);u,iv=np.unique(E,axis=0,return_inverse=True);iv=iv.reshape(-1);t=(f[u[:,0]]/(f[u[:,0]]-f[u[:,1]]))[:,None];N=V[u[:,0]]*(1-t)+V[u[:,1]]*t;N[:,k]=lev
    ab,ad=len(V)+iv[:len(G)],len(V)+iv[len(G):];one=np.stack([a,ab,ad],-1);two=np.concatenate([np.stack([ab,b,d],-1),np.stack([ab,d,ad],-1)]);o2=np.concatenate([odd,odd]);return np.concatenate([V,N]),np.concatenate([hi,one[odd==1],two[o2==0]]),np.concatenate([lo,one[odd==0],two[o2==1]])
def drop_small(V,F,amin):
    """つながった切れ端のうち、上から見た広さが amin m2 に満たない物を消す"""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    g=coo_matrix((np.ones(2*len(F)),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),shape=(len(V),)*2);_,l=connected_components(g,False);T=V[F][:,:,:2];p_,q_=T[:,1]-T[:,0],T[:,2]-T[:,0];a=np.abs(p_[:,0]*q_[:,1]-p_[:,1]*q_[:,0])/2;A=np.bincount(l[F[:,0]],a,l.max()+1);k=A[l[F[:,0]]]>=amin;return F[k],F[~k]
def island(r=.22):
    """岩礁・岸の氷・雪。材の境はすべて、位置で決まる連続した場の等高線で三角形を割って作る(監査E2-903: 25cmの升目ごとの塗り分けと雪冠の升目の縁が、三角の歯に見えた)。
    雪は岩と同じ網の一部を持ち上げた面なので、岩が雪を突き抜けた歯も出ない"""
    from scipy.ndimage import gaussian_filter,map_coordinates
    x=np.arange(-45,46,r);y=np.arange(-20,20,r);X,Y=np.meshgrid(x,y);Z=rock_h(X,Y);P=np.stack([X,Y],-1);ny,nx=Z.shape;sg=lambda m:m/r
    d=nt.edt(Z<.15)*r;lee=.5+.5*np.cos(np.arctan2(Y/20,X/45)-2.5);wd=np.clip(.10+4.6*lee**2*(.55+1.3*nt.fbm(P,1/9.,3,seed=86))+.9*nt.fbm(P,1/5.,3,seed=87),.06,6.)   # 岸の氷: 風下に広く、風上はほぼ無し(監査E2-140)
    ice=.55-.06*np.exp(-d/.6)+.30*nt.fbm(P,1/3.,4,seed=81)-.40*d/np.maximum(wd,.3)-1.5*(1-ss(.22,.80,wd));ice=gaussian_filter(ice,sg(.22))+.035*nt.fbm(P,1/1.3,2,seed=82)
    dx=nt.fbm(np.stack([X,Y,Z*2],-1),1/1.6,3,seed=83);dy=nt.fbm(np.stack([X,Y,Z*2],-1),1/1.6,3,seed=84);a=ss(.6,1.6,Z)*.22;XX,YY=X+dx*a,Y+dy*a
    I=np.arange(nx*ny).reshape(ny,nx);q=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4);tri=lambda q:np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]])
    base=np.stack([XX.ravel(),YY.ravel(),Z.ravel()],-1);rk=MB(7);rk.raw(base,tri(q[Z.ravel()[q].max(1)>-.24]),'rock')
    # 雪: 積もり方は積雪増幅器のまま、網だけ自前で張る
    G={};old=S._surface
    def grab(out,x0,y0,res,ok,B,T_,lev,mat,J): G.update(x0=x0,y0=y0,res=res,ok=ok,T=T_);return out
    S._surface=grab
    try: S.cap(rk.build(),depth=.34,res=.20,seed=3,min_nz=.60,tan_rep=1.15,min_z=1.0,noise=.45,edge=.35)
    finally: S._surface=old
    ok=G['ok'];e=np.clip(nt.edt(ok)-nt.edt(~ok),-4,4);at=lambda M,m='nearest':map_coordinates(M,[(YY-G['y0'])/G['res']-.5,(XX-G['x0'])/G['res']-.5],order=1,mode=m)
    fs=gaussian_filter(at(gaussian_filter(e.astype(float),.8))*G["res"],sg(.22))+.00+.10*nt.fbm(P,1/1.9,2,seed=89);low=(gaussian_filter(Z,sg(.45))-1.12-.55*nt.fbm(P,1/3.4,2,seed=88))*.6;stp=gaussian_filter(np.hypot(*np.gradient(Z,r)),sg(.26));fs=np.minimum(np.minimum(fs+.09,low),(1.46+.42*nt.fbm(P,1/2.2,2,seed=90)-stp)*.30)   # 急な面には載せない: 縁は棚の肩に来る
    th=np.maximum(at(gaussian_filter(np.where(ok,G['T'],0),1.)),.10)*np.sqrt(np.clip(fs/.30,0,1))   # 縁へ向けて丸く薄くなる
    N0=smooth_normals_fast(base,tri(q)).reshape(ny,nx,3);zc=Z+.5*nt.fbm(P,1/2.,3,seed=85);cov=np.minimum(ice-Z,ice-.10)
    A=np.concatenate([base,np.stack([fs.ravel(),th.ravel(),zc.ravel(),cov.ravel(),ice.ravel(),X.ravel(),Y.ravel()],-1),N0.reshape(-1,3)],1);m=MB(7);uvr=lambda W:np.stack([W[:,8],W[:,9]+W[:,2]*1.3],-1)
    def put(W,F,mat,N=None,uv=None):
        if len(F): u,inv=np.unique(F,return_inverse=True);m.raw(W[u][:,:3],inv.reshape(-1,3),mat,uv=(uvr(W) if uv is None else uv)[u],N=nrm(W[u][:,10:13]) if N is None else N[u],r=.5)
    k=(Z.ravel()[q].max(1)>-.45)&~((ice-Z).ravel()[q].min(1)>.16);W,F0,_=split_iso(A,tri(q[k]),2,-.45);W,sn,ro=split_iso(W,F0,3);sn,sm=drop_small(W,sn,.6);ro=np.concatenate([ro,sm])
    for lev,mt in((2.4,'rock'),(1.25,'rock_dark')): W,hi,ro=split_iso(W,ro,5,lev);put(W,hi,mt)
    put(W,ro,'farshore_wetrock')
    L=W.copy();L[:,2]+=np.where(L[:,3]>0,L[:,4],0);u,inv=np.unique(sn,return_inverse=True);Ns=np.zeros((len(L),3));Ns[u]=smooth_normals_fast(L[u][:,:3],inv.reshape(-1,3));put(L,sn,'snow_fine',N=Ns,uv=L[:,:2])
    # 岸の氷: 氷の高さ場を「岩より高く、海面より10cm以上高い」線で切り、海側に縁の厚みを付ける
    C_=A.copy();C_[:,:2]=np.stack([X.ravel(),Y.ravel()],-1);C_[:,2]=ice.ravel();C_,fi,_=split_iso(C_,tri(q),6);fi,_=drop_small(C_,fi,.5);u,inv=np.unique(fi,return_inverse=True);C_=C_[u];fi=inv.reshape(-1,3);E=np.concatenate([fi[:,[0,1]],fi[:,[1,2]],fi[:,[2,0]]]);key=E.min(1)*len(C_)+E.max(1);_,ix,ct=np.unique(key,return_index=True,return_counts=True);be=E[ix[ct==1]]
    put(C_,fi,'farshore_ice',N=smooth_normals_fast(C_[:,:3],fi));bv,iv=np.unique(be,return_inverse=True);iv=iv.reshape(-1,2);top=C_[bv][:,:3];bot=top.copy();bot[:,2]=-.22;n=len(bv);VV=np.concatenate([top,bot]);SF=np.concatenate([np.stack([iv[:,1],iv[:,0],iv[:,0]+n],-1),np.stack([iv[:,1],iv[:,0]+n,iv[:,1]+n],-1)]);m.raw(VV,SF,'farshore_ice',uv=np.stack([VV[:,0]+VV[:,1]*.6,VV[:,2]*1.3+VV[:,1]*.3],-1),N=smooth_normals_fast(VV,SF),r=.5)
    print('岩礁の内訳',{a_:int((np.concatenate(m.M)==i).sum()) for i,a_ in enumerate(m.mats)} if len(m.M) and np.ndim(m.M[0]) else len(m.build()['F']),flush=True);return m
HF=None
def zr(x,y):
    """岩の高さ(表引き)"""
    global HF
    if HF is None: X,Y=np.meshgrid(np.arange(-46,46.1,.25),np.arange(-21,21.1,.25));HF=rock_h(X,Y)
    from scipy.ndimage import map_coordinates
    return map_coordinates(HF,[np.atleast_1d((np.asarray(y,float)+21)/.25),np.atleast_1d((np.asarray(x,float)+46)/.25)],order=1,mode='nearest')
def zr1(x,y): return float(zr(x,y)[0])
def tr(z): t=np.clip((z-1.6)/18.,0,1);return 3.72-1.42*t**.82
def tower_window(m,L,a,z,g,w=.62,h=1.25):
    r=tr(z);A=rotz(a)@trans(0,-r,z)@rotx(-3.5)
    for s in(-1,1): m.box((s*(w/2+.11),-.02,0),(.22,.34,h+.1),'ashlar',M=A,bevel=.02)
    m.box((0,-.05,h/2+.15),(w+.62,.44,.26),'ashlar',M=A,bevel=.03);m.box((0,-.08,-h/2-.10),(w+.60,.50,.18),'ashlar',M=A,bevel=.03);m.box((0,.10,0),(w,.10,h),'pane_dark',M=A)
    L.append(LQ(*[xf(np.array(p),A) for p in((-w/2,.035,-h/2),(w/2,.035,-h/2),(w/2,.035,h/2),(-w/2,.035,h/2))],spd='window',L=12,group=g));m.box((0,.01,0),(.045,.05,h),'trim_white',M=A);[m.box((0,.01,zz),(w,.05,.04),'trim_white',M=A) for zz in(-h/6,h/6)]
def ring(mb,prof,n,M):
    """閉じた断面の回転体(角は立てたまま、周方向だけ滑らか)。prof は反時計回り(r,z)"""
    p=list(prof)+[prof[0]]
    for a,b in zip(p[:-1],p[1:]): mb.lathe([a,b],n,'x',M=M,caps=False)
def fresnel(zc,M=None):
    """第1等級風の回転対称レンズ: 中央の凸帯 + 屈折段 + 上下の全反射プリズム環"""
    M=I4() if M is None else M;g=MB();n=72;ri=.80;out=[]
    a=np.linspace(-1,1,7);bul=[(.875+.075*(1-t*t),t*.20) for t in a];g_=[(ri,-.20)]+bul+[(ri,.20)];ring(g,g_,n,M@trans(0,0,zc))
    f=.86
    for s in(-1,1):
        for i in range(6):   # 屈折段: 外へ行くほど傾く鋸歯
            z0=.215+i*.118;z1=z0+.108;sl=.030+.016*i;p=[(ri,z0),(.875+sl,z0),(.868,z1),(ri,z1)];p=[(r,z*s) for r,z in p];ring(g,p if s>0 else p[::-1],n,M@trans(0,0,zc))
        for i in range(7):   # 全反射環: 光源を囲む弧の上に並ぶ三角断面
            t=np.radians(47+i*5.6);R=1.17;c=np.array([R*np.cos(t),R*np.sin(t)]);u=np.array([-np.sin(t),np.cos(t)]);v=np.array([np.cos(t),np.sin(t)]);h=.056;p=[c-u*h-v*.045,c-u*h*.2+v*.075+np.array([.02,-.02]),c+u*h-v*.030]
            p=[(q[0],q[1]*s) for q in p];ar=sum(p[k][0]*p[(k+1)%3][1]-p[(k+1)%3][0]*p[k][1] for k in range(3));ring(g,p if ar>0 else p[::-1],n,M@trans(0,0,zc))
    return g
def gull(m,M,fly=False,rng=None):
    m.lathe([(0,-.24),(.05,-.18),(.10,-.02),(.095,.08),(.05,.17),(0,.20)],8,'sailcloth',M=M@trans(0,0,.17)@rotx(72));m.sphere((0,-.20,.30),(.052,.06,.055),'sailcloth',8,6,M=M);m.cyl(xf(np.array([0,-.25,.295]),M),xf(np.array([0,-.33,.28]),M),.014,'gold_paint',r1=.004,n=5)
    if fly:
        for s in(-1,1): w=np.array([[(s*.04,-.09,.22),(s*.04,.09,.21)],[(s*.32,-.13,.36),(s*.32,.06,.35)],[(s*.68,-.03,.28),(s*.72,.06,.27)]]);w=w if s>0 else w[::-1];m.grid(w,'slate',M=M);m.grid(w[::-1]-[0,0,.012],'sailcloth',M=M)
    else:
        for s in(-1,1): m.sphere((s*.075,.05,.19),(.03,.17,.075),'slate',7,5,M=M);m.cyl(xf(np.array([s*.035,-.01,0]),M),xf(np.array([s*.035,-.01,.10]),M),.008,'gold_paint',n=4)
def tower(o):
    m=MB(11);L=[];ice=MB(3);rng=np.random.default_rng(12);T0=trans(0,0,TZ)
    m.lathe([(4.75,-2.5),(4.65,.0),(4.65,.35),(4.42,.42),(4.30,1.35),(4.38,1.42),(4.38,1.62),(tr(1.6)+.03,1.72)],64,'ashlar',M=T0,smooth=False)
    zs=np.linspace(1.62,19.6,6)
    for i in range(5):
        z=np.linspace(zs[i],zs[i+1],9);m.lathe(np.stack([tr(z),z],-1),72,['farshore_lh_white','farshore_lh_red'][i%2],M=T0,caps=False)
        if i: m.lathe([(tr(zs[i])-.02,zs[i]-.09),(tr(zs[i])+.07,zs[i]-.06),(tr(zs[i])+.07,zs[i]+.06),(tr(zs[i])-.02,zs[i]+.09)],72,'ashlar',M=T0,caps=False)
    for i in range(9): tower_window(m,L,-34-38+i*47,3.4+i*1.92,10+i) if i%1==0 else 0
    # 戸口
    A=T0@rotz(24)@trans(0,-4.0,0);m.box((0,.05,1.75),(2.3,1.3,3.5),'ashlar',M=A,bevel=.04);m.box((0,-.63,1.42),(1.15,.08,2.35),'door_red',M=A);[m.box((x,-.68,z),(.40,.05,.80),'door_red',M=A,bevel=.02) for x in(-.26,.26) for z in(.85,1.85)];m.box((0,-.72,2.80),(1.9,.35,.16),'ashlar',M=A);m.poly(xf(np.array([(-1.25,-.72,3.3),(1.25,-.72,3.3),(0,-.72,4.05)]),A),'ashlar');[G.slab(m,xf(np.array([(-1.42,-.95,3.26),(0,-.95,4.12),(0,.8,4.12),(-1.42,.8,3.26)] if s<0 else [(0,-.95,4.12),(1.42,-.95,3.26),(1.42,.8,3.26),(0,.8,4.12)]),A),.12,'copper_green') for s in(-1,1)]
    for i in range(6): m.box((0,-1.0-i*.36,.05-.19*i-.8),(2.0+.12*i,.42,1.6),'granite',M=A,bevel=.02)
    c=G.Ctx(rng);c.m=m;G.lamp(c,A@trans(1.35,-.62,2.45),L=480);c.g+=100;L+=[dict(l,group=99) for l in c.L]
    # 持送り + 回廊
    zg=20.55;m.lathe([(tr(19.6)-.02,19.6),(tr(19.6)+.10,19.66),(tr(19.6)+.12,19.80),(2.42,19.95),(2.55,20.18),(3.52,20.42),(3.62,20.45),(3.62,20.72),(3.55,20.75),(1.5,20.78)],72,'ashlar',M=T0,caps=False,smooth=False)
    for i in range(20): B=T0@rotz(i*18);m.sweep(xf(np.array([(0,-2.28,19.55),(0,-2.55,19.82),(0,-3.05,20.18),(0,-3.46,20.38)]),B),[(-.11,-.16),(.11,-.16),(.11,.16),(-.11,.16)],'ashlar',smooth=False)
    def rail(r,z,h,n,mat='iron',cross=True):
        t=np.linspace(0,2*np.pi,n+1)[:-1];P=lambda rr,zz:np.stack([rr*np.cos(t),rr*np.sin(t),np.full(n,zz)],-1)
        for q,rad in((h,.045),(h*.62,.022),(h*.12,.028)): m.tube(xf(P(r,z+q),T0),rad,mat,n=6,closed=True)
        for i in range(n):
            p=np.array([r*np.cos(t[i]),r*np.sin(t[i]),z]);k=i%3==0;m.cyl(xf(p,T0),xf(p+[0,0,h+(.10 if k else 0)],T0),.036 if k else .016,mat,n=6 if k else 4)
            if k: m.sphere(xf(p+[0,0,h+.13],T0),.055,mat,7,5)
        # 手すりの氷衣と氷柱
        for i in range(n):
            if nt.fbm(np.array([[i*.21,z]]),1.,2,seed=6)[0]>-.05: a=xf(np.array([r*np.cos(t[i]),r*np.sin(t[i]),z+h-.02]),T0);b=xf(np.array([r*np.cos(t[(i+1)%n]),r*np.sin(t[(i+1)%n]),z+h-.02]),T0);S.icicles(rng,a,b,step=.09,lmax=.34,rmax=.016,mb=ice,skip=.2)
    rail(3.45,20.76,1.15,54);t=np.linspace(0,2*np.pi,61);e=np.stack([3.6*np.cos(t),3.6*np.sin(t),np.full(61,20.46)],-1);e=xf(e,T0)
    for a,b in zip(e[:-1],e[1:]): S.icicles(rng,a,b,step=.12,lmax=.85,rmax=.026,mb=ice,skip=.25)
    # 当直室
    m.lathe([(2.12,20.75),(2.12,22.75),(2.30,22.85),(2.42,22.95),(2.42,23.08),(2.05,23.12)],64,'farshore_lh_white',M=T0,caps=False,smooth=False)
    for i in range(8):
        a=-20+i*45;B=T0@rotz(a)@trans(0,-2.12,21.9)
        if i==3: m.box((0,-.02,-.25),(.8,.10,1.9),'door_red',M=B);continue
        m.lathe([(.25,-.02),(.36,-.02),(.36,.10),(.25,.10),(.25,-.02)],18,'brass',M=B@rotx(90),caps=False,smooth=False);k=np.arange(16)*np.pi/8;L.append(LM(MB().poly(xf(np.stack([.25*np.cos(k),np.full(16,-.015),.25*np.sin(k)],-1),B),'x'),spd='window',L=12,group=30+i))
    # 灯室
    n=16;R=1.92;zb,zt=23.10,26.75;m.lathe([(R+.05,zb),(R+.05,zb+.42),(R+.12,zb+.46),(R+.12,zb+.55),(R-.10,zb+.58)],n*2,'iron',M=T0,caps=False,smooth=False)
    for i in range(n):
        a=i*2*np.pi/n;b=(i+1)*2*np.pi/n;p=lambda q,z:xf(np.array([R*np.cos(q),R*np.sin(q),z]),T0);m.cyl(p(a,zb+.5),p(a,zt),.034,'iron',n=6)
        for z in(zb+1.55,zb+2.55): m.cyl(p(a,z),p(b,z),.018,'iron',n=4)
        g=.05   # 桟の角に残る霜(すりガラス質の氷)
        for q0,q1 in((a,b),(b,a)): f=np.array([p(q0,zb+.6),p(q0*(.72)+q1*.28,zb+.6),p(q0,zb+1.05)]);m.poly(f if q0<q1 else f[::-1],'snow_fine')
    m.lathe([(R+.06,zt-.06),(R+.20,zt),(R+.34,zt+.02),(R+.36,zt+.12),(R+.18,zt+.20)],48,'copper_green',M=T0,caps=False,smooth=False)
    th=np.linspace(0,np.pi/2,14);m.lathe(np.stack([(R+.20)*np.cos(th)**.92,zt+.18+1.62*np.sin(th)],-1),48,'copper_green',M=T0,caps=False)
    for i in range(16): a=i*22.5;q=np.stack([np.zeros(14),-((R+.23)*np.cos(th)**.92),zt+.18+1.65*np.sin(th)],-1);m.tube(xf(q,T0@rotz(a)),.035,'copper_green',n=5)
    zv=zt+1.72;m.lathe([(.34,zv),(.34,zv+.28),(.48,zv+.34),(.40,zv+.55),(.16,zv+.72),(.07,zv+.80),(.05,zv+1.15),(.12,zv+1.22),(.16,zv+1.34),(.12,zv+1.46),(.03,zv+1.55),(.02,zv+3.1),(0,zv+3.15)],20,'copper_green',M=T0)
    B=T0@trans(0,0,zv+2.1)@rotz(-32);m.cyl(xf(np.array([-.75,0,0]),B),xf(np.array([.85,0,0]),B),.018,'gold_paint',n=5);m.poly(xf(np.array([(.80,.012,-.14),(1.12,.012,0),(.80,.012,.14)]),B)[::-1],'gold_paint');m.poly(xf(np.array([(.80,-.012,-.14),(1.12,-.012,0),(.80,-.012,.14)]),B),'gold_paint')
    fish=np.array([(-.95,-.17),(-.68,0),(-.45,-.13),(-.15,-.12),(.08,0),(-.15,.13),(-.45,.12),(-.68,.03),(-.95,.19),(-.86,0)]);m.extrude(fish,.03,'gold_paint',M=B@trans(0,.015,.34)@rotx(90));m.cyl(xf(np.array([0,0,0]),B),xf(np.array([0,0,.36]),B),.015,'gold_paint',n=5)
    for i,(dx,dy) in enumerate(((1,0),(0,1),(-1,0),(0,-1))): m.cyl(xf(np.array([0,0,zv+1.78]),T0),xf(np.array([dx*.42,dy*.42,zv+1.78]),T0),.012,'iron',n=4);m.box((dx*.48,dy*.48,zv+1.78),(.10,.10,.14),'iron',M=T0)
    # レンズ + 光源 + 台座
    zc=25.05;m.lathe([(1.0,zb-.1),(.95,zb+.10),(.45,zb+.18),(.40,zb+.36),(1.1,zb+.44),(1.18,zb+.50),(1.18,zb+.56)],28,'brass',M=T0);m.lathe([(.16,zb+.5),(.14,zc-1.02),(.30,zc-.98),(.30,zc-.88)],12,'brass',M=T0)
    for i in range(8): a=i*np.pi/4+.2;m.cyl(xf(np.array([1.24*np.cos(a),1.24*np.sin(a),zb+.5]),T0),xf(np.array([1.24*np.cos(a),1.24*np.sin(a),zc+1.36]),T0),.018,'brass',n=5)
    m.lathe([(1.26,zc+1.34),(1.26,zc+1.40),(.65,zc+1.56),(.2,zc+1.62)],28,'brass',M=T0,caps=False);lens=fresnel(0.,T0@trans(0,0,zc)@scale(1.26,1.26,1.16));t=np.radians(np.linspace(8,172,25));pn=np.stack([np.stack([1.78*np.cos(t),1.78*np.sin(t),np.full(25,z)],-1) for z in np.linspace(zb+.6,zt+.1,5)],1);m.grid(xf(pn,T0)[::-1],'farshore_lamp_back');m.grid(xf(pn*[1.012,1.012,1],T0),'iron')
    g=MB();g.lathe([(.0,zc-.86),(.27,zc-.80),(.31,zc-.4),(.31,zc+.4),(.27,zc+.80),(0,zc+.86)],16,'x',M=T0);L.append(LM(g,spd='lighthouse',L=6400,group=1))
    # 雪払いをする灯台守(回廊)
    from core.folk import folk
    k=folk(np.random.default_rng(5),'carry',1.74,coat='cloth_blue');B=T0@rotz(-38)@trans(0,-2.85,20.78);m.add(k,B);m.cyl(xf(np.array([.15,-.45,.55]),B),xf(np.array([.05,-.2,1.5]),B),.018,'wood_light',n=5);m.box((.17,-.5,.35),(.42,.05,.40),'wood_mid',M=B)
    [gull(m,T0@rotz(a)@trans(0,-3.45,21.93)@rotz(rng.uniform(0,360))) for a in(12,31,-75)]
    f=snowed(m,.20,.09,seed=4,exclude=('iron','brass','gold_paint','cloth_blue'));o.proto('tower',f,L,{'lead_crystal':lens.build(),'icicle':ice.build()});o.place('tower',I4()@ML,seed=3)
def dimw(L,k=.66): return [dict(l,L=l['L']*k) if l['L']<60 else l for l in L]
def keeper(o):
    rng=np.random.default_rng(31)
    ex=extras(['wood','barrels','bench','sled','garland'],rng)
    h=G.house(np.random.default_rng(77),w=9.4,d=7.6,floors=2,fh=(2.8,2.5),wall='plank_white',base='rubble',roof='rooftile',trim='trim_red',pitch=48,axis='x',dormers=3,chim=2,lit=.85,shutters='trim_red',door='door_red',snow=.24,snow_res=.075,ice_len=.6,extra=ex);o.proto('keeper',h['mesh'],dimw(h['lights']),h['special']);o.place('keeper',ML@trans(-13.4,.2,HZ+.02)@rotz(-7),seed=8)
    h=G.house(np.random.default_rng(78),w=4.6,d=4.0,floors=1,fh=(2.4,),wall='rubble',wall0='rubble',roof='slate',trim='trim_white',pitch=44,axis='y',dormers=0,chim=1,lit=1.,snow_res=.07);o.proto('oilstore',h['mesh'],dimw(h['lights']),h['special']);o.place('oilstore',ML@trans(9.2,2.9,5.0)@rotz(9),seed=2)
    h=G.house(np.random.default_rng(79),w=5.0,d=6.4,floors=1,fh=(2.6,),wall='vplank_red',roof='shingle',trim='trim_white',pitch=46,axis='y',dormers=0,chim=0,lit=.9,snow_res=.075,blank=.4,extra=extras(['nets','ladder'],rng));o.proto('boathouse',h['mesh'],dimw(h['lights']),h['special']);o.place('boathouse',ML@trans(19.6,-4.4,1.75)@rotz(-10),seed=5)
def stairs_path(m,P,w=1.3,tread=.34,rail=True,L=None):
    p,s=resample(np.asarray(P,float),tread);t,n=tangents(p);yaw=np.degrees(np.arctan2(t[:,1],t[:,0]))
    for i in range(len(p)): m.box((0,0,-.45),(tread*1.12,w,.9),'granite',M=trans(*p[i])@rotz(yaw[i]),bevel=.015);m.box((.03,0,.03),(tread*.8,w*.82,.06),'snow_packed',M=trans(*p[i])@rotz(yaw[i]),bevel=.02)
    if rail:
        for e in(-1,1):
            q=np.concatenate([p[:,:2]+n*e*(w/2+.06),p[:,2:]+.95],1);k=np.arange(0,len(p),5);[m.cyl(q[i]-[0,0,1.5],q[i]+[0,0,.05],.035,'iron',n=5) for i in k]
            for a,b in zip(k[:-1],k[1:]): m.tube(catenary(q[a],q[b],.10,6),.018,'rope',n=5)
    return p
def grounds(o):
    """島の庭: 石段、柵、旗竿、物干し、霧鐘、荷揚げ場、起重機、小舟、人"""
    from core.folk import folk
    m=MB(41);L=[];ice=MB(6);rng=np.random.default_rng(42)
    # 岸壁(荷揚げ場)
    qx=(8.5,20.5);m.box((14.5,-10.8,.2),(12.,5.2,3.2),'ashlar');m.box((14.5,-10.8,1.86),(12.3,5.5,.18),'granite',bevel=.04)
    for x in np.arange(9.4,20.4,2.7): m.lathe([(.18,1.95),(.14,2.25),(.24,2.38),(.24,2.46),(.0,2.52)],10,'iron',M=trans(x,-13.0,0));m.tube([(x,-13.2,2.2),(x+.3,-13.6,1.5),(x+.7,-13.62,1.1),(x+1.3,-13.6,1.6)],.03,'rope',n=5)
    for i in range(7): m.box((8.3-.0,-12.2+0*i,1.85-.28*i),(.36+.7*i,1.5,.28),'granite',bevel=.02)
    for x in(10.,13.,16.,19.): m.box((x,-13.62,.55),(.28,.24,2.6),'wood_wet')
    # 石段: 荷揚げ場→塔の庭→家、塔→油庫
    stairs_path(m,[(11.,-8.4,1.95),(9.4,-7.0,3.1),(7.6,-6.4,4.4),(5.8,-5.8,5.7),(4.6,-5.4,6.5),(3.6,-5.3,7.0)],1.5)
    stairs_path(m,[(-5.2,-2.4,7.1),(-7.0,-2.8,6.7),(-9.4,-2.2,6.35),(-13,-1.7,6.25)],1.3,.5)
    stairs_path(m,[(5.0,1.5,7.0),(6.6,1.7,5.8),(8.4,1.4,5.05)],1.1);stairs_path(m,[(15.6,-7.6,1.9),(17.2,-6.4,1.9),(18.6,-6.2,1.8)],1.4,.5,False)
    # 起重機(木製デリック)
    A=trans(17.6,-11.6,1.95)@rotz(-28);m.box((0,0,.15),(1.7,1.7,.3),'timber_tar',M=A,bevel=.03);m.cyl(xf(np.array([0,0,.2]),A),xf(np.array([0,0,5.6]),A),.17,'timber_tar',r1=.12,n=9);tip=np.array([3.9,0,6.3]);m.cyl(xf(np.array([.1,0,1.1]),A),xf(tip,A),.12,'timber_tar',r1=.08,n=8)
    for s in(-1,1): m.cyl(xf(np.array([-1.7,s*1.2,.0]),A),xf(np.array([0,0,5.3]),A),.08,'timber_tar',n=6)
    m.cyl(xf(np.array([0,0,5.5]),A),xf(tip,A),.018,'rope',n=4);m.cyl(xf(np.array([0,0,5.6]),A),xf(np.array([-2.4,0,.1]),A),.02,'rope',n=4);m.cyl(xf(tip,A),xf(tip-[0,0,3.3],A),.02,'rope',n=4);m.lathe([(.2,-.3),(.24,-.3),(.24,.3),(.2,.3)],10,'wood_mid',M=A@trans(.1,0,1.1)@rotx(90));m.cyl(xf(np.array([.1,-.5,1.1]),A),xf(np.array([.1,-.5,1.5]),A),.02,'iron',n=5)
    m.box(tip-[0,0,3.8],(.95,.8,.75),'wood_light',M=A,bevel=.02);[m.box(tip-[0,0,3.8]+[x,0,0],(.06,.84,.79),'rope',M=A) for x in(-.25,.25)];m.tube([xf(tip-[.45,0,3.42],A),xf(tip-[0,0,3.0],A),xf(tip-[-.45,0,3.42],A)],.018,'rope',n=4);S.icicles(rng,xf(np.array([.6,0,1.6]),A),xf(tip-[.2,0,.15],A),lmax=.5,mb=ice)
    for i in range(7): crate(m,trans(10.2+.85*(i%4)+.4*(i//4),-9.4-.15*(i%2),1.95+.56*(i//4))@rotz(rng.normal(0,7)),s=.72)
    for i in range(5): barrel(m,trans(12.8+.7*i,-8.9-.3*(i%2),1.95))
    # 樅の木を積んだ舟(小さな物語)。俯瞰で樅と分かるよう、灯りの橙から離した暗い水面に、赤い舟と大きめの樅(監査E3-41)
    B=trans(14.6,-19.4,-.08)@rotz(-62);boat(m,B,L=8.4,mat='cloth_red',oars=False);rv=hull_grid(8.4,8.4*.36,8.4*.15,8.4*.05)[:,-1];rv=np.concatenate([rv,rv[::-1]*[-1,1,1]])*[.93,.95,0]+[0,0,.98];m.poly(xf(rv,B),'snow_fine');fir=TR.conifer(np.random.default_rng(8),5.5,1,snow=0.,slim=.23);m.add(fir,B@trans(.0,-2.75,1.45)@rotx(-88))   # 舟底の雪の上に寝かせ、樅の三角の輪郭を見せる
    m.tube([xf(np.array([-.5,-.6,.8]),B),xf(np.array([0,-.5,1.35]),B),xf(np.array([.5,-.6,.8]),B)],.03,'rope',n=5)
    m.add(folk(np.random.default_rng(21),'carry',1.7,coat='cloth_red'),B@trans(-.1,3.15,.8)@rotz(180));m.add(folk(np.random.default_rng(22),'stand',1.72),B@trans(0,-3.45,.8)@rotz(170));m.cyl(xf(np.array([.3,2.6,.7]),B),xf(np.array([.3,2.6,1.7]),B),.03,'wood_dark',n=5);li=MB();li.lathe([(.07,0),(.10,.26)],6,'x',M=B@trans(.3,2.6,1.72),smooth=False);L.append(LM(li,spd='oil',L=140,group=201));m.lathe([(.13,.27),(.02,.42)],6,'iron',M=B@trans(.3,2.6,1.72))
    m.tube(catenary(xf(np.array([0,4.0,.95]),B),(12.1,-13.0,2.3),.9,12),.022,'rope',n=5)
    m.add(folk(np.random.default_rng(23),'stand',1.62,coat='curtain_red'),trans(12.6,-11.8,1.95)@rotz(15));m.add(folk(np.random.default_rng(24),'child',1.1),trans(13.4,-11.9,1.95)@rotz(-10));m.add(folk(np.random.default_rng(25),'walk',1.7),trans(-9.2,-2.7,6.42)@rotz(95))
    # 引き上げた舟と滑り
    for s in(-.5,.5): m.box((0,0,0),(.16,7.5,.16),'timber_tar',M=trans(20.6+s,-9.0,.95)@rotz(-10)@rotx(14))
    boat(m,trans(23.6,-3.4,2.1)@rotz(28)@rotx(4),L=4.6,mat='hull_white');boat(m,trans(15.6,-2.8,2.9)@rotz(75)@rotx(178)@trans(0,0,-.75),L=4.0,mat='hull_blue',flip=True)
    # 庭の柵(崖際)と物干し、旗竿、雪だるま、霧鐘
    R=np.array([(-20.,-1.5),(-18.4,-3.4),(-15,-4.3),(-11,-4.4),(-7.8,-4.9),(-4.8,-6.0),(-1.5,-6.7)]);z=np.maximum(zr(R[:,0],R[:,1]),4.8)
    for i in range(len(R)-1): fence(m,(*R[i],z[i]-.05),(*R[i+1],z[i+1]-.05),h=.9,mat='trim_white',step=.19)
    for x in(-23.4,-20.0): m.cyl((x,1.2,zr1(x,1.2)-.4),(x,1.2,7.3),.06,'wood_dark',n=6)
    a=np.array([-23.4,1.2,7.2]);b=np.array([-20.0,1.2,7.2]);m.tube(catenary(a,b,.14,14),.012,'rope',n=4)
    for i,(mt,w,hh) in enumerate((('cloth_red',.5,.8),('cloth_cream',.75,1.05),('cloth_blue',.5,.75),('cloth_cream',.45,.6))):
        x=-23.0+i*.78;zt=7.2-.14*4*((x+23.4)/3.4)*(1-(x+23.4)/3.4);u=np.linspace(0,1,7);v=np.linspace(0,1,6);U,W=np.meshgrid(u,v,indexing='ij');V=np.stack([x+U*w,1.2+.05*np.sin(U*9+i)*W+.16*W**2,zt-W*hh],-1);m.grid(V,mt);m.grid(V[::-1]+[0,.015,0],mt)
    m.cyl((-5.6,3.5,6.6),(-5.6,3.5,15.2),.075,'trim_white',r1=.045,n=8);m.sphere((-5.6,3.5,15.3),.10,'gold_paint',8,6);U,W=np.meshgrid(np.linspace(0,1,18),np.linspace(0,1,8),indexing='ij');V=np.stack([-5.55+1.95*U,3.5+.20*np.sin(U*8.5)*U**.5,14.95-1.15*W-.28*U**1.4+.05*np.sin(U*8.5+W)],-1)
    for a_,b_,mt in((0,6,'farshore_flag'),(5,9,'cloth_cream'),(8,18,'farshore_flag')): m.grid(V[a_:b_],mt);m.grid(V[a_:b_][::-1]+[0,.01,0],mt)
    for z_,r_ in((.40,.46),(1.05,.33),(1.52,.22)): m.sphere((-8.1,-1.0,6.55+z_),r_,'snow_fine',14,10)
    m.cyl((-8.1,-1.0,8.24),(-8.1,-1.0,8.52),.15,'timber_tar',n=10);m.cyl((-8.1,-1.0,8.22),(-8.1,-1.0,8.25),.25,'timber_tar',n=12);m.cyl((-8.1,-1.2,8.05),(-8.14,-1.48,8.02),.03,'canvas_red',r1=.005,n=6);[m.cyl((-8.1+s*.3,-1.0,7.65),(-8.1+s*.85,-1.1,8.0),.018,'bark',n=4) for s in(-1,1)];m.tube([(-8.1+.24*np.cos(t),-1.0+.24*np.sin(t),7.90) for t in np.linspace(0,6.28,13)[:-1]],.05,'cloth_red',n=6,closed=True)
    Bz=trans(4.6,-6.6,zr1(4.6,-6.6)-.1);[m.box((s*.6,0,1.2),(.14,.14,2.6),'wood_dark',M=Bz) for s in(-1,1)];[G.slab(m,xf(np.array([(-.95,-.6,2.45),(.95,-.6,2.45),(.95,0,2.95),(-.95,0,2.95)] if s<0 else [(.95,.6,2.45),(-.95,.6,2.45),(-.95,0,2.95),(.95,0,2.95)]),Bz),.07,'shingle','wood_dark') for s in(-1,1)];m.lathe([(.36,1.55),(.33,1.62),(.24,1.85),(.20,2.1),(.05,2.2)],14,'brass',M=Bz)
    # 街灯
    for x,y in((10.2,-8.7),(19.6,-9.1),(4.4,-4.4),(-5.4,-4.2),(-10.5,-3.4),(-18.8,-2.0),(6.8,3.0),(16.6,-6.9)):
        lm,ll=lamp_post(2.9,L=430 if y>-8 else 230,r=.10,base=1.2);z_=max(zr1(x,y),1.95 if y<-8 else -1);A=trans(x,y,z_-.03);m.add(lm,A);L+=[dict(l,V=xf(l['V'],A),group=300+int(x*10)) for l in ll]
    for x,y in((-24.5,-3.5),(-26.6,-1.2),(2.6,-12.4),(4.2,-13.3),(27.2,5.4),(-35.,-6.6),(-19.4,-9.),(33.9,-5.8)): gull(m,trans(x,y,zr1(x,y)+.12)@rotz(rng.uniform(0,360)))
    for i in range(7): gull(m,trans(rng.uniform(-30,32),rng.uniform(-14,8),rng.uniform(9,30))@rotz(rng.uniform(-90,90))@rotx(rng.uniform(-15,15))@roty(rng.uniform(-25,25)),fly=True)
    f=snowed(m,.13,.12,seed=9,exclude=('rope','iron','cloth_red','cloth_cream','cloth_blue','curtain_red','farshore_flag','sailcloth','slate','gold_paint','brass','fir','wood_wet','snow_packed'));o.proto('grounds',f,L,{'icicle':ice.build()});o.place('grounds',ML,seed=4)
def rocks(n=6,res=.10):
    o=[]
    for i in range(n):
        rng=np.random.default_rng(i+200);ax=nrm(rng.normal(size=(14,3)));d=rng.uniform(.62,.95,14)
        def f(P): q=P/np.array([1.25,1.,.78]);v=np.max(q@ax.T-d,axis=-1);return (v+.10*nt.fbm(P,1.6,4,seed=i))*.8
        V,F,N=D.mesh(f,(-1.9,-1.7,-1.4),(1.9,1.7,1.4),res,project=1);m=MB(i);zc=V[F].mean(1)[:,2];m.raw(V,F,['rock_dark','rock'][i%2],N=N,r=rng.random());o.append((m.build(),snowed(m,.18,.08 if res<.12 else .13,seed=i,min_nz=.5)))
    return o
BW=np.array([(-184,470.5),(-196,461),(-212,441),(-228,412),(-241,375),(-250,330),(-255,280),(-257,230),(-254,185),(-251.5,160),(-251.,150),(-251.6,144.5)],float);MOLE=np.array([(28.,-5.),(33,-9),(38,-14.5),(42.5,-21.5),(45.,-29.)])
def causeway(o,path,name,wide=4.8,zt=3.0,sea=1,rail=True,prints=60.,seed=0,red=None,tip=None):
    """捨石 + ケーソン(12m ごとに目地と微小なずれ) + 胸壁 + 手すり + 雪(足跡)"""
    from core.folk import folk
    m=MB(seed);ice=MB(seed);rng=np.random.default_rng(seed+90);p=spline(path,int(np.linalg.norm(np.diff(path,axis=0),axis=1).sum()/.75));t,n=tangents(p);s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]);Ln=s[-1];L=[]
    seg=11.4
    for k in range(int(Ln/seg)+1):
        a,b=k*seg+.05,min((k+1)*seg-.05,Ln)
        if b-a<1: continue
        u=np.linspace(a,b,7);q=np.stack([np.interp(u,s,p[:,j]) for j in(0,1)],-1);nn=np.stack([np.interp(u,s,n[:,j]) for j in(0,1)],-1)*sea;j=rng.normal(0,.05);z=zt+rng.normal(0,.035);w=wide/2;q=q+nn*j
        sec=[(-w,-2.5),(-w,z-.32),(-w-.10,z-.30),(-w-.10,z),(w-.95,z),(w-.95,z+1.05),(w-1.05,z+1.08),(w-1.05,z+1.24),(w+.06,z+1.24),(w+.06,z+1.08),(w,z+1.05),(w,-2.5)]
        V=np.stack([np.concatenate([q+nn*c,np.full((7,1),zz)],1) for c,zz in sec],1);V=V if sea>0 else V[:,::-1];m.grid(V[:,::1],'ashlar' if k%5 else 'granite',smooth=False)
        for e,fl in((0,False),(-1,True)): m.poly(V[e],'ashlar',flip=fl)
    # 雪面(足跡つき)
    def strip(a,b,ds,dc,c0,c1,zz,foot):
        u=np.arange(a,b+ds*.5,ds);v=np.arange(c0,c1+dc*.5,dc);q=np.stack([np.interp(u,s,p[:,j]) for j in(0,1)],-1);nn=np.stack([np.interp(u,s,n[:,j]) for j in(0,1)],-1)*sea;V=np.concatenate([q[:,None]+nn[:,None]*v[None,:,None],np.zeros((len(u),len(v),1))],-1);e=np.minimum(v-c0,c1-v);h=.15*np.sqrt(np.clip(e/.28,0,1));Z=zz+h[None]*(1+.35*nt.fbm(V[...,:2],1/1.7,4,seed=seed+4))+.18*np.exp(-((v-c1)/.5)**2)[None]*(zz<zt+.5)
        if foot:
            U,W=np.meshgrid(u,v,indexing='ij')
            for tk,(cc,off,am) in enumerate(((-.75,0,1.),(.15,.33,.8),(-.35,.2,.55))):
                wob=.22*np.sin(U*.21+tk*2)+cc;st=.72;k=np.round((U+off)/st);du=(U+off)-k*st;lat=W-wob-np.where(k%2==0,.12,-.12);dd=np.hypot(du/.155,lat/.065);Z-=am*.085*np.exp(-dd**4)-.018*am*np.exp(-((dd-1.45)/.35)**2)
        V[...,2]=np.maximum(Z,zz-.02);V=V if sea>0 else V[:,::-1];m.grid(V,'snow_fine')
    w=wide/2;strip(0,min(prints,Ln),.12,.10,-w-.06,w-1.0,zt+.01,True)
    if Ln>prints: strip(prints,Ln,.9,.3,-w-.06,w-1.0,zt+.01,False)
    strip(0,Ln,.8,.18,w-1.03,w+.04,zt+1.24,False)
    if rail:   # 氷に覆われた手すり(港側)
        u=np.arange(1.,Ln-.5,2.4);q=np.stack([np.interp(u,s,p[:,j]) for j in(0,1)],-1)-np.stack([np.interp(u,s,n[:,j]) for j in(0,1)],-1)*sea*(w-.12);top=np.concatenate([q,np.full((len(q),1),zt+1.02)],1)
        for i,a in enumerate(top):
            m.cyl(a-[0,0,1.1],a+[0,0,.05],.045,'iron',n=6)
            if i<len(top)-1:
                b=top[i+1];m.cyl(a,b,.032,'iron',n=6);m.cyl(a-[0,0,.45],b-[0,0,.45],.022,'iron',n=5);g=nt.fbm(np.stack([np.arange(9)*.3+i*2.4,np.zeros(9)],-1),1/2.2,3,seed=seed+8);r=np.clip(.035+.05*(g+.25),0,.10)
                if r.max()>.045: m.tube(np.linspace(a,b,9)+[0,0,.012],np.maximum(r,.034),'farshore_ice',n=7)
                if s[-1]<80 or i<40: S.icicles(rng,a-[0,0,.02],b-[0,0,.02],step=.22,lmax=.30,rmax=.017,mb=ice,skip=.45)
    # 灯り
    for i,u in enumerate(np.arange(9.,Ln-4,24.)):
        lm,ll=lamp_post(3.2,L=430,base=.2);a=np.array([np.interp(u,s,p[:,j]) for j in(0,1)])+np.array([np.interp(u,s,n[:,j]) for j in(0,1)])*sea*(w-1.35);A=trans(*a,zt+.02);m.add(lm,A);L+=[dict(l,V=xf(l['V'],A),group=400+i) for l in ll]
    def beacon(at,z,spd,Lh):
        A=trans(at[0],at[1],z);m.lathe([(1.35,-.5),(1.3,.35),(1.05,.45),(.95,.5),(.70,3.9),(.98,4.05),(1.05,4.2),(.55,4.25)],20,'farshore_lh_red' if spd=='lantern_red' else 'hull_green',M=A);m.lathe([(1.0,1.6),(1.0,2.4),(.86,2.42)],20,'farshore_lh_white',M=A@scale(.92,.92,1),caps=False);t=np.arange(10)*np.pi/5
        for a in t: m.cyl(xf(np.array([.95*np.cos(a),.95*np.sin(a),4.2]),A),xf(np.array([.95*np.cos(a),.95*np.sin(a),4.95]),A),.018,'iron',n=4)
        m.tube(xf(np.stack([.95*np.cos(t),.95*np.sin(t),np.full(10,4.95)],-1),A),.025,'iron',n=5,closed=True);m.lathe([(.42,5.15),(.46,5.22),(.30,5.5),(.05,5.62),(.03,6.0),(0,6.02)],12,'iron',M=A);[m.cyl(xf(np.array([.36*np.cos(a),.36*np.sin(a),4.25]),A),xf(np.array([.36*np.cos(a),.36*np.sin(a),5.2]),A),.016,'iron',n=4) for a in t[::2]];g=MB();g.lathe([(.22,4.40),(.25,4.7),(.22,5.02)],10,'x',M=A);L.append(LM(g,spd=spd,L=Lh,group=500));ladder(m,xf(np.array([0,-1.32,.2]),A),xf(np.array([0,-1.0,4.1]),A),.4)
    if red is not None: u=red;a=np.array([np.interp(u,s,p[:,j]) for j in(0,1)])+np.array([np.interp(u,s,n[:,j]) for j in(0,1)])*sea*(w-1.);beacon(a,zt+1.2,'lantern_red',260)
    if tip: a=p[-1]-t[-1]*1.9;beacon(a,zt,'lantern_green',300)
    for i,(u,c,ps) in enumerate(((21,-.7,'walk'),(22.2,-.2,'walk'),(47,-.4,'carry'),(128,-.5,'walk'),(131,.2,'child'))):
        if u<Ln-5: a=np.array([np.interp(u,s,p[:,j]) for j in(0,1)]);nn=np.array([np.interp(u,s,n[:,j]) for j in(0,1)])*sea;tt=np.array([np.interp(u,s,t[:,j]) for j in(0,1)]);m.add(folk(np.random.default_rng(50+i+seed),ps),trans(*(a+nn*c),zt+.10)@rotz(np.degrees(np.arctan2(tt[1],tt[0]))+(90 if i%2 else -90)))
    o.proto(name,snowed(m,.10,.24,seed=seed,exclude=('snow_fine','iron','rope','farshore_ice','ashlar','granite')) if Ln<60 else m.build(),L,{'icicle':ice.build()} if ice.n else {});return p,s,n,Ln
SEGL=6.0
def mound_protos(o,nv=5):
    """捨石斜面の1区間(6m)ぶんを岩で組んだ複製元。局所 X=堤に沿う、+Y=沖側。1:1.05 の斜面に4層"""
    rk=rocks(6,res=.21)
    for v in range(nv):
        rng=np.random.default_rng(830+v);m=MB(v);wet=MB(v)
        for lay in range(4):
            u=rng.uniform(0,.6)
            while u<SEGL:
                sc=rng.uniform(.62,1.2);z=1.35-lay*.72+rng.normal(0,.18);y=.55+(1.45-z)*1.05+rng.normal(0,.2);A=trans(u,y,z)@rotz(rng.uniform(0,360));k=int(rng.integers(6))
                if lay<2: m.add(rk[k][1],A@rotx(rng.uniform(-14,14))@roty(rng.uniform(-14,14))@scale(sc))
                else: m.add(dict(rk[k][0],mats=['farshore_wetrock']),A@rot(rng.normal(size=3),rng.uniform(0,360))@scale(sc))
                u+=sc*rng.uniform(1.2,1.7)
        o.proto(f'mound{v}',m)
def scatter_mound(o,p,s,n,Ln,wide,sea,M,seed):
    """捨石の区間を両側へ連ねる"""
    rng=np.random.default_rng(seed)
    for e in(-1,1):
        for u in np.arange(0,Ln-SEGL*.5,SEGL*.97):
            c=min(u+SEGL/2,Ln);a=np.array([np.interp(c,s,p[:,j]) for j in(0,1)]);nn=nrm(np.array([np.interp(c,s,n[:,j]) for j in(0,1)]));q=a+nn*e*wide/2;yaw=np.degrees(np.arctan2(nn[1]*e,nn[0]*e))-90
            o.place(f'mound{rng.integers(5)}',M@trans(q[0],q[1],-.5 if e*sea<0 else 0)@rotz(yaw)@trans(-SEGL/2,0,0)@scale(1.,rng.uniform(.92,1.12),rng.uniform(.92,1.08)))
def floes(o):
    """島の風下に寄せた流氷。不規則多角形の厚い板+雪"""
    rng=np.random.default_rng(77);
    for i in range(8):
        o.proto(f'floe{i}',floe(i+20))
    P=SC.poisson(rng,-62,75,-42,52,2.3,mask=lambda q:np.clip(nt.fbm(q,1/17.,3,seed=15)*1.9-.12+(.55*np.clip(.35+.95*np.cos(np.arctan2(q[:,1]/22,q[:,0]/46)-2.5)+.8*nt.fbm(q,1/14.,2,seed=16),0,1.2))*np.exp(-(np.hypot(q[:,0]/46,(q[:,1])/22)-1.02)**2*7),0,1))
    bw=w2l(BW);n=0
    for x,y in P:
        if abs(x)<45 and abs(y)<20 and zr1(x,y)>-1.6: continue
        if min(np.hypot(*(bw-[x,y]).T).min(),9)<7 or (4<x<27 and -27<y<-9): continue
        s=float(np.clip(rng.lognormal(0.,.5),.35,2.6));put_floe(o,rng,'floe',8,ML@trans(x,y,rng.uniform(-.05,.03)),s,2.5);n+=1
    print('流氷',n)
def root(o):
    """防波堤の根元: 岸へ取り付く斜路・袖の石積み・踏み跡・街灯。堤の天端 z=3.0 から岸の雪面へ下る"""
    m=MB(91);L=[];p0=np.array([-251.6,144.7]);p1=np.array([-251.,133.]);u=np.linspace(0,1,15);P_=p0+(p1-p0)*u[:,None];t=nrm(p1-p0);n=np.array([-t[1],t[0]]);g=H(P_[:,0],P_[:,1]);z=np.maximum(3.12+(g[-1]+.02-3.12)*np.clip(u/.86,0,1),g+.05-.30*np.clip((u-.86)/.14,0,1));w=2.5;eh=np.clip((1-u)/.3,0,1)
    V=np.stack([np.concatenate([P_+n*c,(z+h*eh+.03*nt.fbm(P_*3+c,.7,2,seed=5))[:,None]],1) for c,h in((-w,.22),(-w+.5,.05),(-.75,.0),(.75,.0),(w-.5,.05),(w,.22))],1);V=V[:,::-1];m.grid(V[:,:2],'snow_fine');m.grid(V[:,1:3],'snow_fine');m.grid(V[:,2:4],'snow_packed');m.grid(V[:,3:],'snow_fine')
    for e in(-1,1):   # 袖の石積みと笠石の雪
        a=P_+n*e*(w+.05);hb=np.clip(1-u*1.1,0,1);k=11;S_=[(-.28,None),(-.24,.72),(.24,.72),(.28,None)];V=np.stack([np.concatenate([(a+n*c)[:k],(np.full(k,-1.2) if h is None else z[:k]+h*np.maximum(hb[:k],.12))[:,None]],1) for c,h in S_],1);m.grid(V,'ashlar',smooth=False);m.poly(V[-1],'ashlar');m.poly(V[-1][::-1],'ashlar');m.poly(V[0],'ashlar');m.poly(V[0][::-1],'ashlar')
        m.grid(np.stack([np.concatenate([(a+n*c)[:k],(z[:k]+.72*np.maximum(hb[:k],.12)+h)[:,None]],1) for c,h in((-.27,-.01),(-.15,.13),(.12,.14),(.27,-.01))],1),'snow_fine')
    zr=lambda q:np.where(q[:,1]>133.6,np.interp(-q[:,1],-P_[:,1],z)+.0,H(q[:,0],q[:,1]))   # 斜路から岸の道(town)まで轍つきの踏み跡、浜(harbor)への枝道
    m.box((0,0,3.02),(5.2,1.0,.24),'snow_packed',M=trans(p0[0]-t[0]*.1,p0[1]-t[1]*.1,0)@rotz(np.degrees(np.arctan2(n[1],n[0]))),bevel=.05)
    trail(m,spline(np.array([(-251.55,144.),(-251.2,137.),(-251.4,130.),(-251.9,124.),(-250.5,118.4)]),40),zr,w=1.15,seed=2,ruts=True,fade=1.2);trail(m,spline(np.array([(-251.2,134.),(-249.6,132.4),(-247.4,133.),(-245.6,135.2)]),20),zr,w=.5,seed=3)
    rk=rocks(6,res=.32);rg=np.random.default_rng(92)
    for e in(-1,1):   # 袖から自然の岸へ移る捨石
        for i in range(17): q=p0+n*e*rg.uniform(2.9,8.5)+t*rg.uniform(-5.,1.5);d=float(T.coast_dist(*q));q=q+(0 if d<3 else -t*(d-1.));m.add(rk[i%6][1] if i%2 else dict(rk[i%6][0],mats=['farshore_wetrock']),trans(q[0],q[1],max(h1(*q),-.6)+.05)@rotz(rg.uniform(0,360))@rotx(rg.uniform(-14,14))@scale(rg.uniform(.6,1.25)))
    lm,ll=lamp_post(3.4,L=430);b=lm.build()
    for q in(p0+n*2.1+t*1.,p1-n*2.6-t*1.5): A=trans(q[0],q[1],max(h1(*q),0)+(.7 if q[1]>140 else 0));m.add(b,A);L+=[dict(l,V=xf(l['V'],A),group=int(q[1])) for l in ll]
    from core.folk import folk
    for i,(q,ps) in enumerate(((p0+t*6.,'walk'),(p0+t*6.6+n*.6,'child'))): m.add(folk(np.random.default_rng(96+i),ps),trans(q[0],q[1],float(np.interp((q-p0)@t,u*np.linalg.norm(p1-p0),z)))@rotz(170))
    o.proto('root',m,L);o.place('root',I4(),seed=1)
def build(o):
    t=time.time();f=island().build();o.proto('island',f);o.place('island',ML);print('岩礁',len(f['F']),round(time.time()-t,1),flush=True)
    tower(o);print('塔',round(time.time()-t,1),flush=True);keeper(o);grounds(o);print('庭',round(time.time()-t,1),flush=True)
    mound_protos(o)
    bp=w2l(BW);p,s,n,Ln=causeway(o,bp,'breakwater',sea=-1,seed=1,red=150.);o.place('breakwater',ML,seed=1);scatter_mound(o,p,s,n,Ln,4.8,1,ML,5)
    root(o)
    p,s,n,Ln=causeway(o,MOLE,'mole',wide=3.8,zt=2.5,sea=1,seed=2,tip=True);o.place('mole',ML,seed=2);scatter_mound(o,p,s,n,Ln,3.8,1,ML,6)
    floes(o);print('防波堤',round(time.time()-t,1),flush=True)

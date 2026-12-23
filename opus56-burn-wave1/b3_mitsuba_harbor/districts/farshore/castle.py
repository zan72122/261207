"""F4 町を見下ろす岩山と冬の城。局所座標: 原点=CASTLE(世界 x,y)、z は世界の標高。-Y=湾(主カメラ)の方。
文法: 城→(岩山, 参道, 曲輪2段, 城壁区間×n, 塔×13, 居館, 礼拝堂, 天守) / 塔→(裾, 胴, 帯, 窓列, 持送り, {鋸壁|円錐屋根+小屋根窓+旗})"""
from common import *
from props import lamp_post,extras
from core.folk import folk
import time
ML=trans(*CASTLE,0);W='farshore_castle';WD='farshore_castle_dark';RF='farshore_spire'
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def zp(x): return 50.+8.5*ss(-16,-6,np.asarray(x,float))
PATH=np.array([(-60,-35,0),(-50,-45,0),(-34,-52.5,0),(-14,-54.5,0),(8,-53,0),(26,-48,0),(37,-41,0),(39.5,-36.5,0),(34,-34.2,0),(22,-35.6,0),(4,-37.8,0),(-14,-38.8,0),(-26,-37.8,0),(-30.,-35.5,0),(-30.3,-31.5,0)],float)
def path():
    p=spline(PATH[:,:2],150);s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]);z0=h1(CASTLE[0]+p[0,0],CASTLE[1]+p[0,1])+.2;t=s/s[-1];z=z0+(49.6-z0)*np.clip(t/.985,0,1)**1.0;return np.concatenate([p,z[:,None]],1),s
def crag(PT,taper=True):
    """岩山。taper=False は町の敷地判定用(端を崩す前の広い輪郭を返し、家の配置を変えない)"""
    r=.61;x=np.arange(-66,66,r);y=np.arange(-66,59,r);X,Y=np.meshgrid(x,y);P=np.stack([X,Y],-1);T0=H(X+CASTLE[0],Y+CASTLE[1]);w=np.stack([nt.fbm(P,1/22.,4,seed=31),nt.fbm(P,1/22.,4,seed=32)],-1)*4.;q=P+w
    e=(np.abs(q[...,0]/47)**2.6+np.abs((q[...,1]+1)/29)**2.6)**(1/2.6);d=(e-1)*34;f=1-ss(-1.,24.,d+3.5*nt.fbm(P,1/11.,4,seed=33));top=zp(X)-.4;Hh=T0+(top-T0)*np.clip(f,0,1)**.8
    amp=ss(.5,3,d)*(1-ss(22,32,d));Hh=Hh+amp*(3.4*nt.fbm(P,1/11.,5,seed=34)+3.4*(nt.fbm(P*[1.,.55],1/6.,4,seed=35,kind='ridged')-.35));k=(Hh+.10*X)/3.4+.8*nt.fbm(P,1/25.,2,seed=36);fr=k-np.floor(k);Hh=Hh+(np.floor(k)+ss(.62,.98,fr)-k)*3.4*.95*amp
    t=1-ss(-3.,.5,d);Hh=Hh*(1-t)+top*t;Hh=np.maximum(Hh,T0-.6-4*(d>26))
    if taper:   # 左右の端: 網の縁で断ち切らず、岩段を1つ挟んで斜面の下へ潜らせる(監査E2-203 E1-205)
        v=np.abs(X)+2.6*np.clip(nt.fbm(P,1/10.,3,seed=641)*1.6,-1,1)+.9*np.clip(nt.fbm(P,1/3.,3,seed=642)*1.6,-1,.6);g=np.interp((v-47.6)/10.6,[0,.10,.30,.52,.68,1.],[1.,.96,.56,.46,.09,0.]);Hh=np.where(g<1,T0+(Hh-T0)*g-1.6*(1-g)**2,Hh)
        for u_,v_,r_ in((-56.6,-54.6,10.),(-54.3,45.4,7.)): k=ss(r_,r_+4.,np.hypot(X-u_,Y-v_));Hh=np.where(k<1,(T0-1.6)*(1-k)+np.minimum(Hh,T0+6*k)*k,Hh)   # 麓の家2軒の敷地は岩を削って空ける
    from scipy.spatial import cKDTree
    dd,i=cKDTree(PT[:,:2]).query(P.reshape(-1,2));dd=dd.reshape(X.shape);zq=PT[i,2].reshape(X.shape);t=1-ss(2.3,4.6+2.2*nt.fbm(P,1/8.,3,seed=39),dd);Hh=Hh*(1-t)+(zq-.12)*t
    if taper: k=(1-ss(2.4,4.6,np.hypot(X+50.4,Y+49.7)))*ss(1.9,2.7,dd);Hh=Hh*(1-k)+(T0-1.6)*k   # 参道の肩が麓の家の角に触れないように
    from scipy.ndimage import gaussian_filter
    sm=gaussian_filter(Hh,2.0/r);g_=np.hypot(*np.gradient(sm,r));mk=ss(.30,.60,g_)*ss(2.5,3.6,dd)*ss(.3,1.6,d)*(1-ss(25,31,d));mk=gaussian_filter(mk,.6/r)*(dd>2.6);Hh=bands(P,Hh,mk,61)   # 一続きの崖: 縦の割れ目で区切られた岩柱と雪の棚
    # 参道の上段と下段の間: 転石の裾→岩壁→雪の棚(樅が立つ)→岩壁。棚は外へ傾け、主画角(目の高さ36m)から雪が見えるようにする
    it=int(np.argmax(PT[:,0]));lw,uw=PT[:it],PT[it:][::-1];lw=lw[lw[:,0]>-36];uw=uw[uw[:,0]>-29];yl,zl,yu,zu=[np.interp(X,c_[np.argsort(c_[:,0]),0],c_[np.argsort(c_[:,0]),j]) for c_ in(lw,uw) for j in(1,2)]
    cl,cr=cols(P,71);v=(Y-yl-2.6)/np.maximum(yu-yl-5.2,1.);vv=v+.085*cl*ss(.05,.2,v)*(1-ss(.85,1.,v))+.05*nt.fbm(P,1/9.,3,seed=72);g=np.interp(vv,[0,.16,.30,.60,.76,1.],[.02,.10,.47,.62,.96,1.]);w_=ss(-34,-27,X)*(1-ss(21,30,X))*((v>0)&(v<1));face=np.exp(-((vv-.23)/.09)**2)+np.exp(-((vv-.68)/.09)**2);Hh=Hh*(1-w_)+(zl+(zu-zl)*g-.8*cr*face)*w_
    v2=(yl-2.6-Y)/7.5;vv=v2+.10*cl*ss(.05,.2,v2)+.05*nt.fbm(P,1/9.,3,seed=73);g=np.interp(vv,[0,.10,.32,.55,.74,1.],[.0,.05,.52,.64,.93,1.04]);w_=ss(-46,-38,X)*(1-ss(30,37,X))*((v2>0)&(v2<1.05));face=np.exp(-((vv-.21)/.09)**2)+np.exp(-((vv-.65)/.09)**2);Hh=Hh*(1-w_)+(zl+(T0-.5-zl)*g-.7*cr*face)*w_   # 下段の外側: 地面まで続く岩壁
    m_=(np.abs(X+30)<8.5)&(Y>-31.8)&(Y<-23.4);Hh=np.where(m_,Hh-8.5*np.clip(1.25-np.abs(X+30)/8.5,0,1)*ss(-31.9,-30.6,Y)*(1-ss(-24.6,-23.3,Y)),Hh)
    if not taper: return None,(x,y,Hh)
    return solid(x,y,X,Y,Hh,T0,dd,d,yl,r),(x,y,Hh)
def solid(x,y,X,Y,Hh,T0,dd,d,yl,r,res=.62):
    """岩山の見える側を立体として網目化: 傾いた地層ごとに岩塊(層ごとのボロノイ)を出し入れし、横の割れ目・張り出し・大小の塊を作る。
    高さ場のままだと崖面の格子が縦に伸び、縦筋だけの幕に見える(監査2回目 E1-103 E3-28)。戻り (岩, 雪)"""
    from scipy.ndimage import gaussian_filter,map_coordinates,minimum_filter,maximum_filter
    from scipy.spatial import cKDTree
    from skimage.measure import marching_cubes
    rg=np.random.default_rng(610);Hs=gaussian_filter(Hh,1.3/r);gy,gx=np.gradient(Hs,r);g=np.hypot(gx,gy);nx,ny=[-gaussian_filter(q/np.maximum(g,1e-3),1./r) for q in(gx,gy)];q=np.maximum(np.hypot(nx,ny),.3);nx/=q;ny/=q
    mk=gaussian_filter(ss(1.05,1.9,maximum_filter(g,3)),.7/r)*ss(2.7,4.4,dd)*ss(-1.5,.8,d);S=lambda G,x_,y_:map_coordinates(G,[(y_-y[0])/r,(x_-x[0])/r],order=1,mode='nearest')
    th=rg.choice([1.3,2.4,3.6,5.2,7.0],60,p=[.16,.20,.26,.24,.14]);gr=rg.uniform(-.25,.95,61).clip(0,1);zb=np.cumsum(th)-12.;KD=[]
    for i in range(len(zb)):
        c=float(np.clip(th[min(i,59)]*rg.uniform(.9,1.9),2.6,8.5));qx,qy=np.meshgrid(np.arange(-70,70,c),np.arange(-72,30,c));P=np.stack([qx.ravel(),qy.ravel()],-1)+rg.uniform(-.48,.48,(qx.size,2))*c;KD.append((cKDTree(P),rg.normal(0,.85,len(P)).clip(-1.5,1.6)*min(1.,.35+.15*c)+rg.uniform(-.5,.6)))
    def f(P):
        x_,y_,z_=P.T;m=S(mk,x_,y_);o=np.zeros(len(P));k=np.flatnonzero(m>.02)
        if len(k):
            Q=P[k];wz=Q[:,2]+.16*Q[:,0]+.06*Q[:,1]+4.6*nt.fbm(Q[:,:2],1/26.,3,seed=621)+.8*nt.fbm(Q,1/5.,3,seed=622);L=np.clip(np.searchsorted(zb,wz),1,len(zb)-1);up_=zb[L]-wz<wz-zb[L-1];dz=np.where(up_,zb[L]-wz,wz-zb[L-1]);ga_=gr[np.where(up_,L,L-1).clip(0,60)];W2=Q[:,:2]+.7*np.stack([nt.fbm(Q,1/3.,2,seed=623),nt.fbm(Q,1/3.,2,seed=624)],-1);v=np.zeros(len(k))
            for l in np.unique(L): j=L==l;D_,I_=KD[l][0].query(W2[j],k=2);v[j]=KD[l][1][I_[:,0]]-.55*np.exp(-((D_[:,1]-D_[:,0])/.42)**2)
            o[k]=m[k]*(v-.85*ga_*np.exp(-(dz/.34)**2)+.55*nt.fbm(Q,1/2.2,4,seed=625))
        return z_-S(Hh,x_-S(nx,x_,y_)*o,y_-S(ny,x_,y_)*o)
    lo=np.array([-62.,-65.5,float(T0.min())-2.]);hi=np.array([63.,15.,59.5]);n=np.ceil((hi-lo)/res).astype(int)+1;ax=[lo[i]+res*np.arange(n[i]) for i in range(3)];gx_,gy_=np.meshgrid(ax[0],ax[1],indexing='ij');sz=int(2*round(2.0/r)+1);mn=S(minimum_filter(Hh,sz),gx_.ravel(),gy_.ravel()).reshape(gx_.shape);mx=S(maximum_filter(Hh,sz),gx_.ravel(),gy_.ravel()).reshape(gx_.shape);h0=S(Hh,gx_.ravel(),gy_.ravel()).reshape(gx_.shape)
    Z3=np.broadcast_to(ax[2],(*gx_.shape,n[2]));G=(Z3-h0[...,None]).astype(np.float32);w=(Z3>mn[...,None]-1.)&(Z3<mx[...,None]+1.);i,j,k=np.nonzero(w);G[w]=f(np.stack([ax[0][i],ax[1][j],ax[2][k]],-1));G=np.clip(G,-1.6,1.6)
    V,F,_,_=marching_cubes(G,0.,spacing=(res,)*3);V=V+lo;F=F[:,::-1];fc=V[F].mean(1);fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
    if fn[:,2].sum()<0: F=F[:,::-1]
    dc=S(d,fc[:,0],fc[:,1]);kp=(dc>-3.2)&(fc[:,2]>S(T0,fc[:,0],fc[:,1])-1.2)&((dc<30)|((S(dd,fc[:,0],fc[:,1])<10.6)&(fc[:,1]<S(yl,fc[:,0],fc[:,1]))&(fc[:,0]>-46)&(fc[:,0]<37)));F=F[kp];u,iv=np.unique(F,return_inverse=True);V=V[u];m=MB(3);m.raw(V,iv.reshape(-1,3),'farshore_crag',uv=np.stack([V[:,0]+.35*V[:,1],V[:,2]+.45*V[:,1]],-1),r=.5)
    st=2;xb,yb=X[::st,::st],Y[::st,::st];zb_=Hh[::st,::st];keep=(yb>13.4)&(d[::st,::st]<30)&(d[::st,::st]>-3.5)&(zb_>T0[::st,::st]-1.2);I=np.arange(xb.size).reshape(xb.shape);kq=keep[:-1,:-1]&keep[1:,1:]&keep[1:,:-1]&keep[:-1,1:];qd=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1)[kq];Fb=np.concatenate([qd[:,[0,1,2]],qd[:,[0,2,3]]]);u,iv=np.unique(Fb,return_inverse=True);Vb=np.stack([xb,yb,zb_],-1).reshape(-1,3)[u];m.raw(Vb,iv.reshape(-1,3),'farshore_crag',uv=np.stack([Vb[:,0],Vb[:,1]*.5+Vb[:,2]],-1),r=.5)   # 裏側(どの画角にも出ない)は粗い高さ場のまま
    # 棚の雪: 立体の上面を写し取り、平らな所だけをならして盛る。厚みは縁で負まで滑らかに下がるので、縁は岩との交線＝丸い曲線になる
    c=.58;ax_,ay_=np.arange(-61,62,c),np.arange(-64.5,14.5,c);XA,YA=np.meshgrid(ax_,ay_);up=G<0;ix=np.clip(np.round((XA-lo[0])/res).astype(int),0,n[0]-1);iy=np.clip(np.round((YA-lo[1])/res).astype(int),0,n[1]-1);col=G[ix,iy];kt=np.where((col<0).any(-1),n[2]-1-np.argmax((col<0)[...,::-1],-1),0);k1=np.minimum(kt+1,n[2]-1);ga=np.take_along_axis(col,kt[...,None],-1)[...,0];gb=np.take_along_axis(col,k1[...,None],-1)[...,0];ZT=ax[2][kt]+res*np.clip(-ga/np.maximum(gb-ga,1e-3),0,1)
    dA=S(dd,XA,YA);dB=S(d,XA,YA);sl=np.hypot(*np.gradient(ZT,c));sl=np.minimum(sl,1.15*np.hypot(*np.gradient(gaussian_filter(ZT,.8/c),c)));fl=((sl<1.12)&(dB>-2.6)&(ZT>S(T0,XA,YA)+.6)).astype(float)*(dA>2.25);sg=.62/c;Mw=gaussian_filter(fl,sg);ZF=gaussian_filter(ZT*fl,sg*1.15)/np.maximum(gaussian_filter(fl,sg*1.15),1e-4);T_=1.10*(1+.35*nt.fbm(np.stack([XA,YA],-1),1/6.,3,seed=631))*np.clip((Mw-.36)/.60,-.56,1.);ZS=ZF+T_
    sw,ns=drift(XA,YA,ZF,1.10*(1+.35*nt.fbm(np.stack([XA,YA],-1),1/6.,3,seed=631)),Mw,c,4,lip=.5)   # 縁は等値線で切った丸い吹きだまり(監査E3-28)
    print('崖 岩',len(F)+len(Fb),'雪',ns,flush=True);return m,sw
class C:
    def __init__(s): s.m=MB(9);s.L=[];s.g=1000;s.rng=np.random.default_rng(99)
def lit_arch(c,M,w,h,spd='window',L=18.,p=.8,mull=2,frame='ashlar',proud=.10):
    """尖頭窓: 枠+桟+発光面"""
    m=c.m;hw=w/2;t=np.linspace(0,1,7);sp=h*.62;a=np.stack([hw-hw*t**1.6,sp+(h-sp)*np.sin(t*np.pi/2)],-1);poly=np.concatenate([[(-hw,0),(hw,0)],a[:-1],[(0,h)],(a[:-1]*[-1,1])[::-1]]);q=np.stack([poly[:,0],np.full(len(poly),-.03),poly[:,1]-h/2],-1);c.g+=1;m.poly(xf(q+[0,.02,0],M),'pane_dark');c.L.append(LM(MB().poly(xf(q,M),'x'),spd=spd,L=L*c.rng.uniform(.75,1.2),p=p,group=c.g))
    out=np.concatenate([poly[1:],poly[:1]]);o3=np.stack([out[:,0]*(1+.18/hw),np.full(len(out),-proud/2),(out[:,1]-h/2)*(1+.12/h)+.04],-1);m.sweep(xf(o3,M),[(-.09,-proud),(.09,-proud),(.09,proud),(-.09,proud)],frame,smooth=False,up=(0,1,.01));m.box((0,-.08,-h/2-.10),(w+.5,.34,.16),frame,M=M)
    for i in range(1,mull): m.box((-hw+w*i/mull,-.05,-h*.06),(.07,.09,h*.86),frame,M=M)
    m.box((0,-.05,h*.02),(w,.07,.06),frame,M=M)
def cone(c,x,y,z,r,h,over=.45,flag=None,dorm=0,n=20,mat=RF):
    m=c.m;m.lathe([(r+over,z-.25),(r+over*.55,z+.35),(r*.80,z+h*.20),(r*.52,z+h*.46),(r*.24,z+h*.75),(.07,z+h)],n,mat,M=trans(x,y,0),caps=False);m.lathe([(r-.1,z-.28),(r+over,z-.26)],n,'ashlar',M=trans(x,y,0),caps=False);m.lathe([(.10,z+h-.3),(.17,z+h),(.05,z+h+.22),(.16,z+h+.50),(.04,z+h+.72),(.03,z+h+2.6),(0,z+h+2.7)],8,'gold_paint',M=trans(x,y,0))
    if flag:
        A=trans(x,y,z+h+1.35)@rotz(-25+c.rng.normal(0,5));U,Q=np.meshgrid(np.linspace(0,1,10),np.linspace(0,1,4),indexing='ij');V=np.stack([.04+3.0*U,.28*np.sin(U*7)*U,1.1-Q*(1.15*(1-.62*U))-.2*U],-1);m.grid(V,flag,M=A);m.grid(V[::-1]+[0,.015,0],flag,M=A)
    for i in range(dorm):
        a=-50+i*100/max(dorm-1,1)+c.rng.normal(0,6);zz=z+h*.16;rr=r*.90;B=trans(x,y,zz)@rotz(a)@trans(0,-rr,0);m.box((0,.35,.55),(1.05,1.3,1.5),'ashlar',M=B);lit_arch(c,B@trans(0,-.32,.55),.5,.95,L=17,p=.85,mull=1);[G.slab(m,xf(np.array([(-.75,-.5,1.2),(0,-.5,2.25),(0,1.7,2.25),(-.75,.9,1.2)] if s<0 else [(0,-.5,2.25),(.75,-.5,1.2),(.75,.9,1.2),(0,1.7,2.25)]),B),.08,mat) for s in(-1,1)]
def rtower(c,x,y,z0,r,h,roof='cone',rh=None,flag=None,base=9.,dorm=2,n=24,rows=None,wall=W,lit=.78,span=82):
    """円塔。z0=曲輪の地面。胴の頂きは z0+h"""
    m=c.m;A=trans(x,y,0);zt=z0+h;m.lathe([(r*1.22,z0-base),(r*1.06,z0-base*.35),(r*1.0,z0+.8),(r*.965,zt-1.9)],n,[wall,WD][0],M=A,caps=False);m.lathe([(r*1.07,z0+.55),(r*1.10,z0+.62),(r*1.10,z0+.85),(r*1.0,z0+.95)],n,'ashlar',M=A,caps=False,smooth=False)
    for q in(.36,.68): m.lathe([(r*.97,z0+h*q-.12),(r+.12,z0+h*q-.08),(r+.12,z0+h*q+.08),(r*.97,z0+h*q+.12)],n,'ashlar',M=A,caps=False)
    R=r+.42;m.lathe([(r*.96,zt-1.9),(R,zt-1.0),(R,zt+.0),(R,zt+.35),(R-.45,zt+.35),(R-.45,zt-.3),(.1,zt-.3)],n,wall,M=A,caps=False,smooth=False);k=max(12,int(2*np.pi*r/.95))
    for i in range(k): B=A@rotz(i*360/k);m.box((0,-(r+.20),zt-1.35),(.30,.55,.75),'ashlar',M=B)
    rows=rows or max(2,int(h/5.2));off=c.rng.uniform(-20,20)
    for j in range(rows):
        zz=z0+2.6+(h-6.2)*j/max(rows-1,1)
        for a in np.arange(-span,span+1,46): 
            a=a+off*(1 if j%2 else -1)*.6;rr=r*(1.0-.035*(zz-z0)/h)
            if c.rng.random()<.82: lit_arch(c,A@rotz(a)@trans(0,-rr-.01,zz),.62 if r<3.5 else .8,1.7 if r<3.5 else 2.1,p=lit,L=17,mull=1 if r<3.5 else 2)
    if roof=='cone': cone(c,x,y,zt+.35,R-.1,rh or r*2.9,flag=flag,dorm=dorm,n=n)
    else:
        kk=max(8,int(2*np.pi*R/1.7))
        for i in range(kk): m.box((0,-(R-.23),zt+.85),(2*np.pi*R/kk*.56,.46,1.1),wall,M=A@rotz(i*360/kk))
        if flag: m.cyl((x,y,zt-.3),(x,y,zt+6),.07,'wood_dark',n=6);cone(c,x,y,zt+5.2,.12,.6,over=.05,flag=flag,n=6)
def wall(c,a,b,h=8.,th=2.2,out=1):
    """城壁の1区間。外側(右手)に控え壁と狭間、上に歩廊と鋸壁"""
    m=c.m;a=np.array(a,float);b=np.array(b,float);L=np.linalg.norm(b-a);t=(b-a)/L;yaw=np.degrees(np.arctan2(t[1],t[0]));za,zb=float(zp(a[0])),float(zp(b[0]));n=max(1,int(L/9)) if abs(za-zb)>1 else 1
    for i in range(n):
        u0,u1=i/n,(i+1)/n;p=a+(b-a)*(u0+u1)/2;z=float(zp(p[0]));l=L/n;A=trans(p[0],p[1],z)@rotz(yaw);m.box((0,0,h/2-4.5),(l+.02,th,h+9),W,M=A,r=.4);m.box((0,-th/2-.06,h-1.1),(l,.22,.22),'ashlar',M=A);k=max(2,int(l/1.75))
        for j in range(k): x=-l/2+l*(j+.5)/k;m.box((x,-th/2+.24,h+.95),(l/k*.58,.48,1.15),W,M=A,r=.4);m.box((x,-th/2+.24,h+1.56),(l/k*.66,.60,.12),'ashlar',M=A)
        m.box((0,-th/2+.24,h+.2),(l,.48,.5),W,M=A,r=.4);kb=int(l/7)
        for j in range(kb): x=-l/2+l*(j+.5)/kb;m.box((x,-th/2-.5,h*.30-4),(1.3,1.2,h*.6+8),WD,M=A);G.slab(m,xf(np.array([(x-.7,-th/2-1.15,h*.58),(x+.7,-th/2-1.15,h*.58),(x+.7,-th/2+.05,h*.58+1.1),(x-.7,-th/2+.05,h*.58+1.1)]),A),.12,'ashlar')
        for j in range(int(l/4.5)):
            x=-l/2+2.2+4.5*j;m.box((x,-th/2-.02,h*.62),(.16,.10,1.3),'timber_tar',M=A)
            if c.rng.random()<.42: lit_arch(c,A@trans(x+1.6,-th/2-.03,h*.66),.6,1.3,p=.9,L=15,mull=1)
def keep(c,x,y,z,w=13.,h=33.):
    m=c.m;A=trans(x,y,z);m.box((0,0,h/2-4),(w,w,h+8),W,M=A,r=.35);m.box((0,0,.2),(w+1.6,w+1.6,2.6),WD,M=A,bevel=.4)
    for q in(.30,.56,.80): m.box((0,0,h*q),(w+.36,w+.36,.34),'ashlar',M=A)
    for sx in(-1,1):
        for sy in(-1,1): m.box((sx*w/2,sy*w/2,h/2-2),(1.5,1.5,h+4),'ashlar',M=A)
    for face in(0,90,-90):
        B=A@rotz(face)@trans(0,-w/2-.02,0)
        for j,zz in enumerate((5.5,11.8,17.6,23.6)):
            for i in range(3): lit_arch(c,B@trans((i-1)*3.7,0,zz),1.35 if j!=2 else 1.7,3.2 if j!=2 else 4.3,p=.86 if j else .6,L=20,spd='window' if j!=2 else 'stained_gold' if i==1 else 'window',mull=2)
        k=9
        for i in range(k): xx=-w/2+w*(i+.5)/k;m.box((xx,-.25,h-1.0),(.42,.9,1.2),'ashlar',M=B)
    W2=w+1.5;m.box((0,0,h+.15),(W2,W2,1.0),W,M=A,r=.35)
    for face in(0,90,180,-90):
        B=A@rotz(face)
        for i in range(8): m.box((-W2/2+W2*(i+.5)/8,-W2/2+.25,h+1.15),(W2/8*.58,.5,1.1),W,M=B,r=.35)
    zz=z+h+.6;rh=15.;ww=w/2-.6
    for f in(0,90,180,-90):   # 急な寄棟 + 屋根窓2段
        B=trans(x,y,zz)@rotz(f);G.slab(m,xf(np.array([(-ww,-ww,0),(ww,-ww,0),(1.1,-.6,rh),(-1.1,-.6,rh)]),B),.2,RF)
        if f!=180:
            for q,n in((.16,2),(.46,1)):
                for i in range(n): xx=(i-(n-1)/2)*4.4;yy=-ww+(ww-.6)*q;D_=B@trans(xx,yy+.1,rh*q);m.box((0,.7,.8),(1.3,2.2,2.),'ashlar',M=D_);lit_arch(c,D_@trans(0,-.42,.85),.75,1.4,p=.9,L=18,mull=2);[G.slab(m,xf(np.array([(-.95,-.6,1.7),(0,-.6,3.2),(0,2.4,3.2),(-.95,1.7,1.7)] if s<0 else [(0,-.6,3.2),(.95,-.6,1.7),(.95,1.7,1.7),(0,2.4,3.2)]),D_),.1,RF) for s in(-1,1)]
    m.box((x,y,zz+rh+.05),(2.4,1.4,.35),'copper_green');[m.cyl((x+s*1.0,y,zz+rh),(x+s*1.0,y,zz+rh+2.2),.06,'gold_paint',n=5) for s in(-1,1)]
    for sx in(-1,1):   # 四隅の張り出し小塔
        for sy in(-1,1):
            X,Y=x+sx*(w/2+.3),y+sy*(w/2+.3);m.lathe([(.12,z+h-7.5),(.6,z+h-6.8),(1.55,z+h-4.6),(1.65,z+h-4.4),(1.55,z+h-4.2),(1.55,z+h+3.0),(1.85,z+h+3.3),(1.85,z+h+3.7)],16,W,M=trans(X,Y,0),caps=False);cone(c,X,Y,z+h+3.75,1.75,7.0,over=.25,flag=None,dorm=0,n=16)
            for a in(-60,0,60): lit_arch(c,trans(X,Y,z+h+.6)@rotz(a)@trans(0,-1.56,0),.5,1.6,p=.8,L=19,mull=1)
def build(o):
    t0=time.time();c=C();m=c.m;PT,S_=path();(cr,crs),(gx,gy,gz)=crag(PT)
    # 参道: 路面・石垣・灯り
    p=PT;t,n=tangents(p);zz=p[:,2];up=np.where(np.arange(len(p))>=0,1,1);ro=MB(5);off=np.array([-2.1,-1.0,-.75,-.5,.5,.75,1.0,2.1]);dz=np.array([.30,.03,-.07,.03,.03,-.07,.03,.30]);V=np.concatenate([p[:,None,:2]+n[:,None]*off[None,:,None],(zz[:,None]+dz)[...,None]],-1);[ro.grid(V[:,i:j],mt) for i,j,mt in((0,2,'snow_fine'),(1,4,'farshore_rut'),(3,5,'snow_packed'),(4,7,'farshore_rut'),(6,8,'snow_fine'))]
    from scipy.ndimage import map_coordinates
    gh=lambda x,y:map_coordinates(gz,[(np.asarray(y)-gy[0])/(gy[1]-gy[0]),(np.asarray(x)-gx[0])/(gx[1]-gx[0])],order=1,mode='nearest')
    for e in(-1,1):
        a=p[:,:2]+n*e*2.25;lo=np.maximum(np.minimum(gh(*(a+n*e*1.2).T),zz)-1.0,zz-2.6);V=np.stack([np.concatenate([a-n*.22,lo[:,None]],1),np.concatenate([a-n*.22,(zz+.85)[:,None]],1),np.concatenate([a+n*.22,(zz+.85)[:,None]],1),np.concatenate([a+n*.22,lo[:,None]],1)],1);k=gh(*(a+n*e*3.2).T)<zz+.7
        idx=np.flatnonzero(np.diff(np.concatenate([[0],k.astype(int),[0]])))
        for i0,i1 in zip(idx[::2],idx[1::2]):
            if i1-i0<=3: continue
            ro.grid(V[i0:i1],'farshore_rampart',smooth=False);[ro.poly(V[q],'farshore_rampart',flip=f) for q,f in((i0,False),(i1-1,True))]
            top=np.concatenate([a[i0:i1],(zz[i0:i1]+.85)[:,None]],1);nn_=n[i0:i1]   # 笠石と、その上に積もった雪、控え柱
            sec=[(-.34,0),(-.34,.16),(.34,.16),(.34,0),(-.34,0)];ro.grid(np.stack([np.concatenate([top[:,:2]+nn_*q,top[:,2:]+h],1) for q,h in sec],1),'ashlar',smooth=False)
            sw=.17*np.clip(1+1.1*nt.fbm(top[:,:2],1/2.5,3,seed=71),.35,2.);ro.grid(np.stack([np.concatenate([top[:,:2]+nn_*q,top[:,2:]+.15+(sw*h)[:,None]],1) for q,h in((-.36,0),(-.27,.8),(-.05,1.15),(.2,.95),(.36,0))],1),'snow_fine')
            for q in range(i0+2,i1-1,4): ro.box((0,.30*e,-1.25),(.75,.5,3.6),'farshore_rampart',M=trans(*a[q],zz[q]+.3)@rotz(np.degrees(np.arctan2(t[q,1],t[q,0]))));ro.box((0,.32*e,.60),(.9,.66,.16),'ashlar',M=trans(*a[q],zz[q]+.3)@rotz(np.degrees(np.arctan2(t[q,1],t[q,0]))));ro.sphere(np.array([*(a[q]+n[q]*.32*e),zz[q]+1.0]),(.42,.32,.16),'snow_fine',8,4)
    lm,ll=lamp_post(3.2,L=430,r=.12);b=lm.build()
    for i,u in enumerate(np.arange(3,S_[-1]-1.5,6.2)):
        a=np.array([np.interp(u,S_,p[:,j]) for j in range(3)]);nn=np.array([np.interp(u,S_,n[:,j]) for j in range(2)]);e=1 if i%2 else -1;A=trans(a[0]+nn[0]*e*1.7,a[1]+nn[1]*e*1.7,a[2]);m.add(b,A);c.g+=1;c.L+=[dict(l,V=xf(l['V'],A),group=c.g) for l in ll]
    # 城門 + 跳ね橋
    gx0,gy0=-30.,-22.;zg=50.
    for sx in(-1,1): rtower(c,gx0+sx*5.0,gy0-.2,zg,3.1,15.5,rh=9.5,flag='farshore_flag' if sx<0 else 'farshore_flag_blue',base=11,dorm=1,rows=3)
    A=trans(gx0,gy0,zg);w=2.1;arch=[(w*np.cos(a),2.9+w*np.sin(a)) for a in np.linspace(0,np.pi,11)];poly=[(-3.,-10),(-w,-10),(-w,0)]+[q for q in arch[::-1]]+[(w,0),(w,-10),(3.,-10),(3.,12.5),(-3.,12.5)]
    m.extrude(poly,5.,W,M=A@trans(0,2.5,0)@rotx(90));m.box((0,.1,-.4),(4.6,5.2,.7),'cobble',M=A);[m.box((x,-2.3+.0,13.1),(.75,.5,1.2),W,M=A) for x in np.linspace(-2.6,2.6,4)];lit_arch(c,A@trans(-1.3,-2.55,9.0),.9,2.0,p=1.);lit_arch(c,A@trans(1.3,-2.55,9.0),.9,2.0,p=1.)
    for x in np.linspace(-1.8,1.8,7): m.box((x,-1.6,4.6),(.09,.09,2.2),'iron',M=A)
    for z in(3.8,4.4,5.0): m.box((0,-1.6,z),(4.,.07,.09),'iron',M=A)
    m.box((0,-2.75,7.1),(1.7,.12,1.6),'gold_paint',M=A,bevel=.03);m.box((0,-2.83,7.1),(1.3,.05,1.2),'trim_blue',M=A)
    m.box((0,-6.9,-.05),(3.7,8.6,.22),'wood_dark',M=A);[m.box((0,-2.9-.5*i,.09),(3.6,.42,.08),'wood_mid',M=A) for i in range(17)];[m.box((s*1.9,-6.9,.62),(.09,8.6,.09),'wood_dark',M=A) for s in(-1,1)];[m.box((s*1.9,-2.8-i*1.4,.35),(.10,.10,.7),'wood_dark',M=A) for s in(-1,1) for i in range(7)]
    for s in(-1,1): m.tube(catenary(xf(np.array([s*1.7,-2.6,8.2]),A),xf(np.array([s*1.8,-10.6,.3]),A),.25,12),.07,'iron',n=5);L_=MB();L_.lathe([(.16,0),(.24,.55)],8,'x',M=A@trans(s*2.5,-2.95,3.2),smooth=False);c.L.append(LM(L_,spd='oil',L=420,group=1));m.lathe([(.26,.56),(.05,.85)],8,'iron',M=A@trans(s*2.5,-2.95,3.2));m.box((s*2.5,-2.7,3.15),(.12,.7,.1),'iron',M=A)
    c.L.append(LQ(*[xf(np.array(q),A) for q in((-1.9,2.2,.3),(1.9,2.2,.3),(1.9,2.2,4.4),(-1.9,2.2,4.4))],spd='hearth',L=5,group=2));m.box((0,2.35,2.4),(4.3,.1,5.),'wood_dark',M=A)
    # 城壁
    Q=[(-34.6,-21.),(-43.5,-9.),(-43.,6.),(-33.,17.),(-8.,23.),(20.,22.5),(38.,14.),(43.,-3.),(33.,-19.5),(7.,-24.5),(-8.,-23.5),(-25.4,-21.)]
    for i in range(len(Q)-1): wall(c,*( (Q[i+1],Q[i])),h=8. if i not in(0,1,10) else 7.2)
    rt=[(-43.5,-9.,4.3,17.,'cone',12.,'farshore_flag'),(-43.,7.,3.4,14.,'mer',0,None),(-33.,17.,3.8,20.,'cone',11.,None),(-8.,23.,3.4,23.,'cone',11.,'farshore_flag_blue'),(20.,22.5,3.9,21.,'cone',12.,None),(38.,14.,4.2,19.,'mer',0,'farshore_flag'),(43.,-3.,4.8,22.,'cone',14.5,'farshore_flag'),(33.,-19.5,3.9,16.5,'cone',11.,None),(7.,-24.5,4.4,15.,'cone',13.,'farshore_flag_blue'),(-8.,-23.5,2.9,13.,'mer',0,None)]
    for x,y,r,h,k,rh,fl in rt: rtower(c,x,y,float(zp(x)),r,h,k,rh or None,fl,dorm=2 if r>3.6 else 1)
    keep(c,16.,3.,58.5);rtower(c,24.2,-4.4,58.5,2.5,47.,rh=15.,flag='farshore_flag',dorm=2,rows=8,n=20);rtower(c,-13.5,4.,55.,2.6,33.,rh=13.,flag='farshore_flag_blue',dorm=2,rows=6,n=20)
    print('石造',round(time.time()-t0,1),flush=True)
    # 居館・礼拝堂・曲輪の建物
    rg=np.random.default_rng(3);kw=dict(wall=W,wall0=W,base=WD,roof=RF,trim='ashlar',snow=0)
    H_=[(G.house(np.random.default_rng(301),w=25,d=10,floors=3,fh=(4.2,3.7),axis='x',pitch=58,stepped=True,dormers=6,chim=4,lit=.86,win_w=1.25,win_h=2.3,**kw),trans(-1.,-19.,58.)),
        (G.house(np.random.default_rng(302),w=12,d=16,floors=3,fh=(4.,3.6),axis='y',pitch=60,stepped=True,chim=2,lit=.8,win_w=1.2,win_h=2.1,**kw),trans(33.5,-12.5,58.)@rotz(12)),
        (G.house(np.random.default_rng(303),w=15,d=8,floors=2,axis='x',pitch=52,dormers=3,chim=2,lit=.7,**kw),trans(-27,1.,50.)@rotz(8)),
        (G.house(np.random.default_rng(304),w=9,d=8,floors=2,axis='y',pitch=54,wall='plank_red',base=WD,roof='shingle',trim='trim_white',snow=0,lit=.75),trans(-37.5,-5.,50.)@rotz(-65))]
    for h,A in H_:
        m.add(h['mesh'],A)
        for l in lights_filter(h['lights']): c.L.append(dict(l,V=xf(l['V'],A),group=c.g+1+l['group']))
        c.g+=1+max([l['group'] for l in h['lights']]+[0])
    A=trans(-19.5,-12.,50.)@rotz(4);m.box((0,6,2.5),(7,12,13),W,M=A);[G.slab(m,xf(np.array([(-4.,-.5,8.6),(0,-.5,16.4),(0,12.4,16.4),(-4.,12.4,8.6)] if s<0 else [(0,-.5,16.4),(4.,-.5,8.6),(4.,12.4,8.6),(0,12.4,16.4)]),A),.18,RF) for s in(-1,1)];m.poly(xf(np.array([(-3.5,0,9.),(3.5,0,9.),(0,0,15.8)]),A),W);lit_arch(c,A@trans(0,-.05,5.8),2.6,6.0,spd='stained_blue',L=20,p=1.,mull=3);lit_arch(c,A@trans(0,-.05,11.6),1.2,1.8,spd='stained_gold',L=22,p=1.,mull=1)
    for s in(-1,1):
        for j in range(4): lit_arch(c,A@trans(s*3.52,1.8+2.9*j,4.8)@rotz(90*s),1.0,4.2,spd=['stained_blue','stained_gold'][j%2],L=18,p=.95);m.box((s*4.0,.4+2.9*j,2.),(1.1,.7,9.),'ashlar',M=A)
    # 城壁の足元と曲輪のかがり火(鉄籠): 石壁を下から照らす
    def brazier(x,y,z,k=1.,h=1.5):
        A=trans(x,y,z);[m.cyl(xf(np.array([.34*np.cos(a),.34*np.sin(a),-.6]),A),xf(np.array([.12*np.cos(a),.12*np.sin(a),h]),A),.03,'iron',n=4) for a in np.arange(3)*2.094];m.lathe([(.12,h-.05),(.34,h+.42),(.38,h+.42),(.16,h-.08)],9,'iron',M=A,caps=False,smooth=False);g=MB();g.lathe([(.0,h+.1),(.30,h+.42),(.22,h+.8),(.10,h+1.15),(0,h+1.4)],8,'x',M=A);c.g+=1;c.L.append(LM(g,spd='hearth',L=330*k,group=c.g))
    # かがり火は遠目に火事に見えるため廃止(監査E1)。門前の灯りは鉄の吊り灯籠2基だけ
    # 天守の屋上・小塔の見張り火
    # 中庭の樅に灯り
    fir=TR.conifer(np.random.default_rng(5),11.,2,snow=.12,slim=.26);A=trans(-22.5,-15.5,50.);m.add(fir,A);g=MB()
    for i in range(120): u=i/120;a=i*2.4;r=11*.27*(1-u)**.8+.05;g.sphere(xf(np.array([r*np.cos(a),r*np.sin(a),.8+u*10]),A),.055,'x',5,3)
    c.g+=1;c.L.append(LM(g,spd='candle',L=420,group=c.g));st=MB();st.sphere(xf(np.array([0,0,11.3]),A),.30,'x',8,6);c.L.append(LM(st,spd='gas',L=180,group=c.g))
    for i,(x,y,z,ps) in enumerate(((-30.6,-28.,50.2,'walk'),(-29.5,-31.,50.1,'walk'),(-32.6,-34.6,49.6,'stand'),(-27.9,-34.4,49.6,'stand'))): m.add(folk(np.random.default_rng(70+i),ps),trans(x,y,z)@rotz([5,170,20,-20][i]))
    cap=S.cap(m.build(),depth=.42,res=.38,seed=5,min_nz=.32,tan_rep=2.6,exclude=('iron','gold_paint','fir','farshore_flag','farshore_flag_blue'),noise=.4,edge=.4);f=MB();f.add(m);f.add(cap);o.proto('castle',f,c.L);o.place('castle',ML,seed=5)
    f=MB();f.add(cr);f.add(crs);f.add(ro);o.proto('crag',f);o.place('crag',ML);print('城',round(time.time()-t0,1),flush=True)
    # 岩山の裾と棚の樅・岩
    rng=np.random.default_rng(8);k=0
    trees=[TR.conifer(np.random.default_rng(140+i),(6,9,12)[i],2,snow=.16) for i in range(3)];[o.proto(f'cfir{i}',q) for i,q in enumerate(trees)]
    sl=np.hypot(*np.gradient(gz,gy[1]-gy[0]))
    for x,y in SC.poisson(rng,-64,64,-60,58,2.7,mask=lambda q:np.where(map_coordinates(sl,[(q[:,1]-gy[0])/.61,(q[:,0]-gx[0])/.61],order=1)<1.15,.85,.55)):
        e=(abs(x/45)**2.6+abs((y+1)/27.5)**2.6)
        if e<1.04 or map_coordinates(sl,[[(y-gy[0])/.61],[(x-gx[0])/.61]],order=1)[0]>1.0 or np.hypot(PT[:,0]-x,PT[:,1]-y).min()<3.0 or (abs(x+30)<6 and -33<y<-22) or np.hypot(x,y)>62: continue
        o.place(f'cfir{rng.integers(3)}',ML@trans(x,y,float(gh([x],[y])[0])-.25)@rotz(rng.uniform(0,360))@scale(rng.uniform(.45,1.05)));k+=1
    import lighthouse as LH
    for i,(a_,b_) in enumerate(LH.rocks()): o.proto(f'boulder{i}',b_)
    kb=0
    for x,y in SC.poisson(rng,-62,62,-60,56,2.6,mask=lambda q:np.clip(nt.fbm(q,1/14.,3,seed=52)*1.6+.45,0,.9)):
        e=(abs(x/45)**2.6+abs((y+1)/27.5)**2.6)
        if e<2.6 or np.hypot(PT[:,0]-x,PT[:,1]-y).min()<4.2 or (abs(x+30)<5 and -33<y<-22) or np.hypot(x,y)>66 or map_coordinates(sl,[[(y-gy[0])/.61],[(x-gx[0])/.61]],order=1)[0]>.75 or float(gh([x],[y])[0])-h1(x+CASTLE[0],y+CASTLE[1])>3.5: continue
        sc_=rng.uniform(.8,2.3);o.place(f'boulder{rng.integers(6)}',ML@trans(x,y,float(gh([x],[y])[0])-.12*sc_)@rotz(rng.uniform(0,360))@rotx(rng.uniform(-16,16))@scale(sc_,sc_,sc_*rng.uniform(.8,1.5)));kb+=1
    print('転石',kb);print('岩山の木',k,'灯り',len(c.L),round(time.time()-t0,1),flush=True)

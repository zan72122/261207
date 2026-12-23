"""H4 水面: うねり+船の波紋+航跡, 蓮葉氷(密度場→円盤の衝突緩和→縁の盛り上がり), 薄氷の板(ボロノイ割れ), 航跡で割れた帯"""
import numpy as np, time
from core.mb import *
from core import out as O, terrain as T, native as nt
from core.snow import *
from matplotlib.path import Path
from scipy.spatial import cKDTree, Voronoi
from scipy.ndimage import map_coordinates, gaussian_filter
from skimage.draw import polygon2mask
import layout as Y
from hull import emit
X0,X1,Y0,Y1,R=-420.,330.,40.,760.,.5
def obstacles():
    P=[Y.rect(x,y,a,*Y.LB[n],m=.35) for n,x,y,a in Y.BOATS if n!='candle']+[np.array([(-64.4,205.),(-56.8,205.),(-56.8,207.5),(-64.4,207.5)]),np.array([(29.7,205.),(37.4,205.),(37.4,207.5),(29.7,207.5)])]+Y.mole_strips(17.);return P
def field():
    """船・岸からの距離場"""
    nx,ny=int((X1-X0)/R),int((Y1-Y0)/R);m=np.zeros((ny,nx),bool)
    for p in obstacles(): m|=polygon2mask((ny,nx),((p-[X0,Y0])/R)[:,::-1]) if False else _pm(p,nx,ny)
    yy,xx=np.mgrid[0:ny,0:nx];x=xx*R+X0;y=yy*R+Y0;cd=T.coast_dist(x,y);return nt.edt(~m)*R-nt.edt(m)*R,cd
def _pm(p,nx,ny):
    q=(p-[X0,Y0])/R;o=np.zeros((ny,nx),bool);a=np.maximum(np.floor(q.min(0)).astype(int)-1,0);b=np.minimum(np.ceil(q.max(0)).astype(int)+2,[nx,ny])
    if (b<=a).any(): return o
    o[a[1]:b[1],a[0]:b[0]]=polygon2mask((b[1]-a[1],b[0]-a[0]),(q-a)[:,::-1]);return o
def smp(F,x,y): return map_coordinates(F,[np.clip((np.asarray(y)-Y0)/R,0,F.shape[0]-1),np.clip((np.asarray(x)-X0)/R,0,F.shape[1]-1)],order=1)
def wake_d(x,y):
    P=spline(Y.WAKE,160);t=cKDTree(P);d,i=t.query(np.stack([np.ravel(x),np.ravel(y)],-1));return d.reshape(np.shape(x)),(i/159.).reshape(np.shape(x))
def kelvin(x,y,bx,by,yaw,L,amp,lam=2.6):
    """進行中の船の後ろに開く引き波"""
    t=np.radians(yaw);u=-((x-bx)*np.cos(t)+(y-by)*np.sin(t))+L*.35;v=np.abs(-(x-bx)*np.sin(t)+(y-by)*np.cos(t));a=np.where(u>0,np.exp(-((v-.33*u-.6)/(.5+.07*u))**2)*np.exp(-u/45.),0);return amp*a*np.sin(2*np.pi*(v*.8+u*.55)/lam)+amp*.7*np.where(u>0,np.exp(-(v/(.6+.16*u))**2)*np.exp(-u/30.)*np.sin(2*np.pi*u/lam),0)
def height(x,y,Fo,cd):
    r=np.random.default_rng(4);z=np.zeros_like(x);sh=np.clip(-smp(cd,x,y)/40,.15,1)
    for lam,a in((38,.030),(27,.024),(19,.018),(13,.013),(9.5,.009)): th=np.radians(205+r.normal(0,28));z+=a*np.sin(2*np.pi/lam*(x*np.cos(th)+y*np.sin(th))+r.uniform(0,6)+1.2*np.sin(x*.021+y*.017*r.uniform(.5,1)))*sh
    d=smp(Fo,x,y);k=np.exp(-np.clip(d,0,None)/4.5);z+=.013*np.sin(2*np.pi*d/2.1)*k*(d<22)
    tg=[b for b in Y.BOATS if b[0]=='tug'][0];z+=kelvin(x,y,*tg[1:],18,.060,3.2)+kelvin(x,y,*Y.LAMPBOAT,5.6,.024,1.7);inb=(x>X0+30)&(x<X1-20)&(y>Y0+20)&(y<Y1-10);return np.where(inb,z,0)
def sea(o,Fo,cd):
    g=lambda a,b,n:np.geomspace(a,b,n);xs=np.concatenate([-g(290,9000,34)[::-1],np.arange(-286,196,1.25),196+g(3,1804,24)]);ys=np.concatenate([150-g(4,3150,18)[::-1],np.arange(150,470,1.25),np.arange(470,770,2.4),770+g(5,8230,30)]);Xg,Yg=np.meshgrid(xs,ys,indexing='ij');Z=height(Xg,Yg,Fo,cd)
    cdv=T.coast_dist(Xg,Yg);inside=cdv>14   # 陸の下は省く
    ny=len(ys);nx=len(xs);I=np.arange(nx*ny).reshape(nx,ny);keep=~(inside[:-1,:-1]&inside[1:,:-1]&inside[1:,1:]&inside[:-1,1:]);keep|=(Xg[:-1,:-1]<-1390)|(Xg[1:,1:]>1690)|(Yg[1:,1:]>1690)|(Yg[:-1,:-1]<-880);q=np.stack([I[:-1,:-1],I[1:,:-1],I[1:,1:],I[:-1,1:]],-1)[keep];F=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);w,inv=np.unique(F,return_inverse=True);V=np.stack([Xg.ravel()[w],Yg.ravel()[w],Z.ravel()[w]],-1)
    m=MB();m.raw(V,inv.reshape(-1,3),'snow',uv=V[:,:2]);o.special('sea','water',m);print('海',len(F))
def icefield(x,y,cd):
    """氷の張り方(監査2回目): 北東の風で南西へ寄せた氷。f: 板氷の内側らしさ(縁で0, 内で1), st: 砕け氷の筋, 向きに引き伸ばした雑音で縁が風下へ流れる"""
    Q=np.stack([np.ravel(x),np.ravel(y)],-1).astype(float);X,Yy=Q.T;d=-smp(cd,X,Yy);u=Y.DRIFT;v=np.array([-u[1],u[0]]);W=np.stack([Q@u/38.,Q@v/11.],-1);n1=nt.fbm(W,1.,4,seed=41);n2=nt.fbm(W*2.6+7,1.,3,seed=42);nz=1.15*n1+.45*n2
    wc=np.interp(X,[-330,-250,-200,-150,-105,-72,-20,60,100,160,225],[24,42,50,38,22,11,6,6,9,13,12]);c=[1-np.clip(d-.5,0,None)/wc]
    # 防波堤の内側に寄った氷
    from scipy.spatial import cKDTree as K;M=np.concatenate([np.linspace(a,b,24,endpoint=False) for a,b in zip(Y.MOLE[:-1],Y.MOLE[1:])]);dm,im=K(M).query(Q);ins=X>M[im,0];wn=np.clip(.75+1.3*nt.fbm(Q,1/26.,3,seed=45),.25,1.5);wm=np.interp(Yy,[150,220,300,345],[44,28,15,8])*wn;c.append(np.where(ins&(Yy<352),1-np.clip(dm-8,0,None)/wm,-1))
    # 長桟橋の風上(東)側に溜まる氷。西側は風下で水が開く
    a,b=np.array(Y.PIER_ARM[0]),np.array(Y.PIER_ARM[1]);L=np.linalg.norm(b-a);e=(b-a)/L;q=Q-a;t=q@e/L;s_=q@np.array([e[1],-e[0]]);wp=np.interp(t,[-.05,.3,.75,1.],[13,17,10,2]);c.append(np.where((t>-.1)&(t<1.05)&(s_>-1),1-np.clip(s_-2,0,None)/wp,-1));lee=np.where((t>0)&(t<1.1)&(s_<0),np.exp(-(s_/22)**2),0)
    # 灯り流しの水路の両岸(風下の西が広い)
    P=spline(Y.WAKE,160);wd,i=K(P).query(Q);wi=i/159.;tg=np.gradient(P,axis=0)[i];side=tg[:,0]*(Q-P[i])[:,1]-tg[:,1]*(Q-P[i])[:,0];nw=nt.fbm(Q,1/19.,3,seed=46);ww=np.where(side>0,np.interp(wi,[0,.25,.5,.7,.85,1.],[34,34,32,24,13,6])*np.clip(.9+1.3*nw,.4,1.6),np.interp(wi,[0,.25,.5,.8,1.],[12,11,9,7,3])*np.clip(.55+2.2*nw,.0,1.5)+.1);ch=1-np.clip(wd-1,0,None)/ww
    brk=nt.fbm(np.stack([wi*9.,0*wi+3.],-1),1.,3,seed=49)+.35*nw;ch=np.where((side<=0)&(brk<.10),-1.,ch)   # 東の縁は半分ほどが切れる
    # 西の氷原: 防波堤・岸・水路の間を埋め、沖側の縁は湾曲する。氷の割れ目(水の筋)が中を走る
    yn=np.interp(X,*Y.WESTN.T);wf=np.where((side>0)&(X>-262)&(X<-60)&(Yy<360),np.clip((yn-Yy)/26.,-1,1),-1);c.append(np.where(d>0,wf,-1));lead=np.exp(-(nt.fbm(Q,1/31.,3,seed=48)/.022)**2)*np.clip((-70-X)/12.,0,1)*np.clip((330-Yy)/20.,0,1)
    op=np.maximum(np.exp(-(((X+116)/24)**2+((Yy-402)/24)**2)**2),np.exp(-(((X+24)/26)**2+((Yy-356)/18)**2)**2));f=np.maximum.reduce(c)-1.3*op-.9*lee-.9*lead;pu,pv=(Q-[-166,425])@u,(Q-[-166,425])@v;pe=np.exp(-((pu/27)**2+(pv/11.5)**2)**1.6);pt=pe*1.2-.38
    f=np.maximum.reduce([f+.86*nz,np.where(wd<34,ch,-1)+.62*nz-.25*op-.35*np.where(side>0,lead,0),pt+.95*nz*np.clip(pe*3,0,1)])
    st=np.zeros(len(Q))
    for k,(pp,hw) in enumerate(Y.STREAKS): S=spline(np.array(pp,float),160);ds,js=K(S).query(Q);w=np.interp(js/159.,np.linspace(0,1,len(hw)),hw)*(1+.9*n2);st=np.maximum(st,np.clip(1.25-ds/np.maximum(w,.3),0,1)*np.clip(.72+1.9*nt.fbm(Q,1/17.,3,seed=50+k),0,1))
    ok=d>.6;sh=np.shape(x);return np.where(ok,f,-1).reshape(sh),np.where(ok,st,0).reshape(sh),wd.reshape(sh),wi.reshape(sh),d.reshape(sh)
def density(x,y,cd):
    """蓮葉氷・砕け氷の目標被覆率: 板氷の縁の帯、風下へ流れる筋、外海側の岸。ほかは広い水面(ごくまばら)"""
    f,st,wd,wi,d=icefield(x,y,cd);n=nt.fbm(np.stack([x,y],-1),1/16.,3,seed=5);belt=.62*np.exp(-((f+.02)/.11)**2)*(np.clip(.7+1.4*n,0,1));wild=np.maximum(np.clip((-250-x)/10,0,1),np.clip((y-330)/30,0,1)*np.clip((x-60)/60,0,1));sh=.75*np.exp(-np.clip(d-2,0,None)/(5+6*np.clip(n,0,1)))*np.clip(.65+1.3*n,0,1)*wild
    return np.clip(np.maximum.reduce([belt,.95*st,sh,.16*np.clip(f*2,0,1)*np.clip(n*3,0,1),np.where((d>25)&(f<-.2),.0016,0)]),0,.9)*(d>.6)
def floes(o,Fo,cd,seed=3,nmax=3400):
    rng=np.random.default_rng(seed);t=time.time();N=210000;P=np.stack([rng.uniform(-330,250,N),rng.uniform(100,730,N)],-1);far=np.clip((P[:,1]-330)/300,0,1);rad=np.clip(rng.lognormal(-.55,.80,N),.20,3.6)*(1+.4*far)*np.exp(.85*np.clip(nt.fbm(P,1/42.,2,seed=51)*1.9,-1,1));rad=np.clip(rad,.2,4.2);dn=density(P[:,0],P[:,1],cd);cell=580*630/N;p=1-np.exp(-dn*cell/(np.pi*rad**2)*1.25);k=(rng.random(N)<p)&(smp(Fo,P[:,0],P[:,1])>.5);P,rad=P[k],rad[k];wd,_=wake_d(P[:,0],P[:,1]);k=wd>.6;P,rad=P[k],rad[k]
    print('候補',len(P))
    if len(P)>nmax: i=np.argsort(rng.random(len(P))/(.35+np.exp(-(-smp(cd,*P.T))/25)+(P[:,1]>330)*.3))[:nmax];P,rad=P[i],rad[i]
    gy,gx=np.gradient(Fo,R);hy,hx=np.gradient(cd,R);W=spline(Y.WAKE,160);wt=cKDTree(W)
    for it in range(60):   # 衝突緩和: 重なりを半分ずつ押し戻し、船・岸・航跡から離す
        pr=cKDTree(P).query_pairs(2*rad.max(),output_type='ndarray');d=P[pr[:,0]]-P[pr[:,1]];L=np.linalg.norm(d,axis=1)+1e-9;ov=(rad[pr[:,0]]+rad[pr[:,1]])*.985-L;s=ov>0;pr,d,L,ov=pr[s],d[s],L[s],ov[s];m0,m1=rad[pr[:,0]]**2,rad[pr[:,1]]**2;w=(d/L[:,None])*ov[:,None]*.55
        for a in(0,1): P[:,a]+=np.bincount(pr[:,0],w[:,a]*m1/(m0+m1),len(P))-np.bincount(pr[:,1],w[:,a]*m0/(m0+m1),len(P))
        e=rad+.15-smp(Fo,P[:,0],P[:,1]);b=e>0;P[b]+=np.stack([smp(gx,*P[b].T),smp(gy,*P[b].T)],-1)*e[b,None]*.8;c=smp(cd,P[:,0],P[:,1])+rad*.9;b=c>0;P[b]-=np.stack([smp(hx,*P[b].T),smp(hy,*P[b].T)],-1)*np.minimum(c[b],1.)[:,None]*.8;dw,i=wt.query(P);e=rad+Y.WAKEW(i/159.)+.15-dw;b=e>0;P[b]+=nrm(P[b]-W[i[b]])*e[b,None]*.7
    # 残る重なりは小さい方を縮める
    pr=cKDTree(P).query_pairs(2*rad.max(),output_type='ndarray');L=np.linalg.norm(P[pr[:,0]]-P[pr[:,1]],axis=1);ov=rad[pr[:,0]]+rad[pr[:,1]]-L;sf=np.ones(len(P))
    for (a,b_),v in zip(pr[ov>0],ov[ov>0]): j=a if rad[a]<rad[b_] else b_;sf[j]=min(sf[j],max(.0,1-v/rad[j]*1.02))
    ok=(sf>.35)&(smp(cd,P[:,0],P[:,1])<-.2)&(smp(Fo,P[:,0],P[:,1])>.1);P,rad=P[ok],(rad*sf)[ok];print('蓮葉氷',len(P),'被覆',round((np.pi*rad**2).sum()),'m2',round(time.time()-t,1))
    # 形: 広げた輪郭を隣との二等分線で切り、押し合う多角形にする。離れた氷は割れ面で角を立てる
    n=len(P);S=16;a=np.linspace(0,2*np.pi,S,endpoint=False);r=np.random.default_rng(9);out=np.ones((n,S))+sum(r.normal(0,.06/k**.6,(n,1))*np.cos(k*a+r.uniform(0,6.3,(n,1))) for k in(2,3,4,5));R0=out*rad[:,None]*1.24
    for q in range(6): th=r.uniform(0,6.3,(n,1));dd=np.where(r.random((n,1))<.72,r.uniform(.70,1.02,(n,1)),9.)*rad[:,None]*1.08;cs=np.cos(a-th);R0=np.minimum(R0,np.where(cs>.08,dd/np.maximum(cs,.08),99.))
    pr=cKDTree(P).query_pairs(2.6*rad.max(),output_type='ndarray');L=np.linalg.norm(P[pr[:,0]]-P[pr[:,1]],axis=1);k=L<(rad[pr[:,0]]+rad[pr[:,1]])*1.36;pr,L=pr[k],L[k];gp=np.clip(r.lognormal(-2.5,.8,len(pr)),.03,.6)
    for u,v in((0,1),(1,0)):
        i_,j_=pr[:,u],pr[:,v];b=L*rad[i_]/(rad[i_]+rad[j_])-gp/2;th=np.arctan2(P[j_,1]-P[i_,1],P[j_,0]-P[i_,0]);cs=np.cos(a[None]-th[:,None]);lim=np.where(cs>.05,b[:,None]/np.maximum(cs,.05),99.);np.minimum.at(R0,i_,lim)
    R0=np.maximum(R0,.30*rad[:,None]);R0=.80*R0+.10*(np.roll(R0,1,1)+np.roll(R0,-1,1))
    rf=np.array([.98,1.0,.93,.72]);zf=np.array([-.05,.022,.082,.105]);h=(.55+.9*r.random(n))*np.clip(rad,.6,1.6)**.5;til=r.normal(0,.018,(n,2))*(1+3.0*(r.random((n,1))<.13));chip=1-np.clip(r.normal(-.02,.07,(n,S)),0,.22);R0=R0*(.5*chip+.5*np.roll(chip,1,1));V=np.zeros((n,len(rf)*S+1,3))
    for j,(q,z) in enumerate(zip(rf,zf)):
        x=R0*q*np.cos(a);y=R0*q*np.sin(a);zz=z*h[:,None]+(r.normal(0,.034 if j==2 else .016,(n,S))*h[:,None] if j>1 else 0)+(x*til[:,:1]+y*til[:,1:]);V[:,j*S:(j+1)*S]=np.stack([P[:,:1]+x,P[:,1:]+y,zz],-1)
    V[:,-1]=np.stack([P[:,0],P[:,1],.112*h],-1);V[:,:,2]+=height(P[:,0],P[:,1],Fo,cd)[:,None];i=np.arange(S);j=(i+1)%S;F=[];rm=[]
    for q in range(len(rf)-1): F+=[np.stack([q*S+i,q*S+j,(q+1)*S+j],-1),np.stack([q*S+i,(q+1)*S+j,(q+1)*S+i],-1)];rm+=[q in(1,2)]*(2*S)
    F+=[np.stack([(len(rf)-1)*S+i,(len(rf)-1)*S+j,np.full(S,len(rf)*S)],-1)];rm+=[False]*S;F=np.concatenate(F);nv=V.shape[1];FF=(F[None]+np.arange(n)[:,None,None]*nv).reshape(-1,3);V=V.reshape(-1,3);N=smooth_normals_fast(V,FF);rr=np.repeat(r.random(n),len(F));rm=np.tile(np.array(rm),n);kd=np.repeat(r.random(n),len(F))   # kd: 雪の乗った氷 / 風に払われた青い氷
    m=MB()
    for g,mt in((rm&(kd<.74),'harbor_rim'),(~rm&(kd<.50),'harbor_floe'),((~rm&(kd>=.50)&(kd<.74)),'harbor_floe2'),(rm&(kd>=.74),'harbor_floe'),(~rm&(kd>=.74),'harbor_floe3')): f=FF[g];w,inv=np.unique(f,return_inverse=True);m.raw(V[w],inv.reshape(-1,3),mt,uv=V[w][:,:2],N=N[w],r=rr[g])
    # 氷の間に浮く細かい欠片
    q=P[r.integers(0,n,5200)];q=q+r.normal(0,1,q.shape)*1.9;s_=np.clip(r.lognormal(-1.5,.5,len(q)),.10,.55);k=(cKDTree(P).query(q)[0]>.2)&(smp(Fo,*q.T)>.5)&(smp(cd,*q.T)<-.6)&(wake_d(*q.T)[0]>1.2);D,I=cKDTree(P).query(q,k=4);fr=np.all(D>rad[I]*1.0+s_[:,None]*.4,1);q,s_=q[k&fr],s_[k&fr];hz=height(q[:,0],q[:,1],Fo,cd)
    for c_,z_,b in zip(q,hz,s_): nn=int(r.integers(4,7));t=np.sort(r.uniform(0,6.283,nn));m.extrude(c_+b*np.stack([np.cos(t),np.sin(t)],-1)*r.uniform(.7,1.1,(nn,1)),.07,'harbor_rim' if r.random()<.6 else 'harbor_floe2',M=trans(0,0,z_-.02),r=r.random())
    # 風下(南西)へ流れる雪の筋と、押し合って乗り上げた割れ板
    u=Y.DRIFT;v=np.array([-u[1],u[0]]);hp=height(P[:,0],P[:,1],Fo,cd);nb_=0
    for i in np.flatnonzero(rad>.95):
        for _ in range(int(r.integers(1,2+int(min(rad[i],3))))):
            L_=rad[i]*r.uniform(.35,.75);w_=L_*r.uniform(.10,.20);c_=P[i]+v*r.normal(0,.33)*rad[i]+u*r.normal(0,.14)*rad[i];tt=np.linspace(-1,1,6);G_=[]
            for y_,zz in((-1,0.),(-.45,.55),(.15,1.),(1,0.)): G_.append(np.column_stack([c_+np.outer(tt*L_,u)+np.outer(y_*w_*(1-tt**2)**.6+.10*L_*np.sin(tt*2+i),v),hp[i]+.100*h[i]+((c_-P[i])@til[i])+.012+zz*.075*(1-tt**2)]))
            emit(m,np.stack(G_,1),'harbor_floe',out=(*c_,-9.),r=.5)
        if r.random()<.16:
            a0_=r.uniform(0,6.28)
            for k in range(int(r.integers(2,5))):
                a1_=a0_+k*.42+r.normal(0,.1);sz=rad[i]*r.uniform(.16,.36);q_=P[i]+rad[i]*r.uniform(.72,.95)*np.array([np.cos(a1_),np.sin(a1_)]);nn=int(r.integers(4,7));t_=np.sort(r.uniform(0,6.283,nn));m.extrude(sz*np.stack([np.cos(t_),np.sin(t_)],-1)*r.uniform(.7,1.1,(nn,1)),.055,'harbor_rim' if k%2 else 'harbor_floe3',M=trans(q_[0],q_[1],hp[i]+.10+sz*.22)@rotz(np.degrees(a1_))@roty(float(-r.uniform(12,42))),r=r.random());nb_+=1
    print('乗り上げ',nb_)
    print('欠片',len(q),'蓮葉氷の三角',len(FF));o.mesh('floes',m);return P,rad
def thin(o,Fo,cd,P,rad,seed=8):
    """薄氷: 岸近くに張った板。ボロノイの割れ目で分かれ、航跡に沿って細かく砕けて押し除けられる"""
    rng=np.random.default_rng(seed);N=150000;A=np.stack([rng.uniform(-275,232,N),rng.uniform(140,452,N)],-1);f,_,wd,wi,d=icefield(*A.T,cd);k=(f>-.30)&(d>-1.5)&(wd<60);k=(f>-.30)&(d>-1.5);A,f,wd,wi,d=A[k],f[k],wd[k],wi[k],d[k];nr=smp(Fo,*A.T)
    # 板の大きさ: 縁は0.6m、内は最大10m超。船・岸・水路のきわは小さく。大きい種から先に置く(可変半径の間引き)
    e=wd-Y.WAKEW(wi);mn=(.62+11.*np.clip((f-.05)/.60,0,1)**1.1*np.clip(.42+1.9*nt.fbm(A,1/11.,3,seed=47),.03,1.)**1.4)*np.exp(rng.normal(0,.50,len(A)));mn=np.minimum(mn,.6+.75*np.clip(nr,0,None));mn=np.minimum(mn,.8+.9*np.clip(d,0,None));mn=np.clip(np.where(e<9,np.minimum(mn,.48+.34*np.clip(e,0,None)),mn),.46,13.);Q=np.zeros((0,2));R_=np.zeros(0)
    for lo,hi in((7.,99),(4.5,7.),(3.,4.5),(2.,3.),(1.35,2.),(.95,1.35),(.68,.95),(0,.68)):
        g_=np.flatnonzero((mn>=lo)&(mn<hi));g_=g_[rng.permutation(len(g_))]
        if len(Q) and len(g_): D,I=cKDTree(Q).query(A[g_],k=min(8,len(Q)));g_=g_[np.all(D.reshape(len(g_),-1)>.5*(R_[I].reshape(len(g_),-1)+mn[g_][:,None]),1)]
        if not len(g_): continue
        ke=np.ones(len(g_),bool);nb=cKDTree(A[g_]).query_ball_point(A[g_],mn[g_])
        for i,l in enumerate(nb):
            if ke[i]:
                for j_ in l:
                    if j_!=i: ke[j_]=False if j_>i or ke[j_] else ke[j_]
        g_=g_[ke];Q=np.concatenate([Q,A[g_]]);R_=np.concatenate([R_,mn[g_]])
    vo=Voronoi(Q);m=MB(2);g=MB(3);n=0;f,_,wd,wi,d=icefield(*Q.T,cd);ok=(f>0)&(d>.8)&(wd>Y.WAKEW(wi)+.25*R_);near=smp(Fo,*Q.T);hc=height(Q[:,0],Q[:,1],Fo,cd);print('種',len(Q),'板',ok.sum(),'径',np.percentile(R_[ok],[2,25,50,75,98]).round(2))
    zn=np.clip(nt.fbm(Q,1/10.,3,seed=33)*1.7,-1,1);zs=np.clip(nt.fbm(Q,1/15.,3,seed=35)*1.6,-1,1)   # 割れの開き・雪の乗りの場(隣どうし似る)
    zs=np.maximum(zs,1.3*np.exp(-(((Q[:,0]+165)/13)**2+((Q[:,1]-426)/19)**2)**2))   # 主灯台の映り込みが俯瞰で落ちる所は、雪の乗った艶のない氷にする
    B={}   # 材質 -> (頂点,面,乱数)。板ごとに 縁の霜・厚み・傾き・雪の乗りを変える
    def put(mt,V,F,r_): e=B.setdefault(mt,[[],[],[],0]);e[0].append(V);e[1].append(np.asarray(F)+e[3]);e[2].append(np.full(len(F),r_));e[3]+=len(V)
    for i in np.flatnonzero(ok):
        rg=vo.regions[vo.point_region[i]]
        if -1 in rg or len(rg)<3: continue
        p=vo.vertices[rg];c=Q[i];lv=np.linalg.norm(p-c,axis=1);p=c+(p-c)*np.minimum(1,1.35*np.median(lv)/lv)[:,None];c=p.mean(0)
        w_,Ev=np.linalg.eigh(np.cov((p-c).T)+1e-9*np.eye(2));ra=np.sqrt(w_[1]/w_[0])
        if ra>1.55: p=c+((p-c)@Ev*np.array([1,1.55/ra]))@Ev.T   # 細長い板を縮めて、放射状のとがった縁を作らない
        ex=np.linalg.norm(p-c,axis=1).max()
        if ex>10. or ex<.16 or near[i]<ex*.8 or d[i]<ex*.6: continue
        ar=.5*np.sum(p[:,0]*np.roll(p[:,1],-1)-np.roll(p[:,0],-1)*p[:,1]);p=p if ar>0 else p[::-1];e=wd[i]-Y.WAKEW(wi[i]);brk=e<2.6;gap=float(np.clip(rng.lognormal(-3.0+1.1*zn[i]-1.1*np.clip(f[i]-.4,0,1),.55)+.10*np.clip(.18-f[i],0,.18)/.18*rng.random(),.012,.55));sh=max(.45,1-gap/ex-(.26*rng.random()**1.3 if brk else 0));q=c+(p-c)*sh
        if brk: a_=rng.normal(0,.30);q=c+(q-c)@np.array([[np.cos(a_),-np.sin(a_)],[np.sin(a_),np.cos(a_)]])+rng.normal(0,.16,2)
        q=np.stack([.80*q+.20*np.roll(q,1,0),.80*q+.20*np.roll(q,-1,0)],1).reshape(-1,2) if ex>.85 else .80*q+.10*np.roll(q,1,0)+.10*np.roll(q,-1,0)   # 角を落とす
        nn=len(q);u=float(np.clip(.52+.46*zs[i]+rng.normal(0,.20),0,.999));mt='harbor_thin' if u<.40 else 'harbor_thin2' if u<.68 else 'harbor_floe2';th=rng.uniform(.03,.075);rw=float(np.clip(rng.lognormal(-1.95+.55*zn[i],.5),.05,.42));tl=rng.normal(0,.010 if not brk else .030,2);Z=lambda w:hc[i]+(w-c)@tl
        q1=q+(rng.normal(0,.03,q.shape));q2=c+(q-c)*max(.45,1-rw/ex)*(1+rng.normal(0,.05,(nn,1)));a0=np.arange(nn);a1=(a0+1)%nn;hr=th+rng.uniform(.02,.06)
        ring=lambda V0,V1:(np.concatenate([V0,V1]),np.concatenate([np.stack([a0,a1,a1+nn],-1),np.stack([a0,a1+nn,a0+nn],-1)]));up=lambda w,z:np.column_stack([w,Z(w)+z]);r_=rng.random()
        put('harbor_rim' if u>.4 else 'harbor_floe2',*ring(up(q,-.03),up(q1,hr*.8)),r_);put('harbor_rim',*ring(up(q1,hr*.8),up(q2,th)),r_);put(mt,up(q2,th),np.stack([np.zeros(nn-2,int),np.arange(1,nn-1),np.arange(2,nn)],-1),r_);n+=1
    sol=[];rs=np.random.default_rng(77)
    for _ in range(900):
        if len(sol)>=13: break
        S=Y.STREAKS[int(rs.integers(len(Y.STREAKS)))];k_=int(rs.integers(60));c=spline(np.array(S[0],float),60)[k_]+rs.normal(0,1.5+.9*np.interp(k_/59.,np.linspace(0,1,len(S[1])),S[1]),2) if rs.random()<.6 else np.array([rs.uniform(-225,190),rs.uniform(235,560)]);R1=float(np.clip(rs.lognormal(1.15,.42),2.0,6.5));q=lambda F_,s_=1.:float(smp(F_,np.array([c[0]]),np.array([c[1]]))[0])
        if q(Fo)<R1+1.2 or -q(cd)<R1+6 or icefield(c[:1],c[1:],cd)[0][0]>-.1 or wake_d(c[:1],c[1:])[0][0]<R1+9 or np.hypot(c[0]+117,(c[1]-398)*.8)<44 or any(np.hypot(*(c-a))<R1+b+7 for a,b in sol): continue
        sol.append((c,R1));t=np.sort(rs.uniform(0,2*np.pi,int(rs.integers(6,10))));a_=rs.uniform(0,np.pi);p=np.stack([np.cos(t),np.sin(t)*rs.uniform(.62,.95)],-1)*R1*rs.uniform(.82,1.08,(len(t),1));p=p@np.array([[np.cos(a_),np.sin(a_)],[-np.sin(a_),np.cos(a_)]]);p=np.stack([.8*p+.2*np.roll(p,1,0),.8*p+.2*np.roll(p,-1,0)],1).reshape(-1,2);p=np.stack([.8*p+.2*np.roll(p,1,0),.8*p+.2*np.roll(p,-1,0)],1).reshape(-1,2)+c;nn=len(p);a0=np.arange(nn);a1=(a0+1)%nn;zc=float(height(c[:1],c[1:],Fo,cd)[0]);T_=.13+.02*R1;kk=[(1.,-.05),(1.01,T_*.30),(.96,T_*.75),(.86,T_+.02),(.55,T_+.01)];r_=rs.random()
        rg_=[np.column_stack([c+(p-c)*k_*(1+(rs.normal(0,.022,(nn,1)) if 0<j<4 else 0)),np.full(nn,zc+z_)+(rs.normal(0,.03,nn) if j==3 else 0)]) for j,(k_,z_) in enumerate(kk)]
        for j in range(4): put('harbor_floe3' if j==0 else 'harbor_rim' if j<3 else 'harbor_floe',np.concatenate([rg_[j],rg_[j+1]]),np.concatenate([np.stack([a0,a1,a1+nn],-1),np.stack([a0,a1+nn,a0+nn],-1)]),r_)
        put('harbor_floe',np.concatenate([rg_[4],[[*c,zc+T_]]]),np.stack([a0,a1,np.full(nn,nn)],-1),r_)
    u_=Y.DRIFT;v_=np.array([-u_[1],u_[0]])
    for c,R1 in sol:   # 氷盤の上の雪の筋
        zc=float(height(c[:1],c[1:],Fo,cd)[0])+.13+.02*R1
        for k in range(int(3+R1)): L_=R1*rs.uniform(.25,.55);w_=L_*rs.uniform(.08,.16);q=c+v_*rs.uniform(-.55,.55)*R1+u_*rs.normal(0,.16)*R1;tt=np.linspace(-1,1,8);emit(m,np.stack([np.column_stack([q+np.outer(tt*L_,u_)+np.outer(y_*w_*(1-tt**2)**.6+.08*L_*np.sin(tt*2.3+k),v_),zc+.012+zz*.13*(1-tt**2)]) for y_,zz in((-1,0.),(-.45,.55),(.15,1.),(1,0.))],1),'harbor_rim',out=(*q,-9.),r=.4)
    print('氷盤',len(sol),[round(b,1) for _,b in sol])
    for mt,(V,F,r_,_) in B.items(): V=np.concatenate(V);m.raw(V,np.concatenate(F),mt,uv=V[:,:2],r=np.concatenate(r_))
    o.mesh('thinice',m);print('薄氷',n,'三角',sum(len(f) for f in m.F))
    if g.n: o.special('thinice','ice',g)
def build(o):
    Fo,cd=field();sea(o,Fo,cd);P,r=floes(o,Fo,cd);thin(o,Fo,cd,P,r)

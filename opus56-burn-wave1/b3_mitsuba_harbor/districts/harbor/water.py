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
def density(x,y,cd):
    """蓮葉氷の目標被覆率: 岸ほど濃く、流れの筋で途切れる。画面中央の水面と帆船の周りは開ける"""
    d=-smp(cd,x,y);n=nt.fbm(np.stack([x,y],-1),1/34.,4,seed=5);n2=nt.fbm(np.stack([x*.6+y*.5,(y-x*.2)*2.1],-1),1/60.,3,seed=6);west=np.clip((-78-x)/40,0,1);east=np.clip((x-95)/30,0,1)
    c=1.0*np.exp(-np.clip(d-3,0,None)/(4+15*np.maximum(west,east)))*np.clip(.80+1.1*n,0,1)+.60*np.clip(n2*3.-1.02,0,1)*np.clip((d-15)/40,0,1);op=np.exp(-(((x+24)/40)**2+((y-330)/42)**2)**2);cen=np.exp(-(((x+20)/75)**2+((y-450)/130)**2)**2);return np.clip(c*(1-.96*op)*(1-.80*cen),0,.9)*(d>.6)
def floes(o,Fo,cd,seed=3,nmax=4700):
    rng=np.random.default_rng(seed);t=time.time();N=210000;P=np.stack([rng.uniform(-330,250,N),rng.uniform(100,730,N)],-1);far=np.clip((P[:,1]-330)/300,0,1);rad=np.clip(rng.lognormal(-.34,.58,N),.24,2.8)*(1+1.0*far);dn=density(P[:,0],P[:,1],cd);cell=580*630/N;p=1-np.exp(-dn*cell/(np.pi*rad**2)*1.25);k=(rng.random(N)<p)&(smp(Fo,P[:,0],P[:,1])>.5);P,rad=P[k],rad[k];wd,_=wake_d(P[:,0],P[:,1]);k=wd>1.0;P,rad=P[k],rad[k]
    print('候補',len(P))
    if len(P)>nmax: i=np.argsort(rng.random(len(P))/(.35+np.exp(-(-smp(cd,*P.T))/25)+(P[:,1]>330)*.3))[:nmax];P,rad=P[i],rad[i]
    gy,gx=np.gradient(Fo,R);hy,hx=np.gradient(cd,R);W=spline(Y.WAKE,160);wt=cKDTree(W)
    for it in range(60):   # 衝突緩和: 重なりを半分ずつ押し戻し、船・岸・航跡から離す
        pr=cKDTree(P).query_pairs(2*rad.max(),output_type='ndarray');d=P[pr[:,0]]-P[pr[:,1]];L=np.linalg.norm(d,axis=1)+1e-9;ov=(rad[pr[:,0]]+rad[pr[:,1]])*.985-L;s=ov>0;pr,d,L,ov=pr[s],d[s],L[s],ov[s];m0,m1=rad[pr[:,0]]**2,rad[pr[:,1]]**2;w=(d/L[:,None])*ov[:,None]*.55
        for a in(0,1): P[:,a]+=np.bincount(pr[:,0],w[:,a]*m1/(m0+m1),len(P))-np.bincount(pr[:,1],w[:,a]*m0/(m0+m1),len(P))
        e=rad+.15-smp(Fo,P[:,0],P[:,1]);b=e>0;P[b]+=np.stack([smp(gx,*P[b].T),smp(gy,*P[b].T)],-1)*e[b,None]*.8;c=smp(cd,P[:,0],P[:,1])+rad*.9;b=c>0;P[b]-=np.stack([smp(hx,*P[b].T),smp(hy,*P[b].T)],-1)*np.minimum(c[b],1.)[:,None]*.8;dw,i=wt.query(P);e=rad+1.5+.9*(1-i/159.)-dw;b=e>0;P[b]+=nrm(P[b]-W[i[b]])*e[b,None]*.7
    # 残る重なりは小さい方を縮める
    pr=cKDTree(P).query_pairs(2*rad.max(),output_type='ndarray');L=np.linalg.norm(P[pr[:,0]]-P[pr[:,1]],axis=1);ov=rad[pr[:,0]]+rad[pr[:,1]]-L;sf=np.ones(len(P))
    for (a,b_),v in zip(pr[ov>0],ov[ov>0]): j=a if rad[a]<rad[b_] else b_;sf[j]=min(sf[j],max(.0,1-v/rad[j]*1.02))
    ok=(sf>.35)&(smp(cd,P[:,0],P[:,1])<-.2)&(smp(Fo,P[:,0],P[:,1])>.1);P,rad=P[ok],(rad*sf)[ok];print('蓮葉氷',len(P),'被覆',round((np.pi*rad**2).sum()),'m2',round(time.time()-t,1))
    n=len(P);S=14;a=np.linspace(0,2*np.pi,S,endpoint=False);r=np.random.default_rng(9);out=np.ones((n,S))+sum(r.normal(0,.055/k**.6,(n,1))*np.cos(k*a+r.uniform(0,6.3,(n,1))) for k in(2,3,4,5));out=out/out.max(1,keepdims=True)*1.0
    rf=np.array([.97,1.0,.985,.93,.80,.50]);zf=np.array([-.05,.04,.12,.19,.140,.130]);h=(.75+.5*r.random(n))*np.clip(rad,.6,1.6)**.5;til=r.normal(0,.012,(n,2));V=np.zeros((n,len(rf)*S+1,3))
    for j,(q,z) in enumerate(zip(rf,zf)):
        x=out*q*rad[:,None]*np.cos(a);y=out*q*rad[:,None]*np.sin(a);zz=z*h[:,None]+(r.normal(0,.022,(n,S))*h[:,None] if j>1 else 0)+(x*til[:,:1]+y*til[:,1:]);V[:,j*S:(j+1)*S]=np.stack([P[:,:1]+x,P[:,1:]+y,zz],-1)
    V[:,-1]=np.stack([P[:,0],P[:,1],.13*h],-1);V[:,:,2]+=height(P[:,0],P[:,1],Fo,cd)[:,None];i=np.arange(S);j=(i+1)%S;F=[];rm=[]
    for q in range(len(rf)-1): F+=[np.stack([q*S+i,q*S+j,(q+1)*S+j],-1),np.stack([q*S+i,(q+1)*S+j,(q+1)*S+i],-1)];rm+=[q in(1,2,3)]*(2*S)
    F+=[np.stack([(len(rf)-1)*S+i,(len(rf)-1)*S+j,np.full(S,len(rf)*S)],-1)];rm+=[False]*S;F=np.concatenate(F);nv=V.shape[1];FF=(F[None]+np.arange(n)[:,None,None]*nv).reshape(-1,3);V=V.reshape(-1,3);N=smooth_normals_fast(V,FF);rr=np.repeat(r.random(n),len(F));rm=np.tile(np.array(rm),n)
    m=MB()
    for g,mt in((rm,'harbor_rim'),(~rm,'harbor_floe')): f=FF[g];w,inv=np.unique(f,return_inverse=True);m.raw(V[w],inv.reshape(-1,3),mt,uv=V[w][:,:2],N=N[w],r=rr[g])
    o.mesh('floes',m);return P,rad
def thin(o,Fo,cd,P,rad,seed=8):
    """薄氷: 岸近くに張った板。ボロノイの割れ目で分かれ、航跡に沿って細かく砕けて押し除けられる"""
    rng=np.random.default_rng(seed);W=spline(Y.WAKE,160);N=30000;A=np.stack([rng.uniform(-270,225,N),rng.uniform(140,400,N)],-1);d=-smp(cd,*A.T);wd,wi=wake_d(*A.T)
    def cover(Q,d,wd,wi):
        nz=nt.fbm(Q,1/24.,4,seed=12);w=np.clip((-70-Q[:,0])/50,0,1)+np.clip((Q[:,0]-90)/30,0,1);cov=1.05*np.exp(-np.clip(d-1,0,None)/(5+24*np.clip(w,0,1)))+1.0*nz-.55;ch=1.55+.8*(1-wi);sheet=.62*np.exp(-(wd/(13-4*wi))**4)+1.3*nz-.12-.35*np.clip((wi-.75)/.25,0,1);return ((cov>0)|(sheet>0))&(d>.8)&(wd>ch)
    k=cover(A,d,wd,wi)|((wd<11)&(d>0));A=A[k]
    # 張り替え: 氷の張る所だけ細かい割れ目、航跡のきわは更に砕く
    B=A[rng.integers(len(A),size=9000)]+rng.normal(0,2.2,(9000,2));T_=rng.random(5200)**.8;S_=W[(T_*159).astype(int)]+rng.normal(0,3.0,(5200,2));Q=np.concatenate([A,B,S_]);t_=cKDTree(Q);keep=np.ones(len(Q),bool);wdq,_=wake_d(*Q.T);mn=np.where(wdq<5,.42,np.where(wdq<10,.8,1.25));
    for i,j_ in t_.query_pairs(1.25): 
        if keep[i] and keep[j_] and np.hypot(*(Q[i]-Q[j_]))<min(mn[i],mn[j_]): keep[max(i,j_)]=False
    Q=Q[keep];vo=Voronoi(Q);m=MB(2);g=MB(3);n=0;d=-smp(cd,*Q.T);wd,wi=wake_d(*Q.T);ok=cover(Q,d,wd,wi);near=smp(Fo,*Q.T);hc=height(Q[:,0],Q[:,1],Fo,cd)
    for i in np.flatnonzero(ok):
        rg=vo.regions[vo.point_region[i]]
        if -1 in rg or len(rg)<3: continue
        p=vo.vertices[rg];c=p.mean(0);ex=np.linalg.norm(p-c,axis=1).max()
        if ex>4.2 or near[i]<ex*.8 or d[i]<ex*.7: continue
        ar=.5*np.sum(p[:,0]*np.roll(p[:,1],-1)-np.roll(p[:,0],-1)*p[:,1]);p=p if ar>0 else p[::-1];sh=1-min(.10,.045/ex)-(.20*rng.random()**1.5 if wd[i]<4.5 else .02*rng.random());q=c+(p-c)*sh
        if wd[i]<4.5: a_=rng.normal(0,.22);q=c+(q-c)@np.array([[np.cos(a_),-np.sin(a_)],[np.sin(a_),np.cos(a_)]])+rng.normal(0,.10,2)
        q=.75*q+.125*np.roll(q,1,0)+.125*np.roll(q,-1,0) if len(q)>4 else q   # 角を少し丸める
        glass=wd[i]<7 and wi[i]<.45 and rng.random()<.6
        (g if glass else m).extrude(q,.030,'harbor_thin',M=trans(0,0,.004+.008*rng.random()+hc[i]),r=rng.random());n+=1
    o.mesh('thinice',m);print('薄氷',n,'三角',sum(len(f) for f in m.F),sum(len(f) for f in g.F))
    if g.n: o.special('thinice','ice',g)
def build(o):
    Fo,cd=field();sea(o,Fo,cd);P,r=floes(o,Fo,cd);thin(o,Fo,cd,P,r)

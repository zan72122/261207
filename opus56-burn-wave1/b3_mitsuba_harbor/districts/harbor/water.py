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
    c=1.0*np.exp(-np.clip(d-3,0,None)/(4+15*np.maximum(west,east)))*np.clip(.80+1.1*n,0,1)+.60*np.clip(n2*3.-1.02,0,1)*np.clip((d-15)/40,0,1);op=np.maximum(np.exp(-(((x+24)/34)**2+((y-330)/34)**2)**2),np.exp(-(((x+117)/40)**2+((y-404)/38)**2)**2));cen=np.exp(-(((x+20)/75)**2+((y-450)/130)**2)**2);return np.clip(c*(1-.96*op)*(1-.80*cen),0,.9)*(d>.6)
def floes(o,Fo,cd,seed=3,nmax=4700):
    rng=np.random.default_rng(seed);t=time.time();N=210000;P=np.stack([rng.uniform(-330,250,N),rng.uniform(100,730,N)],-1);far=np.clip((P[:,1]-330)/300,0,1);rad=np.clip(rng.lognormal(-.34,.58,N),.24,2.8)*(1+1.0*far);dn=density(P[:,0],P[:,1],cd);cell=580*630/N;p=1-np.exp(-dn*cell/(np.pi*rad**2)*1.25);k=(rng.random(N)<p)&(smp(Fo,P[:,0],P[:,1])>.5);P,rad=P[k],rad[k];wd,_=wake_d(P[:,0],P[:,1]);k=wd>.6;P,rad=P[k],rad[k]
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
    rf=np.array([.97,1.0,.90,.70]);zf=np.array([-.05,.06,.185,.115]);h=(.55+.9*r.random(n))*np.clip(rad,.6,1.6)**.5;til=r.normal(0,.022,(n,2));V=np.zeros((n,len(rf)*S+1,3))
    for j,(q,z) in enumerate(zip(rf,zf)):
        x=R0*q*np.cos(a);y=R0*q*np.sin(a);zz=z*h[:,None]+(r.normal(0,.030,(n,S))*h[:,None] if j>1 else 0)+(x*til[:,:1]+y*til[:,1:]);V[:,j*S:(j+1)*S]=np.stack([P[:,:1]+x,P[:,1:]+y,zz],-1)
    V[:,-1]=np.stack([P[:,0],P[:,1],.11*h],-1);V[:,:,2]+=height(P[:,0],P[:,1],Fo,cd)[:,None];i=np.arange(S);j=(i+1)%S;F=[];rm=[]
    for q in range(len(rf)-1): F+=[np.stack([q*S+i,q*S+j,(q+1)*S+j],-1),np.stack([q*S+i,(q+1)*S+j,(q+1)*S+i],-1)];rm+=[q in(1,2)]*(2*S)
    F+=[np.stack([(len(rf)-1)*S+i,(len(rf)-1)*S+j,np.full(S,len(rf)*S)],-1)];rm+=[False]*S;F=np.concatenate(F);nv=V.shape[1];FF=(F[None]+np.arange(n)[:,None,None]*nv).reshape(-1,3);V=V.reshape(-1,3);N=smooth_normals_fast(V,FF);rr=np.repeat(r.random(n),len(F));rm=np.tile(np.array(rm),n);kd=np.repeat(r.random(n),len(F))   # kd: 雪の乗った氷 / 風に払われた青い氷
    m=MB()
    for g,mt in((rm&(kd<.74),'harbor_rim'),(~rm&(kd<.50),'harbor_floe'),((~rm&(kd>=.50)&(kd<.74)),'harbor_floe2'),(rm&(kd>=.74),'harbor_floe'),(~rm&(kd>=.74),'harbor_floe3')): f=FF[g];w,inv=np.unique(f,return_inverse=True);m.raw(V[w],inv.reshape(-1,3),mt,uv=V[w][:,:2],N=N[w],r=rr[g])
    # 氷の間に浮く細かい欠片
    q=P[r.integers(0,n,5200)];q=q+r.normal(0,1,q.shape)*1.9;s_=np.clip(r.lognormal(-1.5,.5,len(q)),.10,.55);k=(cKDTree(P).query(q)[0]>.2)&(smp(Fo,*q.T)>.5)&(smp(cd,*q.T)<-.6)&(wake_d(*q.T)[0]>1.2);D,I=cKDTree(P).query(q,k=4);fr=np.all(D>rad[I]*1.0+s_[:,None]*.4,1);q,s_=q[k&fr],s_[k&fr];hz=height(q[:,0],q[:,1],Fo,cd)
    for c_,z_,b in zip(q,hz,s_): nn=int(r.integers(4,7));t=np.sort(r.uniform(0,6.283,nn));m.extrude(c_+b*np.stack([np.cos(t),np.sin(t)],-1)*r.uniform(.7,1.1,(nn,1)),.07,'harbor_rim' if r.random()<.6 else 'harbor_floe2',M=trans(0,0,z_-.02),r=r.random())
    print('欠片',len(q),'蓮葉氷の三角',len(FF));o.mesh('floes',m);return P,rad
def thin(o,Fo,cd,P,rad,seed=8):
    """薄氷: 岸近くに張った板。ボロノイの割れ目で分かれ、航跡に沿って細かく砕けて押し除けられる"""
    rng=np.random.default_rng(seed);W=spline(Y.WAKE,160);N=34200;A=np.stack([rng.uniform(-270,225,N),rng.uniform(140,450,N)],-1);d=-smp(cd,*A.T);wd,wi=wake_d(*A.T)
    def cover(Q,d,wd,wi):
        nz=nt.fbm(Q,1/24.,4,seed=12);w=np.clip((-70-Q[:,0])/50,0,1)+np.clip((Q[:,0]-90)/30,0,1);cov=1.05*np.exp(-np.clip(d-1,0,None)/(5+24*np.clip(w,0,1)))+1.0*nz-.55;ch=Y.WAKEW(wi);op=np.exp(-(((Q[:,0]+116)/24)**2+((Q[:,1]-402)/24)**2)**2);sheet=.62*np.exp(-(wd/(13-4*wi))**4)+1.3*nz-.12-.35*np.clip((wi-.75)/.25,0,1);pt=2.1*np.exp(-(((Q[:,0]+165)/10)**2+((Q[:,1]-426)/15)**2)**2)+.8*nz-.6;return ((cov>0)|(sheet-1.2*op>0)|(pt>0))&(d>.8)&(wd>ch)
    k=cover(A,d,wd,wi)|((wd<11)&(d>0));A=A[k]
    # 張り替え: 氷の張る所だけ細かい割れ目、航跡のきわは更に砕く
    B=A[rng.integers(len(A),size=9000)]+rng.normal(0,2.2,(9000,2));T_=rng.random(5200)**.8;S_=W[(T_*159).astype(int)]+rng.normal(0,3.0,(5200,2));Q=np.concatenate([A,B,S_]);t_=cKDTree(Q);keep=np.ones(len(Q),bool);wdq,_=wake_d(*Q.T);mn=np.where(wdq<4.5,.42,np.where(wdq<8,.8,1.25))*np.exp(np.where(wdq<4.5,0.,1.15*np.clip(nt.fbm(Q,1/13.,3,seed=31)*1.8+.25,-.3,1.)));
    for i,j_ in t_.query_pairs(3.6): 
        if keep[i] and keep[j_] and np.hypot(*(Q[i]-Q[j_]))<min(mn[i],mn[j_]): keep[max(i,j_)]=False
    Q=Q[keep];vo=Voronoi(Q);m=MB(2);g=MB(3);n=0;d=-smp(cd,*Q.T);wd,wi=wake_d(*Q.T);ok=cover(Q,d,wd,wi);near=smp(Fo,*Q.T);hc=height(Q[:,0],Q[:,1],Fo,cd)
    zn=np.clip(nt.fbm(Q,1/10.,3,seed=33)*1.7,-1,1);zs=np.clip(nt.fbm(Q,1/15.,3,seed=35)*1.6,-1,1)   # 割れの開き・雪の乗りの場(隣どうし似る)
    zs=np.maximum(zs,1.3*np.exp(-(((Q[:,0]+165)/13)**2+((Q[:,1]-426)/19)**2)**2))   # 主灯台の映り込みが俯瞰で落ちる所は、雪の乗った艶のない氷にする
    B={}   # 材質 -> (頂点,面,乱数)。板ごとに 縁の霜・厚み・傾き・雪の乗りを変える
    def put(mt,V,F,r_): e=B.setdefault(mt,[[],[],[],0]);e[0].append(V);e[1].append(np.asarray(F)+e[3]);e[2].append(np.full(len(F),r_));e[3]+=len(V)
    for i in np.flatnonzero(ok):
        rg=vo.regions[vo.point_region[i]]
        if -1 in rg or len(rg)<3: continue
        p=vo.vertices[rg];c=Q[i];lv=np.linalg.norm(p-c,axis=1);p=c+(p-c)*np.minimum(1,1.45*np.median(lv)/lv)[:,None];c=p.mean(0);ex=np.linalg.norm(p-c,axis=1).max()
        if ex>5. or near[i]<ex*.8 or d[i]<ex*.7: continue
        ar=.5*np.sum(p[:,0]*np.roll(p[:,1],-1)-np.roll(p[:,0],-1)*p[:,1]);p=p if ar>0 else p[::-1];e=wd[i]-Y.WAKEW(wi[i]);brk=e<2.6;gap=float(np.clip(rng.lognormal(-3.15+1.25*zn[i],.55),.012,.5));sh=max(.45,1-gap/ex-(.26*rng.random()**1.3 if brk else 0));q=c+(p-c)*sh
        if brk: a_=rng.normal(0,.30);q=c+(q-c)@np.array([[np.cos(a_),-np.sin(a_)],[np.sin(a_),np.cos(a_)]])+rng.normal(0,.16,2)
        q=.80*q+.10*np.roll(q,1,0)+.10*np.roll(q,-1,0) if len(q)>4 else q   # 角を少し丸める
        nn=len(q);u=float(np.clip(.52+.46*zs[i]+rng.normal(0,.20),0,.999));mt='harbor_thin' if u<.40 else 'harbor_thin2' if u<.68 else 'harbor_floe2';th=rng.uniform(.03,.075);rw=float(np.clip(rng.lognormal(-1.95+.55*zn[i],.5),.05,.42));tl=rng.normal(0,.010 if not brk else .030,2);Z=lambda w:hc[i]+(w-c)@tl
        q1=q+(rng.normal(0,.03,q.shape));q2=c+(q-c)*max(.45,1-rw/ex)*(1+rng.normal(0,.05,(nn,1)));a0=np.arange(nn);a1=(a0+1)%nn;hr=th+rng.uniform(.02,.06)
        ring=lambda V0,V1:(np.concatenate([V0,V1]),np.concatenate([np.stack([a0,a1,a1+nn],-1),np.stack([a0,a1+nn,a0+nn],-1)]));up=lambda w,z:np.column_stack([w,Z(w)+z]);r_=rng.random()
        put('harbor_rim' if u>.4 else 'harbor_floe2',*ring(up(q,-.03),up(q1,hr*.8)),r_);put('harbor_rim',*ring(up(q1,hr*.8),up(q2,th)),r_);put(mt,up(q2,th),np.stack([np.zeros(nn-2,int),np.arange(1,nn-1),np.arange(2,nn)],-1),r_);n+=1
    for mt,(V,F,r_,_) in B.items(): V=np.concatenate(V);m.raw(V,np.concatenate(F),mt,uv=V[:,:2],r=np.concatenate(r_))
    o.mesh('thinice',m);print('薄氷',n,'三角',sum(len(f) for f in m.F))
    if g.n: o.special('thinice','ice',g)
def build(o):
    Fo,cd=field();sea(o,Fo,cd);P,r=floes(o,Fo,cd);thin(o,Fo,cd,P,r)

"""mountains 区画(M1/M2 山, M3 森, M5 山の暮らし, M6 周囲)。先に relief.py(地形) と sky.py(空) を回しておくこと。build.py [--no-forest]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))));sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,time
from core.mb import *
from core import out as O,terrain as T,scatter as SC,trees as TR,native as nt
import relief as RL
t0=time.time();log=lambda *a:print('[山]',*a,f'{time.time()-t0:.1f}s',flush=True)
o=O.Out('mountains');CAMO=np.array([.35,-5.3])
if not os.path.exists(RL.C_): RL.run()
def comp(V,N,UV,F,mats,M,R): u,inv=np.unique(F,return_inverse=True);return dict(V=V[u].astype(np.float32),N=N[u].astype(np.float32),UV=UV[u].astype(np.float32),F=inv.reshape(-1,3).astype(np.uint32),M=M.astype(np.int32),R=R.astype(np.float32),mats=mats)
def visible_blocks(X,Y,Z,k,margin=.35):
    """主カメラから見える k×k 区画(縁を1区画ふくらませる)。Z は区画の角の高さ"""
    from scipy.ndimage import binary_dilation
    d=np.hypot(X-CAMO[0],Y-CAMO[1]);e=np.degrees(np.arctan2(Z-35.95,d));m=np.maximum.accumulate(e,1);v=e>=m-margin;b=v[:-1,:-1]|v[1:,:-1]|v[:-1,1:]|v[1:,1:];return binary_dilation(b,np.ones((3,3),bool))
def coast_line(name,F,V,n,n0,Z,az,r,lod):
    """岩と雪の境: 頂点に「雪の余り」f を置き、符号の変わる辺の近い方の頂点を f=0 の位置へ滑らせて、境を面の升目でなく等値線に沿わせる(三角形は増えない)。
    f には、斜面の最大傾斜の向きに引き伸ばした雑音を足し、雪が沢へ垂れ、岩が筋に残る縁にする。岩場の頂点は少し散らして格子の縦横を崩す"""
    from scipy.ndimage import map_coordinates,minimum_filter
    na,nr=Z.shape;ok=np.isfinite(Z);k=np.flatnonzero(ok.ravel());x,y,z=V[k].T;P3=V[k];P2=P3[:,:2];nz=n0[k,2];D=RL.data();gx,gy=[RL.samp(D[q],RL.FG,x,y) for q in('gx','gy')];gl=np.hypot(gx,gy)+1e-6;ux,uy=gx/gl,gy/gl;inn=RL.inF(x,y,20)
    wx,wy=[9*nt.fbm(P3,1/40.,3,seed=q) for q in(111,112)];S=RL.aux('Sc',x+wx,y+wy);li=np.zeros(len(k))
    for q in range(-4,5): li+=nt.fbm(np.stack([x+ux*q*6.5,y+uy*q*6.5],-1),1/11.,2,seed=113)   # 斜面の向きに流れる筋
    li/=li.std()+1e-9;near=np.hypot(x,y)<2050;R_=np.hypot(x,y);f=S-(.58+.34*nt.fbm(P3,1/30.,4,seed=101))+.30*li
    f=np.where(near&(nz>.80),np.maximum(f,.5),f);f=np.minimum(f,(nz-.60+.045*li)*5.);f=np.where(inn,f,(nz-.66-.05*nt.fbm(P3,1/14.,3,seed=101))*6.)
    cz=np.degrees(np.arctan2(x-CAMO[0],y-CAMO[1]));f=np.where((cz>-23.5)&(cz<-13)&(R_<1800)&(nz>.42)&(z>8),np.maximum(f,.5),f);f=np.where(z<=.8,.5,f);f=np.where((z<2.2)&(z>-2)&(nz<.97),np.minimum(f,-.3),f);G=np.full(na*nr,np.nan);G[k]=f
    ia,ir=[q.ravel().astype(float) for q in np.meshgrid(np.arange(na),np.arange(nr),indexing='ij')];free=(minimum_filter(ok.astype(np.uint8),3,mode='constant')>0).ravel()
    if lod>1: free&=~((ia%lod==0)&(ir%lod==0))
    rng=np.random.default_rng(114);mv=np.zeros(na*nr,bool);j=free&(np.nan_to_num(G,nan=9.)<.55);q=rng.uniform(-.27,.27,(j.sum(),2));ia[j]+=q[:,0];ir[j]+=q[:,1];mv|=j;Gf=np.where(np.isfinite(G),G,.5).reshape(na,nr);at=lambda A,a,b:map_coordinates(A,[a,b],order=1,mode='nearest');G2=G.copy();G2[j]=at(Gf,ia[j],ir[j])
    E=np.unique(np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0);g0,g1=G2[E[:,0]],G2[E[:,1]];s=np.flatnonzero(g0*g1<0);E=E[s];t=g0[s]/(g0[s]-g1[s]);a=np.where(t<.5,E[:,0],E[:,1]);b=np.where(t<.5,E[:,1],E[:,0]);t=np.minimum(t,1-t);w=free[a];a,b,t=a[w],b[w],t[w];o_=np.argsort(-t,kind='stable');a,b,t=a[o_],b[o_],t[o_];a,f_=np.unique(a,return_index=True);b,t=b[f_],t[f_];na_,nr_=ia[a]+t*(ia[b]-ia[a]),ir[a]+t*(ir[b]-ir[a]);ia[a]=na_;ir[a]=nr_;mv[a]=True
    m=np.flatnonzero(mv);Zf=np.nan_to_num(Z);A=at(az[:,None]+0*Zf,ia[m],ir[m]);R=at(r[None]+0*Zf,ia[m],ir[m]);V=V.copy();n=n.copy();V[m]=np.stack([CAMO[0]+R*np.sin(A),CAMO[1]+R*np.cos(A),at(Zf,ia[m],ir[m])],-1);n[m]=np.stack([at(n[:,q].reshape(na,nr),ia[m],ir[m]) for q in range(3)],-1);n[m]/=np.linalg.norm(n[m],axis=1,keepdims=True)
    fc=at(Gf,ia[F].mean(1),ir[F].mean(1));big=(np.ptp(ir[F],axis=1)>3)|(np.ptp(ia[F],axis=1)>3);fc=np.where(big,G2[F].mean(1),fc);ar=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])[:,2];keep=ar>1e-4;log(name,'境へ寄せた頂点',len(a),'つぶれた面',int((~keep).sum()));F=F[keep];fc=fc[keep]
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    for sg_,mn in((1,44),(-1,26)):   # 数画素しかない岩の切れ端は黒い引っかき傷、雪の切れ端は白い点に見えるので、まわりに合わせて消す
        q=np.flatnonzero(fc*sg_<0);f_=F[q];g_=coo_matrix((np.ones(len(f_)*2),(np.r_[f_[:,0],f_[:,1]],np.r_[f_[:,1],f_[:,2]])),shape=(len(V),len(V)));_,lb=connected_components(g_,directed=False);l_=lb[f_[:,0]];ct=np.bincount(l_,minlength=lb.max()+1);k_=ct[l_]<mn;fc[q[k_]]=.5*sg_;log(name,'消した切れ端の面',int(k_.sum()))
    return F,V,n,fc<0,fc
def terrain_mesh(name,az,r,lod=1):
    """極座標の格子(主カメラから見て画素密度が揃う)。盆地の内側は 0.5m 下げて重ねる。lod>1: 主カメラから見えない区画は lod 倍に間引く"""
    if lod>1: az=az[:(len(az)-1)//lod*lod+1];r=r[:(len(r)-1)//lod*lod+1]
    R,A=np.meshgrid(r,az);X=CAMO[0]+R*np.sin(A);Y=CAMO[1]+R*np.cos(A);b=T.BASIN;ins=np.minimum(np.minimum(X-b[0],b[1]-X),np.minimum(Y-b[2],b[3]-Y));na,nr=X.shape;I=np.arange(na*nr).reshape(na,nr)
    if lod>1:
        c=(slice(None,None,lod),)*2;Zc=RL.height(X[c],Y[c]);vb=visible_blocks(X[c],Y[c],Zc,lod);cell=np.repeat(np.repeat(vb,lod,0),lod,1);need=np.zeros(X.shape,bool)
        from scipy.ndimage import binary_dilation
        need[:-1,:-1]|=cell;need[1:,1:]|=cell;need[1:,:-1]|=cell;need[:-1,1:]|=cell;need=binary_dilation(need,np.ones((3,3),bool));need&=ins<60;Z=np.full(X.shape,np.nan);Z[need]=RL.height(X[need],Y[need]);Z[c]=np.where(np.isnan(Z[c]),Zc,Z[c])
    else: Z=RL.height(X,Y);cell=np.ones((na-1,nr-1),bool)
    Z=Z-.5*T._sstep(0,12,ins)
    def nrmls(Z,r,az,R,A):
        dr=np.gradient(Z,axis=1)/np.gradient(r)[None];da=np.gradient(Z,axis=0)/(R*np.gradient(az)[:,None]);gx=dr*np.sin(A)+da*np.cos(A);gy=dr*np.cos(A)-da*np.sin(A);N=np.stack([-gx,-gy,np.ones_like(gx)],-1);return N/np.linalg.norm(N,axis=-1,keepdims=True)
    N=nrmls(Z,r,az,R,A)
    if lod>1: Nc=nrmls(Zc,r[::lod],az[::lod],R[c],A[c]);N[c]=np.where(np.isnan(N[c]),Nc,N[c])
    def quads(I,Z,ins,ok): 
        q=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1);mx=np.maximum.reduce([Z[:-1,:-1],Z[:-1,1:],Z[1:,1:],Z[1:,:-1]]);mi=np.minimum.reduce([ins[:-1,:-1],ins[:-1,1:],ins[1:,1:],ins[1:,:-1]]);return q[ok&(mx>-1.1)&(mi<45)]
    q=quads(I,Z,ins,cell)
    if lod>1: q=np.concatenate([q,quads(I[c],Zc,ins[c],~vb)])
    # 対角線は曲率の小さい方へ
    z=Z.ravel();alt=np.abs(z[q[:,0]]-z[q[:,2]])>np.abs(z[q[:,1]]-z[q[:,3]]);F=np.concatenate([q[~alt][:,[0,2,1]],q[~alt][:,[0,3,2]],q[alt][:,[0,3,1]],q[alt][:,[1,3,2]]])
    V=np.stack([X.ravel(),Y.ravel(),z],-1);n=np.nan_to_num(N.reshape(-1,3),nan=0.);n[(n==0).all(1)]=(0,0,1);n0=n
    if name=='front':   # 主峰の山塊だけ、陰影用の法線を西(残照)側へ最大12°傾け、東向きの面は東へ寄せる: 残照側と陰側の差を広げる手合わせ(監査 E1-13。形と材質は変えない)
        w=T._sstep(3300,3900,np.hypot(V[:,0],V[:,1]))*T._sstep(200,320,np.nan_to_num(V[:,2]));n=n+(w*.24*np.clip((.25-n[:,0])/.5,0,1))[:,None]*np.array([-1.,-.15,0])+(w*.15*np.clip((n[:,0]-.15)/.4,0,1))[:,None]*np.array([1.,0,0]);n/=np.linalg.norm(n,axis=1,keepdims=True)
    F,V,n,rock,fc=coast_line(name,F,V,n,n0,Z,az,r,lod);c=V[F].mean(1);dep=RL.aux('dep',c[:,0],c[:,1])
    deb=(dep>.9)&~rock;w=nt.fbm(c[:,:2],1/900.,3,seed=102);rnd=.5+.35*nt.fbm(c,1/60.,2,seed=103)
    uvs=V[:,:2];th=.62;uvr=np.stack([V[:,0]*np.cos(th)+V[:,1]*np.sin(th)*.6,V[:,2]+.21*V[:,0]-.09*V[:,1]],-1);Vq=np.nan_to_num(V);uvr=uvr+np.stack([11*nt.fbm(Vq,1/48.,3,seed=121),6*nt.fbm(Vq,1/36.,3,seed=122)],-1)   # 岩肌の模様の升(幅16m)が真っすぐな縦線に見えないよう、引く位置をうねらせる
    k=~rock;o.mesh(name+'_snow',comp(V,n,uvs,F[k],['mountains_snow','mountains_debris'],deb[k].astype(int),rnd[k]));vs=np.zeros(len(V),bool);vs[F[~rock]]=True;edge=(fc[rock]>-.10-.55*np.clip(nt.fbm(c[rock],1/13.,3,seed=104)+.35,0,1)).astype(int)   # 境に近い岩: 雪をかぶりやすい材質。帯の幅は雑音で揺らす
    Fr=F[rock];fn=np.cross(V[Fr[:,1]]-V[Fr[:,0]],V[Fr[:,2]]-V[Fr[:,0]]);fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-9;fn*=np.where(fn[:,2:]<0,-1,1);nn=.40*fn[:,None]+.60*n[Fr];nn/=np.linalg.norm(nn,axis=-1,keepdims=True)   # 岩は面ごとの法線で割れ口を鋭く
    o.mesh(name+'_rock',comp(V[Fr].reshape(-1,3),nn.reshape(-1,3),uvr[Fr].reshape(-1,2),np.arange(len(Fr)*3).reshape(-1,3),['mountains_rock','mountains_rock2','mountains_rock_edge','mountains_rock2_edge'],(w[rock]>.12).astype(int)+2*edge,rnd[rock]))
    log(name,f'{len(F)/1e6:.2f}M三角 岩{rock.mean()*100:.0f}% 可視区画{cell.mean()*100:.0f}%')
FAST='--fast' in sys.argv;dq=.12 if FAST else .046;rq=.0030 if FAST else .00105
az=np.radians(np.arange(-33.5,38.5,dq));r=np.geomspace(1185,8150,int(np.log(8150/1185)/rq));terrain_mesh('front',az,r,8)
az=np.radians(np.arange(38,327.1,1.0));r=np.geomspace(560,6300,240);terrain_mesh('around',az,r)
# ---- 沖の島(方位-33°, 8.2km)
def island(cx,cy,rad,h,seed,res):
    m=int(rad*2.6/res);x=cx+(np.arange(m)-m/2)*res;y=cy+(np.arange(m)-m/2)*res;X,Y=np.meshgrid(x,y);P=np.stack([X,Y],-1);d=np.hypot((X-cx)/1.45,(Y-cy))/rad+.42*nt.fbm(P,1/(rad*.9),5,seed=seed);Z=h*np.clip(1-d*1.35,-.3,1)**1*(.75+.7*nt.fbm(P,1/(rad*.35),5,seed=seed+1,kind='ridged'))+np.minimum(0,(0.74-d)*30);gy,gx=np.gradient(Z,res);N=np.stack([-gx,-gy,np.ones_like(gx)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True);I=np.arange(m*m).reshape(m,m);q=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1);q=q[np.maximum.reduce([Z[:-1,:-1],Z[1:,1:]])>-1];F=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);V=np.stack([X.ravel(),Y.ravel(),Z.ravel()],-1);n=N.reshape(-1,3);nz=n[F][:,:,2].mean(1);c=V[F].mean(1);rk=(nz<.86)|(c[:,2]<2.5);return comp(V,n,np.stack([V[:,0],V[:,2]+.3*V[:,1]],-1),F,['mountains_snow','mountains_rock'],rk.astype(int),np.full(len(F),.5)),(X,Y,Z)
for i,(cx,cy,rad,h,res) in enumerate(((-4480,6900,270,125,8.),(-3950,7350,120,52,6.),(-2330,3720,52,44,3.),(-2160,3560,30,27,2.5),(-2240,3480,17,15,2.),(-1560,2700,22,19,2.))): m,_=island(cx,cy,rad,h,300+i*7,res);o.mesh(f'isle{i}',m)
# ---- 森
def fir(rng,m,p,h,mat,seg=7,tiers=9,snow=.45):   # mat=(幹寄りの暗い葉, 枝先の雪まじり), snow=上面に雪を載せる枝の割合
    """遠景用の針葉樹: 垂れ枝の星形の傘を重ねる"""
    r0=h*rng.uniform(.15,.21);ph=rng.uniform(0,6.28);lx,ly=rng.normal(0,.012,2)*h;V=[];F=[];Sn=[];b=0;tt=tiers+int(h/6)
    for i in range(tt):
        t=(i+.5+rng.uniform(-.18,.18))/tt;z=h*(.07+.90*t);r=r0*(1-t)**.86*rng.uniform(.86,1.16)+.10;dz=h/tt*1.55;s=seg if t<.75 else 5;a=ph+i*2.4+np.arange(2*s)*np.pi/s+rng.normal(0,.10,2*s);k=np.arange(2*s)%2;q=np.where(k==0,rng.uniform(.88,1.15,2*s),rng.uniform(.42,.62,2*s))*r
        c=np.array([lx*t*t,ly*t*t]);mid=np.stack([np.cos(a)*q*.55+c[0],np.sin(a)*q*.55+c[1],np.full(2*s,z)+dz*.02],-1);out=np.stack([np.cos(a)*q+c[0],np.sin(a)*q+c[1],z-dz*np.where(k==0,.52,.30)-r*.10],-1);V+= [np.array([[c[0],c[1],z+dz*.62]]),mid,out];n=2*s;j=np.arange(n);j2=(j+1)%n;A=b+1;B=b+1+n
        F+=[np.stack([np.full(n,b),A+j,A+j2],-1),np.stack([A+j,B+j,B+j2],-1),np.stack([A+j,B+j2,A+j2],-1)];lob=rng.random(s)<snow*(.75+.6*t);Sn.append(np.concatenate([np.zeros(n,bool),np.tile(lob[((j+1)//2)%s],2)]));b+=1+2*n
    V=np.concatenate(V)+p;Fa=np.concatenate(F);N=smooth_normals(V,Fa);inner=np.concatenate([np.repeat([True,False,False],len(q)) for q in F[::3]])   # 各段: 傘の内側は暗い葉、外周は雪の載る枝先
    sn=np.concatenate(Sn)
    for k,mt in((inner,mat[0]),(~inner&~sn,mat[1]),(sn,'snow_far')):
        if not k.any(): continue
        u,iv=np.unique(Fa[k],return_inverse=True);m.raw(V[u],iv.reshape(-1,3),mt,N=N[u])
    m.cyl(p-[0,0,1.2],p+[lx*.2,ly*.2,h*.3],h*.014+.04,'bark',r1=h*.010,n=5,caps=False)
def disc_pts(rng,R,d,jit=.42):
    q=[];n=int(R/d)+1
    for i in range(-n,n+1):
        for j in range(-n,n+1):
            p=np.array([(i+.5*(j%2))*d,j*d*.87])+rng.uniform(-jit,jit,2)*d
            if np.hypot(*p)*(1+.12*np.sin(3*np.arctan2(p[1],p[0])))<R: q.append(p)
    return np.array(q)
def groves():
    rng=np.random.default_rng(77);K={}
    tip=lambda:('mountains_fir',('mountains_fir_t1','mountains_fir_t2','mountains_fir_t3')[int(rng.choice(3,p=(.42,.38,.20)))])
    for g in range(10):   # 遠い森: 半径34m。高さの差を広げ、群れの中に空きを作る
        m=MB(g);dens=(6.2,7.0,8.4)[g%3];big=g%2;c0=rng.uniform(-26,26,(2,2));hp=[]
        for p in disc_pts(rng,38,dens):
            if np.hypot(*(p-c0[0]))<9 or np.hypot(*(p-c0[1]))<6.5: continue
            e=1-(np.hypot(*p)/38)**3*.45;h=rng.lognormal(np.log(14.5 if big else 11.5),.36)*e;hp.append(p);fir(rng,m,np.array([p[0],p[1],-.5]),float(np.clip(h,3,26)),tip(),tiers=8 if h<13 else 9)
        K[f'far{g}']=m.build()
    T_=[TR.conifer(np.random.default_rng(500+i),h,2,snow=(.10,.13,.11,.15,.12,.13)[i],slim=s) for i,(h,s) in enumerate(((10,.24),(14,.21),(17,.19),(12.5,.23),(7,.27),(19,.18)))];log('近い木',[len(t['F']) for t in T_])
    TN=[[dict(t,mats=[mt if q=='fir' else q for q in t['mats']]) for t in T_] for mt in('mountains_fir_near','fir')]   # 山側の葉 / 町側と同じ葉
    for g in range(4):   # 町の背後: 半径17m、枝のある木
        m=MB(g+50)
        for p in disc_pts(rng,20,7.2): i=int(rng.integers(6));sc=rng.uniform(.62,1.16);m.add(TN[int(rng.random()<.45)][i],trans(p[0],p[1],-.45)@rotz(rng.uniform(0,360))@scale(sc,sc,sc*rng.uniform(.9,1.12)))
        K[f'near{g}']=m.build()
    for g in range(4):   # 境目: 町側の雪の樅と山の樅・若木・単木をまばらに混ぜる(半径30m)
        m=MB(g+80);c1=rng.uniform(-14,14,2)
        for p in disc_pts(rng,32,9.4,.48):
            u=np.hypot(*(p-c1))/30
            if rng.random()<.20+.42*u: continue
            q=rng.random()
            if q<.30: i=int(rng.integers(6));sc=rng.uniform(.55,1.05);m.add(TN[int(rng.random()<.6)][i],trans(p[0],p[1],-.45)@rotz(rng.uniform(0,360))@scale(sc))
            elif q<.72: m.add(TN[int(rng.random()<.35)][(0,3,4)[int(rng.integers(3))]],trans(p[0],p[1],-.45)@rotz(rng.uniform(0,360))@scale(*(np.array([1,1,rng.uniform(.9,1.2)])*np.clip(rng.lognormal(np.log(.8),.3),.4,1.35))))   # 近い境目には円錐形の簡易な木を使わない
            else:
                for _ in range(int(rng.integers(1,4))): m.add(TN[1][4],trans(p[0]+rng.normal(0,2),p[1]+rng.normal(0,2),-.3)@rotz(rng.uniform(0,360))@scale(rng.uniform(.30,.55)))
        K[f'mix{g}']=m.build()
    return K
def excl_from_others():
    """他区画の家・設備の位置(あれば)を避ける"""
    P=[]
    for n in('farshore','town','harbor','street'):
        f=f'{O.BUILD}/{n}.pkl'
        if not os.path.exists(f): continue
        c=f'{O.BUILD}/mountains_ex_{n}_{int(os.path.getmtime(f))}.npy'
        if os.path.exists(c): P+=list(np.load(c));continue
        P0=P;P=[];d=O.load(n)
        for pn,I in d['inst'].items():
            for M,_,_ in I: P.append(M[:2,3])
        for m in d['meshes'].values(): P+=list(np.unique(np.round(np.asarray(m['V'])[:,:2]/9.),axis=0)*9.)
        np.save(c,np.array(P,float).reshape(-1,2));P=P0+P
    return np.array(P,float).reshape(-1,2)
def shear(x,y,z,gx,gy,yaw,s,sz):
    M=np.eye(4);M[2,0]=gx;M[2,1]=gy;return trans(x,y,z)@M@rotz(yaw)@scale(s,s,sz)
def forest(keepout):
    K=groves();log('木立の複製元',len(K),f'{sum(len(k["F"]) for k in K.values())/1e6:.2f}M三角');[o.proto('grove_'+k,v) for k,v in K.items()]
    rng=np.random.default_rng(9);ex=excl_from_others();from scipy.spatial import cKDTree;ko=cKDTree(np.concatenate([ex,np.asarray(keepout,float).reshape(-1,2),[[1e6,1e6]]]));n={'far':0,'near':0,'mix':0};trees=0
    import overlap as OV;B=OV.blocked_cached(o.d);GC={k:np.unique(np.round(np.asarray(v['V'],float)/.8),axis=0)*.8 for k,v in K.items()};drop=[0];log('重なり判定の升',len(B))
    az=lambda x,y:np.degrees(np.arctan2(x,y))
    def spire(x,y,u):
        """町の教会の尖塔(方位-10°)の背に雪の斜面を残す: 方位-12.6〜-7.6°・手前側を間引く"""
        a=az(x,y)+.5*nt.fbm(np.stack([x,y],-1),1/90.,3,seed=205);return (a>-12.6)&(a<-7.6)&(y>1000)&(np.hypot(x,y)<1900)&(u>.05)
    def go(x0,x1,y0,y1,cell,kind,cond,md,smooth):
        nonlocal trees
        gx,gy=np.meshgrid(np.arange(x0,x1,cell),np.arange(y0,y1,cell*.87));gx=gx+(np.arange(gx.shape[0])%2)[:,None]*cell*.5;x=(gx+rng.uniform(-.28,.28,gx.shape)*cell).ravel();y=(gy+rng.uniform(-.28,.28,gx.shape)*cell).ravel();P=np.stack([x,y],-1);h=RL.height(x,y,False);sx,sy=RL.grad(x,y,smooth);sl=np.hypot(sx,sy)
        f=nt.fbm(P,1/420.,4,seed=201)+.45*nt.fbm(P,1/120.,3,seed=202);cd=cond(x,y,h,sl,f)*(ko.query(P)[0]>md);cd=np.where(spire(x,y,rng.random(len(x))),0,cd);k=cd>0;x,y,h,sx,sy,cd=[v[k] for v in(x,y,h,sx,sy,cd)];hm=np.mean([RL.height(x+a*smooth,y+b*smooth,False) for a,b in((1,0),(-1,0),(0,1),(0,-1))],0)
        R_=34. if kind=='far' else 17.;res=np.max([np.abs(RL.height(x+a*R_,y+b*R_,False)-h-R_*(a*sx+b*sy)) for a,b in((1,0),(-1,0),(0,1),(0,-1))],0) if len(x) else np.zeros(0);q_=res<(9. if kind=='far' else 5.5);x,y,h,sx,sy,hm,cd=[v[q_] for v in(x,y,h,sx,sy,hm,cd)]   # 尖った頂や縁では木立が宙に張り出すので置かない
        k0=kind
        for i in range(len(x)):
            kind=k0 if cd[i]<1.5 else 'mix';s=rng.uniform(.82,1.14)*(1-.38*T._sstep(230,400,h[i]));g=int(rng.integers(10 if kind=='far' else 4));z=min(h[i],hm[i]+.3);M=shear(x[i],y[i],z-.25,sx[i],sy[i],rng.uniform(0,360),s*(1.08 if kind=='far' else 1),s)
            if OV.hits(B,OV.key(OV.cells(GC[f'{kind}{g}']@M[:3,:3].T+M[:3,3]))): drop[0]+=1;continue   # 枝先まで含めて建物・島・造作に触れる木立は置かない
            o.place(f'grove_{kind}{g}',M,seed=int(i));n[kind]+=1
    line=lambda x,y:330+90*nt.fbm(np.stack([x,y],-1),1/500.,3,seed=203)
    code=lambda ok,mg,mix:np.where(ok&(mg>0),np.where(mix,2,1),np.where(ok&(mg>-.07),2,0))   # 1=森の本体, 2=まばらな縁・町側と混ぜる帯
    def c1(x,y,h,sl,f): fl=np.where(RL.inF(x,y),RL.aux('flow',x,y),0);R=np.hypot(x,y);mg=f+.30*(1-h/330)-.25*np.clip(sl-.6,0,1)-(.02+.16*T._sstep(2200,3600,R));u=np.random.default_rng(12).random(len(x));return code((y>1262)&(h>9)&(h<line(x,y))&(sl<.95)&(fl<.10)&(az(x,y)>-34)&(az(x,y)<40)&(R<4700),mg-.10*(R>2300),(u<1-T._sstep(1330,1700,R)))
    go(-2200,2700,1262,4700,72,'far',c1,30,20.)
    def c2(x,y,h,sl,f): d=T.coast_dist(x,y);u=np.random.default_rng(13).random(len(x));return code((d>205)&(h<330)&(sl<.95),f+.25*T._sstep(215,420,d)+.02,u<.35)
    go(-420,1290,850,1250,39,'near',c2,20,8.);ce=lambda x,y,h,sl,f:code((T.coast_dist(x,y)>62)&(h<330)&(sl<.95),f+.13,np.random.default_rng(14).random(len(x))<.22);go(300,1290,-420,850,46,'near',ce,24,8.);go(-900,700,-560,-70,80,'near',lambda *a:c2(*a)*(a[4]>.02),24,8.)
    def c3(x,y,h,sl,f): return (h>12)&(h<line(x,y)+60)&(sl<.9)&(f>.10)&(RL.basin_w(x,y)>0)
    go(1300,3300,-1900,1262,150,'far',c3,30,20.);go(-2600,1300,-2300,-610,180,'far',c3,30,20.)
    log('重なりで外した木立',drop[0]);log('森',n,sum(len(v) for k,v in o.d['inst'].items() if k.startswith('grove')))
keep=[]
if '--no-works' not in sys.argv:
    import works;keep=works.build(o,log)
if '--no-forest' not in sys.argv: forest(keep)
# ---- 月(画面外の高い右前方)。雪山へ冷たい縁光
az_,el_,D=np.radians(60.),np.radians(35.),20000.;mr=D*np.tan(np.radians(.6));o.light(O.Out.light_sphere((D*np.cos(el_)*np.sin(az_),D*np.cos(el_)*np.cos(az_),D*np.sin(el_)),mr,spd='mountains_moon',L=950.))
o.save();log('完了')

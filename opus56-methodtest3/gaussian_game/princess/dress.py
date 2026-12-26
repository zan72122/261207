# ドレス：胴着・腰帯・袖・スカート・小花・真珠・靴。make.py の中で読み込まれる
from trimesh.proximity import closest_point as _cp
arm=[i for i,x in enumerate(names[:nB]) if any(k in x for k in('arm','hand','index','middle','ring','pinky','thumb'))]
tf=tri(Fb);am=W0[:,arm].sum(1);sel=(am[tf].max(1)<.55)&(V[tf][:,:,1].min(1)>.70)&(V[tf][:,:,1].max(1)<1.36);torso=trimesh.Trimesh(V[:nb],tf[sel],process=False)
def cyl(th,y,zc=.045):# 胴の軸から外へ光線を出し、いちばん外の面までの距離
    o=np.stack([np.zeros_like(y),y,np.full_like(y,zc)],-1).reshape(-1,3);d=np.stack([np.sin(th),np.zeros_like(th),np.cos(th)],-1).reshape(-1,3);loc,ir,_=torso.ray.intersects_location(o,d);r=np.zeros(len(o));np.maximum.at(r,ir,np.linalg.norm(loc-o[ir],axis=1));return r.reshape(th.shape)
def wbind(P,part=None):# 体の重みを写す（腕は除く）
    from scipy.spatial import cKDTree
    I=np.where((am<.02)&(V[:nb,1]>.5)&(V[:nb,1]<1.45))[0];t=cKDTree(V[I]);d,k=t.query(P,k=8);w=1/(d+.004);w/=w.sum(1,keepdims=True);W=(W0[I][k]*w[:,:,None]).sum(1);return np.pad(W,((0,0),(0,len(names)-W.shape[1])))
def sq(c):return np.sqrt(np.clip(c,0,1))
YW=1.012 # 腰の高さ
# ---- 胴着 ----
nu,nv=128,30;th=np.linspace(0,2*np.pi,nu,endpoint=False);a=np.abs((th+np.pi)%(2*np.pi)-np.pi)
top=1.232+.012*np.exp(-((a-.42)/.22)**2)-.046*np.exp(-(np.abs(a)/.25)**1.6)-.030*ss(1.25,1.75,a)-.032*ss(1.9,2.9,a)
tv=np.linspace(0,1,nv)[:,None];Y=YW-.004+(top[None]-(YW-.004))*tv;TH=np.tile(th,(nv,1));R=cyl(TH,Y)
from scipy.ndimage import gaussian_filter
R=gaussian_filter(R,[1.6,2.2],mode=['nearest','wrap'])
# 胸のふくらみの谷をやわらかく渡す（布は張る）
for j in range(nv):
    f=R[j];m=np.maximum(np.roll(gaussian_filter(f,6,mode='wrap'),0),f);R[j]=f*.45+m*.55
R+=.0065*(1-.55*ss(.93,1.,tv))
BP=np.stack([np.sin(TH)*R,Y,np.cos(TH)*R+.045],-1).reshape(-1,3);bod_c=np.zeros((nv,nu,4))
for j in range(nv):
    t=tv[j,0];bod_c[j,:,:3]=sq(lch(np.full(nu,.755+.045*t),np.full(nu,.092),np.full(nu,358.-16*(1-t))));bod_c[j,:,3]=1
# 刺繍の蔓（藤色）と、縁の明るい帯
UVb=np.stack([TH*.16,Y],-1).reshape(-1,2)
for j in range(nv):
    for i in range(nu):
        x=((th[i]+np.pi)%(2*np.pi)-np.pi)*.15;y=Y[j,i]-1.09
        k=np.exp(-((y-.035*np.sin(abs(x)*46)-.02)/.0065)**2)*.75+np.exp(-((y+.038-.022*np.sin(abs(x)*58+1))/.005)**2)*.6
        bod_c[j,i,:3]=bod_c[j,i,:3]*(1-.32*k)+sq(lch(.63,.10,312))*.32*k
wb=wbind(BP);bod=O.add('bodice',BP,grid(nu,nv,True),CLOTH,UV=UVb,C=bod_c.reshape(-1,4),W=wb);BN=O.N[-1]
# 縁の折り返し（厚みを見せる）
lip_=[];N2=BN.reshape(nv,nu,3)[-1];Pt=BP.reshape(nv,nu,3)[-1];ring=np.concatenate([Pt,Pt+N2*.0026+[0,.0022,0],Pt-N2*.0045+[0,.0008,0],Pt-N2*.0055-[0,.014,0]]);O.add('bodice_edge',ring,grid(nu,4,True),CLOTH,C=np.r_[sq(lch(.84,.07,345)),1],W=np.tile(wb.reshape(nv,nu,-1)[-1],(4,1)))
# ---- 小さな部品 ----
def ball(r,sub=1):m=trimesh.creation.icosphere(subdivisions=sub,radius=r);return np.array(m.vertices),np.array(m.faces)
def balls(name,C_,r,mat,col,W,sub=1):
    v,f=ball(1.,sub);P=[];F_=[];N=[];CC=[];WW=[];r=np.broadcast_to(r,(len(C_),));col=np.broadcast_to(col,(len(C_),3))
    for i,c in enumerate(C_):F_.append(f+len(v)*i);P.append(v*r[i]+c);N.append(v);CC.append(np.tile(np.r_[col[i],1],(len(v),1)));WW.append(np.tile(W[i],(len(v),1)))
    O.add(name,np.concatenate(P),np.concatenate(F_),mat,N=np.concatenate(N),C=np.concatenate(CC),W=np.concatenate(WW))
def tube(name,L,r,mat,col,W,k=5):
    L=np.asarray(L);n=len(L);T=nrm(np.gradient(L,axis=0));up=np.array([0,0,1.]);X=nrm(np.cross(T,up+1e-3));Yv=np.cross(T,X);P=[];N=[];r=np.broadcast_to(r,(n,))
    for i in range(n):
        for q in range(k):a=2*np.pi*q/k;d=X[i]*np.cos(a)+Yv[i]*np.sin(a);P.append(L[i]+d*r[i]);N.append(d)
    O.add(name,P,grid(k,n,True),mat,N=N,C=np.r_[col,1],W=np.repeat(W,k,0),T=np.repeat(T,k,0))
GC=sq(lch(.80,.115,82));PC=sq(lch(.94,.022,60))
# 縁の真珠、金の縫い目
Lp=Pt+N2*.0042+[0,.0030,0];d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[Lp,Lp[:1]],axis=0),axis=1))];m=int(d[-1]/.0092);q=np.arange(m)/m*d[-1];Lq=np.stack([np.interp(q,d,np.r_[Lp[:,k],Lp[0,k]]) for k in range(3)],1);wq=wbind(Lq);balls('neck_pearls',Lq,.0040,GEM,PC,wq)
for s,x0 in enumerate([-.62,-.30,0,.30,.62]):
    i=int(round((x0%(2*np.pi))/(2*np.pi)*nu))%nu;cu=(np.sign(x0)*np.round(np.linspace(0,1,nv)**1.5*3)).astype(int);ii=(i+cu)%nu;L=BP.reshape(nv,nu,3)[np.arange(nv),ii]+BN.reshape(nv,nu,3)[np.arange(nv),ii]*.0010;L=L[1:-1];tube(f'seam{s}',L,.0010,GOLD,GC,wbind(L),4)
# 小花：五枚の花びらと芯
def flower(P0,n0,r,col,rot=0.):
    X=nrm(np.cross(n0,[.31,.9,.2]));Y_=np.cross(n0,X);P=[];F_=[];N=[];C_=[]
    for k in range(5):
        a=rot+2*np.pi*k/5;d=X*np.cos(a)+Y_*np.sin(a);s=-X*np.sin(a)+Y_*np.cos(a);b=len(P)
        for u,w,h,q in((.10,0,.06,.72),(.50,.40,.22,.95),(.86,.42,.34,1.03),(1.06,0,.36,1.08),(.86,-.42,.34,1.03),(.50,-.40,.22,.95)):P.append(P0+d*r*u+s*r*w+n0*r*h);N.append(nrm(n0-d*.40*u+s*w*.55));C_.append(np.r_[np.minimum(col*q,1),1])
        F_+=[[b,b+5,b+1],[b+1,b+5,b+4],[b+1,b+4,b+2],[b+2,b+4,b+3]]
    b=len(P)
    for k in range(5):a=2*np.pi*k/5;P.append(P0+n0*r*.24+(X*np.cos(a)+Y_*np.sin(a))*r*.19);N.append(n0);C_.append(np.r_[sq(lch(.90,.10,92)),1])
    F_+=[[b,b+1,b+2],[b,b+2,b+3],[b,b+3,b+4]];return P,F_,N,C_
def flowers(name,Ps,Ns,Rs,cols,Ws):
    P=[];F_=[];N=[];C_=[];W=[]
    for i in range(len(Ps)):
        p,f,n,c=flower(Ps[i],Ns[i],Rs[i],cols[i],rng.uniform(0,6));F_+=[[x+len(P) for x in t] for t in f];P+=p;N+=n;C_+=c;W+=[Ws[i]]*len(p)
    O.add(name,P,F_,PETAL,N=N,C=C_,W=np.array(W))
FC=[sq(lch(.85,.095,8)),sq(lch(.79,.095,285)),sq(lch(.93,.045,75)),sq(lch(.86,.075,320)),sq(lch(.76,.105,268))]
ii=[int(round(x/(2*np.pi)*nu))%nu for x in(.05,.20,.33,.47,.60,-.12,-.26,-.40,-.53,-.66)];jj=[nv-4,nv-4,nv-3,nv-3,nv-4,nv-4,nv-4,nv-3,nv-3,nv-4];Ps=np.array([BP.reshape(nv,nu,3)[j,i]+BN.reshape(nv,nu,3)[j,i]*.002 for i,j in zip(ii,jj)]);flowers('bodice_flowers',Ps,[BN.reshape(nv,nu,3)[j,i] for i,j in zip(ii,jj)],[.0105,.0095,.012,.0105,.009,.0095,.011,.012,.010,.009],[FC[k] for k in(3,1,0,4,1,4,1,0,1,3)],wbind(Ps))
# ---- スカート：骨の輪（16 列 × 3 節）と、ひだ ----
NC,NS=16,3;HR=(.565,.55);YH=.024
def prof(t):return np.clip(t,0,1)**.56*.93+.07*t
rw=cyl(th,np.full(nu,YW),.045)+.006;rwi=lambda a:np.interp(a%(2*np.pi),np.r_[th,2*np.pi],np.r_[rw,rw[0]])
def skp(a,t,fold=True,off=0.):
    base=rwi(a);Rt=1/np.sqrt((np.sin(a)/HR[0])**2+(np.cos(a)/HR[1])**2);r=base+(Rt-base)*prof(t)+off
    if fold:
        w=a+.10*np.sin(a*3+1.)+.05*np.sin(a*7+t*1.2);f1=np.abs(np.sin(w*11.+.35*np.sin(t*2.+a*2)))**.8;f2=np.abs(np.sin(w*19.+1.3+.5*t))**.9;am_=(.004+.050*np.clip(t,0,1)**1.1)*(.78+.30*np.sin(a*3+.8)*np.sin(a*4.));f3=np.sin(a*5.+1.2+.6*t);r=r+am_*((f1-.6)*.95+(f2-.6)*.34*(1-.4*t)+.30*f3*t)
    zc=.045*(1-t)+.030*t;y=YW-(YW-YH)*t+(.004*np.sin(a*9+1)*t**3 if fold else 0);return np.stack([np.sin(a)*r,y,np.cos(a)*r+zc],-1)
node=lambda k:.10+.90*k/NS
sk=[]
for c in range(NC):
    a=2*np.pi*c/NC;pv='pelvis'
    for k in range(NS):h_=skp(np.array(a),np.array(node(k)),False);t_=skp(np.array(a),np.array(node(k+1)),False);pv=bone(f'skirt_{c:02d}_{k}',pv,h_,t_)
    sk.append(pv-NS+1)
def skw(a,t):
    W=np.zeros((len(a),len(names)));u=(a%(2*np.pi))/(2*np.pi)*NC;c0=np.floor(u).astype(int)%NC;f=u-np.floor(u);f=f*f*(3-2*f);top_=1-ss(.03,.20,t);s=(t-.10)/.90*NS
    for c,wc in((c0,1-f),((c0+1)%NC,f)):
        for k in range(NS):
            w=np.clip(1-np.abs(s-(k+.5)),0,1)
            if k==0:w=np.where(s<.5,1,w)
            if k==NS-1:w=np.where(s>NS-.5,1,w)
            W[np.arange(len(a)),np.array(sk)[c]+k]+=wc*w*(1-top_)
    W[:,bi('pelvis')]+=top_;return W
nu2,nv2=264,32;a2=np.linspace(0,2*np.pi,nu2,endpoint=False);t2=np.linspace(0,1,nv2)**.92;A2,T2=np.meshgrid(a2,t2);SP=skp(A2,T2);d=.0008
Na=skp(A2+1e-3,T2)-skp(A2-1e-3,T2);Nt=skp(A2,T2+2e-3)-skp(A2,T2-2e-3);SN=nrm(np.cross(Nt,Na));SN=np.where((SN*np.stack([np.sin(A2),0*A2,np.cos(A2)],-1)).sum(-1,keepdims=True)<0,-SN,SN)
def scol(t,a):
    s=np.clip(t+.05*np.sin(a*3+.6),0,1);L=np.interp(s,[0,.22,.45,.70,1],[.835,.865,.845,.79,.765]);Cc=np.interp(s,[0,.22,.45,.70,1],[.135,.120,.115,.130,.128]);h=np.interp(s,[0,.22,.45,.70,1],[366,364,342,302,276]);L=L+.09*ss(.975,.985,t)
    return sq(lch(L,Cc,h))
SC=np.concatenate([scol(T2,A2),np.ones((nv2,nu2,1))],-1);O.add('skirt',SP.reshape(-1,3),grid(nu2,nv2,True),CLOTH,N=SN.reshape(-1,3),UV=np.stack([A2*.4,T2],-1).reshape(-1,2),C=SC.reshape(-1,4),W=skw(A2.ravel(),T2.ravel()))
n=170;fa=(np.arange(n)*2.399963)%(2*np.pi);ft=np.clip(.30+.67*np.sqrt((np.arange(n)+.5)/n)+rng.uniform(-.04,.04,n),.2,.975);Pf=skp(fa,ft);e=1e-3;Nf=nrm(np.cross(skp(fa,ft+e)-skp(fa,ft-e),skp(fa+e,ft)-skp(fa-e,ft)));Nf=np.where((Nf*np.stack([np.sin(fa),0*fa,np.cos(fa)],-1)).sum(-1,keepdims=True)<0,-Nf,Nf);flowers('skirt_flowers',Pf+Nf*.003,Nf,rng.uniform(.013,.021,n),[FC[k] for k in rng.integers(0,5,n)],skw(fa,ft))
# 腰帯と、左前の花束
bt=np.linspace(0,1,5);BA,BT=np.meshgrid(th,bt);rb=cyl(BA,np.full_like(BA,YW)+.0)+.0085+.004*np.sin(BT*np.pi);RP=np.stack([np.sin(BA)*rb,YW-.012+.026*BT,np.cos(BA)*rb+.045],-1).reshape(-1,3);O.add('sash',RP,grid(nu,5,True),CLOTH,C=np.r_[sq(lch(.72,.115,305)),1],W=wbind(RP)*.0+one('spine_01')*.5+one('pelvis')*.5)
sa=np.array([-.42,-.60,-.50,-.74,-.36,-.62]);sy=np.array([.004,.010,-.014,-.006,.016,-.026]);Ps=np.stack([np.sin(sa)*(np.interp(sa%(2*np.pi),th,rw)+.012),YW+sy,np.cos(sa)*(np.interp(sa%(2*np.pi),th,rw)+.012)+.045],-1);flowers('sash_flowers',Ps,nrm(np.stack([np.sin(sa),0*sa+.1,np.cos(sa)],-1)),[.020,.018,.016,.015,.014,.013],[FC[k] for k in(3,1,0,4,2,0)],np.tile(one('spine_01')*.5+one('pelvis')*.5,(6,1)))
# ---- 袖：肩を出したふくらみ袖 ----
for s,sg in(('l',1),('r',-1)):
    ha=bones[bi('upperarm_'+s)]['head'];el=bones[bi('lowerarm_'+s)]['head'];ax=nrm(el-ha);Lu=np.linalg.norm(el-ha);out_=nrm(np.array([sg,0,0])-ax*ax[0]*sg);fw=np.cross(ax,out_)*sg;nu3,nv3=72,20;a3=np.linspace(0,2*np.pi,nu3,endpoint=False);t3=np.linspace(0,1,nv3);A3,T3=np.meshgrid(a3,t3)
    bulge=np.sin(np.pi*np.clip(T3,0,1)**.86)**.62;r=.0465+.047*bulge;k=np.abs(np.sin(A3*8+.4*np.sin(A3*3)))**.8;r=r+(.0085*bulge+.002)*(k-.55);r=np.where(T3>.955,.0475+.004*np.sin(A3*17),r)
    tt=(.10+.47*T3)+.075*np.cos(A3)*(1-T3)-.05*(1-T3)*np.abs(np.sin(A3))*0;cen=ha+ax*(tt*Lu)[...,None];PP=cen+(np.cos(A3)[...,None]*out_+np.sin(A3)[...,None]*fw)*r[...,None]
    c0=sq(lch(np.full_like(k,.865),np.full_like(k,.110),np.full_like(k,6.)));c1=sq(lch(np.full_like(k,.70),np.full_like(k,.120),np.full_like(k,308.)));v=np.clip(1-k*1.7,0,1)[...,None]*.85;v=np.where(T3[...,None]>.95,1,v);cc=c0*(1-v)+c1*v
    ws=one('upperarm_'+s)[None]*(1-.30*(1-ss(0,.35,T3.ravel()))[:,None])+one('clavicle_'+s)[None]*(.30*(1-ss(0,.35,T3.ravel()))[:,None]);O.add('sleeve_'+s,PP.reshape(-1,3),grid(nu3,nv3,True),CLOTH,UV=np.stack([A3*.08,T3*.2],-1).reshape(-1,2),C=np.concatenate([cc,np.ones(cc.shape[:2]+(1,))],-1).reshape(-1,4),W=ws)
    g=O.N[-1];cn=cen.reshape(-1,3);O.N[-1]=np.where(((PP.reshape(-1,3)-cn)*g).sum(1,keepdims=True)<0,-g,g)
# ---- 靴 ----
from scipy.spatial import ConvexHull
for s in 'lr':
    I=np.where((W0[:,bi('foot_'+s)]+W0[:,bi('ball_'+s)]>.6)&(V[:nb,1]<.085))[0];P=V[I];h=ConvexHull(P);m=trimesh.Trimesh(P,h.simplices).subdivide().subdivide();v=np.array(m.vertices);c=v.mean(0);
    e_=m.edges_unique;dg=np.bincount(e_.ravel(),minlength=len(v))[:,None]
    for _ in range(4):
        q=np.zeros_like(v);np.add.at(q,e_[:,0],v[e_[:,1]]);np.add.at(q,e_[:,1],v[e_[:,0]]);v=v*.4+q/dg*.6
    v=c+(v-c)*[1.02,1.04,1.02];v[:,1]=np.maximum(v[:,1],.002)
    f=np.array(m.faces);nn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);fl=((v[f].mean(1)-c)*nn).sum(1)<0;f[fl]=f[fl][:,::-1];wz=ss(.075,.10,v[:,2])[:,None];O.add('shoe_'+s,v,f,CLOTH,C=np.r_[sq(lch(.80,.09,350)),1],W=one('ball_'+s)[None]*wz+one('foot_'+s)[None]*(1-wz))

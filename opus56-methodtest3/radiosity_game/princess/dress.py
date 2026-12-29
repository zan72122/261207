# ドレス：白い絹の胴着・スカート・ふくらみ袖、金の刺繍、赤い帯と結び、真珠、靴。make.py の中で読み込まれる
IV=lambda L=.945,C=.016,h=82.:sq(lch(L,C,h));GD=lambda:sq(lch(.76,.115,84.));RED=lambda L=.50,C=.165,h=24.:sq(lch(L,C,h))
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
UPv=np.array([0,1.,0])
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
    t=tv[j,0];bod_c[j,:,:3]=sq(lch(np.full(nu,.900+.02*t),np.full(nu,.017),np.full(nu,82.)));bod_c[j,:,3]=1
# 刺繍の蔓（藤色）と、縁の明るい帯
UVb=np.stack([((TH+np.pi)%(2*np.pi)-np.pi)*.15,2.+(Y-YW)],-1).reshape(-1,2)
for j in range(nv):
    for i in range(nu):
        x=((th[i]+np.pi)%(2*np.pi)-np.pi)*.15;y=Y[j,i]-1.09
        k=np.exp(-((y-.035*np.sin(abs(x)*46)-.02)/.0065)**2)*.75+np.exp(-((y+.038-.022*np.sin(abs(x)*58+1))/.005)**2)*.6
        pass
wb=wbind(BP);bod=O.add('bodice',BP,grid(nu,nv,True),SILKW,UV=UVb,C=bod_c.reshape(-1,4),W=wb);BN=O.N[-1]
# 縁の折り返し（厚みを見せる）
lip_=[];N2=BN.reshape(nv,nu,3)[-1];Pt=BP.reshape(nv,nu,3)[-1];ring=np.concatenate([Pt,Pt+N2*.0026+[0,.0022,0],Pt-N2*.0045+[0,.0008,0],Pt-N2*.0055-[0,.014,0]]);O.add('bodice_edge',ring,grid(nu,4,True),CLOTH,C=np.r_[IV(.93),1],W=np.tile(wb.reshape(nv,nu,-1)[-1],(4,1)))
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
ii=[int(round(x/(2*np.pi)*nu))%nu for x in(.05,.20,.33,.47,.60,-.12,-.26,-.40,-.53,-.66)];jj=[nv-4,nv-4,nv-3,nv-3,nv-4,nv-4,nv-4,nv-3,nv-3,nv-4];Ps=np.array([BP.reshape(nv,nu,3)[j,i]+BN.reshape(nv,nu,3)[j,i]*.002 for i,j in zip(ii,jj)]);q0=[3,nu-3,9,nu-9];Pq=np.array([BP.reshape(nv,nu,3)[nv-4,i]+BN.reshape(nv,nu,3)[nv-4,i]*.0030 for i in(0,)]);balls('brooch',np.concatenate([Pq,Pq+[[0,-.0165,.0005]]]),np.array([.0072,.0046]),GEM,np.array([sq(lch(.50,.19,22)),PC]),wbind(np.concatenate([Pq,Pq])),2)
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
    s_=np.clip(t+.05*np.sin(a*3+.6),0,1);return sq(lch(.915-.012*s_,.017+.004*s_,80.-6*s_))
fold=np.linalg.norm(SP-np.array([0,0,.04]),axis=-1)-np.linalg.norm(skp(A2,T2,False)-np.array([0,0,.04]),axis=-1);fold=(fold-gaussian_filter(fold,[0,7],mode=['nearest','wrap']))/np.maximum(.004+.050*T2**1.1,1e-3);SC=np.concatenate([scol(T2,A2),np.clip(.80+.62*fold,.38,1.)[...,None]],-1);O.add('skirt',SP.reshape(-1,3),grid(nu2,nv2,True),SILKW,N=SN.reshape(-1,3),UV=np.stack([A2*.4,T2],-1).reshape(-1,2),C=SC.reshape(-1,4),W=skw(A2.ravel(),T2.ravel()))
# 腰帯と、左前の花束
bt=np.linspace(0,1,7);BA,BT=np.meshgrid(th,bt);rb=np.maximum(cyl(BA,np.full_like(BA,YW)),cyl(BA,YW-.020+.044*BT));rb=gaussian_filter(rb,[0,5],mode=['nearest','wrap'])+.0115+.0030*np.sin(BT*np.pi)+.0014*np.sin(BT*3*np.pi+np.sin(BA*3));RP=np.stack([np.sin(BA)*rb,YW-.020+.044*BT,np.cos(BA)*rb+.045],-1).reshape(-1,3);O.add('sash',RP,grid(nu,7,True),CLOTH,UV=np.stack([BA*.15,BT*.04],-1).reshape(-1,2),C=np.r_[RED(),1],W=wbind(RP)*.0+one('spine_01')*.5+one('pelvis')*.5)
Wb=one('spine_01')*.5+one('pelvis')*.5;A0_=.16;R0_=float(np.interp(A0_,th,rw));KN=np.array([np.sin(A0_)*(R0_+.018),YW-.002,np.cos(A0_)*(R0_+.018)+.045]);XN=np.array([np.cos(A0_),0,-np.sin(A0_)]);ZN=np.array([np.sin(A0_),0,np.cos(A0_)])
def sheet(name,P,col,W,uv=None):
    nv_,nu_=P.shape[:2];f=grid(nu_,nv_);O.add(name,P.reshape(-1,3),f,CLOTH,UV=uv,C=np.r_[col,1],W=W)
    c=np.array([0,YW-.2,.04]);g=O.N[-1];q=P.reshape(-1,3)-c;q[:,1]=0;O.N[-1]=np.where((q*g).sum(1,keepdims=True)<0,-g,g)
# 垂れ：スカートの面に沿って長く二本
for i,(a0,a1,L_,w0) in enumerate([(.10,-.10,.80,.040),(.21,.36,.58,.036)]):
    v=np.linspace(0,1,34);u=np.linspace(-1,1,9);U_,V_=np.meshgrid(u,v);T_=.003+L_*V_;ac=a0+(a1-a0)*V_**1.1+.020*np.sin(V_*8+i*2);wd=(w0*(.36+1.14*V_**.62))*(1-.0*V_);Ra=np.linalg.norm(skp(ac,T_,False)-np.array([0,0,.04]),axis=-1)*0+np.interp(T_,[0,.1,.4,.8,1],[.13,.24,.42,.53,.56]);A_=ac+U_*wd/Ra;T_=T_+.012*(V_>.97)*np.abs(U_)*0
    T_=T_+(.030*U_*np.clip((V_-.9)/.1,0,1));P=skp(A_,T_,False);o=P-np.array([0,0,.04]);o[...,1]=0;o=nrm(o);P=P+o*(.010+.012*np.exp(-V_*14)+.050*np.clip(T_,0,1)**1.1*.62+.012*V_+.008*np.sin(V_*9+U_*1.4+i)*V_+.006*np.cos(U_*2.6+V_*3))[...,None];sheet(f'tail{i}',P,RED(.455+.02*i),skw(A_.ravel(),T_.ravel())*.96+Wb*.04,np.stack([U_*.04,V_*.8],-1).reshape(-1,2))
# 結び目の輪
for i,sg in enumerate((-1,1)):
    v=np.linspace(0,2*np.pi,30);u=np.linspace(-1,1,7);U_,V_=np.meshgrid(u,v);q=(1-np.cos(V_))/2;r=.066*q**.8;w=.0085+.0155*q;P=KN+XN*(sg*r)[...,None]+UPv*(-.020*q**2+.006*q+w*U_*(1-.10*np.sin(V_)))[...,None]+ZN*(.007+.015*np.sin(V_)*q**.5+.010*q-.006*U_*q)[...,None]
    O.add(f'bow{i}',P.reshape(-1,3),grid(7,30),CLOTH,C=np.r_[RED(.52),1],W=Wb)
v_,f_=ball(1.,2);O.add('knot',v_*np.array([.0125,.0165,.0115])+KN+ZN*.012,f_,CLOTH,N=v_,C=np.r_[RED(.53),1],W=Wb)
# ---- 袖：肩を出したふくらみ袖 ----
for s,sg in(('l',1),('r',-1)):
    ha=bones[bi('upperarm_'+s)]['head'];el=bones[bi('lowerarm_'+s)]['head'];ax=nrm(el-ha);Lu=np.linalg.norm(el-ha);out_=nrm(np.array([sg,0,0])-ax*ax[0]*sg);fw=np.cross(ax,out_)*sg;nu3,nv3=72,20;a3=np.linspace(0,2*np.pi,nu3,endpoint=False);t3=np.linspace(0,1,nv3);A3,T3=np.meshgrid(a3,t3)
    bulge=np.sin(np.pi*np.clip(T3,0,1)**.86)**.62;r=.0465+.047*bulge;k=np.abs(np.sin(A3*8+.4*np.sin(A3*3)))**.8;r=r+(.0085*bulge+.002)*(k-.55);r=np.where(T3>.955,.0475+.004*np.sin(A3*17),r)
    tt=(.10+.47*T3)+.075*np.cos(A3)*(1-T3)-.05*(1-T3)*np.abs(np.sin(A3))*0;cen=ha+ax*(tt*Lu)[...,None];PP=cen+(np.cos(A3)[...,None]*out_+np.sin(A3)[...,None]*fw)*r[...,None]
    v=np.where(T3>.925,1.,0.)[...,None];cc=IV(.915)*(1-v)+GD()*v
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
    f=np.array(m.faces);nn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);fl=((v[f].mean(1)-c)*nn).sum(1)<0;f[fl]=f[fl][:,::-1];wz=ss(.075,.10,v[:,2])[:,None];O.add('shoe_'+s,v,f,CLOTH,C=np.r_[RED(.46,.15),1],W=one('ball_'+s)[None]*wz+one('foot_'+s)[None]*(1-wz))

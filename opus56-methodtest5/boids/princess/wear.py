# 布の計算結果を書き出し、胴着・襟ひだ・カフス・帯・結び目など、縫い付ける物を作る
from scipy.spatial import cKDTree
_bt=cKDTree(CS['P'])
def bindw(P,k=6,mask=None):
    """いちばん近い体の面の骨の重みを写す"""
    d,i=_bt.query(P,k=k);w=1/(d+1e-4);w/=w.sum(1,keepdims=True);return np.einsum('ij,ijk->ik',w,CS['W'][i])
root1=lambda n:np.eye(len(GROUP))[np.zeros(n,int)]
S16=1.6  # 位置の尺度(m)
meta['S16']=S16;meta['cloth']={};DS=.5
def put_cloth(name,O,wrap,W,step):
    nf,nv,nu,_=O.shape;su,sv=step;iu=np.arange(0,nu,su) if wrap else np.arange(0,nu,su);iv=np.arange(0,nv,sv);iv=iv if iv[-1]==nv-1 else np.r_[iv,nv-1]
    H=O[0].reshape(-1,3);put('cl_h_'+name,H,'f4')
    if nf>1:put('cl_a_'+name,i16(O[:,iv][:,:,iu]-O[:1,iv][:,:,iu],DS).reshape(-1,3),'i2')
    j,w=bones4(W);put('cl_j_'+name,j,'u1');put('cl_w_'+name,w,'u1');meta['cloth'][name]=dict(nu=nu,nv=nv,wrap=int(wrap),nf=nf,su=su,sv=sv,lu=len(iu),lv=len(iv),ds=DS,len=float(np.linalg.norm(np.diff(O[0],axis=0),axis=-1).sum(0).mean()),wid=[float(np.linalg.norm(np.diff(O[0][k],axis=0),axis=-1).sum()) for k in(0,nv//2,nv-1)])
# スカートの上端は帯の下へすぼめる
_k=CL['skirt'].copy();_c0=_k[0,:8].mean((0,1));_w=(1-ss(0,9,np.arange(_k.shape[1])))[None,:,None,None];_rel=_k-_c0;_rel*=1-.115*_w*np.array([1,0,1]);CL=dict(CL.items());CL['skirt']=_rel+_c0
# ブラウスのたるみは、胴着の厚みの上に載せる
def overbodice(Q,rows_in):
    nv,nu,_=Q.shape;q=Q.reshape(-1,3).copy();d,i=_bt.query(q);NN=normals(CS['P'],CS['F']);r=CS['R'][i];a=np.arctan2(r[:,0],r[:,2]-.045);of=((q-CS['P'][i])*NN[i]).sum(1);need=.0150*(1-ss(CTOP(a)-.004,CTOP(a)+.022,r[:,1]));need[np.repeat(np.arange(nv),nu)>=nv-rows_in]=-1;ps=np.maximum(0,need-of).reshape(nv,nu)
    for _ in range(6):b=.5*ps+.125*(np.roll(ps,1,1)+np.roll(ps,-1,1)+np.vstack([ps[:1],ps[:-1]])+np.vstack([ps[1:],ps[-1:]]));ps=np.maximum(b,ps*.9)
    ps[nv-rows_in:]=0;return Q+(NN[i]*ps.reshape(-1,1)).reshape(nv,nu,3)
CL['chemise']=overbodice(CL['chemise'][0],2)[None]
put_cloth('skirt',CL['skirt'],True,root1(80*264),(3,2))
for s in 'LR':put_cloth('sleeve'+s,CL['sleeve'+s],True,bindw(CL['sleeve'+s][0].reshape(-1,3)),(3,2))
put_cloth('chemise',CL['chemise'],True,bindw(CL['chemise'][0].reshape(-1,3)),(1,1))
for k in '01':put_cloth('tail'+k,CL['tail'+k],False,root1(64*7),(2,2))
# ---- 胴着：胴の面を裁ち、縁に金のひもを縫う ----
SW=Mesh(P=3,N=3,U=4,W=len(GROUP));COR,CORD,LACE,BAND,BOW,LINING=0,1,2,3,4,5
def clip(P,A,F,d):
    """符号つき距離 d の負側を切り落とす。切り口はまっすぐ通る"""
    P2=[P];A2=[A];F2=[];n=len(P);E={};ex=[];
    def cut(a,b):
        k=(min(a,b),max(a,b))
        if k not in E:t=d[k[0]]/(d[k[0]]-d[k[1]]);E[k]=n+len(ex);ex.append((k[0],k[1],t))
        return E[k]
    for f in F:
        s=d[f]>=0;c=s.sum()
        if c==3:F2.append(f)
        elif c==0:continue
        else:
            r=int(np.argmax(s if c==1 else ~s));a,b,c_=f[r],f[(r+1)%3],f[(r+2)%3];ab,ac=cut(a,b),cut(a,c_)
            if c==1:F2.append([a,ab,ac])
            else:F2+=[[ab,b,c_],[ab,c_,ac]]
    e=np.array([(x[0],x[1]) for x in ex]);t=np.array([x[2] for x in ex])[:,None];return np.concatenate([P,P[e[:,0]]*(1-t)+P[e[:,1]]*t]),np.concatenate([A,A[e[:,0]]*(1-t)+A[e[:,1]]*t]),np.array(F2)
TS2=part(B,tor&(af[:,[5,6,9,10]].sum(1)<.60),2);ang=lambda r:np.arctan2(r[:,0],r[:,2]-.045);CBOT=lambda a:1.045+0*np.asarray(a)
def smoothP(P,F,k,m=None):
    e=np.unique(np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0);n=len(P);import scipy.sparse as sp;M=sp.csr_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n));dg=np.maximum(np.asarray(M.sum(1)).ravel(),1)[:,None]
    for _ in range(k):P=P+(M@P/dg-P)*.5
    return P
Pt=smoothP(TS2['P'],TS2['F'],10);Rt=TS2['R'];Nt=normals(Pt,TS2['F']);a_=ang(Rt);AT=np.c_[Rt,TS2['W'],Nt];
P1,A1,F1=clip(Pt,AT,TS2['F'],CTOP(a_)-Rt[:,1]);P1,A1,F1=clip(P1,A1,F1,A1[:,1]-CBOT(ang(A1[:,:3])));_u,_i=np.unique(F1,return_inverse=True);P1,A1,F1=P1[_u],A1[_u],_i.reshape(-1,3);rr,wr,nr=A1[:,:3],A1[:,3:3+len(GROUP)],nrm(A1[:,-3:]);a1=ang(rr);hv=(rr[:,1]-CBOT(a1))/(CTOP(a1)-CBOT(a1))
thk=.0075+.0016*np.sin(np.pi*np.clip(hv,0,1));bone_=np.zeros(len(P1))
for c in(.20,.55,.95,1.45,2.0,2.55):bone_=np.maximum(bone_,np.exp(-((np.abs(a1)-c*(.80+.20*hv))/.022)**2))
gap=np.exp(-(a1/.05)**2);PC=P1+nr*(thk+.0011*bone_-.0022*gap)[:,None];SW.add(PC,F1,N=normals(PC,F1),U=np.stack([a1,hv,bone_,np.full(len(P1),COR)],1),W=wr);log('胴着',len(PC),len(F1))
def ringon(y,n,off,k=3):p,N,W=ringat(y,n,0.);p=smoothring(p,k);N=smoothring(N,k);return p+nrm(N)*off,nrm(N),W
def cord(L,r,W,kind,k=8,wrap=False,tw=0.):
    L=np.asarray(L);n=len(L);L2=np.concatenate([L,L[:1]]) if wrap else L;P,F,N=tube(L2,np.full(len(L2),r),k,cap=not wrap);W2=np.concatenate([W,W[:1]]) if wrap else W;l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L2,axis=0),axis=1))];m=len(P)-len(L2)*k;U=np.stack([np.repeat(l,k),np.tile(np.arange(k)/k,len(L2)),0*np.repeat(l,k),np.full(len(L2)*k,kind)],1);WW=np.repeat(W2,k,0)
    if m:U=np.concatenate([U,U[[0,-1]]]);WW=np.concatenate([WW,WW[[0,-1]]])
    SW.add(P,F,N=N,U=U,W=WW)
for y,o in((CTOP,.0088),(CBOT,.0088)):p,N,W=ringon(y,220,o);cord(p,.0021,W,CORD,8,True)
# 前の編み上げ
def onfront(a,h):y=CBOT(a)+(CTOP(a)-CBOT(a))*h;yy=np.asarray(y);d=np.stack([np.sin(a),0*a,np.cos(a)],1);o=np.stack([0*a,yy,0*a+.045],1);t,loc,bc=cast(TR,o+d*.6,-d);f=TS['F'][np.maximum(t,0)];return np.einsum('ijk,ij->ik',TS['P'][f],bc),nrm(np.einsum('ijk,ij->ik',TNP[f],bc)),np.einsum('ijk,ij->ik',TS['W'][f],bc)
hs=np.linspace(.07,.93,8);ea=.135
for sg in(-1,1):
    p,N,W=onfront(np.full(8,sg*ea),hs)
    for q,n_,w in zip(p,N,W):
        a=np.arange(10)/10*2*np.pi;x=nrm(np.cross(n_,[0,1,0]));y=np.cross(n_,x);cord(q+n_*.0092+(x*np.cos(a)[:,None]+y*np.sin(a)[:,None])*.0034,.0010,np.tile(w,(10,1)),CORD,6,True)
    for i in range(7):# たすき
        t=np.linspace(0,1,9);p,N,W=onfront(sg*ea*(1-2*t),hs[i]+(hs[i+1]-hs[i])*t);cord(p+N*(.0098+.0016*np.sin(np.pi*t)*(1.3 if sg>0 else .6))[:,None],.0014,W,LACE,6)
# ---- 帯（腰に巻くリボン）と、後ろの結び ----
nu=360;yb=1.050;rows=25;PB=[];UB=[];WB=[]
for j in range(rows):
    t=j/(rows-1);p,N,W=ringon(lambda a,t=t:yb+.0265*(t*2-1)-.012*np.exp(-(np.angle(np.exp(1j*a))/.6)**2),nu,.0,5);a=np.arange(nu)/nu*2*np.pi;f_=lambda k,ph,sl:np.abs(np.sin(t*k+ph+sl*np.sin(a+ph)+.35*np.sin(a*5+ph*2)))**1.6
    fold=.0034*f_(7.5,.4,1.6)+.0021*f_(13.,1.7,-2.1)+.0010*np.sin(a*23+t*6)*np.sin(np.pi*t);PB.append(p+N*(.0165+.0022*np.sin(np.pi*t)**.5+fold)[:,None]);UB.append(np.stack([a,np.full(nu,t),0*a,np.full(nu,BAND)],1));WB.append(W)
PB=np.concatenate(PB);SW.add(PB,grid(nu,rows,True,True),U=np.concatenate(UB),W=np.concatenate(WB))
p,N,W=ringon(1.055,64,.018);bc_=p[38];bn=N[38];bx=nrm(np.cross([0,1.,0],bn));by=np.cross(bn,bx)
def loop(sg,L,w,drop,ph):
    """結びの輪：幅のある帯を涙形に折り返す"""
    n=34;m=9;t=np.linspace(0,1,n);th=t*2*np.pi;x=L*np.sin(th/2)**1.3*np.sign(1);z=.012+.030*np.sin(th)*np.sin(th/2);c=bc_+np.outer(x*sg,bx)+np.outer(z*1.0,bn)+np.outer(-drop*np.sin(th/2)**2,[0,1.,0])+WD*(.05*np.sin(th/2)**2)[:,None];s=np.linspace(-.5,.5,m);wd=w*(.32+.68*np.sin(th/2)**.7);P=c[:,None]+(by*1.)[None,None]*(s[None]*wd[:,None])[:,:,None]+bn*(.004*np.sin(s*16+ph)[None]*(1-.6*np.sin(th/2))[:,None])[:,:,None];SW.add(P.reshape(-1,3),grid(m,n),U=np.stack([np.repeat(t,m)*L*2,np.tile(s+.5,n),0*np.repeat(t,m)+1,np.full(n*m,BOW)],1),W=root1(n*m))
loop(1,.115,.062,.030,.3);loop(-1,.105,.060,.036,1.4);loop(1,.080,.055,.060,2.1);loop(-1,.075,.052,.066,.9)
P,F,N=ball(1,20,14);k=bc_+bn*.020;M=np.stack([bx,by,bn],1);Q=P*[.019,.021,.014];Q*=1+.06*np.sin(P[:,:1]*14);SW.add(Q@M.T+k,F,U=[.02,.5,1,BOW],W=root1(1)[0])
# ---- 襟のひだとカフス ----
def ruffle(base,out,up,W,h,amp,waves,kind=5,rows=9,seed=0):
    n=len(base);r=np.random.default_rng(seed);base=smoothring(base,14);sl=np.linalg.norm(np.roll(base,-1,0)-base,axis=1);a=np.r_[0,np.cumsum(sl)[:-1]]/sl.sum()*2*np.pi;out=nrm(smoothring(out,14));up=nrm(smoothring(up,14));ph=.55*np.sin(a*3+seed)+.35*np.sin(a*5+1);P=[];U=[]  # 波は弧の長さで数える（縫い縮めた所で棘にならない）
    for j in range(rows):t=j/(rows-1);w=np.sin(a*waves+ph*2);w2=np.cos(a*waves+ph*2);P.append(base+up*(h*t*(1+.03*w2)[:,None])+out*((amp*w+.0015+h*.30*t)*t**.8)[:,None]+nrm(np.cross(up,out))*(amp*.34*np.sin(2*(a*waves+ph*2))*t)[:,None]);U.append(np.stack([a*waves/6.2832,np.full(n,t),np.full(n,1.),np.full(n,LINING)],1))
    SW.add(np.concatenate(P),grid(n,rows,True),U=np.concatenate(U),W=np.tile(W,(rows,1)))
def dense(P,k):
    from scipy.interpolate import CubicSpline;n=len(P);return CubicSpline(np.arange(n+1),np.r_[P,P[:1]],bc_type='periodic')(np.arange(n*k)/k)
top=dense(CL['chemise'][0][0],4);_,i=cKDTree(TS['P']).query(top);Nn=nrm(smoothring(TNP[i],12));tt=nrm(np.roll(top,-1,0)-np.roll(top,1,0));uu=nrm(np.cross(Nn,tt));uu*=np.sign(uu[:,1:2]);Wt=bindw(top);ruffle(top+Nn*.001,Nn,nrm(uu+Nn*.35),Wt,.0145,.0036,40,seed=1);cord(smoothring(top,6)[::4]+Nn[::4]*.0030,.0016,Wt[::4],LACE,6,True)
for s in 'LR':
    e=CL['sleeve'+s][0][-1];ax=nrm(R.pt('wrist.'+s)-R.pt('lowerarm01.'+s));c=e.mean(0);o=nrm(e-c);We=bindw(e);We[:]=We.mean(0);n=len(e);PC=[];UC_=[]
    for j in range(7):t=j/6;PC.append(e+ax*(.024*t-.004)+o*(.0022+.0016*np.sin(np.pi*t)));UC_.append(np.stack([np.arange(n)/n*6.2832,np.full(n,t),0*np.arange(n)+2,np.full(n,LINING)],1))
    SW.add(np.concatenate(PC),grid(n,7,True),U=np.concatenate(UC_),W=np.tile(We,(7,1)));e2=dense(PC[-1],6);ruffle(e2-ax*.002,nrm(e2-e2.mean(0)),np.tile(ax,(len(e2),1)),np.repeat(We,6,0),.0230,.0036,11,seed=3);cord(PC[1]+o*.0018,.0012,We,LACE,6,True);cord(PC[-1]+o*.0018,.0012,We,LACE,6,True)
Vw,Fw=SW.done();j,w=bones4(Vw['W']);put('sw_p',Vw['P'],'f4');put('sw_n',np.c_[q8(Vw['N']),0*Vw['N'][:,0]],'i1');put('sw_u',Vw['U'],'f4');put('sw_j',j,'u1');put('sw_w',w,'u1');put('sw_i',Fw.ravel(),'u4');log('縫い付ける物',len(Vw['P']),len(Fw))

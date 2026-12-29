"""飾り：金糸の刺繍・縁の組紐・真珠・宝冠・耳飾り・首飾り・編み髪に挿した小薔薇。"""
from hair import *; import plants
G_P=[];P_P=[];C_P=[]   # 金・真珠・水晶
def tubes(X,r,k=6):
    """(n,m,3) の折れ線群を一度に管へ"""
    X=np.asarray(X,float); n,m=X.shape[:2]; T=nrm(np.gradient(X,axis=1)); a=np.broadcast_to([.31,.87,.38],T.shape); u=nrm(np.cross(T,a)); v=np.cross(T,u); an=np.arange(k)*2*np.pi/k; r=np.broadcast_to(np.asarray(r,float),(n,m)) if np.ndim(r)!=1 or len(np.atleast_1d(r))!=n else np.broadcast_to(np.asarray(r)[:,None],(n,m)); P=X[:,:,None]+r[:,:,None,None]*(np.cos(an)[None,None,:,None]*u[:,:,None]+np.sin(an)[None,None,:,None]*v[:,:,None]); I=grid_faces(m,k,False,True); 
    q=P[0].reshape(-1,3); f=np.cross(q[I[0,1]]-q[I[0,0]],q[I[0,2]]-q[I[0,0]]); I=I if f@(q[I[0,0]]-X[0,0])>0 else I[:,[0,2,1]]; return P.reshape(-1,3),(I[None]+(np.arange(n)*m*k)[:,None,None]).reshape(-1,3)
def balls(c,r,nu=12,nv=8):
    p,i=sphere(1.,nu,nv); c=np.asarray(c,float).reshape(-1,3); r=np.broadcast_to(np.asarray(r,float),(len(c),)); return (c[:,None]+p[None]*r[:,None,None]).reshape(-1,3),(i[None]+(np.arange(len(c))*len(p))[:,None,None]).reshape(-1,3)
def drop(L,W,n=8,rows=5):
    """面取りした滴形の水晶。尖りが +Y"""
    t=np.linspace(0,1,rows*2+1); r=W*np.sin(np.pi*t**.72)**.9*(1-.05*(np.arange(len(t))%2)); pf=np.stack([np.r_[0,r[1:-1],0],-L*t],1); P,I=lathe(pf,n,closed=False); P,I=weld_axis(P,I); I=orient(P,I); return P[I].reshape(-1,3),np.arange(len(I)*3).reshape(-1,3)
def place(PI,at,up,fw=(0,0,1),s=1.): y=nrm(up); x=nrm(np.cross(y,fw)); z=np.cross(x,y); return PI[0]*s@np.stack([x,y,z])+at,PI[1]
class Sheet:
    """布の格子の上に、縁からの距離 d(m) と縁に沿う長さ x(m) で絵を描く"""
    def __init__(s,X,top=True,lift=.0006,out=lambda X:X-X.mean(0,keepdims=True)):
        s.X=X if top else X[:,::-1]; n,m=X.shape[:2]; s.n,s.m=n,m; e=s.X[:,-1]; dl=np.linalg.norm(np.roll(e,-1,0)-e,axis=1); s.cx=np.r_[0,np.cumsum(dl)]; s.len=s.cx[-1]; d=np.linalg.norm(np.diff(s.X[:,::-1],axis=1),axis=2); s.cd=np.concatenate([np.zeros((n,1)),np.cumsum(d,1)],1); P=X.reshape(-1,3); N=vnormals(P,grid_faces(n,m,True,False)).reshape(n,m,3); N=N*np.sign((N*out(X)).sum(-1).mean()) if out is not None else N; s.N=N if top else N[:,::-1]; s.lift=lift
    def __call__(s,x,d,lift=0,sign=1):
        from scipy.ndimage import map_coordinates as mc; x=np.mod(x,s.len); u=np.interp(x,s.cx,np.arange(s.n+1)); i=np.floor(u).astype(int); fu=u-i; dd_=np.ravel(d*np.ones_like(x)); K=lambda i:np.array([np.interp(dd,c,np.arange(s.m)) for dd,c in zip(dd_,s.cd[(i%s.n).ravel()])]).reshape(x.shape); k=K(i)*(1-fu)+K(i+1)*fu; v=s.m-1-k;  # 隣り合う二列の間を補う（近い列だけで決めると線が段になる）
        co=[u,v]; w=lambda A:np.stack([mc(np.pad(A[...,c],((2,2),(0,0)),mode='wrap'),[u+2,v],order=1,mode='nearest') for c in range(3)],-1); return w(s.X)+nrm(w(s.N))*((s.lift+lift)*sign)[...,None] if np.ndim(lift) else w(s.X)+nrm(w(s.N))*((s.lift+lift)*sign)
def line(S,x,d,r,lift=0,k=6): G_P.append(tubes(S(x,d,lift),r,k))
def vine(S,k,per,base,pearls=True,sg=1,rg=None):
    """蔓草文様。k 倍の大きさ、per は一単位の長さ"""
    n=max(int(round(S.len/per)),2); per=S.len/n; rng=np.random.default_rng(4); xs=np.linspace(0,S.len,int(S.len/.0016/k**.5)); 
    if rg: xs=xs[(xs>rg[0]*S.len)&(xs<rg[1]*S.len)]
    A=.011*k; mid=base; main=lambda x:mid+A*np.sin(2*np.pi*x/per); cut=np.array_split(xs,max(len(xs)//400,1)); cut=[np.r_[c,cut[i+1][:1]] if i+1<len(cut) else c for i,c in enumerate(cut)]
    for c in cut: c=np.interp(np.linspace(0,1,401),np.linspace(0,1,len(c)),c); line(S,c[None],main(c)[None],.00060*k**.5,sg*0,6)
    U=[];D=[];LU=[];LD=[];pc=[]
    for i in range(n):
        for h in (0,1):
            x0=per*(i+.25+.5*h); 
            if rg and not rg[0]*S.len<x0<rg[1]*S.len: continue
            sgn=1 if h==0 else -1; y0=mid+sgn*A; t=np.linspace(0,1,40); a=t*2.2*2*np.pi*.62; rr=.0105*k*(1-t)**.8; cx,cy=x0-.004*k,mid-sgn*.001*k; ph=np.pi/2*sgn; U.append(cx+rr*np.cos(ph+sgn*a)); D.append(cy+rr*np.sin(ph+sgn*a))  # 渦
            # 葉：平行な糸で埋める
            for (ox,oy,an,L,W) in ((.017,.006,.7,.012,.0036),(-.018,.007,2.5,.011,.0034),(.004,.0135,1.35,.010,.0032)):
                an=an*sgn; q=np.linspace(-1,1,9); ln=np.sqrt(np.maximum(1-q**2,.05))*L*k; ux,uy=np.cos(an),np.sin(an); t=np.linspace(0,1,4)[None]; bx=x0+ox*k; by=mid+sgn*(oy+.006)*k+0; off=q*W*k; LU.append(bx+ux*(t-.0)*ln[:,None]-uy*off[:,None]*np.sin(np.pi*(.15+.75*t))); LD.append(by+uy*t*ln[:,None]+ux*off[:,None]*np.sin(np.pi*(.15+.75*t)))
        x0=per*i
        if rg and not rg[0]*S.len<x0<rg[1]*S.len: continue
        for p in range(6): an=p*np.pi/3+.3; q=np.linspace(-1,1,7); L=.0068*k*np.sqrt(1-.8*q**2); t=np.linspace(.22,1,4)[None]; LU.append(x0+np.cos(an)*t*L[:,None]-np.sin(an)*(q*.0024*k)[:,None]*np.sin(np.pi*t*.8)); LD.append(mid+np.sin(an)*t*L[:,None]+np.cos(an)*(q*.0024*k)[:,None]*np.sin(np.pi*t*.8))
        pc.append((x0,mid))
    if U: line(S,np.array(U),np.array(D),.00050*k**.5,0,6)
    if LU: LU=np.concatenate(LU);LD=np.concatenate(LD); G_P.append(tubes(S(LU,LD,0),.00036*k**.35,5))
    if pearls and pc: q=np.array(pc); P_P.append(balls(S(q[:,0],q[:,1],.0010*k),.0017*k))
def cord(X,r,tw=.006,k=6):
    """二本撚りの組紐。X は閉じた輪または線 (m,3)"""
    X=np.asarray(X,float); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=1))]; n=int(l[-1]/(tw/7)); t=np.linspace(0,l[-1],n); X=np.stack([np.interp(t,l,X[:,c]) for c in range(3)],1); T=nrm(np.gradient(X,axis=0)); u=nrm(np.cross(T,[.3,.8,.5])); v=np.cross(T,u); 
    for p in (0,np.pi): a=2*np.pi*t/tw+p; G_P.append(tubes((X+(u*np.cos(a)[:,None]+v*np.sin(a)[:,None])*r*.55)[None],r*.62,k))
def ring(X): return np.concatenate([X,X[:1]])
def lap(rng):
    """摘んだ薔薇：姫のかたわら、裾の折り返しの上に置く"""
    import plants; X=np.load(C_+'/skirt.npy').reshape(-1,3); X=X[(X[:,0]>1.1)&(X[:,2]<-1.35)]; T=KD(X[:,[0,2]]); top=lambda x,z:max(RIM_Y,X[T.query([x,z],k=40)[1]][:,1].max())
    R=[(1.455,-1.585,0,1.05,(-.25,.75,.60)),(1.365,-1.555,1,1.15,(-.55,.70,.45)),(1.445,-1.495,1,1.0,(.15,.72,.68)),(1.300,-1.615,0,1.0,(-.30,.85,.35)),(1.385,-1.655,2,1.35,(.10,.95,.25)),(1.520,-1.530,2,1.30,(.55,.70,.45))]
    P=np.array([[x,top(x,z)+.022*k,z] for x,z,_,k,_ in R]); Y=nrm(np.array([r[4] for r in R])); k=np.array([r[3] for r in R]); o=np.array([r[2] for r in R])
    for h in range(3): write_inst(f'lap_r{h}.inst',plants.frameY(Y[o==h],rng.uniform(0,6.28,(o==h).sum()),k[o==h],P[o==h]))
    c=P.mean(0); n=16; j=rng.integers(0,len(P),n); a=rng.uniform(0,6.28,n); d=np.stack([np.cos(a),0*a+.10,np.sin(a)],1); q=P[j]+d*.018; q[:,1]=np.array([top(x,z) for x,_,z in q])+.010; write_inst('lap_l.inst',plants.frame(nrm(d+rng.normal(0,.12,(n,3))),np.tile([0,1.,0],(n,1))+rng.normal(0,.15,(n,3)),0*a,rng.uniform(.60,.85,n),q))
def build():
    t=time.time(); sk=np.load(C_+'/skirt.npy'); S=Sheet(sk,lift=.0007,out=lambda X:np.array([0,1.,0])); print('裾まわり %.2f m'%S.len); 
    for d,r in ((.0012,.0011),(.0052,.0006),(.066,.0006),(.0695,.0004)): xs=np.linspace(0,S.len,int(S.len/.0022)); G_P.append(tubes(S(xs,d*np.ones_like(xs))[None],r,6))
    vine(S,1.25,.105,.035); xs=np.arange(0,S.len,.0105); P_P.append(balls(S(xs,.0735*np.ones_like(xs),.0006),.0011,8,6)); sc=np.linspace(0,S.len,int(S.len/.0015)); G_P.append(tubes(S(sc,.0785+.006*np.abs(np.sin(np.pi*sc/.042)))[None],.00045,5))
    tp=np.load(C_+'/top.npz'); B=tp['X'][:,:-2]; S2=Sheet(B,lift=.0004); xs=np.linspace(0,S2.len,900); cord(S2(xs,.0002*np.ones_like(xs),.0004),.0011,.0062); G_P.append(tubes(S2(xs,.0075+0*xs)[None],.0004,5)); vine(S2,.62,.052,.0195); q=np.arange(0,S2.len,.0062); P_P.append(balls(S2(q,.0045+0*q,.0004),.0014))
    n=len(B); m=B.shape[1]  # 胴の前中央：縦の蔓
    for a0,sg in ((-13,1),(13,-1)):
        j=int(round(a0/360*n))%n; L=np.linalg.norm(np.diff(B[j],axis=0),axis=1).sum(); t_=np.linspace(.05,.80,160); wob=.0055*np.sin(t_*L/.034*np.pi)*sg; w=lambda t,o:B[j]
        cen=np.stack([np.interp(t_*(m-1),np.arange(m),B[j,:,c]) for c in range(3)],1); side=nrm(np.stack([np.interp(t_*(m-1),np.arange(m),(B[(j+6)%n]-B[(j-6)%n])[:,c]) for c in range(3)],1)); up=nrm(np.gradient(cen,axis=0)); no=nrm(np.cross(side,up)); no=no*np.sign((no@(cen[80]-B[:,m//2].mean(0))).mean()); pt=cen+side*wob[:,None]+no*.0008; G_P.append(tubes(pt[None],.0006,6)); k=np.arange(8,150,18)
        for i,kk in enumerate(k):
            s2=1 if i%2 else -1
            for r_ in range(7): o=(r_-3)/3; tt=np.linspace(0,1,5)[:,None]; G_P.append(tubes((pt[kk]+side[kk]*s2*tt*.0085*np.sqrt(1.05-o*o)+up[kk]*(tt*.006+o*.0021*np.sin(np.pi*(.1+.8*tt)))+no[kk]*.0004)[None],.00030,5))
        P_P.append(balls(pt[k]+no[k]*.0008,.0012,10,7))
    sa=tp['sash']; cord(ring(sa[:,1]),.0010,.006); cord(ring(sa[:,-2]),.0010,.006)
    # 帯の飾り：金の花に水晶
    i=0; c=sa[i,23]; no=nrm(c-sa[:,23].mean(0)); up=nrm(sa[i,-1]-sa[i,0]); sd=np.cross(up,no); c=c+no*.0025
    for k in range(10): a=k*np.pi/5; d=np.cos(a)*sd+np.sin(a)*up; e=-np.sin(a)*sd+np.cos(a)*up; tt=np.linspace(0,2*np.pi,26)[:,None]; G_P.append(tubes((c+d*(.0125+.0052*np.cos(tt))+e*.0030*np.sin(tt)+no*.0012)[None],.0006,6)); P_P.append(balls(c+d*.0195+no*.001,.0014,10,7))
    p,i_=drop(.012,.0062,8,3); q=np.stack([p[:,0],p[:,1]+.006,p[:,2]*.6],1)@np.stack([sd,up,no])+c+no*.0035; C_P.append((q,i_)); sl=np.load(C_+'/sleeves.npy')
    for x in sl: cord(ring(x[:,-1]),.0010,.006); cord(ring(x[:,1]),.0009,.006); S3=Sheet(x,lift=.0004); q=np.arange(0,S3.len,.0085); P_P.append(balls(S3(q,.004+0*q,.0004),.0011,8,6))
    # 宝冠
    F=Field(head_sdf()); c0=E+np.array([0,.018,-.060]); fw=nrm([0,.62,.40]); ph=np.radians(np.linspace(-80,80,240)); of_=.0185-.0200*ss(75.5,80,np.abs(np.degrees(ph))); D=np.sin(ph)[:,None]*np.array([1.,0,0])+np.cos(ph)[:,None]*fw; r=np.full(240,.20)
    for _ in range(60): r-= .8*(F.d(c0+D*r[:,None])-of_)
    r=gf(r,2.5); X=c0+D*r[:,None]; N0=gf(F.n(X),4,axis=0); T0=nrm(np.gradient(X,axis=0)); U0=nrm(np.array([0,1.,.02])+.35*N0); U0=nrm(U0-T0*(U0*T0).sum(1)[:,None]); R_=HM[:3,:3]; W=h2w(X); Uw=U0@R_.T; Tw=T0@R_.T; Fw=np.cross(Tw,Uw); Fw*=np.sign((Fw@(R_@[0,.2,1.])).mean()); cord(W,.0013,.007); cord(W+Uw*.0050,.0009,.006); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(W,axis=0),axis=1))]; at=lambda s,A:np.array([np.interp(s,l,A[:,c]) for c in range(3)]); q=np.arange(.004,l[-1]-.004,.0052); P_P.append(balls(np.array([at(s,W)+at(s,Uw)*.0026+at(s,Fw)*.0012 for s in q]),.0014,12,8)); mid=l[-1]/2
    for k in range(-5,6): # 百合形の透かし
        s0=mid+k*.0165; h=.034*np.exp(-(k/3.6)**2)+.006; w=.0076; o,u,tt,f=at(s0,W),nrm(at(s0,Uw)),nrm(at(s0,Tw)),nrm(at(s0,Fw)); o=o+u*.006; v=np.linspace(0,1,36)
        for sg in (-1,1):
            G_P.append(tubes((o+tt[None]*(sg*w*np.sin(np.pi*v**.8)**.9)[:,None]+u*(h*v)[:,None])[None],.00072,7)); a=v*2*np.pi*.95; rr=.0040*(1-.62*v); G_P.append(tubes((o+tt*(sg*(w*1.05-.0+rr*np.cos(a)*1.-.004))[:,None]+u*(.0045+h*.18+rr*np.sin(a))[:,None])[None],.00055,6))
        P_P.append(balls(o+u*(h+.0022),.0021 if k==0 else .0016,14,9)); s_=(.62+.50*np.exp(-(k/2.8)**2)); C_P.append(place(drop(.0150,.0044,8,4),o+u*(h*.80)+f*.0004,u,f,s_)); G_P.append(balls(o+u*(h*.80+.0004),.0009,8,6))
        if k<5: o2=at(s0+.00825,W); u2=nrm(at(s0+.00825,Uw)); G_P.append(tubes((o2+u2*np.linspace(.005,.013+.3*h,10)[:,None])[None],.0005,6)); P_P.append(balls(o2+u2*(.0145+.3*h),.0013,12,8))
    # 耳飾り
    hp=(HP-E)*1e3; 
    for sg in (1,-1): m=(d_['ear']>.4)&(hp[:,0]*sg>0); q=HP[m]; k=np.argsort(q[:,1])[:300]; e=q[k].mean(0)+np.array([0,.0035,.001]); j=np.argmin(np.linalg.norm(HP-e,axis=1)); w=h2w(e[None]+[[sg*.0022,0,.0]])[0]; dn_=np.array([0,-1.,0]); P_P.append(balls(w,.0034,20,14)); G_P.append(tubes((w+dn_*np.linspace(.003,.012,8)[:,None])[None],.0004,6)); G_P.append(balls(w+dn_*.0125,.0012,10,8)); C_P.append(place(drop(.018,.0052,8,4),w+dn_*.0128,[0,1,0],R_@[0,0,1.]))
    # 首飾り：基準姿勢で首の付け根に巻き、体に追随させる
    B_=Body(); mm=(B_.R[:,1]>1.15)&(B_.R[:,1]<1.42)&(np.abs(B_.R[:,0])<.16); Sn=sdf(B_.R[mm],B_.NR[mm],(-.16,1.15,-.14),(.16,1.42,.16),h=.004,far=.06); Fn=Field(Sn); th=np.linspace(0,2*np.pi,420,endpoint=False); y=1.352-.098*(.5+.5*np.cos(th))**1.9; r=np.full(420,.15); cn=np.array([0,0,-.012])
    for _ in range(80): p=np.stack([r*np.sin(th),y,cn[2]+r*np.cos(th)],1); r=r-.7*(Fn.d(p)-.0014)
    r=gf(r,4,mode='wrap'); p=np.stack([r*np.sin(th),y,cn[2]+r*np.cos(th)],1); Q=B_.pose(p); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(ring(Q),axis=0),axis=1))]; s=np.arange(0,l[-1],.0023); Q2=ring(Q); G_P.append(balls(np.stack([np.interp(s,l,Q2[:,c]) for c in range(3)],1),.00095,8,6)); c=Q[0]; no=nrm(c-Q.mean(0))
    for k in (-3,-2,-1,1,2,3): q=Q[(k*9)%420]; o=nrm(q-Q.mean(0)); P_P.append(balls(q+[0,-.0030,0]+o*.0008,.0021-.00025*abs(k),14,10))
    G_P.append(tubes((c+[0,-.0055,0]+no*.0012+np.stack([np.sin(np.linspace(0,6.283,30))*.0058,np.cos(np.linspace(0,6.283,30))*.0074-.006,0*np.linspace(0,1,30)],1)@np.stack([nrm(np.cross([0,1,0],no)),[0,1,0],no]))[None],.0007,7)); C_P.append(place(drop(.0135,.0050,8,4),c+[0,-.0048,0]+no*.0016,[0,1,0],no))
    def flush():
     for n_,L in (('gold.msh',G_P),('pearl.msh',P_P),('gems.msh',C_P)):
        p,i=merge(L); write_mesh(n_,p,i,vnormals(p,i) if n_!='gems.msh' else None); print(n_,len(i))
    # 編み髪の留め：金の組紐と、細い絹の蝶結び
    C=np.load(C_+'/rope.npz')['C']; sC=np.linspace(0,LB+.10,len(C)); at_=lambda q:np.array([np.interp(q,sC,C[:,c]) for c in range(3)]); T_=nrm(at_(LB+.004)-at_(LB-.004)); n_=nrm(np.cross(T_,HM[:3,:3]@np.array([.75,0,.66]))); b_=nrm(np.cross(n_,T_)); t_=np.linspace(0,2*np.pi,60)[:,None]
    for o in (-.0032,0,.0032): c_=at_(LB+.002+o); cord(c_+(n_*np.cos(t_)+b_*np.sin(t_))*.0074,.0009,.005)
    R1=[]; c_=at_(LB+.002)+b_*.0082
    def ribbon(P,wd,W=.0052,m=9): # 芯 P と幅の向き wd から薄い帯
        u=np.linspace(-1,1,m); T1=nrm(np.gradient(P,axis=0)); w_=wd-T1*(wd*T1).sum(1)[:,None]; w_=nrm(w_); nn=np.cross(T1,w_); Q=P[:,None]+w_[:,None]*(u*W)[None,:,None]+nn[:,None]*(.0009*np.cos(u*3.1))[None,:,None]; return Q.reshape(-1,3),grid_faces(len(P),m)
    q=np.linspace(0,1,40)[:,None]; dn_=np.array([0,-1.,0])
    for sg in (-1,1):
        a=2*np.pi*q; lp=c_+n_*sg*(.026*np.sin(np.pi*q)**.8*(1-.0*q))+T_*(-.0075*np.sin(a))+dn_*.006*np.sin(np.pi*q)**2+b_*(.003+.004*np.sin(np.pi*q)); R1.append(ribbon(lp,np.broadcast_to(b_*.8+T_*.5,lp.shape))); tl=c_+n_*sg*(.020*q**.8+.004*np.sin(6*q))+dn_*(.075*q)+b_*(.004+.004*np.sin(q*7+sg)); R1.append(ribbon(tl,n_*np.cos(q*2.2*sg)+b_*np.sin(q*2.2*sg)*.7,.0048))
    p,i=merge(R1); write_mesh('ribbon.msh',p,i,vnormals(p,i)); P_P.append(balls(c_+b_*.003,.0028,16,12))
    # 編み髪の小薔薇
    C=np.load(C_+'/rope.npz')['C']; s=np.linspace(0,1,len(C)); T=nrm(np.gradient(C,axis=0)); fr=R_@np.array([.75,0,.66]); n_=nrm(np.cross(T,fr)); b=nrm(np.cross(n_,T)); M=[];sc=[]
    for t_,la,sz in ((.045,.35,.50),(.20,-.8,.34),(.36,.75,.40),(.545,-.5,.32),(.70,.5,.30)): i=int(t_*(len(C)-1)); y=nrm(b[i]+n_[i]*la*.55); M.append(C[i]+y*.0165+n_[i]*la*.004); sc.append((y,sz))
    y=np.array([a for a,_ in sc]); z=np.array([a for _,a in sc]); write_inst('hr_rose.inst',plants.frameY(y,np.linspace(0,4,5),z,np.array(M))); q=np.repeat(np.array(M),3,0); yy=np.repeat(y,3,0); a=rng.uniform(0,6.28,15); sd=nrm(np.cross(yy,[.2,.9,.1])); o=np.cross(yy,sd); dr=nrm(sd*np.cos(a)[:,None]+o*np.sin(a)[:,None]+yy*.25); write_inst('hr_leaf.inst',plants.frame(dr,yy,np.zeros(15),np.repeat(z,3)*.62,q-yy*.004)); lap(rng); flush(); print('飾り %.1fs'%(time.time()-t))
if __name__=='__main__': build()

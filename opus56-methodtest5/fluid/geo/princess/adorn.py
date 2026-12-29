"""飾り：縁の金糸と蔓の刺繍、宝冠、首飾り、耳飾り、帯の留め、髪に挿した小花。どれも立体。"""
from hair import *
G_P=[];P_P=[];C_P=[]   # 金・真珠・水晶
def tubes(X,r,k=6):
    """(n,m,3) の折れ線群を一度に管へ。r は数、(m,)、(n,m) のどれか"""
    X=np.asarray(X,float); n,m=X.shape[:2]; T=nrm(np.gradient(X,axis=1)); a=np.broadcast_to([.31,.87,.38],T.shape); u=nrm(np.cross(T,a)); v=np.cross(T,u); an=np.arange(k)*2*np.pi/k; r=np.broadcast_to(np.asarray(r,float),(n,m)); P=X[:,:,None]+r[:,:,None,None]*(np.cos(an)[None,None,:,None]*u[:,:,None]+np.sin(an)[None,None,:,None]*v[:,:,None]); I=grid_faces(m,k,False,True)
    q=P[0].reshape(-1,3); f=np.cross(q[I[0,1]]-q[I[0,0]],q[I[0,2]]-q[I[0,0]]); I=I if f@(q[I[0,0]]-X[0,0])>0 else I[:,[0,2,1]]; return P.reshape(-1,3),(I[None]+(np.arange(n)*m*k)[:,None,None]).reshape(-1,3)
def balls(c,r,nu=10,nv=7): p,i=sphere(1.,nu,nv); c=np.asarray(c,float).reshape(-1,3); r=np.broadcast_to(np.asarray(r,float),(len(c),)); return (c[:,None]+p[None]*r[:,None,None]).reshape(-1,3),(i[None]+(np.arange(len(c))*len(p))[:,None,None]).reshape(-1,3)
def drop(L,W,n=8,rows=4):
    """面取りした滴形の石。尖りが +Y。面ごとに頂点を分ける"""
    t=np.linspace(0,1,rows*2+1); r=W*np.sin(np.pi*t**.72)**.9*(1-.05*(np.arange(len(t))%2)); P,I=lathe(np.stack([np.r_[0,r[1:-1],0],-L*t],1),n,closed=False); P,I=weld_axis(P,I); I=orient(P,I); return P[I].reshape(-1,3),np.arange(len(I)*3).reshape(-1,3)
def place(PI,at_,up,fw=(0,0,1),s=1.): y=nrm(up); x=nrm(np.cross(y,fw)); z=np.cross(x,y); return PI[0]*s@np.stack([x,y,z])+at_,PI[1]
class Sheet:
    """布の格子の上に、縁からの距離 d(m) と縁に沿う長さ x(m) で絵を描く"""
    def __init__(s,X,lift=.0006,out=None):
        s.X=X[:,-60:]; n,m=s.X.shape[:2]; s.n,s.m=n,m; e=s.X[:,-1]; s.cx=np.r_[0,np.cumsum(np.linalg.norm(np.roll(e,-1,0)-e,axis=1))]; s.len=s.cx[-1]; d=np.linalg.norm(np.diff(s.X[:,::-1],axis=1),axis=2); s.cd=np.concatenate([np.zeros((n,1)),np.cumsum(d,1)],1); N=vnormals(s.X.reshape(-1,3),grid_faces(n,m,True,False)).reshape(n,m,3); o=out(s.X) if out else np.array([0,1.,0]); s.N=N*np.sign((N*o).sum(-1).mean()); s.lift=lift
    def __call__(s,x,d,lift=0):
        from scipy.ndimage import map_coordinates as mc; x=np.mod(x,s.len); u=np.interp(x,s.cx,np.arange(s.n+1)); d=d*np.ones_like(x); i=np.floor(u).astype(int); fu=u-i; row=lambda i:s.cd[i%s.n]
        def K(i): # 行ごとに単調な表を引く
            c=row(i); j=np.clip((d[...,None]>=c).sum(-1)-1,0,s.m-2); a=np.take_along_axis(c,j[...,None],-1)[...,0]; b=np.take_along_axis(c,j[...,None]+1,-1)[...,0]; return j+np.clip((d-a)/np.maximum(b-a,1e-9),0,1)
        v=s.m-1-(K(i)*(1-fu)+K(i+1)*fu); w=lambda A:np.stack([mc(np.pad(A[...,c],((2,2),(0,0)),mode='wrap'),[u+2,v],order=1,mode='nearest') for c in range(3)],-1); return w(s.X)+nrm(w(s.N))*(s.lift+lift)
def cord(X,r,tw=.006,k=4,step=4):
    """二本撚りの組紐。X は線 (m,3)"""
    tw*=1.2; k,step=min(k,4),4; X=np.asarray(X,float); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=1))]; n=int(l[-1]/(tw/step)); t=np.linspace(0,l[-1],n); X=np.stack([np.interp(t,l,X[:,c]) for c in range(3)],1); T=nrm(np.gradient(X,axis=0)); u=nrm(np.cross(T,[.3,.8,.5])); v=np.cross(T,u)
    for p in (0,np.pi): a=2*np.pi*t/tw+p; G_P.append(tubes((X+(u*np.cos(a)[:,None]+v*np.sin(a)[:,None])*r*.55)[None],r*.62,k))
def ring(X): return np.concatenate([X,X[:1]])
def leaf(S,x,d,an,L,W):
    """刺繍の葉：芯が盛り上がった細い菱形の面を、布の上へ並べる。x,d,an は (n,)"""
    t=np.array([0,.28,.62,1.]); w=np.array([0,1.,.72,0]); ux,uy=np.cos(an)[:,None],np.sin(an)[:,None]; P=[]
    for sg,h in ((-1,.0002),(0,.0010),(1,.0002)): P.append(S(x[:,None]+ux*t*L-uy*sg*w*W,d[:,None]+uy*t*L+ux*sg*w*W,h))
    P=np.stack(P,2); n=len(x); P=P.reshape(-1,3); I=grid_faces(4,3); I=(I[None]+(np.arange(n)*12)[:,None,None]).reshape(-1,3); a=P[I]; ar=np.linalg.norm(np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]),axis=1); I=I[ar>1e-10]; return P,I
def vine(S,k,per,base,step=.0060,rg=None):
    """裾の蔓草：波打つ茎、互い違いの葉、節の小花"""
    n=max(int(round(S.len/per)),2); per=S.len/n; A=.0095*k; xs=np.linspace(0,S.len,int(S.len/step)); G_P.append(tubes(S(xs,base+A*np.sin(2*np.pi*xs/per))[None],.00062*k**.4,4)); x=[];d=[];a=[]
    for h in range(8): f=(h+.5)/8; x0=(np.arange(n)+f)*per; s_=1 if h%2 else -1; sl=np.cos(2*np.pi*f)*A*2*np.pi/per; x.append(x0); d.append(base+A*np.sin(2*np.pi*f)+0*x0); a.append(np.arctan(sl)+s_*.95+0*x0)
    G_P.append(leaf(S,np.concatenate(x),np.concatenate(d),np.concatenate(a),.0105*k,.0024*k)); c=(np.arange(n)+.25)*per
    for q in range(5): an=q*2*np.pi/5+.3; G_P.append(leaf(S,c,base+0*c-A*.35,an+0*c,.0058*k,.0017*k))
    P_P.append(balls(S(c,base+0*c-A*.35,.0008*k),.0013*k,8,5))
def petal(L,W,nu=7,nv=6,cup=.35,wave=.05,rs=0,tip=.12):
    """花びら一枚。付け根が原点、+Y へ伸び、+Z へ反る"""
    t=np.linspace(0,1,nu); s=np.linspace(-1,1,nv); T,S_=np.meshgrid(t,s,indexing='ij'); w=W*np.sin(np.pi*np.clip(.10+.80*T**.80,0,1))**.75*(.30+.70*ss(0,.45,T)); y=L*T*(1-tip*(1-np.abs(S_))*ss(.75,1,T)); z=cup*L*(T**2*.55-(S_**2)*.0)+cup*W*.8*S_**2*np.sin(np.pi*T*.9)+wave*L*np.sin(S_*5+rs)*T**2; return np.stack([S_*w,y,z],-1).reshape(-1,3),grid_faces(nu,nv)
def flower(c,up,R,seed,hue,kind=0):
    """五弁の小さな野薔薇。(位置, 面, 色, aux) aux: 0 花弁、1 葉、2 蕊"""
    r=np.random.default_rng(seed); up=nrm(up); x=nrm(np.cross(up,[.3,.9,.2])); y=np.cross(up,x); out=[]; a0=r.uniform(0,6.28)
    for ring_,(m,k,op) in enumerate(((5,1.,.42),) if kind==0 else ((5,1.,.30),(5,.74,.75))):
        for q in range(m):
            a=a0+q*2*np.pi/m+r.normal(0,.07)+ring_*.6; o=op+r.normal(0,.08); d=nrm(np.cos(a)*x+np.sin(a)*y); Yd=nrm(d*np.cos(o)+up*np.sin(o)); Zd=nrm(up*np.cos(o)-d*np.sin(o)); Xd=np.cross(Yd,Zd); p,i=petal(R*k*r.uniform(.92,1.08),R*k*.52,rs=r.uniform(0,6),cup=r.uniform(.15,.40)); t=np.repeat(np.linspace(0,1,7),6); col=oklch(.905-.075*(1-t)**1.5+r.normal(0,.008),.045+.055*(1-t)**1.3,hue+8*(1-t)); out.append((c+p@np.stack([Xd,Yd,Zd])+up*.0004,i,col,np.zeros(len(p))))
    th=r.uniform(0,6.28,9); rr=R*.16*np.sqrt(r.random(9)); q=c+(np.cos(th)*rr)[:,None]*x+(np.sin(th)*rr)[:,None]*y+up*(R*.14*r.uniform(.6,1.2,9))[:,None]; p,i=balls(q,R*.045,5,4); out.append((p,i,np.broadcast_to(oklch(.80,.13,86),p.shape),np.full(len(p),2.))); return out
def leaves(c,up,R,n,seed):
    r=np.random.default_rng(seed); up=nrm(up); x=nrm(np.cross(up,[.3,.9,.2])); y=np.cross(up,x); out=[]
    for q in range(n): a=r.uniform(0,6.28); d=np.cos(a)*x+np.sin(a)*y; o=r.uniform(-.25,.35); Yd=nrm(d*np.cos(o)+up*np.sin(o)); Zd=nrm(up*np.cos(o)-d*np.sin(o)); p,i=petal(R*r.uniform(1.0,1.5),R*.34,7,5,cup=-.25,wave=.03,rs=q,tip=-.05); t=np.repeat(np.linspace(0,1,7),5); s=np.tile(np.abs(np.linspace(-1,1,5)),7); out.append((c+p@np.stack([np.cross(Yd,Zd),Yd,Zd])-up*.001,i,oklch(.52+.06*(1-s)+r.normal(0,.02),.095,130+6*t),np.ones(len(p))))
    return out
def build():
    t=time.time(); FL=[]; sk=np.load(C_+'/skirt.npz')['X']; S=Sheet(sk,lift=.0007); xs=np.linspace(0,S.len,int(S.len/.0066)); G_P.append(tubes(S(xs,.0010*np.ones_like(xs))[None],.00125,4)); xs2=np.linspace(0,S.len,int(S.len/.0084))
    for d,r in ((.0062,.00055),(.0520,.00050)): G_P.append(tubes(S(xs2,d*np.ones_like(xs2))[None],r,3))
    vine(S,1.25,.098,.0295)
    tp=np.load(C_+'/top.npz'); B=tp['X'][:,:-2]; o=lambda X:X-X.mean(0,keepdims=True); S2=Sheet(B,lift=.0004,out=o); xs=np.linspace(0,S2.len,700); cord(S2(xs,.0002*np.ones_like(xs),.0004),.0010,.0062,4,5); vine(S2,.62,.050,.0150,.003); q=np.arange(0,S2.len,.0068); P_P.append(balls(S2(q,.0048+0*q,.0004),.0013,8,6))
    # 胴の前中央：編み上げの金の紐と小さな真珠
    n,m=B.shape[:2]; cx=lambda deg,t:np.stack([np.interp(t*(m-1),np.arange(m),B[int(round(deg/360*n))%n,:,c]) for c in range(3)],-1); ax_=B.mean((0,1))
    for h in range(6):
        t0,t1=.12+.115*h,.12+.115*(h+1)
        for sg in (-1,1): tt=np.linspace(0,1,12); w=5.6*(1-2*tt)*sg; p=np.stack([cx(w_,t0+(t1-t0)*u) for w_,u in zip(w,tt)]); no=nrm((p-ax_)*[1,.15,1]); G_P.append(tubes((p+no*(.0012+.0007*np.sin(np.pi*tt)*(sg>0))[:,None])[None],.00080,5))
        for sg in (-1,1): p=cx(5.6*sg,t0); P_P.append(balls(p+nrm((p-ax_)*[1,.15,1])*.0010,.0016,9,6))
    sa=tp['sash']; cord(ring(sa[:,1]),.0009,.006,3,5); cord(ring(sa[:,-2]),.0009,.006,3,5)
    i=0; c=sa[i,23]; no=nrm(c-sa[:,23].mean(0)); up=nrm(sa[i,-1]-sa[i,0]); sd=np.cross(up,no); c=c+no*.0025   # 帯の留め
    for k in range(8): a=k*np.pi/4; d=np.cos(a)*sd+np.sin(a)*up; e=-np.sin(a)*sd+np.cos(a)*up; tt=np.linspace(0,2*np.pi,20)[:,None]; G_P.append(tubes((c+d*(.0125+.0052*np.cos(tt))+e*.0032*np.sin(tt)+no*.0012)[None],.0006,5)); P_P.append(balls(c+d*.0195+no*.001,.0014,9,6))
    p,i_=drop(.012,.0062,8,3); C_P.append((np.stack([p[:,0],p[:,1]+.006,p[:,2]*.6],1)@np.stack([sd,up,no])+c+no*.0035,i_)); sl=np.load(C_+'/sleeves.npy')
    for x in sl: cord(ring(x[:,1]),.0008,.006,3,5)
    for q in 'LR': x=np.load(C_+f'/cuff{q}.npy'); cord(ring(x[:,1]),.0008,.006,3,5); cord(ring(x[:,-1]),.0008,.006,3,5)
    # 宝冠：毛の上に載せる。頭の軸から外へ、毛の一番外までの距離を測って沿わせる
    b=open(G+'/hair.crv','rb').read(); _,ns,per,_f=struct.unpack('<4I',b[:16]); H=np.frombuffer(b,np.float32,ns*per*4,16).reshape(ns,per,4)[:,1:-1,:3]; H=(np.concatenate([H.reshape(-1,3),((H[:,1:]+H[:,:-1])/2).reshape(-1,3)])-HM[:3,3])@HR; c0=E+mm(0,18,-58)*1e-3; fw=nrm(mm(0,.80,.34)); lm=56; ph=np.radians(np.linspace(-lm,lm,161)); D=np.sin(ph)[:,None]*mm(1.,0,0)+np.cos(ph)[:,None]*fw; rel=H-c0; r=np.zeros(161)
    for a in range(161): al=rel@D[a]; la=np.linalg.norm(rel-al[:,None]*D[a],axis=1); q=al[(la<.0060)&(al>.03)&(al<.16)]; r[a]=np.quantile(q,.93) if len(q)>8 else np.nan
    r=np.interp(np.arange(161),np.where(np.isfinite(r))[0],r[np.isfinite(r)]); r=gf(r,5)
    from scipy.spatial import ConvexHull; pq=np.stack([r*np.cos(ph),r*np.sin(ph)],1); hv=np.sort(ConvexHull(np.concatenate([pq,[[0,0]]])).vertices); hv=hv[hv<161]; aa=ph[hv]; rh=np.zeros(161)
    for a in range(161): # 硬い輪なので毛の谷へは落ちず、高い所どうしを渡す
        b=np.clip(np.searchsorted(aa,ph[a]),1,len(aa)-1); u,v=pq[hv[b-1]],pq[hv[b]]; dd=np.array([np.cos(ph[a]),np.sin(ph[a])]); e_=v-u; rh[a]=(u[0]*e_[1]-u[1]*e_[0])/(dd[0]*e_[1]-dd[1]*e_[0])
    r=gf(rh,7)-.0008-.006*ss(lm-7,lm,np.abs(np.degrees(ph))); X=c0+D*r[:,None]; T0=nrm(np.gradient(X,axis=0)); U0=nrm(mm(0,1.,.10)+.30*D); U0=nrm(U0-T0*(U0*T0).sum(1)[:,None]); W=h2w(X); Uw=U0@HR.T; Tw=T0@HR.T; Fw=np.cross(Tw,Uw); Fw*=np.sign((Fw@(HR@mm(0,.2,1.))).mean()); cord(W,.00115,.0062); cord(W+Uw*.0046,.0008,.0055); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(W,axis=0),axis=1))]; A_=lambda s,A:np.array([np.interp(s,l,A[:,c]) for c in range(3)]); q=np.arange(.004,l[-1]-.004,.0050); P_P.append(balls(np.array([A_(s,W)+A_(s,Uw)*.0024+A_(s,Fw)*.0010 for s in q]),.0013,9,6)); mid=l[-1]/2
    for k in range(-4,5): # 百合形の透かし
        s0=mid+k*.0150; h=.0225*np.exp(-(k/3.0)**2)+.0050; w=.0068; o_,u,tt,f=A_(s0,W),nrm(A_(s0,Uw)),nrm(A_(s0,Tw)),nrm(A_(s0,Fw)); o_=o_+u*.0052; v=np.linspace(0,1,26)
        for sg in (-1,1): G_P.append(tubes((o_+tt[None]*(sg*w*np.sin(np.pi*v**.8)**.9)[:,None]+u*(h*v)[:,None])[None],.00062,6)); a=v*2*np.pi*.95; rr=.0034*(1-.62*v); G_P.append(tubes((o_+tt*(sg*(w*1.05+rr*np.cos(a)-.0035))[:,None]+u*(.0040+h*.18+rr*np.sin(a))[:,None])[None],.00048,5))
        P_P.append(balls(o_+u*(h+.0020),.0020 if k==0 else .0015,12,8)); s_=(.55+.42*np.exp(-(k/2.4)**2)); C_P.append(place(drop(.0125,.0040,8,4),o_+u*(h*.80)+f*.0004,u,f,s_))
        if k<4: o2=A_(s0+.0075,W); u2=nrm(A_(s0+.0075,Uw)); G_P.append(tubes((o2+u2*np.linspace(.004,.010+.28*h,8)[:,None])[None],.00045,5)); P_P.append(balls(o2+u2*(.0113+.28*h),.0012,9,6))
    # 耳飾り
    hp=(HP-E)*1e3
    for sg in (1,-1): m_=(d_['ear']>.4)&(hp[:,0]*sg>0); q=HP[m_]; k=np.argsort(q[:,1])[:300]; e=q[k].mean(0)+np.array([sg*.0018,.0035,.001]); w=h2w(e[None])[0]; dn=mm(0,-1.,0); P_P.append(balls(w,.0032,16,11)); G_P.append(tubes((w+dn*np.linspace(.003,.0095,6)[:,None])[None],.0004,5)); G_P.append(balls(w+dn*.0100,.0011,8,6)); C_P.append(place(drop(.014,.0043,8,4),w+dn*.0102,[0,1,0],HR@mm(0,0,1.)))
    # 首飾り：基準姿勢で首の付け根に巻き、体に追随させる
    B_=Body(); k_=(B_.R[:,1]>1.15)&(B_.R[:,1]<1.42)&(np.abs(B_.R[:,0])<.16); Fn=Field(sdf(B_.R[k_],B_.NR[k_],(-.16,1.15,-.14),(.16,1.42,.16),h=.004,far=.06)); th=np.linspace(0,2*np.pi,420,endpoint=False); y=1.352-.088*(.5+.5*np.cos(th))**1.9; r=np.full(420,.15); cn=mm(0,0,-.012)
    for _ in range(80): p=np.stack([r*np.sin(th),y,cn[2]+r*np.cos(th)],1); r=r-.7*(Fn.d(p)-.0013)
    r=gf(r,4,mode='wrap'); p=np.stack([r*np.sin(th),y,cn[2]+r*np.cos(th)],1); Q=B_.pose(p); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(ring(Q),axis=0),axis=1))]; s=np.arange(0,l[-1],.0026); Q2=ring(Q); G_P.append(balls(np.stack([np.interp(s,l,Q2[:,c]) for c in range(3)],1),.00092,6,4)); c=Q[0]; no=nrm(c-Q.mean(0))
    for k in (-3,-2,-1,1,2,3): q=Q[(k*9)%420]; o_=nrm(q-Q.mean(0)); P_P.append(balls(q+[0,-.0028,0]+o_*.0008,.0020-.00025*abs(k),12,8))
    C_P.append(place(drop(.0135,.0048,8,4),c+[0,-.0040,0]+no*.0016,[0,1,0],no)); G_P.append(balls(c+[0,-.0030,0]+no*.0012,.0013,9,6))
    # 髪の小花：編み込みに沿って点々と、留めた所に小さな束
    z=np.load(C_+'/braid.npz'); rr=np.random.default_rng(8)
    for b_,fr in ((1,(.16,.34,.54,.74)),(0,(.18,.42,.68))):
        for e,f in enumerate(fr): i=int(f*95); no=nrm(z[f'n{b_}'][i]); up=nrm(no+rr.normal(0,.22,3)); c=z[f'c{b_}'][i]+no*.0058+z[f'b{b_}'][i]*rr.normal(0,.004); R=.0092*rr.uniform(.8,1.25); FL+=flower(c,up,R,100+b_*10+e,rr.choice([18,30,350]),int(rr.random()<.4)); FL+=leaves(c-no*.0015,up,R*.85,2,200+b_*10+e)
    c=h2w((GATH*1e-3+E)[None])[0]; bk=HR@mm(0,.15,-1.); sx,sy=HR@mm(1.,0,0),HR@mm(0,1.,0)
    for e,(u,v,R) in enumerate(((0,2,.0150),(-15,6,.0125),(15,5,.0120),(-7,-10,.0110),(9,-11,.0115),(-26,-1,.0095),(26,-2,.0095))): q=c+sx*u*1e-3+sy*v*1e-3+bk*(.0115-abs(u)*.00018); up=nrm(bk+sx*u*.022+sy*v*.022); FL+=flower(q,up,R,300+e,(20,32,352)[e%3],int(e<3)); FL+=leaves(q-bk*.002,up,R*.8,2,400+e)
    g,gi=merge(G_P); write_mesh('trim.msh',g,gi,vnormals(g,gi),np.broadcast_to(oklch(.80,.115,84),g.shape),np.zeros(len(g)))
    p,pi_=merge(P_P); q,qi=merge(C_P); C=np.concatenate([np.broadcast_to(oklch(.915,.022,70),p.shape),np.broadcast_to(oklch(.84,.055,205),q.shape)]); V=np.concatenate([p,q]); write_mesh('gem.msh',V,np.concatenate([pi_,qi+len(p)]),np.concatenate([vnormals(p,pi_),vnormals(q,qi)]),C,np.r_[np.zeros(len(p)),np.ones(len(q))])
    f,fi=merge([(a,b) for a,b,*_ in FL]); write_mesh('flower.msh',f,fi,vnormals(f,fi),np.concatenate([a[2] for a in FL]),np.concatenate([a[3] for a in FL])); print('飾り 三角形 金',len(gi),'真珠',len(pi_),'石',len(qi),'花',len(fi),'%.1fs'%(time.time()-t))
if __name__=='__main__': build()

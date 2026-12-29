"""衣装の仕上げ：絹の網（色つき）、立体のレース、縁の処理をまとめて dress.msh に書く。"""
from cloth import *
LACE=None
def put(name,X,closed=True): n,m=X.shape[:2]; return X.reshape(-1,3),grid_faces(n,m,closed,False)
def lace_tile(tris_=170):
    """透かしレースの一目（u 0..1 横、v 0..1 外へ）。模様の関数の輪郭を三角形にし、間引く"""
    n,m=57,65; u=np.linspace(0,1,n); v=np.linspace(-.02,1.06,m); U,Vv=np.meshgrid(u,v,indexing='ij'); d=lambda cx,cy,r,ax=1.,ay=1.:np.hypot((U-cx)/ax,(Vv-cy)/ay)-r
    edge=.80+.19*np.sqrt(np.maximum(0,1-((U-.5)/.5)**2))-.0; f=np.minimum(edge-Vv,Vv+.001)          # 外形（帆立の縁）
    for k in (0,1): f=np.minimum(f,d(k,.30,.085)*1.)                                                # 鳩目（継ぎ目）
    f=np.minimum(f,d(.5,.30,.085)); f=np.minimum(f,d(.25,.13,.040)); f=np.minimum(f,d(.75,.13,.040))
    for a in np.radians([-62,-31,0,31,62]): # 扇形の五弁の透かし
        cx,cy=.5+.235*np.sin(a),.52+.235*np.cos(a); p,q=(U-cx),(Vv-cy); t=p*np.sin(a)+q*np.cos(a); w=p*np.cos(a)-q*np.sin(a); f=np.minimum(f,np.hypot(t/.125,w/.050)*.06-.06)
    f=np.minimum(f,d(.5,.52,.036))
    for k in (0,1): f=np.minimum(f,np.hypot((U-k)/.075,(Vv-.60)/.13)*.075-.075)
    # 三角形ごとに切る
    P=np.stack([U,Vv],-1).reshape(-1,2); F=f.ravel(); I=grid_faces(n,m); vt={}; pts=[]; out=[]
    def vid(k,p):
        if k not in vt: vt[k]=len(pts); pts.append(p)
        return vt[k]
    for t in I:
        s=F[t]>0; c=int(s.sum())
        if c==0: continue
        poly=[]
        for a in range(3):
            i,j=t[a],t[(a+1)%3]
            if F[i]>0: poly.append(vid((i,i),P[i]))
            if (F[i]>0)!=(F[j]>0): e=(min(i,j),max(i,j)); w=F[e[0]]/(F[e[0]]-F[e[1]]); poly.append(vid(e,P[e[0]]+(P[e[1]]-P[e[0]])*w))
        for a in range(1,len(poly)-1): out.append((poly[0],poly[a],poly[a+1]))
    pts=np.array(pts); I=np.array(out); Q=np.c_[pts,np.zeros(len(pts))]
    u,J=simplify(Q,np.zeros_like(Q),np.zeros_like(Q),np.zeros(len(Q)),I,np.zeros(len(I),int),[tris_]); return pts[u],J
class Strip:
    """縁に沿う帯の格子。(弧長 x, 0..1 の v) → 位置・法線"""
    def __init__(s,X): s.X=X; s.n,s.m=X.shape[:2]; e=X[:,0]; s.cx=np.r_[0,np.cumsum(np.linalg.norm(np.roll(e,-1,0)-e,axis=1))]; s.len=s.cx[-1]
    def __call__(s,x,v):
        from scipy.ndimage import map_coordinates as mc; u=np.interp(np.mod(x,s.len),s.cx,np.arange(s.n+1)); pad=lambda A:np.pad(A,((2,2),(0,0)),mode='wrap'); return np.stack([mc(pad(s.X[...,c]),[u+2,np.clip(v,0,1)*(s.m-1)],order=1,mode='nearest') for c in range(3)],-1)
def lace(X,per,col=(.90,.030,78)):
    """帯の格子 X(n,m,3) に一目を並べ、わずかな厚みの代わりに盛り上がりを付ける"""
    global LACE; LACE=LACE if LACE is not None else lace_tile(); t,J=LACE; S=Strip(X); k=int(round(S.len/per)); x=(t[None,:,0]+np.arange(k)[:,None])*S.len/k; P=S(x.ravel(),np.tile(t[:,1],k)); I=(J[None]+(np.arange(k)*len(t))[:,None,None]).reshape(-1,3); q=np.round(P/2e-5).astype(np.int64); _,f,inv=np.unique(q,axis=0,return_index=True,return_inverse=True); I=inv.ravel()[I]; P=P[f]; I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])]; v=np.tile(t[:,1],k)[f]; C=oklch(col[0]-.03*(1-v),col[1]+.012*(1-v),col[2]); return P,I,vnormals(P,I),C,np.ones(len(P)),S.len,k
def hem_band(X,R,w=.040,inside=.012,m=12,ruf=.0042,per=.052,seed=3,under=.0022):
    """布の縁（X の最後の列）から外へ続く帯。布の裏側から始まり、外へ行くほど波打つ"""
    n=len(X); e=X[:,-1]; T=nrm(gf(X[:,-1]-X[:,-7],2.5,axis=0,mode='wrap')); G_=nrm(gf(np.roll(e,-1,0)-np.roll(e,1,0),2,axis=0,mode='wrap')); N=nrm(np.cross(G_,T)); N=nrm(gf(N,2.5,axis=0,mode='wrap')); l=np.r_[0,np.cumsum(np.linalg.norm(np.roll(e,-1,0)-e,axis=1))]; r=np.random.default_rng(seed); k=int(l[-1]/per); ph=np.cumsum(gf(r.uniform(.4,1.6,n),3,mode='wrap')*np.diff(l)); ph=ph/ph[-1]*2*np.pi*k; am=np.clip(1+.6*gf(r.normal(0,1,n),n/k*.8,mode='wrap')*np.sqrt(n/k*2.8),.35,1.8); v=np.linspace(0,1,m); s=-inside+v*(w+inside); Y=e[:,None]+T[:,None]*s[None,:,None]-N[:,None]*under*np.sign(N[:,1].mean() or 1)*0
    d=ruf*am[:,None]*np.sin(ph)[:,None]*ss(.12,1,v)[None]; Y=Y+N[:,None]*d[...,None]
    sg=np.sign((N*[0,1.,0]).sum(1).mean()) or 1; Y=Y-N[:,None]*(sg*under*(1-ss(.25,.5,v)))[None,:,None]
    if R is not None:
        D,lo,h=R; g=[np.gradient(D,h,axis=a) for a in range(3)]
        for _ in range(6):
            q=sample(R,Y)-.0030; gr=nrm(np.stack([sample((g[a],lo,h),Y) for a in range(3)],-1)); Y=Y+gr*np.maximum(-q,0)[...,None]
        Y[:,2:]=.5*Y[:,2:]+.5*gf(Y,1.2,axis=0,mode='wrap')[:,2:]
    return Y
def silk_color(P,X,L0,L1,seed=5):
    """絹の色（OKLCH）：上は薔薇色、裾へ桃色。ひだの谷はわずかに深く、山は明るい"""
    n,m=X.shape[:2]; N=vnormals(P,grid_faces(n,m,True)).reshape(n,m,3); g2=lambda a,s:gf(gf(a,s,axis=0,mode='wrap'),s,axis=1); sm=np.stack([g2(X[...,c],7) for c in range(3)],-1); cv=((X-sm)*N).sum(-1); cv=cv*np.sign(N[...,1].mean() or 1); cv=np.clip(cv/(np.abs(cv).mean()*2.5+1e-9),-1,1); t=np.linspace(0,1,m)[None]*np.ones((n,1)); a=np.array(L0); b=np.array(L1); c=a+(b-a)*ss(.05,.95,t)[...,None]; no=fb(P,1/.05,3,seed).reshape(n,m); return oklch(np.clip(c[...,0]+.022*cv+.012*no,.3,.86),np.clip(c[...,1]-.012*cv+.004*no,.03,.16),c[...,2]+4*no).reshape(-1,3)
def grid_part(X,L0,L1,target,seed=5):
    P,I=put('',X); N=vnormals(P,I); C=silk_color(P,X,L0,L1,seed)
    if target<len(I): u,J=simplify(P,N,C,np.zeros(len(P)),I,np.zeros(len(I),int),[target],wn=.004,wc=.003); return P[u],J,N[u],C[u],np.zeros(len(u))
    return P,I,N,C,np.zeros(len(P))
def sprigs(X,gap=.074,lift=.0007,seed=9):
    """裾へ散らした小枝の刺繍：三枚の葉と花芯。糸の盛り上がりを面で作り、布に沿わせる。上へ行くほど疎らに小さく"""
    from scipy.ndimage import map_coordinates as mc; n,m=X.shape[:2]; r=np.random.default_rng(seed); N=vnormals(X.reshape(-1,3),grid_faces(n,m,True)).reshape(n,m,3); N=N*np.sign(N[...,1].mean()); rl=np.linalg.norm(np.diff(X,axis=1),axis=2).cumsum(1).mean(0); W=lambda A:np.pad(A,((2,2),(0,0),(0,0)),mode='wrap'); Xw,Nw=W(X),W(N); L=rl[-1]; c=[]; k=0; d=.085
    while d<L*.80: # 裾からの距離 d ごとの段
        j=int(np.searchsorted(rl,L-d)); ring=X[:,j]; cl=np.r_[0,np.cumsum(np.linalg.norm(np.roll(ring,-1,0)-ring,axis=1))]; g=gap*(1+.9*d/L); q=max(int(cl[-1]/g),5); u=((np.arange(q)+.5*(k%2)+r.normal(0,.06,q))/q*cl[-1])%cl[-1]; c.append(np.c_[np.interp(u,cl,np.arange(n+1)),np.full(q,j)+r.normal(0,1.5,q),np.full(q,1-.35*d/L),np.full(q,cl[-1]/n),np.full(q,L/(m-1))]); d+=g*.86; k+=1
    c=np.concatenate(c); T=np.array([0,.30,.65,1.]); w=np.array([0,1.,.70,0]); P,Q=[],[]
    for an,ln,wd,ox,oy in ((90,.0125,.0026,0,0),(28,.0105,.0024,0,.002),(152,.0105,.0024,0,.002),(-90,.0100,.0008,0,0),(-52,.0058,.0018,0,-.006)):
        a=np.radians(an)+r.normal(0,.09,len(c)); ux,uy=np.cos(a),np.sin(a); pp=[]
        for sg,h in ((-1,.0001),(0,.0010),(1,.0001)):
            x=ox*c[:,2:3]+(ux[:,None]*T*ln-uy[:,None]*sg*w*wd)*c[:,2:3]; y=oy*c[:,2:3]+(uy[:,None]*T*ln+ux[:,None]*sg*w*wd)*c[:,2:3]; iu=c[:,:1]+x/c[:,3:4]+2; iv=np.clip(c[:,1:2]-y/c[:,4:5],0,m-1); g_=lambda A:np.stack([mc(A[...,e],[iu,iv],order=1,mode='nearest') for e in range(3)],-1); nn=nrm(g_(Nw)); pp.append(g_(Xw)+nn*(lift+h))
        P.append(np.stack(pp,2).reshape(-1,3))
    P=np.concatenate(P); f=grid_faces(4,3); I=(f[None]+(np.arange(len(P)//12)*12)[:,None,None]).reshape(-1,3); p=P[I]; ar=np.linalg.norm(np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]),axis=1); I=I[ar>1e-9]; print('小枝',len(c)); C=np.broadcast_to(oklch(.885,.045,62),P.shape); return P,I,vnormals(P,I),C,np.full(len(P),.5)
def hidden():
    """衣装に隠れた肌の頂点（体の間引きの前の網に対する印）。外向きのすぐ先に布がある所"""
    z=np.load(C_+'/skin_full.npz'); P,N=z['P'],z['N']; rest=z['rest']; cl=[]
    for X in (np.load(C_+'/skirt.npz')['X'],np.load(C_+'/top.npz')['X'][:,:-10],np.load(C_+'/top.npz')['sash'],*[x[:,6:-6] for x in np.load(C_+'/sleeves.npy')]): cl.append(X.reshape(-1,3))
    K=KD(np.concatenate(cl)); cand=np.where((rest[:,1]<1.20)&(np.abs(rest[:,0])<.36))[0]; h=np.zeros(len(P),bool); hit=np.zeros(len(cand),bool)
    for t in (.004,.009,.015,.022,.030,.040,.052,.066): hit|=K.query(P[cand]+N[cand]*t,distance_upper_bound=.0065,workers=2)[0]<.0065
    h[cand]=hit   # 足（領域6）は裾の中なので body.cull が丸ごと捨てる
    bare=KD(P[~h][::2]); h[cand]&=bare.query(P[cand],distance_upper_bound=.014,workers=2)[0]>.014   # 見える肌から 14 mm 以内は残す
    return h,rest
def build():
    R=rock(); X=np.load(C_+'/skirt.npz')['X']; tp=np.load(C_+'/top.npz'); sl=np.load(C_+'/sleeves.npy'); parts=[grid_part(X,(.715,.122,13),(.825,.080,42),104000)]; parts.append(grid_part(tp['X'],(.665,.138,12),(.725,.120,17),22000,7)); parts.append(grid_part(tp['sash'],(.600,.145,10),(.600,.145,10),9000,8)); parts.append(sprigs(X))
    for x in sl: parts.append(grid_part(x,(.725,.118,14),(.810,.086,36),15000,9))
    cu=[np.load(C_+f'/cuff{q}.npy') for q in 'LR']
    for x in cu: parts.append(grid_part(x,(.600,.145,10),(.600,.145,10),2600,8))
    Y=hem_band(X,R); np.save(C_+'/hem.npy',Y); a=lace(Y,.040); parts.append(a[:5]); print('裾まわり %.2f m レースの目 %d'%a[5:])
    B=tp['X'][:,:-2]; o=nrm(B[:,-1]-B[:,-1].mean(0)); Y=hem_band(B,None,w=.0150,inside=.004,m=8,ruf=.0014,per=.018,under=-.0010); Y=Y+o[:,None]*(.0016*np.linspace(0,1,8))[None,:,None]; a=lace(Y,.0165); parts.append(a[:5])
    for x in cu: Y=hem_band(x,None,w=.0150,inside=.002,m=8,ruf=.0016,per=.020,under=0); Y=Y+nrm(Y[:,:1]-Y[:,:1].mean(0))*(.0008+.0030*np.linspace(0,1,8))[None,:,None]; a=lace(Y,.0165); parts.append(a[:5])
    n=0; Ps,Is,Ns,Cs,As=[],[],[],[],[]
    for p,i,nn,c,a in parts: Ps.append(p);Is.append(i+n);Ns.append(nn);Cs.append(c);As.append(a);n+=len(p); print('  部品 三角形',len(i))
    I=np.concatenate(Is); write_mesh('dress.msh',np.concatenate(Ps),I,np.concatenate(Ns),np.concatenate(Cs),np.concatenate(As)); print('dress.msh 三角形',len(I))
if __name__=='__main__':
    import body; build(); body.cull(hidden()[0])

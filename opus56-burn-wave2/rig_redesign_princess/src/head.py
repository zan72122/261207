"""頭：肌（B4 の顔 g12_23 と同じ値）、目、まつ毛。塗りは B4 の式を移し、頂点色だけで読めるように少し強めた。
座標は素体の休みの姿勢（dm）で計算し、最後に head_pt で仕上がりの位置へ移す"""
import json, numpy as np
from common import *
import body as B
from body import D, head_pt, head_inv, HEAD
GEN=json.loads(str(D['genome'])); J={str(n):p for n,p in zip(D['joint_names'],D['joint_pos'])}
EYE=D['eye_l'][:3].astype(float); EYER=float(D['eye_l'][3])*1.010; UP=D['lash_up'].astype(float); LO=D['lash_lo'].astype(float)
IRIS=.545*EYER; UP0=UP.copy(); LIFT=.20*IRIS
def lift(X,t,w=1.):
    """上まぶたを少し上げて、目を B4 くらいに開く。目玉の丸みに沿って奥へも引く"""
    X=X.copy(); dy=LIFT*np.sin(np.pi*sat(t))**.75*w; r2=EYER**2-(np.abs(X[:,0])-EYE[0])**2; y0=X[:,1]-EYE[1]; z=lambda y: np.sqrt(np.maximum(r2-np.minimum(y,.75*EYER)**2,(.45*EYER)**2)); dz=np.minimum(0,z(y0+dy)-z(y0)); X[:,1]+=dy; X[:,2]+=dz; return X
UP=lift(UP0,np.clip((np.abs(UP0[:,0])-abs(UP0[0,0]))/(abs(UP0[-1,0])-abs(UP0[0,0])),0,1))
def eye_big(V,k=.13):
    """目のまわりを少し大きくする（肌・目玉・まつ毛に同じ変形をかけるので、すき間は出ない）。遠目でも B4 の目の印象に見えるように"""
    V=np.asarray(V,float).copy(); c=head_pt(EYE); sg=np.where(V[:,0]<0,-1.,1.); q=V*np.stack([sg,sg*0+1,sg*0+1],1); r=np.hypot(q[:,0]-c[0],q[:,1]-c[1]); f=smooth(.034,.015,r)*smooth(0,.013,q[:,0])*smooth(.050,.075,q[:,2]); q=c+(q-c)*(1+k*f)[:,None]; q[:,0]*=sg; return q
def cap(P,F,attrs):
    """開いた縁を中心の点でふさぐ"""
    T=tris(F); n=len(P); e=np.concatenate([T[:,[i,(i+1)%3]] for i in range(3)]); k=e[:,0]*n+e[:,1]; r=e[:,1]*n+e[:,0]; o=e[~np.isin(k,r)]; nx={b:a for a,b in o}; add=[];new=[];na=[[] for _ in attrs]
    while nx:
        s=next(iter(nx)); L=[s]; c=nx.pop(s)
        while c!=s: L.append(c); c=nx.pop(c)
        m=n+len(new); new.append(P[L].mean(0)); [na[i].append(np.asarray(a)[L].mean(0)) for i,a in enumerate(attrs)]
        for a,b in zip(L,L[1:]+L[:1]): add.append((a,b,m))
    return np.r_[P,np.array(new).reshape(-1,3)],np.r_[T,np.array(add,dtype=np.int64).reshape(-1,3)],[np.r_[np.asarray(a),np.array(x).reshape((-1,)+np.asarray(a).shape[1:])] for a,x in zip(attrs,na)]
def lid(Q,L):
    """目の縁の高さ。t=0 目頭 … 1 目尻"""
    ax=np.abs(Q[:,0]); a,b=UP[0],UP[-1]; x0,x1=abs(a[0]),abs(b[0]); o=np.argsort(np.abs(L[:,0])); y=np.interp(ax,np.abs(L[o,0]),L[o,1]); y=np.where(ax>x1,b[1]-.30*(ax-x1),y)
    ok=(np.abs(Q[:,1]-a[1])<.42)&(ax>x0-.10)&(ax<x1+.16)&(Q[:,2]>b[2]-.12); return (ax-x0)/(x1-x0),y,ok
def fold_push(Q):
    t,y,ok=lid(Q,UP); s=np.maximum(0,np.sin(np.pi*sat(t*.80+.12)))**.8; yc=y+.013+.036*s; d=Q[:,1]-yc; m=smooth(-.06,.14,t)*smooth(1.24,1.0,t)*(d>-.06)*(d<.22)*ok
    st=smooth(-.0090,.0090,d); roll=st*np.exp(-np.maximum(0,d)/.050); pl=(1-st)*np.exp(-((d+.010)/.020)**2); return m*(.0062*roll-.0045*pl),m*.0020*smooth(-.004,.006,d)*np.exp(-np.maximum(0,d)/.045)
def brow(Q):
    g=GEN; ax=np.abs(Q[:,0]); a0=-.175+.045*g['brow_x'];b0=.27; t=(ax-abs(EYE[0])-a0)/(b0-a0); tt=sat(t)
    y=EYE[1]+.205+.060*g['brow_y']+.040*g['brow_angle']*(tt-.45)+.050*(1+.7*g['brow_arch'])*np.sin(sat(tt*1.12)*np.pi*.60)-.050*(1+.35*g['brow_arch'])*smooth(.60,1.05,tt); th=mix(.036,.013,smooth(.42,1,t)); return t,(Q[:,1]-y)/th
def paint(Q,lips,ears,mouth,lidm,N):
    eL=EYE; lc=LIPC; nt=NOSET; ax=np.abs(Q[:,0]); G=lambda c,r: gauss(Q,c,r); G2=lambda x,y,z,r: G((x,y,z),r)+G((-x,y,z),r)
    mot=fbm(Q*7,4); L=.845+.008*mot; C=.062+.005*mot; H=53-5*mot
    cheek=G2(.62,nt[1]+.075,eL[2]-.06,(.235,.170,.36)); cheek*=1-.75*sat(G2(.20,nt[1]-.02,eL[2]+.22,(.13,.20,.30)))
    nose=G(nt,(.10,.09,.12)); chin=G((0,lc[1]-.40,lc[2]),(.16,.12,.2)); red=sat(cheek*.54+nose*.26+chin*.16+ears*.45+lidm*.06); L=L-.050*red;C=C+.052*red;H=H-25*red
    und=G2(abs(eL[0]),eL[1]-.17,eL[2]+.1,(.15,.055,.3)); L-=.014*und;H-=8*und
    al=G2(.165,nt[1]-.01,nt[2]-.24,(.035,.075,.06)); L-=.050*al;C+=.012*al;H-=5*al
    # まぶた：二重の溝、目の縁の線
    t,y,ok=lid(Q,UP); s=np.maximum(0,np.sin(np.pi*sat(t*.80+.12)))**.8; yc=.013+.036*s; d=Q[:,1]-y; m=smooth(-.02,.20,t)*smooth(1.12,.90,t)*ok
    veil=m*smooth(-.012,.004,d)*(1-smooth(yc+.01,yc+.085,d)); L-=.016*veil;C+=.002*veil;H-=2*veil; cr=m*np.exp(-((d-yc)/.0120)**2); L-=.085*cr;C+=.012*cr;H-=4*cr
    th=mix(.006,.012,smooth(.05,.90,t))*smooth(1.12,.99,t); liner=smooth(0,.14,t)*smooth(1.07,1.0,t)*(1-smooth(th*.75,th*1.2,d))*smooth(0,.010,d+mix(.040,.006,np.maximum(smooth(.90,1.0,t),smooth(.10,.02,t))))*ok*.95
    t2,y2,ok2=lid(Q,LO); d2=Q[:,1]-y2; sh=np.exp(-((d2+.004)/.010)**2)*smooth(.20,.75,t2)*ok2*smooth(1.02,.86,t2); L-=.10*sh;C+=.014*sh;H-=8*sh; bag=np.exp(-((d2+.070)/.020)**2)*smooth(0,.3,t2)*smooth(1,.7,t2)*ok2; L-=.018*bag;H-=8*bag
    lab=to_oklab(oklch(L,C,H))
    # 眉
    tb,db=brow(Q); pw=np.exp(-np.abs(db)**4*.9)*smooth(-.05,.13,tb)*smooth(1.05,.95,tb)*(Q[:,2]>.5)*(.93+.07*noise(np.stack([(ax*1.0+Q[:,1]*1.4)*60,ax*6,0*ax],-1))); lab=mix(lab,to_oklab(oklch(.395,.062,50)),sat(pw)*.92)
    # 唇：中央が明るく、合わせ目が濃い
    li=smooth(.30,.62,lips+.0*mot); low=Q[:,1]<SEAM(ax); cx=np.exp(-(ax/.13)**2); lp=to_oklab(oklch(.655+.035*low*cx+.015*cx,.126,28.)); seam=np.exp(-((Q[:,1]-SEAM(ax))/.020)**2); lp=mix(lp,to_oklab(oklch(.48,.120,20)),.70*seam); lab=mix(lab,lp,li*.90)
    ms=G2(LIPW*.99,CORN,lc[2]-.13,(.030,.026,.12)); lab[:,0]-=.055*ms; lab[:,1]+=.012*ms
    ed=smooth(.02,.6,mouth); lab=mix(lab,to_oklab(oklch(.44,.115,19)),ed)
    lab=mix(lab,to_oklab(oklch(.285,.040,40)),sat(liner))
    # あごの下・首・生え際のやわらかい影
    nk=smooth(5.62,5.30,Q[:,1])*smooth(-.3,.5,N[:,2]*0+1); lab[:,0]-=.045*nk; lab[:,1]+=.012*nk
    return from_oklab(lab)
def skin():
    global LIPC,NOSET,SEAM,LIPW,CORN
    nc,l=components(B.F,len(B.P0)); hd=[i for i in range(nc) if (np.abs(B.P0[l==i,0]).min()<.02)][0]; F=B.F[(l==hd)[B.F].all(1)]
    F=F[~((D['mouth'][F]>.6).all(1)&(np.abs(B.Q[F,0]).max(1)<.6))]                                # 口の中の袋は使わない
    Q,F,(P,lips,ears,mouth,lidm)=(lambda r:(r[0],r[1],r[2]))(compact(B.Q,F,[B.P0,D['lips'],D['ears'],D['mouth'],D['lids']]))
    # いちばん大きい塊だけ
    nc,l=components(F,len(Q)); k=np.bincount(l).argmax(); F=F[(l[F]==k).all(1)]; Q,F,(P,lips,ears,mouth,lidm)=(lambda r:(r[0],r[1],r[2]))(compact(Q,F,[P,lips,ears,mouth,lidm]))
    lm=lips>.5; LIPC=Q[lm].mean(0); LIPW=np.abs(Q[lm,0]).max(); CORN=Q[lm][np.abs(Q[lm,0]).argmax(),1]; s=(np.abs(Q[:,0])<.1)&(Q[:,1]>LIPC[1]+.12)&(Q[:,1]<EYE[1]); NOSET=Q[s][Q[s,2].argmax()]
    # 唇の合わせ目：開いた縁（口の袋を外した跡）の高さ
    e=np.concatenate([F[:,[i,(i+1)%4]] for i in range(4)]); u,c=np.unique(np.sort(e,1),axis=0,return_counts=True); b=np.unique(u[c==1]); b=b[Q[b,1]>5.6]; b=b[np.argsort(np.abs(Q[b,0]))]; bx,by=np.abs(Q[b,0]),Q[b,1]; pf=np.polyfit(bx,by,4) if len(b)>6 else [LIPC[1]]
    SEAM=lambda ax: np.polyval(pf,np.minimum(ax,bx.max() if len(b)>6 else 1)); print('  lip',LIPC.round(3),'w',LIPW.round(3),'nose',NOSET.round(3),'mouth edge',len(b))
    for _ in range(3): Q,F,(P,lips,ears,mouth,lidm)=catmull_clark(Q,F,[P,lips,ears,mouth,lidm])
    ax=np.abs(Q[:,0]); d=Q[:,1]-SEAM(ax); cl=.0085*smooth(-.085,-.012,d)*smooth(.020,.0,d)*smooth(.03,.11,ax)*smooth(LIPW*1.02,LIPW*.86,ax)*(Q[:,2]>LIPC[2]-.30)*(np.abs(d)<.09); Q=Q+np.stack([0*cl,cl,0*cl],1); P=P+np.stack([0*cl,cl*S*HEAD,0*cl],1)      # 下唇をほんの少し持ち上げて、口の合わせ目のすき間を閉じる
    t,y,ok=lid(Q,UP0); d=Q[:,1]-y; q=lift(Q,t,smooth(-.085,-.020,d)*smooth(.24,.02,d)*ok); P=P+(q-Q)*S*HEAD; Q=q
    N=vnormals(P,F); a,b=fold_push(Q); P=P+N*(a*S*HEAD*1.15)[:,None]-np.array([0,1.,0])*(b*S*HEAD*1.15)[:,None]
    P,T,(Q,lips,ears,mouth,lidm)=cap(P,F,[Q,lips,ears,mouth,lidm]); P=eye_big(P); N=vnormals(P,T); C=paint(Q,lips,ears,mouth,lidm,N); return P,T,C,N
def eyes():
    """白目と虹彩。目線はわずかに内向き。瞳の上に小さな光を描く"""
    r=EYER*S*HEAD; ir=IRIS/EYER; na=84; ro=np.array([.10,.19,.27,.325,.365,.40,.435,.48,.525,.57,.615,.66,.71,.76,.81,.86,.91,.95,.985,1.015,1.045,1.10,1.18,1.28,1.40,1.54]); th=np.r_[np.arcsin(ro*ir),np.linspace(np.arcsin(1.54*ir),np.pi*.80,9)[1:]]; nr=len(th)+1; a=np.arange(na)/na*2*np.pi; TH,A=np.meshgrid(th,a,indexing='ij')
    q=np.stack([np.sin(TH)*np.cos(A),np.sin(TH)*np.sin(A),np.cos(TH)],-1).reshape(-1,3); q=np.r_[[[0,0,1.]],q,[[0,0,-.8]]]; n=(nr-2)*na
    F=[(0,1+i,1+(i+1)%na) for i in range(na)]; g=grid_tri(nr-2,na)+1; F=np.r_[np.array(F),g,np.array([(1+(nr-3)*na+i,len(q)-1,1+(nr-3)*na+(i+1)%na) for i in range(na)])]
    rho=np.hypot(q[:,0],q[:,1])/ir; an=np.arctan2(q[:,1],q[:,0]); front=q[:,2]>0; bul=np.where(front,.030*np.maximum(0,1-(rho/1.12)**2)**.8,0); pos=q*(1+bul)[:,None]*r
    t=rho; fib=fbm(np.stack([np.cos(an)*9,np.sin(an)*9,t*1.6],-1),4); f2=noise(np.stack([np.cos(an)*26,np.sin(an)*26,t*2.4],-1)); pup=.40
    inner=to_oklab(oklch(.53,.052,150)); mid=to_oklab(oklch(.485+.09*fib+.05*f2,.052,205)); outer=to_oklab(oklch(.25,.038,235)); lab=mix(np.broadcast_to(inner,mid.shape),mid,smooth(pup-.02,pup+.24,t+.06*fib)); lab=mix(lab,outer,smooth(.70,.97,t+.04*fib)); up=smooth(-.35,.95,q[:,1]/ir); lab[:,0]-=.17*up*(t<1.05); lab[:,0]+=.07*smooth(.1,-.8,q[:,1]/ir)*smooth(.95,.6,t)
    lab=mix(np.broadcast_to(to_oklab(oklch(.165,.030,280)),lab.shape),lab,smooth(pup-.035,pup+.035,t))
    sc=to_oklab(oklch(.925,.012,70)); wh=mix(np.broadcast_to(sc,lab.shape),np.broadcast_to(to_oklab(oklch(.79,.040,28)),lab.shape),smooth(.72,.98,np.abs(q[:,0]))*.8); wh[:,0]-=.20*smooth(.02,.52,q[:,1]); wh[:,2]-=.02*smooth(.02,.52,q[:,1])
    lab=mix(lab,wh,smooth(.985,1.045,t)*front+(~front)); lab=mix(lab,wh,(~front).astype(float))
    for (cx,cy,rr,k) in((.25,.30,.155,1.),(-.32,-.34,.090,.35)): d=np.hypot(q[:,0]/ir-cx,q[:,1]/ir-cy); lab=mix(lab,to_oklab(oklch(.965,.012,85)),smooth(rr*1.18,rr*.80,d)*k*front)
    C=from_oklab(lab); P=[];Ts=[]
    c=head_pt(EYE); yaw=np.radians(-1.5); R=np.array([[np.cos(yaw),0,np.sin(yaw)],[0,1,0],[-np.sin(yaw),0,np.cos(yaw)]]); V=eye_big(pos@R.T+c); N=vnormals(V,F)
    from cloth import two
    return two(V,F,C,N)
def grid_tri(nr,na):
    i,j=np.meshgrid(np.arange(nr-1),np.arange(na),indexing='ij'); a=i*na+j;b=i*na+(j+1)%na;c=(i+1)*na+(j+1)%na;d=(i+1)*na+j; return np.r_[np.stack([a,d,c],-1).reshape(-1,3),np.stack([a,c,b],-1).reshape(-1,3)]
def spline(P,t):
    from scipy.interpolate import CubicSpline
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; s/=s[-1]; return CubicSpline(s,P)(t)
def lashes():
    """上まつ毛：目の縁に沿った 1 枚の立体。目尻ほど長く、3 つの先が外へ跳ねる"""
    n=120; t=np.linspace(.03,1.0,n); L=spline(UP,t); e=norm(EYE); fw=np.array([0,0,1.]);up=np.array([0,1.,0]);out=np.array([1.,0,0]); rad=norm(L-EYE)
    ln=mix(.009,.047,smooth(.05,.90,t)); pk=np.maximum.reduce([np.maximum(0,1-np.abs(t-c)/w) for c,w in((.46,.046),(.57,.046),(.675,.046),(.775,.044),(.87,.042),(.958,.038))]); ln=ln*(.13+.95*pk**1.5*smooth(.34,.60,t)); fan=mix(-.35,1.25,t)[:,None]; d0=norm(fw*.75+out*fan*.75+up*.02); m=9; rows=[]
    for k in range(m):
        u=k/(m-1); c=L+up*.0035+d0*(ln*u)[:,None]+up*(ln*.85*u**1.6)[:,None]+out*(ln*.18*u*u*np.maximum(fan[:,0],0))[:,None]; th=.0046*(1-u**1.4)+.0010; rows.append((c-rad*(.012*(1-u)),th))
    top=np.stack([c+up*th for c,th in rows]);bot=np.stack([c-up*th*.9 for c,th in rows]); ring=np.concatenate([top,bot[::-1]],0)  # (2m, n, 3)
    M=2*m; V=ring.transpose(1,0,2).reshape(-1,3); F=grid_tri(n,M); a=len(V); V=np.r_[V,ring[:,0].mean(0)[None],ring[:,-1].mean(0)[None]]; F=np.r_[F,np.array([(a,j,(j+1)%M) for j in range(M)]),np.array([(a+1,(n-1)*M+(j+1)%M,(n-1)*M+j) for j in range(M)])]
    P=eye_big(head_pt(V)); vol=(np.cross(P[F[:,0]],P[F[:,1]])*P[F[:,2]]).sum()
    if vol<0: F=F[:,::-1]
    N=vnormals(P,F); from cloth import two
    return two(P,F,np.broadcast_to(oklch(.300,.045,42),P.shape).copy(),N)
def rho_of(V):
    """目玉の表面の頂点について、黒目の中心からの隔たり（輪郭で 1）。それ以外は nan"""
    V=np.asarray(V); d=V*np.where(V[:,:1]<0,[[-1.,1,1]],[[1.,1,1]])-head_pt(EYE); L=np.linalg.norm(d,axis=1); d=d/np.maximum(L,1e-9)[:,None]; r=np.hypot(d[:,0],d[:,1])/(IRIS/EYER); r[(d[:,2]<0)|(np.abs(L-EYER*S*HEAD*1.13)>.0012)]=np.nan; return r
def iris(V):
    """黒目のまわり（輪郭・瞳孔のふち・光の点）の頂点。全体の間引きで動かさない"""
    r=rho_of(V); return (r>.15)&(r<1.12)
def importance(V):
    """見る人の目が行く所（目のまわり・眉・唇・鼻先）の色と陰影を、間引きで優先して残す。頭の後ろと首は軽くする"""
    V=np.asarray(V); e=head_pt(EYE); x=np.abs(V[:,0]); g=lambda c,r: np.exp(-(((x-c[0])/r[0])**2+((V[:,1]-c[1])/r[1])**2)**2); f=V[:,2]>e[2]-.035
    return .55+f*(2.6*np.maximum(np.maximum(g((e[0],e[1]+.004),(.026,.024)),.8*g((e[0]+.001,e[1]+.030),(.030,.013))),1.5*g((0,e[1]-.043),(.030,.016)))+.6*g((0,e[1]-.02),(.05,.05)))
def register(reg):
    import sys; m=sys.modules[__name__]
    reg('skin',m,skin,46000,wc=1.0,imp=importance,gw=.24); reg('eyes',m,eyes,20000,wc=2.0,gw=1.2); reg('lashes',m,lashes,2400,gw=.5)

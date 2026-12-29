"""頭：肌（B4 の顔 g12_23 と同じ値）、目、まつ毛。塗りは B4 の式を移し、頂点色だけで読めるように少し強めた。
座標は素体の休みの姿勢（dm）で計算し、最後に head_pt で仕上がりの位置へ移す"""
import json, numpy as np
from common import *
import body as B
from body import D, head_pt, head_inv, HEAD, big, small, HK
GEN=json.loads(str(D['genome'])); J={str(n):p for n,p in zip(D['joint_names'],D['joint_pos'])}
EYE=D['eye_l'][:3].astype(float); EYER=float(D['eye_l'][3])*1.010; UP=D['lash_up'].astype(float); LO=D['lash_lo'].astype(float)
IRIS=.545*EYER; UP0=UP.copy(); LIFT=.50*IRIS
def lift(X,t,w=1.):
    """上まぶたを少し上げて、目を B4 くらいに開く。目玉の丸みに沿って奥へも引く"""
    X=X.copy(); dy=LIFT*np.sin(np.pi*sat(t))**.75*w; r2=EYER**2-(np.abs(X[:,0])-EYE[0])**2; y0=X[:,1]-EYE[1]; z=lambda y: np.sqrt(np.maximum(r2-np.minimum(y,.75*EYER)**2,(.45*EYER)**2)); dz=np.minimum(0,z(y0+dy)-z(y0)); X[:,1]+=dy; X[:,2]+=dz; return X
UP=lift(UP0,np.clip((np.abs(UP0[:,0])-abs(UP0[0,0]))/(abs(UP0[-1,0])-abs(UP0[0,0])),0,1))
# ---- 顔の変形：目を大きく、鼻と口を小さく、頬をふっくら（元の顔を、絵本の姫の比率へ寄せる）。数値は 1.32 倍の頭での m
EYE_K=.46; EYE_D=np.array([.0042,-.0052,-.0030])
EC0=small(head_pt(EYE)); EC=big(EC0+EYE_D); ER=EYER*S*HEAD*(1+EYE_K)
def s5(a,b,x): t=sat((x-a)/(b-a)); return t*t*t*(t*(6*t-15)+10)
def warp(V,eye=1.):
    V=small(V); sg=np.where(V[:,0]<0,-1.,1.); q=V*np.stack([sg,sg*0+1,sg*0+1],1); fz=smooth(.030,.080,q[:,2])
    # 目：中心まわりに一様に拡大し、広い範囲でなだらかに元へ戻す
    c=EC0; r=np.hypot((q[:,0]-c[0])*1.05,(q[:,1]-c[1])*1.0); f=eye*s5(.0640,.0150,r)*s5(.0,.0215,q[:,0])*fz; q=q+((q-c)*EYE_K*[1,1,1]+EYE_D)*f[:,None]
    # 口：小さく、口角を上げる
    c=np.array([0,1.0255,.112]); f=np.exp(-(((q-c)/[.034,.018,.04])**2).sum(1)**1.3)*fz; q[:,0]*=1-MOUTH_K*f; q[:,1]=c[1]+(q[:,1]-c[1])*(1-.06*f)+.0074*f*smooth(.001,.022,q[:,0])**1.25+.0018*f
    # あごを短く小さく、頬から下をなだらかに細く
    f=smooth(1.045,.990,q[:,1])*smooth(.950,.985,q[:,1])*smooth(.02,.07,q[:,2]); q[:,0]*=1-.09*f; q[:,1]+=.0050*f*smooth(1.03,1.0,q[:,1])
    q[:,0]*=sg; return big(q)
MOUTH_K=.20
def unwarp(X,p0):
    p=p0.copy()
    for _ in range(24): p=p+.8*(X-warp(p))
    return p
def soften(P,F,Q,lips,ears):
    """目の縁と唇だけを新しい大きさで置き、あいだの肌を薄板のように張り直してから、小さな丸い鼻と頬を足す（元の素体の小鼻・頬の線は残さない）。返すのは変形後の位置と、それに対応する元の座標"""
    import scipy.sparse as sp; from scipy.sparse.linalg import spsolve
    t,y,ok=lid(Q,UP0); d=Q[:,1]-y; q=lift(Q,t,smooth(-.085,-.020,d)*smooth(.24,.02,d)*ok); P=P+(q-Q)*S*HEAD; Q=q
    full=small(warp(P)); base=small(warp(P,0.)); p=base.copy(); n=len(P); A=lap(F,n); keep=(A@(lips>.25).astype(float)>.2)|(lips>.1); c=EC0+EYE_D; x,y,z=np.abs(full[:,0]),full[:,1],full[:,2]
    p0=small(P); p0[:,0]=np.abs(p0[:,0]); rim=lambda L: (lambda q: np.stack([np.interp(np.linspace(0,1,80),np.linspace(0,1,len(q)),np.abs(q[:,k])) for k in range(3)],1))(small(head_pt(L))); dist=lambda R1:np.sqrt(((p0[:,None,:2]-R1[None,:,:2])**2).sum(-1)).min(1); dr=np.minimum(dist(rim(UP)),dist(rim(LO))*RIM/.0011); r=np.hypot((p0[:,0]-EC0[0])/1.55,p0[:,1]-EC0[1]); ring=((dr<RIM)|(r<.0060))&(z>.05); p[ring]=full[ring]; p[keep]=full[keep]; xb,yb,zb=np.abs(base[:,0]),base[:,1],base[:,2]
    free=(zb>.045)&(yb>1.004)&(yb<1.118)&(ears<.05)&~keep&~ring; L=A-sp.identity(n); lam=LAM*(1-np.exp(-((xb/.024)**2+((yb-1.056)/.022)**2)**2))*smooth(.014,.034,np.hypot((xb-c[0])/1.3,yb-c[1])); M=(L.T@L+sp.diags(lam)).tocsr(); f=np.where(free)[0]; k=np.where(~free)[0]; X=p.copy(); X[f]=spsolve(M[f][:,f].tocsc(),(lam[:,None]*p)[f]-M[f][:,k]@p[k])
    x,y=np.abs(X[:,0]),X[:,1]; w=free*1.; g=lambda cx,cy,rx,ru,rd: np.exp(-((x-cx)/rx)**2-((y-cy)/np.where(y>cy,ru,rd))**2)
    X[:,2]+=w*(NOSE_A*g(0,NOSE_Y,.0095,.0115,.0066)+.0026*g(0,NOSE_Y+.024,.0080,.022,.014)+.0020*g(.0085,NOSE_Y-.0025,.0050,.0050,.0042)+CHEEK*g(.036,1.047,.020,.020,.020)+.0016*g(0,1.002,.012,.010,.010)); X[:,1]+=w*.0016*g(0,NOSE_Y-.0045,.0085,.008,.006)
    X[:,2]+=w*LIDF*g(c[0],c[1]+.0230,.0200,.0110,.0080); X=smooth_verts(X,F,w*.5,3); X=smooth_verts(X,F,w*g(.006,NOSE_Y-.004,.008,.006,.006)*.8,14); X=big(X); P1=unwarp(X,P); return X,Q+(P1-P)/(S*HEAD)
NOSE_A=.0085; RIM=.0017; LIDF=.0036; NOSE_Y=1.0545; LAM=.012; CHEEK=.0020
eye_big=warp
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
    t,y,ok=lid(Q,UP); s=np.maximum(0,np.sin(np.pi*sat(t*.80+.12)))**.8; yc=y+.013+.036*s; d=Q[:,1]-yc; m=smooth(.10,.38,t)*smooth(1.06,.72,t)*(d>-.06)*(d<.22)*ok
    st=smooth(-.0090,.0090,d); roll=st*np.exp(-np.maximum(0,d)/.050); pl=(1-st)*np.exp(-((d+.010)/.020)**2); return m*(.0062*roll-.0045*pl),m*.0020*smooth(-.004,.006,d)*np.exp(-np.maximum(0,d)/.045)
def brow(Q):
    g=GEN; ax=np.abs(Q[:,0]); a0=-.120+.045*g['brow_x'];b0=.235; t=(ax-abs(EYE[0])-a0)/(b0-a0); tt=sat(t)
    y=EYE[1]+.232+.060*g['brow_y']+.040*g['brow_angle']*(tt-.45)+.050*(1+.7*g['brow_arch'])*np.sin(sat(tt*1.12)*np.pi*.60)-.050*(1+.35*g['brow_arch'])*smooth(.60,1.05,tt)+.062*(1-tt)**2-.012*tt; th=mix(.0235,.0100,smooth(.35,1,t))*mix(.6,1,smooth(0,.25,t)); return t,(Q[:,1]-y)/th
def paint(Q,lips,ears,mouth,lidm,N):
    eL=EYE; lc=LIPC; nt=NOSET; ax=np.abs(Q[:,0]); G=lambda c,r: gauss(Q,c,r); G2=lambda x,y,z,r: G((x,y,z),r)+G((-x,y,z),r)
    mot=fbm(Q*7,4); L=.868+.006*mot; C=.050+.004*mot; H=52-5*mot
    cheek=G2(.53,nt[1]+.030,eL[2]-.02,(.200,.150,.40)); cheek*=1-.75*sat(G2(.20,nt[1]-.02,eL[2]+.22,(.13,.20,.30)))
    nose=G(nt,(.10,.09,.12)); chin=G((0,lc[1]-.40,lc[2]),(.16,.12,.2)); red=sat(cheek*.80+nose*.22+chin*.14+ears*.45+lidm*.06); L=L-.050*red;C=C+.052*red;H=H-25*red
    und=G2(abs(eL[0]),eL[1]-.17,eL[2]+.1,(.15,.055,.3)); L-=.014*und;H-=8*und
    al=G2(.165,nt[1]-.01,nt[2]-.24,(.035,.075,.06)); L-=.030*al;C+=.014*al;H-=5*al
    # まぶた：二重の溝、目の縁の線
    t,y,ok=lid(Q,UP); s=np.maximum(0,np.sin(np.pi*sat(t*.80+.12)))**.8; yc=.013+.036*s; d=Q[:,1]-y; m=smooth(.10,.38,t)*smooth(1.12,.90,t)*ok
    veil=m*smooth(-.012,.004,d)*(1-smooth(yc+.01,yc+.085,d)); L-=.006*veil;C+=.002*veil;H-=2*veil; cr=m*np.exp(-((d-yc)/.0170)**2); L-=.034*cr;C+=.010*cr;H-=5*cr
    th=mix(.006,.012,smooth(.05,.90,t))*smooth(1.12,.99,t); liner=smooth(0,.14,t)*smooth(1.07,1.0,t)*(1-smooth(th*.75,th*1.2,d))*smooth(0,.010,d+mix(.040,.006,np.maximum(smooth(.90,1.0,t),smooth(.10,.02,t))))*ok*.40
    t2,y2,ok2=lid(Q,LO); d2=Q[:,1]-y2; sh=np.exp(-((d2+.004)/.010)**2)*smooth(.20,.75,t2)*ok2*smooth(1.02,.86,t2); L-=.055*sh;C+=.014*sh;H-=8*sh; bag=np.exp(-((d2+.070)/.020)**2)*smooth(0,.3,t2)*smooth(1,.7,t2)*ok2; L-=.006*bag;H-=8*bag
    lab=to_oklab(oklch(L,C,H))
    # 眉
    tb,db=brow(Q); pw=np.exp(-np.abs(db)**4*.9)*smooth(-.05,.13,tb)*smooth(1.05,.78,tb)*(Q[:,2]>.5)*(.93+.07*noise(np.stack([(ax*1.0+Q[:,1]*1.4)*60,ax*6,0*ax],-1))); lab=mix(lab,to_oklab(oklch(.500,.080,56)),sat(pw)*.88)
    # 唇：中央が明るく、合わせ目が濃い
    li=smooth(.30,.62,lips+.0*mot); low=Q[:,1]<SEAM(ax); cx=np.exp(-(ax/.13)**2); lp=to_oklab(oklch(.680+.035*low*cx+.015*cx,.122,18.)); seam=np.exp(-((Q[:,1]-SEAM(ax))/.020)**2); lp=mix(lp,to_oklab(oklch(.52,.115,14)),.55*seam); lab=mix(lab,lp,li*.90)
    ms=G2(LIPW*.99,CORN,lc[2]-.13,(.030,.026,.12)); lab[:,0]-=.055*ms; lab[:,1]+=.012*ms
    ed=smooth(.02,.6,mouth); lab=mix(lab,to_oklab(oklch(.56,.125,18)),ed)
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
    P,Q=soften(P,F,Q,lips,ears)
    for _ in range(3): Q,F,(P,lips,ears,mouth,lidm)=catmull_clark(Q,F,[P,lips,ears,mouth,lidm])
    ax=np.abs(Q[:,0]); d=Q[:,1]-SEAM(ax); cl=.0085*smooth(-.085,-.012,d)*smooth(.020,.0,d)*smooth(.03,.11,ax)*smooth(LIPW*1.02,LIPW*.86,ax)*(Q[:,2]>LIPC[2]-.30)*(np.abs(d)<.09); Q=Q+np.stack([0*cl,cl,0*cl],1); P=P+np.stack([0*cl,cl*S*HEAD,0*cl],1)      # 下唇をほんの少し持ち上げて、口の合わせ目のすき間を閉じる
    N=vnormals(P,F); a,b=fold_push(Q); P=P+N*(a*S*HEAD*.0)[:,None]-np.array([0,1.,0])*(b*S*HEAD*.0)[:,None]
    P,F,(Q,lips,ears,mouth,lidm)=bust(P,F,[Q,lips,ears,mouth,lidm])
    P,T,(Q,lips,ears,mouth,lidm)=cap(P,F,[Q,lips,ears,mouth,lidm]); N=vnormals(P,T); C=paint(Q,lips,ears,mouth,lidm,N); w=inner(P,N); wall=np.broadcast_to(to_oklab(oklch(.880,.022,42)),C.shape); C=from_oklab(mix(to_oklab(C),wall,w)); return P,T,C,N
def inner(P,N):
    """まぶたの裏側（目玉の方を向いた面）。白目の続きの色に塗り、斜めから見ても黒いすき間に見えないようにする"""
    q=P*np.where(P[:,:1]<0,[[-1.,1,1]],[[1.,1,1]])-EC; n=N*np.where(P[:,:1]<0,[[-1.,1,1]],[[1.,1,1]]); r=np.linalg.norm(q,axis=1); return smooth(.10,-.20,(n*q).sum(1)/np.maximum(r,1e-6))*smooth(ER*1.7,ER*1.5,r)*(q[:,2]>-ER*.3)
def bust(P,F,attrs,nr=12):
    """首の下の縁から、鎖骨・肩の付け根・胸元の肌を 1 枚で広げる（先は身頃の内側に隠れる）"""
    e=np.concatenate([F[:,[i,(i+1)%4]] for i in range(4)]); n=len(P); k=e[:,0]*n+e[:,1]; r=e[:,1]*n+e[:,0]; o=e[~np.isin(k,r)]; o=o[P[o[:,0],1]<.99]; nx={b:a for a,b in o}; s=next(iter(nx)); L=[s]; c=nx[s]
    while c!=s: L.append(c); c=nx[c]
    L=np.array(L); X=P[L]; th=np.arctan2(X[:,0],X[:,2]-.012); m=len(L); sn,cs=np.sin(th),np.cos(th)
    # 目標の縁：身頃の上端のすぐ内側へなめらかにつなぎ、そこから身頃の裏へ少しだけ続ける（表へは出ない）
    from garment import bod_pt, top_y
    ty=top_y(th); E=bod_pt(th,ty,-.0010); E2=bod_pt(th,ty-.010,-.0010)
    nb=[F[(F==v).any(1)] for v in L[::16]]; up=np.array([P[np.unique(f)].mean(0)-P[v] for f,v in zip(nb,L[::16])]); up=np.stack([np.interp(np.arange(m),np.arange(0,m,16),up[:,j],period=m) for j in range(3)],1); t0=-norm(up); d=np.linalg.norm(E-X,axis=1)[:,None]
    t1=norm(E2-E); n1=nr-3; u=np.linspace(0,1,n1+1)[1:,None,None]; R=(2*u**3-3*u**2+1)*X+(u**3-2*u**2+u)*t0*d*.9+(3*u**2-2*u**3)*E+(u**3-u**2)*t1*d*.75
    R=np.concatenate([R]+[bod_pt(th,ty-dy,-.0010-of)[None] for dy,of in((.006,.0018),(.014,.0035),(.026,.0050))])
    # 鎖骨のわずかな山
    q=R.copy(); cl=np.exp(-((np.abs(q[...,0])-.045)/.030)**2-((q[...,1]-(.925+.10*(np.abs(q[...,0])-.045)))/.0055)**2)*(q[...,2]>.03); R[...,2]+=.0011*cl; R[...,1]+=.0006*cl
    id0=np.concatenate([L[None],n+np.arange(nr*m).reshape(nr,m)]); a=id0[:-1];b=np.roll(id0,-1,1)[:-1];c=np.roll(id0,-1,1)[1:];dd=id0[1:]; G=np.stack([a,b,c,dd],-1).reshape(-1,4)
    f0=F[(F==L[0]).any(1)&(F==L[1]).any(1)][0].tolist(); same=f0[(f0.index(L[0])+1)%4]==L[1]
    if same: G=G[:,::-1]
    Pn=np.r_[P,R.reshape(-1,3)]; out=[]
    for at in attrs:
        at=np.asarray(at); out.append(np.r_[at,head_inv(R.reshape(-1,3)) if at.ndim==2 else np.zeros(nr*m)])
    return Pn,np.r_[F,G],out
def eyes():
    """目玉：白目・虹彩・瞳。回しても形が崩れない正しい球。光の点は別の小さな板で、頭の骨に付けて動かさない"""
    ir=.600; na=44; ro=np.array([.12,.27,.36,.40,.45,.55,.66,.77,.87,.94,.985,1.03,1.09,1.22,1.42,1.62]); th=np.r_[np.arcsin(ro*ir),np.pi*.46,np.pi*.60]; nr=len(th)+1; a=np.arange(na)/na*2*np.pi; TH,A=np.meshgrid(th,a,indexing='ij')
    q=np.r_[[[0,0,1.]],np.stack([np.sin(TH)*np.cos(A),np.sin(TH)*np.sin(A),np.cos(TH)],-1).reshape(-1,3)]
    F=np.r_[np.array([(0,1+i,1+(i+1)%na) for i in range(na)]),grid_tri(nr-1,na)+1]
    rho=np.hypot(q[:,0],q[:,1])/ir; an=np.arctan2(q[:,1],q[:,0]); bul=.022*np.maximum(0,1-(rho/1.10)**2)**.8; pos=q*(1+bul)[:,None]*ER; t=rho
    fib=np.sin(an*22)*.5+np.sin(an*13+1.)*.35+np.sin(an*9+2.2)*.3; pup=.405; up=smooth(-.2,.9,q[:,1]/ir)
    deep=to_oklab(oklch(.36,.085,252)); mid=to_oklab(oklch(.555,.108,236)); lit=to_oklab(oklch(.755,.105,212)); rim=to_oklab(oklch(.29,.060,262))
    lab=mix(np.broadcast_to(mid,q.shape),lit,(smooth(.35,-.75,q[:,1]/ir)*smooth(1.02,.62,t)+.16*fib*smooth(.42,.6,t)*smooth(.95,.8,t)).clip(0,1)); lab=mix(lab,deep,up*.72); lab=mix(lab,rim,smooth(.84,.97,t)); lab=mix(lab,to_oklab(oklch(.205,.040,268)),smooth(pup+.035,pup-.035,t))
    wh=np.broadcast_to(to_oklab(oklch(.955,.010,80)),lab.shape).copy(); wh=mix(wh,np.broadcast_to(to_oklab(oklch(.85,.030,35)),lab.shape),smooth(.72,.98,np.abs(q[:,0]))*.8); sh=smooth(.10,.62,q[:,1]); wh[:,0]-=.16*sh; wh[:,2]-=.022*sh
    lab=mix(lab,wh,smooth(.975,1.04,t)); V=pos+EC; N=norm(q+0*pos); return V,F,from_oklab(lab),N
def glints():
    """瞳の上の光の点（大小 2 つ）。目玉のすぐ外に浮かせ、視線が動いても上に残る"""
    o=[]
    for cx,cy,r in((.185,.235,.115),(-.20,-.215,.058)):
        n=12; a=np.arange(n)/n*2*np.pi; xy=np.r_[[[cx,cy]],np.stack([cx+r*np.cos(a),cy+r*1.08*np.sin(a)],1)]; z=np.sqrt(1-(xy**2).sum(1)); q=np.c_[xy,z]; o.append((EC+q*ER*1.034,np.array([(0,1+i,1+(i+1)%n) for i in range(n)]),np.broadcast_to(oklch(.985,.008,90),(n+1,3)).copy(),np.broadcast_to([0,.3,.95],(n+1,3)).copy()))
    return join(o)
def grid_tri(nr,na):
    i,j=np.meshgrid(np.arange(nr-1),np.arange(na),indexing='ij'); a=i*na+j;b=i*na+(j+1)%na;c=(i+1)*na+(j+1)%na;d=(i+1)*na+j; return np.r_[np.stack([a,d,c],-1).reshape(-1,3),np.stack([a,c,b],-1).reshape(-1,3)]
def spline(P,t):
    from scipy.interpolate import CubicSpline
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; s/=s[-1]; return CubicSpline(s,P)(t)
def lashes():
    """上まつ毛：目の縁に沿った 1 枚の帯。目尻へ向かって太くなり、外上へ跳ねて細く終わる。跳ねの下に短い先をもう 1 つ"""
    fw=np.array([0,0,1.]);up=np.array([0,1.,0]);out=np.array([1.,0,0]); o=[]
    for t1,dr,ln0,ln1,wm,n0 in((.90,out*.052+up*.040-fw*.036,.02,1.,1.,20),(.975,out*.034+up*.008-fw*.022,.80,1.,.62,5)):
        t=np.linspace(ln0,t1,n0); L=spline(UP,t); L=L+(up*.0040+fw*.0045)[None]; dv=L[-1]-L[-2]; k=8; s_=np.linspace(0,1,k+1)[1:,None]; T0=norm(dv)*np.linalg.norm(dr); E=L[-1]+T0*(s_-s_**2)*.8+dr*s_**1.5+T0*0; C=np.r_[L,E]; m=len(C); g=np.r_[np.linspace(0,1,n0)*.75,.75+.25*s_[:,0]]
        w=(mix(.0050,.0245,smooth(.12,.74,g)) if ln0<.5 else mix(.004,.0135,smooth(0,.6,g)))*np.sqrt(np.maximum(0,1-np.clip((g-.72)/.28,0,1)**1.7)); w=np.maximum(w,.0006); fan=mix(-.35,1.0,np.clip(g/.75,0,1)); ff=(smooth(.15,.75,g) if ln0<.5 else 0*g+1)[:,None]; d0=norm(fw*(.05+.50*ff)+out*(fan*.55)[:,None]*(.3+.7*ff)+up*.45); rad=norm(C-EYE); Tn=norm(np.gradient(C,axis=0)); d0=norm(d0-Tn*(d0*Tn).sum(1,keepdims=True)); nn=np.cross(Tn,d0); rows=[]
        for u,h in((-.30,.0),(.15,.0032),(1.,.0),(.15,-.0032)): rows.append(C+d0*(w*u)[:,None]+nn*(h*np.minimum(1,w/.010))[:,None])
        V=np.stack(rows,1).reshape(-1,3); F=grid_tri(m,4); P=warp(head_pt(V)); F=orient(P,F); o.append((P,F,np.broadcast_to(oklch(.330,.055,42),P.shape).copy(),vnormals(P,F)))
    return join(o)
def lid_angles(P):
    """目玉の中心まわりの仰角で、まぶたの縁との位置関係を返す"""
    p=np.asarray(P,float)*np.where(np.asarray(P)[:,:1]<0,[[-1.,1,1]],[[1.,1,1]]); u=warp(head_pt(UP)); l=warp(head_pt(np.r_[UP[:1],LO,UP[-1:]])); el=lambda q: np.degrees(np.arctan2(q[:,1]-EC[1],np.maximum(q[:,2]-EC[2],1e-4)))
    x=p[:,0]; ou,ol=np.argsort(u[:,0]),np.argsort(l[:,0]); eu=np.interp(x,u[ou,0],el(u)[ou]); e2=np.interp(x,l[ol,0],el(l)[ol]); win=smooth(u[0,0]-.0035,u[0,0]+.0015,x)*smooth(u[-1,0]+.0040,u[-1,0]-.0010,x); return el(p),eu,e2,win,p
def lid_max():
    p=warp(head_pt(UP)); e,eu,el,w,_=lid_angles(p); return float((eu-el).max())
LIDMAX=lid_max()
def w_face(P,kind='skin'):
    """顔の骨への重み：上まぶた（全部・半分の 2 段）、下まぶた、眉、口角"""
    import skeleton as K
    e,eu,el,win,p=lid_angles(P); W=np.zeros((len(P),K.NB)); x,y,z=p.T; r=np.linalg.norm(p-EC,axis=1); near=(z>EC[2]-.006)*smooth(ER*1.80,ER*1.45,r)
    m=np.clip((eu-el)/LIDMAX,0,1); mid=(eu+el)/2; upw=np.where(e>mid,1-smooth(1.,34.,e-eu),0)*m*win*near; low=np.where(e<=mid,1-smooth(0.,30.,el-e),0)*win*near
    if kind=='lash': upw=.955*np.clip(m,0,1); low=0*low
    half=np.where(upw<.5,2*upw,2-2*upw); full=np.where(upw>.5,2*upw-1,0)
    q=small(p); xs,ys,zs=q.T; br=np.exp(-(((xs-.034)/.020)**2+((y-REFB[1])/HK/.0085)**2)**1.3)*(zs>.06); mo=np.exp(-(((xs-.0205)/.0125)**2+((ys-1.0265)/.0120)**2)**1.0)*(zs>.05); ck=np.exp(-(((xs-.040)/.018)**2+((ys-1.048)/.016)**2))*(zs>.05)*.45; mo=np.maximum(mo,ck*(1-near*0))
    for s,g in(('L',P[:,0]>=0),('R',P[:,0]<0)):
        for n,w in(('lid',full),('lidh',half),('lolid',low),('brow',br*(1-half-full)),('mouth',mo*(1-low)*(1-half-full))): W[g,K.IX[n+s]]+=w[g]
    s=np.maximum(W.sum(1),1e-9); k=np.minimum(1,1/s); W*=k[:,None]; W[:,K.IX['head']]+=1-W.sum(1); return W
REFB=warp(big(np.array([[.030,1.1035,.108]])))[0]
def w_skin(P):
    """首から上は頭と首、胸元は胴の式へなめらかに受け渡す"""
    import skeleton as K
    y,z=P[:,1],P[:,2]; T=K.w_torso(P,arm=0.); H=w_face(P); h=smooth(-.022,.022,(y-1.021)+.55*(z-.030)); h=np.maximum(h,smooth(.066,.082,z)*(y>.97)); n=smooth(.935,.975,y); W=T*(1-n)[:,None]*(1-h)[:,None]+H*h[:,None]; W[:,K.IX['neck']]+=n*(1-h); return W
MOY=float(big([0,1.0265,.11])[1])
def importance(V):
    """間引きで優先して残す所：目のまわり・唇・眉・鼻先"""
    V=np.asarray(V); e=EC; x=np.abs(V[:,0]); g=lambda c,r: np.exp(-(((x-c[0])/r[0])**2+((V[:,1]-c[1])/r[1])**2)**2); f=V[:,2]>e[2]-.035
    hid=smooth(.034,.012,V[:,2])*smooth(1.02,1.035,V[:,1]); hid=np.maximum(hid,smooth(1.150,1.162,V[:,1]))
    return (.75+.45*f)*(1-.85*hid)+f*(2.6*np.maximum(np.maximum(g((e[0],e[1]+.002),(.028,.024)),.75*g((e[0]+.003,REFB[1]),(.026,.009))),1.3*g((0,MOY),(.028,.013)))+.55*g((0,e[1]-.02),(.05,.05)))
def imp_eye(V):
    """瞳と虹彩の輪は丸いまま残し、見えない後ろ側を先に間引く"""
    q=np.abs(np.asarray(V)*[1,0,0])+np.asarray(V)*[0,1,1]-EC; r=np.hypot(q[:,0],q[:,1])/(ER*.600); f=q[:,2]>0; g=lambda c,w: np.exp(-((r-c)/w)**2); return .35+f*(.5*(r<1.15)+3.2*g(.40,.07)+1.8*g(1.0,.07))

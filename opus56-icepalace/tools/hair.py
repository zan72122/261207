"""髪: 頭皮から毛束を伸ばして生成（分け目→後ろへ流れ→肩・背へ落ちる→大きな波）＋編み込み＋細毛＋ティアラと髪花"""
import sys; sys.path.insert(0,'tools')
from mh import normals; from clay_lib import tri; import numpy as np, pickle
from scipy.spatial import cKDTree
rng=np.random.default_rng(11); D=pickle.load(open('build/skin.pkl','rb')); Y,N,Q=D['Y'],D['N'],D['quads']
C=np.array([0,1.478,.018]); PART=.010
# 衝突用の体表（素体の全身＋細分頭部）
bq=D['baseQ']; bc=D['base'][bq].mean(1); bn=np.cross(D['base'][bq[:,2]]-D['base'][bq[:,0]],D['base'][bq[:,3]]-D['base'][bq[:,1]]); bn/=np.linalg.norm(bn,axis=1,keepdims=True)+1e-12
hd=Y[:,1]>1.36; PT=np.vstack([Y[hd],bc[bc[:,1]<1.38]]); PN=np.vstack([N[hd],bn[bc[:,1]<1.38]]); T=cKDTree(PT)
def sd(p,k=5):
    d,i=T.query(p,k=k); w=1/(d+2e-3)**2; w/=w.sum(-1,keepdims=True); n=(PN[i]*w[...,None]).sum(-2); n/=np.linalg.norm(n,axis=-1,keepdims=True); return (((p[...,None,:]-PT[i])*PN[i]).sum(-1)*w).sum(-1),n
def ang(p): d=p-C; return np.degrees(np.arctan2(d[...,0],d[...,2])),np.degrees(np.arcsin(np.clip(d[...,1]/np.linalg.norm(d,axis=-1),-1,1)))
HX=[0,18,38,56,70,82,96,112,135,180]; HY=[23.4,23.2,21.2,15.0,3.8,-9.5,-10,-24,-40,-44]
def hairline(az): return np.interp(np.abs(az),HX,HY)
def scalp(p): a,e=ang(p); return e-hairline(a)
hq=Q[(Y[Q].mean(1)[:,1]>1.36)]; sv=scalp(Y); out={}
def mesh_acc(): return dict(p=[],n=[],t=[],i=[],a=[],b=[],nv=0)
def put(m,p,n,t,q,a,b):
    m['p'].append(p);m['n'].append(n);m['t'].append(t);m['i'].append(q+m['nv']);m['a'].append(a);m['b'].append(b);m['nv']+=len(p)
def fin(m): return {k:np.vstack(m[k]) for k in ('p','n','t','a','b')}|{'i':tri(np.vstack(m['i'])) if m['i'][0].shape[1]==4 else np.vstack(m['i'])}
def flow(p,n):
    """頭皮上の流れ: 分け目から左右へ、額際は後ろへ流す"""
    a,e=ang(p); s=np.where(p[...,0]>PART,1.,-1.); fr=np.clip(np.cos(np.radians(a)),0,1)*np.clip((e-5)/40,0,1); top=np.clip((e-45)/35,0,1)
    ca=np.cos(np.radians(a)); sw=np.clip((ca+.55)/1.0,0,1)**1.3; d=np.stack([s*sw*(.55+.55*top*np.clip(1-np.abs(p[...,0]-PART)/.05,0,1)+.25*fr),-.75+.70*fr+.1*top,-.62-.65*fr],-1); d-=n*(d*n).sum(-1,keepdims=True); return d/np.linalg.norm(d,axis=-1,keepdims=True)
sm_=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); np.save('build/scalp.npy',np.maximum(np.where(Y[:,1]>1.36,sm_(sv,-1.5,7.),0),D['browm']*.40))
# --- 毛根（ポアソン的に選ぶ）
cand=np.where((sv>1.5)&(Y[:,1]>1.36))[0]; rng.shuffle(cand)
def poisson(r,seed=0,cond=None):
    g=[];tr=[]
    for i in cand:
        if cond is not None and not cond(Y[i]): continue
        rr=r*(1.0 if sv[i]>9 else .72)
        if tr and np.min(np.linalg.norm(np.array(tr)-Y[i],axis=1))<rr: continue
        g.append(i);tr.append(Y[i])
    return np.array(g)
def growraw(i,length,lay,ds=.0145,front=False,jit=0.):
    n=int(length/ds)+1; p=Y[i]+N[i]*.002; d=flow(Y[i][None],N[i][None])[0]; d=d+N[i]*.35; d/=np.linalg.norm(d); P=[p.copy()];NN=[N[i].copy()]; s0=1. if p[0]>PART else -1.; off=0; az0,el0=ang(Y[i])
    for k in range(1,n):
        s,nn=sd(p); a,e=ang(p); onhead=p[1]>1.415 and s<.05
        if onhead: f=flow(p[None],nn[None])[0]; des=f+np.array([0,-.10,0])
        else:
            des=np.array([0,-1.,0]); r=np.array([p[0],0,p[2]+.02])
            if front: des+=np.array([s0*.10,0,.30 if p[1]>1.30 else .02])
            else: xl=np.interp(p[1],[1.10,1.25,1.36,1.46],[.112,.108,.094,.086])+lay*.8; des+=np.array([(-.22*p[0]/.06 if abs(az0)>100 else 0)-np.sign(p[0])*np.clip((abs(p[0])-xl)/.016,-.15,2.2)*.55,0,-.26 if p[1]>1.33 else -.03])
        d=d*.80+des/np.linalg.norm(des)*.20; d+=rng.normal(0,jit,3); d/=np.linalg.norm(d); p=p+d*ds
        mind=(.004+lay)*min(1,k*ds/.03+.2)+(0 if p[1]>1.40 else .010); s,nn=sd(p)
        if s<mind: p=p+nn*(mind-s)*.85; d=d-nn*min(0,(d*nn).sum()); d/=np.linalg.norm(d)
        P.append(p.copy());NN.append(nn)
    P=np.array(P);NN=np.array(NN)
    for _ in range(46): Pz=P.copy(); Pz[1:-1]=(P[:-2]+2*P[1:-1]+P[2:])/4; sd_,nn_=sd(Pz); Pz+=nn_*np.maximum(0,.0035+lay*.5-sd_)[:,None]; Pz[0]=P[0]; P=Pz
    return P,NN,az0
def finish(P,NN,az0,amp=.013,wl=.185,phase=0.,byh=0.):
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; t=np.gradient(P,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True); NN-=t*(NN*t).sum(1,keepdims=True)
    for _ in range(6): NN[1:-1]=(NN[:-2]+NN[1:-1]*2+NN[2:])/4
    NN/=np.linalg.norm(NN,axis=1,keepdims=True); B=np.cross(t,NN); free=np.clip((1.43-P[:,1])/.16,0,1); fk=np.clip((118-abs(az0))/40,0,1); wf=free*(1-fk)+fk*np.clip((1.505-P[:,1])/.11,0,1)**1.3; A=amp*(1-.12*fk)*wf*(1-.25*np.clip((L-.35)/.4,0,1)); ph=L/(wl*(1-.30*fk))*2*np.pi+phase; ph=ph+(np.cumsum(np.r_[0,np.maximum(np.linalg.norm(np.diff(P,axis=0),axis=1)*.25,-np.diff(P[:,1]))])/(wl*.86)*2*np.pi+(P[0,1]-1.50)*2*np.pi/(wl*.86)*-1+phase-ph)*byh; # 高さで位相をそろえると、隣の房と同じ所で波打つ
    P=P+B*(A*np.sin(ph))[:,None]+NN*(A*.75*(np.cos(ph)+.35))[:,None]
    t=np.gradient(P,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True); NN-=t*(NN*t).sum(1,keepdims=True); NN/=np.linalg.norm(NN,axis=1,keepdims=True); return P,NN,t,L,free,az0
def grow(i,length,lay,ds=.0145,front=False,amp=.013,wl=.185,jit=0.,phase=0.): return finish(*growraw(i,length,lay,ds,front,jit),amp,wl,phase)
def tube(m,P,NN,t,w,h,sides,a,b,lump=0,rnd=0):
    n=len(P);B=np.cross(t,NN)
    if m is K_: KW_.append(np.repeat(np.pi*np.sqrt((w*w+h*h)/2),sides)); TUB_.append((m['nv'],n,sides,P,B,NN,t,w,h))
    an=np.arange(sides)*2*np.pi/sides; c,s=np.cos(an),np.sin(an); rr=1+lump*np.sin(an*3+rnd*20)[None]*np.linspace(.3,1,n)[:,None]
    V=P[:,None]+B[:,None]*(c[None]*w[:,None]*rr)[...,None]+NN[:,None]*(s[None]*h[:,None]*rr)[...,None]; nn=B[:,None]*(c[None]/np.maximum(w,1e-5)[:,None])[...,None]+NN[:,None]*(s[None]/np.maximum(h,1e-5)[:,None])[...,None]; nn/=np.linalg.norm(nn,axis=-1,keepdims=True)
    i=np.arange((n-1)*sides).reshape(n-1,sides); j=np.roll(i,-1,1); q=np.stack([i,j,j+sides,i+sides],-1).reshape(-1,4)
    aa=np.repeat(a[:,None],sides,1).copy(); aa[...,3]=(np.arange(sides)/sides)[None]; put(m,V.reshape(-1,3),nn.reshape(-1,3),np.repeat(t[:,None],sides,1).reshape(-1,3),q,aa.reshape(-1,4),np.repeat(b[:,None],sides,1).reshape(-1,2))
def wide(t,N,k=9): # 束の幅の向き。毛の向きと面の向きがほぼ重なる節では外積が裏返り、ねじれたテープ（はしご状の切れ端）になるので、信頼できる節の向きを前後へ広げてなめらかにつなぐ
    B=np.cross(t,N); n=len(B); r=np.linalg.norm(B,axis=1); s=np.ones(n); u=B/(r[:,None]+1e-9)
    for i in range(1,n): s[i]=s[i-1]*(1 if (u[i]*u[i-1]).sum()>=-.15 else -1)
    if (s*r).sum()<0: s=-s
    W=np.hanning(k+2)[1:-1]; q=r**2; X=np.stack([np.convolve(np.pad(u[:,j]*s*q,k//2,mode='edge'),W,'valid') for j in range(3)],1); X-=t*(X*t).sum(1,keepdims=True); return X/(np.linalg.norm(X,axis=1,keepdims=True)+1e-12)
def strand2(m,P,NN,t,w,a,b): # 束の表面にのる細毛: 平たい2点断面（両面描画）
    s_,n_=sd(P); P=P+n_*np.maximum(0,.0022*np.minimum(1,np.arange(len(P))/4)-s_)[:,None] # 肌すれすれにもぐった毛が、首に黒い点になって出るのを防ぐ
    n=len(P); NN=NN/(np.linalg.norm(NN,axis=1,keepdims=True)+1e-9); B=wide(t,NN); V=np.stack([P-B*w[:,None],P+B*w[:,None]],1); nn=np.stack([NN*.8-B*.6,NN*.8+B*.6],1); i=np.arange(n-1)*2; q=np.stack([i,i+2,i+3,i+1],-1); aa=np.repeat(a[:,None],2,1).copy(); aa[...,3]=[0,1]; put(m,V.reshape(-1,3),nn.reshape(-1,3),np.repeat(t[:,None],2,1).reshape(-1,3),q,aa.reshape(-1,4),np.repeat(b[:,None],2,1).reshape(-1,2))
swy=lambda P: np.clip((1.455-P[:,1])/.50,0,1)**1.15 # 揺れの大きさは高さだけで決める（同じ高さの毛はどの層も同じだけ動くので、首を回しても層がずれて段にならない）
W_=[];L_=mesh_acc();F_=mesh_acc();K_=mesh_acc(); guides=[]; TUB_=[]; O_=np.array([0,1.40,.005])
def hull(P,NN): # 髪全体のふくらみの向き（毛束ごとの法線ではなく、まとまった艶を出す）
    d=P-O_; k=np.clip((P[:,1]-1.36)/.12,0,1)[:,None]; d=d*np.array([1,0,1])*(1-k)+(P-(O_+[0,.07,.012]))*k; d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9; o=d*.75+NN*.25; return o/np.linalg.norm(o,axis=1,keepdims=True)
def rs(x,n,s0=0.):
    from scipy.interpolate import CubicSpline as CS; u0=np.linspace(0,1,len(x)); return CS(u0,x)(np.linspace(s0,1,n)) if len(x)>4 else np.column_stack([np.interp(np.linspace(s0,1,n),u0,x[:,j]) for j in range(x.shape[1])])
def ribbon(m,S,Nh,t,w,a,b,flat=.20): # 断面三角の細い毛束。法線は山形＋全体のふくらみ
    n=len(S); Bv=wide(t,Nh); N2=np.cross(Bv,t); N2*=np.where((N2*Nh).sum(1,keepdims=True)<0,-1,1); V=np.stack([S-Bv*w[:,None],S+N2*(w*flat)[:,None],S+Bv*w[:,None]],1); nn=np.stack([Nh-Bv*.24,Nh,Nh+Bv*.24],1); nn/=np.linalg.norm(nn,axis=-1,keepdims=True); W_.append(np.repeat(w,3))
    i=np.arange((n-1)*3).reshape(n-1,3); q=np.concatenate([np.stack([i[:,k],i[:,k]+3,i[:,k+1]+3,i[:,k+1]],-1) for k in (0,1)]); aa=np.repeat(a[:,None],3,1).copy(); aa[...,3]=np.array([0,.5,1.])[None]; put(m,V.reshape(-1,3),nn.reshape(-1,3),np.repeat(t[:,None],3,1).reshape(-1,3),q,aa.reshape(-1,4),np.repeat(b[:,None],3,1).reshape(-1,2))
CB_=[.55,.18,.86,.34,.97,.12,.70,.42]
def big(o,s): # 前髪を片側6つほどの大きな束に分ける。返り値 = 束の明るさの種(0..1), 盛り上がり(m)。引きでも束の流れが読めるよう、近い毛どうしは同じ値を持つ
    x=np.clip(o,0,1)*5.6+(.35 if s>0 else .85); i=int(np.floor(x)); f=x-i; b=CB_[(i+(3 if s<0 else 0))%8]; return float(np.clip(b*.72+.28*(1-f)-.10*sm_(f,.80,1.),0,1)),.0024*np.sin(np.pi*f)**.8
def lock(i,length,lay,wd,front=False,amp=.013,sides=8,strands=2,phase=0,wl=.185,minis=12,path=None,fray=1.,cutm=.20,cutp=1.2,sc=1.,jst=0.,rt=.30,cv=None,fnr=0):
    P,NN,t,L,free,az=path if path is not None else grow(i,length,lay,front=front,amp=amp,phase=phase,wl=wl); n=len(P); u=L/L[-1]; k=np.interp(u,[0,.06,.35,.75,.93,1],[.45,.80,1.,.95,.62,.10]); r=rng.random() if cv is None else cv
    a=np.column_stack([np.full(n,(az+180)/360),swy(P),np.full(n,r*.6+.0),np.zeros(n)]); b=np.column_stack([np.clip(.35+L/.05,0,1)*.55 if rt<.5 else np.full(n,.80),u*.6])
    H=hull(P,NN); e=np.unique(np.r_[np.arange(0,n-2,1 if n<60 else 2),n-3]); kc=k*np.clip((.84 if fray>.5 else .90)-u,0,.2)*5; nk=max(18,int(n*1.35)); g_=lambda x:rs(x[:n-2],nk); Pk=g_(P); tk=np.gradient(Pk,axis=0); tk/=np.linalg.norm(tk,axis=1,keepdims=True); Nk=g_(NN); Nk-=tk*(Nk*tk).sum(1,keepdims=True); Nk/=np.linalg.norm(Nk,axis=1,keepdims=True); kk_=np.maximum(g_(kc[:,None])[:,0],0)*sm_(np.linspace(0,u[n-3],nk),.02,.09); fl_=.10+.90*sm_(u,.0,.075); # 根元は地肌に寝かせ、芯の口や束の厚みの断面を見せない
    fk_=g_(fl_[:,None])[:,0]; tube(K_,Pk-Nk*(wd*.12*kk_*fk_+.0006*(1-fk_))[:,None],Nk,tk,wd*.80*kk_+1e-5,wd*.26*kk_*np.clip(fk_,.10,1)+1e-5,6,g_(a),g_(b)); guides.append((P,NN,t,k*wd,a,b)); B=np.cross(t,NN)
    for j in range(minis):
        th=np.pi*(j+rng.uniform(.1,.9))/minis*1.24-.38; g=rng.uniform(.92,1.12); tw=rng.uniform(-.35,.35)*(.35+.65*fray); an=th+tw*u; ex=1+rng.uniform(-.35,.14)*np.clip((u-.4)/.6,0,1)**1.4*fray-(1-fray)*.55*np.clip((u-.55)/.45,0,1); kk=np.maximum(k,.22); lag=rng.normal(0,.007)*np.clip(u*2,0,1)
        S=P+B*(np.cos(an)*wd*kk*g*ex+lag*free*np.sin(u*5+j))[:,None]+NN*(np.sin(an)*wd*.50*kk*g*ex*fl_)[:,None]; cut=max(6,int(n*(1-cutm*rng.random()**cutp))); m_=max(16,int(52*cut/n)); st_=rng.random()**1.6*jst/max(L[cut-1],.05); f=lambda x:rs(x[:cut],m_,st_); # 根元の位置を1本ずつずらし、分け目が刃物で切ったようにそろわないように
        Sq=f(S); tq=np.gradient(Sq,axis=0); tq/=np.linalg.norm(tq,axis=1,keepdims=True); uq=np.linspace(0,1,m_); w=rng.uniform(.0015,.0031)*sc*np.interp(uq*L[cut-1]+(1-uq)*0,np.array([0,.006,.030,.4*L[cut-1]+.012,.66*L[cut-1]+.014,.86*L[cut-1]+.016,L[cut-1]+.018]),[.04,.42,.9,1.,.66,.28,.02])*(np.interp(uq*L[cut-1],[0,.030,.075],[.40,.42,1.]) if fnr else 1.); aa=f(a); aa[:,2]=r*.62+.38*rng.random() if cv is None else np.clip(cv*.86+.14*rng.random(),0,1); bb_=np.column_stack([np.clip(rt+f(L[:,None])[:,0]/.035,0,1),uq*cut/n]); Hq=f(H); Hq-=tq*(Hq*tq).sum(1,keepdims=True); Hq/=np.linalg.norm(Hq,axis=1,keepdims=True); ribbon(L_,Sq,Hq,tq,w,aa,bb_)
    for _ in range(strands):
        th=rng.uniform(-.25,np.pi+.25); g=rng.uniform(1.0,1.10); tw=rng.uniform(-.4,.4); an=th+tw*u; ex=1+.30*rng.random()*np.clip((u-.45)/.55,0,1)**1.5*(.35+.65*fray); kk=np.maximum(k,.16)
        S=P+B*(np.cos(an)*wd*kk*g*ex)[:,None]+NN*(np.sin(an)*wd*.55*kk*g*ex*fl_)[:,None]; S+=np.cumsum(rng.normal(0,.00022,S.shape),0); e=np.arange(0,n); cu=rng.uniform(.62,1.); e=e[:max(6,int(n*cu))]; tt=np.gradient(S,axis=0); tt/=np.linalg.norm(tt,axis=1,keepdims=True); rad=.00036*(1-np.clip(u/cu,0,1)**2*.90); aa=a.copy(); aa[:,2]=rng.random(); bb_=np.column_stack([np.clip(.3+L/.035,0,1),u]); strand2(F_,S[e],H[e]-tt[e]*(H[e]*tt[e]).sum(1,keepdims=True),tt[e],rad[e],aa[e],bb_[e])
def az_(i): return ang(Y[i])
def headpt(a,e,off):
    a=np.radians(a);e=np.radians(e); dr=np.stack([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)],-1); r=np.full(a.shape,.05)
    for _ in range(40): s,_n=sd(C+dr*r[:,None]); r=r+(off-s)*.7
    return C+dr*r[:,None]
from scipy.interpolate import CubicSpline
# 後ろ髪: 頭頂の分け目から扇のように広がり、頭の丸みをなでて背中へ落ちる一続きの大きな房。1本ごとに閉じた立体で、毛先は細くとがって巻く
def dirv(a,e): a,e=np.radians(a),np.radians(e); return np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)])
def tan_(P): t=np.gradient(P,axis=0); return t/(np.linalg.norm(t,axis=1,keepdims=True)+1e-12)
unit=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def clump(m,P,NN,w,h,sides,a,b,lobes=4,lump=.0,ph0=0.): # 縫い目は内側に置き、筋が途切れないよう端の点を重ねる
    n=len(P); t=tan_(P); NN=unit(NN-t*(NN*t).sum(1,keepdims=True)); B=np.cross(t,NN); an=-np.pi/2+np.arange(sides+1)*2*np.pi/sides; cs,sn=np.cos(an),np.sin(an); rr=1+lump*np.cos(lobes*an[None]+ph0+np.linspace(0,1.6,n)[:,None])*(.35+.65*np.linspace(0,1,n)[:,None])
    V=P[:,None]+B[:,None]*(cs[None]*w[:,None]*rr)[...,None]+NN[:,None]*(sn[None]*h[:,None]*rr)[...,None]; W3=np.concatenate([V[:,-2:-1],V,V[:,1:2]],1); du=W3[:,2:]-W3[:,:-2]; dv=np.gradient(V,axis=0); nn=np.cross(du,dv); ref=B[:,None]*(cs[None]/np.maximum(w,1e-5)[:,None])[...,None]+NN[:,None]*(sn[None]/np.maximum(h,1e-5)[:,None])[...,None]; ref=unit(ref); ln=np.linalg.norm(nn,axis=-1,keepdims=True); nn=np.where(ln>1e-11,nn/np.maximum(ln,1e-11),ref); kd_=np.clip((nn*ref).sum(-1,keepdims=True)/.45,0,1); nn=unit(nn*kd_+ref*(1-kd_)) # 曲がりの内側で輪どうしが近づき、法線が乱れて明暗が一直線に切れるのを防ぐ
    for _ in range(4): nn=np.concatenate([nn[:1],(nn[:-2]+2*nn[1:-1]+nn[2:])/4,nn[-1:]]); nn=unit(nn)
    i=np.arange(n*(sides+1)).reshape(n,sides+1); q=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4); aa=np.repeat(a[:,None],sides+1,1).copy(); aa[...,3]=(np.arange(sides+1)/sides)[None]
    TUB_.append((m['nv'],n,sides+1,P,B,NN,t,w,h)); put(m,V.reshape(-1,3),nn.reshape(-1,3),np.repeat(t[:,None],sides+1,1).reshape(-1,3),q,aa.reshape(-1,4),np.repeat(b[:,None],sides+1,1).reshape(-1,2)); KW_.append(np.repeat(np.pi*np.sqrt((w*w+h*h)/2),sides+1))
WL=lambda y:np.interp(y,[.96,1.04,1.12,1.20,1.28,1.34,1.40,1.47],[.052,.074,.088,.094,.096,.096,.090,.088])
zz_=np.linspace(-.32,.02,120)
def zback(x,y,off): # 背中（首・肩）の面から off だけ離れた奥行き
    g=np.column_stack([np.full(120,x),np.full(120,y),zz_]); d=sd(g)[0]; k=np.where(d<off)[0]; return zz_[k[0]] if len(k) else .02
def backpath(s_,v,off,yend,el0=None,n=72):
    phi=66+80*v; az=93+85*v; d0=np.array([PART*.9/.1,np.sin(np.radians(phi)),np.cos(np.radians(phi))]); ele=np.interp(v,[0,.5,1],[2,-6,-10]); d2=dirv(s_*az,ele); d1=dirv(s_*(az-10*(1-v)),42+14*v); T_=np.linspace(0,1,16)[:,None]
    if el0 is None: D_=unit((1-T_)**2*d0+2*T_*(1-T_)*d1+T_*T_*d2)
    else: D_=unit((1-T_)*dirv(s_*az,el0)+T_*dirv(s_*az,ele-10))
    A_=np.degrees(np.arctan2(D_[:,0],D_[:,2])); E_=np.degrees(np.arcsin(np.clip(D_[:,1],-1,1))); H=headpt(A_,E_,np.full(16,off)*np.interp(T_[:,0],[0,.10,.35],[.35,.7,1.]) if el0 is None else np.full(16,off)); y0=H[-1,1]
    X_=(1-v)**.92; K=[]
    for y in np.linspace(min(y0-.045,1.405),yend,7):
        x=s_*(WL(y)*X_+.002); W=.104*np.interp(y,[1.10,1.40],[1.,.98]); ze=-.018-.088*np.sqrt(max(0,1-min(1,abs(x)/W)**2.2))-(off-.012)*.8; zt=min(ze if y>1.30 else 9,zback(x,y,off+.006)); qb=float(sm_(1.45-y,0.,.19)); K.append([H[-1,0]*(1-qb)+x*qb,y,(H[-1,2]-.004)*(1-qb)+zt*qb]) # 頭を離れた所から真下へ落ち、肩へ向かうにつれて背中へまとまる
    K=np.vstack([H,K]); c=np.r_[0,np.cumsum(np.linalg.norm(np.diff(K,axis=0),axis=1))]; P=CubicSpline(c,K)(np.linspace(0,c[-1],n)); mn=off*np.interp(np.linspace(0,1,n),[0,.03,.10],[.35,.7,1.] if el0 is None else [1.,1.,1.])+.004*(P[:,1]<1.40)
    for _ in range(16): s2,nn=sd(P); P+=nn*np.maximum(0,mn-s2)[:,None]*.8; P[1:-1]=(P[:-2]+2*P[1:-1]+P[2:])/4
    return P
def ease(P,rmin=.046,it=140): # 髪は角で折れない: 半径 rmin より急な曲がりだけを、まわりへ少しずつ逃がす
    P=P.copy()
    for _ in range(it):
        d=(P[:-2]+P[2:])/2-P[1:-1]; s_=np.linalg.norm(P[2:]-P[:-2],axis=1)/2; k=2*np.linalg.norm(d,axis=1)/np.maximum(s_,1e-6)**2; w=np.clip((k*rmin-1)/.5,0,1); w=np.convolve(np.pad(w,2,mode='edge'),np.ones(5)/5,'valid')*.85; w[0]*=.3; P[1:-1]+=d*w[:,None]
    return P
KW_=[]; KN_=[]; SH_=rng.uniform(-.25,.25,64)
def tress(s_,v,off,yend,w0,h0,k_,el0=None,subs=9,sides=18,around=False,curl=1.):
    P=backpath(s_,v,off,yend,el0); n=len(P); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; u=L/L[-1]; NN=sd(P)[1]; XR_=np.clip(np.abs(P[:,0])/.100,0,1); on_=unit(np.stack([s_*XR_**1.3*1.1,np.zeros(n),-(1.0001-XR_)**.55],-1)); NN=NN*np.interp(P[:,1],[1.26,1.44],[.25,1.])[:,None]+on_*np.interp(P[:,1],[1.26,1.44],[.9,.0])[:,None]
    for _ in range(8): NN[1:-1]=(NN[:-2]+2*NN[1:-1]+NN[2:])/4
    t=tan_(P); NN=unit(NN-t*(NN*t).sum(1,keepdims=True)); B=np.cross(t,NN)
    dn=np.maximum(0,1.445-P[:,1]); wl=.168; ph=dn/wl*2*np.pi*(1+.10*np.clip((u-.72)/.28,0,1)**2*curl)+.75*np.sin(v*2.6+s_*.9)+SH_[k_%64]; am=np.interp(dn,[0,.05,.16,.40],[0,.0035,.0115,.0140])*(1+.10*np.clip((u-.75)/.25,0,1)*curl)
    P=P+B*(am*np.sin(ph))[:,None]+NN*(am*.72*(np.cos(ph+.35)+.75))[:,None]; P=ease(P,.060,220); t=tan_(P); NN=unit(NN-t*(NN*t).sum(1,keepdims=True)); B=np.cross(t,NN); tw=.42*np.sin(ph*.5+k_*1.7)*np.clip(dn/.12,0,1); N2=NN*np.cos(tw)[:,None]+B*np.sin(tw)[:,None]; B2=np.cross(t,N2)
    k=np.interp(u,[0,.05,.20,.45,.66,.80,.90,.96,1.],[.50,.62,.86,1.,.98,.78,.48,.24,.015]); fl=np.interp(u,[0,.04,.16],[.12,.35,1.]) if el0 is None else np.interp(u,[0,.08],[.3,1.]); r=rng.random(); az01=(np.degrees(np.arctan2(s_*np.sin(np.radians(93+85*v)),np.cos(np.radians(93+85*v))))+180)/360
    a=np.column_stack([np.full(n,az01),swy(P),np.full(n,r),np.zeros(n)]); b=np.column_stack([np.clip(.35+L/.05,0,1)*.8,u*.92]); clump(K_,P,N2,w0*k,h0*k*fl,sides,a,b,4,.075,k_*2.1); guides.append(1)
    for j in range(subs): # 房の上を走る細い束: 毛先だけ、房から少しずつ離れて細く終わる
        th=(np.pi*(j+rng.uniform(.15,.85))/subs*1.16-.25) if not around else 2*np.pi*(j+rng.uniform(.1,.9))/subs; sp=rng.uniform(-.55,.55); an=th+sp*u; cut=int(n*rng.uniform(.80,1.)); st=rng.uniform(.0,.05) if el0 is None else 0; ex=1.05+rng.uniform(0,.10)+rng.uniform(.05,.45)*np.clip((u-.70)/.30,0,1)**1.5; kk=np.maximum(k,.20)
        S_=P+B2*(np.cos(an)*w0*kk*ex)[:,None]+N2*(np.sin(an)*h0*kk*fl*ex)[:,None]+unit(N2*np.sin(an)[:,None]+B2*np.cos(an)[:,None])*.0006; m_=44; f=lambda x:rs(x[:cut],m_,st); Sq=f(S_); tq=tan_(Sq); nq=unit(f(N2*(np.sin(an)/h0)[:,None]+B2*(np.cos(an)/w0)[:,None])); nq=unit(nq-tq*(nq*tq).sum(1,keepdims=True)); uq=np.linspace(0,1,m_); w=rng.uniform(.0022,.0042)*np.interp(uq,[0,.04,.15,.55,.80,.93,1.],[.10,.5,.9,1.,.66,.28,.03]); aa=f(a); aa[:,2]=r*.66+.34*rng.random(); ub=f(u[:,None])[:,0]; bb_=np.column_stack([np.clip(.30+f(L[:,None])[:,0]/.035,0,1),np.clip(ub+(uq**3)*(1-ub[-1]),0,1)]); ribbon(L_,Sq,unit(nq*.62+f(N2)*.38),tq,w,aa,bb_,.17)
NO=15
for s_ in (1,-1):
    for q in range(NO): # 表の房
        v=(q+.5+rng.uniform(-.16,.16)+(0 if s_>0 else .12))/NO; yend=np.interp(v,[0,.35,1.],[1.135,1.05,1.00])+rng.uniform(-.035,.035); tress(s_,min(v,.985),.0125+.0042*(q%2)+rng.uniform(0,.0012),yend,rng.uniform(.0138,.0168),rng.uniform(.0078,.0094),q+(0 if s_>0 else 31))
    for q in range(16): # 下の房: すき間から向こうが見えないよう、首と背に沿って重ねる
        v=(q+.5)/16; tress(s_,v,.0060+.002*(q%2),np.interp(v,[0,.5,1.],[1.18,1.10,1.06])+rng.uniform(-.03,.03),.0112,.0066,q+47,el0=np.interp(v,[0,1],[20,9]),subs=7,sides=12,around=True,curl=.6)
# 顔まわり: 分け目から額の端をなでて頬へ落ちる前髪と、耳前の後れ毛（頭の表面座標で通り道を描く）
def framed(s,on,free_,n=46):
    on=np.array(on,float); H=headpt(on[:,0]*s,on[:,1],on[:,2]); K=np.vstack([H]+([np.array(free_)*[s,1,1]] if len(free_) else [])); c=np.r_[0,np.cumsum(np.linalg.norm(np.diff(K,axis=0),axis=1))]; P=CubicSpline(c,K)(np.linspace(0,c[-1],n))
    for _ in range(3 if len(free_)==0 else 9): sd_,nn=sd(P); P+=nn*np.maximum(0,.0045+(.0125*np.clip((1.440-P[:,1])/.035,0,1)+.0155*np.clip((1.368-P[:,1])/.035,0,1) if len(free_) else 0)-sd_)[:,None]; P[1:-1]=(P[:-2]+2*P[1:-1]+P[2:])/4
    t=np.gradient(P,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True); NN=sd(P)[1]*np.column_stack([np.ones(len(P)),np.interp(P[:,1],[1.40,1.47],[0.,1.]) if len(free_) else np.ones(len(P)),np.ones(len(P))]); NN=NN*.6+np.array([.35*s,0,.6])*np.clip((1.45-P[:,1])/.10,0,1)[:,None]; NN-=t*(NN*t).sum(1,keepdims=True); NN/=np.linalg.norm(NN,axis=1,keepdims=True)
    for _ in range(5): NN[1:-1]=(NN[:-2]+NN[1:-1]*2+NN[2:])/4; NN/=np.linalg.norm(NN,axis=1,keepdims=True)
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; free=np.clip((1.43-P[:,1])/.16,0,1)
    if len(free_): B=np.cross(t,NN); ph=L/.150*2*np.pi+rng.uniform(-.3,.3)+(1.2 if s>0 else 2.6); wq=np.clip((1.485-P[:,1])/.10,0,1); P=P+B*(.0115*wq*np.sin(ph))[:,None]+NN*(.0075*wq*(np.cos(ph)+.5))[:,None]; P=ease(P,.066,260); t=np.gradient(P,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True); NN-=t*(NN*t).sum(1,keepdims=True); NN/=np.linalg.norm(NN,axis=1,keepdims=True)
    return P,NN,t,L,free,0.
BRD=lambda a: np.interp(np.abs(a),[0,30,60,95,140,180],[57,53,42,27,17,13]) # 編み込みの冠の高さ
MF=22 # 分け目から耳の脇まで、1本も交差しない平行な流れ: 前の列は額の端に沿って頬の外へ、後ろの列は編み込みの下をくぐって耳の後ろの長い髪へ合流する
for s in (1,-1):
    for q in range(MF):
        o=q/(MF-1); j=lambda k:rng.normal(0,k); lerp=lambda a_,b_:a_+(b_-a_)*o; cv_,lf_=big(o,s); r_=.0035+.0010*((q*7)%3)/2+lf_
        F=lambda az_q,x=0.: (hairline(az_q)+1.6)*(1-o)+(BRD(az_q)+1.5)*o+x; e0=F(3.); a0=np.degrees(np.arctan2((.0017 if s>0 else .0006)+j(.0005),.098*np.cos(np.radians(e0))))
        on=[(a0,e0,.0010),(a0+5,F(9.)+.2,r_*.72),(19,F(19.),r_+.0012),(34,F(34.),r_+.0062),(lerp(48,52),F(lerp(48,52)),r_+.0108),(lerp(60,72),lerp(14.5,31),r_+.0135),(lerp(67,86),lerp(3,15),r_+.0140),(lerp(72,98),lerp(-8,1),r_+.0140)]
        if o<.42:
            v=o/.42; fr_=[(.0858+.0090*v+j(.001),1.402,.044-.024*v),(.0898+.0085*v,1.362,.046-.026*v),(.0868+.0020*v,1.316,.060-.012*v),(.0790+.0030*v,1.268+.004*v,.081-.012*v),(.0775+.0040*v+j(.003),1.215+.010*v,.095-.012*v),(.0730+.0050*v+j(.003),1.178+.018*v,.101-.012*v)]
            if q in(1,4,7): fr_=fr_[:3]+[(.0905,1.285+.016*v,.060-.012*v)]
            lock(0,0,0,.0078-.0010*v,jst=.0040 if q>1 else .0085,rt=.62,strands=2,minis=14 if q>1 else 28,fnr=q<2,fray=.0,cutm=.34,cutp=1.3,path=framed(s,on,fr_,50)[:5]+((40+35*v)*s,),cv=cv_)
        else:
            v=(o-.42)/.58; fr_=[(.0925+.002*v+j(.001),1.402,-.010-.036*v),(.0945+.001*v,1.360,-.044-.026*v),(.0920+.002*v,1.310,-.076-.014*v),(.0925+.003*v,1.250,-.092-.014*v),(.0950+.003*v+j(.002),1.190+j(.01),-.088-.022*v),(.0970+j(.003),1.140+j(.015),-.094-.020*v)]
            lock(0,0,0,.0080,jst=.0040,rt=.62,strands=2,minis=14,fray=.35,cutm=.26,cutp=1.2,path=framed(s,on,fr_,58)[:5]+((78+16*v)*s,),cv=cv_)
    def hair1(on,ln_,w0,b0,cv=None,tag=4.): # 地肌から生えて、頭の丸みに沿って流れる細い1束
        on=np.array(on,float); H=headpt(on[:,0]*s,on[:,1],on[:,2]); c=np.r_[0,np.cumsum(np.linalg.norm(np.diff(H,axis=0),axis=1))]; m_=16; P=CubicSpline(c,H)(np.linspace(0,min(ln_,c[-1]),m_)); t=tan_(P); NN=sd(P)[1]; h_=hull(P,NN); tf=unit(t-NN*(t*NN).sum(1,keepdims=True)); h_=unit(h_-tf*(h_*tf).sum(1,keepdims=True)); u=np.linspace(0,1,m_); w=w0*np.interp(u,[0,.10,.30,.55,.80,1],[.30,.62,.90,1,.7,.05]); a=np.column_stack([np.full(m_,tag+(on[0,0]*s+180)/360),swy(P),np.full(m_,rng.random() if cv is None else min(1,cv*.86+.14*rng.random())),np.zeros(m_)]); ribbon(L_,P,h_,t,w,a,np.column_stack([np.clip(b0+u*.6,0,1),.10+u*.35]),.16)
    F2=lambda a_,o_,x=0.: (hairline(a_)+1.6)*(1-o_)+(BRD(a_)+1.5)*o_+x
    for k in range(620): # 分け目: 左右から不ぞろいに生えそろい、細い地肌の線だけを残す
        o=rng.uniform(-.02,1.02); e0=F2(3.,o); x0=(.00055+.00035*np.sin(e0*.23)*s)*s+rng.exponential(.00018)+.00004; a0=np.degrees(np.arctan2(x0,.098*np.cos(np.radians(e0)))); g=lambda d:rng.normal(0,d); cv_,lf_=big(o,s); of=.0052+rng.uniform(-.0008,.0005)+lf_; dz=g(.5)
        hair1([(a0,e0+g(.4),.0003),(a0+2.4,e0+.35+dz*.4,.0011),(a0+7,F2(9.,o)+.4+dz,.0030),(19,F2(19.,o)+.3+dz,of+.0008),(34,F2(34.,o)+dz,of+.0052),(48,F2(48.,o)+dz,of+.0085)],rng.uniform(.030,.074),rng.uniform(.00016,.00050),.70,cv_)
    for q in range(12): # こめかみの下の層: 前髪は頭から浮いて流れるので、そのすき間を、同じ向きに流れて耳の前から後ろの長い髪へ入る束で埋める（短い毛や暗い溝を見せない）
        o=q/11; j=lambda k:rng.normal(0,k); r_=.0022+.0012*(q%2); on=[(30,hairline(30)+3+o*20,.0030),(42,hairline(42)+1.6+o*17,r_+.0022),(53+2*o,hairline(53)+.9+o*18,r_+.0024),(62+7*o,hairline(62)+.8+o*17,r_+.0026),(69+14*o,hairline(69)+.8+o*12,r_+.0030),(75+21*o,-5+o*7,r_+.0040)]
        on+=[(80+20*o,-15+6*o,r_+.0036),(86+17*o,-26+6*o,r_+.0024)]
        lock(0,0,0,.0072,jst=.0020,rt=.62,strands=2,minis=13,fray=.0,cutm=.42,cutp=1.,path=framed(s,on,[],40)[:5]+((82+10*o)*s,))
    for k in range(420): # 額の生え際: 肌から1束ずつ生えて、前髪の下へなめらかに合流する（髪が帽子のように額へ載って見えないように）
        a0=2.+rng.random()**.85*62; dn=rng.random()**1.6*2.8; tp=float(sm_(a0,30,50)); g=lambda d:rng.normal(0,d); da=rng.uniform(9,17); up=rng.uniform(.2,1.6)
        hair1([(a0,hairline(a0)+.9-dn,.0002),(a0+da*.22,hairline(a0+da*.22)+1.05-dn*.86+up*.12,.0010),(a0+da*.6,hairline(a0+da*.6)+1.35-dn*.50+up*.5,(.0024+.0050*min(1,a0/40))*(1-.80*tp)),(a0+da,hairline(a0+da)+1.9+up,(.0040+.0085*min(1,a0/40))*(1-.80*tp)),(a0+da*1.6,hairline(a0+da*1.6)+2.6+up,(.0044+.0100*min(1,a0/40))*(1-.76*tp))],rng.uniform(.020,.050)*(1+.5*tp),rng.uniform(.00012,.00036)*(1-.16*dn),.98,big(0.,s)[0],8.)
    st_=rng.bit_generator.state; rng=np.random.default_rng(77+s) # 耳の後ろのつなぎ: 顔の脇の髪と背中の髪のあいだを、肩の上まで続く束で埋める（後ろから見て、横髪が棒のように離れて見えない）
    for q,v in enumerate((.12,.27,.42,.57,.72,.87)):
        lp=lambda a_,b_:a_+(b_-a_)*v; o=.40+.05*v; r_=.0030; e0=(hairline(3.)+1.6)*(1-o)+(BRD(3.)+1.5)*o; F_o=lambda az_q:(hairline(az_q)+1.6)*(1-o)+(BRD(az_q)+1.5)*o
        on=[(34,F_o(34.),r_+.0030),(50,F_o(50.),r_+.0062),(66,22,r_+.0086),(76,9,r_+.0092),(86,-3,r_+.0092)]
        fr_=[(.0900,1.402,lp(.016,-.014)),(.0905,1.362,lp(.014,-.040)),(.0895,1.325,lp(.030,-.064)),(.0900,1.290+.006*(q%2),lp(.050,-.080)),(.0905,1.250+.010*(q%3),lp(.064,-.088))]
        lock(0,0,0,.0076,jst=.0020,rt=.62,strands=2,minis=13,fray=.35,cutm=.40,cutp=1.1,path=framed(s,on,fr_,50)[:5]+((66+12*v)*s,),cv=.50+.25*(q%3)/2)
    rng.bit_generator.state=st_ if 0 else rng.bit_generator.state; rng=np.random.default_rng(); rng.bit_generator.state=st_
    for k in range(3): # ごく細い後れ毛
        on=[(44+9*k,33-7*k,.003),(52+8*k,24-7*k,.0050),(60+6*k,12-6*k,.0060),(65+5*k,-4-4*k,.0060)]; fr_=[(.076+.002*k,1.405,.053-.006*k),(.083,1.36,.056),(.080,1.318+.01*k,.066)]
        lock(0,0,0,.0034,strands=4,minis=6,fray=0.,cutm=.35,cutp=1.,sc=.75,path=framed(s,on,fr_,46)[:5]+((60+8*k)*s,))
for s in (1,-1): # 顔の脇に落ちる後れ毛: こめかみから頬骨の外を通ってあごの脇へ、ゆるく弧を描く。目尻から髪までの広い無地の肌を区切る
    for k,(da,dz,yb,wd_) in enumerate([(-9,.006,1.262,.0050),(-2,-.002,1.225,.0058),(-14,.010,1.296,.0032)]):
        da+=rng.normal(0,.8)+(1.5 if s<0 else 0); on=[(26+da,hairline(26+da)+2.6,.0046),(38+da,hairline(38+da)+1.2,.0078),(49+da,hairline(49+da)-3.,.0098),(55+da,15,.0104),(58+da,4,.0104),(59+da,-7,.0100)]
        fr_=[(.0850+.0004*da,1.392,.052+dz-.0009*da),(.0835+.0004*da,1.360,.058+dz-.0009*da),(.0790+.0004*da,1.325,.069+dz-.0009*da),(.0765,(1.325+yb)/2,.079+dz),(.0790,yb,.086+dz)]
        lock(0,0,0,wd_,strands=5,minis=10,fray=.0,cutm=.34,cutp=1.2,sc=.80,path=framed(s,on,fr_,50)[:5]+((56+da)*s,),cv=.62+.10*k)
print('locks',len(guides),'lock v',L_['nv'],'strand v',F_['nv'])
NCORE=K_['nv']
# --- 編み込みの冠（3本編み）
A=np.linspace(-180,180,640); el=np.interp(np.abs(A),[0,30,60,95,140,180],[57,53,42,27,17,13]); cen=headpt(A,el,.0165-.0075*np.exp(-(A/24)**2)-.022*sm_(np.abs(A),104,132)); # 分け目の上は髪の厚みが無いので、地肌へ寄せる（向こうの景色が抜けないように）
 
for _ in range(30): cen[1:-1]=(cen[:-2]+cen[1:-1]*2+cen[2:])/4
t=np.gradient(cen,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True); nn=sd(cen)[1]; nn-=t*(nn*t).sum(1,keepdims=True); nn/=np.linalg.norm(nn,axis=1,keepdims=True); bb=np.cross(t,nn); s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(cen,axis=0),axis=1))]); 
pickle.dump(dict(cen=cen.copy(),nn=nn.copy(),t=t.copy(),A=A,bb=bb.copy()),open('build/braid.pkl','wb'))
# 編み込みの下敷き: 低い位置から見上げても、編み目と地肌の間から向こうの景色が抜けないように、頭に沿う1本を中に通す
iu=np.where(np.abs(A)<84)[0]; Pu=headpt(A[iu],el[iu]-2.2,.0042)
for _ in range(20): Pu[1:-1]=(Pu[:-2]+Pu[1:-1]*2+Pu[2:])/4
tu=tan_(Pu); nu=sd(Pu)[1]; nu-=tu*(nu*tu).sum(1,keepdims=True); nu/=np.linalg.norm(nu,axis=1,keepdims=True); wu=.0098*np.minimum(1,(84-np.abs(A[iu]))/14+.05)
tube(K_,Pu,nu,tu,wu,wu*.62,10,np.column_stack([(A[iu]+180)/360,np.zeros(len(iu)),np.full(len(iu),.34),np.zeros(len(iu))]),np.column_stack([np.full(len(iu),.52),np.full(len(iu),.3)]),.04,1.3)
for k in range(3):
    ph=s/.034*2*np.pi+k*2*np.pi/3; P=cen+bb*(.0088*np.sin(ph))[:,None]+nn*(.0040*np.sin(2*ph))[:,None]; tt=np.gradient(P,axis=0); tt/=np.linalg.norm(tt,axis=1,keepdims=True); n2=nn-tt*(nn*tt).sum(1,keepdims=True); n2/=np.linalg.norm(n2,axis=1,keepdims=True); wv=np.full(len(P),.0066)*(1+.12*np.sin(ph*2))*(1-.97*sm_(np.abs(A),104,117)) # 花飾りの下で細く終え、長い髪の間から編み目の端をのぞかせない
   
    a=np.column_stack([(A+180)/360,np.zeros(len(P)),np.full(len(P),.3+.2*k),np.zeros(len(P))]); b=np.column_stack([np.full(len(P),.75),np.full(len(P),.3)]); tube(K_,P,n2,tt,wv,wv*.78,10,a,b,.10,k*.3)
    for _ in range(24): th=rng.uniform(-.3,np.pi+.3); S=P+np.cross(tt,n2)*(np.cos(th)*wv*1.03)[:,None]+n2*(np.sin(th)*wv*.82)[:,None]; S+=np.cumsum(rng.normal(0,.00009,S.shape),0); e=np.where(np.abs(A)<108)[0]; rad=.00036*(1-sm_(np.abs(A[e]),98,108)); aa=a.copy();aa[:,2]=rng.random(); strand2(F_,S[e],n2[e],tt[e],rad,aa[e],b[e])
out['hlock']=fin(L_); out['hlock']['w']=np.concatenate(W_)[:,None]; assert len(out['hlock']['w'])==len(out['hlock']['p'])
out['hcore']=fin(K_); out['hcore']['w']=np.concatenate(KW_)[:,None]; assert len(out['hcore']['w'])==len(out['hcore']['p'])
# --- 生え際: 肌から髪へなめらかに移る短い毛
def side(p): # 額の生え際に沿って、分け目から耳へ下りる向き（前髪の流れと同じ。後ろ向きのままだと前髪を横切る針のような毛になる）
    a,e=ang(p); s=1. if p[0]>PART else -1.; ar,er=np.radians(a),np.radians(e); ea=np.array([np.cos(ar),0,-np.sin(ar)]); ee=np.array([-np.sin(ar)*np.sin(er),np.cos(er),-np.cos(ar)*np.sin(er)]); dh=(hairline(abs(a)+4)-hairline(abs(a)-4))/8; d=ea*s*np.cos(er)+ee*(dh+.10); return d/np.linalg.norm(d)
edge=np.where((sv>-1.5)&(sv<4.5)&(Y[:,1]>1.40)&(np.abs(ang(Y)[0])<82))[0]
for i in rng.choice(edge,1900,replace=True): # 端ほどまばら・細く・短く。うぶ毛のように向きもばらける
    ef_=np.clip((sv[i]+3.4)/4.4,0,1)
    if rng.random()>.10+.90*ef_**1.5: continue
    if abs(ang(Y[i])[0])<58 and sv[i]>1.2: continue # 額の奥は長い束が覆うので、短い毛を重ねない（交差して傷に見える）
    if abs(ang(Y[i])[0])>42 and rng.random()<.62: continue # こめかみは、櫛の歯のようにそろった短い毛を減らし、長い髪のかぶりにまかせる
    az=ang(Y[i])[0]; fro=float(np.clip((84-abs(az))/14,0,1)); fro=max(fro,.55*float(np.clip((128-abs(az))/24,0,1))); ln=rng.uniform(.010,.072-.040*fro)*(.45+.55*ef_)*rng.uniform(.7,1.15); n=8; p=Y[i]+N[i]*.0002+rng.normal(0,.0016,3); s0_,n0_=sd(p); p=p+n0_*(.0003-s0_); fd=fro*(1-(.48*float(1-sm_(sv[i],-.6,.6)) if abs(az)<45 else 0)); d=flow(Y[i][None],N[i][None])[0]*(1-fd)+side(Y[i])*fd+N[i]*rng.uniform(.03,.20-.15*fro)+rng.normal(0,.13-.09*ef_,3); d/=np.linalg.norm(d); Pq=[p]; cv_=rng.normal(0,.16-.10*ef_,3)
    for k in range(n-1):
        s_,nq=sd(p); f_=flow(p[None],nq[None])[0]*(1-fd)+side(p)*fd; d=d*.78+f_*.22+cv_*.16; d/=np.linalg.norm(d); p=p+d*ln/(n-1); s_,nq=sd(p); tg_=.0004+(.0030-.0022*fro)*k/n; p=p+nq*(max(0,tg_-s_) if s_<tg_ else -.6*max(0,s_-tg_-.0006)); Pq.append(p) # 肌に沿わせ、前髪の下へもぐらせる（髪の上に浮くと針に見える）
    Pq=np.array(Pq); tt=np.gradient(Pq,axis=0); tt/=np.linalg.norm(tt,axis=1,keepdims=True); Hq=hull(Pq,sd(Pq)[1]); Hq-=tt*(Hq*tt).sum(1,keepdims=True); Hq/=np.linalg.norm(Hq,axis=1,keepdims=True); u=np.linspace(0,1,n); az=ang(Y[i])[0]; rad=np.interp(u,[0,.3,.8,1],[.22,.8,1.,.4])*rng.uniform(.00009,.00021)*(.45+.55*ef_); tube(F_,Pq,Hq,tt,rad,rad,3,np.column_stack([np.full(n,(az+180)/360),np.zeros(n),np.full(n,rng.random()),np.zeros(n)]),np.column_stack([.70+.3*u,.25+u*.2]))
# --- 産毛・はね毛
for _ in range(150):
    i=cand[rng.integers(len(cand))]; a,e=az_(i)
    if (e>22 and rng.random()<.92) or (abs(a)<80 and e>0): continue # 頭頂とティアラのまわりに針のような毛を立てない
    P,NN,t,L,free,az=grow(i,rng.uniform(.05,.13),rng.uniform(.007,.012),jit=.02,amp=.010,phase=rng.uniform(0,6)); s_,n_=sd(P); P=P+n_*np.maximum(0,.003*np.minimum(1,np.arange(len(P))/4)-s_)[:,None]; u=L/L[-1]; rad=.00026*(1-u**2*.8); a=np.column_stack([np.full(len(P),(az+180)/360),swy(P),np.full(len(P),rng.random()),np.zeros(len(P))]); b=np.column_stack([np.clip(L/.09,0,1),u]); e=np.unique(np.concatenate([np.arange(0,len(P),2),[len(P)-1]])); tube(F_,P[e],NN[e],t[e],rad[e],rad[e],3,a[e],b[e])
out['hfine']=fin(F_)
def tuck(L,K): # 束が隣の束や芯の下へもぐる所は、板のまま切れると「四角い切り口」に見える。もぐる手前の数節で幅を細め、とがって消えるようにする
    from scipy.spatial import cKDTree as KD
    V=L['p'].reshape(-1,3,3); S=(V[:,0]+V[:,2])/2; m=len(S); t=L['t'][::3]; n=L['n'][1::3]; n=n-t*(n*t).sum(1,keepdims=True); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12; w=L['w'][::3,0]; z=L['a'][::3,2]; u=L['b'][::3,1]
    rid=np.r_[0,np.cumsum(np.diff(u)<0)]; cr=sm_(S[:,1],1.46,1.54); fr=np.modf(z*137.31)[0]; bias=.0042+(.0012-.0042)*cr+(.0026+(.0066-.0026)*sm_(S[:,1],1.47,1.53))*fr # 描くときの手前への寄せ（princess.js と同じ式）
    st=np.zeros(m); d_=np.linalg.norm(S[1:]-S[:-1],axis=1); same=rid[1:]==rid[:-1]; st[:-1]=np.maximum(st[:-1],d_*same); st[1:]=np.maximum(st[1:],d_*same)
    T=KD(S); D=np.full(m,9.)
    for c in range(0,m,4000):
        ii=np.arange(c,min(m,c+4000)); nb=T.query_ball_point(S[ii],.0095); I=np.repeat(ii,[len(x) for x in nb]); J=np.concatenate([np.asarray(x,int) for x in nb]); k=rid[I]!=rid[J]; I=I[k];J=J[k]; e=S[I]-S[J]; al=(e*t[J]).sum(1); h=(e*n[I]).sum(1); lt=np.linalg.norm(e-t[J]*al[:,None]-n[I]*h[:,None],axis=1); ok=(np.abs(al)<st[J]*.55+.0004)&(lt<w[J]*.85)&((n[I]*n[J]).sum(1)>.3)&(np.abs((t[I]*t[J]).sum(1))>.55); np.minimum.at(D,I[ok],(h+bias[I]-bias[J])[ok])
    Q=KD(K['p'][:NCORE]); dd,q=Q.query(S,k=4); hc=((S[:,None]-K['p'][q])*K['n'][q]).sum(2).mean(1); D=np.minimum(D,np.where(dd[:,0]<.006,hc+bias,9.))
    s=np.ones(m); cov=D<.0004; idx=np.arange(m); g=np.full(m,99.); l=-999; lr=-1
    for i in range(m):
        if rid[i]!=lr: l=-999; lr=rid[i]
        if cov[i]: l=i
        g[i]=min(g[i],i-l)
    l=9**9; lr=-1
    for i in range(m-1,-1,-1):
        if rid[i]!=lr: l=9**9; lr=rid[i]
        if cov[i]: l=i
        g[i]=min(g[i],l-i)
    tl_=3.2+5.8*(1-sm_(S[:,1],1.45,1.52)); s=np.clip(g/tl_,0,1)**np.where(tl_>4,1.15,.8) # 首まわりから下は内側からも見えるので、切り口を長くとがらせる
    print('束のもぐり: 節 %.1f%% が下, 細めた節 %.1f%%'%(cov.mean()*100,((s<1)&~cov).mean()*100)); s=np.maximum(s,.015); V=S[:,None]+(V-S[:,None])*s[:,None,None]; L['p']=V.reshape(-1,3); L['w']=L['w']*np.repeat(s,3)[:,None]; r3=L['i']//3; keep=(s[r3]>.02).any(1); print('束の三角形 %d → %d（隠れて見えない所を省く）'%(len(keep),keep.sum())); L['i']=L['i'][keep]; return L
def tuckc(K): # 芯の房どうしが重なってもぐる所も、丸太を輪切りにしたような切り口に見える: もぐる手前の数節で幅を細め、相手の面へ沈めて、とがって消えるようにする
    from scipy.spatial import cKDTree as KD
    T_=[r for r in TUB_ if r[0]<NCORE]; P=np.concatenate([r[3] for r in T_]); B=np.concatenate([r[4] for r in T_]); N=np.concatenate([r[5] for r in T_]); t=np.concatenate([r[6] for r in T_]); w=np.concatenate([r[7] for r in T_]); h=np.concatenate([r[8] for r in T_]); rid=np.repeat(np.arange(len(T_)),[r[1] for r in T_]); m=len(P)
    N=N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12); st=np.zeros(m); d_=np.linalg.norm(P[1:]-P[:-1],axis=1); same=rid[1:]==rid[:-1]; st[:-1]=np.maximum(st[:-1],d_*same); st[1:]=np.maximum(st[1:],d_*same)
    S=P+N*h[:,None]; Q=KD(P); cov=np.zeros(m,bool)
    for c in range(0,m,3000):
        ii=np.arange(c,min(m,c+3000)); nb=Q.query_ball_point(S[ii],.022); I=np.repeat(ii,[len(x) for x in nb]); J=np.concatenate([np.asarray(x,int) for x in nb]); k=rid[I]!=rid[J]; I=I[k];J=J[k]; e=S[I]-P[J]; al=(e*t[J]).sum(1); v=(e*N[J]).sum(1); lt=np.linalg.norm(e-t[J]*al[:,None]-N[J]*v[:,None],axis=1); ok=(np.abs(al)<st[J]*.6+.0004)&(lt<w[J]*.8)&(v<h[J]*np.sqrt(np.clip(1-(lt/np.maximum(w[J],1e-6))**2,0,1)))&(v>-.016)&((N[I]*N[J]).sum(1)>.2); cov[I[ok]]=True
    def near(f): # 節いくつで f の所に着くか（同じ房の中）
        g=np.full(m,99.)
        for rng_ in (range(m),range(m-1,-1,-1)):
            l=None; lr=-1
            for i in rng_:
                if rid[i]!=lr: l=None; lr=rid[i]
                if f[i]: l=i
                if l is not None: g[i]=min(g[i],abs(i-l))
        return g
    o=0
    for r in T_: # 節ごとの細かい揺れをならす: 短い区間の「下・上」は無視し、長く続くもぐりだけを扱う
        c_=cov[o:o+r[1]].astype(float); k_=max(3,int(round(.018/max(st[o:o+r[1]].mean(),1e-4)))); k_+=1-k_%2; c_=np.convolve(np.pad(c_,k_//2,mode='edge'),np.ones(k_)/k_,'valid')>.5; cov[o:o+r[1]]=c_
        ed=np.flatnonzero(np.diff(np.r_[0,(~c_).astype(int),0])); 
        for a_,b_ in zip(ed[::2],ed[1::2]):
            if (b_-a_)*st[o:o+r[1]].mean()<.030: cov[o+a_:o+b_]=True # ほんの少しだけ顔を出す所は、出さずに沈める
        o+=r[1]
    L_a=near(cov)*st; L_b=near(~cov)*st; s=np.where(cov,np.clip(.04+(L_b-.012)/.040,.04,1),np.clip(L_a/.034,0,1)**.8); s=np.maximum(s,.06); print('芯の房: 節 %.1f%% が下, 細めた節 %.1f%%'%(cov.mean()*100,(s<1).mean()*100)); o=0
    for r in T_:
        n,sd_=r[1],r[2]; q=slice(r[0],r[0]+n*sd_); V=K['p'][q].reshape(n,sd_,3); k=s[o:o+n][:,None]; e=V-r[3][:,None]; Bn=r[4]/(np.linalg.norm(r[4],axis=1,keepdims=True)+1e-12); Nn=N[o:o+n]; b_=(e*Bn[:,None]).sum(-1); n_=(e*Nn[:,None]).sum(-1); rest=e-Bn[:,None]*b_[...,None]-Nn[:,None]*n_[...,None]; K['p'][q]=(r[3][:,None]+rest+Bn[:,None]*(b_*k)[...,None]+Nn[:,None]*(n_*(.35+.65*k)-r[8][:,None]*.45*(1-k))[...,None]).reshape(-1,3); wm_=np.percentile(K['w'][q],85); K['w'][q]=wm_*np.clip(K['w'][q]*np.repeat(np.maximum(s[o:o+n],.2),sd_)[:,None]/wm_/.25,0,1); o+=n # 毛筋の模様の幅の基準は1本の房の中で一定: 節ごとの太さを使うと、房が細まる所で筋が毛の流れを斜めに横切り、切り口に見える（先端の、もとの太さの1/4より細い所だけ0へ落とす）
    return K
out['hcore']=tuckc(out['hcore']); out['hlock']=tuck(out['hlock'],out['hcore'])
for k in ('hlock','hcore','hfine'): # 分け目は定規で引いた線にしない: ゆるく蛇行させる（src/princess.js の pm と同じ式）
    p_=out[k]['p']; q_=p_[:,1]-p_[:,2]-1.395; p_[:,0]+=(.0026*np.sin(q_*48.-.6)+.0009*np.sin(q_*150.+1.))*np.exp(-(p_[:,0]/.032)**2)*sm_(p_[:,1],1.500,1.524)*sm_(p_[:,2],-.03,.02)
for k,v in out.items(): print(k,'v',len(v['p']),'tri',len(v['i']))
pickle.dump(out,open('build/hair.pkl','wb'))

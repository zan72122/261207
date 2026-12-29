"""衣装の布：XPBD（小刻み積分・彩色した並列拘束）で縁石の上へ落とす。体は距離場、縁石は式で当たりを取る。"""
from person import *; import time,sys
# ---- 体の距離場（腕と手は除ける）
def sdf(P,N,lo,hi,h=.007,far=.12):
    n=np.ceil((np.array(hi)-lo)/h).astype(int)+1; g=np.stack(np.meshgrid(*[lo[k]+np.arange(n[k])*h for k in range(3)],indexing='ij'),-1).reshape(-1,3); d,i=KD(P).query(g,k=4,distance_upper_bound=far,workers=4); o=np.full(len(g),far)
    m=np.isfinite(d[:,0]); w=np.where(np.isfinite(d[m]),1/(d[m]**2+1e-6),0); i=np.where(np.isfinite(d[m]),i[m],0); s=((g[m,None]-P[i])*N[i]).sum(-1); s=(s*w).sum(1)/w.sum(1); dm=d[m,0]; o[m]=np.where(dm<.02,s,np.sign(s)*dm); return o.reshape(n).astype(np.float32),np.array(lo,float),h
def simulate(X,im,Lu,Lv,cols,T,dt=1/1200,th=.0022,thb=.0035,mu=.35,g=-9.8,damp=.9985,press=0,yw=.004,self_h=0,stiff=(2e-9,4e-6,2.5e-5,2.5e-5),closed=True,rim=True,end=None):
    """src/cloth.cpp を呼ぶ。X:(n,m,3)、Lu/Lv は横糸・縦糸の自然長、cols は距離場の列、end は留めた点の行き先"""
    import subprocess; n,m=X.shape[:2]; f32=lambda a:np.ascontiguousarray(a,np.float32).tobytes(); lv=np.zeros((n,m)); lv[:,:-1]=Lv; tmp=C_+f'/cl_{os.getpid()}'
    with open(tmp+'.in','wb') as f:
        f.write(struct.pack('<3i20f2i',n,m,len(cols),dt,T,g,damp,th,thb,mu,press,self_h,*stiff,yw,PX-.038,PZ-.038,RIM_W+.052,RIM_Y,PAVE_Y-.1,.026,int(closed),int(rim))); f.write(f32(X)); f.write(f32(im)); f.write(f32(Lu)); f.write(f32(lv)); f.write(struct.pack('<i',end is not None))
        if end is not None: f.write(f32(end))
        for D,lo,h in cols: f.write(struct.pack('<3i4f',*D.shape,*lo,h)); f.write(f32(D))
    subprocess.run([ROOT+'/work/bin/cloth',tmp+'.in',tmp+'.out'],check=True); X=np.fromfile(tmp+'.out',np.float32).reshape(n,m,3).astype(float); os.remove(tmp+'.in'); os.remove(tmp+'.out'); return X
def up2(X,ax):
    """布の格子を倍に（輪の向き ax=0 は閉じ、ax=1 は開き）三次補間"""
    if ax==0: mid=(-np.roll(X,1,0)+9*X+9*np.roll(X,-1,0)-np.roll(X,-2,0))/16; O=np.empty((2*len(X),)+X.shape[1:]); O[::2]=X; O[1::2]=mid; return O
    Y=np.swapaxes(X,0,1); e=np.concatenate([2*Y[:1]-Y[1:2],Y,2*Y[-1:]-Y[-2:-1]]); mid=(-e[:-3]+9*e[1:-2]+9*e[2:-1]-e[3:])/16; O=np.empty((2*len(Y)-1,)+Y.shape[1:]); O[::2]=Y; O[1::2]=mid; return np.swapaxes(O,0,1)
# ---- 体
class Body:
    def __init__(s):
        V,s.r=posed(False); Vw,A=s.r.skin(); _,F,b,reg=base(); F=F[b]; w=np.zeros(len(V)); arm=np.zeros(len(V)); fo=np.zeros(len(V))
        for k,l in s.r.w.items():
            if l and (k.startswith(('upperarm','lowerarm','wrist','finger','metacarpal'))): a=np.array(l); np.add.at(arm,a[:,0].astype(int),a[:,1])
        f,u,R,W_,A_,ar=compact(F,V,Vw,A[:,:3,:].reshape(-1,12),arm); X=np.concatenate([R,W_,A_,ar[:,None]],1)
        for _ in range(2): X,f=catmull(X,f)
        s.I=tris(f); s.R=X[:,:3]; s.P=np.einsum('nij,nj->ni',X[:,6:18].reshape(-1,3,4)[:,:,:3],s.R)+X[:,6:18].reshape(-1,3,4)[:,:,3]; s.A=X[:,6:18].reshape(-1,3,4); s.arm=X[:,18]; s.NR=vnormals(s.R,s.I); s.N=vnormals(s.P,s.I)
        m=s.arm<.45; s.kt=KD(s.R[m]); s.At=s.A[m]; s.ka=KD(s.R); s.m=m
    def pose(s,q,torso=True,k=24):
        """基準姿勢で作った物を体に追随させる（近い肌の重みをなだらかに混ぜる）"""
        sh=q.shape; q=q.reshape(-1,3); d,i=(s.kt if torso else s.ka).query(q,k=k,workers=4); w=1/(d**2+4e-4); w/=w.sum(1,keepdims=True); A=np.einsum('nk,nkij->nij',w,(s.At if torso else s.A)[i]); return (np.einsum('nij,nj->ni',A[:,:,:3],q)+A[:,:,3]).reshape(sh)
def radius(S,y,th,c=(0,-.005),r1=.22):
    """基準姿勢の胴の、軸からの半径。距離場を外から内へたどる"""
    D,lo,h=S; y,th=np.broadcast_arrays(y,th); r=np.full(y.shape,r1)
    from scipy.ndimage import map_coordinates
    for _ in range(40):
        p=np.stack([c[0]+r*np.sin(th),y,c[1]+r*np.cos(th)]); d=map_coordinates(D,[(p[k]-lo[k])/h for k in range(3)],order=1,mode='nearest'); r=np.maximum(r-d*.9,.02)
    return r
def hull(r,th,k):
    """水平断面を張りのある布のように凸にする（k で混ぜる）"""
    from scipy.spatial import ConvexHull
    o=r.copy()
    for j in range(r.shape[1]):
        p=np.stack([r[:,j]*np.sin(th),r[:,j]*np.cos(th)],1); H=ConvexHull(p); e=H.equations; d=np.stack([np.sin(th),np.cos(th)],1); den=d@e[:,:2].T; t=np.where(den>1e-6,-e[:,2]/np.where(den>1e-6,den,1),9).min(1); o[:,j]=r[:,j]*(1-k)+t*k
    return o
WAIST=1.000
def skirt(B,Sr):
    n,m=224,56; th=np.arange(n)*2*np.pi/n; rw=gf(radius(Sr,WAIST,th),3,mode='wrap')+.004; ring=np.stack([rw*np.sin(th),np.full(n,WAIST),-.005+rw*np.cos(th)],1)
    W0=B.pose(ring); c=W0.mean(0); U=B.pose(np.stack([ring[:,0],ring[:,1]+.02,ring[:,2]],1)); up=nrm((U-W0).mean(0)); up=nrm(up*.5+[0,.5,0]); out=nrm(W0-c); out=nrm(out-up*(out@up)[:,None]); az=np.arctan2(out[:,2],out[:,0])   # 0=+x, 90°=+z(水の側)
    g=lambda a,w:np.exp(-((((az-np.radians(a)+np.pi)%(2*np.pi))-np.pi)/np.radians(w))**2)
    Lb=.76+.10*g(180,45)-.03*g(0,40)+.02*g(-120,40); d=np.maximum(-(PZ-.038)-W0[:,2],.02)/np.maximum(np.sin(az),.02); Lw=d+.275; L=-np.log(np.exp(-Lb*22)+np.exp(-Lw*22))/22; L=gf(L,4,mode='wrap'); print('裾丈',np.round([L.min(),L.max()],2),'腰',np.round(c,2))
    s=np.linspace(0,1,m)**1.0; circ0=2*np.pi*rw.mean(); rng=np.random.default_rng(3); ph=np.cumsum(rng.uniform(.6,1.4,n)); ph=ph/ph[-1]*2*np.pi*34
    Lu=np.stack([(circ0*1.9+2*np.pi*(1.12+.42*s_)*s_*L)/n for s_ in s],1); Lv=(np.diff(s)[None,:]*L[:,None]); S=s[None,:]*L[:,None]
    amp=.010+.045*s[None]; X=W0[:,None]+out[:,None]*S[...,None]*.66+up*((.012*np.sin(ph)[:,None]*ss(0,.04,S)+.02*ss(0,.05,S)+amp*np.cos(ph+.6*np.sin(ph*.21))[:,None]*ss(0,.1,s)[None]))[...,None]; im=np.ones((n,m)); im[:,0]=0
    return X,im,Lu,Lv,L
def uncrumple(X,it=14):
    """面が細かく裏返って潰れた所だけを探し、そこをならす。大きなひだと重なりはそのまま"""
    n,m=X.shape[:2]; I=grid_faces(n,m,True); g2=lambda a,s1:gf(gf(a,s1,axis=0,mode='wrap'),s1,axis=1); tot=None
    for k in range(it):
        N=vnormals(X.reshape(-1,3),I).reshape(n,m,3); M=nrm(g2(N,7)); f=g2(((N*M).sum(-1)<.50).astype(float),7); w=ss(.05,.22,f)[...,None]; w[:,0]=0
        if k==0: tot=w.mean()
        if w.max()<=0: break
        Xs=g2(X,4); X=X*(1-w)+Xs*w
    print('潰れをならした割合 %.3f → %.3f'%(tot,w.mean())); return X
def run_skirt(B,Sr):
    X,im,Lu,Lv,L=skirt(B,Sr); m=B.arm<.3; S=sdf(B.P[m],B.N[m],(-.05,-.1,-2.0),(1.45,.60,-1.0))
    if os.environ.get('SK2'): T1,T2=.002,.002
    else: T1,T2=1.3,.55
    X=simulate(X,im,Lu,Lv,[S],T1,self_h=0,dt=1/900,damp=.997,mu=.8); 
    def sub(X,Lu,Lv): X=up2(up2(X,0),1); Lu=np.repeat(Lu,2,0)/2; Lu=up2(Lu[...,None],1)[...,0]; Lv=np.repeat(np.repeat(Lv,2,0),2,1)/2; return X,Lu,Lv
    X,Lu,Lv=sub(X,Lu,Lv); im=np.ones(X.shape[:2]); im[:,0]=0; X=simulate(X,im,Lu,Lv,[S],T2,dt=1/1500,self_h=.0045,mu=.8,stiff=(2e-9,3e-6,8e-6,8e-6))
    f_=C_+'/skirt2.npz'
    if os.environ.get('SK2') and os.path.exists(f_): z=np.load(f_); X,Lu,Lv=z['X'],z['Lu'],z['Lv']
    else: X,Lu,Lv=sub(X,Lu,Lv); np.savez(f_,X=X,Lu=Lu,Lv=Lv)
    im=np.ones(X.shape[:2]); im[:,0]=0; X=simulate(X,im,Lu,Lv,[S],.22,dt=1/2400,self_h=.0036,mu=.8,stiff=(1e-9,2e-6,2.5e-6,2.5e-6)); np.save(C_+'/skirt3.npy',X); return pleats(X,Lv)
def separate(X,Lv,gap=.0042,it=7):
    """折り重なって互いに突き抜けた層を、ならした高さの順に上下へ引き離す"""
    n,m=X.shape[:2]; X=X.copy(); g2=lambda a,p,q:gf(gf(a,p,axis=0,mode='wrap'),q,axis=1); lv_=np.r_[0,np.cumsum(Lv.mean(0))]; iu,iv=np.divmod(np.arange(n*m),m); s0=np.arange(0,n*m,2); s0=s0[iv[s0]>m*.18]
    for k in range(it):
        ed=(g2(np.linalg.norm(np.roll(X,-1,0)-X,axis=-1),10,4)).ravel(); P=X.reshape(-1,3); Y=g2(X[...,1],9,9).ravel(); Q=P*[1,.45,1]; q=KD(Q).query(Q[s0],k=40,distance_upper_bound=.0085,workers=4)[1]; ok=q<n*m; q=np.where(ok,q,0); a=s0[:,None]
        du=np.abs(iu[q]-iu[a]); du=np.minimum(du,n-du); far=ok&(np.hypot(du*ed[a],lv_[iv[q]]-lv_[iv[a]])>.060); hi=far&(Y[q]<Y[a]); need=np.where(hi,P[q,1]+gap-P[a,1],0).max(1); d=np.zeros(n*m); c=np.zeros(n*m); d[s0]=np.maximum(need,0); c[s0]=1
        D=g2(d.reshape(n,m),4,4)/np.maximum(g2(c.reshape(n,m),4,4),.05); D=np.maximum(D,0)*1.35
        if k in (0,it-1): print('層の突き抜け %.4f 最大 %.1fmm'%((need>.0008).mean(),need.max()*1e3))
        if need.max()<.0006: break
        X[...,1]+=np.minimum(D,.012)
    w=ss(.15,.35,np.linspace(0,1,m))[None,:,None]; return X*(1-w)+w*g2(X,2.2,1.6)  # 縁のぎざぎざを取る
def pleats(X,Lv):
    """落ち着いた布の上に、不揃いな放射状のひだを載せる。布が自分に重なる所と短い水ぎわは浅くする"""
    n,m=X.shape[:2]; s=np.linspace(0,1,m)[None]; R_=np.random.default_rng(21); g2=lambda a,p,q:gf(gf(a,p,axis=0,mode='wrap'),q,axis=1)
    def wave(k,seed,p,bend): # 段が進むほど横へ流れる、間隔も深さも不揃いな畝
        r=np.random.default_rng(seed); q=np.cumsum(gf(r.uniform(.2,2.,n),n/k*.3,mode='wrap')); q=q/q[-1]*2*np.pi*k; d=g2(r.normal(0,1,(n,m)),n/k*1.6,26); d=d/d.std()*bend*s; a=g2(r.normal(0,1,(n,m)),n/k*.6,30); a=np.clip(1+.8*a/a.std(),0,2.4); return (.5+.5*np.cos(q[:,None]+d))**p*a
    N=vnormals(X.reshape(-1,3),grid_faces(n,m,True)).reshape(n,m,3); N=N*np.sign(N[...,1].mean()); N=nrm(g2(N,5,3)+[0,.35,0])
    ed=g2(np.linalg.norm(np.roll(X,-1,0)-X,axis=-1),10,4)*n
    P=X.reshape(-1,3); sub_=np.arange(0,n*m,3); t=KD(P[sub_]); q=t.query_ball_point(P[sub_],.022,workers=4); iu,iv=np.divmod(sub_,m); ov=np.zeros(n*m); lv_=Lv.mean(1)
    for a,l in zip(sub_,q): l=np.asarray(l); du=np.abs(iu[l]-a//m); du=np.minimum(du,n-du); ov[a]=(np.hypot(du*ed[a//m,a%m]/n,(iv[l]-a%m)*lv_[a//m])>.085).any()   # 布の上では遠いのに、空間では近い所
    ov=g2(ov.reshape(n,m)*3,9,9); free=1-ss(.05,.35,ov)
    h=np.minimum(.021*wave(58,4,1.4,1.5),.15*ed/58)*ss(.26,.92,s)+np.minimum(.0062*wave(131,9,1.2,1.8),.11*ed/131)*ss(.45,1.,s); print('ひだ 最大 %.1fmm 重なり %.2f'%(h.max()*1e3,1-free.mean())); h=g2(h*(.08+.92*free),2,2)
    return separate(X+N*h[...,None],Lv)
# ---- 胴衣・帯・袖（基準姿勢で裁ち、体に追随させる）
def ytop(th):
    a=np.abs((th+np.pi)%(2*np.pi)-np.pi); d=np.degrees(a); return 1.159+.026*np.exp(-((d-34)/26)**2)+.012*np.exp(-((d-95)/30)**2)-.004*np.exp(-(d/11)**2)
def bodice(B,Sr,n=720,m=200):
    th=np.arange(n)*2*np.pi/n; yt=gf(ytop(th),4,mode='wrap'); t=np.linspace(0,1,m); y=(WAIST-.012)+(yt[:,None]-WAIST+.012)*t; Y=np.linspace(WAIST-.02,1.20,70); r=radius(Sr,Y[None],th[:,None]); r=hull(r,th,.86); r=gf(gf(r,1.6,axis=1),4,axis=0,mode='wrap'); from scipy.ndimage import map_coordinates as mc
    off=.0036; R=mc(np.concatenate([r,r[:1]]),[np.broadcast_to(np.arange(n)[:,None],y.shape),(y-Y[0])/(Y[1]-Y[0])],order=1); r0=mc(np.pad(radius(Sr,Y[None],th[:,None]),((0,1),(0,0)),mode='wrap'),[np.broadcast_to(np.arange(n)[:,None],y.shape),(y-Y[0])/(Y[1]-Y[0])],order=1); R=np.maximum(R,r0+.0008)+off
    for k in range(12): # 縫い目の骨（細い畝）と、張りの間のわずかな凹み
        a0=np.radians(np.array([0,17,36,58,82,110,140])[k] if k<7 else -np.array([17,36,58,82,110])[k-7]); a=a0*(1+.10*(1-t)*np.sign(1)); d=((th[:,None]-a+np.pi)%(2*np.pi)-np.pi)*R; R=R+.0009*np.exp(-(d/.0016)**2)-.0007*np.exp(-(d/.006)**2)
    e=ss(.0,.010,(yt[:,None]-y)); R=R-.0022*(1-e)  # 上端は肌へ沿わせる
    q=np.stack([R*np.sin(th)[:,None],y,-.005+R*np.cos(th)[:,None]],-1); inn=np.stack([(R[:,-1:]-.003)*np.sin(th)[:,None],y[:,-1:]-.006,-.005+(R[:,-1:]-.003)*np.cos(th)[:,None]],-1); q=np.concatenate([q,(q[:,-1:]+inn)/2+[0,.0036,0],inn],1); return q,th,yt
def sash(B,Sr,n=900,m=46):
    th=np.arange(n)*2*np.pi/n; Y=np.linspace(WAIST-.03,WAIST+.03,16); r=gf(hull(radius(Sr,Y[None],th[:,None]),th,.9),5,axis=0,mode='wrap'); t=np.linspace(0,1,m); y=WAIST-.021+.042*t+.0045*np.cos(th)[:,None]*-1; rr=np.stack([np.interp(y[i],Y,r[i]) for i in range(n)]); fold=np.zeros((n,m))
    for k in range(6): c=.09+.165*k+.05*np.sin(th*(1+k%3)+k*1.7)+.02*np.sin(th*5+k); d=(t[None]-c[:,None])/.055; fold+=np.exp(-d**2)*(.8+.3*np.sin(3*th+k*2))[:,None]
    env=np.sqrt(np.clip(1-(2*t-1)**8,0,1)); R=rr+.0045+.0030*np.clip(fold,0,1.3)*env+.002*env; return np.stack([R*np.sin(th)[:,None],y,-.005+R*np.cos(th)[:,None]],-1)
def sleeve(B,sd,n=256,m=120):
    """ふくらみ袖。両端の輪を腕に留め、余った布を内圧でふくらませる"""
    J_=B.r.J; sx=1 if sd=='L' else -1; a0=J_[f'upperarm01.{sd}'][0]; a1=J_[f'lowerarm01.{sd}'][0]; ax=nrm(a1-a0); L=np.linalg.norm(a1-a0); f=np.array([0,0,1.]); u=nrm(np.cross(f,ax)); m_=(B.arm>.02)&(B.R[:,0]*sx>0); S=sdf(B.R[m_],B.NR[m_],np.minimum(a0,a1)-.10,np.maximum(a0,a1)+.10,h=.004,far=.09); from scipy.ndimage import map_coordinates as mc; D,lo,h=S; th=np.arange(n)*2*np.pi/n
    def ring(t,tilt,off):
        c=a0+ax*t; e=(np.cos(th)[:,None]*u+np.sin(th)[:,None]*f); r=np.full(n,.075)
        for _ in range(40): p=c+e*r[:,None]+ax*(tilt*r*(e@u))[:,None]; d=mc(D,[(p[:,k]-lo[k])/h for k in range(3)],order=1,mode='nearest'); r=np.maximum(r-.8*d,.02)
        r=np.minimum(gf(r,5,mode='wrap'),.062)+off; return c+e*r[:,None]+ax*(tilt*r*(e@u))[:,None],e
    t0,t1=.012,L*.60; A,e0=ring(t0,-.55 if (u@[sx,0,0])*1>0 else .55,.004); C,e1=ring(t1,0,.004); PA,PC=B.pose(A,False),B.pose(C,False); ca,cc=PA.mean(0),PC.mean(0); s=np.linspace(0,1,m); mid=PA[:,None]*(1-s[None,:,None])+PC[:,None]*s[None,:,None]; o=mid-(ca*(1-s[:,None])+cc*s[:,None])[None]; ro=np.linalg.norm(o,axis=-1,keepdims=True); rng=np.random.default_rng(5+(sx>0)); ph=np.cumsum(rng.uniform(.6,1.4,n)); ph=ph/ph[-1]*2*np.pi*22; bulge=np.sin(np.pi*s)[None]**.7
    X=mid+o/ro*(bulge*.026+.004*np.sin(ph)[:,None]*np.sin(np.pi*s)[None]**.35)[...,None]; c0=np.linalg.norm(PA-np.roll(PA,1,0),axis=1).sum(); c1=np.linalg.norm(PC-np.roll(PC,1,0),axis=1).sum(); Lu=np.tile(((c0*(1-s)+c1*s)*1.95+.06*np.sin(np.pi*s))[None]/n,(n,1)); Lv=np.full((n,m-1),np.linalg.norm(cc-ca)*1.55/(m-1)); im=np.ones((n,m)); im[:,[0,-1]]=0; k=B.m|((B.arm>.02)&(B.P[:,1]>-.5)); lo_=X.min((0,1))-.05; hi_=X.max((0,1))+.05; SP=sdf(B.P,B.N,lo_,hi_,h=.005)
    return simulate(X,im,Lu,Lv,[SP],.5,dt=1/2400,damp=.996,press=22,rim=False,self_h=.0028,stiff=(1e-9,3e-6,4e-6,4e-6),th=.0015,thb=.002,g=-7)
def pattern(X,flat=False):
    """型紙の上の位置 [m]。裾は平らに広げた円形の布、胴は巻いた帯として、頂点に持たせる（糸目を通すため）"""
    n,m=X.shape[:2]; th=(np.arange(n)*2*np.pi/n+np.pi)%(2*np.pi)-np.pi; v=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X,axis=1),axis=-1).mean(0))]
    if flat: r=.115+v; q=np.stack([np.sin(th)[:,None]*r,np.cos(th)[:,None]*r],-1)
    else: q=np.stack([np.broadcast_to(th[:,None]*.125,(n,m)),np.broadcast_to(v,(n,m))],-1)
    return np.concatenate([q,np.ones((n,m,1))],-1).reshape(-1,3)
def export(name,X,flat=False): P,I=put('',X); write_mesh(name,P,I,vnormals(P,I),pattern(X,flat))
def put(name,X,closed=True,extra=None):
    n,m=X.shape[:2]; P=X.reshape(-1,3); I=grid_faces(n,m,closed,False); return P,I
if __name__=='__main__':
    if sys.argv[1:]==['mesh']: # 解き終えた布から網だけを書き直す
        z=np.load(C_+'/top.npz'); export('bodice.msh',z['X']); export('sash.msh',z['sash']); export('skirt.msh',np.load(C_+'/skirt.npy'),True); sys.exit()
    t=time.time(); B=Body(); m=B.m; Sr=sdf(B.R[m],B.NR[m],(-.25,.80,-.25),(.25,1.45,.25),h=.005); print('体 %.1fs'%(time.time()-t)); what=sys.argv[1:] or ['skirt','top','sleeve']
    if 'top' in what:
        q,th,yt=bodice(B,Sr); X=B.pose(q); export('bodice.msh',X); X2=B.pose(sash(B,Sr)); export('sash.msh',X2); np.savez(C_+'/top.npz',X=X,q=q,th=th,yt=yt,sash=X2)
    if 'sleeve' in what:
        l=[sleeve(B,s) for s in 'LR']; np.save(C_+'/sleeves.npy',np.stack(l)); P,I=merge([put('',x) for x in l]); write_mesh('sleeves.msh',P,I,vnormals(P,I))
    if 'skirt' in what:
        X=run_skirt(B,Sr); X[...,1]=np.maximum(X[...,1],.0035); dl=np.linalg.norm(np.diff(X,axis=1),axis=-1); d_=np.c_[np.cumsum(dl[:,::-1],1)[:,::-1],np.zeros(len(X))]; d_=gf(d_,6,axis=0,mode='wrap'); ov=ss(.0,.05,np.minimum(PX-np.abs(X[...,0]),PZ-np.abs(X[...,2]))); X[...,1]-=.030*ss(.105,-.01,d_)*ov*ss(.05,.02,X[...,1]); np.save(C_+'/skirt.npy',X); P,I=put('',X); w=(np.abs(P[:,0])<PX-.05)&(np.abs(P[:,2])<PZ-.05); print('水の上の最小の高さ',P[w,1].min() if w.any() else None,'x',P[:,0].min(),P[:,0].max(),'z',P[:,2].min(),P[:,2].max()); export('skirt.msh',X,True)
    print('計 %.1fs'%(time.time()-t))

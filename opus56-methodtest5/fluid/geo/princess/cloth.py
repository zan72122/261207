"""衣装の布：XPBD（小刻み積分・彩色した並列拘束）で岩の上へ落とす。体は距離場、岩は src/scene.h の陰関数を写した格子で当たりを取る。"""
from body import *; import time,sys,subprocess
def sdf(P,N,lo,hi,h=.007,far=.12):
    """点と法線から距離場を作る（近い四点の符号つき距離の重み平均）"""
    n=np.ceil((np.array(hi)-lo)/h).astype(int)+1; g=np.stack(np.meshgrid(*[lo[k]+np.arange(n[k])*h for k in range(3)],indexing='ij'),-1).reshape(-1,3); d,i=KD(P).query(g,k=4,distance_upper_bound=far,workers=2); o=np.full(len(g),far)
    m=np.isfinite(d[:,0]); w=np.where(np.isfinite(d[m]),1/(d[m]**2+1e-6),0); i=np.where(np.isfinite(d[m]),i[m],0); s=((g[m,None]-P[i])*N[i]).sum(-1); s=(s*w).sum(1)/w.sum(1); dm=d[m,0]; o[m]=np.where(dm<.02,s,np.sign(s)*dm); return o.reshape(n).astype(np.float32),np.array(lo,float),h
YMIN=.035   # 裾はこれより下げない（水面の少し上）
def rock():
    """岩と地面の距離場。水面より下へ裾が落ちないよう、低い水平面も合わせる"""
    f=C_+'/rock.bin'
    if not os.path.exists(f): subprocess.run([BIN+'/rockgrid',f],check=True)
    b=open(f,'rb').read(); n=struct.unpack('<3i',b[:12]); lo=np.array(struct.unpack('<3f',b[12:24])); h,=struct.unpack('<f',b[24:28]); D=np.frombuffer(b,np.float32,offset=28).reshape(n).copy(); y=lo[1]+np.arange(n[1])*h; return np.minimum(D,(y-YMIN)[None,:,None]).astype(np.float32),lo,h
def sample(S,q):
    from scipy.ndimage import map_coordinates as mc; D,lo,h=S; return mc(D,[(q[...,k]-lo[k])/h for k in range(3)],order=1,mode='nearest')
def simulate(X,im,Lu,Lv,cols,T,dt=1/1200,g=-9.8,damp=.9985,press=0,self_h=0,stiff=(2e-9,4e-6,2.5e-5,2.5e-5),closed=True,end=None,vmax=3.5):
    """cloth.cpp を呼ぶ。X:(n,m,3)、Lu/Lv は横糸・縦糸の自然長、cols は (距離場, 厚み, 摩擦) の列、end は留めた点の行き先"""
    n,m=X.shape[:2]; f32=lambda a:np.ascontiguousarray(a,np.float32).tobytes(); lv=np.zeros((n,m)); lv[:,:-1]=Lv; tmp=C_+f'/cl_{os.getpid()}'
    with open(tmp+'.in','wb') as f:
        f.write(struct.pack('<3i11fi',n,m,len(cols),dt,T,g,damp,press,self_h,*stiff,vmax,int(closed))); f.write(f32(X)); f.write(f32(im)); f.write(f32(Lu)); f.write(f32(lv)); f.write(struct.pack('<i',end is not None))
        if end is not None: f.write(f32(end))
        for (D,lo,h),th,mu in cols: f.write(struct.pack('<3i6f',*D.shape,*lo,h,th,mu)); f.write(f32(D))
    subprocess.run([BIN+'/cloth',tmp+'.in',tmp+'.out'],check=True); X=np.fromfile(tmp+'.out',np.float32).reshape(n,m,3).astype(float); os.remove(tmp+'.in'); os.remove(tmp+'.out'); return X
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
        sh=q.shape; q=q.reshape(-1,3); d,i=(s.kt if torso else s.ka).query(q,k=k,workers=2); w=1/(d**2+4e-4); w/=w.sum(1,keepdims=True); A=np.einsum('nk,nkij->nij',w,(s.At if torso else s.A)[i]); return (np.einsum('nij,nj->ni',A[:,:,:3],q)+A[:,:,3]).reshape(sh)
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
FULL,SEED=(1.15,.45),7   # 裾の広がりと、襞の並びの乱数
WAIST=1.000   # 基準姿勢での腰の線（m）
def out_radius(th): # 裾の届く水平距離。th は世界の方位（0=+x、90°=+z 手前）
    g=lambda a,w:np.exp(-((((th-np.radians(a)+np.pi)%(2*np.pi))-np.pi)/np.radians(w))**2)
    return .425+.485*g(182,36)+.14*g(125,34)+.02*g(80,32)-.02*g(20,30)-.03*g(-60,45)-.03*g(-100,40)
def skirt(B,Sr,R,full=FULL,seed=SEED):
    """腰の輪から、体と岩の上に張った糸の長さで丈を決めた、たっぷりした円形の布"""
    n,m=288,56; th=np.arange(n)*2*np.pi/n; rw=gf(radius(Sr,WAIST,th),3,mode='wrap')+.004; ring=np.stack([rw*np.sin(th),np.full(n,WAIST),-.005+rw*np.cos(th)],1)
    W0=B.pose(ring); c=W0.mean(0); U=B.pose(np.stack([ring[:,0],ring[:,1]+.02,ring[:,2]],1)); up=nrm((U-W0).mean(0)); up=nrm(up*.5+[0,.5,0]); out=nrm(W0-c); out=nrm(out-up*(out@up)[:,None]); az=np.arctan2(out[:,2],out[:,0])
    # 上から見た高さ（体と岩）
    k=(B.arm<.3)&(B.P[:,1]<c[1]); h=.012; lo=np.array([-1.7,.06]); nx,nz=200,148; ix=((B.P[k][:,[0,2]]-lo)/h).astype(int); H=np.full((nx,nz),-1.); ok=((ix>=0)&(ix<[nx,nz])).all(1); np.maximum.at(H,(ix[ok,0],ix[ok,1]),B.P[k][ok,1])
    D,rl,rh=R; ys=rl[1]+np.arange(D.shape[1])*rh; top=np.where(D<0,ys[None,:,None],-1).max(1); gx,gz=np.meshgrid(lo[0]+np.arange(nx)*h,lo[1]+np.arange(nz)*h,indexing='ij'); from scipy.ndimage import map_coordinates as mc,maximum_filter; H=np.maximum(maximum_filter(H,3),mc(top,[(gx-rl[0])/rh,(gz-rl[2])/rh],order=1,mode='nearest')+.004)
    Rh=out_radius(az)+.018*np.sin(az*3+1)+.012*np.sin(az*7+.4); L=np.zeros(n)
    for i in range(n): # 腰から裾の届く点まで、障害物の上を通る最短の糸
        d=np.array([np.cos(az[i]),np.sin(az[i])]); r=np.linspace(0,Rh[i],90); p=W0[i,[0,2]]+r[:,None]*d; y=mc(H,[(p[:,0]-lo[0])/h,(p[:,1]-lo[1])/h],order=1,mode='nearest'); y[0]=W0[i,1]; hull=[0]
        while hull[-1]<89: a=hull[-1]; s_=(y[a+1:]-y[a])/(r[a+1:]-r[a]); hull.append(a+1+int(np.argmax(s_)))
        L[i]=np.hypot(np.diff(r[hull]),np.diff(y[hull])).sum()
    L=gf(L,5,mode='wrap')*1.04+.02; print('丈 %.2f〜%.2f 腰'%(L.min(),L.max()),np.round(c,3))
    s=np.linspace(0,1,m); circ0=2*np.pi*rw.mean(); rng=np.random.default_rng(seed); ph=np.cumsum(rng.uniform(.5,1.5,n)); ph=ph/ph[-1]*2*np.pi*46
    Lu=np.stack([(circ0*2.0+2*np.pi*(full[0]+full[1]*s_)*s_*L)/n for s_ in s],1); Lv=(np.diff(s)[None,:]*L[:,None]); S=s[None,:]*L[:,None]
    amp=.010+.045*s[None]; X=W0[:,None]+out[:,None]*S[...,None]*.66+up*((.012*np.sin(ph)[:,None]*ss(0,.04,S)+.02*ss(0,.05,S)+amp*np.cos(ph+.6*np.sin(ph*.21))[:,None]*ss(0,.1,s)[None]))[...,None]; im=np.ones((n,m)); im[:,0]=0
    return X,im,Lu,Lv,L
def crossings(X,step=9000):
    """布どうしの突き抜け：辺と三角形の交わりを数える。X は (n,m,3) の筒（200 列ほどに粗くしてから渡す）。記憶を食わないよう小分けにする"""
    n,m=X.shape[:2]; P=X.reshape(-1,3); id_=np.arange(n*m).reshape(n,m); I=grid_faces(n,m,True); E_=np.concatenate([np.stack([id_,np.roll(id_,-1,0)],-1).reshape(-1,2),np.stack([id_[:,:-1],id_[:,1:]],-1).reshape(-1,2)]); a,b=P[E_[:,0]],P[E_[:,1]]; c=P[I].mean(1); rt=np.linalg.norm(P[I]-c[:,None],axis=2).max(1); K=KD(c); out=[]
    ln=np.linalg.norm(a-b,axis=1)/2; od=np.argsort(ln); R1=np.quantile(rt,.99)
    for q in np.array_split(od,max(1,len(od)//step)):
        L=K.query_ball_point((a[q]+b[q])/2,ln[q]+np.minimum(R1,ln[q]*2+.002)); k=np.array([len(x) for x in L]); e=np.repeat(q,k); t=np.concatenate([np.array(x,int) for x in L if len(x)] or [np.zeros(0,int)]); ok=~((I[t][:,:,None]==E_[e][:,None,:]).any((1,2))); e,t=e[ok],t[ok]; o,d=a[e],b[e]-a[e]; v0,v1,v2=P[I[t,0]],P[I[t,1]],P[I[t,2]]; e1,e2=v1-v0,v2-v0; h=np.cross(d,e2); w_=(e1*h).sum(1); w_=np.where(np.abs(w_)<1e-14,1e-14,w_); s_=o-v0; u=(s_*h).sum(1)/w_; w=np.cross(s_,e1); v=(d*w).sum(1)/w_; T=(e2*w).sum(1)/w_; x=(u>0)&(v>0)&(u+v<1)&(T>0)&(T<1); out.append(np.unique(e[x]))
    return np.concatenate(out),E_
def sub(X,Lu,Lv): X=up2(up2(X,0),1); Lu=np.repeat(Lu,2,0)/2; Lu=up2(Lu[...,None],1)[...,0]; Lv=np.repeat(np.repeat(Lv,2,0),2,1)/2; return X,Lu,Lv
def run_skirt(B,Sr,R,times=(1.5,.35)):
    """布どうしの当たりを最初の一歩から入れる。粗い網で当たり無しに落とすと襞が突き抜け、後の段では戻らない（交わり 2085 → 30）"""
    X,im,Lu,Lv,L=skirt(B,Sr,R); m=B.arm<.3; S=sdf(B.P[m],B.N[m],(-1.35,.20,.25),(.30,.80,1.45),h=.0075); cols=[(S,.0065,.7),(R,.0060,.8)]
    X,Lu,Lv=sub(X,Lu,Lv); im=np.ones(X.shape[:2]); im[:,0]=0; X=simulate(X,im,Lu,Lv,cols,times[0],dt=1/1500,self_h=.014,damp=.997,vmax=2.2,stiff=(2e-9,3e-6,5e-6,5e-6)); np.save(C_+'/sk2.npy',X); print('突き抜け（中の段）',len(crossings(X[::2,10::2])[0]))
    hr=(B.R[:,0]<0)&(np.linalg.norm(B.P-B.r.pos('finger3-1.R'),axis=1)<.17)&(B.arm>.5); q=B.P[hr]; SH=sdf(q,B.N[hr],q.min(0)-.04,q.max(0)+.04,h=.0035,far=.03); cols=cols+[(SH,.0022,.5)]   # 右手で布を押さえる
    X,Lu,Lv=sub(X,Lu,Lv); im=np.ones(X.shape[:2]); im[:,0]=0; X=simulate(X,im,Lu,Lv,cols,times[1],dt=1/2400,self_h=.0058,stiff=(1e-9,2e-6,1.2e-6,1.2e-6)); print('突き抜け（細かい段）',len(crossings(X[::4,20::4])[0])); np.savez(C_+'/skirt.npz',X=X,Lu=Lu,Lv=Lv,L=L); return X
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
    t0,t1=.012,L*.60; A,e0=ring(t0,-.55 if (u@[sx,0,0])*1>0 else .55,.004); C,e1=ring(t1,0,.004); PA,PC=B.pose(A,False),B.pose(C,False); ca,cc=PA.mean(0),PC.mean(0); s=np.linspace(0,1,m); mid=PA[:,None]*(1-s[None,:,None])+PC[:,None]*s[None,:,None]; o=mid-(ca*(1-s[:,None])+cc*s[:,None])[None]; ro=np.linalg.norm(o,axis=-1,keepdims=True); rng=np.random.default_rng(5+(sx>0)); ph=np.cumsum(rng.uniform(.6,1.4,n)); ph=ph/ph[-1]*2*np.pi*26; bulge=np.sin(np.pi*s)[None]**.7
    X=mid+o/ro*(bulge*.026+.004*np.sin(ph)[:,None]*np.sin(np.pi*s)[None]**.35)[...,None]; c0=np.linalg.norm(PA-np.roll(PA,1,0),axis=1).sum(); c1=np.linalg.norm(PC-np.roll(PC,1,0),axis=1).sum(); Lu=np.tile(((c0*(1-s)+c1*s)*2.15+.05*np.sin(np.pi*s))[None]/n,(n,1)); Lv=np.full((n,m-1),np.linalg.norm(cc-ca)*1.42/(m-1)); im=np.ones((n,m)); im[:,[0,-1]]=0; lo_=X.min((0,1))-.05; hi_=X.max((0,1))+.05; SP=sdf(B.P,B.N,lo_,hi_,h=.005)
    v=np.linspace(0,1,9); cf=np.stack([ring(t1-.0035+.0125*q,0,.0030+.0016*np.sin(np.pi*q)**.6)[0] for q in v],1); np.save(C_+f'/cuff{sd}.npy',B.pose(cf.reshape(-1,3),False).reshape(cf.shape))   # 袖口の帯
    return simulate(X,im,Lu,Lv,[(SP,.002,.35)],.6,dt=1/2400,damp=.996,press=8,self_h=.0028,stiff=(1e-9,3e-6,2.5e-6,2.5e-6),g=-7)
if __name__=='__main__':
    t=time.time(); what=sys.argv[1:] or ['skirt','top','sleeve','mesh']; B=Body(); m=B.m; Sr=sdf(B.R[m],B.NR[m],(-.25,.80,-.25),(.25,1.45,.25),h=.005); R=rock(); print('体 %.1fs'%(time.time()-t))
    if 'skirt' in what: X=run_skirt(B,Sr,R); print('裾の範囲 x %.2f..%.2f z %.2f..%.2f y %.3f..'%(X[...,0].min(),X[...,0].max(),X[...,2].min(),X[...,2].max(),X[...,1].min()))
    if 'top' in what: q,th,yt=bodice(B,Sr); np.savez(C_+'/top.npz',X=B.pose(q),q=q,th=th,yt=yt,sash=B.pose(sash(B,Sr)))
    if 'sleeve' in what: np.save(C_+'/sleeves.npy',np.stack([sleeve(B,s) for s in 'LR']))
    print('計 %.1fs'%(time.time()-t))

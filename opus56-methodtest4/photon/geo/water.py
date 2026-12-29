"""泉の水面。重力と表面張力の分散 ω²=(gk+σk³/ρ)tanh(kh) を持つ線形波を、壁で跳ね返る余弦の固有形で厳密に進める。"""
from kit import *; from scipy.fft import dctn,idctn; import sys
from layout import *
def solve(dx=.0025,seed=5,amb=1.0,ring=1.0,drip=1.0,plot=None):
    nx,nz=int(round(2*PX/dx)),int(round(2*PZ/dx)); x=(np.arange(nx)+.5)*dx-PX; z=(np.arange(nz)+.5)*dx-PZ; kx=np.pi*np.arange(nx)/(2*PX); kz=np.pi*np.arange(nz)/(2*PZ); KX,KZ=np.meshgrid(kx,kz,indexing='ij'); k=np.hypot(KX,KZ); w=np.sqrt((9.81*k+7.28e-5*k**3)*np.tanh(k*DEPTH)); nu=1.0e-6; gam=2*nu*k**2+.06; R=np.random.default_rng(seed)
    E=np.zeros((nx,nz)); cx=lambda p:np.cos(kx*(p+PX)); cz=lambda p:np.cos(kz*(p+PZ)); norm_=np.where(kx==0,1,2)[:,None]*np.where(kz==0,1,2)[None,:]/(4*PX*PZ)
    def src(px,pz,s,ts,q): # 半径 s の柔らかい押し。ts の各瞬間に体積速度 q
        A=np.outer(cx(px),cz(pz))*np.exp(-(k*s)**2/2)*norm_; t=np.zeros_like(A)
        for ti,qi in zip(ts,q): t+=qi*np.sin(w*ti)*np.exp(-gam*ti)*k*np.tanh(k*DEPTH)/np.maximum(w,1e-6)
        return A*t
    # 姫の指先：触れたまま小さく揺らす。4.7Hz ≒ 波長 6.5cm の輪
    f=4.7; ts=np.arange(.02,3.1,1/60); env=np.clip(ts/.12,0,1)*np.clip((3.1-ts)/.5,0,1); E+=ring*src(*FINGER,.0125,ts,.80e-6*env*np.sin(2*np.pi*f*ts+.6))
    # 泉から落ちる水の筋：滴の列として叩く
    for i,(px,pz) in enumerate(IMPACTS):
        n=60; ts=np.sort(R.uniform(.03,6.5,n)); E+=drip*src(px,pz,.013+.004*R.random(),ts,R.normal(0,1,n)*1.15e-6)
    # 全体のゆるい波。曲率の寄与が波長 9〜20cm に集まる形
    ph=R.normal(size=(nx,nz)); lam=2*np.pi/np.maximum(k,1e-6); S=np.exp(-.5*((np.log(lam)-np.log(.165))/.47)**2); an=.65+.35*np.cos(2*(np.arctan2(KZ,KX)-.6)); A=ph*S*np.sqrt(an)/np.maximum(k,1)**2; 
    # 泉の遠くほど静か、にはせず一様に。曲率の二乗平均を指定
    lap=idct2(A*-k**2,nx,nz); A*=amb*3.6/lap.std()
    # 姫の手もとは縁と衣が風をよける：ゆるい波を約半分に弱める（ここだけは波の方程式の厳密解ではない）
    X,Z=np.meshgrid(x,z,indexing='ij'); calm=1-.52*np.exp(-(((X-FINGER[0]+.05)/.62)**2+((Z-FINGER[1]-.12)/.50)**2)**1.5)
    H=idct2(E,nx,nz)+idct2(A,nx,nz)*calm; g_=np.gradient(H,dx); L=np.gradient(g_[0],dx,axis=0)+np.gradient(g_[1],dx,axis=1); print(f'水面 {nx}x{nz}  高さrms {H.std()*1e3:.2f}mm  最大 {abs(H).max()*1e3:.1f}mm 曲率rms {L.std():.2f}/m'); 
    # 指の根元の毛管の盛り上がり
    X,Z=np.meshgrid(x,z,indexing='ij'); r=np.hypot(X-FINGER[0],Z-FINGER[1]); H+=.0014*np.exp(-np.maximum(r-.0065,0)/.0027)
    return x,z,H
def idct2(E,nx,nz):
    B=E.copy()*(nx*nz)*4; B[1:]/=2; B[:,1:]/=2; return idctn(B,type=2)/1.0 if False else idctn(B,type=2,norm=None)
def meniscus(x,z,H,items):
    X,Z=np.meshgrid(x,z,indexing='ij')
    for (px,pz,r,a) in items: d=np.hypot(X-px,Z-pz); m=d<r+.03; H[m]+=a*np.exp(-np.abs(d[m]-r)/.0027)
    return H
def build(**k):
    x,z,H=solve(**k); np.savez(G+'/water.npz',x=x,z=z,H=H.astype(np.float32)); return x,z,H
def mesh(x,z,H):
    # 縁は壁の中まで少し延ばす
    dx=x[1]-x[0]; gx,gz=np.gradient(H,dx,dx); X,Z=np.meshgrid(x,z,indexing='ij'); X=X.copy(); Z=Z.copy(); X[0]-=.02; X[-1]+=.02; Z[:,0]-=.02; Z[:,-1]+=.02; n=nrm(np.stack([-gx,np.ones_like(H),-gz],-1)); I=grid_faces(*H.shape)[:,[0,2,1]]; write_mesh('water.msh',np.stack([X,H,Z],-1).reshape(-1,3),I,n.reshape(-1,3))
def spline_file(x,z,H):
    from scipy.ndimage import spline_filter; c=spline_filter(np.pad(H,8,mode='symmetric'),3)[8:-8,8:-8].astype(np.float32); open(G+'/water.hgt','wb').write(struct.pack('<2i3f',*H.shape,x[0],z[0],x[1]-x[0])+c.tobytes())
if __name__=='__main__':
    x,z,H=build(); mesh(x,z,H); spline_file(x,z,H)

"""風の中の布と毛：小さな刻みの位置ベース法（XPBD）。当たりは体の距離場と地面、風は面ごとの圧力。
   風は 8 秒で一巡する波の重ね合わせなので、動きもほぼ一巡する。最後に重ね合わせて輪にする"""
import numpy as np;from numba import njit
LOOP=8.0;FPS=10
@njit(cache=True)
def sd(D,lo,h,x,y,z):
    n0,n1,n2=D.shape;a=(x-lo[0])/h;b=(y-lo[1])/h;c=(z-lo[2])/h
    if a<0 or b<0 or c<0 or a>=n0-1 or b>=n1-1 or c>=n2-1:return .12
    i=int(a);j=int(b);k=int(c);a-=i;b-=j;c-=k
    return ((D[i,j,k]*(1-a)+D[i+1,j,k]*a)*(1-b)+(D[i,j+1,k]*(1-a)+D[i+1,j+1,k]*a)*b)*(1-c)+((D[i,j,k+1]*(1-a)+D[i+1,j,k+1]*a)*(1-b)+(D[i,j+1,k+1]*(1-a)+D[i+1,j+1,k+1]*a)*b)*c
@njit(cache=True)
def wind(W,x,y,z,t,g):
    """体の座標での風。W=平均の向きと速さ、g=乱れの強さ"""
    w=2*np.pi/8.0;s=(W[0]*x+W[2]*z)/max(1e-6,np.sqrt(W[0]**2+W[2]**2));q=-W[2]*x+W[0]*z;q/=max(1e-6,np.sqrt(W[0]**2+W[2]**2))
    m=1+g*(.34*np.sin(w*t+.4)+.22*np.sin(3*w*t-2.6*s+1.1*y+.8)+.20*np.sin(5*w*t-5.*s+3.*q+2.1*y)+.16*np.sin(9*w*t-9.*s-6.*q+4.*y+1.7));l=g*(.20*np.sin(2*w*t-2.*s+2.*y+.5)+.17*np.sin(7*w*t-7.*s+5.*y+2.)+.10*np.sin(12*w*t-11.*s+3.*q));v=g*(.10*np.sin(4*w*t-4.*s+1.)+.12*np.sin(11*w*t-9.*s+4.*q+.3))
    b=.35+.65*min(1.,max(0.,(y+.1)/.7));sp=np.sqrt(W[0]**2+W[2]**2);return (W[0]*m-W[2]*l)*b,W[1]+sp*v*b,(W[2]*m+W[0]*l)*b
@njit(cache=True)
def repel(X,w,r,ex):
    """近づきすぎた点どうしを離す（格子で近所を探す）。ex=つながった点は除く番号差の表"""
    n=len(X);H=r*1.01;M=1<<17;head=-np.ones(M,np.int64);nxt=-np.ones(n,np.int64);K=np.empty((n,3),np.int64)
    for i in range(n):
        for c in range(3):K[i,c]=int(np.floor(X[i,c]/H))
        k=(K[i,0]*73856093^K[i,1]*19349663^K[i,2]*83492791)&(M-1);nxt[i]=head[k];head[k]=i
    for i in range(n):
        for a in range(-1,2):
            for b in range(-1,2):
                for c in range(-1,2):
                    j=head[((K[i,0]+a)*73856093^(K[i,1]+b)*19349663^(K[i,2]+c)*83492791)&(M-1)]
                    while j>=0:
                        if j>i and ex[i]!=ex[j]:
                            dx=X[i,0]-X[j,0];dy=X[i,1]-X[j,1];dz=X[i,2]-X[j,2];d2=dx*dx+dy*dy+dz*dz
                            if d2<r*r and d2>1e-12:
                                s=w[i]+w[j]
                                if s>0:
                                    d=np.sqrt(d2);f=(r-d)/d/s*.5;X[i,0]+=dx*f*w[i];X[i,1]+=dy*f*w[i];X[i,2]+=dz*f*w[i];X[j,0]-=dx*f*w[j];X[j,1]-=dy*f*w[j];X[j,2]-=dz*f*w[j]
                        j=nxt[j]
@njit(cache=True)
def run(X,V,w,C,L,al,T,dens,D,lo,h,W,g,t0,frames,sub,thick,ground,fric,damp,every,off,rep,ex,grav,cn):
    n=len(X);dt=1./60/sub;out=np.empty((frames//every+1,n,3),np.float32);k_=0;t=t0;P=X.copy();F=np.zeros((n,3));mi=np.zeros(n)
    for i in range(n):mi[i]=w[i]
    for f in range(frames):
        if f%every==0:out[k_]=X;k_+=1
        for s in range(sub):
            # 風：面の法線方向の圧力
            if s%2==0:
                F[:]=0
                for q in range(len(T)):
                    a,b,c=T[q];x0,x1,x2=X[a],X[b],X[c];ux,uy,uz=x1[0]-x0[0],x1[1]-x0[1],x1[2]-x0[2];vx,vy,vz=x2[0]-x0[0],x2[1]-x0[1],x2[2]-x0[2];nx=uy*vz-uz*vy;ny=uz*vx-ux*vz;nz=ux*vy-uy*vx;l=np.sqrt(nx*nx+ny*ny+nz*nz)
                    if l<1e-12:continue
                    nx/=l;ny/=l;nz/=l;wx,wy,wz=wind(W,(x0[0]+x1[0]+x2[0])/3,(x0[1]+x1[1]+x2[1])/3,(x0[2]+x1[2]+x2[2])/3,t,g);rx=wx-(V[a,0]+V[b,0]+V[c,0])/3;ry=wy-(V[a,1]+V[b,1]+V[c,1])/3;rz=wz-(V[a,2]+V[b,2]+V[c,2])/3;sp=np.sqrt(rx*rx+ry*ry+rz*rz);vn=rx*nx+ry*ny+rz*nz;p=.6*sp*vn*l*.5*cn;tg=.6*sp*l*.5*.04
                    for i in(a,b,c):F[i,0]+=(nx*p+rx*tg)/3;F[i,1]+=(ny*p+ry*tg)/3;F[i,2]+=(nz*p+rz*tg)/3
            for i in range(n):
                if w[i]==0:P[i]=X[i];continue
                for c in range(3):
                    V[i,c]+=dt*F[i,c]*w[i]
                V[i,1]-=9.81*grav*dt
                sp=np.sqrt(V[i,0]**2+V[i,1]**2+V[i,2]**2);k=1.-damp*dt
                if sp>5.:k*=5./sp
                for c in range(3):V[i,c]*=k;P[i,c]=X[i,c];X[i,c]+=V[i,c]*dt
            for q in range(len(C)):
                i,j=C[q];s_=w[i]+w[j]
                if s_==0:continue
                dx=X[i,0]-X[j,0];dy=X[i,1]-X[j,1];dz=X[i,2]-X[j,2];d=np.sqrt(dx*dx+dy*dy+dz*dz)
                if d<1e-9:continue
                if al[q]<0:# 引っぱりにだけ効く
                    if d<=L[q]:continue
                    a=0.
                else:a=al[q]
                m=-(d-L[q])/(s_+a/(dt*dt))/d;X[i,0]+=dx*m*w[i];X[i,1]+=dy*m*w[i];X[i,2]+=dz*m*w[i];X[j,0]-=dx*m*w[j];X[j,1]-=dy*m*w[j];X[j,2]-=dz*m*w[j]
            if rep>0 and s%4==3:repel(X,w,rep,ex)
            for i in range(n):
                if w[i]==0:continue
                d=sd(D,lo,h,X[i,0],X[i,1],X[i,2])-off[i]
                if d<0:
                    e=h*.5;gx=sd(D,lo,h,X[i,0]+e,X[i,1],X[i,2])-sd(D,lo,h,X[i,0]-e,X[i,1],X[i,2]);gy=sd(D,lo,h,X[i,0],X[i,1]+e,X[i,2])-sd(D,lo,h,X[i,0],X[i,1]-e,X[i,2]);gz=sd(D,lo,h,X[i,0],X[i,1],X[i,2]+e)-sd(D,lo,h,X[i,0],X[i,1],X[i,2]-e);l=np.sqrt(gx*gx+gy*gy+gz*gz)
                    if l>1e-9:
                        m=min(-d,.01);X[i,0]+=gx/l*m;X[i,1]+=gy/l*m;X[i,2]+=gz/l*m
                        for c in range(3):P[i,c]+=(X[i,c]-P[i,c])*fric
                if X[i,1]<ground+thick:
                    X[i,1]=ground+thick;P[i,0]+=(X[i,0]-P[i,0])*.6;P[i,2]+=(X[i,2]-P[i,2])*.6
            for i in range(n):
                for c in range(3):V[i,c]=(X[i,c]-P[i,c])/dt
            t+=dt
    if k_<len(out):out[k_]=X
    return out
def gridcloth(nu,nv,lu,lv,wrap,soft=(0.,2e-7,6e-6),diag=True):
    """lu(行)：横の自然長、lv：縦の自然長。soft=(伸び, せん断, 曲げ) のやわらかさ"""
    C=[];L=[];A=[];m=nu if wrap else nu-1;I=lambda j,i:j*nu+i%nu
    def put(a,b,l,s):C.append(np.stack([a,b],1));L.append(np.full(len(a),l) if np.isscalar(l) else l);A.append(np.full(len(a),s))
    i=np.arange(m);ia=np.arange(nu)
    for par in(0,1):
        for j in range(nv):k=i[i%2==par];put(I(j,k),I(j,k+1),lu[j],soft[0])
    for j in range(nv-1):put(I(j,ia),I(j+1,ia),lv[j],soft[0])
    if diag:
        for j in range(nv-1):d=np.hypot((lu[j]+lu[j+1])/2,lv[j]);put(I(j,i),I(j+1,i+1),d,soft[1]);put(I(j,i+1),I(j+1,i),d,soft[1])
    k=np.arange(nu if wrap else nu-2)
    for j in range(nv):put(I(j,k),I(j,k+2),lu[j]*2,soft[2])
    for j in range(nv-2):put(I(j,ia),I(j+2,ia),lv[j]+lv[j+1],soft[2])
    from kit import grid;return np.concatenate(C),np.concatenate(L).astype(float),np.concatenate(A),grid(nu,nv,wrap)
def simulate(X,pin,C,L,A,T,area,SD,W,gust=1.,dens=.16,settle=6.,sub=14,thick=.004,ground=0.,fric=.35,damp=.5,rep=0.,ex=None,off=.004,grav=1.,cn=1.6,blend=2.0):
    n=len(X);w=1/(dens*np.maximum(area,1e-7));w[pin]=0;X=np.asarray(X,float).copy();V=np.zeros_like(X);off=np.full(n,off) if np.isscalar(off) else off;ex=np.arange(n) if ex is None else ex;D,lo,h=SD['D'],SD['lo'],SD['h'];ev=60//FPS
    f0=int(round(settle*60));a=run(X,V,w,C,L,A,T,dens,D,lo,h,np.array(W,float),gust,-settle,f0,sub,thick,ground,fric,damp,f0,off,rep,ex,grav,cn)
    out=run(X,V,w,C,L,A,T,dens,D,lo,h,np.array(W,float),gust,0.,int((LOOP+blend)*60),sub,thick,ground,fric,damp,ev,off,rep,ex,grav,cn);N=int(LOOP*FPS);b=int(blend*FPS);O=out[:N].astype(float)
    for k in range(b):s=(k+.5)/b;s=s*s*(3-2*s);O[k]=out[N+k]*(1-s)+out[k]*s
    return O
@njit(cache=True)
def hsim(X,V,seg,off,lag,D,lo,h,W,g,t0,frames,every,sub,drag,grav,stiff):
    N,K,_=X.shape;out=np.empty((frames//every+1,N,K,3),np.float32);dt=1./60/sub;P=X.copy();R0=X.copy();t=t0;k_=0
    for f in range(frames):
        if f%every==0:out[k_]=X;k_+=1
        for s in range(sub):
            for i in range(N):
                for j in range(2,K):
                    x,y,z=X[i,j,0],X[i,j,1],X[i,j,2];wx,wy,wz=wind(W,x+lag[i,0],y+lag[i,1],z+lag[i,2],t,g);u=j/(K-1.);d0=sd(D,lo,h,x,y,z);bl=min(1.,max(.12,(d0-.004)/.045));c=drag*(.55+.45*u)*bl
                    # 毛に沿う風は滑り、横からの風は押す
                    a,b=max(0,j-1),min(K-1,j+1);tx,ty,tz=X[i,b,0]-X[i,a,0],X[i,b,1]-X[i,a,1],X[i,b,2]-X[i,a,2];l=np.sqrt(tx*tx+ty*ty+tz*tz)+1e-9;tx/=l;ty/=l;tz/=l;rx,ry,rz=wx-V[i,j,0],wy-V[i,j,1],wz-V[i,j,2];q=rx*tx+ry*ty+rz*tz;q*=.62
                    V[i,j,0]+=dt*c*(rx-tx*q);V[i,j,1]+=dt*(c*(ry-ty*q)-9.81*grav);V[i,j,2]+=dt*c*(rz-tz*q)
                    for e in range(3):P[i,j,e]=X[i,j,e];X[i,j,e]+=V[i,j,e]*dt
                for it in range(3):
                    for j in range(1,K-1):# 曲げにくさ：根もとほど強い
                        s_=stiff*(1.+5.*max(0.,1.-j/5.))
                        for e in range(3):
                            m=(X[i,j-1,e]+X[i,j+1,e])*.5-X[i,j,e]
                            if j>1:X[i,j,e]+=m*s_
                            if j+1>1:X[i,j+1,e]-=m*s_*.5
                    for j in range(1,K-1):
                        dx,dy,dz=X[i,j+1,0]-X[i,j,0],X[i,j+1,1]-X[i,j,1],X[i,j+1,2]-X[i,j,2];l=np.sqrt(dx*dx+dy*dy+dz*dz)+1e-9;m=(l-seg[i])/l;wa=0. if j<2 else .30;wb=1.-wa
                        X[i,j,0]+=dx*m*wa;X[i,j,1]+=dy*m*wa;X[i,j,2]+=dz*m*wa;X[i,j+1,0]-=dx*m*wb;X[i,j+1,1]-=dy*m*wb;X[i,j+1,2]-=dz*m*wb
                    for j in range(2,K):
                        o=off[i]*min(1.,j/4.)+.0015;d=sd(D,lo,h,X[i,j,0],X[i,j,1],X[i,j,2])-o
                        if d<0:
                            e=.004;gx=sd(D,lo,h,X[i,j,0]+e,X[i,j,1],X[i,j,2])-sd(D,lo,h,X[i,j,0]-e,X[i,j,1],X[i,j,2]);gy=sd(D,lo,h,X[i,j,0],X[i,j,1]+e,X[i,j,2])-sd(D,lo,h,X[i,j,0],X[i,j,1]-e,X[i,j,2]);gz=sd(D,lo,h,X[i,j,0],X[i,j,1],X[i,j,2]+e)-sd(D,lo,h,X[i,j,0],X[i,j,1],X[i,j,2]-e);l=np.sqrt(gx*gx+gy*gy+gz*gz)+1e-9;X[i,j,0]-=gx/l*d;X[i,j,1]-=gy/l*d;X[i,j,2]-=gz/l*d
                            for e_ in range(3):P[i,j,e_]+=(X[i,j,e_]-P[i,j,e_])*.10
            # 厚み：込み合った所から外へ押し合う
            if s==sub-1 and f%2==0:
                H=.022;M=1<<15;cnt=np.zeros(M);sm=np.zeros((M,3))
                for i in range(N):
                    for j in range(3,K):
                        q=(int(np.floor(X[i,j,0]/H))*73856093^int(np.floor(X[i,j,1]/H))*19349663^int(np.floor(X[i,j,2]/H))*83492791)&(M-1);cnt[q]+=1;sm[q,0]+=X[i,j,0];sm[q,1]+=X[i,j,1];sm[q,2]+=X[i,j,2]
                for i in range(N):
                    for j in range(3,K):
                        q=(int(np.floor(X[i,j,0]/H))*73856093^int(np.floor(X[i,j,1]/H))*19349663^int(np.floor(X[i,j,2]/H))*83492791)&(M-1);c=cnt[q]
                        if c>4:
                            m=min(1.,(c-4)/12.)*.030
                            for e in range(3):X[i,j,e]+=(X[i,j,e]-sm[q,e]/c)*m
            for i in range(N):
                for j in range(2,K):
                    for e in range(3):V[i,j,e]=(X[i,j,e]-P[i,j,e])/dt*(1-.35*dt)
            t+=dt
    if k_<len(out):out[k_]=X
    return out

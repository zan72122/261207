"""雲：雲の体積を式で置き、太陽へ向かう光の減り方と多重散乱の近似を積分して、方位×高さの一枚に焼く（空は無限遠として扱う）。
   使い方: python3 geo/clouds.py [出力.webp] [幅] [高さ]。画素: rgb=sqrt(光/4), a=覆い。横=方位 -180..180、縦=sqrt(sin 高さ)、下が地平"""
import sys,os,time;sys.path.insert(0,os.path.dirname(__file__));from kit import lch;import numpy as np;from numba import njit,prange;from PIL import Image
OUT=sys.argv[1] if len(sys.argv)>1 else 'work/clouds.webp';W=int(sys.argv[2]) if len(sys.argv)>2 else 4096;H=int(sys.argv[3]) if len(sys.argv)>3 else 1024;T0=time.time()
N=96;r=np.random.default_rng(4)
def perlin(f,seed):
    g=np.random.default_rng(seed).normal(size=(f,f,f,3));g/=np.linalg.norm(g,axis=-1,keepdims=True);x=np.arange(N)*f/N;i=x.astype(int);t=x-i;s=t*t*t*(t*(t*6-15)+10);o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):
                G=g[np.ix_((i+a)%f,(i+b)%f,(i+c)%f)];d=G[...,0]*(t-a)[:,None,None]+G[...,1]*(t-b)[None,:,None]+G[...,2]*(t-c)[None,None,:];w=(s if a else 1-s)[:,None,None]*(s if b else 1-s)[None,:,None]*(s if c else 1-s)[None,None,:];o=o+d*w
    return o
def worley(f,seed):
    from scipy.spatial import cKDTree
    p=(np.stack(np.meshgrid(*[np.arange(f)]*3,indexing='ij'),-1)+np.random.default_rng(seed).random((f,f,f,3))).reshape(-1,3)/f;t=cKDTree(p,boxsize=1.);x=np.stack(np.meshgrid(*[(np.arange(N)+.5)/N]*3,indexing='ij'),-1);return 1-np.clip(t.query(x,workers=-1)[0]*f/1.0,0,1)
pf=sum(perlin(4*2**k,k)*.5**k for k in range(4));pf=np.clip(pf*.62+.5,0,1);wf=worley(5,1)*.58+worley(10,2)*.28+worley(20,3)*.14;base=np.clip(wf+(pf-.5)*.55,0,1).astype(np.float32);det=(worley(7,5)*.55+worley(14,6)*.30+worley(28,7)*.15).astype(np.float32);pl=pf.astype(np.float32)
print('雑音',round(time.time()-T0,1))
@njit(fastmath=True,inline='always')
def tri(A,x,y,z):
    n=A.shape[0];x=(x-np.floor(x))*n;y=(y-np.floor(y))*n;z=(z-np.floor(z))*n;i=int(x);j=int(y);k=int(z);fx=x-i;fy=y-j;fz=z-k;i%=n;j%=n;k%=n;a=(i+1)%n;b=(j+1)%n;c=(k+1)%n
    return ((A[i,j,k]*(1-fz)+A[i,j,c]*fz)*(1-fy)+(A[i,b,k]*(1-fz)+A[i,b,c]*fz)*fy)*(1-fx)+((A[a,j,k]*(1-fz)+A[a,j,c]*fz)*(1-fy)+(A[a,b,k]*(1-fz)+A[a,b,c]*fz)*fy)*fx
@njit(fastmath=True,inline='always')
def st(a,b,x):x=min(1.,max(0.,(x-a)/(b-a)));return x*x*(3-2*x)
@njit(fastmath=True)
def dens(B,D,PL,x,y,z,fine):# km
    if y<.95 or y>2.75:return 0.
    d=np.sqrt(x*x+z*z);c=tri(PL,x/31.+.21,.37,z/31.+.63)*.62+tri(PL,x/11.+.7,.11,z/11.+.2)*.38;cov=st(.47,.66,c+.075*st(9.,24.,d)-.10*st(9.,3.,d));
    if cov<=0:return 0.
    top=1.18+1.45*cov*(.55+.45*tri(PL,x/7.,.6,z/7.));h=(y-.95)/(top-.95)
    if h>=1:return 0.
    pr=st(0.,.07,h)*(1-h**2.2);b=tri(B,x/3.4,y/3.4,z/3.4);v=b-(1-cov*pr*.80)
    if v<=0:return 0.
    v=v/(cov*pr*.80+.05)
    if fine:
        e=tri(D,x/.92,y/.92,z/.92);e=e*(1-h*.0)+0*(1-e);v=v-(1-e)*.40*(1-v)
        if v<=0:return 0.
    return min(1.,v*1.5)
@njit(fastmath=True)
def wisp(PL,D,x,z):# 高い絹雲：風に引き延ばされた筋
    a=.35;u=x*np.cos(a)+z*np.sin(a);w=-x*np.sin(a)+z*np.cos(a);q=tri(PL,u/60.,.15,w/60.);w+=3.*(q-.5)+1.2*tri(PL,u/18.,.9,w/18.);s=tri(PL,u/42.,.45,w/6.5)*.55+tri(PL,u/16.,.75,w/2.1)*.30+tri(PL,u/7.,.05,w/.8)*.15;m=st(.42,.62,tri(PL,x/52.+.4,.8,z/52.+.1));return max(0.,s-.47)*4.2*m
@njit(parallel=True,fastmath=True)
def bake(B,D,PL,W,H,S,sc,amT,amB,gl):
    out=np.zeros((H,W,4),np.float32);pi=np.pi
    hg=lambda c,g:(1-g*g)/(4*pi*(1+g*g-2*g*c)**1.5)
    for j in prange(H):
        v=(j+.5)/H;sy=v*v;cy=np.sqrt(1-sy*sy)
        for i in range(W):
            a=((i+.5)/W-.5)*2*pi;dx=np.sin(a)*cy;dy=sy;dz=-np.cos(a)*cy;R=6371.;ct=dx*S[0]+dy*S[1]+dz*S[2]
            hit=lambda h:-R*dy+np.sqrt(R*R*dy*dy+2*R*h+h*h)
            t0=hit(.95);t1=min(hit(2.75),62.);T=1.;L0=0.;L1=0.;L2=0.;AL=0.
            if t0<60.:
                n=int(min(230,max(70,(t1-t0)/.055)));dt=(t1-t0)/n;t=t0+dt*((np.sin(i*12.9898+j*78.233)*43758.5453)%1.)
                for k in range(n):
                    x=dx*t;z=dz*t;y=dy*t+t*t*cy*cy/(2*R);d=dens(B,D,PL,x,y,z,True)
                    if d>.004:
                        sg=d*13.;od=0.;s=.05
                        for m in range(7):od+=dens(B,D,PL,x+S[0]*s,y+S[1]*s,z+S[2]*s,m<3)*13.*s*.62;s*=1.62
                        # 多重散乱：減り方と前方への偏りを半分ずつ弱めて足す
                        E=0.;aa=1.;bb=1.;cc=1.
                        for m in range(4):E+=aa*np.exp(-od*bb)*(hg(ct,.72*cc)*.72+hg(ct,-.22*cc)*.28);aa*=.62;bb*=.36;cc*=.55
                        pw=1-.55*np.exp(-d*7.);h=min(1.,max(0.,(y-.95)/1.3));tr=np.exp(-sg*dt);hz=np.exp(-t/34.);f=T*(1-tr)*hz;am=.35+.65*h
                        L0+=f*(E*pw*sc[0]+amT[0]*am+amB[0]*(1-h));L1+=f*(E*pw*sc[1]+amT[1]*am+amB[1]*(1-h));L2+=f*(E*pw*sc[2]+amT[2]*am+amB[2]*(1-h));AL+=T*(1-tr)*hz;T*=tr
                        if T<.01:break
                    t+=dt
            tc=hit(7.6)
            if tc<150:
                w=wisp(PL,D,dx*tc,dz*tc);
                if w>0:
                    op=1-np.exp(-w*.42);hz=np.exp(-tc/75.);ph=(hg(ct,.6)*.6+hg(ct,-.1)*.4)*4*pi;f=T*op*hz;g=.17+.20*ph;L0+=f*(sc[0]*g*.105+amT[0]*.55);L1+=f*(sc[1]*g*.105+amT[1]*.55);L2+=f*(sc[2]*g*.105+amT[2]*.55);AL+=f
            out[j,i,0]=L0;out[j,i,1]=L1;out[j,i,2]=L2;out[j,i,3]=min(1.,AL)
    return out
az,el=np.radians(-58),np.radians(13.5);S=np.array([np.sin(az)*np.cos(el),np.sin(el),-np.cos(az)*np.cos(el)])
q=bake(base,det,pl,W,H,S,lch(.90,.098,70)*13.,lch(.66,.060,275)*.62,lch(.62,.075,20)*.30,0.);print('積分',round(time.time()-T0,1),'最大',q.max((0,1)).round(2),'覆い',q[...,3].mean().round(3))
rgb=np.sqrt(np.clip(q[...,:3]/4,0,1));im=np.round(np.concatenate([rgb,q[...,3:]],-1)*255).astype(np.uint8);Image.fromarray(im,'RGBA').save(OUT,quality=90,method=5,exact=True,alpha_quality=95);print(OUT,os.path.getsize(OUT)//1024,'KB')
# 見た目の確認用：地平からの帯を暗い空へ重ねる
v=(np.arange(H)+.5)/H;bg=lch(.80,.06,40)*(1-np.clip(v,0,1))[:,None,None]*.8+lch(.55,.10,262)*np.clip(v,0,1)[:,None,None]*.6;c=bg*(1-q[...,3:])+q[...,:3];c=c/(1+c*.55);Image.fromarray((np.clip(c[::-1],0,1)**(1/2.2)*255).astype(np.uint8)).resize((1536,384)).save('work/clouds_view.jpg')

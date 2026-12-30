# 素材の下ごしらえ。R,G＝法線の傾き、B＝明るさ（0.5 が中間）。継ぎ目なし。色はシェーダー側で地層ごとに付ける。
import numpy as np, numba as nb, sys
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
N=1024
rs=np.random.RandomState
def spec(seed,lo,hi,p=1.0):
    """帯域を絞った雑音（周期的）"""
    r=rs(seed).normal(size=(N,N));f=np.fft.fft2(r);k=np.hypot(*np.meshgrid(np.fft.fftfreq(N)*N,np.fft.fftfreq(N)*N))
    m=np.where(k>0,1/np.maximum(k,1)**p,0)*(1/(1+(lo/np.maximum(k,1e-3))**6))*(1/(1+(k/hi)**6));o=np.fft.ifft2(f*m).real;return (o-o.mean())/o.std()
@nb.njit(cache=True)
def stamp(h,idm,cx,cy,r,asp,rot,zz,flat,tint):
    n=h.shape[0]
    for i in range(len(cx)):
        R=r[i]*1.5;c=np.cos(rot[i]);s=np.sin(rot[i])
        for y in range(int(cy[i]-R),int(cy[i]+R)+1):
            for x in range(int(cx[i]-R),int(cx[i]+R)+1):
                dx=x-cx[i];dy=y-cy[i];u=(dx*c+dy*s)/r[i];v=(-dx*s+dy*c)/(r[i]*asp[i])
                # 角のとれた多角形
                a=np.arctan2(v,u);q=1+.10*np.sin(a*3+rot[i]*7)+.07*np.sin(a*5+rot[i]*13)
                d=(u*u+v*v)/(q*q)
                if d<1:
                    b=(1-d)**flat*r[i]*zz[i];X=x%n;Y=y%n
                    if b>h[Y,X]: h[Y,X]=b;idm[Y,X]=tint[i]
def grains(seed,count,rmin,rmax,h=None,t=None,z=.8,flat=.5,pw=2.):
    q=rs(seed);h=np.zeros((N,N)) if h is None else h;t=np.zeros((N,N)) if t is None else t
    r=rmin+(rmax-rmin)*q.rand(count)**pw;o=np.argsort(-r)
    stamp(h,t,q.rand(count)*N,q.rand(count)*N,r[o],.65+.35*q.rand(count),q.rand(count)*6.28,z*(.6+.6*q.rand(count)),flat,q.rand(count));return h,t
def pack(h,val,k,name,q=92):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*.5*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5*k
    l=np.sqrt(gx*gx+gy*gy+1);im=np.stack([-gx/l*.5+.5,-gy/l*.5+.5,np.clip(val,0,1)],-1)
    Image.fromarray((np.clip(im,0,1)*255+.5).astype(np.uint8)).save(f'assets/{name}.webp',quality=q,method=6);print(name,val.mean().round(3),val.std().round(3))
def cav(h,s):return (h-gf(h,s,mode='wrap'))
def soil():
    base=spec(1,2,24,1.1)*6+spec(2,12,200,1.0)*1.2
    h,t=grains(3,5200,6,30,z=.80,flat=.42,pw=2.4)
    h2,t2=grains(4,30000,1.8,7,z=.95,flat=.45)
    lump=np.maximum(h*(.55+.45*np.clip(spec(5,2,14,1)+.8,0,1)),h2)
    lump=gf(lump,.8,mode='wrap')
    peb,pt=grains(6,90,7,24,z=.55,flat=.42,pw=2.2);pm=gf((peb>0).astype(float),.7,mode='wrap')
    # 細い根
    H=base+lump+peb*1.15+rs(7).normal(size=(N,N))*.25
    root=np.zeros((N,N));q=rs(8)
    for _ in range(34):
        x,y=q.rand(2)*N;a=q.rand()*6.28;w=.7+q.rand()*1.5;L=int(120+q.rand()*330)
        for k in range(L):
            a+=q.normal()*.10;x+=np.cos(a);y+=np.sin(a);ww=w*(1-k/L*.75);R=3
            for dy in range(-R,R+1):
                for dx in range(-R,R+1):
                    d=np.hypot(int(x)+dx-x,int(y)+dy-y);b=max(0,1-(d/(ww+.6))**2)
                    X=(int(x)+dx)%N;Y=(int(y)+dy)%N;root[Y,X]=max(root[Y,X],b)
    H=H+root*4.5
    c=np.clip(cav(H,5)/5,-1,1);c2=np.clip(cav(H,22)/14,-1,1)
    v=.46+.19*c+.17*c2+.07*(t-.5)+.05*(t2-.5)+.025*spec(9,3,30,1)
    v=v*(1-pm)+(.60+.22*(pt-.5)+.13*c)*pm
    v=v+root*.17
    pack(gf(H,.55,mode='wrap'),v,.62,'soil')
def rock():
    # 水にみがかれた岩：割れた面のゆるい傾きの上に、なめらかなうねりと、細い割れ目・小さなくぼみ
    yy,xx=np.mgrid[0:N,0:N];w1=spec(24,3,30,1.4)*9;w2=spec(25,3,30,1.4)*9
    def cells(seed,n,tilt):
        q=rs(seed);p=q.rand(n,2)*N;g=q.normal(size=(n,2))*tilt;z=q.rand(n)*tilt*18;d1=np.full((N,N),1e9);d2=d1.copy();H=np.zeros((N,N))
        for i in range(n):
            dx=(xx+w1-p[i,0]+N/2)%N-N/2;dy=(yy+w2-p[i,1]+N/2)%N-N/2;d=np.hypot(dx,dy);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));H=np.where(m,dx*g[i,0]+dy*g[i,1]+z[i],H);d1=np.where(m,d,d1)
        return H,d2-d1
    A,e1=cells(23,30,.16);B,e2=cells(27,150,.12)
    A=gf(A,3.2,mode='wrap');B=gf(B,2.2,mode='wrap')
    cr=np.exp(-(e1/2.6)**2)*(spec(26,2,8,1)>-.2);cr=gf(cr,.8,mode='wrap')
    pit,_=grains(28,420,2,8,z=.6,pw=3)
    H=A+B*.8+spec(21,2,26,1.7)*9+spec(22,24,160,1.1)*.75-cr*4-pit*.5
    v=.5+.13*np.clip(cav(H,18)/9,-1,1)+.06*np.clip(cav(H,4)/2.2,-1,1)+.035*spec(29,2,12,1)+.022*spec(30,60,400,.5)-.20*cr
    pack(gf(H,.7,mode='wrap'),v,.62,'rock')
def turf():
    # 上から見た短い草。株ごとに葉が外へ倒れ、根もとは暗く、葉先は明るい
    q=rs(31);g=50;cy,cx=[v.ravel()*N/g for v in np.mgrid[0:g,0:g].astype(float)];cx=cx+(q.rand(g*g)-.5)*N/g*1.5;cy=cy+(q.rand(g*g)-.5)*N/g*1.5
    k=17;m=g*g*k;tuft=np.repeat(q.rand(g*g),k);lean=np.repeat(q.rand(g*g)*6.28,k);a=q.rand(m)*6.28;L=(15+27*q.rand(m)**1.3)*(.75+.5*tuft)
    bx=np.repeat(cx,k)+np.cos(a)*q.rand(m)*7+np.cos(lean)*4;by=np.repeat(cy,k)+np.sin(a)*q.rand(m)*7+np.sin(lean)*4
    h=np.zeros((N,N));t=np.full((N,N),.5);o=q.permutation(m)
    blades(h,t,bx[o],by[o],a[o],L[o],(1.25+1.15*q.rand(m)),q.rand(m)*.65+tuft[o]*.35,q.rand(m)*.45+tuft[o]*.35,(q.rand(m)-.5)*.09)
    H=h*13+spec(32,2,24,1.1)*3.2;h=np.maximum(h,.28+.10*spec(34,20,120,.6));d=np.clip(h/1.35,0,1)
    v=.13+.50*d**1.1+.17*(t-.5)*(h>.05)+.07*np.clip(cav(H,3)/3,-1,1)+.05*spec(33,3,16,1)
    pack(gf(H,.6,mode='wrap'),v,.42,'turf',90)
@nb.njit(cache=True)
def blades(h,t,cx,cy,a,L,w,tint,z0,bend):
    n=h.shape[0]
    for i in range(len(cx)):
        x=cx[i];y=cy[i];an=a[i];S=int(L[i])
        for k in range(S):
            f=k/L[i];an+=bend[i];x+=np.cos(an);y+=np.sin(an);W=w[i]*(1-f**1.6*.9)+.25;ca=np.cos(an);sa=np.sin(an)
            top=z0[i]+.95*np.sin(min(1.,f*1.25)*1.5708)*(1-.22*f) # 立ち上がってから倒れる
            for dy in range(-3,4):
                for dx in range(-3,4):
                    s=-sa*dx+ca*dy;d=abs(s)
                    if d<W and abs(ca*dx+sa*dy)<1.2:
                        b=top-.16*(1-d/W)**2;X=int(x+dx)%n;Y=int(y+dy)%n # まん中の筋を少しへこませる
                        if b>h[Y,X]:h[Y,X]=b;t[Y,X]=tint[i]
def geode():
    # 晶洞の壁：柱の頭が並んだ、面のそろった結晶
    q=rs(41);n=620;p=q.rand(n,2)*N;yy,xx=np.mgrid[0:N,0:N]
    H=np.full((N,N),-1e9);T=np.zeros((N,N))
    facet(H,T,p[:,0],p[:,1],14+26*q.rand(n)**2,q.rand(n)*6.28,q.normal(size=n)*.35,q.normal(size=n)*.35,q.rand(n)*12,q.rand(n))
    H=np.where(H<-1e8,0,H);H=gf(H,.5,mode='wrap');v=.5+.22*(T-.5)+.14*np.clip(cav(H,7)/6,-1,1)
    pack(H,v,.55,'geode',92)
@nb.njit(cache=True)
def facet(H,T,cx,cy,r,rot,tx,ty,z,tint):
    n=H.shape[0]
    for i in range(len(cx)):
        R=int(r[i]*3.6)
        for dy in range(-R,R+1):
            for dx in range(-R,R+1):
                m=0.
                for k in range(6):
                    a=rot[i]+k*1.0471976;m=max(m,dx*np.cos(a)+dy*np.sin(a))
                b=z[i]+18-m*.95+dx*tx[i]*.5+dy*ty[i]*.5
                b=min(b,z[i]+18-r[i]*.35+dx*tx[i]+dy*ty[i])
                X=int(cx[i]+dx)%n;Y=int(cy[i]+dy)%n
                if b>H[Y,X]:H[Y,X]=b;T[Y,X]=tint[i]
for k in (sys.argv[1:] or ['soil','rock','turf','geode']):globals()[k]()

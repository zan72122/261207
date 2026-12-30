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
    base=spec(1,2,40,1.1)*7+spec(2,12,200,1.0)*2.2
    h,t=grains(3,2600,5,26,z=.62,flat=.55,pw=2.6)
    h2,t2=grains(4,26000,1.6,6,z=.8)
    lump=np.maximum(h*(spec(5,2,14,1)>-.35),h2*1.0)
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
    v=.46+.17*c+.12*c2+.05*(t2-.5)+.03*spec(9,3,30,1)
    v=v*(1-pm)+(.60+.22*(pt-.5)+.13*c)*pm
    v=v+root*.17
    pack(gf(H,.55,mode='wrap'),v,.62,'soil')
def rock():
    b=spec(21,2,60,1.35)*9;f=spec(22,30,400,.8)*.9
    # 風化した石の割れ目
    pts=rs(23).rand(46,2)*N;yy,xx=np.mgrid[0:N,0:N];wx=xx+spec(24,3,40,1.2)*16;wy=yy+spec(25,3,40,1.2)*16
    d=np.full((3,N,N),1e9)
    for p in pts:
        dx=np.abs((wx-p[0]+N/2)%N-N/2);dy=np.abs((wy-p[1]+N/2)%N-N/2);q=np.hypot(dx,dy);d=np.sort(np.concatenate([d,q[None]]),0)[:3]
    cr=np.exp(-((d[1]-d[0])/3.2)**2)*(spec(26,2,10,1)>-.1)
    pit,_=grains(27,1500,2,8,z=.7,pw=3)
    H=b+f*1.2-gf(cr,.8,mode='wrap')*5-pit*.55
    v=.5+.11*np.clip(cav(H,14)/7,-1,1)+.055*spec(28,20,300,.7)-.20*gf(cr,1.0,mode='wrap')+.05*spec(29,2,12,1)
    pack(gf(H,.6,mode='wrap'),v,.55,'rock')
def turf():
    # 短い草と苔が重なった地面
    h=np.zeros((N,N));t=np.zeros((N,N));q=rs(31);n=24000;L=7+13*q.rand(n)
    blades(h,t,q.rand(n)*N,q.rand(n)*N,q.rand(n)*6.28,L,.9+1.1*q.rand(n),q.rand(n))
    H=h*6+spec(32,2,30,1.1)*4;v=.42+.2*np.clip(cav(H,6)/4,-1,1)+.17*(t-.5)*(h>.05)+.05*spec(33,3,20,1)
    pack(gf(H,.6,mode='wrap'),v,.6,'turf',90)
@nb.njit(cache=True)
def blades(h,t,cx,cy,a,L,w,tint):
    n=h.shape[0]
    for i in range(len(cx)):
        x=cx[i];y=cy[i];an=a[i];z=.25+.75*(i/len(cx))
        for k in range(int(L[i])):
            f=k/L[i];an+=.03*(tint[i]-.5);x+=np.cos(an);y+=np.sin(an);W=w[i]*(1-f*.8)+.35
            for dy in range(-3,4):
                for dx in range(-3,4):
                    d=abs(-np.sin(an)*dx+np.cos(an)*dy)
                    if d<W:
                        b=z*(.55+.45*f)*(1-(d/W)**2*.5);X=int(x+dx)%n;Y=int(y+dy)%n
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

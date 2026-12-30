"""tileable detail maps: R,G = normal, B = height. layers stacked vertically. textures.py out.webp"""
import numpy as np, sys; from PIL import Image
N=1024; rng=np.random.default_rng(3)
def per(freqx,freqy=None,seed=0):
    """periodic gradient noise on the unit tile"""
    fy=freqy or freqx; r=np.random.default_rng(seed*7919+freqx*31+fy); a=r.uniform(0,2*np.pi,(fy,freqx)); g=np.stack([np.cos(a),np.sin(a)],-1); x=np.arange(N)/N*freqx; y=np.arange(N)/N*fy; X,Y=np.meshgrid(x,y); i=X.astype(int);j=Y.astype(int); u=X-i;v=Y-j; f=lambda t:t*t*t*(t*(t*6-15)+10); s=0
    for p in (0,1):
        for q in (0,1): G=g[(j+q)%fy,(i+p)%freqx]; s=s+(G[...,0]*(u-p)+G[...,1]*(v-q))*(f(u) if p else 1-f(u))*(f(v) if q else 1-f(v))
    return s*1.5
def fb(f,o,seed,gain=.5,fy=None): return sum(per(f*2**k,(fy or f)*2**k,seed+k)*gain**k for k in range(o))
def wor(n,seed,warp=None,ny=None):
    ny=ny or n; r=np.random.default_rng(seed); P=r.random((ny,n,2)); x=np.arange(N)/N*n; y=np.arange(N)/N*ny; X,Y=np.meshgrid(x,y); 
    if warp is not None: X=X+warp[0];Y=Y+warp[1]
    i=np.floor(X).astype(int);j=np.floor(Y).astype(int); a=np.full(X.shape,9.);b=a.copy()
    for q in (-1,0,1):
        for p in (-1,0,1): c=P[(j+q)%ny,(i+p)%n]; d=np.hypot(i+p+c[...,0]-X,j+q+c[...,1]-Y); m=d<a; b=np.where(m,a,np.minimum(b,d)); a=np.where(m,d,a)
    return a,b
nm=lambda h:(h-h.min())/(h.max()-h.min()); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def layer(h,s):
    h=nm(h); gx=(np.roll(h,-1,1)-np.roll(h,1,1))*N/2*s; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*N/2*s; l=np.sqrt(gx*gx+gy*gy+1); return np.stack([.5-.5*gx/l,.5-.5*gy/l,h],-1)
w=lambda f,s,a:(fb(f,3,s)*a,fb(f,3,s+50)*a)
a,b=wor(7,1,w(4,1,.55)); a2,b2=wor(19,2,w(7,5,.6)); rock=fb(3,7,10,.55)*1.0+(1-np.abs(fb(5,5,20)))*.45-.30*(1-ss(0,.035,b-a))*ss(.05,.4,per(3,3,8))-.07*(1-ss(0,.07,b2-a2))*ss(.1,.4,per(5,5,9))+.10*per(64,64,4)+.09*per(128,128,5)+.08*per(256,256,6)
a,b=wor(46,3,w(9,30,.5)); a2,b2=wor(110,4,w(20,33,.4)); moss=.9*np.clip(1-a,0,1)**1.2+.55*(1-a2)+fb(5,4,40)*.55
g=fb(9,5,50,.6,1)+.35*per(70,2,51)+.25*per(160,3,52); kn=0
for k in range(3): c=np.random.default_rng(60+k).random(2); X,Y=np.meshgrid(np.arange(N)/N,np.arange(N)/N); dx=(X-c[0]+.5)%1-.5; dy=((Y-c[1]+.5)%1-.5)*.35; d=np.hypot(dx,dy)/.05; kn=kn+np.sin(d*9)*np.exp(-d*d*.6)*.5
wood=g+kn-.35*(ss(.35,.6,per(60,1,55)))
a,b=wor(26,5,w(9,60,.35)); a2,b2=wor(70,6,w(20,62,.3)); soil=.9*np.sqrt(np.clip(1-a*1.15,0,1))+.5*np.sqrt(np.clip(1-a2*1.2,0,1))+fb(6,5,64)*.5
u=np.arange(N)/N*2*np.pi*128; U,V=np.meshgrid(u,u); cloth=np.maximum(np.sin(U)*np.sign(np.sin(V/1)),np.sin(V)*-np.sign(np.sin(U)))*.5+per(150,150,7)*.25+fb(8,3,9)*.35
L=[layer(rock,.055),layer(moss,.045),layer(wood,.022),layer(soil,.045),layer(cloth,.004)]
im=np.concatenate(L,0); Image.fromarray((np.clip(im,0,1)*255+.5).astype('u1')).save(sys.argv[1],quality=86,method=6); print(im.shape)

"""くり返し貼れる絵：木目・台・草地（m08 から粉のあとと床タイルを除き、草地を足した）。すべて数式から作る"""
import sys,os,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from sdf import oklch,to_srgb,ss
OUT=sys.argv[1]+'/img'; os.makedirs(OUT,exist_ok=True); rg=np.random.default_rng(5)
def pn(h,w,fy,fx,seed,oct=4,g=0.5):
    """周期ノイズ"""
    r=np.random.default_rng(seed); out=0;a=1;t=0
    for o in range(oct):
        ny,nx=max(1,int(fy*2**o)),max(1,int(fx*2**o)); G=r.random((ny,nx)); y=np.arange(h)/h*ny; x=np.arange(w)/w*nx; y0=np.floor(y).astype(int);x0=np.floor(x).astype(int); ty=y-y0;tx=x-x0; ty=ty*ty*(3-2*ty);tx=tx*tx*(3-2*tx)
        A=G[y0%ny][:,x0%nx];B=G[y0%ny][:,(x0+1)%nx];C=G[(y0+1)%ny][:,x0%nx];D=G[(y0+1)%ny][:,(x0+1)%nx]
        out=out+a*((A*(1-tx)+B*tx)*(1-ty[:,None])+(C*(1-tx)+D*tx)*ty[:,None]); t+=a;a*=g
    return out/t
def mixc(a,b,t): return a*(1-t[...,None])+b*t[...,None]
def grain(h,w,seed,rings=7,wv=1.7):
    """u 方向に流れる木目 0..1（濃い所=1）"""
    warp=pn(h,w,3,2,seed,3)*1.5+pn(h,w,9,2,seed+1,2)*0.25; y=np.arange(h)[:,None]/h
    r=(y*rings+warp*wv)%1.0; ring=ss(0.0,0.75,r)*(1-ss(0.88,1.0,r))
    fib=pn(h,w,170,5,seed+2,2,0.6); por=ss(0.70,0.86,pn(h,w,230,16,seed+3,1))
    return np.clip(ring*0.55+fib*0.38+0.07,0,1),por
light,mid,dark=oklch(.86,.060,78),oklch(.79,.080,70),oklch(.62,.085,58)
def save(name,im,q=86): Image.fromarray((np.clip(to_srgb(im),0,1)*255+.5).astype(np.uint8)).save(f'{OUT}/{name}.webp','WEBP',quality=q,method=6)
# 木（白っぽい明るさ=1 に正規化した掛け算用。色は頂点色で付ける）
g,p=grain(1024,1024,11,9,0.8); wood=mixc(np.array([1.0,1.0,1.0]),np.array([.60,.47,.36]),np.clip(g*0.85,0,1)); wood*=(1-0.22*p)[...,None]; save('wood',wood*0.98,84)
# 作業台：幅の違う板を並べた天板 2048x1024（u=左右）
H,W=1024,2048; top=np.zeros((H,W,3)); y=0; k=0; edge=np.zeros((H,W)); hs=[]
while y<H:
    hh=int(rg.integers(108,150)); hh=min(hh,H-y); hh=H-y if H-y-hh<70 else hh; x=0; off=int(rg.integers(300,1500)); segs=[(0,off),(off,W)]
    for x0,x1 in segs:
        g,p=grain(256,1024,100+k,2.2+rg.random()*2); g=np.asarray(Image.fromarray((g*255).astype(np.uint8)).resize((W,hh),Image.BICUBIC),dtype=float)/255; p=np.asarray(Image.fromarray((p*255).astype(np.uint8)).resize((W,hh)),dtype=float)/255
        t=rg.random(); a=light*(1-0.35*t)+mid*0.35*t; b=mid*(1-t*.5)+dark*(t*.5+0.12); c=mixc(a,b,np.clip(g*1.05,0,1))*(1-0.16*p)[...,None]*(0.94+0.12*rg.random()); top[y:y+hh,x0:x1]=c[:,x0:x1]; k+=1
        e=np.zeros((hh,x1-x0)); yy=np.minimum(np.arange(hh),hh-1-np.arange(hh))[:,None]; xx=np.minimum(np.arange(x1-x0),x1-x0-1-np.arange(x1-x0))[None]; edge[y:y+hh,x0:x1]=np.exp(-np.minimum(yy,xx)/2.2)
    y+=hh
top*=(1-0.42*edge)[...,None]; w=pn(H,W,6,10,77,4); top*=(0.93+0.13*w)[...,None]
save('table',top,86)
# 草地：葉の細かい向きを重ねた、くり返し貼れる明るさの絵（色は頂点色）
N=1024; g=pn(N,N,90,34,61,3,.6)*.45+pn(N,N,34,90,62,3,.6)*.35+pn(N,N,9,9,63,3)*.20; b=ss(.30,.72,g); save('ground',mixc(np.array([.62,.72,.50]),np.array([1.0,1.0,.94]),b),82)
print({f:os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT)})

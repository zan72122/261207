#!/usr/bin/env python3
"""素材生成。石・地面・石畳・岩・床板・絨毯・天井画は MapSynth、銅と真鍮と布は自作の手続き。
出力: dist/assets/tex/NN_name_a.webp（色）, NN_name_n.jpg（R,G=法線 xy / B=粗さ）, tools/work/materials.json（平均色・実寸）"""
import subprocess, os, sys, json
import numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'../dist/assets/tex'); W=os.environ.get('P04_WORK','/tmp/claude-0/s/536156171213/scratchpad/work'); RAW=W+'/raw'
MS=os.environ.get('MAPSYNTH','/home/user/xirtus/mapsynth')
os.makedirs(OUT,exist_ok=True); os.makedirs(RAW,exist_ok=True)
N=1024
# 名前, 種(preset/matgen/proc), 元, 実寸(m), 色の掛け合わせ, 彩度, 法線の強さ
L=[('meadow','ms','grass_ground',2.2,(0.92,1.10,0.72),1.15,1.4),
   ('gravel','ms','gravel_ground_01',1.6,(1.12,1.04,0.94),0.9,1.6),
   ('cobble','ms','cobblestone_square',None,(1.18,1.10,1.02),1.05,1.3),
   ('rock','ms','rock_boulder_dry',2.4,(1.04,1.00,0.98),0.85,1.7),
   ('flag','ms','rock_surface',1.5,(1.75,1.80,1.86),0.75,1.7),
   ('ashlar','ms','sandstone_cracks',1.9,(0.90,0.98,1.02),0.55,1.6),
   ('plaster','ms','white_stucco',2.0,(0.97,0.93,0.85),1.0,1.2),
   ('floor','mg','floor',2.4,(0.92,0.88,0.84),0.95,1.0),
   ('oak','mg','oak',1.2,(0.82,0.74,0.66),1.0,1.0),
   ('copper','proc','copper',1.6,(1,1,1),1,1),
   ('brass','proc','brass',0.8,(1,1,1),1,1),
   ('cloth','proc','cloth',0.5,(1,1,1),1,1),
   ('carpet','mg','carpet',2.76,(1,1,1),1.0,1.0),
   ('dome','mg','dome',1.0,(1,1,1),1.0,1.0),
   ('bark','ms','bark_willow',None,(1.25,1.15,1.05),0.8,1.2)]
rng=np.random.default_rng(4)
def noise(n,beta,seed,ax=1.0,ay=1.0):
    r=np.random.default_rng(seed); f=np.fft.fftfreq(n)*n; fx,fy=np.meshgrid(f*ax,f*ay)
    k=np.sqrt(fx*fx+fy*fy); k[0,0]=1; a=np.fft.fft2(r.standard_normal((n,n)))*k**(-beta/2); a[0,0]=0
    v=np.fft.ifft2(a).real; return (v-v.mean())/v.std()
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def nor(h,k): 
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*k; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*k
    l=np.sqrt(dx*dx+dy*dy+1); return np.stack([-dx/l,dy/l,1/l],-1)
def proc(name):
    if name=='copper':   # 緑青：流れ筋と斑
        a=noise(N,2.2,1); s=noise(N,1.6,2,6.0,0.35); d=noise(N,1.2,3)
        m=ss(-0.9,1.1,a+0.8*s)[...,None]
        c=np.array([0.10,0.235,0.215])*(1-m)+np.array([0.27,0.415,0.355])*m
        b=ss(1.0,2.1,s-0.5*a+0.25*d)[...,None]; c=c*(1-b*0.75)+np.array([0.17,0.10,0.065])*b*0.75
        c=c*(1+0.05*d[...,None]); r=0.62+0.10*m[...,0]-0.15*b[...,0]+0.03*d
        return c,nor(0.5*d+a*2,0.05),r
    if name=='brass':
        a=noise(N,2.4,5); s=noise(N,1.0,6,0.05,3.0); d=noise(N,1.6,7)
        m=ss(0.4,2.0,a+0.4*d)[...,None]
        c=np.array([0.80,0.56,0.24])*(1-m*0.55)+np.array([0.26,0.15,0.07])*m*0.55
        r=0.24+0.05*s+0.20*m[...,0]+0.03*d
        return c,nor(0.4*s+0.4*a,0.03),r
    if name=='cloth':
        y,x=np.mgrid[0:N,0:N]; f=2*np.pi*96/N
        w=np.sin(x*f)*0.5+0.5; v=np.sin(y*f)*0.5+0.5; ch=(np.sign(np.sin(x*f/2)*np.sin(y*f/2))+1)/2
        h=w*ch+v*(1-ch); t=noise(N,1.4,8,0.1,2)*0.5+noise(N,1.4,9,2,0.1)*0.5
        c=np.array([0.62,0.62,0.62])*(0.72+0.28*h+0.05*t)[...,None]
        return c,nor(h,0.35),0.86-0.06*h
def srgb(c): c=np.clip(c,0,1); return np.where(c<=0.0031308,c*12.92,1.055*c**(1/2.4)-0.055)
def lin(c): return np.where(c<=0.04045,c/12.92,((c+0.055)/1.055)**2.4)
def load(p): return np.asarray(Image.open(p).convert('RGB').resize((N,N),Image.LANCZOS)).astype(np.float32)/255
def grow(e):
    if e[1]=='ms' and not os.path.exists(f'{RAW}/{e[2]}_diff_1k.png'): subprocess.run([MS+'/target/release/mapsynth','preset',e[2],'--size','1024','--out',RAW],check=True,stdout=subprocess.DEVNULL)
if not os.path.exists(RAW+'/dome_diff.png'): subprocess.run([os.environ['CARGO_TARGET_DIR']+'/release/matgen',RAW],check=True)
list(ThreadPoolExecutor(4).map(grow,L))
info=[]
def one(ie):
    i,e=ie; name,kind,src,size,tint,sat,nk=e
    if kind=='proc': c,n,r=proc(src)
    else:
        suf='_1k' if kind=='ms' else ''; nn='nor_gl' if kind=='ms' else 'nor'
        c=lin(load(f'{RAW}/{src}_diff{suf}.png')); n=load(f'{RAW}/{src}_{nn}{suf}.png')*2-1; r=load(f'{RAW}/{src}_rough{suf}.png')[...,0]
        if kind=='ms' and size is None:
            size=float([l.split()[1] for l in open(f'{MS}/presets/{src}.preset') if l.startswith('size_m')][0])
    g=c@np.array([0.2126,0.7152,0.0722]); c=(g[...,None]+(c-g[...,None])*sat)*np.array(tint)
    n[...,:2]*=nk; n/=np.linalg.norm(n,axis=-1,keepdims=True)
    Image.fromarray((srgb(c)*255+.5).astype(np.uint8)).save(f'{OUT}/{i:02d}_{name}_a.webp',quality=84,method=5)
    nr=np.stack([n[...,0]*.5+.5,n[...,1]*.5+.5,np.clip(r,0.04,1)],-1)
    Image.fromarray((np.clip(nr,0,1)*255+.5).astype(np.uint8)).save(f'{OUT}/{i:02d}_{name}_n.jpg',quality=86,subsampling=0)
    return dict(id=i,name=name,size=size,mean=[float(v) for v in np.clip(c,0,1).mean((0,1))],source={'ms':'MapSynth preset ','mg':'MapSynth solid/carpet/mural ','proc':'procedural '}[kind]+src)
info=list(ThreadPoolExecutor(4).map(one,enumerate(L)))
json.dump(info,open(W+'/materials.json','w'),indent=1); json.dump(info,open(HERE+'/materials.json','w'),indent=1)
for m in info: print(m['id'],m['name'],m['size'],np.round(m['mean'],3),m['source'])

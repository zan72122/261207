#!/usr/bin/env python3
"""色帯と曲線: オパールの斑と真珠層の色を、(1)全波長 (2)RGB 3波長 (3)3帯の平均 で計算して並べる。レンダラーと同じ反射率の表を使う
表は build/dump_tab が out/ に書く。 import して strips(), curves() を使う"""
import re,struct,numpy as np
inc=open('../spectral/src/spectral_data.inc').read()
def arr(n): return np.array([float(x.rstrip('f')) for x in re.search(r'float %s\[SPD_N\]=\{([^}]*)\}'%n,inc).group(1).split(',')])
LAM=np.arange(360,831.);S=slice(20,401);L=LAM[S];CMF=np.stack([arr('CIE_'+c)[S] for c in 'XYZ'],1);M=np.array([[3.2404542,-1.5371385,-.4985314],[-.9692660,1.8760108,.0415560],[.0556434,-.2040259,1.0572252]]);REP=np.array([611.,549.,465.]);BAND=((600,760),(500,600),(380,500))
def tab(f): b=open(f,'rb').read();nx,nc=struct.unpack('<2i',b[:8]);x0,x1,c0=struct.unpack('<3f',b[8:20]);return np.frombuffer(b[20:],'<f4').reshape(nc,nx),x0,x1,c0
def at(T,x,c):
    d,x0,x1,c0=T;nc,nx=d.shape;u=(np.asarray(x)-x0)/(x1-x0)*(nx-1);j=np.clip((c-c0)/(1-c0),0,.99999)*(nc-1);k=int(j);f=j-k;ok=(u>=0)&(u<nx-1);g=lambda q:np.interp(u,np.arange(nx),d[q]);return (g(k)*(1-f)+g(min(k+1,nc-1))*f)*ok
D65=np.interp(L,[380,400,420,440,460,480,500,520,540,560,580,600,620,640,660,680,700,720,740,760],[50,82.8,93.4,104.9,117.8,115.9,109.4,104.8,104.4,100,95.8,90,87.7,83.7,80.2,78.3,71.6,61.6,75.1,46.4])
W=(D65[:,None]*CMF).sum(0);k0=1/W[1]
def spec(R): return M@((R*D65)[:,None]*CMF).sum(0)*k0
def rgb3(R): return np.interp(REP,L,R)
def band(R): return np.array([R[(L>=a)&(L<b)].mean() for a,b in BAND])
OP=tab('out/t_opal.bin');NA=tab('out/t_nacre.bin')
def opal(D,c): return at(OP,L/(D*c),c)
def nacre(d,c): return at(NA,L/d,c)
def srgb(c):
    c=np.asarray(c,float);m=np.maximum(c,0);m=m/np.maximum(1,m.max(-1,keepdims=True));return np.where(m<=.0031308,12.92*m,1.055*np.maximum(m,1e-9)**(1/2.4)-.055)
def strips():
    """[(題, 目盛り, [(行の名前, 色の配列)])]"""
    o=[];D=np.linspace(165,322,900);o.append(('球の直径を変える(正面から見る)',[(v,(v-165)/157) for v in (180,200,220,240,260,280,300,320)],'nm',[(n,srgb(np.stack([f(opal(d,1.)) for d in D])*g)) for n,f,g in (('全波長',spec,95),('RGB 3波長',rgb3,95),('3帯の平均',band,95))]))
    th=np.linspace(0,64,700);o.append(('直径 300 nm の石を傾ける(石の中の角度)',[(v,v/64) for v in (0,15,30,45,60)],'°',[(n,srgb(np.stack([f(opal(300,np.cos(np.radians(t)))) for t in th])*g)) for n,f,g in (('全波長',spec,60),('RGB 3波長',rgb3,60),('3帯の平均',band,60))]))
    d=np.linspace(300,460,900);o.append(('真珠層の板の厚さを変える',[(v,(v-300)/160) for v in (300,320,340,360,380,400,420,440,460)],'nm',[(n,srgb(np.stack([f(nacre(t,1.)) for t in d])*g)) for n,f,g in (('全波長',spec,1.9),('RGB 3波長',rgb3,1.9),('3帯の平均',band,1.9))]));return o
if __name__=='__main__':
    from PIL import Image
    r=[np.repeat((c*255).astype(np.uint8)[None],40,0) for s in strips() for _,c in s[3]];w=1000;Image.fromarray(np.concatenate([np.concatenate([np.asarray(Image.fromarray(x).resize((w,40))),np.full((6,w,3),30,np.uint8)]) for x in r])).save('out/strips.png')

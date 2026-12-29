#!/usr/bin/env python3
"""検証: 薄膜の色を、レンダラーとは独立の実装(特性行列法 + colour-science の CIE 1931 1nm 表)と照合する。図も出す"""
import numpy as np,struct,re,sys,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');sys.path.insert(0,R+'/tools')
import colour
from PIL import Image
def raw(f):
    b=open(f,'rb').read();h=struct.unpack('<8i',b[:32]);return h,np.frombuffer(b[32:],'<f4').reshape(6,h[2],h[1],3)
def inc(n): t=open(R+'/src/spectral_data.inc').read();return np.array([float(x.rstrip('f')) for x in re.search(r'float %s\[SPD_N\]=\{([^}]*)\}'%n,t).group(1).split(',')])
L=np.arange(380,761.);sel=slice(20,401);cm=colour.MSDS_CMFS['CIE 1931 2 Degree Standard Observer'];CMF=np.stack([cm[w] for w in L]);D=colour.SDS_ILLUMINANTS['D65'].copy().align(colour.SpectralShape(380,760,1)).values
M=np.array([[3.2404542,-1.5371385,-0.4985314],[-0.9692660,1.8760108,0.0415560],[0.0556434,-0.2040259,1.0572252]])
def rmat(d,ci,nf,ns):
    """特性行列(s,p平均)。d[nm], ci=cos入射角, 空気->膜nf->基板ns"""
    s0=np.sqrt(1-ci**2);cf=np.sqrt(1-(s0/nf)**2);cs=np.sqrt(1-(s0/ns)**2);de=2*np.pi*nf*d[:,None]*cf/L;o=0
    for p in (0,1):
        e0,ef,es=(ci,nf*cf,ns*cs) if p==0 else (1/ci,nf/cf,ns/cs);B=np.cos(de)+1j*np.sin(de)*es/ef;C=1j*ef*np.sin(de)+es*np.cos(de);r=(e0*B-C)/(e0*B+C);o=o+np.abs(r)**2/2
    return o
srgb=lambda x:np.where(x<=.0031308,12.92*x,1.055*np.maximum(x,1e-9)**(1/2.4)-.055);out=[]
for n,nf,ns in (('shell','N_WATER',None),('oil','N_OIL','N_WATER')):
    _,a=raw(R+f'/out/t_film_{n}.raw');im=a[0][:,20:40].mean(1);h=len(im);t=(0.5-(np.arange(h)+.5)/h)*2*np.tan(np.radians(3.6))*8;ci=np.cos(np.radians(30))*8/np.hypot(8,t);d=1500*(0.5-t);ok=(d>5)&(d<1495);N=inc(nf)[sel];S=inc(ns)[sel] if ns else np.ones_like(N)
    Rf=np.concatenate([rmat(d[i:i+1],ci[i],N,S) for i in range(h)]);XYZ=(Rf*D)@CMF/(D@CMF[:,1]);W=CMF.T@D/(D@CMF[:,1])
    lab=lambda q:colour.XYZ_to_Lab(q/0.16/W*np.array([0.95047,1,1.08883])) # 最大反射率程度を白とみなした正規化
    e=np.linalg.norm(lab(im[ok])-lab(XYZ[ok]),axis=1);print(f'{n}: XYZ の相対RMS誤差 {np.sqrt(((im[ok]-XYZ[ok])**2).mean()/(XYZ[ok]**2).mean()):.4f}  ΔE*ab 平均 {e.mean():.2f} 最大 {e.max():.2f}')
    _,r=raw(R+f'/out/t_film_{n}_rgb.raw');k=1/0.12 if n=='shell' else 1/0.07;g=lambda q:np.clip(srgb(np.clip(q@M.T*k,0,1)),0,1)
    rg=r[0][:,20:40].mean(1);out+= [g(XYZ),g(im),g(rg)]
o=np.argsort(d);S=np.concatenate([np.repeat(q[o][None],54,0) if i%3!=2 else np.concatenate([np.repeat(q[o][None],54,0),np.full((16,h,3),0.12)]) for i,q in enumerate(out)]);Image.fromarray((S*255).astype('u1')).resize((1500,S.shape[0]*2)).save(R+'/out/film_check.png')

f=R+'/out/t_fur.raw'
if os.path.exists(f):
    _,a=raw(f);y=(a[0]+a[1])[...,1];h,w=y.shape;print('炉試験(理論値1.0)  全体平均 %.4f 最小 %.3f 最大 %.3f'%(y.mean(),y.min(),y.max()))
    for n,cx,cy in (('ダイヤ',-1.5,.5),('石けん膜',-.5,.5),('油膜+水球',.5,.5),('SF11箱',1.5,.5),('白色拡散',-.5,-.5),('髪(無吸収)',.5,-.5)):
        s=h/(2*6*np.tan(np.radians(11)));x,yy=int(w/2+cx*s),int(h/2-cy*s);r=int(.2*s);q=y[yy-r:yy+r,x-r:x+r];print(f'  {n}: 平均 {q.mean():.4f} ± {q.std()/np.sqrt(q.size):.4f}')

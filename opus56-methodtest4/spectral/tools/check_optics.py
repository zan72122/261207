#!/usr/bin/env python3
"""検証: 光子で描かれた SF11 プリズムのスペクトル位置を、セルマイヤー式+スネル則の解析解と照合する"""
import numpy as np,struct,re,sys,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
def raw(f):
    b=open(f,'rb').read();h=struct.unpack('<8i',b[:32]);w,hh=h[1],h[2];a=np.frombuffer(b[32:],'<f4').reshape(6,hh,w,3);return h,a
def inc(n): t=open(R+'/src/spectral_data.inc').read();return np.array([float(x.rstrip('f')) for x in re.search(r'float %s\[SPD_N\]=\{([^}]*)\}'%n,t).group(1).split(',')])
L=np.arange(360,831.);N=inc('N_SF11');X,Y,Z=inc('CIE_X'),inc('CIE_Y'),inc('CIE_Z')
def dev(n,i): r=np.arcsin(np.sin(i)/n);A=np.radians(60);return i-A+np.arcsin(n*np.sin(A-r))
n0=1.7845;i0=np.arcsin(n0/2);d0=2*i0-np.radians(60)
_,a=raw(R+'/out/t_prism.raw');im=a[0]+a[1];col=im[:,im.shape[1]//2-20:im.shape[1]//2+20].mean(1);h=len(col)
ang=np.degrees(np.arctan((0.5-(np.arange(h)+.5)/h)*2*np.tan(np.radians(11))))*0+((0.5-(np.arange(h)+.5)/h)*2*np.tan(np.radians(11))*0.55)
xyz=col;s=xyz.sum(1);ok=xyz[:,1]>xyz[:,1].max()*0.004
# 画素の色度 -> 主波長 (スペクトル軌跡上の最近傍)
loc=np.stack([X,Y],1)/(X+Y+Z)[:,None];xy=xyz[:,:2]/np.maximum(s,1e-12)[:,None]
print('  位置[mm]  主波長[nm]  理論位置[mm]  差[mm]  色度距離'); D=1.0;err=[]
def trace2(n):   # 厳密な2次元光線追跡: 左面(-s/3,0)から入射 -> 右面 -> 壁(中心波長の出射方向に垂直)
    u=np.array([np.cos(d0/2),np.sin(d0/2)]);N1=np.array([-np.sqrt(3)/2,.5]);N2=np.array([np.sqrt(3)/2,.5]);en=np.array([-.02,0]);ex=np.array([.02,0]);out=np.array([np.cos(d0/2),-np.sin(d0/2)])
    def rf(d,N,e): c=-d@N;return d/e+N*(c/e-np.sqrt(1-(1-c*c)/e**2))
    t=rf(u,N1,n);k=((ex-en)@N2)/(t@N2);p=en+t*k;o=rf(t,-N2,1/n);W=ex+out*D;q=p+o*(((W-p)@out)/(o@out));return (q-W)@np.array([-out[1],out[0]])
for lam in (440,460,480,500,520,540,560,580,600,620,640):
    th=trace2(N[lam-360])
    e=np.abs(xy-loc[lam-360]).sum(1);e[~ok]=9;k=int(np.argmin(e));err.append((ang[k]-th)*1e3);print(f'  {ang[k]*1e3:8.2f}  {lam}  {th*1e3:8.2f}  {err[-1]:6.2f}  {e[k]:.4f}')
print('平均ずれ %.2f mm / ずれの標準偏差 %.2f mm (壁まで1000mm)'%(np.mean(err),np.std(err)))
if os.path.exists(R+'/out/t_color.raw'):
    sys.path.insert(0,R+'/scene');from geolib import oklch
    M=np.array([[3.2404542,-1.5371385,-0.4985314],[-0.9692660,1.8760108,0.0415560],[0.0556434,-0.2040259,1.0572252]])
    cols=[(0.62,0.21,25),(0.75,0.15,85),(0.7,0.17,145),(0.6,0.12,230),(0.45,0.18,295),(0.9,0.03,60),(0.3,0.04,290),(0.82,0.1,350)]
    for f in ('t_color','t_color_rgb'):
        _,a=raw(R+f'/out/{f}.raw');im=a[0]@M.T;h,w=im.shape[:2];m=0
        for k,c in enumerate(cols):
            px=int((0.5+(k%4-1.5)/ (4*np.tan(np.radians(16))*2*2/ 1))*w) if 0 else int(w*(0.5+(k%4-1.5)/(2*4*np.tan(np.radians(16))*2)));py=int(h*(0.5-(k//4-0.5)/(2*4*np.tan(np.radians(16)))))
            v=im[py-8:py+8,px-8:px+8].mean((0,1));t=oklch(*c);m=max(m,np.abs(v-t).max())
            if k<3: print(f,c,np.round(v,3),np.round(t,3))
        print(f,'最大誤差(線形sRGB)',round(float(m),4))

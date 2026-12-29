#!/usr/bin/env python3
"""構造色の表の検算。レンダラー(C++, Parratt の漸化式, 単精度)とは別の解き方で同じ量を求めて比べる。
 1) 特性行列法(Abelès, 倍精度)で、オパールと真珠層の反射率を数点で計算し直す
 2) 解析式: 周期構造の合致波長 λ=2·Σ(n·d·cosθ)、帯の幅 Δλ/λ=(4/π)asin((n1-n2)/(n1+n2))
 3) 文献値: 直径220 nm の球で緑 521 nm(US3497367A)
使い方: check_struct.py 表のフォルダ"""
import sys,struct,numpy as np
D=sys.argv[1] if len(sys.argv)>1 else 'out'
def tab(f): b=open(f,'rb').read();nx,nc=struct.unpack('<2i',b[:8]);x0,x1,c0=struct.unpack('<3f',b[8:20]);return np.frombuffer(b[20:],'<f4').reshape(nc,nx),x0,x1,c0
def at(T,x,c): d,x0,x1,c0=T;nc,nx=d.shape;j=(c-c0)/(1-c0)*(nc-1);i=(np.asarray(x)-x0)/(x1-x0)*(nx-1);j0=min(int(j),nc-2);f=j-j0;r=lambda q:np.interp(i,np.arange(nx),d[q]);return r(j0)*(1-f)+r(j0+1)*f
def abeles(n,t,x,n0,ns,c0):
    """特性行列。n[k],t[k]=厚さ/基準長、x=λ/基準長(配列)。両偏光の平均"""
    s=n0*np.sqrt(1-c0*c0);R=0
    for p in 'sp':
        eta=lambda m:(m*np.sqrt(1-(s/m)**2)) if p=='s' else (m/np.sqrt(1-(s/m)**2));A=np.ones_like(x)+0j;B=np.zeros_like(x)+0j;C=B.copy();E=A.copy()
        for m,h in zip(n,t):
            d=2*np.pi*m*h*np.sqrt(1-(s/m)**2)/x;c,q=np.cos(d),np.sin(d);e=eta(m);a11,a12,a21,a22=c,1j*q/e,1j*e*q,c;A,B,C,E=A*a11+B*a21,A*a12+B*a22,C*a11+E*a21,C*a12+E*a22
        b=A+B*eta(ns);cc=C+E*eta(ns);e0=eta(n0);R=R+.5*np.abs((e0*b-cc)/(e0*b+cc))**2
    return R
ok=True
def say(n,v,ref,tol,u=''):
    global ok;g=abs(v-ref)<=tol;ok&=g;print(f'{"○" if g else "×"} {n}: {v:.4f}{u} / 比較先 {ref:.4f}{u} (許容 {tol}{u})')
# ---- オパール ----
T=tab(D+'/t_opal.bin');NS,NV,NE=1.460,1.411,1.4474;d111=np.sqrt(2/3);M=40;z=(np.arange(M)+.5)/M*d111;f=sum(np.maximum(0,np.pi*(.25-(z-q*d111)**2)/(np.sqrt(3)/2)) for q in range(-1,3));n=np.sqrt(np.minimum(f,1)*NS**2+(1-np.minimum(f,1))*NV**2);print('球の充填率 %.4f (理論 0.7405)  平均屈折率 %.4f'%(f.mean(),np.sqrt((n**2).mean())))
rng=np.random.default_rng(5);x=np.linspace(2.15,2.60,181)
for c in (1.0,.85,.70):
    R=0;K=60
    for e in range(K):
        g=.012*np.clip(rng.normal(),-2.5,2.5);N=int(34*rng.uniform(.6,1.4));R=R+abeles(np.tile(n,N),np.full(N*M,d111/M*(1+g)*1.0/1),x*c,NE,NE,c)/K if c==1 else R+abeles(np.tile(n,N),np.full(N*M,d111/M*(1+g)),x*c,NE,NE,c)/K
    A=at(T,x,c);say(f'オパール 山の位置 λ/(D cosθ) cosθ={c}',x[A.argmax()],x[R.argmax()],.008);say(f'オパール 山の面積 cosθ={c}',np.trapezoid(A,x)*100,np.trapezoid(R,x)*100,.12*np.trapezoid(R,x)*100)
say('オパール 合致条件 2·n·√(2/3)',x[at(T,x,1.0).argmax()],2*NE*d111,.008);say('球径220 nm の垂直反射',220*x[at(T,x,1.0).argmax()],521,6,' nm')
# ---- 真珠層 ----
T=tab(D+'/t_nacre.bin');NA,NO,to=1.680,1.500,.065;jit,lay=(float(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (.055,140);x=np.linspace(1.0,2.1,260)
for c in (1.0,.88):
    R=0;K=24
    for e in range(K): h=1+jit*rng.normal(size=lay);nn=np.tile([NA,NO],lay);tt=np.empty(2*lay);tt[::2]=h;tt[1::2]=to;R=R+abeles(nn,tt,x,NA,NA,c)/K
    sg=.012*x.mean()/(x[1]-x[0]);k=np.arange(-20,21);w=np.exp(-.5*(k/sg)**2);R=np.convolve(np.pad(R,20,'edge'),w/w.sum(),'valid');A=at(T,x,c);say(f'真珠層 平均反射率 cosθ={c}',A.mean(),R.mean(),.08*R.mean())
    b=np.abs(x-1.78*c)<.12;cen=lambda r:(x[b]*r[b]).sum()/r[b].sum();say(f'真珠層 2次の山の重心 cosθ={c}',cen(A),cen(R),.02)
co=np.sqrt(1-(NA/NO)**2*(1-1));say('真珠層 2次の合致条件 (nA·dA+nO·dO)',x[(np.abs(x-1.78)<.15)][at(T,x[np.abs(x-1.78)<.15],1.0).argmax()],NA+NO*to,.03)
print('すべて合格' if ok else '不合格あり');sys.exit(0 if ok else 1)

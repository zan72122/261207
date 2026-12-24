"""町の人(core.folk の形)の小さな手直し: 外套のすそを脚の前まで広げる・肌に近い髪を濃くする・えり足"""
import numpy as np
from core.mb import *
LEG=((0,79),(142,221));SHOE=79+63;COAT=(284,15,9)   # core.folk の並び: 脚(79点)・靴(63点)が2組、続いて外套の回転体 15x9点
def hem(b,s,gap=.012):
    """外套の下段(すその2重の縁と、その上 2cm の輪)を外へ押し、すそ〜腰(z=.95)の間で脚の面が外套の内側 gap 以上に収まるようにする。返り値=押した最大量 m"""
    V=np.array(b['V'],float)/s;i0,a,k=COAT;C=V[i0:i0+a*k].reshape(a,k,3).copy();z0=C[0,1,2];z1=C[0,3,2];assert abs(z1-.95)<2e-3,z1
    L=np.concatenate([V[p:q] for p,q in LEG]);
    # 脚の面を細かく取る(断面の輪 7x9 を補間)
    P=[]
    for p,q in LEG: g=V[p:p+63].reshape(7,9,3);t=np.linspace(0,6,61);j=np.minimum(t.astype(int),5);f=(t-j)[:,None,None];h=g[j]*(1-f)+g[j+1]*f;P.append(np.stack([h[:,:-1]*(1-u)+h[:,1:]*u for u in(0,.33,.67)],2).reshape(-1,3))
    P=np.concatenate(P);P=P[(P[:,2]>=z0-.004)&(P[:,2]<=z1)];th=np.arctan2(C[:-1,1,1]/.98,C[:-1,1,0]/1.12);D=np.stack([C[:-1,1,0],C[:-1,1,1]],-1);r0=np.linalg.norm(D,axis=1);D/=r0[:,None];r1=np.linalg.norm(C[:-1,3,:2],axis=1);n=a-1;add=np.zeros(n)
    ang=np.arctan2(P[:,1],P[:,0]);A=np.arctan2(D[:,1],D[:,0]);w=(P[:,2]-z0)/(z1-z0)
    for _ in range(60):
        r=r0+add;Q=D*r[:,None];T=D*r1[:,None];worst=0
        for i in range(n):
            j=(i+1)%n;d=(ang-A[i]+np.pi)%(2*np.pi)-np.pi;e=(A[j]-A[i]+np.pi)%(2*np.pi)-np.pi;m=(d>=0)&(d<e) if e>0 else (d<=0)&(d>e)
            if not m.any(): continue
            p=P[m];x=w[m][:,None];q0=Q[i]*(1-x)+T[i]*x;q1=Q[j]*(1-x)+T[j]*x;nn=np.stack([(q1-q0)[:,1],-(q1-q0)[:,0]],-1);nn/=np.linalg.norm(nn,axis=1,keepdims=True);nn*=np.sign((nn*q0).sum(1))[:,None];o=((p[:,:2]-q0)*nn).sum(1)+gap;o=o/np.maximum(1-w[m],.12);v=o.max()
            if v>1e-4: add[i]+=v*.6;add[j]+=v*.6;worst=max(worst,v)
        if worst<=1e-4: break
    if add.max()<=0: return b,0.
    add=np.maximum(add,.5*(np.roll(add,1)+np.roll(add,-1))*.8);W=[1,1,1-.02/(z1-z0)]   # 隣へなだらかに
    for c in(0,1,2):
        if c==0: continue
        C[:-1,c,:2]+=D*(add*W[c])[:,None]
    C[-1]=C[0];C[:,0,:2]=0;F=np.asarray(b['F'],np.int64);V[i0:i0+a*k]=C.reshape(-1,3);f=F[((F>=i0)&(F<i0+a*k)).all(1)];N=np.array(b['N'],float);nn=smooth_normals_fast(V[i0:i0+a*k],f-i0).reshape(a,k,3);nn[0]=nn[-1]=nrm(nn[0]+nn[-1]);N[i0:i0+a*k]=nn.reshape(-1,3)
    return dict(b,V=(V*s).astype(np.float32),N=N.astype(np.float32)),float(add.max()*s)
LIGHT=('hay','stucco_ochre','straw')
def hair(b,s,to='wood_dark'):
    """髪の玉(と背の三つ編み)が肌に近い色なら、濃い茶へ"""
    V=np.asarray(b['V'],float)/s;F=np.asarray(b['F'],np.int64);M=np.array(b['M']);mt=list(b['mats']);e=np.abs(np.linalg.norm((V-[0,.018,1.625])/[.092,.098,.108],axis=1)-1)<.01;k=e[F].all(1);src=mt[int(np.bincount(M[k]).argmax())]
    if src not in LIGHT: return b,src
    c=V[F].mean(1);k|=(M==mt.index(src))&(c[:,1]>.02)&(np.abs(c[:,0])<.07)&(c[:,2]>1.2)&(c[:,2]<1.66)
    if to not in mt: mt.append(to)
    M[k&(M==mt.index(src))]=mt.index(to);return dict(b,M=M,mats=mt),to

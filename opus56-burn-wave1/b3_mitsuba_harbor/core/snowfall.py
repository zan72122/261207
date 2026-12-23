"""空気中の雪(監査通過後の仕上げ専用、区画名 snowfall)。発生源=上空の面 → 風と乱流で移流する粒 → 主カメラ前方の空間に残る立体の雪片。
雪片は六角の板と枝を持つ小さな立体(板ポリではない)。python -m core.snowfall で build/snowfall.pkl を作る。"""
import numpy as np
from . import out as O, terrain as T, native as nt
from .mb import *
from .cameras import CAM
def flake(rng,kind):
    m=MB(int(rng.integers(1<<30)))
    if kind==0:   # 六花
        for k in range(6):
            a=k*np.pi/3;d=np.array([np.cos(a),np.sin(a),0]);m.sweep([d*.05,d],[(.09,0),(-.045,.05),(-.045,-.05)],'snow_far',scl=[1,.45],smooth=False,caps=False)
        m.lathe([(0,-.05),(.22,0),(0,.05)],6,'snow_far',smooth=False)
    else:         # 雪片の塊(ぼたん雪)
        for _ in range(2): p=rng.normal(0,.30,3);m.sphere(p,rng.uniform(.38,.6),'snow_far',5,3,M=rot(rng.normal(size=3),rng.uniform(0,180))@scale(1,.8,.55))
    return m.build()
def simulate(rng,n=60000,box=(-26,26,-4.6,46,-9,16),steps=90,dt=.12,wind=(.55,-.25)):
    """粒子を上面から発生させ、終端速度0.7〜1.4m/s+風+乱流(fbm の回転場)で動かす。箱を出たら上面へ戻す"""
    x0,x1,y0,y1,z0,z1=box;P=np.stack([rng.uniform(x0,x1,n),rng.uniform(y0,y1,n),rng.uniform(z0,z1,n)],-1);vt=rng.uniform(.7,1.4,n);w=np.array([wind[0],wind[1],0])
    for k in range(steps):
        q=P*.22+[0,0,k*.02];g=np.stack([nt.fbm(q,1.,2,seed=s) for s in(1,2,3)],-1);P=P+dt*(w+g*[1.1,1.1,.5]-np.stack([0*vt,0*vt,vt],-1));o=P[:,2]<z0;P[o,2]+=z1-z0;P[o,:2]=np.stack([rng.uniform(x0,x1,o.sum()),rng.uniform(y0,y1,o.sum())],-1);P[:,0]=x0+(P[:,0]-x0)%(x1-x0);P[:,1]=y0+(P[:,1]-y0)%(y1-y0)
    return P
def main(n=52000,size=(.0028,.0062)):
    rng=np.random.default_rng(12);P=simulate(rng,n);P[:,2]+=T.street_z(np.clip(P[:,1],-26,204));o=np.array(CAM['full']['o']);keep=np.linalg.norm(P-o,axis=1)>1.5;keep&=np.linalg.norm(P-np.array([.2,-1.3,T.street_z(0)+1.3]),axis=1)>.7;P=P[keep]
    F=[flake(rng,i%3!=0) for i in range(9)];V=[];N=[];FF=[];off=0;k=rng.integers(0,9,len(P));s=rng.uniform(*size,len(P))
    for j in range(9):
        i=np.flatnonzero(k==j);f=F[j];q=rng.normal(size=(len(i),4));q/=np.linalg.norm(q,axis=1,keepdims=True);a,b,c,d=q.T;R=np.stack([1-2*(c*c+d*d),2*(b*c-a*d),2*(b*d+a*c),2*(b*c+a*d),1-2*(b*b+d*d),2*(c*d-a*b),2*(b*d-a*c),2*(c*d+a*b),1-2*(b*b+c*c)],-1).reshape(-1,3,3)
        v=np.einsum('nij,vj->nvi',R,f['V'])*s[i][:,None,None]+P[i][:,None];V.append(v.reshape(-1,3));N.append(np.einsum('nij,vj->nvi',R,f['N']).reshape(-1,3));FF.append((f['F'][None].astype(np.int64)+(np.arange(len(i))*len(f['V']))[:,None,None]).reshape(-1,3)+off);off+=v.shape[0]*v.shape[1]
    V=np.concatenate(V).astype(np.float32);FF=np.concatenate(FF).astype(np.uint32);o=O.Out('snowfall');o.mesh('flakes',dict(V=V,N=np.concatenate(N).astype(np.float32),UV=V[:,:2].copy(),F=FF,M=np.zeros(len(FF),np.int32),R=np.full(len(FF),.5,np.float32),mats=['snow_far']));o.save()
if __name__=='__main__': main()

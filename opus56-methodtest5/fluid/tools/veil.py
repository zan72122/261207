"""spray that is too loose for a surface -> volume in 8 time steps over the loop (linear blend in between). veil.py simdir N M out.bin out.json
same particle rule as sim/surf.cpp and tools/drops.py (nr<5, or nr<10 and faster than 1.2 m/s). value = water volume per volume, averaged over about six frames per phase"""
import numpy as np, sys, json, os, zlib
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'../sim')); from peek import load
d,N,M,ob,oj=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],sys.argv[5]; h=.07
lo=np.array([-2.65,-.85,-.10]); n=np.array([80,58,50]); PH=8; G=np.zeros([PH,*n]); W=np.zeros(PH); k0=M//2; tot=0
for k in range(k0,N+k0):
    hd,p,v,a,nr,id=load(f'{d}/f{k:04d}.bin'); c_=(k%N)/N*PH; a_=int(c_)%PH; f_=c_-int(c_); W[a_]+=1-f_; W[(a_+1)%PH]+=f_; m=((nr<5)|((nr<10)&((v*v).sum(1)>1.44)))&((v*v).sum(1)>.16); tot+=m.sum()
    # the particle is smeared over the way it covers in 1/36 s, like the falling surface
    for s in (-.5,0,.5):
        q=(p[m]+v[m]*s/36-lo)/h-.5; i=np.floor(q).astype(int); f=q-i
        for c in range(8):
            o=np.array([c&1,c>>1&1,c>>2]); w=np.prod(np.where(o,f,1-f),1)/3; j=i+o; g=((j>=0)&(j<n)).all(1); u=tuple(j[g].T); np.add.at(G[a_],u,w[g]*(1-f_)); np.add.at(G[(a_+1)%PH],u,w[g]*f_)
D=float(os.environ.get('D','0.018')); G*=.8*D**3/h**3/W[:,None,None,None]
for ax in (1,2,3): # light smoothing: a phase holds about six frames
    G=(np.roll(G,1,ax)+2*G+np.roll(G,-1,ax))/4
mx=float(np.quantile(G[G>0],.999)); q=np.round(np.sqrt(np.clip(G/mx,0,1))*255).astype('u1'); q[q<3]=0
open(ob,'wb').write(zlib.compress(np.concatenate([q[i:i+4].transpose(3,2,1,0).ravel() for i in (0,4)]).tobytes(),9)[2:-4]); json.dump(dict(phases=PH,n=n.tolist(),lo=lo.tolist(),h=h,max=mx),open(oj,'w'))
print('veil',n,'max volume fraction',round(mx,4),'spray particles per frame',int(tot/N),'bytes',os.path.getsize(ob))

import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np;from geolib import *;from body import *;import princess,pose,dress
os.makedirs(dress.CACHE,exist_ok=True)
b=Body(princess.FACE);rot,W,p=pose.build(b);V=b.pose(rot);bo,R=dress.bodice(b,V)
L=dress.loops(bo.F);print('境界',[(len(l),np.round(bo.P[l].mean(0),3),np.round(R[l][:,1].mean(),3)) for l in L[:6]])
w=min(L[:4],key=lambda l:bo.P[l][:,1].mean());waist=dress.smooth_closed(bo.P[w],8)
F=b.G['body'][0];arm=np.zeros(len(b.V))
for n,l in b.w.items():
    if any(k in n for k in ('arm','wrist','finger','meta')): a=np.array(l);arm[a[:,0].astype(int)]+=a[:,1]
F=F[(arm[F]<0.3).all(1)]   # 腕は衝突から外す(手はスカートの外に置く)
q=sys.argv[1] if len(sys.argv)>1 else 'lo';k=dict(nu=260,nv=80,frames=45) if q=='lo' else dict(nu=600,nv=180,frames=80)
Q,G,nu,nv=dress.sim_skirt(waist,V,F,**k);np.savez_compressed(dress.CACHE+f'/skirt_{q}.npz',Q=Q.astype('f4'),F=G,nu=nu,nv=nv);print('保存')

import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from geolib import *;import make_princess,numpy as np
s=SceneW();i=make_princess.build(s,skirt='lo',hair=6000);H=i['hair'];Hm=i['b'].M['head'];hc=Hm[:3,:3]@np.array([0,1.592,.018])+Hm[:3,3]
x=np.abs(H[:,:22,0]-hc[0]).max(1);print('横幅分布',np.percentile(x,[50,80,90,95,99,100]).round(3));b=np.argsort(-x)[:4]
for k in b: print(((H[k,::3]-hc)@Hm[:3,:3]).round(3)[:10].tolist())
from scipy.spatial import cKDTree
P,F=i['skinP'],i['skinF'];N=Mesh(P,F).smooth().N;t=cKDTree(P);k=b[1];q=H[k,::2][:12];d,j=t.query(q)
for a in range(len(q)): print(((q[a]-hc)@Hm[:3,:3]).round(3),'d',d[a].round(4),'near',((P[j[a]]-hc)@Hm[:3,:3]).round(3),'n',(N[j[a]]@Hm[:3,:3]).round(2))

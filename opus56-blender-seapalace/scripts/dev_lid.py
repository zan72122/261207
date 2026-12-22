import numpy as np
d=np.load('cache/body_L2.npz'); co=d['co']; F=d['F']
E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,3]],F[:,[3,0]]]); E=np.sort(E,1); u,c=np.unique(E,axis=0,return_counts=True)
b=u[c==1]; print('boundary edges',len(b)); 
if len(b): bv=co[np.unique(b)]; print(bv.min(0),bv.max(0))
c0=np.array([.0329,-.1219,1.5344])
s=(np.linalg.norm(co-c0,axis=1)<.030); idx=np.where(s)[0]; p=co[idx]-c0
r=np.hypot(p[:,0],p[:,2]); ph=np.degrees(np.arctan2(p[:,2],p[:,0]))%360; R=np.linalg.norm(p,axis=1)
print(len(idx))
for a in range(0,360,30):
    m=np.abs((ph-a+180)%360-180)<4; o=np.argsort(r[m])[:9]
    print(a,' '.join(f'{r[m][k]*1e3:.1f}/{p[m][k,1]*1e3:.1f}/{R[m][k]*1e3:.1f}' for k in o))
print('L0 order check', np.abs(co[:5]).round(4))
print('bbox',co.min(0),co.max(0))

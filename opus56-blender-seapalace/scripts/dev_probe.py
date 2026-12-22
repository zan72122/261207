import numpy as np, princess_face as pf
d=np.load('cache/body_L2.npz'); co=d['co']; F=d['F']
L=pf.lids(co,co); p=co[L]
print('aperture ring',len(L)); 
for q in p[::4]: print((q*1e3).round(1))
# profile silhouette along x=0
m=np.abs(co[:,0])<.0012; s=co[m]; s=s[(s[:,2]>1.38)&(s[:,1]<-.06)]; o=np.argsort(-s[:,2]); s=s[o]
last=9
for q in s:
    if last-q[2]>.004: print('prof z%.1f y%.1f'%(q[2]*1e3,q[1]*1e3)); last=q[2]
print('head top',co[:,2].max(), 'width by z')
for z in np.arange(1.40,1.65,.01):
    k=(np.abs(co[:,2]-z)<.003)&(np.abs(co[:,0])<.12)&(co[:,1]<-.02); 
    if k.any(): print(round(z,3),(np.abs(co[k,0]).max()*1e3).round(1),(co[k,1].min()*1e3).round(1))

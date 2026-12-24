"""GLB の構造を数える。python check.py x.glb"""
import sys, json, struct, numpy as np
from common import *
from collections import Counter
def load(fn):
    b=open(fn,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); d=b[28+n:]; ty={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}; k={'SCALAR':1,'VEC3':3,'VEC4':4}
    def acc(i): a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); c=a['count']*k[a['type']]; return np.frombuffer(d,ty[a['componentType']],c,o).reshape(a['count'],-1)
    p=j['meshes'][0]['primitives'][0]; return j,acc(p['attributes']['POSITION']).astype(float),acc(p['attributes']['NORMAL']).astype(float),acc(p['attributes']['COLOR_0'])[:,:3]/65535.,acc(p['indices']).reshape(-1,3).astype(np.int64),len(b)
if __name__=='__main__':
    j,V,N,C,T,size=load(sys.argv[1]); 
    print('nodes',len(j['nodes']),'meshes',len(j['meshes']),'primitives',sum(len(m['primitives']) for m in j['meshes']),'images',len(j.get('images',[])),'tris',len(T),'verts',len(V),'MB',round(size/1e6,2))
    e=np.concatenate([T[:,[i,(i+1)%3]] for i in range(3)]); _,c=np.unique(np.sort(e,1),axis=0,return_counts=True); print('edges shared by n faces',Counter(c.tolist()),'dup verts',len(V)-len(np.unique(V.round(7),axis=0)))
    nc,l=components(T,len(V)); print('components',nc)
    for i in range(nc):
        m=l==i; p=V[m]
        if nc>1 and i<12: print('   ',m.sum(),p.min(0).round(4),p.max(0).round(4))
    a=np.linalg.norm(np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]),axis=1)/2; print('volume L',(np.cross(V[T[:,0]],V[T[:,1]])*V[T[:,2]]).sum()/6*1000,'zero-area',(a<1e-12).sum(),'bbox',V.min(0).round(3),V.max(0).round(3))
    from scipy.spatial import cKDTree
    d,_=cKDTree(V).query(V*[-1,1,1]); print('mirror distance mm: mean',(d.mean()*1000).round(3),'95%',(np.percentile(d,95)*1000).round(3),'max',(d.max()*1000).round(2))
    s=np.round(srgb(C)*255); print('color: white',(s.min(1)>=255).sum(),'black',(s.max(1)<=0).sum(),'gray',((s[:,0]==s[:,1])&(s[:,1]==s[:,2])).sum())

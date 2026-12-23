"""帆船の置き場所を光線で決める: 主カメラから、船体・帆柱・水面の映り込み(と背後の物)が町の屋根越しに抜ける割合を格子で数える"""
import sys,os;H=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(H));sys.path[:0]=[R,H]
import numpy as np, mitsuba as mi;mi.set_variant('llvm_ad_spectral')
from core import assemble as AS, cameras as C, out as O
import layout as Y
s=AS.Asm(['town','street','farshore'],ground_on=True,fine=False,lights=False,water=False).scene
o=np.array(C.CAM['full']['o'],float);p=O.load('harbor')['protos']['ship1'];V=np.asarray((p['mesh'] if 'mesh' in p else p)['V'])
r=np.random.default_rng(1);hull=V[(V[:,2]>.2)&(V[:,2]<5.5)&(np.abs(V[:,1])>1.5)];hull=hull[r.choice(len(hull),160)];mast=V[(V[:,2]>9)&(np.abs(V[:,1])<9)];mast=mast[r.choice(len(mast),160)]
def cast(P,far=False):
    P=np.asarray(P,float).reshape(-1,3);d=P-o;L=np.linalg.norm(d,axis=1,keepdims=True);d/=L;ray=mi.Ray3f(mi.Point3f(*[mi.Float(np.full(len(P),v,np.float32)) for v in o]),mi.Vector3f(*[mi.Float(d[:,k].astype(np.float32)) for k in range(3)]))
    if far: si=s.ray_intersect(ray);t=np.array(si.t);return o+d*np.where(np.isfinite(t),t,1e5)[:,None]
    ray.maxt=mi.Float((L[:,0]*.9995).astype(np.float32));return ~np.array(s.ray_test(ray))
def pose(P,x,y,h): a=np.radians(h);c,q=np.cos(a),np.sin(a);return np.stack([x+P[:,0]*c-P[:,1]*q,y+P[:,0]*q+P[:,1]*c,P[:,2]],-1)
def refl(P): t=o[2]/(o[2]+P[:,2]);Q=o+(P*[1,1,-1]-o)*t[:,None];Q[:,2]=.05;return Q
def score(x,y,h):
    a=pose(hull,x,y,h);b=pose(mast,x,y,h);return np.concatenate([a,refl(a),refl(b),b])
if __name__=='__main__' and '--now' in sys.argv:   # 決めた位置の検算(他区画の最新の pkl に対して)
    for nm,K in(('三本マスト船',Y.SHIP1),):
        v=cast(score(*K)).reshape(4,160).mean(1);b=pose(np.array([[27.,0,6],[-21,0,5]]),*K);az=[round(float(np.degrees(np.arctan2(q[0]-o[0],q[1]-o[1]))),1) for q in b];print(nm,K,'方位(船首,船尾)',az,'船体%.2f 映り%.2f 帆柱映り%.2f 帆柱%.2f'%tuple(v))
elif __name__=='__main__':
    occ=[];D=O.load('farshore')
    for k,I in D['inst'].items():
        if k.startswith('lighthouse') or k.startswith('harbor'):
            q=D['protos'][k];W=np.asarray((q['mesh'] if 'mesh' in q else q)['V']);W=W[::max(1,len(W)//3000)]
            for M,_,_ in I: G_=W@M[:3,:3].T+M[:3,3];occ.append(G_[(G_[:,2]>-.5)&(G_[:,2]<10)][:,:2])
    from scipy.spatial import cKDTree;T_=cKDTree(np.concatenate(occ));out=[]
    X=[(x,y,h) for y in range(384,452,4) for x in np.arange(-134,-98,2.) for h in(230,235,240,245,250,-25,-30,-35,-40,-45,-50,-55)]
    keep=[]
    for x,y,h in X:
        a=np.radians(h);u=np.array([np.cos(a),np.sin(a)]);c=[np.array([x,y])+u*t for t in(-16,-8,0,8,16,24)]
        if T_.query(c)[0].min()>6: keep.append((x,y,h))
    print('候補',len(X),'→衝突なし',len(keep));B=np.concatenate([score(*k) for k in keep]);v=np.concatenate([cast(B[i:i+400000]) for i in range(0,len(B),400000)]).reshape(len(keep),4,160).mean(2)
    np.savez(R+'/wip/harbor/sight.npz',keep=np.array(keep),v=v);sc=v[:,0]*2+v[:,1]*1.5+v[:,2]*.7+v[:,3]*.8
    for i in np.argsort(-sc)[:60:2]: x,y,h=keep[i];az=np.degrees(np.arctan2(x-o[0],y-o[1]));print(keep[i],'方位%.1f'%az,'船体%.2f 映り%.2f 帆柱映り%.2f 帆柱%.2f'%tuple(v[i]))

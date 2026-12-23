"""主カメラ・中景カメラから、湾のどこ(z=1,5m)が町の屋根越しに見えるかの地図"""
import sys,os;H=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(H));sys.path[:0]=[R,H]
import numpy as np, mitsuba as mi;mi.set_variant('llvm_ad_spectral')
from core import assemble as AS, cameras as C
import drjit as dr
s=AS.Asm(['town','street','farshore'],ground_on=True,fine=False,lights=False,water=False);out={}
xs=np.arange(-260,180,4.);ys=np.arange(206,740,6.);X,Yy=np.meshgrid(xs,ys)
for cam in('full','mid','far'):
    c=C.CAM[cam];o=np.array(c['o'],float)
    for z in(1.,5.,12.):
        P=np.stack([X.ravel(),Yy.ravel(),np.full(X.size,z)],-1);d=P-o;q=C.project(P,cam);infr=(q[:,0]>0)&(q[:,0]<3840)&(q[:,1]>0)&(q[:,1]<2160)&(q[:,2]>0)
        ray=mi.Ray3f(mi.Point3f(*[mi.Float(np.full(len(P),v,np.float32)) for v in o]),mi.Vector3f(*[mi.Float(d[:,k].astype(np.float32)) for k in range(3)]));ray.maxt=mi.Float(.999);h=np.array(s.scene.ray_test(ray));out[f'{cam}_{int(z)}']=((~h)&infr).reshape(X.shape)
np.savez(R+'/wip/harbor/vis.npz',xs=xs,ys=ys,**out)
for k in('full_1','full_5','mid_1','far_1'):
    v=out[k];print(k,'x',xs[0],'..',xs[-1]);
    for j in range(len(ys)-1,-1,-3): print(f'{ys[j]:4.0f} '+''.join('#' if v[j,i] else '.' for i in range(0,len(xs),1)))

"""仕上げ：すき間のやわらかい影（まわりがどれだけ開けているか）を、頂点色に薄く焼き込む。
Tポーズから動かしても不自然にならないよう、届く距離は 4.5 cm まで、濃さは控えめ、顔はさらに薄く。片側だけ計算して鏡写しにする"""
import numpy as np
from common import *
def openness(V,T,N,rays=40,far=.045):
    import bpy; from mathutils.bvhtree import BVHTree
    tr=BVHTree.FromPolygons(V.tolist(),T.tolist(),all_triangles=True); k=np.arange(rays)+.5; z=np.sqrt(1-k/rays); r=np.sqrt(k/rays); a=k*2.399963; D=np.stack([r*np.cos(a),r*np.sin(a),z],-1)
    gn=vnormals(V,T); n=norm(N+gn); x=norm(np.cross(n,np.where(np.abs(n[:,1:2])<.9,[[0,1.,0]],[[1.,0,0]]))); y=np.cross(n,x); o=np.ones(len(V)); half=np.nonzero(V[:,0]>=0)[0]; cast=tr.ray_cast
    for i in half.tolist():
        W=(D[:,:1]*x[i]+D[:,1:2]*y[i]+D[:,2:]*n[i]).tolist(); p=(V[i]+gn[i]*2.5e-4+n[i]*1e-4).tolist(); s=0.
        for w in W:
            h=cast(p,w,far)[3]
            if h is not None: s+=1-h/far
        o[i]=1-s/rays
    return o,half
def apply(V,T,C,N):
    from scipy.spatial import cKDTree
    import head
    o,half=openness(V,T,N); neg=np.nonzero(V[:,0]<0)[0]; o[neg]=o[half][cKDTree(V[half]).query(V[neg]*[-1,1,1])[1]]; A=lap(T,len(V))
    for _ in range(2): o=.5*o+.5*(A@o)
    g=vnormals(V,T); k=smooth(.70,.30,(N*g).sum(1))[:,None]; N=norm(N*(1-k)+g*k); print('  形に合わせ直した陰影の向き',int((k>.5).sum()))      # 間引きで形とずれた向きだけを、いまの形に合わせる
    d=np.clip(1-o-.10,0,1); face=np.clip(head.importance(V)-.60,0,1)*(V[:,2]>.05)*(V[:,1]>1.0); lab=to_oklab(C); skin=(lab[:,0]>.70)&(lab[:,1]>.015)&(lab[:,2]>.015)&(V[:,2]>.045)&(V[:,1]>1.03)&(V[:,1]<1.17)&(np.abs(V[:,0])<.075); face=np.maximum(face,.8*skin); d=d*(1-.75*face); k=np.clip(1-.36*d,.55,1)[:,None]; lab=lab*np.array([1,0,0])*k+lab*np.array([0,1,1])*(1-.10*d[:,None]); lab[:,2]-=.012*d; lab[:,0]=np.maximum(lab[:,0],.205); ch=np.hypot(lab[:,1],lab[:,2]); q=ch<.016; lab[q,1:]=np.where(ch[q,None]>.002,lab[q,1:]/np.maximum(ch[q,None],1e-9),[[.6,.8]])*.016;      # 黒に近い色と灰色に近い色を、色みのある暗さへ
    print('  影',d.mean().round(3),'最大',d.max().round(2)); return V,T,from_oklab(lab),N

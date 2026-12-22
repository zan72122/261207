# 工程1：プリンセスの土台。hm08 基本メッシュ＋変形ターゲット（CC0データを自前ローダーで読む）→ 顔立ちの調整 → assets/body_rest.blend
from mhlib import *
from face_spec import MACRO, DETAIL, sculpt

reset()
V, F, G = shape(MACRO, DETAIL)
ob = mesh_ob('Body', V, F)
for k, ix in G.items():
    ob.vertex_groups.new(name=k).add(ix.tolist(), 1.0, 'REPLACE')
ED = np.array([tuple(e.vertices) for e in ob.data.edges])
isb = np.zeros(len(V), bool); isb[G['body']] = True
G['_faces'] = [f for f in F if isb[f].all()]
V = sculpt(V, G, ED)
V[:, 2] -= V[G['body'], 2].min()
ob.data.vertices.foreach_set('co', V.astype(np.float32).ravel())
ob.data.update()
np.savez(os.path.join(ASSETS, 'body_groups.npz'), **{k: v for k, v in G.items() if k != '_faces'})
print('height', V[G['body'], 2].max(), 'eyeL', V[G['helper-l-eye']].mean(0), 'eyeR', V[G['helper-r-eye']].mean(0))
save(os.path.join(ASSETS, 'body_rest.blend'))

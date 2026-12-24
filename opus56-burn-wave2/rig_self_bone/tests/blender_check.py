"""別のソフト（Blender）で読み込み、骨・動きの数と、動かした形が three.js と同じ式の結果と一致することを確かめる"""
import bpy; from verify import *
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=fn,merge_vertices=False); sc=bpy.context.scene; me=next(o for o in sc.objects if o.type=='MESH' and len(o.data.vertices)>1000); ao=next(o for o in sc.objects if o.type=='ARMATURE'); print('Blender',bpy.app.version_string,'骨',len(ao.data.bones),'動き',[(a.name,[round(float(x),1) for x in a.frame_range]) for a in bpy.data.actions],'頂点',len(me.data.vertices))
fps=sc.render.fps/sc.render.fps_base
for a in j['animations']:
    ac=next(x for x in bpy.data.actions if x.name.startswith(a['name'])); ad=ao.animation_data or ao.animation_data_create()
    for t in ad.nla_tracks: t.mute=True
    ad.action=ac
    if getattr(ac,'slots',None): ad.action_slot=ac.slots[0]
    tr=tracks(a)
    for t in(.3,.9):
        f=t*fps; sc.frame_set(int(f),subframe=f-int(f)); dg=bpy.context.evaluated_depsgraph_get(); e=me.evaluated_get(dg); q=np.empty(len(V)*3,np.float32); e.data.vertices.foreach_get('co',q); q=q.reshape(-1,3); M=np.array(e.matrix_world); q=q@M[:3,:3].T+M[:3,3]; q=np.stack([q[:,0],q[:,2],-q[:,1]],1); P=deform(pose(tr,t)); print(a['name'],t,'秒 形のずれ 最大',round(float(np.linalg.norm(q-P,axis=1).max()*1000),4),'mm')

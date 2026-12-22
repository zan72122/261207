"""Export the realistic female base mesh at multires level 2 and render orthographic face charts with a mm grid."""
import bpy
from sealib import *
reset(); setup_cycles(900,1000,24)
p=ROOT+'/ext/hbm/human-base-meshes-bundle-v1.4.1/human_base_meshes_bundle.blend'
with bpy.data.libraries.load(p) as (a,b): b.objects=[n for n in a.objects if n.startswith('GEO-body_female_realistic')]
for o in b.objects: bpy.context.scene.collection.objects.link(o)
body=bpy.data.objects['GEO-body_female_realistic']
md=body.modifiers[0]
for lv in (2,3):
    md.levels=lv; md.render_levels=lv
    dg=bpy.context.evaluated_depsgraph_get(); dg.update()
    me=body.evaluated_get(dg).to_mesh()
    co=get_co(me); F=np.empty(len(me.loops),np.int32); me.loops.foreach_get('vertex_index',F)
    ls=np.empty(len(me.polygons),np.int32); me.polygons.foreach_get('loop_total',ls); print(lv,len(co),set(ls))
    uv=np.empty(len(me.loops)*2,np.float32); me.uv_layers[0].data.foreach_get('uv',uv)
    np.savez_compressed(CACHE+f'/body_L{lv}.npz',co=co,F=F.reshape(-1,4),uv=uv.reshape(-1,2))
md.levels=2
for s in 'LR':
    e=bpy.data.objects[f'GEO-body_female_realistic.eye.{s}']; w=get_co(e.data); M=np.array(e.matrix_world); w=w@M[:3,:3].T+M[:3,3]
    print(s,w.min(0),w.max(0),w.mean(0)); 

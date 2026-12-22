import bpy, sys
from sealib import *
reset(); setup_cycles(1400,1000,24)
p=ROOT+'/ext/hbm/human-base-meshes-bundle-v1.4.1/human_base_meshes_bundle.blend'
names=['GEO-body_female_realistic','GEO-body_female_stylized','GEO-head_animation_realistic','GEO-head_stylized']
with bpy.data.libraries.load(p) as (a,b): b.objects=[n for n in a.objects if any(n.startswith(k) for k in names)]
m,n=material('clay'); n.out(n('ShaderNodeBsdfPrincipled',Base_Color=ok(.75,.05,50),Roughness=.5))
xs={names[0]:0,names[1]:1.0,names[2]:0,names[3]:.5}
for o in b.objects:
    bpy.context.scene.collection.objects.link(o)
    o.data.materials.clear(); o.data.materials.append(m)
    for md in o.modifiers:
        if md.type=='MULTIRES': md.levels=min(2,md.total_levels); md.render_levels=min(2,md.total_levels); print(o.name,'multires',md.total_levels)
for o in b.objects:
    if not o.parent: 
        k=[k for k in names if o.name.startswith(k)][0]; o.location=(xs[k], 0 if 'body' in k else 5, 0 if 'body' in k else 0); print(o.name,o.location, [tuple(round(x,3) for x in v) for v in (o.bound_box[0],o.bound_box[6])])
studio((0.5,0,1.4),1.2)
c=camera('c',(0.5,-4,1.3),(0.5,0,0.9),50); bpy.context.scene.camera=c
render(ROOT+'/cache/hbm_bodies.png')
for i,(x,nm) in enumerate([(0,'real'),(1,'styl')]):
    c=camera('f%d'%i,(x+.35,-.8,1.55),(x,0,1.5),60); bpy.context.scene.camera=c
    render(ROOT+f'/cache/hbm_face_{nm}.png',700,800)

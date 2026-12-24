"""姫の姿勢の確認描画（部屋の灯りだけ）。 python -m princess.preview <書き出し名> <出力> [front|side|face|handl|handr ...]"""
import bpy, sys, json, numpy as np, math
from core.paths import cache
from mathutils import Vector
d=cache(sys.argv[1]); out=sys.argv[2]; views=sys.argv[3:] or ['front']
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
Y=lambda p: np.stack([p[...,0],-p[...,2],p[...,1]],-1)  # Y上 -> Z上（前は -Y）
def mesh(n,P,F,C=None):
    me=bpy.data.meshes.new(n); P=Y(P); k=F.shape[1]; me.vertices.add(len(P)); me.vertices.foreach_set('co',P.astype('f4').ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.astype('i4').ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,F.size,k,dtype='i4')); me.update(); me.validate(); me.shade_smooth()
    if C is not None: a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([C,np.ones((len(C),1))],1).astype('f4').ravel())
    o=bpy.data.objects.new(n,me); sc.collection.objects.link(o); return o
def mat(n,attr=True,rgb=(.5,.4,.35)):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.45
    if attr: a=m.node_tree.nodes.new('ShaderNodeVertexColor'); a.layer_name='Col'; m.node_tree.links.new(a.outputs[0],b.inputs[0])
    else: b.inputs[0].default_value=(*rgb,1)
    return m
L=lambda n: np.load(f'{d}/{n}.npy')
b=mesh('body',L('body_P'),L('body_F')); b.data.materials.append(mat('b',False)); s=mesh('skin',L('skin0_P'),L('skin0_F'),L('skin0_C')); s.data.materials.append(mat('s'))
J=json.load(open(d+'/manifest.json'))
for e in J['eyes']:
    bpy.ops.mesh.primitive_uv_sphere_add(radius=J['eyeR'],location=Y(np.array(e['c'])),segments=48,ring_count=24); o=bpy.context.object; o.data.materials.append(mat('e',False,(.75,.73,.7)))
    p=np.array(e['c'])+np.array(e['a'])*J['eyeR']*.72; bpy.ops.mesh.primitive_uv_sphere_add(radius=J['eyeR']*.62,location=Y(p),segments=48,ring_count=24); bpy.context.object.data.materials.append(mat('i',False,(.05,.08,.12)))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.42,.5,.68,1)
sun=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN')); sun.data.energy=3; sun.data.angle=.1; sun.rotation_euler=(math.radians(55),0,math.radians(35)); sc.collection.objects.link(sun)
V={'front':((0,1.0,3.4),(0,.88,0),30),'side':((3.2,1.0,.6),(0,.88,0),32),'q':((1.6,1.25,2.9),(0,.9,0),32),'back':((-1.5,1.3,-3),(0,.9,0),32)}
hd=np.array(J['head']); ey=(np.array(J['eyes'][0]['c'])+np.array(J['eyes'][1]['c']))/2; ax=np.array(J['eyes'][0]['a'])
V['face']=(ey+ax*1.1+np.array([.25,.05,0]),ey+np.array([0,-.02,0]),17); V['face0']=(ey+ax*1.2,ey+np.array([0,-.02,0]),17)
for k,s2 in (('handl','.L'),('handr','.R')): c=np.array(J['finger3-1'+s2]); V[k]=(c+np.array([.45 if k=='handl' else -.45,.12,.55]),c,18)
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam
sc.render.engine='CYCLES'; sc.cycles.samples=24; sc.cycles.use_denoising=True; sc.render.resolution_x=420; sc.render.resolution_y=640; sc.view_settings.view_transform='AgX'
for v in views:
    p,a,f=V[v]; p,a=Vector(Y(np.array(p,float))),Vector(Y(np.array(a,float))); cam.location=p; cam.rotation_euler=(a-p).to_track_quat('-Z','Y').to_euler(); cam.data.angle=math.radians(f*640/420 if False else f); sc.render.filepath=f'{out}_{v}.png'; bpy.ops.render.render(write_still=True)
from PIL import Image
ims=[Image.open(f'{out}_{v}.png').convert('RGB') for v in views]; sh=Image.new('RGB',(420*len(ims),640)); [sh.paste(i,(k*420,0)) for k,i in enumerate(ims)]; sh.save(out+'.jpg',quality=90)

"""GLB を Blender（Cycles・CPU）で撮る。使い方: python render.py in.glb out_dir 画角名,画角名 [--w 900 --h 1200 --spp 48]"""
import bpy, sys, math, argparse, mathutils
from pathlib import Path
a=argparse.ArgumentParser(); a.add_argument('glb');a.add_argument('out');a.add_argument('views');a.add_argument('--w',type=int,default=900);a.add_argument('--h',type=int,default=1200);a.add_argument('--spp',type=int,default=32);a.add_argument('--prefix',default='');a.add_argument('--flat',action='store_true');a.add_argument('--clay',action='store_true');a.add_argument('--fast',action='store_true');a=a.parse_args()
# 画角: 名前 -> (注視点 xyz, 方位°(0=正面,90=本人の左側), 仰角°, 縦の写る範囲 m)   座標は glTF（Y 上）
V=dict(front=((0,.64,0),0,2,1.42),side=((0,.64,0),90,2,1.42),back=((0,.64,0),180,2,1.42),q34=((0,.64,0),35,6,1.42),qback=((0,.64,0),145,8,1.42),
  face=((0,1.09,.02),0,0,.34),face34=((0,1.09,.02),35,2,.34),faceside=((0,1.09,.0),90,2,.34),headq=((0,1.07,-.01),135,10,.42),headback=((0,1.06,0),180,6,.42),headtop=((0,1.10,0),0,50,.36),
  bust=((0,.92,0),0,0,.55),skirt=((0,.56,0),0,0,.55),legs=((0,.22,0),20,4,.52),under=((0,.36,0),12,-32,.62),hand=((.50,.90,0),25,28,.30),handtop=((.47,.90,0),0,80,.34),handfront=((.47,.90,0),0,0,.30),
  eye=((.0,1.075,.1),0,0,.10),mouth=((0,1.035,.1),0,0,.08),shoulder=((.14,.93,0),30,20,.34),waist=((0,.76,0),0,0,.30),feet=((0,.07,.03),30,18,.30),tiara=((0,1.20,.0),0,8,.22),top=((0,.9,0),0,88,1.35),shr=((-.10,1.0,0),-15,8,.46),shrb=((-.10,1.0,0),200,12,.46),hemb=((0,.45,0),180,-5,.60))
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=a.glb); sc=bpy.context.scene
for o in [o for o in sc.objects if o.type=='MESH']:
    for m in o.data.materials:
        nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
        if a.clay: 
            for l in list(b.inputs['Base Color'].links): nt.links.remove(l)
            b.inputs['Base Color'].default_value=(.55,.42,.36,1)
        else:
            v=nt.nodes.new('ShaderNodeVertexColor'); v.layer_name=o.data.color_attributes[0].name; nt.links.new(v.outputs[0],b.inputs['Base Color'])
        b.inputs['Roughness'].default_value=.55
def sun(az,el,s,c,ang):
    l=bpy.data.lights.new('s','SUN');l.energy=s;l.color=c;l.angle=math.radians(ang);o=bpy.data.objects.new('s',l);sc.collection.objects.link(o)
    d=mathutils.Vector((math.sin(math.radians(az))*math.cos(math.radians(el)),-math.cos(math.radians(az))*math.cos(math.radians(el)),math.sin(math.radians(el))));o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return o
rig=[(sun(-38,38,3.0,(1,.86,.70),12),-38),(sun(55,20,.9,(.62,.72,1),30),55),(sun(165,35,1.6,(1,.80,.66),12),165)]
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];bg.inputs[1].default_value=.62
tc=nt.nodes.new('ShaderNodeTexCoord');sx=nt.nodes.new('ShaderNodeSeparateXYZ');mr=nt.nodes.new('ShaderNodeValToRGB');mr.color_ramp.elements[0].position=.35;mr.color_ramp.elements[0].color=(.56,.46,.50,1);mr.color_ramp.elements[1].position=.75;mr.color_ramp.elements[1].color=(.50,.62,.92,1)
ma=nt.nodes.new('ShaderNodeMath');ma.operation='MULTIPLY_ADD';ma.inputs[1].default_value=.5;ma.inputs[2].default_value=.5;nt.links.new(tc.outputs['Generated'],sx.inputs[0]);nt.links.new(sx.outputs[2],ma.inputs[0]);nt.links.new(ma.outputs[0],mr.inputs[0])
# カメラに直接見える背景だけは落ち着いた青紫にする
lp=nt.nodes.new('ShaderNodeLightPath');mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';nt.links.new(lp.outputs['Is Camera Ray'],mx.inputs[0]);nt.links.new(mr.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=(.36,.37,.56,1);nt.links.new(mx.outputs[2],bg.inputs[0])
r=sc.render;r.engine='CYCLES';sc.cycles.samples=a.spp;sc.cycles.use_denoising=True;sc.cycles.max_bounces=2 if a.fast else 5;sc.cycles.use_adaptive_sampling=True;sc.cycles.adaptive_threshold=.1 if a.fast else .03;r.resolution_x=a.w;r.resolution_y=a.h;r.threads_mode='AUTO';sc.view_settings.view_transform='Standard';sc.view_settings.exposure=-.15;r.use_persistent_data=True
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
# 床は影を受けるだけの大きな円板
bpy.ops.mesh.primitive_circle_add(vertices=96,radius=6,fill_type='NGON',location=(0,0,-.0005));g=bpy.context.object;gm=bpy.data.materials.new('g');gm.use_nodes=True;gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.50,.50,.70,1);gm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.9;g.data.materials.append(gm)
for q in list(a.views.split(',')):                              # 自由な画角: 名前=x:y:z:方位:仰角:縦幅
    if '=' in q: n_,p=q.split('=');p=[float(x) for x in p.split(':')];V[n_]=(tuple(p[:3]),p[3],p[4],p[5]);a.views=a.views.replace(q,n_)
names=list(V) if a.views=='all' else a.views.split(',')
for n in names:
    t,az,el,hh=V[n]; t=mathutils.Vector((t[0],-t[2],t[1])); f=math.radians(18 if hh>.5 else 14); d=hh/2/math.tan(f/2); cam.sensor_fit='VERTICAL';cam.angle=f;cam.clip_start=.01
    A,E=math.radians(az),math.radians(el); v=mathutils.Vector((math.sin(A)*math.cos(E),-math.cos(A)*math.cos(E),math.sin(E))); co.location=t+v*d; co.rotation_euler=v.to_track_quat('Z','Y').to_euler()
    g.hide_render=(el<-5)
    for o,az0 in rig:                                           # 照明はカメラに付いて回る（どの向きでも同じ見え方で比べるため）
        el0={-38:38,55:20,165:35}[az0]; B=math.radians(az+az0); e=math.radians(el0); dd=mathutils.Vector((math.sin(B)*math.cos(e),-math.cos(B)*math.cos(e),math.sin(e))); o.rotation_euler=dd.to_track_quat('Z','Y').to_euler()
    r.filepath=str(Path(a.out)/f'{a.prefix}{n}.png'); bpy.ops.render.render(write_still=True)

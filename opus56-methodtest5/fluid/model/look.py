"""Cycles preview of numpy meshes (sculpting aid)"""
import bpy, numpy as np, math
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=24; s.cycles.use_denoising=True; s.cycles.max_bounces=4; s.view_settings.view_transform='AgX'; s.render.threads_mode='AUTO'; w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.65,.8,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55; return s
def mat(name,col,rough=.5,sss=0,vc=False,metal=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.012,.004,.002); b.inputs['Subsurface Scale'].default_value=1
    if vc: a=m.node_tree.nodes.new('ShaderNodeVertexColor'); a.layer_name='Col'; m.node_tree.links.new(a.outputs[0],b.inputs['Base Color'])
    return m
def add(name,v,f,m,col=None,smooth=True,sub=0):
    me=bpy.data.meshes.new(name); me.from_pydata(np.asarray(v).tolist(),[],[list(map(int,q)) for q in f]); me.update()
    if col is not None: a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([col,np.ones((len(col),1))],1).astype('f4').ravel())
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if sub: q=o.modifiers.new('s','SUBSURF'); q.levels=q.render_levels=sub
    return o
def light(d,e,col=(1,.93,.82),ang=6):
    l=bpy.data.lights.new('sun','SUN'); l.energy=e; l.color=col; l.angle=math.radians(ang); o=bpy.data.objects.new('sun',l); bpy.context.collection.objects.link(o); from mathutils import Vector; o.rotation_euler=Vector(d).to_track_quat('Z','Y').to_euler()
def shot(path,eye,tgt,fov,w,h,spp=24):
    from mathutils import Vector; s=bpy.context.scene; c=bpy.data.cameras.new('c'); c.angle=math.radians(fov); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=eye; o.rotation_euler=(Vector(eye)-Vector(tgt)).to_track_quat('Z','Y').to_euler(); s.camera=o; s.render.resolution_x=w; s.render.resolution_y=h; s.cycles.samples=spp; s.render.filepath=path; s.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True)

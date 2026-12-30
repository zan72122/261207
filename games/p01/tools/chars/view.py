"""造形の確認用レンダリング。python view.py <out.png> [views]"""
import sys, os, pickle; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy, princess as P
from mathutils import Vector
out = sys.argv[1]; views = sys.argv[2].split(','); morph = [float(x) for x in (sys.argv[3].split(',') if len(sys.argv) > 3 else '0,1,.3'.split(','))]
D = P.build(); pickle.dump(D, open(out+'.pkl', 'wb')); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 32; sc.cycles.use_denoising = True
def mat(n, rough, sss=0, metal=0):
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; nt.links.new(a.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.8, .3, .2)
    return m
MM = dict(head=mat('s', .5, .3), hair=mat('h', .35), dress=mat('d', .55), jewel=mat('j', .2), eyes=mat('e', .1), o=mat('o', .4))
for k, d in D.items():
    V = d['V'].copy(); C = d['C'].copy()
    if 'M' in d: V = V+sum(m*d['M'][i] for i, m in enumerate(morph))
    if k == 'eyes': r = np.hypot(d['U'][:, 0], d['U'][:, 1]); C[:, :3] = np.where((r < .25)[:, None], P.ok(.15, .03, 250), np.where((r < .60)[:, None], P.ok(.62, .10, 205), P.ok(.95, .01, 90)))
    me = bpy.data.meshes.new(k); me.from_pydata(np.stack([V[:, 0], -V[:, 2], V[:, 1]], -1).tolist(), [], d['T'].tolist()); ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); C[:, 3] = 1; ca.data.foreach_set('color', C.astype(np.float32).ravel()); me.polygons.foreach_set('use_smooth', [True]*len(d['T'])); N = d['N']; me.normals_split_custom_set_from_vertices(np.stack([N[:, 0], -N[:, 2], N[:, 1]], -1).tolist()); me.materials.append(MM.get(k, MM['head'] if k in ('body', 'handL', 'handR') else MM['o'])); sc.collection.objects.link(bpy.data.objects.new(k, me))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.45, .62, .68, 1); bg.inputs[1].default_value = .9
for d, e, c in (((.5, .7, .9), 2.6, (1, .95, .86)), ((-.8, .3, -.8), 1.6, (.7, .9, 1))): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = c; l.angle = .2; o = bpy.data.objects.new('s', l); o.rotation_euler = Vector((d[0], -d[2], d[1])).to_track_quat('Z', 'Y').to_euler(); sc.collection.objects.link(o)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; sc.view_settings.view_transform = 'AgX'
VW = dict(face=((3, 1, 66), (0, 1, 0), 55, 700, 700), f34=((38, 3, 52), (0, 1, 0), 55, 700, 700), side=((62, 2, 4), (0, 0, -2), 60, 700, 700), full=((40, -30, 230), (0, -46, 0), 50, 560, 900), back=((-60, -20, -230), (0, -46, 0), 50, 560, 900), hand=((60, -42, 40), (20, -46, 2), 90, 500, 500), eye=((8, 0, 34), (3, -1, 6), 70, 700, 500))
for v in views: p, t, f, x, y = VW[v]; g = lambda q: Vector((q[0], -q[2], q[1])); co.location = g(p); co.rotation_euler = (g(t)-g(p)).to_track_quat('-Z', 'Y').to_euler(); cam.lens = f; cam.clip_end = 5000; sc.render.resolution_x = x; sc.render.resolution_y = y; sc.render.filepath = f'{out}_{v}.png'; bpy.ops.render.render(write_still=True)

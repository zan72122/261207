# 共通：カメラ、材質、基本形
import bpy, math, random
from mathutils import Vector, Matrix

PITCH = math.radians(42.0); VFOV = math.radians(33.0); CZ = 9.62; CY = -9.1; ASPECT = 1.43

def reset(res, samples, transparent=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
    sc.cycles.samples = samples; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.02
    sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.max_bounces = 7; sc.cycles.diffuse_bounces = 4; sc.cycles.glossy_bounces = 3; sc.cycles.transmission_bounces = 4
    sc.cycles.sample_clamp_indirect = 4.0; sc.cycles.caustics_reflective = False; sc.cycles.caustics_refractive = False
    sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = 100
    sc.render.film_transparent = transparent
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '16'
    w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True
    return sc

def camera(sc):
    cd = bpy.data.cameras.new('cam'); ob = bpy.data.objects.new('cam', cd); sc.collection.objects.link(ob)
    ob.location = (0, CY, CZ); ob.rotation_euler = (math.pi / 2 - PITCH, 0, 0)
    cd.sensor_fit = 'VERTICAL'; cd.angle_y = VFOV; sc.camera = ob
    return ob

def hexc(h):
    h = h.lstrip('#'); v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4) for c in v) + (1,)

class N:
    """ノードを短く書くための道具"""
    def __init__(s, mat): s.t = mat.node_tree; s.n = s.t.nodes; s.l = s.t.links
    def new(s, typ, **kw):
        nd = s.n.new(typ)
        for k, v in kw.items():
            if k.startswith('i_'):
                key = k[2:]; key = int(key) if key.isdigit() else key.replace('__', ' ')
                s.set(nd.inputs[key], v)
            else: setattr(nd, k, v)
        return nd
    def set(s, sock, v):
        if hasattr(v, 'is_output') or isinstance(v, bpy.types.NodeSocket): s.l.new(v, sock)
        else: sock.default_value = v
    def ramp(s, fac, stops, interp='LINEAR'):
        r = s.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = interp; e = r.color_ramp.elements
        while len(e) < len(stops): e.new(0.5)
        for k, (p, c) in enumerate(stops): e[k].position = p; e[k].color = c
        s.l.new(fac, r.inputs[0]); return r.outputs[0]
    def mix(s, fac, a, b, mode='MIX'):
        m = s.new('ShaderNodeMix', data_type='RGBA', blend_type=mode)
        s.set(m.inputs[0], fac); s.set(m.inputs[6], a); s.set(m.inputs[7], b); return m.outputs[2]
    def math(s, op, a, b=0.0, c=0.0):
        m = s.new('ShaderNodeMath', operation=op); s.set(m.inputs[0], a); s.set(m.inputs[1], b)
        if op in ('MULTIPLY_ADD', 'SMOOTH_MIN'): s.set(m.inputs[2], c)
        return m.outputs[0]

def mat(name, color=(.8, .8, .8, 1), rough=.5, spec=.5, sss=0, sssr=(1, .4, .2), sscale=.05, coat=0, metal=0, trans=0, ior=1.45, sheen=0, emit=None, estr=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = color; b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Specular IOR Level'].default_value = spec; b.inputs['Subsurface Weight'].default_value = sss
    b.inputs['Subsurface Radius'].default_value = sssr; b.inputs['Subsurface Scale'].default_value = sscale
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .08
    b.inputs['Transmission Weight'].default_value = trans; b.inputs['IOR'].default_value = ior; b.inputs['Sheen Weight'].default_value = sheen
    if emit: b.inputs['Emission Color'].default_value = emit; b.inputs['Emission Strength'].default_value = estr
    return m
def bsdf(m): return m.node_tree.nodes['Principled BSDF']

def obj(name, me, m=None, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), smooth=True):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.rotation_euler = rot; o.scale = scale
    if m: me.materials.clear(); me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o

def box(name, size, loc, m, bev=.03, seg=3, rot=(0, 0, 0)):
    x, y, z = (s / 2 for s in size)
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update()
    o = obj(name, me, m, loc, rot)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = seg; b.harden_normals = False
    return o

def lathe(name, prof, m, loc=(0, 0, 0), seg=64, rot=(0, 0, 0), scale=(1, 1, 1), sub=0):
    v, f = [], []; n = len(prof)
    for i in range(seg):
        a = 2 * math.pi * i / seg
        for r, z in prof: v.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(seg):
        for k in range(n - 1): a, b = i * n + k, ((i + 1) % seg) * n + k; f.append((a, b, b + 1, a + 1))
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.validate(); me.update()
    o = obj(name, me, m, loc, rot, scale)
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    return o

def sphere(name, r, m, loc=(0, 0, 0), seg=48, rings=24, scale=(1, 1, 1), rot=(0, 0, 0), fn=None):
    v, f = [], []
    for j in range(rings + 1):
        t = math.pi * j / rings
        for i in range(seg):
            a = 2 * math.pi * i / seg; p = Vector((math.sin(t) * math.cos(a), math.sin(t) * math.sin(a), math.cos(t)))
            v.append(tuple((fn(p) if fn else p) * r))
    for j in range(rings):
        for i in range(seg): a, b = j * seg + i, j * seg + (i + 1) % seg; f.append((a, a + seg, b + seg, b))
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.validate(); me.update()
    return obj(name, me, m, loc, rot, scale)

def tube(name, pts, r, m, res=8, cyclic=False, taper=None):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = res
    sp = cu.splines.new('NURBS'); sp.points.add(len(pts) - 1); sp.use_endpoint_u = True; sp.order_u = 4; sp.use_cyclic_u = cyclic
    for k, p in enumerate(pts): sp.points[k].co = (*p, 1); sp.points[k].radius = taper[k] if taper else 1
    cu.use_fill_caps = True
    o = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(m); return o

def area(name, loc, target, size, energy, color, sy=None, spread=None):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = energy; l.color = color[:3]; l.size = size
    if sy: l.shape = 'RECTANGLE'; l.size_y = sy
    if spread: l.spread = spread
    o = bpy.data.objects.new(name, l); bpy.context.scene.collection.objects.link(o); o.location = loc
    d = Vector(target) - Vector(loc); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); return o

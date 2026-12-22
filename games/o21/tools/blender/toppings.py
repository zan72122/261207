# 具材のモデル（背景のボウルの山と、ゲーム中の具材の絵の両方で使う）
from common import *

def m_strawberry():
    m = mat('straw', hexc('#e02438'), .28, .5, sss=.35, sssr=(1, .25, .15), sscale=.06, coat=.6); n = N(m); b = bsdf(m)
    tc = n.new('ShaderNodeTexCoord'); sep = n.new('ShaderNodeSeparateXYZ'); n.l.new(tc.outputs['Object'], sep.inputs[0])
    g = n.math('MULTIPLY_ADD', sep.outputs[2], 1.0, .5)
    c = n.ramp(g, [(0, hexc('#d3122a')), (.72, hexc('#e8293a')), (.93, hexc('#f79a7c')), (1, hexc('#fbd9b4'))])
    n.l.new(c, b.inputs['Base Color']); return m
def strawberry(M, r=.5):
    """とがった方が -z。種とへた付き"""
    def f(p):
        z = p.z; k = 1.0 - .56 * max(0, -z) ** 1.15 - .10 * max(0, z) ** 4
        return Vector((p.x * k * .92, p.y * k * .92, z * (1.22 if z < 0 else .78)))
    rnd = random.Random(3); seeds = []; ga = math.pi * (3 - math.sqrt(5))
    for i in range(70):
        z = 1 - (i + .5) * 2 / 70; a = i * ga
        if z > .78 or z < -.93: continue
        q = math.sqrt(1 - z * z); seeds.append(Vector((q * math.cos(a), q * math.sin(a), z)))
    def g(p):
        d = min((p - s).length for s in seeds); k = 1 - .055 * math.exp(-(d / .085) ** 2); return f(p) * k
    o = sphere('straw', r, M['straw'], seg=96, rings=64, fn=g); parts = [o]
    for s in seeds:
        p = f(s) * r * .985; nn = (f(s + Vector((.001, 0, 0))) - f(s)).normalized()
        e = sphere('seed', r * .042, M['seed'], loc=p, seg=8, rings=6, scale=(.62, .4, 1.15)); e.rotation_euler = s.to_track_quat('Y', 'Z').to_euler(); parts.append(e)
    for i in range(7):
        a = i / 7 * 2 * math.pi + .2; d = Vector((math.cos(a), math.sin(a), 0)); w = Vector((-d.y, d.x, 0)); v = []; fc = []
        for k in range(7):
            t = k / 6; hw = .16 * math.sin(math.pi * min(1, t * .9 + .12)) * (1 - t * .3); c = d * (t * .72) + Vector((0, 0, .82 + .10 * math.sin(t * 2.6) - .28 * t * t + .02 * (i % 3)))
            v += [tuple((c - w * hw) * r), tuple((c + Vector((0, 0, -.03))) * r), tuple((c + w * hw) * r)]
        for k in range(6): q = k * 3; fc += [(q, q + 1, q + 4, q + 3), (q + 1, q + 2, q + 5, q + 4)]
        me = bpy.data.meshes.new('leaf'); me.from_pydata(v, [], fc); l = obj('leaf', me, M['leaf']); so = l.modifiers.new('s', 'SOLIDIFY'); so.thickness = r * .03; ss = l.modifiers.new('ss', 'SUBSURF'); ss.levels = ss.render_levels = 1; parts.append(l)
    parts.append(tube('stem', [(0, 0, .8 * r), (.03 * r, 0, .98 * r), (.1 * r, .02 * r, 1.12 * r)], r * .05, M['leaf'], 3)); return parts

def m_blueberry():
    m = mat('blue', hexc('#3a4f9c'), .42, .5, sss=.12, sssr=(.3, .3, 1), sscale=.04, coat=.15); n = N(m); b = bsdf(m)
    tc = n.new('ShaderNodeTexCoord'); no = n.new('ShaderNodeTexNoise', i_Scale=3.2, i_Detail=6); n.l.new(tc.outputs['Object'], no.inputs[0])
    c = n.ramp(no.outputs[0], [(.30, hexc('#2a2f63')), (.52, hexc('#4a5599')), (.74, hexc('#8d97cc'))]); n.l.new(c, b.inputs['Base Color'])
    r = n.ramp(no.outputs[0], [(.35, (.25,) * 3 + (1,)), (.7, (.6,) * 3 + (1,))]); n.l.new(r, b.inputs['Roughness']); return m
def blueberry(M, r=.4):
    def f(p):
        z = p.z; rr = math.hypot(p.x, p.y); a = math.atan2(p.y, p.x); k = 1.0
        if z > .6:
            t = math.acos(min(1, z)); ring = math.exp(-((t - .36) / .09) ** 2) * (.09 + .05 * math.cos(5 * a)); inner = -.24 * math.exp(-(t / .24) ** 4); k += ring + inner
        return Vector((p.x * k, p.y * k, z * .88 * k))
    return [sphere('blue', r, M['blue'], seg=96, rings=72, fn=f)]

def choco(M, r=.34):
    prof = [(0, 0), (.7, 0), (.93, .06), (1.0, .2), (.95, .38), (.78, .58), (.55, .78), (.33, .98), (.17, 1.16), (.06, 1.3), (0, 1.34)]
    return [lathe('choco', [(a * r, (z - .4) * r) for a, z in prof], M['choco'], seg=48, sub=2)]

def konpeito(M, r=.27, col='k0'):
    ga = math.pi * (3 - math.sqrt(5)); pts = []
    for i in range(20): z = 1 - (i + .5) * 2 / 20; q = math.sqrt(1 - z * z); pts.append(Vector((q * math.cos(i * ga), q * math.sin(i * ga), z)))
    def f(p):
        d = min((p - s).length for s in pts); return p * (.80 + .34 * math.exp(-(d / .23) ** 2))
    return [sphere('konp', r, M[col], seg=72, rings=48, fn=f)]

def m_orange():
    m = mat('orange', hexc('#ff9a1f'), .22, .5, sss=.45, sssr=(1, .5, .1), sscale=.08, coat=.7); n = N(m); b = bsdf(m)
    tc = n.new('ShaderNodeTexCoord'); sep = n.new('ShaderNodeSeparateXYZ'); n.l.new(tc.outputs['Object'], sep.inputs[0])
    x, y = sep.outputs[0], sep.outputs[1]
    rad = n.math('SQRT', n.math('ADD', n.math('MULTIPLY', x, x), n.math('MULTIPLY', y, y)))
    ang = n.math('ARCTAN2', y, x); seg = n.math('ABSOLUTE', n.math('SINE', n.math('MULTIPLY', ang, 4.5)))
    w = n.math('MULTIPLY', seg, rad)                       # 房の境目までの距離
    pith = n.ramp(w, [(.010, (1, 1, 1, 1)), (.030, (0, 0, 0, 1))])
    ring = n.ramp(rad, [(.0, (1, 1, 1, 1)), (.035, (1, 1, 1, 1)), (.06, (0, 0, 0, 1)), (.405, (0, 0, 0, 1)), (.425, (1, 1, 1, 1))])
    no = n.new('ShaderNodeTexNoise', i_Scale=26, i_Detail=3); n.l.new(tc.outputs['Object'], no.inputs[0])
    pulp = n.ramp(no.outputs[0], [(.3, hexc('#ff7a08')), (.7, hexc('#ffa52e'))])
    white = n.mix(1.0, pith, ring, 'LIGHTEN'); c = n.mix(white, pulp, hexc('#fff0cf'))
    peel = n.ramp(rad, [(.432, (0, 0, 0, 1)), (.446, (1, 1, 1, 1))]); c = n.mix(peel, c, hexc('#ff8410'))
    n.l.new(c, b.inputs['Base Color']); return m
def orange(M, r=.52):
    prof = [(0, -.11), (.9, -.11), (.985, -.085), (1, -.04), (1, .04), (.985, .085), (.9, .11), (0, .11)]
    o = lathe('orange', [(a * .5, z * .5) for a, z in prof], M['orange'], seg=96); o.scale = (2 * r,) * 3; return [o]

def m_kiwi():
    m = mat('kiwi', hexc('#7cc243'), .22, .5, sss=.4, sssr=(.4, 1, .2), sscale=.06, coat=.7); n = N(m); b = bsdf(m)
    tc = n.new('ShaderNodeTexCoord'); sep = n.new('ShaderNodeSeparateXYZ'); n.l.new(tc.outputs['Object'], sep.inputs[0])
    x, y = sep.outputs[0], sep.outputs[1]
    rad = n.math('SQRT', n.math('ADD', n.math('MULTIPLY', x, x), n.math('MULTIPLY', y, y))); ang = n.math('ARCTAN2', y, x)
    ray = n.math('SINE', n.math('MULTIPLY', ang, 26)); base = n.ramp(rad, [(.1, hexc('#f3f3c6')), (.17, hexc('#b9dc6d')), (.3, hexc('#7fc23e')), (.45, hexc('#5fa52c'))])
    c = n.mix(n.math('MULTIPLY', n.math('ADD', ray, 1), .12), base, hexc('#d7ee95'))
    s = n.math('SINE', n.math('MULTIPLY', ang, 17)); band = n.math('MULTIPLY', n.math('SUBTRACT', 1, n.math('ABSOLUTE', n.math('DIVIDE', n.math('SUBTRACT', rad, .205), .045))), 1)
    sd = n.ramp(n.math('MULTIPLY', n.math('MAXIMUM', band, 0), n.math('MAXIMUM', s, 0)), [(.36, (0, 0, 0, 1)), (.46, (1, 1, 1, 1))]); c = n.mix(sd, c, hexc('#2b2320'))
    sk = n.ramp(rad, [(.468, (0, 0, 0, 1)), (.482, (1, 1, 1, 1))]); c = n.mix(sk, c, hexc('#8a6a3c')); n.l.new(c, b.inputs['Base Color']); return m
def kiwi(M, r=.48):
    prof = [(0, -.11), (.92, -.11), (.985, -.08), (1, 0), (.985, .08), (.92, .11), (0, .11)]
    o = lathe('kiwi', [(a * .5, z * .5) for a, z in prof], M['kiwi'], seg=96); o.scale = (2 * r, 1.86 * r, 2 * r); return [o]

KCOL = ['#ff9fc0', '#fff0a8', '#a9e6cf', '#bfb4f5', '#ffffff', '#ffc58f']
def materials():
    M = dict(straw=m_strawberry(), seed=mat('seed', hexc('#f3cf6a'), .4), leaf=mat('leaf', hexc('#5fae3a'), .5, sss=.2, sssr=(.3, 1, .2)), blue=m_blueberry(),
             choco=mat('choco', hexc('#4a2414'), .24, .5, sss=.05, coat=.35), orange=m_orange(), kiwi=m_kiwi())
    for k, c in enumerate(KCOL): M['k%d' % k] = mat('k%d' % k, hexc(c), .38, .4, sss=.5, sssr=(1, 1, 1), sscale=.08, coat=.25)
    return M
def join(parts, name):
    dg = bpy.context.evaluated_depsgraph_get(); bpy.context.view_layer.update(); import bmesh
    bm = bmesh.new(); mats = []
    for o in parts:
        ev = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(ev, depsgraph=dg); me.transform(o.matrix_world); src = list(me.materials); off = []
        for mm in src:
            if mm not in mats: mats.append(mm)
            off.append(mats.index(mm))
        n0 = len(bm.faces); bm.from_mesh(me); bm.faces.ensure_lookup_table()
        for f in bm.faces[n0:]: f.material_index = off[f.material_index] if off else 0; f.smooth = True
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for mm in mats: me.materials.append(mm)
    for o in parts: bpy.data.objects.remove(o, do_unlink=True)
    return me

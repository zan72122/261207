# 具材とひよこの絵。python sprites.py <tops|chick> <1マスの画素> <samples> <出力フォルダ>
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from common import *; import toppings as T
what, PX, SMP, OUT = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
part = sys.argv[5] if len(sys.argv) > 5 else ''
sc = reset((PX, PX), SMP, True)
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam; cd.type = 'ORTHO'
def look(pitch, scale, tz=0):
    p = math.radians(pitch); cam.location = (0, -10 * math.cos(p), 10 * math.sin(p) + tz); cam.rotation_euler = (math.pi / 2 - p, 0, 0); cd.ortho_scale = scale
w = sc.world.node_tree.nodes['Background']; w.inputs[0].default_value = (.86, .92, 1, 1); w.inputs[1].default_value = .55
l = bpy.data.lights.new('s', 'SUN'); l.energy = 3.0; l.angle = .12; l.color = (1, .94, .86); so = bpy.data.objects.new('s', l); sc.collection.objects.link(so); so.rotation_euler = Vector((-.62, -.05, .78)).normalized().to_track_quat('Z', 'Y').to_euler()
area('win', (-5, 4, 6), (0, 0, 0), 3, 260, (1, 1, 1), 2); area('fill', (4, -6, 4), (0, 0, 0), 5, 120, (1, .93, .88))
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.image_settings.color_depth = '8'
def shot(name): sc.render.filepath = f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True)
if what == 'tops':
    look(46, 1.42); M = T.materials(); K = []
    for i, r in enumerate([(.1, 1.35, .35), (.2, -1.25, -.45), (.75, .35, .3), (.3, .95, 2.4)]): K.append(('straw%d' % i, 'straw', r))
    for i, r in enumerate([(.25, .2, 0), (-.5, .45, 1), (.9, -.3, 2)]): K.append(('blue%d' % i, 'blue', r))
    for i, r in enumerate([(.12, .1, 0), (-.35, .4, 1), (.75, -.5, 2)]): K.append(('choco%d' % i, 'choco', r))
    for i in range(6): K.append(('konp%d' % i, 'k%d' % i, (i * 1.1, i * .7, i)))
    for i, r in enumerate([(.10, .06, .2), (-.16, .16, 1.3)]): K.append(('orange%d' % i, 'orange', r))
    for i, r in enumerate([(.08, -.08, .4), (.2, .12, 2.0)]): K.append(('kiwi%d' % i, 'kiwi', r))
    fn = {'straw': T.strawberry, 'blue': T.blueberry, 'choco': T.choco, 'orange': T.orange, 'kiwi': T.kiwi}; pr = {}
    for name, kind, rot in K:
        if kind not in pr: pr[kind] = T.join(fn[kind](M, .5) if kind in fn else T.konpeito(M, .5, kind), 'P' + kind)
        o = bpy.data.objects.new('t', pr[kind]); sc.collection.objects.link(o); o.rotation_euler = rot
        if part == '' or K.index((name, kind, rot)) % 4 == int(part): shot(name)
        bpy.data.objects.remove(o, do_unlink=True)
else:
    look(40, 3.0, 1.0)
    fur = mat('fur', hexc('#ffd84a'), .9, .1, sss=.35, sssr=(1, .7, .2), sscale=.12, sheen=.7); n = N(fur); b = bsdf(fur); tc = n.new('ShaderNodeTexCoord'); no = n.new('ShaderNodeTexNoise', i_Scale=16, i_Detail=6, i_Roughness=.75); n.l.new(tc.outputs['Object'], no.inputs[0]); bp = n.new('ShaderNodeBump', i_Strength=.55, i_Distance=.06); n.l.new(no.outputs[0], bp.inputs['Height']); n.l.new(bp.outputs[0], b.inputs['Normal'])
    beak = mat('beak', hexc('#ff9330'), .35, .5, coat=.4); eye = mat('eye', hexc('#1c1210'), .06, .6, coat=1); wht = mat('w', hexc('#fffaf2'), .8, .2, sss=.2, sheen=.4); chk = mat('chk', hexc('#ff9c9c'), .9, .1); glint = mat('gl', (1, 1, 1, 1), .5, emit=(1, 1, 1, 1), estr=1.4)
    ROOT = bpy.data.objects.new('root', None); sc.collection.objects.link(ROOT)
    HEAD = bpy.data.objects.new('head', None); sc.collection.objects.link(HEAD); HEAD.parent = ROOT; HEAD.location = (0, -.10, .98)
    def P(o, par): o.parent = par; return o
    body = P(sphere('body', .72, fur, (0, .06, .66), scale=(1, 1.08, .92)), ROOT)
    P(sphere('tail', .24, fur, (0, .80, .92), scale=(.7, 1.1, .8), rot=(.7, 0, 0)), ROOT)
    P(sphere('hd', .58, fur, (0, 0, .30), scale=(1.03, .98, .95)), HEAD)
    P(sphere('bk', .16, beak, (0, -.60, .22), scale=(1.0, 1.05, .62), fn=lambda p: Vector((p.x * (1 - .45 * max(0, -p.y)), p.y, p.z * (1 - .5 * max(0, -p.y))))), HEAD)
    EY = []
    for s in (-1, 1):
        e = P(sphere('ey', .092, eye, (s * .245, -.475, .36), scale=(1, .7, 1.15)), HEAD); g = P(sphere('gl', .026, glint, (s * .245 - .032, -.545, .405)), HEAD); EY.append((e, g))
        P(sphere('ck', .11, chk, (s * .385, -.40, .20), scale=(1, .45, .7), rot=(0, 0, s * .7)), HEAD)
    WG = []
    for s in (-1, 1): q = P(sphere('wg', .36, fur, (s * .66, .08, .72), scale=(.36, 1.05, .72), rot=(-.35, s * .18, s * .12)), ROOT); WG.append((q, s))
    for s in (-1, 1):
        P(tube('lg', [(s * .22, 0, .12), (s * .22, -.02, .02)], .045, beak, 4), ROOT)
        for a in (-.5, 0, .5): P(tube('to', [(s * .22, -.02, .03), (s * .22 + .2 * math.sin(a), -.02 - .22 * math.cos(a), .03)], .04, beak, 4), ROOT)
    # コック帽
    P(lathe('hb', [(0, 0), (.30, 0), (.315, .04), (.30, .20), (0, .20)], wht, (0, .06, .80), 48, (-.12, 0, .0), sub=1), HEAD)
    P(sphere('ht', .40, wht, (0, .10, 1.12), scale=(1.05, 1.02, .66), rot=(-.12, 0, 0), fn=lambda p: p * (1 + .07 * math.cos(6 * math.atan2(p.y, p.x)) * (1 - abs(p.z)))), HEAD)
    poses = ['idle', 'blink', 'hop', 'peck']; job = 0
    for d in range(5):
        for ps in poses:
            job += 1
            if part != '' and job % 4 != int(part): continue
            ROOT.rotation_euler = (0, 0, d * math.pi / 4); ROOT.location = (0, 0, .12 if ps == 'hop' else 0); HEAD.rotation_euler = (1.05 if ps == 'peck' else -.06 if ps == 'hop' else 0, 0, 0); HEAD.location = (0, -.32, .74) if ps == 'peck' else (0, -.10, .98)
            for e, g in EY: e.scale = (1.15, .7, .16) if ps == 'blink' else (1, .7, 1.15); g.hide_render = ps == 'blink'
            for q, s in WG: q.rotation_euler = (-.35, s * (.18 if ps != 'hop' else -1.0), s * .12); q.location = (s * (.66 if ps != 'hop' else .84), .08, .72 if ps != 'hop' else .86)
            shot('chick_%d_%s' % (d, ps))

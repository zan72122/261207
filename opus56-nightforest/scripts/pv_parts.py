# 人物の部品だけの素早い確認（Workbench）。--parts=body,head,hair,tiara,dress --az= --el= --z=(顔の高さからの差) --dist= --lens= --w= --h= --out=
from nf import *
reset()
J = json.load(open(os.path.join(ASSETS, 'pose.json')))
H = Matrix(J['head']['M']) @ Matrix(J['head']['rest']).inverted()
P = opt('parts', 'body,head,hair,tiara').split(',')
if 'body' in P:
    G = np.load(os.path.join(ASSETS, 'body_groups.npz'))
    b = next(o for o in append_objects(os.path.join(ASSETS, 'body_posed.blend')) if o.name.startswith('Body'))
    b.vertex_groups.new(name='keep').add(G['body'].tolist(), 1, 'REPLACE')
    m = b.modifiers.new('m', 'MASK'); m.vertex_group = 'keep'
    m = b.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = 2
    b.data.materials.clear()
    for nm in ('Skin', 'LipPv'):
        b.data.materials.append(bpy.data.materials.new(nm))
    lv = np.zeros(len(b.data.vertices), bool); lv[G['lips']] = True
    b.data.polygons.foreach_set('material_index', np.array([int(lv[list(p.vertices)].all()) for p in b.data.polygons], np.int32))
    b.data.polygons.foreach_set('use_smooth', np.ones(len(b.data.polygons), bool))
if 'head' in P:
    for o in append_objects(os.path.join(ASSETS, 'head_parts.blend')):
        if o.name.startswith('Body'):
            bpy.data.objects.remove(o)
        else:
            o.matrix_world = H @ o.matrix_world
            if o.name.startswith('EyeCornea'):
                o.hide_render = True
for k in ('hair', 'tiara', 'dress'):
    if k in P:
        append_objects(os.path.join(ASSETS, k + '.blend'))
import face_spec as FS
for sd in 'lr':
    e = bpy.data.objects.get(f'EyeInner_{sd}')
    if e:
        me = e.data; r = np.empty(len(me.vertices), np.float32); me.attributes['eye_r'].data.foreach_get('value', r)
        me.materials.append(bpy.data.materials.new('IrisPv')); me.materials.append(bpy.data.materials.new('PupilPv'))
        L = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', L)
        rr = r[L.reshape(-1, 4)].mean(1)
        me.polygons.foreach_set('material_index', np.where(rr < FS.PUPIL_R, 2, np.where(rr < 1, 1, 0)).astype(np.int32))
COL = {'Skin': (.80, .055, 52), 'LipPv': (.68, .11, 18), 'Hair': (.68, .09, 72), 'Lash': (.2, .02, 40), 'Brow': (.45, .05, 60), 'Satin': (.80, .06, 345), 'Bodice': (.78, .08, 345), 'Tulle': (.88, .05, 335), 'Organza': (.90, .04, 325), 'DR_Petal': (.86, .06, 345),
       'Cape': (.92, .04, 300), 'Gold': (.80, .115, 85), 'Pearl': (.93, .02, 75), 'Sclera': (.92, .01, 90), 'IrisPv': (.50, .09, 180), 'PupilPv': (.12, .02, 270), 'Flower': (.93, .03, 330), 'LipLine': (.45, .1, 14), 'Caruncle': (.68, .1, 20)}
for m in bpy.data.materials:
    for k, v in COL.items():
        if k in m.name:
            m.diffuse_color = ok(*v)
s = bpy.context.scene
s.world = bpy.data.worlds.new('W')
s.render.engine = 'BLENDER_WORKBENCH'
sh = s.display.shading
sh.light, sh.color_type, sh.show_cavity = 'STUDIO', 'MATERIAL', False
s.display.render_aa = opt('aa', 'FXAA')
s.render.image_settings.file_format = 'PNG'
s.render.resolution_x, s.render.resolution_y = opt('w', 620, int), opt('h', 760, int)
LMK = json.load(open(os.path.join(ASSETS, 'lid_margins.json')))
c = np.array(H @ Vector((np.array(LMK['l']['c']) + np.array(LMK['r']['c'])) / 2))
at = c + np.array([opt('x', 0, float), .03, opt('z', -.02, float)])
fw = -np.array(H)[:3, 1]
base = math.atan2(fw[0], -fw[1]) if opt('rel') else 0
for az in opt('az', '0').split(','):
    a, e, d = base + math.radians(float(az)), math.radians(opt('el', 3, float)), opt('dist', 2, float)
    camera('PV', at + d * np.array((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))), at, lens=opt('lens', 120, float))
    render(opt('out', os.path.join(TMP, 'pp')) + f'_{az}.png', 'PV')

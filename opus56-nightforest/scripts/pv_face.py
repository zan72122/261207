# ローカルの素早い顔確認（Workbench か EEVEE）。--mode=wb|ee --views=front,q,q2,side,eye --tag=
from nf import *
bpy.ops.wm.open_mainfile(filepath=opt('blend', os.path.join(ASSETS, 'head_parts.blend')))
LMK = json.load(open(os.path.join(ASSETS, 'lid_margins.json')))
G = np.load(os.path.join(ASSETS, 'body_groups.npz'))
ob = bpy.data.objects['Body']
m, n = material('SkinTmp')
a = np.zeros(len(ob.data.vertices), np.float32); a[G['lips']] = 1
ob.data.attributes.new('lipm', 'FLOAT', 'POINT').data.foreach_set('value', a)
n.out(n('ShaderNodeBsdfPrincipled', Base_Color=n.mix(n.attr('lipm'), ok(0.80, 0.055, 52), ok(.70, .095, 18)), Roughness=0.45))
m.diffuse_color = ok(.80, .055, 52)
ob.data.materials.clear(); ob.data.materials.append(m)
ob.data.polygons.foreach_set('use_smooth', np.ones(len(ob.data.polygons), bool))
for nm, cl in (('EyeSclera', (.9, .02, 90)), ('Lash', (.2, .02, 40)), ('Brow', (.45, .05, 60)), ('LipLine', (.45, .1, 14)), ('EyeCaruncle', (.68, .1, 20))):
    if nm in bpy.data.materials:
        bpy.data.materials[nm].diffuse_color = ok(*cl)
mode = opt('mode', 'wb')
s = bpy.context.scene
c = (np.array(LMK['l']['c']) + np.array(LMK['r']['c'])) / 2
if mode == 'wb':
    s.render.engine = 'BLENDER_WORKBENCH'
    sh = s.display.shading
    sh.light = 'STUDIO'; sh.studio_light = 'Default'; sh.color_type = 'MATERIAL'; sh.show_cavity = True; sh.cavity_type = 'WORLD'; sh.show_shadows = False
    s.display.render_aa = '8'
    for o in bpy.data.objects:
        if o.name.startswith('EyeCornea'):
            o.hide_render = True
    # 虹彩は色が出ないので、簡単な円盤代わりに材質色を分ける
    mi = bpy.data.materials.new('IrisTmp'); mi.diffuse_color = ok(.45, .09, 180)
    mp = bpy.data.materials.new('PupTmp'); mp.diffuse_color = ok(.1, .02, 270)
    import face_spec as FS
    for sd in 'lr':
        e = bpy.data.objects.get(f'EyeInner_{sd}')
        if e:
            me = e.data; r = np.empty(len(me.vertices), np.float32); me.attributes['eye_r'].data.foreach_get('value', r)
            me.materials.append(mi); me.materials.append(mp)
            L = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', L)
            rr = r[L.reshape(-1, 4)].mean(1)
            me.polygons.foreach_set('material_index', np.where(rr < FS.PUPIL_R, 2, np.where(rr < 1, 1, 0)).astype(np.int32))
else:
    s.render.engine = 'BLENDER_EEVEE'
    s.eevee.taa_render_samples = 16
    world(ok(0.66, 0.04, 255), 0.35)
    area_light('K', c + np.array((-.6, -1.2, .45)), c, .5, 20, ok(.93, .05, 75))
    area_light('R', c + np.array((1.0, .7, .5)), c, .5, 26, ok(.8, .08, 250))
    s.view_settings.view_transform = 'AgX'
w = opt('w', 420, int)
s.render.resolution_x, s.render.resolution_y = w, round(w * 1.25)
s.render.image_settings.file_format = 'PNG'
t = c + np.array((0, 0.02, -0.022))
out = []
for nm in opt('views', 'front,q,q2,side').split(','):
    a = math.radians({'front': 0, 'q': 38, 'q2': 56, 'side': 88, 'eye': 20, 'ql': -38}[nm])
    tt, ln = (t, 150) if nm != 'eye' else (np.array(LMK['l']['c']), 520)
    camera('C', tt + np.array((math.sin(a) * 1.5, -math.cos(a) * 1.5, 0.0)), tt, lens=ln)
    p = os.path.join(TMP, f'pv_{nm}.png'); out.append(p)
    render(p, 'C')

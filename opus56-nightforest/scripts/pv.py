# 組み立て済み .blend の素早い確認（Workbench）。--blend= --cam=Cam_wide,... --w= --h= --out= [--az=30 --at=x,y,z --dist= --lens=]
from nf import *
bpy.ops.wm.open_mainfile(filepath=opt('blend', os.path.join(TMP, 'wip_lab.blend')))
s = bpy.context.scene
s.render.engine = 'BLENDER_WORKBENCH'
sh = s.display.shading
sh.light, sh.color_type = 'STUDIO', 'MATERIAL'
sh.show_cavity = False
s.display.render_aa = '8'
s.render.use_compositing = False
COL = {'Skin': (.80, .055, 52), 'Hair': (.58, .09, 65), 'Lash': (.2, .02, 40), 'Brow': (.45, .05, 60), 'Satin': (.80, .06, 345), 'Bodice': (.78, .08, 345), 'Tulle': (.88, .05, 335), 'Organza': (.90, .04, 325), 'Petal': (.86, .06, 345),
       'Cape': (.92, .04, 300), 'Gold': (.80, .115, 85), 'Pearl': (.93, .02, 75), 'Sclera': (.92, .01, 90), 'Leaf': (.50, .10, 138), 'Bark': (.45, .03, 65), 'Moss': (.48, .10, 130), 'Rock': (.50, .02, 250), 'Ground': (.38, .04, 60),
       'Water': (.45, .08, 245), 'Glow': (.9, .18, 112), 'Fern': (.55, .11, 135), 'Trail': (.9, .18, 112), 'Petal_': (.93, .03, 330)}
for m in bpy.data.materials:
    for k, v in COL.items():
        if k in m.name:
            m.diffuse_color = ok(*v)
for o in bpy.data.objects:
    if o.name.startswith(('Mist', 'EyeCornea')):
        o.hide_render = True
s.render.resolution_x, s.render.resolution_y = opt('w', 960, int), opt('h', 540, int)
out = opt('out', os.path.join(TMP, 'pv'))
if opt('at'):
    at = np.array([float(x) for x in opt('at').split(',')])
    for az in opt('az', '0').split(','):
        a, e = math.radians(float(az)), math.radians(opt('el', 5, float))
        d = opt('dist', 3, float)
        camera('PV', at + d * np.array((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))), at, lens=opt('lens', 50, float))
        render(f'{out}_{az}.png', 'PV')
else:
    for c in opt('cam', 'Cam_wide,Cam_swirl,Cam_face').split(','):
        render(f'{out}_{c}.png', c)

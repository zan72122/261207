"""撮影。1回の起動で同じシーンを組み、画角だけ替えて撮る（寄り専用の造形は足さない）。
 python -m render.shoot <画角名>[,<画角名>...] [scale=.35] [spp=32] [q=4] [out=cache/wip] [zones=1] [hero=1] [fx=1] [haze=0] [dof=0] [threads=0] [pos=..] [at=..] [fov=..] [res=(w,h)] [ex=1.0]"""
import sys, time, os, math, numpy as np
import bpy
from core import terrain as TR
from render import world as W, grade
from render.shots import SHOTS
def args(a):
    o = {}
    for k in a: k, v = k.split('=', 1); o[k] = eval(v) if v[:1] in '[(-.0123456789' else v
    return o
def haze_pass(path, spp=24):
    """大気の透過率だけを写す2枚目。R=透過率。色は後で空の色から足す"""
    sc = bpy.context.scene; vl = bpy.context.view_layer; m = W.N('haze'); d = m.n('CameraData').outputs['View Distance']; z = m.n('SeparateXYZ'); m.l(m.n('NewGeometry').outputs['Position'], z.inputs[0]); ex = lambda k: m.math('EXPONENT', m.math('MULTIPLY', m.math('MAXIMUM', z.outputs[2], 0.), -1 / k)); a = m.math('MULTIPLY', m.math('DIVIDE', d, 7000.), ex(170.)); b = m.math('MULTIPLY', m.math('DIVIDE', m.math('MAXIMUM', m.math('SUBTRACT', d, 90.), 0.), 3600.), ex(13.)); T = m.math('EXPONENT', m.math('MULTIPLY', m.math('ADD', a, b), -1.)); c = m.n('CombineXYZ'); [m.l(T, c.inputs[i]) for i in range(3)]; e = m.n('Emission'); m.l(c.outputs[0], e.inputs[0]); m.l(e.outputs[0], m.out.inputs[0]); m.m.cycles.emission_sampling = 'NONE'
    vl.material_override = m.m; w0 = sc.world; w = bpy.data.worlds.new('one'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); sc.world = w; c = sc.cycles; k = (c.samples, c.use_denoising, c.max_bounces, c.use_adaptive_sampling); c.samples, c.use_denoising, c.max_bounces, c.use_adaptive_sampling = spp, False, 0, False; L = [o for o in bpy.data.objects if o.type == 'LIGHT']; [setattr(o, 'hide_render', True) for o in L]; sc.render.filepath = path; bpy.ops.render.render(write_still=True); vl.material_override = None; sc.world = w0; c.samples, c.use_denoising, c.max_bounces, c.use_adaptive_sampling = k; [setattr(o, 'hide_render', False) for o in L]
def main():
    names = sys.argv[1].split(','); o = args(sys.argv[2:]); t0 = time.time(); scale, q, spp = o.get('scale', .35), o.get('q', 4.), o.get('spp', 32); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; T = TR.load(); W.sky(); sand = W.sand_material(); from render import water, assemble, matlib, fx; matlib.clear(); water.build(T); cat = lambda s: [x for x in bpy.data.objects if x.name.startswith(s)]
    if o.get('zones', 1):
        for z in assemble.zones():
            if not z.startswith('_') and (not o.get('only') or z in str(o['only']).split(',')): assemble.load_zone(z)
    hero = [n for n in names if o.get('hero', SHOTS.get(n, SHOTS['full'])['hero'])]; H0 = set(bpy.data.objects)
    if hero: from render import hero as HR; HR.build(T, 'face' if 'face' in hero else 'princess' if 'princess' in hero else hero[0])
    HO = [x for x in bpy.data.objects if x not in H0]; print('組み立て %.0fs' % (time.time() - t0), flush=True)
    for name in names:
        t0 = time.time(); s = dict(SHOTS.get(name, SHOTS['full'])); s.update({k: o[k] for k in ('pos', 'at', 'fov', 'res') if k in o}); cam, at = W.cam_setup(T, s, scale); dist = float(np.hypot(*(at - cam)[:2])); focus = None
        if s['fov'] < 30 and dist > 300: focus = (dist * .35, dist * 1.7, .30)
        if name == 'aerial': focus = (30, 1500, .5)
        G = W.terrain_mesh(T, cam, at, s['fov'], s['res'][0] * scale, q, mats=[sand], focus=focus); F0 = set(bpy.data.objects); s2 = dict(s, res=(s['res'][0] * scale, s['res'][1] * scale))
        if o.get('fx', 1): fx.CFG['haze'] = bool(o.get('haze', 0)); fx.build(T, cam, at, s2, name)
        FO = [x for x in bpy.data.objects if x not in F0]; vis = bool(o.get('hero', s['hero']))
        for x in HO: x.hide_render = not vis
        for x in [x for x in bpy.data.objects if 'fennec' in x.name]: x.hide_render = (name == 'nohero') or x.hide_render and not vis
        c = sc.camera
        if o.get('dof', 0) and name in ('princess', 'face', 'material'): c.data.dof.use_dof = True; c.data.dof.focus_distance = float(np.linalg.norm(at - cam)); c.data.dof.aperture_fstop = {'princess': .9, 'face': 1.4, 'material': 1.0}[name] * c.data.lens / 50
        W.cycles(spp, o.get('threads', 0), bounces=o.get('bounces', 8)); d = o.get('out', 'cache/wip'); os.makedirs(d, exist_ok=True); p = os.path.abspath(os.path.join(d, name)); os.makedirs(os.path.join(os.path.dirname(p)), exist_ok=True); sc.render.filepath = p + '.exr'; t1 = time.time(); bpy.ops.render.render(write_still=True); t2 = time.time(); a = grade.read_exr(p + '.exr')
        if o.get('haze', 0): haze_pass(p + '_haze.exr'); a = grade.haze(a, grade.read_exr(p + '_haze.exr')[..., 0], cam, at, s['fov'])
        u = grade.finish(grade.tone(a, o.get('ex', 1.0))); from PIL import Image
        Image.fromarray(u).save(p + '.png'); print(f'{name} 準備 {t1-t0:.0f}s 描画 {t2-t1:.0f}s 後処理 {time.time()-t2:.0f}s {u.shape} {grade.audit(u)}', flush=True)
        for x in FO + [G]: bpy.data.objects.remove(x)
main()

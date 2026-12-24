"""撮影。 python -m render.shoot <画角名> [scale=.35] [spp=32] [q=4] [out=wip/x] [zones=0/1] [hero=0/1] [threads=0] [pos=..] [at=..] [fov=..]"""
import sys, time, os, numpy as np
import bpy
from core import terrain as TR
from render import world as W, grade
from render.shots import SHOTS
def args(a):
    o = {}
    for k in a:
        k, v = k.split('=', 1); o[k] = eval(v) if v[:1] in '(-.0123456789' else v
    return o
def main():
    name = sys.argv[1]; o = args(sys.argv[2:]); s = dict(SHOTS.get(name, SHOTS['full'])); s.update({k: o[k] for k in ('pos', 'at', 'fov', 'res') if k in o}); t0 = time.time(); scale, q, spp = o.get('scale', .35), o.get('q', 4.), o.get('spp', 32)
    bpy.ops.wm.read_factory_settings(use_empty=True); T = TR.load(); cam, at = W.cam_setup(T, s, scale); print('カメラ', cam.round(2), '地面', round(float(T.height(cam[0], cam[1])), 2))
    W.sky(); sand = W.sand_material(); dist = float(np.hypot(*(at - cam)[:2])); focus = None
    if s['fov'] < 20 and dist > 300: focus = (dist * .35, dist * 1.7, .30)
    if name == 'aerial': focus = (30, 1500, .5)
    W.terrain_mesh(T, cam, at, s['fov'], s['res'][0] * scale, q, mats=[sand], focus=focus); 
    from render import water; water.build(T, cam)
    hero = o.get('hero', s['hero'])
    if o.get('zones', 1): 
        from render import assemble; assemble.build(T, cam, at, s, name)
    if hero:
        from render import hero as H; H.build(T, name)
    if o.get('fx', 1):
        try: from render import fx; fx.build(T, cam, at, s, name)
        except ImportError: pass
    W.cycles(spp, o.get('threads', 0), bounces=o.get('bounces', 8)); sc = bpy.context.scene; out = o.get('out', f'cache/wip/{name}'); os.makedirs(os.path.dirname(out) or '.', exist_ok=True); sc.render.filepath = os.path.abspath(out) + '.exr'; t1 = time.time()
    if o.get('dry', 0): return
    bpy.ops.render.render(write_still=True); t2 = time.time(); a = grade.read_exr(sc.render.filepath); u = grade.finish(grade.tone(a, o.get('ex', 1.0)))
    from PIL import Image
    Image.fromarray(u).save(out + '.png'); print(f'{name} 準備 {t1-t0:.0f}s 描画 {t2-t1:.0f}s {u.shape} {grade.audit(u)}')
main()

"""区画の確認描画（2スレッド、同時2本まで）。
 地形の中で見る:   python -m render.zview <区画|all> out=名前 pos=(x,y,'g+2') at=(x,y,z) fov=50 [res=(900,560)] [spp=20]
 納品画角で見る:   python -m render.zview <区画|all> out=名前 shot=full|far|aerial|mid
 原型を並べて見る: python -m render.zview <区画> out=名前 protos=house_a,house_b [az=30] [el=20]
 出力は cache/zv/<名前>.png。1回 90 秒以内に収まる設定で使う。複数の画角は views=[((pos),(at),fov),...] で1回にまとめる（最大6）"""
import sys, os, time, fcntl, math
def slot():
    from core.paths import cache
    fs = [open(cache(f'lock{k}'), 'w') for k in range(2)]; t = time.time()
    while True:
        for f in fs:
            try: fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB); return f, time.time() - t
            except BlockingIOError: pass
        time.sleep(.5)
if __name__ == '__main__':
    z = sys.argv[1]; o = {}
    for a in sys.argv[2:]: k, v = a.split('=', 1); o[k] = eval(v) if v[:1] in '[(-.0123456789' else v
    lk, w = slot() if not os.environ.get('W2_NOLOCK') else (None, 0); t0 = time.time(); import bpy, numpy as np; from mathutils import Vector
    from core import terrain as TR, kit as K; from core.paths import cache; from core.oklch import col; from render import world as W, grade, assemble, matlib, water; from render.shots import SHOTS
    from PIL import Image
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; res = o.get('res', (900, 560)); out = cache('zv', str(o.get('out', z)) + '.png'); spp = o.get('spp', 20)
    if 'protos' in o:
        names = str(o['protos']).split(','); d = np.load(f'zones/{z}/out/geo.npz'); import json; info = json.load(open(f'zones/{z}/out/mats.json')); W.sky(); x = 0; hs = []
        for n in names:
            P = d[n + '|P']; lo, hi = P.min(0), P.max(0); me = assemble.proto_mesh(n, P, d[n + '|F'], d[n + '|M'], d[n + '|T'], info[n]); ob = W.link(n, me); wd = max(hi[0] - lo[0], hi[1] - lo[1]); ob.location = (x - lo[0], -(lo[1] + hi[1]) / 2, 0); x += hi[0] - lo[0] + wd * .18; hs.append(hi[2]); print(n, len(d[n + '|F']), '三角形', lo.round(2), hi.round(2))
        g = W.raw_mesh('g', np.array([[-4e3, -4e3, 0], [4e3, -4e3, 0], [4e3, 4e3, 0], [-4e3, 4e3, 0]]), np.array([[0, 1, 2, 3]]), mats=[matlib.get('sand_pile')]); W.link('g', g); H = max(hs); c = np.array([x / 2, 0, H * .45]); fov = 34; dist = max(x * .55, H * .58 * res[0] / res[1]) / math.tan(math.radians(fov / 2)) * 1.12; az, el = math.radians(o.get('az', 25)), math.radians(o.get('el', 14)); p = c + dist * np.array([math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)]); views = [(tuple(p), tuple(c), fov)]; T = None
    else:
        T = TR.load(); W.sky(); sand = W.sand_material(); matlib.clear()
        for q in (assemble.zones() if z == 'all' else [z]): assemble.load_zone(q)
        if 'shot' in o: s = SHOTS[o['shot']]; views = [(s['pos'], s['at'], s['fov'])]; res = o.get('res', (int(s['res'][0] * .4), int(s['res'][1] * .4)))
        else: views = o.get('views', [(o.get('pos'), o.get('at'), o.get('fov', 50))])
        water.build(T)
    ims = []; ground = None
    for k, (p, a, f) in enumerate(views[:6]):
        s = dict(pos=p, at=a, fov=f, res=res)
        if T is None:
            class F0:
                height = staticmethod(lambda x, y: 0.)
            cam, at = W.cam_setup(F0, s)
        else:
            if ground: bpy.data.objects.remove(ground)
            cam, at = W.cam_setup(T, s); dist = float(np.hypot(*(at - cam)[:2])); ground = W.terrain_mesh(T, cam, at, f, res[0], 4. if f > 15 else 5., mats=[sand], focus=(dist * .4, dist * 1.6, .4) if f < 22 and dist > 200 else ((30, 1500, 1.) if cam[2] > 150 else None))
        W.cycles(spp, 2, bounces=5); e = cache('zv', f'_{os.getpid()}.exr'); sc.render.filepath = e; bpy.ops.render.render(write_still=True); u = grade.finish(grade.tone(grade.read_exr(e))); os.remove(e); ims.append(Image.fromarray(u))
    c = 1 if len(ims) == 1 else 2; r = (len(ims) + c - 1) // c; S = Image.new('RGB', (res[0] * c, res[1] * r)); [S.paste(i, ((k % c) * res[0], (k // c) * res[1])) for k, i in enumerate(ims)]; S.save(out); print(f'→ {os.path.abspath(out)} 待ち {w:.0f}s 計 {time.time()-t0:.0f}s')

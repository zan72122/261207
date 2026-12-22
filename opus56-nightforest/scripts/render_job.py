# Colab の Blender 内で動く：tmp/jobs.json の各仕事（カメラ・解像度・spp・切り抜き・連番）を順に Cycles/OptiX で描く
from nf import *
J = json.load(open(os.path.join(TMP, 'jobs.json')))
bpy.ops.wm.open_mainfile(filepath=os.path.join(ROOT, J['blend']))
s = bpy.context.scene
s.render.engine = 'CYCLES'
gpu()
s.render.use_persistent_data = True
if J.get('hook'):                                        # 描く直前に当てる変更（光の試しなど）
    import importlib
    importlib.import_module(J['hook']).apply(J)
r, c = s.render, s.cycles
base = dict(w=r.resolution_x, h=r.resolution_y, spp=c.samples, noise=c.adaptive_threshold, exp=s.view_settings.exposure)
for j in J['jobs']:
    t = time.time()
    q = {**base, **j}
    s.camera = bpy.data.objects[q.get('cam', s.camera.name)]
    r.resolution_x, r.resolution_y, r.resolution_percentage = q['w'], q['h'], 100
    c.samples, c.adaptive_threshold, s.view_settings.exposure = q['spp'], q['noise'], q['exp']
    b = q.get('box')                                     # [左, 上, 右, 下] 0..1
    r.use_border = r.use_crop_to_border = bool(b)
    if b:
        r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = b[0], b[2], 1 - b[3], 1 - b[1]
    out = os.path.join(ROOT, q['out'])
    os.makedirs(os.path.dirname(out), exist_ok=True)
    if 'frames' in q:
        os.makedirs(out, exist_ok=True)
        r.image_settings.file_format = 'JPEG'
        r.image_settings.quality = 97
        for f in range(q['frames'][0], q['frames'][1] + 1, (q['frames'] + [1])[2]):
            s.frame_set(f)
            r.filepath = f'{out}/f{f:04d}.jpg'
            bpy.ops.render.render(write_still=True)
            print('JOB frame', f, round(time.time() - t, 1), flush=True)
        import shutil
        shutil.make_archive(out, 'tar', out)
    else:
        r.image_settings.file_format = 'PNG'
        r.image_settings.color_depth = '16' if q.get('deep') else '8'
        r.filepath = out
        bpy.ops.render.render(write_still=True)
    print('JOB done', q['out'], f"{q['w']}x{q['h']} {q['spp']}spp {time.time() - t:.1f}s", flush=True)

#!/usr/bin/env python3
"""pack_viewer.py SRC DST — 書き出した形状と画像をブラウザ用に詰める。file:// で開けるよう base64 の .js にする"""
import sys, os, gzip, base64, json
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
src, tex, dst = sys.argv[1:4]; res = int(sys.argv[4]) if len(sys.argv) > 4 else 2048
os.makedirs(dst, exist_ok=True)
def js(name, raw):
    open(f'{dst}/{name}.js', 'w').write(f'(window.B9DATA=window.B9DATA||{{}})[{json.dumps(name)}]="{base64.b64encode(raw).decode()}";\n'); return len(raw)
def gz(name, raw): return name, js(name, gzip.compress(raw, 9))
def img(name, path, q, size, crust=None):
    im = Image.open(path)
    if crust: r, g, _ = im.split(); im = Image.merge('RGB', (r, g, Image.open(crust)))  # 法線の z は x,y から戻せるので、青に細部の切り替えマスクを入れる
    if im.width != size: im = im.resize((size, size), Image.BOX)
    b = BytesIO(); im.save(b, 'AVIF', quality=q, subsampling='4:4:4', speed=7); return name, js(name, b.getvalue())
jobs = []
with ThreadPoolExecutor(4) as ex:
    # three.js は立方体の面を左右反転して引くので、+x と -x を入れ替えて渡す
    for kind, step in (('env', 2), ('sky', 1)):
        env = []
        for f in ('nx', 'px', 'py', 'ny', 'pz', 'nz'):
            a = np.fromfile(f'{src}/{kind}_{f}.raw', np.uint8); w, h = np.frombuffer(a[:8].tobytes(), np.int32); p = np.frombuffer(a[8:].tobytes(), np.float32).reshape(h, w, 3)
            p = np.minimum(p, 60).reshape(h // step, step, w // step, step, 3).mean((1, 3)); o = np.ones((h // step, w // step, 4), np.float16); o[..., :3] = p; env.append((o.view(np.uint16) & 0xffe0).tobytes())
        jobs.append(ex.submit(gz, kind, b''.join(env)))
    jobs.append(ex.submit(img, 'coilfloor', f'{src}/coilfloor.png', 80, 1024))
    for n in ('meta.json', 'mech.bin', 'ctx.bin'): jobs.append(ex.submit(gz, n.split('.')[0], open(f'{src}/{n}', 'rb').read()))
    for s in json.load(open(f'{src}/meta.json'))['sets']:
        for m, q in (('albedo', 82), ('normal', 84), ('orm', 80)):
            jobs.append(ex.submit(img, f'{s}_after_{m}', f'{tex}/{s}_after_{m}.png', q, res, f'{tex}/{s}_after_crust.png' if m == 'normal' else None)); jobs.append(ex.submit(img, f'{s}_before_{m}', f'{src}/{s}_before_{m}.png', q - 6, res))
    for s in ('turned', 'coat', 'crust'):
        for m, q in (('albedo', 80), ('normal', 82), ('orm', 78)): jobs.append(ex.submit(img, f'detail_{s}_{m}', f'{tex}/{s}_after_{m}.png', q, 1024))
    tot = 0
    for j in jobs: n, k = j.result(); tot += k; print(f'{n:28s} {k/1e6:7.2f} MB')
print(f'total {tot/1e6:.1f} MB (base64 {tot*4/3/1e6:.1f} MB)')

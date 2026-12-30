#!/usr/bin/env python3
"""基準素材（Wikimedia Commons の 1920px PNG）を描画用の JPEG 3 枚に変換する。

    python3 tools/convert_refs.py <PNG のあるフォルダ>

法線は 16bit で読み、自作側 (gen/bake.js) と同じ規則で傾きを 2^n 倍してから 8bit に落とす。
元の傾きが 8bit の 1 目盛りより小さい金属で、変換によるブロックノイズを基準側にだけ
背負わせないため。倍率は compare/refs/scale.json に書き、描画時に normalScale で戻す。
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image

src, dst = sys.argv[1], os.path.join(os.path.dirname(__file__), '..', 'compare', 'refs')
SETS = {'WoodFloor061': None, 'Fabric081A': 'AmbientOcclusion', 'Metal049C': None}
opts = dict(quality=93, subsampling=0)
scale = {}
for name, ao_name in SETS.items():
    p = lambda m: os.path.join(src, f'{name}_{m}.png')
    gray = lambda m: np.asarray(Image.open(p(m)).convert('L'))
    Image.open(p('Color')).convert('RGB').save(os.path.join(dst, f'{name}_Color.jpg'), **opts)
    raw = subprocess.run(['convert', p('NormalGL'), '-depth', '16', 'rgb:-'], capture_output=True, check=True).stdout
    w = Image.open(p('NormalGL')).size[0]
    v = np.frombuffer(raw, '<u2').reshape(w, w, 3) / 65535 * 2 - 1
    s = v[..., :2] / np.maximum(v[..., 2:], 1e-3)
    rms, gain = float(np.sqrt((s ** 2).sum(-1).mean())), 1
    while gain < 64 and rms * gain * 2 < 0.12:
        gain *= 2
    n = np.dstack([s * gain, np.ones((w, w))])
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    Image.fromarray(np.round((n * 0.5 + 0.5) * 255).astype('u1')).save(os.path.join(dst, f'{name}_NormalGL.jpg'), **opts)
    r = gray('Roughness')
    ao = gray(ao_name) if ao_name else np.full_like(r, 255)
    metal = gray('Metalness') if os.path.exists(p('Metalness')) else np.zeros_like(r)
    Image.fromarray(np.dstack([ao, r, metal])).save(os.path.join(dst, f'{name}_ORM.jpg'), **opts)
    scale[name] = {'normalScale': 1 / gain}
    print(name, 'slope rms %.4f' % rms, 'gain', gain)
json.dump(scale, open(os.path.join(dst, 'scale.json'), 'w'), indent=1)

#!/usr/bin/env python3
"""export_scene の出力を scene.glb にまとめる。 使い方: python3 pack.py <export の出力> <書き出し先フォルダ>"""
import io, os, sys, struct
import numpy as np
from PIL import Image
from glb import GLB, add_texture

Image.MAX_IMAGE_PIXELS = None
src, dst = sys.argv[1], sys.argv[2]
meta = [l.split() for l in open(os.path.join(src, 'parts.txt'))]
cam = np.array(meta[0][1:4], float)
vcol = np.asarray(Image.open(os.path.join(src, 'vcol.png')).convert('RGB')).reshape(-1, 3)
lin = np.where(np.arange(256) / 255 <= 0.04045, np.arange(256) / 255 / 12.92, ((np.arange(256) / 255 + 0.055) / 1.055) ** 2.4)
lin16 = np.round(lin * 65535).astype(np.uint16)

def raw(name):
    with open(os.path.join(src, name + '.raw'), 'rb') as f:
        w, h = struct.unpack('<ii', f.read(8))
        return np.frombuffer(f.read(), np.float32).reshape(h, w, 3)

def encode(img, fmt, **kw):
    b = io.BytesIO(); img.save(b, fmt, **kw); return b.getvalue()

def rgba_webp(name, alpha, q):
    rgb = Image.open(os.path.join(src, name + '.png')).convert('RGB')
    a = Image.fromarray(np.round(np.clip(raw(alpha)[..., 0], 0, 1) * 255).astype(np.uint8))
    rgb.putalpha(a)
    return encode(rgb, 'WEBP', quality=q, alpha_quality=92, method=6, exact=True)

g = GLB()

def far_squash(P):
    """数 km 先まである海と砂を、空の球 (半径 58 m) の内側へ寄せる。"""
    o = np.array([cam[0], 0, cam[2]])
    d = P - o
    r = np.linalg.norm(d[:, [0, 2]], axis=1)
    k = np.ones_like(r)
    far = r > 30
    k[far] = (30 + 24 * (1 - np.exp(-(r[far] - 30) / 150))) / r[far]
    return (o + d * k[:, None]).astype(np.float32)

ALPHA = dict(fin=0.86, sheer=0.40)
NEED_N = {'glass', 'gem', 'cornea', 'metal', 'pearl', 'scale'}

def mat(cls, tex=None, blend=False):
    m = dict(pbrMetallicRoughness=dict(metallicFactor=0, roughnessFactor=1), extensions=dict(KHR_materials_unlit={}), doubleSided=True)
    if tex is not None:
        m['pbrMetallicRoughness']['baseColorTexture'] = dict(index=tex)
    if blend:
        m['alphaMode'] = 'BLEND'
    if cls == 'cornea':
        m['pbrMetallicRoughness']['baseColorFactor'] = [1, 1, 1, 0.04]; m['alphaMode'] = 'BLEND'
    if cls == 'glass':
        m['pbrMetallicRoughness']['baseColorFactor'] = [1, 1, 1, 0.3]; m['alphaMode'] = 'BLEND'
    return g.material(cls, m)

for row in meta:
    if row[0] != 'part':
        continue
    name, nv, nt, vc = row[1], int(row[2]), int(row[3]), int(row[4])
    with open(os.path.join(src, name + '.bin'), 'rb') as f:
        def rd(dt):
            n = struct.unpack('<Q', f.read(8))[0]; return np.frombuffer(f.read(n), dt)
        P = rd(np.float32).reshape(-1, 3); N = rd(np.float32).reshape(-1, 3); I = rd(np.uint32); UV = rd(np.float32).reshape(-1, 2)
    assert len(P) == nv and len(I) == nt * 3
    attrs = {}
    if name in ('sand', 'sea'):
        P = far_squash(P)
        attrs['TEXCOORD_0'] = g.attr(np.ascontiguousarray(UV, np.float32))
        tex = add_texture(g, rgba_webp(name, 'sandrefl' if name == 'sand' else 'seaalpha', 88), 'image/webp')
        material = mat(name, tex, blend=(name == 'sea'))
    else:
        c = np.empty((nv, 4), np.uint16)
        c[:, :3] = lin16[vcol[vc:vc + nv]]
        c[:, 3] = round(ALPHA.get(name, 1) * 65535)
        attrs['COLOR_0'] = g.attr(c, normalized=True)
        material = mat(name, blend=name in ALPHA)
    attrs['POSITION'] = g.attr(np.ascontiguousarray(P, np.float32), minmax=True)
    if name in NEED_N:
        n8 = np.zeros((nv, 3), np.int8); n8[:] = np.round(np.clip(N, -1, 1) * 127)
        attrs['NORMAL'] = g.attr(n8, normalized=True)
    g.mesh(name, attrs, g.index(I, nv), material, extras=dict(cls=name))
    print(f'{name:8s} {nt:8d} tris')

# 空: 正距円筒テクスチャを貼った内向きの球 (仰角 -10 度より下は端の色を延ばす)
NU, NVs, R = 96, 48, 58.0
u = np.linspace(0, 1, NU + 1); el = np.radians(np.linspace(90, -90, NVs + 1))
U, E = np.meshgrid(u, el); az = (U - 0.5) * 2 * np.pi
P = np.stack([np.sin(az) * np.cos(E), np.sin(E), -np.cos(az) * np.cos(E)], -1).reshape(-1, 3) * R + np.array([cam[0], 0, cam[2]])
V = np.clip((90 - np.degrees(E)) / 100, 0, 1)
UV = np.stack([U, V], -1).reshape(-1, 2)
I = []
for j in range(NVs):
    for i in range(NU):
        a = j * (NU + 1) + i
        I += [a, a + 1, a + NU + 2, a, a + NU + 2, a + NU + 1]
sky = Image.open(os.path.join(src, 'sky.png')).convert('RGB').resize((4096, 1138))
tex = add_texture(g, encode(sky, 'JPEG', quality=92), 'image/jpeg', repeat_u=True)
P = np.ascontiguousarray(P, np.float32); UV = np.ascontiguousarray(UV, np.float32)
g.mesh('sky', dict(POSITION=g.attr(P, minmax=True), TEXCOORD_0=g.attr(UV)), g.index(np.array(I, np.uint32), len(P)), mat('sky', tex), extras=dict(cls='sky'))

out = os.path.join(dst, 'scene.glb')
g.write(out)
tris = sum(int(r[3]) for r in meta if r[0] == 'part') + len(I) // 3
print(f'total {tris} tris, {os.path.getsize(out) / 1e6:.1f} MB')

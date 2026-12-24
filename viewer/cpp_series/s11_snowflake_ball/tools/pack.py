#!/usr/bin/env python3
"""scene.bin + floor.png + sky.png + lights.json -> raw.glb (then compressed with gltfpack)."""
import io, json, struct, sys, pathlib
import numpy as np
from PIL import Image
W = pathlib.Path(sys.argv[1]); out = pathlib.Path(sys.argv[2])
data = (W / 'scene.bin').read_bytes(); off = 0
def u32():
    global off; v = struct.unpack_from('<I', data, off)[0]; off += 4; return v
def arr(dtype, n):
    global off; a = np.frombuffer(data, dtype, n, off); off += a.nbytes; return a
bin_ = bytearray(); views = []; accs = []; meshes = []; nodes = []; mats = []; images = []; textures = []
def view(b, target=None):
    while len(bin_) % 4: bin_.append(0)
    v = {'buffer': 0, 'byteOffset': len(bin_), 'byteLength': len(b)}
    if target: v['target'] = target
    bin_.extend(b); views.append(v); return len(views) - 1
def acc(a, ctype, typ, target=34962, norm=False, mm=False):
    d = {'bufferView': view(a.tobytes(), target), 'componentType': ctype, 'count': len(a), 'type': typ}
    if norm: d['normalized'] = True
    if mm: d['min'] = a.min(0).tolist(); d['max'] = a.max(0).tolist()
    accs.append(d); return len(accs) - 1
def lin(c): return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
tris = 0
for _ in range(u32()):
    n = u32(); name = data[off:off + n].decode(); off += n
    nv, ni, huv = u32(), u32(), u32()
    P = arr('<f4', nv * 3).reshape(-1, 3); N = arr('<f4', nv * 3).reshape(-1, 3).copy(); C = arr('<f4', nv * 4).reshape(-1, 4)
    UV = arr('<f4', nv * 2).reshape(-1, 2) if huv else None; I = arr('<u4', ni)
    l = np.linalg.norm(N, axis=1); N[l < 1e-6] = (0, 1, 0); l[l < 1e-6] = 1; N /= l[:, None]
    col = C.copy(); col[:, :3] = lin(np.clip(C[:, :3], 0, 1))
    at = {'POSITION': acc(P, 5126, 'VEC3', mm=True), 'NORMAL': acc(N, 5126, 'VEC3')}
    m = {'name': name, 'extensions': {'KHR_materials_unlit': {}}, 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': 1}, 'extras': {'cls': name}}
    if name == 'embroidery':
        at['TEXCOORD_0'] = acc(UV.copy(), 5126, 'VEC2'); at['COLOR_0'] = acc((col * 65535 + .5).astype('<u2'), 5123, 'VEC4', norm=True)
        mask = Image.fromarray(np.fromfile(W / 'embroidery.raw', np.uint8).reshape(1536, 4096))
        im = Image.new('RGBA', mask.size, (255, 255, 255, 0)); im.putalpha(mask); b = io.BytesIO(); im.save(b, 'PNG', optimize=True)
        images.append({'bufferView': view(b.getvalue()), 'mimeType': 'image/png'}); textures.append({'source': len(images) - 1})
        m['pbrMetallicRoughness']['baseColorTexture'] = {'index': len(textures) - 1}; m['alphaMode'] = 'MASK'; m['alphaCutoff'] = .35; m['doubleSided'] = True
    elif UV is not None:
        at['TEXCOORD_0'] = acc(UV, 5126, 'VEC2')
        b = io.BytesIO(); Image.open(W / (name + '.png')).convert('RGB').save(b, 'JPEG', quality=90)
        images.append({'bufferView': view(b.getvalue()), 'mimeType': 'image/jpeg'}); textures.append({'source': len(images) - 1})
        m['pbrMetallicRoughness']['baseColorTexture'] = {'index': len(textures) - 1}
    else:
        at['COLOR_0'] = acc((col * 65535 + .5).astype('<u2'), 5123, 'VEC4', norm=True)
    if name in ('hair', 'lash', 'brow', 'satin', 'bodiceSatin', 'tulle', 'lace', 'wire', 'sky', 'floor', 'thread', 'crack'): m['doubleSided'] = True
    if name in ('tulle', 'lace', 'flake', 'cornea'):
        m['alphaMode'] = 'BLEND'; m['pbrMetallicRoughness']['baseColorFactor'] = [1, 1, 1, {'flake': .6, 'cornea': .08}.get(name, 1)]
    mats.append(m)
    meshes.append({'name': name, 'primitives': [{'attributes': at, 'indices': acc(I.astype('<u4'), 5125, 'SCALAR', 34963), 'material': len(mats) - 1}]})
    nodes.append({'name': name, 'mesh': len(meshes) - 1, 'extras': {'cls': name}}); tris += ni // 3
lights = json.loads((W / 'lights.json').read_text())
gl = {'asset': {'version': '2.0', 'generator': 'export_scene.cpp + pack.py'}, 'extensionsUsed': ['KHR_materials_unlit'],
      'scene': 0, 'scenes': [{'nodes': list(range(len(nodes))), 'extras': lights}], 'nodes': nodes, 'meshes': meshes, 'materials': mats,
      'images': images, 'textures': textures, 'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(bin_)}]}
while len(bin_) % 4: bin_.append(0)
gl['buffers'][0]['byteLength'] = len(bin_)
j = json.dumps(gl, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
out.write_bytes(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(bin_)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(bin_), 0x004E4942) + bin_)
print('triangles', tris, 'bytes', out.stat().st_size)

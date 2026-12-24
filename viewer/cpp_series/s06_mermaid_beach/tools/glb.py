"""最小の GLB 書き出し器 (viewer/tsumugi/tools/glb.py を流用し、画像の埋め込みを追加)。"""
import json, struct
import numpy as np, meshoptimizer as mo
mo.encode_vertex_version(0)   # EXT_meshopt_compression は頂点符号 v0 のみ
CT = {np.dtype('int8'): 5120, np.dtype('uint8'): 5121, np.dtype('int16'): 5122, np.dtype('uint16'): 5123, np.dtype('uint32'): 5125, np.dtype('float32'): 5126}
TY = {1: 'SCALAR', 2: 'VEC2', 3: 'VEC3', 4: 'VEC4'}
class GLB:
    def __init__(s): s.bin = bytearray(); s.fb = 0; s.j = dict(asset=dict(version='2.0', generator='s06-export'), scene=0, scenes=[dict(nodes=[])], nodes=[], meshes=[], materials=[], accessors=[], bufferViews=[]); s.ext = set(); s.req = set()
    def _push(s, data, count, stride, mode, target):
        while len(s.bin) % 4: s.bin.append(0)
        off = len(s.bin); s.bin += data; full = count * stride
        v = dict(buffer=1, byteOffset=s.fb, byteLength=full, extensions=dict(EXT_meshopt_compression=dict(buffer=0, byteOffset=off, byteLength=len(data), byteStride=stride, count=count, mode=mode)))
        if target: v['target'] = target
        if target == 34962: v['byteStride'] = stride
        s.fb += (full + 3) // 4 * 4; s.j['bufferViews'].append(v); s.ext.add('EXT_meshopt_compression'); s.req.add('EXT_meshopt_compression'); return len(s.j['bufferViews']) - 1
    def attr(s, a, normalized=False, minmax=False, target=34962):
        a = np.ascontiguousarray(a)
        if a.ndim == 1: a = a[:, None]
        n, k = a.shape; size = a.dtype.itemsize * k; stride = (size + 3) // 4 * 4
        raw = np.zeros((n, stride), np.uint8); raw[:, :size] = a.view(np.uint8).reshape(n, size)
        enc = mo.encode_vertex_buffer(raw, n, stride)
        bv = s._push(enc, n, stride, 'ATTRIBUTES', target)
        ac = dict(bufferView=bv, componentType=CT[a.dtype], count=n, type=TY[k])
        if normalized: ac['normalized'] = True
        if minmax: ac['min'] = a.min(0).tolist(); ac['max'] = a.max(0).tolist()
        s.j['accessors'].append(ac); return len(s.j['accessors']) - 1
    def index(s, I, nv):
        I = np.ascontiguousarray(I.ravel(), np.uint32); enc = mo.encode_index_buffer(I, len(I), nv)
        bv = s._push(enc, len(I), 4, 'TRIANGLES', 34963); s.j['accessors'].append(dict(bufferView=bv, componentType=5125, count=len(I), type='SCALAR')); return len(s.j['accessors']) - 1
    def line_index(s, I, nv):
        I = np.ascontiguousarray(I.ravel(), np.uint32); enc = mo.encode_index_sequence(I, len(I), nv)
        bv = s._push(enc, len(I), 4, 'INDICES', 34963); s.j['accessors'].append(dict(bufferView=bv, componentType=5125, count=len(I), type='SCALAR')); return len(s.j['accessors']) - 1
    def material(s, name, m):
        for i, x in enumerate(s.j['materials']):
            if x['name'] == name: return i
        s.j['materials'].append(dict(m, name=name))
        for e in m.get('extensions', {}): s.ext.add(e)
        return len(s.j['materials']) - 1
    def mesh(s, name, attrs, idx, mat, node=None, mode=4, extras=None, inst=None):
        p = dict(attributes=attrs, material=mat, mode=mode)
        if idx is not None: p['indices'] = idx
        s.j['meshes'].append(dict(name=name, primitives=[p])); n = dict(name=name, mesh=len(s.j['meshes']) - 1)
        if node: n.update(node)
        if extras: n['extras'] = extras
        if inst: n['extensions'] = dict(EXT_mesh_gpu_instancing=dict(attributes=inst)); s.ext.add('EXT_mesh_gpu_instancing'); s.req.add('EXT_mesh_gpu_instancing')
        s.j['nodes'].append(n); s.j['scenes'][0]['nodes'].append(len(s.j['nodes']) - 1)
    def write(s, path, extras=None):
        while len(s.bin) % 4: s.bin.append(0)
        if extras: s.j['scenes'][0]['extras'] = extras
        s.j['buffers'] = [dict(byteLength=len(s.bin)), dict(byteLength=max(s.fb, 4), extensions=dict(EXT_meshopt_compression=dict(fallback=True)))]
        s.ext.add('KHR_mesh_quantization'); s.req.add('KHR_mesh_quantization'); s.j['extensionsUsed'] = sorted(s.ext); s.j['extensionsRequired'] = sorted(s.req)
        js = json.dumps(s.j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
        with open(path, 'wb') as f:
            f.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(s.bin))); f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js); f.write(struct.pack('<II', len(s.bin), 0x004E4942)); f.write(s.bin)

def add_texture(g, data, mime, repeat_u=False):
    """画像をバッファに埋め込んでテクスチャ番号を返す。"""
    while len(g.bin) % 4: g.bin.append(0)
    off = len(g.bin); g.bin += data
    g.j['bufferViews'].append(dict(buffer=0, byteOffset=off, byteLength=len(data)))
    g.j.setdefault('images', []).append(dict(bufferView=len(g.j['bufferViews']) - 1, mimeType=mime))
    g.j.setdefault('samplers', []).append(dict(magFilter=9729, minFilter=9987, wrapS=10497 if repeat_u else 33071, wrapT=33071))
    t = dict(sampler=len(g.j['samplers']) - 1)
    if mime == 'image/webp':
        t['extensions'] = dict(EXT_texture_webp=dict(source=len(g.j['images']) - 1)); g.ext.add('EXT_texture_webp'); g.req.add('EXT_texture_webp')
    else:
        t['source'] = len(g.j['images']) - 1
    g.j.setdefault('textures', []).append(t)
    return len(g.j['textures']) - 1

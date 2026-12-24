#!/usr/bin/env python3
"""export.cpp の出力(scene.bin と PNG)を GLB にまとめる。使い方: pack.py <raw ディレクトリ> <出力フォルダ>
必要: numpy, meshoptimizer, pillow, scipy"""
import io, struct, sys, os
import numpy as np, meshoptimizer as mo
from PIL import Image
from scipy.spatial.transform import Rotation
from glb import GLB, image_view

raw, out = sys.argv[1], sys.argv[2]
def srgb2lin(c): return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
vcol = np.asarray(Image.open(f'{raw}/vcol.png').convert('RGB')).reshape(-1, 3)
f = open(f'{raw}/scene.bin', 'rb')
def rd(dt, n): return np.frombuffer(f.read(np.dtype(dt).itemsize * n), dt)
def u32(): return struct.unpack('<I', f.read(4))[0]

g = GLB(); g.j['asset']['generator'] = 's01-glass-shoes-export'
CLASS = [('glass_cornea', 'cornea'), ('glass_crystal', 'crystal'), ('glass_gem', 'gem'), ('glass_water', 'water'), ('glass_prism', 'crystal'), ('glass_', 'glass')]
ALPHA = {'tulle': .62, 'lace': .9}
tris = 0; col_at = 0; stats = []

def quantize(P):
    lo, hi = P.min(0), P.max(0); c = (lo + hi) / 2; s = max(float((hi - lo).max()) / 2, 1e-6)
    return np.round((P - c) / s * 32767).astype(np.int16), c, s

for _ in range(u32()):
    name = f.read(u32()).decode(); kind, nP, nF, nc, ninst = (u32() for _ in range(5))
    sig = rd('f4', 3); ior = float(rd('f4', 1)[0])
    P = rd('f4', nP * 3).reshape(-1, 3); N = rd('f4', nP * 3).reshape(-1, 3); I = rd('u4', nF * 3).copy()
    X = rd('f4', ninst * 12).reshape(-1, 4, 3)
    C = vcol[col_at:col_at + nc]; col_at += nc
    # 頂点キャッシュ順に並べ替えると圧縮が効く
    I2 = np.zeros_like(I); mo.optimize_vertex_cache(I2, I, len(I), nP); I = I2
    order = np.full(nP, -1); uniq, first = np.unique(I, return_index=True); uniq = uniq[np.argsort(first)]; order[uniq] = np.arange(len(uniq))
    I = order[I].astype(np.uint32); P = P[uniq]; N = N[uniq]
    Q, c, s = quantize(P)
    attrs = dict(POSITION=g.attr(Q, normalized=True, minmax=True))
    idx = g.index(I, len(uniq))
    n = dict(); inst = None; extras = dict(cls=name)
    if kind == 0:
        C = C[uniq]
        attrs['COLOR_0'] = g.attr(np.round(srgb2lin(C / 255.) * 65535).astype(np.uint16), normalized=True)
        a = ALPHA.get(name, 1.)
        m = dict(pbrMetallicRoughness=dict(baseColorFactor=[1, 1, 1, a], metallicFactor=0, roughnessFactor=1), doubleSided=True, extensions=dict(KHR_materials_unlit={}))
        if a < 1: m['alphaMode'] = 'BLEND'
        mat = g.material(name, m)
        n = dict(translation=c.tolist(), scale=[s, s, s]); tris += nF
    else:
        cls = next(v for k, v in CLASS if name.startswith(k))
        Ni = np.round(N * 127).astype(np.int8); attrs['NORMAL'] = g.attr(Ni, normalized=True)
        # 吸収係数から「1 cm で透過する色」を作る
        tint = np.exp(-sig * .012); extras = dict(cls=cls, sig=[round(float(v), 3) for v in sig], ior=round(ior, 3))
        key = f'{cls}_' + '_'.join(f'{v:.2f}' for v in tint)
        m = dict(pbrMetallicRoughness=dict(baseColorFactor=[1, 1, 1, 1], metallicFactor=0, roughnessFactor=.02), doubleSided=False,
                 extensions=dict(KHR_materials_transmission=dict(transmissionFactor=1.), KHR_materials_ior=dict(ior=max(ior, 1.)),
                                 KHR_materials_volume=dict(thicknessFactor=.004, attenuationDistance=.012, attenuationColor=[float(max(v, .001)) for v in tint])))
        mat = g.material(key, m)
        T, R, S = [], [], []
        for x in X:
            M = x[:3].T.astype(np.float64); t = x[3].astype(np.float64)
            sc = np.linalg.norm(M, axis=0)
            if np.linalg.det(M) < 0: sc[0] = -sc[0]
            rot = Rotation.from_matrix(M / sc)
            T.append(t + M @ c); R.append(rot.as_quat()); S.append(sc * s)
        T, R, S = (np.array(v, np.float32) for v in (T, R, S))
        def plain(a):
            return g.attr(a, target=None)
        inst = dict(TRANSLATION=plain(T), ROTATION=plain(R), SCALE=plain(S)); tris += nF * ninst
    g.mesh(name, attrs, idx, mat, node=n, extras=extras, inst=inst)
    stats.append((name, nF, ninst, len(uniq)))

# 床(焼き込みテクスチャの平面 2 枚)
for name, x0, x1, z0, z1, y in [('floor_in', -2.1, 2.1, -.44, 3.4, 0.), ('floor_out', -3.0, 3.6, -3.3, 6.4, -.003)]:
    b = io.BytesIO(); Image.open(f'{raw}/{name}.png').convert('RGB').save(b, 'JPEG', quality=90, optimize=True)
    g.j.setdefault('images', []).append(dict(bufferView=image_view(g, b.getvalue()), mimeType='image/jpeg'))
    g.j.setdefault('samplers', [dict(wrapS=33071, wrapT=33071)])
    g.j.setdefault('textures', []).append(dict(source=len(g.j['images']) - 1, sampler=0))
    P = np.array([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], np.float32)
    UV = np.array([[0, 0], [1, 0], [1, 1], [0, 1]], np.float32)
    mat = g.material(name, dict(pbrMetallicRoughness=dict(baseColorTexture=dict(index=len(g.j['textures']) - 1), metallicFactor=0, roughnessFactor=1), extensions=dict(KHR_materials_unlit={})))
    g.mesh(name, dict(POSITION=g.attr(P, minmax=True), TEXCOORD_0=g.attr(UV)), g.index(np.array([0, 2, 1, 0, 3, 2]), 4), mat, extras=dict(cls='floor'))
    tris += 2

flames = [list(map(float, l.split())) for l in open(f'{raw}/flames.txt') if l.strip()]
g.write(f'{out}/scene.glb', extras=dict(flames=flames, triangles=int(tris)))
for name, q in [('sky', 92), ('env_room', 92)]:
    Image.open(f'{raw}/{name}.png').convert('RGB').save(f'{out}/{name}.jpg', quality=q, optimize=True)
for s_ in stats: print('%-28s tris %7d x%-4d verts %d' % s_)
print('triangles (instances counted):', tris)
print('scene.glb: %.1f MB' % (os.path.getsize(f'{out}/scene.glb') / 1e6))

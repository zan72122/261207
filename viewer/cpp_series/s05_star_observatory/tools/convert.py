#!/usr/bin/env python3
"""s05 星を瓶につめる天文台 → scene.glb + env.png
   python3 convert.py <元作品の場所> <作業ディレクトリ>   （先に build_export.sh を実行しておく）"""
import sys, os, json, struct, subprocess, math
import numpy as np
import meshoptimizer as mo
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glb import GLB

HERE = os.path.dirname(os.path.abspath(__file__)); VIEW = os.path.dirname(HERE)
SRC, WORK = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
RANGE = 16.0          # COLOR_0 に入れる放射輝度（露出込み）の上限
EX = 2.2              # 元のカットの露出

# ---------------------------------------------------------------- 読み込み
F = open(WORK + '/scene.bin', 'rb')
def u32(): return struct.unpack('<I', F.read(4))[0]
def arr(dt, k=1):
    n = u32(); a = np.fromfile(F, dt, n * k); return a.reshape(n, k) if k > 1 else a
COL = np.dtype([('base', '<f4', 3), ('emit', '<f4', 3), ('rough', '<f4'), ('metal', '<f4'), ('alpha', '<f4'), ('coat', '<f4')])
mats = []
for _ in range(u32()):
    n = F.read(u32()).decode(); mats.append((n, u32()))
eye = np.fromfile(F, '<f4', 3)
geos = []
for gi in range(u32()):
    g = dict(type=u32(), mat=u32(), owner=u32() - 1); g['name'] = mats[g['mat']][0]
    if g['type'] == 0: g.update(P=arr('<f4', 3), N=np.nan_to_num(arr('<f4', 3)), I=arr('<u4', 3), C=arr(COL))
    elif g['type'] == 1: g.update(P=arr('<f4', 4), I=arr('<u4'), A=arr('<f4', 4), C=arr(COL))
    else: g.update(P=arr('<f4', 4), C=arr(COL))
    for f in ('base', 'emit', 'rough', 'metal', 'alpha', 'coat'): g['C'][f] = np.nan_to_num(g['C'][f], posinf=50.0, neginf=0.0)
    geos.append(g)
INST = np.dtype([('obj', '<u4'), ('x', '<f4', (4, 3)), ('a', '<f4', 4)])
insts = np.fromfile(F, INST, u32())
STAR = np.fromfile(F, '<f4', 7 * 6).reshape(7, 2, 3)
first_prin_geo = next(i for i, g in enumerate(geos) if g['name'] == 'skin')
first_prin_obj = next(g['owner'] for g in geos if g['name'] == 'canthus')
for i, g in enumerate(geos):
    g['rig'] = 1 if (g['owner'] < 0 and i >= first_prin_geo) or g['owner'] >= first_prin_obj else 0
head_c = eye + np.array([0, -0.03, -0.04], np.float32)
print('loaded', len(geos), 'geos', len(insts), 'instances; eye', eye)

# ---------------------------------------------------------------- 道具
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def compact(I, *attrs):
    used, inv = np.unique(I, return_inverse=True)
    return inv.reshape(-1, 3).astype(np.uint32), [a[used] for a in attrs]
def weld(P, N, C, I, by_color=True):
    """同じ位置・近い法線・同じ色の頂点をまとめる（簡略化で割れないように）"""
    key = np.concatenate([np.round(P * 2e5), np.round(N * 4), np.round(C['base'] * (60 if by_color else 0))], 1).astype(np.int64)
    _, f, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    J = inv.ravel()[I].astype(np.uint32)
    J = J[(J[:, 0] != J[:, 1]) & (J[:, 1] != J[:, 2]) & (J[:, 0] != J[:, 2])]
    return P[f], N[f], C[f], J
def simplify(P, I, target, lock=False):
    if len(I) <= target: return I
    idx = np.ascontiguousarray(I.ravel(), np.uint32); out = np.zeros_like(idx)
    n = mo.simplify(out, idx, np.ascontiguousarray(P, np.float32), target_index_count=target * 3, target_error=1.0,
                    options=1 if lock else 0)
    J = out[:n].reshape(-1, 3).copy()
    print('  simplify', len(I), '->', len(J), 'target', target)
    if len(J) > target * 1.6 and not lock:          # 部品が細かく分かれていて縮まないときは粗い方法
        n = mo.simplify_sloppy(out, idx, np.ascontiguousarray(P, np.float32), target_index_count=target * 3, target_error=1.0)
        J = out[:n].reshape(-1, 3).copy()
    return J

# ---------------------------------------------------------------- 焼き込みの問い合わせ
Q = []; QN = [0]
def query(P, N, rig, kind=0):
    n = len(P); a = np.zeros(n, np.dtype([('p', '<f4', 3), ('n', '<f4', 3), ('rig', '<i4'), ('kind', '<i4')]))
    N = np.nan_to_num(np.asarray(N, np.float32)); l = np.linalg.norm(N, axis=1); N = np.where(l[:, None] > 1e-3, N / np.maximum(l, 1e-9)[:, None], np.array([0, 1, 0], np.float32))
    a['p'] = np.nan_to_num(P); a['n'] = N; a['rig'] = rig; a['kind'] = kind
    Q.append(a); s = slice(QN[0], QN[0] + n); QN[0] += n; return s

# ---------------------------------------------------------------- 目など（配置数が少なく大きい網）は世界座標の実体にする
EXPAND = ('sclera', 'cornea', 'conjunctiva', 'canthus', 'scale')
extra = []
for gi, g in enumerate(geos):
    if g['owner'] >= 0 and g['name'] in EXPAND:
        for x in insts['x'][insts['obj'] == g['owner']]:
            e = dict(g); e['owner'] = -1
            e['P'] = (g['P'] @ x[:3] + x[3]).astype(np.float32)
            M = x[:3].T.astype(np.float64); nm = np.linalg.inv(M).T
            n_ = g['N'] @ nm.T; e['N'] = (n_ / np.maximum(np.linalg.norm(n_, axis=1, keepdims=True), 1e-12)).astype(np.float32)
            if np.linalg.det(M) < 0: e['I'] = g['I'][:, ::-1].copy()
            extra.append((gi, e))
# ドレスは全景の照明（月明かりあり）、顔と肌と髪は寄りの照明で焼く
for g in geos:
    if g['name'] in ('satin', 'tulle', 'sleeve', 'bodiceSatin', 'piping'): g['rig'] = 0

# ---------------------------------------------------------------- 非インスタンスのメッシュ
# 目標三角形数（材質名）。None = 削らない
def target_for(g, n):
    name = g['name']
    t = dict(satin=34000, tulle=24000, sleeve=14000, bodiceSatin=14000)     # ドレスは照明の組に関係なく削る
    if name in t: return t[name]
    if name == 'piping': return max(1200, int(n * .25))
    if g['rig'] == 1: return None
    if name == 'leather': return 30000
    if name == 'paper': return max(1500, int(n * .15))
    if name == 'domePaint' and n > 50000: return 30000
    if name == 'glass': return 14000
    return max(min(n, 2500), int(n * .2))

meshes = []
for gi, g in list(enumerate(geos)) + extra:
    if g['owner'] >= 0 or g['type'] != 0: continue
    name = g['name']; P, N, I, C = g['P'], g['N'], g['I'], g['C']
    cloth = name in ('satin', 'tulle', 'sleeve', 'bodiceSatin')
    P, N, C, I = weld(P, N, C, I, by_color=not cloth)
    if name == 'skin':
        d = np.linalg.norm(P[I].mean(1) - head_c, axis=1)
        eyef = unit((eye - head_c) * np.array([1, 0, 1], np.float32))
        front = (P[I].mean(1) - head_c) @ eyef
        k_ = (d < .155) & (front > -.015)          # 顔・耳・あご。後頭部（髪の下）は別に簡略化
        keep, rest = I[k_], I[~k_]
        rest = simplify(P, rest, 30000, lock=True)
        print('skin: face kept', len(keep), 'rest ->', len(rest))
        I = np.concatenate([keep, rest])
    else:
        t = target_for(g, len(I))
        if t: I = simplify(P, I, t)
    I, (P, N, C) = compact(I, P, N, C)
    if name in ('satin', 'tulle'): N = -N       # 元の法線は内向き（パストレーサーは視線側に裏返すので問題にならない）
    m = dict(name=f'{name}_{gi}', mat=name, rig=g['rig'], P=P, N=N, I=I, C=C)
    if mats[g['mat']][1] != 1:   # 透明体は焼かない
        m['q'] = query(P, N, g['rig'])
    meshes.append(m)

# ---------------------------------------------------------------- インスタンス
def xform(x, P):  # x: (4,3) = c0,c1,c2,t
    return P @ x[:3] + x[3]
def trs(X):
    R = X[:, :3, :].transpose(0, 2, 1).astype(np.float64)   # 列 = c0 c1 c2
    s = np.linalg.norm(R, axis=1); det = np.linalg.det(R)
    s[:, 0] *= np.where(det < 0, -1, 1)
    R = R / s[:, None, :]
    from scipy.spatial.transform import Rotation
    q = Rotation.from_matrix(R).as_quat()
    return X[:, 3].astype(np.float32), q.astype(np.float32), s.astype(np.float32)

objs = []
by_obj = {}
for k, I_ in enumerate(insts): by_obj.setdefault(int(I_['obj']), []).append(k)
obj_target = dict(glass=440, cork=100, label=100, rope=200, brass=270, star=128, starSugar=40, scale=1500, brassDark=None, thread=10)
for gi, g in enumerate(geos):
    if g['owner'] < 0 or g['name'] in EXPAND: continue
    ids = by_obj.get(g['owner'])
    if not ids: continue
    X = insts['x'][ids]; A = insts['a'][ids]; name = g['name']
    o = dict(name=f'{name}_{gi}', mat=name, rig=g['rig'], X=X, A=A, type=g['type'])
    if g['type'] == 0:
        P, N, C, I = weld(g['P'], g['N'], g['C'], g['I'])
        t = obj_target.get(name)
        if t and (g['rig'] == 0 or name == 'thread'): I = simplify(P, I, t)
        I, (P, N, C) = compact(I, P, N, C)
        o.update(P=P, N=N, I=I, C=C)
        cen = P.mean(0)
    else:
        o.update(S=g['P'], C=g['C']); cen = np.zeros(3, np.float32)
    if name not in ('glass', 'star', 'starSugar', 'spark', 'glow', 'crystal', 'gem', 'cornea'):
        pos = np.array([xform(x, cen) for x in X], np.float32)
        # 代表の向き：部屋の内側かつやや上。姫の刺繍は体の外向き
        if g['rig'] == 1: nv = unit(pos - np.array([eye[0], 0, eye[2] - .05], np.float32)) * [1, 0, 1] + [0, .5, .3]
        else: nv = unit(np.array([0, 2.0, 1.0], np.float32) - pos) + [0, .2, 0]
        o['q'] = query(pos + unit(nv.astype(np.float32)) * .012, unit(nv.astype(np.float32)), g['rig'], 3)
    objs.append(o)

# ---------------------------------------------------------------- 曲線（髪・眉・睫毛・紐）
def strands(g):
    starts = np.flatnonzero(g['A'][:, 0] < 1e-6); ends = np.append(starts[1:], len(g['A']))
    return starts, ends
def ribbonize(g, every, nseg, width, tube=False, taper=True):
    """戻り値: 中心点 P, 接線 T, 外向き N, 色, 三角形"""
    st, en = strands(g); sel = np.arange(0, len(st), every)
    u = np.linspace(0, 1, nseg + 1)
    L = en[sel] - st[sel]
    seg = st[sel][:, None] + np.minimum((u[None] * L[:, None]).astype(int), L[:, None] - 1)
    fr = np.clip(u[None] * L[:, None] - (seg - st[sel][:, None]), 0, 1)[..., None]
    a = g['P'][g['I'][seg] + 1, :3]; b = g['P'][g['I'][seg] + 2, :3]
    C = a + (b - a) * fr.astype(np.float32)                 # (s, n+1, 3)
    T = unit(np.gradient(C, axis=1))
    out = C - head_c.astype(np.float32); out = unit(out - T * (out * T).sum(-1, keepdims=True))
    S = unit(np.cross(T, out))
    w = (width * (1 - .8 * np.clip((u - .6) / .4, 0, 1)) if taper else np.full(nseg + 1, width))[None, :, None]
    if tube:
        V = np.stack([C + (S * math.cos(t) + out * math.sin(t)) * w * .5 for t in (0, 2.094, 4.189)], 2)
        NN = np.stack([S * math.cos(t) + out * math.sin(t) for t in (0, 2.094, 4.189)], 2); k = 3
    else:
        V = np.stack([C - S * w * .5, C + S * w * .5], 2); NN = np.stack([out, out], 2); k = 2
    ns, nv = V.shape[0], nseg + 1
    base = (np.arange(ns) * nv * k)[:, None, None]
    i = np.arange(nseg)[None, :, None] * k; j = np.arange(k if tube else 1)[None, None, :]
    j1 = (j + 1) % k
    q0, q1, q2, q3 = base + i + j, base + i + j1, base + i + k + j1, base + i + k + j
    I = np.concatenate([np.stack([q0, q1, q2], -1).reshape(-1, 3), np.stack([q0, q2, q3], -1).reshape(-1, 3)]).astype(np.uint32)
    Tn = np.repeat(T[:, :, None], k, 2)
    Col_ = np.repeat(np.repeat(g['C'][seg][:, :, None], k, 2), 1, 0)
    return V.reshape(-1, 3).astype(np.float32), Tn.reshape(-1, 3).astype(np.float32), NN.reshape(-1, 3).astype(np.float32), Col_.reshape(-1), I

hair_i = 0
for gi, g in enumerate(geos):
    if g['type'] != 1: continue
    name = g['name']; kw = {}
    if name == 'hair':
        kw = [dict(every=14, nseg=12, width=.0016), dict(every=1, nseg=24, width=.00028), dict(every=1, nseg=4, width=.00011)][hair_i]; hair_i += 1
    elif name == 'lash': kw = dict(every=1, nseg=5, width=.00016, tube=True)
    elif name == 'brow': kw = dict(every=1, nseg=4, width=.000075)
    elif name == 'rope': kw = dict(every=1, nseg=12, width=.00090, tube=True, taper=False)
    else:  # 紙（羽の枝と緩衝材）
        r = float(g['P'][:, 3].max()); kw = dict(every=1, nseg=2, width=r * 2, tube=r > .0005)
    V, T, N, C, I = ribbonize(g, **kw)
    m = dict(name=f'{name}_{gi}', mat=name, rig=g['rig'], P=V, N=N, I=I, C=C)
    if name == 'hair': m['T'] = T
    m['q'] = query(V, N, g['rig'], 3 if name in ('hair', 'brow', 'lash') else 0)
    meshes.append(m); print('curves', m['name'], len(I))

# ---------------------------------------------------------------- 球（真珠・きらめき・空の星）
def icosa(sub):
    t = (1 + 5 ** .5) / 2
    V = unit(np.array([[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]], np.float32))
    I = np.array([[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]], np.uint32)
    for _ in range(sub):
        V = list(V); cache = {}; J = []
        def mid(a, b):
            k = (min(a, b), max(a, b))
            if k not in cache: cache[k] = len(V); V.append(unit((V[a] + V[b]) / 2))
            return cache[k]
        for a, b, c in I:
            ab, bc, ca = mid(a, b), mid(b, c), mid(c, a); J += [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]]
        V = np.array(V, np.float32); I = np.array(J, np.uint32)
    return V.astype(np.float32), I
OCT_P = np.array([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], np.float32)
TET_P = unit(np.array([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], np.float32)).astype(np.float32)
TET_I = np.array([[0, 1, 2], [0, 3, 1], [0, 2, 3], [1, 3, 2]], np.uint32)
OCT_I = np.array([[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]], np.uint32)
spheres = []
for gi, g in enumerate(geos):
    if g['type'] != 2 or g['owner'] >= 0: continue
    name = g['name']; S = g['P']; C = g['C']
    V, I = icosa(0) if name == 'brass' or (name == 'pearl' and np.median(S[:, 3]) > .0028) else ((OCT_P, OCT_I) if name == 'pearl' else (TET_P, TET_I))
    s = dict(name=f'{name}_{gi}', mat=name, rig=g['rig'], P=V, I=I, T=S[:, :3].copy(), S=S[:, 3].copy(), C=C)
    if name == 'skyStar': s.update(P=TET_P, I=TET_I)
    if name != 'skyStar':
        nv = unit(np.array([0, 1.8, 2.0], np.float32) - S[:, :3])
        s['q'] = query(S[:, :3] + nv * (S[:, 3:] + .002), nv, g['rig'], 3)
    spheres.append(s)

# ---------------------------------------------------------------- 環境（映り込みと空）
def cube_dirs(n):
    t = (np.arange(n) + .5) / n * 2 - 1; u, v = np.meshgrid(t, t); o = np.ones_like(u)
    faces = [(o, -v, -u), (-o, -v, u), (u, o, v), (u, -o, -v), (u, -v, o), (-u, -v, -o)]
    return unit(np.stack([np.stack(f, -1) for f in faces]).reshape(-1, 3).astype(np.float32))
RN, SN = 64, 256
rd = cube_dirs(RN); probe = np.array([eye[0] + .25, 1.45, eye[2] + .55], np.float32)
q_ref = query(np.tile(probe, (len(rd), 1)), rd, 0, 1)
sd = cube_dirs(SN); q_sky = query(np.zeros_like(sd), sd, 0, 2)

# ---------------------------------------------------------------- 焼き込み
np.concatenate(Q).tofile(WORK + '/queries.bin')
print('queries', QN[0])
if not (os.environ.get('REUSE_BAKE') and os.path.getsize(WORK + '/bake.bin') == QN[0] * 12):
    subprocess.run([WORK + '/export', 'bake', SRC + '/data', WORK + '/geo', WORK + '/queries.bin', WORK + '/bake.bin'], check=True)
B = np.fromfile(WORK + '/bake.bin', '<f4').reshape(-1, 3)
B = np.nan_to_num(B, posinf=0, neginf=0)

def smooth(E, I, n, it, w=(.6, .6, .6)):
    e = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]])
    deg = np.bincount(e[:, 0], minlength=n)[:, None]
    for _ in range(it):
        s = np.stack([np.bincount(e[:, 0], E[e[:, 1], c], minlength=n) for c in range(3)], 1)
        E = np.where(deg > 0, E * (1 - np.array(w)) + s / np.maximum(deg, 1) * np.array(w), E)
    return E.astype(np.float32)

# ---------------------------------------------------------------- 書き出し
def u16(a): return np.clip(np.nan_to_num(a) * 65535 + .5, 0, 65535).astype(np.uint16)
def pad4(a): return np.concatenate([a, np.ones((len(a), 4 - a.shape[1]), a.dtype)], 1)
def alb_attr(base, metal): return (np.clip(np.concatenate([np.sqrt(np.clip(base, 0, 1)), metal[:, None]], 1), 0, 1) * 255 + .5).astype(np.uint8)
g_ = GLB(); g_.j['asset']['generator'] = 's05-export'
g_.j['materials'].append(dict(name='baked', doubleSided=True, pbrMetallicRoughness=dict(metallicFactor=0, roughnessFactor=.8), extensions=dict(KHR_materials_unlit={})))
g_.ext.add('KHR_materials_unlit')
tri = {}
def add(name, P, N, I, color, extras, T=None, alb=None, inst=None, count=1):
    bad = ~np.isfinite(P).all(1)
    if bad.any():
        print('non-finite vertices', name, int(bad.sum())); I = I[~bad[I].any(1)]; P = np.where(bad[:, None], 0, P)
    N = np.nan_to_num(N)
    attrs = dict(POSITION=g_.attr(P.astype(np.float32), minmax=True))
    attrs['NORMAL'] = g_.attr(np.clip(np.round(unit(N) * 127), -127, 127).astype(np.int8), normalized=True)
    attrs['COLOR_0'] = g_.attr(color, normalized=True)
    if alb is not None: attrs['_ALB'] = g_.attr(alb, normalized=True)
    if T is not None: attrs['_TAN'] = g_.attr(np.clip(np.round(unit(T) * 127), -127, 127).astype(np.int8), normalized=True)
    g_.mesh(name, attrs, g_.index(I, len(P)), 0, extras=extras, inst=inst)
    tri[extras['m']] = tri.get(extras['m'], 0) + len(I) * count

def kind_of(name):
    return {'glass': 'glass', 'crystal': 'gem', 'gem': 'gem', 'cornea': 'cornea', 'tulle': 'tulle', 'hair': 'hair',
            'star': 'star', 'skyStar': 'emit', 'spark': 'emit', 'starSugar': 'inst', 'glow': 'glow'}.get(name, 'lit')

for m in meshes:
    name = m['mat']; C = m['C']; k = kind_of(name); n = len(m['P'])
    base = C['base'].astype(np.float32); metal = np.clip(C['metal'], 0, 1); emit = C['emit'].astype(np.float32)
    ex = dict(m=name, k=k, rig=m['rig'], rough=round(float(np.median(C['rough'])), 3), coat=round(float(np.median(C['coat'])), 2))
    if 'q' in m:
        E = B[m['q']].copy()
        if name == 'skin': E = smooth(E, m['I'], n, 3, (.75, .5, .4))       # 皮下散乱の代わりに赤を広くぼかす
        elif 'T' not in m and name not in ('lash', 'brow'): E = smooth(E, m['I'], n, 1)
        rad = (base * E / math.pi * (1 - .86 * metal[:, None]) + emit) * EX
        if name == 'hair': rad *= .80
        if name in ('satin', 'tulle'): rad *= np.array([1.0, 1.05, 1.15], np.float32)   # 元の月明かりの青い持ち上がりを補う
        if m['rig'] == 0: rad *= 1.3          # 2 回目以降の反射が無い分の手補正
    else:
        rad = base * 0
    alb = None
    if k == 'lit': alb = alb_attr(base, metal)
    if k == 'tulle':
        col = np.concatenate([rad / RANGE, np.clip(C['alpha'], 0, 1)[:, None]], 1)
    else:
        col = pad4(rad / RANGE) if k not in ('glass', 'gem', 'cornea') else pad4(base * 0 + 1)
    add(m['name'], m['P'], m['N'], m['I'], u16(col), ex, T=m.get('T'), alb=alb)

def inst_attrs(T, q, s, colors=None):
    d = dict(TRANSLATION=g_.attr(T, target=None), ROTATION=g_.attr(q, target=None), SCALE=g_.attr(s, target=None))
    if colors is not None: d['_COLOR_0'] = g_.attr(colors.astype(np.float32), target=None)
    return d

for o in objs:
    name = o['mat']; k = kind_of(name); C = o['C']; X = o['X']; A = o['A']; ni = len(X)
    if o['type'] == 0:
        base = C['base'].astype(np.float32); metal = np.clip(C['metal'], 0, 1)
        ex = dict(m=name, k=k, rig=o['rig'], rough=round(float(np.median(C['rough'])), 3), coat=round(float(np.median(C['coat'])), 2))
        T, q, s = trs(X); alb = None
        if name == 'starSugar':   # 削ると角ばった塊になるので、角のある金平糖形を作り直す
            V, J = icosa(1); r = np.where(np.arange(len(V)) < 12, 1.32, .86).astype(np.float32)
            o['P'] = V * r[:, None]; o['I'] = J; o['N'] = V
        if k == 'star':      # 頂点色 = 芯の重み、配置の色 = (色番号, 明るさ)
            core = np.exp(-(np.linalg.norm(o['P'][:, :2], axis=1) / .46) ** 2)
            col = pad4(np.stack([core, core, core], 1)); ic = np.stack([A[:, 0], A[:, 1], A[:, 2]], 1)
        elif name == 'starSugar':
            r = np.linalg.norm(o['P'], axis=1); t = np.clip((r - .8) / .32, 0, 1)
            col = pad4(np.stack([.5 + .5 * t] * 3, 1)); c = STAR[np.clip(A[:, 0].astype(int), 0, 6), 0]
            ic = c * (.10 + .55 * A[:, 1:2]) * EX / RANGE * 2.2; k = ex['k'] = 'emit'
        elif 'q' in o:
            col = pad4(np.clip(base, 0, 1)); ic = B[o['q']] / math.pi * EX / RANGE; ex['k'] = 'inst'; ex['metal'] = round(float(np.median(metal)), 2)
        else:
            col = pad4(base * 0 + 1); ic = None
        add(o['name'], o['P'], o['N'], o['I'], u16(col), ex, alb=alb, inst=inst_attrs(T, q, s, ic), count=ni)
    else:                    # 配置される球の集まり → 1 つの大きなインスタンス群に展開
        S = o['S']; Ts = []; Ss = []; Cs = []
        V, I = (icosa(0) if name == 'glow' else (TET_P, TET_I))
        for x, a in zip(X, A):
            sc = np.linalg.norm(x[0])
            Ts.append(S[:, :3] @ x[:3] + x[3]); Ss.append(S[:, 3] * sc * (1.0 if name == 'glow' else 1.7))   # 画面で消えないよう粒を太らせる
            ci = int(np.clip(a[0], 0, 6))
            if name == 'glow': Cs.append(np.tile([*(STAR[ci, 0] * a[1])], (len(S), 1)))
            else:
                h = (np.arange(len(S)) * .6180339) % 1
                Cs.append(STAR[ci, 0] * (a[1] * (.35 + 1.3 * h * h))[:, None] * EX / RANGE)
        T = np.concatenate(Ts).astype(np.float32); sc = np.concatenate(Ss).astype(np.float32); c = np.concatenate(Cs).astype(np.float32)
        q = np.tile(np.array([0, 0, 0, 1], np.float32), (len(T), 1))
        add(o['name'], V, V, I, u16(np.ones((len(V), 4), np.float32)), dict(m=name, k='glow' if name == 'glow' else 'emit', rig=0),
            inst=inst_attrs(T, q, np.repeat(sc[:, None], 3, 1), c), count=len(T))

for s in spheres:
    name = s['mat']; C = s['C']; n = len(s['T'])
    base = C['base'].astype(np.float32)
    q = np.tile(np.array([0, 0, 0, 1], np.float32), (n, 1))
    if name == 'skyStar':
        ic = C['emit'] * EX / RANGE; ex = dict(m=name, k='emit', rig=0); col = np.ones((len(s['P']), 4), np.float32); ss = s['S']
    else:
        E = B[s['q']]; ic = E / math.pi * EX / RANGE
        col = pad4(np.tile(base[0], (len(s['P']), 1))); ss = s['S']
        ex = dict(m=name, k='inst', rig=s['rig'], rough=float(C['rough'][0]), coat=float(C['coat'][0]), metal=float(C['metal'][0]))
    add(s['name'], s['P'], s['P'], s['I'], u16(col), ex, inst=inst_attrs(s['T'], q, np.repeat(ss[:, None], 3, 1).astype(np.float32), ic.astype(np.float32)), count=n)

# 環境: 上段 = 映り込み 6 面（64px を 4 倍に拡大）、下段 = 空 6 面。sqrt 符号化
def enc(a, n, scale): return (np.sqrt(np.clip(a / scale, 0, 1)) * 255 + .5).astype(np.uint8).reshape(6, n, n, 3)
ref = enc(B[q_ref] * EX, RN, 8.0); sky = enc(B[q_sky] * EX, SN, 2.0)
img = Image.new('RGB', (SN * 6, SN + RN))
for f in range(6):
    img.paste(Image.fromarray(sky[f]), (f * SN, 0)); img.paste(Image.fromarray(ref[f]), (f * RN, SN))
img.save(VIEW + '/env.png', optimize=True)

log = open(WORK + '/stats.log').read() if os.path.exists(WORK + '/stats.log') else ''
cam = next((l[8:] for l in log.splitlines() if l.startswith('CAMERAS ')), None)
g_.write(VIEW + '/scene.glb', extras=dict(cameras=json.loads(cam) if cam else {}, range=RANGE, starRim=STAR[:, 0].tolist()))
total = sum(tri.values())
for k, v in sorted(tri.items(), key=lambda x: -x[1]): print(f'{v:9d} {k}')
print('TOTAL triangles', total, 'bytes', os.path.getsize(VIEW + '/scene.glb'))

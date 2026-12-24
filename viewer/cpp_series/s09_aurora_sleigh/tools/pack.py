"""export_scene が出した生データを、200 万三角形以下の model.glb にまとめる。
使い方: python3 pack.py <作業ディレクトリ(s.scene がある)> <出力 model.glb>"""
import sys, io, struct, json
import numpy as np, meshoptimizer as mo
from PIL import Image
from glb import GLB

W, OUT = sys.argv[1], sys.argv[2]
rng = np.random.default_rng(9)
f = open(W + '/s.scene', 'rb')
u = lambda: struct.unpack('<I', f.read(4))[0]
def st(): return f.read(u()).decode()
def v(dt, k):
    n = u(); return np.frombuffer(f.read(n * k * 4), dt).reshape(n, k).copy()
items = []
for _ in range(u()):
    d = dict(type=u(), name=st(), kind=u(), thin=u(), obj=u() - 1)
    if d['type'] == 0:
        d['tex'] = u(); d.update(P=v('<f4', 3), N=v('<f4', 3), UV=v('<f4', 2), F=v('<u4', 3), C=v('<u4', 1)[:, 0])
    else:
        u()
        if d['type'] == 1: d.update(P=v('<f4', 4), I=v('<u4', 1)[:, 0].astype(np.int64), A=v('<f4', 4), C=v('<u4', 1)[:, 0])
        else: d.update(P=v('<f4', 4), C=v('<u4', 1)[:, 0])
    items.append(d)
n = u(); inst = np.frombuffer(f.read(n * 64), dtype=[('o', '<u4'), ('x', '<f4', 12), ('e', '<f4', 3)])
LAMP = np.frombuffer(f.read(12), '<f4'); MOON = np.frombuffer(f.read(12), '<f4')

def lin(c8):  # sRGB u8 RGBA(u32) -> 線形 u16 RGBA
    a = c8.astype('<u4').view(np.uint8).reshape(-1, 4) / 255.
    a[:, :3] = np.where(a[:, :3] <= .04045, a[:, :3] / 12.92, ((a[:, :3] + .055) / 1.055) ** 2.4)
    return a
q16 = lambda a: np.round(np.clip(a, 0, 1) * 65535).astype(np.uint16)

def compact(F, *arrs):
    used = np.unique(F); re = np.zeros(len(arrs[0]), np.int64); re[used] = np.arange(len(used))
    return re[F].astype(np.uint32), [a[used] for a in arrs]

def simplify(P, F, target, sloppy=False, err=.02):
    if len(F) <= target: return F
    I = F.ravel().astype(np.uint32); P = np.ascontiguousarray(P, np.float32)
    out = np.zeros(len(I), np.uint32)
    if not sloppy:
        n = mo.simplify(out, I, P, target_index_count=target * 3, target_error=err)
        if n > target * 3 * 1.15:  # 許容誤差で止まったら誤差を緩め、それでも駄目なら粗い方式
            n = mo.simplify(out, I, P, target_index_count=target * 3, target_error=1.0)
        if n <= target * 3 * 1.15: return out[:n].reshape(-1, 3)
    n = mo.simplify_sloppy(out, I, P, target_index_count=target * 3, target_error=1.0)
    return out[:n].reshape(-1, 3)

g = GLB(); total = 0; log = []
def material(name, cls, **kw):
    pbr = dict(baseColorFactor=[1, 1, 1, 1], metallicFactor=0, roughnessFactor=1)
    if 'tex' in kw: pbr['baseColorTexture'] = dict(index=kw.pop('tex'))
    m = dict(pbrMetallicRoughness=pbr, extensions=dict(KHR_materials_unlit={}), extras=dict(cls=cls))
    m.update(kw); return g.material(name, m)

def add_mesh(name, cls, P, F, C=None, UV=None, N=None, mat=None, inst=None, node_extra=None, count=1):
    global total
    if len(F) == 0: return
    arrs = [P] + [a for a in (C, UV, N) if a is not None]
    F, arrs = compact(F, *arrs); it = iter(arrs); P = next(it)
    at = dict(POSITION=g.attr(P.astype(np.float32), minmax=True))
    if C is not None: at['COLOR_0'] = g.attr(q16(next(it)), normalized=True)
    if UV is not None: at['TEXCOORD_0'] = g.attr(next(it).astype(np.float32))
    if N is not None: at['NORMAL'] = g.attr(np.round(np.clip(next(it), -1, 1) * 127).astype(np.int8), normalized=True)
    F = F.reshape(-1); F3 = F.reshape(-1, 3)
    order = np.zeros(len(F), np.uint32); mo.optimize_vertex_cache(order, F, vertex_count=len(P))
    total += len(F3) * count; log.append((name, len(F3), count))
    g.mesh(name, at, g.index(order, len(P)), mat, inst=inst, extras=dict(cls=cls))

def image(img, fmt, **kw):
    b = io.BytesIO(); img.save(b, fmt, **kw); return g.image(b.getvalue(), 'image/jpeg' if fmt == 'JPEG' else 'image/png')
def rgba(nm):
    with open(f'{W}/s.{nm}.rgba', 'rb') as t:
        w, h = struct.unpack('<II', t.read(8)); return Image.frombytes('RGBA', (w, h), t.read())

# ---- 空 (天球) ----
sky = image(Image.open(W + '/s.sky.ppm'), 'JPEG', quality=88)
nu, nv = 96, 48
th = np.pi * np.arange(nv + 1) / nv; ph = 2 * np.pi * np.arange(nu + 1) / nu
TH, PH = np.meshgrid(th, ph, indexing='ij'); R = 8000
P = np.stack([np.sin(TH) * np.cos(PH), np.cos(TH), np.sin(TH) * np.sin(PH)], -1).reshape(-1, 3) * R
UV = np.stack([PH / (2 * np.pi), TH / np.pi], -1).reshape(-1, 2)
F = []
for j in range(nv):
    for i in range(nu):
        a = j * (nu + 1) + i; b = a + nu + 1; F += [[a, a + 1, b + 1], [a, b + 1, b]]
add_mesh('sky', 'sky', P, np.array(F, np.uint32), UV=UV, mat=material('sky', 'sky', tex=sky, doubleSided=True))

# ---- 三角形の配分 ----
# 姫の顔まわり(肌の顔・耳・首上部、目、まつ毛、眉)は削らない
FACE_C, FACE_R = np.array([.043, 1.285, -.43]), .13
BUDGET = dict(mountain=27000, fracture=14000, lacquer=50000, velvetSeat=15000, steel=14000, pierced=4352, gold=46000, noseLeather=14000,
              harness=20000, bodiceSatin=24380, piping=16000, satin=24000, tulle=22000, velvet=60000, lace=12000, silver=16000,
              furHide=12000, lining=14000, throwVelvet=14000, rein=8000, hide=66000, earIn=3000, foxEye=3600)
by = {}
for d in items:
    if d['type'] == 0 and d['obj'] < 0: by[d['name']] = by.get(d['name'], 0) + len(d['F'])

def center_normals(P, F):
    n = np.zeros_like(P); fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
    for k in range(3): np.add.at(n, F[:, k], fn)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)

texmats = {}
for idx, d in enumerate(items):
    if d['type'] != 0 or d['obj'] >= 0: continue
    nm, P, F, C = d['name'], d['P'], d['F'], lin(d['C'])
    label = f'{nm}_{idx}'
    if nm == 'blackIce':
        ice = rgba('ice').resize((1024, 1024), Image.BOX)
        add_mesh(label, 'ice', P, F, UV=(P[:, [0, 2]] / 80 + .5), mat=material('ice', 'ice', tex=image(ice, 'PNG'), alphaMode='BLEND'))
        continue
    if nm == 'skin':
        face = (np.linalg.norm(P - FACE_C, axis=1) < FACE_R)[F].all(1)
        body = simplify(P, F[~face], 30000)
        log.append(('skin(顔まわり・無削減)', int(face.sum()), 0))
        add_mesh(label, 'solid', P, np.concatenate([F[face], body]), C=C, mat=material('solid', 'solid', doubleSided=True)); continue
    if nm in ('sclera', 'caruncle'):
        add_mesh(label, 'solid', P, F, C=C, mat=material('solid', 'solid', doubleSided=True)); continue
    if nm == 'cornea':
        add_mesh(label, 'cornea', P, F, N=d['N'], mat=material('cornea', 'cornea', alphaMode='BLEND')); continue
    tgt = max(24, int(BUDGET.get(nm, len(F)) * len(F) / by[nm])) if nm in BUDGET else len(F)
    if nm in ('silver', 'gold', 'opal'): tgt = max(tgt, min(len(F), 160))
    if d['tex']:
        if True:
            img = rgba(f'{nm}_{idx}')
            if nm == 'pierced': texmats[nm] = material(label, 'tex', tex=image(img, 'PNG'), alphaMode='MASK', alphaCutoff=.5, doubleSided=True)
            else: texmats[nm] = material(label, 'tex', tex=image(img.convert('RGB'), 'JPEG', quality=90), doubleSided=True)
        F = simplify(P, F, tgt, err=.004)
        add_mesh(label, 'tex', P, F, UV=d['UV'], mat=texmats[nm]); continue
    F = simplify(P, F, tgt, sloppy=False)
    if nm in ('tulle', 'lace', 'fracture', 'gas'):
        if nm == 'fracture': C[:, 3] *= .55
        add_mesh(label, 'sheer', P, F, C=C, mat=material('sheer', 'sheer', alphaMode='BLEND', doubleSided=True)); continue
    cls = 'flame' if nm == 'flame' else 'solid'
    add_mesh(label, cls, P, F, C=C, mat=material(cls, cls, doubleSided=True))

# ---- 毛 (帯) ----
HEAD = np.array([.03, 1.30, -.46])
def strands(d):
    I = d['I']; brk = np.flatnonzero(np.diff(I) != 1) + 1
    s = np.concatenate([[0], brk]); e = np.concatenate([brk, [len(I)]]); return s, e - s

def ribbons(d, keep, K, side_from_head, widen_pow=.75, wmax=.004):
    s, ln = strands(d); ns = len(s); m = min(ns, keep); pick = np.sort(rng.choice(ns, m, replace=False))
    s, ln = s[pick], ln[pick]; P, I = d['P'], d['I']
    # 制御点 1..seg+1 が曲線上の点の近似 (端は二重化されている)
    t = np.linspace(0, 1, K)[None, :] * ln[:, None]
    i0 = np.minimum(t.astype(np.int64), ln[:, None] - 1); fr = (t - i0)[..., None]
    base = I[s][:, None] + 1
    pts = P[base + i0] * (1 - fr) + P[base + i0 + 1] * fr
    col = lin(d['C'])[s[:, None] + i0]
    p, r = pts[..., :3], pts[..., 3] * (ns / m) ** widen_pow
    r = np.minimum(r, wmax)
    T = np.gradient(p, axis=1); T /= np.maximum(np.linalg.norm(T, axis=2, keepdims=True), 1e-9)
    ref = (p - HEAD) if side_from_head else np.repeat(rng.normal(size=(m, 1, 3)), K, 1)
    side = np.cross(T, ref); side /= np.maximum(np.linalg.norm(side, axis=2, keepdims=True), 1e-9)
    r[:, -1] *= .15
    return p, side * r[..., None], col

def add_ribbons(label, p, o, col, mat, cls='strand'):
    m, K, _ = p.shape
    V = np.stack([p - o, p + o], 2).reshape(-1, 3); C = np.repeat(col[:, :, None, :], 2, 2).reshape(-1, 4)
    b = (np.arange(m)[:, None] * K * 2 + np.arange(K - 1) * 2).reshape(-1)
    F = np.stack([b, b + 1, b + 3, b, b + 3, b + 2], 1).reshape(-1, 3)
    add_mesh(label, cls, V, F.astype(np.uint32), C=C, mat=mat)

strand_mat = material('strand', 'strand', doubleSided=True)
hair_i = 0
HAIR = [(8600, 10, .0030), (1650, 40, .0018), (1300, 16, .0014), (2370, 4, .001)]
FUR = dict(fur=(42000, .0035), furTrim=None)
furn = {1000000: 26000, 299968: 15000, 272007: 26000, 109952: 7000}
for idx, d in enumerate(items):
    if d['type'] != 1: continue
    nm = d['name']; label = f'{nm}_{idx}'; ns = len(strands(d)[0])
    if nm == 'hair':
        keep, K, wm = HAIR[min(hair_i, 3)]; hair_i += 1
        add_ribbons(label, *ribbons(d, keep, K, True, .7, wm), strand_mat)
    elif nm in ('lash', 'brow'):
        add_ribbons(label, *ribbons(d, ns, 11 if nm == 'lash' else 6, False, 0., 1), strand_mat)
    else:  # 毛皮: 1 本 = 先の尖った三角形 1 枚
        keep = 32000 if nm == 'fur' else furn.get(ns, max(2000, ns // 12))
        p, o, col = ribbons(d, keep, 3, False, .8, .0036 if nm == 'fur' else .0022)
        V = np.stack([p[:, 0] - o[:, 0], p[:, 0] + o[:, 0], p[:, 2]], 1).reshape(-1, 3)
        C = np.stack([col[:, 0], col[:, 0], col[:, 2]], 1).reshape(-1, 4)
        add_mesh(label, 'strand', V, np.arange(len(V), dtype=np.uint32).reshape(-1, 3), C=C, mat=strand_mat)

# ---- インスタンス ----
def quat(R):
    q = np.empty(4); t = np.trace(R)
    if t > 0:
        s = np.sqrt(t + 1) * 2; q[:] = [(R[2, 1] - R[1, 2]) / s, (R[0, 2] - R[2, 0]) / s, (R[1, 0] - R[0, 1]) / s, s / 4]
    else:
        i = int(np.argmax(np.diag(R))); j, k = (i + 1) % 3, (i + 2) % 3
        s = np.sqrt(1 + R[i, i] - R[j, j] - R[k, k]) * 2
        q[i] = s / 4; q[j] = (R[j, i] + R[i, j]) / s; q[k] = (R[k, i] + R[i, k]) / s; q[3] = (R[k, j] - R[j, k]) / s
    return q / np.linalg.norm(q)

def trs(X):  # X: (n,12) 列ベクトル c0,c1,c2,t
    M = X[:, :9].reshape(-1, 3, 3).transpose(0, 2, 1).astype(float); T = X[:, 9:]
    S = np.linalg.norm(M, axis=1); Rn = M / np.maximum(S[:, None, :], 1e-12)
    U, _, Vt = np.linalg.svd(Rn); Ro = U @ Vt
    neg = np.linalg.det(Ro) < 0; U[neg, :, 2] *= -1; Ro = U @ Vt; S[neg, 2] *= -1
    return T, np.array([quat(r) for r in Ro]), S

def instanced(label, cls, P, F, C, N, X, tint, mat):
    T, Q, S = trs(X)
    at = dict(TRANSLATION=g.attr(T.astype(np.float32), target=None), ROTATION=g.attr(Q.astype(np.float32), target=None),
              SCALE=g.attr(S.astype(np.float32), target=None),
              _COLOR_0=g.attr(tint.astype(np.float32), target=None))
    add_mesh(label, cls, P, F, C=C, N=N, mat=mat, inst=at, count=len(X))

TRI = dict(gas=16, spruce=72, frostFlower=100, thread_flower=60, thread_leaf=12)
crystal_mat = material('crystal', 'glass', alphaMode='BLEND', doubleSided=True)
gem_mat = material('gem', 'gem', doubleSided=True)
for d in items:
    if d['obj'] < 0: continue
    sel = inst[inst['o'] == d['obj']]
    X, E = sel['x'].copy(), sel['e'].copy(); nm = d['name']
    lum = E @ np.array([.21, .72, .07]); ref = np.median(lum) + 1e-6
    tint = np.clip((E / ref / np.maximum(lum / ref, 1e-6)[:, None] ** .5), .55, 1.6)
    label = f'{nm}_obj{d["obj"]}'
    if d['type'] == 2:  # 花の芯の真珠
        continue
    P, F, C = d['P'], d['F'], lin(d['C'])
    if nm == 'spruce':
        T = X[:, 9:]; h = np.linalg.norm(X[:, 3:6], axis=1); az = np.arctan2(T[:, 2], T[:, 0])
        front = np.abs((az - np.radians(215) + np.pi) % (2 * np.pi) - np.pi) < 1.1
        w = (h / np.linalg.norm(T, axis=1)) ** 2 * np.where(front, 3, 1); k = min(len(X), 260)
        pick = rng.choice(len(X), k, replace=False, p=w / w.sum()); X, tint = X[pick], tint[pick]
        X[:, 0:3] *= 1.45; X[:, 6:9] *= 1.45
    if nm == 'thread': key = 'thread_flower' if len(F) > 500 else 'thread_leaf'
    else: key = nm
    if nm == 'crystal':
        instanced(label, 'glass', P, F, None, d['N'], X, tint, crystal_mat); continue
    if nm == 'gem':
        instanced(label, 'gem', P, F, C, d['N'], X, tint, gem_mat); continue
    F = simplify(P, F, TRI.get(key, len(F)), sloppy=key in ('spruce', 'frostFlower'))
    if nm == 'gas':
        C[:, 3] = .45; instanced(label, 'sheer', P, F, C, None, X, tint, material('sheer', 'sheer', alphaMode='BLEND', doubleSided=True))
    else:
        instanced(label, 'solid', P, F, C, None, X, tint, material('solid', 'solid', doubleSided=True))

# ---- 真珠・小さな粒 (球) -> 正二十面体のインスタンス ----
t = (1 + 5 ** .5) / 2
ico = np.array([[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]], np.float32)
ico /= np.linalg.norm(ico, axis=1, keepdims=True)
icoF = np.array([[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]], np.uint32)
S_, C_ = [], []
for d in items:
    if d['type'] != 2: continue
    c = lin(d['C'])
    if d['obj'] < 0: S_.append(d['P']); C_.append(c)
    else:  # 刺繍の花の芯: 花のインスタンスごとに置く
        for x in inst[inst['o'] == d['obj']]['x']:
            M = x[:9].reshape(3, 3).T; p = d['P'][:, :3] @ M.T + x[9:]
            S_.append(np.c_[p, d['P'][:, 3] * np.linalg.norm(x[:3])]); C_.append(c)
S_ = np.concatenate(S_); C_ = np.concatenate(C_)
base = np.ones((12, 4)); base[:, :3] = (.72 + .28 * np.clip(ico @ (MOON * .4 + [0, .6, .5]), 0, 1))[:, None]
oct_ = np.array([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]], np.float32)
octF = np.array([[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]], np.uint32)
obase = np.ones((6, 4)); obase[:, :3] = (.72 + .28 * np.clip(oct_ @ (MOON * .4 + [0, .6, .5]), 0, 1))[:, None]
big = S_[:, 3] >= .0021
for nm_, P_, F_, B_, m_ in (('pearls', ico, icoF, base, big), ('beads', oct_, octF, obase, ~big)):
    s_ = S_[m_]; X = np.zeros((len(s_), 12), np.float32); X[:, [0, 4, 8]] = s_[:, 3:4] * (1 if nm_ == 'pearls' else 1.15); X[:, 9:] = s_[:, :3]
    instanced(nm_, 'solid', P_, F_, B_, None, X, C_[m_, :3], material('solid', 'solid', doubleSided=True))

g.write(OUT, extras=dict(lamp=LAMP.tolist(), moon=MOON.tolist()))
for l in log: print(l)
print('triangles', total)

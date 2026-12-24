"""書き出した形(s.geo)を削減し、焼き込み点(s.pts)を作る prepare と、焼いた色(s.col)から GLB を作る glb。"""
import sys, struct, pickle, json
import numpy as np, meshoptimizer as mo
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from glb import GLB

def read_geo(fn):
    f = open(fn, 'rb')
    u = lambda: struct.unpack('<I', f.read(4))[0]
    def arr(dt, k):
        n = u(); return np.frombuffer(f.read(n * k * 4), dt).reshape(n, k)
    out = []
    while True:
        name = f.read(u()).decode()
        if not name: return out
        t = u()
        if t == 0: P = arr('<f4', 3); N = arr('<f4', 3); F = arr('<u4', 3); out.append((name, t, P, N, F))
        elif t == 1: P = arr('<f4', 4); I = arr('<u4', 1).ravel(); out.append((name, t, P, I, None))
        else: out.append((name, t, arr('<f4', 4), None, None))

def compact(P, N, F):
    used, inv = np.unique(F, return_inverse=True)
    return P[used].copy(), N[used].copy(), inv.reshape(-1, 3).astype(np.uint32)

def simplify(P, N, F, target, err=0.05, lock=False):
    if len(F) <= target: return compact(P, N, F)
    I = np.ascontiguousarray(F.ravel(), np.uint32); dst = np.zeros(len(I), np.uint32)
    V = np.ascontiguousarray(P, np.float32)
    n = mo.simplify(dst, I, V, target_index_count=max(3, int(target) * 3), target_error=err, options=1 if lock else 0)
    return compact(P, N, dst[:n].reshape(-1, 3))

def merge(parts):
    o = 0; P, N, F = [], [], []
    for p, n, f in parts: P.append(p); N.append(n); F.append(f + o); o += len(p)
    return np.concatenate(P), np.concatenate(N), np.concatenate(F).astype(np.uint32)

def components(P, N, F):
    e = np.concatenate([F[:, :2], F[:, 1:]]); n = len(P)
    _, lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)), directed=False)
    return lab

def icosphere(sub):
    t = (1 + 5 ** .5) / 2
    V = [(-1,t,0),(1,t,0),(-1,-t,0),(1,-t,0),(0,-1,t),(0,1,t),(0,-1,-t),(0,1,-t),(t,0,-1),(t,0,1),(-t,0,-1),(-t,0,1)]
    V = [np.array(v) / np.linalg.norm(v) for v in V]
    F = [(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)]
    for _ in range(sub):
        mid, G = {}, []
        def m(a, b):
            k = (min(a, b), max(a, b))
            if k not in mid: v = V[a] + V[b]; V.append(v / np.linalg.norm(v)); mid[k] = len(V) - 1
            return mid[k]
        for a, b, c in F: x, y, z = m(a, b), m(b, c), m(c, a); G += [(a, x, z), (b, y, x), (c, z, y), (x, y, z)]
        F = G
    return np.array(V, np.float32), np.array(F, np.uint32)

def octa():
    V = np.array([(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)], np.float32)
    F = np.array([(0,2,4),(2,1,4),(1,3,4),(3,0,4),(2,0,5),(1,2,5),(3,1,5),(0,3,5)], np.uint32)
    return V, F

norm = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)

# 材質ごとの三角形の目安(顔まわりの肌・目は別扱いで削らない)
TARGET = dict(dragonSkin=140000, dragonCornea=6000, dragonIris=14000, druse=45000, rock=100000, satin=55000, tulle=24000,
              sleeveSatin=36000, bodiceSatin=18000, piping=16000, lace=22000, silver=20000, water=5000, thread=45000,
              amethyst=36000, rose=17000, aqua=18000, quartz=15000, citrine=13000, selenite=9000, wingMembrane=22624)
HAIR_STRANDS, HAIR_POINTS = 9000, 13

def prepare(work):
    geo = read_geo(f'{work}/s.geo'); meta = np.array(open(f'{work}/s.meta').read().split(), float)
    eye = (meta[:3] + meta[3:]) / 2
    cam_full = np.array([.34, .90, 3.55]); cam_face = eye + np.array([.74, .085, 1.10])
    groups = {}
    for name, t, a, b, c in geo: groups.setdefault((name, t), []).append((a, b, c))
    meshes = []   # dict(name, mat, P, N, F, face)
    stats = {}
    rng = np.random.default_rng(7)
    for (name, t), gs in groups.items():
        if t == 0:
            before = sum(len(g[2]) for g in gs)
            if name == 'skin':
                P, N, F = merge(gs); cen = P[F].mean(1)
                head = np.linalg.norm(cen - (eye + [0, -.01, -.03]), axis=1) < .15
                meshes.append(dict(name='skin_head', mat=name, face=True, **dict(zip('PNF', compact(P, N, F[head])))))
                meshes.append(dict(name='skin_body', mat=name, face=False, **dict(zip('PNF', simplify(P, N, F[~head], 76000, lock=True)))))
                stats['skin_head'] = (int(head.sum()), int(head.sum())); stats['skin_body'] = (int((~head).sum()), len(meshes[-1]['F']))
                continue
            if name in ('sclera', 'cornea', 'caruncle', 'tear'):
                meshes.append(dict(name=name, mat=name, face=True, **dict(zip('PNF', merge([compact(*g) for g in gs])))))
                stats[name] = (before, before); continue
            if name == 'gravel':   # 小石は大きいものから残して、1粒ずつ軽くする
                P, N, F = merge(gs); lab = components(P, N, F); fl = lab[F[:, 0]]
                order = np.argsort(fl, kind='stable'); F = F[order]; fl = fl[order]
                starts = np.r_[0, np.flatnonzero(np.diff(fl)) + 1, len(F)]
                size = np.array([np.ptp(P[F[s:e].ravel()], axis=0).max() for s, e in zip(starts[:-1], starts[1:])])
                parts, total = [], 0
                for i in np.argsort(-size):
                    s, e = starts[i], starts[i + 1]; p, n, f = compact(P, N, F[s:e])
                    p, n, f = simplify(p, n, f, 20, err=.3); parts.append((p, n, f)); total += len(f)
                    if total > 42000: break
                stats[name] = (before, total); stats['gravel_pebbles'] = (len(size), len(parts))
                P, N, F = merge(parts)
            else:
                ratio = min(1, TARGET.get(name, before) / before)
                parts = [simplify(*g, len(g[2]) * ratio, err=.02) for g in gs]
                if name == 'thread':   # 短い糸が多く、下限まで削っても多いときは間引く
                    n = sum(len(p[2]) for p in parts)
                    if n > TARGET[name]: keep = rng.permutation(len(parts))[:int(len(parts) * TARGET[name] / n)]; parts = [parts[i] for i in keep]
                P, N, F = merge(parts); stats[name] = (before, len(F))
            meshes.append(dict(name=name, mat=name, face=False, P=P, N=N, F=F))
        elif t == 2:
            S = np.concatenate([g[0] for g in gs]); parts = []
            for shape, sel in ((octa(), S[:, 3] < .0025), (icosphere(0), S[:, 3] >= .0025)):
                v, f = shape
                for s in S[sel]: parts.append((s[:3] + v * s[3], v, f))
            P, N, F = merge(parts); stats[name + '_sphere'] = (len(S), len(F))
            meshes.append(dict(name=name + '_bead', mat=name, face=False, P=P.astype(np.float32), N=N.astype(np.float32), F=F))
        else:
            # 毛: 連続する区間を1本に戻し、本数を間引いた分だけ太くした帯にする
            fine = name != 'hair'
            K = 6 if fine else HAIR_POINTS
            keep, widen, total = [], [], 0
            for gi, (P4, I, _) in enumerate(gs):
                cut = np.flatnonzero(np.diff(I.astype(np.int64)) != 1) + 1
                st = [P4[s[0]:s[-1] + 4] for s in np.split(I, cut)]; total += len(st)
                # gs の順は hair.cpp の main, br(編み込み), fl, ws(顔まわりの後れ毛)
                quota = len(st) if fine else [HAIR_STRANDS, 2500, 900, 700][min(gi, 3)]
                k = min(len(st), quota)
                keep += [st[i] for i in np.sort(rng.permutation(len(st))[:k])] if k < len(st) else st
                widen += [1.25 if fine else float(np.clip(len(st) / k * (.8 if gi == 0 else .9), 1.5, 9))] * k
            widen = np.array(widen)[:, None, None]
            Q = np.empty((len(keep), K, 4), np.float32)
            for i, c in enumerate(keep):
                c = c[1:-1]; u = np.linspace(0, len(c) - 1, K); j = np.minimum(u.astype(int), len(c) - 2); w = (u - j)[:, None]
                Q[i] = c[j] * (1 - w) + c[j + 1] * w
            p = Q[..., :3].astype(float); T = norm(np.gradient(p, axis=1))
            ref = norm(cam_face - p) if fine else norm(p - (eye + [0, -.02, -.09]))
            side = norm(np.cross(T, ref)); half = Q[..., 3:4] * widen
            V = np.stack([p - side * half, p + side * half], 2).reshape(-1, 3).astype(np.float32)
            base = (np.arange(len(keep))[:, None] * K * 2 + np.arange(K - 1)[None] * 2).ravel()[:, None]
            F = np.concatenate([base + [0, 1, 3], base + [0, 3, 2]]).astype(np.uint32)
            stats[name + '_strands'] = (total, len(keep))
            meshes.append(dict(name=name, mat=name, face=True, P=V, N=norm(np.cross(side, T)).reshape(-1, 3).repeat(2, 0).astype(np.float32), F=F,
                               curve=dict(n=len(keep), K=K, p=p.astype(np.float32))))
    # ---- 焼き込み点 ----
    pts = []
    for i, m in enumerate(meshes):
        name = m['mat']
        if name in ('cornea', 'dragonCornea', 'tear'): m['nbake'] = 0; continue
        cur = m.get('curve')
        if cur:
            p = cur['p'].reshape(-1, 3).astype(float); n = None
        else:
            p = m['P'].astype(float); n = norm(m['N'].astype(float))
        face = (np.linalg.norm(p - eye, axis=1) < .22)
        vd = norm(np.where(face[:, None], cam_face, cam_full) - p)
        if cur and name == 'hair':   # 後ろ髪や横髪は、頭の外側から見て焼く(手前からだと頭や内側の毛が写って暗くなる)
            n = p - (eye + [0, -.02, -.09]); n[:, 1] *= .3; n = norm(n)
        if name in ('satin', 'tulle', 'lace', 'sleeveSatin'):   # 布は面の向きがそろっていないので、体の外向きにそろえる
            if name == 'sleeveSatin':
                lab = components(m['P'], m['N'], m['F']); c = np.stack([np.bincount(lab, p[:, k]) / np.maximum(np.bincount(lab), 1) for k in range(3)], 1)[lab]
            else: c = np.array([-.50, 0, -.06])
            out = p - c; out[:, 1] = 0; out = norm(out) + [0, .5, 0]
            n = np.where((np.sum(n * out, 1) < 0)[:, None], -n, n)
        if n is not None:
            flip = (np.sum(n * vd, 1) < 0) & (name == 'wingMembrane')
            n = np.where(flip[:, None], -n, n)
            d = np.sum(n * vd, 1, keepdims=True)
            vd = norm(vd + n * np.maximum(0, .45 - d) * 1.8)
        off = dict(rock=.008, druse=.004, gravel=.004, sclera=.008, dragonIris=.012, hair=.012, brow=.0006, lash=.0006, skin=.0008, dragonSkin=.003,
                   satin=.003, tulle=.001, thread=.0012, lace=.001).get(name, .002)
        if name == 'skin' and m['name'] == 'skin_body': off = .002
        pix, spp = (.0009, 224) if m['name'] == 'skin_head' else (.0025, 192) if name == 'skin' else (.0004, 128) if name in ('sclera', 'caruncle', 'brow', 'lash') else (.002, 48) if cur else (.0025, 128) if name == 'dragonSkin' else (.0015, 56) if name in ('dragonIris', 'kohaku', 'heldCandy', 'gemCandy') else (.0025, 40)
        rec = np.zeros(len(p), dtype=[('o', '<f4', 3), ('d', '<f4', 3), ('pix', '<f4'), ('ang', '<f4'), ('spp', '<u4')])
        o = p + (n * .0002 if n is not None and not cur else 0) + vd * off
        rec['o'] = o; rec['d'] = -vd; rec['pix'] = pix * .6; rec['ang'] = np.float32(pix / off); rec['spp'] = spp
        m['nbake'] = len(rec); pts.append(rec)
    R = np.concatenate(pts)
    order = np.argsort(R['ang'], kind='stable'); R = R[order]
    with open(f'{work}/s.pts', 'wb') as f: f.write(struct.pack('<I', len(R))); R.tofile(f)
    np.save(f'{work}/order.npy', order)
    pickle.dump(meshes, open(f'{work}/meshes.pkl', 'wb'))
    json.dump(dict(stats=stats, tris=sum(len(m['F']) for m in meshes), points=len(R), eye=eye.tolist()), open(f'{work}/stats.json', 'w'), indent=1)
    for k, v in stats.items(): print(k, v)
    print('triangles', sum(len(m['F']) for m in meshes), 'bake points', len(R), 'samples', int(R['spp'].sum()))

def smooth(C, F, N, it):
    """隣り合う頂点で、向きが近いものだけを平均して焼きむらを抑える。"""
    e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]])
    w = np.maximum(0, np.sum(N[e[:, 0]] * N[e[:, 1]], 1)) ** 8
    A = coo_matrix((w, (e[:, 0], e[:, 1])), (len(C), len(C))).tocsr(); s = np.asarray(A.sum(1)).ravel()
    for _ in range(it): C = (C + (A @ C) / np.maximum(s, 1e-9)[:, None] * (s > 0)[:, None]) / (1 + (s > 0))[:, None]
    return C

ALPHA = dict(cornea=.05, dragonCornea=.05, tear=.12, tulle=.38, lace=.85, water=.72, amethyst=.88, quartz=.82, rose=.88, aqua=.86, citrine=.88,
             selenite=.78, heroQuartz=.72, crystal=.85, gem=.92, tiaraIce=.85, kohaku=.92, heldCandy=.86, gemCandy=.9)
GLOSSY = set('cornea dragonCornea tear water amethyst quartz rose aqua citrine selenite heroQuartz crystal gem tiaraIce kohaku heldCandy gemCandy gold silver pearl'.split())

def build(work, out):
    meshes = pickle.load(open(f'{work}/meshes.pkl', 'rb')); order = np.load(f'{work}/order.npy')
    col = np.fromfile(f'{work}/s.col', np.uint8).reshape(-1, 3); C = np.empty_like(col); C[order] = col
    lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
    g = GLB(); g.j['asset']['generator'] = 's07-export'; o = 0
    for m in meshes:
        name, P, F = m['mat'], m['P'], m['F']; k = m['nbake']; c = C[o:o + k].astype(float) / 255; o += k
        cur = m.get('curve')
        if k == 0: c = np.tile([.85, .9, .95], (len(P), 1))
        elif cur:
            c = c.reshape(cur['n'], cur['K'], 3)
            for _ in range(1 if name == 'hair' else 0): c[:, 1:-1] = c[:, :-2] * .25 + c[:, 1:-1] * .5 + c[:, 2:] * .25
            if name == 'hair': c = np.clip(c * [1.17, 1.15, 1.08], 0, .99)   # 間引いた帯は内側の暗い毛が出るので、元の静止画の蜂蜜色に寄せて手で明るくする
            c = c.repeat(2, axis=1).reshape(-1, 3)
        else:
            it = 0 if name in ('sclera', 'thread', 'pearl', 'gravel') else 1
            if m['name'] == 'skin_body' or name == 'dragonSkin': it = 3
            if it: c = smooth(c, F, norm(m['N']), it)
        lo, hi = P.min(0), P.max(0); mid = (lo + hi) / 2; sc = float(max((hi - lo).max() / 2 / 32000, 1e-7))
        # 頂点を参照順に並べて圧縮を効かせる
        I = F.ravel().astype(np.uint32)
        remap = np.zeros(len(P), np.uint32); nv = mo_remap(I, remap, len(P))
        inv = np.empty(nv, np.int64); used = remap != 0xffffffff; inv[remap[used]] = np.flatnonzero(used)
        I = remap[I]
        attrs = dict(POSITION=g.attr(np.round((P[inv] - mid) / sc).astype(np.int16), minmax=True),
                     COLOR_0=g.attr(np.round(lin(c[inv]) * 65535).astype(np.uint16), normalized=True))
        if name in GLOSSY: attrs['NORMAL'] = g.attr(np.round(norm(m['N'][inv]) * 127).astype(np.int8), normalized=True)
        mat = dict(extensions=dict(KHR_materials_unlit={}), pbrMetallicRoughness=dict(metallicFactor=0, roughnessFactor=1, baseColorFactor=[1, 1, 1, ALPHA.get(name, 1)]))
        if name in ALPHA: mat['alphaMode'] = 'BLEND'
        if name in ('satin', 'tulle', 'lace', 'sleeveSatin', 'bodiceSatin', 'wingMembrane', 'hair', 'brow', 'lash', 'piping', 'thread'): mat['doubleSided'] = True
        g.mesh(m['name'], attrs, g.index(I, nv), g.material(name, mat), node=dict(translation=mid.tolist(), scale=[sc] * 3), extras=dict(cls=name))
    assert o == len(C)
    g.write(out)
    print('wrote', out, 'triangles', sum(len(m['F']) for m in meshes))

def mo_remap(I, remap, n):
    """初めて参照された順に頂点番号を振り直す。"""
    u, first = np.unique(I, return_index=True); u = u[np.argsort(first)]
    remap[:] = 0xffffffff; remap[u] = np.arange(len(u), dtype=np.uint32)
    return len(u)

if __name__ == '__main__':
    if sys.argv[1] == 'prepare': prepare(sys.argv[2])
    else: build(sys.argv[2], sys.argv[3])

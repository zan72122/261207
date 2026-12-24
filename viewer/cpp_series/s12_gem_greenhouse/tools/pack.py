"""書き出した生データ → 削減 → scene.glb。使い方: python3 pack.py <作業ディレクトリ>"""
import sys, os, json, collections
import numpy as np, meshoptimizer as mo
from scipy.spatial import ConvexHull
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import load
from glb import GLB

WORK = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
mats, geos, insts, sun = load(os.path.join(WORK, 'gem.scene'))
HEAD = np.array([.33, 1.56, .08], np.float32)
NAME = lambda g: mats[g['mat']]['name']
stats = collections.Counter()

def clean(P, F):
    F = F[np.isfinite(P).all(1)[F].all(1)] if len(F) else F
    return F

def compact(F, *arrs):
    u, inv = np.unique(F.ravel(), return_inverse=True)
    return inv.reshape(-1, 3).astype(np.uint32), [a[u] for a in arrs]

def simplify(P, F, target, lock=False, col=None):
    """meshoptimizer で簡略化。色が分かれる所は残りやすくする。戻り値は元の頂点番号を使う面。"""
    if len(F) <= target: return F
    idx = F.ravel().astype(np.uint32); P = np.ascontiguousarray(P, np.float32); P = np.nan_to_num(P)
    out = np.zeros(len(idx), np.uint32)
    opts = 1 if lock else 0
    n = mo.simplify(out, idx, P, target_index_count=target * 3, target_error=1.0, options=opts)
    r = out[:n].reshape(-1, 3)
    if len(r) > target * 1.6 and not lock:
        n = mo.simplify_sloppy(out, r.ravel().copy(), P, target_index_count=target * 3, target_error=1.0); r = out[:n].reshape(-1, 3)
    return r.copy()

def weld(P):
    _, first, inv = np.unique(np.round(np.nan_to_num(P) * 1e5).astype(np.int64), axis=0, return_index=True, return_inverse=True)
    return first, inv.ravel()

def components(P, F):
    n = len(P); e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]]])
    _, lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)), directed=False)
    used = np.zeros(n, bool); used[F.ravel()] = True
    order = np.argsort(lab, kind='stable'); order = order[used[order]]
    cuts = np.flatnonzero(np.diff(lab[order])) + 1
    return np.split(order, cuts)

def cards(P, N, col, comps, step, scale, four=True):
    """葉や花びら 1 枚を、主軸の両端と左右の端を結ぶ札 (4 または 2 三角形) に置き換える。"""
    vp, vn, vc, vf = [], [], [], []
    for c in comps[::step]:
        q = P[c].astype(np.float64); m = q.mean(0); d = q - m
        _, _, vt = np.linalg.svd(d, full_matrices=False); a = d @ vt[0]; b = d @ vt[1]
        ids = [a.argmin(), b.argmin(), a.argmax(), b.argmax()]
        pts = [m + d[i] * scale for i in ids]
        nn = N[c].mean(0); nn = nn / (np.linalg.norm(nn) + 1e-9) if np.linalg.norm(nn) > .2 else vt[2]
        o = len(vp)
        if four:
            pts.append(m + (d[np.argmin((a ** 2 + b ** 2))]) * scale); vf += [(o + 4, o, o + 1), (o + 4, o + 1, o + 2), (o + 4, o + 2, o + 3), (o + 4, o + 3, o)]
        else:
            vf += [(o, o + 1, o + 2), (o, o + 2, o + 3)]
        vp += pts; vn += [nn] * len(pts); vc += [col[c].mean(0)] * len(pts)
    return np.array(vp, np.float32), np.array(vn, np.float32), np.array(vc, np.float32), np.array(vf, np.uint32)

# ---------------------------------------------------------------- GLB 部品
G = GLB(); G.ext = set(); G.req = set()

def mat_index(cls, double=True):
    return G.material(cls, dict(pbrMetallicRoughness=dict(baseColorFactor=[1, 1, 1, 1], metallicFactor=0, roughnessFactor=.6), doubleSided=double))

def quant(P):
    P = np.nan_to_num(P)
    lo = P.min(0); ext = float(max((P.max(0) - lo).max(), 1e-6))
    return np.uint16(np.round((P - lo) / ext * 65535)), lo, ext / 65535

def attrs_of(P, N, col, light):
    q, lo, sc = quant(P)
    A = dict(POSITION=G.attr(q, minmax=True))
    if N is not None:
        N = np.nan_to_num(N); n = np.int8(np.clip(N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-9) * 127, -127, 127)); A['NORMAL'] = G.attr(n, normalized=True)
    if col is not None:
        c = np.full((len(P), 4), 65535, np.uint16); c[:, :3] = np.uint16(np.clip(np.nan_to_num(col), 0, 1) * 65535 + .5); A['COLOR_0'] = G.attr(c, normalized=True)
    if light is not None:
        l = np.zeros((len(P), 4), np.uint8); l[:, :2] = np.uint8(np.clip(light, 0, 1) * 255 + .5); A['_LIGHT'] = G.attr(l, normalized=True)
    return A, lo, sc

def emit(name, cls, P, N, F, col, light=None, uv=None):
    if len(F) == 0: return
    arrs = [a for a in (P, N, col, light, uv) if a is not None]
    F, arrs = compact(F, *arrs); it = iter(arrs)
    P, N, col, light, uv = [next(it) if a is not None else None for a in (P, N, col, light, uv)]
    # 頂点キャッシュ順に並べ替える(圧縮が効く)
    idx = F.ravel().copy(); out = np.zeros_like(idx); mo.optimize_vertex_cache(out, idx, len(idx), len(P)); F = out.reshape(-1, 3)
    F, arrs = compact_order(F, *[a for a in (P, N, col, light, uv) if a is not None]); it = iter(arrs)
    P, N, col, light, uv = [next(it) if a is not None else None for a in (P, N, col, light, uv)]
    A, lo, sc = attrs_of(P, N, col, light)
    if uv is not None: A['TEXCOORD_0'] = G.attr(np.float32(uv))
    G.mesh(name, A, G.index(F, len(P)), mat_index(cls), node=dict(translation=lo.tolist(), scale=[sc] * 3), extras=dict(cls=cls))
    stats[cls] += len(F)

def compact_order(F, *arrs):
    flat = F.ravel(); u, first = np.unique(flat, return_index=True); order = u[np.argsort(first)]
    re = np.zeros(int(flat.max()) + 1, np.uint32); re[order] = np.arange(len(order))
    return re[flat].reshape(-1, 3), [a[order] for a in arrs]

def smooth_light(F, L, it):
    e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); n = len(L)
    A = coo_matrix((np.ones(len(e), np.float32), (e[:, 0], e[:, 1])), (n, n)).tocsr(); d = np.asarray(A.sum(1)).ravel()
    for _ in range(it):
        L = np.where(d[:, None] > 0, .5 * L + .5 * (A @ L) / np.maximum(d, 1)[:, None], L)
    return L.astype(np.float32)

# ---------------------------------------------------------------- 場面に直接置かれた形
CLS = {'skin': 'skin', 'conjunctiva': 'skin', 'satin': 'satin', 'bodiceSatin': 'satin', 'tulle': 'sheer', 'lace': 'sheer',
       'gold leaf': 'metal', 'silver': 'metal', 'brass': 'metal', 'piping': 'metal', 'pane': 'pane', 'blown glass': 'glass', 'encaustic tile': 'floor'}
def budget(name, g):
    n = len(g['F']); near = np.linalg.norm(g['P'].mean(0) - HEAD) < .2
    if name == 'conjunctiva': return n
    if name == 'gold leaf' and near: return n
    table = {'satin': {545280: 44000, 177408: 9000}.get(n, n), 'tulle': 14000, 'lace': 18000, 'piping': int(n * .16), 'bodiceSatin': n,
             'painted iron': int(n * .09), 'limestone': 20000, 'marble': 14000, 'soil': int(n * .12), 'painted wood': int(n * .3), 'green stem': int(n * .11),
             'lawn': int(n * .14), 'gold leaf': int(n * .35), 'bark': int(n * .5), 'terracotta': n, 'blown glass': 3000, 'pane': int(n * .12)}
    return max(min(n, table.get(name, n)), 2)

for gi, g in enumerate(geos):
    if g['obj'] >= 0 or g['type'] != 0: continue
    name = NAME(g); P, N, F = g['P'], g['N'], clean(g['P'], g['F']); col = g['C']['base'].copy(); L = smooth_light(F, g['L'], 8 if name == 'skin' else 2)
    if name == 'skin':
        cen = P[F].mean(1); head = (np.linalg.norm(cen - HEAD, axis=1) < .175) & (cen[:, 1] > 1.40)
        rest = simplify(P, F[~head], 30000, lock=True, col=col)
        stats['skin_head_kept'] = int(head.sum()); F = np.concatenate([F[head], rest])
    else:
        t = budget(name, g)
        if t < len(F):
            comp = components(P, F) if name in ('green stem',) else None
            F = simplify(P, F, t, col=col if name in ('satin', 'lawn', 'painted iron', 'limestone') else None)
    if name == 'encaustic tile':
        uv = np.stack([(P[:, 0] + 1.22) / 2.44, (6 - P[:, 2]) / 15], 1)
        emit(f'floor_{gi}', 'floor', P, N, F, None, None, uv); continue
    emit(f'{name.replace(" ", "_")}_{gi}', CLS.get(name, 'matte'), P, N, F, col, L)

# ---------------------------------------------------------------- 曲線(髪・睫毛・眉・籠・枝・苔)
def strands(g):
    A = g['A']; start = np.flatnonzero(A[:, 0] == 0); end = np.append(start[1:], len(A))
    return start, end

def ribbon(g, keep, nseg, widen, name, cls, nsides=2, rng=np.random.default_rng(3)):
    start, end = strands(g); I = g['I']; cp = g['P']; vp, vn, vc, vl, vf = [], [], [], [], []; o = 0
    sel = np.arange(len(start))
    if keep < len(start): sel = np.sort(rng.choice(len(start), keep, replace=False))
    for s in sel:
        a, b = start[s], end[s]
        ctrl = cp[I[a]:I[b - 1] + 4]
        pts = (ctrl[:-2] + 4 * ctrl[1:-1] + ctrl[2:]) / 6     # 3 次 B スプライン上の点
        n = min(nseg + 1, len(pts))
        if n < 2: continue
        k = np.round(np.linspace(0, len(pts) - 1, n)).astype(int); p = pts[k, :3]; r = pts[k, 3] * widen
        r = np.maximum(r, r.max() * .25)
        T = np.gradient(p, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-12
        out = p - HEAD; out -= T * (out * T).sum(1, keepdims=True); out /= np.linalg.norm(out, axis=1, keepdims=True) + 1e-12
        seg = np.minimum(a + k, b - 1); c = np.tile(np.float32([.17, .085, .045]), (len(seg), 1)) if NAME(g) == 'brow' else g['col'][seg]; l = g['L'][seg]
        if nsides == 2:
            S = np.cross(T, out); S /= np.linalg.norm(S, axis=1, keepdims=True) + 1e-12
            v = np.stack([p - S * r[:, None], p + S * r[:, None]], 1).reshape(-1, 3)
            vp.append(v); vn.append(np.repeat(out, 2, 0)); m = 2
        else:
            U = np.cross(T, out); ang = np.arange(nsides) / nsides * 2 * np.pi
            d = out[:, None] * np.cos(ang)[None, :, None] + U[:, None] * np.sin(ang)[None, :, None]
            vp.append((p[:, None] + d * r[:, None, None]).reshape(-1, 3)); vn.append(d.reshape(-1, 3)); m = nsides
        vc.append(np.repeat(c, m, 0)); vl.append(np.repeat(l, m, 0))
        quads = m - 1 if m == 2 else m
        for i in range(n - 1):
            for j in range(quads):
                x, y = o + i * m + j, o + i * m + (j + 1) % m
                vf += [(x, y, y + m), (x, y + m, x + m)]
        o += n * m
    emit(name, cls, np.concatenate(vp).astype(np.float32), np.concatenate(vn).astype(np.float32), np.array(vf, np.uint32),
         np.concatenate(vc).astype(np.float32), np.concatenate(vl).astype(np.float32))

for gi, g in enumerate(geos):
    if g['type'] != 1: continue
    name = NAME(g); ns = len(strands(g)[0])
    if name == 'hair':
        keep, nseg, widen = {99832: (3900, 13, 18.0), 15600: (1500, 26, 6.6), 14432: (800, 14, 12.0), 3600: (900, 6, 2.4)}.get(ns, (ns // 10, 12, 8.0))
        ribbon(g, keep, nseg, widen, f'hair_{gi}', 'hair')
    elif name in ('lash', 'brow'): ribbon(g, ns, 5, .65 if name == 'brow' else 1.15, f'{name}_{gi}', 'lash')
    elif name == 'willow': ribbon(g, ns, 40, 1.1, f'willow_{gi}', 'matte', nsides=5)
    elif name == 'bark': ribbon(g, ns, 8, 1.0, f'bark_{gi}', 'matte', nsides=5)
    elif name == 'moss': ribbon(g, 5000, 1, 4.5, f'moss_{gi}', 'matte')
    else: raise SystemExit('unknown curve ' + name)

# ---------------------------------------------------------------- インスタンス
def quat_from(R):
    from scipy.spatial.transform import Rotation
    return Rotation.from_matrix(R).as_quat()

X = insts['x'].astype(np.float64)                       # (n,4,3): 3 本の軸と平行移動
M = np.transpose(X[:, :3], (0, 2, 1)); S = np.linalg.norm(M, axis=1); S[S == 0] = 1
R = M / S[:, None, :]
neg = np.linalg.det(R) < 0; R[neg, :, 0] *= -1; S[neg, 0] *= -1
Q = quat_from(R); T = X[:, 3]

def emit_inst(name, cls, mesh, ids, tint):
    P, N, col, F = mesh
    if len(F) == 0 or len(ids) == 0: return
    A, lo, sc = attrs_of(P, N, col, None)
    # 量子化の戻し(平行移動と一様拡大)はインスタンス行列に畳み込む
    t = T[ids] + np.einsum('nij,nj->ni', M[ids], np.broadcast_to(lo, (len(ids), 3)))
    inst = dict(TRANSLATION=G.attr(np.float32(t), target=None), ROTATION=G.attr(np.float32(Q[ids]), target=None),
                SCALE=G.attr(np.float32(S[ids] * sc), target=None))
    c = np.ones((len(ids), 3), np.float32) * tint; inst['_COLOR_0'] = G.attr(np.float32(c), target=None)
    l = np.zeros((len(ids), 4), np.uint8); l[:, :2] = np.uint8(np.clip(insts['light'][ids], 0, 1) * 255 + .5); inst['_ILIGHT'] = G.attr(l, normalized=True, target=None)
    G.mesh(name, A, G.index(F, len(P)), mat_index(cls), inst=inst, extras=dict(cls=cls))
    stats[cls] += len(F) * len(ids); stats['inst:' + cls] += len(ids)

byobj = collections.defaultdict(list)
for i, o in enumerate(insts['obj']): byobj[int(o)].append(i)
objgeos = collections.defaultdict(list)
for gi, g in enumerate(geos):
    if g['obj'] >= 0 and g['type'] != 1: objgeos[g['obj']].append(gi)

GEMS = {'ruby', 'sapphire', 'emerald', 'citrine', 'amethyst', 'aquamarine', 'morganite', 'diamond', 'peridot', 'spessartine', 'spinel', 'tanzanite', 'unripe', 'pink gem', 'rose'}
def gem_colour(m):
    c = np.exp(-mats[m]['sig'] * .032); c = c / max(c.max(), .25) if mats[m]['name'] != 'unripe' else c
    return np.clip(c, .02, 1) * (.93 if mats[m]['name'] == 'diamond' else .9)

def hull(P, ndir):
    """ファセット形状から ndir 方向の端点を選んで凸包にする(ndir=0 は元の面)。"""
    u = P[np.unique(np.round(P * 1e5).astype(int), axis=0, return_index=True)[1]]
    if ndir:
        k = np.arange(ndir) + .5; z = 1 - 2 * k / ndir; ph = k * 2.399963
        D = np.stack([np.sqrt(1 - z * z) * np.cos(ph), z, np.sqrt(1 - z * z) * np.sin(ph)], 1)
        u = u[np.unique(np.argmax(u @ D.T, axis=0))]
    h = ConvexHull(u); F = h.simplices.copy(); c = u.mean(0)
    n = np.cross(u[F[:, 1]] - u[F[:, 0]], u[F[:, 2]] - u[F[:, 0]]); flip = ((u[F].mean(1) - c) * n).sum(1) < 0
    F[flip] = F[flip][:, ::-1]
    return np.float32(u), None, None, F.astype(np.uint32)

CAM = np.array([.05, 1.36, 4.38])
pools = collections.defaultdict(lambda: ([], []))     # (形, 段階) -> (ids, 色)
shape_mesh = {}
pearl_ids = []
kernel_pool = []
for ob, gl in objgeos.items():
    ids = np.array(byobj.get(ob, []), int)
    if len(ids) == 0: continue
    first = geos[gl[0]]
    if first['type'] == 2:
        pearl_ids.append((first, ids)); continue
    is_gem = NAME(first) in GEMS
    if is_gem:
        P = first['P']; key = (len(first['F']), tuple(np.round(np.ptp(P, axis=0), 2)))
        fruit = len(gl) > 1
        pos = T[ids]; lit = insts['light'][ids]; moving = insts['moving'][ids] > 0
        near = np.linalg.norm(pos - [.4, 1.1, .3], axis=1) < .75
        front = (~moving) & (pos[:, 1] < .9) & (pos[:, 2] > .4) & (np.abs(pos[:, 0]) < 1.9)
        hidden = (~moving) & (~near) & (lit[:, 0] < .05) & (lit[:, 1] < .05) & (pos[:, 1] < .6) & (not fruit)
        stats['gems_hidden_dropped'] += int(hidden.sum())
        lod = np.where((fruit) & near, 0, np.where(near | ((np.linalg.norm(pos - CAM, axis=1) < 2.3) & (not fruit)) | (fruit), 1, np.where(front | moving, 2, 3)))
        for l in range(4):
            sel = ids[(lod == l) & ~hidden]
            if len(sel) == 0: continue
            if (key, l) not in shape_mesh: shape_mesh[(key, l)] = hull(P, [0, 14, 7, 4][l])
            pools[(key, l)][0].extend(sel); pools[(key, l)][1].extend([gem_colour(first['mat']) ** (1.8 if fruit else 1)] * len(sel))
        if fruit:
            kernel_pool.append((ids[near | (lit[:, 1] > .2)], gem_colour(first['mat']) ** 1.8))
        continue
    # 植物・花・刺繍など
    for gi in gl:
        g = geos[gi]
        if g['type'] != 0: continue
        name = NAME(g); P, N = np.nan_to_num(g['P']), np.nan_to_num(g['N']); F = clean(g['P'], g['F']); col = g['C']['base']
        near = (np.linalg.norm(T[ids] - HEAD, axis=1) < 1.0).mean() > .5
        if name in GEMS:      # 花の中心の小さな石
            m = hull(P, 7); key = ('flowergem', g['mat'])
            shape_mesh.setdefault(key, m); pools[key][0].extend(ids); pools[key][1].extend([gem_colour(g['mat'])] * len(ids)); continue
        first_i, inv = weld(P); P, N, col = P[first_i], N[first_i], col[first_i]; F = inv[F].astype(np.uint32)
        F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 2] != F[:, 0])]
        if len(F) == 0: continue
        cls = 'petal' if name in ('petal', 'stamen', 'thread') else 'leaf'
        comps = components(P, F); nc = len(comps); n = len(F)
        want = {'garden leaf': 450, 'palm leaf': 180, 'petal': 80, 'stamen': 24, 'thread': 36, 'physalis husk': 160, 'banana': 900, 'kernel': 20,
                'green stem': 24, 'bark': 60, 'gold leaf': 80, 'sclera': n, 'cornea': n, 'pearl': 20}.get(name)
        if name == 'thread': want = 20 if nc > 1 else 8
        if name in ('leaf', 'glossy leaf'):
            want = 14 if near else (10 if n <= 400 else 12)
            if nc > 1: want = 40
        if name in ('sclera', 'cornea'):
            tg = dict(sclera=6000, cornea=1200)[name]
            emit_inst(f'{name}_{gi}', 'eye' if name == 'sclera' else 'cornea', (P, N, col, simplify(P, F, tg, col=col) if name == 'sclera' else simplify(P, F, tg)), ids, insts['tint'][ids] * 0 + 1)
            continue
        if want is None: want = max(20, n // 10)
        if name in ('garden leaf', 'palm leaf') or (name in ('petal', 'leaf', 'thread') and nc > 3 and n > want):
            per = 2 if (name in ('garden leaf', 'thread') or want / nc < 4) else 4
            step = max(1, int(np.ceil(nc * per / want)))
            m = cards(P, N, col, comps, step, min(np.sqrt(step), 3.2) if name == 'garden leaf' else np.sqrt(step), four=per == 4)
        elif n > want:
            f2 = simplify(P, F, want, col=col); f3, (p2, n2, c2) = compact(f2, P, N, col) if len(f2) else (f2, (P, N, col)); m = (p2, n2, c2, f3)
        else:
            m = (P, N, col, F)
        emit_inst(f'{name.replace(" ", "_")}_{gi}', cls, m, ids, insts['tint'][ids])

# 宝石: 形と段階ごとに 1 つのインスタンスメッシュ
for k, (ids, cols) in pools.items():
    P, N, col, F = shape_mesh[k]; emit_inst(f'gem_{len(G.j["meshes"])}', 'gem', (P, None, None, F), np.array(ids), np.array(cols, np.float32))

# 実の中の核(光る種)
def ico():
    t = (1 + 5 ** .5) / 2
    v = np.array([(-1, t, 0), (1, t, 0), (-1, -t, 0), (1, -t, 0), (0, -1, t), (0, 1, t), (0, -1, -t), (0, 1, -t), (t, 0, -1), (t, 0, 1), (-t, 0, -1), (-t, 0, 1)], np.float32)
    v /= np.linalg.norm(v[0])
    return v, hull(v, 0)[3]
iv, iF = ico()
octv = np.array([(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)], np.float32); octF = hull(octv, 0)[3]
kids = np.concatenate([k for k, _ in kernel_pool]); kcol = np.concatenate([np.tile(c, (len(k), 1)) for k, c in kernel_pool])
# 核の形は元の kernel の寸法(単位の石に対して半径 約0.08x0.125)
emit_inst('kernels', 'kernel', (octv * np.float32([.085, .125, .085]), None, None, octF), kids, np.float32(np.clip(kcol * .8 + .06, 0, 1)))

# 真珠
def sphere_nodes():
    groups = collections.defaultdict(lambda: [[], []])
    for g in geos:
        if g['type'] != 2: continue
        P4 = g['P']
        if g['obj'] >= 0:
            for i in byobj.get(g['obj'], []):
                for p in P4:
                    groups[False][0].append(M[i] @ p[:3] + T[i]); groups[False][1].append(p[3] * abs(S[i, 0]))
        else:
            for p in P4:
                k = bool(np.linalg.norm(p[:3] - HEAD) < .28); groups[k][0].append(p[:3]); groups[k][1].append(p[3])
    base = next(g for g in geos if g['type'] == 2)
    for near, (pos, rad) in groups.items():
        v, f = (iv, iF) if near else (octv, octF)
        pos = np.float32(pos); rad = np.float32(rad); q, lo, sc = quant(v)
        A = dict(POSITION=G.attr(q, minmax=True), NORMAL=G.attr(np.int8(v * 127), normalized=True))
        n = len(pos)
        inst = dict(TRANSLATION=G.attr(np.float32(pos + lo * rad[:, None]), target=None), ROTATION=G.attr(np.tile(np.float32([0, 0, 0, 1]), (n, 1)), target=None),
                    SCALE=G.attr(np.float32(np.tile(rad[:, None] * sc, (1, 3))), target=None),
                    _COLOR_0=G.attr(np.tile(np.float32([.86, .79, .76]), (n, 1)), target=None),
                    _ILIGHT=G.attr(np.tile(np.uint8([190, 180, 0, 0]), (n, 1)), normalized=True, target=None))
        G.mesh(f'pearl_{int(near)}', A, G.index(f, len(v)), mat_index('pearl'), inst=inst, extras=dict(cls='pearl'))
        stats['pearl'] += len(f) * n
sphere_nodes()

# 床のタイル画像と光
Image.open(os.path.join(WORK, 'gem.floor.ppm')).save(os.path.join(OUT, 'floor.jpg'), quality=88)
Image.open(os.path.join(WORK, 'gem.floorlight.ppm')).save(os.path.join(OUT, 'floorlight.png'), optimize=True)

tris = sum(v for k, v in stats.items() if not k.startswith(('inst:', 'gems_', 'skin_')))
G.write(os.path.join(OUT, 'scene.glb'), extras=dict(sun=sun.tolist(), triangles=int(tris)))
for k, v in sorted(stats.items(), key=lambda x: -x[1]): print(f'{v:10d} {k}')
print('total triangles', tris, ' size MB', os.path.getsize(os.path.join(OUT, 'scene.glb')) / 1e6)
json.dump(dict(stats, total=int(tris)), open(os.path.join(WORK, 'stats.json'), 'w'), indent=1)

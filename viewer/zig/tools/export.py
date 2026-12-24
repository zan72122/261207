"""焼き上がり形状 → 削減 → (Zig で光を焼く) → GLB。 export.py prep|write <work>"""
import sys, os, pickle, numpy as np, meshoptimizer as mo
from glb import GLB

mode, W = sys.argv[1], sys.argv[2]
ROOT = os.path.join(W, 'src_zig'); BAKE = os.path.join(ROOT, 'zig-out/bake')
TOTAL = int(os.environ.get('TRIS', 1_980_000))

def octdec(e):
    x = (e & 0xffff).astype(np.float32) * (2 / 65535) - 1; y = (e >> 16).astype(np.float32) * (2 / 65535) - 1
    z = 1 - abs(x) - abs(y); m = z < 0
    x2 = np.where(m, (1 - abs(y)) * np.where(x >= 0, 1, -1), x); y2 = np.where(m, (1 - abs(x)) * np.where(y >= 0, 1, -1), y)
    n = np.stack([x2, y2, z], 1).astype(np.float32); return n / np.linalg.norm(n, axis=1, keepdims=True)

def load(name):
    b = np.memmap(os.path.join(BAKE, name + '.bin'), np.uint8, 'r')
    kind, nprim, nvert, nnode, nblock = np.frombuffer(b, np.uint32, 5, 4)
    o_node, o_block, o_nrm, o_attr, o_idx = (int(v) for v in np.frombuffer(b, np.uint64, 5, 48))
    size = 320 if kind == 0 else 384
    blk = np.asarray(b[o_block:o_block + int(nblock) * size]).reshape(int(nblock), size)
    f = lambda a, c: blk[:, a * 4:(a + c) * 4].copy().view(np.float32)
    if kind == 0:
        idx = np.frombuffer(b, np.uint32, int(nprim) * 3, o_idx).reshape(-1, 3)
        v0 = f(0, 24).reshape(-1, 3, 8); e1 = f(24, 24).reshape(-1, 3, 8); e2 = f(48, 24).reshape(-1, 3, 8)
        ids = blk[:, 72 * 4:80 * 4].copy().view(np.uint32)
        P = np.full((int(nvert), 3), np.nan, np.float32)
        t = idx[ids.ravel()]
        p0 = v0.transpose(0, 2, 1).reshape(-1, 3)
        d1 = e1.transpose(0, 2, 1).reshape(-1, 3); d2 = e2.transpose(0, 2, 1).reshape(-1, 3)
        ok = (d1 != 0).any(1) | (d2 != 0).any(1)          # 端数の枠(退化)は除く
        for k, p in ((0, p0), (1, p0 + d1), (2, p0 + d2)): P[t[ok, k], 0:3] = p[ok]
        N = octdec(np.frombuffer(b, np.uint32, int(nvert), o_nrm))
        T = idx[~np.isnan(P[idx]).any((1, 2))].astype(np.uint32)
        return dict(kind=0, P=np.nan_to_num(P), N=N, T=T)
    n = int(nprim)
    a = f(0, 24).reshape(-1, 3, 8).transpose(0, 2, 1).reshape(-1, 3); c = f(24, 24).reshape(-1, 3, 8).transpose(0, 2, 1).reshape(-1, 3)
    ra = f(48, 8).ravel(); rb = f(56, 8).ravel(); ids = blk[:, 64 * 4:72 * 4].copy().view(np.uint32).ravel()
    A = np.zeros((n, 3), np.float32); B = A.copy(); RA = np.zeros(n, np.float32); RB = RA.copy()
    m = (ra > 0) | (rb > 0)
    A[ids[m]] = a[m]; B[ids[m]] = c[m]; RA[ids[m]] = ra[m]; RB[ids[m]] = rb[m]
    # 区間は糸ごとに順に並ぶ。idx = (seed, t0, t1)、t0==0 が糸の先頭
    idx = np.frombuffer(b, np.uint32, n * 3, o_idx).reshape(-1, 3)
    start = np.flatnonzero(idx[:, 1].view(np.float32) == 0)
    return dict(kind=1, A=A, B=B, RA=RA, RB=RB, start=np.append(start, n))

# ---------- 場面 ----------
insts, cams = [], {}
for l in open(os.path.join(W, 'inst.txt')):
    s = l.split()
    if s[0] == 'I':
        M = np.array(s[4:16], np.float32).reshape(3, 4)
        insts.append(dict(file=s[1], mat=s[2], M=M))
    elif s[0] == 'C': cams[s[1]] = np.array(s[2:], np.float64)
    elif s[0] == 'H': h = np.array(s[1:], np.float32); HEAD_O = h[:3]; HEAD = h[3:].reshape(3, 3)
EYE_HALL = cams['hall'][:3].astype(np.float32); EYE_PORT = cams['portrait'][:3].astype(np.float32)

def unit(a): return a / (np.linalg.norm(a, axis=-1, keepdims=True) + 1e-20)

# 区分: (出力ノード名, 削減予算(相対値))
def group(it):
    f, m = it['file'], it['mat']
    if f == 'head': return 'skin_rest', 60
    if f == 'body': return 'body', 130
    if f in ('bodice', 'sash'): return 'dress', {'bodice': 70, 'sash': 12}[f]
    if f == 'skirt': return 'dress', 100
    if m == 'tulle': return 'tulle', 30
    if f == 'pearls': return 'jewels', 30
    if f == 'crown': return 'jewels', 30
    if f == 'pendant': return 'jewels', 3.7
    if f == 'unicorn': return 'unicorn', 200
    if f == 'unieye': return 'unicorn', 8
    if f == 'swan': return 'swan', 70
    if f in ('pedestal', 'swanbase'): return 'ice_bases', {'pedestal': 25, 'swanbase': 10}[f]
    if f == 'floor': return 'floor', 80
    if f == 'water': return 'water', 30
    if f in ('vault', 'backwall', 'leftbay', 'rightbay', 'knot'): return 'walls', 'wall'
    if m == 'brick': return 'window_bricks', 'brick'
    if m == 'ice_col': return 'pillars', 'col'
    if f.startswith('grass'): return 'grass', 30
    if m in ('petal', 'pollen', 'leaf', 'stem'): return 'flowers', 'flora'
    if f == 'bead': return 'drops', 'bead'
    return 'chandelier', 'lamp'
SHARED = dict(wall=75, brick=30, col=130, flora=330, bead=3, lamp=60)

# 1実体ごとの目標三角形数: 同じ予算を持つ実体の間では元の三角形数で配分
cache = {}
def geo(f):
    if f not in cache: cache[f] = load(f)
    return cache[f]

HAIR_TRIS = 260_000
fine = ('eyes', 'brow', 'lash')
todo = [it for it in insts if it['file'] not in ('hair', 'lash', 'brow', 'cornea')]

def submesh(P, N, T):
    used, inv = np.unique(T, return_inverse=True)
    return P[used], N[used], inv.reshape(-1, 3).astype(np.uint32)

def reduce(P, N, T, target):
    if len(T) <= target: return submesh(P, N, T)
    I = T.ravel().astype(np.uint32)
    out = np.zeros_like(I)
    n = mo.simplify(out, I, P, len(I), len(P), 12, target_index_count=max(12, int(target) * 3), target_error=1e3)
    if n > target * 3 * 1.4:   # 部品が細かく分かれて下がらない時は位置だけを頼りにした簡略化
        n2 = mo.simplify_sloppy(out2 := np.zeros_like(I), I, P, len(I), len(P), 12, target_index_count=int(target) * 3, target_error=1e3)
        if n2 > 0: out, n = out2, n2
    return submesh(P, N, out[:n].reshape(-1, 3))

parts = []   # dict(group, P(world), N, T, mat, kind)
def add(group_, mat, P, N, T):
    parts.append(dict(group=group_, mat=mat, P=P.astype(np.float32), N=N.astype(np.float32), T=T.astype(np.uint32)))

def world(it, P, N):
    M = it['M']; A = M[:, :3]
    return P @ A.T + M[:, 3], unit(N @ np.linalg.inv(A))

def face_mask(Pw, T):
    local = (Pw - HEAD_O) @ HEAD.T          # HEAD の行 = 頭局所軸の世界成分
    c = local[T].mean(1)
    return (c[:, 2] > 2.0) & (c[:, 1] > -12.0) & (c[:, 1] < 8.0) & (abs(c[:, 0]) < 8.5)

def prep():
    # --- 削減しない顔 ---
    head = next(i for i in insts if i['file'] == 'head'); g = geo('head')
    Pw, Nw = world(head, g['P'], g['N']); fm = face_mask(Pw, g['T'])
    add('face', 'skin', *submesh(Pw, Nw, g['T'][fm])); head_rest = g['T'][~fm]
    fixed = int(fm.sum())
    eyes = next(i for i in insts if i['file'] == 'eyes'); e = geo('eyes')
    add('eyes', 'eye', *submesh(*world(eyes, e['P'], e['N']), e['T'])); fixed += len(e['T'])
    ribbons = []
    for name in ('lash', 'brow'):
        it = next(i for i in insts if i['file'] == name); c = geo(name)
        r = ribbon(it, c, name, stride=1, points=None, wscale=1.0, view='portrait'); add(name, name, *r); fixed += len(r[2])
    # --- 髪 ---
    it = next(i for i in insts if i['file'] == 'hair'); c = geo('hair')
    ns = len(c['start']) - 1; pts = 15
    stride = max(1, int(np.ceil(ns / (HAIR_TRIS / (2 * (pts - 1))))))
    r = ribbon(it, c, 'hair', stride=stride, points=pts, wscale=stride * 0.8, view='radial'); add('hair', 'hair', *r); fixed += len(r[2])
    # --- 残りを配分 ---
    rest = [i for i in todo if i['file'] not in ('eyes',)]
    weights = {}
    count = lambda it: len(head_rest) if it['file'] == 'head' else len(geo(it['file'])['T'])
    pool = {}
    for it in rest:
        k = group(it)[1]
        if isinstance(k, str): pool[k] = pool.get(k, 0) + count(it)
    budget = []
    for it in rest:
        k = group(it)[1]
        budget.append(SHARED[k] * count(it) / pool[k] if isinstance(k, str) else k)
    scale = (TOTAL - fixed) / sum(budget)
    print('fixed (face, eyes, lash, brow, hair)', fixed, 'face', int(fm.sum()), 'scale', scale, 'hair stride', stride)
    red = {}
    for it, b in zip(rest, budget):
        target = min(count(it), max(4, int(b * scale))); f = it['file']
        key = (f, target)
        if key not in red:
            g = geo(f); T = head_rest if f == 'head' else g['T']
            if f.startswith('grass'):     # 草は葉を間引いてから簡略化
                lab = components(T, len(g['P'])); T = T[lab[T[:, 0]] % 5 == 0]
            red[key] = reduce(g['P'], g['N'], T, target)
        P, N, T = red[key]
        add(group(it)[0], it['mat'], *world(it, P, N), T)
    print('triangles', sum(len(p['T']) for p in parts))
    rays()

def components(T, nv):
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    r = T[:, [0, 1, 2]].ravel(); c = T[:, [1, 2, 0]].ravel()
    return connected_components(coo_matrix((np.ones(len(r)), (r, c)), (nv, nv)), directed=False)[1]

def ribbon(it, c, name, stride, points, wscale, view):
    st = c['start']; ids = np.arange(0, len(st) - 1, stride)
    Ps, Ns, Ts = [], [], []; base = 0
    A = it['M'][:, :3]
    for s in ids:
        a, b = st[s], st[s + 1]
        if b <= a: continue
        p = np.vstack([c['A'][a:b], c['B'][b - 1:b]]); r = np.append(c['RA'][a:b], c['RB'][b - 1])
        if points and len(p) > points:
            k = np.linspace(0, len(p) - 1, points).round().astype(int); p = p[k]; r = r[k]
        p = p @ A.T + it['M'][:, 3]
        t = unit(np.gradient(p, axis=0))
        n = unit(EYE_PORT - p) if view == 'portrait' else unit(p - HEAD_O)
        side = unit(np.cross(t, n)); n = unit(np.cross(side, t))
        w = r[:, None] * wscale
        w = np.maximum(w, 0.004)
        v = np.empty((len(p) * 2, 3)); v[0::2] = p - side * w; v[1::2] = p + side * w
        Ps.append(v); Ns.append(np.repeat(n, 2, 0))
        i = base + 2 * np.arange(len(p) - 1)[:, None]
        Ts.append((i + np.array([0, 1, 2])).reshape(-1, 3)); Ts.append((i + np.array([1, 3, 2])).reshape(-1, 3))
        base += len(v)
    return np.concatenate(Ps).astype(np.float32), np.concatenate(Ns).astype(np.float32), np.concatenate(Ts).astype(np.uint32)

THIN = {'petal', 'leaf', 'pollen', 'stem'}
ROOM = {'snow', 'floor', 'water', 'brick'}
def rays():
    R = []
    for p in parts:
        P, N, T, m = p['P'], p['N'], p['T'], p['mat']
        n = N.copy()
        # 縁の頂点は外れやすいので、隣の三角形の重心へ少し寄せた点を見る
        cen = P[T].mean(1); acc = np.zeros_like(P); cnt = np.zeros(len(P))
        for k in range(3): np.add.at(acc, T[:, k], cen); np.add.at(cnt, T[:, k], 1)
        q = P + (acc / np.maximum(cnt, 1)[:, None] - P) * 0.12
        if m in ('hair', 'lash', 'brow'):
            q = (P[0::2] + P[1::2]) / 2; q = np.repeat(q, 2, 0); off = 0.25
        else: off = 0.12
        if m in ROOM:
            ref = np.array([0, 200, 0], np.float32) if m != 'brick' else None
            tow = unit(ref - P) if ref is not None else np.tile([0, 0, 1.0], (len(P), 1))
            n *= np.where((n * tow).sum(1) < 0, -1, 1)[:, None]
        elif m in THIN:
            n *= np.where((n * unit(EYE_HALL - P)).sum(1) < 0, -1, 1)[:, None]
        elif m in ('satin', 'tulle'):
            out = P - np.array([28.683, 0, 1.921], np.float32); out[:, 1] = 0
            n *= np.where((n * unit(out)).sum(1) < -0.3, -1, 1)[:, None]
        if m == 'eye':           # 角膜ごしに肖像カメラの向きから見る
            d = unit(q - EYE_PORT); o = q - d * 1.6
        else:
            d = -n; o = q + n * off
        p['n'] = n
        R.append(np.concatenate([o, d], 1).astype(np.float32))
    np.concatenate(R).tofile(os.path.join(W, 'rays.bin'))
    pickle.dump(parts, open(os.path.join(W, 'parts.pkl'), 'wb'))
    print('rays', sum(len(r) for r in R))

# ---------- 元の現像 (rt/film.zig の tone / law) ----------
LUM = np.array([.2126, .7152, .0722], np.float32)
def tone(c, ev=0.0):
    c = np.maximum(c * 2.0 ** ev, 1e-10)
    m = np.array([[.842479062253094, .0784335999999992, .0792237451477643], [.0423282422610123, .878468636469772, .0791661274605434], [.0423756549057051, .0784336, .879142973793104]])
    e = np.clip((np.log2(np.maximum(c @ m.T, 1e-10)) + 12.47393) / (4.026069 + 12.47393), 0, 1)
    a = 15.5 * e**6 - 40.14 * e**5 + 31.96 * e**4 - 6.868 * e**3 + .4298 * e**2 + .1191 * e - .00232
    l0 = np.maximum(a @ LUM, 1e-6)
    a = .4 * np.maximum(a, 0) ** 1.6 + .6 * a * (l0 ** .6)[:, None]
    l = (a @ LUM)[:, None]; a = l + (a - l) * 1.27
    mi = np.array([[1.19687900512017, -.0980208811401368, -.0990297440797205], [-.0528968517574562, 1.15190312990417, -.0989611768448433], [-.0529716355144438, -.0980434501171241, 1.15107367264116]])
    return np.clip(a @ mi.T, 0, 1) ** 2.2

def law(c):
    A = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
    B = np.array([[.2104542553, .793617785, -.0040720468], [1.9779984951, -2.428592205, .4505937099], [.0259040371, .7827717662, -.808675766]])
    lab = np.cbrt(np.maximum(c @ A.T, 0)) @ B.T
    L = np.clip(lab[:, 0], .055, .984); ab = lab[:, 1:]
    def back(ab, k):
        x = np.stack([L, ab[:, 0] * k, ab[:, 1] * k], 1)
        lms = x @ np.array([[1, .3963377774, .2158037573], [1, -.1055613458, -.0638541728], [1, -.0894841775, -1.291485548]]).T
        return lms**3 @ np.array([[4.0767416621, -3.3077115913, .2309699292], [-1.2684380046, 2.6097574011, -.3413193965], [-.0041960863, -.7034186147, 1.707614701]]).T
    k = np.ones(len(c))
    for _ in range(24):
        r = back(ab, k); bad = (r.max(1) > 1) | (r.min(1) < 0)
        k = np.where(bad, k * .93, k)
    return np.clip(back(ab, k), 0, 1)

def smooth(C, T, iters):
    for _ in range(iters):
        cen = C[T].mean(1); acc = C.copy(); cnt = np.ones(len(C))
        for k in range(3): np.add.at(acc, T[:, k], cen); np.add.at(cnt, T[:, k], 1)
        C = acc / cnt[:, None]
    return C

ALPHA = {'tulle': .42, 'water': .88, 'gem': .8, 'ice_clear': 1.0}
TEX = {'floor': (768, 1680), 'water': (512, 1024)}
def texrays():
    """床と水は模様が細かいので画像に焼く。向きは元の全景カメラから(映り込みも元の見え方になる)。"""
    from scipy.spatial import cKDTree
    R, meta = [], {}
    for f, (tw, th) in TEX.items():
        it = next(i for i in insts if i['file'] == f); g = geo(f)
        P, _ = world(it, g['P'], g['N']); P = P[np.unique(g['T'])]
        lo, hi = P[:, [0, 2]].min(0), P[:, [0, 2]].max(0)
        u, v = np.meshgrid((np.arange(tw) + .5) / tw, (np.arange(th) + .5) / th)
        xz = lo + np.c_[u.ravel(), v.ravel()] * (hi - lo)
        y = P[cKDTree(P[:, [0, 2]]).query(xz)[1], 1]
        q = np.c_[xz[:, 0], y, xz[:, 1]].astype(np.float32); d = unit(q - EYE_HALL)
        R.append(np.c_[q - d * 0.25, d].astype(np.float32)); meta[f] = (lo, hi)
    np.concatenate(R).tofile(os.path.join(W, 'rays_tex.bin'))
    pickle.dump(meta, open(os.path.join(W, 'tex.pkl'), 'wb'))

def textures():
    from PIL import Image
    import io
    rad = np.fromfile(os.path.join(W, 'rad_tex.bin'), np.float32).reshape(-1, 3); at = 0; out = {}
    meta = pickle.load(open(os.path.join(W, 'tex.pkl'), 'rb'))
    for f, (tw, th) in TEX.items():
        c = np.nan_to_num(rad[at:at + tw * th].astype(np.float64)).reshape(th, tw, 3); at += tw * th
        from scipy.ndimage import median_filter, gaussian_filter
        c = gaussian_filter(median_filter(c, (3, 3, 1)), (.6, .6, 0))
        x = law(tone(c.reshape(-1, 3)))
        x = np.where(x <= .0031308, 12.92 * x, 1.055 * x ** (1 / 2.4) - .055)
        b = io.BytesIO(); Image.fromarray((x.reshape(th, tw, 3) * 255 + .5).clip(0, 255).astype(np.uint8)).save(b, 'JPEG', quality=92)
        out[f] = (b.getvalue(), *meta[f])
    assert at == len(rad)
    return out

def write():
    parts = pickle.load(open(os.path.join(W, 'parts.pkl'), 'rb'))
    rad = np.fromfile(os.path.join(W, 'rad.bin'), np.float32).reshape(-1, 3)
    at = 0
    for p in parts:
        n = len(p['P']); C = np.nan_to_num(rad[at:at + n].astype(np.float64)); at += n
        m = p['mat']
        C = smooth(C, p['T'], {'skin': 3, 'eye': 0, 'hair': 1, 'lash': 0, 'brow': 0, 'gem': 0, 'petal': 1}.get(m, 2))
        p['C'] = law(tone(C))
    assert at == len(rad)
    tex = textures()
    g = GLB(); names = sorted({p['group'] for p in parts})
    for name in names:
        ps = [p for p in parts if p['group'] == name]
        P = np.concatenate([p['P'] for p in ps]) * 0.01     # cm → m
        C = np.concatenate([p['C'] for p in ps])
        al = np.concatenate([np.full(len(p['P']), ALPHA.get(p['mat'], 1.0)) for p in ps])
        off = np.cumsum([0] + [len(p['P']) for p in ps])
        T = np.concatenate([p['T'] + o for p, o in zip(ps, off)]).astype(np.uint32)
        nv = len(P)
        uv = None
        if name in tex:
            data, lo2, hi2 = tex[name]
            uv = np.clip((P[:, [0, 2]] * 100 - lo2) / (hi2 - lo2), 0, 1); C = np.ones_like(C); al = np.ones_like(al)
        # 頂点の並びを描画向けに整える(圧縮率も上がる)
        I = T.ravel(); opt = np.zeros_like(I); mo.optimize_vertex_cache(opt, I, len(I), nv)
        remap = np.zeros(nv, np.uint32); nu = mo.optimize_vertex_fetch_remap(remap, opt, len(opt), nv)
        used = remap != 0xffffffff
        P2 = np.zeros((nu, 3)); C2 = np.zeros((nu, 4)); P2[remap[used]] = P[used]; C2[remap[used]] = np.c_[C, al][used]
        I = remap[opt].reshape(-1, 3)
        if uv is not None:
            uv2 = np.zeros((nu, 2)); uv2[remap[used]] = uv[used]
        lo, hi = P2.min(0), P2.max(0); ctr = (lo + hi) / 2; ext = (hi - lo).max() / 2 or 1
        qp = np.round((P2 - ctr) / ext * 32767).astype(np.int16)
        qc = np.round(C2 * 65535).astype(np.uint16)
        blend = bool((al < 1).any())
        pbr = dict(metallicFactor=0, roughnessFactor=1)
        attrs = dict(POSITION=g.attr(qp, normalized=True, minmax=True))
        if uv is not None:
            pbr['baseColorTexture'] = dict(index=g.texture(data))
            attrs['TEXCOORD_0'] = g.attr(np.round(uv2 * 65535).astype(np.uint16), normalized=True)
        else: attrs['COLOR_0'] = g.attr(qc, normalized=True)
        mat = g.material(name if uv is not None else 'blend' if blend else 'opaque', dict(pbrMetallicRoughness=pbr, doubleSided=True,
                         extensions=dict(KHR_materials_unlit={}), **({'alphaMode': 'BLEND'} if blend else {})))
        g.mesh(name, attrs, g.index(I, nu), mat, node=dict(translation=ctr.tolist(), scale=[float(ext)] * 3))
        print(f'{name:14s} tris {len(I):8d} verts {nu:8d}')
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'scene.glb')
    g.write(out)
    print('total', sum(len(p['T']) for p in parts), 'bytes', os.path.getsize(out))

if mode == 'prep': prep(); texrays()
elif mode == 'texrays': texrays()
else: write()

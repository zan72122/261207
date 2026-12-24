"""dump した場面 → 削減 → 元の照明で焼き込み → scene.glb / env.png / views.json"""
import sys, os, struct, json, io, subprocess, collections
import numpy as np, meshoptimizer as mo
from PIL import Image
from glb import GLB
WORK, SRC, OUT = sys.argv[1:4]
BUDGET = int(os.environ.get('BUDGET', 1_850_000))
EXPOSURE = .80

# ---------- 読み込み ----------
f = open(f'{WORK}/candy.scene', 'rb')
u32 = lambda: struct.unpack('<I', f.read(4))[0]
def vec(dt, k=1):
    n = u32(); a = np.fromfile(f, dt, n * k); return a.reshape(n, k) if k > 1 else a
mats = []
for _ in range(u32()):
    n = f.read(u32()).decode(); mats.append((n, u32()))
COL = np.dtype([('base', 'f4', 3), ('trans', 'f4', 3), ('emit', 'f4', 3), ('rough', 'f4'), ('metal', 'f4')])
geos = []
for _ in range(u32()):
    t, m, own = u32(), u32(), u32() - 1
    g = dict(type=t, mat=mats[m][0], own=own)
    if t == 0:
        g['P'] = vec('f4', 3); g['N'] = vec('f4', 3); g['UV'] = vec('f4', 2); g['F'] = vec('u4', 3)
        n = u32(); g['C'] = np.fromfile(f, COL, n)
    elif t == 1:
        g['P'] = vec('f4', 4); g['I'] = vec('u4'); g['A'] = vec('f4', 4); g['col'] = vec('f4', 3)
    else:
        g['P'] = vec('f4', 4)
    geos.append(g)
IT = np.dtype([('obj', 'u4'), ('x', 'f4', 12), ('col', 'f4', 3)])
insts = np.fromfile(f, IT, u32())
info = json.load(open(f'{WORK}/candy.info.json'))
EYE, FWD, RIGHT, PALM = [np.array(info[k], 'f4') for k in ('eye', 'fwd', 'right', 'palm')]
byobj = collections.defaultdict(list)
for i, I in enumerate(insts): byobj[int(I['obj'])].append(i)
def xform(x): return x.reshape(4, 3)[:3].T.astype('f4'), x.reshape(4, 3)[3].astype('f4')

# ---------- 分類 ----------
GUM = {'gRed', 'gOrange', 'gLemon', 'gGreen', 'gPine', 'gPink'}
def cls_of(m):
    if m in ('skin',): return 'skin'
    if m == 'caruncle': return 'skin'
    if m == 'sclera': return 'eye'
    if m == 'cornea': return 'cornea'
    if m == 'tulle': return 'tulle'
    if m in ('satin', 'velvet', 'tulle', 'lace', 'fluff', 'fluffCore', 'bodiceSatin', 'thread', 'piping'): return 'cloth'
    if m in GUM: return 'gummy'
    if m == 'jelly': return 'carpet'
    if m.startswith('cloud'): return 'cloud'
    if m.startswith('arch_'): return 'arch'
    if m in ('bekko', 'honey', 'rose', 'cherry', 'mint', 'soda', 'grape', 'lemon', 'orange', 'clear', 'palmSyrup') or m.startswith('big_'): return 'candy'
    if m.startswith('choc') or m == 'ganache' or m.startswith('tile'): return 'choc'
    if m == 'gold': return 'gold'
    if m == 'flame' or m.startswith('pane'): return 'glow'
    if m in ('lash', 'brow'): return 'lash'
    if m == 'hair': return 'hair'
    return 'sweet'
# 削減の重み(大きいほど三角形を多く残す)
WEIGHT = dict(skin=1.6, cloth=1.3, candy=1.0, choc=2.0, sweet=.8, gummy=1.0, carpet=3, cloud=.6, arch=.7, gold=.8, glow=.5)

# ---------- 簡略化 ----------
def compact(F, *arrs):
    u, inv = np.unique(F, return_inverse=True)
    return inv.reshape(-1, 3).astype('u4'), [a[u] for a in arrs]
def weld(P, F, arrs):
    key = np.round(P * 2e5).astype('i8')
    _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    F = inv.ravel()[F].astype('u4')
    F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    return P[first], F, [a[first] for a in arrs]
def simplify(P, F, target, lock=False, sloppy=True):
    if len(F) <= target: return F
    idx = np.ascontiguousarray(F.ravel(), 'u4'); P = np.ascontiguousarray(P, 'f4'); dst = np.zeros_like(idx)
    n = mo.simplify(dst, idx, P, target_index_count=target * 3, target_error=.05 if not lock else .02, options=1 if lock else 0)
    out = dst[:n].copy()
    if sloppy and not lock and n > target * 3 * 1.4:
        d2 = np.zeros_like(out); m = mo.simplify_sloppy(d2, out, P, target_index_count=target * 3, target_error=.08)
        if m: out = d2[:m].copy()
    return out.reshape(-1, 3)
def normals(P, F):
    fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
    N = np.zeros_like(P)
    for k in range(3): np.add.at(N, F[:, k], fn)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-20)

def ico(sub):
    t = (1 + 5 ** .5) / 2
    if sub == 0:
        P = np.array([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]], 'f4')
        F = np.array([[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]], 'u4')
        return P, F
    P = np.array([[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]], 'f4')
    F = np.array([[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]], 'u4')
    return P / np.linalg.norm(P, axis=1, keepdims=True), F

# ---------- 線(髪・睫毛・糸・綿) → 帯 ----------
def strands(g):
    I = g['I']; br = np.flatnonzero(np.diff(I.astype('i8')) != 1) + 1
    return np.r_[0, br], np.r_[br, len(I)]
def ribbons(g, keep, nseg, widen, center, rng):
    s0, s1 = strands(g); ns = len(s0)
    sel = np.sort(rng.choice(ns, min(keep, ns), replace=False))
    P, F, N, C = [], [], [], []; base = 0
    L = s1[sel] - s0[sel]
    for n in np.unique(L):
        ids = sel[L == n]; m = n + 1
        k = min(nseg, n) + 1
        pick = np.round(np.linspace(0, m - 1, k)).astype(int)
        pi = g['I'][s0[ids]][:, None] + 1 + pick[None]
        pts = g['P'][pi]; p = pts[..., :3]; r = pts[..., 3:] * widen
        r[:, -1] *= .3
        T = np.gradient(p, axis=1); T /= np.maximum(np.linalg.norm(T, axis=2, keepdims=True), 1e-12)
        o = p - center; o -= T * (o * T).sum(2, keepdims=True); o /= np.maximum(np.linalg.norm(o, axis=2, keepdims=True), 1e-12)
        W = np.cross(T, o)
        V = np.stack([p - W * r, p + W * r], 2).reshape(len(ids), 2 * k, 3)
        col = g['col'][s0[ids][:, None] + np.minimum(pick, n - 1)[None]]
        q = np.arange(k - 1) * 2
        tri = np.concatenate([np.stack([q, q + 1, q + 3], 1), np.stack([q, q + 3, q + 2], 1)])
        F.append((tri[None] + (base + np.arange(len(ids)) * 2 * k)[:, None, None]).reshape(-1, 3))
        P.append(V.reshape(-1, 3)); N.append(np.repeat(o, 2, 1).reshape(-1, 3)); C.append(np.repeat(col, 2, 1).reshape(-1, 3))
        base += len(ids) * 2 * k
    return np.concatenate(P).astype('f4'), np.concatenate(F).astype('u4'), np.concatenate(N).astype('f4'), np.concatenate(C).astype('f4'), ns

meshes = []   # dict(cls, mat, P,N,F, base,trans,emit, uv?, inst=list of instance ids or None)
def add(mat, cls, P, F, N, base, trans=None, emit=None, inst=None, uv=None):
    z = np.zeros_like(base)
    meshes.append(dict(mat=mat, cls=cls, P=P, F=F, N=N, base=base, trans=z if trans is None else trans, emit=z if emit is None else emit, inst=inst, uv=uv))

rng = np.random.default_rng(3)
# --- 線 ---
# (残す本数, 1本の分割, 太さ倍率)
HAIR_PLAN = []
head_c = EYE - FWD * .075 + np.array([0, .01, 0], 'f4')
hair_i = 0
for g in geos:
    if g['type'] != 1: continue
    ns = len(strands(g)[0]); m = g['mat']
    if m in ('lash', 'brow'):
        P, F, N, C, _ = ribbons(g, ns, 99, 1.0, head_c, rng); add(m, 'lash', P, F, N, C)
    elif m == 'hair':
        nseg_orig = len(g['I']) / ns
        if nseg_orig > 100: keep, nseg, w = 1400, 28, 3.5      # 三つ編み
        elif ns > 30000: keep, nseg, w = 6200, 14, 13.5          # 本体
        elif ns > 4000: keep, nseg, w = 2200, 18, 5.5           # 前髪の房
        else: keep, nseg, w = ns, 9, 1.3                        # 後れ毛
        P, F, N, C, _ = ribbons(g, keep, nseg, w, head_c, rng); add(m, 'hair', P, F, N, C)
    else:   # 綿あめの縁取りなど
        cen = g['P'][:, :3].mean(0)
        keep = min(ns, max(1, int(45000 / (2 * 5))))
        P, F, N, C, _ = ribbons(g, keep, 5, min(5., (ns / keep) ** .7), cen, rng); add(m, 'cloth', P, F, N, C)
print('ribbons', sum(len(x['F']) for x in meshes), flush=True)

# --- 球(真珠など) ---
for g in geos:
    if g['type'] != 2 or g['mat'] == 'bubble': continue
    for sub, sel in ((0, g['P'][:, 3] < .0045), (1, g['P'][:, 3] >= .0045)):
        S = g['P'][sel]
        if not len(S): continue
        p, fc = ico(sub)
        P = (S[:, None, :3] + p[None] * S[:, None, 3:]).reshape(-1, 3); F = (fc[None] + (np.arange(len(S)) * len(p))[:, None, None]).reshape(-1, 3)
        N = np.tile(p, (len(S), 1))
        col = np.tile(np.array([.82, .72, .72], 'f4'), (len(P), 1))
        add(g['mat'], 'sweet', P, F.astype('u4'), N, col)

# --- 三角形メッシュ: 物体ごとにまとめる ---
items = collections.defaultdict(list)    # (own, cls) -> geos
for g in geos:
    if g['type'] != 0 or not len(g['F']): continue
    cls = cls_of(g['mat'])
    if g['own'] >= 0 and not byobj[g['own']]: continue
    items[(g['own'], g['mat'] if cls in ('carpet', 'skin', 'cloud') or g['mat'] in ('bekko', 'satin', 'bodiceSatin') else cls)].append(g)
face_tris = 0; parts = []
for (own, key), gl in items.items():
    off = 0; P = []; F = []; N = []; C = []; UV = []
    for g in gl:
        P.append(g['P']); N.append(g['N']); C.append(g['C']); UV.append(g['UV']); F.append(g['F'] + off); off += len(g['P'])
    P, F, N, C, UV = [np.concatenate(x) for x in (P, F, N, C, UV)]
    if gl[0]['mat'].startswith('cloud'):   # 綿あめの毛羽は三角形では出せないので、形を均して柔らかくする
        _, first, gid = np.unique(np.round(P * 1e4).astype('i8'), axis=0, return_index=True, return_inverse=True)
        F = gid.ravel()[F].astype('u4'); P, N, C, UV = P[first], N[first], C[first], UV[first]
        for _ in range(12):
            acc = np.zeros_like(P); cnt = np.zeros(len(P)); mean = P[F].mean(1)
            for k in range(3): np.add.at(acc, F[:, k], mean); np.add.at(cnt, F[:, k], 1)
            P = (acc / np.maximum(cnt, 1)[:, None]).astype('f4')
        N = normals(P, F)
    F, (P, N, C, UV) = compact(F, P, N, C, UV)
    parts.append(dict(own=own, mat=gl[0]['mat'], cls=cls_of(gl[0]['mat']), P=P, F=F, N=N, C=C, UV=UV, count=1 if own < 0 else len(byobj[own])))

# 姫の顔まわりと目は削減しない
keep_full = []
for p in parts:
    if p['mat'] in ('skin',):
        c = p['P'][p['F']].mean(1); near = (np.linalg.norm(c - EYE, axis=1) < .135)
        q = dict(p); q['F'], (q['P'], q['N'], q['C'], q['UV']) = compact(p['F'][near], p['P'], p['N'], p['C'], p['UV'])
        keep_full.append(q)
        p['F'], (p['P'], p['N'], p['C'], p['UV']) = compact(p['F'][~near], p['P'], p['N'], p['C'], p['UV'])
        p['lock'] = True
    elif p['cls'] in ('eye', 'cornea') or p['mat'] == 'caruncle':
        keep_full.append(p); p['full'] = True
parts = [p for p in parts if not p.get('full')]
fixed = sum(len(x['F']) for x in meshes) + sum(len(p['F']) * p['count'] for p in keep_full)
print('fixed (hair, face, eyes, pearls)', fixed, 'face skin', sum(len(p['F']) for p in keep_full if p['mat'] == 'skin'), flush=True)

# 残りの予算配分: 各物体の三角形数 = k * 重み * 面積^0.5 (個数倍を考慮)、元の数が上限
for p in parts:
    a = np.linalg.norm(np.cross(p['P'][p['F'][:, 1]] - p['P'][p['F'][:, 0]], p['P'][p['F'][:, 2]] - p['P'][p['F'][:, 0]]), axis=1).sum() / 2
    if p['count'] > 1:
        x = insts['x'][byobj[p['own']]].reshape(-1, 4, 3)
        a *= np.mean(np.linalg.norm(x[:, :3], axis=2)) ** 2
    w = WEIGHT.get(p['cls'], 1)
    if p['mat'] in ('satin', 'velvet', 'tulle'): w = 2.6
    if p['mat'] in ('skin',): w = 4.5
    if p['mat'] == 'bekko' and p['own'] < 0: w = 6          # 冠
    if p['mat'].startswith('cloud'): a = min(a, 60.)
    p['w'] = w * max(a, 1e-6) ** .5
    if p['mat'] == 'jelly': p['w'] *= 2
    p['floor'] = 110000 if (p['mat'] == 'bekko' and p['own'] < 0) else 20000 if p['mat'].startswith('cloud') else 0
def target(p, k):
    mn = 24 if p['count'] > 40 else 120
    return int(min(len(p['F']), max(mn, p['floor'], k * p['w'] / (p['count'] ** .35))))
lo, hi = 1., 1e8
for _ in range(60):
    k = (lo * hi) ** .5
    if sum(target(p, k) * p['count'] for p in parts) > BUDGET - fixed: hi = k
    else: lo = k
for p in parts:
    t = target(p, lo)
    if len(p['F']) > t:
        P, F, (N, C, UV) = weld(p['P'], p['F'], [p['N'], p['C'], p['UV']])
        F = simplify(P, F, t, p.get('lock', False), sloppy=p['mat'] not in ('skin', 'bekko', 'satin', 'velvet', 'tulle') and not p['mat'].startswith('cloud'))
        F, (p['P'], p['N'], p['C'], p['UV']) = compact(F, P, N, C, UV)
        p['F'] = F
for p in keep_full + parts:
    if not len(p['F']): continue
    inst = None; own = p['own']
    P, N, F, C, UV = p['P'], p['N'], p['F'], p['C'], p['UV']
    if own >= 0:
        ids = byobj[own]
        if len(ids) * len(F) <= 30000 or len(ids) <= 3:
            # 個数の少ない物体はそのまま展開して、その場の光を焼き込む
            for i in ids:
                A, t = xform(insts['x'][i]); Q = P @ A.T + t; Nn = N @ np.linalg.inv(A).astype('f4'); Nn /= np.maximum(np.linalg.norm(Nn, axis=1, keepdims=True), 1e-12)
                col = C['base'].copy()
                c0 = insts['col'][ids[0]]; c1 = insts['col'][i]
                if c0[0] >= 0: col *= np.clip(c1 / np.maximum(c0, .02), .3, 2.5)
                add(p['mat'], p['cls'], Q, F if np.linalg.det(A) > 0 else F[:, ::-1], Nn, col, C['trans'], C['emit'])
            continue
        inst = ids
    add(p['mat'], p['cls'], P, F, N, C['base'], C['trans'], C['emit'], inst, UV if p['mat'] == 'jelly' else None)
total = sum(len(m['F']) * (len(m['inst']) if m['inst'] else 1) for m in meshes)
print('triangles', total, flush=True)
cnt = collections.Counter()
for m in meshes: cnt[m['cls']] += len(m['F']) * (len(m['inst']) if m['inst'] else 1)
print(dict(cnt), flush=True)

# ---------- 焼き込み ----------
TWO = {'cloth', 'tulle', 'hair', 'lash'}
pts = []; slots = []
def req(P, N):
    s = sum(len(x) for x in pts); pts.append(np.c_[P, N].astype('f4')); return slice(s, s + len(P))
view = np.array([.3, .35, 1.], 'f4'); view /= np.linalg.norm(view)
for m in meshes:
    N = m['N']
    if m['cls'] == 'hair':
        N = m['N'] * .6 + np.array([0, .4, 0], 'f4'); N /= np.linalg.norm(N, axis=1, keepdims=True)
    if m['inst']:
        A, t = xform(insts['x'][m['inst'][0]]); c = m['P'].mean(0); r = np.linalg.norm((m['P'] - c) @ A.T, axis=1).max()
        cen = np.array([xform(insts['x'][i])[0] @ c + xform(insts['x'][i])[1] for i in m['inst']], 'f4')
        up = np.array([0, 1, 0], 'f4')
        m['r1'] = req(cen + up * r * 1.02, np.tile(up, (len(cen), 1)))
        m['r2'] = req(cen + view * r * 1.02, np.tile(view, (len(cen), 1)))
    else:
        m['r1'] = req(m['P'], N)
        if m['cls'] in TWO or m['trans'].max() > .01: m['r2'] = req(m['P'], -N)
pts = np.concatenate(pts)
with open(f'{WORK}/candy.pts', 'wb') as o: o.write(struct.pack('<I', len(pts))); pts.tofile(o)
print('bake points', len(pts), flush=True)
subprocess.run([f'{WORK}/export', '--shot', 'full', '--detail', '1', '--data', f'{SRC}/data', '--cache', f'{WORK}/geo', '--out', f'{WORK}/candy'], env=dict(os.environ, MODE='bake'), check=True, stdout=subprocess.DEVNULL)
raw = open(f'{WORK}/candy.lit', 'rb').read(); LIT = np.frombuffer(raw, 'f4', offset=4).reshape(-1, 3)

# ---------- 現像(post.cpp の AgX 風トーン + OKLab 仕上げの移植) ----------
def oklab(c):
    l = np.cbrt(c @ np.array([.4122214708, .5363325363, .0514459929])); m = np.cbrt(c @ np.array([.2119034982, .6806995451, .1073969566])); s = np.cbrt(c @ np.array([.0883024619, .2817188376, .6299787005]))
    return np.stack([.2104542553*l+.793617785*m-.0040720468*s, 1.9779984951*l-2.428592205*m+.4505937099*s, .0259040371*l+.7827717662*m-.808675766*s], -1)
def unoklab(x):
    L, a, b = x[..., 0], x[..., 1], x[..., 2]
    l = (L+.3963377774*a+.2158037573*b)**3; m = (L-.1055613458*a-.0638541728*b)**3; s = (L-.0894841775*a-1.291485548*b)**3
    return np.stack([4.0767416621*l-3.3077115913*m+.2309699292*s, -1.2684380046*l+2.6097574011*m-.3413193965*s, -.0041960863*l-.7034186147*m+1.707614701*s], -1)
def develop(c):
    c = np.maximum(c * EXPOSURE, 1e-8)
    M = np.array([[.842479062253094,.0784335999999992,.0792237451477643],[.0423282422610123,.878468636469772,.0791661274605434],[.0423756549057051,.0784336,.879142973793104]])
    x = c @ M.T
    x = (np.clip(np.log2(np.maximum(x, 1e-10)), -12.47393, 4.026069) + 12.47393) / 16.5
    x2 = x*x; x4 = x2*x2
    v = np.maximum(15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232, 0) ** 1.82
    l = (v @ np.array([.2126, .7152, .0722]))[:, None]; v = l + (v - l) * 1.36
    Mi = np.array([[1.19687900512017,-.0980208811401368,-.0990297440797205],[-.0528968517574562,1.15190312990417,-.0989611768448433],[-.0529716355144438,-.0980434501171241,1.15107367264116]])
    o = np.maximum(v @ Mi.T, 0) ** 2.2
    lab = oklab(o); L = np.clip(lab[:, 0], 0, 1); K, P = 1.7, .58
    L = np.where(L > P, P + (1-P)*np.minimum(1, (1-np.exp(-K*(L-P)/(1-P)))/(1-np.exp(-K*.95))), L); L = .115 + .868*L
    t = np.clip((L-.12)/.30, 0, 1); sh = 1 - t*t*(3-2*t)
    lab[:, 0] = L; lab[:, 1] += np.cos(np.radians(285))*.022*sh; lab[:, 2] += np.sin(np.radians(285))*.022*sh
    return np.clip(unoklab(lab), 0, 1).astype('f4')

# 絨毯の模様
cf = open(f'{WORK}/candy.carpet', 'rb'); W, H = struct.unpack('<ii', cf.read(8)); x0, x1, y0, y1 = struct.unpack('<4f', cf.read(16)); carpet = np.fromfile(cf, 'f4').reshape(H, W, 3).copy()
# 地のゼリーは透けて深い赤に見えるので、アイシングでない所の色を透過色に寄せる
ice_w = np.clip((carpet[..., 1:2] - .10) / .5, 0, 1); carpet = np.array([.50, .012, .045], 'f4') * (1 - ice_w) + carpet * ice_w

def u16(a): return np.round(np.clip(a, 0, 1) * 65535).astype('u2')
G = GLB(); G.j['asset']['generator'] = 's03-candy-export'
ALPHA = dict(tulle=.34, candy=.62, cornea=.10, arch=.85, gummy=.86, cloud=.93)
def material(cls, inst):
    m = dict(pbrMetallicRoughness=dict(baseColorFactor=[1, 1, 1, ALPHA.get(cls, 1)], metallicFactor=0, roughnessFactor=.6), extensions=dict(KHR_materials_unlit={}))
    if cls in ALPHA: m['alphaMode'] = 'BLEND'
    if cls in ('cloth', 'tulle', 'hair', 'lash', 'cloud', 'carpet', 'sweet') or inst: m['doubleSided'] = True
    return G.material(cls + ('_i' if inst else ''), m)
def image_texture(rgb8):
    b = io.BytesIO(); Image.fromarray(rgb8).save(b, 'JPEG', quality=92); data = b.getvalue()
    while len(G.bin) % 4: G.bin.append(0)
    G.j['bufferViews'].append(dict(buffer=0, byteOffset=len(G.bin), byteLength=len(data))); G.bin += data
    G.j['images'] = [dict(bufferView=len(G.j['bufferViews']) - 1, mimeType='image/jpeg')]
    G.j['samplers'] = [dict(wrapS=33071, wrapT=33071)]; G.j['textures'] = [dict(source=0, sampler=0)]
def quat(R):
    from math import sqrt
    m = R; tr = m[0,0]+m[1,1]+m[2,2]
    if tr > 0: s = sqrt(tr+1)*2; return [(m[2,1]-m[1,2])/s, (m[0,2]-m[2,0])/s, (m[1,0]-m[0,1])/s, s/4]
    i = int(np.argmax(np.diag(m))); j, k = (i+1) % 3, (i+2) % 3
    s = sqrt(max(1+m[i,i]-m[j,j]-m[k,k], 1e-12))*2; q = [0, 0, 0, 0]
    q[i] = s/4; q[j] = (m[j,i]+m[i,j])/s; q[k] = (m[k,i]+m[i,k])/s; q[3] = (m[k,j]-m[j,k])/s
    return q

nid = 0
def emit(name, cls, P, N, F, col, inst=None, uv=None, icol=None):
    lo = P.min(0); ext = np.maximum(P.max(0) - lo, 1e-6); s = float(ext.max())
    # 頂点キャッシュ順に並べ替えて圧縮率を上げる
    idx = np.ascontiguousarray(F.ravel(), 'u4'); o = np.zeros_like(idx); mo.optimize_vertex_cache(o, idx, len(idx), len(P))
    order = np.full(len(P), -1, 'i8'); u, first = np.unique(o, return_index=True); u = u[np.argsort(first)]; order[u] = np.arange(len(u))
    F = order[o].reshape(-1, 3); P, N, col = P[u], N[u], col[u]
    q = u16((P - lo) / s)
    attrs = dict(POSITION=G.attr(q, True, True), COLOR_0=G.attr(u16(col), True))
    Nn = np.c_[np.round(np.clip(N, -1, 1) * 127).astype('i1')]
    attrs['NORMAL'] = G.attr(Nn, True)
    mat = material(cls, inst is not None)
    if uv is not None:
        uv = uv[u]; t = np.c_[(uv[:, 0]-x0)/(x1-x0), (uv[:, 1]-y0)/(y1-y0)]
        attrs['TEXCOORD_0'] = G.attr(u16(t), True)
        G.j['materials'][mat]['pbrMetallicRoughness']['baseColorTexture'] = dict(index=0)
    ix = G.index(F, len(P))
    local = dict(translation=lo.tolist(), scale=[s, s, s])
    if inst is None:
        G.mesh(name, attrs, ix, mat, node=local, extras=dict(cls=cls))
    else:
        # 量子化の復元(lo, s)を各個体の行列に掛け込む
        T = []; R = []; S = []
        for i in inst:
            A, t = xform(insts['x'][i]); A = A.astype('f8'); sc = np.linalg.norm(A, axis=0); r = A / sc
            if np.linalg.det(r) < 0: sc[0] *= -1; r[:, 0] *= -1
            T.append(A @ lo + t); R.append(quat(r)); S.append(sc * s)
        a = dict(TRANSLATION=G.attr(np.array(T, 'f4'), target=None), ROTATION=G.attr(np.array(R, 'f4'), target=None), SCALE=G.attr(np.array(S, 'f4'), target=None), _COLOR_0=G.attr(icol.astype('f4'), target=None))
        G.mesh(name, attrs, ix, mat, extras=dict(cls=cls), inst=a)

LIFT = dict(hair=1.0, skin=1.04, cloth=1.2, lash=1.0, cloud=1.0)
merged = collections.defaultdict(list)
for m in meshes:
    cls = m['cls']
    if m['inst']:
        E1 = LIT[m['r1']]; E2 = LIT[m['r2']]; E = E1 * .45 + E2 * .55
        Enom = np.median(E, 0)
        base = m['base']
        avg = base.mean(0)
        if cls == 'glow': col = develop(base * Enom + m['emit']); icol = np.ones_like(E)
        else:
            col = develop(base * Enom + m['trans'] * Enom * .4 + m['emit'])
            ref = develop(avg[None] * Enom)
            icol = develop(avg[None] * E) / np.maximum(ref, .02)
            c = insts['col'][m['inst']]
            if c[0, 0] >= 0: icol = icol * np.clip((c / np.maximum(c[0], .02)), .3, 2.5) ** .8
            icol = np.clip(icol, .25, 2.)
        emit(f'{cls}_{nid}', cls, m['P'], m['N'], m['F'], col, inst=m['inst'], icol=icol); nid += 1
        continue
    E = LIT[m['r1']].copy()
    if 'r2' in m:
        Eb = LIT[m['r2']]
        if cls in TWO: E = np.maximum(E, Eb * .8)
    else: Eb = E * 0
    # 頂点ごとの標本ノイズを隣接頂点と均す
    if cls != 'hair' and cls != 'lash' and len(m['F']) > 100:
        F_ = m['F']; _, gid = np.unique(np.round(m['P'] * 2e4).astype('i8'), axis=0, return_inverse=True); gid = gid.ravel(); n = gid.max() + 1
        def pool(a):
            acc = np.zeros((n, 3)); cnt = np.zeros(n)
            np.add.at(acc, gid, a); np.add.at(cnt, gid, 1); v = acc / cnt[:, None]
            G3 = gid[F_]
            for _i in range(8 if cls == 'cloud' else 5 if cls == 'skin' else 1):
                acc = np.zeros((n, 3)); cnt = np.zeros(n); mean = v[G3].mean(1)
                for k_ in range(3): np.add.at(acc, G3[:, k_], mean); np.add.at(cnt, G3[:, k_], 1)
                v = np.where(cnt[:, None] > 0, acc / np.maximum(cnt, 1)[:, None], v)
            return v[gid].astype('f4')
        E = pool(E)
    if cls == 'cloud': E = E * .5 + np.percentile(LIT[m['r1']], 60, 0) * .5
    rad = m['base'] * E * LIFT.get(cls, 1.) + m['trans'] * Eb + m['emit']
    if cls in ('candy', 'gummy', 'arch'):   # 透ける飴は裏からの光も受ける
        rad = m['base'] * (E * .55 + np.median(E, 0) * .75) + m['emit']
    if cls == 'tulle': rad = rad * np.array([1.12, .80, .86])
    # 元の静止画を基準にした手の補正: 髪は赤みを抑え、冠の飴は琥珀色を濃くする
    if cls == 'hair': rad = rad * np.array([.72, .80, .86])
    if m['mat'] == 'bekko': rad = rad * np.array([.90, .62, .36])
    if m['uv'] is not None:
        mean = carpet.reshape(-1, 3).mean(0); Em = np.median(E, 0)
        tex = develop(carpet.reshape(-1, 3) * Em)
        srgb = np.where(tex <= .0031308, tex*12.92, 1.055*tex**(1/2.4)-.055)
        image_texture(np.round(np.clip(srgb, 0, 1)*255).astype('u1').reshape(H, W, 3))
        col = np.clip(develop(mean[None]*E) / np.maximum(develop(mean[None]*Em), .02), 0, 1)
        emit('carpet', cls, m['P'], m['N'], m['F'], col, uv=m['uv']); continue
    merged[cls].append((m['P'], m['N'], m['F'], develop(rad)))
for cls, l in merged.items():
    # 大きな塊は空間で分けて量子化の誤差を抑える(顔まわりは細かく)
    off = 0; P = []; N = []; F = []; C = []
    for p, n, f_, c in l: P.append(p); N.append(n); F.append(f_ + off); C.append(c); off += len(p)
    P, N, F, C = [np.concatenate(x) for x in (P, N, F, C)]
    near = np.linalg.norm(P[F].mean(1) - EYE, axis=1) < .6
    far = np.linalg.norm(P[F].mean(1) - np.array([0, 1, 0]), axis=1) > 7
    for tag, sel in (('near', near), ('mid', ~near & ~far), ('far', far & ~near)):
        if not sel.any(): continue
        Fs, (Ps, Ns, Cs) = compact(F[sel], P, N, C)
        emit(f'{cls}_{tag}', cls, Ps, Ns, Fs, Cs)
G.write(f'{OUT}/scene.glb', extras=dict(triangles=int(total)))

# ---------- 空と視点 ----------
sky = np.fromfile(f'{WORK}/candy.sky', 'f4').reshape(512, 1024, 3)
d = develop(sky.reshape(-1, 3)); srgb = np.where(d <= .0031308, d*12.92, 1.055*d**(1/2.4)-.055)
Image.fromarray(np.round(np.clip(srgb, 0, 1)*255).astype('u1').reshape(512, 1024, 3)).save(f'{OUT}/env.png', optimize=True)

# 元の main.cpp と同じ画角
Pp = np.array([0, .48, -.10])
def V(label, pos, at, fov, aspect): return dict(label=label, pos=[round(float(x), 4) for x in pos], at=[round(float(x), 4) for x in at], fov=fov, aspect=aspect)
def flat(v): v = np.array([v[0], 0, v[2]]); return v / np.linalg.norm(v)
fh, rh = flat(FWD), flat(RIGHT)
def headcam(a, pv, ph, dist, pu):
    at = EYE + [0, pv, 0] + rh*ph; d = fh*np.cos(np.radians(a)) + rh*np.sin(np.radians(a)); return EYE + d*dist + [0, pu, 0], at
p1, a1 = headcam(16, .012, .026, 1.9, -.03); p2, a2 = headcam(22, .140, .020, 1.25, .05)
pl = PALM + [.004, .034, 0]; dp = np.array([-.55, 1.15, 1.]); pp = pl + dp/np.linalg.norm(dp)*1.10
views = dict(full=V('全景', (.95, 1.30, 5.35), (-.34, 1.46, -.5), 37, 16/9), princess=V('プリンセス', Pp+[.30, 1.34, 3.6], Pp+[0, 1.075, 0], 23, .8),
    portrait=V('顔', p1, a1, 16.5, .8), crown=V('冠', p2, a2, 10.3, 4/3), palm=V('掌の飴', pp, pl, 10.5, 1),
    sweets=V('グミの近衛', (-.52, .78, 2.50), (-2.29, .47, .36), 29, 1.5), cake=V('ケーキの壇', (1.25, .62, 3.0), (1.02, .37, 1.0), 26, 1.5))
json.dump(views, open(f'{OUT}/views.json', 'w'), ensure_ascii=False, indent=1)
print('glb', os.path.getsize(f'{OUT}/scene.glb'), 'triangles', total)

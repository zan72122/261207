"""Harbour cats and gulls: smooth distance fields -> marching cubes -> quadric decimation -> skinned meshes.
Usage: python gen_animals.py            writes assets/animals.bin
Both models: +z forward, y up, bind rotations are identity (src/animals.js relies on that)."""
import numpy as np, os, sys, math
from skimage.measure import marching_cubes
import fast_simplification
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import meshpack
A = lambda *v: np.array(v, np.float32)
# ---------------------------------------------------------------- distance helpers
def smin(a, b, k): h = np.clip(k - np.abs(a - b), 0, None) / k; return np.minimum(a, b) - h * h * k * .25
def smax(a, b, k): return -smin(-a, -b, k)
def ell(p, c, r, R=None):
    q = p - A(*c)
    if R is not None: q = q @ R.astype(np.float32)
    r = A(*r); k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def cone(p, a, b, ra, rb, sq=(1, 1, 1)):
    s = A(*sq); a = A(*a); b = A(*b); q = (p - a) / s; ba = (b - a) / s; t = np.clip(q @ ba / (ba @ ba), 0, 1); return (np.linalg.norm(q - t[..., None] * ba, axis=-1) - (ra + (rb - ra) * t)) * min(sq)
def segd(p, a, b):
    a = A(*a); b = A(*b); ba = b - a; t = np.clip((p - a) @ ba / (ba @ ba), 0, 1); return np.linalg.norm(p - a - t[..., None] * ba, axis=-1), t
def rx(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def ry(a): c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rz(a): c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def sstep(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def field_mesh(f, lo, hi, h):
    """f is symmetric in x: evaluate x>=0 and mirror."""
    nx = int(math.ceil(hi[0] / h)); xs = np.arange(0, nx + 1) * h; ys = np.arange(lo[1], hi[1], h); zs = np.arange(lo[2], hi[2], h); V = np.empty((len(xs), len(ys), len(zs)), np.float32)
    Y, Z = np.meshgrid(ys, zs, indexing='ij')
    for i, x in enumerate(xs): V[i] = f(np.stack([np.full_like(Y, x), Y, Z], -1).astype(np.float32).reshape(-1, 3)).reshape(Y.shape)
    V = np.concatenate([V[:0:-1], V], 0); v, t, _, _ = marching_cubes(V, 0.0, spacing=(h, h, h)); v += np.array([-nx * h, ys[0], zs[0]]); return v, t[:, ::-1]
def grad(f, p, e=6e-4):
    g = np.stack([f(p + A(*d)) - f(p - A(*d)) for d in ((e, 0, 0), (0, e, 0), (0, 0, e))], -1); return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)
def fsym(f): return lambda p: f(np.abs(p) * A(1, 0, 0) + p * A(0, 1, 1))
def orient(v, n, t): fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); s = (fn * n[t].sum(1)).sum(1) < 0; t = t.copy(); t[s] = t[s][:, ::-1]; return t
def decimate(v, t, target, warp):
    w = v * 1.0; s, c = warp(v); w = c + (v - c) * s[:, None]
    keep = np.concatenate([w, v], 1)
    pw, tw = fast_simplification.simplify(w.astype(np.float32), t.astype(np.int32), target_count=target, agg=7)
    from scipy.spatial import cKDTree
    d, i = cKDTree(w).query(pw, k=6); ww = 1 / np.maximum(d, 1e-7); ww /= ww.sum(1, keepdims=True); return (v[i] * ww[..., None]).sum(1), tw
def project(f, v, it=3):
    for _ in range(it): v = v - grad(f, v) * f(v.astype(np.float32))[:, None] * .9
    return v
def occl(f, v, n, steps=(.008, .018, .035, .06), k=1.):
    o = 0
    for i, h in enumerate(steps): o = o + np.clip((h - f((v + n * h).astype(np.float32))) / h, 0, 1) * (.42, .30, .18, .10)[i]
    return np.clip(1 - k * o, 0, 1)
def smooth_w(W, t, n):
    from scipy.sparse import coo_matrix, diags
    m = len(W); e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); M = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (m, m)); M = ((M + M.T) > 0).astype(float); D = diags(1 / np.maximum(np.asarray(M.sum(1)).ravel(), 1)); M = D @ M
    for _ in range(n): W = .5 * W + .5 * (M @ W)
    return W
def pack4(W): i = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, i, 1); w[w < .02] = 0; w /= w.sum(1, keepdims=True); return i.astype(np.uint8), w.astype(np.float32)
class Acc:
    def __init__(s): s.a = {k: [] for k in 'P N UV R X I W'.split()}; s.f = []; s.n = 0
    def add(s, P, N, F, UV=None, R=None, X=None, I=None, W=None, bone=None):
        m = len(P); P = np.asarray(P, float); N = np.asarray(N, float); z = lambda v, k: np.tile(np.asarray(v, float), (m, 1)) if np.ndim(v) == 1 else np.asarray(v, float)
        if bone is not None: I = np.tile(np.array([bone, 0, 0, 0], np.uint8), (m, 1)); W = np.tile(np.array([1, 0, 0, 0], np.float32), (m, 1))
        for k, v in dict(P=P, N=N, UV=z([0, 0] if UV is None else UV, 2), R=z([0] * 4 if R is None else R, 4), X=z([1, 0, 0, 0] if X is None else X, 4), I=I, W=W).items(): s.a[k].append(v)
        s.f.append(np.asarray(F) + s.n); s.n += m
    def out(s, name, extra):
        a = {k: np.concatenate(v) for k, v in s.a.items()}; F = np.concatenate(s.f); print(name, 'tris', len(F), 'verts', s.n)
        return dict(name=name, attrs=dict(position=a['P'].astype(np.float32), normal=a['N'].astype(np.float32), uv=a['UV'].astype(np.float32), aReg=a['R'].astype(np.float32), aX=a['X'].astype(np.float32), skinIndex=a['I'].astype(np.uint8), skinWeight=a['W'].astype(np.float32)), index=F, extra=dict(extra, tris=len(F)))
def tube(pts, rad, seg):
    pts = np.asarray(pts, float); n = len(pts); T = np.gradient(pts, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); u = np.cross(T, [0.13, .97, .2]); u /= np.linalg.norm(u, axis=1, keepdims=True); w = np.cross(T, u); a = np.linspace(0, 2 * np.pi, seg + 1)[:-1]
    d = u[:, None] * np.cos(a)[None, :, None] + w[:, None] * np.sin(a)[None, :, None]; P = pts[:, None] + d * np.asarray(rad, float)[:, None, None]; F = [(i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg) for i in range(n - 1) for j in range(seg)] + [(i * seg + j, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j) for i in range(n - 1) for j in range(seg)]
    P = P.reshape(-1, 3); N = d.reshape(-1, 3); return P, N, orient(P, N, np.array(F))
# ================================================================ CAT
HC = np.array([0, .318, .216]); HS = 1.24                                  # head centre, head scale
CB = [('pelvis', None, (0, .226, -.150)), ('sp1', 'pelvis', (0, .234, -.085)), ('sp2', 'sp1', (0, .234, -.012)), ('chest', 'sp2', (0, .228, .058)), ('neck', 'chest', (0, .240, .118)), ('head', 'neck', (0, .292, .178)), ('jaw', 'head', (0, .296, .214)), ('earL', 'head', (.032, .350, .208)), ('earR', 'head', (-.032, .350, .208))]
TL = 9; T0 = np.array([0, .250, -.200]); TD = np.array([0, -.22, -1.]); TD = TD / np.linalg.norm(TD); TLEN = .285
CB += [('tail%d' % i, 'pelvis' if i == 0 else 'tail%d' % (i - 1), tuple(T0 + TD * TLEN * i / TL)) for i in range(TL)]
LEG = dict(front=[('scap', (.026, .262, .080)), ('arm', (.037, .180, .122)), ('fore', (.039, .134, .070)), ('paw', (.033, .036, .079)), (None, (.033, .010, .094))],
           hind=[('thigh', (.030, .212, -.158)), ('shin', (.044, .134, -.112)), ('meta', (.037, .068, -.206)), ('toe', (.036, .013, -.186)), (None, (.036, .010, -.168))])
for s, sx in (('L', 1), ('R', -1)):
    for k, root in (('front', 'chest'), ('hind', 'pelvis')):
        pr = root
        for n, p in LEG[k][:-1]: CB.append((n + s, pr, (p[0] * sx, p[1], p[2]))); pr = n + s
BI = {b[0]: i for i, b in enumerate(CB)}
def d_torso(p):
    d = ell(p, (0, .222, -.150), (.053, .057, .069)); d = smin(d, ell(p, (0, .228, -.075), (.049, .050, .095)), .03); d = smin(d, ell(p, (0, .200, -.040), (.050, .050, .090)), .03)
    d = smin(d, ell(p, (0, .206, .045), (.056, .066, .090)), .035); d = smin(d, ell(p, (0, .200, .110), (.043, .056, .048)), .03); return smin(d, cone(p, (0, .238, .092), (0, .288, .172), .047, .0375, (1, 1.05, 1)), .03)
def head_l(p): return (p - HC.astype(np.float32)) / HS
def ear_c(q):
    """ear frame: u across, v up, n forward (outside of the fold is behind)"""
    R = rz(-.40) @ ry(.42) @ rx(-.10); l = (q - A(.0265, .0255, -.004)) @ R.astype(np.float32); return l[..., 0], l[..., 1], l[..., 2]
def d_ear(q):
    u, v, n = ear_c(q); h = .049; tt = np.clip(v / h, 0, 1); a = .0205 * np.maximum(1 - tt, 1e-4) ** .72; ns = .0095 * (u / .0205) ** 2 * (1.0 - .3 * tt) - .010 * (1 - tt) * np.exp(-(u / .012) ** 2) + .004 * tt; th = .0024 * (1 - .45 * tt)
    return smax(smax(np.abs(n - ns) * .8 - th, np.abs(u) - a, .002), np.maximum(v - h, -v - .012), .002), n - ns, tt
def d_skull(q):
    d = ell(q, (0, .003, -.004), (.0405, .0365, .0445)); d = smin(d, ell(q, (.0195, -.012, .008), (.0235, .0205, .0265)), .016)
    d = smin(d, cone(q, (0, .012, .022), (0, -.0055, .0455), .0145, .0078), .014); d = smin(d, ell(q, (.0092, -.0165, .0375), (.0118, .0092, .0125)), .009); d = smin(d, ell(q, (0, -.0265, .0315), (.0105, .0078, .0115)), .009)
    d = smax(d, -(np.linalg.norm(q - A(.0190, .0052, .0445), axis=-1) - .0118), .008)           # eye sockets
    d = smin(d, ell(q, (.0185, .0165, .0265), (.0125, .0052, .010)), .008); return smin(d, ell(q, (0, -.0072, .0515), (.0052, .0036, .0042)), .003)
def d_head(p): q = head_l(p); return smin(d_skull(q), d_ear(q)[0], .007) * HS
def d_paw(p, c, fwd=.013, r=.0128):
    x, y, z = c; d = ell(p, (x, .0125, z), (r * 1.0, .0125, r * 1.30))
    for i, (dx, dz) in enumerate(((-.0088, .010), (-.0031, .0145), (.0031, .0145), (.0088, .010))): d = smin(d, ell(p, (x + dx, .0098, z + dz), (.0045, .0085, .0070)), .0036)
    return smax(d, .0008 - p[..., 1], .002)
def d_front(p):
    s = [np.array(q) for _, q in LEG['front']]; d = cone(p, s[0] + A(-.002, -.01, 0), s[1] + A(-.004, 0, -.004), .024, .029, (.78, 1, 1)); d = smin(d, cone(p, s[1], s[2], .027, .0195, (.85, 1, 1)), .018); d = smin(d, cone(p, s[2], s[3], .0195, .0135), .012); return smin(d, smin(cone(p, s[3], s[4] + A(0, .004, -.004), .0135, .0140), d_paw(p, s[4], r=.0148), .008), .008)
def d_hind(p):
    s = [np.array(q) for _, q in LEG['hind']]; d = cone(p, s[0] + A(0, -.004, .004), s[1] + A(-.004, .008, -.006), .046, .027, (.62, 1, 1)); d = smin(d, cone(p, s[1] + A(0, 0, -.004), s[2], .0255, .0125, (.80, 1, 1)), .020); d = smin(d, cone(p, s[2] + A(0, 0, .001), s[3], .0122, .0128), .007); return smin(d, d_paw(p, (s[4][0], 0, s[4][2] - .004), r=.0142), .007)
def d_tail(p): d, t = segd(p, T0 - TD * .02, T0 + TD * TLEN); return d - (0.0160 - .0030 * t + .0022 * np.sin(np.clip(t * 1.15 - .15, 0, 1) * np.pi))
def f_cat(p):
    d = smin(d_torso(p), d_head(p), .020); d = smin(d, d_hind(p), .016); d = smin(d, d_front(p), .014); return smin(d, d_tail(p), .016)
def eye(center, gaze, r, nseg=12, nr=6, cap=1.35):
    g = np.asarray(gaze, float); g /= np.linalg.norm(g); u = np.cross([0, 1, 0], g); u /= np.linalg.norm(u); w = np.cross(g, u); P = [g]; UV = [(0, 0)]
    for i in range(1, nr + 1):
        th = cap * i / nr
        for j in range(nseg): a = 2 * np.pi * j / nseg; P.append(g * math.cos(th) + (u * math.cos(a) + w * math.sin(a)) * math.sin(th)); UV.append((math.cos(a) * th, math.sin(a) * th))
    F = [(0, 1 + j, 1 + (j + 1) % nseg) for j in range(nseg)] + [t for i in range(nr - 1) for j in range(nseg) for t in ((1 + i * nseg + j, 1 + (i + 1) * nseg + j, 1 + (i + 1) * nseg + (j + 1) % nseg), (1 + i * nseg + j, 1 + (i + 1) * nseg + (j + 1) % nseg, 1 + i * nseg + (j + 1) % nseg))]
    P = np.array(P); return P * r + np.asarray(center), P, orient(P, P, np.array(F)), np.array(UV)
def cat():
    f = fsym(f_cat); v, t = field_mesh(f_cat, (0, -.004, -.52), (.082, .42, .30), .0016); print('mc', len(t))
    def warp(v):
        hd = sstep(.150, .185, v[:, 2]) * sstep(.24, .28, v[:, 1] + (v[:, 2] - .15) * .5); s = 1 + 1.25 * hd; paw = sstep(.045, .02, v[:, 1]); s = s + .55 * paw * (1 - hd); c = np.where(hd[:, None] > .001, HC, v * [0, 0, 0] + [[0, 0, 0]]); c[paw > .001] = (v * [1, 0, 1])[paw > .001] * 0 + np.stack([np.sign(v[:, 0]) * .034, 0 * v[:, 0], np.where(v[:, 2] > -.05, .094, -.175)], 1)[paw > .001]
        return s, c
    v, t = decimate(v, t, 4900, warp); v = project(f, v.astype(np.float32)); n = grad(f, v.astype(np.float32)); t = orient(v, n, t); p = v.astype(np.float32); q = np.abs(p) * A(1, 0, 0) + p * A(0, 1, 1)
    W = np.zeros((len(v), len(CB))); z = v[:, 2] + (v[:, 1] - .23) * .15 * (v[:, 2] > .1); cen = [('pelvis', -.140), ('sp1', -.055), ('sp2', .018), ('chest', .085), ('neck', .150)]
    for i, (b, c) in enumerate(cen): lo = cen[i - 1][1] if i else -9; hi = cen[i + 1][1] if i < 4 else 9; W[:, BI[b]] = np.where(z < c, np.clip((z - lo) / (c - lo), 0, 1) if i else 1, np.clip((hi - z) / (hi - c), 0, 1) if i < 4 else 1)
    dT, dH, dF, dB, dt = d_torso(q), d_head(q), d_front(q), d_hind(q), d_tail(q); L = v[:, 0] > 0
    def over(w, cols, sel=None): k = np.clip(w, 0, 1)[:, None]; W[:] = W * (1 - k) + cols * k
    hw = sstep(-.014, .014, dT - dH); C = np.zeros_like(W); C[:, BI['head']] = 1; over(hw, C)
    for dl, key, k in ((dF, 'front', .012), (dB, 'hind', .013)):
        S = LEG[key]; ds = []; 
        for i in range(4): e, _ = segd(q, S[i][1], S[i + 1][1]); ds.append(e)
        ds = np.stack(ds, 1); 
        if key == 'hind': ds[:, 0] -= .016; ds[:, 1] -= .004
        else: ds[:, 0] -= .010; ds[:, 1] -= .008; ds[:, 2] -= .002
        w = np.exp(-(ds - ds.min(1, keepdims=True)) / .0055); w /= w.sum(1, keepdims=True); C = np.zeros_like(W)
        for i in range(4):
            for s, m in (('L', L), ('R', ~L)): C[m, BI[S[i][0] + s]] = w[m, i]
        over(sstep(-k, k, np.minimum(np.minimum(dT, dt), dB if key == 'front' else dF) - dl), C)
    e, tt = segd(q, T0, T0 + TD * TLEN); C = np.zeros_like(W); x = np.clip(tt * TL - .5, 0, TL - 1); i0 = np.floor(x).astype(int); i1 = np.minimum(i0 + 1, TL - 1); C[np.arange(len(v)), BI['tail0'] + i0] += 1 - (x - i0); C[np.arange(len(v)), BI['tail0'] + i1] += x - i0; over(sstep(-.012, .010, np.minimum(dT, dB) - dt), C)
    W = smooth_w(W, t, 2); h = head_l(q); de, ein, ev = d_ear(h); ew = sstep(.004, .016, ear_c(h)[1]) * sstep(.006, .001, de) * (hw > .5); C = np.zeros_like(W); C[L, BI['earL']] = 1; C[~L, BI['earR']] = 1; over(ew, C)
    jw = sstep(-.0185, -.0235, h[:, 1]) * sstep(.012, .024, h[:, 2]) * (hw > .5) * sstep(.020, .010, h[:, 0]); C = np.zeros_like(W); C[:, BI['jaw']] = 1; over(jw, C)
    ao = occl(f, v, n); legk = np.maximum(sstep(-.010, .012, dT - dF) * sstep(.19, .12, v[:, 1]), sstep(-.010, .012, dT - dB) * sstep(.20, .12, v[:, 1])); tailk = np.where(sstep(-.012, .010, np.minimum(dT, dB) - dt) > .5, np.maximum(tt, .001), 0)
    pink = ew * sstep(-.0005, .0015, ein) * sstep(1., .75, ev); nose = sstep(.0014, .0002, ell(h, (0, -.0072, .0515), (.0052, .0036, .0042))) * (hw > .5); pad = sstep(.004, .002, v[:, 1]) * .0
    a = Acc(); I, w4 = pack4(W); R = np.stack([np.zeros(len(v)), hw * (1 - 0), legk, tailk], 1); X = np.stack([ao, pink, nose, sstep(.006, .02, ear_c(h)[1]) * ew], 1); a.add(v, n, t, None, R, X, I, w4)
    for s in (1, -1):
        c = HC + HS * np.array([s * .0183, .0050, .0268]); P, N, F, UV = eye(c, (s * .30, .03, 1), .0123 * HS); a.add(P, N, F, UV * [s, 1], [1, 1, 0, 0], [1, 0, 0, 0], bone=BI['head'])
        for i in range(6):
            y = -.0135 - .0024 * (i % 3); z0 = .0425 - .004 * (i // 3) - .0012 * (i % 3); b = np.array([s * (.0165 + .0012 * (i // 3)), y, z0]); d = np.array([s * 1., (.20, -.02, -.24)[i % 3] + .05 * (i // 3), .10 - .28 * (i // 3)]); L_ = (.052, .056, .047)[i % 3]; k = np.linspace(0, 1, 4)[:, None]
            P, N, F = tube(HC + HS * (b + d * L_ * k + np.array([0, -.010, -.012]) * k ** 2), [.00065, .00055, .0004, .0001], 3); a.add(P, N, F, None, [3, 1, 0, 0], [1, 0, 0, 0], bone=BI['head'])
    print('check: min y', v[:, 1].min(), 'height', v[:, 1].max(), 'z', v[:, 2].min(), v[:, 2].max()); return a.out('cat', dict(bones=[dict(name=n, parent=p, pos=[round(float(x), 5) for x in q]) for n, p, q in CB], ball=dict(front=list(LEG['front'][4][1]), hind=list(LEG['hind'][3][1]))))
# ================================================================ GULL  (common gull, wingspan 1.16 m, body axis along z in flight pose)
GH = np.array([0, .072, .152])
GB = [('body', None, (0, 0, 0)), ('neck', 'body', (0, .022, .085)), ('head', 'neck', (0, .062, .136)), ('jaw', 'head', (0, .062, .172)), ('tail', 'body', (0, .012, -.125))]
WJ = [(.036, .036, .068), (.165, .044, .082), (.300, .046, .100)]
for s, sx in (('L', 1), ('R', -1)):
    GB += [('fold' + s, 'body', (.044 * sx, .030, .080))]; pr = 'body'
    for i, p in enumerate(WJ): GB.append(('wing%d' % (i + 1) + s, pr, (p[0] * sx, p[1], p[2]))); pr = GB[-1][0]
    GB += [('leg' + s, 'body', (.026 * sx, -.050, -.006)), ('shank' + s, 'leg' + s, (.026 * sx, -.080, -.018)), ('foot' + s, 'shank' + s, (.026 * sx, -.146, -.002))]
GI = {b[0]: i for i, b in enumerate(GB)}
def g_head(p):
    d = ell(p, GH, (.0300, .0310, .0370)); d = smin(d, ell(p, GH + [0, .006, .008], (.0270, .0235, .0285)), .01); return d
def g_bill(p):
    b = GH + [0, -.004, .030]; d = cone(p, b, b + [0, -.004, .036], .0088, .0062, (.72, 1.05, 1)); d = smin(d, cone(p, b + [0, -.003, .034], b + [0, -.0095, .0475], .0060, .0022, (.72, 1, 1)), .004); return smin(d, cone(p, b + [0, -.006, .002], b + [0, -.0095, .036], .0060, .0034, (.75, 1, 1)), .002)
def g_body(p):
    d = ell(p, (0, 0, .012), (.060, .062, .125)); d = smin(d, ell(p, (0, -.004, .055), (.054, .058, .070)), .03); d = smin(d, cone(p, (0, .004, -.06), (0, .008, -.165), .048, .014, (1, .85, 1)), .03); d = smin(d, cone(p, (0, .020, .075), GH - [0, .006, .012], .042, .029), .03); return smin(d, cone(p, (.026, -.040, -.004), (.026, -.078, -.016), .021, .0075), .016)
def g_all(p): return smin(smin(g_body(p), g_head(p), .016), g_bill(p), .004)
FS = np.array([[.047, .028, .088], [.056, .026, .040], [.054, .024, -.030], [.044, .022, -.100], [.030, .020, -.170], [.016, .018, -.235], [.007, .016, -.292]]); FH = np.array([.022, .040, .047, .043, .029, .016, .003]); FT = np.array([.007, .011, .012, .010, .007, .0045, .002])
def g_fold(p):
    zz = np.clip(p[:, 2], -.2918, .0878); x = np.interp(-zz, -FS[:, 2], FS[:, 0]); y = np.interp(-zz, -FS[:, 2], FS[:, 1]); h = np.interp(-zz, -FS[:, 2], FH); th = np.interp(-zz, -FS[:, 2], FT)
    dy = p[:, 1] - y; x = x - .55 * np.clip(dy, 0, None) ** 1.25 * 1.6 - .16 * np.abs(np.clip(-dy, 0, None)); r = np.sqrt(((p[:, 0] - x) / th) ** 2 + (dy / h) ** 2); return np.maximum((r - 1) * th * .8, np.abs(p[:, 2] - zz) - .002)
def gull():
    a = Acc(); f = fsym(g_all); v, t = field_mesh(g_all, (0, -.10, -.20), (.075, .13, .26), .0016)
    def warp(v): hd = sstep(.10, .135, v[:, 2]); return 1 + 1.3 * hd, np.where(hd[:, None] > .001, GH, 0 * v)
    v, t = decimate(v, t, 1900, warp); v = project(f, v.astype(np.float32)); n = grad(f, v.astype(np.float32)); t = orient(v, n, t); z = v[:, 2]; W = np.zeros((len(v), len(GB)))
    hw = sstep(.118, .142, z + (v[:, 1] - .06) * .3); nw = sstep(.055, .115, z + (v[:, 1] - .02) * .5); W[:, GI['head']] = hw; W[:, GI['neck']] = nw * (1 - hw); W[:, GI['body']] = 1 - np.maximum(nw, hw) ; W = np.clip(W, 0, 1); W /= W.sum(1, keepdims=True); lg = sstep(-.050, -.072, v[:, 1]) * (np.abs(z + .012) < .035)
    for s, m in (('L', v[:, 0] > 0), ('R', v[:, 0] <= 0)): C = np.zeros_like(W); C[:, GI['leg' + s]] = 1; k = (lg * m)[:, None]; W = W * (1 - k) + C * k
    W = smooth_w(W, t, 1); q = (np.abs(v) * [1, 0, 0] + v * [0, 1, 1]).astype(np.float32); bill = sstep(.002, 0, g_bill(q) - .0004) * (z > GH[2] + .028); I, w4 = pack4(W); mant = sstep(.030, .040, v[:, 1]) * sstep(.09, .06, z) * sstep(-.13, -.10, z)
    a.add(v, n, t, None, np.stack([0 * z, mant, bill, 0 * z], 1), np.stack([occl(f, v, n), 0 * z, 0 * z, 0 * z], 1), I, w4)
    # folded wings
    nz, nr = 20, 14; 
    for s in (1, -1):
        P = []; UV = []
        for i in range(nz + 1):
            zz = .088 - .380 * i / nz; x0 = np.interp(-zz, -FS[:, 2], FS[:, 0]); y0 = np.interp(-zz, -FS[:, 2], FS[:, 1]); h = np.interp(-zz, -FS[:, 2], FH) * (0.02 if i in (0, nz) else 1); th = np.interp(-zz, -FS[:, 2], FT) * (0.05 if i in (0, nz) else 1)
            for j in range(nr): b = 2 * np.pi * j / nr; dy = h * math.sin(b); x = x0 - .55 * max(dy, 0) ** 1.25 * 1.6 - .16 * max(-dy, 0) + th * math.cos(b); P.append((s * x, y0 + dy, zz)); UV.append((i / nz, math.sin(b)))
        P = np.array(P); F = np.array([t_ for i in range(nz) for j in range(nr) for t_ in ((i * nr + j, i * nr + (j + 1) % nr, (i + 1) * nr + (j + 1) % nr), (i * nr + j, (i + 1) * nr + (j + 1) % nr, (i + 1) * nr + j))]); fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); N = np.zeros_like(P)
        for k in range(3): np.add.at(N, F[:, k], fn)
        N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); out = np.stack([P[:, 0] - s * np.interp(-P[:, 2], -FS[:, 2], FS[:, 0] - .01), P[:, 1] - .024, 0 * P[:, 0]], 1); 
        if (N * out).sum() < 0: N = -N
        F = orient(P, N, F); u = np.array(UV); a.add(P, N, F, u, [1, 0, 0, 0], np.stack([np.where(P[:, 0] * s < np.interp(-P[:, 2], -FS[:, 2], FS[:, 0]) - .012, .55, 1.), 0 * u[:, 0], 0 * u[:, 0], 0 * u[:, 0]], 1), bone=GI['fold' + ('L' if s > 0 else 'R')])
    # spread wings: span stations x, leading z, trailing z, thickness
    ST = np.array([[.030, .070, -.075, .017], [.10, .088, -.082, .016], [.165, .098, -.078, .015], [.23, .112, -.070, .013], [.30, .122, -.066, .012], [.36, .112, -.074, .009], [.43, .082, -.088, .007], [.50, .038, -.094, .005], [.55, -.008, -.098, .004], [.585, -.062, -.106, .002]])
    ns, nc = 22, 6
    for s, sd in ((1, 'L'), (-1, 'R')):
        xs = np.interp(np.linspace(0, 1, ns + 1) ** .92, np.linspace(0, 1, 10), ST[:, 0]); from_ = lambda k: np.interp(xs, ST[:, 0], ST[:, k]); le, te, th = from_(1), from_(2), from_(3); P = []; UV = []; N = []; sg = []
        for side in (1, -1):
            for i, x in enumerate(xs):
                for j in range(nc + 1): c = (j / nc) ** 1.35; prof = 2.6 * (math.sqrt(c) * (1 - c)) * (1 - .35 * c) if side > 0 else 1.1 * math.sqrt(c) * (1 - c); cam = .10 * (le[i] - te[i]) * c * (1 - c) * 2 - .010 * c * (1 if x < .3 else .5); dih = .040 + .010 * math.sin(min(x / .3, 1) * math.pi / 2); P.append((s * x, dih + cam + side * th[i] * prof * .5 + (.0006 if side > 0 else -.0006), le[i] + (te[i] - le[i]) * c)); UV.append((x / .585, c)); sg.append(side)
        P = np.array(P); UV = np.array(UV); m = (ns + 1) * (nc + 1); F = []
        for b in (0, m):
            for i in range(ns):
                for j in range(nc): a0 = b + i * (nc + 1) + j; F += [(a0, a0 + 1, a0 + nc + 2), (a0, a0 + nc + 2, a0 + nc + 1)]
        F = np.array(F); N = np.zeros_like(P); sg = np.array(sg)
        fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); fn *= np.sign(fn[:, 1:2] + 1e-12) * sg[F[:, 0]][:, None]
        for k in range(3): np.add.at(N, F[:, k], fn)
        N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); F = orient(P, N, F); W = np.zeros((len(P), len(GB))); x = np.abs(P[:, 0]); w2 = sstep(.135, .195, x); w3 = sstep(.265, .335, x); W[:, GI['wing1' + sd]] = 1 - w2; W[:, GI['wing2' + sd]] = w2 * (1 - w3); W[:, GI['wing3' + sd]] = w3; I, w4 = pack4(W); a.add(P, N, F, UV, [2, 0, 0, 0], np.stack([0 * x + 1, (sg < 0) * 1., 0 * x, 0 * x], 1), I, w4)
    # tail fan
    P = []; UV = []; m, k = 10, 4
    for side in (1, -1):
        for i in range(k + 1):
            for j in range(m + 1): u = j / m * 2 - 1; r = i / k; wd = .016 + .040 * r; P.append((u * wd, .014 + side * .0016 * (1 - r * .7) - .010 * u * u * (1 - .5 * r) + .004 * (1 - r), -.125 - .135 * r + .010 * u * u * r)); UV.append((u, r))
    F = np.array([t_ for b in (0, 1) for i in range(k) for j in range(m) for t_ in (((b * (k + 1) + i) * (m + 1) + j, (b * (k + 1) + i) * (m + 1) + j + 1, (b * (k + 1) + i + 1) * (m + 1) + j + 1), ((b * (k + 1) + i) * (m + 1) + j, (b * (k + 1) + i + 1) * (m + 1) + j + 1, (b * (k + 1) + i + 1) * (m + 1) + j))]); P = np.array(P); h = len(P) // 2; N = np.tile([0., 1, 0], (len(P), 1)); N[:, 0] = np.array(UV)[:, 0] * .35; N[h:, 1] = -1; N /= np.linalg.norm(N, axis=1, keepdims=True); a.add(P, N, orient(P, N, F), UV, [3, 0, 0, 0], [.95, 0, 0, 0], bone=GI['tail'])
    for s, sd in ((1, 'L'), (-1, 'R')):
        x = .026 * s; P, N, F = tube([(x, -.066, -.012), (x, -.080, -.018), (x, -.088, -.017), (x, -.120, -.008), (x, -.140, -.003), (x, -.147, 0)], [.0062, .0058, .0048, .0042, .0050, .0052], 7); W = np.zeros((len(P), len(GB))); k = sstep(-.076, -.084, P[:, 1]); W[:, GI['leg' + sd]] = 1 - k; W[:, GI['shank' + sd]] = k; I, w4 = pack4(W); a.add(P, N, F, None, [4, 0, 0, 0], [1, 0, 0, 0], I, w4); fb = GI['foot' + sd]; tips = []
        for b in (-.42, 0, .42): e = np.array([x + math.sin(b) * .044, -.1518, math.cos(b) * .046]); tips.append(e); P, N, F = tube([(x, -.1455, -.002), (x * .45 + e[0] * .55, -.1475, e[2] * .55), e, e + [math.sin(b) * .004, -.001, .004]], [.0050, .0040, .0030, .0006], 5); a.add(P, N, F, None, [4, 0, 0, 0], [.9, 0, 0, 0], bone=fb)
        P, N, F = tube([(x, -.146, 0), (x, -.1495, -.012)], [.0034, .001], 5); a.add(P, N, F, None, [4, 0, 0, 0], [.9, 0, 0, 0], bone=fb)
        c = np.array([x, -.1470, .002]); web = []
        for i in range(2): m_ = (tips[i] + tips[i + 1]) / 2 * .9 + c * .1; web += [c, tips[i], m_, c, m_, tips[i + 1]]
        web = np.array(web); a.add(np.concatenate([web, web - [0, .0012, 0]]), np.concatenate([np.tile([0., 1, 0], (12, 1)), np.tile([0., -1, 0], (12, 1))]), orient(np.concatenate([web, web]), np.concatenate([np.tile([0., 1, 0], (12, 1)), np.tile([0., -1, 0], (12, 1))]), np.arange(24).reshape(-1, 3)), None, [4, .3, 0, 0], [.85, 0, 0, 0], bone=fb)
        e = GH + np.array([s * .0228, .0075, .0145]); P, N, F, UV = eye(e, (s * 1., .10, .42), .0066, 10, 4); a.add(P, N, F, UV, [5, 0, 0, 0], [1, 0, 0, 0], bone=GI['head'])
    return a.out('gull', dict(bones=[dict(name=n, parent=p, pos=[round(float(x), 5) for x in q]) for n, p, q in GB]))
if __name__ == '__main__':
    meshpack.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'animals.bin'), [cat(), gull()], dict(cat='cat', gull='gull'))

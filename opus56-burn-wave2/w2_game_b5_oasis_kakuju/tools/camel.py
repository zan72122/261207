"""若いひとこぶらくだ：距離の場から体を作り、骨28本の重み・毛の長さ・色を付ける。鞍敷き・鞍・頭絡・胸がい・房・鈴も同じ骨に付ける。 使い方: python tools/camel.py assets/camel.bin"""
import sys, os, math, numpy as np
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from packer import Pack
import mo
# ---- 骨。x=左 y=上 z=前。立ち姿、足の裏が y=0
F_ = np.array([0, -.225, .974]); U_ = np.array([0, .974, .225]); X_ = np.array([1., 0, 0]); H0 = np.array([0, 2.085, 1.485]); G = lambda a, s, h: H0 + F_ * a + X_ * s + U_ * h
BN = ['hips', 'back', 'chest', 'n1', 'n2', 'n3', 'n4', 'head', 'jaw', 'earL', 'earR']; RS = [(0, 1.42, -.46), (0, 1.46, -.05), (0, 1.42, .36), (0, 1.40, .70), (0, 1.33, 1.00), (0, 1.47, 1.26), (0, 1.77, 1.40), tuple(G(-.02, 0, -.02)), tuple(G(.05, 0, -.070)), tuple(G(-.055, .072, .072)), tuple(G(-.055, -.072, .072))]; PA = [-1, 0, 1, 2, 3, 4, 5, 6, 7, 7, 7]
for s, sx in (('L', 1), ('R', -1)):
    i = len(BN); BN += ['f1' + s, 'f2' + s, 'f3' + s]; RS += [(sx * .165, 1.26, .42), (sx * .170, .700, .475), (sx * .170, .125, .455)]; PA += [2, i, i + 1]
    i = len(BN); BN += ['h1' + s, 'h2' + s, 'h3' + s, 'h4' + s]; RS += [(sx * .160, 1.38, -.50), (sx * .190, .985, -.370), (sx * .170, .640, -.690), (sx * .170, .125, -.625)]; PA += [0, i, i + 1, i + 2]
i = len(BN); BN += ['t1', 't2', 't3']; RS += [(0, 1.53, -.80), (0, 1.36, -.90), (0, 1.16, -.93)]; PA += [0, i, i + 1]
B = {n: k for k, n in enumerate(BN)}; RS = np.array(RS, float); P = []
def ell(b, c, r, k=.07): P.append(('e', b, np.array(c, float), np.array(r, float), k))
def cap(b, a, c, r0, r1, k=.07): P.append(('c', b, np.array(a, float), np.array(c, float), r0, r1, k))
ell('back', (0, 1.43, -.02), (.325, .350, .640)); ell('chest', (0, 1.36, .40), (.275, .370, .320)); ell('hips', (0, 1.47, -.48), (.265, .285, .330)); ell('back', (0, 1.79, -.13), (.150, .270, .300), .12); ell('chest', (0, 1.02, .42), (.12, .06, .15), .08)
NK = [((0, 1.44, .62), .235), ((0, 1.335, .98), .158), ((0, 1.450, 1.245), .118), ((0, 1.750, 1.400), .094), ((0, 2.045, 1.455), .083)]
for (p0, r0), (p1, r1), b in zip(NK[:-1], NK[1:], ('n1', 'n2', 'n3', 'n4')): cap(b, p0, p1, r0, r1, .08)
cap('head', G(-.045, 0, .008), G(.075, 0, .018), .099, .092, .035)
for s in (1, -1): ell('head', G(.045, s * .040, -.038), (.056, .072, .082), .03)
cap('head', G(.09, 0, .004), G(.275, 0, -.020), .073, .053, .035); ell('head', G(.305, 0, -.030), (.060, .054, .058), .03)
for s in (1, -1): ell('head', G(.330, s * .022, -.056), (.033, .036, .037), .014); ell('head', G(.335, s * .031, -.010), (.021, .023, .030), .016); ell('head', G(.072, s * .070, .060), (.027, .022, .046), .02); cap('head', G(.046, s * .0920, .046), G(.114, s * .0860, .042), .0165, .0140, .008)
cap('jaw', G(.050, 0, -.090), G(.255, 0, -.102), .046, .031, .02); ell('jaw', G(.284, 0, -.112), (.035, .025, .038), .015)
for s, sx in (('L', 1), ('R', -1)):
    ell('f1' + s, (sx * .185, 1.24, .41), (.105, .245, .150), .09); cap('f1' + s, (sx * .175, 1.12, .40), (sx * .170, .720, .470), .105, .060); ell('f1' + s, (sx * .170, .700, .478), (.063, .080, .066), .03); cap('f2' + s, (sx * .170, .690, .475), (sx * .170, .140, .452), .050, .040, .03); ell('f3' + s, (sx * .170, .125, .455), (.046, .050, .050), .03)
    for t in (1, -1): ell('f3' + s, (sx * .170 + t * .036, .026, .492), (.054, .040, .104), .012)
    ell('f3' + s, (sx * .170, .034, .455), (.082, .050, .088), .030)
    ell('h1' + s, (sx * .175, 1.26, -.47), (.130, .250, .195), .10); cap('h1' + s, (sx * .180, 1.14, -.43), (sx * .188, .985, -.385), .135, .098); cap('h2' + s, (sx * .186, .985, -.385), (sx * .170, .660, -.672), .095, .047); ell('h2' + s, (sx * .170, .650, -.685), (.046, .066, .055), .03); cap('h3' + s, (sx * .170, .640, -.688), (sx * .170, .130, -.628), .043, .037, .03); ell('h4' + s, (sx * .170, .120, -.622), (.044, .048, .048), .03)
    for t in (1, -1): ell('h4' + s, (sx * .170 + t * .033, .025, -.588), (.050, .038, .096), .012)
    ell('h4' + s, (sx * .170, .032, -.622), (.074, .046, .082), .030)
cap('t1', (0, 1.55, -.77), (0, 1.36, -.90), .046, .024, .05); cap('t2', (0, 1.36, -.90), (0, 1.16, -.93), .024, .021, .02); cap('t3', (0, 1.16, -.93), (0, .96, -.935), .024, .034, .02); cap('t3', (0, .96, -.935), (0, .84, -.93), .034, .010, .02)
def dist(q, X):
    if q[0] == 'e': k0 = np.linalg.norm((X - q[2]) / q[3], axis=-1); k1 = np.linalg.norm((X - q[2]) / (q[3] * q[3]), axis=-1); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
    a, c, r0, r1 = q[2:6]; ba = c - a; h = np.clip(((X - a) @ ba) / (ba @ ba), 0, 1); return np.linalg.norm(X - a - h[..., None] * ba, axis=-1) - (r0 + (r1 - r0) * h)
def sm(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def ear(X, sx, L=.135):
    o = G(-.055, sx * .070, .066); t = G(-.100, sx * .128, .180); ax = (t - o) / np.linalg.norm(t - o); f = F_ * .8 + X_ * sx * .5; f = f - ax * (f @ ax); f /= np.linalg.norm(f); w = np.cross(ax, f); Y = X - o; u = (Y @ ax) / L; a = Y @ w; b = Y @ f; ww = .030 * np.sqrt(np.clip(1 - np.abs(np.clip((u - .42) / .60, -.80, 1)) ** 2.2, 0, 1)) + .0015; bow = -8. * a * a + .008 * np.sin(np.clip(u, 0, 1) * 3.1); th = .0075 * (1 - .4 * np.clip(u, 0, 1)); d = np.maximum(np.maximum(np.abs(a) - ww, np.abs(b - bow) - th), np.maximum(-u - .10, u - 1) * L); return d * .75, u, a / np.maximum(ww, 1e-3), b - bow
EYE = [G(.082, s * .0800, .026) for s in (1, -1)]; ER = .0275
def body(X):
    d = None
    for q in P:
        e = dist(q, X); d = e if d is None else sm(e, d, q[-1])
    for sx in (1, -1): d = sm(d, ear(X, sx)[0], .014)
    for c in EYE: d = np.maximum(d, -(np.linalg.norm(X - c, axis=-1) - (ER - .0012)))
    # 口の線と鼻の穴
    for s in (1, -1):
        for a, c, r in ((G(.140, s * .068, -.052), G(.200, s * .066, -.074), .0050), (G(.200, s * .066, -.074), G(.280, s * .056, -.088), .0060), (G(.280, s * .056, -.088), G(.350, s * .0, -.094), .0070), (G(.335, s * .052, -.018), G(.362, s * .026, -.006), .0070)): d = np.maximum(d, -dist(('c', 0, a, c, r, r, 0), X))
    d = np.maximum(d, -dist(('c', 0, G(.366, 0, -.040), G(.366, 0, -.085), .0045, .0045, 0), X)); return d
def fine(f, lo, hi, r, far=.12):  # 荒い升で目星を付け、面の近くだけ細かく測る
    n = (np.ceil((np.array(hi) - lo) / r / 8).astype(int) * 8 + 1); c = [np.arange(0, n[i], 8) for i in range(3)]; C = np.stack(np.meshgrid(*c, indexing='ij'), -1); dc = f((C * r + lo).reshape(-1, 3)).reshape(C.shape[:3]); D = np.repeat(np.repeat(np.repeat(dc, 8, 0), 8, 1), 8, 2)[:n[0], :n[1], :n[2]].astype(np.float32); m = np.abs(dc) < far + r * 8; I = np.argwhere(m); off = np.stack(np.meshgrid(*[np.arange(8)] * 3, indexing='ij'), -1).reshape(-1, 3)
    for k in range(0, len(I), 600): J = (I[k:k + 600, None] * 8 + off).reshape(-1, 3); J = J[(J < n).all(1)]; D[tuple(J.T)] = f(J * r + np.array(lo))
    V, F, _, _ = marching_cubes(D, 0); V = V * r + np.array(lo)
    k = np.random.default_rng(1).integers(0, len(F), 400); a, b, c = V[F[k]].transpose(1, 0, 2); fl = (np.einsum('ij,ij->i', np.cross(b - a, c - a), nrm((a + b + c) / 3, f)) < 0).mean() > .5; return V, F[:, ::-1] if fl else F
def snap(V, f, r):  # 面の上へ寄せる
    for _ in range(2): e = 3e-4; g = np.stack([f(V + np.eye(3)[i] * e) - f(V - np.eye(3)[i] * e) for i in range(3)], -1) / (2 * e); V = V - g * (np.clip(f(V), -r, r) / np.maximum((g * g).sum(-1), .3))[:, None]
    return V
def nrm(X, f=body, e=1.5e-3): g = np.stack([f(X + np.eye(3)[i] * e) - f(X - np.eye(3)[i] * e) for i in range(3)], -1); return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)
def thin(V, F, n, W=None): F2, _ = mo.simplify((V if W is None else W).astype('f4'), F, n, .02); us, iv = np.unique(F2, return_inverse=True); return V[us], iv.reshape(-1, 3)
S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
def ok(L, C, H): h = math.radians(H); a, b = C * math.cos(h), C * math.sin(h); l, m, s = (L + .3963377774 * a + .2158037573 * b) ** 3, (L - .1055613458 * a - .0638541728 * b) ** 3, (L - .0894841775 * a - 1.2914855480 * b) ** 3; return np.clip([4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.7076147010 * s], 0, 1)
def bones(V, k=.050):
    D = np.full((len(V), len(BN)), 9.)
    for q in P: b = B[q[1]]; D[:, b] = np.minimum(D[:, b], dist(q, V))
    for sx, b in ((1, B['earL']), (-1, B['earR'])): d, u, _, _ = ear(V, sx); D[:, b] = np.where(u > .06, d - .01, 9)
    adj = np.zeros((len(BN),) * 2, bool)
    for i, p in enumerate(PA):
        adj[i, i] = 1
        if p >= 0: adj[i, p] = adj[p, i] = 1
    m = D.argmin(1); D = np.where(adj[m], D, 9.); kk = np.where(np.isin(m, [B[n] for n in ('head', 'jaw', 'earL', 'earR')]), .010, np.where(np.isin(m, [i for i, n in enumerate(BN) if n[:2] in ('f2', 'f3', 'h2', 'h3', 'h4', 't2', 't3')]), .022, k))[:, None]; w = np.exp(-(D - D.min(1, keepdims=True)) / kk)
    # 首は、つながりに沿ってなめらかに
    c = np.array([q[0] for q in NK]); seg = np.linalg.norm(np.diff(c, axis=0), axis=1); cum = np.r_[0, np.cumsum(seg)]; t = np.zeros(len(V)); bd = np.full(len(V), 9.)
    for i in range(4): ba = c[i + 1] - c[i]; h = np.clip(((V - c[i]) @ ba) / (ba @ ba), 0, 1); d = np.linalg.norm(V - c[i] - h[:, None] * ba, axis=1); t = np.where(d < bd, cum[i] + h * seg[i], t); bd = np.minimum(bd, d)
    onN = np.isin(m, [B['n1'], B['n2'], B['n3'], B['n4']]); J = [B['chest'], B['n1'], B['n2'], B['n3'], B['n4'], B['head']]; at = np.array([.02, cum[1] - .02, cum[2], cum[3], cum[4] - .02]); wd = np.array([.16, .16, .15, .13, .06]); W = np.zeros((len(V), 6)); r = np.ones(len(V))
    for i in range(5): s = S(at[i] - wd[i], at[i] + wd[i], t); W[:, i] = r * (1 - s); r = r * s
    W[:, 5] = r; w2 = np.zeros_like(w); w2[:, J] = W; w = np.where(onN[:, None], w2, w); o = np.argsort(-w, 1)[:, :4]; w4 = np.take_along_axis(w, o, 1); return m, o, w4 / w4.sum(1, keepdims=True)
def occl(V, N, f, R=(.03, .08, .17)):
    rng = np.random.default_rng(5); Q = rng.normal(size=(36, 3)); Q /= np.linalg.norm(Q, axis=1, keepdims=True); ao = np.zeros(len(V))
    for q in Q:
        d = np.where((N @ q)[:, None] < 0, -q, q); s = np.ones(len(V))
        for t in R: s = np.minimum(s, np.clip(.5 + f(V + N * .006 + d * t) / (t * .8), 0, 1))
        ao += s
    return .25 + .75 * ao / len(Q)
# ---- 体
V, F = fine(body, (-.42, -.004, -1.02), (.42, 2.36, 1.94), .0085); hw = S(1.30, 1.50, V[:, 2]) * S(1.80, 1.95, V[:, 1]); W = H0 + (V - H0) * (1 + 1.5 * hw)[:, None]; V, F = thin(V, F, 15000, W); V = snap(V, body, .006); N = nrm(V); m, bo, bw = bones(V); isB = lambda *n: np.isin(m, [i for i, q in enumerate(BN) if q.startswith(n)])
x, y, z = V.T; wob = .05 * np.sin(x * 23) * np.sin(z * 19) + .03 * np.sin(z * 41 + y * 37); loc = V - H0; ha, hs, hu = loc @ F_, x, loc @ U_; hd = isB('head', 'jaw', 'ear')
BASE, LITE, DARK, DEEP, PINK = ok(.735, .072, 70), ok(.835, .050, 78), ok(.560, .066, 56), ok(.330, .040, 48), ok(.690, .065, 40)
nc = np.array([q[0] for q in NK]); under = np.interp(z, nc[:, 2], nc[:, 1]) - y
hump = S(1.88, 2.02, y + wob) * S(.36, .20, np.abs(z + .13)) * ~hd * (z < .6); bib = S(.72, .92, z) * S(1.44, 1.30, z) * S(.0, .11, under + wob) * isB('n', 'chest'); tail = S(1.10, .98, y) * isB('t'); knee = np.where(isB('f1', 'f2'), S(.12, .03, np.abs(y - .70) + wob * .3) * S(.45, .50, z), 0); tuft = S(.055, .085, hu) * S(.02, -.03, ha) * S(.085, .05, np.abs(hs)) * hd
lite = np.maximum.reduce([S(-.25, -.85, N[:, 1]) * isB('back', 'hips', 'chest') * .8, S(1.05, .80, y) * isB('f1', 'h1', 'h2') * .45, S(-.055, -.090, hu) * hd * .7, S(.20, .30, ha) * hd * .55, np.where(isB('f2', 'f3', 'h3', 'h4'), .45, 0)])
c = BASE + (LITE - BASE) * lite[:, None]; dk = np.clip(np.maximum.reduce([hump * .85, bib * .85, tail, knee * .45, tuft * .9, S(.0, 1., wob * 6) * .10]), 0, 1)[:, None]; c = c + (DARK - c) * dk
ew = np.minimum.reduce([np.linalg.norm(V - e, axis=1) for e in EYE]); lid = S(ER + .012, ER + .003, ew) * hd; mouth = np.zeros(len(V)); nos = np.zeros(len(V))
for s in (1, -1):
    for a, b in ((G(.140, s * .068, -.052), G(.200, s * .066, -.074)), (G(.200, s * .066, -.074), G(.280, s * .056, -.088)), (G(.280, s * .056, -.088), G(.350, s * .0, -.094))): mouth = np.maximum(mouth, S(.012, .006, dist(('c', 0, a, b, 0, 0, 0), V)))
    nos = np.maximum(nos, S(.014, .008, dist(('c', 0, G(.335, s * .052, -.018), G(.362, s * .026, -.006), 0, 0, 0), V)))
dp = np.maximum.reduce([lid * .9, mouth * .55 * hd, nos * .8 * hd, np.where(isB('f3', 'h4'), S(.030, .012, y) * .5 + S(.055, .035, y) * S(.09, .11, z - np.where(z > 0, .455, -.625)) * .5, 0)])[:, None]; c = c + (DEEP - c) * dp
for sx in (1, -1): d, u, aa, bb = ear(V, sx); k = isB('ear') & (np.sign(x) == sx) & (bb > 0); q = np.where(k, S(.8, .5, np.abs(aa)) * S(.1, .25, u), 0)[:, None]; c = c + (PINK - c) * q
lip = S(.030, .012, np.abs(ha - .335) * .5 + np.abs(hu + .072)) * hd * .35; c = c + (PINK * .9 - c) * lip[:, None]
fur = np.where(hd, .005 + .040 * tuft, np.where(isB('f2', 'f3', 'h3', 'h4'), .006, np.where(isB('t'), .010 + .035 * tail, .014))) + .035 * hump + .050 * bib * S(1.5, 1.25, y + z * .1) + .010 * isB('n') + .012 * knee; fur *= np.clip((ew - ER) / .03, .06, 1); fur *= 1 - .85 * np.maximum(mouth, nos) * hd; fur = np.where(hd, fur * (1 - .62 * S(.12, .33, ha)), fur); fur = np.where(isB('f3', 'h4') & (y < .08), .001, fur)
ao = occl(V, N, body); M = np.zeros(len(V), int); parts = [(V, N, F, c, ao, fur, M, bo, bw)]
# ---- 鞍敷き：背とこぶをおおう布。すそは弓なり
def edge(X): x, y, z = X[..., 0], X[..., 1], X[..., 2]; return np.maximum(np.abs(z - .02) - .50 + .06 * S(1.9, 1.3, y), 1.215 + .13 * (np.abs(z - .02) / .50) ** 2 - y)
bs = [q for q in P if q[1] in ('back', 'chest', 'hips')]
def torso(X):
    d = None
    for q in bs: e = dist(q, X); d = e if d is None else sm(e, d, q[-1])
    for s in 'LR':
        for q in P:
            if q[1] in ('f1' + s, 'h1' + s) and q[0] == 'e': d = sm(dist(q, X), d, q[-1])
    return d
def cloth(X): d = torso(X) + .004 * np.sin(X[..., 2] * 21 + X[..., 1] * 5) * S(1.7, 1.3, X[..., 1]); return np.maximum(np.maximum(np.abs(d - .030) - .0105, edge(X)), .3 * (np.abs(d - .030) - .0105 + edge(X)))
# 鞍：こぶの前の、ふっくらした座ぶとんと、前の低い鞍がしら
SEAT = np.array([0, 1.848, .335])
def sup(X, c, r, p=3.2): q = np.abs((X - c) / r); return ((q ** p).sum(-1) ** (1 / p) - 1) * r.min()
def pad(X): tuck = .006 * np.sin((X[..., 0] - .0) * 26) * np.sin((X[..., 2] - .335) * 26); q = X.copy(); q[..., 1] = q[..., 1] + .55 * (X[..., 0] ** 2) - .16 * (X[..., 2] - .335) ** 2; return sup(q, np.array([0, 1.800, .335]), np.array([.262, .058, .205])) + tuck
def horn(X): d = dist(('c', 0, np.array([-.15, 1.735, .565]), np.array([0, 1.845, .580]), .030, .028, 0), X); d = sm(d, dist(('c', 0, np.array([.15, 1.735, .565]), np.array([0, 1.845, .580]), .030, .028, 0), X), .03); d = sm(d, dist(('c', 0, np.array([0, 1.84, .580]), np.array([0, 1.945, .600]), .026, .021, 0), X), .03); return sm(d, np.linalg.norm(X - np.array([0, 1.965, .604]), axis=-1) - .034, .012)
def strap(X, b, w=.024, t=.008, off=.012): d = body(X); return np.maximum(np.abs(d - off) - t, np.abs(b) - w)
ALL = lambda X: np.minimum.reduce([body(X), cloth(X), pad(X), horn(X)])
skin = cKDTree(V)
def add(V2, F2, f, col, mat, n=None, W=None, ao2=None, N2=None, bone=None):
    if n: V2, F2 = thin(V2, F2, n); V2 = snap(V2, f, .004)
    N2 = nrm(V2, f) if N2 is None else N2; a, b, c3 = V2[F2].transpose(1, 0, 2); bad = np.einsum('ij,ij->i', np.cross(b - a, c3 - a), N2[F2].mean(1)) < 0; F2 = np.where(bad[:, None], F2[:, ::-1], F2)
    if bone is None:
        d, j = skin.query(V2, k=6); w = 1 / (d + .01); O = np.zeros((len(V2), len(BN)))
        for i in range(6):
            for q in range(4): np.add.at(O, (np.arange(len(V2)), bo[j[:, i], q]), bw[j[:, i], q] * w[:, i])
        if mat in (1, 2): O[:, [i for i, q in enumerate(BN) if q[:2] in ('f1', 'h1', 'n1')]] *= .25 if mat == 1 else 0
        o = np.argsort(-O, 1)[:, :4]; w4 = np.take_along_axis(O, o, 1); w4 /= w4.sum(1, keepdims=True)
    else: o = np.tile([B[bone], 0, 0, 0], (len(V2), 1)); w4 = np.tile([1., 0, 0, 0], (len(V2), 1))
    c2 = np.tile(col, (len(V2), 1)) if np.ndim(col) == 1 else col(V2, N2); parts.append((V2, N2, F2, c2, occl(V2, N2, ALL, (.02, .06, .13)) if ao2 is None else np.full(len(V2), ao2), np.zeros(len(V2)), np.full(len(V2), mat), o, w4))
RED, TEAL, SAF, ROPE, GOLD, WOOD, CREAM = ok(.50, .150, 25), ok(.56, .085, 200), ok(.80, .135, 78), ok(.70, .055, 75), ok(.80, .120, 85), ok(.48, .070, 52), ok(.90, .030, 82)
V2, F2 = fine(cloth, (-.42, 1.10, -.56), (.42, 2.16, .60), .010, .05); add(V2, F2, cloth, lambda v, n: np.where((edge(v) > -.045)[:, None], SAF, RED), 1, 3000)
V2, F2 = fine(pad, (-.34, 1.66, .08), (.34, 1.92, .60), .0075, .04); add(V2, F2, pad, TEAL, 2, 900)
V2, F2 = fine(horn, (-.23, 1.66, .50), (.23, 2.04, .68), .0065, .04); add(V2, F2, horn, lambda v, n: np.where((v[:, 1] > 1.925)[:, None], GOLD, WOOD), 3, 420)
for f, lo, hi, r, n, col in (
    (lambda X: strap(X, X[..., 2] - .24 - .06 * (1.4 - X[..., 1]), .026), (-.38, .94, .06), (.38, 1.72, .40), .008, 600, ROPE),  # 腹帯
    (lambda X: np.maximum(strap(X, X[..., 1] - 1.42 + .16 * S(.45, .95, X[..., 2]), .026), .50 - X[..., 2]), (-.38, 1.16, .48), (.38, 1.52, .98), .008, 760, RED),  # 胸がい
    (lambda X: strap(X, (X - NK[1][0]) @ np.array([0, .55, .83]) - .06, .017, .007), (-.22, 1.10, .84), (.22, 1.62, 1.20), .007, 620, TEAL),  # 首の帯
    (lambda X: strap(X, (X - G(.165, 0, 0)) @ F_, .012, .0055, .007), (-.12, 1.90, 1.55), (.12, 2.20, 1.75), .005, 620, RED),  # 鼻の上の帯
    (lambda X: np.maximum(strap(X, (X - G(-.030, 0, 0)) @ (F_ * .96 - U_ * .30), .012, .0055, .007), 1.985 - X[..., 1]), (-.16, 1.94, 1.36), (.16, 2.26, 1.60), .005, 640, RED),  # 耳の後ろの帯
    (lambda X: np.maximum(np.maximum(strap(X, (X - G(0, 0, -.036)) @ U_ - .10 * ((X - G(0, 0, 0)) @ F_), .010, .0055, .007), (X - H0) @ F_ - .165), -.045 - (X - H0) @ F_), (-.14, 1.94, 1.40), (.14, 2.16, 1.70), .005, 760, RED)):  # ほおの帯
    V2, F2 = fine(f, lo, hi, r, .04); add(V2, F2, f, col, 3, n)
def lathe(pr, p, ax=(0, 1, 0), n=7):
    ax = np.array(ax, float); ax /= np.linalg.norm(ax); a = np.cross(ax, [0, 0, 1]); a = a / max(np.linalg.norm(a), 1e-6) if np.linalg.norm(a) > 1e-3 else np.array([1., 0, 0]); b = np.cross(ax, a); pr = np.array(pr); q = np.arange(n) / n * 2 * np.pi; V = np.concatenate([p + ax * h + r * (np.cos(q)[:, None] * a + np.sin(q)[:, None] * b) for r, h in pr]); t = np.gradient(pr, axis=0); N = np.concatenate([(np.cos(q)[:, None] * a + np.sin(q)[:, None] * b) * -h - ax * -r for r, h in t]); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); N = N if ((V - V.mean(0)) * N).sum() > 0 else -N; F = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(pr) - 1) for j in range(n)] + [((i + 1) * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n) for i in range(len(pr) - 1) for j in range(n)]; return V, N, np.array(F)
TS = [(.0010, .012), (.0115, .006), (.0125, -.006), (.0075, -.012), (.0110, -.030), (.0145, -.070), (.0120, -.084), (.0010, -.084)]
def tassel(p, s=1., col=SAF, bone=None): V2, N2, F2 = lathe(np.array(TS) * s, np.array(p, float)); add(V2, F2, None, lambda v, n: np.where(((v[:, 1] - p[1]) > -.012 * s)[:, None], GOLD, col), 4, ao2=.9, N2=N2, bone=bone)
def onto(p, d, f=lambda X: torso(X) - .044):  # 外から面へ下ろす
    p = np.array(p, float); d = np.array(d, float) / np.linalg.norm(d); t = 0
    for _ in range(60): t += .8 * float(f((p + d * t)[None])[0])
    return p + d * t
cy = [RED, TEAL, SAF]
for sx in (1, -1):  # 敷きのすその房
    for i, zz in enumerate(np.linspace(-.40, .44, 15)): yy = 1.215 + .13 * (abs(zz - .02) / .50) ** 2 + .012; q = onto((sx * .7, yy, zz), (-sx, 0, 0)); tassel(q - [0, .016, 0], .95, cy[i % 3])
    for i, zz in enumerate((.62, .74, .84)): q = onto((sx * .6, 1.42 - .16 * S(.45, .95, zz) - .02, zz), (-sx, 0, -.25), lambda X: body(X) - .022); tassel(q - [0, .012, 0], 1.0, cy[i % 3])
    q = onto(G(.165, sx * .3, -.028), (-sx, 0, 0), lambda X: body(X) - .013); tassel(q - [0, .008, 0], .62, TEAL, 'head')
q = onto((0, 1.24, 1.30), (0, 0, -1), lambda X: body(X) - .022); tassel(q, 1.05, SAF)
nb = onto((0, 1.02, 1.09), (0, 1, 0), lambda X: body(X) - .020); BELL = [(.001, .010), (.012, .008), (.018, -.004), (.030, -.028), (.036, -.052), (.040, -.060), (.034, -.060), (.001, -.040)]; Vb, Nb, Fb = lathe(BELL, nb - [0, .008, 0], n=12); add(Vb, Fb, None, GOLD, 5, ao2=.95, N2=Nb)
# 長いまつげ：上まぶたから外へ
for sx in (1, -1):
    lv, lf, ln = [], [], []
    for i, t in enumerate(np.linspace(-1, 1, 9)): r0 = G(.082 + .031 * t, sx * (.0985 - .010 * abs(t)), .026 + .020 * math.sqrt(max(0, 1 - .6 * t * t))); d = X_ * sx * .85 + F_ * (.75 * t + .15) - U_ * .30; d /= np.linalg.norm(d); w = F_ * .0032; k = len(lv); lv += [r0 - w, r0 + w, r0 + d * (.034 - .006 * abs(t)) + U_ * .004]; lf.append((k, k + 1, k + 2)); ln += [U_ * .8 + X_ * sx * .6] * 3
    add(np.array(lv), np.array(lf), None, DEEP * .7, 6, ao2=1., N2=np.array(ln), bone='head')
# ---- 書き出し
V = np.concatenate([p[0] for p in parts]); N = np.concatenate([p[1] for p in parts]); off = np.cumsum([0] + [len(p[0]) for p in parts]); F = np.concatenate([p[2] + o for p, o in zip(parts, off)]); c, ao, fur, M, o, w4 = [np.concatenate([p[k] for p in parts]) for k in range(3, 9)]; nf = len(parts[0][2]) * 3
u8 = lambda a: np.clip(np.round(a * 255), 0, 255).astype('u1'); lo, hi = V.min(0) - 1e-4, V.max(0) + 1e-4; rec = np.zeros(len(V), dtype=[('p', 'u2', 3), ('f', 'u2'), ('n', 'i1', 3), ('m', 'i1'), ('c', 'u1', 4), ('b', 'u1', 4), ('w', 'u1', 4)]); rec['p'] = np.round((V - lo) / (hi - lo) * 65535); rec['f'] = np.round(np.clip(fur / .08, 0, 1) * 65535); rec['n'] = np.round(N * 127); rec['m'] = M; rec['c'] = np.concatenate([u8(np.sqrt(c)), u8(ao)[:, None]], 1); rec['b'] = o; W = np.round(w4 * 255); W[:, 0] += 255 - W.sum(1); rec['w'] = W; assert len(V) < 65536
if len(sys.argv) > 2: np.savez(sys.argv[2], V=V, F=F, N=N, c=c, ao=ao, M=M)
P_ = Pack(); meta = dict(bones=BN, parent=PA, rest=[[round(float(v), 4) for v in r] for r in RS], lo=lo.tolist(), ex=(hi - lo).tolist(), v=P_.raw(rec.tobytes()), i=P_.add(F.astype('u2').ravel()), nv=len(V), ni=int(F.size), nf=int(nf), eye=[round(float(v), 4) for v in EYE[0]], eyeR=ER, seat=[round(float(v), 4) for v in SEAT], lip=[round(float(v), 4) for v in G(.335, 0, -.085)], horn=[0, 1.93, .60])
print('点', len(V), '面', len(F), 'うち体', nf // 3, 'byte', P_.write(sys.argv[1], meta))

"""フェネックの子：距離の場から体を作り、骨22本の重みと毛の長さ・色分けを付ける。 使い方: python tools/fox.py assets/fox.bin"""
import sys, os, numpy as np
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from packer import Pack
BN = ['hips', 'chest', 'neck', 'head', 'earL', 'earR']; RS = [(0, .205, -.100), (0, .212, .020), (0, .232, .088), (0, .292, .128), (.034, .345, .112), (-.034, .345, .112)]; PA = [-1, 0, 1, 2, 3, 3]
for s, sx in (('L', 1), ('R', -1)):
    i = len(BN); BN += ['f1' + s, 'f2' + s, 'f3' + s]; RS += [(sx * .032, .186, .075), (sx * .034, .122, .052), (sx * .034, .046, .066)]; PA += [1, i, i + 1]
    i = len(BN); BN += ['h1' + s, 'h2' + s, 'h3' + s]; RS += [(sx * .033, .190, -.105), (sx * .037, .122, -.078), (sx * .036, .066, -.130)]; PA += [0, i, i + 1]
i = len(BN); BN += ['t1', 't2', 't3', 't4']; RS += [(0, .214, -.150), (0, .200, -.215), (0, .170, -.280), (0, .150, -.345)]; PA += [0, i, i + 1, i + 2]
B = {n: k for k, n in enumerate(BN)}; RS = np.array(RS, float)
E, C = 'e', 'c'; P = []  # (形, 骨, 値…)
def ell(b, c, r, k=.014): P.append((E, b, np.array(c, float), np.array(r, float), k))
def cap(b, a, c, r0, r1, k=.014): P.append((C, b, np.array(a, float), np.array(c, float), r0, r1, k))
ell('hips', (0, .202, -.098), (.046, .050, .062)); ell('chest', (0, .203, .022), (.045, .056, .076)); ell('chest', (0, .215, .068), (.038, .048, .044)); cap('neck', (0, .228, .078), (0, .272, .120), .037, .034)
ell('head', (0, .300, .138), (.050, .043, .050), .012); ell('head', (.026, .288, .150), (.026, .023, .026), .012); ell('head', (-.026, .288, .150), (.026, .023, .026), .012); cap('head', (0, .287, .172), (0, .279, .214), .0215, .0105, .014); cap('head', (0, .274, .170), (0, .271, .203), .0130, .0080, .008)
for s, sx in (('L', 1), ('R', -1)):
    cap('f1' + s, (sx * .030, .186, .072), (sx * .034, .122, .052), .027, .0155); cap('f2' + s, (sx * .034, .122, .052), (sx * .034, .046, .066), .0145, .0098); cap('f3' + s, (sx * .034, .046, .066), (sx * .034, .016, .070), .0100, .0105); ell('f3' + s, (sx * .034, .0115, .083), (.0135, .0110, .0200), .010)
    cap('h1' + s, (sx * .030, .186, -.103), (sx * .037, .124, -.080), .037, .020); cap('h2' + s, (sx * .037, .122, -.078), (sx * .036, .066, -.130), .0175, .0105); cap('h3' + s, (sx * .036, .066, -.130), (sx * .036, .017, -.118), .0102, .0100); ell('h3' + s, (sx * .036, .0115, -.106), (.0135, .0110, .0215), .010)
cap('t1', (0, .212, -.148), (0, .200, -.215), .0175, .0300); cap('t2', (0, .200, -.215), (0, .170, -.280), .0300, .0350); cap('t3', (0, .170, -.280), (0, .150, -.345), .0350, .0310); cap('t4', (0, .150, -.345), (0, .147, -.410), .0310, .0090)
def dist(q, X):
    if q[0] == E: k = np.linalg.norm((X - q[2]) / q[3], axis=-1); return (k - 1) * q[3].min() * np.where(k < 1, 1, 1.0) + 0 * k
    a, c, r0, r1 = q[2:6]; ba = c - a; h = np.clip(((X - a) @ ba) / (ba @ ba), 0, 1); return np.linalg.norm(X - a - h[..., None] * ba, axis=-1) - (r0 + (r1 - r0) * h)
def body(X):
    d = None
    for q in P:
        e = dist(q, X); k = q[-1]; d = e if d is None else (lambda h: e * (1 - h) + d * h - k * h * (1 - h))(np.clip(.5 + .5 * (e - d) / k, 0, 1))
    return d
def ear(X, sx):
    # 大きな耳：薄い葉の形、前へ少し開いた椀
    o = np.array([sx * .030, .332, .114]); t = np.array([sx * .080, .470, .086]); ax = t - o; L = np.linalg.norm(ax); ax /= L; f = np.array([sx * .30, .05, .95]); f -= ax * (f @ ax); f /= np.linalg.norm(f); w = np.cross(ax, f); Y = X - o; u = (Y @ ax) / L; a = Y @ w; b = Y @ f; ww = .0400 * np.sqrt(np.clip(1.0 - np.abs(np.clip((u - .30) / .72, -.62, 1)) ** 2.1, 0, 1)) + .0015; bow = -.55 * (a ** 2) / np.maximum(ww, .004) + .012 * np.sin(np.clip(u, 0, 1) * 3.1); th = .0042 * (1 - .45 * np.clip(u, 0, 1)); d = np.maximum(np.maximum(np.abs(a) - ww, np.abs(b - bow) - th), np.maximum(-u - .10, u - 1) * L); return d * .72, u, a / np.maximum(ww, 1e-3), b - bow
def sm(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def field(X):
    d = body(X)
    for sx in (1, -1): d = sm(d, ear(X, sx)[0], .010)
    # 眼のくぼみ
    for sx in (1, -1): d = np.maximum(d, -(np.linalg.norm(X - np.array([sx * .0315, .3035, .1770]), axis=-1) - .0088))
    return d
def mc(f, lo, hi, r):
    n = np.ceil((np.array(hi) - lo) / r).astype(int) + 1; G = np.stack(np.meshgrid(*[lo[i] + np.arange(n[i]) * r for i in range(3)], indexing='ij'), -1); V, F, _, _ = marching_cubes(f(G.reshape(-1, 3)).reshape(n), 0); V = V * r + np.array(lo)
    for _ in range(3):  # 面の上へ寄せる
        e = 1e-4; g = np.stack([f(V + np.eye(3)[i] * e) - f(V - np.eye(3)[i] * e) for i in range(3)], -1) / (2 * e); V = V - g * (f(V) / np.maximum((g * g).sum(-1), .25))[:, None]
    return V, F
V, F = mc(field, (-.11, -.006, -.43), (.11, .49, .235), .0040); a, b, c = V[F].transpose(1, 0, 2); fl = np.einsum('ij,ij->i', np.cross(b - a, c - a), (a + b + c) / 3 - np.array([0, .2, 0])).sum() < 0; F = F[:, ::-1] if fl else F
def nrm(X, f=field, e=6e-4): g = np.stack([f(X + np.eye(3)[i] * e) - f(X - np.eye(3)[i] * e) for i in range(3)], -1); return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)
import mo  # 面を減らす
F2, _ = mo.simplify(V, F, 7200, .02); us, iv = np.unique(F2, return_inverse=True); V, F = V[us], iv.reshape(-1, 3); N = nrm(V)
a, b, c = V[F].transpose(1, 0, 2); bad = np.einsum('ij,ij->i', np.cross(b - a, c - a), N[F].mean(1)) < 0; F = np.where(bad[:, None], F[:, ::-1], F) if bad.mean() < .5 else F[:, ::-1]
# 重み：近い骨ふたつ
D = np.full((len(V), len(BN)), 9.)
for q in P: k = B[q[1]]; D[:, k] = np.minimum(D[:, k], dist(q, V))
earW = []
for sx, k in ((1, B['earL']), (-1, B['earR'])): d, u, aa, bb = ear(V, sx); D[:, k] = np.where(u > .02, d - .004, 9)
adj = np.zeros((len(BN),) * 2, bool)
for i, p in enumerate(PA):
    adj[i, i] = 1
    if p >= 0: adj[i, p] = adj[p, i] = 1
m = D.argmin(1); D = np.where(adj[m], D, 9.); w = np.exp(-(D - D.min(1, keepdims=True)) / .0085); o = np.argsort(-w, 1)[:, :4]; w4 = np.take_along_axis(w, o, 1); w4 /= w4.sum(1, keepdims=True)
# 遮り（近くの面）
T = cKDTree(V); rng = np.random.default_rng(5); ao = np.zeros(len(V)); Q = rng.normal(size=(40, 3)); Q /= np.linalg.norm(Q, axis=1, keepdims=True)
for q in Q:
    d = np.where((N @ q)[:, None] < 0, -q, q); s = np.ones(len(V))
    for t in (.012, .028, .055): s = np.minimum(s, np.clip(.5 + field(V + N * .003 + d * t) / (t * .8), 0, 1))
    ao += s
ao = .25 + .75 * ao / len(Q)
# 色分け：r=クリーム g=こげ茶 b=耳の内の薄紅 a=遮り ／ 毛の長さ
x, y, z = V.T; S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); head = np.isin(m, [B['head']]); legs = np.isin(m, [k for n, k in B.items() if n[0] in 'fh' and n[1:2].isdigit()]); tail = np.isin(m, [B['t1'], B['t2'], B['t3'], B['t4']]); isE = np.isin(m, [B['earL'], B['earR']])
cream = S(.10, -.45, N[:, 1]) * ~tail * .95; cream = np.maximum(cream, np.where(head, S(.300, .282, y) * .95, 0)); cream = np.maximum(cream, np.where(legs, .55 + .40 * S(.12, .04, y), 0)); cream = np.maximum(cream, np.where(head, np.exp(-((np.abs(x) - .026) ** 2 + (y - .324) ** 2 + (z - .165) ** 2) / .00018) * .8, 0)); cream = np.maximum(cream, np.where(np.isin(m, [B['chest'], B['neck']]), S(.02, .06, z) * S(.235, .205, y) * .95, 0))
dark = np.where(tail, S(-.352, -.385, z), 0); nose = np.linalg.norm((V - np.array([0, .2815, .2215])) / [.0085, .0068, .0065], axis=1); dark = np.maximum(dark, S(1.15, .85, nose)); pink = np.zeros(len(V))
for sx in (1, -1): d, u, aa, bb = ear(V, sx); k = isE & (np.sign(x) == sx); pink = np.where(k & (bb > 0), S(.86, .55, np.abs(aa)) * S(.02, .15, u) * S(.98, .80, u), pink); cream = np.where(k & (bb > 0), np.maximum(cream, .85 * S(.55, .9, np.abs(aa))), cream); dark = np.where(k & (bb <= 0), .10 + .25 * S(.75, 1.0, u), dark)
fur = np.where(tail, .020 * S(-.150, -.20, z) + .006, np.where(isE, .0022, np.where(legs, .0030 + .0035 * S(.09, .16, y), np.where(head, .0045, .0085)))); fur *= 1 - S(1.6, 1.0, nose); fur *= np.clip(.4 + np.minimum.reduce([np.linalg.norm(V - np.array([sx * .0315, .3035, .1770]), axis=1) for sx in (1, -1)]) / .03, .4, 1); fur = np.where(pink > .4, .0008, fur)
u8 = lambda a: np.clip(np.round(a * 255), 0, 255).astype('u1')
lo, hi = V.min(0) - 1e-4, V.max(0) + 1e-4; q = np.round((V - lo) / (hi - lo) * 65535).astype('u2'); rec = np.zeros(len(V), dtype=[('p', 'u2', 3), ('f', 'u2'), ('n', 'i1', 3), ('n_', 'i1'), ('c', 'u1', 4), ('b', 'u1', 4), ('w', 'u1', 4)]); rec['p'] = q; rec['f'] = np.round(fur / .03 * 65535); rec['n'] = np.round(N * 127); rec['c'] = np.stack([u8(cream), u8(dark), u8(pink), u8(ao)], -1); rec['b'] = o; W = np.round(w4 * 255); W[:, 0] += 255 - W.sum(1); rec['w'] = W
P_ = Pack(); meta = dict(bones=BN, parent=PA, rest=[[round(float(v), 4) for v in r] for r in RS], lo=lo.tolist(), ex=(hi - lo).tolist(), v=P_.raw(rec.tobytes()), i=P_.add(F.astype('u2').ravel()), nv=len(V), ni=int(F.size), eye=[.0315, .3035, .1735], eyeR=.0100)
print('点', len(V), '面', len(F), 'byte', P_.write(sys.argv[1], meta))

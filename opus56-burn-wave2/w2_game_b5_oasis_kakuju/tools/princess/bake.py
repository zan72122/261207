"""姫の資材づくり：export_rest の書き出し → 間引き・重み・衣装（基本姿勢）→ 量子化した princess.bin
 使い方: python tools/princess/bake.py <export_rest の out> <assets の出力先>
 座標は y が上、+z が正面、大人寸法 m（ゲームでは 0.80 倍で置く）"""
import sys, os, json, zlib, math, numpy as np; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import mo
from scipy.spatial import cKDTree
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from skimage.measure import marching_cubes
D, OUT = sys.argv[1], sys.argv[2]; L = lambda n: np.load(f'{D}/{n}.npy'); J = json.load(open(f'{D}/manifest.json')); JJ = {k: np.array(v) for k, v in J['J'].items()}
unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12); ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
Y = lambda p: np.stack([p[..., 0], -p[..., 2], p[..., 1]], -1); Yi = lambda p: np.stack([p[..., 0], p[..., 2], -p[..., 1]], -1)  # y上 ⇄ z上
srgb = lambda c: np.where(c <= .0031308, 12.92 * c, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
def normals(P, F): n = np.zeros_like(P); f = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); [np.add.at(n, F[:, k], f) for k in range(3)]; return unit(n)
simp = mo.simplify
def compact(F, *A): u, inv = np.unique(F, return_inverse=True); return (inv.reshape(-1, 3), *[a[u] for a in A])
# 全身（布の当たり・重みの元）
bP, bF, bW = L('body_P').astype('f8'), L('body_F').astype('i8'), L('body_W'); used = np.unique(bF); tree = cKDTree(bP[used]); bT = np.concatenate([bF[:, [0, 1, 2]], bF[:, [0, 2, 3]]]); bN = normals(bP, bT)
def weights(P, k=3): d, i = tree.query(P, k=k); w = 1 / (d + 1e-4) ** 2; w /= w.sum(1, keepdims=True); return (bW[used][i] * w[..., None]).sum(1)
def top4(W): i = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, i, 1); w = w / np.maximum(w.sum(1, keepdims=True), 1e-9); return i.astype('u1'), w
parts = {}
def put(k, P, N, F, C, A, W): i, w = top4(W); parts[k] = dict(P=P.astype('f4'), N=unit(N).astype('f4'), F=F.astype('u4'), C=np.clip(C, 0, 1), A=np.clip(A, 0, 1), bi=i, bw=w); print(f'{k}: 頂点 {len(P)} 三角形 {len(F)}', flush=True)
# ---------------- 肌：衣の下に隠れる所を外し、顔は細かく・体は粗く
P, F, N, C, R = L('skin0_P').astype('f8'), L('skin0_F').astype('i8'), L('skin0_N').astype('f8'), L('skin0_C').astype('f8'), L('skin0_R')
# 前腕と手：書き出しの肌は袖の中で切れているので、全身の面から同じ点で継ぎ足す。指は自然に軽く曲げる
F0, NP = F.copy(), [P]; NN, NC_, NR, NF, off_ = [N], [C], [R], [], len(P); keep = np.ones(len(F), bool)
aW_ = bW[:, [i for i, b in enumerate(J['bones']) if b['n'].split('.')[0] in ('shoulder', 'elbow', 'wrist')]].sum(1)
for s in 'LR':
    e, w0, kn = JJ[f'lowerarm01.{s}'], JJ[f'wrist.{s}'], JJ[f'finger3-1.{s}']; Ln = np.linalg.norm(w0 - e); u = (w0 - e) / Ln
    def tt_(X): t = (X - e) @ u / Ln; d = np.linalg.norm(X - e - ((X - e) @ u)[:, None] * u, axis=1); return t, d
    t, d = tt_(P[F].mean(1)); near_ = (d < .075) & (t > .12); keep &= ~near_; q = P[np.unique(F[(d < .06) & (t > -.1) & (t < .3)])]; base = C[np.unique(F[(d < .06) & (t > -.1) & (t < .3)])].mean(0); rb = R[np.unique(F[(d < .06) & (t > -.1) & (t < .3)])].mean(0)
    t, d = tt_(bP[bT].mean(1)); Fh = bT[(t > .12) & (d < np.where(t < 1.0, .075, .16)) & (aW_[bT].min(1) > .5)]; Fh, X, Xn = compact(Fh, bP, bN); X = X.copy(); hd_ = (X - w0) @ u > .02; ax = unit(kn - w0); K_ = X[(X - kn) @ ax > -.03]; K_ = K_ - K_.mean(0); K_ = K_ - (K_ @ ax)[:, None] * ax; nrm_ = np.linalg.svd(K_[::5], full_matrices=False)[2][1]; nrm_ = unit(nrm_ - (nrm_ @ ax) * ax); nrm_ *= -np.sign(nrm_[0]) * np.sign(w0[0]); lat = np.cross(ax, nrm_)
    v = X - kn; s_, n_, l_ = v @ ax, v @ nrm_, v @ lat; pos = np.maximum(s_ + .004, 0); tip = pos.max(); l2 = l_ * (1 - .22 * ss(0, tip, pos)); phi_k = .85 / tip; ph_ = pos * phi_k * (.7 + .5 * ss(0, tip, pos)); r_ = 1 / phi_k; X2 = np.where((pos > 0)[:, None], kn + ax * (-.004 + np.sin(ph_) * (r_ - n_))[:, None] + nrm_ * (r_ - np.cos(ph_) * (r_ - n_))[:, None] + lat * l2[:, None], X); c_ = np.repeat(base[None], len(X), 0); pk = (.35 * ss(tip * .55, tip, pos) + .25 * np.exp(-(s_ / .012) ** 2) * (n_ < 0))[:, None]; c_ = c_ * (1 - pk) + c_ * np.array([1.04, .82, .84]) * pk; print('手', s, len(X), len(Fh), 'tip', tip, 'normal', nrm_, 'ax', ax)
    NP.append(X2); NN.append(normals(X2, Fh)); NC_.append(c_); NR.append(np.repeat(rb[None], len(X), 0).astype(R.dtype)); NF.append(Fh + off_); off_ += len(X)
P, N, C, R = np.concatenate(NP), np.concatenate(NN), np.concatenate(NC_), np.concatenate(NR); F = np.concatenate([F[keep], *NF])
ny = JJ['neck01'][1]; arm = np.minimum(np.linalg.norm(P - JJ['lowerarm01.L'], axis=1), np.linalg.norm(P - JJ['lowerarm01.R'], axis=1)); hid = (P[:, 1] < 1.262) & (P[:, 1] > .50) & (np.abs(P[:, 0]) < .172) & ~((P[:, 1] < 1.05) & (np.abs(P[:, 0]) > .150))
BNM = [b['n'] for b in J['bones']]; aw = weights(P)[:, [i for i, n in enumerate(BNM) if n.split('.')[0] in ('elbow', 'wrist', 'hand', 'fingers')]].sum(1); hid &= aw < .25; print('骨', BNM, '腕', (aw > .25).sum())
# 口もとをほんの少し微笑ませる（口角を上げ、頬を持ち上げる）
_e = np.array([e['c'] for e in J['eyes']]); _c = srgb(C); _l = (_c[:, 0] - _c[:, 1] > .20) & (np.abs(P[:, 0]) < .035) & (P[:, 1] < _e[0, 1] - .045) & (P[:, 1] > _e[0, 1] - .085) & (P[:, 2] > .13); _x = np.percentile(np.abs(P[_l, 0]), 98); _k = _l & (np.abs(P[:, 0]) > _x * .92); cn = P[_k].mean(0) * [0, 1, 1]; print('口角', _x, cn, _e[0])
for sx in (-1, 1): d_ = P - np.array([sx * _x, cn[1], cn[2]]); g_ = np.exp(-(d_[:, 0] ** 2 / .010 ** 2 + d_[:, 1] ** 2 / .010 ** 2 + d_[:, 2] ** 2 / .02 ** 2)); d2 = P - np.array([sx * _x * 1.45, cn[1] + .020, cn[2]]); g2 = np.exp(-((d2 ** 2).sum(1)) / .015 ** 2); P = P + g_[:, None] * np.array([sx * .0022, .0042, -.0008]) + g2[:, None] * np.array([sx * .0006, .0014, .0012])
F = F[~hid[F].all(1)]; hr = np.concatenate([L('hair0_P')[L('hair0_O')[:-1]][:, :3], L('hair2_P')[L('hair2_O')[:-1]][:, :3]]); hd = cKDTree(hr).query(P)[0]; dens = np.array([len(x) for x in cKDTree(hr).query_ball_point(P, .010, workers=-1)]); scalp = ss(3, 40, dens) * (P[:, 1] > 1.40)
face = (P[:, 1] > 1.36) & (P[:, 2] > .045); eyes = np.array([e['c'] for e in J['eyes']]); ER = J['eyeR']; de = np.min(np.linalg.norm(P[:, None] - eyes[None], axis=2), 1)
Cs = srgb(C); Cs = Cs * (1 - scalp[:, None]) + srgb(np.array([.150, .080, .036]))[None] * scalp[:, None]
fv = face[F].any(1); Fa, e1 = simp(P, F[fv], 15000, .0025, np.c_[N * .5, Cs], [.35] * 3 + [.55] * 3, lock=np.isin(np.arange(len(P)), np.intersect1d(F[fv], F[~fv])).astype('u1')); Fb, e2 = simp(P, F[~fv], 15000, .01, np.c_[N * .5, Cs], [.35] * 3 + [.3] * 3, lock=np.isin(np.arange(len(P)), np.intersect1d(F[fv], F[~fv])).astype('u1')); print('誤差', e1, e2)
FF = np.concatenate([Fa, Fb]); FF, P, N, Cs, R, scalp, de = compact(FF, P, N, Cs, R, scalp, de)
lid = np.zeros(len(P))
for e in eyes: v = P - e; el = np.degrees(np.arctan2(v[:, 1], v[:, 2])); d = np.linalg.norm(v, axis=1); lid = np.maximum(lid, ss(2, 14, el) * ss(78, 40, el) * ss(ER * 2.15, ER * 1.45, d) * ss(ER * 1.42, ER * .75, np.abs(v[:, 0])) * (v[:, 2] > 0))
# 遮り：首・耳の裏・脇
lab = np.c_[Cs]; lip = ss(.10, .22, Cs[:, 0] - Cs[:, 1]) * (np.abs(P[:, 0]) < .035) * (P[:, 1] < eyes[0, 1] - .045) * (P[:, 1] > eyes[0, 1] - .085) * (P[:, 2] > .13)
sW = weights(P); BN0 = [b['n'].split('.')[0] for b in J['bones']]; armb = np.array([n in ('shoulder', 'elbow', 'wrist') for n in BN0])
for s_ in 'LR':  # 手首から先は太ももに近くても、その側の腕の骨だけに付ける
    e, w0 = JJ[f'lowerarm01.{s_}'], JJ[f'wrist.{s_}']; Ln = np.linalg.norm(w0 - e); u = (w0 - e) / Ln; t = (P - e) @ u / Ln; d = np.linalg.norm(P - e - ((P - e) @ u)[:, None] * u, axis=1); m = (t > .12) & (d < np.where(t < 1.0, .078, .17)) & (np.abs(P[:, 0]) > .1) & (sW[:, armb].sum(1) > 0) | ((t > .9) & (d < .17) & (np.abs(P[:, 0]) > .125) & (P[:, 1] > w0[1] - .22)); m &= np.sign(P[:, 0]) == np.sign(w0[0]); own = np.array([b['n'].endswith('.' + s_) for b in J['bones']]) & armb; W1 = sW[m] * own; z0 = W1.sum(1) < .05; W1[z0] = 0; W1[np.ix_(z0, [[b['n'] for b in J['bones']].index(f'wrist.{s_}')])] = 1; print('腕だけに付け直した点', s_, m.sum(), 'うち他の骨だけだった点', z0.sum()); sW[m] = W1 / W1.sum(1, keepdims=True)
put('skin', P, N, FF, Cs, np.c_[lid, lip, scalp, np.clip(R[:, 1], 0, 1)], sW)
# ---------------- 衣装の等値面（原版 dress.py の胴着・肩掛け・靴を基本姿勢で作り直す）
Pz, Nz = Y(bP[used]), Y(bN[used]); Jz = {k: Y(v) for k, v in JJ.items()}
def sdf(lo, hi, h, smooth=0.):
    n = np.ceil((hi - lo) / h).astype(int) + 1; G = np.stack(np.meshgrid(*[lo[i] + np.arange(n[i]) * h for i in range(3)], indexing='ij'), -1); d, i = cKDTree(Pz).query(G.reshape(-1, 3), k=4, workers=-1); q = G.reshape(-1, 3)[:, None] - Pz[i]; s = np.einsum('kij,kij->ki', q, Nz[i]).mean(1); e = d[:, 0] * np.sign(s); near = np.abs(e) < .012; e[near] = np.clip(s[near], -.02, .02); e = e.reshape(n); return (nd.gaussian_filter(e, smooth / h) if smooth else e), G
def seg(P, a, b): d = b - a; t = np.clip((P - a) @ d / (d @ d), 0, 1); return np.linalg.norm(P - a - t[..., None] * d, axis=-1), t
def iso(f, lo, h, blur=.6): V, Fc, _, _ = marching_cubes(nd.gaussian_filter(f, blur).astype('f4'), 0., spacing=(h,) * 3); return V + lo, Fc[:, ::-1]
h = .0042; lo, hi = np.array([-.27, -.22, .86]), np.array([.27, .20, 1.36]); E, G = sdf(lo, hi, h, .007); am = np.full(G.shape[:3], 9.); tt = np.zeros(G.shape[:3])
for s in 'LR':
    a, e, w0 = Jz[f'upperarm01.{s}'], Jz[f'lowerarm01.{s}'], Jz[f'wrist.{s}']; d1, t1 = seg(G, a, e); d2, _ = seg(G, e, w0); m1 = d1 < am; am = np.where(m1, d1, am); tt = np.where(m1, t1, tt); d3, _ = seg(G, w0, w0 + (w0 - e)); far = np.abs(G[..., 0]) > .135; E = np.where((np.minimum(d2, d3) < np.minimum(d1, .11) * .80) & far, 1., E)
neck = Jz['neck01']; rn = np.hypot(G[..., 0] - neck[0], (G[..., 1] - neck[1] + .004) * .95); z = G[..., 2]; WZ = .985; onarm = (am < .075) & (np.abs(G[..., 0]) > .118) & (tt > .02); cut = np.where(onarm, (tt - .44) * .28, -.12)
top = z.max(); bod = np.maximum.reduce([E - .0095, cut, WZ - .022 - z, np.where(z > 1.17, .074 - rn, -.12), z - 1.315]); yoke = np.maximum.reduce([E - .0160, np.abs(rn - .110) - .046, 1.15 - z, z - 1.305, np.where(onarm, (tt - .25) * .28, -.12)])
def even(W, F, n=9):  # 腕と胴の境の重みを網に沿ってならし、腕を上げた時の伸びを広く分け合う
    a, b = np.r_[F[:, 0], F[:, 1], F[:, 2]], np.r_[F[:, 1], F[:, 2], F[:, 0]]; A = coo_matrix((np.ones(len(a) * 2), (np.r_[a, b], np.r_[b, a])), shape=(len(W),) * 2).tocsr(); A.data[:] = 1; d = np.maximum(np.asarray(A.sum(1)).ravel(), 1)[:, None]
    for _ in range(n): W = .4 * W + .6 * (A @ W) / d
    return W / W.sum(1, keepdims=True)
def dress(k, f, target, mat, lo=lo, h=h, W=None, err=.004):
    V, Fc = iso(f, lo, h); Fs, e = simp(V, Fc, target, err, normals(V, Fc) * .5, [.4] * 3); Fs, V = compact(Fs, V); P = Yi(V); N = normals(P, Fs); W = even(weights(P, 6), Fs) if W is None else W(P); put(k, P, N, Fs, np.zeros((len(P), 3)) + mat / 16, np.c_[np.ones(len(P)), np.zeros((len(P), 3))], W); return P, N, Fs
dress('bodice', bod, 5200, 1); YP = dress('yoke', yoke, 5200, 2, err=.002)[0]
# ---------------- 腰の輪（スカートの付け根）と、上腕の袖口の輪
def ring(zt, pts, n=64): c = pts.mean(0); a = np.arctan2(pts[:, 0] - c[0], pts[:, 2] - c[2]); r = np.hypot(pts[:, 0] - c[0], pts[:, 2] - c[2]); t = np.arange(n) / n * 2 * np.pi; R_ = np.array([np.max(r[np.abs(np.angle(np.exp(1j * (a - x)))) < .16]) for x in t]); [R_.__setitem__(slice(None), (np.roll(R_, 1) + 2 * R_ + np.roll(R_, -1)) / 4) for _ in range(6)]; return c, R_
q = Yi(iso(np.maximum.reduce([E - .0095, WZ - .022 - z, z - 1.05, np.abs(G[..., 0]) - .165]), lo, h)[0]); q = q[np.abs(q[:, 1] - WZ) < .010]; wc, wr = ring(WZ, q); wc[1] = WZ
# 腰の輪は胴だけから測る（下げた腕が高さを横切るので、腕の骨に付く点は除く）
_b = bP[used]; _k = (np.abs(_b[:, 1] - WZ) < .014) & (np.abs(_b[:, 0]) < .150) & (aW_[used] < .12); wc, wr = ring(WZ, _b[_k]); wc[1] = WZ; wr = wr + .0115; print('胴の点', _k.sum()); print('腰', wc, wr.min(), wr.max())
l3, h3 = np.array([-.26, -.36, -.02]), np.array([.26, .14, .16]); E, G = sdf(l3, h3, .0045, .008); foot = np.array([JJ['foot.L'], JJ['foot.R']]); dress('shoe', np.maximum(E - .0065, G[..., 2] - .082 - .030 * np.cos(np.arctan2(G[..., 1], .1))), 2200, 3, lo=l3, h=.0045)
# ---------------- ティアラ：地金・宝石・真珠をひとつに。髪飾りの金具として頭の骨へ
TP, TF, TN, TM = [], [], [], []; o = 0
def ball(c, r, a=8, b=6): th = np.linspace(0, np.pi, b); ph = np.arange(a) / a * 2 * np.pi; V = np.stack([np.sin(th)[:, None] * np.cos(ph), np.cos(th)[:, None] * np.ones(a), np.sin(th)[:, None] * np.sin(ph)], -1).reshape(-1, 3); i, j = np.meshgrid(np.arange(b - 1), np.arange(a), indexing='ij'); q = np.stack([i * a + j, i * a + (j + 1) % a, (i + 1) * a + (j + 1) % a, (i + 1) * a + j], -1).reshape(-1, 4); F = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); return c + V * r, F, V
for p in J['parts']:
    if p['mat'] == 'silver': V, F_ = L(p['name'] + '_P').astype('f8'), L(p['name'] + '_F').astype('i8'); u, inv = np.unique(V.round(6), axis=0, return_inverse=True); F_ = inv.ravel()[F_]; F_ = F_[(F_[:, 0] != F_[:, 1]) & (F_[:, 1] != F_[:, 2]) & (F_[:, 0] != F_[:, 2])]; Fs, _ = simp(u, F_, max(24, int(len(F_) * .30)), .02); Fs, u = compact(Fs, u); TP.append(u); TN.append(normals(u, Fs)); TF.append(Fs + o); TM.append(np.full(len(u), 4)); o += len(u)
    elif p['mat'] == 'crystal': V, F_ = L(p['name'] + '_P').astype('f8'), L(p['name'] + '_F').astype('i8'); q = V[F_].reshape(-1, 3); fn = unit(np.cross(q[1::3] - q[0::3], q[2::3] - q[0::3])); TP.append(q); TN.append(np.repeat(fn, 3, 0)); TF.append(np.arange(len(q)).reshape(-1, 3) + o); TM.append(np.full(len(q), 5)); o += len(q)
    elif p['mat'] == 'pearl':
        for c in L(p['name'] + '_P'):
            if c[3] < .0004: continue
            V, F_, n_ = ball(c[:3], c[3]); TP.append(V); TN.append(n_); TF.append(F_ + o); TM.append(np.full(len(V), 6)); o += len(V)
# 腕輪・帯留めの三日月
def tube(pts, r, m=6, closed=True):
    pts = np.asarray(pts); n = len(pts); T = unit(np.roll(pts, -1, 0) - np.roll(pts, 1, 0)); up = np.array([0, 1., .001]); A = unit(np.cross(T, up)); B = np.cross(T, A); th = np.arange(m) / m * 2 * np.pi; V = (pts[:, None] + r * (np.cos(th)[None, :, None] * A[:, None] + np.sin(th)[None, :, None] * B[:, None])).reshape(-1, 3); i, j = np.meshgrid(np.arange(n if closed else n - 1), np.arange(m), indexing='ij'); q = np.stack([i * m + j, i * m + (j + 1) % m, ((i + 1) % n) * m + (j + 1) % m, ((i + 1) % n) * m + j], -1).reshape(-1, 4); return V, np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
hW = np.zeros(20); hW[5] = 1; tW = [np.tile(hW, (o, 1))]
def add(V, F_, m, W): global o; n_ = normals(V, F_); c = V.mean(0); TP.append(V); TN.append(n_); TF.append(F_ + o); TM.append(np.full(len(V), m)); tW.append(W); o += len(V)
for s in 'LR':
    e, w0 = JJ[f'lowerarm01.{s}'], JJ[f'wrist.{s}']; u = unit(w0 - e); a1 = unit(np.cross(u, [0, 0, 1.])); a2 = np.cross(u, a1); k = [b['n'] for b in J['bones']].index(f'elbow.{s}'); W_ = np.zeros(20); W_[k] = .75; W_[k + 1] = .25
    for q_, rr in ((-.020, .0275), (-.008, .0285), (.004, .0275)): V, F_ = tube([w0 + u * q_ + rr * (math.cos(t) * a1 * .90 + math.sin(t) * a2 * 1.10) for t in np.arange(20) / 20 * 2 * np.pi], .0020, 5); add(V, F_, 4, np.tile(W_, (len(V), 1)))
wth = np.arange(64) / 64 * 2 * np.pi; pt = lambda k, dy, off: wc + np.array([math.sin(wth[k]) * (wr[k] + off), dy, math.cos(wth[k]) * (wr[k] + off)])
for dy, r, m, off in ((.004, .0155, 7, .004), (.022, .0040, 4, .012), (-.014, .0040, 4, .012)): V, F_ = tube([pt(k, dy, off) for k in range(0, 64, 2)], r, 7); add(V, F_, m, np.tile(np.eye(20)[1] * .6 + np.eye(20)[0] * .4, (len(V), 1)))
# 襟ぐりの縁飾り：肩飾りの内側の縁をなぞる、二本撚りの金の紐
nk = JJ['neck01']; na = np.arctan2(YP[:, 0] - nk[0], YP[:, 2] - nk[2]); nr = np.hypot(YP[:, 0] - nk[0], YP[:, 2] - nk[2]); NA = np.arange(72) / 72 * 2 * np.pi; nR, nY = [], []
for t in NA:
    j = np.nonzero(np.abs(np.angle(np.exp(1j * (na - t)))) < .13)[0]
    if len(j) < 6: nR.append(np.nan); nY.append(np.nan); continue
    j = j[np.argsort(nr[j])[:6]]; nR.append(np.median(nr[j])); nY.append(YP[j, 1].max())
nR, nY = np.array(nR), np.array(nY); ok = ~np.isnan(nR); nR, nY = [np.interp(np.arange(72), np.nonzero(ok)[0], v[ok], period=72) for v in (nR, nY)]
for _ in range(10): nR = (np.roll(nR, 1) + 2 * nR + np.roll(nR, -1)) / 4; nY = (np.roll(nY, 1) + 2 * nY + np.roll(nY, -1)) / 4
print('襟', ok.sum(), nR.min(), nR.max(), nY.min(), nY.max()); TT = np.arange(216) / 216 * 2 * np.pi; cR, cY = np.interp(TT, np.r_[NA, 2 * np.pi], np.r_[nR, nR[0]]), np.interp(TT, np.r_[NA, 2 * np.pi], np.r_[nY, nY[0]])
yk = parts['yoke']; yp = yk['P'].astype('f8'); r_ = np.hypot(yp[:, 0] - nk[0], yp[:, 2] - nk[2]); ta = np.arctan2(yp[:, 0] - nk[0], yp[:, 2] - nk[2]) % (2 * np.pi); rc, yc = np.interp(ta, TT, cR), np.interp(ta, TT, cY); m_ = r_ < rc + .012; rr = np.where(m_, np.maximum(r_, rc + .0015), r_); yk['P'] = np.stack([nk[0] + np.sin(ta) * rr, np.where(m_, np.minimum(yp[:, 1], yc - .001), yp[:, 1]), nk[2] + np.cos(ta) * rr], 1).astype('f4')  # 縁のぎざぎざを紐の下へ収める
for ph in (0, np.pi): a_ = TT * 27 + ph; q_ = np.stack([nk[0] + np.sin(TT) * (cR + .0008 + .0030 * np.cos(a_)), cY - .0010 + .0030 * np.sin(a_), nk[2] + np.cos(TT) * (cR + .0008 + .0030 * np.cos(a_))], 1); V, F_ = tube(q_, .0040, 6); add(V, F_, 4, weights(V, 6))
f0 = pt(0, .004, .022); a = np.linspace(.62, 2 * np.pi - .62, 22); w = np.sin(np.linspace(0, np.pi, 22)) * .0085 + .0012; V = []; 
for i, t in enumerate(a): c = f0 + np.array([math.sin(t) * .024, math.cos(t) * .024, 0]); d = np.array([math.sin(t), math.cos(t), 0]); V += [c + d * w[i], c + [0, 0, .006], c - d * w[i], c - [0, 0, .003]]
i, j = np.meshgrid(np.arange(21), np.arange(4), indexing='ij'); q = np.stack([i * 4 + j, i * 4 + (j + 1) % 4, (i + 1) * 4 + (j + 1) % 4, (i + 1) * 4 + j], -1).reshape(-1, 4); add(np.array(V), np.concatenate([q[:, [0, 2, 1]], q[:, [0, 3, 2]]]), 4, np.tile(np.eye(20)[1] * .6 + np.eye(20)[0] * .4, (len(V), 1)))
TP, TN, TF, TM = np.concatenate(TP), np.concatenate(TN), np.concatenate(TF), np.concatenate(TM); put('jewel', TP, TN, TF, np.repeat(TM[:, None] / 16, 3, 1), np.ones((len(TP), 4)), np.concatenate(tW))
# ---------------- 髪：36000本から束の代表を選ぶ。編み込みは3本の撚りの芯
rng = np.random.default_rng(6); O = L('hair0_O').astype('i8'); HP = L('hair0_P'); HC = L('hair0_C'); n = len(O) - 1; ln = np.diff(O); cand = np.nonzero(ln > 26)[0]; r0 = HP[O[:-1]][:, :3]
NC, M = 3000, 18; pick = rng.choice(cand, 1400, replace=False).tolist(); dm = cKDTree(r0[pick]).query(r0[cand])[0]
while len(pick) < NC: k = int(np.argmax(dm * (.6 + .4 * rng.random(len(cand))))); pick.append(int(cand[k])); dm = np.minimum(dm, np.linalg.norm(r0[cand] - r0[cand[k]], axis=1))
def res(p, m, g=1.1): d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; u = np.linspace(0, 1, m) ** g * d[-1]; return np.stack([np.interp(u, d, p[:, k]) for k in range(3)], 1)
H = np.stack([res(HP[O[k]:O[k + 1], :3].astype('f8'), M) for k in pick]); HA = HC[pick, 3]; print('髪', H.shape, H.min((0, 1)), H.max((0, 1)))
O1 = L('hair1_O').astype('i8'); B1 = L('hair1_P')[:, :3]; m1 = int(np.diff(O1)[0]); B1 = B1.reshape(-1, m1, 3); nb = len(B1) // 6; braid = np.stack([res(B1[k * nb:(k + 1) * nb].mean(0).astype('f8'), 64, 1.) for k in range(6)]); spread = np.stack([np.linalg.norm(B1[k * nb:(k + 1) * nb] - B1[k * nb:(k + 1) * nb].mean(0), axis=2).mean() for k in range(6)]); print('編み', braid.shape, spread)
def strands(n_, m, g=1., frac=1.): O_ = L(n_ + '_O').astype('i8'); P_ = L(n_ + '_P'); k = np.arange(len(O_) - 1); k = k[rng.random(len(k)) < frac]; k = k[np.diff(O_)[k] > 2]; return np.stack([res(P_[O_[i]:O_[i + 1], :3].astype('f8'), m, g) for i in k])
brow, lash = strands('lash2', 4, 1., .55), strands('lash3', 6); print('眉', brow.shape, 'まつ毛', lash.shape)
# ---------------- 量子化して1つに
body = bytearray(); meta = dict(bones=[b['n'] for b in J['bones']], parent=[b['p'] for b in J['bones']], rest={b['n']: np.round(b['h'], 5).tolist() for b in J['bones']}, eyes=[np.round(e['c'], 5).tolist() for e in J['eyes']], eyeR=ER, waist=dict(c=np.round(wc, 5).tolist(), r=np.round(wr, 5).tolist()), J={k: np.round(v, 5).tolist() for k, v in JJ.items()}, meshes={}, strands={})
def blob(a):
    a = np.ascontiguousarray(a); 
    while len(body) % 4: body.append(0)
    o_ = len(body); body.extend(a.tobytes()); return dict(o=o_, n=int(a.size), t={'i2': 'Int16Array', 'u2': 'Uint16Array', 'u4': 'Uint32Array', 'u1': 'Uint8Array', 'i1': 'Int8Array'}[a.dtype.str[1:]])
def octe(n_): n_ = n_ / np.abs(n_).sum(1, keepdims=True); xy = n_[:, :2].copy(); k = n_[:, 2] < 0; xy[k] = (1 - np.abs(n_[k][:, [1, 0]])) * np.where(n_[k][:, :2] >= 0, 1, -1); return np.round(xy * 32767).astype('i2')
for k, p in parts.items():
    F_ = np.ascontiguousarray(p['F'].reshape(-1), 'u4'); o_ = mo.cache(F_, len(p['P'])); order = mo.fetch_order(o_); rm = np.zeros(len(p['P']), 'i8'); rm[order] = np.arange(len(order)); F_ = rm[o_]; lo_, hi_ = p['P'].min(0), p['P'].max(0); c = (lo_ + hi_) / 2; hs = float((hi_ - lo_).max() / 2 * 1.0001); w8 = np.round(p['bw'][order] * 255).astype('i4'); w8[:, 0] += 255 - w8.sum(1)
    meta['meshes'][k] = dict(n=len(order), c=np.round(c, 6).tolist(), h=hs, p=blob(np.round((p['P'][order] - c) / hs * 32767).astype('i2')), nn=blob(octe(p['N'][order])), col=blob(np.round(np.c_[p['C'][order], p['A'][order][:, :1]] * 255).astype('u1')), a=blob(np.round(np.c_[p['A'][order][:, 1:], np.zeros(len(order))] * 255).astype('u1')), bi=blob(p['bi'][order]), bw=blob(w8.astype('u1')), i=blob(F_.astype('u2' if len(order) < 65536 else 'u4')))
for k, s, a in (('hair', H, HA), ('braid', braid, np.arange(6) / 6), ('brow', brow, rng.random(len(brow))), ('lash', lash, rng.random(len(lash)))):
    lo_, hi_ = s.min((0, 1)), s.max((0, 1)); c = (lo_ + hi_) / 2; hs = float((hi_ - lo_).max() / 2 * 1.0001); meta['strands'][k] = dict(n=len(s), m=s.shape[1], c=np.round(c, 6).tolist(), h=hs, p=blob(np.round((s - c) / hs * 32767).astype('i2')), a=blob(np.round(np.clip(a, 0, 1) * 255).astype('u1')))
js = json.dumps(meta, separators=(',', ':')).encode(); js += b' ' * (-(len(js) + 8) % 4); raw = b'B5P1' + np.uint32(len(js)).tobytes() + js + bytes(body); os.makedirs(OUT, exist_ok=True); open(f'{OUT}/princess.bin', 'wb').write(raw); print('princess.bin %.2f MB（縮めて %.2f MB）' % (len(raw) / 1e6, len(zlib.compress(raw, 9)) / 1e6))
np.savez(f'{D}/../rest_debug.npz', **{f'{k}_{q}': p[q] for k, p in parts.items() for q in ('P', 'N', 'F', 'C')}, hair=H, braid=braid)

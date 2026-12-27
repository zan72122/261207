"""焼いた光と形を1つの HTML に詰める。画像ファイルは使わず、数値の列をそのまま差分＋deflate で入れる。
pack.py <scene名> [出力html]"""
import pickle, zlib, base64, struct
from kit import *
from light import light, EXPOSURE, SUN_DIR
import scipy.ndimage as nd, scipy.sparse as sp
NSET = 7
from concurrent.futures import ThreadPoolExecutor
LEVEL = int(os.environ.get('Z', 9)); _ex = ThreadPoolExecutor(4)
class Bin:
    def __init__(s): s.b = []; s.o = 0; s.idx = {}; s.q = []
    def add(s, name, arr, **meta):
        raw = np.ascontiguousarray(arr).tobytes(); s.q.append((name, len(raw), _ex.submit(zlib.compress, raw, LEVEL)))
    def done(s):
        for name, r, f in s.q: z = f.result(); s.idx[name] = dict(o=s.o, n=len(z), raw=r); s.b.append(z); s.o += len(z)
def planes(a):  # 16bit 列 → 上位・下位バイトを分けて並べる（deflate が効く）
    a = a.astype(np.uint16); return np.concatenate([(a & 255).astype(np.uint8).ravel(), (a >> 8).astype(np.uint8).ravel()])
def delta(q, axis=-1): d = np.diff(q.astype(np.int32), axis=axis, prepend=0).astype(np.int16).astype(np.int32); return ((d << 1) ^ (d >> 31)).astype(np.uint16)  # ジグザグ符号
def enc_light(H, step):
    """H(...,3) → 明るさは対数で刻み step、色味は 2 成分。(Y,Cr,Cb) の整数"""
    H = np.maximum(H, 1e-5); Y = H @ [.2126, .7152, .0722]; q = np.round(np.log2(Y / 2 ** -10).clip(0, 16) / step); r = H[..., 0] / (3 * Y); b = H[..., 2] / (6 * Y); return np.stack([q, np.round(np.clip(r, 0, 1.6) * 640), np.round(np.clip(b, 0, 2.5) * 400)], -1).astype(np.int32)
def ratio(e, ref, k):
    """補助の組 e を基準の組 ref（刻み k 倍細かい）との差で書く。ref=0（使わない所）は 0"""
    d = np.stack([e[..., 0] - np.round(ref[..., 0] * k).astype(np.int32), np.round((e[..., 1] - ref[..., 1]) / 5).astype(np.int32), np.round((e[..., 2] - ref[..., 2]) / 5).astype(np.int32)], -1); return np.where((ref[..., :1] == 0) & (ref[..., 1:2] == 0), 0, d)
# 光を分け合う細かさ（網の座標での升目）。小さい葉・花びら・柱頭などは、近くて同じ向きの頂点どうしで 1 つの光を使う
LH = dict(leaf=.45, oleaf=.45, bleaf=.45, hleaf=.45, rose0=.30, rose1=.32, rose2=.36, brose0=.15, brose1=.16, hrose=.15, fallen=.5, petalfall=.5, capital=.042, baluster=.06, dentil=.05, cane=.05, trellis=.07, tassel=.03, rod=.06, drops=2., stream=.05, orange=.7, hememb_lf=.016, emb_lf=.007, hememb_st=.02, emb_st=.01, piping=.012, goldwire=.007, brows=.005, lashes=.004, hememb_pl=.9, emb_pl=.9, neckpearl=.9, crownpearl=.9, ruby=.35, stems=.012, wrap=.012)
def groups(m):
    V, N = m['V'], m['N']; h = LH[m['name']]; q = np.floor((V - V.min(0)) / h).astype(np.int64); a = np.abs(N); ax = a.argmax(1); d = ax * 2 + (N[np.arange(len(N)), ax] > 0); key = ((q[:, 0] * 4096 + q[:, 1]) * 4096 + q[:, 2]) * 8 + d; _, f, inv = np.unique(key, return_index=True, return_inverse=True); o = np.argsort(np.argsort(f)); g = o[inv.reshape(-1)]; return g, int(g.max()) + 1
def smooth_lm(L, mask, it=2, ks=(.08, .07, .055, .035)):
    """粒だけを均す：隣との差が小さい所だけ混ぜる（区画の外へは出ない）"""
    w = mask.astype('f4')
    for step, k in list(zip((1, 2, 3, 1), ks))[:it]:
        acc = L.copy(); tw = np.ones(L.shape[:2], 'f4'); lum = L[..., 1]
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)):
            S = np.roll(L, (dy * step, dx * step), (0, 1)); m = np.roll(w, (dy * step, dx * step), (0, 1)); m = m * np.roll(w, (dy, dx), (0, 1)); g = np.exp(-(np.abs(S[..., 1] - lum) / (k * (lum + .02))) ** 2) * m * (.8 if dx * dy == 0 else .55); acc += S * g[..., None]; tw += g
        L = np.where(mask[..., None], acc / tw[..., None], L)
    return L
def fill(L, mask, n=2):
    m = mask.copy()
    for _ in range(n):
        acc = np.zeros_like(L); c = np.zeros(m.shape, 'f4')
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): q = np.roll(m, (dy, dx), (0, 1)); acc += np.roll(L, (dy, dx), (0, 1)) * q[..., None]; c += q
        t = ~m & (c > 0); L[t] = acc[t] / c[t][:, None]; m |= t
    return L
def octa(N):
    N = norm(N); N[~np.isfinite(N).all(1) | (np.abs(N).sum(1) < .5)] = [0, 1, 0]; n = N / np.abs(N).sum(1, keepdims=True); xy = np.where(n[:, 2:3] < 0, (1 - np.abs(n[:, [1, 0]])) * np.where(n[:, :2] >= 0, 1, -1), n[:, :2]); return np.round(xy * 32000).astype(np.int16)
def quat(R):
    """(k,3,3) → (k,4) xyzw"""
    from scipy.spatial.transform import Rotation; return Rotation.from_matrix(R).as_quat()
def half(a): return np.asarray(a, 'f2').view(np.uint16)
def main(name, out):
    d = f'{BUILD}/{name}'; Sc = pickle.load(open(d + '/scene.pkl', 'rb')); A = Sc['atlas']; ms = Sc['meshes']; B = Bin(); o = d + '/bake'
    # ---- 光の地図
    L = np.fromfile(o + '/lm.f32', 'f4').reshape(A, A, NSET, 3); bad = np.fromfile(o + '/lm_bad.f32', 'f4').reshape(A, A); mask = bad < .55; used = L[..., 4, 1] + bad < 1e9; inch = (L[..., 0, :].sum(-1) + L[..., 4, :].sum(-1) > 0) | (bad < 1); rows = int(np.nonzero(inch.any(1))[0].max()) + 2; Ah = min(A, (rows + 63) // 64 * 64); print('atlas rows', rows, '→', Ah, 'invalid texels %.2f%%' % (100 * (inch & ~mask).sum() / inch.sum()))
    # 使える点から、使えない点（壁に埋まった所）を埋める
    Lf = {}
    for s in range(NSET): X = L[..., s, :].copy(); X[~mask] = 0; X = fill(X, mask, 5); X = smooth_lm(X, mask | inch, 4); Lf[s] = X[:Ah]
    print('irradiance p50/p99/max', np.percentile(Lf[4][mask[:Ah]], [50, 99, 100]))
    for s in [4] + [k for k in range(NSET) if k != 4]:
        if s == 4: e = enc_light(Lf[s], .008); e[~(inch[:Ah])] = 0; E4 = (e.reshape(Ah // 2, 2, A // 2, 2, 3).sum((1, 3)) + 2) >> 2
        else: m = (inch[:Ah] * 1.)[..., None]; r = lambda x: x.reshape(Ah // 2, 2, A // 2, 2, -1).sum((1, 3)); X = r(Lf[s] * m) / np.maximum(r(m), 1e-6); X = fill(X.copy(), r(m)[..., 0] > 0, 1); e = ratio(enc_light(X, .04), E4, .2)
        for c, nm in enumerate('YRB'): B.add(f'lm{s}{nm}', planes(delta(e[..., c], 1)))
    sun = np.fromfile(o + '/sun.u8', np.uint8).reshape(A * 2, A * 2)[:Ah * 2]; B.add('sun', sun)
    # ---- 頂点の光
    VL = np.fromfile(o + '/vtx.f32', 'f4').reshape(-1, NSET, 3); VS = np.fromfile(o + '/vtx_sun.f32', 'f4'); VB = np.fromfile(o + '/vtx_bad.f32', 'f4'); nl = len(VS); info = {l.split()[0]: [int(x) for x in l.split()[1:]] for l in open(o + '/vtx.txt')}
    # 埋まった頂点はつながった隣から埋める
    for m in ms:
        if m['kind'] != 'vtx': continue
        b, n, two = info[m['name']]; k = len(m['inst']) if m['inst'] is not None else 1; nv = len(m['V']); I = m['I']; E = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); E = np.concatenate([E, E[:, ::-1]])
        Ad = sp.csr_matrix((np.ones(len(E), 'f4'), (E[:, 0], E[:, 1])), (nv, nv)); Ad.data[:] = 1; dg = lambda X: (Ad @ X.transpose(1, 0, 2).reshape(nv, -1)).reshape(nv, k, -1).transpose(1, 0, 2)
        for side in range(two + 1):
            X = VL[b + side * n:b + side * n + n].reshape(k, nv, NSET * 3).copy(); W = (VB[b + side * n:b + side * n + n].reshape(k, nv) < .5) * 1.
            if W.min() < 1:
                for _ in range(6):
                    bw = W == 0
                    if not bw.any(): break
                    acc = dg(X * W[..., None]); c = dg(W[..., None])[..., 0]; t = bw & (c > 0); X[t] = acc[t] / c[t][:, None]; W[t] = 1
            for _ in range(m['meta'].get('smooth', 0)):  # 肌：赤ほど深く広がる（表面での拡散）
                av = dg(X) / np.maximum(np.asarray(Ad.sum(1)).ravel(), 1)[None, :, None]; w = np.tile([.75, .40, .28], NSET); X = X * (1 - w) + av * w
            VL[b + side * n:b + side * n + n] = X.reshape(-1, NSET, 3)
            if m['meta'].get('smooth', 0):
                s = VS[b + side * n:b + side * n + n].reshape(k, nv)
                for _ in range(2): s = s * .5 + .5 * dg(s[..., None])[..., 0] / np.maximum(np.asarray(Ad.sum(1)).ravel(), 1)
                VS[b + side * n:b + side * n + n] = s.reshape(-1)
    # 鏡面用の箱：解いた要素の放射発散度を、中庭を囲む 5 枚の面に 16×12 で平均した物
    E = np.fromfile(o + '/elements.f32', 'f4').reshape(-1, 10); c, n, ar, Bv = E[:, :3], E[:, 3:6], E[:, 6], E[:, 7:]; F = np.zeros((12, 80, 4), 'f4')
    for f in range(5):
        if f < 4: ax = 0 if f < 2 else 2; sg = 1 if f % 2 else -1; h = 6. if ax == 0 else 7.2; k = (c[:, ax] * sg > h - .5) & (n[:, ax] * -sg > .25); u = c[:, 2] / 14.4 + .5 if ax == 0 else c[:, 0] / 12 + .5; v = c[:, 1] / 9
        else: k = (c[:, 1] < .05) & (n[:, 1] > .7); u, v = c[:, 0] / 12 + .5, c[:, 2] / 14.4 + .5
        k &= (u > 0) & (u < 1) & (v > 0) & (v < 1); H = np.histogram2d(v[k], u[k], (12, 16), ((0, 1), (0, 1)), weights=ar[k])[0]; G = np.stack([np.histogram2d(v[k], u[k], (12, 16), ((0, 1), (0, 1)), weights=ar[k] * Bv[k, q])[0] for q in range(3)], -1); G = fill(np.where(H[..., None] > 0, G / np.maximum(H, 1e-9)[..., None], 0).astype('f4'), H > 0, 6); F[:, f * 16:f * 16 + 16, :3] = G
    B.add('box', half(F))
    T = np.fromfile(o + '/texnode.u32', 'u4').reshape(A, A)[:Ah].astype(np.int64); T = np.where(T > 4e9, 0, T + 1); T[T > len(E)] = 0; d_ = np.diff(T, axis=1, prepend=0); z = ((d_ << 1) ^ (d_ >> 63)).astype(np.uint32); B.add('node', np.concatenate([((z >> s) & 255).astype(np.uint8).ravel() for s in (0, 8, 16)])); e = enc_light(Bv[:int(T.max())], .03)
    for c_, nm in enumerate('YRB'): B.add('el' + nm, planes(delta(e[:, c_], 0)))
    # 髪は毛の芯の点ごとに 1 つの光（管の周 3 点の平均、毛に沿って 2 点に 1 つ）
    LP, SP_, base = [], [], 0
    for m in ms:
        if m['kind'] != 'vtx': continue
        b, n, two = info[m['name']]; q = n * (two + 1); X, sv = VL[b:b + q], VS[b:b + q]
        if 'strands' in m['meta']:
            a_, c_, k_ = m['meta']['strands']; X = X.reshape(a_, c_, k_, NSET, 3); w = (VB[b:b + q].reshape(a_, c_, k_) < .5) + 1e-3; w *= (np.arange(3)[None] == np.arange(a_ * c_)[:, None] % 3).reshape(a_, c_, 3); X = (X * w[..., None, None]).sum(2) / w.sum(2)[..., None, None]; sv = (sv.reshape(a_, c_, k_) * w).sum(2) / w.sum(2)
            for _ in range(2): X = nd.convolve1d(X, [.25, .5, .25], axis=1, mode='nearest'); sv = nd.convolve1d(sv, [.25, .5, .25], axis=1, mode='nearest')
            X = X.reshape(a_, c_ // 2, 2, NSET, 3).mean(2).reshape(-1, NSET, 3); sv = sv.reshape(a_, c_ // 2, 2).mean(2).ravel()
        m['ln2'] = len(sv) if 'strands' in m['meta'] else n; m['nl'] = 0
        if m['name'] in LH:
            g, ng = groups(m); nv = len(m['V']); k = n // nv; w = (VB[b:b + q].reshape(two + 1, k, nv) < .5) + 1e-3; X = X.reshape(two + 1, k, nv, NSET * 3); G = sp.csr_matrix((np.ones(nv, 'f4'), (g, np.arange(nv))), (ng, nv)); f = lambda Y: (G @ Y.transpose(2, 0, 1, 3).reshape(nv, -1)).reshape(ng, two + 1, k, -1).transpose(1, 2, 0, 3); W_ = f(w[..., None]); X = (f(X * w[..., None]) / W_).reshape(-1, NSET, 3).astype('f4'); sv = (f((sv.reshape(two + 1, k, nv) * w)[..., None]) / W_).reshape(-1); m['g'] = g; m['nl'] = ng; m['ln2'] = ng * k
        m['lb2'] = base; base += len(sv); LP.append(X); SP_.append(sv)
    VL = np.concatenate(LP); VS = np.concatenate(SP_); nl = len(VS); print('頂点の光', nl)
    TW = 2048; vh = int(np.ceil(nl / TW)); pad = lambda x: np.concatenate([x, np.zeros((vh * TW - nl,) + x.shape[1:], x.dtype)])
    for s in [4] + [k for k in range(NSET) if k != 4]:
        if s == 4: e = R4 = enc_light(VL[:, s], .015)
        else: e = ratio(enc_light(VL[:, s], .06), R4, .25)
        for c, nm in enumerate('YRB'): B.add(f'vt{s}{nm}', planes(delta(pad(e)[:, c], 0)))
    B.add('vsun', pad(np.round(VS * 255).astype(np.uint8)))
    # ---- 形
    meshes = []
    for i, m in enumerate(ms):
        V, N, I = m['V'], m['N'], m['I']; lo, hi = V.min(0), V.max(0); ext = np.maximum(hi - lo, 1e-6); q = np.round((V - lo) / ext * 65535).astype(np.uint16); r = dict(name=m['name'], mat=m['mat'], kind=m['kind'], nv=len(V), ni=len(I) * 3, lo=lo.tolist(), ext=ext.tolist(), two=m['two'], tau=[float(x) for x in m['tau']], meta=m['meta'])
        if 'strands' in m['meta']:  # 毛：芯の点・太さ・色だけを持ち、管はブラウザーが組み立てる
            a_, c_, k_ = m['meta']['strands']; P = V.reshape(a_, c_, k_, 3); c0 = P.mean(2); rad = np.linalg.norm(P[:, :, 0] - c0, axis=-1); lo, hi = c0.min((0, 1)), c0.max((0, 1)); ext = hi - lo; q = np.round((c0 - lo) / ext * 65535).astype(np.uint16); r.update(lo=lo.tolist(), ext=ext.tolist(), rmax=float(rad.max()), lb=m['lb2'], ln=m['ln2'], nv=a_ * c_ * k_, ni=a_ * (c_ - 1) * k_ * 6)
            for j in range(3): B.add(f'h{i}{"xyz"[j]}', planes(delta(q[..., j], 1)))
            B.add(f'h{i}r', np.round(rad / rad.max() * 255).astype(np.uint8)); C = np.round(np.sqrt(np.clip(m['C'].reshape(a_, c_, k_, 3)[:, :, 0], 0, 1)) * 255).astype(np.int16); B.add(f'h{i}c', np.diff(C, axis=1, prepend=0).astype(np.uint8).transpose(2, 0, 1)); meshes.append(r); continue
        # 頂点の並べ替えはせず、差分で縮める
        B.add(f'p{i}', planes(delta(q.T, 1))); B.add(f'n{i}', planes(delta(octa(N).T, 1))); B.add(f'i{i}', delta32(I.ravel())); C = np.round(np.sqrt(np.clip(m['C'], 0, 1)) * 255).astype(np.uint8)
        if (C == C[0]).all(): r['col'] = m['C'][0].tolist()
        else: B.add(f'c{i}', (np.diff(C.astype(np.int16), axis=0, prepend=0).astype(np.uint8)).T)
        if m['kind'] == 'lm': B.add(f'u{i}', planes(delta(np.round(m['UV'] / A * 65535).astype(np.uint16).T, 1))); s0 = m['ST'].min(0); B.add(f's{i}', planes(delta(np.clip(np.round((m['ST'] - s0) * 1500), 0, 65535).astype(np.uint16).T, 1))); r['st'] = s0.tolist()
        else:
            r['lb'] = m['lb2']; r['ln'] = m['ln2']
            if m['nl']: r['nl'] = m['nl']; B.add(f'u{i}', planes(delta(np.stack([m['g'] & 65535, m['g'] >> 16]), 1)))
            if m.get('attr') is not None: a = np.asarray(m['attr'], float); a = np.concatenate([a, np.zeros((len(a), 4 - a.shape[1]))], 1); B.add(f'a{i}', half(a))
            if m['inst'] is not None:
                T = m['inst']; k = len(T); sc = np.linalg.norm(T[:, :3, :3], axis=1); Q = quat(T[:, :3, :3] / sc[:, None]); un = np.ptp(sc / sc[:, :1], axis=None) < 1e-3; r['un'] = bool(un); ic = m['icol'] if m['icol'] is not None else np.ones((k, 3)); r['k'] = k; B.add(f't{i}', np.concatenate([T[:, :3, 3], sc[:, :1], Q, ic, np.zeros((k, 1))] + ([] if un else [sc[:, 1:] / sc[:, :1], np.zeros((k, 2))]), 1).astype('f4'))
        meshes.append(r)
    B.done(); lt = {k: np.asarray(v, float).tolist() for k, v in Sc['light'].items()}
    meta = dict(atlas=[A, Ah], tw=TW, vh=vh, meshes=meshes, light=lt, exposure=EXPOSURE, stats=json.load(open(o + '/stats.json')), idx=B.idx); blob = b''.join(B.b); js = json.dumps(meta, separators=(',', ':'), ensure_ascii=False)
    sz = {}; [sz.__setitem__(k.rstrip('0123456789YRB') or k, sz.get(k.rstrip('0123456789YRB') or k, 0) + v['n']) for k, v in B.idx.items()]; print({k: round(v / 1e6, 2) for k, v in sz.items()}, 'total %.1f MB' % (len(blob) / 1e6))
    t = open(ROOT + '/view/index.html', encoding='utf8').read(); app = open(ROOT + '/view/app.js', encoding='utf8').read().replace('/*HER*/', open(ROOT + '/view/her.js', encoding='utf8').read()); t = t.replace('/*APP*/', app).replace('/*META*/', js.replace('</', '<\\/')).replace('/*DATA*/', base64.b85encode(blob).decode() if 0 else base64.b64encode(blob).decode()); os.makedirs(os.path.dirname(out), exist_ok=True); open(out, 'w', encoding='utf8').write(t); print(out, '%.1f MB' % (os.path.getsize(out) / 1e6))
def delta32(I):
    d = np.diff(I.astype(np.int64), prepend=0); z = ((d << 1) ^ (d >> 63)).astype(np.uint32); return np.concatenate([((z >> s) & 255).astype(np.uint8) for s in (0, 8, 16, 24)])
if __name__ == '__main__': n = sys.argv[1]; main(n, sys.argv[2] if len(sys.argv) > 2 else f'{BUILD}/{n}/index.html')

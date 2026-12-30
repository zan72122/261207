"""光の焼き込みと詰め込み。gather.py の原型を読み、空の見え方（AO）と灯りの当たり方を頂点と地面へ焼いて、ゲームの資材にする。
使い方: python bake.py <作業フォルダ> <出力 assets>   → town.bin, ground.bin, dune.bin, objs.json（件数の照合用）"""
import sys, os, json, pickle, ctypes as C, numpy as np, time, zlib
from scipy import ndimage as nd; from scipy.spatial import cKDTree; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..')); import mo; from packer import Pack, plane16, chan
OUT, DST = sys.argv[1:3]; L = C.CDLL(os.path.join(OUT, 'libbake.so')); fp = lambda a: a.ctypes.data_as(C.POINTER(C.c_float)); t0 = time.time(); log = lambda *a: print('%.0fs' % (time.time() - t0), *a, flush=True)
L.scene_new.restype = C.c_void_p; MATS = json.load(open(os.path.join(HERE, 'mats.json'))); MA = np.array(MATS); ZN = ['z0_shore', 'z1_town', 'z2_west', 'z3_east', 'z4_city', 'z5_farwest', 'z6_fareast']
f4 = lambda a: np.ascontiguousarray(a, 'f4')
class Scene:
    def __init__(s): s.h = L.scene_new(); s.V, s.F, s.n = [], [], 0
    def add(s, P, F): s.V.append(f4(P)); s.F.append((F + s.n).astype('u4')); s.n += len(P)
    def done(s): P, F = np.concatenate(s.V), np.ascontiguousarray(np.concatenate(s.F)); L.scene_add(C.c_void_p(s.h), fp(P), len(P), F.ctypes.data_as(C.POINTER(C.c_uint32)), len(F)); L.scene_done(C.c_void_p(s.h)); s.V = s.F = None; return len(F)
    def ao(s, P, N, k=40, d=4.): o = np.zeros(len(P), 'f4'); L.ao(C.c_void_p(s.h), fp(f4(P)), fp(f4(N)), len(P), k, C.c_float(d), fp(o)); return o
    def lamps(s, P, N, Lp, R): o = np.zeros(len(P), 'f4'); L.lamps(C.c_void_p(s.h), fp(f4(P)), fp(f4(N)), len(P), fp(f4(Lp)), len(Lp), C.c_float(R), fp(o)); return o
    def probe(s, P, dy, reach): o = np.zeros(len(P), 'f4'); L.probe(C.c_void_p(s.h), fp(f4(P)), len(P), C.c_float(dy), C.c_float(reach), fp(o)); return o
    def block(s, P, r, lo, hi): o = np.zeros(len(P), 'u1'); L.block(C.c_void_p(s.h), fp(f4(P)), len(P), C.c_float(r), C.c_float(lo), C.c_float(hi), o.ctypes.data_as(C.POINTER(C.c_uint8))); return o
def eul(a, b, c): ca, sa, cb, sb, cc, sc = np.cos(a), np.sin(a), np.cos(b), np.sin(b), np.cos(c), np.sin(c); return np.array([[cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa], [sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa], [-sb, cb * sa, cb * ca]])
CB = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], 'f8')  # 原版(x,y北,z上) → ゲーム(x,y上,z南)
def quat(R):
    t = np.trace(R)
    if t > 0: s = np.sqrt(t + 1) * 2; q = [(R[2, 1] - R[1, 2]) / s, (R[0, 2] - R[2, 0]) / s, (R[1, 0] - R[0, 1]) / s, s / 4]
    else: i = int(np.argmax(np.diag(R))); j, k = (i + 1) % 3, (i + 2) % 3; s = np.sqrt(max(1e-12, 1 + R[i, i] - R[j, j] - R[k, k])) * 2; q = [0, 0, 0, 0]; q[i] = s / 4; q[j] = (R[j, i] + R[i, j]) / s; q[k] = (R[k, i] + R[i, k]) / s; q[3] = (R[k, j] - R[j, k]) / s
    return q
SOFT = {'palm_leaf', 'palm_dry', 'leaf_green', 'leaf_silver', 'reed', 'grass_dry', 'flower_pink', 'flower_white', 'flower_violet'}; CLOTH = {m for m in MATS if m.startswith('cloth_') or m in ('silk_gold', 'cloth_black')}; EMI = ['lamp_glow', 'flame', 'star_glow']; WINL = ['glass_warm', 'glass_rose', 'glass_teal']
softM, clothM = np.isin(MA, list(SOFT)), np.isin(MA, list(CLOTH)); foliage_only = lambda M: (softM[M]).mean() > .85
# 1) 読み込みと、物の通し番号
PR, OBJ, base = [], [], 0
for z in ZN:
    K = pickle.load(open(os.path.join(OUT, f'pro_{z}.pkl'), 'rb')); O = json.load(open(os.path.join(OUT, f'obj_{z}.json')))
    for o in O:
        if 'of' in o: o['of'] += base
    for n, v in K.items(): v.update(name=n, z=z, go=[g + base for g in v['go']], ty=O[v['go'][0]]['t']); PR.append(v)
    OBJ += O; base += len(O)
for v in PR:
    v['near'] = np.nonzero(v['dd'] < 40)[0]; v['farI'] = np.nonzero(v['dd'] >= 40)[0]; v['R'] = [CB @ eul(*x[3:6]) @ CB.T for x in v['X']]; v['pos'] = v['X'][:, :3] @ CB.T; v['scl'] = v['X'][:, [6, 8, 7]]
    for m in v['lv'].values():
        if len(m['F']): m['P'] = m['P'] @ CB.T.astype('f4'); m['N'] = m['N'] @ CB.T.astype('f4')
log('原型', len(PR), '群', len(OBJ), '近い配置', sum(len(v['near']) for v in PR), '遠い配置', sum(len(v['farI']) for v in PR))
place = lambda v, m, i: ((m['P'] * v['scl'][i]) @ v['R'][i].T + v['pos'][i]); def_n = lambda v, m, i: (lambda q: q / np.linalg.norm(q, axis=1, keepdims=True).clip(1e-9))((m['N'] / v['scl'][i]) @ v['R'][i].T)
lvl = lambda v, k: next((v['lv'][j] for j in list(range(k, 9)) + list(range(k, -1, -1)) if j in v['lv'] and len(v['lv'][j]['F'])), None)
# 2) 光の計算用の場面
G = np.load(os.path.join(OUT, 'ground.npz')); D = np.load(os.path.join(OUT, 'dune.npz')); sc, sw = Scene(), Scene(); h = G['near_h']
def grid_mesh(h, c, st):
    q = h[::st, ::st]; n = q.shape[0]; v = (np.arange(n) * st - h.shape[0] / 2) * c; X, Zz = np.meshgrid(v, v); P = np.stack([X, q, Zz], -1).reshape(-1, 3); j, i = np.mgrid[0:n - 1, 0:n - 1]; a = (j * n + i).ravel(); return P, np.concatenate([np.stack([a, a + n, a + 1], 1), np.stack([a + 1, a + n, a + n + 1], 1)])
P, F = grid_mesh(h, .125, 4); sc.add(P, F); dP, dF = D['P'].copy(), D['F']; dP[:, 1] -= .15 + 6. * (np.maximum(np.abs(dP[:, 0]), np.abs(dP[:, 2])) < 128.5); sc.add(dP, dF)  # 遠い網は、近い砂の上へ顔を出さないよう内側だけ沈める
for v in PR:
    for i in range(len(v['X'])):
        m = lvl(v, int(v['base'][i]))
        if m is None: continue
        P = place(v, m, i); sc.add(P, m['F'])
        if v['dd'][i] < 5 and not foliage_only(m['M']) and not (v['ty'] == 'scatter' and v['rad'] < .45) and v['name'].split('_')[0] not in ('ripple',): f = m['F'][~softM[m['M'][m['F'][:, 0]]]]; sw.add(P, f)
log('場面', sc.done(), '歩き用', sw.done())
# 3) 灯り：光る面を塊ごとに1つの灯りにする
LP = []
for v in PR:
    if not len(v['near']): continue
    m = lvl(v, 0)
    if m is None: print('面なし', v['name']); continue
    M = MA[m['M'][m['F'][:, 0]]]; em, wi = np.isin(M, EMI), np.isin(M, WINL)
    for sel, kind in ((em, 0), (wi, 1)):
        if not sel.any(): continue
        f = m['F'][sel]; tri = m['P'][f]; c = tri.mean(1); cr = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]); ar = np.linalg.norm(cr, axis=1) / 2; pr = cKDTree(c).query_pairs(.30 if kind == 0 else .22, output_type='ndarray'); _, lb = connected_components(coo_matrix((np.ones(len(pr)), (pr[:, 0], pr[:, 1])), shape=(len(c),) * 2), directed=False); w = np.bincount(lb, ar); ce = np.stack([np.bincount(lb, c[:, q] * ar) / w.clip(1e-9) for q in range(3)], 1); nn = np.stack([np.bincount(lb, cr[:, q]) for q in range(3)], 1); nn /= np.linalg.norm(nn, axis=1, keepdims=True).clip(1e-9)
        for i in v['near']:
            s2 = v['scl'][i].mean() ** 2; I = np.clip(w * s2 * 9, .22, 1.5) if kind == 0 else np.clip(w * s2 * 1.1, .04, .5)
            if v['name'] in ('fire', 'campfire', 'brazier'): I = I * 1.7
            q = (ce * v['scl'][i]) @ v['R'][i].T + v['pos'][i]
            if kind: q = q + (nn @ v['R'][i].T) * .35
            LP.append(np.c_[q, I])
LP = np.concatenate(LP).astype('f4'); log('灯り', len(LP)); RL = 9.
# 4) 頂点へ焼く：最大3か所の置き場所で平均
def soft_w(m, v):
    """揺れの重み：動かない材質からの距離。何にも付いていない草は根もとからの高さ"""
    s, c = softM[m['M']], clothM[m['M']]; w = np.zeros(len(m['P']), 'f4'); a = s | c
    if a.any():
        hd = ~a; H = m['P'][hd] if hd.any() and not (v['ty'] == 'scatter' and hd.mean() < .1) else None
        if H is not None and len(H) > 2: d = cKDTree(H).query(m['P'][a], workers=4)[0]; w[a] = np.clip(d / (1.4 if s.any() else 1.0), 0, 1) * (.22 if v['ty'] in ('character',) else 1.)
        else: y = m['P'][a][:, 1]; w[a] = np.clip((y - y.min()) / max(1e-3, y.max() - y.min()), 0, 1) ** 1.3 * min(1., (y.max() - y.min()) / 1.2)
    return w
AOI = {}
for v in PR:
    idx = v['near'] if len(v['near']) else v['farI']; pk = idx[np.linspace(0, len(idx) - 1, min(3, len(idx))).astype(int)]; v['single'] = len(v['near']) == 1
    v['pk'] = pk
# 焼くのは一番細かい段だけ。荒い段へは、近くて向きの似た点から写す（形がわずかに違う段どうしで自分の影を拾わないため）
def bk(v): return min(k for k, m in v['lv'].items() if len(m['F']))
B = [(v, bk(v), v['lv'][bk(v)], i) for v in PR for i in v['pk']]; allP = np.concatenate([place(v, m, i) for v, k, m, i in B]).astype('f4'); allN = np.concatenate([def_n(v, m, i) for v, k, m, i in B]).astype('f4'); log('焼く点', len(allP)); allA = np.maximum(sc.ao(allP, allN, 26, 4.), sc.ao(allP, -allN, 26, 4.)); log('AO'); allL = np.maximum(sc.lamps(allP, allN, LP, RL), sc.lamps(allP, -allN, LP, RL)); log('灯り'); o = 0
for v, k, m, i in B: n = len(m['P']); m.setdefault('ao', np.zeros(n, 'f4')); m['ao'] += allA[o:o + n] / len(v['pk']); m.setdefault('la', np.zeros(n, 'f4')); m['la'] += allL[o:o + n] / len(v['pk']); o += n
for v in PR:
    b = bk(v); m0 = v['lv'][b]; T = None
    for k, m in v['lv'].items():
        if not len(m['F']): continue
        if k != b:
            if T is None: q = v['rad'] * .25; T = cKDTree(np.c_[m0['P'], m0['N'] * q])
            d, j = T.query(np.c_[m['P'], m['N'] * q], k=min(3, len(m0['P'])), workers=4); w = 1 / (d + 1e-3); w /= w.sum(1, keepdims=True) if w.ndim > 1 else 1; m['ao'] = (m0['ao'][j] * w).sum(1) if w.ndim > 1 else m0['ao'][j]; m['la'] = (m0['la'][j] * w).sum(1) if w.ndim > 1 else m0['la'][j]
        m['w'] = soft_w(m, v)
# 配置ごとの明るさ：中心の上・横から測る
IP = np.concatenate([v['pos'] + [0, 0, 0] + np.stack([np.zeros(len(v['X'])), np.full(len(v['X']), min(1.2, v['rad'])), np.zeros(len(v['X']))], 1) for v in PR]).astype('f4'); up = np.tile(np.array([[0, 1, 0]], 'f4'), (len(IP), 1)); il = sc.lamps(IP, up, LP, RL); ia = sc.ao(IP, up, 32, 4.); o = 0
for v in PR: n = len(v['X']); v['il'], v['ia'] = il[o:o + n], ia[o:o + n]; o += n; r = v['pk']; v['ilm'] = np.where(v['single'], 1., np.clip(v['il'] / max(v['il'][r].mean(), .02), 0, 3)); v['iam'] = np.where(v['single'], 1., np.clip(v['ia'] / max(v['ia'][r].mean(), .2), .55, 1.25))
log('頂点へ焼いた')
# 5) 地面：AO・灯り、歩ける面
g = np.arange(1024) * .25 - 128; X, Zz = np.meshgrid(g, g); hq = h[::2, ::2]; gx, gz = np.gradient(nd.gaussian_filter(h, 1.), .125)[1][::2, ::2], np.gradient(nd.gaussian_filter(h, 1.), .125)[0][::2, ::2]; N = np.stack([-gx, np.ones_like(gx), -gz], -1).reshape(-1, 3); N /= np.linalg.norm(N, axis=1, keepdims=True); hm = nd.map_coordinates(h[::4, ::4], [(Zz + 128) / .5, (X + 128) / .5], order=1, mode='nearest'); P = np.stack([X, np.maximum(hq, hm) + .04, Zz], -1).reshape(-1, 3); gao = sc.ao(P, N, 40, 3.5).reshape(1024, 1024); gla = sc.lamps(P, N, LP, RL).reshape(1024, 1024); log('地面へ焼いた', gao.mean(), gla.max())
Q = 512; gw = np.arange(Q) * .25 - 64; X, Zz = np.meshgrid(gw, gw); H0 = nd.map_coordinates(h, [(Zz + 128) / .125, (X + 128) / .125], order=1); PP = np.stack([X, H0 + 1.05, Zz], -1).reshape(-1, 3); y = sw.probe(PP, -1., 1.6).reshape(Q, Q); y = np.where(np.isfinite(y), np.maximum(y, H0), H0)
# 泉の上へ張り出した桟橋・東屋の床板は、下の砂ではなく板の上を歩く
yd = sw.probe(np.stack([X, np.full_like(X, 1.3), Zz], -1).reshape(-1, 3), -1., .9).reshape(Q, Q); dk = np.isfinite(yd) & (H0 < 0.) & (yd > H0 + .9); y = np.where(dk, yd, y)
bl = sw.block(np.stack([X, y, Zz], -1).reshape(-1, 3), .24, .34, 1.35).reshape(Q, Q).astype(bool); nb_ = 0
for v in PR:  # 涸れた泉では舟が砂に座るので、その場所は通れない
    if 'boat' not in v['name']: continue
    m = v['lv'][min(k for k in v['lv'] if len(v['lv'][k]['F']))]; lo_, hi_ = m['P'].min(0), m['P'].max(0)
    for i in v['near']:
        c = v['pos'][i]; hc = H0[int(np.clip((c[2] + 64) / .25, 0, Q - 1)), int(np.clip((c[0] + 64) / .25, 0, Q - 1))]
        if hc > -.35 or abs(c[1]) > .3 or max(abs(c[0]), abs(c[2])) > 60: continue
        q = np.stack([X - c[0], np.zeros_like(X), Zz - c[2]], -1) @ v['R'][i]; s = v['scl'][i]; bl |= (q[..., 0] > lo_[0] * s[0] * .92 - .12) & (q[..., 0] < hi_[0] * s[0] * .92 + .12) & (q[..., 2] > lo_[2] * s[2] - .12) & (q[..., 2] < hi_[2] * s[2] + .12); nb_ += 1
log('床板の升', dk.sum(), '泉の舟', nb_)
ok = np.zeros((Q, Q), bool); import collections; s0 = (int((38.2 + 64) / .25), int((-1.3 + 64) / .25)); dq = collections.deque()
for dj in range(-6, 7):
    for di in range(-6, 7):
        j, i = s0[0] + dj, s0[1] + di
        if not bl[j, i] and not ok[j, i]: ok[j, i] = True; dq.append((j, i))
while dq:
    j, i = dq.popleft()
    for dj, di in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        a, b = j + dj, i + di
        if 0 <= a < Q and 0 <= b < Q and not ok[a, b] and not bl[a, b] and abs(y[a, b] - y[j, i]) < .23: ok[a, b] = True; dq.append((a, b))
dn_, ix_ = nd.distance_transform_edt(~ok, return_indices=True); surf = np.where(ok, y, np.where(dn_ < 2.6, y[ix_[0], ix_[1]], np.where(dk, y, H0)))  # 立てない升は、すぐ隣の床の高さを借りる（足が沈まない）
top = np.concatenate([sw.probe(np.stack([X, np.full_like(X, 60.), Zz], -1).reshape(-1, 3), -1., 80.)]).reshape(Q, Q); top = np.where(np.isfinite(top), np.maximum(top, H0), H0); log('歩ける', ok.mean(), '高い所', top.max())
# 屋根の下の空き：歩ける所から目の高さで行ける升（柱と壁は通れない）だけ、天井の高さを持つ。ほかは下まで詰まった塊
mid_ = sw.block(np.stack([X, surf, Zz], -1).reshape(-1, 3), .14, .85, 1.7).reshape(Q, Q).astype(bool); lab, _ = nd.label(~mid_); seen = np.isin(lab, np.unique(lab[ok & ~mid_])) & (lab > 0)
cl = sw.probe(np.stack([X, surf + 1., Zz], -1).reshape(-1, 3), 1., 60.).reshape(Q, Q); cl = np.where(np.isfinite(cl), cl, 200.); ceil = np.where(seen, cl, H0 - 5.); log('屋根の下の升', (seen & (cl < 200)).sum(), '塊の升', (~seen).sum())
pickle.dump(dict(PR=PR, OBJ=OBJ, LP=LP, gao=gao, gla=gla, surf=surf, ok=ok, top=top, ceil=ceil, h0=H0), open(os.path.join(OUT, 'baked.pkl'), 'wb'), protocol=4); log('保存')

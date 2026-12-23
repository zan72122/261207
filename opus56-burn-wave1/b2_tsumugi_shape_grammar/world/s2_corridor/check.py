"""自己検査：姫へ落ちる影・視線の遮り・浮き（地面に置いた部品の底と地面の隙間）・敷地。python3 world/s2_corridor/check.py"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.layout import *
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from garden import terrace
J = json.load(open(os.path.join(CACHE, 's2.json'))); ob = [{**o, **({'insts': os.path.join(ROOT, o['insts'])} if 'insts' in o else {})} for o in J['objects']]
g = np.stack(np.meshgrid(np.linspace(-.7, .7, 15), np.linspace(.1, 1.9, 19), np.linspace(-.7, .7, 15), indexing='ij'), -1).reshape(-1, 3); r = rays(ob, g, SUN[None], 's2chk'); print('姫の周りから太陽へ：回廊に遮られる割合', round(float((r['t'] > 0).mean()), 4))
d = g - HERO; L = np.linalg.norm(d, axis=1); r = rays(ob, HERO[None], d / L[:, None], 's2chk'); print('目から姫への視線を遮る割合', round(float(((r['t'] > 0) & (r['t'] < L - .8)).mean()), 4))
HANG = ('連', '幕', '燈籠', '滴', '弧', '橋弧', '天井', '骨', '屋根', '楼', '軒', '窓', '壁', '着')     # 吊る・組み込む部品（下に支えが無くて当然の物）は別扱いで名前を出す
kn = lambda o: os.path.basename(o.get('insts', '')).replace('s2__', '')[:-4]; rows = []; hang = {}; G = {}; Q = []
for i, o in enumerate(ob):
    k = kn(o)
    if not k: continue
    M = np.fromfile(o['insts'], np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4).astype(float)
    if k.startswith(HANG): hang[k] = len(M); continue
    q = load(o['file']); L = [q[c][:, :3] - ([0, 1, 0] * q[c][:, 3:4] if q[c].shape[1] > 3 else 0) for c in ('P', 'S', 'CP') if c in q and len(q[c])]
    if L: G.setdefault(k, [M, []])[1].append(np.concatenate(L))
for k, (M, L) in G.items():
    P = np.concatenate(L); b = P[P[:, 1] <= P[:, 1].min() + .04 * np.ptp(P[:, 1]) + 1e-6]; b = b[:: max(1, len(b) // 12)][:14]; W = np.einsum('nij,mj->nmi', M[:, :, :3], b) + M[:, None, :, 3]
    fl = np.maximum(ground(W[..., 0], W[..., 2]), terrace(W[..., 0], W[..., 2])[0]); gap = (W[..., 1] - fl).min(1); f = np.flatnonzero(gap > .02)
    Q += [(k, j, W[j]) for j in f]
    rows += [(k, float(g), *M[j, :, 3]) for j, g in enumerate(gap)]
at = {(r[0], n): i for i, (r, n) in enumerate(zip(rows, [j for k in G for j in range(len(G[k][0]))]))}
def shoot(Q, oth, up):                           # 底の点から下向きに撃ち、支えまでの隙間で上書きする。まだ浮いて見える物だけ返す
    if not Q: return Q
    w = np.concatenate([q[2] for q in Q]); r = rays(oth, w + [0, up, 0], np.array([[0, -1., 0]]), 's2chk'); t = np.where(r['t'] > 0, r['t'] - up, 99); a = 0; left = []
    for k, j, W in Q:
        i = at[k, j]; rows[i] = (k, min(rows[i][1], float(np.abs(t[a:a + len(W)]).min())), *rows[i][2:]); a += len(W); left += [(k, j, W)] if rows[i][1] > .02 else []
    return left
n0 = len(Q); Q = shoot(Q, ob, -.004); n1 = len(Q); ks = {q[0] for q in Q}; Q = shoot(Q, [o for o in ob if kn(o) not in ks], .03); print('地面に触れない物', n0, '→ 直下に支え無し', n1, '→ 埋め込みを除く', len(Q))
emb = {}; from scipy.spatial import cKDTree; IM = {}
def close(oth, Q):                               # 調べる点の 12m 以内にある配置だけへ絞る（部品ごとの読み直しを軽くする）
    T = cKDTree(np.concatenate([q[2] for q in Q])); out = []
    for o in oth:
        if 'insts' not in o: out.append(o); continue
        if o['insts'] not in IM: IM[o['insts']] = np.fromfile(o['insts'], np.float32).reshape(-1, 15)
        M = IM[o['insts']]; m = T.query(M[:, [3, 7, 11]])[0] < 12
        if m.any(): f = os.path.join(CACHE, 's2_chk_' + os.path.basename(o['insts'])); M[m].tofile(f); out.append({**o, 'insts': f})
    return out
print('残りの内訳', {k: sum(q[0] == k for q in Q) for k in sorted({q[0] for q in Q})}, flush=True)
for k in sorted({q[0] for q in Q}):              # 残りだけ部品ごとに。支えに差し込まれた点は、すぐ上（35cm 以内）に支えの面がある
    oth = close([o for o in ob if kn(o) != k], [q for q in Q if q[0] == k]); L = shoot([q for q in Q if q[0] == k], oth, .03)
    if not L: continue
    w = np.concatenate([q[2] for q in L]); r = rays(oth, w, np.array([[0, 1., 0]]), 's2chk'); t = np.where(r['t'] > 0, r['t'], 99); a = 0
    for k_, j, W in L:
        if t[a:a + len(W)].min() < .35: i = at[k_, j]; rows[i] = (k_, 0., *rows[i][2:]); emb[k_] = emb.get(k_, 0) + 1
        a += len(W)
print('支えに差し込まれている', emb)
g = np.array([r[1] for r in rows]); print('立っている物', len(rows), '（部品', len(G), '種）浮き 2cm超', int((g > .02).sum())); print('対象外（吊り・組み込み）', sum(hang.values()), '個', sorted(hang))
for k in G:
    v = [r for r in rows if r[0] == k and r[1] > .02]
    if v: m = max(v, key=lambda r: r[1]); print('浮き', k, len(v), '/', len(G[k][0]), '最大 %.3f 場所 %.1f %.1f %.1f' % m[1:])
import glob
for f in glob.glob(os.path.join(CACHE, 's2_chk_*')): os.remove(f)

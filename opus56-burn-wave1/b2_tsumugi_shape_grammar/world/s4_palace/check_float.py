"""S4 浮き検査：全配置の表面を点で覆い、25cm の升で地面から面づたいに繋がらない物を挙げる。python3 world/s4_palace/check_float.py"""
import sys, os, json, collections; R_ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); [sys.path.insert(0, p) for p in (R_, R_ + '/forge')]
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from kit import load
from world.layout import *
V = .25; rg = np.random.default_rng(5); O = np.array([0, 8., -205]); J = json.load(open(R_ + '/cache/s4.json'))
def cloud(D, k):
    """部品の表面に k 倍の大きさで約 0.2m 間隔の点を撒く"""
    A = []
    if 'I' in D and len(D['I']):
        P, I = D['P'], D['I'].astype(int); a, b, c = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]; S = .5 * np.linalg.norm(np.cross(b - a, c - a), axis=1); n = int(np.clip(S.sum() * k * k * 40, 80, 60000 if S.sum() < 4000 else 900000)); j = rg.choice(len(I), n, p=S / S.sum()); u, v = rg.random((2, n, 1)); q = u + v > 1; u, v = np.where(q, 1 - u, u), np.where(q, 1 - v, v); A += [a[j] + (b - a)[j] * u + (c - a)[j] * v, P]      # 竿や鎖のような細物は頂点でも拾う
    if 'I' in D and len(D['I']):      # 針のように長い辺は辺の上にも置く（長さ 0.15m おき、辺ごと最大40点）
        e0, e1 = np.concatenate([a, b]), np.concatenate([b, c]); l = np.linalg.norm(e1 - e0, axis=1) * k; q = np.nonzero(l > .15)[0]; q = q if len(q) < 40000 else rg.choice(q, 40000, False)
        for w in np.linspace(0, 1, 41)[1:-1] if len(q) else (): A.append((e0[q] + (e1[q] - e0[q]) * w).astype(np.float32))
    if 'CP' in D and 'off' in D: Q = D['CP'][:, :3]; A.append(Q[::max(1, len(Q) // 1500)])
    elif 'CP' in D: Q = D['CP']; m = int(np.clip(40 * (np.median(Q[:, 3]) * k * 4) ** 2, 8, 3000)); e = rg.normal(0, 1, (m, 3)); e /= np.linalg.norm(e, axis=1)[:, None]; A.append((Q[:, None, :3] + e[None] * Q[:, None, 3:4]).reshape(-1, 3))
    A = np.concatenate(A); return A[np.unique(np.floor(A * k / .11).astype(np.int64) @ np.array([1, 1 << 20, 1 << 40]), return_index=True)[1]]      # 11cm の升で間引く（重さは表面積にだけ比例）
X, own, names, pos = [], [], [], []; t = 0
for o in J['objects']:
    n = os.path.basename(o['file']).replace('.tsg', ''); D = load(n); M = np.fromfile(o['insts'], np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4) if 'insts' in o else np.eye(4)[None, :3]
    sv = np.linalg.norm(M[:, :, :3], axis=1); sv.sort(axis=1); k = np.sqrt(sv[:, 1] * sv[:, 2]); lv = np.ceil(np.log2(k) * 2)      # 大きさの段ごとに点の密度を合わせる
    for l in np.unique(lv):
        C = cloud(D, 2 ** (l / 2)); q = np.nonzero(lv == l)[0]
        for i in range(0, len(q), 400): e = q[i:i + 400]; W = np.einsum('nij,kj->nki', M[e, :, :3], C) + M[e, None, :, 3]; X.append(W.reshape(-1, 3).astype(np.float32)); own.append(np.repeat(t + e, len(C)))
    names += [n] * len(M); pos.append(M[:, :, 3]); t += len(M)
X = np.concatenate(X); own = np.concatenate(own); pos = np.concatenate(pos); G = ground(X[:, 0], X[:, 2]); print('点', len(X), '配置', t)
lo_ = X.min(0); d = np.floor((X.max(0) - lo_) / V).astype(np.int64) + 3; key = np.zeros(len(X), np.int64)
for a_ in range(3): key = key * d[a_] + np.floor((X[:, a_] - lo_[a_]) / V).astype(np.int32) + 1      # 軸ごとに足して作業領域を小さく
u, inv = np.unique(key, return_inverse=True); inv = inv.astype(np.int32); del key; E = []
for dx in (-1, 0, 1):
    for dy in (-1, 0, 1):
        for dz in (-1, 0, 1):
            f = (dx * d[1] + dy) * d[2] + dz
            if f > 0: j = np.searchsorted(u, u + f); j[j == len(u)] = 0; h = u[j] == u + f; E.append(np.stack([np.nonzero(h)[0], j[h]], 1))
E = np.concatenate(E).astype(np.int32); N, L = connected_components(coo_matrix((np.ones(len(E), bool), (E[:, 0], E[:, 1])), shape=(len(u),) * 2), directed=False); lp = L[inv]; root = np.zeros(N, bool); root[lp[X[:, 1] < G + .06]] = True; ok = np.zeros(t, bool); np.logical_or.at(ok, own, root[lp]); bad = np.nonzero(~ok)[0]; print('升', len(u), '塊', N, '地に繋がらない配置', len(bad))
if len(bad):
    from scipy.spatial import cKDTree
    f = root[lp]; near = np.isin(own, bad); f &= np.isin(own, np.nonzero(ok)[0]); bx = X[near]; f &= (X > bx.min(0) - 2).all(1) & (X < bx.max(0) + 2).all(1); T = cKDTree(X[f]); D = np.full(t, 9.); np.minimum.at(D, own[near], np.minimum(T.query(X[near])[0], X[near, 1] - G[near])); bad = bad[D[bad] > .10]; print('うち実際の隙間が 10cm を超える物', len(bad))
    for j in sorted(bad, key=lambda j: names[j]): print(f'  {names[j]:26s} 局所 {(pos[j] - O).round(1).tolist()}  隙間 {D[j]:.2f}m')
W = load('s4_wall'); P = W['P']; g = ground(P[:, 0], P[:, 2]); top = P[:, 1] > 7.9; low = P[:, 1] < P[:, 1].min() + .01; print('城壁：天端は地面より', (P[top, 1] - g[top]).min().round(2), '〜', (P[top, 1] - g[top]).max().round(2), 'm 上／根元は地面より', (g[low] - P[low, 1]).min().round(2), 'm 以上埋まる')

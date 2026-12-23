"""解剖の証人：CC0 の基準人体（MakeHuman/MPFB2）を寸法の出所として読み、変形・姿勢づけ・細分をここで行う。"""
import gzip, json, os
import numpy as np
from kit import *
W = os.path.join(WITNESS, 'anny/data/mpfb2'); FU = os.path.join(WITNESS, 'anny/data/faceunits01/targets/faceunits')
def base():
    V, F, G, g = [], [], [], ''
    for l in open(W + '/3dobjs/base.obj'):
        if l[:2] == 'v ': V.append([float(x) for x in l.split()[1:4]])
        elif l[:2] == 'g ': g = l.split()[1]
        elif l[:2] == 'f ': F.append([int(x.split('/')[0]) - 1 for x in l.split()[1:5]]); G.append(g)
    return np.array(V), np.array(F), np.array(G)
_tc = {}
def target(p):
    if p not in _tc:
        q = p if os.path.exists(p) else os.path.join(W, 'targets', p + '.target.gz')
        t = (gzip.open(q, 'rt') if q.endswith('.gz') else open(q)).read().split('\n')
        r = [l.split() for l in t if l and l[0] != '#']; _tc[p] = (np.array([int(x[0]) for x in r], np.int64), np.array([[float(y) for y in x[1:4]] for x in r], float).reshape(-1, 3))
    return _tc[p]
def add(V, p, w):
    if w: i, d = target(p); V[i] += d * w
def unit(V, n, w):
    if w: i, d = target(os.path.join(FU, n + '.target')); V[i] += d * w
def groups(): return json.load(open(W + '/mesh_metadata/basemesh_vertex_groups.json'))
_grp = None
def grp(name):
    global _grp
    if _grp is None: _grp = groups()
    return np.concatenate([np.arange(a, b + 1) for a, b in _grp[name]])
def rig(): return json.load(open(W + '/rigs/standard/rig.default.json')), json.load(open(W + '/rigs/standard/weights.default.json'))['weights']
def joints(V, bones):
    def pos(s, d):
        if s['strategy'] == 'CUBE': return V[grp(s['cube_name'])].mean(0)
        if s['strategy'] == 'VERTEX': return V[s['vertex_index']]
        if s['strategy'] == 'MEAN': return V[s['vertex_indices']].mean(0)
        raise ValueError(s)
    return {k: (pos(b['head'], 0), pos(b['tail'], 0)) for k, b in bones.items()}
def pose(V, bones, wts, rots, root=np.eye(4)):
    """rots: {骨名: 3x3(世界軸での回転、親の回転の前に掛ける)}。戻り値: 変形後頂点と骨ごとの4x4"""
    J = joints(V, bones); M = {}
    def get(k):
        if k in M: return M[k]
        b = bones[k]; h = J[k][0]; L = np.eye(4); R = rots.get(k, np.eye(3)); L[:3, :3] = R; L[:3, 3] = h - R @ h
        M[k] = (get(b['parent']) if b['parent'] else root) @ L; return M[k]
    for k in bones: get(k)
    acc = np.zeros((len(V), 4, 4)); sw = np.zeros(len(V))
    for k, l in wts.items():
        if k not in M or not l: continue
        a = np.array(l); i = a[:, 0].astype(int); np.add.at(acc, i, a[:, 1, None, None] * M[k]); np.add.at(sw, i, a[:, 1])
    z = sw < 1e-6; acc[z] = root; sw[z] = 1; acc /= sw[:, None, None]
    return (acc[:, :3, :3] @ V[:, :, None])[:, :, 0] + acc[:, :3, 3], M, J, acc
def compact(V, F, *att):
    u, inv = np.unique(F, return_inverse=True); return (V[u], inv.reshape(F.shape), u) + tuple(a[u] for a in att)
def catmull(V, F, *att):
    """Catmull-Clark 細分。att は同じ重みで運ぶ（休止形の座標など）。境界は境界則"""
    n = len(V); m = len(F); X = np.concatenate([V] + [a.reshape(n, -1) for a in att], 1); fc = X[F].mean(1)
    E = np.stack([F, np.roll(F, -1, 1)], 2).reshape(-1, 2); Es = np.sort(E, 1); u, inv, cnt = np.unique(Es[:, 0].astype(np.int64) * n + Es[:, 1], return_inverse=True, return_counts=True); u = np.stack([u // n, u % n], 1); ne = len(u)
    fi = np.repeat(np.arange(m), 4); mid = (X[u[:, 0]] + X[u[:, 1]]) / 2; fs = np.zeros((ne, X.shape[1])); np.add.at(fs, inv, fc[fi]); ep = np.where((cnt == 2)[:, None], (X[u[:, 0]] + X[u[:, 1]] + fs) / 4, mid)
    val = np.bincount(F.ravel(), minlength=n); Q = np.zeros_like(X); np.add.at(Q, F.ravel(), np.repeat(fc, 4, 0)); Rr = np.zeros_like(X); ev = np.bincount(u.ravel(), minlength=n); np.add.at(Rr, u.ravel(), np.repeat(mid, 2, 0))
    val_ = np.maximum(val, 1)[:, None]; ev_ = np.maximum(ev, 1)[:, None]; vp = (Q / val_ + 2 * Rr / ev_ + (val_ - 3) * X) / val_
    b = cnt == 1; bv = np.zeros(n, bool); bv[u[b].ravel()] = True; bm = np.zeros_like(X); np.add.at(bm, u[b].ravel(), np.repeat(mid[b], 2, 0)); vp[bv] = (bm[bv] / 2 + X[bv]) / 2; vp[val == 0] = X[val == 0]
    ei = inv.reshape(m, 4) + n; ci = np.arange(m) + n + ne; pi = np.roll(ei, 1, 1)
    NF = np.stack([np.stack([F[:, k], ei[:, k], ci, pi[:, k]], 1) for k in range(4)], 1).reshape(-1, 4); Y = np.concatenate([vp, ep, fc])
    out = [Y[:, :3]]; c = 3
    for a in att: w = a.reshape(n, -1).shape[1]; q = Y[:, c:c + w]; out.append(q if a.ndim > 1 else q[:, 0]); c += w
    return (out[0], NF) + tuple(out[1:])
def tris(F): return np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]])
def refine(P, I, want, att=(), it=6):
    """辺の目標長 want(att) を超える辺だけを割る（割れ目なし）。att は線形に運ぶ"""
    n0 = P.shape[1]; X = np.concatenate([P] + [a.reshape(len(P), -1) for a in att], 1).astype(np.float32)
    for _ in range(it):
        n = len(X); E = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); lo = E.min(1).astype(np.int64); hi = E.max(1).astype(np.int64); u, inv = np.unique(lo * n + hi, return_inverse=True); a, b = u // n, u % n
        L = np.linalg.norm(X[a, :3] - X[b, :3], axis=1); w = want((X[a] + X[b]) / 2); s = L > w
        if s.sum() < 50: break
        nid = np.full(len(u), -1, np.int64); nid[s] = n + np.arange(s.sum()); X = np.concatenate([X, (X[a[s]] + X[b[s]]) / 2]); k = len(I); e = nid[inv]; e0, e1, e2 = e[:k], e[k:2 * k], e[2 * k:]
        c = (e0 >= 0).astype(int) + 2 * (e1 >= 0) + 4 * (e2 >= 0); v0, v1, v2 = I.T; out = [I[c == 0]]; T = lambda m, *t: out.append(np.stack([x[m] for x in t], 1))
        m = c == 1; T(m, v0, e0, v2); T(m, e0, v1, v2)
        m = c == 2; T(m, v1, e1, v0); T(m, e1, v2, v0)
        m = c == 4; T(m, v2, e2, v1); T(m, e2, v0, v1)
        for q, (A, B, C, x, y) in {3: (v0, v1, v2, e0, e1), 6: (v1, v2, v0, e1, e2), 5: (v2, v0, v1, e2, e0)}.items(): m = c == q; T(m, x, B, y); T(m, A, x, y); T(m, A, y, C)
        m = c == 7; T(m, v0, e0, e2); T(m, v1, e1, e0); T(m, v2, e2, e1); T(m, e0, e1, e2); I = np.concatenate(out)
    r = [X[:, :3]]; c = 3
    for a in att: w = a.reshape(len(a), -1).shape[1]; r.append(X[:, c:c + w] if a.ndim > 1 else X[:, c]); c += w
    return (r[0], I) + tuple(r[1:])

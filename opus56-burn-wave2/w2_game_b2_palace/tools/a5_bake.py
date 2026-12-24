"""工程A5：見えない面を捨て、広い面を画素ぶんまで刻み、頂点へ光を焼く → $W2TMP/m1.npz"""
from a3_cull import *; import numba as nb
from scipy.sparse import coo_matrix
@nb.njit(cache=True)
def _split(E, m, O, k):
    """各三角形の3辺の「割るか」(m) から、すき間の出ない割り方で並べる。E: 辺の中点の番号(-1=割らない)"""
    c = 0
    for t in range(len(O)):
        a, b, d = O[t]; x, y, z = E[t]; n = (x >= 0) + (y >= 0) + (z >= 0)
        if n == 0: k[c] = (a, b, d); m[c] = t; c += 1
        elif n == 3: k[c] = (a, x, z); k[c + 1] = (x, b, y); k[c + 2] = (z, y, d); k[c + 3] = (x, y, z); m[c:c + 4] = t; c += 4
        else:
            for _ in range(3):      # 回して x を割る辺に、2本なら x,y が割る辺に
                if n == 1 and x >= 0: break
                if n == 2 and x >= 0 and y >= 0: break
                a, b, d = b, d, a; x, y, z = y, z, x
            if n == 1: k[c] = (a, x, d); k[c + 1] = (x, b, d); m[c:c + 2] = t; c += 2
            else: k[c] = (x, b, y); k[c + 1] = (a, x, y); k[c + 2] = (a, y, d); m[c:c + 3] = t; c += 3
    return c
def subdivide(P, N, C, M, V, I, K, ang, lmin, it=9, LT=None):
    """辺が ang×距離 より長ければ割る。V は頂点ごとの付け足しの値"""
    for r in range(it):
        a = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); a.sort(1); key = a[:, 0] * (len(P) + 1) + a[:, 1]; u, f, inv = np.unique(key, return_index=True, return_inverse=True); e = a[f]; mid = (P[e[:, 0]] + P[e[:, 1]]) / 2; L = np.linalg.norm(P[e[:, 0]] - P[e[:, 1]], axis=1); lim = np.maximum(tube(mid) * ang, lmin); 
        if LT is not None: q_ = np.full(len(u), 1e9, np.float32); np.minimum.at(q_, inv, np.tile(LT, 3)); lim = np.maximum(lim, q_)
        cut = L > lim
        if cut.sum() < 50: break
        nw = np.full(len(u), -1, np.int64); nw[cut] = len(P) + np.arange(cut.sum()); q = e[cut]; n = N[q[:, 0]] + N[q[:, 1]]; n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9); P = np.concatenate([P, mid[cut]]); N = np.concatenate([N, n.astype(np.float32)]); C = np.concatenate([C, (C[q[:, 0]] + C[q[:, 1]]) / 2]); M = np.concatenate([M, M[q[:, 0]]]); V = np.concatenate([V, (V[q[:, 0]] + V[q[:, 1]]) / 2])
        E = nw[inv].reshape(3, -1).T; o = np.zeros((len(I) * 4, 3), np.int64); m = np.zeros(len(I) * 4, np.int64); c = _split(E, m, I, o); I = o[:c].copy(); K = K[m[:c]]; LT = None if LT is None else LT[m[:c]]; print('  split', r, cut.sum(), 'tris', len(I), flush=True)
    return P, N, C, M, V, I, K
def ring(P, I, seen, n=1):
    _, w = np.unique(np.round(P / 2e-4).astype(np.int64), axis=0, return_inverse=True); w = w.ravel(); J = w[I]; k = seen.copy()
    for _ in range(n): v = np.zeros(w.max() + 1, bool); v[J[k].ravel()] = True; k = v[J].any(1)
    return k
def compact(I, *A): u, r = np.unique(I, return_inverse=True); return (r.reshape(-1, 3),) + tuple(a[u] for a in A)
if __name__ == '__main__':
    t0 = time.time(); ANG = float(sys.argv[1]) if len(sys.argv) > 1 else .0060; spp = int(sys.argv[2]) if len(sys.argv) > 2 else 16; z = np.load(f'{TMP}/m0.npz'); P, N, C, M, I, K, D, hit = (z[k] for k in ('P', 'N', 'C', 'M', 'I', 'K', 'D', 'hit')); O, m, L, tr = world2(); k = ring(P, I, hit > 0, 1); print('kept', k.sum(), '/', len(I)); I, K, h = I[k], K[k], hit[k].astype(float); V = np.zeros((len(P), 1), np.float32); V[I.ravel(), 0] = np.repeat(D[K, 1], 3)
    ar = np.linalg.norm(ntri(P, I), axis=1) / 2; ed = np.stack([np.linalg.norm(P[I[:, a]] - P[I[:, (a + 1) % 3]], axis=1) for a in range(3)], 1).max(1); n = np.maximum(h / float(os.environ.get('W2H', 70)), 1); LT = np.maximum(1.52 * np.sqrt(ar / n), ed / n).astype(np.float32); I, P, N, C, M, V = compact(I, P, N, C, M, V); tick(t0, 'culled', len(P), len(I))
    P, N, C, M, V, I, K = subdivide(P, N, C, M, V, I, K, ANG, float(os.environ.get('W2LM', .018)), LT=LT); I, P, N, C, M, V = compact(I, P, N, C, M, V); d = tube(P).astype(np.float32); e = np.where(V[:, 0] > 0, V[:, 0], .0011 * d); tick(t0, 'subdivided', len(P), len(I))
    if spp == 0: sys.exit()
    s = scene(sceneobs(O), m); lift = np.maximum(.0028, 1.5 * e); B = 1200000; R = []
    for a in range(0, len(P), B): r = bake(s, P[a:a + B], N[a:a + B], spp, np.maximum(d[a:a + B] * ANG * .33, .003), lift[a:a + B], (lift * 3.2 + .004)[a:a + B], 'a5'); R.append(np.c_[r['c'], r['s'], r['a'], r['z'], r['m'], r['k']].astype(np.float32)); tick(t0, a)
    R = np.concatenate(R); np.savez(f'{TMP}/m1.npz', P=P, N=N, C=C, M=M, I=I, K=K, D=D, e=e.astype(np.float32), d=d, R=R, names=z['names']); tick(t0, 'baked', len(P), 'miss', (R[:, -1] == 0).mean())

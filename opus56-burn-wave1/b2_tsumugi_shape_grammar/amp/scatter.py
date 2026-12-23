"""光線で撒く：描画器を物差しに使い、任意の面の上へ物を置く。"""
import json, os, subprocess
import numpy as np, numba as nb
from kit import CACHE, OUT, BIN, path, norm, slot
def rays(objects, O, D, tag='rays'):
    """objects（場面の断片の列）へ光線 O(n,3), D(n,3) を撃つ。戻り値 dict(t,p,n,m,inst,c)。t<0 は外れ。m は mats 名の番号"""
    O = np.broadcast_to(np.asarray(O, np.float32), np.broadcast_shapes(np.shape(O), np.shape(D))); D = np.broadcast_to(np.asarray(D, np.float32), O.shape); ob = []; names = set()
    for o in objects:
        o = dict(o); 
        if not o['file'].endswith('.tsg'): o['file'] = path(o['file'])
        ob.append(o); names |= set(o.get('mats') or [o['mat']])
    pid = f'{tag}_{os.getpid()}'; rf, of, jf = (os.path.join(OUT, pid + e) for e in ('.rays', '.hits', '.json')); np.concatenate([O, D], 1).astype(np.float32).tofile(rf)
    json.dump(dict(objects=ob, materials={k: {} for k in names}, lights=[], cam=dict(pos=[0, 0, 0], look=[0, 0, 1], fov=30), w=1, h=1, spp=1, out=of, rays=rf), open(jf, 'w'), default=lambda x: np.asarray(x).tolist())
    with slot(1.5): r = subprocess.run([BIN, jf], capture_output=True, text=True, timeout=600, cwd=os.path.dirname(CACHE))
    if r.returncode: raise RuntimeError(r.stderr[-1500:])
    q = np.fromfile(of, np.float32).reshape(-1, 12)
    for f in (rf, of, jf): os.remove(f)
    return dict(t=q[:, 0], p=q[:, 1:4].astype(float), n=q[:, 4:7].astype(float), m=np.array(sorted(names))[q[:, 7].astype(int).clip(0, max(len(names) - 1, 0))] if names else None, inst=q[:, 8].astype(int), c=q[:, 9:])
def drop(objects, x, z, top=400.0): """真上から落として面を探す"""; x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); return rays(objects, np.stack([x.ravel(), 0 * x.ravel() + top, z.ravel()], 1), np.array([[0, -1., 0]]))
@nb.njit(cache=True)
def _poisson(X, R, rmin, lo, nx, nz):
    head = np.full(nx * nz, -1, np.int64); nxt = np.full(len(X), -1, np.int64); ok = np.zeros(len(X), np.bool_); rmax = R.max()
    for i in range(len(X)):
        a = int((X[i, 0] - lo[0]) / rmin); b = int((X[i, 1] - lo[1]) / rmin); w = int(np.ceil(R[i] / rmin)); hit = False
        for p in range(max(a - w, 0), min(a + w + 1, nx)):
            for q in range(max(b - w, 0), min(b + w + 1, nz)):
                j = head[p * nz + q]
                while j >= 0:
                    if (X[i, 0] - X[j, 0]) ** 2 + (X[i, 1] - X[j, 1]) ** 2 < R[i] * R[i]: hit = True; break
                    j = nxt[j]
                if hit: break
            if hit: break
        if not hit: ok[i] = True; nxt[i] = head[a * nz + b]; head[a * nz + b] = i
    return ok
def poisson(lo, hi, r, n=200000, seed=0, keep=None):
    """間隔 r（数 か f(x,z)->(n,)）を保った散布点 (k,2)。keep(x,z)->確率 0..1 で密度を決める"""
    rg = np.random.default_rng(seed); lo, hi = np.asarray(lo, float), np.asarray(hi, float); X = lo + rg.random((n, 2)) * (hi - lo)
    if keep is not None: X = X[rg.random(len(X)) < keep(X[:, 0], X[:, 1])]
    if not len(X): return X
    R = np.broadcast_to(np.asarray(r(X[:, 0], X[:, 1]) if callable(r) else r, float), (len(X),)).copy(); rmin = max(R.min(), (hi - lo).max() / 4000); g = np.ceil((hi - lo) / rmin).astype(int) + 1; return X[_poisson(X, R, rmin, lo, int(g[0]), int(g[1]))]
def on_mesh(P, I, n, seed=0, w=None):
    """網の表面へ面積に比例して n 点。w(頂点の重み)で偏らせる。戻り値 (点, 法線, 三角形番号)"""
    rg = np.random.default_rng(seed); a, b, c = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]; N = np.cross(b - a, c - a); A = np.linalg.norm(N, axis=1); q = A * (1 if w is None else np.asarray(w)[I].mean(1)); f = rg.choice(len(I), n, p=q / q.sum()); u, v = rg.random(n), rg.random(n); k = u + v > 1; u[k], v[k] = 1 - u[k], 1 - v[k]; return a[f] + (b[f] - a[f]) * u[:, None] + (c[f] - a[f]) * v[:, None], N[f] / np.maximum(A[f, None], 1e-20), f

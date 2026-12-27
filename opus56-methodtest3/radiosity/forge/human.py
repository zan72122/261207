"""人体の道具：CC0 の基準人体（MakeHuman/MPFB2）を寸法の出所として読み、変形・細分・姿勢づけ・距離の場・布の力学をここで行う。
考え方は同じ倉庫の opus56-methodtest/free（証人・逆運動学・布の XPBD）を引き継ぎ、この手法用に書き直した。"""
import gzip, json
from kit import *
import numba as nb
W = os.path.join(BUILD, 'witness/anny/data/mpfb2'); FU = os.path.join(BUILD, 'witness/anny/data/faceunits01/targets/faceunits'); CACHE = os.path.join(BUILD, 'cache'); os.makedirs(CACHE, exist_ok=True)
def spline(P, n):
    """通過点を等しい弧長で n 点に"""
    P = np.asarray(P, float)
    if len(P) == 2: t = np.linspace(0, 1, n)[:, None]; return P[0] * (1 - t) + P[1] * t
    from scipy.interpolate import CubicSpline
    d = np.linalg.norm(np.diff(P[:, :3], axis=0), axis=1) ** .5; t = np.concatenate([[0], np.cumsum(np.maximum(d, 1e-9))]); cs = CubicSpline(t, P, bc_type='natural'); u = np.linspace(0, t[-1], max(n * 8, 200)); q = cs(u); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q[:, :3], axis=0), axis=1))]); return cs(np.interp(np.linspace(0, s[-1], n), s, u))
# ---------------------------------------------- 立体ノイズ
@nb.njit(cache=True, inline='always')
def _h(x, y, z, s): h = (x * 374761393 + y * 668265263 + z * 1274126177 + s * 1440865359) & 0xffffffff; h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff; h = ((h ^ (h >> 16)) * 2246822519) & 0xffffffff; return h ^ (h >> 13)
@nb.njit(cache=True)
def _vn(x, y, z, s):
    xi = int(np.floor(x)); yi = int(np.floor(y)); zi = int(np.floor(z)); fx = x - xi; fy = y - yi; fz = z - zi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz); r = 0.0
    for i in range(2):
        for j in range(2):
            for k in range(2): r += (fx if i else 1 - fx) * (fy if j else 1 - fy) * (fz if k else 1 - fz) * (_h(xi + i, yi + j, zi + k, s) & 0xffff)
    return r / 65535.0 * 2 - 1
@nb.njit(parallel=True, cache=True)
def _fbm(P, o, s):
    r = np.empty(len(P))
    for i in nb.prange(len(P)):
        x, y, z = P[i]; a = .5; v = 0.0
        for k in range(o): v += a * _vn(x, y, z, s + k); x = x * 2.03 + 11.7; y = y * 2.03 + 5.3; z = z * 2.03 + 7.9; a *= .5
        r[i] = v
    return r
def fbm(P, freq=1., octaves=3, seed=0): return _fbm(np.ascontiguousarray(P, np.float64) * freq, octaves, seed)
# ---------------------------------------------- 基準人体
def base():
    V, F, G, g = [], [], [], ''
    for l in open(W + '/3dobjs/base.obj'):
        if l[:2] == 'v ': V.append([float(x) for x in l.split()[1:4]])
        elif l[:2] == 'g ': g = l.split()[1]
        elif l[:2] == 'f ': F.append([int(x.split('/')[0]) - 1 for x in l.split()[1:5]]); G.append(g)
    return np.array(V), np.array(F), np.array(G)
def _tgt(p):
    f = gzip.open(p, 'rt') if p.endswith('.gz') else open(p); r = [l.split() for l in f if l.strip() and l[0] != '#']; return np.array([int(x[0]) for x in r], np.int64), np.array([[float(y) for y in x[1:4]] for x in r], float).reshape(-1, 3)
def add(V, p, w): i, d = _tgt(os.path.join(W, 'targets', p + '.target.gz')); V[i] += d * w
def unit(V, n, w): i, d = _tgt(os.path.join(FU, n + '.target')); V[i] += d * w
_grp = {}
def grp(name):
    if not _grp: _grp.update(json.load(open(W + '/mesh_metadata/basemesh_vertex_groups.json')))
    return np.concatenate([np.arange(a, b + 1) for a, b in _grp[name]])
def rig(): return json.load(open(W + '/rigs/standard/rig.default.json')), json.load(open(W + '/rigs/standard/weights.default.json'))['weights']
def joints(V, bones):
    def pos(s): return V[grp(s['cube_name'])].mean(0) if s['strategy'] == 'CUBE' else V[s['vertex_index']] if s['strategy'] == 'VERTEX' else V[s['vertex_indices']].mean(0)
    return {k: (pos(b['head']), pos(b['tail'])) for k, b in bones.items()}
def regions():
    """唇・瞼・耳・爪：基準人体に付く領域図を、頂点の重みとして一度だけ読む（以後は幾何の属性。見た目の絵としては使わない）"""
    p = CACHE + '/regions.npz'
    if os.path.exists(p): return dict(np.load(p))
    from PIL import Image
    vt, F, FT, G, g = [], [], [], [], ''
    for l in open(W + '/3dobjs/base.obj'):
        if l[:3] == 'vt ': vt.append([float(x) for x in l.split()[1:3]])
        elif l[:2] == 'g ': g = l.split()[1]
        elif l[:2] == 'f ': q = [x.split('/') for x in l.split()[1:5]]; F.append([int(x[0]) - 1 for x in q]); FT.append([int(x[1]) - 1 for x in q]); G.append(g)
    vt, F, FT, m = np.array(vt), np.array(F), np.array(FT), np.array(G) == 'body'; out = {}
    for n in ('lips', 'eyelids', 'ears', 'fingernails', 'inside-mouth'):
        im = np.asarray(Image.open(W + f'/textures/mpfb_{n}.jpg').convert('L'), float) / 255; h, w = im.shape; uv = vt[FT[m]]; s = im[np.clip(((1 - uv[..., 1]) * h).astype(int), 0, h - 1), np.clip((uv[..., 0] * w).astype(int), 0, w - 1)]; a = np.zeros(19158); c = np.zeros(19158); np.add.at(a, F[m], s); np.add.at(c, F[m], 1); out[n] = a / np.maximum(c, 1)
    np.savez(p, **out); return out
def pose(V, bones, wts, rots, root):
    J = joints(V, bones); M = {}
    def get(k):
        if k not in M: b = bones[k]; h = J[k][0]; L = np.eye(4); R = rots.get(k, np.eye(3)); L[:3, :3] = R; L[:3, 3] = h - R @ h; M[k] = (get(b['parent']) if b['parent'] else root) @ L
        return M[k]
    for k in bones: get(k)
    A = np.zeros((len(V), 4, 4)); sw = np.zeros(len(V))
    for k, l in wts.items():
        if k in M and l: a = np.array(l); i = a[:, 0].astype(int); np.add.at(A, i, a[:, 1, None, None] * M[k]); np.add.at(sw, i, a[:, 1])
    z = sw < 1e-6; A[z] = root; sw[z] = 1; A /= sw[:, None, None]; return (A[:, :3, :3] @ V[:, :, None])[:, :, 0] + A[:, :3, 3], M, J, A
def align(a, b):
    a, b = norm(a), norm(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return rot([1, 0, 0], 180) if c < -.9999 else np.eye(3) + K + K @ K / (1 + c)
def solve(V, bones, spec):
    """角度ではなく『手首をどこへ、肘をどちらへ、手の甲をどちらへ』で姿勢を書く（体の座標、m）"""
    J = {k: (a * .1, b * .1) for k, (a, b) in joints(V, bones).items()}; R = dict(spec['rot']); G = {}
    def world(k):
        if not k: return np.eye(4)
        if k not in G: h = J[k][0]; r = R.get(k, np.eye(3)); L = np.eye(4); L[:3, :3] = r; L[:3, 3] = h - r @ h; G[k] = world(bones[k]['parent']) @ L
        return G[k]
    for s in 'RL':
        a = spec['arm'][s]; up = [f'upperarm01.{s}', f'upperarm02.{s}']; lo = [f'lowerarm01.{s}', f'lowerarm02.{s}']; wr = f'wrist.{s}'; S = J[up[0]][0]; El = J[lo[0]][0]; Wr = J[wr][0]; P = world(bones[up[0]]['parent']); Sw = (P @ np.append(S, 1))[:3]; T = np.array(a['wrist'], float); la, lb = np.linalg.norm(El - S), np.linalg.norm(Wr - El)
        d = T - Sw; D = np.linalg.norm(d); D2 = min(D, (la + lb) * .995); d = d / D; x = (la ** 2 - lb ** 2 + D2 ** 2) / (2 * D2); hh = np.sqrt(max(la ** 2 - x ** 2, 0)); pole = np.array(a['pole'], float); pole = norm(pole - d * (pole @ d)); E = Sw + d * x + pole * hh; T = Sw + d * D2; print(f'  腕 {s}: 手首まで {D:.3f} / 腕の長さ {la + lb:.3f}  肘', np.round(E, 3))
        Pr = P[:3, :3]; r0 = align(El - S, Pr.T @ (E - Sw)); rn = r0 @ norm(np.cross(El - S, Wr - El) + 1e-9); wn = norm(Pr.T @ np.cross(E - Sw, T - E)); ax = norm(Pr.T @ (E - Sw)); tw = np.degrees(np.arctan2(np.cross(rn, wn) @ ax, rn @ wn)); tw = (tw + 180) % 360 - 180; R[up[0]] = rot(ax, tw * .5) @ r0; G.pop(up[0], None); Pq = world(up[0])[:3, :3]; R[up[1]] = rot(norm(Pq.T @ (E - Sw)), tw * .5); G.pop(up[1], None); Pq = world(up[1])[:3, :3]; R[lo[0]] = align(Wr - El, Pq.T @ (T - E)); G.pop(lo[0], None)
        f0 = norm(J[f'finger3-1.{s}'][0] - Wr); n0 = norm(np.cross(J[f'finger2-1.{s}'][0] - Wr, J[f'finger5-1.{s}'][0] - Wr)) * (1 if s == 'L' else -1); fr = lambda p, b: np.stack([norm(p), norm(np.cross(b, p)), norm(np.cross(p, np.cross(b, p)))], 1); Hw = fr(np.array(a['point'], float), np.array(a['back'], float)) @ fr(f0, n0).T
        Pq = world(lo[0])[:3, :3]; loc = Pq.T @ Hw; axl = norm(Wr - El); q = np.array([loc[2, 1] - loc[1, 2], loc[0, 2] - loc[2, 0], loc[1, 0] - loc[0, 1]]); w = np.sqrt(max(1 + np.trace(loc), 1e-9)); tw = 2 * np.degrees(np.arctan2(q @ axl / w / 2, w / 2)); tw = (tw + 180) % 360 - 180; print(f'  前腕のひねり {tw:.0f}°'); R[lo[0]] = R[lo[0]] @ rot(axl, tw * .3); G.pop(lo[0], None); R[lo[1]] = rot(axl, tw * .5); G.pop(lo[1], None); Pq = world(lo[1])[:3, :3]; R[wr] = Pq.T @ Hw; G.pop(wr, None)
        for f in range(1, 6):
            c = a['curl'][f - 1]; sp = a['spread'][f - 1]; d0 = norm(J[f'finger{f}-3.{s}'][1] - J[f'finger{f}-1.{s}'][0]); fx = norm(np.cross(n0, d0)) if f > 1 else norm(np.cross(n0 * .35 + norm(J[f'finger2-1.{s}'][0] - J[f'finger5-1.{s}'][0]) * .9, d0))
            for k in range(3): R[f'finger{f}-{k + 1}.{s}'] = rot(fx, c[k]) @ (rot(n0, sp * (1 if s == 'L' else -1)) if k == 0 else np.eye(3))
    return R
# ---------------------------------------------- 網の細分
def compact(V, F, *att): u, inv = np.unique(F, return_inverse=True); return (V[u], inv.reshape(F.shape), u) + tuple(a[u] for a in att)
def catmull(V, F, *att):
    n = len(V); m = len(F); X = np.concatenate([V] + [a.reshape(n, -1) for a in att], 1); fc = X[F].mean(1); E = np.sort(np.stack([F, np.roll(F, -1, 1)], 2).reshape(-1, 2), 1); u, inv, cnt = np.unique(E[:, 0].astype(np.int64) * n + E[:, 1], return_inverse=True, return_counts=True); u = np.stack([u // n, u % n], 1); ne = len(u)
    mid = (X[u[:, 0]] + X[u[:, 1]]) / 2; fs = np.zeros((ne, X.shape[1])); np.add.at(fs, inv, fc[np.repeat(np.arange(m), 4)]); ep = np.where((cnt == 2)[:, None], (X[u[:, 0]] + X[u[:, 1]] + fs) / 4, mid); val = np.bincount(F.ravel(), minlength=n); Q = np.zeros_like(X); np.add.at(Q, F.ravel(), np.repeat(fc, 4, 0)); Rr = np.zeros_like(X); ev = np.bincount(u.ravel(), minlength=n); np.add.at(Rr, u.ravel(), np.repeat(mid, 2, 0))
    v_ = np.maximum(val, 1)[:, None]; e_ = np.maximum(ev, 1)[:, None]; vp = (Q / v_ + 2 * Rr / e_ + (v_ - 3) * X) / v_; b = cnt == 1; bv = np.zeros(n, bool); bv[u[b].ravel()] = True; bm = np.zeros_like(X); np.add.at(bm, u[b].ravel(), np.repeat(mid[b], 2, 0)); vp[bv] = (bm[bv] / 2 + X[bv]) / 2; vp[val == 0] = X[val == 0]
    ei = inv.reshape(m, 4) + n; ci = np.arange(m) + n + ne; pi = np.roll(ei, 1, 1); NF = np.stack([np.stack([F[:, k], ei[:, k], ci, pi[:, k]], 1) for k in range(4)], 1).reshape(-1, 4); Y = np.concatenate([vp, ep, fc]); out = [Y[:, :3]]; c = 3
    for a in att: w = a.reshape(n, -1).shape[1]; q = Y[:, c:c + w]; out.append(q if a.ndim > 1 else q[:, 0]); c += w
    return (out[0], NF) + tuple(out[1:])
def quadtris(F): return np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]])
def refine(P, I, want, att=(), it=6):
    """辺の目標長 want を超える辺だけを割る（割れ目は出ない）"""
    X = np.concatenate([P] + [a.reshape(len(P), -1) for a in att], 1)
    for _ in range(it):
        n = len(X); E = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]).astype(np.int64); u, inv = np.unique(E.min(1) * n + E.max(1), return_inverse=True); a, b = u // n, u % n; s = np.linalg.norm(X[a, :3] - X[b, :3], axis=1) > want((X[a] + X[b]) / 2)
        if s.sum() < 50: break
        nid = np.full(len(u), -1, np.int64); nid[s] = n + np.arange(s.sum()); X = np.concatenate([X, (X[a[s]] + X[b[s]]) / 2]); k = len(I); e = nid[inv]; e0, e1, e2 = e[:k], e[k:2 * k], e[2 * k:]; c = (e0 >= 0) + 2 * (e1 >= 0) + 4 * (e2 >= 0); v0, v1, v2 = I.T; out = [I[c == 0]]; T = lambda m, *t: out.append(np.stack([x[m] for x in t], 1))
        m = c == 1; T(m, v0, e0, v2); T(m, e0, v1, v2); m = c == 2; T(m, v1, e1, v0); T(m, e1, v2, v0); m = c == 4; T(m, v2, e2, v1); T(m, e2, v0, v1)
        for q, (A, B, C, x, y) in {3: (v0, v1, v2, e0, e1), 6: (v1, v2, v0, e1, e2), 5: (v2, v0, v1, e2, e0)}.items(): m = c == q; T(m, x, B, y); T(m, A, x, y); T(m, A, y, C)
        m = c == 7; T(m, v0, e0, e2); T(m, v1, e1, e0); T(m, v2, e2, e1); T(m, e0, e1, e2); I = np.concatenate(out)
    r = [X[:, :3]]; c = 3
    for a in att: w = a.reshape(len(a), -1).shape[1]; r.append(X[:, c:c + w] if a.ndim > 1 else X[:, c]); c += w
    return (r[0], I) + tuple(r[1:])
# ---------------------------------------------- 距離の場（髪・布・衣が体に触れるための手触り）
def bake(v, I, lo, hi, h, band=.12):
    from scipy.spatial import cKDTree
    N = vnormals(v, I); t = cKDTree(v); lo = np.asarray(lo, float); n = np.ceil((np.array(hi) - lo) / h).astype(int) + 1; g = np.stack(np.meshgrid(*[lo[k] + np.arange(n[k]) * h for k in range(3)], indexing='ij'), -1).reshape(-1, 3); d, i = t.query(g, k=3, distance_upper_bound=band, workers=-1); ok = np.isfinite(d[:, 0]); r = np.full(len(g), band); i = np.where(np.isfinite(d), i, i[:, :1]); i = np.where(ok[:, None], i, 0)
    s = ((g[:, None] - v[i]) * N[i]).sum(-1); sg = np.sign(s[:, 0] + .5 * s[:, 1] + .5 * s[:, 2]); pl = np.abs(s).min(1); q = np.where(d[:, 0] < 2 * h, np.minimum(d[:, 0], np.maximum(pl, d[:, 0] * .5)), d[:, 0]); r[ok] = (sg * q)[ok]; return dict(o=lo, h=float(h), g=r.reshape(n))
@nb.njit(cache=True)
def samp(g, o, h, x, y, z):
    a = (x - o[0]) / h; b = (y - o[1]) / h; c = (z - o[2]) / h; nx, ny, nz = g.shape; a = min(max(a, 0.0), nx - 1.001); b = min(max(b, 0.0), ny - 1.001); c = min(max(c, 0.0), nz - 1.001); i = int(a); j = int(b); k = int(c); a -= i; b -= j; c -= k
    return ((g[i, j, k] * (1 - a) + g[i + 1, j, k] * a) * (1 - b) + (g[i, j + 1, k] * (1 - a) + g[i + 1, j + 1, k] * a) * b) * (1 - c) + ((g[i, j, k + 1] * (1 - a) + g[i + 1, j, k + 1] * a) * (1 - b) + (g[i, j + 1, k + 1] * (1 - a) + g[i + 1, j + 1, k + 1] * a) * b) * c
@nb.njit(cache=True)
def grad(g, o, h, x, y, z):
    e = h * .8; a = samp(g, o, h, x + e, y, z) - samp(g, o, h, x - e, y, z); b = samp(g, o, h, x, y + e, z) - samp(g, o, h, x, y - e, z); c = samp(g, o, h, x, y, z + e) - samp(g, o, h, x, y, z - e); l = np.sqrt(a * a + b * b + c * c) + 1e-12; return a / l, b / l, c / l
def dist(f, p):
    from scipy.ndimage import map_coordinates
    p = np.asarray(p, float); return map_coordinates(f['g'], ((p.reshape(-1, 3) - f['o']) / f['h']).T, order=1, mode='nearest').reshape(p.shape[:-1])
@nb.njit(parallel=True, cache=True)
def pushout(X, g, o, h, mn):
    """線の束 X(本,点,3) を体の外へ押し出す"""
    for i in nb.prange(X.shape[0]):
        for k in range(1, X.shape[1]):
            for _ in range(2):
                sd = samp(g, o, h, X[i, k, 0], X[i, k, 1], X[i, k, 2])
                if sd < mn: gx, gy, gz = grad(g, o, h, X[i, k, 0], X[i, k, 1], X[i, k, 2]); X[i, k, 0] += gx * (mn - sd); X[i, k, 1] += gy * (mn - sd); X[i, k, 2] += gz * (mn - sd)
# ---------------------------------------------- 布の力学（XPBD）
@nb.njit(parallel=True, cache=True)
def _dist(X, W, nu, nv, du, dv, L0, comp, closed, par, axis):
    for i in nb.prange(nu):
        if axis == 0:
            if (i // du) % 2 != par: continue
            if i + du >= nu and not closed: continue
        i2 = (i + du) % nu
        for j in range(nv - dv):
            if axis == 1 and (j // dv) % 2 != par: continue
            a = i * nv + j; b = i2 * nv + j + dv; w = W[a] + W[b]
            if w == 0: continue
            dx = X[b, 0] - X[a, 0]; dy = X[b, 1] - X[a, 1]; dz = X[b, 2] - X[a, 2]; l = np.sqrt(dx * dx + dy * dy + dz * dz) + 1e-12; k = (l - L0[i, j]) / (l * (w + comp)); p = W[a] * k; q = W[b] * k; X[a, 0] += p * dx; X[a, 1] += p * dy; X[a, 2] += p * dz; X[b, 0] -= q * dx; X[b, 1] -= q * dy; X[b, 2] -= q * dz
@nb.njit(parallel=True, cache=True)
def _collide(X, Pv, W, g, o, h, thick, floor, fr):
    for i in nb.prange(len(X)):
        if W[i] == 0: continue
        sd = samp(g, o, h, X[i, 0], X[i, 1], X[i, 2])
        if sd < thick:
            gx, gy, gz = grad(g, o, h, X[i, 0], X[i, 1], X[i, 2]); d = thick - sd; X[i, 0] += gx * d; X[i, 1] += gy * d; X[i, 2] += gz * d; vx = X[i, 0] - Pv[i, 0]; vy = X[i, 1] - Pv[i, 1]; vz = X[i, 2] - Pv[i, 2]; q = vx * gx + vy * gy + vz * gz; tx = vx - q * gx; ty = vy - q * gy; tz = vz - q * gz; k = min(1.0, fr * d / (np.sqrt(tx * tx + ty * ty + tz * tz) + 1e-12)); X[i, 0] -= tx * k; X[i, 1] -= ty * k; X[i, 2] -= tz * k
        if X[i, 1] < floor: d = floor - X[i, 1]; X[i, 1] = floor; tx = X[i, 0] - Pv[i, 0]; tz = X[i, 2] - Pv[i, 2]; k = min(1.0, .7 * (d + 2e-5) / (np.sqrt(tx * tx + tz * tz) + 1e-12)); X[i, 0] -= tx * k; X[i, 2] -= tz * k
@nb.njit(parallel=True, cache=True)
def _self(X, W, nu, nv, r, out):
    n = len(X); inv = 1.0 / r; nh = 1 << 19; key = np.empty(n, np.int64)
    for i in nb.prange(n): key[i] = _h(int(np.floor(X[i, 0] * inv)), int(np.floor(X[i, 1] * inv)), int(np.floor(X[i, 2] * inv)), 0) & (nh - 1)
    st = np.zeros(nh + 1, np.int64)
    for i in range(n): st[key[i] + 1] += 1
    for i in range(nh): st[i + 1] += st[i]
    od = np.empty(n, np.int64); c = st[:-1].copy()
    for i in range(n): od[c[key[i]]] = i; c[key[i]] += 1
    r2 = r * r
    for i in nb.prange(n):
        cx = int(np.floor(X[i, 0] * inv)); cy = int(np.floor(X[i, 1] * inv)); cz = int(np.floor(X[i, 2] * inv)); ax = 0.0; ay = 0.0; az = 0.0; m = 0; iu = i // nv; iv = i % nv
        for a in range(-1, 2):
            for b in range(-1, 2):
                for d in range(-1, 2):
                    q = _h(cx + a, cy + b, cz + d, 0) & (nh - 1)
                    for t in range(st[q], st[q + 1]):
                        j = od[t]
                        if j == i: continue
                        du = abs(j // nv - iu); du = min(du, nu - du)
                        if du <= 2 and abs(j % nv - iv) <= 2: continue
                        ex = X[i, 0] - X[j, 0]; ey = X[i, 1] - X[j, 1]; ez = X[i, 2] - X[j, 2]; l2 = ex * ex + ey * ey + ez * ez
                        if l2 < r2 and l2 > 1e-14: l = np.sqrt(l2); k = .5 * (r - l) / l; ax += ex * k; ay += ey * k; az += ez * k; m += 1
        s = 1.0 / max(m, 1) ** .5; out[i, 0] = ax * s; out[i, 1] = ay * s; out[i, 2] = az * s
    for i in nb.prange(n):
        if W[i] > 0: X[i, 0] += out[i, 0]; X[i, 1] += out[i, 1]; X[i, 2] += out[i, 2]
def sim(X, W, nu, nv, rest, f, closed=True, T=2.5, dt=1 / 60, sub=12, g=9.8, shear=2e-7, bend=3e-6, thick=.003, floor=.004, selfr=None, damp=.012, pressure=0., fric=.35, wind=None):
    """rest=(横の休止長, 縦の休止長, 斜め)。W は逆質量（0=固定）。襞は描かず、余った布が自分で折れて生まれる"""
    X = np.ascontiguousarray(X, float).copy(); V = np.zeros_like(X); out = np.zeros_like(X); h = dt / sub; Lu, Lv, Ld = rest; G, o, hh = f['g'], f['o'], f['h']; Lu2 = Lu + np.roll(Lu, -1, 0); Lv2 = np.zeros_like(Lv); Lv2[:, :-1] = Lv[:, :-1] + Lv[:, 1:]; a = 1 / h ** 2; mv = (W > 0)[:, None]
    for t in range(int(T / dt)):
        for s in range(sub):
            Pv = X.copy(); V[:, 1] -= g * h * mv[:, 0]
            if wind is not None: V += np.asarray(wind) * h * mv
            if pressure: P = X.reshape(nu, nv, 3); du = np.roll(P, -1, 0) - np.roll(P, 1, 0); dv = np.zeros_like(P); dv[:, 1:-1] = P[:, 2:] - P[:, :-2]; N = np.cross(du, dv).reshape(-1, 3); V += N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-9) * pressure * h * mv
            X += V * h
            for par in (0, 1): _dist(X, W, nu, nv, 0, 1, Lv, 0., closed, par, 1)
            for par in (0, 1): _dist(X, W, nu, nv, 1, 0, Lu, 0., closed, par, 0)
            for par in (0, 1): _dist(X, W, nu, nv, 1, 1, Ld, shear * a, closed, par, 0)
            for par in (0, 1): _dist(X, W, nu, nv, 2, 0, Lu2, bend * a, closed, par, 0)
            for par in (0, 1): _dist(X, W, nu, nv, 0, 2, Lv2, bend * a, closed, par, 1)
            if selfr and s % 4 == 0: _self(X, W, nu, nv, selfr, out)
            _collide(X, Pv, W, G, o, hh, thick, floor, fric); V = (X - Pv) / h * (1 - damp); vm = np.linalg.norm(V, axis=1, keepdims=True); V *= np.minimum(1, 3.0 / np.maximum(vm, 1e-9))
        if t % 60 == 0: print('   布', t, '平均の速さ', round(float(np.abs(V).mean()), 4), flush=True)
    return X
def upsample(X, nu, nv, ku=2, kv=2):
    """周方向に閉じた布の格子を滑らかに細かくする"""
    from scipy.ndimage import map_coordinates
    P = X.reshape(nu, nv, 3); Q = np.concatenate([P[-4:], P, P[:4]]); n2 = int(round(nu * ku)); m2 = int(round((nv - 1) * kv)) + 1; U, V = np.meshgrid(np.arange(n2) * nu / n2 + 4, np.linspace(0, nv - 1, m2), indexing='ij'); return np.stack([map_coordinates(Q[..., c], [U, V], order=3, mode='nearest') for c in range(3)], -1).reshape(-1, 3), n2, m2
def gridtris(nu, nv, closed=True): i = np.arange(nu if closed else nu - 1)[:, None]; j = np.arange(nv - 1)[None]; q = lambda i, j: (i % nu) * nv + j; return np.stack([q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j), q(i + 1, j + 1), q(i, j + 1)], -1).reshape(-1, 3)

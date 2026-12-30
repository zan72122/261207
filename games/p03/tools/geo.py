# 造形の道具箱。Y が上、単位は m。面ごとに素材番号(配列テクスチャの層)と色を持ち、最後に光の届き方(AO)を頂点へ焼く
import numpy as np, json, os
WOOD, NEWWOOD, KAYA, ARAKABE, SHIKKUI, ISHIGAKI, IWA, SUGI, SAKURA, TAKE, KAGO, NUNO = range(12)
TAU = np.pi * 2
def lin(c): c = np.asarray(c, float); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def hexc(h): return lin([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
def norm(v, ax=-1): return v / np.maximum(np.linalg.norm(v, axis=ax, keepdims=True), 1e-9)
def rot(ax, a):
    c, s = np.cos(a), np.sin(a); return {'x': np.array([[1, 0, 0], [0, c, -s], [0, s, c]]), 'y': np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]), 'z': np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])}[ax]
def basis(d, up=(0, 1, 0)):  # d を y 軸に向ける回転
    d = norm(np.asarray(d, float)); up = np.asarray(up, float)
    if abs(d @ up) > .98: up = np.array([1., 0, 0])
    x = norm(np.cross(up, d)); z = np.cross(x, d); return np.stack([x, d, z], 1)
class Mesh:
    def __init__(s, seed=1): s.P, s.N, s.UV, s.L, s.C, s.I = [], [], [], [], [], []; s.n = 0; s.r = np.random.default_rng(seed); s.M = np.eye(3); s.T = np.zeros(3); s.stack = []
    def push(s, t=(0, 0, 0), R=None, k=1): s.stack.append((s.M, s.T)); s.T = s.T + s.M @ np.asarray(t, float); s.M = s.M @ ((np.eye(3) if R is None else R) * k); return s
    def pop(s): s.M, s.T = s.stack.pop(); return s
    def raw(s, p, n, uv, idx, layer, col, var=0):
        p, n, uv, idx = np.asarray(p, float), np.asarray(n, float), np.asarray(uv, float), np.asarray(idx, int).reshape(-1, 3); m = len(p); col = np.asarray(col, float); col = np.broadcast_to(col, (m, 3)) if col.ndim == 1 else col
        if var: col = col * (1 + s.r.normal(0, var))
        s.P.append(p @ s.M.T + s.T); s.N.append(norm(n @ np.linalg.inv(s.M))); s.UV.append(uv); s.L.append(np.full(m, layer)); s.C.append(np.clip(col, 0, 1)); s.I.append(idx + s.n); s.n += m; return s
    def add(s, o):
        p, n, uv, l, c, i = o.get(); a = p @ s.M.T + s.T; s.P.append(a); s.N.append(norm(n @ np.linalg.inv(s.M))); s.UV.append(uv); s.L.append(l); s.C.append(c); s.I.append(i + s.n); s.n += len(p); return s
    def get(s): return [np.concatenate(k) for k in (s.P, s.N, s.UV, s.L, s.C, s.I)]
    # 面取りした角材。木目は長い辺に沿う
    def box(s, c, size, layer=WOOD, col=(1, 1, 1), bev=.012, R=None, var=.07, uvs=None, taper=0):
        h = np.asarray(size, float) / 2; b = min(bev, h.min() * .45); long = int(np.argmax(h)); P, N, U, I = [], [], [], []; off = s.r.random(2) * 3; sc = uvs or (.5 if layer in (WOOD, NEWWOOD) else 1 / 1.3)
        cid = {}
        for ax in range(3):
            for sg in (-1, 1):
                a, d = (ax + 1) % 3, (ax + 2) % 3
                if a != long and d == long: a, d = d, a
                elif ax == long: pass
                k = len(P)
                for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                    q = np.zeros(3); q[ax] = sg * h[ax]; q[a] = u * (h[a] - b); q[d] = v * (h[d] - b); n = np.zeros(3); n[ax] = sg; cid[(ax, sg, int(np.sign(q[0])), int(np.sign(q[1])), int(np.sign(q[2])))] = len(P); P.append(q); N.append(n); U.append([q[a] * sc + off[0], q[d] * sc * (2 if layer in (WOOD, NEWWOOD) else 1) + off[1]])
                f = [k, k + 1, k + 2, k, k + 2, k + 3]; 
                if np.dot(np.cross(P[k + 1] - P[k], P[k + 2] - P[k]), N[k]) < 0: f = [k, k + 2, k + 1, k, k + 3, k + 2]
                I += f
        def tri(a, b_, c_):
            if np.dot(np.cross(P[b_] - P[a], P[c_] - P[a]), P[a] + P[b_] + P[c_]) < 0: b_, c_ = c_, b_
            I.extend([a, b_, c_])
        for ax in range(3):  # 稜線
            a, d = (ax + 1) % 3, (ax + 2) % 3
            for u in (-1, 1):
                for v in (-1, 1):
                    q = []
                    for w in (-1, 1):
                        sgn = [0, 0, 0]; sgn[ax] = w; sgn[a] = u; sgn[d] = v; q.append((cid[(a, u, *sgn)], cid[(d, v, *sgn)]))
                    tri(q[0][0], q[0][1], q[1][1]); tri(q[0][0], q[1][1], q[1][0])
        for u in (-1, 1):
            for v in (-1, 1):
                for w in (-1, 1): tri(cid[(0, u, u, v, w)], cid[(1, v, u, v, w)], cid[(2, w, u, v, w)])
        P = np.array(P); N = np.array(N)
        if taper: k = 1 - taper * (P[:, 1] / h[1] * .5 + .5); P[:, 0] *= k; P[:, 2] *= k
        R = np.eye(3) if R is None else R; return s.raw(P @ R.T + np.asarray(c, float), N @ R.T, U, I, layer, col, var)
    def beam(s, a, b, w, t=None, layer=WOOD, col=(1, 1, 1), bev=.012, up=(0, 1, 0), var=.07):
        a, b = np.asarray(a, float), np.asarray(b, float); return s.box((a + b) / 2, (w, np.linalg.norm(b - a), t or w), layer, col, bev, basis(b - a, up), var)
    # 曲線に沿う筒。rad は点ごと、prof は断面(角度→倍率)
    def tube(s, pts, rad, seg=8, layer=WOOD, col=(1, 1, 1), uv=(1, 1), cap=True, var=.05, squash=None, twist=0, colend=None, smooth_cap=False):
        pts = np.asarray(pts, float); n = len(pts); rad = np.broadcast_to(np.asarray(rad, float), (n,)); t = norm(np.gradient(pts, axis=0)); ref = np.array([1., 0, 0]) if abs(t[0][0]) < .9 else np.array([0, 0, 1.]); P, N, U, C = [], [], [], []; L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]); w = np.linspace(0, TAU, seg + 1); off = s.r.random(2)
        for i in range(n):
            a = norm(ref - t[i] * (ref @ t[i])); b = np.cross(t[i], a); ref = a; k = np.ones(seg + 1) if squash is None else np.asarray(squash(w, i / (n - 1))); d = np.cos(w + twist)[:, None] * a + np.sin(w + twist)[:, None] * b; P.append(pts[i] + d * (rad[i] * k)[:, None]); N.append(d); U.append(np.stack([w / TAU * uv[0] + off[0], np.full(seg + 1, L[i] * uv[1] + off[1])], 1)); C.append(np.broadcast_to(np.asarray(col, float) if colend is None else np.asarray(col) + (np.asarray(colend) - np.asarray(col)) * i / (n - 1), (seg + 1, 3)))
        P, N, U, C = map(np.concatenate, (P, N, U, C)); I = []; m = seg + 1
        for i in range(n - 1):
            for j in range(seg): a = i * m + j; I += [a, a + 1, a + m, a + 1, a + m + 1, a + m]
        I = np.array(I).reshape(-1, 3); dr = np.gradient(rad, np.maximum(L, 1e-6) if n > 2 else [0, max(L[-1], 1e-6)]); N = norm(N - np.repeat(t * dr[:, None], m, 0)); f = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); fl = (f * N[I[:, 0]]).sum(1).sum() < 0; I = I[:, ::-1] if fl else I; s.raw(P, N, U, I, layer, C, var)
        if cap:
            for i, sg in ((0, -1), (n - 1, 1)):
                if rad[i] < .003: continue
                c = P[i * m:i * m + seg]; q = np.vstack([c, pts[i] + t[i] * sg * (rad[i] * .3 if smooth_cap else 0)]); I2 = np.array([[j, (j + 1) % seg, seg] for j in range(seg)]); g = np.cross(q[I2[:, 1]] - q[I2[:, 0]], q[I2[:, 2]] - q[I2[:, 0]]).sum(0) @ t[i] * sg; I2 = I2 if g > 0 else I2[:, ::-1]; s.raw(q, np.tile(t[i] * sg, (seg + 1, 1)), (q - pts[i])[:, [0, 2]] * 2 + .5, I2, layer, C[i * m] * 1.0, 0)
        return s
    def lathe(s, prof, seg=20, layer=SHIKKUI, col=(1, 1, 1), uv=(3, 2), var=0, wob=0, smooth=True, cols=None):  # 回転体。prof=[(r,y)...] 外側を下から上へ
        prof = np.asarray(prof, float); w = np.linspace(0, TAU, seg + 1); n = len(prof); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(prof, axis=0), axis=1))]); tg = np.gradient(prof, axis=0); nr = norm(np.stack([tg[:, 1], -tg[:, 0]], 1)); P = np.zeros((n, seg + 1, 3)); N = P.copy(); U = np.zeros((n, seg + 1, 2)); k = 1 + wob * np.sin(w * 3 + 1) + wob * .6 * np.sin(w * 5)
        P[..., 0] = prof[:, :1] * np.cos(w) * k; P[..., 2] = prof[:, :1] * np.sin(w) * k; P[..., 1] = prof[:, 1:2]; N[..., 0] = nr[:, :1] * np.cos(w); N[..., 2] = nr[:, :1] * np.sin(w); N[..., 1] = nr[:, 1:2]; U[..., 0] = w / TAU * uv[0]; U[..., 1] = L[:, None] * uv[1]
        a = (np.arange(n - 1)[:, None] * (seg + 1) + np.arange(seg)).ravel(); I = np.concatenate([np.stack([a, a + seg + 1, a + 1], 1), np.stack([a + 1, a + seg + 1, a + seg + 2], 1)]); c = np.asarray(col, float) if cols is None else np.repeat(np.asarray(cols, float), seg + 1, 0); return s.raw(P.reshape(-1, 3), N.reshape(-1, 3), U.reshape(-1, 2), I, layer, c, var)
    def grid(s, f, nu, nv, layer, col=(1, 1, 1), uv=(1, 1), flip=False, var=0, colf=None):  # 媒介変数の面 f(u,v)→(…,3)
        u, v = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1)); P = f(u, v); e = 1e-3; du = f(np.minimum(u + e, 1), v) - f(np.maximum(u - e, 0), v); dv = f(u, np.minimum(v + e, 1)) - f(u, np.maximum(v - e, 0)); N = np.cross(du, dv); N = norm(-N if flip else N); a = (np.arange(nv)[:, None] * (nu + 1) + np.arange(nu)).ravel(); I = np.concatenate([np.stack([a, a + 1, a + nu + 1], 1), np.stack([a + 1, a + nu + 2, a + nu + 1], 1)]); I = I[:, ::-1] if flip else I
        return s.raw(P.reshape(-1, 3), N.reshape(-1, 3), np.stack([u.ravel() * uv[0], v.ravel() * uv[1]], 1), I, layer, col if colf is None else colf(u, v).reshape(-1, 3), var)
    def trimesh(s, V, F, N, layer, col, uvs=.8, tri=True):  # 有機形。法線の向きで箱状に貼る
        if tri:
            k = np.argmax(np.abs(N), 1); U = np.where((k == 0)[:, None], V[:, [2, 1]], np.where((k == 1)[:, None], V[:, [0, 2]], V[:, [0, 1]])) * uvs
        else: U = V[:, :2] * uvs
        return s.raw(V, N, U, F, layer, col)
def curve(p, n=8):
    p = np.asarray(p, float); o = []
    for i in range(len(p) - 1):
        a, b, c, d = p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, len(p) - 1)]
        for t in np.arange(n) / n: o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    o.append(p[-1]); return np.array(o)
# ── 距離関数→メッシュ（岩・人・動物）
def field(f, lo, hi, step, target=None):
    from skimage.measure import marching_cubes; import fast_simplification
    lo, hi = np.asarray(lo, float), np.asarray(hi, float); n = np.ceil((hi - lo) / step).astype(int) + 1; ax = [lo[i] + np.arange(n[i]) * step for i in range(3)]; D = np.empty(n, 'f4')
    for i in range(0, n[0], 16): X = np.stack(np.meshgrid(ax[0][i:i + 16], ax[1], ax[2], indexing='ij'), -1); D[i:i + 16] = f(X.reshape(-1, 3)).reshape(X.shape[:3])
    V, F, _, _ = marching_cubes(D, 0, spacing=(step,) * 3); V = V + lo; F = F[:, ::-1] if True else F
    if target and len(F) > target: V, F = fast_simplification.simplify(V.astype('f4'), F.astype('i4'), target_reduction=1 - target / len(F), agg=3)
    e = step * .5; N = norm(np.stack([f(V + np.eye(3)[i] * e) - f(V - np.eye(3)[i] * e) for i in range(3)], 1)); g = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); 
    if (g * N[F[:, 0]]).sum() < 0: F = F[:, ::-1]
    return np.asarray(V, float), np.asarray(F, int), N
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def ell(p, c, r): q = (p - np.asarray(c)) / np.asarray(r); k0 = np.linalg.norm(q, axis=1); k1 = np.linalg.norm(q / np.asarray(r), axis=1); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def cap(p, a, b, ra, rb=None):
    a, b = np.asarray(a, float), np.asarray(b, float); rb = ra if rb is None else rb; ab = b - a; t = np.clip(((p - a) @ ab) / max(ab @ ab, 1e-9), 0, 1); return np.linalg.norm(p - a - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)
_G = np.random.default_rng(11).random((32, 32, 32)) * 2 - 1
def noise3(p):
    i = np.floor(p).astype(int); f = p - i; f = f * f * (3 - 2 * f); o = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): o = o + _G[(i[:, 0] + a) & 31, (i[:, 1] + b) & 31, (i[:, 2] + c) & 31] * (f[:, 0] if a else 1 - f[:, 0]) * (f[:, 1] if b else 1 - f[:, 1]) * (f[:, 2] if c else 1 - f[:, 2])
    return o
def fbm3(p, o=4): return sum(noise3(p * 2 ** i + i * 7.7) * .5 ** i for i in range(o)) / 1.9
# ── AO：半球へ光線を飛ばし、届いた割合を頂点へ
def bake_ao(P, N, I, ground=True, rays=64, dist=2.2, extra=None):
    import trimesh; V, F = P, I
    if ground: g = 60; V = np.vstack([V, [[-g, 0, -g], [g, 0, -g], [g, 0, g], [-g, 0, g]]]); k = len(P); F = np.vstack([F, [[k, k + 2, k + 1], [k, k + 3, k + 2]]])
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    ri = RayMeshIntersector(trimesh.Trimesh(V, F, process=False)); r = np.random.default_rng(5); u = (np.arange(rays) + .5) / rays; ph = np.arange(rays) * 2.39996; d = np.stack([np.sqrt(u) * np.cos(ph), np.sqrt(1 - u), np.sqrt(u) * np.sin(ph)], 1); ao = np.zeros(len(P)); B = 4096
    up = np.where(np.abs(N[:, 1:2]) < .9, [[0, 1., 0]], [[1., 0, 0]]); X = norm(np.cross(up, N)); Z = np.cross(X, N); a = r.random(len(P)) * TAU; X, Z = X * np.cos(a)[:, None] + Z * np.sin(a)[:, None], Z * np.cos(a)[:, None] - X * np.sin(a)[:, None]
    for k in range(0, len(P), B):
        D = d[None, :, 0, None] * X[k:k + B, None] + d[None, :, 1, None] * N[k:k + B, None] + d[None, :, 2, None] * Z[k:k + B, None]; O = np.repeat(P[k:k + B] + N[k:k + B] * .006, rays, 0); D = D.reshape(-1, 3); hit, ray, _ = ri.intersects_location(O, D, multiple_hits=False); t = np.full(len(O), 1e9); t[ray] = np.linalg.norm(hit - O[ray], axis=1); ao[k:k + B] = np.clip((t / dist) ** .6, 0, 1).reshape(-1, rays).mean(1)
    return ao
def pack(models, out, ao=True):  # models: {名: (Mesh, opts)}
    blob, meta = bytearray(), {}
    for name, (m, o) in models.items():
        p, n, uv, l, c, i = m.get(); c = c.copy(); k = l == 10; c[k] = np.clip(c[k] * (.86, .98, 1.35), 0, 1); a = bake_ao(p, n, i, o.get('ground', True), dist=o.get('dist', 2.2)) if ao and o.get('ao', True) else np.ones(len(p)); a = np.clip(a * 1.12, .06, 1)
        nq = np.zeros((len(p), 4), 'i1'); nq[:, :3] = np.round(n * 127); nq[:, 3] = l; cq = np.zeros((len(p), 4), 'u1'); cq[:, :3] = np.round(np.sqrt(np.clip(c, 0, 1)) * 255); cq[:, 3] = np.round(a * 255); e = {'v': len(p), 'i': int(i.size), 'o': len(blob), 'lo': np.round(p.min(0), 3).tolist(), 'hi': np.round(p.max(0), 3).tolist()}; e.update(o.get('meta', {}))
        blob += p.astype('<f4').tobytes() + nq.tobytes() + uv.astype('<f4').tobytes() + cq.tobytes()
        if 'skin' in o: si, sw = o['skin']; blob += np.asarray(si, 'u1').tobytes() + np.round(np.asarray(sw) * 255).astype('u1').tobytes(); e['skin'] = 1
        blob += i.astype('<u4').tobytes(); meta[name] = e
    h = json.dumps(meta, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); os.makedirs(os.path.dirname(out), exist_ok=True); open(out, 'wb').write(len(h).to_bytes(4, 'little') + h + bytes(blob)); return meta

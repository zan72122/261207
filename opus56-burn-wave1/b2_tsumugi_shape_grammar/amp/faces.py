"""面を作る道具。返り値は (P, I)＝頂点(n,3)と三角形(m,3)。単位はメートル、Y が上。"""
import numpy as np, numba as nb
from kit import normals, norm, spline, rot, ss, lch, fbm, cell, mesh as _wmesh
from witness import refine as _refine
def tri_grid(nu, nv, cu=False, cv=False):
    i = np.arange(nu if cu else nu - 1)[:, None]; j = np.arange(nv if cv else nv - 1)[None]; q = lambda i, j: (i % nu) * nv + (j % nv)
    return np.stack([q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j), q(i + 1, j + 1), q(i, j + 1)], -1).reshape(-1, 3)
def surf(f, nu, nv, cu=False, cv=False):
    """媒介変数の面。f(U,V)->(...,3)、U,V は 0..1 の格子。cu/cv=周期"""
    u = np.arange(nu) / nu if cu else np.linspace(0, 1, nu); v = np.arange(nv) / nv if cv else np.linspace(0, 1, nv); U, V = np.meshgrid(u, v, indexing='ij'); return np.asarray(f(U, V), float).reshape(-1, 3), tri_grid(nu, nv, cu, cv)
def lathe(prof, n=48, mod=None, sub=0):
    """回転体。prof=[(半径,高さ)...]。mod(角度rad, 高さの割合0..1)->半径の倍率（縦溝や肋）。sub>0 で輪郭を滑らかに sub 点へ"""
    p = np.asarray(prof, float); p = spline(np.c_[p, 0 * p[:, :1]], sub)[:, :2] if sub else p; t = np.linspace(0, 1, len(p)); th = np.arange(n) * 2 * np.pi / n; T, K = np.meshgrid(th, t, indexing='ij'); r = np.broadcast_to(p[:, 0][None] * (mod(T, K) if mod else 1.0), T.shape)
    return np.stack([np.sin(T) * r, np.broadcast_to(p[:, 1], r.shape), np.cos(T) * r], -1).reshape(-1, 3), tri_grid(n, len(p), True)[:, ::-1]
def frames(path, up=(0, 1, 0), mode='up', closed=False):
    """線に沿う枠 (接線T, 横S, 立ちU)。mode='up'=上を保つ（建築）、'pt'=ねじれない平行移動（植物）"""
    P = np.asarray(path, float); T = norm(np.roll(P, -1, 0) - np.roll(P, 1, 0)) if closed else norm(np.gradient(P, axis=0))
    if mode == 'up': S = np.cross(T, np.asarray(up, float)); bad = np.linalg.norm(S, axis=1) < 1e-6; S[bad] = np.cross(T[bad], [1., 0, 0]); S = norm(S); return T, S, np.cross(S, T)
    a = np.array([1., 0, 0]) if abs(T[0, 0]) < .8 else np.array([0, 0, 1.]); u = norm(np.cross(T[0], a)); U = np.zeros_like(P)
    for k in range(len(P)): u = u - T[k] * (u @ T[k]); u = u / (np.linalg.norm(u) + 1e-12); U[k] = u
    return T, np.cross(T, U), U
def circle(r=1.0, n=12): a = np.arange(n) * 2 * np.pi / n; return np.stack([np.cos(a), np.sin(a)], 1) * r
def sweep(path, prof, closed=False, open_prof=False, up=(0, 1, 0), mode='up', scale=None, twist=None, caps=True):
    """線 path(n,3) に沿って断面 prof(m,2)=(横,立ち) を運ぶ。scale=(n,)|(n,2)、twist=(n,)rad"""
    P = np.asarray(path, float); q = np.asarray(prof, float); n, m = len(P), len(q); T, S, U = frames(P, up, mode, closed); s = np.ones((n, 2)) if scale is None else np.broadcast_to(np.asarray(scale, float).reshape(n, -1), (n, 2)); a = np.zeros(n) if twist is None else np.asarray(twist, float)
    x = q[None, :, 0] * s[:, :1]; y = q[None, :, 1] * s[:, 1:]; ca, sa = np.cos(a)[:, None], np.sin(a)[:, None]; X = P[:, None] + S[:, None] * (x * ca - y * sa)[..., None] + U[:, None] * (x * sa + y * ca)[..., None]; V = X.reshape(-1, 3); I = tri_grid(n, m, closed, not open_prof)
    if caps and not closed and not open_prof:
        c = len(V); V = np.concatenate([V, P[:1], P[-1:]]); j = np.arange(m); k = (j + 1) % m; I = np.concatenate([I, np.stack([0 * j + c, k, j], 1), np.stack([0 * j + c + 1, (n - 1) * m + j, (n - 1) * m + k], 1)])
    return V, I
def tube(path, r, n=8, mode='pt', **k):
    r = np.broadcast_to(np.asarray(r, float), (len(path),)); return sweep(path, circle(1.0, n), scale=r, mode=mode, **k)
def box(x, y, z, bevel=0.0, base=True):
    """中心が原点（base=True なら底が y=0）の箱。bevel=面取り"""
    b = min(bevel, .49 * min(x, y, z)); s = np.array([x, y, z]) / 2
    if b <= 0:
        P = np.array([[i, j, k] for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)], float) * s; I = np.array([[0, 1, 3], [0, 3, 2], [4, 6, 7], [4, 7, 5], [0, 4, 5], [0, 5, 1], [2, 3, 7], [2, 7, 6], [0, 2, 6], [0, 6, 4], [1, 5, 7], [1, 7, 3]])
    else:
        from scipy.spatial import ConvexHull
        c = np.array([[i, j, k] for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)], float); P = np.concatenate([c * (s - b * (1 - np.eye(3)[a])) for a in range(3)]); h = ConvexHull(P); I = h.simplices; n = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); f = (n * P[I].mean(1)).sum(1) < 0; I = np.where(f[:, None], I[:, ::-1], I)
    P = P + [0, s[1], 0] if base else P; return P, I
def earcut(poly):
    """単純多角形(n,2)→三角形"""
    p = np.asarray(poly, float); n = len(p); area = .5 * np.sum(p[:, 0] * np.roll(p[:, 1], -1) - np.roll(p[:, 0], -1) * p[:, 1]); idx = list(range(n)) if area > 0 else list(range(n))[::-1]; out = []; cr = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); g = 0
    while len(idx) > 3 and g < 20000:
        ok = False
        for k in range(len(idx)):
            i, j, l = idx[k - 1], idx[k], idx[(k + 1) % len(idx)]; a, b, c = p[i], p[j], p[l]
            if cr(a, b, c) <= 1e-14: continue
            q = p[[t for t in idx if t not in (i, j, l)]]; s1 = (b[0] - a[0]) * (q[:, 1] - a[1]) - (b[1] - a[1]) * (q[:, 0] - a[0]); s2 = (c[0] - b[0]) * (q[:, 1] - b[1]) - (c[1] - b[1]) * (q[:, 0] - b[0]); s3 = (a[0] - c[0]) * (q[:, 1] - c[1]) - (a[1] - c[1]) * (q[:, 0] - c[0])
            if ((s1 >= 0) & (s2 >= 0) & (s3 >= 0)).any(): continue
            out.append((i, j, l)); idx.pop(k); ok = True; break
        g += 1
        if not ok: idx.pop(0)
    out.append(tuple(idx[:3])); return np.array(out)
def extrude(poly, h, bevel=0.0):
    """平面図形 poly(n,2)=(x,z) を y=0..h へ押し出す（上縁に面取り）"""
    p = np.asarray(poly, float); n = len(p); I2 = earcut(p); c = p.mean(0); L = [(p, 0.0)]
    if bevel > 0: e = norm(np.roll(p, -1, 0) - np.roll(p, 1, 0)); nr = np.stack([e[:, 1], -e[:, 0]], 1); nr = nr * np.sign(((p - c) * nr).sum()); L += [(p, h - bevel), (p - nr * bevel, h)]
    else: L += [(p, h)]
    V = np.concatenate([np.c_[q[:, 0], np.full(n, y), q[:, 1]] for q, y in L]); m = len(L); G = []
    for k in range(m - 1): i = np.arange(n); j = (i + 1) % n; G += [np.stack([k * n + i, k * n + j, (k + 1) * n + j], 1), np.stack([k * n + i, (k + 1) * n + j, (k + 1) * n + i], 1)]
    return V, np.concatenate(G + [I2 + (m - 1) * n, I2[:, ::-1]])
def arch(w, h, spring=.5, kind='point', n=48):
    """アーチの線（xy 平面、中心 x=0、足元 y=0）。kind: round / point(尖頭) / ogee(葱花) / shell(三つ葉)。spring=起拱点の高さの割合"""
    y0 = h * spring; H = h - y0; t = np.linspace(0, 1, n)
    if kind == 'round': a = np.pi * t; x, y = -np.cos(a) * w / 2, y0 + np.sin(a) * H
    elif kind == 'point': R = (H * H + (w / 2) ** 2) / w; am = np.arcsin(min(H / R, 1.)); a = am * np.minimum(2 * t, 2 - 2 * t); x = (w / 2 - R + R * np.cos(a)) * np.where(t < .5, -1, 1); y = y0 + R * np.sin(a)
    elif kind == 'ogee': u = 1 - np.abs(2 * t - 1); x = np.sign(t - .5) * w / 2 * (1 - ss(0, 1, u) * .55 - .45 * u ** 2.2); y = y0 + H * (.62 * np.sin(u * np.pi / 2) + .38 * u ** 5)
    else: a = np.pi * t; r = 1 + .10 * np.abs(np.sin(3 * a)); x, y = -np.cos(a) * w / 2 * r / r.max(), y0 + np.sin(a) * H * r
    X = np.concatenate([[-w / 2], x, [w / 2]]); Y = np.concatenate([[0], y, [0]]); return np.stack([X, Y, 0 * X], 1)
def adapt(P, I, edge, att=(), it=7):
    """辺が edge（数値 か f(P)->(n,)）より長い所だけ割る。att=頂点属性も一緒に運ぶ"""
    f = edge if callable(edge) else (lambda q: np.full(len(q), float(edge))); r = _refine(np.asarray(P, float), np.asarray(I), lambda X: f(X[:, :3]), att, it); return (r[0].astype(float),) + tuple(r[1:])
def displace(P, I, d):
    """法線方向へ d(P)->(n,) だけ動かす"""
    N = normals(P, I).astype(float); return P + N * np.asarray(d(P) if callable(d) else d)[:, None], I
def xf(P, M): M = np.asarray(M, float).reshape(3, 4); return np.asarray(P, float) @ M[:, :3].T + M[:, 3]
def TRS(p=(0, 0, 0), yaw=0.0, s=1.0, R=None):
    """3x4 変換：位置・Y軸まわりの向き(度)・倍率（数 か (x,y,z)）"""
    A = (rot([0, 1, 0], yaw) if R is None else np.asarray(R, float)) * np.broadcast_to(np.asarray(s, float), (3,)); return np.c_[A, np.asarray(p, float)]
def TRSn(P, yaw=0.0, s=1.0, up=None):
    """たくさんの変換を一度に (n,3,4)。yaw, s は (n,)、up=(n,3) なら上向きをその法線へ寄せる"""
    P = np.asarray(P, float).reshape(-1, 3); n = len(P); a = np.radians(np.broadcast_to(yaw, (n,))); s = np.broadcast_to(np.asarray(s, float).reshape(-1, 1) if np.ndim(s) < 2 else s, (n, 3)); U = np.broadcast_to(norm(up) if up is not None else np.array([0, 1., 0]), (n, 3)); f = np.stack([np.sin(a), 0 * a, np.cos(a)], 1); X = norm(np.cross(U, f)); Z = np.cross(X, U); return np.concatenate([np.stack([X * s[:, :1], U * s[:, 1:2], Z * s[:, 2:]], -1), P[:, :, None]], -1)
def mul(A, B):
    """3x4 変換の合成 A∘B（どちらも (...,3,4)）"""
    A, B = np.asarray(A, float), np.asarray(B, float); R = A[..., :3] @ B[..., :3]; t = (A[..., :3] @ B[..., 3:]) + A[..., 3:]; return np.concatenate([R, t], -1)
@nb.njit(cache=True)
def _crease(I, FN, FA, st, ad, c):
    N = np.zeros((len(I), 3, 3), np.float32)
    for f in range(len(I)):
        for k in range(3):
            v = I[f, k]; x = 0.0; y = 0.0; z = 0.0
            for t in range(st[v], st[v + 1]):
                g = ad[t]
                if FN[f, 0] * FN[g, 0] + FN[f, 1] * FN[g, 1] + FN[f, 2] * FN[g, 2] > c: x += FN[g, 0] * FA[g]; y += FN[g, 1] * FA[g]; z += FN[g, 2] * FA[g]
            l = np.sqrt(x * x + y * y + z * z) + 1e-20; N[f, k, 0] = x / l; N[f, k, 1] = y / l; N[f, k, 2] = z / l
    return N
def crease(P, I, deg=38, *att):
    """折れ目の角度より鋭い稜で法線を分ける。返り値 (P, I, N, *att)"""
    P = np.asarray(P, float); I = np.asarray(I, np.int64); n = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); a = np.linalg.norm(n, axis=1); k = a > 1e-16; I, n, a = I[k], n[k], a[k]; o = np.argsort(I.ravel(), kind='stable'); ad = o // 3; st = np.concatenate([[0], np.cumsum(np.bincount(I.ravel(), minlength=len(P)))]); N = _crease(I, n / a[:, None], a, st, ad, np.cos(np.radians(deg))).reshape(-1, 3)
    q = np.round(N * 120).astype(np.int64) + 128; key = I.ravel() * (1 << 24) + (q[:, 0] << 16) + (q[:, 1] << 8) + q[:, 2]; _, fi, inv = np.unique(key, return_index=True, return_inverse=True); v = I.ravel()[fi]; return (P[v], inv.reshape(-1, 3), N[fi]) + tuple(np.asarray(x)[v] for x in att) + (k,)
def tone(P, base, dL=.02, dC=.006, dh=4.0, f=1.0, seed=0, oct=3):
    """OKLCH の基準色に、場所でゆらぐ濃淡・彩度・色相を与えた頂点色。base=(L,C,h)。f=ゆらぎの細かさ(1/m)"""
    a, b, c = (fbm(P, f * k, oct, seed + i) for i, k in enumerate((1, .6, .37))); L, C, h = base; return lch(np.clip(L + 2 * dL * a, .05, .97), np.maximum(C + 2 * dC * b, .006), h + 2 * dh * c)
class Geo:
    """網の束。部品を add で足し、save で1枚の網（三角形ごとに物質を持てる）にする"""
    def __init__(s): s.V, s.F, s.K, s.A, s.S, s.m, s.n = [], [], [], [], [], [], 0
    def add(s, PI, mat='pearl', col=None, M=None, aux=None):
        """PI=(P,I)。col=(L,C,h) か (n,3)線形RGB か None。aux=(粗さの増分, 艶の増分, 真珠層を消す量, 膜厚の増分)。M=3x4変換"""
        P, I = np.asarray(PI[0], float), np.asarray(PI[1], np.int64)
        if M is not None: P = xf(P, M)
        c = np.ones((len(P), 3)) if col is None else (np.broadcast_to(lch(*col), (len(P), 3)) if np.ndim(col) == 1 or isinstance(col, tuple) else np.asarray(col)); a = np.zeros((len(P), 4)) if aux is None else np.broadcast_to(np.asarray(aux, float), (len(P), 4))
        if mat not in s.m: s.m.append(mat)
        s.V.append(P); s.F.append(I + s.n); s.K.append(np.asarray(c, float)); s.A.append(a); s.S.append(np.full(len(I), s.m.index(mat), np.uint8)); s.n += len(P); return s
    def join(s, g, M=None):
        """他の Geo を変換して取り込む"""
        for m in g.m:
            if m not in s.m: s.m.append(m)
        P, I, C, A, S = g.arrays(); mp = np.array([s.m.index(m) for m in g.m], np.uint8); s.V.append(xf(P, M) if M is not None else P); s.F.append(I + s.n); s.K.append(C); s.A.append(A); s.S.append(mp[S]); s.n += len(P); return s
    def arrays(s): return np.concatenate(s.V), np.concatenate(s.F), np.concatenate(s.K), np.concatenate(s.A), np.concatenate(s.S)
    @property
    def tris(s): return sum(len(f) for f in s.F)
    def bounds(s): P = np.concatenate(s.V); return P.min(0), P.max(0)
    def save(s, name, deg=38, smooth=False):
        """cache/<name>.tsg へ。返り値は bag に渡す部品の札 dict(file=, mats=)"""
        P, I, C, A, S = s.arrays()
        if smooth: N = normals(P, I)
        else: P, I, N, C, A, k = crease(P, I, deg, C, A); S = S[k]
        if len(s.m) == 1: _wmesh(name, P, I, N=N, C=C, A=A if np.any(A) else None); return dict(file=name, mat=s.m[0], n=len(I))
        _wmesh(name, P, I, N=N, C=C, A=A if np.any(A) else None, S=S); return dict(file=name, mats=list(s.m), n=len(I))

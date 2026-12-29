"""形状生成の道具箱：OKLCH の色、格子面（1枚=光の地図の1区画）、刳形の掃引、回転体、場面の書き出し。"""
import os, sys, json, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); BUILD = os.environ.get('RAD_BUILD', os.path.join(ROOT, 'build')); os.makedirs(BUILD, exist_ok=True)
# ---- 色（全て OKLCH で書く） ----
_M1 = np.array([[4.0767416621, -3.3077115913, .2309699292], [-1.2684380046, 2.6097574011, -.3413193965], [-.0041960863, -.7034186147, 1.7076147010]])
_M2 = np.array([[1, .3963377774, .2158037573], [1, -.1055613458, -.0638541728], [1, -.0894841775, -1.2914855480]])
def oklab2lin(lab): return ((np.asarray(lab, float) @ _M2.T) ** 3) @ _M1.T
def lch(L, C, h):
    """OKLCH → 線形 sRGB。色域を外れたら明度と色相を保って彩度だけを下げる"""
    assert C > 0, '彩度ゼロの灰は使わない'; assert L < .995 and L > .02, '純白・純黒は使わない'
    r = np.radians(h)
    for k in np.linspace(1, .3, 60):
        c = oklab2lin([L, C * k * np.cos(r), C * k * np.sin(r)])
        if c.min() >= .0005 and c.max() <= 1: return c
    return np.clip(c, .0005, 1)
def lin2oklab(c):
    lms = np.asarray(c, float) @ np.linalg.inv(_M1).T; return np.cbrt(np.maximum(lms, 0)) @ np.linalg.inv(_M2).T
def lchv(L, C, h):  # 配列版（色域は切り詰めだけ）
    L, C, h = np.broadcast_arrays(*[np.asarray(x, float) for x in (L, C, h)]); r = np.radians(h); return np.clip(oklab2lin(np.stack([L, C * np.cos(r), C * np.sin(r)], -1)), .0008, .985)
# ---- 線形代数 ----
def norm(v): v = np.asarray(v, float); return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def rot(ax, deg):
    a = norm(ax); t = np.radians(deg); K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); return np.eye(3) + np.sin(t) * K + (1 - np.cos(t)) * K @ K
def xf(R=np.eye(3), t=(0, 0, 0), s=1.): A = np.eye(4); A[:3, :3] = np.asarray(R) * s; A[:3, 3] = t; return A
def ss(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
# ---- 格子面 ----
class Grid:
    """(m,n,3) の点の格子。1枚が光の地図の1区画になる"""
    def __init__(s, P, N=None, flip=False, toward=None, away=None, col=None, st=None, dens=1.):
        s.P = np.asarray(P, float); m, n = s.P.shape[:2]
        if N is None:
            du = np.gradient(s.P, axis=0); dv = np.gradient(s.P, axis=1); N = np.cross(du, dv); N = norm(N)
        s.N = np.broadcast_to(np.asarray(N, float), s.P.shape).copy()
        g = np.cross(s.P[1:, :-1] - s.P[:-1, :-1], s.P[:-1, 1:] - s.P[:-1, :-1]); g2 = np.cross(s.P[1:, 1:] - s.P[:-1, 1:], s.P[1:, 1:] - s.P[1:, :-1]); G = (g + g2).reshape(-1, 3)
        if toward is not None: want = np.asarray(toward, float)
        elif away is not None: want = None
        if toward is not None or away is not None:
            c = (s.P[1:, 1:] + s.P[:-1, :-1]).reshape(-1, 3) / 2; w = np.broadcast_to(want, c.shape) if toward is not None else c - np.asarray(away, float)
            s.flip = (G * w).sum() < 0; sg = (s.N.reshape(-1, 3) * (np.broadcast_to(want, (m * n, 3)) if toward is not None else s.P.reshape(-1, 3) - np.asarray(away, float))).sum()
            if sg < 0: s.N = -s.N
        else: s.flip = flip; Nn = s.N[:-1, :-1].reshape(-1, 3); 
        if toward is None and away is None:  # 面の向きは法線に合わせる
            s.flip = (G * s.N[:-1, :-1].reshape(-1, 3)).sum() < 0
        lu = np.linalg.norm(np.diff(s.P, axis=0), axis=2); lv = np.linalg.norm(np.diff(s.P, axis=1), axis=2)
        s.U = np.concatenate([[0], np.cumsum(lu.max(1))]); s.Vv = np.concatenate([[0], np.cumsum(lv.max(0))]); s.Lu, s.Lv = s.U[-1], s.Vv[-1]; s.dens = dens
        s.col = col; s.st = st
    def tris(s):
        m, n = s.P.shape[:2]; i = np.arange((m - 1))[:, None] * n + np.arange(n - 1); a, b, c, d = i, i + n, i + n + 1, i + 1
        T = np.stack([np.stack([a, b, c], -1), np.stack([a, c, d], -1)], 2).reshape(-1, 3); return T[:, ::-1] if s.flip else T
def rect(o, u, v, toward, nu=2, nv=2, **k):
    o, u, v = [np.asarray(x, float) for x in (o, u, v)]; a = np.linspace(0, 1, nu)[:, None, None]; b = np.linspace(0, 1, nv)[None, :, None]; return Grid(o + u * a + v * b, N=norm(np.cross(u, v)), toward=toward, **k)
def box(c, half, skip='', R=np.eye(3), **k):
    """直方体の面（格子面のリスト）。skip に省く面 +x -x +y -y +z -z"""
    c = np.asarray(c, float); h = np.asarray(half, float); out = []
    for ax, nm in enumerate('xyz'):
        for sg in (1, -1):
            if ('+' if sg > 0 else '-') + nm in skip: continue
            a, b = [i for i in range(3) if i != ax]; n = np.zeros(3); n[ax] = sg; u = np.zeros(3); v = np.zeros(3); u[a] = 2 * h[a]; v[b] = 2 * h[b]; o = n * h - u / 2 - v / 2; out.append(rect(c + R @ o, R @ u, R @ v, R @ n, **k))
    return out
# ---- 刳形（モールディング）の断面 ----
class Prof:
    """断面を左から書く。角は法線を分けて鋭く、曲線はなめらかに。(a=外へ, b=上へ)"""
    def __init__(s, a, b): s.p = [np.array([a, b], float)]; s.seg = []
    def line(s, a, b): s.seg.append(np.array([s.p[-1], [a, b]], float)); s.p.append(np.array([a, b], float)); return s
    def d(s, da, db): q = s.p[-1]; return s.line(q[0] + da, q[1] + db)
    def arc(s, da, db, bulge, n=7):
        """bulge>0: 進行方向の右へふくらむ円弧（ovolo/torus）、<0: 凹み（cavetto/scotia）。値=弦長に対する高さ"""
        q = s.p[-1]; e = q + [da, db]; t = np.linspace(-1, 1, n); ch = e - q; L = np.hypot(*ch); nr = np.array([ch[1], -ch[0]]) / L; hh = abs(bulge) * L; R = (L * L / 4 + hh * hh) / (2 * hh); th = np.arcsin(min(1, L / 2 / R)); th = th if hh <= L / 2 else np.pi - th
        x = R * np.sin(t * th) / (R * np.sin(th)) * L / 2 if abs(np.sin(th)) > 1e-6 else t * L / 2; y = R * np.cos(t * th) - R * np.cos(th); y = y * (1 if bulge > 0 else -1); P = (q + e) / 2 + np.outer(x, ch / L) + np.outer(y, nr); s.seg.append(P); s.p.append(e); return s
    def cyma(s, da, db, k=.16, n=11):  # S字
        q = s.p[-1]; e = q + [da, db]; t = np.linspace(0, 1, n); ch = e - q; L = np.hypot(*ch); nr = np.array([ch[1], -ch[0]]) / L; s.seg.append(q + np.outer(t, ch) + np.outer(np.sin(t * 2 * np.pi) * k * L, nr)); s.p.append(e); return s
    def build(s):
        P, N = [], []
        for g in s.seg:
            t = np.gradient(g, axis=0) if len(g) > 2 else np.repeat((g[1:] - g[:1]), 2, 0); n = norm(np.stack([t[:, 1], -t[:, 0]], 1)); P.append(g); N.append(n)
        return np.concatenate(P), np.concatenate(N)
def sweep(prof, C, A, B, ma=None, mb=None, **k):
    """断面を道に沿って掃引。C:(m,3) 道、A,B:(m,3) 断面の a,b 軸。ma/mb: 端の留め（a の伸びに応じて道方向へずらす量）"""
    p, n = prof.build() if isinstance(prof, Prof) else prof; C, A, B = [np.asarray(x, float) for x in (C, A, B)]; A = np.broadcast_to(A, C.shape); B = np.broadcast_to(B, C.shape); P = C[:, None] + A[:, None] * p[None, :, :1] + B[:, None] * p[None, :, 1:]; N = norm(A[:, None] * n[None, :, :1] + B[:, None] * n[None, :, 1:])
    d = norm(C[-1] - C[0])
    if ma is not None: P[0] += d * (p[:, :1] * ma)
    if mb is not None: P[-1] -= d * (p[:, :1] * mb)
    return Grid(P, N=N, **k)
def revolve(prof, c, n=40, a0=0, a1=360, **k):
    p, nn = prof.build() if isinstance(prof, Prof) else prof; t = np.radians(np.linspace(a0, a1, n + 1)); d = np.stack([np.sin(t), 0 * t, np.cos(t)], 1); P = np.asarray(c, float) + d[:, None] * p[None, :, :1] + np.array([0, 1., 0]) * p[None, :, 1:]; N = d[:, None] * nn[None, :, :1] + np.array([0, 1., 0]) * nn[None, :, 1:]; return Grid(P, N=N, **k)
def merge(gs):
    V, N, I, C = [], [], [], []; b = 0
    for g in gs: q = g.P.reshape(-1, 3); V.append(q); N.append(g.N.reshape(-1, 3)); I.append(g.tris() + b); C.append(np.broadcast_to(g.col if g.col is not None else [np.nan] * 3, g.P.shape).reshape(-1, 3)); b += len(q)
    return np.concatenate(V), np.concatenate(N), np.concatenate(I), np.concatenate(C)
def vnormals(V, I):
    n = np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]); N = np.zeros_like(V); [np.add.at(N, I[:, k], n) for k in range(3)]; return norm(N)
def weld(V, I, eps=1e-5):
    q = np.round(V / eps).astype(np.int64); _, f, inv = np.unique(q, axis=0, return_index=True, return_inverse=True); I = inv.reshape(-1)[I]; ok = (I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 2] != I[:, 0]); return V[f], I[ok]
def tube(P, r, k=6, cap=True):
    """点列 P(m,3) を太さ r(m) の管に。(V,N,I)"""
    P = np.asarray(P, float); m = len(P); r = np.broadcast_to(np.asarray(r, float), (m,)); T = norm(np.gradient(P, axis=0)); u = norm(np.cross(T[0], [0.13, .97, .2])); U = np.zeros_like(P)
    for i in range(m): u = norm(u - T[i] * (u @ T[i])); U[i] = u
    W = np.cross(T, U); a = np.arange(k) * 2 * np.pi / k; N = U[:, None] * np.cos(a)[None, :, None] + W[:, None] * np.sin(a)[None, :, None]; V = P[:, None] + N * r[:, None, None]; i = np.arange(m - 1)[:, None] * k + np.arange(k); j = np.arange(m - 1)[:, None] * k + (np.arange(k) + 1) % k; I = np.stack([np.stack([i, j, j + k], -1), np.stack([i, j + k, i + k], -1)], 2).reshape(-1, 3); V = V.reshape(-1, 3); N = N.reshape(-1, 3)
    if cap:
        b = len(V); V = np.concatenate([V, P[[0, -1]]]); N = np.concatenate([N, -T[:1], T[-1:]]); a0 = np.arange(k); I = np.concatenate([I, np.stack([a0 * 0 + b, (a0 + 1) % k, a0], 1), np.stack([a0 * 0 + b + 1, (m - 1) * k + a0, (m - 1) * k + (a0 + 1) % k], 1)])
    return V, N, I
def cat(parts):
    V, N, I = [], [], []; b = 0; C = []
    for p in parts: V.append(p[0]); N.append(p[1]); I.append(p[2] + b); b += len(p[0]); C.append(p[3] if len(p) > 3 else np.full(p[0].shape, np.nan))
    return np.concatenate(V), np.concatenate(N), np.concatenate(I), np.concatenate(C)
def xform(p, A):
    R = A[:3, :3]; return (p[0] @ R.T + A[:3, 3], norm(p[1] @ np.linalg.inv(R)), p[2]) + tuple(p[3:])
# ---- 場面 ----
class Scene:
    def __init__(s): s.m = []; s.light = {}; s.sem = []
    def mark(s, kind, name, pos, size, **k):
        """意味マップの一件：何が・どこに・どれだけの大きさで在るか"""
        s.sem.append(dict(kind=kind, name=name, pos=[round(float(x), 3) for x in pos], size=[round(float(x), 3) for x in size], **k))
    def lm(s, name, grids, col, mat, h=.16, dens=1., cast=1, two=0, tau=(0, 0, 0), **meta):
        s.m.append(dict(name=name, kind='lm', grids=grids, col=np.asarray(col, float), mat=mat, h=h, dens=dens, cast=cast, two=two, tau=tau, meta=meta))
    def mesh(s, name, VNI, col, mat, h=.12, cast=1, two=0, tau=(0, 0, 0), inst=None, icol=None, attr=None, **meta):
        """頂点に光を焼く網。inst: (k,4,4) の置き場所。icol: (k,3) 個体ごとの色の倍率。attr: 頂点ごとの追加値 (nv,≤4)"""
        s.m.append(dict(name=name, kind='vtx', VNI=VNI, col=np.asarray(col, float), mat=mat, h=h, cast=cast, two=two, tau=tau, inst=None if inst is None else np.asarray(inst, float), icol=icol, attr=attr, meta=meta))
    def points(s, name, P, N):
        """光を受ける点の列。戻り値は先頭の番号"""
        s.pt = getattr(s, 'pt', []); b = sum(len(p[1]) for p in s.pt); s.pt.append((name, np.asarray(P, float), np.asarray(N, float))); return b
    def write(s, d, atlas=2048, dens=44.):
        os.makedirs(d, exist_ok=True); rects = []
        for m in s.m:
            if m['kind'] == 'lm':
                for g in m['grids']: k = dens * m['dens'] * g.dens; w = int(np.clip(np.ceil(g.Lu * k), 2, atlas - 2)) + 1; h = int(np.clip(np.ceil(g.Lv * k), 2, atlas - 2)) + 1; g.w, g.h = w, h; rects.append(g)
        used = pack(rects, atlas); area = sum(g.w * g.h for g in rects); print(f'atlas {atlas}: {len(rects)} charts, height used {used}, fill {area / atlas / max(used, 1):.2f}')
        if used > atlas: raise SystemExit(f'光の地図に入りきらない: {used} > {atlas}（dens を下げる）')
        f = open(d + '/scene.bin', 'wb'); t = [f'atlas {atlas} {atlas}']; t += [f'set {k} {",".join(repr(float(x)) for x in np.atleast_1d(v))}' for k, v in s.light.items()]; out = []
        for m in s.m:
            rec = {k: m[k] for k in ('name', 'kind', 'mat', 'two', 'cast', 'meta')}; rec['tau'] = m['tau']
            if m['kind'] == 'lm':
                V, N, I, UV, ST, C = [], [], [], [], [], []; b = 0; rng = np.random.default_rng(len(out) + 5)
                for g in m['grids']:
                    q = g.P.shape[0] * g.P.shape[1]; u = g.U / max(g.Lu, 1e-9); v = g.Vv / max(g.Lv, 1e-9); uu = g.x + .5 + u * (g.w - 1); vv = g.y + .5 + v * (g.h - 1); A, B = np.meshgrid(uu, vv, indexing='ij')
                    if g.rot: A, B = np.meshgrid(u, v, indexing='ij'); A, B = g.x + .5 + B * (g.h - 1), g.y + .5 + A * (g.w - 1)
                    V.append(g.P.reshape(-1, 3)); N.append(g.N.reshape(-1, 3)); I.append(g.tris() + b); UV.append(np.stack([A, B], -1).reshape(-1, 2)); b += q
                    if g.st is not None: ST.append(g.st.reshape(-1, 2))
                    else: a, c = np.meshgrid(g.U, g.Vv, indexing='ij'); o = rng.uniform(0, 7, 2); ST.append(np.stack([a + o[0], c + o[1]], -1).reshape(-1, 2))
                    C.append(np.broadcast_to(m['col'] if g.col is None else g.col, g.P.shape).reshape(-1, 3))
                V, N, I, UV, ST, C = [np.concatenate(x) for x in (V, N, I, UV, ST, C)]; EV, EN, EI, EC = V, N, I, C; rec.update(V=V, N=N, I=I, UV=UV, ST=ST, C=C)
            else:
                p = m['VNI']; V, N, I = p[:3]; C = np.where(np.isnan(p[3]), m['col'], p[3]) if len(p) > 3 else np.broadcast_to(m['col'], V.shape); rec.update(V=V, N=N, I=I, C=C, attr=m['attr'], inst=m['inst'], icol=m['icol'])
                if m['inst'] is not None:
                    K = len(m['inst']); n = len(V); A = m['inst']; R = A[:, :3, :3]; EV = (np.einsum('kij,nj->kni', R, V) + A[:, None, :3, 3]).reshape(-1, 3); EN = norm(np.einsum('kij,nj->kni', np.linalg.inv(R).transpose(0, 2, 1), N)).reshape(-1, 3); EI = (I[None] + (np.arange(K) * n)[:, None, None]).reshape(-1, 3); EC = np.broadcast_to(C, (K, n, 3)); EC = (EC * m['icol'][:, None] if m['icol'] is not None else EC).reshape(-1, 3)
                else: EV, EN, EI, EC = V, N, I, C
            t.append(f"mesh {m['name']} {len(EV)} {len(EI)} {int(m['kind'] == 'lm')} {m['two']} {m['cast']} {m['h']} " + ' '.join(str(float(x)) for x in m['tau']))
            for a, ty in ((EV, 'f4'), (EN, 'f4'), (np.clip(EC, 0, .97), 'f4'), (EI, 'u4')): f.write(np.ascontiguousarray(a, ty).tobytes())
            if m['kind'] == 'lm': f.write(np.ascontiguousarray(UV, 'f4').tobytes())
            out.append(rec)
        f.close(); pt = getattr(s, 'pt', []); (np.concatenate([np.concatenate([p[1], p[2]], 1) for p in pt]) if pt else np.zeros((0, 6))).astype('f4').tofile(d + '/points.f32'); open(d + '/scene.txt', 'w').write('\n'.join(t) + '\n'); import pickle; pickle.dump(dict(meshes=out, light=s.light, atlas=atlas, points=[(p[0], len(p[1])) for p in pt], H=used), open(d + '/scene.pkl', 'wb'), 4); return out
def pack(rects, W):
    """棚積み。高い順に、入る棚のうち無駄の少ない所へ。区画は偶数の位置に置き、2 目盛りのすき間を空ける（半分の細かさの地図でも隣と混ざらない）"""
    for g in rects: g.rot = g.h > g.w
    ev = lambda x: (x + 1) // 2 * 2 + 2; dim = lambda g: (ev(g.h), ev(g.w)) if g.rot else (ev(g.w), ev(g.h)); shelves = []; y = 0
    for g in sorted(rects, key=lambda g: (-dim(g)[1], -dim(g)[0])):
        w, h = dim(g); best = None
        for s in shelves:
            if s[1] >= h and s[2] + w <= W and (best is None or s[1] < best[1]): best = s
        if best is None or best[1] > h * 1.6 + 2: n = [y, h, 0]; y += h; shelves.append(n); best = n
        g.x, g.y = best[2], best[0]; best[2] += w
    return y

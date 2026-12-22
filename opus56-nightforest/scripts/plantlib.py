# 下草・岩・水草の共通部品：形の組み立て、曲げ、散布、葉の材質
from nf import *

TAU = 2 * np.pi
rad = math.radians


# ───────── 形をためる箱 ─────────
class Geo:
    """頂点・四角・三角と、属性 lf=(葉脈に沿う位置, 葉脈からの距離, 個体差) と age（枯れ具合 0-1）"""

    def __init__(s):
        s.V, s.Q, s.T, s.L, s.A, s.MQ, s.MT, s.n = [], [], [], [], [], [], [], 0

    def add(s, V, Q=None, T=None, u=0.5, v=0.0, tint=0.5, age=0.0, mat=0):
        V = np.asarray(V, float).reshape(-1, 3)
        k = len(V)
        s.V.append(V)
        s.L.append(np.stack([np.broadcast_to(np.asarray(a, float).ravel() if np.ndim(a) else a, (k,)) for a in (u, v, tint)], -1))
        s.A.append(np.broadcast_to(np.asarray(age, float).ravel() if np.ndim(age) else age, (k,)).astype(float))
        for F, S, M in ((Q, s.Q, s.MQ), (T, s.T, s.MT)):
            if F is not None and len(F):
                F = np.asarray(F, np.int64)
                S.append(F + s.n)
                M.append(np.full(len(F), mat, np.int32))
        s.n += k
        return s

    def pack(s):
        if len(s.V) > 1:
            s.V, s.L, s.A = [np.concatenate(s.V)], [np.concatenate(s.L)], [np.concatenate(s.A)]
            s.Q = [np.concatenate(s.Q)] if s.Q else []
            s.T = [np.concatenate(s.T)] if s.T else []
            s.MQ = [np.concatenate(s.MQ)] if s.MQ else []
            s.MT = [np.concatenate(s.MT)] if s.MT else []
        return s

    @property
    def co(s):
        return s.pack().V[0]

    @co.setter
    def co(s, v):
        s.pack().V[0] = np.asarray(v, float)

    def merge(s, g, M=None, t=None, flip=False, mat=None, tint=None, age=None):
        """g を取り込む。M (3,3) は列が軸、t は平行移動"""
        g.pack()
        if not g.V:
            return s
        V = g.V[0]
        if M is not None:
            V = V @ np.asarray(M, float).T
        if t is not None:
            V = V + np.asarray(t, float)
        L = g.L[0]
        if tint is not None:
            L = L.copy()
            L[:, 2] = tint
        A = g.A[0] if age is None else np.maximum(g.A[0], age)
        s.V.append(V); s.L.append(L); s.A.append(A)
        for a, b, ma, mb in ((g.Q, s.Q, g.MQ, s.MQ), (g.T, s.T, g.MT, s.MT)):
            if a:
                F = a[0] + s.n
                b.append(F[:, ::-1] if flip else F)
                mb.append(ma[0] if mat is None else np.full(len(F), mat, np.int32))
        s.n += len(V)
        return s

    def bend(s, L, pitch, yaw=0.0, roll=0.0, n=48):
        s.co = bend(s.co, L, pitch, yaw, roll, n)
        return s

    def tris(s):
        s.pack()
        return (2 * len(s.Q[0]) if s.Q else 0) + (len(s.T[0]) if s.T else 0)

    def mesh(s, name, mats, step=2.0 ** -16, extra=None, smooth=True):
        """メッシュ化。座標を 15µm に丸めてファイルを小さくする"""
        s.pack()
        V = np.round(s.V[0] / step) * step
        me = bpy.data.meshes.new(name)
        nq, nt = (len(s.Q[0]) if s.Q else 0), (len(s.T[0]) if s.T else 0)
        loops = np.concatenate(([s.Q[0].ravel()] if nq else []) + ([s.T[0].ravel()] if nt else [])).astype(np.int32)
        cnt = np.concatenate([np.full(nq, 4), np.full(nt, 3)])
        me.vertices.add(len(V))
        me.vertices.foreach_set('co', V.astype(np.float32).ravel())
        me.loops.add(len(loops))
        me.loops.foreach_set('vertex_index', loops)
        me.polygons.add(nq + nt)
        me.polygons.foreach_set('loop_start', np.concatenate([[0], np.cumsum(cnt)[:-1]]).astype(np.int32))
        for m in mats:
            me.materials.append(m)
        me.polygons.foreach_set('material_index', np.concatenate((s.MQ if nq else []) + (s.MT if nt else [])).astype(np.int32))
        me.polygons.foreach_set('use_smooth', np.full(nq + nt, smooth, dtype=bool))
        L = (np.round(s.L[0] * 512) / 512).astype(np.float32)
        me.attributes.new('lf', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', L.ravel())
        if np.abs(s.A[0]).max() > 0:
            me.attributes.new('age', 'FLOAT', 'POINT').data.foreach_set('value', (np.round(s.A[0] * 128) / 128).astype(np.float32))
        for k, a in (extra or {}).items():
            me.attributes.new(k, 'FLOAT', 'POINT').data.foreach_set('value', np.asarray(a, np.float32))
        me.update(calc_edges=True)
        if me.validate():
            print('  validate fixed', name)
        return me


# ───────── 曲げ ─────────
def _ev(f, t):
    return f(t) if callable(f) else np.broadcast_to(np.asarray(f, float), t.shape)


def spine(L, pitch, yaw=0.0, roll=0.0, n=48):
    """pitch/yaw/roll（ラジアン、t の関数か定数）から背骨の点と枠 P,T,S,N を作る"""
    t = np.linspace(0, 1, n)
    p, y, r = _ev(pitch, t), _ev(yaw, t), _ev(roll, t)
    T = np.stack([np.cos(p) * np.cos(y), np.cos(p) * np.sin(y), np.sin(p)], -1)
    S = np.stack([-np.sin(y), np.cos(y), 0 * y], -1)
    N = np.cross(T, S)
    c, s = np.cos(r)[:, None], np.sin(r)[:, None]
    S, N = S * c + N * s, N * c - S * s
    P = np.concatenate([[[0, 0, 0]], np.cumsum((T[1:] + T[:-1]) / 2, 0)]) * L / (n - 1)
    return P, T, S, N


def bend(V, L, pitch, yaw=0.0, roll=0.0, n=48):
    """x 軸に沿って平らに作った形を、背骨に沿って曲げる"""
    P, T, S, N = spine(L, pitch, yaw, roll, n)
    k = np.clip(V[:, 0] / L, 0, 1) * (n - 1)
    i = np.minimum(k.astype(int), n - 2)
    f = (k - i)[:, None]
    g = lambda A: A[i] * (1 - f) + A[i + 1] * f
    over = (V[:, 0] - np.clip(V[:, 0], 0, L))[:, None]
    return g(P) + over * g(T) + V[:, 1:2] * g(S) + V[:, 2:3] * g(N)


def rotz(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1.0]])


def rotx(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[1.0, 0, 0], [0, c, -s], [0, s, c]])


def roty(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, 0, s], [0, 1.0, 0], [-s, 0, c]])


def floor_clamp(V, h=0.02, z0=0.002):
    """地面より下へ行く部分をなめらかに地面へ寝かせる"""
    V = V.copy()
    z = V[:, 2] - z0
    V[:, 2] = z0 + 0.5 * (z + np.sqrt(z * z + h * h)) - 0.5 * h * np.exp(-np.clip(z, 0, None) / h * 2) * 0
    return V


# ───────── 基本形 ─────────
def strip(x, wl, wr=None, cols=(-1, -.5, 0, .5, 1), z=None, shear=0.0, u=None, tint=.5, age=0.0, mat=0):
    """x に沿う帯。wl は +y 側、wr は -y 側の幅。z(u, v, y) は起伏。上面が +z"""
    x = np.asarray(x, float)
    wl = np.broadcast_to(np.asarray(wl, float), x.shape)
    wr = wl if wr is None else np.broadcast_to(np.asarray(wr, float), x.shape)
    c = np.asarray(cols, float)
    if u is None:
        u = (x - x[0]) / (x[-1] - x[0])
    y = np.where(c > 0, c * wl[:, None], c * wr[:, None])
    U, C = np.broadcast_to(u[:, None], y.shape), np.broadcast_to(c, y.shape)
    sh = shear if np.ndim(shear) == 0 else np.asarray(shear)[:, None]
    X = x[:, None] + sh * np.abs(y)
    Z = z(U, C, y) if z else np.zeros_like(y)
    a = np.broadcast_to(np.asarray(age, float)[:, None], y.shape) if np.ndim(age) == 1 else age
    return Geo().add(np.stack([X, y, Z], -1), Q=grid_faces(len(x), len(c)), u=U, v=C, tint=tint, age=a, mat=mat)


def rod(P, R, sides=6, tint=.5, age=0.0, mat=0, cap=True, up=(0, 0, 1), flat=1.0, u=None):
    """折れ線に沿う管（端は小さく閉じる）"""
    P = np.asarray(P, float)
    n = len(P)
    R = np.broadcast_to(np.asarray(R, float), (n,))
    _, N, B = frames(P, up)
    a = np.linspace(0, TAU, sides, endpoint=False)
    V = P[:, None] + R[:, None, None] * (N[:, None] * np.cos(a)[None, :, None] * flat + B[:, None] * np.sin(a)[None, :, None])
    uu = np.linspace(0, 1, n) if u is None else np.asarray(u, float)
    U = np.repeat(uu, sides)
    A = np.repeat(np.asarray(age, float), sides) if np.ndim(age) == 1 else age
    Vv = np.tile(a / TAU, n)
    Q = grid_faces(n, sides, close_v=True)[:, ::-1]
    g = Geo()
    if not cap:
        return g.add(V, Q=Q, u=U, v=Vv, tint=tint, age=A, mat=mat)
    T0, T1 = P[0] - P[1], P[-1] - P[-2]
    e0 = P[0] + T0 / (np.linalg.norm(T0) + 1e-9) * R[0] * .45
    e1 = P[-1] + T1 / (np.linalg.norm(T1) + 1e-9) * R[-1] * .6
    k = n * sides
    j = np.arange(sides)
    j2 = (j + 1) % sides
    tr = np.concatenate([np.stack([np.full(sides, k), j2, j], -1), np.stack([np.full(sides, k + 1), k - sides + j, k - sides + j2], -1)])[:, ::-1]
    ext = lambda A_, a0, a1: np.concatenate([A_, [a0, a1]]) if np.ndim(A_) else A_
    return g.add(np.concatenate([V.reshape(-1, 3), [e0, e1]]), Q=Q, T=tr, u=ext(U, uu[0], uu[-1]), v=ext(Vv, 0, 0), tint=tint,
                 age=ext(A, A[0] if np.ndim(A) else 0, A[-1] if np.ndim(A) else 0), mat=mat)


def revolve(r, z, nth=48, close=True, tint=.5, mat=0, wob=None, u=None, flip=False, age=0.0):
    """断面 (r,z) を z 軸まわりに回す。r の端が 0 なら1点に閉じる。下から上の順なら外向き。wob(theta, u) は半径の倍率"""
    r, z = np.asarray(r, float), np.asarray(z, float)
    n = len(r)
    th = np.linspace(0, TAU, nth, endpoint=False)
    uu = np.linspace(0, 1, n) if u is None else np.asarray(u, float)
    w = 1.0 if wob is None else wob(th[None, :], uu[:, None])
    RR = r[:, None] * w
    V = np.stack([RR * np.cos(th), RR * np.sin(th), np.broadcast_to(z[:, None], (n, nth))], -1).reshape(-1, 3)
    Q = grid_faces(n, nth, close_v=True)
    Q = Q if flip else Q[:, ::-1]
    return Geo().add(V, Q=Q, u=np.repeat(uu, nth), v=np.tile(th / TAU, n), tint=tint, mat=mat, age=age)


def sphere_dirs(n):
    """継ぎ目のない立方体球。戻り値：方向 (m,3) と四角面"""
    idx = {}
    g = np.arange(n + 1)
    faces, pts = [], []
    key_all = []
    for ax in range(3):
        for sg in (0, 1):
            A, B = np.meshgrid(g, g, indexing='ij')
            k = np.zeros((n + 1, n + 1, 3), int)
            k[..., ax] = sg * n
            k[..., (ax + 1) % 3], k[..., (ax + 2) % 3] = A, B
            key_all.append(k.reshape(-1, 3))
            f = grid_faces(n + 1, n + 1) + len(faces) * 0 + sum(len(q) for q in key_all[:-1])
            faces.append(f if sg else f[:, ::-1])
    K = np.concatenate(key_all)
    code = K[:, 0] * (n + 1) ** 2 + K[:, 1] * (n + 1) + K[:, 2]
    uq, first, inv = np.unique(code, return_index=True, return_inverse=True)
    C = K[first] / n * 2 - 1
    C = np.tan(C * np.pi / 4)
    D = C / np.linalg.norm(C, axis=1, keepdims=True)
    return D, inv[np.concatenate(faces)]


def vnormals(V, Q):
    """四角面から頂点法線"""
    fn = np.cross(V[Q[:, 2]] - V[Q[:, 0]], V[Q[:, 3]] - V[Q[:, 1]])
    N = np.zeros_like(V)
    for k in range(3):
        N[:, k] = sum(np.bincount(Q[:, j], fn[:, k], len(V)) for j in range(4))
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)


def worley(P, seed=0, jit=.95):
    """ボロノイ：最寄りまでの距離 F1、2番目との差 F2-F1、最寄りの粒の乱数 0-1"""
    P = np.asarray(P, float)
    c = np.floor(P).astype(np.int64)
    f1, f2 = np.full(P.shape[:-1], 9.0), np.full(P.shape[:-1], 9.0)
    idv = np.zeros(P.shape[:-1])

    def h(x, y, z, k):
        n = (x * 374761393 + y * 668265263 + z * 2147483647 + (seed * 31 + k) * 1274126177) & 0xFFFFFFFF
        n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
        n = ((n ^ (n >> 16)) * 2246822519) & 0xFFFFFFFF
        return ((n ^ (n >> 15)) & 0xFFFFFF) / 0xFFFFFF
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            for dz in (-1, 0, 1):
                x, y, z = c[..., 0] + dx, c[..., 1] + dy, c[..., 2] + dz
                d = np.sqrt((x + .5 + jit * (h(x, y, z, 1) - .5) - P[..., 0]) ** 2 + (y + .5 + jit * (h(x, y, z, 2) - .5) - P[..., 1]) ** 2 + (z + .5 + jit * (h(x, y, z, 3) - .5) - P[..., 2]) ** 2)
                near = d < f1
                f2 = np.where(near, f1, np.minimum(f2, d))
                idv = np.where(near, h(x, y, z, 4), idv)
                f1 = np.where(near, d, f1)
    return f1, f2 - f1, idv


def ray_outline(P, th):
    """原点から見た多角形 P(n,2) の半径を角度 th ごとに求める"""
    A, B = P, np.roll(P, -1, 0)
    d = np.stack([np.cos(th), np.sin(th)], -1)
    E = B - A
    den = d[:, None, 0] * E[None, :, 1] - d[:, None, 1] * E[None, :, 0]
    den = np.where(np.abs(den) < 1e-12, 1e-12, den)
    r = (A[None, :, 0] * E[None, :, 1] - A[None, :, 1] * E[None, :, 0]) / den
    s = (A[None, :, 0] * d[:, None, 1] - A[None, :, 1] * d[:, None, 0]) / den
    r = np.where((s >= -1e-6) & (s <= 1 + 1e-6) & (r > 0), r, np.inf)
    out = r.min(1)
    bad = ~np.isfinite(out)
    if bad.any():
        out[bad] = np.interp(th[bad], th[~bad], out[~bad])
    return out


def smooth_poly(P, sub=6, it=2):
    """角を少し丸めた細かい折れ線にする"""
    P = np.asarray(P, float)
    t = np.linspace(0, 1, sub, endpoint=False)
    Q = (P[:, None] * (1 - t)[None, :, None] + np.roll(P, -1, 0)[:, None] * t[None, :, None]).reshape(-1, 2)
    for _ in range(it):
        Q = .5 * Q + .25 * (np.roll(Q, 1, 0) + np.roll(Q, -1, 0))
    return Q


def polar_leaf(outline, veins, rings=9, nth=120, tint=.5, age=0.0, mat=0, vscale=.35, pinnate=False):
    """原点（葉柄の付け根）から放射状に張る葉。outline は多角形、veins は主脈の角度。u=脈に沿う距離、v=脈からの距離"""
    th = np.linspace(-np.pi, np.pi, nth, endpoint=False)
    for a in veins:                                      # 主脈の上に頂点を置く
        th[np.argmin(np.abs(np.angle(np.exp(1j * (th - a)))))] = a
    th = np.sort(th)
    R = ray_outline(np.asarray(outline, float), th)
    q = np.linspace(0, 1, rings + 1)[1:] ** .85
    X = q[:, None] * R * np.cos(th)
    Y = q[:, None] * R * np.sin(th)
    V = np.concatenate([[[0, 0, 0]], np.stack([X, Y, 0 * X], -1).reshape(-1, 3)])
    n = len(th)
    j = np.arange(n)
    T = np.stack([np.zeros(n, int), 1 + j, 1 + (j + 1) % n], -1)
    Q = grid_faces(rings, n, close_v=True) + 1
    if pinnate:
        u, v = V[:, 0], V[:, 1] / vscale
    else:
        a, r = np.arctan2(V[:, 1], V[:, 0]), np.hypot(V[:, 0], V[:, 1])
        d = np.angle(np.exp(1j * (a[:, None] - np.asarray(veins)[None])))
        k = np.argmin(np.abs(d), 1)
        dd = d[np.arange(len(a)), k]
        u, v = r * np.cos(dd), r * np.sin(dd) / vscale
    return Geo().add(V, Q=Q, T=T, u=u, v=v, tint=tint, age=age, mat=mat)


# ───────── 散布（点メッシュ＋Geometry Nodes） ─────────
def scatter_group():
    g = bpy.data.node_groups.get('NF_Scatter')
    if g:
        return g
    g = bpy.data.node_groups.new('NF_Scatter', 'GeometryNodeTree')
    g.is_modifier = True
    I = g.interface
    I.new_socket(name='Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
    I.new_socket(name='Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    I.new_socket(name='Items', in_out='INPUT', socket_type='NodeSocketCollection')
    I.new_socket(name='Scale', in_out='INPUT', socket_type='NodeSocketFloat').default_value = 1.0
    gi, go, ci, m2p, iop, e2r, mul = [g.nodes.new(t) for t in ('NodeGroupInput', 'NodeGroupOutput', 'GeometryNodeCollectionInfo', 'GeometryNodeMeshToPoints',
                                                              'GeometryNodeInstanceOnPoints', 'FunctionNodeEulerToRotation', 'ShaderNodeMath')]

    def attr(name, dt):
        a = g.nodes.new('GeometryNodeInputNamedAttribute')
        a.data_type = dt
        a.inputs['Name'].default_value = name
        return a.outputs['Attribute']
    ci.inputs['Separate Children'].default_value = True
    ci.inputs['Reset Children'].default_value = True
    iop.inputs['Pick Instance'].default_value = True
    mul.operation = 'MULTIPLY'
    for a, b in ((gi.outputs['Geometry'], m2p.inputs['Mesh']), (m2p.outputs['Points'], iop.inputs['Points']), (gi.outputs['Items'], ci.inputs['Collection']),
                 (ci.outputs['Instances'], iop.inputs['Instance']), (attr('idx', 'INT'), iop.inputs['Instance Index']), (attr('rot', 'FLOAT_VECTOR'), e2r.inputs['Euler']),
                 (e2r.outputs['Rotation'], iop.inputs['Rotation']), (attr('scl', 'FLOAT'), mul.inputs[0]), (gi.outputs['Scale'], mul.inputs[1]),
                 (mul.outputs[0], iop.inputs['Scale']), (iop.outputs['Instances'], go.inputs['Geometry'])):
        g.links.new(a, b)
    return g


def set_input(md, name, value):
    it = next(i for i in md.node_group.interface.items_tree if i.item_type == 'SOCKET' and i.in_out == 'INPUT' and i.name == name)
    getattr(md.properties.inputs, it.identifier).value = value


def euler_from_z(N, spin, tilt=None):
    """z 軸を N に向け、自分の軸まわりに spin 回すオイラー角 (n,3)"""
    N = N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)
    a = np.where(np.abs(N[:, 2:3]) > .95, [[1.0, 0, 0]], [[0, 0, 1.0]])
    X = np.cross(a, N)
    X /= np.linalg.norm(X, axis=1, keepdims=True)
    Y = np.cross(N, X)
    c, s = np.cos(spin)[:, None], np.sin(spin)[:, None]
    X, Y = X * c + Y * s, Y * c - X * s
    # 行列 R の列が X,Y,N。XYZ オイラー R = Rz Ry Rx
    ry = np.arcsin(np.clip(-X[:, 2], -1, 1))
    rx = np.arctan2(Y[:, 2], N[:, 2])
    rz = np.arctan2(X[:, 1], X[:, 0])
    return np.stack([rx, ry, rz], -1)


def scatter(name, P, rot, scl, idx, tint, items, c):
    """点 P に items コレクションの idx 番を置く"""
    k = len(P)
    me = bpy.data.meshes.new(name)
    me.vertices.add(k)
    me.vertices.foreach_set('co', (np.round(P * 32768) / 32768).astype(np.float32).ravel())
    for nm, typ, key, data in (('rot', 'FLOAT_VECTOR', 'vector', np.round(rot * 512) / 512), ('scl', 'FLOAT', 'value', np.round(scl * 256) / 256),
                               ('idx', 'INT', 'value', idx), ('tint', 'FLOAT', 'value', np.round(tint * 128) / 128)):
        me.attributes.new(nm, typ, 'POINT').data.foreach_set(key, np.asarray(data).astype('i4' if typ == 'INT' else 'f4').ravel())
    ob = link(bpy.data.objects.new(name, me), c)
    md = ob.modifiers.new('NF_Scatter', 'NODES')
    md.node_group = scatter_group()
    set_input(md, 'Items', items)
    return ob


def source(name, meshes):
    """散布の部品だけを入れる、シーンに出さないコレクション"""
    c = bpy.data.collections.new(name)
    for i, me in enumerate(meshes):
        c.objects.link(bpy.data.objects.new(f'{name}_{i:02d}', me))
    return c


# ───────── 材質 ─────────
def wet_nodes(n):
    """ワールド高さの濡れ帯。戻り値：濡れ具合 0-1（z=-0.05〜約0.05）、水面下の度合い"""
    P = n.pos()
    z = n.xyz(P)[2]
    edge = n.m('ADD', n.m('MULTIPLY', n.m('SUBTRACT', n.noise(P, 5.5, 3), .5), .055), n.m('MULTIPLY', n.m('SUBTRACT', n.noise(P, 34, 2), .5), .018))
    zz = n.m('ADD', z, edge)
    wet = n.rng(zz, .034, .066, 1, 0, True)
    under = n.rng(z, -.06, -.16, 0, 1, True)
    return wet, under


def leaf_mat(name, dark, light, back, vein, nv=8.0, slope=1.2, vw=.05, lw=.10, lat=.35, midk=.6, rough=.40, sss=.45, aged=True, mott=.35,
             edge=None, bump=.35, backrough=.62, streak=0.0, fuzz=0.0, spec=.5, glow=None, bdist=.0006):
    """薄い葉。lf.x=脈に沿う位置、lf.y=脈からの距離、lf.z=個体差。Thin Wall＋Subsurface で光を通す"""
    m, n = material(name)
    x = n.xyz(n.attr('lf', 'Vector'))
    u, v, t = x[0], x[1], x[2]
    av = n.m('ABSOLUTE', v)
    geo = n.new('ShaderNodeNewGeometry')
    P = n.obj()
    rnd = n.new('ShaderNodeObjectInfo').outputs['Random']
    n1 = n.noise(P, 26, 4, .6)
    n2 = n.noise(P, 210, 3, .6)
    f = n.m('ADD', n.m('MULTIPLY', t, .62), n.m('MULTIPLY', rnd, .38))
    f = n.m('ADD', f, n.m('MULTIPLY', n.m('SUBTRACT', n1, .5), mott * 2), clamp=True)
    col = n.mix(f, dark, light)
    # 中央脈と側脈
    mid = n.rng(av, 0.0, n.m('MULTIPLY', vw, n.m('SUBTRACT', 1.15, u)), 1, 0, True)
    ph = n.m('SUBTRACT', n.m('MULTIPLY', u, nv), n.m('MULTIPLY', av, slope))
    ph = n.m('ADD', ph, n.m('MULTIPLY', n.m('SUBTRACT', n1, .5), .35))
    d = n.m('ABSOLUTE', n.m('SUBTRACT', n.m('FRACT', ph), .5))
    side = n.rng(d, 0.0, lw, 1, 0, True)
    side = n.m('MULTIPLY', side, n.rng(av, .75, 1.0, 1, .15))
    veins = n.m('MAXIMUM', n.m('MULTIPLY', mid, midk), n.m('MULTIPLY', side, lat))
    if streak:                                             # 平行脈（イネ科・アヤメ）
        st = n.m('SINE', n.m('MULTIPLY', v, streak))
        veins = n.m('MAXIMUM', veins, n.m('MULTIPLY', n.rng(st, .2, 1, 0, 1), .30))
    col = n.mix(veins, col, vein)
    col = n.mix(n.rng(n2, .35, .75, 0, .22), col, n.mix(.55, col, dark))
    if edge is not None:
        col = n.mix(n.m('MULTIPLY', n.rng(av, .82, 1.0, 0, 1, True), .7), col, edge)
    if aged:
        a = n.attr('age')
        a = n.m('ADD', a, n.m('MULTIPLY', n.m('MULTIPLY', n.m('SUBTRACT', n1, .45), .9), n.rng(a, .02, .4, 0, 1)), clamp=True)
        old = n.ramp(a, [(.0, ok(.50, .105, 125)), (.30, ok(.60, .115, 104, 'leaf_yellow')), (.58, ok(.53, .095, 74, 'leaf_tan')), (.85, ok(.37, .06, 56, 'leaf_brown')), (1, ok(.27, .035, 50))])
        col = n.mix(n.rng(a, .02, .26, 0, 1, True), col, n.mix(n.m('MULTIPLY', veins, .5), old, ok(.40, .06, 60)))
    fr = n.mix(geo.outputs['Backfacing'], col, n.mix(.6, col, back))
    ro = n.mixf(geo.outputs['Backfacing'], n.m('ADD', rough, n.m('MULTIPLY', n.m('SUBTRACT', n1, .5), .28)), backrough)
    if aged:
        ro = n.m('ADD', ro, n.m('MULTIPLY', n.attr('age'), .22), clamp=True)
    h = n.m('ADD', n.m('MULTIPLY', veins, -1.0), n.m('MULTIPLY', n2, .28))
    kw = dict(Base_Color=fr, Roughness=ro, Thin_Wall=True, Subsurface_Weight=sss, Specular_IOR_Level=spec, IOR=1.45, Normal=n.bump(h, bump, bdist))
    if fuzz:
        kw.update(Sheen_Weight=fuzz, Sheen_Roughness=.4, Sheen_Tint=light)
    if glow is not None:
        kw.update(Emission_Color=glow[0], Emission_Strength=glow[1])
    n.out(n('ShaderNodeBsdfPrincipled', **kw))
    return m


def stem_mat(name, a, b, rough=.5, scale=60, old=None, bump=.3, sss=.0):
    """茎・枝。lf.x に沿って a→b"""
    m, n = material(name)
    x = n.xyz(n.attr('lf', 'Vector'))
    P = n.obj()
    nz = n.noise(P, scale, 4)
    col = n.mix(n.m('ADD', x[0], n.m('MULTIPLY', n.m('SUBTRACT', nz, .5), .6), clamp=True), a, b)
    col = n.mix(n.rng(n.noise(P, scale * 5, 3), .4, .75, 0, .35), col, n.mix(.6, col, ok(.24, .035, 60)))
    if old is not None:
        col = n.mix(n.rng(n.attr('age'), .05, .5, 0, 1), col, old)
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=col, Roughness=rough, IOR=1.45, Subsurface_Weight=sss, Subsurface_Radius=(1.0, .8, .3), Subsurface_Scale=.002,
            Normal=n.bump(n.noise(P, scale * 3, 4), bump, .0008)))
    return m


def moss_mat(name='NF_Moss'):
    """苔の葉先まで1本ずつの形に使う。lf.x=根元→先端"""
    m, n = material(name)
    x = n.xyz(n.attr('lf', 'Vector'))
    ti = n.attr('tint', typ='INSTANCER')
    big = n.noise(n.pos(), 7.0, 3)
    f = n.m('ADD', n.m('MULTIPLY', ti, .55), n.m('MULTIPLY', x[2], .45))
    f = n.m('ADD', f, n.m('MULTIPLY', n.m('SUBTRACT', big, .5), .9), clamp=True)
    tip = n.mix(f, ok(.60, .085, 127, 'moss_tip_dark'), ok(.77, .098, 112, 'moss_tip_light'))
    midc = n.mix(f, ok(.46, .070, 126, 'moss_mid'), ok(.57, .085, 115, 'moss'))
    col = n.mix(n.rng(x[0], .35, 1.0, 0, 1, True), n.mix(n.rng(x[0], 0, .45, 0, 1), ok(.31, .048, 90, 'moss_root'), midc), tip)
    dry = n.rng(n.noise(n.pos(), 11.0, 4), .56, .72, 0, .55, True)              # 乾いて茶色がかった所
    col = n.mix(dry, col, n.mix(x[0], ok(.30, .045, 72), ok(.60, .078, 92, 'moss_dry')))
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=col, Roughness=.55, Thin_Wall=True, Subsurface_Weight=.5, IOR=1.42, Specular_IOR_Level=.35, Sheen_Weight=.28, Sheen_Roughness=.4, Sheen_Tint=ok(.78, .09, 122)))
    return m


def moss_shoots(rng, n=9, spread=.006, h=.007, leaves=9, w=.0008, out=.9, curl=.5, star=False):
    """苔の小株：n 本の茎に細い葉を輪生させる（1葉＝折れ目つきの細い3段）"""
    g = Geo()
    for k in range(n):
        a, r = rng.uniform(0, TAU), spread * math.sqrt(rng.uniform(0, 1))
        base = np.array([r * math.cos(a), r * math.sin(a), 0])
        H = h * rng.uniform(.65, 1.2)
        lean = np.array([math.cos(a), math.sin(a), 0]) * r / max(spread, 1e-6) * rng.uniform(.1, .5) + rng.normal(0, .12, 3) * [1, 1, 0]
        ti = rng.uniform(0, 1)
        ax = lambda t: base + (np.array([0, 0, 1.0]) * t + lean * t * t) * H
        for i in range(leaves):
            q = (i + .4) / leaves
            z0 = .25 + .72 * q if not star else .80 + .2 * q
            th = i * 2.4 + rng.uniform(-.3, .3)
            el = (rad(12) + rad(62) * q ** 1.5) if not star else rad(8) + rad(66) * q
            D = np.array([math.cos(th) * math.cos(el), math.sin(th) * math.cos(el), math.sin(el)])
            S = np.array([-math.sin(th), math.cos(th), 0])
            U = np.cross(D, S)
            ln = H * out * rng.uniform(.7, 1.1) * (1 - .35 * q)
            o = ax(z0)
            pts, uu = [], []
            for t_, ww in ((0, .55), (.45, 1.0), (1.0, 0.06)):
                c = o + D * ln * t_ + U * (curl * ln * t_ * t_ * .35)
                pts += [c - S * w * ww + U * w * .5 * ww, c, c + S * w * ww + U * w * .5 * ww]
                uu += [.35 * z0 + .65 * t_ * (.6 + .4 * z0)] * 3
            f = [(0, 3, 4, 1), (1, 4, 5, 2), (3, 6, 7, 4), (4, 7, 8, 5)]
            g.add(pts, Q=f, u=np.array(uu), v=np.tile([-1, 0, 1], 3), tint=ti)
        sp = np.array([ax(t) for t in (0, .5, 1.0)])
        g.merge(rod(sp, [w * .7, w * .6, w * .3], 3, tint=ti, cap=False, u=[.0, .15, .4]))
    return g


def moss_source(seed=5):
    """岩・倒木・苔クッションで共有する苔の小株 6種"""
    c = bpy.data.collections.get('NF_MossSrc')
    if c:
        return c
    rng = np.random.default_rng(seed)
    mm = moss_mat()
    ms = []
    for k in range(6):
        g = moss_shoots(rng, n=15, spread=.0068, h=rng.uniform(.0058, .0085), leaves=11, w=.00036, out=.52)
        ms.append(g.mesh(f'NF_MossTuft_{k}', [mm]))
    return source('NF_MossSrc', ms)


def scatter_on(name, V, N, w, d, rng, items, nitems, c, size=(.8, 1.3), up=.35, sink=.0015, cand=None):
    """重み w のある頂点の上へ、間隔 d でほぼ等間隔に置く。w が小さい所ほど小さく、まばら"""
    ok_ = np.where(w > .02)[0]
    cand = cand or min(len(ok_) * 3, 400000)
    i = rng.choice(ok_, cand)
    P = V[i] + rng.normal(0, d * .35, (cand, 3))
    P -= N[i] * np.einsum('ij,ij->i', P - V[i], N[i])[:, None]            # 面の上へ戻す
    g = np.floor(P / d + rng.uniform(0, 1, 3)).astype(np.int64)
    _, k = np.unique(g[:, 0] * 73856093 ^ g[:, 1] * 19349663 ^ g[:, 2] * 83492791, return_index=True)
    k = k[rng.uniform(0, 1, len(k)) < np.clip(w[i[k]] * 2.2, 0, 1)]
    i, P = i[k], P[k]
    n = len(i)
    D = N[i] + np.array([0, 0, up]) + rng.normal(0, .16, (n, 3))
    q = np.clip(w[i] / max(w.max(), 1e-6), 0, 1) ** .5
    print(f'  {name}: {n}')
    return scatter(name, P - N[i] * sink, euler_from_z(D, rng.uniform(0, TAU, n)), rng.uniform(*size, n) * (.55 + .45 * q), rng.integers(0, nitems, n), rng.uniform(0, 1, n), items, c)


# ───────── 集計 ─────────
def report(names):
    dg = bpy.context.evaluated_depsgraph_get()
    rows = {}
    for nm in names:
        c = bpy.data.collections[nm]
        base = tot = 0
        lo, hi = np.full(3, 1e9), np.full(3, -1e9)
        for o in c.objects:
            sc = [m for m in o.modifiers if m.type == 'NODES']
            if sc:
                items = [x.data for x in sorted(next(i for i in [getattr(sc[0].properties.inputs, s.identifier).value for s in sc[0].node_group.interface.items_tree
                                                                 if s.item_type == 'SOCKET' and s.in_out == 'INPUT' and s.name == 'Items']).objects, key=lambda q: q.name)]
                tc = np.array([sum(len(p.vertices) - 2 for p in me.polygons) if len(me.polygons) < 20000 else len(me.loops) - 2 * len(me.polygons) for me in items])
                idx = np.empty(len(o.data.vertices), np.int32)
                o.data.attributes['idx'].data.foreach_get('value', idx)
                tot += int(tc[idx].sum())
            else:
                t = len(o.data.loops) - 2 * len(o.data.polygons)
                base += t
                tot += t
            P = verts(o.data).astype(float)
            M = np.array(o.matrix_basis)
            P = P @ M[:3, :3].T + M[:3, 3]
            lo, hi = np.minimum(lo, P.min(0)), np.maximum(hi, P.max(0))
        rows[nm] = dict(mesh_tris=base, render_tris=tot, size=[round(float(a), 3) for a in hi - lo], zmin=round(float(lo[2]), 3), zmax=round(float(hi[2]), 3), objects=len(c.objects))
        print(f'{nm:14s} mesh {base:8d}  render {tot:9d}  size {rows[nm]["size"]}  z {rows[nm]["zmin"]}..{rows[nm]["zmax"]}  obj {len(c.objects)}', flush=True)
    return rows

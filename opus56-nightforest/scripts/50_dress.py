# 工程4：ドレス。胴着は体の面から起こし、スカートと羽衣はクロス計算で落とす → assets/dress.blend
# --part=bodice|skirt0|skirt1|skirt2|cape  で部位ごとに計算し、tmp/dress_<part>.npz に保存。--part=build で組み立て
from nf import *
from mathutils.bvhtree import BVHTree
PART = opt('part', 'build')
G = np.load(os.path.join(ASSETS, 'body_groups.npz'))
J = json.load(open(os.path.join(ASSETS, 'pose.json')))
jp = lambda n: np.array(J[n]['M'])[:3, 3]
OUT = lambda k: os.path.join(TMP, f'dress_{k}.npz')
rng = np.random.default_rng(5)
YAW = math.radians(12.0)
FWD = np.array([math.sin(YAW), -math.cos(YAW), 0])      # 体の正面
RGT = np.array([math.cos(YAW), math.sin(YAW), 0])       # 体の +X 側


def load_body():
    bpy.ops.wm.open_mainfile(filepath=os.path.join(ASSETS, 'body_posed.blend'))
    ob = bpy.data.objects['Body']
    P = verts(ob.data).astype(float)
    isb = np.zeros(len(P), bool)
    isb[G['body']] = True
    F = [tuple(p.vertices) for p in ob.data.polygons if isb[list(p.vertices)].all()]
    return ob, P, F


def torso_section(P, z, tol=.012):
    """高さ z の胴の断面（腕を除く）の中心と外形半径関数"""
    c0 = np.interp(z, [jp('spine05')[2], jp('spine01')[2]], [0, 1])
    c = jp('spine05') * (1 - c0) + jp('spine01') * c0
    m = np.abs(P[:, 2] - z) < tol
    Q = P[m][:, :2] - c[:2]
    Q = Q[np.linalg.norm(Q, axis=1) < .24]
    return c[:2], Q


def cloth(ob, frames, pin, quality=7, mass=.16, bend=.35, stiff=14, damp=4, colliders=(), dist=.004, self_col=False, pressure=None, wind=None, gravity=1.0):
    s = bpy.context.scene
    for c in colliders:
        if 'Collision' not in c.modifiers:
            c.modifiers.new('Collision', 'COLLISION')
        c.collision.thickness_outer = .004
        c.collision.cloth_friction = 12
        c.collision.damping = .4
    vg = ob.vertex_groups.new(name='pin')
    for i, w in pin.items():
        vg.add([int(i)], float(w), 'REPLACE')
    md = ob.modifiers.new('Cloth', 'CLOTH')
    cs, cc = md.settings, md.collision_settings
    cs.quality, cs.mass, cs.air_damping = quality, mass, 2.0
    cs.tension_stiffness = cs.compression_stiffness = stiff
    cs.shear_stiffness = stiff * .5
    cs.bending_stiffness = bend
    cs.tension_damping = cs.compression_damping = cs.shear_damping = damp
    cs.bending_damping = .5
    cs.vertex_group_mass = 'pin'
    cs.effector_weights.gravity = gravity
    cc.use_collision, cc.collision_quality, cc.distance_min = True, 3, dist
    cc.use_self_collision = self_col
    if self_col:
        cc.self_distance_min = .003
    md.point_cache.frame_start, md.point_cache.frame_end = 1, frames
    s.frame_start, s.frame_end = 1, frames
    t0 = time.time()
    for f in range(1, frames + 1):
        s.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get()
    me = ob.evaluated_get(dg).to_mesh()
    V = verts(me).astype(float)
    print(f'{ob.name} cloth {frames}f {time.time() - t0:.1f}s z {V[:, 2].min():.3f}..{V[:, 2].max():.3f}', flush=True)
    return V


WAIST = jp('spine04')[2] + .035      # 腰の切り替え線の高さ
SPEC = {   # 層: 腰の半径の余裕, 裾までの長さの倍率, ひだの数, 初期の広がり, 裾の円周倍率, 引き裾の長さ
    'skirt0': dict(gap=.006, ln=1.02, pleat=22, flare=.50, amp=.030, nv=62, nu=320, bend=1.2, mass=.24, seed=1, train=.10),
    'skirt1': dict(gap=.012, ln=1.04, pleat=38, flare=.60, amp=.042, nv=66, nu=432, bend=.30, mass=.09, seed=2, train=.22),
    'skirt2': dict(gap=.018, ln=1.07, pleat=32, flare=.68, amp=.050, nv=68, nu=432, bend=.35, mass=.06, seed=3, train=.42),
}


def skirt(k):
    sp = SPEC[k]
    body, P, F = load_body()
    s = bpy.context.scene
    body.vertex_groups.new(name='keep').add(G['body'].tolist(), 1, 'REPLACE')
    mk = body.modifiers.new('m', 'MASK')
    mk.vertex_group = 'keep'
    c, Q = torso_section(P, WAIST)
    nu, nv = sp['nu'], sp['nv']
    a = np.linspace(0, 2 * np.pi, nu, endpoint=False)
    aq = np.arctan2(Q[:, 1], Q[:, 0])
    rw = np.array([np.max(np.where(np.abs((aq - x + np.pi) % (2 * np.pi) - np.pi) < .16, np.linalg.norm(Q, axis=1), 0)) for x in a])
    rw = np.where(rw < .05, np.median(rw[rw > .05]), rw)
    for _ in range(30):
        rw = (np.roll(rw, 1) + rw * 2 + np.roll(rw, -1)) / 4
    rw += sp['gap']
    L = (WAIST) * sp['ln']
    t = np.linspace(0, 1, nv) ** 1.0
    T, A = np.meshgrid(t, a, indexing='ij')
    r2 = np.random.default_rng(sp['seed'])
    # ひだ：腰で細かく寄せ、裾へ向かって合流しながら大きくなる
    ph = r2.uniform(0, 6.28, 4)
    warp = A + .10 * np.sin(3 * A + ph[0]) + .06 * np.sin(7 * A + ph[1])
    fold = np.sin(sp['pleat'] * warp) * (.35 + .65 * (1 - T)) + .8 * np.sin(sp['pleat'] * .5 * warp + ph[2]) * T
    back = -(np.cos(A) * FWD[0] + np.sin(A) * FWD[1])         # 後ろ側を少し長く引く
    R = rw[None] + sp['flare'] * (T ** .92) * (1 + sp['train'] * np.clip(back, 0, 1) ** 1.5) + sp['amp'] * fold * smooth(0, .18, T) * (.35 + .65 * T)
    X = c[0] + R * np.cos(A)
    Y = c[1] + R * np.sin(A)
    LL = L * (1 + sp['train'] * .36 * np.clip(back, 0, 1) ** 1.5)
    drop = np.sqrt(np.maximum((T * LL) ** 2 - (sp['flare'] * T * .80) ** 2, 0))
    Z = WAIST - drop
    Z = np.maximum(Z, .012)
    V0 = np.stack([X, Y, Z], -1).reshape(-1, 3)
    Fq = grid_faces(nv, nu, close_v=True)
    ob = mesh_ob(k, V0, Fq)
    # 床（石の上面）
    bpy.ops.mesh.primitive_plane_add(size=6, location=(0, 0, 0))
    floor = bpy.context.object
    # 内側で広がりを支える見えないペチコート
    tt = np.linspace(0, 1, 24)
    fl = {'skirt0': .37, 'skirt1': .405, 'skirt2': .43}[k]
    rr = rw.mean() - .012 + fl * tt ** .72 - .05 * smooth(.86, 1.0, tt)
    TT, AA = np.meshgrid(tt, np.linspace(0, 2 * np.pi, 72, endpoint=False), indexing='ij')
    RR = rr[:, None] * np.ones_like(AA)
    Vp = np.stack([c[0] + RR * np.cos(AA) - FWD[0] * .03 * TT, c[1] + RR * np.sin(AA) - FWD[1] * .03 * TT, WAIST - .02 - TT * (WAIST - .05)], -1).reshape(-1, 3)
    pet = mesh_ob('Petticoat', Vp, grid_faces(24, 72, close_v=True))
    pin = {i: 1.0 for i in range(nu * 2)}
    V = cloth(ob, opt('frames', 70, int), pin, quality=6, mass=sp['mass'], bend=sp['bend'], colliders=(floor, pet), dist=.004, damp=6)
    np.savez_compressed(OUT(k), V=V, F=Fq, nu=nu, nv=nv, a=a, c=c, V0=V0)


# ───────── 肩のフリル（オフショルダーの折り返し）と、背中のケープ ─────────
def neck_path(bvh, n, lift=.006):
    """胸の上→上腕の付け根の上→背中 を回る閉じた線。体の面に沿わせる"""
    c = (jp('upperarm01.L') + jp('upperarm01.R')) / 2
    ax = jp('upperarm01.L') - jp('upperarm01.R'); hw = np.linalg.norm(ax) / 2; ax /= np.linalg.norm(ax)
    a = np.linspace(0, 2 * np.pi, n, endpoint=False)
    fr = np.cross([0, 0, 1.0], ax); fr = -fr if fr @ FWD < 0 else fr
    ca, sa = np.cos(a), np.sin(a)                       # a=0: 左肩, 90度: 正面, 180度: 右肩, 270度: 背中
    se = lambda v, p: np.sign(v) * np.abs(v) ** p
    P = c + ax * (se(ca, .62) * (hw + .030))[:, None] + fr * (se(sa, .80) * .135)[:, None]
    P[:, 2] = c[2] + .035 * np.abs(ca) ** 1.6 - np.where(sa > 0, .062, .078) * np.abs(sa) ** 1.3
    Q = []
    for p, q_ in zip(P, ca):
        h = bvh.find_nearest(Vector(p))
        d = np.array(p) - np.array(h[0])
        nn = np.array(h[1])
        Q.append(np.array(h[0]) + nn * lift)
    Q = np.array(Q)
    for _ in range(10):
        Q = (np.roll(Q, 1, 0) + 2 * Q + np.roll(Q, -1, 0)) / 4
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(np.concatenate([Q, Q[:1]]), axis=0), axis=1))])
    q = np.linspace(0, d[-1], n, endpoint=False)
    Qc = np.concatenate([Q, Q[:1]])
    return np.stack([np.interp(q, d, Qc[:, i]) for i in range(3)], 1), d[-1], fr


def body_collider():
    body, P, F = load_body()
    body.vertex_groups.new(name='keep').add(G['body'].tolist(), 1, 'REPLACE')
    mk = body.modifiers.new('m', 'MASK')
    mk.vertex_group = 'keep'
    return body, P, BVHTree.FromPolygons([tuple(v) for v in P], F)


def collar(k):
    """2段のフリル。外周を首線の約2.2倍に寄せて、重みで自然に波打たせる"""
    body, P, bvh = body_collider()
    lay = int(k[-1])
    ln, gath, npl = ((.150, 2.3, 44), (.105, 2.1, 52))[lay]
    nu, nv = 520, 22
    C, L, fr = neck_path(bvh, nu, .007 + .004 * lay)
    cen = C.mean(0)
    out = C - cen; out[:, 2] = 0; out /= np.linalg.norm(out, axis=1)[:, None]
    r2 = np.random.default_rng(40 + lay)
    a = np.linspace(0, 2 * np.pi, nu, endpoint=False)
    warp = a + .05 * np.sin(5 * a + r2.uniform(0, 6)) + .03 * np.sin(11 * a + r2.uniform(0, 6))
    v = np.linspace(0, 1, nv)
    amp = (gath - 1) ** .5 * L / npl * .50
    f = np.sin(npl * warp)[:, None] * (amp * smooth(0, .5, v))[None]
    tan = np.roll(C, -1, 0) - np.roll(C, 1, 0); tan /= np.linalg.norm(tan, axis=1)[:, None]
    f2 = np.cos(npl * warp)[:, None] * (amp * .8 * smooth(0, .5, v))[None]
    V0 = C[:, None] + out[:, None] * ((v * ln * .92)[None] + f * .35)[..., None] + np.array([0, 0, 1.0]) * (f - v[None] * ln * .10)[..., None] + tan[:, None] * f2[..., None]
    ob = mesh_ob(k, V0.reshape(-1, 3), grid_faces(nu, nv, close_u=True))
    pin = {i * nv + j: 1.0 for i in range(nu) for j in (0,)}
    V = cloth(ob, opt('frames', 45, int), pin, quality=8, mass=.05, bend=.22, stiff=12, colliders=[body], dist=.004, damp=5)
    np.savez_compressed(OUT(k), V=V, F=grid_faces(nu, nv, close_u=True), nu=nu, nv=nv, C=C)


def cape():
    """背中の首線から下がる、薄いオーガンザのケープ。前からの弱い風で後ろへふくらむ"""
    body, P, bvh = body_collider()
    C, L, fr = neck_path(bvh, 520, .012)
    i0, i1 = int(520 * .555), int(520 * .945)              # 右肩の後ろ → 左肩の後ろ
    top = C[i0:i1 + 1]
    nu, nv = 300, 110
    u = np.linspace(0, 1, nu)
    top = np.stack([np.interp(u, np.linspace(0, 1, len(top)), top[:, i]) for i in range(3)], 1)
    v = np.linspace(0, 1, nv)
    r2 = np.random.default_rng(9)
    ph = r2.uniform(0, 6.28, 4)
    fan = (u - .5) * 2                                     # -1 右 .. 1 左
    ln = 1.50 - .16 * np.abs(fan) ** 2
    bk = -FWD
    side = RGT * -1 if (top[0] - top[-1]) @ RGT > 0 else RGT
    pleat = np.sin(2 * np.pi * 13 * (u + .012 * np.sin(9 * u + ph[0])) + ph[1])
    U, T = np.meshgrid(u, v, indexing='ij')
    W_ = (fan * .80)[:, None] * (T ** .95) * 1.0            # 横への広がり
    B_ = .10 * T ** .5 + .62 * T ** 1.35 + (.012 + .055 * T) * pleat[:, None] * smooth(0, .15, T)
    drop = np.sqrt(np.maximum((T * ln[:, None]) ** 2 - (W_ * .75) ** 2 - (.62 * T ** 1.35) ** 2, 0))
    V0 = top[:, None] + side * W_[..., None] + bk * B_[..., None] - np.array([0, 0, 1.0]) * drop[..., None]
    V0[..., 2] = np.maximum(V0[..., 2], .02)
    ob = mesh_ob('cape', V0.reshape(-1, 3), grid_faces(nu, nv))
    pin = {i * nv: 1.0 for i in range(nu)}
    cols = [body]
    if os.path.exists(OUT('skirt2')):
        f = np.load(OUT('skirt2'))
        cols.append(mesh_ob('SkirtCol', f['V'], f['F']))
    bpy.ops.mesh.primitive_plane_add(size=6, location=(0, 0, .002))
    cols.append(bpy.context.object)
    # 風：前から後ろへ、わずかに上と左へ。むらを付ける
    for nm, d, st, ns in (('wind', bk + np.array([.25, 0, .22]), 34.0, 3.0),):
        e = bpy.data.objects.new(nm, None); link(e)
        e.location = tuple(np.array([0, 0, 1.0]) - d * 2)
        e.rotation_euler = Vector(d).to_track_quat('Z', 'Y').to_euler()
        bpy.context.view_layer.objects.active = e
        with bpy.context.temp_override(object=e, active_object=e):
            bpy.ops.object.forcefield_toggle()
        e.field.type, e.field.strength, e.field.noise, e.field.flow = 'WIND', st, ns, 1.0
    V = cloth(ob, opt('frames', 60, int), pin, quality=7, mass=.045, bend=.16, stiff=10, colliders=cols, dist=.005, damp=4)
    np.savez_compressed(OUT('cape'), V=V, F=grid_faces(nu, nv), nu=nu, nv=nv, top=top)


# ───────── 組み立て ─────────
def periodic_smooth(R, sa, sz):
    for _ in range(sa):
        R = (np.roll(R, 1, 1) + 2 * R + np.roll(R, -1, 1)) / 4
    for _ in range(sz):
        R = np.concatenate([R[:1], (R[:-2] + 2 * R[1:-1] + R[2:]) / 4, R[-1:]])
    return R


class Sheet:
    """(a, t) で引ける曲面。a は周方向（ラジアン）、t は上0→下1"""
    def __init__(self, V, nt, na):
        self.V, self.nt, self.na = V.reshape(nt, na, 3), nt, na
        dA = np.roll(self.V, -1, 1) - np.roll(self.V, 1, 1)
        dT = np.gradient(self.V, axis=0)
        N = np.cross(dA, dT)
        N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-12
        c = self.V.mean((0, 1))
        if ((self.V - c) * N)[..., :2].sum() < 0:
            N = -N
        self.N = N

    def __call__(self, a, t, lift=0.0):
        x = np.mod(np.asarray(a, float) / (2 * np.pi), 1) * self.na
        y = np.clip(np.asarray(t, float), 0, 1) * (self.nt - 1)
        i, j = np.floor(x).astype(int) % self.na, np.minimum(np.floor(y).astype(int), self.nt - 2)
        fx, fy = (x - np.floor(x))[..., None], (y - j)[..., None]
        g = lambda M: (M[j, i] * (1 - fx) + M[j, (i + 1) % self.na] * fx) * (1 - fy) + (M[j + 1, i] * (1 - fx) + M[j + 1, (i + 1) % self.na] * fx) * fy
        n = g(self.N)
        n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-12
        return g(self.V) + n * np.asarray(lift)[..., None], n


def leaf_patch(sh, a0, t0, ang, ln, wd, lift=.0014, nu=7, nv=5, scale_a=1.0):
    """曲面に沿う小さな葉の刺繍。ln, wd は m"""
    u, v = np.meshgrid(np.linspace(0, 1, nu), np.linspace(-1, 1, nv), indexing='ij')
    w = wd * np.sin(np.pi * np.clip(u, .02, .98) ** .8)
    x, y = u * ln, v * w * .5
    ca, sa = math.cos(ang), math.sin(ang)
    X, Y = x * ca - y * sa, x * sa + y * ca
    P, _ = sh(a0 + X / scale_a, t0 + Y, lift + .0010 * (1 - v ** 2) * np.sin(np.pi * u) ** .5)
    return P.reshape(-1, 3), [tuple(f) for f in grid_faces(nu, nv)]


def build():
    import dress_mats as DM
    body, P, F = load_body()
    arm = np.zeros(len(P))
    for g in body.vertex_groups:
        if g.name.split('.')[0] in ('upperarm01', 'upperarm02', 'lowerarm01', 'lowerarm02', 'shoulder01'):
            ix = g.index
            for v in body.data.vertices:
                for q in v.groups:
                    if q.group == ix:
                        arm[v.index] += q.weight
    tors = np.zeros(len(P), bool)
    tors[G['body']] = True
    tors &= (arm < .35)
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    M = DM.make()
    fa = math.atan2(FWD[1], FWD[0])                       # 正面の角度
    rel = lambda a: (a - fa + np.pi) % (2 * np.pi) - np.pi
    # ── 胴着：胴の外形を角度×高さの半径関数にし、なめらかに包む
    na, nz = 288, 72
    a = np.linspace(0, 2 * np.pi, na, endpoint=False)
    zt = np.linspace(WAIST - .012, 1.215, nz)
    s1, s0 = jp('spine01'), jp('spine05')
    R, C = np.zeros((nz, na)), np.zeros((nz, 2))
    for k, z in enumerate(zt):
        c0 = np.interp(z, [s0[2], s1[2]], [0, 1])
        C[k] = (s0 * (1 - c0) + s1 * c0)[:2] + FWD[:2] * .035
        m = tors & (np.abs(P[:, 2] - z) < .012)
        Q = P[m][:, :2] - C[k]
        aq, rq = np.arctan2(Q[:, 1], Q[:, 0]), np.linalg.norm(Q, axis=1)
        d = np.abs((aq[None] - a[:, None] + np.pi) % (2 * np.pi) - np.pi)
        w = np.where(d < .13, rq[None], 0)
        R[k] = w.max(1)
        bad = R[k] < .04
        R[k][bad] = np.interp(a[bad], a[~bad], R[k][~bad], period=2 * np.pi)
    R = periodic_smooth(R, 26, 14) + .0052
    x = rel(a)
    # ハート型の襟ぐり：正面の中央で下がり、胸の上で高く、脇と背で低い
    ztop = 1.178 + .012 * np.exp(-((np.abs(x) - .60) / .36) ** 2) - .012 * np.exp(-(x / .20) ** 2) - .040 * smooth(1.5, 2.6, np.abs(x))
    v = np.linspace(0, 1, 90)
    VV, AA = np.meshgrid(v, a, indexing='ij')
    Z = (WAIST - .012) + (ztop[None] - WAIST + .012) * (1 - VV)
    zi = (Z - zt[0]) / (zt[1] - zt[0])
    k0 = np.clip(np.floor(zi).astype(int), 0, nz - 2)
    fz = np.clip(zi - k0, 0, 1)
    ii = np.arange(na)[None]
    RR = R[k0, ii] * (1 - fz) + R[k0 + 1, ii] * fz
    seams = np.array([0.0, .55, -.55, 1.25, -1.25, 2.0, -2.0, 2.75, -2.75])
    sd = np.min(np.abs(rel(AA)[..., None] - seams), -1)
    RR = RR - .0011 * np.exp(-(sd / .012) ** 2) + .0012 * np.exp(-((sd - .035) / .02) ** 2)
    CC = C[k0] * (1 - fz[..., None]) + C[k0 + 1] * fz[..., None]
    Vb = np.stack([CC[..., 0] + RR * np.cos(AA), CC[..., 1] + RR * np.sin(AA), Z], -1)
    bod = Sheet(Vb.reshape(-1, 3), 90, na)
    o = mesh_ob('DR_Bodice', Vb.reshape(-1, 3), grid_faces(90, na, close_v=True), 'DRESS', mats=[M['satin2']], attrs={'dt': VV.ravel(), 'da': AA.ravel()})
    sm = o.modifiers.new('sol', 'SOLIDIFY')
    sm.thickness, sm.offset = .0024, -1
    # ── スカート 3 層
    sheets = {}
    for k, mt in (('skirt0', 'satin'), ('skirt1', 'tulle'), ('skirt2', 'organza')):
        d = np.load(OUT(k))
        nu, nv = int(d['nu']), int(d['nv'])
        T, A = np.meshgrid(np.linspace(0, 1, nv), d['a'], indexing='ij')
        # 腰の上端を胴着の面へ寄せて隙間をなくす
        Vk = d['V'].reshape(nv, nu, 3).copy()
        ang = np.arctan2(Vk[0, :, 1] - C[0, 1], Vk[0, :, 0] - C[0, 0])
        pb, nb = bod(ang, np.full(nu, .985), {'skirt0': .0012, 'skirt1': .0024, 'skirt2': .0036}[k])
        dl = pb - Vk[0]
        dl[:, 2] = 0
        Vk += dl[None] * (1 - smooth(0, .16, np.linspace(0, 1, nv)))[:, None, None]
        Vk = Vk.reshape(-1, 3)
        o = mesh_ob('DR_' + k, Vk, d['F'], 'DRESS', mats=[M[mt]], attrs={'dt': T.ravel(), 'da': A.ravel()})
        sb = o.modifiers.new('sub', 'SUBSURF')
        sb.levels, sb.render_levels = 1, 2
        if k == 'skirt0':
            so = o.modifiers.new('sol', 'SOLIDIFY')
            so.thickness, so.offset = .0016, -1
        sheets[k] = Sheet(Vk, nv, nu)
    sk = sheets['skirt2']
    # 裾の金の縁取り
    aa = np.linspace(0, 2 * np.pi, 1400)
    for k, r_ in (('skirt2', .0016), ('skirt1', .0009)):
        Pk, _ = sheets[k](aa, np.ones_like(aa) * .9985, .0006)
        Vt, Ft = tube(Pk, r_, 6, cap=False)
        mesh_ob('DR_Hem_' + k, Vt, Ft, 'DRESS', mats=[M['gold' if k == 'skirt2' else 'thread']])
    r2 = np.random.default_rng(31)
    # ── 刺繍：裾から立ち上がる蔓と葉、上へ向かってまばらな葉と星粒
    th, lf, bd = [], [], []

    def bead(p, r_):
        bd.append((p, r_))
    Rh = .60
    for i in range(26):
        a0 = fa + i * 2 * np.pi / 26 + r2.normal(0, .015)
        s = np.linspace(0, 1, 70)
        hgt = r2.uniform(.26, .44) * (1.0 if i % 2 else .72)
        aw = a0 + (.050 * np.sin(s * 5.6 + (i % 2) * np.pi) * (1 - .4 * s))
        tw = .985 - hgt * s
        Pk, _ = sk(aw, tw, .0011)
        th.append(tube(Pk, .00085 * (1 - .5 * s), 5))
        for j in range(5, 66, 5):
            sg = 1 if (j // 5) % 2 else -1
            da, dt = np.gradient(aw)[j] * Rh, np.gradient(tw)[j]
            an = math.atan2(dt, da) + sg * .85
            ln = .024 * (1 - .45 * s[j]) * r2.uniform(.85, 1.15)
            lf.append(leaf_patch(sk, aw[j], tw[j], an, ln, ln * .42, scale_a=Rh))
            if j % 10 == 0:
                p, _ = sk(aw[j] - sg * .010 / Rh * .9, tw[j] - .004, .0016)
                bead(p, .0014)
        p, _ = sk(aw[-1], tw[-1] - .008, .002)
        bead(p, .0022)
    for i in range(420):
        t0 = 1 - r2.beta(1.0, 2.0) * .92
        a0 = r2.uniform(0, 2 * np.pi)
        ln = r2.uniform(.007, .013)
        lf.append(leaf_patch(sk, a0, t0, r2.uniform(0, 6.28), ln, ln * .5, nu=5, nv=5, scale_a=.20 + .42 * t0))
    for i in range(2600):
        t0 = 1 - r2.beta(1.0, 1.7)
        p, _ = sk(r2.uniform(0, 2 * np.pi), t0, .0014)
        bead(p, r2.choice([.0008, .0011, .0015], p=[.55, .33, .12]))
    # 胴着の刺繍：腰の中央から胸へ広がる左右対称の蔓
    for sg in (1, -1):
        for q in range(6):
            s = np.linspace(0, 1, 60)
            a0 = fa + sg * (.04 + .17 * q)
            sp_ = sg * (.18 + .10 * q)
            aw = a0 + sp_ * s ** 1.4 + sg * .05 * np.sin(s * 6 + q)
            tw = .99 - (.90 - .07 * q) * s
            Pk, _ = bod(aw, tw, .0010)
            th.append(tube(Pk, .00075 * (1 - .4 * s), 5))
            for j in range(4, 58, 5):
                sd_ = 1 if (j // 5) % 2 else -1
                da, dt = np.gradient(aw)[j] * .13, np.gradient(tw)[j] * .21
                an = math.atan2(dt, da) + sd_ * .8
                ln = .0125 * r2.uniform(.85, 1.15)
                u_, v_ = np.meshgrid(np.linspace(0, 1, 7), np.linspace(-1, 1, 5), indexing='ij')
                w_ = ln * .42 * np.sin(np.pi * np.clip(u_, .02, .98) ** .8)
                X, Y = u_ * ln * math.cos(an) - v_ * w_ * .5 * math.sin(an), u_ * ln * math.sin(an) + v_ * w_ * .5 * math.cos(an)
                Pl, _ = bod(aw[j] + X / .13, tw[j] + Y / .21, .0013 + .0008 * (1 - v_ ** 2))
                lf.append((Pl.reshape(-1, 3), [tuple(f) for f in grid_faces(7, 5)]))
                if j % 10 == 4:
                    p, _ = bod(aw[j] - sd_ * .045, tw[j] - .01, .0015)
                    bead(p, .0013)
    # 襟ぐりの縁：金の撚り紐＋小さな真珠
    Pk, _ = bod(aa, np.zeros_like(aa) + .004, .0008)
    for q in (0, np.pi):
        _, Nn, Bn = frames(Pk)
        w_ = np.linspace(0, 2 * np.pi * 110, len(aa)) + q
        th.append(tube(Pk + Nn * (np.cos(w_) * .0009)[:, None] + Bn * (np.sin(w_) * .0009)[:, None], .0010, 5, cap=False))
    pearls = []
    for x_ in np.linspace(0, 2 * np.pi, 150, endpoint=False):
        p, _ = bod(np.array(x_), np.array(.030), .0016)
        pearls.append((p, .0021))
    # ── 腰の帯と中央の飾り
    # 断面が閉じた帯。横に3本の折り目が走り、胴着とスカートの継ぎ目を隙間なく覆う
    ang = np.linspace(0, 2 * np.pi, 34, endpoint=False)
    G2, A2 = np.meshgrid(ang, aa[:-1], indexing='ij')
    pt, n_ = bod(A2, .985 - 0 * A2, 0)
    n_[..., 2] = 0
    n_ /= np.linalg.norm(n_, axis=-1, keepdims=True)
    vee = .020 * np.exp(-(rel(A2) / .42) ** 2)                 # 前中央でV字に下がる
    bw = .0165 + .006 * np.exp(-(rel(A2) / .30) ** 2)
    zz = np.sin(G2)
    ps = pt + n_ * (.0016 + .0062 * np.cos(G2) + .0011 * np.cos(zz * 10 + 1.2 * np.sin(A2 * 3)) * (np.cos(G2) > 0))[..., None]
    ps[..., 2] += zz * bw - vee * (1 - zz) * .5 - .002
    mesh_ob('DR_Sash', ps.reshape(-1, 3), grid_faces(34, len(aa) - 1, close_u=True, close_v=True), 'DRESS', mats=[M['satin2']])
    # ── 肩のフリル（2段）と縁の金糸、首線の撚り帯
    def edge_tube(ln_, r_, closed=False):
        q = np.concatenate([ln_, ln_[:1]]) if closed else ln_
        d_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))])
        w_ = np.linspace(0, d_[-1], len(q) * 2)
        return tube(np.stack([np.interp(w_, d_, q[:, i]) for i in range(3)], 1), r_, 6, cap=not closed)
    for k in ('collar0', 'collar1'):
        d = np.load(OUT(k)); nu, nv = int(d['nu']), int(d['nv'])
        U, T = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij')
        o = mesh_ob('DR_' + k, d['V'], d['F'], 'DRESS', mats=[M['petal']], attrs={'dt': T.ravel(), 'da': U.ravel() * 6.28})
        sb = o.modifiers.new('sub', 'SUBSURF'); sb.levels, sb.render_levels = 1, 2
        Vc = d['V'].reshape(nu, nv, 3)
        th.append(edge_tube(Vc[:, -1], .00085, True))
        for _ in range(300):
            i, j = r2.integers(0, nu - 1), int((1 - r2.beta(1, 2.0)) * (nv - 2))
            bead(Vc[i, j] * .5 + Vc[i + 1, j + 1] * .5, r2.choice([.0008, .0012]))
        C_ = d['C']
    dC = np.roll(C_, -1, 0) - np.roll(C_, 1, 0); dC /= np.linalg.norm(dC, axis=1)[:, None]
    oc = C_ - C_.mean(0); oc[:, 2] = 0; oc /= np.linalg.norm(oc, axis=1)[:, None]
    uc = np.cross(dC, oc); uc *= np.sign(uc[:, 2])[:, None]
    w_ = np.linspace(0, 2 * np.pi, 15, endpoint=False)
    pl_ = .0011 * np.sin(np.arange(len(C_)) * .55)[:, None]
    ring_ = C_[:, None] + oc[:, None] * (np.cos(w_)[None] * (.0052 + pl_) + .002)[..., None] + uc[:, None] * (np.sin(w_)[None] * (.0085 + pl_) + .001)[..., None]
    mesh_ob('DR_NeckBand', ring_.reshape(-1, 3), grid_faces(len(C_), 15, close_u=True, close_v=True), 'DRESS', mats=[M['satin2']])
    q_ = np.linspace(0, len(C_), 170, endpoint=False)
    for x_ in q_:
        i = int(x_) % len(C_)
        bead(C_[i] + oc[i] * .0082 + uc[i] * .003, .0017)
    # ── ケープ
    d = np.load(OUT('cape')); nu, nv = int(d['nu']), int(d['nv'])
    U, T = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij')
    o = mesh_ob('DR_Cape', d['V'], d['F'], 'DRESS', mats=[M['cape']], attrs={'dt': T.ravel(), 'da': U.ravel()})
    sb = o.modifiers.new('sub', 'SUBSURF'); sb.levels, sb.render_levels = 1, 2
    Vc = d['V'].reshape(nu, nv, 3)
    for ln_, r_ in ((Vc[:, -1], .0011), (Vc[0], .0009), (Vc[-1], .0009)):
        th.append(edge_tube(ln_, r_))
    for _ in range(1100):
        i, j = r2.integers(0, nu - 1), int((1 - r2.beta(1, 2.2)) * (nv - 2))
        bead(Vc[i, j] * .5 + Vc[i + 1, j + 1] * .5, r2.choice([.0008, .0012, .0016], p=[.5, .35, .15]))
    for S in 'LR':
        w0, w1 = jp(f'lowerarm02.{S}'), jp(f'wrist.{S}')
        ax = (w1 - w0) / np.linalg.norm(w1 - w0)
        c0 = w1 - ax * .020
        near = tors_ring(P, c0, ax)
        for off, rr in ((0, .0017), (.0050, .0009)):
            th.append(tube(near + ax * off, rr, 8, cap=False))
    V, Fq = join_geo(th)
    mesh_ob('DR_Thread', V, Fq, 'DRESS', mats=[M['gold']])
    V, Fq = join_geo(lf)
    mesh_ob('DR_Leaves', V, Fq, 'DRESS', mats=[M['gold2']])
    # ビーズ・真珠は点に球を配置
    for nm, L_, mt, sub in (('Beads', bd, 'bead', 1), ('Pearls', pearls, 'pearl', 2)):
        inst(nm, np.array([p for p, _ in L_]), np.array([r_ for _, r_ in L_]), M[mt], sub)
    brooch(bod, fa, M)
    print('leaves', len(lf), 'beads', len(bd))
    save(os.path.join(ASSETS, 'dress.blend'))


def tors_ring(P, c, ax, n=64):
    """手首の断面に沿う輪"""
    u = np.cross(ax, [0, 0, 1.0])
    u /= np.linalg.norm(u)
    v = np.cross(ax, u)
    Q = P - c
    m = (np.abs(Q @ ax) < .010) & (np.linalg.norm(Q, axis=1) < .06)
    Q = Q[m]
    q = np.arctan2(Q @ v, Q @ u)
    r = np.linalg.norm(np.stack([Q @ u, Q @ v], 1), axis=1)
    a = np.linspace(0, 2 * np.pi, n)
    R = np.array([np.max(np.where(np.abs((q - x + np.pi) % (2 * np.pi) - np.pi) < .5, r, 0)) for x in a])
    R = np.maximum(R, .015)
    for _ in range(20):
        R = (np.roll(R, 1) + 2 * R + np.roll(R, -1)) / 4
    R[-1] = R[0]
    return c + (u[None] * np.cos(a)[:, None] + v[None] * np.sin(a)[:, None]) * (R + .003)[:, None]


def inst(name, P, r, mat, sub):
    import bmesh
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    S = np.array([v.co for v in bm.verts])
    Fi = np.array([[v.index for v in f.verts] for f in bm.faces])
    bm.free()
    V = (S[None] * r[:, None, None] + P[:, None]).reshape(-1, 3)
    Fq = (Fi[None] + (np.arange(len(P)) * len(S))[:, None, None]).reshape(-1, 3)
    mesh_ob('DR_' + name, V, Fq, 'DRESS', mats=[mat], attrs={'rnd': np.repeat(rng.uniform(size=len(P)), len(S))}, smooth=sub > 1)


def brooch(bod, fa, M):
    """腰の中央：5枚の金の葉と、ほのかに光る黄緑の石"""
    p, n = bod(np.array(fa), np.array(.965), .0105)
    n = np.array([n[0], n[1], 0]) / np.linalg.norm(n[:2])
    x = np.cross([0, 0, 1.0], n)
    y = np.array([0, 0, 1.0])
    parts = []
    for k in range(5):
        an = math.pi / 2 + (k - 2) * .72
        ln = .040 if k == 2 else .032
        u, v = np.meshgrid(np.linspace(0, 1, 14), np.linspace(-1, 1, 9), indexing='ij')
        w = .0092 * np.sin(np.pi * np.clip(u, .01, .99) ** .75)
        X, Y = .004 + u * ln, v * w
        Q = p + (X * math.cos(an) - Y * math.sin(an))[..., None] * x + (X * math.sin(an) + Y * math.cos(an))[..., None] * y + (.0022 + .0030 * np.sin(np.pi * u) - .0018 * np.abs(v))[..., None] * n
        parts.append((Q.reshape(-1, 3), [tuple(f) for f in grid_faces(14, 9)]))
    V, Fq = join_geo(parts)
    o = mesh_ob('DR_BroochLeaves', V, Fq, 'DRESS', mats=[M['gold']])
    o.modifiers.new('sol', 'SOLIDIFY').thickness = .0008
    inst('Gem', (p + n * .006)[None], np.array([.0082]), M['gem'], 4)


if PART.startswith('skirt'):
    skirt(PART)
elif PART.startswith('collar'):
    collar(PART)
elif PART == 'cape':
    cape()
elif PART == 'build':
    build()

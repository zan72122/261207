# 工程3：眼球・まつ毛・眉・涙の縁を、まぶたの縁を実測して作る（素の姿勢の頭部空間） → assets/head_parts.blend
from nf import *
from mathutils.bvhtree import BVHTree
import face_spec as FS

bpy.ops.wm.open_mainfile(filepath=os.path.join(ASSETS, 'body_rest.blend'))
G = np.load(os.path.join(ASSETS, 'body_groups.npz'))
body = bpy.data.objects['Body']
V0 = verts(body.data).astype(float)
rng = np.random.default_rng(3)


def skin_eval(levels=2):
    vg = body.vertex_groups.get('keep') or body.vertex_groups.new(name='keep')
    vg.add(G['body'].tolist(), 1, 'REPLACE')
    if 'mask' not in body.modifiers:
        mk = body.modifiers.new('mask', 'MASK')
        mk.vertex_group = 'keep'
        sb = body.modifiers.new('sub', 'SUBSURF')
    body.modifiers['sub'].levels = levels
    body.modifiers['sub'].render_levels = max(levels, 3)
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    return body.evaluated_get(dg).to_mesh()


me = skin_eval(2)
SV = verts(me).astype(float)
# 頭の部分だけの BVH
_c = V0[G['helper-l-eye']].mean(0)
polys = [tuple(p.vertices) for p in me.polygons if abs(SV[p.vertices[0], 2] - _c[2]) < .07 and SV[p.vertices[0], 1] < _c[1] + .05]
bvh = BVHTree.FromPolygons([tuple(v) for v in SV], polys)
print('skin verts', len(SV), 'head polys', len(polys))
body.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh_clear()


# ───────── 眼球 ─────────
def eye_axis(side):
    """視線の向き。左右とも同じ遠点を見る"""
    a, b = (math.radians(x) for x in FS.GAZE)
    return np.array([math.sin(a) * math.cos(b), -math.cos(a) * math.cos(b), math.sin(b)])


def basis(d):
    d = d / np.linalg.norm(d)
    u = np.cross(d, [0, 0, 1.0])
    u /= np.linalg.norm(u)
    return np.stack([u, np.cross(u, d), d])   # x, y, 前


mS, n = material('EyeSclera')
r, ang = n.attr('eye_r'), n.attr('eye_a')     # eye_r: 虹彩縁=1
vein = n.rng(n.voro(n.vm('MULTIPLY', n.obj(), (420, 420, 420)), 1.0, 'DISTANCE_TO_EDGE'), 0, .035, 1, 0)
scl = n.mix(n.rng(r, 1.15, 2.4, 0, .55, True), ok(.905, .012, 95, 'sclera'), ok(.80, .055, 25, 'sclera_corner'))
scl = n.mix(n.m('MULTIPLY', vein, n.rng(r, 1.5, 2.6, 0, .30)), scl, ok(.60, .13, 25))
fib = n.noise(n.comb(n.m('MULTIPLY', n.m('COSINE', ang), 7.5), n.m('MULTIPLY', n.m('SINE', ang), 7.5), n.m('MULTIPLY', r, 1.1)), 3.2, 5, .62, .25)
fib2 = n.noise(n.comb(n.m('MULTIPLY', n.m('COSINE', ang), 20), n.m('MULTIPLY', n.m('SINE', ang), 20), n.m('MULTIPLY', r, 1.7)), 2.6, 4, .6)
f = n.m('ADD', n.m('MULTIPLY', fib, .62), n.m('MULTIPLY', fib2, .38))
iris = n.ramp(n.rng(f, .30, .70), [(0, ok(.33, .075, 185, 'iris_deep')), (.45, ok(.53, .105, 172, 'iris_mid')), (1, ok(.80, .115, 150, 'iris_light'))])
warm = n.m('MULTIPLY', n.rng(r, .42, .72, 1, 0, True), n.rng(f, .32, .62))
iris = n.mix(n.m('MULTIPLY', warm, .85), iris, ok(.74, .125, 82, 'iris_amber'))
iris = n.mix(n.rng(r, .76, .99, 0, .90, True), iris, ok(.20, .045, 215, 'limbal_ring'))
col = n.mix(n.rng(r, .965, 1.09, 0, 1, True), iris, scl)
col = n.mix(n.rng(r, FS.PUPIL_R * .97, FS.PUPIL_R * 1.05, 1, 0, True), col, ok(.07, .02, 275, 'pupil'))
n.out(n('ShaderNodeBsdfPrincipled', Base_Color=col, Roughness=.45, Subsurface_Weight=n.rng(r, 1.0, 1.2, 0, .5), Subsurface_Radius=(1, .4, .25), Subsurface_Scale=.003, Specular_IOR_Level=.15))

mC, n = material('EyeCornea')
# 角膜は屈折させない。縁で背景が抜けて見えるのを避け、反射だけを重ねる
fr = n('ShaderNodeFresnel', IOR=1.376)
fk = n.m('MINIMUM', n.m('MULTIPLY', fr, 1.25), .22)
lp = n.new('ShaderNodeLightPath')
fk = n.m('MULTIPLY', fk, n.m('SUBTRACT', 1.0, n.m('MAXIMUM', lp.outputs['Is Shadow Ray'], lp.outputs['Is Diffuse Ray'])))
clear = n.mixsh(fk, n('ShaderNodeBsdfTransparent', Color=ok(.985, .004, 200)), n('ShaderNodeBsdfGlossy', Color=ok(.985, .004, 200), Roughness=.02))
r2 = n.attr('eye_r')
vein2 = n.rng(n.voro(n.vm('ADD', n.vm('SCALE', n.obj(), s=230), n.vm('SCALE', n.noise(n.obj(), 160, 3, col=True), s=.9)), 1.0, 'DISTANCE_TO_EDGE'), 0, .022, 1, 0)
sc2 = n.mix(n.rng(r2, 1.25, 2.3, 0, .60, True), ok(.900, .013, 95, 'sclera'), ok(.79, .050, 28, 'sclera_corner'))
sc2 = n.mix(n.m('MULTIPLY', vein2, n.rng(r2, 1.45, 2.4, 0, .28)), sc2, ok(.62, .12, 25))
sc2 = n.mix(n.rng(r2, 1.00, 1.16, .55, 0, True), sc2, ok(.45, .040, 235, 'limbus'))
scl_sh = n('ShaderNodeBsdfPrincipled', Base_Color=sc2, Roughness=.28, Subsurface_Weight=.6, Subsurface_Radius=(1, .45, .3), Subsurface_Scale=.002, Coat_Weight=1.0, Coat_Roughness=.03, Coat_IOR=1.36, Specular_IOR_Level=.3)
n.out(n.mixsh(n.rng(r2, .955, 1.045, 0, 1, True), clear, scl_sh))

mW, n = material('EyeWet')
gl = n('ShaderNodeBsdfPrincipled', Base_Color=ok(.98, .006, 60), Roughness=0.03, IOR=1.336, Transmission_Weight=1.0)
lp = n.new('ShaderNodeLightPath')
n.out(n.mixsh(lp.outputs['Is Shadow Ray'], gl, n('ShaderNodeBsdfTransparent', Color=ok(.98, .006, 60))))

mT, n = material('EyeCaruncle')
n.out(n('ShaderNodeBsdfPrincipled', Base_Color=ok(.68, .115, 22, 'caruncle'), Roughness=.22, Subsurface_Weight=.6, Subsurface_Radius=(1, .3, .2), Subsurface_Scale=.004, Normal=n.bump(n.noise(n.obj(), 900, 3), .15, .0004)))


def eyeball(side, c, R):
    B = basis(eye_axis(side))
    nt, na = 150, 128
    tl = math.asin(FS.IRIS_R)                       # 虹彩縁の角度
    a = np.linspace(0, 2 * np.pi, na, endpoint=False)
    # 内側：瞳孔のくぼみ → 虹彩 → 強膜
    prof, rn = [], []
    yl = math.cos(tl)
    for t in np.linspace(0, 1, 90):
        q = t * FS.IRIS_R
        depth = yl - .035 - .075 * (1 - t) ** 1.2 * smooth(0, 1, t / 1) - .03 * (1 - smooth(.88, 1.0, t))
        if t < FS.PUPIL_R:
            depth -= .30 * smooth(0, 1, (FS.PUPIL_R - t) / FS.PUPIL_R * 3)
        prof.append((q, depth)); rn.append(t)
    for t in np.linspace(tl, math.pi, 62)[1:]:
        prof.append((math.sin(t), math.cos(t))); rn.append(t / tl)
    prof, rn = np.array(prof), np.array(rn)
    # 虹彩の繊維の起伏
    A, I = np.meshgrid(a, np.arange(len(prof)), indexing='xy')
    rr, yy = prof[I, 0], prof[I, 1].copy()
    t = rn[I]
    ridge = fbm(np.stack([np.cos(A) * 9, np.sin(A) * 9, t * 1.6], -1), 3, 4)
    yy += np.where((t > FS.PUPIL_R * 1.05) & (t < .95), .012 * ridge, 0)
    X = np.stack([rr * np.cos(A), rr * np.sin(A), yy], -1).reshape(-1, 3) * R * .992
    F = grid_faces(len(prof), na, close_v=True)
    P = X @ B + c
    mesh_ob(f'EyeInner_{side}', P, F, 'HEADPARTS', mats=[mS], attrs={'eye_r': t.ravel(), 'eye_a': A.ravel()})
    # 角膜＋涙の膜
    th = np.concatenate([np.linspace(.0, tl * 1.6, 60), np.linspace(tl * 1.6, 2.2, 40)[1:]])
    rad = 1.0 + .070 * (1 - smooth(0, tl * 1.04, th)) ** .85
    A, T = np.meshgrid(a, th, indexing='xy')
    Rr = rad[:, None] * R
    X = np.stack([Rr * np.sin(T) * np.cos(A), Rr * np.sin(T) * np.sin(A), Rr * np.cos(T)], -1).reshape(-1, 3)
    mesh_ob(f'EyeCornea_{side}', X @ B + c, grid_faces(len(th), na, close_v=True), 'HEADPARTS', mats=[mC], attrs={'eye_r': (T / tl).ravel()})


def lid_margin(side, c, R):
    """正面(-Y)から光線を撃ち、皮膚が眼球より手前にある境目＝まぶたの縁を x ごとに求める"""
    sg = 1 if side == 'l' else -1

    def covered(x, z):
        d2 = R * R * 1.012 - (x - c[0]) ** 2 - (z - c[2]) ** 2
        if d2 <= 0:
            return True
        ye = c[1] - math.sqrt(d2)
        h = bvh.ray_cast(Vector((x, c[1] - .08, z)), Vector((0, 1, 0)))
        return h[0] is not None and h[0].y < ye + 1e-5
    up, lo = [], []
    for x in np.linspace(c[0] - R * 1.05, c[0] + R * 1.05, 150):
        zs = np.linspace(c[2] - R * .95, c[2] + R * .95, 80)
        op = [z for z in zs if not covered(x, z)]
        if len(op) < 2:
            continue
        # 最も長い連続区間
        a, b = min(op), max(op)
        for lst, z0, dz in ((up, b, 1), (lo, a, -1)):
            h, l = z0 + dz * (zs[1] - zs[0]), z0
            for _ in range(18):
                mid = (h + l) / 2
                if covered(x, mid):
                    h = mid
                else:
                    l = mid
            ye = c[1] - math.sqrt(max(R * R - (x - c[0]) ** 2 - (l - c[2]) ** 2, 0))
            lst.append((x, ye, l))
    up, lo = np.array(up), np.array(lo)
    if sg < 0:
        up, lo = up[::-1], lo[::-1]          # 目頭 → 目尻 の順
    return up, lo


def resample(P, n):
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    q = np.linspace(0, d[-1], n)
    return np.stack([np.interp(q, d, P[:, i]) for i in range(3)], 1)


def smooth_line(P, it=6):
    P = P.copy()
    for _ in range(it):
        P[1:-1] = P[1:-1] * .5 + (P[:-2] + P[2:]) * .25
    return P


def curves(name, S, rad, mat, c='HEADPARTS', attrs=None):
    """S: [(k,3)…] 同じ点数 (m,k,3)。rad: (m,k)"""
    S = np.asarray(S, np.float32)
    m, k = S.shape[:2]
    cu = bpy.data.hair_curves.new(name)
    cu.add_curves([k] * m)
    cu.set_types(type='CATMULL_ROM')
    cu.attributes['position'].data.foreach_set('vector', S.ravel()) if 'position' in cu.attributes else cu.position_data.foreach_set('vector', S.ravel())
    ra = cu.attributes.get('radius') or cu.attributes.new('radius', 'FLOAT', 'POINT')
    ra.data.foreach_set('value', np.asarray(rad, np.float32).ravel())
    for a, x in (attrs or {}).items():
        x = np.asarray(x, np.float32).ravel()
        cu.attributes.new(a, 'FLOAT', 'CURVE' if len(x) == m else 'POINT').data.foreach_set('value', x)
    cu.materials.append(mat)
    return link(bpy.data.objects.new(name, cu), c)


mL, n = material('Lash')
n.out(n('ShaderNodeBsdfPrincipled', Base_Color=ok(.16, .022, 40, 'lash'), Roughness=.55, Specular_IOR_Level=.2))
mB, n = material('Brow')
n.out(n('ShaderNodeBsdfHairPrincipled', {'parametrization': 'COLOR'}, Color=n.mix(n.attr('rnd'), ok(.42, .055, 60, 'brow_dark'), ok(.54, .065, 66, 'brow_light')), Roughness=.42, Radial_Roughness=.6))

LM = {}
for side in 'lr':
    sg = 1 if side == 'l' else -1
    c, R = FS.eye(V0, G, side)
    eyeball(side, c, R)
    up, lo = lid_margin(side, c, R)
    up, lo = smooth_line(up), smooth_line(lo)
    LM[side] = dict(c=c.tolist(), R=float(R), up=up.tolist(), lo=lo.tolist())
    W = abs(up[-1, 0] - up[0, 0])
    print(side, 'R', round(R * 1000, 1), 'fissure mm', round(W * 1000, 1), 'open mm', round((up[:, 2].max() - lo[:, 2].min()) * 1000, 1), 'inner x', up[0, 0].round(4), 'outer x', up[-1, 0].round(4))
    # 上まつ毛：束になり、目尻ほど長く外へ流れる
    out3 = np.array([sg, 0, 0.0])

    def lashes(line, cnt, clusters, lmin, lmax, r0, th0, th1, peak, t0, t1, fan0):
        """根元は前下（th0）へ出てから、先端が th1 まで反り上がる。数本ずつ先が寄る"""
        L = resample(line, 200)
        tc = np.sort(np.clip(np.linspace(t0, t1, clusters) + rng.normal(0, .22 / clusters, clusters), 0, 1))
        S, RR = [], []
        K_ = 12
        for j in range(cnt):
            t = np.clip(rng.uniform(t0, t1), 0, 1)
            cj = int(np.abs(tc - t - rng.normal(0, .3 / clusters)).argmin())
            env = lambda x: lmin + (lmax - lmin) * (math.exp(-((x - peak) / .42) ** 2))
            p = L[int(t * 199)]
            h = p - c; h[2] = 0; h /= np.linalg.norm(h)
            fan = (tc[cj] * .65 + t * .35 - .40) * fan0
            h = h + out3 * fan; h /= np.linalg.norm(h)
            ln = env(t) * (rng.uniform(.88, 1.06) if rng.uniform() < .7 else rng.uniform(.5, .85))
            u = np.linspace(0, 1, K_)
            a0, a1 = np.radians(th0 + rng.normal(0, 7)), np.radians(th1 + rng.normal(0, 8))
            th = a0 + (a1 - a0) * u ** .85
            ds = ln / (K_ - 1)
            q = p + np.cumsum(np.concatenate([[np.zeros(3)], (np.cos(th)[1:, None] * h + np.sin(th)[1:, None] * np.array([0, 0, 1.0])) * ds]), 0)
            conv = (L[int(tc[cj] * 199)] - p) * .80
            q = q + conv * (u[:, None] ** 1.4) + np.cross(h, [0, 0, 1.0]) * rng.normal(0, .0005) * (u[:, None] ** 2)
            S.append(q - h * .0003)
            RR.append(r0 * (1 - .90 * u ** 1.4) * rng.uniform(.85, 1.12))
        return S, RR
    S1, R1 = lashes(up, 150, 31, .0062, .0122, .000100, -14, 64, .70, .05, 1.0, 1.7)
    S2, R2 = lashes(up, 46, 23, .0035, .0070, .000080, 0, 50, .65, .05, .99, 1.5)
    S3, R3 = lashes(lo, 60, 25, .0022, .0046, .000048, -28, 6, .72, .24, .99, 1.5)
    curves(f'Lashes_{side}', S1 + S2 + S3, R1 + R2 + R3, mL)
    LU = resample(up, 90)[2:-1]
    nr = (LU - c) / np.linalg.norm(LU - c, axis=1)[:, None]
    q_ = np.linspace(0, 1, len(LU))
    Vt, Ft = tube(LU + nr * .00022 + np.array([0, 0, .00012]), .00014 + .00040 * np.clip(q_ * 1.15, 0, 1) ** .8, 6)
    mesh_ob(f'LashLine_{side}', Vt, Ft, 'HEADPARTS', mats=[mL])
    # 涙の縁：下まぶたに沿う細い水の線
    L = resample(lo, 90)[3:-2]
    nr = (L - c) / np.linalg.norm(L - c, axis=1)[:, None]
    Vt, Ft = tube(L + nr * .00012, .00032 * (np.sin(np.linspace(.12, np.pi - .12, len(L))) ** .5), 8)
    mesh_ob(f'TearLine_{side}', Vt, Ft, 'HEADPARTS', mats=[mW])
    # 涙丘
    p = (up[0] + lo[0]) / 2
    ic = bpy.data.meshes.new('t')
    import bmesh
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1)
    Q = np.array([v.co for v in bm.verts])
    Fq = [[v.index for v in f_.verts] for f_ in bm.faces]
    bm.free()
    Q = Q * (1 + .10 * fbm(Q * 2.2, 3, 8))[:, None] * np.array([.0030, .0022, .0021]) + p + np.array([sg * .0012, .0012, -.0002])
    mesh_ob(f'Caruncle_{side}', Q, Fq, 'HEADPARTS', mats=[mT])
    # 眉：目頭側は立ち上がり、山を越えて外下へ流れる
    N = 520
    S, RR, rn_ = [], [], []
    e0, e1 = up[0], up[-1]
    zt = up[:, 2].max()
    for i in range(N):
        t = rng.beta(1.45, 1.25)
        x = e0[0] + sg * (-.0010 + t * (W * 1.10))
        arch = zt + .0118 + .0058 * math.sin(math.pi * min(t / .70, 1) * .5) - (.0052 * max(t - .70, 0) / .30 * (.6 + .4 * t))
        wd = .0031 * (1 - .74 * smooth(.45, 1.0, t)) * (.48 + .52 * smooth(0, .22, t))
        v = rng.uniform(-1, 1)
        z = arch + v * wd
        flow = np.array([sg * (.45 + .75 * smooth(0, .30, t)), 0, 0.80 * (1 - smooth(0, .30, t)) - .42 * smooth(.45, 1, t) - .38 * v * smooth(.05, .5, t)])
        flow /= np.linalg.norm(flow)
        ln = rng.uniform(.0052, .0080) * (1 - .25 * t)
        pts = []
        for u in np.linspace(0, 1, 6):
            q = np.array([x, 0, z]) + flow * ln * u + np.array([sg * .0008, 0, -.0009]) * u * u
            h = bvh.ray_cast(Vector((q[0], c[1] - .08, q[2])), Vector((0, 1, 0)))
            if h[0] is None:
                break
            pts.append(np.array(h[0]) + np.array(h[1]) * (-.0002 + .0011 * math.sin(math.pi * min(u * .8 + .05, 1))))
        if len(pts) == 6:
            S.append(np.array(pts)); RR.append(.000054 * (1 - .8 * np.linspace(0, 1, 6) ** 1.5)); rn_.append(rng.uniform())
    curves(f'Brow_{side}', S, RR, mB, attrs={'rnd': rn_})
# 唇のあいだ：奥の暗がりが黒い線に見えないよう、濃い薔薇色の面を唇の少し奥に通す
mM, n = material('LipLine')
n.out(n('ShaderNodeBsdfPrincipled', Base_Color=ok(.47, .110, 14, 'lip_line'), Roughness=.42, Subsurface_Weight=.5, Subsurface_Radius=(1, .35, .25), Subsurface_Scale=.003))
Lp = V0[G['lips']]
mz, hw = (Lp[:, 2].max() + Lp[:, 2].min()) / 2, np.abs(Lp[:, 0]).max()
xs_, pl = np.linspace(-hw * .97, hw * .97, 61), []
for x in xs_:
    zs = np.linspace(mz - .011, mz + .013, 97)
    ys = np.array([(lambda h: h[0].y if h[0] is not None else 9.0)(bvh.ray_cast(Vector((x, c[1] - .09, z)), Vector((0, 1, 0)))) for z in zs])
    sm = np.convolve(np.pad(ys, 6, mode='edge'), np.ones(13) / 13, 'valid')
    k = int((ys - sm + 1e-4 * -np.abs(zs - mz) / .01)[8:-8].argmax()) + 8
    near_ = min(ys[max(k - 10, 0):k + 11])
    pl.append((x, near_ + .0032 + .0010 * (abs(x) / hw) ** 2, zs[k]))
pl = np.array(pl)
pl[:, 2] = np.convolve(np.pad(pl[:, 2], 3, mode='edge'), np.ones(7) / 7, 'valid')
pl[:, 1] = np.convolve(np.pad(pl[:, 1], 3, mode='edge'), np.ones(7) / 7, 'valid')
Vt, Ft = tube(pl, .0018 * np.sqrt(np.clip(1.02 - (pl[:, 0] / hw) ** 2, .02, 1)), 10)
mesh_ob('LipLine', Vt, Ft, 'HEADPARTS', mats=[mM])
print('lip line z', (pl[::15, 2] * 1000).round(1), 'y', (pl[::15, 1] * 1000).round(1))
LM['HC'] = FS.head_center(V0, G).tolist()
json.dump(LM, open(os.path.join(ASSETS, 'lid_margins.json'), 'w'))
save(os.path.join(ASSETS, 'head_parts.blend'))

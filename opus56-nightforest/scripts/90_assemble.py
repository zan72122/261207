# 工程9：全体の組み立て → scene/nightforest_vNNN_<tag>.blend
# 使い方: 90_assemble.py --tag=xxx [--render=wide,swirl,face --w=960 --spp=48] [--save] [--no=trees,plants,hair,...]
from nf import *
import layout as L, fireflies as FFM, env_mats as EM
rng = np.random.default_rng(77)
NO = set(str(opt('no', '')).split(','))
has = lambda k: k not in NO
reset()
S = bpy.context.scene
LIB = coll('LIBRARY')                                    # 元資産。描画からは外す
A = lambda f: os.path.join(ASSETS, f)
STONE = np.array([0, 0, L.STONE_TOP])
CAMP = {k: np.array(v['loc']) for k, v in L.CAMS.items()}


def lib_collections(path, prefix=None):
    """資産ファイルのコレクションを読み込む（シーンには直接置かない）"""
    if not os.path.exists(path):
        print('MISSING', path)
        return {}
    with bpy.data.libraries.load(path) as (src, dst):
        dst.collections = [c for c in src.collections if prefix is None or c.startswith(tuple(prefix))]
    return {c.name: c for c in dst.collections if c}


def put(cl, loc, rz=0.0, sc=1.0, tilt=(0, 0), c='SCATTER', name=None):
    e = bpy.data.objects.new(name or f'I_{cl.name}', None)
    e.instance_type, e.instance_collection = 'COLLECTION', cl
    e.empty_display_size = .1
    e.location, e.rotation_euler, e.scale = loc, (tilt[0], tilt[1], rz), (sc, sc, sc)
    return link(e, c)


gz = lambda x, y: float(L.ground(x, y))


def in_view(x, y, z=.5, cam='wide', margin=1.12):
    """画面に入る位置か（散布の無駄を省く）"""
    c = L.CAMS[cam]
    f = np.array(c['target']) - np.array(c['loc'])
    f = f / np.linalg.norm(f)
    r = np.cross(f, [0, 0, 1.0]); r /= np.linalg.norm(r)
    d = np.array([x, y, z]) - np.array(c['loc'])
    dep = d @ f
    return dep > .4 and abs(d @ r) / dep < 18 / c['lens'] * margin


# ───────── 地面・底・水 ─────────
def uneven(a, b, n, dense, w):
    """dense の近くを細かくした座標列"""
    t = np.linspace(0, 1, 4000)
    x = a + (b - a) * t
    d = 1 / (1 + ((x - dense) / w) ** 2) + .12
    c = np.concatenate([[0], np.cumsum(d)[1:]]); c = c / c[-1]
    return np.interp(np.linspace(0, 1, n), c, x)


xs, ys = uneven(-30, 30, 620, 0, 6), uneven(-14, 40, 620, -1, 7)
X, Y = np.meshgrid(xs, ys, indexing='ij')
Zg = L.ground(X, Y)
mesh_ob('Ground', np.stack([X, Y, Zg], -1).reshape(-1, 3), grid_faces(620, 620), 'ENV', mats=[EM.ground()], attrs={'shore': L.shore(X, Y).ravel()})
# 水面：mm 級のさざ波を実変位で、細かい波は法線で
wx, wy = uneven(-9, 9.6, 560, 0, 3.0), uneven(-10.6, 7.5, 620, -2.0, 3.2)
WX, WY = np.meshgrid(wx, wy, indexing='ij')
Wz = EM.waves(WX, WY, 0.0)
V = np.stack([WX, WY, Wz], -1).reshape(-1, 3)
sh = L.shore(WX, WY)
ok_ = (sh < .55)
F = grid_faces(560, 620)
F = F[ok_.ravel()[F].any(1)]
wob = mesh_ob('Water', V, F, 'ENV', mats=[EM.water()])
# ───────── 石と岩 ─────────
rocks = lib_collections(A('rocks.blend')) if has('rocks') else {}
if 'STONE_STEP' in rocks:
    put(rocks['STONE_STEP'], (0.0, 0.0, L.STONE_TOP), rz=.25, c='ROCKS', name='PrincessStone')
else:
    a = np.linspace(0, 2 * np.pi, 96, endpoint=False)
    rr = 1 + .10 * np.sin(2 * a + 1) + .06 * np.sin(5 * a) + .03 * np.sin(11 * a + 2)
    prof = [(0.0, 0), (.5, 0), (.86, -.004), (.95, -.018), (1.0, -.05), (1.02, -.12), (.98, -.45)]
    Vs = np.array([[1.02 * p * r * math.cos(x), .82 * p * r * math.sin(x), z + (.006 * math.sin(7 * x) if p > .8 else 0)] for p, z in prof for x, r in zip(a, rr)]) + STONE
    mesh_ob('PrincessStone', Vs, grid_faces(len(prof), 96, close_v=True)[:, ::-1], 'ROCKS', mats=[EM.rock()])
RK = [rocks[k] for k in sorted(rocks) if k.startswith('ROCK_')]
PB = [rocks[k] for k in sorted(rocks) if k.startswith('PEBBLE_')]
if RK:
    n = 0
    for i in range(1500):
        x, y = rng.uniform(-9, 9), rng.uniform(-9.5, 7.5)
        s = float(L.shore(x, y))
        if not (-.75 < s < .9) or not in_view(x, y) or rng.uniform() > .42 * math.exp(-(s / .45) ** 2) + .04:
            continue
        if np.hypot(x - CAMP['wide'][0], y - CAMP['wide'][1]) < 1.5 or (abs(x + .4) < 1.8 and y < 0):
            continue
        put(RK[rng.integers(len(RK))], (x, y, gz(x, y) - .03), rng.uniform(0, 6.28), float(np.clip(rng.lognormal(math.log(.42), .55), .12, 1.5)), tuple(rng.normal(0, .10, 2)), 'ROCKS')
        n += 1
    # 手前の額縁：左下の苔岩（原画と同じ重し）
    for x, y, sc, rz in ((-4.1, -4.9, 1.25, .4), (-3.2, -5.6, .72, 2.0), (3.6, -4.6, .9, 1.1), (4.5, -3.6, 1.3, 3.0), (-2.55, 2.6, .8, 2.2), (2.75, 2.2, .62, .3)):
        put(RK[int(rz * 10) % len(RK)], (x, y, min(gz(x, y), -.02) - .05 if L.shore(x, y) < 0 else gz(x, y) - .05), rz, sc, c='ROCKS')
    print('rocks', n)
if PB:
    n = 0
    for i in range(5200):
        x, y = rng.normal(0, 3.4), rng.uniform(-8.5, 5.5)
        s = float(L.shore(x, y))
        if s > .35 or not in_view(x, y, 0):
            continue
        put(PB[rng.integers(len(PB))], (x, y, gz(x, y)), rng.uniform(0, 6.28), rng.lognormal(0, .4), tuple(rng.normal(0, .2, 2)), 'PEBBLES')
        n += 1
    print('pebbles', n)
# ───────── 木 ─────────
if has('trees'):
    TR = lib_collections(A('trees.blend'))
    T = lambda k: TR.get('TREE_' + k)
    fix = [('hero_A', -3.55, 5.9, .5, 1.0), ('hero_B', 4.35, 6.6, 2.2, 1.0), ('hero_B', -7.0, 3.1, 4.1, 1.08), ('hero_A', 7.3, 3.0, 3.3, 1.1),
           ('lean', -5.4, -1.0, .35, 1.0), ('mid_A', -1.55, 8.6, 1.1, 1.0), ('mid_B', 1.75, 9.6, 2.9, 1.0), ('mid_C', 6.1, 8.7, .2, 1.0), ('mid_B', -5.6, 9.3, 4.0, 1.05),
           ('mid_C', -9.2, 7.6, 3.0, 1.1), ('mid_A', 9.8, 7.2, 5.0, 1.1), ('young_A', -4.9, 4.4, .3, 1.0), ('young_B', 5.35, 4.3, 1.9, 1.0), ('young_B', -2.5, 6.9, 3.2, .9),
           ('young_A', 2.7, 7.3, 4.4, .95), ('young_A', 7.9, .9, 2.4, .9), ('young_B', -7.4, .6, 5.1, .9)]
    pts = [(x, y) for _, x, y, _, _ in fix]
    for k, x, y, rz, sc in fix:
        if T(k):
            put(T(k), (x, y, gz(x, y) - .06), rz, sc, c='TREES')
    n = 0
    for i in range(4000):
        y = rng.uniform(9, 36)
        x = rng.uniform(-.75, .75) * (y + 9)
        dmin = 2.3 if y < 17 else 1.9
        if any((x - a) ** 2 + (y - b) ** 2 < dmin ** 2 for a, b in pts) or (abs(x - (-.17 * y)) < .55 and y < 26):
            continue
        k = ['mid_A', 'mid_B', 'mid_C', 'young_A', 'young_B'][rng.integers(5)] if y < 15 else ['far_A', 'far_B', 'young_A'][rng.integers(3)]
        if T(k):
            put(T(k), (x, y, gz(x, y) - .06), rng.uniform(0, 6.28), rng.uniform(.8, 1.2), tuple(rng.normal(0, .035, 2)), 'TREES')
            pts.append((x, y)); n += 1
        if n > 130:
            break
    print('trees', n + len(fix))
    for k, loc, rot, sc in (('BRANCH_frame_A', (-3.05, -5.1, 2.95), (.25, .35, .25), 1.0), ('BRANCH_frame_B', (1.9, -5.0, 3.05), (.2, -.3, 2.9), 1.0)):
        if k in TR:
            e = put(TR[k], loc, c='TREES', sc=sc)
            e.rotation_euler = rot
# ───────── 下草・水草 ─────────
if has('plants'):
    PL = lib_collections(A('plants.blend'))
    grp = lambda p: [PL[k] for k in sorted(PL) if k.startswith(p)]
    cnt = 0

    def scatter(kinds, n, rule, scale, spread=.45, kids=(3, 8), box=(-11, 11, -8, 15), sink=.02):
        """親1つに子を数株ずつ付ける群れの散布"""
        global cnt
        if not kinds:
            return
        done = tries = 0
        while done < n and tries < n * 60:
            tries += 1
            x, y = rng.uniform(*box[:2]), rng.uniform(*box[2:])
            if rng.uniform() > rule(float(L.shore(x, y)), x, y) or not in_view(x, y):
                continue
            k = kinds[rng.integers(len(kinds))]
            for _ in range(rng.integers(*kids)):
                q = np.array([x, y]) + rng.normal(0, spread, 2)
                s = float(L.shore(*q))
                if rule(s, *q) <= 0 or np.hypot(*(q - CAMP['wide'][:2])) < 1.1:
                    continue
                kk = k if rng.uniform() < .7 else kinds[rng.integers(len(kinds))]
                put(kk, (q[0], q[1], gz(*q) - sink), rng.uniform(0, 6.28), scale * rng.lognormal(0, .27), tuple(rng.normal(0, .07, 2)), 'PLANTS')
                done += 1; cnt += 1
    band = lambda a, b, p=1.0: (lambda s, x, y: p if a < s < b else 0)
    scatter(grp('GRASS'), 330, band(-.02, 1.6), 1.0, .30)
    scatter(grp('FERN'), 230, band(.35, 9, .8), 1.0, .55, (2, 6))
    scatter(grp('IRIS'), 46, lambda s, x, y: 1.0 if -.35 < s < .15 and (x < -2.6 or x > 2.9) else 0, 1.0, .22, (2, 5), sink=.0)
    scatter(grp('FLOWER'), 150, band(.25, 4.5), 1.0, .28)
    scatter(grp('MOSS'), 240, band(.05, 4), 1.0, .25)
    scatter(grp('LITTER'), 190, band(.1, 8), 1.0, .5, sink=0)
    scatter(grp('IVY'), 40, band(.6, 6), 1.0, .6, (1, 3))
    scatter(grp('MUSHROOM'), 22, band(.3, 3), 1.0, .2, (1, 4))
    if 'LOG_A' in PL:
        put(PL['LOG_A'], (3.9, 3.35, gz(3.9, 3.35) + .02), 2.5, 1.0, c='PLANTS')
    pads, fl = grp('LILYPAD'), grp('LILYFLOWER')
    if pads:
        cen = [(-2.55, -1.9), (-3.35, -2.9), (2.35, -2.5), (3.1, -1.2), (-2.0, 1.9), (1.75, -4.0)]
        used = []
        for cx, cy in cen:
            for _ in range(rng.integers(9, 17)):
                q = np.array([cx, cy]) + rng.normal(0, .42, 2)
                r_ = rng.uniform(.6, 1.35)
                if any(np.hypot(*(q - p[:2])) < .085 * (r_ + p[2]) for p in used) or L.shore(*q) > -.25 or np.hypot(*q) < 1.35:
                    continue
                put(pads[rng.integers(len(pads))], (q[0], q[1], .0015), rng.uniform(0, 6.28), r_, c='PLANTS')
                used.append((*q, r_)); cnt += 1
            for _ in range(2):
                q = np.array([cx, cy]) + rng.normal(0, .3, 2)
                if fl and not any(np.hypot(*(q - p[:2])) < .06 for p in used if p[2] < 0):
                    put(fl[rng.integers(len(fl))], (q[0], q[1], .004), rng.uniform(0, 6.28), rng.uniform(.9, 1.15), c='PLANTS')
                    used.append((*q, -1))
    print('plants', cnt)
# ───────── プリンセス ─────────
if has('princess'):
    J = json.load(open(A('pose.json')))
    H = Matrix(J['head']['M']) @ Matrix(J['head']['rest']).inverted()
    up = Matrix.Translation(STONE.tolist())
    import skin
    objs = append_objects(A('body_posed.blend'), None, 'PRINCESS')
    body = next(o for o in objs if o.name.startswith('Body'))
    body = skin.finish(body, J)
    for o in append_objects(A('head_parts.blend'), None, 'PRINCESS'):
        if o.name.startswith('Body'):
            bpy.data.objects.remove(o)
        else:
            o.matrix_world = up @ H @ o.matrix_world
            objs.append(o)
    body.matrix_world = up
    for f in (['hair.blend'] if has('hair') else []) + ['tiara.blend', 'dress.blend']:
        if os.path.exists(A(f)):
            for o in append_objects(A(f), None, 'PRINCESS'):
                o.matrix_world = up @ o.matrix_world
    LMK = json.load(open(A('lid_margins.json')))
    FACE = np.array(up @ H @ Vector((np.array(LMK['l']['c']) + np.array(LMK['r']['c'])) / 2)) + [0, 0, -.03]
else:
    FACE = np.array([0, -.1, 1.5])
print('FACE', FACE.round(3))
# ───────── ホタル ─────────
glow = (opt('glow', 110.0, float), opt('light', 25.0, float))
sw = FFM.Swarm()
pos, d, br = sw.at(opt('t', 6.0, float))
for cn in ('wide', 'swirl', 'face'):
    br = FFM.keep_face_clear(pos, br, CAMP[cn], FACE, *((.20, .26) if cn != 'face' else (.17, .22)))
pm = bpy.data.meshes.new('FF_points')
pm.vertices.add(len(pos))
pm.vertices.foreach_set('co', pos.astype(np.float32).ravel())
for nm, typ, key, dat in (('rot', 'FLOAT_VECTOR', 'vector', FFM.rot_euler(d)), ('scl', 'FLOAT', 'value', sw.size * (br > .01)), ('b', 'FLOAT', 'value', br)):
    pm.attributes.new(nm, typ, 'POINT').data.foreach_set(key, np.asarray(dat, np.float32).ravel())
ffm = FFM.model(glow)
src = link(bpy.data.objects.new('FF_model', ffm), LIB)
ffo = link(bpy.data.objects.new('Fireflies', pm), 'FIREFLY')
g = bpy.data.node_groups.new('FF_Instance', 'GeometryNodeTree')
g.is_modifier = True
g.interface.new_socket(name='Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
g.interface.new_socket(name='Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
N = g.nodes.new
gi, go, oi, m2p, iop, e2r = (N(t) for t in ('NodeGroupInput', 'NodeGroupOutput', 'GeometryNodeObjectInfo', 'GeometryNodeMeshToPoints', 'GeometryNodeInstanceOnPoints', 'FunctionNodeEulerToRotation'))
oi.inputs['Object'].default_value = src


def at_(name, dt):
    q = N('GeometryNodeInputNamedAttribute')
    q.data_type = dt
    q.inputs['Name'].default_value = name
    return q.outputs['Attribute']


for a_, b_ in ((gi.outputs[0], m2p.inputs['Mesh']), (m2p.outputs['Points'], iop.inputs['Points']), (oi.outputs['Geometry'], iop.inputs['Instance']),
               (at_('rot', 'FLOAT_VECTOR'), e2r.inputs['Euler']), (e2r.outputs['Rotation'], iop.inputs['Rotation']), (at_('scl', 'FLOAT'), iop.inputs['Scale']), (iop.outputs['Instances'], go.inputs[0])):
    g.links.new(a_, b_)
ffo.modifiers.new('inst', 'NODES').node_group = g
FFM_tr = FFM.trails(sw, opt('t', 6.0, float), br, glow)
link(FFM_tr, 'FIREFLY')
# ───────── 光・霧・カメラ・仕上げ ─────────
import lighting
lighting.build(FACE, opt)
LIB_layer = bpy.context.view_layer.layer_collection.children.get('LIBRARY')
LIB_layer.exclude = True
for nm, cc in L.CAMS.items():
    foc = FACE + [0, -.02, .03] if cc['focus'] is None else np.array(cc['focus'])
    fw = np.array(cc['target']) - np.array(cc['loc'])
    fw = fw / np.linalg.norm(fw)
    camera('Cam_' + nm, cc['loc'], cc['target'], cc['lens'], cc['fstop'], float((foc - np.array(cc['loc'])) @ fw), 'CAMERA')
cycles(opt('spp', 48, int), exposure=opt('ev', 0.0, float), look=opt('look', 'AgX - Medium High Contrast'))
S.cycles_curves.shape = 'RIBBONS'
S.cycles_curves.subdivisions = 2
lighting.compositor(opt('bloom', .55, float))
S.camera = bpy.data.objects['Cam_wide']
if opt('save'):
    version(opt('tag', 'build'), opt('note', ''))
else:
    save(os.path.join(TMP, f'wip_{opt("tag", "wip")}.blend'), compress=False)

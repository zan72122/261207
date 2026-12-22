# 共通部品：OKLCH色・ノード組み立て・numpyメッシュ・レンダリング・版管理
import bpy, math, os, re, sys, time, json
import numpy as np
from mathutils import Vector, Matrix, Quaternion

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # ローカルでも Colab でも同じ並び
ASSETS, SCENE, RENDERS, TMP = (os.path.join(ROOT, d) for d in ('assets', 'scene', 'renders', 'tmp'))


ON_COLAB = os.path.exists('/content/blender_x')
for _d in (ASSETS, SCENE, RENDERS, TMP):
    os.makedirs(_d, exist_ok=True)


def argv():
    return sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []


def opt(name, default=None, typ=str):
    """--name=value 形式の引数を読む"""
    for a in argv():
        if a.startswith(f'--{name}='):
            return typ(a.split('=', 1)[1])
        if a == f'--{name}':
            return True
    return default


# ───────── 色：OKLCH → シーンリニア Rec.709 ─────────
PAL_FILE = os.path.join(TMP, 'palette.json')
_pal = {}


def _ok2lin(L, C, H):
    a, b = C * math.cos(math.radians(H)), C * math.sin(math.radians(H))
    l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    return (4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
            -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
            -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)


def ok(L, C, H, name=None):
    """OKLCH(L 0-1, C, H度) → (r,g,b,1) リニア。純白・純黒・無彩色は禁止。色域外は彩度だけ下げる"""
    assert 0.0 < L < 1.0 and C > 0.0, 'pure white / black / grey is banned'
    c = C
    for _ in range(80):
        r = _ok2lin(L, c, H)
        if min(r) >= -1e-4 and max(r) <= 1.0001:
            break
        c *= 0.96
    r = tuple(max(x, 0.0) for x in r)
    if name:
        _pal[name] = [round(L, 3), round(c, 4), round(H, 1)]
    return (*r, 1.0)


def ok3(L, C, H, name=None):
    return ok(L, C, H, name)[:3]


def save_palette():
    old = {}
    if os.path.exists(PAL_FILE):
        try:
            old = json.load(open(PAL_FILE))
        except Exception:
            pass
    old.update(_pal)
    json.dump(old, open(PAL_FILE, 'w'), indent=0, sort_keys=True)


# ───────── ノード ─────────
class NT:
    def __init__(self, tree, clear=True):
        self.t = tree
        if clear:
            tree.nodes.clear()

    def new(self, typ, **props):
        nd = self.t.nodes.new(typ)
        for k, v in props.items():
            setattr(nd, k, v)
        return nd

    def put(self, sock, v):
        if v is None:
            return
        if isinstance(v, bpy.types.Node):
            v = next(o for o in v.outputs if o.enabled)
        if isinstance(v, bpy.types.NodeSocket):
            self.t.links.new(v, sock)
            return
        if sock.type in ('VECTOR', 'RGBA') and isinstance(v, (int, float)):
            v = (v, v, v) if sock.type == 'VECTOR' else (v, v, v, 1)
        if sock.type == 'RGBA' and len(v) == 3:
            v = (*v, 1.0)
        if sock.type == 'VECTOR' and len(v) == 4:
            v = v[:3]
        sock.default_value = v

    def __call__(self, typ, props=None, **inp):
        """n('ShaderNodeBsdfPrincipled', {'prop':x}, Base_Color=..., i3=...)"""
        nd = self.new(typ, **(props or {}))
        for k, v in inp.items():
            if re.fullmatch(r'i\d+', k):
                s = nd.inputs[int(k[1:])]
            else:
                nm = k.replace('_', ' ')
                s = next((i for i in nd.inputs if i.name == nm and i.enabled), None) \
                    or next((i for i in nd.inputs if i.name.lower() == nm.lower()), None)
                assert s is not None, (typ, k, [i.name for i in nd.inputs])
            self.put(s, v)
        return nd

    def m(self, op, a, b=0.0, c=None, clamp=False):
        nd = self.new('ShaderNodeMath', operation=op, use_clamp=clamp)
        for i, v in enumerate((a, b, c)):
            self.put(nd.inputs[i], v)
        return nd.outputs[0]

    def vm(self, op, a, b=None, s=None):
        nd = self.new('ShaderNodeVectorMath', operation=op)
        self.put(nd.inputs[0], a)
        if b is not None:
            self.put(nd.inputs[1], b)
        if s is not None:
            self.put(nd.inputs['Scale'], s)
        return nd.outputs['Value'] if op in ('DOT_PRODUCT', 'LENGTH', 'DISTANCE') else nd.outputs[0]

    def ramp(self, fac, stops, interp='LINEAR'):
        nd = self.new('ShaderNodeValToRGB')
        cr = nd.color_ramp
        cr.interpolation = interp
        while len(cr.elements) < len(stops):
            cr.elements.new(0.5)
        for e, (p, col) in zip(cr.elements, stops):
            e.position = p
            e.color = col if hasattr(col, '__len__') else (col, col, col, 1)
        self.put(nd.inputs[0], fac)
        return nd.outputs[0]

    def rng(self, v, a, b, c=0.0, d=1.0, smooth=False):
        nd = self.new('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP' if smooth else 'LINEAR')
        for k, x in zip(('Value', 'From Min', 'From Max', 'To Min', 'To Max'), (v, a, b, c, d)):
            self.put(nd.inputs[k], x)
        return nd.outputs[0]

    def noise(self, vec, scale, detail=4.0, rough=0.55, dist=0.0, dim='3D', w=None, col=False):
        nd = self.new('ShaderNodeTexNoise', noise_dimensions=dim)
        self.put(nd.inputs['Vector'], vec)
        for k, x in (('Scale', scale), ('Detail', detail), ('Roughness', rough), ('Distortion', dist)):
            self.put(nd.inputs[k], x)
        if w is not None:
            self.put(nd.inputs['W'], w)
        return nd.outputs['Color'] if col else nd.outputs[0]

    def voro(self, vec, scale, feature='F1', out='Distance', rand=1.0):
        nd = self.new('ShaderNodeTexVoronoi', feature=feature)
        self.put(nd.inputs['Vector'], vec)
        self.put(nd.inputs['Scale'], scale)
        self.put(nd.inputs['Randomness'], rand)
        return nd.outputs[out]

    def mix(self, fac, a, b, blend='MIX'):
        nd = self.new('ShaderNodeMix', data_type='RGBA', blend_type=blend)
        for i, v in ((0, fac), (6, a), (7, b)):
            self.put(nd.inputs[i], v)
        return nd.outputs[2]

    def mixf(self, fac, a, b):
        nd = self.new('ShaderNodeMix', data_type='FLOAT')
        for i, v in ((0, fac), (2, a), (3, b)):
            self.put(nd.inputs[i], v)
        return nd.outputs[0]

    def mixsh(self, fac, a, b):
        nd = self.new('ShaderNodeMixShader')
        for i, v in enumerate((fac, a, b)):
            self.put(nd.inputs[i], v)
        return nd.outputs[0]

    def addsh(self, a, b):
        nd = self.new('ShaderNodeAddShader')
        self.put(nd.inputs[0], a)
        self.put(nd.inputs[1], b)
        return nd.outputs[0]

    def bump(self, height, strength=0.5, dist=0.01, normal=None):
        nd = self.new('ShaderNodeBump')
        for k, v in (('Height', height), ('Strength', strength), ('Distance', dist), ('Normal', normal)):
            self.put(nd.inputs[k], v)
        return nd.outputs[0]

    def attr(self, name, out='Fac', typ='GEOMETRY'):
        return self.new('ShaderNodeAttribute', attribute_name=name, attribute_type=typ).outputs[out]

    def pos(self):
        return self.new('ShaderNodeNewGeometry').outputs['Position']

    def obj(self):
        return self.new('ShaderNodeTexCoord').outputs['Object']

    def xyz(self, v):
        nd = self.new('ShaderNodeSeparateXYZ')
        self.put(nd.inputs[0], v)
        return nd.outputs

    def comb(self, x=0.0, y=0.0, z=0.0):
        nd = self.new('ShaderNodeCombineXYZ')
        for i, v in enumerate((x, y, z)):
            self.put(nd.inputs[i], v)
        return nd.outputs[0]

    def out(self, surface=None, volume=None, disp=None):
        nd = self.new('ShaderNodeOutputMaterial')
        for k, v in (('Surface', surface), ('Volume', volume), ('Displacement', disp)):
            self.put(nd.inputs[k], v)
        return nd


def material(name, disp=None):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    if m.node_tree is None:
        m.use_nodes = True
    if disp:
        m.displacement_method = disp
    return m, NT(m.node_tree)


# ───────── メッシュ ─────────
def coll(name, parent=None):
    c = bpy.data.collections.get(name)
    if c is None:
        c = bpy.data.collections.new(name)
        (parent or bpy.context.scene.collection).children.link(c)
    return c


def link(ob, c=None):
    c = coll(c) if isinstance(c, str) else (c or bpy.context.scene.collection)
    c.objects.link(ob)
    return ob


def mesh_data(name, V, F, uv=None, smooth=True, mats=(), mat_idx=None, attrs=None):
    """V (n,3)、F は (m,k) 配列か、長さの違う面リスト。uv はループ順 (sum k,2)。attrs={名前:(n,)か(n,3)}"""
    V = np.asarray(V, dtype=np.float32)
    me = bpy.data.meshes.new(name)
    if isinstance(F, np.ndarray):
        cnt = np.full(len(F), F.shape[1], dtype=np.int32)
        loops = F.astype(np.int32).ravel()
    else:
        cnt = np.array([len(f) for f in F], dtype=np.int32)
        loops = np.concatenate([np.asarray(f, dtype=np.int32) for f in F]) if len(F) else np.zeros(0, np.int32)
    me.vertices.add(len(V))
    me.vertices.foreach_set('co', V.ravel())
    me.loops.add(len(loops))
    me.loops.foreach_set('vertex_index', loops)
    me.polygons.add(len(cnt))
    me.polygons.foreach_set('loop_start', np.concatenate([[0], np.cumsum(cnt)[:-1]]).astype(np.int32) if len(cnt) else [])
    if uv is not None:
        l = me.uv_layers.new(name='UVMap')
        l.uv.foreach_set('vector', np.asarray(uv, dtype=np.float32).ravel())
    for m in mats:
        me.materials.append(m)
    if mat_idx is not None:
        me.polygons.foreach_set('material_index', np.asarray(mat_idx, dtype=np.int32))
    me.polygons.foreach_set('use_smooth', np.full(len(cnt), smooth, dtype=bool))
    for k, a in (attrs or {}).items():
        a = np.asarray(a, dtype=np.float32)
        if a.ndim == 1:
            me.attributes.new(k, 'FLOAT', 'POINT').data.foreach_set('value', a)
        else:
            me.attributes.new(k, 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', a.ravel())
    me.update(calc_edges=True)
    me.validate()
    return me


def mesh_ob(name, V, F, c=None, **kw):
    return link(bpy.data.objects.new(name, mesh_data(name, V, F, **kw)), c)


def verts(me):
    a = np.empty(len(me.vertices) * 3, dtype=np.float32)
    me.vertices.foreach_get('co', a)
    return a.reshape(-1, 3)


def normals(me):
    a = np.empty(len(me.vertices) * 3, dtype=np.float32)
    me.vertex_normals.foreach_get('vector', a)
    return a.reshape(-1, 3)


def grid_faces(nu, nv, close_u=False, close_v=False):
    """nu×nv の格子点（行優先 i*nv+j）の四角面"""
    i = np.arange(nu if close_u else nu - 1)
    j = np.arange(nv if close_v else nv - 1)
    I, J = np.meshgrid(i, j, indexing='ij')
    I2, J2 = (I + 1) % nu, (J + 1) % nv
    return np.stack([I * nv + J, I2 * nv + J, I2 * nv + J2, I * nv + J2], -1).reshape(-1, 4)


def frames(P, up=(0, 0, 1)):
    """折れ線 P(n,3) に沿う回転最小フレーム T,N,B"""
    P = np.asarray(P, float)
    T = np.gradient(P, axis=0)
    T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-12
    N = np.zeros_like(T)
    u = np.asarray(up, float)
    n = u - T[0] * (u @ T[0])
    if np.linalg.norm(n) < 1e-3:
        u = np.array([1.0, 0, 0])
        n = u - T[0] * (u @ T[0])
    N[0] = n / np.linalg.norm(n)
    for k in range(1, len(P)):
        n = N[k - 1] - T[k] * (N[k - 1] @ T[k])
        N[k] = n / (np.linalg.norm(n) + 1e-12)
    return T, N, np.cross(T, N)


def tube(P, R, sides=8, cap=True, up=(0, 0, 1)):
    """折れ線に沿う閉じた管。R は半径のスカラか配列。戻り値 V, F(リスト)"""
    P = np.asarray(P, float)
    R = np.broadcast_to(np.asarray(R, float), (len(P),))
    _, N, B = frames(P, up)
    a = np.linspace(0, 2 * np.pi, sides, endpoint=False)
    ring = N[:, None] * np.cos(a)[None, :, None] + B[:, None] * np.sin(a)[None, :, None]
    V = (P[:, None] + ring * R[:, None, None]).reshape(-1, 3)
    F = [tuple(f) for f in grid_faces(len(P), sides, close_v=True)[:, ::-1]]
    if cap:
        F.append(tuple(range(sides)))
        F.append(tuple(range((len(P) - 1) * sides, len(P) * sides))[::-1])
    return V, F


def join_geo(parts):
    """[(V,F), …] を1つにまとめる"""
    Vs, Fs, o = [], [], 0
    for V, F in parts:
        Vs.append(np.asarray(V))
        Fs += [tuple(int(i) + o for i in f) for f in F]
        o += len(V)
    return np.concatenate(Vs), Fs


# ───────── なめらかな乱数場（numpy） ─────────
def vnoise(P, seed=0):
    """3次元値ノイズ -1..1"""
    P = np.asarray(P, float)
    i = np.floor(P).astype(np.int64)
    f = P - i
    u = f * f * f * (f * (f * 6 - 15) + 10)

    def h(x, y, z):
        n = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) & 0xFFFFFFFF
        n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
        n = ((n ^ (n >> 16)) * 2246822519) & 0xFFFFFFFF
        return ((n ^ (n >> 15)) & 0xFFFFFF) / 0x7FFFFF - 1.0
    r = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (u[..., 0] if dx else 1 - u[..., 0]) * (u[..., 1] if dy else 1 - u[..., 1]) * (u[..., 2] if dz else 1 - u[..., 2])
                r = r + w * h(i[..., 0] + dx, i[..., 1] + dy, i[..., 2] + dz)
    return r


def fbm(P, octaves=4, seed=0, gain=0.5, lac=2.03):
    P = np.asarray(P, float)
    r, a = 0, 1.0
    for o in range(octaves):
        r = r + a * vnoise(P * lac ** o + 17.3 * o, seed + o)
        a *= gain
    return r


def smooth(a, b, x):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ───────── レンダリング ─────────
def gpu():
    """Colab(L4) では OptiX。ローカルには GPU が無いので設定だけ GPU にして保存する（描画はしない）"""
    p = bpy.context.preferences.addons['cycles'].preferences
    for t in ('OPTIX', 'CUDA'):
        try:
            p.compute_device_type = t
            p.get_devices()
        except Exception:
            continue
        D = [d for d in p.devices if d.type != 'CPU']
        if D:
            for d in p.devices:
                d.use = d.type != 'CPU'
            break
    bpy.context.scene.cycles.device = 'GPU'


def cycles(spp=64, res=(960, 540), denoise=True, look='AgX - Medium High Contrast', exposure=0.0, thr=0.02):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    gpu()
    c = s.cycles
    c.samples = spp
    c.use_adaptive_sampling = True
    c.adaptive_threshold = thr
    c.use_denoising = denoise
    if denoise:
        c.denoiser = 'OPENIMAGEDENOISE'
        c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
        c.denoising_prefilter = 'ACCURATE'
        try:
            c.denoising_use_gpu = True
        except Exception:
            pass
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces = 12, 4, 6
    c.transmission_bounces, c.transparent_max_bounces, c.volume_bounces = 10, 32, 1
    c.use_light_tree = True
    c.sample_clamp_indirect = 6.0
    c.caustics_reflective = c.caustics_refractive = False
    c.blur_glossy = 0.5
    s.render.resolution_x, s.render.resolution_y = res
    s.render.resolution_percentage = 100
    s.render.image_settings.file_format = 'PNG'
    s.render.film_transparent = False
    v = s.view_settings
    v.view_transform = 'AgX'
    try:
        v.look = look
    except Exception as e:
        print('look?', e)
    v.exposure = exposure
    return s


def camera(name, loc, target, lens=50, fstop=None, focus=None, c=None, roll=0.0, sensor=36.0):
    cd = bpy.data.cameras.get(name) or bpy.data.cameras.new(name)
    ob = bpy.data.objects.get(name) or link(bpy.data.objects.new(name, cd), c)
    cd.lens, cd.sensor_width = lens, sensor
    cd.clip_start, cd.clip_end = 0.01, 500
    ob.location = loc
    d = Vector(target) - Vector(loc)
    q = d.to_track_quat('-Z', 'Y')
    if roll:
        q = q @ Quaternion((0, 0, 1), math.radians(roll))
    ob.rotation_mode = 'QUATERNION'
    ob.rotation_quaternion = q
    if fstop:
        cd.dof.use_dof = True
        cd.dof.aperture_fstop = fstop
        cd.dof.focus_distance = focus if focus else d.length
        cd.dof.aperture_blades = 0
    else:
        cd.dof.use_dof = False
    return ob


def render(path, cam=None, border=None, quiet=True):
    s = bpy.context.scene
    if s.render.engine == 'CYCLES' and not ON_COLAB:
        raise SystemExit('ローカルでは Cycles を描かない決まり（VM_PRODUCTION.md）。Colab で実行すること')
    if cam:
        s.camera = bpy.data.objects[cam] if isinstance(cam, str) else cam
    s.render.use_border = s.render.use_crop_to_border = bool(border)
    if border:
        s.render.border_min_x, s.render.border_min_y, s.render.border_max_x, s.render.border_max_y = border
    s.render.filepath = path
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print(f'RENDERED {path} {time.time() - t:.1f}s', flush=True)


def area_light(name, loc, target, size, power, col, c='LIGHT', size_y=None, spread=180):
    l = bpy.data.lights.new(name, 'AREA')
    l.energy, l.color, l.size = power, col[:3], size
    if size_y:
        l.shape, l.size_y = 'RECTANGLE', size_y
    l.spread = math.radians(spread)
    ob = link(bpy.data.objects.new(name, l), c)
    ob.location = loc
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return ob


def world(col, strength=1.0):
    w = bpy.data.worlds.new('World')
    bpy.context.scene.world = w
    if w.node_tree is None:
        w.use_nodes = True
    n = NT(w.node_tree)
    b = n('ShaderNodeBackground', Color=col, Strength=strength)
    o = n.new('ShaderNodeOutputWorld')
    n.put(o.inputs['Surface'], b)
    return w, n


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def save(path, compress=True):
    save_palette()
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=path, compress=compress)
    print('SAVED', path, f'{os.path.getsize(path) / 1e6:.1f}MB', flush=True)


def version(tag, note=''):
    """scene/nightforest_vNNN_tag.blend として番号を進めて保存。過去の版は上書きしない"""
    os.makedirs(SCENE, exist_ok=True)
    ns = [int(m.group(1)) for f in os.listdir(SCENE) if (m := re.match(r'nightforest_v(\d+)', f))]
    n = opt('ver', 0, int) or max(ns, default=0) + 1
    p = os.path.join(SCENE, f'nightforest_v{n:03d}_{tag}.blend')
    save(p)
    print('NOTE version', n, tag, note, flush=True)
    return n, p


def append_objects(path, names=None, c=None):
    """.blend からオブジェクトを取り込む"""
    with bpy.data.libraries.load(path) as (src, dst):
        dst.objects = [o for o in src.objects if names is None or o in names]
    for o in dst.objects:
        if o is not None:
            link(o, c)
    return [o for o in dst.objects if o]

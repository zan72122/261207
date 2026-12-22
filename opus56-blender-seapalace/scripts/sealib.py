"""sealib — shared helpers for the pearl palace production (Blender 5.2.3).

Everything colour-related goes through OKLCH (`ok(L,C,H)`), so no pure white,
pure black or zero-chroma grey can sneak in (asserted).
"""
import bpy, os, sys, math, json, time
import numpy as np
from mathutils import Vector, Matrix, Euler, Quaternion

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
CACHE = os.path.join(ROOT, "cache")
SCENE = os.path.join(ROOT, "scene")
RENDERS = os.path.join(ROOT, "renders")
os.makedirs(CACHE, exist_ok=True)


def args():
    return sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


# ------------------------------------------------------------------ colour
_USED = {}


def oklch_to_linear(L, C, H):
    h = math.radians(H)
    a, b = C * math.cos(h), C * math.sin(h)
    l_ = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m_ = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s_ = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    r = +4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_
    g = -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_
    b = -0.0041960863 * l_ - 0.7034186147 * m_ + 1.7076147010 * s_
    return r, g, b


def linear_to_oklch(r, g, b):
    l = np.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
    m = np.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
    s = np.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
    L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s
    a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s
    b_ = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    return L, np.hypot(a, b_), np.degrees(np.arctan2(b_, a)) % 360


def ok(L, C, H, name=None, alpha=1.0):
    """OKLCH -> linear Rec.709 RGBA tuple (gamut-mapped by reducing chroma)."""
    assert 0.02 < L < 0.995, f"pure black/white not allowed: L={L}"
    assert C >= 0.003, f"zero-chroma grey not allowed: C={C}"
    c = C
    for _ in range(60):
        rgb = oklch_to_linear(L, c, H)
        if min(rgb) >= -1e-4 and max(rgb) <= 1.0001:
            break
        c *= 0.96
    rgb = tuple(min(1.0, max(0.0, x)) for x in rgb)
    if name:
        _USED[name] = (round(L, 3), round(c, 3), round(H, 1), rgb)
    return (*rgb, alpha)


def hexof(rgb):
    def e(x):
        x = max(0, min(1, x))
        return 12.92 * x if x <= 0.0031308 else 1.055 * x ** (1 / 2.4) - 0.055
    return "#" + "".join(f"{round(e(x) * 255):02x}" for x in rgb[:3])


def dump_palette(tag):
    """Write used named colours to cache/palette_<tag>.json (collected into PROGRESS.md)."""
    with open(os.path.join(CACHE, f"palette_{tag}.json"), "w") as f:
        json.dump({k: dict(L=v[0], C=v[1], H=v[2], hex=hexof(v[3])) for k, v in _USED.items()}, f, indent=1)


# ------------------------------------------------------------------ scene
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def gpu():
    p = bpy.context.preferences.addons["cycles"].preferences
    p.compute_device_type = "METAL"
    p.refresh_devices()
    for d in p.devices:
        d.use = d.type == "METAL"
    bpy.context.scene.cycles.device = "GPU"


def setup_cycles(w=960, h=540, spp=64, denoise=True, look="AgX - Medium High Contrast", exposure=0.0,
                 bounces=8, clamp_indirect=6.0):
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    gpu()
    c = s.cycles
    c.samples = spp
    c.use_adaptive_sampling = True
    c.adaptive_threshold = 0.02 if spp <= 128 else 0.008
    c.use_denoising = denoise
    if denoise:
        c.denoiser = "OPENIMAGEDENOISE"
        c.denoising_input_passes = "RGB_ALBEDO_NORMAL"
        c.denoising_use_gpu = True
    c.max_bounces = bounces
    c.diffuse_bounces = 4
    c.glossy_bounces = 5
    c.transmission_bounces = 8
    c.volume_bounces = 1
    c.transparent_max_bounces = 24
    c.sample_clamp_indirect = clamp_indirect
    c.caustics_reflective = False
    c.caustics_refractive = False
    s.cycles_curves.shape = "THICK"      # real round strands, no ribbons
    s.cycles_curves.subdivisions = 3
    s.render.resolution_x, s.render.resolution_y = w, h
    s.render.resolution_percentage = 100
    s.render.image_settings.file_format = "PNG"
    s.view_settings.view_transform = "AgX"
    try:
        s.view_settings.look = look
    except Exception:
        pass
    s.view_settings.exposure = exposure
    return s


def render(path, w=None, h=None, spp=None):
    s = bpy.context.scene
    if w:
        s.render.resolution_x, s.render.resolution_y = w, h
    if spp:
        s.cycles.samples = spp
    os.makedirs(os.path.dirname(path), exist_ok=True)
    s.render.filepath = path
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print(f"[render] {os.path.relpath(path, ROOT)} {time.time() - t:.1f}s", flush=True)


def save_blend(path, compress=True):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=path, compress=compress)
    print("[save]", os.path.relpath(path, ROOT), f"{os.path.getsize(path) / 1e6:.1f}MB", flush=True)


def next_version(stem, ext=".blend", folder=SCENE):
    n = 1
    while os.path.exists(os.path.join(folder, f"{stem}_v{n:02d}{ext}")):
        n += 1
    return os.path.join(folder, f"{stem}_v{n:02d}{ext}")


def coll(name, parent=None):
    c = bpy.data.collections.get(name)
    if not c:
        c = bpy.data.collections.new(name)
        (parent or bpy.context.scene.collection).children.link(c)
    return c


def look_at(obj, target, roll=0.0):
    d = Vector(target) - obj.location
    q = d.to_track_quat("-Z", "Y")
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = q @ Quaternion((0, 0, 1), roll)


def camera(name, loc, target, lens=35, fstop=None, focus=None, roll=0.0, sensor=36):
    cd = bpy.data.cameras.new(name)
    o = bpy.data.objects.new(name, cd)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    cd.lens = lens
    cd.sensor_width = sensor
    cd.clip_end = 2000
    cd.clip_start = 0.01
    look_at(o, target, roll)
    if fstop:
        cd.dof.use_dof = True
        cd.dof.aperture_fstop = fstop
        cd.dof.focus_distance = focus or (Vector(target) - Vector(loc)).length
    return o


def light(name, kind, loc, target=None, energy=100, color=(1, 1, 1), size=1.0, size_y=None, angle=None, parent=None):
    ld = bpy.data.lights.new(name, kind)
    o = bpy.data.objects.new(name, ld)
    (parent or bpy.context.scene.collection).objects.link(o)
    o.location = loc
    ld.energy = energy
    ld.color = color[:3]
    if kind == "AREA":
        ld.shape = "RECTANGLE" if size_y else "DISK"
        ld.size = size
        if size_y:
            ld.size_y = size_y
    elif kind == "SUN":
        ld.angle = angle if angle is not None else math.radians(0.53)
    else:
        ld.shadow_soft_size = size
    if target is not None:
        look_at(o, target)
    return o


# ------------------------------------------------------------------ mesh
def mesh_from(name, verts, faces, collection=None, smooth=True, uvs=None, attrs=None, material=None):
    """Fast mesh creation. verts (n,3) float array; faces: (m,3|4) int array, or list of polygons.
    attrs: {name: (n,) or (n,3|4) float array on points}."""
    me = bpy.data.meshes.new(name)
    v = np.asarray(verts, np.float32)
    if isinstance(faces, np.ndarray) and faces.ndim == 2:
        k = faces.shape[1]
        me.vertices.add(len(v))
        me.vertices.foreach_set("co", v.ravel())
        me.loops.add(faces.size)
        me.loops.foreach_set("vertex_index", faces.astype(np.int32).ravel())
        me.polygons.add(len(faces))
        me.polygons.foreach_set("loop_start", np.arange(0, faces.size, k, dtype=np.int32))
        me.update(calc_edges=True)
    else:
        me.from_pydata(v.tolist(), [], [list(map(int, f)) for f in faces])
        me.update()
    if smooth:
        me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))
    if uvs is not None:
        uv = me.uv_layers.new(name="UVMap")
        li = np.empty(len(me.loops), np.int32)
        me.loops.foreach_get("vertex_index", li)
        uv.data.foreach_set("uv", np.asarray(uvs, np.float32)[li].ravel())
    for k_, a in (attrs or {}).items():
        set_attr(me, k_, a)
    o = bpy.data.objects.new(name, me)
    (collection or bpy.context.scene.collection).objects.link(o)
    if material:
        me.materials.append(material)
    return o


def set_attr(me, name, a):
    a = np.asarray(a, np.float32)
    if a.ndim == 1:
        at = me.attributes.get(name) or me.attributes.new(name, "FLOAT", "POINT")
        at.data.foreach_set("value", a)
    elif a.shape[1] == 3:
        at = me.attributes.get(name) or me.attributes.new(name, "FLOAT_VECTOR", "POINT")
        at.data.foreach_set("vector", a.ravel())
    else:
        at = me.attributes.get(name) or me.attributes.new(name, "FLOAT_COLOR", "POINT")
        at.data.foreach_set("color", a.ravel())


def get_co(me, attr="co"):
    a = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get(attr, a)
    return a.reshape(-1, 3)


def set_co(me, co):
    me.vertices.foreach_set("co", np.asarray(co, np.float32).ravel())
    me.update()


def grid_faces(nu, nv, closed_u=False, closed_v=False):
    """quad indices for a (nu, nv) grid laid out as i*nv + j."""
    iu = np.arange(nu if closed_u else nu - 1)
    jv = np.arange(nv if closed_v else nv - 1)
    I, J = np.meshgrid(iu, jv, indexing="ij")
    I2, J2 = (I + 1) % nu, (J + 1) % nv
    return np.stack([I * nv + J, I2 * nv + J, I2 * nv + J2, I * nv + J2], -1).reshape(-1, 4)


def join_np(parts):
    """[(verts, faces)...] same face arity -> single (verts, faces)."""
    vs, fs, o = [], [], 0
    for v, f in parts:
        vs.append(v)
        fs.append(np.asarray(f) + o)
        o += len(v)
    return np.concatenate(vs), np.concatenate(fs)


def tube(path, radius, sides=12, cap=True, up=None):
    """Swept tube with parallel transport. path (n,3), radius scalar or (n,). Returns verts, quad faces."""
    P = np.asarray(path, float)
    n = len(P)
    r = np.broadcast_to(np.asarray(radius, float), (n,))
    T = np.gradient(P, axis=0)
    T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-12
    ref = np.array(up if up is not None else ([0, 0, 1] if abs(T[0][2]) < 0.9 else [1, 0, 0]), float)
    N = np.zeros_like(P)
    N[0] = np.cross(T[0], np.cross(ref, T[0]))
    N[0] /= np.linalg.norm(N[0]) + 1e-12
    for i in range(1, n):
        v = N[i - 1] - T[i] * np.dot(N[i - 1], T[i])
        N[i] = v / (np.linalg.norm(v) + 1e-12)
    B = np.cross(T, N)
    a = np.linspace(0, 2 * np.pi, sides, endpoint=False)
    V = P[:, None] + r[:, None, None] * (np.cos(a)[None, :, None] * N[:, None] + np.sin(a)[None, :, None] * B[:, None])
    V = V.reshape(-1, 3)
    F = grid_faces(n, sides, closed_v=True)
    if cap:
        c0, c1 = len(V), len(V) + 1
        V = np.vstack([V, P[0], P[-1]])
        j = np.arange(sides)
        j2 = (j + 1) % sides
        F = np.vstack([F, np.stack([np.full(sides, c0), j2, j, np.full(sides, c0)], -1)[:, [0, 1, 2, 2]],
                       np.stack([np.full(sides, c1), (n - 1) * sides + j, (n - 1) * sides + j2, np.full(sides, c1)], -1)[:, [0, 1, 2, 2]]])
    return V, F


# ------------------------------------------------------------------ noise (numpy, vectorised)
def _hash3(i, j, k, seed=0):
    n = (i * 374761393 + j * 668265263 + k * 2147483647 + seed * 1274126177) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((n ^ (n >> 16)) & 0xFFFFFF) / float(0xFFFFFF)


def vnoise(p, seed=0):
    """smooth value noise in [-1,1]; p (...,3)"""
    p = np.asarray(p, float)
    i = np.floor(p).astype(np.int64)
    f = p - i
    u = f * f * f * (f * (f * 6 - 15) + 10)
    out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (u[..., 0] if dx else 1 - u[..., 0]) * (u[..., 1] if dy else 1 - u[..., 1]) * (u[..., 2] if dz else 1 - u[..., 2])
                out = out + w * _hash3(i[..., 0] + dx, i[..., 1] + dy, i[..., 2] + dz, seed)
    return out * 2 - 1


def fbm(p, oct=4, lac=2.03, gain=0.5, seed=0):
    p = np.asarray(p, float)
    a, s, n = 1.0, 0.0, 0.0
    for o in range(oct):
        s = s + a * vnoise(p, seed + o * 17)
        n += a
        a *= gain
        p = p * lac + 11.7
    return s / n


def curl_noise(p, seed=0, eps=1e-2, oct=2):
    """divergence-free vector noise (water currents); p (...,3)"""
    p = np.asarray(p, float)
    def pot(q):
        return np.stack([fbm(q, oct, seed=seed), fbm(q + 31.4, oct, seed=seed + 7), fbm(q - 17.2, oct, seed=seed + 13)], -1)
    d = []
    for ax in range(3):
        e = np.zeros(3); e[ax] = eps
        d.append((pot(p + e) - pot(p - e)) / (2 * eps))
    dx, dy, dz = d
    return np.stack([dy[..., 2] - dz[..., 1], dz[..., 0] - dx[..., 2], dx[..., 1] - dy[..., 0]], -1)


# ------------------------------------------------------------------ shader nodes
class NT:
    """Tiny node-tree builder.  n = NT(mat); x = n('ShaderNodeTexNoise', Scale=5, detail=..)"""

    def __init__(self, idblock, clear=True):
        import warnings
        warnings.filterwarnings("ignore", category=DeprecationWarning)
        idblock.use_nodes = True
        self.t = idblock.node_tree
        if clear:
            self.t.nodes.clear()
        self.x = 0

    def __call__(self, kind, _label=None, **kw):
        nd = self.t.nodes.new(kind)
        self.x += 180
        nd.location = (self.x, -(self.x // 1800) * 300)
        if _label:
            nd.label = _label
        for k, v in kw.items():
            if hasattr(nd, k) and k in nd.bl_rna.properties:
                setattr(nd, k, v)
            else:
                self.set(nd, k.replace("_", " "), v)
        return nd

    def set(self, nd, sock, v):
        s = nd.inputs[sock] if not isinstance(sock, int) else nd.inputs[sock]
        if isinstance(v, bpy.types.NodeSocket):
            self.t.links.new(v, s)
        elif isinstance(v, bpy.types.Node):
            self.t.links.new(v.outputs[0], s)
        else:
            if hasattr(s, "default_value"):
                try:
                    s.default_value = v
                except Exception:
                    s.default_value = v[:3] if len(v) == 4 else (*v, 1.0)

    def link(self, a, b):
        self.t.links.new(a, b)

    def math(self, op, a, b=None, c=None, clamp=False):
        nd = self.t.nodes.new("ShaderNodeMath")
        nd.operation = op
        nd.use_clamp = clamp
        for i, v in enumerate((a, b, c)):
            if v is not None:
                self.set(nd, i, v)
        return nd.outputs[0]

    def mix(self, fac, a, b, blend="MIX"):
        nd = self.t.nodes.new("ShaderNodeMix")
        nd.data_type = "RGBA"
        nd.blend_type = blend
        nd.clamp_factor = True
        self.set(nd, 0, fac)
        self.set(nd, 6, a)
        self.set(nd, 7, b)
        return nd.outputs[2]

    def ramp(self, fac, stops, interp="LINEAR"):
        nd = self.t.nodes.new("ShaderNodeValToRGB")
        cr = nd.color_ramp
        cr.interpolation = interp
        while len(cr.elements) < len(stops):
            cr.elements.new(0.5)
        for e, (p, c) in zip(cr.elements, stops):
            e.position = p
            e.color = c if len(c) == 4 else (*c, 1)
        self.set(nd, 0, fac)
        return nd.outputs[0]

    def maprange(self, v, a, b, c=0.0, d=1.0, smooth=False):
        nd = self.t.nodes.new("ShaderNodeMapRange")
        if smooth:
            nd.interpolation_type = "SMOOTHSTEP"
        for i, x in enumerate((v, a, b, c, d)):
            self.set(nd, i, x)
        return nd.outputs[0]

    def attr(self, name, out="Fac"):
        nd = self.t.nodes.new("ShaderNodeAttribute")
        nd.attribute_name = name
        return nd.outputs[out]

    def bump(self, height, strength=0.3, dist=0.01, normal=None):
        nd = self.t.nodes.new("ShaderNodeBump")
        self.set(nd, "Strength", strength)
        self.set(nd, "Distance", dist)
        self.set(nd, "Height", height)
        if normal is not None:
            self.set(nd, "Normal", normal)
        return nd.outputs[0]

    def out(self, surface=None, volume=None, displacement=None):
        o = self.t.nodes.new("ShaderNodeOutputMaterial")
        if surface is not None:
            self.set(o, "Surface", surface)
        if volume is not None:
            self.set(o, "Volume", volume)
        if displacement is not None:
            self.set(o, "Displacement", displacement)
        return o


def material(name):
    m = bpy.data.materials.get(name)
    if m:
        bpy.data.materials.remove(m)
    m = bpy.data.materials.new(name)
    return m, NT(m)


def studio(target=(0, 0, 0), size=2.0, tint=230):
    """neutral-ish underwater studio for isolated asset previews (warm key from above, blue fill)."""
    w = bpy.data.worlds.new("studio")
    bpy.context.scene.world = w
    n = NT(w)
    bg = n("ShaderNodeBackground", Color=ok(0.42, 0.09, tint), Strength=0.55)
    o = n.t.nodes.new("ShaderNodeOutputWorld")
    n.link(bg.outputs[0], o.inputs[0])
    t = Vector(target)
    k = size
    light("key", "AREA", t + Vector((1.2 * k, -1.4 * k, 2.6 * k)), t, 130 * k * k, ok(0.95, 0.05, 85), 1.0 * k)
    light("rim", "AREA", t + Vector((-2.0 * k, 1.8 * k, 1.4 * k)), t, 90 * k * k, ok(0.80, 0.10, 215), 1.2 * k)

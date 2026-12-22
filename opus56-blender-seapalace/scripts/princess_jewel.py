"""princess_jewel.py — tiara, ear-drops, necklace and waist-pearls for the princess (gown owner).

Everything is authored as control points in *rest* space (same space as princess_pose's
REST landmarks / body_L2), then carried into the world either rigidly through
`princess_pose.HEAD_M` (tiara, earrings — items that must not swim independently of the
skull) or through the generic `princess_pose.pose_points()` skin (necklace, waist pearls —
items that ride the posed torso). `princess_dress.build()` calls `build()` below.
"""
import bpy
import numpy as np
from sealib import ok, NT, material, mesh_from, tube, grid_faces
import princess_pose as pp

# ------------------------------------------------------------------ placement helpers
WORLD_HEAD = pp.PLACE @ pp.HEAD_M     # rest (head-rigid) -> world, single 4x4


def to_world_head(p):
    p = np.asarray(p, float)
    return p @ WORLD_HEAD[:3, :3].T + WORLD_HEAD[:3, 3]


def to_world_body(p):
    """rest-space point(s), skinned by the body pose, then placed in the world."""
    posed = pp.pose_points(np.atleast_2d(p))
    world = posed @ pp.PLACE[:3, :3].T + pp.PLACE[:3, 3]
    return world if np.ndim(p) > 1 else world[0]


# ------------------------------------------------------------------ materials
# tiara/earrings/necklace/waistband each call these independently; sealib.material()
# removes-and-recreates any existing datablock of the same name, which would strip the
# material off objects built earlier in the same run (e.g. the tiara) once a later call
# ran. Cache by name within this process so every caller shares one live datablock.
_MAT_CACHE = {}


def _cached_material(name, build_fn):
    mat = _MAT_CACHE.get(name)
    if mat is None:
        mat = build_fn()
        _MAT_CACHE[name] = mat
    return mat


def gold_material():
    return _cached_material("jewel_gold", _build_gold_material)


def _build_gold_material():
    m, n = material("jewel_gold")
    tc = n("ShaderNodeTexCoord")
    v = n("ShaderNodeTexNoise", Vector=tc.outputs["Object"], Scale=180.0, Detail=3.0, Roughness=.55)
    rough = n.math("ADD", .18, n.math("MULTIPLY", v.outputs[0], .14))
    b = n("ShaderNodeBsdfPrincipled", Base_Color=ok(.80, .12, 85, "装身具・金"), Metallic=1.0, Roughness=rough)
    n.set(b, "Anisotropic", .35)
    n.out(b)
    return m


def pearl_small_material():
    return _cached_material("jewel_pearl", _build_pearl_small_material)


def _build_pearl_small_material():
    m, n = material("jewel_pearl")
    fr = n("ShaderNodeFresnel", IOR=1.53)
    rim = n.ramp(fr.outputs[0], [(.0, ok(.90, .025, 75, "装身具・真珠")), (.6, ok(.88, .05, 20, "装身具・真珠桃")),
                                 (.85, ok(.82, .06, 160, "装身具・真珠緑")), (1.0, ok(.86, .06, 310, "装身具・真珠藤"))])
    b = n("ShaderNodeBsdfPrincipled", Base_Color=rim, Roughness=.14)
    b.subsurface_method = "RANDOM_WALK_SKIN"
    n.set(b, "Subsurface Weight", .35)
    n.set(b, "Subsurface Radius", (.6, .55, .45))
    n.set(b, "Subsurface Scale", .006)
    n.set(b, "Coat Weight", .6)
    n.set(b, "Coat Roughness", .08)
    n.out(b)
    return m


def shell_material():
    return _cached_material("jewel_shell", _build_shell_material)


def _build_shell_material():
    m, n = material("jewel_shell")
    tc = n("ShaderNodeTexCoord")
    w = n("ShaderNodeTexWave", Vector=tc.outputs["Object"], Scale=22.0, Distortion=.4)
    c = n.mix(n.maprange(w.outputs[0], .3, .7), ok(.86, .05, 20, "装身具・貝桃"), ok(.92, .03, 80, "装身具・貝白"))
    b = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=.28)
    n.set(b, "Coat Weight", .4)
    n.out(b)
    return m


# ------------------------------------------------------------------ small building blocks
def pearl(name, co_world, r, collection, mat, squash=1.0):
    seg, ring = 20, 12
    u = np.linspace(0, np.pi, ring)
    a = np.linspace(0, 2 * np.pi, seg, endpoint=False)
    U, A = np.meshgrid(u, a, indexing="ij")
    V = np.stack([r * np.sin(U) * np.cos(A), r * np.sin(U) * np.sin(A), r * np.cos(U) * squash], -1).reshape(-1, 3)
    V += co_world
    o = mesh_from(name, V, grid_faces(ring, seg, closed_v=True), collection, material=mat)
    return o


def gold_tube(name, path_world, radius, collection, mat, sides=8, cap=True):
    V, F = tube(path_world, radius, sides, cap=cap)
    return mesh_from(name, V, F, collection, material=mat)


def shell_fan(name, co_world, normal, up, r, collection, mat, lobes=7):
    """a small scalloped shell-fan disc, used as filigree accents."""
    n_ = np.asarray(normal, float); n_ /= np.linalg.norm(n_)
    u_ = np.asarray(up, float); u_ -= n_ * np.dot(u_, n_); u_ /= np.linalg.norm(u_)
    s_ = np.cross(n_, u_)
    rings = 7
    th = np.linspace(-np.pi * .36, np.pi * .36, 2 * lobes + 1)
    rr = np.linspace(0, 1, rings)
    scallop = 1 - .08 * (np.cos(th * lobes) * .5 + .5)
    R, T = np.meshgrid(rr, th, indexing="ij")
    rad = R * r * np.broadcast_to(scallop, R.shape)
    bulge = .18 * r * np.sin(R * np.pi) ** 1.3
    P = co_world + rad[..., None] * (np.sin(T)[..., None] * s_ + -np.cos(T)[..., None] * u_) + bulge[..., None] * n_
    V = P.reshape(-1, 3)
    F = grid_faces(rings, len(th))
    return mesh_from(name, V, F, collection, material=mat)


def coral_sprig(name, co_world, up, side, collection, mat, height=.018, n_branch=3, rng=None):
    rng = rng or np.random.default_rng(hash(name) & 0xFFFF)
    up = np.asarray(up, float) / np.linalg.norm(up)
    side = np.asarray(side, float); side -= up * np.dot(side, up); side /= np.linalg.norm(side)
    parts = []
    for i in range(n_branch):
        t = np.linspace(0, 1, 7)
        lean = (i - (n_branch - 1) / 2) * .55
        path = co_world + (up * height * t[:, None] + side * height * lean * t[:, None] ** 1.4
                            + np.cross(up, side) * height * .12 * np.sin(t * 3 + i)[:, None])
        rad = height * .09 * (1 - t) ** .7 + .0008
        V, F = tube(path, rad, 6)
        parts.append((V, F))
    vs, fs, off = [], [], 0
    for V, F in parts:
        vs.append(V); fs.append(F + off); off += len(V)
    return mesh_from(name, np.concatenate(vs), np.concatenate(fs), collection, material=mat)


# ------------------------------------------------------------------ tiara
# hairline/apex arc measured on the *rest* head (princess_face.deform space): the hair
# module reads this back from notes/gown.md. z rises from the temples to a modest peak
# above the centre of the forehead, hugging the skull just behind the hairline.
# Sized to read as an actual small crown (not a single spike) from the "clam" mid-shot:
# full width 12cm, centre height (base arc to tallest prong tip) 4.5cm.
TIARA_LIFT = .0125             # hair thickness between scalp and band
TIARA_HALF = np.radians(82)


def _tiara_band(n=181):
    """band following the measured skull: high above the brow, sinking into the hair behind the temples"""
    import princess as pr
    co, _ = pr.rest_head(2)
    c = np.array([0, -.005, 1.530])
    q = co[co[:, 2] > 1.45] - c
    r = np.linalg.norm(q, axis=1)
    q = q / r[:, None]
    ph = np.linspace(-TIARA_HALF, TIARA_HALF, n)
    el = np.radians(47 - 25 * (np.abs(ph) / TIARA_HALF) ** 1.7)
    d = np.stack([np.sin(ph) * np.cos(el), -np.cos(ph) * np.cos(el), np.sin(el)], -1)
    R = np.array([r[np.argsort(-(q @ v))[:12]].mean() for v in d])
    k = np.exp(-np.linspace(-2, 2, 21) ** 2)
    R = np.convolve(np.pad(R, 10, mode="edge"), k / k.sum(), "valid")
    return ph, c + d * (R + TIARA_LIFT)[:, None], d


def build_tiara(collection):
    """slim double band, nine graded pearl prongs joined by gold arcs, a scallop fan at the centre"""
    gold, pm, sm = gold_material(), pearl_small_material(), shell_material()
    ph, B, d = _tiara_band()
    up = np.array([0, .10, 1.0]) + .25 * d
    up /= np.linalg.norm(up, axis=1, keepdims=True)
    gold_tube("tiara_band_a", to_world_head(B), .0017, collection, gold)
    gold_tube("tiara_band_b", to_world_head(B + up * .0075), .0011, collection, gold)
    for i in range(8, len(ph) - 8, 5):
        pearl(f"tiara_seed_{i}", to_world_head(B[i] + up[i] * .0038), .0024, collection, pm)
    tips = []
    for a in np.radians(np.linspace(-58, 58, 9)):
        i = int(np.argmin(np.abs(ph - a)))
        h = .012 + .030 * np.cos(a * 1.45) ** 1.5
        root, tip = B[i] + up[i] * .0075, B[i] + up[i] * (.0075 + h)
        tips.append((root, tip, h))
        gold_tube(f"tiara_prong_{i}", to_world_head(np.linspace(root, tip, 6)), np.linspace(.0012, .0007, 6), collection, gold, sides=6)
        r = .0030 + .055 * h
        pearl(f"tiara_pearl_{i}", to_world_head(tip + up[i] * r * .8), r, collection, pm)
    for k in range(len(tips) - 1):                                              # swags between prongs
        (r0, t0, h0), (r1, t1, h1) = tips[k], tips[k + 1]
        s = np.linspace(0, 1, 14)[:, None]
        a, b = r0 + (t0 - r0) * .72, r1 + (t1 - r1) * .72
        gold_tube(f"tiara_swag_{k}", to_world_head(a + (b - a) * s - np.array([0, 0, 1]) * (.45 * min(h0, h1)) * 4 * s * (1 - s)), .0008, collection, gold, sides=6)
    m = len(ph) // 2
    p = to_world_head(B[m] + up[m] * .010 + d[m] * .004)
    nrm, u = to_world_head(d[m]) - to_world_head(np.zeros(3)), to_world_head(up[m]) - to_world_head(np.zeros(3))
    shell_fan("tiara_fan", p - u * .002, nrm, -u, .019, collection, sm, lobes=9)
    pearl("tiara_heart", p + nrm * .005, .0062, collection, pm)
    return []


# ------------------------------------------------------------------ earrings
EAR_REST = {"L": np.array([.074, -.010, 1.478]), "R": np.array([-.074, -.010, 1.478])}


def build_earrings(collection):
    gold, pearl_m = gold_material(), pearl_small_material()
    for side, sign in (("L", 1), ("R", -1)):
        anchor = EAR_REST[side]
        hook_path_rest = anchor + np.array([0, 0, 1])[None] * np.linspace(0, -.006, 5)[:, None]
        gold_tube(f"earring_hook_{side}", to_world_head(hook_path_rest), .0012, collection, gold, sides=6)
        drop_top = anchor + np.array([0, 0, -.007])
        for j, dz in enumerate((0, -.013)):
            r = .0075 if j == 0 else .0105
            pearl(f"earring_drop_{side}{j}", to_world_head(drop_top + np.array([0, 0, dz - r * .2])), r, collection,
                  pearl_m, squash=1.25)
    return []


# ------------------------------------------------------------------ necklace & waist pearls
def _loop(center_rest, radius, z_sag, n, y_bias=0.0):
    th = np.linspace(-np.pi * .62, np.pi * .62, n)
    x = radius * np.sin(th)
    y = center_rest[1] + y_bias - .012 * np.cos(th * .5)
    z = center_rest[2] - z_sag * (np.cos(th * .5))
    return np.stack([x + center_rest[0], y, z], -1)


def build_necklace(collection):
    gold, pearl_m = gold_material(), pearl_small_material()
    neck = pp.LANDMARKS_REST["neck"]
    path = _loop(neck, .072, .045, 23, y_bias=-.018)
    world = to_world_body(path)
    gold_tube("necklace_chain", world, .0010, collection, gold, sides=6, cap=False)
    for i in range(0, len(path), 3):
        pearl(f"necklace_pearl{i}", to_world_body(path[i])[0] if False else to_world_body(path[i]), .0045, collection, pearl_m)
    mid = len(path) // 2
    drop = to_world_body(path[mid] + np.array([0, .004, -.028]))
    pearl("necklace_pendant", drop, .0105, collection, pearl_m, squash=1.2)
    return []


def build_waistband(collection):
    gold, pearl_m = gold_material(), pearl_small_material()
    waist = pp.LANDMARKS_REST["spine1"]
    path = np.concatenate([_loop(waist, .118, .010, 27, y_bias=-.01), _loop(waist, .118, -.010, 27, y_bias=.01)[::-1]])
    world = to_world_body(path)
    for i in range(0, len(path), 2):
        pearl(f"waist_pearl{i}", to_world_body(path[i]), .0052, collection, pearl_m)
    return []


def build(collection):
    """all princess jewellery, already posed+placed in world space."""
    objs = {}
    objs["tiara"] = build_tiara(collection)
    objs["earrings"] = build_earrings(collection)
    objs["necklace"] = build_necklace(collection)
    return objs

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
TIARA_BASE_Z = 1.608
TIARA_Y = -0.145
_TIARA_HALF_W = 0.068          # -> ~12cm full width after the sin(62deg) arc projection
_TIARA_ARC_RISE = 0.010        # the band's own gentle bow (not the prongs)
# per-prong extra rise *above that prong's own point on the arc*, centre to edge:
_TIARA_PRONG_DZ = (0.014, 0.021, 0.036, 0.021, 0.014)


def _tiara_arc(n=41):
    th = np.linspace(-62, 62, n)
    x = _TIARA_HALF_W * np.sin(np.radians(th))
    y = TIARA_Y + .010 * (1 - np.cos(np.radians(th)))
    peak = np.cos(np.radians(th * .82)) ** 2
    z = TIARA_BASE_Z + _TIARA_ARC_RISE * peak
    return np.stack([x, y, z], -1)


def build_tiara(collection):
    gold, pearl_m, shell_m, coral_m = gold_material(), pearl_small_material(), shell_material(), gold_material()
    # (coral_m intentionally reuses the gilt-gold shader for the small coral-sprig accents)
    arc_rest = _tiara_arc()
    arc_world = to_world_head(arc_rest)
    objs = [gold_tube("tiara_band", arc_world, .0040, collection, gold, sides=8)]
    prong_idx = [6, 14, 20, 26, 34]
    up = np.array([0, .25, 1.0]); up /= np.linalg.norm(up)
    for k, i in enumerate(prong_idx):
        base = arc_rest[i]
        peak_h = _TIARA_PRONG_DZ[k] / up[2]
        tip = base + up * peak_h
        path = to_world_head(np.stack([base, base * .3 + tip * .7, tip]))
        gold_tube(f"tiara_prong{k}", path, .0024, collection, gold, sides=6)
        pr = .0085 if k == 2 else .0060
        pearl(f"tiara_pearl{k}", to_world_head(tip + up * pr * .7), pr, collection, pearl_m)
        if k in (0, 4):
            coral_sprig(f"tiara_coral{k}", to_world_head(base), to_world_head(up + base) - to_world_head(base),
                        to_world_head(np.array([1.0, 0, 0]) + base) - to_world_head(base), collection, coral_m,
                        height=.026)
    for i in (2, 38):
        base = arc_rest[i]
        shell_fan(f"tiara_shell{i}", to_world_head(base), to_world_head(np.array([0, -1, .3]) + base) - to_world_head(base),
                  to_world_head(np.array([0, 0, 1]) + base) - to_world_head(base), .022, collection, shell_m)
    return objs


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
    objs["waist"] = build_waistband(collection)
    return objs

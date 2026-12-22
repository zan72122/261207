"""clam_base — the low coral-rock pedestal the shell sits on, plus its small residents
(tiny pearls, a snail, a starfish) and the handful of loose pearls scattered in the
surrounding sand. Everything here is built in WORLD space (unlike clam_shell/mantle/pearl)
because it must conform to the real seafloor: `env.sand_height(x, y)`.
"""
import math
import numpy as np
from mathutils import Vector, Quaternion
import bpy
import sealib as sl
import env


def ground_normal(x, y, eps=0.06):
    z0 = env.sand_height(x, y)
    zx = env.sand_height(x + eps, y)
    zy = env.sand_height(x, y + eps)
    n = np.array([-(zx - z0) / eps, -(zy - z0) / eps, 1.0])
    return n / np.linalg.norm(n), z0


def pedestal_normal(x, y, cx, cy, lobes, scale, eps=0.06):
    """like ground_normal but reading the rock cluster's own envelope height, for residents
    seated on the pedestal rather than on bare sand."""
    z0 = pedestal_surface_z(x, y, cx, cy, lobes, scale)
    zx = pedestal_surface_z(x + eps, y, cx, cy, lobes, scale)
    zy = pedestal_surface_z(x, y + eps, cx, cy, lobes, scale)
    n = np.array([-(zx - z0) / eps, -(zy - z0) / eps, 1.0])
    return n / np.linalg.norm(n), float(z0)


def _align_to_normal(obj, normal):
    q = Vector((0, 0, 1)).rotation_difference(Vector(normal))
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = q


def _lobe_envelope(X, Y, cx, cy, lobes, beta=9.0):
    """several gaussian boulder-bumps merged via a soft (log-sum-exp) union -- reads as a
    pile of rounded rocks fused together rather than one smooth cone."""
    acc = None
    for lx, ly, h, r in lobes:
        d2 = (X - (cx + lx)) ** 2 + (Y - (cy + ly)) ** 2
        v = beta * (h * np.exp(-d2 / (2 * r * r)))
        acc = v if acc is None else np.logaddexp(acc, v)
    return acc / beta


def _pedestal_lobes(cx, cy, apex_z, seed=771, n_lobes=5):
    rng = np.random.default_rng(seed)
    lobes = []
    for i in range(n_lobes):
        ang = rng.uniform(0, 2 * math.pi)
        dist = rng.uniform(0.0 if i == 0 else 0.25, 0.70)
        lobes.append((dist * math.cos(ang), dist * math.sin(ang), rng.uniform(0.34, 0.5), rng.uniform(0.42, 0.62)))
    env_at_center = _lobe_envelope(np.array([cx]), np.array([cy]), cx, cy, lobes)[0]
    target_h = max(apex_z - float(env.sand_height(cx, cy)), 0.05)
    scale = target_h / max(env_at_center, 1e-4)
    return lobes, scale


def pedestal_surface_z(x, y, cx, cy, lobes, scale, foot_r=1.55):
    """smooth envelope of the rock cluster's own surface height (no fine noise) -- used to
    seat small residents (snail/starfish/coral fragments/nested pearls) ON the rock rather
    than clipped inside it or floating above bare sand."""
    x = np.asarray(x, float)
    y = np.asarray(y, float)
    rr = np.hypot(x - cx, y - cy) / foot_r
    taper = np.clip((1.0 - rr) / 0.22, 0, 1) ** 0.85
    raw = _lobe_envelope(x, y, cx, cy, lobes) * scale
    return env.sand_height(x, y) + np.maximum(raw, 0) * taper


def build_mound(cx, cy, apex_z, foot_r=1.55, nu=120, nv=46, seed=771, collection=None, material_=None,
                n_lobes=5, rock_amp=0.05, lobes=None, scale=None):
    """a wide, LOW cluster of rounded coral-rock boulders (2.6-3 m across, ~0.5-0.6 m tall)
    that cradles the shell from below -- not a pointed cone."""
    if lobes is None:
        lobes, scale = _pedestal_lobes(cx, cy, apex_z, seed, n_lobes)

    phi = np.linspace(0, 2 * math.pi, nu, endpoint=False)
    rr = np.linspace(0.0, 1.0, nv)
    PHI, RR = np.meshgrid(phi, rr, indexing="ij")
    j = sl.fbm(np.stack([np.cos(PHI) * 1.4, np.sin(PHI) * 1.4, np.zeros_like(PHI)], -1), 3, seed=seed + 2)
    Rfoot = foot_r * (0.86 + 0.14 * np.cos(PHI * 4 + 0.6) + 0.10 * j)
    X = cx + RR * Rfoot * np.cos(PHI)
    Y = cy + RR * Rfoot * np.sin(PHI)
    ground = env.sand_height(X, Y)

    raw = _lobe_envelope(X, Y, cx, cy, lobes) * scale
    taper = np.clip((1.0 - RR) / 0.22, 0, 1) ** 0.85
    rock = rock_amp * sl.fbm(np.stack([X * 3.0, Y * 3.0, RR * 5], -1), 4, seed=seed + 9) * np.clip(RR * 2.2, 0, 1) * taper
    Z = ground + np.maximum(raw, 0) * taper + rock
    V = np.stack([X, Y, Z], -1).reshape(-1, 3)
    F = sl.grid_faces(nu, nv, closed_u=True)
    return sl.mesh_from("clam_pedestal_mound", V, F, collection, material=material_)


def build_satellite_rocks(cx, cy, collection=None, material_=None, n=3, seed=900):
    """a few clearly separate small boulders scattered just past the main cluster, so the
    pedestal reads as "rocks piled together" rather than one fused blob."""
    rng = np.random.default_rng(seed)
    objs = []
    for i in range(n):
        ang = rng.uniform(0, 2 * math.pi)
        dist = rng.uniform(1.15, 1.75)
        x, y = cx + dist * math.cos(ang), cy + dist * math.sin(ang)
        h = rng.uniform(0.12, 0.22)
        r_lobe = rng.uniform(0.26, 0.38)
        foot_r = r_lobe * 2.1

        phi = np.linspace(0, 2 * math.pi, 40, endpoint=False)
        rr = np.linspace(0.0, 1.0, 16)
        PHI, RR = np.meshgrid(phi, rr, indexing="ij")
        j = sl.fbm(np.stack([np.cos(PHI) * 1.7, np.sin(PHI) * 1.7, np.zeros_like(PHI)], -1), 2, seed=i * 13 + seed)
        Rfoot = foot_r * (0.78 + 0.22 * np.cos(PHI * rng.uniform(2, 4) + i) + 0.16 * j)
        X = x + RR * Rfoot * np.cos(PHI)
        Y = y + RR * Rfoot * np.sin(PHI)
        ground = env.sand_height(X, Y)
        bump = h * np.exp(-((RR * Rfoot) ** 2) / (2 * r_lobe ** 2))
        taper = np.clip((1.0 - RR) / 0.25, 0, 1) ** 0.85
        rock = 0.025 * sl.fbm(np.stack([X * 3.4, Y * 3.4, RR * 5], -1), 3, seed=i * 31 + seed) * np.clip(RR * 2.4, 0, 1) * taper
        Z = ground + bump * taper + rock
        V = np.stack([X, Y, Z], -1).reshape(-1, 3)
        F = sl.grid_faces(40, 16, closed_u=True)
        objs.append(sl.mesh_from(f"clam_rock_{i}", V, F, collection, material=material_))
    return objs


def build_coral_fragments(cx, cy, lobes, scale, collection=None, material_=None, n=3, seed=444):
    """a few broken, bleached-pale branch pieces resting in the rock cluster (debris, not
    a living colony -- that is the coral department's job)."""
    rng = np.random.default_rng(seed)
    objs = []
    for i in range(n):
        ang = rng.uniform(0, 2 * math.pi)
        dist = rng.uniform(0.3, 1.1)
        x, y = cx + dist * math.cos(ang), cy + dist * math.sin(ang)
        nrm, gz = pedestal_normal(x, y, cx, cy, lobes, scale)
        nseg = 9
        t = np.linspace(0, 1, nseg)
        wiggle = 0.05 * np.sin(t * 5 + i)
        path = np.stack([0.02 * np.cos(t * 6) + wiggle, 0.16 * t, 0.015 + 0.10 * t], -1)
        rad = 0.028 * (1 - t) ** 0.6 + 0.006
        V, F = sl.tube(path, rad, sides=8, cap=True)
        V = V + np.array([x, y, gz])
        o = sl.mesh_from(f"clam_coral_frag_{i}", V, F, collection, material=material_)
        _align_to_normal(o, nrm)
        objs.append(o)
    return objs


def build_snail(cx, cy, lobes, scale, collection=None, material_=None, turns=2.6, n=130, r0=0.065, seed=5):
    rng = np.random.default_rng(seed)
    ang = rng.uniform(0, 2 * math.pi)
    x0, y0 = cx + 0.7 * math.cos(ang), cy + 0.7 * math.sin(ang)
    nrm, gz = pedestal_normal(x0, y0, cx, cy, lobes, scale)
    t = np.linspace(0, 1, n)
    theta = t * turns * 2 * math.pi
    rad = r0 * (1 - t) ** 0.55 + 0.004
    path = np.stack([rad * np.cos(theta) * 1.0, rad * np.sin(theta) * 1.0, r0 * 0.9 * t ** 1.3], -1)
    tube_r = (0.016 + 0.05 * (1 - t) ** 1.6)
    V, F = sl.tube(path, tube_r, sides=14, cap=True)
    V = V + np.array([x0, y0, gz + r0 * 0.25])
    o = sl.mesh_from("clam_snail", V, F, collection, material=material_)
    _align_to_normal(o, nrm)
    return o


def build_starfish(cx, cy, lobes, scale, collection=None, material_=None, radius=0.17, arms=5, seed=8):
    rng = np.random.default_rng(seed)
    ang = rng.uniform(0, 2 * math.pi)
    dist = rng.uniform(0.4, 0.95)
    x0, y0 = cx + dist * math.cos(ang), cy + dist * math.sin(ang)
    nrm, gz = pedestal_normal(x0, y0, cx, cy, lobes, scale)
    phi = np.linspace(0, 2 * math.pi, 96, endpoint=False)
    rr = np.linspace(0.0, 1.0, 20)
    PHI, RR = np.meshgrid(phi, rr, indexing="ij")
    j = sl.fbm(np.stack([np.cos(PHI) * 2, np.sin(PHI) * 2, np.zeros_like(PHI)], -1), 2, seed=seed)
    Rb = radius * (0.62 + 0.38 * np.cos(arms * PHI) ** 2 * 0.9 + 0.06 * j)
    dx = RR * Rb * np.cos(PHI)
    dy = RR * Rb * np.sin(PHI)
    arm_h = 0.055 * (1 - RR ** 2) ** 1.1 * (0.75 + 0.35 * np.cos(arms * PHI) ** 2)
    nub = 0.004 * sl.fbm(np.stack([dx * 9, dy * 9, RR * 9], -1), 2, seed=seed + 4)
    dz = arm_h + nub
    V = np.stack([x0 + dx, y0 + dy, gz + dz + 0.01], -1).reshape(-1, 3)
    F = sl.grid_faces(96, 20, closed_u=True)
    o = sl.mesh_from("clam_starfish", V, F, collection, material=material_)
    md = o.modifiers.new("solidify", "SOLIDIFY")
    md.thickness = 0.035
    md.offset = -1.0
    with bpy.context.temp_override(object=o):
        bpy.ops.object.modifier_apply(modifier=md.name)
    _align_to_normal(o, nrm)
    return o


def _shared_pearl_mesh(material_, segments=26):
    """one small-pearl mesh (radius 1.0), instanced everywhere via object.scale so only a
    single sphere counts against the intrinsic-polygon budget."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=segments // 2, radius=1.0, location=(0, 0, -50))
    o = bpy.context.object
    bpy.ops.object.shade_smooth()
    o.data.name = "clam_sand_pearl_mesh"
    if material_:
        o.data.materials.append(material_)
    return o


def _place_pearl_instance(me, material_, name, loc, radius, collection):
    o = bpy.data.objects.new(name, me)
    (collection or bpy.context.scene.collection).objects.link(o)
    o.location = loc
    o.scale = (radius, radius, radius)
    return o


def build_scattered_pearls(cx, cy, collection=None, material_=None, n=9, r_in=1.75, r_out=3.1, seed=12):
    rng = np.random.default_rng(seed)
    proto = _shared_pearl_mesh(material_)
    me = proto.data
    bpy.data.objects.remove(proto)
    objs = []
    for i in range(n):
        ang = rng.uniform(0, 2 * math.pi)
        dist = rng.uniform(r_in, r_out)
        x, y = cx + dist * math.cos(ang), cy + dist * math.sin(ang)
        z = env.sand_height(x, y)
        rad = rng.uniform(0.018, 0.040)
        objs.append(_place_pearl_instance(me, material_, f"clam_sand_pearl_{i}", (x, y, z + rad * 0.55), rad, collection))
    return objs


def build(cx, cy, apex_z, collection=None, mats=None, lod="final"):
    mats = mats or {}
    final = lod == "final"
    lobes, scale = _pedestal_lobes(cx, cy, apex_z)
    mound = build_mound(cx, cy, apex_z, collection=collection, material_=mats.get("rock"), lobes=lobes, scale=scale,
                         nu=96 if final else 48, nv=40 if final else 20)
    rocks = build_satellite_rocks(cx, cy, collection=collection, material_=mats.get("rock"), n=3 if final else 2)
    frags = build_coral_fragments(cx, cy, lobes, scale, collection=collection, material_=mats.get("coral_frag"), n=3 if final else 1)
    snail = build_snail(cx, cy, lobes, scale, collection=collection, material_=mats.get("snail"))
    star = build_starfish(cx, cy, lobes, scale, collection=collection, material_=mats.get("starfish"))
    pearls = build_scattered_pearls(cx, cy, collection=collection, material_=mats.get("small_pearl"), n=9 if final else 4)
    # a few small pearls nested right in the pedestal's rock crevices too (shares the same mesh)
    rng = np.random.default_rng(321)
    proto = _shared_pearl_mesh(None)
    me = proto.data
    bpy.data.objects.remove(proto)
    nest = []
    for i in range(4 if final else 2):
        ang = rng.uniform(0, 2 * math.pi)
        dist = rng.uniform(0.35, 0.80)
        x, y = cx + dist * math.cos(ang), cy + dist * math.sin(ang)
        z = float(pedestal_surface_z(x, y, cx, cy, lobes, scale)) + rng.uniform(0.02, 0.10)
        rad = rng.uniform(0.02, 0.035)
        nest.append(_place_pearl_instance(me, None, f"clam_nest_pearl_{i}", (x, y, z), rad, collection))
    if mats.get("small_pearl"):
        me.materials.append(mats["small_pearl"])
    return dict(mound=mound, rocks=rocks, frags=frags, snail=snail, starfish=star, pearls=pearls, nest=nest)

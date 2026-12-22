"""princess_dress.py — posed skin + bodice + cloth-simulated skirt, the public gown entry point.

`build(collection, lod)` assembles everything SPEC.md asks princess_dress to own: the posed
skin mesh (face/eyes are added separately by princess.build_face — read-only on that side),
the fitted pearl-satin bodice with its thin organza shoulder flutter, and a real
Cloth-simulated layered skirt (satin underskirt + organza overskirt), all placed in world
space through princess_pose.PLACE. Jewellery is delegated to princess_jewel.py.
"""
import bpy, os, time
import numpy as np
from mathutils import Vector
import sealib as sl
from sealib import ok, NT, material, mesh_from, grid_faces, coll
import princess_pose as pp
import princess_face as pf
import princess_head as ph
import princess_jewel as pj

CACHE_DIR = os.path.join(sl.CACHE, "gown")
os.makedirs(CACHE_DIR, exist_ok=True)


def world_of_rest(co):
    """any rest-space point array -> world space, skinned by the posed body."""
    posed = pp.pose_points(np.atleast_2d(co))
    w = posed @ pp.PLACE[:3, :3].T + pp.PLACE[:3, 3]
    return w if np.ndim(co) > 1 else w[0]


def world_dir(d):
    """a *direction* (no translation) from princess-local space into world space."""
    return np.asarray(d, float) @ pp.PLACE[:3, :3].T


# princess-local "sea current" direction (world space): used both for the skirt's wind
# force field and for the bodice's flowing organza cape, so the two agree on which way
# the water is pushing her.
WAIST_REST = np.array([0.0, -0.02, 0.945])
CURRENT_DIR = np.array([-0.80, 0.35, 0.35])
CURRENT_DIR = CURRENT_DIR / np.linalg.norm(CURRENT_DIR)


# ------------------------------------------------------------------ 1) skin
def build_skin(collection, level=2):
    d = np.load(f"{sl.CACHE}/body_L{level}.npz")
    co = pf.deform(d["co"])
    F = d["F"]
    w = world_of_rest(co)
    at = ph.skin_attributes(co)
    at["rest"] = co
    obj = mesh_from("princess_skin", w, F, collection, attrs=at, material=ph.skin_material())
    return obj, co, F, w


# ------------------------------------------------------------------ 2) bodice
# Built directly from the posed SKIN mesh's own torso faces (armpit..waist), offset a few
# mm along the skin's own vertex normal, so it can never show a gap against the body: a
# hand-authored parametric ring (the old approach) only approximates the real cross-section
# and drifted apart from the skin at the waist/underarm. The face selection reuses
# princess_pose.nearest_owner_names — the same chain-gated classification pose_points itself
# relies on — so a torso vertex can never be mistaken for an arm vertex (the "weight leakage"
# failure mode from the pose fix, re-applied here as a *selection* rule instead of a skinning
# rule).
BODICE_Z_LO = 0.978                                  # waist seam
BODICE_Z_HI = 1.272                                  # armpit / underarm height
BODICE_OFFSET = 0.0038                               # stand-off from the skin (metres)
BODICE_SEAM_ANGLES = (35.0, 90.0, 145.0, -35.0, -90.0, -145.0)   # 6 princess-line grooves
BODICE_SEAM_DEPTH = 0.0013
BODICE_SEAM_WIDTH = 7.0                              # deg, half-width of each groove


def _quad_vertex_normals(co, F):
    v0, v1, v2, v3 = co[F[:, 0]], co[F[:, 1]], co[F[:, 2]], co[F[:, 3]]
    fn = np.cross(v1 - v0, v2 - v0) + np.cross(v2 - v0, v3 - v0)
    vn = np.zeros_like(co)
    for i in range(4):
        np.add.at(vn, F[:, i], fn)
    return vn / (np.linalg.norm(vn, axis=1, keepdims=True) + 1e-12)


def _torso_angle(co):
    """0 deg = dead front, +-180 = back (matches the sweetheart-dip / seam placement below)."""
    x, y, _ = co.T
    return np.degrees(np.arctan2(x, -y))


def _torso_patch_mask(co):
    names = pp.nearest_owner_names(co)
    is_torso = np.isin(names, ("pelvis", "spine1", "chest", "upperchest"))
    ang = _torso_angle(co)
    z = co[:, 2]
    front = np.clip(np.cos(np.radians(ang)), 0, 1) ** 2
    z_top = BODICE_Z_HI - 0.085 * front            # gentle sweetheart dip, front only
    return is_torso & (z >= BODICE_Z_LO) & (z <= z_top)


def bodice_material():
    m, n = material("gown_bodice")
    tc = n("ShaderNodeTexCoord")
    v = n("ShaderNodeTexVoronoi", Vector=tc.outputs["Object"], Scale=620.0, feature="F1")
    dots = n.maprange(v.outputs["Distance"], .0, .22, 1, 0, True)
    noise = n.maprange(n("ShaderNodeTexNoise", Vector=tc.outputs["Object"], Scale=10, Detail=3).outputs[0], .3, .7)
    tint = n.mix(noise, ok(.895, .03, 55, "身頃・真珠影"), ok(.905, .04, 65, "身頃・真珠照り"))
    col = n.mix(n.math("GREATER_THAN", dots, .90), tint, ok(.97, .02, 85, "身頃・刺繍真珠"))
    b = n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=.22)
    n.set(b, "Sheen Weight", .6)
    n.set(b, "Sheen Roughness", .3)
    n.set(b, "Coat Weight", .35)
    n.out(b)
    return m


def organza_material(l=.90, c=.03, h=345, alpha_name="organza"):
    m, n = material(f"gown_{alpha_name}")
    fr = n("ShaderNodeFresnel", IOR=1.45)
    g = n("ShaderNodeBsdfGlossy", Roughness=.12, Color=ok(l, c, h, f"薄布・{alpha_name}"))
    t = n("ShaderNodeBsdfTranslucent", Color=ok(min(l + .04, .97), c, h))
    diff = n("ShaderNodeBsdfDiffuse", Color=ok(l, c, h), Roughness=.1)
    mx1 = n.t.nodes.new("ShaderNodeMixShader")
    n.set(mx1, 0, .55); n.link(diff.outputs[0], mx1.inputs[1]); n.link(t.outputs[0], mx1.inputs[2])
    mx2 = n.t.nodes.new("ShaderNodeMixShader")
    n.set(mx2, 0, fr.outputs[0]); n.link(mx1.outputs[0], mx2.inputs[1]); n.link(g.outputs[0], mx2.inputs[2])
    n.out(mx2.outputs[0])
    return m


def _bodice_trim(collection, sub_co, vn, ang):
    """a single pearl-and-gold string along the real cut's top edge, sampled straight off the
    selected torso patch (so it always lies exactly on the seam, not on a separately
    authored curve that could drift from it), plus one small shell accent at centre-front."""
    gold, pearl_m, shell_m = pj.gold_material(), pj.pearl_small_material(), pj.shell_material()
    nbins = 60
    edges = np.linspace(-180, 180, nbins + 1)
    bin_idx = np.clip(np.digitize(ang, edges) - 1, 0, nbins - 1)
    pts, normals = [], []
    for b in range(nbins):
        m = bin_idx == b
        if not m.any():
            continue
        i = np.argmax(sub_co[m, 2])
        pts.append(sub_co[m][i]); normals.append(vn[m][i])
    pts, normals = np.array(pts), np.array(normals)
    order = np.argsort(_torso_angle(pts))
    pts, normals = pts[order], normals[order]
    trim_rest = pts + normals * (BODICE_OFFSET + 0.0028)
    trim_world = world_of_rest(trim_rest)
    pj.gold_tube("gown_bodice_trim", trim_world, 0.0011, collection, gold, sides=6, cap=False)
    for i in range(0, len(trim_rest), 3):
        pj.pearl(f"gown_bodice_pearl{i}", world_of_rest(trim_rest[i] + normals[i] * 0.0032), 0.0032, collection, pearl_m)
    centre_i = np.argmin(np.abs(_torso_angle(pts)))
    c_rest, c_n = pts[centre_i], normals[centre_i]
    up_dir = world_dir((0, 0, 1))
    pj.shell_fan("gown_bodice_shell", world_of_rest(c_rest + c_n * BODICE_OFFSET), world_dir(c_n), up_dir,
                 .020, collection, shell_m)


def _bodice_cape(collection, skin_co):
    """one soft flowing organza cape panel per shoulder, drifting back with the current —
    a rounded, varying-width "leaf" silhouette (never narrowing to a single point) so it
    never reads as a flat triangular wing."""
    mat = organza_material(.92, .025, 345, "cape")
    names = pp.nearest_owner_names(skin_co)
    back = np.array([0.0, 1.0, -0.16]); back /= np.linalg.norm(back)
    for side, sign in (("L", 1), ("R", -1)):
        m = names == f"clavicle.{side}"
        anchor = skin_co[m].mean(0) if m.any() else np.array([sign * 0.09, -0.01, 1.32])
        side_v = np.array([sign, 0.0, 0.05]); side_v /= np.linalg.norm(side_v)
        u = np.linspace(0, 1, 16)
        v = np.linspace(0, 1, 7)
        U, V = np.meshgrid(u, v, indexing="ij")
        width = 0.016 + 0.052 * np.sin(np.clip(U, 0, 1) * np.pi)
        Uc, Vc = U[..., None], V[..., None]
        P = (anchor + back * (0.03 + 0.32 * Uc) + side_v * (width[..., None] * (Vc - 0.5))
             + np.array([0, 0, 1.0]) * (-0.09 * Uc ** 1.5 - 0.02 * (Vc - 0.5) ** 2)
             + side_v * (0.015 * np.sin(Uc * 5 + Vc * 2)))
        rest_pts = P.reshape(-1, 3)
        Fw = sl.grid_faces(len(u), len(v))
        world_pts = world_of_rest(rest_pts)
        wo = mesh_from(f"gown_cape_{side}", world_pts, Fw, collection, material=mat)
        sol2 = wo.modifiers.new("thick", "SOLIDIFY")
        sol2.thickness = 0.0018
        bpy.context.view_layer.objects.active = wo
        bpy.ops.object.modifier_apply(modifier=sol2.name)


def build_bodice(collection, skin_co, skin_F):
    sel = _torso_patch_mask(skin_co)
    face_sel = sel[skin_F].all(1)
    faces = skin_F[face_sel]
    used = np.unique(faces)
    remap = -np.ones(len(skin_co), np.int64)
    remap[used] = np.arange(len(used))
    sub_co = skin_co[used]
    sub_F = remap[faces]
    vn = _quad_vertex_normals(skin_co, skin_F)[used]
    ang = _torso_angle(sub_co)

    groove = np.zeros(len(sub_co))
    for a0 in BODICE_SEAM_ANGLES:
        d = (ang - a0 + 180) % 360 - 180
        groove += np.exp(-(d / BODICE_SEAM_WIDTH) ** 2)
    offset = BODICE_OFFSET - BODICE_SEAM_DEPTH * np.clip(groove, 0, 1)

    rest_outer = sub_co + vn * offset[:, None]
    world = world_of_rest(rest_outer)
    m = bodice_material()
    obj = mesh_from("gown_bodice", world, sub_F, collection, material=m)
    sol = obj.modifiers.new("thick", "SOLIDIFY")
    sol.thickness = 0.0032
    sol.offset = -1
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=sol.name)

    _bodice_trim(collection, sub_co, vn, ang)
    _bodice_cape(collection, skin_co)
    return obj


# ------------------------------------------------------------------ 3) skirt
# A real 3-layer circular-cut (round, not conical-tube) skirt: each layer's flat pattern is
# close to a full circle, so the hem circumference is ~6-8x the waist circumference and the
# fabric is free to fall into many soft vertical folds rather than stretching taut like a cone.
# Collision uses coarse stand-in capsules/an ellipsoid (legs + hips) instead of the full,
# much higher-poly skin mesh, since the skirt hides the legs completely and this is both
# faster and far more stable to bake. A real Wind + Turbulence force field (not a per-cloth
# "gravity" hack) pushes the fabric sideways along the local sea current, with a weak
# vertical gravity standing in for near-neutral underwater buoyancy.
#   name                 top_r  bot_r  length  mass  tension  bending  colour (L, C, H)
SKIRT_LAYERS = [
    ("gown_skirt_satin",  .150, 1.00,  1.00,   .22,  8.0,     .12,     (.86, .06, 35)),
    ("gown_skirt_mid",    .162, 1.08,  1.05,   .19,  8.0,     .14,     (.88, .05, 350)),
]
SKIRT_OUTER = ("gown_skirt_organza", .175, 1.18, 1.12, .16, 8.0, .16)
SKIRT_NU, SKIRT_NV = 272, 128
SKIRT_FRAME = 80


def _skirt_rest_shape(top_r, bot_r, length, nu, nv, flare=1.15, waist_y=-0.01):
    """a near-circular flat-pattern panel (gentle flare, physics does the real draping) in
    *world* space around the posed waist."""
    waist_w = world_of_rest(WAIST_REST + np.array([0, waist_y, 0]))
    a = np.linspace(0, 2 * np.pi, nu, endpoint=False)
    t = np.linspace(0, 1, nv)
    A, T = np.meshgrid(a, t, indexing="ij")
    r = top_r + (bot_r - top_r) * T ** flare
    local = np.stack([r * np.sin(A), r * np.cos(A) * 0.78, -length * T], -1)
    world = waist_w + local @ pp.PLACE[:3, :3].T
    # closed_u: the radial/angular axis must wrap all the way around (it's a full circle of
    # fabric), or the skirt is left with an open seam showing bare skin/background through it.
    return world.reshape(-1, 3), sl.grid_faces(nu, nv, closed_u=True), T.reshape(-1)


def _make_cloth(obj, pin_levels, nu, nv, mass, struct_k, bend_k):
    """pin_levels: vertical ring indices (0 = waist) to hold fixed. Point layout follows
    sealib.grid_faces: index = i*nv + j (i = radial 0..nu-1, j = vertical 0..nv-1), so a
    ring at level j is the strided set {j, j+nv, j+2nv, ...}, *not* a contiguous range."""
    vg = obj.vertex_groups.new(name="pin")
    for j in pin_levels:
        vg.add([i * nv + j for i in range(nu)], 1.0, "REPLACE")
    cm = obj.modifiers.new("Cloth", "CLOTH")
    s = cm.settings
    s.quality = 5
    s.mass = mass
    s.air_damping = 4.5
    s.tension_stiffness = struct_k
    s.compression_stiffness = struct_k
    s.shear_stiffness = struct_k * 0.6
    s.bending_stiffness = bend_k
    s.tension_damping = s.compression_damping = s.shear_damping = 2.0
    s.bending_damping = 1.0
    s.vertex_group_mass = "pin"
    s.use_sewing_springs = False
    s.gravity = Vector((0.0, 0.0, -2.0))     # she is floating underwater, not standing in air
    s.effector_weights.wind = 1.0
    s.effector_weights.turbulence = 1.0
    cm.collision_settings.distance_min = 0.003
    return cm


def _ellipsoid_mesh(center, rx, ry, rz, rings=10, seg=16):
    u = np.linspace(0, np.pi, rings)
    a = np.linspace(0, 2 * np.pi, seg, endpoint=False)
    U, A = np.meshgrid(u, a, indexing="ij")
    V = np.stack([rx * np.sin(U) * np.cos(A), ry * np.sin(U) * np.sin(A), rz * np.cos(U)], -1).reshape(-1, 3)
    return V + center, sl.grid_faces(rings, seg, closed_v=True)


def _capsule_mesh(a_world, b_world, radius, sides=10):
    a_world, b_world = np.asarray(a_world, float), np.asarray(b_world, float)
    axis = b_world - a_world
    axis /= (np.linalg.norm(axis) + 1e-9)
    tmp = np.array([0.0, 0.0, 1.0]) if abs(axis[2]) < 0.9 else np.array([1.0, 0.0, 0.0])
    s = np.cross(axis, tmp); s /= np.linalg.norm(s)
    u2 = np.cross(axis, s)
    th = np.linspace(0, 2 * np.pi, sides, endpoint=False)
    rim = np.stack([np.cos(th), np.sin(th)], -1) @ np.stack([s, u2])
    verts = np.concatenate([a_world + rim * radius, b_world + rim * radius])
    return verts, sl.grid_faces(2, sides, closed_v=True)


def _add_collision_mesh(collection, name, verts, faces):
    o = mesh_from(name, verts, faces, collection)
    o.hide_render = True
    o.modifiers.new("Collision", "COLLISION")
    o.collision.thickness_outer = 0.006
    o.collision.damping = 0.9
    return o


def _build_skirt_colliders(collection):
    """coarse capsule/ellipsoid stand-ins (two legs + hips) instead of the full skin mesh —
    plenty since the skirt hides the legs entirely, and much faster/more stable to bake."""
    objs = []
    for side in ("L", "R"):
        hip = world_of_rest(pp.REST[f"hip.{side}"])
        ankle = world_of_rest(pp.REST[f"ankle.{side}"])
        v, f = _capsule_mesh(hip, ankle, 0.07)
        objs.append(_add_collision_mesh(collection, f"gown_leg_collider_{side}", v, f))
    hip_mid = (world_of_rest(pp.REST["hip.L"]) + world_of_rest(pp.REST["hip.R"])) / 2
    v, f = _ellipsoid_mesh(hip_mid + np.array([0, 0, 0.02]), 0.17, 0.13, 0.14)
    objs.append(_add_collision_mesh(collection, "gown_hip_collider", v, f))
    return objs


def _new_force_field(collection, name):
    """Object.field is None until a field is actually allocated — there is no plain data
    assignment for that, only the forcefield_toggle operator (verified empirically: it
    needs the object selected+active, but no viewport/area context)."""
    o = bpy.data.objects.new(name, None)
    collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.forcefield_toggle()
    o.select_set(False)
    o.hide_render = True
    return o


def _add_wind(collection, name, direction, strength, noise=0.6, flow=0.6):
    o = _new_force_field(collection, name)
    d = np.asarray(direction, float); d /= np.linalg.norm(d)
    z = np.array([0.0, 0.0, 1.0])
    axis = np.cross(z, d); s = np.linalg.norm(axis)
    if s < 1e-6:
        quat = (1.0, 0.0, 0.0, 0.0) if d[2] > 0 else (0.0, 1.0, 0.0, 0.0)
    else:
        axis /= s
        half = np.arctan2(s, np.dot(z, d)) / 2
        quat = (np.cos(half), *(axis * np.sin(half)))
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = quat
    o.field.type = "WIND"
    o.field.strength = strength
    o.field.noise = noise
    o.field.flow = flow
    return o


def _add_turbulence(collection, name, co_world, strength=2.5, size=0.55):
    o = _new_force_field(collection, name)
    o.location = Vector(co_world)
    o.field.type = "TURBULENCE"
    o.field.strength = strength
    o.field.size = size
    return o


def _bake(scene, start, end):
    scene.frame_start = 1
    scene.frame_set(1)
    for f in range(1, end + 1):
        scene.frame_set(f)


def _settle_to_numpy(obj, depsgraph):
    obj_eval = obj.evaluated_get(depsgraph)
    me = obj_eval.to_mesh()
    co = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get("co", co)
    obj_eval.to_mesh_clear()
    return co.reshape(-1, 3)


def _cache_path(name, frame, nu, nv, mass, struct_k, bend_k, top_r, bot_r, length):
    """keyed on every parameter that changes the sim result, not just name/frame — a stale
    cache from a previous tuning pass must never silently get reused."""
    import hashlib
    sig = f"{nu}.{nv}.{mass}.{struct_k}.{bend_k}.{top_r}.{bot_r}.{length}"
    h = hashlib.sha1(sig.encode()).hexdigest()[:8]
    return os.path.join(CACHE_DIR, f"{name}_f{frame:03d}_{h}.npz")


def build_skirt_layer(collection, name, top_r, bot_r, length, mat, frame,
                       mass, struct_k, bend_k, nu, nv, pin_levels=(0,), is_organza=False):
    cp = _cache_path(name, frame, nu, nv, mass, struct_k, bend_k, top_r, bot_r, length)
    rest, F, t_param = _skirt_rest_shape(top_r, bot_r, length, nu, nv)
    if os.path.exists(cp):
        world = np.load(cp)["co"]
    else:
        obj = mesh_from(name, rest, F, collection, material=mat)
        _make_cloth(obj, pin_levels, nu, nv, mass, struct_k, bend_k)
        scene = bpy.context.scene
        t0 = time.time()
        _bake(scene, 1, frame)
        print(f"[dress] cloth sim {name}: {frame}f in {time.time()-t0:.1f}s", flush=True)
        dg = bpy.context.evaluated_depsgraph_get()
        world = _settle_to_numpy(obj, dg)
        np.savez(cp, co=world)
        bpy.data.objects.remove(obj, do_unlink=True)
    obj2 = mesh_from(name, world, F, collection, attrs={"hem_t": t_param}, material=mat)
    sol = obj2.modifiers.new("thick", "SOLIDIFY")
    sol.thickness = 0.0022 if is_organza else 0.0040
    bpy.context.view_layer.objects.active = obj2
    bpy.ops.object.modifier_apply(modifier=sol.name)
    return obj2


def satin_material(name_suffix, l, c, h):
    m, n = material(f"gown_{name_suffix}")
    tc = n("ShaderNodeTexCoord")
    rough = n.math("ADD", .10, n.math("MULTIPLY", n("ShaderNodeTexNoise", Vector=tc.outputs["Object"], Scale=30).outputs[0], .12))
    b = n("ShaderNodeBsdfPrincipled", Base_Color=ok(l, c, h, f"裾・{name_suffix}"), Roughness=rough)
    n.set(b, "Anisotropic", .4)
    n.set(b, "Sheen Weight", .3)
    n.out(b)
    return m


def organza_skirt_material():
    """ivory -> pale pink, semi-transparent; only the last 10% of the hem (hem_t 0.85-1.0)
    shifts to wisteria, per SPEC's colour note."""
    m, n = material("gown_skirt_organza")
    hem = n.attr("hem_t")
    col = n.ramp(hem, [(.0, ok(.93, .02, 60, "裾外層・象牙")), (.85, ok(.90, .025, 30, "裾外層・淡桃")),
                       (1.0, ok(.80, .07, 310, "裾外層・藤"))], "EASE")
    fr = n("ShaderNodeFresnel", IOR=1.45)
    g = n("ShaderNodeBsdfGlossy", Roughness=.12, Color=col)
    t = n("ShaderNodeBsdfTranslucent", Color=col)
    diff = n("ShaderNodeBsdfDiffuse", Color=col, Roughness=.1)
    mx1 = n.t.nodes.new("ShaderNodeMixShader")
    n.set(mx1, 0, .6); n.link(diff.outputs[0], mx1.inputs[1]); n.link(t.outputs[0], mx1.inputs[2])
    mx2 = n.t.nodes.new("ShaderNodeMixShader")
    n.set(mx2, 0, fr.outputs[0]); n.link(mx1.outputs[0], mx2.inputs[1]); n.link(g.outputs[0], mx2.inputs[2])
    n.out(mx2.outputs[0])
    return m


def build_skirt(collection, frame=SKIRT_FRAME):
    _build_skirt_colliders(collection)
    _add_wind(collection, "gown_current_wind", CURRENT_DIR, strength=4.5, noise=0.5, flow=0.4)
    _add_turbulence(collection, "gown_current_turb", world_of_rest(WAIST_REST), strength=1.0, size=0.55)
    layers = []
    for name, top_r, bot_r, length, mass, struct_k, bend_k, (L, C, H) in SKIRT_LAYERS:
        mat = satin_material(name.replace("gown_", ""), L, C, H)
        layers.append(build_skirt_layer(collection, name, top_r, bot_r, length, mat, frame,
                                         mass, struct_k, bend_k, SKIRT_NU, SKIRT_NV, pin_levels=(0, 1)))
    name, top_r, bot_r, length, mass, struct_k, bend_k = SKIRT_OUTER
    mat = organza_skirt_material()
    layers.append(build_skirt_layer(collection, name, top_r, bot_r, length, mat, frame,
                                     mass, struct_k, bend_k, SKIRT_NU, SKIRT_NV, pin_levels=(0, 1), is_organza=True))
    return layers


# ------------------------------------------------------------------ public entry point
def build(collection, lod="final", frame=SKIRT_FRAME):
    t0 = time.time()
    skin, co, F, w = build_skin(collection)
    build_bodice(collection, co, F)
    build_skirt(collection, frame=frame)
    pj.build(collection)
    print(f"[dress] build() done in {time.time() - t0:.1f}s", flush=True)
    return skin


if __name__ == "__main__":
    a = sl.args()
    tag = a[0] if a else sl.next_version("gown", ext="").split("_v")[-1]
    sl.reset()
    sl.setup_cycles(640, 480, 32, look="AgX - Medium High Contrast")
    import env
    ec = sl.coll("env")
    env.build(ec, cau_contrast=.7)
    c = sl.coll("princess")
    build(c, lod="preview")
    import shots
    shot = shots.SHOTS["clam"]
    bpy.context.scene.camera = shots.camera(shot, "clam")
    shots.lights(shot)
    sl.save_blend(sl.next_version("princess_dress"))
    sl.render(os.path.join(sl.RENDERS, "dev", f"princess_dress_{tag}_clam.png"))

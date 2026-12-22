"""princess_hair.py — the princess's hair (Blender 5.1.2 / Cycles).

    import princess_hair as ph_hair
    ph_hair.build(collection, head_M=None, lod="final", frame=0)

A long, richly wavy, strawberry-blonde head of hair built as real Curves objects
(Principled Hair BSDF, THICK round strands via sealib.setup_cycles). Guide locks are placed
on the actual scalp surface of the deformed head (princess_face.deform output, read-only:
princess_face.py / princess_head.py belong to the lead), then relaxed by
princess_hair_sim.relax() under the shared water current + turbulence, with inextensible
(PBD) length and collision constraints against the face, the princess's own skull, and the
shoulders/chest (the last two borrowed from princess_pose.py's fixed pose, reduced to simple
spheres in the head's own rest frame via HEAD_M^-1). Per-hair detail (clump offsets, frizz,
flyaways) is only ever *interpolated* from the simulated guides -- never simulated per hair,
which is how 60k strands stay affordable.

CLI: scripts/bl.sh scripts/princess_hair.py [tag] [lod]   -> scene/assets/princess_hair_vNN.blend
"""
import os
import numpy as np
import bpy
from mathutils import Vector, Matrix

from sealib import ok, NT, material, args, reset, setup_cycles, coll, camera, render, save_blend, next_version, CACHE, SCENE, dump_palette, light, mesh_from, set_attr
import princess_face as pf
import princess_head as ph
import princess_hair_scalp as hs
import princess_hair_sim as sim
import env

try:
    import princess_pose as pp
    HEAD_M_BONE = pp.HEAD_M             # rest -> princess-local, rigid, head-only (gown's own frame)
    PLACE_DEFAULT = pp.PLACE            # princess-local -> world
except Exception:
    pp = None
    HEAD_M_BONE = np.eye(4)
    PLACE_DEFAULT = np.eye(4)

FULL_HEAD_M_DEFAULT = PLACE_DEFAULT @ HEAD_M_BONE   # rest -> world (what build()'s head_M means, per SPEC)

RNG_SEED = 20261222
N_PTS = 18                                  # control points per guide (braids use more, see below)
FACE_C = np.array([0.0, -0.100, 1.493])     # rest-space exclusion bowl: nose/cheeks/mouth/brow
FACE_R = np.array([0.082, 0.095, 0.108])

LOD = dict(
    final=dict(n_main=560, n_fuzz=150, children_main=52000, children_fuzz=3000, children_braid=5000, braid_substrands=3),
    preview=dict(n_main=160, n_fuzz=40, children_main=5200, children_fuzz=500, children_braid=700, braid_substrands=3),
)


# ------------------------------------------------------------------ 0) head-local collision proxies
def _inv_rigid(M):
    R, t = M[:3, :3], M[:3, 3]
    Ri = R.T
    out = np.eye(4)
    out[:3, :3] = Ri
    out[:3, 3] = -Ri @ t
    return out


def _collision_closures():
    """shoulders/chest/neck, expressed in the SAME rest/head-local frame as the scalp, by
    posing their rest-space joints with princess_pose and pulling the result back through
    (gown's own) HEAD_M^-1 -- the *head-rigid-only* transform, never the full world placement
    that build()'s `head_M` argument carries (that one already includes PLACE and would put
    the proxies a body-length away)."""
    fns = []
    if pp is not None:
        names = ["shoulder.L", "shoulder.R", "clavicle.L", "clavicle.R", "upperchest", "chest", "neck"]
        pts_rest = np.array([pp.REST[n] for n in names])
        posed = pp.pose_points(pts_rest)
        Mi = _inv_rigid(HEAD_M_BONE)
        local = (Mi[:3, :3] @ posed.T).T + Mi[:3, 3]
        radii = dict(**{"shoulder.L": .082, "shoulder.R": .082, "clavicle.L": .060, "clavicle.R": .060,
                        "upperchest": .105, "chest": .100, "neck": .052})
        for n, c in zip(names, local):
            r = radii[n]
            fns.append(lambda X, c=c.copy(), r=r: sim.sphere_push(X, c, r, margin=.012, strength=.9))
    fns.append(lambda X: sim.ellipsoid_push(X, FACE_C, FACE_R, margin=.01, strength=.85))
    return fns


def _flow_dir_local(head_M_full, world_dir=(-0.80, 0.35, 0.35)):
    """world current direction -> rest space (direction only, no translation). `head_M_full`
    IS the full rest->world rotation (build()'s `head_M` argument, normally PLACE @ HEAD_M)."""
    return head_M_full[:3, :3].T @ np.asarray(world_dir, float)


# ------------------------------------------------------------------ 1) scalp raycast
def _scalp_surface():
    d = np.load(os.path.join(CACHE, "body_L2.npz"))
    co = pf.deform(d["co"])
    F = d["F"]
    k = co[F].mean(1)
    sel = F[k[:, 2] > 1.25]
    return co, sel, ph.surface(co, sel)


def _cast(tree, theta, phi, origin=hs.HEAD_C, far=0.6):
    """ray from inside the skull outward through (theta,phi) -> (hit point, hit normal) or None."""
    out = []
    for th, ph_ in zip(theta, phi):
        d = hs.direction(np.array([th]), np.array([ph_]))[0]
        hit, nrm, idx, dist = tree.ray_cast(Vector(origin), Vector(d), far)
        out.append((np.array(hit), np.array(nrm)) if hit is not None else None)
    return out


def _raycast_many(tree, theta, phi, origin=hs.HEAD_C, far=0.6):
    pts = np.full((len(theta), 3), np.nan)
    nrm = np.full((len(theta), 3), np.nan)
    ok_mask = np.zeros(len(theta), bool)
    for i, (th, ph_) in enumerate(zip(theta, phi)):
        d = hs.direction(np.array([th]), np.array([ph_]))[0]
        hit, n, idx, dist = tree.ray_cast(Vector(origin), Vector(d), far)
        if hit is not None:
            pts[i] = hit
            nrm[i] = n
            ok_mask[i] = True
    return pts, nrm, ok_mask


# ------------------------------------------------------------------ 2) guides (main scalp + fuzz + braids)
def _build_main_guides(tree, n_target, head_M, collide, rng):
    T, P, dens = hs.sample_roots(n_target, seed=7)
    roots, normals, m = _raycast_many(tree, T, P)
    T, P, dens, roots, normals = T[m], P[m], dens[m], roots[m], normals[m]
    bp = hs.bundle_params(T, P, rng)
    sweep_dir, sweep_w = hs.sweep_field(T, P)
    down = np.tile(np.array([0.0, 0.0, -1.0]), (len(T), 1))
    fall_dir = sim.unit(down * (1 - sweep_w[:, None]) + sweep_dir * sweep_w[:, None])
    X0, t0 = sim.build_initial(roots, normals, bp["length"], bp["wave_amp"], bp["wave_freq"],
                                bp["wave_phase"], bp["twist"], bp["curl_sign"], bp["bend_out"], n_pts=N_PTS,
                                fall_dir=fall_dir)
    Xr = sim.relax(X0, roots, t0, flow_dir=_flow_dir_local(head_M), collide=collide,
                    head_c=hs.HEAD_C, head_root_dist=np.linalg.norm(roots - hs.HEAD_C, axis=1), seed=11)
    return dict(X=Xr, X0=X0, theta=T, phi=P, density=dens, **bp)


def _build_fuzz_guides(tree, n_target, rng):
    """short, stiff vellus hairs right at / just past the hairline: no relaxation, they are
    too short and too close to the skin for the current to move them visibly."""
    T, P, dens = hs.sample_fuzz(n_target, seed=71)
    roots, normals, m = _raycast_many(tree, T, P)
    T, P, dens, roots, normals = T[m], P[m], dens[m], roots[m], normals[m]
    n = len(roots)
    length = rng.uniform(0.012, 0.045, n)
    wave_amp = rng.uniform(0.03, 0.09, n)
    wave_freq = rng.uniform(1.0, 2.2, n)
    wave_phase = rng.uniform(0, 2 * np.pi, n)
    twist = rng.uniform(-0.6, 0.6, n)
    curl_sign = np.where(rng.uniform(0, 1, n) < .5, 1.0, -1.0)
    bend_out = np.full(n, 0.65)
    X0, _ = sim.build_initial(roots, normals, length, wave_amp, wave_freq, wave_phase, twist, curl_sign, bend_out, n_pts=6)
    return dict(X=X0, theta=T, phi=P, density=dens, length=length)


def _braid_core(tree, phi0, head_M, collide, rng, seed):
    """one side's twist: a single relaxed guide from just-behind-the-temple down to the nape,
    thicker & stiffer than an ordinary lock so the twisted sub-strands read as one braid."""
    theta0 = np.array([83.0])
    pts, nrm, m = _raycast_many(tree, theta0, np.array([phi0]))
    root, normal = pts[0], nrm[0]
    length = np.array([0.62])
    X0, t0 = sim.build_initial(root[None], normal[None], length, np.array([0.012]), np.array([1.4]),
                                np.array([0.0]), np.array([0.3 * np.sign(phi0)]), np.array([1.0]),
                                np.array([0.55]), n_pts=22)
    Xr = sim.relax(X0, root[None], t0, flow_dir=_flow_dir_local(head_M), collide=collide,
                    head_c=hs.HEAD_C, head_root_dist=np.linalg.norm(root[None] - hs.HEAD_C, axis=1),
                    bend_w=0.30, root_stiff=(0.10, 0.30), seed=seed)
    return Xr[0]


def _resample_polyline(P, n_out):
    seg = np.linalg.norm(np.diff(P, axis=0), axis=1)
    s = np.concatenate([[0], np.cumsum(seg)])
    u = np.linspace(0, s[-1], n_out)
    out = np.stack([np.interp(u, s, P[:, k]) for k in range(3)], -1)
    return out


def _braid_strands(core, n_sub=3, radius=0.009, turns=5.0, n_out=40):
    """twist n_sub thin ropes helically around the (already posed-for-drape) core path."""
    P = _resample_polyline(core, n_out)
    tang = np.gradient(P, axis=0)
    tang /= np.linalg.norm(tang, axis=1, keepdims=True) + 1e-12
    ref = np.array([0.0, 1.0, 0.0]) if abs(tang[0, 2]) < 0.9 else np.array([1.0, 0.0, 0.0])
    u = np.cross(ref, tang)
    u /= np.linalg.norm(u, axis=1, keepdims=True) + 1e-12
    v = np.cross(tang, u)
    s = np.linspace(0, 1, n_out)
    tight = np.clip(1.4 - 1.1 * s, 0.45, 1.4)        # the twist relaxes a little toward the tip
    out = []
    for k in range(n_sub):
        ang = 2 * np.pi * (turns * s + k / n_sub)
        off = radius * tight[:, None] * (np.cos(ang)[:, None] * u + np.sin(ang)[:, None] * v)
        out.append(P + off)
    return out, P


# ------------------------------------------------------------------ 3) guides -> many children (vectorised)
def _children_for_guides(guides, n_children, rng, clump_jitter=0.025, flyaway_frac=0.035,
                          flyaway_jitter=0.045, radius=(0.00005, 0.00009), tip_thin=0.30):
    """each child is: nearest guide + a small lateral offset that grows toward the tip (frizz),
    a small fraction of children get a much larger, erratic ("flyaway") offset instead."""
    X = guides["X"]
    G, n, _ = X.shape
    if G == 0 or n_children <= 0:
        return np.zeros((0, n, 3)), np.zeros((0, n)), np.zeros(0), np.zeros(0, int)
    owner = rng.integers(0, G, n_children)
    s = np.linspace(0, 1, n)
    tang = np.gradient(X[owner], axis=1)
    tang /= np.linalg.norm(tang, axis=-1, keepdims=True) + 1e-12
    ref = np.tile(np.array([0.0, 1.0, 0.0]), (n_children, 1))
    flat = np.abs(tang[:, 0, 2]) >= 0.9
    ref[flat] = np.array([1.0, 0.0, 0.0])
    u = np.cross(ref[:, None, :], tang)
    u /= np.linalg.norm(u, axis=-1, keepdims=True) + 1e-12
    v = np.cross(tang, u)
    fly = rng.uniform(0, 1, n_children) < flyaway_frac
    amp = np.where(fly, flyaway_jitter, clump_jitter)
    base_ang = rng.uniform(0, 2 * np.pi, n_children)
    grow = 0.20 + 0.90 * (s[None, :] ** 1.4)
    wob = rng.uniform(0.7, 1.4, n_children)[:, None] * s[None, :] * 2.2
    ang = base_ang[:, None] + wob
    off = (amp[:, None] * grow)[..., None] * (np.cos(ang)[..., None] * u + np.sin(ang)[..., None] * v)
    pos = X[owner] + off
    r0, r1 = radius
    thin = 1.0 - tip_thin * s[None, :]
    rad = (r0 + (r1 - r0) * rng.uniform(0, 1, n_children)[:, None]) * thin
    rad = np.where(fly[:, None], rad * 0.55, rad)
    tint = rng.uniform(0, 1, n_children)
    return pos.astype(np.float32), rad.astype(np.float32), tint.astype(np.float32), owner


# ------------------------------------------------------------------ 4) materials
def hair_material(name, root_lch, tip_lch, rough=0.26, var=0.11):
    m, n = material(name)
    h = n("ShaderNodeBsdfHairPrincipled")
    h.parametrization = "COLOR"
    hi = n("ShaderNodeHairInfo")
    grad = n.mix(hi.outputs["Intercept"], ok(*root_lch, "髪・根元"), ok(*tip_lch, "髪・毛先"))
    light = n.mix(hi.outputs["Intercept"], ok(min(root_lch[0] + var, .97), root_lch[1] * .9, root_lch[2] + 3),
                  ok(min(tip_lch[0] + var, .97), tip_lch[1] * .9, tip_lch[2] + 4))
    col = n.mix(hi.outputs["Random"], grad, light)
    n.set(h, "Color", col)
    n.set(h, "Roughness", rough)
    n.set(h, "Radial Roughness", .55)
    n.set(h, "Coat", .15)
    n.set(h, "IOR", 1.55)
    n.out(h)
    return m


def fuzz_material(name, root_lch, tip_lch):
    return hair_material(name, root_lch, tip_lch, rough=0.40, var=0.05)


def pearl_bead_material():
    m, n = material("hair_pearl_bead")
    geo = n("ShaderNodeTexCoord").outputs["Object"]
    v = n("ShaderNodeTexNoise", Vector=geo, Scale=40.0, Detail=3.0).outputs[0]
    col = n.mix(n.maprange(v, .4, .6, 0, .18), ok(.91, .02, 75, "髪飾り・真珠"), ok(.85, .05, 20))
    p = n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=.14)
    n.set(p, "Coat Weight", .6)
    n.set(p, "Coat Roughness", .08)
    n.set(p, "Subsurface Weight", .5)
    n.set(p, "Subsurface Radius", (1.0, .9, .7))
    n.set(p, "Subsurface Scale", .004)
    n.out(p.outputs[0])
    return m


# ------------------------------------------------------------------ 5) curve object assembly
def _make_curves(name, pos, rad, tint, collection, mat):
    cu = bpy.data.hair_curves.new(name)
    G, n, _ = pos.shape
    cu.add_curves([n] * G)
    cu.attributes["position"].data.foreach_set("vector", pos.reshape(-1, 3).ravel())
    ra = cu.attributes.get("radius") or cu.attributes.new("radius", "FLOAT", "POINT")
    ra.data.foreach_set("value", rad.reshape(-1))
    o = bpy.data.objects.new(name, cu)
    collection.objects.link(o)
    cu.materials.append(mat)
    return o


def _pearl_mesh():
    import bmesh
    me = bpy.data.meshes.get("hair_pearl_proto")
    if me is None:
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=14, v_segments=10, radius=1.0)
        me = bpy.data.meshes.new("hair_pearl_proto")
        bm.to_mesh(me)
        bm.free()
    return me


def _place_pearls(path, collection, n_pearls, r=0.0048, mat=None, rng=None):
    rng = rng or np.random.default_rng(3)
    me = _pearl_mesh()
    s = np.linspace(0.12, 0.92, n_pearls)
    P = _resample_polyline(path, 200)
    idx = (s * (len(P) - 1)).astype(int)
    objs = []
    for k, i in enumerate(idx):
        o = bpy.data.objects.new(f"hair_pearl_{id(path)}_{k}", me)
        collection.objects.link(o)
        rr = r * rng.uniform(0.85, 1.15)
        o.scale = (rr, rr, rr)
        o.location = Vector(P[i])
        o.rotation_euler = rng.uniform(0, 2 * np.pi, 3)
        if mat:
            o.data.materials.append(mat) if len(o.data.materials) == 0 else None
        objs.append(o)
    return objs


# ------------------------------------------------------------------ 6) time drift for frame>0 (cheap, on children)
def _time_sway(pos, owner_depth, frame, head_M, fps=24.0, amp=0.028, speed=0.55):
    if frame == 0:
        return pos
    t = frame / fps
    flow = _flow_dir_local(head_M)
    flow = flow / (np.linalg.norm(flow) + 1e-12)
    perp = np.cross(flow, np.array([0.0, 0.0, 1.0]))
    perp = perp / (np.linalg.norm(perp) + 1e-12)
    phase = (pos[:, :, 0] * 3.1 + pos[:, :, 2] * 2.3)
    sway = np.sin(speed * 2 * np.pi * t + phase) * amp * owner_depth[None, :] ** 1.3
    return pos + sway[..., None] * perp[None, None, :]


# ------------------------------------------------------------------ 7) public build()
def build(collection=None, head_M=None, lod="final", frame=0, seed=RNG_SEED):
    """head_M: rest -> WORLD 4x4 (normally princess_pose.PLACE @ princess_pose.HEAD_M; identity
    if princess_pose is unavailable). All hair geometry is computed in rest space and then
    carried into place by parenting it under a single empty set to this matrix -- never baked
    point-by-point -- so the data stays reusable regardless of where the head ends up."""
    head_M = FULL_HEAD_M_DEFAULT if head_M is None else np.asarray(head_M, float)
    cfg = LOD[lod]
    c = collection or coll("hair")
    rng = np.random.default_rng(seed)
    cache_path = os.path.join(CACHE, "hair", f"guides_{lod}.npz")
    os.makedirs(os.path.dirname(cache_path), exist_ok=True)

    co, selF, tree = _scalp_surface()
    collide = _collision_closures()

    cached_ok = False
    if os.path.exists(cache_path):
        d = np.load(cache_path)
        if "head_M" in d and np.allclose(d["head_M"], head_M, atol=1e-6):
            main = dict(X=d["main_X"], theta=d["main_theta"], phi=d["main_phi"], density=d["main_density"],
                        length=d["main_length"], flyaway=d["main_flyaway"], temple_frame=d["main_temple"])
            fuzz = dict(X=d["fuzz_X"], theta=d["fuzz_theta"], phi=d["fuzz_phi"], density=d["fuzz_density"])
            braidL, braidR = d["braidL"], d["braidR"]
            cached_ok = True
    if not cached_ok:
        main = _build_main_guides(tree, cfg["n_main"], head_M, collide, rng)
        fuzz = _build_fuzz_guides(tree, cfg["n_fuzz"], rng)
        phiL, phiR = hs.braid_seed_phi()
        braidL = _braid_core(tree, phiL, head_M, collide, rng, seed=301)
        braidR = _braid_core(tree, phiR, head_M, collide, rng, seed=302)
        np.savez(cache_path, head_M=head_M, main_X=main["X"], main_theta=main["theta"], main_phi=main["phi"],
                 main_density=main["density"], main_length=main["length"], main_flyaway=main["flyaway"],
                 main_temple=main["temple_frame"], fuzz_X=fuzz["X"], fuzz_theta=fuzz["theta"],
                 fuzz_phi=fuzz["phi"], fuzz_density=fuzz["density"], braidL=braidL, braidR=braidR)

    # -------- a single rigid carrier for the whole head of hair: rest -> world
    rig = bpy.data.objects.new("hair_rig", None)
    c.objects.link(rig)
    rig.matrix_world = Matrix(head_M.tolist())

    def _parent(o):
        o.parent = rig
        return o

    # -------- materials
    root_lch, tip_lch = ph.HAIR_L["root"], ph.HAIR_L["tip"]
    mat_main = hair_material("princess_hair", root_lch, tip_lch)
    mat_fuzz = fuzz_material("princess_hair_fuzz", root_lch, tip_lch)
    mat_pearl = pearl_bead_material()

    # -------- main loose hair
    pos, rad, tint, owner = _children_for_guides(main, cfg["children_main"], rng)
    owner_depth = np.linspace(0, 1, N_PTS)
    pos = _time_sway(pos, owner_depth, frame, head_M)
    _parent(_make_curves("princess_hair_main", pos, rad, tint, c, mat_main))

    # -------- fuzz / vellus
    posf, radf, tintf, ownerf = _children_for_guides(fuzz, cfg["children_fuzz"], rng,
                                                      clump_jitter=0.004, flyaway_frac=0.12,
                                                      flyaway_jitter=0.010, radius=(0.00003, 0.00006), tip_thin=0.5)
    if len(posf):
        depthf = np.linspace(0, 1, posf.shape[1])
        posf = _time_sway(posf, depthf, frame, head_M, amp=0.006)
        _parent(_make_curves("princess_hair_fuzz", posf, radf, tintf, c, mat_fuzz))

    # -------- two side twists + pearls
    for side, core in (("L", braidL), ("R", braidR)):
        sub, resampled = _braid_strands(core, n_sub=cfg["braid_substrands"])
        guide_fake = dict(X=np.stack(sub, 0))
        n_each = max(1, cfg["children_braid"] // (cfg["braid_substrands"] * 2))
        pos_b, rad_b, tint_b, _ = _children_for_guides(guide_fake, n_each * cfg["braid_substrands"], rng,
                                                        clump_jitter=0.0028, flyaway_frac=0.015,
                                                        flyaway_jitter=0.012)
        if len(pos_b):
            _parent(_make_curves(f"princess_hair_braid_{side}", pos_b, rad_b, tint_b, c, mat_main))
        for pearl in _place_pearls(resampled, c, n_pearls=6, mat=mat_pearl, rng=rng):
            _parent(pearl)

    return dict(main=main, fuzz=fuzz, braidL=braidL, braidR=braidR, collection=c, rig=rig,
                n_strands=cfg["children_main"] + cfg["children_fuzz"] + cfg["children_braid"])


# ------------------------------------------------------------------ 8) CLI: build on the lead's head rig, light, shoot
def _assemble_head_with_hair(lod, frame):
    d = np.load(os.path.join(CACHE, "body_L2.npz"))
    co = pf.deform(d["co"])
    F = d["F"]
    k = co[F].mean(1)
    F = F[k[:, 2] > 1.1]
    C = coll("princess")
    o = mesh_from("princess_skin", co, F, C)
    at = ph.skin_attributes(co)
    at["rest"] = co
    for q, v in at.items():
        set_attr(o.data, q, v)
    o.data.materials.append(ph.skin_material())
    ph.build_eyes(C, gaze=(14, -5))
    ph.build_brows(co, F, C)
    ph.build_lashes(co, C)
    ph.build_tearline(co, C)
    build(C, head_M=np.eye(4), lod=lod, frame=frame)
    return C


def main():
    a = args()
    tag = a[0] if len(a) > 0 else "dev"
    lod = a[1] if len(a) > 1 else "final"
    reset()
    setup_cycles(960, 540, 48)
    env.build(cau_contrast=.5)
    C = _assemble_head_with_hair(lod, frame=0)
    R = bpy.data.objects.new("P", None)
    C.objects.link(R)
    for ob in list(C.objects):
        if ob is not R and ob.parent is None:
            ob.parent = R
    import math as _m
    R.rotation_euler = (0, 0, _m.radians(60))
    R.location = (-.2, 1.2, .1)
    bpy.context.view_layer.update()
    light("pearl", "POINT", (1.0, .9, 1.15), None, 10, ok(.95, .05, 70), .22)
    head_world = R.matrix_world @ Vector((0, -.07, 1.515))
    shots = {
        "face34": (38, 6, 1.25, head_world, 90),
        "mid": (25, 5, 2.6, head_world, 40),
        "back": (175, 10, 1.6, head_world, 60),
        "side": (92, 4, 1.5, head_world, 60),
    }
    s = bpy.context.scene
    for name, (az, el, dist, target, lens) in shots.items():
        A, E = _m.radians(60 + az), _m.radians(el)
        camloc = Vector(target) + Vector((_m.sin(A) * _m.cos(E), -_m.cos(A) * _m.cos(E), _m.sin(E))) * dist
        s.camera = camera(name, camloc, target, lens)
        render(os.path.join("renders", "dev", f"hair_{tag}_{name}.png"))
    out = next_version("princess_hair", ".blend", os.path.join(SCENE, "assets"))
    save_blend(out)
    dump_palette("hair")


if __name__ == "__main__":
    main()

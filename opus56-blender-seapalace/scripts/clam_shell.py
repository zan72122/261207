"""clam_shell — the two valves of the giant pearl oyster (Tridacna x Pecten hybrid silhouette).

Everything here works in a *local hinge frame*: origin = the point the two valves hinge
from (the umbo region), local +Y = "forward" (hinge -> free margin / the mouth), local +X
= "right" (across the fan width), local Z = the valve's own bulge (dome) direction. Every
clam part (both valves, the ligament, the mantle, the pearl, the small shells on the
pedestal) is built directly in this one shared local frame; `clam.py` then parents the
whole collection to a single rig Empty whose matrix_world does the one-time placement into
the world (translation + the opening-direction/tilt rotation). That keeps every piece's
"Object" texture coordinate meaningful for the procedural shaders, and means geometry code
here never has to think about the world at all.

Shape recipe (see notes/clam.md for the reference photos behind each choice):
  - plan-view fan outline R(theta) tapers unevenly left/right (Tridacna asymmetry), with a
    low-frequency wobble so it is never a clean round fan.
  - K deep radial ribs (Tridacna) growing from nothing at the hinge to their full amplitude
    at the margin -- the same rib term also perturbs the plan radius, so the free margin
    truly zigzags in 3D (matches the fluted edge in reference/web/pearl/Tridacna_gigas_*).
  - a handful of coarse growth-lamella "shelves" (concentric, jittered) riding on top of the
    ribs -- real geometry, not a bump map, because this is the hero close-up prop.
  - fine straight sub-ribs (Pecten) and surface grain are left to clam_materials (bump) --
    putting 400 fine ribs into the mesh would blow the poly budget for no visible gain at
    the confirm-camera distances.
  - true wall thickness + a layered rim edge come from a Solidify modifier with
    material_offset / material_offset_rim, applied immediately (so geometry stays real and
    the intrinsic poly count is honest).
"""
import math
import numpy as np
import bpy
import sealib as sl
from sealib import ok, material

RNG_SEED = 20261222

# ------------------------------------------------------------------ shape parameters
# theta in radians, measured from the forward (+Y) axis; s in [0,1], 0 = hinge, 1 = margin.
LOWER = dict(
    a_left=math.radians(70), a_right=math.radians(62),      # asymmetric wing half-angles
    r0=1.33, taper=1.65, wobble=0.07,                        # plan outline
    k_rib=8, rib_phase=0.35, rib_amp=0.145, rib_edge_frac=0.26,
    dome=0.62, convex=-1.0,                                   # bulges downward (the bowl)
    lam_n=11, lam_amp=0.016,
    umbo_h=0.085, umbo_theta=math.radians(-6), umbo_s=0.035, umbo_w=0.055,
    thickness_hinge=0.052, thickness_rim=0.011,
    seed=RNG_SEED,
)
UPPER = dict(
    a_left=math.radians(68), a_right=math.radians(63),
    r0=1.29, taper=1.70, wobble=0.065,
    k_rib=8, rib_phase=0.35, rib_amp=0.105, rib_edge_frac=0.20,
    dome=0.40, convex=1.0,                                    # bulges upward (the lid)
    lam_n=10, lam_amp=0.013,
    umbo_h=0.07, umbo_theta=math.radians(-6), umbo_s=0.035, umbo_w=0.055,
    thickness_hinge=0.044, thickness_rim=0.009,
    seed=RNG_SEED + 7,
)


def _theta_noise(theta, seed, scale=1.6, amp=1.0):
    p = np.stack([np.cos(theta) * scale, np.sin(theta) * scale, np.zeros_like(theta)], -1)
    return amp * sl.fbm(p, 3, seed=seed)


def plan_radius(theta, p):
    """max radius (s=1 outline) at angle theta -- the fan silhouette, before rib wobble."""
    a = np.where(theta >= 0, p["a_right"], p["a_left"])
    t = np.clip(np.abs(theta) / a, 0, 1.15)
    base = 1.0 - p["taper"] * 0.30 * t ** 1.6
    base = np.maximum(base, 0.18)
    wob = _theta_noise(theta, p["seed"] + 3, scale=1.3, amp=p["wobble"])
    return p["r0"] * (base + wob)


def rib_term(theta, s, p):
    """shared rib function (used for both the plan-outline wobble and the height corrugation)."""
    jitter = _theta_noise(theta, p["seed"] + 11, scale=2.4, amp=0.22)
    growth = np.clip(s, 0, 1) ** 1.25
    return growth * np.cos(p["k_rib"] * theta + p["rib_phase"] + jitter)


def growth_lamellae(theta, s, p):
    jitter = _theta_noise(theta, p["seed"] + 23, scale=3.1, amp=0.5)
    ph = s * p["lam_n"] - 0.5 * jitter
    frac = ph - np.floor(ph)
    ridge = frac ** 3 - 0.42
    fade = np.clip(s * 3.0, 0, 1) * np.clip((1.02 - s) * 2.2, 0, 1)
    return p["lam_amp"] * ridge * fade


def umbo_bump(theta, s, p):
    dt = (theta - p["umbo_theta"]) / p["umbo_w"]
    ds = (s - p["umbo_s"]) / (p["umbo_s"] * 1.3 + 1e-6)
    return p["umbo_h"] * np.exp(-(dt ** 2 + ds ** 2))


def valve_point(theta, s, p):
    """local (x, y, z) for the OUTER surface at (theta, s). All args/outputs broadcast."""
    rib = rib_term(theta, s, p)
    r = plan_radius(theta, p) * (s + p["rib_edge_frac"] * s ** 2 * rib * 0.35)
    r = np.maximum(r, 0.0)
    x = r * np.sin(theta)
    y = r * np.cos(theta)
    bulge = p["dome"] * (s * (2 - s)) * 0.5
    z = p["convex"] * (bulge + p["rib_amp"] * (s ** 1.2) * rib + growth_lamellae(theta, s, p) + umbo_bump(theta, s, p))
    return x, y, z


def thickness_at(s, p):
    return p["thickness_hinge"] + (p["thickness_rim"] - p["thickness_hinge"]) * np.clip(s, 0, 1) ** 0.8


def _solidify_apply(obj, thickness_mean, vg_name, weights):
    me = obj.data
    vg = obj.vertex_groups.new(name=vg_name)
    for i, w in enumerate(weights):
        vg.add([i], float(w), "REPLACE")
    md = obj.modifiers.new("solidify", "SOLIDIFY")
    md.thickness = thickness_mean
    md.offset = -1.0
    md.thickness_vertex_group = 0.0
    md.vertex_group = vg_name
    md.use_quality_normals = True
    md.material_offset = 1
    md.material_offset_rim = 2
    md.use_rim = True
    md.use_rim_only = False
    ctx = bpy.context.copy()
    ctx["object"] = obj
    with bpy.context.temp_override(**ctx):
        bpy.ops.object.modifier_apply(modifier=md.name)
    obj.vertex_groups.remove(vg)


def _rotate_open(Y, Z, open_deg):
    """rigid rotation of the (Y, Z) pair about the local X (hinge) axis -- this is literally
    how the upper valve swings open."""
    a = math.radians(open_deg)
    ca, sa = math.cos(a), math.sin(a)
    return Y * ca - Z * sa, Y * sa + Z * ca


def build_valve(name, p, open_deg=0.0, nu=170, nv=100, flip=False, collection=None, mats=None):
    """local-frame valve object, solidified with real thickness and a layered rim material."""
    a_l, a_r = -p["a_left"] * 1.02, p["a_right"] * 1.02
    theta = np.linspace(a_l, a_r, nu)
    s = np.linspace(0.0, 1.0, nv)
    TH, S = np.meshgrid(theta, s, indexing="ij")
    X, Y, Z = valve_point(TH, S, p)
    if open_deg:
        Y, Z = _rotate_open(Y, Z, open_deg)
    V = np.stack([X, Y, Z], -1).reshape(-1, 3)
    F = sl.grid_faces(nu, nv)
    if flip:
        F = F[:, ::-1]
    thick = thickness_at(S, p).reshape(-1)
    # relative thickness weight 0..1 feeding the vertex group (actual mm comes from md.thickness
    # below; here we only need the hinge->rim falloff shape, so normalise to the hinge value).
    w = thick / thick.max()
    lam = (S.reshape(-1) * p["lam_n"])
    o = sl.mesh_from(name, V, F, collection, attrs={"clam_s": S.reshape(-1).astype(np.float32),
                                                     "clam_lam": lam.astype(np.float32)})
    for m in (mats or []):
        o.data.materials.append(m)
    _solidify_apply(o, thick.max(), name + "_vg", w)
    return o


def hinge_ligament(collection=None, material_=None, width=0.46, n=14):
    """a short fibrous pad bridging the two hinge lines, right at the local origin --
    true geometry, not a texture trick."""
    a = np.linspace(-1, 1, n) * width * 0.5
    path = np.stack([a, np.full(n, 0.012), np.full(n, 0.004)], -1)
    radius = 0.026 + 0.006 * np.cos(a * 7.0)
    V, F = sl.tube(path, radius, sides=10, cap=True)
    return sl.mesh_from("clam_hinge_ligament", V, F, collection, material=material_)

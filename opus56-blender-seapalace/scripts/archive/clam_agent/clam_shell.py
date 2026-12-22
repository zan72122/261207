"""clam_shell — the two valves of the giant pearl oyster: a symmetric "Botticelli Venus
shell" fan (per the coordinator's 2026-12-22 review -- a clean bilateral scallop fan, not
an irregular Tridacna lump).

Everything here works in a *local hinge frame*: origin = the hinge/umbo point, local +Y =
"forward" (hinge -> free margin / the mouth), local +X = "right" (across the fan width),
local Z = the valve's own bulge (dome) direction. Every clam part (both valves, the ligament,
the mantle, the pearl, the small shells on the pedestal) is built directly in this one shared
local frame; `clam.py` then parents the whole collection to a single rig Empty whose
matrix_world does the one-time placement into the world. That keeps every piece's "Object"
texture coordinate meaningful for the procedural shaders, and means geometry code here never
has to think about the world at all.

Shape recipe:
  - the plan-view outline is a clean circular sector (half-angle 38 deg, radius 2.2 m hinge
    to margin) with the last few percent tapered so the two wing-tip corners are rounded, not
    knife points -- that alone gives the Botticelli symmetric-fan silhouette: width 2.6 m,
    hinge-to-rim 2.2 m.
  - 12 thick ribs radiate from the hinge, round (cosine) cross-section, amplitude growing
    from 0 at the hinge to 7 cm at the rim -- the SAME rib term also perturbs the plan
    radius, so the free margin truly ripples in 3D and the upper/lower rims interlock
    (both valves share the same rib phase).
  - the whole valve is a deep bowl (0.73 m deep at the rim, ~28% of the 2.6 m width),
    not a flat fan -- this is what makes it read as a solid shell rather than a sheet.
  - a few coarse growth-lamella "shelves" (concentric, very subtle) ride on top -- real
    geometry, not a bump map, because this is the hero close-up prop. Fine straight
    sub-ribs and surface grain are left to clam_materials (bump).
  - true wall thickness (8.5 cm at the hinge tapering to 3.2 cm at the rim) + a layered rim
    edge come from a Solidify modifier with material_offset / material_offset_rim, applied
    immediately so geometry stays real and the intrinsic poly count is honest.
"""
import math
import numpy as np
import bpy
import sealib as sl
from sealib import ok, material

RNG_SEED = 20261222

# ------------------------------------------------------------------ shape parameters
# theta in radians, measured from the forward (+Y) axis (symmetric: -half_angle..+half_angle);
# s in [0,1], 0 = hinge, 1 = margin. Upper and lower valves share this one design (mirrored
# by `convex`); only `open_deg` differs between them.
SHELL = dict(
    half_angle=math.radians(38), r0=2.20, taper=0.04, taper_pow=5,   # plan outline: clean fan
    k_rib=12, rib_phase=0.0, rib_amp_rim=0.070, edge_amp_rim=0.058,   # radial ribs
    dome_depth=0.73,                                                   # bowl depth at the rim
    lam_n=9, lam_amp=0.009,
    umbo_h=0.045, umbo_w=0.09, umbo_s=0.045,
    thickness_hinge=0.085, thickness_rim=0.032,
    seed=RNG_SEED,
)
LOWER = dict(SHELL, convex=-1.0)   # the deep bowl, nested into the pedestal rocks
UPPER = dict(SHELL, convex=1.0)    # the lid -- identical shape, mirrored, swings open


def plan_radius(theta, p):
    """max radius (s=1 outline) at angle theta -- a clean circular-sector fan with the last
    few percent tapered so the two wing tips are rounded corners, not knife points."""
    a = p["half_angle"]
    t = np.clip(np.abs(theta) / a, 0, 1.0)
    return p["r0"] * (1.0 - p["taper"] * t ** p["taper_pow"])


def rib_term(theta, s, p):
    """shared rib function (used for both the plan-outline edge ripple and the height
    corrugation) -- a clean, evenly spaced cosine: this is a tidy Botticelli fan, not a
    wild Tridacna lump."""
    growth = np.clip(s, 0, 1)
    return growth * np.cos(p["k_rib"] * theta + p["rib_phase"])


def growth_lamellae(theta, s, p):
    ph = s * p["lam_n"]
    frac = ph - np.floor(ph)
    ridge = frac ** 3 - 0.42
    fade = np.clip(s * 3.0, 0, 1) * np.clip((1.02 - s) * 2.2, 0, 1)
    return p["lam_amp"] * ridge * fade


def umbo_bump(theta, s, p):
    dt = theta / p["umbo_w"]
    ds = (s - p["umbo_s"]) / (p["umbo_s"] * 1.3 + 1e-6)
    return p["umbo_h"] * np.exp(-(dt ** 2 + ds ** 2))


def valve_point(theta, s, p):
    """local (x, y, z) for the OUTER surface at (theta, s). All args/outputs broadcast."""
    rib = rib_term(theta, s, p)
    s2 = np.clip(s, 0, 1)
    r = plan_radius(theta, p) * s2 + p["edge_amp_rim"] * s2 ** 2 * rib
    r = np.maximum(r, 0.0)
    x = r * np.sin(theta)
    y = r * np.cos(theta)
    bulge = p["dome_depth"] * s2 ** 1.3
    z = p["convex"] * (bulge + p["rib_amp_rim"] * s2 ** 1.3 * rib + growth_lamellae(theta, s, p) + umbo_bump(theta, s, p))
    return x, y, z


def thickness_at(s, p):
    return p["thickness_hinge"] + (p["thickness_rim"] - p["thickness_hinge"]) * np.clip(s, 0, 1) ** 0.8


def _rotate_open(Y, Z, open_deg):
    """rigid rotation of the (Y, Z) pair about the local X (hinge) axis -- this is literally
    how the upper valve swings open."""
    a = math.radians(open_deg)
    ca, sa = math.cos(a), math.sin(a)
    return Y * ca - Z * sa, Y * sa + Z * ca


def _solidify_apply(obj, thickness_mean, vg_name, weights):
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
    leftover = obj.vertex_groups.get(vg_name)
    if leftover:
        obj.vertex_groups.remove(leftover)


def build_valve(name, p, open_deg=0.0, nu=170, nv=100, flip=False, collection=None, mats=None):
    """local-frame valve object, solidified with real thickness and a layered rim material."""
    a = p["half_angle"] * 1.005
    theta = np.linspace(-a, a, nu)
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
    # relative thickness weight 0..1 feeding the vertex group (actual metres come from
    # md.thickness below; here we only need the hinge->rim falloff shape).
    w = thick / thick.max()
    lam = S.reshape(-1) * p["lam_n"]
    o = sl.mesh_from(name, V, F, collection, attrs={"clam_s": S.reshape(-1).astype(np.float32),
                                                     "clam_lam": lam.astype(np.float32)})
    for m in (mats or []):
        o.data.materials.append(m)
    _solidify_apply(o, thick.max(), name + "_vg", w)
    return o


def hinge_ligament(collection=None, material_=None, width=0.11, n=12):
    """a short fibrous pad bridging the two hinge lines, right at the local origin --
    true geometry, not a texture trick. Kept small: the valves pinch to almost nothing at
    s=0, so anything wider than this would poke out past the shell's own silhouette there."""
    a = np.linspace(-1, 1, n) * width * 0.5
    path = np.stack([a, np.full(n, 0.018), np.full(n, 0.006)], -1)
    radius = 0.014 + 0.004 * np.cos(a * 9.0)
    V, F = sl.tube(path, radius, sides=10, cap=True)
    return sl.mesh_from("clam_hinge_ligament", V, F, collection, material=material_)

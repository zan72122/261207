"""clam_mantle — the cloth-like cushion the pearl rests on, nested inside the lower valve.

Built in the same local hinge frame as clam_shell (see that module's docstring): ONE soft
satin cushion, plump and gently dished at the centre (where the pearl settles in), with a
true solidified thickness and a two-tier fine ruffle only at its outer edge (wavelength
6-12 cm, amplitude 3-5 cm). Must look like a silk/satin pillow -- soft sheen, matte, pastel
-- never like flesh (no reds, no glossy wet highlights, no separated "finger" lobes).
"""
import math
import numpy as np
import sealib as sl
import clam_shell as cs


def floor_point(theta0, s0, p_lower, clearance=1.2):
    """where the mantle should rest: just inside the lower valve's inner (nacre) surface."""
    ox, oy, oz = cs.valve_point(theta0, s0, p_lower)
    oz = oz + cs.thickness_at(s0, p_lower) * clearance
    return np.array([ox, oy, oz])


def pearl_local_center(theta0, s0, p_lower, dish_depth, pad_h, radius, embed):
    """local-frame centre of the hero pearl: sitting in the cushion's central dish,
    partly sunk in (embed in [0,1])."""
    base = floor_point(theta0, s0, p_lower)
    cushion_dish_z = base[2] + pad_h - dish_depth
    return np.array([base[0], base[1], cushion_dish_z + radius * (1 - 2 * embed)])


def build(theta0, s0, p_lower, radius=0.58, pad_h=0.095, dish_depth=0.075, dish_r=0.52,
          frill_amp1=0.040, frill_n1=20, frill_amp2=0.020, frill_n2=42,
          nu=140, nv=34, seed=4051, collection=None, material_=None):
    base = floor_point(theta0, s0, p_lower)
    phi = np.linspace(0, 2 * math.pi, nu, endpoint=False)
    rr = np.linspace(0.0, 1.0, nv)
    PHI, RR = np.meshgrid(phi, rr, indexing="ij")

    frill_mask = np.clip((RR - 0.76) / 0.24, 0, 1) ** 1.4
    p3 = np.stack([np.cos(PHI), np.sin(PHI), np.zeros_like(PHI)], -1) * 3.0
    jitter = sl.fbm(p3, 3, seed=seed)
    edge_wave = (frill_amp1 * np.cos(frill_n1 * PHI + 1.7 * jitter) + frill_amp2 * np.cos(frill_n2 * PHI + 4.1 * jitter))
    Rb = radius * (1.0 + (edge_wave / radius) * frill_mask * 0.55)

    dx = RR * Rb * np.cos(PHI)
    dy = RR * Rb * np.sin(PHI)
    plump = pad_h * (1.0 - 0.18 * RR ** 2)
    dish = dish_depth * np.exp(-(RR * radius / dish_r) ** 2)
    frill_z = frill_mask * (frill_amp1 * np.cos(frill_n1 * PHI + 1.7 * jitter) * 0.6
                             + frill_amp2 * np.cos(frill_n2 * PHI + 4.1 * jitter) * 0.6)
    cloth = 0.006 * sl.fbm(np.stack([dx, dy, RR * 4], -1) * 3.4, 3, seed=seed + 11)
    dz = plump - dish + frill_z + cloth

    # kept RELATIVE to the cushion's own centre (not offset by `base`) so the material's
    # Object-coordinate Z gradient (base-tone near the dish -> coral tone at the ruffled
    # edge) sees a small, predictable range regardless of how deep in the bowl this sits;
    # `base` becomes the object's plain location instead.
    V = np.stack([dx, dy, dz], -1).reshape(-1, 3)
    F = sl.grid_faces(nu, nv, closed_u=True)
    o = sl.mesh_from("clam_mantle", V, F, collection, material=material_)
    o.location = tuple(base)

    md = o.modifiers.new("solidify", "SOLIDIFY")
    md.thickness = 0.05
    md.offset = -1.0
    import bpy
    with bpy.context.temp_override(object=o):
        bpy.ops.object.modifier_apply(modifier=md.name)
    return o, base, pad_h, dish_depth

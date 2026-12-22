"""palace_parts — assembles the pearl-and-coral undersea palace from palace_geo shapes and
palace_materials shaders (Blender 5.2.3 / Cycles). See notes/palace.md for the reference
research and the numeric floor plan. Coordinates follow SPEC.md: facade y=20 facing -Y,
footprint x in [-18,18] y in [18,42], central dome apex z=14, spires z in [10,13.5],
grand stair y in [12,20].
"""
import bpy, math
import numpy as np
import sealib as sl
from sealib import ok
import palace_geo as pg
import palace_materials as pm

RNG = np.random.default_rng(20261222)

# ------------------------------------------------------------------ site constants
FACADE_Y = 20.0
BASE_Z = 0.45                      # thin plaza platform, barely above the sand (SPEC sand z~=0)
ENT_X = 4.3                        # entrance block half-width
ENT_THICK = 1.15
FLOOR1_H, FLOOR2_H = 3.4, 2.5      # two-storey entrance arcade
ENT_Z1 = BASE_Z + FLOOR1_H
ENT_Z2 = ENT_Z1 + FLOOR2_H         # entrance block cornice height
# mid-tier wings: inner half (near the entrance) is taller, outer half steps down
WING_SPECS = [  # side(+1 right/-1 left), x0_inner, x0_outer, x1_outer
    (-1, -4.0, -6.5, -9.0),
    (1, 5.0, 7.5, 10.0),
]
WING_H_IN, WING_H_OUT = 6.2, 4.8
OUTER_TOWERS = {"outerL": (-10.3, 25.0), "outerR": (11.4, 26.0)}
FAR_TOWERS = {"farL": (-17.0, 28.0), "farR": (17.5, 29.0)}
BODY_Y1 = 33.0                     # hall depth reach


def lod_n(lod, final, preview):
    return final if lod == "final" else preview


# ------------------------------------------------------------------ instancing helpers
def master(name, V, F, collection, mat):
    return sl.mesh_from(name, V, F, collection, material=mat)


def mesh_data(name, V, F, mat=None):
    """mesh datablock with NO scene object attached — a pure instancing source so that shared
    shapes (pearls, beads, trim clusters...) never leave a stray un-placed copy at the origin."""
    me = bpy.data.meshes.new(name)
    v = np.asarray(V, np.float32)
    f = np.asarray(F, np.int64)
    me.vertices.add(len(v))
    me.vertices.foreach_set("co", v.ravel())
    k = f.shape[1]
    me.loops.add(f.size)
    me.loops.foreach_set("vertex_index", f.astype(np.int32).ravel())
    me.polygons.add(len(f))
    me.polygons.foreach_set("loop_start", np.arange(0, f.size, k, dtype=np.int32))
    me.update(calc_edges=True)
    me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))
    if mat:
        me.materials.append(mat)
    return me


def inst(src, name, collection, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    """src: a bpy Object (its .data is shared) or a bare Mesh datablock from mesh_data()."""
    data = src.data if isinstance(src, bpy.types.Object) else src
    o = bpy.data.objects.new(name, data)
    collection.objects.link(o)
    o.location = loc
    o.rotation_euler = rot
    o.scale = scale
    return o


def boolean_diff(obj, cutter):
    """non-operator boolean DIFFERENCE (robust in background mode)."""
    mod = obj.modifiers.new("cut", "BOOLEAN")
    mod.operation = "DIFFERENCE"
    mod.object = cutter
    mod.solver = "EXACT"
    dg = bpy.context.evaluated_depsgraph_get()
    eo = obj.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(eo)
    me.name = obj.data.name + ".cut"
    old = obj.data
    obj.modifiers.clear()
    obj.data = me
    bpy.data.meshes.remove(old)
    bpy.data.objects.remove(cutter, do_unlink=True)
    return obj


def temp_box(name, w, d, h, x0, y0, z0):
    V, F = pg.box(w, d, h, x0=x0, y0=y0, z0=z0)
    o = sl.mesh_from(name, V, F, bpy.context.scene.collection)
    return o


# ================================================================== 1. central massif (towers)
# Massing per the art-direction note of 2026-12-22 (coordinator review of v02): a tall, picturesque
# Mont-Saint-Michel / Neuschwanstein skyline of 9 independent towers of different heights, each a
# tiered barrel shaft capped by either a scallop-ribbed dome+pearl (the main tower) or a bulging
# Turritella spiral (the rest) — NOT a single wide flat dome. Towers stand on the sea-floor plaza
# (z = BASE_Z, a thin platform just above the sand) so their absolute tip heights match SPEC/the
# review note directly.

TOWERS = [  # name, x, y, r_base, shaft_h, tip_z, style ("dome"|"shell"), seed, n_tiers, turns, hue_group
    ("main", 0.6, 30.0, 2.15, 9.6, 14.0, "dome", 10, 5, None, "peach"),
    ("flankL", -3.4, 27.5, 1.25, 9.4, 13.2, "shell", 21, 4, 6.4, "wisteria"),
    ("flankR", 4.4, 28.0, 1.05, 8.3, 11.6, "shell", 22, 4, 5.8, "peach"),
    ("backL", -1.6, 33.5, 0.85, 12.3, 15.1, "shell", 23, 3, 7.2, "green"),
    ("backR", 3.0, 34.0, 0.75, 11.3, 13.9, "shell", 24, 3, 6.8, "wisteria"),
    ("outerL", -10.3, 25.0, 1.10, 7.0, 9.6, "dome", 25, 3, None, "green"),
    ("outerR", 11.4, 26.0, 1.0, 6.2, 9.0, "shell", 26, 3, 5.0, "peach"),
    ("farL", -17.0, 28.0, 0.75, 4.6, 7.0, "shell", 27, 2, 4.2, "wisteria"),
    ("farR", 17.5, 29.0, 0.68, 4.2, 6.4, "shell", 28, 2, 4.0, "green"),
]


def _tower(c, name, x, y, r_base, shaft_h, tip_z, style, seed, n_tiers, turns, mats, lod):
    nacre_shaft, nacre_dome, gold, pearl_mesh = mats
    nth = lod_n(lod, 56, 20)
    foot_z = BASE_Z
    V, F = pg.tower_shaft(shaft_h, r_base, n_tiers=n_tiers, bulge=.08, nth=nth,
                           nt=lod_n(lod, 110, 30), seed=seed)
    master(f"pal_tw_{name}_shaft", V, F, c, nacre_shaft).location = (x, y, foot_z)
    for k in range(1, n_tiers):
        frac = k / n_tiers
        rz = foot_z + shaft_h * frac
        rr = r_base * (1 - .14 * frac ** 0.8) * (1 + .08 * math.sin((frac * n_tiers) % 1.0 * math.pi) ** .8)
        ring = master(f"pal_tw_{name}_ring{k}", *_torus(rr * 1.05, .055, 22, 8), c, gold)
        ring.location = (x, y, rz)
    cap_base_z = foot_z + shaft_h
    cap_r = r_base * .86
    # thin gold rim band exactly where the spire/dome meets its shaft (every tower, both styles)
    base_band = master(f"pal_tw_{name}_baseband", *_torus(cap_r * 1.04, .05, 22, 8), c, gold)
    base_band.location = (x, y, cap_base_z)
    if style == "dome":
        dome_h = max(1.6, (tip_z - .55) - cap_base_z)
        V, F = pg.ribbed_dome(cap_r, dome_h, n_ribs=16 + seed % 6, rib_depth=.18,
                               nth=lod_n(lod, 120, 36), nt=lod_n(lod, 64, 18), seed=seed, apex_flat=.01)
        master(f"pal_tw_{name}_dome", V, F, c, nacre_dome).location = (x, y, cap_base_z)
        dome_top = cap_base_z + dome_h * .975
        V, F = pg.pearl_dome(cap_r * .22, cap_r * .20, nth=24, nt=16, seed=seed, bulge=1.3)
        master(f"pal_tw_{name}_fin", V, F, c, nacre_shaft).location = (x, y, dome_top - .03)
        gr = master(f"pal_tw_{name}_finring", *_torus(cap_r * .23, .045, 18, 8), c, gold)
        gr.location = (x, y, dome_top)
        inst(pearl_mesh, f"pal_tw_{name}_knob", c, loc=(x, y, tip_z - cap_r * .12), scale=(cap_r * .16,) * 3)
    else:
        V, F = pg.spiral_spire(tip_z - cap_base_z, cap_r, turns=turns, nth=lod_n(lod, 40, 14),
                                nt=lod_n(lod, 200, 50), seed=seed, wob=.012 + .004 * (seed % 3))
        master(f"pal_tw_{name}_spire", V, F, c, nacre_shaft).location = (x, y, cap_base_z)
        gr = master(f"pal_tw_{name}_cring", *_torus(cap_r * .60, .05, 16, 8), c, gold)
        gr.location = (x, y, cap_base_z + (tip_z - cap_base_z) * .12)
    return cap_base_z, cap_r


# per-tower pearl hue groups (round-3 art direction: walls must not read as one uniform
# pale-blue plane — each tower gets a distinct warm pearl tint): peach, wisteria(藤), young-green(若草)
HUE_GROUPS = {
    "peach":    (.86, .095, 55),
    "wisteria": (.86, .085, 300),
    "green":    (.86, .080, 135),
}


def build_massif(collection, lod="final"):
    c = sl.coll("palace_massif", collection)
    gold = pm.gold()
    pearl_mesh = mesh_data("pal_tower_pearl", *pg.uv_sphere(1.0, 20, 10), pm.pearl_bead())
    mat_variants = {}
    for hue, base in HUE_GROUPS.items():
        nacre_dome = pm.nacre(f"pal_nacre_dome_{hue}", wear=.10, iri=.65, rough=.22, band_scale=.6, base=base)
        nacre_shaft = pm.nacre(f"pal_nacre_shaft_{hue}", wear=.18, iri=.55, rough=.28, band_scale=1.0,
                                freckle=.55, base=base)
        mat_variants[hue] = (nacre_shaft, nacre_dome, gold, pearl_mesh)
    for name, x, y, r_base, shaft_h, tip_z, style, seed, n_tiers, turns, hue in TOWERS:
        _tower(c, name, x, y, r_base, shaft_h, tip_z, style, seed, n_tiers, turns, mat_variants[hue], lod)
    return c


def _torus(R, r, nu, nv):
    u = np.linspace(0, 2 * math.pi, nu, endpoint=False)
    v = np.linspace(0, 2 * math.pi, nv, endpoint=False)
    U, Vv = np.meshgrid(u, v, indexing="ij")
    X = (R + r * np.cos(Vv)) * np.cos(U)
    Y = (R + r * np.cos(Vv)) * np.sin(U)
    Z = r * np.sin(Vv)
    V = np.stack([X, Y, Z], -1).reshape(-1, 3).astype(np.float32)
    F = pg.grid_faces(nu, nv, closed_u=True, closed_v=True)
    return V, F


# ================================================================== 2. facade walls, windows, door, arcade

def _window_asset(width, height, depth, n_lobes, seed, lod):
    """local frame: opening centred at local (0,0,0) in X/Z, facing -Y outward. Local Y=0 is the
    wall's OUTWARD face; the tracery sits right there and the recessed little room extends into
    +Y (inward, away from camera). Returns (frame V,F, recess V,F)."""
    outline = pg.shell_outline(width, height, n_lobes=n_lobes, sill_frac=.16, n=96)
    bars2d = pg.fan_bars(outline, n_bars=max(5, n_lobes), focus_v=-height * .55)
    parts = []
    frame_path = np.stack([outline[:, 0], np.zeros(len(outline)), outline[:, 1] - height * .40], -1)
    parts.append(pg.tube_mesh(frame_path, .05, sides=8, cap_start=False, cap_end=False))
    for b in bars2d:
        path = np.stack([b[:, 0], np.zeros(len(b)), b[:, 1] - height * .40], -1)
        parts.append(pg.tube_mesh(path, .032, sides=6))
    transom = np.stack([np.linspace(-width * .46, width * .46, 10), np.zeros(10),
                         np.full(10, height * .12 - height * .40)], -1)
    parts.append(pg.tube_mesh(transom, .030, sides=6))
    V, F = pg.join(parts)
    rV, rF = pg.box(width * .92, depth, height * .82, z0=-height * .38, y0=.05)
    return V, F, rV, rF


def build_facade(collection, lod="final"):
    c = sl.coll("palace_facade", collection)
    nacre_wall = pm.nacre("pal_nacre_wall", wear=.35, iri=.42, rough=.32, band_scale=1.0)
    nacre_dome = pm.nacre("pal_nacre_dome2", wear=.12, iri=.6, rough=.24, band_scale=.6)
    nacre_shaft = pm.nacre("pal_nacre_shaft2", wear=.18, iri=.55, rough=.28, band_scale=1.0, freckle=.4)
    gold = pm.gold()
    glow = pm.window_glow()
    pink = pm.coral_trim("pal_coral_pink", (.72, .13, 15), (.86, .09, 20))
    fuji = pm.coral_trim("pal_coral_fuji", (.68, .10, 305), (.85, .08, 300))
    pearl_mat = pm.pearl_bead()
    sph = mesh_data("pal_bead_sphere", *pg.uv_sphere(1.0, 14, 8), pearl_mat)
    sph_small = mesh_data("pal_bead_sphere_s", *pg.uv_sphere(1.0, 10, 6), pearl_mat)
    y_front = FACADE_Y - ENT_THICK                     # outward (camera-facing) wall surface

    # ---------------------------------------------------------------- entrance block, 2 storeys
    wall_c = temp_wall("pal_wall_front", 2 * ENT_X, ENT_THICK, ENT_Z2 - BASE_Z, -ENT_X, y_front, BASE_Z, nacre_wall, c)
    Vb, Fb = pg.box(2 * ENT_X + .3, .07, .16, x0=-ENT_X - .15, y0=y_front - .035, z0=ENT_Z1 - .08)
    master("pal_belt", Vb, Fb, c, gold)
    for side in (-1, 1):
        temp_wall(f"pal_side_{side}", ENT_THICK, BODY_Y1 - FACADE_Y, ENT_Z2 - BASE_Z,
                   side * ENT_X - ENT_THICK / 2, FACADE_Y, BASE_Z, nacre_wall, c)
    temp_wall("pal_back", 2 * ENT_X, ENT_THICK, ENT_Z2 - BASE_Z, -ENT_X, BODY_Y1, BASE_Z, nacre_wall, c)

    # shell-shaped door, cut with a real fan-triangulated solid (not a plain box) + 3 nested
    # recessed archivolts stepping into the reveal, bead-trimmed at the outer face
    door_w, door_h = 3.3, 5.5
    cut_outline = pg.shell_outline(door_w, door_h, n_lobes=5, sill_frac=.07, n=110)
    cV, cF = pg.fan_polygon_prism(cut_outline, ENT_THICK + .8, center=(0, door_h * .32))
    cut = sl.mesh_from("cut_door", cV, cF, bpy.context.scene.collection)
    cut.location = (0, y_front - .4, BASE_Z)
    boolean_diff(wall_c, cut)

    for k, (scl, dy) in enumerate([(1.26, 0.0), (1.12, .18), (1.0, .36)]):
        ol = pg.shell_outline(door_w * scl, door_h * scl, n_lobes=5, sill_frac=.07, n=90)
        path = np.stack([ol[:, 0], np.zeros(len(ol)), ol[:, 1]], -1)
        Va, Fa = pg.tube_mesh(path, .065 - k * .012, sides=8, cap_start=False, cap_end=False)
        o = master(f"pal_arch_band_{k}", Va, Fa, c, gold)
        o.location = (0, y_front + dy, BASE_Z)
        if k == 0:
            for i, pt in enumerate(path[::4]):
                r = .05
                inst(sph_small, f"pal_arch_bead_{i}", c,
                     loc=(pt[0], y_front + dy - .06, BASE_Z + pt[2]), scale=(r, r, r))

    # shell-fan accent crowning the lintel (simplified pediment)
    V, F = pg.ribbed_dome(door_w * .60, door_w * .60 * .60, n_ribs=11, rib_depth=.17, nth=40, nt=20, seed=6, apex_flat=.02)
    master("pal_pediment", V, F, c, nacre_dome).location = (0, y_front + .35, ENT_Z2 - .15)

    # the great doors, flung open inward so the lit hall and its columns read clearly
    leaf_w, leaf_h, leaf_t = door_w * .46, door_h - .55, .11
    lV, lF = pg.box(leaf_w, leaf_t, leaf_h, x0=0, y0=0, z0=0)
    for side, hinge_x, theta in ((-1, -door_w * .44, math.radians(100)), (1, door_w * .44, -math.radians(100))):
        leaf = master(f"pal_door_leaf_{side}", lV.copy(), lF, c, gold)
        leaf.scale = (side, 1, 1)
        leaf.rotation_euler = (0, 0, theta)
        leaf.location = (hinge_x, y_front + .36, BASE_Z + .1)
        for i in range(6):
            r = .05
            lx = side * leaf_w * (i + .5) / 6
            inst(sph_small, f"pal_door_bead_{side}_{i}", c,
                 loc=(hinge_x + lx * math.cos(theta), y_front + .36 + lx * math.sin(theta), BASE_Z + leaf_h + .13),
                 scale=(r, r, r))

    # 4 shell windows flanking the door, 2 at second-storey height
    win_specs = [  # (x, z_center, w, h, n_lobes, seed)
        (-2.9, BASE_Z + 1.65, 1.35, 1.9, 6, 41),
        (2.9, BASE_Z + 1.65, 1.35, 1.9, 6, 42),
        (-2.2, ENT_Z1 + 1.15, 1.1, 1.5, 6, 43),
        (2.2, ENT_Z1 + 1.15, 1.1, 1.5, 6, 44),
    ]
    for x, zc, w, h, n_lobes, seed in win_specs:
        cut = temp_box("cut_win", w * .95, ENT_THICK + .6, h * .85, x - w * .475, y_front - .3, zc - h * .40)
        boolean_diff(wall_c, cut)
        fV, fF, rV, rF = _window_asset(w, h, 1.6, n_lobes, seed, lod)
        fo = master(f"pal_win_frame_{seed}", fV, fF, c, gold)
        fo.location = (x, y_front, zc)
        ro = master(f"pal_win_recess_{seed}", rV, rF, c, glow)
        ro.location = (x, y_front + ENT_THICK, zc)

    # cornice bead strand along the entrance roofline
    for i, x in enumerate(np.linspace(-ENT_X + .2, ENT_X - .2, 30)):
        r = .09 + .018 * math.sin(i * 1.7)
        inst(sph, f"pal_cornice_bead_{i}", c, loc=(x, FACADE_Y - .05, ENT_Z2 + .05), scale=(r, r, r))

    # two-storey arcade of tree-branching columns flanking the door, linked by bead-trimmed arches
    col_y = y_front - .55
    xs_col = sorted([-x for x in np.arange(2.2, ENT_X - .2, 1.55)] + list(np.arange(2.2, ENT_X - .2, 1.55)))
    capitals = []
    for i, x in enumerate(xs_col):
        seed = 50 + i
        V, F, tips = pg.tree_column(ENT_Z2 - BASE_Z - .25, trunk_r0=.24, trunk_r1=.19, n_branches=3,
                                     branch_len=1.0, branch_rise=.80, branch_spread=.62,
                                     n_flutes=10, sides=lod_n(lod, 10, 6), seed=seed)
        o = master(f"pal_col_{i}", V, F, c, nacre_shaft)
        o.location = (x, col_y, BASE_Z)
        cap = np.zeros(3)
        for j, (p, t) in enumerate(tips):
            r = .09 + .015 * (j % 2)
            inst(sph, f"pal_col_cap_{i}_{j}", c, loc=(x + p[0], col_y + p[1], BASE_Z + p[2]), scale=(r, r, r))
            cap += p
        capitals.append(np.array([x, col_y, BASE_Z]) + cap / len(tips))
    for i in range(len(capitals) - 1):
        p0, p1 = capitals[i], capitals[i + 1]
        gap = abs(p1[0] - p0[0])
        if gap > 2.3:                # skip the open gap in front of the door
            continue
        mid = (p0 + p1) / 2 + np.array([0, 0, gap * .42])
        arch = pg.bezier3(p0, mid, p1, 22)
        Va, Fa = pg.tube_mesh(arch, .06, sides=8)
        master(f"pal_arch_{i}", Va, Fa, c, gold)
        for k, pt in enumerate(arch[::3]):
            r = .045
            inst(sph_small, f"pal_arcbead_{i}_{k}", c, loc=tuple(pt + np.array([0, 0, .08])), scale=(r, r, r))

    build_wings(c, nacre_wall, nacre_dome, gold, sph)
    build_connectors(c, nacre_wall)

    # decorative coral trim at the wall feet
    trims = build_trim_cluster(c, pink, fuji, seed=70)
    foot_pts = [(-ENT_X - .3, FACADE_Y - .2), (ENT_X + .3, FACADE_Y - .2), (-6.0, FACADE_Y - .2),
                (6.3, FACADE_Y - .2), (-8.5, FACADE_Y - .2), (8.7, FACADE_Y - .2)]
    for i, (x, y) in enumerate(foot_pts):
        s = .55 + .25 * RNG.random()
        inst(trims[i % len(trims)], f"pal_trim_{i}", c, loc=(x, y, BASE_Z),
             rot=(0, 0, RNG.uniform(0, 6.28)), scale=(s, s, s * (.8 + .4 * RNG.random())))
    return c


def build_wings(c, nacre_wall, nacre_dome, gold, bead_mesh):
    """mid-tier terraced wings: two stepped storeys (tall near the entrance, lower further out).
    Flat box walls read as a bland slab, so every segment gets engaged pilasters (real round
    buttresses, half sunk into the wall), a projecting cornice lip, 1-2 deep blind-arch
    recesses for real shadow, and big shell-bump merlons well above the roofline."""
    small_dome = mesh_data("pal_wing_dome", *pg.pearl_dome(1.05, .85, nth=40, nt=20, seed=60), nacre_dome)
    merlon = mesh_data("pal_merlon", *pg.pearl_dome(.34, .30, nth=18, nt=10, seed=61), nacre_wall)
    pilaster = mesh_data("pal_pilaster", *pg.drum(.24, 1.0, n_flutes=6, flute_depth=.05, nth=24, nt=6, seed=62), nacre_wall)
    for side, x_in, x_mid, x_out in WING_SPECS:
        y0 = FACADE_Y - ENT_THICK
        for seg_x0, seg_x1, h in ((x_in, x_mid, WING_H_IN), (x_mid, x_out, WING_H_OUT)):
            lo, hi = min(seg_x0, seg_x1), max(seg_x0, seg_x1)
            wall = temp_wall(f"pal_wing_{side}_{seg_x0}", hi - lo, ENT_THICK, h - BASE_Z, lo, y0, BASE_Z, nacre_wall, c)
            # cornice lip
            Vc, Fc = pg.box(hi - lo + .3, ENT_THICK + .18, .14, x0=lo - .15, y0=y0 - .09, z0=h - .14)
            master(f"pal_wing_cornice_{side}_{seg_x0}", Vc, Fc, c, gold)
            # engaged pilasters (shared mesh, protruding half out of the wall face)
            n_pil = max(2, int((hi - lo) / 1.15))
            for j in range(n_pil + 1):
                px = lo + (hi - lo) * j / n_pil
                inst(pilaster, f"pal_pil_{side}_{seg_x0}_{j}", c, loc=(px, y0 - .02, BASE_Z), scale=(1, 1, h - BASE_Z - .16))
            # deep blind-arch recesses, real boolean shadow pockets
            n_rec = max(1, int((hi - lo) / 2.1))
            for j in range(n_rec):
                rx = lo + (hi - lo) * (j + .5) / n_rec
                rw = min(1.3, (hi - lo) / n_rec * .55)
                cut = temp_box("cut_rec", rw, .42, h - BASE_Z - 1.1, rx - rw / 2, y0 - .22, BASE_Z + .55)
                boolean_diff(wall, cut)
            # shell merlons riding the parapet, clearly above the skyline
            n_mer = max(2, int((hi - lo) / .95))
            for j in range(n_mer):
                mx = lo + (hi - lo) * (j + .5) / n_mer
                inst(merlon, f"pal_merlon_{side}_{seg_x0}_{j}", c, loc=(mx, y0 + .15, h - .05), scale=(1.1, 1.1, 1.3))
        for k, (wx, hh) in enumerate([((x_in + x_mid) / 2, WING_H_IN), ((x_mid + x_out) / 2, WING_H_OUT)]):
            dh = .8 if k == 0 else .62
            inst(small_dome, f"pal_wing_dome_{side}_{k}", c, loc=(wx, y0 + .5, hh + dh * .5), scale=(dh / .85,) * 3)
            gr = master(f"pal_wing_ring_{side}_{k}", *_torus(dh * .62, .045, 16, 8), c, gold)
            gr.location = (wx, y0 + .5, hh + .03)


def build_connectors(c, nacre_wall):
    """low connecting curtain walls linking the entrance wings to the outer towers and the
    outer towers on to the small far towers (a simplified 'low arcaded gallery')."""
    pairs = [
        ((-9.0, FACADE_Y - ENT_THICK + .5), OUTER_TOWERS["outerL"], 3.0),
        ((10.0, FACADE_Y - ENT_THICK + .5), OUTER_TOWERS["outerR"], 2.7),
        (OUTER_TOWERS["outerL"], FAR_TOWERS["farL"], 2.3),
        (OUTER_TOWERS["outerR"], FAR_TOWERS["farR"], 2.1),
    ]
    for i, (p0, p1, h) in enumerate(pairs):
        connect_wall(c, f"pal_conn_{i}", p0, p1, h, .55, nacre_wall)


def temp_wall(name, w, d, h, x0, y0, z0, mat, collection):
    V, F = pg.box(w, d, h, x0=x0, y0=y0, z0=z0)
    return master(name, V, F, collection, mat)


def connect_wall(collection, name, p0, p1, height, thick, mat):
    """a straight low curtain wall between two (x,y) ground points, at world Z BASE_Z..+height."""
    p0, p1 = np.array(p0, float), np.array(p1, float)
    d = p1 - p0
    length = float(np.linalg.norm(d))
    ang = math.atan2(d[1], d[0])
    V, F = pg.box(length, thick, height, x0=0, y0=-thick / 2, z0=0)
    o = master(name, V, F, collection, mat)
    o.location = (p0[0], p0[1], BASE_Z)
    o.rotation_euler = (0, 0, ang)
    return o


def build_trim_cluster(collection, pink_mat, fuji_mat, seed=70):
    """a few low, non-hero stubby coral-finger clusters fused to the wall foot (distinct from
    the free-standing reef asset owned by the coral part)."""
    rng = np.random.default_rng(seed)
    out = []
    for k in range(3):
        parts = []
        n = 6 + k
        for i in range(n):
            ang = i / n * 2 * math.pi + rng.uniform(-.3, .3)
            h = rng.uniform(.28, .55)
            lean = rng.uniform(.08, .22)
            p0 = np.array([0, 0, 0.0])
            p1 = np.array([math.cos(ang) * lean * .5, math.sin(ang) * lean * .5, h * .5])
            p2 = np.array([math.cos(ang) * lean, math.sin(ang) * lean, h])
            path = pg.bezier3(p0, p1, p2, 10)
            rad = np.linspace(.07, .018, 10)
            parts.append(pg.tube_mesh(path, rad, sides=7, cap_end=True))
        V, F = pg.join(parts)
        mat = pink_mat if k % 2 == 0 else fuji_mat
        out.append(mesh_data(f"pal_trim_cluster_{k}", V, F, mat))
    return out


# ================================================================== 3. hall interior (seen through the open door)

def build_hall(collection, lod="final"):
    c = sl.coll("palace_hall", collection)
    nacre_floor = pm.nacre_worn("pal_nacre_hall_floor")
    nacre_shaft = pm.nacre("pal_nacre_shaft3", wear=.15, iri=.5, rough=.3)
    glow = pm.window_glow(strength=8.0)
    gold = pm.gold()

    V, F = pg.box(6.6, BODY_Y1 - FACADE_Y - 1.4, .15, x0=-3.3, y0=FACADE_Y - .05, z0=BASE_Z - .15)
    master("pal_hall_floor", V, F, c, nacre_floor)
    V, F = pg.box(6.2, .5, ENT_Z2 - BASE_Z, x0=-3.1, y0=BODY_Y1 - 1.4, z0=BASE_Z)
    master("pal_hall_back", V, F, c, glow)

    for i, y in enumerate((23.2, 26.6, 29.6)):
        for side in (-1, 1):
            seed = 80 + i * 2 + (1 if side > 0 else 0)
            V, F, tips = pg.tree_column(2.6, trunk_r0=.18, trunk_r1=.14, n_branches=3, branch_len=.8,
                                         branch_rise=.55, branch_spread=.62, sides=lod_n(lod, 9, 6), seed=seed)
            master(f"pal_hall_col_{seed}", V, F, c, nacre_shaft).location = (side * 2.5, y, BASE_Z)
    lamp = sl.light("pal_hall_light", "AREA", (0, 27.5, BASE_Z + 3.0), (0, 27.5, BASE_Z),
                     energy=420, color=ok(.90, .11, 78, "palace.hall_light"), size=2.4, parent=c)
    return c


# ================================================================== 4. grand fan staircase

FOCUS_X, FOCUS_Y = 0.0, FACADE_Y + 6.0
STAIR_RISE = 1.0
STAIR_STEPS = 14
STAIR_DH = STAIR_RISE / STAIR_STEPS
FOCUS_Z = BASE_Z - STAIR_RISE          # so the top (narrowest) step lands exactly on BASE_Z


def _stair_world(P):
    P = np.asarray(P, np.float64)
    x, y, z = P[..., 0], P[..., 1], P[..., 2]
    return np.stack([FOCUS_X + y, FOCUS_Y - x, FOCUS_Z + z], -1)


def build_stair(collection, lod="final"):
    c = sl.coll("palace_stair", collection)
    stone = pm.nacre_worn("pal_nacre_stair2")
    gold = pm.gold()
    pearl_mat = pm.pearl_bead()
    n_steps, dh = STAIR_STEPS, STAIR_DH
    V, F, nosing = pg.grand_stair(n_steps, 6.0, .50, dh, -.72, .72, na=lod_n(lod, 72, 20), seed=90)
    V = _stair_world(V)
    master("pal_stair", V, F, c, stone)

    sph = mesh_data("pal_newel_sphere", *pg.uv_sphere(1.0, 18, 10), pearl_mat)
    for side in (-1, 1):
        a = side * .72
        p_bot = _stair_world(np.array([[(6.0 + (n_steps - 1) * .5) * math.cos(a), (6.0 + (n_steps - 1) * .5) * math.sin(a), dh]]))[0]
        p_top = _stair_world(np.array([[6.0 * math.cos(a), 6.0 * math.sin(a), n_steps * dh]]))[0]
        rail = pg.wavy_path(p_bot + np.array([0, 0, .92]), p_top + np.array([0, 0, .92]), .10, 5, n=70, seed=side)
        Vr, Fr = pg.tube_mesh(rail, .045, sides=8)
        master(f"pal_rail_{side}", Vr, Fr, c, gold)
        for z, pt in ((p_bot, "bot"), (p_top, "top")):
            po = master(f"pal_newel_{side}_{pt}", *pg.drum(.16, .9, n_flutes=10, flute_depth=.06, nth=20, nt=8, seed=91), c, gold)
            po.location = tuple(z)
            inst(sph, f"pal_newel_pearl_{side}_{pt}", c, loc=(z[0], z[1], z[2] + 1.02), scale=(.22, .22, .22))
    return c


# ================================================================== 5. pearl chain swags (flags, deco)

def build_chains(collection, lod="final"):
    c = sl.coll("palace_chains", collection)
    sph = mesh_data("pal_chain_sphere", *pg.uv_sphere(1.0, 10, 6), pm.pearl_bead())
    anchors = [
        ((-3.4, 27.5, BASE_Z + 4.0), (-1.8, FACADE_Y - .1, ENT_Z2)),
        ((1.8, FACADE_Y - .1, ENT_Z2), (4.4, 28.0, BASE_Z + 3.4)),
        ((-6.5, FACADE_Y - .1, WING_H_IN), (-9.5, 25.0, BASE_Z + 3.0)),
        ((7.5, FACADE_Y - .1, WING_H_IN), (10.6, 26.0, BASE_Z + 2.6)),
    ]
    n = lod_n(lod, 14, 6)
    for i, (p0, p1) in enumerate(anchors):
        sag = .9 + .3 * (i % 2)
        path = pg.catenary(p0, p1, sag, n)
        sizes = pg.bead_sizes(n, .05, .14)
        for k, (p, r) in enumerate(zip(path, sizes)):
            inst(sph, f"pal_chain_{i}_{k}", c, loc=tuple(p), scale=(r, r, r))
    return c


# ================================================================== top-level build

def build(collection=None, lod="final", **opts):
    c = collection or sl.coll("palace")
    out = {}
    out["massif"] = build_massif(c, lod)
    out["facade"] = build_facade(c, lod)
    out["hall"] = build_hall(c, lod)
    out["stair"] = build_stair(c, lod)
    out["chains"] = build_chains(c, lod)
    return out

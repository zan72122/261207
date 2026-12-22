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
BASE_Z = 2.30                      # podium / ground-floor platform height (reached by the stair)
BODY_X = 11.0                      # central block half-width
BODY_Y0, BODY_Y1 = FACADE_Y, 33.0  # central block depth
WING_X = 18.0                      # outer wing reach
ROOF_Z = BASE_Z + 3.7              # main cornice height
WING_ROOF_Z = BASE_Z + 2.7
CTR_Y = 29.5                       # footprint-centre Y used for the dome/spire cluster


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


# ================================================================== 1. central massif (domes + spires)

def build_massif(collection, lod="final"):
    c = sl.coll("palace_massif", collection)
    nacre_dome = pm.nacre("pal_nacre_dome", wear=.12, iri=.65, rough=.24, band_scale=.6)
    nacre_shaft = pm.nacre("pal_nacre_shaft", wear=.20, iri=.55, rough=.28, band_scale=1.0, freckle=.55)
    gold = pm.gold()
    nth_d = lod_n(lod, 160, 40)
    nt_d = lod_n(lod, 72, 20)
    nth_s = lod_n(lod, 40, 14)
    nt_s = lod_n(lod, 220, 60)

    # --- central drum + ribbed dome + finial ---
    V, F = pg.drum(6.2, 3.3, n_flutes=20, flute_depth=.09, nth=nth_d, nt=12, seed=11)
    master("pal_drum_c", V, F, c, nacre_shaft).location = (0, CTR_Y, ROOF_Z)
    dome_h = 3.9
    V, F = pg.ribbed_dome(6.0, dome_h, n_ribs=20, rib_depth=.17, nth=nth_d, nt=nt_d, seed=12, apex_flat=.008)
    master("pal_dome_c", V, F, c, nacre_dome).location = (0, CTR_Y, ROOF_Z + 3.3)
    dome_top = ROOF_Z + 3.3 + dome_h
    V, F = pg.pearl_dome(.62, .55, nth=28, nt=20, seed=13, bulge=1.3)
    master("pal_finial_c", V, F, c, nacre_shaft).location = (0, CTR_Y, dome_top - .05)
    gold_ring = master("pal_gold_ring_c", *_torus(.64, .09, 20, 10), c, gold)
    gold_ring.location = (0, CTR_Y, dome_top)
    sph = mesh_data("pal_sphere", *pg.uv_sphere(1.0, 20, 10), pm.pearl_bead())
    inst(sph, "pal_finial_knob", c, loc=(0, CTR_Y, dome_top + .62), scale=(.32, .32, .32))

    # --- turritella spires: 2 inner (flank the dome), 2 outer (near the wing corners) ---
    spire_specs = [  # (x, y, tip_z, turns, base_drum_r, base_drum_h, seed)
        (-7.4, 26.6, 13.4, 5.6, 1.35, 2.3, 21),
        (7.1, 26.2, 12.7, 6.1, 1.25, 2.1, 22),
        (-14.2, 21.3, 11.1, 7.0, 1.05, 1.8, 23),
        (14.5, 21.0, 10.3, 6.4, 0.95, 1.6, 24),
    ]
    for x, y, tip, turns, r0, dh, seed in spire_specs:
        base_z = BASE_Z + dh
        V, F = pg.drum(r0, dh, n_flutes=12, flute_depth=.08, nth=max(32, nth_d // 3), nt=10, seed=seed)
        master(f"pal_spire_base_{seed}", V, F, c, nacre_shaft).location = (x, y, BASE_Z)
        V, F = pg.spiral_spire(tip - base_z, r0 * .92, turns=turns, nth=nth_s, nt=nt_s,
                                suture=.12, seed=seed, wob=.016 + .006 * (seed % 3))
        master(f"pal_spire_{seed}", V, F, c, nacre_shaft).location = (x, y, base_z)
        gr = master(f"pal_spire_ring_{seed}", *_torus(r0 * .55, .05, 16, 8), c, gold)
        gr.location = (x, y, base_z + .25)

    # --- 2 small wing domes on a short drum, shared dome mesh mirrored ---
    V, F = pg.pearl_dome(1.75, 1.35, nth=lod_n(lod, 80, 24), nt=lod_n(lod, 44, 14), seed=31)
    dome_small = mesh_data("pal_dome_wing", V, F, nacre_dome)
    for side, x, h, drum_h in ((1, 16.9, 1.35, .85), (-1, -16.6, 1.28, .70)):
        V, F = pg.drum(1.35, drum_h, n_flutes=14, flute_depth=.07, nth=36, nt=8, seed=32)
        master(f"pal_dome_wing_drum{side}", V, F, c, nacre_shaft).location = (x, 19.7, WING_ROOF_Z)
        base_z = WING_ROOF_Z + drum_h
        inst(dome_small, f"pal_dome_wing_i{side}", c, loc=(x, 19.7, base_z), scale=(1, 1, h / 1.35))
        gr = master(f"pal_dome_wing_ring{side}", *_torus(1.15, .07, 20, 10), c, gold)
        gr.location = (x, 19.7, base_z + .06)
        inst(sph, f"pal_dome_wing_knob{side}", c, loc=(x, 19.7, base_z + h + .18), scale=(.19, .19, .19))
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
    nacre_wall = pm.nacre("pal_nacre_wall", wear=.40, iri=.42, rough=.34, band_scale=1.0)
    nacre_shaft = pm.nacre("pal_nacre_shaft2", wear=.20, iri=.55, rough=.28, band_scale=1.0, freckle=.4)
    gold = pm.gold()
    glow = pm.window_glow()
    pink = pm.coral_trim("pal_coral_pink", (.72, .13, 15), (.86, .09, 20))
    fuji = pm.coral_trim("pal_coral_fuji", (.68, .10, 305), (.85, .08, 300))
    pearl_mat = pm.pearl_bead()
    sph = mesh_data("pal_bead_sphere", *pg.uv_sphere(1.0, 14, 8), pearl_mat)

    thick = 1.3
    y_front_c = FACADE_Y - thick                 # outward face of the central block wall
    y_front_w = FACADE_Y - thick                 # outward face of the wing walls (same plane)

    # central block front wall, the wings, side walls and back wall (footprint shell)
    wall_c = temp_wall("pal_wall_front", 2 * BODY_X, thick, ROOF_Z - BASE_Z, -BODY_X, y_front_c, BASE_Z, nacre_wall, c)
    wall_wl = temp_wall("pal_wing_L", WING_X - BODY_X, thick, WING_ROOF_Z - BASE_Z, -WING_X, y_front_w, BASE_Z, nacre_wall, c)
    wall_wr = temp_wall("pal_wing_R", WING_X - BODY_X, thick, WING_ROOF_Z - BASE_Z, BODY_X, y_front_w, BASE_Z, nacre_wall, c)
    for side in (-1, 1):
        temp_wall(f"pal_side_{side}", thick, BODY_Y1 - FACADE_Y, ROOF_Z - BASE_Z,
                   side * BODY_X - thick / 2, FACADE_Y, BASE_Z, nacre_wall, c)
    temp_wall("pal_back", 2 * BODY_X, thick, ROOF_Z - BASE_Z, -BODY_X, BODY_Y1, BASE_Z, nacre_wall, c)

    # door opening (central wall), door-sill at BASE_Z, lintel left intact near the roofline
    door_h = ROOF_Z - BASE_Z - 0.45
    cut = temp_box("cut_door", 4.2, thick + .6, door_h, -2.1, y_front_c - .3, BASE_Z - .02)
    boolean_diff(wall_c, cut)

    # the great doors, flung open inward so the lit hall and its columns read clearly
    leaf_w, leaf_h, leaf_t = 2.0, door_h - .25, .11
    lV, lF = pg.box(leaf_w, leaf_t, leaf_h, x0=0, y0=0, z0=0)
    sph_small = mesh_data("pal_bead_sphere_s", *pg.uv_sphere(1.0, 10, 6), pearl_mat)
    for side, hinge_x, theta in ((-1, -2.08, math.radians(100)), (1, 2.08, -math.radians(100))):
        leaf = master(f"pal_door_leaf_{side}", lV.copy(), lF, c, gold)
        leaf.scale = (side, 1, 1)
        leaf.rotation_euler = (0, 0, theta)
        leaf.location = (hinge_x, y_front_c, BASE_Z)
        n_bead = 7
        for i in range(n_bead):
            r = .055
            lx = side * leaf_w * (i + .5) / n_bead
            inst(sph_small, f"pal_door_bead_{side}_{i}", c,
                 loc=(hinge_x + lx * math.cos(theta), y_front_c + lx * math.sin(theta), BASE_Z + leaf_h + .03),
                 scale=(r, r, r))

    # 6 shell windows: 2 flanking the door on the central block, 2 on each wing
    win_specs = [  # (x, wall, z_center, w, h, n_lobes, seed)
        (-5.3, wall_c, BASE_Z + 2.0, 1.9, 2.5, 7, 41),
        (5.3, wall_c, BASE_Z + 2.0, 1.9, 2.5, 7, 42),
        (-13.6, wall_wl, BASE_Z + 1.45, 1.55, 2.0, 6, 43),
        (16.8, wall_wr, BASE_Z + 1.45, 1.55, 2.0, 6, 44),
        (-16.9, wall_wl, BASE_Z + 1.25, 1.3, 1.7, 5, 45),
        (13.9, wall_wr, BASE_Z + 1.25, 1.3, 1.7, 5, 46),
    ]
    for x, wall, zc, w, h, n_lobes, seed in win_specs:
        y_front = y_front_c if wall is wall_c else y_front_w
        cut = temp_box("cut_win", w * .95, thick + .6, h * .85, x - w * .475, y_front - .3, zc - h * .40)
        boolean_diff(wall, cut)
        fV, fF, rV, rF = _window_asset(w, h, 1.7, n_lobes, seed, lod)
        fo = master(f"pal_win_frame_{seed}", fV, fF, c, gold)
        fo.location = (x, y_front, zc)
        ro = master(f"pal_win_recess_{seed}", rV, rF, c, glow)
        ro.location = (x, y_front + thick, zc)

    # cornice bead strand along the main roofline (shared sphere, many instances)
    xs = np.linspace(-BODY_X + .3, BODY_X - .3, 46)
    for i, x in enumerate(xs):
        r = .095 + .02 * math.sin(i * 1.7)
        inst(sph, f"pal_cornice_bead_{i}", c, loc=(x, FACADE_Y - .05, ROOF_Z + .05), scale=(r, r, r))

    # arcade of tree-branching columns along the facade, evenly spaced with room for their
    # branches, linked by bead-trimmed arches so they read as a real supporting colonnade
    col_y = FACADE_Y - thick - .60
    xs_one_side = np.arange(2.7, BODY_X - .2, 2.65)
    xs_col = sorted([-x for x in xs_one_side] + list(xs_one_side))
    capitals = []
    for i, x in enumerate(xs_col):
        seed = 50 + i
        V, F, tips = pg.tree_column(ROOF_Z - BASE_Z - .20, trunk_r0=.28, trunk_r1=.22, n_branches=3,
                                     branch_len=1.1, branch_rise=.85, branch_spread=.78,
                                     n_flutes=10, sides=lod_n(lod, 10, 6), seed=seed)
        o = master(f"pal_col_{i}", V, F, c, nacre_shaft)
        o.location = (x, col_y, BASE_Z)
        cap = np.zeros(3)
        for j, (p, t) in enumerate(tips):
            r = .10 + .02 * (j % 2)
            inst(sph, f"pal_col_cap_{i}_{j}", c, loc=(x + p[0], col_y + p[1], BASE_Z + p[2]), scale=(r, r, r))
            cap += p
        capitals.append(np.array([x, col_y, BASE_Z]) + cap / len(tips))

    for i in range(len(capitals) - 1):
        p0, p1 = capitals[i], capitals[i + 1]
        gap = abs(p1[0] - p0[0])
        if gap > 3.1:               # skip the open gap in front of the door
            continue
        mid = (p0 + p1) / 2 + np.array([0, 0, gap * .40])
        arch = pg.bezier3(p0, mid, p1, 24)
        Va, Fa = pg.tube_mesh(arch, .07, sides=8)
        master(f"pal_arch_{i}", Va, Fa, c, gold)
        for k, pt in enumerate(arch[::3]):
            r = .055
            inst(sph, f"pal_arch_bead_{i}_{k}", c, loc=tuple(pt + np.array([0, 0, .09])), scale=(r, r, r))

    # decorative coral trim at the wall feet
    trims = build_trim_cluster(c, pink, fuji, seed=70)
    foot_pts = [(-9.6, FACADE_Y - .2), (-3.2, FACADE_Y - .2), (3.4, FACADE_Y - .2), (9.8, FACADE_Y - .2),
                (-16.0, FACADE_Y - .2), (16.2, FACADE_Y - .2)]
    for i, (x, y) in enumerate(foot_pts):
        s = .55 + .25 * RNG.random()
        inst(trims[i % len(trims)], f"pal_trim_{i}", c, loc=(x, y, BASE_Z),
             rot=(0, 0, RNG.uniform(0, 6.28)), scale=(s, s, s * (.8 + .4 * RNG.random())))
    return c


def temp_wall(name, w, d, h, x0, y0, z0, mat, collection):
    V, F = pg.box(w, d, h, x0=x0, y0=y0, z0=z0)
    return master(name, V, F, collection, mat)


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
    glow = pm.window_glow(strength=5.0)
    gold = pm.gold()

    V, F = pg.box(6.6, BODY_Y1 - FACADE_Y - 1.4, .15, x0=-3.3, y0=FACADE_Y - .05, z0=BASE_Z - .15)
    master("pal_hall_floor", V, F, c, nacre_floor)
    V, F = pg.box(6.2, .5, ROOF_Z - BASE_Z, x0=-3.1, y0=BODY_Y1 - 1.4, z0=BASE_Z)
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

FOCUS_X, FOCUS_Y, FOCUS_Z = 0.0, FACADE_Y + 6.0, 0.0


def _stair_world(P):
    P = np.asarray(P, np.float64)
    x, y, z = P[..., 0], P[..., 1], P[..., 2]
    return np.stack([FOCUS_X + y, FOCUS_Y - x, FOCUS_Z + z], -1)


def build_stair(collection, lod="final"):
    c = sl.coll("palace_stair", collection)
    stone = pm.nacre_worn("pal_nacre_stair2")
    gold = pm.gold()
    pearl_mat = pm.pearl_bead()
    n_steps = 16
    dh = BASE_Z / n_steps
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
        ((-7.4, 26.6, BASE_Z + 3.0), (-3.0, FACADE_Y - .1, ROOF_Z)),
        ((3.0, FACADE_Y - .1, ROOF_Z), (7.1, 26.2, BASE_Z + 3.0)),
        ((-13.4, 19.9, WING_ROOF_Z), (-9.6, FACADE_Y - .1, ROOF_Z)),
        ((9.8, FACADE_Y - .1, ROOF_Z), (13.6, 19.9, WING_ROOF_Z)),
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

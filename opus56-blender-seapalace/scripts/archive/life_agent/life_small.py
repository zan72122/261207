"""life_small.py — courtyard small-life: a plump starfish, tiny snails/bivalves, a few
spilled pearls in the clam's sand, small swaying seaweed tufts, and sparse sparkle motes
caught in the light shafts. All real solid 3D, procedural materials.

    from life_small import build_small; build_small(collection, lod="final", frame=0)
CLI: scripts/bl.sh scripts/life_small.py [--lod preview] [--tag r01] [--save]
"""
import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import sealib as sl
from sealib import ok, material
from life_fish import body_sweep, cap_fan, thin_blade
from life_bubbles import sphere_mesh

RNG_SEED = 909

# keep-clear (SPEC.md / 統括 2026-12-22 09:55 revision) — small items may approach these
# more closely than coral does, but must not sit inside the hero objects themselves.
CLAM_C, CLAM_R = (1.75, 1.75), 0.55
PRINCESS_C, PRINCESS_R = (-0.30, 2.25), 0.55


def _clear(x, y, pad=0.0):
    return (math.hypot(x - CLAM_C[0], y - CLAM_C[1]) > CLAM_R + pad
            and math.hypot(x - PRINCESS_C[0], y - PRINCESS_C[1]) > PRINCESS_R + pad)


def _mesh_only(name, V, F, **kw):
    """build a mesh datablock without leaving the temporary builder object linked anywhere."""
    o = sl.mesh_from(name, V, F, None, **kw)
    me = o.data
    bpy.data.objects.remove(o, do_unlink=True)
    return me


# ------------------------------------------------------------------ (1) starfish
def starfish_mesh(rng, lod="final"):
    rings = 13 if lod == "final" else 7
    sides = 10 if lod == "final" else 6
    n_arms = 5
    base_r = rng.uniform(.026, .032)
    arm_len = rng.uniform(.075, .095)
    V_all, F_all = [], []

    def add(v, f):
        base = sum(len(x) for x in V_all)
        V_all.append(v); F_all.extend([tuple(int(i) + base for i in face) for face in f])

    for i in range(n_arms):
        ang = i * (2 * math.pi / n_arms) + rng.uniform(-.1, .1)
        length = arm_len * rng.uniform(.88, 1.12)
        bend = rng.uniform(-.22, .22)
        arch = rng.uniform(.55, .95)
        droop = rng.uniform(0, .35)
        t = np.linspace(0, 1, rings)
        lx = t * length
        ly = length * .10 * bend * np.sin(t * math.pi)
        lz = length * .16 * arch * np.sin(t * math.pi * .92) - length * .10 * droop * (t ** 3)
        c, s = math.cos(ang), math.sin(ang)
        x = lx * c - ly * s
        y = lx * s + ly * c
        P = np.stack([x, y, lz], -1)
        w = base_r * (0.22 + 0.78 * (1 - t) ** 1.3)
        rx = w
        ry_top = w * 1.18
        ry_bot = w * 0.68
        V, F, nrings, sds = body_sweep(P, rx, ry_top, ry_bot, sides)
        V, Fc = cap_fan(V, (nrings - 1) * sds, sds, P[-1] + np.array([0, 0, w[-1] * .3]))
        add(V, list(F) + Fc)
    # central disc (fleshy mound the arms emerge from)
    th = np.linspace(.08, math.pi - .35, 6 if lod == "final" else 4)
    ph = np.linspace(0, 2 * math.pi, sides, endpoint=False)
    TH, PH = np.meshgrid(th, ph, indexing="ij")
    rr = base_r * 1.55
    dv = np.stack([np.sin(TH) * np.cos(PH) * rr, np.sin(TH) * np.sin(PH) * rr,
                    np.cos(TH) * rr * .55 - rr * .1], -1).reshape(-1, 3)
    df = sl.grid_faces(len(th), sides, closed_v=True)
    add(dv, list(df))
    V = np.vstack(V_all)
    o = sl.mesh_from("starfish", V, F_all, None, smooth=True)
    me = o.data
    bpy.data.objects.remove(o, do_unlink=True)
    return me


def starfish_material():
    m, n = material("starfish")
    geo = n("ShaderNodeTexCoord").outputs["Object"]
    base = ok(.80, .085, 58, "starfish.top")
    under = ok(.86, .05, 65, "starfish.under")
    deep = ok(.64, .095, 45, "starfish.groove")
    z = n("ShaderNodeSeparateXYZ", Vector=n("ShaderNodeTexCoord").outputs["Object"]).outputs[2]
    updown = n.maprange(z, -.03, .025, 0, 1, True)
    col = n.mix(updown, under, base)
    g1 = n("ShaderNodeTexVoronoi", Vector=geo, Scale=240, feature="F1").outputs[0]
    g2 = n("ShaderNodeTexNoise", Vector=geo, Scale=60, Detail=3).outputs[0]
    bump_h = n.math("SUBTRACT", g1, n.math("MULTIPLY", g2, .4))
    col = n.mix(n.math("MULTIPLY", n.maprange(g2, .35, .7, 0, 1, True), .22), col, deep)
    b = n.bump(bump_h, .5, .0012)
    p = n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=.68, Normal=b)
    n.set(p, "Specular IOR Level", .3)
    n.set(p, "Subsurface Weight", .12)
    n.set(p, "Subsurface Radius", (.01, .006, .004))
    n.out(p.outputs[0])
    return m


# ------------------------------------------------------------------ (2) tiny snail + bivalve
def snail_mesh(rng, lod="final"):
    n = 70 if lod == "final" else 36
    turns = rng.uniform(3.2, 4.2)
    r0 = rng.uniform(.006, .009)
    growth = rng.uniform(1.55, 1.9)
    aspect = rng.uniform(1.5, 2.0)
    u = np.linspace(0, 1, n)
    theta = u * turns * 2 * math.pi
    r = r0 * growth ** (theta / (2 * math.pi))
    path = np.stack([r * np.cos(theta), r * np.sin(theta), r * aspect], -1)
    tube_r = np.clip(r * rng.uniform(.42, .52), 0.0008, None)
    V, F = sl.tube(path, tube_r, sides=9 if lod == "final" else 6, cap=True)
    return _mesh_only("snail", V, F)


def scallop_mesh(rng, lod="final"):
    """a shallow ribbed half-shell with real thickness: an outer dome and a slightly
    smaller inner dome, stitched together at the hinge (apex) and at the outer rim."""
    rings = 8 if lod == "final" else 5
    sides = 16 if lod == "final" else 10
    th = np.linspace(.04, math.pi * .46, rings)
    ph = np.linspace(0, 2 * math.pi, sides, endpoint=False)
    TH, PH = np.meshgrid(th, ph, indexing="ij")
    ribs = 13
    ridge = 1 + 0.07 * np.cos(PH * ribs)
    R = rng.uniform(.018, .026)
    thick = R * 0.12

    def dome(Rs):
        r = np.sin(TH) * Rs * ridge
        z = np.cos(TH) * Rs * .42
        return np.stack([r * np.cos(PH), r * np.sin(PH), z], -1).reshape(-1, 3)
    Vout = dome(R)
    Vin = dome(R - thick)
    Fout = sl.grid_faces(rings, sides, closed_v=True)
    Fin = np.asarray(Fout)[:, ::-1]                         # inner surface faces outward (reversed winding)
    n_each = len(Vout)
    V = np.vstack([Vout, Vin])
    F = list(Fout) + [tuple(int(i) + n_each for i in f) for f in Fin]
    j = np.arange(sides); j2 = (j + 1) % sides
    for ring in (0, rings - 1):
        idx = ring * sides
        for k, jj in enumerate(j):
            a, b = idx + jj, idx + j2[k]
            F.append((a, b, b + n_each, a + n_each) if ring == rings - 1 else (b, a, a + n_each, b + n_each))
    return _mesh_only("scallop", V, F)


def shell_material(name, base, rim):
    m, n = material(name)
    geo = n("ShaderNodeTexCoord").outputs["Object"]
    v = n("ShaderNodeTexVoronoi", Vector=geo, Scale=900, feature="F1").outputs[0]
    col = n.mix(n.maprange(v, .4, .8), ok(*base, f"{name}.base"), ok(*rim, f"{name}.rim"))
    b = n.bump(v, .3, .0006)
    p = n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=.55, Normal=b)
    n.set(p, "Specular IOR Level", .4)
    n.out(p.outputs[0])
    return m


# ------------------------------------------------------------------ (3) spilled pearls
def pearl_material():
    m, n = material("spilled_pearl")
    fr = n("ShaderNodeFresnel", IOR=1.53)
    base = ok(.90, .025, 75, "spilled_pearl.base")
    sheen = n.mix(fr.outputs[0], ok(.86, .05, 10), ok(.80, .07, 300))
    col = n.mix(.35, base, sheen)
    p = n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=.16)
    n.set(p, "Specular IOR Level", .6)
    n.set(p, "Sheen Weight", .5)
    n.set(p, "Sheen Tint", ok(.9, .02, 75))
    n.out(p.outputs[0])
    return m


# ------------------------------------------------------------------ (4) seaweed tufts
def seaweed_cluster(rng, lod="final", frame=0, n_blades=6):
    npts = 9 if lod == "final" else 5
    V_all, F_all = [], []

    def add(v, f):
        base = sum(len(x) for x in V_all)
        V_all.append(v); F_all.extend([tuple(int(i) + base for i in face) for face in f])
    for b in range(n_blades):
        ang = rng.uniform(0, 2 * math.pi)
        h = rng.uniform(.09, .17)
        w0 = rng.uniform(.010, .016)
        lean = rng.uniform(.10, .28)
        phase = rng.uniform(0, 6.28)
        sway = 0.12 * math.sin(frame * .025 * (0.8 + 0.1 * b) + phase)
        s = np.linspace(0, 1, npts)
        bend = (lean + sway) * s ** 1.6
        c, sn = math.cos(ang), math.sin(ang)
        lx = bend * c * h
        ly = bend * sn * h
        lz = s * h
        w = w0 * (1 - 0.82 * s)
        root = np.stack([lx - w * sn, ly + w * c, lz], -1)
        tip = np.stack([lx + w * sn, ly - w * c, lz], -1)
        outline = np.vstack([root, tip[::-1]])
        V, F = thin_blade(outline, w0 * .35)
        add(V, F)
    V = np.vstack(V_all)
    return _mesh_only(f"seaweed_{rng.integers(1 << 30)}", V, F_all)


def seaweed_material():
    m, n = material("seaweed")
    geo = n("ShaderNodeTexCoord").outputs["Object"]
    z = n("ShaderNodeSeparateXYZ", Vector=geo).outputs[2]
    col = n.mix(n.maprange(z, 0, .14, 0, 1, True), ok(.50, .095, 148, "seaweed.base"), ok(.70, .075, 126, "seaweed.tip"))
    v = n("ShaderNodeTexNoise", Vector=geo, Scale=40, Detail=3).outputs[0]
    col = n.mix(n.math("MULTIPLY", v, .2), col, ok(.42, .08, 100))
    p = n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=.5)
    n.set(p, "Specular IOR Level", .35)
    n.set(p, "Transmission Weight", .25)
    n.set(p, "Subsurface Weight", .3)
    n.set(p, "Subsurface Radius", (.02, .03, .01))
    n.out(p.outputs[0])
    return m


# ------------------------------------------------------------------ (5) sparkle motes
def sparkle_material():
    m, n = material("sparkle")
    e = n("ShaderNodeEmission", Color=ok(.92, .06, 85, "sparkle.glow"), Strength=3.0)
    g = n("ShaderNodeBsdfGlossy", Roughness=.1, Color=ok(.95, .03, 85))
    mx = n("ShaderNodeMixShader")
    fr = n("ShaderNodeFresnel", IOR=1.4)
    n.link(fr.outputs[0], mx.inputs[0]); n.link(e.outputs[0], mx.inputs[1]); n.link(g.outputs[0], mx.inputs[2])
    n.out(mx.outputs[0])
    return m


# ------------------------------------------------------------------ assembly
def build_small(collection=None, lod="final", frame=0, seed=RNG_SEED):
    import env
    col = collection or sl.coll("life_small")
    rng = np.random.default_rng(seed)
    n_obj = 0

    # starfish — 3, tucked near reef edges, never inside the clam/princess stand
    sf_mat = starfish_material()
    spots = [(-4.6, -3.2), (3.3, -2.0), (-1.1, 10.4)]
    for i, (x, y) in enumerate(spots):
        if not _clear(x, y, .2):
            continue
        me = starfish_mesh(rng, lod)
        me.materials.append(sf_mat)
        o = bpy.data.objects.new(f"starfish_{i}", me)
        col.objects.link(o)
        gz = float(env.sand_height(x, y))
        o.location = (x, y, gz + 0.006)
        o.rotation_euler = (rng.uniform(-.1, .1), rng.uniform(-.1, .1), rng.uniform(0, 6.28))
        sc = rng.uniform(.85, 1.2)
        o.scale = (sc, sc, sc)
        n_obj += 1

    # tiny snails + bivalves scattered as reef-base clutter
    snail_mats = [shell_material("snail_a", (.74, .06, 55), (.60, .05, 300)),
                  shell_material("snail_b", (.70, .05, 70), (.55, .06, 25))]
    scallop_mats = [shell_material("scallop_a", (.86, .035, 40), (.68, .07, 310)),
                    shell_material("scallop_b", (.84, .03, 70), (.66, .06, 15))]
    snail_meshes = [snail_mesh(rng, lod) for _ in range(2)]
    scallop_meshes = [scallop_mesh(rng, lod) for _ in range(2)]
    for m, mt in zip(snail_meshes, snail_mats):
        m.materials.append(mt)
    for m, mt in zip(scallop_meshes, scallop_mats):
        m.materials.append(mt)
    clutter_box = ((-10, 10), (-9, 18))
    k = 0
    for _ in range(16):
        x = rng.uniform(*clutter_box[0]); y = rng.uniform(*clutter_box[1])
        if not _clear(x, y, .15):
            continue
        gz = float(env.sand_height(x, y))
        is_snail = rng.random() < .55
        me = rng.choice(snail_meshes) if is_snail else rng.choice(scallop_meshes)
        o = bpy.data.objects.new(f"shell_{k}", me)
        col.objects.link(o)
        tilt = (rng.uniform(-.5, .5), rng.uniform(-.5, .5), rng.uniform(0, 6.28)) if is_snail else \
               (rng.uniform(-.08, .3), rng.uniform(-.08, .08), rng.uniform(0, 6.28))
        o.location = (x, y, gz + (.001 if is_snail else -.002))
        o.rotation_euler = tilt
        sc = rng.uniform(.7, 1.3)
        o.scale = (sc, sc, sc)
        k += 1
        n_obj += 1

    # spilled pearls in the sand around the clam's pedestal
    pmesh = _mesh_only("spilled_pearl_mesh", *sphere_mesh(6 if lod == "final" else 4, 9 if lod == "final" else 6))
    pmat = pearl_material()
    pmesh.materials.append(pmat)
    n_pearls = 9 if lod == "final" else 5
    for i in range(n_pearls):
        ang = rng.uniform(0, 2 * math.pi)
        rad = rng.uniform(1.0, 2.3)
        x, y = CLAM_C[0] + math.cos(ang) * rad, CLAM_C[1] + math.sin(ang) * rad
        gz = float(env.sand_height(x, y))
        r = rng.uniform(.012, .028)
        o = bpy.data.objects.new(f"spilled_pearl_{i}", pmesh)
        col.objects.link(o)
        o.location = (x, y, gz + r * .55)
        o.scale = (r, r, r)
        o.rotation_euler = tuple(rng.uniform(0, 6.28, 3))
        n_obj += 1

    # small seaweed tufts along the path edges
    sw_mat = seaweed_material()
    tuft_spots = [(-2.4, -6.0), (2.9, -7.4), (-3.0, 4.5), (3.6, 6.8), (-7.5, 15.0)]
    for i, (x, y) in enumerate(tuft_spots):
        if not _clear(x, y, .1):
            continue
        me = seaweed_cluster(rng, lod, frame, n_blades=7 if lod == "final" else 4)
        me.materials.append(sw_mat)
        o = bpy.data.objects.new(f"seaweed_{i}", me)
        col.objects.link(o)
        gz = float(env.sand_height(x, y))
        o.location = (x, y, gz)
        o.rotation_euler = (0, 0, rng.uniform(0, 6.28))
        n_obj += 1

    # sparkle motes, sparse, in the brightest part of the courtyard
    spmesh = _mesh_only("sparkle_mesh", *sphere_mesh(4, 5))
    spmat = sparkle_material()
    spmesh.materials.append(spmat)
    for i in range(22 if lod == "final" else 10):
        x = rng.uniform(-3.5, 4.0); y = rng.uniform(-6.0, 8.0)
        gz = float(env.sand_height(x, y))
        z = gz + rng.uniform(.1, 2.2)
        r = rng.uniform(.0025, .006)
        o = bpy.data.objects.new(f"sparkle_{i}", spmesh)
        col.objects.link(o)
        o.location = (x, y, z)
        o.scale = (r, r, r)
        n_obj += 1

    print(f"[life_small] {n_obj} objects, lod={lod}", flush=True)
    return col


def main():
    a = sl.args()
    lod = a[a.index("--lod") + 1] if "--lod" in a else "final"
    tag = a[a.index("--tag") + 1] if "--tag" in a else "small"
    sl.reset()
    ec = sl.coll("env")
    import env
    env.build(ec)
    c = sl.coll("life_small")
    build_small(c, lod)
    sl.setup_cycles(960, 540, 48)
    cam = sl.camera("cam_clam", (.9, -1.0, 1.1), (1.8, 1.9, .6), 45, fstop=2.8, focus=2.4)
    bpy.context.scene.camera = cam
    sl.render(os.path.join(sl.RENDERS, "dev", f"life_small_{tag}_clam.png"))
    cam2 = sl.camera("cam_wide", (-2.0, -9.6, 1.35), (.9, 10, 4.3), 23)
    bpy.context.scene.camera = cam2
    sl.render(os.path.join(sl.RENDERS, "dev", f"life_small_{tag}_wide.png"))
    if "--save" in a:
        sl.save_blend(sl.next_version("life_small", ".blend", os.path.join(sl.SCENE, "assets")))


if __name__ == "__main__":
    main()

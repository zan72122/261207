"""coral — reef corals, rocks and small fillers for the pearl palace (Blender 5.2.3 / Cycles).

    from coral import build;  build(collection, only=("acro_yellow_a", ...))
CLI:  scripts/bl.sh scripts/coral.py [--preview] [--only a,b]   -> scene/assets/coral_vNN.blend
One collection per species ("coral_<name>"), hero colony at the origin, base z=0 (embeds slightly below).
Geometry comes from coral_grow (cached as cache/coral/<name>.npz, regrown when missing).
"""
import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import sealib as sl
from sealib import ok, material
import coral_grow as cg

# ------------------------------------------------------------------ palettes (OKLCH) — white-light colours
# "tissue" species (coral_mat, driven by the growth attrs tipd/rand/rim/mouth/axial/cavity/occ)
PAL = {
    "acro_yellow": dict(body=(.78, .145, 93), warm=(.72, .140, 84), pale=(.86, .115, 98), tip=(.955, .05, 97), rim=(.90, .10, 98), deep=(.47, .085, 72), dead=(.36, .045, 70)),
    "acro_brown": dict(body=(.60, .090, 65), warm=(.54, .085, 58), pale=(.80, .065, 72), tip=(.88, .050, 75), rim=(.84, .060, 78), deep=(.40, .060, 55), dead=(.33, .035, 60)),
    "cauliflower_pink": dict(body=(.74, .120, 16), warm=(.68, .115, 8), pale=(.88, .055, 22), tip=(.93, .035, 24), rim=(.90, .050, 26), deep=(.50, .080, 10), dead=(.38, .040, 30)),
    "table_pink": dict(body=(.80, .055, 20), warm=(.74, .075, 340), pale=(.90, .035, 25), tip=(.94, .025, 28), rim=(.88, .045, 300), deep=(.55, .060, 310), dead=(.40, .030, 300)),
    "leaf_common": dict(body=(.78, .050, 72), warm=(.70, .070, 60), pale=(.87, .030, 80), tip=(.92, .020, 85), rim=(.80, .070, 170), deep=(.50, .050, 65), dead=(.37, .025, 65)),
    "fan_purple": dict(body=(.66, .095, 303), warm=(.60, .100, 310), pale=(.80, .060, 300), tip=(.88, .035, 295), rim=(.85, .050, 300), deep=(.46, .070, 308), dead=(.34, .030, 300)),
    "tree_big": dict(body=(.55, .035, 68), warm=(.50, .040, 60), pale=(.72, .030, 72), tip=(.82, .040, 75), rim=(.78, .030, 70), deep=(.38, .030, 65), dead=(.30, .020, 65)),
}


PAL["acro_lilac"] = dict(body=(.72, .100, 300), warm=(.66, .110, 312), pale=(.84, .065, 295), tip=(.93, .035, 285), rim=(.88, .050, 295), deep=(.47, .080, 305), dead=(.36, .040, 320))
PAL["acro_peach"] = dict(body=(.77, .125, 45), warm=(.70, .130, 34), pale=(.87, .080, 55), tip=(.945, .040, 70), rim=(.89, .070, 55), deep=(.49, .095, 32), dead=(.37, .045, 50))
PAL["cauliflower_aqua"] = dict(body=(.74, .090, 190), warm=(.66, .090, 205), pale=(.87, .055, 180), tip=(.94, .035, 170), rim=(.89, .050, 180), deep=(.48, .070, 215), dead=(.36, .035, 200))
# same skeleton, different living colour (real reefs do this too)
VARIANT = {"acro_lilac": "acro_yellow_b", "acro_peach": "acro_yellow_a", "cauliflower_aqua": "cauliflower_pink"}


def coral_mat(name, pal, tip_len=.020, tip_pow=1.0, rim=.55, mouth=.25, var=.5, deep_occ=(.20, .62), dead_len=(.10, .19), sss=.22, sss_mm=(3.2, 1.9, .9),
              rough=.62, grain=1.0, grain_mm=.55, hue_noise=9.0, cav=.55, spec=.32, sheen=.12):
    """procedural living-coral shader driven by the vertex attributes tipd, rand, rim, mouth, axial, cavity, occ, alive"""
    m, n = material("coral_" + name)
    c = {k: ok(*v, f"coral.{name}.{k}") for k, v in pal.items()}
    geo = n("ShaderNodeTexCoord").outputs["Object"]
    tipd, rnd, occ = n.attr("tipd"), n.attr("rand"), n.attr("occ")
    def noise(scale, detail=3, rough_=.55, vec=geo):
        return n("ShaderNodeTexNoise", Vector=vec, Scale=scale, Detail=detail, Roughness=rough_).outputs[0]
    n1 = noise(hue_noise, 4); n2 = noise(hue_noise * 7, 3); n3 = noise(420, 2)
    # living tissue colour: branch-to-branch + patchy variation
    v = n.math("ADD", n.math("MULTIPLY", rnd, .55), n.math("MULTIPLY", n1, .75))
    col = n.mix(n.math("MULTIPLY", n.maprange(v, .45, .95, 0, 1, True), var), c["body"], c["warm"])
    col = n.mix(n.math("MULTIPLY", n.maprange(n2, .52, .74, 0, 1, True), var * .7), col, c["pale"])
    # gradient down the branch: paler & yellower outside, algae brown inside
    dd = n.math("ADD", n.maprange(tipd, dead_len[0], dead_len[1], 0, 1, True), n.math("MULTIPLY", n.math("SUBTRACT", n1, .5), .9))
    dl = n.math("MULTIPLY", n.maprange(occ, deep_occ[0], deep_occ[1], 0, 1, True), .85)
    col = n.mix(dl, col, c["deep"])
    dead = n.maprange(dd, .45, .95, 0, 1, True)
    col = n.mix(dead, col, n.mix(n.maprange(n2, .35, .65), c["dead"], c["deep"]))
    live = n.math("SUBTRACT", 1.0, dead)
    # corallites: pale rims, gently deeper calyx (never a dark hole)
    col = n.mix(n.math("MULTIPLY", n.math("MULTIPLY", n.attr("rim"), live), rim), col, c["rim"])
    col = n.mix(n.math("MULTIPLY", n.math("MULTIPLY", n.attr("mouth"), live), mouth), col, c["warm"])
    # growing tip
    td = n.math("ADD", tipd, n.math("MULTIPLY", n.math("SUBTRACT", n2, .5), tip_len * .7))
    td = n.math("MULTIPLY", td, n.maprange(rnd, 0, 1, .8, 1.45))
    tf = n.math("POWER", n.maprange(td, tip_len, tip_len * .12, 0, 1, True), tip_pow)
    col = n.mix(tf, col, c["tip"])
    # soft contact darkening in crevices, tinted (multiply by a warm dark, never grey)
    cv = n.math("MULTIPLY", n.maprange(n.attr("cavity"), .18, .75, 0, 1, True), cav)
    col = n.mix(cv, col, n.mix(1.0, col, ok(.70, .07, 60), "MULTIPLY"))
    col = n.mix(n.maprange(n3, .3, .75, 0, .16), col, c["pale"])
    # sub-millimetre skeleton grain (coenosteum) + polyp fuzz
    g1 = n("ShaderNodeTexVoronoi", Vector=geo, Scale=1000 / (grain_mm * 1.6), feature="F1").outputs[0]
    g2 = noise(1000 / (grain_mm * 3.2), 3, .6)
    h = n.math("ADD", n.math("MULTIPLY", g1, .5), g2)
    b = n.bump(h, .55 * grain, .00045)
    p = n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=n.maprange(n2, .3, .7, rough - .08, rough + .10), Normal=b)
    n.set(p, "Specular IOR Level", spec)
    n.set(p, "Subsurface Weight", n.math("MULTIPLY", n.maprange(dead, 0, 1, 1, .15), sss))
    n.set(p, "Subsurface Radius", sss_mm); n.set(p, "Subsurface Scale", .001)
    n.set(p, "Sheen Weight", sheen); n.set(p, "Sheen Roughness", .45); n.set(p, "Sheen Tint", c["pale"])
    n.out(p.outputs[0])
    return m


def mineral_mat(name, base, patch_a, patch_b, fleck, rough=.85, patch_scale=14, fine_scale=320):
    """rocks, pebbles, shell fragments, sponges — attrs rand/occ/cavity/h, patchy crustose-algae colouring."""
    m, n = material("coral_" + name)
    c = {k: ok(*v, f"coral.{name}.{k}") for k, v in dict(base=base, a=patch_a, b=patch_b, fleck=fleck).items()}
    geo = n("ShaderNodeTexCoord").outputs["Object"]
    rnd, cav, h = n.attr("rand"), n.attr("cavity"), n.attr("h")
    va = n("ShaderNodeTexVoronoi", Vector=geo, Scale=patch_scale, feature="F1").outputs[0]
    vb = n("ShaderNodeTexVoronoi", Vector=geo, Scale=patch_scale * 2.4, feature="F1").outputs[0]
    fine = n("ShaderNodeTexNoise", Vector=geo, Scale=fine_scale, Detail=3, Roughness=.65).outputs[0]
    col = n.mix(n.math("MULTIPLY", n.maprange(va, .5, .78, 0, 1, True), n.maprange(h, .7, .05, 1, .25, True)), c["base"], c["a"])
    col = n.mix(n.math("MULTIPLY", n.maprange(vb, .0, .20, 1, 0, True), .75), col, c["b"])
    col = n.mix(n.math("MULTIPLY", n.math("GREATER_THAN", rnd, .90), .55), col, c["fleck"])
    col = n.mix(n.maprange(cav, .15, .8, 0, .4, True), col, n.mix(1.0, col, ok(.40, .035, 55), "MULTIPLY"))
    col = n.mix(n.maprange(fine, .3, .7, 0, .14), col, c["a"])
    b = n.bump(fine, .5, .0007)
    p = n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=n.maprange(cav, 0, 1, rough - .06, rough + .08, True), Normal=b)
    n.set(p, "Specular IOR Level", .22)
    n.out(p.outputs[0])
    return m


def soft_mat(name, base, tip, rough=.45, sss=.30):
    """soft corals (Sarcophyton/Nephthea lobes) — fleshy, translucent, attrs rand/occ/cavity/h."""
    m, n = material("coral_" + name)
    c = {k: ok(*v, f"coral.{name}.{k}") for k, v in dict(base=base, tip=tip).items()}
    geo = n("ShaderNodeTexCoord").outputs["Object"]
    cav, h = n.attr("cavity"), n.attr("h")
    blotch = n("ShaderNodeTexNoise", Vector=geo, Scale=9, Detail=3).outputs[0]
    col = n.mix(n.maprange(h, .3, 1.0, 0, 1, True), c["base"], c["tip"])
    col = n.mix(n.math("MULTIPLY", n.maprange(blotch, .4, .7, 0, 1, True), .25), col, c["tip"])
    col = n.mix(n.maprange(cav, .1, .7, 0, .3, True), col, ok(base[0] * .55, base[1] * .55 + .01, base[2]))
    fine = n("ShaderNodeTexNoise", Vector=geo, Scale=380, Detail=2).outputs[0]
    b = n.bump(fine, .30, .0006)
    p = n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=rough, Normal=b)
    n.set(p, "Subsurface Weight", sss); n.set(p, "Subsurface Radius", (3.0, 1.6, 1.0)); n.set(p, "Subsurface Scale", .001)
    n.set(p, "Specular IOR Level", .30); n.set(p, "Sheen Weight", .15); n.set(p, "Sheen Roughness", .4); n.set(p, "Sheen Tint", c["tip"])
    n.out(p.outputs[0])
    return m


def brain_mat(name, base, groove, rim, rough=.5, sss=.20):
    """brain/meandroid coral — groove attr (0 ridge .. 1 valley) darkens the sinuous grooves; kept shallow & cute."""
    m, n = material("coral_" + name)
    c = {k: ok(*v, f"coral.{name}.{k}") for k, v in dict(base=base, groove=groove, rim=rim).items()}
    geo = n("ShaderNodeTexCoord").outputs["Object"]
    cav, gv = n.attr("cavity"), n.attr("groove")
    blotch = n("ShaderNodeTexNoise", Vector=geo, Scale=6, Detail=3).outputs[0]
    col = n.mix(n.maprange(blotch, .35, .7, 0, 1, True), c["base"], c["rim"])
    col = n.mix(gv, col, c["groove"])
    col = n.mix(n.maprange(cav, .15, .7, 0, .25, True), col, n.mix(1.0, col, ok(.45, .04, 40), "MULTIPLY"))
    fine = n("ShaderNodeTexNoise", Vector=geo, Scale=240, Detail=2).outputs[0]
    b = n.bump(fine, .35, .0006)
    p = n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=rough, Normal=b)
    n.set(p, "Subsurface Weight", sss); n.set(p, "Subsurface Radius", (2.5, 1.8, 1.0)); n.set(p, "Subsurface Scale", .001)
    n.set(p, "Specular IOR Level", .28)
    n.out(p.outputs[0])
    return m


MATS = {
    "acro_lilac": lambda: coral_mat("acro_lilac", PAL["acro_lilac"]),
    "acro_peach": lambda: coral_mat("acro_peach", PAL["acro_peach"]),
    "cauliflower_aqua": lambda: coral_mat("cauliflower_aqua", PAL["cauliflower_aqua"], tip_len=.012, grain_mm=.35, rough=.58, sss=.28),
    "acro_yellow": lambda: coral_mat("acro_yellow", PAL["acro_yellow"]),
    "acro_brown": lambda: coral_mat("acro_brown", PAL["acro_brown"], tip_len=.028, grain_mm=.8, rough=.68),
    "cauliflower_pink": lambda: coral_mat("cauliflower_pink", PAL["cauliflower_pink"], tip_len=.012, grain_mm=.35, rough=.58, sss=.28),
    "table_pink": lambda: coral_mat("table_pink", PAL["table_pink"], tip_len=.018, grain_mm=.6, rough=.6),
    "leaf_common": lambda: coral_mat("leaf_common", PAL["leaf_common"], tip_len=.016, grain_mm=.7, rough=.65),
    "fan_purple": lambda: coral_mat("fan_purple", PAL["fan_purple"], tip_len=.010, grain_mm=.3, rough=.5, sss=.18),
    "tree_big": lambda: coral_mat("tree_big", PAL["tree_big"], tip_len=.030, grain_mm=1.0, rough=.7),
    "brain_green": lambda: brain_mat("brain_green", (.70, .085, 100), (.42, .055, 35), (.85, .05, 95)),
    "soft_pink": lambda: soft_mat("soft_pink", (.78, .09, 16), (.90, .05, 20)),
    "soft_cream": lambda: soft_mat("soft_cream", (.85, .045, 80), (.93, .025, 85)),
    "sponge_barrel": lambda: mineral_mat("sponge_barrel", (.60, .095, 45), (.50, .09, 40), (.65, .07, 30), (.80, .04, 60), rough=.92, patch_scale=7, fine_scale=180),
    "sponge_tube": lambda: mineral_mat("sponge_tube", (.68, .075, 300), (.60, .07, 295), (.75, .05, 305), (.85, .03, 85), rough=.90, patch_scale=7, fine_scale=180),
    "rock_angular": lambda: mineral_mat("rock_angular", (.52, .030, 55), (.63, .085, 350), (.55, .07, 300), (.82, .028, 82), rough=.88, patch_scale=11),
    "rock_round": lambda: mineral_mat("rock_round", (.60, .028, 65), (.66, .080, 350), (.58, .065, 300), (.84, .025, 82), rough=.80, patch_scale=9),
    "rock_slab": lambda: mineral_mat("rock_slab", (.56, .032, 50), (.64, .080, 348), (.56, .070, 298), (.83, .030, 80), rough=.84, patch_scale=16),
    "shell_frag_a": lambda: mineral_mat("shell_frag_a", (.84, .022, 78), (.80, .04, 350), (.78, .035, 300), (.90, .02, 82), rough=.50, patch_scale=30, fine_scale=700),
    "shell_frag_b": lambda: mineral_mat("shell_frag_b", (.80, .025, 72), (.76, .04, 345), (.75, .035, 300), (.88, .02, 80), rough=.55, patch_scale=34, fine_scale=700),
    "pebble_a": lambda: mineral_mat("pebble_a", (.62, .025, 70), (.58, .03, 55), (.56, .025, 80), (.80, .02, 78), rough=.70, patch_scale=20),
    "pebble_b": lambda: mineral_mat("pebble_b", (.58, .030, 50), (.54, .03, 40), (.52, .025, 70), (.78, .02, 70), rough=.72, patch_scale=18),
}
MAT_OF = {
    "acro_lilac": "acro_lilac", "acro_peach": "acro_peach", "cauliflower_aqua": "cauliflower_aqua",
    "acro_yellow_a": "acro_yellow", "acro_yellow_b": "acro_yellow", "acro_brown_finger": "acro_brown",
    "cauliflower_pink": "cauliflower_pink", "table_pink": "table_pink", "leaf_common": "leaf_common",
    "fan_purple": "fan_purple", "tree_big": "tree_big", "brain_green": "brain_green",
    "soft_pink": "soft_pink", "soft_cream": "soft_cream", "sponge_barrel": "sponge_barrel", "sponge_tube": "sponge_tube",
    "rock_angular": "rock_angular", "rock_round": "rock_round", "rock_slab": "rock_slab",
    "shell_frag_a": "shell_frag_a", "shell_frag_b": "shell_frag_b", "pebble_a": "pebble_a", "pebble_b": "pebble_b",
}
_mats = {}


def get_mat(key):
    if key not in _mats or _mats[key].name not in bpy.data.materials:
        _mats[key] = MATS[key]()
    return _mats[key]


def make(name, parent=None, lod="final"):
    """collection coral_<name> with its hero mesh (lod "final" or "preview", see coral_grow.cached)"""
    c = sl.coll("coral_" + name, parent)
    d = cg.cached(VARIANT.get(name, name), lod)
    o = sl.mesh_from("coral_" + name, d["V"], d["F"], c, attrs=d["attrs"], material=get_mat(MAT_OF[name]))
    return c, o


_shared = {}


def shared_mesh(name, lod="final"):
    """mesh datablock only (instanced by every reef builder in the scene)"""
    k = (name, lod)
    if k not in _shared or _shared[k].name not in bpy.data.meshes:
        c, o = make(name, None, lod)
        _shared[k] = o.data
        bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.collections.remove(c)
    return _shared[k]


ALL = list(MAT_OF)


def build(collection=None, only=None, lod="final", **opts):
    return {n: make(n, collection, lod)[0] for n in (only or ALL)}


def stage(size=.7, sun=5.0, target_z=.2, sand=True, az=-35, el=55, fill=1.0):
    """preview stage: sand floor, warm sun, blue fill"""
    sl.studio((0, 0, target_z), size)
    for l in ("key", "rim"):
        bpy.data.lights[l].energy *= (.25 if l == "key" else .5) * fill
    a, e = math.radians(az), math.radians(el)
    d = (math.sin(a) * math.cos(e) * 5, -math.cos(a) * math.cos(e) * 5, math.sin(e) * 5)
    sl.light("sun", "SUN", d, (0, 0, 0), sun, ok(.96, .045, 85), angle=math.radians(1.6))
    if sand:
        import coral_core as cc
        k = 420; w = 14 * size
        x = np.linspace(-1, 1, k); x = np.sign(x) * np.abs(x) ** 2.2 * w
        X, Y = np.meshgrid(x, x, indexing="ij"); P = np.stack([X, Y, X * 0], -1).reshape(-1, 3)
        z = .012 * cc.fbm(P, 3.5, 3, 5) + .0025 * cc.fbm(P * [1, 2.2, 1], 26, 3, 9)
        P[:, 2] = z
        m, n = material("preview_sand")
        g = n("ShaderNodeTexCoord").outputs["Object"]
        a_ = n("ShaderNodeTexNoise", Vector=g, Scale=900, Detail=2).outputs[0]
        b_ = n("ShaderNodeTexNoise", Vector=g, Scale=14, Detail=4).outputs[0]
        col = n.mix(n.maprange(a_, .35, .68), ok(.90, .025, 85), ok(.76, .045, 75)); col = n.mix(n.maprange(b_, .4, .7, 0, .35), col, ok(.82, .04, 80))
        p = n("ShaderNodeBsdfPrincipled", Base_Color=col, Roughness=.85, Normal=n.bump(a_, .5, .002)); n.out(p.outputs[0])
        sl.mesh_from("preview_sand", P, sl.grid_faces(k, k), sl.coll("_preview"), material=m)


def main():
    a = sl.args()
    only = a[a.index("--only") + 1].split(",") if "--only" in a else None
    lod = a[a.index("--lod") + 1] if "--lod" in a else "final"
    sl.reset()
    build(None, only, lod)
    out = sl.next_version("coral", ".blend", os.path.join(sl.SCENE, "assets"))
    sl.save_blend(out)
    sl.dump_palette("coral")


if __name__ == "__main__":
    main()

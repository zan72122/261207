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
PAL = {
    "acro_yellow": dict(body=(.78, .145, 93), warm=(.72, .140, 84), pale=(.86, .115, 98), tip=(.955, .05, 97), rim=(.90, .10, 98), deep=(.47, .085, 72), dead=(.36, .045, 70)),
}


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


MATS = {
    "acro_yellow": lambda: coral_mat("acro_yellow", PAL["acro_yellow"]),
}
MAT_OF = {"acro_yellow_a": "acro_yellow", "acro_yellow_b": "acro_yellow"}
_mats = {}


def get_mat(key):
    if key not in _mats or _mats[key].name not in bpy.data.materials:
        _mats[key] = MATS[key]()
    return _mats[key]


def make(name, parent=None):
    """collection coral_<name> with its hero mesh"""
    c = sl.coll("coral_" + name, parent)
    d = cg.cached(name)
    o = sl.mesh_from("coral_" + name, d["V"], d["F"], c, attrs=d["attrs"], material=get_mat(MAT_OF[name]))
    return c, o


ALL = list(MAT_OF)


def build(collection=None, only=None, **opts):
    return {n: make(n, collection)[0] for n in (only or ALL)}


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
    sl.reset()
    build(None, only)
    out = sl.next_version("coral", ".blend", os.path.join(sl.SCENE, "assets"))
    sl.save_blend(out)
    sl.dump_palette("coral")


if __name__ == "__main__":
    main()

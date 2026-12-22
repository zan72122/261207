"""palace_materials — procedural shaders for the undersea palace (Blender 5.2.3 / Cycles).
All colour goes through sealib.ok(). Materials read position from the *Object* texture
coordinate, so the same material can be shared by many differently-shaped meshes (each
mesh's own local bounding box gives it a distinct, non-repeating pattern) per SPEC's
mesh-sharing / unique-polygon budget.
"""
import bpy
import sealib as sl
from sealib import ok, material

_cache = {}


def get(name, builder):
    if name not in _cache or _cache[name].name not in bpy.data.materials:
        _cache[name] = builder()
    return _cache[name]


# ------------------------------------------------------------------ nacre (pearl-layer shell/wall)
def nacre(name, wear=0.35, iri=0.55, rough=0.30, band_scale=1.0, freckle=0.0,
          base=(.86, .07, 58), algae=(.74, .05, 350), amber=(.62, .09, 55)):
    def build():
        m, n = material(name)
        geo = n("ShaderNodeTexCoord").outputs["Object"]
        nrm = n("ShaderNodeNewGeometry").outputs["Normal"]
        fres = n("ShaderNodeLayerWeight", Blend=.42).outputs["Fresnel"]

        # growth-line bands: wavy concentric rings following local height with warped phase
        warp = n("ShaderNodeTexNoise", Vector=geo, Scale=1.1 * band_scale, Detail=4, Roughness=.6).outputs[0]
        z = n("ShaderNodeSeparateXYZ", Vector=geo).outputs[2]
        ring_ph = n.math("ADD", n.math("MULTIPLY", z, 14.0 * band_scale), n.math("MULTIPLY", warp, 2.6))
        ring = n("ShaderNodeTexWave", wave_type="RINGS", bands_direction="Z")
        n.set(ring, "Vector", geo); n.set(ring, "Scale", 4.0 * band_scale); n.set(ring, "Distortion", 2.2)
        rings = ring.outputs["Fac"]
        fine = n("ShaderNodeTexNoise", Vector=geo, Scale=60 * band_scale, Detail=3, Roughness=.55).outputs[0]

        col = ok(*base, f"{name}.base")
        c = n.mix(n.maprange(rings, .35, .75, 0, .22, True), col, ok(base[0] * 1.03, base[1] * .8, base[2], f"{name}.ridge"))
        c = n.mix(n.maprange(fine, .3, .8, 0, .10), c, ok(base[0] * .9, base[1] * 1.4, base[2] + 8, f"{name}.fine"))

        if freckle > 0:
            fr = n("ShaderNodeTexVoronoi", Vector=geo, Scale=9 * band_scale, feature="F1").outputs[0]
            fr2 = n("ShaderNodeTexNoise", Vector=geo, Scale=140 * band_scale, Detail=2).outputs[0]
            spot = n.math("MULTIPLY", n.math("GREATER_THAN", fr2, 1 - freckle * .6), n.maprange(fr, 0, .55, 1, 0, True))
            c = n.mix(n.math("MULTIPLY", spot, .85), c, ok(*amber, f"{name}.amber"))

        # interference (iridescent) sheen at grazing angles — three weak hue lobes
        irid = n.ramp(fres, [(.0, (1, 1, 1, 1)), (.45, (1, 1, 1, 1)), (.75, ok(.86, .09, 10, f"{name}.irid_pink")),
                              (.9, ok(.84, .07, 160, f"{name}.irid_green")), (1.0, ok(.86, .08, 310, f"{name}.irid_violet"))])
        c = n.mix(iri, c, n.mix(1.0, c, irid, "MULTIPLY"))

        if wear > 0:
            h = n.maprange(z, -.15, .55, 1, 0, True)
            grime = n("ShaderNodeTexNoise", Vector=geo, Scale=3.2 * band_scale, Detail=4).outputs[0]
            mask = n.math("MULTIPLY", h, n.maprange(grime, .3, .75, 0, 1, True))
            mask = n.math("MULTIPLY", mask, wear)
            c = n.mix(mask, c, ok(*algae, f"{name}.algae"))
            grit = n("ShaderNodeTexNoise", Vector=geo, Scale=240 * band_scale, Detail=3).outputs[0]
            c = n.mix(n.math("MULTIPLY", mask, n.maprange(grit, .4, .7, 0, .5)), c, ok(algae[0] * .8, algae[1], algae[2] - 20, f"{name}.algae_dk"))

        # cavity darkening: real ray-traced AO so rib valleys, cornice undersides and the
        # inside of deep openings read as genuinely darker (not just a uniform pale plane).
        ao = n("ShaderNodeAmbientOcclusion", Distance=.6)
        cavity = n.maprange(ao.outputs["AO"], .55, 1.0, 1, 0, True)
        c = n.mix(n.math("MULTIPLY", cavity, .82),
                  c, ok(base[0] * .38, min(base[1] * 1.3, .12), base[2] - 10, f"{name}.cavity"))

        bump_h = n.math("ADD", n.math("MULTIPLY", rings, .6), n.math("MULTIPLY", fine, .4))
        b = n.bump(bump_h, .18, .01, normal=nrm)
        p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=n.maprange(fine, .3, .7, rough - .05, rough + .12), Normal=b)
        n.set(p, "Specular IOR Level", .42)
        n.set(p, "Sheen Weight", .35); n.set(p, "Sheen Roughness", .35); n.set(p, "Sheen Tint", ok(*base, f"{name}.sheen"))
        n.set(p, "Subsurface Weight", .12); n.set(p, "Subsurface Radius", (.012, .009, .007)); n.set(p, "Subsurface Scale", 1.0)
        n.out(p.outputs[0])
        return m
    return get(name, build)


# ------------------------------------------------------------------ gold filigree
def gold(name="pal_gold"):
    def build():
        m, n = material(name)
        geo = n("ShaderNodeTexCoord").outputs["Object"]
        a = n("ShaderNodeTexNoise", Vector=geo, Scale=55, Detail=4, Roughness=.6).outputs[0]
        b = n("ShaderNodeTexNoise", Vector=geo, Scale=6, Detail=3).outputs[0]
        col = n.mix(n.maprange(b, .4, .7, 0, .18), ok(.80, .12, 85, f"{name}.base"), ok(.86, .09, 90, f"{name}.hi"))
        p = n("ShaderNodeBsdfPrincipled", Base_Color=col, Metallic=1.0,
              Roughness=n.maprange(a, .3, .7, .18, .40))
        n.set(p, "Specular IOR Level", .6)
        n.out(p.outputs[0])
        return m
    return get(name, build)


# ------------------------------------------------------------------ window light (real emissive room surfaces)
def window_glow(name="pal_window_glow", strength=13.0, col=(.86, .13, 75)):
    def build():
        m, n = material(name)
        geo = n("ShaderNodeTexCoord").outputs["Object"]
        f = n("ShaderNodeTexNoise", Vector=geo, Scale=4.0, Detail=3).outputs[0]
        c = n.mix(n.maprange(f, .35, .7, 0, .35), ok(*col, f"{name}.base"), ok(col[0] * 1.03, col[1] * .7, col[2] - 10, f"{name}.hi"))
        e = n("ShaderNodeEmission", Color=c, Strength=strength)
        p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=.6)
        mx = n("ShaderNodeMixShader")
        n.set(mx, 0, .88)
        n.link(p.outputs[0], mx.inputs[1]); n.link(e.outputs[0], mx.inputs[2])
        n.out(mx.outputs[0])
        return m
    return get(name, build)


# ------------------------------------------------------------------ coral trim (small, non-hero decorative growth)
def coral_trim(name, base, tip):
    def build():
        m, n = material(name)
        geo = n("ShaderNodeTexCoord").outputs["Object"]
        z = n("ShaderNodeSeparateXYZ", Vector=geo).outputs[2]
        a = n("ShaderNodeTexNoise", Vector=geo, Scale=40, Detail=4, Roughness=.6).outputs[0]
        g = n("ShaderNodeTexVoronoi", Vector=geo, Scale=10, feature="F1").outputs[0]
        c = n.mix(n.maprange(a, .35, .7, 0, .4), ok(*base, f"{name}.base"), ok(base[0] * 1.08, base[1] * .9, base[2], f"{name}.pale"))
        c = n.mix(n.maprange(z, .2, .85, 0, 1, True), c, ok(*tip, f"{name}.tip"))
        c = n.mix(n.math("MULTIPLY", n.maprange(g, 0, .3, 1, 0, True), .3), c, ok(base[0] * .6, base[1] * .5, base[2] - 20, f"{name}.dk"))
        b = n.bump(a, .3, .004)
        p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=.6, Normal=b)
        n.set(p, "Subsurface Weight", .2); n.set(p, "Subsurface Radius", (.01, .006, .004)); n.set(p, "Subsurface Scale", 1.0)
        n.out(p.outputs[0])
        return m
    return get(name, build)


# ------------------------------------------------------------------ small decorative pearls / beads
def pearl_bead(name="pal_pearl_bead"):
    def build():
        m, n = material(name)
        fres = n("ShaderNodeLayerWeight", Blend=.3).outputs["Fresnel"]
        irid = n.ramp(fres, [(.0, ok(.92, .015, 75, f"{name}.core")), (.55, ok(.92, .015, 75)),
                              (.8, ok(.88, .07, 20, f"{name}.p")), (1.0, ok(.86, .06, 300, f"{name}.v"))])
        p = n("ShaderNodeBsdfPrincipled", Base_Color=irid, Roughness=.16)
        n.set(p, "Specular IOR Level", .55)
        n.set(p, "Sheen Weight", .5); n.set(p, "Sheen Roughness", .25); n.set(p, "Sheen Tint", ok(.92, .02, 75, f"{name}.sheen"))
        n.set(p, "Subsurface Weight", .35); n.set(p, "Subsurface Radius", (.01, .009, .008)); n.set(p, "Subsurface Scale", 1.0)
        n.out(p.outputs[0])
        return m
    return get(name, build)


# ------------------------------------------------------------------ door-sill / stair stone-ish nacre (more worn, matte)
def nacre_worn(name="pal_nacre_stair"):
    return nacre(name, wear=.65, iri=.28, rough=.48, band_scale=.5)

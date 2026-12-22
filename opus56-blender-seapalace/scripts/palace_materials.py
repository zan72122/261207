"""palace_materials.py — nacre walls, coral-coloured roofs, gold trim, lamplit windows."""
import sealib as sl
from sealib import ok, material


def nacre(name, tint, shade, blush, rough=.34):
    """pearl masonry: tinted body, darker hollows, blush of coralline growth near the foot, moving orient at grazing angles"""
    m, n = material("palace_" + name)
    geo = n("ShaderNodeNewGeometry")
    pos = geo.outputs["Position"]
    z = n("ShaderNodeSeparateXYZ", Vector=pos).outputs[2]
    big = n("ShaderNodeTexNoise", Vector=pos, Scale=.55, Detail=5, Roughness=.55).outputs[0]
    mid = n("ShaderNodeTexNoise", Vector=pos, Scale=4.5, Detail=5, Roughness=.6).outputs[0]
    fine = n("ShaderNodeTexNoise", Vector=pos, Scale=30, Detail=3, Roughness=.6).outputs[0]
    c = n.mix(n.maprange(big, .35, .68, 0, 1, True), ok(*tint, f"宮殿・{name}"), ok(*blush, f"宮殿・{name}・色むら"))
    ao = n("ShaderNodeAmbientOcclusion", samples=6, Distance=.9).outputs["AO"]
    c = n.mix(n.maprange(ao, .25, .85, .85, 0, True), c, ok(*shade, f"宮殿・{name}・影"))
    foot = n.math("MULTIPLY", n.maprange(z, 4.5, .2, 0, 1, True), n.maprange(mid, .40, .62, 0, 1, True))
    c = n.mix(n.math("MULTIPLY", foot, .75), c, ok(.66, .095, 5, "宮殿・石灰藻"))
    face = n("ShaderNodeLayerWeight", Blend=.45).outputs["Facing"]
    film = n.ramp(n.math("ADD", face, n.math("MULTIPLY", n.math("SUBTRACT", big, .5), .8)),
                  [(.1, ok(.92, .06, 60)), (.4, ok(.88, .085, 350)), (.65, ok(.86, .085, 300)), (.9, ok(.86, .08, 205))])
    c = n.mix(.30, c, film)
    h = n.math("ADD", n.math("MULTIPLY", mid, 1.0), n.math("MULTIPLY", fine, .35))
    p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=n.maprange(mid, .3, .7, rough - .08, rough + .12), Normal=n.bump(h, .25, .03))
    n.set(p, "Specular IOR Level", .55); n.set(p, "Coat Weight", .35); n.set(p, "Coat Roughness", .15)
    n.out(p.outputs[0])
    return m


def roof(name, crest, groove, glow=.0):
    """enamel-like shell roofs: saturated crest, deep groove (uses the cavity attribute from the geometry)"""
    m, n = material("palace_roof_" + name)
    cv, v = n.attr("cv"), n.attr("v")
    pos = n("ShaderNodeTexCoord").outputs["Object"]
    nz = n("ShaderNodeTexNoise", Vector=pos, Scale=3.0, Detail=5, Roughness=.6).outputs[0]
    k = n.math("ADD", n.maprange(cv, .15, .85, 0, 1, True), n.math("MULTIPLY", n.math("SUBTRACT", nz, .5), .7), clamp=True)
    c = n.mix(k, ok(*groove, f"屋根・{name}・溝"), ok(*crest, f"屋根・{name}"))
    c = n.mix(n.maprange(v, .55, 1.0, 0, .55, True), c, ok(.92, .045, 70, "屋根・先端"))
    face = n("ShaderNodeLayerWeight", Blend=.4).outputs["Facing"]
    c = n.mix(n.math("MULTIPLY", face, .5), c, ok(min(crest[0] + .10, .93), crest[1] * .7, crest[2] - 40))
    p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=.30)
    n.set(p, "Specular IOR Level", .55); n.set(p, "Coat Weight", .5); n.set(p, "Coat Roughness", .12)
    n.out(p.outputs[0])
    return m


def gold():
    m, n = material("palace_gold")
    p = n("ShaderNodeBsdfPrincipled", Base_Color=ok(.80, .125, 82, "宮殿・金"), Metallic=1.0, Roughness=.27)
    n.out(p.outputs[0])
    return m


def window(name="palace_window", power=6.0):
    """lamplight behind thin mother-of-pearl panes: hot heart low in the middle, tracery of darker leads"""
    m, n = material(name)
    px, pz = n.attr("px"), n.attr("pz")
    d = n.math("SQRT", n.math("ADD", n.math("POWER", n.math("MULTIPLY", px, .8), 2.0), n.math("POWER", n.math("MULTIPLY", n.math("SUBTRACT", pz, .38), 1.35), 2.0)))
    c = n.ramp(d, [(.0, ok(.96, .075, 88, "窓あかり・芯")), (.45, ok(.88, .125, 70, "窓あかり")), (1.0, ok(.68, .145, 45, "窓あかり・縁"))])
    # scalloped leads
    fan = n.math("ABSOLUTE", n.math("SINE", n.math("MULTIPLY", n.math("ARCTAN2", px, n.math("ADD", pz, .02)), 7.0)))
    rings = n.math("ABSOLUTE", n.math("SINE", n.math("MULTIPLY", n.math("SQRT", n.math("ADD", n.math("POWER", px, 2.0), n.math("POWER", n.math("MULTIPLY", pz, 1.8), 2.0))), 9.0)))
    lead = n.math("MINIMUM", n.maprange(fan, .06, .16, .12, 1, True), n.maprange(rings, .06, .20, .12, 1, True))
    e = n("ShaderNodeEmission", Color=c, Strength=n.math("MULTIPLY", n.math("MULTIPLY", lead, n.maprange(d, 0, 1.1, 1, .35)), power))
    n.out(e.outputs[0])
    return m

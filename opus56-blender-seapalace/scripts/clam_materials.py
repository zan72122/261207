"""clam_materials.py — shell (fluted outside / nacre inside), satin frills, glowing pearl."""
import bpy
import sealib as sl
from sealib import ok, material


def orient(n, base, strength=.55, scale=1.0, lum=.90, chroma=.075):
    """thin-film 'orient' of nacre: hue slides with the viewing angle and drifts slowly over the surface"""
    pos = n("ShaderNodeTexCoord").outputs["Object"]
    fac = n("ShaderNodeLayerWeight", Blend=.5).outputs["Facing"]
    drift = n("ShaderNodeTexNoise", Vector=pos, Scale=2.1 * scale, Detail=3, Roughness=.5, Distortion=.8).outputs[0]
    x = n.math("ADD", fac, n.math("MULTIPLY", n.math("SUBTRACT", drift, .5), 1.1))
    film = n.ramp(x, [(.05, ok(lum, chroma, 50, "真珠層・杏")), (.28, ok(lum, chroma, 8, "真珠層・桃")), (.50, ok(lum, chroma, 315, "真珠層・藤")),
                      (.72, ok(lum, chroma, 225, "真珠層・水")), (.95, ok(lum, chroma, 165, "真珠層・若緑"))])
    return n.mix(strength, base, film)


def shell(name="clam_shell", deep=0.0):
    """deep > 0 gives the more saturated coral version used on the palace pediment"""
    m, n = material(name)
    s, out, rb, g = (n.attr(k) for k in ("sh_s", "sh_out", "sh_rib", "sh_grow"))
    pos = n("ShaderNodeTexCoord").outputs["Object"]
    mott = n("ShaderNodeTexNoise", Vector=pos, Scale=7, Detail=6, Roughness=.6).outputs[0]
    fine = n("ShaderNodeTexNoise", Vector=pos, Scale=70, Detail=4, Roughness=.6).outputs[0]
    # ---- outside: coral crests, cream grooves, darker growth bands
    crest = n.mix(n.maprange(rb, .15, .85, 0, 1, True), ok(.90, .035, 70, "貝殻外・溝"), ok(.74, .125, 32, "貝殻外・肋"))
    band = n.maprange(n("ShaderNodeTexNoise", noise_dimensions="1D", W=g, Scale=1.0, Detail=2).outputs[0], .40, .62, 0, 1, True)
    oc = n.mix(n.math("MULTIPLY", band, .55), crest, ok(.80, .080, 20, "貝殻外・成長帯"))
    oc = n.mix(n.maprange(mott, .50, .72, 0, .35, True), oc, ok(.86, .045, 80, "貝殻外・白化"))
    # ---- inside: warm lip -> ivory -> cool nacre in the depth of the bowl
    ic = n.ramp(s, [(.0, ok(.80, .055, 300, "貝殻内・奥")), (.38, ok(.88, .035, 330, "貝殻内・中")), (.72, ok(.91, .040, 48, "貝殻内・象牙")), (.95, ok(.82, .090, 28, "貝殻内・縁"))])
    ic = orient(n, ic, .58, 1.0, .86, .10)
    if deep:
        ic = n.mix(deep, ic, n.ramp(rb, [(.0, ok(.62, .150, 20, "破風・溝")), (.55, ok(.80, .110, 32, "破風・肋")), (1.0, ok(.90, .060, 60, "破風・峰"))]))
    c = n.mix(n.maprange(out, .15, .85, 0, 1, True), ic, oc)
    rough = n.mix(out, (.26, .26, .26, 1), (.55, .55, .55, 1))
    rough = n.math("ADD", rough, n.maprange(fine, .3, .7, -.05, .07))
    ring = n("ShaderNodeTexNoise", noise_dimensions="1D", W=n.math("MULTIPLY", g, 9), Scale=1.0, Detail=3).outputs[0]
    h = n.math("ADD", n.math("MULTIPLY", ring, .6), n.math("MULTIPLY", fine, n.maprange(out, 0, 1, .10, .8)))
    p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=rough, Normal=n.bump(h, .22, .006))
    n.set(p, "Specular IOR Level", .5)
    n.set(p, "Coat Weight", n.maprange(out, .2, .8, .45, 0)); n.set(p, "Coat Roughness", .12)
    n.set(p, "Subsurface Weight", .22); n.set(p, "Subsurface Radius", (1.0, .62, .48)); n.set(p, "Subsurface Scale", .02)
    n.out(p.outputs[0])
    return m


def satin():
    """frills: thin silk, light comes through; coral-pink base to pale wisteria lip"""
    m, n = material("clam_satin")
    t, lay = n.attr("fr_t"), n.attr("fr_layer")
    pos = n("ShaderNodeTexCoord").outputs["Object"]
    root = n.mix(lay, ok(.74, .115, 12, "ひだ・奥"), ok(.80, .085, 335, "ひだ・外奥"))
    lip = n.mix(lay, ok(.90, .050, 20, "ひだ・縁"), ok(.89, .048, 318, "ひだ・外縁"))
    c = n.mix(n.maprange(t, .10, .92, 0, 1, True), root, lip)
    weave = n("ShaderNodeTexNoise", Vector=pos, Scale=260, Detail=2).outputs[0]
    nor = n.bump(weave, .05, .001)
    p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=.38, Normal=nor)
    n.set(p, "Specular IOR Level", .45); n.set(p, "Anisotropic", .5)
    n.set(p, "Sheen Weight", .45); n.set(p, "Sheen Roughness", .35); n.set(p, "Sheen Tint", ok(.93, .035, 20))
    tr = n("ShaderNodeBsdfTranslucent", Color=c, Normal=nor)
    mx = n("ShaderNodeMixShader", Fac=.34)
    n.link(p.outputs[0], mx.inputs[1]); n.link(tr.outputs[0], mx.inputs[2])
    n.out(mx.outputs[0])
    return m


def pearl(name="clam_pearl", glow=.95, warm=True):
    """glowing pearl: deep soft body light, sharp coat highlight over a broad one, orient colours at the edge"""
    m, n = material(name)
    base = ok(.90, .038, 48, "真珠・地") if warm else ok(.89, .030, 70, "小真珠・地")
    c = orient(n, base, .62, 1.6, .88, .11)
    p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=.30)
    n.set(p, "Specular IOR Level", .6)
    n.set(p, "Coat Weight", 1.0); n.set(p, "Coat Roughness", .045); n.set(p, "Coat IOR", 1.55)
    n.set(p, "Subsurface Weight", .55); n.set(p, "Subsurface Radius", (1.0, .75, .6)); n.set(p, "Subsurface Scale", .05 if warm else .006)
    if glow > 0:
        face = n("ShaderNodeLayerWeight", Blend=.35).outputs["Facing"]
        ec = n.ramp(face, [(.0, ok(.94, .060, 72, "真珠・芯の光")), (.55, ok(.88, .080, 35, "真珠・中の光")), (1.0, ok(.80, .095, 345, "真珠・縁の光"))])
        n.set(p, "Emission Color", ec)
        n.set(p, "Emission Strength", n.math("MULTIPLY", n.maprange(face, 0, 1, 1.0, .45), glow))
    n.out(p.outputs[0])
    return m

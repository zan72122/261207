"""clam_materials — procedural shaders for the pearl oyster, its mantle, pearl and pedestal.
All colour goes through sealib.ok(). Shaders read the *Object* texture coordinate so the
same material definition can be shared across the lower/upper valve, the pedestal rocks and
the small scattered shells without baking any position into the geometry.
"""
import bpy
import sealib as sl
from sealib import ok, material, NT
import palace_materials as pm

_cache = {}


def get(name, builder):
    if name not in _cache or _cache[name].name not in bpy.data.materials:
        _cache[name] = builder()
    return _cache[name]


def _polar(n, geo):
    xyz = n("ShaderNodeSeparateXYZ", Vector=geo)
    x, y, z = xyz.outputs[0], xyz.outputs[1], xyz.outputs[2]
    r = n.math("SQRT", n.math("ADD", n.math("MULTIPLY", x, x), n.math("MULTIPLY", y, y)))
    theta = n.math("ARCTAN2", x, y)
    return x, y, z, r, theta


# ------------------------------------------------------------------ outer shell (calcareous, ribbed)
def shell_outer(name, r0=1.3, rib_k=30, rough_tone=(.88, .028, 80), algae_pink=(.82, .05, 18), algae_wisteria=(.76, .045, 300)):
    def build():
        m, n = material(name)
        geo = n("ShaderNodeTexCoord").outputs["Object"]
        _, _, z, r, theta = _polar(n, geo)
        point = n("ShaderNodeNewGeometry").outputs["Pointiness"]
        rn = n.maprange(r, 0, r0, 0, 1, True)

        fine = n.math("SINE", n.math("ADD", n.math("MULTIPLY", theta, float(rib_k)),
                                      n.math("MULTIPLY", n("ShaderNodeTexNoise", Vector=geo, Scale=2.2, Detail=3).outputs[0], 1.4)))
        grain = n("ShaderNodeTexNoise", Vector=geo, Scale=260, Detail=4, Roughness=.65).outputs[0]
        crust = n("ShaderNodeTexVoronoi", Vector=geo, Scale=9.5, feature="F1").outputs[0]

        base = ok(*rough_tone, f"{name}.base")
        c = n.mix(n.math("MULTIPLY", n.maprange(fine, -1, 1, 0, 1), .14 * n.maprange(rn, .05, 1, 0, 1)),
                   base, ok(rough_tone[0] * .96, rough_tone[1] * 1.1, rough_tone[2], f"{name}.rib_shadow"))
        c = n.mix(n.maprange(grain, .4, .75, 0, .16), c, ok(rough_tone[0] * .90, rough_tone[1] * 1.3, rough_tone[2] - 4, f"{name}.grit"))

        algae_mask = n.math("MULTIPLY", n.maprange(crust, .15, .55, 1, 0, True), n.maprange(point, .35, .85, 0, 1, True))
        c = n.mix(n.math("MULTIPLY", algae_mask, .55), c, ok(*algae_pink, f"{name}.algae_pink"))
        wist_mask = n.math("MULTIPLY", n.maprange(n("ShaderNodeTexNoise", Vector=geo, Scale=5.5, Detail=3).outputs[0], .5, .8, 0, 1, True),
                            n.maprange(point, .3, .8, 0, 1, True))
        c = n.mix(n.math("MULTIPLY", wist_mask, .4), c, ok(*algae_wisteria, f"{name}.algae_wisteria"))

        lam = n.attr("clam_lam")
        lamfrac = n.math("SUBTRACT", lam, n.math("FLOOR", lam))
        shelf = n.math("POWER", lamfrac, 2.2)
        c = n.mix(n.math("MULTIPLY", shelf, .10), c, ok(rough_tone[0] * .92, rough_tone[1], rough_tone[2] - 6, f"{name}.shelf"))

        bump_h = n.math("ADD", n.math("MULTIPLY", fine, .35), n.math("MULTIPLY", grain, .5))
        b = n.bump(bump_h, .38, .006)
        p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=n.maprange(grain, .3, .8, .62, .88), Normal=b)
        n.set(p, "Specular IOR Level", .28)
        n.out(p.outputs[0])
        return m
    return get(name, build)


def shell_rim(name, outer_tone=(.88, .028, 80), inner_tone=(.90, .025, 75)):
    def build():
        m, n = material(name)
        geo = n("ShaderNodeTexCoord").outputs["Object"]
        lam = n.attr("clam_lam")
        band = n.math("SINE", n.math("MULTIPLY", lam, 6.28))
        c = n.mix(n.maprange(band, -1, 1, .25, .75), ok(*outer_tone, f"{name}.o"), ok(*inner_tone, f"{name}.i"))
        noise = n("ShaderNodeTexNoise", Vector=geo, Scale=180, Detail=3).outputs[0]
        p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=n.maprange(noise, .3, .7, .4, .6))
        n.set(p, "Specular IOR Level", .4)
        n.out(p.outputs[0])
        return m
    return get(name, build)


def shell_inner(name, **kw):
    """the visible-when-open nacre bowl -- reuse the palace's nacre recipe (same material family
    as the palace walls, since both are literally mother-of-pearl)."""
    d = dict(wear=.08, iri=.62, rough=.22, band_scale=1.4, freckle=0.0,
             base=(.91, .022, 76), algae=(.80, .035, 345), amber=(.66, .08, 55))
    d.update(kw)
    return pm.nacre(name, **d)


# ------------------------------------------------------------------ hinge ligament
def ligament(name="clam_ligament"):
    def build():
        m, n = material(name)
        geo = n("ShaderNodeTexCoord").outputs["Object"]
        noise = n("ShaderNodeTexNoise", Vector=geo, Scale=40, Detail=4, Roughness=.6).outputs[0]
        c = n.mix(n.maprange(noise, .35, .7, 0, 1), ok(.52, .07, 55, f"{name}.dk"), ok(.62, .09, 60, f"{name}.lt"))
        p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=.75)
        n.set(p, "Specular IOR Level", .2)
        n.out(p.outputs[0])
        return m
    return get(name, build)


# ------------------------------------------------------------------ mantle (cloth-like, never fleshy)
def mantle(name="clam_mantle", tone=(.90, .045, 20), tone_edge=(.82, .06, 300)):
    def build():
        m, n = material(name)
        geo = n("ShaderNodeTexCoord").outputs["Object"]
        z = n("ShaderNodeSeparateXYZ", Vector=geo).outputs[2]
        point = n("ShaderNodeNewGeometry").outputs["Pointiness"]
        fold = n("ShaderNodeTexNoise", Vector=geo, Scale=6.0, Detail=5, Roughness=.55).outputs[0]
        weave = n("ShaderNodeTexNoise", Vector=geo, Scale=180, Detail=3).outputs[0]
        c = n.mix(n.maprange(z, -.08, .14, 0, 1, True), ok(*tone, f"{name}.base"), ok(*tone_edge, f"{name}.edge"))
        c = n.mix(n.math("MULTIPLY", n.maprange(fold, .4, .75, 0, 1, True), .18), c, ok(tone[0] * .88, tone[1], tone[2], f"{name}.foldshadow"))
        c = n.mix(n.math("MULTIPLY", n.maprange(point, .4, .9, 0, 1, True), .12), c, ok(min(tone[0] * 1.08, .97), tone[1] * .6, tone[2], f"{name}.ridgelit"))
        h = n.math("ADD", n.math("MULTIPLY", fold, .7), n.math("MULTIPLY", weave, .3))
        b = n.bump(h, .22, .006)
        p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=.52, Normal=b)
        n.set(p, "Specular IOR Level", .22)
        n.set(p, "Sheen Weight", .55); n.set(p, "Sheen Roughness", .4); n.set(p, "Sheen Tint", ok(.95, .02, 80, f"{name}.sheen"))
        n.set(p, "Subsurface Weight", .10); n.set(p, "Subsurface Radius", (.01, .008, .009)); n.set(p, "Subsurface Scale", 1.0)
        n.out(p.outputs[0])
        return m
    return get(name, build)


# ------------------------------------------------------------------ pearl (glass/plastic is a FAIL)
def pearl(name="clam_pearl", glow=0.55, base=(.93, .018, 78)):
    def build():
        m, n = material(name)
        geo = n("ShaderNodeTexCoord").outputs["Generated"]
        fres = n("ShaderNodeLayerWeight", Blend=.38).outputs["Fresnel"]
        swirl = n("ShaderNodeTexNoise", Vector=geo, Scale=3.0, Detail=3, Roughness=.5).outputs[0]
        c = ok(*base, f"{name}.base")
        c = n.mix(n.maprange(swirl, .4, .65, 0, .06), c, ok(base[0] * 1.02, base[1] * 1.6, base[2], f"{name}.swirl"))
        irid = n.ramp(fres, [(.0, (1, 1, 1, 1)), (.55, (1, 1, 1, 1)), (.78, ok(.90, .07, 8, f"{name}.irid_pink")),
                              (.90, ok(.88, .06, 165, f"{name}.irid_green")), (1.0, ok(.90, .07, 312, f"{name}.irid_violet"))])
        c = n.mix(.7, c, n.mix(1.0, c, irid, "MULTIPLY"))
        p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=.10)
        n.set(p, "Specular IOR Level", .55)
        n.set(p, "Coat Weight", .6); n.set(p, "Coat Roughness", .32)
        n.set(p, "Subsurface Weight", .55); n.set(p, "Subsurface Radius", (.065, .05, .04)); n.set(p, "Subsurface Scale", 1.0)
        emi = n("ShaderNodeEmission", Color=ok(.90, .05, 78, f"{name}.glow"), Strength=glow)
        mx = n("ShaderNodeAddShader")
        n.link(p.outputs[0], mx.inputs[0]); n.link(emi.outputs[0], mx.inputs[1])
        n.out(mx.outputs[0])
        return m
    return get(name, build)


def small_pearl(name="clam_pearl_small", tint=78):
    def build():
        m, n = material(name)
        fres = n("ShaderNodeLayerWeight", Blend=.4).outputs["Fresnel"]
        irid = n.ramp(fres, [(.0, (1, 1, 1, 1)), (.6, (1, 1, 1, 1)), (1.0, ok(.88, .06, 20 + tint * .4, f"{name}.irid"))])
        c = n.mix(.6, ok(.90, .02, tint, f"{name}.base"), n.mix(1.0, ok(.90, .02, tint), irid, "MULTIPLY"))
        p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=.14)
        n.set(p, "Specular IOR Level", .5)
        n.set(p, "Subsurface Weight", .3); n.set(p, "Subsurface Radius", (.02, .016, .013)); n.set(p, "Subsurface Scale", 1.0)
        n.out(p.outputs[0])
        return m
    return get(name, build)


# ------------------------------------------------------------------ pedestal rock + residents
def rock(name="clam_rock", tone=(.64, .028, 68)):
    def build():
        m, n = material(name)
        geo = n("ShaderNodeTexCoord").outputs["Object"]
        a = n("ShaderNodeTexNoise", Vector=geo, Scale=3.2, Detail=5, Roughness=.65).outputs[0]
        v = n("ShaderNodeTexVoronoi", Vector=geo, Scale=14, feature="F1").outputs[0]
        fine = n("ShaderNodeTexNoise", Vector=geo, Scale=180, Detail=4).outputs[0]
        c = n.mix(n.maprange(a, .35, .7, 0, 1), ok(*tone, f"{name}.dk"), ok(tone[0] * 1.2, tone[1] * .7, tone[2] + 5, f"{name}.lt"))
        c = n.mix(n.math("MULTIPLY", n.maprange(v, .1, .4, 1, 0, True), .5), c, ok(.82, .045, 18, f"{name}.algae_pink"))
        c = n.mix(n.math("MULTIPLY", n.maprange(fine, .4, .7, 0, 1, True), .12), c, ok(tone[0] * .85, tone[1], tone[2], f"{name}.grit"))
        h = n.math("ADD", n.math("MULTIPLY", a, .5), n.math("MULTIPLY", v, -.4))
        p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=.85, Normal=n.bump(h, .55, .004))
        n.set(p, "Specular IOR Level", .22)
        n.out(p.outputs[0])
        return m
    return get(name, build)


def starfish(name="clam_starfish", tone=(.78, .095, 42)):
    def build():
        m, n = material(name)
        geo = n("ShaderNodeTexCoord").outputs["Object"]
        a = n("ShaderNodeTexNoise", Vector=geo, Scale=14, Detail=3, Roughness=.55).outputs[0]
        nub = n("ShaderNodeTexVoronoi", Vector=geo, Scale=55, feature="F1").outputs[0]
        c = n.mix(n.maprange(a, .4, .7, 0, 1), ok(*tone, f"{name}.base"), ok(tone[0] * 1.08, tone[1] * .8, tone[2] + 8, f"{name}.pale"))
        p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=.6, Normal=n.bump(nub, .18, .0035))
        n.set(p, "Specular IOR Level", .3)
        n.set(p, "Subsurface Weight", .15); n.set(p, "Subsurface Radius", (.01, .007, .005)); n.set(p, "Subsurface Scale", 1.0)
        n.out(p.outputs[0])
        return m
    return get(name, build)


def snail(name="clam_snail", tone=(.86, .035, 78), band=(.64, .09, 55)):
    def build():
        m, n = material(name)
        geo = n("ShaderNodeTexCoord").outputs["Object"]
        z = n("ShaderNodeSeparateXYZ", Vector=geo).outputs[2]
        stripe = n("ShaderNodeTexWave", wave_type="BANDS", bands_direction="Z", Vector=geo, Scale=9.0, Distortion=1.1).outputs["Fac"]
        c = n.mix(n.maprange(stripe, .4, .6, 0, .7), ok(*tone, f"{name}.base"), ok(*band, f"{name}.band"))
        p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=.45)
        n.set(p, "Specular IOR Level", .4)
        n.out(p.outputs[0])
        return m
    return get(name, build)

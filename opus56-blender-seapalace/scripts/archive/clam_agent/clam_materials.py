"""clam_materials — procedural shaders for the pearl oyster, its mantle, pearl and pedestal.
All colour goes through sealib.ok(). Shaders read the *Object* texture coordinate so the
same material definition can be shared across the lower/upper valve, the pedestal rocks and
the small scattered shells without baking any position into the geometry.
"""
import bpy
import sealib as sl
from sealib import ok, material, NT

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
def shell_outer(name, r0=2.2, rib_k=30, rough_tone=(.78, .060, 68), algae_pink=(.72, .085, 18), algae_wisteria=(.68, .070, 300)):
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
        ribfac = n.math("MULTIPLY", n.math("MULTIPLY", n.maprange(fine, -1, 1, 0, 1), n.maprange(rn, .05, 1, 0, 1)), .14)
        c = n.mix(ribfac, base, ok(rough_tone[0] * .96, rough_tone[1] * 1.1, rough_tone[2], f"{name}.rib_shadow"))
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


def shell_rim(name, outer_tone=(.78, .060, 68), inner_tone=(.86, .030, 72)):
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


def shell_inner(name, deep=(.86, .025, 78), edge=(.84, .045, 68), r0=2.2):
    """the visible-when-open nacre bowl: silvery deep near the hinge -> stronger angle-shifting
    interference colour towards the free margin, same Fresnel-ramp trick as the palace walls
    (palace_materials.nacre) but driven by Object Y (our local hinge->margin axis) instead of
    Z, since this mesh's local frame is not a wall's."""
    def build():
        m, n = material(name)
        geo = n("ShaderNodeTexCoord").outputs["Object"]
        y = n("ShaderNodeSeparateXYZ", Vector=geo).outputs[1]
        fres = n("ShaderNodeLayerWeight", Blend=.40).outputs["Fresnel"]
        depth = n.maprange(y, 0.05 * r0, 0.85 * r0, 0, 1, True)

        warp = n("ShaderNodeTexNoise", Vector=geo, Scale=1.3, Detail=4, Roughness=.6).outputs[0]
        ring = n("ShaderNodeTexWave", wave_type="RINGS", rings_direction="Y", Vector=geo, Scale=3.0, Distortion=1.8).outputs["Fac"]
        fine = n("ShaderNodeTexNoise", Vector=geo, Scale=55, Detail=3, Roughness=.55).outputs[0]

        c = n.mix(depth, ok(*edge, f"{name}.edge"), ok(*deep, f"{name}.deep"))
        c = n.mix(n.maprange(ring, .35, .75, 0, .16, True), c, ok(edge[0] * 1.02, edge[1] * .8, edge[2], f"{name}.ridge"))
        c = n.mix(n.maprange(fine, .3, .8, 0, .08), c, ok(edge[0] * .9, edge[1] * 1.4, edge[2] + 8, f"{name}.fine"))

        irid_amt = n.math("MULTIPLY", depth, .8)
        irid = n.ramp(fres, [(.0, (1, 1, 1, 1)), (.42, (1, 1, 1, 1)), (.72, ok(.88, .08, 10, f"{name}.irid_pink")),
                              (.87, ok(.86, .07, 162, f"{name}.irid_green")), (1.0, ok(.88, .08, 312, f"{name}.irid_violet"))])
        c = n.mix(irid_amt, c, n.mix(1.0, c, irid, "MULTIPLY"))

        b = n.bump(n.math("ADD", n.math("MULTIPLY", ring, .6), n.math("MULTIPLY", fine, .4)), .14, .009)
        p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=n.maprange(fine, .3, .7, .18, .30), Normal=b)
        n.set(p, "Specular IOR Level", .45)
        n.set(p, "Sheen Weight", .3); n.set(p, "Sheen Roughness", .3); n.set(p, "Sheen Tint", ok(*edge, f"{name}.sheen"))
        n.set(p, "Subsurface Weight", .14); n.set(p, "Subsurface Radius", (.013, .010, .008)); n.set(p, "Subsurface Scale", 1.0)
        n.out(p.outputs[0])
        return m
    return get(name, build)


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
def mantle(name="clam_mantle", tone=(.83, .055, 28), tone_edge=(.68, .095, 24)):
    def build():
        m, n = material(name)
        geo = n("ShaderNodeTexCoord").outputs["Object"]
        z = n("ShaderNodeSeparateXYZ", Vector=geo).outputs[2]
        point = n("ShaderNodeNewGeometry").outputs["Pointiness"]
        fold = n("ShaderNodeTexNoise", Vector=geo, Scale=6.0, Detail=5, Roughness=.55).outputs[0]
        weave = n("ShaderNodeTexNoise", Vector=geo, Scale=180, Detail=3).outputs[0]
        c = n.mix(n.maprange(z, .02, .12, 0, 1, True), ok(*tone, f"{name}.base"), ok(*tone_edge, f"{name}.edge"))
        c = n.mix(n.math("MULTIPLY", n.maprange(fold, .4, .75, 0, 1, True), .18), c, ok(tone[0] * .88, tone[1], tone[2], f"{name}.foldshadow"))
        c = n.mix(n.math("MULTIPLY", n.maprange(point, .4, .9, 0, 1, True), .12), c, ok(min(tone[0] * 1.08, .87), tone[1] * .6, tone[2], f"{name}.ridgelit"))
        h = n.math("ADD", n.math("MULTIPLY", fold, .7), n.math("MULTIPLY", weave, .3))
        b = n.bump(h, .22, .006)
        p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=.52, Normal=b)
        n.set(p, "Specular IOR Level", .22)
        n.set(p, "Sheen Weight", .55); n.set(p, "Sheen Roughness", .4); n.set(p, "Sheen Tint", ok(.86, .035, 65, f"{name}.sheen"))
        n.set(p, "Subsurface Weight", .10); n.set(p, "Subsurface Radius", (.01, .008, .009)); n.set(p, "Subsurface Scale", 1.0)
        n.out(p.outputs[0])
        return m
    return get(name, build)


# ------------------------------------------------------------------ pearl (glass/plastic is a FAIL)
def pearl(name="clam_pearl", glow=0.18, base=(.87, .040, 40)):
    """ivory-pink base (never pure white), weak grazing pink/green iridescence, a soft
    double highlight (base specular + a separately-rough Coat layer), real subsurface
    diffusion, and only a faint self-glow -- the room's point light does the illuminating."""
    def build():
        m, n = material(name)
        geo = n("ShaderNodeTexCoord").outputs["Generated"]
        fres = n("ShaderNodeLayerWeight", Blend=.38).outputs["Fresnel"]
        swirl = n("ShaderNodeTexNoise", Vector=geo, Scale=3.0, Detail=3, Roughness=.5).outputs[0]
        c = ok(*base, f"{name}.base")
        c = n.mix(n.maprange(swirl, .4, .65, 0, .08), c, ok(base[0] * 1.03, base[1] * .5, base[2] + 30, f"{name}.swirl"))
        irid = n.ramp(fres, [(.0, (1, 1, 1, 1)), (.42, (1, 1, 1, 1)), (.70, ok(.84, .11, 6, f"{name}.irid_pink")),
                              (.86, ok(.82, .10, 150, f"{name}.irid_green")), (1.0, ok(.84, .09, 305, f"{name}.irid_violet"))])
        c = n.mix(.85, c, n.mix(1.0, c, irid, "MULTIPLY"))
        p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=.12)
        n.set(p, "Specular IOR Level", .5)
        n.set(p, "Coat Weight", .55); n.set(p, "Coat Roughness", .34)
        n.set(p, "Subsurface Weight", .5); n.set(p, "Subsurface Radius", (.07, .05, .045)); n.set(p, "Subsurface Scale", 1.0)
        emi = n("ShaderNodeEmission", Color=ok(.86, .05, 45, f"{name}.glow"), Strength=glow)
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
def rock(name="clam_rock", tone=(.58, .038, 62)):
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


def coral_fragment(name="clam_coral_frag", tone=(.80, .045, 35)):
    """a bleached, broken branch piece -- debris, paler and duller than a living colony."""
    def build():
        m, n = material(name)
        geo = n("ShaderNodeTexCoord").outputs["Object"]
        a = n("ShaderNodeTexNoise", Vector=geo, Scale=60, Detail=3, Roughness=.6).outputs[0]
        c = n.mix(n.maprange(a, .4, .7, 0, 1), ok(*tone, f"{name}.base"), ok(tone[0] * 1.05, tone[1] * .6, tone[2] + 15, f"{name}.pale"))
        p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=.7, Normal=n.bump(a, .3, .003))
        n.set(p, "Specular IOR Level", .25)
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

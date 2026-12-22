"""env.py — the sea itself: sun shaft light with a real caustic gobo, blue fill, water volume, rippled surface, sand.

    import env;  E = env.build(sand=True, volume=True, surface=True, cau_contrast=1.0)
Every asset preview should be made inside this rig so that parts are judged in the final light.
"""
import bpy, math, os
import numpy as np
from mathutils import Vector
import sealib as sl
from sealib import ok, NT, material
import caustics

SURF_Z = 17.0
SUN_AZ, SUN_EL = math.radians(-128), math.radians(63)        # light arrives from camera-left / front / above
SUN_D = 90.0
FOCUS = Vector((0, 6, 1))


def sun_dir():
    """unit vector pointing from the scene towards the sun (already refracted, i.e. inside the water)"""
    return Vector((math.cos(SUN_EL) * math.cos(SUN_AZ), math.cos(SUN_EL) * math.sin(SUN_AZ), math.sin(SUN_EL)))


def caustic_image(res=2048, frame=1):
    d = os.path.join(sl.CACHE, "caustics", f"r{res}")
    p = os.path.join(d, f"cau_{frame:04d}.exr")
    if not os.path.exists(p):
        W = caustics.spectrum()
        caustics.write_exr(p, caustics.caustic(W, 1.3 + (frame - 1) / 24.0, res))          # loops after 8 s = 192 frames
    im = bpy.data.images.load(p, check_existing=True)
    im.colorspace_settings.name = "Non-Color"
    return im


def sun(name="sun", energy=1.0, contrast=1.0, col=(.955, .060, 78), res=2048, collection=None, radius=.03, image=None, dapple=.45):
    """parallel-ish projector: a far spot whose emission is modulated by the caustic map"""
    ld = bpy.data.lights.new(name, "SPOT")
    o = bpy.data.objects.new(name, ld)
    (collection or bpy.context.scene.collection).objects.link(o)
    o.location = FOCUS + sun_dir() * SUN_D
    sl.look_at(o, FOCUS)
    ld.spot_size = math.radians(58)
    ld.spot_blend = .05
    ld.shadow_soft_size = radius
    ld.energy = energy * 4 * math.pi ** 2 * SUN_D ** 2                                   # ~ W/m2 at the focus
    n = NT(ld)
    c = n("ShaderNodeTexCoord")
    s = n("ShaderNodeSeparateXYZ", Vector=c.outputs["Normal"])
    k = SUN_D / caustics.TILE
    u = n.math("MULTIPLY", n.math("DIVIDE", s.outputs[0], s.outputs[2]), k)
    v = n.math("MULTIPLY", n.math("DIVIDE", s.outputs[1], s.outputs[2]), k)
    uv = n("ShaderNodeCombineXYZ", X=u, Y=v)
    im = n("ShaderNodeTexImage", Vector=uv.outputs[0], interpolation="Linear", extension="REPEAT")
    im.image = image or caustic_image(res)
    white = (1, 1, 1, 1)                                                                # neutral multiplier, tinted below
    g = n.mix(contrast, white, im.outputs[0])
    big = n("ShaderNodeTexNoise", Vector=uv.outputs[0], Scale=3.1, Detail=2.0, Roughness=.5, Distortion=.6).outputs[0]
    e = n("ShaderNodeEmission", Color=n.mix(1.0, ok(*col, f"光・{name}"), g, "MULTIPLY"),
          Strength=n.maprange(big, .34, .66, 1 - dapple, 1 + dapple, True))
    out = n.t.nodes.new("ShaderNodeOutputLight")
    n.link(e.outputs[0], out.inputs[0])
    return o


def curtains(name="curtains", energy=1.0, col=(.93, .060, 200), collection=None, contrast=3.2, scale=1.0, frame_phase=0.0):
    """light curtains: a second projector that only lights the water itself (large-scale focusing by the long waves)"""
    o = sun(name, energy, 1.0, col, collection=collection, radius=.12)
    n = NT(o.data)
    c = n("ShaderNodeTexCoord")
    s = n("ShaderNodeSeparateXYZ", Vector=c.outputs["Normal"])
    u = n.math("MULTIPLY", n.math("DIVIDE", s.outputs[0], s.outputs[2]), SUN_D * scale)
    v = n.math("MULTIPLY", n.math("DIVIDE", s.outputs[1], s.outputs[2]), SUN_D * scale)
    a = n("ShaderNodeTexNoise", Vector=n("ShaderNodeCombineXYZ", X=u, Y=n.math("MULTIPLY", v, .55), Z=frame_phase).outputs[0], Scale=.42, Detail=1.5, Roughness=.45, Distortion=.9)
    b = n("ShaderNodeTexNoise", Vector=n("ShaderNodeCombineXYZ", X=u, Y=v, Z=frame_phase + 7).outputs[0], Scale=1.7, Detail=2.0, Roughness=.5, Distortion=.4)
    ra = n.math("POWER", n.maprange(n.math("ABSOLUTE", n.math("SUBTRACT", a.outputs[0], .5)), .0, .16, 1, 0, True), contrast)
    rb = n.maprange(b.outputs[0], .40, .66, .25, 1, True)
    e = n("ShaderNodeEmission", Color=ok(*col, "光のカーテン"), Strength=n.math("MULTIPLY", ra, rb))
    out = n.t.nodes.new("ShaderNodeOutputLight")
    n.link(e.outputs[0], out.inputs[0])
    o.visible_diffuse = o.visible_glossy = o.visible_transmission = False
    o.visible_volume_scatter = True
    return o


def world(strength=1.0, up=(.80, .095, 225), mid=(.42, .130, 247), low=(.36, .080, 252)):
    w = bpy.data.worlds.new("sea_world")
    bpy.context.scene.world = w
    n = NT(w)
    c = n("ShaderNodeTexCoord")
    z = n("ShaderNodeSeparateXYZ", Vector=c.outputs["Generated"]).outputs[2]
    col = n.ramp(n.maprange(z, -1, 1), [(.0, ok(*low, "環境・下")), (.46, ok(*low)), (.56, ok(*mid, "環境・横")), (.78, ok(*mid)), (.97, ok(*up, "環境・上"))])
    bg = n("ShaderNodeBackground", Color=col, Strength=strength)
    o = n.t.nodes.new("ShaderNodeOutputWorld")
    n.link(bg.outputs[0], o.inputs[0])
    return w


# extinction per metre (R, G, B): red dies first
SCATTER = (.0048, .0092, .0170)
ABSORB = (.0215, .0085, .0030)


def volume(collection=None, density=1.0, size=70, g=.35):
    m, n = material("sea_water")
    ms, ma = max(SCATTER), max(ABSORB)
    a = n("ShaderNodeVolumeScatter", Color=(*[x / ms for x in SCATTER], 1), Density=ms * density, Anisotropy=g)
    # Volume Absorption: sigma_a = density * (1 - color)
    b = n("ShaderNodeVolumeAbsorption", Color=(*[1 - x / ma for x in ABSORB], 1), Density=ma * density)
    s = n("ShaderNodeAddShader")
    n.link(a.outputs[0], s.inputs[0]); n.link(b.outputs[0], s.inputs[1])
    n.out(volume=s.outputs[0])
    v = np.array([(x, y, z) for x in (-size, size) for y in (-40, size + 30) for z in (-3, SURF_Z - .8)], float)
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    o = sl.mesh_from("sea_volume", v, f, collection, smooth=False, material=m)
    o.display_type = "WIRE"
    return o


def water_surface(collection=None, t=1.3, amp=1.0, size=64, res=640):
    """undulating interface seen from below; real refraction / total internal reflection for camera rays"""
    W = caustics.spectrum(seed=8, tile=size / 2, lo=.7, hi=9.0, n=170, slope_rms=.13 * amp)
    x = np.linspace(-size, size, res)
    e, _, _ = caustics.surface(W, res // 2, t, size)
    e = np.tile(e, (2, 2))[:res, :res]
    X, Y = np.meshgrid(x, x)
    V = np.stack([X, Y + 14, SURF_Z + e], -1).reshape(-1, 3)
    m, n = material("sea_surface")
    geo = n("ShaderNodeTexCoord").outputs["Object"]
    nz = n("ShaderNodeTexNoise", Vector=geo, Scale=1.6, Detail=5, Roughness=.55)
    g = n("ShaderNodeBsdfRefraction", IOR=1 / 1.333, Roughness=.0, Color=ok(.97, .02, 200))
    r = n("ShaderNodeBsdfGlossy", Roughness=.02, Color=ok(.97, .02, 200))
    fr = n("ShaderNodeFresnel", IOR=1 / 1.333)
    b = n.bump(nz.outputs[0], .35, .12)
    for q in (g, r, fr):
        n.set(q, "Normal", b)
    mx = n("ShaderNodeMixShader")
    n.link(fr.outputs[0], mx.inputs[0]); n.link(g.outputs[0], mx.inputs[1]); n.link(r.outputs[0], mx.inputs[2])
    tr = n("ShaderNodeBsdfTransparent")
    lp = n("ShaderNodeLightPath")
    cam = n.math("MAXIMUM", lp.outputs["Is Camera Ray"], lp.outputs["Is Glossy Ray"])
    m2 = n("ShaderNodeMixShader")
    n.link(cam, m2.inputs[0]); n.link(tr.outputs[0], m2.inputs[1]); n.link(mx.outputs[0], m2.inputs[2])
    n.out(m2.outputs[0])
    o = sl.mesh_from("sea_surface", V, sl.grid_faces(res, res)[:, ::-1], collection, material=m)
    o.visible_shadow = False
    o.visible_diffuse = False
    o.visible_volume_scatter = False
    return o


# ------------------------------------------------------------------ sand
def sand_height(x, y):
    """analytic sea-bed height, reusable by every part that has to sit on the ground"""
    p = np.stack([np.asarray(x, float), np.asarray(y, float), np.zeros_like(np.asarray(x, float))], -1)
    big = .20 * sl.fbm(p * .11 + 3.1, 3, seed=2) + .05 * sl.fbm(p * .55, 3, seed=5)
    warp = sl.fbm(p * .45 + 9, 2, seed=8)
    a = math.radians(24)
    s = p[..., 0] * math.cos(a) + p[..., 1] * math.sin(a)
    q = p[..., 0] * -math.sin(a) + p[..., 1] * math.cos(a)
    ph = (s * 6.6 + 1.9 * warp + .5 * np.sin(q * 1.3 + 2 * warp)) * 2 * math.pi * .55
    crest = (1 - np.abs(np.sin(ph * .5))) ** 1.35                                      # sharp crest, round trough
    env_ = np.clip(.55 + .9 * sl.fbm(p * .38 - 4, 2, seed=12), .05, 1)
    return big + .021 * env_ * crest + .004 * sl.fbm(p * 5.0, 3, seed=21)


def sand_material():
    m, n = material("sea_sand")
    g = n("ShaderNodeTexCoord").outputs["Object"]
    a = n("ShaderNodeTexNoise", Vector=g, Scale=700, Detail=3, Roughness=.7).outputs[0]
    v = n("ShaderNodeTexVoronoi", Vector=g, Scale=420, feature="F1")
    b = n("ShaderNodeTexNoise", Vector=g, Scale=2.2, Detail=5).outputs[0]
    c = n.mix(n.maprange(a, .35, .70), ok(.86, .030, 86, "砂・明"), ok(.74, .046, 76, "砂・暗"))
    c = n.mix(n.maprange(b, .42, .70, 0, .45, True), c, ok(.76, .044, 70, "砂・湿り"))
    sp = n("ShaderNodeSeparateColor", Color=v.outputs["Color"])
    c = n.mix(n.math("MULTIPLY", n.math("GREATER_THAN", sp.outputs[0], .93), .7), c, ok(.72, .07, 40, "砂・貝片"))
    c = n.mix(n.math("MULTIPLY", n.math("LESS_THAN", sp.outputs[1], .05), .6), c, ok(.55, .05, 70, "砂・暗粒"))
    h = n.math("ADD", a, n.math("MULTIPLY", v.outputs[0], -.6))
    p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=.78, Normal=n.bump(h, .65, .0022))
    n.set(p, "Specular IOR Level", .25)
    n.out(p.outputs[0])
    return m


def sand(collection=None, cam=(-2, -12), res=950, half=55):
    """one continuous sheet, vertex density concentrated towards the camera / courtyard"""
    k = np.linspace(-1, 1, res)
    f = np.sign(k) * (.10 * np.abs(k) + .90 * np.abs(k) ** 2.7)
    x = cam[0] + 1.5 + f * half
    y = cam[1] + 9.0 + f * half
    X, Y = np.meshgrid(x, y, indexing="ij")
    Z = sand_height(X, Y)
    return sl.mesh_from("sea_sand", np.stack([X, Y, Z], -1).reshape(-1, 3), sl.grid_faces(res, res), collection, material=sand_material())


def build(collection=None, sand_=True, vol=True, surf=True, cau_contrast=.85, sun_energy=4.6, fill=.20, res=2048, density=.42, frame=1, shafts=48.0):
    c = collection or sl.coll("env")
    E = {"sun": sun(energy=sun_energy, contrast=cau_contrast, collection=c, res=res, image=caustic_image(res, frame)), "world": world(fill)}
    if sand_:
        E["sand"] = sand(c)
    if vol and shafts:
        E["curtains"] = curtains(energy=shafts, collection=c, frame_phase=.0035 * (frame - 1))
    if vol:
        E["volume"] = volume(c, density)
    if surf:
        E["surface"] = water_surface(c)
    return E

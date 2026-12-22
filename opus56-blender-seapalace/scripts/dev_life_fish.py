"""dev_life_fish.py — close-up studio inspection of each fish species (no env fog)."""
import bpy, os
import numpy as np
import sealib as sl
from sealib import ok, coll
import life_fish as lf

a = sl.args()
tag = a[0] if a else "d01"
sl.reset()
sl.setup_cycles(960, 540, 48)
sl.studio((0.3, 0, 0), size=0.35)
c = coll("fish_probe")
rng = np.random.default_rng(5)
mats = {k: lf.fish_material(k) for k in lf.SPECIES}
keys = list(lf.SPECIES) + ["seahorse"]
BL = {k: lf.SPECIES[k]["BL"] for k in lf.SPECIES}
BL["seahorse"] = 0.09
xs = {}
x = 0.0
for k in keys:
    xs[k] = x
    x += max(BL[k] * 2.2, 0.10)

objs = {}
for k in lf.SPECIES:
    me = lf.build_species_mesh(k, rng, 0, "final")
    m, iris, pupil = mats[k]
    me.materials[0] = m; me.materials[1] = iris; me.materials[2] = pupil
    o = bpy.data.objects.new(k, me)
    c.objects.link(o)
    lf.place(o, (xs[k], 0, 0), (0, 1, 0))
    objs[k] = o

me = lf.build_seahorse_mesh(rng, "final")
m, n = sl.material("seahorse_skin")
geo = n("ShaderNodeTexCoord").outputs["Object"]
v = n("ShaderNodeTexVoronoi", Vector=geo, Scale=900, feature="F1").outputs[0]
col_ = n.mix(n.maprange(v, .5, .85), ok(.70, .075, 72), ok(.52, .065, 66))
p = n("ShaderNodeBsdfPrincipled", Base_Color=col_, Roughness=.55)
n.out(p.outputs[0])
iris, ni = sl.material("seahorse_iris")
pi = ni("ShaderNodeBsdfPrincipled", Base_Color=ok(.80, .12, 85), Roughness=.15); ni.out(pi.outputs[0])
pupil, npp = sl.material("seahorse_pupil")
pp = npp("ShaderNodeBsdfPrincipled", Base_Color=ok(.14, .02, 260), Roughness=.05); npp.out(pp.outputs[0])
for _ in range(3 - len(me.materials)):
    me.materials.append(None)
me.materials[0] = m; me.materials[1] = iris; me.materials[2] = pupil
o = bpy.data.objects.new("seahorse", me)
c.objects.link(o)
lf.place(o, (xs["seahorse"], 0, 0), (0, 0, 1))   # seahorse floats upright
objs["seahorse"] = o

mid = xs["butterfly"] / 2
cam = sl.camera("cam", (mid, -0.6, 0.15), (mid, 0, 0.0), 24)
bpy.context.scene.camera = cam
sl.render(os.path.join(sl.RENDERS, "dev", f"life_fish_probe_{tag}_row.png"))
# per-species closeups: the row shares the camera's broadside (world-X) axis with the fish's own
# thin axis, so other fish sitting along that same X line would clip the shot — hide them in turn.
for k in keys:
    for k2, o2 in objs.items():
        o2.hide_render = (k2 != k)
    d = max(BL[k] * 4.2, 0.22)
    cam2 = sl.camera(f"cam_{k}", (xs[k] + d, 0, BL[k] * 0.1), (xs[k], 0, 0.0), 60)
    bpy.context.scene.camera = cam2
    sl.render(os.path.join(sl.RENDERS, "dev", f"life_fish_probe_{tag}_{k}.png"))
for o2 in objs.values():
    o2.hide_render = False

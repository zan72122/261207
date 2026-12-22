"""fast studio-lit check of princess_hair on the real posed head: bl.sh dev_hair_studio.py tag [lod]"""
import os, math
import numpy as np
import bpy
from mathutils import Vector
from sealib import *
import princess_face as pf
import princess_head as ph
import princess_hair as ph_hair
import princess_pose as pp

a = args(); tag = a[0] if a else "dev"; lod = a[1] if len(a) > 1 else "preview"
reset(); setup_cycles(900, 700, 40, look="AgX - Medium High Contrast")

d = np.load(CACHE + "/body_L2.npz"); co = pf.deform(d["co"]); F = d["F"]
k = co[F].mean(1); F = F[k[:, 2] > 1.1]
C = coll("princess")
o = mesh_from("princess_skin", co, F, C)
at = ph.skin_attributes(co); at["rest"] = co
for q, v in at.items():
    set_attr(o.data, q, v)
o.data.materials.append(ph.skin_material())
ph.build_eyes(C, gaze=(14, -5)); ph.build_brows(co, F, C); ph.build_lashes(co, C); ph.build_tearline(co, C)

# isolated head preview: the skin above is plain pf.deform() (unposed, left at the origin,
# same convention as dev_face_sea.py). build() itself is told head_M=identity so its hair_rig
# also sits at the origin in raw rest space; the SINGLE outer R empty below (set to PLACE)
# then carries skin + hair together -- avoids double-applying PLACE on top of build()'s own
# placement, which is what build() would do if you handed it the *real* PLACE @ HEAD_M here.
ph_hair.build(C, head_M=np.eye(4), lod=lod, frame=0)

R = bpy.data.objects.new("P", None); C.objects.link(R)
for ob in list(C.objects):
    if ob is not R and ob.parent is None:
        ob.parent = R
R.matrix_world = Matrix(pp.PLACE.tolist())
bpy.context.view_layer.update()
head_M = pp.PLACE

studio((0, -.1, 1.52), .55)
light("fill", "AREA", (-.6, -1.1, 1.45), (0, -.1, 1.5), 6, ok(.9, .03, 240), 1.0)
light("pearl", "POINT", (1.0, .9, 1.15), None, 10, ok(.95, .05, 70), .22)

T = Vector(head_M[:3, :3] @ np.array([0.0, -0.07, 1.515]) + head_M[:3, 3])

shots = {"face34": (40, 8, 1.1, 90), "back": (178, 10, 1.3, 55), "side": (92, 5, 1.2, 55), "wide": (10, 4, 2.4, 40)}
S = bpy.context.scene
for name, (az, el, dist, lens) in shots.items():
    A, E = math.radians(60 + az), math.radians(el)
    camloc = T + Vector((math.sin(A) * math.cos(E), -math.cos(A) * math.cos(E), math.sin(E))) * dist
    S.camera = camera(name, camloc, T, lens)
    render(ROOT + f"/renders/dev/hairstudio_{tag}_{name}.png")

"""princess_hair.py — strawberry-blonde hair drifting in the current (real round strands, Principled Hair BSDF).

    import princess_hair;  princess_hair.build(collection, head_M=PLACE @ HEAD_M, lod="final", frame=0)
"""
import bpy
import numpy as np
from mathutils import Matrix
import sealib as sl
from sealib import ok, material
import princess_hair_paths as hp

FPS = 24.0


def hair_material(name="princess_hair"):
    m, n = material(name)
    h = n("ShaderNodeBsdfHairPrincipled")
    h.parametrization = "COLOR"
    hi = n("ShaderNodeHairInfo")
    v = n.attr("tint")
    along = hi.outputs["Intercept"]
    c = n.ramp(along, [(.0, ok(.46, .110, 47, "髪・根元")), (.22, ok(.585, .125, 52, "髪・中")), (.65, ok(.70, .125, 60, "髪・中先")), (1.0, ok(.81, .100, 68, "髪・毛先"))])
    c = n.mix(n.maprange(v, .15, .60, .65, 0), c, ok(.40, .110, 36, "髪・陰の房"))
    c = n.mix(n.maprange(v, .58, 1.0, 0, .60), c, ok(.85, .100, 68, "髪・光の房"))
    n.set(h, "Color", c)
    n.set(h, "Roughness", .27)
    n.set(h, "Radial Roughness", .38)
    n.set(h, "Coat", .06)
    n.set(h, "IOR", 1.55)
    n.set(h, "Random Roughness", .25)
    n.out(h)
    return m


def pearl_material(name="hair_pearl"):
    m, n = material(name)
    lw = n("ShaderNodeLayerWeight", Blend=.35)
    c = n.mix(lw.outputs["Facing"], ok(.91, .022, 70, "髪の真珠"), ok(.84, .050, 350, "髪の真珠・縁"))
    p = n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=.16)
    n.set(p, "Coat Weight", .6); n.set(p, "Coat Roughness", .05)
    n.set(p, "Subsurface Weight", .3); n.set(p, "Subsurface Scale", .001)
    n.out(p)
    return m


def _curves(name, pos, rad, tint, collection, mat, M):
    n, k = pos.shape[:2]
    cu = bpy.data.hair_curves.new(name)
    cu.add_curves([k] * n)
    cu.attributes["position"].data.foreach_set("vector", pos.astype(np.float32).ravel())
    r = cu.attributes.get("radius") or cu.attributes.new("radius", "FLOAT", "POINT")
    r.data.foreach_set("value", np.broadcast_to(rad, (n, k)).astype(np.float32).ravel())
    a = cu.attributes.new("tint", "FLOAT", "CURVE")
    a.data.foreach_set("value", np.broadcast_to(tint, (n,)).astype(np.float32))
    o = bpy.data.objects.new(name, cu)
    collection.objects.link(o)
    cu.materials.append(mat)
    o.matrix_world = M
    return o


def build(collection, head_M=None, lod="final", frame=0):
    if head_M is None:
        import princess_pose as pp
        head_M = np.array(pp.PLACE, float) @ np.array(pp.HEAD_M, float)
    M = Matrix(np.asarray(head_M, float).tolist())
    N = 64000 if lod == "final" else 16000
    H = hp.build(N=N, t=frame / FPS)
    mat = hair_material()
    k = 1.0 if lod == "final" else 1.8
    rng = np.random.default_rng(3)
    _curves("princess_hair_main", H["pos"], H["rad"] * k, H["tint"], collection, mat, M)
    _curves("princess_hair_baby", H["fuzz_pos"], H["fuzz_rad"], .8, collection, mat, M)
    for tag, bundles in (("braid", H["braids"]), ("wisp", H["wisps"])):
        for i, P in enumerate(bundles):
            s = np.linspace(0, 1, P.shape[1])
            tail = 1 - hp.ss(.75, 1, s) * (.75 if tag == "wisp" else .2)
            _curves(f"princess_hair_{tag}{i}", P, (7.4e-5 * tail)[None], np.clip(rng.normal(.55, .18, len(P)), 0, 1), collection, mat, M)
    pm = pearl_material()
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, radius=1)
    src = bpy.context.object
    me = src.data
    bpy.data.objects.remove(src)
    me.name = "hair_pearl"
    me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))
    me.materials.append(pm)
    for i, (x, y, z, r) in enumerate(H["pearls"]):
        o = bpy.data.objects.new(f"hair_pearl_{i}", me)
        collection.objects.link(o)
        o.matrix_world = M @ Matrix.Translation((x, y, z)) @ Matrix.Scale(r, 4)
    for i, (p, n, tg) in enumerate(H["combs"]):
        import princess_jewel as pj
        R = np.array(M.to_3x3())
        w = np.array(M) @ np.array([*(p + n * .003), 1.0])
        up = tg * -.55 + np.array([0, 0, .85])
        pj.shell_fan(f"hair_comb_{i}", w[:3], R @ n, R @ up, .026, collection, pj.shell_material())
        for j, (dx, r) in enumerate(((0, .0058), (-.0085, .0040), (.0085, .0040))):
            q = p + n * .0075 - up / np.linalg.norm(up) * .004 + np.cross(n, up) / np.linalg.norm(np.cross(n, up)) * dx
            o = bpy.data.objects.new(f"hair_pearl_comb_{i}{j}", me)
            collection.objects.link(o)
            o.matrix_world = M @ Matrix.Translation(q) @ Matrix.Scale(r, 4)
    print(f"[hair] {N} hairs, {H['pos'].shape[1]} points", flush=True)

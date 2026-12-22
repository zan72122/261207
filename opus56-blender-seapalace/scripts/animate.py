"""animate.py — the moving shot: the shell opens, the pearl lights up, hair / gown / water drift, camera glides in.

    scripts/bl.sh scripts/animate.py --size 960x540 --spp 40 --frames 1-120 [--step 2 --offset 0] --out renders/frames/f01
Static parts (palace, reef, sand) are built once; everything that moves is regenerated per frame from the same
closed-form functions as the stills, so there is no simulation cache and any frame can be rendered on its own.
"""
import bpy, os, sys, time, math
import numpy as np
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sealib as sl
import shots, scene, grade, env, clam, clam_shell as cs, clam_frill as cf, life, princess
import princess_dress as pd, princess_hair as ph

TOTAL = 144


def ease(t):
    t = min(max(t, 0.0), 1.0)
    return t * t * t * (t * (6 * t - 15) + 10)


def wipe(names):
    """drop a collection's objects and the meshes nobody else uses"""
    for n in names:
        c = bpy.data.collections.get(n)
        for o in list(c.objects) if c else []:
            d = o.data
            bpy.data.objects.remove(o, do_unlink=True)
            if d is not None and d.users == 0:
                (bpy.data.meshes if isinstance(d, bpy.types.Mesh) else bpy.data.hair_curves if isinstance(d, bpy.types.Curves) else bpy.data.lights).remove(d)


def static(shot, lod):
    for n in ("env", "palace", "coral", "clam", "princess"):
        scene.build_part(n, lod, shot)
    c = bpy.data.collections["princess"]
    for o in [o for o in c.objects if o.name.startswith(("gown_under", "gown_veil", "gown_petals", "gown_petal_pearl", "gown_sash", "princess_hair_main", "princess_hair_baby", "princess_hair_wisp"))]:
        bpy.data.objects.remove(o, do_unlink=True)
    shots.lights(shot)
    o = bpy.data.objects["clam_upper"]
    base, _, _ = cs.valve(depth=.40, **VALVE[lod])
    return dict(upper=cs.mirrored(base, np.zeros((1, 4), int))[0], field=pd.torso_field())


VALVE = {"final": dict(nt=761, ns=240), "preview": dict(nt=419, ns=132)}


def move_shell(st, frame, lod):
    k = ease((frame - 6) / 84)
    deg = 26 + 72 * k + 1.2 * math.sin(2 * math.pi * frame / 96)
    sl.set_co(bpy.data.objects["clam_upper"].data, cs.open_rot(st["upper"], deg))
    ph_ = 2 * math.pi * frame / (24 * 8)
    q = 1 if lod == "final" else .55
    for i, L in enumerate(cf.LAYERS):
        v, _, _ = cf.frill(L, 11 + i, ph_, nphi=int(1700 * q), nt=int(38 * q))
        sl.set_co(bpy.data.objects[f"clam_frill_{i}"].data, v)
    bpy.data.lights["pearl_glow"].energy = 26 * (.35 + .75 * k + .06 * math.sin(2 * math.pi * frame / 40))


def move_princess(st, frame, lod):
    c = sl.coll("moving_princess")
    pearl_me = bpy.data.meshes.get("gown_pearl_proto") or next(m for m in bpy.data.meshes if m.name.startswith("gown_pearl"))
    pd.build_skirts(c, frame, lod, pearl_me, pd.waist_ring(st["field"]))
    pd.sash(c, frame)
    keep = {o.name for o in c.objects}
    ph.build(c, head_M=princess.head_world(), lod=lod, frame=frame)
    for o in [o for o in c.objects if o.name not in keep and o.name.split(".")[0].startswith(("princess_hair_braid", "hair_pearl"))]:
        bpy.data.objects.remove(o, do_unlink=True)


def bob(frame):
    """she hovers: a slow rise and sink with a trace of roll, applied to everything that belongs to her"""
    from mathutils import Matrix
    t = 2 * math.pi * (frame - 1) / 96
    piv = Vector((-.30, 2.25, 1.0))
    B = Matrix.Translation(piv + Vector((.006 * math.sin(t * .5), 0, .022 * math.sin(t)))) @ Matrix.Rotation(math.radians(.7 * math.sin(t + .9)), 4, "Y") @ Matrix.Translation(-piv)
    for n in ("princess", "moving_princess"):
        for o in bpy.data.collections[n].objects:
            if o.parent is None and o.type != "LIGHT":
                rest = Matrix([list(o["rest_m"][i * 4:i * 4 + 4]) for i in range(4)]) if "rest_m" in o else o.matrix_world.copy()
                if "rest_m" not in o:
                    o["rest_m"] = [v for row in rest for v in row]
                o.matrix_world = B @ rest


def move_water(shot, frame):
    im = env.caustic_image(int(shot["env"].get("res", 2048)), frame)
    for o in bpy.data.objects:
        if o.type == "LIGHT" and o.name.startswith("sun"):
            for n in o.data.node_tree.nodes:
                if n.type == "TEX_IMAGE":
                    n.image = im
    old = [o for o in bpy.data.objects if o.name.startswith("curtains")]
    for o in old:
        bpy.data.objects.remove(o, do_unlink=True)
    env.curtains(energy=48.0, collection=bpy.data.collections["env"], frame_phase=.0035 * (frame - 1))


def move_camera(shot, frame):
    k = ease((frame - 1) / (TOTAL - 1)) * .85 + .15 * (frame - 1) / (TOTAL - 1)
    a, b = shot, shot["path"]
    loc = Vector(a["loc"]).lerp(Vector(b["loc"]), k)
    tg = Vector(a["target"]).lerp(Vector(b["target"]), k)
    for o in [o for o in bpy.data.objects if o.type == "CAMERA"]:
        bpy.data.objects.remove(o, do_unlink=True)
    bpy.context.scene.camera = sl.camera("cam_film", loc, tg, a["lens"], fstop=a["fstop"], focus=(Vector(a["focus_at"]) - loc).length)


def main():
    a = sl.args()
    g = lambda k, d: a[a.index(k) + 1] if k in a else d
    w, h = (int(x) for x in g("--size", "960x540").split("x"))
    lod, out = g("--lod", "preview"), g("--out", "renders/frames/f01")
    f0, f1 = (int(x) for x in g("--frames", f"1-{TOTAL}").split("-"))
    shot = dict(shots.SHOTS["film"])
    sl.reset()
    s = sl.setup_cycles(w, h, int(g("--spp", "40")), look=shot["look"])
    s.render.use_persistent_data = False
    st = static(shot, lod)
    grade.setup(s, **shot["grade"])
    os.makedirs(os.path.join(sl.ROOT, out), exist_ok=True)
    for f in range(f0 + int(g("--offset", "0")), f1 + 1, int(g("--step", "1"))):
        p = os.path.join(sl.ROOT, out, f"{f:04d}.png")
        if os.path.exists(p):
            continue
        t = time.time()
        wipe(["moving_princess", "life"])
        move_shell(st, f, lod)
        move_princess(st, f, lod)
        bpy.context.view_layer.update()
        bob(f)
        life.build(sl.coll("life"), lod, f)
        move_water(shot, f)
        move_camera(shot, f)
        s.cycles.seed = f
        print(f"[anim] frame {f} prepared {time.time() - t:.1f}s", flush=True)
        sl.render(p)


if __name__ == "__main__":
    main()

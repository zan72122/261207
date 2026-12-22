"""scene.py — assembles and renders the pearl palace.

scripts/bl.sh scripts/scene.py --shot wide|clam|face [--parts env,palace,coral,clam,princess,life] [--size 960x540]
        [--spp 48] [--tag r01] [--lod preview|final] [--save] [--cam x,y,z:tx,ty,tz:lens]
"""
import bpy, sys, os, time, importlib, importlib.util, traceback, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import sealib as sl
from sealib import ok
import shots

ALL = ["env", "palace", "coral", "clam", "princess", "life"]


def opt(a, key, default):
    return a[a.index(key) + 1] if key in a else default


def build_part(name, lod, shot):
    """each part lives in its own collection; a broken part is reported and skipped, never silently lost"""
    c = sl.coll(name)
    t = time.time()
    if name == "env":
        import env
        env.build(c, **shot.get("env", {}))
    elif name == "coral":
        importlib.import_module("coral_layout").build_reef(c, lod)
    elif name == "princess":
        importlib.import_module("princess").build(c, lod, **{**shot.get("princess", {}), "frame": shot.get("frame", 1)})
    else:
        importlib.import_module(name).build(c, lod=lod, frame=shot.get("frame", 1))
    print(f"[scene] {name} {time.time() - t:.1f}s", flush=True)


def build(parts, lod, shot):
    failed = []
    for p in parts:
        try:
            build_part(p, lod, shot)
        except Exception:
            failed.append(p)
            print(f"[scene] PART FAILED: {p}", flush=True)
            traceback.print_exc()
    shots.lights(shot)
    return failed


def main():
    a = sl.args()
    name = opt(a, "--shot", "wide")
    shot = dict(shots.SHOTS[name])
    if "--az" in a and "head" in shot:                 # close-up: try another azimuth / gaze
        shot["head"] = {**shot["head"], "az": float(opt(a, "--az", "0"))}
    if "--gaze" in a:
        shot["princess"] = dict(gaze=tuple(float(x) for x in opt(a, "--gaze", "0,0").split(",")))
    if "--env" in a:                                   # quick look-dev overrides: --env density=.7,fill=.3
        shot["env"] = {**shot.get("env", {}), **{k: float(v) for k, v in (q.split("=") for q in opt(a, "--env", "").split(","))}}
    if "place_yaw" in shot:                            # the close-up is its own moment: she has turned a little further
        import princess_pose as pp
        pp.PLACE[:3, :3] = pp.rotz(shot["place_yaw"])
    shot["exposure"] = float(opt(a, "--ev", shot.get("exposure", 0)))
    shot["look"] = opt(a, "--look", shot.get("look", "AgX - Medium High Contrast"))
    parts = opt(a, "--parts", ",".join(ALL)).split(",")
    w, h = (int(x) for x in opt(a, "--size", "960x540").split("x"))
    tag, lod = opt(a, "--tag", "test"), opt(a, "--lod", "final")
    sl.reset()
    s = sl.setup_cycles(w, h, int(opt(a, "--spp", "48")), look=shot.get("look", "AgX - Medium High Contrast"), exposure=shot.get("exposure", 0))
    failed = build(parts, lod, shot)
    s.camera = shots.camera(shot, name, opt(a, "--cam", None))
    bpy.context.view_layer.update()
    h = shots.head_matrix()
    face = (h @ np.array([0, -.10, 1.50, 1.0]))[:3]
    shots.clear_view(s.camera, [face, face - np.array([0, 0, .22])] + ([] if "head" in shot else [(1.10, 1.52, 1.02)]), .24 if "head" in shot else .16)
    if "head" in shot:
        print("[scene] fish cleared:", shots.clear_fish(face), flush=True)
    n = sum(len(m.polygons) for m in bpy.data.meshes)
    print(f"[scene] unique polys {n / 1e6:.2f}M, objects {len(bpy.data.objects)}, failed {failed}", flush=True)
    if "--exr" in a:                                   # scene-linear master for look development (grade.py --test)
        s.render.image_settings.file_format = "OPEN_EXR"
        sl.render(os.path.join(sl.CACHE, "exr", f"{tag}_{name}.exr"))
        return
    import grade
    grade.setup(s, **shot.get("grade", {}))
    if "--save" in a:
        sl.save_blend(sl.next_version(opt(a, "--stem", "seapalace")))
    if "--norender" not in a:
        out = opt(a, "--out", os.path.join(sl.RENDERS, "dev", f"scene_{tag}_{name}.png"))
        sl.render(out)


if __name__ == "__main__":
    main()

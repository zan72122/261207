"""shots.py — cameras and per-shot beauty lighting for the three stills (and the moving shot)."""
import bpy, math
import numpy as np
from mathutils import Vector
import sealib as sl
from sealib import ok

LOOK = "AgX - Punchy"
WARM, PEARL, AQUA = (.95, .055, 72), (.93, .070, 62), (.86, .085, 215)          # key / pearl glow / rim (OKLCH)

SHOTS = {
    "wide": dict(loc=(-1.7, -7.4, 1.25), target=(.75, 10, 4.25), lens=23, fstop=8, focus=9.6, look=LOOK, env=dict(cau_contrast=.9)),
    "clam": dict(loc=(.35, -3.4, 1.25), target=(.43, 1.9, 1.13), lens=44, fstop=2.8, focus_at=(-.2, 2.1, 1.45), look=LOOK, env=dict(cau_contrast=.7),
                 lights=[dict(name="key_soft", loc=(-1.6, -.4, 3.4), target=(-.2, 2.1, 1.3), energy=85, color=WARM, size=.9),
                         dict(name="rim_soft", loc=(-1.9, 4.6, 2.7), target=(-.3, 2.2, 1.4), energy=70, color=AQUA, size=1.1)]),
    # camera given in the frame of the princess' head: azimuth (deg, + = her left), elevation, distance, aim offset
    "face": dict(head=dict(az=-27, el=1.5, dist=1.32, aim=(.0, -.055, 1.500), shift=(-.045, .012)), lens=85, fstop=3.2, look=LOOK, env=dict(cau_contrast=.42),
                 lights=[dict(name="key_soft", head=(-.75, -1.15, 2.25), energy=15, color=WARM, size=.55),
                         dict(name="pearl_bounce", head=(.55, -.75, 1.02), energy=7, color=PEARL, size=.45),
                         dict(name="rim_soft", head=(.35, .95, 2.05), energy=20, color=AQUA, size=.6),
                         dict(name="fill", head=(-1.2, -.5, 1.35), energy=2.5, color=(.90, .045, 240), size=.9)]),
}


def head_matrix():
    import princess_pose as pp
    return np.array(pp.PLACE, float) @ np.array(pp.HEAD_M, float)


def _w(M, p):
    return Vector((M @ np.array([*p, 1.0]))[:3])


def camera(shot, name, override=None):
    lens = shot["lens"]
    if override:
        p = override.split(":")
        loc, tg = (Vector([float(x) for x in q.split(",")]) for q in p[:2])
        return sl.camera(f"cam_{name}", loc, tg, float(p[2]))
    if "head" in shot:
        h = shot["head"]
        M = head_matrix()
        a, e = math.radians(h["az"]), math.radians(h["el"])
        aim = _w(M, h["aim"])
        # azimuth follows the head, but the camera stays level with the world
        d = Vector(M[:3, :3] @ np.array([math.sin(a), -math.cos(a), 0]))
        d.z = 0
        d.normalize()
        loc = aim + (d * math.cos(e) + Vector((0, 0, math.sin(e)))) * h["dist"]
        c = sl.camera(f"cam_{name}", loc, aim, lens, fstop=shot.get("fstop"), focus=h["dist"] - .055)
        c.data.shift_x, c.data.shift_y = h["shift"]
        return c
    loc, tg = shot["loc"], shot["target"]
    f = shot.get("focus") or (Vector(shot["focus_at"]) - Vector(loc)).length
    return sl.camera(f"cam_{name}", loc, tg, lens, fstop=shot.get("fstop"), focus=f)


def lights(shot):
    """extra soft beauty lights; they never light the water itself, only the figures"""
    for q in shot.get("lights", []):
        l = dict(q)
        col = ok(*l.pop("color"), f"補助光・{l['name']}")
        if "head" in l:
            M = head_matrix()
            l["loc"] = _w(M, l.pop("head"))
            l["target"] = _w(M, (0, -.08, 1.50))
        o = sl.light(l.pop("name"), "AREA", l.pop("loc"), l.pop("target"), l.pop("energy"), col, l.pop("size"))
        o.visible_volume_scatter = False
        o.visible_camera = False

"""shots.py — cameras and per-shot beauty lighting for the three stills (and the moving shot)."""
import bpy, math
import numpy as np
from mathutils import Vector
import sealib as sl
from sealib import ok

LOOK = "AgX - Punchy"
WARM, PEARL, AQUA = (.95, .055, 72), (.93, .070, 62), (.86, .085, 215)          # key / pearl glow / rim (OKLCH)

SHOTS = {
    "wide": dict(loc=(-1.7, -7.4, 1.25), target=(.75, 10, 4.25), lens=23, fstop=8, focus=9.6, look=LOOK, env=dict(cau_contrast=1.0), soft_sun=170, princess=dict(gaze=(15, -6)), grade=dict(contrast=1.35, sat=1.20, exposure=-.15),
                 lights=[dict(name="key_soft", loc=(-1.6, -.4, 3.4), target=(-.2, 2.1, 1.35), energy=110, color=(.94, .035, 60), size=1.1)]),
    "clam": dict(loc=(.35, -3.4, 1.25), target=(.43, 1.9, 1.165), lens=42.5, fstop=2.8, focus_at=(-.2, 2.1, 1.45), look=LOOK, env=dict(cau_contrast=.75, fill=.25), soft_sun=150, princess=dict(gaze=(15, -6)), grade=dict(contrast=1.28, sat=1.10, exposure=-.38),
                 lights=[dict(name="key_soft", loc=(-1.6, -.4, 3.4), target=(-.2, 2.1, 1.35), energy=125, color=(.94, .035, 60), size=1.1),
                         dict(name="rim_soft", loc=(-1.9, 4.6, 2.7), target=(-.3, 2.2, 1.4), energy=42, color=(.90, .045, 220), size=1.1),
                         dict(name="fill_low", loc=(.75, -.9, .45), target=(-.35, 2.0, .25), energy=22, color=(.80, .095, 268), size=1.0)]),
    "film": dict(loc=(.05, -4.7, 1.45), target=(.42, 1.9, 1.16), lens=40, fstop=4.0, focus_at=(.2, 1.9, 1.3), look=LOOK, env=dict(cau_contrast=.8, res=1024, fill=.25), soft_sun=150, princess=dict(gaze=(15, -6)),
                 path=dict(loc=(.55, -2.95, 1.22), target=(.50, 1.9, 1.17)), grade=dict(contrast=1.28, sat=1.10, exposure=-.38),
                 lights=[dict(name="key_soft", loc=(-1.6, -.4, 3.4), target=(-.2, 2.1, 1.35), energy=125, color=(.94, .035, 60), size=1.1),
                         dict(name="rim_soft", loc=(-1.9, 4.6, 2.7), target=(-.3, 2.2, 1.4), energy=42, color=(.90, .045, 220), size=1.1),
                         dict(name="fill_low", loc=(.75, -.9, .45), target=(-.35, 2.0, .25), energy=22, color=(.80, .095, 268), size=1.0)]),
    # camera given in the frame of the princess' head: azimuth (deg, + = her left), elevation, distance, aim offset
    "face": dict(place_yaw=62.0, head=dict(az=-25, el=1.0, dist=1.86, aim=(.0, -.055, 1.474), shift=(-.050, .020)), lens=85, fstop=3.5, look=LOOK, env=dict(cau_contrast=.7), soft_sun=165,
                 grade=dict(contrast=1.15, sat=1.05, exposure=-.12, bloom=.25), princess=dict(gaze=(9, -1)),
                 lights=[dict(name="key_soft", head=(-.75, -1.15, 2.25), energy=15, color=WARM, size=.55),
                         dict(name="pearl_bounce", head=(.55, -.75, 1.02), energy=7, color=PEARL, size=.45),
                         dict(name="rim_soft", head=(.35, .95, 2.05), energy=9, color=(.90, .050, 215), size=.6),
                         dict(name="fill", head=(-1.2, -.5, 1.35), energy=1.6, color=(.90, .045, 240), size=.9)]),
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


def clear_view(cam, points, radius=.17):
    """remove bubbles that drift between the lens and the subject (they would sit on her as a blurred blob)"""
    a, n = np.array(cam.location), 0
    for o in [o for o in bpy.data.objects if o.name.startswith("bubble")]:
        p = np.array(o.matrix_world.translation)
        for b in points:
            d = np.array(b) - a
            t = float(np.clip((p - a) @ d / (d @ d), 0, 1.03))
            if np.linalg.norm(p - a - d * t) < radius * (.35 + .65 * t):
                bpy.data.objects.remove(o, do_unlink=True)
                n += 1
                break
    return n


def clear_fish(centre, radius=8.0):
    """close-up only: nearby fish turn into unreadable blurs behind her hair, so they stay out of this shot"""
    kinds, n = ("fish_", "tang", "butterfly", "clown", "anthias"), 0
    for o in [o for o in bpy.data.objects if o.name.startswith(kinds)]:
        if np.linalg.norm(np.array(o.matrix_world.translation) - np.array(centre)) < radius:
            bpy.data.objects.remove(o, do_unlink=True)
            n += 1
    return n


def soft_sun(power, dist=5.0, size=1.9):
    """the skin leaves the hard projector (razor-edged hair shadows) and gets a broad source from the same direction"""
    import env
    M = head_matrix()
    skin = [o for o in bpy.data.objects if o.name.startswith("princess_skin")]
    hard = [o for o in bpy.data.objects if o.type == "LIGHT" and o.name.startswith("sun")]
    if not skin or not hard:
        return
    c = bpy.data.collections.new("no_hard_sun")
    for o in skin:
        c.objects.link(o)
    for l in c.collection_objects:
        l.light_linking.link_state = "EXCLUDE"
    for o in hard:
        o.light_linking.receiver_collection = c
    only = bpy.data.collections.new("soft_sun_only")
    for o in skin:
        only.objects.link(o)
    p = _w(M, (0, -.05, 1.45))
    a = sl.light("soft_sun", "AREA", p + env.sun_dir() * dist, p, power, ok(.955, .050, 74, "肌用のやわらかい太陽"), size)
    a.visible_volume_scatter = a.visible_camera = False
    a.light_linking.receiver_collection = only


def lights(shot):
    """extra soft beauty lights; they never light the water itself, only the figures"""
    if shot.get("soft_sun"):
        soft_sun(shot["soft_sun"])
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

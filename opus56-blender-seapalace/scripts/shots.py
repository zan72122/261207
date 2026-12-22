"""shots.py — cameras and per-shot beauty lighting for the three stills (and the moving shot)."""
import bpy
from mathutils import Vector
import sealib as sl
from sealib import ok

SHOTS = {
    "wide": dict(loc=(-2.0, -9.6, 1.35), target=(.9, 10, 4.3), lens=23, fstop=8, focus=11.5, exposure=0, env=dict(cau_contrast=.9)),
    "clam": dict(loc=(.35, -3.4, 1.25), target=(.75, 1.9, 1.05), lens=40, fstop=2.8, focus_at=(-.2, 2.1, 1.45), exposure=0, env=dict(cau_contrast=.7)),
    "face": dict(loc=(.62, .95, 1.62), target=(-.25, 2.2, 1.60), lens=80, fstop=3.5, focus_at=(-.22, 2.12, 1.6), exposure=0, env=dict(cau_contrast=.45)),
}


def camera(shot, name, override=None):
    loc, tg, lens = shot["loc"], shot["target"], shot["lens"]
    if override:
        p = override.split(":")
        loc, tg = (tuple(float(x) for x in q.split(",")) for q in p[:2])
        lens = float(p[2])
    f = shot.get("focus") or (Vector(shot["focus_at"]) - Vector(loc)).length
    return sl.camera(f"cam_{name}", loc, tg, lens, fstop=shot.get("fstop"), focus=f)


def lights(shot):
    """extra soft beauty lights, defined per shot"""
    for l in shot.get("lights", []):
        sl.light(**l)

"""princess.py — assembles the whole heroine in world space: posed skin + gown + jewels, face features, hair."""
import bpy, importlib
import numpy as np
from mathutils import Matrix
import sealib as sl
import princess_face as pf
import princess_head as ph
import princess_pose as pp


def head_world():
    return np.array(pp.PLACE, float) @ np.array(pp.HEAD_M, float)


def rest_head(level=2):
    d = np.load(f"{sl.CACHE}/body_L{level}.npz")
    return pf.deform(d["co"]), d["F"]


def posed_skin(co, F, it=90):
    """pose the body, then diffuse the displacement over the surface around neck, collar bones and shoulders:
    the bone regions are assigned per limb, and without this their borders show as hairline creases"""
    P0 = pp.slender(np.asarray(co, float))
    D = pp.pose_points(co) - P0
    x, z = np.abs(P0[:, 0]), P0[:, 2]
    s = pf.sstep
    w = s(1.10, 1.17, z) * (1 - s(1.40, 1.44, z)) * (1 - s(.17, .22, x))
    act = w > 0
    e = np.concatenate([F[:, [i, (i + 1) % F.shape[1]]] for i in range(F.shape[1])])
    e = e[act[e].any(1)]
    e = np.concatenate([e, e[:, ::-1]])
    deg = np.bincount(e[:, 0], minlength=len(co)).astype(float)
    for _ in range(it):
        m = np.stack([np.bincount(e[:, 0], D[e[:, 1], k], minlength=len(co)) for k in range(3)], 1) / np.maximum(deg, 1)[:, None]
        D = np.where(act[:, None], D + (m - D) * w[:, None], D)
    return P0 + D


def build_skin(collection, level=2):
    """fallback skin when the gown module is unavailable: posed body with the shared skin attributes"""
    co, F = rest_head(level)
    P = np.array(pp.PLACE, float)
    w = posed_skin(co, F) @ P[:3, :3].T + P[:3, 3]
    at = ph.skin_attributes(co)
    at["rest"] = co
    return sl.mesh_from("princess_skin", w, F, collection, attrs=at, material=ph.skin_material())


def gaze_to(target, M):
    """yaw / pitch (deg) of the eyes in head space so that both look at a world-space target"""
    t = np.linalg.inv(M) @ np.array([*target, 1.0])
    d = t[:3] - np.array([0, pf.EYE_C[1], pf.EYE_C[2]])
    return float(np.degrees(np.arctan2(d[0], -d[1]))), float(np.degrees(np.arctan2(d[2], np.hypot(d[0], d[1]))))


def build_face(collection, look_at=None, gaze=None, limit=(24, 14)):
    """eyes, brows, lashes, tear line built in rest space and carried by the head matrix"""
    M = head_world()
    if gaze is None:
        g = gaze_to(look_at, M) if look_at is not None else (0, 0)
        gaze = (float(np.clip(g[0], -limit[0], limit[0])), float(np.clip(g[1], -limit[1], limit[1])))
        print("[princess] gaze wanted", np.round(g, 1), "used", np.round(gaze, 1), flush=True)
    co, F = rest_head(2)
    k = co[F].mean(1)
    F = F[(k[:, 2] > 1.38) & (np.abs(k[:, 0]) < .12)]
    before = set(collection.objects)
    ph.build_eyes(collection, gaze=gaze)
    ph.build_brows(co, F, collection)
    ph.build_lashes(co, collection)
    ph.build_tearline(co, collection)
    root = bpy.data.objects.new("princess_head_root", None)
    collection.objects.link(root)
    root.matrix_world = Matrix(M.tolist())
    for o in set(collection.objects) - before:
        if o is not root and o.parent is None:
            o.parent = root
    return root


def build(collection, lod="final", frame=1, look_at=(1.10, 1.52, 1.05), gaze=None, hair=True, dress=True):
    done = []
    if dress and importlib.util.find_spec("princess_dress"):
        importlib.import_module("princess_dress").build(collection, lod=lod, frame=frame)
        done.append("dress")
    else:
        build_skin(collection)
    build_face(collection, look_at, gaze)
    if hair and importlib.util.find_spec("princess_hair"):
        importlib.import_module("princess_hair").build(collection, head_M=head_world(), lod=lod, frame=frame)
        done.append("hair")
    print("[princess] built with", done, flush=True)

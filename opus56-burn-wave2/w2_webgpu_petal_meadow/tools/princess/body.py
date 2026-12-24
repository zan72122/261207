"""姫の体：CC0 の人体素体（Blender Studio Human Base Meshes v1.4.1）を自作の顔変形ずみ静止姿勢から、丘に立つ姿勢へ変形する"""
import os, sys, numpy as np
sys.path.insert(0, os.path.dirname(__file__)); import pose as pp
def load(): d = np.load(os.environ["SKIN_NPZ"]); return {k: d[k] for k in d.files}
def to_scene(p): return np.stack([p[..., 0], p[..., 2], -p[..., 1]], -1)          # z上・-y前 → y上・+z前
def normals(P, F):
    T = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]]); n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); N = np.stack([np.bincount(T.ravel(), np.repeat(n[:, k], 3), minlength=len(P)) for k in range(3)], 1); return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)
def posed(co, F, it=90):
    P0 = pp.slender(np.asarray(co, float)); D = pp.pose_points(co) - P0; x, z = np.abs(P0[:, 0]), P0[:, 2]; s = pp.sstep
    w = s(1.10, 1.17, z) * (1 - s(1.40, 1.44, z)) * (1 - s(.17, .22, x)); act = w > 0; e = np.concatenate([F[:, [i, (i + 1) % 4]] for i in range(4)]); e = e[act[e].any(1)]; e = np.concatenate([e, e[:, ::-1]]); deg = np.bincount(e[:, 0], minlength=len(co)).astype(float)
    for _ in range(it):
        m = np.stack([np.bincount(e[:, 0], D[e[:, 1], k], minlength=len(co)) for k in range(3)], 1) / np.maximum(deg, 1)[:, None]; D = np.where(act[:, None], D + (m - D) * w[:, None], D)
    return P0 + D
if __name__ == "__main__":
    import look; from PIL import Image
    d = load(); P = to_scene(posed(d["rest"], d["F"])); F = d["F"]; N = normals(P, F); print("bbox", P.min(0), P.max(0)); C = np.tile([.95, .78, .68], (len(P), 1)); C[d["lip"] > .5] = [.8, .3, .35]
    ims = [look.splat(P, N, C, a) for a in (0, -30, -90, 60, 180)]; ims += [look.splat(P, N, C, -22, span=.42, cy=1.52, h=840, w=700)]; Image.fromarray(np.concatenate(ims, 1)).save(sys.argv[1])

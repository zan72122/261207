"""焼き上がりを pack.mjs が読む生配列に書き出す。色は仕上げ後の表示色(リニア)。"""
import os, json
import numpy as np
from scipy.spatial import cKDTree
from extract import WORK, jobs, simplify
from bake import smooth
from post import display_linear

GLASS = {"ice_uni", "ice_swan", "ice_col", "ice_flora", "crystal"}
out = os.path.join(WORK, "raw"); os.makedirs(out, exist_ok=True)
manifest = []
def put(name, cls, V, F, C=None, N=None, uv=None, tex=None):
    m = dict(name=name, cls=cls, tex=tex)
    for key, a, t in (("pos", V, "f4"), ("col", C, "f4"), ("nor", N, "f4"), ("uv", uv, "f4"), ("idx", F, "u4")):
        if a is None: continue
        np.ascontiguousarray(a, t).tofile(os.path.join(out, f"{name}.{key}")); m[key] = 1
    manifest.append(m)

# 全体を200万三角形以下にするための仕上げの簡略化(色と法線は最寄りの頂点から引き継ぐ)
LIMIT = dict(flora=300000, hall=200000, unicorn=165000, hairhead=140000, hairlong=110000, chandelier=80000, skirt=80000, crown=60000, bodice=70000)
def despeckle(C, F):
    """布の重なりにできた黒い点(重なりの内側に隠れて暗く焼けた頂点)を周りの明るさで埋める"""
    l = np.array([.25, .6, .15])
    for _ in range(3):
        S = smooth(C, F, 6); bad = (C @ l) < (S @ l) * .72
        C = np.where(bad[:, None], S, C)
    return C

for j in jobs():
    z = np.load(os.path.join(WORK, j["name"] + ".baked.npz")); C = display_linear(z["C"]); V, F, N = z["V"], z["F"], z["N"]
    if j["name"] in LIMIT and len(F) > LIMIT[j["name"]]:
        v, f = simplify(V, F, LIMIT[j["name"]]); i = cKDTree(V).query(v)[1]; V, F, N, C = v, f, N[i], C[i]
    if j["cls"] == "cloth": C = despeckle(C, F)
    if j["cls"] == "lash": C[:] = [.045, .022, .012]
    put(j["name"], "ice" if j["cls"].startswith("ice") else j["cls"], V, F, C=C, N=N if j["cls"] in GLASS else None)
z = np.load(os.path.join(WORK, "floor.planes.npz")); v, f = simplify(z["V"], z["F"], 80000)
put("floor", "floor", v, f, uv=np.stack([(v[:, 0] + 4.75) / 9.5, (v[:, 2] + 9.2) / 15.8], 1), tex="floor.jpg")
for n in ("panelL", "panelR", "panelB", "panelF"):
    z = np.load(os.path.join(WORK, n + ".planes.npz")); put(n, "panel", z["V"], z["F"], uv=z["uv"], tex=n + ".jpg")
z = np.load(os.path.join(WORK, "water.planes.npz")); put("water", "water", z["V"], z["F"], N=np.tile([0, 1, 0.], (len(z["V"]), 1)))
json.dump(manifest, open(os.path.join(out, "manifest.json"), "w"))

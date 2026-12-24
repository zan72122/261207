"""距離場を格子で評価して等値面を取り出す(近傍だけ細かく評価するマーチングキューブ)。"""
import os, sys, time
import numpy as np, moderngl
from skimage.measure import marching_cubes
import fast_simplification
import glsl

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.environ.get("SDF_WORK", os.path.join(HERE, "..", ".cache"))
os.makedirs(WORK, exist_ok=True)

class Field:
    W = 2048
    def __init__(self):
        self.ctx = moderngl.create_standalone_context(backend="egl")
        src = glsl.patched(glsl.original())
        self.p = glsl.program(self.ctx, src, open(os.path.join(HERE, "field.glsl"), encoding="utf-8").read())
        self.p["uStrand"].value = .0008
        self.va = self.ctx.vertex_array(self.p, [])
        self.tex = self.ctx.texture((self.W, self.W), 4, dtype="f4")
        self.out = self.ctx.texture((self.W, self.W), 4, dtype="f4")
        self.fb = self.ctx.framebuffer([self.out])
    def __call__(self, layer, P, channel=0):
        self.ctx.__enter__()   # 焼き込み側の文脈と併用するので毎回切り替える
        self.p["uL"].value = layer
        res = np.empty(len(P), "f4"); W = self.W
        for s in range(0, len(P), W * 512):
            q = P[s:s + W * 512]; rows = (len(q) + W - 1) // W
            buf = np.zeros((rows * W, 4), "f4"); buf[:len(q), :3] = q
            self.tex.write(buf.tobytes(), viewport=(0, 0, W, rows)); self.tex.use(0)
            self.fb.use(); self.fb.viewport = (0, 0, W, rows)
            self.va.render(vertices=3)
            a = np.frombuffer(self.fb.read(viewport=(0, 0, W, rows), components=4, dtype="f4"), "f4").reshape(-1, 4)
            res[s:s + len(q)] = a[:len(q), channel]
        return res

def surface(field, layer, lo, hi, h, B=8, K=1.25):
    lo = np.array(lo, "f8"); n = np.maximum(np.ceil((np.array(hi) - lo) / (h * B)).astype(int), 1)
    # 1) 塊(B ボクセル角)の中心を調べ、面が通りうる塊だけ残す
    g = np.stack(np.meshgrid(*[np.arange(k) for k in n], indexing="ij"), -1).reshape(-1, 3)
    rad = h * B * np.sqrt(3) / 2
    d = field(layer, (lo + (g + .5) * h * B).astype("f4"))
    g = g[np.abs(d) < rad * K + h]
    if len(g) == 0: return np.zeros((0, 3)), np.zeros((0, 3), int)
    off = np.stack(np.meshgrid(*[np.arange(B + 1)] * 3, indexing="ij"), -1).reshape(-1, 3)
    dims = n * B + 1
    Vs, Fs, base = [], [], 0
    for s in range(0, len(g), 6000):
        gg = g[s:s + 6000]
        idx = (gg[:, None, :] * B + off[None]).reshape(-1, 3)
        key = (idx[:, 0] * dims[1] + idx[:, 1]) * dims[2] + idx[:, 2]
        u, inv = np.unique(key, return_inverse=True)
        ui = np.stack([u // (dims[1] * dims[2]), (u // dims[2]) % dims[1], u % dims[2]], -1)
        val = field(layer, (lo + ui * h).astype("f4"))[inv].reshape(len(gg), B + 1, B + 1, B + 1)
        mn = val.min((1, 2, 3)); mx = val.max((1, 2, 3))
        for i in np.nonzero((mn < 0) & (mx > 0))[0]:
            v, f, _, _ = marching_cubes(val[i], 0.0)
            Vs.append(v + gg[i] * B); Fs.append(f + base); base += len(v)
    if not Vs: return np.zeros((0, 3)), np.zeros((0, 3), int)
    V = np.concatenate(Vs); F = np.concatenate(Fs)
    # 塊の境目の頂点を溶接
    q = np.round(V * 512).astype(np.int64)
    _, first, inv = np.unique(q, axis=0, return_index=True, return_inverse=True)
    V = lo + V[first] * h; F = inv.reshape(-1)[F]
    F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    return V, F

def crop(V, F, keep):
    F = F[keep(V[F].mean(1))]
    u, inv = np.unique(F, return_inverse=True)
    return V[u], inv.reshape(-1, 3)

def simplify(V, F, target):
    if len(F) <= target: return V, F
    v, f = fast_simplification.simplify(V.astype("f4"), F.astype("i4"), target_reduction=1 - target / len(F), agg=5)
    return np.asarray(v, "f8"), np.asarray(f, "i8")

# 身体の座標(元の 31_princess と同じ)
BO = np.array([.20, 1.50, -1.05]); BF = np.array([-.6157, 0, .7880]); BL = np.array([.7880, 0, .6157])
def body(b): return BO + b[0] * BL + np.array([0, b[1], 0]) + b[2] * BF
def bbox_body(lo, hi):
    c = np.array([body((x, y, z)) for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])])
    return c.min(0), c.max(0)
def to_body(P):
    q = P - BO; return np.stack([q @ BL, q[:, 1], q @ BF], 1)
def headbox(P, m=0.):
    b = to_body(P); return (np.abs(b[:, 0]) < .115 + m) & (b[:, 1] > -.14 - m) & (b[:, 1] < .15 + m) & (np.abs(b[:, 2] + .04) < .14 + m)

def jobs():
    head = bbox_body((-.116, -.141, -.181), (.116, .151, .101))
    bodyb = bbox_body((-.56, -.82, -.25), (.30, .10, .24))
    J = []
    def add(name, cls, layer, boxes, h, target, keep=None, K=1.25, B=8):
        J.append(dict(name=name, cls=cls, layer=layer, boxes=boxes, h=h, target=target, keep=keep, K=K, B=B))
    add("face", "skin", 0, [head], .0009, 170000, lambda c: headbox(c, .0025))
    add("body", "skin", 0, [bodyb], .0024, 60000, lambda c: ~headbox(c, -.0015))
    eyes = [bbox_body((s - .024, -.022, -.022), (s + .024, .022, .032)) for s in (-.0268, .0268)]
    add("eyes", "eye", 1, eyes, .00035, 36000)
    lb = [bbox_body((s - .040, -.022, -.012), (s + .040, .050, .045)) for s in (-.034, .034)]
    add("lashes", "lash", 2, [bbox_body((-.078, -.022, -.030), (.078, .050, .050))], .00024, 110000)
    add("crown", "crown", 3, [bbox_body((-.125, -.02, -.14), (.125, .16, .07))], .0008, 90000)
    add("bodice", "cloth", 4, [bbox_body((-.24, -.57, -.27), (.24, -.19, .14))], .0018, 90000)
    add("skirt", "cloth", 4, [bbox_body((-.56, -1.52, -.66), (.56, -.53, .50))], .0036, 110000, lambda c: to_body(c)[:, 1] < -.56)
    add("hairhead", "hair", 5, [head, bbox_body((-.125, -.145, -.18), (.125, .17, .11))][1:], .0012, 200000, lambda c: to_body(c)[:, 1] > -.1385)
    add("hairlong", "hair", 5, [bbox_body((-.36, -.66, -.32), (.36, -.12, .16))], .0024, 140000, lambda c: to_body(c)[:, 1] <= -.1315)
    add("unicorn", "ice_uni", 6, [((-2.45, -.03, -2.6), (.15, 2.05, -.35))], .0045, 210000)
    add("swan", "ice_swan", 7, [((.65, -.03, -2.35), (1.95, 1.65, -1.15))], .0036, 80000)
    add("columns", "ice_col", 8, [((s * 2.98 - .30, -.02, -8.9), (s * 2.98 + .30, 2.77, 6.3)) for s in (-1, 1)], .012, 90000)
    add("icicles", "ice_col", 9, [((s * 2.72 - .2, 2.5, -8.2), (s * 2.72 + .2, 4.0, 5.6)) for s in (-1, 1)], .006, 40000)
    add("chandelier", "crystal", 10, [((-1.08, 2.88, -3.68), (1.08, 6.2, -1.52))], .0045, 120000)
    add("hall", "snow", 11, [((-4.98, -.03, -9.45), (4.98, 6.45, 6.62))], .022, 330000)
    add("flora", "flora", 13, [((-3.2, -.012, -2.0), (3.2, .40, 4.8))], .0024, 560000, K=1.3)
    add("iceflora", "ice_flora", 14, [((-1.8, -.012, -1.9), (.5, .40, .3))], .0024, 50000, K=1.3)
    return J

if __name__ == "__main__":
    fld = Field(); only = sys.argv[1:]
    for j in jobs():
        if only and j["name"] not in only: continue
        t = time.time(); Vs, Fs, base = [], [], 0; raw = 0
        for lo, hi in j["boxes"]:
            V, F = surface(fld, j["layer"], lo, hi, j["h"], B=j["B"], K=j["K"])
            if j["keep"] and len(F): V, F = crop(V, F, j["keep"])
            raw += len(F)
            Vs.append(V); Fs.append(F + base); base += len(V)
        V = np.concatenate(Vs); F = np.concatenate(Fs).astype("i8")
        V, F = simplify(V, F, j["target"])
        np.savez(os.path.join(WORK, j["name"] + ".npz"), V=V, F=F, raw=raw, h=j["h"])
        print(f'{j["name"]}: raw {raw} -> {len(F)} tris, {time.time()-t:.0f}s', flush=True)

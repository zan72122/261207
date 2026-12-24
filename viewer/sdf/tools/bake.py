"""元の経路追跡(90_trace)をそのまま使い、カメラの代わりに頂点・テクセルから光線を出して色を焼く。"""
import os, sys, time, glob
import numpy as np, moderngl
import glsl
from extract import WORK, jobs, to_body, body

W = 512

class Tracer:
    def __init__(self):
        self.ctx = moderngl.create_standalone_context(backend="egl")
        src = glsl.patched(glsl.original())
        a = src.index("vec2 j=rnd2(); j=.5+.95"); b = src.index("t=0.; tfree=0.; thr=vec3(1);", a)
        src = src[:a] + "ro=texelFetch(tO,ivec2(gl_FragCoord.xy),0).xyz; rd=texelFetch(tD,ivec2(gl_FragCoord.xy),0).xyz; " + src[b:]
        src = src.replace("uniform vec2 uRes, uOfs;", "uniform sampler2D tO,tD; uniform vec2 uRes, uOfs;")
        for x, y in (("oMin(f.dO,f.id" if "oMin(f.dO,f.id" in src else "if(f.dO<gO){ gO=f.dO;", "if(f.dO-.0008<gO){ gO=f.dO-.0008;"),):
            assert x in src; src = src.replace(x, y)
        head, rest = src.split("\n", 1)
        self.p = self.ctx.program(vertex_shader="#version 450\nvoid main(){gl_Position=vec4(vec2((gl_VertexID&1)*4-1,(gl_VertexID>>1)*4-1),0,1);}",
                                  fragment_shader=head + "\n#define PASS_TRACE 1\n" + rest)
        cfg = dict(glsl.shots(src)["_"]); cfg["uStrand"] = .0008; cfg["uRes"] = [4000., 4000.]
        for k, v in cfg.items():
            if k in self.p: self.p[k].value = tuple(v) if isinstance(v, list) else v
        self.p["uOfs"].value = (0., 0.)
        for k, v in (("tO", 0), ("tD", 1)): self.p[k].value = v
        self.va = self.ctx.vertex_array(self.p, [])
        self.tO = self.ctx.texture((W, W), 4, dtype="f4"); self.tD = self.ctx.texture((W, W), 4, dtype="f4")
        self.out = [self.ctx.texture((W, W), 4, dtype="f4") for _ in range(3)]
        self.fb = self.ctx.framebuffer(self.out)

    def __call__(self, O, D, spp, label=""):
        self.ctx.__enter__()
        res = np.zeros((len(O), 3), "f4"); t0 = time.time(); last = t0
        for s in range(0, len(O), W * W):
            n = min(W * W, len(O) - s); rows = (n + W - 1) // W
            for tex, A in ((self.tO, O), (self.tD, D)):
                buf = np.zeros((rows * W, 4), "f4"); buf[:n, :3] = A[s:s + n]; tex.write(buf.tobytes(), viewport=(0, 0, W, rows))
            self.tO.use(0); self.tD.use(1); self.fb.use()
            acc = np.zeros((rows * W, 4)); 
            for y in range(0, rows, 64):      # 帯に分けて描く
                h = min(64, rows - y)
                for k in range(spp // 4):
                    self.p["uSeed"].value = 1 + k * 4; self.p["uSpp"].value = 4
                    self.fb.viewport = (0, y, W, h); self.va.render(vertices=3)
                    acc[y * W:(y + h) * W] += np.frombuffer(self.fb.read(viewport=(0, y, W, h), components=4, dtype="f4"), "f4").reshape(-1, 4)
                if time.time() - last > 60:
                    last = time.time(); print(f"  {label} {s + min(n,(y+h)*W)}/{len(O)} {last-t0:.0f}s", flush=True)
            res[s:s + n] = (acc[:, :3] / np.maximum(acc[:, 3:], 1))[:n]
        return res

def normals(V, F):
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    N = np.zeros_like(V)
    for k in range(3): np.add.at(N, F[:, k], fn)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-20)

def smooth(C, F, it):
    E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]])
    for _ in range(it):
        S = C.copy(); w = np.ones(len(C))
        for a, b in ((0, 1), (1, 0)):
            np.add.at(S, E[:, a], C[E[:, b]]); np.add.at(w, E[:, a], 1)
        C = S / w[:, None]
    return C

def view_dirs(P, N, name):
    # 色を見る向き: 法線と「鑑賞位置への向き」の中間(視点依存の艶はこの向きで固定)
    head = name in ("face", "eyes", "lashes", "crown", "hairhead", "bodice", "body", "skirt", "hairlong")
    eye = body((0, 0, 1.6)) if head else np.array([.48, 1.6, 3.7])
    E = eye - P; E /= np.linalg.norm(E, axis=1, keepdims=True)
    D = N + .8 * E; D /= np.maximum(np.linalg.norm(D, axis=1, keepdims=True), 1e-9)
    return np.where((D * N).sum(1, keepdims=True) > .35, D, N)

SPP = dict(face=192, eyes=128, body=192, bodice=96, skirt=64, hall=64, flora=16, hairhead=64, hairlong=64, crown=48)
# 焼きむら取り(隣の頂点と平均する回数)
SMOOTH = dict(face=2, body=4, eyes=0, lashes=0, flora=1, crown=1, hall=7, hairhead=2, hairlong=3, unicorn=1)

if __name__ == "__main__":
    tr = Tracer()
    for j in jobs():
        name = j["name"]
        if sys.argv[1:] and name not in sys.argv[1:]: continue
        t = time.time(); z = np.load(os.path.join(WORK, name + ".npz")); V, F = z["V"], z["F"]
        N = normals(V, F)
        # 面の向きを「外向き」にそろえる(多数決: 元の距離場が増える向き)
        from extract import Field
        if "fld" not in globals(): fld = Field()
        i = np.random.default_rng(1).integers(0, len(V), 4000); e = j["h"] * .6
        g = fld(j["layer"], (V[i] + N[i] * e).astype("f4")) - fld(j["layer"], (V[i] - N[i] * e).astype("f4"))
        if np.mean(np.sign(g)) < 0: F = F[:, ::-1]; N = -N
        D = view_dirs(V, N, name); off = max(1.5 * j["h"], .0025)
        if name == "lashes": C = np.zeros((len(V), 3), "f4")
        else: C = tr(V + D * off, -D, SPP.get(name, 32), name)
        C = smooth(C.astype("f8"), F, SMOOTH.get(name, 2))
        np.savez(os.path.join(WORK, name + ".baked.npz"), V=V, F=F, N=N, C=C.astype("f4"))
        print(f"{name}: {len(V)} verts baked {time.time()-t:.0f}s", flush=True)

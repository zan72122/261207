"""姫の衣装：身頃は体の曲面から起こし、スカートは cloth.cpp の布計算、重ねは花弁形に裁つ。座標は y上・+z前（姫の局所）"""
import os, subprocess, numpy as np, pose as pp, body
WIND = np.array([-.35, .02, -.937]) * 3.9        # 姫から見た風（左奥から背後へ抜ける）
WAIST_Y = 1.085
def j(n): return body.to_scene(pp.GLOBAL_POS[n])
def waist_ring(P, own, nu, y=WAIST_Y, off=.007):
    k = (np.abs(P[:, 1] - y) < .012) & own; q = P[k]; c = q.mean(0); a = np.arctan2(q[:, 0] - c[0], q[:, 2] - c[2]); r = np.hypot(q[:, 0] - c[0], q[:, 2] - c[2]); t = np.arange(nu) / nu * 2 * np.pi - np.pi
    R = np.array([np.max(r[np.abs(np.angle(np.exp(1j * (a - x)))) < .10]) for x in t]); 
    for _ in range(12): R = (np.roll(R, 1) + 2 * R + np.roll(R, -1)) / 4
    return np.stack([c[0] + np.sin(t) * (R + off), np.full(nu, y), c[2] + np.cos(t) * (R + off)], 1)
def caps():
    o = []; A = lambda a, b, ra, rb: o.append((*a, *b, ra, rb))
    for s in "LR": A(j(f"hip.{s}"), j(f"knee.{s}"), .100, .066); A(j(f"knee.{s}"), j(f"ankle.{s}"), .066, .046); A(j(f"ankle.{s}"), j(f"toe.{s}"), .050, .040)
    p = j("pelvis"); A(p + [-.055, .02, -.012], p + [.055, .02, -.012], .128, .128); A(p + [-.07, -.06, -.03], p + [.07, -.06, -.03], .118, .118); A(j("elbow.R"), j("wrist.R"), .046, .036); A(j("wrist.R"), j("wrist.R") + (j("wrist.R") - j("elbow.R")) * .55, .050, .048)
    A(p + [.0, .06, -.01], [p[0], .0, p[2] - .03], .135, .275)     # ペチコート：前側も釣鐘形に保つ
    return o
def skirt(P, own, nu=224, nv=84, L=1.10, flare=.62, T=4.2):
    w = waist_ring(P, own, nu); c = caps(); s = f"{nu} {nv} {L} {flare} {WIND[0]} {WIND[1]} {WIND[2]} {T}\n" + "\n".join("%f %f %f" % tuple(p) for p in w) + f"\n{len(c)}\n" + "\n".join(" ".join("%f" % v for v in k) for k in c)
    r = subprocess.run([os.environ["CLOTH_BIN"]], input=s.encode(), stdout=subprocess.PIPE, check=True, timeout=170); return np.frombuffer(r.stdout, np.float32).reshape(nv, nu, 3).astype(float)
if __name__ == "__main__":
    import sys, time, look; from PIL import Image
    d = body.load(); P = body.to_scene(body.posed(d["rest"], d["F"])); own = np.isin(pp.nearest_owner_names(d["rest"]), ["pelvis", "spine1", "chest", "upperchest"]) | (np.abs(d["rest"][:, 0]) < .13) & (d["rest"][:, 2] > .9) & (d["rest"][:, 2] < 1.2)
    t = time.time(); G = skirt(P, own); print("布", time.time() - t, "s", G.reshape(-1, 3).min(0), G.reshape(-1, 3).max(0)); np.save(sys.argv[2], G)
    U = np.stack([G], 0)[0]; up = lambda A: np.repeat(np.repeat(A, 3, 0), 3, 1)
    import scipy.ndimage as nd; Z = np.stack([nd.zoom(np.concatenate([G[..., k], G[:, :1, k]], 1), 5, order=1) for k in range(3)], -1); n = np.cross(np.gradient(Z, axis=1), np.gradient(Z, axis=0)); n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9; n = -n
    N0 = body.normals(P, d["F"]); C0 = np.tile([.95, .78, .68], (len(P), 1)); q = Z.reshape(-1, 3); nq = n.reshape(-1, 3); 
    PP = np.concatenate([P, q, q]); NN = np.concatenate([N0, nq, -nq]); CC = np.concatenate([C0, np.tile([.95, .70, .78], (len(q), 1)), np.tile([.6, .4, .5], (len(q), 1))])
    Image.fromarray(np.concatenate([look.splat(PP, NN, CC, a, span=2.0, w=700) for a in (-22, 60, 180, -110)], 1)).save(sys.argv[1])

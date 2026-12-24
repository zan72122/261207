"""床(高さ場)・水面・光る氷煉瓦の板。格子で直接作り、床と板の色はテクスチャに焼く。"""
import os
import numpy as np
from PIL import Image
from scipy.ndimage import median_filter, gaussian_filter
from extract import Field, WORK, simplify, crop
from bake import Tracer, normals
from post import tonemap

fld = Field(); tr = Tracer()
X0, X1, Z0_, Z1 = -4.75, 4.75, -9.2, 6.6

def grid(x, z):
    X, Z = np.meshgrid(x, z); P = np.stack([X, np.zeros_like(X), Z], -1).reshape(-1, 3)
    nz, nx = X.shape; i = np.arange(nz * nx).reshape(nz, nx)
    a, b, c, d = i[:-1, :-1], i[:-1, 1:], i[1:, :-1], i[1:, 1:]
    F = np.concatenate([np.stack([a, c, b], -1).reshape(-1, 3), np.stack([b, c, d], -1).reshape(-1, 3)])
    return P, F

def height(P):
    Q = P.copy(); Q[:, 1] = 0
    return -fld(12, Q.astype("f4")) / .8

# 床: 水際と熊手の目が出るよう 1.3cm 格子で作り、簡略化
P, F = grid(np.linspace(X0, X1, 730), np.linspace(Z0_, Z1, 1220))
P[:, 1] = height(P)
P, F = simplify(P, F, 130000)
uv = np.stack([(P[:, 0] - X0) / (X1 - X0), (P[:, 2] - Z0_) / (Z1 - Z0_)], 1)
TW, TH = 768, 1280
T, _ = grid(X0 + (np.arange(TW) + .5) / TW * (X1 - X0), Z0_ + (np.arange(TH) + .5) / TH * (Z1 - Z0_))
T[:, 1] = height(T)
D = np.tile([0., 1., 0.], (len(T), 1)); eye = np.array([.48, 1.6, 3.7]) - T; eye /= np.linalg.norm(eye, axis=1, keepdims=True)
D = D + .5 * eye; D /= np.linalg.norm(D, axis=1, keepdims=True)
C = tr(T + D * .03, -D, 12, "floor").reshape(TH, TW, 3)
C = gaussian_filter(median_filter(C, size=(3, 3, 1)), (.6, .6, 0))
Image.fromarray(tonemap(C)).save(os.path.join(WORK, "floor.jpg"), quality=88)
np.savez(os.path.join(WORK, "floor.planes.npz"), V=P, F=F, uv=uv)

# 水面: 水際より内側だけ
P, F = grid(np.linspace(-2.6, 1.6, 420), np.linspace(-1.9, 4.8, 670))
shore = fld(12, P.astype("f4"), 1)
P[:, 1] = -.0135
P, F = crop(P, F, lambda c: np.ones(len(c), bool))
F = F[(shore[F] < .09).any(1)]; u, inv = np.unique(F, return_inverse=True); P, F = P[u], inv.reshape(-1, 3)
P, F = simplify(P, F, 16000)
np.savez(os.path.join(WORK, "water.planes.npz"), V=P, F=F)

# 窓の外の氷煉瓦(発光面)
XW, ZB, ZF = 4.75, -9.2, 6.6
quads = [("panelL", (-XW - .19, 0, ZF), (0, 0, ZB - ZF), 4.3, (1, 0, 0), 1536, 384),
         ("panelR", (XW + .19, 0, ZB), (0, 0, ZF - ZB), 4.3, (-1, 0, 0), 1536, 384),
         ("panelB", (-3.0, 0, ZB - .13), (6.0, 0, 0), 5.0, (0, 0, 1), 512, 448),
         ("panelF", (3.0, 0, ZF - .01), (-6.0, 0, 0), 6.3, (0, 0, -1), 448, 448)]
for name, o, du, H, n, w, h in quads:
    o, du, n = np.array(o, float), np.array(du, float), np.array(n, float)
    u = (np.arange(w) + .5) / w; v = (np.arange(h) + .5) / h
    U, Vv = np.meshgrid(u, v); T = o + U[..., None] * du + Vv[..., None] * np.array([0, H, 0.])
    T = T.reshape(-1, 3)
    C = tr(T + n * .012, np.tile(-n, (len(T), 1)), 4, name).reshape(h, w, 3)
    Image.fromarray(tonemap(C)).save(os.path.join(WORK, name + ".jpg"), quality=85)
    V = np.array([o, o + du, o + du + [0, H, 0], o + [0, H, 0]])
    Fq = np.array([[0, 1, 2], [0, 2, 3]])
    if np.dot(np.cross(V[1] - V[0], V[2] - V[0]), n) < 0: Fq = Fq[:, ::-1]
    np.savez(os.path.join(WORK, name + ".planes.npz"), V=V, F=Fq, uv=np.array([[0, 0], [1, 0], [1, 1], [0, 1.]]))
print("planes done")

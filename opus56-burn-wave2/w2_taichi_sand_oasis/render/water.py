"""泉の水面: 流体カーネル（sim.spring）の水位と波の高さを立体の面にし、底まで閉じた体積として吸収を持たせる"""
import numpy as np, os, bpy
from core.paths import cache
from core import terrain as TR
from render import world as W
def build(T, cam=None):
    f = cache('spring.npz')
    if os.path.exists(f):
        d = np.load(f); x0, y0, dx, eta, wet = float(d['x0']), float(d['y0']), float(d['dx']), d['eta'], d['mask']; n, m = eta.shape
    else: x0, y0, dx, n, m = -52., -52., .2, 520, 440; eta = np.zeros((n, m)); wet = None
    X, Y = np.meshgrid(x0 + np.arange(n) * dx, y0 + np.arange(m) * dx, indexing='ij'); g = T.height(X, Y)
    keep = (TR.shore(X, Y) < 1.2) if wet is None else wet; Z = eta
    if wet is not None:  # 水の縁を 60cm 外まで延ばして砂の下へ潜らせる（格子のぎざぎざの縁を見せず、砂の面との交わりが水ぎわになる）
        from scipy import ndimage as nd
        w = wet.astype(bool); dist, ix = nd.distance_transform_edt(~w, return_indices=True); Z = eta[ix[0], ix[1]]; Zs = nd.gaussian_filter(Z, 2.); e = np.clip(dist * dx / .25, 0, 1); Z = (Z * (1 - e) + Zs * e - .03 * np.clip(dist * dx - .12, 0, 1)).astype(eta.dtype); keep = w | ((dist * dx < .60) & (g > Z - .04))
    idx = np.arange(n * m).reshape(n, m); k = keep[:-1, :-1] & keep[1:, :-1] & keep[1:, 1:] & keep[:-1, 1:]; q = np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], -1)[k]
    P = np.stack([X, Y, Z], -1).reshape(-1, 3); B = P.copy(); B[:, 2] = np.minimum(g.ravel(), Z.ravel()) - .25; F = np.concatenate([q, q[:, ::-1] + n * m])
    e = {}; ed = np.concatenate([q[:, [0, 1]], q[:, [1, 2]], q[:, [2, 3]], q[:, [3, 0]]]); key = np.sort(ed, 1); _, inv, cnt = np.unique(key[:, 0] * (n * m) + key[:, 1], return_inverse=True, return_counts=True); b = ed[cnt[inv] == 1]; F = np.concatenate([F, np.stack([b[:, 1], b[:, 0], b[:, 0] + n * m, b[:, 1] + n * m], -1)])
    P = np.concatenate([P, B]); u, r = np.unique(F, return_inverse=True); me = W.raw_mesh('water', P[u], r.reshape(F.shape), mats=[W.water_material()]); o = W.link('water', me); print('水面', len(F)); return o

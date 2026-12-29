#!/usr/bin/env python3
"""焼いた画布を WebP にする。tex.py RAWDIR OUTDIR"""
import sys, numpy as np; from PIL import Image
R, O = sys.argv[1], sys.argv[2]
import os
def load(n, w, h): return np.frombuffer(open(f'{R}/{n}.rgba', 'rb').read(), np.uint8).reshape(h, w, 4)
def sv(a, n, q): Image.fromarray(a).save(f'{O}/{n}.webp', quality=q, method=6); print(n, a.shape, os.path.getsize(f'{O}/{n}.webp'))
def blur(q, r):
    k = np.exp(-.5 * (np.arange(-3 * r, 3 * r + 1) / r) ** 2); k /= k.sum()
    for ax in (0, 1): q = np.apply_along_axis(lambda x: np.convolve(np.pad(x, 3 * r, 'edge'), k, 'valid'), ax, q)
    return q
def hairy(c, r):  # 眉と頭皮：毛の間に地色が透けて灰色の点々に見えるので、毛の色を下地にも敷く。唇（赤い）は除く
    f = c.astype(np.float32) / 255.; l = f @ np.array([.3, .59, .11], np.float32); st = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    m = st(.66, .40, l) * st(.20, .13, f[..., 0] - f[..., 1]); d = blur(m, r); k = np.clip(np.maximum(m * .9, st(.10, .62, d) * .86), 0, 1)[..., None]
    return np.clip((f * (1 - k) + np.minimum(f, f * .35 + np.array([.150, .085, .055], np.float32)) * k) * 255 + .5, 0, 255).astype(np.uint8)
n=os.path.getsize(f'{R}/face.rgba')/4; h=w=int(round(n**.5)); a=load('face',w,h); sv(hairy(a[...,:3],5),'face',93); sv(np.repeat(a[::3,::3,3:4],3,2),'face_g',85)
s = int((os.path.getsize(f'{R}/head.rgba') / 4) ** .5); a = load('head', s, s); sv(hairy(a[..., :3], 2), 'head', 92); sv(np.repeat(a[::4, ::4, 3:4], 3, 2), 'head_g', 85)
a = load('body', 1024, 1024); sv(a[..., :3], 'body', 88)
for n, w, h in (('satin', 1024, 512), ('tulle', 1024, 256)): a = load(n, w, h); sv(a[..., :3], n, 90)
s = int((os.path.getsize(f'{R}/haira.rgba') / 4) ** .5); a = load('haira', s, s); b = load('hairb', s, s)
half = lambda q: ((q[::2, ::2].astype(np.uint16) + q[1::2, ::2] + q[::2, 1::2] + q[1::2, 1::2] + 2) // 4).astype(np.uint8)
def soft(q, m, r):  # 毛束の向きと丸みは、線一本ごとの揺れを均してから使う（覆いのある所だけで平均）
    k = np.exp(-.5 * (np.arange(-3 * r, 3 * r + 1) / r) ** 2); w = m.astype(np.float32); v = q * w[..., None]
    for ax in (0, 1):
        v = np.apply_along_axis(lambda x: np.convolve(x, k, 'same'), ax, v); w = np.apply_along_axis(lambda x: np.convolve(x, k, 'same'), ax, w)
    return v / np.maximum(w, 1e-6)[..., None]
A, B = half(a), half(b); m = np.maximum(half(a[..., 3:4])[..., 0] / 255., 1e-3)
th = (A[..., 2] / 255. - .5) * 2 * np.pi; cs = soft(np.stack([np.cos(th), np.sin(th)], 2), m, 3); an = np.arctan2(cs[..., 1], cs[..., 0]) / (2 * np.pi) + .5
nm = soft(B[..., :2].astype(np.float32), m, 2); oc = A[..., 1]
u = lambda v: np.clip(np.round(v), 0, 255).astype(np.uint8)
z = np.full_like(oc, 128); sv(np.stack([oc, u(an * 255), z], 2), 'hair', 86); sv(np.stack([u(nm[..., 0]), u(nm[..., 1]), B[..., 2]], 2), 'hair_n', 86); Image.fromarray(a[..., 0]).save(f'{O}/hair_c.webp', quality=74, method=6); print('hair_c', os.path.getsize(f'{O}/hair_c.webp'))

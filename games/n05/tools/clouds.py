#!/usr/bin/env python3
"""やわらかい雲の絵を焼く。粒の濃さを立体で作り、6方向からの光の届き方を1枚ずつ計算して、
RGB の3枚ぶんに詰める（A = 右・左・上 / B = うしろ・まえ・濃さ）。ゲーム中は光の向きで混ぜる。
使い方: python3 clouds.py 出力フォルダ    必要: numpy, scipy, Pillow"""
import sys, numpy as np
from scipy.ndimage import zoom, gaussian_filter
from PIL import Image
OUT = sys.argv[1]; W, H, D = 460, 230, 112; TW, TH = 640, 320
def noise(shape, cells, rng):  # なめらかな立体ノイズ 0..1
    g = rng.random([c + 3 for c in cells]); z = zoom(g, [s / (c) for s, c in zip(shape, cells)], order=3)[:shape[0], :shape[1], :shape[2]]; return z
def fbm(shape, base, rng, oct=4, gain=.55):  # もこもこ（外へふくらみ、すじは内へ切れこむ）
    s = 0; a = 1; t = 0; c = np.array(base, float)
    for _ in range(oct): s = s - a * np.abs(noise(shape, [max(1, int(round(x))) for x in c], rng) * 2 - 1); t += a; a *= gain; c *= 2.03
    s /= t; return s
def cloud(seed, kind):
    R = np.random.default_rng(seed); y, x, z = np.meshgrid(np.linspace(-.86, .54, H, dtype=np.float32), np.linspace(-1.4, 1.4, W, dtype=np.float32), np.linspace(-.8, .8, D, dtype=np.float32), indexing='ij'); y = -y  # 上が正
    S = [(0, -.05, 0, .50)] if kind != 'wisp' else []
    n = {'puff': 9, 'long': 13, 'tower': 12, 'wisp': 11}[kind]; wx = {'puff': .80, 'long': .98, 'tower': .76, 'wisp': 1.0}[kind]
    for i in range(n):
        u = (i + .5) / n * 2 - 1; e = np.sqrt(max(0, 1 - u * u * .86)); r = {'puff': .34, 'long': .29, 'tower': .36, 'wisp': .17}[kind] * (.62 + .5 * R.random()) * (.5 + .62 * e); top = {'puff': .34, 'long': .22, 'tower': .55, 'wisp': .08}[kind]; S.append((u * wx, -.36 + r * .75 + R.random() * top * e, (R.random() - .5) * .5, r))
    for i in range(n * 3):
        q = S[R.integers(len(S))]; a, b = R.random() * 6.283, R.random() * 1.25; k = .4 + R.random() * .28; S.append((q[0] + np.cos(a) * np.cos(b) * q[3] * .82, q[1] + np.sin(b) * q[3] * .82, q[2] + np.sin(a) * np.cos(b) * q[3] * .82, q[3] * k))
    d = np.full(x.shape, 9., np.float32)
    for (cx, cy, cz, r) in S:  # なめらかにつないだ玉
        q = np.sqrt((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) - r; h = np.maximum(.075 - np.abs(d - q), 0) / .075; d = np.minimum(d, q) - h * h * .075 * .25
    f = fbm(x.shape, (5, 10, 5), R, 4, .6); f = (f - f.mean()) / f.std(); d = d + f * .040 + .006; low = np.clip((y + .47) / .13, 0, 1)  # 底はふんわり平ら
    soft = .05 if kind != 'wisp' else .11; rho = np.clip(-d / soft + .35, 0, 1) ** 1.25 * (low ** 1.5)
    ex = np.clip((1.4 - np.abs(x)) / .12, 0, 1) * np.clip((.86 - y) / .08, 0, 1); return (rho * ex).astype(np.float32)
def render(rho, sigma):
    dz = 1.6 / D; dx = 2.8 / W; dy = 1.4 / H; s = sigma; bl = gaussian_filter(rho, 5)
    def lit(ax, rev, st):  # その方向から来た光が、どれだけ残っているか（何度もはね返る分を少し足す）
        a = np.flip(rho, ax) if rev else rho; b = np.flip(bl, ax) if rev else bl; t = np.cumsum(a, ax) * st * s; u = np.cumsum(b, ax) * st * s; L = .50 * np.exp(-t * .55) + .32 * np.exp(-u * .16) + .18 * np.exp(-u * .045); return np.flip(L, ax) if rev else L
    tau = np.cumsum(rho[:, :, ::-1], 2)[:, :, ::-1] * dz * s; ab = 1 - np.exp(-rho * dz * s); w = np.exp(-(tau - rho * dz * s)) * ab; A = w.sum(2); den = np.maximum(A, 1e-4)  # 手前は z が大きい側
    out = {}
    for n, ax, rev, st in (('r', 1, True, dx), ('l', 1, False, dx), ('t', 0, False, dy), ('b', 2, False, dz), ('f', 2, True, dz)): out[n] = (w * lit(ax, rev, st)).sum(2) / den
    return out, A
def fill(c, A):  # 透明な所にも色をのばして、ふちの黒ずみを防ぐ
    n = c * A; k = A.copy()
    for s in (2, 5, 12, 30): n += gaussian_filter(c * A, s) * .02; k += gaussian_filter(A, s) * .02
    return n / np.maximum(k, 1e-6)
if __name__ == '__main__':
    which = [('long', 3), ('puff', 21), ('tower', 8), ('puff', 34), ('long', 47), ('wisp', 5)]; a = np.zeros((TH * 3, TW * 2, 3)); b = a.copy()
    pick = [int(v) for v in sys.argv[2:]] or range(6)
    for i in pick:
        k, sd = which[i]; o, A = render(cloud(sd, k), 20 if k != 'wisp' else 9); np.savez_compressed(f'{OUT}/c{i}.npz', **{n: v.astype(np.float32) for n, v in o.items()}, A=A.astype(np.float32)); print(i, k, 'A', A.max().round(3), {n: (round(float(v[A > .5].min()), 2), round(float(v[A > .5].max()), 2)) for n, v in o.items()})

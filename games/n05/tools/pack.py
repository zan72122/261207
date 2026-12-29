import sys, numpy as np; sys.path.insert(0, '.'); sys.argv = ['x', sys.argv[1]]
from clouds import *
a = np.zeros((TH * 3, TW * 2, 3)); b = a.copy()
for i in range(6):
    z = np.load(f'{OUT}/c{i}.npz'); A = z['A']; up = lambda v: np.array(Image.fromarray(v.astype(np.float32)).resize((TW, TH), Image.BICUBIC)); r, c = i // 2, i % 2; sl = (slice(r * TH, (r + 1) * TH), slice(c * TW, (c + 1) * TW))
    F = {n: up(fill(z[n], A)) for n in 'rltbf'}; Au = np.clip(up(A), 0, 1); a[sl] = np.stack([F['r'], F['l'], F['t']], 2); b[sl] = np.stack([F['b'], F['f'], Au], 2)
for n, im in (('cloud_a', a), ('cloud_b', b)): Image.fromarray((im.clip(0, 1) * 255).astype(np.uint8)).save(f'{OUT}/{n}.webp', quality=90, method=6); Image.fromarray((im.clip(0, 1) * 255).astype(np.uint8)).save(f'{OUT}/{n}.png')
# 目で確かめる用：上と右から光を当ててみる
L = a[..., 2] * .55 + a[..., 0] * .3 + b[..., 1] * .25; al = b[..., 2:3]; col = np.array([.55, .58, .85]) + (np.array([1, .95, .97]) - np.array([.55, .58, .85])) * np.clip((L[..., None] - .3) / .62, 0, 1); bg = np.array([.62, .6, .9]); Image.fromarray(((col * al + bg * (1 - al)).clip(0, 1) * 255).astype(np.uint8)).save(f'{OUT}/preview.png')

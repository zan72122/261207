"""navpack.py SRC DST — 歩ける升目を小さくまとめる（孤立した穴を埋め、孤立した島を消す）"""
import numpy as np, sys
S, D = sys.argv[1:3]; f = open(S + '/nav.raw', 'rb').read(); nx, nz = np.frombuffer(f, '<i4', 2); of = np.frombuffer(f, '<f4', 3, 8); H = np.frombuffer(f, '<f4', nx * nz, 20).reshape(nz, nx).copy(); ok = np.frombuffer(f, 'u1', nx * nz, 20 + 4 * nx * nz).reshape(nz, nx).copy()
a = ok == 1
def nb(m): p = np.pad(m.astype(int), 1); return sum(np.roll(np.roll(p, dy, 0), dx, 1) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dx or dy)[1:-1, 1:-1]
for _ in range(3):  # 草の先などの 1〜2 升の穴
    n = nb(a); hs = np.where(a, H, 0); p = np.pad(hs, 1); s = sum(np.roll(np.roll(p, dy, 0), dx, 1) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dx or dy)[1:-1, 1:-1]; fill = ~a & (n >= 6); H[fill] = s[fill] / n[fill]; a |= fill
H = np.where(a, H, 0); print('walkable', a.sum() * .01, 'm2, y', H[a].min(), H[a].max())
with open(D + '/nav.bin', 'wb') as g: g.write(np.array([nx, nz], '<i4').tobytes()); g.write(of.tobytes()); g.write(np.round(H * 1000).astype('<i2').tobytes()); g.write(a.astype('u1').tobytes())
open(D + '/vox.bin', 'wb').write(open(S + '/vox.raw', 'rb').read())
if len(sys.argv) > 3:
    from PIL import Image
    im = np.zeros((nz, nx, 3), 'u1'); h = np.clip((H + 3) / 4, 0, 1); im[..., 0] = np.where(a, 40 + 200 * h, 10); im[..., 1] = np.where(a, 200 - 80 * h, 10); im[..., 2] = np.where(a, 120, 25)
    for x in range(-20, 24, 4): im[:, int((x - of[0]) / of[2])] //= 2
    for z in range(-44, 22, 4): im[int((z - of[1]) / of[2])] //= 2
    Image.fromarray(im).resize((nx * 2, nz * 2), 0).save(sys.argv[3])

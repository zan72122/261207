"""苔むした敷石の図版から、どの画素がどの石に属すかを読みとり、石の中心までのずれを書き出す（assets/stones.bin, 256x256x2, gzip）。
道のふちで石を途中で切らず、中心が道に入る石だけをまるごと残すために使う（src/engine/shading.js の STONES）。"""
import gzip, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
here = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(here, '../dist/assets'); N = 256
m = np.asarray(Image.open(f'{A}/tex/mossstone_c.webp').convert('RGB').resize((N, N), Image.BOX), float) / 255; d = m[..., 1] - (m[..., 0] + m[..., 2]) / 2
t = np.tile(nd.gaussian_filter(d, .8, mode='wrap') < .055, (3, 3)); lab, n = nd.label(t); size = nd.sum(t, lab, range(1, n + 1)); small = np.isin(lab, 1 + np.flatnonzero(size < 40)); lab[small] = 0
i = nd.distance_transform_edt(lab == 0, return_distances=False, return_indices=True); own = lab[i[0], i[1]]; ids = np.unique(own); C = np.zeros((n + 1, 2)); C[ids] = np.round(nd.center_of_mass(np.ones_like(own), own, ids))
y, x = np.mgrid[0:3 * N, 0:3 * N]; off = np.stack([C[own][..., 1] - x, C[own][..., 0] - y], -1)[N:2 * N, N:2 * N].astype(int); assert np.abs(off).max() < 127, np.abs(off).max()
with open(f'{A}/stones.bin', 'wb') as f: f.write(gzip.compress((off + 128).astype(np.uint8).tobytes(), 9, mtime=0))
print('stones', len(np.unique((off + np.stack([x, y], -1)[:N, :N]).reshape(-1, 2) % N, axis=0)), 'max', np.abs(off).max(), os.path.getsize(f'{A}/stones.bin'), 'B')

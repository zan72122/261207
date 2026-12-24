"""MPM の結果（前後の差と陰影）を1枚にする"""
import sys, numpy as np
from PIL import Image
from core.paths import cache
from core.shade import shade
from scipy.ndimage import median_filter, gaussian_filter
def surf(d, key):
    from scipy.ndimage import zoom
    t = gaussian_filter(d[key], 1.2); b = zoom(d['base'], 2, order=1); return b[:t.shape[0], :t.shape[1]] + t
if __name__ == '__main__':
    ims = []
    for n in sys.argv[1:]:
        d = np.load(cache(f'mpm_{n}.npz')); a, b = surf(d, 'H0'), surf(d, 'H'); dx = float(d['dx']); e = 4; print(n, 'dz', (b - a)[e:-e, e:-e].min(), (b - a)[e:-e, e:-e].max())
        for z in (a, b): ims.append(shade(z[e:-e, e:-e], dx, az=20, el=28, size=760))
    W = max(i.width for i in ims); S = Image.new('RGB', (W * 2, sum(i.height for i in ims[::2]))); y = 0
    for k in range(0, len(ims), 2): S.paste(ims[k], (0, y)); S.paste(ims[k + 1], (W, y)); y += ims[k].height
    S.save(cache('mpm.jpg'), quality=88)

"""他区画が実際に使っている床の表（2m 格子）を作る：python3 world/s6_sea/occupy.py → world/s6_sea/occ.npz。gen.py はこの表だけを読む（他区画の途中の版に左右されない）"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import json
from world.layout import *
from scipy.ndimage import binary_dilation
def main():
    H = np.zeros((1000, 950), bool); n = {}
    for s in ('s1', 's2', 's3', 's4', 's5'):
        f = os.path.join(CACHE, s + '.json')
        if not os.path.exists(f): continue
        for o in json.load(open(f))['objects']:
            if 'insts' in o:
                d = load(o['file']); V = (d['P'] if 'P' in d else d['CP'][:, :3]); M = np.fromfile(os.path.join(ROOT, o['insts']), np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4).astype(float); lo, hi = V.min(0), V.max(0); g = [np.array([x, y, z]) for x in np.linspace(lo[0], hi[0], 5) for y in (lo[1],) for z in np.linspace(lo[2], hi[2], 5)]; P = np.concatenate([M[:, :, :3] @ q + M[:, :, 3] for q in g])
            else: d = load(o['file']); P = (d['P'] if 'P' in d else d['CP'][:, :3])[::7]
            i, j = ((P[:, 0] + 1000) / 2).astype(int), ((P[:, 2] + 1400) / 2).astype(int); k = (i >= 0) & (i < 1000) & (j >= 0) & (j < 950); H[i[k], j[k]] = True
        n[s] = int(H.sum())
    H = binary_dilation(H, iterations=1); np.savez_compressed(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'occ.npz'), H=np.packbits(H)); print('床の表', n, H.mean())
if __name__ == '__main__': main()

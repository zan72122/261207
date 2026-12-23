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
BOX, CV = np.array([[-150, -45, -170], [150, 70, 100]]), .5                                # 立体の表を持つ範囲と升の大きさ（姫と宮殿のまわり）
def solid():
    """他区画の実形状が占める升（0.5m 立方）。泳ぐ者・植物・岩が建物へ刺さらないよう gen.py が読む"""
    n = ((BOX[1] - BOX[0]) / CV).astype(int); A = np.zeros(n.prod(), bool)
    for s in ('s1', 's2', 's3', 's4', 's5'):
        f = os.path.join(CACHE, s + '.json')
        if not os.path.exists(f): continue
        for o in json.load(open(f))['objects']:
            if 'bub' in o['file']: continue
            d = load(o['file']); V = (d['P'] if 'P' in d else d['CP'][:, :3]).astype(float); M = np.eye(3, 4)[None]
            if 'insts' in o: M = np.fromfile(os.path.join(ROOT, o['insts']), np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4).astype(float); M = M[(np.abs(M[:, 0, 3]) < 190) & (M[:, 2, 3] > -210)]; V = V[np.random.default_rng(1).choice(len(V), int(min(len(V), max(40, min(3000, 4e6 // max(len(M), 1))))), replace=False)]
            for i in range(0, len(M), 20000): P = (np.einsum('nij,mj->nmi', M[i:i + 20000, :, :3], V) + M[i:i + 20000, None, :, 3]).reshape(-1, 3); q = np.floor((P - BOX[0]) / CV).astype(int); q = q[((q >= 0) & (q < n)).all(1)]; A[np.ravel_multi_index(q.T, n)] = True
    np.savez_compressed(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'solid.npz'), A=np.packbits(A)); print('立体の表', int(A.sum()), '升')
if __name__ == '__main__': main(); solid()

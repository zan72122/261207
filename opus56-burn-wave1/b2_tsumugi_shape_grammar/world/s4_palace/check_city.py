"""S5 の通り・家・目玉の上に S4 の物が乗っていないか数える。python3 world/s4_palace/check_city.py [占有の台帳]"""
import sys, os, json, collections; R_ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); [sys.path.insert(0, p) for p in (R_, R_ + '/forge')]
import numpy as np
from kit import load
D = np.load(sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__)) + '/s5_occ.npz'); occ, x0, z0, cs = D['occ'], float(D['x0']), float(D['z0']), float(D['cell'])
def cell(x, z): i, j = np.floor((x - x0) / cs).astype(int), np.floor((z - z0) / cs).astype(int); ok = (i >= 0) & (j >= 0) & (i < occ.shape[0]) & (j < occ.shape[1]); return np.where(ok, occ[i.clip(0, occ.shape[0] - 1), j.clip(0, occ.shape[1] - 1)], 255)
A, C, ex = collections.Counter(), collections.Counter(), {}; J = json.load(open(R_ + '/cache/s4.json'))
for o in J['objects']:
    n = os.path.basename(o['file']).replace('.tsg', '')
    if 'insts' not in o: continue
    M = np.fromfile(o['insts'], np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4); X = load(n); X = (X['P'] if 'P' in X else X['CP'])[:, :3]; p = M[:, :, 3]; c = cell(p[:, 0], p[:, 2]); k = np.isin(c, (2, 3, 5)); C[n] += int(k.sum())
    r = np.percentile(np.hypot(X[:, 0], X[:, 2]), 90) * np.linalg.norm(M[:, :, 0], axis=1); a = np.arange(8) * np.pi / 4; q = np.isin(cell(p[:, 0, None] + r[:, None] * np.cos(a), p[:, 2, None] + r[:, None] * np.sin(a)), (2, 3, 5)).any(1) | k; A[n] += int(q.sum())
    if q.any(): ex[n] = [(p[i].round(1).tolist(), int(c[i])) for i in np.nonzero(q)[0][:2]]
print('中心が乗る', sum(C.values()), '／外周まで含めて触れる', sum(A.values()))
for n, m in A.most_common(): 
    if m: print(f'  {n:24s} 中心 {C[n]:4d}  外周 {m:4d}', ex[n])

"""カメラの見通し用の升目：見えている網（柱・木・珊瑚・幕…）が 25cm の升をどれだけふさぐかを測り、ふさがった升だけ 1 にする。
ぶつかる形（semantics.json の箱・円柱）は姫の通り道用。これは「姫が物の裏に隠れない」ためのカメラ専用 → glb/sight.json"""
import numpy as np, json, base64, time, sys, os; from scipy.ndimage import map_coordinates, label
TMP = os.environ.get('W2TMP') or '/tmp/w2'; t0 = time.time(); z = np.load(f'{TMP}/out/world.npz'); P, I = z['P'].astype(float), z['I']; n = np.load(f'{TMP}/nav.npz'); ST = .25; lo = np.array([float(n['x0']) - 6, -2., float(n['z0']) - 7]); hi = np.array([float(n['x0']) + (n['ground'].shape[0] - 1) * float(n['step']) + 6, 7.5, float(n['z0']) + (n['ground'].shape[1] - 1) * float(n['step']) + 6]); D = np.ceil((hi - lo) / ST).astype(int)
T = P[I]; k = ((T.max(1) > lo) & (T.min(1) < hi)).all(1); T = T[k]; ar = np.linalg.norm(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]), axis=1) / 2; m = np.clip(np.ceil(ar / .006), 1, 4000).astype(int); j = np.repeat(np.arange(len(T)), m); rg = np.random.default_rng(1); a, b = rg.random((2, len(j))); f = a + b > 1; a[f], b[f] = 1 - a[f], 1 - b[f]; Q = T[j, 0] + (T[j, 1] - T[j, 0]) * a[:, None] + (T[j, 2] - T[j, 0]) * b[:, None]; w = (ar / m)[j]
A = np.zeros(D)
for file in ('polyps', 'beads'):
    if os.path.exists(f'{TMP}/{file}.npz'): b_ = np.load(f'{TMP}/{file}.npz'); Q = np.r_[Q, b_['P']]; w = np.r_[w, np.pi * b_['r'] ** 2 * (2 if file == 'polyps' else 1)]
c = np.floor((Q - lo) / ST).astype(int); g = ((c >= 0) & (c < D)).all(1); np.add.at(A, tuple(c[g].T), w[g]); X, Y, Z = np.meshgrid(*[lo[i] + (np.arange(D[i]) + .5) * ST for i in range(3)], indexing='ij'); gr = map_coordinates(n['ground'], [(X[:, 0] - float(n['x0'])) / float(n['step']), (Z[:, 0] - float(n['z0'])) / float(n['step'])], order=1, mode='nearest')
B = (A > .55 * ST * ST) & (Y > gr[:, None] + .35); q, c_ = label(B, np.ones((3, 3, 3))); sz = np.bincount(q.ravel()); B &= sz[q] >= 4      # ぽつんと浮く小物は無視
bits = B.transpose(1, 0, 2).ravel(); e = np.flatnonzero(np.diff(np.r_[0, bits.astype(np.int8), 0])); r = np.diff(np.r_[0, e]); o = bytearray()
for v in r.tolist():
    while v > 127: o.append(v & 127 | 128); v >>= 7
    o.append(v)
json.dump(dict(lo=lo.round(4).tolist(), n=D.tolist(), st=ST, rle=base64.b64encode(bytes(o)).decode()), open(f'{TMP}/glb/sight.json', 'w')); print('升', D, B.sum(), 'バイト', len(o), f'{time.time() - t0:.0f}s')

"""姫：まわりの目から見える肌の面だけを残す（衣の下は作らない）。部品の一覧も出す"""
from pr_scene import *
t0 = time.time(); s, names = pscene(floor=False, panel=False)
for n in names: h = head(f'{CA}/{n}.tsg'); print(n, 'MCS'[h[1]], h[2], h[3], end=' | ')
print(); rg = np.random.default_rng(1); D = rg.normal(size=(260, 3)); D /= np.linalg.norm(D, axis=1, keepdims=True); C = np.array([0, 1.1, 0]) + D * rg.uniform(.9, 2.6, (260, 1)); C = C[C[:, 1] > .12]; F = np.array([0, 1.45, 0]) + D[:120] * rg.uniform(.35, .7, (120, 1)); C = np.concatenate([C, F[(F[:, 2] > .1)]]).astype(np.float32); C.tofile(f'{TMP}/pv.in'); s['vis'] = f'{TMP}/pv.in'; s['visn'] = 1500000; s['prim'] = True; run(s, f'{TMP}/pv.out')
q = np.fromfile(f'{TMP}/pv.out', np.uint32); ni = len(names); c = q[:ni * 2:2]; print({n: int(x) for n, x in zip(names, c)}); o = ni * 2; k = {}
for n in names:
    h = head(f'{CA}/{n}.tsg'); m = h[3] if h[1] == 0 else 0
    if n.startswith('body'): k = q[o:o + m]
    o += m
np.save(f'{TMP}/pr_bodyhit.npy', (k > 0)); tick(t0, 'body tris seen', (k > 0).sum(), '/', len(k))

"""姫：見える肌だけを残し、顔は細かく・体は粗く簡略化する。顔（頭部と首）は体と分けて、面数もUVも独立に取る"""
from pr_scene import *
t0 = time.time(); _, names = pscene(floor=False, panel=False); q = np.fromfile(f'{TMP}/pv.out', np.uint32); o = len(names) * 2
for n in names:
    h = head(f'{CA}/{n}.tsg'); m = h[3] if h[1] == 0 else 0
    if n.startswith('body'): k = q[o:o + m]; f = f'{CA}/{n}.tsg'
    o += m
b = read(f); P = loc(b['P']).astype(np.float32); N = (b['N'] @ R0.T).astype(np.float32); I = b['I'].astype(np.int64); hit = k > 0; tick(t0, 'seen', hit.sum(), len(hit), 'keys', list(b))
# 当たった面から外へ 6mm ぶん広げる（頂点の格子で膨張）
v = .004; lo = P.min(0) - .05; dim = np.ceil((P.max(0) + .05 - lo) / v).astype(int); G = np.zeros(dim, bool); c = P[I].mean(1); g = ((c - lo) / v).astype(int); G[tuple(g[hit].T)] = True
from scipy.ndimage import binary_dilation
G = binary_dilation(G, iterations=2); keep = G[tuple(g.T)]; y = c[:, 1]; print('keep', keep.sum(), 'y', np.percentile(y[keep], [0, 5, 50, 95, 100]).round(3))
C = b.get('C'); C = np.ones_like(P) if C is None else C
def sub(K, fn): J = I[K]; u, r = np.unique(J, return_inverse=True); write(fn, P[u], N[u], C[u], r.reshape(-1, 3)); return len(J)
hd = keep & (y > 1.40) & (np.abs(c[:, 0]) < .16)
print('head', sub(hd, f'{TMP}/pb_head0.tsg'), 'rest', sub(keep & ~hd, f'{TMP}/pb_rest0.tsg')); tick(t0, 'split')

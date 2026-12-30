"""flip_pit.py DIR — 広場の歯車の下の石の底（plaza.pit）は、原版では下向きの面で作られている。
表だけを描き・焼くこの版では穴に見えるので、上向きに直す（geom1.bin と geom2.bin）。直した頁は焼き直すこと。"""
import sys, os, numpy as np
D = sys.argv[1]; sem = [l.split('\t')[1] for l in open(D + '/sems.tsv')]; pit = sem.index('plaza.pit'); pages = set()
for fn in ('geom1.bin', 'geom2.bin'):
    f = open(f'{D}/{fn}', 'r+b'); n = int(np.fromfile(f, '<i4', 1)[0])
    for _ in range(n):
        h = np.fromfile(f, '<i4', 8); np.fromfile(f, '<f4', 2); p = f.tell(); end = p + 80 * int(h[5]) + 4 * int(h[6]) + 24 * int(h[7])
        if h[0] == 0 and h[1] == pit and h[5]:
            V = np.fromfile(f, '<f4', 20 * h[5]).reshape(-1, 20); I = np.fromfile(f, '<i4', h[6]).reshape(-1, 3); P = V[:, :3]; N = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-20
            t = (N[:, 1] < -.9) & (np.abs(P[I].mean(1)[:, 1] + .34) < .01)
            if t.any():
                v = np.unique(I[t]); o = np.unique(I[~t]) if (~t).any() else np.zeros(0, int); assert not len(np.intersect1d(v, o)), 'shared vertices'; I[t] = I[t][:, [0, 2, 1]]; V[v, 3:6] *= -1; f.seek(p); f.write(V.astype('<f4').tobytes()); f.write(I.astype('<i4').tobytes()); pages.add(int(h[4])); print(fn, 'turned', int(t.sum()), 'triangles on page', h[4])
        f.seek(end)
    f.close()
print('PAGES', *sorted(pages))

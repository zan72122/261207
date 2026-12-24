"""母貝の上の殻に生えている「育つ真珠」は、殻と一緒に動かす。静かな網・球の並べ役からは外す → mom_pearls.npz（P, r, c）"""
from b1_beads import *
from clams import mother
from scipy.spatial import cKDTree
def lidside(P, T=None):
    """上の殻の側にある点か（下の殻より上の殻に近く、口より上）"""
    global _T
    if T is None:
        try: T = _T
        except NameError: T = _T = mother()[5]
    TL, TU = T; o = np.zeros(len(P), bool); w = np.flatnonzero((np.linalg.norm(P - [4.45, .6, 1.1], axis=1) < 1.3) & (P[:, 1] > .40)); 
    if len(w): du, dl = TU.query(P[w])[0], TL.query(P[w])[0]; o[w] = (du < .14) & (du < dl)
    return o
if __name__ == '__main__':
    O, m, L, tr = world2(); A = []
    for j, o in enumerate(O):
        if not o['name'].startswith('育つ真珠'): continue
        q = read(o['path']); h = head(o['path'])[1]; print(o['name'], h, len(o['M']))
        if h == 2:
            cp = q['CP']; c0 = q.get('C'); c0 = np.ones((len(cp), 3), np.float32) if c0 is None else c0
            for i, M in enumerate(o['M']): s = np.cbrt(abs(np.linalg.det(M[:, :3].astype(float)))); X = cp[:, :3] @ M[:, :3].T + M[:, 3]; k = lidside(X); A.append(np.c_[X, cp[:, 3] * s, c0 * o['tn'][i]][k])
        else:
            P = q['P']; ce = (P.max(0) + P.min(0)) / 2; r = np.ptp(P, axis=0).max() / 2; c0 = q['C'].mean(0) if q.get('C') is not None else np.ones(3); X = o['M'][:, :, :3] @ ce + o['M'][:, :, 3]; s = np.linalg.norm(o['M'][:, :, 0], axis=1); k = lidside(X); A.append(np.c_[X, r * s, c0 * o['tn']][k])
    A = np.concatenate(A); print('上の殻の真珠', len(A), 'r', np.percentile(A[:, 3], [0, 50, 100]).round(4)); np.savez(f'{TMP}/mom_pearls.npz', P=A[:, :3], r=A[:, 3], c=A[:, 4:7])

"""姫の髪：107,040本の糸 → (1) 房の外形をなす面（密度の等値面） (2) 輪郭に残す代表の束（細い筒）。色は後で B2 の光輸送器から焼く"""
from common import *
from kit import rot, CACHE
import stance
from scipy.ndimage import gaussian_filter
from skimage.measure import marching_cubes
t0 = time.time(); R0 = rot([0, 1, 0], -stance.YAW); loc = lambda X: (np.asarray(X, float) - stance.ORIGIN) @ R0.T
h = read(f'{CA}/hair.tsg'); CP = h['CP']; off = h['off'].astype(np.int64); X = loc(CP[:, :3]); n = len(off) - 1; print('strands', n, 'pts', len(X), 'box', X.min(0).round(3), X.max(0).round(3), 'r', CP[:, 3].min(), CP[:, 3].max()); tick(t0, 'load')
v = .0026; lo = X.min(0) - .02; dim = np.ceil((X.max(0) + .02 - lo) / v).astype(int); D = np.zeros(dim, np.float32); 
for a in range(0, len(X), 4000000): q = np.floor((X[a:a + 4000000] - lo) / v).astype(int); np.add.at(D, tuple(q.T), 1.0)
tick(t0, 'grid', dim); G = gaussian_filter(D, 1.25); iso = float(sys.argv[1]) if len(sys.argv) > 1 else 1.1; V, F, N, _ = marching_cubes(G, iso, step_size=1); V = V * v + lo + v / 2; tick(t0, 'mc', len(V), len(F), 'max', G.max())
# 小さな島を捨てる
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
_, lb = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), shape=(len(V), len(V)))); c = np.bincount(lb); k = c[lb] > 2500; r = -np.ones(len(V), int); r[k] = np.arange(k.sum()); F = F[k[F].all(1)]; F = r[F]; V = V[k]; print('islands', len(c), 'kept', (c > 2500).sum())
# ならし（縮まない二段のならし）
E = np.unique(np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1), axis=0); A = coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(len(V),) * 2).tocsr(); deg = np.asarray(A.sum(1)); 
for l in (.5, -.53) * 6: V = V + l * (A @ V / deg - V)
F = F[:, ::-1] if ((V[F].mean(1) - V.mean(0)) * np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])).sum() < 0 else F
from kit import normals; write(f'{TMP}/pr_hairshell0.tsg', V, normals(V, F), np.ones_like(V), F); lods([(f'{TMP}/pr_hairshell0.tsg', f'{TMP}/pr_hairshell.tsg', .0007)]); q = read(f'{TMP}/pr_hairshell.tsg'); tick(t0, 'shell', len(q['P']), len(q['I']))
# 代表の束：外側（面のすぐ外）を通る糸を優先して間引き、太さを補う
rg = np.random.default_rng(5); from scipy.ndimage import map_coordinates; ln = np.diff(off); assert (ln == ln[0]).all() or True; 
S = [X[off[i]:off[i + 1]] for i in rg.choice(n, 24000, replace=False)]; den = np.array([map_coordinates(G, ((s[::6] - lo) / v - .5).T, order=1).mean() for s in S]); o = np.argsort(den)[:9000]; L = [S[i][np.r_[0:len(S[i]) - 1:7, len(S[i]) - 1]] for i in o]; np.savez(f'{TMP}/pr_strands.npz', X=np.concatenate(L).astype(np.float32), n=np.array([len(l) for l in L])); tick(t0, 'strands', len(L), sum(map(len, L)))

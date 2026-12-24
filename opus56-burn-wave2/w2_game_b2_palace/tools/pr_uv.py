from pr_scene import *; from uvtex import *; from kit import save
t0 = time.time(); z = np.load(f'{TMP}/pb2.npz'); P, N, I = z['P'], z['N'], z['I']; FW = norm(np.array([.2, 0, .98])); C = np.array([.024, 1.47, .098]); SD = np.cross([0, 1., 0], FW); RAD = .085
def cyl(X): r = X - C; return np.arctan2(r @ SD, r @ FW), X[:, 1], norm(r * [1, 0, 1])
th, y, rd = cyl(P); f = norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]])); c = P[I].mean(1); tc, yc, rc = cyl(c); nd = (f * rc).sum(1); W, H = 1024, 1024; U0, U1, Y0, Y1 = -.150, .150, 1.335, 1.625
u = (th * RAD - U0) / (U1 - U0); v = (y - Y0) / (Y1 - Y0); uv = np.stack([u, v], 1); sel = (nd > .16) & (np.abs(tc) < 1.72) & (yc > Y0 + .003) & (yc < Y1 - .003) & (np.abs(c[:, 0]) < .16); sel &= np.ptp(th[I], axis=1) < 1
a = uv[I]; ar = (a[:, 1, 0] - a[:, 0, 0]) * (a[:, 2, 1] - a[:, 0, 1]) - (a[:, 2, 0] - a[:, 0, 0]) * (a[:, 1, 1] - a[:, 0, 1]); s = np.sign(np.median(ar[sel])); sel &= ar * s > 0
# 重なり：外側の面を残し、奥の面（耳の裏・首の奥など）は残りの展開へ回す
def island(sel):
    J = I[sel]; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components; _, l = connected_components(coo_matrix((np.ones(len(J) * 2), (np.r_[J[:, 0], J[:, 1]], np.r_[J[:, 1], J[:, 2]])), shape=(len(P),) * 2), directed=False); k = l[J[:, 0]]; b = np.bincount(k).argmax(); o = np.zeros(len(I), bool); o[np.flatnonzero(sel)[k == b]] = True; return o
sel = island(sel); rr = np.linalg.norm((P - C) * [1, 0, 1], axis=1)
for it in range(6):
    J = np.flatnonzero(sel); q = 1024; best = np.full((q, q), -1e9); who = np.full((q, q), -1); xy = (uv[I[J]].mean(1) * q).astype(int); r = rr[I[J]].mean(1); np.maximum.at(best, (xy[:, 1], xy[:, 0]), r); bad = r < best[xy[:, 1], xy[:, 0]] - .004; print('overlap', bad.sum()); 
    if not bad.any(): break
    sel[J[bad]] = False; sel = island(sel)
print('face tris', sel.sum(), 'rest', (~sel).sum()); w = np.zeros(len(P), np.float32); g, r = np.unique(I[sel], return_inverse=True); np.savez(f'{TMP}/pm_face.npz', P=P[g], N=N[g], I=r.reshape(-1, 3), uv=uv[g].astype(np.float32), w=w[g]); tick(t0, 'face')
g, r = np.unique(I[~sel], return_inverse=True); np.savez(f'{TMP}/pb3.npz', P=P[g], N=N[g], I=r.reshape(-1, 3))

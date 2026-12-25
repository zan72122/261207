"""球の拾い直し：B1 の「見えるか」の足切りは、庭のように少しの視点からしか見えない所で厳しすぎ、道のそばの真珠やあわ珊瑚の玉まで捨てていた。近くの候補へ、まわりの視点から実際に視線を撃ち、見えた粒を戻す → more.npz"""
from a3_cull import *
from b1_beads import isball
from scipy.spatial import cKDTree
if __name__ == '__main__':
    t0 = time.time(); DM, PM, spp = float(sys.argv[1]), float(sys.argv[2]), int(sys.argv[3]); O, m, L, tr = world2(); MK = list(m); b = np.load(f'{TMP}/beads.npz'); T = cKDTree(b['P']); A = []
    for j, o in enumerate(O):
        if not isball(o): continue
        q = read(o['path']); cp = q['CP']; c0 = q.get('C'); c0 = np.ones((len(cp), 3), np.float32) if c0 is None else c0; mt = MK.index((o.get('mats') or [o['mat']])[0]); M = o['M']; s = np.cbrt(np.abs(np.linalg.det(M[:, :, :3].astype(float)))); near = tube(M[:, :, 3]) < DM + 12 if len(cp) > 1 else tube(M[:, :, 3]) < DM
        for i in np.flatnonzero(near): A.append(np.c_[cp[:, :3] @ M[i, :, :3].T + M[i, :, 3], cp[:, 3] * s[i], np.full(len(cp), mt), np.full(len(cp), j)].astype(np.float32))
    A = np.concatenate(A); d = np.maximum(tube(A[:, :3]), DMIN); px = A[:, 3] / (d * PX); k = (d < DM) & (px > PM); A, d = A[k], d[k]; q, i = T.query(A[:, :3]); k = (q > .3 * A[:, 3]) | (np.abs(b['r'][i] - A[:, 3]) > .3 * A[:, 3]); A, d = A[k], d[k]; print('候補', len(A)); nmz = np.array([O[int(j)]['name'] for j in A[:, 5]]); u, n = np.unique(nmz, return_counts=True); print(sorted(zip(n, u))[::-1][:30]); 
    cm = np.load(f'{TMP}/cams.npy'); cm = np.concatenate([cm, cm + np.random.default_rng(3).normal(0, .6, cm.shape) * [1, .5, 1]]); cm[:, 1] = np.clip(cm[:, 1], .8, 6); K = 48; _, i = cKDTree(cm).query(A[:, :3], k=K); o_ = cm[i].reshape(-1, 3); X = np.repeat(A[:, :3], K, 0); v = X - o_; l = np.linalg.norm(v, axis=1); s = scene(sceneobs(O), m); r = rays(s, o_, v / l[:, None])['t']; hit = (r > l - 1.6 * np.repeat(A[:, 3], K)).reshape(-1, K).sum(1); print('見えた視点の数', np.percentile(hit, [10, 25, 50, 75, 90])); k = hit >= 2; A, d, nmz = A[k], d[k], nmz[k]; u, n = np.unique(nmz, return_counts=True); print('戻す', len(A), sorted(zip(n, u))[::-1][:30]); tick(t0, '視線')
    if spp == 0: sys.exit()
    P, r = A[:, :3].astype(float), A[:, 3].astype(float); sun = np.array([-.45, .80, .40]) / np.linalg.norm([-.45, .80, .40]); v = np.array([-1., 1.6, 0]) - P; v[:, 2] = np.clip(v[:, 2], -6, 6); v /= np.linalg.norm(v, axis=1, keepdims=True); C = np.zeros((len(P), 3)); Sn = C.copy(); W = np.zeros(len(P))
    for n in (np.tile(sun, (len(P), 1)), v, v * .7 + [0, .7, 0]):
        n = n / np.linalg.norm(n, axis=1, keepdims=True); q = bake(s, P + n * r[:, None], n, spp, r * .35, np.maximum(r * .12, .0015), r * .6 + .004, 'mo'); g = (q['k'] > 0) & (q['c'].sum(1) > 1e-3); C[g] += q['c'][g]; Sn[g] += q['s'][g]; W += g
    ok = W > 0; C[ok] /= W[ok][:, None]; Sn[ok] /= W[ok][:, None]; _, i = cKDTree(P[ok]).query(P[~ok]); C[~ok] = C[ok][i]; Sn[~ok] = Sn[ok][i]; print('当たらず', (~ok).mean()); np.savez(f'{TMP}/more.npz', P=P, r=r, c=C, s=Sn, ax=P * 0, mat=A[:, 4].astype(int), name=nmz); tick(t0, 'done')

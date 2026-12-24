"""姫の細かな部品：髪の束・まつげ・宝飾は頂点へ、瞳は絵へ焼く → pe_*.npz / pt_eyes.npz"""
from pr_scene import *; from uvtex import *; from kit import develop, save, normals
t0 = time.time(); what = sys.argv[1].split(','); spp = int(sys.argv[2]) if len(sys.argv) > 2 else 16; s, names = pscene(skip=('tears',)); s['depth'] = 14; ob, _ = objects()
def tubes(L, r, ns=3):
    P, N, I, o = [], [], [], 0
    for X in L:
        n = len(X); t = norm(np.gradient(X, axis=0)); u = np.cross(t, [0.31, .9, .1]); u = norm(u); v = np.cross(t, u); a = np.arange(ns) * 2 * np.pi / ns; q = u[:, None] * np.cos(a)[None, :, None] + v[:, None] * np.sin(a)[None, :, None]; k = np.linspace(0, 1, n); w = r * np.minimum(1, np.minimum(k * 6 + .3, (1 - k) * 4 + .12)); P.append((X[:, None] + q * w[:, None, None]).reshape(-1, 3)); N.append(q.reshape(-1, 3)); i, j = np.meshgrid(np.arange(n - 1), np.arange(ns), indexing='ij'); a_ = (i * ns + j).ravel(); b_ = (i * ns + (j + 1) % ns).ravel(); I.append(np.concatenate([np.stack([a_, b_, a_ + ns], 1), np.stack([b_, b_ + ns, a_ + ns], 1)]) + o); o += n * ns
    P, N, I = map(np.concatenate, (P, N, I)); f = np.einsum('ij,ij->i', np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), N[I].sum(1)); I[f < 0] = I[f < 0][:, ::-1]; return P, N, I
def bk(k, P, N, I, w, rad, lift, reach): r = bake(s, P, N, spp, rad, lift, reach, 'pe_' + k); ok = r['k'] > 0; np.savez(f'{TMP}/pe_{k}.npz', P=P.astype(np.float32), N=N.astype(np.float32), I=I, w=w.astype(np.float32), c=r['c'], s=r['s'], ok=ok); tick(t0, k, len(P), len(I), 'ok', ok.mean())
if 'strands' in what:
    z = np.load(f'{TMP}/pr_strands.npz'); o = np.r_[0, np.cumsum(z['n'])]; L = []; rg = np.random.default_rng(2); ZX = z['X']; L = [ZX[o[i]:o[i + 1]] for i in range(len(o) - 1)]; ln = np.array([np.linalg.norm(np.diff(x, axis=0), axis=1).sum() for x in L]); i = np.flatnonzero(ln > .10); i = i[np.argsort(i + rg.uniform(0, 3500, len(i)))][:1400]; R = []
    for k in i: X = L[k]; a = np.r_[0, np.cumsum(np.linalg.norm(np.diff(X, axis=0), axis=1))]; t = np.linspace(0, a[-1], 10); R.append(np.stack([np.interp(t, a, X[:, c]) for c in range(3)], 1))
    P, N, I = tubes(R, .00075); bk('strands', P, N, I, np.clip((1.36 - P[:, 1]) / .42, 0, 1) * .45, .0006, .0025, .010)
if 'body' in what:                                # 顔以外の肌：5mm の目に刻んで頂点へ焼く
    import a5_bake as a5; z = np.load(f'{TMP}/pb3.npz'); P, N, I = z['P'], z['N'], z['I'].astype(np.int64); L = 45 if len(sys.argv) < 4 else 0; a5.tube = lambda X: np.where(X[:, 1] > 1.3, .0042, .0060); Z = np.zeros((len(P), 1), np.float32); P, N, _, _, _, I, _ = a5.subdivide(P, N, Z, Z[:, 0], Z, I, np.arange(len(I)), 1., 0.); bk('body', P, N, I, 0 * P[:, 0], .0012, .0035, .03)
if 'lash' in what:
    lods([(f'{CA}/lashes.tsg', f'{TMP}/pe_l.tsg', .00012)], tag='pel'); q = read(f'{TMP}/pe_l.tsg'); P, N = loc(q['P']), q['N'] @ R0.T; bk('lash', P, N, q['I'].astype(np.int64), 0 * P[:, 0], .00005, .0006, .003)
if 'jewel' in what:
    A = [[], [], []]; o = 0; J = []
    for n, q_ in ob:
        if not n.startswith(('tiara', 'jw_')): continue
        J.append((path(n) if False else q_['file'], f'{TMP}/pe_{n}.tsg', .00016))
    lods(J, tag='pej')
    for a, f, e in J: q = read(f); print(os.path.basename(f), len(q['I']), end=' '); A[0].append(loc(q['P'])); A[1].append(q['N'] @ R0.T); A[2].append(q['I'].astype(np.int64) + o); o += len(q['P'])
    P, N, I = map(np.concatenate, A); bk('jewel', P, N, I, 0 * P[:, 0], .0002, .0012, .004)
if 'eyes' in what:
    A = [[], [], [], []]; o = 0; W = 512; e = [q for n, q in ob if n == 'eye_cornea']
    for k, q_ in enumerate(e):
        f = f'{TMP}/pe_eye.tsg'; sc = read(f'{CA}/eye_sclera.tsg'); co = read(f'{CA}/eye_cornea.tsg'); M = np.fromfile(q_['insts'], np.float32).reshape(-1, 15)[0, :12].reshape(3, 4); P0 = np.concatenate([sc['P'], co['P']]); r = np.linalg.norm(P0, axis=1); fw = norm(co['P'].mean(0)); d = P0 / r[:, None]; ax = norm(np.cross([0, 1., 0], fw)); ay = np.cross(fw, ax); th = np.arccos(np.clip(d @ fw, -1, 1)); ph = np.arctan2(d @ ay, d @ ax)
        # 正面から 80 度までの帽子：半径は強膜と角膜の外側を取る
        nt, np_ = 26, 48; T = np.linspace(0, np.radians(82), nt); H = np.linspace(0, 2 * np.pi, np_, endpoint=False); from scipy.spatial import cKDTree; tt = np.concatenate([[[0, 0]], np.stack(np.meshgrid(T[1:], H, indexing='ij'), -1).reshape(-1, 2)]); D = fw * np.cos(tt[:, :1]) + (ax * np.cos(tt[:, 1:]) + ay * np.sin(tt[:, 1:])) * np.sin(tt[:, :1]); tr_ = cKDTree(d); _, ii = tr_.query(D, k=24); rr = np.max(r[ii], axis=1); X = D * rr[:, None]; I = [[0, 1 + j, 1 + (j + 1) % np_] for j in range(np_)] + [t for a in range(nt - 2) for j in range(np_) for t in ([1 + a * np_ + j, 1 + (a + 1) * np_ + j, 1 + (a + 1) * np_ + (j + 1) % np_], [1 + a * np_ + j, 1 + (a + 1) * np_ + (j + 1) % np_, 1 + a * np_ + (j + 1) % np_])]; I = np.array(I); n = np.cross(X[I[:, 1]] - X[I[:, 0]], X[I[:, 2]] - X[I[:, 0]]); I = I if (n * X[I[:, 0]]).sum() > 0 else I[:, ::-1]; N = normals(X, I); u = tt[:, 0] / np.radians(82) * .485; uv = np.stack([(.5 + u * np.cos(tt[:, 1]) + k) / 2, .5 + u * np.sin(tt[:, 1])], 1); A[0].append(X @ M[:, :3].T + M[:, 3]); A[1].append(norm(N @ M[:, :3].T)); A[2].append(I + o); A[3].append(uv); o += len(X)
    P, N, I, uv = map(np.concatenate, A); np.savez(f'{TMP}/pm_eyes.npz', P=P.astype(np.float32), N=N.astype(np.float32), I=I, uv=uv.astype(np.float32), w=0 * P[:, 0]); r = texbake(s, uv, P, N, I, 2 * W, W, spp * 3, .00004, lift=.0016, reach=.02, tag='pe_eyes', dn=True); np.savez(f'{TMP}/pt_eyes.npz', c=r['c'], s=r['s'], a=r['a'], ok=r['ok'], m=r['m'], k=r['k']); save(develop(r['c']), f'{TMP}/pt_eyes.png'); tick(t0, 'eyes', r['ok'].sum() / r['m'].sum())

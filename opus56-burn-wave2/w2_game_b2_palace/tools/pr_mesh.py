"""姫：軽い形とUVをつくる → $W2TMP/pm_*.npz（P,N,I,uv,sway）"""
from pr_scene import *; from uvtex import unwrap, smooth_for_uv
import dress, cloth; from kit import ss, normals
t0 = time.time(); which = sys.argv[1:] or ['body', 'hair', 'dress']; sv = lambda k, P, N, I, uv, w: (np.savez(f'{TMP}/pm_{k}.npz', P=np.asarray(P, np.float32), N=np.asarray(N, np.float32), I=np.asarray(I, np.int64), uv=np.asarray(uv, np.float32), w=np.asarray(w, np.float32)), tick(t0, k, len(P), len(I)))
if 'body' in which:
    lods([(f'{TMP}/pb_head0.tsg', f'{TMP}/pb_head.tsg', .000058), (f'{TMP}/pb_rest0.tsg', f'{TMP}/pb_rest.tsg', .00019)], tag='lodb'); a, b = read(f'{TMP}/pb_head.tsg'), read(f'{TMP}/pb_rest.tsg'); print('head', len(a['I']), 'rest', len(b['I']))
    P = np.concatenate([a['P'], b['P']]); N = np.concatenate([a['N'], b['N']]); I = np.concatenate([a['I'].astype(np.int64), b['I'].astype(np.int64) + len(a['P'])]); k = np.r_[np.full(len(a['P']), 2.3), np.ones(len(b['P']))][:, None]
    Q, M = smooth_for_uv(P, I); n = np.arange(len(P)); _, _, X, J, uv = unwrap(Q * k, M, np.stack([n, 0 * n, 0 * n], 1).astype(np.float32), I, 2048, 5, max_iterations=2, max_cost=8.0); i = np.round(X[:, 0]).astype(int); sv('body', P[i], N[i], J, uv, 0 * i)
if 'hair' in which:
    q = read(f'{TMP}/pr_hairshell.tsg'); P, N, I = q['P'], q['N'], q['I'].astype(np.int64); Q, M = smooth_for_uv(P, I, 12); n = np.arange(len(P)); _, _, X, I, uv = unwrap(Q, M, np.stack([n, 0 * n, 0 * n], 1).astype(np.float32), I, 2048, 4, max_iterations=2, max_cost=8.0); i = np.round(X[:, 0]).astype(int); P, N = P[i], N[i]; w = ss(1.38, 1.0, P[:, 1]) * .55 if False else np.clip((1.36 - P[:, 1]) / .42, 0, 1) * .45; sv('hair', P, N, I, uv, w)
def gridm(S, a, b, wrap=True):
    """S(a,b)→位置の格子を面に。a は周方向（継ぎ目で頂点を分ける）"""
    A, B = np.meshgrid(a, b, indexing='ij'); X = S(A, B); nu, nv = len(a), len(b); i, j = np.meshgrid(np.arange(nu - 1), np.arange(nv - 1), indexing='ij'); q = (i * nv + j).ravel(); I = np.concatenate([np.stack([q, q + nv, q + nv + 1], 1), np.stack([q, q + nv + 1, q + 1], 1)]); X = loc(X.reshape(-1, 3)); G = X.reshape(nu, nv, 3); du = np.gradient(G, axis=0); du[0] = du[-1] = (G[1] - G[-2]) / 2 if wrap else du[0]; dv = np.gradient(G, axis=1); N = norm(np.cross(du, dv)).reshape(-1, 3); c = X * [1, 0, 1]; return X, N, I, np.stack([A.ravel(), B.ravel()], 1)
if 'dress' in which:
    f = dress.bodyfield(); th, v, surf = dress.bodice(f)
    # スカート：外の網の面（花を縫い止めた面）
    d = np.load(f'{CA}/sk_tulle1.npz'); S = dress.Sheet(dress.rest(dress.tuck(np.asarray(d['X'], float), surf), int(d['nu']), int(d['nv']), .0060), int(d['nu']), int(d['nv']), sm=1); net2 = lambda a, b: S(a + .0004, b, .0015 + .012 * ss(0, .35, b) * (1 - .6 * ss(.85, 1, b)) * (1 + .7 * np.sin(a * 2 * np.pi * 26 + 3 * b)))
    b = np.linspace(0, 1, 130); a = np.linspace(0, 1, 1041); X, N, I, uv = gridm(net2, a, b * .985); o = X * [1, 0, 1]; s = np.sign((o * N).sum()); N = N * s; I = I if s > 0 else I[:, ::-1]; uv[:, 1] /= .985
    uv2 = uv * [1, 1]; write(f'{TMP}/ps0.tsg', X, N, np.c_[uv2, 0 * uv2[:, :1]], I); lods([(f'{TMP}/ps0.tsg', f'{TMP}/ps1.tsg', .0004)], tag='lods'); q = read(f'{TMP}/ps1.tsg'); sv('skirt', q['P'], q['N'], q['I'], q['C'][:, :2], ss(.02, 1, q['C'][:, 1]) ** 1.2)
    # 胴着
    a = np.linspace(0, 2 * np.pi, 181); b = np.linspace(0, 1, 64); X, N, I, uv = gridm(lambda A, B: surf(A.ravel(), B.ravel(), .0012 * np.ones(A.size)).reshape(A.shape + (3,)), a, b); o = X - X.mean(0); s = np.sign((o * N * [1, 0, 1]).sum()); N = N * s; I = I if s > 0 else I[:, ::-1]; uv[:, 0] /= 2 * np.pi; sv('bodice', X, N, I, uv, 0 * X[:, 0])
    for sd in 'LR':
        d = np.load(f'{CA}/sk_sleeve{sd}.npz'); S2 = dress.Sheet(d['X'], int(d['nu']), int(d['nv']), sm=1); X, N, I, uv = gridm(lambda A, B: S2(A, B, 0.), np.linspace(0, 1, 131), np.linspace(0, 1, 42)); sv('sleeve' + sd, X, N, I, uv, .15 * np.sin(np.pi * uv[:, 1]))

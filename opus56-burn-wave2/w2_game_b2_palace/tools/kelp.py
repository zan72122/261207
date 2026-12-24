"""大昆布の林と草むら：面を減らす道具に任せると細い葉がほとんど消える（葉の面積が 0〜2% になる）。元の葉を何枚かおきに選び、選んだ葉を幅と長さで太らせて、葉の量と形を保つ。色は元の世界の中で焼く → blades.npz"""
from a3_cull import *
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components; from scipy.spatial import cKDTree
def blades(q, nl=4, ns=6):
    """葉・茎ごとの軽い形（4〜14 三角）と元の面積"""
    P, I = q['P'].astype(float), q['I'].astype(np.int64); u, r = np.unique(P.round(4), axis=0, return_inverse=True); J = r.reshape(-1)[I]; _, l = connected_components(coo_matrix((np.ones(len(J) * 2), (np.r_[J[:, 0], J[:, 1]], np.r_[J[:, 1], J[:, 2]])), shape=(len(u),) * 2), directed=False); lt = l[J[:, 0]]; ar = np.linalg.norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), axis=1) / 2; B = []
    for a in np.unique(lt):
        x = np.unique(P[I[lt == a]].reshape(-1, 3), axis=0); c = x.mean(0); w, V = np.linalg.eigh(np.cov((x - c).T)); t = V[:, 2] * (1 if (x - c)[np.argmin(np.linalg.norm(x[:, [0, 2]], axis=1))] @ V[:, 2] < 0 else -1); s = V[:, 1]; h = (x - c) @ t; stem = np.ptp(x[:, 1]) > .5 * np.ptp(P[:, 1]); n = ns if stem else nl; e = np.linspace(h.min(), h.max(), n); L = []
        for v in e: k = np.abs(h - v) < (h.max() - h.min()) / (n - 1) * .5; y = x[k] if k.any() else x[[np.abs(h - v).argmin()]]; m = y.mean(0); g = (y - m) @ s; L.append((m, s * np.ptp(g) / 2))
        ln = np.linalg.norm(np.diff([q_[0] for q_ in L], axis=0), axis=1).sum(); hw = 1.35 * ar[lt == a].sum() / 2 / max(ln, 1e-6) / 2; L = [(m_, s * min(np.linalg.norm(w_), hw)) for m_, w_ in L]      # 茎の曲がりを幅と取りちがえない
        B.append((L, ar[lt == a].sum(), stem, V[:, 0]))
    return B
NAMES = ('大昆布', '草むら', '海草の株')
def strips(O, nm, see):
    """見える株だけ作る。返り値：P, N, 株番号 k, I"""
    PP, NN, KK, II, n = [], [], [], [], 0; rg = np.random.default_rng(6); key = {(int(j), int(i)): k for k, (j, i) in enumerate(nm)}; dk = np.load(f'{TMP}/m1.npz')['D'][:, 0]; few = set(map(tuple, np.load(f'{TMP}/cyp_few.npy').tolist()))      # 面を減らしたあと葉が残らなかった株（a6 の結果で 100 三角未満）
    for j, o in enumerate(O):
        cy = o['name'].startswith('cyp')      # 遠い糸杉：幹の形は今の網のまま、葉だけ足す
        if not (o['name'].startswith(NAMES) or cy): continue
        far = o['name'].startswith('大昆布') or cy; B = blades(read(o['path']), 3, 6) if far else blades(read(o['path']), 4, 4); st = [b for b in B if b[2]] if far and not cy else []; lf = [b for b in B if not b[2]] if far else B; w = np.array([b[1] for b in lf])
        for i, M in enumerate(o['M']):
            c = see.get((j, i), 0)
            if c < (150 if far else 60): continue
            if cy and (j, i) not in few: continue
            k = key.get((j, i), -1); M = M.astype(float); nb = (520 if dk[key.get((j, i), 0)] < 10 else 260) if cy else (44 if c > 3000 else 24 if c > 900 else 11) if far else 34 if c > 1200 else 24 if c > 300 else 14; pick = rg.choice(len(lf), min(nb, len(lf)), replace=False, p=np.sqrt(w) / np.sqrt(w).sum()) if nb < len(lf) else np.arange(len(lf)); f = w.sum() / w[pick].sum(); gl = min(f ** .34, 1.8); gw = min(f / gl * .8, 4.) if far else 1.12 * min(f / gl, 2.2)
            for q, (L, _, stem, no) in [(0, b) for b in st] + [(1, lf[a]) for a in pick]:
                b0 = L[0][0]; m = len(L); R = np.array([b0 + (a - b0) * (gl if q else 1) + sg * s * ((gw if q else 2.) * (.14 if e == m - 1 else .6 if e == 0 else 1)) for e, (a, s) in enumerate(L) for sg in (-1, 1)]); F = np.array([[2 * e, 2 * e + 1, 2 * e + 3, 2 * e, 2 * e + 3, 2 * e + 2] for e in range(m - 1)]).reshape(-1, 3)[:-1 if q else None]; X = R @ M[:, :3].T + M[:, 3]; fn = np.cross(X[1] - X[0], X[2] - X[0]) + np.cross(X[-1] - X[-3], X[-2] - X[-4]) * 1.0; fn /= max(np.linalg.norm(fn), 1e-9); PP.append(X); NN.append(np.tile(fn, (len(X), 1))); KK.append(np.full(len(X), k)); II.append(F + n); n += len(X)
        print(o['name'], len(np.unique(np.concatenate(KK))), sum(map(len, II)), end=' | ')
    return np.concatenate(PP).astype(np.float32), np.concatenate(NN).astype(np.float32), np.concatenate(KK), np.concatenate(II)
def seen(O):
    v = np.load(f'{TMP}/vis.npz'); vn = {str(n).split('|')[1]: a for a, n in enumerate(v['names'])}; r = {}
    for j, o in enumerate(O):
        if o['name'].startswith(NAMES + ('cyp',)): a = vn[os.path.basename(o['path'])]; r.update({(j, i): int(c) for i, c in enumerate(v['cnt'][v['off'][a]:v['off'][a + 1]])})
    return r
if __name__ == '__main__':
    t0 = time.time(); O, m, L, tr = world2(); MK = list(m); nm = np.load(f'{TMP}/m1.npz')['names']; P, N, K, I = strips(O, nm, seen(O)); print('三角', len(I), '株なし', (K < 0).sum()); far = np.array([O[nm[k][0]]['name'].startswith('大昆布') for k in K]); v = np.array([-2., 2.5, -10.]) - P; fl = (N * v).sum(1) < 0; Nf = np.where(fl[:, None], -N, N); s = scene(sceneobs(O), m); C = np.zeros((len(P), 3)); Sn = C.copy(); W = np.zeros(len(P)); wd = np.where(far, .5, .03)
    for d in (Nf, Nf * .6 + [0, .8, 0], -N * np.where(fl, -1, 1)[:, None]):
        d = d / np.linalg.norm(d, axis=1, keepdims=True); w = (d != -Nf).any(1) | ~far; q = bake(s, P + d * (wd * .3)[:, None], d, int(sys.argv[1]), wd * .35, wd * .3, wd * 1.2, 'kb'); g = (q['k'] > 0) & (q['c'].sum(1) > 1e-3) & w; C[g] += q['c'][g]; Sn[g] += q['s'][g]; W += g
    ok = W > 0; print('当たらず', (~ok).mean()); C[ok] /= W[ok][:, None]; Sn[ok] /= W[ok][:, None]; from scipy.spatial import cKDTree; _, i = cKDTree(P[ok]).query(P[~ok]); C[~ok] = C[ok][i]; Sn[~ok] = Sn[ok][i]; lum = lambda a: a @ np.array([.3, .55, .15])
    np.savez(f'{TMP}/blades.npz', P=P, N=np.where(far[:, None], Nf, N), K=K, I=I, c=C, lit=np.clip(lum(Sn) / np.maximum(lum(C), 1e-5), 0, 1).astype(np.float32), mat=np.array([MK.index('weed' if not f else 's6_leaf') for f in far])); print('色', C[far].mean(0).round(3), C[~far].mean(0).round(3)); tick(t0, 'done')

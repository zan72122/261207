"""工程A2-3：見える配置ごとに「画面での大きさ × ずれの画素数」と三角形の数をはかりにかけ（率-歪みの最適化）、細かさを選んで世界座標の一枚の網へまとめる"""
from common import *; from clams import world2, sceneobs
from layout import PATH
import pickle
PX = .00045; DMIN = 1.7; Q = 1.7      # 1画素の角度、最短距離の下限、細かさの段の比
FLOOR = ('鱗', '半', '円花', '見切り', '帯', '鋲', '雫'); FLOOR1 = ('s1_cut', 's1_mdgold', 's1_mdpearl', 's1_sillg', 's1_gold')      # 参道の床：上から焼いた絵の帯に置き換える（z > ZF だけ）
ZN2 = 34.; ZF, ZN, CZ = -53.5, 9.3, (11.5, -37.)      # 参道の絵の帯の奥と手前、回廊の床の帯の範囲
PLAY = np.array([[p[0] - dx, p[1] + 1.2, p[2]] for p in PATH[(PATH[:, 2] < 8) & (PATH[:, 2] > -32)][::12] for dx in (0, 6, 11)])
def tube(P):
    """遊び場の帯からの距離（m）。大きな一枚物の細かさを場所で変えるための下敷き"""
    from scipy.spatial import cKDTree
    return np.maximum(cKDTree(PLAY).query(P, workers=4)[0] - 3.0, 1.3)
def warp(P):
    c = np.array([-3., 0, -13.]); h = np.array([13., 1, 24.]); q = np.asarray(P, float) - c; d = tube(P); W = np.empty_like(q)
    for k in (0, 2): a = np.abs(q[:, k]); W[:, k] = np.sign(q[:, k]) * np.where(a < h[k], a / 3.0, h[k] / 3.0 + np.log1p(np.maximum(a - h[k], 0) / 3.0))
    W[:, 1] = q[:, 1] / d; return W.astype(np.float32)
def is_floor(o): return o['sec'] == 1 and o['name'].startswith(FLOOR)
if __name__ == '__main__':
    t0 = time.time(); BUD = float(sys.argv[1]) if len(sys.argv) > 1 else 3.0e6; O, m, L, tr = world2(); v = np.load(f'{TMP}/vis.npz'); off = v['off']; key = {n: j for j, n in enumerate(v['names'])}; os.makedirs(f'{TMP}/lod', exist_ok=True); RB = {}; big = []; it = []
    glass = {k for k, q in m.items() if q.get('kind') == 'glass'} - {'aqua'}
    for j, o in enumerate(O):
        if o['dyn'] or o.get('mat') in glass: continue
        a = off[key[f"{o['sec']}/{o['name']}|{os.path.basename(o['path'])}"]]; c = v['cnt'][a + o['idx']].astype(float); d = np.maximum(v['mt'][a + o['idx']], DMIN)
        if o['ins'] is None:
            if c[0] == 0: continue
            big.append((j, float(c[0]), float(d[0]))); continue
        p = o['M'][:, :, 3]; k = c > 0
        if is_floor(o): k &= (p[:, 2] < ZF) | (p[:, 2] > ZN)
        if o['sec'] == 2 and o['name'].startswith('床'): k &= (p[:, 2] < CZ[1]) | (p[:, 2] > CZ[0])
        f = o['path']
        if f not in RB: q = read(f); X = q['P'] if 'P' in q else q['CP'][:, :3]; RB[f] = float(np.linalg.norm(X, axis=1).max()) + (0 if 'P' in q else float(q['CP'][:, 3].max()))
        s = np.linalg.norm(o['M'][:, :, 0], axis=1); i = np.flatnonzero(k); it.append(np.stack([np.full(len(i), j), i, c[i], d[i] / s[i]], 1))
    A = np.concatenate(it); tick(t0, 'candidates', len(A), 'big', len(big)); J = A[:, 0].astype(int); paths = [o['path'] for o in O]; fs = sorted({paths[j] for j in np.unique(J)}); fid = {f: k for k, f in enumerate(fs)}; F = np.array([fid[paths[j]] for j in J]); R = np.array([RB[f] for f in fs]); W, D = A[:, 2], A[:, 3]
    # 段：部品ごとに、近い目に要る細かさから部品の半分の大きさまで
    lo = np.array([np.quantile(D[F == k], .02) for k in range(len(fs))]) * PX * .8; L0 = np.floor(np.log(lo) / np.log(Q)).astype(int); L1 = np.maximum(np.floor(np.log(R * .42) / np.log(Q)).astype(int), L0); jb = [(fs[k], f'{TMP}/lod/{os.path.basename(fs[k])[:-4]}_{l}.tsg', Q ** l) for k in range(len(fs)) for l in range(L0[k], L1[k] + 1)]; todo = [x for x in jb if not os.path.exists(x[1])]; print('parts', len(fs), 'jobs', len(jb), 'todo', len(todo), flush=True)
    for z in range(0, len(todo), 1500): lods(todo[z:z + 1500], tag='a2')
    nl = int((L1 - L0).max()) + 1; T = np.full((len(fs), nl), 1e12); E = np.zeros((len(fs), nl))
    for k in range(len(fs)):
        for l in range(L0[k], L1[k] + 1): h = head(f'{TMP}/lod/{os.path.basename(fs[k])[:-4]}_{l}.tsg'); T[k, l - L0[k]] = h[3] if h[3] else 1e12; E[k, l - L0[k]] = Q ** l
    tick(t0, 'lod')
    px = E[F] / D[:, None] / PX; cost = W[:, None] * np.minimum(px, 60) ** 1.25; drop = W * np.minimum(R[F] / D / PX * 1.6 + .5, 60) ** 1.25 * 1.5; T1 = T[F]
    def pick(lam): c = cost + lam * T1; b = c.argmin(1); r = np.arange(len(b)); dead = drop < c[r, b]; t = np.where(dead, 0, T1[r, b]); return b, dead, t.sum()
    a, b = 1e-6, 1e6
    for _ in range(50):
        c = np.sqrt(a * b); a, b = (c, b) if pick(c)[2] > BUD else (a, c)
    l, dead, tot = pick(b); r = np.arange(len(l)); u = ~dead; e = px[r, l]; print('lambda', b, 'used', u.sum(), 'tris', tot / 1e6, 'weighted px err', (W * e)[u].sum() / W.sum(), 'dropped weight', W[dead].sum() / W.sum()); by = {}
    for j, t in zip(J[u], T1[r, l][u]): k = f"s{O[j]['sec']}/{O[j]['name']}"; by[k] = by.get(k, 0) + t
    print(sorted(((int(b / 1000), a) for a, b in by.items()), reverse=True)[:50]); lev = L0[F] + l; tick(t0, 'pick')
    U = np.stack([J[u], A[u, 1].astype(int), lev[u]], 1); pickle.dump(dict(use=U, w=W[u], d=(A[u, 3] * np.linalg.norm(np.array([O[j]['M'][i][:, 0] for j, i in U[:, :2]]), axis=1)), big=big), open(f'{TMP}/a2.pkl', 'wb')); print('big', [(O[j]['name'], int(c), round(d, 1), head(O[j]['path'])[3]) for j, c, d in big])

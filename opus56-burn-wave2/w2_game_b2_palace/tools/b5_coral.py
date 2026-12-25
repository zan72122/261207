"""庭の珊瑚の作り直し：面を間引くと「割れた紙」のように角ばるバラ珊瑚・枝珊瑚・帆立貝と、間引きで消えた花の絨毯・藻の毛を、元の生成式（species.py）を粗い分割で呼び直して作る。種（乱数）は同じなので、枝の位置・花びらの波・花の並びは元の株と一致する。色は元の世界の中で焼く → coral.npz"""
from a3_cull import *
import zlib; sys.path[:0] = [os.path.join(B2, 'world', 's3_garden')]
import species as sp; from scipy.spatial import cKDTree
class Stop(Exception): pass
def norm_(a): return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)
def vnorm(P, I): n = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); N = np.zeros_like(P); [np.add.at(N, I[:, a], n) for a in range(3)]; return norm_(N)
FN, KW = {}, {}; sp.reg = lambda name, fn, col=None, **k: FN.__setitem__(name, fn)
def closures(**kw):
    """元の grow() を、部品を作らずに式だけ集める。kw=種ごとの分割の上書き"""
    old = {k: getattr(sp, k) for k in kw}
    for k, v in kw.items(): setattr(sp, k, (lambda f, v: lambda *a, **q: f(*a, **{**q, **v}))(old[k], v))
    FN.clear(); sp.grow(); r = dict(FN); [setattr(sp, k, f) for k, f in old.items()]; return r
rng = lambda name: np.random.default_rng(zlib.crc32(name.encode()))
def rose(name, nu, vs):
    """花びら 1 枚＝格子 1 枚（内側の面）。つけ根は内の花びらに隠れるので、中心の 4 枚のほかは途中から"""
    got = []; full = 41
    class G:
        def add(s, PI, mat, C, M=None): got.append((np.asarray(PI[0]), M)); return s
        def save(s, *a, **k): return name
    f = closures(rose=dict(nu=nu, nv=full))[name]; g0 = sp.Geo; sp.Geo = G; f(rng(name)); sp.Geo = g0; V, F, N, o = [], [], [], 0
    for q, (Q, M) in enumerate(got):
        m = nu * full; A, B = Q[:m].reshape(nu, full, 3), Q[m:].reshape(nu, full, 3); v = np.unique(np.round(np.r_[.02 if q < 4 else [], vs] * (full - 1)).astype(int)); I = sp.tri_grid(nu, len(v)); a, b = A[:, v].reshape(-1, 3), B[:, v].reshape(-1, 3); n = norm_(a - b); s = 1 if (n @ [0, 1, 0]).mean() > 0 else -1; P = a if s > 0 else b; n = n * s; R, t = np.asarray(M)[:, :3], np.asarray(M)[:, 3]; V.append(P @ R.T + t); N.append(n @ R.T); F.append(I + o); o += len(P)
    return np.concatenate(V), norm_(np.concatenate(N)), np.concatenate(F)
def stag(name, near):
    """枝の骨組みはそのまま、枝 1 本を 3〜4 角の先の丸い筒に"""
    box = []; k0 = sp.skin
    def cap(br, *a): box.append(br); raise Stop
    sp.skin = cap
    try: closures()[name](rng(name))
    except Stop: pass
    sp.skin = k0; br = box[0]; S = np.array([b[0][0] for b in br]); T = np.array([b[0][-1] for b in br]); d, _ = cKDTree(S).query(T); term = d > 1e-6; V, F, N, o = [], [], [], 0
    for (X, r, k), tm in zip(br, term):
        n = 4 if k <= (1 if near else 0) else 3; cone = tm and not near; K = len(X) - 1; w = [0] if cone else [0, K // 2, K] if k <= (1 if near else 0) and K > 2 else [0, K]; t = norm_(X[-1] - X[0]); a = np.array([1., 0, 0]) if abs(t[0]) < .8 else np.array([0, 0, 1.]); s = norm_(np.cross(t, a)); u = np.cross(s, t); th = np.arange(n) * 2 * np.pi / n + k; c = s * np.cos(th)[:, None] + u * np.sin(th)[:, None]; g = 1.14 if n == 3 else 1.08; Y = [X[i] for i in w]; R = [r[i] * g for i in w]
        if tm and not cone: Y[-1] = X[-1] - t * r[-1] * .1; R[-1] *= .95
        P = np.concatenate([y + c * q for y, q in zip(Y, R)]); nn = np.tile(c, (len(Y), 1)); f = [np.zeros((0, 3), int)] + [np.array([[q * n + i, q * n + (i + 1) % n, (q + 1) * n + (i + 1) % n], [q * n + i, (q + 1) * n + (i + 1) % n, (q + 1) * n + i]]) for q in range(len(Y) - 1) for i in range(n)]; f = np.concatenate(f)
        if cone: P = np.r_[P, [X[-1] + t * r[-1] * .6]]; nn = np.r_[nn, [t]]; f = np.array([[i, (i + 1) % n, n] for i in range(n)])      # 遠めの枝先：3 面のとがり
        elif tm: P = np.r_[P[:n], [X[-1] + t * r[-1] * .5 + c[0] * r[-1] * .75, X[-1] + t * r[-1] * .5 - c[0] * r[-1] * .75]]; nn = np.r_[c, [norm_(t * .7 + c[0]), norm_(t * .7 - c[0])]]; f = np.array([[0, 1, 3], [1, 2, 4], [1, 4, 3], [2, 0, 3], [2, 3, 4]]) if n == 3 else np.array([[0, 1, 4], [1, 2, 5], [1, 5, 4], [2, 3, 5], [3, 0, 4], [3, 4, 5]])      # 枝先：丸みを法線でつけた 5 面のくさび
        V.append(P); N.append(nn); F.append(f + o); o += len(P)
    return np.concatenate(V), np.concatenate(N), np.concatenate(F)
def scal(name, vs, fine):
    """帆立貝：肋の山と谷だけに頂点を置いた扇"""
    import amp.shells as sh; ribs, dome = dict(scalB=(9, .34), scalC=(10, .30), scalD=(8, .36))[name]; box = []; k0 = sh.surf
    def grab(f, *a): box.append(f); raise Stop
    sh.surf = grab
    try: sh.scallop(1.0, ribs, dome, .05, 9, 9, 150, .02)
    except Stop: pass
    sh.surf = k0; U, V = np.meshgrid(np.linspace(0, 1, fine * ribs + 1) if fine > 1 else np.r_[0, (np.arange(ribs) + .5) / ribs, 1], vs, indexing='ij'); P, I = np.asarray(box[0](U, V)).reshape(-1, 3), sp.tri_grid(len(U), len(vs)); N = vnorm(P, I); return P, (N if N[:, 2].mean() > 0 else -N), I
def flowers(name):
    """花の絨毯：花 1 つ＝重なる三角 2 枚（六つの花びら）＋目の小三角。中心・向き・大きさは元の部品から読む"""
    got = []; box = {}
    class G:
        def add(s, PI, mat, C, M=None): got.append((np.asarray(PI[0]), np.asarray(PI[1]))); return s
        def save(s, *a, **k): return name
    g0 = sp.Geo; sp.Geo = G; closures()[name](rng(name)); sp.Geo = g0; V = got[1][0]; pet = 7 if name == 'daiD' else 8; W = V.reshape(-1, pet, 16, 3); tip = W[:, :, 12:16].mean(2); mid = W[:, :, 4:8].mean(2); B = W[:, :, 0:4].mean(2).mean(1); up = norm_(np.cross(tip[:, 2] - B, tip[:, 0] - B)); up = np.where(up[:, 1:2] < 0, -up, up); rs = np.linalg.norm(tip - B[:, None], axis=2).mean(1); return B, up, rs, mid
def fur(name):
    q = read(next(o for o in O if o['name'] == name and o.get('mat') == 'weed')['path']); X = q['CP'][:, :3].reshape(-1, 3, 3).astype(float); return X
def star(B, up, rs, rg, eye=True):
    m = len(B); a = np.cross(up, [0, 0, 1.]); a = norm_(a); b = np.cross(a, up); h = rg.uniform(0, 2, m); P, N, F = [], [], []
    for k, (r, y, p) in enumerate(((1.12, .10, 0), (1.12, .16, np.pi / 3)) + (((.42, .26, .5),) if eye else ())): th = h[:, None] + p + np.arange(3) * 2 * np.pi / 3; P.append(B[:, None] + (a[:, None] * np.cos(th)[..., None] + b[:, None] * np.sin(th)[..., None]) * (r * rs)[:, None, None] + up[:, None] * (y * rs)[:, None, None])
    L = len(P); P = np.stack(P, 1); N = np.repeat(np.repeat(up[:, None, None], L, 1), 3, 2) ; return P.reshape(-1, 3), N.reshape(-1, 3), np.arange(m * L * 3).reshape(-1, 3), np.repeat(np.arange(m), L * 3), np.tile(np.repeat(np.arange(L), 3), m)
if __name__ == '__main__':
    t0 = time.time(); spp = int(sys.argv[1]); dry = spp == 0; O, m, L, tr = world2(); MK = list(m); z = np.load(f'{TMP}/m1.npz'); nm, D = z['names'], z['D']; c0 = {}; PP, NN, KK, II, MM, FL, n = [], [], [], [], [], [], 0; st = {}; R_ = set(); FA = []; rg = np.random.default_rng(5)
    def put(k, V, N, F, mat, tag, fl=None):
        global n; PP.append(V); NN.append(N); KK.append(np.full(len(V), k)); II.append(F + n); MM.append(np.full(len(V), MK.index(mat))); FL.append(np.full(len(V), -1) if fl is None else fl); n += len(V); q = st.setdefault(tag, [0, 0]); q[0] += 1; q[1] += len(F)
    def memo(key, f):
        if key not in c0: c0[key] = f()
        return c0[key]
    nf = 0
    for k, (j, i) in enumerate(nm):
        o = O[j]; a = o['name']; dk = float(D[k, 0])
        if dk > 9 or not a.startswith(('rose', 'stag', 'scal', 'dai', 'mos')): continue
        M = o['M'][i].astype(float); s = np.cbrt(abs(np.linalg.det(M[:, :3]))); T = lambda V: V @ M[:, :3].T + M[:, 3]; TN = lambda N: norm_(N @ np.linalg.inv(M[:, :3])); mat = o.get('mat') or o['mats'][0]
        if a.startswith('rose'): lv = 0 if dk < 2.0 else 1 if dk < 3.4 else 2; V, N, F = memo((a, lv), lambda: rose(a, (9, 9, 7)[lv], ((.33, .62, .84, 1.), (.36, .72, 1.), (.40, .75, 1.))[lv])); put(k, T(V), TN(N), F, 'coral', a + str(lv)); R_.add(k)
        elif a.startswith('stag'):
            if dk > 4.6: continue
            lv = dk < 2.6; V, N, F = memo((a, lv), lambda: stag(a, lv)); put(k, T(V), TN(N), F, 'coral', a + str(int(lv))); R_.add(k)
        elif a.startswith('scal'):
            if a == 'scal' or dk > 4.6 or s < .12: continue
            lv = dk < 3.2; V, N, F = memo((a, lv), lambda: scal(a, (0, .60, 1.), 2 if lv else 1)); F = F[(np.linalg.norm(V[F[:, 0]] - V[F[:, 1]], axis=1) > 1e-6) & (np.linalg.norm(V[F[:, 1]] - V[F[:, 2]], axis=1) > 1e-6) & (np.linalg.norm(V[F[:, 0]] - V[F[:, 2]], axis=1) > 1e-6)]; put(k, T(V), TN(N), F, 'chalk', a + str(int(lv))); R_.add(k)
        elif a.startswith('dai'):
            B, up, rs, mid = memo(a, lambda: flowers(a)); w = np.arange(len(B)); near = dk < 4.6; w = w if near else w[::2]; g = 1.0 if near else 1.35; P, N, F, q, e = star(T(B[w]), TN(up[w]), rs[w] * s * g, rg, near); put(k, P, N, F, 'soft', a + str(int(near)), (nf + q) * 2 + (e == 2)); FA.append((T(mid[w].reshape(-1, 3)).reshape(len(w), -1, 3), T(B[w]), TN(up[w]), rs[w] * s)); nf += len(w); R_.add(k)
        elif a.startswith('mos') and mat == 'coral':
            if dk > 6: continue
            X = memo(a, lambda: fur(a)); c = int((230 if a == 'mosA' else 120) * (1 if dk < 3.2 else .55) * min(s / .5, 1.6)); w = rg.permutation(len(X))[:c]; x = T(X[w].reshape(-1, 3)).reshape(-1, 3, 3); d = x[:, 2] - x[:, 0]; tip = x[:, 0] + d * 1.75; sd = norm_(np.cross(d, rg.normal(size=d.shape))) * (.0085 * s / .5 * (1 if dk < 3.2 else 1.35)); P = np.stack([x[:, 0] - sd, x[:, 0] + sd, tip], 1).reshape(-1, 3); ce = T(np.zeros((1, 3)))[0]; N = np.repeat(norm_(norm_(d) + norm_(x[:, 0] - ce) * .5 + [0, .4, 0]), 3, 0); put(k, P, N, np.arange(len(P)).reshape(-1, 3), 'weed', a)
    P, N, K, I, M_, FL = np.concatenate(PP).astype(np.float32), np.concatenate(NN).astype(np.float32), np.concatenate(KK), np.concatenate(II), np.concatenate(MM), np.concatenate(FL); print('三角', len(I), {k: (v[0], v[1], v[1] // v[0]) for k, v in sorted(st.items())}); tick(t0, 'built')
    if dry: sys.exit()
    from a6_final import smooth_irr, lum
    s = scene(sceneobs(O), m); fur_ = M_ == MK.index('weed'); fl = FL >= 0; q = bake(s, P, N, spp, .008, np.where(fur_, .004, .006).astype(np.float32), .05, 'co'); ok = (q['k'] > 0) & (q['c'].sum(1) > 1e-3); print('当たらず', (~ok).mean()); c, sn = smooth_irr(I, N, q['c'], q['s'], q['a'], ok, 1)
    # 花：花びら 8 点と目を別に焼いて、花ごとに一色ずつ
    mid = np.concatenate([a[0][:, :7].reshape(-1, 3) for a in FA]); B, up, rs = [np.concatenate([a[i] for a in FA]) for i in (1, 2, 3)]; u7 = np.repeat(up, 7, 0); q = bake(s, mid, u7, spp, .004, .004, .010, 'cf'); g = ((q['k'] > 0) & (q['c'].sum(1) > 1e-3)).reshape(-1, 7); w = g.sum(1)[:, None]; C = (q['c'].reshape(-1, 7, 3) * g[..., None]).sum(1) / np.maximum(w, 1); S_ = (q['s'].reshape(-1, 7, 3) * g[..., None]).sum(1) / np.maximum(w, 1); q = bake(s, B + up * rs[:, None] * .25, up, spp, .003, .004, .012, 'ce'); E = q['c'].copy(); ES = q['s'].copy(); be = (q['k'] == 0) | (E.sum(1) < 1e-3); bc = w[:, 0] == 0; print('花', len(B), '花びら当たらず', bc.mean(), '目', be.mean())
    for X_, Y_, b_ in ((C, S_, bc), (E, ES, be)): _, i_ = cKDTree(B[~b_]).query(B[b_]); X_[b_] = X_[~b_][i_]; Y_[b_] = Y_[~b_][i_]
    f_ = FL[fl] // 2; e_ = FL[fl] % 2 == 1; c[fl] = np.where(e_[:, None], E[f_], C[f_]); sn[fl] = np.where(e_[:, None], ES[f_], S_[f_])
    bad = ~np.isfinite(c).all(1) | (c.sum(1) < 1e-3); _, ii = cKDTree(P[~bad]).query(P[bad]); c[bad] = c[~bad][ii]; sn[bad] = sn[~bad][ii]
    np.savez(f'{TMP}/coral.npz', P=P, N=N, K=K, I=I, c=c.astype(np.float32), lit=np.clip(lum(sn) / np.maximum(lum(c), 1e-5), 0, 1).astype(np.float32), mat=M_, R=np.array(sorted(R_))); print('色', c.mean(0).round(3)); tick(t0, 'done')

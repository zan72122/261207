"""滝の脇の崖・参道左の斜面・回廊の橋脚の足元：棚と棚の間の滑らかな壁に、層の段と割れ目のある岩板（rocks.panel）を重ねて埋める。海底の高さは変えない。
 岩板は壁の傾きに合わせて剪断するので、層は水平のまま段々に退く。前からある着生は、岩板の面まで持ち上げる（lift）。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.s6_sea.common import *
def zone(x, z): return ss(-10.5, -9., x) * ss(18., 16.5, x) * ss(-108., -106.5, z) * ss(-92., -93.5, z)
def solid_b():
    from world.s6_sea.occupy import BOX, CV
    n = ((BOX[1] - BOX[0]) / CV).astype(int); B = np.unpackbits(np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'solid.npz'))['B'])[:n.prod()].astype(bool)
    def frac(M, V): q = np.floor((np.einsum('nij,mj->nmi', M[:, :, :3], V) + M[:, None, :, 3] - BOX[0]) / CV).astype(int); k = ((q >= 0) & (q < n)).all(-1); q = np.clip(q, 0, n - 1); return (B[(q[..., 0] * n[1] + q[..., 1]) * n[2] + q[..., 2]] & k).mean(1)
    return frac
def build():
    from world.s6_sea.rocks import coral_parts, rock_parts, panel, COVER; from world.s6_sea.plants import plants; import numba as nb
    nb.set_num_threads(1); s = Stage('cliff'); b = s.b; plants(b); coral_parts(b); rock_parts(b); rg = np.random.default_rng(8181); SEAT = []
    for i in range(4):
        P, I, C, top = panel(i); b.part(f'壁板{i}', Geo().add((P, I), 's6_rock', C).save(f's6_rk_pa{i}', deg=40)); f = P[:, 2] > -.12; N = normals(P, I).astype(float); p, _, _ = on_mesh(P, I, 40, 5 + i, f * ss(.35, .75, N[:, 1]) + 1e-9); k = np.ones(len(p), bool)
        for j in range(1, len(p)): k[j] = (np.linalg.norm(p[:j][k[:j]] - p[j], axis=1) > .22).all()
        SEAT.append(p[k][:16])
    d = load('s6_seabed0'); Q, J = d['P'].astype(float), d['I'].astype(np.int64); c = Q[J].mean(1); j = np.flatnonzero((zone(c[:, 0], c[:, 2]) > .5)); j = j[steep(c[j, 0], c[j, 2]) > .55]; ar = np.linalg.norm(np.cross(Q[J[j, 1]] - Q[J[j, 0]], Q[J[j, 2]] - Q[J[j, 0]]), axis=1) / 2; cs = np.cumsum(ar); frac = solid_b(); V = [load(f's6_rk_pa{i}')['P'].astype(float) for i in range(4)]; V = [v[np.random.default_rng(3).choice(len(v), 260, replace=False)] for v in V]; done = np.zeros((0, 4)); tot = {}
    for sz, lim, n, gap in ((1.65, .06, 2600, .95), (1.05, .08, 5200, .88), (.62, .13, 9000, .82), (.34, .20, 16000, .75)):                                                     # 大きい板から。建物に当たる所は小さい板で際まで寄せる
        p = c[j[np.clip(np.searchsorted(cs, rg.random(n) * cs[-1]), 0, len(j) - 1)]]; k = sz * rg.uniform(.8, 1.25, n); N = gnormal(p[:, 0], p[:, 2], 1.6).astype(float); nh = norm(N * [1, 0, 1] + [1e-6, 0, 0]); a = rg.normal(0, .16, n); nh = np.stack([nh[:, 0] * np.cos(a) + nh[:, 2] * np.sin(a), 0 * a, -nh[:, 0] * np.sin(a) + nh[:, 2] * np.cos(a)], 1); cot = np.clip(N[:, 1] / np.maximum(np.hypot(N[:, 0], N[:, 2]), .1), .0, 1.7); q = rg.integers(0, 4, n); fl = np.where(rg.random(n) < .5, -1., 1.); X = np.stack([nh[:, 2], 0 * a, -nh[:, 0]], 1) * fl[:, None] + [0, 1, 0] * rg.normal(0, .05, n)[:, None]; Y = np.array([0, 1., 0]) - nh * cot[:, None]; M = np.stack([X * (k * rg.uniform(.85, 1.3, n))[:, None], Y * (k * rg.uniform(.8, 1.1, n))[:, None], nh * (k * rg.uniform(.8, 1.15, n))[:, None], p - nh * (.03 * k)[:, None]], -1); fr = np.zeros(n)
        for i in range(4): m = q == i; fr[m] = frac(M[m], V[i])
        out = []
        for i in np.flatnonzero(fr <= lim):                                                # 近くに同じか大きい板があれば置かない
            if sz < .4 and near(p[i, 0], p[i, 2], 'hard') > 1.3: continue
            if len(done) and (np.linalg.norm(done[:, :3] - p[i], axis=1) < gap * .55 * (done[:, 3] + k[i]) * 1.15).any(): continue
            done = np.r_[done, [[*p[i], k[i]]]]; out.append(i)
        o = np.array(out, int); tot[sz] = len(o)
        if not len(o): continue
        a_, b_, c_ = band(layer(p[o, 0], p[o, 2], p[o, 1])); T = np.clip(lch(np.clip(a_ + .04, 0, .93), b_, c_) / lch(np.full(len(o), .88), np.full(len(o), .032), np.full(len(o), 50.)), .4, 1.6) * np.exp(rg.normal(0, .05, (len(o), 3))) * 1.12
        for i in range(4):
            m = q[o] == i; b.put(f'壁板{i}', M[o[m]], T[m])
            for w in o[m]:                                                                  # 段の上の崩れ石と小さな着生
                e = SEAT[i][rg.random(len(SEAT[i])) < (.24 if k[w] > .5 else .06)]; pp = xf(e, M[w]); st = rg.random(len(e)) < .72; sf = pp - nh[w] * .6; st &= pp[:, 1] - stick(sf[:, 0], sf[:, 2]) < .02; h = rg.integers(0, 3, len(e))
                for u in range(3): z_ = st & (h == u); b.put(f'転石{u}', TRSn(pp[z_] + [0, .01, 0], rg.uniform(0, 360, z_.sum()), np.clip(rg.lognormal(-1.95, .4, z_.sum()), .07, .3), np.tile([0., 1, 0], (z_.sum(), 1)))) if z_.any() else None
                z_ = np.flatnonzero(~st)
                for u in z_: y = rg.choice(len(COVER), p=np.array([g[2] for g in COVER]) / sum(g[2] for g in COVER)); b.put(COVER[y][0], TRSn(pp[u][None] - [0, .01, 0], np.array([rg.uniform(0, 360)]), np.array([COVER[y][1] * rg.uniform(.28, .6)]), norm(nh[w][None] * .5 + [0, 1, 0])))
    print('  崖の岩板', tot, '面積', int(cs[-1]), 'm2'); s.save()
def lift(b):
    """岩板に埋もれる前からの着生・小岩を、岩板の表面まで押し出す"""
    from scipy.spatial import cKDTree; from world.s6_sea.rocks import COVER; cov = {c[0] for c in COVER}; import pickle
    pk = pickle.load(open(os.path.join(CACHE, 's6_stage_cliff.pkl'), 'rb')); own = {k: len(v) for k, v in pk['buf'].items()}; moved = 0; PN = []
    for i in range(4):
        v = load(f's6_rk_pa{i}')['P'].astype(float); T = cKDTree(v[:, :2])
        for M, _ in b.buf.get(f'壁板{i}', []):
            for m in np.asarray(M, float): PN.append((m, np.linalg.inv(m[:, :3]), T, v[:, 2]))
    if not PN: return
    TP = np.array([q[0][:, 3] for q in PN]); thin = 0
    for k, L in b.buf.items():                                                              # 前からの着生は群れにまとめて間引く（一面に貼ると岩肌が読めない）
        if k not in cov: continue
        for j, (M, t) in enumerate(L):
            M = np.asarray(M); p = M[:, :, 3].astype(float); w = zone(p[:, 0], p[:, 2]) * ss(.45, .6, steep(p[:, 0], p[:, 2])) > .5
            if not w.any(): continue
            kp = ~w | ((fbm(p, 1 / 2.6, 3, 8182).astype(float) > .10) & (hash1(p[:, 0] * 91.7 + p[:, 2] * 37.3, 2) < .62)); thin += int((~kp).sum()); L[j] = (M[kp], t[kp] if t is not None and np.ndim(t) == 2 and len(t) == len(M) else t)
    for k, L in b.buf.items():
        if not (k in cov or k.startswith(('転石', '棚', '角', '控'))): continue
        for j, (M, t) in enumerate(L):
            M = np.asarray(M, float); z = np.flatnonzero(zone(M[:, 0, 3], M[:, 2, 3]) > .5)
            if not len(z): continue
            M = M.copy(); best = np.zeros(len(z)); dirn = np.zeros((len(z), 3)); K = cKDTree(M[z, :, 3])
            for (m, inv, T, D), g in zip(PN, K.query_ball_point(TP, 2.6)):
                if not g: continue
                g = np.array(g); q = (M[z[g], :, 3] - m[:, 3]) @ inv.T; w = np.flatnonzero((np.abs(q[:, 0]) < 1.02) & (np.abs(q[:, 1]) < .8) & (np.abs(q[:, 2]) < .9))
                if len(w): dz = D[T.query(q[w, :2], 1)[1]] - q[w, 2]; h = dz * np.linalg.norm(m[:, 2]); n_ = m[:, 2] / np.linalg.norm(m[:, 2]); u = h > best[g[w]]; best[g[w][u]] = h[u]; dirn[g[w][u]] = n_
            f = 1. if k in cov or k.startswith('転石') else .5; u = (best > .02) & (best < .8); M[z[u], :, 3] += dirn[u] * (best[u] * f - .015)[:, None]; moved += int(u.sum()); L[j] = (M, t)
    print('  岩板の面まで持ち上げた着生・小岩', moved, '間引いた着生', thin)
if __name__ == '__main__': build()

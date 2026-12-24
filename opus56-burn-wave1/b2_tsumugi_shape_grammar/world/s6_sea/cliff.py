"""滝の脇の崖・参道左の斜面・回廊の橋脚の足元：棚と棚の間の滑らかな壁（傾き 49 度以上）に、層の段と割れ目のある岩板（rocks.panel）を重ねて埋める。緩い面には敷かず、崩れ石・草・珊瑚の株にする。海底の高さは変えない。
 岩板は壁の傾きに合わせて剪断するので、層は水平のまま段々に退く。前からある着生は、岩板の面まで持ち上げる（lift）。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.s6_sea.common import *
def zone(x, z): return ss(-10.5, -9., x) * ss(18., 16.5, x) * ss(-108., -106.5, z) * ss(-92., -93.5, z)
def solid_b():
    from world.s6_sea.occupy import BOX, CV
    n = ((BOX[1] - BOX[0]) / CV).astype(int); B = np.unpackbits(np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'solid.npz'))['B'])[:n.prod()].astype(bool)
    def frac(M, V): q = np.floor((np.einsum('nij,mj->nmi', M[:, :, :3], V) + M[:, None, :, 3] - BOX[0]) / CV).astype(int); k = ((q >= 0) & (q < n)).all(-1); q = np.clip(q, 0, n - 1); return (B[(q[..., 0] * n[1] + q[..., 1]) * n[2] + q[..., 2]] & k).mean(1)
    return frac
PAL = [(.80, .040, 305), (.84, .046, 48), (.76, .036, 250)]                                 # 藤・桃砂・青灰
def rims(i):
    """岩板の裏の縁（開いた縁）の点"""
    d = load(f's6_rk_pa{i}'); P, I = d['P'].astype(float), d['I'].astype(np.int64); g = np.unique(P.round(5), axis=0, return_inverse=True)[1].ravel(); E = np.sort(np.concatenate([g[I[:, [0, 1]]], g[I[:, [1, 2]]], g[I[:, [2, 0]]]]), 1); e, k = np.unique(E, axis=0, return_counts=True); inv = np.zeros(g.max() + 1, int); inv[g] = np.arange(len(g)); return P[inv[np.unique(e[k == 1])]][::3]
def out_(R, M):
    """縁の点が海底の上へ出ている割合と、最大の高さ"""
    w = R @ M[:, :3].T + M[:, 3]; g = w[:, 1] - stick(w[:, 0], w[:, 2]); return float((g > .015).mean()), float(g.max())
def tone_(p):
    """岩板の色：その高さの地層の色。青緑は彩度を落とし、藤・桃砂・青灰へ寄せる"""
    a, b, h = band(layer(*p[:, [0, 2, 1]].T)); teal = ss(120, 150, h % 360) * ss(245, 215, h % 360); b = b * (1 - .42 * teal); r = np.radians(h); q = np.array(PAL)[np.minimum((hash1(np.floor(layer(*p[:, [0, 2, 1]].T) / .9) + np.floor(p[:, 0] / 2.3) * 7.1, 5) * 3).astype(int), 2)]; w = (.16 + .36 * teal)[:, None]; u = np.radians(q[:, 2]); A = np.stack([a, b * np.cos(r), b * np.sin(r)], 1) * (1 - w) + np.stack([q[:, 0], q[:, 1] * np.cos(u), q[:, 1] * np.sin(u)], 1) * w; return A[:, 0], np.maximum(np.hypot(A[:, 1], A[:, 2]), .014), np.degrees(np.arctan2(A[:, 2], A[:, 1]))
def build():
    from world.s6_sea.rocks import coral_parts, rock_parts, panel, COVER; from world.s6_sea.plants import plants; import numba as nb; from scipy.ndimage import uniform_filter
    nb.set_num_threads(1); s = Stage('cliff'); b = s.b; plants(b); coral_parts(b); rock_parts(b); rg = np.random.default_rng(8181); SEAT = []; cw = np.array([g[2] for g in COVER]); cw = cw / cw.sum()
    def cover(p, up, k): y = rg.choice(len(COVER), p=cw); b.put(COVER[y][0], TRSn(p[None] - [0, .01, 0], np.array([rg.uniform(0, 360)]), np.array([COVER[y][1] * k]), norm(up)[None]))
    for i in range(4):
        P, I, C, top = panel(i); b.part(f'壁板{i}', Geo().add((P, I), 's6_rock', C).save(f's6_rk_pa{i}', deg=40)); f = P[:, 2] > -.12; N = normals(P, I).astype(float); p, _, _ = on_mesh(P, I, 40, 5 + i, f * ss(.35, .75, N[:, 1]) + 1e-9); k = np.ones(len(p), bool)
        for j in range(1, len(p)): k[j] = (np.linalg.norm(p[:j][k[:j]] - p[j], axis=1) > .22).all()
        SEAT.append(p[k][:16])
    RM = [rims(i) for i in range(4)]; frac = solid_b(); vs = lambda f, n=260: (lambda v: v[np.random.default_rng(3).choice(len(v), n, replace=False)])(load(f)['P'].astype(float)); V = [vs(f's6_rk_pa{i}') for i in range(4)]; KN = ['角0', '角1', '控0', '控1', '転石0', '転石1', '転石2']; VK = [vs(b.parts[k][0]['file']) for k in KN]
    d = load('s6_seabed0'); Q, J = d['P'].astype(float), d['I'].astype(np.int64); c = Q[J].mean(1); jz = np.flatnonzero(zone(c[:, 0], c[:, 2]) > .5); ar = np.linalg.norm(np.cross(Q[J[jz, 1]] - Q[J[jz, 0]], Q[J[jz, 2]] - Q[J[jz, 0]]), axis=1) / 2; ny = np.minimum(gnormal(c[jz, 0], c[jz, 2], .7)[:, 1], 9.).astype(float); wall = ny < np.cos(np.radians(49.)); j, aw = jz[wall], ar[wall]; cs = np.cumsum(aw); PT = []; tot = {}
    # ---- 岩板は壁だけに。裏の縁が海底から出る板は、奥へ押し込み、それでも出る物は置かない
    done = np.zeros((0, 4)); lost = 0; SZ = (1.65, 1.05, .62, .36)
    for sz, lim, n, gap in ((1.65, .06, 2600, .95), (1.05, .08, 5200, .88), (.62, .13, 9000, .82), (.36, .18, 16000, .75)):
        p = c[j[np.clip(np.searchsorted(cs, rg.random(n) * cs[-1]), 0, len(j) - 1)]]; k = sz * rg.uniform(.8, 1.25, n); N = gnormal(p[:, 0], p[:, 2], 1.6).astype(float); nh = norm(N * [1, 0, 1] + [1e-6, 0, 0]); a = rg.normal(0, .16, n); nh = np.stack([nh[:, 0] * np.cos(a) + nh[:, 2] * np.sin(a), 0 * a, -nh[:, 0] * np.sin(a) + nh[:, 2] * np.cos(a)], 1); cot = np.clip(N[:, 1] / np.maximum(np.hypot(N[:, 0], N[:, 2]), .1), .0, 1.25); q = rg.integers(0, 4, n); fl = np.where(rg.random(n) < .5, -1., 1.); X = np.stack([nh[:, 2], 0 * a, -nh[:, 0]], 1) * fl[:, None] + [0, 1, 0] * rg.normal(0, .05, n)[:, None]; Y = np.array([0, 1., 0]) - nh * cot[:, None]; M = np.stack([X * (k * rg.uniform(.85, 1.3, n))[:, None], Y * (k * rg.uniform(.8, 1.1, n))[:, None], nh * (k * rg.uniform(.8, 1.15, n))[:, None], p - nh * (.03 * k)[:, None]], -1); fr = np.zeros(n); o = []
        for i in range(4): m = q == i; fr[m] = frac(M[m], V[i])
        for i in np.flatnonzero((fr <= lim) & (cot < 1.05)):
            if len(done) and (np.linalg.norm(done[:, :3] - p[i], axis=1) < gap * .55 * (done[:, 3] + k[i]) * 1.15).any(): continue
            for dp in (0., .08, .16, .26, .38):
                T_ = M[i].copy(); T_[:, 3] -= nh[i] * dp * k[i]; e, h = out_(RM[q[i]], T_)
                if e <= .05 and h < .10 * k[i] + .03: break
            else: lost += 1; continue
            if out_(V[q[i]], T_)[0] < .05: lost += 1; continue                              # ほとんど埋まって切れ端だけが出る板も置かない
            M[i] = T_; done = np.r_[done, [[*p[i], k[i]]]]; o.append(i)
        PT.append((np.array(o, int), p, k, nh, q, M))
    keep = np.array([((np.linalg.norm(done[:, :3] - x[:3], axis=1) < 1.25 * (done[:, 3] + x[3])).sum() > 2) or x[3] > 1.2 for x in done]); at = 0      # 仲間のいない小さな板は、壁から出た切れ端に見える
    for (o, p, k, nh, q, M), sz in zip(PT, SZ):
        o = o[keep[at:at + len(o)]] if len(o) else o; at += len(PT[SZ.index(sz)][0]); tot[sz] = len(o)
        if not len(o): continue
        a_, b_, c_ = tone_(p[o]); T = np.clip(lch(np.clip(a_ + .04, 0, .93), b_, c_) / lch(np.full(len(o), .88), np.full(len(o), .032), np.full(len(o), 50.)), .4, 1.6) * np.exp(rg.normal(0, .05, (len(o), 3))) * 1.12
        for i in range(4):
            m = q[o] == i; b.put(f'壁板{i}', M[o[m]], T[m]) if m.any() else None
            for w in o[m]:                                                                  # 段の上の崩れ石と小さな着生
                e = SEAT[i][rg.random(len(SEAT[i])) < (.24 if k[w] > .5 else .06)]; pp = xf(e, M[w]); st = rg.random(len(e)) < .72; sf = pp - nh[w] * .6; st &= pp[:, 1] - stick(sf[:, 0], sf[:, 2]) < .02; h = rg.integers(0, 3, len(e))
                for u in range(3): z_ = st & (h == u); b.put(f'転石{u}', TRSn(pp[z_] + [0, .01, 0], rg.uniform(0, 360, z_.sum()), np.clip(rg.lognormal(-1.95, .4, z_.sum()), .07, .3), np.tile([0., 1, 0], (z_.sum(), 1)))) if z_.any() else None
                for u in np.flatnonzero(~st): cover(pp[u], nh[w] * .5 + [0, 1, 0], rg.uniform(.28, .6))
    # ---- 塊の岩：橋脚の際など板の届かない壁と、海底の面が薄いひれ状に立つ所を覆う（閉じた岩なので裏が見えない）
    CK = []
    def chunk_(x, z, k, nh, dy, tag, room=.62, lim=.10):
        if len(CK) and (np.hypot(np.hypot(np.array(CK)[:, 0] - x, np.array(CK)[:, 2] - z), (np.array(CK)[:, 1] - stick(x, z)) * .8) < room * (np.array(CK)[:, 3] + k)).any(): return
        y = float(stick(x, z)); i = int(rg.integers(4) if k > .5 else rg.integers(4, 7)); em = .30 if i < 4 else .62; m = TRS([x - nh[0] * em * k, y + dy * k, z - nh[2] * em * k], rg.uniform(0, 360), np.array([rg.uniform(.9, 1.25), rg.uniform(.8, 1.05), rg.uniform(.9, 1.2)]) * k)
        if frac(m[None], VK[i])[0] > lim: return
        CK.append((x, y, z, k)); a_, b_, c_ = tone_(np.array([[x, y, z]])); tc = np.clip(lch(np.clip(a_ - .02, 0, .90), b_ * .9, c_) / lch(np.full(1, .82), np.full(1, .036), np.full(1, 40.)), .55, 1.15)[0]; b.put(KN[i], m, (.55 * tc + .45 * tc.mean()) * np.exp(rg.normal(0, .05, 3))); tot[tag] = tot.get(tag, 0) + 1
    gx, gz = np.arange(-9., 17., .1), np.arange(-106.8, -93.2, .1); GX, GZ = np.meshgrid(gx, gz, indexing='ij'); H = stick(GX.ravel(), GZ.ravel()).reshape(GX.shape); F = np.max([np.minimum(H - np.roll(H, (a, b_), (0, 1)), H - np.roll(H, (-a, -b_), (0, 1))) for a, b_ in ((4, 0), (0, 4), (3, 3), (3, -3))], 0); f = np.argwhere((F > .10) & (zone(GX, GZ) > .5) & (GX < 3.5) & (GZ < -95.4)); f = f[np.argsort(-F[f[:, 0], f[:, 1]], kind='stable')]
    for u, v in f: chunk_(gx[u], gz[v], float(np.clip(.62 + 1.2 * F[u, v] + rg.uniform(0, .3), .5, 1.0)), np.zeros(3), -.30, 'ひれを覆う岩', .40)
    n = 26000; p = c[j[np.clip(np.searchsorted(cs, rg.random(n) * cs[-1]), 0, len(j) - 1)]]; hd = near(p[:, 0], p[:, 2], 'hard'); N = gnormal(p[:, 0], p[:, 2], 1.6).astype(float); nh = norm(N * [1, 0, 1] + [1e-6, 0, 0])
    for i in np.argsort(-(kk := np.clip(rg.lognormal(-.95, .42, n), .20, .80)), kind='stable'):
        k = kk[i]
        if len(done) and (np.linalg.norm(done[keep][:, :3] - p[i], axis=1) < .60 * done[keep][:, 3] + .38 * k).any(): continue
        chunk_(p[i, 0], p[i, 2], k, nh[i], -.05, '壁の塊', .55, .20)
    # ---- 緩い面：崩れ石・小岩の吹きだまりと、海草・珊瑚の株。砂も残す
    n = 9000; g_ = ~wall & (ny > np.cos(np.radians(49.))); jl, cl = jz[g_], np.cumsum(ar[g_] * ny[g_] * ss(.10, .30, steep(c[jz[g_], 0], c[jz[g_], 2]))); p = c[jl[np.clip(np.searchsorted(cl, rg.random(n) * cl[-1]), 0, len(jl) - 1)]]; w = fbm(p * [1, 0, 1], 1 / 2.8, 3, 8191).astype(float); k = np.clip(rg.lognormal(-1.45, .62, n), .08, .72); L = []; cnt = dict(石=0, 草=0, 株=0)
    for i in np.argsort(-k, kind='stable'):
        if rg.random() > ss(-.12, .22, w[i]) * .75 + .04: continue
        t = rg.random(); r = k[i] if t < .66 else .20
        if len(L) and (np.hypot(np.array(L)[:, 0] - p[i, 0], np.array(L)[:, 1] - p[i, 2]) < .9 * (np.array(L)[:, 2] + r)).any(): continue
        x, z = p[i, 0], p[i, 2]; L.append((x, z, r)); y = float(stick(x, z)); up = gnormal(p[i:i + 1, 0], p[i:i + 1, 2], .6)[0].astype(float)
        if t < .66: nm = f'転石{rg.integers(3)}' if k[i] < .42 or rg.random() < .5 else KN[int(rg.integers(2))]; b.put(nm, TRSn(np.array([[x, y - .06 * k[i], z]]), np.array([rg.uniform(0, 360)]), np.array([k[i]]), up[None])); cnt['石'] += 1
        elif t < .84: b.put(f'海草{rg.integers(4)}', TRSn(np.array([[x, y - .02, z]]), np.array([rg.uniform(0, 360)]), np.array([rg.uniform(.45, .95)]), norm(up * .4 + [0, 1, 0])[None])); cnt['草'] += 1
        else: cover(np.array([x, y, z]), up * .5 + [0, .7, 0], rg.uniform(.35, .8)); cnt['株'] += 1
    print('  崖の岩板', tot, '縁が出るので置かなかった板', lost, '緩い面', cnt, '壁', int(cs[-1]), 'm2'); s.save()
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
            M = np.asarray(M); p = M[:, :, 3].astype(float); w = zone(p[:, 0], p[:, 2]) * (gnormal(p[:, 0], p[:, 2], .7)[:, 1] < .70) > .5
            if k[0] == '卓': big = (zone(p[:, 0], p[:, 2]) > .5) & (np.linalg.norm(M[:, :, 1], axis=1) > .85); M = M[~big]; t = t[~big] if t is not None and np.ndim(t) == 2 and len(t) == len(big) else t; p, w = p[~big], w[~big]; L[j] = (M, t); thin += int(big.sum())      # 大きすぎる皿は岩を板のように横切る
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

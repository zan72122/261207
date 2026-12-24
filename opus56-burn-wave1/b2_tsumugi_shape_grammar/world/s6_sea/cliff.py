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
RES = .02
def parts_out(P, M, amin=.006):
    """岩板の、海底の面から 1.5cm 以上出ている部分を、ひと続きごとに測る → [(幅, 長さ, 厚み, 下のすき間, 面積)]。幅＝中に入る最大の円の直径、すき間＝下の縁のすぐ上での面からの出"""
    from scipy.ndimage import label, distance_transform_edt; from scipy.spatial import cKDTree; a, b = np.linalg.norm(M[:, 0]), np.linalg.norm(M[:, 1]); q = P[:, :2] * [a, b]; lo = q.min(0); n = np.ceil((q.max(0) - lo) / RES).astype(int) + 3; W = P @ M[:, :3].T + M[:, 3]; e = (W[:, 1] - stick(W[:, 0], W[:, 2])) * float(gnormal(M[None, 0, 3], M[None, 2, 3], .7)[0][1]); g = np.stack(np.meshgrid(np.arange(n[0]), np.arange(n[1]), indexing='ij'), -1).reshape(-1, 2) * RES + lo - RES; d, i = cKDTree(q).query(g); h = np.where(d < .05, e[i], -1.).reshape(n); L, k = label(h > .015, np.ones((3, 3))); r = []
    for j in range(1, k + 1):
        m = L == j; ar = m.sum() * RES ** 2
        if ar < amin: continue
        w = 2 * RES * distance_transform_edt(np.pad(m, 1)).max(); c = np.argwhere(m) * RES; c = c - c.mean(0); u = np.linalg.eigh(np.cov(c.T) + 1e-9 * np.eye(2))[1][:, -1]; ln = np.ptp(c @ u) + RES; low = m & ~np.roll(m, 1, 1); t = np.max([np.where(low, np.roll(h, -s, 1), -1.) for s in range(4)], 0)[low]; r.append((w, ln, float(h[m].max()), float(np.median(t)), ar))
    return r
def sliver(P, M):
    """細い切れ端が見える板か：出ている部分のどれか一つでも、幅 25cm 未満、または 長さ÷幅 が 3 を超えて下に 5cm 以上のすき間がある（何も出ていない板も含む）"""
    q = parts_out(P, M); return not q or any(w < .25 or (l > 3 * w and g > .05) for w, l, _, g, _ in q)
SPOT = np.array([[10.5, -16.6, -93.5, 2.3], [10.2, -14.6, -94.3, 2.1]])                    # 監査で「細い切れ端が突き出す」とされた一群（中心と半幅 m）。ここだけは切れ端になる板を出さない
def spot(p): return (np.abs(p[:, None] - SPOT[None, :, :3]) < SPOT[None, :, 3:]).all(2).any(1)
WALL = dict(sd=6162, x=(8.3, 13.7), z=(-99.3, -91.7), y0=-20.6, dip=50., x0=8.3, dx=1.62, tops=(-9.9, -12.4, -10.8), w=(.46, .86), lim=.26)       # 滝の左下の無地の壁
GATE = dict(sd=6262, x=(-20.2, -11.6), z=(12.4, 17.8), y0=-6.0, dip=27., x0=-20.0, dx=2.05, tops=(-.8, -1.1, -1.0, -1.4), w=(.62, .90), lim=.04)    # 回廊の入口の下（unfold.GATE がならした所）
def stacks(b, frac, VB, sd, x, z, y0, dip, x0, dx, tops, w, lim):
    """無地の壁に、丸みのある岩と棚を、下が太く上が細い群れに積み、裏を壁へ埋める。群れのあいだに崩れ石、岩の上に着生（位置は壁の面から面積に比例して引き、群れの形で残す）。建物の表は 50cm の升で橋脚や受け皿のまわりまで含むので、重なりは lim まで許し、gen.clear に消されないよう名前を「壁板塊」とする"""
    from world.s6_sea.rocks import COVER; r3 = np.random.default_rng(sd); G = len(tops); n = 15000; X, Z = r3.uniform(*x, n), r3.uniform(*z, n); N = gnormal(X, Z, .7).astype(float); H = stick(X, Z); p = np.stack([X, H, Z], 1); ok = (N[:, 1] < np.cos(np.radians(dip))) & (r3.random(n) < .30 / np.maximum(N[:, 1], .30)) & (H > y0); nh = norm(N * [1, 0, 1] + [1e-6, 0, 0])
    xc = x0 + (np.arange(G) + .58) * dx + r3.normal(0, .14, G); tp = np.array(tops) + r3.normal(0, .03, G) * abs(y0 - tops[0]); ln = r3.normal(0, .035, G); t = (H[:, None] - y0) / (tp - y0); w_ = w[0] + w[1] * np.clip(1 - t, 0, 1) ** .75 + .16 * fbm(p, 1 / 1.3, 3, sd + 1).astype(float)[:, None]; e = np.abs(X[:, None] - xc - ln * (H[:, None] - y0 - 5)) / w_ + 9. * (t > 1); q = e.argmin(1); e = e[np.arange(n), q]; t = t[np.arange(n), q]
    k = (.70 - .34 * t) * np.exp(r3.normal(0, .20, n)) * (1 - .30 * np.clip(e, 0, 1) ** 2); PL = [np.asarray(m, float) for i in range(4) for m, _ in b.buf.get(f'壁板{i}', [])]; PL = np.concatenate(PL) if PL else np.zeros((0, 3, 4)); pk = np.linalg.norm(PL[:, :, 2], axis=1); KB = ['転石0', '転石1', '転石2', '棚0', '棚1', '棚2', '角0', '角1']; L = np.zeros((0, 4)); cnt = dict(塊=0, 崩れ石=0, 着生=0); TOPS = {}; cp = np.array([q_[2] for q_ in COVER]) / sum(q_[2] for q_ in COVER)
    for nm in KB: d = load(b.parts[nm][0]['file']); a = (d['P'][:, 2] > -.35) & (d['P'][:, 1] > .2 * d['P'][:, 1].max()); u = np.abs(d['N'][:, 1]); TOPS[nm] = d['P'][a & (u > np.quantile(u[a], .7))].astype(float)
    j = np.flatnonzero(ok & (e < 1))
    for i in j[np.argsort(-k[j], kind='stable')]:
        c = p[i]; K = k[i]
        if len(L) and (np.linalg.norm(L[:, :3] - c, axis=1) < .56 * (L[:, 3] + K)).any(): continue
        if len(PL) and (np.linalg.norm(PL[:, :, 3] - c, axis=1) < .40 * (pk + K)).any(): continue
        nm = KB[int(r3.choice(8, p=[.18, .18, .18, .13, .11, .10, .06, .06]))]; hd_ = .92 * K; pr = np.clip(.92 * hd_, .30, .70); yw = np.degrees(np.arctan2(nh[i, 0], nh[i, 2])) + r3.normal(0, 24); m = TRS(c - N[i] * (hd_ - pr) - [0, .12 * K, 0], yw, np.array([r3.uniform(1.1, 1.4), r3.uniform(.85, 1.15), r3.uniform(.9, 1.1)]) * K * (1.12 if nm[0] == '棚' else 1.)); m[:, :3] = rot([nh[i, 2], 0, -nh[i, 0]], r3.normal(4, 6)) @ m[:, :3]
        if frac(m[None], VB[nm])[0] > lim: continue
        L = np.r_[L, [[*c, K]]]; a_, b_, c_ = tone_(c[None]); tc = np.clip(lch(np.clip(a_ + .02 + .04 * t[i], 0, .92), b_, c_) / lch(np.full(1, .82), np.full(1, .036), np.full(1, 40.)), .55, 1.25)[0]; al = '壁板塊' + nm; b.parts.setdefault(al, b.parts[nm]); b.put(al, m, (.62 * tc + .38 * tc.mean()) * np.exp(r3.normal(0, .07, 3))); cnt['塊'] += 1
        if K > .30 and r3.random() < .75:                                                   # 岩の上の着生
            for v in TOPS[nm][r3.integers(0, len(TOPS[nm]), int(r3.integers(2, 6)))]: y = r3.choice(len(COVER), p=cp); b.put(COVER[y][0], TRSn(xf(v[None], m) - [0, .015, 0], np.array([r3.uniform(0, 360)]), np.array([COVER[y][1] * r3.uniform(.28, .62)]), norm(nh[i] * .5 + [0, 1, 0])[None])); cnt['着生'] += 1
    j = np.flatnonzero(ok & (e > .75) & (e < 1.9)); F = np.zeros((0, 4))
    for i in j[r3.permutation(len(j))[:900]]:
        K = float(np.clip(r3.lognormal(-2.0, .40), .07, .28))
        if r3.random() > .55 * ss(1.9, .9, e[i]) or len(F) and (np.linalg.norm(F[:, :3] - p[i], axis=1) < .95 * (F[:, 3] + K)).any(): continue
        nm = f'転石{r3.integers(3)}'; m = TRS(p[i] - N[i] * .35 * K, r3.uniform(0, 360), np.array([1.2, .9, 1.]) * K)
        if frac(m[None], VB[nm])[0] > lim: continue
        F = np.r_[F, [[*p[i], K]]]; al = '壁板塊' + nm; b.parts.setdefault(al, b.parts[nm]); b.put(al, m, np.exp(r3.normal(0, .08, 3)) * .82); cnt['崩れ石'] += 1
    return cnt
def tone_(p):
    """岩板の色：その高さの地層の色。青緑は彩度を落とし、藤・桃砂・青灰へ寄せる"""
    a, b, h = band(layer(*p[:, [0, 2, 1]].T)); teal = ss(120, 150, h % 360) * ss(245, 215, h % 360); b = b * (1 - .42 * teal); r = np.radians(h); q = np.array(PAL)[np.minimum((hash1(np.floor(layer(*p[:, [0, 2, 1]].T) / .9) + np.floor(p[:, 0] / 2.3) * 7.1, 5) * 3).astype(int), 2)]; w = (.16 + .36 * teal)[:, None]; u = np.radians(q[:, 2]); A = np.stack([a, b * np.cos(r), b * np.sin(r)], 1) * (1 - w) + np.stack([q[:, 0], q[:, 1] * np.cos(u), q[:, 1] * np.sin(u)], 1) * w; return A[:, 0], np.maximum(np.hypot(A[:, 1], A[:, 2]), .014), np.degrees(np.arctan2(A[:, 2], A[:, 1]))
def build():
    from world.s6_sea.rocks import coral_parts, rock_parts, panel, COVER; from world.s6_sea.plants import plants; import numba as nb; from scipy.ndimage import uniform_filter
    nb.set_num_threads(1); s = Stage('cliff'); b = s.b; plants(b); coral_parts(b); rock_parts(b); rg = np.random.default_rng(8181); SEAT = []; cw = np.array([g[2] for g in COVER]); cw = cw / cw.sum()
    def cover(p, up, k, on=True): y = rg.choice(len(COVER), p=cw); t = TRSn(p[None] - [0, .01, 0], np.array([rg.uniform(0, 360)]), np.array([COVER[y][1] * k]), norm(up)[None]); on and b.put(COVER[y][0], t)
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
    FP = [load(f's6_rk_pa{i}')['P'].astype(float) for i in range(4)]; GONE = []      # 細い切れ端になる板：指摘の一群（SPOT）の中だけ外す。その外では板を残し、跡の岩を板と重なる所には置かない
    for (o, p, k, nh, q, M), sz in zip(PT, SZ):
        o = o[keep[at:at + len(o)]] if len(o) else o; at += len(PT[SZ.index(sz)][0]); tot[sz] = len(o)
        if not len(o): continue
        a_, b_, c_ = tone_(p[o]); T = np.clip(lch(np.clip(a_ + .04, 0, .93), b_, c_) / lch(np.full(len(o), .88), np.full(len(o), .032), np.full(len(o), 50.)), .4, 1.6) * np.exp(rg.normal(0, .05, (len(o), 3))) * 1.12
        for i in range(4):
            m = q[o] == i; sl_ = np.array([sliver(FP[i], M[w]) for w in o[m]], bool); good = ~(sl_ & spot(p[o[m]])); GONE += [(p[w], k[w], nh[w]) for w in o[m][sl_]]; b.put(f'壁板{i}', M[o[m][good]], T[m][good]) if good.any() else None
            for w, ok_ in zip(o[m], good):                                                                  # 段の上の崩れ石と小さな着生
                e = SEAT[i][rg.random(len(SEAT[i])) < (.24 if k[w] > .5 else .06)]; pp = xf(e, M[w]); st = rg.random(len(e)) < .72; sf = pp - nh[w] * .6; st &= pp[:, 1] - stick(sf[:, 0], sf[:, 2]) < .02; h = rg.integers(0, 3, len(e))
                for u in range(3): z_ = st & (h == u); b.put(f'転石{u}', TRSn(pp[z_] + [0, .01, 0], rg.uniform(0, 360, z_.sum()), np.clip(rg.lognormal(-1.95, .4, z_.sum()), .07, .3), np.tile([0., 1, 0], (z_.sum(), 1)))[:len(pp) * ok_]) if z_.any() else None
                for u in np.flatnonzero(~st): cover(pp[u], nh[w] * .5 + [0, 1, 0], rg.uniform(.28, .6), ok_)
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
    # ---- 外した板の跡：地層の色の角ばった岩・控え柱・小岩を、根元を壁へ埋めて寄せ合う（乱数は別の種。ほかの配置は動かない）
    r2 = np.random.default_rng(9191); D2 = np.zeros((0, 4)); KT = ['角0', '角1', '控0', '控1', '棚0', '棚1', '棚2', '転石0', '転石1', '転石2']; VT = [vs(b.parts[q][0]['file']) for q in KT]; n2 = 0; PL = np.concatenate([np.asarray(m, float) for i in range(4) for m, _ in b.buf[f'壁板{i}']]); pk = np.linalg.norm(PL[:, :, 2], axis=1)
    for p, k, nh in sorted(GONE, key=lambda g: (-g[1], g[0][0])):
        for _ in range(3 if k > .8 else 2 if k > .42 else 1):
            sd = np.array([nh[2], 0, -nh[0]]); x, z = (p + sd * r2.normal(0, .55 * k))[[0, 2]] + nh[[0, 2]] * r2.normal(0, .18 * k); y = float(stick(x, z)); K = float(np.clip(k * r2.uniform(.75, 1.45) if k < .8 else k * r2.uniform(.40, .62), .22, .95)); c0 = np.array([x, y, z])
            if len(D2) and (np.linalg.norm(D2[:, :3] - c0, axis=1) < .47 * (D2[:, 3] + K)).any(): continue
            i = int(r2.integers(7) if K > .30 else r2.integers(7, 10)); em = (.34, .34, .30, .30, .42, .42, .42, .50, .50, .50)[i]; yw = np.degrees(np.arctan2(nh[0], nh[2])) + r2.normal(0, 28); M = TRS(c0 - nh * em * K - [0, .10 * K, 0], yw, np.array([r2.uniform(.9, 1.35), r2.uniform(.75, 1.05), r2.uniform(.85, 1.15)]) * K); M[:, :3] = rot([nh[2], 0, -nh[0]], r2.normal(0, 7)) @ M[:, :3]
            if frac(M[None], VT[i])[0] > .16: continue
            D2 = np.r_[D2, [[*c0, K]]]; a_, b_, c_ = tone_(c0[None]); tc = np.clip(lch(np.clip(a_ - .03, 0, .90), b_, c_) / lch(np.full(1, .82), np.full(1, .036), np.full(1, 40.)), .50, 1.12)[0]; tn = (.62 * tc + .38 * tc.mean()) * np.exp(r2.normal(0, .06, 3))
            if spot(c0[None])[0] or (np.linalg.norm(PL[:, :, 3] - c0, axis=1) < .55 * (pk + K)).any(): continue
            b.put(KT[i], M, tn); n2 += 1
    # ---- 滝の一番上・大階段の右外の砂の斜面（unfold.top がならした所）：急な縁は埋めた岩で受け、砂の上は小石・小株・海草を群れにして、群れの間は砂紋を残す
    from world.s6_sea.unfold import TOP; n = 1500; a = r2.uniform(0, 2 * np.pi, n); ro = (TOP[2] + .6) * np.sqrt(r2.random(n)); X, Z = TOP[0] + np.cos(a) * ro, TOP[1] + np.sin(a) * ro; U = gnormal(X, Z, .5).astype(float); hs = stick(X, Z); g = np.hypot(stick(X + .25, Z) - stick(X - .25, Z), stick(X, Z + .25) - stick(X, Z - .25)) / .5; edge = ss(.75, 1.25, g); w = fbm(np.stack([X, 0 * X, Z], 1), 1 / 1.7, 3, 9192).astype(float); hd = near(X, Z, 'hard'); k = np.where(r2.random(n) < edge, np.clip(r2.lognormal(-.80, .35, n), .28, .85), np.clip(r2.lognormal(-1.85, .50, n), .07, .34)); L = []; ct = dict(岩=0, 小石=0, 株=0, 草=0)
    for i in np.argsort(-k, kind='stable'):
        big = k[i] > .26 and edge[i] > .3; t = r2.random(); rr = k[i] if big or t < .45 else .17
        if hd[i] < .45 + .6 * k[i] or not big and r2.random() > .85 * ss(-.02, .22, w[i]) + .05: continue
        if L and (np.hypot(np.array(L)[:, 0] - X[i], np.array(L)[:, 1] - Z[i]) < (.62 if big else .95) * (np.array(L)[:, 2] + rr)).any(): continue
        if big:
            nh = norm(U[i] * [1, 0, 1] + [1e-6, 0, 0]); j = int(r2.integers(10)); m = TRS([X[i] - nh[0] * .30 * k[i], hs[i] - .30 * k[i], Z[i] - nh[2] * .30 * k[i]], r2.uniform(0, 360), np.array([r2.uniform(.95, 1.35), r2.uniform(.75, 1.), r2.uniform(.9, 1.2)]) * k[i])
            if frac(m[None], VT[j])[0] > .10: continue
            a_, b_, c_ = tone_(np.array([[X[i], hs[i], Z[i]]])); tc = np.clip(lch(np.clip(a_, 0, .92), b_, c_) / lch(np.full(1, .82), np.full(1, .036), np.full(1, 40.)), .55, 1.2)[0]; b.put(KT[j], m, (.5 * tc + .5 * tc.mean()) * np.exp(r2.normal(0, .05, 3))); ct['岩'] += 1
        elif t < .45: b.put(f'転石{r2.integers(3)}', TRSn(np.array([[X[i], hs[i] - .10 * k[i], Z[i]]]), np.array([r2.uniform(0, 360)]), np.array([k[i]]), U[i][None])); ct['小石'] += 1
        elif t < .70: q = ['枝0', '枝1', '枝2', '卓0', '脳0', '脳1', '管1', '羽藻0', 'あおさ1'][int(r2.integers(9))]; b.put(q, TRSn(np.array([[X[i], hs[i] - .02, Z[i]]]), np.array([r2.uniform(0, 360)]), np.array([r2.uniform(.30, .60)]), norm(U[i] + [0, .8, 0])[None])); ct['株'] += 1
        else: b.put(f'海草{r2.integers(4)}', TRSn(np.array([[X[i], hs[i] - .02, Z[i]]]), np.array([r2.uniform(0, 360)]), np.array([r2.uniform(.40, .75)]), norm(U[i] * .4 + [0, 1, 0])[None])); ct['草'] += 1
        L.append((X[i], Z[i], rr))
    tot['滝の一番上'] = ct
    for nm, g in (('左下の群れ', WALL), ('入口の下の群れ', GATE)): tot[nm] = stacks(b, frac, dict(zip(KT, VT)), **g)
    left = [m for i in range(4) for q, _ in b.buf.get(f'壁板{i}', []) for m in np.asarray(q, float) if spot(m[None, :, 3])[0] and sliver(FP[i], m)]; tot['残した板'] = sum(len(q) for i in range(4) for q, _ in b.buf.get(f'壁板{i}', [])); tot['一群の中の細い切れ端'] = len(left); tot['跡の岩'] = n2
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

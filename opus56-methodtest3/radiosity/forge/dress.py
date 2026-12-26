"""白い絹のドレス：胴着は体の場から採寸した曲面、スカートと袖は布の力学、金の刺繍は一枚ずつの葉、緋色の帯と結び目。
白い襞に赤い布と薔薇を寄せてあるのは、色移りがいちばんよく見える仕掛けのため。"""
from human import *
from body import ORIGIN, RB, YAW, tw, tb
from scipy.ndimage import gaussian_filter, gaussian_filter1d as gf, maximum_filter, map_coordinates as mc
SILKW = lch(.935, .010, 78); LINING = lch(.915, .012, 70); CRIM = lch(.415, .160, 20); CRIM_T = np.array(lch(.40, .15, 24)) * .4; GOLDC = lch(.80, .095, 84); PEARL = lch(.90, .016, 60)
HEM = 5.9; YW = 1.072   # 腰の高さ
wd = lambda a: (np.degrees(a) + 180) % 360 - 180
def torso():
    B = np.load(CACHE + '/posed.npz'); I = B['I'][(B['arm'][B['I']] < .30).all(1)]; u, inv = np.unique(I, return_inverse=True); return bake(B['v'][u], inv.reshape(I.shape), ORIGIN + [-.45, .0, -.45], ORIGIN + [.45, 1.42, .45], .006)
def whole(): B = np.load(CACHE + '/posed.npz'); return bake(B['v'], B['I'], ORIGIN + [-.62, .0, -.62], ORIGIN + [.72, 1.72, .72], .006)
cen = lambda y: np.stack([-.004 - .02 * np.clip(y - YW, 0, .3), y, .028 + 0 * y - .02 * ss(1.05, .95, y)], -1)
def top(t): a = abs(wd(t)); return np.interp(a, [0, 5, 14, 28, 44, 62, 84, 108, 135, 180], [1.200, 1.206, 1.226, 1.240, 1.243, 1.236, 1.222, 1.206, 1.192, 1.186])
def bot(t): a = abs(wd(t)); return np.interp(a, [0, 14, 45, 90, 180], [1.030, 1.040, 1.058, 1.062, 1.060])
class Bodice:
    def __init__(s, f, off=.0035, nu=360, ny=110):
        s.th = np.arange(nu) * 2 * np.pi / nu; s.y = np.linspace(.96, 1.30, ny); r = np.arange(.03, .20, .0015); c = cen(s.y); d = np.stack([np.sin(s.th), 0 * s.th, np.cos(s.th)], 1); p = c[None, :, None] + d[:, None, None] * r[None, None, :, None]; q = dist(f, tw(p.reshape(-1, 3)).reshape(p.shape)); hit = q > off; k = np.argmax(hit, 2); R = np.where(hit.any(2), r[k], .2)
        a = abs(wd(s.th)); cap = np.interp(a, [0, 40, 62, 82, 100, 125, 180], [.2, .18, .155, .135, .130, .135, .2]); R = np.minimum(R, cap[:, None]); R = maximum_filter(R, (9, 5), mode=('wrap', 'nearest')); R = gaussian_filter(R, (6, 4), mode=('wrap', 'nearest')); s.R = R - .0008
    def r(s, t, y): t = np.asarray(t) % (2 * np.pi); return mc(np.concatenate([s.R, s.R[:1]]), [t / (2 * np.pi) * len(s.th), np.clip((np.asarray(y) - s.y[0]) / (s.y[-1] - s.y[0]), 0, 1) * (len(s.y) - 1)], order=1, mode='nearest')
    def __call__(s, t, y, lift=0.): t, y, lift = np.broadcast_arrays(np.asarray(t, float), np.asarray(y, float), np.asarray(lift, float)); r = s.r(t.ravel(), y.ravel()).reshape(t.shape) + lift; return tw((cen(y) + np.stack([np.sin(t) * r, 0 * r, np.cos(t) * r], -1)).reshape(-1, 3)).reshape(t.shape + (3,))
def closed(P, out=None, **k):
    """周方向に閉じた格子面。法線は継ぎ目をまたいで求める"""
    du = np.roll(P, -1, 0) - np.roll(P, 1, 0); dv = np.gradient(P, axis=1); N = norm(np.cross(du, dv)); c = P.mean(0, keepdims=True)
    if out is None: out = ((P - c) * N).sum() > 0
    N = N if out else -N; return Grid(np.concatenate([P, P[:1]]), N=np.concatenate([N, N[:1]]), **k)
def drape():
    """スカート：腰で寄せた布を、ペチコートと床の上に落とす。後ろは長く引いて、日の当たる床へ回す"""
    p = CACHE + '/skirt.npz'; f = torso(); bd = Bodice(f); hs = lambda y: np.interp(YW - y, [0, .05, .14, .30, .55, .85, 1.08], [.100, .150, .215, .290, .375, .440, .470])
    lo = ORIGIN + [-.75, -.03, -.75]; hh = .011; n = np.ceil((np.array([1.5, 1.24, 1.5])) / hh).astype(int); Q = np.stack(np.meshgrid(*[lo[k] + np.arange(n[k]) * hh for k in range(3)], indexing='ij'), -1).reshape(-1, 3); b = tb(Q); t = np.clip((YW - b[:, 1]) / YW, 0, 1); cz = .028 - .10 * t ** 1.3; rho = np.hypot(b[:, 0], b[:, 2] - cz); d = (rho - hs(b[:, 1])) * .9; d = np.where(b[:, 1] > YW, np.maximum(d, (b[:, 1] - YW) * 2), d); s_ = dist(f, Q); s_ = np.where(b[:, 1] > 1.40, 1, s_); pf = dict(o=lo, h=hh, g=np.minimum(d, s_).reshape(n))
    nu, nv = 420, 110; th = np.arange(nu) * 2 * np.pi / nu; rg = np.random.default_rng(5); T = np.array([-1.0, 0, .02]) @ RB; T = norm(T); a_t = np.arctan2(T[0], T[2]); da = np.radians(abs(wd(th - (a_t * .62 + np.radians(-180) * .38)))); L0 = 1.150; Lt = L0 + 1.02 * np.exp(-(da / .80) ** 2.4); w = tb(bd(th, YW + 0 * th, .001)); cw = np.linalg.norm(np.roll(w, -1, 0) - w, axis=1).sum()
    s = np.linspace(0, 1, nv); al = Lt[:, None] * s[None]; yy = np.linspace(YW, .0, 200); rr = hs(yy); arc = np.concatenate([[0], np.cumsum(np.hypot(np.diff(yy), np.diff(rr)))]); y = np.interp(al, arc, yy); r = np.interp(al, arc, rr); ex = np.maximum(al - arc[-1], 0); dr = np.stack([np.sin(th), 0 * th, np.cos(th)], 1); m = (.75 * np.exp(-(da / 1.0) ** 2))[:, None]; e = norm(dr * (1 - m) + T * m); ph = np.cumsum(rg.uniform(.6, 1.4, nu)); ph = gf(ph, 8, mode='nearest') / ph[-1] * 2 * np.pi * 18; rip = np.sin(ph)[:, None] * (.005 + .055 * np.clip(al / L0, 0, 1.3) ** 1.2)
    t = (YW - y) / YW; X = np.stack([0 * y, y, .028 - .10 * t ** 1.3], -1) + dr[:, None] * (r + rip)[..., None] + e[:, None] * ex[..., None]; X[:, 0] = w; X[..., 1] = np.maximum(X[..., 1], .008 + .02 * (np.sin(ph)[:, None] * .5 + .5) * (ex > 0)); C = cw * 2.05 + (HEM - cw * 2.05) * np.clip(al / L0, 0, 2.2) ** .92; Lu = C / nu; Lv = np.broadcast_to((Lt / (nv - 1))[:, None], (nu, nv)).copy(); W_ = np.ones((nu, nv)); W_[:, 0] = 0
    print('スカート 腰', round(cw, 3), '裾', round(Lu[:, -1].sum(), 2)); X = sim(tw(X.reshape(-1, 3)), W_.ravel(), nu, nv, (Lu.copy(), Lv, np.hypot(Lu, Lv)), pf, T=2.2, sub=8, bend=2.2e-6, thick=.006, selfr=.011, damp=.02)
    X, n2, m2 = upsample(X, nu, nv, 1.5, 1.5); L2 = np.interp(np.arange(n2) / n2 * nu, np.arange(nu + 1), np.append(Lt, Lt[0])); al = L2[:, None] * np.linspace(0, 1, m2)[None]; C = cw * 2.05 + (HEM - cw * 2.05) * np.clip(al / L0, 0, 2.2) ** .92; Lu = C / n2; Lv = np.broadcast_to((L2 / (m2 - 1))[:, None], (n2, m2)).copy(); W_ = np.ones((n2, m2)); W_[:, 0] = 0
    X = sim(X, W_.ravel(), n2, m2, (Lu, Lv, np.hypot(Lu, Lv)), pf, T=.5, sub=12, bend=9e-7, thick=.005, selfr=.007, damp=.03); np.savez(p, X=X.reshape(n2, m2, 3), Lt=L2, C=C, pf_o=pf['o'], pf_h=pf['h'], pf_g=pf['g'].astype('f4'))
def sleeves():
    """袖：二の腕の上下を絞った薄絹を、内から軽く膨らませて落ち着かせる"""
    f = whole(); B = np.load(CACHE + '/posed.npz'); out = {}
    for sd in 'LR':
        a, b = B['J_upperarm01_' + sd][0], B['J_lowerarm01_' + sd][0]; ax = norm(b - a); up = norm(np.array([0, 1., 0]) - ax * ax[1]) if abs(ax[1]) < .9 else norm(np.cross(ax, [0, 0, 1.])); w = np.cross(ax, up); nu, nv = 220, 60; t0, t1 = .20, .60; Ln = np.linalg.norm(b - a) * (t1 - t0); th = np.arange(nu) * 2 * np.pi / nu; v = np.linspace(0, 1, nv); r = np.arange(.015, .09, .001); d = np.cos(th)[:, None] * up + np.sin(th)[:, None] * w; e = []
        for t in (t0, t1): q = dist(f, (a + (b - a) * t) + d[:, None] * r[None, :, None]); k = np.argmax(q > .003, 1); rr = np.where((q > .003).any(1), r[k], .05); e.append(gf(np.minimum(rr, .056), 8, mode='wrap'))
        T, V = np.meshgrid(th, v, indexing='ij'); R = e[0][:, None] * (1 - V) + e[1][:, None] * V + .034 * np.sin(np.pi * V) ** .7 + .0018 * np.sin(T * 29) * np.sin(np.pi * V) + .0012 * np.sin(T * 17 + 1); X = a + (b - a) * (t0 + (t1 - t0) * V)[..., None] + d[:, None] * R[..., None]; per = np.pi * (e[0].mean() + e[1].mean()) * 2.4; Lt = Ln * 1.9; Lu = np.full((nu, nv), per / nu); Lv = np.full((nu, nv), Lt / (nv - 1)); W_ = np.ones((nu, nv)); W_[:, 0] = W_[:, -1] = 0
        X = sim(X.reshape(-1, 3), W_.ravel(), nu, nv, (Lu, Lv, np.hypot(Lu, Lv)), f, T=1.2, sub=12, g=3.5, pressure=7., bend=6e-7, thick=.004, damp=.05, floor=-1); out[sd] = X.reshape(nu, nv, 3)
    np.savez(CACHE + '/sleeves.npz', **out)
class Sheet:
    """計算し終えた布を (周の割合 a, 丈の割合 b, 浮き) で引ける面にする"""
    def __init__(s, X, sm=0, env=0):
        s.X = np.asarray(X, float)
        if env:  # 襞の山をなぞる外包み（帯の端が襞の谷に落ち込まないように）
            c = s.X.mean(0, keepdims=True); d = s.X - c; q = np.hypot(d[..., 0], d[..., 2]); q2 = gaussian_filter(maximum_filter(q, (env, 3), mode=('wrap', 'nearest')), (env * .6, 2), mode=('wrap', 'nearest')); s.X = np.stack([c[..., 0] + d[..., 0] / q * q2, gf(s.X[..., 1], env * .6, axis=0, mode='wrap'), c[..., 2] + d[..., 2] / q * q2], -1)
        if sm: s.X = gf(gf(s.X, sm, axis=0, mode='wrap'), sm, axis=1, mode='nearest')
        N = norm(np.cross(np.roll(s.X, -1, 0) - np.roll(s.X, 1, 0), np.gradient(s.X, axis=1))); s.N = N if ((s.X - s.X.mean(0, keepdims=True)) * N)[:, :s.X.shape[1] // 2].sum() > 0 else -N; s.nu, s.nv = X.shape[:2]
    def __call__(s, a, b, lift=0.):
        a, b, lift = np.broadcast_arrays(np.asarray(a, float), np.asarray(b, float), np.asarray(lift, float)); q = [(a.ravel() % 1) * s.nu + 1, np.clip(b.ravel(), 0, 1) * (s.nv - 1)]; g = lambda A: np.stack([mc(np.concatenate([A[-1:], A, A[:2]])[..., k], q, order=1, mode='nearest') for k in range(3)], -1); return (g(s.X) + norm(g(s.N)) * lift.ravel()[:, None]).reshape(a.shape + (3,))
class Vine:
    """刺繍の図案：平面（m）に茎・葉・花・真珠を置き、写像 F(x, y, 浮き) で布の上へ移す"""
    def __init__(s, seed=1): s.st, s.lf, s.pl = [], [], []; s.rg = np.random.default_rng(seed)
    def stem(s, P, r=.0007): s.st.append((spline(P, max(8, int(np.linalg.norm(np.diff(P, axis=0), axis=1).sum() / .006))), r))
    def leaf(s, c, a, L, W): s.lf.append((c[0], c[1], a, L, W))
    def flower(s, c, R, n=6, a0=0.):
        for k in range(n): a = a0 + 2 * np.pi * k / n; s.leaf(np.asarray(c) + .18 * R * np.array([np.cos(a), np.sin(a)]), a, R * .82, R * .40)
        s.pl.append((c[0], c[1], R * .20))
    def spray(s, p, ang, L, depth=1, curl=1., r=.0008):
        n = 22; k = np.linspace(0, 1, n); th = ang + np.concatenate([[0], np.cumsum(curl * (.6 + 3.4 * k[:-1] ** 2.2))]) * 1.6 / n; P = np.asarray(p, float) + np.concatenate([[[0, 0]], np.cumsum(np.stack([np.cos(th), np.sin(th)], 1)[:-1] * L / n, 0)]); s.stem(P, r)
        for i in range(3, n - 2, 3): sg = 1 if (i // 3) % 2 else -1; s.leaf(P[i], th[i] + sg * .80, L * .150 * (1.15 - .55 * k[i]), L * .046 * (1.15 - .4 * k[i]))
        s.flower(P[-1], L * .115, 6, ang)
        if depth:
            for f, sg in ((.32, -1), (.60, 1)): i = int(f * n); s.spray(P[i], th[i] + sg * .95, L * .50, depth - 1, curl * sg * .9, r * .8)
    def put(s, S, name, F, col=GOLDC, mat='gold', h=.05):
        T = []
        for P, r in s.st: T.append(tube(F(P[:, 0], P[:, 1], r * .6), r, 4))
        if T: V, N, I, _ = cat(T); S.mesh(name + '_st', (V, N, I), col, mat, h=h, cast=0)
        q = np.array(s.lf); e = 1e-3; c = F(q[:, 0], q[:, 1], .0003); ca, sa = np.cos(q[:, 2]), np.sin(q[:, 2]); u = F(q[:, 0] + ca * e, q[:, 1] + sa * e, .0003) - c; v = F(q[:, 0] - sa * e, q[:, 1] + ca * e, .0003) - c; ku = np.clip(np.linalg.norm(u, axis=1) / e, .5, 1.4); n = norm(np.cross(u, v)); n2 = F(q[:, 0], q[:, 1], .0013) - c; n = np.where(((n * n2).sum(1) < 0)[:, None], -n, n); u = norm(u); v = np.cross(n, u); M = np.zeros((len(q), 4, 4)); M[:, :3, 0] = u * (q[:, 3] * ku)[:, None]; M[:, :3, 1] = n * (q[:, 4] * .55 + .0006)[:, None]; M[:, :3, 2] = -v * q[:, 4:5]; M[:, :3, 3] = c; M[:, 3, 3] = 1
        a = np.linspace(0, 1, 6); b = np.linspace(-1, 1, 5); A, Bb = np.meshgrid(a, b, indexing='ij'); w = np.sin(np.pi * A ** .72) ** .85 * .98 + .02 * (1 - A); P = np.stack([A, np.sqrt(np.clip(1 - Bb ** 2, 0, 1)) * w * (1 - .35 * np.exp(-(Bb / .18) ** 2)), Bb * w], -1); L = merge([Grid(P, toward=[0, 1, 0])])[:3]; S.mesh(name + '_lf', L, col, mat, h=h, cast=0, inst=M)
        if s.pl: q = np.array(s.pl); pearls(S, name + '_pl', F(q[:, 0], q[:, 1], q[:, 2] * .6), q[:, 2])
        return len(s.lf)
def ball(n=6, m=9): u, v = np.meshgrid(np.linspace(0, np.pi, n), np.linspace(0, 2 * np.pi, m), indexing='ij'); return merge([Grid(np.stack([np.sin(u) * np.cos(v), np.cos(u), np.sin(u) * np.sin(v)], -1), away=[0, 0, 0])])[:3]
def pearls(S, name, P, r, col=PEARL, mat='pearl'): r = np.broadcast_to(np.asarray(r, float), (len(P),)); M = np.zeros((len(P), 4, 4)); M[:, 0, 0] = M[:, 1, 1] = M[:, 2, 2] = r; M[:, :3, 3] = P; M[:, 3, 3] = 1; S.mesh(name, ball(), col, mat, h=.05, cast=0, inst=M)
def along(F, x0, x1, step): n = max(2, int(abs(x1 - x0) / step)); return np.linspace(x0, x1, n)
def build(S):
    f = torso(); bd = Bodice(f); K = np.load(CACHE + '/skirt.npz'); X = gf(gf(K['X'], .8, axis=0, mode='wrap'), .8, axis=1, mode='nearest'); X[..., 1] = np.maximum(X[..., 1], .004); sk = Sheet(X); nu, nv = X.shape[:2]; Lt, C = K['Lt'], K['C']
    S.lm if 0 else S.mesh('skirt', merge([closed(X, None)])[:3], SILKW, 'satin', h=.045, two=1, tau=np.array(lch(.90, .02, 74)) * .10)
    # ---- 胴着：縫い目（プリンセスライン）の溝と、張りのある面
    th = np.linspace(0, 2 * np.pi, 321)[:-1]; v = np.linspace(0, 1, 40); Tt, Vv = np.meshgrid(th, v, indexing='ij'); y = bot(Tt) + (top(Tt) - bot(Tt)) * Vv; a = wd(Tt); seam = sum(np.exp(-((np.abs(a) - s0 * (1 + .25 * (Vv - .5) * (1 if s0 < 40 else .3))) / 1.3) ** 2) for s0 in (21, 58, 96, 137)); P = bd(Tt, y, .0030 - .0011 * seam); e1 = bd(th, top(th), .0004); e2 = bd(th, top(th) - .014, -.0025); P = np.concatenate([P, e1[:, None], e2[:, None]], 1); S.mesh('bodice', merge([closed(P, True)])[:3], SILKW, 'satin', h=.03)
    # ---- 襟ぐりに沿って折り重ねた絹
    v = np.linspace(0, 1, 30); Tt, Vv = np.meshgrid(th, v, indexing='ij'); a = abs(wd(Tt)); wv = .040 + .010 * np.cos(np.radians(a)); y = top(Tt) + .005 - wv * (1 - Vv) + .004 * np.sin(Tt * 3); wob = .16 * np.sin(Tt * 5 + 1) + .10 * np.sin(Tt * 11); ph = (Vv + .06 * wob) * 3.2; fold = np.abs(np.sin(np.pi * ph)) ** .75 * (.0062 + .0016 * np.sin(Tt * 7 + Vv * 3)); lift = .0036 + fold * np.sin(np.pi * np.clip(Vv, 0, 1)) ** .35 + .0035 * np.sin(np.pi * Vv); P = bd(Tt, y, lift); P[:, 0] = bd(th, y[:, 0], .0024); P = np.concatenate([P, bd(th, y[:, -1] - .001, .0008)[:, None], bd(th, y[:, -1] - .016, -.002)[:, None]], 1); S.mesh('drape', merge([closed(P, True)])[:3], SILKW, 'satin', h=.02)
    # ---- 緋色の帯と、右腰の薔薇の結び目、二本の垂れ
    v = np.linspace(0, 1, 22); Tt, Vv = np.meshgrid(th, v, indexing='ij'); y = bot(Tt) - .016 + .050 * Vv; fold = np.abs(np.sin(np.pi * (Vv * 4 + .12 * np.sin(Tt * 4) + .05 * np.sin(Tt * 9)))) ** .8 * .0030; P = bd(Tt, y, .0065 + fold + .0030 * np.sin(np.pi * Vv)); P[:, 0] = bd(th, y[:, 0], .002); P[:, -1] = bd(th, y[:, -1], .0028); S.mesh('sash', merge([closed(P, True)])[:3], CRIM, 'velvet', h=.02)
    es = Sheet(X[:, :int(nv * .75)], sm=5, env=21); fr = .75; aS = (-46 % 360) / 360; tails = []
    for (da, ln, wdt, sd) in ((-.030, .66, .058, 1), (.026, .52, .052, 2)):
        g = np.random.default_rng(sd); s_ = np.linspace(0, 1, 72); w = np.linspace(-1, 1, 11); Ss, Ww = np.meshgrid(s_, w, indexing='ij'); Lm = Lt.min(); b = .012 + Ss * ln / Lm; per = np.interp(b, np.linspace(0, 1, nv), C[int(aS * nu)]) * .62; A = aS + da * (.25 + 1.0 * Ss) + .010 * np.sin(Ss * 5.0 + sd) + Ww * (wdt / 2 * (.55 + .45 * ss(0, .16, Ss))) / per; b2 = b + (.030 * np.abs(Ww) - .015) * ss(.985, 1., Ss) / Lm; wave = .0085 * np.sin(Ww * 2.2 + Ss * 9 + sd) * ss(.02, .2, Ss) + .010 * np.sin(Ss * 13 + sd) * ss(.1, .5, Ss) + .003 * np.cos(Ww * np.pi * 1.5) * (1 - ss(0, .3, Ss)); tails.append(Grid(es(A, b2 / fr, .013 + .012 * (sd - 1) + wave)))
    S.mesh('tails', merge(tails)[:3], CRIM, 'velvet', h=.025, two=1, tau=CRIM_T)
    from props import rose, basis; c = tw(cen(YW)); p0 = bd(aS * 2 * np.pi, YW - .012, .004); n0 = norm((p0 - tw(cen(YW - .012))) * [1, 0, 1] + [0, .012, 0]); bow = []
    for k in range(5):   # 絹の花結び
        t = np.linspace(0, 1, 26); an = k * 72 + 18; w = np.linspace(-1, 1, 9); Tq, Wq = np.meshgrid(t, w, indexing='ij'); Lr = .050; X_ = np.stack([Lr * np.sin(np.pi * Tq) ** .8, .012 + .020 * np.sin(2 * np.pi * Tq) + .010 * np.sin(np.pi * Tq), Wq * .015 * (.35 + .65 * np.sin(np.pi * Tq)) + 0 * Tq], -1); X_ = X_ + np.stack([0 * Tq, .0025 * np.sin(Wq * 5 + k), 0 * Tq], -1); R = basis(n0, spin=an); bow.append(Grid(p0 + X_ @ R.T))
    S.mesh('bow', merge(bow)[:3], CRIM, 'velvet', h=.02, two=1, tau=CRIM_T)
    # ---- 袖
    sl = np.load(CACHE + '/sleeves.npz'); SL = [gf(gf(sl[k], .7, axis=0, mode='wrap'), .7, axis=1, mode='nearest') for k in 'LR']; S.mesh('sleeve', merge([closed(q, None) for q in SL])[:3], lch(.94, .012, 74), 'satin', h=.02, two=1, tau=np.array(lch(.93, .02, 70)) * .34)
    # ---- 縁の金糸と真珠
    def ring(F, r, tw_=70, n=900): t = np.linspace(0, 2 * np.pi, n); C_ = F(t); return [tube(C_ + .0011 * r / .001 * np.stack([0 * t, np.sin(t * tw_ + p), 0 * t], -1), r, 5, cap=False) for p in (0, np.pi)]
    tr = ring(lambda t: bd(t, top(t) + .0065, .0052), .0011) + ring(lambda t: bd(t, bot(t) + .0355, .0078), .0010) + ring(lambda t: bd(t, bot(t) - .0165, .0078), .0010); hem = np.concatenate([X[:, -1], X[:1, -1]]); hN = np.concatenate([sk.N[:, -3], sk.N[:1, -3]]); tr += [tube(hem + hN * .003 + [0, .003, 0], .0032, 6, cap=False)]; 
    for q in SL:
        for j, k in ((1, 0), (-2, -1)): cc = np.concatenate([q[:, j], q[:1, j]]); m0 = q[:, j].mean(0); cc = cc + norm(cc - m0) * .0012; tr.append(tube(cc, .0024, 6, cap=False))
    V, N, I, _ = cat(tr); S.mesh('piping', (V, N, I), GOLDC, 'gold', h=.04, cast=0)
    t = np.linspace(0, 2 * np.pi, 150)[:-1]; pearls(S, 'neckpearl', bd(t, top(t) + .0098, .0050), .0021)
    # ---- 刺繍：胴着の正面と、裾の帯
    V1 = Vine(3); Fb = lambda x, y, l: bd(np.asarray(x) / .125 + .0, y, np.asarray(l) + .0032)
    for sg in (1, -1):
        V1.spray([sg * .004, 1.082], np.pi / 2 - sg * .42, .100, 1, sg * .85, .0007); V1.spray([sg * .010, 1.080], np.pi / 2 - sg * 1.05, .075, 1, sg * .75, .0006); V1.spray([sg * .055, 1.084], np.pi / 2 - sg * .55, .070, 1, sg * .9, .0006)
    V1.stem(np.array([[0, 1.078], [0, 1.12], [0, 1.168]])); [V1.leaf([0, 1.092 + .017 * k], np.pi / 2 + sg * .7, .017, .0052) for k in range(5) for sg in (1, -1)]; V1.flower([0, 1.176], .012, 8); n1 = V1.put(S, 'emb', Fb)
    Cm = float(np.median(C[:, int(nv * .9)])) * .80; per = .235; m = int(round(Cm * nu * 0 + np.linalg.norm(np.diff(np.concatenate([X[:, int(nv * .88)], X[:1, int(nv * .88)]]), axis=0), axis=1).sum() / per)); arc = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(np.concatenate([X[:, int(nv * .88)], X[:1, int(nv * .88)]]), axis=0), axis=1))]); tot = arc[-1]; per = tot / m; Lb = lambda a: np.interp((a % 1) * nu, np.arange(nu + 1), np.append(Lt, Lt[0]))
    def Fs(x, y, l): a = np.interp(np.asarray(x) % tot, arc, np.arange(nu + 1) / nu); return sk(a, 1 - np.asarray(y) / Lb(a), l)
    V2 = Vine(5)
    for k in range(m): x0 = k * per; V2.spray([x0, .030], .62, per * .92, 1, .80, .0011); V2.spray([x0 + per * .5, .034], np.pi - .62, per * .60, 1, -.9, .0009); V2.leaf([x0, .04], np.pi / 2, .05, .011); V2.leaf([x0, .045], np.pi / 2 + .5, .040, .009); V2.leaf([x0, .045], np.pi / 2 - .5, .040, .009); V2.flower([x0, .036], .017, 8)
    xs = np.linspace(0, tot, int(tot / .05)); V2.stem(np.stack([xs, .020 + 0 * xs], 1), .0012); V2.pl += [(x, .0265, .0022) for x in np.arange(0, tot, .016)]; n2 = V2.put(S, 'hememb', Fs, h=.06); print('刺繍の葉', n1, n2, 'スカート', X.shape)
    # ---- 隠れる肌を省く
    B = np.load(CACHE + '/body.npz'); PB = np.load(CACHE + '/posed.npz'); from scipy.spatial import cKDTree as KD; arm = PB['arm'][KD(PB['v']).query(B['P'])[1]]; b = tb(B['P']); c = cen(b[:, 1]); t = np.arctan2(b[:, 0] - c[:, 0], b[:, 2] - c[:, 2]); hide = (arm < .35) & (b[:, 1] < top(t) - .022); return ~hide
if __name__ == '__main__':
    if sys.argv[1:] == ['drape']: drape(); sleeves()

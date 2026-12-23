"""ドレス：胴着は体の場から採寸した曲面、スカートと薄絹は布の力学。チュールは本物の網の糸、刺繍は一針ずつの糸。"""
from kit import *
import field, cloth, stance, sys
from field import samp
RB = rot([0, 1, 0], stance.YAW)
def tw(p): return np.asarray(p) @ RB.T + stance.ORIGIN      # 体座標→世界
def tb(p): return (np.asarray(p) - stance.ORIGIN) @ RB
def cen(y): t = np.clip((np.asarray(y) - .88) / .33, 0, 1); return np.stack([.004 * np.sin(t * 3), np.asarray(y) * 1.0, .003 + .040 * t], -1)
def wrapdeg(a): return (np.degrees(a) + 180) % 360 - 180
def top(th):  # 襟ぐり：ハート形。th=0 が正面、度
    a = np.abs(wrapdeg(th)); return np.interp(a, [0, 6, 16, 30, 46, 64, 84, 104, 130, 180], [1.196, 1.208, 1.232, 1.246, 1.243, 1.226, 1.204, 1.186, 1.168, 1.160])
def bot(th):  # 腰の線：前がV字に下がるバスク
    a = np.abs(wrapdeg(th)); return np.interp(a, [0, 12, 40, 90, 180], [.972, .990, 1.020, 1.034, 1.030])
def bodyfield():
    B = np.load(os.path.join(CACHE, 'posed.npz')); return field.bake(B['v'], B['I'], stance.ORIGIN + [-.45, .0, -.42], stance.ORIGIN + [.45, 1.40, .45], .006)
def bodice(f, nu=1440, nv=420, off=.0032):
    from scipy.ndimage import gaussian_filter, maximum_filter
    th = np.arange(nu) * 2 * np.pi / nu; v = np.linspace(0, 1, nv); T, V = np.meshgrid(th, v, indexing='ij'); y0, y1 = bot(th)[:, None], top(th)[:, None]; YY = np.linspace(.94, 1.27, 170); d = np.stack([np.sin(th[::4]), np.cos(th[::4])], 1); R = np.zeros((len(d), len(YY)))
    r = np.arange(.03, .20, .0015)
    for i, (sx, cz) in enumerate(d):
        c = cen(YY); p = c[:, None] + np.stack([sx * r, 0 * r, cz * r], -1)[None]; w = tw(p); s = np.array([[samp(f['g'], f['o'], f['h'], *q) for q in row] for row in w]) if False else _batch(f, w.reshape(-1, 3)).reshape(len(YY), -1); k = np.argmax(s > off, 1); cap = np.interp(abs(wrapdeg(np.arctan2(sx, cz))), [0, 45, 70, 90, 110, 140, 180], [.2, .185, .158, .137, .134, .135, .2]); R[i] = np.minimum(np.where((s > off).any(1), r[np.maximum(k, 1)] - (s[np.arange(len(YY)), np.maximum(k, 1)] - off) * .9, .2), cap)
    pad = 60; Q = np.concatenate([R[-pad:], R, R[:pad]]); Q = gaussian_filter(maximum_filter(Q, (9, 5)), (7, 6)); Q = np.maximum(gaussian_filter(maximum_filter(Q, (31, 3)), (11, 7)) - .002, Q); Q = gaussian_filter(Q, (6, 6))[pad:-pad]
    from scipy.interpolate import RegularGridInterpolator as RG
    g = RG((np.append(th[::4], 2 * np.pi), YY), np.concatenate([Q, Q[:1]]), method='linear')
    def surf(T, V, lift=0.0):
        T = np.asarray(T) % (2 * np.pi); y = bot(T) + (top(T) - bot(T)) * V; r = g(np.stack([T, np.clip(y, YY[0], YY[-1])], -1)) + lift; return tw(cen(y) + np.stack([np.sin(T) * r, 0 * r, np.cos(T) * r], -1))
    return th, v, surf
def _batch(f, p):
    from scipy.ndimage import map_coordinates
    return map_coordinates(f['g'], ((p - f['o']) / f['h']).T, order=1, mode='nearest')
def cone(y, y0=1.03):
    """ペチコートの半径"""
    t = np.clip((y0 - y) / y0, 0, 1); return np.interp(t, [0, .08, .2, .4, .7, 1], [.098, .140, .195, .275, .385, .470])
def petti(f):
    n = f['g'].shape; ax = [f['o'][k] + np.arange(n[k]) * f['h'] for k in range(3)]; lo = stance.ORIGIN + [-1.35, -.02, -1.35]; hi = stance.ORIGIN + [1.35, 1.32, 1.35]; h = .011; m = np.ceil((hi - lo) / h).astype(int); P = np.stack(np.meshgrid(*[lo[k] + np.arange(m[k]) * h for k in range(3)], indexing='ij'), -1); b = tb(P.reshape(-1, 3)); t = np.clip((1.03 - b[:, 1]) / 1.03, 0, 1); c = np.stack([.0 + 0 * t, -.17 * t ** 1.6 + .02], 1); rho = np.hypot(b[:, 0] - c[:, 0], b[:, 2] - c[:, 1]); d = (rho - cone(b[:, 1])) * .9; d = np.where(b[:, 1] > 1.0, d + (b[:, 1] - 1.0) * 3, d)
    # 歩み：前に出した脚（腿→膝→足先）の丸みを土台に足す。布はこの上に掛かって歩幅が見える
    for (p0, p1, r0, r1) in (((.075, .88, .02), (.080, .50, .30), .10, .085), ((.080, .50, .30), (.085, .06, .40), .085, .070)):
        p0, p1 = np.array(p0), np.array(p1); u = np.clip(((b - p0) @ (p1 - p0)) / ((p1 - p0) @ (p1 - p0)), 0, 1); d = np.minimum(d, np.linalg.norm(b - p0 - u[:, None] * (p1 - p0), axis=1) - (r0 + (r1 - r0) * u))
    s = _batch(f, P.reshape(-1, 3)); inside = ((P.reshape(-1, 3) > f['o']) & (P.reshape(-1, 3) < f['o'] + (np.array(n) - 1) * f['h'])).all(1); s = np.where(inside, s, 1); return dict(o=lo, h=h, g=np.minimum(d, s).reshape(P.shape[:3]).astype(np.float32))
def skirt_init(surf, nu, nv, length, gather, hem, lift, front=0.0, jitter=0.0, seed=0, flare=1.0):
    """腰の輪から円錐状に広げた初期形と休止長"""
    rg = np.random.default_rng(seed); th = np.arange(nu) * 2 * np.pi / nu; w = surf(th, np.full(nu, .015), lift); cw = np.linalg.norm(np.roll(w, -1, 0) - w, axis=1).sum(); s = np.linspace(0, 1, nv); L = length(th) if callable(length) else np.full(nu, length); wb = tb(w); c = cen(1.03)
    dr = np.stack([np.sin(th), 0 * th, np.cos(th)], 1); sl = np.radians(33); X = np.zeros((nu, nv, 3)); rip = 1 + jitter * np.sin(th[:, None] * 0 + 0)
    ph = sum(a * np.sin(th * k + rg.uniform(0, 6.28)) for k, a in ((41, 1), (67, .8), (97, .6), (23, .9))) * jitter
    for j in range(nv): X[:, j] = wb + dr * ((np.sin(sl) * L * s[j] * flare + ph * s[j] ** .5)[:, None]) + np.array([0, -1, 0]) * (np.cos(sl) * L * s[j])[:, None] + np.array([0, 0, -.10]) * s[j] ** 2
    X[..., 1] = np.maximum(X[..., 1], .008); C = cw * gather + (hem - cw * gather) * s ** .9; Lu = np.broadcast_to(C / nu, (nu, nv)).copy(); Lv = np.broadcast_to((L / (nv - 1))[:, None], (nu, nv)).copy(); Ld = np.sqrt(Lu ** 2 + Lv ** 2); W = np.ones((nu, nv)); W[:, 0] = 0; return tw(X).reshape(-1, 3), W.reshape(-1), (Lu, Lv, Ld), cw
def twolevel(surf, f, name, nu, nv, length, gather, hem, lift, thick, T1, T2, bend, selfr, seed, jitter=.012, wind=(0, 0, 0), floor=.004, flare=1.0):
    X, W, r, cw = skirt_init(surf, nu, nv, length, gather, hem, lift, jitter=jitter, seed=seed, flare=flare); print(name, 'waist', round(cw, 3), 'grid', nu, nv, flush=True); X = cloth.sim(X, W, nu, nv, r, f, T=T1, sub=8, bend=bend, thick=thick, selfr=selfr, wind=wind, floor=floor, damp=.02)
    X, nu2, nv2 = cloth.upsample(X, nu, nv); W = np.ones((nu2, nv2)); W[:, 0] = 0; L = length(np.arange(nu2) * 2 * np.pi / nu2) if callable(length) else np.full(nu2, length); s = np.linspace(0, 1, nv2); C = cw * gather + (hem - cw * gather) * s ** .9; Lu = np.broadcast_to(C / nu2, (nu2, nv2)).copy(); Lv = np.broadcast_to((L / (nv2 - 1))[:, None], (nu2, nv2)).copy()
    X = cloth.sim(X, W.reshape(-1), nu2, nv2, (Lu, Lv, np.sqrt(Lu ** 2 + Lv ** 2)), f, T=T2, sub=14, bend=bend * .3, thick=thick, selfr=selfr * .5 if selfr else None, wind=wind, floor=floor, damp=.02); np.savez(os.path.join(CACHE, name + '.npz'), X=X.astype(np.float32), nu=nu2, nv=nv2, C=C, L=L); return X, nu2, nv2
def envelope(X, pf, lift):
    """下の布の外包絡（角度×高さごとの最大半径）を次の布の土台にする"""
    from scipy.ndimage import gaussian_filter
    b = tb(X); t = np.clip((1.03 - b[:, 1]) / 1.03, 0, 1); x = b[:, 0]; z = b[:, 2] + .17 * t ** 1.6 - .02; na, ny = 360, 130; ia = ((np.degrees(np.arctan2(x, z)) % 360) / 360 * na).astype(int) % na; iy = np.clip((b[:, 1] / 1.06 * ny).astype(int), 0, ny - 1); R = np.zeros((na, ny)); np.maximum.at(R, (ia, iy), np.hypot(x, z)); Q = np.concatenate([R[-20:], R, R[:20]])
    for j in range(ny - 2, -1, -1): Q[:, j] = np.where(Q[:, j] > 0, Q[:, j], Q[:, j + 1])
    Q = gaussian_filter(Q, (2.0, 1.2), mode='nearest')[20:-20] + lift; n = pf['g'].shape; P = np.stack(np.meshgrid(*[pf['o'][k] + np.arange(n[k]) * pf['h'] for k in range(3)], indexing='ij'), -1).reshape(-1, 3); b = tb(P); t = np.clip((1.03 - b[:, 1]) / 1.03, 0, 1); x = b[:, 0]; z = b[:, 2] + .17 * t ** 1.6 - .02
    from scipy.ndimage import map_coordinates
    e = map_coordinates(np.concatenate([Q, Q[:2]]), [(np.degrees(np.arctan2(x, z)) % 360) / 360 * na, np.clip(b[:, 1] / 1.06 * ny - .5, 0, ny - 1)], order=1, mode='nearest'); d = (np.hypot(x, z) - e) * .85; d = np.where(b[:, 1] > 1.0, d + (b[:, 1] - 1.0) * 3, d); return dict(o=pf['o'], h=pf['h'], g=np.minimum(d.reshape(n), pf['g']).astype(np.float32))
TRAIN = .30   # 後ろへ引く裾の長さ(m)
DRIFT = tuple(np.array([0, 0, -1.7]) @ RB.T)   # 水の中を歩く抵抗：布を後ろへ流す加速度(m/s2)
def back(t): return ss(-.15, 1.0, -np.cos(np.asarray(t))) ** 1.3
def drape(which='all'):
    f = bodyfield(); th, v, surf = bodice(f); pf = petti(f)
    if which in ('all', 'satin'): X, nu, nv = twolevel(surf, pf, 'sk_satin', 440, 150, lambda t: 1.085 + TRAIN * back(t), 1.9, 5.0, .0010, .006, 2.6, .6, 3e-7, .010, 1, wind=DRIFT)
    else: X = np.load(os.path.join(CACHE, 'sk_satin.npz'))['X']
    len2 = lambda t: 1.030 + .022 * np.abs(np.sin(t * 7)) + TRAIN * .92 * back(t); X2, _, _ = twolevel(surf, envelope(X, pf, .002), 'sk_tulle1', 520, 130, len2, 2.5, 6.3, .0030, .004, 2.0, .5, 4e-7, .009, 2, jitter=.018, flare=1.05, wind=DRIFT)
# ---------- 縫製：網・織・刺繍・真珠・布の花 ----------
def rest(X, nu, nv, y0=.0042):
    """襞の筒口を床へ寝かせる：裾の最後の 7cm で襞の高さを床まで下ろし、暗い口が開かないようにする"""
    G = X.reshape(nu, nv, 3).copy(); sg = np.linalg.norm(np.diff(G, axis=1), axis=2); dh = np.concatenate([np.cumsum(sg[:, ::-1], axis=1)[:, ::-1], np.zeros((nu, 1))], 1); w = 1 - ss(.006, .070, dh); y = G[..., 1]; G[..., 1] = np.where(y > y0, y0 + (y - y0) * (1 - w), y); return G.reshape(X.shape)
def tuck(X, surf):
    """胴着の V 字の下から布が現れるように、腰まわりの張り出しを圧縮する（襞の山谷の順序は保つ）"""
    p = tb(X.reshape(-1, 3)); c = cen(p[:, 1]); dx, dz = p[:, 0] - c[:, 0], p[:, 2] - c[:, 2]; a = np.arctan2(dx, dz); r = np.hypot(dx, dz); V = (p[:, 1] - bot(a)) / (top(a) - bot(a)); S = tb(surf(a, np.maximum(V, -.35), 0)); rs = np.hypot(S[:, 0] - c[:, 0], S[:, 2] - c[:, 2]); D = bot(a) - p[:, 1]; e = r - rs; dg = np.abs(wrapdeg(a))
    em = .0006 + 1.15 * np.maximum(D, 0); sq = np.where(e > 0, em * (1 - np.exp(-np.maximum(e, 0) / em)), e); sq = np.where(D < 0, np.minimum(e, -.0026), sq - .0026 * np.exp(-np.maximum(D, 0) / .006)); w = (1 - ss(.05, .15, D)) * (1 - ss(50, 85, dg)) * (p[:, 1] > .7); rn = r + (rs + sq - r) * w
    q = p.copy(); q[:, 0] = c[:, 0] + np.sin(a) * rn; q[:, 2] = c[:, 2] + np.cos(a) * rn; return tw(q).reshape(X.shape)
class Sheet:
    """計算済みの布を (周方向の割合 a, 丈方向の割合 b, 浮き) で引ける面にする"""
    def __init__(s, X, nu, nv, sm=0):
        from scipy.ndimage import gaussian_filter1d as gf
        s.X = np.asarray(X, float).reshape(nu, nv, 3); s.nu, s.nv = nu, nv
        if sm: s.X = gf(gf(s.X, sm, axis=0, mode='wrap'), sm, axis=1, mode='nearest')
        du = np.roll(s.X, -1, 0) - np.roll(s.X, 1, 0); dv = np.gradient(s.X, axis=1); s.N = norm(np.cross(du, dv)); c = s.X.mean((0,)); 
        if ((s.X - c[None]) * s.N)[:, nv // 2].sum() < 0: s.N = -s.N
    def __call__(s, a, b, lift=0.0):
        from scipy.ndimage import map_coordinates as mc
        a = np.asarray(a, float) % 1.0 * s.nu; b = np.clip(np.asarray(b, float), 0, 1) * (s.nv - 1); sh = a.shape; q = [a.ravel() + 2, b.ravel()]; f = lambda A: np.stack([mc(np.concatenate([A[-2:], A, A[:3]])[..., k], q, order=1, mode='nearest') for k in range(3)], -1); return (f(s.X) + f(s.N) * np.broadcast_to(lift, sh).ravel()[:, None]).reshape(sh + (3,))
def net(name, S, C, L, cell_, r, b0=0.0, b1=1.0, col=None):
    """六角の網目。縦は途切れないジグザグの糸、横は渡り糸"""
    nc = int(C.mean() / (cell_ * 1.5)) // 2 * 2; nr = int(np.mean(L) * (b1 - b0) / (cell_ * .866)); b = b0 + (b1 - b0) * np.arange(nr + 1) / nr; a = np.arange(nc); z = np.where((np.arange(nr + 1)[None] + a[:, None]) % 2 == 0, .167, -.167); A = (a[:, None] + z) / nc; B = np.broadcast_to(b, A.shape); P = S(A, B, .0002); CP = np.concatenate([P, np.full(A.shape + (1,), r)], -1).reshape(-1, 4); o1 = np.arange(nc + 1) * (nr + 1)
    m = ((np.arange(nr + 1)[None] + a[:, None]) % 2 == 0) ; i, j = np.nonzero(m); p0, p1 = P[i, j], P[(i + 1) % nc, j]; d = np.linalg.norm(p0 - p1, axis=1); ok = d < cell_ * 3; L2 = np.stack([p0[ok], p1[ok]], 1); CP2 = np.concatenate([L2, np.full((len(L2), 2, 1), r)], -1).reshape(-1, 4); curves(name, CP=np.concatenate([CP, CP2]), off=np.concatenate([o1, o1[-1] + np.arange(1, len(L2) + 1) * 2])); print(name, 'net', nc, nr, len(CP) + len(CP2))
def weave(name, S, C, L, sp, r, step=.0022):
    """平織りの透ける布（オーガンザ）：縦糸と横糸が一本ずつ上下をくぐる"""
    nw = int(C / sp); nf = int(L / sp); k = max(int(L / step), 8); m = max(int(C / step), 16); CP, off = [], [0]; b = np.linspace(0, 1, k); a = np.arange(nw) / nw; A, B = np.meshgrid(a, b, indexing='ij'); P = S(A, B, 0); CP.append(np.concatenate([P, np.full(A.shape + (1,), r)], -1).reshape(-1, 4)); off += list((np.arange(1, nw + 1) * k)); a = np.linspace(0, 1, m + 1); b = (np.arange(nf) + .5) / nf; B, A = np.meshgrid(b, a, indexing='ij'); P = S(A, B, r * 1.6); CP.append(np.concatenate([P, np.full(A.shape + (1,), r)], -1).reshape(-1, 4)); o = off[-1]; off += list(o + np.arange(1, nf + 1) * (m + 1)); curves(name, CP=np.concatenate(CP), off=np.array(off)); print(name, 'weave', nw, nf, off[-1])
class Needle:
    """刺繍：平面(m)で図案を描き、写像 S(x,y,lift) で布へ縫い付ける"""
    def __init__(s, seed=1): s.T, s.C, s.K, s.KC, s.KR = [], [], [], [], []; s.rg = np.random.default_rng(seed)
    def thread(s, xy, h, col): s.T.append(np.concatenate([xy, np.broadcast_to(np.asarray(h, float).reshape(-1, 1) if np.ndim(h) else h, (len(xy), 1))], 1)); s.C.append(col)
    def stem(s, P, col, w=.0005):
        P = spline(np.asarray(P, float), max(int(np.linalg.norm(np.diff(P, axis=0), axis=1).sum() / .0011), 6)); t = norm(np.gradient(P, axis=0)); n = np.stack([-t[:, 1], t[:, 0]], 1); ph = np.arange(len(P)) * 1.05
        for q in (0, np.pi): s.thread(P + n * (np.sin(ph + q) * w)[:, None], .0003 + .00022 * (1 + np.cos(ph + q)), col)
    def leaf(s, c, ang, L, W, col, sp=.00036, side=None, pad=.0007):
        """サテンステッチ：中肋から縁へ斜めに渡す"""
        d = np.array([np.cos(ang), np.sin(ang)]); n = np.array([-d[1], d[0]]); u = np.arange(.02, .98, sp / L * 1.25)
        for sg in (1, -1):
            if side and sg != side: continue
            for x in u:
                w = W * np.sin(np.pi * x ** .75) ** .9; x1 = min(x + .28 * w / L * 1.6, 1.0); a = c + d * (x * L) + n * sg * .00015; b = c + d * (x1 * L) + n * sg * w * s.rg.uniform(.96, 1.04); q = np.linspace(0, 1, 5)[:, None]; s.thread(a * (1 - q) + b * q, .0002 + pad * np.sin(np.pi * (q[:, 0] * .92 + .04)) ** .7 * min(1, w / .0018), col * s.rg.uniform(.94, 1.05))
    def flower(s, c, R, n, col, colc, rot0=0, pearl=True):
        for k in range(n): a = rot0 + 2 * np.pi * k / n; d = np.array([np.cos(a), np.sin(a)]); s.leaf(np.asarray(c) + d * R * .20, a, R * .82, R * .33, col, pad=.0010)
        for k in range(7 if R > .005 else 1): a = k * np.pi / 3; rr = 0 if k == 6 or R <= .005 else R * .15; s.K.append([c[0] + rr * np.cos(a), c[1] + rr * np.sin(a), .0009]); s.KR.append(R * .085 if R > .005 else R * .2); s.KC.append(colc)
    def pearl(s, c, r, col): s.K.append([c[0], c[1], r * .75]); s.KR.append(r); s.KC.append(col)
    def spray(s, p, ang, L, cl, cf, cc, depth=2, curl=1.0):
        """つる草：伸びる茎の左右に葉と花を付け、渦を巻いて終わる"""
        n = 26; k = np.linspace(0, 1, n); kap = curl * (.6 + 3.2 * k ** 2.2); th = ang + np.concatenate([[0], np.cumsum(kap[:-1])]) * 1.6 / n; st = np.stack([np.cos(th), np.sin(th)], 1) * (L / n); P = np.asarray(p) + np.concatenate([[[0, 0]], np.cumsum(st[:-1], 0)]); s.stem(P, cl)
        for i in range(4, n - 3, 4): sg = 1 if (i // 4) % 2 else -1; s.leaf(P[i], th[i] + sg * .85, L * .115 * (1.15 - .6 * k[i]), L * .034 * (1.15 - .5 * k[i]), cl)
        s.flower(P[-1], L * .105, 6, cf, cc, rot0=ang)
        if depth:
            for f, sg in ((.30, -1), (.58, 1)): i = int(f * n); s.spray(P[i], th[i] + sg * .95, L * .48, cl, cf, cc, depth - 1, curl * sg * .9)
        for i in (9, 17): s.pearl(P[i] + np.array([-np.sin(th[i]), np.cos(th[i])]) * L * .055 * (1 if i == 9 else -1), .0011, cc)
    def write(s, name, S, r=.00017):
        ln = np.array([len(t) for t in s.T]); Q = np.concatenate(s.T); P = S(Q[:, 0], Q[:, 1], Q[:, 2]); C = np.repeat(np.array([np.asarray(c, float) for c in s.C]), ln, 0); curves(name, CP=np.concatenate([P, np.full((len(P), 1), r)], 1), off=np.concatenate([[0], np.cumsum(ln)]), C=C); K = np.array(s.K); spheres(name + '_k', S(K[:, 0], K[:, 1], K[:, 2]), np.array(s.KR), C=np.array(s.KC)); print(name, 'threads', len(ln), 'pearls', len(K))
def sleeve(f, side):
    """袖：二の腕の上下を絞った薄布を、内から膨らませて落ち着かせる"""
    B = np.load(os.path.join(CACHE, 'posed.npz')); a, b = B['J_upperarm01_' + side], B['J_lowerarm01_' + side]; ax = norm(b - a); up = norm(np.array([0, 1.0, 0]) - ax * ax[1]) if abs(ax[1]) < .9 else norm(np.cross(ax, [0, 0, 1.0])); w = np.cross(ax, up); nu, nv = 260, 84; t0, t1 = .20, .62; Ln = np.linalg.norm(b - a) * (t1 - t0); th = np.arange(nu) * 2 * np.pi / nu; v = np.linspace(0, 1, nv); ctr = lambda t: a + (b - a) * t; P0 = []
    r = np.arange(.015, .09, .001); ends = []
    for t in (t0, t1): d = np.cos(th)[:, None] * up + np.sin(th)[:, None] * w; q = ctr(t) + d[:, None] * r[None, :, None]; s = _batch(f, q.reshape(-1, 3)).reshape(nu, -1); k = np.argmax(s > .003, 1); rr = np.where((s > .003).any(1), r[k], .05); from scipy.ndimage import gaussian_filter1d as gf; rr = gf(np.minimum(rr, .060), 8, mode='wrap'); ends.append((ctr(t), d, rr))
    rg = np.random.default_rng(3); T, V = np.meshgrid(th, v, indexing='ij'); r0, r1 = ends[0][2][:, None], ends[1][2][:, None]; R = (r0 * (1 - V) + r1 * V) + .036 * np.sin(np.pi * V) ** .7 + .0016 * np.sin(T * 47) * np.sin(np.pi * V) + .0012 * np.sin(T * 31 + 1); X = (ctr(t0) * (1 - V)[..., None] + ctr(t1) * V[..., None]) + (np.cos(T)[..., None] * up + np.sin(T)[..., None] * w) * R[..., None]; per = 2 * np.pi * (.5 * (r0.mean() + r1.mean())) * 2.5; Lt = Ln * 1.75; Lu = np.full((nu, nv), per / nu); Lv = np.full((nu, nv), Lt / (nv - 1)); W = np.ones((nu, nv)); W[:, 0] = 0; W[:, -1] = 0
    X = cloth.sim(X.reshape(-1, 3), W.reshape(-1), nu, nv, (Lu, Lv, np.hypot(Lu, Lv)), f, T=1.3, sub=12, g=3.0, pressure=9.0, bend=4e-7, thick=.004, damp=.05, floor=-1, log=False); X, nu, nv = cloth.upsample(X, nu, nv); np.savez(os.path.join(CACHE, f'sk_sleeve{side}.npz'), X=X, nu=nu, nv=nv, per=per, L=Lt); return ends
def cuffs(SS):
    T, C, K, KR, KC = [], [], [], [], []; ivory, gold = lch(.93, .028, 50), lch(.80, .085, 82)
    for S in SS:
        for e in (.012, .988):
            a = np.linspace(0, 1, 1200); c = S(a, 0 * a + e); m = c.mean(0); rd = norm(c - m); ax = norm(np.cross(c[0] - m, c[300] - m)); per = np.linalg.norm(np.diff(c, axis=0), axis=1).sum(); w = 2 * np.pi * round(per / .0062)
            for ph, col in ((0, ivory), (2.09, lch(.84, .07, 8)), (4.19, gold)):
                for q in range(7): b_ = q * 2 * np.pi / 6; rr = .00040 if q < 6 else 0; T.append(c + rd * (.0012 + .0010 * np.cos(a * w + ph) + rr * np.cos(b_ + a * w * 2))[:, None] + ax * (.0010 * np.sin(a * w + ph) + rr * np.sin(b_ + a * w * 2))[:, None]); C.append(col)
            for k in range(0, 1200, 40): K.append(c[k] + rd[k] * .0024 + ax * .0030 * (1 if e < .5 else -1)); KR.append(.00135); KC.append(lch(.92, .018, 20))
    curves('dr_cuff', CP=np.concatenate([np.concatenate([t, np.full((len(t), 1), .00034)], 1) for t in T]), off=np.concatenate([[0], np.cumsum([len(t) for t in T])]), C=np.repeat(np.array(C), [len(t) for t in T], 0)); spheres('dr_cuff_k', np.array(K), np.array(KR), C=np.array(KC))
def undress(f):
    """衣の下の肌は描かない：胴着とスカートに隠れる三角形を取り除いた体を書き出す"""
    m = load('body'); P, I = m['P'], m['I']; b = tb(P); th = np.arctan2(b[:, 0] - cen(b[:, 1])[:, 0], b[:, 2] - cen(b[:, 1])[:, 2]); t, v, surf = bodice(f); V = (b[:, 1] - bot(th)) / (top(th) - bot(th)); S = tb(surf(th, np.clip(V, 0, 1))); r = np.hypot(b[:, 0] - cen(b[:, 1])[:, 0], b[:, 2] - cen(b[:, 1])[:, 2]); R = np.hypot(S[:, 0] - cen(S[:, 1])[:, 0], S[:, 2] - cen(S[:, 1])[:, 2]); B = np.load(os.path.join(CACHE, 'posed.npz')); arm = np.full(len(P), 9.)
    for sd in 'LR':
        for k0, k1 in (('upperarm01_', 'lowerarm01_'), ('lowerarm01_', 'wrist_')): p, q = B['J_' + k0 + sd], B['J_' + k1 + sd]; p = p + (q - p) * (.32 if k0[0] == 'u' else 0); u = np.clip(((P - p) @ (q - p)) / ((q - p) @ (q - p)), 0, 1.4); arm = np.minimum(arm, np.linalg.norm(P - p - u[:, None] * (q - p), axis=1))
    hide = ((V > 0) & (top(th) - b[:, 1] > .034) & (r < R + .016) & (arm > .055)) | ((V <= 0) & (arm > .055) & (r < .30)); keep = ~hide[I].all(1); I = I[keep]; use = np.zeros(len(P), bool); use[I.ravel()] = True; idx = np.cumsum(use) - 1; print('body', len(P), '->', use.sum()); mesh('body_d', P[use], idx[I], N=m['N'][use], C=m['C'][use], A=m['A'][use])
PINK = lambda L=.735, C=.108, h=4: lch(L, C, h)
PARTS = [('dr_bodice', 'satin'), ('dr_satin', 'satin'), ('dr_net1', 'tulle'), ('dr_net2', 'tulle'), ('dr_emb', 'silk'), ('dr_emb_k', 'pearl'), ('dr_semb', 'silk'), ('dr_semb_k', 'pearl'), ('dr_semf', 'silk'), ('dr_semf_k', 'pearl'), ('dr_sleeveL', 'organza'), ('dr_sleeveR', 'organza'), ('dr_trim', 'silk'), ('dr_trim_k', 'pearl'), ('dr_belt', 'silk'), ('dr_belt_k', 'pearl'), ('dr_cuff', 'silk'), ('dr_cuff_k', 'pearl')]
MATS = dict(silk=dict(col=[1, 1, 1], rough=.42, f0=.055, aniso=.7, trans=.18, sheen=[.05, .05, .05]), pearl=dict(col=[1, 1, 1], rough=.24, f0=.075, spec=[1, .93, .95], sheen=[.10, .05, .08]), organza=dict(kind='hair', col=lcl(.86, .080, 5), beta_m=.26, beta_n=.5), tulle=dict(kind='hair', col=lcl(.87, .072, 5), beta_m=.35, beta_n=.6))
def sew():
    f = bodyfield(); th, v, surf = bodice(f); nu, nv = 1800, 700; T, V = np.meshgrid(np.arange(nu) * 2 * np.pi / nu, np.linspace(0, 1, nv), indexing='ij'); lift = np.zeros_like(T); dg = wrapdeg(T); seam = np.zeros_like(T)
    for s0, bend in ((22, 9), (-22, -9), (58, 5), (-58, -5), (100, 0), (-100, 0), (145, 0), (-145, 0), (180, 0)): d = np.abs((dg - (s0 + bend * np.sin(V * 2.6) - bend * .4) + 180) % 360 - 180) * 1.95; lift += -.0007 * np.exp(-(d / .55) ** 2) + .00045 * np.exp(-((d - 1.5) / .8) ** 2); st = np.exp(-((d - 1.7) / .22) ** 2) * (np.sin(V * 230 * 2 * np.pi / 2.2) > .1); lift += -.00018 * st
    u = dg / 57.3 * .112; q3 = np.stack([u * 9, V * .235 * 60, 0 * V], -1).reshape(-1, 3); wr = fbm(q3, 1.0, 3, 6).reshape(T.shape); sd = np.min([np.abs((dg - (s0 + bend * np.sin(V * 2.6) - bend * .4) + 180) % 360 - 180) for s0, bend in ((22, 9), (-22, -9), (58, 5), (-58, -5), (100, 0), (-100, 0), (145, 0), (-145, 0))], 0)
    lift += .0011 * wr * np.exp(-(sd * 1.95 / 14) ** 2) + .0010 * wr * np.exp(-(V / .22) ** 2) + .0004 * wr
    lift += .00016 * fbm(np.stack([T * .11 * 55, V * .235 / .00105, 0 * V], -1).reshape(-1, 3), 1.0, 2, 14).reshape(T.shape) + .00007 * fbm(np.stack([T * .11 / .0011, V * .235 * 70, 0 * V], -1).reshape(-1, 3), 1.0, 2, 15).reshape(T.shape)   # 絹の節糸
    y = V; lift += .0010 * np.exp(-((1 - y) / .016) ** 2) - .0006 * np.exp(-((1 - y - .028) / .004) ** 2); lift += .0004 * fbm(np.stack([T * .11, V * .24, 0 * V], -1).reshape(-1, 3), 1 / .02, 3, 4).reshape(T.shape); P = surf(T.ravel(), V.ravel(), 0).reshape(nu, nv, 3); du = np.roll(P, -1, 0) - np.roll(P, 1, 0); dv = np.gradient(P, axis=1); N = norm(np.cross(dv, du)); c = P.mean((0, 1)); N = N * np.sign(((P - c) * N * [1, 0, 1]).sum()); P = P + N * lift[..., None]
    I = cloth.gridtris(nu, nv)[:, ::-1]; mesh('dr_bodice', P.reshape(-1, 3), I, T=norm(dv).reshape(-1, 3))
    # 襟ぐり：刺繍の縁飾りと真珠
    n = Needle(3); ivory, gold = lch(.93, .028, 50), lch(.80, .085, 82); tt = np.linspace(0, 2 * np.pi, 1500); per = .70; R_ = per / (2 * np.pi)
    BM = lambda x, y, l: surf(np.asarray(x) / R_, 1.0 + np.asarray(y) / .235, l + .0004)
    m = 132
    for k in range(m):
        a0 = k * per / m; w = per / m; q = np.linspace(0, np.pi, 12); arc = np.stack([a0 + w * (.5 - .5 * np.cos(q)), .0005 + .0052 * np.sin(q)], 1); n.thread(arc, .0007, ivory); n.thread(arc * [1, .72], .0009, ivory); n.leaf([a0 + w * .5, -.0060], np.pi / 2, .0058, .0015, ivory * .98); n.pearl([a0, .0002], .00125, lch(.92, .018, 20))
    xs = np.arange(0, per, .0006); n.thread(np.stack([xs, -.0072 + 0 * xs], 1), .0006 + .0002 * np.sin(xs * 4000), gold); n.thread(np.stack([xs, -.0082 + 0 * xs], 1), .0006, ivory); n.write('dr_trim', BM, r=.00019)
    n = Needle(4); WM = lambda x, y, l: surf(np.asarray(x) / .108, np.asarray(y) / .235, l + .0012); xs = np.arange(0, 2 * np.pi * .108, .0007)
    for ph, cc_ in ((0, ivory), (2.09, lch(.86, .06, 10)), (4.19, gold)):
        for q in range(7): a_ = q * 2 * np.pi / 6; rr = .00042 if q < 6 else 0; n.thread(np.stack([xs, .0025 + .0011 * np.cos(xs * 900 + ph) + rr * np.cos(a_ + xs * 2500)], 1), .0012 + .0011 * np.sin(xs * 900 + ph) + rr * np.sin(a_ + xs * 2500), cc_)
    for k in range(110): n.pearl([k * 2 * np.pi * .108 / 110, .0062], .0014, lch(.92, .018, 20))
    n.write('dr_belt', WM, r=.00036)
    # 胴着の刺繍：中央から左右へ伸びるつる草
    n = Needle(5); cl, cf, cc = lch(.86, .055, 18), lch(.93, .030, 25), lch(.93, .015, 40); gl = lch(.80, .075, 80); Hh = .235; BM2 = lambda x, y, l: surf(np.asarray(x) / .112, np.clip(np.asarray(y) / Hh, 0, .985), l + .0004)
    for sg in (1, -1):
        for (x, y, a, L, cu, dp) in ((.004, .012, 78, .115, .55, 2), (.010, .045, 40, .085, 1.0, 1), (.012, .100, 58, .080, .8, 1), (.030, .020, 48, .090, .9, 1), (.062, .030, 62, .085, .8, 1), (.070, .110, 70, .060, 1.0, 1), (.105, .045, 75, .070, .8, 1), (.006, .150, 62, .050, 1.1, 0)):
            A = np.radians(a if sg > 0 else 180 - a); n.spray([sg * x, y], A, L, gl if dp == 2 else cl, cf, cc, dp, cu * -sg)
    
    for k in range(70):   # 上縁と腰に添う小花の帯
        x = -.17 + .34 * (k + .5) / 70; yy = (.012 + n.rg.uniform(0, .030)) if k % 2 else Hh * n.rg.uniform(.80, .93); n.flower([x, yy], n.rg.uniform(.0045, .0085), n.rg.integers(5, 8), cf if k % 3 else lch(.86, .075, 8), cc, rot0=k); a_ = n.rg.uniform(0, 6.28); [n.leaf(np.array([x, yy]) + .007 * np.array([np.cos(q), np.sin(q)]), q, .0085, .0022, cl if k % 4 else gl) for q in (a_, a_ + 2.2)]
    n.flower([0, .068], .0125, 8, cf, cc); n.flower([0, .118], .0100, 7, cf, cc); n.flower([0, .024], .0090, 6, cf, cc)
    for k in range(260): x = n.rg.normal(0, .060); y = n.rg.uniform(.01, Hh * .96); n.pearl([x, y], n.rg.uniform(.0005, .0010), cc if k % 3 else gl)
    n.write('dr_emb', BM2)
    # スカート地
    d = np.load(os.path.join(CACHE, 'sk_satin.npz')); nu, nv = int(d['nu']), int(d['nv']); X, nu, nv = cloth.upsample(d['X'], nu, nv); X = rest(tuck(np.asarray(X, float), surf), nu, nv); S = Sheet(X, nu, nv, sm=1); P = S.X; dv = norm(np.gradient(P, axis=1)); mesh('dr_satin', P.reshape(-1, 3), cloth.gridtris(nu, nv), T=dv.reshape(-1, 3))
    d = np.load(os.path.join(CACHE, 'sk_tulle1.npz')); S = Sheet(rest(tuck(np.asarray(d['X'], float), surf), int(d['nu']), int(d['nv']), .0060), int(d['nu']), int(d['nv']), sm=1); C, L = d['C'], d['L']; net('dr_net1', S, C, L, .00135, 7.0e-5); net('dr_net2', lambda a, b, l: S(a + .0004, b, l + .0015 + .012 * ss(0, .35, b) * (1 - .6 * ss(.85, 1, b)) * (1 + .7 * np.sin(a * 2 * np.pi * 26 + 3 * b))), C, L, .0017, 7.5e-5, b1=.985)
    # 薄絹に縫い付けた花：腰から降り、裾へ向けてまばらに
    n = Needle(9); Lm = float(np.mean(L)); rg = np.random.default_rng(8); Cw = float(C[0]); 
    def SM(x, y, l): b = np.clip(np.asarray(y) / Lm, 0, 1); return S(np.asarray(x) / np.interp(b, np.linspace(0, 1, len(C)), C) + 0.0, b, l + .0005)
    pts = []
    for k in range(9000):
        b = rg.beta(.9, 1.5) if k % 3 else 1 - rg.beta(1.0, 5) ; 
        if b < .13 or b > .985: continue
        Cc = np.interp(b, np.linspace(0, 1, len(C)), C); a = rg.uniform(0, 1); x, y = a * Cc, b * Lm; R = .030 + .045 * abs(b - .93) ** .0 * 0 + .034 * ss(.0, .5, b) * (1 - ss(.72, .95, b))
        if any(abs(y - q[1]) < R and min(abs(a - q[2]), 1 - abs(a - q[2])) * Cc < R for q in pts): continue
        pts.append((x, y, a)); 
        if len(pts) > 700: break
    # 花は襞に貼るとしわくちゃになる → 襞の山を探し、外の網の上へ立体のモチーフとして縫い止める。蔓だけは布に沿わせる
    nf = Needle(10); FR = []; net2 = lambda a, b: S(a + .0004, b, .0015 + .012 * ss(0, .35, b) * (1 - .6 * ss(.85, 1, b)) * (1 + .7 * np.sin(a * 2 * np.pi * 26 + 3 * b)))
    def motif(x, y, a, R, an):
        b = np.clip(y / Lm, 0, .985); aa = (a + np.linspace(-.022, .022, 45)) % 1; q = net2(aa, np.full(45, b)); ring = S(np.linspace(0, 1, 90, endpoint=False), np.full(90, b), 0).mean(0); rd = np.hypot(q[:, 0] - ring[0], q[:, 2] - ring[2]); i = int(np.argmax(rd)); p0 = q[i]; rad = norm(np.array([p0[0] - ring[0], 0, p0[2] - ring[2]])); up = net2(aa[i:i + 1], np.array([max(b - .03, 0)]))[0] - net2(aa[i:i + 1], np.array([min(b + .03, .985)]))[0]; up = norm(up - rad * (up @ rad) * .15); U = norm(np.cross(up, rad)); Nn = norm(np.cross(U, up)); Nn = Nn if Nn @ rad > 0 else -Nn; k = len(FR); FR.append((p0 + Nn * .0009, U, up, Nn, R)); c = np.array([k * 10., 0.])
        nf.flower(c, R, rg.integers(5, 8), cf if rg.uniform() < .6 else lch(.86, .07, 8), cc, rot0=an); [nf.leaf(c + .87 * R * np.array([np.cos(q), np.sin(q)]), q, R * .95, R * .26, cl if rg.uniform() < .7 else gl) for q in (an, an + 2.4)]
    def SF(x, y, l):
        x, y, l = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float), np.asarray(l, float)); k = np.round(x / 10).astype(int); u = x - k * 10; F = [np.array([f[j] for f in FR])[k] for j in range(4)]; R = np.array([f[4] for f in FR])[k]; r2 = u * u + y * y; return F[0] + F[1] * u[..., None] + F[2] * y[..., None] + F[3] * (l + .16 * r2 / R)[..., None]
    for x, y, a in pts:
        u = rg.uniform(); an = rg.uniform(0, 6.28); b = y / Lm
        if u < .60 or b < .24: motif(x, y, a, rg.uniform(.0070, .0120) * (.72 + .28 * ss(.12, .40, b)), an)
        else: n.spray([x, y], an, rg.uniform(.030, .050), cl if u < .82 else gl, cf, cc, 0, rg.choice([-1, 1]))
        for _ in range(3): n.pearl([x + rg.normal(0, .014), y + rg.normal(0, .014)], rg.uniform(.0006, .0011), cc)
    nf.write('dr_semf', SF); print('motifs', len(FR))
    n.write('dr_semb', SM)
    cu = Needle(6); base = []
    for sd in 'LR':
        sleeve(f, sd); d = np.load(os.path.join(CACHE, f'sk_sleeve{sd}.npz')); S2 = Sheet(d['X'], int(d['nu']), int(d['nv']), sm=1); weave('dr_sleeve' + sd, S2, float(d['per']), float(d['L']), .00036, 4.4e-5); base.append(S2)
    cuffs(base); undress(f)
def stage(k):
    if k == 'drape': drape()
    elif k == 'tulle': drape('tulle')
    elif k == 'sew': sew()
    elif k == 'undress': undress(bodyfield())
if __name__ == '__main__': stage(sys.argv[1])

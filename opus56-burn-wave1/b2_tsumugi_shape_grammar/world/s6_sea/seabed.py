"""6a 海底の網：ground() を正本に、目から近いほど細かい一枚網を割り、砂紋・溝・層理を頂点で彫る。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.s6_sea.common import *
from witness import refine
import numba as nb
@nb.njit(parallel=True, cache=True)
def _ripple(x, z, K, F, A):
    """わずかに向きと波長の違う波の複素和。振幅がゼロになる点で縞が分岐する＝本物の砂紋の転位"""
    n = len(x); ph = np.empty(n); am = np.empty(n)
    for i in nb.prange(n):
        a = 0.0; b = 0.0
        for k in range(len(K)): t = K[k, 0] * x[i] + K[k, 1] * z[i] + F[k]; a += A[k] * np.cos(t); b += A[k] * np.sin(t)
        ph[i] = np.arctan2(b, a); am[i] = np.sqrt(a * a + b * b)
    return ph, am

def ripple(x, z, lam, seed, m=16, spread=.20, dl=.16, d=TIDE):
    rg = np.random.default_rng(seed); a0 = np.arctan2(d[2], d[0]); a = a0 + rg.normal(0, spread, m); k = 2 * np.pi / (lam * np.exp(rg.normal(0, dl, m))); ph, am = _ripple(x, z, np.stack([np.cos(a) * k, np.sin(a) * k], 1), rg.uniform(0, 6.28, m), np.full(m, 1 / np.sqrt(m))); u = (ph / (2 * np.pi)) % 1; s = np.where(u < .68, u / .68, (1 - u) / .32); return (s * s * (3 - 2 * s) * .6 + s * .4 - .5) * np.clip(am * 1.3, 0, 1), s   # 上流側はゆるく、下流側は急
def pathinfo(x, z):
    from scipy.spatial import cKDTree
    d, i = cKDTree(PATH[:, [0, 2]]).query(np.stack([x, z], 1), workers=2); return d, PATH[i, 0]
_OM = None
def used(x, z):
    """他区画の物が実際に載っている床の覆い 0..1（occ.npz を 4m 太らせてぼかす）。ここは起伏を抑え、網が ground() から離れないようにする"""
    global _OM
    if _OM is None:
        from scipy.ndimage import binary_dilation, gaussian_filter
        f = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'occ.npz'); H = np.unpackbits(np.load(f)['H'])[:950000].reshape(1000, 950).astype(bool); _OM = gaussian_filter(binary_dilation(H, iterations=2).astype(np.float32), 1.0)
    return ss(.35, .80, map_coordinates(_OM, [(x + 1000) / 2 - .5, (z + 1400) / 2 - .5], order=1, mode='nearest'))
def zones(x, z):
    """built=建物の敷地(1=ずれ3cm以内)、road=参道の下(1=平ら)"""
    d, _ = pathinfo(x, z); pxz = np.interp(z, PATH[::-1, 2], PATH[::-1, 0]); cd = np.abs(x - pxz + 10.5 + 3.5 * ss(-20, -110, z)); q = np.hypot(x - PALACE['o'][0], z - PALACE['o'][2]); gd = ss(1.2, 3.5, x - pxz) * ss(66, 62, x) * ss(-70, -64, z) * ss(26, 22, z)
    b = np.maximum.reduce([ss(6.5, 4.5, d), ss(8.5, 6.0, cd) * (z > -141) * (z < 18), ss(PALACE['r'] * 1.45, PALACE['r'] * 1.25, q), gd] + [.85 * ss(1.35, 1.15, np.hypot(x - c['o'][0], z - c['o'][2]) / c['r']) for c in (CITY_R, CITY_L)] + [used(x, z)]); return b, ss(3.4, 2.7, d) * (z < 60.5), d
HOT = [(-77.6, 35.2, 2.4, .042), (-81.5, 31., 2.4, .055), (-88., 28., 4.2, .085), (-103., 10., 8., .22), (-94., 38., 4., .13)]                                          # 近寄って見られる場所 (x,z,半径,辺の長さ)。物語の足元などで細かくする
def want(P):
    x, z = P[:, 0].astype(float), P[:, 2].astype(float); dx, dz = x - EYE[0], z - EYE[2]; r = np.hypot(dx, dz) + 1e-3; az = np.degrees(np.arctan2(dx, -dz)) - np.degrees(np.arctan2(_look[0], -_look[1])); az = np.abs((az + 180) % 360 - 180); k = np.where(r < 60, .0036, .0037 + .0037 * ss(50, 260, r)); o = ss(30.5, 38, az); k = np.exp(np.log(k) * (1 - o) + np.log(.047) * o); e = np.clip(k * np.maximum(r, 1.), .0135, 7.0)
    g = np.maximum.reduce([np.abs(x - 30) - 33, np.abs(z + 24) - 46, 0 * x]); e = np.minimum(e, .36 + .09 * g)                       # 庭と回廊のまわりは、どの向きから寄られても砂紋が残る細かさ
    g = np.maximum.reduce([np.abs(x + 40) - 34, np.abs(z + 30) - 46, 0 * x]); e = np.minimum(e, .33 + .08 * g)
    for hx, hz, hr, he in HOT: e = np.minimum(e, he + (.25 if hr == 2.4 else .05) * np.maximum(np.hypot(x - hx, z - hz) - hr, 0))
    e = np.where((np.abs(P[:, 1] / YS - ground(x, z)) > .06) & (used(x, z) > .5), np.minimum(e, 1.3), e)                         # 使われている床：辺の中点が地面から 5cm 離れたら割り足す
    d, _ = pathinfo(x, z); return np.where((d < 2.0) & (z < 60), np.maximum(e, .25), e)                                              # 参道の下は見えない
YS = .01                                                                                  # 割るあいだだけ高さを 1/100 で運び、辺の長さは平面で測る
_look = np.array(CAMS['wide']['look'], float)[[0, 2]] - EYE[[0, 2]]
CRAWL = spline(np.array([[-101.5, 0, 45.], [-97.5, 0, 42.], [-94.6, 0, 40.4], [-93., 0, 37.4], [-91.4, 0, 35.8]]), 300); ROCK_PLAN = []
def smooth_ground(x, z):
    """ground() は双一次なので格子の折れ目が見える。三次補間へなめらかに寄せる（ずれは後で制限）"""
    return map_coordinates(_H3(), [((x - LO[0]) / CELL), ((z - LO[1]) / CELL)], order=3, mode='nearest', prefilter=False)
_h3 = None
def _H3():
    global _h3
    if _h3 is None:
        from scipy.ndimage import spline_filter
        import world.layout as L; _h3 = spline_filter(L._grid().astype(float), 3, mode='nearest')
    return _h3
def relief(x, z):
    """格子の座標 → 位置 P と、色と物質の素になる値"""
    n = len(x); h0 = ground(x, z); h1 = smooth_ground(x, z); B, R, d = zones(x, z); N = gnormal(x, z, 1.6); sl = np.hypot(N[:, 0], N[:, 2]) / N[:, 1]; S, F = field('S', x, z), np.log1p(field('F', x, z)); far = ss(400, 700, np.hypot(x, z + 200)); Q = np.stack([x, h1, z], 1); f = lambda k, o, s, r=False: fbm(Q, k, o, s, r).astype(float); eyed = np.hypot(x - EYE[0], z - EYE[2])
    free = np.maximum(ss(.50, .85, sl), far) * (1 - B); lim = .03 * B + (1 - B) * (.12 * (1 - free) + 2.2 * free)
    rock = np.clip(ss(.42, .74, sl + .35 * f(1 / 9., 4, 5) + .10 * f(1 / 1.3, 3, 6)) * (1 - .55 * ss(.4, 2.5, S)) + .8 * ss(5.2, 6.8, F + 1.2 * f(1 / 6., 3, 9)) * ss(.10, .30, sl), 0, 1); rock = rock * (1 - R); cty = np.maximum.reduce([ss(1.5, 1.2, np.hypot(x - c['o'][0], z - c['o'][2]) / c['r']) for c in (CITY_R, CITY_L)]); rock = rock * (1 - cty * ss(-.15, .25, f(1 / 38., 3, 12) + .12 * f(1 / 5., 3, 13)) * .92)
    # ---- 砂：大小の砂紋（遠くは網が粗くなるので大きな波へ移す）
    w1 = ss(34, 17, eyed); r1, s1 = ripple(x, z, .235, 21); r2, s2 = ripple(x, z, .92, 22, spread=.28); r3, s3 = ripple(x, z, 5.6, 23, spread=.36, dl=.24); pat = np.clip(.62 + 1.5 * f(1 / 5.5, 3, 31), .12, 1.15); w2 = ss(150, 70, eyed); w3 = ss(1400, 500, eyed)
    sand = r1 * .042 * pat * w1 + r2 * (.030 + .050 * (1 - w1)) * np.clip(.8 + 1.4 * f(1 / 17., 3, 32), .1, 1.4) * w2 + r3 * .16 * w3 * np.clip(.6 + 1.4 * f(1 / 60., 3, 33), 0, 1.3) + .035 * f(1 / 1.7, 4, 34) + .10 * f(1 / 7., 3, 35)
    pits = cell(np.stack([x, 0 * x, z], 1), 1 / 1.15, 41); mo = (pits[:, 2] > .80) * ss(.16, .03, pits[:, 0]); sand = sand + mo * .045 * ss(60, 25, eyed) - (pits[:, 2] > .80) * ss(.035, .0, pits[:, 0]) * .035                      # 砂に住む者の小さな盛り土と巣穴（まばら）
    # ---- 痕跡：岩の潮下の吹きだまり・ヤドカリの行列の跡・海亀の這い跡・大巻貝の洗掘
    mk = 0 * x
    for a, c, r in ROCK_PLAN: u, w = (x - a) * TIDE[0] + (z - c) * TIDE[2], -(x - a) * TIDE[2] + (z - c) * TIDE[0]; k = (np.abs(u) < 7 * r) & (np.abs(w) < 3 * r); mk[k] += .34 * np.exp(-(w[k] / (.75 * r)) ** 2) * ss(.2 * r, 1.0 * r, u[k]) * np.exp(-np.maximum(u[k] - r, 0) / (1.5 * r)) - .20 * np.exp(-((np.hypot(u[k], w[k]) - 1.12 * r) / (.25 * r)) ** 2) * ss(.3 * r, -.6 * r, u[k])
    from world.s6_sea.small import trail, NAUT; from scipy.spatial import cKDTree
    for L, wd, st_, dep in ((trail(), .15, .24, .034), (CRAWL, .50, .62, .095)):
        k = np.flatnonzero((np.abs(x - L[:, 0].mean()) < 14) & (np.abs(z - L[:, 2].mean()) < 14)); q, i = cKDTree(L[:, [0, 2]]).query(np.stack([x[k], z[k]], 1)); T = np.gradient(L[:, [0, 2]], axis=0); s_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(L[:, [0, 2]], axis=0), axis=1))])[i]; sd = np.sign((x[k] - L[i, 0]) * T[i, 1] - (z[k] - L[i, 2]) * T[i, 0]); mk[k] += -dep * .7 * np.exp(-(q / (.32 * wd)) ** 2) + dep * (.45 * np.exp(-((q - .55 * wd) / (.20 * wd)) ** 2) - np.exp(-((q - wd) / (.26 * wd)) ** 2) * np.clip(np.sin(2 * np.pi * (s_ / st_ + .25 * sd)), 0, 1) ** .7)
    u, w = (x - NAUT[0]) * TIDE[0] + (z - NAUT[1]) * TIDE[2], -(x - NAUT[0]) * TIDE[2] + (z - NAUT[1]) * TIDE[0]; mk += 1.05 * np.exp(-(w / 3.6) ** 2) * ss(-1.5, 2.5, u) * np.exp(-np.maximum(u - 2, 0) / 5.) - .35 * np.exp(-((np.hypot(u, w) - 5.6) / 1.2) ** 2) * ss(1., -4., u)
    # ---- 岩：層理（硬い層が張り出す）・割れ目・風化
    wy = h1 + 1.5 * f(1 / 22., 3, 51) + .25 * x * .10; L1 = lambda T, sd: (lambda u: (ss(0, .22, u % 1) * ss(1.0, .80, u % 1)) * (.5 + .5 * np.sin(np.floor(u) * 12.9898 + sd)))(wy / T); st = .62 * L1(2.3, 1.) + .28 * L1(.71, 2.) + .10 * L1(.23, 3.); big = L1(9.5, 4.); ck = cell(Q * [1, .35, 1], 1 / 2.6, 52); crack = ss(.10, .0, ck[:, 1] - ck[:, 0]); ck2 = cell(Q * [1, .4, 1], 1 / 11., 53); crack2 = ss(.09, .0, ck2[:, 1] - ck2[:, 0])
    rk = (st - .45) * .95 + (big - .4) * 1.9 * far + .30 * f(1 / 3.1, 5, 54) - .55 * crack * (.4 + st) - 1.2 * crack2 * free + .05 * f(1 / .35, 3, 55)
    D = (h1 - h0) * 0; soft = lambda q, l: l * np.tanh(q / np.maximum(l, 1e-6)); hs = h0 + soft(h1 - h0, np.maximum(lim * .30, .006)); ds = soft(sand * (1 - rock) * ss(1.1, .55, sl), lim * .75 + 1e-4) * (1 - R); dr = soft(rk * rock, np.where(free > .05, lim, lim * .25)) * (1 - R); flat = norm(np.stack([N[:, 0], .35 * N[:, 1], N[:, 2]], 1)); dirn = norm(N * (1 - free[:, None]) + flat * free[:, None])
    P = np.stack([x, hs + ds + mk * (1 - B) * (1 - R), z], 1) + dirn * dr[:, None]; return P, dict(rock=rock, sl=sl, S=S, F=F, st=st, crack=np.maximum(crack, crack2 * free), s1=s1 * w1 + .5 * (1 - w1), s2=s2 * w2 + .5 * (1 - w2), s3=s3 * w3 + .5 * (1 - w3), pat=pat, eyed=eyed, B=B, R=R, y=h1, far=far, mo=mo, hs=hs)
def mix(a, b, w): return a * (1 - w[:, None]) + b * w[:, None]
def paint(P, v):
    """色：砂＝桃を帯びた象牙、窪み＝貝砂の白、堆積の厚い所＝薔薇色、岩＝藤色〜青緑の層"""
    f = lambda k, o, s: fbm(P, k, o, s).astype(float); a, b, c = f(1 / 14., 4, 61), f(1 / 46., 4, 62), f(1 / 2.2, 3, 63); n = len(P); v3 = lambda L, C, h: lch(np.clip(L, .2, .95), np.maximum(C, .014), h)
    # 大きな濃淡の帯：堆積(S)の多い所は杏、流量(F)の筋は洗われた桃紫、地の起伏と波紋でゆるく蛇行する
    S2, F2 = v['S'] + .9 * b + .3 * a, v['F'] + .8 * c + .9 * a; dune = f(1 / 30., 4, 66) + .8 * f(1 / 95., 3, 67)
    sand = v3(.815 + .034 * a + .012 * c + .040 * dune, .078 + .016 * b, 38 + 20 * b); apr = v3(.805 + .02 * a, .092 + .01 * c, 50 + 14 * b); rose = v3(.780 + .02 * a, .090 + .01 * c, 16 + 16 * b); shell = v3(.885 + .012 * c, .050, 50); wet = v3(.750 + .03 * c, .080, 32 + 0 * a)
    s = mix(sand, apr, .75 * ss(.05, 1.0, S2)); s = mix(s, rose, .70 * ss(.10, .55, dune - .25 * v['S'])); s = mix(s, v3(.775 + .03 * c, .052, 340 + 40 * a), .60 * ss(3.4, 5.2, F2))
    trough = (1 - v['s1']) ** 2.2 * .55 * (.35 + .65 * v['pat']) + (1 - v['s2']) ** 2.0 * .40 + (1 - v['s3']) ** 3.0 * .50; s = mix(s, shell, np.clip(trough * ss(-.30, .25, a + .6 * b), 0, .9)); s = mix(s, wet, np.clip(ss(.80, 1.0, v['s1']) * .38 + .55 * v['mo'], 0, 1))
    hue = 312 + 70 * b + 22 * np.sin(v['y'] / 2.3 * 6.28 * .31 + 3 * a); r = v3(.690 + .10 * (v['st'] - .5) + .05 * c + .035 * a, .040 + .012 * a, hue); r = mix(r, v3(.83 + .02 * c, .046, 36 + 30 * a), .65 * ss(.55, .90, v['st'])); r = mix(r, v3(.50, .050, 300 + 0 * a), .50 * v['crack']); top = ss(.9, .5, v['sl']); r = mix(r, v3(.70 + .05 * c, .055 + .02 * a, 178 + 40 * a), .42 * ss(.06, .34, f(1 / 6., 4, 64) + .20 * top)); r = mix(r, s, .75 * top * ss(-.05, .25, c + .4 * v['S']))              # 青緑の藻の肌、棚に積もった砂
    return mix(s, r, v['rock'])
def build():
    global ROCK_PLAN; from world.s6_sea.forest import plan; ROCK_PLAN = plan(); s = Stage('seabed'); x = np.arange(-1000, 1000.1, 2000 / 180); z = np.arange(-1400, 500.1, 1900 / 172); X, Z = np.meshgrid(x, z, indexing='ij'); P = np.stack([X, 0 * X, Z], -1).reshape(-1, 3); I = tri_grid(len(x), len(z)); I = I[:, ::-1] if np.cross(P[I[0, 1]] - P[I[0, 0]], P[I[0, 2]] - P[I[0, 0]])[1] < 0 else I
    n = 0
    for _ in range(18):
        P[:, 1] = ground(P[:, 0], P[:, 2]) * YS; P, I = refine(P, I, want, it=1)[:2]; P = P.astype(float)
        if len(P) - n < 60: break
        n = len(P)
    P0 = P; print('  網', len(P0), len(I), f'{time.time() - s.t:.1f}s', flush=True)
    P, v = relief(P0[:, 0], P0[:, 2]); C = paint(P, v); N = normals(P, I); S = (v['rock'][I].mean(1) > .5).astype(np.uint8); A = np.zeros((len(P), 4), np.float32); mesh('s6_seabed', P, I, N=N, C=C, A=None, S=S); s.b.obj(dict(file='s6_seabed', mats=['sand', 'rock'])); d = P[:, 1] - ground(P[:, 0], P[:, 2])
    # ずれは頂点でなく面の上で測る（頂点だけ見ると辺の途中の浮きを見逃す）
    import world.s6_sea.common as K; K._SB = None; rg = np.random.default_rng(3); x, z = np.concatenate([rg.uniform(-980, 980, 400000), rg.uniform(-80, 80, 200000)]), np.concatenate([rg.uniform(-1380, 480, 400000), rg.uniform(-120, 70, 200000)]); d = stick(x, z) - ground(x, z); U, (B, R, _) = used(x, z), zones(x, z)
    for k, m in (('参道の下', R > .95), ('他区画の床', U > .95), ('敷地', B > .95), ('野', B < .05)): print('  面のずれ', k, int(m.sum()), np.round(np.percentile(d[m], [0, 1, 50, 99, 100]), 3), '12cm超', round(float((np.abs(d[m]) > .12).mean()), 4))
    s.save()
if __name__ == '__main__': build(); merge(['seabed', 'swim']).write()

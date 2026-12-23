"""S3 庭の骨格：段・擁壁の線・小径・広場・花壇の升目。(u,z) 座標（u=参道の中心からの右への距離）で設計し、床の高さ fh() を全ての配置の正本にする。"""
from build import *
from scipy.ndimage import distance_transform_edt as edt, label
STEP, U0 = 11.68, 3.6; Z0, Z1 = 20.0, -52.0
def px(z): return np.interp(z, PATH[::-1, 2], PATH[::-1, 0])
FTN, SUND, PAV, KNOT, GROVE, ORCH, HORSE = (20.4, -31.0), (20.4, -7.5), (20.6, -45.6), (32.9, -17.5), (32.2, -46.5), (44.6, -20.0), (55.0, -26.0)
BAST = [[(-15.0, 3.0), (-46.0, 2.6)], [(-22.5, 2.4), (-2.0, 2.0)], [(-36.0, 2.6)], [(-22.0, 3.0)]]            # 擁壁ごとの半円の張り出し (z, 半径)
STAIR = [[(-23.6, -1), (-38.4, 1)], [(-11.5, 1), (-35.5, -1)], [(-24.0, 1)], [(-9.0, -1)]]                         # 擁壁ごとの階段 (口の z, 曲がる向き)
RS = 3.2; WS = 2.0                                                                                               # 階段の半径と幅
def uw(k, z):
    """k 番目の擁壁の線（段 k と k+1 の境）"""
    z = np.asarray(z, float); u = U0 + STEP * (k + 1) - .35 - 3.0 * (1 - ss(20.5, 14.5, z) * ss(-52.5, -47.5, z))
    for c, r in BAST[k]: u = np.maximum(u, np.where(np.abs(z - c) < r, U0 + STEP * (k + 1) - .35 + np.sqrt(np.maximum(r * r - (z - c) ** 2, 0)), -9))
    return u
_zz = np.linspace(40, -100, 1401); _F = None
def level(k, z):
    """段 k の平らな面の高さ（z でゆるく変わる）"""
    global _F
    if _F is None: _F = [gaussian_filter(ground(px(_zz) + U0 + STEP * j + (6.5 if j else 7.5), _zz), 12) for j in range(5)]
    return np.interp(-np.asarray(z, float), -_zz, _F[k])
def tier(u, z): return sum((np.asarray(u) > uw(k, z)).astype(int) for k in range(4))
_zb = np.linspace(26, -62, 881); _w1, _w2, _w3 = [np.clip(gaussian_filter(fbm(np.stack([0 * _zb, 0 * _zb, _zb], 1), f, 3, sd), 4) / .22, -1.8, 1.8) for f, sd in ((.16, 81), (.12, 82), (.21, 83))]
def UO(z): """最後の段の縁（出入りのある線）"""; return np.interp(-np.asarray(z, float), -_zb, np.clip(61.4 + 1.1 * _w1, 60.5, 63.4))
def bankv(u, z):
    """土手の横断方向の位置：0=段の縁、1=裾。幅は 3〜8m で変わる"""
    u, z = np.broadcast_arrays(np.asarray(u, float), np.asarray(z, float)); n = fbm(np.stack([u, 0 * u, z], -1).reshape(-1, 3), .42, 3, 84).reshape(u.shape); return (u - UO(z)) / np.interp(-z, -_zb, np.clip(5.2 + 1.5 * _w2, 3, 8)) + .55 * n * ss(-.3, .3, (u - UO(z)) / 4)
def led(u, z):
    """段の下に続く自然の斜面（谷側 z<-27、土手の裾 v>1 の先）の岩棚。返り値 (持ち上げる高さ 0〜0.6m, 岩肌の強さ, 棚の相 0..1：.35〜.85 が立った面)"""
    u, z = np.broadcast_arrays(np.asarray(u, float), np.asarray(z, float)); x = u + px(z); e = 1.6; g = ground(x, z); sl = np.hypot(ground(x + e, z) - ground(x - e, z), ground(x, z + e) - ground(x, z - e)) / (2 * e); n = fbm(np.stack([u, 0 * u, z], -1).reshape(-1, 3), .20, 3, 101).reshape(u.shape); m = ss(.16, .32, sl) * ss(.85, 1.1, bankv(u, z)) * ss(-23, -28, z + 4 * n) * ss(81, 76, u + 4 * n); T = 1.15; q = (g + 1.1 * n) / T + 60; f = q % 1
    return m * ((np.floor(q) + ss(.35, .85, f) - 60) * T - 1.1 * n + .37 * T - g), m, f
def base(k, u, z):
    """花壇と小径を除いた段の床：擁壁まで土を盛る"""
    g = ground(u + px(z), z); L = level(k, z); rim = U0 + STEP * k + 8.0; t = ss(rim - 1.0, rim + .6, u); h = g * (1 - t) + np.maximum(g, L) * t
    if k == 4:                                                                                          # 最後の段の外：岩棚三段で下り、裾は砂の寄りが舌のように伸びる
        v = bankv(u, z); x = np.clip(v, 0, 1) * 3; f = x % 1; st = np.where(v >= 1, 1, (np.floor(x) + ss(.22, .80, f)) / 3); h = g + (h - g) * (1 - st) + .16 * fbm(np.stack([u, 0 * u, z], -1).reshape(-1, 3), 1.1, 3, 86).reshape(u.shape) * ss(0, .12, v) * ss(1.5, .9, v) + .42 * np.exp(-1.6 * np.maximum(v - 1, 0)) * ss(.5, 1, v) * np.interp(-np.asarray(z, float), -_zb, ss(-.9, 1.4, _w3))
        w = fbm(np.stack([u, 0 * u, z], -1).reshape(-1, 3), .35, 3, 87).reshape(u.shape); q = .40; a = h / q + 1.1 * w; h = h + .85 * ss(.0, .10, v) * ss(1.2, .92, v) * ss(-.22, .02, w) * ((np.floor(a) + ss(.50, .92, a % 1)) - a + .3) * q      # 斜面を薄い層の重なりに割る（層の高さ約40cm）
        if np.any(z < -22): h = h + led(u, z)[0]
    return g + (h - g) * ss(-52.1, -48.6, z) * ss(19.8, 16.6, z)                                        # 段の両端（手前と谷側）でも盛土を地面へ下ろし、床の網の端を浮かせない
# ---------------------------------------------------------------- 小径 (段, 点列(u,z), 幅)
def loop(c, r, n=60): a = np.linspace(0, 2 * np.pi, n); return np.stack([c[0] + r * np.sin(a), c[1] + r * np.cos(a)], 1)
def ways():
    z = np.linspace(17, -49, 160); W = [(0, np.stack([uw(0, z) - 1.15, z], 1), 1.7), (0, np.array([(8.7, -12.5), (8.1, -20), (9.1, -28), (8.3, -36), (8.9, -44), (9.8, -53)]), 2.3), (0, np.array([(4.6, -15), (9, -15), (15, -15)]), 1.9), (0, np.array([(8.8, -23.6), (12, -23.8), (15, -23.6)]), 1.6), (0, np.array([(8.6, -38.4), (12, -38.2), (15, -38.4)]), 1.6), (0, np.array([(4.8, 5.0), (7.6, 3.2), (10.4, .4), (11.5, -4.0), (10.8, -8.8), (8.7, -12.5)]), 1.0), (0, np.array([(10.2, .4), (10.4, 5), (9.2, 11), (10.5, 17)]), 1.0)]
    W += [(1, np.stack([uw(1, z) - 1.0, z], 1), 1.4), (1, np.array([(20.6, 16), (19.8, 8), (20.6, 0), (20.4, -7.5), (20.9, -16), (20.0, -23), (20.4, -31), (20.6, -38), (20.6, -46)]), 1.7), (1, loop(FTN, 5.0), 1.5), (1, loop(SUND, 2.7), 1.0), (1, loop(PAV, 3.9), 1.2), (1, np.array([(20.4, -7.5), (24, -9.5), (26.4, -11.5)]), 1.2), (1, np.array([(20.4, -33), (24.5, -34.5), (26.4, -35.5)]), 1.3)]
    W += [(2, np.stack([uw(2, z) - 1.0, z], 1), 1.3), (2, loop(KNOT, 1.75), .8), (2, loop(KNOT, 4.6), 1.0), (2, np.array([(32.9, 17), (32.2, 6), (32.9, -4), (32.9, -10), (32.9, -17.5), (32.9, -25), (31.5, -33), (32.2, -40), (32.2, -47)]), 1.3), (2, loop(GROVE, 2.6), 1.0), (2, np.array([(28.2, -17.5), (37.6, -17.5)]), .8)] + [(2, np.array([(KNOT[0] - 3.2 * s, KNOT[1] - 3.2), (KNOT[0] + 3.2 * s, KNOT[1] + 3.2)]), .7) for s in (-1, 1)]
    W += [(3, np.stack([uw(3, z) - 1.0, z], 1), 1.3), (3, np.array([(44.4, 17), (44.4, -50)]), 1.6)] + [(3, np.array([(39.6, q), (49.6, q)]), 1.0) for q in (10, 2, -6, -14, -22, -30, -38, -46)]
    W += [(4, np.array([(52, 17), (56, 9), (54, 0), (55.5, -9), (55, -18), (55, -26), (57, -35), (54, -43), (55, -52)]), 1.4), (4, loop(HORSE, 3.0), 1.1)]
    for k in range(4):
        for zo, s in STAIR[k]: o = uw(k, zo); a = np.linspace(-.1, np.pi / 2 + .35, 24); W.append((k + 1, np.stack([o + RS * np.sin(a), zo + s * (RS - RS * np.cos(a))], 1), WS + .9)); W.append((k, np.array([(o - 1.6, zo), (o, zo)]), 1.9))
    return W
PAVED = (0, 2, 3, 4, 7, 9, 11, 12, 13, 14, 16, 22, 33)                                                      # ways() のうち石を敷く道（欄干沿い・噴水と東屋の輪・階段へ渡る道）。残りは砂紋の道
DISC = [(1, FTN, 4.5), (1, SUND, 2.5), (1, PAV, 3.6), (2, KNOT, 1.0), (4, HORSE, 2.4)] + [(k, (U0 + STEP * (k + 1) - .35, c), r + .2) for k in range(4) for c, r in BAST[k]]
CELLR = .10; UL, ZL = 4.0, -56.0; NU, NZ = 600, 790
def raster():
    """升目ごとに：床の段 T、小径までの距離 D(縁で0、外が正)、花壇の内側への深さ E、花壇の番号 B"""
    u = UL + np.arange(NU) * CELLR; z = ZL + np.arange(NZ) * CELLR; U, Z = np.meshgrid(u, z, indexing='ij'); X = U + px(Z); T = tier(U, Z); D = np.full(U.shape, 9.0); V = np.full(U.shape, 9.0)
    for i_, (k, P, w) in enumerate(ways()):
        P = np.asarray(P, float); L = np.linalg.norm(np.diff(P, axis=0), axis=1).sum(); Q = spline(P, max(int(L / .12), 8)); m = T == k; d, _ = cKDTree(np.c_[Q[:, 0] + px(Q[:, 1]), Q[:, 1]]).query(np.c_[X[m], Z[m]]); D[m] = np.minimum(D[m], d - w / 2)
        if i_ in PAVED: V[m] = np.minimum(V[m], d - w / 2 + .10)
    for k, c, r in DISC: m = T == k; D[m] = np.minimum(D[m], np.hypot(X[m] - c[0] - px(c[1]), Z[m] - c[1]) - r)
    for k, c, r in DISC[:2] + DISC[2:]: m = T == k; V[m] = np.maximum(V[m], r - .10 - np.hypot(X[m] - c[0] - px(c[1]), Z[m] - c[1]))          # 円い広場には自前の舗装がある
    edge = np.min([np.abs(U - uw(k, Z)) for k in range(4)], 0); D = np.minimum(D, edge - .42); D = np.minimum(D, U - 5.40 - .30 * np.sin(Z * 1.1) * np.sin(Z * .37 + 1)); D = np.minimum(D, np.hypot(X - 4.4, Z - 1.5) - 2.6); D = np.minimum(D, np.minimum(18.5 - Z, Z + 51.0)); D = np.minimum(D, UO(Z) - .9 - U)
    D = gaussian_filter(D, 1.6); bed = D > .10; bed &= gaussian_filter(bed.astype(float), 4) > .30; B, n = label(bed); a = np.bincount(B.ravel(), minlength=n + 1) * CELLR ** 2; B[a[B] < .5] = 0; E = edt(B > 0) * CELLR; V = np.maximum(gaussian_filter(V, 1.2), E * .8 - .02); return dict(U=U, Z=Z, X=X, T=T, D=D, E=E, B=B, n=n, area=a, V=V)
G = raster()
_F2 = {}
def samp(k, u, z, order=1):
    if k not in _F2: _F2[k] = G[k].astype(np.float32)
    u, z = np.broadcast_arrays(np.asarray(u, float), np.asarray(z, float)); return map_coordinates(_F2[k], [((u - UL) / CELLR).ravel(), ((z - ZL) / CELLR).ravel()], order=order, mode='nearest').reshape(u.shape).astype(float)
def relief(u, z):
    """花壇の盛り上がりと、小径の砂の風紋"""
    e = samp('E', u, z); P = np.stack([u, 0 * np.asarray(u, float), z], -1).reshape(-1, 3); b = ss(.02, .35, e) * .10 + ss(.3, 2.2, e) * .20; n = fbm(P, .9, 3, 5).reshape(np.shape(u)); return b * (1 + .5 * n) + .012 * n + rip(u, z)[0]
def rip(u, z):
    """(高さ, 道の砂紋の相 -1..1×強さ, 花壇の鋤き目の相×強さ)。砂紋は流れに直交し、所々で消える。鋤き目は縁石に平行"""
    u, z = np.broadcast_arrays(np.asarray(u, float), np.asarray(z, float)); P = np.stack([u, 0 * u, z], -1).reshape(-1, 3); w = fbm(P, .35, 3, 91).reshape(u.shape); m = ss(-.16, .10, fbm(P, .28, 2, 92)).reshape(u.shape); e = samp('E', u, z); v = samp('V', u, z); ph = (z * .92 + u * .40 + 1.5 * w) * 2 * np.pi / .46
    a = (np.sin(ph) + .28 * np.sin(2 * ph + .8)) * m * (1 - ss(.0, .08, e)) * ss(-.10, .12, v); f = np.sin((e + .10 * w) * 2 * np.pi / .33) * ss(.22, .45, e) * ss(-.12, .12, fbm(P, .5, 2, 93)).reshape(u.shape); return .023 * a + .022 * f, a, f
def lift(u, z):
    """敷地の縁で床を地面の下へ沈める"""
    u, z = np.broadcast_arrays(np.asarray(u, float), np.asarray(z, float)); n = fbm(np.stack([u, 0 * u, z], -1).reshape(-1, 3), .33, 3, 71).reshape(u.shape)
    return ss(4.6, 5.5, u) * ss(19.8, 18, z) * ss(-51.9, -50, z + 1.6 * n + .4) * ss(75.0, 67.5, u + 7 * n)                # 縁の線は波打たせる（直線の継ぎ目を見せない）
def reef_y(x, z):
    """3d 礁の床：ground() に薄い岩棚と砂を重ねた自前の面。縁は地面の下へ沈む（他区画の海底との隙間を残さない）"""
    x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); u = x - px(z); P = np.stack([x, 0 * x, z], -1).reshape(-1, 3); n = fbm(P, .16, 4, 61).reshape(x.shape); c = fbm(P, .9, 4, 62).reshape(x.shape); e = np.min([(u - 5.6) / 1.6, (-50.0 - z) / 1.6, (z + 95) / 3.5], 0); e = np.clip(e, 0, 1); e = e * e * (3 - 2 * e); g = ground(x, z); y = g + .10 + (.55 * np.maximum(n, -.1) + .10 * c) * ss(-51, -56, z)
    # 崖の岩棚：傾いた所だけ、水平に近い棚と立った面へ段をつける（棚の厚みは場所で変わる）
    e1 = 1.6; sl = np.hypot(ground(x + e1, z) - ground(x - e1, z), ground(x, z + e1) - ground(x, z - e1)) / (2 * e1); T_ = 1.25 + .8 * fbm(P, .07, 2, 64).reshape(x.shape); q = (y + .8 * n + .22 * c) / T_ + 40; f = q % 1; st = (np.floor(q) + ss(.30, .95, f) - 40) * T_ - .8 * n - .22 * c; ew = ss(74.5, 63, u + 11 * n + 3 * c); w = ew * ss(.28, .62, sl) * ss(5.8, 9.0, u) * ss(1.1, 2.8, np.abs(x - (15.2 - .12 * (z + 52)))); h = np.maximum(g + .08, y * (1 - w) + (st + .42) * w); y = g + (h - g) * ew - .16 * (1 - ew) - 4.5 * (1 - e) - 1.8 * ss(72.5, 76, u)
    b = ss(-50.0, -50.7, z) * ss(-60, -56, z) * ss(70, 64, u) * ss(6.5, 9, u); return np.where(b > 0, np.maximum(y, sea(x, z)[0] + .06 - 1.5 * (1 - b)), y) if np.any(b > 0) else y        # 段の床と礁の床の継ぎ目で、隣の海底が顔を出さないように持ち上げる
def fh(x, z, k=None):
    """床の高さ（正本）：段の床と礁の床の高い方"""
    h = _fh(x, z, k); x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); m = z < -49.9
    if k is None and np.any(m): h = np.where(m, np.maximum(h, reef_y(x, np.minimum(z, -49.9))), h)
    return h
def _fh(x, z, k=None):
    x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); u = x - px(z); t = tier(u, z) if k is None else np.broadcast_to(k, u.shape); h = np.zeros(u.shape)
    for q in range(5):
        m = t == q
        if m.any(): h[m] = base(q, u[m], z[m])
    l = lift(u, z); return h + .06 * l - .10 * (1 - l) + relief(u, z) * l * (z > -56) - 1.8 * (ss(72.5, 75.6, u) if np.all(z > -20) else ss(78.5, 81.6, u) * ss(-20, -26, z) + ss(72.5, 75.6, u) * ss(-26, -20, z)) - 1.2 * ss(-51.2, -52.2, z)
_SEA = None
def sea(x, z):
    """他区画（S6）の海底の高さと色。cache/s6_seabed があれば光線で写し取り、無ければ ground() と砂の既定色"""
    global _SEA
    if _SEA is None:
        gu, gz = np.arange(4, 92, .5), np.arange(44, -100, -.5); f = path('s6_seabed'); q = os.path.join(CACHE, 's3_sea.npz'); key = os.path.getmtime(f) + .5 if os.path.exists(f) else 0
        if key and os.path.exists(q) and float(np.load(q)['key']) == key: H = np.load(q)['H']
        else:
            Z, U = np.meshgrid(gz, gu, indexing='ij'); X = U + px(Z); g = ground(X, Z); H = np.concatenate([g[..., None], np.broadcast_to([.79, .455, .455], g.shape + (3,))], -1)
            if key: h = drop([dict(file='s6_seabed', mats=['sand', 'rock'])], X, Z); ok = (h['t'] > 0).reshape(g.shape); H = np.where(ok[..., None], np.concatenate([h['p'][:, 1:2], h['c']], 1).reshape(g.shape + (4,)), H)
            np.savez(q, key=key, H=H)
        _SEA = (gu, gz, H)
    gu, gz, H = _SEA; x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); c = [((gz[0] - z) / .5).ravel(), ((x - px(z) - gu[0]) / .5).ravel()]; V = [map_coordinates(H[..., i], c, order=1, mode='nearest').reshape(x.shape) for i in range(4)]; return V[0], np.stack(V[1:], -1)
def fhs(x, z): """自分の床と隣の海底の、見えている方"""; x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); f = fh(x, z); return np.where((x - px(z) > 58) | (z > 16.5), np.maximum(f, sea(x, z)[0]), f)
def W(u, z): return np.stack([np.asarray(u) + px(z), np.asarray(z, float)], -1)
def iso(F, lv):
    """升目の等高線を鎖にして返す（(i,j) 座標の点列の列）"""
    A = F > lv; seg = {}
    def cross(a, b): t = (lv - F[a]) / (F[b] - F[a]); return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
    I, J = np.nonzero((A[:-1, :-1] != A[1:, :-1]) | (A[:-1, :-1] != A[:-1, 1:]) | (A[:-1, :-1] != A[1:, 1:])); nxt = {}; pos = {}
    for i, j in zip(I, J):
        c = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]; e = []
        for q in range(4):
            a, b = c[q], c[(q + 1) % 4]
            if A[a] != A[b]: k = (min(a, b), max(a, b)); pos.setdefault(k, cross(*k)); e.append((k, A[a]))
        if len(e) == 2: pr = [(e[0], e[1])]
        elif len(e) == 4: pr = [(e[0], e[1]), (e[2], e[3])]
        else: continue
        for a, b in pr: s, t = (a, b) if a[1] else (b, a); nxt[s[0]] = t[0]
    out = []; used = set(); tails = set(nxt.values()); starts = [k for k in nxt if k not in tails] + list(nxt)
    for k in starts:
        if k in used: continue
        L = [k]; used.add(k)
        while L[-1] in nxt and nxt[L[-1]] not in used: L.append(nxt[L[-1]]); used.add(L[-1])
        closed = nxt.get(L[-1]) == L[0]; Q = np.array([pos[q] for q in L])
        if len(Q) > 12: out.append((np.concatenate([Q, Q[:1]]) if closed else Q, closed))
    return out
if __name__ == '__main__':
    from PIL import Image
    a = G; im = np.zeros(a['U'].shape + (3,)); im[:] = [230, 215, 200]; rg = np.random.default_rng(1); c = rg.uniform(80, 220, (a['n'] + 1, 3)); m = a['B'] > 0; im[m] = c[a['B'][m]]; e = np.min([np.abs(a['U'] - uw(k, a['Z'])) for k in range(4)], 0) < .2; im[e] = [120, 60, 60]; Image.fromarray(im.transpose(1, 0, 2)[::-1][::-1].astype(np.uint8)).save('out/s3_plan.png'); print('花壇', len(np.unique(a['B'])) - 1, '面積', a['area'][1:].sum())

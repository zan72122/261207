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
def base(k, u, z):
    """花壇と小径を除いた段の床：擁壁まで土を盛る"""
    g = ground(u + px(z), z); L = level(k, z); rim = U0 + STEP * k + 8.0; t = ss(rim - 1.0, rim + .6, u) * (1 if k < 4 else 1 - ss(60.6, 63.8, u)); return g * (1 - t) + np.maximum(g, L) * t              # 最後の段の外は岩組みの土手で地面へ下る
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
DISC = [(1, FTN, 4.5), (1, SUND, 2.5), (1, PAV, 3.6), (2, KNOT, 1.0), (4, HORSE, 2.4)] + [(k, (U0 + STEP * (k + 1) - .35, c), r + .2) for k in range(4) for c, r in BAST[k]]
CELLR = .10; UL, ZL = 4.0, -56.0; NU, NZ = 600, 790
def raster():
    """升目ごとに：床の段 T、小径までの距離 D(縁で0、外が正)、花壇の内側への深さ E、花壇の番号 B"""
    u = UL + np.arange(NU) * CELLR; z = ZL + np.arange(NZ) * CELLR; U, Z = np.meshgrid(u, z, indexing='ij'); X = U + px(Z); T = tier(U, Z); D = np.full(U.shape, 9.0)
    for k, P, w in ways():
        P = np.asarray(P, float); L = np.linalg.norm(np.diff(P, axis=0), axis=1).sum(); Q = spline(P, max(int(L / .12), 8)); m = T == k; d, _ = cKDTree(np.c_[Q[:, 0] + px(Q[:, 1]), Q[:, 1]]).query(np.c_[X[m], Z[m]]); D[m] = np.minimum(D[m], d - w / 2)
    for k, c, r in DISC: m = T == k; D[m] = np.minimum(D[m], np.hypot(X[m] - c[0] - px(c[1]), Z[m] - c[1]) - r)
    edge = np.min([np.abs(U - uw(k, Z)) for k in range(4)], 0); D = np.minimum(D, edge - .42); D = np.minimum(D, U - 5.40 - .30 * np.sin(Z * 1.1) * np.sin(Z * .37 + 1)); D = np.minimum(D, np.hypot(X - 4.4, Z - 1.5) - 2.6); D = np.minimum(D, np.minimum(18.5 - Z, Z + 51.0)); D = np.minimum(D, 60.0 + .5 * np.sin(Z * .43) - U)
    D = gaussian_filter(D, 1.6); bed = D > .10; bed &= gaussian_filter(bed.astype(float), 4) > .30; B, n = label(bed); a = np.bincount(B.ravel(), minlength=n + 1) * CELLR ** 2; B[a[B] < .5] = 0; E = edt(B > 0) * CELLR; return dict(U=U, Z=Z, X=X, T=T, D=D, E=E, B=B, n=n, area=a)
G = raster()
_F2 = {}
def samp(k, u, z, order=1):
    if k not in _F2: _F2[k] = G[k].astype(np.float32)
    u, z = np.broadcast_arrays(np.asarray(u, float), np.asarray(z, float)); return map_coordinates(_F2[k], [((u - UL) / CELLR).ravel(), ((z - ZL) / CELLR).ravel()], order=order, mode='nearest').reshape(u.shape).astype(float)
def relief(u, z):
    """花壇の盛り上がりと、小径の砂の風紋"""
    e = samp('E', u, z); P = np.stack([u, 0 * np.asarray(u, float), z], -1).reshape(-1, 3); b = ss(.02, .35, e) * .10 + ss(.3, 2.2, e) * .20; n = fbm(P, .9, 3, 5).reshape(np.shape(u)); r = np.sin((np.asarray(z) * .8 + np.asarray(u) * .6 + 1.2 * n) * 17) * .006 * (1 - ss(.0, .2, e)); return b * (1 + .5 * n) + r + .012 * n
def lift(u, z):
    """敷地の縁で床を地面の下へ沈める"""
    u, z = np.broadcast_arrays(np.asarray(u, float), np.asarray(z, float)); n = fbm(np.stack([u, 0 * u, z], -1).reshape(-1, 3), .33, 3, 71).reshape(u.shape)
    return ss(4.6, 5.5, u) * ss(19.8, 18, z) * ss(-51.9, -50, z + 1.6 * n - .3) * ss(65.6, 63.4, u + 2.6 * n)                # 縁の線は波打たせる（直線の継ぎ目を見せない）
def reef_y(x, z):
    """3d 礁の床：ground() に薄い岩棚と砂を重ねた自前の面。縁は地面の下へ沈む（他区画の海底との隙間を残さない）"""
    x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); u = x - px(z); P = np.stack([x, 0 * x, z], -1).reshape(-1, 3); n = fbm(P, .16, 4, 61).reshape(x.shape); c = fbm(P, .9, 4, 62).reshape(x.shape); e = np.min([(u - 5.6) / 1.6, (66.6 + 3.0 * n - u) / 3.0, (-50.0 - z) / 1.6, (z + 95) / 3.5], 0); e = np.clip(e, 0, 1); e = e * e * (3 - 2 * e); g = ground(x, z); y = g + .10 + (.55 * np.maximum(n, -.1) + .10 * c) * ss(-51, -56, z)
    # 崖の岩棚：傾いた所だけ、水平に近い棚と立った面へ段をつける（棚の厚みは場所で変わる）
    e1 = 1.6; sl = np.hypot(ground(x + e1, z) - ground(x - e1, z), ground(x, z + e1) - ground(x, z - e1)) / (2 * e1); T_ = 1.25 + .8 * fbm(P, .07, 2, 64).reshape(x.shape); q = (y + .8 * n + .22 * c) / T_ + 40; f = q % 1; st = (np.floor(q) + ss(.30, .95, f) - 40) * T_ - .8 * n - .22 * c; w = ss(.28, .62, sl) * ss(5.8, 9.0, u) * ss(1.1, 2.8, np.abs(x - (15.2 - .12 * (z + 52)))); return np.maximum(g + .08, y * (1 - w) + (st + .42) * w) - 4.5 * (1 - e)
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
    l = lift(u, z); return h + .06 * l - .10 * (1 - l) + relief(u, z) * l * (z > -56)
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

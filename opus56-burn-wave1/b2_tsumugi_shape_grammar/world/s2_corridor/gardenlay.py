"""配置：門・大階段・庭の骨格と散歩道、珊瑚垣の迷路、養い床、撒き物、痕跡と物語。G は gen.py の名前空間。"""
from garden import *
from scipy.spatial import cKDTree
OBST = []                                        # 撒き物が避ける円 (x, z, r)
def free(X, m=0.0):
    k = np.ones(len(X), bool)
    for x, z, r in OBST: k &= np.hypot(X[:, 0] - x, X[:, 1] - z) > r + m
    return k
def gy(x, z): return float(ground(x, z))
def on_ground(X, yaw, s, sink=.0, tilt=1.0):
    """地面の点列へ：法線へ tilt だけ傾け、sink×倍率 だけ埋める"""
    X = np.asarray(X, float); s = np.broadcast_to(s, (len(X),)); y = np.minimum(bed(X[:, 0], X[:, 1]), bed(X[:, 0], X[:, 1] + .1 * s)); e = .22 * np.maximum(s, .8); x, z = X.T; n = np.stack([(bed(x - e, z) - bed(x + e, z)) / (2 * e), 0 * x + 1, (bed(x, z - e) - bed(x, z + e)) / (2 * e)], 1); n = norm(norm(n) * [tilt, 1, tilt]); return TRSn(np.stack([X[:, 0], y - sink * s, X[:, 1]], 1), yaw, s, n)
def lay(b, g, rg, G):
    K, Tn, Rt, NB, loc, frame, node, tint = (G[k] for k in ('K', 'Tn', 'Rt', 'NB', 'loc', 'frame', 'node', 'tint')); yawT = lambda i: np.degrees(np.arctan2(-Tn[i, 0], -Tn[i, 2]))
    # ---- 門塔（終端）
    o = K[NB] + Tn[NB] * 1.75; yw = yawT(NB); S = Scope(o, yaw=yw)
    @g.rule('門')
    def _(g, s): b.put('門', s.M()); [(b.put('門塔', s.sub(x=x, y=-.05).M(), tint(h, .012)), [b.put(n, mul(s.sub(x=x, y=-.05).M(), m)) for n, m in WIN]) for x, h in ((-4.45, 30), (4.45, 60))]; [b.put('扉', mul(s.sub(x=x * 1.74, z=-.2).M(), TRS(R=rot([0, 1, 0], 68 if x < 0 else 112)))) for x in (-1, 1)]; [b.put('燈柱', TRS([(q := s.at(x, 0, 3.6))[0], gy(q[0], q[2]) - .04, q[2]], yw, 1.15)) for x in (-3.9, 3.9)]; [b.put(f'鉢{j}', TRS([(q := s.at(x, 0, 3.0))[0], min(gy(q[0] + a, q[2] + c) for a in (-.4, 0, .4) for c in (-.4, 0, .4)) - .03, q[2]], yw, 1.5)) for j, x in ((0, -2.9), (2, 2.9))]
    g('門', S)
    # ---- 大階段：柱間 8 の左から庭へ。踏面 .30 蹴上 .18、途中に踊り場
    i = 8; c = (K[i] + K[i + 1]) / 2; l = -norm(Rt[i] + Rt[i + 1]); R = np.stack([np.cross([0, 1., 0], l), [0, 1., 0], l], 1); st = [(0., 0.), (.9, 0.)]; z, y = .9, 0.; o = c + l * 3.2 + [0, -.02, 0]; n = 0
    W3 = lambda x, y, z: o + R @ np.array([x, y, z])
    while y + o[1] > gy(*W3(0, 0, z)[[0, 2]]) + .12 and n < 80: y -= .18; st += [(z, y), (z + .30, y)]; z += .30; n += 1; (n in (22, 44)) and st.append((z + 2.0, y)); z += 2.0 if n in (22, 44) else 0
    Z = z; br = [(0, 0.), (.9, 0.)] + [q for m in (22, 44) if m < n for q in [(.9 + .3 * m + 2.0 * (m > 22), -.18 * m), (.9 + .3 * m + 2.0 * (m > 22) + 2.0, -.18 * m)]] + [(Z, y)]; pit = lambda d: np.interp(d, *np.array(br).T); st = np.array(st); wd = lambda z: 2.0 + 1.5 * ss(Z - 3.2, Z, z) ** 2; k = Kit(); prof = []
    for (z0, y0), (z1, y1) in zip(st[:-1], st[1:]):
        if y1 == y0: prof += [(z0 + .0, y0 - .012), (z0 + .012, y0), (z1 + .02, y0), (z1 + .035, y0 - .015), (z1 + .035, y0 - .045), (z1 + .0, y0 - .06)]
    prof = np.array(prof); u = np.linspace(-1, 1, 25); X, J = np.meshgrid(u, np.arange(len(prof)), indexing='ij'); q = prof[J]; wear = .014 * np.exp(-(X / .45) ** 2) * (np.arange(len(prof))[J] % 6 < 4); P = np.stack([X * wd(q[..., 0]), q[..., 1] - wear, q[..., 0]], -1).reshape(-1, 3); M = np.c_[R, o]; k.add((xf(P, M), tri_grid(25, len(prof))[:, ::-1]), 'tile', paint(P, (.905, .034, 45), (.80, .085, 15), np.maximum(np.abs(X.ravel()) ** 6, .85 * np.isin(np.arange(len(prof))[J].ravel() % 6, (3, 4, 5))), f=.6, seed=111))
    zs = np.linspace(0, Z, 220); top = pit(zs)
    for s in (-1, 1):                            # 側壁：地面まで石積み、上に笠木と欄干
        w = s * (wd(zs) + .22); g0 = np.array([gy(*W3(a, 0, d)[[0, 2]]) for a, d in zip(w, zs)]) - o[1] - .5; V = np.linspace(0, 1, 90); Y = g0[:, None] + (top + .02 - g0)[:, None] * V[None]; Zz = zs[:, None] + 0 * Y; row = np.floor(-Y / .42); e = np.minimum(np.minimum((Zz / .9 + .5 * (row % 2)) % 1, 1 - (Zz / .9 + .5 * (row % 2)) % 1) * .9, np.minimum((-Y) % .42, .42 - (-Y) % .42)); jn = 1 - ss(0, .03, e); Gd = np.stack([w[:, None] - s * .03 * jn, Y, Zz], -1).reshape(-1, 3); I = tri_grid(220, 90); k.add((xf(Gd, M), I if s < 0 else I[:, ::-1]), 'pearl', paint(Gd, (.880, .036, 335), (.80, .06, 330), jn.ravel() * .7, dL=.03, seed=112))
        path = np.stack([s * (wd(zs) + .12), top + .02, zs], 1); p, j = sweep(path, mold((-.17, -.42), (.17, -.06), (.17, .06), arc((.15, .07), .03, -45, 90, 4), arc((-.15, .07), .03, 90, 225, 4))[::-1], up=(0, 1, 0)); k.add((xf(p, M), j), 'pearl', (.905, .028, 65)); p, j = sweep(path + [0, .80, 0], mold(arc((.06, 0), .07, -90, 90, 8), arc((-.06, 0), .07, 90, 270, 8))[::-1], up=(0, 1, 0)); k.add((xf(p, M), j), 'pearl', (.91, .030, 40))
        for d in np.arange(.45, Z - .2, .34): h = pit(d); b.put('欄', TRS(W3(s * (wd(d) + .12), h + .075, d), 0, 1))
        for d in (0.05, *[np.interp(-.18 * m, -top[::-1] * -1, zs[::-1]) for m in ()], Z): b.put('親柱', np.c_[R, W3(s * (wd(d) + .14), np.interp(d, zs, top) + .02, d)])
        for m in (22, 44):
            if m < n: d = .9 + .3 * m + 2.0 * (m > 22) + 1.0; b.put('親柱短', np.c_[R, W3(s * (wd(d) + .06), np.interp(d, zs, top) + .02, d)])
    b.obj(k.save('stair')[0]); foot = W3(0, 0, Z); [OBST.append((*W3(0, 0, d)[[0, 2]], 3.0)) for d in np.arange(0, Z, 1.5)]; print('階段', n, '段 足元', foot.round(1))
    # ---- 円堂（基壇・八本の柱・八つのアーチ・丸屋根）と東屋
    @g.rule('円堂')
    def _(g, s):
        b.put('円堂_基', s.M()); q = s.polar(8, r=4.45, a0=22.5); [G['column'](['bundle', 'conch'][j % 2], p.M()) for j, p in enumerate(q)]
        for j in range(8): b.put(f"弧{[0, 2][j % 2]}", G['between'](q[(j + 1) % 8].o, q[j].o, BAY, HC))
        b.put('円堂_上', s.sub(y=HC + TOP - .05).M()); b.put('水盤', s.M(k=1.35)); [b.put('長椅子', p.M(k=1)) for p in s.polar(8, r=3.5, a0=0)[1::2]]; b.put('燈籠', s.sub(y=HC + TOP + 1.4).M(k=2.2))
    @g.rule('東屋')
    def _(g, s):
        v = s.a['v']; b.put('東屋_基', s.M()); [G['column'](['braid', 'net', 'vine'][v], p.M(k=.52)) for p in s.polar(6, r=1.72, a0=30)]; b.put(f'東屋{v}', s.sub(y=HC * .52 - .06 * (v == 2)).M(), tint(g.rg.uniform(0, 80), .012)); b.put('長椅子', s.sub(z=-.9).M(k=.85)); b.put('燈籠', s.sub(y=HC * .52 + .75).M(k=.9)); [b.put(f'鉢{int(g.rg.integers(3))}', s.sub(x=x, z=2.05, y=-.17).M(k=.8)) for x in (-1.1, 1.1)]
    def seat(x, z, r, up=.55): a = np.linspace(0, 6.28, 25); q = ground(x + r * np.sin(a), z + r * np.cos(a)); OBST.append((x, z, r + .6)); return np.array([x, max(q.max() - .15, gy(x, z) + up), z])
    g('円堂', Scope(seat(-30, -131, 5.6), yaw=20)); arb = [(-27.5, -33, 0), (-62, -4, 1), (-60, -31, 2), (-37, -70, 0), (-23.5, -118, 1)]
    for x, z, v in arb: g('東屋', Scope(seat(x, z, 2.75), yaw=float(np.degrees(np.arctan2(-2 - x, 9 - z)))), v=v)
    # ---- 巻き貝の塔：谷底と斜面に。候補をポアソンで撒き、骨格の三つは全景の柱の間に立つ所
    tw = [(-25.5, -76, 2), (-21.5, -89, 0), (-46, -68, 1), (-54, -119, 0), (-23, -8, 1), (-68, -52, 0), (-57, -88, 2)]
    for j, (x, z, v) in enumerate(tw): p = np.array([x, gy(x, z) + .3, z]); b.put(f'塔{v}', TRS(p, float(np.degrees(np.arctan2(-2.6 - x, 9.2 - z))) + g.rg.uniform(-25, 25), g.rg.uniform(.92, 1.12) * (1.35 if j == 2 else 1)), tint(g.rg.uniform(0, 360), .014)); OBST.append((x, z, 4.6))
    # ---- 珊瑚垣の迷路：貝の渦に見立てた同心円。輪ごとの部屋を全域木（穴掘り法）で一筆につなぎ、残った境に垣を植える
    mx, mz = -46.5, -15.; r0, dr = 2.35, 1.74; nc = [1, 8, 16, 16, 32]; rad = lambda j: r0 + dr * j; TAU = 2 * np.pi; seen = {(0, 0)}; opened = set(); stk = [(0, 0)]
    def nb_(j, i):
        o = [] if j == 0 else [(j, (i + 1) % nc[j]), (j, (i - 1) % nc[j]), (j - 1, i * nc[j - 1] // nc[j])]; return o + ([(j + 1, a) for a in range(nc[j + 1]) if a * nc[j] // nc[j + 1] == i] if j + 1 < len(nc) else [])
    while stk:
        N = [q for q in nb_(*stk[-1]) if q not in seen and not (stk[-1] == (0, 0) and len(opened))]
        if not N: stk.pop(); continue
        q = N[g.rg.integers(len(N))]; opened.add(frozenset((stk[-1], q))); seen.add(q); stk.append(q)
    J_ = len(nc) - 1; ent = [int((np.arctan2(x - mx, z - mz) % TAU) / TAU * nc[J_]) for x, z in ((-37.5, -16.8), (-55.6, -13))]; Mz = []      # Mz：(x, z, 向き, 長さ, 輪)
    def bar(p, q, j): Mz.append((*(p + q) / 2, np.degrees(np.arctan2(-(q - p)[1], (q - p)[0])), np.linalg.norm(q - p), j))
    pol = lambda r, a: np.array([mx + r * np.sin(a), mz + r * np.cos(a)])
    for j in range(J_ + 1):
        n = nc[min(j + 1, J_)]
        for i in range(n):                       # 輪の壁
            if (i in ent) if j == J_ else frozenset(((j, i * nc[j] // n), (j + 1, i))) in opened: continue
            m = max(1, round(rad(j) * TAU / n / 1.55)); a = (i + np.arange(m + 1) / m) * TAU / n; [bar(pol(rad(j), u), pol(rad(j), v), j) for u, v in zip(a[:-1], a[1:])]
        if j:
            for i in range(nc[j]):               # 輪を仕切る壁
                if frozenset(((j, i), (j, (i + 1) % nc[j]))) not in opened: a = (i + 1) * TAU / nc[j]; bar(pol(rad(j - 1) + .25, a), pol(rad(j) - .25, a), j)
    Mz = np.array(Mz); hue = fbm(np.stack([Mz[:, 0], 0 * Mz[:, 0], Mz[:, 1]], -1), .13, 2, 17) * 5.5 + g.rg.normal(0, .45, len(Mz)) + 1.5; v = np.clip(np.round(hue), 0, 3).astype(int); h = g.rg.uniform(.84, 1.06, len(Mz)) * (1 + .10 * (Mz[:, 4] == J_)) - .10 * (Mz[:, 4] == 0)
    for j in range(4):
        T = []
        for (x, z, a, L_, _), k in zip(Mz[v == j], h[v == j]): c, s = np.cos(np.radians(a)), np.sin(np.radians(a)); e = L_ / 2; dy = (gy(x + e * c, z - e * s) - gy(x - e * c, z + e * s)) / L_; T.append(mul(np.c_[np.stack([np.array([c, dy, -s]), [0, 1., 0], [s, 0, c]], 1), [x, gy(x, z) - .14, z]], TRS(R=np.diag([(L_ + .12) / 1.6, k, 1.]))))
        if T: b.put(f'垣{j}', np.stack(T), tint(20, .010))
    for i in ent: a = (i + .5) * TAU / nc[J_]; p = pol(rad(J_), a); b.put('垣門', TRS([p[0], min(gy(*pol(rad(J_), a + d)) for d in (-.1, 0, .1)) - .04, p[1]], np.degrees(a), 1.12)); [b.put('鉢0', TRS([q[0], gy(*q) - .04, q[1]], 40, .95)) for q in (pol(rad(J_) + .75, a + d) for d in (-.155, .155))]
    OBST.extend([(*pol(r, a), 1.0) for r in (0, 1.6, 3.2, 4.9, 6.6, 8.3, 9.2) for a in np.linspace(0, TAU, 1 + int(r * 6.3 / 1.2))]); OBST.extend([(*pol(r, (i + .5) * TAU / nc[J_]), 1.1) for i in ent for r in (10.2, 11.4)]); b.put('大貝', TRS([mx, gy(mx, mz), mz], 60, .9)); [b.put('燈柱', TRS([mx + s * 1.5, gy(mx + s * 1.5, mz + .7) - .03, mz + .7])) for s in (-1, 1)]
    for j in range(1, J_ + 1):                   # 垣の裾に寄る花と貝（通り道の真ん中は空ける）
        for a in np.arange(0, TAU, 1.5 / rad(j)):
            if g.rg.random() < .55: q = pol(rad(j) - .50 + g.rg.uniform(-.06, .06), a + g.rg.uniform(-.1, .1)); b.put(['花0', '花1', '花3', '貝0', '貝2', '珠2', '貝4'][g.rg.integers(7)], on_ground(q[None], g.rg.uniform(0, 360, 1), g.rg.uniform(.65, 1.0), .02, .6), tint(g.rg.uniform(0, 360), .02))
    # ---- 養い床：斜面を下る貝皿の棚。等高線に沿う列 → 皿 → 蛤と真珠
    b.obj(cascade().save('casc', 60)[0]); PC, PR = pools()[:2]; C0 = poisson([-51, -121], [-25, -98], .85, 60000, 11); Y0, d0, i0_, _ = terrace(C0[:, 0], C0[:, 1]); q = np.stack([terrace(C0[:, 0] + a, C0[:, 1] + c)[0] for a, c in ((.3, 0), (-.3, 0), (0, .3), (0, -.3))]); k = (i0_ >= 0) & (d0 < .82) & (np.abs(q - Y0).max(0) < .06); C0, Y0 = C0[k], Y0[k]; j0 = len(C0) - 1; C0[j0] = PC[-1] + [0, .75]; Y0[j0] = terrace(*C0[j0])[0]; v = g.rg.random(len(C0))
    for j, ((x, z), y) in enumerate(zip(C0, Y0)):
        if j == j0: b.put('大貝', TRS([x, y - .06, z], 12, 1.75)); continue
        if np.hypot(x - C0[j0, 0], z - C0[j0, 1]) < 2.4: continue
        if v[j] < .45: b.put('大貝', TRS([x, y - .02, z], g.rg.uniform(-50, 70), g.rg.uniform(.30, .62)), tint(g.rg.uniform(0, 360), .025))
        elif v[j] < .80: b.put(f'珠{j % 3}', TRS([x, y - .005, z], 40 * j, g.rg.uniform(1.2, 2.4)))
        else: b.put(['花0', '珊4', '貝3', '花1'][j % 4], TRS([x, y - .01, z], 70 * j, g.rg.uniform(1.0, 1.7)))
    OBST.extend([(x, z, r * 1.12) for (x, z), r in zip(PC, PR)]); print('養い床の貝と珠', len(C0), '大貝', C0[j0].round(1), round(Y0[j0], 2))
    # ---- 散歩道：骨格の折れ点を滑らかにつなぎ、三列の敷石・縁の貝・燈柱を along で
    f = foot; roads = [[(f[0], f[2]), (-31, -27.5), (-33.5, -36), (-36, -47), (-32, -60), (-41, -78), (-37, -95), (-25.5, -106), (-28, -115.5), (-37, -122.5), (-39.5, -131), (-32, -139.3), (-20, -139)], [(f[0], f[2]), (-32, -20), (-37.2, -17)], [(-33.5, -36), (-45, -34), (-57, -33.5)], [(-55.6, -13), (-60, -9), (-62, -6.4)]]; line = []; cr = None; road = Kit()
    for jr, q in enumerate(roads):
        q = np.array(q, float); C = spline(np.c_[q[:, 0], 0 * q[:, 0], q[:, 1]], 400); line.append(C[::4, [0, 2]])
        T_ = norm(np.gradient(C, axis=0)); w_ = np.array([-1.62, -1.56, -1.45, -.9, -.3, .3, .9, 1.45, 1.56, 1.62]); X_ = C[:, None, 0] - T_[:, None, 2] * w_; Z_ = C[:, None, 2] + T_[:, None, 0] * w_; g_ = np.maximum(ground(X_, Z_), ground(X_, Z_ + .2)); Y_ = g_ + np.array([-.25, .01, .045, .018, .012, .012, .018, .045, .01, -.25]); P_ = np.stack([X_, Y_, Z_], -1).reshape(-1, 3); road.add((P_, tri_grid(len(C), 10)[:, ::-1]), 'pearl', paint(P_, (.800, .062, 350), (.77, .085, 20), np.tile(np.abs(w_) > 1.4, len(C)).astype(float), f=1.4, seed=130))     # 砕いた貝殻の路床
        for s in along(C, .86):
            for u in (-.92, 0, .92):
                p = s.at(u + g.rg.uniform(-.07, .07), 0, g.rg.uniform(-.10, .10) + .3 * (u == 0)); X = p[[0, 2]][None]
                if g.rg.random() < .06 or not free(X, -.7 if jr else -.3)[0]: continue
                T = on_ground(X, g.rg.uniform(0, 360, 1), g.rg.uniform(.80, .98), -.04); w = np.linspace(0, 6.28, 9)[:-1]; ex, ez = .45 * np.sin(w), .45 * np.cos(w); m = T[0, :, 1] / np.linalg.norm(T[0, :, 1]); T[0, 1, 3] += max(0, float((ground(X[0, 0] + ex, X[0, 1] + ez) - (gy(*X[0]) - (m[0] * ex + m[2] * ez) / m[1])).max())); b.put(f'石{int(g.rg.integers(4))}', T, tint(g.rg.uniform(0, 90), .012, g.rg.uniform(.96, 1.03)))
        for s in along(C, .78):
            for u in (-1.62, 1.62):
                X = s.at(u, 0, 0)[[0, 2]][None]
                if g.rg.random() < .72 and free(X, -.3)[0]: b.put(f'貝{int(g.rg.choice([0, 1, 0, 5]))}', on_ground(X, g.rg.uniform(0, 360, 1), g.rg.uniform(.75, 1.05), .02), tint(g.rg.uniform(0, 360), .02))
        for s in along(C, 8.5):
            X = s.at(2.0 * (1 if s.a['i'] % 2 else -1), 0, 0)[[0, 2]][None]
            if free(X, .2)[0]: b.put('燈柱', on_ground(X, [0.], 1.0, .04, 0.)); OBST.append((*X[0], .5))
        if jr == 0: cr = C
    b.obj(road.save('road')[0]); LN = np.concatenate(line); tr = cKDTree(LN); 
    # ---- 物語(2d)：やどかりの行列。大きい順に、最初の東屋へ向かう
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(cr, axis=0), axis=1))]
    for j in range(9): s = 11.4 - j * .72 + .012 * j * j; p = np.array([np.interp(s, d, cr[:, a]) for a in (0, 2)]); t = np.array([np.interp(s + .3, d, cr[:, a]) for a in (0, 2)]) - p; b.put('やど', on_ground(p[None] + .12 * np.sin(j * 1.7), [np.degrees(np.arctan2(t[0], t[1]))], 1.25 * .87 ** j, .0), tint(j * 40, .03))
    # ---- 撒き物：小道の縁は花、くぼみは珊瑚と海藻、谷底は大ぶりに。小物の札ごとにポアソン
    lo, hi = [-75, -134], [-11.5, 12]; edge = lambda x, z: np.interp(z, K[::-1, 2], K[::-1, 0]) - 4.6; ok = lambda x, z: (x < edge(x, z)) & (gnormal(x, z)[..., 1] > .55); nz_ = lambda x, z, f, s: fbm(np.stack([x, 0 * x, z], -1), f, 3, s)
    def strew(names, r, n, keep, size, sink=.03, tl=.5, sd=0, t=.03, mg=.1):
        X = poisson(lo, hi, r, n, sd, keep=lambda x, z: keep(x, z) * ok(x, z)); X = X[free(X, mg)]; X = X[tr.query(X)[0] > 1.35 + mg]; v = rg.integers(len(names), size=len(X)); S = size[0] * (size[1] / size[0]) ** rg.random(len(X)) ** 1.5; T = on_ground(X, rg.uniform(0, 360, len(X)), S, sink, tl)
        for j, nme in enumerate(names):
            q = v == j
            if q.any(): h = rg.uniform(0, 360, q.sum()); c = lch(np.full(q.sum(), .9), t, h); b.put(nme, T[q], c / c.mean(1, keepdims=True) * rg.uniform(.95, 1.04, (q.sum(), 1)))
        return X
    near = lambda x, z: tr.query(np.stack([x, z], 1))[0]
    Xc = strew(['珊0', '珊1', '珊2', '珊4', '珊5', '珊6', '珊7', '珊8', '珊9'], lambda x, z: 1.5 + 1.8 * ss(-.1, .25, nz_(x, z, .09, 3)), 60000, lambda x, z: .10 + .9 * ss(.02, .22, nz_(x, z, .07, 5)), (1.0, 3.4), .03, .4, 21, .02, .4)
    strew(['花0', '花1', '花2', '花3'], .42, 160000, lambda x, z: ss(4.2, 1.6, near(x, z)) * ss(-.05, .2, nz_(x, z, .16, 6)) * .9 + .25 * ss(.18, .3, nz_(x, z, .12, 7)), (.9, 1.9), .02, .3, 22, .03)
    strew(['貝0', '貝1', '貝2', '貝3', '貝4', '貝5', '貝6', '珠0', '珠1', '片2'], 1.3, 30000, lambda x, z: .30 + .4 * ss(6, 2, near(x, z)), (.8, 2.4), .02, 1.0, 23, .03)
    strew(['藻0', '藻1', '藻2'], .8, 60000, lambda x, z: ss(.16, .32, nz_(x, z, .10, 8)) * .55, (1.0, 2.4), .03, .2, 24, .02)
    X = poisson(lo, hi, 7.0, 8000, 25, keep=lambda x, z: .9 * (gnormal(x, z)[..., 1] > .93) * ok(x, z)); X = X[free(X, .5)]; kd = dunes(X, 1.6 * 2.1 ** rg.random(len(X)) ** 1.5, rg); PILES.append(kd.g.arrays()[:2]); b.obj(kd.save('dunes', 60)[0]); print('砂だまり', len(X))
    for x, z, v in [(a, d, 0) for a, d, _ in tw] + arb:  # 塔と東屋の足元は花と貝の輪で受ける
        a = np.sort(rg.uniform(0, 6.28, 26)); r = rg.uniform(4.3, 5.2, 26) if v == 0 and (x, z) not in [(p, q) for p, q, _ in arb] else rg.uniform(3.2, 3.9, 26); X = np.stack([x + np.sin(a) * r, z + np.cos(a) * r], 1); T = on_ground(X, rg.uniform(0, 360, 26), rg.uniform(1.0, 2.0, 26), .02, .4); [b.put(['花0', '珊4', '花1', '貝5', '花3', '珊0'][rg.integers(6)], q) for q in T]
    # ================= 回廊の小物・痕跡・物語 =================
    r = g.rg
    for i in range(NB + 1):                      # 台座の貝の付着、足元の吹きだまり、軒の滴り
        for s in (-1, 1):
            p = node(i, s); yw = np.degrees(np.arctan2(Tn[i, 0], Tn[i, 2]))
            if r.random() < .42: a = r.integers(4) * 90; b.put(f'着{r.integers(3)}', mul(TRS(p, yw + a), TRS([r.uniform(-.1, .1), .11 + r.uniform(0, .02), .522], 0, .8)))
            if r.random() < .30: b.put(f'砂{r.integers(2)}', mul(TRS(p, yw + 180), TRS([-.15 * s, -.004, .62], 0, (.62, .55, .8))))
        if i < NB and r.random() < .4: s = r.choice([-1, 1]); M = G['between'](node(i, s), node(i + 1, s), BAY, HC, flip=s < 0); b.put(f'滴{r.integers(2)}', mul(M, TRS([r.uniform(-1.2, 1.2), TOP + .49, .345], 0, (.9, .9, .9))))
    F = lambda i, x, z: loc(i, x, 0, z)
    for i in range(NB):                          # 床の隅の小物：貝・真珠・海星・小さな破片（通り道は空ける）
        for _ in range(int(r.integers(2, 6))): x = r.choice([-1, 1]) * r.uniform(1.35, 1.8); b.put(r.choice(['貝0', '貝1', '貝2', '貝3', '貝4', '貝5', '貝6', '珠0', '珠1', '珠2']), loc(i, x, .001, r.uniform(-2.1, 2.1), r.uniform(0, 360), r.uniform(.55, .95)), tint(r.uniform(0, 360), .02))
    # 参道側の帯（基壇の際）：礁の小岩と砂の盛りを根元に持つ「株」にまとめ、株と株の間は空ける
    B, BS, s0 = [], [], .4; dk = np.r_[0, np.cumsum(np.linalg.norm(np.diff(K, axis=0), axis=1))]; at_ = lambda s_, u: np.array([np.interp(s_, dk, K[:, a] + Rt[:, a] * u) for a in (0, 2)]); dp = cKDTree(PATH[:, [0, 2]]); FAM = [('珊0', '珊8', '珊6'), ('藻0', '藻1', '珊4'), ('珊1', '珊7', '珊4'), ('藻0', '藻2', '珊8')]; nq = 0; done = False; sA = float(np.interp(2.0, -K[:14, 2], dk[:14]))     # sA=全景の左手前（z=-2）の株。蛤と巻き貝を必ず持つ
    while s0 < dk[13]:
        A_ = not done and s0 >= sA - 2.0; done |= A_; s0 = sA if A_ else s0; c = at_(s0, r.uniform(4.0, 4.4)); s0 += r.uniform(2.3, 4.6); w = r.uniform(.62, .95)
        if A_: print('左手前の株', c.round(2), '参道の軸から', round(float(dp.query(c)[0]), 2))
        if dp.query(c)[0] < 5.6 or np.hypot(*c) < 3: continue
        B.append(c); BS.append(w); fam = FAM[nq % 4]; nq += 1; h0 = r.uniform(0, 360); a0 = r.uniform(0, 6.28); put = lambda n_, a, d, k, sk, tl, t, yw=None: (lambda p: dp.query(p)[0] > 5.3 and b.put(n_, on_ground(p[None], r.uniform(0, 360, 1) if yw is None else yw, k, sk, tl), t))(c + np.array([np.sin(a), np.cos(a)]) * d)
        for j in range(r.integers(1, 3)): put(f'岩{r.integers(3)}', a0 + 2.6 * j, .16 + .30 * j, r.uniform(.42, .66) * (1 - .35 * j), -.03, .5, tint(h0, .02))
        for j in range(3): put(fam[j], a0 + 1.3 + 1.75 * j, r.uniform(.30, .46), [1.45, 1.05, .8][j] * r.uniform(.85, 1.1), .02, .25, tint(h0 + 25 * j, .02))
        if A_: put('貝5', .75, .62, 1.05, .0, .3, tint(20, .015), 38.); put('貝2', 1.9, .78, .95, .0, .3, tint(40, .015), 60.)
        for j in range(r.integers(4, 8)): put(r.choice(['花0', '花1', '花2', '花3', '貝2', '貝4', '貝5', '貝1', '珠0']), a0 + .9 * j + r.uniform(-.2, .2), r.uniform(.50, .82), r.uniform(.7, 1.15), .0, .4, tint(r.uniform(0, 360), .02))
    kd = dunes(np.array(B), np.array(BS), r); PILES.append(kd.g.arrays()[:2]); b.obj(kd.save('banks', 60)[0]); print('参道側の株', len(B))
    # 物語(2a)：長椅子に忘れられた貝の竪琴と、足元の割れ壺から床を転がる真珠
    b.put('長椅子', loc(3, -2.12, 0, -.30, 90)); b.put('竪琴', loc(3, -2.02, .455, -.62, 60, .95)); b.put('壺', loc(4, 1.25, 0, 1.4, 200, 1.0))
    # 痕跡・物語(2b)：柱7の破片が庭の側と床に散る。継いだ珊瑚の足元に小さな群れ
    for n_, x, z, a, s in (('片0', -1.35, .9, 25, 1), ('片2', -1.75, 1.7, 0, .7), ('片2', -.95, 1.5, 50, .45), ('片1', -1.2, .2, 130, 1), ('片3', -1.7, -.6, 200, .8), ('珊8', -1.8, 2.0, 0, .7), ('珊4', -1.55, 2.05, 0, .55), ('花0', -1.9, 1.35, 0, .8)): b.put(n_, loc(7, x, .0, z, a, s))
    # 物語(2c)：傾いた橋の回廊で倒れた壺の真珠が、坂を転がり落ちて柱の台座にせき止められる（床の傾きで運動を積分）
    i0 = 25; b.put('壺', loc(i0, .5, 0, .8, 250, 1.15)); m = 90; p = np.stack([r.normal(.5, .06, m), r.normal(.6, .06, m)], 1); vel = np.stack([r.normal(0, .35, m), r.uniform(.2, .9, m)], 1); rad = r.uniform(.022, .045, m); T_ = r.uniform(1, 26, m); PP = []
    for t in np.arange(0, 26, .05):
        go = t < T_; vel[:, 1] += (.55 - .42 * vel[:, 1]) * .05 * go; vel[:, 0] += (-.25 * vel[:, 0] + r.normal(0, .5, m)) * .05 * go; p = p + vel * .05 * go[:, None]; hit = np.abs(p[:, 0]) > 1.72; vel[hit, 0] *= -.4; p[:, 0] = np.clip(p[:, 0], -1.72, 1.72)
    for (x, z), q in zip(p, rad): j = i0 - int((z + 2.25) // BAY); j = max(j, 0); PP.append(loc(j, x, q * .95, (z + 2.25) % BAY - 2.25)[:, 3])
    spheres('s2_roll', PP, rad, lch(r.uniform(.90, .95, m), .03, r.uniform(0, 360, m))); b.obj(dict(file='s2_roll', mat='pearl_s'))
    # 痕跡(2c)：橋脚の足元に崩れた切石と砂、付着の珊瑚。根石は割れた石の段
    FT = [(K[i][0], K[i][2], np.degrees(np.arctan2(-Tn[i, 2], Tn[i, 0]))) for i in G['PIER']]; kd = aprons(FT); PILES.append(kd.g.arrays()[:2]); b.obj(kd.save('apron', 60)[0])
    for i in range(16, 28, 2):
        for _ in range(9): a = r.uniform(0, 6.28); q = K[i][[0, 2]] + np.array([np.sin(a), np.cos(a)]) * r.uniform(2.9, 4.6); b.put(r.choice(['片2', '片2', '片0', '珊2', '珊7', '珊0', '貝1', '藻1']), on_ground(q[None], r.uniform(0, 360, 1), r.uniform(1.0, 2.3), .05, .6))
    rubble_foot(b, FT, tint)

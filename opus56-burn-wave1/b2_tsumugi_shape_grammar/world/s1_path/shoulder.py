"""路肩：参道の縁から約3m。砂紋の敷き砂（自前の薄い網）の上に、「寄せ」の文法で大・中・小の貝を組む。"""
from parts import *
from floor import POSTS, UB0, UB1, US0, gmat
SPR = lambda p: ss(5.2, 3.6, np.abs(p[..., 2] - .2)) * (p[..., 0] > .5)                        # 泉の床（平らに均す範囲）
FLOOR = lambda a: -.318 + .083 * ss(HW + .15, HW + 1.75, a)                                  # 泉の床：岩の足元から参道の脇へ下る緩い斜面（真珠が転がり落ちる）
def anchors(rg):
    """寄せの中心：親柱の足元と、その間。左は回廊との間の広い砂地なので大きめに"""
    A = []; u = -20.0
    while u < UB0 - 1.5:
        for sg in (-1, 1):
            q = u + rg.uniform(-.7, .7); r = (rg.uniform(.80, 1.40) if sg < 0 else rg.uniform(.55, .85)); x = HW + .30 + r * .55 + rg.uniform(0, 1.0 if sg < 0 else .7) + (.9 if sg < 0 and rg.random() < .45 else 0); p = at(q, sg * x)
            if sg > 0 and SPR(p) > .02: continue
            if abs(q) < 1.0 and sg > 0: continue
            A.append((q, sg * x, r, sg))
        u += rg.uniform(1.7, 2.7)
    return np.array(A)
ANC = anchors(np.random.default_rng(55)); _T = cKDTree(ANC[:, :2])
WIN = (-7.5, 11.0)                                                                         # 全景の左手前に写る砂地（左側・道のり）。ここは「群れと空き」で組む
def herds():
    """左手前の群れ：中心を 3.8〜5.6m おきに置き、間は砂だけにする。(道のり, 右, 半径)"""
    rg = np.random.default_rng(5150); A = []; u = WIN[0] + 1.2
    while u < WIN[1] - .6: A.append((u, -(HW + .30 + rg.uniform(.75, 1.25)), rg.uniform(1.05, 1.35))); u += rg.uniform(3.8, 5.6)
    return np.array(A)
HERD = herds()
SEA = np.array([-18, -6, 6, 18, 30, 42, 52, 59.]), np.array([[(.79, .42, .33), (.88, .49, .37), (.88, .50, .39), (.85, .44, .35), (.85, .43, .37), (.88, .48, .43), (.86, .41, .43), (.83, .39, .43)], [(.90, .51, .41), (.90, .53, .40), (.89, .50, .38), (.86, .45, .38), (.86, .46, .41), (.89, .51, .45), (.89, .48, .46), (.88, .48, .46)]])
sea = lambda u, sg: np.stack([np.interp(u, SEA[0], SEA[1][int(sg > 0), :, k]) for k in range(3)], 1)  # 路肩の外の海底の色（道のりごとに網から測った平均、線形sRGB。左・右）
def sh(u, x):
    """敷き砂の高さ（世界の y）。貝も海草もこの面に置く"""
    u, x = np.broadcast_arrays(np.asarray(u, float), np.asarray(x, float)); f = u.ravel(), x.ravel(); p = at(*f); g = ground(p[:, 0], p[:, 2]); a = np.abs(f[1]); s = SPR(p); q = np.stack([f[0], 0 * f[0] + np.sign(f[1]) * 9, 0 * f[0]], 1); e = 5.05 + 1.1 * fbm(q, .33, 3, 12) + 1.25 * s; P = np.stack([p[:, 0], 0 * g, p[:, 2]], 1); L = f[1] < 0; e = e + L * (1.1 * fbm(P, .95, 3, 13) + .30 * fbm(P, 3.1, 3, 14)); t = np.where(L, ss(e, e - 1.9, a), ss(e, e - 1.1, a)); n1 = fbm(P, .8, 4, 91); n2 = fbm(P, 3.0, 3, 92); rp = np.sin((p[:, 0] * .55 + p[:, 2] * .83) * 2 * np.pi / .115 + 7 * n1 + 2.0 * n2); m = np.zeros(len(g)); d, i = _T.query(np.stack(f, 1), k=3)
    for k in range(3): r = ANC[i[:, k], 2]; m = np.maximum(m, .085 * r * np.exp(-(d[:, k] / (r * .75)) ** 2))
    w = L & (f[0] > WIN[0]) & (f[0] < WIN[1]); m = np.where(w, 0, m)
    for c in HERD: d2 = np.hypot((f[0] - c[0]) / 1.25, f[1] - c[1]); m = np.where(w, np.maximum(m, .20 * np.exp(-(d2 / (c[2] * .80)) ** 2)), m)      # 群れの根元の砂の盛り
    h = .046 + .030 * n1 + .0075 * rp * ss(-.25, .25, n1 + .2) + m + .16 * np.exp(-np.maximum(a - 2.30, 0) / .17) * ss(-.25, .30, n1 + .3 * n2); base = g * (1 - s) + s * FLOOR(a); h = h * (1 - s) + s * (.0030 * rp + .10 * np.exp(-np.maximum(a - 2.30, 0) / .12) * ss(-.1, .3, n1)); hi = np.where(L, p[:, 1] - g - .55, 0); h = h + np.where(hi > 0, .55 * np.minimum(hi, 1.1) * np.exp(-np.maximum(a - 2.30, 0) / .75) * (1 + .5 * n1), 0); return (base + h * t - .10 * (1 - t)).reshape(u.shape)      # 高く持ち上がった参道の左の足元には砂が吹き寄せる
def ground_layer(b):
    for sg in (-1, 1):
        for nm, us, nx in (('n', np.arange(-9, 14.01, .036), 110), ('m', np.arange(14, 34.01, .07), 60), ('f', np.arange(34, UB0 + .6, .16), 34), ('b', np.arange(U0 + .4, -8.99, .20), 30)):
            if sg > 0 and nm == 'n': nx = 135
            x = sg * np.linspace(2.18, 6.0 if sg < 0 else 7.2, nx); U, X = np.meshgrid(us, x, indexing='ij'); p = at(U.ravel(), X.ravel()); p[:, 1] = sh(U, X).ravel(); n = fbm(p, 1.1, 3, 6); C = tone(p, (.842, .050, 44), .016, .006, 6, 1.4, 4) * (1 + .06 * n)[:, None]
            if sg < 0 or nm in 'mf': a = np.abs(X.ravel()); e = 4.55 + 1.3 * fbm(p, .42, 4, 15) + .6 * fbm(p, 2.4, 3, 16); w = (.85 * ss(e - 1.5, e + .35, a))[:, None]; C = C * (1 - w) + sea(U.ravel(), sg) * (1 + .10 * n)[:, None] * w      # 外の 1〜2m で海底の色へ移る
            I = tri_grid(len(us), nx); mesh(f's1_sh{nm}{int(sg > 0)}', p, I if sg < 0 else I[:, ::-1], C=C); b.obj(dict(file=f's1_sh{nm}{int(sg > 0)}', mat='sand'))
    b.count('路肩の敷き砂', 8)
SHOBJ = [dict(file=f's1_sh{n}1', mat='sand') for n in 'nb']
def bouquet(q, i):
    """淡い珊瑚の小株（高さ約 .5）"""
    rg = np.random.default_rng(70 + i); br = []
    for a in range(4): t = a * 1.57 + rg.uniform(-.4, .4); br += branch(rg, (.05 * np.sin(t), -.03, .05 * np.cos(t)), (.45 * np.sin(t), 1, .45 * np.cos(t)), .20, .034, 3, (2, 3), (20, 38), (.66, .84), .80, 8, .12)
    P, I = skin(br, .011 if q > .5 else .017, .7); tip = np.array([p[0][-1] for p in br if p[2] >= 3]); d = cKDTree(tip).query(P)[0]; w = ss(.09, .01, d)[:, None]; c = [((.80, .085, 15), (.94, .03, 40)), ((.78, .075, 310), (.93, .03, 330)), ((.84, .080, 70), (.95, .03, 85)), ((.80, .060, 195), (.94, .03, 190))][i]; P = P + normals(P, I) * (.004 * fbm(P, 40, 2, 3))[:, None]; return Geo().add((P, I), 'coral', tone(P, c[0], .02, .01, 8, 6, 2) * (1 - w) + lch(*c[1]) * w)
def planter(q, i):
    """帆立の鉢に真珠と海草"""
    g = Geo(); v = valve(.8 * q, *[CC['rose'], CC['aqua']][i], 13, i, dome=.42); g.join(v, np.c_[np.array([[1, 0, 0], [0, 0, -1], [0, -1, 0.]]) * .52, [0, .19, .26]]); g.join(g_sprig(q, ([(.80, .065, 150), (.78, .055, 185)][i],), 5 + i, 22), TRS([0, .10, -.03], 0, .55)); rg = np.random.default_rng(i)
    for k in range(16): a, r = rg.uniform(0, 6.28), .15 * np.sqrt(rg.random()); s = rg.uniform(.018, .034); g.add(ellip((r * np.sin(a), .135 + s * .4, r * np.cos(a) - .02), s, 20 if q > .5 else 10, 12 if q > .5 else 7), 'pearl_s', (.94, .03, rg.choice([20, 70, 205, 320])))
    return g
def lantern(q=1.0):
    """雲丹の灯籠（高さ .62）：短い脚に、縦の透かしのある丸い殻と灯り"""
    g = Geo(); n = int(60 * q); g.add(lathe([(.13, 0), (.13, .03), (.09, .06), (.05, .10), (.04, .24), (.06, .28), (.11, .31), (.12, .335), (.0, .34)], n), 'pearl', (.91, .025, 60)); g.add(lathe([(.115, .325), (.13, .34), (.115, .355)], n), 's1_gold')
    for i in range(12): a = i * 30; t = np.linspace(-1.25, 1.25, 26); p = np.stack([0 * t, .47 + .135 * np.sin(t), .155 * np.cos(t)], 1); w = np.array([[-.027, 0], [-.018, .014], [0, .019], [.018, .014], [.027, 0], [0, -.008]]); P, I = sweep(p, w, scale=np.cos(t * .95)[:, None] * [1, 1] + .12, up=(1, 0, 0)); R = rot([0, 1, 0], a); g.add((P @ R.T, I), 'pearl', tone(P @ R.T, (.90, .05, (20, 330)[i % 2]), .01, .005, 5, 5, i))
    g.add(ellip((0, .47, 0), (.095, .095, .095), 30, 20), 'lamp', (.90, .07, 68)); g.add(lathe([(.075, .585), (.085, .60), (.05, .625), (.015, .66), (.004, .70)], n), 's1_gold'); return g
def go(b):
    if 's1_gold' not in b.mats: gmat(b)
    rg = np.random.default_rng(707); ground_layer(b); LP = np.load(os.path.join(CACHE, 's1_lamps.npy')); D = small(); names = [n for n in D if '海草' not in n]; w = np.array([D[n][3] for n in names]); w /= w.sum()
    for i, n in enumerate(names): b.part(n + 'A', D[n][0](.62).save(f's1_sm{i}A', smooth=True)); b.part(n + 'B', D[n][0](.33).save(f's1_sm{i}B', smooth=True))
    for i in range(4):
        for nm, q in (('A', 1.), ('B', .4)): b.part(f'草むら{i}{nm}', g_sprig(q, ([(.80, .060, 165), (.83, .060, 130), (.78, .050, 205), (.82, .050, 340)][i],), 20 + i, 38 if q > .5 else 26).save(f's1_tf{i}{nm}', smooth=True)); b.part(f'小株{i}{nm}', bouquet(q, i).save(f's1_bq{i}{nm}', smooth=True))
    for i in range(2):
        for nm, q in (('A', 1.), ('B', .45)): b.part(f'貝の鉢{i}{nm}', planter(q, i).save(f's1_pl{i}{nm}', smooth=True))
    for nm, q in (('A', 1.), ('B', .5)): b.part('灯籠' + nm, lantern(q).save('s1_ln' + nm, deg=45))
    big = {'法螺貝': .62, '鸚鵡貝': .60, '帆立_rose': .50, '帆立_lilac': .46, '仰向け帆立と真珠': .52, 'さざえ_aqua': .42, '刺さざえ': .44, '口開き貝': .44}; G_ = Grammar(b, 5)
    taken = []; free = lambda u, x, r: all(np.hypot(u - a, x - c) > r + s for a, c, s in taken)
    Q = []
    def put(nm, u, x, s, sink=.0, tl=4, yaw=None, tint_=None):
        """置く物を溜めておき、高さは最後にまとめて測る"""
        Q.append((nm, float(u), float(x), float(s), sink, rg.normal(0, np.radians(tl)), rg.normal(0, np.radians(tl)), rg.uniform(0, 360) if yaw is None else yaw, lch(np.clip(rg.normal(.99, .025), .9, 1.03), .012, rg.uniform(0, 360)) if tint_ is None else tint_)); taken.append((float(u), float(x), s * .42))
    def flush():
        u, x, s, k, a, c, yw = np.array([q[1:8] for q in Q], float).T; p = at(u, x); p[:, 1] = sh(u, x) - k * s; M = TRSn(p, yw, s, norm(np.stack([a, 1 + 0 * a, c], 1))); nn = np.array([q[0] for q in Q]) + np.where(dist(p) < 13, 'A', 'B').astype(object); T = np.array([q[8] for q in Q])
        for n in np.unique(nn.astype(str)): w_ = nn == n; b.put(n, M[w_], T[w_])
    def herd():
        """左手前：それまでに置いた物を外し、主（大きな貝）＋小株＋三日月に並ぶ中・小の貝＋片側の草の株立ち、を群れごとに組む。乱数は独立（ほかの場所を変えない）"""
        rs = np.random.default_rng(5151); Q[:] = [q for q in Q if not (q[2] < 0 and WIN[0] < q[1] < WIN[1])]; T_ = []; ok = lambda u, x, r: abs(x) > HW + .10 + r and abs(x) < 5.1 and all(np.hypot(u - a, x - c) > r + q for a, c, q in T_); tn = lambda: lch(np.clip(rs.normal(.99, .025), .9, 1.03), .012, rs.uniform(0, 360))
        def add(nm, u, x, s, sink, tl=4, yaw=None, k=.42): Q.append((nm, float(u), float(x), float(s), sink, rs.normal(0, np.radians(tl)), rs.normal(0, np.radians(tl)), rs.uniform(0, 360) if yaw is None else yaw, tn())); T_.append((u, x, s * k))
        mains = ['帆立_lilac', '仰向け帆立と真珠', '鸚鵡貝', '法螺貝', '帆立_rose']
        for h, (u0, x0, r0) in enumerate(HERD):
            Bk = frame(u0)[3][0]; cam_ = np.degrees(np.arctan2(*(EYE - at(u0, x0))[[0, 2]])); a0 = rs.uniform(0, 360); nm = mains[h % len(mains)]; add(nm, u0, x0, big[nm] * rs.uniform(1.25, 1.45), D[nm][2] + .02, 3, cam_ + (30 if nm == '法螺貝' else 0) + rs.uniform(-20, 20)); a = np.radians(a0 + 200); add(f'小株{h % 4}', u0 + .62 * r0 * np.cos(a), x0 + .50 * r0 * np.sin(a), rs.uniform(1.05, 1.35), .03, 3); add('灯籠', u0 + .95 * r0, -(HW + .38), 1.0, .03, 0, 0)
            for j, (lo, hi, n) in enumerate(((.22, .34, 5), (.10, .19, 16), (.05, .10, 46))):                         # 大きさの三段：外へ行くほど小さく、三日月の片側に寄る
                m = 0
                for _ in range(n * 12):
                    if m >= n: break
                    a = np.radians(a0 + rs.normal(0, 62)); d = r0 * ((.42, .55, .72)[j] + abs(rs.normal(0, (.16, .24, .36)[j]))); u, x = u0 + 1.25 * d * np.cos(a), x0 + d * np.sin(a); z = rs.uniform(lo, hi); q = names[rs.choice(len(names), p=w)]
                    if j < 2 and q.startswith('小石') and rs.random() < .6 or not ok(u, x, z * .36): continue
                    add(q, u, x, z, D[q][2] + .02, D[q][4]); m += 1
            for v, (aa, nn_) in enumerate(((a0 + 150, 9), (a0 + 255, 6))):                                       # 草は株立ち二つ：芯が高く、外が低い
                c = np.array([u0 + r0 * .95 * np.cos(np.radians(aa)), x0 + r0 * .80 * np.sin(np.radians(aa))])
                for _ in range(nn_): e = rs.normal(0, .15, 2); z = .62 * np.exp(-(np.hypot(*e) / .26) ** 2) + rs.uniform(.12, .20); (HW + .18 < abs(c[1] + e[1]) < 5.1) and add(f'草むら{(h + v) % 4}', c[0] + e[0], c[1] + e[1], z, .02, 5, None, .1)
        b.count('左手前の群れ', len(HERD))
    @G_.rule('寄せ')
    def _(g, s):
        r, sg = s.a['r'], s.a['sg']; u, x = s.a['u'], s.a['x']; k = rg.random()
        if k < .55: n = list(big)[rg.integers(len(big))]; put(n, u, x, big[n] * rg.uniform(.85, 1.2) * (1.25 if sg < 0 else .85), D[n][2] + .02, 6)
        elif k < .80: put(f'貝の鉢{rg.integers(2)}', u, x, rg.uniform(.9, 1.25), .03, 3)
        else: put(f'小株{rg.integers(4)}', u, x, rg.uniform(.8, 1.2), .02, 3)
        g('連れ', s); g('こぼれ', s); g('草', s)
    @G_.rule('連れ')
    def _(g, s):
        """主の左右に大きさ半分の物を二つ三つ、片側へ寄せて"""
        a0 = rg.uniform(0, 360)
        for j in range(rg.integers(4, 9)): a = np.radians(a0 + 34 * j + rg.uniform(-15, 15)); d = s.a['r'] * rg.uniform(.42, .95); u, x = s.a['u'] + d * np.cos(a), s.a['x'] + d * np.sin(a); n = names[rg.choice(len(names), p=w)]; z = np.clip(D[n][1] * rg.uniform(1.3, 2.2), .09, .34); (abs(x) > HW + .12 + z * .4 and free(u, x, z * .42)) and put(n, u, x, z, D[n][2] + .02, D[n][4])
    @G_.rule('こぼれ')
    def _(g, s):
        for j in range(int(rg.integers(26, 46))): a = rg.uniform(0, 6.28); d = s.a['r'] * (.45 + abs(rg.normal(0, .75))); u, x = s.a['u'] + d * np.cos(a) * 1.25, s.a['x'] + d * np.sin(a); n = names[rg.choice(len(names), p=w)]; z = np.clip(D[n][1] * rg.uniform(.55, 1.25), .035, .17); (abs(x) > HW + .08 + z * .4 and abs(x) < 5.0 and free(u, x, z * .40)) and put(n, u, x, z, D[n][2] + .02, D[n][4])
    @G_.rule('草')
    def _(g, s):
        a0 = rg.uniform(0, 6.28); k = rg.integers(4)
        for j in range(rg.integers(4, 10)): a = a0 + rg.normal(0, .5); d = s.a['r'] * rg.uniform(.55, 1.1); u, x = s.a['u'] + d * np.cos(a), s.a['x'] + d * np.sin(a); z = rg.uniform(.22, .46); abs(x) > HW + .15 and put(f'草むら{k if rg.random() < .8 else rg.integers(4)}', u, x, z, .02, 4)
    for u, x, r, sg in ANC:
        p = at(u, x)
        if cKDTree(LP[:, [0, 2]]).query(p[[0, 2]])[0] < .95: continue
        G_('寄せ', Scope(p), u=u, x=x, r=r, sg=sg); b.count('寄せ')
    # 灯籠：左の縁石の足元に低い灯りの列（回廊があるので背は低く）、右は疎らに
    u = -17.0; i = 0
    while u < UB0 - 1:
        for sg in (-1, 1):
            if sg > 0 and (i % 3 or SPR(at(u, 2.9)) > .02): continue
            x = sg * (HW + .36)
            if np.abs(POSTS - u).min() > .5 and cKDTree(LP[:, [0, 2]]).query(at(u, x)[[0, 2]])[0] > 1.0: put('灯籠', u, x, 1.0 if sg < 0 else .9, .03, 0, 0, np.ones(3)); b.count('灯籠')
        u += rg.uniform(2.7, 3.5); i += 1
    herd()
    flush()
    # 間を埋める薄い散り：流れの筋に沿う小さな貝屑だけ
    X = poisson([-16, -5.0], [UB0 - .5, 5.0], .16, 26000, 7, keep=lambda u, x: ss(.12, .34, fbm(np.stack([u * .5, 0 * u, x], 1), .9, 3, 81))); u, x = X.T; k = (np.abs(x) > HW + .10) & (SPR(at(u, x)) < .3) & ~((x < 0) & (u > WIN[0]) & (u < WIN[1]) & (np.min([np.hypot((u - c[0]) / 1.3, x - c[1]) / c[2] for c in HERD], 0) > .95 + .5 * fbm(np.stack([u, 0 * u, x], 1), .8, 2, 82))); u, x = u[k], x[k]; p = at(u, x); p[:, 1] = sh(u, x); n = len(u); t = rg.choice(len(names), n, p=w); s0 = np.array([D[m][1] for m in names])[t] * rg.uniform(.35, .75, n); sk = np.array([D[m][2] for m in names])[t] + .03; p[:, 1] -= sk * s0; M = TRSn(p, rg.uniform(0, 360, n), s0, norm(np.stack([rg.normal(0, .10, n), 1 + 0 * u, rg.normal(0, .10, n)], 1)))
    for i, m in enumerate(names): q = t == i; q.any() and b.lod([m + 'A', m + 'B'], M[q], None, cuts=(11,))
    b.count('路肩の貝屑', n); b.count('寄せの部品', len(taken)); G_.done(); print('  寄せ', len(ANC), '部品', len(taken), '貝屑', n)

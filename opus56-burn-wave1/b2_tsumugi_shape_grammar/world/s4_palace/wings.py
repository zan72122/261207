"""4c 東西の翼（中庭・段々の屋上庭園・空中の橋）と 4d の背面の棟。"""
from court import *
def bed(w, d):
    """花壇の縁（面取りの囲い石と砂の床）"""
    def mk():
        g = Geo().add(box(w - .1, .36, d - .1, 0), 'sand', SAND)
        for x, z, a, b in ((0, d / 2, w + .24, .24), (0, -d / 2, w + .24, .24), (w / 2, 0, .24, d), (-w / 2, 0, .24, d)): g.add(box(a, .52, b, .03), 'pearl', V, M=TRS([x, 0, z]))
        for x in (-w / 2, w / 2):
            for z in (-d / 2, d / 2): g.add(ball(.17), 'pearl_s', V, M=TRS([x, .64, z]))
        return g
    return memo(f'bed_{f1(w)}_{f1(d)}', mk)
@G.rule('花壇')
def _(g, s):
    w, _, d = s.s; P(bed(round(w, 1), round(d, 1)), s); X = poisson([-w / 2 + .3, -d / 2 + .3], [w / 2 - .3, d / 2 - .3], .52, 900, int(rg.integers(1 << 30))); n = len(X); k = rg.choice(4, n, p=[.62, .22, .10, .06]); h = int(rg.integers(0, 4)); c = int(rg.integers(0, 3))
    for q_, L, sc in ((0, [grass(h)], .75), (1, [anem(c)], 1.15), (2, [coral(int(rg.integers(0, 7)))], .62), (3, [shellet(0), shellet(2)], 1.1)):
        i = k == q_; i.any() and scat(L, X[i, 0], .34, X[i, 1], sc, sc=s)
    if w * d > 10: P(ctree(int(rg.integers(0, 4))), s.sub(y=.30, yaw=rg.uniform(0, 360)), k=rg.uniform(.62, .82))
@G.rule('屋上庭園')
def _(g, s):
    """屋上を x に割って、花壇・亭・長椅子を違う順で並べる"""
    w, _, d = s.s; G('敷石', s.sub(y=.0, w=w - .8, d=d - .8), hue=s.a.get('hue', 330)); L = s.repeat('x', 4.6); m = len(L) // 2
    for i, q_ in enumerate(L):
        if i == m and s.a.get('kiosk'): G('東屋', q_.sub(y=.05), R=s.a['kiosk'], h=3.0, rcol=s.a['rcol'], roof=s.a.get('kroof', 'onion'))
        elif i % 2 == 0: G('花壇', q_.sub(y=.08, z=-d * .12, w=q_.s[0] * .72, d=d * .42))
        else: P(bench(), q_.sub(y=.09, z=-d * .22), k=1.05); P(urn(int(rg.integers(0, 3))), q_.sub(y=.09, x=1.6, z=d * .1)); P(coral(int(rg.integers(0, 7))), q_.sub(y=.75, x=1.6, z=d * .1), k=.6)
    for x in np.arange(-w / 2 + 1.0, w / 2, 5.2): P(lamp_post(), s.sub(x=x, y=.08, z=d / 2 - .9), k=.82); P(urn(2), s.sub(x=x + 2.6, y=.08, z=d / 2 - .8), k=.85); P(grass(int(rg.integers(0, 4))), s.sub(x=x + 2.6, y=.50, z=d / 2 - .8), k=.7)
@G.rule('歩廊')
def _(g, s):
    """中庭に面したアーチの歩廊：柱・アーチ・片流れの瓦屋根"""
    w, H, d = s.s; bw = 2.6; L = s.sub(z=d / 2).repeat('x', bw); W = round(L[0].s[0], 2); n = bay(W, round(H, 2), round(W * .78, 2), round(H - .75, 2), 0, kind='ogee', spring=.58, thick=.40, trac=False, sill=False, hood=False, fw=.16, key='c'); PV(n, L, t=wt(s)); PV(column(round(H * .58, 2), .17, 'twist'), [q_.sub(x=-W / 2, z=.12) for q_ in L] + [L[-1].sub(x=W / 2, z=.12)]); PVX('string', s.sub(y=H, z=d / 2), w); [P(memo(f'tie_{f1(d)}', lambda: Geo().add(box(.16, .20, d + .2, .03), 'pearl', WARM)), q_.sub(y=H - .30, z=-d * .5)) for q_ in L]; [P(lantern(), q_.sub(y=H - .28, z=-d * .5), k=.8) for q_ in L[::2]]
    m, e = int((d + .5) / .40), .40; u = (np.arange(m) + .3) / m * (d + .5); nx = int(w / .46); X, U = np.meshgrid((np.arange(nx) + .5) / nx * w - w / 2, u, indexing='ij'); a = np.radians(24); R_ = np.stack([[1, 0, 0], [0, np.sin(a), np.cos(a)], [0, -np.cos(a), np.sin(a)]], 0).T; R_ = np.array([[1, 0, 0], [0, np.sin(a), np.cos(a)], [0, -np.cos(a), np.sin(a)]]); T = np.concatenate([np.broadcast_to(R_ * [w / nx, e * 1.02, e], (X.size, 3, 3)), np.stack([X.ravel() + (np.tile(np.arange(m) % 2, nx) - .5) * .5 * w / nx, H + .45 + U.ravel() * np.sin(a), d / 2 + .45 - U.ravel() * np.cos(a)], 1)[:, :, None]], -1); M = mul(s.M()[None], T); col = np.array(s.a['rcol']); nn = len(M); C = col + rg.normal(0, 1, (nn, 3)) * [.02, .003, 5]; tn = lch(*C.T) / lch(*V); j = rg.integers(0, 6, nn)
    for k in range(6): B.put(tile(k), M[j == k], tn[j == k])
    B.put(memo('slope', lambda: Geo().add(box(1, .06, 1, 0), 's4_roof', (.8, .03, 40))), s.sub(y=H + .40 + (d + .4) / 2 * np.sin(a), z=.25).M() @ np.block([[rot([1, 0, 0], 24) * [w, 1, d + .5], np.zeros((3, 1))], [np.zeros((1, 3)), np.ones((1, 1))]]), tint(s.a['rcol']))
@G.rule('中庭')
def _(g, s):
    R = s.a['R']; G('円庭', s, R=R, r0=1.7); P(memo('well', lambda: Geo().add(lathe(pj((1.75, 0), (1.75, .16), q((1.5, .18), (1.5, .40), 'tor', 6), (1.42, .75), q((1.48, .78), (1.48, .98), 'tor', 6), (1.2, 1.0), (1.15, .3), (0, .3)), 96, mod=lambda T, K: 1 + .04 * np.abs(np.cos(4 * T))), 'pearl', V)), s); P(ctree(s.a.get('tree', 0)), s.sub(y=.28), k=1.55)
    for i, q_ in enumerate(s.polar(4, r=R * .86, a0=45)): G('花壇', q_.sub(y=.03, w=3.0, d=1.6))
    for q_ in s.polar(4, r=R * .92): P(bench(), q_.sub(y=.04, yaw=180)); P(urn(int(rg.integers(0, 3))), q_.sub(x=1.6, y=.04))
    for q_ in s.polar(4, r=R * .60, a0=22): P(lamp_post(), q_.sub(y=.04), k=.95)
def garden(x, z, w, h, d, **k): G('屋上庭園', ORG.sub(x, h + .0, z, w=w, d=d), **k)
def drape(f, L, n, k=1.0, seed=0, y=0.0):
    """壁の上端（区画 f の x に沿う長さ L）から海藻を垂らす。場のむらで房に集まる"""
    r = np.random.default_rng(900 + seed); x = np.sort(r.uniform(-L / 2, L / 2, n * 4)); d = fbm(np.c_[x, 0 * x + seed * 7.7, 0 * x], .11, 2, 5); x = x[np.argsort(-d)[:n]]
    for i, a in enumerate(x): P(kelp(int(r.integers(0, 6))), f.sub(x=a, y=y, z=0), k=k * r.uniform(.6, 1.15))
def wings():
    # 東
    G('棟', ORG.sub(39, 0, 8.5, w=13.0, h=14.0, d=11.0), col=WP, floors=2, skip=(3,), crest='shell'); garden(39, 8.5, 13, 14.0, 11, kiosk=1.7, rcol=ROSE_R, hue=350)
    G('棟', ORG.sub(53.6, 0, 5.0, w=17.0, h=9.0, d=9.0), col=WA, crest='bal'); garden(53.6, 5.0, 17, 9.0, 9, rcol=TEAL_R, hue=205)
    G('棟', ORG.sub(47, 0, -18, w=28.0, h=10.0, d=7.0), col=WC, floors=1); G('寄棟', ORG.sub(47, 10.1, -18, w=26.6, h=4.6, d=5.6), rcol=TEAL_R); G('歩廊', ORG.sub(47, 0, -13.0, w=26.0, h=4.6, d=2.8), rcol=TEAL_R, col=WC); G('中庭', ORG.sub(46.5, .02, -5.6), R=5.6, tree=0)
    # 西
    G('棟', ORG.sub(-42, 0, 6.0, w=21.0, h=14.5, d=12.0), col=WL, floors=2, skip=(1,)); G('寄棟', ORG.sub(-42, 14.6, 6.0, w=19.6, h=6.2, d=10.6), rcol=MAUVE_R)
    G('棟', ORG.sub(-61.6, 0, 3.0, w=14.5, h=8.0, d=9.0), col=WC, crest='shell'); garden(-61.6, 3.0, 14.5, 8.0, 9, kiosk=1.7, rcol=PEACH_R, kroof='bulb', hue=30)
    G('棟', ORG.sub(-46, 0, -18.5, w=26.0, h=9.0, d=7.0), col=WR); G('寄棟', ORG.sub(-46, 9.1, -18.5, w=24.6, h=4.6, d=5.6), rcol=PEACH_R); G('歩廊', ORG.sub(-46, 0, -13.5, w=24.0, h=4.6, d=2.8), rcol=PEACH_R, col=WR); G('中庭', ORG.sub(-47, .02, -6.4), R=5.2, tree=1)
    # 背面の棟と裏門（4d）
    G('棟', ORG.sub(0, 0, -28, w=46.0, h=15.0, d=10.0), col=WL, floors=2, skip=(0,)); G('寄棟', ORG.sub(0, 15.1, -28, w=44.6, h=6.4, d=8.6), rcol=MAUVE_R); r = ORG.sub(0, 0, -33.6, yaw=180); P(bay(9.0, 11.5, 4.6, 8.4, 0, kind='ogee', thick=1.2, trac=False, sill=False, fw=.6, key='rg'), r.sub(z=.75), t=tint(WP, WARM)); P(pane(4.6, 8.4, mat='nacre'), r.sub(z=-.2)); [B.put(memo('slab', None), r.sub(x=x, y=y, z=.15).M(k=(sx, sy, 1.2))) for x, y, sx, sy in ((-4.5, 0, .5, 38), (4.5, 0, .5, 38), (0, 11.4, 9.6, 1))]
    PVX('cornice', r.sub(y=11.5, z=.75), 9.8); B.put('s4_bigshell', np.c_[r.R * .50, r.at(0, 13.1, .55)]); B.put(PEARL, r.sub(y=13.8, z=.9).M(k=.72)); [P(lamp_post(), r.sub(x=x, y=.02, z=2.4), k=1.2) for x in (-4, 4)]
    # 蔓：欄干から垂れる海藻
    drape(ORG.sub(39, 14.2, 14.9), 12, 6, .62, 1); drape(ORG.sub(53.6, 9.2, 10.4), 16, 9, .62, 2); drape(ORG.sub(-61.6, 8.2, 8.4), 13, 7, .62, 3); drape(ORG.sub(-42, 14.6, 12.9), 18, 5, .55, 4); drape(ORG.sub(0, 15.1, -33.9, yaw=180), 40, 12, .7, 5); drape(ORG.sub(47, 10.2, -22.3, yaw=180), 24, 8, .6, 6)
    # 物語：屋上のお茶の卓、ヤドカリの行列
    P(teaset(), ORG.sub(36.0, 14.10, 11.6, yaw=-15), k=1.15); P(harp(), ORG.sub(34.2, 14.10, 10.2, yaw=40)); t = np.linspace(0, 1, 13); c = spline(np.array([[46.8, 0, 8.7], [49.6, 0, 7.6], [52.6, 0, 8.5], [55.8, 0, 7.7], [59.4, 0, 8.6]]), 13); d = np.gradient(c, axis=0); B.put(hermit(), mul(ORG.M()[None], TRSn(c + [0, 9.11, 0], np.degrees(np.arctan2(d[:, 0], d[:, 2])), 1.25 - .65 * t)), tint((.9, .05, 30)))
def bridges():
    """塔と塔を結ぶ空中の橋。端は塔の肌の内側へ差し込む"""
    T = {'main': (0, 0, None), **{f'{int(x)},{int(z)}': (x, z, R) for x, z, R, *_ in _TW}}; rm = lambda y: 12.4 if y < 27 else 10.2 if y < 38 else 7.2 if y < 50 else 5
    for i, (a, b, ya, yb, rise) in enumerate((('main', '21,2', 30.4, 29.5, 1.2), ('main', '-20,4', 30.4, 29.0, 1.2), ('21,2', '30,13', 25.5, 25.5, 2.4), ('30,13', '39,-13', 21.5, 26.0, 5.0), ('39,-13', '54,-11', 25.0, 22.0, 3.6), ('45,5', '62,8', 17.5, 15.0, 3.8), ('54,-11', '70,-8', 12.5, 11.0, 3.6), ('-28,-6', '-44,-5', 29.0, 26.0, 3.6), ('-20,4', '-28,-6', 33.0, 33.0, 1.8), ('-44,-5', '-54,8', 20.0, 18.0, 3.8), ('-54,8', '-69,6', 15.5, 13.0, 3.2), ('main', '17,-30', 40.0, 42.0, 5.0), ('17,-30', '33,-34', 30.0, 28.0, 3.4), ('-16,-34', '-32,-31', 32.0, 28.0, 3.4), ('main', '-16,-34', 40.0, 38.0, 5.0))):
        A, C = T[a], T[b]; p, q_ = np.array([A[0], ya, A[1]], float), np.array([C[0], yb, C[1]], float); d = q_ - p; d[1] = 0; d = d / np.linalg.norm(d); ra, rb = (rm(ya) if A[2] is None else A[2] * .9), C[2] * .9; bridge(p + d * (ra - .25), q_ - d * (rb - .25), 1.9, rise, key=str(i), col=[W0, WP, WC][i % 3], crest=['bal', 'shell'][i % 2])
_TW = []

"""4d 丘の縁：石垣・控え壁・稜堡・垂れる海藻と珊瑚・裾の岩・船着き場。前後の庭。"""
from wings import *
def at(a, r, y=0.0, yaw=0): t = np.radians(a); return Scope(ORG.at(np.sin(t) * r, y, np.cos(t) * r), R=rot([0, 1, 0], a + yaw))
def wall():
    a = np.arange(G1, 360 + G0 + .01, .36); t = np.radians(a); s_ = np.where(a > 180, a - 360, a); r = rw(s_); H = 13.0; m = 13; p = []
    for i in range(m): y = -H * i / m; b = .055 * -y; p += [(b, y - .06), (b - .10, y - .10), (b - .10, y - .16), (b + .0, y - .20)]
    p = np.array([(-1.2, .02), (.0, .02)] + p[1:] + [(.055 * H, -H)]); R_ = r[:, None] + p[None, :, 0]; Y = np.broadcast_to(p[None, :, 1], R_.shape); X = np.stack([np.sin(t)[:, None] * R_, Y, np.cos(t)[:, None] * R_], -1).reshape(-1, 3); I = tri_grid(len(a), len(p)); n = normals(X, I); I = I if (n * X)[:, [0, 2]].sum() > 0 else I[:, ::-1]; y = X[:, 1]; st = fbm(X * [1, .10, 1], .55, 4, 3); alg = np.clip(ss(-1, -9, y) * .7 + .8 * np.clip(st, 0, 1), 0, 1); L = .875 - .15 * alg + .02 * fbm(X, .6, 3, 8); C = .036 + .022 * alg; h = 58 + 95 * alg * ss(-.1, .35, fbm(X, .08, 2, 6) + .1); g = Geo().add((X + O, I), 'pearl', lch(L, C, h)); B.obj(g.save('s4_wall')); return a, s_      # B.obj は世界座標なので、局所の X に必ず O を足す
@G.rule('稜堡')
def _(g, s):
    """石垣から張り出す円い見張り台。頂は亭・尖塔・裸の露台のどれか"""
    R = s.a['R']; P(drum(round(R * 1.16, 2), R, 13.0, 1.0), s.sub(y=-13), t=wt(s)); g('見切り', s.sub(y=-1.4), mk='string', R=R); g('帯', s.sub(y=-1.0), R=R, k=.9); P(ring('gallery', R, k=.62), s.sub(y=-.95), t=wt(s)); P(disc(R + .6), s.sub(y=.06)); m = int(2 * np.pi * (R + .62) / 1.05); PV(merlon(), s.sub(y=.05).polar(m, r=R + .62), k=2 * np.pi * (R + .62) / m * .95)
    k = s.a.get('top', 0)
    if k == 0: g('東屋', s.sub(y=.45), R=round(R * .58, 2), h=3.3, rcol=s.a['rcol'], roof='onion')
    elif k == 1: P(drum(round(R * .62, 2), round(R * .60, 2), 6.0), s, t=wt(s)); g('窓の段', s.sub(y=6.0, h=3.6), R=round(R * .60, 2), N=8); g('見切り', s.sub(y=9.6), mk='cornice', R=round(R * .60, 2)); g('頂', s.sub(y=11.1), R=round(R * .64, 2), roof=s.a.get('roof', 'hat'), rcol=s.a['rcol'], ribs=6)
    else: P(armill(), s.sub(y=.1), k=1.4); [P(bench(), q_) for q_ in s.sub(y=.1).polar(3, r=R * .62, a0=180)]
def cliff():
    a, s_ = wall(); L = np.r_[0, np.cumsum(np.radians(.36) * rw(s_[:-1]))]; tot = L[-1]; f = lambda u: np.interp(u, L, a); inq = lambda d: np.abs((d - QA + 180) % 360 - 180) < 2.6
    m = int(tot / 1.6)          # 天端の欄干
    for i in range(m):
        d = f((i + .5) * tot / m); w = d - 360 if d > 180 else d
        if not inq(d): B.put(rail_module('bal'), at(d, rw(w) - .25, .02).M(k=(tot / m / 1.6, 1, 1)))
    n = int(tot / 3.2); [B.put(rail('string'), at(f((i + .5) * tot / n), rw((lambda d: d - 360 if d > 180 else d)(f((i + .5) * tot / n))), -.60).M(k=(tot / n * 1.02, 1, 1))) for i in range(n)]
    n = int(tot / 6.4); bas = BAS
    for d, (R, k, c) in bas.items(): w = d - 360 if d > 180 else d; G('稜堡', at(d, rw(w) + .6), R=R, top=k, rcol=c, col=[W0, WP, WC][d % 3], roof=['hat', 'spire', 'bulb'][d % 3])
    for i in range(n):          # 控え壁と、間の水落ち（貝の口・浮き彫り）
        u = (i + .5) * tot / n; d = f(u); w = d - 360 if d > 180 else d
        if min(abs(d - e) for e in bas) < 3.4 or inq(d): continue
        P(buttress(12.0, 1.1, 2.0, 0), at(d, rw(w) + .0, -12.3)); d2 = f(u + tot / n / 2); w2 = d2 - 360 if d2 > 180 else d2; q_ = at(d2, rw(w2) + .10, -2.6); P(relief(2), q_, k=1.5); r_ = at(d2, rw(w2) + .28, -5.4); P(awin(1.7, 2.2, 'round', .55, fw=.26, sill=False), r_); P(pane(1.7, 2.2, 'round', .55, 'nacre'), r_.sub(z=.05))
    # 滝のように垂れる海藻：場のむらで房へ集める
    r = np.random.default_rng(12); u = r.uniform(0, tot, 900); d = f(u); g_ = fbm(np.c_[u, 0 * u, 0 * u], 1 / 17., 2, 4); k = np.argsort(-g_ + r.uniform(0, .22, len(u)))[:190]
    for j in k: w = d[j] - 360 if d[j] > 180 else d[j]; inq(d[j]) or P(kelp(int(r.integers(0, 6))), at(d[j], rw(w) + .05, .10), k=r.uniform(.8, 1.35))
    # 裾：岩 → 珊瑚 → 海草 → 小貝。石垣からの距離で大きさと密度が減る
    def foot(n, r0, r1, sep, seed, names, s0, sink, ds=.3, tn=None):
        X = poisson([-112, -112], [112, 112], sep, n, seed); q_ = np.hypot(*X.T); b = np.degrees(np.arctan2(X[:, 0], X[:, 1])); e = q_ - rw(b); u_ = np.radians(QA); per = np.abs(X[:, 0] * np.cos(u_) - X[:, 1] * np.sin(u_)); p = np.exp(-(e - r0) / (r1 - r0) * 2.2) * (e > r0) * (e < r1) * ((per > 11) | (np.abs((b - QA + 180) % 360 - 180) > 30)) * ((b > G1 + 3) | (b < G0 - 3)); X, b, e = X[(rr := np.random.default_rng(seed + 1).random(len(X))) < p], b[rr < p], e[rr < p]; y = gy(X[:, 0], X[:, 1]); s1 = s0 * (1.25 - .6 * (e - r0) / (r1 - r0)); scat(names, X[:, 0], y - sink * s1, X[:, 1], s1, ds, t=None if tn is None else tn(len(X)))
    foot(26000, 1.0, 12, 2.0, 21, [rock(i) for i in range(5)], 1.75, .30); foot(26000, 1.5, 16, 1.1, 22, [rock(i) for i in range(5)], .62, .25); foot(26000, .8, 15, 1.5, 23, [coral(i) for i in range(7)], 1.35, .06); foot(26000, 1, 18, .8, 24, [grass(i) for i in range(4)], 1.15, .04); foot(20000, 1, 15, 1.6, 25, [anem(i) for i in range(3)], 1.5, .03); foot(20000, 1, 15, 1.5, 26, [shellet(i) for i in range(5)], 1.5, .05)
    # 付着と欠け：富士壺、落ちた石片
    r = np.random.default_rng(31); u = r.uniform(0, tot, 150); [P(barnacle(int(r.integers(0, 3))), at(q_ := f(v), rw(q_ - 360 if q_ > 180 else q_) + .055 * h + .02, -h), k=r.uniform(.8, 1.8)) for v, h in zip(u, r.uniform(2, 6.5, 150))]; foot(9000, .8, 6, 1.4, 32, [shard(3), shard(4), shard(0)], 1.7, .1)
    fill()
def fill():
    """縁の裏込め：石垣の内がわ 14m を hill() の一枚の砂で張る。地面より低い所は地中へ沈め、端はすべて土か石垣の笠の下に入る"""
    a = np.radians(np.linspace(G1 - 1, 360 + G0 + 1, 1300)); d = np.r_[.02, .10, .2, .3, .4, .5, .62, .75, .9, 1.05, 1.25, 1.5, 1.8, 2.15, 2.55, 3.0, np.arange(3.5, 13.6, .5)]; A, D = np.meshgrid(a, d, indexing='ij'); w = np.degrees(A); R = rw(np.where(w > 180, w - 360, w)) - D; x, z = np.sin(A) * R, np.cos(A) * R; h = hill(x, z); g0 = ground(x, z + O[2]) - O[1]; y = np.where(h > g0 - .03, h, g0 - .12); X = np.stack([x, y, z], -1).reshape(-1, 3); I = tri_grid(*x.shape); I = I[(h > g0 - .06).ravel()[I].any(1)]; I = I if normals(X, I)[:, 1].sum() > 0 else I[:, ::-1]; u, I = np.unique(I, return_inverse=True); X = X[u]
    C = sandcol(X[:, 0], X[:, 2]) * (1 + .045 * fbm(X, .8, 3, 9) - .05 * np.clip(-X[:, 1] * 3, 0, 1))[:, None]; g = soft(Geo().add((X + O, I.reshape(-1, 3)), 'sand', np.clip(C, .02, .95)), 120); B.obj(g.save('s4_fill', deg=120))
@G.rule('荷の山')
def _(g, s):
    """荷の置き場の一枡：同じ荷を下段に並べ、上段は半分ずらして数を減らす。枡ごとに荷の種類を変え、列を通路にそろえる"""
    k = s.a['k']; w = s.s[0]
    if k < 3:
        for lv in range(3):
            n = [2, 2, 1][lv] if s.a.get('top', 3) > lv else 0
            for i in range(n): P(crate(k if lv == 0 or k else (1 if i == 0 else 2)) if lv < 2 else crate([1, 2, 1][k]), s.sub(x=(i - (n - 1) / 2) * 1.18 + rg.normal(0, .03), y=lv * .835 + (0 if k == 0 or lv == 0 else 0), z=rg.normal(0, .03), yaw=rg.normal(0, 3))) if lv == 0 or k == 0 else None
    elif k == 3: [P(barrel(), s.sub(x=x, z=z, yaw=rg.uniform(0, 360))) for x, z in ((-.78, .0), (0, .02), (.78, -.02))]; [P(barrel(), s.sub(x=x, y=1.0, z=.0, yaw=rg.uniform(0, 360))) for x in (-.39, .39)]
    elif k == 4: [P(basket(), s.sub(x=x, z=rg.normal(0, .04), yaw=rg.uniform(0, 360)), k=1.05) for x in (-.55, .55)]
    else: P(cloth(), s.sub(yaw=90)); 
def harbour():
    """荷下ろしの船着き場：石垣の口 → 大階段 → 岸壁 → 海へ伸びる突堤。舟は両脇の吊り腕に四艘、起重機が真珠の網を揚げ、荷は種類ごとの列で階段まで続く"""
    r = rw(QA); H = 17 * .1667; D = 17 * .30 + 1.5; G('基壇', Scope(at(QA, r + 1.3, -5.0).o, s=(7.6, 5.02, 3.4), R=rot([0, 1, 0], QA)), skip=(2,), norail=(0,), col=W0); s = at(QA, r + 3.0 + D - .1, -H); G('大階段', s.sub(h=H), w0=6.4, w1=5.6)
    q_ = s.sub(z=5.0); G('基壇', Scope(q_.at(0, -8.0, 0), s=(19, 8.0, 9.4), R=q_.R), norail=(0, 2), col=W0); e = q_.sub(z=4.7 + 6.6); G('基壇', Scope(e.at(0, -13.4, 0), s=(3.6, 13.4, 13.4), R=q_.R), skip=(2,), norail=(0, 1, 2, 3), col=WP)
    # 床：岸壁は明るい貝色に水色の通り道、突堤まで一本で繋げて人と荷の流れを見せる
    for sg in (-1, 1): G('敷石', q_.sub(x=sg * 6.0, w=7.0, d=9.0), hue=62, edge=0)
    G('敷石', q_.sub(z=6.65, w=2.4, d=22.3), hue=205, edge=0); [kerb((q_.sub(x=sg * x, y=.0, z=z_, yaw=90), L)) for sg in (-1, 1) for x, z_, L in ((1.72, 11.4, 13.2),)]
    kerb((q_.sub(y=.0, z=17.85), 3.6)); [kerb((q_.sub(x=sg * 5.7, y=.0, z=4.55), 7.4)) for sg in (-1, 1)]
    # 舟：突堤の両脇に二艘ずつ、甲板と縁の高さをそろえて吊る
    for sg in (-1, 1):
        for z in (8.3, 14.1):
            P(boat(), q_.sub(x=sg * 3.62, y=-.95, z=z)); [P(davit(), q_.sub(x=sg * 1.68, y=.10, z=z + o, yaw=sg * 90)) for o in (-1.15, 1.15)]
            P(memo('plank', lambda: Geo().add(box(1.5, .07, .62, .015), 'chalk', (.74, .09, 45)).add(box(.06, .10, .62, .01), 'gold', M=TRS([-.5, .005, 0])).add(box(.06, .10, .62, .01), 'gold', M=TRS([.3, .005, 0]))), q_.sub(x=sg * 2.35, y=.19, z=z, yaw=0 if sg > 0 else 180))
            P(crate(1 if sg > 0 else 0), q_.sub(x=sg * 3.62, y=-.19, z=z - .95, yaw=90), k=.72)
    x, z = q_.at(-14.5, 0, -1.0)[[0, 2]] - O[[0, 2]]; nr = gnormal(np.array([x + O[0]]), np.array([z + O[2]])); B.put(boat(), TRSn([[x + O[0], float(gy(x, z)) + O[1] - .10, z + O[2]]], QA + 70, 1.1, up=nr))
    # 起重機：岸壁の右前。腕が右手前の舟の上から網を揚げる
    P(crane(), q_.sub(x=6.6, y=.10, z=1.5, yaw=-28)); P(crane(), q_.sub(x=-7.6, y=.10, z=2.2, yaw=-128), k=.82)
    # 荷の列：左の区は箱と反物、右の区は樽と籠。通り道の両脇にそろえる
    for sg, rows in ((-1, ((-2.9, (0, 1, 0)), (-.6, (2, 5, 1)))), (1, ((-2.9, (3, 3, 4)), (-.7, (4, 0))))):
        for z, ks in rows: [G('荷の山', q_.sub(x=sg * (2.9 + i * 2.55), y=.10, z=z, w=2.4), k=k, top=3 - (i == 0) - (z > -2)) for i, k in enumerate(ks)]
    P(cart(), q_.sub(x=-.35, y=.10, z=-1.9, yaw=168)); P(crate(1), q_.sub(x=-.35, y=.80, z=-1.75, yaw=78)); P(crate(2), q_.sub(x=-.33, y=.80, z=-2.6, yaw=84), k=.8)
    [P(basket(), q_.sub(x=x, y=.10, z=z, yaw=a)) for x, z, a in ((1.05, 5.6, 20), (-1.05, 10.9, 70), (1.0, 11.6, 130), (.2, 16.9, 10))]
    for x in (-8.9, -5.6, 5.6, 8.9): P(memo('bollard', lambda: Geo().add(lathe(pj((.24, 0), (.22, .08), (.15, .14), (.13, .62), q((.20, .68), (.20, .82), 'tor', 5), (0, .84)), 24), 'gold').add(ball(.17), 'pearl_s', V, M=TRS([0, .98, 0]))), q_.sub(x=x, y=.10, z=4.1))
    for x, z in ((-9.0, -4.2), (9.0, -4.2), (-2.05, 4.0), (2.05, 4.0), (-1.4, 17.4), (1.4, 17.4)): P(lamp_post(), q_.sub(x=x, y=.10, z=z), k=1.1)
    [P(flag(i), q_.sub(x=x, y=.10, z=z, yaw=yw), k=.95) for i, x, z, yw in ((0, -9.0, 3.4, 0), (1, 9.0, 3.4, 0), (2, 0, 17.6, 90))]      # 突堤の先の旗は海へ流し、燈に触れさせない
    P(broken_urn(), q_.sub(x=1.75, y=.115, z=1.6, yaw=-60), k=1.25); [P(urnshard(i), q_.sub(x=1.75 + dx, y=.115, z=1.6 + dz, yaw=i * 77), k=1.25) for i, (dx, dz) in enumerate(((-.9, .7), (.3, 1.2), (.9, -.5), (-.5, -1.1)))]
    t = np.linspace(0, 1, 60); X = np.stack([1.2 - 2.0 * t + rg.normal(0, .28 + .3 * t, 60), 0 * t + .17, 2.0 + 1.9 * t + rg.normal(0, .3, 60)], 1); h = rg.choice([20., 70, 200, 320], 60); B.put(PEARL, mul(q_.M()[None], TRSn(X, 0, rg.uniform(.07, .13, 60))), lch(.88, .055, h) / lch(*V))
    rootstones(q_)
    # もやい綱：舟の舳先から岸壁の係船柱へ、たるみをつけて張る（一点物は世界座標）
    g = Geo(); [g.add(tube(spline(np.array([q_.at(sg * 3.62, .65, 6.1), q_.at(sg * (3.62 + (b_ - 3.62) * .5), .18 + .05 * (b_ > 6), 5.1), q_.at(sg * b_, .62, 4.1)]), 40), .035, 8), 'chalk', (.80, .06, 75)) for sg in (-1, 1) for b_ in (5.6,)]; B.obj(g.save('s4_rope'))
def rootstones(q_):
    """岸壁と突堤の根石：壁の足もとに切り石を 0.45m 刻みの段で据え、その外へ捨て石を寄せて、斜面との接ぎ目を隠す"""
    r = np.random.default_rng(81); W = [((-9.5, -4.4), (-9.5, 4.7), -90), ((9.5, 4.7), (9.5, -4.4), 90), ((-9.5, 4.7), (-1.8, 4.7), 0), ((1.8, 4.7), (9.5, 4.7), 0), ((-1.8, 4.9), (-1.8, 18.0), -90), ((1.8, 18.0), (1.8, 4.9), 90), ((-2.2, 18.0), (2.2, 18.0), 0)]; n = 0
    lv = lambda x, z: float(gy(*(q_.at(x, 0, z)[[0, 2]] - O[[0, 2]]))) + O[1] - q_.o[1]      # 岸壁の上面から見た地面の高さ
    for a, b, yaw in W:
        a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); e = (b - a) / L; o = np.array([np.sin(np.radians(yaw)), np.cos(np.radians(yaw))]); m = max(2, int(round(L / 1.45)))
        for k in range(m):
            for row, (pr, up) in enumerate(((.55, .75), (1.15, .25))):
                w = L / m; c = a + e * (k + .5 + .5 * (row % 2) * (k < m - 1)) * w; g = lv(*(c + o * (pr + .4))); y = min(np.ceil((g + up) / .45) * .45 + r.normal(0, .02), -.9); bt = .05 * -y; p = c + o * (bt + pr / 2 - .1); P(footing(int(r.integers(0, 3))), Scope(q_.at(p[0], y - 3.0, p[1]), R=q_.R @ rot([0, 1, 0], yaw + r.normal(0, 1.2)), s=(1, 1, 1)), k=(w * r.uniform(.98, 1.06), 3.0 * r.uniform(.97, 1.03), pr + .9)); n += 1
                if r.random() < .55: s_ = r.uniform(.45, .9); P([grass(int(r.integers(0, 4))), coral(int(r.integers(0, 7))), shellet(int(r.integers(0, 5))), anem(int(r.integers(0, 3)))][int(r.integers(0, 4))], q_.sub(x=(p + o * pr * .35)[0], y=y - .16, z=(p + o * pr * .35)[1], yaw=r.uniform(0, 360)), k=s_)
        for u, d, s_ in zip(r.uniform(-.02, 1.02, int(L * 2.6)), 1.3 + 2.3 * r.random(int(L * 2.6)) ** 1.5, r.uniform(.30, .80, int(L * 2.6))):
            p = a + e * u * L + o * (d + .05 * 7); s_ = s_ * (1.25 - .22 * d); x, z = q_.at(p[0], 0, p[1])[[0, 2]] - O[[0, 2]]
            if slope(x, z) < 1.6: P(rock(int(r.integers(0, 5))), ORG.sub(x, float(gy(x, z)) - .30 * s_, z, yaw=r.uniform(0, 360)), k=s_); n += 1
    print('根石と捨て石', n)
PLACE = P
def ledges():
    """急な面の岩の載せ替え：谷へ向けて棚岩を差し込み、下に小さな持ち出しを添え、岩・草・珊瑚は棚の上へ"""
    r = np.random.default_rng(82); X = []; n = 0
    for x, z, k in sorted(STEEP, key=lambda t: -t[2]):
        if any(np.hypot(x - a, z - b) < 2.7 for a, b in X): continue
        X.append((x, z)); e = .9; g = np.array([gy(x + e, z) - gy(x - e, z), gy(x, z + e) - gy(x, z - e)]); yw = np.degrees(np.arctan2(-g[0], -g[1])); s_ = np.clip(k, .7, 1.5) * r.uniform(.85, 1.1); t = ORG.sub(x, float(gy(x, z)) + .10, z, yaw=yw + r.normal(0, 8)); M = [TRSn([[*t.o]], yw + r.normal(0, 8), s_), TRSn([[*t.sub(x=r.uniform(-.5, .5), y=-.80 * s_, z=-.35 * s_).o]], yw + r.normal(0, 14), s_ * .68)]
        if not all(off_city(ledge(0), m).all() for m in M): continue
        K = [ledge(int(r.integers(0, 4))) for m in M]; ok = not (CUT and any(CUT[0](a_, np.asarray(m).reshape(-1, 3, 4)).any() for a_, m in zip(K, M))); P = PLACE if ok else (lambda *a_, **k_: None)      # 水の帯を突き抜ける棚は、載る物ごと外す（乱数は同じだけ引く）
        if ok:
            for a_, m in zip(K, M): B.put(a_, m); n += 1
        P(rock(int(r.integers(0, 5))), t.sub(x=r.uniform(-.7, .7) * s_, y=-.10, z=-.10 * s_, yaw=r.uniform(0, 360)), k=.48 * s_)
        for _ in range(4): P([grass(int(r.integers(0, 4))), coral(int(r.integers(0, 7))), anem(int(r.integers(0, 3)))][int(r.choice(3, p=[.5, .3, .2]))], t.sub(x=r.uniform(-1.15, 1.15) * s_, y=-.03, z=r.uniform(-.2, .45) * s_, yaw=r.uniform(0, 360)), k=r.uniform(.45, .8) * s_)
    print('急な面の岩', len(STEEP), '→ 棚岩', n)
def gardens():
    """前庭の外の庭（左右の斜めの園路に花壇と亭）と、裏庭"""
    for sg in (-1, 1):
        for i, (x, z) in enumerate(((28, 38.5), (28, 45.5), (38, 36), (48, 33.5), (38, 44), (49, 42), (58, 30), (28, 53), (39, 52))): G('花壇', ORG.sub(sg * x, -.04, z, w=[7.2, 6.0, 5.0][i % 3], d=3.2, yaw=sg * 12))
        G('東屋', ORG.sub(sg * 46, 0, 51), R=2.7, h=3.9, rcol=MAUVE_R if sg > 0 else PEACH_R, roof='onion'); G('円庭', ORG.sub(sg * 46, 0, 51), R=5.2, r0=3.2); G('敷石', ORG.sub(sg * 33.2, 0, 45.0, w=2.6, d=20)); G('敷石', ORG.sub(sg * 41, 0, 28.6, w=20, d=2.4), hue=205); G('敷石', ORG.sub(sg * 43.5, 0, 45.0, w=2.6, d=8), hue=205)
        for x, z in ((24, 34), (33.2, 57), (36, 30.5), (52, 30.5), (55, 38), (43.5, 38)): P(lamp_post(), ORG.sub(sg * x, -.02, z), k=1.15)
        for x, z in ((24, 57), (54, 47), (60, 36), (68, 24), (70, 14), (66, -22)): P(ctree(int(rg.integers(0, 4))), ORG.sub(sg * x, -.06, z, yaw=rg.uniform(0, 360)), k=rg.uniform(1.1, 1.6))
        for x, z in ((30.5, 41), (30.5, 49), (42, 40), (54, 34)): P(bench(), ORG.sub(sg * x, .0, z, yaw=-sg * 90)); P(statue(int(rg.integers(0, 2))), ORG.sub(sg * (x + 4.6), 0, z + 1.2), k=1.1)
    # 裏庭
    G('敷石', ORG.sub(0, 0, -44, w=7, d=20), hue=330); G('円庭', ORG.sub(0, 0, -60), R=9.0, r0=3.6); G('噴水', ORG.sub(0, 0, -60)); D = np.radians(QA)
    for x, z in ((-9, -42), (9, -42), (-20, -46), (15, -48), (-14, -56), (14, -56), (-31, -44), (31, -44), (-42, -36), (42, -36), (-56, -26), (56, -26), (-27, -62), (38, -36)): G('花壇', ORG.sub(x, -.04, z, w=6.4, d=3.4, yaw=np.degrees(np.arctan2(x, z)) * .3))
    for x, z in ((-36, -56), (36, -52), (-50, -46), (52, -40), (-66, -24)): G('東屋', ORG.sub(x, 0, z), R=2.4, h=3.6, rcol=[ROSE_R, TEAL_R, MAUVE_R][int(abs(x)) % 3], roof=['onion', 'bulb'][int(abs(x)) % 2])
    X = poisson([-80, -80], [80, 80], 3.4, 3000, 44, keep=lambda x, z: (np.hypot(x, z) < 76) * ((z < -36) | ((np.abs(x) > 24) & (z > 26)) | (np.abs(x) > 70)) * .75); n = len(X); j = rg.random(n); y = gy(X[:, 0], X[:, 1])
    for lo, hi, L, k in ((0, .16, [ctree(i) for i in range(4)], 1.15), (.16, .62, [grass(i) for i in range(4)], 1.5), (.62, .80, [coral(i) for i in range(7)], 1.0), (.80, .92, [shellet(i) for i in range(5)], 1.4), (.92, 1, [rock(i) for i in range(5)], .7)): i = (j >= lo) & (j < hi); scat(L, X[i, 0], y[i] - .08 * k, X[i, 1], k)
    t = np.linspace(.12, 1, 9); s_ = np.sin(D), np.cos(D)
    for u in t: r_ = 34 + 54 * u; r_ < rw(QA) - 2 and P(lamp_post(), ORG.sub(s_[0] * r_ + 2.2 * s_[1], -.02, s_[1] * r_ - 2.2 * s_[0]), k=1.1)
    G('敷石', Scope(ORG.at(s_[0] * 65, 0, s_[1] * 65), s=(3.4, 1, 42), R=rot([0, 1, 0], QA)), hue=205)

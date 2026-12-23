"""4d 丘の縁：石垣・控え壁・稜堡・垂れる海藻と珊瑚・裾の岩・船着き場。前後の庭。"""
from wings import *
rw = lambda a: 80 + 4.4 * ss(20, 48, np.abs(a))                                  # 石垣の半径（正面は控えめ、横と背は大きく）
def at(a, r, y=0.0, yaw=0): t = np.radians(a); return Scope(ORG.at(np.sin(t) * r, y, np.cos(t) * r), R=rot([0, 1, 0], a + yaw))
G0, G1 = -20.0, 9.5                                                            # 参道が登ってくる口（角度）
QA = 152.0                                                                     # 船着き場の向き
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
    n = int(tot / 6.4); bas = {30: (3.4, 2, TEAL_R), 47: (3.6, 0, ROSE_R), 104: (3.6, 0, TEAL_R), 128: (3.8, 2, ROSE_R), 146: (2.8, 1, PEACH_R), 158: (2.8, 1, PEACH_R), 174: (3.4, 0, ROSE_R), 190: (4.4, 1, TEAL_R), 220: (3.6, 2, ROSE_R), 246: (4.0, 0, MAUVE_R), 312: (3.6, 0, PEACH_R), 328: (3.4, 2, TEAL_R)}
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
    # 庭の縁の砂の吹きだまり
    for v in r.uniform(0, tot, 70): q_ = f(v); w = q_ - 360 if q_ > 180 else q_; P(drift(int(r.integers(0, 3))), at(q_, rw(w) - .45, 0, 180), k=r.uniform(.8, 1.8))
def harbour():
    """船着き場：石垣の口 → 大階段 → 石の桟橋。オウムガイの舟が三艘"""
    r = rw(QA); H = 17 * .1667; D = 17 * .30 + 1.5; G('基壇', Scope(at(QA, r + 1.3, -5.0).o, s=(7.6, 5.02, 3.4), R=rot([0, 1, 0], QA)), skip=(2,), norail=(0,), col=W0); s = at(QA, r + 3.0 + D - .1, -H); G('大階段', s.sub(h=H), w0=6.4, w1=5.6)
    q_ = s.sub(z=5.0); G('基壇', Scope(q_.at(0, -8.0, 0), s=(19, 8.0, 9.4), R=q_.R), norail=(0, 2), col=W0); G('敷石', q_.sub(w=18.6, d=9.0), hue=205)
    for x, z, yw in ((-6.0, 1.2, 62), (5.6, .9, 118)): P(boat(), q_.sub(x=x, y=.10, z=z, yaw=yw)); [P(memo('chock', lambda: Geo().add(box(1.1, .34, .26, .03), 'pearl', V)), q_.sub(x=x, y=.03, z=z, yaw=yw).sub(z=o)) for o in (-1.1, 1.1)]
    x, z = q_.at(-14.5, 0, -1.0)[[0, 2]] - O[[0, 2]]; nr = gnormal(np.array([x + O[0]]), np.array([z + O[2]])); B.put(boat(), TRSn([[x + O[0], float(gy(x, z)) + O[1] - .10, z + O[2]]], QA + 70, 1.1, up=nr))
    for x in np.linspace(-8.6, 8.6, 6): P(memo('bollard', lambda: Geo().add(lathe(pj((.24, 0), (.22, .08), (.15, .14), (.13, .62), q((.20, .68), (.20, .82), 'tor', 5), (0, .84)), 24), 'gold').add(ball(.17), 'pearl_s', V, M=TRS([0, .98, 0]))), q_.sub(x=x, y=.03, z=4.2)); abs(x) > 5 and P(lamp_post(), q_.sub(x=x, y=.03, z=-3.6), k=1.1)
    P(urn(0), q_.sub(x=2.2, y=.05, z=-2.6)); P(urn(1), q_.sub(x=3.4, y=.05, z=-2.9)); P(broken_urn(), q_.sub(x=.6, y=.04, z=-2.4, yaw=70)); 
    p = spline(np.array([q_.at(-8.6, .75, 4.2), q_.at(-7.6, .22, 3.4), q_.at(-6.6, .10, 2.8), q_.at(-5.6, .45, 1.9), q_.at(-4.6, 1.0, 1.9)]), 60); B.obj(Geo().add(tube(p, .035, 8), 'chalk', (.82, .06, 75)).save('s4_rope')); t = np.linspace(0, 1, 34); X = np.stack([.9 + 3.6 * t + rg.normal(0, .3, 34), 0 * t + .16, -1.6 + 3.2 * t + rg.normal(0, .35, 34)], 1); B.put(PEARL, mul(q_.M()[None], TRSn(X, 0, rg.uniform(.07, .12, 34))), lch(.93, .03, 50) / lch(*V))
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

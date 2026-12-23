"""S4 小物と自然物：燈・鉢・珊瑚・海藻・岩・貝・舟・物語の品。部品は原点が足元、+z が正面。"""
from main_tower import *
gy = lambda x, z: ground(np.asarray(x, float) + O[0], np.asarray(z, float) + O[2]) - O[1]      # 宮殿座標での地面
def geo(f): return f
def lamp_post():
    def mk():
        g = Geo().add(lathe(pj((.30, 0), (.30, .12), q((.24, .14), (.24, .28), 'tor', 5), q((.20, .32), (.07, .75), 'cove', 8), (.055, 2.5), q((.10, 2.52), (.10, 2.64), 'tor', 5), (.05, 2.70), (.05, 2.8)), 24), 'gold'); F = petal(.52, 9, 37, 10, dome=.30, th=.06, flare=.2)
        for k in range(4): g.add((F[0] @ rot([1, 0, 0], 30).T, F[1]), 'nacre', shellcol(F, (.86, .07, 20), (.94, .03, 75)), M=TRS([0, 2.72, 0], k * 90))
        return g.add(ball(.27), 'lamp', (.95, .03, 75), M=TRS([0, 3.12, 0])).add(lathe([(.10, 3.38), (.05, 3.46), (.005, 3.8)], 10), 'gold')
    return memo('lamp', mk)
def lantern():
    """吊り燈：鎖と貝の笠（原点が吊り元、下へ1.6m）"""
    def mk():
        g = Geo().add(tube(np.array([[0, 0, 0], [0, -.9, 0]]), .018, 6), 'gold').add(lathe(pj((.03, -.85), q((.06, -.88), (.34, -1.05), 'ovolo', 6)[:, :], (.36, -1.08)), 24)[0:2], 'nacre', (.90, .05, 25)).add(ball(.20), 'lamp', (.95, .03, 75), M=TRS([0, -1.18, 0]))
        for k in range(6): a = k * np.pi / 3; g.add(tube(np.array([[np.sin(a) * .33, -1.07, np.cos(a) * .33], [np.sin(a) * .20, -1.42, np.cos(a) * .20]]), .014, 5), 'gold')
        return g.add(ball(.07), 'pearl_s', V, M=TRS([0, -1.48, 0]))
    return memo('lantern', mk)
def urn(i):
    """壺3種"""
    def mk():
        pr = [[(.34, 0), (.36, .08), (.16, .16), (.13, .26), (.42, .52), (.52, .82), (.40, 1.06), (.34, 1.14), (.48, 1.24)], [(.26, 0), (.28, .06), (.20, .12), (.44, .40), (.46, .66), (.22, .92), (.16, 1.10), (.30, 1.26)], [(.40, 0), (.42, .08), (.30, .14), (.58, .34), (.70, .50), (.74, .58)]][i]; p = spline(np.c_[np.array(pr), np.zeros(len(pr))], 40)[:, :2]; f = [16, 0, 20][i]; P_, I = lathe(np.r_[p, p[::-1] * [.88, 1] + [0, .01]], 80, mod=(lambda T, K: 1 + .05 * np.cos(f * T) * np.sin(np.pi * np.clip(K * 2, 0, 1))) if f else None); g = Geo().add((P_, I), 'nacre', tone(P_, [(.90, .045, 25), (.86, .050, 205), (.90, .040, 80)][i], .02, .01, 12, 2, 3)); a = np.linspace(0, 2 * np.pi, 49)[:-1]; r = p[-1, 0]; g.add(ow(sweep(np.stack([np.sin(a) * r, 0 * a + p[-1, 1], np.cos(a) * r], 1), circle(.028, 7), closed=True)), 'gold'); return g
    return memo(f'urn{i}', mk)
def coral(i, H=1.6):
    """珊瑚5種：0=鹿角の小枝 1=扇 2=卓状の茸 3=丸い脳珊瑚 4=管の束"""
    def mk():
        r = np.random.default_rng(200 + i); c = CORALS[[0, 5, 1, 3, 4, 7, 8][i % 7]]; c = (min(.80, c[0] + .06), c[1] * .80, c[2]); g = Geo()
        if i in (0, 5, 6):
            br = branch(r, L=.42, r=.10, depth=4, n=(2, 3), spread=(20, 40), ratio=(.70, .88), up=.35, wander=7); P_, I, k = tubes(br, 9, 8); y = np.clip(P_[:, 1] / 1.7, 0, 1); g.add((P_, I), 'coral', lch(np.clip(c[0] + .14 * y, .1, .93), c[1] * (1 - .35 * y), c[2] + 10 * y)); [g.add(ball(R[-1] * 1.12, 8, 6), 'coral', (min(.93, c[0] + .17), c[1] * .5, c[2] + 10), M=TRS(P__[-1])) for P__, R, d in br if d == 4]
        elif i == 1: A = np.stack([r.normal(0, .55, 700), r.uniform(.25, 1.9, 700), r.normal(0, .04, 700)], 1); A = A[np.hypot(A[:, 0], A[:, 1] - 1.0) < .95]; X, pa = colonize(A, [[0, 0, 0]], di=.7, dk=.07, step=.05, seed=3, it=120); R = pipes(X, pa, .012, 2.4, .07); P_, I, _ = tubes(chains(X, pa, R), 6); g.add((P_, I), 'coral', lch(c[0] + .10 * np.clip(P_[:, 1] / 1.9, 0, 1), c[1], c[2]))
        elif i == 2:
            for k in range(4): y = .35 + k * .33; R = .72 - .11 * k; th = np.linspace(0, 1, 9); P_, I = lathe(np.array([(.08, y - .30), (.14, y - .12), (R * .9, y), (R, y + .035), (R * .92, y + .06), (.02, y + .02)]), 56, mod=lambda T, K: 1 + .07 * np.sin(T * 5 + k) * ss(.2, .5, K) + .03 * np.sin(T * 17)); g.add((P_ + [r.normal(0, .16), 0, r.normal(0, .16)], I), 'coral', tone(P_, (c[0] + .05 * k / 3, c[1] * .8, c[2] + 6 * k), .03, .01, 8, 3, 3))
        elif i == 3: P_, I = ball(.62, 120, 60); d = 1 + .06 * np.abs(np.sin(9 * fbm(P_, 1.8, 3, 4) * 3.2)) ; g.add((P_ * d[:, None] * [1, .78, 1] + [0, .30, 0], I), 'coral', lch(np.clip(.66 + 2.2 * (d - 1), 0, .9), .085, 45 + 0 * d))
        else:
            for k in range(13): a, u = k * 2.4, .11 * np.sqrt(k); h = r.uniform(.5, 1.3) * (1 - .3 * u); b = np.array([np.sin(a) * u, 0, np.cos(a) * u]); w = r.uniform(.055, .085); pth = np.stack([b, b * 1.3 + [0, h * .5, 0], b * 1.7 + [0, h, 0]]); P_, I = tube(spline(pth, 10), np.linspace(w * .7, w, 10), 14, caps=False); g.add((P_, I), 'soft', lch(np.clip(.62 + .24 * P_[:, 1] / 1.3, 0, .92), .10, c[2])); t = b * 1.7 + [0, h, 0]; g.add(lathe([(w, 0), (w * 1.12, .02), (w * .75, .02), (w * .5, -.12), (.001, -.14)], 14), 'soft', (.80, .07, c[2] + 30), M=TRS(t))
        return soft(g, 60)
    return memo(f'coral{i}', mk)
def kelp(i):
    """垂れる海藻の束（原点が縁。下へ 3〜7m、幅2.5m。手前へ少し離れてから壁に沿う）"""
    def mk():
        r = np.random.default_rng(300 + i); g = Geo(); h0 = [142, 158, 120, 352, 165, 130][i]; L0 = [6.5, 5.0, 4.0, 4.6, 7.5, 3.2][i]
        for k in range(30):
            x = r.normal(0, .62); L = L0 * r.uniform(.35, 1) * np.exp(-(x / 1.5) ** 2); n = max(8, int(L / .16)); t = np.linspace(0, 1, n); p = np.stack([x + .22 * np.sin(t * L * 1.1 + r.uniform(0, 6)) * t + x * .18 * t, .10 * np.sin(np.pi * np.clip(t * 5, 0, 1)) - L * t - r.uniform(0, .5), .30 * np.sin(np.pi * np.clip(t * 2.2 + .12, 0, 1)) ** .6 + .10 * np.sin(t * L * 1.4 + r.uniform(0, 6)) + r.uniform(.02, .22)], 1); w = r.uniform(.045, .085) * (1 - .55 * t) * (1 + .35 * np.sin(t * L * 7)); prf = np.array([(-1, 0), (-.5, .16), (0, .10), (.5, .16), (1, 0), (.5, -.05), (0, -.10), (-.5, -.05)]); P_, I = sweep(p, prf, scale=np.stack([w, w], 1), up=(0, 0, 1), twist=.7 * np.sin(t * L * .8 + r.uniform(0, 6))); y = -P_[:, 1] / L0; g.add(ow((P_, I)), 'weed', lch(np.clip(.54 + .20 * y + r.normal(0, .035), .2, .85), .085, h0 + 12 * y + r.normal(0, 6)))
        for k in range(7): q_ = [r.normal(0, .6), -r.uniform(.1, L0 * .5), .30]; g.add(ball(r.uniform(.04, .075), 10, 7), 'weed', (.72, .10, h0 - 30), M=TRS(q_))
        return g
    return memo(f'kelp{i}', mk)
def grass(i):
    """海草の株（高さ約1m）"""
    def mk():
        r = np.random.default_rng(330 + i); g = Geo(); c = [(.56, .10, 150), (.60, .09, 128), (.64, .085, 172), (.66, .10, 350)][i]
        for k in range(26): a, u = r.uniform(0, 6.28), .24 * np.sqrt(r.random()); L = r.uniform(.5, 1.15); t = np.linspace(0, 1, 9); d = np.array([np.sin(a), 0, np.cos(a)]); p = d * u + np.outer(t ** 2 * L * .35, d) + np.outer(t ** 2 * L * .35, [-.8, 0, .4]) + np.outer(t * L * (1 - .15 * t), [0, 1, 0]); w = .035 * (1 - t ** 2.5) + .004; P_, I = sweep(p, np.array([(-1, 0), (0, .25), (1, 0), (0, -.12)]), scale=np.stack([w, w], 1), up=d); g.add(ow((P_, I)), 'weed', lch(np.clip(c[0] - .08 + .24 * P_[:, 1], .2, .85), c[1], c[2]))
        return g
    return memo(f'grass{i}', mk)
def ctree(i):
    """刈り込んだ珊瑚の木（前庭と庭の立木、高さ約4m）：幹と、枝先に房の玉"""
    def mk():
        r = np.random.default_rng(350 + i); c = [(.74, .10, 8), (.80, .075, 45), (.72, .09, 340), (.78, .06, 200)][i]; br = branch(r, L=1.25, r=.15, depth=4, n=(2, 3), spread=(24, 46), ratio=(.60, .78), up=.25, wander=8); P_, I, _ = tubes(br, 9, 7); g = Geo().add((P_, I), 'coral', tone(P_, (.84, .045, 50), .03, .01, 10, 2, 3))
        for X, R, d in br:
            if d >= 3:
                s_ = r.uniform(.26, .46); Q, J = ball(1.0, 40, 22); k = 1.03 + .24 * (np.sin(Q[:, 0] * 6 + 1) * np.sin(Q[:, 1] * 6 + .6) * np.sin(Q[:, 2] * 6 + 2)) + .10 * fbm(Q + d, 2.2, 2, i); y = Q[:, 1]; g.add((Q * k[:, None] * s_ * [1, .82, 1], J), 'coral', lch(np.clip(c[0] + .08 * y + .30 * (k - 1.08), .3, .93), c[1], c[2] + 8 * y), M=TRS(X[-1]))
        return soft(g, 120)
    return memo(f'ctree{i}', mk)
def rock(i):
    """裾の岩（径約2m）：割れた面と、上面に砂と藻"""
    def mk():
        r = np.random.default_rng(370 + i); Q, J = ball(1.0, 130, 66); k = norm(r.normal(0, 1, (11, 3)) * [1, .55, 1]); h = r.uniform(.62, .92, 11); D = Q @ k.T; cut = np.min(np.where(D > .05, h / np.maximum(D, .05), 9.), 1); d = np.minimum(1.08, -np.log(np.exp(-9 * cut) + np.exp(-9 * 1.05)) / 9) * (1 + .13 * fbm(Q + i * 5, 1.4, 4, i)); P_ = Q * d[:, None]; st = np.sin(P_[:, 1] * 21 + 2.5 * fbm(P_, 1.2, 2, i)); P_ = P_ * (1 + .014 * st)[:, None] * [r.uniform(.95, 1.4), r.uniform(.6, .9), r.uniform(.85, 1.2)]; N = normals(P_, J); u = np.clip(N[:, 1] * (1 if (N * Q).sum() > 0 else -1), 0, 1); return soft(Geo().add((P_, J), 'rock', lch(np.clip(.745 + .11 * u + .10 * fbm(Q, 2.2, 4, 7) + .018 * st, .3, .92), .036 + .012 * u, 48 + 26 * fbm(Q, .8, 2, 3))), 42)
    return memo(f'rock{i}', mk)
def shellet(i):
    """落ちている小貝 5種（約30cm）"""
    def mk():
        g = Geo()
        if i == 0: F = petal(.30, 11, 45, 10, dome=.35, th=.06); g.add((F[0] @ rot([1, 0, 0], -72).T + [0, .05, 0], F[1]), 'nacre', shellcol(F, (.80, .10, 15), (.94, .03, 75)))
        elif i == 1: P_, I, u, v = spire(.62, .13, 7, .5, 0, 220, 16); g.add(ow((P_ @ rot([1, 0, 0], 84).T + [0, .10, -.3], I)), 'nacre', lch(.88 - .10 * np.abs(np.sin(v * np.pi)), .05, 40 + 30 * u))
        elif i == 2: P_, I, u, v = nautilus(.30, 2.2, 3.0, .60, 110, 18); g.add(ow((P_ @ rot([1, 0, 0], 60).T + [0, .16, 0], I)), 'nacre', lch(.90 - .16 * np.abs(np.sin(u * 40)), .055, 35 + 0 * u))
        elif i == 3: P_, I, _ = star(.32, 5, .20, 90, 12); g.add((P_, I[:, ::1]), 'coral', (.74, .12, 35)); 
        else: Q, J = ball(.18, 60, 22); g.add((Q * [1, .72, 1] * (1 + .05 * np.cos(np.arctan2(Q[:, 0], Q[:, 2]) * 10))[:, None] + [0, .12, 0], J), 'chalk', lch(.84 + .08 * np.cos(np.arctan2(Q[:, 0], Q[:, 2]) * 10), .06, 330))
        return g
    return memo(f'shell{i}', mk)
def shard(i):
    """落ちて割れた瓦と欠けた石"""
    def mk():
        r = np.random.default_rng(390 + i)
        if i < 3: a = np.sort(r.uniform(0, 2 * np.pi, 7)); p = np.stack([np.cos(a), np.sin(a)], 1) * r.uniform(.12, .30, (7, 1)); P_, I = extrude(p, .05, .012); return Geo().add(ow((P_ * [1, 1, 1] + [0, .02, 0] + np.c_[0 * P_[:, 0], .12 * P_[:, 0] ** 2 * 3, 0 * P_[:, 0]], I)), 's4_roof', (.80, .05, [8, 318, 196][i]))
        from scipy.spatial import ConvexHull
        X = r.normal(0, 1, (14, 3)); X = norm(X) * r.uniform(.16, .30, (14, 1)) * [1.2, .8, 1]; h = ConvexHull(X); return Geo().add(ow((X + [0, .13, 0], h.simplices)), 'pearl', WARM)
    return memo(f'shard{i}', mk)
def bench():
    def mk():
        g = Geo().add(box(2.0, .12, .62, .03), 'pearl', V, M=TRS([0, .46, 0]))
        for x in (-.72, .72): g.add(scroll(.46, .22), 'pearl', V, M=TRS([x, 0, -.24])).add(box(.24, .46, .3, .02), 'pearl', V, M=TRS([x, 0, -.1]))
        F = petal(.95, 11, 56, 10, dome=.14, th=.07); return g.add((F[0] * [1.0, .85, 1] + [0, .50, -.26], F[1]), 'nacre', shellcol(F, (.84, .08, 12), (.94, .03, 75)))
    return memo('bench', mk)
def harp():
    """貝の竪琴：蝶貝の枠に真珠の弦"""
    def mk():
        p = spline(np.array([[0, 0, 0], [-.35, .25, 0], [-.50, .75, 0], [-.30, 1.30, 0], [.05, 1.45, 0], [.35, 1.30, 0], [.62, 1.42, 0]]), 50); g = Geo().add(ow(tube(p, np.interp(np.linspace(0, 1, 50), [0, .3, 1], [.10, .07, .045]), 12)), 'rosegold').add(ow(tube(spline(np.array([[0, .02, 0], [.35, .55, 0], [.62, 1.42, 0]]), 24), np.linspace(.12, .05, 24), 12)), 'nacre', (.90, .05, 25))
        for k in range(11): u = .10 + .078 * k; a = p[int(12 + 34 * k / 11)]; b = np.array([.62 * (1 - u) ** 1.0 * 1 + 0, 0, 0]); b = np.array([.08 + .50 * u, .10 + 1.20 * u ** 1.25, 0]); g.add(tube(np.array([a, b]), .007, 5), 'silverp')
        return g.add(ball(.10), 'pearl_s', V, M=TRS([.62, 1.50, 0]))
    return memo('harp', mk)
def boat():
    """オウムガイの舟（長さ約5m）：舳先が渦を巻き、舷に真珠、中に敷物と籠"""
    def mk():
        nu, nv = 90, 25; f = lambda U, W: np.stack([(1.05 * np.sin(np.pi * np.clip(U, .0008, .9992)) ** .62) * np.sin((W - .5) * np.pi * .98), .10 + .95 * (1 - np.cos((W - .5) * np.pi * .98)) * (.75 + .5 * (2 * U - 1) ** 2) + .30 * (2 * U - 1) ** 4, (U - .5) * 4.6], -1); P_, I = surf(f, nu, nv); Q, J = thicken(P_ @ rot([1, 0, 0], 90).T, I, nu, nv, .07); Q = Q @ rot([1, 0, 0], -90).T; v = np.tile(np.repeat(np.linspace(0, 1, nu), nv), 2); g = Geo().add((Q, J), 'nacre', lch(.90 - .10 * np.abs(np.sin(v * 50)), .05, 20 + 40 * v))
        for sg in (0, -1): e = P_.reshape(nu, nv, 3)[:, sg]; g.add(ow(tube(e, .055, 8, mode='up')), 'gold'); [g.add(ball(.075, 10, 7), 'pearl_s', V, M=TRS(e[k] + [0, .10, 0])) for k in range(6, 86, 6)]
        X, K, u, _ = nautilus(.62, 2.2, 3.0, .40, 120, 20); g.add(ow((np.stack([X[:, 2], X[:, 1], X[:, 0]], 1), K)), 'nacre', lch(.90 - .12 * np.abs(np.sin(u * 40)), .06, 20 + 30 * u), M=TRS([0, 1.80, 2.32]))
        for z in (-.9, .5): g.add(box(1.7, .08, .42, .02), 'pearl', V, M=TRS([0, .75, z]))
        g.add(lathe([(.30, .02), (.36, .30), (.38, .32), (.32, .32), (.28, .10)], 24), 'chalk', (.80, .07, 70), M=TRS([.1, .80, .5])); [g.add(ball(.12, 12, 8), 'pearl_s', V, M=TRS([.1 + .15 * np.sin(a), 1.12, .5 + .15 * np.cos(a)])) for a in (0, 2.1, 4.2)]; return g
    return memo('boat', mk)
def armill():
    """潮見の輪儀：金の輪を重ねた天球儀"""
    def mk():
        g = Geo().add(lathe(pj((.42, 0), (.42, .12), q((.34, .14), (.34, .26), 'tor', 5), q((.28, .30), (.09, .8), 'cove', 8), (.08, 1.1)), 24), 'pearl', V); a = np.linspace(0, 2 * np.pi, 61)[:-1]
        for k, (e, y) in enumerate(((0, 0), (90, 0), (90, 60), (90, 120), (66, 20), (28, 70))): c = np.stack([np.cos(a), np.sin(a) * 0, np.sin(a)], 1) * (.72 - .02 * k) @ (rot([0, 1, 0], y) @ rot([1, 0, 0], e)).T; g.add(ow(tube(c, .022, 6, closed=True, mode='up' if e != 90 else 'pt')), 'gold' if k % 2 == 0 else 'rosegold', M=TRS([0, 1.85, 0]))
        return g.add(ball(.20), 'pearl_s', V, M=TRS([0, 1.85, 0]))
    return memo('armill', mk)
def teaset():
    """二人分のお茶：貝の卓・椅子二つ・急須と器"""
    def mk():
        g = Geo().add(lathe(pj((.36, 0), (.34, .06), q((.28, .10), (.08, .40), 'cove', 6), (.08, .66), (.62, .72), (.66, .76), (.62, .80), (0, .80)), 40, mod=lambda T, K: 1 + .04 * np.abs(np.cos(6 * T)) * (K > .6)), 'nacre', (.90, .04, 30))
        for sx in (-1, 1): F = petal(.62, 9, 45, 9, dome=.26, th=.06); g.add(lathe([(.24, 0), (.20, .05), (.06, .12), (.06, .40), (.36, .44), (.36, .50), (0, .50)], 24), 'pearl', V, M=TRS([sx * 1.05, 0, 0])).add((F[0] + [0, .48, -.28], F[1]), 'nacre', shellcol(F, (.82, .09, 8), (.94, .03, 75)), M=TRS([sx * 1.05, 0, 0], -90 * sx)).add(lathe([(.05, 0), (.06, .01), (.03, .02), (.09, .09), (.095, .12), (.08, .11), (.02, .03)], 16), 'pearl_s', V, M=TRS([sx * .36, .80, .05]))
        g.add(lathe([(.08, 0), (.15, .08), (.15, .14), (.06, .22), (.07, .24), (.02, .28)], 20), 'rosegold', M=TRS([0, .80, -.1])).add(ball(.03), 'pearl_s', V, M=TRS([0, 1.10, -.1])); return g
    return memo('teaset', mk)
def anem(i):
    """磯巾着の花（径約60cm）"""
    def mk():
        r = np.random.default_rng(420 + i); c = [(.78, .10, 355), (.82, .08, 60), (.76, .08, 300)][i]; g = Geo().add(lathe([(.16, 0), (.13, .12), (.20, .24), (.16, .27), (0, .25)], 20), 'soft', c)
        for k in range(34): a = k * 2.39996; u = .19 * np.sqrt((k + 1) / 34); L = r.uniform(.22, .34); d = np.array([np.sin(a), 0, np.cos(a)]); t = np.linspace(0, 1, 7)[:, None]; p = d * u + [0, .25, 0] + d * t ** 1.6 * L * .9 * (u / .19) + np.array([0, 1, 0]) * t * L * (1 - .5 * t); P_, I = tube(p, np.r_[np.linspace(.024, .016, 6), .020], 7); g.add((P_, I), 'soft', lch(np.clip(c[0] + .12 * (P_[:, 1] - .25) / .3, .2, .93), c[1], c[2]))
        return g
    return memo(f'anem{i}', mk)
def hermit():
    """ヤドカリ：巻き貝を背負い、行列をつくる（約40cm）"""
    def mk():
        P_, I, u, v = spire(.42, .15, 5, .5, 0, 160, 16); g = Geo().add(ow((P_ @ rot([1, 0, 0], -58).T + [0, .14, -.02], I)), 'nacre', lch(.90 - .12 * np.abs(np.sin(v * np.pi)), .06, 20 + 40 * u)).add(ball(.075), 'coral', (.74, .13, 30), M=TRS([0, .10, .12]))
        for s_ in (-1, 1):
            for k in range(3): g.add(tube(spline(np.array([[s_ * .05, .10, .10 - k * .05], [s_ * .16, .15, .12 - k * .08], [s_ * .22, 0, .14 - k * .10]]), 8), np.linspace(.018, .008, 8), 6), 'coral', (.76, .12, 32))
            g.add(ball(.045), 'coral', (.72, .14, 28), M=TRS([s_ * .09, .07, .24])).add(tube(np.array([[s_ * .03, .15, .15], [s_ * .04, .23, .18]]), .008, 5), 'coral', (.80, .10, 40)).add(ball(.018, 8, 6), 'chalk', (.30, .03, 280), M=TRS([s_ * .04, .24, .18]))
        return g
    return memo('hermit', mk)
def broken_urn():
    """割れて横たわる壺"""
    def mk():
        p = spline(np.array([(.34, 0, 0), (.36, .08, 0), (.16, .16, 0), (.13, .26, 0), (.42, .52, 0), (.52, .82, 0), (.40, 1.06, 0), (.34, 1.14, 0), (.48, 1.24, 0)]), 40)[:, :2]; P_, I = lathe(np.r_[p, p[::-1] * [.88, 1] + [0, .01]], 90); c = P_[I].mean(1); a = np.arctan2(c[:, 0], c[:, 2]); keep = ~((c[:, 1] > .62 + .16 * np.sin(a * 5) + .1 * np.sin(a * 11)) & (np.abs(a) < 1.25)); return Geo().add((P_ @ rot([1, 0, 0], 82).T + [0, .46, 0], I[keep]), 'nacre', tone(P_, (.90, .045, 25), .02, .01, 12, 2, 3))
    return memo('urnbrk', mk)
def drift(i):
    """砂の吹きだまり（奥行1・幅2の低い山。壁ぎわ z=0 が高い）"""
    def mk(): f = lambda U, W: np.stack([(U - .5) * 2.4, .30 * np.maximum(np.sin(np.pi * U), 0) ** 1.3 * (1 - W) ** 1.6 * (1 + .25 * np.sin(U * 13 + i * 2)) - .03 + .012 * np.sin(W * 26 + U * 5), W * 1.2 - .06], -1); P_, I = surf(f, 60, 26); I = I if normals(P_, I)[:, 1].sum() > 0 else I[:, ::-1]; return Geo().add((P_, I), 'sand', tone(P_, SAND, .02, .006, 5, 2, 3))
    return memo(f'drift{i}', mk)
def barnacle(i):
    """富士壺と小さな筒の付着（直径約70cm の群れ。+z が外）"""
    def mk():
        r = np.random.default_rng(440 + i); g = Geo()
        for k in range(22): a, u = r.uniform(0, 6.28), .36 * np.sqrt(r.random()); s_ = r.uniform(.03, .075); P_, I = lathe(np.array([(1.2, 0), (.95, .5), (.62, 1.1), (.48, 1.05), (.35, .5), (0, .45)]) * s_, 14, mod=lambda T, K: 1 + .10 * np.cos(6 * T)); g.add((P_ @ rot([1, 0, 0], 90).T + [np.sin(a) * u, np.cos(a) * u, 0], I), 'chalk', (.86 + r.normal(0, .02), .035, r.uniform(20, 80)))
        return g
    return memo(f'barn{i}', mk)

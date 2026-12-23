"""S4 小物と自然物：燈・鉢・珊瑚・海藻・岩・貝・舟・物語の品。部品は原点が足元、+z が正面。"""
from main_tower import *
G0, G1 = -20.0, 9.5                                                            # 参道が登ってくる口（角度）
QA = 152.0                                                                     # 船着き場の向き
rw = lambda a: 80 + 4.4 * ss(20, 48, np.abs(a))                                  # 石垣の半径（正面は控えめ、横と背は大きく）
# 稜堡：角度 → (半径, 頂の型, 屋根色)
BAS = {30: (3.4, 2, TEAL_R), 47: (3.6, 0, ROSE_R), 104: (3.6, 0, TEAL_R), 128: (3.8, 2, ROSE_R), 146: (2.8, 1, PEACH_R), 158: (2.8, 1, PEACH_R), 174: (3.4, 0, ROSE_R), 190: (4.4, 1, TEAL_R), 220: (3.6, 2, ROSE_R), 246: (4.0, 0, MAUVE_R), 312: (3.6, 0, PEACH_R), 328: (3.4, 2, TEAL_R)}
def hill(x, z):
    """丘の縁の裏込めの砂の高さ。地面が石垣の手前で落ちる分を天端まで埋め、欄干の根に吹き溜まりを盛る。参道口では地面の下へ潜って消える"""
    x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); r = np.hypot(x, z); a = np.degrees(np.arctan2(x, z)); d = rw(a) - r; m = r * np.radians(np.maximum(np.maximum(G0 - a, a - G1), 0)); Q = np.stack([x.ravel(), 0 * x.ravel(), z.ravel()], 1); f = lambda s_, o, i: fbm(Q, s_, o, i).reshape(x.shape).astype(float)
    b = .52 * np.clip(.30 + 1.9 * f(.17, 2, 52), 0, 1) * ss(.02, .55, d) * np.exp(-(np.maximum(d - .55, 0) / 1.15) ** 1.4) * (1 + .5 * f(.9, 2, 53))
    for k, (R, _, _) in BAS.items(): b = b * ss(R + .4, R + 2.6, np.hypot(x - np.sin(np.radians(k)) * (rw(k if k < 180 else k - 360) + .6), z - np.cos(np.radians(k)) * (rw(k if k < 180 else k - 360) + .6)))
    q_ = np.radians(QA); b = b * ss(4.5, 7.5, np.abs(x * np.cos(q_) - z * np.sin(q_)) + 99 * (x * np.sin(q_) + z * np.cos(q_) < 0)); y = -.015 + .05 * f(.30, 3, 51) + b - 2.6 * (1 - ss(0, 5.5, m)) - .30 * ss(8.5, 12.5, d); return np.where((d > .015) & (d < 14), y, -99.)
gy = lambda x, z: np.maximum(ground(np.asarray(x, float) + O[0], np.asarray(z, float) + O[2]) - O[1], hill(x, z))      # 宮殿座標での地面（縁は裏込めの砂の面）
_SC = []
def sandcol(x, z):
    """海底の網（6a）の頂点色を拾い、丘の砂と同じ色にする。網がまだ無い時は代表色"""
    if not _SC:
        try:
            from kit import load
            from scipy.spatial import cKDTree
            D = load('s6_seabed'); q_ = D['P'] - O; k = (np.hypot(q_[:, 0], q_[:, 2]) < 78) & (np.abs(q_[:, 1]) < .12); _SC.append((cKDTree(q_[k][:, [0, 2]]), D['C'][k].astype(float)))
        except Exception: _SC.append(None)
    x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); c0 = np.array([.858, .462, .374])
    if _SC[0] is None: return np.ones((x.size, 1)) * c0
    T, C = _SC[0]; w, j = T.query(np.stack([x.ravel(), z.ravel()], 1), 24); w = 1 / (w + .6); return (C[j] * w[..., None]).sum(1) / w.sum(1)[:, None]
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
        r = np.random.default_rng(370 + i); Q, J = ball(1.0, 130, 66); k = norm(r.normal(0, 1, (11, 3)) * [1, .55, 1]); h = r.uniform(.62, .92, 11); D = Q @ k.T; cut = np.min(np.where(D > .05, h / np.maximum(D, .05), 9.), 1); d = np.minimum(1.08, -np.log(np.exp(-9 * cut) + np.exp(-9 * 1.05)) / 9) * (1 + .13 * fbm(Q + i * 5, 1.4, 4, i)); P_ = Q * d[:, None]; st = np.sin(P_[:, 1] * 21 + 2.5 * fbm(P_, 1.2, 2, i)); P_ = P_ * (1 + .014 * st)[:, None] * [r.uniform(.95, 1.4), r.uniform(.6, .9), r.uniform(.85, 1.2)]; N = normals(P_, J); u = np.clip(N[:, 1] * (1 if (N * Q).sum() > 0 else -1), 0, 1); return soft(Geo().add((P_, J), 'rock', lch(np.clip(.745 + .11 * u + .10 * fbm(Q, 2.2, 4, 7) + .018 * st, .3, .92), .052 + .012 * u, 46 + 26 * fbm(Q, .8, 2, 3))), 42)
    return memo(f'rock{i}', mk)
def ledge(i):
    """棚岩（幅3.4・奥行2.3・厚み約0.9、上面 y=0）：不揃いな地層が五枚重なり、奥（-z）は斜面へ刺さる。+z が谷側"""
    def mk():
        r = np.random.default_rng(610 + i); T = np.linspace(0, 2 * np.pi, 181)[:-1]; e = lambda s, a, k: fbm(np.stack([np.sin(T) * a + k * 7.3, np.cos(T) * a, 0 * T + s], 1), 1., 4, 61 + i).astype(float); base = 1 + .42 * e(1, 1.5, i); th = r.uniform(.11, .25, 5); y = -np.r_[0, np.cumsum(th)]; sc_ = np.array([.90, 1.0, .93, .97, .78]) * r.uniform(.95, 1.05, 5); P_ = [np.stack([0 * T, 0 * T + .02, 0 * T], 1)]
        for f in (.35, .7): R = base * sc_[0] * f; P_.append(np.stack([np.sin(T) * R * 1.7, .02 + .05 * e(9, 3, i) * f, np.cos(T) * R * 1.15], 1))
        for l in range(5):
            R = base * sc_[l] * (1 + .16 * e(20 + l, 3.2, i)); tilt = .05 * np.sin(T + l)
            for dr, yy in ((-.035, y[l]), (0., y[l] - .035), (.012, (y[l] + y[l + 1]) / 2), (-.01, y[l + 1] + .02)): P_.append(np.stack([np.sin(T) * (R + dr) * 1.7, yy + tilt, np.cos(T) * (R + dr) * 1.15], 1))
        P_.append(np.stack([np.sin(T) * .5, 0 * T + y[-1] - .28, np.cos(T) * .3], 1)); P_.append(np.stack([0 * T, 0 * T + y[-1] - .3, 0 * T], 1)); m = len(P_); X = np.stack(P_, 1).reshape(-1, 3); I = tri_grid(180, m, cu=True); lay = np.tile(np.r_[0, 0, 0, np.repeat(np.arange(5), 4), 4, 4], 180); top = np.tile(np.arange(m) < 4, 180); f = fbm(X, 1.1, 4, 5); L = np.where(top, .845, np.array([.80, .70, .765, .68, .72])[lay]) + .05 * f; C = np.where(top, .050, np.array([.052, .062, .050, .066, .058])[lay]); h = np.where(top, 52, np.array([40, 22, 58, 12, 34])[lay]) + 24 * f; return Geo().add((X, I if (normals(X, I) * (X - X.mean(0))).sum() > 0 else I[:, ::-1]), 'rock', lch(np.clip(L, .3, .92), C, h))
    return memo(f'ledge{i}', mk)
def footing(i):
    """根石（幅1・高さ1・奥行1 の切り石、上面が斜めに面取り）。岸壁の足もとへ段々に据える"""
    def mk():
        Q, J = ball(1., 96, 64); m = np.abs(Q) ** 7; X = Q / (m.sum(1) ** (1 / 7.))[:, None] * [.49, .5, .5]; f = fbm(X * [1.5, 3, 1.5] + i * 3.7, 2.2, 4, 4); X = X * (1 + .10 * f - .012 * np.cos(X[:, 1] * 46))[:, None] + [0, .5, 0]; return soft(Geo().add((X, J), 'rock', lch(np.clip(.80 + .10 * f + .02 * np.cos(X[:, 1] * 46), .3, .92), .052 + .02 * np.clip(-f, 0, 1), [40, 58, 22][i] + 40 * f)), 50)
    return memo(f'footing{i}', mk)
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
def crate(i):
    """荷の箱（幅1.1）：0=閉じた箱 1=真珠を詰めた箱 2=珊瑚の枝を詰めた箱。金の帯と貝の錠"""
    def mk():
        r = np.random.default_rng(520 + i); c = [(.75, .095, 200), (.78, .105, 18), (.82, .085, 74)][i]; W, H, D = 1.1, .74, .78; g = Geo()
        for y in range(3): [g.add(box(W, H / 3 - .012, .06, .012), 'chalk', (c[0] + r.normal(0, .02), c[1], c[2] + r.normal(0, 4)), M=TRS([0, y * H / 3, sz * (D / 2 - .03)])) for sz in (-1, 1)]; [g.add(box(.06, H / 3 - .012, D - .10, .012), 'chalk', (c[0] - .03, c[1], c[2]), M=TRS([sx * (W / 2 - .03), y * H / 3, 0])) for sx in (-1, 1)]
        g.add(box(W - .1, .05, D - .1, 0), 'chalk', (c[0] - .1, c[1], c[2]), M=TRS([0, .02, 0])); [g.add(box(.09, H + .02, .09, .02), 'gold', M=TRS([sx * (W / 2 - .02), 0, sz * (D / 2 - .02)])) for sx in (-1, 1) for sz in (-1, 1)]; [g.add(box(W + .03, .06, D + .03, .01), 'gold', M=TRS([0, y, 0])) if y < .1 else None for y in (.0,)]
        F = petal(.17, 7, 29, 8, dome=.2, th=.02); g.add((F[0] + [0, H * .42, D / 2 + .01], F[1]), 'gold')
        if i == 0: g.add(box(W + .06, .09, D + .06, .03), 'chalk', (c[0] + .05, c[1], c[2]), M=TRS([0, H, 0])); [g.add(box(.08, .11, D + .09, .02), 'gold', M=TRS([x, H - .005, 0])) for x in (-.32, .32)]
        elif i == 1: [g.add(ball(w := r.uniform(.065, .10), 12, 8), 'pearl_s', (.92, .04, r.choice([20, 70, 200, 320])), M=TRS([r.uniform(-.42, .42), H - .10 + .10 * r.random(), r.uniform(-.28, .28)])) for _ in range(70)]; g.add(box(W - .12, .05, D - .12, 0), 'pearl_s', (.90, .04, 40), M=TRS([0, H - .16, 0]))
        else:
            for k in range(7): br = branch(np.random.default_rng(530 + k), L=.20, r=.045, depth=3, n=(2, 3), spread=(20, 40), ratio=(.70, .88), up=.4, wander=7); P_, I, _ = tubes(br, 8, 6); g.add((P_ + [(k - 3) * .13, H - .28, r.uniform(-.15, .15)], I), 'coral', [(.72, .14, 20), (.80, .11, 80), (.74, .11, 340)][k % 3])
        return g
    return memo(f'crate{i}', mk)
def barrel():
    """樽：巻貝色の側板に金の箍"""
    def mk():
        p = q((.30, .02), (.30, .98), 'tor', 14) if 0 else spline(np.array([(.28, 0, 0), (.36, .25, 0), (.385, .5, 0), (.36, .75, 0), (.28, 1.0, 0)]), 22)[:, :2]; P_, I = lathe(np.r_[p, [(.25, 1.0), (.24, .94), (.01, .94)]], 64, mod=lambda T, K: 1 - .022 * (np.abs(np.sin(8 * T)) < .16)); a = np.arctan2(P_[:, 0], P_[:, 2]); g = Geo().add((P_, I), 'chalk', lch(.68 + .05 * np.sin(np.floor(a * 16 / np.pi / 2 * 1.0) * 5), .095, 35)); [g.add(lathe([(R, y - .035), (R + .018, y - .03), (R + .018, y + .03), (R, y + .035)], 48), 'gold') for R, y in ((.325, .12), (.378, .36), (.378, .64), (.325, .88))]; return g
    return memo('barrel', mk)
def basket():
    """真珠を盛った編み籠（径90cm）"""
    def mk():
        g = Geo(); r = np.random.default_rng(560); [g.add(tube(np.stack([np.sin(a := np.linspace(0, 2 * np.pi, 72)) * (R := .30 + .13 * k / 7 + .012 * np.cos(a * 18 + np.pi * (k % 2))), 0 * a + .035 + k * .062, np.cos(a) * R], 1), .034, 7), 'chalk', (.74 - .03 * (k % 2), .09, 62)) for k in range(8)]; g.add(lathe([(.42, .40), (.30, .02), (.01, .02)], 32), 'chalk', (.62, .08, 55)); g.add(lathe([(.42, .40), (.28, .50), (.01, .56)], 32), 'pearl_s', (.90, .04, 30)); [g.add(ball(r.uniform(.07, .10), 12, 8), 'pearl_s', (.92, .045, r.choice([20, 70, 200, 320])), M=TRS([np.sin(a) * R, .46 + .13 * (1 - (R / .40) ** 2), np.cos(a) * R])) for a, R in zip(r.uniform(0, 6.28, 46), .38 * np.sqrt(r.random(46)))]; return g
    return memo('basket', mk)
def cloth():
    """巻いた海絹の反物を三本積む"""
    def mk():
        g = Geo()
        for (x, y), c in zip(((-.2, .19), (.2, .19), (0, .53)), ((.68, .12, 350), (.80, .10, 85), (.66, .10, 200))): a = np.linspace(0, 9 * np.pi, 160); R = .19 * (.25 + .75 * a / a[-1]); f = np.stack([x + np.cos(a) * R, y + np.sin(a) * R], 1); P_ = np.concatenate([np.c_[f, np.full(len(f), z)] for z in (-.75, .75)]); g.add((P_, tri_grid(2, len(f))), 'soft', c); [g.add(lathe([(.193, z - .04), (.202, z - .03), (.202, z + .03), (.193, z + .04)], 32), 'gold', M=np.c_[rot([1, 0, 0], 90), [x, y, 0]]) for z in (-.45, .45)]
        return g
    return memo('cloth', mk)
def cart():
    """手押しの荷車：二輪、貝の箱を載せる"""
    def mk():
        g = Geo().add(box(1.25, .08, 1.9, .02), 'chalk', (.70, .09, 45), M=TRS([0, .62, 0])); [g.add(box(.06, .30, 1.9, .015), 'chalk', (.74, .09, 45), M=TRS([sx * .60, .66, 0])) for sx in (-1, 1)]
        for sx in (-1, 1): X = [sx * .74, .52, -.1]; a = np.linspace(0, 2 * np.pi, 49); g.add(tube(np.stack([0 * a, np.sin(a) * .47, np.cos(a) * .47], 1) + X, .05, 8), 'gold'); [g.add(tube(np.array([X, np.array(X) + [0, np.sin(t) * .46, np.cos(t) * .46]]), .028, 6), 'gold') for t in np.arange(8) * np.pi / 4]; g.add(ball(.10, 14, 9), 'pearl_s', V, M=TRS(X)); g.add(tube(np.array([[sx * .5, .66, .9], [sx * .42, .80, 1.6], [sx * .40, .95, 2.05]]), .035, 8), 'gold')
        g.add(tube(np.array([[-.42, .95, 2.05], [.42, .95, 2.05]]), .04, 8), 'gold').add(tube(np.array([[-.74, .52, -.1], [.74, .52, -.1]]), .04, 8), 'gold').add(tube(np.array([[0, .64, .85], [0, .02, 1.0]]), .04, 8), 'gold'); return g
    return memo('cart', mk)
def crane():
    """荷揚げの起重機：真珠母の柱、金の渦の腕、巻き胴、綱と網に入った大真珠（腕は +z へ 5.2m）"""
    def mk():
        g = Geo().add(lathe(pj((.85, 0), (.85, .16), q((.70, .22), (.42, .8), 'cove', 8), (.36, .9), (.27, 5.0), q((.30, 5.02), (.30, 5.3), 'tor', 6), (.05, 5.5)), 48, mod=lambda T, K: 1 + .03 * np.cos(10 * T)), 'pearl', (.88, .05, 30)); arm = spline(np.array([[0, 4.7, -1.5], [0, 5.3, 0], [0, 6.2, 2.0], [0, 6.5, 4.0], [0, 6.15, 5.2]]), 40); g.add(tube(arm, np.linspace(.17, .11, 40), 12), 'gold'); g.add(tube(np.array([[0, 2.7, .2], [0, 4.6, 1.3], [0, 6.1, 2.4]]), .09, 10), 'gold'); g.add(ball(.42, 26, 16), 'pearl_s', (.93, .035, 40), M=TRS([0, 4.6, -1.6]))
        a = np.linspace(0, 3.6 * np.pi, 90); R = .62 * np.exp(-a / 5.5); g.add(tube(np.stack([0 * a, 6.15 + .0 + np.sin(a) * R - .0, 5.2 - .62 + np.cos(a) * R], 1), np.linspace(.10, .04, 90), 8), 'gold'); g.add(lathe([(.0, -.42), (.24, -.40), (.24, .40), (.0, .42)], 24), 'chalk', (.70, .09, 45), M=np.c_[rot([0, 0, 1], 90), [0, 1.7, .48]])
        g.add(tube(np.array([[0, 1.7, .72], [0, 5.1, .9], [0, 6.3, 2.2], [0, 6.62, 4.0], [0, 6.2, 5.25], [0, 2.95, 5.25]]), .032, 6), 'chalk', (.80, .06, 75)); r = np.random.default_rng(570); T = [0, 2.0, 5.25]
        for k in range(12): t = np.linspace(0, 1, 26); w = .74 * np.sin(np.pi * np.clip(t * .97 + .03, 0, 1)) ** .8; [g.add(tube(np.stack([np.sin(k * np.pi / 6 + sg * t * 1.5) * w, 2.98 - 1.72 * t, 5.25 + np.cos(k * np.pi / 6 + sg * t * 1.5) * w], 1), .018, 5), 'chalk', (.80, .07, 75)) for sg in (-1, 1)]
        n = 0; Q = r.normal(0, 1, (60, 3)); Q = Q / np.linalg.norm(Q, axis=1)[:, None] * (.50 * r.random(60) ** .33)[:, None]; [g.add(ball(r.uniform(.15, .20), 16, 10), 'pearl_s', (.90, .055, r.choice([20, 60, 200, 320])), M=TRS(np.array(T) + v * [1, 1.05, 1])) for v in Q]; return g
    return memo('crane', mk)
def davit():
    """舟を吊る金の腕（根が原点、+z へ 1.95m 張り出し、綱が 1.55m 下りて舟の縁へ）"""
    def mk():
        p = spline(np.array([[0, 0, 0], [0, 1.3, -.05], [0, 2.25, .45], [0, 2.45, 1.3], [0, 2.20, 1.95]]), 34); g = Geo().add(tube(p, np.linspace(.10, .06, 34), 10), 'gold').add(lathe(pj((.26, 0), (.26, .08), q((.22, .10), (.12, .34), 'cove', 6)), 20), 'gold').add(ball(.12, 14, 9), 'pearl_s', V, M=TRS([0, 2.20, 1.95])); g.add(tube(np.array([[0, 2.2, 1.95], [0, .40, 1.95]]), .025, 6), 'chalk', (.80, .06, 75)); [g.add(tube(np.array([[0, .95, 1.95], [0, .30, 1.95 + sg * .92]]), .022, 6), 'chalk', (.80, .06, 75)) for sg in (-1, 1)]; return g
    return memo('davit', mk)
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
URNP = lambda: spline(np.array([(.34, 0, 0), (.36, .08, 0), (.16, .16, 0), (.13, .26, 0), (.42, .52, 0), (.52, .82, 0), (.40, 1.06, 0), (.34, 1.14, 0), (.48, 1.24, 0)]), 110)[:, :2]
def _urnbody():
    """割れ壺の網：外は深い水色の釉、金の帯と口縁、内は乳白。割れ目は背（-z）側"""
    p = URNP(); P_, I = lathe(np.r_[p, p[::-1] * [.88, 1] + [0, .01]], 280); n = len(P_) // (2 * len(p)); inn = np.tile(np.arange(2 * len(p)) >= len(p), n) if len(P_) == n * 2 * len(p) else np.hypot(P_[:, 0], P_[:, 2]) < 0; y = P_[:, 1]; a = np.arctan2(P_[:, 0], P_[:, 2]); wave = .045 * np.sin(a * 9); band = (np.abs(y - .62 - wave) < .022) | (np.abs(y - 1.02) < .02); C = lch(.60 + .10 * np.sin(y * 9) + .03 * fbm(P_, 6, 2, 3), .105, 200 + 18 * y); C[inn] = lch(.93, .035, 60); C[band & ~inn] = lch(.82, .10, 84); c = P_[I].mean(1); a = np.arctan2(c[:, 0], -c[:, 2]); hole = (c[:, 1] > .50 + .13 * np.sin(a * 5) + .08 * np.sin(a * 11 + 1)) & (np.abs(a) < 1.15 + .12 * np.sin(c[:, 1] * 17)); return P_, I, C, hole, a, inn
def broken_urn():
    """割れて横たわる壺。口は +z、割れ目は上を向き、内の乳白と真珠が覗く"""
    def mk():
        P_, I, C, h, a, inn = _urnbody(); g = Geo().add((P_ @ rot([1, 0, 0], 82).T + [0, .50, 0], I[~h]), 'pearl_s', C); r = np.random.default_rng(6); [g.add(ball(w := r.uniform(.07, .11), 16, 10), 'pearl_s', (.94, .035, r.choice([20, 70, 320])), M=TRS([r.uniform(-.26, .26), .50 - .40 + w + .10 * r.random(), r.uniform(.55, 1.05)])) for _ in range(16)]; return g
    return memo('urnbrk', mk)
def urnshard(i):
    """割れ壺から落ちた破片（釉の面を上に、床へ伏せて置く）"""
    def mk():
        P_, I, C, h, a, inn = _urnbody(); k = h & (np.digitize(a, [-.55, .05, .55]) == i); J = I[k]; u, J = np.unique(J, return_inverse=True); X = P_[u]; J = J.reshape(-1, 3); X = X - X.mean(0); e = np.linalg.svd(X[::3], full_matrices=False)[2]; Y = X @ np.stack([e[0], e[2] * np.sign(e[2] @ [0, 0, -1.] + 1e-9), np.cross(e[0], e[2] * np.sign(e[2] @ [0, 0, -1.] + 1e-9))], 0).T; return Geo().add((Y - [0, Y[:, 1].min(), 0], J), 'pearl_s', C[u])
    return memo(f'urnsh{i}', mk)
def drift(i):
    """砂の吹きだまり（奥行1・幅2の低い山。壁ぎわ z=0 が高い）。縁は床の下まで折り込み、切り口を見せない"""
    def mk():
        f = lambda U, W: np.stack([(U - .5) * 2.4 * (1 + .10 * np.sin(W * 5 + i)), .30 * np.maximum(np.sin(np.pi * U), 0) ** 1.3 * (1 - W) ** 1.6 * (1 + .25 * np.sin(U * 13 + i * 2)) - .03 + .012 * np.sin(W * 26 + U * 5) * np.sin(np.pi * U), W * (1.0 + .22 * np.sin(U * 9 + i * 2)) - .06], -1); P_, I = surf(f, 60, 26); G_ = P_.reshape(60, 26, 3); G_[[0, -1], :, 1] = -.30; G_[:, [0, -1], 1] = -.30; P_ = G_.reshape(-1, 3); I = I if normals(P_, I)[:, 1].sum() > 0 else I[:, ::-1]
        return soft(Geo().add((P_, I), 'sand', np.array([[.858, .462, .374]]) * (1 + .05 * fbm(P_ + i, 2., 3, 5))[:, None]), 60)
    return memo(f'drift{i}', mk)
def barnacle(i):
    """富士壺と小さな筒の付着（直径約70cm の群れ。+z が外）"""
    def mk():
        r = np.random.default_rng(440 + i); g = Geo()
        for k in range(22): a, u = r.uniform(0, 6.28), .36 * np.sqrt(r.random()); s_ = r.uniform(.03, .075); P_, I = lathe(np.array([(1.2, 0), (.95, .5), (.62, 1.1), (.48, 1.05), (.35, .5), (0, .45)]) * s_, 14, mod=lambda T, K: 1 + .10 * np.cos(6 * T)); g.add((P_ @ rot([1, 0, 0], 90).T + [np.sin(a) * u, np.cos(a) * u, 0], I), 'chalk', (.86 + r.normal(0, .02), .035, r.uniform(20, 80)))
        return g
    return memo(f'barn{i}', mk)

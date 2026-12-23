"""S4 部品その2：柱・欄干・控え壁・頂華・旗・瓦屋根・巻き貝・像・噴水。"""
from bits import *
def column(H, r, style='flute', cap=True):
    """柱：台座・溝か捻りの柱身・貝の柱頭"""
    def mk():
        n = max(48, int(2 * np.pi * r / .025) // 16 * 16) if r < .6 else 96; hc = min(2.6 * r, H * .14); b = min(1.5 * r, H * .1)
        base = pj((1.55 * r, 0), (1.55 * r, .30 * b), q((1.45 * r, .32 * b), (1.45 * r, .62 * b), 'tor', 6), (1.25 * r, .64 * b), q((1.18 * r, .70 * b), (1.18 * r, .92 * b), 'tor', 5), (1.04 * r, b)); g = Geo().add(lathe(base, n), 'pearl', V)
        ys = np.linspace(b, H - hc, 40 if style == 'twist' else 14); t = (ys - b) / (H - hc - b); R = r * (1.0 - .14 * t ** 1.6); th = np.arange(n) * 2 * np.pi / n; T, Y = np.meshgrid(th, t, indexing='ij'); fl = ss(0, .04, Y) * ss(1, .96, Y); k = 1 - (.10 * np.abs(np.cos(3 * T + Y * H / r * .55)) ** 1.5 if style == 'twist' else .055 * np.abs(np.cos(8 * T)) ** .6 if style == 'flute' else 0 * T) * fl; rr = R[None] * k; P = np.stack([np.sin(T) * rr, np.broadcast_to(ys, rr.shape), np.cos(T) * rr], -1).reshape(-1, 3); g.add((P, tri_grid(n, len(ys), True)[:, ::-1]), 'pearl', tone(P, WARM, .012, .005, 5, .8, 3))
        y = H - hc; bell = pj((.86 * r, y - .02), q((.88 * r, y), (.88 * r, y + .12 * hc), 'tor', 5), q((.84 * r, y + .14 * hc), (1.5 * r, y + .80 * hc), 'cove', 8), (1.62 * r, y + .82 * hc), (1.62 * r, H), (0, H)); g.add(lathe(bell, n), 'pearl', V)
        if cap:
            F = petal(hc * .80, 7, 29, 7, dome=.25, th=.08, rib=.08); c = shellcol(F, (.84, .07, 20), (.94, .025, 75))
            for i in range(8): a = i * 45.; g.add((F[0] @ rot([1, 0, 0], 22).T, F[1]), 'nacre', c, M=TRS([np.sin(np.radians(a)) * r * .90, y + .08 * hc, np.cos(np.radians(a)) * r * .90], a))
        return g
    return memo(f'col_{style}_{f1(H)}_{f1(r)}', mk)
def lesene(H, w=.34, d=.20):
    """付け柱（平らな壁や円筒の継ぎ目を覆う縦の帯）：台・身・貝の頭"""
    def mk():
        g = Geo().add(box(w * 1.35, .34, d * 1.7, .02), 'pearl', V).add(box(w, H, d, .025), 'pearl', WARM).add(box(w * .46, H * .80, d * 1.0, .02), 'pearl', DEEP, M=TRS([0, H * .08, .028])); k = w * .62; F = petal(k, 7, 29, 7, dome=.3, th=.1, rib=.08)
        g.add((F[0] + [0, H - k * 1.15, d / 2], F[1]), 'nacre', shellcol(F, (.84, .07, 20), (.94, .025, 75))).add(box(w * 1.5, .16, d * 1.9, .02), 'pearl', V, M=TRS([0, H - .16, 0])); return g
    return memo(f'les_{f1(H)}_{f1(w)}', mk)
def rail_module(kind='bal'):
    """欄干の一間（長さ1.6m）。bal=徳利形の手すり子 / shell=透かしの帆立貝。右端に親柱と真珠"""
    def mk():
        L = 1.6; g = Geo(); g.add(box(L, .16, .34, .02), 'pearl', V).add(box(L, .14, .36, .03), 'pearl', V, M=TRS([0, .90, 0]))
        if kind == 'bal':
            p = spline(np.array([(.055, .16, 0), (.075, .20, 0), (.045, .26, 0), (.095, .42, 0), (.060, .62, 0), (.038, .72, 0), (.07, .80, 0), (.06, .90, 0)]), 16)[:, :2]
            for i in range(6): g.add(lathe(p, 14), 'pearl', V, M=TRS([-.80 + .24 + i * .26, 0, 0]))
        else:
            F = petal(.70, 9, 37, 7, dome=.10, th=.10, rib=.06); c = shellcol(F, (.86, .06, 15), (.93, .03, 75))
            for x in (-.36, .44): g.add((F[0] + [x, .17, 0], F[1]), 'nacre', c)
        g.add(box(.26, 1.10, .40, .03), 'pearl', V, M=TRS([-.80, 0, 0])).add(lathe(pj((.10, 1.10), (.15, 1.14), (.07, 1.20)), 14), 'gold', M=TRS([-.80, 0, 0])).add(ball(.15), 'pearl_s', V, M=TRS([-.80, 1.32, 0])); return g
    return memo(f'balus_{kind}', mk)
def merlon():
    """胸壁の貝：立てた帆立貝の間に真珠（幅1の単位。+z が外）"""
    def mk():
        F = petal(1.0, 11, 45, 9, dome=.20, th=.09, rib=.06, span=128); g = Geo().add((F[0] * [.62, 1, 1] + [0, .10, 0], F[1]), 'nacre', shellcol(F, (.84, .075, 12), (.94, .025, 75))); g.add(box(1.06, .22, .40, .03), 'pearl', V).add(ball(.12), 'pearl_s', V, M=TRS([.5, .34, .05])); return g
    return memo('merlon', mk)
def merlon_brk():
    """欠けた胸壁の貝：上半分が斜めに割れ落ちている"""
    def mk(): F = petal(1.0, 11, 61, 16, dome=.20, th=.09, rib=.06, span=128); Q = F[0] * [.62, 1, 1] + [0, .10, 0]; cut = .52 + .22 * Q[:, 0] + .05 * np.sin(Q[:, 0] * 31) + .03 * np.sin(Q[:, 0] * 73); Q[:, 1] = np.where(Q[:, 1] > cut, cut + .06 * (Q[:, 1] - cut), Q[:, 1]); return Geo().add((Q, F[1]), 'nacre', shellcol(F, (.84, .075, 12), (.94, .025, 75))).add(box(1.06, .22, .40, .03), 'pearl', V).add(ball(.12), 'pearl_s', V, M=TRS([.5, .34, .05]))
    return memo('merlonb', mk)
def drip(i):
    """真珠層の滴り：露台の裏から垂れて固まった乳色の雫（上が付け根）"""
    def mk():
        r = np.random.default_rng(480 + i); g = Geo()
        for k in range(6): L = r.uniform(.25, 1.0) * (1 - abs(k - 2.5) * .15); w = r.uniform(.05, .10); g.add(lathe(np.array([(w * .15, -L), (w * .55, -L + w * .5), (w * .5, -L + w * 1.1), (w * .28, -L * .55), (w * .7, -L * .18), (w * 1.5, .04)]), 14), 'nacre', (.92, .03, 40 + 30 * r.random()), M=TRS([(k - 2.5) * .17 + r.normal(0, .03), 0, r.normal(0, .05)])); g.add(ball(w * .8, 12, 8), 'pearl_s', V, M=TRS([(k - 2.5) * .17, -L - w * .3, 0]))
        return g
    return memo(f'drip{i}', mk)
def banner(i, w=1.5, h=6.0, off=.16):
    """垂れ幕：金の縁と貝の紋。竿から下がり、裾が潮で少し巻く。off=壁から布までの出（腕木で持ち出す）"""
    def mk():
        ca = min(1, h / 4); nu, nv = 21, 70; f = lambda U, W: np.stack([(U - .5) * w * (1 - .06 * np.sin(np.pi * W)) - .25 * ca * W ** 3, -h * W - .45 * (1 - np.abs(2 * U - 1)) * (W > .985), off + ca * (.10 * np.sin(W * 9 + U * 2.5 + i) * W + .06 * np.sin(U * 9 + i) * W + .35 * W ** 3)], -1); P_, I = surf(f, nu, nv); Q, J = thicken(P_, I, nu, nv, .025); U = np.tile(np.repeat(np.linspace(0, 1, nu), nv), 2); W = np.tile(np.tile(np.linspace(0, 1, nv), nu), 2); e = np.minimum(np.minimum(U, 1 - U) * w, np.minimum(W, 1 - W) * h); c = [(.62, .125, 8), (.62, .09, 200), (.60, .10, 315)][i]; C = np.where(((e < .10) | (np.abs(e - .20) < .025))[:, None], lch(.86, .09, 86), lch(c[0] + .05 * np.sin(W * 9 + U * 2.5 + i), c[1], c[2])); g = Geo().add((Q, J), 'soft', C); F = petal(min(.46, w * .32), 9, 45, 10, dome=.10, th=.03); g.add((F[0] * [1, 1, .5] + [-.02, -h * .42 - .10 * (off > .2), off + .10], F[1]), 'gold'); g.add(tube(np.array([[-w * .62, .05, off], [w * .62, .05, off]]), .05, 8), 'gold'); [g.add(ball(.10, 12, 8), 'pearl_s', V, M=TRS([x * w * .62, .05, off])) for x in (-1, 1)]; [g.add(tube(np.array([[x, .05, -.35], [x, .05, off]]), .035, 6), 'gold') for x in (-w * .4, w * .4)]; return g
    return memo(f'banner{i}_{f1(w)}_{f1(h)}_{f1(off)}', mk)
def buttress(H, w=.8, d=1.8, pin=2.6):
    """控え壁：二段の水切りで細る。天に小尖塔。壁は z=0"""
    def mk():
        p = np.array([(0, 0), (d, 0), (d, .5), (d * .94, .62), (d * .94, H * .46), (d * .62, H * .52), (d * .62, H * .84), (d * .30, H * .92), (d * .30, H), (0, H)]); P, I = extrude(p, w, .04); g = Geo().add(ow((np.stack([P[:, 1] - w / 2, P[:, 2], P[:, 0] - .02], 1), I)), 'pearl', WARM)
        for y, z in ((H * .46, d * .94), (H * .84, d * .62)): g.add(box(w * 1.12, .14, .22, .02), 'pearl', V, M=TRS([0, y - .1, z]))
        if pin: r = w * .42; g.add(lathe(pj((r, H * .86), (r, H * .86 + .5), (r * 1.3, H * .86 + .62), (r * 1.3, H * .86 + .72), q((r * 1.1, H * .86 + .74), (.05, H * .86 + pin), 'cove', 10)), 20), 'pearl', V, M=TRS([0, 0, d * .40])).add(ball(.16), 'pearl_s', V, M=TRS([0, H * .86 + pin + .10, d * .40]))
        F = petal(w * .52, 7, 29, 7, dome=.3, th=.1, rib=.08); g.add((F[0] + [0, H * .60, d * .62], F[1]), 'nacre', shellcol(F, (.84, .07, 20), (.94, .025, 75))); return g
    return memo(f'but_{f1(H)}_{f1(w)}_{f1(d)}', mk)
def finial(i):
    """頂華 5種（高さ約3m、足元 r≈.35）"""
    def mk():
        g = Geo(); foot = pj((.42, -.25), (.40, 0), q((.44, .02), (.44, .16), 'tor', 5), q((.36, .18), (.12, .50), 'cove', 6), (.01, .515)); g.add(lathe(foot, 24), 'gold')
        if i == 0: g.add(lathe(pj((.12, .5), (.07, .8), q((.12, .82), (.12, .92), 'tor', 5), (.05, .95), (.05, 1.0)), 16), 'gold').add(ball(.30), 'pearl_s', V, M=TRS([0, 1.28, 0])).add(lathe(pj((.10, 1.52), (.06, 1.62), (.045, 1.9), q((.07, 1.92), (.07, 2.0), 'tor', 5), (.03, 2.05), (.008, 3.1)), 12), 'gold')
        elif i == 1:
            F = petal(.62, 7, 33, 9, dome=.30, th=.05, flare=.25); c = shellcol(F, (.84, .08, 12), (.94, .03, 75))
            for k in range(5): g.add((F[0] @ rot([1, 0, 0], 24).T, F[1]), 'nacre', c, M=TRS([.07 * np.sin(k * 1.2566), .45, .07 * np.cos(k * 1.2566)], k * 72))
            g.add(ball(.30), 'pearl_s', V, M=TRS([0, 1.02, 0])).add(lathe([(.07, 1.28), (.04, 1.4), (.03, 1.8), (.006, 2.5)], 12), 'gold')
        elif i == 2:
            g.add(lathe([(.10, .5), (.05, .8), (.045, 2.0), (.006, 3.4)], 12), 'gold')
            for y, r in ((.95, .24), (1.45, .17), (1.85, .11)): g.add(ball(r), 'pearl_s', V, M=TRS([0, y, 0]))
        elif i == 3:
            P, I, _, _ = nautilus(.55, 2.2, 3.0, .60, 110, 20); g.add(ow((P, I)), 'nacre', tone(P, (.90, .05, 30), .03, .01, 20, 2, 3), M=TRS([0, 1.25, 0])).add(lathe([(.11, .5), (.06, .7), (.06, .95)], 12), 'gold').add(lathe([(.05, 1.25), (.045, 1.55), (.03, 1.8), (.006, 2.8)], 10), 'gold')
        else:
            g.add(lathe([(.11, .5), (.05, .9), (.045, 2.3), (.006, 3.3)], 12), 'gold'); P, I, _ = star(.42, 5, .22, 80, 9); g.add(ow((P @ rot([1, 0, 0], 90).T, I)), 'rosegold', M=TRS([0, 1.9, 0])).add(ball(.16), 'pearl_s', V, M=TRS([0, 1.0, 0]))
        return g
    return memo(f'fin{i}', mk)
def flag(i):
    """潮になびく吹き流し（旗竿つき。竿の足が原点。布は -x へ流れる）"""
    def mk():
        r = np.random.default_rng(80 + i); L, h = r.uniform(3.2, 4.6), r.uniform(.8, 1.15); H = 4.2; nu, nv = 70, 9; ph = r.uniform(0, 6); f = lambda U, W: np.stack([-U * L, H - .25 - .9 * U ** 1.6 + (W - .5) * h * (1 - .55 * U) * np.where(U > .72, 1 + (U - .72) * .9 * np.sign(W - .5), 1) + .10 * np.sin(U * 9 + ph + 1), (.08 + .30 * U) * np.sin(U * 10 + ph + W * 1.2)], -1); P, I = surf(f, nu, nv); U = np.repeat(np.linspace(0, 1, nu), nv); W = np.tile(np.linspace(0, 1, nv), nu); Q, J = thicken(P, I, nu, nv, .03); c = [(.72, .12, 8), (.74, .09, 195), (.72, .10, 310)][i % 3]; e = np.minimum(W, 1 - W); C = np.where((e < .13)[:, None], lch(.86, .09, 86), lch(c[0] + .06 * np.sin(U * 10 + ph), c[1], c[2])); return Geo().add((Q, J), 'soft', np.tile(C, (2, 1))).add(lathe([(.07, 0), (.045, H), (.03, H + .05)], 10), 'gold').add(ball(.12), 'pearl_s', V, M=TRS([0, H + .12, 0]))
    return memo(f'flag{i}', mk)
# ---------------------------------------------------------------- 屋根
ROOFS = dict(     # 半径1・軒 y=0 の輪郭（上へ）
 onion=[(1.10, 0), (1.16, .22), (1.18, .52), (1.02, .95), (.70, 1.36), (.38, 1.76), (.17, 2.16), (.07, 2.55)],
 bulb=[(1.05, 0), (1.22, .28), (1.24, .62), (1.02, 1.05), (.62, 1.38), (.30, 1.78), (.14, 2.3), (.06, 3.0)],
 spire=[(1.24, 0), (1.02, .22), (.82, .70), (.60, 1.55), (.38, 2.75), (.18, 4.1), (.05, 5.2)],
 hat=[(1.26, 0), (1.05, .18), (.88, .52), (.64, 1.10), (.40, 1.9), (.19, 2.8), (.05, 3.6)],
 bell=[(1.18, 0), (1.06, .16), (1.0, .46), (.84, .86), (.52, 1.18), (.27, 1.55), (.13, 2.1), (.05, 2.7)],
 skirt=[(1.0, 0), (.955, .045), (.90, .115), (.84, .215), (.79, .33)],
)
_roof = {}
def roofprof(kind, R, k=1.0, n=90): p = np.array(ROOFS[kind], float) * [R, R * k]; return spline(np.c_[p, 0 * p[:, :1]], n)[:, :2]
def tiles(p, w=.44, e=.36, rmin=.30, seed=0):
    """回転体の屋根 p(軒→頂) を貝の瓦で葺く。戻り値 種ごとの (変換, 高さの割合)"""
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; m = int(L[-1] / e); s = (np.arange(m) + .35) * L[-1] / m; r, y = np.interp(s, L, p[:, 0]), np.interp(s, L, p[:, 1]); d = L[-1] * 1e-3; T = np.stack([np.interp(s + d, L, p[:, 0]) - np.interp(s - d, L, p[:, 0]), np.interp(s + d, L, p[:, 1]) - np.interp(s - d, L, p[:, 1])], 1); T = norm(T); rg = np.random.default_rng(seed); M, K = [], []
    for i in range(m):
        if r[i] < rmin: break
        ww = w * np.clip(r[i] / (p[0, 0] * .45), .55, 1); n = max(6, int(round(2 * np.pi * r[i] / ww))); a = (np.arange(n) + .5 * (i % 2)) * 2 * np.pi / n + rg.normal(0, .010, n); c, sn = np.cos(a), np.sin(a); Z = np.stack([sn * T[i, 1], 0 * a - T[i, 0], c * T[i, 1]], 1); Y = np.stack([sn * T[i, 0], 0 * a + T[i, 1], c * T[i, 0]], 1); X = np.cross(Y, Z); wx = 2 * np.pi * r[i] / n; sc = np.array([wx, L[-1] / m * 1.02, L[-1] / m]); M.append(np.concatenate([np.stack([X * sc[0], Y * sc[1], Z * sc[2]], -1), np.stack([sn * r[i], 0 * a + y[i], c * r[i]], 1)[:, :, None]], -1)); K.append(np.full(n, i / m))
    return np.concatenate(M), np.concatenate(K)
def roof(M, kind, R, col, k=1.0, w=.44, e=.36, ribs=0, seed=0, col2=None, prof=None, key='', cut=False):
    """瓦屋根を世界の変換 M に建てる：下地・瓦・棟の肋・軒の輪・頂の襟。cut=True なら襟の高さで下地・肋・瓦を止めて蓋をする（頂飾りの足がその上に載る）"""
    p = roofprof(kind, R, k) if prof is None else prof; it = int(np.argmax(p[:, 0] < max(.34, p[-1, 0] * 1.6))); pu = np.r_[p[:it + 1], [[.01, p[it, 1]]]] if cut else p; ky = f'{key or kind}_{f1(R)}_{f1(k)}'
    B.put(memo(f'under_{ky}', lambda: Geo().add(lathe(pu, seg(R, .25)), 's4_roof', (.80, .03, 40))), M, tint(col))
    if ky not in _roof: _roof[ky] = tiles(p, w, e, seed=seed)
    T, h = _roof[ky]; rg = np.random.default_rng(seed + int(abs(M[0, 3] * 7 + M[2, 3] * 3))); c1, c2 = np.array(col, float), np.array(col2 or (col[0] + .07, col[1] * .8, col[2] + 22), float); f = h[:, None] + rg.normal(0, .10, (len(h), 1)); C = c1 + (c2 - c1) * np.clip(f, 0, 1); C[:, 0] += rg.normal(0, .018, len(h)); C[:, 2] += rg.normal(0, 5, len(h)); tn = lch(np.clip(C[:, 0], .2, .94), C[:, 1], C[:, 2]) / lch(*V); W = mul(np.asarray(M)[None], T); i = rg.integers(0, 6, len(h)); i[rg.random(len(h)) < .005] = -1      # ところどころ瓦が抜けている
    if cut: A_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; i[h > A_[it] / A_[-1]] = -1      # 襟より上の瓦は葺かない（乱数を引き終えてから外す）
    for j in range(6): B.put(tile(j), W[i == j], tn[i == j])
    if ribs:
        def rib(): q_ = p[2:it + 1] if cut else p[2:-4]; return Geo().add(ow(tube(np.c_[0 * q_[:, 0], q_[:, 1], q_[:, 0] + .10 * (np.clip((len(q_) - 1 - np.arange(len(q_))) / 10, .1, 1) if cut else 1)], np.interp(q_[:, 0], [0, R], [.05, .10]) * min(1, R / 3 + .3), 8, mode='up', up=(1, 0, 0))), 'gold')
        n = memo(f'rib_{ky}', rib); B.put(n, np.stack([mul(M, TRS(yaw=360 * a / ribs)) for a in range(ribs)]))
    return p[it]      # 頂の襟の (半径, 高さ)
def conch(R, H, turns=8, ribs=20, key='', b=.20, pw=1.0, open_=0):
    """巻き貝の塔：高さの場として彫る（一巻きごとの膨らみ＋縦肋）。戻り値 (部品名, 縫合線の真珠の変換)"""
    env = lambda y: np.maximum(1 - np.clip(y, 0, 1), 0) ** pw * .97 + .03; yy = np.linspace(0, 1, 600); w = 1 / (env(yy) + .10); ph = np.r_[0, np.cumsum((w[1:] + w[:-1]) / 2 * np.diff(yy))]; ph = ph / ph[-1] * turns
    def mk():
        n = seg(R, .10); m = int(np.clip(H / .075, 80, 460)); y = np.linspace(0, 1, m); th = np.arange(n) * 2 * np.pi / n; T, Y = np.meshgrid(th, y, indexing='ij'); f = np.interp(Y, yy, ph) + T / (2 * np.pi); fr = f % 1; bul = np.sin(np.pi * np.clip(fr, 0, 1) ** .80) ** .55; rb = np.abs(np.cos(T * ribs / 2 + f * 1.2)) ** 3; r = R * env(Y) * (1 - b + b * bul) * (1 + .035 * rb * bul); P = np.stack([np.sin(T) * r, Y * H, np.cos(T) * r], -1).reshape(-1, 3); L = .90 - .13 * (1 - bul) + .02 * rb - .05 * ss(.45, .6, fr) * ss(.8, .65, fr); C = lch(np.clip(L, .3, .94).ravel(), (.030 + .05 * (1 - bul)).ravel(), (60 - 48 * (1 - bul) + 14 * np.sin(f * 1.3)).ravel()); return Geo().add((P, tri_grid(n, m, True)[:, ::-1]), 'nacre', C)
    n = memo(f'conch_{key}{f1(R)}_{f1(H)}', mk); f = np.arange(1, turns * 1.0, .001); Y = np.interp(f, ph, yy); r = R * env(Y) * (1 - b) + .02; a = 0 * f; s = []; 
    # 縫合線：f = ph(y)+θ/2π が整数 → θ を回しながら真珠を等間隔に置く
    g = np.linspace(0.02, turns - .25, int(turns * 200)); yk = np.interp(g, ph, yy); th = -2 * np.pi * g; rr = R * env(yk) * (1 - b) + .03; X = np.stack([np.sin(th) * rr, yk * H, np.cos(th) * rr], 1); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(X, axis=0), axis=1))]; sz = .035 * R * (env(yk) * .8 + .2) + .03; k = []; p = 0.
    while p < L[-1]: j = np.searchsorted(L, p); k.append(min(j, len(X) - 1)); p += sz[k[-1]] * 2.7
    return n, TRSn(X[k], 0, sz[k])
spheres('s4_pearl', [[0, 0, 0]], [1.0]); PEARL = B.part('s4_pearl', dict(file='s4_pearl', mat='pearl_s'))
spheres('s4_bead', [[0, 0, 0]], [1.0]); BEAD = B.part('s4_goldbead', dict(file='s4_bead', mat='gold')); LAMP = B.part('s4_lampbead', dict(file='s4_bead', mat='lamp'))

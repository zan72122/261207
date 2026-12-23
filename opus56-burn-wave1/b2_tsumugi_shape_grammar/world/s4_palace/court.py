"""4a 前庭と正門（目玉：開いた帆立貝の大門）。基壇・大階段・真珠の噴水・半円の列柱。"""
import os
from props import *
Y1 = 4.5                                                                       # 基壇の天端
def rustic(H, batter=.05):
    """切石の腰壁（x 長さ1、溝3段、裾がわずかに広がる）"""
    def mk():
        m = max(2, round(H / .95)); p = [(batter * H, 0)]
        for i in range(1, m): y = H * i / m; b = batter * H * (1 - i / m); p += [(b, y - .05), (b - .06, y - .015), (b - .06, y + .015), (b, y + .05)]
        p = np.array(p + [(0, H)]); P_ = np.concatenate([np.c_[np.full(len(p), x), p[:, 1], p[:, 0]] for x in (-.5, .5)]); return Geo().add((P_, tri_grid(2, len(p))), 'pearl', tone(P_, WARM, .012, .006, 5, .5, 3))
    return memo(f'rustic_{f1(H)}', mk)
@G.rule('基壇')
def _(g, s):
    """石積みの台：腰 → 地下の丸窓 → 見切り → 欄干。skip=欄干や面を省く向き"""
    w, H, d = s.s; t = wt(s); B.put(memo('slab', None), s.sub(y=H - .30).M(k=(w, 1, d)))
    bq = .05 * H + .55; [P(memo(f'quoin_{f1(H)}', lambda: Geo().add(box(bq, H - .02, bq, .05), 'pearl', WARM)), s.sub(x=sx * (w / 2 + .05 * H + .05 - bq / 2), z=sz * (d / 2 + .05 * H + .05 - bq / 2)), t=t) for sx in (-1, 1) for sz in (-1, 1)]
    for i, f in enumerate(s.faces()):
        if i in s.a.get('skip', ()): continue
        L = f.s[0]; B.put(rustic(H), f.M(k=(L + .3, 1, 1)), t); PVX('plinth', f.sub(z=.05 * H), L + .5); PVX('string', f.sub(y=H - .48), L + .3); n = max(1, int(L / 4.3))
        for q_ in f.sub(y=H * .36).repeat('x', L / n): zz = .05 * H * .55; P(awin(1.3, 1.5, 'round', .55, fw=.24, sill=False), q_.sub(z=zz)); P(pane(1.3, 1.5, 'round', .55, lit(s, .4)), q_.sub(z=zz + .09))
        if i in s.a.get('norail', ()): continue
        gap = s.a.get('gap', 0) if i == 0 else 0
        for q_ in f.sub(y=H, z=-.10).repeat('x', 1.6):
            if gap and abs((q_.o - s.o) @ s.R[:, 0]) < gap: continue
            B.put(rail_module('bal'), q_.M(k=(q_.s[0] / 1.6, 1, 1)))
def step(i, W=16.0):
    """踏み石（幅16、蹴上.1667、踏面.30）：中央が歩かれて窪み、鼻が丸く減っている"""
    def mk():
        n = 81; x = np.linspace(-W / 2, W / 2, n); r = np.random.default_rng(i); w = .034 * np.exp(-((x - r.normal(0, .5)) / 2.6) ** 2) + .010 * np.exp(-((x + 5) / 1.0) ** 2); h, d = .1667, .30; j = np.where(np.abs((x + W / 2 + i * .37) % 2.0) < .06, .006, 0); S = [(np.full(n, 0), np.full(n, d)), (h - .055 - w, np.full(n, d + .0)), (h - .045 - w, np.full(n, d + .035)), (h - .012 - w, np.full(n, d + .040) - w * .5), (h - w, d + .022 - w * .6), (h - w * .4 - j, np.full(n, .02)), (np.full(n, h), np.full(n, -.02))]; P_ = np.stack([np.stack([x, y * np.ones(n), z * np.ones(n)], 1) for y, z in S], 1).reshape(-1, 3); I = tri_grid(n, len(S)); return Geo().add((P_, I), 'tile', tone(P_, (.90, .030, 55), .015, .008, 14, .9, 3))
    return memo(f'step{i}', mk)
@G.rule('大階段')
def _(g, s):
    """幅 w、段を n 個登る。両脇に袖壁・欄干・燈"""
    H = s.s[1]; n = int(round(H / .1667)); w0, w1 = s.a['w0'], s.a['w1']; z = 0; land = n // 2; L = []; dz = .30
    for i in range(n):
        z -= dz + (1.5 if i == land else 0); f = 1 - (i / n); B.put(step(i % 4), s.sub(y=i * .1667, z=z).M(k=((w1 + (w0 - w1) * f) / 16, 1, 1)))
        if i == land: B.put(memo('slab', None), s.sub(y=i * .1667 - .30, z=z + dz + .75).M(k=(w1 + (w0 - w1) * f, 1, 1.52)))
    D = -z
    for sg in (-1, 1):
        A = np.array([sg * (w0 / 2 + .35), 0, 0]); E = np.array([sg * (w1 / 2 + .35), H, z]); m = 11
        def cheek():
            y = np.array([(0, .3), (0, -D / 2 + .75), (0, -D / 2 - .75), (0, -D)]); ya = np.array([.50, H / 2 + .5, H / 2 + .5, H + .30]); zz = np.interp(np.linspace(0, 1, 40), np.linspace(0, 1, 4), y[:, 1]); yy = np.interp(-zz, -y[:, 1], ya); xx = sg * (w1 + (w0 - w1) * (1 + zz / D)) / 2 + sg * .35; S = [np.stack([xx + o, h * np.ones(40), zz], 1) for o, h in ((.42, -.3), (.42, yy), (-.42, yy), (-.42, -.3))]; X = np.stack(S, 1).reshape(-1, 3); I = tri_grid(40, 4, False, True); g_ = Geo().add(ow((X, I)), 'pearl', tone(X, WARM, .012, .006, 5, .5, 3)); c = np.stack([xx, yy + .04, zz], 1); return g_.add(ow(sweep(c, np.array([(-.52, -.08), (.52, -.08), (.55, 0), (.52, .08), (-.52, .08), (-.55, 0)]))), 'pearl', V)
        P(memo(f'cheek{sg}_{f1(w0)}_{f1(w1)}_{f1(H)}', cheek), s); yy = lambda z_: np.interp(-z_, [-.3, D / 2 - .75, D / 2 + .75, D], [.5, H / 2 + .5, H / 2 + .5, H + .3]) + .1; xx = lambda z_: sg * ((w1 + (w0 - w1) * (1 + z_ / D)) / 2 + .35); zs = np.linspace(.1, -D + .1, m + 1)
        for a, b in zip(zs[:-1], zs[1:]):
            pa, pb = s.at(xx(a), yy(a), a), s.at(xx(b), yy(b), b); v = pa - pb; l = np.linalg.norm(v); X = v / l; Yv = np.array([0, 1., 0]); Z = norm(np.cross(X, Yv)); B.put(rail_module('bal'), np.c_[np.stack([X * l / 1.6, Yv, Z], 1), (pa + pb) / 2])
        P(lamp_post(), s.sub(x=xx(.2), y=.55, z=.55), k=1.25); P(memo('pier', lambda: Geo().add(box(1.3, 1.5, 1.3, .05), 'pearl', V).add(box(1.0, .12, 1.0, .03), 'gold', M=TRS([0, 1.5, 0]))), s.sub(x=xx(.2), y=-.95, z=.55))
def pave(i):
    """敷石（幅1×奥行1、厚み8cm、面取り）"""
    return memo(f'pave{i}', lambda: (lambda b_: Geo().add(b_, 'tile', tone(b_[0] + i * 7, (.93, .014, 70), .03, .008, 20, .8, 2)))(box(.985, .10, .985, .014)))
PAVED = []                                                                     # 敷いた床の足跡（輪の敷石が切り合わせるため）：('r', 原点, R, 幅, 奥行) / ('c', 原点, 半径)
def ground_level(s): return abs(s.o[1] - O[1]) < .3
def kerb(L): return P(memo('kerb', lambda: Geo().add(box(1, .20, .20, .035), 'pearl', WARM)), L[0], k=(L[1], 1, 1))
def edging(s, w, d):
    """四角い敷石の縁石：四辺を回し、角は小さな玉石で留める"""
    for sg in (-1, 1): kerb((s.sub(y=-.055, z=sg * (d / 2 + .10)), w + .02)); kerb((s.sub(y=-.055, x=sg * (w / 2 + .10), yaw=90), d + .02)); [P(memo('kerbc', lambda: Geo().add(box(.30, .24, .30, .05), 'pearl', V).add(ball(.09, 14, 9), 'gold', M=TRS([0, .27, 0]))), s.sub(y=-.055, x=sg * (w / 2 + .10), z=sz * (d / 2 + .10))) for sz in (-1, 1)]
def edging_ring(s, R): P(memo(f'kring_{f1(R)}', lambda: Geo().add(lathe(pj((R + .24, -.06), (R + .24, .115), (R + .21, .145), (R + .05, .145), (R + .02, .115), (R + .02, -.06)), seg(R, .3)), 'pearl', WARM)), s)
@G.rule('円庭')
def _(g, s):
    """輪に割った敷石。色はオウムガイの対数螺旋の腕に沿って変わる"""
    if ground_level(s) and 'keep' not in s.a: PAVED.append(('c', s.o, s.a['R'] + .24)); edging_ring(s, round(s.a['R'], 2))
    R = s.a['R']; r0 = s.a.get('r0', 0); keep = s.a.get('keep', lambda x, z: 0 * x == 0); n = int((R - r0) / .85)
    for i in range(n):
        r = r0 + (i + .5) * (R - r0) / n; m = max(6, int(round(2 * np.pi * r / 1.05))); a = (np.arange(m) + .5 * (i % 2)) * 2 * np.pi / m; x, z = np.sin(a) * r, np.cos(a) * r; k = keep(x, z); x, z, a = x[k], z[k], a[k]
        if not len(x): continue
        ph = (a / (2 * np.pi) * 5 - 1.9 * np.log(r + 1.0) * 2) % 1; c = np.where((ph < .30)[:, None], np.array([[.84, .046, 18]]), np.where((ph < .42)[:, None], np.array([[.88, .045, 82]]), np.where((ph < .70)[:, None], np.array([[.87, .030, 210]]), np.array([[.91, .028, 65]])))); c = c + rg.normal(0, 1, c.shape) * [.012, .004, 4]; M = mul(s.M()[None], TRSn(np.stack([x, 0 * x + rg.normal(0, .006, len(x)), z], 1), np.degrees(a), np.stack([np.full(len(x), 2 * np.pi * r / m), 0 * x + 1, np.full(len(x), (R - r0) / n)], 1))); B.put(pave(i % 3), M, lch(*c.T) / lch(.93, .014, 70))
@G.rule('敷石')
def _(g, s):
    """長方形の敷石（市松に薄く色を振る）"""
    if ground_level(s) and s.a.get('edge', 1): PAVED.append(('r', s.o, s.R, s.s[0] + .40, s.s[2] + .40)); edging(s, s.s[0], s.s[2])
    w, _, d = s.s; nx, nz = max(1, int(round(w / 1.2))), max(1, int(round(d / 1.2))); X, Z = np.meshgrid((np.arange(nx) + .5) / nx * w - w / 2, (np.arange(nz) + .5) / nz * d - d / 2, indexing='ij'); x, z = X.ravel(), Z.ravel(); k = s.a['keep'](*(np.array([x, z]))) if 'keep' in s.a else x == x; x, z = x[k], z[k]; e = ((np.round(x / w * nx + nx / 2 - .5) + np.round(z / d * nz + nz / 2 - .5)) % 2)[:, None]; c = np.array([[.905, .026, 62]]) * (1 - e) + np.array([[.865, .040, s.a.get('hue', 20)]]) * e + rg.normal(0, 1, (len(x), 3)) * [.012, .003, 3]; B.put(pave(0), mul(s.M()[None], TRSn(np.stack([x, 0 * x, z], 1), 0, np.array([[w / nx, 1, d / nz]]) * np.ones((len(x), 1)))), lch(*c.T) / lch(.93, .014, 70))
def fountain():
    """真珠の噴水：八つの花弁の水盤 → 渦の脚 → 大貝の鉢 → 真珠。噴くのは水でなく真珠の弧"""
    def mk():
        lobe = lambda T, K: 1 + .055 * np.abs(np.cos(4 * T)); p = pj((3.9, 0), (3.9, .22), (3.84, .28), (3.5, .30), q((3.45, .32), (3.45, .50), 'tor'), q((3.36, .52), (3.50, .95), 'cove'), (3.62, .98), q((3.66, 1.0), (3.66, 1.16), 'tor'), (3.30, 1.18), (3.22, 1.05), (3.1, .62), (.5, .50)); g = Geo().add(lathe(p, 240, mod=lobe), 'pearl', WARM); g.add(lathe(pj((.95, .5), (.95, .7), q((.80, .74), (.32, 1.5), 'cove', 10), q((.36, 1.55), (.36, 1.75), 'tor', 6), q((.28, 1.8), (.50, 2.15), 'cove', 8)), 64, mod=lambda T, K: 1 + .05 * np.cos(8 * T)), 'pearl', V)
        for k in range(8): a = k * np.pi / 4 + np.pi / 8; F = petal(1.75, 11, 67, 20, dome=.34, th=.045, rib=.05, flare=.12, span=80); g.add((F[0] @ rot([1, 0, 0], 62).T, F[1]), 'nacre', shellcol(F, (.82, .09, 10), (.94, .03, 72)), M=TRS([np.sin(a) * .30, 2.05, np.cos(a) * .30], np.degrees(a)))
        g.add(lathe(pj((.5, 2.1), q((.34, 2.5), (.20, 3.0), 'cove', 8), q((.24, 3.05), (.24, 3.2), 'tor', 5)), 40), 'gold')
        for k in range(6): F = petal(.85, 9, 45, 12, dome=.34, th=.05, flare=.25, span=84); g.add((F[0] @ rot([1, 0, 0], 40).T, F[1]), 'nacre', shellcol(F, (.82, .09, 10), (.94, .03, 72)), M=TRS([0, 3.12, 0], k * 60))
        return g.add(ball(.62, 48, 26), 'pearl_s', (.95, .03, 50), M=TRS([0, 3.85, 0]))
    return memo('fountain', mk)
@G.rule('噴水')
def _(g, s):
    P(fountain(), s); M = []
    for k in range(16):        # 弾道に沿って並ぶ真珠の粒
        a = np.radians(k * 22.5 + 11); v = 1.0 + .18 * (k % 2); t = np.linspace(.10, 1, 26); r = .35 + 2.35 * v * t ** 1.05; y = 4.25 + (3.1 * t - 6.4 * t ** 2) * (1 if k % 2 else .82); q_ = y > 1.0; M.append(TRSn(np.stack([np.sin(a) * r, y, np.cos(a) * r], 1)[q_], 0, (.085 - .038 * t)[q_] * 1.15))
    pt = poisson([-3.1, -3.1], [3.1, 3.1], .20, 4000, 5, keep=lambda x, z: (np.hypot(x, z) < 3.05) * (np.hypot(x, z) > .95)); M.append(TRSn(np.c_[pt[:, 0], .60 + .10 * np.sin(pt[:, 0] * 4) * np.cos(pt[:, 1] * 5), pt[:, 1]], 0, rg.uniform(.07, .15, len(pt)))); M = np.concatenate(M); B.put(PEARL, mul(s.M()[None], M), lch(.93, .03 + .02 * rg.random(len(M)), rg.choice([20., 70, 200, 320], len(M))) / lch(*V))
def order(H=4.6, r=.30): return column(H, r, 'flute')
@G.rule('列柱')
def _(g, s):
    """円弧の柱廊：二列の柱・梁・天井・欄干・像。R=内側の半径、a0→a1 度"""
    R, a0, a1, H = s.a['R'], s.a['a0'], s.a['a1'], 5.0; d = 2.6; L = np.radians(abs(a1 - a0)) * R; n = max(2, int(round(L / 2.45))); th = np.radians(np.linspace(a0, a1, int(L / .3) + 2)); key = f"{f1(R)}{f1(a0)}{f1(a1)}"
    def arc(r, y): return np.stack([np.sin(th) * r, 0 * th + y, np.cos(th) * r], 1)
    def body():
        g_ = Geo(); g_.add(ow(sweep(arc(R + d / 2, 0), np.array([(-d / 2 - .55, -1.4), (d / 2 + .55, -1.4), (d / 2 + .55, .28), (d / 2 + .50, .33), (-d / 2 - .50, .33), (-d / 2 - .55, .28)]))), 'pearl', WARM); g_.add(ow(sweep(arc(R + d / 2, 0), np.array([(-d / 2 - .95, -.5), (-d / 2 - .4, -.5), (-d / 2 - .4, .14), (-d / 2 - .95, .14)]))), 'pearl', V)
        pr = np.array([(-d / 2 - .38, 0), (d / 2 + .38, 0), (d / 2 + .38, .30), (d / 2 + .44, .33), (d / 2 + .44, .72), (d / 2 + .78, .88), (d / 2 + .80, 1.0), (-d / 2 - .80, 1.0), (-d / 2 - .78, .88), (-d / 2 - .44, .72), (-d / 2 - .44, .33), (-d / 2 - .38, .30)]); g_.add(ow(sweep(arc(R + d / 2, H + .33), pr)), 'pearl', WARM)
        for o in (-d / 2 - .82, d / 2 + .82): g_.add(ow(tube(arc(R + d / 2 + o, H + 1.28), .045, 8, mode='up')), 'gold')
        return g_
    P(memo('colon_' + key, body), s); mid = np.linspace(a0, a1, n + 1)
    for j, a in enumerate(mid):
        q_ = lambda r, y: Scope(s.at(np.sin(np.radians(a)) * r, y, np.cos(np.radians(a)) * r), R=s.R @ rot([0, 1, 0], a), a=s.a)
        for r in (R, R + d): P(order(), q_(r, .33), k=(H / 4.6 if 0 else 1.087))
        if j % 2 == 0: P(statue(int(rg.integers(0, 2))), q_(R + d / 2, H + 1.33), k=.85)
        elif j < n: P(lantern(), q_(R + d / 2, H + .33), k=1.1)
    for r, yw in ((R - .55, 180), (R + d + .55, 0)):
        m = int(np.radians(abs(a1 - a0)) * r / 1.6)
        for j in range(m): a = a0 + (a1 - a0) * (j + .5) / m; B.put(rail_module('shell'), Scope(s.at(np.sin(np.radians(a)) * r, H + 1.33, np.cos(np.radians(a)) * r), R=s.R @ rot([0, 1, 0], a + yw)).M(k=(np.radians(abs(a1 - a0)) * r / m / 1.6, .8, .8)))
        for j in range(m // 1): a = a0 + (a1 - a0) * (j + .5) / m; P(relief(1 if yw else 0), Scope(s.at(np.sin(np.radians(a)) * (r + (-.0 if yw else .0)), H + .62, np.cos(np.radians(a)) * r), R=s.R @ rot([0, 1, 0], a + yw)).sub(z=-.10), k=.9)
@G.rule('東屋')
def _(g, s):
    """八本柱の亭：台座・柱・輪の梁・葱花の丸屋根"""
    R = s.a['R']; H = s.a.get('h', 3.2); P(memo(f'kbase_{f1(R)}', lambda: Geo().add(lathe(pj((R + .75, -1.6), (R + .75, .16), (R + .72, .19), (R + .45, .20), (R + .45, .36), (R + .42, .39), (0, .40)), 96), 'pearl', V)), s); n = s.a.get('n', 8); e = s.sub(y=.39); W = 2 * np.pi * R / n
    for q_ in e.polar(n, r=R, a0=180 / n): P(column(round(H * .66, 2), round(R * .055 + .05, 2), 'twist'), q_)
    PV(bay(W, H, round(W * .80, 2), round(H - .45, 2), 0, R=R, kind='ogee', spring=.60, thick=.26, trac=False, sill=False, hood=False, fw=.12, key='k'), e.polar(n, r=R), t=wt(s)); g('見切り', e.sub(y=H), mk='string', R=R, gold=True); g('頂', e.sub(y=H + .35), R=round(R * 1.02, 2), roof=s.a.get('roof', 'bulb'), rcol=s.a['rcol'], ribs=n, tw=.34, te=.28); P(disc(round(R * 1.0, 2)), e.sub(y=H + .28)); P(lantern(), e.sub(y=H + .30), k=1.2)
def gateblock():
    """正門の躯体：四重に奥まる葱花アーチ、細い捻り柱、真珠の輪飾り、奥に両開きの扉"""
    W, H, w0, h0, dz = 17.0, 17.5, 8.6, 13.4, .62
    def mk():
        g = Geo(); A = outline(w0, h0, 'ogee', .56, 60); Q, p, I = loops(A, W, H, 0, 8); I = I if np.cross(p[I[0, 1]] - p[I[0, 0]], p[I[0, 2]] - p[I[0, 0]])[2] > 0 else I[:, ::-1]; g.add((p, I), 'pearl', tone(p, WP, .014, .006, 6, .35, 3)); O_ = [outline(w0 - 1.05 * i, h0 - .72 * i, 'ogee', .56, 60) for i in range(5)]
        for i in range(4):
            a, b = O_[i], O_[i + 1]; n = len(a); L = np.concatenate([np.c_[a, np.full(n, -dz * i)], np.c_[a, np.full(n, -dz * (i + 1))], np.c_[b, np.full(n, -dz * (i + 1))]]); j = np.arange(n - 1); J = np.concatenate([np.stack([j + o, j + 1 + o, j + 1 + n + o], 1) for o in (0, n)] + [np.stack([j + o, j + 1 + n + o, j + n + o], 1) for o in (0, n)]); c = np.cross(L[J[0, 1]] - L[J[0, 0]], L[J[0, 2]] - L[J[0, 0]]); J = J if c[0] > 0 else J[:, ::-1]; g.add((L, J), 'pearl', [(.875, .05, 28), (.88, .040, 60), (.86, .048, 12), (.88, .04, 320)][i])
            e = (a + b) / 2; pt = np.c_[e, np.full(n, -dz * i - .22)]; up = pt[:, 1] > h0 * .42; g.add(ow(tube(pt[up], .15, 12, mode='up', up=(0, 0, 1))), 'pearl', V); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pt[up], axis=0), axis=1))]
            for sg in (-1, 1): x = sg * (w0 / 2 - .26 - .525 * i); c_ = lathe(pj((.26, 0), (.26, .5), q((.22, .55), (.22, .75), 'tor', 5), (.15, .8), (.14, h0 * .40), q((.15, h0 * .40 + .05), (.27, h0 * .40 + .45), 'cove', 6), (.28, h0 * .40 + .62), (0, h0 * .40 + .62)), 28); g.add(c_, 'pearl' if i % 2 else 'rosegold', V if i % 2 else None, M=TRS([x, 0, -dz * i - .22]))
            for u in np.arange(.3, l[-1], .52): X = np.array([np.interp(u, l, pt[up][:, k]) for k in range(3)]); g.add(ball(.13, 12, 8), 'pearl_s', V, M=TRS(X + [0, 0, .16]))
        g.add(frame(A, 0, .85, .30, .1), 'pearl', V)
        for i, (sg) in enumerate((-1, 1)):                   # 扉：右の一枚が少し開いて灯りが漏れる
            w, h = O_[4][:, 0].max(), h0 - .72 * 4; a = O_[4]; hl = a[a[:, 0] * sg >= -1e-6]; hl = hl[np.argsort(-hl[:, 1])] if 0 else hl; pl = np.concatenate([hl, [[0, 0]]]) if sg > 0 else np.concatenate([[[0, 0]], hl]); pl = pl * [1, 1]; X, K = extrude(np.c_[pl[:, 0], pl[:, 1]], .16, .02); D = np.stack([X[:, 0], X[:, 2], X[:, 1]], 1); ang = 24 if sg > 0 else 5; M = np.c_[rot([0, 1, 0], ang * -sg), [0, 0, 0]]; hin = np.array([sg * w, 0, 0]); T = lambda Z: (Z - hin) @ rot([0, 1, 0], ang * sg).T + hin + [0, 0, -dz * 4 - .35]; D_ = ow((D, K)); g.add((T(D_[0]), D_[1]), 'nacre', tone(D, (.80, .060, 20), .02, .01, 14, .8, 3))
            for y in np.arange(.9, h * .62, 1.35):
                for x in (.27, .73): F = petal(.52, 9, 37, 9, dome=.3, th=.07); X2 = F[0] + [sg * w * x, y - .15, .17]; g.add((T(X2), F[1]), 'rosegold', None)
            for y in np.arange(.35, h * .70, 1.35): g.add((lambda b_: (T(b_[0]), b_[1]))(ow(sweep(np.array([[sg * .08, y, .19], [sg * w * .97, y, .19]]), circle(.045, 6), up=(0, 0, 1)))), 'gold')
            for x in (.05, .5, .96): g.add((lambda b_: (T(b_[0]), b_[1]))(ow(sweep(np.array([[sg * w * x, .1, .19], [sg * w * x, h * .70, .19]]), circle(.045, 6), up=(0, 0, 1)))), 'gold')
            g.add((T(ball(.17)[0] + [sg * .32, 1.55 + .0, .36]), ball(.17)[1]), 'pearl_s', V)
        g.add(box(w0, h0, .1, 0), 's4_lit', (.95, .03, 75), M=TRS([0, 0, -dz * 4 - 2.2])); return g
    return memo('gate', mk)
@G.rule('正門')
def _(g, s):
    W, H, d = 17.0, 17.5, 7.0; P(gateblock(), s)
    for x in (-W / 2, W / 2): q_ = s.sub(x=x, z=-d / 2, yaw=90 * np.sign(x)); P(bay(d, H, 2.4, 8.0, 3.0, fw=.35), q_, t=tint(WP, WARM)); P(pane(2.4, 8.0, mat=lit(s, .6)), q_.sub(y=3.0, z=-.42))
    top = s.sub(y=H); f = top.sub(z=0); PVX('cornice', f, W + .4); B.put(memo('slab', None), top.sub(y=1.28, z=-d / 2).M(k=(W + 1.6, 1, d + 1.6)))
    for x in np.arange(-8, 8.1, .9): P(corbel(.62, .26), f.sub(x=x, y=.30))
    for q_ in f.sub(y=-1.25, z=.04, w=W).repeat('x', 1.05): P(relief(2), q_, k=.78)
    for sg in (-1, 1): r_ = s.sub(x=sg * 6.4, y=0, z=.06); P(lesene(16.0, 1.1, .5), r_); P(relief(2), s.sub(x=sg * 4.55, y=11.7, z=.05), k=2.0); P(statue(0), s.sub(x=sg * 6.4, y=0, z=1.3), k=1.5)
    t = top.sub(y=1.55, z=-1.4)                             # 開いた帆立貝の破風と真珠
    def shell():
        F = petal(9.4, 17, 340, 90, dome=.26, th=.022, rib=.032, span=146, wavy=.035, flare=-.06); g_ = Geo().add((F[0] * [1, 1, -1], F[1][:, ::-1]), 'nacre', shellcol(F, (.79, .10, 6), (.94, .034, 72), 1.0)); e = F[0][:340 * 90].reshape(340, 90, 3)[:, -1] * [1, 1, -1]; g_.add(ow(tube(e, .17, 10)), 'gold')
        for k in range(18): j = int(339 * (k + .5) / 18); g_.add(ball(.30, 18, 10), 'pearl_s', V, M=TRS(e[j] * 1.02 + [0, .02, .10]))
        return g_
    P(memo('bigshell', shell), t.sub(y=.25)); B.put(PEARL, t.sub(y=1.75, z=.55).M(k=1.45), lch(.95, .035, 40) / lch(*V)); P(memo('shellseat', lambda: Geo().add(lathe(pj((2.6, 0), (2.6, .3), q((2.4, .35), (2.4, .75), 'tor'), q((2.2, .8), (1.2, 1.3), 'cove')), 72), 'pearl', V)), t.sub(z=.3))
    for sg in (-1, 1): q_ = t.sub(x=sg * 5.2, y=2.1, z=.55, yaw=-90 if sg < 0 else 90); P(volute(), q_, k=2.3, t=tint(WR, WARM)); P(statue(0), t.sub(x=sg * 7.9, z=.9), k=1.35)
_CT = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 's5_occ.npz')); _CT = (_CT['occ'], float(_CT['x0']), float(_CT['z0']), float(_CT['cell'])); DROP = [0]      # 街の敷地の台帳（cache/s5_occ.npz の写し）：2=通り 3=家 5=目玉
def in_city(x, z):
    """世界座標の点が、街の通り・家・目玉の升に入るか"""
    c, x0, z0, h = _CT; i, j = np.floor((x - x0) / h).astype(int), np.floor((z - z0) / h).astype(int); ok = (i >= 0) & (j >= 0) & (i < c.shape[0]) & (j < c.shape[1]); return ok & np.isin(c[i.clip(0, c.shape[0] - 1), j.clip(0, c.shape[1] - 1)], (2, 3, 5))
def off_city(name, M):
    """部品の外周（足元の広がり）まで含めて、街の升に掛からない配置だけ True"""
    from kit import load
    D = load(name); P_ = (D['P'] if 'P' in D else D['CP'])[:, :3]; r = np.percentile(np.hypot(P_[:, 0], P_[:, 2]), 90) * np.linalg.norm(M[:, :3, 0], axis=1); a = np.arange(8) * np.pi / 4; x, z = M[:, 0, 3], M[:, 2, 3]; return ~(in_city(x, z) | in_city(x[:, None] + r[:, None] * np.cos(a), z[:, None] + r[:, None] * np.sin(a)).any(1))
CUT = []                                                                       # 水の帯を突き抜ける物を見つける関数（段瀑が決まってから入る）
STEEP = []                                                                     # 急な面に落ちた岩（後で棚岩に載せ替える）
def slope(x, z, e=.9): return np.hypot(gy(x + e, z) - gy(x - e, z), gy(x, z + e) - gy(x, z - e)) / (2 * e)
def scat(names, X, Y, Z, s=1.0, ds=.25, t=None, sc=ORG, yaw=None):
    """点の列へ部品を乱択して置く"""
    n = len(X); j = rg.integers(0, len(names), n); M = mul(sc.M()[None], TRSn(np.c_[X, np.broadcast_to(Y, (n,)), Z], rg.uniform(0, 360, n) if yaw is None else yaw, s * rg.uniform(1 - ds, 1 + ds, n)))
    for k, nm in enumerate(names):
        if (j == k).any(): i = np.nonzero(j == k)[0]; f = off_city(nm, M[i]); DROP[0] += int((~f).sum()); i = i[f]
        if (j == k).any() and 'rock' in nm and len(i):      # 岩は載る所にだけ置く：傾き 45 度を超える面では外して控えに回す
            x, z = M[i, 0, 3] - O[0], M[i, 2, 3] - O[2]; v = (slope(x, z) > 1.0) & (np.hypot(x, z) > rw(np.degrees(np.arctan2(x, z)))); STEEP.extend((a_, b_, np.linalg.norm(M[q_, :, 0])) for a_, b_, q_ in zip(x[v], z[v], i[v])); i = i[~v]
        if CUT and len(i) and ('rock' in nm or 'coral' in nm or 'anem' in nm): i = i[~CUT[0](nm, M[i])]
        if (j == k).any(): len(i) and B.put(nm, M[i], None if t is None else np.broadcast_to(t, (n, 3))[i])      # 乱数を引き終えてから外すので、ほかの配置は動かない
def court():
    C = ORG.sub(0, 0, 43)
    G('円庭', C.sub(y=.0), R=17.4, r0=3.6, keep=lambda x, z: ~((np.abs(x) < 8.6) & (z < -2.2)) & (z > -9.6) & ~((np.abs(x) < 9.7) & (z > 9.7))); B.put(rustic(1.5), ORG.sub(0, -1.42, 53.0).M(k=(19.6, 1, 1))); B.put(memo('slab', None), ORG.sub(0, -.24, 52.6).M(k=(19.4, 1, .9)))
    G('噴水', C.sub(z=3.2)); [G('列柱', C, R=17.6, a0=a, a1=b) for a, b in ((44, 118), (-44, -118))]
    for sg in (-1, 1): G('東屋', ORG.sub(sg * 14.2, 0, 57.2), R=2.3, h=3.6, rcol=TEAL_R, roof='bulb')
    G('基壇', ORG.sub(0, 0, 21.4, w=70, h=Y1, d=21.6), gap=9.2, skip=(2,)); G('大階段', ORG.sub(0, 0, 41.8, h=Y1), w0=18.5, w1=16.0); G('正門', ORG.sub(0, Y1, 29.0))
    # --- 小物：燈・壺・鉢植え・長椅子・旗
    for a in (-100, -72, 72, 100): q_ = Scope(C.at(np.sin(np.radians(a)) * 15.4, .05, np.cos(np.radians(a)) * 15.4), R=rot([0, 1, 0], a + 180)); P(bench(), q_); P(urn(0), q_.sub(x=1.7), k=1.1); P(urn(1), q_.sub(x=-1.7), k=1.1); P(grass(int(rg.integers(0, 4))), q_.sub(x=1.7, y=1.3), k=.8); P(anem(int(rg.integers(0, 3))), q_.sub(x=-1.7, y=1.35), k=.8)
    for a in (-128, -58, 58, 128, 47, -47): P(lamp_post(), C.sub(np.sin(np.radians(a)) * 13.2, .04, np.cos(np.radians(a)) * 13.2), k=1.2)
    for sg in (-1, 1):
        P(urn(2), ORG.sub(sg * 9.8, Y1, 31.2), k=1.5); P(coral(0), ORG.sub(sg * 9.8, Y1 + .22, 31.2), k=1.6); P(armill(), ORG.sub(sg * 5.6, .05, 49.5), k=1.15); P(ctree(0 if sg < 0 else 1), C.sub(sg * 20.6 * .60, .05, -8.6 + .0), k=1.0)
        for x in (13.5, 19, 26, 31.5): P(ctree(int(rg.integers(0, 4))), ORG.sub(sg * x + rg.normal(0, .3), Y1, 28.7), k=.62); P(urn(2), ORG.sub(sg * (x + 2.4), Y1, 29.6), k=.9); P(anem(int(rg.integers(0, 3))), ORG.sub(sg * (x + 2.4), Y1 + .45, 29.6), k=1.1)
    # --- 物語：割れた壺から転がった真珠が、大階段の段々を下っている
    # 踊り場：薔薇と水色の細かな嵌め石。白い壁と段の間で、壺と真珠を受け止める中くらいの明るさ
    X_, Z_ = np.meshgrid((np.arange(32) - 15.5) * .575, 29.55 + (np.arange(6) + .5) * .56, indexing='ij'); m_ = X_.size; e_ = (np.arange(32)[:, None] + np.arange(6)[None]).ravel() % 2; b_ = np.isin(np.tile(np.arange(6), 32), (0, 5)); c_ = np.where(b_[:, None], [[.70, .085, 200]], np.where(e_[:, None] == 1, [[.735, .090, 12]], [[.845, .050, 40]])) + rg.normal(0, 1, (m_, 3)) * [.012, .004, 4]; B.put(pave(1), mul(ORG.M()[None], TRSn(np.stack([X_.ravel(), 0 * X_.ravel() + Y1 - .012, Z_.ravel()], 1), 0, np.array([[.575, .45, .56]]) * np.ones((m_, 1)))), lch(*c_.T) / lch(.93, .014, 70))
    P(broken_urn(), ORG.sub(4.7, Y1 + .03, 31.35, yaw=28), k=1.45); [P(urnshard(i_), ORG.sub(4.7 + dx, Y1 + .035, 31.35 + dz, yaw=w_), k=1.45) for i_, (dx, dz, w_) in enumerate(((-1.25, .75, 40), (-.55, -1.15, 200), (1.35, -.15, 120), (-1.75, -.35, 300)))]
    n = 95; u = np.sort(rg.beta(1.0, 1.7, n)); z = 32.4 + 10.6 * u; k = np.clip(np.ceil((41.8 - z) / .30), 0, 27); z2 = 41.8 - z; i = np.where(z2 < 13 * .30 + .3, np.floor(z2 / .30), np.where(z2 < 13 * .3 + 1.8, 13, np.floor((z2 - 1.5) / .30))); y = np.clip(i, 0, 26) * .1667; y = np.where(z > 41.8, .06, y + .1667 * (z <= 41.8)); r = rg.uniform(.08, .145, n); x = 5.3 + 1.0 * u + rg.normal(0, .25 + 1.3 * u, n); h_ = rg.choice([8., 30, 200, 320, 86], n); B.put(PEARL, mul(ORG.M()[None], TRSn(np.stack([x, y + r * .85, z], 1), 0, r)), lch(np.where(h_ == 86, .84, .82) + rg.normal(0, .03, n), np.where(h_ == 86, .09, .075), h_) / lch(*V))
    # --- 痕跡：砂の吹きだまり、割れた瓦、小貝
    for a in np.linspace(-112, 112, 23):
        if abs(a) > 46: P(drift(int(rg.integers(0, 3))), Scope(C.at(np.sin(np.radians(a)) * 16.6, .06, np.cos(np.radians(a)) * 16.6), R=rot([0, 1, 0], a + 180)), k=rg.uniform(.6, 1.2))
    for x in np.r_[np.arange(-34, -10, 2.7), np.arange(11, 35, 2.7)]: P(drift(int(rg.integers(0, 3))), ORG.sub(x, .0, 32.5), k=rg.uniform(.8, 1.5))
    X = poisson([-16, 30], [16, 60], 1.5, 3000, 8, keep=lambda x, z: (np.hypot(x, z - 43) < 16.5) * (np.hypot(x, z - 46.2) > 4.2) * ((np.abs(x) > 10.5) | (z > 43)) * ((np.abs(x) > 9.4) | (z < 52.2)) * .5); scat([shellet(i) for i in range(5)], X[:, 0], .06, X[:, 1], .8); X = poisson([-34, 27.5], [34, 31.6], .9, 900, 9, keep=lambda x, z: (np.abs(x) > 9.5) * .5); scat([shard(i) for i in range(5)] + [shellet(0), shellet(4)], X[:, 0], Y1 + .01, X[:, 1], .9)

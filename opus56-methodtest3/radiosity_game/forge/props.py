"""小道具：噴水、オレンジの鉢、白いバラの鉢、腰掛け。噴水とバラの花の形は元の作品の props.py から写した。"""
from kit import *
from parts import MARBLE, MARBLE2, TURQ, GOLD, UP, WOOD, H
from court import FC
LEAF = lch(.47, .085, 138); LEAF_T = lch(.42, .10, 125) * .55
WROSE = lch(.93, .020, 85); WROSE_T = lch(.80, .030, 80) * .35
# ------------------------------------------------ 噴水
def fountain_parts(c):
    m, mo = [], []; ap = 1.02  # 八角の水盤（内接半径）
    out = Prof(.10, 0).line(.10, .07).line(.075, .07).arc(.0, .05, .5, 7).line(.045, .125).arc(-.03, .035, -.28).line(.015, .39).arc(.05, .045, .25, 6).line(.085, .435).arc(0, .075, .5, 9).line(.02, .51).line(-.115, .51).line(-.13, .495); inn = Prof(-.13, .495).line(-.13, .06)
    for k in range(8):
        a = np.radians(45 * k + 22.5); n = np.array([np.sin(a), 0, np.cos(a)]); d = np.array([np.cos(a), 0, -np.sin(a)]); hw = ap * np.tan(np.pi / 8); C = c + n * ap + np.array([-hw, hw])[:, None] * d; t = np.tan(np.pi / 8)
        for pr, L in ((out, m), (inn, mo)):
            p, nn = pr.build(); L.append(Grid(C[:, None] + n * p[None, :, :1] + d * (np.array([-1, 1.])[:, None, None] * p[None, :, :1] * t) + UP * p[None, :, 1:], N=np.repeat((n * nn[:, :1] + UP * nn[:, 1:])[None], 2, 0), dens=1.2))
        # 側面の浅い鏡板
        pp = np.array([[-hw + .08, .165], [hw - .08, .165], [hw - .08, .355], [-hw + .08, .355]]); pr = Prof(0, 0).line(0, .014).line(.014, .014).arc(.018, -.012, .3, 4); p, nn = pr.build(); nn = -nn
        for q in range(4): A, B = pp[q], pp[(q + 1) % 4]; tt = (B - A) / np.linalg.norm(B - A); ii = np.array([-tt[1], tt[0]]); P0 = A + p[:, :1] * (ii + tt); P1 = B + p[:, :1] * (ii - tt); F = lambda q2: c + n * (ap + .0155) + d * q2[..., :1] + UP * q2[..., 1:]; m.append(Grid(np.stack([F(P0) + n * p[:, 1:], F(P1) + n * p[:, 1:]]), N=np.repeat(((d * ii[0] + UP * ii[1]) * nn[:, :1] + n * nn[:, 1:])[None], 2, 0)))
    th = np.linspace(0, 2 * np.pi, 41); r = np.linspace(.20, 1.0, 9); ph = ((th - np.pi / 8 + np.pi / 8) % (np.pi / 4)) - np.pi / 8; R8 = (ap - .13) / np.cos(((th) % (np.pi / 4)) - np.pi / 8 if 0 else ((th + np.pi / 8 - np.pi / 8) % (np.pi / 4)) - np.pi / 8); mo.append(Grid(c + np.stack([np.sin(th)[:, None] * r * R8[:, None], np.full((41, 9), .06), np.cos(th)[:, None] * r * R8[:, None]], -1), N=UP, toward=UP))
    def bowl(y, R, rin, lobes, h):  # 襞（ひだ）のある水盤：下面は花びら形のふくらみ、縁は丸く返る
        n = 80; a = np.linspace(0, 2 * np.pi, n + 1); v = np.linspace(0, 1, 9); lob = np.abs(np.sin(a * lobes / 2)) ** .7; rr = rin + (R - rin) * np.sin(v * np.pi / 2) ** .9; yy = y - h + h * (1 - np.cos(v * np.pi / 2)) ** .95; amp = .030 * R / .8 * np.sin(np.pi * np.clip(v * 1.02, 0, 1)) ** .8; r2 = rr[None] + (lob[:, None] - .5) * amp; P = np.stack([np.sin(a)[:, None] * r2, np.broadcast_to(yy, r2.shape), np.cos(a)[:, None] * r2], -1); o = [Grid(c + P, away=c + [0, y + .3, 0], dens=1.3)]
        q = Prof(R, y).line(R + .012, y).arc(0, .045, .5, 9).line(R - .03, y + .042).arc(-(R - .03) + .10, -h * .62, .16, 14); o.append(revolve(q, c, 48, dens=1.2)); return o
    ped = Prof(.34, .06).line(.34, .16).arc(-.04, .06, .3).line(.27, .24).line(.27, .30).arc(-.06, .16, -.22, 9).line(.19, .48).arc(0, .05, .5, 7).line(.17, .53).arc(.04, .22, .18, 9).arc(-.09, .16, -.12, 9).line(.12, .85).arc(0, .04, .5, 7).line(.13, .90).arc(.08, .09, .22, 7); m.append(revolve(ped, c, 28, dens=1.2)); m += bowl(1.16, .62, .17, 18, .19)
    st2 = Prof(.09, 1.02).line(.11, 1.04).line(.11, 1.20).arc(-.045, .05, -.25).line(.06, 1.27).arc(.025, .13, .2, 9).arc(-.04, .09, -.14, 7).line(.045, 1.51).arc(0, .03, .5, 5).line(.05, 1.55).arc(.04, .05, .22); m.append(revolve(st2, c, 24, dens=1.3)); m += bowl(1.72, .34, .085, 12, .12); st3 = Prof(.045, 1.64).line(.06, 1.66).line(.06, 1.74).arc(-.03, .045, -.25).line(.028, 1.80).arc(.0, .025, .5, 5).line(.028, 1.825).arc(.025, .06, .16, 7).arc(-.04, .09, .10, 9).line(.012, 1.985).line(.0, 1.99); m.append(revolve(st3, c, 18, dens=1.4))
    return m, mo

# ------------------------------------------------ バラ
def rose(n, op, seed, nu=5, nv=6):
    """渦を巻く花びらを内から外へ。op=開き具合 0..1。半径およそ 1 の花"""
    g = np.random.default_rng(seed); P_, C_ = [], []; u = np.linspace(-1, 1, nu); v = 1 - (1 - np.linspace(0, 1, nv)) ** 1.55; U, V = np.meshgrid(u, v, indexing='ij'); phi = g.uniform(0, 6.28)
    for k in range(n):
        t = k / (n - 1); phi += 2.39996 + g.normal(0, .12); T = t ** .9; a0 = np.radians(-14 + 34 * T ** 1.3 * (.4 + op)); a1 = np.radians(-16 + (30 + 85 * op) * T ** 2.0) ; L = 1.0 + .10 * g.normal() - .12 * T + .25 * op * T; w0 = np.radians(118 - 66 * T); rb = .055 + .16 * T; curl = (.25 + 1.0 * op) * T ** 1.2
        rnd = np.sqrt(np.clip(1 - np.clip((V - .46) / .54, 0, 1) ** 2.8, .004, 1)); Q = U * rnd; ln = L * (1 + (.035 * np.exp(-(Q / .30) ** 2) + .022 * np.sin(Q * 3.7 + g.uniform(0, 6))) * T * V ** 2);  # 先へ向かって丸く閉じる輪郭
        s = np.linspace(0, 1, 24); al = a0 + (a1 - a0) * s ** 1.3 + curl * np.clip((s - .74) / .26, 0, 1) ** 1.6; dr = np.concatenate([[0], np.cumsum(np.sin((al[1:] + al[:-1]) / 2)) / 23]); dy = np.concatenate([[0], np.cumsum(np.cos((al[1:] + al[:-1]) / 2)) / 23]); X = V * ln / L
        r = rb + np.interp(X.ravel(), s, dr).reshape(X.shape) * L + .02 * T * np.sin(Q * 5 + g.uniform(0, 6)) * V; y = np.interp(X.ravel(), s, dy).reshape(X.shape) * L - .12 * T; r = np.maximum(r, .035 + .02 * T); W = w0 * 1.10 * rnd * (.42 + .72 * np.sin(np.clip(V, 0, 1) * 2.0) ** .8) * (.92 if t < .3 else 1); th = phi + U * W * np.interp(t, [0, .25, .5, 1], [.95, .85, .74, .66]); back = (.10 * T * Q ** 2 * V + .045 * T * np.abs(Q) ** 5 * V) * (1 + op); P = np.stack([np.sin(th) * (r + back), y, np.cos(th) * (r + back)], -1)
        P_.append(P); C_.append((T, X))
    parts = []
    for P, (T, X) in zip(P_, C_):
        L = .415 + .050 * T + .05 * X - .06 * (1 - X) ** 2; col = lchv(L, .172 + .012 * X, 20 + 5 * (1 - X)); parts.append(merge([Grid(P, away=[0, -.6, 0], col=col)]))
    # 萼と子房
    q = np.linspace(0, np.pi, 6); O = merge([revolve((np.stack([np.sin(q) * .13, -.24 - .13 * np.cos(q)], 1), norm(np.stack([np.sin(q), -np.cos(q)], 1))), [0, 0, 0], 8, col=lch(.50, .09, 130))]); parts.append(O)
    for k in range(5): a = k * 1.2566 + .3; ss_ = np.linspace(0, 1, 5); r = .10 + .42 * ss_; y = -.18 + .10 * np.sin(ss_ * 3) - .22 * ss_ ** 2; w = .10 * (1 - ss_) ** .7 * (1 + ss_); d = np.array([np.sin(a), 0, np.cos(a)]); e = np.array([np.cos(a), 0, -np.sin(a)]); parts.append(merge([Grid(np.stack([d * r[:, None] + UP * y[:, None] + e * w[:, None] * s for s in (-1, 1)], 0), away=[0, 1, 0], col=lch(.48, .09, 132))]))
    return cat(parts)
def leaflet(nu=3, nv=5):
    u = np.linspace(-1, 1, nu); v = np.linspace(0, 1, nv); U, V = np.meshgrid(u, v, indexing='ij'); w = .30 * np.sin(np.pi * V ** .82) ** .85 * (1 - .15 * V) + .004; P = np.stack([U * w, .10 * abs(U) * w / .3 * .8 - .16 * V ** 2 * .7 + .03 * V, V], -1); return merge([Grid(P, toward=UP)])[:3]
def basis(n, up=None, spin=0.):
    """n を +y とする回転行列"""
    n = norm(n); a = np.array([0, 0, 1.]) if up is None else np.asarray(up, float); x = np.cross(a, n); x = norm(x) if np.linalg.norm(x) > 1e-6 else np.array([1., 0, 0]); z = np.cross(x, n); R = np.stack([x, n, z], 1); return R @ rot([0, 1, 0], spin)
AX6 = np.array([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], float)
def cubes(S, name, C, out=None):
    """個体ごとに 6 方向の光を受ける。C: 中心 (k,3)、out: 物の内側から外へ逃がす向き×距離"""
    C = np.asarray(C, float); P = C[:, None] + AX6[None] * .02 + (0 if out is None else np.asarray(out)[:, None]); return S.points(name, P.reshape(-1, 3), np.tile(AX6, (len(C), 1)))
TREES = [(-4.15, 4.15), (4.2, -4.1), (4.2, 4.2)]
TUBS = [(4.35, -1.25), (4.35, 1.25 + 2.5), (-1.25, 4.35), (1.25 + 1.6, 4.35), (-4.42, -4.42)]
BENCHES = [(4.30, 0, 0.0, -90), (0.25, 0, 4.30, 180)]
def trees(S):
    rng = np.random.default_rng(21); pot, so, tr = [], [], []; M, C, O = [], [], []; core = []
    for q, (x, z) in enumerate(TREES):
        c = np.array([x, 0, z]); p = Prof(.20, 0).line(.22, .0).line(.22, .05).arc(-.02, .02, -.3).line(.19, .08).arc(.10, .30, .12, 9).line(.29, .40).arc(0, .035, .5, 5).line(.315, .44).line(.315, .50).arc(-.0, .02, .5, 4).line(.27, .52).line(.26, .46); pot.append(revolve(p, c, 28)); so.append(revolve(Prof(.265, .46).line(.0001, .47), c, 16)); t = np.linspace(0, 1, 9); T = c + np.stack([.025 * np.sin(t * 4 + x), .45 + 1.0 * t, .02 * np.cos(t * 5 + z) - .02], 1); tr.append(tube(T, np.linspace(.030, .022, 9), 7)); cc = c + [0, 1.72, 0]; R = .50
        for k in range(7): a = k * .9; tr.append(tube(np.stack([T[-1] + (cc + np.array([np.sin(a) * .33, .10 + .1 * np.cos(a * 2), np.cos(a) * .33]) - T[-1]) * w for w in np.linspace(0, 1, 5)]), np.linspace(.015, .006, 5), 5))
        n = 820; i = np.arange(n) + .5; y = 1 - 2 * i / n; a = i * 2.39996; r = np.sqrt(1 - y ** 2); D = np.stack([np.cos(a) * r, y, np.sin(a) * r], 1)
        for d in D:
            d = norm(d + rng.normal(0, .12, 3)); rr = R * (1 - abs(rng.normal(0, .13))) * (1 + .05 * np.sin(d[0] * 9 + x) * np.cos(d[1] * 8)); nn = norm(d + rng.normal(0, .42, 3) + [0, .25, 0]); e = norm(np.cross(nn, rng.normal(0, 1, 3)) + [0, -.35, 0]); e = norm(e - nn * (e @ nn)); M.append(xf(np.stack([np.cross(nn, e), nn, e], 1), cc + d * rr * [1, .96, 1] - e * .03, rng.uniform(.070, .105))); C.append(rng.uniform(.75, 1.2) * np.array([rng.uniform(.85, 1.2), 1, rng.uniform(.8, 1.05)]))
        for k in range(15): d = norm(rng.normal(0, 1, 3) * [1, .8, 1]); O.append(xf(np.eye(3), cc + d * R * .97, rng.uniform(.030, .037)))
        S.mark('鉢植え', f'オレンジの木{q}', c + [0, 1.1, 0], [1.05, 2.25, 1.05])
    S.lm('pot', pot, lch(.66, .070, 50), 'terracotta', h=.09, dens=.9); S.lm('potsoil', so, lch(.38, .035, 60), 'soil', h=.1, dens=.5); V, N, I, _ = cat(tr); S.mesh('trunk', (V, N, I), lch(.47, .045, 70), 'stem', h=.1)
    M = np.array(M); S.mesh('oleaf', leaflet(3, 4), lch(.45, .080, 142), 'leaf', h=.16, two=1, tau=LEAF_T, inst=M, icol=np.array(C), cast=4, cube=cubes(S, 'oleaf', M[:, :3, 3], M[:, :3, 1] * .03)); u, v = np.meshgrid(np.linspace(0, np.pi, 8), np.linspace(0, 2 * np.pi, 11), indexing='ij'); B = merge([Grid(np.stack([np.sin(u) * np.cos(v), np.cos(u) * .96, np.sin(u) * np.sin(v)], -1), away=[0, 0, 0])])[:3]; O = np.array(O); S.mesh('orange', B, lch(.72, .140, 58), 'fruit', h=.05, inst=O, cast=4, cube=cubes(S, 'orange', O[:, :3, 3], norm(O[:, :3, 3] - O[:, :3, 3].reshape(-1, 15, 3).mean(1).repeat(15, 0)) * .05)); S.mark('オレンジの実', 'オレンジの実', [0, 0, 0], [0, 0, 0], count=len(O))
def rosetubs(S):
    """白いバラの鉢。花は「染まった光が届いたら開く」遊びの役者なので、つぼみの位置と大きさも渡す"""
    rng = np.random.default_rng(5); box_, soil, stems, M, C, RP, RN, RS = [], [], [], [], [], [], [], []; tub = []
    for q, (x, z) in enumerate(TUBS):
        c = np.array([x, 0, z]); p = Prof(.17, 0).line(.19, 0).line(.19, .04).arc(-.05, .05, -.3).line(.12, .11).arc(.13, .22, .28, 9).line(.255, .335).arc(0, .035, .5, 5).line(.27, .375).line(.225, .39).line(.215, .34); box_.append(revolve(p, c, 32)); soil.append(revolve(Prof(.22, .34).line(.0001, .355), c, 14)); n = 15; pts = []
        for k in range(n):
            a = k * 2.39996 + rng.uniform(-.2, .2); y = 1 - (k + .5) / n * 1.25; r = np.sqrt(max(0, 1 - y * y)); d = norm(np.array([np.cos(a) * r, y * .95 + .12, np.sin(a) * r])); P = c + [0, .66, 0] + d * np.array([.33, .33, .33]) * rng.uniform(.92, 1.08); nn = norm(d + rng.normal(0, .15, 3)); t = np.linspace(0, 1, 7)[:, None]; b = c + [np.cos(a) * .07, .34, np.sin(a) * .07]; stems.append(tube(b + (P - nn * .045 - b) * t + np.array([d[0], 0, d[2]]) * .10 * np.sin(np.pi * t), np.linspace(.006, .0035, 7), 5)); RP.append(P); RN.append(nn); RS.append(rng.uniform(.052, .068)); pts.append(P)
        for k in range(190):
            a = rng.uniform(0, 6.283); y = rng.uniform(-.55, .98); r = np.sqrt(1 - y * y); d = np.array([np.cos(a) * r, y, np.sin(a) * r]); P = c + [0, .64, 0] + d * rng.uniform(.17, .33) * np.array([1, .95, 1]); nn = norm(d + [0, .5, 0] + rng.normal(0, .4, 3)); e = norm(np.cross(nn, rng.normal(0, 1, 3)) + [0, -.2, 0]); e = norm(e - nn * (e @ nn)); s = rng.uniform(.055, .085); w = np.cross(nn, e)
            for (a2, l, tt) in ((0, 1., .5), (58, .88, .1), (-58, .88, .1)): R = np.stack([w, nn, e], 1) @ rot([0, 1, 0], a2); M.append(xf(R, P + e * s * tt, s * l)); C.append(rng.uniform(.85, 1.2) * np.array([rng.uniform(.9, 1.2), 1, rng.uniform(.85, 1.1)]))
        S.mark('鉢植え', f'白いバラの鉢{q}', c + [0, .5, 0], [.8, 1.05, .8])
    S.lm('tub', box_, MARBLE2, 'marble', h=.07, dens=1.); S.lm('tubsoil', soil, lch(.38, .035, 60), 'soil', h=.1, dens=.5); V, N, I, _ = cat(stems); S.mesh('rstem', (V, N, I), lch(.50, .070, 130), 'stem', h=.1); M = np.array(M); S.mesh('rleaf', leaflet(3, 4), LEAF, 'leaf', h=.12, two=1, tau=LEAF_T, inst=M, icol=np.array(C), cast=4, cube=cubes(S, 'rleaf', M[:, :3, 3], M[:, :3, 1] * .03))
    RP, RN, RS = np.array(RP), np.array(RN), np.array(RS); R = np.array([xf(basis(n, spin=k * 77.), p - n * s * .35, s) for k, (p, n, s) in enumerate(zip(RP, RN, RS))]); cb = cubes(S, 'wrose', RP, RN * .05)
    # 開いた花と、つぼみ。同じ頂点の並びで二つの姿を持ち、表示側で開き具合を混ぜる
    a = rose(13, 1.0, 3, 5, 6); b = rose(13, .02, 3, 5, 6); assert len(a[0]) == len(b[0]); grey = lambda c: np.asarray(c)
    col = np.where((a[3][:, 0] > a[3][:, 1] * 1.6)[:, None], WROSE * (.80 + .20 * np.clip(a[0][:, 1:2] + .1, 0, 1)), a[3]); S.mesh('wrose', (a[0], a[1], a[2], col), WROSE, 'petal', h=.06, two=1, tau=WROSE_T, inst=R, cast=4, cube=cb, bud=(b[0], b[1])); S.mark('白いバラ', '白いバラの花', [0, 0, 0], [0, 0, 0], count=len(RP))
def benches(S):
    g = []
    for q, (x, y, z, a) in enumerate(BENCHES):
        R = rot([0, 1, 0], a); c = np.array([x, 0, z]); d = R @ [1., 0, 0]; n = R @ [0, 0, 1.]; top = Prof(-.21, .43).line(.19, .43).arc(.03, .02, -.3, 4).line(.235, .46).arc(0, .035, .5, 6).line(.22, .50).line(-.21, .50)
        g += capped(top, c - d * .78, c + d * .78, n, d)
        for sg in (-1, 1): p = Prof(.17, 0).line(.17, .05).arc(-.05, .06, -.3, 5).line(.10, .13).arc(.0, .18, .18, 7).arc(.07, .10, -.22, 6).line(.18, .43); pp, nn = p.build(); e = c + d * sg * .55; g += [Grid(np.stack([e - d * .07 + n * s * pp[:, :1] + UP * pp[:, 1:], e + d * .07 + n * s * pp[:, :1] + UP * pp[:, 1:]]), N=np.repeat((n * s * nn[:, :1] + UP * nn[:, 1:])[None], 2, 0), toward=n * s) for s in (-1, 1)]; g += [Grid(np.stack([e + d * s * .07 - n * pp[:, :1] + UP * pp[:, 1:], e + d * s * .07 + n * pp[:, :1] + UP * pp[:, 1:]]), N=d * s, toward=d * s) for s in (-1, 1)]
        S.mark('腰掛け', f'腰掛け{q}', c + [0, .25, 0], [1.56 if a in (180, 0) else .45, .5, .45 if a in (180, 0) else 1.56])
    S.lm('bench', g, MARBLE, 'marble', h=.08, dens=1.1)
from parts import capped
def build(S):
    m, mo = fountain_parts(FC); S.lm('fountain', m, MARBLE, 'marble', h=.07, dens=1.05); S.lm('mosaic', mo, TURQ, 'mosaic', h=.08, dens=1.0); S.mark('噴水', '噴水', FC + [0, 1, 0], [2.3, 2., 2.3])
    trees(S); rosetubs(S); benches(S)
    # 動くものを照らすための、場の格子（6 方向）
    gx = np.linspace(-4.7, 4.7, 9); gy = np.array([.12, .7, 1.4, 2.4, 4.2, 6.6]); gz = np.linspace(-4.7, 4.7, 9); G = np.stack(np.meshgrid(gx, gy, gz, indexing='ij'), -1).reshape(-1, 3); S.probe = dict(x=gx.tolist(), y=gy.tolist(), z=gz.tolist(), at=S.points('probe', (G[:, None] + AX6[None] * .01).reshape(-1, 3), np.tile(AX6, (len(G), 1))))

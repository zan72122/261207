"""敷石：青海波の螺鈿・円花（姫の足元）・縁帯・縁石・金の象嵌・目地の砂。"""
from base import *
RS = .1775; FW = 10 * RS; RM = FW                          # うろこの半径、石畳の半幅、円花の半径
UB0, UB1, US0 = u_at_z(-58.5), u_at_z(-109.0), u_at_z(-113.0)   # 橋の始まり・終わり、大階段の始まり
scale_sd = s_and(s_circ((0, 0), RS), s_circ((-RS, RS), RS, True), s_circ((RS, RS), RS, True))
def fan(X, c=(0, RS), n=13, a=.0046): t = np.arctan2(X[:, 0] - c[0], c[1] - X[:, 1]); r = np.hypot(X[:, 0] - c[0], X[:, 1] - c[1]); return a * (np.abs(np.cos(t * n)) ** .8 - .62) * ss(.02, .09, r) + .0014 * np.sin(r * 2 * np.pi / .062)
def wave(X, c=(0, .0), a=.0042, p=.052): r = np.hypot(X[:, 0] - c[0], X[:, 1] - c[1]); return a * (np.abs(np.sin(r * np.pi / p)) ** .7 - .6)
def leaf(X): t = X[:, 0]; z = X[:, 1]; return .0038 * (np.exp(-(t / .006) ** 2) + .8 * np.abs(np.sin((np.abs(t) * 1.1 + z) * np.pi / .034)) ** 3 * ss(.0, .012, np.abs(t))) - .0016
def crack(f, seed, w=.0016):
    def g(X): q = X @ rot([0, 1, 0], seed * 47)[[0, 2]][:, [0, 2]]; return np.minimum(f(X), np.abs(q[:, 0] + .02 * np.sin(seed) + .045 * fbm(np.c_[q[:, 1], 0 * q[:, 1], 0 * q[:, 1] + seed], 7, 4, seed)) - w)
    return g
def corner(f, seed, k=.055):
    a = seed * 2.4; c = np.array([np.sin(a), np.cos(a)]) * RS * .95; return lambda X: np.minimum(f(X), np.linalg.norm(X - c, axis=1) - k * (1 + .5 * fbm(np.c_[X, 0 * X[:, 0]], 30, 3, seed)))
TINTS = np.array([(.865, .030, 72), (.835, .046, 16), (.850, .030, 208), (.825, .040, 304), (.860, .046, 80), (.845, .050, 40)])   # 象牙・桃・水・藤・香・珊瑚
def tint(P, rg, w=(.36, .18, .13, .14, .10, .09), dL=0.0, k=1.0):
    """真珠の色：流れに沿ったゆるい寄せ＋一枚ごとの違い"""
    n = len(P); q = np.stack([fbm(P * [1, 0, .45], .42, 3, 60 + i) for i in range(6)], 1) * 3.2 + np.log(np.asarray(w)) + rg.gumbel(0, .55, (n, 6)); c = TINTS[q.argmax(1)]; return lch(np.clip(c[:, 0] + dL + rg.normal(0, .022, n), .5, .93), c[:, 1] * k * rg.uniform(.7, 1.25, n), c[:, 2] + rg.normal(0, 9, n))
def gmat(b):
    """金：立体の飾りは金属、床の象嵌は青い空を映して緑に転ばないよう、金色の顔料＋暖かい艶"""
    b.mat('s1_gold', kind='metal', col=lcl(.84, .108, 64), rough=.26); b.mat('s1_inlay', col=lcl(.80, .120, 72), rough=.34, rough2=.14, mix2=.4, f0=.16, spec=[1.0, .78, .46])
def G(*L, mat='tile', name=None):
    g = Geo()
    for PI, C, A in L: g.add(PI, mat, C, aux=A)
    return g.save(name, smooth=True)
def go(b):
    gmat(b); rg = np.random.default_rng(101); bx = (-RS, RS, -RS, RS); kinds = [fan, wave, None, leaf, fan, wave]; nA, nB = [], []
    # ---- うろこの種違い：A帯14種・B帯8種・C帯3種
    for i in range(14):
        f = scale_sd; 
        if i in (9, 12): f = crack(f, i)
        if i in (10, 11): f = corner(f, i)
        r = kinds[i % 6]; nA.append(b.part(f'鱗A{i}', G(stone(f, bx, relief=r, res=.0042, edge_=.0026, b=.0065, seed=i + 1, chip=1.6 if i in (8, 10, 11, 13) else .8, sand=.55, wear=.002 if i in (3, 8, 13) else 0), name=f's1_scA{i}')))
    for i in range(8): nB.append(b.part(f'鱗B{i}', G(stone(scale_sd, bx, relief=kinds[i % 6], res=.014, edge_=.010, b=.008, seed=i + 30, sand=.4), name=f's1_scB{i}')))
    nC = [b.part(f'鱗C{i}', G(stone(scale_sd, bx, res=.09, edge_=.035, b=.009, seed=i + 40, sand=.2, chip=0), name=f's1_scC{i}')) for i in range(3)]
    hA, hB = {}, {}
    for sg, nm in ((-1, 'L'), (1, 'R')):
        f = s_and(scale_sd, s_half((0, 0), (sg, 0))); hA[sg] = [b.part(f'半A{nm}{i}', G(stone(f, bx, relief=kinds[i], res=.0045, edge_=.0028, b=.0065, seed=i + 50, sand=.7), name=f's1_hfA{nm}{i}')) for i in range(3)]; hB[sg] = [b.part(f'半B{nm}{i}', G(stone(f, bx, res=.03, edge_=.016, b=.008, seed=i + 55), name=f's1_hfB{nm}{i}')) for i in range(2)]
    # ---- 並べる規則：行ごとに半分ずらし、円花の中は抜き、縁は切り石
    bands = POSTS[(POSTS > U0 + 1)]; J = np.arange(int(np.ceil((U0 + .3) / RS)), int(np.floor((US0) / RS))); F = []; H = []; cut = []
    for j in J:
        u = j * RS
        for i in range(-5, 6):
            x = 2 * RS * i if j % 2 else 2 * RS * i + RS
            if x > FW + 1e-6 or (not j % 2 and i == 5): continue
            q = np.hypot(u, x); half = abs(abs(x) - FW) < 1e-6
            if q < RM - RS * 1.0: continue
            if q < RM + RS * 1.45 and abs(u) < RM + .4: cut.append((u, x)); continue
            (H if half else F).append((u, x))
    F, H = np.array(F), np.array(H)
    def lay(A, near, far, s=None):
        u, x = A[:, 0], A[:, 1]; P = at(u, x); zs = np.linalg.norm(at(u + .05, x) - at(u - .05, x), axis=1) / .1; q = ss(1.5, 3.0, np.hypot(u, x)); y = rg.normal(0, .0016, len(A)) * q - .006 * (rg.random(len(A)) < .05) * q - .0006 - .0022 * np.exp(-((np.abs(x) - .55) / .35) ** 2) * q; M = tilt(Ms(u, x, y, 0, np.stack([1 + 0 * u, 1 + 0 * u, zs], 1)), rg, .28); T = tint(P, rg); k = rg.integers(0, 1 << 20, len(A)); D = dist(P)
        for L, m in zip((near, *far), (D < 13.5, (D >= 13.5) & (D < 62 if len(far) > 1 else D > 0), D >= 62)):
            for i, n in enumerate(L):
                w = m & (k % len(L) == i)
                if w.any(): b.put(n, M[w], T[w])
    lay(F, nA, (nB, nC))
    for sg in (-1, 1): h = H[H[:, 1] * sg > 0]; h = h.copy(); lay(h, hA[sg], (hB[sg],))
    b.count('うろこ石', len(F) + len(H))
    g = Geo()
    for n, (u, x) in enumerate(cut):
        f = s_and(scale_sd, s_circ((-x, u), RM, True), s_half((np.sign(x) * FW - x, 0), (np.sign(x), 0)) if abs(x) > FW - .3 else (lambda X: 0 * X[:, 0] + 1)); t = np.linspace(-RS, RS, 60); XX = np.stack(np.meshgrid(t, t), -1).reshape(-1, 2); v = f(XX) - .004
        if (v > 0).sum() < 25 or v.max() < .012: continue
        PI, C, A = stone(f, bx, relief=kinds[n % 6], res=.0075, edge_=.0040, b=.0065, seed=200 + n, sand=.6); g.add(PI, 'tile', C * tint(at([u], [x]), rg), M=Ms([u], [x], -.0006)[0], aux=A)
    b.obj(g.save('s1_cut', smooth=True))
    medal(b, rg); sills(b, rg); border(b, rg); curb(b, rg); retain(b); gold(b, rg); bed(b, rg)
def wedge(a0, a1): return s_and(s_half((0, 0), (np.cos(a1), -np.sin(a1))), s_half((0, 0), (-np.cos(a0), np.sin(a0))))        # 角は +z から +x へ
def sills(b, rg):
    """見切り石：親柱の対ごとに参道を横切る一列。わずかに高く、金の細筋に挟まれ、奥への拍子になる"""
    N, D_ = 8, .30; w = 2 * FW / N; f = s_box(-w / 2, w / 2, -D_ / 2, D_ / 2); bx = (-w / 2, w / 2, -D_ / 2, D_ / 2); rel = [lambda X: .0050 * (np.abs(np.cos(np.arctan2(X[:, 0], .19 - X[:, 1]) * 11)) ** .8 - .5) * (np.hypot(X[:, 0], X[:, 1] - .19) < .30) * (np.hypot(X[:, 0], X[:, 1] - .19) > .06), None, lambda X: wave(X, (0, 0), .0045, .04) * (np.hypot(X[:, 0], X[:, 1]) < .115)]
    A = [b.part(f'見切りA{i}', G(stone(f, bx, relief=rel[i % 3], res=.0055, edge_=.003, b=.010, H=.04, seed=440 + i, chip=1.1), name=f's1_siA{i}')) for i in range(3)]; B = [b.part(f'見切りB{i}', G(stone(f, bx, relief=rel[i % 3], res=.022, edge_=.014, b=.012, H=.04, seed=446 + i), name=f's1_siB{i}')) for i in range(3)]; U = POSTS[(np.abs(POSTS) > 3)]; g = Geo()
    for n, u in enumerate(U):
        x = (np.arange(N) + .5) * w - FW; P = at(u, x); M = tilt(Ms(np.full(N, u), x, .0085 + rg.normal(0, .001, N), 0, 1.), rg, .15); L = A if dist(P[0]) < 14 else B; c = [(.835, .058, 14), (.86, .034, 72), (.825, .050, 304), (.86, .034, 72)]
        for i in range(N): t = c[i % 4] if i < 4 else c[(7 - i) % 4]; b.put(L[(i * 5 + n) % 3], M[i], lch(t[0] + rg.normal(0, .015), t[1], t[2] + rg.normal(0, 6)))
        ww = max(.009, float(dist(at(u))) * PX * .5)
        for s in (-1, 1): q = np.linspace(-FW, FW, 30); g.add(sweep(at(np.full(30, u + s * (D_ / 2 + ww)), q), np.array([[-ww, -.03], [ww, -.03], [ww, .0045], [.4 * ww, .0085], [-.4 * ww, .0085], [-ww, .0045]])), 's1_inlay')
    b.obj(g.save('s1_sillg')); b.count('見切り石の列', len(U))
def medal(b, rg):
    """姫の足元の円花：扇貝16枚の大輪。規則＝輪（内→外）ごとに polar で石を回す"""
    M0 = Ms([0.], [0.], 0)[0]; pol = lambda n, a0=0.: np.stack([mul(M0, TRS([0, 0, 0], a0 + 360 * i / n)) for i in range(n)]); y0 = -.0004
    def ring(nm, n, f, box_, rel, tones, var=3, a0=0., mat='tile', **k):
        L = [b.part(f'円花{nm}{i}', G(stone(f, box_, relief=rel, seed=300 + hash_(nm) + i, **{**dict(res=.006, edge_=.0032, b=.007, sand=.45), **k}), mat=mat, name=f's1_md{nm}{i}')) for i in range(var)]; M = pol(n, a0); M[:, 1, 3] += y0 + rg.uniform(-.0008, 0, n)
        for i in range(n): t = tones[i % len(tones)]; b.put(L[rg.integers(var)], M[i], lch(t[0] + rg.normal(0, .015), t[1] * rg.uniform(.8, 1.2), t[2] + rg.normal(0, 7)))
    hash_ = lambda s: sum(map(ord, s)) % 97 * 3
    I_, A_, L_, R_, C_ = (.880, .028, 72), (.835, .034, 208), (.815, .044, 303), (.835, .048, 18), (.855, .050, 74)
    ring('a', 1, s_circ((0, 0), .30), (-.3, .3, -.3, .3), lambda X: fan(X, (0, 0), 8, .005), [I_], 1)
    ring('b', 12, s_and(wedge(-np.pi / 12, np.pi / 12), s_circ((0, 0), .325, True), s_circ((0, .575), .165)), (-.17, .17, .31, .76), lambda X: fan(X, (0, .28), 15, .004), [R_, C_], 3)
    ring('c', 12, s_and(wedge(0, np.pi / 6), s_circ((0, .575), .165, True), s_circ((np.sin(np.pi / 6) * .575, np.cos(np.pi / 6) * .575), .165, True), s_circ((0, 0), .80), s_circ((0, 0), .50, True)), (0, .42, .4, .82), None, [A_], 3)
    n = 16; h = np.pi / n; ro = 1.44; rr = ro * np.sin(h) * 1.0
    ring('d', n, s_and(wedge(-h, h), s_circ((0, 0), .885, True), lambda X: np.where(X[:, 1] > ro * np.cos(h), rr - np.hypot(X[:, 0], X[:, 1] - ro * np.cos(h)), 1.)), (-.3, .3, .84, 1.72), lambda X: fan(X, (0, .74), 34, .0062) + 0, [I_, R_, I_, A_, I_, L_, I_, C_], 4, res=.0068)
    rb = 1.752; ring('e', n, s_and(wedge(0, 2 * h), s_circ((0, ro * np.cos(h)), rr, True), s_circ((np.sin(2 * h) * ro * np.cos(h), np.cos(2 * h) * ro * np.cos(h)), rr, True), s_circ((0, 0), rb), s_circ((0, 0), 1.3, True)), (0, .72, 1.1, 1.76), lambda X: wave(X, (np.sin(h) * 1.95, np.cos(h) * 1.95), .0036, .04), [L_, A_], 3)
    # 金の輪と、輪の上の真珠
    g = Geo()
    for r, w in ((.3125, .010), (.8425, .016), (.8685, .006), (RM - .012, .012)): a = np.linspace(0, 2 * np.pi, 361)[:-1]; g.add(sweep(np.stack([np.sin(a) * r, 0 * a - .004, np.cos(a) * r], 1), np.array([[-w, -.01], [w, -.01], [w, .002], [w * .5, .0046], [-w * .5, .0046], [-w, .002]]), closed=True), 's1_inlay', M=M0)
    for i in range(16):                                                                    # 扇の間を走る金の脈
        a = (2 * i + 1) * h; q = np.linspace(.885, ro * np.cos(h), 12); g.add(sweep(np.stack([np.sin(a) * q, 0 * q - .004, np.cos(a) * q], 1), np.array([[-.004, -.01], [.004, -.01], [.0035, .002], [0, .0034], [-.0035, .002]])), 's1_inlay', M=M0)
    b.obj(g.save('s1_mdgold')); a = np.arange(48) * 2 * np.pi / 48; b.obj(dict(file=spheres('s1_mdpearl', xf(np.stack([np.sin(a) * .8425, 0 * a - .003, np.cos(a) * .8425], 1), M0), .0115, C=lch(.90, .03, np.where(np.arange(48) % 2, 20, 205))), mat='pearl_s'))
def block(L, W, H, seed, res=.02, b_=.018, flute=0, top=0, moss=1.0, base=(.93, .012, 70)):
    """縁の丸い切り石（L 長さ z、W 幅 x、H 高さ y）。6面を一続きの網で包み、欠け・摩耗・砂を彫る"""
    nx, ny, nz = [max(3, int(q / res) + 1) for q in (W, H, L)]; V, I, o = [], [], 0
    for ax, (n1, n2) in enumerate(((ny, nz), (nx, nz), (nx, ny))):
        for sg in (-1, 1):
            U, Q = np.meshgrid(np.linspace(-1, 1, n1), np.linspace(-1, 1, n2), indexing='ij'); X = np.zeros(U.shape + (3,)); o1, o2 = [k for k in range(3) if k != ax]; w = lambda t, n: np.sign(t) * (1 - (1 - np.abs(t)) ** 1.0); X[..., ax] = sg; X[..., o1] = w(U, n1); X[..., o2] = w(Q, n2); f = tri_grid(n1, n2); f = f if (sg > 0) ^ (ax == 1) else f[:, ::-1]; V.append(X.reshape(-1, 3)); I.append(f + o); o += n1 * n2
    V = np.concatenate(V) * [W / 2, H / 2, L / 2]; I = np.concatenate(I); hs = np.array([W, H, L]) / 2; k = np.round(V / 1e-5).astype(np.int64); _, fi, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); V, I = V[fi], inv.ravel()[I]; c = np.clip(V, -(hs - b_), hs - b_); d = V - c; l = np.linalg.norm(d, axis=1, keepdims=True); on = (np.abs(d) > 1e-9).sum(1); r = np.where(l > 1e-9, d / np.maximum(l, 1e-9), 0); P = np.where(on[:, None] >= 2, c + r * b_, V); S = P + [seed * 5.1, 0, seed * 1.7]; N = normals(P, I); ed = ss(1, 2.5, on) if False else np.clip(on - 1, 0, 1)
    dt = np.sort(hs - np.abs(P), axis=1)[:, 1]; e = 1 - ss(0, 3.2 * b_, dt); q0 = fbm(S, 11, 3, seed); chipm = ss(.20, .235, q0) * e * b_ * (.30 + .22 * fbm(S, 55, 3, seed + 8)) + ss(.33, .36, fbm(S, 34, 3, seed + 1)) * .0018 * (.4 + .6 * e); dd = -chipm + .0010 * fbm(S, 70, 3, seed + 2) + .0012 * fbm(S, 24, 3, seed + 12) + .0025 * fbm(S, 3, 2, seed + 3)
    if flute: dd = dd + flute * (np.abs(np.sin(P[:, 2] * np.pi / (L / round(L / .085)))) ** .7 - .7) * ss(.02, .05, P[:, 1] + hs[1]) * ss(.02, .05, hs[1] - P[:, 1]) * (np.abs(N[:, 0]) > .6)
    P = P + N * dd[:, None]; P[:, 1] += hs[1] - (0 if top == 0 else 0); n = fbm(S, 7, 3, seed + 5); s = np.clip(ss(.55, .95, N[:, 1]) * ss(-.05, .30, fbm(S, 9, 3, seed + 6)) * .8 + ss(.16 * H, 0, P[:, 1]) * .5, 0, 1) * moss; C = lch(np.clip(base[0] + .025 * n - 4 * chipm, .3, .96), base[1] + .006 * np.abs(n), base[2] + 14 * n); C = C * (1 - .7 * s[:, None]) + lch(.80, .042, 56) * .7 * s[:, None]; A = np.zeros((len(P), 4)); A[:, 0] = .3 * s + 14 * chipm; A[:, 2] = np.clip(s + 60 * chipm, 0, .9); A[:, 3] = .25 * n; return (P, I), C, A
def runs(u0, u1, rg, lo, hi):
    """u0→u1 を lo..hi の不揃いな長さに割る"""
    L = [];
    while sum(L) < u1 - u0: L.append(rg.uniform(lo, hi))
    L = np.array(L) * (u1 - u0) / sum(L); c = u0 + np.cumsum(L) - L / 2; return c, L
def border(b, rg):
    """縁帯：石畳と縁石の間の細長い石。継ぎ目に金の座と真珠の鋲"""
    W = .212; nA = [b.part(f'帯A{i}', G(stone(s_box(-W / 2, W / 2, -.25, .25), (-W / 2, W / 2, -.25, .25), relief=[None, lambda X: .0042 * (np.abs(np.sin((X[:, 1] + .5 * np.abs(X[:, 0])) * np.pi / .05)) ** .7 - .6) * (np.abs(X[:, 0]) < .075), lambda X: wave(X, (0, .0), .004, .035) * (np.hypot(X[:, 0], X[:, 1]) < .088)][i % 3], res=.0055, edge_=.003, b=.008, seed=400 + i, chip=1.3 if i > 3 else .8), name=f's1_bdA{i}')) for i in range(6)]
    nB = [b.part(f'帯B{i}', G(stone(s_box(-W / 2, W / 2, -.25, .25), (-W / 2, W / 2, -.25, .25), res=.05, edge_=.02, b=.009, seed=410 + i), name=f's1_bdB{i}')) for i in range(3)]; X0 = FW + .025 + W / 2
    b.part('鋲', dict(file=spheres('s1_stud', [[0, 0, 0]], [1.0]), mat='pearl_s')); b.part('鋲座', Geo().add(lathe([(.0, .0), (1.25, .0), (1.55, .10), (1.62, .30), (1.45, .42), (1.18, .38), (1.02, .20)], 20), 's1_gold').save('s1_studg'))
    for sg in (-1, 1):
        u, L = runs(U0 + .3, US0, rg, .40, .62); P = at(u, sg * X0); D = dist(P); zs = L / .5 * np.linalg.norm(at(u + .05, sg * X0) - at(u - .05, sg * X0), axis=1) / .1; M = tilt(Ms(u, sg * X0, rg.normal(0, .0016, len(u)) - .001, 0, np.stack([1 + 0 * u, 1 + 0 * u, zs], 1)), rg, .22); T = tint(P, rg, (.06, .30, .10, .36, .04, .14), -.065, 1.25); k = rg.integers(0, 999, len(u))
        for N_, m in ((nA, D < 13.5), (nB, D >= 13.5)):
            for i, n in enumerate(N_):
                w = m & (k % len(N_) == i)
                if w.any(): b.put(n, M[w], T[w])
        q = u[::2] + L[::2] / 2; q = q[q < US0 - .7]; r = np.where(dist(at(q, sg * X0)) < 30, .017, .030); Q = Ms(q, sg * X0, .002, 0, r); b.put('鋲座', Q); Q2 = Ms(q, sg * X0, .002 + r * .30, 0, r); b.put('鋲', Q2, lch(.93, .035, rg.choice([20., 80, 205, 300], len(q)))); b.count('縁帯の石', len(u))
def curb(b, rg):
    """縁石と基壇：上は丸い縁石、外側は腰の石積みで地面まで降りる。欠けて落ちた石もある"""
    W, H = .27, .15; nA = [b.part(f'縁A{i}', G(block(.90, W, H + .05, 500 + i, .0085, .032, flute=.007 if i % 2 else 0), name=f's1_cuA{i}')) for i in range(5)]; nB = [b.part(f'縁B{i}', G(block(.90, W, H + .05, 510 + i, .035, .030, flute=.007 if i % 2 else 0), name=f's1_cuB{i}')) for i in range(4)]; nC = [b.part('縁C0', G(block(.90, W, H + .05, 520, .10, .03), name='s1_cuC0'))]
    pA = [b.part(f'腰A{i}', G(block(1.2, .26, .62, 530 + i, .016, .022, base=(.92, .016, 60)), mat='pearl', name=f's1_plA{i}')) for i in range(4)]; pB = [b.part(f'腰B{i}', G(block(1.2, .26, .62, 540 + i, .07, .022, base=(.92, .016, 60)), mat='pearl', name=f's1_plB{i}')) for i in range(2)]; X0 = HW - W / 2
    for sg in (-1, 1):
        for a, c in ((U0 + .3, UB0), (UB1, US0)):
            for nm, (NA, NB, NC), (lo, hi, L0), x, y in (('縁石', (nA, nB, nC), (.72, 1.1, .90), X0, -.05), ('腰石', (pA, pB, pB), (.95, 1.5, 1.2), HW - .165, -.66)):
                u, L = runs(a, c, rg, lo, hi); P = at(u, sg * x); D = dist(P); n = len(u); M = tilt(Ms(u, sg * x + rg.normal(0, .004, n), y + rg.normal(0, .004, n), 0 if sg > 0 else 180, np.stack([1 + 0 * u, 1 + 0 * u, (L - .008) / L0], 1)), rg, .35); T = tint(P, rg, (.62, .16, .02, .06, .10, .04), 0. if y > -.1 else -.03, .75); k = rg.integers(0, 999, n)
                for N_, m in ((NA, D < 14), (NB, (D >= 14) & (D < 60)), (NC, D >= 60)):
                    for i, q in enumerate(N_):
                        w = m & (k % len(N_) == i)
                        if w.any(): b.put(q, M[w], T[w])
                b.count(nm, n)
def retain(b):
    """土留めの石積み：参道が地面より高く持ち上がる所（橋の両たもと）は、腰石の下を地中まで石で埋める。下の段ほど外へ張り出し、所々に控えの石柱を立てる"""
    rg = np.random.default_rng(131); H = .40; Y0 = -.64; pa = [b.part(f'土留め{i}', G(block(1.0, .40, H + .02, 560 + i, .030, .024, base=[(.90, .024, 60), (.885, .034, 28), (.89, .026, 330)][i % 3]), mat='pearl', name=f's1_rw{i}')) for i in range(6)]; n = 0
    def low(u, x): return np.min([ground(*at(u + d, x + e)[:, [0, 2]].T) for d in (-.55, 0, .55) for e in (0, .35)], 0)
    for sg in (-1, 1):
        for a, c in ((30., UB0 + .25), (UB1 - .25, US0 + .3)):
            for k in range(8):
                u, L = runs(a + .37 * (k % 2), c, rg, .75, 1.25); xx = HW - .17 + .035 * (k + 1); top = at(u, sg * xx)[:, 1] + Y0 - H * k; w = top > low(u, sg * xx) - .22; u, L = u[w], L[w]
                if not len(u): break
                M = tilt(Ms(u, sg * (xx + rg.normal(0, .008, len(u))), Y0 - H * (k + 1), 0 if sg > 0 else 180, np.stack([1 + 0 * u, 1 + 0 * u, (L - .012) / 1.0], 1)), rg, .5); q = rg.integers(0, 6, len(u)); T = tint(at(u, sg * xx), rg, (.55, .2, .04, .08, .10, .03), .01, .8)
                for i in range(6): (q == i).any() and b.put(pa[i], M[q == i], T[q == i])
                n += len(u)
            for u0 in np.arange(a + 1.2, c, 2.7):                                             # 控え：天端は腰石の下、根は地中
                for k in range(8):
                    u1 = np.array([u0]); xx = HW + .07 + .05 * k; top = at(u1, sg * xx)[:, 1] + Y0 + .16 - H * k
                    if top[0] < low(u1, sg * xx)[0] - .22 or at(u0, sg * HW)[1] + Y0 < low(u1, sg * HW)[0] + .10: break
                    b.put(pa[(k + int(u0)) % 6], Ms(u1, sg * xx, Y0 + .16 - H * (k + 1), 0 if sg > 0 else 180, np.array([[1 + .10 * k, 1, .52 + .05 * k]])), tint(at(u1, sg * xx), rg, (.2, .5, .04, .16, .05, .05), 0, 1.)); n += 1
    b.count('土留めの石', n)
def gold(b, rg):
    """金の象嵌：二筋の蔓が編まれて奥へ流れる。遠くほど幅を足して細り切らないようにする。編み目の目に真珠母の雫"""
    g = Geo(); u = np.arange(-24, US0, .05); u = np.concatenate([np.arange(U0 + .4, -24, .2), u]); d = np.maximum(dist(at(u)), 5); w = np.maximum(.0085, d * PX * .55); amp = .335; Lw = 4.6
    ph = lambda u: np.pi * (np.abs(u) - RM) / Lw; prof = np.array([[-1, -.03], [1, -.03], [1, .0018], [.45, .0048], [-.45, .0048], [-1, .0018]])
    for sg in (-1, 1):
        for a, c in ((U0 + .4, -RM), (RM, US0)):
            q = u[(u >= a) & (u <= c)]; q = np.unique(np.r_[a, q, c]); ww = np.maximum(.0125, np.maximum(dist(at(q)), 5) * PX * .95); x = sg * amp * np.sin(ph(q)) * (1 + .10 * np.sin(q * 1.9)); g.add(sweep(at(q, x), prof, scale=np.stack([ww, 1 + 0 * ww], 1)), 's1_inlay')
        q = np.unique(np.r_[U0 + .4, u, US0]); q = q[q <= US0]; ww = np.maximum(.0095, np.maximum(dist(at(q)), 5) * PX * .5); g.add(sweep(at(q, sg * (FW + .0125)), prof, scale=np.stack([ww, 1 + 0 * ww], 1)), 's1_inlay')
    n = np.arange(0, int((US0 - RM) / Lw)); c = np.r_[RM + (n + .5) * Lw, -(RM + (np.arange(0, int((-U0 - 1 - RM) / Lw)) + .5) * Lw)]
    b.obj(g.save('s1_gold')); f = lambda X: .078 * (1 - np.abs(X[:, 1] / .20) ** 1.6) - np.abs(X[:, 0])                       # 雫の石
    b.part('雫', G(stone(f, (-.09, .09, -.2, .2), relief=lambda X: fan(X, (0, .2), 24, .004), res=.006, edge_=.003, b=.012, H=.02, seed=601, sand=.2), mat='nacre', name='s1_drop')); a = np.linspace(-.985, .985, 40); r = lambda k: np.r_[np.c_[(.078 * (1 - np.abs(a) ** 1.6) + k), a * (.20 + k)], np.c_[-(.078 * (1 - np.abs(a) ** 1.6) + k), a * (.20 + k)][::-1]]
    q = r(.004); e = sweep(np.c_[q[:, 0], 0 * q[:, 0], q[:, 1]], np.array([[-.005, -.02], [.005, -.02], [.004, .006], [-.004, .006]]), closed=True); b.part('雫の枠', Geo().add(e, 's1_inlay').save('s1_dropg')); M = Ms(c, 0, .0045); b.put('雫', M, lch(.86, .06, np.resize([205., 300, 20, 170], len(c)))); b.put('雫の枠', M)
def drift(P, u, x):
    """敷石の上に積もった砂の厚み(m)。縁石の内隅・親柱の陰に溜まり、流れの舌が中へ伸びる。姫の足元は薄い"""
    n1 = fbm(P * [1, 0, 1], .55, 4, 71); n2 = fbm(P * [1, 0, 1], 2.3, 3, 72); e = ss(1.05, 2.05, np.abs(x)); e2 = ss(1.62, 2.06, np.abs(x)); h = .030 * e2 * ss(.08, .45, n1 + .5 * n2 + .08) + .018 * ss(.30, .50, n1 + .25 * n2 + .10 * e) * ss(2.0, 4.0, np.hypot(u, x)); rp = np.sin((x * .7 + u * 1.0) * 2 * np.pi / .085 + 5 * n1 + 2 * n2); return h * (1 + .22 * rp * ss(.017, .034, h)) + .002 * n2
def bed(b, rg):
    """目地の床と、その上へ溢れた薄い砂。一枚の網：砂が石より高い所だけが顔を出す"""
    for nm, us, nx in (('near', np.arange(-9, 9.01, .0235), 175), ('mid1', np.arange(-24, -8.99, .10), 60), ('mid2', np.arange(9, 30.05, .06), 90), ('far0', np.linspace(U0 + .2, -24, 160), 30), ('far', np.arange(30, US0, .16), 44)):
        x = np.linspace(-2.05, 2.05, nx); U, X = np.meshgrid(us, x, indexing='ij'); P = at(U.ravel(), X.ravel()); h = drift(P, U.ravel(), X.ravel()); y = -.013 + h - .010 * (1 - ss(1.4, 2.4, np.hypot(U, X).ravel())); N = frame(U.ravel())[2]; P = P + N * y[:, None]; b.obj(mesh_(f's1_bed_{nm}', P, tri_grid(len(us), nx)[:, ::-1], tone(P, (.83, .038, 54), .03, .006, 6, 1.7, 5, 4)))
    b.count('砂の舌', 1)
def mesh_(name, P, I, C, mat='sand', A=None):
    I = np.asarray(I); mesh(name, P, I, C=C, A=A); return dict(file=name, mat=mat)
# ---- 親柱の位置（規則：4.4〜5.6m の不揃い。姫の前後は低い飾りだけ）
_r = np.random.default_rng(77)
def _posts():
    a = [4.3]
    while a[-1] < UB0 - 3: a.append(a[-1] + _r.uniform(4.4, 5.6))
    c = [-4.1]
    while c[-1] > U0 + 5: c.append(c[-1] - _r.uniform(4.4, 5.6))
    return np.array(sorted(a[:-1] + [UB0 - .4] + c))
POSTS = _posts()

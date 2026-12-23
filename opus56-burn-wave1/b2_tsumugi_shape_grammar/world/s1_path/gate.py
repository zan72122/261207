"""参道の始まり：円い広場と帆立の門。広場は石積みの鼓の上に載り、両脇から抱く二筋の曲がり階段が海底へ降りる。姫と全景の画には影も形も届かない（影は z 52 より手前に落ちる）。"""
from props import *
from floor import block, G, RS, tint, curb
HI = 5.0; RO = 5.62                                                                        # 路の端から広場の中心まで、鼓の半径
_, _R, _, _B = frame(U0); DW = norm(_B[0] * [1, 0, 1]); RT = np.array([DW[2], 0, -DW[0]]); CC0 = at(U0) + DW * (HI - .2)      # 外（海）の向き・右・中心
UPY = np.array([0, 1., 0])
def pol(a, r, y=0.0):
    """外の向きから測った角 a（度、右回り）と半径 → 世界"""
    a, r, y = np.broadcast_arrays(np.radians(np.asarray(a, float)), np.asarray(r, float), np.asarray(y, float)); return CC0 + DW * (np.cos(a) * r)[..., None] + RT * (np.sin(a) * r)[..., None] + UPY * y[..., None]
def rad(a): a = np.radians(np.asarray(a, float)); return DW * np.cos(a)[..., None] + RT * np.sin(a)[..., None]
def fr(a, r, y, s=(1, 1, 1), turn=False):
    """半径方向を +x、上を +y、接線を +z に取る 3x4。turn=True なら +z を外へ向ける"""
    a = np.atleast_1d(np.asarray(a, float)); o = rad(a); up = np.broadcast_to(UPY, o.shape); t = np.cross(o, up); s = np.broadcast_to(np.asarray(s, float), o.shape); X, Z = (o, t) if not turn else (np.cross(up, o), o); return np.concatenate([np.stack([X * s[:, :1], up * s[:, 1:2], Z * s[:, 2:]], -1), pol(a, r, y)[:, :, None]], -1)
def gy_(p): return ground(p[..., 0].ravel(), p[..., 2].ravel()).reshape(p.shape[:-1])
def pier(q=1.0):
    """門の足（原点が床、内側が -x）：台石→帆立の輪の鼓→ねじれ溝の胴→帆立の柱頭"""
    g = Geo(); n = int(72 * q); g.add(box(1.72, .26, 1.72, .045), 'pearl', IV); g.add(box(1.50, .16, 1.50, .035), 'pearl', (.90, .036, 25), M=TRS([0, .26, 0]))
    g.add(*lathe_g([(.70, .42), (.70, .48), (.62, .53), (.64, .60), (.57, .66), (.55, .72), (.55, 1.20), (.60, 1.26), (.70, 1.31), (.71, 1.38), (.66, 1.43), (.52, 1.46), (.54, 1.53), (.47, 1.59), (.42, 1.62)], n, 90, seed=3))
    for y, r in ((.655, .575), (1.245, .605), (1.445, .53)): g.add(lathe([(r - .02, y - .022), (r + .018, y), (r - .02, y + .022)], n), 's1_gold')
    for i in range(8): a = i * 45 + 22.5; g.join(valve(.42, CC['cream'][0], CC['rose'][1], 11, i), np.c_[rot([0, 1, 0], a) * .37, rot([0, 1, 0], a) @ np.array([0, .77, .53])])
    tw = lambda th, k: 1 - .11 * np.abs(np.sin(5 * th + 7.5 * k)) ** .7 * ss(.03, .08, k) * ss(.97, .92, k); P, I = lathe([(.42, 1.60), (.41, 1.75), (.40, 3.1), (.355, 4.55), (.35, 4.72)], n, sub=130, mod=tw); w = .5 + .5 * np.sin(5 * np.arctan2(P[:, 0], P[:, 2]) * 2 + 15 * (P[:, 1] - 1.6) / 3.1); C = tone(P, (.915, .030, 40), .015, .006, 6, 1.4, 4) * (1 - .35 * w[:, None]) + lch(.86, .062, 12) * .35 * w[:, None]; g.add((P, I), 'pearl', C)
    for y, r in ((1.66, .43), (4.70, .37)): g.add(lathe([(r - .02, y - .04), (r + .03, y), (r - .02, y + .04)], n), 's1_gold')
    g.add(*lathe_g([(.35, 4.70), (.37, 4.86), (.46, 5.08), (.60, 5.24), (.62, 5.30), (.0, 5.31)], n, 40, seed=6))
    for i in range(8): a = i * 45; g.join(valve(.42, CC['cream'][0], CC['peach'][1], 9, 20 + i), np.c_[rot([0, 1, 0], a) @ rot([1, 0, 0], 26) * .46, rot([0, 1, 0], a) @ np.array([0, 4.80, .355])])
    g.add(box(1.36, .16, 1.36, .035), 'pearl', IV, M=TRS([0, 5.30, 0])); g.add(box(1.52, .10, 1.52, .035), 'pearl', (.90, .036, 25), M=TRS([0, 5.46, 0])); g.add(sweep(np.array([[-.70, 5.46, -.70], [.70, 5.46, -.70], [.70, 5.46, .70], [-.70, 5.46, .70]]), circle(.022, 8), closed=True), 's1_gold'); return g
def arch(W=3.45, Y=5.56):
    """門の弧（門の中心が原点、+z が海の側）：太い弧に珊瑚色の縁、外周に帆立の並び、頂に真珠を抱く大帆立の対"""
    g = Geo(); t = np.linspace(-np.pi / 2, np.pi / 2, 150); O = lambda r: np.stack([np.sin(t) * r, Y + np.cos(t) * r, 0 * t], 1); up = (0, 0, 1); pr = np.array([[-.30, -.26], [-.24, -.33], [.24, -.33], [.30, -.26], [.30, .26], [.24, .33], [-.24, .33], [-.30, .26]])
    P, I = sweep(O(W), pr, up=up); w = ss(.3, .7, .5 + .5 * np.sin(np.arctan2(P[:, 0], P[:, 1] - Y) * 21)); g.add((P, I), 'pearl', tone(P, IV, .015, .006, 6, 1.2, 2) * (1 - .55 * w[:, None]) + lch(.875, .052, 15) * .55 * w[:, None])
    for z in (-.33, .33): g.add(tube(O(W + .26) + [0, 0, z], .085, 16), 'pearl', (.80, .105, 22)); g.add(tube(O(W - .25) + [0, 0, z], .060, 14), 's1_gold'); a = np.linspace(-1.50, 1.50, 58); g.add((lambda L: (np.concatenate([p for p, _ in L]), np.concatenate([i + 171 * 0 + sum(len(q[0]) for q in L[:j]) for j, (_, i) in enumerate(L)])))([ellip((np.sin(b) * W, Y + np.cos(b) * W, z * 1.06), .060, 14, 9) for b in a]), 'pearl_s', (.94, .035, 60))
    SC = []
    for i, b in enumerate(np.linspace(-78, 78, 13)):                                         # 外周の帆立：要を弧に付け、外へ開く。両面
        if abs(b) < 14: continue
        s = .62 + .12 * (i % 2 == 0); R = rot([0, 0, 1], -b); p = R @ np.array([0, W + .24, 0]) + [0, Y, 0]
        for k in (1, -1): SC.append((i % 3, np.c_[R @ rot([0, 1, 0], 0 if k > 0 else 180) * s, p + R @ np.array([0, 0, .05 * k])]))
    c = np.array([0, Y + W + .16, 0])
    for k in (1, -1): g.join(valve(1.0, CC['cream'][0], CC['coral'][1], 17, 3, dome=.34), np.c_[rot([0, 1, 0], 0 if k > 0 else 180) @ rot([1, 0, 0], 10) * 1.75, c + [0, -.05, .10 * k]]); g.add(ellip(c + [0, .30, .52 * k], .36, 64, 42), 'pearl_s', (.95, .035, 20)); g.add(lathe([(.24, -.16), (.35, -.04), (.375, .0), (.35, .03), (.22, -.10)], 48), 's1_gold', M=TRS(c + [0, .08, .52 * k])); g.add(tube(np.array([c + [0, -.12, .20 * k], c + [0, -.10, .42 * k], c + [0, .02, .52 * k]]), .07, 12), 's1_gold')
    # 弧の下：真珠の懸垂と、金の環に吊った灯り
    L = np.array([0, Y + W - 1.45, 0]); g.add(tube(np.array([L + [0, .30, 0], [0, Y + W - .28, 0]]), .022, 10), 's1_gold'); g.add(ellip(L, .27, 56, 36), 'lamp', (.93, .06, 70)); a = np.linspace(0, 2 * np.pi, 41)[:-1]
    for h in range(3): R = rot([0, 1, 0], 60 * h); g.add(sweep(L + np.stack([.335 * np.sin(a), .335 * np.cos(a), 0 * a], 1) @ R.T, circle(.016, 8), closed=True, up=tuple(R[:, 2])), 's1_gold')
    X, r = [], []
    for sg in (-1, 1):
        for a0, a1, sag in (((W - .28) * sg, 0, .55), (0, 0, 0)):
            if a0 == 0: continue
            q, rr = swag(np.array([a0 * .93, Y + W * .36, 0]), L + [.30 * sg, .10, 0], sag, .050, .105); X.append(q); r.append(rr); q, rr = swag(np.array([a0 * .72, Y + W * .66, 0]), L + [.10 * sg, .32, 0], .30, .040, .085); X.append(q); r.append(rr)
    return g, np.concatenate(X), np.concatenate(r), SC
def go(b):
    rg = np.random.default_rng(6061); g = Geo(); n = 0
    # ---- 鼓の石積み：参道の土留めと同じ切り石を輪に積む
    if b.has('土留め0'):
        N = int(2 * np.pi * RO / .98); H = .40
        for k in range(14):
            r = RO - .20 + .030 * k; a = (np.arange(N) + .5 * (k % 2) + rg.normal(0, .03, N)) * 360 / N; w = -.16 - H * k > gy_(pol(a, r + .3)) - .25; a = a[w]
            if not len(a): break
            M = fr(a, r + rg.normal(0, .008, len(a)), -.16 - H * (k + 1), np.stack([1 + 0 * a, 1 + 0 * a, 0 * a + 2 * np.pi * r / N / 1.0 * .99], 1)); q = rg.integers(0, 6, len(a)); T = tint(pol(a, r), rg, (.50, .24, .05, .10, .08, .03), .01, .9)
            for i in range(6): (q == i).any() and b.put(f'土留め{i}', M[q == i], T[q == i])
            n += len(a)
    P, I = lathe([(RO - .20, .0), (RO - .16, -3.), (RO - .06, -6.)], 120); g.add((P + CC0, I if (normals(P, I) * P * [1, 0, 1]).sum() > 0 else I[:, ::-1]), 'sand', (.80, .045, 45))      # 目地の奥
    # ---- 床：砂の目地・円花・大きなうろこ・縁の輪石
    a = np.linspace(0, 360, 181); Rr = np.linspace(0, RO - .1, 30); A, Q = np.meshgrid(a, Rr, indexing='ij'); P = pol(A, Q, -.020).reshape(-1, 3); P[:, 1] += .010 * fbm(P * [1, 0, 1], 1.1, 3, 4) - .012 * (P @ DW < (at(U0 + .25) @ DW)); I = tri_grid(181, 30); I = I if normals(P, I)[:, 1].mean() > 0 else I[:, ::-1]; g.add((P, I), 'sand', tone(P, (.845, .042, 50), .02, .008, 6, 1.2, 7))
    from stairs import rosette
    rm = 2.55; rosette(b, CC0 + [0, .002, 0], rm / 1.775, rg); S = 1.9; r = RS * S; F = []
    for j in range(-20, 20):
        for m in range(-12, 13):
            x, z = 2 * r * m + (r if j % 2 else 0), j * r; q = np.hypot(x, z)
            if rm + r * .62 < q < RO - .78: F.append((x, z))
    F = np.array(F); p = CC0 + RT * F[:, :1] + DW * F[:, 1:] + UPY * rg.uniform(-.002, .003, (len(F), 1)); T = tint(p, rg, (.42, .22, .12, .14, .06, .05)); k = rg.integers(0, 8, len(F)); M = np.concatenate([np.tile(np.stack([RT * S, UPY, DW * S], -1), (len(F), 1, 1)), p[:, :, None]], -1)
    for m in range(8): b.has(f'鱗B{m}') and (k == m).any() and b.put(f'鱗B{m}', M[k == m], T[k == m])
    for rr, L_ in ((RO - .42, .50), (rm + .02, .50)):                                        # 輪石：外周と円花の縁
        N = int(2 * np.pi * rr / L_); a = np.arange(N) * 360 / N; M = fr(a, rr, .001, np.stack([1 + 0 * a, 1 + 0 * a, 0 * a + 2 * np.pi * rr / N / .50 * .985], 1)); T = tint(pol(a, rr), rg, (.06, .34, .14, .34, .04, .08), -.05, 1.2); k = rg.integers(0, 3, N)
        for i in range(3): b.has(f'帯B{i}') and b.put(f'帯B{i}', M[k == i], T[k == i])
        a = np.linspace(0, 360, 145)[:-1]
        for d in (-.135, .135): g.add(sweep(pol(a, rr + d, .001), np.array([[-.022, -.03], [.022, -.03], [.018, .010], [-.018, .010]]), closed=True), 's1_inlay')
    # ---- 鼓の縁：蛇腹と金の輪、下に帆立の持送り
    a = np.linspace(0, 360, 181)[:-1]; g.add(sweep(pol(a, RO, 0.), np.array([[-.34, -.20], [.02, -.20], [.05, -.13], [.16, -.10], [.20, -.04], [.18, .015], [.12, .03], [-.34, .03]]), closed=True), 'pearl', IV); g.add(sweep(pol(a, RO + .045, -.155), circle(.024, 8), closed=True), 's1_gold')
    if b.has('持送り'): a = np.arange(-160, 161, 10.); a = a[(np.abs(a) > 24)]; b.put('持送り', fr(a, RO + .02, -.86, (.62, .62, .62), True)); b.put('持送り', fr([0.], RO + .06, -3.55, (2.1, 2.1, 2.1), True)); P, I = ellip(pol(0., RO + 1.02, -2.95), .46, 72, 46); g.add((P, I), 'pearl_s', (.95, .035, 340))      # 正面の壁：大きな帆立と真珠の壁泉
    # ---- 欄干：海の側の半円と、門の両脇
    cop = np.array([[-.17, -.05], [-.10, -.07], [.10, -.07], [.17, -.05], [.19, .02], [.15, .09], [.06, .12], [-.06, .12], [-.15, .09], [-.19, .02]]); rp = RO - .10; BM, PO = [], []
    for a0, a1 in ((-101, 101), (128, 149), (-149, -128)):
        a = np.linspace(a0, a1, max(8, int((a1 - a0) / 1.6))); g.add(sweep(pol(a, rp, .03), np.array([[-.15, -.03], [.15, -.03], [.15, .09], [.11, .13], [-.11, .13], [-.15, .09]])), 'pearl', (.90, .036, 25)); g.add(sweep(pol(a, rp, .82), cop), 'pearl', IV); m = int(np.radians(a1 - a0) * rp / .27); BM.append(np.linspace(a0, a1, m + 2)[1:-1]); PO += [a0, a1]
    PO += [-50.5, 0., 50.5]
    if b.has('手すり子'): q = np.concatenate(BM); b.put('手すり子', fr(q, rp, .13, (1, 1, 1))); b.count('広場の手すり子', len(q))
    for i, a in enumerate(PO): g.add(box(.42, 1.02, .42, .03), 'pearl', IV, M=fr(a, rp, .02)[0]); g.add(box(.52, .08, .52, .025), 'pearl', (.90, .036, 25), M=fr(a, rp, 1.04)[0]); P, I = ellip(pol(a, rp, 1.12 + .19), .20, 44, 28); g.add((P, I), 'pearl_s', (.95, .035, (20, 200, 320)[i % 3])); g.add(lathe([(.12, 0), (.17, .03), (.12, .07)], 32), 's1_gold', M=TRS(pol(a, rp, 1.11)))
    # ---- 二筋の曲がり階段：横の踊り場から、海の側の正面へ抱くように降りる
    r0, r1 = RO + .12, RO + 2.12; rc = (r0 + r1) / 2; da = 3.75; dh = .20; a_top = 103.; tr = [b.part(f'広場の段{i}', G(block(.60, 2.0, .16, 640 + i, .030, .026, base=((.915, .030, 60), (.90, .040, 25))[i % 2]), mat='pearl', name=f's1_gst{i}')) for i in range(4)]
    for sg in (-1, 1):
        L = [(a_top + 6 + 7.5 * i, 7.8, 0.) for i in range(3)]; k = 0
        while k < 40:
            a = a_top - (k + .5) * da; y = -dh * (k + 1)
            if y < gy_(pol(sg * a, rc)) - .02: break
            L.append((a, da, y)); k += 1
        for i, (a, w, y) in enumerate(L):
            lo = float(min(gy_(pol(sg * a, r)) for r in (r0, rc, r1))) - .45; ln = np.radians(w) * r1 + .05; b.put(tr[(i * 3 + (sg > 0)) % 4], fr(sg * a, rc, y - .16, (1.02, 1, ln / .60))); g.add(box(1.94, y - .12 - lo, ln - .05, .02), 'pearl', (.895, .034, 40 if i % 2 else 25), M=fr(sg * a, rc, lo)[0]); g.add(box(.26, y + .36 - lo, np.radians(w) * (r1 + .2) + .02, .02), 'pearl', (.885, .038, 52), M=fr(sg * a, r1 + .12, lo)[0])
        e = a_top - k * da; q = np.r_[np.linspace(a_top + 24.5, a_top + 1, 14), np.linspace(a_top - 1, e, 50)]; y = np.where(q > a_top, 0, -dh * (a_top - q) / da - .06); g.add(sweep(pol(sg * q, r1 + .12, y + .40), cop), 'pearl', IV); g.add(sweep(pol(sg * q, r1 + .12, y + .335), np.array([[-.150, -.018], [.150, -.018], [.150, .018], [-.150, .018]])), 's1_gold'); b.count('広場の階段の段', len(L))
        for q_, y_ in ((e - 1.5, float(gy_(pol(sg * e, r1 + .12)))), (a_top + 25.5, 0.)): lo = float(gy_(pol(sg * q_, r1 + .12))) - .5; g.add(box(.50, y_ + .80 - lo, .50, .04), 'pearl', IV, M=fr(sg * q_, r1 + .12, lo)[0]); P, I = ellip(pol(sg * q_, r1 + .12, y_ + 1.06), .27, 52, 34); g.add((P, I), 'pearl_s', (.95, .035, 20 if y_ < 0 else 200)); g.add(lathe([(.16, 0), (.23, .04), (.16, .09)], 36), 's1_gold', M=TRS(pol(sg * q_, r1 + .12, y_ + .79)))
        lo = float(gy_(pol(sg * (a_top + 25.5), rc))) - .5; g.add(box(2.1, .40 - lo, .26, .03), 'pearl', (.885, .038, 52), M=fr(sg * (a_top + 25.3), rc, lo)[0])                      # 踊り場の袖壁
    # ---- 門
    ug = U0 + 2.7; Fm = lambda x, y=0.: (lambda R, B: np.c_[np.stack([R, UPY, B], 1), at(ug) + R * x + UPY * y])(-np.cross(norm(frame(ug)[3][0] * [1, 0, 1]), UPY) * -1, norm(frame(ug)[3][0] * [1, 0, 1])); b.part('門の足', pier().save('s1_gpier', deg=40)); [b.part(f'門の帆立{i}', valve(.55, CC['cream'][0], CC[c][1], 13, i).save(f's1_gval{i}', smooth=True)) for i, c in enumerate(('rose', 'aqua', 'lilac'))]
    for sg in (-1, 1): c = Fm(sg * 3.45)[:, 3]; lo = min(float(ground(c[0] + dx, c[2] + dz)) for dx in (-.9, .9) for dz in (-.9, .9)) - .6; g.add(box(1.95, .10 - lo, 1.95, .04), 'pearl', (.885, .034, 50), M=Fm(sg * 3.45, lo)); b.put('門の足', Fm(sg * 3.45, .08))
    A, X, r, SC = arch(); M = Fm(0., .08); [b.put(f'門の帆立{i}', mul(M, m)) for i, m in SC]; g.join(A, M); X = X @ M[:, :3].T + M[:, 3]; b.obj(dict(file=spheres('s1_gpearl', X, r, C=lch(np.full(len(X), .94), .032, np.resize([20., 60, 330, 200], len(X)))), mat='pearl_s'))
    for sg in (-1, 1):                                                                       # 門の外に低い巻き貝の塔柱
        if b.has('塔柱0'): c = Fm(sg * 5.35)[:, 3]; lo = min(float(ground(c[0] + dx, c[2] + dz)) for dx in (-.7, .7) for dz in (-.7, .7)); g.add(box(1.5, 1.0, 1.5, .05), 'pearl', (.885, .034, 50), M=Fm(sg * 5.35, lo - .7)); T_ = Fm(sg * 5.35, lo + .28); T_[:, :3] *= .62; b.put(f'塔柱{0 if sg < 0 else 2}', T_[None], lch(1, .012, 20))
    for a in (-66., 66.):
        if b.has('燈柱1B'): b.put('燈柱1B', TRS(pol(a, RO - .95, .0), float(np.degrees(np.arctan2(*rad(a)[[0, 2]]))) + 180, .80), lch(1, .015, 20))
    b.obj(g.save('s1_gate', deg=40)); b.count('参道の始まりの門と広場', 1); b.count('広場の石', n + len(F))

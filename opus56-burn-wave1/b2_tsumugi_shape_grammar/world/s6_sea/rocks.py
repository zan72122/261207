"""6b 岩と礁の部品：浸食された岩柱・天然橋・段丘の礁・転石。層理（硬い層が張り出す）と割れ目を頂点で彫り、上面に砂と藻と珊瑚。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.s6_sea.common import *
from world.s6_sea.plants import mixc, balls
def ledge(u, sd): f = u % 1; return ss(0, .20, f) * ss(1.0, .84, f) * (.45 + .55 * (.5 + .5 * np.sin(np.floor(u) * 12.9898 + sd)))
def carve(P, I, sd, amp=1.0, T=1.7):
    """層理・割れ目・風化で面を彫り、色を塗る。戻り値 (P, I, 色, 上面の度合い)"""
    N = normals(P, I).astype(float); f = lambda k, o, s, r=False: fbm(P, k, o, s + sd, r).astype(float); y = P[:, 1] + .55 * f(1 / 7., 3, 1) + .06 * P[:, 0]; st = .60 * ledge(y / T, sd) + .28 * ledge(y / (T * .31), sd + 2) + .12 * ledge(y / (T * .11), sd + 4); ck = cell(P * [1, .38, 1], .55 / amp, 5 + sd); cr = ss(.11, .0, ck[:, 1] - ck[:, 0]); ck2 = cell(P * [1, .5, 1], 2.3 / amp, 6 + sd); cr2 = ss(.10, .0, ck2[:, 1] - ck2[:, 0]); side = np.hypot(N[:, 0], N[:, 2]); H = norm(N * [1, .25, 1]); d = amp * ((st - .45) * .62 * side + .50 * f(1 / 3.2, 4, 7) + .11 * f(1 / .7, 4, 8) - .34 * cr * side - .07 * cr2); Q = P + H * d[:, None]
    M = normals(Q, I).astype(float); top = ss(.45, .80, M[:, 1]); a, b, c = f(1 / 5., 3, 11), f(1 / 16., 3, 12), f(1 / .8, 3, 13); n = len(P); v = lambda L, C, h: lch(np.clip(L, .2, .95), np.maximum(C, .014), h); C = v(.735 + .12 * (st - .5) + .06 * c + .04 * a, .042 + .012 * a, 318 + 60 * b + 26 * np.sin(y / T * 1.9)); C = mixc(C, v(.86 + .03 * c, .050, 34 + 36 * a), .70 * ss(.48, .85, st) * side); C = mixc(C, v(.52, .055, 300 + 0 * a), .55 * np.maximum(cr * side, .5 * cr2)); C = mixc(C, v(.76 + .06 * c, .065 + .02 * a, 170 + 50 * a), .60 * ss(.0, .30, f(1 / 2.4, 4, 14) + .30 * M[:, 1])); C = mixc(C, v(.80 + .05 * c, .085, 8 + 40 * b), .55 * ss(.16, .34, f(1 / 1.3, 4, 15)) * ss(-.3, .4, M[:, 1])); C = mixc(C, v(.90 + .02 * c, .045, 52 + 0 * a), .85 * top * ss(-.12, .18, c + .5 * a)); C = C * (.80 + .20 * ss(-.7, .3, M[:, 1]))[:, None]; return Q, I, C, top
def stack(sd, H=14., R=3.6, waist=.55, lean=.08, nu=176, nv=196):
    """岩柱：足元が削れて細く、頂に硬い層の笠を載せる"""
    rg = np.random.default_rng(sd); v = np.linspace(0, 1, nv); r = R * np.interp(v, [0, .08, .28, .48, .62, .72, .82, .93, 1], [1.45, 1.15, waist + .18, waist, waist + .10, .80, 1.10, .98, .02]) ; r = gaussian_filter(r, nv / 60, mode='nearest'); r[-1] = .01; yy = H * np.interp(v, [0, .9, 1], [-.08, .985, 1.0])
    a = np.arange(nu) * 2 * np.pi / nu; A, V = np.meshgrid(a, np.arange(nv), indexing='ij'); q = np.stack([np.sin(A) * 1.3, V / nv * 4, np.cos(A) * 1.3], -1).reshape(-1, 3); k = (1 + .55 * fbm(q, 1.0, 3, sd)).reshape(A.shape); X = np.stack([np.sin(A) * r[V] * k + lean * H * (V / nv) ** 1.6, yy[V], np.cos(A) * r[V] * k * .86], -1).reshape(-1, 3); return carve(X, tri_grid(nu, nv, True)[:, ::-1], sd, .9, H / 8)
def arch_rock(sd, W=15., H=11., nu=310, nv=128):
    """天然橋：太さの違う両脚と、薄くなった梁"""
    t = np.linspace(0, 1, nu); th = np.pi * t; X = np.stack([-np.cos(th) * W / 2 * (1 + .10 * np.sin(th)), np.sin(th) ** .72 * H - 1.2 * np.cos(th * 2) - .2, 1.1 * np.sin(th * 1.6 + sd)], 1); X[:, 1] = np.where(t < .04, X[:, 1] - (0.04 - t) * 40, np.where(t > .96, X[:, 1] - (t - .96) * 40, X[:, 1])); R = np.interp(t, [0, .10, .30, .50, .66, .88, 1], [3.4, 2.7, 1.8, 1.25, 1.55, 2.2, 2.9]); P, I = sweep(X, circle(1.0, nv), up=(0, 0, 1), scale=np.stack([R, R * .9], 1)); m = fbm(P, 1 / 3.6, 3, sd).astype(float); N = normals(P, I).astype(float); return carve(P + N * (m * 1.1)[:, None], I, sd, .85, 1.5)
def terrace(sd, R=9., H=3.6, steps=4, nu=224, nv=150):
    """段丘状の礁：水平の硬い層が棚になり、棚に珊瑚と砂がたまる"""
    a = np.arange(nu) * 2 * np.pi / nu; v = np.linspace(0, 1, nv); A, V = np.meshgrid(a, v, indexing='ij'); q = np.stack([np.sin(A) * 1.6, 0 * A, np.cos(A) * 1.6], -1).reshape(-1, 3); k = (1 + .85 * fbm(q, 1.0, 4, sd)).reshape(A.shape); u = V * steps; f = u % 1; yy = H * ((np.floor(u) + ss(.0, .30, f)) / steps) ** .9 - .7 * (1 - ss(0, .08, V)); rr = R * (1 - (np.floor(u) + ss(.30, 1.0, f)) / steps * .92); rr = rr + .16 * R / steps * np.sin(np.pi * np.clip(f / .30, 0, 1)) ; X = np.stack([np.sin(A) * rr * k, np.where(V > .999, H, yy), np.cos(A) * rr * k * .72], -1).reshape(-1, 3); return carve(X, tri_grid(nu, nv, True)[:, ::-1], sd, .42, .9)
def boulder(sd, R=1.0, nu=120, nv=70):
    U = np.arange(nu) / nu; V = np.linspace(0, 1, nv); U, V = np.meshgrid(U, V, indexing='ij'); D = np.stack([np.sin(np.pi * V) * np.sin(2 * np.pi * U), np.cos(np.pi * V), np.sin(np.pi * V) * np.cos(2 * np.pi * U)], -1).reshape(-1, 3); c = cell(D * 1.0, .95, sd); k = 1 + .55 * fbm(D, 1.1, 3, sd).astype(float) - .30 * ss(.5, .0, c[:, 1] - c[:, 0]) * 0 - .22 * c[:, 0]; P = D * [1.15, .72, .95] * (k * R)[:, None]; return carve(P, tri_grid(nu, nv, True), sd, .16 * R, .5 * R)
def coral_parts(b):
    """礁に載せる小さな珊瑚（岩の上に密に撒くので軽く、輪郭で見せる）"""
    pass
    for i, (c0, c1, sp, L, n) in enumerate((((.74, .150, 20), (.93, .05, 40), (22, 44), .20, (2, 3)), ((.72, .125, 340), (.93, .045, 340), (16, 34), .24, (2, 3)), ((.80, .105, 75), (.95, .04, 85), (26, 50), .17, (3, 4)))):
        r_ = np.random.default_rng(80 + i); br = []
        for q in range(4): br += branch(r_, (r_.normal(0, .07), -.03, r_.normal(0, .07)), (r_.normal(0, .45), 1, r_.normal(0, .45)), L, .034, 3, n, sp, (.72, .9), .80, 7, .2, seg=3)
        P, I, K = tubes(br, 6); E = [q[0][-1] for q in br if q[2] >= 3]; g = Geo(); h = np.clip(P[:, 1] / P[:, 1].max(), 0, 1); g.add((P, I), 'coral', mixc(lch(*c0), lch(*c1), h ** 2)); g.add(balls(np.array(E), .021, 6, 5, 1.1), 'coral', c1); b.part(f'枝{i}', g.save(f's6_cor{i}', smooth=True))
    for i, (c0, c1) in enumerate((((.82, .065, 305), (.93, .035, 320)), ((.82, .085, 40), (.94, .04, 60)))):               # 卓珊瑚：縁の波打つ皿が段々に重なる
        r_ = np.random.default_rng(90 + i); g = Geo()
        for q in range(5): R = (.62 - .08 * q) * r_.uniform(.8, 1.1); o = np.array([r_.normal(0, .16), .16 + .15 * q, r_.normal(0, .16)]); f = lambda U, V: (lambda a, r: np.stack([np.sin(a) * r, .05 * R * np.cos(5 * a + q) * (r / R) ** 2 + .10 * (r / R) ** 2 * R - .018 * (1 - (2 * V - 1) ** 2) * np.sign(.5 - V) * -1, np.cos(a) * r], -1))(2 * np.pi * U, R * np.sin(np.pi * np.clip(V, .0, 1)) ** .6 * (1 + .07 * np.sin(7 * 2 * np.pi * U + q) + .03 * np.sin(17 * 2 * np.pi * U))); P, I = surf(f, 64, 16, cu=True); V = np.tile(np.linspace(0, 1, 16), 64); rr = np.hypot(P[:, 0], P[:, 2]) / R; g.add((P + o, I), 'coral', mixc(lch(*c0), lch(*c1), ss(.5, 1.05, rr) * .8 + .2 * (np.abs(np.sin(np.arctan2(P[:, 0], P[:, 2]) * 24)) > .6))); g.add(tube(np.array([[0, -.05, 0], o + [0, .01, 0]]), np.array([.045, .10 * R]), 9), 'coral', tuple(np.array(c0) + [.08, -.02, 0]))
        b.part(f'卓{i}', g.save(f's6_tab{i}', smooth=True))
    for i, (c0, c1) in enumerate((((.72, .10, 145), (.90, .08, 110)), ((.80, .095, 350), (.92, .05, 30)))):              # 脳珊瑚：迷路の畝
        P, I = surf(lambda U, V: np.stack([np.sin(np.pi * .62 * V) * np.sin(2 * np.pi * U), np.cos(np.pi * .62 * V) - .25, np.sin(np.pi * .62 * V) * np.cos(2 * np.pi * U)], -1), 150, 60, cu=True); w = np.sin(fbm(P + .10 * np.stack([fbm(P, 3, 2, 8), fbm(P, 3, 2, 9), fbm(P, 3, 2, 10)], 1), 2.1, 1, 5 + i).astype(float) * 34); N = norm(P + [0, .25, 0]); g = Geo().add((P * .42 + N * (.011 * w)[:, None], I[:, ::-1] if i < 0 else I), 'coral', mixc(lch(*c0), lch(*c1), ss(-.5, .6, w))); b.part(f'脳{i}', g.save(f's6_brain{i}', smooth=True))
    for i, (c0, c1) in enumerate((((.76, .125, 60), (.93, .06, 70)), ((.74, .10, 285), (.92, .05, 310)))):               # 管海綿：背丈の違う筒の群れ、口に淡い縁
        r_ = np.random.default_rng(95 + i); g = Geo()
        for q in range(7): a = r_.uniform(0, 6.28); h = r_.uniform(.35, 1.0); d = np.array([np.sin(a), 0, np.cos(a)]); P, I = lathe([(.075, -.06), (.085, .2 * h), (.10, .7 * h), (.115, h), (.105, h + .018), (.085, h), (.07, h * .75), (.0, h * .70)], 18, sub=26, mod=lambda th, k: 1 + .05 * np.sin(6 * th)); P = P + d * .10 * (1 + q * .14) + d * (np.maximum(P[:, 1:2], 0) ** 1.5) * .28; g.add((P, I), 'soft', mixc(lch(*c0), lch(*c1), ss(.6 * h, h, P[:, 1])))
        b.part(f'管{i}', g.save(f's6_sponge{i}', smooth=True))
    for i, c in enumerate(((.74, .13, 350), (.80, .11, 60))):                                                            # 扇珊瑚：養分点の陣取りで網目に広がる（糸）
        r_ = np.random.default_rng(98 + i); a = r_.uniform(-1.05, 1.05, 700); rr = np.sqrt(r_.uniform(.02, 1, 700)); A = np.stack([np.sin(a) * rr * .8, np.cos(a) * rr * 1.0, .10 * np.sin(2.5 * a) * rr], 1); X, par = colonize(A, [0, -.04, 0], .30, .055, .026, 160, i); R = pipes(X, par, .0052, 2.5, .034); br = chains(X, par, R); threads(f's6_fan{i}', br, lambda q: lch(c[0] + .14 * np.clip(q[:, 1], 0, 1), c[1], c[2])); b.part(f'扇{i}', dict(file=f's6_fan{i}', mat='coral'))
COVER = [('枝0', .75, .20), ('枝1', .85, .18), ('枝2', .7, .14), ('卓0', .95, .10), ('卓1', .9, .10), ('脳0', .8, .07), ('脳1', .7, .07), ('管0', .6, .05), ('管1', .6, .05), ('扇0', .9, .05), ('扇1', .9, .05), ('羽藻0', .8, .04), ('羽藻1', .8, .04), ('あおさ0', .9, .06), ('あおさ1', .9, .06)]
ROCKS = {}
def rock_parts(b):
    """岩の部品と、その上面に生える覆いの表（局所座標）を作る"""
    ROCKS.clear()                                                                         # 種が len(ROCKS) に依るので、同じ計算の中で二度呼ばれても同じ覆いになるように
    b.mat('s6_rock', **dict(MATS['rock'], rough=.72, sheen=[.05, .04, .05])); L = [('岩柱0', stack(3)), ('岩柱1', stack(7, 18., 3.4, .50, .10)), ('岩柱2', stack(12, 10., 4.4, .66, .04)), ('天然橋0', arch_rock(5)), ('天然橋1', arch_rock(9, 10., 8.5, 260, 116)), ('段礁0', terrace(4)), ('段礁1', terrace(8, 7., 2.8, 3, 200, 126)), ('段礁2', terrace(15, 5.2, 4.4, 5, 180, 160)), ('転石0', boulder(2)), ('転石1', boulder(6)), ('転石2', boulder(11))]; rg = np.random.default_rng(70); n = {'岩': 150, '天': 210, '段': 300, '転': 9}
    for nm, (P, I, C, top) in L:
        f = 's6_rk_' + {'岩柱': 'st', '天然橋': 'ar', '段礁': 'te', '転石': 'bo'}[nm[:-1]] + nm[-1]; b.part(nm, Geo().add((P, I), 's6_rock', C).save(f, smooth=True)); y0 = P[:, 1].min(); w = top * (P[:, 1] > (.9 if nm[0] != '転' else -.1)) + .10 * (normals(P, I)[:, 1] > .05) * (P[:, 1] > .9); p, N, _ = on_mesh(P, I, n[nm[0]], 5 + len(ROCKS), w + 1e-9); N = N * np.sign((N * normals(P, I)[I[:, 0]][_]).sum(1, keepdims=True)); keep = np.ones(len(p), bool); r0 = .62 if nm[0] != '転' else .45
        for i in range(1, len(p)): keep[i] = (np.linalg.norm(p[:i][keep[:i]] - p[i], axis=1) > r0 * rg.uniform(.6, 1.6)).all()
        p, N = p[keep], N[keep]; q = rg.choice(len(COVER), len(p), p=np.array([c[2] for c in COVER]) / sum(c[2] for c in COVER)); s = np.array([COVER[k][1] for k in q]) * np.exp(rg.normal(0, .28, len(p))) * (1.25 if nm[0] != '転' else .5); ROCKS[nm] = (TRSn(p - N * .04, rg.uniform(0, 360, len(p)), s, norm(N * .55 + [0, .6, 0])), q)
def put_rock(b, rg, nm, x, z, s=1., yaw=0., sink=.3, dy=0., cover=1.0):
    """岩を据え、その上の覆いも一緒に置く"""
    M = TRS([x, float(stick(x, z)) - sink * s + dy, z], yaw, s); M = settle(b.parts[nm][0]['file'], M) if dy == 0 else M; t = np.exp(rg.normal(0, .05, 3)) * rg.uniform(.94, 1.05); b.put(nm, M, t); L, q = ROCKS[nm]; A = mul(M[None], L); k = rg.random(len(q)) < cover; A[:, :, :3] /= s ** .5
    for i in np.unique(q[k]): m = k & (q == i); b.put(COVER[i][0], A[m], np.exp(rg.normal(0, .08, (m.sum(), 3))))
    return M
if __name__ == '__main__':
    from world.s6_sea.plants import plants
    s = Stage('testrock'); t = time.time(); plants(s.b); coral_parts(s.b); print(time.time() - t); rock_parts(s.b); print(time.time() - t); rg = np.random.default_rng(1)
    for k, n in enumerate(ROCKS): put_rock(s.b, rg, n, -160 + 22 * (k % 6), 20 - 26 * (k // 6))
    s.save(); b = merge(['testrock']); b.name = 's6_t'; st = b.write(); print({k: v for k, v in st['parts'].items()})

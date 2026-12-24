"""石積みの文法: 段と段の間の擁壁・控え壁・水抜き穴・石段、日干し煉瓦の古い壁、水膜、炎。正面は -y、原点は壁の足もと中央。"""
import numpy as np, math
import core.kit as K
from core.kit import Mesh, join
from zones.z4_city.geom import Shell, pt, vine, leafy, light
PI = math.pi; TAU = 2 * PI
def masonry(L, H, seed=0, ch=(.40, .62), lw=(.65, 1.5), holes=(), mat='rock_pale', pop=(.04, .13), miss=.0, base=0., gap=.03, top=None, dark=None, tv=.16, deep=0., back=False):
    """不ぞろいな石を横の段に積んだ面（y=0 の壁の前へ石の顔だけ出す）。holes: 開口 (x0,x1,z0,z1) を避けて切りつめる。
    top(x): 天端の高さ、dark(x,z): ぬれ色の足し分、deep>0: 上面が見える厚みを持たせる（崩れた壁用）"""
    r = np.random.default_rng(seed); Q = []; z = base; row = 0
    while z < H - .12:
        h = min(r.uniform(*ch), H - z); h = H - z if H - z - h < ch[0] * .6 else h; x = -L / 2 - (r.uniform(0, lw[0]) if row % 2 else 0)
        while x < L / 2 - .05:
            x1 = x + r.uniform(*lw); a, b = max(x, -L / 2), min(x1, L / 2); b = L / 2 if L / 2 - b < lw[0] * .4 else b; x = x1 if b < L / 2 else L; S = [(a, b)]
            for h0, h1, k0, k1 in holes:
                if k0 < z + h - .02 and k1 > z + .02: S = [q for s, e in S for q in ((s, min(e, h0)), (max(s, h1), e))]
            for s, e in S:
                m = (s + e) / 2
                if e - s < .14 or r.random() < miss or (top is not None and z + h * .55 > top(m)): continue
                Q.append((s, e, z, z + h, r.uniform(*pop), r.normal(0, tv) + (dark(m, z) if dark else 0)))
        z += h; row += 1
    if not Q: return Mesh()
    q = np.array(Q); g = gap; n = len(q); c = np.minimum(.05, (q[:, 1] - q[:, 0]) * .2); X0, X1, Z0, Z1, p = q[:, 0] + g / 2, q[:, 1] - g / 2, q[:, 2] + g / 2, q[:, 3] - g / 2, q[:, 4]; j = r.uniform(-.025, .025, (n, 4, 2)) if lw[0] > .5 else r.uniform(-.008, .008, (n, 4, 2)); y0 = np.full(n, deep if deep else .02); V = np.zeros((n, 8, 3))
    for k, (xs, zs, sx, sz) in enumerate(((X0, Z0, 1, 1), (X1, Z0, -1, 1), (X1, Z1, -1, -1), (X0, Z1, 1, -1))): V[:, k] = np.stack([xs, y0, zs], -1); V[:, k + 4] = np.stack([xs + sx * c + j[:, k, 0], -p, zs + sz * c + j[:, k, 1]], -1)
    f = np.array([[4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]] + ([[0, 3, 2], [0, 2, 1]] if deep else [])); return Mesh(V.reshape(-1, 3), (np.arange(n)[:, None, None] * 8 + f[None]).reshape(-1, 3), names=[mat], T=np.repeat(q[:, 5], 8))
def buttress(H, w=1.15, d0=1.5, d1=.35, seed=0, mat='rock_pale', cap=True):
    """控え壁: 上ほど薄い、石を積んだ三角の支え"""
    r = np.random.default_rng(seed); o = []; z = -1.
    while z < H * .88: h = r.uniform(.42, .66); t = max(0, z / (H * .88)); d = d0 + (d1 - d0) * t ** 1.2; o.append(K.box(w * r.uniform(.94, 1.04), d + .5, h - .03, mat=mat, z=z).move(r.normal(0, .02), .5 / 2 - d / 2 + .25, 0).tint(float(r.normal(0, .13)))); z += h
    if cap: o.append(K.box(w + .15, d1 + .75, .2, mat='plaster', z=z).move(0, .12, 0))
    return join(o)
RV = ('plain', 'weep', 'niche', 'door', 'vine', 'patch', 'stair', 'spout', 'shopdoor')
def retwall(kind, L=8., H=5., seed=0):
    """擁壁の1区間（段と段の間の土を受ける石積み）。右端に控え壁、天端に笠石と低い縁"""
    r = np.random.default_rng(seed); holes = []; keys = [None] * 3; o = []; dark = None; miss = .012; W = L / 3; cx = lambda i: (i - 1) * W
    if kind == 'door': keys = [pt(w=1., h=1.7, z=1.3, shape='pointed', frame=.14, deep=.5, bars=1), pt(w=1.35, h=2.5, z=0., shape='arch', deep=.6, pane='wood_dark', frame=.18), pt(kind='twin', w=.62, h=1.5, z=1.5, shape='arch', frame=.10, deep=.45)]; holes = [(cx(0) - .7, cx(0) + .7, 1., 3.2), (cx(1) - .95, cx(1) + .95, -1., 2.8), (cx(2) - .85, cx(2) + .85, 1.2, 3.2)]
    if kind == 'shopdoor': keys = [None, pt(w=2.3, h=3.1, z=0., shape='pointed', deep=1.2, pane='wood_dark', frame=.22), pt(w=.8, h=2.1, z=1.2, shape='rect', frame=.12, deep=.45, bars=1)]; holes = [(cx(1) - 1.4, cx(1) + 1.4, -1., 3.5), (cx(2) - .6, cx(2) + .6, .9, 3.5)]
    if kind == 'niche': keys = [pt(kind='niche', w=1.8, h=3.2, z=.5, shape='pointed', deep=.8, frame=.2)] * 3; holes = [(cx(i) - 1.12, cx(i) + 1.12, .2, 3.95) for i in range(3)]
    wp = [(x, z) for z in (.85, 2.55) for x in (np.arange(4) - 1.5) * L / 4 + (.5 if z > 1 else 0)] if kind in ('weep', 'plain', 'patch') else []
    if kind == 'plain': wp = wp[::3]
    holes += [(x - .16, x + .16, z, z + .3) for x, z in wp]
    if wp: dark = lambda x, z: -.42 if any(abs(x - a) < .42 and z < b + .1 for a, b in wp) else 0.
    if kind == 'spout': dark = lambda x, z: -.45 if abs(x) < .8 else 0.
    if kind == 'patch': holes.append((-2.6, .5, 1.6, 3.7)); miss = .07
    s = Shell(seed, 'adobe', 'plaster', bar='wood', lit=.55); x = np.array([-L / 2, -W / 2, W / 2, L / 2]); C = [np.array([[x[i], 0, 0], [x[i + 1], 0, 0], [x[i + 1], 0, H], [x[i], 0, H]]) for i in range(3)]; s.cells(np.array(C), keys); o.append(s.mesh()); o.append(masonry(L, H - .05, seed + 1, holes=holes, miss=miss, dark=dark, base=-1.)); o += [K.box(L, .8, 2.4, mat='rock_pale', z=-3.2).move(0, .35, 0)]
    for a, b in wp: o += [K.box(.30, .10, .28, mat='shade', z=b).move(a, -.0, 0), K.box(.42, .42, .09, mat='rock_pale', z=b - .07).move(a, -.18, 0)]
    if kind == 'patch': o += [masonry(3.0, 3.65, seed + 3, (.17, .20), (.34, .44), mat='terracotta', pop=(.02, .05), base=1.65, miss=.05, tv=.12).move(-1.05, 0, 0)] + [K.box(.5, .4, .3, mat='rock_pale').rot('z', 40 * i).move(-2.4 + .8 * i, -.9 - .3 * (i % 2), -.02) for i in range(5)]
    o.append(join([m.warp(lambda P: np.c_[P[:, 0], P[:, 1] + .0 * P[:, 2], P[:, 2]]) for m in [buttress(H, seed=seed + 5)]]).move(L / 2, 0, 0))
    if kind in ('plain', 'weep', 'vine'): o.append(buttress(H * .8, .95, 1.1, .3, seed + 9).move(0, 0, 0))
    n = 8; keep = lambda i: not (kind == 'patch' and i in (2, 5)) and not (kind == 'stair' and i in (6, 7)); o += [K.box(L / n - .04, .85, .28, mat='plaster', z=H - .06).move((i + .5) * L / n - L / 2, .22, 0).tint(float(r.normal(0, .06))) for i in range(n)] + [K.box(L / n - .05, .34, r.uniform(.48, .58), mat='rock_pale', z=H + .2).move((i + .5) * L / n - L / 2, .16, 0).tint(float(r.normal(0, .1))) for i in range(n) if keep(i)]
    if kind == 'niche': o += [K.lantern(.9, 'gold', n=5).move(cx(1), .35, .9), K.lathe(np.array([(1e-3, 0), (.2, 0), (.4, .4), (.33, .75), (.16, .95), (.22, 1.1), (1e-3, 1.05)]) * 1.1, 9, 'terracotta').move(cx(0), .35, .5), leafy(.6, seed, 3, 'leaf_green', 'flower_pink').move(cx(2), .3, .6)]
    if kind == 'vine': o += [vine(3.2, 3.4, seed, 'leaf_green', 'flower_pink', 9).move(-1.9, -.1, H + .3), vine(2.2, 2.2, seed + 1, 'leaf_silver', None, 6).move(2., -.1, H + .3), leafy(.7, seed + 2, 4, 'leaf_green').move(2.6, -.7, 0)]
    if kind == 'stair': # 壁にそって上の段へ上がる石段
        m = int(H / .27); o += [K.box(6.2 / m + .02, 1.5, (i + 1) * H / m + 1., mat='adobe_pale' if i % 3 else 'rock_pale', z=-1.).move(-3.4 + (i + .5) * 6.2 / m, -.82, 0) for i in range(m)]; o += [K.sweep([(-3.4, -1.5, .25), (2.8, -1.5, H + .15)], [(-.14, -.5), (.14, -.5), (.14, .62), (-.14, .62)], mat='plaster'), K.box(1.3, 1.5, H + 1.02, mat='rock_pale', z=-1.).move(3.4, -.82, 0), K.box(.3, .3, 1.5, .04, 'plaster').move(-3.5, -1.5, 0)]
    if kind == 'spout': o += [K.box(1.5, .5, 1.5, .06, 'plaster').move(0, -.12, 2.1), K.dome(.42, 'hemi', 1, 10, 'copper', rings=5).rot('x', 90).move(0, -.36, 2.85), sheet(.42, 2.0, .75, seed, .5).move(0, -.55, 2.75), K.box(3., 1.5, .85, .06, 'plaster', z=-.05).move(0, -1.35, 0), K.box(2.5, 1.0, .1, mat='pool', z=.72).move(0, -1.35, 0)]
    if kind == 'shopdoor': from zones.z4_city.town import awning; o.append(awning(3.4, 1.9, 3.75, 'cloth_stripe' if seed % 2 else 'cloth_saffron', seed % 3))
    return join(o)
def brickwall(seed=0, L=10.5, H=5.2, lean=.05, ends=(1., 1.)):
    """砂から出た古い外壁: 日干し煉瓦の目地まで見える。芯の土が天端でやせ、段々に欠けて少し傾く"""
    r = np.random.default_rng(seed); kx = np.linspace(-L / 2, L / 2, 9); kz = np.clip(H * (.86 + .10 * np.sin(np.arange(9) * 1.3 + seed) + r.normal(0, .05, 9)), .7, H); b_ = 2 + seed % 5; kz[b_] *= .52; kz[b_ + 1] *= .74; kz[0], kz[-1] = H * ends[0], H * ends[1]; top = lambda x: float(np.interp(x, kx, kz)) - .22 * (int(math.floor(x * 1.7 + seed)) % 2)
    w = 1.0; F = [masonry(L, H, seed + i, (.21, .23), (.40, .52), mat='adobe', pop=(.0, .05), base=-1.4, gap=.028, top=top, miss=.035, tv=.13, deep=w * .485).move(0, -w / 2, 0).rot('z', 180 * i) if i == 0 else masonry(L, H, seed + i, (.21, .23), (.40, .52), mat='adobe', pop=(.0, .05), base=-1.4, gap=.028, top=lambda x: top(-x), miss=.035, tv=.13, deep=w * .485).move(0, -w / 2, 0).rot('z', 180) for i in range(2)]
    n = 21; xs = np.linspace(-L / 2, L / 2, n); tz = np.array([top(x) - .30 for x in xs]); core = K.extrude(np.concatenate([[[L / 2, -11], ], np.c_[xs[::-1], tz[::-1]], [[-L / 2, -11]]])[:, :], w * .86, (), 'adobe_dark').rot('x', 90).move(0, w * .43, 0); o = F + [core]
    pl = lambda x0, x1, z0, z1, k: K.extrude(np.array([(x0 + (x1 - x0) * u, z0 + (z1 - z0) * v) for u, v in ((.0, .12), (.18, 0), (.5, .07), (.82, 0), (1, .2), (.9, .5), (1, .8), (.75, 1), (.45, .88), (.2, 1), (0, .72), (.1, .4))]), .06, (), 'adobe_pale').rot('x', 90).move(0, -w / 2 - .03, 0)  # はげ残った漆喰
    o += [pl(-L * .46, -L * .30, .3, min(2.2, kz[1] * .7), 0), pl(L * .20, L * .42, .8, min(2.9, kz[6] * .75), 1)]; m = join(o).warp(lambda P: np.c_[P[:, 0], P[:, 1] + lean * P[:, 2] + .02 * np.sin(P[:, 0] * .7 + seed) * np.maximum(P[:, 2], 0), P[:, 2]])
    return m + join([K.box(.44, .24, .2, mat='adobe').rot('z', float(r.uniform(0, 180))).rot('x', float(r.uniform(-14, 14))).move(float(r.uniform(-L * .45, L * .45)), -.9 - float(abs(r.normal(0, .8))), -.04).tint(float(r.normal(0, .1))) for _ in range(26)])
def sheet(w, h, out=1., seed=0, foam=1., mat='pool'):
    """落ちる薄い水膜1枚。へりと落ち口・滝つぼの線だけ白く泡立つ"""
    r = np.random.default_rng(seed); nu, nv = max(5, int(w * 2.6) | 1), 9 if h < 8 else 15; u, v = np.meshgrid(np.linspace(-.5, .5, nu), np.linspace(0, 1, nv), indexing='xy'); f = r.uniform(0, 6, 3); a = min(.05, w * .05); g = lambda e: np.stack([u * w * (1 - .10 * v), -out * v ** .55 + a * (np.sin(u * w * 5 + f[0]) + .6 * np.sin(u * w * 11 + v * 3 + f[1])) * np.minimum(1, v * 3) + e, -h * v ** 1.6], -1); A, B = g(0.), g(.05); o = [K.grid(A, mat='pool'), K.grid(B, flip=True, mat='pool')]; t = np.linspace(-.5, .5, max(6, int(w * 3)))
    if o[0].P is not None: n0 = np.cross(o[0].P[o[0].F[0, 1]] - o[0].P[o[0].F[0, 0]], o[0].P[o[0].F[0, 2]] - o[0].P[o[0].F[0, 0]]); o = [K.grid(A, flip=bool(n0[1] > 0), mat='pool'), K.grid(B, flip=bool(n0[1] <= 0), mat='pool')]
    o = [m.tint(.95) for m in o] if mat == 'pool' else [m.mat(mat) for m in o]
    if foam: q = foam * min(1., .35 + .25 * w); wob = lambda k: .5 + .5 * np.sin(t * 23 * k + f[2]) * np.sin(t * 9 + f[0]); o += [K.tube(np.c_[t * w, 0 * t - .02, 0 * t + .02], .05 * q + .05 * q * wob(1.), 5, 'salt', squash=.7), K.tube(np.c_[t * w * .96, 0 * t - out - .06 * wob(2.), 0 * t - h + .03], .10 * q + .16 * q * wob(1.7), 6, 'salt', squash=.6)]
    return join(o)
def cascade(w, run, rise, n=5, water=False):
    """水段: 受け皿を段々に並べ、縁から次の皿へ1枚の水膜が落ちる。両脇はぬれた石。上端 y=0"""
    o = []; st = rise / n; L = run / n; r = np.random.default_rng(int(run * 7))
    if water: return join([sheet((w * (1 + .10 * (i % 2)) - 1.) * .98, st + .04, .55, 5 + i, 1., 'ceramic_cream').move(0, -L * i - L * 1.02 + .24, rise - st * i + .53) for i in range(n)])
    for i in range(n + 1):
        z = rise - st * i; wi = w * (1 + .10 * (i % 2)) * (1 + .5 * (i == n)); LL = L * (1.02 if i < n else 1.8); yc = -L * i - LL / 2 + .3; o += [K.box(wi, LL, st + 5, mat='rock_pale', z=-5 - st).move(0, yc, z)]; yf = yc - LL / 2
        for sg in (-1, 1): # 両脇のぬれた石積み
            y = yf + .1
            while y < yf + LL - .2: q = min(r.uniform(.6, 1.1), yf + LL - y); o.append(K.box(r.uniform(.5, .72), q - .04, r.uniform(.55, .95), .05, 'rock', z=z - .1).move(sg * (wi / 2 - .25), y + q / 2, 0).tint(float(r.uniform(-.62, -.40)))); y += q
        o += [K.box(wi - .9, .4, .5, mat='rock').move(0, yf + .22, z - .04).tint(-.5), K.box(wi - .9, LL - .1, .12, mat='pool').move(0, yc - .02, z + .40).tint(.45)]
        if i < n: o += [K.box(wi - .2, .3, st, mat='rock', z=z - st).move(0, yf - .02, 0).tint(-.55)]
        if i % 2 == 0: o += [(K.box(.8, .8, 1.6, .08, 'plaster') + K.dome(.5, 'onion', 1, 10, 'copper', rings=7).move(0, 0, 1.6)).move(sg * (wi / 2 + .1), yf + .4, z) for sg in (-1, 1)]
    return join(o)
def flames(r=1., h=3., seed=0, n=9):
    """炎: 芯の舌と、ねじれながら先の割れる舌の束"""
    g = np.random.default_rng(seed); o = []; t = np.linspace(0, 1, 9)
    for i in range(n):
        a = i * 2.4 + g.uniform(-.3, .3); q = r * .62 * math.sqrt(i / n); H = h * (1 - .55 * i / n) * g.uniform(.85, 1.1); s = g.uniform(.10, .22) * h; ph = g.uniform(0, 6); c = np.stack([q * math.cos(a) * (1 - .35 * t) + s * t ** 1.5 * np.sin(t * 5 + ph) + .10 * h * t ** 2, q * math.sin(a) * (1 - .35 * t) + s * t ** 1.5 * np.cos(t * 4.3 + ph), H * t], -1); w = r * (.42 - .16 * i / n) * np.sin(PI * np.clip(t * .86 + .14, 0, 1)) ** .8 * (1 - .35 * t) + .004; w[-1] = .01 * r; o.append(K.tube(c, w, 9, 'flame'))
        if i % 2 == 0: c2 = c[4:] + np.outer(np.linspace(0, 1, 5) ** 1.2, [.22 * h * math.cos(a + 1), .22 * h * math.sin(a + 1), -.04 * h]); o.append(K.tube(c2, w[4:] * np.linspace(.8, .5, 5), 7, 'flame'))
    return join(o)
def ball(r, mat='glass_warm', n=32): a = np.linspace(-PI / 2, PI / 2, n // 2 + 1); return K.lathe(np.c_[np.maximum(r * np.cos(a), 1e-3), r * np.sin(a)], n, mat)

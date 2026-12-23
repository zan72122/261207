"""街路の部品と小物：舗装・階段・欄干・擁壁・基礎・街燈・珊瑚の木・天幕・舟・干し場・痕跡。どれも一度だけ彫って並べる。"""
from houses import *
def pack(L, name, st='a', rough=True):
    """造作の列を1枚に"""
    b = Bake(st, np.random.default_rng(1)); [b.raw.append((P, I, np.zeros(len(I), np.uint8), [m], c)) for P, I, m, c in L]; return b.save(name)
def paving(st, seed, W=4., L=2.5):
    """螺鈿の敷石：うろこ張り。両脇に縁石。原点=中央上面、x=幅 z=長さ"""
    rg = np.random.default_rng(seed); s = ST[st]; w = .42; nx, nz = int((W - .5) / w), int(L / (w * .5)); X, Z = np.meshgrid((np.arange(nx) + .5) / nx - .5, (np.arange(nz) + .5) / nz - .5, indexing='ij'); X = X * (W - .5) + (np.arange(nz)[None] % 2 - .5) * w * .5; Z = Z * L; n = X.size; P = np.stack([X.ravel(), 0 * X.ravel() - .015 + rg.normal(0, .006, n), Z.ravel() - w * .4], 1); e = np.eye(3); c = np.array([s['pave'], s['trim'], s['roof']])[rg.choice(3, n, p=[.62, .33, .05])]; q = tiles(P, np.tile(e[0], (n, 1)), np.tile(e[2], (n, 1)), np.tile(e[1], (n, 1)), np.full(n, w * .96), np.full(n, w * .86), s['pave'], rg, th=.055, jit=.022, c2=c); L_ = [(q[0], q[1], 'pearl', q[2]), it(box(W - .3, .02, L * 1.03), 'pearl', s['base'], TRS([0, -.045, 0]))]
    for x in (-1, 1): L_ += [it(box(.30, .30, L / 2 * .97, .04), 'pearl', s['trim'], TRS([x * (W / 2 - .1), -.12 + rg.normal(0, .008), z])) for z in (-L / 4, L / 4)]
    return L_
def step(st, W=4.): return [it(box(W, .5, .46, .035), 'pearl', ST[st]['pave'], TRS([0, -.5, 0])), it(box(W - .8, .012, .10), 'pearl', ST[st]['roof'], TRS([0, 0, .12]))]
def rail(st, L=2.5):
    s = ST[st]; p = np.array([[0, .10, -L / 2 + .16], [0, .10, L / 2 - .16]]); q = [it(box(.30, 1.16, .30, .035), 'pearl', s['trim'], TRS([0, 0, -L / 2])), it(ball(.17, 10, 7), 'pearl_s', (.95, .025, 30), TRS([0, 1.28, -L / 2])), it(box(.24, .13, L, .03), 'pearl', s['base'])]; return q + railing(s, p, .84, .30)
def wall(st, H, L=3., seed=0):
    """擁壁：外は +x。根石・横目地の積み・控え壁・貝の盲アーチ。上面が y=0、下へ H"""
    s = ST[st]; rg = np.random.default_rng(seed); q = []; ch = .52; n = int(H / ch)
    for i in range(n):
        y = -(i + 1) * ch; o = .035 * i * .9; k = 3; xs = np.r_[0, np.sort((np.arange(1, k) + .5 * (i % 2) - .25 + rg.uniform(-.12, .12, k - 1)) / k), 1] * L - L / 2
        for a, b in zip(xs[:-1], xs[1:]): c = s['base'] if rg.random() < .6 else s['wall']; q.append(it(box(.8, ch - .025, b - a - .025, .03), 'pearl', (c[0] - rg.uniform(0, .045), c[1] + .004, c[2] + rg.uniform(-10, 10)), TRS([-.36 + o + rg.uniform(0, .025), y, (a + b) / 2])))
    q.append(it(box(1.0, .24, L * 1.01, .04), 'pearl', s['trim'], TRS([-.34, -.18, 0]))); q.append(it(box(.6, H, .7, .05), 'pearl', s['trim'], TRS([.12 + .035 * n * .5, -H, -L / 2])))
    if H > 4.5: a = arch(L * .56, min(H * .55, 3.6), .5, 'round', 13); M = np.c_[rot([0, 1, 0], 90), [.10 + .035 * 6, -min(H * .55, 3.6) - 1.0, .15]]; pg = a[1:-1, :2]; P = np.c_[pg, np.full(len(pg), .02)]; q += [(xf(P, M), earcut(pg), 'pearl', col_((s['base'][0] - .13, s['base'][1] + .022, s['base'][2] - 14), P)), (lambda f: (xf(f[0], M @ np.r_[np.c_[np.eye(3) * [1, 1, .6], [0, min(H * .55, 3.6) * .52, .03]], [[0, 0, 0, 1]]]), *f[1:]))(fanpart(L * .24, s, 7, k=3, nv=6)), it(ball(.13, 10, 7), 'lamp', (.94, .06, 76), M @ np.r_[np.c_[np.eye(3), [0, min(H * .55, 3.6) * .50, .28]], [[0, 0, 0, 1]]]), it(sweep(a, frameprof(.18, .22), up=(0, 0, 1)), 'pearl', s['trim'], M)]
    return q
def found(st, H, seed=0, W=8.):
    """建物の基礎（上面 y=0、8m角の雛形を敷地の寸法へ伸ばす）：袴の広がり・段石・控え壁・盲アーチ"""
    s = ST[st]; h = House(st, 50 + seed, .22); n = max(1, int(H / 3.6)); p = [(.50 + .04 * H, -H), (.42, -H * .45), (.32, -.65), (.46, -.6), (.46, -.35), (.36, -.3), (.36, 0), (.2, .02)]; h.b.add(stack(rrect(W, W, .35, 2), p), 'pearl', 'base')
    for k in range(4):
        R = rot([0, 1, 0], 90 * k)
        for i in range(4): x = (i / 3 - .5) * (W - .3); V, I = box(.62, H - .9, .8, .05); V = V + [0, -H, 0]; V[:, 2] += ss(-1, -H, V[:, 1]) * .35; h.raw([it((V, I), 'pearl', s['trim'])], np.c_[R, R @ [x, 0, W / 2 + .22]])
        if H > 3.5:
            for j in range(min(n, 4)):
                for i in range(3): x = (i - 1) * (W - .3) / 3; M = np.c_[R, R @ [x, -(j + 1) * 3.5 + .35, W / 2 + .34 + .03 * j]]; pn = 'lit' if h.rg.random() < .2 else 'dark'; h.raw(window(s, 1.35, 2.3, 'round', pn, False, 11, 1, 1), M)
    return h
def bastion(st, R=2.9, H=14.):
    """見晴らしの堡：通りの端の円い張り出し。+z が外、-z から入る"""
    s = ST[st]; q = [it(lathe(np.array([(R + .7, -H), (R + .25, -5.), (R + .2, -1.6), (R + .45, -1.5), (R + .45, -1.1), (R + .1, -1.0), (R, -.3), (R + .25, -.2), (R + .3, 0), (R + .2, .06), (.05, .06)]), 48), 'pearl', s['base'])]; a = np.radians(np.arange(-122, 123, 6.1)); q += railing(s, np.stack([np.sin(a) * R, 0 * a + .05, np.cos(a) * R], 1), .95, .34)
    for k in range(8): b = np.radians(45 * k + 22.5); q += [it(box(.5, H - 1.3, .6, .05), 'pearl', s['trim'], np.c_[rot([0, 1, 0], 45 * k + 22.5), [np.sin(b) * (R + .2), -H, np.cos(b) * (R + .2)]])]
    for e in (-1, 1): b = np.radians(126 * e); q += [it(box(.4, 1.4, .4, .04), 'pearl', s['trim'], TRS([np.sin(b) * R, 0, np.cos(b) * R])), it(ball(.24, 12, 8), 'pearl_s', (.95, .025, 30), TRS([np.sin(b) * R, 1.58, np.cos(b) * R]))]
    f = lamp(st, 1); q += [(P + [0, .05, R * .55], *r) for P, *r in f]; return q
def lamp(st, kind=0):
    s = ST[st]; q = [it(lathe(np.array([(.22, 0), (.22, .12), (.12, .2), (.10, .5), (.05, .6), (.045, 2.3), (.08, 2.36), (.05, 2.45)]), 10), 'pearl' if kind == 1 else 'gold', s['trim'] if kind == 1 else (.95, .02, 80))]
    if kind == 0: q += [it(ball(.20, 12, 8), 'lamp', (.94, .06, 76), TRS([0, 2.68, 0])), it(lathe(np.array([(.30, 2.78), (.20, 2.92), (.03, 3.12), (.01, 3.3)]), 10), 'gold', (.95, .02, 80)), fanpart(.30, s, 7, k=3, nv=6)[:4]]; q[-1] = (q[-1][0] * [1, 1, 1] + [0, 2.42, -.24], *q[-1][1:])
    elif kind == 1:
        for x in (-1, 1): q += [it(tube(spline(np.array([[0, 2.2, 0], [x * .3, 2.5, 0], [x * .52, 2.42, 0], [x * .52, 2.28, 0]]), 10), .032, 6), 'gold', (.95, .02, 80)), it(ball(.155, 12, 8), 'lamp', (.94, .06, 76), TRS([x * .52, 2.10, 0]))]
        q += [it(ball(.11, 10, 7), 'pearl_s', (.95, .02, 30), TRS([0, 2.55, 0]))]
    else: q += [it(tube(spline(np.array([[0, 2.2, 0], [0, 2.75, .05], [0, 2.95, .4], [0, 2.75, .62]]), 12), [.05] * 6 + [.035] * 6, 6), 'gold', (.95, .02, 80)), it(ball(.18, 12, 8), 'lamp', (.94, .06, 76), TRS([0, 2.55, .62])), it(lathe(np.array([(.26, 2.58), (.18, 2.72), (.03, 2.80)]), 10), 'gold', (.95, .02, 80), TRS([0, 0, .62]))]
    return q
def tree(seed, H=4.5, kind=0):
    """珊瑚の街路樹：枝は再帰の規則、枝先に丸いポリプの房"""
    rg = np.random.default_rng(seed); c = CORALS[[0, 2, 3, 5, 8, 4, 7][seed % 7]]; br = branch(rg, (0, -.2, 0), (0, 1, 0), H * .34, H * .032, 4 if kind == 0 else 5, (2, 3), (22, 44) if kind == 0 else (18, 34), (.70, .86), .72, 8, .22, seg=3); v, i, k = tubes(br, 9); cc = lch(np.clip(c[0] + .06 * k, 0, .92), c[1] * .85, c[2]); q = [(v, i, 'coral', cc)]; tip = np.array([P[-1] for P, R, d in br if d >= 3]); b = ball(1., 13, 9)
    n = len(tip); m = 2 if n < 160 else 1; X = np.repeat(tip, m, 0) + rg.normal(0, H * .025, (n * m, 3)); r = rg.uniform(.028, .055, n * m) * H; V = (b[0][None] * r[:, None, None] + X[:, None]).reshape(-1, 3); I = (b[1][None] + np.arange(n * m)[:, None, None] * len(b[0])).reshape(-1, 3); c2 = lch(np.clip(c[0] + .13 + rg.normal(0, .03, n * m), 0, .93), c[1] * .72, c[2] + rg.normal(0, 9, n * m)); q.append((V, I, 'coral', np.repeat(c2, len(b[0]), 0))); s = ST['a']; q.append(it(lathe(np.array([(.66, -1.3), (.62, -.1), (.62, .22), (.56, .30), (.46, .30), (.40, .16), (.05, .14)]) * H / 4.5, 16), 'pearl', s['trim'])); return q
def topiary(st, seed):
    """玉仕立ての珊瑚の鉢"""
    rg = np.random.default_rng(seed); s = ST[st]; c = CORALS[[7, 0, 5, 4, 8][seed % 5]]; q = [it(lathe(np.array([(.30, 0), (.38, .08), (.34, .14), (.50, .62), (.56, .70), (.48, .70), (.05, .60)]), 14), 'pearl', s['roof2']), it(tube(np.array([[0, .5, 0], [.03, 1.3, 0], [0, 2.4, 0]]), .07, 6), 'coral', c)]
    for y, r in ((1.35, .55), (2.05, .42), (2.6, .28)): P, I = ball(1., 44, 28); P = P * r * (1 + .10 * np.abs(np.sin(P[:, :1] * 9 + 1) * np.sin(P[:, 1:2] * 9) * np.sin(P[:, 2:] * 9 + 2))) + [0, y, 0]; q.append((P, I, 'coral', lch(np.clip(c[0] + .10 + .05 * fbm(P, 3, 2, seed), 0, .95), c[1] * .8, c[2])))
    return q
def tent(st, R=1.7, H=3.0):
    """市の天幕（円錐の縞布と支柱と売り台）"""
    s = ST[st]; n = 12; U, V = np.meshgrid(np.arange(n * 4) / (n * 4), np.linspace(0, 1, 9), indexing='ij'); sc = np.abs(np.sin(U * n * np.pi)); r = R * (V ** .8) * (1 + .03 * sc) + .03; y = H - (H * .36) * V ** .62 - (V > .99) * (.22 + .10 * sc); r = np.where(V > .99, R * (1.02 + .02 * sc), r); G = np.stack([np.sin(2 * np.pi * U) * r, y, np.cos(2 * np.pi * U) * r], -1); c = np.where((np.floor(U * n) % 2 == 0)[..., None], lch(*s['roof']), lch(*s['trim'])).reshape(-1, 3); I = tri_grid(n * 4, 9, True); m = G.reshape(-1, 3); q = [(np.concatenate([m, m * [.985, 1, .985] - [0, .04, 0]]), np.concatenate([I[:, ::-1], I + len(m)]), 'pearl', np.concatenate([c, c * .8]))]
    for a in np.radians(np.arange(0, 360, 60)): q.append(it(tube(np.array([[np.sin(a) * R * .93, 0, np.cos(a) * R * .93], [np.sin(a) * R * .93, H * .64, np.cos(a) * R * .93]]), .04, 6), 'gold', (.95, .02, 80)))
    q.append(it(stack(ngon(6, R * .72, 30), [(.05, 0), (.05, .1), (0, .12), (0, .80), (.08, .84), (.08, .92)]), 'pearl', s['trim'])); rg = np.random.default_rng(3)
    for i in range(16): a, x = rg.uniform(0, 6.28), R * .6 * rg.random() ** .5; cc = CORALS[rg.integers(10)]; q.append(it(ball(rg.uniform(.09, .17), 8, 6), 'pearl_s', cc, TRS([np.sin(a) * x, 1.0, np.cos(a) * x])))
    q.append(it(ball(.13, 10, 7), 'pearl_s', (.95, .02, 30), TRS([0, H + .1, 0]))); return q
def boat(st, L=3.6, sail=True):
    """貝の小舟：二枚貝の片殻に帆立の帆"""
    s = ST[st]; P, I, v = clam(1.0, 5, .36, 90, 26, .05); P = (P - [0, .5, 0]) * L; V = np.stack([P[:, 0] * .62, .36 * L * .95 - P[:, 2], P[:, 1]], 1); V[:, 1] = V[:, 1] - V[:, 1].min(); q = [(V, I, 'pearl', lch(*s['trim']) * (1 - .5 * v[:, None]) + lch(*s['roof']) * .5 * v[:, None])]
    q += [it(box(L * .50, .07, .30, .02), 'pearl', s['base'], TRS([0, .16 * L, z * L])) for z in (-.12, .14)]
    if sail: q.append(it(tube(np.array([[0, .1, .02 * L], [0, L * .98, .02 * L]]), .045, 6), 'gold', (.95, .02, 80))); f = fanpart(L * .60, s, 9, 'trim', 'roof', 4, 10); q.append((f[0] + [0, L * .34, .02 * L + .05], *f[1:]))
    return q
def drying(seed, L=4.):
    """海藻の干し場：竿に掛けた帯がゆれる"""
    rg = np.random.default_rng(seed); s = ST['d']; q = [it(tube(np.array([[x * L / 2, 0, 0], [x * L / 2, 2.3, 0]]), .06, 6), 'pearl', s['trim']) for x in (-1, 1)] + [it(tube(np.array([[-L / 2 - .2, 2.2, 0], [L / 2 + .2, 2.2, 0]]), .035, 6), 'gold', (.95, .02, 80))] + [it(ball(.11, 8, 6), 'pearl_s', (.95, .02, 30), TRS([x * L / 2, 2.38, 0])) for x in (-1, 1)]; x = -L / 2 + .25; cs = [(.62, .12, 140), (.70, .11, 120), (.72, .11, 20), (.66, .10, 180), (.74, .10, 330)]
    while x < L / 2 - .2:
        w = rg.uniform(.24, .44); l = rg.uniform(.9, 1.7); U, V = np.meshgrid(np.linspace(-1, 1, 5), np.linspace(0, 1, 11), indexing='ij'); z = .10 * np.sin(V * 6 + rg.uniform(0, 6)) * V + .05 * U ** 2 + .05 * V; G = np.stack([x + U * w / 2 * (1 - .35 * V ** 3) * (1 + .10 * np.sin(V * 22)), 2.24 - V * l, z], -1).reshape(-1, 3); I = tri_grid(5, 11); c = cs[rg.integers(5)]; q.append(it((np.concatenate([G, G + [0, 0, .025]]), np.concatenate([I, I[:, ::-1] + len(G)])), 'weed', c)); x += w + .08
    return q
def bunting(st, L=9.):
    """通りに渡す旗飾り"""
    s = ST[st]; n = 13; t = np.linspace(-.5, .5, 25); p = np.stack([t * L, 4.6 - .9 * (1 - (2 * t) ** 2), 0 * t], 1); q = [it(tube(p, .022, 5), 'gold', (.95, .02, 80))] + [it(tube(np.array([[x * L / 2, 0, 0], [x * L / 2, 4.9, 0]]), .055, 6), 'gold', (.95, .02, 80)) for x in (-1, 1)] + [it(ball(.13, 10, 7), 'pearl_s', (.95, .02, 30), TRS([x * L / 2, 5.0, 0])) for x in (-1, 1)]
    for i in range(n): x = (i + 1) / (n + 1) - .5; y = 4.6 - .9 * (1 - (2 * x) ** 2); c = s[['roof', 'trim', 'roof2'][i % 3]]; V = np.array([[-.22, 0, 0], [.22, 0, 0], [0, -.55, .10], [-.22, 0, .03], [.22, 0, .03], [0, -.55, .13], [0, -.18, .07], [0, -.18, .10]]); q.append(it((V + [x * L, y, 0], np.array([[0, 1, 6], [1, 2, 6], [2, 0, 6], [4, 3, 7], [5, 4, 7], [3, 5, 7], [0, 3, 4], [0, 4, 1], [1, 4, 5], [1, 5, 2], [2, 5, 3], [2, 3, 0]])), 'pearl', c))
    return q
def bench(st): s = ST[st]; q = fanpart(.95, s, 9, k=4, nv=8); return [it(box(1.5, .10, .5, .03), 'pearl', s['trim'], TRS([0, .42, 0])), it(box(.14, .42, .42, .03), 'pearl', s['base'], TRS([-.55, 0, 0])), it(box(.14, .42, .42, .03), 'pearl', s['base'], TRS([.55, 0, 0])), (q[0] * [.95, .75, .6] + [0, .42, -.26], *q[1:])]
def jars(seed, st='d'):
    """壺と籠と木箱代わりの貝箱の寄せ集め"""
    rg = np.random.default_rng(seed); s = ST[st]; q = []
    for i in range(6): h = rg.uniform(.5, 1.05); r = h * rg.uniform(.28, .38); c = [s['roof2'], s['trim'], s['roof'], s['base']][rg.integers(4)]; q.append(it(lathe(np.array([(r * .6, 0), (r * .95, h * .25), (r, h * .5), (r * .6, h * .8), (r * .5, h * .88), (r * .68, h), (r * .55, h), (r * .3, h * .8)]), 14, sub=16), 'pearl', c, TRS([rg.uniform(-.8, .8), 0, rg.uniform(-.45, .45)])))
    return q
def fountain(st, R=3.2):
    s = ST[st]; q = [it(lathe(np.array([(R * 1.15, -.5), (R * 1.15, .14), (R * 1.02, .2), (R * 1.02, .62), (R * 1.08, .7), (R * 1.08, .82), (R * .94, .82), (R * .92, .5), (.3, .5)]), 56), 'pearl', s['trim']), it(lathe(np.array([(.55, .4), (.4, .8), (.28, 1.6), (.5, 1.9), (R * .52, 2.35), (R * .54, 2.45), (R * .48, 2.42), (.25, 2.2), (.22, 2.9), (.4, 3.1), (R * .28, 3.4), (R * .27, 3.45), (.1, 3.35)]), 40), 'pearl', s['trim']), it(ball(.62, 20, 14), 'pearl_s', (.95, .025, 20), TRS([0, 3.95, 0]))]
    U, V = np.meshgrid(np.arange(64) / 64, np.linspace(0, 1, 12), indexing='ij'); r = R * .93 * V; P = np.stack([np.sin(2 * np.pi * U) * r, .66 + .03 * np.sin(r * 7) + .012 * np.sin(U * 50), np.cos(2 * np.pi * U) * r], -1).reshape(-1, 3); q.append(it((P, tri_grid(64, 12, True)), 's5_milk', (.90, .035, 215)))
    for r0, y0, n, rr in ((R * .52, 2.42, 16, .05), (R * .27, 3.42, 10, .035)):
        for k in range(n): a = 2 * np.pi * k / n; t = np.linspace(0, 1, 9); y = y0 - (y0 - (.66 if y0 < 3 else 2.4)) * t ** 2; rd = r0 + .55 * t * (1 if y0 < 3 else .6); q.append(it(tube(np.stack([np.sin(a) * rd, y, np.cos(a) * rd], 1), rr * (1 + .5 * t), 6), 's5_milk', (.93, .03, 215)))
    return q
def statue(st, k=0):
    """台座の上の飾り：真珠を抱く貝／海馬の柱"""
    s = ST[st]; q = [it(stack(rrect(1.3, 1.3, .1, 2), [(.25, 0), (.25, .25), (.1, .3), (0, .35), (0, 1.6), (.15, 1.7), (.15, 1.9), (0, 1.95)]), 'pearl', s['trim'])]
    if k == 0:
        for r, a in ((1.05, 0), (1.05, 180)): f = fanpart(r, s, 11, k=4, nv=9); q.append((xf(f[0], np.c_[rot([1, 0, 0], -22 if a == 0 else 62) , [0, 1.95, -.35 if a == 0 else -.2]]), *f[1:]))
        q.append(it(ball(.44, 18, 12), 'pearl_s', (.96, .025, 20), TRS([0, 2.5, .22])))
    else:
        P, I, S, v, _ = shell(2.6, .52, 5, .62, 1.1, 'shoulder', 60, 12, .10, 7); q.append((P + [0, 1.95, 0], I, 'pearl', shellcol(s, S, v, 'trim', 'roof'))); q.append(it(ball(.26, 14, 10), 'pearl_s', (.95, .02, 30), TRS([0, 4.72, 0]))); q.append(it(lathe(np.array([(.30, 4.42), (.34, 4.55), (.2, 4.62)]), 12), 'gold', (.95, .02, 80)))
    return q
def drift(seed):
    """吹きだまりの砂：片側が切り立つ三日月の小丘（縁は地に沈む）"""
    rg = np.random.default_rng(seed); U, V = np.meshgrid(np.linspace(-1, 1, 41), np.linspace(-1, 1, 25), indexing='ij'); r = np.sqrt(U ** 2 + V ** 2); h = np.maximum(1 - r ** 2, -.25) * (.6 + .4 * V) * .55; P = np.stack([U * 2.2, h - .05, V * 1.1], -1).reshape(-1, 3); P[:, 1] += .05 * fbm(P, 1.2, 3, seed) + .012 * np.sin(P[:, 2] * 26 + 3 * fbm(P, .8, 2, seed)); return [it((P, tri_grid(41, 25)[:, ::-1]), 'sand', SAND)]
def rubble(st, seed):
    """欠けた柱と、落ちた破片と瓦"""
    rg = np.random.default_rng(seed); s = ST[st]; P, I = lathe(np.array([(.42, 0), (.42, .15), (.30, .22), (.28, 1.2), (.27, 1.9), (.26, 2.0), (.02, 1.8)]), 24, sub=30); k = P[:, 1] > 1.2; P[k, 1] += (.5 * fbm(P[k] * [1, .2, 1], 2.2, 3, seed)); q = [it((P, I), 'pearl', s['trim'])]
    for i in range(7): r = rg.uniform(.12, .34); V, J = ball(r, 9, 7); V = V * rg.uniform(.6, 1.1, 3) * (1 + .3 * fbm(V, 3 / r, 2, seed + i))[:, None]; q.append(it((V, J), 'pearl', s['base'], TRS([rg.uniform(-1.4, 1.4), r * .3, rg.uniform(-1, 1.2)])))
    V, J = lathe(np.array([(.28, 0), (.29, .5), (.28, 1.0), (.05, 1.05)]), 18, sub=14); q.append(it((V, J), 'pearl', s['trim'], np.c_[rot([1, 0, 0], 88) @ rot([0, 1, 0], 30), [.9, .24, .1]])); n = 14; X = np.stack([rg.uniform(-1.6, 1.6, n), 0 * np.arange(n) + .03, rg.uniform(-1.2, 1.4, n)], 1); a = rg.uniform(0, 6.28, n); D = np.stack([np.sin(a), 0 * a - .06, np.cos(a)], 1); D = norm(D); N = norm(np.stack([rg.normal(0, .15, n), 1 + 0 * a, rg.normal(0, .15, n)], 1)); t = tiles(X, norm(np.cross(N, D)), D, N, np.full(n, .5), np.full(n, .5), s['roof'], rg); q.append((t[0], t[1], 'pearl', t[2])); return q
def barnacles(seed):
    """付着した小貝の一むれ（笠貝。直径 6〜20cm）"""
    rg = np.random.default_rng(seed); q = []
    for i in range(22): r = rg.uniform(.05, .15); a = rg.uniform(0, 6.28); d = .75 * rg.random() ** .6; V, J = lathe(np.array([(r, -.03), (r * .82, r * .4), (r * .3, r * .95), (.004, r * 1.1)]), 12, mod=lambda th, k: 1 + .08 * np.cos(6 * th)); q.append(it((V, J), 'chalk', (rg.uniform(.80, .92), .035, rg.uniform(10, 70)), TRS([np.sin(a) * d, 0, np.cos(a) * d])))
    return q
def hermit(st, seed):
    """やどかり：巻貝を背負った小さな旅人（丸い目と鋏）"""
    s = ST[st]; rg = np.random.default_rng(seed); P, I, S, v, _ = shell(1.0, .42, 4, .8, 1.2, 'round', 40, 9); q = [(xf(P, np.c_[rot([1, 0, 0], -68), [0, .42, -.10]]), I, 'pearl', shellcol(s, S, v, 'trim', 'roof')), it(ball(.24, 16, 10), 'coral', (.76, .12, 35), TRS([0, .24, .22], 0, (1, .8, 1.1)))]
    for x in (-1, 1): q += [it(tube(np.array([[x * .09, .36, .36], [x * .12, .56, .42]]), .022, 5), 'coral', (.76, .12, 35)), it(ball(.05, 8, 6), 's5_pane', (.35, .04, 250), TRS([x * .12, .60, .43])), it(ball(.11, 10, 7), 'coral', (.72, .14, 28), TRS([x * .26, .17, .46], 0, (1, .8, 1.5)))]; q += [it(tube(np.array([[x * .16, .20, .30 - .16 * k], [x * .36, .26, .30 - .18 * k], [x * .44, .0, .32 - .20 * k]]), [.035, .03, .012], 5), 'coral', (.76, .12, 35)) for k in range(3)]
    return q
def broken_jar(st):
    """横倒しに割れた大壺と破片"""
    s = ST[st]; pr = np.array([(.30, 0), (.52, .3), (.60, .7), (.40, 1.1), (.30, 1.22), (.42, 1.4), (.38, 1.4), (.26, 1.22), (.36, 1.08), (.55, .7), (.47, .32), (.05, .06)]); P, I = lathe(pr, 48, sub=60); a = np.arctan2(P[:, 0], P[:, 2]); cut = np.abs(a) < .75 + .28 * np.sin(P[:, 1] * 9) + .10 * np.sin(P[:, 1] * 31); I = I[~cut[I].any(1)]; M = np.c_[rot([0, 1, 0], 15) @ rot([1, 0, 0], 82), [0, .52, -.6]]; q = [it((P, I), 'pearl', s['roof2'], M)]; rg = np.random.default_rng(4)
    for k in range(9): r = rg.uniform(.10, .26); U, V = np.meshgrid(np.linspace(-1, 1, 5), np.linspace(-1, 1, 5), indexing='ij'); G = np.stack([U * r * (1 - .3 * np.abs(V)), .06 * (1 - U ** 2) * r / .2 + .02, V * r], -1).reshape(-1, 3); J = tri_grid(5, 5); q.append(it((np.concatenate([G, G - [0, .035, 0]]), np.concatenate([J[:, ::-1], J + 25])), 'pearl', s['roof2'], TRS([rg.uniform(-1.1, 1.1), .02, rg.uniform(.2, 1.5)], rg.uniform(0, 360))))
    return q
def harp(st):
    """忘れられた貝の竪琴"""
    s = ST[st]; q = [it(tube(spline(np.array([[-.42, .05, 0], [-.50, .6, 0], [-.34, 1.2, 0], [-.05, 1.42, 0]]), 20), np.linspace(.07, .04, 20), 8), 'gold', (.95, .02, 80)), it(tube(spline(np.array([[-.42, .05, 0], [.1, .02, 0], [.45, .35, 0], [.52, .95, 0], [.30, 1.25, 0], [-.05, 1.42, 0]]), 24), np.linspace(.10, .05, 24), 8), 'pearl', s['trim'])]; q += [it(tube(np.array([[x, .08 + max(x, 0) * .5, 0], [x * .85, 1.05 + .25 * (1 - abs(x) * 2), 0]]), .007, 4), 'gold', (.95, .02, 80)) for x in np.linspace(-.34, .38, 9)]; q.append(it(ball(.09, 10, 7), 'pearl_s', (.95, .02, 30), TRS([-.05, 1.5, 0]))); return q
def parts(b):
    """袋 b へ全部登録。戻り値 名前の一覧"""
    d = lambda n, L, st='a': b.part(n, pack(L, 's5_' + n_(n), st))
    for i, st in enumerate('abcd'):
        for k in range(2): d(f'舗装{st}{k}', paving(st, 10 * i + k), st)
        d(f'段{st}', step(st), st); d(f'欄干{st}', rail(st), st); d(f'前石{st}', [it(box(1.9, .42, 1.23, .04), 'pearl', ST[st]['pave'], TRS([.62, -.40, z])) for z in (-.625, .625)] + [it(box(.24, .14, 2.5, .03), 'pearl', ST[st]['trim'], TRS([-.1, 0, 0]))], st); d(f'擁壁{st}3', wall(st, 3.1, 3., i), st); d(f'擁壁{st}8', wall(st, 8.3, 3., i + 5), st); d(f'天幕{st}', tent(st), st); d(f'旗飾{st}', bunting(st), st); d(f'長椅子{st}', bench(st), st); d(f'玉仕立{st}', topiary(st, i), st); d(f'像{st}', statue(st, i % 2), st); d(f'瓦礫{st}', rubble(st, i), st); d(f'舟{st}', boat(st, 3.4 + .3 * i, i != 2), st); d(f'壺{st}', jars(i, st), st); d(f'堡{st}', bastion(st), st)
        for H in (4, 10, 20): h = found(st, H, i); b.part(f'基礎{st}{H}', h.b.save(f's5_fd{st}{H}'))
    for k in range(3): d(f'街燈{k}', lamp('abc'[k], k))
    for k in range(7): d(f'木{k}', tree(k, [4.5, 5.2, 3.8, 4.8, 6.0, 4.2, 5.0][k], k % 2))
    for k in range(3): d(f'干場{k}', drying(k)); d(f'砂丘{k}', drift(k), 'a'); d(f'付着{k}', barnacles(k))
    d('噴水a', fountain('a', 3.4)); d('噴水b', fountain('b', 2.6), 'b'); d('やどかり', hermit('b', 1), 'b'); d('竪琴', harp('c'), 'c'); d('割れ壺', broken_jar('a'))
def n_(s):
    """部品名 → ファイル名に使える札"""
    import hashlib; return 'p' + hashlib.md5(s.encode()).hexdigest()[:8]
if __name__ == '__main__':
    import json; b = Bag('s5x'); b.mats.update(S5MATS); parts(b); q = [x for v in b.parts.values() for x in v]; print(len(q), sum(x['n'] for x in q) / 1e6); [print(k, v[0]['file'], v[0]['n']) for k, v in b.parts.items()]; json.dump(dict(objects=q, mats=S5MATS), open(os.path.join(CACHE, 's5_know2.json'), 'w'))

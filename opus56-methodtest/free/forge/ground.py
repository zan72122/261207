"""床：掻き跡の残る雪、溶け出した水たまり、水の届いた所から咲く花。花は一輪ずつ花弁・蕊・茎・葉の実体。"""
from kit import *
import sys
from kit import _h
POND = dict(c=(-.55, 1.00), r=(1.28, .74)); DRIPS = [(.04, .25), (.08, .27), (-.30, .72), (-.86, .78), (-.07, .24)]
def pond(x, z):
    """水際までの符号つき距離（負が水）"""
    P = np.stack([x, 0 * x, z], -1).reshape(-1, 3); w = .16 * fbm(P, 1.7, 3, 3) + .05 * fbm(P, 6, 2, 4) + .012 * fbm(P, 24, 2, 6); u = (x - POND['c'][0]) / POND['r'][0]; v = (z - POND['c'][1]) / POND['r'][1]; d = (np.sqrt(u * u + v * v) - 1) * .72; s = np.hypot(np.clip(x - (.25 + (z - 1.0) * .35), None, 0) * 0 + (x - (-.15 + .55 * np.sin((z - .9) * 1.1))), np.clip(1.0 - z, 0, None)) - (.17 + .05 * np.sin(z * 6)); d = np.minimum(d, np.where(z < 3.4, s, 9)); return (d + w.reshape(x.shape))
def snow(x, z):
    P = np.stack([x, 0 * x, z], -1).reshape(-1, 3); d = pond(x, z).ravel(); a = fbm(P, .7, 2, 9) * 1.1 + .35; u = P[:, 0] * np.cos(a) + P[:, 2] * np.sin(a) * 1.0; comb = .5 + .5 * np.sin(u * 2 * np.pi / .034 + 2.2 * fbm(P, 3, 2, 10)); m = ss(-.15, .25, fbm(P, 1.1, 3, 11)); c1 = cell(P, 1 / .020, 13); h = .0055 * comb ** 1.6 * m + .030 * fbm(P, .8, 4, 12) + .0065 * (1 - np.clip(c1[:, 0] * 1.4, 0, 1)) * (.4 + .6 * c1[:, 2]) * ss(-.25, .35, fbm(P, 2.3, 3, 14)) + .0022 * fbm(P, 90, 3, 15) + .006 * fbm(P, 14, 3, 16) + .010
    sh = ss(-.02, .13, d); h = h * (.10 + .90 * sh) - .034 * (1 - ss(-.12, .055, d)) + .012 * np.exp(-((d - .15) / .07) ** 2); return h.reshape(x.shape), d.reshape(x.shape)
def warp(n, a, b, c, k):  # c 付近を細かく刻む
    t = np.linspace(-1, 1, n); s = np.sinh(t * k) / np.sinh(k); return np.where(s < 0, c + s * (c - a), c + s * (b - c))
def floor():
    x = warp(1700, -4.3, 4.3, -.25, 1.6); z = warp(1700, -6.0, 5.2, 1.3, 1.7); X, Zz = np.meshgrid(x, z, indexing='ij'); H, d = snow(X, Zz); P = np.stack([X, H, Zz], -1).reshape(-1, 3); i = np.arange(len(x) - 1)[:, None]; j = np.arange(len(z) - 1)[None]; n = len(z); q = lambda i, j: i * n + j; I = np.stack([q(i, j), q(i, j + 1), q(i + 1, j + 1), q(i, j), q(i + 1, j + 1), q(i + 1, j)], -1).reshape(-1, 3); d = d.ravel()
    wet = 1 - ss(-.01, .10, d); deep = 1 - ss(-.16, -.01, d); n1 = fbm(P, 3, 4, 20); ck = cell(P * [1, 0, 1] + .010 * np.stack([fbm(P, 9, 3, 41), 0 * d, fbm(P, 9, 3, 42)], 1) * 9, 5.5, 40); ck2 = cell(P * [1, 0, 1], 15, 43); crk = np.exp(-((ck[:, 1] - ck[:, 0]) / .035) ** 2) + .5 * np.exp(-((ck2[:, 1] - ck2[:, 0]) / .05) ** 2) * (ck2[:, 2] > .55); bub = (1 - ss(.10, .22, cell(P * [1, 0, 1], 70, 44)[:, 0])) * ss(-.1, .3, fbm(P, 4, 2, 45)); L = .905 - .10 * wet - .44 * deep + .03 * n1 + deep * (.17 * crk + .14 * bub + .05 * (ck[:, 2] - .5)); C = .040 + .010 * wet + .034 * deep; h = 248 - 10 * deep + 6 * wet + 6 * deep + 10 * n1; A = np.zeros((len(P), 4)); A[:, 0] = -.35 * wet; mesh('floor', P, I, C=lch(L, C, h), A=A)
    # 水面：滴の波紋
    x = np.linspace(-2.1, 1.0, 1500); z = np.linspace(-.35, 3.5, 1800); X, Zz = np.meshgrid(x, z, indexing='ij'); d = pond(X, Zz); y = -.0005 + 0 * X
    for k, (a, b) in enumerate(DRIPS): r = np.hypot(X - a, Zz - b); y += .00085 * np.sin((r - .02 * k) * 2 * np.pi / .034) * np.exp(-r / .13) * ss(.0, .02, r)
    y += .00022 * fbm(np.stack([X, 0 * X, Zz], -1).reshape(-1, 3), 9, 3, 5).reshape(X.shape) + .0016 * np.exp(-np.clip(-d, 0, 1) / .006); keep = (d < .05); q = np.arange(X.size).reshape(X.shape); k = keep[:-1, :-1] & keep[1:, 1:] & keep[1:, :-1] & keep[:-1, 1:]; a, b, c, e = q[:-1, :-1][k], q[:-1, 1:][k], q[1:, 1:][k], q[1:, :-1][k]; I = np.concatenate([np.stack([a, b, c], 1), np.stack([a, c, e], 1)]); P = np.stack([X, y, Zz], -1).reshape(-1, 3); u, inv = np.unique(I, return_inverse=True); mesh('water', P[u], inv.reshape(I.shape)); print('floor ok')
def sheet(fn, nu, nv):
    u, v = np.meshgrid(np.linspace(0, 1, nu), np.linspace(-1, 1, nv), indexing='ij'); P = fn(u, v).reshape(-1, 3); i = np.arange(nu - 1)[:, None]; j = np.arange(nv - 1)[None]; q = lambda i, j: i * nv + j; return P, np.stack([q(i, j), q(i, j + 1), q(i + 1, j + 1), q(i, j), q(i + 1, j + 1), q(i + 1, j)], -1).reshape(-1, 3), u.ravel(), v.ravel()
def tube(P, r, m=7):
    P = np.asarray(P, float); T = norm(np.gradient(P, axis=0)); a = np.array([.3, 0, 1.0]); U = norm(np.cross(T, a)); V = np.cross(T, U); ph = np.arange(m) * 2 * np.pi / m; r = np.broadcast_to(r, len(P)); X = P[:, None] + (U[:, None] * np.cos(ph)[None, :, None] + V[:, None] * np.sin(ph)[None, :, None]) * r[:, None, None]; n = len(P); i = np.arange(n - 1)[:, None]; j = np.arange(m)[None]; q = lambda i, j: i * m + j % m; return X.reshape(-1, 3), np.stack([q(i, j), q(i, j + 1), q(i + 1, j + 1), q(i, j), q(i + 1, j + 1), q(i + 1, j)], -1).reshape(-1, 3)
def flower(kind, bloom, seed):
    """bloom 0=蕾 .. 1=満開。戻り値は (頂点,面,色,属性) を一つにまとめた網"""
    rg = np.random.default_rng(seed); V, I, C, A = [], [], [], []; o = 0
    def put(p, i, c, tr=1.0):
        nonlocal o
        V.append(p); I.append(i + o); C.append(np.broadcast_to(c, (len(p), 3))); a = np.zeros((len(p), 4)); a[:, 2] = 1 - tr; A.append(a); o += len(p)
    H = dict(anemone=.115, prim=.075, blue=.085, crocus=.085)[kind] * rg.uniform(.8, 1.25) * (.55 + .45 * bloom); lean = rg.normal(0, .18, 2); st = spline(np.array([[0, -.01, 0], [lean[0] * H * .3, H * .5, lean[1] * H * .3], [lean[0] * H, H, lean[1] * H]]), 16); p, i = tube(st, np.linspace(.0017, .0012, 16)); put(p, i, lch(.60, .10, 132), .3); top = st[-1]; ax = norm(st[-1] - st[-3] + [0, 0, rg.normal(0, .002)]); X = norm(np.cross(ax, [.2, .1, 1.0])); Zz = np.cross(X, ax); F = np.stack([X, ax, Zz], 1)
    def petals(n, L, W, op, cup, tipc, basec, notch=0., off=0., lift=0., ruf=.06, nu=22, nv=15, pw=.62):
        for k in range(n):
            a = 2 * np.pi * (k + off) / n + rg.normal(0, .05); l = L * rg.uniform(.92, 1.06); oo = np.radians(op + rg.normal(0, 5)); s1, s2 = rg.uniform(0, 6.28, 2)
            def fn(u, v):
                w = W * np.sin(np.pi * np.clip(u * .93 + .03, 0, 1) ** pw) ** .8 * (.35 + .65 * u ** .4); ln = u * (1 - notch * np.exp(-(v / .22) ** 2) * u ** 6 - .10 * np.abs(v) ** 2.4 * u); th = oo + (cup * (u - .35)); r = l * (ln * np.sin(oo) + cup * ln ** 2 * .5 * np.cos(oo)); y = l * (ln * np.cos(oo) - cup * ln ** 2 * .5 * np.sin(oo)); y = y + W * .32 * v ** 2 * (1 - .4 * u) + ruf * l * u ** 2 * (np.sin(v * 4.2 + s1) * .35 + np.sin(v * 9 + s2) * .12) + .012 * l * np.cos(v * 24) * np.sin(np.pi * u) * .35; y = y + lift; return np.stack([r, y, v * w], -1)
            p, i, u, v = sheet(fn, nu, nv); R = np.array([[np.cos(a), 0, -np.sin(a)], [0, 1, 0], [np.sin(a), 0, np.cos(a)]]); g = np.clip(u * 1.1 - .05 + .10 * np.cos(v * 20) * (1 - u), 0, 1)[:, None] ** .8; put(top + (p @ R.T) @ F.T, i, basec * (1 - g) + tipc * g)
    def dots(n, r0, r1, h, rad, col):
        for k in range(n): a = rg.uniform(0, 6.28); r = rg.uniform(r0, r1); q = np.array([[0, .001, 0], [r * .7 * np.cos(a), h * .7, r * .7 * np.sin(a)], [r * np.cos(a), h * rg.uniform(.8, 1.1), r * np.sin(a)]]); p, i = tube(top + spline(q, 6) @ F.T, .00022, 4); put(p, i, lch(.86, .10, 110), .2); s = np.linspace(0, np.pi, 6); c = q[-1] + np.stack([0 * s, (s / np.pi - .5) * rad * 2.4, 0 * s], 1); p, i = tube(top + c @ F.T, rad * np.sin(np.linspace(.15, np.pi - .15, 6)), 6); put(p, i, col, 0)
    if kind == 'anemone':
        t, b = [(lch(.80, .115, 2), lch(.93, .035, 20)), (lch(.93, .018, 330), lch(.90, .05, 110)), (lch(.74, .13, 350), lch(.90, .06, 20)), (lch(.80, .10, 312), lch(.92, .03, 330))][seed % 4]; op = 12 + 62 * bloom; petals(6, .024, .0105, op, .35 + .55 * bloom, t, b, off=0); petals(6, .0225, .0098, op * .86, .45 + .4 * bloom, t * .98, b, off=.5, lift=.0006); dots(34, .003, .0072, .0065, .0006, lch(.82, .15, 85)) if bloom > .35 else None
    elif kind == 'prim': t, b = [(lch(.91, .10, 100), lch(.80, .16, 78)), (lch(.94, .035, 60), lch(.85, .15, 88)), (lch(.82, .10, 15), lch(.88, .13, 90))][seed % 3]; petals(5, .0145, .0088, 14 + 66 * bloom, .5, t, b, notch=.16); dots(7, .0006, .0018, .0025, .0005, lch(.80, .16, 85))
    elif kind == 'blue':
        T0 = top.copy()
        for q in range(7): d = np.array([rg.normal(0, .010), rg.uniform(-.004, .010), rg.normal(0, .010)]); a = st[-5]; p, i = tube(spline(np.array([a, a + (T0 + d - a) * .6 + [0, .003, 0], T0 + d]), 7), .0006, 5); put(p, i, lch(.62, .10, 132), .3); top = T0 + d; petals(5, .0062, .0040, 20 + 55 * bloom, .3, lch(.72, .115, 262), lch(.93, .05, 95), nu=9, nv=7, ruf=.03); dots(3, .0001, .0008, .0010, .0004, lch(.85, .16, 90))
    else: t, b = [(lch(.70, .14, 305), lch(.86, .06, 310)), (lch(.90, .10, 92), lch(.80, .15, 75))][seed % 2]; petals(3, .034, .0115, 9 + 30 * bloom, .10 + .35 * bloom, t, b, pw=.8); petals(3, .033, .0110, 7 + 26 * bloom, .10 + .3 * bloom, t * 1.04, b, off=.5, pw=.8); dots(3, .001, .0022, .017, .0012, lch(.76, .17, 62))
    top = np.array([0, 0, 0.]); F = np.eye(3)
    for k in range(rg.integers(3, 6)):  # 葉
        a = rg.uniform(0, 6.28); l = rg.uniform(.035, .062) * (1.5 if kind == 'crocus' else 1); w = l * (.055 if kind == 'crocus' else .24); up = rg.uniform(.35, .9)
        def fn(u, v): ww = w * np.sin(np.pi * np.clip(u * .96 + .03, 0, 1) ** .8) * (1 + .10 * np.sin(u * 40) * np.abs(v)); return np.stack([l * u * (1 - .25 * up * u), l * up * (u - .62 * u ** 2.2) + ww * .35 * np.abs(v) ** 1.2 - .0015 * np.exp(-(v / .1) ** 2) + .0006 * np.cos(u * 60 - np.abs(v) * 8) * np.abs(v), ww * v], -1)
        p, i, u, v = sheet(fn, 26, 11); R = np.array([[np.cos(a), 0, -np.sin(a)], [0, 1, 0], [np.sin(a), 0, np.cos(a)]]); g = np.exp(-(v / .12) ** 2)[:, None]; put(p @ R.T, i, lch(.62 + .06 * u, .115, 135 - 8 * u) * (1 - g * .5) + lch(.78, .09, 125) * g * .5)
    return np.concatenate(V), np.concatenate(I), np.concatenate(C), np.concatenate(A)
def grass(seed):
    rg = np.random.default_rng(seed); V, I, C = [], [], []; o = 0
    for k in range(16):
        b = rg.normal(0, .010, 2); a = rg.uniform(0, 6.28); l = rg.uniform(.03, .085); bend = rg.uniform(.2, .9); w = rg.uniform(.0010, .0018)
        def fn(u, v): r = l * bend * u ** 2 * .7; ww = w * (1 - u ** 2.2) ** .8 + 1e-5; return np.stack([b[0] + r * np.cos(a) - ww * v * np.sin(a), l * u * (1 - .28 * bend * u) - .004, b[1] + r * np.sin(a) + ww * v * np.cos(a) + .3 * ww * np.abs(v)], -1)
        p, i, u, v = sheet(fn, 12, 3); V.append(p); I.append(i + o); o += len(p); C.append(lch(.56 + .20 * u, .125, 130 - 12 * u))
    return np.concatenate(V), np.concatenate(I), np.concatenate(C)
KIND = [('anemone', 1.0), ('anemone', .92), ('anemone', .8), ('anemone', .55), ('anemone', .18), ('anemone', 1.0), ('anemone', .85), ('anemone', .35), ('prim', 1.0), ('prim', .9), ('prim', .8), ('prim', .3), ('blue', 1.0), ('blue', .8), ('blue', .45), ('crocus', .7), ('crocus', .35), ('crocus', .05), ('crocus', .9)]
def flora(avoid=None):
    for k, (kd, b) in enumerate(KIND): p, i, c, a = flower(kd, b, k * 7 + 1 + k); mesh(f'fl{k}', p, i, C=c, A=a)
    for k in range(5): p, i, c = grass(k); mesh(f'gr{k}', p, i, C=c)
    rg = np.random.default_rng(12); n = 60000; x = rg.uniform(-2.3, 1.7, n); z = rg.uniform(-.5, 3.4, n); H, d = snow(x, z); P = np.stack([x, 0 * x, z], 1); patch = ss(-.16, .16, fbm(P, 1.7, 3, 33)); dens = patch * np.exp(-((d - .085) / .10) ** 2) * (d > .012); sk = np.hypot((x - .78) / .66, (z + .02) / .60) < 1; ca, sa = np.cos(np.radians(-14)), np.sin(np.radians(-14)); bx, bz = x + .80, z - .04; pl = (np.abs(bx * ca - bz * sa) < .90) & (np.abs(bx * sa + bz * ca) < .52); ok = ~sk & ~pl; pick = np.nonzero(ok & (rg.uniform(0, 1, n) < dens * .42))[0]; out = {k: [] for k in range(len(KIND))}; gr = {k: [] for k in range(5)}; tk = []; kept = []
    for i in pick:
        if len(kept) and np.min(np.hypot(*(np.array(kept) - [x[i], z[i]]).T)) < .024: continue
        kept.append((x[i], z[i])); near = np.exp(-max(d[i], 0) / .10); grp = cell(np.array([[x[i] * 4, .5, z[i] * 4]]), 1, 5)[0, 2]; kd = 'anemone' if grp < .42 else 'prim' if grp < .64 else 'blue' if grp < .84 else 'crocus'; b = np.clip(near * 1.15 + rg.normal(0, .18), 0, 1); c = [k for k, q in enumerate(KIND) if q[0] == kd]; k = min(c, key=lambda k: abs(KIND[k][1] - b) + rg.uniform(0, .25)); s = rg.uniform(1.05, 1.65); R = rot([0, 1, 0], rg.uniform(0, 360)) @ rot([1, 0, 0], rg.normal(0, 7)); out[k].append(np.concatenate([R * s, np.array([[x[i]], [H[i] - .003], [z[i]]])], 1))
    gp = np.nonzero(ok & (rg.uniform(0, 1, n) < patch * np.exp(-((d - .065) / .075) ** 2) * (d > .008) * .5))[0]
    for i in gp: R = rot([0, 1, 0], rg.uniform(0, 360)) * rg.uniform(.55, 1.15); gr[rg.integers(5)].append(np.concatenate([R, np.array([[x[i]], [H[i] - .002], [z[i]]])], 1))
    ob = []
    for k, m in out.items():
        if m: ob.append((f'fl{k}', insts(f'fl{k}', m)))
    for k, m in gr.items():
        if m: ob.append((f'gr{k}', insts(f'gr{k}', m)))
    json.dump(ob, open(os.path.join(CACHE, 'flora.json'), 'w')); print('flowers', sum(map(len, out.values())), 'grass', sum(map(len, gr.values())))
if __name__ == '__main__':
    for k in (sys.argv[1:] or ['floor', 'flora']): globals()[k]()

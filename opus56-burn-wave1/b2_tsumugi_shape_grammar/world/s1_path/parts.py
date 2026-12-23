"""小物の彫り：貝・海星・真珠・珊瑚の欠片・ヤドカリ・海馬。q=細かさの倍率（1=寄り、.35=中景）。どれも Geo を返し、底が y=0 付近・+y が上。"""
from base import *
def thick(P, nu, nv, th, cu=False, edge0=.35):
    """格子の面(nu*nv)に厚みを与えて閉じる。th は数か (n,)"""
    G = P.reshape(nu, nv, 3); gu = np.gradient(G, axis=0) if not cu else np.roll(G, -1, 0) - np.roll(G, 1, 0); N = norm(np.cross(gu, np.gradient(G, axis=1))).reshape(-1, 3); t = np.broadcast_to(np.asarray(th, float), (nu * nv,)); Q = np.concatenate([P + N * t[:, None] / 2, P - N * t[:, None] / 2]); I = tri_grid(nu, nv, cu); n = nu * nv; q = np.arange(n).reshape(nu, nv)
    def st(b): return np.concatenate([np.stack([b[:-1], b[1:], b[1:] + n], 1), np.stack([b[:-1], b[1:] + n, b[:-1] + n], 1)])
    E = [st(np.r_[q[:, 0], q[:1, 0]]), st(np.r_[q[:, -1], q[:1, -1]])] if cu else [st(np.r_[q[0, :], q[1:, -1], q[-1, ::-1][1:], q[::-1, 0][1:]])]
    return Q, np.concatenate([I, I[:, ::-1] + n] + E)
def bands(P, V, base, alt, k=6, seed=0, mix=.75, soft=.25):
    """成長線に沿った色の縞（OKLCHの2色）"""
    w = ss(.5 - soft, .5 + soft, .5 + .5 * np.sin(2 * np.pi * (V * k + .25 * fbm(P, 6 / max(np.ptp(P, 0).max(), 1e-3) / 3, 3, seed)))) * mix; a = tone(P, base, .02, .008, 6, 3 / max(np.ptp(P, 0).max(), 1e-3), seed + 1); b = tone(P, alt, .02, .008, 6, 3 / max(np.ptp(P, 0).max(), 1e-3), seed + 2); return a * (1 - w[:, None]) + b * w[:, None]
def ellip(c, r, n=24, m=16, R=None):
    P, I = surf(lambda U, V: np.stack([np.sin(2 * np.pi * U) * np.sin(np.pi * V), np.cos(np.pi * V), np.cos(2 * np.pi * U) * np.sin(np.pi * V)], -1), n, m, cu=True); P = P * np.broadcast_to(np.asarray(r, float), (3,)); return (P @ (np.eye(3) if R is None else np.asarray(R).T)) + np.asarray(c, float), I[:, ::-1]
def fanshell(R=1.0, ribs=15, dome=.30, rib=.05, nu=200, nv=60, span=122):
    """帆立貝：要から扇に開く肋、輪郭はほぼ円。戻り値 scallop() と同じ"""
    a = np.radians(span) / 2
    def f(U, V): q = 2 * U - 1; t = q * a; e = R * np.cos(t * .97) ** .62 * V ** .85; w = np.abs(np.sin(U * ribs * np.pi)); z = dome * R * np.sin(np.pi * np.clip(V * .84 + .05, 0, 1)) ** .8 * (1 - .82 * np.abs(q) ** 2.6) + rib * R * (w ** .8 - .5) * V ** .9 * (1 - .6 * np.abs(q) ** 4); e = e + .022 * R * w * V ** 4; return np.stack([np.sin(t) * e, np.cos(t) * e, z], -1)
    P, I = surf(f, nu, nv); U, V = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); return P, I, np.abs(np.sin(U * ribs * np.pi)).ravel(), V.ravel()
def raup(turns=5, W=1.7, D=.52, T=.9, a=.52, asp=1.12, nu=0, nv=36, spikes=0, flare=0.0, rib=0.0, canal=0.0):
    """巻き貝の一般式（ラウプの模型）：一巻きで W 倍に太る管を巻く。頂が +y、底が y=0、最大半径およそ 1。戻り値 (P,I,巻き数,断面の位相)"""
    nu = nu or int(turns * 46)
    def f(U, V):
        th = U * turns; w = W ** (th - turns); b = 2 * np.pi * V; fl = 1 + flare * ss(.93, 1.0, U); c, s_ = np.cos(b), np.sin(b); k = 1 + rib * np.sin(th * 2 * np.pi * 9) + (spikes * np.maximum(np.sin(th * 2 * np.pi * 4.5), 0) ** 4 * ss(.2, .9, s_ * .75 + c * .55) if spikes else 0); rr = w * (D + a * c * k * fl); yy = -T * w * 2 + a * asp * w * s_ * k * fl * (1 + canal * ss(.90, 1.0, U) * (s_ < 0)); return np.stack([np.sin(th * 2 * np.pi) * rr, yy, np.cos(th * 2 * np.pi) * rr], -1)
    P, I = surf(f, nu, nv, cv=True); U, V = np.meshgrid(np.linspace(0, 1, nu), np.arange(nv) / nv, indexing='ij'); P[:, 1] -= P[:, 1].min(); return P / (D + a), I, U.ravel() * turns, V.ravel()
def mouth(turns, W, D, T, a, asp, flare=0.0, sink=.10, n=40):
    """巻き貝の口をふさぐ真珠色の面（少し奥まった皿）"""
    b = 2 * np.pi * np.arange(n) / n; k = 1 + flare; L = []
    for q, d in ((.985, 0.), (.90, .02), (.6, sink), (.02, sink * 1.3)): rr = D + a * np.cos(b) * k * q; yy = -2 * T + a * asp * np.sin(b) * k * q; L.append(np.stack([0 * b - d, yy, rr], 1))
    P = np.concatenate(L); I = tri_grid(4, n, False, True); return P, I
def throat(turns, W, D, T, a, asp, flare=0.0, canal=0.0, back=.50, n=44, m=30):
    """巻き貝の口：外殻と同じ螺旋を内側に一回り小さく奥へ逆に辿る空洞と、丸く厚い縁。戻り値 (空洞P,I,奥行き0..1), (縁の線)"""
    def sec(s, k): th = turns - back * s; w = W ** (-back * s); fl = (1 + flare * ss(.93, 1.0, th / turns)) * k; c, q = np.cos(b), np.sin(b); rr = w * (D + a * c * fl); yy = -T * w * 2 + a * asp * w * q * fl * (1 + canal * ss(.90, 1.0, th / turns) * (q < 0)); return np.stack([np.sin(th * 2 * np.pi) * rr, yy, np.cos(th * 2 * np.pi) * rr], -1)
    b = 2 * np.pi * np.arange(n) / n; S = np.linspace(0, 1, m); P = np.concatenate([sec(s, (.93 - .16 * s) * (1 - s ** 5) ** .5 + .002) for s in S]); return P, tri_grid(m, n, False, True)[:, ::-1], np.repeat(S, n), sec(0., .97)
def lay(P): """+z へ膨らむ貝を伏せて、ふくらみを上(+y)へ、要を手前へ"""; Q = P[:, [0, 2, 1]] * [1, 1, -1]; return Q
def ears(R): """帆立の要の耳"""; return extrude(np.array([[-.30, -.03], [.30, -.03], [.20, .14], [-.20, .14]]) * R, .05 * R, .012 * R)
def valve(q=1, base=(.90, .035, 60), alt=(.80, .085, 25), ribs=15, seed=0, inner=(.93, .03, 340), dome=.30, R=1.0):
    """帆立の片殻（厚みあり・外は縞、内は真珠）。要が原点、+y へ扇、+z へふくらむ"""
    nu, nv = int(ribs * max(9 * q, 3.2)) + 9, int(46 * q) + 8; P, I, w, v = fanshell(R, ribs, dome, .055, nu, nv); d = .008 * R * np.sin(v * 70) * w * ss(.15, .4, v); P[:, 2] += d; Q, J = thick(P, nu, nv, .035 * R * (1.05 - .6 * v)); n = nu * nv; C = np.concatenate([bands(P * 1.0, v, base, alt, 4.5, seed) * (1 - .10 * (1 - w[:, None])), tone(P, inner, .015, .008, 14, 2.5 / R, seed + 3)]); A = np.zeros((2 * n, 4)); A[:n, 2] = .75; A[:n, 0] = .22
    if (np.cross(Q[J[:, 1]] - Q[J[:, 0]], Q[J[:, 2]] - Q[J[:, 0]])[:, 2][:len(I)]).sum() < 0: A = A[::-1]; C = np.concatenate([C[n:], C[:n]])
    g = Geo().add((Q, J), 'nacre', C, aux=A); e = ears(R); E = e[0][:, [0, 2, 1]] * [1, 1, 1]; g.add((E + [0, -.02 * R, .02 * R], e[1]), 'nacre', bands(E, E[:, 0] * 0 + .3, base, alt, 1, seed), aux=(.2, 0, .7, 0)); return g
def g_scallop(q, c): g = Geo(); v = valve(q, *c); return g.join(v, np.c_[np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0.]]) * 1.0, [0, -.01, .5]])         # 伏せた殻
def g_cup(q, c): g = Geo(); v = valve(q, *c); g.join(v, np.c_[np.array([[1, 0, 0], [0, 0, -1], [0, -1, 0.]]), [0, .30, .5]]); g.add(ellip((0.05, .20, .05), .13, 40, 24), 'nacre', (.93, .03, 350)); return g   # 仰向けの殻と真珠
def g_pair(q, c): """口を少し開いた二枚貝"""; g = Geo(); v = valve(q, *c); g.join(v, np.c_[np.array([[1, 0, 0], [0, 0, -1], [0, -1, 0.]]), [0, .26, .5]]); g.join(v, mul(np.c_[np.eye(3), [0, .27, .5]], np.c_[rot([1, 0, 0], 26) @ np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0.]]), [0, 0, 0]])); g.add(ellip((0, .27, .06), .12, 40, 24), 'nacre', (.94, .03, 20)); return g
def g_turret(q, c, turns=9, R=.13, lying=True, rib=0):
    P, I, u, v = spire(1.0, R, turns, .5, rib, int(turns * 34 * max(q, .4)), int(26 * max(q, .5))); C = bands(P, u * turns + v * .5, c[0], c[1], .5, 3, .8); g = Geo().add((P, I), 'nacre', C, aux=(.18, 0, .55, 0)); 
    if not lying: return g
    h = Geo(); return h.join(g, np.c_[rot([1, 0, 0], 90 - 7), [0, R * .92, -.5]])
def g_turban(q, c, W=1.95, T=.62, turns=5, spikes=0., flare=.12, D=.50, a=.55, mat='nacre', rib=0., asp=1.12, canal=0., fine=1.):
    """まるい巻き貝（サザエ・玉貝・法螺貝）：段が縫い目で噛み合う一続きの螺旋、厚い縁、奥へ巻き込む真珠色の口"""
    P, I, u, v = raup(turns, W, D, T, a, asp, int(turns * 60 * max(q * fine, .4)), int(44 * max(q * fine, .5)), spikes, flare, rib, canal); C = bands(P, v * 3 + .15 * u, c[0], c[1], 1, 4, .75, .4); sc = .5; M, J, dp, e = throat(turns, W, D, T, a, asp, flare, canal, n=int(44 * max(q * fine, .5))); th = u / turns; b = 2 * np.pi * v
    raw = lambda X: X / (D + a) * sc; y0 = min((-T * 2 * W ** (t - turns) - a * asp * W ** (t - turns) * (1 + flare * ss(.93, 1.0, t / turns)) * (1 + canal * ss(.90, 1.0, t / turns))) for t in np.linspace(turns - 1, turns, 60)); M[:, 1] -= y0; e[:, 1] -= y0
    seam = ss(.55, .95, np.sin(b)) * ss(.9, .2, np.abs(np.cos(b) + .25)) * ss(.0, .12, th); C = C * (1 - .30 * seam[:, None] * [.6, 1, .8]); g = Geo().add((P * sc, I), mat, C, aux=(.12, 0, .5, 0))
    d = dp[:, None]; g.add((raw(M), J), 'nacre', lch(.93, .045, 30) * (1 - d) ** 1.5 + lch(.60, .115, 14) * (1 - (1 - d) ** 1.5)); m = max(8, int(12 * q)); g.add(sweep(raw(e), circle(.030 * sc * (1 + 1.6 * flare), m), closed=True, up=(1, 0, 0)), 'nacre', (.94, .035, 38), aux=(-.04, 0, .2, 0)); h = Geo(); return h.join(g, np.c_[rot([1, 0, 0], 24) @ rot([0, 1, 0], -40), [0, -.02, 0]])
def g_nautilus(q, c):
    P, I, u, v = nautilus(.62, 2.3, 3.0, .60, int(220 * max(q, .4)), int(34 * max(q, .5))); s = ss(.35, .8, np.sin(u * 95 + 2.0 * np.sin(2 * np.pi * v)) * .5 + .5) * ss(.98, .80, u) * ss(-.7, .2, -np.cos(2 * np.pi * v) + .9); a = tone(P, c[0], .015, .006, 6, 4, 2); b_ = tone(P, c[1], .02, .01, 6, 4, 5); C = a * (1 - s[:, None] * .85) + b_ * s[:, None] * .85; P = P - [0, P[:, 1].min() + .015, 0]; return Geo().add((P, I), 'nacre', C, aux=(.05, 0, .3, 0))
def g_cowrie(q, c):
    def f(U, V): a = 2 * np.pi * U; k = np.sin(np.pi * V); x = np.sin(a) * k * .34; y = np.cos(a) * k * .27; y = np.where(y < -.10, -.10 + (y + .10) * .3, y); return np.stack([x + .02 * np.sin(np.pi * V), y + .13, (V - .5) + .03 * np.sin(a) * k], -1)
    P, I = surf(f, int(80 * max(q, .4)), int(60 * max(q, .4)), cu=True); w = cell(P, 5.5, 9, .9); s = ss(.36, .26, w[:, 0]) * ss(.12, .2, P[:, 1]); C = tone(P, c[0], .02, .01, 8, 4, 1) * (1 - .55 * s[:, None]) + lch(*c[1]) * .55 * s[:, None]; return Geo().add((P, I), 'pearl_s', C, aux=(-.08, 0, .4, 0))
def g_dollar(q, c):
    """蛸の枕（サンドダラー）：五弁の花の浮彫り"""
    n, m = int(150 * max(q, .4)), int(40 * max(q, .4)); P, I = surf(lambda U, V: np.stack([np.sin(2 * np.pi * U) * V * .5, .0 * V, np.cos(2 * np.pi * U) * V * .5], -1), n, m, cu=True); a = np.arctan2(P[:, 0], P[:, 2]); r = np.hypot(P[:, 0], P[:, 2]) / .5; pet = np.exp(-(np.abs(np.sin(a * 2.5)) * r / .16 - .35) ** 2 * 9) * ss(.05, .2, r) * ss(.72, .55, r); y = .085 * np.sqrt(np.maximum(1 - r ** 2.4, 0)) + .008 * pet + .002 * fbm(P, 60, 2, 3); P[:, 1] = y; P = P * (1 + .015 * np.cos(5 * a))[:, None] ** np.array([1, 0, 1]); B = P * [1, 0, 1]; nn = len(P); C = tone(P, c[0], .015, .006, 5, 6, 1) * (1 - .22 * pet[:, None]); return Geo().add((np.concatenate([P, B]), np.concatenate([I, I[:, ::-1] + nn])), 'chalk', np.concatenate([C, C * .9]))
def g_star(q, c, arms=5, seed=0):
    n, m = int(200 * max(q, .35)), int(34 * max(q, .4)); P, I = surf(lambda U, V: (lambda a, k: np.stack([np.sin(a) * .5 * V * (.33 + .67 * k), .5 * .23 * np.cos(np.pi / 2 * V) ** .62 * (.40 + .60 * (1 - V) + .22 * k), np.cos(a) * .5 * V * (.33 + .67 * k)], -1))(2 * np.pi * U, np.abs(np.cos(np.pi * U * arms)) ** 1.8), n, m, cu=True); a = np.arctan2(P[:, 0], P[:, 2]); k = np.abs(np.cos(a * arms / 2)); r = np.hypot(P[:, 0], P[:, 2]) / .5; P = P @ np.eye(3); P[:, 1] += .010 * np.exp(-((1 - k) * r / .035) ** 2) * ss(1, .7, r) + .006 * ss(.35, .15, cell(P, 26, seed)[:, 0]) * ss(.95, .6, r); b_ = P[:, 1] * 0; P[:, 0] += .05 * np.sin(4 * P[:, 2] + seed); C = bands(P, np.exp(-((1 - k) * r / .10) ** 2) * .5, c[0], c[1], 1.0, seed, .7); nn = len(P); return Geo().add((np.concatenate([P, P * [1, -.12, 1]]), np.concatenate([I, I[:, ::-1] + nn])), 'coral', np.concatenate([C, C * .8]))
def g_urchin(q, c):
    """雲丹の殻：丸い器に縦の細い筋と粒の列"""
    n, m = int(200 * max(q, .35)), int(70 * max(q, .35)); P, I = surf(lambda U, V: np.stack([np.sin(2 * np.pi * U) * np.sin(np.pi * V) * .5, .30 - np.cos(np.pi * V) * .30, np.cos(2 * np.pi * U) * np.sin(np.pi * V) * .5], -1), n, m, cu=True); a = np.arctan2(P[:, 0], P[:, 2]); w = np.abs(np.sin(5 * a)); g = 1 + .035 * np.abs(np.sin(10 * a)) ** .6 * np.sin(np.pi * np.clip(P[:, 1] / .6, 0, 1)) ** .6 + .012 * np.abs(np.sin(20 * a)) * np.abs(np.sin(P[:, 1] * 70)); P = P * np.c_[g, g ** .3, g]; C = bands(P, w * .5, c[0], c[1], 1, 2, .7); return Geo().add((P, I), 'chalk', C)
def g_limpet(q, c):
    n, m = int(170 * max(q, .35)), int(30 * max(q, .4)); P, I = surf(lambda U, V: np.stack([np.sin(2 * np.pi * U) * V * .5 * (1 + .07 * np.abs(np.sin(2 * np.pi * U * 11))), .36 * (1 - V ** 1.25) + .012 * np.abs(np.sin(2 * np.pi * U * 11)), np.cos(2 * np.pi * U) * V * .42 * (1 + .07 * np.abs(np.sin(2 * np.pi * U * 11))) - .06 * (1 - V)], -1), n, m, cu=True); v = np.tile(np.linspace(0, 1, m), n); return Geo().add((P, I), 'chalk', bands(P, v, c[0], c[1], 5, 3, .6))
def g_cone(q, c):
    """芋貝：逆さの円錐に波の模様"""
    P, I = lathe([(.01, 0), (.05, .03), (.12, .22), (.20, .55), (.245, .80), (.24, .86), (.16, .92), (.13, .925), (.09, .97), (.05, .975), (.01, 1.02)], int(70 * max(q, .4)), sub=int(80 * max(q, .4))); a = np.arctan2(P[:, 0], P[:, 2]); z = np.sin(P[:, 1] * 34 + 2.2 * np.sin(5 * a + 3 * fbm(P, 5, 2, 1))); s = ss(.2, .6, z) * ss(.90, .8, P[:, 1]); C = tone(P, c[0], .02, .008, 6, 4, 2) * (1 - .7 * s[:, None]) + lch(*c[1]) * .7 * s[:, None]; g = Geo().add((P, I), 'pearl_s', C, aux=(0, 0, .5, 0)); h = Geo(); return h.join(g, np.c_[rot([1, 0, 0], 90 - 6), [0, .19, -.5]])
def g_pearl(q, c): P, I = ellip((0, .5, 0), (.5, .495, .5), int(96 * max(q, .3)), int(56 * max(q, .3))); return Geo().add((P + .004 * fbm(P, 3, 2, 1)[:, None] * P, I), 'pearl_s', (.95, .02, 30))
def g_twig(q, c, seed=0):
    """珊瑚の欠片：横たわる小枝"""
    rg = np.random.default_rng(seed); br = branch(rg, (0, .06, .42), (0, .02, -1), .30, .058, 3 if q > .5 else 2, (2, 2), (24, 48), (.68, .86), .78, 12, .0, flat=(0, 1, 0)); br = [(p * [1, 1, 1], r, k) for p, r, k in br]
    if q > .5: P, I = skin(br, .011, .7); k = P[:, 2]
    else: P, I, _ = tubes(br, 7)
    P = P + normals(P, I) * (.006 * fbm(P, 24, 2, 2))[:, None]; d = np.min([np.linalg.norm(P - b[0][-1], axis=1) for b in br if b[2] >= (3 if q > .5 else 2)], 0); w = ss(.16, .02, d)[:, None]; return Geo().add((P, I), 'coral', tone(P, c[0], .025, .012, 8, 5, 2) * (1 - w) + lch(*c[1]) * w)
def g_pebble(q, c, seed=0):
    P, I = ellip((0, 0, 0), .5, int(64 * max(q, .3)), int(40 * max(q, .3))); r = np.random.default_rng(seed).uniform(.6, 1.0, 3) * [1, .62, .85]; P = P * r * (1 + .22 * fbm(P + seed * 9, 1.6, 3, seed))[:, None]; P[:, 1] -= P[:, 1].min() + .06; return Geo().add((P, I), 'rock', bands(P, P[:, 1] + .3 * P[:, 0], c[0], c[1], 3, seed, .5, .4))
def g_glasspeb(q, c, seed=0): P, I = ellip((0, 0, 0), .5, int(60 * max(q, .3)), int(36 * max(q, .3))); P = P * [1, .42, .72] * (1 + .16 * fbm(P + 4 * seed, 1.5, 2, seed))[:, None]; P[:, 1] -= P[:, 1].min() + .05; return Geo().add((P, I), 'aqua', None)
def g_sprig(q, c, seed=0, n=16, H=1.0):
    """短い海草の株：厚みのあるリボンの葉"""
    rg = np.random.default_rng(seed); g = Geo()
    for i in range(int(n * (1 if q > .5 else .7))):
        a = rg.uniform(0, 6.28); h = H * rg.uniform(.45, 1.0); t = np.linspace(0, 1, 18 if q > .5 else 8); b_ = rg.uniform(.10, .42); o = rg.uniform(-.10, .10, 2); d = np.array([np.sin(a), 0, np.cos(a)]); p = np.stack([o[0] + d[0] * b_ * t ** 1.8 * h + .05 * t * np.sin(5 * t + a), h * (t - .22 * t ** 2.5) - .03, o[1] + d[2] * b_ * t ** 1.8 * h + .05 * t * np.cos(4 * t + a)], 1); w = .040 * h * np.sin(np.pi * np.clip(t * .86 + .12, 0, 1)) ** .7; L = rg.normal(0, .03); P, I = sweep(p, np.array([[-1, 0], [-.5, .10], [0, .02], [.5, .10], [1, 0], [0, -.14]]), scale=np.maximum(w, .002), mode='pt', twist=a + 1.2 * t); C = lch(np.clip(c[0][0] + L + .16 * np.clip(P[:, 1], 0, 1), .2, .92), c[0][1], c[0][2] + 8 * L * 30); g.add((P, I), 'weed', C)
    return g
def g_tube(q, c, seed=0):
    """白い管貝の束：波打つ細い管が縁石に付く"""
    rg = np.random.default_rng(seed); g = Geo()
    for i in range(7): a = rg.uniform(0, 6.28); L = rg.uniform(.5, 1.0); t = np.linspace(0, 1, 26); p = np.stack([.45 * t * np.sin(a) * L + .05 * np.sin(9 * t + i), .04 + .42 * L * t ** 2.2, .45 * t * np.cos(a) * L + .05 * np.cos(8 * t + i)], 1); r = .035 + .022 * t; P, I = tube(p, r * (1 + .06 * np.sin(t * 60)), 14 if q > .5 else 7); g.add((P, I), 'chalk', tone(P, c[0], .02, .01, 8, 6, i))
    return g
def g_crab(q, shell, sc, body=(.76, .115, 34)):
    """ヤドカリ：貝を背負い、+z へ歩く。長さおよそ 1"""
    g = Geo(); g.join(shell, sc); T = lambda p, r, n=12: tube(spline(np.array(p, float), 14), np.interp(np.linspace(0, 1, 14), np.linspace(0, 1, len(r)), r), n); cl = lambda P, L=0: tone(P, (body[0] + L, body[1], body[2]), .02, .01, 6, 9, 3)
    P, I = ellip((0, .20, .30), (.105, .085, .16), 30, 20); g.add((P, I), 'coral', cl(P))
    for s in (-1, 1):
        for k, (a, l) in enumerate(((62, .40), (92, .42))): d = np.array([s * np.sin(np.radians(a)), 0, np.cos(np.radians(a))]); P, I = T([np.array([s * .06, .19, .30 - .05 * k]), np.array([0, .27, .30 - .05 * k]) + d * l * .5, np.array([0, .13, .30 - .05 * k]) + d * l * .85, np.array([0, .0, .30 - .05 * k]) + d * l], [.026, .030, .020, .007]); g.add((P, I), 'coral', cl(P, .03) * (1 - .25 * ss(.15, .0, P[:, 1:2])))
        P, I = T([[s * .06, .19, .42], [s * .16, .20, .50], [s * .13, .15, .60]], [.028, .034, .034]); g.add((P, I), 'coral', cl(P)); k = 1.25 if s > 0 else 1.0
        for u, v in ((.030, .16), (-.026, .14)): P, I = ellip((s * .10 + u * k, .15 + .012 * np.sign(u), .67), (.030 * k, .036 * k, .085 * k), 20, 14, rot([0, 1, 0], np.sign(u) * 9)); g.add((P, I), 'coral', cl(P, .05))
        P, I = T([[s * .035, .25, .42], [s * .055, .33, .46], [s * .06, .37, .47]], [.012, .010, .012], 8); g.add((P, I), 'coral', cl(P, .06)); g.add(ellip((s * .06, .39, .475), .024, 18, 12), 'pearl_s', (.20, .03, 280)); P, I = T([[s * .02, .24, .45], [s * .10, .32, .66], [s * .22, .30, .88]], [.006, .004, .002], 6); g.add((P, I), 'coral', cl(P, .05))
    return g
CC = dict(rose=((.91, .035, 40), (.78, .100, 15)), peach=((.92, .040, 70), (.82, .090, 45)), lilac=((.90, .035, 330), (.72, .085, 305)), cream=((.93, .025, 80), (.84, .060, 70)), aqua=((.90, .035, 180), (.76, .070, 205)), gold=((.92, .040, 85), (.76, .095, 65)), coral=((.90, .045, 40), (.72, .140, 28)))
def small():
    """小物の目録：名前 → (彫る関数(q), 大きさの中央値(m), 沈み, 出現の重み, 傾きの幅)"""
    D = {}; add = lambda n, f, s, sink, w, tl=8: D.__setitem__(n, (f, s, sink, w, tl))
    for i, k in enumerate(('rose', 'peach', 'lilac', 'cream')): add('帆立_' + k, lambda q, k=k: g_scallop(q, CC[k]), .115, .02, 1.5, 12)
    add('仰向け帆立と真珠', lambda q: g_cup(q, CC['peach']), .15, .06, .45, 6); add('口開き貝', lambda q: g_pair(q, CC['rose']), .14, .05, .4, 6)
    for k, t, r in (('gold', 10, .12), ('lilac', 7, .17), ('cream', 13, .09)): add('錐貝_' + k, lambda q, k=k, t=t, r=r: g_turret(q, CC[k], t, r), .16, .035, 1.0, 5)
    for k in ('peach', 'aqua', 'coral'): add('さざえ_' + k, lambda q, k=k: g_turban(q, CC[k]), .095, .05, .8, 14)
    add('法螺貝', lambda q: g_turban(q, CC['peach'], 1.62, 1.12, 7, 0., .34, .46, .55, rib=.012, asp=1.22, canal=.55, fine=1.8), .20, .05, .35, 6); add('刺さざえ', lambda q: g_turban(q, CC['lilac'], 1.9, .75, 5, .55, .15), .12, .04, .45, 10)
    add('鸚鵡貝', lambda q: g_nautilus(q, CC['coral']), .19, .03, .30, 4)
    for k in ('gold', 'rose'): add('宝貝_' + k, lambda q, k=k: g_cowrie(q, (CC[k][0], (.62, .10, 45 if k == 'gold' else 350))), .075, .04, .9, 10)
    add('花の殻', lambda q: g_dollar(q, CC['cream']), .11, .015, .9, 8)
    for i, k in enumerate(('coral', 'lilac', 'gold')): add('海星_' + k, lambda q, k=k, i=i: g_star(q, ((CORALS[[0, 6, 5][i]]), (.86, .07, [50, 330, 85][i])), 5, i), .17, .01, .7, 5)
    add('雲丹の殻_rose', lambda q: g_urchin(q, CC['rose']), .08, .05, .6, 14); add('雲丹の殻_aqua', lambda q: g_urchin(q, CC['aqua']), .07, .05, .5, 14); add('笠貝', lambda q: g_limpet(q, CC['gold']), .06, .02, 1.1, 14); add('芋貝', lambda q: g_cone(q, CC['coral']), .12, .03, .7, 6)
    add('真珠', lambda q: g_pearl(q, None), .040, .12, 1.8, 0); 
    for i in range(3): add(f'珊瑚の欠片{i}', lambda q, i=i: g_twig(q, (CORALS[[1, 3, 8][i]], (.93, .04, [10, 60, 340][i])), i + 3), .19, .01, .8, 9)
    for i in range(3): add(f'小石{i}', lambda q, i=i: g_pebble(q, (((.76, .035, [50, 300, 210][i])), (.86, .03, 70)), i), .10, .10, 1.8, 12)
    add('海の硝子', lambda q: g_glasspeb(q, None), .055, .08, .6, 8); add('管貝', lambda q: g_tube(q, CC['cream']), .13, .02, .25, 4)
    for i in range(3): add(f'海草の株{i}', lambda q, i=i: g_sprig(q, ([(.76, .060, 168), (.80, .065, 135), (.74, .055, 200)][i],), i, 15 + 3 * i), .24, .0, 1.1, 4)
    return D

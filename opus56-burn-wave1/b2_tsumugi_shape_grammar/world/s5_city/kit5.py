"""都市の道具：部品の中へさらに文法で彫り込む袋 Bake と、窓・戸・露台・瓦・柱・頂飾りなどの小さな造作（すべて実体、寸法はメートル、+z が表）。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.layout import *
from world.palette import *
from scipy.ndimage import gaussian_filter1d, maximum_filter1d
# ---- 街区ごとの色 (L,C,h)。a=都心 象牙と金 / b=斜面 桃と薔薇 / c=左の谷 水色と藤 / d=下町 蜜と珊瑚
ST = dict(
 a=dict(wall=(.915, .034, 62), base=(.86, .042, 48), trim=(.94, .028, 72), roof=(.690, .118, 66), roof2=(.720, .085, 214), leaf=(.62, .075, 210), pave=(.825, .030, 75)),
 b=dict(wall=(.895, .046, 40), base=(.84, .052, 28), trim=(.94, .026, 62), roof=(.610, .140, 8), roof2=(.780, .110, 42), leaf=(.62, .085, 345), pave=(.815, .040, 40)),
 c=dict(wall=(.895, .036, 222), base=(.83, .046, 250), trim=(.94, .022, 240), roof=(.590, .115, 292), roof2=(.720, .088, 226), leaf=(.60, .085, 290), pave=(.815, .032, 250)),
 r=dict(wall=(.835, .078, 16), base=(.77, .080, 10), trim=(.935, .030, 42), roof=(.500, .150, 6), roof2=(.70, .120, 42), leaf=(.48, .085, 345), pave=(.80, .045, 30)),      # 薔薇の街（中の暗さ）
 g=dict(wall=(.755, .076, 338), base=(.68, .082, 332), trim=(.925, .028, 345), roof=(.425, .125, 334), roof2=(.68, .110, 24), leaf=(.42, .085, 200), pave=(.79, .035, 320)),   # 葡萄の街（一番暗い）
 h=dict(wall=(.800, .072, 180), base=(.72, .076, 192), trim=(.940, .024, 130), roof=(.470, .098, 194), roof2=(.73, .120, 52), leaf=(.52, .090, 22), pave=(.82, .030, 180)),   # 青磁の街（冷たい中間）
 e=dict(wall=(.905, .034, 312), base=(.84, .046, 300), trim=(.94, .022, 330), roof=(.620, .125, 336), roof2=(.755, .090, 192), leaf=(.58, .090, 200), pave=(.815, .032, 300)),      # 藤壁に桃屋根（左の谷の相方）
 f=dict(wall=(.930, .024, 62), base=(.86, .040, 40), trim=(.945, .024, 70), roof=(.665, .148, 32), roof2=(.720, .092, 196), leaf=(.58, .095, 205), pave=(.825, .032, 55)),      # 白壁に珊瑚屋根（斜面の街の相方）
 d=dict(wall=(.905, .046, 58), base=(.84, .050, 52), trim=(.94, .030, 82), roof=(.670, .135, 46), roof2=(.745, .092, 176), leaf=(.62, .085, 195), pave=(.815, .040, 58)))
def cat(L):
    """(P,I,mat,C) の列 → まとめた配列"""
    o = 0; V, F, C, S, m = [], [], [], [], []
    for P, I, q, c in L:
        if q not in m: m.append(q)
        V.append(P); F.append(I + o); C.append(c); S.append(np.full(len(I), m.index(q), np.uint8)); o += len(P)
    return np.concatenate(V), np.concatenate(F), np.concatenate(C), np.concatenate(S), m
class Bake:
    """Grammar に Bag の代わりに渡す袋。put した造作を変換して1枚の網へ焼き込む＝一軒まるごとの部品"""
    def __init__(s, st, rg, lit=.32): s.st, s.rg, s.lit, s.lib, s.raw, s.log, s.tail = ST[st], rg, lit, {}, [], {}, {}
    def make(s, name, f):
        """造作は初めて使うときに一度だけ彫る"""
        if name not in s.lib: s.lib[name] = cat(f())
        return name
    def has(s, n): return n in s.lib
    def put(s, name, M, tint=None):
        P, I, C, S, m = s.lib[name]; M = np.asarray(M, float).reshape(-1, 3, 4)
        for k, X in enumerate(M):
            c = C if tint is None else C * np.broadcast_to(tint, (len(M), 3))[k]; s.raw.append((xf(P, X), I if np.linalg.det(X[:, :3]) > 0 else I[:, ::-1], S, m, c))
    def add(s, PI, mat='pearl', col=None, M=None, rough=0):
        P = np.asarray(PI[0], float); I = np.asarray(PI[1], np.int64)
        if M is not None: P = xf(P, M)
        c = s.st[col] if isinstance(col, str) else col; c = np.broadcast_to(lch(*c), (len(P), 3)) if c is not None and np.ndim(c) == 1 else (np.ones((len(P), 3)) if c is None else np.asarray(c)); s.raw.append((P, I, np.zeros(len(I), np.uint8), [mat], c)); return s
    @property
    def tris(s): return sum(len(r[1]) for r in s.raw)
    def save(s, name, deg=38):
        g = Geo(); o = 0; ms = []; V, F, C, S = [], [], [], []
        for P, I, q, m, c in s.raw:
            for x in m:
                if x not in ms: ms.append(x)
            V.append(P); F.append(I + o); C.append(c); S.append(np.array([ms.index(x) for x in m], np.uint8)[q]); o += len(P)
        P, I, C, S = map(np.concatenate, (V, F, C, S)); H = P[:, 1].max(); w = np.isin(np.arange(len(P)), I[np.isin(S, [ms.index(x) for x in ms if x not in ('gold', 'rosegold', 'window', 'windowc', 'lamp')])].ravel())
        t = tone(P, (.9, .03, 60), .022, .006, 7, .16, 3) / lch(.9, .03, 60); age = 1 - (.16 * ss(1.6, 0, P[:, 1]) * (.5 + 1.0 * np.abs(fbm(P, .5, 3, 9))))[:, None] * np.array([1.0, .8, .62]); C = np.where(w[:, None], C * t * age, C)     # 大きな濃淡と、足元の年季
        P2, I2, N, C2, k = crease(P, I, deg, C); S = S[k]; mesh(name, P2, I2, N=N, C=np.clip(C2, 1e-4, 1.0), S=S if len(ms) > 1 else None); s.size = (P.min(0), P.max(0)); return dict(file=name, mats=ms, n=len(I2)) if len(ms) > 1 else dict(file=name, mat=ms[0], n=len(I2))
# ---------- 小さな造作（(P,I,物質,色) の列を返す）
def col_(c, P): return np.broadcast_to(lch(*c), (len(P), 3))
def it(PI, mat, c, M=None): P = np.asarray(PI[0], float); P = xf(P, M) if M is not None else P; return (P, np.asarray(PI[1], np.int64), mat, col_(c, P))
def ball(r=1., n=12, m=8): a = np.linspace(-np.pi / 2, np.pi / 2, m); return lathe(np.stack([np.maximum(np.cos(a), 1e-3) * r, np.sin(a) * r], 1), n)
def fan(R=1., ribs=9, th=.06, k=4, nv=9, span=168, dome=.26):
    """立てて使う帆立貝の飾り板（表裏と縁のある実体）。要が原点、+y へ開き +z へ膨らむ"""
    nu = ribs * k + 1; a = np.radians(span) / 2; U, V = np.meshgrid(np.linspace(0, 1, nu), np.linspace(.02, 1, nv), indexing='ij'); w = np.abs(np.sin(U * ribs * np.pi)) ** .8; r = R * V ** .9 * (1 + .055 * w * V ** 3) * (1 - .10 * np.abs(2 * U - 1) ** 3); t = (2 * U - 1) * a
    z = dome * R * np.sin(np.pi * np.clip(V * .84 + .05, 0, 1)) * (1 - .55 * np.abs(2 * U - 1) ** 2.2) + .055 * R * (w - .5) * V; G = np.stack([np.sin(t) * r, np.cos(t) * r, z], -1); I = tri_grid(nu, nv)[:, ::-1]; n = nu * nv; q = np.arange(n).reshape(nu, nv); b = np.concatenate([q[0], q[1:, -1], q[-1, ::-1][1:]]); E = np.concatenate([np.stack([b[:-1], b[1:], b[1:] + n], 1), np.stack([b[:-1], b[1:] + n, b[:-1] + n], 1)])
    B = G.copy(); B[..., 2] -= th * R; return np.concatenate([G.reshape(-1, 3), B.reshape(-1, 3)]), np.concatenate([I, I[:, ::-1] + n, E]), np.tile(w.ravel(), 2), np.tile(V.ravel(), 2)
def fanpart(R, st, ribs=9, c='trim', c2='roof', k=4, nv=9, **kw):
    P, I, w, v = fan(R, ribs, k=k, nv=nv, **kw); a, b = lch(*st[c]), lch(*st[c2]); q = ss(.30, 1., v)[:, None] * (.35 + .65 * (1 - w))[:, None]; return (P, I, 'pearl', a * (1 - q) + b * q)
def frameprof(a, d): return np.array([(-a, 0), (-a, d * .6), (-a * .55, d), (a * .10, d), (a * .22, d * .62), (a * .22, 0)])
PANE = dict(lit=('window', (.80, .120, 62)), cool=('windowc', (.93, .05, 190)), dark=('s5_pane', (.42, .060, 232)))
S5MATS = dict(s5_pane=dict(col=[1, 1, 1], rough=.10, f0=.10, nacre=.35, film=.44, film_f=.12, film_v=.35), s5_milk=dict(col=[1, 1, 1], rough=.14, rough2=.05, mix2=.6, f0=.09, nacre=.9, film=.45, film_f=.25, film_v=.30, sheen=[.06, .07, .08]))   # 窓の硝子／真珠色の水路の水
def window(st, w=1., h=1.9, kind='point', pane='dark', hood=False, n=11, mull=1, bars=2):
    """窓：硝子の面・二段の枠・組子・窓台（持送り付き）・貝の庇"""
    a = arch(w, h, .56, kind, n); L = []; m, c = PANE[pane]; pg = a[:, :2]; pg = pg[np.r_[True, np.linalg.norm(np.diff(pg, axis=0), axis=1) > 1e-4]]; T = earcut(pg); P = np.c_[pg, np.full(len(pg), .035)]; L.append((P, T, m, col_(c, P))); L.append(it(sweep(a, frameprof(.13 * min(w, 1.5) ** .5 + .03, .20), up=(0, 0, 1)), 'pearl', st['trim']))
    for i in range(mull): x = w * ((i + 1) / (mull + 1) - .5); L.append(it(box(.055, h * (.985 - .42 * abs(2 * x / w)), .07), 'pearl', st['trim'], TRS([x, 0, .07])))
    for i in range(bars): L.append(it(box(w * .98, .05, .06), 'pearl', st['trim'], TRS([0, h * .60 * (i + 1) / bars, .07])))
    L.append(it(box(w + .50, .12, .36, .03), 'pearl', st['trim'], TRS([0, -.12, .12])))
    for x in (-1, 1): L.append(it(box(.13, .22, .24, .03), 'pearl', st['base'], TRS([x * w * .40, -.34, .09])))
    if hood: L.append((*[(q := fanpart(w * .60, st, 7, k=3, nv=6))][0][:1], q[1], q[2], q[3])); L[-1] = (xf(q[0], np.c_[rot([1, 0, 0], 38), [0, h * .985, .02]]), q[1], q[2], q[3])
    return L
def porthole(st, r=.5, pane='dark'):
    """丸窓：真珠の縁飾りの玉つき"""
    m, c = PANE[pane]; t = np.arange(20) * 2 * np.pi / 20; P = np.c_[np.r_[0, np.cos(t) * r], np.r_[0, np.sin(t) * r], np.full(21, .04)]; I = np.stack([0 * t.astype(int), 1 + np.arange(20), 1 + (np.arange(20) + 1) % 20], 1); L = [(P, I, m, col_(c, P))]; ring = np.c_[np.cos(t) * r, np.sin(t) * r, 0 * t + .06]; L.append(it(sweep(ring, circle(.10, 7) * [1, 1.25], closed=True, up=(0, 0, 1)), 'pearl', st['trim']))
    for k in range(4): L.append(it(box(.045, r * .95, .05), 'pearl', st['trim'], np.c_[rot([0, 0, 1], 90 * k), [0, 0, .06]]))
    for k in range(8): L.append(it(ball(.075, 8, 6), 'pearl_s', (.95, .02, 60), TRS([np.cos(k * np.pi / 4) * (r + .16), np.sin(k * np.pi / 4) * (r + .16), .06])))
    return L
def door(st, w=1.3, h=2.6, kind='ogee', steps=3, canopy=True, lampy=True):
    """戸口：二重の枠・貝模様の扉・把手・踏み段・帆立貝の庇・軒燈"""
    a = arch(w, h, .60, kind, 15); L = []; pg = a[:, :2]; pg = pg[np.r_[True, np.linalg.norm(np.diff(pg, axis=0), axis=1) > 1e-4]]; P = np.c_[pg, np.full(len(pg), .05)]; L.append((P, earcut(pg), 'pearl', col_(st['leaf'], P))); L += [it(sweep(a * [1.0, 1.0, 1], frameprof(.17, .26), up=(0, 0, 1)), 'pearl', st['trim']), it(sweep(a * [1 + .52 / w, 1 + .28 / h, 1], frameprof(.12, .16), up=(0, 0, 1)), 'pearl', st['base'])]
    for x in (-.25, .25): L.append(it(box(w * .34, h * .26, .05, .02), 'pearl', (st['leaf'][0] + .08, *st['leaf'][1:]), TRS([x * w, h * .08, .06]))); L.append(it(box(w * .34, h * .26, .05, .02), 'pearl', (st['leaf'][0] + .08, *st['leaf'][1:]), TRS([x * w, h * .38, .06]))); L.append(it(ball(.055, 8, 6), 'gold', (.95, .02, 80), TRS([x * .18 * w, h * .37, .12])))
    L.append(it(box(.05, h * .93, .06), 'pearl', st['trim'], TRS([0, 0, .06])))
    for i in range(steps): L.append(it(box(w + .7 + .5 * i, .17, .34 * (i + 1) + .2, .03), 'pearl', st['trim'], TRS([0, -.17 * (i + 1), (.34 * (i + 1) + .2) / 2])))
    if canopy:
        q = fanpart(w * .86, st, 9, k=4, nv=8); L.append((xf(q[0], np.c_[rot([1, 0, 0], 52), [0, h * 1.04, .0]]), q[1], q[2], q[3]))
        for x in (-1, 1): L.append(it(tube(spline(np.array([[x * w * .58, h * .80, .05], [x * w * .60, h * .86, .45], [x * w * .56, h * 1.02, .85]]), 6), [.05, .045, .04, .04, .035, .03], 6), 'gold', (.95, .02, 80)))
    if lampy:
        for x in (-1, 1): L.append(it(ball(.13, 10, 7), 'lamp', (.95, .05, 76), TRS([x * (w * .5 + .52), h * .66, .30]))); L.append(it(tube(np.array([[x * (w * .5 + .52), h * .58, 0], [x * (w * .5 + .52), h * .57, .26], [x * (w * .5 + .52), h * .62, .30]]), .028, 5), 'gold', (.95, .02, 80)))
    return L
def baluster(st, h=.86, n=6): return it(lathe(np.array([(.085, 0), (.085, .08), (.045, .14), (.088, .34), (.05, .60), (.045, .72), (.08, .80), (.08, h)]), n), 'pearl', st['trim'])
def railing(st, path, h=.95, step=.36, closed=False, rail=.075):
    """手すり：線に沿って子柱を along で並べ、笠木と地覆を通す"""
    p = np.asarray(path, float); P = np.concatenate([p, p[:1]]) if closed else p; L = []; b = baluster(st, h - .06)
    for q in along(P, step): L.append((xf(b[0], np.c_[q.R, q.o]), b[1], b[2], b[3]))
    pr = np.array([(-rail, -.055), (rail, -.055), (rail * 1.15, 0), (rail * .7, .055), (-rail * .7, .055), (-rail * 1.15, 0)]); L.append(it(sweep(p + [0, h, 0], pr, closed=closed), 'pearl', st['trim'])); L.append(it(sweep(p + [0, .04, 0], pr * [1.1, .8], closed=closed), 'pearl', st['trim'])); return L
def balcony(st, w=2.4, d=1.0, round_=True):
    """露台：弧を描く床版・持送り・手すり"""
    t = np.linspace(0, 1, 9); x = (2 * t - 1) * w / 2; z = d * (1 - np.abs(2 * t - 1) ** (3.2 if round_ else 14)) + .02; pl = np.concatenate([[[-w / 2, 0]], np.stack([x, z], 1), [[w / 2, 0]]]); pl = pl[np.r_[True, np.linalg.norm(np.diff(pl, axis=0), axis=1) > 1e-3]]; V, I = extrude(pl, .20, .04); L = [it((V, I), 'pearl', st['trim'], TRS([0, -.20, 0]))]; p = np.c_[pl[:, 0] * .95, 0 * pl[:, 0], np.maximum(pl[:, 1] - .09, .02)]
    L += railing(st, p, .92, .34)
    for q in (-.36, 0, .36) if w > 2.8 else (-.33, .33): L.append(it(sweep(spline(np.array([[q * w, -.95, .02], [q * w, -.60, .10], [q * w, -.32, d * .42], [q * w, -.24, d * .78]]), 7), np.array([(-.09, -.08), (.09, -.08), (.09, .08), (-.09, .08)]), scale=np.linspace(.7, 1.15, 7)), 'pearl', st['base']))
    return L
def finial(st, h=1.8, r=.26, flag=False):
    """頂の飾り：金の受け皿と真珠と針"""
    L = [it(lathe(np.array([(r * 1.1, -.12 * h), (r * .95, 0), (r * .35, .10 * h), (r * .30, .22 * h), (r * .75, .27 * h), (r * .8, .30 * h)]), 12), 'gold', (.95, .02, 80)), it(ball(r, 14, 10), 'pearl_s', (.96, .018, 40), TRS([0, .30 * h + r * .85, 0])), it(lathe(np.array([(r * .22, .30 * h + r * 1.8), (r * .30, .30 * h + r * 2.0), (.03, .62 * h + r), (.012, h + r)]), 8), 'gold', (.95, .02, 80))]
    if flag: L += banner(st, .30 * h + r * 2 + .3, 1.5, .55)
    return L
def banner(st, y=1.4, l=1.6, h=.6, c='roof'):
    """潮になびく旗（厚みとうねりのある実体）"""
    U, V = np.meshgrid(np.linspace(0, 1, 13), np.linspace(0, 1, 5), indexing='ij'); k = 1 - .55 * U * (np.abs(2 * V - 1) < .3) * 0; z = .16 * l * np.sin(U * 7.0) * U; H = h * (1 - .45 * U); G = np.stack([U * l, y + (V - .5) * H - .10 * l * U ** 2, z], -1); I = tri_grid(13, 5); B = G + [0, 0, .035]; n = 65; q = np.arange(n).reshape(13, 5); b = np.concatenate([q[0], q[1:, -1], q[-1, ::-1][1:], q[::-1, 0][1:]]); E = np.concatenate([np.stack([b[:-1], b[1:], b[1:] + n], 1), np.stack([b[:-1], b[1:] + n, b[:-1] + n], 1)]); return [it((np.concatenate([G.reshape(-1, 3), B.reshape(-1, 3)]), np.concatenate([I, I[:, ::-1] + n, E])), 'pearl', st[c]), it(tube(np.array([[0, y - h, 0], [0, y + h * .75, 0]]), .035, 6), 'gold', (.95, .02, 80))]
def column(st, h=3., r=.2, n=12, flute=0):
    y = np.array([0, .10, .11, .17, .22, .30, h * .5, h - .42, h - .38, h - .30, h - .08, h]); R = np.array([1.5, 1.5, 1.25, 1.36, 1.1, 1.0, .97, .84, 1.0, 1.05, 1.55, 1.6]) * r; g = lathe(np.stack([R, y], 1), max(n, 24) if flute else n, mod=(lambda th, k: 1 - .06 * np.abs(np.cos(flute / 2 * th)) ** .7 * (k > .1) * (k < .9)) if flute else None); return [it(g, 'pearl', st['trim']), it(box(r * 3.3, .09, r * 3.3, .02), 'pearl', st['trim'], TRS([0, h, 0]))]
def planter(st, rg, s=1.):
    """鉢植えの珊瑚"""
    c = CORALS[rg.integers(len(CORALS))]; L = [it(lathe(np.array([(.16, 0), (.22, .05), (.30, .28), (.36, .34), (.30, .34), (.05, .30)]) * s, 10), 'pearl', st['roof2'])]; br = branch(rg, (0, .28 * s, 0), (0, 1, 0), .22 * s, .035 * s, 2, (3, 4), (25, 45), seg=2); v, i, _ = tubes(br, 5); L.append(it((v, i), 'coral', c)); return L
# ---------- 屋根瓦：貝の鱗を面に葺く
def scale_tpl(m=4, k=4):
    """鱗1枚の雛形：u=-.5...5、v=0(上端)..1(先端、丸い)、中央が反り、先は厚みの分だけ垂れる"""
    U, V = np.meshgrid(np.linspace(-1, 1, m + 1), np.linspace(0, 1, k + 1), indexing='ij'); e = np.sqrt(np.maximum(1 - np.clip((V - .45) / .55, 0, 1) ** 2, 0)); wv = .5 * np.where(V > .45, .18 + .82 * e, 1); X = np.stack([U * wv, V, .30 * (1 - U ** 2) * (.4 + .6 * V)], -1); D = X[:, -1:].copy(); D[..., 2] = -.25; X = np.concatenate([X, D], 1); return X.reshape(-1, 3), tri_grid(m + 1, k + 2)
_TP = scale_tpl()
def tiles(P, X, D, N, w, l, st_c, rg, th=.13, jit=.035, drop=0.0, c2=None):
    """鱗を一度に葺く。P=上端の中心(n,3)、X=横、D=下り、N=面の法線、w/l=幅と長さ (n,)"""
    T, F = _TP; n = len(P); k = rg.random(n) >= drop; P, X, D, N = P[k], X[k], D[k], N[k]; w = np.broadcast_to(w, (n,))[k]; l = np.broadcast_to(l, (n,))[k]; c2 = None if c2 is None else c2[k]; n = len(P); t = th * np.minimum(w, .9); V = P[:, None] + X[:, None] * (T[None, :, :1] * w[:, None, None]) + D[:, None] * (T[None, :, 1:2] * l[:, None, None]) + N[:, None] * ((T[None, :, 2:] * .9 + T[None, :, 1:2] * .55) * t[:, None, None]); I = (F[None] + np.arange(n)[:, None, None] * len(T)).reshape(-1, 3); L, C, h = st_c if c2 is None else c2.T; c = lch(np.clip(L + rg.normal(0, jit, n), .3, .95), np.maximum(C + rg.normal(0, .012, n), .012), h + rg.normal(0, 7, n)); return V.reshape(-1, 3), I, np.repeat(c, len(T), 0)
def roof_rev(prof, st, rg, w=.62, c='roof', c2=None, n=None, core=True, a=(0, 360), lift=.03, drop=.004):
    """回転体の屋根：prof=[(r,y)...]（軒→頂）の輪郭に鱗を段々に葺く。c2 を与えると頂へ向けて色が移る"""
    p = np.asarray(prof, float); p = spline(np.c_[p, 0 * p[:, :1]], 80)[:, :2]; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; l = w * .78; m = max(3, int(s[-1] / l)); out = []; A = np.radians(a[1] - a[0]); Q = []
    for i in range(m):
        s0 = min((i + 1.25) * s[-1] / m, s[-1]); r0, y0 = (np.interp(s0, s, p[:, j]) for j in (0, 1)); s1 = i * s[-1] / m; r1, y1 = (np.interp(s1, s, p[:, j]) for j in (0, 1)); k = max(5, int(np.ceil(A * max(r1, .12) / w)))
        if r1 < .1: continue
        th = np.radians(a[0]) + (np.arange(k) + .5 * (i % 2) + .25) * A / k; q = np.array([r1 - r0, y1 - y0]); L = np.linalg.norm(q); q = q / L; o = np.stack([np.sin(th), 0 * th, np.cos(th)], 1); X = np.stack([np.cos(th), 0 * th, -np.sin(th)], 1); D = o * q[0] + [0, q[1], 0]; N = o * -q[1] + np.array([0, q[0], 0]); Q.append((o * r0 + [0, y0, 0] + N * lift, X, D, N, np.full(k, A * r1 / k * 1.10), np.full(k, L * 1.04), np.full(k, i / m)))
    P, X, D, N, W, L, K = (np.concatenate(q) for q in zip(*Q)); cc = None if c2 is None else np.array(st[c]) + (np.array(st[c2]) - np.array(st[c])) * ss(.35, 1, K)[:, None]; v, i, c_ = tiles(P, X, D, N, W, L, st[c], rg, drop=drop, c2=cc); out.append((v, i, 'pearl', c_))
    if core: out.append(it(lathe(p[::4] if len(p) > 40 else p, 32), 'pearl', st['base']))
    return out
def roof_plane(prof, x0, x1, st, rg, w=.62, c='roof', drop=.004, trimx=None, inv=False):
    """押し出しの屋根：prof=[(z,y)...]（軒→棟）を x0..x1 へ。trimx(段の割合)->端の引っ込み（寄棟）"""
    p = np.asarray(prof, float); p = spline(np.c_[p, 0 * p[:, :1]], 50)[:, :2] if len(p) > 2 else p; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; l = w * .78; m = max(2, int(round(s[-1] / l))); Q = []
    for i in range(m):
        s0 = min((i + 1.25) * s[-1] / m, s[-1]); z0, y0 = (np.interp(s0, s, p[:, j]) for j in (0, 1)); s1 = i * s[-1] / m; z1, y1 = (np.interp(s1, s, p[:, j]) for j in (0, 1)); e = trimx(i / m) if trimx else 0; a, b = x0 + e, x1 - e
        if b - a < .2: continue
        k = max(1, int(round((b - a) / w))); x = a + (np.arange(k) + .5) * (b - a) / k + (.25 if i % 2 else -.25) * (b - a) / k * .9; q = np.array([z1 - z0, y1 - y0]); L = np.linalg.norm(q); q = q / L; sg = np.sign(q[0]) or 1.; D = np.tile([0, q[1], q[0]], (k, 1)); N = np.tile([0, abs(q[0]), -q[1] * sg], (k, 1)); X = np.tile([1., 0, 0], (k, 1)); Q.append((np.stack([x, 0 * x + y0, 0 * x + z0], 1) + N * .03, X, D, N, np.full(k, (b - a) / k * 1.10), np.full(k, L * 1.04)))
    P, X, D, N, W, L = (np.concatenate(q) for q in zip(*Q)); v, i, c_ = tiles(P, X, D, N, W, L, st[c], rg, drop=drop); return [(v, i, 'pearl', c_)]
# ---------- 平面図形を積む
def rrect(w, d, r=.6, k=4):
    """角の丸い長方形（反時計まわり、(x,z)）"""
    r = min(r, w / 2 - .01, d / 2 - .01); out = []
    for cx, cz, a0 in ((w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, 90), (-w / 2 + r, -d / 2 + r, 180), (w / 2 - r, -d / 2 + r, 270)): a = np.radians(a0 + np.linspace(0, 90, k + 1)); out.append(np.stack([cx + r * np.cos(a), cz + r * np.sin(a)], 1))
    return np.concatenate(out)
def ngon(n, r, a0=0.): a = np.radians(a0) + np.arange(n) * 2 * np.pi / n; return np.stack([np.sin(a) * r, np.cos(a) * r], 1)[::-1]
def stack(poly, prof, cap=True):
    """図形 poly の輪郭を (ずらし, 高さ) の列で立ち上げる＝多角形版の旋盤。腰・胴蛇腹・軒が一筆で出来る"""
    p = np.asarray(poly, float); n = len(p); a = p - np.roll(p, 1, 0); b = np.roll(p, -1, 0) - p; na = norm(np.stack([a[:, 1], -a[:, 0]], 1)); nb_ = norm(np.stack([b[:, 1], -b[:, 0]], 1)); m = norm(na + nb_); m = m / np.maximum((m * na).sum(1), .35)[:, None]; s = np.sign((m * (p - p.mean(0))).sum()); m = m * s; V = np.concatenate([np.c_[p[:, 0] + m[:, 0] * o, np.full(n, y), p[:, 1] + m[:, 1] * o] for o, y in prof]); I = tri_grid(len(prof), n, False, True); I = I if s < 0 else I[:, ::-1]
    if cap: T = earcut(p + m * prof[-1][0]) + (len(prof) - 1) * n; I = np.concatenate([I, T[:, ::-1]])
    return V, I
def cornice(y, d=.35, h=.45): """軒蛇腹の輪郭 (ずらし, 高さ)""" ; return [(0, y), (.06, y + .04), (.06, y + .12 * h / .45), (d * .45, y + .22 * h / .45), (d * .55, y + .28 * h / .45), (d, y + .34 * h / .45), (d, y + h * .92), (d * .9, y + h)]
def belt(y, d=.12, h=.22): """胴蛇腹""" ; return [(0, y), (d, y + h * .25), (d, y + h * .75), (0, y + h)]

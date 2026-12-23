"""S4 真珠宮殿の部品庫：輪郭・開口・曲げ・貝・瓦。どの関数も「初めて呼ばれた時だけ彫る」（memo）。単位 m、Y 上、壁の部品は +z が外、床が y=0。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.layout import *
from world.palette import *
B = Bag('s4', '真珠宮殿')
B.mat('s4_roof', **{**MATS['pearl_s'], 'rough': .30, 'film_f': 1.1, 'nacre': .62})      # 屋根瓦：むらが数枚にまたがる真珠層
B.mat('s4_shade', col=[1, 1, 1], rough=.55, f0=.04)                                      # 奥の暗い室内・通路（艶なし）
B.mat('s4_lit', **{**MATS['window'], 'emit': light(.88, .100, 68, 1.55)}); B.mat('s4_litc', **{**MATS['window'], 'emit': light(.88, .070, 195, 1.15)})     # 昼の灯り：格子が読める明るさ
V = (.93, .012, 70)                                                                      # 瓦や玉の素地（色は tint で掛ける）
WARM, DEEP = (.885, .034, 62), (.800, .046, 38)                                          # 壁の素地と、窪みの桃色
def tint(c, base=V, k=1.0): t = lch(*c) / lch(*base); return 1 + (t - 1) * k
def memo(key, make):
    """部品名 key が無ければ make() で彫って登録する。make は Geo か 札の列 を返す"""
    n = 's4_' + key
    if n == 's4_slab' and n not in B.parts: make = lambda: Geo().add(box(1, .3, 1, 0), 'tile', (.88, .03, 60))
    if n not in B.parts:
        g = make(); B.part(n, *([g.save(n, getattr(g, 'deg', 38))] if isinstance(g, Geo) else g))
    return n
f1 = lambda x: ('%.2f' % x).replace('.', 'p').replace('-', 'm')
# ---------------------------------------------------------------- 輪郭の語彙（古典の繰形）：a から b へ
def q(a, b, k='cove', n=7):
    """cove=えぐり(縦→横) ovolo=丸み(横→縦) cyma=S字 tor=半円の膨らみ"""
    t = np.linspace(0, 1, n); a, b = np.asarray(a, float), np.asarray(b, float); d = b - a; s, c = np.sin(t * np.pi / 2), np.cos(t * np.pi / 2)
    if k == 'cove': u, v = 1 - c, s
    elif k == 'ovolo': u, v = s, 1 - c
    elif k == 'cyma': u, v = ss(0, 1, t), t
    else: w = np.sin(t * np.pi) * abs(d[1]) / 2; return np.c_[a[0] + d[0] * t + w, a[1] + d[1] * (1 - np.cos(t * np.pi)) / 2]
    return np.c_[a[0] + d[0] * u, a[1] + d[1] * v]
def pj(*L): return np.concatenate([np.atleast_2d(np.asarray(x, float)) for x in L])
MOULD = dict(     # (壁からの出, 高さ)。c=面取り
 string=pj((0, 0), (.05, .02), q((.06, .04), (.06, .22), 'tor'), (.05, .24), q((.05, .25), (.16, .36), 'cove'), (.17, .37), (.17, .43), (.15, .45), (0, .50)),
 base=pj((.62, 0), (.62, .55), (.59, .58), (.50, .59), q((.50, .60), (.50, .86), 'tor'), (.44, .88), q((.42, .90), (.16, 1.20), 'ovolo')[::1], q((.16, 1.21), (.16, 1.36), 'tor'), (.10, 1.38), (.02, 1.60), (0, 1.62)),
 cornice=pj((0, 0), (.06, .02), q((.07, .04), (.07, .20), 'tor'), (.06, .22), (.06, .62), q((.06, .63), (.30, .84), 'ovolo'), (.32, .85), (.34, .90), (.86, .94), (.88, .96), (.88, 1.12), (.90, 1.14), q((.90, 1.15), (1.10, 1.38), 'cyma'), (1.12, 1.39), (1.12, 1.46), (1.10, 1.48), (.0, 1.60)),
 gallery=pj((0, 0), (.05, .02), q((.06, .04), (.06, .24), 'tor'), q((.06, .26), (.55, .80), 'cove'), (.60, .82), (.60, .92), q((.60, .94), (1.30, 1.36), 'ovolo'), (1.42, 1.38), (1.44, 1.40), (1.44, 1.66), (1.42, 1.68), (0, 1.70)),
 eave=pj((0, 0), q((.02, .03), (.02, .20), 'tor'), q((.02, .22), (.42, .52), 'cove'), (.46, .53), (.48, .55), (.48, .68), q((.48, .69), (.48, .83), 'tor'), (.46, .85), (-.4, .98)),
 plinth=pj((.30, 0), (.30, .30), (.28, .33), q((.24, .35), (.24, .50), 'tor'), (.18, .52), (.02, .64), (0, .66)),
)
def soft(g, d=100):
    """生き物・岩：折れ目を立てずに滑らかな法線で保存する"""
    g.deg = d; return g
def ow(PI):
    """閉じた網の表裏を外向きへ揃える"""
    P, I = PI; a, b, c = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]; return (P, I[:, ::-1] if np.einsum('ij,ij->', a - P.mean(0), np.cross(b - P.mean(0), c - P.mean(0))) < 0 else I)
def bend(P, R):
    """平らに作った壁の部品を、半径 R の円筒の肌へ巻く（原点は肌の上）"""
    if not R: return P
    a = P[:, 0] / R; r = R + P[:, 2]; return np.stack([np.sin(a) * r, P[:, 1], np.cos(a) * r - R], 1)
def halve(P, I, *att):
    """全ての三角形を四つに割る（頂点属性も運ぶ）"""
    E = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); u, inv = np.unique(np.sort(E, 1), axis=0, return_inverse=True); m = inv.reshape(3, -1) + len(P); f = lambda X: np.concatenate([X, (X[u[:, 0]] + X[u[:, 1]]) / 2]); a, b, c = I.T; J = np.stack([np.stack([a, m[0], m[2]], 1), np.stack([m[0], b, m[1]], 1), np.stack([m[2], m[1], c], 1), m.T], 1).reshape(-1, 3); return (f(P), J) + tuple(f(x) for x in att)
def bgeo(g, R):
    """Geo ごと曲げる。長い辺は先に割る"""
    if not R: return g
    o = n = 0
    for i in range(len(g.V)):
        P, I = g.V[i], g.F[i] - o; o += len(P); e = np.abs(np.diff(P[np.c_[I, I[:, :1]]][:, :, 0], axis=1)).max(initial=0)
        while e > .5: P, I, g.K[i], g.A[i] = halve(P, I, g.K[i], g.A[i]); g.S[i] = np.repeat(g.S[i], 4); e /= 2
        g.V[i], g.F[i] = bend(P, R), I + n; n += len(P)
    g.n = n; return g
# ---------------------------------------------------------------- 円い繰形と胴
def seg(R, e=.13): return int(np.clip(2 * np.pi * R / e, 40, 760)) // 8 * 8
def ring(kind, R, col=WARM, gold=False, k=1.0):
    """半径 R の輪の繰形。gold=True なら天端に細い金の見切りを足す"""
    def mk():
        p = MOULD[kind] * k; pr = p + [R, 0]; g = Geo(); P, I = lathe(pr, seg(R)); g.add((P, I), 'pearl', tone(P, col, .015, .006, 5, .35, 3))
        if gold: j = np.argmax(p[:, 0]); y = p[j, 1]; r = R + p[j, 0]; P, I = lathe(pj((r - .06, y), q((r - .01, y + .01), (r - .01, y + .09), 'tor', 5), (r - .06, y + .10)), seg(R)); g.add((P, I), 'gold')
        return g
    return memo(f'ring_{kind}_{f1(R)}_{f1(k)}{"g" if gold else ""}', mk)
def drum(R0, R1, H, groove=1.25, col=WARM, dp=.028):
    """静かな円筒の胴：水平の目地（浅い溝）と、上から垂れる淡い水染み"""
    def mk():
        m = max(1, round(H / groove)) if groove else 0; ys = [0.]
        for i in range(1, m): y = H * i / m; ys += [y - .5 * H / m, y - .03, y - .012, y + .012, y + .03]
        ys = np.array(ys + [H]); d = np.zeros(len(ys))
        for i in range(m - 1): d[1 + 5 * i + 2] = d[1 + 5 * i + 3] = -dp
        r = R0 + (R1 - R0) * ys / H + d; P, I = lathe(np.c_[r, ys], seg(R0, .16)); s = fbm(P * [1, .12, 1], .9, 4, 9); C = tone(P, col, .012, .006, 6, .25, 3) * (1 - .10 * np.clip(s + .1, 0, 1) * ss(0, H, P[:, 1]))[:, None]; return Geo().add((P, I), 'pearl', C)
    return memo(f'drum_{f1(R0)}_{f1(R1)}_{f1(H)}_{f1(groove)}', mk)
def rail(kind, L=1.0, col=WARM):
    """まっすぐな繰形（x に沿う長さ1m。scale.x で伸ばす）"""
    def mk(): p = MOULD[kind]; g = Geo(); x = np.array([-.5, .5]); P = np.concatenate([np.c_[np.full(len(p), a), p[:, 1], p[:, 0]] for a in x]); g.add((P, tri_grid(2, len(p))[:, ::1]), 'pearl', tone(P, col, .012, .006, 5, .5, 3)); return g
    return memo(f'rail_{kind}', mk)
def corner(kind, col=WARM):
    """繰形の出隅：前の面から右の面へ留めで回り込む（原点が壁の角、+x+z が外）"""
    def mk(): p = MOULD[kind]; o = np.zeros(len(p)); P = np.concatenate([np.c_[o, p[:, 1], p[:, 0]], np.c_[p[:, 0], p[:, 1], p[:, 0]], np.c_[p[:, 0], p[:, 1], o]]); return Geo().add((P, tri_grid(3, len(p))), 'pearl', tone(P, col, .012, .006, 5, .5, 3))
    return memo(f'corner_{kind}', mk)
# ---------------------------------------------------------------- 開口のある壁
def outline(w, h, kind='ogee', spring=.55, n=30):
    """開口の輪郭（左の足元から右の足元へ）。葱花は膨らみから反りへ滑らかに移る三次曲線"""
    if kind == 'ogee': t = np.linspace(0, 1, n // 2 + 1)[:, None]; y0, H, a = h * spring, h * (1 - spring), w / 2; c = np.array([[-a, y0], [-a, y0 + .60 * H], [-.13 * a, y0 + .52 * H], [0, h]]); b = c[0] * (1 - t) ** 3 + 3 * c[1] * t * (1 - t) ** 2 + 3 * c[2] * t ** 2 * (1 - t) + c[3] * t ** 3; return np.concatenate([[[-a, 0]], b, b[::-1][1:] * [-1, 1], [[a, 0]]])
    p = arch(w, h, spring, kind, n)[:, :2]; k = np.r_[True, np.linalg.norm(np.diff(p, axis=0), axis=1) > 1e-4]; return p[k]
def loops(A, W, H, y0=0, nl=3):
    """開口の輪郭 A（開いた線、床から）と壁の長方形 [−W/2,W/2]×[−y0,H−y0] の間を輪で埋める"""
    c = np.array([0, A[:, 1].max() * .45]); sill = np.stack([np.linspace(A[-1, 0], A[0, 0], 6)[1:-1], np.zeros(4)], 1); Q = np.concatenate([A, sill]); hw = W / 2; lo, hi = -y0, H - y0; ang = lambda p: np.arctan2(p[:, 1] - c[1], p[:, 0] - c[0]); cor = np.array([[-hw, lo], [-hw, hi], [hw, hi], [hw, lo]]); a = ang(Q); o = np.argsort(a); Q, a = Q[o], a[o]; ex = []
    for t in ang(cor): i = np.searchsorted(a, t); u, v, p, r = Q[i - 1], Q[i % len(Q)], np.array([np.cos(t), np.sin(t)]), None; d = v - u; m = np.array([[p[0], -d[0]], [p[1], -d[1]]]); s = np.linalg.solve(m, u - c); ex.append(u + d * s[1])
    Q = np.concatenate([Q, ex]); a = np.r_[ang(Q[:-4]), ang(cor)]; o = np.argsort(a); Q, a = Q[o], a[o]; d = np.stack([np.cos(a), np.sin(a)], 1); t = np.minimum(np.where(np.abs(d[:, 0]) > 1e-9, np.where(d[:, 0] > 0, hw - c[0], -hw - c[0]) / np.where(np.abs(d[:, 0]) > 1e-9, d[:, 0], 1), 1e9), np.where(np.abs(d[:, 1]) > 1e-9, np.where(d[:, 1] > 0, hi - c[1], lo - c[1]) / np.where(np.abs(d[:, 1]) > 1e-9, d[:, 1], 1), 1e9)); E = c + d * t[:, None]
    s = np.linspace(0, 1, nl + 1); P = (Q[:, None] * (1 - s)[None, :, None] + E[:, None] * s[None, :, None]).reshape(-1, 2); return Q, np.c_[P[:, 0], P[:, 1] + y0, 0 * P[:, 0]], tri_grid(len(Q), nl + 1, True)
def bar(a, b, r=.05, mat=None):
    """二点を結ぶ細い桟（角柱に面取り＝八角）"""
    return ow(sweep(np.array([a, b], float), circle(r, 6), up=(0, 0, 1)))
def frame(A, y0, fw=.30, z=.14, dep=.35, foot=True):
    """開口の縁取り（段のある額縁）"""
    pr = np.array([(.04, -dep), (.04, .45), (0, .62), (-.12, .72), (-.24, .62), (-.30, .62), (-.36, .88), (-.55, 1.0), (-.74, .88), (-.80, .55), (-1, .40), (-1, -.3)]) * [fw, z]; pr[0, 1] = -dep; return ow(sweep(np.c_[A[:, 0], A[:, 1] + y0, 0 * A[:, 0]], pr, up=(0, 0, 1)))
def pane(w, h, kind='ogee', spring=.55, mat='nacre', R=0, lat=.42):
    """窓の面：真珠母の薄板と細い格子。mat=nacre / window / windowc"""
    def mk():
        A = outline(w, h, kind, spring, 30); c = np.array([[0, h * .45]]); P = np.concatenate([A, c]); n = len(A); i = np.arange(n); I = np.stack([0 * i + n, (i + 1) % n, i], 1); P3 = np.c_[P, 0 * P[:, 0]]; g = Geo(); col = tone(P3, (.66, .055, 240), .05, .02, 25, .8, 3) if mat == 'nacre' else lch(np.full(len(P), .95), .03, 70); r = adapt(P3, I, .35); P3 = r[0]; g.add((P3, r[1]), mat, tone(P3, (.60, .060, 250), .07, .02, 30, .9, 5) if mat == 'nacre' else tone(P3, (.92, .04, 75), .05, .02, 20, .8, 5))
        wd = lambda y: 2 * np.interp(y, A[:np.argmax(A[:, 1]) + 1, 1], -A[:np.argmax(A[:, 1]) + 1, 0]); ht = lambda x: np.interp(-abs(x), A[:np.argmax(A[:, 1]) + 1, 0], A[:np.argmax(A[:, 1]) + 1, 1]) if len(A) else 0
        for y in np.arange(lat, h - .1, lat): s = wd(y) / 2; s > .08 and g.add(bar([-s, y, .02], [s, y, .02], .022), 'pearl', DEEP)
        m = max(1, int(w / lat / 2))
        for k in range(-m, m + 1): x = k * w / (2 * m + 1.0); g.add(bar([x, 0, .02], [x, ht(x), .02], .022), 'pearl', DEEP)
        return bgeo(g, R)
    return memo(f'pane_{mat}_{kind}_{f1(w)}_{f1(h)}_{f1(R)}', mk)
def tracery(g, w, h, y0, z, spring, kind, r=.07):
    """窓の中桟：縦桟、横桟、二つの小アーチと丸窓"""
    ys = h * spring; g.add(bar([0, y0, z], [0, y0 + ys * 1.05, z], r), 'pearl', V); s = w / 2
    for k in (.36, .72): g.add(bar([-s, y0 + ys * k, z], [s, y0 + ys * k, z], r * .8), 'pearl', V)
    for x in (-w / 4, w / 4): a = arch(w / 2, w * .62, .05, 'point', 16); g.add(ow(sweep(a + [x, y0 + ys * .98, z], circle(r * .85, 6), up=(0, 0, 1))), 'pearl', V)
    yc = y0 + ys + (h - ys) * .52; rr = w * .15; t = np.linspace(0, 2 * np.pi, 25)[:-1]; g.add(ow(sweep(np.stack([np.cos(t) * rr, yc + np.sin(t) * rr, 0 * t + z], 1), circle(r * .8, 6), closed=True, up=(0, 0, 1))), 'pearl', V)
    return g
def dress(g, A, w, h, y0, spring, fw, hood=True, sill=True):
    """窓の庇（縁取りの外を回る繰形と要の貝）と窓台"""
    if hood:
        a = A[A[:, 1] > h * spring * .96]; T = norm(np.gradient(a, axis=0)); o = a + np.stack([-T[:, 1], T[:, 0]], 1) * fw * 1.35; g.add(ow(sweep(np.c_[o[:, 0], o[:, 1] + y0, 0 * o[:, 0]], np.array([(-.10, -.1), (-.10, .20), (-.04, .30), (.05, .30), (.10, .18), (.10, -.1)]) * min(1, fw / .26), up=(0, 0, 1))), 'pearl', V)
        k = w * .30; F = petal(k, 9, 37, 9, dome=.22, th=.10, rib=.07); g.add((F[0] + [0, y0 + h + fw * .9, .10], F[1]), 'nacre', shellcol(F, (.86, .07, 15), (.94, .02, 70))); g.add(ball(k * .18), 'pearl', V, M=TRS([0, y0 + h + fw * .9, .10 + k * .18]))
    if sill:
        g.add(box(w + fw * 2.6, .20, .52, .03), 'pearl', V, M=TRS([0, y0 - .20, .12]))
        for x in (-w * .42, w * .42): g.add(scroll(.42, .20), 'pearl', V, M=TRS([x, y0 - .62, .0]))
def ball(r=1., n=20, m=11): t = np.linspace(0, np.pi, m); return lathe(np.c_[np.sin(t) * r + 1e-4, -np.cos(t) * r], n)
def awin(w, h, kind='ogee', spring=.55, fw=.22, sill=True):
    """曲がった胴へ貼る窓（額縁・中桟・庇・窓台。面 pane は別に置く）"""
    def mk(): A = outline(w, h, kind, spring); g = Geo().add(frame(A, 0, fw, .26, .4), 'pearl', V); tracery(g, w, h, 0, .10, spring, kind, .05); dress(g, A, w, h, 0, spring, fw, True, sill); return g
    return memo(f'awin_{kind}_{f1(w)}_{f1(h)}', mk)
def bay(W, H, w, h, y0, R=0, kind='ogee', spring=.55, dep=.45, fw=.30, col=WARM, thick=0, trac=True, hood=True, sill=True, key=''):
    """窓のある壁の一間（幅W×高さH、開口 w×h を床から y0 に）。R>0 で円筒に巻く。thick>0 なら裏面もある透かしの壁"""
    def mk():
        A = outline(w, h, kind, spring); Q, P, I = loops(A, W, H, y0, max(2, int(np.ceil(max(W - w, H - h) / 1.1)))); I = I if np.cross(P[I[0, 1]] - P[I[0, 0]], P[I[0, 2]] - P[I[0, 0]])[2] > 0 else I[:, ::-1]; g = Geo(); s = fbm(P * [1, .15, 1], 1.1, 3, 5); g.add((P, I), 'pearl', tone(P, col, .014, .006, 5, .4, 3) * (1 - .07 * np.clip(s, 0, 1))[:, None])
        d = thick or dep; n = len(Q); L = np.concatenate([np.c_[Q[:, 0], Q[:, 1] + y0, np.full(n, z)] for z in (0, -d)]); i = np.arange(n); j = (i + 1) % n; J = np.concatenate([np.stack([i, j, j + n], 1), np.stack([i, j + n, i + n], 1)]); c = L.mean(0); fn = np.cross(L[J[:, 1]] - L[J[:, 0]], L[J[:, 2]] - L[J[:, 0]]); J = J if (fn * (c - L[J].mean(1)))[:, :2].sum() > 0 else J[:, ::-1]; g.add((L, J), 'pearl', DEEP)
        if thick: g.add((P + [0, 0, -thick], I[:, ::-1]), 'pearl', tone(P, col, .014, .006, 5, .4, 3))
        g.add(frame(A, y0, fw, min(.18, fw * .6), .1), 'pearl', V)
        if thick: a = frame(A, y0, fw, min(.18, fw * .6), .1); g.add((a[0] * [1, 1, -1] + [0, 0, -thick], a[1][:, ::-1]), 'pearl', V)
        if trac: tracery(g, w, h, y0, -dep + .10, spring, kind)
        dress(g, A, w, h, y0, spring, fw, hood, sill)
        return bgeo(g, R)
    return memo(f'bay_{key}{kind}_{f1(W)}_{f1(H)}_{f1(w)}_{f1(h)}_{f1(R)}{"t" if thick else ""}', mk)
def scroll(h=.6, w=.25, n=22):
    """持送り（渦を巻く腕木）：横顔を押し出す。底 y=0、天 y=h、出は h"""
    t = np.linspace(0, 1, n); a = np.pi * (1.15 * t); top = np.array([[0, 1], [1.0, 1], [1.02, .97], [1.02, .86]]); c = np.stack([.62 + .36 * np.cos(-a * 1.25 + .5), .62 + .24 * np.sin(-a * 1.25 + .5)], 1); b = np.stack([.30 * (1 - t) ** .7 * (1 + .25 * np.sin(t * np.pi)), .45 * (1 - t)], 1); p = np.concatenate([top, c[: int(n * .55)], b]) * h; P, I = extrude(p, w, min(.02, w * .1)); return ow((np.stack([P[:, 1] - w / 2, P[:, 2], P[:, 0]], 1), I))
# ---------------------------------------------------------------- 貝
def thicken(P, I, nu, nv, th):
    """格子の面に厚みを付ける"""
    G = P.reshape(nu, nv, 3); N = norm(np.cross(np.gradient(G, axis=0), np.gradient(G, axis=1))); N *= -1 if N[..., 2].sum() < 0 else 1; Q = np.concatenate([(G + N * th / 2).reshape(-1, 3), (G - N * th / 2).reshape(-1, 3)]); n = nu * nv; r = np.arange(n).reshape(nu, nv); b = np.concatenate([r[0, :], r[1:, -1], r[-1, ::-1][1:], r[::-1, 0][1:]]); E = np.concatenate([np.stack([b[:-1], b[1:], b[1:] + n], 1), np.stack([b[:-1], b[1:] + n, b[:-1] + n], 1)]); f = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]])[:, 2].sum(); I = I if f > 0 else I[:, ::-1]; m = len(b) // 3; e = np.cross(Q[E[m, 1]] - Q[E[m, 0]], Q[E[m, 2]] - Q[E[m, 0]]) @ (Q[E[m, 0]] - Q.mean(0)); return Q, np.concatenate([I, I[:, ::-1] + n, E if e > 0 else E[:, ::-1]])
def petal(R=1., ribs=13, nu=150, nv=50, dome=.36, rib=.045, span=150, th=.05, wavy=.03, flare=0.0):
    """厚みのある帆立貝。要が原点、+y へ開き +z へ膨らむ。flare=縁の反り返り。戻り値 (P,I,肋,縁への割合)"""
    P, I, r, v = scallop(R, ribs, dome, rib, nu, nv, span, wavy); P = P + np.c_[0 * v, 0 * v, flare * R * v ** 3]; Q, J = thicken(P, I, nu, nv, th * R); return Q, J, np.tile(r, 2), np.tile(v, 2)
def shellcol(F, a, b, k=.9):
    """貝の色：要の色 a → 縁の色 b、肋の谷を少し濃く、成長線"""
    r, v = F[2], F[3]; t = np.clip(v ** k + .06 * np.sin(v * 38), 0, 1); L = a[0] + (b[0] - a[0]) * t + .035 * (r - .6); C = a[1] + (b[1] - a[1]) * t; h = a[2] + (b[2] - a[2]) * t; return lch(np.clip(L, .2, .95), np.maximum(C, .012), h)
def tile(i):
    """貝のうろこ瓦（幅1、葺き足1）。原点が葺き足の上端、-y へ垂れ、+z が外。種違い6"""
    def mk():
        r = np.random.default_rng(60 + i); rb = [5, 7, 5, 3, 7, 5][i]; nu, nv = 4 * rb + 1, 6; u = np.linspace(-1, 1, nu); v = np.linspace(0, 1, nv); U, W = np.meshgrid(u, v, indexing='ij'); L = 1.55 + r.uniform(-.05, .05); w = .555 * (.66 + .34 * ss(0, .45, W)) * (1 - .0 * W); end = np.sqrt(np.clip(1 - np.abs(U) ** 2.3 * .86, 0, 1)); y = .45 - W * L * (.45 + .55 * end) + .0; rr = np.abs(np.cos(U * rb * np.pi / 2)); z = .05 + .10 * W + .05 * (1 - U ** 2) * 1.6 + .035 * rr * W ** .7; P = np.stack([U * w * 1.02, y, z], -1).reshape(-1, 3); I = tri_grid(nu, nv); Q, J = thicken(P, I, nu, nv, .055); sh = np.tile((.90 + .10 * W + .05 * (rr - .5)).ravel(), 2); return Geo().add((Q, J), 's4_roof', lch(np.clip(V[0] * sh, .1, .95), V[1], V[2] + r.uniform(-20, 20)))
    return memo(f'tile{i}', mk)

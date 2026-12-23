"""参道を振り返った先（x±70, z 20〜210）と右の庭の手前：全景には写らない、姫の目線と宮殿からの見返しのための景色。
 骨格は大きな塊3つ＝沈んだ神殿の跡（左）・大きな岩橋の礁（右）・藻の島（正面の奥）だけ。あとは規則：小さな礁の群れを間隔で撒き、砂丘の風下と礁の裾に草と珊瑚、参道の端の広場から右の庭へ小径をつなぐ。
 日は左手前の上から来る（影は右奥へ高さの .75 倍）。姫と全景へ影が届かないよう、z 27 より手前には丈 8m を超える物を置かない。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.s6_sea.common import *
MASS = [(-44., 104., 20., 2.4), (34., 88., 19., 2.0), (-3., 154., 25., 2.8)]                 # 大きな塊の中心・半径・砂の高まり
LINE2 = spline(np.array([[-22, 0, 79.5], [-12, 0, 80.5], [-1, 0, 76], [10, 0, 69], [20, 0, 59], [31, 0, 44.5], [42, 0, 41], [50, 0, 35.5], [47, 0, 28.]]), 500)      # 広場の下から右の庭へ
LINE3 = spline(np.array([[-22.4, 0, 72], [-24.1, 0, 77.8], [-26.2, 0, 83.5], [-30.5, 0, 89]]), 200)                                                               # 広場の下から神殿の跡へ、数mだけ
_LT = None
def dl2(x, z):
    global _LT
    from scipy.spatial import cKDTree
    if _LT is None: _LT = cKDTree(np.concatenate([LINE2, LINE3])[:, [0, 2]])
    return _LT.query(np.stack([np.asarray(x, float), np.asarray(z, float)], 1))[0]
def ok(x, z, m, lane=1.9):
    from world.s6_sea.forest import pathd; from world.s6_sea.small import clams; C = np.array([(c[0], c[1], c[2]) for c in clams()]); x, z = np.atleast_1d(np.asarray(x, float)), np.atleast_1d(np.asarray(z, float))
    return (near(x, z) > m) & (pathd(x, z) > 5.5 + m) & (dl2(x, z) > lane) & (np.hypot(x - PLAZA[0], z - PLAZA[1]) > PLAZA[2] + m) & (apron(x, z) > 2.2 + m) & (np.hypot(x - EYE[0], z - EYE[2]) > 15) & (np.hypot(x[:, None] - C[:, 0], z[:, None] - C[:, 1]) > 2. * C[:, 2] + m).all(1)
def build():
    from world.s6_sea.rocks import coral_parts, rock_parts, put_rock, COVER; from world.s6_sea.plants import plants; from world.s6_sea.small import parts; from world.s6_sea.forest import plant, plan; from world.s6_sea.far import column; from world.s6_sea.lane import dl; import numba as nb
    nb.set_num_threads(1); s = Stage('back'); b = s.b; plants(b); coral_parts(b); rock_parts(b); parts(b); rg = np.random.default_rng(6161); g = Grammar(b, 6162); R = []; cnt = {}; on = lambda x, z, d=0.: np.stack([x, stick(x, z) + d, z], -1)
    for i in range(3): b.part(f'巨柱{i}', column(40 + i, broken=i == 2).save(f's6_col{i}', deg=45))
    b.part('冠木', Geo().add(box(1, .16, .30, .012), 'chalk', (.86, .035, 58)).add(box(1.03, .05, .36, .01), 'chalk', (.90, .03, 62), M=TRS([0, .16, 0])).save('s6_lintel'))
    def rock(nm, x, z, k, yaw=None, sink=.4, cover=1.):
        if near(np.array([x]), np.array([z]))[0] > 1.2 * k and ok(x, z, .4 * k, 2. + .8 * k)[0]: put_rock(b, rg, nm, x, z, k, rg.uniform(0, 360) if yaw is None else yaw, sink, cover=cover); R.append((x, z, k * (6.5 if nm[0] in '天段' else 3.2 if nm[0] == '岩' else 1.)))
    # ---- 小さな礁の群れ：主（岩柱|段礁|岩橋）→ 裾の礁 → 転石
    @g.rule('礁', 1.)
    def _(g, q): r = q.a['r']; rock(f'岩柱{g.rg.integers(3)}', *q.o[[0, 2]], r / 7.5); [rock(f'段礁{g.rg.integers(3)}', *(c.o[[0, 2]]), r / 13 * g.rg.uniform(.7, 1.2)) for c in q.polar(g.rg.integers(1, 4), r=r * .8, a0=g.rg.uniform(0, 360))]; g('屑', q)
    @g.rule('礁', 1.)
    def _(g, q): r = q.a['r']; rock(f'段礁{g.rg.integers(3)}', *q.o[[0, 2]], r / 7.5); rock(f'岩柱{g.rg.integers(3)}', *(q.at(r * .5, 0, -r * .3))[[0, 2]], r / 14); g('屑', q)
    @g.rule('礁', .55)
    def _(g, q): r = q.a['r']; rock('天然橋0', *q.o[[0, 2]], r / 8.5, yaw=g.rg.uniform(-50, 50)); rock(f'段礁{g.rg.integers(3)}', *(q.at(-r * .9, 0, r * .3))[[0, 2]], r / 15); g('屑', q)
    @g.rule('屑')
    def _(g, q): [rock(f'転石{g.rg.integers(3)}', c.o[0] + g.rg.normal(0, .2 * q.a['r']), c.o[2] + g.rg.normal(0, .2 * q.a['r']), float(np.clip(g.rg.lognormal(-.35, .5), .25, 1.9)), sink=.3, cover=.7) for c in q.polar(g.rg.integers(5, 11), r=q.a['r'] * 1.15, a0=g.rg.uniform(0, 360))]
    # ---- 塊1：沈んだ神殿の跡。二列の柱、残った冠木、倒れた柱
    mx, mz, mr, _ = MASS[0]; yaw = 62.; A = rot([0, 1, 0], yaw); L = lambda u, w: np.array([mx, 0, mz]) + A @ np.array([u, 0, w]); hh = 15.; st = []
    for j, w in enumerate((-7.2, 7.2)):
        for i in range(7): p = L((i - 3) * 6.4, w); bro = rg.random() < .30; y = float(stick(p[0], p[2])) - .7; st.append((j, i, p[0], y, p[2], bro)); b.put('巨柱2' if bro else f'巨柱{rg.integers(2)}', TRS([p[0], y, p[2]], rg.uniform(0, 360), hh), np.exp(rg.normal(0, .04, 3))); R.append((p[0], p[2], 1.6)); b.count('柱')
    top = max(q[3] for q in st)
    for q, q2 in zip(st[:-1], st[1:]):
        if q[0] == q2[0] and not q[5] and not q2[5] and abs(q[3] - q2[3]) < 1.2: d = np.array([q2[2] - q[2], q2[3] - q[3], q2[4] - q[4]]); l = np.linalg.norm(d); X = d / l; Z = norm(np.cross(X, [0, 1, 0])); b.put('冠木', np.c_[np.stack([X, np.cross(Z, X), Z], 1) * np.array([l, 13., 13.]), [(q[2] + q2[2]) / 2, (q[3] + q2[3]) / 2 + hh * 1.034, (q[4] + q2[4]) / 2]])
    for u, w, a in ((-15., 1., 20.), (9., -1.5, -35.), (2., 14., 75.)): p = L(u, w); d = A @ np.array([np.cos(np.radians(a)), 0, np.sin(np.radians(a))]); e = p + d * hh * .8; y0, y1 = float(stick(p[0], p[2])), float(stick(e[0], e[2])); Y = norm(np.array([d[0] * hh * .8, y1 - y0, d[2] * hh * .8])); X = norm(np.cross(Y, [0, 1, 0])); b.put('巨柱2', np.c_[np.stack([X, Y, np.cross(X, Y)], 1) * hh, [p[0], y0 + .50, p[2]]])      # 倒れた柱（四割ほど砂に沈む）
    q = Scope((mx, 0, mz), a=dict(r=mr)); [rock(f'段礁{rg.integers(3)}', *(c.o[[0, 2]]), rg.uniform(.7, 1.3)) for c in q.polar(5, r=mr * .98, a0=30)]; rock('岩柱0', *L(-25, -3)[[0, 2]], 1.15); [g('屑', Scope((*(L(u, 0)[:1]), 0, L(u, 0)[2]), a=dict(r=5.))) for u in (-14, 0, 13)]
    # ---- 塊2：大きな岩橋の礁
    mx, mz, mr, _ = MASS[1]; rock('天然橋1', mx, mz, 1.85, yaw=18., sink=.9); [rock(n, mx + u, mz + w, k, sink=.7) for n, u, w, k in (('岩柱0', 16., 5., 1.45), ('岩柱2', -15.5, 6., 1.35), ('岩柱1', 5., 15., 1.0), ('段礁1', 13., -10., 1.6), ('段礁2', -12., -8., 1.5), ('段礁0', 0., 12., 1.3))]; [g('屑', Scope((mx + u, 0, mz + w), a=dict(r=6.))) for u, w in ((-12, -6), (12, -9), (2, 8), (17, 6))]
    # ---- 塊3：藻の島
    mx, mz, mr, _ = MASS[2]; [rock(n, mx + u, mz + w, k, sink=.7) for n, u, w, k in (('段礁0', -6., -9., 1.9), ('岩柱1', 5., -3., 1.3), ('段礁1', 13., -7., 1.4), ('岩柱2', -16., 3., 1.2))]; g('屑', Scope((mx, 0, mz - 12), a=dict(r=9.)))
    # ---- 群れ：右の庭の手前は細かく、奥は大きくまばらに
    far_m = lambda x, z, k=1.25: all(np.hypot(x - a, z - c) > r * k for a, c, r, _ in MASS); G = []
    for lo, hi, gap, r0, r1, sd in (([23, 22], [67, 61], 10.5, 2.3, 4.3, 71), ([-68, 60], [74, 206], 21., 3.2, 6.6, 72)):
        for x, z in poisson(lo, hi, gap, 4000, sd):
            r = float(rg.uniform(r0, r1))
            if ok(x, z, r * .9, 2.2 + r)[0] and far_m(x, z) and min([np.hypot(x - a, z - c) - q for a, c, q in G] + [99]) > r and min(np.hypot(x - a, z - c) - 1.2 * q for a, c, q in plan()) > r and dl(np.array([x]), np.array([z]))[0] > r + 3: G.append((x, z, r)); g('礁', Scope((x, 0, z), a=dict(r=r)))
    cnt['群れ'] = len(G); RR = np.array(R); out = lambda X, m: np.concatenate([(np.hypot(Y[:, None, 0] - RR[None, :, 0], Y[:, None, 1] - RR[None, :, 1]) > RR[None, :, 2] * m).all(1) for Y in np.array_split(X, 20)]) if len(X) else np.ones(0, bool)
    # ---- 小径：参道の端の広場から右の庭へ
    P, S = [], []
    for i, q in enumerate(along(LINE2, 1.18) + along(LINE3, 1.18)):
        two = rg.random() < .38
        for e in ((-1, 1) if two else (0,)): P.append(q.o + q.R[:, 0] * (e * .62 + (i % 2 - .5) * .30 * (not two)) + rg.normal(0, .07, 3)); S.append(rg.uniform(1.0, 1.35) if two else rg.uniform(1.55, 2.1))
    P, S = np.array(P), np.array(S); k = ok(P[:, 0], P[:, 2], .0, -1.); P, S = P[k], S[k]; b.put('円貝', TRSn(on(P[:, 0], P[:, 2], -.035 * S), rg.uniform(0, 360, len(P)), S, gnormal(P[:, 0], P[:, 2])), np.array([lch(*[(.96, .025, 60), (.90, .075, 15), (.90, .060, 195), (.91, .065, 320)][i]) for i in rg.integers(0, 4, len(P))])); cnt['飛び石'] = len(P)
    E = np.array([q.o + q.R[:, 0] * e * (1.62 + abs(rg.normal(0, .28))) for q in along(LINE2, .55) for e in (-1, 1)]); E = E[ok(E[:, 0], E[:, 2], .4, 1.35)]; E = E[fbm(E * [.35, 0, .35], 1., 2, 89) > -.18]; nm = ['転石0', '転石1', '転石2', '枝0', '枝1', '脳0', '脳1', '帆立0', '帆立1']; sz = [.26, .24, .30, .85, .8, .7, .7, .24, .26]; q = rg.integers(0, 9, len(E)); [b.put(n, TRSn(on(E[q == i, 0], E[q == i, 2], .02), rg.uniform(0, 360, (q == i).sum()), sz[i] * np.exp(rg.normal(0, .3, (q == i).sum())))) for i, n in enumerate(nm)]
    for i, q in enumerate(along(LINE2, 9.)):
        o = q.o + q.R[:, 0] * (2.35 if i % 2 else -2.35)
        if ok(o[0], o[2], .6)[0]: k = 1.05 + .25 * (i % 3 == 0); y = float(stick(o[0], o[2])); b.put(f'巻貝{i % 3}', TRS([o[0], y - .10, o[2]], rg.uniform(0, 360), k)); b.put('珠', TRS([o[0], y + 1.5 * k, o[2]], 0, .15), lch(.95, .03, 30))
    # ---- 藻：塊の裾と藻の島に大昆布、砂丘の風下に帯昆布と海草の原
    reg = lambda x, z: ss(-88, -72, x) * ss(86, 74, x) * ss(19, 25, z) * ss(222, 195, z) * (1 - ss(-10, -22, x) * ss(66, 58, z)); ns = lambda x, z, f, o: fbm(np.stack([x, 0 * x, z], 1), 1 / f, 3, o).astype(float); hem = lambda x, z: np.exp(-np.clip(np.concatenate([np.min(np.hypot(a[:, None] - RR[None, :, 0], c[:, None] - RR[None, :, 1]) - RR[None, :, 2], 1) for a, c in zip(np.array_split(x, 20), np.array_split(z, 20))]), 0, 12) / 2.6) if len(x) else x; near_m = lambda x, z: np.max([ss(r * 1.35, r * .7, np.hypot(x - a, z - c)) * w for (a, c, r, _), w in zip(MASS, (.30, .35, 1.))], 0)
    lo, hi = [-88, 19], [86, 222]; tall = lambda X: (X[:, 1] > 60) | (np.hypot(X[:, 0] - 60, X[:, 1] - 46) < 14)
    X = poisson(lo, hi, 4.4, 9000, 73, lambda x, z: np.clip(near_m(x, z) + .20 * ss(.12, .28, ns(x, z, 26., 74)) * (z > 66), 0, 1)); X = X[tall(X)]; X = X[ok(X[:, 0], X[:, 1], 2., 6.) & out(X, .85)]; h = np.clip(rg.lognormal(-.15, .32, len(X)), .4, 1.35); ro = ns(X[:, 0], X[:, 1], 30., 76) > .05; cnt['大昆布'] = plant(b, ['大昆布0', '大昆布1', '大昆布2'], X[ro], h[ro], rg, [.15, .75, .10], shear=.16, clump=.8) + plant(b, ['大昆布0', '大昆布1', '大昆布2'], X[~ro], h[~ro], rg, [.50, .06, .44], shear=.16, clump=.8)
    X = poisson(lo, hi, 2.4, 20000, 75, lambda x, z: reg(x, z) * np.clip(.02 + .7 * ss(.08, .25, ns(x, z, 15., 77)) + .35 * hem(x, z), 0, 1)); X = X[ok(X[:, 0], X[:, 1], 1., 3.6) & out(X, .8)]; cnt['帯'] = plant(b, ['帯昆布0', '帯昆布1', '帯昆布2', '羽藻0', '羽藻1'], X, np.clip(rg.lognormal(-.30, .38, len(X)), .3, 1.5), rg, [.24, .2, .2, .18, .18], shear=.13, clump=.6)
    X = poisson(lo, hi, .78, 90000, 78, lambda x, z: reg(x, z) * np.clip(.80 * ss(.02, .20, ns(x, z, 11., 79)) + .40 * hem(x, z), 0, 1)); X = X[ok(X[:, 0], X[:, 1], .5, 2.7) & out(X, .8)]; cnt['草'] = plant(b, [f'海草{i}' for i in range(4)], X, np.clip(rg.lognormal(.30, .32, len(X)), .6, 2.4), rg, shear=.20, sink=.03, tint=.08, clump=.4)
    X = poisson(lo, hi, 1.15, 60000, 80, lambda x, z: reg(x, z) * np.clip(.03 + .80 * hem(x, z) ** 1.2 + .5 * ss(.12, .28, ns(x, z, 10., 81)), 0, 1)); X = X[ok(X[:, 0], X[:, 1], .5, 2.9) & out(X, .75)]; cnt['彩り'] = plant(b, [c[0] for c in COVER] + ['転石0', '転石1'], X, np.clip(rg.lognormal(.12, .38, len(X)), .5, 2.2), rg, np.r_[np.array([c[2] for c in COVER]), .10, .08] / (sum(c[2] for c in COVER) + .18), shear=.03, sink=.04)
    X = poisson(lo, hi, 1.5, 30000, 82, lambda x, z: .30 * reg(x, z) * np.clip(1.4 - z / 110, .1, 1)); X = X[ok(X[:, 0], X[:, 1], .4, .3) & out(X, .8)]; nm = ['帆立0', '帆立1', '海星0', '海星1', '雲丹0', '円貝']; sz = [.16, .18, .20, .18, .16, .20]; q = rg.integers(0, 6, len(X)); N = gnormal(X[:, 0], X[:, 1], .8)
    for i, n in enumerate(nm): m = q == i; k = sz[i] * np.exp(rg.normal(0, .3, m.sum())); Y = rg.uniform(0, 360, m.sum()); a = np.radians(Y); Pp = on(X[m, 0], X[m, 1]); b.put(n, place(Pp + N[m] * .02, basis(np.stack([np.sin(a), 0 * a, np.cos(a)], 1), N[m]) @ rot([1, 0, 0], -78), k) if n[0] == '帆' else TRSn(Pp - N[m] * (.03 * k)[:, None], Y, k, N[m]))
    print('  背面', cnt, '岩', len(R)); s.save()
if __name__ == '__main__': build()

"""左手前の空き地をひらく小径：参道の左の縁から、貝の飛び石・珊瑚の縁取り・巻き貝の道しるべ・岩の門・礁の列をたどって、砂の宮殿と大巻貝へ。
 道の線だけが骨格で、あとは線に沿う規則（along の両脇、間隔、休み）から出す。海底の網(seabed)も同じ線で窪みと砂丘を彫る。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.s6_sea.common import *
LINE = spline(np.array([[-18.5, 0, 45.5], [-26, 0, 42], [-36, 0, 33.5], [-47, 0, 31], [-58, 0, 35], [-68, 0, 31], [-75.5, 0, 22.5], [-86.5, 0, 19.5], [-97, 0, 16.5]]), 500)
_LT = None
def dl(x, z):
    """小径の中心線までの距離"""
    global _LT
    from scipy.spatial import cKDTree
    if _LT is None: _LT = cKDTree(LINE[:, [0, 2]])
    return _LT.query(np.stack([np.asarray(x, float), np.asarray(z, float)], 1))[0]
def build():
    from world.s6_sea.rocks import coral_parts, rock_parts, put_rock, COVER; from world.s6_sea.plants import plants; from world.s6_sea.small import parts, trail, clams, STORY, NAUT
    from world.s6_sea.forest import plant, pathd, plan; from scipy.spatial import cKDTree; import numba as nb
    nb.set_num_threads(1); s = Stage('lane'); b = s.b; plants(b); coral_parts(b); rock_parts(b); parts(b); rg = np.random.default_rng(4040); on = lambda x, z, d=0.: np.stack([x, stick(x, z) + d, z], -1); TT = cKDTree(trail()[:, [0, 2]]); CL = np.array([(c[0], c[1], c[2]) for c in clams()]); RP = np.array([(q[0], q[1], q[2]) for q in plan()])
    def clear_(x, z, m, lane=1.9): return (near(x, z) > m) & (pathd(x, z) > 4.2 + m) & (dl(x, z) > lane) & (TT.query(np.stack([x, z], 1))[0] > .7 + m) & (np.hypot(x - STORY[0], z - STORY[1]) > 2.2 + m) & (np.hypot(x - NAUT[0], z - NAUT[1]) > 8 + m) & (np.hypot(x[:, None] - CL[:, 0], z[:, None] - CL[:, 1]) > 1.7 * CL[:, 2] + m).all(1) & (np.hypot(x - EYE[0], z - EYE[2]) > 13)
    # ---- 飛び石：花の印の平たい貝。大小を千鳥に、幅いっぱいの石と二枚並びを混ぜる
    P, S = [], []
    for i, q in enumerate(along(LINE, 1.18)):
        r = q.R[:, 0]; two = rg.random() < .38
        for e in ((-1, 1) if two else (0,)): k = rg.uniform(1.0, 1.35) if two else rg.uniform(1.55, 2.1); o = q.o + r * (e * .62 + (i % 2 - .5) * .30 * (not two)) + rg.normal(0, .07, 3); P.append(o); S.append(k)
    P, S = np.array(P), np.array(S); k = near(P[:, 0], P[:, 2]) > .9; P, S = P[k], S[k]; T = np.array([lch(*[(.96, .025, 60), (.90, .075, 15), (.90, .060, 195), (.91, .065, 320)][i]) for i in rg.integers(0, 4, len(P))]); b.put('円貝', TRSn(on(P[:, 0], P[:, 2], -.035 * S), rg.uniform(0, 360, len(P)), S, gnormal(P[:, 0], P[:, 2])), T); n0 = len(P)
    # ---- 縁取り：小石・珊瑚・貝が両脇に。所々休む
    names, w = ['転石0', '転石1', '転石2', '枝0', '枝1', '枝2', '脳0', '脳1', '管0', '雲丹0', '帆立0', '帆立1', 'あおさ0'], np.array([16, 14, 14, 10, 9, 8, 7, 7, 4, 3, 5, 5, 6.]); sz = [.26, .24, .30, .85, .85, .75, .7, .7, .55, .26, .24, .26, .5]; E = []
    for q in along(LINE, .50):
        for e in (-1, 1):
            if fbm(np.array([[q.o[0] * .35, e * 9., q.o[2] * .35]]), 1., 2, 88)[0] > -.16: E.append(q.o + q.R[:, 0] * e * (1.62 + abs(rg.normal(0, .26))))
    E = np.array(E); E = E[clear_(E[:, 0], E[:, 2], .35, 1.35)]; j = rg.choice(len(names), len(E), p=w / w.sum())
    for i, n in enumerate(names): m = j == i; k = sz[i] * np.exp(rg.normal(0, .30, m.sum())); b.put(n, TRSn(on(E[m, 0], E[m, 2], (.10 if n[0] == '転' else -.03) * k), rg.uniform(0, 360, m.sum()), k), np.exp(rg.normal(0, .06, (m.sum(), 3))))
    # ---- 道しるべ：立つ巻き貝の頂に真珠。左右交互
    for i, q in enumerate(along(LINE, 8.6)):
        o = q.o + q.R[:, 0] * (2.35 if i % 2 else -2.35)
        if not clear_(o[None, 0], o[None, 2], .6)[0]: continue
        k = 1.05 + .25 * (i % 3 == 0); y = float(stick(o[0], o[2])); b.put(f'巻貝{i % 3}', TRS([o[0], y - .10, o[2]], rg.uniform(0, 360), k)); b.put('珠', TRS([o[0], y - .10 + 1.5 * k + .10, o[2]], 0, .15), lch(.95, .03, 30)); b.count('道しるべ')
    # ---- 岩の門：小さな天然橋が道をまたぐ（道の1/3 と 3/4）
    G = []
    for t, k in ((.345, .47), (.70, .40)): i = int(t * 499); d = norm(LINE[min(i + 3, 499)] - LINE[i - 3]); o = LINE[i]; put_rock(b, rg, '天然橋0', o[0], o[2], k, np.degrees(np.arctan2(d[0], d[2])), .3, cover=.9); G.append((o[0], o[2], 4.6))
    # ---- 礁の列：道の両脇 5〜9m、高い岩柱と低い段礁が交互に、道へ寄ったり離れたり
    R = []
    for i, q in enumerate(along(LINE, 5.4)):
        for e in (-1, 1):
            if rg.random() < .24: continue
            o = q.o + q.R[:, 0] * e * (5.6 + 2.6 * np.sin(i * 1.3 + e) + rg.normal(0, .5)); r = rg.uniform(1.7, 3.0)
            if not clear_(o[None, 0], o[None, 2], r * .9, 2.2 + r)[0] or any(np.hypot(o[0] - a, o[2] - c) < (r + q_) * .85 for a, c, q_ in R + G) or (np.hypot(RP[:, 0] - o[0], RP[:, 1] - o[2]) < RP[:, 2] * 1.3 + r).any(): continue
            tall = (i + (e > 0)) % 3 == 0; put_rock(b, rg, f'岩柱{rg.integers(3)}' if tall else f'段礁{rg.integers(3)}', o[0], o[2], r / (6.2 if tall else 8.6), rg.uniform(0, 360), .3, cover=.85); R.append((o[0], o[2], r)); b.count('礁')
            for _ in range(rg.integers(3, 7)): a = rg.uniform(0, 6.28); u = o + np.array([np.sin(a), 0, np.cos(a)]) * r * rg.uniform(.95, 1.45); k = rg.uniform(.22, .62); (clear_(u[None, 0], u[None, 2], .5)[0]) and b.put(f'転石{rg.integers(3)}', TRS([u[0], float(stick(u[0], u[2])) + .05 * k, u[2]], rg.uniform(0, 360), k))
    RR = np.array(R + G); far_ = lambda X, m: (np.hypot(X[:, None, 0] - RR[None, :, 0], X[:, None, 1] - RR[None, :, 1]) > RR[None, :, 2] * m).all(1)
    # ---- 草むら・彩り・貝：砂丘の風下と礁の裾に濃い
    reg = lambda x, z: ss(-99, -90, x) * ss(-15, -24, x) * ss(-2, 8, z) * ss(70, 60, z); ns = lambda x, z, f, o: fbm(np.stack([x, 0 * x, z], 1), 1 / f, 3, o).astype(float); hem = lambda x, z: np.exp(-np.clip(np.min(np.hypot(x[:, None] - RR[None, :, 0], z[:, None] - RR[None, :, 1]) - RR[None, :, 2], 1), 0, 9) / 2.2)
    X = poisson([-100, -4], [-14, 72], .46, 90000, 41, lambda x, z: reg(x, z) * np.clip(ss(.0, .20, ns(x, z, 8., 42)) * .85 + .55 * hem(x, z), 0, 1)); X = X[clear_(X[:, 0], X[:, 1], .35, 2.7) & far_(X, .75)]; n1 = plant(b, [f'海草{i}' for i in range(4)], X, np.clip(rg.lognormal(.05, .32, len(X)), .45, 1.9), rg, shear=.20, sink=.03, tint=.08, yawv=34)
    X = poisson([-100, -4], [-14, 72], 2.3, 9000, 43, lambda x, z: reg(x, z) * np.clip(.03 + .8 * ss(.08, .25, ns(x, z, 13., 44)) + .3 * hem(x, z), 0, 1)); X = X[clear_(X[:, 0], X[:, 1], .7, 3.6) & far_(X, .8)]; n2 = plant(b, ['帯昆布0', '帯昆布1', '帯昆布2', '羽藻0', '羽藻1'], X, np.clip(rg.lognormal(-.55, .35, len(X)), .28, 1.0), rg, [.22, .2, .2, .19, .19], shear=.12)
    X = poisson([-100, -4], [-14, 72], .95, 40000, 45, lambda x, z: reg(x, z) * np.clip(.035 + .80 * hem(x, z) ** 1.3 + .55 * ss(.10, .26, ns(x, z, 9., 46)), 0, 1)); X = X[clear_(X[:, 0], X[:, 1], .45, 2.9) & far_(X, .7)]; n3 = plant(b, [c[0] for c in COVER] + ['転石0', '転石1'], X, np.clip(rg.lognormal(-.12, .35, len(X)), .4, 1.6), rg, np.r_[np.array([c[2] for c in COVER]), .10, .08] / (sum(c[2] for c in COVER) + .18), shear=.03, sink=.04)
    X = poisson([-100, -4], [-14, 72], .62, 60000, 47, lambda x, z: .24 * reg(x, z)); X = X[clear_(X[:, 0], X[:, 1], .3, .1)]; nm = ['帆立0', '帆立1', '帆立2', '海星0', '海星1', '海星2', '雲丹0', '雲丹1', '円貝', '珠']; sz = [.13, .15, .11, .17, .15, .19, .14, .14, .17, .05]; j = rg.integers(0, 10, len(X)); N = gnormal(X[:, 0], X[:, 1], .8)
    for i, n in enumerate(nm):
        m = j == i; k = sz[i] * np.exp(rg.normal(0, .3, m.sum())); Y = rg.uniform(0, 360, m.sum()); P = on(X[m, 0], X[m, 1]); a = np.radians(Y); b.put(n, place(P + N[m] * .02, basis(np.stack([np.sin(a), 0 * a, np.cos(a)], 1), N[m]) @ rot([1, 0, 0], -78), k) if n[0] == '帆' else TRSn(P + N[m] * ((.6 if n == '珠' else -.03) * k)[:, None], Y, k, N[m]), np.exp(rg.normal(0, .06, (m.sum(), 3))))
    print('  小径 飛び石', n0, '縁', len(E), '礁', len(R), '草', n1, '帯', n2, '彩り', n3, '貝', len(X)); s.save()
if __name__ == '__main__': build()

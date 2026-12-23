"""6b 海藻林と岩礁の配置：流れ・起伏・空き地の表から、岩群の文法と、間隔を保った散布で植える。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.s6_sea.common import *
from world.s6_sea.plants import *
from world.s6_sea.rocks import *
import numba as nb
YAW = np.degrees(np.arctan2(TIDE[0], TIDE[2])); _O = None; MINE = None
def occ(x, z):
    global _O
    if _O is None: f = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'occ.npz'); _O = np.unpackbits(np.load(f)['H'])[:950000].reshape(1000, 950).astype(bool) if os.path.exists(f) else np.zeros((1000, 950), bool)
    return _O[np.clip(((np.asarray(x) + 1000) / 2).astype(int), 0, 999), np.clip(((np.asarray(z) + 1400) / 2).astype(int), 0, 949)]
from scipy.spatial import cKDTree
_PT = cKDTree(np.concatenate([PATH[:, [0, 2]], CORR[:, [0, 2]]]))
def pathd(x, z): return _PT.query(np.stack([x, z], 1))[0]
def free(x, z, m=0.):
    """1=自分の土地。姫の道・回廊・左右の庭・宮殿の上・他区画が使っている床を除く。m=余白(m)"""
    x, z = np.asarray(x, float), np.asarray(z, float); d = pathd(x, z); ok = (d > 9 + m) & ~((x > -78 - m) & (x < 0) & (z > -70 - m) & (z < 26)) & ~((x > 0) & (x < 66 + m) & (z > -72 - m) & (z < 27 + m)) & (np.hypot(x, z + 205) > 90 + m) & (np.hypot(x - EYE[0], z - EYE[2]) > 16 + m) & ~occ(x, z)
    if m > 1.5: ok &= ~occ(x + m * .7, z) & ~occ(x - m * .7, z) & ~occ(x, z + m * .7) & ~occ(x, z - m * .7)
    return ok
def behind_head(x, z, top=20.):
    """姫の頭の後ろ（画面 600..765）と主塔の前には背の高い物を立てない"""
    P = np.stack([x, ground(x, z) + top, z], 1); u, v, w = screen(P); return (w > 0) & (u > 470) & (u < 768) & (w < 330) & (v < 455)
def sway(x, z, a=.16, b=.14):
    """その場の潮：TIDE に渦(curl)を足した水平のずれ（高さ1mあたり）"""
    c = curl(np.stack([x, 0 * x + 5., z], 1) / 46., .55, 61); return TIDE * a * (.8 + 1.3 * fbm(np.stack([x, 0 * x, z], 1), 1 / 70., 2, 62).astype(float))[:, None] + c * [1, 0, 1] * b * .9
def edge(x, z):
    """林の縁からの深さ 0..1：庭側の境（x=-78, z=-70 の線）を雑音で波打たせ、縁ほど小さくまばらに"""
    n = fbm(np.stack([x, 0 * x, z], 1), 1 / 17., 3, 78).astype(float); t = np.maximum(ss(0, 20, -78 - x + 22 * n), ss(0, 17, -70 - z + 20 * n)); return np.where((x < 0) & (x > -130) & (z > -110), t, 1.)
def tufts(x, z, size=11.):
    """群れ（差し渡し約 size m の升）ごとの乱数3つ：向き・傾き・丈"""
    i = cell(np.stack([x + 3 * np.sin(z / 9.), 0 * x, z], 1), 1 / size, 79)[:, 2].astype(float); return i, (i * 97.131) % 1, (i * 571.77) % 1
def plant(b, names, X, s, rg, w=None, sink=.12, shear=.16, tint=.045, hue_=None, yawv=34., clump=0.):
    """株を植える：向きは潮、幹は剪断で曲げる"""
    if not len(X): return 0
    x, z = X[:, 0], X[:, 1]; s = np.broadcast_to(s, (len(X),)); M = TRSn(np.stack([x, stick(x, z) - sink * s, z], 1), YAW + rg.normal(0, yawv, len(X)), s); if_ = clump > 0; i1, i2, i3 = tufts(x, z) if if_ else (0., 0., 0.)
    if if_: M = TRSn(np.stack([x, stick(x, z) - sink * s, z], 1), YAW + rg.normal(0, yawv * .6, len(X)) + clump * 150 * (i1 - .5), s); M[:, :, 1] *= (.55 + .95 * i3)[:, None]
    M[:, :, 1] += sway(x, z, shear, shear * .9) * (s * ((.05 + 2.3 * i2 ** 1.4) if if_ else 1.))[:, None]; q = rg.choice(len(names), len(X), p=w); t = np.exp(rg.normal(0, tint, (len(X), 3)))
    if hue_ is not None: t = t * hue_(x, z)
    keep = np.ones(len(X), bool)                                      # いちばん近い天然橋の下は、揺り籠の物語のために砂地に空ける
    o = crib(); keep = np.hypot(x - o[0], z - o[1]) > 4.6 + (2.0 if names[0][0] in '大帯' else 0)
    from world.s6_sea.small import trail; T = trail(); keep &= cKDTree(T[:, [0, 2]]).query(np.stack([x, z], 1))[0] > (.9 if names[0][0] == '海' else 2.2)      # 行列の跡に草を被せない
    for i, n in enumerate(names):
        if ((q == i) & keep).any(): b.put(n, M[(q == i) & keep], t[(q == i) & keep])
    b.count('株', len(X)); return len(X)
def region(kind):
    """土地の相：0..1 の確からしさ。森=昆布、原=海草、岩"""
    def f(x, z):
        P = np.stack([x, 0 * x, z], 1); n = fbm(P, 1 / 55., 3, 71).astype(float); m = fbm(P, 1 / 21., 3, 72).astype(float); west = ss(-78, -92, x) * ss(-275, -245, x) * ss(-300, -285, z) * ss(46, 28, z); gor = np.exp(-((z + 86 + .10 * x) / 15.) ** 2) * ss(240, 200, np.abs(x)) * ss(12, 24, np.abs(x - 4)); foot = ss(150, 138, np.hypot(x, z + 205)) * ss(-150, -132, z); east = ss(66, 80, x) * ss(230, 200, x) * ss(-90, -76, z + .1 * x) * ss(60, 40, z)
        if kind == '森': return np.clip(west * ss(-.10, .12, n + .3 * m) * .95 + gor * .75 + foot * .5 + east * .55 * ss(.02, .16, n), 0, 1)
        if kind == '原': return np.clip(ss(.02, .16, m + .3 * n) * (ss(-300, -260, x) * ss(300, 260, x) * ss(-300, -260, z) * ss(80, 64, z)), 0, 1)
    return f
_PL = None
def plan():
    global _PL
    if _PL is None: _PL = _plan()
    return _PL
def _plan():
    """岩群の骨格：谷の縁・丘の裾・林の縁・右の野に、間隔を保って中心と半径を決める（海底の吹きだまりと共有する）"""
    C = poisson([-290, -300], [290, 70], 24, 6000, 11, lambda x, z: np.clip(.9 * np.exp(-((np.abs(z + 86 + .1 * x) - 24) / 9.) ** 2) * (np.abs(x) < 250) + .8 * (np.abs(np.hypot(x, z + 205) - 134) < 10) * (z > -150) + .22 * region('森')(x, z) + .10 * (x > 70), 0, 1)); rg = np.random.default_rng(6060); q = (90.1383, 15.589, 7.6); L = [q] if free(np.array([q[0]]), np.array([q[1]]), 9.)[0] else []      # 揺り籠の橋の席だけは、他区画の形が変わっても動かさない
    for x, z in C:
        r = float(rg.uniform(4.5, 9.5)) * (1.25 if abs(x) > 90 else 1); k = r * 1.3
        if np.hypot(x + 96, z - 17) > 24 and free(np.array([x]), np.array([z]), k)[0] and all(np.hypot(x - a, z - c) > k + q * 1.3 for a, c, q in L) and not behind_head(np.array([x]), np.array([z]), 14.)[0]: L.append((float(x), float(z), r))
        if len(L) >= 46: break
    return L
def crib():
    """揺り籠の橋を架ける岩群：右の庭の外で、いちばん姫に近いもの"""
    return min(((x, z) for x, z, r in plan() if x > 72 and z > -20), key=lambda q: np.hypot(*q))
def build():
    nb.set_num_threads(1); s = Stage('forest'); b = s.b; plants(b); coral_parts(b); rock_parts(b); rg = np.random.default_rng(606); g = Grammar(b, 607); busy = []
    def ok(x, z, r): return bool(free(np.array([x]), np.array([z]), r)[0]) and all(np.hypot(x - a, z - c) > r + q for a, c, q in busy)
    def rock(nm, x, z, k, sink=.4, yaw=None, cover=1.): put_rock(b, rg, nm, x, z, k, rg.uniform(0, 360) if yaw is None else yaw, sink, cover=cover); b.count('岩')
    # ---- 岩群の文法：群 → 主岩（岩柱|天然橋|段礁）→ 裾の礁 → 転石 → 欠けた岩屑
    @g.rule('群', 1.)
    def _(g, q): g('主', q); [g('裾', c) for c in q.polar(g.rg.integers(2, 5), r=q.a['r'] * g.rg.uniform(.75, 1.05), a0=g.rg.uniform(0, 360))]; [g('転石', c) for c in q.polar(g.rg.integers(5, 10), r=q.a['r'] * g.rg.uniform(1.1, 1.5), a0=g.rg.uniform(0, 360))]
    @g.rule('主', 1.2)
    def _(g, q): k = q.a['r'] / 8 * g.rg.uniform(.85, 1.25); rock(f'岩柱{g.rg.integers(3)}', *q.o[[0, 2]], k)
    @g.rule('主', .5)
    def _(g, q): k = q.a['r'] / 9; rock(f'天然橋{g.rg.integers(2)}', *q.o[[0, 2]], k, yaw=g.rg.uniform(-35, 35)); rock(f'岩柱{g.rg.integers(3)}', *(q.at(q.a['r'] * .9, 0, -2))[[0, 2]], k * .7)
    @g.rule('主', .7)
    def _(g, q): rock(f'段礁{g.rg.integers(3)}', *q.o[[0, 2]], q.a['r'] / 7 * g.rg.uniform(.9, 1.2)); rock(f'岩柱{g.rg.integers(3)}', *(q.at(1.5, 0, -q.a['r'] * .35))[[0, 2]], q.a['r'] / 13)
    @g.rule('裾')
    def _(g, q): rock(f'段礁{g.rg.integers(3)}', *q.o[[0, 2]], g.rg.uniform(.28, .62) * q.a['r'] / 8, .5)
    @g.rule('転石')
    def _(g, q): j = g.rg.normal(0, .15 * q.a['r'], 2); rock(f'転石{g.rg.integers(3)}', q.o[0] + j[0], q.o[2] + j[1], g.rg.lognormal(-.1, .5), .35, cover=.7)
    for x, z, r in plan():
        busy.append((x, z, r * 1.3))
        if (x, z) == crib(): rock('天然橋0', x, z, 1.27, yaw=27.); q = Scope((x, 0, z), a=dict(r=r)); [g('転石', c) for c in q.polar(8, r=r * 1.25, a0=20)]      # 揺り籠の橋（6b の目玉）
        else: g('群', Scope((x, 0, z), a=dict(r=r)))
    nrock = len(busy)
    # ---- 6b の目玉：右の庭の下、都市との境に立つ「藻の門」…大きな天然橋と昆布の並木
    X = poisson([-300, -300], [300, 60], lambda x, z: 5.2 + 4 * np.clip(fbm(np.stack([x, 0 * x, z], 1), 1 / 30., 2, 74), -.4, .6), 60000, 12, region('森')); clear = np.array([all(np.hypot(x - a, z - c) > q * .62 for a, c, q in busy) for x, z in X]); X = X[free(X[:, 0], X[:, 1], 2.) & clear & (np.hypot(X[:, 0] + 90, X[:, 1] - 20) > 27)]; k = np.clip(rg.lognormal(.0, .34, len(X)), .45, 1.75); e = behind_head(X[:, 0], X[:, 1], 18 * k.max()); X, k = X[~e], k[~e]; e = edge(X[:, 0], X[:, 1]); m = rg.random(len(X)) < .15 + .90 * e; X, k = X[m], (k * (.34 + .66 * e))[m]; N3 = lambda x, z, f, o: fbm(np.stack([x, 0 * x, z], 1), 1 / f, 2, o).astype(float); hz = lambda x, z: mixc(np.ones(3), lch(.95, .030, 215) / lch(.95, .030, 215).max(), ss(.02, .22, N3(x, z, 45., 75))); rose = N3(X[:, 0], X[:, 1], 30., 76) + rg.normal(0, .05, len(X)) > .07; K = ['大昆布0', '大昆布1', '大昆布2']   # 色の斑は掛け算でなく株の植え分けで（緑×暖色は焦げ茶に転ぶ）
    n1 = plant(b, K, X[rose], k[rose], rg, [.10, .80, .10], shear=.16, clump=1.) + plant(b, K, X[~rose], k[~rose], rg, [.48, .07, .45], shear=.16, hue_=hz, clump=1.)
    X = poisson([-300, -300], [300, 70], 3.0, 60000, 13, lambda x, z: .55 * region('森')(x, z) + .12 * region('原')(x, z)); X = X[free(X[:, 0], X[:, 1], 1.5) & (np.hypot(X[:, 0] + 92, X[:, 1] - 20) > 19)]; X = X[~behind_head(X[:, 0], X[:, 1], 5.)]; n2 = plant(b, ['帯昆布0', '帯昆布1', '帯昆布2'], X, np.clip(rg.lognormal(-.25, .35, len(X)), .3, 1.4), rg, [.45, .35, .20], shear=.18, clump=.7)
    # ---- 林の端のほどけ：縁から庭側・谷側へ 14m、若い株と低い藻が離れるほど小さくまばらに
    X = poisson([-135, -112], [-40, 40], 1.25, 60000, 16, lambda x, z: (1 - edge(x, z)) * np.exp(-np.maximum(np.minimum(np.maximum(x + 78, 0), np.maximum(z + 70, 0)), 0) / 6.) * .8); m = (near(X[:, 0], X[:, 1]) > .9) & (pathd(X[:, 0], X[:, 1]) > 9) & (np.hypot(X[:, 0] + 92, X[:, 1] - 20) > 21); X = X[m]; q = np.exp(-np.maximum(np.minimum(np.maximum(X[:, 0] + 78, 0), np.maximum(X[:, 1] + 70, 0)), 0) / 7.); n5 = plant(b, ['帯昆布0', '帯昆布1', '帯昆布2', '羽藻0', '羽藻1', 'あおさ0', 'あおさ1', '海草0', '海草2'], X, np.clip(rg.lognormal(-.35, .35, len(X)), .3, 1.1) * (.35 + .65 * q), rg, [.14, .13, .12, .13, .12, .12, .10, .07, .07], shear=.12, clump=.6)
    # ---- 海草の草原：斑を作って数万株
    X = poisson([-300, -300], [300, 80], .62, 900000, 14, lambda x, z: region('原')(x, z) ** 1.5 * np.clip(1.4 - np.hypot(x, z) / 260, .12, 1)); X = X[free(X[:, 0], X[:, 1], .5) & (np.hypot(*(gnormal(X[:, 0], X[:, 1])[:, [0, 2]].T)) < .5) & ((np.hypot(X[:, 0] + 96, X[:, 1] - 17) > 14) | (rg.random(len(X)) < .06))]; X = X[rg.permutation(len(X))[:60000]]; n3 = plant(b, [f'海草{i}' for i in range(4)], X, np.clip(rg.lognormal(.15, .3, len(X)), .5, 2.2), rg, shear=.22, sink=.03, tint=.09, yawv=30)
    X = poisson([-300, -300], [300, 80], 1.6, 60000, 15, lambda x, z: .10 * region('原')(x, z) + .10 * region('森')(x, z)); X = X[free(X[:, 0], X[:, 1], .6)][:3500]; n4 = plant(b, ['羽藻0', '羽藻1', 'あおさ0', 'あおさ1', '枝0', '枝1', '枝2', '脳0', '脳1', '卓1', '管0', '管1'], X, np.clip(rg.lognormal(.0, .3, len(X)), .5, 1.8), rg, shear=.05, sink=.04)
    g.done(); print('  岩群', nrock, '昆布', n1, '帯', n2, '海草', n3, '彩り', n4, '縁', n5); s.save()
if __name__ == '__main__': build(); merge(['seabed', 'swim', 'forest']).write()

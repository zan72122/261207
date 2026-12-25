"""z3_east: 泉の東の岸（a）・隊商宿（b）・都へ向かう古道と水道橋（c）。規則と seed から生成する"""
import sys, math, numpy as np
import core.kit as K, core.folk as F
from core import terrain as TR
from core.zone import Zone, tint, eul
from core.kit import join, box, spline, tube, lathe, cyl, grid
from zones.z3_east.parts import *
from render.shots import sight
SEED = int(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1].isdigit() else 31
Z = Zone('z3_east', seed=SEED); r = np.random.default_rng(SEED); T = Z.T; H = lambda x, y: float(T.height(x, y)); sin, cos, rad, deg = math.sin, math.cos, math.radians, math.degrees
def _near_cuts(x, y, z, _f=T.ground.cut):
    """build の中だけの近道: 1点ずつ高さを聞く時は、近くにある切り盛りだけを調べる（結果は同じ）"""
    g = T.ground
    if x.size > 64: return _f(x, y, z)
    g.build()
    if len(g.cuts) != getattr(g, '_n', -1): g._n = len(g.cuts); q = np.array([c[:4] + c[7:8] for c in g.cuts]).reshape(-1, 5); g._c = (q[:, 0], q[:, 1], np.hypot(q[:, 2], q[:, 3]) / 2 + q[:, 4])
    a = g.cuts; X, Y, R_ = g._c; g.cuts = [a[k] for k in np.nonzero((X + R_ > x.min()) & (X - R_ < x.max()) & (Y + R_ > y.min()) & (Y - R_ < y.max()))[0]]
    try: return _f(x, y, z)
    finally: g.cuts = a
T.ground.cut = _near_cuts
# ---------- 置き方の道具 ----------
def euler(R): return (deg(math.atan2(R[2, 1], R[2, 2])), deg(-math.asin(np.clip(R[2, 0], -1, 1))), deg(math.atan2(R[1, 0], R[0, 0])))
def lay(name, x, y, yaw=0., align=1., sink=0., z=None, e=.4, pre=None, **k):
    """地面の傾きに正しく沿わせて置く。pre: 先に掛ける回転（倒れた石など）"""
    n = T.normal(np.array([x]), np.array([y]), e)[0] * [align, align, 1]; n = n / np.linalg.norm(n); ax = np.array([-n[1], n[0], 0.]); s = np.linalg.norm(ax); R = np.eye(3)
    if s > 1e-6: ax /= s; A = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); R = np.eye(3) + s * A + (1 - n[2]) * A @ A
    R = R @ rotm(0, 0, yaw); R = R if pre is None else R @ pre; return Z.put(name, x, y, H(x, y) - sink if z is None else z, rot=euler(R), **k)
class Path:
    """折れ線をなめらかにした道。s は道のり m"""
    def __init__(s, pts, n=600): s.p = spline(np.array(pts, float), n); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(s.p, axis=0), axis=1))]; s.d, s.L = d, d[-1]
    def at(s, q, off=0.):
        """位置と進行の向き（単位ベクトル）。off は右へのずれ"""
        x, y = np.interp(q, s.d, s.p[:, 0]), np.interp(q, s.d, s.p[:, 1]); a, b = np.clip(q - .5, 0, s.L), np.clip(q + .5, 0, s.L); t = np.array([np.interp(b, s.d, s.p[:, 0]) - np.interp(a, s.d, s.p[:, 0]), np.interp(b, s.d, s.p[:, 1]) - np.interp(a, s.d, s.p[:, 1])]); t /= np.linalg.norm(t) + 1e-9; return x + off * t[1], y - off * t[0], t
    def near(s, x, y): return np.sqrt(((np.asarray(x)[..., None] - s.p[::4, 0]) ** 2 + (np.asarray(y)[..., None] - s.p[::4, 1]) ** 2).min(-1))
face = lambda t: deg(math.atan2(t[0], -t[1]))       # 生き物の正面（-y）を t へ向ける yaw
run = lambda t: deg(math.atan2(t[1], t[0]))         # +x を t へ向ける yaw
DOWN = 196.
pr = lambda n, m, **k: Z.proto(n, m, **k)
tn = lambda s=.05: tint(-abs(r.normal(0, s * 1.3)), 1 + min(abs(r.normal(0, .3)), .7), r.uniform(45, 110))   # 個体差は暗い側へ。明るくすると自分で光って見える
# ---------- 舞台の骨組み ----------
G, GY = np.array([45.4, 27.3]), 16.5; ca, sa = cos(rad(GY)), sin(rad(GY)); L2W = lambda x, y: (G[0] + x * ca - y * sa, G[1] + x * sa + y * ca)   # 隊商宿の正面中央
GAPS, FILL, KP = ((217, 1), (240, 2), (290, 4), (345, 3), (398, 3)), ((206, 1), (231, 1), (258, 2), (314, 3), (368, 2), (424, 2)), 7       # 水道橋の落ちた所（y, 径間数）・石で塞いだ所（y）・職人の足場の径間
BR, BYAW = (30.6, 14.2), -16.; bw = lambda q, o=0.: (BR[0] + q * cos(rad(BYAW)) - o * sin(rad(BYAW)), BR[1] + q * sin(rad(BYAW)) + o * cos(rad(BYAW)))
PV = (30.5, -4.9)                                    # 茶屋の東屋（水の上）
[Z.block(*L2W(x, y), 5.6) for x in (-6.5, 0, 6.5) for y in (2, 9, 16)]; [Z.block(*L2W(0, y), 3.4) for y in (-4, -7, -10)]  # 宿の床と段には草や石を散らさない
# ---------- 道・水道橋の骨組みと、地面への書き込み（物を置く前に済ませる）----------
PA = Path([(37.4, 12.0), (39.0, 11.2), (39.6, 8.0), (38.4, 3.0), (38.2, -2.0), (38.0, -4.8)]); PB = Path([(37.4, 12.0), (40.5, 13.4), (44.0, 16.2), (48.6, 19.4)]); PC = Path([(23.8, 16.0), (22.8, 18.6), (22.3, 21.6)])
RD = Path([(50.6, 17.7), (44, 18.0), (38.2, 19.2), (33.6, 20.4), (31.3, 27), (29.9, 33.5), (29.0, 39.0), (27.7, 42.8), (28.5, 48.0), (28.4, 55), (31.5, 70), (35, 88), (39, 110), (43, 140), (47, 165), (49.5, 185), (49, 205), (48, 225), (49, 250), (46, 285), (40.5, 320), (39.5, 350), (44.5, 385), (56, 420), (74, 455), (97, 497)], 1600)
PE = Path([(172, 16), (140, 11), (108, 9.5), (84, 12.5), (66, 14.5), (54, 15.5)])
SPUR = Path([(128, 194), (112, 189), (96, 187), (82, 188.5), (70, 194), (60, 203), (52, 212)])
SAR = sarai(np.random.default_rng(SEED + 5)); I = SAR[2]; u, v = np.meshgrid(np.linspace(-I['court'][0], I['court'][0], 9), np.linspace(I['court'][1] - 2.5, I['court'][2] + 1.6, 9)); ZF = float(np.max(T.height(*L2W(u, v)))) + .10; print('隊商宿の床', round(ZF, 2), '正面の地面', round(H(*L2W(0, -3)), 2))
WS = (36.5, 6.4); wz = H(*WS) + .10
AQ = Path([(160, 230), (141, 218), (121, 207.5), (100, 201), (81, 200), (66, 206), (59, 218), (58, 236), (58, 262), (55, 293), (50.5, 325), (49.5, 354), (55, 386), (66.5, 417), (85, 450), (108, 492)], 1600); ZD = lambda s: 20.0 - .9 * TR.smooth(10, 110, s) - 1.4 * TR.smooth(110, 420, s)
# 径間の幅は 5.7〜9.7m でゆらぎ、4か所は橋げたごと落ちている（等間隔の影が櫛の目に見えないように）
ra = np.random.default_rng(SEED + 77); SX, SE = [], [0.]
while SE[-1] < AQ.L - 9: k = len(SX); SX.append(float(np.clip(1. + .16 * sin(k * .9 + 1.) + .11 * sin(k * 2.3 + .4) + ra.normal(0, .035), .75, 1.28))); SE.append(SE[-1] + BAY * SX[-1])
NB = len(SX); SM = [(SE[k] + SE[k + 1]) / 2 for k in range(NB)]; J = [AQ.at(q) for q in SE]; ph = ra.uniform(0, 6.28, 3); seq = []
mid_ = np.array([((J[k][0] + J[k + 1][0]) / 2, (J[k][1] + J[k + 1][1]) / 2) for k in range(NB)])
for k in range(NB):
    d = .5 + .30 * sin(k * .55 + ph[0]) + .24 * sin(k * 1.37 + ph[1]) + ra.normal(0, .10); c = 'horn' if d > .93 else 'crown' if d > .82 else 'bare' if d > .72 else 'notop' if d > .60 else 'chip' if d > .36 else 'patch' if d > .28 and seq and seq[-1] != 'patch' else 'ok'
    if len(seq) > 1 and seq[-1] == c == 'horn' and seq[-2] == c: c = 'crown'
    if float(ZD(SM[k])) + .1 > float(sight(*mid_[k])) and c not in ('horn',): c = 'bare'  # 都を隠す所は上段が落ちている
    seq.append(c)
for yy, n in GAPS: k = min((k for k in range(12, NB - 3)), key=lambda k: abs(mid_[k, 1] - yy)); seq[k:k + n] = ['gap'] * n; seq[k - 1] = seq[k + n] = 'bare'
for yy, n in FILL:
    k = min((k for k in range(12, NB - 3) if seq[k] != 'gap'), key=lambda k: abs(mid_[k, 1] - yy))
    for j in range(k, k + n): seq[j] = 'fillin' if seq[j] != 'gap' else 'gap'
seq[KP] = 'patch'; kp = KP
# 踏み道と轍（Z.path は曲線を自分で滑らかにするので、点は間引いて渡す）
def way(path, w, s_, tracks=None, s0=0., s1=None, off=0., step=5., **k): q = np.linspace(s0, s1 or path.L, max(3, int(((s1 or path.L) - s0) / step) + 1)); Z.path([path.at(a, off)[:2] for a in q], w=w, s_=s_, tracks=tracks, **k)
YQ = lambda y: float(RD.d[np.argmax((RD.p[:, 1] >= y) & (RD.d > 30))]); BURY = [(YQ(78), YQ(90)), (YQ(114), YQ(127))]          # 北の道が砂に埋まる区間（埋まる→現れる を2回）
bury = lambda q: max(float(TR.smooth(a - 5, a, q) * (1 - TR.smooth(b, b + 5, q))) for a, b in BURY)
xb_ = np.array(bw(9.)); WHL = (32.7, 2.3); BSN = (WHL[0] + 6.95 * cos(rad(8)) - .62 * sin(rad(8)), WHL[1] + 6.95 * sin(rad(8)) + .62 * cos(rad(8))); FC = lambda x, y: L2W(x, y - 13.); RS_ = (73.5, 186.)
CART = Path([(172, 16), (140, 11), (108, 9.5), (84, 12.5), (68, 13.2), (57.5, 12.2)]); YARD = tuple(FC(3.0, -1.5)); GARD = (66.1, 1.2)
way(RD, 2.8, .60, 'camel', lanes=2); way(RD, .9, .15, 'foot', YQ(50), YQ(200), off=1.75); way(SPUR, 2.4, .55, 'camel', lanes=2); way(PE, 1.6, .40, 'camel', 0, PE.L - 3); way(CART, 2.3, .35, 'cart')
way(PA, 1.8, .60, 'many', step=2.5); way(PB, 2.4, .70, 'many', step=3.); way(PC, 1.4, .5, 'foot', step=2.)
for pts, w_, s_, tr in (([(38.9, 9.0), (38.4, 7.6), (37.3, 6.6)], 1.0, .6, 'foot'), ([(38.6, 1.5), (38.0, 4.4), (37.2, 5.9)], .9, .35, 'foot'), ([(38.6, -5.2), (38.5, -8.0), (37.4, -10.2), (36.6, -11.4)], .9, .35, 'foot'),   # 洗い場・小舟へ
        ([(48.6, 19.4), tuple(L2W(0, -14.2)), YARD, tuple(FC(7.5, -1.6)), (61.5, 11.0), (64.5, 6.0), GARD], 1.7, .6, 'many'), ([GARD, (59.5, -1.5), (52, -4.6), (45.5, -5.2), (39.2, -5.0)], 1.2, .5, 'foot'),   # 宿の庭 → 荷降ろし場 → 菜園 → 茶屋
        ([(69.0, 5.6), (67.0, 8.0), (63.0, 10.6)], 1.0, .4, 'foot'), ([(73.6, 182.4), (69.8, 179.6), (62.5, 182.4), (55, 189), (49.6, 197)], 1.6, .6, 'many'), ([(74.6, 182.0), (80, 179.6), (86, 177.0), (92, 176.2)], 1.2, .4, 'foot'), ([(37.6, 143.6), (39.6, 141.0), (42.6, 139.5)], 1.0, .4, 'foot')):   # 天幕 → 庭／休み処 → 道・柱の広場／道ばたの天幕 → 道
    Z.path(pts, w=w_, s_=s_, tracks=tr)
Z.path([(37.0, -12.5), (35.6, -12.0), (34.2, -11.5), (32.9, -11.1)], w=1.1, s_=1.); Z.wet((*BSN, .80), band=.75, salt=.35)      # 舟を引いた溝／水鉢のまわりにこぼれた水
# 吹きだまり: 物を載せず、砂の面そのものを丸く盛る（裾の傾きは 0 で消え、砂紋もそのまま続く）
SAND = []
def mound(x, y, h, f=1.5, core=.3): SAND.append((float(x), float(y), f * 1.25 + core, f * 1.0, h, DOWN + ra.normal(0, 14)))
def hump(x, y, h, f):
    """低く広い盛り。向きをずらした2つを重ねて丸い形を崩す。急な斜面では段になるので作らない"""
    if float(T.slope_deg(np.array([x]), np.array([y]), 1.5)[0]) > 9: return
    a = ra.uniform(0, 6.28); mound(x, y, h, f, ra.uniform(.3, 1.1)); mound(x + .55 * f * cos(a), y + .55 * f * sin(a), h * ra.uniform(.35, .75), f * ra.uniform(.65, .95), ra.uniform(.2, .9))
def tail(x, y, h, n=3, f=1.4, st=1.0, yaw=DOWN): e = (cos(rad(yaw)), sin(rad(yaw))); [mound(x + e[0] * st * j, y + e[1] * st * j, h * (1 - j / n) ** 1.2, f * (1 - .16 * j)) for j in range(n)]
for x_, y_, h_, f_ in ((10.5, 20.2, .9, 2.4), (4.5, 20.4, .7, 2.0), (-7.4, 20.6, .6, 1.7)): tail(*L2W(x_, y_), h_, 2, f_, 1.5)   # 西の細い道には張り出させない
for a_, b_ in BURY:
    for c_ in ((a_ + b_) / 2 - 3.4, (a_ + b_) / 2 + 3.2):
        for j, h_ in enumerate((.16, .34, .42, .30, .14)): x_, y_, t_ = RD.at(c_ + (j - 2) * .7, (2 - j) * 1.75); mound(x_, y_, h_, 2.9)
for q_ in ra.uniform(YQ(60), YQ(150), 9): x_, y_, t_ = RD.at(q_, ra.choice([-1, 1]) * ra.uniform(1.9, 3.2)); (hump(x_, y_, ra.uniform(.10, .22), ra.uniform(2.0, 3.6)) if bury(q_) < .3 else None)
LAMP = []; k = 0
for q_ in np.arange(14, RD.L - 4, 12.5):
    x_, y_, _ = RD.at(q_ + ra.normal(0, .5), 2.35 * (1 if k % 2 else -1)); k += 1
    if TR.shore(x_, y_) < 1.5 or 23 < y_ < 43: continue  # 宿と町の家の間の狭い所には立てない
    LAMP.append((x_, y_, k)); (hump(x_ - ra.uniform(.6, 2.6), y_ + ra.uniform(-1.8, 1.8), ra.uniform(.10, .24), ra.uniform(2.6, 4.6)) if y_ < 260 and ra.random() < .32 else None)
COL = [(88 + (i % 4) * 4.6 + ra.normal(0, .3), 173.5 + (i // 4) * 5.2 + ra.normal(0, .3)) for i in range(8)]; [hump(x_ - ra.uniform(.4, 1.4), y_ + ra.uniform(-.8, .8), ra.uniform(.16, .30), ra.uniform(1.8, 3.0)) for i, (x_, y_) in enumerate(COL) if i in (0, 3, 5)]
for k in range(NB + 1): x_, y_, _ = J[k]; (hump(x_ - ra.uniform(.6, 3.0), y_ + ra.uniform(-2.6, 2.6), ra.uniform(.16, .50), ra.uniform(2.6, 5.0)) if float(ZD(SE[k])) - H(x_, y_) > 1.5 and ra.random() < .55 else None)
# 平らに均す所（水飼い場2つ）、切り下げる所（洗い場の石段・宿の床下）
TR1, TR2 = FC(6.6, -3.9), (RS_[0] - 7.6, RS_[1] - 3.0); flat = [(*FC(7.9, -3.9), 4.4, 3.0, H(*FC(7.9, -3.9)), GY, 1.6), (RS_[0], RS_[1] + .1, 6.4, 3.6, H(*RS_) - .40, -8, 5.6), (TR2[0] + .9, TR2[1] + .55, 3.4, 2.4, H(TR2[0] + .9, TR2[1] + .55) - .20, 31.4, 3.6)]
for q_ in SAND: Z.heap(*q_)
for x_, y_, w_, d_, z_, a_, f_ in flat: Z.cut(x_, y_, w_, d_, z_, a_, f_, True)
for x_, y_, w_, d_, z_, f_ in ((27.9, 42.4, 3.0, 5.0, 2.02, 2.6), (30.0, 34.0, 2.4, 3.6, 1.72, 1.8)): Z.cut(x_, y_, w_, d_, z_, 0, f_)   # 宿の西の細い道: 隊商の通る幅だけ、寄せた砂の急な縁をならす
for i in range(8): Z.cut(WS[0] - (i + .5) * .46, WS[1], .46, 4.3, wz + .03 - .165 * i - .2, 0, .3)
Z.cut(*L2W(0, I['D'] / 2), I['W'] - .8, I['D'] - .8, ZF - .15, GY, .4); print('地面への書き込み', {k: len(v) for k, v in T.ground.z['z3_east'].items()})
# ---------- 人・らくだの原型 ----------
PEOPLE = {'walk_a': ('walk', 'cloth_teal', 'cloth_saffron', 'turban', None), 'walk_b': ('walk', 'cloth_rose', 'cloth_teal', 'scarf', None), 'walk_c': ('walk', 'cloth_violet', 'cloth_rose', 'hood', 'staff'), 'lead_a': ('lead', 'cloth_red', 'cloth_cream', 'turban', None), 'lead_b': ('lead', 'cloth_violet', 'cloth_teal', 'turban', None), 'head_a': ('carry_head', 'cloth_violet', 'cloth_teal', 'scarf', None), 'carry_a': ('carry', 'cloth_teal', 'cloth_red', 'turban', 'basket'), 'carry_b': ('carry', 'cloth_violet', 'cloth_cream', 'scarf', 'basket'), 'sit_a': ('sit', 'cloth_teal', 'cloth_saffron', 'turban', None), 'sit_b': ('sit', 'cloth_rose', 'cloth_cream', 'scarf', None), 'sit_c': ('sit', 'cloth_violet', 'cloth_rose', 'hood', None), 'stand_a': ('stand', 'cloth_violet', 'cloth_saffron', 'turban', None), 'point_a': ('point', 'cloth_teal', 'cloth_rose', 'turban', None), 'kid_a': ('stand', 'cloth_red', 'cloth_saffron', 'scarf', None)}   # 生成りの衣は朝日で肌の色に転ぶので使わない
for i, (n, (ps, ro, sc, ht, prp)) in enumerate(PEOPLE.items()): pr('p_' + n, F.person(ps, ro, sc, ['skin_b', 'skin_a', 'skin_c'][i % 3], 1.68 if n != 'kid_a' else 1.18, 40 + i, ['cloth_red', 'cloth_saffron', 'cloth_teal'][(i + 1) % 3], woman=ht != 'turban', hat=ht, prop=prp, res=.027), type='character', parts=[], coll='cylinder')
def who(n, x, y, t=None, yaw=None, z=None, **k): Z.block(x, y, .8); return Z.put('p_' + n, x, y, z=z, yaw=face(t) if yaw is None else yaw, scale=r.uniform(.95, 1.05), tint=tn(.03), interact=dict(pos=(0, -.8, 1.2), action='greet'), **k)
for i, bl in enumerate(('carpet', 'cloth_red', 'cloth_teal', 'cloth_saffron')): pr(f'camel_{i}', F.camel('walk', 3 + i, True, ['camel', 'camel', 'fur_dark', 'fur_white'][i], bl, res=.05), type='character', coll='box')
pr('camel_stand', F.camel('stand', 11, True, 'camel', 'cloth_violet', res=.05), type='character'); pr('camel_bare', F.camel('stand', 12, False, res=.05), type='character'); pr('camel_sit', F.camel('sit', 13, False), type='character'); pr('camel_sitload', F.camel('sit', 14, True, 'camel', 'cloth_red'), type='character'); pr('camel_drink', F.camel('drink', 15, False, 'fur_dark', res=.045).warp(lambda P: np.c_[P[:, :2], P[:, 2] + np.interp(P[:, 1], [-2.1, -2.0, -1.65, -1.3, -1.0], [.20, .22, .36, .21, 0]) * (P[:, 2] < 1.6)]), type='character'); pr('camel_howdah', F.camel('walk', 16, False, 'fur_white', res=.05) + howdah(), type='character')
def camel(n, x, y, t=None, yaw=None, **k): return lay('camel_' + str(n), x, y, face(t) if yaw is None else yaw, .8, .02, e=.9, scale=k.pop('scale', r.uniform(.94, 1.08)), tint=tn(.05), interact=dict(pos=(0, -2.4, 1.2), action='pet'), **k)
pr('bird', F.bird(1.0, .32)); pr('bird_b', F.bird(.9, -.12)); pr('duck', duck(), type='character'); pr('duck_b', duck('fur_dark'), type='character')
def drinker(x, y, yaw, side):
    """石の水槽と、縁ごしに首を下ろして飲むらくだ。水槽の長い向きが yaw、らくだは side の側から水槽を向く"""
    z = Z.put('trough', x, y, yaw=yaw, sink=.02); Z.block(x, y, 1.6); a = rad(yaw); n = np.array([-sin(a), cos(a)]) * side; q = r.uniform(-.3, .3); X, Y = np.array([x, y]) + n * 2.03 + np.array([cos(a), sin(a)]) * q; Z.put('camel_drink', X, Y, z + .02, yaw=face(-n), tint=tn(.05), interact=dict(pos=(0, -2.3, 1.1), action='pet')); Z.block(X, Y, 1.4)
FUR = {'camel', 'fur_dark', 'fur_white', 'hair_dark'}
def tie(name):
    """原型の面の上から、鼻綱を結ぶ点を選ぶ: あごの下（頭絡）と、荷の掛け布の後ろの上"""
    if name not in _tie:
        m = Z.protos[name]['mesh']; nm = np.array(m.names)[m.M]; V = lambda k: m.P[np.unique(m.F[k])]; red = V(nm == 'cloth_red'); red = red[red[:, 1] < -1.5]; hd_ = V(np.isin(nm, ['camel', 'fur_dark', 'fur_white'])); hd_ = hd_[hd_[:, 1] < hd_[:, 1].min() + .22]; q = red if len(red) else hd_; q = q[np.abs(q[:, 0] - np.median(q[:, 0])) < .05]; nose = q[np.argmin(q[:, 2])]
        c = V(np.array([k not in FUR and k not in ('rope', 'gold', 'wood', 'wood_dark') for k in nm])); c = c[(np.abs(c[:, 0]) < .10) & (c[:, 1] > .1) & (c[:, 2] < 2.12)]; _tie[name] = nose, c[np.argmax(c[:, 1] + .6 * c[:, 2])]
    return _tie[name]
_tie = {}
def world(name, a): p = Z.place[name][-1]; return (np.atleast_2d(a) * p[6:9]) @ eul(p[3:6]).T + p[:3]   # いま置いた物の、原型の座標 → 世界
def slack(a, b, body, sag=.34):
    """a から b へたるむ綱。前のらくだの尻に触れる間は張りを強める"""
    t = np.linspace(0, 1, 15)[:, None]
    while True:
        q = a + (b - a) * t - np.array([0, 0, 1.]) * sag * 4 * t * (1 - t); hit = False
        for c in q[1:8]: k = np.hypot(body[:, 0] - c[0], body[:, 1] - c[1]) < .06; hit |= bool(k.any() and body[k, 2].max() > c[2] - .02)
        if not hit or sag < .03: return q
        sag -= .04
def caravan(path, s, order, gap=3.9, off=0., lamp=0, walkers=True, tag=''):
    """らくだの隊列。先頭が道のり s、後ろへ gap ずつ。鼻綱は、あごの下から前のらくだの荷の後ろへ実際に結ぶ"""
    ropes = []; prev = None; back = np.cumsum(np.r_[0, gap * r.uniform(.94, 1.08, len(order))])
    for i, c in enumerate(order):
        n = 'camel_' + str(c); x, y, t = path.at(s - back[i], off + r.normal(0, .12)); camel(c, x, y, t); nose, rear = [world(n, q)[0] for q in tie(n)]; m = Z.protos[n]['mesh']; body = world(n, m.P[(m.P[:, 1] > .3) & (np.abs(m.P[:, 0]) < .3) & (m.P[:, 2] > 1.3)])
        if prev is not None: ropes.append(tube(slack(prev[0], nose, prev[1]), .012, 5, 'rope'))
        elif walkers: hx, hy, ht = path.at(s + 3.1, off + .25); who('lead_a', hx, hy, ht); mp = Z.protos['p_lead_a']['mesh']; sk = mp.P[np.unique(mp.F[np.char.startswith(np.array(mp.names)[mp.M], 'skin')])]; hand = world('p_lead_a', sk[np.argmax(sk[:, 1])])[0]; ropes.append(tube(slack(hand, nose, np.zeros((0, 3)), .16), .012, 5, 'rope'))
        prev = (rear, body)
        if walkers and i % 3 == 1: a, b, ht = path.at(s - back[i] + .4, off + r.choice([-1.15, 1.15])); (None if 34 < b < 46 and a < 34 else who(['walk_a', 'walk_b', 'walk_c', 'head_a', 'lead_b'][(i // 3) % 5], a, b, ht))
        if lamp and i % lamp == 0: q = world(n, [(.36, .15, 2.19), (.53, .15, 1.74), (.61, .15, 1.50)] if c == 'howdah' else [(.55, .06, 1.42), (.62, .06, 1.27), (.64, .06, 1.18)]); ropes.append(tube(q, .010, 5, 'rope')); Z.put('lampS', *q[-1][:2], q[-1][2] - LAMPH * .9 + .02, scale=.9, interact=dict(pos=(0, 0, 0), action='light'))   # 荷に下げた灯
    pr('ropes' + tag, join(ropes)); Z.put('ropes' + tag, 0, 0, 0)
    return path.at(s - len(order) * gap / 2)[:2]
# ---------- 小物の原型 ----------
P = lambda n, m, act='open', **k: pr(n, m, type='prop', **k)
pr('lampS', K.lantern(.42), type='lamp', coll='cylinder'); LAMPH = float(Z.protos['lampS']['mesh'].bounds()[1][2]); pr('lampB', K.lantern(.66, 'copper'), type='lamp', coll='cylinder')
for i in range(3): P(f'pot_{i}', K.pot([.62, .85, .45][i], i, ['terracotta', 'terracotta', 'ceramic_blue'][i]))
P('basket_f', basket(.25, .24, 'dates', 1)); P('basket_o', basket(.22, .20, 'cloth_saffron', 2)); P('basket_c', basket(.30, .30, None, 3))
for i, mt in enumerate(('rope', 'cloth_cream', 'cloth_stripe')): P(f'sack_{i}', sack(i, mt))
P('bale', bale(r)); P('bale_t', bale(r, 'cloth_teal')); P('crate', crate(r)); P('rolls', rolls(r)); P('table', table()); P('teaset', teaset()); P('rug', rug(1.5, 2.2, 'carpet', 3)); P('rug_b', rug(1.3, 1.9, 'cloth_stripe_teal', 5)); P('cush_r', cushion(.5, .15, 'cloth_red')); P('cush_t', cushion(.46, .14, 'cloth_teal')); P('cush_s', cushion(.5, .15, 'cloth_saffron'))
P('stool', join([cyl(.19, .05, 12, mat='wood', bevel=.012).move(0, 0, .33)] + [tube([(.16 * cos(a), .16 * sin(a), 0), (.10 * cos(a), .10 * sin(a), .34)], .018, 5, 'wood_dark') for a in (0, 2.1, 4.2)]))
P('bucket', lathe([(1e-4, 0), (.12, 0), (.16, .27), (.145, .27), (.11, .03), (1e-4, .03)], 14, 'wood') + lathe([(.128, .07), (.137, .07), (.143, .10), (.133, .10)], 14, 'iron') + tube(np.stack([.155 * np.cos(np.linspace(0, 3.14, 11)), np.zeros(11), .25 + .20 * np.sin(np.linspace(0, 3.14, 11))], -1), .008, 5, 'rope') + cyl(.135, .012, 14, mat='pool').move(0, 0, .19))
P('brazier', lathe([(1e-4, .18), (.20, .18), (.27, .32), (.25, .32), (.19, .21), (1e-4, .21)], 16, 'copper') + join([tube([(.2 * cos(a), .2 * sin(a), .24), (.26 * cos(a), .26 * sin(a), 0)], .014, 5, 'iron') for a in (0, 2.1, 4.2)]) + join([K.rock(.06, i, 1, .3, .8, 'flame' if i % 2 else 'wood_dark').move(.10 * cos(i), .10 * sin(i), .26) for i in range(7)]) + lathe(spline([(1e-4, 0), (.10, 0), (.13, .08), (.06, .16), (.05, .20), (1e-4, .21)], 12), 14, 'copper').move(0, 0, .32), act='light')
P('campfire', join([tube([(.42 * cos(a), .42 * sin(a), .05), (-.05 * cos(a), -.05 * sin(a), .16)], .045, 7, 'wood_dark') for a in (.2, 1.4, 2.7, 3.9, 5.2)] + [flame_tongue(h_, i).move(x_, y_, .07) for i, (x_, y_, h_) in enumerate(((0, 0, .62), (.11, .05, .42), (-.09, .08, .46), (.02, -.11, .36)))] + [K.rock(.07, i, 1, .3, .7, 'wood_dark').move(.2 * cos(i * 1.1), .2 * sin(i * 1.1), .03) for i in range(6)]), act='light')
P('oar', tube([(0, 0, 0), (0, 1.7, 0)], .018, 6, 'wood_pale') + box(.14, .45, .025, .008, 'wood_pale').move(0, 1.85, -.012)); P('staffs', join([tube([(x, 0, 0), (x * .3, .25, 1.7)], .016, 5, 'wood') for x in (-.15, 0, .13)])); P('saddle', F.blob([('ell', (0, 0, .22), (.32, .40, .22)), ('ell', (0, -.3, .36), (.14, .09, .18)), ('ell', (0, .3, .34), (.18, .09, .16)), ('cut', (0, 0, -.12), (.30, .6, .30))], .06, .035, 'cloth_red') + tube([(-.3, 0, .2), (0, 0, .47), (.3, 0, .2)], .02, 5, 'rope'))
P('cart', cart(r), coll='box'); P('cart_broken', cart(r, True)); P('well', well(r), act='open'); pr('trough', trough(r), type='water'); P('ladder', join([tube([(s * .22, 0, 0), (s * .18, 0, 3.4)], .03, 6, 'wood') for s in (-1, 1)] + [tube([(-.21, 0, z), (.21, 0, z)], .018, 5, 'wood') for z in np.arange(.3, 3.3, .32)]))
P('boat', boat()); P('boat_awn', boat(3.9, 1.10, True)); P('washboard', box(.42, .60, .07, .02, 'wood_pale') + rep(box(.36, .03, .02, .006, 'wood'), [(0, y, .07) for y in np.linspace(-.22, .22, 8)]) + cushion(.3, .10, 'cloth_rose').move(.05, .05, .08))
for i in range(3): P(f'laundry_{i}', laundry(r, 4 - (i == 2), [5.2, 4.6, 3.8][i], 7 + i))
pal = [pr(f'palm_{i}', K.palm([7.5, 6.2, 8.6][i], 21 + i, [24, 22, 26][i], [30, 26, 30][i], .16), type='tree', coll='cylinder') for i in range(3)]
shr = [pr(f'shrub_{i}', K.shrub([.55, .45, .65, .5][i], 50 + i, [60, 50, 70, 55][i], ['leaf_green', 'leaf_silver', 'leaf_green', 'leaf_green'][i], ['flower_pink', None, 'flower_white', 'flower_violet'][i])) for i in range(4)]
reed = [pr(f'reed_{i}', K.tuft([1.25, .9, 1.6][i], 60 + i, [34, 28, 40][i], [.30, .40, .25][i], 'reed', .014)) for i in range(3)]; dry = [pr(f'dry_{i}', K.tuft([.40, .28, .55][i], 70 + i, 24, .7, ['grass_dry', 'grass_dry', 'leaf_silver'][i], .008)) for i in range(3)]
stone = [pr(f'stone_{i}', K.rock(.16, 80 + i, 2, .35, .65, ['rock', 'rock_pale', 'rock'][i])) for i in range(3)]; pave = [pr(f'pave_{i}', blocks([(0, 0, -.02)], [([.72, .60, .85][i], [.55, .60, .50][i], .18)], r, .03, .035, 'rock_pale', 0) + (blocks([(.2, .34, -.03)], [(.35, .2, .15)], r, .03, .02, 'rock_pale', .1) if i == 2 else Mesh())) for i in range(3)]
rub = [pr(f'rubble_{i}', blocks([(0, 0, 0)], [([.85, .7, .55, 1.0][i], [.9, .5, .55, .7][i], [.42, .42, .36, .45][i])], r, .05, .05, 'rock_pale', 0)) for i in range(4)] + [pr('rubble_arc', ring(r, 0, -RB - .1, RB, RB + .58, 1.0, 17, 74, 106, None, layers=1))]
def pile(names, x, y, n=5, R=.8, z=None, **k):
    """荷の山: 重ならないように置く"""
    pts = []
    for _ in range(200):
        a, q = r.uniform(0, 6.28), R * math.sqrt(r.random()); u, v = x + q * cos(a), y + q * sin(a)
        if all(math.hypot(u - i, v - j) > .52 for i, j in pts): pts.append((u, v))
        if len(pts) >= n: break
    for u, v in pts: Z.put(names[int(r.integers(len(names)))], u, v, z, yaw=r.uniform(0, 360), scale=r.uniform(.85, 1.15), tint=tn(.05))
def small(tag, name, note, x, y, z=None, **k):
    """小物を1つ置いて、ノルマ表に載せる"""
    q = Z.put(name, x, y, z, yaw=k.pop('yaw', r.uniform(0, 360)), tint=k.pop('tint', tn(.04)), **k); Z.mark('small', tag, x, y, q + .2, 2.5, note); Z.block(x, y, .75)
# ==================== a: 東の角と東岸 ====================
m, parts, deck = bridge(r, H(*bw(-7)) + .05, H(*bw(7)) + .05); pr('bridge', m, type='bridge', parts=parts); Z.put('bridge', *BR, 0., yaw=BYAW); Z.mark('landmark', 'a/月の角の太鼓橋', *BR, 2.4, 11, '東の角の細い水に架かる石の太鼓橋。欄干と灯籠、瑠璃と黄金の円い飾り')
who('head_a', *bw(1.3, .35), yaw=BYAW - 90 + 180, z=float(deck(1.3))); who('kid_a', *bw(2.2, -.25), yaw=BYAW + 90, z=float(deck(2.2)))
m, parts = pavilion(r); pr('pavilion', m, type='building', parts=parts); Z.put('pavilion', *PV, 0.); PZ = .80; Z.mark('mid', 'a/水の上の茶屋', *PV, 2.0, 8, '桟橋の先の東屋。反った薔薇色の瓦、吊り灯籠、垂れ布')
for i, (n, x, y, z) in enumerate((('rug', -.35, .25, PZ), ('table', -.35, .30, PZ + .02), ('teaset', -.35, .30, PZ + .385), ('cush_r', -1.35, .35, PZ + .02), ('cush_t', -.30, 1.35, PZ + .02), ('cush_s', .65, .35, PZ + .02), ('brazier', 1.45, 1.35, PZ), ('pot_2', 1.75, .75, PZ), ('basket_o', 1.70, -1.55, PZ), ('pot_1', -1.75, -1.75, PZ))): small(f'a/茶屋の{n}', n, '茶の席の道具', PV[0] + x, PV[1] + y, z, yaw=[0, 0, 40][i] if i < 3 else r.uniform(-20, 20))
who('sit_a', PV[0] - 1.35, PV[1] + .35, yaw=90, z=PZ + .12); who('sit_b', PV[0] - .30, PV[1] + 1.35, yaw=0, z=PZ + .12); who('carry_b', PV[0] + 1.35, PV[1] - .3, yaw=-70, z=PZ); Z.mark('story', 'a/朝いちばんの茶', PV[0], PV[1], 1.6, 5, '東屋で茶を囲む二人へ、茶屋の人が菓子の籠を運んでくる')
# 洗い場: 水へ下りる石段
n = 8; C = [(k * 1.02 - 1.53, -(i + .5) * .46, -.12 - i * .165) for i in range(n) for k in range(4)]; pr('washsteps', join([blocks(C, [(1.0, .56, .30)] * len(C), r, .03, .008, 'rock_pale', .13), blocks([(s * 2.30, -i * .9 - .3, -.02 - i * .30) for i in range(4) for s in (-1, 1)], [(.46, .92, .62)] * 8, r, .04, .012, 'rock_pale', .12)]), type='building'); Z.put('washsteps', *WS, wz, yaw=-90); Z.mark('mid', 'a/洗い場の石段', WS[0] - 1.5, WS[1], .4, 5, '水へ下りる広い石段')
ws = lambda q, o: (WS[0] - q, WS[1] - o, wz + .03 - .165 * int(q / .46)); x, y, z = ws(1.15, .45); who('sit_b', x, y, yaw=-90, z=z); x, y, z = ws(1.6, -.25); small('a/洗い板', 'washboard', '洗いかけの布', x, y, z, yaw=-90); [(pr(f'wetcloth_{i}', stepcloth(w_, mt, i)), Z.put(f'wetcloth_{i}', WS[0] - .46 * (k_ + 1) - .05, WS[1] + o_, wz + .035 - .165 * k_, yaw=-90)) for i, (w_, mt, k_, o_) in enumerate(((.62, 'cloth_teal', 2, .35), (.50, 'cloth_violet', 1, -1.25)))]; x, y, z = ws(.7, -.95); small('a/洗濯籠', 'basket_c', '洗い上がりの籠', x, y, z); x, y, z = ws(.25, 1.5); small('a/手桶', 'bucket', '水を張った桶', x, y, z); x, y, z = ws(.25, -1.6); small('a/水がめ', 'pot_0', '汲み置き', x, y, z); who('carry_a', WS[0] + 1.5, WS[1] + 1.2, yaw=120); Z.mark('trace', 'a/水鉢のまわりの濡れ砂', *BSN, H(*BSN), 2.5, '樋からこぼれた水で濃く湿り、縁に塩の線が残る砂')
for i, (x, y, a) in enumerate(((39.8, 9.6, 62), (42.6, 7.0, 66), (43.4, .2, 74))): Z.put(f'laundry_{i}', x, y, yaw=a); Z.mark('small', f'a/干した布{i}', x, y, H(x, y) + 1.4, 4, '洗って干した布の列、1枚ずつ色が違う'); Z.block(x, y, 2.5)
Z.mark('mid', 'a/布干し場', 41.4, 5.6, H(41.4, 5.6) + 1.2, 9, '三列の物干し')
who('point_a', 40.6, 7.4, yaw=40)
WW = WHL; pr('wheel', waterwheel(r), type='prop', parts=[dict(name='rim', type='prop', pos=(0, 0, 1.08), size=(2.8, 2.8, .5), movable=dict(kind='wheel', axis_pos=(0, 0, 1.08), axis_dir=(0, 1, 0), angle_deg=360), interact=dict(pos=(1.6, -1, .8), action='splash'))]); Z.put('wheel', *WW, 0., yaw=8); bx_, by_ = BSN; pr('basin', basin(r), type='water'); Z.put('basin', bx_, by_, sink=.02); Z.mark('mid', 'a/水汲み車', *WW, 1.3, 5, '素焼きの壺が並ぶ水汲み車と、岸の水鉢への木の樋'); Z.block(*WW, 1.7); Z.block(bx_, by_, 1.3)
for i, (n, x, y, a, z) in enumerate((('boat_awn', 29.6, -.6, 8, .0), ('boat', 26.6, -9.6, -32, .0), ('boat', 34.6, -11.8, 62, None))): z = z if z is not None else H(x, y) + .13; Z.put(n, x, y, z, rot=(0, [0, 0, 9][i], a), tint=tn()); Z.mark('small', f'a/小舟{i}', x, y, .4, 4, ['日除けのある渡し舟', '沖の小舟', '浜に引き上げた舟'][i]); Z.block(x, y, 1.6)
small('a/櫂', 'oar', '立てかけた櫂', 35.6, -10.4, H(35.6, -10.4) + .06, yaw=20); small('a/腰掛け', 'stool', '舟番の腰掛け', 36.4, -9.6); small('a/灯籠', 'lampB', '桟橋のたもとの灯籠', 38.1, -4.1)
who('sit_c', 36.1, -11.9, yaw=100); Z.mark('trace', 'a/舟を引いた跡', 35.8, -12., H(35.8, -12.), 3, '浜へ引き上げた時の溝')
for i, (x, y, s, c) in enumerate(((31.3, 6.2, 1, 'duck'), (31.7, 5.4, .55, 'duck_b'), (31.0, 5.0, .5, 'duck_b'), (31.6, 4.6, .55, 'duck_b'), (28.0, -6.0, 1, 'duck'))): Z.put(c, x, y, .0, yaw=r.uniform(-30, 30) + 190, scale=s, interact=dict(pos=(0, -.5, .2), action='greet'))
Z.mark('small', 'a/水鳥の親子', 31.4, 5.3, .2, 2.5, '橋へ泳ぐ水鳥の親子')
def paving(path, s0, s1, wid, step=.60, keep=.8, seed=0, hide=None):
    """古道の石: 横に並ぶ列を道に沿って繰り返す。砂に埋まる所は規則のゆらぎで決める"""
    rr = np.random.default_rng(seed); ph = rr.uniform(0, 6.28, 5); k = 0; nl = max(1, round(wid / .72))
    for q in np.arange(s0, s1, step):
        for j in range(nl):
            o = (j - (nl - 1) / 2) * wid / nl + rr.normal(0, .03) + (.18 if k % 2 else -.18); b = .5 + .30 * sin(q * .11 + ph[0] + o * .5) + .22 * sin(q * .31 + ph[1] - o * .9) + .12 * sin(q * 1.3 + o * 2.1 + ph[2]) + .10 * abs(o) / (wid / 2)
            hb = hide(q + .8 * o) if hide else 0.; b = b * (.72 if hide else 1.) + 1.1 * hb
            if b > keep or rr.random() < .06: continue
            x, y, t = path.at(q + rr.normal(0, .03), o)
            if TR.shore(x, y) < .8: continue
            lay(pave[int(rr.integers(3))], x, y, run(t) + 90 + rr.normal(0, 4) + 180 * int(rr.integers(2)), 1., -.005 + .06 * np.clip(b / keep, 0, 1) ** 2 + rr.uniform(0, .012), tint=tint(-abs(rr.normal(0, .05)), 1.2, rr.uniform(40, 90)))
        k += 1
paving(PA, .3, PA.L, 1.5, .58, .74, 3); paving(PB, .5, PB.L, 2.2, .60, .82, 4); paving(PC, .1, PC.L, 1.4, .6, .8, 5)
Z.mark('trace', 'a/洗い場へ通う足あと', 38.6, 3.4, H(38.6, 3.4), 3, '茶屋と洗い場を行き来する足あと')
for x, y, k in ((41.8, 11.6, 0), (45.4, 5.4, 2), (47.4, 9.4, 1), (40.6, -8.2, 1), (43.6, -11.6, 2), (39.4, -15.6, 0), (45.8, -5.4, 0), (33.4, 24.8, 1), (33.0, 27.9, 0), (50.6, 2.6, 2), (37.6, 15.9, 1)): Z.put(pal[k], x, y, sink=.05, yaw=r.uniform(0, 360), scale=r.uniform(.85, 1.1), tint=tn(.04)); Z.block(x, y, .7); [lay(shr[int(r.integers(4))], x + .8 * cos(a), y + .8 * sin(a), r.uniform(0, 360), .9, .05, scale=r.uniform(.5, .95), tint=tn(.05)) for a in r.uniform(0, 6.28, 3)]
Z.mark('mid', 'a/椰子と花の茂み', 45.4, 5.4, 4, 9, '岸の椰子、根もとに薄紅と白と菫の花')
for q in np.r_[np.linspace(-7.4, -5.6, 4), np.linspace(5.6, 7.6, 4)]:
    for o in (-2.1, 2.0):
        x, y = bw(q + r.normal(0, .2), o + r.normal(0, .25))
        if TR.shore(x, y) > .6: Z.put(shr[int(r.integers(4))], x, y, sink=.03, yaw=r.uniform(0, 360), scale=r.uniform(.7, 1.15), tint=tn(.05))
for x, y, q in ((*BR, 4.0), (*PV, 2.6), (35, -5.2, 1.6), (34.8, 6.4, 2.4), (36.4, 5.0, 1.5), (36.4, 6.6, 1.5), (36.4, 8.0, 1.5), (35.0, 8.0, 1.4)): Z.block(x, y, q)
nz = lambda x, y, k=.5, p=0.: .5 + .5 * np.sin(x * k + 1.7 * np.sin(y * k * .8 + p)) * np.sin(y * k * 1.1 + 1.3 * np.sin(x * k * .7 + p))
Z.scatter(reed, 260, (26, -21, 40, 19), lambda x, y: np.where(x > 28.2, np.clip(nz(x, y, .8) * 1.9 - .75, 0, 1), 0), shore=(-.9, .7), align=0, sink=.05, mind=.22); Z.scatter(shr, 90, (34, -34, 60, 24), lambda x, y: np.clip(nz(x, y, .45, 2) * 2 - 1.1, 0, 1) * np.exp(-(TR.shore(x, y) / 9) ** 2), scale=(.35, .9), shore=(1.3, 26), align=0, mind=.8); Z.scatter(dry, 420, (33, -40, 80, 26), lambda x, y: np.clip(nz(x, y, .3, 1) * 1.6 - .5, 0, 1), scale=(.6, 1.3), shore=(2, 60), align=0, mind=.5); Z.scatter(stone, 240, (30, -40, 90, 26), lambda x, y: nz(x, y, .4) ** 2, scale=(.25, 1.1), shore=(.4, 70), align=0, mind=.4)
# ==================== b: 隊商宿 ====================
pr('sarai', SAR[0], type='building', parts=SAR[1]); Z.put('sarai', *G, ZF, yaw=GY)
sz = lambda x, y, z=0.: (*L2W(x, y), ZF + .05 + z); Z.mark('landmark', 'b/彩りの塔門', *L2W(0, -1.4), ZF + 6, 14, '隊商宿の塔門。瑠璃・青・薔薇色の陶板と星の浮き出し、鍾乳飾りの深い窪み'); pr('gsteps', broadsteps(r), type='building'); Z.put('gsteps', *L2W(0, -2.55), ZF, yaw=GY); Z.mark('mid', 'b/回廊の中庭', *L2W(0, I['fountain']), ZF + 1, 9, '尖頭アーチの回廊と八角の水盤')
for i, (n, x, y, z) in enumerate((('rug_b', -3.3, 6.6, 0), ('cush_t', -3.6, 6.3, .03), ('cush_r', -2.9, 7.2, .03), ('teaset', -3.2, 6.8, .04), ('bale', 3.6, 6.9, 0), ('bale_t', 3.6, 7.6, 0), ('bale', 3.65, 7.2, .43), ('crate', 2.7, 6.5, 0), ('rolls', 3.4, 11.6, 0), ('sack_0', -3.9, 11.9, 0), ('sack_1', -3.3, 12.2, 0), ('pot_0', -4.1, 11.1, 0), ('saddle', 2.2, 12.3, 0), ('basket_f', -2.3, 12.4, 0), ('lampB', 2.1, 5.9, 0))): x_, y_, z_ = sz(x, y, z); small(f'b/中庭の{n}{i}', n, '回廊の庭に下ろした荷と道具', x_, y_, z_, yaw=GY + r.uniform(-25, 25))
for n, x, y, a in (('sit_c', -3.6, 6.35, 60), ('sit_a', -2.75, 7.3, -60), ('carry_a', 2.6, 8.2, 90), ('stand_a', 1.6, 6.9, 40), ('head_a', -1.0, 5.2, 200)): x_, y_, z_ = sz(x, y, .12 if 'sit' in n else 0); who(n, x_, y_, yaw=GY + a, z=z_)
x_, y_, z_ = sz(3.0, 9.6); Z.put('camel_sitload', x_, y_, z_, yaw=GY - 60, interact=dict(pos=(0, -2.2, .8), action='pet'))
for s in (-1, 1): x_, y_, z_ = sz(s * 3.7, I['court'][2] - .8 if s < 0 else I['court'][1] + .9); Z.put(pal[1], x_, y_, z_, yaw=r.uniform(0, 360), scale=.80 if s < 0 else .95); [Z.put(shr[int(r.integers(4))], x_ + .5 * cos(a), y_ + .5 * sin(a), z_, scale=.6, yaw=r.uniform(0, 360)) for a in (0, 2.1, 4.2)]
for i, (s, y) in enumerate(((-1, -1.9), (1, -1.9), (-1, -13.4), (1, -13.4))): x_, y_ = L2W(s * 3.4, y); Z.put('lampB', x_, y_, ZF if y > -3 else None, scale=1.15, interact=dict(pos=(0, -.6, .3), action='light')); Z.put('pot_1', *L2W(s * 4.2, y), ZF if y > -3 else None, yaw=40 * i)
who('stand_a', *L2W(-2.2, -1.7), yaw=GY + 10, z=ZF); who('walk_a', *L2W(1.2, -6.2), yaw=GY + 180, z=ZF - .145 * int((6.2 - 2.55) / .44) + .01)
# 荷降ろし場
st = [('camel_stand', 3.4, -1.2, 70), ('camel_sit', 6.6, .8, 120), ('camel_bare', 4.4, -7.4, 150), ('camel_sit', 11.6, 1.6, 200)]
for n, x, y, a in st: x_, y_ = FC(x, y); lay(n, x_, y_, GY + a, .7, .02, e=.9, scale=r.uniform(.95, 1.06), tint=tn(.05), interact=dict(pos=(0, -2.3, 1.1), action='pet')); Z.block(x_, y_, 1.6)
drinker(*TR1, GY + 90, 1);  Z.put('well', *FC(11.6, -6.6), yaw=GY + 20); Z.block(*FC(11.6, -6.6), 1.5); Z.mark('mid', 'b/釣瓶井戸', *FC(11.6, -6.6), 3.6, 5, '日除け屋根の井戸と水桶'); Z.mark('mid', 'b/水飼い場', *FC(7.4, -3.6), 3.4, 6, 'らくだが水を飲む石の水槽')
who('carry_a', *FC(4.6, -2.6), yaw=GY + 160); who('carry_b', *FC(2.6, .6), yaw=GY + 200); who('lead_b', *FC(8.2, -7.0), yaw=GY + 100); who('walk_c', *FC(-3.0, -1.6), yaw=GY + 230); who('kid_a', *FC(10.2, -2.6), yaw=GY - 60)
pile(['bale', 'bale_t', 'crate', 'sack_0', 'sack_1', 'sack_2'], *FC(1.6, -3.4), 7, 1.5); pile(['sack_0', 'sack_1', 'sack_2', 'basket_f'], *FC(4.8, 1.8), 5, 1.1); Z.mark('story', 'b/荷降ろしの朝', *FC(3.6, -1.6), 4.2, 7, '着いたばかりのらくだから荷を下ろし、門の段へ運ぶ人、脇で水を飲ませる子')
for n, x, y, t_, nt in (('cart', -5.4, -4.2, 20, '荷車'), ('bucket', 10.5, -5.8, 0, '井戸の桶'), ('rolls', 1.2, -5.4, 30, '巻いた絨毯'), ('saddle', 6.0, 3.0, 0, '下ろした鞍'), ('staffs', 4.0, 3.4, 0, '杖の束'), ('pot_2', 13.4, -7.8, 0, '青い水差し'), ('basket_o', -3.4, -3.4, 0, '橙の籠'), ('stool', -4.1, -2.2, 0, '腰掛け'), ('brazier', 8.6, 3.8, 0, '湯を沸かす火鉢'), ('ladder', 0, 0, 0, '')):
    if nt: small('b/' + nt, n, nt, *FC(x, y), yaw=GY + t_)
# 塔門の脇の露店（全景に入る西の角）
def stall(name, cloth, w=3.2):
    q = [tube([(sx * w / 2, -1.9, -1.), (sx * w / 2, -1.9, 1.95)], .035, 6, 'wood') for sx in (-1, 1)] + [tube([(sx * w / 2, .2, -1.), (sx * w / 2, .2, 2.55)], .035, 6, 'wood') for sx in (-1, 1)] + [tube([(-w / 2, y, z), (w / 2, y, z)], .025, 6, 'wood') for y, z in ((-1.9, 1.95), (.2, 2.55))]; u, v = np.meshgrid(np.linspace(-1, 1, 17), np.linspace(0, 1, 11), indexing='ij'); P_ = np.stack([u * (w / 2 + .15), .25 - 2.3 * v, 2.58 - .66 * v - .16 * np.sin(v * np.pi) * (1 - .5 * u ** 2) + .02 * np.sin(u * 14)], -1); q += [grid(P_, mat=cloth, flip=True), grid(P_ - [0, 0, .015], mat=cloth), box(w - .3, .75, .08, .015, 'wood').move(0, -1.35, .62)] + [box(.08, .65, 1.24, .01, 'wood_dark').move(sx * (w / 2 - .3), -1.35, -.6) for sx in (-1, 1)]; return pr(name, join(q), type='shop')
stall('stall_a', 'cloth_stripe'); stall('stall_b', 'cloth_stripe_teal'); stall('stall_c', 'cloth_saffron')
for i, (n, x, y, a) in enumerate((('stall_a', -7.4, -3.1, 0), ('stall_b', -10.6, -.9, -30), ('stall_c', 8.0, -3.0, 6))):
    x_, y_ = L2W(x, y); q = Z.put(n, x_, y_, H(*L2W(x, y - 1.)) - .04, yaw=GY + a); Z.block(x_, y_, 2.2); R2 = rotm(0, 0, GY + a)[:2, :2]
    for j in range(6): d = R2 @ np.array([-1.2 + j * .48, -1.35 + r.normal(0, .08)]); Z.put(['basket_f', 'basket_o', 'pot_2', 'basket_c', 'teaset', 'basket_f'][(i + j) % 6], x_ + d[0], y_ + d[1], q + .70, yaw=r.uniform(0, 360), scale=.72, tint=tn(.05))
    d = R2 @ np.array([.2, -.5]); who(['stand_a', 'point_a', 'sit_c'][i], x_ + d[0], y_ + d[1], yaw=GY + a); d = R2 @ np.array([[-.5, -2.7], [1.25, -2.15], [-.5, -2.7]][i]); who(['walk_b', 'carry_b', 'walk_c'][i], x_ + d[0], y_ + d[1], yaw=GY + a + 180)
Z.mark('mid', 'b/門前の露店', *L2W(-7.4, -4.4), H(*L2W(-7.4, -4.4)) + 1.2, 7, '縞の日除けの果物と水差しの店')
# 東の天幕と縄張り
for i, (x, y, w, mt, a) in enumerate(((74, 9, 8, 'cloth_black', 20), (84, 19, 7, 'cloth_stripe', -30), (90, 4, 9, 'cloth_black', 75), (101, 15, 7, 'cloth_saffron', 10))):
    if i < 3 or mt != 'cloth_black': n = pr(f'tent_{i}', tent(w, w * .8, 1.15, mt, i % 3, ['cloth_stripe', None, None, 'cloth_cream'][i]), type='house')
    Z.put(n, x, y, yaw=a); Z.block(x, y, w * .6); pile(['sack_0', 'crate', 'pot_0', 'bale', 'basket_c', 'cush_r'], x + w * .55, y - 2.4, 5, 1.2); who(['sit_a', 'sit_b', 'sit_c', 'stand_a'][i], x - 1.2, y - w * .55, yaw=r.uniform(-40, 40)); Z.put('brazier', x + .3, y - w * .62); (Z.put('rug', x - .2, y - w * .30, yaw=a, sink=-.01) if i else None)
tl = lambda u, v: (74 + u * cos(rad(20)) - v * sin(rad(20)), 9 + u * sin(rad(20)) + v * cos(rad(20)))   # 黒い天幕の中: 敷物・茶・荷・灯
for n, u, v, a, dz in (('rug', -.9, .1, 0, .015), ('rug_b', 1.3, .5, 8, .015), ('table', -.9, .3, 0, .02), ('teaset', -.9, .3, 40, .385), ('cush_r', -2.0, .5, 0, .02), ('cush_t', .2, .7, 0, .02), ('cush_s', 1.4, .9, 20, .03), ('lampB', 2.4, 1.6, 0, 0), ('bale', 2.9, .5, 10, 0), ('bale_t', 3.0, 1.2, -5, 0), ('rolls', -2.6, 1.9, 0, 0), ('pot_0', -3.1, 1.0, 0, 0), ('pot_2', -3.0, .3, 0, 0), ('basket_f', -.2, 1.7, 0, 0), ('saddle', 1.0, 2.1, 30, 0), ('sack_2', .3, 2.2, 0, 0)): x, y = tl(u, v); Z.put(n, x, y, H(x, y) + dz, yaw=20 + a, tint=tn(.05))
for n, u, v, a in (('sit_b', -2.0, .5, 70), ('sit_a', .25, .7, -60)): x, y = tl(u, v); who(n, x, y, yaw=20 + a, z=H(x, y) + .08)
for k in range(9): a = .7 * k + r.uniform(-.15, .15); x, y = 94 + 10 * cos(a), 28 + 5.5 * sin(a); lay(['camel_sit', 'camel_bare', 'camel_sit', 'camel_stand'][k % 4], x, y, r.uniform(0, 360), .8, .02, e=.9, scale=r.uniform(.82, 1.08), tint=tn(.06), interact=dict(pos=(0, -2.2, 1.), action='pet')); Z.block(x, y, 1.5)
Z.mark('mid', 'b/旅人の天幕', 74, 9, 4.5, 9, '黒い天幕と火のそばの人')
# 宿の菜園: 泥の畔で仕切った畑
gx, gy = 63., -7.; bed = []
for i in range(3):
    for j in range(2): cx, cy = gx + i * 6.2, gy + j * 5.0; bed.append(np.array([(cx - 2.8, cy - 2.2), (cx + 2.8, cy - 2.2), (cx + 2.8, cy + 2.2), (cx - 2.8, cy + 2.2)]))
def ridge(P4, w=.24, h=.26):
    q = np.concatenate([np.linspace(P4[k], P4[(k + 1) % 4], 10)[:-1] for k in range(4)]); c = np.c_[q, T.height(q[:, 0], q[:, 1])]; return K.sweep(c, [(-w, -.3), (w, -.3), (w * .55, h), (-w * .55, h)], closed=True, mat='adobe_dark')
pr('garden', join([ridge(b) for b in bed]), type='prop'); Z.put('garden', 0, 0, 0.); Z.mark('mid', 'b/宿の菜園', gx + 6, gy + 2.5, H(gx + 6, gy + 2.5), 9, '泥の畔で仕切った青菜と花の畑')
for b in bed:
    k = int(r.integers(4))
    for u in np.arange(b[0][0] + .6, b[1][0] - .4, .85):
        for v in np.arange(b[0][1] + .6, b[2][1] - .4, .75): Z.put(shr[k], u + r.normal(0, .06), v + r.normal(0, .06), yaw=r.uniform(0, 360), scale=r.uniform(.45, .7), tint=tn(.05))
who('carry_b', gx + 3.1, gy + 2.4, yaw=80); [Z.put(pal[k % 3], gx - 5 + 2.1 * k + r.uniform(-.8, .8), gy + (-5.5 if k % 2 else 9.5) + r.normal(0, 1), yaw=r.uniform(0, 360), scale=r.uniform(.8, 1.15), tint=tn(.05)) for k in range(12)]
xe, ye = caravan(PE, 74, [1, 0, 3, 2, 'stand', 0], tag='_east')
Z.mark('trace', 'b/荷車の轍', *CART.at(CART.L - 14)[:2], H(*CART.at(CART.L - 14)[:2]), 5, '東の道から宿へ続く二本の轍')
Z.mark('trace', 'b/宿の裏の吹きだまり', *L2W(4.5, 20.6), H(*L2W(4.5, 20.6)) + .3, 6, '大砂丘のすそが裏の壁に寄せ、風下へ砂が尾を引く')
fx, fy = FC(13.6, .6); Z.put('campfire', fx, fy); [Z.put(stone[k % 3], fx + .7 * cos(k * .7), fy + .7 * sin(k * .7), scale=1.1, yaw=k * 50) for k in range(9)]; Z.mark('trace', 'b/焚き火の輪', fx, fy, H(fx, fy), 3, '石で囲った火の跡')
Z.scatter(dry, 380, (56, -45, 170, 42), lambda x, y: np.clip(nz(x, y, .16, 3) * 1.7 - .6, 0, 1), scale=(.7, 1.5), slope=(0, 14), align=0, mind=.8); Z.scatter(stone, 220, (56, -45, 200, 42), lambda x, y: nz(x, y, .2) ** 2, scale=(.4, 1.8), slope=(0, 16), align=0, mind=.6)
# ==================== c: 北の道と水道橋 ====================
paving(RD, 12, RD.L - 2, 3.1, .66, .68, 8, bury)
curb = [pr(f'curb_{i}', blocks([(0, 0, .02)], [(.95 - .12 * i, .26, .44)], r, .05, .03, 'rock_pale', 0)) for i in range(3)]   # 縁石: 埋まる所では頭だけになり、やがて消える
for sd_ in (-1, 1):
    for q in np.arange(14, 260, 1.12):
        hb = bury(q); x, y, t = RD.at(q + r.normal(0, .05), sd_ * 1.78 + r.normal(0, .04))
        if r.random() < .16 + .9 * hb + .25 * max(0, sin(q * .21 + sd_)) or TR.shore(x, y) < 1. or 24 < y < 56: continue
        lay(curb[int(r.integers(3))], x, y, run(t) + r.normal(0, 4), .9, .02 + .13 * hb + abs(r.normal(0, .05)), pre=rotm(r.normal(0, 4), r.normal(0, 3), 0), tint=tint(-abs(r.normal(0, .06)), 1.2, 60))
kinds = ['ok', 'ok', 'ok', 'chip', 'chip', 'chip', 'notop', 'notop', 'bare', 'crown', 'crown', 'horn', 'patch', 'bare', 'bare', 'bare', 'fillin', 'fillin']; [pr(f'aq_{i}', aq_span(200 + i, k), type='bridge') for i, k in enumerate(kinds)]; [pr(f'pier_{i}', aq_pier(300 + i, *q)) for i, q in enumerate(((-3.25, 0), (-3.25, 0), (-3.25, 0), (-4.6, 1.2), (-5.2, .6), (-8.6, 2.), (-12.4, 1.6)))]
print('水道橋', NB, '径間', {c: seq.count(c) for c in set(seq)}); rubn = dict(ok=0, patch=1, chip=2, notop=7, bare=8, crown=15, horn=24, gap=30, fillin=4); hidden = 0
for k, c in enumerate(seq):
    a, b = J[k], J[k + 1]; x, y = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; z = float(ZD(SM[k])); g = H(x, y); t = np.array([b[0] - a[0], b[1] - a[1]]); t /= np.linalg.norm(t); q = [i for i, u in enumerate(kinds) if u == c]
    if z - g < .2: hidden += 1; continue
    if c != 'gap': Z.put(f'aq_{q[int(r.integers(len(q)))]}', x, y, z, yaw=run(t) + 180 * int(r.integers(2)), scale=(SX[k], 1., 1.), tint=tint(-abs(r.normal(0, .045)), 1.3, r.uniform(45, 85)))
    for _ in range(rubn[c]):
        o, u = r.normal(0, 2.4), r.uniform(-3.6, 3.6); X, Y = x + t[0] * u + t[1] * o, y + t[1] * u - t[0] * o
        if RD.near(X, Y) < 2.0 or SPUR.near(X, Y) < 1.7: continue
        iu = int(r.integers(5 if abs(o) > 1.4 else 4)); lay(rub[iu], X, Y, r.uniform(0, 360), .9, r.uniform(.02, .16) + .12 * (iu == 4), pre=rotm(r.normal(0, 10), r.normal(0, 10), 0), scale=r.uniform(.7, 1.1), tint=tint(-abs(r.normal(0, .06)), 1.3, r.uniform(45, 85)))
for k in range(NB + 1):
    x, y, t = J[k]; z = float(ZD(SE[k])); g = H(x, y); nb = [seq[i] for i in (k - 1, k) if 0 <= i < NB]; sx_ = float(np.mean([SX[i] for i in (k - 1, k) if 0 <= i < NB])); w = sum(q in ('horn',) for q in nb)
    if z - g < .4: continue
    Z.put(f'pier_{5 + (k % 3 > 0)}' if all(q == 'gap' for q in nb) else f'pier_{int(r.integers(3)) if not w else int(r.integers(3, 5))}', x, y, z, yaw=run(t) + 180 * int(r.integers(2)), scale=(sx_, 1., 1.), tint=tint(-abs(r.normal(0, .045)), 1.3, r.uniform(45, 85)))
ax_, ay_, _ = AQ.at(SM[11]); Z.mark('landmark', 'c/都へ続く水道橋', ax_, ay_, float(ZD(SM[11])) - 3, 26, f'大砂丘から現れて都へ向かう二段の石の水道橋 {NB - hidden} 径間。崩れ方は径間ごとに違う')
cr = [k for k, c in enumerate(seq) if c in ('horn', 'crown', 'gap') and k > 6]; k = cr[0] if cr else 9; Z.mark('trace', 'c/落ちた迫石', *mid_[k], H(*mid_[k]) + 1, 7, '崩れた径間の下に散る迫石')
# 隊商（手前: 宿を出て都へ / 奥: 水道橋の足もとの尾根を行く）
xa, ya = caravan(RD, 67.6, ['howdah', 0, 1, 2, 3, 0, 1, 'howdah', 3, 1, 0, 2, 1, 3], lamp=2, tag='_a'); Z.mark('mid', 'c/都へ発つ隊商', *RD.at(40)[:2], 2.5, 14, '宿を出て都へ向かう14頭。輿の人が先頭、荷の脇に灯籠'); Z.mark('trace', 'c/隊商の足あと', *RD.at(5)[:2], H(*RD.at(5)[:2]), 5, 'らくだの丸い足あとの列')
xb, yb = caravan(SPUR, SPUR.L - 14, [0, 2, 1, 3, 0, 1, 2, 0, 3, 1], gap=4.1, tag='_b'); Z.mark('mid', 'c/尾根を行く隊商', *SPUR.at(SPUR.L - 34)[:2], H(*SPUR.at(SPUR.L - 34)[:2]) + 1.5, 14, '水道橋に沿って都へ向かう10頭')
caravan(RD, 330, ['howdah', 1, 0, 3, 2, 1, 0], tag='_c')
# 灯籠柱
pr('lamppost', lamppost(r), type='lamp', parts=[dict(name='flame', type='lamp', pos=(0, 0, 2.62), size=(.36, .62, .36), interact=dict(pos=(0, -.8, 1), action='light'))], coll='cylinder')
for x, y, k in LAMP:
    lean = r.random()
    lay('lamppost', x, y, r.uniform(0, 90), .15, .05, pre=rotm(r.normal(0, 2.2), r.normal(0, 2.2), 0) if lean > .12 else rotm(r.uniform(8, 16), 0, 0), tint=tint(-abs(r.normal(0, .05)), 1.2, 60))
    if k in (3, 6, 9, 16): Z.mark('small', f'c/灯籠柱{k}', x, y, H(x, y) + 1.5, 3, '道の灯籠柱')
# 休み処と倒れた柱
x, y = RS_; pr('rest', restshelter(r), type='building'); Z.put('rest', x, y, yaw=-8); Z.block(x, y, 3.6); g = H(x, y); Z.mark('mid', 'c/道の休み処', x, y, g + 1.4, 8, '石の腰掛けが回る半円の壁と縞の日除け')
for n, u, v, nt in (('rug', 0, .0, '敷物'), ('teaset', .5, -.4, '茶器'), ('pot_0', -1.6, .6, '水がめ'), ('pot_1', -1.95, .1, '大がめ'), ('pot_2', 1.7, .7, '青い水差し'), ('basket_f', 1.3, -.6, 'なつめの籠'), ('cush_s', -.6, .3, '橙の座布団'), ('cush_t', .5, .5, '青の座布団'), ('brazier', 2.6, -1.8, '火鉢'), ('sack_0', -2.9, -1.4, '麻袋'), ('sack_2', -3.3, -.8, '縞の袋'), ('crate', -3.1, -2.4, '木箱'), ('bale', 3.4, -.4, '布の包み'), ('saddle', 3.6, -1.6, '鞍'), ('staffs', -2.5, .9, '杖'), ('bucket', -1.9, -1.9, '桶')): small('c/休み処の' + nt, n, nt, x + u, y + v)
who('sit_c', x - .6, y + .3, yaw=20, z=H(x - .6, y + .3) + .1); who('sit_a', x + .55, y + .55, yaw=-30, z=H(x + .5, y + .5) + .1); who('carry_b', x - 1.4, y - 2.6, yaw=150); camel('sit', x + 5.2, y - 2.0, yaw=70); drinker(*TR2, 121.4, -1); who('kid_a', TR2[0] - 1.35, TR2[1] + .1, yaw=75); Z.mark('story', 'c/休み処のひと息', x, y, g + 1, 8, '隊商を待つ二人が茶を飲み、子どもがらくだに水をやる')
[pr(f'col_{i}', column_ruin(r, 4.2, q), type='prop') for i, q in enumerate((False, True, True))]; fb, fd, fc = column_parts(r); pr('col_base', fb, type='prop'); [pr(f'drum_{i}', m) for i, m in enumerate(fd)]; pr('col_cap', fc)
for i, (x_, y_) in enumerate(COL):
    Z.block(x_, y_, 1.)
    if i not in (2, 6): lay(f'col_{[0, 1, 0, 2, 1, 0, 1, 2][i]}', x_, y_, r.uniform(-30, 30), .35, .16, tint=tint(-abs(r.normal(0, .05)), 1.2, 60)); continue
    # 倒れた柱: 台は残り、胴は1つずつ地面に接して、斜面の下へ少しずつ転がり離れる
    dn = T.normal(np.array([x_]), np.array([y_]), 1.5)[0][:2]; dn = dn / (np.linalg.norm(dn) + 1e-9); a = math.atan2(dn[1], dn[0]) + (.75 if i == 2 else -.65); f_ = np.array([cos(a), sin(a)]); sd = dn - (dn @ f_) * f_; sd /= np.linalg.norm(sd); lay('col_base', x_, y_, deg(a), .8, .16, tint=tint(-.03, 1.2, 60)); u_ = 1.25; roll = 0.
    for j in range(6): roll += r.uniform(.02, .34) * (1 + .5 * j); X, Y = np.array([x_, y_]) + f_ * u_ + sd * roll; lay(f'drum_{j}', X, Y, deg(a) + r.normal(0, 5 + 5 * j), 1., .09, e=.3, tint=tint(-abs(r.normal(0, .05)), 1.2, 60)); Z.block(X, Y, .6); u_ += .74 + r.uniform(.02, .16) * (1 + .4 * j)
    X, Y = np.array([x_, y_]) + f_ * (u_ + .35) + sd * (roll + .5); lay('col_cap', X, Y, deg(a) + 25, 1., .12, e=.35, tint=tint(-.03, 1.2, 60)); Z.block(X, Y, .8)
Z.mark('mid', 'c/倒れた柱の広場', 95, 176, H(95, 176) + 1.2, 11, '古い市の柱。倒れて胴がばらけた物と立つ物')
for i in range(26): X, Y = 95 + r.normal(0, 7), 176 + r.normal(0, 4); lay(rub[int(r.integers(4))], X, Y, r.uniform(0, 360), .8, r.uniform(.05, .22), pre=rotm(r.normal(0, 12), r.normal(0, 12), 0), scale=r.uniform(.5, .95), tint=tint(-abs(r.normal(0, .06)), 1.2, 60))
# 水道橋を直す職人
px, py, pt_ = AQ.at(SM[kp]); nn = np.array([-pt_[1], pt_[0]]); side_ = 1 if (np.array([3, -61]) - [px, py]) @ nn > 0 else -1; nn = nn * side_; ga = H(px, py)
def scaffold(r, h=6.4, w=5.0):
    q = [tube([(x, y, -.6), (x, y, h)], .045, 6, 'wood') for x in (-w / 2, 0, w / 2) for y in (-.55, .55)] + [tube([(-w / 2 - .3, y, z), (w / 2 + .3, y, z)], .035, 6, 'wood') for y in (-.55, .55) for z in (2.1, 4.2, 6.2)] + [tube([(x, -.75, z), (x, .75, z)], .035, 6, 'wood') for x in (-w / 2, 0, w / 2) for z in (2.05, 4.15, 6.15)] + [tube([(-w / 2, -.58, .1), (0, -.58, 4.1)], .03, 5, 'wood'), tube([(w / 2, -.58, 2.1), (0, -.58, 6.1)], .03, 5, 'wood')]
    for z in (2.18, 4.28): q.append(blocks([(0, -.42 + i * .28, z) for i in range(4)], [(w + .3 + r.uniform(-.2, .2), .26, .05) for _ in range(4)], r, .008, .006, 'wood_pale', .15))
    return join(q)
pr('scaffold', scaffold(r), type='prop'); sx, sy = px + nn[0] * 2.2, py + nn[1] * 2.2; sg = H(sx, sy); Z.put('scaffold', sx, sy, sg, yaw=run(pt_)); who('point_a', sx + pt_[0] * .8, sy + pt_[1] * .8, t=-nn, z=sg + 4.31); who('carry_a', sx - pt_[0] * 1.2, sy - pt_[1] * 1.2, t=-nn, z=sg + 2.21); lx, ly = px + nn[0] * 3.5 + pt_[0] * 2., py + nn[1] * 3.5 + pt_[1] * 2.; Z.put('ladder', lx, ly, H(lx, ly) - .05, rot=(-14, 0, deg(math.atan2(-nn[1], -nn[0])) - 90)); Z.put('crate', lx + nn[0] * 1.2, ly + nn[1] * 1.2); pile(['sack_0', 'bucket', 'basket_c'], px + nn[0] * 4.6, py + nn[1] * 4.6, 5, 1.2); [lay(rub[i % 4], px + nn[0] * (5 + .3 * i) + pt_[0] * (i - 2), py + nn[1] * 5 + pt_[1] * (i - 2), i * 40, .8, 0., scale=.6) for i in range(5)]; Z.mark('mid', 'c/水道橋を直す足場', sx, sy, sg + 3, 8, '職人が足場で迫石を積み直す。日干し煉瓦の繕いあと'); Z.mark('trace', 'c/繕いの煉瓦', px, py, ga + 3, 5, '抜けたアーチを日干し煉瓦で塞いだ跡')
cx, cy, ct = RD.at(150, 3.6); lay('cart_broken', cx, cy, run(ct), .9, .03, e=.9); who('sit_a', cx + 1.4, cy + 1.6, yaw=150); pile(['crate', 'sack_1', 'bale'], cx - 1.8, cy + .8, 4, .9); Z.mark('small', 'c/輪の外れた荷車', cx, cy, H(cx, cy) + .6, 4, '車輪を直す人')
tx, ty = 36.5, 148.; Z.put('tent_1', tx, ty, yaw=30); Z.put('brazier', tx + 3, ty - 4.2); who('sit_b', tx + 1.8, ty - 4.6, yaw=70); camel('sit', tx - 5.4, ty - 2.2, yaw=20); Z.mark('mid', 'c/道ばたの天幕', tx, ty, H(tx, ty) + 1.4, 8, '夜を明かした旅人の天幕と火'); [Z.put('laundry_2', tx + 7.2, ty + 1.5, yaw=80)]
def milestone(r): return join([blocks([(0, 0, -.1), (0, 0, .25)], [(1.3, 1.3, .5), (.95, .95, .26)], r, .04, .01, 'rock_pale'), box(.62, .62, 2.6, .05, 'rock_pale', .36, .10), box(.60, .60, .26, .02, 'tile_turq').move(0, 0, 2.25), box(.76, .76, .16, .04, 'rock_pale').move(0, 0, 2.95), K.moon_finial(.75).move(0, 0, 3.1)] + [star(.16, .04).move(0, -.30, 1.7).rot('z', 90 * k) for k in range(4)])
pr('milestone', milestone(r), type='prop'); [lay('milestone', *RD.at(q, -3.4)[:2], r.uniform(-10, 10), .2, .05) for q in (55, 175, 300, 420)]; mx, my = RD.at(55, -3.4)[:2]; Z.mark('small', 'c/月の道しるべ', mx, my, H(mx, my) + 1.5, 4, '都への里程を示す石柱')
# 風下の吹きだまりが道を越える所
Z.mark('trace', 'c/道を埋める砂', *RD.at(BURY[0][0])[:2], H(*RD.at(BURY[0][0])[:2]), 7, '石畳が砂の下へ消え、また現れる')
# 道ばたの低い草と石: 敷石の縁から外へ、かたまりで
verge = lambda x, y: np.where((d_ := RD.near(x, y)) > 1.75, np.exp(-((d_ - 2.3) / 2.6) ** 2), 0) * np.clip(nz(x, y, .55, 4) * 2.4 - .5, 0, 1)
Z.scatter(dry, 1500, (12, 54, 64, 158), verge, scale=(.55, 1.35), align=.3, mind=.28); Z.scatter(shr[1:2], 46, (12, 54, 64, 158), verge, scale=(.4, .85), align=.3, mind=1.1); Z.scatter(stone, 260, (12, 54, 64, 158), verge, scale=(.5, 2.2), align=.6, sink=.05, mind=.3)
Z.scatter(dry, 700, (-10, 60, 130, 470), lambda x, y: np.clip(nz(x, y, .10, 5) * 1.7 - .7, 0, 1) * (RD.near(x, y) > 1.8) * (T.height(x, y) + 1. < sight(x, y)), scale=(.8, 1.7), slope=(0, 15), align=0, mind=.9); Z.scatter(stone, 500, (0, 60, 130, 470), lambda x, y: nz(x, y, .15) ** 2 * (T.height(x, y) + .6 < sight(x, y)), scale=(.5, 2.6), slope=(0, 18), align=0, mind=.6); Z.scatter(shr[1:2], 90, (10, 60, 120, 460), lambda x, y: np.clip(nz(x, y, .12, 7) * 2 - 1.1, 0, 1), scale=(.6, 1.5), slope=(0, 14), align=0, mind=2.); [Z.put(pal[k % 3], 40 + r.normal(0, 9), 152 + r.normal(0, 6), yaw=r.uniform(0, 360), scale=r.uniform(.75, 1.1), tint=tn(.05)) for k in range(7)]
for i in range(9): Z.put(['bird', 'bird_b'][i % 2], 70 + i * 2.1 + r.normal(0, .8), 200 + abs(i - 4) * 1.6, 21 + r.normal(0, .7), yaw=100 + r.normal(0, 8), rot=None, scale=1.1)
for i in range(6): Z.put(['bird', 'bird_b'][i % 2], 30 + i * 1.5 + r.normal(0, .5), 6 + abs(i - 2) * 1.3, 8.2 + r.normal(0, .5), yaw=80 + r.normal(0, 10))
for n, L in Z.place.items():   # 色の倍率は 1.06 まで（色味の比は保つ）
    for i, p in enumerate(L): q = max(p[9:12]) / 1.06; L[i] = p[:9] + tuple(c / q for c in p[9:12]) if q > 1 else p
# 都を隠していないかの確かめ
bad = [(n, round(x, 1), round(y, 1), round(z + Z.protos[n]['mesh'].bounds()[1][2] * s - float(sight(x, y)), 1)) for n in Z.place for x, y, z, *_, s in [(p[0], p[1], p[2], p[8]) for p in Z.place[n]] if z + Z.protos[n]['mesh'].bounds()[1][2] * s > sight(x, y) and not n.startswith('bird')]; print('sight 超え', len(bad), bad[:12])
Z.save()

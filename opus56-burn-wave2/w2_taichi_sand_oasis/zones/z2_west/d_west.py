"""西の隊商の道（俯瞰の左下の野）: 編み目に広がる足跡の道・立石の道しるべ・石囲いの古井戸・荷を下ろして休む隊商。流れの終わりの岸の草・小石・水鳥"""
from zones.z2_west.common import *
from zones.z2_west.c_ridge import pick, tilt, SH
from zones.z2_west.b_camp import CX, CY
from zones.z2_west.a_shore import _wet, _x, _y, _d, _eta
from render.shots import SHOTS
_c, _a = (np.array(SHOTS['aerial'][k], float) for k in ('pos', 'at')); _f = (_a - _c) / np.linalg.norm(_a - _c); _r = np.cross(_f, [0, 0, 1]); _r /= np.linalg.norm(_r); _u = np.cross(_r, _f); _t = math.tan(math.radians(SHOTS['aerial']['fov'] / 2))
def aer(x, y): v = np.array([x, y, H(x, y)]) - _c; d = v @ _f; return .5 + v @ _r / d / _t / 2, .5 - v @ _u / d / (_t * 2 / 1.5)  # 俯瞰の画面の中の位置（左上が 0,0）
# ---------------------------------------------------------------- 道: らくだの列は一筋に歩かず、幾筋にも分かれてまた寄る
RD = spline([(-196, 33), (-176, 27), (-152, 28), (-131, 33), (-113, 46), (-102, 61), (-93, 72), (CX - 8, CY - 3)], 160); RS = Q.arclen(RD); at = lambda s: np.array([np.interp(s, RS, RD[:, j]) for j in (0, 1)]); hd = lambda s: (lambda v: v / np.linalg.norm(v))(at(s + 1) - at(s - 1)); side = lambda s, o: at(s) + o * np.array([-hd(s)[1], hd(s)[0]])
trail(RD, 'camel', 7.0, 1., lanes=9)
for s0, s1, o in ((3, 66, 9.), (12, 50, 12.2), (30, 96, -9.2), (46, 84, -12.), (72, 118, 8.6)): S = np.linspace(s0, s1, 24); trail(np.array([side(s, o + math.copysign(1.6, o) * math.sin(math.pi * (s - s0) / (s1 - s0)) + .4 * math.sin(s * .31)) for s in S]), 'camel', 1.5, .6)  # 列を外れた一頭ずつの足跡。踏み荒れていない砂の上で一つずつ読める（本筋と重ねない）
# 道しるべの立石: 道の両脇に互い違い。傾き、砂に埋まり、倒れた物もある
WS = [P(f'waystone{k}', Q.waystone(k, (2.3, 1.9, 2.7, 1.5)[k]), 'prop') for k in range(4)]; nw = 0
for k, s in enumerate(np.arange(6., RS[-1] - 34, 12.5)):
    p = side(s + r.uniform(-1.5, 1.5), (5.9 if k % 2 else -6.0) + r.uniform(-.4, .6)); fall = k in (3, 7)
    if TR.shore(*p) < 4: continue
    Z.put(WS[k % 4], *p, sink=.15 if not fall else -.18, rot=(82, 0, r.uniform(0, 360)) if fall else (r.uniform(-9, 9), r.uniform(-11, 11), r.uniform(0, 360)), scale=r.uniform(1.25, 1.6)); dune(p[0] - 1.3, p[1] - .4, 4.6, 3.0, r.uniform(.40, .62)); nw += 1
for _ in range(330):  # 蹄にはじかれて道の縁へ寄った石
    s = r.uniform(2, RS[-1] - 26); p = side(s, (1 if r.random() < .5 else -1) * abs(r.normal(4.6, .8))); TR.shore(*p) > 4 and Z.put(STONE[int(r.integers(2)) * 2 if r.random() < .75 else 1], *p, yaw=r.uniform(0, 360), scale=.45 + 1.1 * r.random() ** 3, sink=.05)
Z.mark('mid', 'b/西の道の道しるべの列', *side(56, 5.9), None, 9, f'立石{nw}本'); Z.mark('trace', 'b/道しるべの風下の吹きだまり', *side(43.5, 5.9), None, 4)
# ---------------------------------------------------------------- 石囲いの古井戸（俯瞰の左下、道の南）
inside = lambda x, y, a, b, c, d: (lambda q: a < q[0] < b and c < q[1] < d)(aer(x, y)); away = lambda x, y: float(np.hypot(RD[:, 0] - x, RD[:, 1] - y).min())
WX2, WY2 = pick(1200, (-140, 58, -106, 98), lambda x, y: -14 * tilt(x, y, 6) - .01 * abs(away(x, y) - 22), lambda x, y: inside(x, y, .15, .31, .68, .85) and away(x, y) > 14 and TR.shore(x, y) > 14); yw = face(WX2, WY2, *RD[int(np.hypot(RD[:, 0] - WX2, RD[:, 1] - WY2).argmin())]); fw = loc(WX2, WY2, yw); th = np.linspace(-math.pi / 2 + .24, 1.5 * math.pi - .24, 90)
rim = np.array([fw(6.6 * math.cos(a) * (1 + .03 * math.sin(3 * a)), 6.0 * math.sin(a)) for a in th]); world('fold2', Q.masonry(Q.resample(rim, .3), base, lambda s, x, y: base(x, y) + 1.05 + .16 * np.sin(s * .9) + .12 * np.sin(s * 2.3) - .75 * np.exp(-((s - 27) / 1.6) ** 2), .62, .27, .52, 77, 'rock_pale', deep=.8, jit=.07))
for a, h in ((.3, .75), (-.45, .55), (math.pi - .2, .60), (1.75, .45)): bank_up(*fw(6.7 * math.cos(a), 6.1 * math.sin(a)), yw + deg(a) + 90, 6.5, h)
def shrine():
    """井戸の上屋: 四方の開いた日干し煉瓦の堂に、白く塗った丸屋根"""
    o = [Q.box(3.5, 3.5, .30, .04, 'rock_pale').move(0, 0, -.02), Q.box(3.9, 3.9, .9, .05, 'rock').move(0, 0, -.86)]
    for k in range(4): o += [K.wall(2.8, 2.5, .30, [dict(x=0, z=0, w=1.6, h=1.95, kind='pointed')], 'adobe_pale').move(0, -1.25, .26).rot('z', 90 * k), Q.voussoirs(1.6, 1.95, 'pointed', .20, .06, k, 'rock_pale', 13).move(0, -1.42, .26).rot('z', 90 * k)]
    a = np.linspace(0, 2 * np.pi, 17)[:-1]; ring_ = Q.join([Q.box(.36, .24, .24, .02, ('rock', 'rock_pale')[(i + j) % 2]).move(0, -.72, .26 + .24 * j).rot('z', math.degrees(q) + 11 * j) for j in range(3) for i, q in enumerate(a[::1])])
    return Q.join(o + [Q.box(3.1, 3.1, .20, .03, 'adobe_pale').move(0, 0, 2.72), K.lathe([(1.40, 0), (1.40, .28), (1.34, .34), (1e-4, .34)], 32, 'plaster').move(0, 0, 2.9), K.dome(1.34, 'pointed', 1, 32, 'plaster', ribs=8, rib=.04, finial='copper').move(0, 0, 3.22), ring_, K.lathe([(1e-4, 0), (.62, 0)], 24, 'pool').move(0, 0, .42), Q.tube([(-.9, 0, 1.75), (.9, 0, 1.75)], .05, 8, 'wood'), Q.rope((.1, 0, 1.75), (.1, 0, .95), 0, .014, 6)])
P('wellhouse', shrine, 'building', parts=[dict(name='water', type='water', pos=(0, 0, .42), size=(1.24, 1.24, .1))]); zw = Z.put('wellhouse', WX2, WY2, yaw=yw, foot=1.9) ; Z.block(WX2, WY2, 7.5); Z.mark('mid', 'b/石囲いの古井戸', WX2, WY2, zw + 2, 8, '白い丸屋根の上屋、崩れた石囲い')
put('trough', *fw(3.6, -1.4), yw + 78, foot=.9); small('b', '古井戸の桶', BUCKET, *fw(1.9, -2.1)); small('b', '古井戸の水壺', POT[0], *fw(-2.2, -1.9)); small('b', '古井戸の水壺', POT[3], *fw(-2.6, -1.5)); small('b', '古井戸の灯籠', LAMP, *fw(-1.2, -5.0), yw); P('donkey', Q.donkey(), 'character'); Z.put('donkey', *fw(3.4, .9), yaw=yw - 12 + 180 * 0, interact=ANIM); man('sit_c', *fw(-3.6, .6), *fw(0, -6)); rug(*fw(-3.6, .6), 1.6, 1.3, yw + 20, 'cloth_teal'); man('jug_w', *fw(.5, -7.6), *fw(1.5, -20))
for u, v, n in ((-4.2, 3.0, 0), (4.0, 3.4, 3), (-3.3, 4.0, 2)): Z.put(PALM0[n], *fw(u, v), yaw=r.uniform(0, 360), scale=r.uniform(.9, 1.1))
for k in range(26): a, q = r.uniform(0, 6.28), r.uniform(2.6, 5.4); Z.put((GRASS if k % 3 else BUSH)[int(r.integers(4))], *fw(q * math.cos(a), q * abs(math.sin(a)) + .6), yaw=r.uniform(0, 360), scale=r.uniform(.6, 1.2), sink=.03)
gate = fw(0, -6.4)
# ---------------------------------------------------------------- 荷を下ろして休む隊商
RX, RY = pick(1500, (-180, 52, -134, 112), lambda x, y: -13 * tilt(x, y, 7) - .012 * abs(math.hypot(x - WX2, y - WY2) - 36), lambda x, y: inside(x, y, .07, .23, .68, .85) and away(x, y) > 18 and math.hypot(x - WX2, y - WY2) > 27); yr = face(RX, RY, WX2, WY2); fr = loc(RX, RY, yr)
def leanto():
    """風よけの日よけ: 四本の柱に張った縞の布、奥は砂へ下ろす"""
    c = Q.stripe(K.cloth('awning', 5.6, 4.2, 1.3, 'cloth_red', .018, 1), 5, ('cloth_teal', 'cloth_cream'), 40).move(0, 2.1, 2.5); return c + sum([Q.tube([(x, y, -.7), (x, y, z)], .055, 8, 'wood') for x in (-2.75, 0, 2.75) for y, z in ((2.05, 2.6), (-2.05, 2.2))], K.Mesh()) + sum([Q.rope((x, y, z), (x * 1.55, y * 1.75, -.1), .08, .013, 8) for x in (-2.75, 2.75) for y, z in ((2.05, 2.55), (-2.05, 2.15))], K.Mesh()) + sum([Q.beam([x * 1.55, y * 1.75, -.25], [x * 1.62, y * 1.82, .22], .05, .05, 'wood_dark') for x in (-2.75, 2.75) for y in (2.05, -2.05)], K.Mesh())
P('leanto', leanto, 'house'); zr = Z.put('leanto', *fr(0, 3.2), yaw=yr, z=float(np.mean([H(*fr(u, 3.2 + v)) for u in (-2.7, 0, 2.7) for v in (-2, 2)]))); rug(*fr(-1.2, 3.2), 2.4, 2.2, yr, 'cloth_red'); rug(*fr(1.5, 3.3), 2.2, 2.2, yr + 4, 'carpet'); man('sit_a', *fr(-1.2, 3.0), *fr(0, -3)); man('sit_b', *fr(1.5, 3.2), *fr(0, -3)); put('fire', *fr(0, -1.2)); put('tripod', *fr(0, -1.2)); man('sit_c', *fr(-1.9, -1.9), *fr(0, -1.2)); man('look_w', *fr(3.4, -3.6), CX, CY)
for k, (u, v) in enumerate(((-6.4, 2.6), (-7.0, -1.8), (-4.4, -5.8), (.2, -7.4), (5.0, -6.6), (7.2, -2.0), (6.6, 2.8))): a = math.atan2(v, u); beast(('sit', 'sit_l', 'dark', 'sit_l', 'stand', 'sit', 'dark')[k], *fr(u, v), yr + deg(a) + 90 + r.uniform(-24, 24) + (180 if k in (1, 4) else 0), scale=r.uniform(.95, 1.06), tint=tuple(np.clip(1 + r.normal(0, .06, 3), .85, 1.15)))
put('cargo0', *fr(-4.0, 6.2), yr + 12, foot=.7); put('cargo1', *fr(4.2, 6.0), yr - 14, foot=.7); [small('b', '道中の荷の鞍', ('saddle', 'saddle2')[k % 2], *fr(-3.2 + 1.6 * k, -4.1 + .5 * (k % 2)), r.uniform(0, 360)) for k in range(4)]; small('b', '道中の水壺', POT[1], *fr(-2.9, 1.0)); small('b', '道中の籠', BASK[0], *fr(2.6, .6)); put('hay', *fr(3.2, -.9)); [put(FLAG[k], *fr(u, 6.6), 196) for k, u in ((0, -2.2), (1, 2.3))]
Z.block(RX, RY, 9); Z.mark('mid', 'b/西の道で休む隊商', RX, RY, None, 9, 'らくだ7頭と日よけ'); # もう一筋の道: 西の尾根から、休む隊商と古井戸をたどって野営の道へ合わさる
w_ = np.array([WX2 - RX, WY2 - RY]) / math.hypot(WX2 - RX, WY2 - RY); q_ = np.array([w_[1], -w_[0]]); e = np.array([RX, RY]) + q_ * 11.5; g_ = np.array(gate) + (np.array(gate) - [WX2, WY2]) / 6.4 * 3.; jn = RD[int(np.hypot(RD[:, 0] + 101, RD[:, 1] - 62).argmin())]
R2 = spline([(RX - 88, RY + 9), (RX - 48, RY - 3), e - w_ * 17 + [0, 1.], e, .5 * (e + g_) + q_ * 3, g_, .45 * g_ + .55 * jn + [1.5, 1.5], jn], 120); trail(R2, 'camel', 5.2, 1., lanes=7); trail([e - w_ * 5, fr(1, -4.6), e + w_ * 6], 'many', 2.4, 1.); trail([g_ - w_ * 5, gate, fw(1.4, -3.4)], 'many', 2.2, 1.); trail(spline([gate, .5 * (np.array(gate) + RD[int(np.hypot(RD[:, 0] + 122, RD[:, 1] - 39).argmin())]) + [-3, 0], RD[int(np.hypot(RD[:, 0] + 122, RD[:, 1] - 39).argmin())]], 24), 'many', 1.9, .9)
S2 = Q.arclen(R2)
for k, s in enumerate((9, 24, S2[-1] * .56, S2[-1] * .82)): p = np.array([np.interp(s, S2, R2[:, j]) for j in (0, 1)]); v = np.array([np.interp(s + 1, S2, R2[:, j]) for j in (0, 1)]) - p; p = p + np.array([-v[1], v[0]]) / np.linalg.norm(v) * (-4.4 if k % 2 else 4.4); (abs(p[0] - WX2) + abs(p[1] - WY2) > 11 and TR.shore(*p) > 5) and (Z.put(WS[(k + 2) % 4], *p, sink=.15, rot=(r.uniform(-9, 9), r.uniform(-11, 11), r.uniform(0, 360)), scale=r.uniform(1.25, 1.6)), dune(p[0] - 1.3, p[1] - .4, 4.6, 3.0, r.uniform(.4, .6)))
Z.scatter(GRASS, 260, (-196, 8, -100, 124), density=lambda x, y: (np.sin(x * .13 + 1) * np.cos(y * .15) > .45) * .9, shore=(6, 1e9), slope=(0, 17), scale=(.6, 1.2)); Z.scatter(STONE, 200, (-196, 8, -100, 124), scale=(.2, 1.1), sink=.06, density=lambda x, y: (np.sin(x * .1 + 2) * np.cos(y * .12) > .1) * .9)
# ---------------------------------------------------------------- 流れの終わりの池の岸: 水ぎわの小石、草の株、流木、水鳥とその足跡
from scipy.ndimage import distance_transform_edt as edt
st_ = 4; W0 = _wet[::st_, ::st_].astype(bool); gd = _d * st_; dry = edt(~W0) * gd; dep = edt(W0) * gd; I = lambda x, y: (np.clip(((np.asarray(x) - _x) / gd).astype(int), 0, W0.shape[0] - 1), np.clip(((np.asarray(y) - _y) / gd).astype(int), 0, W0.shape[1] - 1))
box = (-83.4, 34., -54., 60.); noise = lambda x, y, k: .5 + .5 * np.sin(x * k + 1.7 * np.sin(y * k * .8)) * np.cos(y * k * 1.1 + np.sin(x * k * .6)); drinkers = np.array([q[:2] for q in Z.place['camel_drink']] + BEAST[-0:][:0])
def bank_(names, n, lo, hi, k, th, sc, sink, clear=1.0):
    c = 0
    for _ in range(n * 30):
        if c >= n: break
        x, y = r.uniform(box[0], box[2]), r.uniform(box[1], box[3]); d = float(dry[I(x, y)] - dep[I(x, y)])
        if lo < d < hi and noise(x, y, k) > th and np.hypot(*(drinkers - [x, y]).T).min() > clear: Z.put(names[int(r.integers(len(names)))], x, y, yaw=r.uniform(0, 360), scale=r.uniform(*sc), sink=sink); c += 1
bank_(STONE, 420, -.5, 1.0, .9, .42, (.12, .75), .035, .8); bank_(STONE, 120, .6, 4.2, .6, .62, (.10, .45), .02, .8); bank_([GRASS[1], GRASS[3]], 260, .35, 3.6, .75, .50, (.6, 1.5), .03); bank_([GRASS[0], GRASS[2]], 90, 1.8, 6.0, .5, .45, (.6, 1.3), .03); bank_(REED, 46, -.35, .45, 1.1, .60, (.45, .95), .04, 2.6); bank_(BUSH, 26, 1.2, 4.5, .8, .55, (.4, .9), .03, 2.2)
P('driftwood', Q.join([Q.tube(K.spline(np.array([(-1.5, 0, .02), (-.6, .16, .16), (.4, -.05, .12), (1.4, .12, .30)]), 18), np.linspace(.13, .06, 18) * (1 + .12 * np.sin(np.arange(18) * 1.9)), 10, 'wood')] + [Q.tube(K.spline(np.array([a, b, c]), 8), np.linspace(.05, .018, 8), 7, 'wood') for a, b, c in (((-.4, .14, .16), (-.2, .45, .34), (-.25, .72, .62)), ((.5, -.04, .13), (.7, -.36, .22), (1.05, -.55, .46)))]), 'prop'); P('heron0', Q.heron(0), 'character'); P('heron1', Q.heron(1, True), 'character'); hr = []
for _ in range(6000):
    if len(hr) >= 6: break
    x, y = r.uniform(box[0], box[2]), r.uniform(box[1], box[3]); d = float(dry[I(x, y)] - dep[I(x, y)]); deep = float(_eta[::st_, ::st_][I(x, y)]) - H(x, y)
    if -1.6 < d < -.15 and .03 < deep < .28 and np.hypot(*(drinkers - [x, y]).T).min() > 4.5 and all(1.0 < math.hypot(x - a, y - b) < (9 if len(hr) < 4 else 99) for a, b in hr): hr.append((x, y)); Z.put(f'heron{len(hr) % 3 == 0:d}', x, y, yaw=r.uniform(0, 360), scale=r.uniform(.95, 1.25), interact=dict(pos=(0, -.8, .5), action='greet'))
for k, (x, y) in enumerate(hr[:4]):  # 岸へ上がった水鳥の足跡
    g = np.array([(dry - dep)[I(x + 1, y)] - (dry - dep)[I(x - 1, y)], (dry - dep)[I(x, y + 1)] - (dry - dep)[I(x, y - 1)]]); g = g / (np.linalg.norm(g) + 1e-6); q = np.array([-g[1], g[0]]) * (1 if k % 2 else -1); p0 = np.array([x, y]) + g * .8; trail(spline([p0, p0 + g * 1.4 + q * .8, p0 + g * 1.9 + q * 2.8, p0 + g * .9 + q * 5.0], 16), 'foot', .5, .05)
if hr: Z.mark('mid', 'b/流れの終わりの浅瀬の水鳥', *np.mean(hr[:4], 0), None, 7, f'{len(hr)}羽'); Z.mark('trace', 'b/水鳥の足跡と水ぎわの小石', *hr[0], None, 4)
dw = [(x, y) for x, y in zip(r.uniform(box[0], box[2], 900), r.uniform(box[1], box[3], 900)) if .3 < dry[I(x, y)] < 1.2 and np.hypot(*(drinkers - [x, y]).T).min() > 3.5]; [small('b', '岸へ打ち上がった流木', 'driftwood', *dw[k], r.uniform(0, 360)) for k in (0, len(dw) // 2) if dw]
for q in Z.place['camel_drink'][-3:]: p = np.array(q[:2]); v = np.array([math.cos(q[5] + math.pi / 2), math.sin(q[5] + math.pi / 2)]); trail([p - v * 1.2, p + v * 2.5, p + v * 7 + [1., .6]], 'camel', 1.6, .5, lanes=2)  # 水を飲みに下りた跡
print('西の道', '立石', nw, '古井戸', round(WX2, 1), round(WY2, 1), np.round(aer(WX2, WY2), 2), '休む隊商', round(RX, 1), round(RY, 1), np.round(aer(RX, RY), 2), '水鳥', np.round(hr, 1).tolist())

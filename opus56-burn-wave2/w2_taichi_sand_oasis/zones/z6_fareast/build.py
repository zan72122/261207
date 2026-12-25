"""z6_fareast（遠い東）: a=砂に座礁した帆船 / b=崖の彫り門と岩窟の町 / c=塩の湖の風の塔・背後の南の砂漠
 実行: python -m zones.z6_fareast.build。全ての位置は seed と規則（見える高さの表・崖の面探し・最小費用路・窪地の水位）から出る"""
import math, sys, numpy as np, core.kit as K, core.folk as F
from core import terrain as TR
from core.zone import Zone, tint
from core.terrain import smooth
from zones.z6_fareast import ship as SH, cliff as CL, salt as SA, site as ST
from zones.z6_fareast.common import *
SEED = int(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1].isdigit() else 61
Z = Zone('z6_fareast', seed=SEED); r = np.random.default_rng(SEED); cnt = {}; occ = []; T = Z.T
def mark(kind, area, label, x, y, z=None, rr=5., note=''):
    n = cnt[(area, label)] = cnt.get((area, label), 0) + 1; Z.mark(kind, f'{area}/{label}' + (f'{n}' if kind == 'small' or n > 1 else ''), x, y, z=z, r=rr, note=note)
def hue(L=.03, C=.6): return tint(r.normal(0, L), 1 + r.uniform(0, C), r.uniform(20, 95))
def P(name, m, type=None, parts=(), **k): return Z.proto(name, m, type=type, parts=parts, **k)
def free(x, y, d):
    return all((x - q[0]) ** 2 + (y - q[1]) ** 2 > (d + q[2]) ** 2 for q in occ)
def take(x, y, d): occ.append((x, y, d)); Z.block(x, y, d)
def rotv(x, y, yaw): a = math.radians(yaw); return x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)
# ================= 共通の原型 =================
FOLK = dict(p_staff=('walk', 'cloth_cream', 'cloth_teal', dict(seed=1, woman=False, hat='turban', prop='staff')), p_walk=('walk', 'cloth_teal', 'cloth_cream', dict(seed=2, woman=True)), p_jar=('carry_head', 'cloth_rose', 'cloth_saffron', dict(seed=3, woman=True)), p_carry=('carry', 'cloth_saffron', 'cloth_red', dict(seed=4, prop='basket', hat='hood')), p_sit=('sit', 'cloth_violet', 'cloth_cream', dict(seed=5, hat='turban', woman=False)), p_sew=('sit', 'cloth_cream', 'cloth_rose', dict(seed=6, woman=True)), p_point=('point', 'cloth_red', 'cloth_saffron', dict(seed=7, hat='turban', woman=False)), p_lead=('lead', 'cloth_cream', 'cloth_red', dict(seed=8, woman=False, hat='turban')), p_stand=('stand', 'cloth_teal', 'cloth_rose', dict(seed=9, woman=True)), p_kid=('point', 'cloth_saffron', 'cloth_teal', dict(seed=10, woman=True)))
for n, (ps, a, b, k) in FOLK.items(): P(n, person(ps, a, b, **k), 'character')
for n, a in dict(c_walk=('walk', 1), c_walk2=('walk', 2), c_sit=('sit', 3), c_drink=('drink', 4)).items(): P(n, camel(*a), 'character')
P('goat', goat(0), 'character'); P('sheep', sheep(0), 'character'); P('sheep_g', sheep(1, True), 'character'); P('goat_g', goat(1, True), 'character')
_put = Z.put
def put(n, x, y, z=None, **k):
    """敷物は砂の面の傾きに合わせ、砂に食われないだけ持ち上げる"""
    if n == 'rugset' and 'rot' not in k and (z is None or abs(z - float(Z.h(x, y))) < .5):
        s, yw = float(np.max(k.pop('scale', 1.))), k.pop('yaw', 0.); k.pop('foot', 0); k.pop('sink', 0); u = np.array([(a, b) for a in np.linspace(-1.15, 1.15, 9) for b in np.linspace(-.8, .8, 7)]) * s; h = Z.h(*np.add((x, y), np.stack(rotv(u[:, 0], u[:, 1], yw), -1)).T); C = np.c_[np.ones(len(u)), u]; c, *_ = np.linalg.lstsq(C, h, rcond=None)
        return _put(n, x, y, z=float(c[0]) + max(0., float((h - C @ c).max()) - .012), rot=(math.degrees(math.atan(c[2])), -math.degrees(math.atan(c[1])), yw), scale=s, **k)
    return _put(n, x, y, z=z, **k)
Z.put = put
FEET, SOLE = {}, {}
def feet(n):
    """獣の四つの足の裏（原型の座標）"""
    if n not in FEET:
        P_ = Z.protos[n]['mesh'].P; q = P_[P_[:, 2] < P_[:, 2].min() + .22]; my = (q[:, 1].min() + q[:, 1].max()) / 2; k = [q[((q[:, 0] > 0) == a) & ((q[:, 1] > my) == b)] for a in (0, 1) for b in (0, 1)]; hx = float(np.mean([np.abs(p[:, 0]).mean() for p in k if len(p)])); y0, y1 = [float(np.mean([p[:, 1].mean() for p in k[j::2] if len(p)])) for j in (0, 1)]; FEET[n] = np.array([[a * hx, b, 0.] for a in (-1, 1) for b in (y0, y1)]); SOLE[n] = np.array([p[p[:, 2] < p[:, 2].min() + .03].mean(0) for p in k if len(p) and p[:, 2].min() < P_[:, 2].min() + .06])
    return FEET[n]
def stand(n, x, y, yaw, s):
    """斜面に合わせた傾き。戻り値 (高さ, rx, ry, 足裏のずれ, 傾き)"""
    q = feet(n) * s; a, b = rotv(q[:, 0], q[:, 1], yaw); h = Z.h(x + a, y + b) - q[:, 2]; c, *_ = np.linalg.lstsq(np.c_[np.ones(len(q)), q[:, :2]], h, rcond=None); return float(c[0]), math.degrees(math.atan(c[2])), -math.degrees(math.atan(c[1])), (lambda p: (lambda g: float(np.abs(p[:, 2] + c[0] - .012 + p[:, :2] @ c[1:] - g).max()))(Z.h(*np.add((x, y), np.stack(rotv(p[:, 0], p[:, 1], yaw), -1)).T)))(SOLE[n] * s), math.degrees(math.atan(math.hypot(c[1], c[2])))
def who(n, x, y, z=None, yaw=0., s=1., tn=True, roam=9.):
    s *= r.uniform(.96, 1.05); k = dict(scale=s, tint=hue(.05, .5) if tn else (1, 1, 1), interact=dict(pos=(0, -1., 1.), action='pet' if n[0] in 'cg' else 'greet'))
    if n[:2] == 'c_' or n[:4] in ('goat', 'shee'):
        if z is not None and abs(z - float(Z.h(x, y))) > .04: Z.put(n, x, y, z=z, yaw=yaw, **k); return
        lim = 7. if n[:2] == 'c_' else 9.; g = np.random.default_rng(int(abs(x * 97 + y * 31)) % 9973); best = None  # 平らな足場を近くで探し、体を斜面へ合わせる
        for i in range(60 if roam else 1):
            d = roam * math.sqrt(i / 60); a = i * 2.4; X, Y = x + d * math.cos(a), y + d * math.sin(a); yw = yaw + (0 if i % 3 == 0 else g.uniform(-60, 60) * (.2 if roam < 4 else 1)) * (i > 0)
            if i and any((X - q[0]) ** 2 + (Y - q[1]) ** 2 < (q[2] + .5) ** 2 and (abs(q[0] - x) + abs(q[1] - y)) > .02 for q in occ): continue
            q = stand(n, X, Y, yw, s); sc = max(q[3] - .055, 0) * 60 + max(q[4] - lim, 0) + d * .02
            if best is None or sc < best[0]: best = (sc, X, Y, yw, q)
            if best[0] < .02 + d * .02: break
        _, x, y, yaw, q = best; Z.put(n, x, y, z=q[0] - .012, rot=(q[1], q[2], yaw), **k); return
    Z.put(n, x, y, z=z, yaw=yaw, **k)
for k in range(2): P(f'pots{k}', pots(4 + k, 11 + k), 'prop'); P(f'laundry{k}', laundry(6. + k, 5, 3 * k), 'prop'); P(f'sacks{k}', sacks(4 + k, k), 'prop')
P('crate_d', crate(.9, 1, 'dates'), 'prop'); P('crate', crate(1., 2), 'prop'); P('barrel', barrel(1., 1), 'prop'); P('barrel_b', barrel(1., 3, True), 'prop'); P('basket', basket(.36), 'prop'); P('fire', fire(), 'lamp'); P('brazier', brazier(), 'lamp', [dict(name='fire', type='lamp', pos=(0, 0, 1.75), size=(.5, .7, .5), interact=dict(pos=(0, -1, 1), action='light'))]); P('post', lamp_post(), 'lamp', [dict(name='lantern', type='lamp', pos=(.85, 0, 2.9), size=(.5, .8, .5), interact=dict(pos=(.85, -1, 1), action='light'))]); P('rugset', join([jitter(box(2.2, 1.5, .04, mat='carpet'), .015, 2.), jitter(box(1.7, 1.2, .04, mat='cloth_stripe', z=.03), .01, 2.).rot('z', 24).move(1.6, .9, 0), K.pot(.34, 1, 'copper', 12).move(.3, .1, .05), basket(.22, 2).move(-.5, .3, .04)]), 'prop')
P('jar_big', K.pot(1.15, 4, 'terracotta', 16), 'prop'); P('palm_a', K.palm(8.5, 3, lod=1), 'tree'); P('palm_b', K.palm(6.5, 8, lod=1), 'tree'); P('palm_c', K.palm(9.5, 12, lod=1), 'tree'); P('tuft_a', K.tuft(.55, 1, 20, .45, 'grass_dry', .016)); P('tuft_b', K.tuft(.8, 2, 24, .4, 'reed', .018)); P('shrub_a', K.shrub(.7, 1, 26, 'leaf_silver')); P('shrub_b', K.shrub(.6, 2, 24, 'leaf_green', 'flower_pink'))
for k in range(3): P(f'dead{k}', deadtree([4.2, 5.4, 3.4][k], 3 + 4 * k), 'tree')
for k in range(4): P(f'stone{k}', rock(.5, 40 + k, 2, .4, .7, ['rock', 'rock_pale'][k % 2]))
P('cairn', cairn(1.9, 1, 'cloth_red'), 'prop'); P('cairn2', cairn(1.3, 2), 'prop'); P('boat', SA.boat(), 'prop', [dict(name='oar', type='prop', pos=(0, .1, .56), size=(3.6, .1, .8), movable=dict(kind='hinge', axis_pos=(0, .1, .56), axis_dir=(0, 0, 1), angle_deg=60))]); P('rubble', rubble(9, 1.6, 2), None); P('bird', K.Mesh() + F.bird(1.1, .35), 'character')
TRAIL = []; WET = []
def trail(p, w=1.2, s_=.6, tracks='foot', lanes=1):
    """踏み道・轍を予約する（砂の側に刻む。保存の直前にまとめて渡す）。道の上には石や草を散らさない"""
    p = resample(p, 4.) if len(p) > 2 else np.asarray(p, float); TRAIL.append((p, w, s_, tracks, lanes)); [Z.block(*q, w * .5 + .5) for q in (resample(p, 2.) if len(p) > 1 else p)]
def path_prints(p, tracks='foot', lo=0, hi=1e9, lat=0., w=.8, s_=.2, lanes=1):
    """道に沿い、横へ lat m ずれてうねる足跡の列"""
    q = resample(p, 4.)[int(lo / 4):int(min(hi, 1e6) / 4) + 1]
    if len(q) < 4: return
    d = np.gradient(q, axis=0); d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9; t = np.arange(len(q)); trail(q + np.stack([-d[:, 1], d[:, 0]], -1) * (lat + .5 * np.sin(t * .31 + r.uniform(0, 6)) + .25 * np.sin(t * .83 + r.uniform(0, 6)))[:, None], w, s_, tracks, lanes)
def caravan(p, s0, n, gap=5.2, people=3, area=None):
    """隊商: 先頭の引き手・荷らくだ・間の人"""
    q = resample(p, .5); at = lambda s: q[int(np.clip(s / .5, 0, len(q) - 1))]; k = 0
    for i in range(n + 1):
        s = s0 - i * gap; a, b = at(s), at(s + 2.); yw = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])) + 90
        if i == 0: who('p_lead', a[0], a[1], yaw=yw); continue
        who(['c_walk', 'c_walk2'][i % 2], a[0], a[1], yaw=yw + r.normal(0, 4), roam=3.5)
        if i % 2 == 0 and k < people: ox, oy = rotv(1.6 * (-1) ** k, .6, yw); who(['p_staff', 'p_walk', 'p_jar'][k % 3], a[0] + ox, a[1] + oy, yaw=yw); k += 1
    return at(s0 - n * gap / 2)
# ================= a: 砂に座礁した帆船 =================
def pick_ship(m=700):
    """全景で、門（方位21.2〜24.2）の正面を空け、町の円屋根（14.9）・水道橋（19〜19.7）・都の高い塔（〜16.4）と重ならない二列目の砂丘の背"""
    az, d, yw = r.uniform(18.0, 19.0, m), r.uniform(572, 600, m), r.uniform(-8, 6, m); x, y = TR.bearing(az, d); a = np.radians(yw); t = np.linspace(-20, 22, 9)[:, None]; X, Y = x + t * np.cos(a), y + t * np.sin(a); nd = ST.need(X, Y); h = Z.h(X, Y); c = np.abs(Z.h(x - 5 * np.sin(a), y + 5 * np.cos(a)) - Z.h(x + 5 * np.sin(a), y - 5 * np.cos(a))); s = nd.mean(0) * 1.3 + np.ptp(h, 0) * .5 + c * .35 + np.abs(az - 18.6) * .8; i = int(np.argmin(s)); return float(x[i]), float(y[i]), float(yw[i]), float(np.percentile(h[:, i], 45))
sx, sy, syaw, sz = pick_ship(); W = lambda p: (sx + rotv(p[0], p[1], syaw)[0], sy + rotv(p[0], p[1], syaw)[1], sz + (p[2] if len(p) > 2 else 0)); inv = lambda x, y: rotv(x - sx, y - sy, -syaw); print('船', [round(q, 1) for q in (sx, sy, syaw, sz, *ST.azd(sx, sy))])
q = W((30, 0)); Z.cut(q[0], q[1], 4, 7, float(Z.h(*q[:2])) - .5, syaw, 5.)  # 船首の風上: 風が掘った浅いくぼみ
def drift(X, Y, rx, ry, h, a=0.): q = W((X, Y)); Z.heap(q[0], q[1], rx, ry, h, syaw + a)
for q in ((-17, .5, 31, 10.5, 2.1), (-20, 5.5, 22, 8, 1.0), (-8, -3, 20, 7.5, .8), (11, 6.4, 19, 4.2, 1.35, 5), (12, -6.2, 18, 3.8, 1.25, -5), (31, -9, 4.2, 3., .55, 30)): drift(*q)  # 船の吹きだまり: 船腹に寄る山、艫から風下への尾、舳先で分かれた両舷の尾、錨の根もと
surf = Z.h; gl = lambda x, y: Z.h(sx + rotv(1, 0, syaw)[0] * np.asarray(x) - rotv(1, 0, syaw)[1] * np.asarray(y), sy + rotv(1, 0, syaw)[1] * np.asarray(x) + rotv(1, 0, syaw)[0] * np.asarray(y)) - sz
sm, tf, A = SH.ship(gl); pt = lambda n, ty, p, sz_, **k: dict(name=n, type=ty, pos=tuple(np.round(p, 2)), size=sz_, **k)
P('ship', sm, 'building', [pt('door', 'door', A['door'] + [0, 0, 1.1], (.2, 2.1, 1.2), movable=dict(kind='door', axis_pos=tuple(A['door'] + [0, .6, 0]), axis_dir=(0, 0, 1), angle_deg=95), interact=dict(pos=tuple(A['door'] + [1, 0, 1]), action='open')), pt('bell', 'prop', A['bell'], (.9, .9, .9), movable=dict(kind='hinge', axis_pos=tuple(A['bell'] + [0, 0, .6]), axis_dir=(1, 0, 0), angle_deg=30), interact=dict(pos=tuple(A['bell'] + [0, 0, -.4]), action='ring')), pt('helm', 'prop', A['helm'] + [.9, 0, 1.2], (.3, 1.8, 1.8), movable=dict(kind='hinge', axis_pos=tuple(A['helm'] + [.9, 0, 1.2]), axis_dir=(1, 0, 0), angle_deg=360)), pt('nest', 'prop', A['nest'], (2.4, 1., 2.4)), pt('scaffold', 'bridge', A['plat'], (6.2, .3, 4.4)), pt('ropeladder', 'prop', (A['lad'] + tf(SH.S(.6, 1., -1))) / 2, (.7, 7., 1.6)), pt('hut', 'house', tf([4.8, 1.3, float(SH.deck_z(.62)) + 1.5]), (3.6, 3.2, 3.4)), pt('sternlamp', 'lamp', tf([SH.X0 + .4, 0, float(SH.deck_z(.1)) + 4.5]), (1., 1.1, 6.), interact=dict(pos=tuple(tf([SH.X0 + 1.6, 0, float(SH.deck_z(.1)) + 4.2])), action='light'))] + [pt(f'win{k}', 'window', tf([SH.X0 + .9, y, float(SH.deck_z(.1)) + 1.6]), (.3, 1.35, .86), interact=dict(pos=tuple(tf([SH.X0 + 1.8, y, float(SH.deck_z(.1)) + 1.2])), action='light')) for k, y in enumerate((-2.4, -1.2, 0, 1.2, 2.4))])
Z.put('ship', sx, sy, z=sz, yaw=syaw); mark('landmark', 'a', '砂に座礁した帆船', sx, sy, sz + 8, 32, '全長約45m。鋲のとれた外板・大穴から見える肋骨・折れた主柱・破れ帆。住み着いた人の足場と小屋')
q = W((-26, 4)); mark('trace', 'a', '風下へ尾を引く吹きだまり', q[0], q[1], None, 16, '船の艫に砂が積もり、風下へ長くのびる'); q = W((16, -6)); mark('trace', 'a', '船首から流れる砂の尾', q[0], q[1], None, 9, '船首で分かれた風が両舷に砂の尾を引く')
for t in np.linspace(-22, 24, 9): take(*W((t, 0))[:2], 6.5)
q = W((-5.6, -7.6)); take(q[0], q[1], 5.5); q = W(A['camp']); take(q[0], q[1], 5.)
def ring(name, label, n, lo, hi, side=None, foot=.8, area='a', z=surf, nd=3., sink=.03, sc=(.9, 1.15), rot=None, note='', kind='small', cx=None, slope=.35, rr=3.5):
    """目玉のまわりの輪に、重ならず・見える所を選んで置く"""
    cx = cx or (sx, sy, syaw); got = 0
    m = 400 if foot < 5 else 4000; a, d = r.uniform(0, 2 * np.pi, m), lo + (hi - lo) * r.random(m) ** 1.3; X, Y = d * np.cos(a) * 1.25, d * np.sin(a); xs, ys = [p + q for p, q in zip(cx[:2], rotv(X, Y, cx[2]))]; b = np.arange(4)[:, None] * np.pi / 2; fl = np.ptp(z(xs + foot * np.cos(b), ys + foot * np.sin(b)), 0) <= slope * 2 * foot; nd_ = ST.need(xs, ys); az_ = np.degrees(np.arctan2(xs - 3, ys + 61)); ok = fl & (az_ > 11.3) & ((nd_ <= nd) | (np.arange(m) >= (250 if foot < 5 else 2000))) & ~((Y * side > .3 * d) if side else np.zeros(m, bool))
    for x, y in zip(xs[ok].tolist(), ys[ok].tolist()):
        if got >= n: break
        if not free(x, y, foot): continue
        s = r.uniform(*sc); yw = r.uniform(0, 360); (who(name, x, y, None, yw, s) if name[:2] == 'c_' else Z.put(name, x, y, z=float(z(x, y)) - sink * s, yaw=yw, scale=s, tint=hue(), **({} if rot is None else dict(rot=(*rot, yw))))); take(x, y, foot); got += 1
        if kind: mark(kind, area, label, x, y, float(z(x, y)) + .5, rr, note)
    return got
P('anchor', SH.anchor(1.25), 'prop'); ax, ay, _ = W((31, -9)); Z.put('anchor', ax, ay, z=float(surf(ax, ay)) - .75, rot=(28, -24, syaw + 40), scale=1.25); mark('mid', 'a', '大きな錨', ax, ay, None, 6, '半分砂に沈んだ錨と鎖'); take(ax, ay, 2.5)
hw = np.array(W(A['hawse'])); e = np.array([ax, ay]); t = np.linspace(0, 1, 26); lx = hw[None, :2] * (1 - t[:, None]) + e[None] * t[:, None] + np.stack([.9 * np.sin(t * 7), -.7 * np.sin(t * 5)], -1) * (t * (1 - t) * 4)[:, None]; g = surf(lx[:, 0], lx[:, 1]) + .10 - .22 * (np.sin(t * 19) > .55); lz = np.maximum(g, hw[2] - (hw[2] - g[8]) * np.clip(t / .30, 0, 1) ** .7); C_ = np.c_[lx, lz]; P('chain', SH.chain(C_ - [ax, ay, 0.] - [0, 0, float(surf(ax, ay))], .24), 'prop'); Z.put('chain', ax, ay, z=float(surf(ax, ay)))
for k, s in enumerate((1.0, 1.0, 1.0)): P(f'ammo{k}', ammonite(1., 2.4 + .3 * k, k, ['rock_pale', 'salt', 'rock'][k]), 'prop'); P(f'scal{k}', scallop(.8, ['rock_pale', 'plaster_rose', 'salt'][k]), 'prop')
ring('ammo0', '渦巻き貝の石', 3, 16, 60, foot=2., sc=(.9, 2.1), sink=.28, rot=(8, 6), nd=2); ring('ammo2', '渦巻き貝の石', 2, 18, 60, foot=1.6, sc=(.7, 1.4), sink=.2, rot=(-12, 5)); ring('scal0', '扇貝の石', 3, 14, 50, foot=1.2, sc=(.8, 1.8), sink=.18, rot=(-22, 0)); ring('scal1', '扇貝の石', 3, 12, 44, foot=1., sc=(.7, 1.3), sink=.12, rot=(-30, 8))
ring('barrel', '樽', 3, 11, 30, foot=.7); ring('barrel', '転がった樽', 3, 12, 40, foot=.8, rot=(90, 0), sink=-.33); ring('barrel_b', 'こわれた樽', 3, 12, 40, foot=.8, rot=(74, 0), sink=-.22); ring('crate_d', 'なつめ椰子の木箱', 2, 11, 24, -1, foot=.8); ring('crate', '木箱', 3, 11, 30, foot=.8, rot=(0, 6)); ring('pots0', '壺', 2, 11, 24, -1, foot=1.2); ring('basket', '籠', 3, 10, 24, -1, foot=.5); ring('sacks0', '麻袋', 2, 11, 24, -1, foot=1.1); ring('laundry0', '洗濯物', 2, 13, 26, foot=3., rr=5); ring('post', '街灯', 3, 12, 28, foot=.6, rr=5); ring('rugset', '敷物', 2, 11, 24, -1, foot=1.6)
ring('fire', 'たき火', 1, 12, 22, -1, foot=1.8, kind='trace', note='毎晩たき火をする輪の跡'); 
P('tent0', SA.nomadtent(0), 'house', [dict(name='lamp', type='lamp', pos=(0, 0, 1.5), size=(.3, .5, .3), interact=dict(pos=(0, -1, 1.2), action='light'))]); P('tent1', SA.nomadtent(1), 'house', [dict(name='lamp', type='lamp', pos=(0, 0, 1.5), size=(.3, .5, .3), interact=dict(pos=(0, -1, 1.2), action='light'))]); ring('tent1', '船のそばの野営', 1, 22, 75, -1, foot=6.5, kind='mid', nd=4, slope=.07, sc=(1, 1), rr=9); ring('tent0', '黒い天幕', 1, 24, 70, foot=6.5, kind='mid', nd=4, slope=.12, sc=(1, 1), rr=9)
ring('boat', '砂に上がった小舟', 3, 18, 60, foot=2.8, kind='mid', nd=2, sc=(1., 1.25), rot=(7, 3), sink=.12, note='船の小舟。椰子の実の物置になっている'); ring('palm_a', '船の椰子', 3, 14, 34, foot=1., kind=None, sc=(.9, 1.2)); ring('palm_b', '船の椰子', 3, 14, 40, foot=1., kind=None, sc=(.8, 1.1)); q = W((-6, 14)); mark('mid', 'a', '足場と縄ばしご', *W(A['plat']), 7, '船腹の穴を戸口にした人の足場。日よけと縄ばしご'); ring('c_sit', 'すわるらくだ', 2, 16, 34, -1, foot=1.8, rr=4); ring('stone1', '丸い石', 0, 10, 60, foot=.6)
for k, (L, m_) in enumerate(((3.4, 'wood_pale'), (2.6, 'wood'), (3.0, 'wood_dark'))): P(f'plank{k}', jitter(slab(np.stack([np.stack([np.full(3, x), np.array([-.2, 0, .2]) * (1 - .25 * (abs(x) > L * .45)), np.full(3, .05 * abs(x / L) ** 2 * 4)], -1) for x in np.linspace(-L / 2, L / 2, 7)]), .08, m_), .02, 1.2, k), 'prop')
def lay(name, x, y, yaw, L, z=surf, sink=.0, s=1.):
    """長い物を砂の傾きに沿わせて寝かせる"""
    g = np.random.default_rng(int(abs(x * 53 + y * 17) * 10) % 99991); u = np.array([(a, b) for a in np.linspace(-L / 2, L / 2, 7) for b in (-.2, .2)]); best = None
    for i in range(40):  # 砂の面が平らで、端が浮かない向きと場所を選ぶ
        X, Y, yw = (x, y, yaw) if i == 0 else (x + g.normal(0, .8), y + g.normal(0, .8), g.uniform(0, 360)); h = Z.h(*np.add((X, Y), np.stack(rotv(u[:, 0], u[:, 1], yw), -1)).T); c, *_ = np.linalg.lstsq(np.c_[np.ones(len(u)), u], h, rcond=None); e = float(np.abs(np.c_[np.ones(len(u)), u] @ c - h).max())
        if best is None or e < best[0]: best = (e, X, Y, yw, c)
    e, x, y, yaw, c = best; Z.put(name, x, y, z=float(c[0]) + .01 - sink, rot=(math.degrees(math.atan(c[2])), -math.degrees(math.atan(c[1])), yaw), scale=s, tint=hue())
for _ in range(2000):  # 落ちた船板: 3〜4枚ずつ散らばる
    if sum(q['name'].startswith('a/落ちた船板') for q in Z.quota) >= 5: break
    a, d = r.uniform(0, 6.28), r.uniform(9.5, 28); x, y = np.add((sx, sy), rotv(d * math.cos(a) * 1.25, d * math.sin(a), syaw))
    if not free(x, y, 2.2) or ST.need(x, y) > 3: continue
    for j in range(int(r.integers(3, 5))): k = int(r.integers(3)); b = 6.28 * j / 4 + r.normal(0, .3); lay(f'plank{k}', x + 1.7 * math.cos(b), y + 1.7 * math.sin(b), r.uniform(0, 360), [3.4, 2.6, 3.][k])
    take(x, y, 2.2); mark('trace', 'a', '落ちた船板', x, y, None, 4, 'はがれて砂に散った船板')
# 物語: 船長ごっこ
q = W(A['helm'] + [0, 0, 0]); who('p_kid', q[0], q[1], q[2], syaw + 90, .66); q = W(A['bow']); Z.put('crate', q[0], q[1], z=q[2] - .06, yaw=syaw + 12, scale=.95); q = (q[0], q[1], q[2] + .89); who('p_kid', *q, syaw + 72, .72); mark('story', 'a', '船長ごっこ', q[0], q[1], q[2] + .8, 9, '砂の海を行く船のつもりで、舳先の子が前を指さし、艫の子が舵輪を握る。下でおじいさんが帆をつくろう'); q = W(A['deck']); who('p_stand', *q, syaw - 20); q = W(A['deck2']); who('p_carry', *q, syaw + 200); q = W(A['plat']); who('p_jar', *q, syaw + 150); q = W(A['nest']); who('p_kid', *q, syaw + 40, .6)
q = W((A['camp'][0] - 1.5, A['camp'][1] - 3.5)); who('p_sit', q[0], q[1], float(surf(*q[:2])), syaw - 10); who('p_sew', q[0] + 1.6, q[1] - .6, float(surf(q[0] + 1.6, q[1] - .6)), syaw + 60); P('oldsail', SH.tatter(slab(np.stack([np.stack([np.full(12, x), np.linspace(-1.6, 1.6, 12), .06 + .10 * np.abs(np.sin(x * 2.1 + np.linspace(0, 5, 12)))], -1) for x in np.linspace(-2.2, 2.2, 16)]), .03, 'cloth_cream'), 3, .9, 1.3), 'prop'); q = W((A['camp'][0] - 1.2, A['camp'][1] - 5.6)); Z.put('oldsail', q[0], q[1], z=float(surf(*q[:2])), yaw=syaw + 15); mark('trace', 'a', 'つくろい中の帆', q[0], q[1], None, 4, '当て布で直している古い帆'); 
for _ in range(5): d = r.uniform(12, 26); a = r.uniform(-2.6, -.5); q = W((d * math.cos(a) * 1.2, d * math.sin(a))); who(r.choice(['p_staff', 'p_walk', 'p_jar', 'p_carry', 'p_stand']), q[0], q[1], float(surf(*q[:2])), r.uniform(0, 360))
from zones.z6_fareast import site_c, site_b
site_c.run(globals()); site_b.run(globals())
# ================= 全体の自然: 草・石 =================
AZ = lambda x, y: np.degrees(np.arctan2(x - 3, y + 61)); mine = lambda x, y: (AZ(x, y) > 11) & (AZ(x, y) < 62) & (np.hypot(x - 3, y + 61) > 300)
low = lambda x, y: mine(x, y) * np.clip(1.15 - (Z.h(x, y) - 2) / 26, .04, 1) * np.clip(.35 + .9 * K._noise(np.stack([x, y, 0 * x], -1), .035, 4), 0, 1)
Z.scatter(['tuft_a', 'tuft_b', 'tuft_a'], 520, (60, 150, 760, 860), density=low, scale=(.8, 1.9), slope=(0, 22)); Z.scatter(['shrub_a', 'shrub_b'], 150, (60, 150, 760, 860), density=low, scale=(.8, 2.), slope=(0, 18)); Z.scatter([f'stone{k}' for k in range(4)], 260, (60, 150, 760, 860), density=low, scale=(.3, 1.8), slope=(0, 26), sink=.12)
beh = lambda x, y: (y < -100) * np.clip(.25 + .9 * K._noise(np.stack([x, y, 0 * x], -1), .04, 9), 0, 1); Z.scatter(['tuft_a', 'tuft_b'], 260, (-300, -500, 350, -100), density=beh, scale=(.7, 1.6), slope=(0, 20)); Z.scatter([f'stone{k}' for k in range(4)], 120, (-300, -500, 350, -100), density=beh, scale=(.3, 1.4), slope=(0, 24), sink=.12)
for p, w_, s_, tk, ln in TRAIL: Z.path(p, w_, s_, tk, ln)
for e, b, s_ in WET: Z.wet(e, b, s_)
print('道', len(TRAIL), round(sum(float(np.linalg.norm(np.diff(q[0], axis=0), axis=1).sum()) for q in TRAIL)), 'm 湿り', len(WET)); st = Z.save(); assert st['sem'] == st['sem_expected'] and st['unique_tris'] <= 1_000_000, st
top_ = sorted(((p['mesh'].ntri(), n) for n, p in Z.protos.items()), reverse=True)[:14]; print(top_)
from collections import Counter
print({a: dict(Counter(q['kind'] for q in Z.quota if q['name'][0] == a)) for a in 'abc'}, {a: len({q['name'].split('/')[1].rstrip('0123456789') for q in Z.quota if q['name'][0] == a and q['kind'] == 'small'}) for a in 'abc'})

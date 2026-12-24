"""小区画 a: 西岸の椰子園。西へ出る細い流れの上の水車が水を揚げ、石の水道橋が砂丘の裾へ渡し、等高線の水路が段々畑へ配る"""
from zones.z2_west.common import *
# ================================================================ a 西岸の椰子園
from sim.spring import CH, spline as chsp
ST = chsp(CH, 90); SS = Q.arclen(ST); st = lambda s: np.array([np.interp(s, SS, ST[:, 0]), np.interp(s, SS, ST[:, 1])]); sd = lambda s: (lambda d: d / np.linalg.norm(d))(st(s + .6) - st(s - .6))  # 西へ出る細い流れの芯
from core.paths import cache
_w = np.load(cache('spring.npz')); _eta, _wet, _x, _y, _d = _w['eta'], _w['mask'], float(_w['x0']), float(_w['y0']), float(_w['dx']); _ij = lambda x, y: (int(np.clip((x - _x) / _d, 0, _eta.shape[0] - 1)), int(np.clip((y - _y) / _d, 0, _eta.shape[1] - 1)))
wat = lambda x, y: bool(_wet[_ij(x, y)]); _lv = np.array([_eta[_ij(*p)] for p in ST]); lv = lambda s: float(np.interp(s, SS, _lv))  # 実際に水のある所と、下るにつれて低くなる流れの水面
def bank(s, g, lev=.42, far=9.):
    """流れの芯から g 側（+1=左岸/南西, -1=右岸/北東）へ、地面が水面より lev 高くなる所までの距離"""
    c, d = st(s), sd(s); n = np.array([-d[1], d[0]]) * g; return next((u for u in np.arange(1.2, far, .1) if H(*(c + n * u)) > lev + lv(s)), far)
[Z.block(*q, 3.6) for q in ST[::3]]; Z.block(*ST[-1], 6.2)
WS = 13.5; WX, WY = st(WS); ZC, HA = 3.40, 5.85  # 水車は流れの上。水道橋は北側に沿い、流れをまたいで南西の砂丘の裾へ渡る
def reach(psi): f = loc(WX, WY, psi); return next((u for u in np.arange(18, 36, .25) if H(*f(1.9 - u, 1.78)) > HA - .02), 60.)
PSI = min(np.arange(8., 27., 1.), key=lambda q: reach(q) + .35 * abs(q - 17)); HILL = reach(PSI) < 37; LA = reach(PSI) if HILL else 26.4; w2 = loc(WX, WY, PSI)  # 丘に届かない地形なら、配水塔と水の階段で地面へ下ろす
def g(u): x, y = w2(1.9 - np.asarray(u, float), 1.78 + 0. * np.asarray(u, float)); return T.height(x, y)
P('noria', Q.wheel(), 'prop', parts=[dict(name='wheel', type='prop', pos=(0, 0, 0), size=(7.6, 1.6, 7.6), movable=dict(kind='spin', axis_pos=(0, 0, 0), axis_dir=(0, 1, 0), angle_deg=360), interact=dict(pos=(0, -2.5, 0), action='open'))]); P('noria_frame', Q.wheel_frame(ZC, 0., -1.7)); P('aqueduct', Q.aqueduct(LA, HA, g, seed=SEED), 'bridge', parts=[dict(name='water', type='water', pos=(LA / 2, 0, HA + .3), size=(LA, .6, .3))])
Z.put('noria', WX, WY, z=ZC, yaw=PSI); Z.put('noria_frame', *w2(0, -1.38), z=0, yaw=PSI); Z.put('aqueduct', *w2(1.9, 1.78), z=0, yaw=PSI + 180)
P('spill', sum([K.tube(np.array([(u, .72, HA + .86), (u - .02, .95, HA + .80), (u - .03, 1.14, HA + .52)]), [.03, .045, .06], 6, 'pool') for u in (-.75, .0, .75)], K.Mesh()) + K.box(2.9, .95, .07, .01, 'wood').rot('x', -16).move(0, 1.32, HA + .46) + Q.beam([-1.45, .86, HA + .55], [1.45, .86, HA + .55], .05, .16, 'wood')); Z.put('spill', WX, WY, z=0, yaw=PSI)
P('gatehouse', Q.kiosk(2.1, 2.3) + K.join([K.box(.24, 2.3 - .5 * q, .22, .03, 'rock_pale').move(u, 0, -.20 - .2 * q) for u in (-.85, .85) for q in (0, 1)]) + Q.gate(.7, 1.0, .30).move(0, -.2, .1), 'tower', parts=[dict(name='gate', type='door', pos=(0, -.2, .8), size=(.7, .1, .8), movable=dict(kind='slide', axis_pos=(0, -.2, .8), axis_dir=(0, 0, 1), distance=.5), interact=dict(pos=(0, -1.4, 1.), action='open'))]); Z.put('gatehouse', *w2(-6.85, 1.78), z=HA + .44, yaw=PSI)
QT = .62; P('sluice', Q.gate(1.3, 1.5, .5), 'door', parts=[dict(name='board', type='door', pos=(0, 0, .9), size=(1.3, .08, .8), movable=dict(kind='slide', axis_pos=(0, 0, .9), axis_dir=(0, 0, 1), distance=.6), interact=dict(pos=(0, -1.2, 1.), action='open'))]); P('pierblock', Q.masonry(np.array([[-.6, 0], [.6, 0]]), lambda x, y: 0 * x - 1.6, lambda s, x, y: 0 * x + .72, .9, .30, .6, 3, 'rock_pale', deep=0.) + K.box(1.35, 1.05, .14, .03, 'rock_pale').move(0, 0, .70))
# 堰: 水車の上手、流れの北半分をせき止める石の柱と木戸（南は水車へ水を通す）
cw, dn = st(WS - 5.6), sd(WS - 5.6); nw = np.array([-dn[1], dn[0]]); ya = deg(math.atan2(nw[1], nw[0])); b0, b1 = bank(WS - 5.6, -1, .3, 5.), bank(WS - 5.6, 1, .3, 5.); ng = max(2, round((b0 + b1) / 1.95)); off = (b1 - b0) / 2
for k in range(ng - 1): Z.put('pierblock', *(cw + nw * (off + (k - ng / 2) * 1.95)), z=0, yaw=ya)
for k in range(ng - 2): Z.put('sluice', *(cw + nw * (off + (k - (ng - 1) / 2) * 1.95)), z=-.62, yaw=ya)
# 両岸の石積み（水車の前後だけ）と、椰子園と野営を結ぶ石橋
for gd, s0, s1 in ((1, WS - 7, WS + 7.5), (-1, WS - 7, WS + 9)):
    p = np.array([st(s) + np.array([-sd(s)[1], sd(s)[0]]) * gd * (bank(s, gd, .30, 5.5) + .15) for s in np.arange(s0, s1, .7)]); p[1:-1] = (p[:-2] + p[1:-1] * 2 + p[2:]) / 4; world('quay', Q.masonry(p, lambda x, y: 0 * x - 1.3, lambda s, x, y: 0 * x + QT - .05, .5, .30, .62, 18 + gd, 'rock_pale', deep=0.)); [Z.block(x, y, .8) for x, y in p]
BS = WS + 15.5; bl, br = bank(BS, 1, .45), bank(BS, -1, .45); bc = st(BS) + np.array([-sd(BS)[1], sd(BS)[0]]) * (bl - br) / 2; BL = bl + br + 3.0; byaw = deg(math.atan2(sd(BS)[0], -sd(BS)[1])); P('stonebridge', Q.bridge(BL, 2.2, 1.0, max(1, round((BL - 2) / 2.7))), 'bridge'); BZ = Z.put('stonebridge', *bc, z=min(H(*(bc + np.array([-sd(BS)[1], sd(BS)[0]]) * k * BL / 2)) for k in (-1, 1)) - .08, yaw=byaw); Z.mark('mid', 'a/流れをまたぐ石橋', *bc, BZ + .8, 7); [Z.block(*(bc + np.array([-sd(BS)[1], sd(BS)[0]]) * k), 1.9) for k in np.arange(-BL / 2, BL / 2 + 1, 1.5)]
cut(*bc, BL - 3.4, 4.4, lv(BS) + .16, byaw, 1.2)  # 橋の下の岸を平らに切り、根固めの石と葦で折れ目を隠す
for s in np.arange(BS - 4.2, BS + 4.3, .42):
    for gd in (-1, 1):
        n_ = np.array([-sd(s)[1], sd(s)[0]]) * gd; [Z.put(STONE[int(r.integers(4))], *(st(s) + n_ * (bank(s, gd, .06) + o + r.uniform(-.12, .12))), yaw=r.uniform(0, 360), scale=r.uniform(*q), sink=.07) for o, q in ((-.15, (1.0, 1.9)), (.38, (.7, 1.5)), (.95, (.4, .9))) if r.random() < (.95, .8, .5)[int(o > 0) + int(o > .5)]]
        if abs(s - BS) > 1.5 and r.random() < .55: Z.put(REED[int(r.integers(3))], *(st(s) + n_ * (bank(s, gd, .04) + r.uniform(-.1, .5))), yaw=r.uniform(0, 360), scale=r.uniform(.55, .95), sink=.03)
Z.mark('landmark', 'a/西の角の水車と石の水門', WX, WY, 3.4, 9, '直径7.6mの木の水車、石の水道橋、水門番の堂'); Z.mark('mid', 'a/水道橋', *w2(-LA * .36, 1.78), 4, 12, '高さが地面に合わせて消える拱'); Z.mark('trace', 'a/水道橋の直した径間と支え木', *w2(1.9 - 8.75, 1.78), 3, 5, '煉瓦で詰めた拱と丸太の支え'); Z.block(WX, WY, 5.5)
for u in np.arange(0, LA, 2.): Z.block(*w2(1.9 - u, 1.78), 1.6)
# 漏れ水の跡: 橋脚の苔と水たまり
lu = next((u for u in np.arange(12.25, LA, 3.5) if g(u) > .8 and all(H(*w2(1.9 - u + k, .2)) > .7 for k in (-1, 1))), LA * .6); lx, ly = w2(1.9 - lu, .1); world('leak', Q.drape(T, lx, ly, 2.0, 1.5, 20, .015, 'pool', fringe=None, wrinkle=0., lift=.0)); [Z.put('bush2', lx + r.uniform(-1.4, 1.4), ly + r.uniform(-.9, .7), scale=r.uniform(.3, .6)) for _ in range(7)]; Z.mark('trace', 'a/水道橋の漏れ水の溜まりと苔', lx, ly, None, 3)
# 分水枡。南へは等高線の水路、北へは石段の落とし水路で流れに返す
if HILL: BX, BY = w2(1.9 - LA - .9, 1.78); BZt = HA + .38
else:
    tx, ty = w2(1.9 - LA - .9, 1.78); tg = min(H(tx + a, ty + b) for a in (-1.3, 1.3) for b in (-1.3, 1.3)); P('castellum', Q.block_tower(2.3, HA + .45 - tg, 3) + Q.kiosk(2.0, 2.1, 'plaster', 'tile_turq').move(0, 0, HA + .45 - tg), 'tower'); Z.put('castellum', tx, ty, z=tg, yaw=PSI); Z.block(tx, ty, 2.4); eg = H(*w2(1.9 - LA - 9.5, 1.78)); cas, cl = Q.cascade(HA + .12 - eg - .35, 1.5); P('cascade', cas, 'water'); Z.put('cascade', *w2(1.9 - LA - 2.05, 1.78), z=eg + .35, yaw=PSI + 180); BX, BY = w2(1.9 - LA - 2.05 - cl - 1.35, 1.78); BZt = eg + .62; [Z.block(*w2(1.9 - LA - 2 - k, 1.78), 1.7) for k in np.arange(0, cl, 1.4)]; Z.mark('mid', 'a/配水塔と水の階段', tx, ty, HA, 9, '水道橋の水が段々に落ちて畑へ')
P('divider', Q.basin(1.35, .6, 4), 'water'); Z.put('divider', BX, BY, z=BZt - .60)
if HILL: cs, zs = min((contour(BX - .3, BY - 1.2, HA - .02, .010, k, 54) for k in (-1, 1)), key=lambda c: c[0][-1, 1])
else: cs = route((BX, BY - 1.5), (BX + 3, -37), lambda X, Y: 1 + 10 * np.maximum(T.height(X, Y) - BZt + .3, 0) ** 2 + 2 * np.exp(-TR.shore(X, Y) / 4) + .8 * (np.sin(X * .3 + Y * .11) > .4), (BX - 14, -44, BX + 14, BY + 6)); cs = Q.resample(cs, .7); zs = np.minimum.accumulate(np.minimum(T.height(cs[:, 0], cs[:, 1]) + .16, BZt - .1 - np.arange(len(cs)) * .004)); zs = np.maximum(zs, zs[-1])
p = [np.array([BX, BY + 1.0])]
while len(p) < 90 and np.linalg.norm(ST - p[-1], axis=1).min() > 3.4: x, y = p[-1]; gr = np.array([H(x + 1.5, y) - H(x - 1.5, y), H(x, y + 1.5) - H(x, y - 1.5)]); q = ST[np.argmin(np.linalg.norm(ST - p[-1], axis=1))] - p[-1]; v = -gr / (np.linalg.norm(gr) + 1e-6) + .5 * q / np.linalg.norm(q); p.append(p[-1] + v / np.linalg.norm(v) * .5)
cn = Q.resample(np.array(p), .5); zn = np.minimum.accumulate(T.height(cn[:, 0], cn[:, 1]) + .10); world('canal', Q.canal(cn, zn, H, .42, 3)); world('canal', Q.canal(cs, zs, H, .5, 5)); P('sluice_s', Q.gate(.62, 1.1, .12), 'door', parts=[dict(name='board', type='door', pos=(0, 0, .5), size=(.6, .08, .8), movable=dict(kind='slide', axis_pos=(0, 0, .5), axis_dir=(0, 0, 1), distance=.6), interact=dict(pos=(0, -1., 1.), action='open'))])
for c, z, i in ((cn, zn, 3), (cs, zs, 4), (cs, zs, 40)): d = c[i + 1] - c[i]; Z.put('sluice_s', *c[i], z=z[i] - .36, yaw=deg(math.atan2(d[1], d[0])) + 90)
for c in (cn, cs): [Z.block(x, y, 1.0) for x, y in c[::2]]
man('gate_m', *(cs[4] + [1.0, .55]), *cs[4]); Z.mark('mid', 'a/分水枡と小さな水門', BX, BY, BZt, 5, '南の畑へ配り、余りは流れに返す')
# 岸壁: 水ぎわの線をたどる石積みと敷石、水へ下りる段
ys = np.arange(-4.5, 13.1, .5); xs = np.array([min((x for x in np.arange(-38, -29, .05) if TR.shore(x, y) < .15), default=-33.) for y in ys]); q = np.c_[xs, ys]; q[1:-1] = (q[:-2] + q[1:-1] + q[2:]) / 3; world('quay', K.sweep(np.c_[q, 0 * ys], [(-2.5, -1.6), (-.1, -1.6), (-.1, QT - .1), (-2.5, QT - .1)], mat='rock_pale')); world('quay', Q.masonry(q, lambda x, y: 0 * x - 1.3, lambda s, x, y: 0 * x + QT, .42, .30, .62, 8, 'rock_pale', deep=0.))
s = Q.arclen(q); B, S, A = [], [], []
for k in range(4):
    c = np.cumsum(r.uniform(.45, .8, 60)); c = c[c < s[-1]]; u = np.interp(c, s, q[:, 0]) - .55 - k * .55; B += [np.stack([u, np.interp(c, s, q[:, 1]), 0 * c + QT - .06], -1)]; S += [np.c_[0 * c + .53, np.r_[np.diff(c), .5] * .97, r.uniform(.10, .15, len(c))]]
world('quay', Q.blocks(np.concatenate(B), np.concatenate(S), None, 6, mat='rock_pale')); QX = lambda y: float(np.interp(y, q[:, 1], q[:, 0]))
P('water_steps', K.stairs(2.0, .34, .22, 5, 'rock_pale', .8)); Z.put('water_steps', QX(-1.) + 1.5, -1., z=QT - 1.12, yaw=90)
# 東屋（泉を見る）
PY = 9.6; PX = QX(PY) - 4.3; P('pavilion', Q.pavilion(2.5, 2.9), 'building', parts=[dict(name='lantern', type='lamp', pos=(0, 0, 3.5), size=(.3, .3, .5), interact=dict(pos=(0, 0, 2.2), action='light'))]); zp = max(H(PX, PY), QT - .1); Z.put('pavilion', PX, PY, z=zp - .10, yaw=80); Z.block(PX, PY, 3.9); fl = zp - .10 + .64
P('rug_a', K.box(1.9, 1.5, .03, .008, 'carpet') + sum([K.box(.02, .10, .012, 0, 'rope').move(x, s * .79, .005) for x in np.arange(-.9, .95, .1) for s in (-1, 1)], K.Mesh())); Z.put('rug_a', PX, PY, z=fl, yaw=80); Z.put('tray', PX, PY, z=fl + .03, yaw=20); Z.mark('small', 'a/東屋の茶盆', PX, PY, fl + .1, 2)
for k, a in enumerate((20, 150, 260)): Z.put(CUSH[k], PX + .75 * math.cos(math.radians(a)), PY + .75 * math.sin(math.radians(a)), z=fl + .02, yaw=a)
man('sit_c', PX - .75, PY + .3, WX + 6, WY - 25, z=fl + .06); Z.mark('mid', 'a/瓦屋根の東屋', PX, PY, 3, 6)
# 段々畑: 南の水路から岸までを、溝で割った帯に切る文法
CROP = [P('crop_wheat', K.tuft(.75, 3, 30, .25, 'reed', .012)), P('crop_leaf', K.shrub(.26, 4, 14, 'leaf_green')), P('crop_melon', K.shrub(.34, 5, 12, 'leaf_green') + sum([K.rock(.13, k, 2, .03, .95, ['cloth_saffron', 'leaf_silver'][k % 2]).move(.3 * math.cos(k * 2.1), .3 * math.sin(k * 2.1), .09) for k in range(3)], K.Mesh())), P('crop_rose', K.shrub(.34, 6, 18, 'leaf_green', 'flower_pink'))]; nt = 0; TER = []
def terrace(cx, cy, w, d, yaw, crop):
    """斜面に水平な畑をつくる: 低い側に石の土留め、畝、作物の列"""
    f = loc(cx, cy, yaw); c = np.array([f(*p) for p in ((-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2), (0, 0), (0, d / 2), (0, -d / 2))]); h = T.height(c[:, 0], c[:, 1]); top = float(h.max()) + .06
    if top - h.min() > 1.7 or TR.shore(c[:, 0], c[:, 1]).min() < 1.6: return False
    u, v = np.meshgrid(np.linspace(-w / 2, w / 2, int(w / .15)), np.linspace(-d / 2, d / 2, 12), indexing='ij'); x, y = f(u, v); zz = top + .055 * np.sin(u * 2 * np.pi / .62) + .012 * np.sin(v * 9 + u * 3); world('soil', K.grid(np.stack([x, y, zz], -1), mat='adobe_dark').tint(-.22)); ring = np.array([f(*p) for p in ((-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2), (-w / 2, -d / 2))]); world('drywall', Q.masonry(Q.resample(ring, .3), T.height, lambda s, a, b: top + .24 + .06 * np.sin(s * 2.1), .42, .32, .86, int(r.integers(9999)), ('rock', 'rock_pale')[int(r.random() < .5)], deep=.35, miss=.02))
    for a in np.arange(-w / 2 + .47, w / 2 - .2, .62):
        for b in np.arange(-d / 2 + .5, d / 2 - .3, (.36, .52, .95, .8)[crop]):
            if r.random() < .10: continue
            x, y = f(a + r.normal(0, .03), b + r.normal(0, .05)); Z.put(CROP[crop], x, y, z=top + .04, yaw=r.uniform(0, 360), scale=r.uniform(.75, 1.2), tint=tuple(np.clip(1 + r.normal(0, .06, 3), .8, 1.2)))
    TER.append((cx, cy, top, w, d, yaw)); Z.block(cx, cy, max(w, d) * .56); [Z.block(*f(a, b), 1.2) for a in np.linspace(-w / 2, w / 2, 4) for b in np.linspace(-d / 2, d / 2, 4)]; return True
i = 6
while i < len(cs) - 8:
    d = cs[i + 4] - cs[i - 4]; a = math.atan2(d[1], d[0]); nx, ny = -math.sin(a), math.cos(a); w = r.uniform(6.2, 8.4); k = 0; nx, ny = (nx, ny) if nx > 0 else (-nx, -ny);
    for side, far in ((1, 21.), (-1, 0. if HILL else 11.)):
      off = 1.6
      while off < far:
        dd = r.uniform(3.4, 4.8); c = cs[i] + np.array([nx, ny]) * side * (off + dd / 2); ok = r.random() < .84 and math.hypot(c[0] - PX, c[1] - PY) > 8 and terrace(c[0], c[1], w, dd, deg(a), int((k + i) % 4)); off += dd + r.uniform(.9, 1.8); k += 1
    e = cs[i] + (cs[min(i + int(w / 1.4) + 1, len(cs) - 1)] - cs[i]); t = np.linspace(.6, 23, 30); p = np.stack([e[0] + nx * t, e[1] + ny * t], -1); p = p[TR.shore(p[:, 0], p[:, 1]) > 1.2]; z = T.height(p[:, 0], p[:, 1]); world('canal', Q.canal(p, np.minimum.accumulate(z + .10), H, .30, i, 'rock')); [Z.block(x, y, .7) for x, y in p]; i += int(w / .7) + 3  # 岸へ下る溝
Z.mark('mid', 'a/石の土留めの段々畑', TER[0][0], TER[0][1], TER[0][2], 8, f'{len(TER)}枚'); tx, ty, tz, tw, td, tyaw = TER[len(TER) // 2]; f = loc(tx, ty, tyaw)
sx, sy = f(0, 0); P('scarecrow', Q.tube([(0, 0, -.3), (0, 0, 1.7)], .035, 7, 'wood') + Q.tube([(-.65, 0, 1.35), (.65, 0, 1.38)], .028, 6, 'wood') + K.cloth('curtain', 1.0, 1.0, .85, 'cloth_stripe_teal').move(0, -.03, 1.42) + K.rock(.16, 2, 2, .05, 1.1, 'grass_dry').move(0, 0, 1.75) + K.lathe([(1e-4, .20), (.10, .16), (.30, 0), (.28, -.01), (.09, .13), (1e-4, .16)], 16, 'grass_dry').move(0, 0, 1.82), 'prop'); Z.put('scarecrow', sx, sy, z=tz, yaw=r.uniform(0, 360)); Z.mark('small', 'a/畑のかかし', sx, sy, tz + 1.3, 3)
gx, gy = f(0, -td / 2 - .8); man('walk_m', gx, gy, *f(6, -td / 2 - .8)); Z.put('hoe', *f(tw * .3, 0), z=tz - .1, rot=(12, 8, 40)); Z.mark('small', 'a/立てかけた鍬', *f(tw * .3, 0), tz + .8, 2)
# 番小屋: 斜面の上、屋根で実を干す
def hut():
    m = K.room(4.8, 3.8, 3.1, .35, [dict(x=-.9, z=0, w=1.05, h=2.05, kind='pointed'), dict(x=1.2, z=1.0, w=.7, h=1.0)], [dict(x=0, z=1.1, w=.6, h=.8)], [dict(x=0, z=1.1, w=.6, h=.8)], [dict(x=0, z=1.1, w=.6, h=.8)], 'adobe', taper=.02); m = m + K.door(1.05, 2.05, 'pointed', open_deg=35).move(-.9, -1.68, 0) + K.window(.7, 1.0).move(1.2, -1.88, 1.0) + sum([K.window(.6, .8).rot('z', a).move(x, y, 1.1) for a, x, y in ((180, 0, 1.88), (-90, -2.36, 0), (90, 2.36, 0))], K.Mesh()); return m + sum([K.cyl(.07, .6, 7, mat='wood').rot('x', 90).move(x, -1.75, 2.45) for x in np.arange(-2., 2.1, .5)], K.Mesh()) + K.box(1.6, 1.2, .5, .03, 'adobe_pale').move(-1.4, .9, 2.35) + K.dome(1.05, 'flat', 1.2, 28, 'adobe_pale').move(1.1, .5, 2.4)
D = dict(name='door', type='door', pos=(-.9, -1.7, 1.02), size=(1.05, .12, 2.05), movable=dict(kind='door', axis_pos=(-1.42, -1.7, 0), axis_dir=(0, 0, 1), angle_deg=95), interact=dict(pos=(-.9, -2.4, 1), action='open')); D['size'] = (1.05, 2.05, .12); P('hut', hut, 'house', parts=[D, dict(name='win', type='window', pos=(1.2, -1.9, 1.5), size=(.7, 1., .2))]); j = int(len(cs) * .45); best = None
for _ in range(400):
    x, y = r.uniform(-70, -40), r.uniform(-42, 6); c = -abs(H(x + 2.4, y) - H(x - 2.4, y)) - abs(H(x, y + 2) - H(x, y - 2)) - .02 * abs(x + 56)
    if Z.free(np.array([x + a for a in (-2.4, 0, 2.4)] * 3), np.array([y + b for b in (-2, 0, 2) for _ in range(3)])).all() and (best is None or c > best[0]): best = (c, x, y)
hx, hy = best[1:] if best else (-52., -40.); hyaw = face(hx, hy, -20, -8); hz = Z.put('hut', hx, hy, z=float(np.mean([H(hx + a, hy + b) for a in (-2, 2) for b in (-1.6, 1.6)])) + .15, yaw=hyaw); f = loc(hx, hy, hyaw); Z.block(hx, hy, 4.2); Z.mark('mid', 'a/畑の番小屋', hx, hy, hz + 1.5, 6); Z.put('drymat', *f(-.2, -.9), z=hz + 2.62, yaw=hyaw); Z.mark('small', 'a/屋根で干すなつめ椰子', *f(-.2, -.9), hz + 2.7, 3); small('a', '屋根へのはしご', 'ladder', *f(3.0, .2), rot=(-12, 0, hyaw + 90))
P('awn_a', Q.stripe(K.cloth('awning', 3.0, 2.2, .9, 'cloth_stripe', .014, 1), 5, ('cloth_saffron', 'cloth_cream'), 40).move(0, 0, 2.35) + sum([Q.tube([(g * 1.45, -2.15, -.6), (g * 1.45, -2.15, 2.1)], .045, 7, 'wood') for g in (-1, 1)], K.Mesh()), 'prop'); Z.put('awn_a', *f(1.1, -1.92), z=hz, yaw=hyaw)
for k, (u, v) in enumerate([(2.0, -2.5), (1.5, -2.7), (2.2, -3.1), (-2.7, -2.3)]): small('a', '素焼きの水壺', POT[k], *f(u, v), r.uniform(0, 360))
small('a', 'なつめ椰子の籠', BASK[0], *f(.4, -3.0)); small('a', '布の籠', BASK[1], *f(.9, -3.3)); small('a', '戸口の灯籠', LAMP, *f(-2.0, -2.5), hyaw); P('firewood', sum([Q.tube([(-.6 + r.uniform(-.1, .1), (k % 5) * .15 + (k // 5 % 2) * .07, .08 + (k // 5) * .13), (.6 + r.uniform(-.1, .1), (k % 5) * .15 + (k // 5 % 2) * .07, .08 + (k // 5) * .13)], .065, 7, 'wood').tint(r.uniform(-.3, .2)) for k in range(18)], K.Mesh()), 'prop'); small('a', '薪の山', 'firewood', *f(-3.0, .5), hyaw + 90)
# 岸の道具と葦舟
by = -13.; bx = float(max((x for x in np.arange(-44, -30, .1) if TR.shore(x, by) > 1.6), default=-36)); P('boat', Q.boat(), 'prop', parts=[dict(name='oar', type='prop', pos=(-.3, 0, .65), size=(3, .1, .9))]); Z.put('boat', bx - 1.2, by, z=H(bx - 1.2, by) + .02, yaw=-25, rot=(0, 3, -25)); Z.block(bx - 1.2, by, 2.6); Z.mark('mid', 'a/引き揚げた葦舟', bx - 1.2, by, None, 4); Z.mark('small', 'a/葦舟の櫂', bx - 1.2, by, H(bx, by) + .7, 2.5); trail([(bx - 2.6, by + .3), (bx - .2, by - .4), (bx + 2.4, by - 1.5)], 'none', 1.1, .7); Z.mark('trace', 'a/舟を引いた跡', bx + .8, by - .8, None, 3)
P('net', sum([Q.tube([(g * 1.1, 0, -.4), (g * 1.1, 0, 1.7)], .04, 7, 'wood') for g in (-1, 1)], K.Mesh()) + sum([Q.rope((x, 0, 1.6 - .22 * math.sin(math.pi * (x + 1.1) / 2.2)), (x * .92, .05, .35), 0, .006, 3) for x in np.linspace(-1.05, 1.05, 19)], K.Mesh()) + sum([Q.rope((-1.08, 0, z), (1.08, 0, z), .22, .006, 14) for z in np.linspace(.55, 1.6, 10)], K.Mesh()), 'prop'); small('a', '干した漁網', 'net', bx - 4.9, by + 2.9, 30); small('a', '船着きの魚籠', BASK[2], bx - 2.6, by + 1.4)
for k in range(5): Z.put(P('post', K.cyl(.09, 1.5, 9, .075, 'wood_dark', .02, -.7) + Q.ring(.085, .115, .06, 12, 'rope').rot('x', 90).move(0, 0, .5)), QX(-3 + k * 4.4) - .30, -3 + k * 4.4, z=QT + .05)
small('a', '岸壁の桶', BUCKET, QX(-1) - .9, -.4, z=QT + .02); small('a', '岸壁の水壺', POT[2], QX(7) - 1.5, 7.2, z=QT + .02); small('a', '岸壁の水壺', POT[0], QX(7) - 1.2, 7.8, z=QT + .02); small('a', '岸壁の灯籠', LAMP, QX(6) - 2.0, 6.2, z=QT); small('a', '岸壁の灯籠', LAMP, QX(12) - 1.6, 12.2, z=QT); man('jug_w', QX(-1.) - 1.6, -1.2, PX, PY, z=QT + .02); man('child', QX(-1.) - .7, -2.0, WX, WY, z=QT + .02)
for s in np.arange(1.5, SS[-1] - 1, .55):  # 流れの岸の葦と草花
    for gd in (-1, 1):
        if WS - 7 < s < WS + 8 or abs(s - BS) < 2.6 or r.random() < .35: continue
        c = st(s) + np.array([-sd(s)[1], sd(s)[0]]) * gd * (bank(s, gd, .05) + r.uniform(-.2, 1.4)); Z.put((REED if r.random() < .55 else BUSH if r.random() < .4 else GRASS)[int(r.integers(3))], *c, yaw=r.uniform(0, 360), scale=r.uniform(.5, 1.05), sink=.03)
# 椰子: 水ぎわと水路の近くほど濃い。水車と野営への見通しは空ける
def grove(x, y): d = TR.shore(x, y); az = np.degrees(np.arctan2(x - 3, y + 61)); v = np.exp(-np.maximum(d - 5, 0) / 17) * (d > 2.2); ds = np.min([np.hypot(x - q[0], y - q[1]) for q in ST[::4]], 0); v = np.maximum(v, .7 * np.exp(-np.maximum(ds - 4.5, 0) / 5) * (ds > 4.2)) * (ds > 3.8); return np.where((az > -25.6) & (y > 4) | (az > -32.6) & (y > -3) & (y < PY + 2), .0, np.where((az > -29.0) & (y > 6), .30, 1.) * v)
veil = lambda x, y: y > 4 and -29.2 < math.degrees(math.atan2(x - 3, y + 61)) < -22  # 全景で水車と堂に重なる所の椰子は立てない
def palm(n, x, y, **k): veil(x, y) or Z.put(n, x, y, **k)
pts = []; tall = []
for _ in range(4000):  # 東屋の後ろに立つ背の高い椰子（全景の左端を縁取る）
    y, az = r.uniform(12.5, 33), r.uniform(-32.9, -28.6); x = 3 + math.tan(math.radians(az)) * (y + 61)
    if len(tall) < 6 and Z.free(np.array([x]), np.array([y]))[0] and math.hypot(x - PX, y - PY) > 5 and all(math.hypot(x - u, y - v) > 2.6 for u, v in tall): tall.append((x, y)); palm(PALM0[(1, 3)[len(tall) % 2]], x, y, yaw=r.uniform(0, 360), scale=r.uniform(1.1, 1.42)); Z.block(x, y, .6)
for _ in range(9000):
    x, y = r.uniform(-78, -31), r.uniform(-46, 42)
    if len(pts) >= 74: break
    if r.random() < float(grove(x, y)) and Z.free(np.array([x]), np.array([y]))[0] and all((x - a) ** 2 + (y - b) ** 2 > 2.5 ** 2 for a, b, _ in pts) and H(x, y) < 9.5: pts.append((x, y, 0))
near = sorted(pts, key=lambda p: math.hypot(p[0] - 3, p[1] + 61)); hero = {p: k for k, p in enumerate(near[:16])}
for p in pts: lst = PALM0 if p in hero else PALM1; n = lst[int(r.integers(len(lst)))]; palm(n, p[0], p[1], yaw=r.uniform(0, 360), scale=r.uniform(.78, 1.2), tint=tuple(np.clip(1 + r.normal(0, .05, 3), .85, 1.15))); Z.block(p[0], p[1], .5)
npalm = sum(not veil(*p[:2]) for p in pts + tall); Z.mark('mid', 'a/椰子の木立', *near[5][:2], None, 12, f'{npalm}本')
for x, y, _ in pts:  # 根元の輪: 落ち葉・若木・水鉢の土手
    if r.random() < .35: Z.put(SPROUT, x + r.uniform(-1.3, 1.3), y + r.uniform(-1.3, 1.3), yaw=r.uniform(0, 360), scale=r.uniform(.6, 1.2))
P('frond_fallen', K.join([Q.tube([(-1.1, 0, .05), (0, .06, .12), (1.2, .2, .04)], [.03, .022, .006], 5, 'palm_dry')] + [K.box(.42, .035, .008, 0, 'palm_dry').tint(r.uniform(-.2, .2)).move(.2, 0, 0).rot('z', g * r.uniform(45, 62)).move(-.75 + k * .075, .03 + k * .004, .06) for k in range(25) for g in (-1, 1)])); [Z.put('frond_fallen', x + r.uniform(-1.6, 1.6), y + r.uniform(-1.6, 1.6), yaw=r.uniform(0, 360)) for x, y, _ in pts if r.random() < .5]
# 物語: 幹に登って実を採る子と、下で布を広げて見上げる母
cx, cy = min(((x, y) for x, y, _ in pts if y < 4 and x > -52), key=lambda p: abs(p[0] + 42) + abs(p[1] + 6)); kx, ky = cx + 3.4, cy - 2.6
P('palm_story', Q.tube([(0, 0, -1.), (.05, 0, 2), (.0, 0, 4.4), (0, 0, 6.2)], [.26, .20, .18, .17], 14, 'palm_trunk') + K.palm(6.4, 3, fronds=30, lean=.0), 'tree'); zk = Z.put('palm_story', kx, ky, yaw=0); yk = face(kx, ky, -8, -40); P('climber', Q.climber(), 'character'); fk = loc(kx, ky, yk + 180); Z.put('climber', *fk(0, .42), z=zk + 3.7, yaw=yk + 180); mx, my = kx + 2.2, ky - 1.5; man('look_w', mx, my, kx, ky); rug(kx + .8, ky - 1.0, 2.2, 1.6, 30, 'cloth_cream'); small('a', '採ったなつめ椰子の籠', BASK[0], kx + 1.2, ky - .6); Z.put(BASK[0], kx + .5, ky - 1.4); man('child_pt', kx - 1.6, ky - 1.7, kx, ky); P('donkey', Q.donkey(), 'character'); beast('donkey', kx + 4.2, ky + .6, face(0, 0, -1, .4)); Z.block(kx, ky, 3.2); Z.mark('story', 'a/椰子に登る子と布を広げる母', kx, ky, zk + 2.4, 6, '子が実を落とし、母が見上げ、ろばが待つ'); Z.mark('small', 'a/荷かごのろば', kx + 4.2, ky + .6, None, 3)
for k in range(4): small('a', '若い椰子の株', SPROUT, kx - 3 + r.uniform(-1, 1), ky + 2 + k * 1.2, r.uniform(0, 360))
small('a', '鎌', SICKLE, kx + 1.6, ky + .1, rot=(70, 10, 30))
OB += [(t[0], t[1], 3.1) for t in TER] + [(tx_, ty_, 2.) for tx_, ty_, _ in pts] + [(hx, hy, 3.4), (PX, PY, 3.4), (WX, WY, 5.)]; bs_ = bc - np.array([sd(BS)[1], -sd(BS)[0]]) * (BL / 2 + .5); s0_ = (kx + 2.4, ky - 3.)
trail([(bx - 2.6, by + .8), (bx - 2.9, by + 2.4), s0_], 'foot', 1., .4); walk(s0_, (PX - 1., PY - 4.4), 'many', 1.4, .65); walk((PX - 4.2, PY + 1.4), bs_, 'many', 1.5, .75); walk(s0_, loc(hx, hy, hyaw)(-.6, -3.4), 'many', 1.3, .55); walk(loc(hx, hy, hyaw)(-1.6, -3.4), (BX + 1.8, BY - 1.8), 'foot', 1., .35); Z.mark('trace', 'a/東屋へ続く足跡', (kx + PX) / 2 + 1, (ky + PY) / 2 - 3, None, 5)
# 岸の葦と花、草、小石
nearshore = lambda x, y: np.exp(-((TR.shore(x, y) - 1.7) / 1.0) ** 2) * (.25 + .75 * (np.sin(x * .7 + y * .43) > -.1)) * (y < 1e9)
Z.scatter(REED, 340, (-42, -34, -24, 40), density=lambda x, y: nearshore(x, y) * (y < -5.5), shore=(.7, 4), scale=(.55, 1.15)); Z.scatter(BUSH, 170, (-60, -44, -30, 40), density=lambda x, y: np.exp(-np.maximum(TR.shore(x, y) - 2.5, 0) / 7), shore=(2.0, 40), scale=(.45, 1.2)); Z.scatter(GRASS, 1500, (-74, -46, -30, 44), density=lambda x, y: np.exp(-np.maximum(TR.shore(x, y) - 2, 0) / 12) * (np.sin(x * .5) * np.cos(y * .41 + x * .2) > -.35), shore=(1.2, 60)); Z.scatter(STONE, 260, (-70, -46, -30, 44), scale=(.15, .8), sink=.05, density=lambda x, y: np.exp(-np.maximum(TR.shore(x, y) - 1, 0) / 14))
for c in (cn, cs):  # 水路ぎわの緑
    for x, y in c[::1]:
        for g in (-1, 1):
            if r.random() < .42: Z.put(BUSH[int(r.integers(4))] if r.random() < .3 else GRASS[int(r.integers(4))], x + g * r.uniform(.75, 1.5), y + g * r.uniform(-.8, .8), yaw=r.uniform(0, 360), scale=r.uniform(.5, 1.1))
[Z.put('bird', -36 + r.uniform(-8, 6), 8 + r.uniform(-12, 14), z=11 + r.uniform(-2, 3.5), yaw=200 + r.uniform(-30, 30), scale=r.uniform(.8, 1.1)) for _ in range(9)]
print('水車', round(WX, 1), round(WY, 1), '向き', PSI, '水道橋', LA, '石橋', bc.round(1), round(BL, 1), '畑', len(TER), '椰子', npalm)

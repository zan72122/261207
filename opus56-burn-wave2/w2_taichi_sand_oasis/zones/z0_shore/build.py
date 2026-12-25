"""Ring 0（親の担当）: 姫の歩く南の岸。葦と花、灯りの石柱、月の小舟と小さな桟橋、椰子の木立、フェネックの子。
 python -m zones.z0_shore.build"""
import math, numpy as np, core.kit as K, core.folk as F
from core import terrain as TR
from core.zone import Zone, tint
from render.shots import PRINCESS
Z = Zone('z0_shore', seed=20); T = Z.T; r = np.random.default_rng(20); PX, PY = PRINCESS['xy']
def on_shore(deg, d):
    """泉の中心から見た角度 deg（東から反時計）の外岸で、水ぎわから d m の点"""
    a = math.radians(deg); q = np.linspace(20, 70, 1500); s = TR.shore(q * math.cos(a), q * math.sin(a)); i = np.where((q > 25) & (s > d))[0][0]; return q[i] * math.cos(a), q[i] * math.sin(a)
Z.block(PX, PY, 1.6)
from sim.stamps import WAY
from sim.spring import spline
for p in spline(WAY, 40): Z.block(p[0], p[1], 1.0)  # 姫の来た道
Z.path([on_shore(d, 4.4 + .5 * math.sin(d * .2)) for d in range(-84, -8, 6)], w=1.3, s_=.55, tracks='many')  # 灯りの石柱に沿う岸の道
Z.path([on_shore(d, 4.6 + .5 * math.sin(d * .2)) for d in range(-104, -160, -6)], w=1.2, s_=.5, tracks='many')
# --- 灯りの石柱 ---
def post(seed):
    q = np.random.default_rng(seed); m = K.box(.42, .42, .16, .03, 'rock_pale').move(0, 0, -.06) + K.lathe([(.0, .08), (.15, .08), (.13, .2), (.105, .30), (.10, .74), (.13, .80), (.18, .84), (.18, .89), (.0, .89)], 24, 'rock_pale') + K.lantern(.42, 'gold', 'lamp_glow').move(0, 0, .89) + K.moon_finial(.16).move(0, 0, 1.33); m = m + K.tube([(.10 * math.cos(a), .10 * math.sin(a), .34 + .055 * a) for a in np.linspace(0, 6.28 * 1.2, 40)], .007, 6, 'gold'); return m + sum((K.rock(q.uniform(.05, .11), int(q.integers(99)), 2, mat='rock_pale').move(q.uniform(-.35, .35), q.uniform(-.35, .35), .0) for _ in range(5)), K.Mesh())
Z.proto('post', post(1), type='lamp', coll='cylinder'); n = 0
for deg in (-158, -146, -134, -122, -110.5, -71, -60, -49, -38, -27, -16, -5):
    x, y = on_shore(deg, 5.4 + .5 * math.sin(deg)); Z.put('post', x, y, yaw=deg + 90, foot=.3, interact=dict(pos=(0, 0, 1.1), action='light')); Z.block(x, y, .5); n += 1
    if n % 3 == 0: Z.mark('small', f'a/灯りの石柱{n}', x, y, r=2.5)
# --- 小さな桟橋と月の小舟 ---
def jetty(L=5.2, w=1.35):
    m = K.Mesh(); q = np.random.default_rng(4)
    for i in range(int(L / .19)): m = m + K.box(w + q.uniform(-.05, .07), .165, .035, .006, 'wood_pale').rot('z', q.normal(0, .8)).tint(q.uniform(-.25, .2)).move(q.normal(0, .012), .1 + i * .19, .30 + q.normal(0, .004))
    for s in (-1, 1):
        m = m + K.box(.07, L, .09, .01, 'wood').move(s * w * .40, L / 2, .205)
        for y in np.arange(.35, L, 1.45): m = m + K.cyl(.055, 1.9, 12, .048, 'wood_dark').move(s * (w / 2 + .03), y, -1.15) + K.tube([(s * (w / 2 + .03) + .062 * math.cos(a), y + .062 * math.sin(a), .56 + .012 * a) for a in np.linspace(0, 18.8, 60)], .009, 5, 'rope')
        m = m + K.tube([(s * (w / 2 + .03), y, .70 - .16 * math.sin(math.pi * ((y - .35) / 1.45 % 1))) for y in np.linspace(.35, .35 + 1.45 * int((L - .35) / 1.45), 40)], .012, 6, 'rope')
    return m
def moonboat(L=3.6, seed=0):
    """両端が三日月のように反った小舟。船べり・肋材・敷物・灯り"""
    n, k = 41, 13; t = np.linspace(-1, 1, n); u = np.linspace(-1, 1, k); W = .46 * (1 - np.abs(t) ** 2.4) + .015; zk = .06 + .95 * np.abs(t) ** 2.6; zg = .36 + 1.02 * np.abs(t) ** 2.3; y = t * L / 2 * (1 - .10 * np.abs(t) ** 3)
    def hull(e): return np.stack([np.stack([np.sign(u) * np.abs(u) ** .8 * (W[i] - e), np.full(k, y[i] * (1 - e * .1)), zk[i] + e + (zg[i] - zk[i]) * np.abs(u) ** 2.1], -1) for i in range(n)])
    m = K.grid(hull(0), mat='wood_dark', flip=False); inn = K.grid(hull(.028), mat='wood', flip=True); m = m + inn
    for s in (0, -1): m = m + K.tube([tuple(p) for p in hull(.012)[:, s]], .022, 8, 'gold')
    for i in range(6, n - 6, 4): m = m + K.tube([tuple(p + np.array([0, 0, .012])) for p in hull(.035)[i]], .016, 6, 'wood_pale')
    for i in (10, 20, 30): m = m + K.box(2 * W[i] * .93, .20, .03, .006, 'wood_pale').move(0, y[i], zg[i] - .09)
    m = m + K.cloth('rug', .66, .66, .9, 'cloth_teal').rot('x', 0).move(0, y[20], zg[20] + .02).scale(1, 1, 1) if False else m
    for s in (-1, 1): e = np.array([0, y[-1] if s > 0 else y[0], zg[-1]]); m = m + K.moon_finial(.24).move(*(e + [0, 0, -.02]))
    c = np.array([0, y[-4], zg[-4] + .02]); m = m + K.lantern(.26, 'gold', 'lamp_glow').move(0, y[-1] * .80, zg[-1] - .62)
    b = [('ell', (s * .13, y[14] + .1, zg[14] - .06), (.16, .14, .075)) for s in (-1, 1)]; m = m + F.blob(b, .03, .018, 'cloth_rose') + F.blob([('ell', (.02, y[25], zg[25] - .08), (.20, .16, .07))], .03, .018, 'cloth_saffron'); q = np.random.default_rng(seed)
    for _ in range(26): i = int(q.integers(12, 30)); m = m + K.flower_head(q.uniform(.028, .045), q.choice(['flower_pink', 'flower_white', 'flower_violet']), int(q.integers(9))).rot('x', q.uniform(-25, 25)).move(q.uniform(-.7, .7) * W[i] * .7, y[i], zg[i] - .12 + q.uniform(0, .05))
    return m
jx, jy = on_shore(-66, .9); ja = -66 + 90 + 180 - 180
Z.proto('jetty', jetty(), type='bridge'); Z.put('jetty', jx, jy, z=0., yaw=(-66 + 90)); Z.mark('mid', 'a/小さな桟橋', jx, jy + 2, r=5); Z.block(jx, jy, 2.0)
ax = np.array([math.cos(math.radians(-66 + 180)), math.sin(math.radians(-66 + 180))]); sd = np.array([-ax[1], ax[0]]); b0 = np.array([jx, jy]) + ax * 3.6 - sd * 1.6
Z.proto('moonboat', moonboat(seed=3), type='prop', parts=[dict(name='lamp', type='lamp', pos=(0, 1.36, .95), size=(.2, .3, .2), interact=dict(pos=(0, 1.36, .95), action='light'))]); Z.put('moonboat', b0[0], b0[1], z=-.13, yaw=-66 + 95, rot=(1.5, -2, -66 + 95), interact=dict(pos=(0, 0, .4), action='ride')); Z.mark('landmark', 'a/月の小舟', b0[0], b0[1], z=.4, r=3)
Z.proto('mooring', K.tube([(0, 0, .55), (.35, .15, .28), (.75, .3, .30)], .012, 6, 'rope')); p = np.array([jx, jy]) + ax * 2.0; Z.put('mooring', p[0], p[1], z=0, yaw=-66 + 140)
# 桟橋のたもと: 敷物・水差し・籠
def picnic(seed=2):
    q = np.random.default_rng(seed); u, v = np.meshgrid(np.linspace(-1, 1, 40), np.linspace(-1, 1, 28), indexing='ij'); g = np.stack([u * .95, v * .62, .012 + .010 * np.sin(u * 7 + v * 3) * np.sin(v * 9) + .02 * np.maximum(np.abs(u) - .9, 0)], -1); m = K.grid(g, mat='carpet') + K.grid(g - [0, 0, .01], flip=True, mat='carpet')
    m = m + K.pot(.34, 3, 'ceramic_blue').move(-.45, .1, .015) + K.pot(.22, 5, 'ceramic_cream').move(-.18, .28, .015) + K.lathe([(0, 0), (.16, 0), (.23, .15), (.21, .16), (.15, .04), (0, .04)], 26, 'rope').move(.35, .05, .02) + F.blob([('ell', (.02, .02, .05), (.13, .11, .055))], .02, .012, 'cloth_violet').move(-.1, -.25, .02)
    for _ in range(11): m = m + F.blob([('ell', (q.uniform(-.13, .13), q.uniform(-.13, .13), q.uniform(.07, .15)), (.045, .045, .042))], .01, .011, q.choice(['flower_pink', 'dates', 'cloth_saffron'])).move(.35, .05, .02)
    return m
qx, qy = on_shore(-72.5, 3.4); Z.proto('picnic', picnic(), type='prop'); Z.put('picnic', qx, qy, yaw=20, sink=-.004); Z.block(qx, qy, 1.3); Z.mark('story', 'a/舟を待つ敷物と水差し', qx, qy, r=2.2)
# --- 椰子（右手の額縁と、左手の岸）---
for i, (h, lod) in enumerate(((7.6, 0), (6.2, 0), (8.6, 1), (5.4, 1))): Z.proto(f'palm{i}', K.palm(h, 30 + i, lod=lod), type='tree', coll='cylinder')
for k, (deg, d) in enumerate(((-44, 4.6), (-41, 7.4), (-37.5, 5.2), (-33, 8.2), (-46, 10.5), (-139, 7.0), (-143, 4.8), (-147, 8.8), (-151, 6.2))): x, y = on_shore(deg, d); Z.put(f'palm{k % 4}', x, y, yaw=r.uniform(0, 360), scale=r.uniform(.88, 1.12), sink=.1, tint=tint(r.normal(0, .03), 1.2, 110)); Z.block(x, y, .8)
Z.mark('mid', 'a/右手の椰子', *on_shore(-39, 6.5), r=8); Z.mark('mid', 'b/左手の椰子', *on_shore(-145, 6.5), r=8)
# --- 手前の砂に埋もれた物: 月の石、砂漠のバラ、割れた壺、道しるべ ---
def moonstone(R=.66, t=.20):
    """月の石碑: 欠けのある円い石の板。カメラに向く面に、金をはめた大きな三日月と星を彫る。下の3分の1は砂の中"""
    q = np.random.default_rng(3); a = np.linspace(0, 2 * np.pi, 97)[:-1]; e = R * (1 + .012 * np.sin(a * 7 + 1) + .008 * np.sin(a * 17) - .10 * np.exp(-((a - 1.02) / .10) ** 2) - .05 * np.exp(-((a - 2.5) / .06) ** 2)); m = K.extrude(np.stack([e * np.cos(a), e * np.sin(a)], 1), t, (), 'rock_pale').move(0, 0, -t / 2)
    m = m + K.tube([(.93 * R * math.cos(x), .93 * R * math.sin(x), t / 2) for x in np.linspace(1.25, 7.0, 90)], .016, 6, 'rock_pale') + K.lathe([(0, 0), (.80 * R, 0), (.80 * R, .012), (0, .012)], 64, 'glaze_old').move(0, 0, t / 2)
    o = np.radians(np.linspace(58, 302, 60)); r0 = .62 * R; b = np.radians(np.linspace(296, 64, 56)); c = np.r_[np.stack([r0 * np.cos(o), r0 * np.sin(o)], 1), np.stack([.26 * R + .52 * R * np.cos(b), .52 * R * np.sin(b)], 1)]; m = m + K.extrude(c, .045, (), 'gold_old').rot('z', 62).move(0, 0, t / 2)
    def star(rr, x, y): k = np.arange(10) * math.pi / 5 + .3; u = np.where(np.arange(10) % 2, .45, 1.) * rr; return K.extrude(np.stack([u * np.cos(k) + x, u * np.sin(k) + y], 1), .035, (), 'gold_old').move(0, 0, t / 2)
    for rr, x, y in ((.085, .17, .13), (.050, .33, .27), (.045, .02, .33), (.038, .36, .02), (.034, -.02, .04)): m = m + star(rr, x, y)
    return m.rot('x', 90).rot('x', -14).rot('y', 9)
def rubble(seed, n=9, R=.8): q = np.random.default_rng(seed); return sum((K.rock(q.uniform(.03, .13), int(q.integers(999)), 2, mat='rock_pale').move(q.normal(0, R * .45), q.normal(0, R * .45), q.uniform(-.02, .01)) for _ in range(n)), K.Mesh())
def desert_rose(seed, n=34, R=.17):
    q = np.random.default_rng(seed); m = K.Mesh()
    for i in range(n): r1 = R * q.uniform(.35, .75); d = K.lathe([(0, -.010), (r1 * .8, -.008), (r1, 0), (r1 * .8, .008), (0, .010)], 14, 'rock_red' if i % 4 else 'plaster_rose').scale(1, q.uniform(.6, .9), 1).rot('x', q.uniform(25, 150)).rot('z', q.uniform(0, 360)); p = q.normal(0, R * .36, 3); m = m + d.move(p[0], p[1], abs(p[2]) * .8 + .02).tint(q.uniform(-.1, .12))
    return m
def fallen_jar():
    """横倒しの青い水がめ: 口・首・2つの取っ手が見え、胴の片側だけが欠けている"""
    P = [(0, 0), (.09, 0), (.10, .03), (.17, .14), (.235, .30), (.245, .42), (.20, .55), (.115, .645), (.085, .70), (.085, .77), (.125, .81), (.13, .83), (.105, .835), (.070, .78), (.070, .70), (.10, .64), (.0, .60)]
    m = K.lathe(P, 48, 'glaze_blue') + K.lathe([(.238, .335), (.250, .345), (.250, .365), (.238, .375)], 48, 'gold') + K.lathe([(.215, .505), (.226, .512), (.219, .528), (.208, .530)], 48, 'gold') + K.lathe([(.086, .72), (.094, .725), (.094, .74), (.086, .745)], 40, 'gold')
    for s in (-1, 1): m = m + K.tube(K.spline([(s * .08, 0, .755), (s * .17, 0, .765), (s * .235, 0, .69), (s * .225, 0, .58), (s * .185, 0, .53)], 26), [.024 - .008 * math.sin(math.pi * v) for v in np.linspace(0, 1, 26)], 10, 'glaze_blue')
    m = m.rot('y', 74); return m.move(0, 0, -float(m.P[:, 2].min()) - .05)
def basket(seed=3):
    """倒れた籠と、こぼれたなつめやし"""
    q = np.random.default_rng(seed); m = K.lathe([(0, 0), (.15, 0), (.20, .10), (.225, .22), (.24, .25), (.215, .25), (.185, .12), (.14, .03), (0, .03)], 40, 'rope')
    for z, rr in zip(np.linspace(.02, .24, 10), np.linspace(.158, .236, 10)): m = m + K.tube([((rr + .006 * math.sin(a * 14 + z * 90)) * math.cos(a), (rr + .006 * math.sin(a * 14 + z * 90)) * math.sin(a), z) for a in np.linspace(0, 2 * np.pi, 72)], .010, 5, 'rope')
    m = m + K.tube(K.spline([(-.22, 0, .22), (-.17, 0, .42), (0, 0, .50), (.17, 0, .42), (.22, 0, .22)], 30), .014, 7, 'rope'); m = m.rot('y', 78).move(0, 0, .19)
    for _ in range(26): u = q.random(); m = m + F.blob([('ell', (.22 + u * .45, q.normal(0, .05 + u * .10), .046 + .05 * (1 - u) * q.random()), (.026, .018, .017))], .004, .007, 'dates' if q.random() < .7 else 'cloth_saffron')
    return m
def driftwood(seed=6):
    """水に磨かれた流木。白く乾き、枝に絹の布が引っ掛かってはためく"""
    q = np.random.default_rng(seed); P = K.spline([(-1.25, .10, .05), (-.6, -.05, .16), (.1, .08, .20), (.75, -.06, .30), (1.25, .10, .62)], 44); v = np.linspace(0, 1, 44); m = K.tube(P, .105 * (1 - .62 * v) * (1 + .10 * np.sin(v * 31) + .06 * np.sin(v * 57 + 1)), 14, 'wood_pale')
    for i, d, L in ((14, (.1, -.5, .75), .62), (24, (.25, .55, .8), .78), (33, (.5, -.35, .75), .50)): d = np.array(d) / np.linalg.norm(d); p = P[i]; w = np.linspace(0, 1, 14); m = m + K.tube(np.stack([p + d * L * x + np.array([.05 * math.sin(x * 7), .05 * math.cos(x * 5) - .05, 0]) for x in w]), .036 * (1 - .8 * w), 8, 'wood_pale')
    n, k = 46, 11; t = np.linspace(0, 1, n); u = np.linspace(-1, 1, k); p = P[24] + np.array([.25, .55, .8]) / 1.0 * .55; g = np.stack([np.stack([p[0] - 1.35 * t, p[1] - .28 * t + .10 * np.sin(t * 8) * t, p[2] + .02 - .46 * t ** 1.5 + .06 * np.sin(t * 10 + 1) * t + x * (.05 + .15 * t) + .015 * np.sin(t * 20 + x * 3)], -1) for x in u], 1); return m + K.grid(g, mat='silk_gold') + K.grid(g + [0, .004, 0], flip=True, mat='silk_gold')
def cairn(seed=8): q = np.random.default_rng(seed); z = 0; m = K.Mesh(); [None for _ in ()]; hs = [.17, .14, .12, .10, .075, .055]; return sum((K.rock(h * 1.25, int(q.integers(999)), 3, .16, .58, ('rock_pale', 'rock', 'rock_red')[i % 3]).move(q.normal(0, .012), q.normal(0, .012), .02 + sum(hs[:i]) * 1.22) for i, h in enumerate(hs)), K.Mesh())
def reedboat(L=3.4):
    """葦を束ねた舟: 3本の太い束を縄で締め、両端が反り上がる"""
    m = K.Mesh(); t = np.linspace(-1, 1, 60)
    for off, zz, rr in ((0, .10, .20), (-.24, .20, .17), (.24, .20, .17)):
        for j in range(15): a = j * 2.4; q = rr * math.sqrt((j + .5) / 15); w = 1 - np.abs(t) ** 3 * .82; m = m + K.tube(np.stack([(off * (1 - np.abs(t) ** 2.5) + q * math.cos(a) * w), t * L / 2, zz + q * math.sin(a) * w + 1.0 * np.abs(t) ** 3.2], -1), .042 * (1 - .45 * np.abs(t) ** 3), 6, 'reed' if j % 3 else 'palm_dry')
    for y in np.linspace(-.78, .78, 9): zc = .15 + 1.0 * abs(y) ** 3.2; w = 1 - abs(y) ** 3 * .8; m = m + K.tube([((.44 * w) * math.cos(a), y * L / 2 + .012 * math.sin(a * 3), zc + .22 * w * math.sin(a)) for a in np.linspace(0, 12.57, 48)], .013, 5, 'rope')
    return m + K.tube([(.10, -1.1, .42), (.02, .2, .50), (-.12, 1.35, .56)], .020, 7, 'wood_pale') + K.lathe([(0, 0), (.13, 0), (.17, .14), (.15, .14), (.11, .02), (0, .02)], 24, 'rope').move(.05, -.5, .36)
def netrack():
    """岸に干した漁の網: 3本の杭に渡し、たるんで裾が砂に付く"""
    m = K.Mesh(); X = (-1.5, 0, 1.5)
    for x in X: m = m + K.tube([(x, 0, -.4), (x + .02, .01, .7), (x + .05, 0, 1.62)], .035, 9, 'wood_dark')
    top = lambda u: 1.50 - .16 * abs(math.sin(math.pi * (u + 1.5) / 1.5)); us = np.linspace(-1.5, 1.5, 41); m = m + K.tube([(u, 0, top(u)) for u in us], .012, 6, 'rope'); n = 15; f = lambda u, v: (u * (1 - .05 * v), .10 * math.sin(u * 2.3) * v + .16 * v * v, top(u) * (1 - v) + .03 * v)
    for i in range(-n, 41): p = [f(us[0] + (i + j) * .075, j / n) for j in range(n + 1) if 0 <= i + j <= 40]; m = m + (K.tube(p, .0045, 3, 'rope') if len(p) > 1 else K.Mesh())
    for i in range(0, 41 + n): p = [f(us[0] + (i - j) * .075, j / n) for j in range(n + 1) if 0 <= i - j <= 40]; m = m + (K.tube(p, .0045, 3, 'rope') if len(p) > 1 else K.Mesh())
    for u in np.linspace(-1.4, 1.4, 9): x, y, z = f(u, 1.); m = m + F.blob([('ell', (x, y, .035), (.035, .035, .030))], .004, .009, 'terracotta')
    return m
def waypost(seed):
    q = np.random.default_rng(seed); m = K.tube([(0, 0, -.3), (.01, .01, .5), (.03, -.01, 1.25)], .032, 9, 'wood_pale') + sum((K.rock(q.uniform(.07, .13), int(q.integers(99)), 2, mat='rock_pale').move(.13 * math.cos(a), .13 * math.sin(a), .03) for a in np.linspace(0, 5.4, 7)), K.Mesh())
    for i, c in enumerate(('cloth_rose', 'cloth_saffron', 'cloth_teal')):
        t = np.linspace(0, 1, 26); L = .55 - .07 * i; g = np.stack([np.stack([-t * L, .10 * np.sin(t * 7 + i * 2) * t + w * .2 * t, 1.16 - i * .10 - .20 * t ** 1.6 + .025 * np.sin(t * 9 + i) + w], -1) for w in np.linspace(-.035, .035, 5)], 1); m = m + K.grid(g, mat=c) + K.grid(g + [0, .003, 0], flip=True, mat=c) + K.tube([(.036 * math.cos(a), .036 * math.sin(a), 1.16 - i * .10 + .004 * a) for a in np.linspace(0, 12, 30)], .010, 5, c)
    return m
Z.proto('moonstone', moonstone(), type='prop'); Z.proto('rubble0', rubble(1)); Z.proto('rubble1', rubble(2, 14, 1.1)); Z.proto('jar', fallen_jar(), type='prop')
for i in range(3): Z.proto(f'rose{i}', desert_rose(50 + i)); Z.proto(f'way{i}', waypost(70 + i), type='prop')
def small(p, name, x, y, tag, r=1.6, **k): Z.put(p, x, y, **k); Z.block(x, y, .7); Z.mark('small', tag + name, x, y, r=r)
small('moonstone', '砂に埋もれた月の石', 7.6, -43.4, 'a/', yaw=14, sink=-.36); Z.put('rubble1', 7.7, -43.2, yaw=40, sink=.01); small('jar', '横倒しの青い水がめ', 12.7, -42.4, 'a/', yaw=205, sink=.0, r=1.2)
small('rose0', '砂漠のバラ', 4.2, -43.6, 'a/', yaw=10, sink=.03, r=.8, scale=1.25); Z.put('rose1', 4.62, -43.85, yaw=80, sink=.02); Z.put('rose2', 3.9, -44.0, yaw=200, sink=.02, scale=.8); small('rose1', '砂漠のバラ', -11.2, -42.0, 'b/', yaw=30, sink=.03, r=.8, scale=1.3); Z.put('rose2', -11.6, -42.3, yaw=120, sink=.02)
small('way0', '布を結んだ道しるべ1', -.6, -46.6, 'a/', yaw=35); small('way1', '布を結んだ道しるべ2', -9.5, -45.4, 'b/', yaw=25); small('way2', '布を結んだ道しるべ3', -3.0, -41.6, 'b/', yaw=15); Z.put('rubble0', 11.0, -41.2, yaw=10, sink=.01)
Z.proto('basket', basket(), type='prop'); Z.proto('driftwood', driftwood(), type='prop'); Z.proto('cairn', cairn(), type='prop'); Z.proto('reedboat', reedboat(), type='prop', coll='box'); Z.proto('netrack', netrack(), type='prop')
small('driftwood', '流木に引っ掛かった金の絹布', -13.6, -44.2, 'b/', yaw=28, sink=.03, scale=1.25, r=2.0); small('basket', '倒れた籠とこぼれたなつめやし', -9.2, -41.4, 'b/', yaw=200, sink=.03, r=1.1); small('cairn', '旅人の積み石', -10.8, -47.2, 'b/', yaw=40, scale=1.35, r=1.0); Z.put('cairn', -17.6, -41.4, yaw=140, scale=1.1); Z.put('cairn', -18.1, -41.0, yaw=60, scale=.75)
x, y = on_shore(-127, 1.3); Z.put('reedboat', x, y, yaw=-127 + 60, sink=.10, interact=dict(pos=(0, 0, .5), action='ride')); Z.block(x, y, 2.0); Z.mark('mid', 'b/岸に引き上げた葦の舟', x, y, r=3); x, y = on_shore(-117, 4.6); Z.put('netrack', x, y, yaw=-117 + 75); Z.block(x, y, 1.7); Z.mark('mid', 'b/干した網', x, y, r=2.6)
# --- 岸の草花 ---
for i in range(5): Z.proto(f'reed{i}', K.tuft(1.0 + .22 * i, i, 30 + 5 * i, .30, 'reed', .013, .42)); Z.proto(f'grass{i}', K.tuft(.30 + .06 * i, 20 + i, 26, .45, 'grass_dry' if i % 2 else 'leaf_silver', .006, .7))
def oldreed(seed):  # 折れた茎と、根もとに倒れた枯れ葉
    q = np.random.default_rng(seed); m = K.tuft(.42, seed, 34, 1.5, 'grass_dry', .011, .95)
    for _ in range(9): a = q.uniform(0, 6.28); h = q.uniform(.25, .75); L = q.uniform(.3, .7); b = np.array([math.cos(a), math.sin(a), 0]); p = q.normal(0, .14, 2); m = m + K.tube([(p[0], p[1], -.05), (p[0] + .03 * b[0], p[1] + .03 * b[1], h), (p[0] + .10 * b[0], p[1] + .10 * b[1], h + .02), (p[0] + L * b[0], p[1] + L * b[1], max(.02, h - L * q.uniform(.5, 1.2)))], .007, 5, 'reed' if q.random() < .4 else 'palm_dry')
    return m
for i in range(3): Z.proto(f'oldreed{i}', oldreed(80 + i))
for i, fl in enumerate(('flower_pink', 'flower_white', 'flower_violet', 'flower_pink')): Z.proto(f'bush{i}', K.shrub(.30 + .05 * i, 40 + i, 80, 'leaf_green' if i != 1 else 'leaf_silver', fl))
cl = [on_shore(d, 0) for d in (-160, -152, -141, -133, -124, -117, -101, -56, -47, -40, -31, -22, -12, -3, 6)]; cl = np.array(cl)
def dens(x, y): q = np.min([np.hypot(x - a, y - b) for a, b in cl], 0); return np.exp(-(q / 1.6) ** 2)
out = lambda x, y: ((x * x + y * y) > 32.5 ** 2) & (y < 12)
Z.scatter([f'reed{i}' for i in range(5)], 6000, (-46, -46, 46, 12), lambda x, y: dens(x, y) * out(x, y), (.7, 1.25), (0, 40), .2, .04, shore=(-.35, .9)); Z.scatter([f'oldreed{i}' for i in range(3)], 1600, (-46, -46, 46, 12), lambda x, y: dens(x, y) ** .7 * out(x, y), (.6, 1.3), (0, 30), .4, .02, shore=(-.25, .8)); Z.scatter([f'bush{i}' for i in range(4)], 2500, (-46, -48, 46, 12), lambda x, y: (dens(x, y) * .8 + .06) * out(x, y), (.6, 1.3), (0, 30), .5, .03, shore=(1.0, 3.6), mind=.5); Z.scatter([f'grass{i}' for i in range(5)], 5000, (-46, -62, 46, 12), lambda x, y: (dens(x, y) + .05 * np.exp(-TR.shore(x, y) / 7)) * out(x, y), (.6, 1.4), (0, 28), .6, .02, shore=(.8, 14))
Z.mark('mid', 'b/葦の岸', *cl[2], r=4); Z.mark('mid', 'a/花の岸', *cl[8], r=4)
# --- 小石・貝・椰子の葉の落ち葉 ---
for i in range(6): Z.proto(f'peb{i}', K.rock(1., 60 + i, 2, .25, .62, ['rock_pale', 'rock', 'rock_red'][i % 3]))
def shell(n=46): t = np.linspace(0, 1, n); a = t * 6.283 * 3.1; R = .5 * np.exp(-2.6 * (1 - t)); c = np.stack([R * np.cos(a), R * np.sin(a), .85 * (1 - t) ** 1.3], -1); w = .30 * np.exp(-2.6 * (1 - t)) + .012; th = np.linspace(0, 2 * np.pi, 13)[:-1]; g = np.stack([np.stack([c[i, 0] + w[i] * np.cos(th) * math.cos(a[i]), c[i, 1] + w[i] * np.cos(th) * math.sin(a[i]), c[i, 2] + w[i] * np.sin(th) + w[i] * .1 * math.sin(i * 1.3)], -1) for i in range(n)]); return K.grid(g, wrapv=True, mat='ceramic_cream')
Z.proto('shell', shell()); Z.scatter([f'peb{i}' for i in range(6)], 26000, (-46, -60, 46, 12), lambda x, y: (np.exp(-(TR.shore(x, y) - 1.0) ** 2 / 1.2) + .10 * dens(x, y) + .015) * out(x, y), (.010, .060), (0, 40), .5, .35, shore=(-.6, 14)); Z.scatter(['shell'], 1600, (-46, -50, 46, 12), lambda x, y: np.exp(-(TR.shore(x, y) - 1.6) ** 2 / .8) * out(x, y), (.022, .055), (0, 30), .9, .4, shore=(.2, 5)); Z.mark('small', 'a/打ち寄せた貝', *on_shore(-60, 1.5), r=1.2)
def frond(seed): q = np.random.default_rng(seed); P = [(0, 0, .03), (.5, .06, .10), (1.1, .1, .09), (1.7, .02, .02)]; m = K.tube(P, .014, 6, 'palm_dry'); t = np.linspace(.12, 1, 40); c = K.spline(P, 60); return m + sum((K.tube([tuple(c[int(a * 59)]), tuple(c[int(a * 59)] + np.array([.16, s * .20 * (1.1 - a * .7), .03 + q.uniform(-.03, .03)])), tuple(c[int(a * 59)] + np.array([.30, s * .34 * (1.1 - a * .7), .005]))], .006, 4, 'palm_dry', squash=.35) for a in t for s in (-1, 1)), K.Mesh())
Z.proto('frond', frond(1)); Z.scatter(['frond'], 160, (-46, -50, 46, 0), lambda x, y: np.exp(-np.minimum(np.hypot(x - 24, y + 30), np.hypot(x + 28, y + 27)) / 7) * out(x, y), (.6, 1.1), (0, 25), 1., .0, shore=(2, 12)); Z.mark('trace', 'a/落ちた椰子の葉', *on_shore(-41, 5), r=3)
# --- フェネックの子（姫のあとを追う）---
def fennec(res=.006):
    b = [('ell', (0, 0, .175), (.050, .105, .052)), ('ell', (0, -.075, .185), (.044, .055, .052)), ('cap', (0, -.10, .20), (0, -.150, .255), .036, .032), ('ell', (0, -.178, .278), (.046, .050, .043)), ('cap', (0, -.205, .268), (0, -.250, .256), .022, .010)]
    for sx, sy, o in ((-1, -.075, .035), (1, -.075, -.02), (-1, .080, -.03), (1, .080, .030)): b += [('cap', (sx * .028, sy, .16), (sx * .030, sy - o * .5 + (.012 if sy > 0 else 0), .085), .026 if sy > 0 else .020, .012), ('cap', (sx * .030, sy - o * .5 + (.012 if sy > 0 else 0), .085), (sx * .030, sy - o, .014), .012, .0095), ('ell', (sx * .030, sy - o - .008, .010), (.012, .018, .010))]
    b += [('cap', (0, .095, .185), (0, .175, .165), .020, .032), ('cap', (0, .175, .165), (.02, .265, .200), .034, .020)]; m = F.blob(b, .022, res, 'camel', pad=.04)
    for s in (-1, 1):
        P = [(s * .024, -.168, .305), (s * .052, -.158, .352), (s * .078, -.150, .410)]; m = m + F.blob([('ell', (s * .050, -.158, .352), (.026, .011, .055)), ('cap', P[0], P[1], .022, .024), ('cap', P[1], P[2], .022, .004)], .012, res, 'camel', lambda G, d, s=s: np.maximum(d, -(np.linalg.norm((G - np.array([s * .052, -.172, .355])) / [.016, .012, .042], axis=-1) - 1) * .012), .03) + F.blob([('ell', (s * .052, -.161, .352), (.013, .004, .036))], .004, res * .7, 'plaster_rose', pad=.02)
        m = m + F.blob([('ell', (s * .024, -.216, .287), (.0088, .0070, .0095))], .002, .0025, 'hair_dark', pad=.01)
    return m + F.blob([('ell', (0, -.258, .258), (.0085, .0065, .0070))], .002, .0025, 'hair_dark', pad=.01) + F.blob([('ell', (.022, .272, .203), (.020, .026, .020))], .01, res, 'wood_dark', pad=.02)
Z.proto('fennec', fennec(), type='character'); a = math.radians(PRINCESS['yaw']); fx, fy = PX - 1.05, PY - .62; Z.put('fennec', fx, fy, yaw=180 - PRINCESS['yaw'] - 6, sink=.004, interact=dict(pos=(0, 0, .3), action='pet')); Z.mark('story', 'b/姫を追うフェネック', fx, fy, r=1.6); Z.mark('trace', 'b/姫の足跡', -7, -43.5, r=4); Z.mark('trace', 'b/フェネックの足跡', -5.4, -46, r=2); Z.mark('trace', 'a/湿りと塩の境目', *on_shore(-80, 2.5), r=2.5); Z.mark('landmark', 'b/姫', PX, PY, z=1.0, r=3)
Z.save()

"""岩山の部品: 彫り門・座るらくだの巨像・崖の家・岩窟の窓・頂の砦"""
import math, numpy as np, core.kit as K, core.folk as F
from core.kit import join, box, cyl, tube, lathe, extrude, rock, wall, pane, frame, arch_outline
from zones.z6_fareast.common import *
RK = 'rock_pale'
def win(w, h, kind='arch', glass='glass_warm', dep=.55, mat='wood', cell=.55, fr=RK, b=.22):
    """奥まった大窓（桟つき）。外面 y=0"""
    return pane(w * .99, h * .99, kind, .06, glass).move(0, dep, 0) + K.lattice(w, h, cell, .07, .09, 'grid', mat, kind).move(0, dep - .14, 0) + frame(w, h, kind, b, .34, fr).move(0, -.08, 0) + box(w + b * 2.6, .55, .20, .04, fr).move(0, -.16, -.20)
def gate(seed=5):
    """岩を彫った大門（幅 約90m・高さ 約84m）。正面 -y、正面の壁の面が y=0。z=0 は前庭の床"""
    r = np.random.default_rng(seed); o = []; W, H = 84., 33.; hw = 10.
    nx = [-36.2, -27.6, -18.8, 18.8, 27.6, 36.2]; nw = 4.2; op = [dict(x=0, z=0, w=14., h=25.5, kind='keel', n=16)] + [dict(x=x, z=5.2, w=nw, h=9.2, kind='pointed') for x in nx] + [dict(x=x, z=19.4, w=2.8, h=5., kind='arch') for x in nx]
    o.append(wall(W, H, 2.6, op, RK).move(0, 1.3, 0)); D = 62.; bw = W / 2 - hw; HD = 16.
    for s in (-1, 1): o.append(box(bw, D, H, mat=RK).move(s * (hw + bw / 2), D / 2 + 2.5, 0))
    o += [box(2 * hw, D, H - 27.5, mat=RK).move(0, D / 2 + 2.5, 27.5), box(2 * hw, .6, 27.6, mat='adobe_dark').move(0, HD, 0), box(2 * hw, HD, .5, mat='carpet').move(0, HD / 2, -.1)]  # 広間
    for x in nx:
        o += [win(nw, 9.2, 'pointed', 'glass_warm', 1.3, cell=1.0, b=.4).move(x, 0, 5.2), win(2.8, 5., 'arch', 'glass_warm', 1.0, cell=.8, b=.35).move(x, 0, 19.4), box(6.4, 1.6, 1.2, .1, RK).move(x, -.7, 3.4)]
    o += [frame(14, 25.5, 'keel', 1.3, 1.6, RK, 16).move(0, -.4, 0), frame(14, 25.5, 'keel', .6, .5, 'gold', 16).move(0, -1.1, 0), frame(14 - 1.2, 24.6, 'keel', .8, 1.2, 'adobe_dark', 16).move(0, 3.2, 0)]  # 三重の縁
    o += [win(8.5, 17, 'keel', 'glass_warm', -.05, cell=1.1, b=.8, fr='gold').move(0, HD - .1, 1.), box(2 * hw - .4, .5, 1.0, .1, 'gold').move(0, HD - .3, 20.5)] + [K.pane(2.4, 6.5, 'arch', .06, 'glass_rose').move(s * 6.6, HD - .2, 4.) + frame(2.4, 6.5, 'arch', .4, .4, 'gold').move(s * 6.6, HD - .3, 4.) for s in (-1, 1)] + [K.column(27., 1.0, 'plaster_rose', 14).move(s * 7.4, y, 0) for s in (-1, 1) for y in (4.8, 8.8, 12.8)] + [K.lantern(3.6, 'gold').move(x, y, z) for x, y, z in ((0, 6, 17), (-3.6, 10, 14.5), (3.6, 10, 14.5))] + [cyl(.06, 30 - z, 5, mat='iron', z=z).move(x, y, 0) for x, y, z in ((0, 6, 20.6), (-3.6, 10, 18.1), (3.6, 10, 18.1))]
    cx = [-40.4, -32., -23.2, -13.2, 13.2, 23.2, 32., 40.4]  # 列柱（右から2本目は折れている）
    for k, x in enumerate(cx):
        o.append(box(5., 5., 3.2, .25, RK).move(x, -4.2, 0)); 
        if k == 6: o += [lathe([(1e-3, 3.2), (2.7, 3.2), (2.7, 4.0), (2.0, 4.6), (1.72, 5.4), (1.68, 9.), (1.66, 12.), (1.2, 12.05), (.6, 12.1), (1e-3, 12.1)], 28, RK, ribs=10, rib=.07).warp(lambda P: np.c_[P[:, :2], P[:, 2] + np.where(P[:, 2] > 11.5, .95 * P[:, 0] + .5 * np.sin(P[:, 1] * 3.1 + P[:, 0] * 2), 0)]).move(x, -4.2, 0), lathe([(1e-3, 24.6), (.9, 24.9), (1.6, 25.6), (1.7, 26.2), (2.6, 27.8), (2.6, 29.4), (1e-3, 29.4)], 14, RK).move(x, -4.2, 0)]; continue
        q = K.column(26.2, 1.72, RK, 16); q = join([lathe([(1e-3, 0), (2.7, 0), (2.7, .8), (2.0, 1.4), (1.72, 2.2)] + [(1.72 - .2 * t, 2.2 + 19.2 * t) for t in np.linspace(.1, 1, 6)] + [(1.95, 21.8), (1.6, 22.2), (2.5, 24.4), (2.9, 25.2), (2.9, 26.2), (1e-3, 26.2)], 20, RK, ribs=10, rib=.07), lathe([(1.70, 14.0), (1.9, 14.2), (1.9, 15.0), (1.68, 15.2)], 18, 'gold')]); o.append(q.move(x, -4.2, 3.2))
    for a, b, z, h, d in ((-45, 45, 29.4, 1.6, 8.6), (-46, 46, 31., 2.2, 9.6), (-47.2, 47.2, 33.2, 1.0, 11.2), (-48, 48, 34.2, .8, 12.4)): o.append(box(b - a, d, h, .18, RK).move(0, -d / 2 + 3.2 + 1.2, z))
    o += [box(1.0, 1.4, 1.1, mat=RK).move(x, -6.7, 32.1) for x in np.arange(-45, 45.1, 2.5)]  # 歯飾り
    o += [tile.move(x, -5.12, 31.4) for x in np.arange(-41.25, 42, 7.5) for tile in (box(4.6, .3, 1.4, .05, 'tile_turq'),)]
    T = 35.  # --- 中央の破風と三日月 ---
    tri = np.array([[-24, 0], [24, 0], [13, 6.4], [4.6, 13.2], [0, 18.6], [-4.6, 13.2], [-13, 6.4]]); o += [extrude(tri, 5.4, (), RK).rot('x', 90).move(0, .6, T)]
    for s in (-1, 1): p = np.array([[24.8, 0], [13.4, 6.9], [4.9, 13.9], [0, 19.8]]) * [s, 1]; o.append(tube(np.stack([K.spline(p, 14)[:, 0], np.full(14, -5.0), K.spline(p, 14)[:, 1] + T], -1), 1.05, 6, RK))
    a = np.linspace(-2.35, 2.35, 30); o += [tube(np.stack([4.3 * np.sin(a), np.full(30, -5.4), T + 8. - 4.3 * np.cos(a)], -1), 1.05 * np.cos(a / 2.5 * 1.45) ** .7 + .06, 8, 'gold'), K.dome(1.1, 'hemi', n=12, rings=6, mat='star_glow').scale(1, .5, 1).move(0, -5.2, T + 8.6), lathe([(6.2, 0), (6.7, .3), (6.7, .9), (6.2, 1.1)], 32, RK).rot('x', 90).move(0, -4.4, T + 7.9)]
    W2, H2, y2 = 66., 21., 13.  # --- 上の層 ---
    ux = [-27.6, -20.4, 20.4, 27.6]; o.append(wall(W2, H2, 2., [dict(x=x, z=3., w=3.8, h=9.5, kind='pointed') for x in ux], RK).move(0, y2 + 1, T)); o.append(box(W2, 52, H2, mat=RK).move(0, y2 + 28.4, T)); o += [win(3.8, 9.5, 'pointed', 'glass_rose', 1.0, cell=1.0, b=.4).move(x, y2, T + 3.) for x in ux]
    o += [lathe([(1e-3, 0), (1.9, 0), (1.9, .7), (1.35, 1.4), (1.2, 14.2), (1.9, 15.6), (2.0, 16.6), (1e-3, 16.6)], 14, RK).move(x, y2 - 2.6, T) for x in (-31.4, -24., -16.6, 16.6, 24., 31.4)]
    for s in (-1, 1): o += [box(20, 7, 2.0, .15, RK).move(s * 24, y2 - 1.6, T + 16.6), extrude(np.array([[-10.6, 0], [10.6, 0], [10.6, 1.2], [-9.2, 8.2], [-10.6, 8.2]]) * [s, 1], 6., (), RK).rot('x', 90).move(s * 24, y2 + 2.6, T + 18.6)]
    o += [lathe([(1e-3, 0), (9.6, 0), (9.6, 1.2), (8.2, 1.5), (8.2, 15.5), (9.4, 16.2), (10.6, 17.2), (10.6, 18.4), (9.0, 19.0), (1e-3, 19.)], 28, RK).move(0, y2 + 3, T + 5.5)] + [K.column(14.2, .72, RK, 10).move(9.7 * math.sin(a), y2 + 3 - 9.7 * math.cos(a), T + 7.2) for a in np.arange(-3, 4) * .42 + .21 * 0] + [win(3.0, 9.4, 'arch', 'glass_warm', -.05, cell=.8, b=.35).move(0, -8.35, 0).rot('z', math.degrees(q)).move(0, y2 + 3, T + 8.6) for q in (-.84, -.0, .84)]
    o.append(K.dome(9.2, 'pointed', 1.0, 32, 'copper', ribs=16, rib=.07, rings=16).move(0, y2 + 3, T + 24.4)); o.append(K.moon_finial(8., 'gold').move(0, y2 + 3, T + 24.4 + 9.2 * 1.54))
    for s in (-1, 1):  # --- 冠の段々と脇の塔 ---
        for k in range(4): o.append(box(4.2, 9, 3.2 + 3. * k, .15, RK).move(s * (14.8 + 4.2 * k + 1.8), y2 + 8, T + H2))
        x = s * 46.5; o += [box(11, 26, 44, .4, RK, taper=1.0).move(x, 11, -4), box(9.8, 11, 1.4, .2, RK).move(x, 3.6, 40), K.crenel(9.4, 2.6, 1.6, .7, 1.0, 'step', RK).move(x, -1.2, 41.4), K.crenel(10, 2.6, 1.6, .7, 1.0, 'step', RK).rot('z', 90).move(x + s * 4.5, 3.6, 41.4)] + [win(3., 6.2, 'pointed', 'glass_warm', -.02, cell=.9, b=.4).move(x, -2.0 + z * .024, z) for z in (8., 19., 30.)] + [win(2.6, 5., 'pointed', 'glass_warm', -.02, cell=.9, b=.35).rot('z', s * 90).move(x + s * (5.45 - z * .023), y, z) for z in (12., 26.) for y in (4., 13.)]
    cs = ['cloth_red', 'cloth_teal', 'cloth_saffron', 'cloth_teal', 'cloth_red']
    for k, x in enumerate((-27.6, -18.8, 18.8, 27.6)): o.append(decim(K.cloth('curtain', 3.6, 2.2, 14., cs[k], .06, k % 3), .35).move(x, -6.6, 29.6))  # 柱の間の大垂れ幕
    o += [brazier(4.4, 1.0).scale(1.5).move(s * x, -9.5, 0) for s in (-1, 1) for x in (9.5, 27.6, 43.)]
    m = join(o); f = m.P[:, 0] ** 2 >= 0; m.P = m.P + (np.stack([K._noise(m.P, .11, 3), K._noise(m.P, .11, 4), 0 * m.P[:, 0]], -1) * .22).astype(np.float32); m.T = m.T + (.22 * K._noise(m.P * [1, 1, 2.2], .06, 8)).astype(np.float32); return m
def forecourt(W=112., D=38., H=27., B=16.):
    """前庭の台。床が z=0、手前の縁が y=-D。左右へ降りる対の大階段つき（下の基礎は B m 延ばす）"""
    o = [box(W, D + 30, H + B, mat='rock', z=-H - B).move(0, -D / 2 + 15, 0), box(W + 2.4, D + 1.6, 1.0, .2, RK, z=-.95).move(0, -D / 2 - .2, 0)]; n = int(H / .45); run = .72; L = n * run
    o += [box((W - 24) / 2, 1.2, 1.5, .15, RK).move(s * (W / 4 + 6.), -D + .8, 0) for s in (-1, 1)] + [win(4.6, 7.6, 'pointed', 'glass_warm' if (k + 1) % 3 else 'shade', -.02, cell=1.1, b=.6).move(x, -D - .05, -8.9 - (0 if abs(x) < 44 else 6.5)) for k, x in enumerate((-50., -41, 41, 50.))] + [box(2.6, 2.2, H + B, .2, 'rock', z=-H - B).move(x, -D - .6, 0) for x in (-55, -45.6, -36.5, 36.5, 45.6, 55)]
    o += [box(19., 7., H + B, .1, 'rock', z=-H - B).move(0, -D - 3.4, 0), box(20., 7.4, .9, .15, RK, z=-.93).move(0, -D - 3.6, 0), win(8., 15., 'keel', 'glass_warm', -.02, cell=1.2, b=1.0).move(0, -D - 6.95, -H + 2.), box(12., 3, 2.4, .1, RK, z=-H - .4).move(0, -D - 8., 0)] + [box(1.2, 1., 1.5, .15, RK).move(x, -D - 7.0, 0) for x in np.linspace(-9.2, 9.2, 8)] + [box(18.8, 1.2, .5, .1, RK, z=1.4).move(0, -D - 7.0, 0)]
    for s in (-1, 1): o += [K.stairs(6.2, run, H / n, n, RK, B).rot('z', s * 90).move(s * (9.4 + L), -D - 3.4, -H), extrude(np.array([[0, -B], [0, 1.3], [L, H + 1.3], [L, -B]]), .9, (), RK).rot('x', 90).rot('z', 90).move(-.45, 0, 0).rot('z', s * 90).move(s * (9.4 + L), -D - 6.6, -H)] + [brazier(3.2, 1.3).move(s * (9.4 + L * t), -D - 6.6, -H * t + .7) for t in (.0, .33, .66, 1.)]
    for s in (-1, 1):  # 階段の袖壁に、下るほど低くなるめくらアーチ
        for k, u in enumerate((4.6, 11.2, 17.8, 24.4, 31.)): h = H * (1 - (u + 2.1) / L) - 2.4; o.append(win(4.0, h, 'arch', ['adobe_dark', 'glass_warm', 'adobe_dark', 'glass_rose', 'adobe_dark'][k], -.02, cell=1.3 if k % 2 else 4.1, b=.5).move(s * (9.4 + u), -D - 7.08, -H + 1.6))
    return join(o)
def camel_statue(s=7.5):
    a = np.linspace(0, 2 * np.pi, 25); c = np.stack([1.95 * np.cos(a), -1.40 * s + 1.75 * np.sin(a), .92 * s + 1.1 * np.sin(a)], -1); g = [K.dome(.42, 'hemi', n=8, rings=5, mat=m).move(*p) for p, m in zip(c[:-1], ['flower_pink', 'cloth_saffron', 'flower_white', 'flower_violet'] * 6)]
    q = F.camel('sit', 5, load=True, mat=RK, blanket='rock', res=.07); q.names = [RK if n.startswith('cloth') or n == 'rope' else 'gold' if n == 'rock' else n for n in q.names]  # 金の鞍掛けと石の荷袋で、らくだと分かる形にする
    return jitter(q.scale(s), .10, .5, 3) + box(11., 25, 3.6, .4, RK, z=-3.).move(0, -1.5, 0) + tube(c, .32, 7, 'leaf_green') + join(g)
def walk_mod(L=4.2, lamp=False, stair=0, rail=True):
    """崖の桟道の一間。+x へ進み、岩は +y。stair=±1 で一間に 2.4m 上がる/下がる"""
    o = []; rise = 2.45 * stair; z = lambda x: rise * (x / L + .5); 
    if stair:
        n = 8; o += [box(L / n * 1.15, 2.7, .10, mat='wood_pale' if k % 3 else 'wood').move((k + .5) * L / n - L / 2, .1, rise * (k + (1 if stair > 0 else 0)) / n - .1).tint(.12 * ((k * 7) % 5 - 2)) for k in range(n)] + [bar([-L / 2, y, z(-L / 2) - .22], [L / 2, y, z(L / 2) - .22], .14, .34, 'wood_dark') for y in (-1.2, 1.4)]
    else: o += [box(L / 7 * .95, 2.9, .12, mat='wood_pale' if k % 3 else 'wood').move((k + .5) * L / 7 - L / 2, .15, -.12).tint(.12 * ((k * 5) % 7 - 3)) for k in range(7)] + [bar([-L / 2 - .1, y, -.24], [L / 2 + .1, y, -.24], .20, .24, 'wood_dark') for y in (-1.1, 1.3)]
    if rail: o += [bar([x, -1.2, z(x) - .3], [x, -1.25, z(x) + 1.15], .12, mat='wood') for x in (-L / 2 + .1, 0.)] + [bar([-L / 2, -1.25, z(-L / 2) + h], [L / 2, -1.25, z(L / 2) + h], .09, mat='wood_pale') for h in (.62, 1.12)]
    o += [bar([0, -1.1, z(0) - .4], [0, 3.6, z(0) - 3.6], .24, mat='wood_dark'), bar([0, -1.3, z(0) - .36], [0, 4., z(0) - .36], .22, mat='wood_dark')]
    if lamp: o += [bar([0, -1.25, 1.0], [0, -1.25, 3.4], .13, mat='wood_dark'), bar([0, -1.3, 3.3], [.0, -2.1, 3.4], .10, mat='wood_dark'), K.lantern(1.5, 'gold').move(0, -2.0, 1.75)]
    return join(o)
def ropebridge(a, b, w=2.2):
    """谷をまたぐつり橋（局所座標の a→b）"""
    a, b = np.asarray(a, float), np.asarray(b, float); L = np.linalg.norm(b - a); n = int(L / .62); t = np.linspace(0, 1, n + 1); sag = L * .075; c = a + (b - a) * t[:, None]; c[:, 2] -= sag * 4 * t * (1 - t); d = (b - a)[:2] / np.linalg.norm((b - a)[:2]); s = np.array([-d[1], d[0], 0]); o = []
    for i in range(n): m = (c[i] + c[i + 1]) / 2; e = (c[i + 1] - c[i]) * .42; o.append(slab(np.array([[m - e - s * w / 2, m - e + s * w / 2], [m + e - s * w / 2, m + e + s * w / 2]]), .10, 'wood_pale' if i % 4 else 'wood', .13 * ((i * 7) % 5 - 2)))
    for q in (-1, 1):
        lo = c + s * q * w * .48; up = lo + [0, 0, 1.] * np.ones((n + 1, 1)) * (1.25 + 1.6 * (2 * t[:, None] - 1) ** 4); o += [tube(lo[::3], .09, 5, 'rope'), tube(up[::3], .10, 5, 'rope')] + [tube([lo[i], up[i]], .045, 3, 'rope') for i in range(0, n + 1, 3)] + [bar(p + s * q * w * .62 - [0, 0, .75], p + s * q * w * .62 + [0, 0, 3.6], .42, mat='wood_dark') for p in (a, b)]
    return join(o + [bar(p - s * w * .8 + [0, 0, 3.4], p + s * w * .8 + [0, 0, 3.4], .34, mat='wood_dark') for p in (a, b)] + [K.lantern(1.5, 'gold').move(*(p + [0, 0, 1.75])) for p in (a, b)])
def crane(top, bot):
    """頂から村へ荷を下ろす腕木と籠"""
    top, bot = np.asarray(top, float), np.asarray(bot, float); d = (bot - top) * [1, 1, 0]; d /= np.linalg.norm(d); e = top + d * 7. + [0, 0, 5.5]; s = np.array([-d[1], d[0], 0]); k = np.array([e[0], e[1], top[2] * .45 + bot[2] * .55]); o = [bar(top - d * 5 + s * q * 1.8 - [0, 0, 1.5], top + [0, 0, 5.] , .42, mat='wood_dark') for q in (-1, 1)] + [bar(top - d * 6. + [0, 0, 4.4], e, .55, mat='wood'), bar(top + d * 1. - [0, 0, 1.5], top + [0, 0, 5], .42, mat='wood_dark'), cyl(.9, .5, 14, mat='wood_dark').rot('x', 90).move(*(e - [0, 0, .3])), tube([e, k + [0, 0, 2.6]], .10, 5, 'rope'), tube([e + s * .8, [e[0] + s[0] * .8, e[1] + s[1] * .8, bot[2] + 2]], .07, 4, 'rope')]
    o += [basket(1.7, 1, 'dates').move(*k)] + [tube([k + [1.6 * math.cos(a), 1.6 * math.sin(a), 1.6], k + [0, 0, 2.7]], .06, 4, 'rope') for a in np.arange(4) * 1.571]; return join(o)
CORB = np.array([[.2, -.5], [.2, -1.7], [2.2, -4.2], [2.2, -5.6], [4.4, -8.4], [4.4, -9.8], [7.5, -13.6], [7.5, -19.]])
corb = lambda h: np.interp(h, -CORB[:, 1], CORB[:, 0])  # 床から h m 下の持ち送りの前面
def cliffhouse(seed, big=False):
    """崖に張りつく家（正面 -y の壁が y=0、奥は岩へ埋まる。床下は下ほど奥へ引っこむ石の持ち送り CORB で岩にかかる）。戻り値の3つ目は階ごとの (床の高さ, 壁の y, 幅)"""
    r = np.random.default_rng(seed); o = []; w = r.uniform(9, 14.5) * (1.25 if big else 1); mats = ['adobe', 'adobe_pale', 'plaster_rose', 'plaster', 'plaster_saffron', 'adobe', 'plaster_sky', 'plaster_lilac']; w0 = w; mt = mats[seed % 8]; nf = int(r.integers(2, 4)) + big; z = 0.; y0 = 0.; W = w; parts = []; D = 15.
    prof = lambda P, wx, m: extrude(np.asarray(P, float), wx, (), m).warp(lambda Q: np.c_[Q[:, 2] - wx / 2, Q[:, 0], Q[:, 1]]); fl = []
    o += [prof(np.r_[CORB, [[D, -19.], [D, -.5]]], w + .4, 'rock'), box(w + .9, D, .5, .1, RK, z=-.55).move(0, D / 2 - .1, 0), box(w + .9, D - 2.4, .5, .1, RK, z=-5.3).move(0, D / 2 + .9, 0), box(w + .9, D - 4.6, .5, .1, RK, z=-9.5).move(0, D / 2 + 2., 0)]
    o += [jitter(prof([[-2.55, -.32], [-2.55, -.75], [-2.0, -1.1], [-.9, -1.9], [.1, -3.3], [.9, -4.6], [1.1, -5.6], [2.1, -7.0], [3.2, -8.6], [3.3, -9.9], [4.9, -9.9], [4.9, -.32]], .85, RK if k % 2 else 'rock'), .05, .8, seed + k).tint(-.06).move(x, 0, 0) for k, x in enumerate(np.linspace(-w / 2 + .7, w / 2 - .7, max(3, int(w / 3.2))))]  # 石の持ち送り
    for f in range(nf):
        h = r.uniform(3.5, 4.3); fl.append((z, y0, W)); n = max(2, int(W / 3.1)); xs = (np.arange(n) - (n - 1) / 2) * W / n; ops = []; add = []; dr = int(r.integers(n)) if f == 0 or r.random() < .6 else -1
        for i, x in enumerate(xs):
            if i == dr: ops.append(dict(x=x, z=0, w=1.35, h=2.55, kind='arch')); add += [K.door(1.35, 2.55, 'arch', r.choice(['cloth_teal', 'wood_dark', 'wood']), False, r.choice([0, 0, 30])).move(x, .38, 0), frame(1.35, 2.55, 'arch', .24, .3, 'plaster').move(x, -.05, 0)]; parts.append(dict(name=f'door{f}', type='door', pos=(x, y0 + .3, z + 1.27), size=(1.35, 2.55, .12), movable=dict(kind='door', axis_pos=(x - .67, y0 + .35, z), axis_dir=(0, 0, 1), angle_deg=95), interact=dict(pos=(x, y0 - .8, z + 1.1), action='open')))
            elif r.random() < .86: ww, wh = r.uniform(1.05, 1.5), r.uniform(1.6, 2.2); kd = r.choice(['arch', 'arch', 'pointed', 'rect']); g = r.choice(['glass_warm', 'glass_warm', 'glass_warm', 'glass_rose', 'shade']); ops.append(dict(x=x, z=1.0, w=ww, h=wh, kind=kd)); add.append(win(ww, wh, kd, g, .34, cell=.42, fr='plaster' if mt != 'plaster' else 'plaster_rose', b=.16).move(x, 0, 1.0)); parts.append(dict(name=f'win{f}_{i}', type='window', pos=(x, y0 + .1, z + 1 + wh / 2), size=(ww, wh, .3), interact=dict(pos=(x, y0 - .8, z + 1.2), action='light')))
        o += [join([wall(W, h, .5, ops, mt).move(0, .25, 0)] + [box(.5, D, h, mat=mt).move(s * (W / 2 - .25), D / 2 + .4, 0) for s in (-1, 1)] + [box(W - .1, D - .1, .35, mat=mt).move(0, D / 2 + .3, h - .42), box(W + .5, .6, .26, .06, 'plaster' if mt != 'plaster' else 'adobe').move(0, -.05, h - .12), box(W - 1, .3, h - .6, mat='shade').move(0, 3.4, 0)] + add).move(0, y0, z)]
        o += [cyl(.11, 1.2, 6, mat='wood').rot('x', 90).move(x, y0 + .3, z + h - .75) for x in np.linspace(-W / 2 + .8, W / 2 - .8, max(3, int(W / 1.7)))]
        for s in (-1, 1):
            if r.random() < .6: o.append(win(1.1, 1.7, 'arch', 'glass_warm', -.02, cell=.4, fr='plaster', b=.15).rot('z', s * 90).move(s * (W / 2 + .02), y0 + 1.25, z + 1.0))
        if f > 0 and r.random() < .75:  # 木の露台
            bw = W * r.uniform(.45, .85); bx = r.uniform(-1, 1) * (W - bw) / 2; o += [slab(np.array([[[bx - bw / 2, y0 - 1.7, z + .02], [bx - bw / 2, y0, z + .02]], [[bx + bw / 2, y0 - 1.7, z + .02], [bx + bw / 2, y0, z + .02]]]), .12, 'wood')] + [bar([x, y0 - 1.65, z], [x, y0 - 1.65, z + 1.05], .08, mat='wood') for x in np.linspace(bx - bw / 2 + .05, bx + bw / 2 - .05, max(3, int(bw / .8)))] + [bar([bx - bw / 2, y0 - 1.65, z + 1.05], [bx + bw / 2, y0 - 1.65, z + 1.05], .11, mat='wood_pale')] + [bar([x, y0 + .1, z - 1.4], [x, y0 - 1.6, z - .05], .13, mat='wood_dark') for x in np.linspace(bx - bw / 2 + .4, bx + bw / 2 - .4, 3)]
            if r.random() < .6: o.append(decim(K.cloth('curtain', 1.6, 1., 2.1, r.choice(['cloth_red', 'cloth_teal', 'cloth_saffron', 'cloth_rose'])), .16).move(bx, y0 - 1.75, z + 1.08))
        z += h; dy = r.uniform(1.0, 2.6); y0 += dy; W2 = W * r.uniform(.68, .95)
        if f < nf - 1: o += [pots(3, seed + f).scale(1.2).move(-W2 / 2 - .2 if W - W2 > 1.5 else W / 2 - 1.2, y0 - dy * .55, z)]
        W = W2
    y0 -= dy; W = W / .8; o += [box(w * .7, .4, .7, .05, mt).move(0, y0 + .2, z)] + ([K.dome(min(W, 9) * .30, r.choice(['pointed', 'hemi']), .9, 18, r.choice(['plaster_rose', 'tile_turq', 'plaster', 'copper']), rings=9, finial='gold').move(r.uniform(-1, 1), y0 + 4.2, z - .1)] if seed % 3 != 2 else [K.badgir(2.2, 4.2, mt).move(1., y0 + 4, z)])
    q = w0 / 2 + .45; o += [box(w0 / 9 * .95, 2.9, .12, mat='wood_pale' if k % 3 else 'wood').move((k + .5) * 2 * q / 9 - q, -1.42, -.11).tint(.12 * ((k * 5) % 7 - 3)) for k in range(9)] + [bar([-q, y, -.23], [q, y, -.23], .2, .22, 'wood_dark') for y in (-2.6, -.6)] + [bar([x, -2.72, -.3], [x, -2.72, .92], .12, mat='wood') for x in np.linspace(-q + .1, q - .1, 6)] + [bar([-q, -2.72, .9], [q, -2.72, .9], .08, mat='wood_pale')]  # 戸口の前の縁側（両脇は桟道へ開く）
    o += [ladder([w * .36, .35, 0 + .0], [w * .36 + .3, 1.6, 7.6], .6, .4)] if nf > 1 else []; o.append(decim(K.cloth('awning', 3.2, 2.4, 1., r.choice(['cloth_stripe', 'cloth_red', 'cloth_saffron', 'cloth_stripe_teal'])), .16).move(r.uniform(-.25, .25) * w, -.05, 3.1)); fl.append((z, y0 + 2.6, 5.6)); return join(o), parts, fl
def caves(seed, n=4):
    """岩に彫った窓の列。まわりは岩肌のまま: ごつごつした岩の額と、彫り込んだ面・細い柱・軒"""
    r = np.random.default_rng(seed); w = n * 4.6 + 2; k = r.choice(['arch', 'pointed', 'keel']); xs = (np.arange(n) - (n - 1) / 2) * 4.6; hs = r.uniform(4.2, 6.0, n); o = [wall(w, 8.4, 1.4, [dict(x=x, z=1.6, w=2.6, h=h, kind=k) for x, h in zip(xs, hs)], RK).move(0, .7, 0), box(w, 14, 8.4, mat='rock_red').move(0, 8.4, 0), box(w + .2, .9, .35, .08, RK).move(0, -.1, 7.9), box(w, 1.6, .5, .1, RK).move(0, -.2, .5), box(w - 1., 13, 15, mat='rock_red', z=-15).move(0, 7.6, 0)]
    prof = np.array([[2.4, 0], [1.2, 1.4], [-1.6, 1.8], [-3.0, .4], [-2.6, -1.8], [1.6, -1.6]]); L = np.linspace(-w / 2 - 1.5, w / 2 + 1.5, 22); P = np.stack([np.stack([np.full(6, x), prof[:, 0] * -1 * (1 + .28 * math.sin(x * 1.3 + seed)) + 1.2, 9.4 + prof[:, 1] * (1 + .35 * math.sin(x * .9 + 2 * seed)) + .5 * math.sin(x * .5 + seed)], -1) for x in L]); m = K.grid(P, wrapv=True, mat='rock').tint(-.30); m.F = m.F if np.einsum('ij,ij->i', m.P[m.F].mean(1) - [0, 0, 9.4], np.cross(m.P[m.F[:, 1]] - m.P[m.F[:, 0]], m.P[m.F[:, 2]] - m.P[m.F[:, 0]])).sum() > 0 else m.F[:, ::-1]; o.append(jitter(m, .30, .8, seed))
    for i in range(12): s = -1 if i % 2 else 1; q = r.uniform(1.6, 3.0); o.append(rock(q, seed * 20 + i, 2, .4, 1.1, 'rock').tint(-.30).move(s * (w / 2 + r.uniform(.6, 2.2)), r.uniform(.8, 4), r.uniform(-8, 9)))
    o += [rock(r.uniform(1.6, 2.8), seed * 50 + i, 2, .4, .8, 'rock').tint(-.35).move(r.uniform(-.5, .5) * w, r.uniform(1.0, 2.4), r.uniform(-7, -1.6)) for i in range(9)]
    o += [win(2.6, h, k, r.choice(['glass_warm', 'glass_warm', 'glass_rose', 'shade']), .9, cell=.8, b=.3).move(x, 0, 1.6) for x, h in zip(xs, hs)] + [K.column(6.9, .32, RK, 8).move(x + 2.3, -.35, 1.0) for x in np.r_[xs[0] - 4.6, xs]]; return join(o)
def fort_wall(Z, pts, z0, x0, y0, h=11., t=5.):
    """頂の縁に沿う城壁。pts は世界座標の折れ線"""
    p = resample(pts, 4.); g = Z.h(p[:, 0], p[:, 1]); g = np.minimum.reduce([g] + [np.roll(g, k) for k in (-1, 1)]); c = np.stack([p[:, 0] - x0, p[:, 1] - y0, 0 * g], -1); d = np.gradient(c, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); n = np.stack([d[:, 1], -d[:, 0], 0 * g], -1); top = np.maximum.accumulate(g) * 0 + np.max(g) - z0 + h; q = [(-t / 2 - .6, None), (t / 2 + .6, None), (t / 2, 0), (t / 2 - .8, 0), (t / 2 - .8, -1.6), (-t / 2 + .8, -1.6), (-t / 2 + .8, 0), (-t / 2, 0)]
    P = np.stack([c + n * a + np.array([0, 0, 1.]) * ((g - z0 - 5) if b is None else (top + b))[:, None] for a, b in q], 1); m = K.grid(P, wrapv=True, mat='adobe'); f = m.P[m.F]; m = m if np.einsum('ij,ij->i', f[:, 0] - f.mean((0, 1)), np.cross(f[:, 1] - f[:, 0], f[:, 2] - f[:, 0])).sum() > 0 else K.Mesh(m.P, m.F[:, ::-1], m.M, m.names, m.T); o = [m]
    for i in range(0, len(p) - 1): yaw = math.degrees(math.atan2(d[i, 1], d[i, 0])); o += [box(2.2, 1.0, 1.9, mat='adobe').rot('z', yaw).move(*(c[i] + n[i] * s * (t / 2 - .5) + [0, 0, top[i] - .2])) for s in (-1, 1)]
    o += [win(1.4, 2.6, 'arch', 'glass_warm' if i % 8 == 2 else 'shade', -.02, cell=.6, b=.25).rot('z', math.degrees(math.atan2(d[i, 1], d[i, 0])) + (0)).move(*(c[i] + n[i] * (t / 2 + .25) + [0, 0, top[i] - 7.])) for i in range(2, len(p) - 1, 4)]; return join(o), top
def boulder(seed): return rock(1., seed, 3, .45, .8, 'rock').tint(-.22)
def drum(seed=0, R=8., h=22., crown=0):
    """砦の丸塔（ずんぐりした樽形。都の細い塔とは輪郭を変える）"""
    r = np.random.default_rng(seed); o = [lathe([(1e-3, -18), (R * 1.30, -18), (R * 1.12, 0), (R, h * .35), (R * .94, h * .8), (R * 1.0, h * .84), (R * 1.16, h * .90), (R * 1.16, h), (R * 1.04, h), (R * 1.04, h - 1.6), (1e-3, h - 1.6)], 24, 'adobe')]; o += [box(1.7, 1.1, 1.8, mat='adobe').move(0, -R * 1.10, h - .2).rot('z', k * 30) for k in range(12)] + [bar([0, -R * .94, h * .80], [0, -R * 1.13, h * .89], .5, .4, 'wood_dark').rot('z', k * 30 + 15) for k in range(12)]
    o += [win(1.5, 3.2, 'arch', 'glass_warm' if r.random() < .7 else 'shade', -.02, cell=.6, b=.3).move(0, -R * (1.075 if f == 0 else .985), 0).rot('z', k * 45 + 22 * f).move(0, 0, 4 + f * 6.5) for f in range(2) for k in range(8)]
    if crown == 1: o += [cyl(R * .72, 5, 18, mat='adobe_pale', z=h - 1.6), K.dome(R * .80, 'flat', 1.1, 24, 'tile_blue', ribs=12, rib=.04, rings=8).move(0, 0, h + 3.4), K.moon_finial(5., 'gold').move(0, 0, h + 3.4 + R * .46)] + [win(1.6, 3., 'arch', 'glass_warm', -.02, cell=.7, b=.25).move(0, -R * .72 - .05, h - .9).rot('z', k * 60) for k in range(6)]
    if crown == 2: o += [K.column(3.4, .4, 'rock_pale', 8).move(R * .5 * math.cos(a), R * .5 * math.sin(a), h - 1.6) for a in np.arange(6) * 1.047] + [lathe([(1e-3, h + 1.8), (R * .7, h + 1.8), (R * .78, h + 2.2), (1.2, h + 6.4), (1e-3, h + 7.)], 18, 'copper'), lathe([(1e-3, h - 1.6), (1.6, h - 1.4), (2.2, h), (1.9, h), (1e-3, h - .6)], 12, 'copper')] + [flames(1.5, 3.6, 3, 8).move(0, 0, h - .9)]
    if crown == 3: o += [cyl(.18, 12, 8, .1, 'wood', z=h - 2), decim(K.cloth('flag', 9, 3., 3.6, 'cloth_red', .06), .4).rot('z', 196).move(0, 0, h + 6.2)]
    return join(o)
def villa(seed):
    """ふもとの村の家（独立の箱、四面とも窓）"""
    r = np.random.default_rng(seed); w, d, h = r.uniform(6.5, 10), r.uniform(6, 8.5), r.uniform(3.6, 4.4); mt = ['adobe', 'adobe_pale', 'plaster_rose', 'adobe', 'plaster_saffron'][seed % 5]; W1 = [dict(x=-w * .30, z=1., w=1.1, h=1.7), dict(x=w * .28, z=1., w=1.1, h=1.7)]; sd = [dict(x=0, z=1., w=1.1, h=1.7)]; m = K.room(w, d, h, .4, front=W1 + [dict(x=0, z=0, w=1.3, h=2.5)], back=W1, left=sd, right=sd, mat=mt, plinth=4.); g = lambda: win(1.1, 1.7, 'arch', 'glass_warm' if r.random() < .75 else 'shade', .25, cell=.42, fr='plaster', b=.14)
    m = m + join([g().move(q['x'], -d / 2, 1.) for q in W1] + [g().rot('z', 180).move(q['x'], d / 2, 1.) for q in W1] + [g().rot('z', s * 90).move(s * w / 2, 0, 1.) for s in (-1, 1)]) + K.door(1.3, 2.5, 'arch', r.choice(['cloth_teal', 'wood_dark']), False, r.choice([0, 25])).move(0, -d / 2 + .32, 0) + frame(1.3, 2.5, 'arch', .2, .3, 'plaster').move(0, -d / 2 - .05, 0); 
    if seed % 2: u = K.room(w * .55, d * .7, 3.2, .35, front=[dict(x=0, z=.9, w=1.1, h=1.5)], mat=mt, plinth=.1).move(-w * .2, d * .1, h - .5); m = m + u + win(1.1, 1.5, 'arch', 'glass_warm', .25, cell=.42, fr='plaster', b=.14).move(-w * .2, d * .1 - d * .35, h + .4)
    else: m = m + K.dome(min(w, d) * .30, 'pointed', .9, 18, ['tile_turq', 'plaster', 'copper'][seed % 3], rings=9, finial='gold').move(0, .3, h - .6)
    return m + pots(4, seed).move(-w / 2 + 1., -d / 2 - 1., 0) + decim(K.cloth('awning', 3., 2.2, 1., ['cloth_stripe', 'cloth_red', 'cloth_saffron'][seed % 3]), .14).move(w * .25, -d / 2, 3.) + ladder([w * .5 + .5, 0, 0], [w * .5 - .1, .5, h + .3], .6)
def zigzag(n=6, L=5.0, rise=2.6):
    """段と段をつなぐ折り返しの木の階段（櫓）。下の口は -x 端の +y 側、上の踊り場は z=n*rise。+y が崖"""
    o = []; H = n * rise; e = L / 2
    for f in range(n):
        s = 1 if f % 2 == 0 else -1; z0 = f * rise; a, b = np.array([-s * (e - 1.1), 0, z0]), np.array([s * (e - 1.1), 0, z0 + rise])
        o += [bar(a + [0, y, -.12], b + [0, y, -.12], .10, .28, 'wood_dark') for y in (-.72, .72)] + [box(.42, 1.42, .08, mat='wood_pale' if k % 3 else 'wood').move(*(a + (b - a) * (k + .7) / 9 - [0, 0, .04])).tint(.1 * ((k * 5 + f) % 5 - 2)) for k in range(9)] + [bar(a + [0, y, 1.0], b + [0, y, 1.0], .08, mat='wood_pale') for y in (-.78,)] + [bar(a + (b - a) * t + [0, -.78, -.1], a + (b - a) * t + [0, -.78, 1.0], .08, mat='wood') for t in (.05, .5, .95)]
        o.append(box(1.3, 1.6, .12, mat='wood').move(s * (e - .55), 0, z0 + rise - .12))
        o += [bar([s * (e + .02), -.78, z0 + rise + .95], [s * (e + .02), .78, z0 + rise + .95], .08, mat='wood_pale')] if f < n - 1 else []
    o += [box(1.3, 1.6, .12, mat='wood').move(-e + .55, 0, -.12)] + [bar([x, y, -15.], [x, y, H + (1.0 if y < 0 else 0)], .18, mat='wood_dark') for x in (-e, e) for y in (-.82, .82)] + [bar([-e, .82, f * rise * 2 + .2], [e, .82, f * rise * 2 + rise], .10, mat='wood_dark') for f in range(-2, n // 2)]
    o += [box(L, 1.6, .12, mat='wood').move(0, 0, H - .12), bar([-e, -.8, H + 1.0], [e, -.8, H + 1.0], .09, mat='wood_pale'), K.lantern(1.3, 'gold').move(e - .6, -.9, H + .9)]; return join(o)
def brace():
    """桟道を岩へとめる腕木（奥行き 1m を伸ばして使う）"""
    return bar([0, 0, -.36], [0, 1, -.36], .20, mat='wood_dark') + bar([0, -.02, -.5], [0, 1, -1.5], .22, mat='wood_dark')
def stilt():
    """渡り板を下の岩へ立てる二本の柱（高さ 1m を伸ばして使う）"""
    return join([bar([0, y, 0], [0, y * .8, 1], .20, mat='wood_dark') for y in (-1.15, 1.15)] + [bar([0, -1.1, .15], [0, .95, .9], .11, mat='wood_dark'), bar([0, 1.1, .15], [0, -.95, .9], .11, mat='wood_dark')])
def swap(m, a, b):
    """材質 a を b に替える"""
    m = m.copy(); m.names = [b if q == a else q for q in m.names]; return m

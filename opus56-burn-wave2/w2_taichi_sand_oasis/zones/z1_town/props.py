"""暮らしの道具・店・舟・植木・小さな生き物。全て厚みのある立体"""
import numpy as np, math
import core.kit as K, core.folk as F
from core.kit import Mesh, join, box, cyl, tube, lathe
from zones.z1_town import arch as A
def ball(r, mat, n=8, sq=1.): return lathe([(1e-4, 0), (r * .72, r * .3 * sq), (r, r * sq), (r * .72, r * 1.7 * sq), (1e-4, r * 2 * sq)], n, mat)
def heap(r, R, mat, s=.05, n=26, h=.16, sq=1., mats=None):
    """山盛りの実"""
    o = []
    for k in range(n): a = r.uniform(0, 6.28); q = R * math.sqrt(r.random()); o.append(ball(s * r.uniform(.85, 1.12), mat if not mats else str(r.choice(mats)), 7, sq).move(q * math.cos(a), q * math.sin(a), h * (1 - (q / R) ** 2) + r.uniform(-.01, .01)).tint(r.uniform(-.3, .3)))
    return join(o)
FR = {'orange': ('cloth_saffron', .048, 1.), 'pome': ('cloth_red', .05, .95), 'dates': ('dates', .028, 1.4), 'lemon': ('plaster_saffron', .038, 1.2), 'grape': ('flower_violet', .028, 1.), 'melon': ('leaf_green', .12, .85), 'fig': ('cloth_violet', .034, 1.1), 'peach': ('plaster_rose', .045, .95)}
def basket(R=.27, h=.2, mat='rope'): return lathe([(1e-4, 0), (R * .72, 0), (R * .80, h * .3), (R * .92, h * .62), (R, h * .92), (R * 1.05, h), (R * .98, h * 1.02), (R * .86, h * .6), (R * .7, .05), (1e-4, .05)], 16, mat, 32, .025)
def fruit(r, k, R=.27): mt, s, sq = FR[k]; return basket(R) + heap(r, R * .82, mt, s, int(min(32, 1.0 * (R / s) ** 2)), .13, sq).move(0, 0, .11)
def sack(r, mat, R=.25): h = .42; return lathe([(1e-4, 0), (R * .9, .0), (R * 1.08, h * .35), (R * .98, h * .8), (R * 1.10, h * .92), (R * 1.06, h * 1.02), (R * .9, h * .96), (1e-4, h * .9)], 14, 'rope', 9, .03) + lathe([(R * .92, h * .93), (R * .5, h * 1.22), (1e-4, h * 1.42)], 14, mat)
def crate(w=.6, d=.42, h=.26, mat='wood_pale'): return join([box(w, .025, h * .27, 0, mat).move(0, sy * d / 2, z) for sy in (-1, 1) for z in (.0, h * .36, h * .72)] + [box(.025, d, h * .27, 0, mat).move(sx * w / 2, 0, z) for sx in (-1, 1) for z in (.0, h * .36, h * .72)] + [box(w, d, .02, 0, mat)] + [box(.04, .04, h, 0, mat).move(sx * (w / 2 - .03), sy * (d / 2 - .03), 0) for sx in (-1, 1) for sy in (-1, 1)])
def table(w, d, h, mat='wood', cloth_m=None):
    o = [box(w, d, .05, .01, mat).move(0, 0, h - .05)] + [box(.07, .07, h - .05, 0, mat).move(sx * (w / 2 - .08), sy * (d / 2 - .08), 0) for sx in (-1, 1) for sy in (-1, 1)] + [box(w - .1, .03, .06, 0, mat).move(0, sy * (d / 2 - .06), h * .25) for sy in (-1, 1)]
    if cloth_m: o += [K.wobble(A.weld(Mesh(*A.subdiv(box(w + .06, d + .05, .5, .02, cloth_m, z=h - .48).P, box(w + .06, d + .05, .5, .02, cloth_m, z=h - .48).F, lambda c, e: (e ** 2).sum(-1) > .06), names=[cloth_m])), .02, 5., 3)]
    return join(o)
def carpet_roll(L=1.7, R=.11, mat='carpet'): a = np.linspace(0, 4 * np.pi, 40); q = R * (.35 + .65 * a / a[-1]); c = np.c_[q * np.cos(a), q * np.sin(a)]; t = .012; o = np.concatenate([c, (c * (1 - t / q[:, None]))[::-1]]); return K.extrude(o, L, (), mat).move(0, 0, -L / 2).rot('x', 90).move(0, 0, R)
def fringe_rug(w, d, mat='carpet', seed=0):
    r = np.random.default_rng(seed); x = np.linspace(-w / 2, w / 2, 9); y = np.linspace(-d / 2, d / 2, 13); X, Y = np.meshgrid(x, y, indexing='ij'); Z = .022 + .012 * np.sin(X * 5 + seed) * np.sin(Y * 4); P = np.stack([X, Y, Z], -1); m = K.grid(P, mat=mat); B = K.grid(P * [1, 1, 0], flip=True, mat=mat); bd = [box(w, .10, .03, 0, 'cloth_cream').move(0, sy * (d / 2 - .10), .005) for sy in (-1, 1)] + [box(.012, .10, .012, 0, 'cloth_cream').move(q, sy * (d / 2 + .05), .004) for sy in (-1, 1) for q in np.linspace(-w / 2 + .02, w / 2 - .02, 18)]; e = [box(w, .02, .03, 0, mat).move(0, sy * d / 2, 0) for sy in (-1, 1)] + [box(.02, d, .03, 0, mat).move(sx * w / 2, 0, 0) for sx in (-1, 1)]; return join([m, B] + bd + e)
def flatbread(r, n=6): return join([lathe([(1e-4, 0), (.14, .004), (.155, .018), (.13, .030), (.05, .024), (1e-4, .026)], 12, 'plaster_saffron').move(r.normal(0, .015), r.normal(0, .015), k * .028).tint(r.uniform(-.3, .05)) for k in range(n)])
def lamp_row(r, w, n=5, z=0.): return join([K.lantern(r.uniform(.26, .42), str(r.choice(['gold', 'copper', 'gold'])), 'lamp_glow' if r.random() < .6 else 'glass_rose', 6).move((k + .5 - n / 2) * w / n, 0, z - r.uniform(.40, .62)) for k in range(n)])
GOODS = ['fruit', 'jars', 'spice', 'carpet', 'lamps', 'cloth', 'bread', 'melon', 'plants', 'brass']
def stall(seed, goods, cl, w=3.0, d=2.1):
    """日よけの露店。柱・布・台・品物・裏の幕"""
    r = np.random.default_rng(seed); hb, hf = r.uniform(2.65, 2.95), 0; o = [A.cloth('awning', w * 1.04, d * 1.12, .72, cl, int(r.integers(3))).move(0, d / 2, hb)]; zf = hb - .30 * .72
    for sx in (-1, 1): o += [tube([(sx * w / 2, d / 2, -.8), (sx * w / 2, d / 2, hb + .12)], .045, 7, 'wood'), tube([(sx * w / 2, -d * .62, -.8), (sx * w / 2 + sx * .02, -d * .62, zf + .10)], .04, 7, 'wood'), tube([(sx * w / 2, -d * .62, zf + .05), (sx * (w / 2 + .55), -d * .62 - .5, 0)], .010, 4, 'rope')]
    o += [tube([(-w / 2 - .1, d / 2, hb), (w / 2 + .1, d / 2, hb)], .035, 6, 'wood')]; back = str(r.choice(['cloth_cream', 'cloth_rose', 'cloth_teal', 'cloth_violet', 'cloth_stripe']))
    if goods not in ('carpet',): o.append(A.cloth('curtain', w * .92, .25, hb - .5, back, int(r.integers(3))).move(0, d / 2 - .04, hb - .05))
    if goods == 'fruit':
        o.append(table(w * .92, .7, .62, 'wood', 'cloth_cream').move(0, -.55, 0)); ks = list(r.permutation(['orange', 'pome', 'dates', 'lemon', 'grape', 'fig', 'peach']))
        for k in range(5): o.append(fruit(r, ks[k], .25).rot('x', 12).move((k - 2) * w * .175, -.60, .66))
        for k in range(3): o.append(fruit(r, ks[k + 2], .32).move((k - 1) * .85, -1.12, .0))
    elif goods == 'jars':
        o.append(table(w * .9, .55, .55, 'wood').move(0, .25, 0))
        for k in range(6): o.append(K.pot(r.uniform(.32, .46), int(r.integers(99)), str(r.choice(['ceramic_blue', 'ceramic_cream', 'terracotta', 'ceramic_blue'])), 14).move((k - 2.5) * w * .145, .25 + r.uniform(-.08, .08), .55))
        for k in range(8): o.append(K.pot(r.uniform(.5, .85), int(r.integers(99)), str(r.choice(['terracotta', 'terracotta', 'ceramic_cream', 'ceramic_blue'])), 16).move((k % 4 - 1.5) * .72 + r.uniform(-.06, .06), -.35 - .62 * (k // 4), 0).tint(r.uniform(-.2, .2)))
    elif goods == 'spice':
        for k in range(8): o.append(sack(r, ['cloth_saffron', 'cloth_red', 'dates', 'leaf_silver', 'plaster_saffron', 'cloth_rose', 'terracotta', 'flower_violet'][k], .24).move((k % 4 - 1.5) * .66, -.95 + .58 * (k // 4) , (k // 4) * .16)); 
        o += [box(w * .9, .6, .16, .02, 'wood').move(0, -.37, 0), table(.8, .5, .62, 'wood').move(-.6, .5, 0), tube([(.8, .4, 0), (.8, .4, 1.5)], .02, 6, 'wood'), tube([(.45, .4, 1.45), (1.15, .4, 1.45)], .012, 5, 'gold')] + [lathe([(1e-4, 0), (.12, .03), (.13, .05), (1e-4, .02)], 10, 'gold').move(x, .4, 1.05) for x in (.47, 1.13)] + [tube([(x, .4, 1.45), (x + q, .4, 1.09)], .004, 3, 'gold') for x in (.47, 1.13) for q in (-.1, .1)]
    elif goods == 'carpet':
        o += [tube([(-w / 2, .5, 2.2), (w / 2, .5, 2.2)], .03, 6, 'wood')] + [A.cloth('rug', .86, .5, 2.5, m, k % 3).move((k - 1) * .95, .42, 2.24) for k, m in enumerate(('carpet', 'cloth_stripe', 'carpet'))] + [carpet_roll(1.5, r.uniform(.09, .13), str(r.choice(['carpet', 'cloth_stripe_teal', 'cloth_red', 'cloth_violet']))).rot('z', 90 + r.uniform(-3, 3)).move(r.uniform(-.06, .06), -.2 - .25 * (k % 4) - .12 * (k // 4), .22 * (k // 4)) for k in range(7)]
    elif goods == 'lamps' or goods == 'brass':
        o += [lamp_row(r, w * .9, 6, 2.12).move(0, -.55, 0), lamp_row(r, w * .8, 5, 2.4).move(0, .1, 0), table(w * .85, .65, .6, 'wood', 'cloth_red' if goods == 'lamps' else 'cloth_violet').move(0, -.4, 0), tube([(-w / 2, -.55, 2.14), (w / 2, -.55, 2.14)], .015, 5, 'rope')]
        for k in range(7): x = (k - 3) * w * .115; o.append((K.lantern(.36, 'gold', 'lamp_glow', 6) if k % 3 == 0 else (lathe([(1e-4, 0), (.10, 0), (.05, .03), (.13, .12), (.14, .18), (.05, .28), (.04, .34), (.07, .38), (1e-4, .37)], 12, str(r.choice(['gold', 'copper']))) if k % 3 == 1 else lathe([(1e-4, 0), (.08, .0), (.17, .05), (.18, .06), (.08, .02), (1e-4, .015)], 14, 'gold'))).move(x, -.45 + r.uniform(-.1, .1), .62))
    elif goods == 'cloth':
        o.append(table(w * .9, .8, .6, 'wood').move(0, -.4, 0)); cm = ['cloth_red', 'cloth_saffron', 'cloth_teal', 'cloth_violet', 'cloth_cream', 'cloth_rose', 'cloth_stripe', 'cloth_stripe_teal']
        for k in range(12): o.append(box(.42, .62, .09, .03, cm[int(r.integers(8))]).rot('z', r.uniform(-4, 4)).move((k % 4 - 1.5) * .58, -.4, .6 + .092 * (k // 4)))
        o += [tube([(-w / 2, -.9, 2.2), (w / 2, -.9, 2.2)], .02, 5, 'wood')] + [A.cloth('rug', .42, .25, 1.7, cm[k], k % 3).move((k - 2) * .56, -.9, 2.22) for k in range(5) if k != 2]
    elif goods == 'bread':
        ov = lathe([(.62, -.4), (.62, 0), (.60, .35), (.48, .72), (.28, .92), (.20, .94), (.22, .80), (.42, .55), (.5, .2), (1e-4, .12)], 20, 'adobe'); o += [ov.move(-.7, .1, 0), lathe([(1e-4, .30), (.40, .28), (1e-4, .45)], 10, 'lamp_glow').move(-.7, .1, 0), table(1.3, .6, .6, 'wood', 'cloth_cream').move(.62, -.5, 0), box(.5, .3, .05, .01, 'wood').move(-.7, -.75, .4), tube([(-.1, .3, 0), (-.25, .55, 1.6)], .016, 5, 'wood')] + [flatbread(r, int(r.integers(4, 9))).move(.2 + .38 * k, -.5 + r.uniform(-.06, .06), .62) for k in range(3)] + [basket(.24).move(.9, .3, 0), flatbread(r, 5).move(.9, .3, .1)]
    elif goods == 'melon':
        o += [heap(r, .75, 'leaf_green', .14, 26, .32, .85, ['leaf_green', 'plaster_saffron', 'leaf_green']).move(-.6, -.6, 0), table(1.1, .6, .6, 'wood').move(.75, -.45, 0)] + [lathe([(1e-4, 0), (.11, .05), (.15, .13), (.13, .13), (1e-4, .10)], 12, 'leaf_green').move(.5 + .3 * k, -.45, .6) + lathe([(.135, .12), (1e-4, .13)], 12, 'cloth_rose').move(.5 + .3 * k, -.45, .605) for k in range(3)] + [crate().move(.6, .35, 0), crate().move(.62, .33, .27), heap(r, .2, 'leaf_green', .10, 5, .05).move(.62, .33, .32)]
    elif goods == 'plants':
        for k in range(8): h = r.uniform(.24, .36); o += [K.pot(h, int(r.integers(99)), str(r.choice(['terracotta', 'ceramic_blue'])), 12).move((k % 4 - 1.5) * .66, -.9 + .7 * (k // 4), .3 * (k // 4)), K.shrub(r.uniform(.2, .3), int(r.integers(99)), 9, str(r.choice(['leaf_green', 'leaf_silver'])), str(r.choice(['flower_pink', 'flower_white', 'flower_violet']))).move((k % 4 - 1.5) * .66, -.9 + .7 * (k // 4), .3 * (k // 4) + h * .95)]
        o.append(box(w * .9, .55, .3, .02, 'wood').move(0, -.2, 0))
    return join(o)
def boat(seed=0, L=5.4, B=.72, paint='plaster_sky', sail=False):
    """三日月の小舟: 舳先と艫が高く反り返る"""
    t = np.linspace(-1, 1, 33); x = L / 2 * np.sin(t * 1.32) / math.sin(1.32); b = B * np.clip(1 - np.abs(t) ** 2.3, 0, 1) ** .75 + .035; k = -.20 + 1.45 * np.abs(t) ** 3.0; g = .36 + 1.62 * np.abs(t) ** 2.7; ph = np.linspace(-np.pi / 2, np.pi / 2, 13); Y = b[:, None] * np.sin(ph)[None]; Z = g[:, None] - (g - k)[:, None] * np.cos(ph)[None] ** .8; X = np.broadcast_to(x[:, None], Y.shape); P = np.stack([X, Y, Z], -1); q = np.clip(1 - .05 / b, .1, 1)[:, None]; Pi = np.stack([X * .985, Y * q, Z + .045 * np.cos(ph)[None]], -1); o = [K.grid(P, mat='wood', flip=False), K.grid(Pi, mat='wood_pale', flip=True)]
    for j in (0, -1): o.append(tube(P[:, j], .034, 6, 'wood_dark'))
    for a, e in ((0, 3), (10, 13)): n = np.array([0, (-1 if a == 0 else 1) * .012, 0]); o.append(K.grid(P[2:-2, a:e] + n, mat=paint)); o.append(K.grid(P[2:-2, a:e] + n * .2, mat=paint, flip=True))
    for q in (-.45, 0., .42): i = int((q + 1) / 2 * 32); o.append(box(.20, 2 * b[i] * .92, .035, 0, 'wood').move(x[i], 0, .20 + .1 * abs(q)))
    for i in range(6, 27, 4): o.append(tube(Pi[i], .018, 4, 'wood'))
    o += [tube([(-1.2, -.3, .32), (1.3, -.45, .42)], .022, 5, 'wood_pale'), box(.42, .02, .13, 0, 'wood_pale').move(1.45, -.46, .36)]
    if sail: o += [tube([(-1.0, sy * .62, .2), (-1.0, sy * .62, 1.55), (0, sy * .30, 1.98), (0, -sy * .0, 2.02)], .022, 5, 'wood') for sy in (-1, 1)]
    if sail:
        u = np.linspace(-1, 1, 9); v = np.linspace(-1.15, 1.05, 9); V, U = np.meshgrid(v, u, indexing='ij'); G = np.stack([V - .15, U * .70, 1.98 - .50 * U ** 2 - .05 * np.cos(V * 8)], -1); o += [K.grid(G, mat=sail), K.grid(G - [0, 0, .015], mat=sail, flip=True)] + [tube([(x0, U0 * .66, .4), (x0, U0 * .70, 1.5)], .02, 5, 'wood') for x0 in (-1.2, .8) for U0 in (-1, 1)]
    m = K.lantern(.30, 'gold', 'lamp_glow', 6); o += [tube([(x[-2], 0, g[-2] - .05), (x[-1] - .02, 0, g[-1] + .16), (x[-1] - .22, 0, g[-1] + .20)], .016, 5, 'gold'), m.move(x[-1] - .22, 0, g[-1] - .12)]; return join(o)
def pier(L=8., w=1.7, seed=0):
    """桟橋: -y へ伸びる。甲板の高さ .55"""
    r = np.random.default_rng(seed); o = []; n = int(L / .24)
    for k in range(n): o.append(box(w + r.uniform(-.05, .12), .20 + r.uniform(-.02, .02), .05, 0, 'wood_pale' if r.random() < .3 else 'wood').rot('z', r.normal(0, .8)).move(r.normal(0, .02), -(k + .5) * .24, .50 + r.normal(0, .006)).tint(r.uniform(-.25, .2)))
    for sx in (-1, 1): o.append(box(.12, L, .14, 0, 'wood').move(sx * w * .36, -L / 2, .36))
    for k in range(int(L / 1.9) + 1):
        y = -.3 - k * 1.9
        for sx in (-1, 1): h = .95 + r.uniform(-.1, .25); o += [cyl(.085, h + 2.6, 8, .075, 'wood_dark').move(sx * (w / 2 + .03), y, -2.6), lathe([(.10, 0), (.115, .03), (.10, .06), (.115, .09), (.10, .12)], 8, 'rope').move(sx * (w / 2 + .03), y, .66)]
        if k: o.append(tube([(sx * (w / 2 + .03), y + (1.9 if sx else 0), .80), (sx * (w / 2 + .03), y + .95, .62), (sx * (w / 2 + .03), y, .80)], .016, 4, 'rope'))
    o += [cyl(.05, 1.9, 7, .04, 'wood_dark').move(-w / 2 + .1, -L + .15, .5), tube([(-w / 2 + .1, -L + .15, 2.35), (-w / 2 + .45, -L + .15, 2.42)], .02, 5, 'iron'), K.lantern(.42, 'gold').move(-w / 2 + .42, -L + .15, 1.95)]; return join(o)
def well(seed=0):
    """井戸: 石積みの縁に縄の溝、滑車と桶"""
    r = np.random.default_rng(seed); o = []
    for j in range(3):
        n = 14
        for k in range(n): a = (k + .5 * (j % 2)) * 360 / n; o.append(box(.42 + r.uniform(-.03, .02), .26, .25, .035, 'rock_pale').move(0, -.86, j * .25).rot('z', a + r.normal(0, 1)).tint(r.uniform(-.25, .2)))
    o += [lathe([(.75, -.3), (.75, .1), (1e-4, .12)][::-1], 18, 'pool'), join([box(.045, .30, .05, 0, 'shade').move(q, -.86, .715).rot('z', a) for a, q in ((90, 0), (90, .1), (86, .0), (-88, .03))])] + [tube([(sx * .98, 0, -.3), (sx * .95, 0, 2.15)], .065, 7, 'wood') for sx in (-1, 1)] + [tube([(-1.15, 0, 2.12), (1.15, 0, 2.12)], .055, 7, 'wood'), cyl(.15, .10, 14, mat='wood_dark').rot('y', 90).move(-.05, 0, 1.93), tube([(0, -.14, 1.95), (0, -.15, 1.05)], .013, 5, 'rope'), tube([(0, .14, 1.95), (.02, .8, 1.1), (.1, .92, .80), (.35, 1.15, .02), (.6, 1.1, .03), (.45, 1.35, .02)], .013, 5, 'rope'), lathe([(1e-4, 0), (.12, 0), (.15, .26), (.14, .27), (.11, .04), (1e-4, .03)], 12, 'wood').move(0, -.15, .76)]
    return join(o)
def shaduf():
    """撥ね釣瓶: 泉の水を汲み上げる長い竿"""
    return join([tube([(sx * .35, 0, -.8), (sx * .28, 0, 2.2)], .06, 7, 'wood') for sx in (-1, 1)] + [tube([(-.45, 0, 2.15), (.45, 0, 2.15)], .045, 6, 'wood'), tube([(0, 1.6, 1.35), (0, 0, 2.24), (0, -3.4, 4.0)], [.06, .05, .025], 7, 'wood'), K.rock(.30, 4, 1, .2, 1., 'adobe').move(0, 1.62, 1.18), tube([(0, -3.4, 4.0), (0, -3.42, 1.0)], .012, 4, 'rope'), lathe([(1e-4, 0), (.13, 0), (.17, .28), (.16, .29), (.12, .04), (1e-4, .03)], 12, 'terracotta').move(0, -3.42, .72)] + [tube([(sx * .27, 0, 1.9), (-sx * .27, 0, 1.2)], .02, 5, 'rope') for sx in (-1, 1)])
def cart(r):
    o = [box(1.2, 2.0, .06, 0, 'wood').move(0, 0, .72)] + [box(.05, 2.0, .28, 0, 'wood').move(sx * .6, 0, .78) for sx in (-1, 1)] + [box(1.2, .05, .28, 0, 'wood').move(0, 1.0, .78), tube([(-.85, .1, .56), (.85, .1, .56)], .04, 6, 'wood_dark')] + [tube([(sx * .42, -.9, .72), (sx * .36, -2.6, .22)], .04, 6, 'wood') for sx in (-1, 1)]; a = np.linspace(0, 2 * np.pi, 25)[:-1]
    for sx in (-1, 1): o += [K.sweep(np.c_[np.zeros(24), .52 * np.cos(a), .52 * np.sin(a)], [(-.03, -.03), (.03, -.03), (.03, .03), (-.03, .03)], closed=True, mat='wood_dark').move(0, 0, 0) if False else K.extrude(np.c_[.56 * np.cos(a), .56 * np.sin(a)], .07, [np.c_[.47 * np.cos(a), .47 * np.sin(a)]], 'wood_dark').rot('y', 90).move(sx * .74 - .035, .1, .56), cyl(.09, .16, 10, mat='wood_dark').rot('y', 90).move(sx * .74 - .08, .1, .56)] + [box(.045, .92, .04, 0, 'wood').move(0, 0, -.02).rot('x', 60 * k).move(sx * .74, .1, .56) for k in range(3)]
    return join(o) + heap(r, .5, 'leaf_green', .14, 16, .26, .85, ['leaf_green', 'plaster_saffron']).scale(1, 1.6, 1).move(0, 0, .74)
def firewood(r, w=1.6, h=.8): return join([cyl(r.uniform(.045, .075), .55 + r.uniform(-.05, .08), 6, mat=str(r.choice(['wood', 'wood_dark', 'wood_pale']))).rot('x', 90).move((i + .5 * (j % 2) - w / .28) * .14, .28 + r.uniform(-.05, .05), .06 + j * .115).tint(r.uniform(-.2, .2)) for j in range(int(h / .115)) for i in range(int(w / .14) - (j % 2))]) + join([tube([(sx * (w / 2 + .02) - w * .5 + w * .5, .28, -.3), (sx * (w / 2 + .05), .28, h + .1)], .04, 6, 'wood') for sx in (-1, 1)])
def ladder(L=3.6, w=.45): return join([tube([(sx * w / 2, 0, 0), (sx * w / 2 * .85, 0, L)], .032, 6, 'wood') for sx in (-1, 1)] + [tube([(-w / 2 - .06, 0, z), (w / 2 + .06, 0, z)], .022, 5, 'wood_pale') for z in np.arange(.3, L - .1, .33)])
def laundry(seed, L=2.8, h=1.75):
    r = np.random.default_rng(seed); c = ['cloth_cream', 'cloth_rose', 'cloth_teal', 'cloth_saffron', 'cloth_stripe', 'cloth_violet', 'cloth_red', 'cloth_stripe_teal']; o = [tube([(sx * L / 2, 0, -.05), (sx * (L / 2 + .04), 0, h + .1)], .032, 6, 'wood') for sx in (-1, 1)]; x = np.linspace(-L / 2, L / 2, 9); o.append(tube(np.c_[x, 0 * x, h - .10 * (1 - (2 * x / L) ** 2)], .008, 4, 'rope')); u = -L / 2 + .2
    while u < L / 2 - .45: w = r.uniform(.38, .75); hh = r.uniform(1.3, 2.3); o.append(A.cloth('rug', w, .35, hh, str(r.choice(c)), int(r.integers(3)), 3).move(u + w / 2, 0, h - .06 - .10 * (1 - (2 * (u + w / 2) / L) ** 2))); u += w + r.uniform(.06, .2)
    return join(o)
def bed(seed=0):
    r = np.random.default_rng(seed); return join([box(.08, .08, .46, 0, 'wood').move(sx * .45, sy * .95, 0) for sx in (-1, 1) for sy in (-1, 1)] + [box(.06, 1.9, .07, 0, 'wood').move(sx * .45, 0, .32) for sx in (-1, 1)] + [box(.9, .06, .07, 0, 'wood').move(0, sy * .95, .32) for sy in (-1, 1)] + [K.wobble(A.weld(_sub(box(.9, 1.85, .14, .05, str(r.choice(['cloth_cream', 'cloth_stripe', 'cloth_stripe_teal']))), .25)), .015, 4., seed).move(0, 0, .37), K.wobble(A.weld(_sub(box(.92, 1.0, .06, .03, str(r.choice(['cloth_violet', 'cloth_teal', 'cloth_red', 'cloth_rose']))), .2)), .03, 5., seed + 1).move(0, -.45, .50), K.box(.55, .32, .14, .06, 'cloth_saffron').move(0, .72, .50)])
def _sub(m, L): V, F_ = A.subdiv(m.P, m.F, lambda c, e: (e ** 2).sum(-1) > L * L); return Mesh(V, F_, names=m.names)
def tea(r):
    o = [fringe_rug(1.9, 1.5, 'carpet', 5), lathe([(1e-4, .16), (.34, .16), (.36, .19), (.33, .18), (1e-4, .175)], 20, 'gold').move(0, 0, .03), cyl(.10, .17, 8, mat='wood').move(0, 0, .02), lathe([(1e-4, 0), (.07, 0), (.10, .06), (.08, .13), (.03, .16), (.035, .18), (1e-4, .22)], 12, 'gold').move(.02, .05, .21), tube([(.1, .05, .27), (.17, .05, .32), (.20, .05, .40)], [.018, .012, .010], 5, 'gold')] + [lathe([(1e-4, 0), (.022, 0), (.034, .06), (.028, .055), (1e-4, .01)], 8, 'ceramic_blue').move(.2 * math.cos(a), .2 * math.sin(a), .21) for a in (0.5, 2.2, 3.6, 5.2)] + [flatbread(r, 3).move(-.12, -.12, .21)]
    for a in (30, 150, 270): o.append(box(.46, .46, .16, .07, str(r.choice(['cloth_red', 'cloth_saffron', 'cloth_teal', 'cloth_violet']))).move(0, -.72, .03).rot('z', a))
    return join(o)
def dovecote(seed=0):
    """鳩小屋: 丸い土の塔に巣穴と止まり木"""
    p = A.circle(.62, 6); ops = [dict(s=p.at(k, .16 * (1 if j % 2 else -1)), z=.55 + .42 * j, w=.17, h=.22, kind='arch', n=5) for k in range(6) for j in range(3)]; o = [A.shell(p, 0, 1.95, .14, ops, 'plaster', .06, dirt=.05), cyl(.42, 1.9, 12, mat='shade')] + [A.fix(p, q['s'], q['z'] - .05, cyl(.014, .22, 5, mat='wood').rot('x', 90).move(0, 0, 0), .06) for q in ops] + [K.dome(.60, 'pointed', .72, 20, 'adobe_pale', rings=9).move(0, 0, 1.93), lathe([(.52, 1.86), (.66, 1.90), (.66, 1.98), (.56, 2.02)], 20, 'adobe_pale'), K.moon_finial(.34).move(0, 0, 2.55)]; return join(o)
def planter(seed, mat='terracotta', fl='flower_pink', h=.42, R=.34): return K.pot(h, seed, mat, 14) + K.shrub(R, seed, 14, 'leaf_green', fl).move(0, 0, h * .9)
def tree(seed, h=3.4, mat='leaf_green', fruit_m='cloth_saffron', R=.75, n=6):
    """曲がった幹の先から枝が分かれる低い木。枝は幹の中から始まり、幹の先を包んで上へ広がる"""
    r = np.random.default_rng(seed); top = []; c0 = K.spline([(0, 0, -.5), (r.normal(0, .05), r.normal(0, .05), h * .3), (r.normal(0, .12), r.normal(0, .12), h * .52)], 13); tp = c0[-1]; dr = tp - c0[-2]; dr /= np.linalg.norm(dr); o = [tube(c0, np.interp(np.linspace(0, 1, 13), [0, .35, .8, 1], [.15, .125, .098, .070]), 10, 'wood'), ball(.072, 'wood', 10).move(*tp)]
    for k in range(n): a = k * 2.4 + r.uniform(-.3, .3); e = r.uniform(.25, .9); w = np.array([math.cos(a), math.sin(a), 0]); q = np.array([tp[0], tp[1], 0]) + [math.cos(a) * R * 1.1 * math.cos(e), math.sin(a) * R * 1.1 * math.cos(e), h * .66 + R * 1.2 * math.sin(e)]; b = c0[-3 if k % 2 else -2]; o.append(tube(K.spline([b, tp + dr * .05 + w * .035, tp + (q - tp) * [.42, .42, .46] + [0, 0, .02], q], 10), np.linspace(.062, .018, 10), 7, 'wood')); c = K.shrub(R * r.uniform(.8, 1.05), seed * 10 + k, 22, mat); c = Mesh(np.where(c.P[:, 2:] < 0, c.P * [1, 1, .4], c.P), c.F, c.M, c.names, c.T); o += [c.move(*(q - [0, 0, R * .25])), c.scale(1, 1, -.55).rot('z', 40).move(*(q - [0, 0, R * .22]))]; top += [q + (lambda v: v / np.linalg.norm(v))(r.normal(0, 1, 3)) * [R * .86, R * .86, R * .42] for _ in range(5)] if fruit_m else []
    return join(o) + (join([ball(.055, fruit_m, 7).move(*q) for q in top]) if top else Mesh())
def vine(seed, w=1.8, h=2.8, fl='flower_pink'):
    """壁をはい上るブーゲンビリア。壁は y=0、-y 側に茂る"""
    r = np.random.default_rng(seed); o = []; 
    for j in range(3): c = K.spline([(r.normal(0, .06), -.05, -.3), (r.normal(0, w * .15), -.06, h * .4), ((j - 1) * w * .3 + r.normal(0, .1), -.07, h * .75), ((j - 1) * w * .45, -.08, h)], 12); o.append(tube(c, np.linspace(.035, .012, 12), 5, 'wood')); 
    for k in range(13): z = h * (.18 + .82 * math.sqrt(r.random())); q = r.uniform(.40, .58); o.append(K.shrub(q, seed * 31 + k, 12, 'leaf_green', fl if k % 3 else None).rot('x', 78).scale(1, .42, 1).move(r.uniform(-.5, .5) * w * (z / h) ** 1.3, -.02, z))
    return join(o)
def bench(w=1.4): return box(w, .42, .10, .03, 'wood').move(0, 0, .36) + join([box(.16, .38, .8, .03, 'adobe').move(sx * w * .36, 0, -.44) for sx in (-1, 1)])
def broom(): return tube([(0, 0, .3), (0, .22, 1.4)], .014, 5, 'wood') + lathe([(.02, .0), (.10, .02), (.03, .34), (1e-4, .36)], 9, 'grass_dry', 9, .1).rot('x', -11)
def jars(seed, n=3):
    r = np.random.default_rng(seed); return join([K.pot(r.uniform(.45, .9), int(r.integers(99)), str(r.choice(['terracotta', 'terracotta', 'ceramic_blue', 'ceramic_cream'])), 16).move(.42 * math.cos(k * 2.1), .36 * math.sin(k * 2.1), -.02).tint(r.uniform(-.2, .15)) for k in range(n)])
def date_tray(r): return join([box(1.3, .9, .03, 0, 'rope').move(0, 0, .20), box(1.3, .04, .08, 0, 'wood').move(0, -.45, .18), box(1.3, .04, .08, 0, 'wood').move(0, .45, .18)] + [box(.05, .05, .2, 0, 'wood').move(sx * .55, sy * .38, 0) for sx in (-1, 1) for sy in (-1, 1)]) + heap(r, .4, 'dates', .032, 60, .03, 1.2).scale(1.4, 1, 1).move(0, 0, .22)
def cat(seed=0, mat='fur_white', pose='sit'):
    if pose == 'sit': return F.blob([('ell', (0, .02, .13), (.085, .11, .13)), ('ell', (0, -.05, .30), (.062, .062, .056)), ('cap', (.032, -.045, .34), (.040, -.04, .385), .022, .006), ('cap', (-.032, -.045, .34), (-.040, -.04, .385), .022, .006), ('cap', (.04, -.07, .16), (.04, -.09, .02), .028, .024), ('cap', (-.04, -.07, .16), (-.04, -.09, .02), .028, .024), ('cap', (0, .12, .04), (.16, .10, .03), .024, .016)], .035, .014, mat, pad=.05)
    if pose == 'loaf': return F.blob([('ell', (0, .02, .085), (.10, .17, .085)), ('ell', (.05, -.16, .10), (.06, .06, .052)), ('cap', (.02, -.16, .14), (.012, -.155, .18), .02, .006), ('cap', (.085, -.16, .14), (.092, -.155, .18), .02, .006), ('cap', (0, .17, .04), (-.12, .05, .03), .022, .016)], .035, .014, mat, pad=.05)
    b = [('cap', (0, -.13, .22), (0, .14, .22), .062, .064), ('ell', (0, -.23, .29), (.056, .06, .052)), ('cap', (.03, -.22, .33), (.038, -.215, .37), .02, .006), ('cap', (-.03, -.22, .33), (-.038, -.215, .37), .02, .006), ('cap', (0, .19, .24), (.03, .30, .44), .02, .014)] + [('cap', (sx * .035, y, .18), (sx * .035, y + o, .02), .026, .02) for sx, y, o in ((-1, -.12, -.05), (1, -.12, .03), (-1, .13, .05), (1, .13, -.03))]; return F.blob(b, .035, .014, mat, pad=.05)
def dove(mat='fur_white'): return F.blob([('ell', (0, 0, .11), (.052, .10, .055)), ('ell', (0, -.085, .175), (.032, .036, .032)), ('cap', (0, -.11, .172), (0, -.145, .165), .009, .003), ('cap', (0, .08, .11), (0, .19, .09), .032, .014), ('cap', (.018, 0, .06), (.018, -.01, .0), .008, .008), ('cap', (-.018, 0, .06), (-.018, -.01, .0), .008, .008)], .025, .013, mat, pad=.04)
def flagstone(seed): r = np.random.default_rng(seed); n = 7; a = np.linspace(0, 2 * np.pi, n, endpoint=False) + r.uniform(-.2, .2, n); q = .33 * r.uniform(.82, 1.12, n); o = np.c_[q * np.cos(a) * 1.15, q * np.sin(a)]; m = K.extrude(o, .10, (), 'rock_pale', z=-.06); t = K.extrude(o * .93, .012, (), 'rock_pale', z=.04); return m + t
def trough(): return A.shell(A.rrect(1.8, .62, .1), -.4, .48, .09, (), 'rock_pale', 0, dirt=.1) + box(1.7, .5, .04, 0, 'pool').move(0, 0, .36)
def nets(r):
    o = [tube([(sx * 1.1, 0, -.3), (sx * 1.1, 0, 1.7)], .035, 6, 'wood') for sx in (-1, 1)] + [tube([(-1.15, 0, 1.6), (1.15, 0, 1.6)], .025, 5, 'wood')]; f = lambda x, z: (x, .10 * math.sin(x * 4) * (1 - z / 1.6), z - .10 * math.sin((x + 1.1) / 2.2 * 3 * math.pi) ** 2 * (1 - z / 1.6))
    o += [tube([f(x + (.09 if j % 2 else 0) * 0 + sg * q * .9, 1.6 - q) for q in np.linspace(0, 1.25, 7)], .005, 3, 'rope') for sg in (-1, 1) for j, x in enumerate(np.linspace(-1.05, 1.05, 14)) if -1.15 < x + sg * 1.12 < 1.15 or True and abs(x + sg * 1.12) < 1.2]; return join(o + [ball(.05, 'terracotta', 7).move(x, 0, 1.58) for x in np.linspace(-.9, .9, 6)])
def sundial():
    """日時計: 円い石の盤に金の針、時を刻む12の石"""
    o = [cyl(1.5, .7, 28, 1.45, 'rock_pale', .05, z=-.5), cyl(1.15, .12, 28, 1.12, 'plaster', .03, z=.2), lathe([(1.02, .33), (1.02, .345), (.94, .345), (.94, .33)], 28, 'tile_blue')] + [box(.07, .22, .03, 0, 'gold').move(0, .80, .32).rot('z', 30 * k) for k in range(12)] + [K.extrude(np.array([[-.75, 0], [.55, 0], [.55, .95]]), .06, (), 'gold').rot('x', 90).rot('z', 90).move(-.03, 0, .32)]; return join(o)
def anchor_stack(r): return join([crate(.62, .44, .28).move(0, 0, 0), crate(.62, .44, .28).rot('z', 8).move(.04, .02, .28), crate(.55, .42, .26).rot('z', 40).move(.75, .1, 0), carpet_roll(1.0, .10, 'cloth_stripe').move(.7, .1, .27)]) + fruit(r, 'lemon', .22).move(.05, 0, .56)
def buntings(P, r, step=.55):
    """縄に下げた三角の布と小さな灯り。P: 縄の点列（世界座標）"""
    P = np.asarray(P, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; o = [tube(P, .010, 4, 'rope')]; c = ['cloth_red', 'cloth_saffron', 'cloth_teal', 'cloth_cream', 'cloth_violet', 'cloth_rose']
    for k, s in enumerate(np.arange(step * .6, L[-1] - .1, step)):
        q = np.array([np.interp(s, L, P[:, j]) for j in range(3)]); d = np.array([np.interp(s + .05, L, P[:, j]) for j in range(3)]) - q; a = math.degrees(math.atan2(d[1], d[0]))
        if k % 4 == 3: o.append(K.lantern(.20, 'gold', 'lamp_glow', 5).move(*(q - [0, 0, .21])))
        else: w = .30; m = K.extrude(np.array([[-w / 2, 0], [0, -.36], [w / 2, 0]]), .012, (), c[int(r.integers(6))]).rot('x', 90 + r.uniform(-14, 14)); o.append(m.rot('z', a).move(*q))
    return join(o)

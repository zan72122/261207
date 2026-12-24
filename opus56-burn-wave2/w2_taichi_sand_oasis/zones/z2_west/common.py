"""z2_west 共通: 区画の器、道具、共通の原型。
 経路は等高線追跡と最短路、配置は散布・文法・見通しの判定で起こす。SEED を変えると別の岸になる。"""
import numpy as np, math
import core.kit as K, core.folk as F
from core import terrain as TR
from core.zone import Zone, tint
from zones.z2_west import parts as Q
SEED = 21
Z = Zone('z2_west', seed=SEED); r = Z.r; T = Z.T; W = {}  # W: 世界座標のまま持つ網の束
GX0, GY0, GD = -236., -70., .5; HG = T.height(*np.meshgrid(np.arange(GX0, -14, GD), np.arange(GY0, 290, GD), indexing='ij'))
deg = lambda a: math.degrees(a); face = lambda x, y, tx, ty: deg(math.atan2(ty - y, tx - x)) + 90
def H(x, y):
    """地面の高さ（0.5m 格子の先読み。探索で何万回も呼ぶため）"""
    u, v = (x - GX0) / GD, (y - GY0) / GD; i, j = int(u), int(v); u -= i; v -= j; return float((HG[i, j] * (1 - u) + HG[i + 1, j] * u) * (1 - v) + (HG[i, j + 1] * (1 - u) + HG[i + 1, j + 1] * u) * v)
def P(name, mesh, type=None, **k):
    if name not in Z.protos: Z.proto(name, mesh() if callable(mesh) else mesh, type, **k)
    return name
def world(name, m): W.setdefault(name, []).append(m)  # 世界座標のまま持つ一点もの（綱・敷物・轍・石積み）
def loc(x, y, yaw):
    c, s = math.cos(math.radians(yaw)), math.sin(math.radians(yaw)); return lambda u, v: (x + u * c - v * s, y + u * s + v * c)
def put(name, x, y, yaw=0., **k): Z.put(name, x, y, yaw=yaw, **k); return name
def small(sub, jp, name, x, y, yaw=0., note='', R=2.5, **k): z = Z.put(name, x, y, yaw=yaw, **k); Z.mark('small', f'{sub}/{jp}', x, y, z + .4, R, note)
def rug(x, y, w, d, yaw, mat='carpet', **k): world('rugs', Q.drape(T, x, y, w, d, yaw, .03, mat, seed=int(r.integers(999)), **k))
def steps(p, name='foot', stride=.68, gauge=.20, sc=1., fade=0.):
    """歩いた跡を経路に置く"""
    p = Q.resample(p, stride); g = np.gradient(p, axis=0)
    for i, (x, y) in enumerate(p):
        if r.random() < fade: continue
        a = math.atan2(g[i, 1], g[i, 0]); s = gauge / 2 * (1 if i % 2 else -1); u, v = x - s * math.sin(a), y + s * math.cos(a); n = T.normal(u, v, .3); w = a - math.pi / 2; nx, ny = n[0] * math.cos(w) + n[1] * math.sin(w), -n[0] * math.sin(w) + n[1] * math.cos(w); Z.put(name, u, v, rot=(deg(-math.atan2(ny, n[2])), deg(math.atan2(nx, n[2])), deg(w)), scale=sc * r.uniform(.93, 1.08))
def spline(p, n=60): return K.spline(np.asarray(p, float), n)
def contour(x, y, z0, grade, sgn, L, ds=.7):
    """等高線を追って、わずかに下る水路の道を引く"""
    p = [(x, y)]; s = 0.
    while s < L:
        e = 1.5; gx, gy = (H(x + e, y) - H(x - e, y)) / (2 * e), (H(x, y + e) - H(x, y - e)) / (2 * e); g = math.hypot(gx, gy) + 1e-6; x += -gy / g * ds * sgn; y += gx / g * ds * sgn; s += ds; d = (H(x, y) - (z0 - grade * s)) / g; d = np.clip(d, -.5, .5); x -= gx / g * d; y -= gy / g * d; p.append((x, y))
    p = np.array(p); q = np.pad(p, ((6, 6), (0, 0)), 'edge'); k = np.hanning(13); k /= k.sum(); p[2:-2] = np.stack([np.convolve(q[:, j], k, 'valid') for j in (0, 1)], 1)[2:-2]; return p, z0 - grade * Q.arclen(p)
def route(a, b, cost, box, d=2.):
    """斜度と費用で決まる最短の道"""
    from skimage.graph import route_through_array
    X, Y = np.arange(box[0], box[2], d), np.arange(box[1], box[3], d); G = np.meshgrid(X, Y, indexing='ij'); i = lambda p: (int((p[0] - box[0]) / d), int((p[1] - box[1]) / d)); q, _ = route_through_array(cost(*G), i(a), i(b)); q = np.array(q); p = np.c_[X[q[:, 0]], Y[q[:, 1]]]; k = np.ones(9) / 9; m = np.pad(p, ((4, 4), (0, 0)), 'edge'); return Q.resample(np.stack([np.convolve(m[:, j], k, 'valid') for j in (0, 1)], 1), 1.)
# ---------------------------------------------------------------- 共通の原型
PALM0 = [P(f'palm_n{k}', K.palm(h, SEED + k, fronds=f, lean=l, dates=k == 0), 'tree') for k, (h, f, l) in enumerate([(7.2, 28, .10), (9.0, 26, .22), (5.2, 24, .16), (8.0, 30, .30)])]
PALM1 = [P(f'palm_m{k}', Q.palm_mid(h, SEED + 20 + k, l), 'tree') for k, (h, l) in enumerate([(7.6, .12), (9.6, .20), (6.2, .28), (8.6, .06), (4.4, .1)])]
SPROUT = P('palm_sprout', K.palm(1.3, 5, fronds=16, lod=1, dates=False)); FOOT = P('foot', Q.footprint()); HOOF = P('hoof', Q.footprint(.24, .21, 1, True)); STONE = [P(f'stone{k}', K.rock(.22, k, 2, .35, .7, ['rock', 'rock_pale'][k % 2])) for k in range(4)]
REED = [P(f'reed{k}', K.tuft(1.7 + .3 * k, k, 34, .22, 'reed', .016, .35)) for k in range(3)]; GRASS = [P(f'grass{k}', K.tuft(.42, 7 + k, 26, .6, ['grass_dry', 'reed'][k % 2], .010)) for k in range(4)]; BUSH = [P(f'bush{k}', K.shrub(.55, k, 46, m, f)) for k, (m, f) in enumerate([('leaf_green', 'flower_pink'), ('leaf_silver', None), ('leaf_green', 'flower_white'), ('leaf_silver', 'flower_violet')])]
POT = [P(f'pot{k}', K.pot(h, k, m), 'prop', coll='cylinder') for k, (h, m) in enumerate([(.72, 'terracotta'), (.55, 'terracotta'), (.6, 'ceramic_blue'), (.85, 'adobe_pale')])]; BASK = [P(f'basket{k}', Q.basket(.24, .30, 'rope', f, k), 'prop') for k, f in enumerate(['dates', 'cloth_saffron', None])]
glow = dict(name='glow', type='lamp', pos=(.26, 0, 1.45), size=(.14, .14, .2), interact=dict(pos=(.26, 0, 1.3), action='light')); LAMP = P('lampstand', Q.lampstand(), 'lamp', parts=[glow]); BUCKET = P('bucket', Q.bucket(), 'prop'); LADDER = P('ladder', Q.ladder(4.2), 'prop'); HOE = P('hoe', Q.tool('hoe'), 'prop'); SICKLE = P('sickle', Q.tool('sickle'), 'prop'); BIRD = P('bird', F.bird(.9, .3)); DRYMAT = P('drymat', Q.reedmat(), 'prop'); TRAY = P('tray', Q.tray(), 'prop', parts=[dict(name='pot', type='prop', pos=(0, 0, .09), size=(.3, .2, .15), interact=dict(pos=(0, -.3, .1), action='open'))])
CUSH = [P(f'cushion{k}', Q.cushion(.55, k, m), 'prop') for k, m in enumerate(['cloth_red', 'cloth_teal', 'cloth_saffron', 'carpet'])]; RACK = [P(f'rack{k}', Q.rack(3, 2.6, 1.8, 4), 'prop') for k in range(1)] * 2; FLAG = [P(f'flag{k}', Q.tube([(0, 0, -.6), (0, 0, 5.2)], .045, 8, 'wood') + K.rock(.08, 1, 1, 0, 1.2, 'gold').move(0, 0, 5.28) + K.cloth('flag', 1.9, 1.9, 1.05, m, .012, k).move(.03, 0, 4.0), 'prop') for k, m in enumerate(['cloth_red', 'cloth_saffron', 'cloth_teal'])]
who = lambda n, *a, **k: P('p_' + n, F.person(*a, res=.045, **k), 'character', coll='cylinder'); greet = dict(pos=(0, -.9, 1.2), action='greet'); ANIM = dict(pos=(0, -1.6, 1.4), action='pet')
who('walk_m', 'walk', 'cloth_cream', 'cloth_red', 'skin_c', seed=11, hat='turban', woman=False, prop='staff'); who('jug_w', 'carry_head', 'cloth_teal', 'cloth_cream', 'skin_b', seed=12, woman=True); who('gate_m', 'carry', 'cloth_saffron', 'cloth_cream', 'skin_b', seed=13, hat='turban', woman=False); who('look_w', 'point', 'cloth_rose', 'cloth_violet', 'skin_b', seed=14, woman=True); who('sit_a', 'sit', 'cloth_cream', 'cloth_red', 'skin_c', seed=15, hat='turban', woman=False); who('sit_b', 'sit', 'cloth_violet', 'cloth_saffron', 'skin_b', seed=16, woman=True); who('sit_c', 'sit', 'cloth_teal', 'cloth_cream', 'skin_a', seed=17, hat='hood'); who('child', 'stand', 'cloth_saffron', 'cloth_teal', 'skin_b', h=1.15, seed=18, woman=True); who('child_pt', 'point', 'cloth_red', 'cloth_cream', 'skin_c', h=1.12, seed=19, woman=False, hat='turban'); who('lead_m', 'lead', 'cloth_red', 'cloth_cream', 'skin_c', seed=20, hat='turban', woman=False); who('stand_g', 'stand', 'cloth_cream', 'cloth_teal', 'skin_c', seed=22, hat='hood', prop='staff', woman=False); who('bask_w', 'carry', 'cloth_rose', 'cloth_cream', 'skin_b', seed=23, prop='basket', woman=True)
def man(n, x, y, tx, ty, **k): return Z.put('p_' + n, x, y, yaw=face(x, y, tx, ty), interact=greet, **k)
cam = lambda n, *a, sc=1., **k: P('camel_' + n, F.camel(*a, **k).scale(sc), 'character'); cam('sit', 'sit', 1, False, res=.058); cam('sit_l', 'sit', 2, True, 'camel', 'cloth_red', res=.058); cam('stand', 'stand', 3, True, 'camel', 'carpet', res=.058); cam('dark', 'sit', 4, False, 'fur_dark', res=.058); cam('walk', 'walk', 5, True, 'camel', 'cloth_red', res=.058); cam('walk2', 'walk', 6, True, 'fur_white', 'cloth_teal', res=.058); cam('drink', 'drink', 7, False, 'camel', res=.058); cam('calf', 'drink', 8, False, 'fur_white', res=.058, sc=.55)
def beast(n, x, y, yaw, **k): n = n if n in Z.protos else 'camel_' + n; Z.block(x, y, 2.); return Z.put(n, x, y, yaw=yaw, interact=ANIM, **k)

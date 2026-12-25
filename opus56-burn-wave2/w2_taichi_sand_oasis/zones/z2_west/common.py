"""z2_west 共通: 区画の器、道具、共通の原型。
 経路は等高線追跡と最短路、配置は散布・文法・見通しの判定で起こす。SEED を変えると別の岸になる。"""
import numpy as np, math, json, os
import core.kit as K, core.folk as F
from core import terrain as TR
from core.zone import Zone, tint
from zones.z2_west import parts as Q
SEED = 21
Z = Zone('z2_west', seed=SEED); r = Z.r; T = Z.T; W = {}  # W: 世界座標のまま持つ網の束
GX0, GY0, GD = -236., -70., .5; HG = T.height(*np.meshgrid(np.arange(GX0, -14, GD), np.arange(GY0, 290, GD), indexing='ij'))  # 吹きだまりを盛る前の地面。探索と埋まり具合はこれで決める
# 地面の切り下げ・吹きだまり・重なりの逃がしは物の置き場所から決まるので、前回の build が書いた計画を先に効かせる（食い違えば build.py がやり直す）
PLANF = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'plan.json'); PLAN = json.load(open(PLANF)) if os.path.exists(PLANF) else {}; PLAN = PLAN if isinstance(PLAN, dict) else {}; NEW = dict(cut=[], heap=[]); NUDGE = PLAN.get('nudge', {})
[Z.cut(*q[:7], bool(q[7])) for q in PLAN.get('cut', [])]; [Z.heap(*q) for q in PLAN.get('heap', [])]
def cut(x, y, w, d, z, yaw=0., fade=1., level=False): NEW['cut'].append([round(float(q), 2) for q in (x, y, w, d, z, yaw, fade)] + [int(level)])
def heap(x, y, rx, ry, h, yaw=0.): NEW['heap'].append([round(float(q), 2) for q in (x, y, max(rx, 2.6 * h), max(ry, 2.6 * h), h, yaw)])
def dune(x, y, L, w, h, yaw=196.):
    """風下（yaw）へ尾を引く吹きだまり。砂の面そのものを盛り上げる（中心の山と、風下の低い尾）"""
    c, s = math.cos(math.radians(yaw)), math.sin(math.radians(yaw)); sl = min(.45, math.hypot(H(x + 2, y) - H(x - 2, y), H(x, y + 2) - H(x, y - 2)) / 4); h *= 1 - .9 * sl; L *= 1 + .8 * sl; w *= 1 + .8 * sl; heap(x + c * L * .10, y + s * L * .10, L * .56, w * .66, h, yaw); heap(x + c * L * .62, y + s * L * .62, L * .60, w * .46, h * .34, yaw)
def bank_up(x, y, along, L, h):
    """壁の線に沿って寄せた吹きだまり。along=壁の向き（度）"""
    heap(x, y, L * .5, max(1.7, 3.4 * h), h, along); a = math.radians(along); heap(x + .42 * L * math.cos(a), y + .42 * L * math.sin(a), L * .38, max(1.5, 3. * h), h * .45, along)
_put = Z.put
def nput(name, x, y, z=None, **k):
    """置く。重なりを逃がす量（前回の build が測った dx,dy）があれば足す"""
    d = NUDGE.get(f'{name}#{len(Z.place[name])}')
    if d: z = None if z is None else z + float(Z.h(x + d[0], y + d[1]) - Z.h(x, y)); x, y = x + d[0], y + d[1]
    return _put(name, x, y, z, **k)
Z.put = nput; BEAST = []  # BEAST: らくだの中心
def base(x, y): from scipy.ndimage import map_coordinates; return map_coordinates(HG, [(np.asarray(x, float) - GX0) / GD, (np.asarray(y, float) - GY0) / GD], order=1, mode='nearest')
def trail(p, kind='foot', w=None, s_=None, lanes=1):
    """踏み道・足跡・轍を砂の側に刻む"""
    p = np.asarray(p, float); L = Q.arclen(p)[-1]; a, b = dict(foot=(.8, .15), camel=(1.3, .22), many=(1.6, .75), cart=(1.9, .30), none=(1., .5))[kind]; Z.path(Q.resample(p, 1.5) if L > 6 else p, w or a, s_ or b, None if kind == 'none' else kind, lanes)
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
OB = []  # 踏み道がよける物 (x, y, 半径)
def walk(a, b, *k, **kw):
    """物をよける最短路に踏み道を刻む"""
    a, b = np.asarray(a, float), np.asarray(b, float); lo, hi = np.minimum(a, b) - 14, np.maximum(a, b) + 14; cost = lambda X, Y: 1 + .5 * (np.sin(X * .23 + Y * .17) > .3) + 60. * ((T.channel('water', X, Y) > .02) | (TR.shore(X, Y) < 1.4)) + sum(40 * np.exp(-np.maximum(np.hypot(X - x, Y - y) - q, 0) ** 2 / .8) for x, y, q in OB); p = route(a, b, cost, (*lo, *hi), 1.); trail(np.r_[a[None], p[2:-2], b[None]], *k, **kw)
# ---------------------------------------------------------------- 共通の原型
PALM0 = [P(f'palm_n{k}', K.palm(h, SEED + k, fronds=f, lean=l, dates=k == 0), 'tree') for k, (h, f, l) in enumerate([(7.2, 28, .10), (9.0, 26, .22), (5.2, 24, .16), (8.0, 30, .30)])]
PALM1 = [P(f'palm_m{k}', Q.palm_mid(h, SEED + 20 + k, l), 'tree') for k, (h, l) in enumerate([(7.6, .12), (9.6, .20), (6.2, .28), (8.6, .06), (4.4, .1)])]
SPROUT = P('palm_sprout', K.palm(1.3, 5, fronds=16, lod=1, dates=False)); STONE = [P(f'stone{k}', K.rock(.22, k, 2, .35, .7, ['rock', 'rock_pale'][k % 2])) for k in range(4)]
REED = [P(f'reed{k}', K.tuft(1.7 + .3 * k, k, 34, .22, 'reed', .016, .35)) for k in range(3)]; GRASS = [P(f'grass{k}', K.tuft(.42, 7 + k, 26, .6, ['grass_dry', 'reed'][k % 2], .010)) for k in range(4)]; BUSH = [P(f'bush{k}', K.shrub(.55, k, 46, m, f)) for k, (m, f) in enumerate([('leaf_green', 'flower_pink'), ('leaf_silver', None), ('leaf_green', 'flower_white'), ('leaf_silver', 'flower_violet')])]
POT = [P(f'pot{k}', K.pot(h, k, m), 'prop', coll='cylinder') for k, (h, m) in enumerate([(.72, 'terracotta'), (.55, 'terracotta'), (.6, 'ceramic_blue'), (.85, 'adobe_pale')])]; BASK = [P(f'basket{k}', Q.basket(.24, .30, 'rope', f, k), 'prop') for k, f in enumerate(['dates', 'cloth_saffron', None])]
glow = dict(name='glow', type='lamp', pos=(.26, 0, 1.45), size=(.14, .14, .2), interact=dict(pos=(.26, 0, 1.3), action='light')); LAMP = P('lampstand', Q.lampstand(), 'lamp', parts=[glow]); BUCKET = P('bucket', Q.bucket(), 'prop'); LADDER = P('ladder', Q.ladder(4.2), 'prop'); HOE = P('hoe', Q.tool('hoe'), 'prop'); SICKLE = P('sickle', Q.tool('sickle'), 'prop'); BIRD = P('bird', F.bird(.9, .3)); DRYMAT = P('drymat', Q.reedmat(), 'prop'); TRAY = P('tray', Q.tray(), 'prop', parts=[dict(name='pot', type='prop', pos=(0, 0, .09), size=(.3, .2, .15), interact=dict(pos=(0, -.3, .1), action='open'))])
CUSH = [P(f'cushion{k}', Q.cushion(.55, k, m), 'prop') for k, m in enumerate(['cloth_red', 'cloth_teal', 'cloth_saffron', 'carpet'])]; RACK = [P(f'rack{k}', Q.rack(3, 2.6, 1.8, 4), 'prop') for k in range(1)] * 2; FLAG = [P(f'flag{k}', Q.tube([(0, 0, -.6), (0, 0, 5.2)], .045, 8, 'wood') + K.rock(.08, 1, 1, 0, 1.2, 'gold').move(0, 0, 5.28) + K.cloth('flag', 1.9, 1.9, 1.05, m, .012, k).move(.03, 0, 4.0), 'prop') for k, m in enumerate(['cloth_red', 'cloth_saffron', 'cloth_teal'])]
who = lambda n, *a, **k: P('p_' + n, F.person(*a, res=.047, **k), 'character', coll='cylinder'); greet = dict(pos=(0, -.9, 1.2), action='greet'); ANIM = dict(pos=(0, -1.6, 1.4), action='pet')
who('walk_m', 'walk', 'cloth_cream', 'cloth_red', 'skin_c', seed=11, hat='turban', woman=False, prop='staff'); who('jug_w', 'carry_head', 'cloth_teal', 'cloth_cream', 'skin_b', seed=12, woman=True); who('gate_m', 'carry', 'cloth_saffron', 'cloth_cream', 'skin_b', seed=13, hat='turban', woman=False); who('look_w', 'point', 'cloth_rose', 'cloth_violet', 'skin_b', seed=14, woman=True); who('sit_a', 'sit', 'cloth_cream', 'cloth_red', 'skin_c', seed=15, hat='turban', woman=False); who('sit_b', 'sit', 'cloth_violet', 'cloth_saffron', 'skin_b', seed=16, woman=True); who('sit_c', 'sit', 'cloth_teal', 'cloth_cream', 'skin_a', seed=17, hat='hood'); who('child', 'stand', 'cloth_saffron', 'cloth_teal', 'skin_b', h=1.15, seed=18, woman=True); who('child_pt', 'point', 'cloth_red', 'cloth_cream', 'skin_c', h=1.12, seed=19, woman=False, hat='turban'); who('lead_m', 'lead', 'cloth_red', 'cloth_cream', 'skin_c', seed=20, hat='turban', woman=False); who('stand_g', 'stand', 'cloth_cream', 'cloth_teal', 'skin_c', seed=22, hat='hood', prop='staff', woman=False); who('bask_w', 'carry', 'cloth_rose', 'cloth_cream', 'skin_b', seed=23, prop='basket', woman=True)
def man(n, x, y, tx, ty, **k): return Z.put('p_' + n, x, y, yaw=face(x, y, tx, ty), interact=greet, **k)
cam = lambda n, *a, sc=1., **k: P('camel_' + n, F.camel(*a, **k).scale(sc), 'character'); cam('sit', 'sit', 1, False, res=.062); cam('sit_l', 'sit', 2, True, 'camel', 'cloth_red', res=.062); cam('stand', 'stand', 3, True, 'camel', 'carpet', res=.062); cam('dark', 'sit', 4, False, 'fur_dark', res=.062); cam('walk', 'walk', 5, True, 'camel', 'cloth_red', res=.062); cam('walk2', 'walk', 6, True, 'fur_white', 'cloth_teal', res=.062); cam('drink', 'drink', 7, False, 'camel', res=.062); cam('calf', 'drink', 8, False, 'fur_white', res=.062, sc=.55)
def beast(n, x, y, yaw, **k): n = n if n in Z.protos else 'camel_' + n; BEAST.append((x, y)); Z.block(x, y, 2.); return Z.put(n, x, y, yaw=yaw, interact=ANIM, **k)

"""塩の湖と風の塔: 羽根車つきの風採り塔・塩田・塩の山・小屋・舟・井戸のはねつるべ・石垣"""
import math, numpy as np, core.kit as K, core.folk as F
from core.kit import join, box, cyl, tube, lathe, extrude, rock
from zones.z6_fareast.common import *
from zones.z6_fareast.cliff import win
HUB = lambda h: np.array([0, -4.2, h * .70])
def windtower(seed=0, h=22., w=6.4):
    """風の塔: 先細りの角塔＋四面の羽根板の口＋羽根車の軸受け。正面 -y（風上へ向ける）"""
    r = np.random.default_rng(seed); mt = ['adobe_pale', 'adobe', 'plaster'][seed % 3]; o = [box(w + .5, w + .5, 3.2, .1, mt, z=-3.), box(w, w, h * .74, .18, mt, taper=w * .13)]; hw = lambda z: w / 2 - w * .13 * z / (h * .74); zt = h * .74; tw = 2 * hw(zt)
    o += [box(tw + .9, tw + .9, .5, .08, mt, z=zt - .1), box(tw * .66, tw * .66, h * .22, mat='shade', z=zt + .3), box(tw + .7, tw + .7, .6, .1, mt, z=h * .955), box(tw + .1, tw + .1, .5, .1, mt, z=h * .955 + .55)]
    for k in range(4):
        n = 5; o += [box(.26, tw * .22, h * .225, mat=mt).move((j / (n - 1) - .5) * (tw - .28), -tw / 2 + tw * .11, zt + .3).rot('z', 90 * k) for j in range(n)] + [box(tw - .1, .22, .3, mat=mt).move(0, -tw / 2 + .14, zt + .3 + h * .11).rot('z', 90 * k)] + [slab(np.array([[[-tw / 2 + .2, -tw / 2 + .1, zt + .5 + q], [-tw / 2 + .2, -tw / 2 + .8, zt + .9 + q]], [[tw / 2 - .2, -tw / 2 + .1, zt + .5 + q], [tw / 2 - .2, -tw / 2 + .8, zt + .9 + q]]]), .08, 'wood_dark').rot('z', 90 * k) for q in np.arange(0, h * .2, .8)]
        o += [K.crenel(tw, .9, .6, .3, .3, 'step', mt).move(0, -tw / 2 + .15, h * .955 + 1.05).rot('z', 90 * k)]
        for z in (h * .17, h * .36, h * .54):
            if k == 0 and z > h * .3: continue
            o.append(win(1.0, 1.9, 'arch', 'glass_warm' if r.random() < .7 else 'shade', -.02, cell=.42, fr='plaster_rose' if mt == 'plaster' else 'plaster', b=.16).move(0, -hw(z + .9) - .06, z).rot('z', 90 * k))
        for z in (h * .28, h * .46, h * .64): q = 2 * hw(z); o += [box(q + .24, .24, .30, .04, 'plaster_rose').move(0, -q / 2, z).rot('z', 90 * k)] + [cyl(.09, .9, 6, mat='wood').rot('x', 90).move(x, -hw(z) + .1, z + .9).rot('z', 90 * k) for x in np.linspace(-q * .36, q * .36, 4) if k or z < h * .5]
    H = HUB(h); o += [tube([H + [0, 4.4, .0], H + [0, .1, 0]], .22, 8, 'wood_dark'), bar([-.9, -hw(H[2]) + .2, H[2] - 1.8], [-.1, H[1] + 1.1, H[2] - .28], .22, mat='wood_dark'), bar([.9, -hw(H[2]) + .2, H[2] - 1.8], [.1, H[1] + 1.1, H[2] - .28], .22, mat='wood_dark'), box(.7, .5, .8, .05, 'iron').move(0, H[1] + 1.1, H[2] - .4)]
    dw = w / 2; o += [K.door(1.5, 2.7, 'arch', 'cloth_teal', False, 30).rot('z', 90).move(dw + .02, -.4, 0), K.frame(1.5, 2.7, 'arch', .25, .34, 'plaster').rot('z', 90).move(dw + .1, -.4, 0), K.stairs(2.2, .34, .18, 4, mt).rot('z', 90).move(dw + 1.5, -.4, -.72), decim(K.cloth('awning', 2.8, 2.2, 1., 'cloth_stripe'), .12).rot('z', 90).move(dw, -.4, 3.4)]
    o += [K.moon_finial(2.0, 'gold').move(0, 0, h * .955 + 1.0), K.lantern(1.1, 'copper').move(dw + 1.1, 1.3, 2.4), bar([dw - .1, 1.3, 3.55], [dw + 1.2, 1.3, 3.6], .1, mat='wood_dark')]; return join(o), [dict(name='door', type='door', pos=(dw, -.4, 1.35), size=(.12, 2.7, 1.5), movable=dict(kind='door', axis_pos=(dw, -1.15, 0), axis_dir=(0, 0, 1), angle_deg=95), interact=dict(pos=(dw + 1.4, -.4, 1.), action='open')), dict(name='lamp', type='lamp', pos=(dw + 1.1, 1.3, 2.95), size=(.7, 1.1, .7), interact=dict(pos=(dw + 1.6, 1.3, 1.4), action='light'))]
def rotor(seed=0, R=6.4, n=8, mats=('cloth_cream', 'cloth_cream')):
    """帆布の羽根車。軸は y、中心が原点"""
    o = [lathe([(1e-3, -.55), (.5, -.35), (.55, .35), (1e-3, .5)], 12, 'wood_dark').rot('x', 90)]
    for k in range(n):
        a = 2 * np.pi * k / n; d = np.array([math.cos(a), 0, math.sin(a)]); t = np.array([-math.sin(a), 0, math.cos(a)]); o.append(tube([d * .3, d * R], [.10, .05], 5, 'wood')); s = np.linspace(.16, .97, 9)[:, None]; v = np.linspace(0, 1, 6)[None]; ch = R * .40 * (.35 + .65 * s); P = (d[None, None] * (R * s)[..., None]) + t[None, None] * (ch * v)[..., None] + np.array([0, 1., 0])[None, None] * ((.42 * v + .30 * np.sin(np.pi * v) * np.sin(np.pi * s)) * ch * .8)[..., None]; o += [slab(P, .04, mats[k % len(mats)], .12 * (-1) ** k), rope(d * R * .97 + 0 * t, P[-1, -1], 0, .02, 2, k=3)]
        b = 2 * np.pi * (k + 1) / n; o.append(rope(d * R * .99, np.array([math.cos(b), 0, math.sin(b)]) * R * .99, 0, .03, 2, k=4)); o.append(rope(d * R * .98, [0, -1.3, 0], 0, .02, 2, k=3))
    return join(o + [bar([0, 0, 0], [0, -1.35, 0], .14, mat='wood')])
def saltcone(h=2.2, seed=0):
    r = np.random.default_rng(seed); s = np.linspace(0, 1, 9); m = lathe(np.stack([np.maximum(h * 1.02 * (1 - s) ** .9 * (1 + .05 * np.sin(s * 9)), 1e-3), h * s * .92 - .08], -1), 22, 'salt'); return jitter(m, .07 * h, 1.7, seed) + join([rock(.12 * h * r.uniform(.4, 1), k, 1, .3, .7, 'salt').move(h * 1.0 * math.cos(a), h * 1.0 * math.sin(a), 0) for k, a in enumerate(r.uniform(0, 6.28, 7))])
def saltblocks(n=9, seed=0):
    r = np.random.default_rng(seed); return join([jitter(box(.86, .42, .30, .05, 'salt'), .02, 3, k).rot('z', r.normal(0, 4) + 90 * ((k // 4) % 2)).move((k % 2) * .5 - .25 + r.normal(0, .02), (k % 4 // 2) * .5 - .25, (k // 4) * .31) for k in range(n)]) + box(1.3, 1.3, .08, .02, 'wood', z=-.06)
def saltpan(ins, x0, y0, x1, y1, deep, cell=1.9, seed=1):
    """塩の原: 六角に割れて反った塩の板。割れ目は幅6〜8cm・深さ3cmの本当の溝。原点は塩の面の高さ。ins(x,y)=岸からの内側距離、deep=水の下で板を省く距離"""
    r = np.random.default_rng(seed); R = cell / math.sqrt(3); ni, nj = int((x1 - x0) / cell) + 2, int((y1 - y0) / (1.5 * R)) + 2; I, J = np.meshgrid(np.arange(ni), np.arange(nj), indexing='ij'); cx, cy = x0 + (I + .5 * (J % 2)) * cell, y0 + J * 1.5 * R; d = ins(cx, cy); k = (d > -2.6) & (d < deep); cx, cy, d = cx[k], cy[k], d[k]; n = len(cx); a = math.pi / 6 + np.arange(6) * math.pi / 3
    V = np.stack([cx[:, None] + R * np.cos(a), cy[:, None] + R * np.sin(a)], -1); q = np.round(V * 20) / 20; h = lambda s: np.sin(q[..., 0] * 12.9898 + q[..., 1] * 78.233 + s) * 43758.5453; V = V + (np.stack([h(0) % 1, h(2.1) % 1], -1) - .5) * R * .62  # 角は隣の板と共有したまま揺らす
    C = V.mean(1, keepdims=True); u = V - C; L = np.linalg.norm(u, axis=-1, keepdims=True); low = -.35 * np.clip(-d / 3, 0, 1); tl = r.normal(0, .010, (n, 2)); up = r.uniform(-.006, .010, n); rim = V - u / L * .078; bot = V - u / L * .035; zr = low[:, None] + up[:, None] + .006 + np.einsum('nkj,nj->nk', rim - C, tl); zb = low[:, None] - .032
    P = np.concatenate([np.concatenate([bot, zb[..., None]], -1), np.concatenate([rim, zr[..., None]], -1), np.concatenate([C, (low + up - .012)[:, None, None]], -1)], 1); e = np.arange(6); f = (e + 1) % 6; F = np.concatenate([np.stack([e, f, f + 6], -1), np.stack([e, f + 6, e + 6], -1), np.stack([e + 6, f + 6, 0 * e + 12], -1)]); T = np.repeat(r.normal(0, .09, n), 13).reshape(n, 13); T[:, :6] -= .55
    m = K.Mesh(P.reshape(-1, 3), (F[None] + 13 * np.arange(n)[:, None, None]).reshape(-1, 3), names=['salt'], T=T.ravel())
    s = 2.5; X, Y = np.meshgrid(np.arange(x0, x1 + s, s), np.arange(y0, y1 + s, s), indexing='ij'); D = ins(X, Y); g = K.grid(np.stack([X, Y, -.036 - .35 * np.clip(-D / 3, 0, 1)], -1), mat='salt').tint(-.62); t = g.P[g.F].mean(1); g.F = g.F[ins(t[:, 0], t[:, 1]) > -2.6]; g.M = np.zeros(len(g.F), np.int16); return m + g
def ponds(nx=4, ny=3, w=9., d=6.5, seed=0):
    """塩田: 低い土のあぜで区切った浅い池。水・桃色の濃い塩水・乾いた塩が段階で並ぶ"""
    r = np.random.default_rng(seed); o = []; pk = []
    for i in range(nx + 1): o.append(jitter(box(.7, ny * d + .7, .55, .16, 'adobe_dark', z=-.25), .05, .8, i).move((i - nx / 2) * w, 0, 0))
    for j in range(ny + 1): o.append(jitter(box(nx * w + .7, .7, .55, .16, 'adobe_dark', z=-.25), .05, .8, j + 9).move(0, (j - ny / 2) * d, 0))
    for i in range(nx):
        for j in range(ny):
            k = (i * 2 + j + seed) % 4; c = ((i - (nx - 1) / 2) * w, (j - (ny - 1) / 2) * d); o.append(box(w - .6, d - .6, .12, mat='salt' if k in (1, 2) else 'pool', z=.0).move(*c, 0).tint(-.0)); 
            if k == 1: pk.append(jitter(box(w - 1.3, d - 1.3, .05, mat='ceramic_cream', z=.10), .0, 1.).move(*c, 0))
            if k == 2: o += [saltcone(r.uniform(.5, .8), int(r.integers(99))).move(c[0] + (q - 1) * 2.3, c[1] + r.normal(0, .4), .12) for q in range(3)]
            else: o += [rock(.16, q, 1, .3, .5, 'salt').move(c[0] + r.uniform(-.42, .42) * w, c[1] + s * (d / 2 - .55), .12) for q, s in enumerate((-1, 1, -1, 1))]
    return join(o), join(pk)
def boat(L=5.2):
    """浅い湖の平底舟"""
    u = np.linspace(-1, 1, 15)[:, None]; v = np.linspace(-1, 1, 9)[None]; W = .72 * (1 - np.abs(u) ** 2.6 * .92); P = np.stack([u * L / 2 * np.ones_like(v), W * np.sign(v) * np.abs(v) ** .8, (.52 + .30 * u ** 2) * np.abs(v) ** 2.6 + .22 * u ** 2], -1); return slab(P, .06, 'wood') + join([bar([x, -.60, .42], [x, .60, .42], .26, .05, 'wood_pale') for x in (-1.2, .2, 1.3)]) + bar([-1.9, -.3, .5], [1.7, .5, .62], .05, mat='wood_pale') + K.pot(.5, 2, n=12).move(.8, 0, .10) + rope([L / 2 - .1, 0, .75], [L / 2 + 1.6, .3, .0], .1, .02, 6, k=4)
def sledge(): return join([tube([(-1.2, s * .5, .06), (.9, s * .5, .06), (1.35, s * .5, .35)], .06, 6, 'wood_dark') for s in (-1, 1)] + [bar([x, -.62, .16], [x, .62, .16], .14, .07, 'wood') for x in np.linspace(-1., .9, 6)] + [saltblocks(7, 2).scale(.95).move(-.1, 0, .22), rope([1.35, -.5, .35], [2.7, 0, .05], .1, .02, 6, k=4), rope([1.35, .5, .35], [2.7, 0, .05], .1, .02, 6, k=4)])
def rake(): return bar([0, 0, 0], [0, .5, 1.9], .05, mat='wood_pale') + bar([-.5, 0, .02], [.5, 0, .02], .07, mat='wood') + join([bar([x, 0, .02], [x, -.05, -.18], .035, mat='wood') for x in np.linspace(-.45, .45, 7)])
def racks(seed=0): return join([bar([x, y, -.4], [x, y * .2, 2.1], .09, mat='wood') for x in (-1.6, 1.6) for y in (-.7, .7)] + [bar([-1.8, 0, 2.08], [1.8, 0, 2.08], .09, mat='wood_pale')] + [rake().rot('x', -4).move(x, -.42, .15) for x in (-1.2, -.5, .3, 1.0)])
def shack(seed=0):
    """塩守の小屋"""
    m = K.room(6., 5., 3.3, .35, front=[dict(x=-1.2, z=0, w=1.2, h=2.2), dict(x=1.3, z=1., w=1., h=1.2)], left=[dict(x=0, z=1., w=.9, h=1.1)], right=[dict(x=0, z=1., w=.9, h=1.1)], back=[dict(x=0, z=1., w=.9, h=1.1)], mat=['plaster', 'adobe_pale', 'plaster_sky'][seed % 3], plinth=2.); g = lambda w=.9, h=1.1: win(w, h, 'arch', 'glass_warm', .2, cell=.35, fr='wood_pale', b=.12)
    m = m + g(1., 1.2).move(1.3, -2.5, 1.) + join([g().rot('z', s * 90).move(s * 3., 0, 1.) for s in (-1, 1)]) + g().rot('z', 180).move(0, 2.5, 1.) + K.door(1.2, 2.2, 'arch', 'cloth_teal', False, 40).move(-1.2, -2.2, 0) + K.frame(1.2, 2.2, 'arch', .16, .24, 'wood_pale').move(-1.2, -2.52, 0) + (K.dome(1.7, 'hemi', .9, 20, 'plaster', rings=9).move(.6, .3, 2.5) if seed % 2 else K.badgir(1.3, 2.6, 'adobe_pale').move(1.2, .8, 2.7))
    return m + pots(4, seed + 5).move(2.4, -3.3, 0) + decim(K.cloth('awning', 3.4, 2.4, 1., ['cloth_stripe', 'cloth_teal', 'cloth_rose'][seed % 3]), .11).move(1.1, -2.5, 2.8) + bar([-.5, -4.8, -.5], [-.5, -4.8, 1.9], .09, mat='wood') + bar([2.7, -4.8, -.5], [2.7, -4.8, 1.9], .09, mat='wood')
def well():
    """石組みの井戸とはねつるべ"""
    r = np.random.default_rng(2); o = [lathe([(1.02, -1.), (1.42, -1.), (1.42, .1), (1.30, .82), (1.0, .82), (1.02, -1.)], 24, 'rock_pale'), lathe([(1e-3, -.35), (1.04, -.35)], 20, 'pool')]; o += [box(.46, .34, .24, .05, 'rock').move(0, -1.24, z).rot('z', k * 30 + (15 if j % 2 else 0)).tint(r.uniform(-.25, .2)) for j, z in enumerate((.02, .28, .54)) for k in range(12)]
    p = np.array([2.3, 0, 0]); o += [bar(p + [0, s * .32, -.6], p + [0, s * .10, 2.9], .16, mat='wood') for s in (-1, 1)] + [bar([0, 0, 3.7], [4.9, 0, 1.75], .13, mat='wood_pale'), jitter(rock(.42, 3, 1).move(4.9, 0, 1.6), .02, 2), rope([0, 0, 3.66], [0, 0, 1.25], 0, .025, 3, k=4), K.pot(.5, 3, 'copper', 12).move(0, 0, .80), lathe([(1e-3, 0), (.9, 0), (1.0, .38), (.9, .38), (.8, .12), (1e-3, .12)], 14, 'rock_pale').scale(1.6, .55, 1).move(-2.7, 0, 0), lathe([(1e-3, .27), (.84, .27)], 14, 'pool').scale(1.6, .55, 1).move(-2.7, 0, 0)]; return join(o)
def nomadtent(seed=0):
    r = np.random.default_rng(seed); w, d = r.uniform(7, 9.5), r.uniform(5.5, 7); o = [decim(K.cloth('tent', w, d, 1.25, ['cloth_black', 'cloth_stripe', 'cloth_black'][seed % 3], .03, seed % 3), .10)]; hz = 1.25 * .32
    for sx in (-1, 1):
        for sy in (-1, 0, 1): e = np.array([sx * w / 2, sy * d / 2 * .98, hz + .02]); o += [bar([e[0], e[1], -.4], e, .07, mat='wood'), rope(e, [e[0] + sx * 1.8, e[1] + sy * .9, -.05], 0, .02, 2, k=4), bar([e[0] + sx * 1.8, e[1] + sy * .9, -.3], [e[0] + sx * 1.72, e[1] + sy * .86, .2], .06, mat='wood_dark')]
    o += [box(w * .8, d * .7, .05, mat='carpet', z=.0).move(0, 0, -.02), jitter(box(w * .82, .10, 1.0, .02, 'cloth_red', z=-.05), .04, 1.6).move(0, d * .42, 0), pots(3, seed).move(w * .25, 0, .03), sacks(4, seed).move(-w * .22, .6, .03), K.lantern(.5).move(0, 0, 1.2), cyl(.06, 2.6, 7, mat='wood').move(0, 0, 0)]; return join(o)
def stonewall(Z, pts, x0, y0, z0, h=1.5, seed=0):
    """風よけの石垣: 小石を1つずつ積む。所々崩れる"""
    r = np.random.default_rng(seed); p = resample(pts, .62); o = []; n = len(p)
    for i in range(n):
        top = h * (.55 + .45 * (K._noise(np.array([[p[i, 0], p[i, 1], 0.]]), .5, seed)[0] > -.5)) * min(1, (min(i, n - 1 - i) + 1) / 3); z = 0; g = float(Z.h(*p[i])) - z0
        while z < top: s = r.uniform(.34, .48); o.append(rock(s, int(r.integers(12)), 1, .3, .62, r.choice(['rock', 'rock_pale', 'rock'])).rot('z', r.uniform(0, 360)).move(p[i, 0] - x0 + r.normal(0, .10), p[i, 1] - y0 + r.normal(0, .10), g + z + .08).tint(r.uniform(-.2, .2))); z += s * .62
    return join(o)
def ruintower(w=6.2, h=13., seed=0):
    """崩れた風の塔: 四面の壁が段々に欠け、中の床と梁がむき出し。羽根車の骨が壁にもたれる"""
    r = np.random.default_rng(seed); o = [box(w + .7, w + .7, 3.3, .1, 'adobe', z=-3.1)]; hs = [h * .42, h, h * .72, h * .30]; t = .75
    for k in range(4):
        a, b = hs[(k + 1) % 4], hs[k]; n = 9; u = np.linspace(0, 1, n); top = [(w / 2 - w * q, a * (1 - q) + b * q + (r.uniform(-.7, .7) if 0 < i < n - 1 else 0)) for i, q in enumerate(u)][::1]; top = [(x, max(.8, z)) for x, z in top]; op = [dict(x=0, z=0, w=1.6, h=2.6, kind='arch')] if k == 0 else [dict(x=0, z=2.2, w=1.0, h=1.6, kind='arch')] if min(a, b) > 4.6 else []
        o.append(jitter(wall(w, h, t, op, 'adobe', top=[(x, z) for x, z in top]), .07, .7, k).move(0, -w / 2 + t / 2, 0).rot('z', 90 * k))
    o += [bar([-w / 2 + .3, y, z], [w / 2 - .3, y + .1, z + r.uniform(-.1, .1)], .22, mat='wood_dark') for z, y in ((h * .27, 1.6), (h * .27, .2), (h * .50, 1.9))] + [box(w * .9, w * .42, .16, mat='wood', z=h * .27 + .1).move(0, w * .24, 0)] + [rock(r.uniform(.25, .8), k, 2, .3, .7, 'adobe').move(*(lambda a, d: (d * math.cos(a), d * math.sin(a)))(r.uniform(-2.7, -.3), r.uniform(3.6, 7.5)), .05) for k in range(16)]
    hub = np.array([w / 2 + 2.3, -1.2, 2.5]); 
    for k in range(6): a = k * math.pi / 3 + .3; d = np.array([math.sin(a) * .42, math.cos(a), math.sin(a) * .90]); L = 3.6 if k != 4 else 2.; e = hub + d * L; e[2] = max(e[2], -.15); o.append(tube([hub, e], [.10, .05], 5, 'wood'))
    s = np.linspace(.2, .95, 7)[:, None]; v = np.linspace(0, 1, 5)[None]; a = .3; d = np.array([math.sin(a) * .42, math.cos(a), math.sin(a) * .9]); q = np.array([.42, -.3, .85]); o += [K.jitter(K.grid(hub + d * (3.5 * s)[..., None] + q * (1.1 * v * s)[..., None], mat='cloth_cream'), .05, 2.) if hasattr(K, 'jitter') else slab(hub + d * (3.5 * s)[..., None] + q * (1.1 * v * s)[..., None], .04, 'cloth_cream'), K.lathe([(1e-3, -.4), (.4, -.3), (.4, .3), (1e-3, .4)], 10, 'wood_dark').rot('y', 60).move(*hub)]; return join(o)
def pen(Z, x0, y0, R=7.5, seed=0):
    """石の囲い: 半分はしっかり、口は木の横木"""
    r = np.random.default_rng(seed); t = np.radians(np.linspace(-68, 248, 60)); w = np.stack([x0 + R * (1 + .10 * np.sin(2 * t + 1)) * np.cos(t), y0 + R * .86 * np.sin(t)], -1); z0 = float(Z.h(x0, y0)); m = stonewall(Z, w, x0, y0, z0, 1.25, seed + 5); a, b = w[0] - [x0, y0], w[-1] - [x0, y0]; g = [float(Z.h(*(q + [x0, y0]))) - z0 for q in (a, b)]
    for z in (.45, .95): m = m + bar([*a, g[0] + z], [*b, g[1] + z + .1], .11, mat='wood_pale')
    return m + join([bar([*q, h - .5], [*q, h + 1.35], .16, mat='wood') for q, h in zip((a, b), g)])

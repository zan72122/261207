"""目玉の建物: 月の楼閣・朝の門・青い月の浴場・北の門。設計は人の手、敷地の高さは地面から取る"""
import numpy as np, math
import core.kit as K
from core.kit import Mesh, join, box, cyl, tube, lathe
from zones.z1_town import arch as A, houses as H, stone as ST, props as P
def ring(R0, z, w=.12, h=.10, mat='gold', n=48): return lathe([(R0 - .02, z), (R0 + w * .7, z), (R0 + w, z + h * .3), (R0 + w, z + h * .7), (R0 + w * .7, z + h), (R0 - .02, z + h)], n, mat)
def corbel_deck(R, Rin, z, t=.28, n=20, mat='adobe_pale', nn=48, rot=0.):
    """持ち送りに支えられた張り出しの床。天端が z"""
    o = [lathe([(1e-4, z - t), (R - .10, z - t), (R, z - t + .08), (R, z - .06), (R + .05, z - .04), (R + .05, z), (1e-4, z)], nn, mat).rot('z', rot), lathe([(Rin, z - t - .75), (Rin + .22, z - t - .52), (Rin + .30, z - t - .30), (Rin + .30, z - t + .01), (Rin, z - t + .01)], nn, mat).rot('z', rot)]
    c = K.extrude(np.array([[0, -.95], [.10, -.95], [.30, -.62], [.55, -.42], [max(R - Rin - .12, .6), -.10], [max(R - Rin - .12, .6), .02], [0, .02]]), .16, (), mat).rot('x', 90).move(0, .08, 0); o += [c.move(Rin - .02, 0, z - t).rot('z', 360 * k / n) for k in range(n)]; return join(o)
def balustrade(R, z, h=.85, n=28, mat='plaster', skip=None, a0=0.):
    a = [a0 + 360 * k / n for k in range(n)]; ok = [q for q in a if not (skip and skip(q))]; o = [lathe([(1e-4, 0), (.075, 0), (.045, .10), (.08, h * .38), (.040, h * .62), (.07, h - .10), (.07, h)], 8, mat).move(R, 0, z).rot('z', q) for q in ok]
    for q in ok:
        if skip and skip(q + 360 / n): continue
        u = np.radians(np.linspace(q, q + 360 / n, 4)); 
        for zz, w in ((z + h, .075), (z + .05, .05)): o.append(K.sweep(np.c_[R * np.cos(u), R * np.sin(u), np.full(4, zz)], [(-w, 0), (w, 0), (w, .09), (-w, .09)], mat=mat))
    return join(o)
def crescent(R, w, th, a0, a1, mat='gold', n=48, pw=.8, face=None):
    """xz 平面に立つ三日月。a0..a1 度、中ほどが最も太い。face: 表に貼る飾りの材質"""
    a = np.radians(np.linspace(a0, a1, n)); s = np.linspace(0, 1, n); q = w * np.sin(np.pi * s) ** pw + .02; q0 = R + .15 * w * np.sin(np.pi * s); d = th * (.25 + .75 * np.sin(np.pi * s) ** .6) / 2; pr = np.array([[0, -.7], [.12, -1], [.88, -1], [1, -.7], [1, .7], [.88, 1], [.12, 1], [0, .7]]); r = q0[:, None] + q[:, None] * pr[None, :, 0]; Pn = np.stack([r * np.cos(a)[:, None], d[:, None] * pr[None, :, 1], r * np.sin(a)[:, None]], -1); o = [K.grid(Pn, wrapv=True, mat=mat, flip=True)]
    if face:
        for k in range(3, n - 3, 2):
            c = r[k].mean(); m = lathe([(1e-4, 0), (q[k] * .20, .0), (q[k] * .16, .05), (1e-4, .08)], 6, face).rot('x', 90); o += [m.move(c * math.cos(a[k]), -d[k] + .01, c * math.sin(a[k])), m.scale(1, -1, 1).move(c * math.cos(a[k]), d[k] - .01, c * math.sin(a[k]))]
    return join(o)
def spiral(R, w, z0, z1, a0, a1, mat='adobe_pale', rail='plaster', rise=.20):
    """塔の外を巻く階段。1段ずつの扇形の石＋下の厚み＋手すり＋持ち送り"""
    n = int(round((z1 - z0) / rise)); o = []; da = (a1 - a0) / n
    for k in range(n):
        u = np.radians(np.linspace(a0 + k * da, a0 + (k + 1.12) * da, 4)); q = np.concatenate([np.c_[(R - .05) * np.cos(u), (R - .05) * np.sin(u)], np.c_[(R + w) * np.cos(u), (R + w) * np.sin(u)][::-1]]); h = (z1 - z0) / n; o.append(K.extrude(q, h * 1.02 + .02, (), mat, z=z0 + k * h).tint(.06 * ((k * 7) % 3 - 1))); q2 = (q - 0) * 1.; o.append(K.extrude(q2, .32, (), mat, z=z0 + k * h - .30).tint(-.08))
        if k % 2 == 0: um = math.radians(a0 + (k + .5) * da); o.append(lathe([(1e-4, 0), (.055, 0), (.035, .1), (.055, .42), (.035, .7), (.05, .82)], 6, rail).move((R + w - .09) * math.cos(um), (R + w - .09) * math.sin(um), z0 + (k + 1) * h))
        if k % 4 == 2 and k > 5: um = a0 + (k + .5) * da; o.append(K.extrude(np.array([[0, -1.0], [.12, -1.0], [w * .9, -.22], [w * .9, 0], [0, 0]]), .20, (), mat).rot('x', 90).move(R - .03, .10, z0 + k * h - .28).rot('z', um))
    s = np.linspace(0, 1, n * 2); um = np.radians(a0 + s * (a1 - a0)); o.append(tube(np.c_[(R + w - .09) * np.cos(um), (R + w - .09) * np.sin(um), z0 + s * (z1 - z0) + .98], .055, 7, rail)); return join(o)
def frieze(R, z, h, a='tile_blue', b='gold', n=None, poly=None):
    """瑠璃の帯: 薄い釉薬板を1枚ずつ並べ、上下を金で押さえる"""
    n = n or int(2 * np.pi * R / .42); w = 2 * np.pi * R / n * .93; o = [ring(R, z - .06, .07, .06, b), ring(R, z + h, .07, .06, b)] if not poly else []
    for k in range(n): o.append(box(w, .05, h - .02, 0, a).move(0, -R - .012, z + .01).rot('z', 360 * k / n)); o.append(box(w * .42, .03, w * .42, 0, b).rot('y', 45).move(0, -R - .04, z + h / 2 - w * .2).rot('z', 360 * k / n))
    return join(o)
def moon_tower(g, seed=0):
    """月の楼閣: 八角の壇／円い胴を巻く外階段／瑠璃の帯／張り出しの回廊／八角の間／風の抜ける柱の間／瑠璃瓦の丸屋根を大きな三日月が抱く"""
    b = H.Bld(seed, g); r = b.r; L = {}; zd = 1.9; PR = 6.0; am = 'adobe_pale'; pm = 'plaster'; sa = -80.  # 正面（段）の方位
    gz = float(min(0, np.min(g(PR * np.cos(np.linspace(0, 6.3, 24)), PR * np.sin(np.linspace(0, 6.3, 24))))))
    p = A.ngon(PR, 8, sa); ops = [dict(s=p.at(k, u), z=.25, w=1.05, h=1.25, kind='keel') for k in range(1, 8) for u in (-1.35, 0, 1.35)]; b.add(A.shell(p, gz - 1.2, zd, .55, ops, am, .05, coping=.0, dirt=.3)); b.add(A.slab(p, zd, .02, am, .3, .9))
    for q in ops: b.add(A.fix(p, q['s'], q['z'], K.pane(1.04, 1.24, 'keel', .06, 'plaster_sky').move(0, .34, 0) + K.frame(1.05, 1.25, 'keel', .07, .07, pm).move(0, -.02, 0) + K.pot(.55, int(r.integers(9)), str(r.choice(['ceramic_blue', 'terracotta'])), 12).move(0, .10, 0), .05))
    b.add(balustrade(PR - .12, zd, .75, 40, pm, lambda q: abs((q - sa + 180) % 360 - 180) < 14).warp(lambda P_: _oct(P_, PR - .12, sa)))
    n = 10; b.add(K.stairs(2.5, .34, zd / n, n, 'rock_pale', 2.6).move(0, -PR - n * .34 + .05, 0).rot('z', sa + 90)); 
    for sg in (-1, 1): b.add((box(.45, 3.6, 2.6, .06, am, z=-2.0).move(sg * 1.48, -PR - 1.75, 0) + box(.60, .60, 1.0, .06, pm).move(sg * 1.48, -PR - 3.4, .3) + K.dome(.30, 'onion', .8, 14, 'gold', rings=9).move(sg * 1.48, -PR - 3.4, 1.3)).rot('z', sa + 90))
    # 円い胴
    R1 = 3.75; z1 = 7.5; c = A.circle(R1, 8, sa); ops = [dict(s=c.at(0), z=zd, w=1.35, h=2.5, kind='keel')] + [dict(s=c.at(k), z=zd + (1.0 if k % 2 else 1.3), w=1.15 if k % 2 else .8, h=2.2 if k % 2 else 1.5, kind='keel') for k in range(1, 8)] + [dict(s=c.at(k, 1.45), z=zd + 3.05, w=.42, h=.62, kind='pointed', n=5) for k in range(8)]
    b.add(A.shell(c, zd - .05, z1, .40, ops, pm, .022, dirt=.2)); b.door(c, ops[0]['s'], zd, 1.35, 2.5, 'keel', 'copper', 0, False, False); b.window(c, ops[0]['s'] - 1.45, zd + 1.2, .5, 1.0, 'pointed', 'glass_warm', 'lattice', .022) if False else None
    for q in ops[1:8]: b.window(c, q['s'], q['z'], q['w'], q['h'], 'keel', 'glass_warm', 'lattice', .02, 'wood_dark')
    for q in ops[8:]: b.window(c, q['s'], q['z'], q['w'], q['h'], 'pointed', 'glass_teal', 'slit', .02)
    for k in (0,): b.lamp(c, c.at(0, 1.0), zd + 2.3, .6); b.lamp(c, c.at(0, -1.0), zd + 2.3, .6)
    b.add(frieze(R1 - .105, z1 - 1.72, .50)); b.add(ring(R1 + .02, zd, .16, .22, am)); b.add(spiral(R1 - .06, 1.02, zd, z1 - .02, sa - 30, sa - 243)); b.add(corbel_deck(5.05, R1 - .13, z1, .26, 20, am)); skip = lambda q: abs((q - sa + 243 + 180) % 360 - 180) < 9; b.add(balustrade(4.92, z1, .80, 36, pm, skip))
    # 八角の間
    R2 = 2.75; z2 = 12.0; q8 = A.ngon(R2, 8, sa); ops = [dict(s=q8.at(k), z=z1 + (0 if k in (1, 5) else .95), w=.95, h=2.15 if k in (1, 5) else 1.75, kind='horseshoe') for k in range(8) if k not in (0, 7)] + [dict(s=q8.at(k), z=z1 + 3.35, w=.62, h=.62, kind='round') for k in range(8)] + [dict(s=q8.at(k), z=z1 + .95, w=1.0, h=1.4, kind='rect') for k in (0, 7)]; b.add(A.shell(q8, z1 - .05, z2, .34, ops, 'plaster_lilac', .012, dirt=.1))
    for q in ops[:6]: (b.door(q8, q['s'], z1, q['w'], q['h'], 'horseshoe', 'copper', 0, False, False) if q['z'] == z1 else b.window(q8, q['s'], q['z'], q['w'], q['h'], 'horseshoe', 'glass_warm', 'lattice', .012, 'wood_dark'))
    for q in ops[6:14]: b.add(A.fix(q8, q['s'], q['z'], K.pane(.6, .6, 'round', .03, 'glass_rose').move(0, .16, 0) + K.lattice(.62, .62, .12, .03, .04, 'diamond', 'gold', 'round').move(0, .05, 0) + K.frame(.62, .62, 'round', .06, .10, 'gold'), .012))
    for k in (0, 7): H.bay(b, q8, q8.at(k), z1 + .82, 1.55, 1.95, .012, 'wood_dark')
    for k in range(8): b.add(lathe([(1e-4, 0), (.16, 0), (.16, .12), (.10, .2), (.09, 4.0), (.15, 4.12), (.15, 4.3), (1e-4, 4.3)], 10, 'plaster').move((R2 / math.cos(math.pi / 8)) * math.cos(math.radians(sa + 22.5 + 45 * k)), (R2 / math.cos(math.pi / 8)) * math.sin(math.radians(sa + 22.5 + 45 * k)), z1))
    b.add(corbel_deck(3.75, R2 - .02, z2, .24, 16, am, 8, sa + 22.5)); b.add(balustrade(3.52, z2, .70, 32, 'gold', None, sa + 22.5).warp(lambda P_: _oct(P_, 3.42, sa)))
    # 柱の間（風が抜ける）
    R3 = 2.45; z3 = 15.5; c3 = A.circle(R3, 8, sa + 22.5); b.add(A.shell(c3, z2, z3, .26, [dict(s=c3.at(k), z=z2 + .02, w=1.42, h=2.75, kind='horseshoe', n=13) for k in range(8)], pm, 0., dirt=.05)); b.add(frieze(R3, z3 - .52, .36, 'tile_turq'))
    for k in range(8): b.add(K.column(1.9, .11, 'gold', 10).move(R3 + .10, 0, z2).rot('z', sa + 45 * k))
    b.add(cyl(.42, .30, 16, mat='gold').move(0, 0, z2)).add(lathe([(1e-4, 0), (.30, .05), (.46, .30), (.50, .55), (.40, .85), (.18, 1.05), (1e-4, 1.1)], 16, 'lamp_glow').move(0, 0, z2 + .34)).add(join([tube([(.20 * math.cos(a), .20 * math.sin(a), z2 + .28), (.56 * math.cos(a), .56 * math.sin(a), z2 + .85), (.16 * math.cos(a), .16 * math.sin(a), z2 + 1.5)], .02, 5, 'gold') for a in np.arange(8) * math.pi / 4])); b.parts.append(dict(name='moon_lamp', type='lamp', pos=(0, 0, z2 + .9), size=(1.1, 1.2, 1.1), interact=dict(pos=(0, 0, z2 + .9), action='light')))
    b.add(corbel_deck(3.0, R3 - .02, z3 + .22, .20, 24, am)); b.add(ring(2.95, z3 + .22, .08, .16, 'gold'))
    # 丸屋根（瑠璃瓦は別の原型で色を付ける）
    Rd = 2.5; pr = K.spline(K.DOMES['onion'], 60); pr[:, 0] = np.maximum(pr[:, 0], 0) * Rd; pr[:, 1] = pr[:, 1] * Rd * .98; zt = z3 + .35; L['tiles'] = A.scales(pr[1:-3], 46, ('pool',), 26, .035, seed).move(0, 0, zt); L['core'] = lathe(np.c_[pr[:, 0] * .985 + 1e-4, pr[:, 1]], 40, 'pool').move(0, 0, zt)
    for k in range(8): a = math.radians(sa + 45 * k); b.add(tube(np.c_[(pr[2:-3, 0] + .035) * math.cos(a), (pr[2:-3, 0] + .035) * math.sin(a), pr[2:-3, 1] + zt], .04, 6, 'gold'))
    b.add(K.moon_finial(1.5).move(0, 0, zt + pr[-1, 1] - .12))
    # 丸屋根を抱く大きな三日月と、先に吊った星の灯
    zc = zt + 1.95; Rc = 3.35; yc = 3.30; th = lambda q: math.radians(q); M_ = [crescent(Rc, 1.15, .62, 112, 338, 'gold', 64, .85, 'tile_turq').move(0, 0, zc)]; e = np.array([Rc * math.cos(th(113)), 0, zc + Rc * math.sin(th(113))]); M_ += [tube([e, e - [0, 0, .62]], .014, 4, 'gold'), star(.36).move(*(e - [0, 0, .98]))]
    M_ += [lathe([(1e-4, 0), (.55, 0), (.55, .12), (.34, .25), (.22, .7), (.30, zc - Rc - .95 - z2), (1e-4, zc - Rc - .95 - z2)], 16, 'gold').move(-.2, 0, z2)] + [tube([(x, .0, zq), (x * .55, -.75, z3 + .15)], .055, 6, 'gold') for x, zq in ((-3.0, zc - 2.3), (2.75, zc - 2.05))]
    ry = 90 + sa + 14; ca, sn = math.cos(math.radians(0)), math.sin(math.radians(0)); b.add(join(M_).move(0, yc, 0).rot('z', 14)); q = math.radians(14); sp_ = (e[0] * math.cos(q) - yc * math.sin(q), e[0] * math.sin(q) + yc * math.cos(q), zc + Rc * math.sin(th(113)) - .98); b.parts.append(dict(name='star_lamp', type='lamp', pos=sp_, size=(.7, .7, .3), interact=dict(pos=sp_, action='light')))
    # 脇の小塔（東）: 回廊から立ち上がる
    tx, ty = 4.0 * math.cos(math.radians(2)), 4.0 * math.sin(math.radians(2)); Rt = 1.12; ct = A.circle(Rt, 6, sa); ops = [dict(s=ct.at(k), z=1.0 + 1.55 * j + .25 * (k % 2), w=.36, h=.85, kind='pointed', n=5) for k in range(6) for j in range(3)]; t = H.Bld(seed + 3); t.add(A.shell(ct, 0, 6.0, .2, ops, 'plaster_rose', .012, dirt=.08)); 
    for q in ops: t.window(ct, q['s'], q['z'], q['w'], q['h'], 'pointed', 'glass_warm' if r.random() < .6 else 'shade', 'slit', .012)
    t.add(lathe([(1e-4, -3.1), (.10, -3.0), (.16, -2.6), (.45, -1.9), (.62, -1.25), (.98, -.7), (1.05, -.3), (1.22, -.1), (1.22, .06), (1.10, .10)], 24, 'plaster_rose')); t.add(ring(Rt - .02, 2.0, .10, .12, 'gold', 24)).add(ring(Rt - .04, 4.0, .10, .12, 'gold', 24)).add(lathe([(Rt - .08, 5.8), (Rt + .30, 6.05), (Rt + .32, 6.18), (1e-4, 6.2)], 24, am)); sp = K.spline(np.array(K.DOMES['spire']) * [1.28, .80], 40); L['rose'] = (A.scales(sp[1:-4], 22, ('tile_rose',), 20, .03, seed + 1) + lathe(np.c_[sp[:, 0] * .97 + 1e-4, sp[:, 1]], 24, 'tile_rose')).move(tx, ty, z1 + 6.18); t.add(K.moon_finial(.8).move(0, 0, 6.18 + 3.45)); b.nw += 0
    for m in t.m: b.add(m, tx, ty, z1)
    for q in t.parts: q = dict(q, name='turret_' + q['name'], pos=(q['pos'][0] + tx, q['pos'][1] + ty, q['pos'][2] + z1)); b.parts.append(q)
    # 垂れ幕と灯りの綱
    for a, m in ((sa + 26, 'cloth_violet'), (sa - 26, 'cloth_violet'), (sa + 78, 'cloth_saffron')): b.add((A.cloth('curtain', .95, .35, 3.3, m, 1, 3) + K.tube([(-.55, 0, 0), (.55, 0, 0)], .03, 6, 'gold')).move(0, -5.16, z1 - .30).rot('z', a + 90))
    for a0, rr2 in ((sa + 38, 9.4), (sa - 72, 8.4)):
        u = math.radians(a0); q = np.linspace(0, 1, 15); P0 = np.array([3.6 * math.cos(u), 3.6 * math.sin(u), z2 + .35]); gx, gy = rr2 * math.cos(u), rr2 * math.sin(u); P1 = np.array([gx, gy, float(g(gx, gy)) + 3.0]); c_ = P0 + (P1 - P0) * q[:, None] - np.c_[0 * q, 0 * q, 1.3 * np.sin(np.pi * q)]; b.add(P.buntings(c_, r, .6)).add(tube([(gx, gy, float(g(gx, gy)) - .5), (gx * 1.01, gy * 1.01, P1[2] + .15)], .06, 7, 'wood'))
    # 裾の砂・繕い
    for k in range(5): b.add(A.fix(p, p.at(int(r.integers(1, 8)), r.choice([-.67, .67]) + r.uniform(-.06, .06)), 1.72, A.stain(r, .16, 1.1), .05)); b.add(A.fix(c, c.at(int(r.integers(1, 8)), 1.4), zd + r.uniform(.4, 1.5), A.bricks(r, .4, .28) if k % 2 else A.patch(r, .45, .3, 'adobe_pale'), .022))
    b.top = zt + pr[-1, 1] + 1.4; b.zd = zd; b.deck = [(zd, 4.9), (z1, 4.4), (z2, 3.0)]; return b, L
def star(R): 
    a = np.linspace(0, 2 * np.pi, 11)[:-1] + np.pi / 2; q = np.where(np.arange(10) % 2 == 0, R, R * .45); o = np.c_[q * np.cos(a), q * np.sin(a)]; V = np.r_[np.c_[o, np.zeros(10)], [[0, 0, R * .32], [0, 0, -R * .32]]]; i = np.arange(10); j = (i + 1) % 10; return Mesh(V, np.r_[np.c_[i, j, np.full(10, 10)], np.c_[j, i, np.full(10, 11)]], names=['star_glow']).rot('x', 90) + K.tube(np.r_[np.c_[o, np.zeros(10)], [[*o[0], 0]]], .02, 5, 'gold').rot('x', 90)
def _oct(P_, R, sa):
    a = np.degrees(np.arctan2(P_[:, 1], P_[:, 0])); d = (a - sa + 22.5) % 45 - 22.5; k = 1 / np.cos(np.radians(d)); return np.c_[P_[:, :2] * k[:, None], P_[:, 2]]
def dawn_gate(g, seed=0):
    """朝の門: まん丸の開口に朝焼け色の迫石を巡らせ、上に半分昇った金の日輪"""
    b = H.Bld(seed, g); r = b.r; R = 2.05; W = 6.6; cz = 1.95; H0 = 5.0; m = 'adobe_pale'; a = np.linspace(0, 2 * np.pi, 41)[:-1]; gz = -1.6
    a = np.linspace(math.asin(-(cz + .02) / R) + 1e-3, np.pi - math.asin(-(cz + .02) / R) - 1e-3, 36); hole = np.c_[R * np.cos(a), cz + R * np.sin(a)]; top = [[W / 2, H0 - .55]] + [[x, H0 - .55 + 1.05 * math.cos(x / (W / 2) * math.pi / 2) ** .8] for x in np.linspace(W / 2 - .3, -W / 2 + .3, 19)] + [[-W / 2, H0 - .55]]
    o = np.array([[-W / 2, gz], [W / 2, gz]] + top); w = K.extrude(o, 1.15, [hole], m).rot('x', 90).move(0, .575, 0); V, F_ = A.subdiv(w.P, w.F, lambda c, e: (e ** 2).sum(-1) > .5 ** 2); b.add(A.weld(Mesh(V, F_, names=[m], T=-.22 * np.exp(-np.clip(V[:, 2], 0, 9) / .5))))
    n = 26; cols = ['plaster_saffron', 'plaster_rose', 'plaster', 'plaster_rose']; a0, a1 = -52, 232
    for k in range(n): am = math.radians(a0 + (a1 - a0) * (k + .5) / n); hw = math.radians((a1 - a0) / n) / 2 * .95; q = np.array([[r_ * math.cos(am + s * hw), r_ * math.sin(am + s * hw)] for r_, s in ((R - .04, -1), (R + .52 + .08 * (k % 2), -1), (R + .52 + .08 * (k % 2), 1), (R - .04, 1))]) + [0, cz]; b.add(K.extrude(q, 1.32, (), cols[k % 4]).rot('x', 90).move(0, .66, 0).tint(r.uniform(-.1, .08)))
    for sy in (-1, 1): t = np.linspace(a0, a1, 44); b.add(tube(np.c_[(R + .68) * np.cos(np.radians(t)), np.full(44, sy * .60), cz + (R + .68) * np.sin(np.radians(t))], .05, 6, 'gold')); b.add(join([lathe([(1e-4, 0), (.12, 0), (.10, .05), (1e-4, .08)], 8, 'tile_turq').rot('x', 90).move((R + .92) * math.cos(math.radians(q)), 0, cz + (R + .92) * math.sin(math.radians(q))) for q in np.arange(12, 170, 11.2)]).scale(1, -sy, 1).move(0, sy * .575, 0))
    zs = H0 + .35  # 日輪
    sun = [K.extrude(np.c_[1.02 * np.cos(np.linspace(0, np.pi, 25)), 1.02 * np.sin(np.linspace(0, np.pi, 25))], .34, (), 'gold').rot('x', 90).move(0, .17, 0), K.extrude(np.c_[.70 * np.cos(np.linspace(0, np.pi, 21)), .70 * np.sin(np.linspace(0, np.pi, 21))], .46, (), 'plaster_saffron').rot('x', 90).move(0, .23, 0)]
    for k in range(9): q = 180 * (k + .5) / 9; L = 1.0 if k % 2 == 0 else .62; sun.append(K.extrude(np.array([[.90, -.15], [1.12, -.15], [1.14 + L, 0], [1.12, .15], [.90, .15]]), .16, (), 'gold').rot('x', 90).move(0, .08, 0).rot('y', -q))
    e = np.radians(np.linspace(-4, 184, 40)); sun += [tube(np.c_[1.30 * np.cos(e), np.full(40, .10), 1.30 * np.sin(e)], .045, 7, 'gold'), tube(np.c_[1.03 * np.cos(e), np.full(40, -.17), 1.03 * np.sin(e)], .04, 7, 'gold'), tube(np.c_[1.03 * np.cos(e), np.full(40, .17), 1.03 * np.sin(e)], .04, 7, 'gold')]
    b.add(join(sun).move(0, 0, zs)).add(box(3.0, 1.3, .22, .06, m).move(0, 0, zs - .2))
    for sg in (-1, 1):  # 円い控え塔
        c = A.circle(1.28, 6, -90); ops = [dict(s=c.at(0), z=2.6, w=.5, h=1.0, kind='pointed'), dict(s=c.at(3), z=2.6, w=.5, h=1.0, kind='pointed'), dict(s=c.at(1 if sg > 0 else 5), z=1.2, w=.42, h=.8, kind='pointed')]; x = sg * (W / 2 + .75); s = H.Bld(seed + 5 + sg); s.add(A.shell(c, gz, 5.3, .3, ops, m, .035, coping=.0, dirt=.3)); s.nw = 10 * (sg + 1)
        for q in ops: s.window(c, q['s'], q['z'], q['w'], q['h'], 'pointed', 'glass_warm', 'lattice', .035)
        s.add(lathe([(1.05, 5.1), (1.34, 5.32), (1.34, 5.55), (1.16, 5.60), (1.16, 5.75), (1e-4, 5.76)], 26, m)).add(A.weld(K.dome(1.10, 'pointed', .82, 24, 'plaster_saffron', 10, .05, 11)).move(0, 0, 5.72)).add(K.moon_finial(.62).move(0, 0, 7.05)).add(frieze(1.12, 4.55, .34, 'tile_turq', 'gold', 14)); s.lamp(c, c.at(0, -.0) , 2.35, .5); s.parts[-1]['name'] = 'lamp%d' % (sg + 1)
        s.add(A.fix(c, c.at(5 if sg > 0 else 1), 1.0, A.bricks(r, .4, .4), .035)).add(A.fix(c, c.at(0, .3), 1.6, A.patch(r, .4, .3, 'plaster'), .035))
        for q in s.m: b.add(q, x, 0, 0)
        for q in s.parts: q = dict(q, pos=(q['pos'][0] + x, *q['pos'][1:])); q.pop('interact', None) if False else None; b.parts.append(q if not q.get('interact') else dict(q, interact=dict(pos=q['pos'], action='light')))
    b.add(tube([(0, 0, cz + R), (0, 0, cz + R - .5)], .014, 4, 'iron')).add(K.lantern(.72, 'gold', 'lamp_glow', 10).move(0, 0, cz + R - 1.25)); b.parts.append(dict(name='gate_lamp', type='lamp', pos=(0, 0, cz + R - .85), size=(.45, .72, .45), interact=dict(pos=(0, 0, cz + R - .9), action='light')))
    for sg in (-1, 1): b.add(tube([(sg * .55, 0, cz + R - .08), (sg * .55, 0, cz + R - .55)], .010, 4, 'iron')).add(K.lantern(.40, 'copper', 'lamp_glow', 6).move(sg * .55, 0, cz + R - .98))
    b.add(ST.sill(4.4, 2.4, r)); b.top = zs + 2.1; return b
def bath(g, T, world, seed=0):
    """青い月の浴場: 大小の丸屋根の群れ、星形の明かり採り、深い玄関、湯釜の煙突と薪"""
    b = H.Bld(seed, g); r = b.r; L = {}; W, D, h = 9.2, 7.2, 3.3; p = A.rrect(W, D, .4); bt = .02; m = 'plaster'; gz = min(0., float(np.min(g(*p.C(np.linspace(0, p.L, 40)).T))))
    ops = [dict(s=p.at('front', u), z=1.0, w=.72, h=1.35, kind='keel') for u in (-3.6, -2.5, 2.5, 3.6)] + [dict(s=p.at('right', u), z=1.05, w=.72, h=1.35, kind='keel') for u in (-2.3, -.8, .8, 2.3)] + [dict(s=p.at('left', u), z=1.6, w=.6, h=.9, kind='keel') for u in (-2.2, 0.)] + [dict(s=p.at('back', u), z=1.7, w=.6, h=.9, kind='keel') for u in (-3, -1, 1)] + [dict(s=p.at('left', 2.2), z=0, w=1.0, h=2.0, kind='arch')]
    b.add(A.shell(p, gz - 1., h + .55, .36, ops, m, bt, coping=.05)); b.add(A.slab(p, h, .06, m)).add(A.slab(p, .02, .2, 'tile_turq', .1))
    for q in ops[:-1]: b.window(p, q['s'], q['z'], q['w'], q['h'], 'keel', 'glass_teal' if r.random() < .5 else 'glass_warm', 'lattice', bt, 'wood_dark')
    b.door(p, ops[-1]['s'], 0, 1.0, 2.0, 'arch', 'wood_dark')
    for sd in ('front', 'right', 'back', 'left'):
        w = p.width(sd); n = int(w / .40)
        for k in range(n): u = (k + .5 - n / 2) * w / n; b.add(A.fix(p, p.at(sd, u), h - .42, box(w / n * .94, .05, .40, 0, 'tile_blue' if k % 2 else 'tile_turq').move(0, -.012, 0) + box(.12, .03, .12, 0, 'gold').rot('y', 45).move(0, -.05, .12), bt))
        b.add(A.fix(p, p.at(sd), h + .02, box(w, .14, .07, 0, 'gold').move(0, -.02, 0), bt)).add(A.fix(p, p.at(sd), h - .50, box(w, .10, .06, 0, 'gold').move(0, -.01, 0), bt)).add(A.fix(p, p.at(sd), h + .52, K.crenel(w - .2, .42, .46, .30, .24, 'round', m).move(0, .18, 0), bt))
    # 玄関（奥行きのある大きなくぼみ）
    PW, PH, PDp = 3.0, 4.75, 1.5; b.add(K.wall(PW, PH, .34, [dict(x=0, z=0, w=1.9, h=3.6, kind='keel', n=16)], 'plaster_sky', [(PW / 2, PH), (.5, PH), (0, PH + .55), (-.5, PH), (-PW / 2, PH)]).move(0, -D / 2 - PDp + .17, 0)); b.add(join([box(.34, PDp, PH - .3, 0, 'plaster_sky').move(sg * (PW / 2 - .17), -D / 2 - PDp / 2 + .1, 0) for sg in (-1, 1)] + [box(PW - .1, PDp, .22, 0, 'plaster_sky').move(0, -D / 2 - PDp / 2 + .1, PH - .55), box(PW + .1, PDp + .1, 1.9, 0, 'rock_pale', z=-1.88).move(0, -D / 2 - PDp / 2, 0), box(PW - .6, .2, PH - .5, 0, 'plaster').move(0, -D / 2 - .06, 0)]))
    for k in range(18): q = 180 * (k + .5) / 18; b.add(box(.20, .07, .26, 0, ['tile_blue', 'plaster_saffron'][k % 2]).move(0, 0, 1.02).rot('y', 90 - q).move(0, -D / 2 - PDp - .02, 2.45)) if k not in () else None
    for sg in (-1, 1): b.add(join([box(.24, .06, .30, 0, ['tile_blue', 'tile_turq'][k % 2]).move(sg * 1.22, -D / 2 - PDp - .02, .15 + .33 * k) for k in range(13)])).add(box(.05, .05, 4.4, 0, 'gold').move(sg * 1.40, -D / 2 - PDp - .02, .1)); b.add(K.lantern(.5, 'gold').move(sg * .55, -D / 2 - .75, 2.9)).add(tube([(sg * .55, -D / 2 - .75, 3.38), (sg * .55, -D / 2 - .75, 4.2)], .01, 4, 'iron')); b.parts.append(dict(name=f'plamp{(sg+1)//2}', type='lamp', pos=(sg * .55, -D / 2 - .75, 3.15), size=(.3, .5, .3), interact=dict(pos=(sg * .55, -D / 2 - .75, 3.1), action='light')))
    dp = A.rrect(2.4, .1, .04); b.add(H.door_leaf(1.3, 2.3, 'keel', 'copper').move(0, -D / 2 - .18, 0)).add(K.frame(1.3, 2.3, 'keel', .12, .14, 'gold').move(0, -D / 2 - .2, 0)); b.parts.append(dict(name='gate', type='door', pos=(0, -D / 2 - .2, 1.15), size=(1.3, 2.3, .1), movable=dict(kind='door', axis_pos=(-.65, -D / 2 - .2, 0), axis_dir=(0, 0, 1), angle_deg=95), interact=dict(pos=(0, -D / 2 - .8, 1.1), action='open')))
    b.add(box(PW + .3, .5, .6, .03, 'rock_pale', z=-.72).move(0, -D / 2 - PDp - .25, 0)).add(box(PW + .7, .5, .6, .03, 'rock_pale', z=-.88).move(0, -D / 2 - PDp - .62, 0))
    # 丸屋根の群れ
    zr = h + .02; Rd = 2.25; dc = (1.15, .55); q8 = A.ngon(2.28, 8, 22.5); s = H.Bld(seed + 2); ops = [dict(s=q8.at(k), z=.35, w=.62, h=.72, kind='pointed', n=7) for k in range(8)]; s.add(A.shell(q8, -.05, 1.25, .25, ops, m, 0, dirt=.03)); [s.window(q8, q['s'], q['z'], q['w'], q['h'], 'pointed', 'glass_warm', 'lattice', 0) for q in ops]; s.add(lathe([(2.1, 1.12), (2.62, 1.22), (2.62, 1.32), (2.3, 1.36), (1e-4, 1.36)], 32, 'gold'))
    pr = K.spline(np.array(K.DOMES['pointed']) * [1, .80], 46); pr *= Rd; L['tiles'] = (A.scales(pr[:-3], 40, ('pool',), 17, .035, seed) + lathe(np.c_[pr[:, 0] * .985 + 1e-4, pr[:, 1]], 36, 'pool')).move(dc[0], dc[1], zr + 1.33); s.add(K.moon_finial(1.1).move(0, 0, 1.33 + pr[-1, 1] - .05)); b.top = zr + 1.33 + pr[-1, 1] + 1.05
    for k in range(8): a = math.radians(45 * k); s.add(tube(np.c_[(pr[:-2, 0] + .04) * math.cos(a), (pr[:-2, 0] + .04) * math.sin(a), pr[:-2, 1] + 1.33], .035, 5, 'gold'))
    for q in s.m: b.add(q, dc[0], dc[1], zr)
    for q in s.parts: b.parts.append(dict(q, name='dome_' + q['name'], pos=(q['pos'][0] + dc[0], q['pos'][1] + dc[1], q['pos'][2] + zr)))
    for k, (x, y, R) in enumerate([(-2.9, -2.0, 1.05), (-2.9, .35, 1.05), (-2.9, 2.45, .85), (3.95, -2.6, .62), (-.95, -2.65, .72), (3.9, 2.75, .6)]):
        d = A.weld(K.dome(R, 'hemi', .9, 26, ['plaster', 'tile_turq', 'plaster'][k % 3], rings=11)); b.add(d, x, y, zr + .16).add(cyl(R * 1.06, .2, 26, mat=m).move(x, y, zr - .02)); b.add(K.moon_finial(.4).move(x, y, zr + .13 + R * .9)) if k % 2 == 0 else None
        for j in range(7 if R > .8 else 5): a = 360 * j / (7 if R > .8 else 5); e = math.radians(48); b.add((_sg(.13 if R > .8 else .09)).rot('x', -90 + 48 + 90).move(0, -R * math.cos(e), R * .9 * math.sin(e)).rot('z', a).move(x, y, zr + .16)) 
    # 湯釜の煙突（裏）と焚き口
    b.add(lathe([(.62, gz - 1), (.60, .5), (.50, 3.6), (.44, 5.4), (.54, 5.5), (.54, 5.72), (.36, 5.72), (.36, 5.2), (1e-4, 5.2)], 18, 'adobe').move(-W / 2 + 1.0, D / 2 + .45, 0)).add(ring(.47, 4.7, .06, .12, 'terracotta', 18).move(-W / 2 + 1.0, D / 2 + .45, 0))
    for k in range(4): b.add(A.stain(r, .3, 1.0, 'fur_dark').move(-W / 2 + 1.0 + r.uniform(-.2, .2), D / 2 + .45 - .48, 5.3)) if k < 2 else b.add(A.fix(p, p.at('front', (-1.95, 3.05)[k - 2]), h - .55, A.stain(r, .16, 1.3), bt))
    b.add(A.fix(p, p.at('left', -2.6), .9, A.bricks(r, .55, .4), bt)).add(A.fix(p, p.at('right', -1.6), .55, A.patch(r, .5, .28, 'adobe_pale'), bt)).add(A.fix(p, p.at('back', .2), 1.0, A.bricks(r, .6, .4), bt)); b.lamp(p, p.at('front', -1.75), 2.35, .5); b.lamp(p, p.at('front', 1.75), 2.35, .5); b.add(A.apron(p, T, *world, seed=seed, skip=[(p.at('front', -1.9), p.at('front', 1.9)), (p.at('left', 1.5), p.at('left', 2.9))])); b.zr = zr; b.fp = (W, D); return b, L
def _sg(R): return lathe([(R * 1.25, -.04), (R * 1.25, .05), (R, .06), (R, -.04)], 12, 'plaster').rot('x', 90) + Mesh(star(R * 1.05).P * [1, .5, 1], star(R * 1.05).F[:20], names=['glass_teal']).move(0, -.05, 0)
def north_gate(g, seed=0):
    """北の門: 都へ向かう隊商の門。四角い二本の塔と渡り廊下"""
    b = H.Bld(seed, g); r = b.r; m = 'adobe'; o = []
    for sg in (-1, 1):
        x = sg * 3.1; s = H.Bld(seed + 2 + sg); p = A.rrect(2.7, 2.9, .3); ops, late = [], []
        for sd in ('front', 'back', 'left', 'right'): ops += [dict(s=p.at(sd), z=3.4, w=.6, h=1.05, kind='pointed'), dict(s=p.at(sd, .5), z=1.5, w=.22, h=.55, kind='pointed', n=5), dict(s=p.at(sd, -.5), z=1.5, w=.22, h=.55, kind='pointed', n=5)]
        s.add(A.shell(p, -2.6, 5.9, .34, ops, m, .035, coping=.0, dirt=.3)).add(A.slab(p, 5.35, .30, m)); s.nw = 100 * (sg + 1)
        for q in ops: s.window(p, q['s'], q['z'], q['w'], q['h'], 'pointed', 'glass_warm' if q['w'] > .4 else 'shade', 'lattice' if q['w'] > .4 else 'slit', .035)
        for sd in ('front', 'back', 'left', 'right'): s.add(A.fix(p, p.at(sd), 5.86, K.crenel(p.width(sd) + .1, .55, .5, .25, .3, 'step', m).move(0, .17, 0), .035)); s.add(A.fix(p, p.at(sd), 5.0, box(p.width(sd) + .2, .12, .16, .02, 'adobe_pale'), .035))
        s.add(A.fix(p, p.at('front', .3), .9, A.bricks(r, .55, .4), .035)).add(A.fix(p, p.at('back', -.3), 1.0, A.patch(r, .5, .4), .035)); H.trims(s, p, 5.0, .035, m, 1, True, ops=ops); s.lamp(p, p.at('front', -sg * .85), 2.9, .5); s.lamp(p, p.at('back', sg * .85), 2.9, .5); s.nl += 0
        for q in s.parts:
            if q['type'] == 'lamp': q['name'] = f"{q['name']}_{(sg+1)//2}"
        for q in s.m: b.add(q, x, 0, 0)
        for q in s.parts: q = dict(q, pos=(q['pos'][0] + x, *q['pos'][1:])); b.parts.append(q if not q.get('interact') else dict(q, interact=dict(pos=q['pos'], action='light')))
    b.add(K.wall(3.7, 5.2, 1.7, [dict(x=0, z=0, w=2.7, h=3.7, kind='horseshoe', n=16)], m)).add(K.frame(2.7, 3.7, 'keel', .01, .01, m) * 1 if False else Mesh()); b.add(join([K.crenel(3.4, .5, .5, .3, .26, 'step', m).move(0, sy * .7, 5.18) for sy in (-1, 1)])).add(box(3.6, 1.9, .14, .02, 'adobe_pale').move(0, 0, 4.25))
    a = np.radians(np.linspace(-24, 204, 24)); 
    for sy in (-1, 1): b.add(join([box(.22, .10, .42, .0, ['plaster_rose', 'plaster_saffron'][k % 2]).move(0, 0, 1.44).rot('y', 90 - math.degrees(q)).move(0, sy * .87, 2.27) for k, q in enumerate(a)]))
    for sg in (-1, 1): b.add((H.door_leaf(2.6, 3.0, 'rect', 'wood_dark').warp(lambda P_: P_)).move(0, 0, 0) if False else (box(1.28, .10, 3.0, 0, 'wood_dark') + join([box(1.24, .05, .14, 0, 'wood').move(0, -.07, z) for z in (.3, 1.2, 2.1, 2.75)]) + join([K.dome(.035, 'hemi', n=6, rings=3, mat='gold').rot('x', 90).move(x, -.09, z + .07) for x in (-.45, -.15, .15, .45) for z in (.3, 1.2, 2.1)])).move(sg * .64, 0, 0).rot('z', -sg * 78).move(sg * 1.30, .95, .02)); b.parts.append(dict(name=f'leaf{(sg+1)//2}', type='door', pos=(sg * 1.2, 1.5, 1.5), size=(1.28, 3.0, .1), yaw=-sg * 78, movable=dict(kind='door', axis_pos=(sg * 1.3, .95, 0), axis_dir=(0, 0, 1), angle_deg=sg * 78), interact=dict(pos=(sg * 1.2, 2.2, 1.2), action='open')))
    b.top = 6.5; return b
def garden_gate(r):
    """中庭の小さな門: 奥行きのある反り花形の破風、両脇の角柱と小さな丸屋根、二重の縁どり、開いた木戸"""
    t = np.linspace(-1, 1, 25); zt = lambda x: 2.62 + .78 * (1 - np.abs(x)) ** 1.7 + .10 * np.cos(x * math.pi / 2) ** .7; hw = 1.12; top = [(hw * q, float(zt(q))) for q in t[::-1]]; o = [K.wall(2 * hw, 2.9, .66, [dict(x=0, z=0, w=1.45, h=2.25, kind='keel')], 'plaster', top)]; c = np.array(top); V, F_ = A.subdiv(o[0].P, o[0].F, lambda m, e: (e ** 2).sum(-1) > .5 ** 2); o = [Mesh(V, F_, names=['plaster'], T=-.20 * np.exp(-np.clip(V[:, 2], 0, 9) / .4))]
    o += [tube(np.c_[c[:, 0], np.full(25, y), c[:, 1] + .01], .075, 8, 'adobe_pale') for y in (-.30, .30)] + [K.grid(np.stack([np.c_[c[:, 0], np.full(25, y), c[:, 1] + .075] for y in (-.30, .30)], 1), mat='adobe_pale', flip=True)]
    for sy in (-1, 1): o += [K.frame(1.45, 2.25, 'keel', .13, .10, 'tile_blue').move(0, sy * .36, 0), K.frame(1.72, 2.42, 'keel', .05, .08, 'gold').move(0, sy * .35, 0)] + [Mesh(star(.17).P * [1, .5, 1], star(.17).F, names=['tile_turq']).move(sx * .80, sy * .35, 2.42) for sx in (-1, 1)]
    for sx in (-1, 1):
        x = sx * (hw + .24); pil = box(.58, .98, 2.72, .06, 'adobe_pale', z=-.7); V, F_ = A.subdiv(pil.P, pil.F, lambda m, e: (e ** 2).sum(-1) > .4 ** 2); o += [K.wobble(Mesh(V, F_, names=['adobe_pale'], T=-.25 * np.exp(-np.clip(V[:, 2], 0, 9) / .4)), .012, 1.6, 3 + sx).move(x, 0, 0), box(.72, 1.12, .95, .05, 'rock_pale', z=-.7).move(x, 0, 0), box(.70, 1.10, .11, .03, 'plaster').move(x, 0, 2.0), box(.62, 1.02, .16, .03, 'plaster_rose').move(x, 0, 2.11), box(.74, 1.14, .09, .03, 'plaster').move(x, 0, 2.27), A.weld(K.dome(.29, 'pointed', .95, 18, 'tile_turq', rings=9)).move(x, 0, 2.35), lathe([(1e-4, 0), (.05, .02), (.06, .06), (.02, .10), (.012, .22), (1e-4, .24)], 10, 'gold').move(x, 0, 2.35 + .52)]
        o += [join([box(.17, .05, .17, 0, ['tile_blue', 'tile_turq', 'plaster_saffron'][k % 3]).rot('y', 45).move(x, sy * .50, .72 + .30 * k) for k in range(4)]) for sy in (-1, 1)]
        q = K.arch_outline(1.42, 2.22, 'keel', 14); q = q[q[:, 0] >= -1e-6]; q = q[np.argsort(q[:, 1] - 1e-3 * q[:, 0])]; q = np.concatenate([[[0, 0]], q[q[:, 0] > 1e-4], [[0, 2.22]]]) - [.71, 0]  # 木戸: 枠の尖頭を半分に割った形。中庭の側へいっぱいに開いて、角柱に寄せる
        lf = K.extrude(q, .05, (), 'copper').rot('x', 90).move(0, .025, 0) + join([box(.60, .085, .08, 0, 'wood_dark').move(-.345, 0, z) for z in (.22, .82, 1.36)] + [K.dome(.022, 'hemi', n=6, rings=3, mat='gold').rot('x', 90 * sy).move(x_, -sy * .042, z + .04) for sy in (-1, 1) for x_ in (-.56, -.345, -.13) for z in (.22, .82, 1.36)]); o.append((lf if sx > 0 else lf.scale(-1, 1, 1)).rot('z', -sx * 146).move(sx * .74, .42, .05))
    o += [tube([(0, 0, 2.24), (0, 0, 1.98)], .010, 4, 'iron'), K.lantern(.38, 'gold').move(0, 0, 1.60), K.moon_finial(.42).move(0, 0, float(zt(0)) + .05), ST.sill(1.44, 1.1, r, .5)]; return join(o)
def jets(r, z0, zw):
    """噴水の水: 頂から弧を描いて落ちる6本と短い水柱。先は細くなって粒に分かれ、落ちる所に輪の波"""
    o = []; G = 9.8
    for k in range(6):
        a = math.radians(60 * k + 17); R = r.uniform(.60, .72); h = r.uniform(.30, .40); vz = math.sqrt(2 * G * h); T_ = (vz + math.sqrt(vz * vz + 2 * G * (z0 - zw))) / G; t = np.linspace(0, T_ * .80, 20); f = lambda t: np.stack([(.03 + R * t / T_) * math.cos(a), (.03 + R * t / T_) * math.sin(a), z0 + vz * t - G * t * t / 2], -1); w = np.linspace(.0105, .0032, 20) * (1 + .22 * np.sin(np.arange(20) * 1.7 + k)); c = f(t); m = tube(c, w, 7, 'salt'); o.append(Mesh(m.P, m.F, names=['salt'], T=np.interp(np.hypot(m.P[:, 0], m.P[:, 1]), [0, .35], [-.62, -.18])))
        for q in np.linspace(.82, .99, 7): o.append(K.dome(.0095 * (1.25 - q * .5) * r.uniform(.8, 1.4), 'hemi', 1., 6, 'salt', rings=3).move(*(f(np.array([T_ * q]))[0] + r.normal(0, .008, 3))))
        e = f(np.array([T_]))[0]; o += [lathe([(R_ - .016, -.003), (R_, hh), (R_ + .016, -.003)], 20, 'pool').tint(.35).move(e[0], e[1], zw) for R_, hh in ((.045, .010), (.095, .008), (.155, .005))]; o += [K.dome(.010, 'hemi', 1., 6, 'salt', rings=3).move(e[0] + .05 * math.cos(b), e[1] + .05 * math.sin(b), zw + .03 + .02 * math.sin(3 * b)) for b in np.linspace(0, 6.28, 6)[:-1]]
    z = np.linspace(0, .20, 8); o.append(tube(np.c_[.006 * np.sin(z * 40), 0 * z, z0 - .01 + z], np.linspace(.017, .005, 8), 8, 'salt').tint(-.45)); o += [K.dome(.011, 'hemi', 1., 6, 'salt', rings=3).move(r.normal(0, .02), r.normal(0, .02), z0 + .18 + .02 * k) for k in range(5)]; return join(o)

"""砂に座礁した古い帆船。船体は板1枚ずつ・肋骨・甲板・折れた帆柱・破れ帆、そこへ住み着いた人の足場"""
import math, numpy as np, core.kit as K
from core.kit import join, box, cyl, tube, lathe, extrude, rock, wall, frame
from core.terrain import smooth
from zones.z6_fareast.common import *
X0, LK = -20., 40.
def sheer(u): return 6.3 + 3.0 * np.clip((.42 - u) / .42, 0, 1) ** 2 + 2.3 * np.clip((u - .42) / .58, 0, 1) ** 2
def beam(u): return 5.3 * np.where(u > .42, 1 - np.clip((u - .42) / .58, 0, 1) ** 2.7, 1 - .36 * np.clip((.42 - u) / .42, 0, 1) ** 2)
def S(u, v, side):
    """船体の面。u:艫0→舳1, v:竜骨0→舷1"""
    u, v = np.broadcast_arrays(np.asarray(u, float), np.asarray(v, float)); e = np.clip(np.abs(u - .47) / .53, 0, 1); k = .36 + .62 * e ** 2.2; B = beam(u); zk = 3.2 * np.clip((u - .84) / .16, 0, 1) ** 2 + 1.7 * np.clip((.12 - u) / .12, 0, 1) ** 2; z = zk + (sheer(u) - zk) * v ** 1.12
    y = side * B * np.maximum(v, 0) ** k * (1 - .05 * np.clip((v - .7) / .3, 0, 1)); return np.stack([X0 + LK * u + 3.6 * v * smooth(.72, 1., u) - 1.2 * v * smooth(.2, 0., u), y, z], -1)
def deck_z(u): return sheer(u) - 1.15
def tatter(m, seed, thr, s=.55, zlo=-1e9):
    """布を破る: 格子の面を群れのゆらぎで落とす（下の縁ほど破れる）"""
    c = m.P[m.F].mean(1); z = c[:, 2]; lo, hi = z.min(), z.max(); k = K._noise(np.round(c / .02) * .02, s, seed) + .9 * np.clip((lo + (hi - lo) * .38 - z) / ((hi - lo) * .38), 0, 1) ** 1.5; f = k < thr; return K.Mesh(m.P, m.F[f], m.M[f], m.names, m.T)
def hurt(u, v, side):  # 傷み: 右舷（-y）の腹の大穴、艫の上の方、舳の片側
    if side < 0: return 1.6 * math.exp(-((u - .36) / .085) ** 2 - ((v - .60) / .26) ** 2) + 1.7 * math.exp(-((u - .655) / .075) ** 4 - ((v - .66) / .25) ** 4) + .05
    return 1.2 * math.exp(-((u - .60) / .11) ** 2 - ((v - .78) / .22) ** 2) + .06
def ship(gl, heel=-9., pitch=-4., sink=1.7, seed=3):
    """gl(x,y)->船の枠での地面の高さ。戻り値 (Mesh, tf, anchors)"""
    r = np.random.default_rng(seed); o = []; ch, sh = math.cos(math.radians(heel)), math.sin(math.radians(heel)); cp, sp = math.cos(math.radians(pitch)), math.sin(math.radians(pitch)); RX = np.array([[1, 0, 0], [0, ch, -sh], [0, sh, ch]]); RY = np.array([[cp, 0, sp], [0, 1, 0], [-sp, 0, cp]]); R = RY @ RX
    tf = lambda p: np.asarray(p, float) @ R.T - [0, 0, sink]; inv = lambda p: (np.asarray(p, float) + [0, 0, sink]) @ R
    NS = 15
    for side in (-1, 1):  # --- 外板: 1枚ずつ、長さをずらして貼る ---
        for k in range(NS):
            v0, v1 = (k + .02) / NS, (k + .98) / NS; u = r.uniform(-.10, 0)
            while u < 1:
                w = r.uniform(.10, .19); a, b = max(u, 0) + .0006, min(u + w, 1) - .0006; u += w
                if b - a < .01: continue
                h = hurt((a + b) / 2, (v0 + v1) / 2, side)
                if r.random() < h - .12: 
                    if r.random() < .55 and b - a > .05: (a, b) = (a, a + (b - a) * r.uniform(.2, .45)) if r.random() < .5 else (b - (b - a) * r.uniform(.2, .45), b)  # 折れ残り
                    else: continue
                U = np.linspace(a, b, max(3, int((b - a) * 50)))[:, None]; V = np.array([[v0, (v0 + v1) / 2, v1]]); P = S(np.repeat(U, 3, 1), np.repeat(V, len(U), 0), side); n = np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1)); n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9; n *= np.sign(n[..., 1:2] * side + 1e-9); P = P + n * (.07 + r.uniform(-.03, .05)); 
                if h > .3: P[-1] += n[-1] * r.uniform(0, .35)  # 端がめくれる
                mt = 'plaster_sky' if k in (10, 11) and r.random() < .72 else r.choice(['wood', 'wood', 'wood_pale', 'wood_dark'] if k > 4 else ['wood', 'wood_dark', 'wood_dark']); o.append(slab(P if side > 0 else P, .10, mt, r.uniform(-.38, .30) - (.12 if mt == 'plaster_sky' else 0)))
        us = np.linspace(.025, .975, 25)
        for i, u in enumerate(us):  # --- 肋骨と舷の支柱 ---
            v = np.linspace(.03, 1.0, 14); P = S(np.full(14, u), v, side); P[:, 1] -= side * .20; o.append(tube(P, .19 if i % 2 else .16, 5, 'wood_dark').tint(r.uniform(-.2, .15)))
            t = S(u, 1., side); 
            if r.random() > .8 * hurt(u, .95, side): o.append(bar(t - [0, side * .16, .4], t + [0, side * .02, r.uniform(.75, .85)], .20, .17, 'wood', r.uniform(-.2, .2)))
        for v, rr, mt in ((.70, .17, 'wood_dark'), (.80, .13, 'wood_dark'), (1.0, .20, 'wood')):  # 腹帯と舷
            for a, b in ((0., .27), (.45, .58), (.74, 1.)) if side < 0 and v < .95 else ((0., .53), (.67, 1.)) if side > 0 and v < .95 else ((0, 1.),): U = np.linspace(a, b, int(44 * (b - a)) + 3); P = S(U, np.full(len(U), v), side); P[:, 1] += side * .12; o.append(tube(P, rr, 6, mt))
        for a, b in ((.23, .40), (.47, .64), (.72, .985)) if side < 0 else ((.23, .50), (.70, .985)): U = np.linspace(a, b, 14); P = S(U, np.ones(14), side) + [0, 0, .85]; o.append(tube(P, .10, 5, 'wood_pale'))  # 手すり
    # --- 竜骨・舳・艫 ---
    U = np.linspace(0, 1, 26); P = S(U, np.zeros(26), 1); P[:, 1] = 0; o.append(tube(P - [0, 0, .12], .30, 6, 'wood_dark')); v = np.linspace(0, 1.12, 14); P = S(np.ones(14), np.minimum(v, 1), 1); P[:, 1] = 0; P[:, 2] += np.maximum(v - 1, 0) * 9; o.append(tube(P + [.10, 0, 0], .30, 6, 'wood_dark'))
    st = S(1., 1., 1); g = np.linspace(-2.3, 2.1, 22); c = np.stack([st[0] + 1.9 + 1.25 * np.cos(g + .9), 0 * g, st[2] + 1.7 + 1.25 * np.sin(g + .9)], -1); o += [tube(c, .30 * np.cos(g / 2.6 * 1.4) ** .7 + .02, 8, 'gold'), bar(S(1., .93, 1) * [1, 0, 1], [st[0] + 1.6, 0, st[2] + .55], .42, .30, 'wood')]  # 舳先の三日月
    zt0 = float(deck_z(.10)) + .62; ht_ = 9.36 - zt0
    for k in range(9):  # 艫の鏡板（上の窓の壁より下だけ）
        v0 = .30 + k * .078
        if S(0., v0 + .074, 1)[2] > zt0 + .12: break
        a, b = S(0., v0 + .004, 1), S(0., v0 + .074, 1); P = np.array([[[a[0] - .06, -a[1], a[2]], [b[0] - .06, -b[1], b[2]]], [[a[0] - .06, a[1], a[2]], [b[0] - .06, b[1], b[2]]]]); o.append(slab(P, .10, r.choice(['wood', 'wood_dark', 'wood_pale']), r.uniform(-.3, .2)))
    vx = float(np.interp(zt0, S(np.zeros(60), np.linspace(0, 1, 60), 1)[:, 2], np.linspace(0, 1, 60))); a, b = S(0., vx, 1), S(0., 1., 1); ww = 5.5; ops = [dict(x=x, z=.42, w=.86, h=1.30, kind='arch') for x in (-1.95, -.65, .65, 1.95)]  # 艫の飾り窓: 板壁を窓の形に切り抜く
    tr = wall(ww, ht_, .16, ops, 'wood') + join([K.window(.86, 1.30, 'arch', 'wood_pale', cell=.27).move(q['x'], -.08, .42) + frame(.86, 1.30, 'arch', .15, .16, 'gold').move(q['x'], -.16, .42) for q in ops]) + join([bar([x, -.14, 0], [x, -.14, ht_], .13, .14, 'wood_dark') for x in (-2.68, -1.3, 0, 1.3, 2.68)]) + join([box(ww + .5, .52, .16, .04, 'wood_pale').move(0, -.22, z) for z in (.0, ht_ - .14)]) + join([bar([x, -.05, -.62], [x, -.42, .02], .16, mat='wood_dark') for x in (-2.4, -.8, .8, 2.4)])
    o.append(tr.rot('z', -90).rot('y', -math.degrees(math.atan2(a[0] - b[0], b[2] - a[2]))).move(a[0] - .10, 0, zt0))
    for s in (-1, 1): o.append(slab(np.array([[[a[0] - .08, s * (ww / 2 - .1), zt0 - .2], [b[0] - .08, s * (ww / 2 - .1), 9.34]], [[a[0] - .02, s * a[1], zt0 - .2], [b[0] - .02, s * b[1], 9.34]]]), .12, 'wood_dark'))
    for s in (-1, 1): P = S(np.zeros(8), np.linspace(.02, .32, 8), s); Q = P * [1, 0, 1]; o.append(slab(np.stack([P, Q], 1), .10, 'wood_dark'))
    o.append(slab(np.array([[[X0 - .3, 0, .3], [X0 - 1.0, 0, 5.6]], [[X0 - 2.3, 0, .2], [X0 - 2.0, 0, 5.6]]]), .22, 'wood_dark')); o += [bar([X0 - .2, 0, z], [X0 - 2.0, 0, z], .30, .16, 'iron') for z in (1.3, 3., 4.6)]  # 舵
    # --- 梁と甲板 ---
    for u in np.linspace(.05, .95, 19): 
        B = float(abs(S(u, .80, 1)[1])) - .1; z = float(deck_z(u)) - .18; x = X0 + LK * u + 2.4 * float(smooth(.72, 1., u))
        if B > .4: o.append(bar([x, -B, z], [x, B, z], .24, .22, 'wood_dark'))
    hatch = lambda x, y: (-7.2 < x < -3.4 and abs(y) < 1.7)
    for j, y in enumerate(np.arange(-5., 5.01, .46)):
        x = X0 + .4
        while x < X0 + LK + 2:
            L = r.uniform(3, 6); u = np.clip((np.linspace(x, x + L - .03, 6) - X0) / LK, 0, 1); ok = np.abs(S(u, .84, 1)[:, 1]) - .12 > abs(y); xm = x + L / 2; x += L
            if not ok.all(): 
                i = np.nonzero(ok)[0]
                if len(i) < 2: continue
                u = np.linspace(u[i[0]], u[i[-1]], 6)
            if hatch(xm, y) or r.random() < .06 + .5 * math.exp(-((xm - 4.) / 1.6) ** 2 - ((y + 2.) / 1.5) ** 2): continue
            X = X0 + LK * u + 2.4 * smooth(.72, 1., u); o.append(slab(np.stack([np.stack([X, np.full(6, y + q * .215), deck_z(u) + .05 * (1 - (y / 5) ** 2) + r.uniform(-.01, .01)], -1) for q in (-1, 1)], 1), .08, r.choice(['wood_pale', 'wood', 'wood']), r.uniform(-.3, .2)))
    # --- 艫の部屋（人が直して住む）---
    zc = float(deck_z(.10)); cab = K.room(6.6, 7., 3.1, .16, front=[dict(x=-.2, z=0, w=1.2, h=2.1, kind='arch'), dict(x=-2.1, z=.95, w=.9, h=1.1), dict(x=1.9, z=.95, w=.9, h=1.1)], back=[dict(x=x, z=.9, w=.86, h=1.35, kind='arch') for x in (-2.4, -1.2, 0, 1.2, 2.4)], left=[dict(x=x, z=.95, w=.9, h=1.1) for x in (-1.8, .6)], right=[dict(x=x, z=.95, w=.9, h=1.1) for x in (-1.8, .6)], mat='wood', plinth=.9, parapet=.1); W = lambda: K.window(.86, 1.1, 'arch', 'wood_pale', cell=.30, sill=True)
    cab = cab + K.door(1.2, 2.1, 'arch', 'cloth_teal', False, 35).move(-.2, -3.42, 0) + join([W().move(x, -3.5, .95) for x in (-2.1, 1.9)]) + join([K.window(.86, 1.35, 'arch', 'wood_pale', cell=.30).rot('z', 180).move(x, 3.5, .9) for x in (-2.4, -1.2, 0, 1.2, 2.4)]) + join([W().rot('z', s * 90).move(s * 3.3, y, .95) for s in (-1, 1) for y in ((-1.8, .6) if s > 0 else (1.8, -.6))]) + join([bar([x, y, -.6], [x, y, 3.1], .13, .10, 'wood_dark') for x in (-3.3, -1.65, 1.0, 3.3) for y in (-3.55, 3.55)])
    cab = cab + box(7.3, 7.8, .16, .03, 'wood_dark', z=3.02) + join([bar([a, b, 3.1], [a, b, 4.1], .10, mat='wood') for a in np.linspace(-3.5, 3.5, 8) for b in (-3.75, 3.75)]) + join([bar([a, b, 3.1], [a, b, 4.1], .10, mat='wood') for b in np.linspace(-3.75, 3.75, 8) for a in (-3.5, 3.5)]) + join([bar([-3.55, b, 4.12], [3.55, b, 4.12], .13, mat='wood_pale') for b in (-3.75, 3.75)]) + join([bar([a, -3.8, 4.12], [a, 3.8, 4.12], .13, mat='wood_pale') for a in (-3.5, 3.5)])
    cab = cab + join([K.lantern(1.1, 'gold').move(x, 3.95, 3.95) for x in (-2.6, 0, 2.6)]) + pots(5, 2).move(2.3, 2.4, 3.18) + K.shrub(.5, 5, 22, flower='flower_pink').move(-2.6, 2.6, 3.5) + K.pot(.6, 9, n=12).move(-2.6, 2.6, 3.18)
    wheel = [tube(np.stack([.62 * np.cos(np.linspace(0, 6.2832, 21)), np.zeros(21), .62 * np.sin(np.linspace(0, 6.2832, 21))], -1), .045, 6, 'wood_dark')] + [bar([0, 0, 0], [.86 * math.cos(a), 0, .86 * math.sin(a)], .05, mat='wood_pale') for a in np.arange(8) * math.pi / 4]; cab = cab + join(wheel).move(0, -1.7, 4.25) + bar([0, -1.62, 3.1], [0, -1.62, 4.3], .26, .18, 'wood_dark')
    o.append(cab.rot('y', 0).rot('z', 90).move(X0 + 4.4, 0, zc + .05))
    top = np.array([X0 + 4.4, 0, zc + 3.22]); 
    # --- 帆柱 ---
    def spar(a, b, ra, rb, n=8, mat='wood', caps=True): return tube(np.linspace(a, b, 6) + np.r_[[[0, 0, 0]], r.normal(0, .02, (4, 3)), [[0, 0, 0]]], np.linspace(ra, rb, 6), n, mat)
    def splint(p, d, s): return [bar(np.add(p, r.normal(0, .10, 3) * [1, 1, 0]), np.add(p, np.array(d) * r.uniform(.6, 1.5) * s + r.normal(0, .14, 3)), .10 * s, .05 * s, 'wood_pale') for _ in range(9)]
    fx = 9.5; fz = float(deck_z(.74)); fm = np.array([fx, 0, fz]); ft = fm + [-.5, 0, 17.]; o.append(spar(fm - [0, 0, 4], ft, .40, .16)); o += [lathe([(.42, z), (.50, z + .05), (.50, z + .25), (.42, z + .3)], 10, 'iron').move(fx, 0, fz) for z in (1.5, 5, 9)]
    cn = fm + [-.35, 0, 12.2]; o += [lathe([(.3, 0), (1.05, .10), (1.15, .9), (1.22, .95), (1.08, .95), (.98, .18), (.3, .12)], 14, 'wood').move(*cn)]  # 見張り台
    yb = math.radians(-40); yd = np.array([math.sin(yb), math.cos(yb), 0]); nc = np.array([-yd[1], yd[0], 0]); nc = nc * np.sign(-nc[1]); yc = fm + [-.31, 0, 10.6] + nc * .46  # 帆桁と帆は帆柱の手前（全景の側 nc）へ
    def hang(m, p, gap):  # 帆柱の軸から gap だけ手前に来るまで布を nc の向きへずらす
        m = m.move(*p); ax_ = fm + (m.P[:, 2:3] - fm[2]) / 17. * np.array([-.5, 0, 0]); q = (m.P - ax_) * [1, 1, 0]; near = np.abs(q @ yd) < 1.0; k = gap - float((q[near] @ nc).min()); return m.move(*(nc * max(k, 0)))
    o.append(tube(np.stack([yc - yd * 6.2 + [0, 0, .5], yc, yc + yd * 6.2 - [0, 0, .5]]), [.13, .21, .13], 8, 'wood_dark')); 
    sail = tatter(K.cloth('curtain', 9.2, 3.6, 8.2, 'cloth_cream', .035, 0), 11, 1.02, .75); a0 = math.degrees(math.atan2(yd[1], yd[0])); o.append(hang(sail.rot('z', a0), yc + nc * .12 - [0, 0, .15], .36)); 
    for q in np.linspace(-.9, .9, 9): o.append(tube(yc + yd * 5.6 * q + np.array([0, 0, -.5 * q]) + np.array([[-.24, 0, -.2], [0, 0, .27], [.22, 0, 0], [0, 0, -.27], [-.24, 0, -.2]]), .035, 4, 'rope'))
    yt = fm + [-.45, 0, 15.2] + nc * .30; o += [tube(np.stack([yt - yd * 3.4, yt + [0, 0, .1], yt + yd * 3.2 - [0, 0, .1]]), [.08, .13, .08], 7, 'wood_dark'), hang(tatter(K.cloth('curtain', 4.6, 1.8, 3., 'cloth_cream', .03, 1), 5, .75, 1.1).rot('z', a0), yt + nc * .1 - [0, 0, .1], .24), decim(K.cloth('flag', 3.2, 1.6, 1., 'cloth_red', .03), .12).rot('z', 176).move(*(ft - [0, 0, 1.0]))]
    mx = -1.; mz = float(deck_z(.475)); mm = np.array([mx, 0, mz]); br = mm + [.1, 0, 7.4]; o.append(spar(mm - [0, 0, 4], br, .48, .42, 9)); o += splint(br, [.1, -.2, 1.], 1.3)  # 折れた主柱
    eg = np.array([-10.5, -15.5]); eq = np.r_[eg, gl(*eg) + .35]; e = inv(eq); hd = br + [-.25, -.55, .35]; o.append(spar(hd, e, .42, .17, 9)); o += splint(hd, (hd - e) / np.linalg.norm(hd - e), 1.2)
    dd = (e - hd); dd /= np.linalg.norm(dd); q1 = hd + dd * 6.5; 
    mzx = -9.; zz = float(deck_z(.27)); m3 = np.array([mzx, 0, zz]); o.append(spar(m3 - [0, 0, 3], m3 + [.3, 0, 10.5], .30, .13)); l0, l1 = m3 + [4.2, .5, 4.6], m3 + [-4.6, -.3, 12.2]; o.append(tube(np.stack([l0, (l0 + l1) / 2 + [0, 0, .25], l1]), [.09, .16, .07], 7, 'wood_dark'))
    t = np.linspace(.04, .95, 30); c = l0 + (l1 - l0) * t[:, None]; c[:, 2] += .25 * np.sin(np.pi * t) - .26; o.append(jitter(tube(c, .26 + .08 * np.sin(t * 60) + .04 * np.sin(t * 23), 8, 'cloth_stripe_teal'), .05, 2.))  # 巻いた三角帆
    o.append(decim(K.cloth('flag', 2.2, 1.2, 1., 'cloth_saffron', .03), .12).rot('z', 176).move(*(m3 + [.3, 0, 9.6])))
    bs = S(.985, 1., 1) * [1, 0, 1]; be = bs + [6.8, .3, 3.4]; o += [spar(bs - [2.5, 0, 1.2], be, .30, .19)] + splint(be, [1., 0, .45], 1.)
    # --- 索具: 支索・縄の網ばしご・垂れた綱・三角の小旗 ---
    for m, h, us in ((fm + [-.35, 0, 12.0], .1, (.66, .70, .74, .78)), (m3 + [.25, 0, 8.5], .1, (.22, .255, .29))):
        for s in (-1, 1):
            G = [S(u, 1., s) + [0, s * .1, .1] for u in us]; T_ = [m + [0, s * .15, 0]] * len(G); o += [rope(a, b, .0, .035, 2, k=4) for a, b in zip(G, T_)]
            for k in np.arange(.06, .86, .058): p = [a + (b - a) * k for a, b in zip(G, T_)]; o.append(rope(p[0], p[-1], .03, .022, 4, k=3))
    o += [rope(fm + [-.4, 0, 15.8], be - [.6, 0, .3], .5, .04, 8), rope(fm + [-.35, 0, 12.], br, 1.4, .035, 10), rope(br - [0, 0, .5], m3 + [.3, 0, 9.6], .6, .035, 10), rope(m3 + [.3, 0, 10.], [X0 + 1., 0, zc + 4.], .3, .035, 6), rope(be - [1, 0, .5], be + [-.4, .3, -4.5], 0, .03, 4), rope(yc - yd * 5.9 + [0, 0, .4], yc - yd * 5.6 + [0, 0, -5.8], 0, .03, 4)]
    cs = ['cloth_red', 'cloth_saffron', 'cloth_teal', 'cloth_rose', 'cloth_cream', 'cloth_violet']; A, B = ft - [0, 0, 1.6], m3 + [.3, 0, 10.2]; tt = np.linspace(0, 1, 26); L = A * (1 - tt[:, None]) + B * tt[:, None]; L[:, 2] -= 2.6 * 4 * tt * (1 - tt); o.append(tube(L, .025, 4, 'rope'))
    for k in range(1, 25): p = L[k]; o.append(slab(np.array([[p + [-.30, 0, 0], p + [-.02, -.16, -.75]], [p + [.30, 0, 0], p + [.02, -.16, -.75]]]), .03, cs[k % 6]))
    # --- 住み着いた人の手: 甲板の日よけ・小屋・椰子・洗濯綱 ---
    dz = lambda u: float(deck_z(u)); o += [decim(K.cloth('awning', 5.2, 4.2, 1., 'cloth_stripe', .03), .10).rot('z', 0).move(-5.2, 1.9, dz(.36) + 3.0)] + [bar([-5.2 + sx * 2.55, 1.9 if sy > 0 else -2.4, dz(.36)], [-5.2 + sx * 2.55, 1.9 if sy > 0 else -2.4, dz(.36) + (3. if sy > 0 else 2.35)], .10, mat='wood') for sx in (-1, 1) for sy in (-1, 1)]
    hut = K.room(3.6, 3.4, 2.7, .22, front=[dict(x=-.5, z=0, w=.95, h=1.95), dict(x=1.05, z=1., w=.6, h=.8)], left=[dict(x=0, z=1., w=.6, h=.8)], right=[dict(x=0, z=1., w=.6, h=.8)], mat='adobe_pale', plinth=.3, parapet=.3); hut = hut + K.dome(1.35, 'pointed', .9, 18, 'plaster_rose', rings=10, finial='gold').move(0, 0, 2.3) + K.window(.6, .8, cell=.25).move(1.05, -1.72, 1.) + join([K.window(.6, .8, cell=.25).rot('z', s * 90).move(s * 1.82, 0, 1.) for s in (-1, 1)]) + K.door(.95, 1.95, 'arch', 'wood_dark', False, 20).move(-.5, -1.6, 0); o.append(hut.rot('z', -22).move(4.8, 1.3, dz(.62)))
    o += [K.palm(5.2, 4, lod=1).move(3.4, -2.2, dz(.60) - 1.4), rope([X0 + 8, -2.6, zc + 3.6], [mx, -.4, mz + 3.4], .5, .025, 9, k=4)]
    for k in range(6): t = (k + 1) / 7.4; p = np.array([X0 + 8, -2.6, zc + 3.6]) * (1 - t) + np.array([mx, -.4, mz + 3.4]) * t - [0, 0, 2.0 * t * (1 - t) + .02]; o.append(decim(K.cloth('curtain', .85, .7, 1.25, cs[(k * 2 + 1) % 6], var=k % 3), .10).rot('z', 12).move(*p))
    o += [lathe([(.30, 0), (.36, .1), (.42, .55), (.40, .6), (.10, .72), (.02, .75)], 12, 'gold').move(13.2, 0, dz(.83) + 1.5), bar([13.2, -.7, dz(.83)], [13.2, -.7, dz(.83) + 2.5], .14, mat='wood_dark'), bar([13.2, .7, dz(.83)], [13.2, .7, dz(.83) + 2.5], .14, mat='wood_dark'), bar([13.2, -.85, dz(.83) + 2.45], [13.2, .85, dz(.83) + 2.45], .14, mat='wood_dark')]  # 船の鐘
    o += [barrel(1.0, k).move(*p) for k, p in enumerate(((7.2, 2.6, dz(.68)), (8.2, 2.9, dz(.70)), (-8.6, -2.9, dz(.28))))] + [crate(.9, 1, 'dates').move(-8.2, 2.7, dz(.29)), pots(5, 3).move(2.2, 3., dz(.55)), sacks(4, 1).move(11.6, -1.2, dz(.79))]
    m = join(o); m.P = tf(m.P).astype(np.float32); o = [m]
    # --- 地面とつなぐ物（船の枠で、地面の高さを使う）---
    bx = -5.6; G = lambda x, y: np.array([x, y, gl(x, y)])
    pl = tf(S(.36, .60, -1)); hole = tf([bx, -4.6, 3.6]); 
    for k, (x, y, z) in enumerate(((-9.2, -8.4, 2.6), (-3.6, -8.2, 2.6))): pass
    lv = float(gl(bx, -7)) + 2.5  # 足場: 穴の前の2段の踊り場
    for x in (-8.6, -5.8, -3.0):
        for y in (-9.0, -5.9): o.append(bar(G(x, y) - [0, 0, .8], [x + r.normal(0, .05), y, lv + (3.6 if y > -7 else 1.1)], .16, mat='wood', T=r.uniform(-.2, .2)))
    o += [slab(np.array([[[x, -9.3, lv], [x, -4.9, lv]], [[x + .42, -9.3, lv], [x + .42, -4.9, lv]]]), .07, 'wood_pale', r.uniform(-.3, .2)) for x in np.arange(-8.9, -2.8, .45)] + [bar([-8.9, y, lv - .14], [-2.8, y, lv - .14], .16, mat='wood_dark') for y in (-9., -5.9)] + [bar([-8.7, -9., lv + 1.05], [-2.9, -9., lv + 1.05], .08, mat='wood_pale'), bar([-8.6, -9, float(gl(-8.6, -9))], [-3., -9, lv], .10, mat='wood')]
    o += [slab(np.array([[[x, -7.0, lv + 3.3], [x, -5.2, lv + 3.3]], [[x + .42, -7.0, lv + 3.3], [x + .42, -5.2, lv + 3.3]]]), .07, 'wood_pale', r.uniform(-.3, .2)) for x in np.arange(-8.7, -4.6, .45)]
    o += [ladder(G(-2.2, -10.6), [-3.3, -8.9, lv + .1], .7, .36, side=(.8, .6, 0)), ladder([-7.6, -8.2, lv], [-7.6, -6.9, lv + 3.4], .6), decim(K.cloth('awning', 5.6, 3.4, 1.1, 'cloth_teal', .03), .10).move(-5.8, -5.6, lv + 3.1).rot('z', 0)]
    rt = tf(S(.60, 1.0, -1) + [0, -.15, .1]); o.append(ladder(rt, G(rt[0] + .3, rt[1] - 1.5) + [0, 0, .1], .55, .42, soft=.25, r=.03)); lt = tf(S(.52, 1.0, 1) + [0, .15, .1]); o.append(ladder(lt, G(lt[0], lt[1] + 1.0), .55, .42, soft=.2, r=.03))
    wk = tf(q1 - [0, 0, .3]); 
    a0 = tf(hd + dd * 4.8); a1 = tf(hd + dd * 13.); mid = (a0 + a1) / 2; yaw = math.degrees(math.atan2(a1[1] - a0[1], a1[0] - a0[0]))  # 倒れた帆柱の帆を日よけに
    P = np.array([[a0 * (1 - s) + a1 * s + (np.array([-6.5, -2.5, 0]) * t) + [0, 0, -(1.0 - .3 * s) * 3.1 * t * (1 - s * .55) - 1.1 * math.sin(math.pi * t) * math.sin(math.pi * s) + .12 * math.sin(9 * s + 4 * t)] for t in np.linspace(0, 1, 15)] for s in np.linspace(0, 1, 22)]); P[..., 2] = np.maximum(P[..., 2], gl(P[..., 0], P[..., 1]) + .12); o.append(tatter(slab(P, .035, 'cloth_cream'), 4, 1.05, .9)); o += [bar(np.r_[P[i, -1, :2], gl(*P[i, -1, :2]) - .4], P[i, -1] + [0, 0, .3], .12, mat='wood') for i in (0, 7, 14)] + [rope(P[i, -1] + [0, 0, .1], G(P[i, -1, 0] - 2.0, P[i, -1, 1] - .8), 0, .025, 3, k=4) for i in (0, 7, 14)]
    for k in range(70):  # 昔の海の名残: 船腹の下の方に付いた貝
        u, v, s = r.uniform(.1, .9), r.uniform(.12, .42), -1 if r.random() < .75 else 1
        if hurt(u, v, s) > .4: continue
        p = tf(S(u, v, s) + [0, s * .12, 0]); 
        for _ in range(5): o.append(lathe([(.13, 0), (.05, .13), (.03, .10)], 6, 'rock_pale').rot('x', 90 * -s * -1).move(*(p + r.normal(0, .22, 3) * [1.4, .15, 1])))
    A = dict(helm=tf(top + [1.7 - 0, .0, 0]) if False else tf(np.array([X0 + 4.4 + .75, 0, zc + 3.27])), bow=tf([18.2, -.3, dz(.93) + .1]), deck=tf([-5.2, -.2, dz(.36) + .1]), deck2=tf([1.0, -2.4, dz(.52) + .1]), nest=tf(cn + [0, 0, .1]), plat=np.array([-5.6, -7.6, lv + .05]), bell=tf([13.2, 0, dz(.83) + 1.8]), door=tf([X0 + 4.4 + 3.5, 0, zc]), hawse=tf(S(.93, .82, -1)), tip=eq, camp=np.array([P[11, 8, 0], P[11, 8, 1]]), lad=G(rt[0] + .3, rt[1] - 1.5), cab=tf([X0 + 4.4, 0, zc]))
    return join(o), tf, A
def anchor(s=1.):
    """大きな錨"""
    a = np.linspace(-1.15, 1.15, 17); o = [tube([(0, 0, .15), (0, 0, 2.6)], [.13, .10], 8, 'iron'), tube(np.stack([1.25 * np.sin(a), 0 * a, 1.32 - 1.25 * np.cos(a)], -1), .12 * np.cos(a / 1.5) + .04, 8, 'iron'), bar([0, -1.1, 2.35], [0, 1.1, 2.35], .18, .16, 'wood_dark'), tube(np.stack([.24 * np.cos(np.linspace(0, 6.283, 15)), 0 * np.linspace(0, 1, 15), 2.86 + .24 * np.sin(np.linspace(0, 6.283, 15))], -1), .045, 6, 'iron')]
    for q in (-1, 1): o.append(extrude(np.array([[-.34, 0], [.34, 0], [0, .62]]), .07, (), 'iron').rot('x', 90).rot('z', 90).rot('y', q * -38).move(q * 1.02, 0, .78))
    return join(o).scale(s)
def chain(pts, s=.16, mat='iron'):
    p = resample(pts, s * 1.55); a = np.linspace(0, 2 * np.pi, 9)[:-1]; o = []
    for i in range(len(p) - 1): d = p[i + 1] - p[i]; yaw = math.degrees(math.atan2(d[1], d[0])); pit = -math.degrees(math.atan2(d[2], np.hypot(d[0], d[1]))); c = np.stack([s * np.cos(a), .62 * s * np.sin(a), 0 * a], -1); m = tube(np.r_[c, c[:1]], .20 * s, 5, mat, caps=False); o.append(m.rot('x', 90 * (i % 2)).rot('y', pit).rot('z', yaw).move(*((p[i] + p[i + 1]) / 2)))
    return join(o)

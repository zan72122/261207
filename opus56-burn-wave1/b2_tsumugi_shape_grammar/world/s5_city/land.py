"""目玉四つと、水路・水道橋：一点物の彫り。どれも House の文法（窓割り・露台・小塔）を使い回し、量塊だけを専用に組む。原点=広場の床の中心、+z=正面。"""
from small import *
def helix_walk(h, f, y0, T0, T1, wd=1.5, n=90):
    """縫い目を巡る露台（手すりつき）"""
    st = h.st; t = np.linspace(T0, T1, n); q = [f(x, 0) for x in t]; p = np.array([[np.sin(2 * np.pi * x) * (r * 1.03 + wd * .5), y0 + y + .05, np.cos(2 * np.pi * x) * (r * 1.03 + wd * .5)] for x, (y, r) in zip(t, q)]); h.raw([it(sweep(p, np.array([(-wd * .75, -.70), (-wd * .2, -.50), (wd * .52, -.22), (wd * .58, 0), (-wd * .75, 0)])), 'pearl', st['trim'])]); o = norm(p * [1, 0, 1]); h.raw(railing(st, p + o * (wd * .46), 1.0, .48))
def spiral_tower(h, R, H, turns, prof, y0=0., K=13, knob=.07, c0='wall', c='roof', walks=((1.55, 3.4),), nphi=150, ns=22, wmin=2.0, lit=.36, ribs=True):
    """大きな巻き貝の塔身。prof=高さの割合→半径の割合。窓は巻きごとに二段"""
    st, rg = h.st, h.rg; P, I, S, v, f = shell(H, R, turns, 1., 1.12, 'shoulder', nphi, ns, knob, K, 0, .02, prof); h.b.add((P + [0, y0, 0], I), 'pearl', shellcol(st, S, v, c0, c, .95, .12))
    for i in range(-1, int(turns)):
        dh = f(max(i, 0) + 1.5, 0)[0] - f(max(i, 0) + .5, 0)[0]; r = f(max(i, 0) + .5, .4)[1]
        for lv, (s_, hh) in enumerate(((.20, .34), (.56, .22))):
            wh = min(dh * hh, 3.4); n = int(2 * np.pi * r / max(wh * 1.15, 1.9))
            if wh < 1.1: continue
            for j in range(n):
                T = i + (j + .5 * (i % 2)) / n + .5 / n; y, r2 = f(T + s_, s_); r2 = max(f(T + s_ + e * wh / dh, s_ + e * wh / dh)[1] for e in (0, .3, .6, .9)) + knob * r2 * .35 * (lv == 1)
                if y > H * .985 or y < .7: continue
                u = rg.random(); q = Scope((0, y0 + y, 0), yaw=(T % 1) * 360).sub(z=r2 + .03); h.g.put(h.win(wh * .54, wh, 'lit' if u < lit * .85 else 'cool' if u < lit else 'dark', lv == 0 and j % 2 == 0, 2 if wh > 2.4 else 1), q)
    for a, b_ in walks: helix_walk(h, f, y0, a, b_, max(1.2, R * .16))
    return f
def drum(h, r, H, y, n, col='wall', arches=True, eave=.5, rail_=True):
    """円い基壇：付け柱・アーチ窓・軒・手すり"""
    st = h.st; h.raw([it(lathe(np.array([(r + .5, y - .8), (r + .5, y + .5), (r + .15, y + .7), (r, y + .75), (r, y + H - .9), (r + .12, y + H - .8), (r + .12, y + H - .6), (r + eave * .6, y + H - .4), (r + eave, y + H - .3), (r + eave, y + H - .02), (r + eave - .1, y + H), (.1, y + H)]), 120), 'pearl', st[col])])
    for q in Scope((0, y, 0), (1, H, 1)).polar(n, r=r, a0=180 / n): h.raw([it(box(.62, H - .6, .5, .06), 'pearl', st['trim']), it(ball(.26, 12, 8), 'pearl_s', (.95, .02, 40), TRS([0, H - 1.1, .42]))], np.c_[q.R, q.o])
    if arches:
        for q in Scope((0, y, 0), (2 * np.pi * r / n - .8, H - .9, 1)).polar(n, r=r - .02, w=2 * np.pi * r / n - .8, h=H - .9): h.g('間', q, lv=1) if q.s[1] < 3.4 else h.g.put(h.win(min(q.s[0] * .7, 2.2), H * .56, 'lit' if h.rg.random() < .5 else 'dark', True, 2), q.sub(y=H * .22))
    if rail_: a = np.radians(np.arange(0, 360, 360 / max(24, int(r * 5)))); h.raw(railing(st, np.stack([np.sin(a) * (r + eave * .5), 0 * a + y + H, np.cos(a) * (r + eave * .5)], 1), 1.0, .48, True))
def stairs(h, w, y1, z0, run=.36, rise=.18, M=None):
    """まっすぐな大階段：床 y1 から前へ下りる＋両脇の袖壁と玉"""
    st = h.st; n = int(round(y1 / rise)); L = [it(box(w, y1 - i * rise + .5, run * 1.02, .03), 'pearl', st['trim' if i % 6 else 'roof'], TRS([0, -.5, z0 + (i + .5) * run])) for i in range(n)]
    for x in (-1, 1):
        for k in range(4): z = z0 + (k + .5) * n * run / 4; y = y1 * (1 - (k + .5) / 4); L += [it(box(.7, y + 1.6, n * run / 4 * 1.0, .06), 'pearl', st['base'], TRS([x * (w / 2 + .35), -.6, z])), it(ball(.34, 14, 10), 'pearl_s', (.95, .025, 30), TRS([x * (w / 2 + .35), y + 1.3, z]))]
    h.raw(L, M); return n * run
def petals(h, R, n, y, tilt, r0, ribs=9, c='trim', c2='roof', span=112, a0=0):
    """花弁のように開いた帆立の冠"""
    f = fanpart(R, h.st, ribs, c, c2, 6, 18, span=span, dome=.20, th=.045)
    for k in range(n): a = a0 + 360 * k / n; h.raw([(xf(f[0], np.c_[rot([1, 0, 0], tilt), [0, 0, r0]]), *f[1:])], np.c_[rot([0, 1, 0], a), [0, y, 0]])
def pearl_tower():
    """5a 目玉：大真珠の塔。堀と橋 → 三段の基壇 → 巻き貝の塔身と六つの衛星塔 → 帆立の花冠 → 直径13mの真珠"""
    h = House('a', 9001, .42); st, rg = h.st, h.rg; h.kind = 'ogee'; h.raw([it(lathe(np.array([(28.3, -7.), (27.5, .12), (26.6, .12), (26.6, -.6), (20.6, -.6), (20.6, .1), (.5, .1)]), 160), 'pearl', st['pave'])]); a = np.radians(np.arange(0, 360, 3)); h.raw(railing(st, np.stack([np.sin(a) * 27.0, 0 * a + .1, np.cos(a) * 27.0], 1), 1., .5, True))
    drum(h, 18.6, 5.2, 0, 26); drum(h, 15.2, 4.6, 5.2, 20, 'trim'); drum(h, 12., 4.2, 9.8, 16)
    for k in range(4): M = np.c_[rot([0, 1, 0], 45 * 0 + 90 * k), [0, 0, 0]]; stairs(h, 5.2, 5.2, 18.9, .34, .2, M); h.raw([it(sweep(np.array([[0, .35, 20], [0, .9, 23.4], [0, .9, 24.2], [0, .25, 28.4]]), np.array([(-2.6, -.6), (2.6, -.6), (2.6, 0), (-2.6, 0)])), 'pearl', st['trim'])] + [x for s in (-1, 1) for x in railing(st, np.array([[s * 2.4, .35, 20.4], [s * 2.4, .92, 23.4], [s * 2.4, .92, 24.2], [s * 2.4, .30, 28.2]]), 1., .45)], M)
    for k in range(4): h.raw(door(st, 2.6, 4.2, 'ogee', 2), np.c_[rot([0, 1, 0], 90 * k), rot([0, 1, 0], 90 * k) @ [0, 5.25, 15.25]])
    prof = lambda v: .42 + .58 * (1 - v) ** 1.25 + .05 * np.sin(np.pi * v * 1.2); y0 = 14.0; H = 63.; f = spiral_tower(h, 9.6, H, 8, prof, y0, 14, .075, 'wall', 'roof', walks=((1.55, 3.55), (5.6, 7.2)))
    for k in range(8):                                                       # 衛星の巻き貝と飛び梁
        a = 22.5 + 45 * k; hh = [25, 19][k % 2]; r = [2.0, 1.6][k % 2]; d = [13.0, 16.4][k % 2]; yb = [9.8, 5.2][k % 2]; R_ = rot([0, 1, 0], a); at = R_ @ [0, 0, d] + [0, yb, 0]; P, I, S, v, f2 = shell(hh, r, 8, .75, 1.3, 'shoulder', 56, 12, .08, 8); h.b.add((P, I), 'pearl', shellcol(st, S, v, 'trim', 'roof2' if k % 2 else 'roof'), TRS(at)); h.raw([it(lathe(np.array([(r * 1.5, -.1), (r * 1.5, .5), (r * 1.25, .7), (r, 1.1)]), 32), 'pearl', st['trim'], TRS(at))]); h.raw(finial(st, 2.2, .28, True), TRS(at + [0, hh * .985, 0]))
        for j in range(5): y, rr = f2(.7 + j * .55, .4); h.g.put(h.win(.8, 1.5, 'lit' if j % 2 else 'dark'), Scope(at + [0, y - .7, 0], yaw=a - 70 + 47 * j).sub(z=rr))
        t = np.linspace(0, 1, 18); z1 = f(3.0, 0)[1] * .9; yt = yb + hh * .52; arc = np.stack([0 * t, yt + 7.5 * np.sin(t * np.pi * .5) , d - (d - z1) * t], 1); h.raw([it(sweep(arc, np.array([(-.35, -.9), (.35, -.9), (.45, .1), (.2, .35), (-.2, .35), (-.45, .1)]), scale=np.linspace(.8, 1.15, 18)), 'pearl', st['trim'])] + [it(ball(.22, 10, 7), 'pearl_s', (.95, .02, 30), TRS(arc[i] + [0, .5, 0])) for i in range(2, 17, 3)], np.c_[R_, [0, 0, 0]])
    yc = y0 + H; rt = 9.6 * prof(1.0); h.raw([it(lathe(np.array([(rt * .8, -2.5), (rt * 1.0, -1.6), (rt * 1.35, -.6), (rt * 1.6, .1), (rt * 1.6, .5), (rt * 1.3, .7), (rt * .9, .9)]), 72), 'gold', (.95, .02, 78), TRS([0, yc, 0]))]); petals(h, 9.0, 6, yc - .2, 46, rt * .60, 11, span=96); petals(h, 8.6, 6, yc + .1, 24, rt * .50, 11, 'trim', 'roof2', span=70, a0=30)
    a = np.radians(np.arange(0, 360, 6)); h.raw(railing(st, np.stack([np.sin(a) * rt * 1.5, 0 * a + yc + .5, np.cos(a) * rt * 1.5], 1), .9, .4, True)); h.raw([it(ball(7.4, 110, 72), 'nacre', (.955, .030, 25), TRS([0, yc + 8.9, 0])), it(lathe(np.array([(3.0, 15.5), (2.8, 15.9), (1.1, 16.3), (.6, 17.4), (.9, 17.9), (.5, 18.5), (.18, 21.5), (.03, 26)]), 28), 'gold', (.95, .02, 78), TRS([0, yc, 0])), it(ball(.75, 20, 14), 'pearl_s', (.96, .02, 30), TRS([0, yc + 18.6, 0]))]); h.raw(banner(st, 22.8, 4.2, 1.5, 'roof2'), TRS([0, yc, 0]))
    for k in range(16): q = rot([0, 1, 0], 22.5 * k) @ np.array([0, 5.2 if k % 2 else 9.8, 16.6 if k % 2 else 13.4]); h.raw(planter(st, rg, 2.6), TRS(q))
    for k in range(40): a = 2 * np.pi * k / 40; h.raw([it(ball(.24, 10, 7), 'lamp', (.94, .06, 76), TRS([np.sin(a) * 18.75, 6.35, np.cos(a) * 18.75]))])
    return h
def moat(): U, V = np.meshgrid(np.arange(320) / 320, np.linspace(0, 1, 24), indexing='ij'); r = 20.4 + 6.4 * V; a = 2 * np.pi * U; return ripple(np.stack([np.sin(a) * r, 0 * a - .22, np.cos(a) * r], -1), 320, 24, True)
def ripple(P, nu, nv, cu=False, amp=.045, flow=None):
    """乳色の水面：さざ波を与えた網"""
    Q = P.reshape(-1, 3).copy(); Q[:, 1] += amp * (fbm(Q * [1, .15, 1], .8, 3, 4) * 1.4 + .5 * np.sin(6 * fbm(Q, .35, 2, 8) * 3)); return it((Q, tri_grid(nu, nv, cu)), 's5_milk', (.90, .040, 205))
def nautilus_cathedral():
    """5b 目玉：オウムガイの大聖堂。斜面へ張り出す大基壇 → 三つ扉の正面 → 高さ30mの殻 → 双塔"""
    h = House('b', 9002, .45); st, rg = h.st, h.rg; h.kind = 'point'; W, D = 34., 17.; F = found_wall(h, 21.5, 24, 30); H = 11.; y = h.body(rrect(W, D, 1.2, 4), H, floors=2, eave=.8, at=(0, -4)); z = D / 2 - 4
    for i, x in enumerate((-6.4, 0, 6.4)): k = [1, 1.3, 1][i]; h.raw(door(st, 2.7 * k, 5.0 * k, 'point', 2), TRS([x, .4, z + .1])); h.raw([it(sweep(arch(4.6 * k, 7.4 * k, .6, 'point', 21) + [x, 0, z + .1 + .3 * j], frameprof(.3 + .12 * j, .5), up=(0, 0, 1)), 'pearl', st[['trim', 'roof2', 'trim'][j]], None) for j in range(2)])
    for x in (-13.5, -10.4, 10.4, 13.5): h.g.put(h.win(1.9, 6.0, 'lit', True, 2), Scope((x, 2.2, z)))
    for s in (1, -1): [h.g.put(h.win(1.8, 5.6, 'lit' if j % 2 else 'dark', True, 2), Scope((s * W / 2, 2.4, -4 + (j - 1.5) * 3.8), yaw=90 * s)) for j in range(4)]
    for i, x in enumerate((-13, -8, 0, 8, 13)): h.g.put(h.win(3.4 if i == 2 else 1.9, 6.4 if i == 2 else 6.0, 'lit' if i % 2 == 0 else 'dark', True, 2), Scope((x, 2.2, -D / 2 - 4), yaw=180))      # 背面
    a = np.radians(np.linspace(0, 360, 40, endpoint=False)); q = rrect(W + 1, D + 1, 1.4, 5) + [0, -4]; h.raw(railing(st, np.c_[q[:, 0], 0 * q[:, 0] + y, q[:, 1]], 1.1, .5, True)); h.raw([it(stack(rrect(24, 13, 4, 8) + [0, -4], [(.6, y), (.6, y + 1), (0, y + 1.2), (0, y + 2.6), (.5, y + 2.9), (.5, y + 3.4), (-5., y + 4.2)]), 'pearl', st['trim'])]); sh = nautshell(21.2, st, .40, 420, 72, 'wall', 'roof', 2.8, 3.0, -40, 5.0); V = np.concatenate([x[0] for x in sh]); at = np.array([-1.6, y + 2.2 - V[:, 1].min(), -4.5]); h.raw(sh, TRS(at)); top = V[V[:, 1].argmax()] + at; h.raw(finial(st, 6., .95, True), TRS(top - [0, .4, 0]))
    P, I, m, c = fanpart(5.4, st, 15, k=6, nv=18); h.raw([(P, I, m, c)], TRS([0, H + .2, z + .7])); h.raw(porthole(st, 1.9, 'lit'), TRS([0, 9.0, z + .15]))
    for s in (-1, 1):                                                        # 双塔：角の胴に巻き貝の冠、高さ不揃い
        x = s * (W / 2 + 1.2); hh = 20. if s > 0 else 25.; h.b.add(stack(rrect(6.2, 6.2, .5, 3) + [x, z - 2.6], [(.5, -1.), (.5, 1.), (.1, 1.3), (0, 1.35)] + belt(8., .2, .4) + belt(15., .2, .4) + cornice(hh - .7, .6, .7)), 'pearl', 'wall'); fc = Scope((x, 0, z - 2.6), (6.2, hh, 6.2)).faces()
        for i, f_ in enumerate(fc):
            for yy in (2.4, 9.2, 15.9) if hh > 22 else (2.4, 9.2): h.g.put(h.win(1.6, 4.4, 'lit' if rg.random() < .5 else 'dark', True, 2), f_.sub(y=yy)); 
            h.g.put(h.port(.8, 'cool'), f_.sub(y=hh - 2.0)); h.raw([it(box(.9, hh - 1, .5, .08), 'pearl', st['trim'], TRS([e * 2.7, 0, .1])) for e in (-1, 1)], np.c_[f_.R, f_.o])
        p2 = lambda v: (1 - v) ** .85 + .02; P, I, S, v, f3 = shell(21., 3.7, 7, .8, 1.3, 'shoulder', 84, 16, .08, 10); h.b.add((P, I), 'pearl', shellcol(st, S, v, 'trim', 'roof'), TRS([x, hh, z - 2.6])); h.raw(finial(st, 3.2, .42, True), TRS([x, hh + 20.6, z - 2.6]))
        for j in range(9): yy, rr = f3(.35 + j * .42, .4); h.g.put(h.win(1.0, 1.8, 'lit' if j % 3 else 'dark'), Scope((x, hh + yy - .8, z - 2.6), yaw=-60 + 41 * j).sub(z=rr))
        [h.turret(.8, 3.4, hh + .1, (x + e * 3.0, z - 2.6 + 3.0), 'cone', False, False) for e in (-1, 1)]
    stairs(h, 11, 0.9, z + 1.2, .5, .18); 
    for k in range(10): x = (k - 4.5) * 3.7; h.raw(lamp('b', 1), TRS([x, .4, 15.5 - .02 * x * x]))
    for k in range(8): h.raw(planter(st, rg, 3.4), TRS([(k - 3.5) * 4.6, .4, 13.2 - .02 * ((k - 3.5) * 4.6) ** 2]))
    return h
def found_wall(h, R, H, n, col='base'):
    """円い大基壇（下は谷へ深く下りる）：高いアーチの連なり"""
    st = h.st; h.raw([it(lathe(np.array([(R + 2.4, -H), (R + .9, -H * .35), (R + .7, -7.6), (R + 1.0, -7.5), (R + 1.0, -6.9), (R + .6, -6.8), (R + .5, -.9), (R + .9, -.7), (R + 1.0, -.2), (R + .9, .35), (R + .2, .4), (.5, .4)]), 128), 'pearl', st[col])])
    for q in Scope((0, 0, 0), (1, 1, 1)).polar(n, r=R): L = [it(box(1.0, H - 1.2, 1.4, .1), 'pearl', st['trim'], TRS([0, -H, .8])), it(ball(.4, 14, 10), 'pearl_s', (.95, .02, 30), TRS([0, 1.9, .55])), it(box(.7, 1.2, .7, .06), 'pearl', st['trim'], TRS([0, .3, .55]))]; h.raw(L, np.c_[q.R, q.o])
    for q in Scope((0, 0, 0), (1, 1, 1)).polar(n, r=R, a0=180 / n): w = 2 * np.pi * R / n - 1.5; h.raw(window(st, w, 4.6, 'round', 'lit' if h.rg.random() < .35 else 'dark', False, 15, 2, 2), np.c_[q.R, q.at(0, -6.2, .62)]); h.raw(window(st, w, 5.2, 'round', 'lit' if h.rg.random() < .25 else 'dark', False, 15, 2, 2), np.c_[q.R, q.at(0, -13.8, 1.0 + 1.5 * (13.9 - H * .35) / (H * .65))])
    rb = lambda y: R + .9 + 1.5 * (-y - H * .35) / (H * .65); y0 = -14.7; r0 = rb(y0); h.raw([it(lathe(np.array([(r0 - .2, y0 - .5), (r0 + .35, y0 - .4), (r0 + .5, y0 - .1), (r0 + .35, y0 + .2), (r0 - .2, y0 + .3)]), 128), 'pearl', st['trim'])])      # 窓の下は帯で見切り、貝の畝を谷まで降ろす
    if H > 17: yy = np.linspace(y0 - .3, -H, 6); h.raw([it(tube(np.array([[np.sin(t) * rb(y), y, np.cos(t) * rb(y)] for y in yy]), .5 * np.pi * R / n / 1.6, 10), 'pearl', st['wall' if i % 2 else col]) for i, t in enumerate(np.arange(2 * n) * np.pi / n)])
    a = np.radians(np.arange(0, 360, 4)); h.raw(railing(st, np.stack([np.sin(a) * (R + .55), 0 * a + .4, np.cos(a) * (R + .55)], 1), 1.0, .5, True))
def twin_cathedral():
    """5c 目玉：藤の双塔大聖堂。巨大な帆立の薔薇窓、鱗屋根の身廊、飛び梁、二本の尖塔（62mと54m）"""
    h = House('c', 9003, .45); st, rg = h.st, h.rg; h.kind = 'point'; found_wall(h, 21, 16, 28); W, L_ = 13., 26.; H = 17.; z = 9.; y = h.body(rrect(W, L_, .3, 2) + [0, z - L_ / 2], H, floors=2, eave=.6); h.raw([it(stack(rrect(W + 9, L_ - 2, .3, 2) + [0, z - L_ / 2 - .5], [(.3, -.6), (.3, 1), (0, 1.1)] + cornice(8.0, .5, .6) + [(-4.0, 11.5)]), 'pearl', st['trim'])])
    for s in (1, -1):
        for j in range(6): zz = z - 3.2 - j * 4.0; h.g.put(h.win(1.7, 5.2, 'lit' if j % 2 else 'cool', True, 2), Scope((s * (W / 2 + 4.5), 1.6, zz), yaw=90 * s)); h.g.put(h.win(1.5, 4.2, 'lit' if j % 3 else 'dark', False, 1), Scope((s * W / 2, 12.0, zz), yaw=90 * s)); t = np.linspace(0, 1, 14); arc = np.stack([s * (W / 2 + 6.2 - 6.0 * t), 9.5 + 5.6 * np.sin(t * np.pi / 2), 0 * t + zz + 2.0], 1); h.raw([it(sweep(arc, np.array([(-.3, -.6), (.3, -.6), (.3, .15), (-.3, .15)])), 'pearl', st['trim']), it(box(1.1, 13, 1.0, .08), 'pearl', st['wall'], TRS([s * (W / 2 + 6.4), -.5, zz + 2.0])), it(lathe(np.array([(.75, 12.5), (.6, 13), (.02, 16.2)]), 8), 'pearl', st['roof'], TRS([s * (W / 2 + 6.4), 0, zz + 2.0]))])
    for s in (1, -1): M = np.c_[rot([0, 1, 0], 90 * s), [0, 0, z - L_ / 2]]; h.raw(roof_plane([(W / 2 + .7, y - .2), (W * .30, y + 3.4), (0, y + 8.6)], -L_ / 2, L_ / 2, st, rg, .72), M)
    V, I = extrude(np.array([(-W / 2 - .4, y - .3), (W / 2 + .4, y - .3), (W * .29, y + 3.2), (0, y + 8.3), (-W * .29, y + 3.2)]), L_ - .4); h.b.add((np.stack([V[:, 0], V[:, 2], V[:, 1] + z - L_ + .2], 1), I[:, ::-1]), 'pearl', 'base'); P, I, m, c = fanpart(6.4, st, 17, k=6, nv=20); h.raw([(P, I, m, c), it(ball(1.0, 24, 16), 'pearl_s', (.96, .025, 300), TRS([0, .5, 1.4]))], TRS([0, y - 1.2, z + .1]))
    for k in range(13): a = np.radians(-78 + 13 * k); h.raw(porthole(st, .52, 'lit' if k % 2 else 'cool'), TRS([np.sin(a) * 3.9, 10.4 + np.cos(a) * 3.9, z + .12]))
    h.raw(porthole(st, 1.5, 'cool'), TRS([0, 10.6, z + .12])); h.raw(door(st, 3.0, 6.0, 'point', 3), TRS([0, .5, z + .5])); [h.raw([it(sweep(arch(4.0 + 1.1 * j, 7.2 + .8 * j, .6, 'point', 21) + [0, 0, z + .1 + .28 * j], frameprof(.34, .5), up=(0, 0, 1)), 'pearl', st[['trim', 'roof', 'trim'][j]])]) for j in range(3)]
    for s, HH in ((-1, 62.), (1, 54.)):
        x = s * (W / 2 + 3.4); w = 7.0; h1 = HH * .54; h.b.add(stack(rrect(w, w, .4, 3) + [x, z - 2.4], [(.5, -1.), (.5, 1.2), (.1, 1.5), (0, 1.55)] + belt(9.4, .22, .45) + belt(18.8, .22, .45) + (belt(27., .22, .45) if h1 > 30 else []) + cornice(h1 - .8, .7, .8)), 'pearl', 'wall')
        for f_ in Scope((x, 0, z - 2.4), (w, h1, w)).faces():
            for k, yy in enumerate((2.6, 11.0, 20.2)): h.g.put(h.win(1.9, 5.6, ['dark', 'lit', 'cool'][(k + int(s > 0)) % 3], True, 2), f_.sub(y=yy))
            h.raw([it(box(1.0, h1 - 1, .6, .1), 'pearl', st['trim'], TRS([e * 3.1, 0, .1])) for e in (-1, 1)], np.c_[f_.R, f_.o]); g_ = fanpart(2.7, st, 11, k=4, nv=10); h.raw([g_], np.c_[f_.R, f_.at(0, h1 - .1, .3)])
        h.raw(roof_rev([(w * .60, 0), (w * .46, 3.4), (w * .26, HH - h1 - 9), (.06, HH - h1)], st, rg, .62, 'roof', 'roof2'), TRS([x, h1, z - 2.4])); h.raw(finial(st, 4.4, .55, True), TRS([x, HH - .2, z - 2.4])); [h.turret(.95, 6.5, h1 - 1.0, (x + a * 3.1, z - 2.4 + b_ * 3.1), 'cone', True, True) for a in (-1, 1) for b_ in (-1, 1)]
    stairs(h, 12, 1.0, z + 3.2, .5, .2); [h.raw(lamp('c', 2), TRS([x, .4, 17.5 - abs(x) * .25], 180)) for x in (-12, -8, -4, 4, 8, 12)]; return h
def shell_stage():
    """5d 目玉：帆立の大舞台。下町の崖に張り出す広場、半径9mの立ち貝の真ん中に大真珠、両脇に小塔と回り階段"""
    h = House('d', 9004, .5); st, rg = h.st, h.rg; found_wall(h, 9.6, 26, 16); P, I, w, v = fan(9.0, 15, .035, 8, 40, 172, .34); a, b_ = lch(*st['trim']), lch(*st['roof']); q = np.clip(ss(.25, 1, v) * (.25 + .75 * (1 - w)) + .5 * ss(.93, .97, v), 0, 1)[:, None]; P = P * [1, 1, -1]; h.raw([(xf(P, np.c_[rot([1, 0, 0], -4), [0, .9, -3.4]]), I[:, ::-1], 'pearl', a * (1 - q) + b_ * q)]); h.raw([it(ball(1.9, 48, 32), 'nacre', (.955, .022, 30), TRS([0, 3.1, -1.6])), it(lathe(np.array([(2.6, .3), (2.6, .7), (2.1, .8), (1.8, 1.2), (1.2, 1.3)]), 48), 'gold', (.95, .02, 78), TRS([0, 0, -1.6]))])
    for s in (-1, 1): h.turret(1.7, 11., .3, (s * 8.0, -2.6), 'cone', False); h.turret(1.1, 5.0, .3, (s * 9.0, 2.4), 'onion', False); h.raw(topiary('d', 1 + s), TRS([s * 5.4, .4, 4.6])); h.raw(lamp('d', 1), TRS([s * 3.2, .4, 7.6]))
    for i in range(3): h.raw([it(lathe(np.array([(6.6 - i * 1.0, .2), (6.6 - i * 1.0, .62 + .24 * i), (6.5 - i, .66 + .24 * i), (.1, .66 + .24 * i)]), 72), 'pearl', st['trim' if i % 2 else 'pave'])])
    h.raw(finial(st, 3.0, .5, True), TRS([0, 9.9, -4.0])); return h
def aqua_bay(st, L=12., H=44.):
    """水道橋の一間：柱脚 → 大アーチ → 上段の小アーチ三つ → 水路。上端 y=0、下は H まで（余りは地中）"""
    h = House(st, 77, 0); s = h.st; y1 = -8.4; pw = 2.6; h.b.add(stack(rrect(pw, 3.6, .12, 2), [(1.0, -H), (.55, -24.), (.75, -23.8), (.75, -23.2), (.45, -23.), (.1, y1 - 5.2), (.4, y1 - 5.0), (.4, y1 - 4.5), (0, y1 - 4.4)]), 'pearl', 'wall', TRS([-L / 2, 0, 0])); a = arch(L - pw, 5.2, .02, 'round', 31); pg = np.concatenate([a[1:-1, :2], [(L / 2, 0), (L / 2, 6.6), (-L / 2, 6.6), (-L / 2, 0)]]); V, I = extrude(pg, 3.2)
    for x0 in (0,): h.b.add((np.stack([V[:, 0], V[:, 2] + y1 - 5.4, V[:, 1] - 1.6], 1), I[:, ::-1]), 'pearl', 'wall')
    for z, yw in ((1.6, 0), (-1.6, 180)): h.raw([it(sweep(a * [1.03, 1.03, 1], frameprof(.45, .22), up=(0, 0, 1)), 'pearl', s['trim'], TRS([0, y1 - 5.4, 0])), it(ball(.42, 16, 10), 'pearl_s', (.95, .02, 30), TRS([0, y1 + .45, .2])), it(box(L, .5, .7, .08), 'pearl', s['trim'], TRS([0, y1 + .9, .1]))], np.c_[rot([0, 1, 0], yw), [0, 0, z]])
    b_ = arch(2.9, 5.0, .55, 'round', 17); pg = np.concatenate([b_[1:-1, :2], [(2, 0), (2, 6.2), (-2, 6.2), (-2, 0)]]); V, I = extrude(pg, 2.0)
    for k in (-1, 0, 1): h.b.add((np.stack([V[:, 0] + 4 * k, V[:, 2] + y1 + 1.2, V[:, 1] - 1.0], 1), I[:, ::-1]), 'pearl', 'trim'); [h.raw([it(sweep(b_, frameprof(.22, .16), up=(0, 0, 1)), 'pearl', s['base'])], np.c_[rot([0, 1, 0], yw), [4 * k, y1 + 1.2, z]]) for z, yw in ((1., 0), (-1., 180))]
    h.b.add(box(L, 1.1, 3.0, .08), 'pearl', 'trim', TRS([0, -1.1, 0])); [h.raw([it(box(L, .8, .35, .06), 'pearl', s['trim'], TRS([0, -.1, z]))]) for z in (-1.3, 1.3)]; U, V = np.meshgrid(np.linspace(-L / 2, L / 2, 40), np.linspace(-1.15, 1.15, 10), indexing='ij'); q = ripple(np.stack([U, 0 * U + .42, V], -1), 40, 10); h.raw([(q[0], q[1][:, ::-1], q[2], q[3])]); [h.raw(finial(s, 1.4, .24), TRS([-L / 2, .7, z])) for z in (-1.3, 1.3)]; return h
def canal(t, P, w=6.0, name='s5_canal'):
    """水路と階段滝（外の壁は必ず地面の下まで降ろす）：中心線に沿い、平らな所は静かに、段差では落ちる。乳色の水面・貝の縁石を一枚網で"""
    P = np.asarray(P, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = int(L[-1] / .3); u = np.linspace(0, L[-1], n); Q = np.stack([np.interp(u, L, P[:, k]) for k in (0, 1)], 1); T = norm(gaussian_filter1d(np.gradient(Q, axis=0), 8, axis=0)); N = np.stack([-T[:, 1], T[:, 0]], 1); off = np.linspace(-w / 2 - .8, w / 2 + .8, 9); G = ground(Q[:, :1] + N[:, :1] * off, Q[:, 1:] + N[:, 1:] * off).max(1); y = gaussian_filter1d(G, 3) ; y = np.minimum.accumulate(np.maximum(y, G)) + .25   # 上から下へ、決して登らない
    y = np.maximum(y, G + .10); st = np.floor(y / 1.6) * 1.6; fr = (y - st) / 1.6; yw = np.maximum(st + 1.6 * ss(.62, 1.0, fr), G + .12); yw = gaussian_filter1d(yw, 1.2); m = 21; v = np.linspace(-1, 1, m); W = np.stack([Q[:, None, 0] + N[:, None, 0] * v * w / 2, yw[:, None] + 0 * v, Q[:, None, 1] + N[:, None, 1] * v * w / 2], -1); sl = np.abs(np.gradient(yw, u)); R = W.reshape(-1, 3); q = ripple(W, n, m, amp=.05); foam = ss(.25, .9, np.repeat(sl, m))[:, None]; X = q[0]; X[:, 1] += .10 * foam[:, 0] * np.sin(np.tile(v, n) * 19 + np.repeat(np.sin(u * 3), m)); C = lch(.88, .045, 205) * (1 - foam) + lch(.95, .022, 215) * foam; I = q[1][:, ::-1]
    t.wy[t.ij(X[:, 0], X[:, 2])] = X[:, 1]; t.b.obj(dict(file=mesh(name + '_w', X, I, C=C), mat='s5_milk')); V, F, o = [], [], 0; st_ = ST['a']; k = np.arange(0, n, 4); Mx = [];
    for e in (-1, 1):
        pr = np.array([(w / 2 - .15, -.5), (w / 2 - .15, .55), (w / 2 + .05, .75), (w / 2 + .75, .75), (w / 2 + .95, .55), (w / 2 + .95, -3.2)]); yy = gaussian_filter1d(maximum_filter1d(yw, 9), 3); Z = np.stack([np.stack([Q[k, 0] + e * N[k, 0] * a, (yy[k] + b) if b > -3 else np.minimum(yy[k] - 1., ground(Q[k, 0] + e * N[k, 0] * a, Q[k, 1] + e * N[k, 1] * a) - .8), Q[k, 1] + e * N[k, 1] * a], 1) for a, b in pr], 1); V.append(Z.reshape(-1, 3)); I = tri_grid(len(k), len(pr)); F.append((I if e < 0 else I[:, ::-1]) + o); o += len(k) * len(pr)
        for i in range(0, n, 10): abs(yy[min(i + 3, n - 1)] - yy[max(i - 3, 0)]) < .7 and Mx.append(np.c_[np.eye(3) * .34, [Q[i, 0] + e * N[i, 0] * (w / 2 + .4), yy[i] + .95, Q[i, 1] + e * N[i, 1] * (w / 2 + .4)]])
    P2, I2, Nn, _ = crease(np.concatenate(V), np.concatenate(F), 38); t.b.obj(dict(file=mesh(name + '_e', P2, I2, N=Nn, C=tone(P2, st_['trim'], .02, .006, 8, .4, 3)), mat='pearl')); t.put('水縁の玉', np.array(Mx)); o_ = np.arange(-w / 2 - 1.2, w / 2 + 1.21, .4); t.mark(Q[:, :1] + N[:, :1] * o_, Q[:, 1:] + N[:, 1:] * o_, 6); return Q, yw
if __name__ == '__main__':
    import json; r = []
    for n, f in dict(pearl=pearl_tower, naut=nautilus_cathedral, twin=twin_cathedral, stage=shell_stage, aq=lambda: aqua_bay('a')).items():
        if len(sys.argv) > 1 and n not in sys.argv[1:]: continue
        d = f().end('s5_lm_' + n); r.append(d); print(n, '%.0fk' % (d['n'] / 1e3), flush=True)
    f = os.path.join(CACHE, 's5_know3.json'); J = json.load(open(f)) if os.path.exists(f) else dict(objects=[]); J = dict(objects=[o for o in J['objects'] if o['file'] not in {q['file'] for q in r}] + r, mats=S5MATS); json.dump(J, open(f, 'w'))

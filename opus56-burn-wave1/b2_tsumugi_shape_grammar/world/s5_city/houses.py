"""建物の種類（15種）。敷地の箱 → 棟 → 階 → 間 → 窓・戸・露台 と Grammar で割り、Bake に焼き込んで一軒の部品にする。+z が正面（通り側）、y=0 が玄関の床。"""
from kit5 import *
class House:
    """一軒分の袋と文法。facade の規則は全種類で共有し、量塊の作り方だけ種類ごとに変える"""
    def __init__(s, st, seed, lit=.32):
        s.k, s.st, s.rg = st, ST[st], np.random.default_rng(seed); s.b = Bake(st, s.rg, lit); s.g = Grammar(s.b, seed); g, b, rg, S = s.g, s.b, s.rg, s.st; s.kind = ['point', 'ogee', 'round'][rg.integers(3)]
        def pane(): u = rg.random(); return 'lit' if u < b.lit * .8 else 'cool' if u < b.lit else 'dark'
        @g.rule('壁')                                                        # 壁 → 階の積み重ね（胴蛇腹つき）
        def _(g, c):
            fh = c.a.get('fh', 3.1); n = max(1, int(round(c.s[1] / fh)))
            for i, f in enumerate(c.split('y', ['1r'] * n)): g('階', f, lv=i, top=i == n - 1)
        @g.rule('階', w=3)
        def _(g, c):
            q = c.repeat('x', c.a.get('bay', 2.1), odd=c.a.get('door', False) and c.a['lv'] == 0); m = len(q) // 2
            for i, x in enumerate(q): g('戸口' if c.a.get('door') and c.a['lv'] == 0 and i == m else '間', x)
        @g.rule('階', w=1.2, when=lambda c: c.s[0] > 5.5 and c.a['lv'] > 0)    # 中央に大窓と露台、両脇は小窓
        def _(g, c):
            a, m, z = c.split('x', ['1r', 2.7, '1r']); g('大窓', m); [g('間', x) for q in (a, z) for x in q.repeat('x', 2.0)]
        @g.rule('間', w=5)
        def _(g, c):
            if c.s[0] < 1.0: return
            h = min(c.s[1] * .60, 2.1); w = min(c.s[0] * .52, 1.15); g.put(s.win(w, h, pane(), c.a.get('hood', False)), c.sub(y=c.s[1] * .24))
        @g.rule('間', w=1.3, when=lambda c: c.a.get('top') and c.s[0] > 1.3)
        def _(g, c): g.put(s.port(.42, pane()), c.sub(y=c.s[1] * .55))
        @g.rule('間', w=1.6, when=lambda c: c.a.get('front') and c.a['lv'] > 0 and c.s[0] > 1.7)
        def _(g, c): g.put(s.win(1.0, 2.2, pane()), c.sub(y=.12)); g.put(b.make('露台小', lambda: balcony(S, 1.7, .75)), c.sub(y=.06))
        @g.rule('大窓')
        def _(g, c): g.put(s.win(1.7, min(c.s[1] * .8, 2.7), pane(), True, 2), c.sub(y=.12)); g.put(b.make('露台大', lambda: balcony(S, 3.0, 1.15)), c.sub(y=.06))
        @g.rule('戸口')
        def _(g, c): u = min(c.s[1] * .80, 2.7); g.put(b.make(f'戸{u:.1f}', lambda: door(S, u * .50, u)), c)
        @g.rule('輪')                                                        # 円い胴：外を向いた間を polar で並べる
        def _(g, c):
            r = c.a['r']; n = max(4, int(2 * np.pi * r / c.a.get('bay', 2.2)))
            for i, q in enumerate(c.polar(n, r=r - .015, face=True, h=c.s[1])):
                if c.a.get('door') and i == 0: g('戸口', Scope(q.o + q.R[:, 2] * .05, q.s, q.R, q.a), lv=0)
                elif not (c.a.get('door') and i in (1, n - 1) and r < 3): g('間', q)
    def win(s, w, h, pane, hood=False, mull=1): w, h = round(w * 10) / 10, round(h * 5) / 5; return s.b.make(f'窓{w}{h}{pane}{int(hood)}{mull}', lambda: window(s.st, w, h, s.kind, pane, hood, 9, mull))
    def port(s, r, pane): return s.b.make(f'丸{r}{pane}', lambda: porthole(s.st, r, pane))
    def raw(s, L, M=None):
        for P, I, m, c in L: s.b.raw.append((xf(P, M) if M is not None else P, I, np.zeros(len(I), np.uint8), [m], c))
    def walls(s, w, d, h, y=0., door=True, front=(0,), bay=2.1, fh=3.1, at=(0, 0), sides=(0, 1, 2, 3), hood=False):
        """長方形の棟の四面"""
        for i, f in enumerate(Scope((at[0], y, at[1]), (w, h, d)).faces()):
            if i in sides: q = Scope(f.o, (f.s[0] - .9, h, 0), f.R); s.g('壁', q, door=door and i == 0, front=i in front, bay=bay, fh=fh, hood=hood and i == 0)
    def body(s, poly, h, y=0., base=.7, eave=.40, floors=0, fh=3.1, col='wall', at=(0, 0), cap=True):
        """腰→胴（階ごとの胴蛇腹）→軒"""
        p = [(.22, y - .6), (.22, y + base - .12), (.10, y + base), (0, y + base + .02)]
        for i in range(1, floors): p += belt(y + i * h / floors - .1, .09, .2)
        p += cornice(y + h - .45, eave, .50); s.b.add(stack(np.asarray(poly) + at, p, cap), 'pearl', col); return y + h + .05
    def dome(s, R, H, y, at=(0, 0), ribs=16, c='roof', gold=True, twist=0., n=None, rib=.05):
        P, I, v, r = onion(R, H, ribs, rib, n or ribs * 6, 34, twist=twist); a, b = lch(*s.st[c]), lch(*s.st['trim']); k = (.55 * (1 - r) ** 2 + .25 * ss(.75, 1, v))[:, None]; s.b.add((P, I), 'pearl', a * (1 - k) + b * k, TRS([at[0], y, at[1]])); s.raw([it(lathe(np.array([(R * 1.02, -.05), (R * 1.10, .02), (R * 1.10, .16), (R * 1.0, .24)]), 40), 'gold' if gold else 'pearl', (.95, .02, 80))], TRS([at[0], y, at[1]]))
        s.raw(finial(s.st, H * .38 + .4, R * .10 + .06), TRS([at[0], y + H * .965, at[1]]))
    def turret(s, r, h, y, at, cap='cone', corbel=True, win=True):
        """隅の小塔：持送りの受け・胴・窓・とんがり屋根"""
        p = ([(.05, -r * 1.5), (r * .35, -r * 1.2), (r * .75, -r * .5), (r * 1.08, -.12), (r * 1.08, 0)] if corbel else [(r * 1.12, -.6), (r * 1.12, .5), (r, .6)]) + [(r, .05 if corbel else .7), (r, h - .4), (r * 1.10, h - .3), (r * 1.18, h - .12), (r * 1.18, h)]; M = TRS([at[0], y, at[1]]); s.raw([it(lathe(np.array(p), 28), 'pearl', s.st['wall'])], M)
        if win: s.g('輪', Scope((at[0], y + h - 3.0, at[1]), (1, 2.6, 1)), r=r, bay=2.3, lv=1)
        if cap == 'cone': H = r * s.rg.uniform(2.6, 3.4); s.raw(roof_rev([(r * 1.32, -.1), (r * 1.0, H * .16), (r * .55, H * .5), (.05, H)], s.st, s.rg, min(.55, r * .42), 'roof', 'roof2' if s.rg.random() < .3 else None), TRS([at[0], y + h, at[1]])); s.raw(finial(s.st, 1.3, .16, s.rg.random() < .35), TRS([at[0], y + h + H, at[1]]))
        else: s.dome(r * 1.12, r * 2.3, y + h, at, 12, 'roof2')
    def end(s, name): s.g.done(); d = s.b.save(name); lo, hi = s.b.size; return d
# ---------- 巻き貝の殻：螺旋(φ)×巻きの中の位置(s) の格子。縫い目がそのまま格子線になる
def shell(H, R, turns, alpha=1., grow=1.35, kind='round', nphi=72, ns=13, knob=0., K=0, rib=0., tip=.02, r0=None):
    Y = lambda T: H * (1 - np.clip(1 - T / turns, 0, 1) ** grow); E = lambda y: R * np.maximum(1 - np.clip(y / H, 0, 1), 0) ** alpha + tip * R if r0 is None else r0(np.clip(y / H, 0, 1)) * R
    if kind == 'round': p = lambda s: .80 + .20 * np.sin(np.pi * s) ** .62
    elif kind == 'shoulder': p = lambda s: np.interp(s, [0, .08, .60, .72, .82, 1], [.80, .88, .985, 1.02, .97, .80])
    else: p = lambda s: .90 + .10 * np.sin(np.pi * s ** .6) ** .9
    n = int((turns + 1) * nphi) + 1; ph = np.linspace(-1, turns, n); sv = np.linspace(0, 1, ns); F, S = np.meshgrid(ph, sv, indexing='ij'); T = F + S; y = Y(np.maximum(T, 0)); r = E(y) * p(S); a = 2 * np.pi * F
    if K: r = r * (1 + knob * np.exp(-((S - .70) / .085) ** 2) * np.maximum(np.cos(K * a), 0) ** 3)
    if rib: r = r * (1 + rib * (np.abs(np.cos(9 * a + 1.5 * S)) - .5) * np.sin(np.pi * S))
    return np.stack([np.sin(a) * r, y, np.cos(a) * r], -1).reshape(-1, 3), tri_grid(n, ns)[:, ::-1], S.ravel(), (y / H).ravel(), lambda T, s: (Y(T), E(Y(T)) * p(s))
def shellcol(st, S, v, a='wall', b='roof', k=.9, at=.35): q = np.clip(k * ss(at, 1.0, v) + .55 * np.exp(-(S / .10) ** 2) + .55 * np.exp(-((1 - S) / .06) ** 2) + .12 * np.sin(S * 19) * ss(.2, .6, S), 0, 1)[:, None]; return lch(*st[a]) * (1 - q) + lch(*st[b]) * q
def t_shell(h, H=16., R=3.2, turns=6, kind='shoulder', alpha=.8, gallery=True, sat=1, c='roof', knob=.05, c0='wall'):
    """巻き貝の塔"""
    st, rg, K = h.st, h.rg, int(rg_int(h.rg, 7, 12)); y0 = 1.0; h.raw([it(lathe(np.array([(R * 1.42, -.6), (R * 1.42, .05), (R * 1.30, .12), (R * 1.30, .40), (R * 1.18, .48), (R * 1.12, .95), (R * .9, 1.02)]), 48), 'pearl', st['base'])]); P, I, S, v, f = shell(H - y0, R, turns, alpha, 1.35, kind, knob=knob, K=K); h.b.add((P + [0, y0, 0], I), 'pearl', shellcol(st, S, v, c0, c))
    for i in range(int(turns)):                                               # 窓は螺旋の縫い目に沿って昇る
        ya, r = f(i + .5, .45); dh = f(i + 1.5, 0)[0] - f(i + .5, 0)[0]
        if dh < 1.7 or r < 1.0: break
        n = max(4, int(2 * np.pi * r / 2.3)); wh = min(dh * .52, 2.1)
        for j in range(n):
            T = i + (j + .5 * (i % 2)) / n + .12; y, r2 = f(T + .22, .22)
            if y < 2.9 and (abs((T - i + .5) % 1 - .5) < .20): continue
            a = (T % 1) * 360; u = rg.random(); q = Scope((0, y0 + y, 0), yaw=a).sub(z=r2 + .02); h.g.put(h.win(min(1.0, wh * .52), wh, 'lit' if u < .28 else 'cool' if u < .36 else 'dark', (i + j) % 3 == 0 and wh > 1.5), q)
    d = R * (.84 if kind != 'round' else .90); h.raw([it(stack(rrect(2.5, 1.5, .1, 2), [(.12, 0), (.12, .5), (0, .55), (0, 3.1), (.16, 3.2), (.16, 3.42), (0, 3.5)]), 'pearl', st['trim'], TRS([0, y0 - .45, d]))]); h.raw(door(st, 1.3, 2.55, steps=3), TRS([0, y0, d + .76]))
    if gallery and H > 11:                                                   # 縫い目を巡る露台
        T0 = rg_int(rg, 1, 3) + .55; t = np.linspace(T0, T0 + .9, 40); q = [f(x, 0) for x in t]; p = np.array([[np.sin(2 * np.pi * x) * (r * 1.02 + .55), y0 + y + .05, np.cos(2 * np.pi * x) * (r * 1.02 + .55)] for x, (y, r) in zip(t, q)]); h.raw([it(sweep(p, np.array([(-.75, -.22), (.42, -.10), (.48, 0), (-.75, 0)])), 'pearl', st['trim'])]); o = norm(p * [1, 0, 1]); h.raw(railing(st, p + o * .40, .9, .40))
    for i in range(sat):
        a = rg.uniform(60, 300); r = R * rg.uniform(.36, .46); T = 1.2 + i * .8; y, rr = f(T, .3); hh = r * rg.uniform(4.5, 6); c0_ = np.radians(a); at = np.array([np.sin(c0_) * (rr + r * .45), y0 + y, np.cos(c0_) * (rr + r * .45)]); h.raw([it(lathe(np.array([(.05, -r * 3.0), (r * .20, -r * 2.5), (r * .42, -r * 1.6), (r * .78, -r * .6), (r * 1.05, -.05), (r * 1.05, .1), (r * .8, .15)]), 24), 'pearl', st['trim'])], TRS(at)); P, I, S, v, f2 = shell(hh, r, 5, .8, 1.3, kind, 40, 8, .05, 7); h.b.add((P, I), 'pearl', shellcol(st, S, v, c0, 'roof2'), TRS(at)); h.raw(finial(st, .9, .12), TRS(at + [0, hh * .985, 0]))
        for j in range(2): y2, r2 = f2(.6 + j * .4, .4); h.g.put(h.port(.30, 'lit' if j else 'dark'), Scope(at + [0, y2, 0], yaw=a - 40 + 80 * j).sub(z=r2))
    h.raw(finial(st, 1.2 + H * .06, .14 + R * .05, rg.random() < .4), TRS([0, H - .25, 0])); return 2 * R * 1.3, 2 * R * 1.3
def rg_int(rg, a, b): return int(rg.integers(a, b))
def t_manor(h, w=9.5, d=8.5, fl=2, R=None, corner='onion', twist=0.):
    """玉葱屋根の館"""
    st, rg = h.st, h.rg; H = fl * 3.4 + .3; y = h.body(rrect(w, d, .5, 3), H, floors=fl); h.walls(w, d, H - .3, .1, hood=True, fh=3.4); R = R or min(w, d) * .36; n = 12
    pw, pd = w / 2 + .15, d / 2 + .15; h.raw(railing(st, np.array([[-pw, y, -pd], [pw, y, -pd], [pw, y, pd], [-pw, y, pd]]), .8, .42, True)); dh = 2.4; h.raw([it(lathe(np.array([(R * 1.12, -.1), (R * 1.12, .25), (R, .3), (R, dh - .45), (R * 1.08, dh - .35), (R * 1.14, dh - .1), (R * 1.14, dh)]), 48), 'pearl', st['wall'])], TRS([0, y, 0])); h.g('輪', Scope((0, y + .15, 0), (1, dh, 1)), r=R, bay=1.8, lv=1); h.dome(R * 1.06, R * 2.15, y + dh, (0, 0), 16, 'roof', twist=twist)
    for sx in (-1, 1):
        for sz in (-1, 1):
            q = (sx * (w / 2 - .1), sz * (d / 2 - .1))
            if corner == 'turret' and sz > 0: h.turret(1.25, 4.6, H - 3.2, q)
            elif corner == 'onion' or sz < 0: h.raw([it(lathe(np.array([(.95, -.1), (.95, .2), (.75, .3), (.72, 1.6), (.92, 1.75), (.95, 1.95)]), 20), 'pearl', st['trim'])], TRS([q[0], y, q[1]])); h.dome(.86, 1.7, y + 1.9, q, 10, 'roof2')
            else: h.raw(column(st, 3.2, .3), TRS([q[0], y, q[1]])); h.raw([it(ball(.5, 14, 10), 'pearl_s', (.95, .02, 30), TRS([q[0], y + 3.7, q[1]]))])
    q = fanpart(1.9, st, 11, k=4, nv=9); h.raw([q], TRS([0, y - .05, d / 2 + .25])); return w + .8, d + 1.2
def t_row(h, w=6.4, d=9., fl=3, shop=True, ped='scallop'):
    """帆立貝の屋根の長屋（隣と壁を接して並ぶ一棟）"""
    st, rg = h.st, h.rg; H = 3.5 + (fl - 1) * 3.0; y = h.body(rrect(w, d, .12, 1), H, floors=fl, eave=.32); f = Scope((0, 0, 0), (w, H - .3, d)).faces(); 
    if shop:                                                                 # 一階は店：大きな三連の口と天幕
        q0, up = f[0].split('y', [3.3, '1r']); L = q0.split('x', [.35, '1r', 1.7, '1r', .35]); h.g('戸口', L[2], lv=0)
        for x in (L[1], L[3]): ww = x.s[0] * .82; h.g.put(h.b.make(f'店{ww:.1f}', lambda: window(st, ww, 2.2, 'round', 'lit' if rg.random() < .7 else 'cool', False, 11, 2)), x.sub(y=.55)); h.raw(awning(st, x.s[0] * .98, 1.3, rg), np.c_[x.R, x.at(0, 2.95, .1)])
        h.g('壁', Scope(up.o, (w - .8, up.s[1], 0), up.R), front=True, fh=3.0, lv=1)
    else: h.g('壁', Scope(f[0].o, (w - .7, H - .3, 0), f[0].R), door=True, front=True, fh=3.1)
    h.g('壁', Scope(f[2].o, (w - .8, H - .3, 0), f[2].R), fh=3.1); 
    for i in (1, 3): h.g('壁', Scope(f[i].at(-.4, 0, 0), (d * .74, H - .3, 0), f[i].R), fh=3.0, bay=3.2)
    for x in (-w / 2 + .22, w / 2 - .22): h.raw([it(box(.40, H - .5, .30, .04), 'pearl', st['trim'], TRS([x, 0, d / 2 + .02]))])
    if ped == 'flat':                                                        # 平屋根：手すりと屋上庭、奥に小部屋
        q = rrect(w + .3, d + .1, .1, 1); h.raw(railing(st, np.c_[q[:, 0], 0 * q[:, 0] + y + .02, q[:, 1]], .95, .40, True)); W2, D2 = w * .5, d * .38; z2 = -d * .24; h.raw([it(stack(rrect(W2, D2, .15, 2) + [0, z2], [(0, y - .1)] + cornice(y + 2.5, .28, .4)), 'pearl', st['wall'])]); h.dome(min(W2, D2) * .50, min(W2, D2) * .85, y + 2.9, (0, z2), 12, 'roof'); h.g.put(h.win(1.0, 1.7, 'lit'), Scope((0, y + .4, z2 + D2 / 2)))
        for k in range(5): h.raw(planter(st, rg, rg.uniform(1.6, 2.6)), TRS([(-.36, .36, -.38, .38, .1)[k] * w, y + .02, (.40, .38, .1, .05, .30)[k] * d]))
        return w, d + .4
    rise = w * rg.uniform(.42, .56) * (1.25 if ped == 'bell' else 1.); K = ((.47, .16), (.33, .36), (.17, .80), (.07, .97)) if ped == 'bell' else ((.40, .42), (.20, .86)); p = lambda s: [(-s * (w / 2 + .10), y)] + [(-s * w * a, y + rise * b) for a, b in K] + [(0, y + rise)]
    for s in (1, -1): M = np.c_[rot([0, 1, 0], 90), [0, 0, 0]]; h.raw(roof_plane(p(s), -d / 2 + .1, d / 2 - .25, st, rg, .58), M)
    e_ = np.array(p(1)); e_ = spline(np.c_[e_, 0 * e_[:, :1]], 22)[:, :2] * [.985, 1] - [0, .07]; pr = np.concatenate([[(-w / 2 - .02, y - .1)], e_, (e_ * [-1, 1])[::-1][1:], [(w / 2 + .02, y - .1)]])      # 屋根と同じ曲線を 44 分割
    V, I = extrude(np.stack([pr[:, 0], pr[:, 1]], 1), d - .5); V = np.stack([V[:, 0], V[:, 2], V[:, 1] - d / 2 + .15], 1); h.b.add((V, I[:, ::-1]), 'pearl', 'base'); h.raw([it(sweep(np.array([[0, y + rise + .04, -d / 2], [0, y + rise + .04, d / 2 - .2]]), circle(.14, 8)), 'pearl', st['trim'])])
    h.g.put(h.port(min(.75, rise * .22), 'lit' if rg.random() < .6 else 'cool'), Scope((0, y + rise * .36, -d / 2 + .14), yaw=180)); h.raw([it(sweep(np.c_[pr[:, 0], pr[:, 1] + .06, 0 * pr[:, 0] - d / 2 + .12], circle(.13, 8)), 'pearl', st['trim'])])      # 裏の妻壁：丸窓と縁取り
    if ped == 'scallop': q = fanpart(w * .60, st, 11, k=5, nv=11, dome=.20); h.raw([q], TRS([0, y - .30, d / 2 - .10])); h.raw([it(ball(.42, 14, 10), 'pearl_s', (.96, .02, 30), TRS([0, y + .12, d / 2 + .32]))])
    elif ped == 'bell': h.g.put(h.port(min(.7, rise * .2), 'lit'), Scope((0, y + rise * .34, d / 2 - .34))); h.raw([it(sweep(np.c_[pr[1:-1, 0], pr[1:-1, 1] + .10, 0 * pr[1:-1, 0] + d / 2 - .30], circle(.17, 8)), 'pearl', st['trim']), it(ball(.30, 14, 10), 'pearl_s', (.96, .02, 30), TRS([0, y + rise + .32, d / 2 - .3]))])
    elif ped == 'step':
        g_ = np.array([(-w / 2, 0), (-w / 2, 1.0), (-w * .36, 1.0), (-w * .36, 2.1), (-w * .2, 2.1), (-w * .2, 3.2), (0, 3.9), (w * .2, 3.2), (w * .2, 2.1), (w * .36, 2.1), (w * .36, 1.0), (w / 2, 1.0), (w / 2, 0)]) * [1, .95 * rise / 2.8]; V, I = extrude(g_, .38, .05); h.b.add((np.stack([V[:, 0], V[:, 2] + y - .1, V[:, 1] + d / 2 - .4], 1), I[:, ::-1]), 'pearl', 'wall'); h.g.put(h.port(.55, 'lit'), Scope((0, y + 1.3, d / 2 - .02)))
        for x, yy in ((-.43, 1.0), (.43, 1.0), (-.28, 2.1), (.28, 2.1), (0, 3.9)): h.raw([it(ball(.20, 10, 7), 'pearl_s', (.95, .02, 40), TRS([x * w, y + yy * .95 * rise / 2.8 + .1, d / 2 - .2]))])
    else: h.raw([it(stack(rrect(2.6, 1.6, .1, 1), [(0, 0), (0, 2.2), (.18, 2.3), (.18, 2.5)]), 'pearl', st['wall'], TRS([0, y + .2, d / 2 - 1.3]))]); h.g.put(h.win(1.1, 1.7, 'lit'), Scope((0, y + .5, d / 2 - .48))); h.raw([fanpart(1.6, st, 9)], TRS([0, y + 2.6, d / 2 - .55]))
    a = (rg.choice([-1, 1]) * w * .26, -d * .22); P, I, S, v, _ = shell(2.6, .42, 4, .5, 1.1, 'round', 24, 7, r0=lambda q: 1 - .35 * q); h.b.add((P, I), 'pearl', shellcol(st, S, v, 'trim', 'roof2'), TRS([a[0], y + rise * .55, a[1]])); return w, d + .4
def awning(st, w, d, rg):
    """天幕：波形の布（縞）と二本の支え"""
    n = max(4, int(w / .32)); U, V = np.meshgrid(np.linspace(0, 1, n * 3 + 1), np.linspace(0, 1, 6), indexing='ij'); sc = np.abs(np.sin(U * n * np.pi)); y = -.55 * d * V ** 1.4 + .06 * sc - (V > .99) * (.18 * sc + .12); G = np.stack([(U - .5) * w, y, np.minimum(V, .97) * d], -1); I = tri_grid(n * 3 + 1, 6)[:, ::-1]; c = np.where((np.floor(U * n * .9999) % 2 == 0)[..., None], lch(*st['roof']), lch(*st['trim'])).reshape(-1, 3); m = G.reshape(-1, 3); return [(np.concatenate([m, m - [0, .035, 0]]), np.concatenate([I, I[:, ::-1] + len(m)]), 'pearl', np.concatenate([c, c * .8]))] + [it(tube(np.array([[x * w / 2, -.5 * d, d * .92], [x * w / 2, -1.0, .02]]), .028, 5), 'gold', (.95, .02, 80)) for x in (-1, 1)]
def nautshell(R, st, w=.40, nu=190, nv=30, c='wall', c2='roof', turns=2.7, g=3.0, tilt=-44, N=5.0):
    """オウムガイ：外の巻きが内の巻きを抱く対数螺旋。口は反った唇と螺鈿の内面を持つ。+z が見せ面。戻り値 造作の列（中心原点、口は右上へ開く）"""
    h_ = (1 - .93 / g) / 2; b = np.arange(nv) * 2 * np.pi / nv
    def P_(U, B, k=1.0, back=0.):
        a = 2 * np.pi * turns * (U - 1); lip = ss(.80, 1, U); a2 = a + lip * (.34 * (np.cos(B) - 1) - .10 * np.cos(2 * B)) - back; ro = R * g ** (a / 2 / np.pi) * (1 + .07 * ss(.955, 1.0, U)); q = h_ * ro * k; r = ro * (1 - h_) + q * np.cos(B); z = np.sign(np.sin(B)) * np.abs(np.sin(B)) ** .92 * w * ro * k * (1 + .012 * np.sin(a * 26) * ss(.2, .6, U)); return np.stack([np.cos(a2) * r, np.sin(a2) * r, z], -1), a
    u = 1 - (1 - np.linspace(0, 1, nu)) ** 1.0; U, B = np.meshgrid(u, b, indexing='ij'); G, a = P_(U, B); f = ss(.42, .62, .5 + .5 * np.sin(a * N + 1.6 * np.cos(B) + .5 * np.sin(a * 2.3))) * ss(.93, .70, U) * (.25 + .75 * ss(-.75, .35, np.cos(B))); f = np.clip(f * .92, 0, 1)[..., None]; C = lch(*st[c]) * (1 - f) + lch(*st[c2]) * f; M = np.c_[rot([0, 0, 1], tilt), [0, 0, 0]]; out = [(xf(G.reshape(-1, 3), M), tri_grid(nu, nv, False, True)[:, ::-1], 'pearl', C.reshape(-1, 3))]
    k = np.linspace(0, 1, 12); K, B2 = np.meshgrid(k, b, indexing='ij'); H = np.stack([P_(np.ones(nv), b, 1 - .06 * ss(0, .12, q) - .40 * q, .9 * q ** 1.3 - .03 * np.sin(np.pi * min(q * 6, 1)))[0] for q in k]); H = np.concatenate([H.reshape(-1, 3), H[-1].mean(0)[None]]); I = np.concatenate([tri_grid(12, nv, False, True), np.stack([np.arange(nv) + 11 * nv, 0 * b.astype(int) + 12 * nv, (np.arange(nv) + 1) % nv + 11 * nv], 1)]); cc = lch(np.r_[np.repeat(np.linspace(.92, .72, 12), nv), .7], .05, 20); out.append((xf(H, M), I[:, ::-1], 'pearl_s', cc)); B0, I0 = ball(R * g ** -turns * 1.05, 20, 12); out.append(it((B0 * [1, 1, 1.0], I0), 'pearl_s', (.95, .03, 40))); return out
def t_theatre(h, R=6.5, cols=7):
    """オウムガイの劇場：列柱の前廊の上に大きな殻が立つ"""
    st, rg = h.st, h.rg; w, d = R * 1.9, R * 1.5; H = 6.2; t = np.linspace(-90, 90, 13); y = h.body(np.concatenate([[(w / 2, -d / 2), (w / 2, d * .1)], np.stack([w / 2 * np.cos(np.radians(np.linspace(8, 172, 17))), d * .1 + d * .42 * np.sin(np.radians(np.linspace(8, 172, 17)))], 1), [(-w / 2, d * .1), (-w / 2, -d / 2)]]), H, floors=2, eave=.55); h.g('壁', Scope((0, .1, -d / 2), (w - 1, H - .4, 0), rot([0, 1, 0], 180)), fh=3.0)
    for s in (1, -1): h.g('壁', Scope((s * w / 2, .1, -d * .2), (d * .55, H - .4, 0), rot([0, 1, 0], 90 * s)), fh=3.0)
    for i, a in enumerate(np.linspace(28, 152, cols)):
        q = np.array([w * .56 * np.cos(np.radians(a)), 0, d * .1 + d * .52 * np.sin(np.radians(a))]); h.raw(column(st, H - .4, .30, 14), TRS(q)); 
        if i < cols - 1: b_ = np.radians(a + 62 / (cols - 1)); n_ = np.array([np.cos(b_) / w, np.sin(b_) / d]); p = np.array([w / 2 * np.cos(b_), .1, d * .1 + d * .42 * np.sin(b_)]); yaw = np.degrees(np.arctan2(*norm(n_))); s = Scope(p, (2, 3.4, 0), yaw=yaw); h.g('戸口' if i in (cols // 2 - 1, cols // 2) else '間', s, lv=0); h.g('間', s.sub(y=3.1, h=2.6), lv=1, top=True)
    a = np.radians(np.linspace(15, 165, 19)); r = np.stack([w * .58 * np.cos(a), 0 * a + H - .35, d * .1 + d * .545 * np.sin(a)], 1); h.raw([it(sweep(r, np.array([(-.55, 0), (.4, 0), (.5, .2), (.5, .45), (-.55, .5)])), 'pearl', st['trim'])]); h.raw(railing(st, r + [0, .5, 0], .85, .42)); q = nautshell(R * .92, st); V = np.concatenate([x[0] for x in q]); top = V[V[:, 1].argmax()]; at = np.array([-.04 * R, y - V[:, 1].min() + .55, -d * .06]); h.raw(q, TRS(at)); h.raw([it(stack(rrect(R * 1.3, R * .85, R * .3, 5), [(.3, 0), (.3, .5), (0, .6), (0, 1.0), (.2, 1.1), (.2, 1.4), (-R * .2, 1.6)]), 'pearl', st['trim'], TRS([at[0], y - .05, at[2]]))])
    for i in range(4): h.raw([it(stack(np.concatenate([[(w * .60, 0)], np.stack([w * (.60 + .035 * i) * np.cos(a), d * .1 + d * (.60 + .05 * i) * np.sin(a)], 1), [(-w * .60, 0)]]), [(0, -.6), (0, -.17 * i), (-.03, .0 - .17 * i)]), 'pearl', st['trim'])])
    for s in (-1, 1): h.turret(1.2, 6.5, 0, (s * (w / 2 + .2), d * .02), 'onion', corbel=False)
    h.raw(finial(st, 2.0, .34), TRS(at + top - [0, .12, 0])); return w + 2.4, d * 1.35
def t_bell(h, w=4.6, H=24., cap='pyr'):
    """鐘楼"""
    st, rg = h.st, h.rg; H1 = H * .62; y = h.body(rrect(w, w, .25, 2), H1, floors=max(2, int(H1 / 4)), eave=.35)
    for x in (-1, 1):
        for z in (-1, 1): h.raw([it(box(.7, H1 - .6, .7, .06), 'pearl', st['trim'], TRS([x * (w / 2 - .22), 0, z * (w / 2 - .22)]))])
    for i, f in enumerate(Scope((0, 0, 0), (w, H1, w)).faces()):
        if i == 0: h.g('戸口', f.sub(z=.05, h=3.4), lv=0)
        for j in range(1, max(2, int((H1 - 4) / 4) + 1)): h.g.put(h.win(.7, 1.8, 'lit' if rg.random() < .3 else 'dark', True), f.sub(y=j * H1 / int(H1 / 4) + .6))
        h.g.put(h.b.make('時の輪', lambda: porthole(st, .95, 'cool')), f.sub(y=H1 - 1.9, z=.02))
        q = f.sub(y=H1 + .1, z=-.35)
        for x in (-1, 1): h.raw([it(sweep(arch(w * .34, 3.4, .55, 'point', 11) + [x * w * .20, 0, 0], frameprof(.2, .34), up=(0, 0, 1)), 'pearl', st['trim'])], np.c_[q.R, q.o])
        h.raw(railing(st, np.array([[-w * .40, 0, .15], [w * .40, 0, .15]]), .7, .36), np.c_[q.R, q.o])
    for x in (-1, 0, 1):
        for z in (-1, 0, 1):
            if x or z: h.raw(column(st, 4.0, .23 if x and z else .13, 10), TRS([x * (w / 2 - .42), H1 + .05, z * (w / 2 - .42)]))
    h.raw([it(lathe(np.array([(.95, 0), (.88, .10), (.62, .55), (.50, 1.15), (.30, 1.45), (.05, 1.55)]), 22), 'gold', (.95, .02, 80), TRS([0, H1 + 1.6, 0])), it(ball(.16, 8, 6), 'gold', (.9, .03, 80), TRS([0, H1 + 1.5, 0])), it(tube(np.array([[0, H1 + 3.1, 0], [0, H1 + 4.1, 0]]), .06, 6), 'gold', (.9, .03, 80))]); y2 = H1 + 4.1; h.b.add(stack(rrect(w, w, .25, 2), [(-.1, y2 - .1), (.05, y2)] + cornice(y2, .45, .6)), 'pearl', 'trim'); y3 = y2 + .6; rh = H - y3
    if cap == 'pyr':
        for k in range(4): h.raw(roof_plane([(w / 2 + .35, 0), (w * .36, rh * .22), (w * .18, rh * .58), (.05, rh)], -w / 2 - .35, w / 2 + .35, st, rg, .52, trimx=lambda q: (w / 2 + .35) * (np.interp(q, [0, .3, .65, 1], [0, .32, .66, .98]))), np.c_[rot([0, 1, 0], 90 * k), [0, y3, 0]])
        h.b.add(lathe(np.array([(w * .66, 0), (w * .46, rh * .22), (w * .22, rh * .58), (.03, rh * .98)]) , 4), 'pearl', 'base', TRS([0, y3 - .06, 0], 45)); 
        for k in range(4): h.raw([it(tube(spline(np.array([[w * .53, 0, w * .53], [w * .375, rh * .22, w * .375], [w * .19, rh * .58, w * .19], [0, rh, 0]]), 14), .10, 6), 'gold', (.95, .02, 80))], np.c_[rot([0, 1, 0], 90 * k), [0, y3, 0]])
        h.raw(finial(st, 1.8, .24, True), TRS([0, y3 + rh - .1, 0]))
    else: h.dome(w * .52, w * 1.15, y3, (0, 0), 16, 'roof2' if cap == 'onion2' else 'roof', twist=.12)
    return w + 1, w + 1
def t_temple(h, nx=6, nz=8, r=.42, H=6.0, roof='hip'):
    """列柱の神殿"""
    st, rg = h.st, h.rg; s_ = 2.3; w, d = (nx - 1) * s_, (nz - 1) * s_
    for i in range(4): h.raw([it(stack(rrect(w + 2 + .8 * (3 - i), d + 2 + .8 * (3 - i), .1, 1), [(0, -.6 if i == 0 else i * .24 - .05), (0, i * .24 + .2), (-.04, i * .24 + .24)]), 'pearl', st['base' if i < 3 else 'trim'])])
    y0 = .96; h.b.make('円柱', lambda: column(st, H, r, 24, 16))
    for i in range(nx):
        for j in range(nz):
            if i in (0, nx - 1) or j in (0, nz - 1): h.g.put('円柱', Scope((-w / 2 + i * s_, y0, -d / 2 + j * s_)))
    y = y0 + H; e = rrect(w + 1.1, d + 1.1, .06, 1); h.b.add(stack(e, [(-.9, y - .02), (0, y), (0, y + .5), (.06, y + .52), (.06, y + 1.0)] + cornice(y + 1.0, .45, .5)), 'pearl', 'trim'); cw, cd = w - 2.2, d - 2.4; h.b.add(stack(rrect(cw, cd, .1, 1), [(.12, y0 - .1), (.12, y0 + .5), (0, y0 + .55), (0, y)]), 'pearl', 'wall'); h.walls(cw, cd, H - .4, y0, fh=H, bay=3.0)
    for i in range(int((w + d) / .9)):                                       # 小壁の玉飾り
        for f in Scope((0, y + .76, 0), (w + 1.2, 1, d + 1.2)).faces():
            x = -f.s[0] / 2 + .45 + i * .9
            if x < f.s[0] / 2 - .3: h.raw([it(ball(.17, 8, 6), 'pearl_s', (.95, .025, 30), TRS(f.at(x, 0, .04)))])
    y += 1.52; W, D = w / 2 + 1.0, d / 2 + 1.0
    if roof == 'hip':
        rh = W * .72; tr = lambda q: W * q * 1.0
        for k, (a, b_) in enumerate(((W, D), (D, W), (W, D), (D, W))):       # 正面・側面の寄棟（棟は z 方向）
            if k % 2: h.raw(roof_plane([(W, 0), (W * .55, rh * .36), (0, rh)], -D, D, st, rg, .75, trimx=tr), np.c_[rot([0, 1, 0], 90 * k), [0, y, 0]])
            else: h.raw(roof_plane([(D, 0), (D - W * .45, rh * .36), (D - W, rh)], -W, W, st, rg, .75, trimx=tr), np.c_[rot([0, 1, 0], 90 * k), [0, y, 0]])
        q = D - W; V = np.array([[-W, 0, -D], [W, 0, -D], [W, 0, D], [-W, 0, D], [0, rh * .9, -q], [0, rh * .9, q]]) * [.97, 1, .97]; h.b.add((V, np.array([[1, 0, 4], [0, 3, 5], [0, 5, 4], [3, 2, 5], [2, 1, 4], [2, 4, 5]])), 'pearl', 'base', TRS([0, y - .05, 0])); h.raw([it(tube(np.array([[0, rh, -q], [0, rh, q]]), .16, 8), 'gold', (.95, .02, 80), TRS([0, y, 0]))]); [h.raw(finial(st, 1.5, .28), TRS([0, y + rh, z])) for z in (-q, q)]
        h.raw([fanpart(W * .62, st, 13, k=5, nv=12)], TRS([0, y - .1, D + .02]))
    else: h.raw([it(lathe(np.array([(W * .86, 0), (W * .86, 1.8), (W * .92, 1.9), (W * .92, 2.1)]), 48), 'pearl', st['wall'], TRS([0, y, 0]))]); h.g('輪', Scope((0, y, 0), (1, 1.9, 1)), r=W * .86, bay=1.9, lv=1); h.raw(roof_rev([(W * .98, 0), (W * .90, W * .30), (W * .58, W * .66), (.05, W * .86)], st, rg, .75, 'roof', 'roof2'), TRS([0, y + 2.1, 0])); h.raw(finial(st, 2.2, .4), TRS([0, y + 2.1 + W * .85, 0])); h.raw([fanpart(W * .55, st, 11)], TRS([0, y - .1, D]))
    return w + 5, d + 5
def t_terrace(h, w=13., d=11., n=4, seedy=0):
    """段々の集合住宅：上の階ほど引っ込み、屋上庭と露台が重なる"""
    st, rg = h.st, h.rg; y = 0.; ww, dd, zc, xc = w, d, 0., 0.
    for i in range(n):
        p = rrect(ww, dd, 1.3, 4); h.b.add(stack(p + [xc, zc], ([(.2, -.6), (.2, .5), (0, .6)] if i == 0 else [(0, y)]) + cornice(y + 2.95, .30, .42)), 'pearl', 'wall' if i % 2 == 0 else 'trim'); h.walls(ww - 1.6, dd, 3.0, y + .05, door=i == 0, front=(0, 1, 3), at=(xc, zc), fh=3.2, bay=2.3)
        for j, f in enumerate(Scope((xc, y, zc), (ww, 3, dd - 1.6)).faces()):
            if j in (1, 3): h.g('壁', Scope(f.o, (f.s[0] * .8, 3.0, 0), f.R), fh=3.2, lv=1, bay=2.6)
        y += 3.36; q = rrect(ww + .3, dd + .3, 1.4, 4) + [xc, zc]; h.raw(railing(st, np.c_[q[:, 0], 0 * q[:, 0] + y, q[:, 1]], .85, .46, True)); nw, nd = max(ww * rg.uniform(.68, .82), 5.2), max(dd - rg.uniform(1.7, 2.3), 5.0); nz = zc - (dd - nd) / 2 + .15; nx = xc + (ww - nw) / 2 * rg.uniform(-.9, .9)
        for k in range(3 + rg_int(rg, 0, 3)): h.raw(planter(st, rg, rg.uniform(1.4, 2.4)), TRS([xc + rg.uniform(-.44, .44) * ww, y, zc + dd / 2 - .7], rg.uniform(0, 360)))
        if i and rg.random() < .6: a = rg.uniform(-.3, .3) * ww; h.raw(awning(st, 2.4, 1.6, rg), TRS([xc + a, y + 2.4, nz + nd / 2 + .05]))
        ww, dd, zc, xc = nw, nd, nz, nx
    R = min(ww, dd) * .42; h.raw([it(lathe(np.array([(R * 1.1, -.05), (R * 1.1, .3), (R, .35), (R, 1.7), (R * 1.12, 1.85), (R * 1.12, 2.0)]), 36), 'pearl', st['wall'], TRS([xc, y, zc]))]); h.g('輪', Scope((xc, y, zc), (1, 1.9, 1)), r=R, bay=1.7, lv=1); h.dome(R * 1.05, R * 1.7, y + 2.0, (xc, zc), 14, 'roof'); return w + .6, d + .6
def t_market(h, R=7., n=12):
    """丸屋根の市場：輪の列柱と浅い大屋根、周りに屋台"""
    st, rg = h.st, h.rg; H = 4.6; h.raw([it(lathe(np.array([(R * 1.16, -.6), (R * 1.16, .16), (R * 1.08, .20), (R * 1.08, .38), (.1, .40)]), 56), 'pearl', st['base'])]); a0 = 180 / n
    for q in Scope((0, .4, 0), (1, H, 1)).polar(n, r=R, a0=a0): h.raw(column(st, H - .2, .30, 14), np.c_[q.R, q.o])
    for q in Scope((0, .4, 0), (1, H, 1)).polar(n, r=R * np.cos(np.pi / n)): h.raw([it(sweep(arch(2 * R * np.sin(np.pi / n) * .84, 1.7, .1, 'shell', 13) + [0, H - 2.0, 0], frameprof(.20, .30), up=(0, 0, 1)), 'pearl', st['trim'])], np.c_[q.R, q.o])
    h.raw([it(lathe(np.array([(R * .92, H + .1), (R * 1.0, H + .1), (R * 1.06, H + .3), (R * 1.06, H + .8), (R * 1.14, H + 1.0), (R * 1.14, H + 1.2)]), 72), 'pearl', st['trim'])]); r2 = R * .62; h.raw([it(lathe(np.array([(r2 * 1.02, .3), (r2, .5), (r2, H + .5)]), 40), 'pearl', st['wall'])]); h.g('輪', Scope((0, .4, 0), (1, 3.6, 1)), r=r2, bay=2.6, door=True, lv=0); h.raw(roof_rev([(R * 1.20, 0), (R * 1.0, R * .20), (R * .62, R * .46), (R * .36, R * .60)], st, rg, .70, 'roof', 'roof2'), TRS([0, H + 1.15, 0])); y = H + 1.15 + R * .56; r3 = R * .34; h.raw([it(lathe(np.array([(r3 * 1.15, -.2), (r3 * 1.15, .1), (r3, .15), (r3, 1.9), (r3 * 1.15, 2.1), (r3 * 1.15, 2.25)]), 32), 'pearl', st['wall'], TRS([0, y, 0]))]); h.g('輪', Scope((0, y + .1, 0), (1, 2.1, 1)), r=r3, bay=1.5, lv=1); h.dome(r3 * 1.08, r3 * 2.0, y + 2.25, (0, 0), 14, 'roof2')
    for q in Scope((0, .3, 0), (1, H, 1)).polar(n, r=R * 1.12):
        if q.a['i'] and rg.random() < .7: M = np.c_[q.R, q.o]; h.raw(awning(st, 2.2, 1.7, rg), np.c_[q.R, q.at(0, 2.6, -.1)]); h.raw([it(box(1.9, .85, .8, .05), 'pearl', st['trim'])], np.c_[q.R, q.at(0, -.3, .7)]); [h.raw([it(ball(rg.uniform(.12, .2), 8, 6), 'pearl_s', CORALS[rg.integers(len(CORALS))])], np.c_[q.R, q.at(x, .66, .7 + rg.uniform(-.2, .2))]) for x in np.linspace(-.75, .75, 6)]
    return R * 2.6, R * 2.6
def t_hall(h, R=9.):
    """大会堂：柱廊をめぐらせた円い公共の館。肋のある大穹窿と頂塔、正面は帆立の玄関"""
    st, rg = h.st, h.rg; H = 8.5; n = 18; h.raw([it(lathe(np.array([(R * 1.36, -.7), (R * 1.36, .15), (R * 1.32, .2), (R * 1.32, .5), (R * 1.27, .55), (R * 1.27, .85), (.1, .9)]), 72), 'pearl', st['base']), it(lathe(np.array([(R * .98, .8), (R * .98, 1.6), (R * .95, 1.7), (R * .95, H + 4.4), (R * 1.0, H + 4.6), (R * 1.05, H + 5.0), (R * 1.05, H + 5.3), (R * .9, H + 5.5)]), 72), 'pearl', st['wall'])])
    h.g('輪', Scope((0, .9, 0), (1, 5.6, 1)), r=R * .95, bay=2.9, lv=0); h.g('輪', Scope((0, H + 1.6, 0), (1, 2.6, 1)), r=R * .95, bay=2.4, lv=1)
    for q in Scope((0, .85, 0), (1, H, 1)).polar(n, r=R * 1.18, a0=180 / n): h.raw(column(st, H - 1.2, .30, 14), np.c_[q.R, q.o])
    h.raw([it(lathe(np.array([(R * 1.12, H - .4), (R * 1.24, H - .4), (R * 1.24, H + .1), (R * 1.30, H + .3), (R * 1.30, H + .6), (R * .94, H + 1.1)]), 72), 'pearl', st['trim'])]); a = np.radians(np.arange(0, 360, 5)); h.raw(railing(st, np.stack([np.sin(a) * R * 1.2, 0 * a + H + .6, np.cos(a) * R * 1.2], 1), .9, .45, True)); h.dome(R * .94, R * 1.35, H + 5.4, (0, 0), 24, 'roof', n=168, rib=.03)
    h.raw([it(stack(rrect(6.4, 4.2, .2, 2) + [0, R * 1.22], [(.3, -.7), (.3, .5), (0, .6)] + cornice(H - .4, .4, .6)), 'pearl', st['trim'])]); h.raw([fanpart(3.6, st, 13, k=5, nv=14)], TRS([0, H + .1, R * 1.22 + 1.7])); h.raw(door(st, 2.4, 4.6, 'point', 4), TRS([0, .85, R * 1.22 + 2.12])); h.raw([it(ball(.55, 18, 12), 'pearl_s', (.96, .02, 30), TRS([0, H + .5, R * 1.22 + 2.3]))]); return R * 2.75, R * 2.9
def t_light(h, H=26., R=2.7):
    """燈台"""
    st, rg = h.st, h.rg; f = lambda y: R * (1.0 + .55 * np.exp(-y / 1.6) - .38 * y / H); ys = np.linspace(0, H * .78, 26); n = 56; band_ = lambda th, k: 1 + .025 * np.sign(np.sin(3 * th - k * 14)); P, I = lathe(np.stack([f(ys), ys], 1), n, sub=70); a = np.arctan2(P[:, 0], P[:, 2]); k = ss(-.12, .12, np.sin(2 * a - P[:, 1] / H * 16))[:, None]; h.b.add((P + norm(P * [1, 0, 1]) * .05 * k, I), 'pearl', lch(*st['wall']) * (1 - k) + lch(*st['roof']) * k); h.raw([it(lathe(np.array([(R * 2.0, -.6), (R * 2.0, .3), (R * 1.8, .4), (R * 1.75, .9), (R * 1.4, 1.0)]), 48), 'pearl', st['base'])]); y1 = H * .78; r = f(y1)
    h.raw([it(lathe(np.array([(r * .9, -1.0), (r * 1.1, -.7), (r * 1.25, -.4), (r * 1.7, -.12), (r * 1.7, .08), (r * .8, .1)]), 40), 'pearl', st['trim'], TRS([0, y1, 0]))]); t = np.radians(np.arange(0, 360, 12)); h.raw(railing(st, np.stack([np.sin(t) * r * 1.58, 0 * t + y1 + .1, np.cos(t) * r * 1.58], 1), .95, .36, True))
    for q in Scope((0, y1, 0), (1, 1, 1)).polar(8, r=r * .86): h.raw(column(st, 2.9, .09, 8), np.c_[q.R, q.o])
    h.raw([it(lathe(np.array([(r * .95, 0), (r * .95, .7), (r * .78, .75)]), 32), 'pearl', st['wall'], TRS([0, y1, 0])), it(ball(r * .56, 20, 14), 'lamp', (.93, .06, 78), TRS([0, y1 + 1.7, 0])), it(lathe(np.array([(r * .35, .6), (r * .5, 1.0), (r * .2, 1.2)]), 16), 'gold', (.95, .02, 80), TRS([0, y1, 0]))]); h.raw(roof_rev([(r * 1.35, 0), (r * .95, r * .42), (r * .45, r * 1.2), (.05, r * 1.9)], st, rg, .42), TRS([0, y1 + 2.95, 0])); h.raw(finial(st, 1.6, .22, True), TRS([0, y1 + 2.9 + r * 1.9, 0]))
    for i in range(int(y1 / 3.0) - 1):
        for j in range(3): a_ = 40 + i * 47 + j * 120; y = 3.4 + i * 3.0; h.g.put(h.win(.8, 1.5, 'lit' if rg.random() < .35 else 'dark', True), Scope((0, y, 0), yaw=a_).sub(z=f(y) + .02))
    h.raw([it(stack(rrect(2.6, 2.2, .1, 2), [(.1, -.6), (.1, .5), (0, .55), (0, 3.2), (.2, 3.4), (.2, 3.6), (0, 3.7)]), 'pearl', st['wall'], TRS([0, 0, R * 1.35]))]); h.raw(door(st, 1.35, 2.6), TRS([0, .1, R * 1.35 + 1.1])); return R * 4, R * 4
def t_mill(h, H=15., R=3.2, blades=8, L=5.2):
    """潮車：潮の流れで回る貝殻の羽根車の塔"""
    st, rg = h.st, h.rg; y1 = H * .72; f = lambda y: R * (1.12 - .34 * y / y1); h.raw([it(lathe(np.array([(R * 1.4, -.6), (R * 1.4, .35), (R * 1.2, .45), (f(.5), .55), (f(y1 * .33), y1 * .33), (f(y1 * .33) + .12, y1 * .33 + .08), (f(y1 * .33) + .12, y1 * .33 + .25), (f(y1 * .35), y1 * .355), (f(y1 * .7), y1 * .7), (f(y1 * .7) + .12, y1 * .7 + .08), (f(y1 * .7) + .12, y1 * .7 + .25), (f(y1 * .72), y1 * .725), (f(y1), y1), (f(y1) * 1.18, y1 + .3), (f(y1) * 1.18, y1 + .6)]), 56), 'pearl', st['wall'])])
    for i in range(3): h.g('輪', Scope((0, [.55, y1 * .37, y1 * .74][i], 0), (1, [y1 * .3, y1 * .3, y1 * .24][i], 1)), r=f(y1 * [.14, .5, .85][i]) + .04, door=i == 0, bay=2.6, lv=i, top=i == 2)
    r = f(y1) * 1.12; h.raw(roof_rev([(r * 1.22, 0), (r * 1.05, r * .55), (r * .62, r * 1.25), (.05, r * 1.75)], st, rg, .52, 'roof', 'roof2'), TRS([0, y1 + .55, 0])); h.raw(finial(st, 1.4, .22), TRS([0, y1 + .5 + r * 1.75, 0])); c = np.array([0, y1 - .2, f(y1) + 1.5]); h.raw([it(tube(np.array([[0, c[1], 0], c + [0, 0, .5]]), .24, 12), 'gold', (.95, .02, 80)), it(ball(.42, 14, 10), 'pearl_s', (.95, .02, 30), TRS(c + [0, 0, .55]))]); a0 = rg.uniform(0, 45); q = fanpart(L * .46, st, 7, 'trim', 'roof', 4, 9, span=105, dome=.18)
    for k in range(blades): Rk = rot([0, 0, 1], a0 + 360 * k / blades); h.raw([it(tube(np.array([[0, .3, 0], [0, L * .62, 0]]), .085, 7), 'gold', (.95, .02, 80)), (xf(q[0], np.c_[rot([0, 1, 0], 24), [0, L * .52, 0]]), *q[1:])], np.c_[Rk, c])
    t = np.radians(np.arange(0, 360, 360 / 48)); h.raw([it(sweep(np.stack([np.sin(t) * L * .56, np.cos(t) * L * .56, 0 * t], 1), circle(.08, 6), closed=True, up=(0, 0, 1)), 'gold', (.95, .02, 80))], TRS(c)); return R * 2.9, R * 3.2
def t_gate(h, H=15., gap=5.4, r=2.4):
    """門塔：二本の塔と渡り廊下、下を通りが抜ける"""
    st, rg = h.st, h.rg; x0 = gap / 2 + r
    for s in (-1, 1): h.turret(r, H, 0, (s * x0, 0), 'cone', corbel=False); [h.g('輪', Scope((s * x0, y, 0), (1, 2.9, 1)), r=r, bay=2.6, lv=1) for y in np.arange(2.2, H - 6, 3.4)]; h.raw([it(lathe(np.array([(r, 0), (r + .14, .06), (r + .14, .24), (r, .3)]), 40), 'pearl', st['trim'], TRS([s * x0, y, 0])) for y in np.arange(5.4, H - 3, 3.4)])
    a = arch(gap, 6.4, .5, 'point', 21); yb = 9.6; pg = np.concatenate([a[1:-1, :2], [(gap / 2 + 1, 3.2), (gap / 2 + 1, yb), (-gap / 2 - 1, yb), (-gap / 2 - 1, 3.2)]]); V, I = extrude(pg, 3.0); h.b.add((np.stack([V[:, 0], V[:, 2], V[:, 1] - 1.5], 1), I[:, ::-1]), 'pearl', 'wall'); p = frameprof(.36, .30)
    for z, yw in ((1.5, 0), (-1.5, 180)): M = np.c_[rot([0, 1, 0], yw), [0, 0, z]]; h.raw([it(sweep(a, p, up=(0, 0, 1)), 'pearl', st['trim']), it(ball(.4, 14, 10), 'pearl_s', (.95, .02, 30), TRS([0, 6.85, .25]))], M); [h.g('間', Scope((0, 6.9, z), (1.7, 2.7, 0), rot([0, 1, 0], yw)).sub(x=x), lv=1, top=False) for x in (-1.75, 0, 1.75)]; h.raw([it(box(gap + 2, .35, .5, .06), 'pearl', st['trim'], TRS([0, yb - .15, .1]))], M); h.raw(railing(st, np.array([[-gap / 2, 0, .2], [gap / 2, 0, .2]]), .9, .36), np.c_[rot([0, 1, 0], yw), [0, yb + .2, z]])
    h.raw([fanpart(2.6, st, 13, k=5, nv=11)], TRS([0, yb + .1, .3])); h.raw([fanpart(2.6, st, 13, k=5, nv=11)], TRS([0, yb + .1, -.3], 180)); return gap + 4 * r + 1, r * 2.6
def t_green(h, R=5., H=4.6):
    """泡のドームの温室：骨組（建築）と泡の膜は別の部品。中に珊瑚の庭"""
    st, rg = h.st, h.rg; h.raw([it(lathe(np.array([(R * 1.12, -.6), (R * 1.12, .3), (R * 1.02, .4), (R * 1.0, 1.3), (R * 1.06, 1.4), (R * 1.06, 1.6), (R * .9, 1.62), (R * .9, .5), (.05, .5)]), 56), 'pearl', st['wall'])]); n = 14; t = np.linspace(0, np.pi / 2, 15); dm = np.stack([0 * t, 1.55 + H * np.sin(t), R * np.cos(t)], 1)
    for k in range(n): h.raw([it(tube(dm, .085, 6), 'gold' if k % 2 else 'pearl', (.93, .03, 80))], np.c_[rot([0, 1, 0], 360 * k / n), [0, 0, 0]])
    for q in (.22, .48, .74): a = np.arange(0, 48) * 2 * np.pi / 48; h.raw([it(sweep(np.stack([np.sin(a) * R * np.cos(q * np.pi / 2), 0 * a + 1.55 + H * np.sin(q * np.pi / 2), np.cos(a) * R * np.cos(q * np.pi / 2)], 1), circle(.055, 6), closed=True), 'pearl', st['trim'])])
    h.raw(finial(st, 1.8, .34), TRS([0, 1.5 + H, 0])); h.raw([it(stack(rrect(2.4, 1.6, .1, 2), [(0, -.6), (0, 3.0), (.18, 3.1), (.18, 3.3), (0, 3.4)]), 'pearl', st['wall'], TRS([0, 0, R]))]); h.raw([fanpart(1.6, st, 9)], TRS([0, 3.3, R + .5])); h.raw(door(st, 1.3, 2.5), TRS([0, .1, R + .8]))
    for k in range(9): a, r = rg.uniform(0, 6.28), R * .7 * rg.random() ** .5; h.raw(planter(st, rg, rg.uniform(3.0, 6.0)), TRS([np.sin(a) * r, .45, np.cos(a) * r]))
    return R * 2.5, R * 2.6
def bubble_dome(R=5., H=4.6): t = np.linspace(0, np.pi / 2, 20); a = np.stack([np.maximum(R * .985 * np.cos(t), 1e-3), 1.55 + H * .985 * np.sin(t)], 1); b = a[::-1] * [.985, .985]; return lathe(np.concatenate([a, b, a[:1]]), 56)
def t_snail(h, R=3.0, H=5.5, turns=3.4):
    """巻貝の小家：ずんぐりした殻がそのまま家"""
    st, rg = h.st, h.rg; P, I, S, v, f = shell(H, R, turns, .62, 1.25, 'round', 72, 13, rib=.035); h.b.add((P + [0, .5, 0], I), 'pearl', shellcol(st, S, v, 'wall', 'roof', .95, .15)); h.raw([it(lathe(np.array([(R * 1.22, -.6), (R * 1.22, .1), (R * 1.12, .2), (R * 1.08, .5), (R * .8, .55)]), 44), 'pearl', st['base'])]); h.raw([it(stack(rrect(2.3, 1.6, .15, 2), [(0, 0), (0, 2.9), (.14, 3.0), (.14, 3.2), (0, 3.25)]), 'pearl', st['trim'], TRS([0, .1, R * .80]))]); h.raw([fanpart(1.7, st, 9)], TRS([0, 3.2, R * .80 + .55])); h.raw(door(st, 1.2, 2.4, canopy=False), TRS([0, .5, R * .80 + .81]))
    for a in range(45, 330, 48): y, r = f(.62 + a / 360, .4); h.g.put(h.port(.42, 'lit' if rg.random() < .45 else 'dark'), Scope((0, 1.4 + .3 * (a % 2), 0), yaw=a).sub(z=f(.45, .45)[1] * .99))
    h.raw(finial(st, .9, .16), TRS([0, H + .42, 0])); return R * 2.5, R * 2.5
def t_hip(h, w=7.5, d=7., fl=2, wing=True):
    """寄棟の家と小さな翼"""
    st, rg = h.st, h.rg; H = fl * 3.0 + .3; y = h.body(rrect(w, d, .3, 2), H, floors=fl); h.walls(w, d, H - .3, .1, fh=3.0); W, D, rh = w / 2 + .4, d / 2 + .4, min(w, d) * rg.uniform(.40, .55); m = min(W, D)
    def hip(W, D, rh, at):
        m = min(W, D)
        for k in range(4):
            a, b_ = (W, D) if k % 2 == 0 else (D, W); h.raw(roof_plane([(b_, 0), (b_ - m * .5, rh * .38), (b_ - m, rh)], -a, a, st, rg, .55, trimx=lambda q: m * q), np.c_[rot([0, 1, 0], 90 * k), at])
        e, z = W - m, D - m; V = np.array([[-W, 0, -D], [W, 0, -D], [W, 0, D], [-W, 0, D], [-e, rh * .88, -z], [e, rh * .88, -z], [e, rh * .88, z], [-e, rh * .88, z]]) * [.97, 1, .97]; h.b.add((V, np.array([[1, 0, 4], [1, 4, 5], [2, 1, 5], [2, 5, 6], [3, 2, 6], [3, 6, 7], [0, 3, 7], [0, 7, 4], [4, 7, 6], [4, 6, 5]])), 'pearl', 'base', TRS(np.array(at) - [0, .05, 0])); [h.raw([it(tube(np.array([[sx * W, .10, sz * D], [sx * (W - m * .5), rh * .40 + .10, sz * (D - m * .5)], [sx * (W - m), rh + .10, sz * (D - m)]]), .17, 8), 'pearl', st['trim'])], TRS(at)) for sx in (-1, 1) for sz in (-1, 1)]; h.raw(finial(st, 1.2, .2, rg.random() < .3), TRS(np.array(at) + [e * .9, rh, z * .9]))
    hip(W, D, rh, (0, y - .02, 0))
    if wing: s = rg.choice([-1, 1]); q = (s * (w / 2 + 1.3), 0, .4); h.b.add(stack(rrect(3.2, d * .6, .2, 2) + [q[0], q[2]], [(.15, -.6), (.15, .6), (0, .65)] + cornice(2.9, .28, .4)), 'pearl', 'trim'); f = Scope((q[0], .1, q[2]), (2.6, 3, d * .6)).faces(); [h.g('間', f[i], lv=0) for i in (0, 2, 1 if s > 0 else 3)]; hip(1.85, d * .3 + .3, 1.3, (q[0], 3.3, q[2]))
    q = Scope((rg.uniform(-.2, .2) * w, y + rh * .12, D - m * .34)); h.raw([it(stack(rrect(1.5, 1.6, .08, 1), [(0, -.5), (0, 1.5), (.1, 1.6), (.1, 1.75)]), 'pearl', st['wall']), ], np.c_[q.R, q.o]); h.g.put(h.win(.8, 1.3, 'lit'), q.sub(z=.81, y=.1)); h.raw([fanpart(.95, st, 7, k=3, nv=6)], np.c_[q.R, q.at(0, 1.65, .7)]); return w + (3.4 if wing else .6), d + .8
def t_keep(h, w=6.5, H=20., n=3):
    """重ね塔の邸：八角の胴が段々に細くなる高層の館"""
    st, rg = h.st, h.rg; y, r = 0., w / 2; hs = np.array([1.0, .8, .62, .5][:n]); hs = hs / hs.sum() * H * .78
    for i in range(n):
        p = ngon(8, r / np.cos(np.pi / 8), 22.5); h.b.add(stack(p, ([(.25, -.6), (.25, .6), (0, .7)] if i == 0 else [(0, y - .05)]) + cornice(y + hs[i] - .5, .45, .55)), 'pearl', 'wall' if i % 2 == 0 else 'trim')
        for q in Scope((0, y + .1, 0), (1, hs[i] - .5, 1)).polar(8, r=r): h.g('壁', Scope(q.o, (q.s[0] * .92, q.s[1], 0), q.R), door=i == 0 and q.a['i'] == 0, bay=2.4, front=q.a['i'] in (0, 1, 7), fh=3.1)
        y += hs[i] + .05; a = np.radians(22.5 + np.arange(8) * 45); rr = r / np.cos(np.pi / 8) + .28; h.raw(railing(st, np.stack([np.sin(a) * rr, 0 * a + y, np.cos(a) * rr], 1), .8, .42, True))
        if i == 0: [h.turret(.8, 3.2, y - 1.4, (np.sin(np.radians(b_)) * rr, np.cos(np.radians(b_)) * rr), 'cone') for b_ in (67.5, -67.5)]
        r *= .74
    if rg.random() < .5: h.dome(r * 1.25, r * 2.8, y, (0, 0), 16, 'roof', twist=.10)
    else: h.raw(roof_rev([(r * 1.5, -.05), (r * 1.15, r * .6), (r * .5, r * 2.1), (.05, H - y + r)], st, rg, .55, 'roof', 'roof2'), TRS([0, y, 0])); h.raw(finial(st, 2.0, .26, True), TRS([0, y + H - y + r - .1, 0]))
    return w + 1.2, w + 1.2
# ---------- 目録：記号 → (作る関数, 街区の色, 引数)
def catalogue():
    C = []; a = lambda nm, fn, st_, seed_, **k: C.append((nm, fn, st_, seed_, k))
    for i, (st, H, R, t, k, al, c0) in enumerate([('a', 30, 4.0, 9, 'shoulder', .75, 'wall'), ('a', 21, 3.4, 7, 'round', .85, 'wall'), ('a', 13, 3.0, 5, 'shoulder', .7, 'trim'), ('r', 26, 3.6, 9, 'round', .9, 'wall'), ('f', 17, 3.2, 6, 'shoulder', .7, 'trim'), ('r', 11, 2.8, 5, 'round', .75, 'wall'), ('c', 28, 3.6, 10, 'flat', .85, 'wall'), ('e', 16, 3.3, 6, 'shoulder', .75, 'wall'), ('d', 14, 2.8, 6, 'round', .8, 'wall'), ('d', 9, 2.6, 4, 'shoulder', .7, 'trim'), ('f', 24, 3.5, 8, 'flat', .85, 'wall'), ('g', 25, 3.6, 8, 'round', .85, 'wall'), ('g', 13, 3.0, 5, 'shoulder', .75, 'wall'), ('h', 19, 3.3, 7, 'round', .85, 'wall')]): a('巻貝塔', t_shell, st, 100 + i, H=H, R=R, turns=t, kind=k, alpha=al, sat=[2, 1, 1, 2, 1, 0, 2, 1, 1, 0, 1, 2, 0, 1][i], c0=c0, knob=.085 if k == 'shoulder' else .0)
    for i, (st, w, d, fl, co, tw) in enumerate([('a', 11, 10, 3, 'onion', .15), ('a', 9, 9, 2, 'turret', 0), ('r', 9.5, 8.5, 2, 'pearl', .2), ('f', 8.5, 8, 3, 'turret', 0), ('c', 10, 9, 3, 'onion', .25), ('e', 9, 8, 2, 'pearl', 0), ('d', 8.5, 7.5, 2, 'onion', .1), ('g', 9, 8.5, 3, 'onion', .2), ('h', 9, 8, 2, 'turret', .1)]): a('玉葱館', t_manor, st, 200 + i, w=w, d=d, fl=fl, corner=co, twist=tw)
    for i, (st, w, fl, sh, pe) in enumerate([('a', 6.4, 4, 1, 'scallop'), ('a', 7.0, 5, 1, 'step'), ('a', 6.0, 4, 0, 'dormer'), ('r', 6.4, 3, 0, 'scallop'), ('f', 5.8, 3, 0, 'step'), ('f', 7.0, 3, 1, 'dormer'), ('r', 6.0, 4, 0, 'bell'), ('c', 6.4, 3, 0, 'scallop'), ('c', 6.0, 4, 1, 'step'), ('e', 7.0, 3, 1, 'dormer'), ('d', 6.0, 2, 1, 'scallop'), ('d', 5.4, 2, 0, 'dormer'), ('d', 6.4, 3, 1, 'step'), ('a', 6.2, 4, 0, 'bell'), ('a', 7.4, 3, 1, 'flat'), ('r', 7.0, 3, 1, 'flat'), ('r', 5.8, 4, 0, 'step'), ('f', 6.2, 4, 1, 'scallop'), ('f', 6.6, 3, 0, 'flat'), ('g', 6.4, 4, 0, 'step'), ('g', 6.0, 3, 1, 'bell'), ('g', 7.0, 3, 0, 'flat'), ('g', 5.8, 4, 0, 'dormer'), ('h', 6.4, 3, 1, 'bell'), ('h', 6.0, 4, 0, 'dormer'), ('h', 6.8, 3, 0, 'flat'), ('c', 6.6, 3, 0, 'flat'), ('e', 6.2, 4, 0, 'bell'), ('e', 6.4, 3, 1, 'step'), ('d', 6.0, 2, 0, 'bell'), ('c', 5.8, 4, 1, 'bell'), ('c', 6.8, 3, 0, 'step'), ('e', 6.8, 4, 0, 'flat'), ('c', 6.2, 4, 0, 'dormer')]): a('長屋', t_row, st, 300 + i, w=w, fl=fl, shop=bool(sh), ped=pe, d=[9, 9.5, 8.5][i % 3])
    for i, (st, w, fl, sh, pe) in enumerate([('d', 6.2, 3, 0, 'scallop'), ('d', 5.6, 3, 1, 'step'), ('f', 6.0, 2, 0, 'scallop'), ('f', 5.8, 3, 0, 'bell'), ('d', 6.6, 2, 0, 'flat')]): a('崖の家', t_row, st, 350 + i, w=w, fl=fl, shop=bool(sh), ped=pe, d=6.2)      # 奥行の浅い崖の家
    for i, (st, R, c) in enumerate([('a', 7.5, 7), ('b', 6, 7), ('c', 6.5, 7), ('d', 4.8, 5)]): a('劇場', t_theatre, st, 400 + i, R=R, cols=c)
    for i, (st, w, H, cp) in enumerate([('a', 5.2, 34, 'pyr'), ('r', 4.6, 27, 'onion'), ('c', 4.6, 30, 'pyr'), ('d', 4.0, 21, 'onion2'), ('g', 4.4, 29, 'pyr')]): a('鐘楼', t_bell, st, 500 + i, w=w, H=H, cap=cp)
    for i, (st, x, z, ro) in enumerate([('a', 6, 9, 'hip'), ('b', 6, 6, 'dome'), ('c', 6, 8, 'hip'), ('d', 4, 5, 'hip')]): a('神殿', t_temple, st, 600 + i, nx=x, nz=z, roof=ro, H=[6.5, 5.6, 6, 4.6][i], r=[.45, .40, .42, .34][i])
    for i, (st, w, d, n) in enumerate([('a', 15, 12, 5), ('a', 12, 10, 4), ('r', 14, 11, 4), ('f', 11, 9, 3), ('c', 13, 11, 5), ('e', 11, 9, 3), ('d', 10, 8.5, 3), ('g', 12, 10, 4), ('h', 11, 9, 3)]): a('段々住宅', t_terrace, st, 700 + i, w=w, d=d, n=n)
    for i, (st, R, n) in enumerate([('a', 8.5, 14), ('b', 6.5, 12), ('c', 7, 12), ('d', 5.5, 10)]): a('市場', t_market, st, 800 + i, R=R, n=n)
    for i, (st, H, R) in enumerate([('a', 30, 2.9), ('h', 25, 2.6), ('c', 34, 3.0), ('d', 18, 2.2)]): a('燈台', t_light, st, 900 + i, H=H, R=R)
    for i, (st, H, R, bl) in enumerate([('a', 19, 3.6, 10), ('r', 15, 3.2, 8), ('c', 17, 3.4, 8), ('d', 12, 2.7, 7)]): a('潮車', t_mill, st, 1000 + i, H=H, R=R, blades=bl, L=H * .36)
    for i, (st, H, g, r) in enumerate([('a', 19, 6, 2.8), ('b', 15, 5, 2.3), ('c', 17, 5.4, 2.4), ('d', 13, 5.4, 2.1)]): a('門塔', t_gate, st, 1100 + i, H=H, gap=g, r=r)
    for i, (st, R, H) in enumerate([('a', 7, 6.2), ('b', 5, 4.8), ('c', 6, 6.5), ('d', 4, 3.6)]): a('温室', t_green, st, 1200 + i, R=R, H=H)
    for i, (st, R, H, t) in enumerate([('a', 3.2, 7, 4), ('r', 3.0, 5.6, 3.4), ('c', 3.0, 6.4, 4), ('d', 2.8, 5.2, 3.2), ('d', 2.4, 4.6, 3), ('f', 3.0, 5.8, 3.6), ('h', 2.8, 5.2, 3.2)]): a('巻貝家', t_snail, st, 1300 + i, R=R, H=H, turns=t)
    for i, (st, w, d, fl, wi) in enumerate([('a', 8, 7.5, 3, 0), ('r', 7.5, 7, 2, 1), ('f', 6.5, 6.5, 2, 0), ('c', 7.5, 7, 2, 1), ('e', 6.5, 6.5, 3, 0), ('d', 6.5, 6, 1, 1), ('d', 6, 5.6, 2, 0), ('r', 6.5, 6.5, 3, 0), ('g', 7, 7, 3, 0), ('h', 7, 6.5, 2, 1)]): a('寄棟', t_hip, st, 1400 + i, w=w, d=d, fl=fl, wing=bool(wi))
    for i, (st, w, H, n) in enumerate([('a', 8.5, 33, 4), ('a', 7.0, 24, 3), ('f', 6.5, 21, 3), ('c', 7.5, 28, 4), ('d', 5.5, 15, 2), ('g', 7.0, 26, 3), ('r', 6.5, 19, 3), ('h', 6.0, 20, 3)]): a('重ね塔', t_keep, st, 1500 + i, w=w, H=H, n=n)
    for i, (st, R) in enumerate([('a', 5.6), ('b', 5.4), ('c', 5.4)]): a('大会堂', t_hall, st, 1600 + i, R=R)
    return C
def build(names=None, verbose=False):
    """部品を彫る。戻り値 [dict(kind,st,spec,w,d,h,name)]"""
    out = []; tot = 0
    for i, (n, f, st, seed, k) in enumerate(catalogue()):
        if names is not None and n not in names: continue
        h = House(st, seed); w, d = f(h, **k); nm = f's5_h{i:02d}'; spec = [h.end(nm)]
        if n == '温室': P, I = bubble_dome(k['R'], k['H']); mesh(nm + 'b', P, I); spec.append(dict(file=nm + 'b', mat='bubble', n=len(I)))
        lo, hi = h.b.size; tot += spec[0]['n']; out.append(dict(kind=n, st=st, spec=spec, w=float(w), d=float(d), h=float(hi[1]), name=f'{n}{i}', box=(lo.round(2).tolist(), hi.round(2).tolist()), log=h.b.log))
        if verbose: print(nm, n, st, '%.1fk' % (spec[0]['n'] / 1e3), 'w%.1f d%.1f h%.1f' % (w, d, hi[1]), (hi - lo).round(1), flush=True)
    for o in out: o['sig'] = o['kind'] if o['kind'] not in ('長屋', '崖の家') else '長屋' + catalogue()[int(o['name'][len(o['kind']):])][4]['ped']
    print('建物の部品', len(out), '種', '%.2fM' % (tot / 1e6)); return out
if __name__ == '__main__':
    import json; r = build(sys.argv[1:] or None, True); f = os.path.join(CACHE, 's5_know.json'); J = json.load(open(f)) if os.path.exists(f) else dict(objects=[], mats=S5MATS); J['objects'] = [o for o in J['objects'] if o['file'] not in {q['file'] for x in r for q in x['spec']}] + [q for x in r for q in x['spec']]; J['mats'] = S5MATS; json.dump(J, open(f, 'w'))

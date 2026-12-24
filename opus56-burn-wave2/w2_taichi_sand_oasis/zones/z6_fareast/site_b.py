"""b: 崖の彫り門・岩窟の町・桟道・つり橋・頂の砦・ふもとの村。崖の面は格子とレイの探索で見つける"""
def run(G):
    globals().update({k: v for k, v in G.items() if not k.startswith('__')}); global CF, box3; CF = ST.Cliff(); box3 = []; gate_(); terraces(); caves_(); fort(); village(); yard()
def surfd(x, y, fx, fy, w, zs, n=9, lo=-40, hi=64, st=1.):
    """正面方向 (fx,fy) の家を置く線の各点から、奥へ何 m で岩の高さ z に届くか。戻り値 [高さ][横]"""
    s = np.arange(lo, hi, st); u = np.linspace(-w / 2, w / 2, n); tx, ty = -fy, fx; X = x + tx * u[:, None] - fx * s[None]; Y = y + ty * u[:, None] - fy * s[None]; H = np.maximum.accumulate(Z.h(X, Y), 1); o = []
    for z in zs: k = np.argmax(H >= z, 1); o.append(np.where(H[:, -1] >= z, s[k], hi))
    return np.array(o)
def at(az, z): d = float(CF.at(np.nan_to_num(CF.front(z), nan=2600.), az)); return (*[float(q) for q in TR.bearing(az, d)], d)
def facing(x, y, e=30., w=.55):
    A, B = np.meshgrid((-e, 0, e), (-e, 0, e)); g = T.normal(x + A.ravel(), y + B.ravel(), 9.)[:, :2].mean(0); c = np.array([3 - x, -61 - y]); c /= np.linalg.norm(c); g = g / (np.linalg.norm(g) + 1e-6) * w + c * (1 - w); return g / np.linalg.norm(g)
def gate_():
    global GX, GY, GYAW, GZ, gw
    best = None
    for _ in range(130):
        az, z = r.uniform(21.6, 24.6), r.uniform(94, 106); x, y, d = at(az, z); f = facing(x, y, w=.25); s = surfd(x, y, *f, 98, (z, z + 34, z + 56), 11, st=2.); fr = s[0].min(); sc = np.ptp(s[0]) + .5 * np.clip(s[1].max() - fr - 46, 0, 99) + .5 * np.clip(s[2].max() - fr - 58, 0, 99) + 14 * abs(az - 22.9) + 1.2 * sum(max(0, float(ST.need(x - f[1] * q, y + f[0] * q)) + float(Z.h(x - f[1] * q, y + f[0] * q)) - z) for q in (-44, 0, 44)) + 40 * (f @ np.array([math.sin(math.radians(az)), math.cos(math.radians(az))]) > -.80)
        if best is None or sc < best[0]: best = (sc, x, y, z, f, fr, az)
    sc, x, y, z, f, fr, az = best; mid_ = float(surfd(x, y, *f, 21, (z + 1.,), 9)[0].min()); fr = min(fr - 1., mid_ - 17.5)  # 広間（奥行き16m）に岩が入らない所まで前へ出す
    GX, GY, GZ, GYAW = x - f[0] * fr, y - f[1] * fr, z, ST.yaw_of(*f); gw = lambda a, b, c=0.: (*np.add((GX, GY), rotv(a, b, GYAW)), GZ + c); print('彫り門', [round(float(q), 1) for q in (GX, GY, GZ, GYAW, az, sc)])
    g = CL.gate(); pw = [dict(name=f'win{k}', type='window', pos=(x_, .4, 9.8), size=(4.2, 9.2, 1.), interact=dict(pos=(x_, -6, 1.5), action='light')) for k, x_ in enumerate((-36.2, -27.6, -18.8, 18.8, 27.6, 36.2))]; P('gate', g, 'building', [dict(name='portal', type='door', pos=(0, 1, 12.7), size=(14, 25.5, 3), interact=dict(pos=(0, -9, 1.5), action='open')), dict(name='moon', type='prop', pos=(0, -5.3, 43.), size=(9.6, 9.6, 2)), dict(name='tholos', type='tower', pos=(0, 16, 60), size=(21, 38, 21))] + [dict(name=f'brazier{k}', type='lamp', pos=(x_, -9.5, 8.6), size=(1.6, 2.2, 1.6), interact=dict(pos=(x_, -12, 1.5), action='light')) for k, x_ in enumerate((-43, -27.6, -9.5, 9.5, 27.6, 43))] + pw); Z.put('gate', GX, GY, z=GZ, yaw=GYAW, tint=tint(-.01, 1.7, 46)); mark('landmark', 'b', '彫り門', *gw(0, -4, 34), 75, '岩山を彫った幅90mの門。列柱・尖頭の大戸口・三日月の破風・円堂')
    D = 38.; foot = float(np.mean([Z.h(*gw(a, -D - 4)[:2]) for a in (-40, -20, 0, 20, 40)])); H = float(np.clip(GZ - foot + 1., 14, 34)); P('court', CL.forecourt(112., D, H), 'building', [dict(name='undergate', type='door', pos=(0, -D - 7, -H + 9.5), size=(8, 15, 1), interact=dict(pos=(0, -D - 12, -H + 1.5), action='open'))]); Z.put('court', GX, GY, z=GZ, yaw=GYAW, tint=tint(-.02, 1.6, 48)); mark('mid', 'b', '前庭と対の大階段', *gw(0, -D - 4, -4), 45, f'前庭の台。左右へ {H:.0f}m 降りる階段'); G_court = (D, H)
    P('camelgod', CL.camel_statue(), 'prop'); [Z.put('camelgod', *gw(s * 25, -21, .05), yaw=GYAW + s * 6, tint=tint(-.03, 1.7, 48)) for s in (-1, 1)]; mark('mid', 'b', '座るらくだの巨像', *gw(-25, -28, 7), 16, '門を守る高さ12mの石のらくだ。首に花輪')
    fl = .06; q = gw(-21.9, -33.0, fl); P('lad8', ladder([0, 0, 0], [0, 2.4, 8.6], .8, .42), 'prop'); Z.put('lad8', *q, yaw=GYAW + 62); k = np.add(q[:2], rotv(0, 1.30, GYAW + 62)); Z.put('p_kid', *k, z=GZ + 5.1, yaw=GYAW + 62 + 180, scale=.7, interact=dict(pos=(0, -1, 1), action='greet')); who('p_point', *gw(-19.3, -35.0, fl), GYAW + 108); who('p_carry', *gw(-19.4, -31.2, fl), GYAW + 70); who('p_jar', *gw(-17.2, -33, fl), GYAW + 90); mark('story', 'b', '石のらくだに花輪をかける子', *k, GZ + 6, 11, 'はしごに登った子が巨像の首に花輪をかけ、下の大人が指さして見守る')
    oc = [(-25, -23, 10.5), (25, -23, 10.5), (-19, -33.5, 3), (0, -16, 5)]
    def court(name, label, n, foot=1.2, kind='small', z=fl, note='', **k_):
        g = 0
        for _ in range(500):
            if g >= n: break
            a, b = r.uniform(-52, 52), r.uniform(-35, -11.5)
            if any(math.hypot(a - c[0], b - c[1]) < foot + c[2] for c in oc): continue
            oc.append((a, b, foot)); w = gw(a, b, z); yw = r.uniform(0, 360)
            if k_.get('who'): who(name, *w, yw)
            else: Z.put(name, *w, yaw=yw, scale=k_.get('s', 1.) * r.uniform(.95, 1.1), tint=hue())
            g += 1
            if label: mark(kind, 'b', label, w[0], w[1], w[2] + .6, k_.get('rr', 4), note)
    P('barrow', join([box(1.5, .9, .5, .03, 'wood', z=.55), box(1.3, .72, .1, mat='dates', z=1.02)] + [K.lathe([(.05, -.05), (.42, -.05), (.42, .05), (.05, .05)], 14, 'wood_dark').rot('x', 90).move(-.35, s * .55, .42) for s in (-1, 1)] + [bar([.6, s * .38, .7], [2., s * .34, .8], .07, mat='wood_pale') for s in (-1, 1)] + [bar([.75, 0, 0], [.75, 0, .6], .08, mat='wood')]), 'prop'); P('stall', join([bar([a, b, -.1], [a, b, 2.5 + .3 * (b > 0)], .11, mat='wood') for a in (-1.6, 1.6) for b in (-1.1, 1.1)] + [box(3.2, 1.1, .85, .04, 'wood', z=0).move(0, -.5, 0), decim(K.cloth('awning', 3.8, 2.7, 1., 'cloth_stripe'), .11).move(0, 1.2, 2.95), pots(4, 8).scale(.6).move(-1., -.5, .86), basket(.26, 4).move(.2, -.5, .86), basket(.26, 5, 'cloth_saffron').move(.95, -.5, .86)]), 'shop', [dict(name='counter', type='prop', pos=(0, -.5, .45), size=(3.2, .9, 1.1), interact=dict(pos=(0, -1.6, 1), action='open'))])
    court('stall', '門前の屋台', 3, 2.6, 'mid', rr=8, note='門前の小さな店'); court('jar_big', '大がめ', 3, .8); court('pots0', '壺', 2, 1.2); court('barrow', '手押し車', 3, 1.8); court('sacks1', '麻袋', 2, 1.3); court('crate_d', 'なつめ椰子の木箱', 2, .9); court('basket', '籠', 3, .5); court('rugset', '敷物', 3, 1.7); court('post', '街灯', 3, .6); court('barrel', '樽', 2, .7); court('c_sit', 'すわるらくだ', 3, 2., who=1); court('laundry1', '洗濯物', 1, 3.2); court('palm_b', '', 3, 1.2, None, z=-.1)
    for n in ('p_staff', 'p_walk', 'p_jar', 'p_carry', 'p_stand', 'p_sit', 'p_sew'): court(n, '', 2, .8, None, who=1)
    for k in range(3): P(f'crag{k}', CL.boulder(k))
    for s in (-1, 1):  # 彫り残しと崩れの岩塊: 門と崖の継ぎ目
        for _ in range(9): a, b = s * r.uniform(53, 68), r.uniform(0, 34); w = gw(a, b); g = float(Z.h(*w[:2])); q = r.uniform(4, 9); Z.put(f'crag{int(r.integers(3))}', w[0], w[1], z=g + q * .2, rot=(r.uniform(-20, 20), r.uniform(-20, 20), r.uniform(0, 360)), scale=(q, q * r.uniform(.7, 1.1), q * r.uniform(.8, 1.4)), tint=hue(.03, .4))
    P('drumfall', join([lathe([(1e-3, 0), (1.62, 0), (1.62, 2.6), (1e-3, 2.6)], 18, 'rock_pale', ribs=10, rib=.07).rot('x', 90).rot('z', a).move(x_, y_, 1.5) for x_, y_, a in ((0, 0, 20), (3.9, -2.4, 74), (-3.4, -1.7, -35))] + [rubble(8, 3., 4, .9, ('rock_pale', 'rock'))]), None); w = gw(33, -12.6, .02); Z.put('drumfall', *w, yaw=GYAW + 10); mark('trace', 'b', '折れた列柱', *w, 12, '右から2本目の柱が折れ、輪切りの石が前庭に転がる'); box3.append((*gw(0, 10)[:2], GZ + 30, 60., 60.))
def clash(x, y, z, w, h): return any(math.hypot(x - b[0], y - b[1]) < (w + b[3]) * .5 and abs(z - b[2]) < (h + b[4]) * .5 for b in box3)
def terraces():
    """高さごとに崖の包絡線をたどって桟道を張り、谷はつり橋で渡し、奥に家を並べる"""
    global PATHS
    for n, a, k in (('walk', False, 0), ('walk_l', True, 0), ('walk_u', False, 1), ('walk_d', False, -1)): P(n, CL.walk_mod(4.2, a, k), 'bridge', [dict(name='lantern', type='lamp', pos=(0, -2., 2.5), size=(.9, 1.5, .9), interact=dict(pos=(0, -.4, 1), action='light'))] if a else [])
    for k in range(8): m, p = CL.cliffhouse(k + SEED % 7, k == 6); P(f'ch{k}', m, 'house', p)
    wd = [float(np.ptp(Z.protos[f'ch{k}']['mesh'].P[:, 0])) for k in range(8)]; ht = [float(Z.protos[f'ch{k}']['mesh'].P[:, 2].max()) for k in range(8)]; PATHS = []; nb = 0; hc = 0; gaz = ST.azd(GX, GY)[0]; hw_ = math.degrees(60 / 2400)
    levels = [103, 118, 134, 150, 166, 183]
    for li, z in enumerate(levels):
        env, f = CF.env(z); 
        for a0, a1 in ((19.1 + .12 * (li % 3), gaz - hw_), (gaz + hw_, 27.4)):
            if a1 - a0 < .4 or (a0 > gaz and z > 170 and False): continue
            az = np.arange(a0, a1, .02); d = CF.at(env, az) - 1.4; q = np.stack(TR.bearing(az, d), -1); q = resample(q, 4.); n = len(q); g = np.array([CF.at(f, ST.azd(*p)[0]) - ST.azd(*p)[1] for p in q]); far = g > 11; i = 0; seg = []
            while i < n - 1:
                j = i
                if far[i]:
                    while j < n - 1 and far[j]: j += 1
                    L = (j - i) * 4.
                    if 22 <= L <= 90 and i > 0 and j < n - 1 and nb < 5:
                        a, b = q[max(i - 1, 0)], q[min(j + 1, n - 1)]; P(f'rope{nb}', CL.ropebridge([0, 0, 0], [b[0] - a[0], b[1] - a[1], 0]), 'bridge'); Z.put(f'rope{nb}', *a, z=z); m_ = (a + b) / 2; mark('mid', 'b', 'つり橋', *m_, z, 48, '崖の谷をまたぐ縄のつり橋'); nb += 1; i = j + 1; continue
                    j = i
                e = q[i + 1] - q[i]; m_ = (q[i] + q[i + 1]) / 2
                if g[i] < 26 and not clash(*m_, z, 3, 3): Z.put('walk_l' if i % 4 == 1 else 'walk', *m_, z=z, yaw=math.degrees(math.atan2(e[1], e[0])), tint=hue(.05, .4)); seg.append(m_)
                i += 1
            PATHS += [(z, p) for p in seg]
            i = 1.  # 家: 道に沿って幅だけ進みながら、面に合う所へ
            while i < n - 3:
                k = int(r.integers(8)); w = wd[k]; c_ = q[min(int(i + w / 8), n - 2)]; nx = q[min(int(i + w / 8) + 3, n - 1)] - q[max(int(i + w / 8) - 3, 0)]; fx, fy = nx[1], -nx[0]; L = math.hypot(fx, fy); fx, fy = fx / L, fy / L
                s = surfd(*c_, fx, fy, w * .92, (z - 17., z, z + ht[k] * .85), 7, -14, 40, .5); fr = float(np.percentile(s[1], 12)); ok = s[0].max() <= fr + .6 and s[2].min() - fr < 17 and fr < 15
                x, y = c_[0] - fx * fr, c_[1] - fy * fr
                if ok and not clash(x - fx * 6, y - fy * 6, z + ht[k] / 2, w * .94, ht[k] * .8) and r.random() < .93:
                    Z.put(f'ch{k}', x, y, z=z + .02, yaw=ST.yaw_of(fx, fy) + r.normal(0, 3), tint=hue(.05, .9)); box3.append((x - fx * 6, y - fy * 6, z + ht[k] / 2, w, ht[k])); hc += 1; i += w / 4. + .4
                    if hc % 5 == 2: mark('mid', 'b', '崖の家', x + fx * 2, y + fy * 2, z + 5, 13, '岩に埋まる段々の家。戸口は桟道に向く')
                else: i += 1.
    print('崖の家', hc, 'つり橋', nb, '桟道', len(PATHS)); PATHS.sort(key=lambda p: p[1][0])
    env = [CF.env(z)[0] for z in levels]; k = 0  # 段をつなぐ斜めの木の階段
    for li in range(5):
        z0, z1 = levels[li], levels[li + 1]; n = int(math.ceil((z1 - z0) / 2.45))
        for a0 in (r.uniform(19.5, 20.6), r.uniform(21.0, 21.6)):
            sg = 1 if li % 2 else -1; a0 += .75 * (sg < 0); m = 0
            for i in range(n):
                a = a0 + math.degrees((i + .5) * 4.2 / 2430) * sg; z = z0 + (i + .5) * (z1 - z0) / n; d = float(min(CF.at(env[li], a) - 4.4, CF.at(CF.env(z)[0], a) - 1.8)); x, y = TR.bearing(a, d); x, y = float(x), float(y); t = math.radians(a); Z.put('walk_u' if sg > 0 else 'walk_d', x, y, z=z, yaw=math.degrees(math.atan2(-math.sin(t), math.cos(t))), scale=(1, 1, (z1 - z0) / n / 2.45), tint=hue(.05, .4)); m += 1
            if k < 2 and li in (1, 3): mark('mid', 'b', '崖の木の階段', x, y, z, 16, '桟道の段と段をつなぐ'); k += 1
    ok = [p for p in PATHS]; names = [('pots1', '壺'), ('basket', '籠'), ('sacks0', '麻袋'), ('crate', '木箱'), ('jar_big', '大がめ')]
    for i in range(34):
        z, p = ok[int(r.integers(len(ok)))]; n_, l = names[i % 5]
        if i < 12: Z.put(n_, p[0] + r.normal(0, .3), p[1] + .5, z=z + .02, yaw=r.uniform(0, 360), scale=.8, tint=hue()); mark('small', 'b', l, *p, z + .6, 4)
        else: who(['p_walk', 'p_jar', 'p_staff', 'p_carry', 'p_stand'][i % 5], p[0], p[1], z + .02, r.choice([100, 280]) + r.normal(0, 15))
    # 渡し綱の洗濯物と旗（段の間）
    P('bunting', join([rope([-9, 0, 0], [9, 0, 0], 1.6, .05, 14, k=4)] + [decim(K.cloth('curtain', 1.5, 1., 2., ['cloth_red', 'cloth_saffron', 'cloth_teal', 'cloth_rose', 'cloth_cream', 'cloth_violet'][k % 6], .03, k % 3), .2).move(-7.6 + k * 1.9, 0, -1.6 * (1 - ((-7.6 + k * 1.9) / 9) ** 2)) for k in range(9)]), 'prop')
    for i in range(9): z, p = ok[int(r.integers(len(ok)))]; az = ST.azd(*p)[0]; Z.put('bunting', p[0] + 1.6 * math.sin(math.radians(az)) * -1, p[1] - 1.6 * math.cos(math.radians(az)), z=z + 5.5 + r.uniform(-.5, 1), yaw=-az, tint=hue()); (mark('small', 'b', '崖の洗濯物', p[0], p[1], z + 4.5, 11) if i < 4 else None)
def caves_():
    """岩の面を無作為に探し、面が平らで急な所へ窓の列を彫る"""
    for k in range(5): P(f'cave{k}', CL.caves(k, 3 + k % 3), 'house', [dict(name=f'win{j}', type='window', pos=((j - (2 + k % 3) / 2) * 4.6, .5, 4.2), size=(2.6, 5., .6), interact=dict(pos=((j - (2 + k % 3) / 2) * 4.6, -1, 2), action='light')) for j in range(3 + k % 3)])
    g = 0
    for _ in range(1500):
        if g >= 24: break
        az, z = r.uniform(19.2, 28.3), r.uniform(108, 200); k = int(r.integers(5)); w = (3 + k % 3) * 4.6 + 3; x, y, d = at(az, z)
        if d > 2600 or not bool(TR.visible(x, y, z + 6, n=120)[0]): continue
        f = facing(x, y, 8.); s = surfd(x, y, *f, w, (z - 13, z, z + 8), 7, -16, 40, 1.); fr = float(np.percentile(s[1], 12)); x, y = x - f[0] * fr, y - f[1] * fr
        if s[0].max() > fr + .6 or s[2].min() - fr > 13 or clash(x, y, z + 5, w * .8, 12): continue
        Z.put(f'cave{k}', x, y, z=z, yaw=ST.yaw_of(*f), tint=tint(-.05, 1.6, 40)); box3.append((x, y, z + 5, w, 12)); g += 1
        if g % 8 == 1: mark('mid', 'b', '岩窟の窓', x, y, z + 5, 14, '岩に彫った尖頭の窓の列')
    print('岩窟', g)
def yard():
    """砦の中庭: 兵の家、天幕、洗濯物、荷、らくだ。塔から離れた平らな所へ投下"""
    cx, cy, ring_ = FT; V = ring_ - [cx, cy]; ang = np.unwrap(np.arctan2(V[:, 1], V[:, 0])); Ra = np.hypot(*V.T); got = [(cx, cy, 12.)]
    items = [('villa0', 6.5), ('villa1', 6.5), ('villa2', 6.5), ('villa3', 6.5), ('tent0', 6.), ('tent1', 6.), ('stall', 3.), ('laundry0', 3.), ('camel_sit', 2.4), ('camel_sit', 2.4), ('barrow', 2.), ('crate', 1.6), ('barrel', 1.6), ('pots0', 1.6), ('sacks', 1.6), ('palm_c', 2.), ('palm_a', 2.), ('post', 1.4)] + [('p_stand', 1.2), ('p_staff', 1.2), ('p_carry', 1.2), ('p_kid', 1.2)] * 2; have = set(Z.protos)
    for nm, rad in items:
        if nm not in have: print('中庭 なし', nm); continue
        for _ in range(900):
            t = r.uniform(ang.min(), ang.max()); lim = float(np.interp(t, *(lambda i: (ang[i], Ra[i]))(np.argsort(ang)))); q = r.uniform(12, max(lim - rad - 3.5, 12.1)); x, y = cx + q * math.cos(t), cy + q * math.sin(t); e = np.arange(8) * math.pi / 4
            if q + rad + 3 > lim or any(math.hypot(x - a, y - b) < c + rad for a, b, c in got) or np.ptp(Z.h(x + rad * np.cos(e), y + rad * np.sin(e))) > (1.6 if rad > 3 else .9): continue
            got.append((x, y, rad)); a = r.uniform(0, 360) if rad < 3 else math.degrees(math.atan2(-(x - cx), y - cy)) + 180 + r.normal(0, 12); Z.put(nm, x, y, yaw=a, foot=rad * .5, tint=hue(.03, .6)); break
    print('中庭', len(got) - 1, '/', len(items))
def fort():
    """頂の平らな所の縁を探って城壁を回し、張り出しに塔を立てる"""
    az = np.arange(20.8, 23.6, .1); t8 = np.arange(8) * math.pi / 4; bst = max((float(Z.h(TR.bearing(a, d)[0] + 26 * np.cos(t8), TR.bearing(a, d)[1] + 26 * np.sin(t8)).min()) - .01 * (d - 2510), a, d) for a in az for d in np.arange(2500, 2580, 8.)); cx, cy = [float(q) for q in TR.bearing(bst[1], bst[2])]; t = np.linspace(0, 2 * np.pi, 73); R = []
    for a in t: s = np.arange(6, 62, 1.); h = Z.h(cx + s * np.cos(a), cy + s * np.sin(a)); bad = h < float(Z.h(cx, cy)) - 5; R.append(s[np.argmax(bad)] if bad.any() else 62.)
    R = np.array(R); R = ST.nd.gaussian_filter1d(ST.nd.minimum_filter1d(R, 5, mode='wrap'), 1.6, mode='wrap') - 3.5; R[-1] = R[0]; ring_ = np.stack([cx + R * np.cos(t), cy + R * np.sin(t)], -1); g0 = float(Z.h(cx, cy)); m, top = CL.fort_wall(Z, ring_, g0, cx, cy, 9.); P('fortwall', m, 'building'); Z.put('fortwall', cx, cy, z=g0); hw_ = float(top[0]); global FT; FT = (cx, cy, ring_); print('砦', round(cx), round(cy), 'z', round(g0), '方位', round(bst[1], 1), '半径', R.min().round(), R.max().round())
    for k in range(4): P(f'drum{k}', CL.drum(k, [6.5, 9.5, 7.5, 6.][k], [19, 27, 23, 18][k], k), 'tower')
    front = [i for i in range(72)]; sel = []
    for i in sorted(front, key=lambda i: -R[i]):
        if all(min(abs(i - j), 72 - abs(i - j)) >= 9 for j in sel): sel.append(i)
        if len(sel) >= 6: break
    for k, i in enumerate(sel): e = ring_[i]; Z.put(['drum0', 'drum3', 'drum2', 'drum0', 'drum3', 'drum0'][k], *e, z=float(min(Z.h(*e), g0)) - .5, yaw=r.uniform(0, 30), tint=hue(.03, .5))
    Z.put('drum1', cx, cy, z=g0 - .5, yaw=10, tint=hue(.03, .4)); box3.append((cx, cy, g0 + 10, R.mean() * 2, 40)); mark('mid', 'b', '頂の砦', cx, cy, g0 + 12, 62, 'ずんぐりした丸塔と、のろし台の屋根。岩山の縁に沿う城壁'); 
    for k in range(4): a = 6.28 * (k + .4) / 4; q = (cx + R.mean() * .56 * math.cos(a), cy + R.mean() * .56 * math.sin(a)); Z.put('palm_c' if k % 2 else 'palm_a', *q, tint=hue()); Z.put(['pots0', 'barrel', 'crate', 'post'][k], q[0] + 2.5, q[1] - 2, tint=hue()); who('p_staff' if k % 2 else 'p_stand', q[0] - 2, q[1] - 3, None, r.uniform(0, 360))
    # 頂の縁の風の塔: 都の輪郭（方位19まで）と砦の間、砦の右。平らで全景から足元まで見える所だけ
    from . import salt as SA
    for k, a in enumerate((19.14, 19.50, 19.88, 23.05, 23.5, 23.95)):
        d = np.arange(2440, 2600, 3.); x, y = [np.asarray(q, float) for q in TR.bearing(np.full(d.size, a), d)]; h = Z.h(x, y); fl = np.max([np.abs(Z.h(x + 6 * math.cos(t), y + 6 * math.sin(t)) - h) for t in t8], 0); el = (h + 3 - 9.6) / d; ok = (h > 200) & (fl < 4) & (el >= np.maximum.accumulate(np.r_[-1, (h - 9.6)[:-1] / d[:-1]]))
        if not ok.any(): print('頂の塔なし', a); continue
        i = int(np.where(ok, -fl, -99).argmax()); j = (k * 2 + 1) % 3; sc = [1.42, 1.22, 1.34, 1.3, 1.42, 1.2][k]; yw = r.normal(2, 10); hh = [18., 21.5, 24.][j]; g = float(h[i]) - .3; Z.put(f'wt{j}', x[i], y[i], z=g, yaw=yw, scale=sc, tint=hue(.03, .5)); H = np.array(SA.HUB(hh)) * sc; ox, oy = rotv(H[0], H[1], yw); Z.put(f'rotor{k % 2}', x[i] + ox, y[i] + oy, z=g + H[2], yaw=yw, scale=sc * 1.12, tint=hue(.03, .3)); mark('mid', 'c', '頂の風の塔', x[i], y[i], g + 14, 26, '岩山の縁で風を受ける、帆布の羽根車の塔')
    # 荷上げの腕木: 腕の真下 6〜10m が一番深く落ちる縁を、向きと位置の総当たりで選ぶ（綱が岩に潜らないように）
    xs, ys = np.meshgrid(np.arange(840, 1060, 3.), np.arange(1960, 2300, 3.), indexing='ij'); H = Z.h(xs, ys); top = (-1e9,)
    for th in range(-45, 46, 15):
        dx, dy = math.sin(math.radians(th)), -math.cos(math.radians(th)); dr = H - np.max([Z.h(xs + dx * q, ys + dy * q) for q in range(5, 11)], 0); fl = np.ptp([Z.h(xs + dx * q, ys + dy * q) for q in (-5, -3, 2)], 0); sc = np.where((H > 140) & (H < 225), dr - 1.2 * np.maximum(fl - 3, 0), -99); i = np.unravel_index(sc.argmax(), sc.shape)
        if sc[i] > top[0]: top = (sc[i], float(xs[i]), float(ys[i]), dx, dy, float(dr[i]))
    _, ex, ey, dx, dy, dr = top; tz = float(Z.h(ex, ey)); P('crane', CL.crane([0, 0, 0], [dx * 10, dy * 10, -dr + .5]), 'prop', [dict(name='basket', type='prop', pos=(dx * 7, dy * 7, (-dr + .5) * .55 + 1), size=(3.6, 3.6, 3.6), movable=dict(kind='slide', axis_pos=(0, 0, 0), axis_dir=(0, 0, 1), distance=round(dr * .4, 1)))]); Z.put('crane', ex, ey, z=tz); mark('mid', 'b', '荷上げの腕木と籠', ex, ey, tz - dr * .4, 24, '崖の縁から下の段へ、長い綱で籠を上げ下ろしする'); print('腕木', round(ex), round(ey), round(tz), '落差', round(dr, 1))
def village():
    """ふもとの村: 崖錐の斜面を等高線にそって段々に。大階段の下から放射状に道"""
    for k in range(4): P(f'villa{k}', CL.villa(k), 'house', [dict(name='door', type='door', pos=(0, -3.6, 1.25), size=(1.3, 2.5, .3), interact=dict(pos=(0, -5., 1.1), action='open')), dict(name='lamp', type='window', pos=(1.9, -3.6, 1.85), size=(1.1, 1.7, .3), interact=dict(pos=(1.9, -5., 1.2), action='light'))])
    c = gw(0, -78)[:2]; vil = []; f0 = np.array([math.sin(math.radians(GYAW)), -math.cos(math.radians(GYAW))]); k = 0
    for _ in range(1400):
        if k >= 17: break
        a, b = r.normal(0, 52), -r.uniform(66, 150); x, y, _z = gw(a, b); s = float(T.slope_deg(x, y, 4.))
        if s > 27 or not free(x, y, 7.5): continue
        n = T.normal(x, y, 5.)[:2]; n = n / (np.linalg.norm(n) + 1e-6) + f0 * .4; yw = ST.yaw_of(*n); hh = float(np.min([Z.h(x + 4 * math.cos(t), y + 4 * math.sin(t)) for t in np.arange(8) * .785])); gz = float(Z.h(x, y)); Z.put(f'villa{k % 4}', x, y, z=max(hh, gz - 1.6) + .4, yaw=yw, scale=r.uniform(.9, 1.2), tint=hue(.05, .8)); take(x, y, 7.5); vil.append((x, y)); k += 1
        if k in (2, 7): mark('mid', 'b', 'ふもとの家', x, y, None, 12, '崖錐の斜面に段々に建つ村の家')
    def near(name, label, n, foot, lo=6, hi=22, who_=False, kind='small', slope=26, **kw):
        g = 0
        for _ in range(900):
            if g >= n: break
            v = vil[int(r.integers(len(vil)))]; t, d = r.uniform(0, 6.28), r.uniform(lo, hi); x, y = v[0] + d * math.cos(t), v[1] + d * math.sin(t)
            if not free(x, y, foot) or float(T.slope_deg(x, y, 2.)) > slope: continue
            (who(name, x, y, None, r.uniform(0, 360), kw.get('s', 1.)) if who_ else Z.put(name, x, y, yaw=r.uniform(0, 360), scale=r.uniform(.9, 1.2) * kw.get('s', 1.), sink=.06, tint=hue())); take(x, y, foot); g += 1
            if label: mark(kind, 'b', label, x, y, None, 4, kw.get('note', ''))
    near('goat', '村の山羊', 3, .8, who_=True); near('goat_g', '', 6, .8, who_=True); near('post', '街灯', 5, .7); near('pots1', '壺', 2, 1.2); near('laundry0', '洗濯物', 2, 3.2, slope=14); near('palm_b', '', 9, 1.4, kind=None); near('palm_a', '', 6, 1.4, kind=None); near('palm_c', '', 8, 1.4, kind=None); near('fire', 'たき火', 1, 1.6, kind='trace', slope=14); near('jar_big', '大がめ', 2, .8); near('sacks0', '麻袋', 1, 1.2)
    for n in ('p_walk', 'p_jar', 'p_carry', 'p_sit', 'p_staff'): near(n, '', 2, .7, who_=True)
    for _ in range(26): v = vil[int(r.integers(len(vil)))]; Z.put(f'crag{int(r.integers(3))}', v[0] + r.normal(0, 40), v[1] + r.normal(0, 30), yaw=r.uniform(0, 360), scale=r.uniform(.8, 3.4), sink=.4, tint=hue(.03, .4))
    q = [gw(s * 53, -44)[:2] for s in (-1, 1)]; e = gw(0, -150)[:2]; mark('trace', 'b', '崖からの落石', *vil[0], None, 14, '崖から転がった大岩のあいだに家が建つ')
    for k_, s in enumerate(q): p = ST.route(GX - 260, GY - 330, GX + 260, GY + 60, 6., s, e); path_prints(p, 'steps', 4.6, 0, 1e9, .4); mark('trace', 'b', '村の踏み分け道', *p[len(p) // 2], None, 9, '大階段から村を抜ける踏み跡')
    for _ in range(16): p = gw(r.uniform(-60, 60), r.uniform(-90, -20), r.uniform(20, 70)); Z.put('bird', *p, rot=(r.uniform(-15, 15), r.uniform(-20, 20), r.uniform(0, 360)), scale=r.uniform(1.6, 2.6), interact=dict(pos=(0, -1, 0), action='greet'))
    p = gw(20, -50, 45); mark('small', 'b', '崖の鳥', *p, 30)

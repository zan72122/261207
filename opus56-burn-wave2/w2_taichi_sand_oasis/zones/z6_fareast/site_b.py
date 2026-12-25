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
        az, z = r.uniform(22.72, 23.2), r.uniform(94, 106); x, y, d = at(az, z); f = facing(x, y, w=.25); s = surfd(x, y, *f, 98, (z, z + 34, z + 56), 11, st=2.); fr = s[0].min(); sc = np.ptp(s[0]) + .5 * np.clip(s[1].max() - fr - 46, 0, 99) + .5 * np.clip(s[2].max() - fr - 58, 0, 99) + 14 * abs(az - 22.9) + 1.2 * sum(max(0, float(ST.need(x - f[1] * q, y + f[0] * q)) + float(Z.h(x - f[1] * q, y + f[0] * q)) - z) for q in (-44, 0, 44)) + 40 * (f @ np.array([math.sin(math.radians(az)), math.cos(math.radians(az))]) > -.80)
        if best is None or sc < best[0]: best = (sc, x, y, z, f, fr, az)
    sc, x, y, z, f, fr, az = best; mid_ = float(surfd(x, y, *f, 21, (z + 1.,), 9)[0].min()); fr = min(fr - 1., mid_ - 17.5)  # 広間（奥行き16m）に岩が入らない所まで前へ出す
    GX, GY, GZ, GYAW = x - f[0] * fr, y - f[1] * fr, z, ST.yaw_of(*f); gw = lambda a, b, c=0.: (*np.add((GX, GY), rotv(a, b, GYAW)), GZ + c); print('彫り門', [round(float(q), 1) for q in (GX, GY, GZ, GYAW, az, sc)])
    g = CL.swap(CL.gate(), 'rock_pale', 'plaster'); pw = [dict(name=f'win{k}', type='window', pos=(x_, .4, 9.8), size=(4.2, 9.2, 1.), interact=dict(pos=(x_, -6, 1.5), action='light')) for k, x_ in enumerate((-36.2, -27.6, -18.8, 18.8, 27.6, 36.2))]; P('gate', g, 'building', [dict(name='portal', type='door', pos=(0, 1, 12.7), size=(14, 25.5, 3), interact=dict(pos=(0, -9, 1.5), action='open')), dict(name='moon', type='prop', pos=(0, -5.3, 43.), size=(9.6, 9.6, 2)), dict(name='tholos', type='tower', pos=(0, 16, 60), size=(21, 38, 21))] + [dict(name=f'brazier{k}', type='lamp', pos=(x_, -9.5, 8.6), size=(1.6, 2.2, 1.6), interact=dict(pos=(x_, -12, 1.5), action='light')) for k, x_ in enumerate((-43, -27.6, -9.5, 9.5, 27.6, 43))] + pw); Z.put('gate', GX, GY, z=GZ, yaw=GYAW, tint=tint(.03, 1.45, 82)); mark('landmark', 'b', '彫り門', *gw(0, -4, 34), 75, '岩山を彫った幅90mの門。列柱・尖頭の大戸口・三日月の破風・円堂')
    D = 38.; foot = float(np.mean([Z.h(*gw(a, -D - 4)[:2]) for a in (-40, -20, 0, 20, 40)])); H = float(np.clip(GZ - foot + 1., 14, 34)); pe = np.array([(s * u, v) for s in (-1, 1) for u in (54, 56, 57.5) for v in np.linspace(-46, 30, 60)] + [(u, v) for u in np.linspace(-66, 66, 80) for v in (-38, -40, -42, -45)]); ro = rotv(pe[:, 0], pe[:, 1], GYAW); low_ = float(Z.h(GX + ro[0], GY + ro[1]).min()); B = float(max(16., GZ - H - low_ + 4.)); print('前庭 高さ', round(H, 1), '基礎', round(B, 1)); P('court', CL.forecourt(112., D, H, B), 'building', [dict(name='undergate', type='door', pos=(0, -D - 7, -H + 9.5), size=(8, 15, 1), interact=dict(pos=(0, -D - 12, -H + 1.5), action='open'))]); Z.put('court', GX, GY, z=GZ, yaw=GYAW, tint=tint(-.02, 1.6, 48)); mark('mid', 'b', '前庭と対の大階段', *gw(0, -D - 4, -4), 45, f'前庭の台。左右へ {H:.0f}m 降りる階段'); G_court = (D, H)
    P('camelgod', CL.camel_statue(), 'prop'); [Z.put('camelgod', *gw(s * 25, -21, .05), yaw=GYAW + s * 6, tint=tint(-.03, 1.7, 48)) for s in (-1, 1)]; mark('mid', 'b', '座るらくだの巨像', *gw(-25, -28, 7), 16, '門を守る高さ12mの石のらくだ。首に花輪')
    fl = .06; q = gw(-21.9, -33.0, fl); P('lad8', ladder([0, 0, 0], [0, 2.4, 8.6], .8, .42), 'prop'); Z.put('lad8', *q, yaw=GYAW + 62); k = np.add(q[:2], rotv(0, 1.04, GYAW + 62)); Z.put('p_kid', *k, z=GZ + 5.1, yaw=GYAW + 62 + 180, scale=.7, interact=dict(pos=(0, -1, 1), action='greet')); who('p_point', *gw(-19.3, -35.0, fl), GYAW + 108); who('p_carry', *gw(-19.4, -31.2, fl), GYAW + 70); who('p_jar', *gw(-17.2, -33, fl), GYAW + 90); mark('story', 'b', '石のらくだに花輪をかける子', *k, GZ + 6, 11, 'はしごに登った子が巨像の首に花輪をかけ、下の大人が指さして見守る')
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
def inhouse(x, y, z, pad=.5, front=2.0):
    """家の正面（前 front m）や体に入っているか"""
    for hx, hy, hz, yw, w, ht in HOUSES:
        a, b = rotv(x - hx, y - hy, -yw)
        if abs(a) < w / 2 + pad and -2.85 - front < b < 14 and hz - 1.5 < z < hz + ht: return True
    return False
def through(a, h, z):
    """柱（足の列 a、高さ h〜z）が、ある家の体や床下を突き抜けるか"""
    for hx, hy, hz, hy_, fl in FACE:
        if hz > z - 1 or math.hypot(hx - a[1, 0], hy - a[1, 1]) > 24: continue
        for p in a:
            u, v = rotv(p[0] - hx, p[1] - hy, -hy_)
            for dz, y0, W in fl[:-1]:
                if abs(u) < W / 2 + .25 and y0 - .25 < v < 15 and h < hz + dz + 3.4: return True
    return False
def prop(c, z, yaw, lim=17.):
    """岩が真下 1.5〜16m にあれば柱で支える"""
    c0 = np.asarray(c, float)[:2]; kept = None
    for sh in (0, .7, -.7, 1.4, -1.4):  # 下の家を突き抜けない所へ、板の長さの内でずらす
        c = np.add(c0, rotv(sh, 0, yaw)); a = np.array([np.add(c, rotv(0, v, yaw)) for v in (-1.15, 0, 1.15)]); h = float(Z.h(*a.T).min()) - .5
        if not 1.5 < z - h < lim: continue
        if not through(a, h, z): kept = (c, h); break
        if lim > 20 and kept is None: kept = (c, h)
    if kept: c, h = kept; Z.put('stilt', *c, z=h, yaw=yaw, scale=(1, 1, z - .3 - h))
FACE = []
def facev(P_, zmax=99., wx=99.):
    """正面の頂点: 横 1.2m・高さ 1m の枡ごとに、一番手前から 1m 以内"""
    Q = P_[(P_[:, 2] > -.05) & (P_[:, 2] < zmax) & (np.abs(P_[:, 0]) < wx)].astype(float); u, i = np.unique(np.round(Q[:, 0] / 1.2).astype(int) * 1000 + np.round(Q[:, 2]).astype(int), return_inverse=True); mn = np.full(len(u), 1e9); np.minimum.at(mn, i, Q[:, 1]); return Q[Q[:, 1] < mn[i] + 1.]
def clear_(V, c_, fx, fy, z, fr, more=8):
    """岩に隠れる正面の頂点が 0 になるまで手前へ出す"""
    yw = ST.yaw_of(fx, fy)
    for _ in range(more):
        a, b = rotv(V[:, 0], V[:, 1], yw); d = Z.h(c_[0] - fx * fr + a, c_[1] - fy * fr + b) - (z + V[:, 2])
        if d.max() < -.05: return fr
        fr -= .5
    return None
def seat(c_, fx, fy, z, fl, w, V, gap=2.0):
    """家を置く奥行き: どの階の壁も、床の高さの岩の面より gap m 以上手前。床下の持ち送りは必ず岩にかかる"""
    fr = 99.; far_ = -99.
    for k, (dz, y0, W) in enumerate(fl): s = surfd(*c_, fx, fy, W + 1.8, (z + max(dz - .3, 0.),), 13, -30, 44, .5)[0]; fr = min(fr, float(s.min()) - .5 - y0 - (gap if k < len(fl) - 1 else .2)); far_ = max(far_, float(s.max()) - y0 if k < len(fl) - 1 else -99)
    fr = clear_(V, c_, fx, fy, z, fr)
    if fr is None or far_ - fr > 14.: return False, 0.
    hs = np.arange(2., 19., 2.); s = surfd(*c_, fx, fy, w * .96, z - hs, 9, -30, 44, .5); return bool((s <= fr + CL.corb(hs)[:, None]).any(0).all()), fr
def covers(x, y, z, yw, w, dep=lambda h: CL.corb(h)):
    """新しい家の床下（持ち送り）が、下にある家の正面を隠すか"""
    for hx, hy, hz, hy_, fl in FACE:
        if not 2 < z - hz < 22 or math.hypot(hx - x, hy - y) > 40: continue
        for q, (dz, y0, W) in enumerate(fl):
            for u in np.linspace(-W / 2, W / 2, 7):
                for v in (.4, 3.4 if q < len(fl) - 1 else 2.2):
                    p = np.add((hx, hy), rotv(u, y0 + .3, hy_)); a, b = rotv(p[0] - x, p[1] - y, -yw); h = z - (hz + dz + v)
                    if abs(a) < w / 2 + .3 and .4 < h < 19 and b > float(dep(h)) - .6: return True
    return False
def terraces():
    """高さごとに崖の包絡線をたどって家を並べ、隣どうしの縁側の端から端へだけ桟道（谷はつり橋）を渡す。段どうしは折り返し階段で、両端が通路に着く所だけ"""
    global PATHS, HOUSES
    for n, a, k in (('walk', False, True), ('walk_l', True, True), ('walk_o', False, False)): P(n, CL.walk_mod(4.2, a, 0, k), 'bridge', [dict(name='lantern', type='lamp', pos=(0, -2., 2.5), size=(.9, 1.5, .9), interact=dict(pos=(0, -.4, 1), action='light'))] if a else [])
    P('brace', CL.brace()); P('stilt', CL.stilt()); P('zig', CL.zigzag(), 'bridge'); NH = 11
    FL = []; FV = []
    for k in range(NH): m, p, fl_ = CL.cliffhouse(k + SEED % 7, k == 6); P(f'ch{k}', m, 'house', p); FL.append(fl_); FV.append(facev(m.P))
    wd = []; ht = [float(Z.protos[f'ch{k}']['mesh'].P[:, 2].max()) for k in range(NH)]
    for k in range(NH): q = Z.protos[f'ch{k}']['mesh'].P; wd.append(2 * float(np.abs(q[(q[:, 1] < -2.6) & (np.abs(q[:, 2]) < .3), 0]).max()))
    PATHS = []; HOUSES = []; FACE.clear(); nb = 0; hc = 0; gaz = ST.azd(GX, GY)[0]; hw_ = math.degrees(60 / 2400); levels = [103, 118, 134, 150, 166, 183]; MOD = []; last = -1; WHY = {}; no = lambda k: WHY.update({k: WHY.get(k, 0) + 1})
    for li, z in enumerate(levels):
        env, f = CF.env(z)
        for a0, a1 in ((19.1 + .12 * (li % 3), gaz - hw_), (gaz + hw_, 27.4)):
            if a1 - a0 < .4: continue
            az = np.arange(a0, a1, .02); d = CF.at(env, az) - 1.4; q = resample(np.stack(TR.bearing(az, d), -1), 2.); n = len(q); i = 1.; row = []
            while i < n - 6:  # 家: 面に合う所へ
                k = int(r.integers(NH)); k = (k + 1) % NH if k == last else k; w = wd[k]; m0 = min(int(i + w / 4), n - 2); c_ = q[m0]; nx = q[min(m0 + 6, n - 1)] - q[max(m0 - 6, 0)]; fx, fy = nx[1], -nx[0]; L = math.hypot(fx, fy); fx, fy = fx / L, fy / L
                ok, fr = seat(c_, fx, fy, z, FL[k], w, FV[k])
                x, y = c_[0] - fx * fr, c_[1] - fy * fr
                if ok and not clash(x - fx * 6, y - fy * 6, z + ht[k] / 2, w * .98, ht[k] * .8) and not covers(x, y, z, ST.yaw_of(fx, fy), w) and r.random() < .95:
                    yw = ST.yaw_of(fx, fy); Z.put(f'ch{k}', x, y, z=z + .02, yaw=yw, tint=hue(.06, 1.3)); box3.append((x - fx * 6, y - fy * 6, z + ht[k] / 2, w, ht[k])); HOUSES.append((x, y, z, yw, w, ht[k])); FACE.append((x, y, z, yw, FL[k])); row.append((x, y, yw, w, m0)); PATHS += [(z, np.add((x, y), rotv(u, -1.7, yw))) for u in (-w * .3, w * .25)]; hc += 1; last = k; i += w / 2. + 1.2
                    if hc % 5 == 2: mark('mid', 'b', '崖の家', x + fx * 2, y + fy * 2, z + 5, 13, '岩に埋まる段々の家。戸口の前の縁側が隣の桟道へ続く')
                else: i += 2.
            for A_, B_ in zip(row[:-1], row[1:]):  # 縁側の右端 → 次の縁側の左端
                a, b = np.add(A_[:2], rotv(A_[3] / 2, -1.45, A_[2])), np.add(B_[:2], rotv(-B_[3] / 2, -1.45, B_[2])); L = float(np.hypot(*(b - a))); e = (b - a) / max(L, 1e-6); fwd = e @ np.array(rotv(1, 0, A_[2]))
                if L < .5 or fwd < .2: no('近い/向き'); continue
                t = np.linspace(0, 1, max(3, int(L / 1.) + 1)); ln = a + (b - a) * t[:, None]; nrm = np.array([-e[1], e[0]]); hit = max(float((Z.h(ln[:, 0] + nrm[0] * u, ln[:, 1] + nrm[1] * u) - z).max()) for u in (-1.2, 1.5)); hang = float(np.max(np.interp(np.degrees(np.arctan2(ln[:, 0] - 3, ln[:, 1] + 61)), CF.az, f) - np.hypot(ln[:, 0] - 3, ln[:, 1] + 61)))
                if 20 <= L <= 80 and hang > 7 and nb < 6 and max(float((Z.h(ln[1:-1, 0] + nrm[0] * u, ln[1:-1, 1] + nrm[1] * u) - z + L * .075 * 4 * (t * (1 - t))[1:-1]).max()) for u in (-1.5, 0, 1.5)) < -.8: P(f'rope{nb}', CL.ropebridge([0, 0, 0], [*(b - a), 0]), 'bridge'); Z.put(f'rope{nb}', *a, z=z); [Z.put('brace', *np.add(e_ - e * 0, nrm * .2 + e * s_ * 0), z=z, yaw=math.degrees(math.atan2(e[1], e[0])), scale=(1.6, rc + 1., max(1.2, rc * .5))) for e_, s_ in ((a, 1), (b, -1)) for rc in [next((u for u in np.arange(0, 16, .5) if float(Z.h(*(e_ + nrm * u))) > z - 1.), 99.)] if rc < 12]; mark('mid', 'b', 'つり橋', *(a + b) / 2, z, max(26, L * .6), '崖の谷をまたぐ縄のつり橋'); nb += 1; continue
                if hit > -.15 and L > 1.5:  # 出っぱった岩は、要る分だけ外へよけて回る
                    U_ = np.arange(0, 10, .5); hh = np.max([Z.h(ln[:, :1] + nrm[0] * (w_ - U_), ln[:, 1:] + nrm[1] * (w_ - U_)) for w_ in (-1.2, .2, 1.5)], 0) - z < -.12; of = np.where(hh.any(1), U_[hh.argmax(1)], 99.); of[0] = of[-1] = 0
                    if of[1:-1].size and of[1:-1].max() > 90: no('岩が出すぎ'); continue
                    of = np.maximum(ST.nd.gaussian_filter1d(ST.nd.maximum_filter1d(of, 5), 1.5), of); of[0] = of[-1] = 0
                else: of = np.zeros(len(ln))
                good = False
                for ex_ in (0, .5, 1., 1.6, 2.4):
                    line = ln - nrm * (of + ex_ * np.clip(np.minimum(t, 1 - t) * L / 2.5, 0, 1))[:, None]
                    Ls = float(np.linalg.norm(np.diff(line, axis=0), axis=1).sum())
                    if Ls > 90 or Ls > L * 1.6 + 4: break
                    m = max(1, int(round(Ls / 4.2))); s_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))]; v = np.stack([np.interp(np.linspace(0, Ls, m + 1), s_, line[:, j]) for j in (0, 1)], -1); c = (v[1:] + v[:-1]) / 2; seg = np.diff(v, axis=0); sl = np.linalg.norm(seg, axis=1); nn = np.stack([-seg[:, 1], seg[:, 0]], -1) / sl[:, None]
                    if max(float(Z.h(*(c + seg * u + nn * v_).T).max()) for u in (-.48, 0, .48) for v_ in (-1.2, 0, 1.55)) < z - .04 and not any(inhouse(*(p), z, -.6, 0.) for p in c): good = True; break
                if not good: no('岩/家'); continue
                reach = [next((u for u in np.arange(0, 13, .5) if float(Z.h(*(c[j] + nn[j] * u))) > z - 1.), 99) for j in range(m)]
                if max(reach) > 12.5: no('岩が遠い'); continue
                for j in range(m): yw = math.degrees(math.atan2(seg[j, 1], seg[j, 0])); MOD.append([c[j], z, yw, sl[j] / 4.2 * 1.03, li, j % 4 == 1 and m > 2, True]); Z.put('brace', *c[j], z=z, yaw=yw, scale=(1, max(reach[j] + .8, 2.), max(1., (reach[j] + .8) * .45))) if reach[j] > 3 else None; prop(c[j], z, yw) if reach[j] > 5 else None
                PATHS += [(z, p) for p in c]
    ns = 0  # 段をつなぐ折り返し階段: 下の桟道の外側に立て、上の桟道・縁側へ踏み板で着く
    for li in range(5):
        z0, z1 = levels[li], levels[li + 1]; dz = z1 - z0; got = []; up = [(M_[0], M_[2]) for M_ in MOD if M_[4] == li + 1] + [(np.add(h[:2], rotv(u, -1.45, h[3])), h[3]) for h in HOUSES if h[2] == z1 for u in np.linspace(-h[4] * .42, h[4] * .42, 5)]
        lo = [M_ for M_ in MOD if M_[4] == li]; r.shuffle(lo)
        for M_, sl_ in [(M_, u) for u in (0, 1.5, -1.5, .8, -.8) for M_ in lo]:
            if len(got) >= 3: break
            yw = M_[2]; p = np.add(M_[0], rotv(sl_, -2.15, yw))
            if any(np.hypot(*(p - g)) < 45 for g in got) or not up: no('階:近い'); continue
            foot = [np.add(p, rotv(u, v, yw)) for u in (-2.6, 0, 2.6) for v in (-.9, .9)]
            if any(inhouse(*q, u_, .1, -.1) for q in foot for u_ in (z0 - 13, z0 - 9, z0 - 5, z0 + 1, z0 + 6, z1 - 3, z1 + .5)): no('階:家'); continue
            if max(float(Z.h(*q)) for q in foot) > z0 - .2: no('階:家/岩'); continue
            if min(float(Z.h(*np.add(p, rotv(u, v, yw)))) for u in (-2.5, 2.5) for v in (-.82, .82)) < z0 - 14. * dz / 15.6: no('階:脚が届かない'); continue
            c = [(np.hypot(*(u - p)), u, y_) for u, y_ in up]; c = [q for q in c if q[0] < 22 and rotv(*(q[1] - p), -yw)[1] > .5 and abs(rotv(*(q[1] - p), -yw)[0]) < 9]
            if not c: no('階:上なし'); continue
            D_, u, uy = min(c, key=lambda q: q[0]); o = np.array(rotv(0, -1.35 if D_ > 3 else 0, uy)); a, b = np.add(p, rotv(0, .85, yw)), u + o; e = b - a; L = float(np.hypot(*e)); cl = a + e * np.linspace(0, 1, 12)[:, None]
            if float((Z.h(*cl.T) - z1).max()) > .1 or any(inhouse(*q, z1, -.3, -.2) for q in cl[:-2]): no('階:踏み板'); continue
            Z.put('zig', *p, z=z0, yaw=yw, scale=(1, 1, dz / 15.6), tint=hue(.05, .4)); M_[6] = False; got.append(p); ns += 1
            if L > .4: n = max(1, int(round(L / 4.2))); e_ = math.degrees(math.atan2(e[1], e[0])); [MOD.append([a + e * (j + .5) / n, z1 + .01, e_, L / n / 4.2 * 1.03, -1, False, False]) for j in range(n)]; [prop(a + e * (j + .5) / n, z1, e_, 26.) for j in range(n)]
            if ns in (1, 3, 5): mark('mid', 'b', '折り返しの木の階段', *p, z0 + dz / 2, 14, '桟道の段と段をつなぐ櫓の階段')
    for c, z, yw, sx_, li, lamp, rail in MOD: Z.put('walk_o' if not rail else 'walk_l' if lamp else 'walk', *c, z=z, yaw=yw, scale=(sx_, 1, 1), tint=hue(.05, .4))
    gp = []  # 検算: 各階の壁の線（幅いっぱい・床から軒まで）から岩までの奥行き
    for x, y, z, yw, fl in FACE:
        fx, fy = np.array(rotv(0, -1, yw))
        for q, (dz, y0, W) in enumerate(fl[:-1]): gp.append(float(surfd(x, y, fx, fy, W, (z + dz,), 25, -12, 30, .25)[0].min()) - y0)
    print('家の正面から岩まで 最小', round(min(gp), 2), '中央', round(float(np.median(gp)), 2), '階', len(gp)); print(WHY); print('崖の家', hc, 'つり橋', nb, '桟道', len(MOD), '階段', ns); PATHS.sort(key=lambda p: p[1][0]); ok = PATHS; names = [('pots1', '壺'), ('basket', '籠'), ('sacks0', '麻袋'), ('crate', '木箱'), ('jar_big', '大がめ')]; r.shuffle(ok)
    for i in range(min(38, len(ok))):
        z, p = ok[i]; n_, l = names[i % 5]
        if i < 14: Z.put(n_, p[0], p[1], z=z + .02, yaw=r.uniform(0, 360), scale=.7, tint=hue()); mark('small', 'b', l, *p, z + .6, 4)
        else: who(['p_walk', 'p_jar', 'p_staff', 'p_carry', 'p_stand'][i % 5], p[0], p[1], z + .02, r.choice([100, 280]) + r.normal(0, 15))
    # 渡し綱の洗濯物と旗: 縁側の軒先に張る（家の正面の壁から 2.8m 前）
    P('bunting', join([rope([-6, 0, 0], [6, 0, 0], 1.0, .05, 14, k=4)] + [bar([s * 6, 0, -5.2], [s * 6, 0, .2], .14, mat='wood') for s in (-1, 1)] + [decim(K.cloth('curtain', 1.3, 1., 1.6, ['cloth_red', 'cloth_saffron', 'cloth_teal', 'cloth_rose', 'cloth_cream', 'cloth_violet'][k % 6], .03, k % 3), .2).move(-5 + k * 1.65, 0, -1.0 * (1 - ((-5 + k * 1.65) / 6) ** 2)) for k in range(7)]), 'prop'); big = [h for h in HOUSES if h[4] > 12.4]; r.shuffle(big)
    for i, h in enumerate(big[:7]): p = np.add(h[:2], rotv(0, -2.72, h[3])); Z.put('bunting', *p, z=h[2] + 5.2, yaw=h[3], tint=hue()); (mark('small', 'b', '崖の洗濯物', *p, h[2] + 4.5, 11) if i < 4 else None)
def caves_():
    """岩の面を無作為に探し、面が平らで急な所へ窓の列を彫る"""
    for k in range(5): P(f'cave{k}', CL.caves(k, 3 + k % 3), 'house', [dict(name=f'win{j}', type='window', pos=((j - (2 + k % 3) / 2) * 4.6, .5, 4.2), size=(2.6, 5., .6), interact=dict(pos=((j - (2 + k % 3) / 2) * 4.6, -1, 2), action='light')) for j in range(3 + k % 3)])
    g = 0
    for _ in range(4000):
        if g >= 24: break
        az, z = r.uniform(19.2, 28.3), r.uniform(108, 200); k = int(r.integers(5)); w = (3 + k % 3) * 4.6 + 3; x, y, d = at(az, z)
        if d > 2600 or not bool(TR.visible(x, y, z + 6, n=120)[0]): continue
        f = facing(x, y, 8.); s = surfd(x, y, *f, w + 1., (z - 13, z + .3, z + 8), 11, -20, 44, .5); fr = clear_(facev(Z.protos[f'cave{k}']['mesh'].P, 8.2, w / 2 - 1.4), (x, y), *f, z, float(s[1].min()) - 1.3)
        if fr is None: continue
        x, y = x - f[0] * fr, y - f[1] * fr
        if s[0].max() > fr + 1.2 or s[2].min() - fr > 13 or s[1].max() - fr > 13 or clash(x, y, z + 4, w * 1.05, 13) or covers(x, y, z, ST.yaw_of(*f), w + 3, lambda h: 0. * h): continue
        Z.put(f'cave{k}', x, y, z=z, yaw=ST.yaw_of(*f), tint=tint(-.05, 1.6, 40)); box3.append((x, y, z + 5, w, 12)); g += 1
        if g % 8 == 1: mark('mid', 'b', '岩窟の窓', x, y, z + 5, 14, '岩に彫った尖頭の窓の列')
    print('岩窟', g)
def yard():
    """砦の中庭: 兵の家、天幕、洗濯物、荷、らくだ。塔から離れた平らな所へ投下"""
    cx, cy, ring_ = FT; V = ring_ - [cx, cy]; ang = np.unwrap(np.arctan2(V[:, 1], V[:, 0])); Ra = np.hypot(*V.T); got = [(cx, cy, 12.)]
    items = [('villa0', 6.5), ('villa1', 6.5), ('villa2', 6.5), ('villa3', 6.5), ('tent0', 6.), ('tent1', 6.), ('stall', 3.), ('laundry0', 3.), ('c_sit', 2.4), ('c_sit', 2.4), ('barrow', 2.), ('crate', 1.6), ('barrel', 1.6), ('pots0', 1.6), ('sacks0', 1.6), ('palm_c', 2.), ('palm_a', 2.), ('post', 1.4)] + [('p_stand', 1.2), ('p_staff', 1.2), ('p_carry', 1.2), ('p_kid', 1.2)] * 2; have = set(Z.protos)
    for nm, rad in items:
        if nm not in have: print('中庭 なし', nm); continue
        for _ in range(900):
            t = r.uniform(ang.min(), ang.max()); lim = float(np.interp(t, *(lambda i: (ang[i], Ra[i]))(np.argsort(ang)))); q = r.uniform(12, max(lim - rad - 3.5, 12.1)); x, y = cx + q * math.cos(t), cy + q * math.sin(t); e = np.arange(8) * math.pi / 4
            if q + rad + 3 > lim or any(math.hypot(x - a, y - b) < c + rad for a, b, c in got) or np.ptp(Z.h(x + rad * np.cos(e), y + rad * np.sin(e))) > (1.6 if rad > 3 else .9): continue
            got.append((x, y, rad)); a = r.uniform(0, 360) if rad < 3 else math.degrees(math.atan2(-(x - cx), y - cy)) + 180 + r.normal(0, 12); (who(nm, x, y, None, a, roam=4.) if nm[:2] == 'c_' else Z.put(nm, x, y, yaw=a, foot=rad * .5, tint=hue(.03, .6))); break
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
    for k_, s in enumerate(q): p = ST.route(GX - 260, GY - 330, GX + 260, GY + 60, 6., s, e); trail(p, 2.6, .8, 'many'); path_prints(p, 'foot', 0, 1e9, 2.2); path_prints(p, 'camel', 0, 1e9, -2.4); PL = p; mark('trace', 'b', '村の踏み分け道', *p[len(p) // 2], None, 9, '大階段から村を抜ける踏み跡')
    for _ in range(16): p = gw(r.uniform(-60, 60), r.uniform(-90, -20), r.uniform(20, 70)); Z.put('bird', *p, rot=(r.uniform(-15, 15), r.uniform(-20, 20), r.uniform(0, 360)), scale=r.uniform(1.6, 2.6), interact=dict(pos=(0, -1, 0), action='greet'))
    p = gw(20, -50, 45); mark('small', 'b', '崖の鳥', *p, 30)
    # 門のふもと: 小石と踏み跡、家々への枝道
    for v in vil[::2]: q = resample(PL, 3.); e = q[int(np.argmin(np.hypot(*(q - v).T)))]; (trail(np.array([v + (e - v) * .12, (v + e) / 2 + r.normal(0, 2.5, 2), e]), 1.1, .6, 'foot') if 12 < np.hypot(*(e - v)) < 90 else None)
    fr = lambda x, y: np.clip(1.2 - np.abs(np.hypot(x - GX, y - GY) - 95) / 90, 0, 1) * np.clip(.35 + .9 * K._noise(np.stack([x, y, 0 * x], -1), .05, 7), .05, 1); bx = (GX - 190, GY - 190, GX + 170, GY - 20); print('門の足元の石', Z.scatter([f'stone{k}' for k in range(4)], 1300, bx, density=fr, scale=(.4, 2.8), slope=(0, 36), sink=.12), Z.scatter(['tuft_a', 'shrub_a', 'tuft_b'], 150, bx, density=fr, scale=(.8, 2.), slope=(0, 28))); mark('small', 'b', '崖のふもとの小石', *gw(-30, -95)[:2], None, 12)

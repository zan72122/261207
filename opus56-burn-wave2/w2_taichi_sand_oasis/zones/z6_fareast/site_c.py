"""c: 塩の浅い湖・風の塔の列・塩田・背後の南の砂漠"""
def run(G):
    globals().update({k: v for k, v in G.items() if not k.startswith('__')}); lake(); road(); south(); lonely(); east()
def lake():
    global LK
    def sc(a, dep, x, y): az, d = ST.azd(x, y); return min(a, 16000) / 16000 + (dep < 3.2) * 1.0 - abs(az - 14) * .05 - .02 * float(ST.need(x, y))
    lv, X, Y, H, m, c = ST.basin(70, 420, 420, 840, 4., .25, sc); zs = lv - .42; f = 1.; x, y = np.arange(X[m].min() - 14, X[m].max() + 14, f), np.arange(Y[m].min() - 14, Y[m].max() + 14, f); U, V = np.meshgrid(x, y, indexing='ij'); h = Z.h(U, V); M = h < zs; L, n = ST.nd.label(M); M = L == np.argmax(np.bincount(L[L > 0])); d = ST.nd.distance_transform_edt(M) - ST.nd.distance_transform_edt(~M)
    ins = lambda a, b: ST.mc(d, (np.asarray(a, float) - x[0]) / f, (np.asarray(b, float) - y[0]) / f); LK = dict(c=c, zs=zs, ins=ins, box=(x[0], y[0], x[-1], y[-1]), lv=lv); print('塩の湖', np.round(c, 1), 'z', round(zs, 2), '面積', int(M.sum()), 'm2 方位', round(ST.azd(*c)[0], 1), round(ST.azd(*c)[1]))
    P('saltpan', SA.saltpan(Z, ins, x[0], y[0], x[-1], y[-1], zs, 1.0).move(-c[0], -c[1], -zs), 'water'); Z.put('saltpan', *c, z=zs)
    dm = d.max(); k = d > dm * .46; e = ST.nd.gaussian_filter(np.where(k, 1., 0), 2) > .5; I = np.arange(U.size).reshape(U.shape); s3 = (slice(None, None, 3),) * 2; U3, V3, E3 = U[s3], V[s3], e[s3]; I = np.arange(U3.size).reshape(U3.shape); q = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1)[E3[:-1, :-1] & E3[1:, 1:]]; u, inv_ = np.unique(q, return_inverse=True); w = K.quads(np.c_[U3.ravel()[u] - c[0], V3.ravel()[u] - c[1], np.zeros(len(u))], inv_.reshape(-1, 4), names=['pool']); P('brine', w, 'water'); Z.put('brine', *c, z=zs + .055, tint=(1.15, 1.02, 1.1)); wet = lambda a, b: ins(a, b) - dm * .48; print('湖の奥行き', round(float(dm), 1))
    mark('mid', 'c', '塩の浅い湖', *c, zs + .5, 45, '干上がった塩の板の割れ目と、中央にだけ残る浅い塩水'); mark('trace', 'c', '塩の割れ目と干上がりの縁', c[0] + 18, c[1], zs, 9, '水が引いた跡の六角の割れ目')
    # --- 風の塔: 湖を渡る堤の線を無数に投げ、全景から隠れる高さが小さく、横に広がって見える線を選ぶ ---
    from skimage.measure import find_contours
    C_ = resample(max(find_contours(d, -9.), key=len) * f + [x[0], y[0]], 2.); gap, N = 21., 6; m = 60000; a0, b0, th = r.uniform(90, 260, m), r.uniform(530, y[-1], m), r.uniform(0, np.pi, m); t = (np.arange(N) - (N - 1) / 2)[:, None] * gap; A, B = a0 + t * np.cos(th), b0 + t * np.sin(th); az_ = np.degrees(np.arctan2(A - 3, B + 61)); g_ = np.maximum(Z.h(A, B), zs); hid = ST.need(A, B) + Z.h(A, B) - g_
    tall = np.minimum(ST.sight(A, B) - 1.4 - g_, 26.6); see = tall - hid; bad = (az_.min(0) < 10.) | (tall.min(0) < 20); sc_ = 999 * bad - .5 * tall.mean(0) - .5 * see.mean(0) + 12 * (ins(A, B) < -14).mean(0) - 3 * np.minimum(np.ptp(az_, 0), 2.4); i0 = int(np.argmin(sc_)); tw = [np.array([A[k, i0], B[k, i0]]) for k in range(N)]; LK['tw'] = tw; tu = np.array([np.cos(th[i0]), np.sin(th[i0])]); print('塔の列 見える高さ', see[:, i0].round(1), tall[:, i0].round(), tw[N // 2].round(), '方位', az_[:, i0].round(1))
    p = resample([tw[0] - tu * 14, tw[-1] + tu * 14], 2.); q = np.maximum(np.where(ins(*p.T) > -2.5, zs, -1e9), Z.h(*p.T)); LK['dike'] = (p, tu); nn = np.array([-tu[1], tu[0]]); pr_ = [(-5.6, -.7), (-4.4, .32), (-4.0, .42), (4.0, .42), (4.4, .32), (5.6, -.7)]; P('dike', jitter(K.grid(np.stack([np.stack([p[:, 0] + nn[0] * w - p[0, 0], p[:, 1] + nn[1] * w - p[0, 1], q + h - zs], -1) for w, h in pr_], 1), mat='adobe_dark', flip=True), .10, .5, 2), 'prop'); Z.put('dike', *p[0], z=zs, tint=tint(.05, 1.4, 70)); [Z.block(*e, 5) for e in p[::3]]
    hs = [18., 21.5, 24.]; pr = []
    for k, h in enumerate(hs): m_, pt_ = SA.windtower(k, h, 5.6 + .35 * k); P(f'wt{k}', m_, 'tower', pt_); pr.append(h)
    for k in range(2): P(f'rotor{k}', SA.rotor(k, 6.2, 8, [('cloth_cream', 'cloth_cream'), ('cloth_cream', 'cloth_rose')][k]), 'prop', [dict(name='sails', type='prop', pos=(0, 0, 0), size=(12.4, 12.4, 1.6), movable=dict(kind='hinge', axis_pos=(0, 0, 0), axis_dir=(0, 1, 0), angle_deg=360))])
    for k, (a, b) in enumerate(tw):
        g = max(float(np.min(Z.h(a + 3 * np.cos(np.arange(8)), b + 3 * np.sin(np.arange(8))))), zs) + .38; lim = min(float(ST.sight(a, b)), 200) - g - 1.; j = (k * 2 + 1) % 3; s = min(1., lim / (hs[j] + 2.6)) * [1., .90, .97, .86, 1., .92, .98][k % 7]; yw = 42 + r.normal(0, 5); Z.put(f'wt{j}', a, b, z=g, yaw=yw, scale=s, tint=hue(.03, .5)); H = SA.HUB(hs[j]) * s; ox, oy = rotv(H[0], H[1], yw); Z.put(f'rotor{k % 2}', a + ox, b + oy, z=g + H[2], rot=(0, r.uniform(0, 45), yw), scale=s); take(a, b, 7.5); mark('mid', 'c', '風の塔', a, b, g + 12, 15, '四面の羽根板で風をとり、羽根車で塩水をくむ')
    q = tw[N // 2]; mark('landmark', 'c', '風の塔の列', q[0], q[1], float(Z.h(*q)) + 10, 75, '塩の湖の堤に並ぶ、帆布の羽根車をつけた風採り塔。同じ塔が岩山の頂にも並び、全景から見える')
    # --- 塩田: 岸の内側へ、塔の側に沿って ---
    for k in range(2): P(f'ponds{k}', SA.ponds(3 + k, 2, 6.0, 4.6, k), 'water')
    got = 0
    for _ in range(6000):
        if got >= 3: break
        a, b = r.uniform(x[0], x[-1]), r.uniform(y[0], y[-1]); yw = r.uniform(0, 180); cr = [np.add((a, b), rotv(sx_ * 10, sy_ * 5, yw)) for sx_ in (-1, 0, 1) for sy_ in (-1, 1)]; v = ins(*np.array(cr).T)
        if v.min() < .5 or wet(*np.array(cr).T).max() > 1. or not free(a, b, 8.5) or np.hypot(*(LK['dike'][0] - [a, b]).T).min() < 14: continue
        Z.put(f'ponds{got % 2}', a, b, z=zs + .02, yaw=yw, tint=hue(.02, .2)); take(a, b, 9.5); mark('mid', 'c', '塩田', a, b, zs + .6, 18, 'あぜで区切った塩田。青い水・桃色の濃い塩水・白い塩の順に干上がる'); got += 1
    onpan = lambda a, b: np.maximum(np.where(ins(a, b) > -1.5, zs + .02, -1e9), Z.h(a, b)); cc = (*c, 0.)
    for k in range(3): P(f'cone{k}', SA.saltcone(1.5 + .55 * k, k), 'prop')
    P('blocks', SA.saltblocks(11, 1), 'prop'); P('sledge', SA.sledge(), 'prop'); P('racks', SA.racks(), 'prop')
    def shore(name, label, n, lo, hi, foot=1., kind='small', **k):
        """岸からの内側距離 lo..hi に置く"""
        got = 0
        for _ in range(1500):
            if got >= n: break
            a, b = r.uniform(x[0], x[-1]), r.uniform(y[0], y[-1]); v = float(ins(a, b))
            if not lo < v < hi or not free(a, b, foot): continue
            hh = float(onpan(a, b)); s = r.uniform(*k.get('sc', (.9, 1.15))); yw = r.uniform(0, 360) if 'yaw' not in k else k['yaw'] + r.normal(0, 8)
            if 'who' in k: who(name, a, b, hh, yw, s)
            else: Z.put(name, a, b, z=hh - k.get('sink', .02), yaw=yw, scale=s, tint=hue(.02, .3), **({'rot': (*k['rot'], yw)} if 'rot' in k else {}))
            take(a, b, foot); got += 1
            if kind: mark(kind, 'c', label, a, b, hh + .6, k.get('rr', 4), k.get('note', ''))
        return got
    LK['shore'] = shore; cen = None
    for _ in range(6000):  # 塩の山の列: 1か所にまとめて並べる
        a, b, yw = r.uniform(x[0], x[-1]), r.uniform(y[0], y[-1]), r.uniform(0, 180); q = np.array([np.add((a, b), rotv((i - 1.5) * 4.6, (j - .5) * 4.6, yw)) for i in range(4) for j in range(2)])
        if ins(*q.T).min() > 1 and wet(*q.T).max() < .5 and all(free(*p, 1.6) for p in q) and np.hypot(*(LK['dike'][0] - [a, b]).T).min() > 13: cen = (a, b, yw); break
    for i, p in enumerate(q if cen else []): Z.put('cone2' if i == 5 else f'cone{int(r.integers(3))}', *p, z=zs - .02, yaw=r.uniform(0, 360), tint=hue(.015, .15)); take(*p, 2.0)
    if cen: mark('mid', 'c', '塩の山の列', cen[0], cen[1], zs + 1, 15, 'かき集めて干す塩の円錐'); p = q[5]; Z.put('p_kid', p[0], p[1], z=zs + 2.2, yaw=200, scale=.62, interact=dict(pos=(0, -1.6, .8), action='greet')); p1 = np.add(p, rotv(2.6, -2.8, cen[2])); who('p_carry', *p1, zs + .02, r.uniform(0, 360)); p2 = np.add(p, rotv(-3, -3.4, cen[2])); who('p_staff', *p2, zs + .02, 30); Z.put('sledge', *np.add(p, rotv(3.4, -5.4, cen[2])), z=zs + .04, yaw=cen[2] + 12); who('c_walk', *np.add(p, rotv(8.4, -5.6, cen[2])), zs + .02, cen[2] + 90); mark('story', 'c', '塩の収穫', p[0], p[1], zs + 1.2, 9, '塩の山に登った子が手をのばし、大人は塩を籠とそりでらくだへ運ぶ')
    shore('cone1', '塩の山', 4, 2, 9, 2.2); shore('blocks', '塩の切り石', 4, 0, 8, 1.2); shore('racks', '塩かき棒の架台', 3, -4, 3, 2.2); shore('sledge', '塩のそり', 2, 1, 8, 2.); shore('basket', '籠', 4, -3, 8, .6); shore('sacks1', '塩袋', 4, -6, 3, 1.3); shore('jar_big', '大がめ', 3, -7, 0, .8); shore('post', '街灯', 4, -7, 1, .6); shore('crate', '木箱', 2, -7, 0, .9); shore('laundry1', '洗濯物', 2, -9, -3, 3.2); shore('pots1', '壺', 2, -8, -1, 1.2); shore('boat', '塩湖の舟', 2, dm * .36, dm * .6, 3.2, kind='mid', sc=(1, 1.1), sink=-.02)
    for k in range(2): P(f'shack{k}', SA.shack(k), 'house', [dict(name='door', type='door', pos=(-1.2, -2.5, 1.1), size=(1.2, 2.2, .12), movable=dict(kind='door', axis_pos=(-1.8, -2.5, 0), axis_dir=(0, 0, 1), angle_deg=95), interact=dict(pos=(-1.2, -3.4, 1), action='open')), dict(name='win', type='window', pos=(1.3, -2.4, 1.6), size=(1., 1.2, .3), interact=dict(pos=(1.3, -3.4, 1.2), action='light'))])
    got = 0
    for _ in range(9000):
        if got >= 4: break
        a, b = r.uniform(x[0], x[-1]), r.uniform(y[0], y[-1]); v = float(ins(a, b))
        if not -16 < v < -5 or not free(a, b, 5.5) or np.ptp(Z.h(a + 4 * np.cos(np.arange(8) * .785), b + 4 * np.sin(np.arange(8) * .785))) > 1.: continue
        t = math.degrees(math.atan2(c[1] - b, c[0] - a)); Z.put(f'shack{got % 2}', a, b, yaw=t + 90, foot=2.6, tint=hue(.03, .6)); take(a, b, 5.5); mark('mid', 'c', '塩守の小屋', a, b, None, 9, '塩を守る人の小さな家'); got += 1
    P('fl_a', flamingo(0), 'character'); P('fl_b', flamingo(1, True), 'character'); k = 0
    for _ in range(3): 
        for _t in range(200):
            a, b = r.uniform(x[0], x[-1]), r.uniform(y[0], y[-1])
            if wet(a, b) > 1.5: break
        for _t in range(8): p = np.add((a, b), r.normal(0, 3.2, 2)); Z.put(['fl_a', 'fl_b'][int(r.random() < .45)], p[0], p[1], z=zs + .03, yaw=r.uniform(0, 360), scale=r.uniform(.85, 1.15), tint=hue(.05, .3))
        mark('small', 'c', '紅鶴の群れ', a, b, zs + 1, 7)
    for n in ('p_staff', 'p_jar', 'p_carry', 'p_walk', 'p_stand', 'p_point'): shore(n, '', 2, -4, 9, .8, kind=None, who=1, sc=(1, 1))
    shore('c_sit', 'すわるらくだ', 3, -6, 2, 2.); shore('goat', '山羊', 3, -12, -3, .8); shore('palm_b', '岸の椰子', 7, -13, -4, 1.4, kind=None); shore('palm_a', '岸の椰子', 5, -13, -4, 1.4, kind=None)
    a = np.array(C_); i = int(np.argmin(np.hypot(*(a - tw[0]).T))); p = resample(np.stack([ST.nd.gaussian_filter1d(a[:, j], 6, mode='wrap') for j in (0, 1)], -1)[np.arange(i, i + 70) % len(a)], 1.2); P('ruts', ribbon(Z, p, [(-1.35, -.05), (-1.1, .07), (-.95, .06), (-.85, .012), (-.62, .012), (-.5, .07), (0, .09), (.5, .07), (.62, .012), (.85, .012), (.95, .06), (1.1, .07), (1.35, -.05)], *p[0], float(Z.h(*p[0])), T=[0, 0, 0, -.8, -.8, 0, 0, 0, -.8, -.8, 0, 0, 0])); Z.put('ruts', *p[0]); mark('trace', 'c', 'そりの轍', *p[len(p) // 2], None, 6, '塔の前を何度も通った塩のそりの跡')
def road():
    """塩の道: 湖 → 船 → 泉の町のはずれ。いちばん見える区間に隊商を置く"""
    a = LK['tw'][0] - LK['dike'][1] * 16; hull = lambda X, Y: 60. * (np.hypot((X - sx) / 30, (Y - sy) / 20) < 1); p1 = ST.route(20, 180, 420, 800, 7., (a[0], a[1]), W((-34, -24))[:2], hull); p2 = ST.route(20, 180, 420, 800, 7., W((-34, -24))[:2], TR.bearing(13.5, 306), hull); p = np.r_[p1, p2[4:]]; q = resample(p, 5.); nd_ = ST.need(q[:, 0], q[:, 1]); n = 9; s = [nd_[i:i + n].mean() + (0 if np.hypot(*(q[min(i + n, len(q) - 1)] - [sx, sy])) > 30 else 3) + .004 * i for i in range(len(p1) // 1 and 30, len(q) - n)]; i = 30 + int(np.argmin(s)); c = caravan(p, (i + n) * 5., 7); mark('mid', 'a', '塩の隊商', *c, None, 22, '塩の湖から泉の町へ向かうらくだの列'); path_prints(p, 'steps', 4.6, 0, 1e9, .7); path_prints(p, 'steps2', 6.4, 0, (i + 2) * 5., -.9); mark('trace', 'a', '塩の道の足跡', *q[max(i - 6, 0)], None, 7, '同じ道を何度も通った足跡の列')
    for k in range(6, len(q) - 4, 20): d = q[k + 1] - q[k]; e = q[k] + np.array([-d[1], d[0]]) / 5 * 3.2 * (-1) ** k; Z.put(['cairn', 'cairn2'][k // 20 % 2], *e, yaw=0 if k // 20 % 2 == 0 else r.uniform(0, 360), scale=r.uniform(.9, 1.25), sink=.05, tint=hue(.03, .3)); mark('small', 'a', '道しるべの石積み', *e, None, 5)
def south():
    """全景カメラの背後: 小さなオアシス・井戸・遊牧の天幕・隊商・風よけの石垣"""
    box_ = (-300, -500, 350, -100); lv, X, Y, H, m, c = ST.basin(-300, -480, 60, -130, 4., .5, lambda a, d, x, y: min(a, 3e4) / 3e4 - math.hypot(x + 60, y + 250) / 300); i = np.argmin(np.where(m, H, 1e9)); ox, oy = float(X.ravel()[i]), float(Y.ravel()[i]); zw = float(Z.h(ox, oy)) + 1.35
    x, y = np.arange(ox - 60, ox + 60, .8), np.arange(oy - 60, oy + 60, .8); U, V = np.meshgrid(x, y, indexing='ij'); h_ = Z.h(U, V)
    for dz in np.arange(3., .3, -.15):  # 水面の広さが 420m2 ほどになる水位
        zw = float(Z.h(ox, oy)) + dz; L, _ = ST.nd.label(h_ < zw); M = L == L[75, 75]
        if M.sum() * .64 < 420: break
    d = ST.nd.distance_transform_edt(M) - ST.nd.distance_transform_edt(~M); E = ST.nd.binary_dilation(M, iterations=3); I = np.arange(U.size).reshape(U.shape); q = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1)[E[:-1, :-1]]; u, iv = np.unique(q, return_inverse=True); P('pond', K.quads(np.c_[U.ravel()[u] - ox, V.ravel()[u] - oy, 0 * u], iv.reshape(-1, 4), names=['pool']), 'water'); Z.put('pond', ox, oy, z=zw); sd = lambda a, b: -ST.mc(d, (np.asarray(a) - x[0]) / .8, (np.asarray(b) - y[0]) / .8) * .8; print('南の泉', round(ox), round(oy), '面積', int(M.sum() * .64)); mark('mid', 'c', '南の小さなオアシス', ox, oy, zw + 2, 30, '窪地に湧く小さな泉と椰子の木立'); take(ox, oy, 5)
    def rim(name, n, lo, hi, foot, label=None, kind='small', sc=(.85, 1.2), **k):
        g = 0
        for _ in range(3000):
            if g >= n: break
            a, b = r.uniform(ox - 45, ox + 45), r.uniform(oy - 45, oy + 45)
            if not lo < sd(a, b) < hi or not free(a, b, foot) or float(T.slope_deg(a, b, 1.)) > 24: continue
            if 'who' in k: who(name, a, b, None, r.uniform(0, 360), r.uniform(*sc))
            else: Z.put(name, a, b, yaw=r.uniform(0, 360), scale=r.uniform(*sc), sink=k.get('sink', .03), tint=hue())
            take(a, b, foot); g += 1
            if label: mark(kind, 'c', label, a, b, None, 4)
    for n, k in (('palm_a', 7), ('palm_b', 7), ('palm_c', 5)): rim(n, k, 1., 12, 1.1)
    rim('shrub_b', 16, .4, 9, .5); rim('tuft_b', 40, .1, 5, .25, sc=(1, 2.)); rim('shrub_a', 10, 4, 16, .5); rim('goat_g', 5, 1, 10, .6, '水辺の山羊', who=1); rim('c_drink', 2, .1, 1.6, 1.6, who=1); rim('p_jar', 2, 1, 5, .6, who=1); rim('pots0', 2, 1.5, 6, 1.1, '壺'); rim('jar_big', 1, 1.5, 6, .7, '大がめ'); rim('barrel', 1, 2, 9, .7, '樽')
    F_ = ST.flats(Z, r, box_, 9, 7., 8., 62., [(ox, oy, 34), (3, -61, 75)], lambda a, b: .0004 * np.hypot(a - ox, b - oy)); wl = F_[0]; P('well', SA.well(), 'building', [dict(name='sweep', type='prop', pos=(2.4, 0, 2.8), size=(5., 2., .5), movable=dict(kind='hinge', axis_pos=(2.3, 0, 2.8), axis_dir=(0, 1, 0), angle_deg=25), interact=dict(pos=(-1.6, -1.2, 1), action='splash'))]); wx, wy = wl; Z.put('well', wx, wy, yaw=20, foot=1.4); take(wx, wy, 4.5); mark('mid', 'c', 'はねつるべの井戸', wx, wy, None, 9, '石組みの井戸と水桶'); zz = lambda a, b: None
    pl = lambda a, b: np.add((wx, wy), rotv(a, b, 20)); 
    q = pl(-4.4, .2); who('c_drink', *q, None, 20 + 90); who('p_stand', *pl(-1.9, 1.6), None, 20 + 60); who('p_staff', *pl(-3.4, -2.2), None, 20 + 200); who('p_kid', *pl(-2.0, -1.5), None, 20 + 240, .62); who('c_sit', *pl(-7, -4.6), None, 60); mark('story', 'c', '井戸で水をもらう旅人', *pl(-2.6, 0), None, 7, 'くんだ水を娘がらくだに飲ませ、旅人が礼を言い、子どもが見上げる')
    for k, (a, b) in enumerate(F_[1:4]): Z.put(f'tent{k % 2}', a, b, yaw=110 + r.normal(0, 25), foot=3.4, sink=-.35, tint=hue(.04, .8)); take(a, b, 7); mark('mid', 'c', '遊牧の天幕', a, b, None, 10, '黒い山羊毛の天幕。中に敷物と灯り')
    k0 = 0
    for (a, b) in F_[1:4]:
        for n, l, d_, f_ in (('fire', 'たき火', 7.5, 1.5), ('rugset', '敷物', 8.5, 1.6), ('laundry0', '洗濯物', 10, 3.2), ('sacks1', '麻袋', 7.4, 1.2), ('basket', '籠', 7, .5), ('pots1', '壺', 8, 1.2), ('c_sit', 'すわるらくだ', 11, 2.), ('goat', '山羊', 12, .7), ('goat_g', '山羊', 13, .7), ('p_sit', '', 9, .7), ('p_sew', '', 9, .7), ('p_walk', '', 12, .6)):
            for _ in range(60):
                t = r.uniform(0, 6.28); e = (a + d_ * math.cos(t), b + d_ * math.sin(t))
                if free(*e, f_): break
            (who(n, *e, None, r.uniform(0, 360)) if n[:2] in ('p_', 'c_', 'go') else Z.put(n, *e, yaw=r.uniform(0, 360), sink=.03, tint=hue())); take(*e, f_)
            if l: mark('trace' if n == 'fire' else 'small', 'c', l, *e, None, 4)
        t = np.radians(np.linspace(-62, 62, 26)) + math.radians(23); w = np.stack([a + 13 * np.cos(t), b + 11 * np.sin(t)], -1); 
        if k0 < 2: P(f'wall{k0}', SA.stonewall(Z, w, a, b, float(Z.h(a, b)), 1.35, k0), 'building'); Z.put(f'wall{k0}', a, b, z=float(Z.h(a, b))); mark('mid', 'c', '風よけの石垣', *w[13], None, 9, '風上に積んだ弓なりの石垣。端は崩れている'); mark('trace', 'c', '石垣の崩れ', *w[1], None, 5, '端から崩れて転がった石'); Z.put('rubble', *w[0], yaw=30, scale=.8)
        k0 += 1
    p = ST.route(-300, -520, 360, -95, 8., (330, -470), pl(-9, -7)); q2 = ST.route(-300, -520, 360, -95, 8., pl(-9, -7), (-70, -112)); L = len(resample(p, 1.)); c = caravan(p, L * .72, 9, people=4); mark('mid', 'c', '隊商の列', *c, None, 26, '南東から井戸をめざすらくだの列'); path_prints(np.r_[p, q2[2:]], 'steps', 4.6, 0, 1e9, .5); path_prints(p, 'steps2', 6.4, 0, L * .7, -.8); mark('trace', 'c', '隊商の足跡', *resample(p, 1.)[int(L * .45)], None, 7, 'らくだと人の足跡の列')
    for k in range(3): e = r.uniform(.2, .8); t = resample(np.r_[p, q2[2:]], 1.); s = t[int(len(t) * (k + .6) / 3.4)]; n = t[min(int(len(t) * (k + .6) / 3.4) + 2, len(t) - 1)] - s; e = s + np.array([-n[1], n[0]]) / max(np.linalg.norm(n), 1e-6) * 3.; Z.put('cairn', *e, scale=1.1, sink=.05, tint=hue()); mark('small', 'c', '道しるべの石積み', *e, None, 5)
    for k, e in enumerate(F_[4:9]): [Z.put(n, e[0] + r.normal(0, 4), e[1] + r.normal(0, 4), yaw=r.uniform(0, 360), scale=r.uniform(.9, 1.3), tint=hue()) for n in (('palm_c', 'palm_b', 'shrub_a', 'shrub_b', 'jar_big') if k % 2 == 0 else ('boat', 'ammo1', 'scal2', 'shrub_a', 'tuft_a'))]
def lonely():
    """右の外側（方位30〜58）の窪地に、ひとり塩守と羊飼い"""
    F_ = ST.flats(Z, r, (330, 260, 820, 720), 5, 7., 9., 110., [(sx, sy, 90)], lambda a, b: Z.h(a, b) * .004)
    for k, (a, b) in enumerate(F_):
        if k % 2 == 0: g = float(np.min(Z.h(a + 3 * np.cos(np.arange(8)), b + 3 * np.sin(np.arange(8))))); Z.put('wt0', a, b, z=g, yaw=42, tint=hue()); H = SA.HUB(18.); o = rotv(H[0], H[1], 42); Z.put('rotor1', a + o[0], b + o[1], z=g + H[2], rot=(0, r.uniform(0, 45), 42)); t_ = np.arange(24) * .2618; ds = np.repeat([13., 17., 21.], 8); px, py = a + ds * np.cos(t_ * 1.0 + np.repeat([0, .3, .6], 8)), b + ds * np.sin(t_ + np.repeat([0, .3, .6], 8)); fl_ = np.ptp(np.stack([Z.h(px + 4 * math.cos(u), py + 4 * math.sin(u)) for u in np.arange(8) * .785]), 0); j = int(np.argmin(fl_)); Z.put('shack1', px[j], py[j], yaw=40, foot=2.6, tint=hue()); [Z.put(n, a + r.uniform(-16, 16), b - 12 + r.uniform(-8, 6), yaw=r.uniform(0, 360), scale=r.uniform(.9, 1.2), tint=hue()) for n in ('palm_a', 'palm_b', 'palm_c', 'jar_big', 'post', 'cone1', 'shrub_a', 'shrub_b')]
        else: Z.put('tent0', a, b, yaw=100, foot=3.4, sink=-.35, tint=hue()); who('p_staff', a + 9, b - 3, None, 200); [who(['goat', 'goat_g'][j % 2], a + 12 + r.normal(0, 5), b - 6 + r.normal(0, 5), None, r.uniform(0, 360)) for j in range(9)]; Z.put('palm_b', a - 9, b + 5, tint=hue())
def east():
    """東の空いた砂丘: 船から東へ去る長い隊商と、その足跡、ひと張りの野営（俯瞰で右上の余白を締める）"""
    e = np.array([sx + 34., sy - 6.]); p = np.r_[ST.route(140, 20, 560, 440, 6., e, (330, 215), k=.12), ST.route(140, 20, 560, 440, 6., (330, 215), (500, 70), k=.12)[3:]]; p = np.stack([ST.nd.gaussian_filter1d(p[:, i], 3, mode='nearest') for i in (0, 1)], -1); L = len(resample(p, 1.)); q = resample(p, 5.); g = np.abs(np.gradient(Z.h(*q.T), 5.)); d = np.hypot(q[:, 0] - 3, q[:, 1] + 61); n = 13
    sc = [g[i:i + n].max() + .0008 * abs(d[i:i + n].mean() - 420) for i in range(10, len(q) - n)]; i = 10 + int(np.argmin(sc)); c = caravan(p, (i + n) * 5., 11, people=5); mark('mid', 'a', '東へ去る隊商', *c, None, 30, '船の水場で休んだあと、東の砂丘を越えて帰るらくだの列'); path_prints(p, 'steps', 4.6, 12, 1e9, .5); path_prints(p, 'steps2', 6.4, 12, (i + 2) * 5., -.8); mark('trace', 'a', '東への足跡', *resample(p, 1.)[int(L * .3)], None, 8, 'らくだの列が残した長い足跡')
    F_ = ST.flats(Z, r, (270, 120, 470, 330), 2, 9., 9., 70., [(*m, 16) for m in resample(p, 14.)], lambda a, b: .0004 * np.abs(np.hypot(a - 3, b + 61) - 420))
    for k, (a, b) in enumerate(F_):
        Z.put(['tent1', 'tent0'][k % 2], a, b, yaw=20 + 60 * k, foot=3.4, sink=-.3, tint=hue()); mark('mid', 'a', '東の野営', a, b, None, 16, '隊商宿まで待てない旅人の天幕'); Z.put('fire' if 'fire' in Z.protos else 'post', a + 5, b - 8)
        for j, nm in enumerate(('palm_a', 'palm_b', 'palm_c', 'crate', 'jar_big', 'sacks0', 'basket', 'post', 'shrub_a', 'shrub_b')):
            if nm in Z.protos: t = r.uniform(0, 6.28); Z.put(nm, a + r.uniform(9, 17) * math.cos(t), b + r.uniform(9, 17) * math.sin(t), yaw=r.uniform(0, 360), tint=hue())
        for j in range(3): who(['c_sit', 'c_sit', 'c_stand'][j] if 'c_sit' in Z.protos else 'c_walk', a - 13 - 4 * j, b - 5 + 3 * j, None, r.uniform(0, 360)); who(['p_sit', 'p_stand', 'p_staff'][j] if 'p_sit' in Z.protos else 'p_stand', a + 5 + 2.6 * math.cos(j * 2.1), b - 8 + 2.6 * math.sin(j * 2.1), None, j * 120 + 90)
    print('東の隊商', np.round(c), '勾配', round(float(g[i:i + n].max()), 2), '野営', np.round(F_))

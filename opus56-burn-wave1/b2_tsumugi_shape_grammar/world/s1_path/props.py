"""親柱・真珠の鎖・燈柱・路肩の小物・小さな物語。"""
from parts import *
from floor import POSTS, UB0, UB1, US0, FW
IV, RO, LI, AQ = (.915, .022, 72), (.875, .050, 20), (.850, .050, 305), (.870, .038, 205)
def lathe_g(prof, n, sub, mat='pearl', base=IV, flute=None, seed=0):
    P, I = lathe(prof, n, sub=sub, mod=flute); return (P, I), mat, tone(P, base, .02, .006, 6, 2.5, seed)
def post(kind, q=1.0, seed=0):
    """親柱（高さ約1m、台石→輪→ねじれ溝の胴→首輪→貝の受け皿→真珠）。kind 0=帆立 1=鸚鵡貝 2=巻き貝 3=低い置き貝"""
    g = Geo(); n = int(72 * max(q, .4)); tones = [(RO, 0), (AQ, 0), (LI, 0), (RO, 0)][kind][0]; H = .60 if kind < 3 else .06
    if kind < 3:
        g.add(box(.25, .075, .25, .012), 'pearl', IV); tw = lambda th, k: 1 - .10 * np.abs(np.sin(4 * th + 5.0 * k)) ** .7 * ss(.20, .27, k) * ss(.86, .80, k)
        prof = [(.118, .07), (.122, .085), (.115, .105), (.092, .115), (.10, .135), (.094, .155), (.070, .17), (.066, .22), (.054, .48), (.052, .54), (.070, .555), (.074, .57), (.060, .585), (.062, .60), (.098, .635), (.104, .65), (.05, .655)]; g.add(*lathe_g(prof, n, int(110 * max(q, .35)), flute=tw, seed=seed)); 
        for y, r, w in ((.162, .082, .008), (.548, .064, .007)): g.add(lathe([(r, y - w), (r + w, y), (r, y + w), (r - w, y)], n), 's1_gold')
    else: g.add(lathe([(.0, .0), (.13, .0), (.135, .02), (.11, .045), (.05, .055), (0, .056)], n), 'pearl', IV)
    y = .645 if kind < 3 else .05; c = [CC['rose'], CC['aqua'], CC['lilac'], CC['peach']][kind]
    if kind in (0, 3):
        v = valve(.8 * q, c[0], c[1], 13, seed, dome=.34)
        for s in (1, -1): g.join(v, mul(TRS([0, y + .01, -.035 * s if kind == 3 else 0], 0 if s > 0 else 180, .23), np.c_[rot([1, 0, 0], 52), [0, -.02, .03]]))
        P, I = ellip((0, y + .125, 0), .098, int(60 * max(q, .4)), int(36 * max(q, .4))); g.add((P, I), 'pearl_s', (.94, .028, 15))
    elif kind == 1:
        v = g_nautilus(q, CC['aqua']); g.join(v, TRS([-.02, y - .005, 0], 90, .36)); P, I = ellip((0, y + .275, .015), .048, 36, 24); g.add((P, I), 'pearl_s', (.94, .03, 330)); g.add(lathe([(.02, y + .20), (.03, y + .235), (.045, y + .245), (.02, y + .238)], 20), 's1_gold', M=TRS([0, 0, .015]))
    else:
        P, I, u, w = raup(8, 1.36, .40, 1.50, .52, 1.1, int(330 * max(q, .35)), int(30 * max(q, .5))); g.add((P * .115 + [0, y - .01, 0], I), 'nacre', bands(P, w * 2 + u * .3, c[0], c[1], 1, 3, .7), aux=(.08, 0, .4, 0)); P2, I2 = ellip((0, y + P[:, 1].max() * .115 + .02, 0), .036, 32, 20); g.add((P2, I2), 'pearl_s', (.94, .03, 60))
    return g
def swag(a, b_, sag, r, pitch):
    """懸垂線に並ぶ珠"""
    t = np.linspace(0, 1, 60); p = a[None] * (1 - t[:, None]) + b_[None] * t[:, None]; p[:, 1] -= sag * 4 * t * (1 - t); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; n = max(3, int(L[-1] / pitch)); s = np.linspace(0, L[-1], n); q = np.stack([np.interp(s, L, p[:, k]) for k in range(3)], 1); rr = r * (1 + .55 * np.sin(np.pi * np.linspace(0, 1, n)) ** 2 * (np.arange(n) % 6 == 0)); return q, rr
def seahorse(q=1.0):
    """海馬の像：節のある胴、巻いた尾、冠、背びれ。高さ約 1.7（正面 +z を向き、横から見て S 字）"""
    a = np.linspace(0, 1, 70); th = np.radians(200 + 560 * a[::-1]); rs = .05 + .20 * a ** 1.0; tail = np.stack([0 * a, .235 + rs * np.sin(-th) * 1.0, -.02 + rs * np.cos(th)], 1); body = spline(np.array([tail[-1], [0, .46, -.13], [0, .72, -.02], [0, .98, .06], [0, 1.18, .0], [0, 1.36, -.02], [0, 1.47, .03]], float), 70); p = spline(np.concatenate([tail[::6], body[4::7]]), int(330 * max(q, .4))); t = np.linspace(0, 1, len(p)); y = p[:, 1]; r = np.interp(t, [0, .25, .45, .58, .70, .80, .90, 1], [.012, .030, .055, .10, .155, .120, .078, .088]); saw = np.abs(np.sin(t * np.pi * 34)) ** .5; ring = r * (1 + .085 * (saw - .6)); m = int(40 * max(q, .5)); c = circle(1., m); k = 1 + .06 * np.cos(np.arange(m) * 2 * np.pi / m * 7); P, I = sweep(p, c * k[:, None], scale=np.stack([ring * .78, ring], 1), mode='up', up=(1, 0, 0)); g = Geo(); C = lambda P: tone(P, (.90, .040, 40), .02, .01, 8, 2, 3) * (1 - .22 * ss(.35, .0, np.sin(P[:, 1:2] * 5 + 1) * .5 + .5) * [0.2, .8, .6]); g.add((P, I), 'pearl', C(P))
    P, I = ellip((0, 1.49, .05), (.082, .098, .125), 40, 26, rot([1, 0, 0], 20)); g.add((P, I), 'pearl', C(P)); s = np.linspace(0, 1, 30); P, I = tube(np.stack([0 * s, 1.475 - .10 * s, .12 + .27 * s], 1), np.interp(s, [0, .3, .8, .93, 1], [.066, .040, .034, .050, .034]), 20); g.add((P, I), 'pearl', C(P))
    for sx in (-1, 1): g.add(ellip((sx * .070, 1.515, .105), .026, 20, 14), 'pearl_s', (.22, .03, 280)); g.add(lathe([(.026, 0), (.036, .006), (.026, .012)], 20), 's1_gold', M=np.c_[rot([0, 0, 1], -90 * sx), [sx * .074, 1.515, .105]])
    for i, (dz, h) in enumerate(((-.05, .11), (0, .15), (.055, .11))): P, I = lathe([(.030, 0), (.016, h * .6), (.022, h * .75), (.004, h)], 14, sub=14); g.add((P, I), 's1_gold', M=np.c_[rot([1, 0, 0], 8 + dz * 260), [0, 1.565 - abs(dz) * .4, .03 + dz]]); g.add(ellip((0, 1.565 + h + .012 - abs(dz) * .4, .03 + dz + dz * h * 3.5), .018, 16, 10), 'pearl_s', (.94, .03, 20))
    nu, nv = int(60 * max(q, .5)), 12; F = surf(lambda U, V: np.stack([.012 * np.sin(U * np.pi * 9) * V, .80 + .34 * U, -.02 - .16 * np.sin(np.pi * U) ** .6 * V * (1 + .10 * np.abs(np.sin(U * np.pi * 9))) - .095 - .03 * np.sin(np.pi * U)], -1), nu, nv)[0]; Q, J = thick(F, nu, nv, .012); g.add((Q, J), 'pearl', tone(Q, (.86, .06, 12), .02, .01, 8, 4)); return g
def lamp(kind, q=1.0):
    """燈柱（高さ 3〜4.4m）。0=海馬の台座像 1=巻き貝の塔 2=鈴の燈"""
    g = Geo(); n = int(72 * max(q, .4)); sb = int(130 * max(q, .4)); ped = [(.62, 0), (.62, .10), (.56, .13), (.56, .22), (.50, .25), (.46, .30), (.40, .36), (.38, .42), (.37, .86), (.40, .92), (.47, .97), (.50, 1.02), (.50, 1.08), (.44, 1.10), (.0, 1.10)]
    fl = lambda th, k: 1 - .055 * np.abs(np.cos(9 * th)) ** .6 * ss(.33, .38, k) * ss(.80, .74, k); g.add(*lathe_g(ped, n, 0 if q < .5 else sb, flute=fl, seed=kind)); g.add(lathe([(.45, .275), (.475, .30), (.44, .325)], n), 's1_gold'); g.add(lathe([(.40, .885), (.425, .905), (.40, .93)], n), 's1_gold')
    for i in range(8):                                                                         # 台座の帆立の浮彫り
        a = i * 45; v = valve(.45 * q + .2, CC['cream'][0], CC['peach'][1], 11, i, dome=.30); g.join(v, np.c_[rot([0, 1, 0], a) * .21, rot([0, 1, 0], a) @ np.array([0, .53, .355])])
    if kind == 0:
        g.join(seahorse(q), TRS([0, 1.08, -.02], 0, 1.25)); P, I = ellip((0, 1.98, .42), .20, int(80 * max(q, .4)), int(50 * max(q, .4))); g.add((P, I), 'pearl_s', (.95, .035, 60)); g.add(lathe([(.20, 1.89), (.225, 1.88), (.20, 1.85), (.10, 1.79), (.05, 1.74), (.0, 1.74)], n), 's1_gold', M=TRS([0, 0, .42])); b2 = spline(np.array([[0, 1.10, .30], [0, 1.35, .44], [0, 1.60, .47], [0, 1.77, .42]]), 20); g.add(tube(b2, np.linspace(.05, .03, 20), 12), 's1_gold')
    elif kind == 1:
        P, I, u, w = raup(9, 1.33, .40, 1.62, .53, 1.1, int(520 * max(q, .35)), int(44 * max(q, .5)), .28, .05); P = P * .46; H = P[:, 1].max(); g.add((P + [0, 1.08, 0], I), 'nacre', bands(P, w * 2 + u * .5, CC['cream'][0], CC['rose'][1], 1, 5, .55), aux=(.06, 0, .3, 0)); y = 1.08 + H; g.add(lathe([(.03, y - .10), (.07, y - .03), (.15, y + .03), (.19, y + .07), (.17, y + .05), (.0, y + .02)], n), 's1_gold'); P, I = ellip((0, y + .19, 0), .165, int(70 * max(q, .4)), int(44 * max(q, .4))); g.add((P, I), 'pearl_s', (.95, .035, 60))
        for i in range(5): a = i * 1.2566; g.add(lathe([(.012, 0), (.02, .06), (.004, .16)], 10), 's1_gold', M=TRS([np.sin(a) * .185, y + .06, np.cos(a) * .185]))
    else:
        g.add(*lathe_g([(.20, 1.08), (.22, 1.12), (.15, 1.20), (.115, 1.30), (.085, 2.6), (.08, 3.35), (.12, 3.40), (.13, 3.46), (.09, 3.52), (.10, 3.60), (.05, 3.78), (.02, 3.95)], n, sb, flute=lambda th, k: 1 - .10 * np.abs(np.sin(4 * th + 9 * k)) ** .7 * ss(.10, .14, k) * ss(.74, .70, k), base=(.905, .028, 50), seed=5)); g.add(ellip((0, 4.02, 0), .085, 40, 26), 'pearl_s', (.94, .03, 20)); g.add(lathe([(.11, 3.36), (.145, 3.40), (.11, 3.44)], n), 's1_gold')
        for s in (0, 120, 240):
            R = rot([0, 1, 0], s); t = np.linspace(0, 1, 60); a = np.pi * (1.0 - 1.15 * t); p = np.stack([0 * t, 3.30 + .55 * np.sin(np.pi * t * .92) * (1 - .3 * t), .06 + .62 * t ** 1.05], 1); g.add(tube(p @ R.T, .030 * (1 - .45 * t), 14), 's1_gold'); e = p[-1]; sp = np.stack([0 * t, e[1] + .02 + (.085 * (1 - .8 * t)) * np.sin(4 * np.pi * t) - 0, e[2] + .085 - .085 * (1 - .8 * t) * np.cos(4 * np.pi * t)], 1); g.add(tube(sp @ R.T, .013 * (1 - .4 * t), 10), 's1_gold')
            B, J = lathe([(.02, .0), (.06, -.02), (.12, -.09), (.150, -.20), (.185, -.27), (.170, -.268), (.135, -.19), (.10, -.10), (.0, -.05)], n, sub=int(60 * max(q, .5)), mod=lambda th, k: 1 + .05 * np.abs(np.cos(6 * th)) ** .7 * ss(.1, .4, k) * ss(1, .8, k)); c = e + [0, -.05, 0]; g.add((B @ R.T + R @ c, J), 'nacre', bands(B, B[:, 1] * 4, CC['rose'][0], CC['lilac'][1], 1, s, .5), aux=(.05, 0, .3, 0)); P, I = ellip(R @ (c + [0, -.215, 0]), .088, 40, 26); g.add((P, I), 'lamp', (.92, .06, 70)); g.add(tube((np.array([e, c + [0, .01, 0]])) @ R.T, .008, 8), 's1_gold')
    return g
def amphora():
    """横倒しの割れ壺：口縁が欠け、胴に金の帯"""
    prof = [(.05, 0), (.10, .01), (.115, .03), (.10, .05), (.15, .14), (.21, .28), (.215, .40), (.16, .54), (.085, .62), (.08, .70), (.13, .75), (.135, .765), (.11, .755), (.068, .70), (.072, .62), (.145, .53), (.195, .40), (.19, .28), (.13, .15), (.0, .08)]; P, I = lathe(prof, 160, sub=300); a = np.arctan2(P[:, 0], P[:, 2]); q = P[I].mean(1); aa = np.arctan2(q[:, 0], q[:, 2]); hole = (np.hypot(aa * .20, q[:, 1] - .40) < .10 + .045 * fbm(q, 9, 2, 4)) | ((q[:, 1] > .60 + .12 * np.abs(aa - 2.0) + .03 * fbm(q, 14, 2, 5)) & (np.abs(aa - 2.0) < .9)); w = ss(.35, .65, .5 + .5 * np.sin(P[:, 1] * 60 + 2 * np.sin(6 * a))) * ss(.24, .27, P[:, 1]) * ss(.45, .42, P[:, 1]); C = tone(P, (.86, .050, 200), .02, .01, 8, 6, 3) * (1 - w[:, None]) + lch(.92, .03, 70) * w[:, None]; g = Geo().add((P, I[~hole]), 'pearl', C)
    for y, r in ((.235, .197), (.46, .204)): g.add(lathe([(r, y - .007), (r + .008, y), (r, y + .007)], 80), 's1_gold')
    for s in (-1, 1): g.add(tube(spline(np.array([[0, .665, s * .078], [0, .70, s * .16], [0, .64, s * .215], [0, .54, s * .19], [0, .50, s * .185]]), 40), .014, 12), 's1_gold')
    h = Geo(); return h.join(g, np.c_[rot([1, 0, 0], 90 + 4), [0, .185, 0]])
def go(b):
    from kit import insts
    if 's1_gold' not in b.mats: b.mat('s1_gold', kind='metal', col=lcl(.83, .112, 66), rough=.26)
    rg = np.random.default_rng(202)
    # ---- 親柱と真珠の鎖（規則：道のりの両側に対で。種類は流れで替え、姫の前後は低い置き貝）
    K = 4
    for k in range(K):
        for nm, q in (('A', 1.), ('B', .4)): b.part(f'親柱{k}{nm}', post(k, q, k).save(f's1_po{k}{nm}', smooth=False))
    X0 = HW - .135; yt = .085; XY, RR, CO = [], [], []; low = np.array([-1.45, 1.45]); up = np.sort(np.r_[POSTS, low]); up2 = np.sort(np.r_[POSTS[POSTS >= UB1], [UB1 + .6 + 5.0 * i for i in range(1)]]) if (POSTS >= UB1).any() else np.array([UB1 + .6]); seq = np.array([0, 2, 0, 1, 0, 2, 0, 0, 1])
    for sg in (-1, 1):
        tip = []
        for i, u in enumerate(up):
            lo = abs(u) < 2; k = 3 if lo else int(seq[(i + (2 if sg > 0 else 0)) % len(seq)]); M = Ms([u], sg * X0, yt, -90 * sg if k != 1 else 0, level=True); s = 1.12 if not lo else 1.0; M[:, :, :3] *= s; d = dist(M[0, :, 3]); b.put(f'親柱{k}' + ('A' if d < 14 else 'B'), M, lch(1, .012, rg.uniform(0, 360))); tip.append(M[0, :, 3] + [0, (.60 if not lo else .10) * s, 0]); b.count('親柱')
        for i in range(len(up) - 1):
            a, c = tip[i], tip[i + 1]; n = 2 if abs(up[i]) >= 2 and abs(up[i + 1]) >= 2 else 1; L = np.linalg.norm(a - c); d = dist((a + c) / 2); r = max(.013, d * PX * .55)
            for j in range(n): q, rr = swag(a - [0, .02 + .10 * j, 0], c - [0, .02 + .10 * j, 0], (.20 + .13 * j) * L / 5 if n == 2 else .16, r * (1.15 if j == 0 else .85), r * (2.3 if d < 40 else 2.9)); XY.append(q); RR.append(rr); h = np.where(np.arange(len(q)) % 6 == 0, [350, 205, 20, 300][(i + j) % 4], 70); CO.append(lch(np.where(np.arange(len(q)) % 6 == 0, .86, .93), np.where(np.arange(len(q)) % 6 == 0, .065, .022), h))
    XY, RR, CO = map(np.concatenate, (XY, RR, CO)); b.obj(dict(file=spheres('s1_beads', XY, RR, C=CO), mat='pearl_s')); b.count('鎖の珠', len(XY))
    # ---- 燈柱（12〜18m ごと。右は大きく左は低い）
    for k in range(3):
        for nm, q in (('A', 1.), ('B', .55)): b.part(f'燈柱{k}{nm}', lamp(k, q).save(f's1_la{k}{nm}', smooth=False))
    LP = []; u = 10.5; i = 0
    while u < UB0 - 1.5:
        for sg, off, s in ((1, HW + .85, 1.0), (-1, HW + .70, .72)):
            if sg < 0 and i % 2 == 0 and u < 20: continue
            uu = u + (0 if sg > 0 else 6.5)
            if uu > UB0 - 1: continue
            p = at(uu, sg * off); p[1] = ground(p[0], p[2]) - .06; k = [0, 2, 1][i % 3] if sg > 0 else [1, 2, 1, 0][i % 4]; R, B = frame(uu)[1][0], frame(uu)[3][0]; yw = np.degrees(np.arctan2(B[0], B[2])) - 24 * sg; b.put(f'燈柱{k}' + ('A' if dist(p) < 30 else 'B'), TRS(p, yw, s * rg.uniform(.95, 1.08)), lch(1, .015, rg.uniform(0, 360))); LP.append(p); b.count('燈柱')
        u += rg.uniform(12, 17); i += 1
    for uu, sg, k in ((-10, 1, 1), (-24, 1, 2), (-22, -1, 0), (-40, 1, 0), (-44, -1, 1), (-56, 1, 2)): p = at(uu, sg * (HW + .8)); p[1] = ground(p[0], p[2]) - .06; b.put(f'燈柱{k}B', TRS(p, 20 * sg, 1.)); LP.append(p)
    LP = np.array(LP); np.save(os.path.join(CACHE, 's1_lamps.npy'), LP)
    # ---- 路肩の小物：群れの場 → 間隔つき散布 → 近・中の彫り分け
    D = small(); names = list(D); w = np.array([D[n][3] for n in names]); w /= w.sum()
    for i, n in enumerate(names): b.part(n + 'A', D[n][0](1.).save(f's1_sm{i}A', smooth=True)); b.part(n + 'B', D[n][0](.38).save(f's1_sm{i}B', smooth=True))
    X = poisson([U0 + 1, -5.35], [US0 - 1, 5.35], lambda u, x: .13 + .55 * np.clip(.35 - fbm(np.stack([u, x * 0 + 3, x], 1), .45, 3, 81), 0, 1) + .22 * ss(14, 40, np.abs(u - 2)), 60000, 7); u, x = X.T; k = (np.abs(x) > HW + .10) & ~((u > UB0 - .5) & (u < UB1 + .5)); u, x = u[k], x[k]; p = at(u, x); p[:, 1] = ground(p[:, 0], p[:, 2]); k = (cKDTree(LP[:, [0, 2]]).query(p[:, [0, 2]])[0] > .78) & ~((p[:, 0] > 2.6) & (p[:, 0] < 5.6) & (p[:, 2] > -3.6) & (p[:, 2] < 3.1)) & ~(np.hypot(p[:, 0], p[:, 2]) < 1.2); p, u, x = p[k], u[k], x[k]
    t = rg.choice(len(names), len(p), p=w); s0 = np.array([D[n][1] for n in names])[t] * rg.lognormal(0, .30, len(p)) * (1 + .45 * (dist(p) > 25)); sk = np.array([D[n][2] for n in names])[t]; tl = np.array([D[n][4] for n in names])[t]; N = norm(gnormal(p[:, 0], p[:, 2]) + np.stack([rg.normal(0, 1, len(p)) * np.radians(tl), 0 * u, rg.normal(0, 1, len(p)) * np.radians(tl)], 1)); p[:, 1] -= sk * s0; M = TRSn(p, rg.uniform(0, 360, len(p)), s0, N); T = lch(np.clip(rg.normal(.985, .03, len(p)), .88, 1.03), .012, rg.uniform(0, 360, len(p)))
    for i, n in enumerate(names): q = t == i; b.lod([n + 'A', n + 'B'], M[q], T[q], cuts=(13,)) if q.any() else None
    b.count('路肩の小物', len(p))
    # ---- 参道の上、縁石の内隅の小さな吹き寄せ（砂に半分埋もれた小貝と真珠）
    tiny = [n for n in names if D[n][1] < .13 and '小石' not in n and '硝子' not in n]; X = poisson([-22, -1.98], [30, 1.98], .16, 9000, 9, keep=lambda u, x: ss(1.55, 1.95, np.abs(x)) * ss(-.05, .25, fbm(np.stack([u, 0 * u, x], 1), .7, 3, 83)) * ss(1.2, 2.2, np.abs(u))); u, x = X.T; n = len(u); tt = rg.integers(0, len(tiny), n); s0 = rg.uniform(.018, .042, n); M = Ms(u, x, .004, rg.uniform(0, 360, n), s0); M = tilt(M, rg, 7)
    for i, nm in enumerate(tiny): q = tt == i; b.lod([nm + 'A', nm + 'B'], M[q], None, cuts=(13,)) if q.any() else None
    b.count('縁の吹き寄せ', n)
    story(b, rg, D); return LP
def story(b, rg, D):
    """小さな物語 1a：左の縁石の上をゆくヤドカリの行列／1c：割れ壺から転がった真珠"""
    sh = [(g_turban(.8, CC['peach']), TRS([0, .10, -.05], 160, .72)), (g_turret(.8, CC['lilac'], 7, .17, False), np.c_[rot([1, 0, 0], -62) * .82, [0, .24, .14]]), (g_turban(.8, CC['aqua']), TRS([0, .10, -.05], 160, .72)), (g_nautilus(.8, CC['coral']), TRS([0, .10, -.05], 90, .70)), (g_urchin(.8, CC['rose']), TRS([0, .10, -.02], 0, .68))]
    U = np.array([2.9, 2.52, 2.14, 1.76, 1.22]) + .15
    for i, (g, m) in enumerate(sh): b.part(f'ヤドカリ{i}', g_crab(1., g, m, [(.76, .115, 34), (.72, .12, 18), (.80, .10, 60), (.74, .11, 350), (.77, .11, 40)][i]).save(f's1_crab{i}', smooth=True)); s = [.21, .17, .19, .17, .14][i]; M = Ms([U[i]], -(HW - .135) + rg.normal(0, .015), .098, 180 + rg.normal(0, 9), s); b.put(f'ヤドカリ{i}', M)
    b.part('運ぶ真珠', g_pearl(1., None).save('s1_cpearl', smooth=True)); b.put('運ぶ真珠', Ms([U[4] + .15], -(HW - .135), .098, 0, .075), lch(.97, .03, 340)); b.count('物語1a ヤドカリ', 5)
    b.part('割れ壺', amphora().save('s1_jar', smooth=True)); b.put('割れ壺', Ms([13.6], -1.45, .012, 128, .95)); n = 46; t = rg.beta(1.1, 2.2, n) * 4.2; d = np.radians(35 + rg.normal(0, 16, n)); u = 13.6 + .15 - t * np.cos(d) * .92; x = np.clip(-1.45 + .42 + t * np.sin(d) * .85, -1.7, 1.75); r = rg.uniform(.018, .040, n); q = np.stack([u, x], 1); k = _apart(q, r); b.put('運ぶ真珠', Ms(u[k], x[k], -.004, 0, 2 * r[k]), lch(np.full(k.sum(), .97), .03, rg.choice([20., 80, 205, 300, 340], k.sum()))); b.count('物語1c こぼれ真珠', int(k.sum()))
def _apart(X, r):
    k = np.ones(len(X), bool)
    for i in range(len(X)): k[i] = not (k[:i] & (np.linalg.norm(X[:i] - X[i], axis=1) < r[:i] + r[i])).any()
    return k

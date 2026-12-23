"""谷を渡る貝殻アーチの橋（六つの径間・中央に見晴らし台）と、帆立の成長線のように広がる大階段。"""
from parts import *
from props import swag, post, lamp, lathe_g, IV, RO, LI, AQ
from floor import gmat, UB0, UB1, US0, RS, tint, stone, scale_sd, G, wave, fan
HWB = 2.62                                                   # 橋の側壁の半幅
def vat(u, x, y): """鉛直の高さで写す（橋は床が傾いても柱と壁は鉛直）""" ; u, x, y = np.broadcast_arrays(np.asarray(u, float), np.asarray(x, float), np.asarray(y, float)); P, R, _, _ = frame(u.ravel()); q = P + R * x.ravel()[:, None]; q[:, 1] = y.ravel(); return q.reshape(u.shape + (3,))
def deck(u): return frame(np.atleast_1d(u))[0][:, 1]
def gy(u, x): p = vat(u, x, 0.); return ground(p[..., 0], p[..., 2])
def shellface(u0, r0, hu, yt, yb, sg, n=9, nphi=0, nr=44, x0=HWB, seed=0, deckline=True):
    """一径間の側面：起拱線の中心から放射する帆立の肋。(φ,ρ) の格子で、内輪=アーチ、外=床の下端まで。sg=±1 の側"""
    nphi = nphi or n * 14 + 1; ph = np.linspace(0, np.pi, nphi); t = np.linspace(0, 1, nr) ** 1.15; F, T = np.meshgrid(ph, t, indexing='ij'); c, s = np.cos(F), np.sin(F); rib = np.abs(np.sin(F * n)) ** .75; ri = r0 * (1 - .035 * (1 - rib)); uu = u0 - c * hu; top = (deck(u0 - c[:, 0] * hu) if deckline else yt + 0 * ph) - .82 if deckline else np.full(nphi, yt); H = np.maximum(top[:, None] - yb, .1); rm = np.minimum(hu / np.maximum(np.abs(c), 1e-6), H / np.maximum(s, 1e-6)); rho = ri + (rm - ri) * T; hood = r0 * 1.0 + .95 + .16 * rib; w = ss(hood + .02, hood - .14, rho); d = w * (.10 + .15 * rib * ss(r0 * .98, r0 + .7, rho) + .05 * np.sin((rho - r0) * 2 * np.pi / .30) * ss(0, .1, rho - r0) * .5) + .012 * fbm(np.stack([F * r0, rho, 0 * F + seed], -1).reshape(-1, 3), 1.3, 3, seed).reshape(F.shape); P = vat(u0 - c * rho, sg * (x0 + d), yb + s * rho); col = tone(P.reshape(-1, 3), (.895, .030, 60), .02, .008, 8, .8, seed) * (1 - (w * (1 - rib)).reshape(-1, 1) * .22) * (1 - w.reshape(-1, 1) * np.array([.0, .055, .035])); I = tri_grid(nphi, nr); return (P.reshape(-1, 3), I if sg < 0 else I[:, ::-1]), col
def soffit(u0, r0, yb, n=9, x0=HWB, nx=9): ph = np.linspace(0, np.pi, n * 14 + 1); x = np.linspace(-x0 - .10, x0 + .10, nx); F, X = np.meshgrid(ph, x, indexing='ij'); r = r0 * (1 - .035 * (1 - np.abs(np.sin(F * n)) ** .75)); P = vat(u0 - np.cos(F) * r, X, yb + np.sin(F) * r).reshape(-1, 3); return (P, tri_grid(len(ph), nx)), tone(P, (.875, .042, 30), .02, .008, 8, 1.0, 9)
def courses(sec, y0, y1, h=.72, batter=.035, seed=0, joint=.022):
    """石積みの柱：水平目地のある段を積む。sec=断面(n,2)、下ほど張り出す"""
    n = max(2, int(round((y1 - y0) / h))); e = np.linspace(y0, y1, n + 1); rg = np.random.default_rng(seed); ys, ks = [], []
    for i in range(n): a, b_ = e[i], e[i + 1]; o = rg.normal(0, .006); ys += [a + .001, a + .045, b_ - .045, b_ - .001]; ks += [-joint, o, o, -joint]
    ys, ks = np.array(ys), np.array(ks); m = len(sec); nr = norm(np.stack([np.roll(sec[:, 1], -1) - np.roll(sec[:, 1], 1), np.roll(sec[:, 0], 1) - np.roll(sec[:, 0], -1)], 1)); nr *= np.sign((nr * (sec - sec.mean(0))).sum()); k = ks + batter * (y1 - ys); Q = sec[None] + nr[None] * k[:, None, None]; return Q, ys, tri_grid(len(ys), m, False, True)
def rsec(a, b_, r, n=6):
    """角の丸い長方形の断面 (u半幅 a, x半幅 b)"""
    t = np.linspace(0, np.pi / 2, n); L = [np.stack([sx * (a - r) + r * np.cos(t + k), sz * (b_ - r) + r * np.sin(t + k)], 1) for sx, sz, k in ((1, 1, 0), (-1, 1, np.pi / 2), (-1, -1, np.pi), (1, -1, 1.5 * np.pi))]; return np.concatenate(L)
def pier(g, u, yt, half, seed, wide=False):
    """橋脚：谷底の台座から積み、両端に貝の丸柱（水切り）。根元に付着した貝と砂"""
    yb = min(gy(u + a, x) for a in (-half - .6, 0, half + .6) for x in (-HWB - 1.0, 0, HWB + 1.0)) - .8
    if yt - yb < .6: return yb
    Q, ys, I = courses(rsec(half, HWB - .02, .18), yb, yt, seed=seed, batter=.022); m = Q.shape[1]; P = vat(u + Q[..., 0], Q[..., 1], np.repeat(ys[:, None], m, 1)).reshape(-1, 3); g.add((P, I), 'pearl', tone(P, (.880, .032, 52), .03, .010, 10, .55, seed))
    H = yt - yb
    for sg in (-1, 1):
        R = half * .82; n = 96; L = [(R + .022 * H + .42, 0), (R + .022 * H + .36, min(1.7, H * .3)), (R + .02 * H + .12, min(1.95, H * .34))]; yy = np.arange(min(2.2, H * .4), H - 1.0, .5); L += [(R + .02 * (H - y), y) for y in yy] + [(R, H - .75), (R + .10, H - .70), (R + .12, H - .60), (R + .02, H - .54), (R + .06, H - .30), (R + .30, H - .06), (R + .34, H + .02), (R + .30, H + .06), (0, H + .06)]; e0, e1 = 3.5 / (len(L) - 1), 1 - 9.0 / (len(L) - 1); k = lambda th, v: 1 - .06 * (1 - np.abs(np.sin(6 * th)) ** .8) * ss(e0, e0 + .02, v) * ss(e1, e1 - .02, v); X, J = lathe(np.array(L), n, mod=k); c = vat(u, sg * (HWB - .02), yb); g.add((X + c, J), 'pearl', tone(X + c, (.895, .034, 40), .025, .010, 9, .6, seed + 3))
        for y in (H - .65,): g.add(lathe([(R + .08, y - .05), (R + .17, y), (R + .08, y + .05)], n), 's1_gold', M=TRS(c))
    return yb
def bridge(b, rg):
    L = UB1 - UB0; sp = np.array([5.6, 7.3, 8.3, 8.3, 7.3, 5.6]); hp = np.array([.62, .72, 1.45, .72, .62]); k = (L - 2 * hp.sum() - .8) / sp.sum(); sp = sp * k; e = UB0 + .4; g = Geo(); PU, AR = [], []
    for i in range(6):
        AR.append((e + sp[i] / 2, sp[i] / 2)); e += sp[i]
        if i < 5: PU.append((e + hp[i], hp[i])); e += 2 * hp[i]
    print('  径間', np.round(sp, 1), '橋脚u', np.round([p[0] for p in PU], 1))
    edges = [UB0 - .5] + [p[0] for p in PU] + [UB1 + .5]
    for i, (u, r) in enumerate(AR):
        a, c = edges[i], edges[i + 1]; y0 = float(deck(u)[0]) - .82 - .75 - r; hu = max(u - a, c - u)
        for sg in (-1, 1): PI, C = shellface(u, r, hu, 0, y0, sg, n=9 if r > 3.2 else 7, seed=i); g.add(PI, 'pearl', C)
        PI, C = soffit(u, r, y0, 9 if r > 3.2 else 7); g.add(PI, 'pearl', C)
        for sg in (-1, 1): ph = np.linspace(0, np.pi, 90); g.add(sweep(vat(u - np.cos(ph) * (r + .0), sg * (HWB + .16), y0 + np.sin(ph) * (r + .0)), circle(.055, 8), up=(1, 0, 0) if False else (0, 0, 1)), 's1_gold')
        # 要の帆立（アーチの頂の大きな貝）
        for sg in (-1, 1): p = vat(u, sg * (HWB + .22), y0 + r - .12); R = frame(u)[1][0] * sg; g.join(valve(.8, CC['cream'][0], CC['rose'][1], 13, i), np.c_[np.stack([np.cross([0, 1., 0], R), [0, 1., 0], R], 1) * 1.05, p])
    LO_ = {}
    for i, (u, h) in enumerate(PU):
        yt = min(float(deck(AR[j][0])[0]) - .82 - .75 - AR[j][1] for j in (i, i + 1)); yy = [float(deck(AR[j][0])[0]) - .82 - .75 - AR[j][1] for j in (i, i + 1)]; LO_[i] = pier(g, u, max(yy) + .02, h, 40 + i)
    # 下段の控えアーチ：谷が 15m より深い径間だけ（規則）
    for i in (1, 2, 3, 4):
        u, r = AR[i]; gd = min(gy(u, x) for x in (-2, 0, 2)); yb = float(deck(u)[0]) - 15.2
        if gd < yb - 1.0 and 1 <= i <= 4 and gy(PU[i - 1][0], 0) < yb and (i > 4 or gy(PU[i][0], 0) < yb):
            rr = r - .10; x0 = 1.55; hu = r + .4; y1 = yb + rr + 1.15
            for sg in (-1, 1): PI, C = shellface(u, rr, hu, y1, yb, sg, n=9, x0=x0, seed=20 + i, deckline=False); g.add(PI, 'pearl', C)
            PI, C = soffit(u, rr, yb, 9, x0); g.add(PI, 'pearl', C); q = np.linspace(u - hu, u + hu, 12); g.add(sweep(vat(q, 0, y1), np.array([[-x0 - .22, -.10], [x0 + .22, -.10], [x0 + .28, .06], [x0 + .2, .16], [-x0 - .2, .16], [-x0 - .28, .06]])), 'pearl', (.90, .03, 60)); b.count('下段の控えアーチ')
    # 床版・軒・金の筋・高欄
    q = np.linspace(UB0 - .5, UB1 + .5, 120); bas = [(p[0], 2.35) for p in PU[2:3]]; op = PU[2][0]
    g.add(sweep(vat(q, 0, deck(q)), np.array([[-HWB - .02, -.90], [HWB + .02, -.90], [HWB + .02, -.03], [-HWB - .02, -.03]])), 'pearl', (.88, .03, 60)); cor = np.array([[-.05, -.92], [.12, -.90], [.16, -.80], [.10, -.74], [.24, -.62], [.34, -.44], [.36, -.32], [.30, -.27], [.34, -.20], [.34, -.04], [.30, .0], [-.38, .0], [-.38, -.3]])
    for sg in (-1, 1):
        pts = vat(q, sg * HWB, deck(q)); g.add(sweep(pts, cor * [sg, 1]), 'pearl', tone(np.repeat(pts, len(cor), 0), IV, .015, .006, 5, .8, 3) if False else IV); g.add(sweep(vat(q, sg * (HWB + .352), deck(q) - .12), circle(.03, 8)), 's1_gold')
    # 蛇腹の下の小さな帆立の持送り
    b.part('持送り', valve(.4, CC['cream'][0], CC['peach'][1], 9, 3).save('s1_modil', smooth=True)); mu = np.arange(UB0, UB1, .62); Mo = []
    for sg in (-1, 1):
        for u in mu:
            if abs(u - op) < 1.7: continue
            R = frame(u)[1][0] * sg; Mo.append(np.c_[np.stack([np.cross([0, -1., 0], R), [0, -1., 0], R], 1) * .42, vat(u, sg * (HWB + .10), deck(u)[0] - .56)])
    b.put('持送り', np.array(Mo)); lookout(b, g, op, PU[2][1]); X0 = HWB + .02
    # 高欄：親柱の間に巻き貝の手すり子
    bal = Geo().add(*lathe_g([(.075, 0), (.075, .03), (.05, .05), (.035, .10), (.062, .24), (.070, .32), (.045, .46), (.030, .56), (.045, .60), (.060, .635), (.060, .66)], 24, 44, flute=lambda th, k: 1 - .10 * np.abs(np.sin(3 * th + 8 * k)) ** .7 * ss(.2, .3, k) * ss(.85, .75, k), seed=2)); b.part('手すり子', bal.save('s1_balus', smooth=True)); b.part('橋の親柱', post(0, .8, 4).save('s1_bpost')); BM = []; node = [UB0 - .2] + [p[0] for p in PU[:2]] + [op - 2.75, op + 2.75] + [p[0] for p in PU[3:]] + [UB1 + .2]
    for sg in (-1, 1):
        for a, c in zip(node[:-1], node[1:]):
            if abs((a + c) / 2 - op) < .1: continue
            n = max(3, int((c - a - .4) / .30)); uu = np.linspace(a + .30, c - .30, n); BM.append(Ms(uu, sg * X0, .12, 0, 1., level=True)); q2 = np.linspace(a, c, 14); g.add(sweep(vat(q2, sg * X0, deck(q2)), np.array([[-.15, -.02], [.15, -.02], [.15, .09], [.11, .13], [-.11, .13], [-.15, .09]])), 'pearl', IV); g.add(sweep(vat(q2, sg * X0, deck(q2) + .80), np.array([[-.12, -.03], [-.07, -.04], [.07, -.04], [.12, -.03], [.145, .02], [.12, .075], [.05, .10], [-.05, .10], [-.12, .075], [-.145, .02]])), 'pearl', (.90, .035, 40)); b.count('高欄の区間')
        for u in node: p = vat(u, sg * X0, deck(u)[0] - .02); b.put('橋の親柱', TRS(p, 90 * sg, (1.45, 1.28, 1.45)), lch(1, .012, rg.uniform(0, 360)))
    b.put('手すり子', np.concatenate(BM)); b.count('手すり子', sum(map(len, BM)))
    # 橋燈：橋脚の上、手すりの外側の水切りの上に立つ
    b.part('橋燈', lamp(2, .55).save('s1_blamp'))
    for i in (0, 1, 3, 4):
        for sg in (-1, 1): u = PU[i][0]; p = vat(u, sg * (HWB + .62), deck(u)[0] - .30); g.add(lathe([(.10, -1.6), (.34, -1.0), (.52, -.45), (.60, -.15), (.62, .0), (.55, .03), (0, .03)], 48, mod=lambda th, k: 1 - .07 * np.abs(np.cos(7 * th)) ** .6 * ss(1., .75, k)), 'pearl', (.90, .034, 40), M=TRS(p)); b.put('橋燈', TRS(p, rg.uniform(0, 120), .86)); b.count('橋燈')
    # 真珠の花綱：柱頭から要の帆立へ、両側面に垂れる（規則：一径間に二つ、珠は五つごとに大きく）
    XY, RR, CO = [], [], []
    for i, (u, r) in enumerate(AR):
        yt = float(deck(u)[0]) - .82 - .20
        for sg in (-1, 1):
            for s0, s1_ in ((-1, 0), (0, 1)):
                a = vat(u + s0 * (r + (hp[min(max(i - 1, 0), 4)] if s0 < 0 else hp[min(i, 4)]) * .9), sg * (HWB + .52), yt); c = vat(u + s1_ * (r + hp[min(i, 4)] * .9), sg * (HWB + .52), yt); a[1] = c[1] = min(a[1], c[1]); q, rr = swag(a, c, .16 * r + .18, .036, .078); RR.append(np.where(np.arange(len(q)) % 6 == 0, .062, .036)); XY.append(q); CO.append(lch(np.full(len(q), .93), .035, np.where(np.arange(len(q)) % 6 == 0, [20., 205, 310][i % 3], 70)))
    X = np.concatenate(XY); b.obj(dict(file=spheres('s1_garland', X, np.concatenate(RR), C=np.concatenate(CO)), mat='pearl_s')); b.count('花綱の珠', len(X)); ledge(b, rg, AR)
    b.obj(g.save('s1_bridge', deg=40)); foot(b, rg, PU, LO_)
def lookout(b, g, u, half):
    """見晴らし台：中央の橋脚から貝の持送りで張り出す半円の台。右は貝の天蓋と望遠鏡、左は腰掛け"""
    yd = float(deck(u)[0]); Rb = 2.45; a = np.linspace(0, 2 * np.pi, 145)
    for sg in (-1, 1):
        c = vat(u, sg * (HWB - .1), yd); n = 144; prof = [(.10, -6.2), (.55, -5.6), (1.05, -4.4), (1.55, -3.0), (2.05, -1.7), (2.35, -.95), (2.45, -.80), (2.55, -.62), (2.68, -.44), (2.70, -.30), (2.64, -.26), (2.68, -.18), (2.68, -.04), (2.60, .0), (.02, .001)]; rb = lambda th, k: 1 + .085 * (np.abs(np.sin(9 * th)) ** .8 - .6) * ss(.02, .15, k) * ss(.80, .66, k); X, J = lathe(np.array(prof), n, sub=0, mod=rb); X2, J2 = lathe(spline(np.c_[np.array(prof[:7]), np.zeros(7)], 40)[:, :2], n, mod=lambda th, k: 1 + .085 * (np.abs(np.sin(9 * th)) ** .8 - .6) * ss(.0, .1, k)); g.add((X2 + c, J2), 'pearl', tone(X2 + c, (.890, .045, 25), .02, .01, 8, .9, 6)); X3, J3 = lathe(np.array(prof[6:]), n); g.add((X3 + c, J3), 'pearl', IV); g.add(lathe([(2.70, -.13), (2.735, -.11), (2.70, -.09)], n), 's1_gold', M=TRS(c))
        # 床：扇の敷石を輪に回す（円花と同じ規則）
        f0 = lambda th, k: 1; fl = Geo(); y = .012
        for ri, ro, m, col in ((.0, .55, 1, IV), (.58, 1.45, 12, RO), (1.48, 2.18, 24, AQ)):
            for i in range(m):
                t = np.linspace(i, i + 1, 10) * 2 * np.pi / m; gap = .015 / max(ri, .3); t = np.linspace(t[0] + gap, t[-1] - gap, 10) if m > 1 else np.linspace(0, 2 * np.pi, 49)[:-1]; o = np.stack([np.sin(t) * ro, np.cos(t) * ro], 1); poly = np.concatenate([o, np.stack([np.sin(t[::-1]) * ri, np.cos(t[::-1]) * ri], 1)]) if m > 1 else o; cc = (np.clip(col[0] + .02 * np.sin(i * 7.1), .5, .93), col[1], col[2] + 30 * np.sin(i * 3.3)); fl.add(extrude(poly, y + .02, .010), 'tile', cc, M=TRS(c + [0, -.022, 0]))
        b.obj(fl.save(f's1_lookfl{(sg + 1) // 2}', deg=35)); a0 = np.degrees(np.arctan2(*(frame(u)[1][0] * sg)[[0, 2]])); th = np.radians(a0 + np.linspace(-83, 83, 60)); arc = c + np.stack([np.sin(th) * 2.32, 0 * th, np.cos(th) * 2.32], 1); g.add(sweep(arc, np.array([[-.13, -.02], [.13, -.02], [.13, .09], [.10, .12], [-.10, .12], [-.13, .09]])), 'pearl', IV); g.add(sweep(arc + [0, .80, 0], np.array([[-.12, -.03], [-.07, -.04], [.07, -.04], [.12, -.03], [.145, .02], [.12, .075], [.05, .10], [-.05, .10], [-.12, .075], [-.145, .02]])), 'pearl', (.90, .035, 40)); BA = np.radians(a0 + np.linspace(-79, 79, 23)); b.put('手すり子', TRSn(c + np.stack([np.sin(BA) * 2.32, 0 * BA + .11, np.cos(BA) * 2.32], 1))) if b.has('手すり子') else b.log.setdefault('_late', []).append(c + np.stack([np.sin(BA) * 2.32, 0 * BA + .11, np.cos(BA) * 2.32], 1))
        if sg > 0:                                                                      # 天蓋：五本の細い柱と大きな帆立の屋根
            for aa in (-62, -31, 0, 31, 62): t = np.radians(a0 + aa); p = c + [np.sin(t) * 2.32, .84, np.cos(t) * 2.32]; g.add(lathe(np.array([(.13, 0), (.13, .06), (.09, .12), (.075, .2), (.062, 1.75), (.085, 1.80), (.09, 1.86), (.07, 1.9), (.13, 2.02), (.14, 2.08), (0, 2.08)]), 32), 'pearl', IV, M=TRS(p)); g.add(ellip((0, 2.16, 0), .10, 28, 18), 'pearl_s', (.93, .04, 20), M=TRS(p))
            q = np.stack([np.sin(np.radians(a0 + np.linspace(-66, 66, 40))) * 2.32, 0 * np.linspace(0, 1, 40) + 2.96, np.cos(np.radians(a0 + np.linspace(-66, 66, 40))) * 2.32], 1) + c; g.add(sweep(q, np.array([[-.11, -.06], [.11, -.06], [.15, .02], [.10, .08], [-.10, .08], [-.15, .02]])), 'pearl', (.90, .03, 60)); [(g.add(ellip(e_, .165, 40, 26), 'pearl_s', (.93, .035, 20)), g.add(lathe([(.10, .13), (.13, .16), (.05, .20), (.012, .30)], 24), 's1_gold', M=TRS(e_))) for e_ in (q[0], q[-1])]; D = frame(u)[1][0]; W = np.cross([0, 1., 0], D); P, I, w, v = fanshell(1.0, 17, .42, .05, 17 * 14, 60, 150); Q, J = thick(P, 17 * 14, 60, .03); C = np.concatenate([bands(P, v, (.905, .035, 40), (.83, .075, 15), 5, 3)] * 2); S = np.stack([W, D * np.cos(.30) + np.array([0, 1, 0]) * np.sin(.30) * -1, D * np.sin(.30) + np.array([0, 1, 0]) * np.cos(.30)], 1); g.add((Q @ (S * [2.75, 3.5, 2.6]).T + c + D * -.55 + [0, 3.02, 0], J), 'pearl', C); p = c - D * .42 + [0, 3.05, 0]
            for w_ in (-.95, .95): g.add(lathe(np.array([(.17, 0), (.17, .08), (.10, .16), (.085, .3), (.07, 2.75), (.10, 2.82), (.14, 2.95), (.12, 3.12), (0, 3.12)]), 32), 'pearl', IV, M=TRS(c - D * .30 + W * w_))
            scope(b, c + D * 1.15 + [0, .012, 0], D)
        else:
            D = -frame(u)[1][0]; W = np.cross([0, 1., 0], D); th = np.radians(np.degrees(np.arctan2(D[0], D[2])) + np.linspace(-50, 50, 30)); arc = c + np.stack([np.sin(th) * 1.75, 0 * th + .012, np.cos(th) * 1.75], 1); g.add(sweep(arc, np.array([[-.17, .36], [.17, .36], [.21, .40], [.19, .46], [-.19, .46], [-.21, .40]])), 'pearl', (.90, .04, 20))
            for t in th[::7]: g.add(lathe([(.13, 0), (.10, .05), (.06, .16), (.10, .30), (.15, .37), (0, .37)], 20), 'pearl', IV, M=TRS(c + [np.sin(t) * 1.75, .012, np.cos(t) * 1.75]))
def scope(b, p, D):
    """物語 1d：巻き貝の望遠鏡と、脇の小さな踏み台・置き忘れの真珠の首飾り"""
    g = Geo(); P, I, u, w = raup(9, 1.28, .34, 2.1, .50, 1.1, 420, 30); s = 1.15 / P[:, 1].max(); T = norm(np.array([145., -20, -330]) - p); R = np.stack([norm(np.cross(T, [0, 1, 0])), T, np.cross(norm(np.cross(T, [0, 1, 0])), T)], 1); o = p + [0, 1.25, 0] + T * .75; g.add((P * s @ (np.stack([R[:, 0], -T, -R[:, 2]], 1)).T + o, I), 'nacre', bands(P, w * 2 + u * .4, CC['cream'][0], CC['gold'][1], 1, 3, .7), aux=(.05, 0, .3, 0)); e = o - T * 1.15; g.add(tube(np.stack([e + T * .06, e - T * .10, e - T * .11, e - T * .16]), [.035, .035, .055, .05], 24), 's1_gold'); g.add(tube(np.stack([o + T * .02, o - T * .05]), [.135, .125], 36), 's1_gold')
    for a in (0, 120, 240): q = p + np.array([np.sin(np.radians(a)) * .42, 0, np.cos(np.radians(a)) * .42]); g.add(tube(np.stack([p + [0, 1.17, 0], (p + q) / 2 + [0, .62, 0], q]), [.022, .028, .020], 12), 's1_gold')
    g.add(ellip(p + [0, 1.19, 0], .06, 24, 16), 'pearl_s', (.93, .03, 20)); W = np.cross([0, 1., 0], D); st = p - T * [1, 0, 1] * .85; g.add(lathe([(.17, 0), (.12, .04), (.09, .14), (.16, .24), (.19, .27), (.18, .30), (0, .31)], 36), 'nacre', CC['rose'][0], M=TRS(st)); b.obj(g.save('s1_scope', deg=40)); a = np.linspace(0, 6.28, 34)[:-1]; b.obj(dict(file=spheres('s1_neck', st + np.stack([.12 * np.sin(a) + .02 * np.sin(3 * a), .318 + 0 * a, .10 * np.cos(a)], 1), .011 + .004 * (np.arange(33) == 16), C=lch(.94, .03, 20 + 0 * a)), mat='pearl_s')); b.count('物語1d 望遠鏡', 1)
def ledge(b, rg, AR):
    """下段の控えアーチの上：積もった砂と、根づいた海草・淡い珊瑚"""
    from shoulder import bouquet
    g = Geo()
    if not b.has('小株0B'): [b.part(f'小株{i}B', bouquet(.4, i).save(f's1_bq{i}B', smooth=True)) for i in range(4)]
    if not b.has('草むら0B'): [b.part(f'草むら{i}B', g_sprig(.4, ([(.80, .060, 165), (.83, .060, 130), (.78, .050, 205), (.82, .050, 340)][i],), 20 + i, 26).save(f's1_tf{i}B', smooth=True)) for i in range(4)]
    for i in (2, 3):
        u, r = AR[i]; y = float(deck(u)[0]) - 15.2 + (r - .10) + 1.15 + .16; U, X = np.meshgrid(np.linspace(u - r, u + r, 60), np.linspace(-1.66, 1.66, 24), indexing='ij'); q = np.stack([U, 0 * U, X], -1).reshape(-1, 3); h = (.10 + .30 * np.clip(fbm(q, .5, 3, 5 + i).reshape(U.shape) + .3, 0, 1) + .35 * np.exp(-((r - np.abs(U - u)) / .7) ** 2)) * np.sin(np.pi * np.clip((X + 1.70) / 3.4, 0, 1)) ** .5 - .03; P = vat(U, X, y + h).reshape(-1, 3); g.add((P, tri_grid(60, 24)[:, ::-1]), 'sand', tone(P, (.84, .040, 46), .02, .006, 5, 1.2, 3))
        n = 34; uu = u + rg.uniform(-1, 1, n) * (r - .3); xx = rg.choice([-1, 1], n) * rg.uniform(.9, 1.5, n); hh = np.array([h[np.argmin(np.abs(U[:, 0] - a)), np.argmin(np.abs(X[0] - c))] for a, c in zip(uu, xx)]); p = vat(uu, xx, y + hh - .03); k = rg.random(n) < .42
        for j in range(4): t = np.arange(n) % 4 == j; w = t & k; w.any() and b.put(f'小株{j}B', TRSn(p[w], rg.uniform(0, 360, w.sum()), rg.uniform(1.2, 2.4, w.sum()))); w = t & ~k; w.any() and b.put(f'草むら{j}B', TRSn(p[w], rg.uniform(0, 360, w.sum()), rg.uniform(.8, 1.6, w.sum())))
    b.obj(g.save('s1_ledge', smooth=True)); b.count('控えアーチの上の庭', 2)
def foot(b, rg, PU, LO_):
    """谷底：橋脚の根元に寄せた砂の吹きだまり、角の取れた落石、海草と貝。密度は橋脚からの近さで決める"""
    n = 0; g = Geo()
    for i in range(6): b.part(f'落石{i}', boulder(i).save(f's1_fall{i}', smooth=True))
    for i, (u, h) in enumerate(PU):
        near = lambda a, x: np.exp(-(np.maximum(np.abs(a) - h, 0) / 1.1) ** 2 - (np.maximum(np.abs(x) - HWB - .6, 0) / 1.2) ** 2)
        X = poisson([-4.6, -6.2], [4.6, 6.2], lambda a, x: .34 + .3 * (1 - near(a, x)), 900, 40 + i, keep=lambda a, x: .75 * near(a, x) * ss(-.15, .2, fbm(np.stack([a, 0 * a + i * 5, x], 1), .5, 2, 9))); X = X[(np.abs(X[:, 0]) > h + .35) | (np.abs(X[:, 1]) > HWB + .7)]; p = vat(u + X[:, 0], X[:, 1], 0.); ok = gnormal(p[:, 0], p[:, 2])[:, 1] > .70; X, p = X[ok], p[ok]; m = len(X); s = np.clip(rg.lognormal(-.95, .55, m), .16, 1.2); p[:, 1] = ground(p[:, 0], p[:, 2]) - .10 * s; t = rg.integers(0, 6, m); M = TRSn(p, rg.uniform(0, 360, m), s, norm(gnormal(p[:, 0], p[:, 2]) + rg.normal(0, .15, (m, 3))))
        for j in range(6):
            if (t == j).any(): b.put(f'落石{j}', M[t == j], lch(np.clip(rg.normal(.95, .03, (t == j).sum()), .85, 1.02), .015, 50))
        n += m; q = poisson([-6, -7.0], [6, 7.0], .5, 500, 60 + i, keep=lambda a, x: .9 * near(a / 1.3, x / 1.15) ** 1.5); q = q[(np.abs(q[:, 0]) > h + .5) | (np.abs(q[:, 1]) > HWB + .9)]; p = vat(u + q[:, 0], q[:, 1], 0.); ok = gnormal(p[:, 0], p[:, 2])[:, 1] > .60; q, p = q[ok], p[ok]; p[:, 1] = ground(p[:, 0], p[:, 2]); nm = rg.choice([x for x in ('草むら0B', '草むら1B', '草むら3B', '小株0B', '小株1B', '小株3B', '帆立_roseB') if b.has(x)] or ['落石0'], len(p))
        for x in np.unique(nm): w = nm == x; s = rg.uniform(.5, 1.0, w.sum()) * (2.2 if '小株' in x else 1.5 if '草' in x else .5); b.put(x, TRSn(p[w] - [0, .03, 0], rg.uniform(0, 360, w.sum()), s, gnormal(p[w, 0], p[w, 2])))
        for sg in (-1, 1):                                                                 # 橋脚の根の砂の裾
            a = np.linspace(0, 2 * np.pi, 49)[:-1]; v = np.linspace(0, 1, 10); A, V = np.meshgrid(a, v, indexing='ij'); c = vat(u, sg * HWB, 0.); r = (h * .9 + .7) * (1 - V) + (h + 2.0 + .7 * np.sin(A * 2 + i) + .4 * np.sin(5 * A)) * V; x, z = c[0] + r * np.sin(A), c[2] + r * np.cos(A); fl_ = ss(.80, .93, gnormal(x.ravel(), z.ravel())[:, 1]).reshape(x.shape); y = ground(x, z) + (.55 + .2 * np.sin(A * 3 + i)) * (1 - V) ** 1.8 * fl_ - .03 * V - 1.4 * (1 - fl_); P = np.stack([x, y, z], -1).reshape(-1, 3); g.add((P, tri_grid(48, 10, True)), 'sand', tone(P, (.84, .036, 48), .02, .006, 5, .9, 3))
    b.obj(g.save('s1_piersand', smooth=True)); b.count('谷底の落石', n)
def boulder(i):
    """角の取れた石灰の転石。上に貝の付着"""
    rg = np.random.default_rng(800 + i); P, I = ellip((0, 0, 0), .5, 72, 44); r = rg.uniform(.7, 1.0, 3) * [1, .68, .9]; f = np.abs(P @ rot(rg.normal(0, 1, 3), 50)); k = 1 / np.maximum(f.max(1) * 2, 1e-3); P = P * (1 + .55 * (np.minimum(k, 1.45) - 1.2))[:, None] * r; P = P * (1 + .16 * fbm(P + i * 7, 2.2, 4, i) + .03 * fbm(P + i, 11, 3, i + 4))[:, None]; P[:, 1] -= P[:, 1].min() + .08; N = normals(P, I); C = tone(P, (.80, .034, 55), .03, .012, 12, 2.5, i) * (1 - .18 * ss(.2, -.6, N[:, 1:2])); g = Geo().add((P, I), 'rock', C)
    for q in on_mesh(P, I, 7, i, w=np.maximum(N[:, 1], 0) + .02)[0]: d = norm(q - [0, .2, 0]); a = norm(np.cross(d, [0, 0, 1.])); g.join(g_limpet(.3, CC[['gold', 'rose', 'cream'][i % 3]]), np.c_[np.stack([a, d, np.cross(a, d)], 1) * rg.uniform(.05, .09), q - d * .004])
    return g
def go(b):
    rg = np.random.default_rng(303)
    if 's1_gold' not in b.mats: gmat(b)
    bridge(b, rg)
    for q in b.log.pop('_late', []): b.put('手すり子', TRSn(q))
    from stairs import stairs
    stairs(b, rg)
    from gate import go as gate
    gate(b)

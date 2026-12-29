"""遊べる白い中庭。
座標：+x 右、+y 上、+z 手前。中庭は x=±5, z=±5（柱間 2.5m × 4 間）。
  奥（z=-5）  ：背の高い列柱。4 間が開いていて、午後の日が斜めに入る
  左（x=-5）  ：背の高いアーチ窓の壁。4 つの窓に腰かけられる窓台
  右・手前    ：元の作品と同じ、柱廊つきのアーチ（低い一階建て）
奥と左の 8 つの開口が「絹を掛ける所」。日はどの開口を通っても床へ落ち、上を越える日は右と手前の壁の上だけを照らす。"""
from parts import *
SC = 1.7; YS2 = 5.45; RA2 = .98; YE2 = 6.98; YT2 = 7.80; TS = .33   # 背の高い側：円柱の倍率、アーチの起こり、半径、軒、上端、壁の半分の厚み
SILL = .50
AX6 = np.array([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], float)
YTOP = 5.28
STONE_T = lch(.86, .018, 70)     # 外の露台の石
def side(nm): return {'back': local([-H, 0, -H], [1, 0, 0], [0, 0, 1]), 'left': local([-H, 0, H], [0, 0, -1], [1, 0, 0]), 'front': local([H, 0, H], [-1, 0, 0], [0, 0, -1]), 'right': local([H, 0, -H], [0, 0, 1], [-1, 0, 0])}[nm]
SLOTS = []   # 絹を掛ける所：中心、進む向き、中庭向きの法線、下端
for i in range(N): o, d, n = side('left'); SLOTS.append(dict(id=i, kind='window', c=o + d * (N - 1 - i + .5) * BAY * 1., d=d, n=n, y0=SILL))
for i in range(N): o, d, n = side('back'); SLOTS.append(dict(id=4 + i, kind='column', c=o + d * (i + .5) * BAY, d=d, n=n, y0=0.))
# 左は手前から奥へ 0..3、奥は左から右へ 4..7 と、日の当たる順にぐるりと並ぶ
SLOTS[:4] = [dict(SLOTS[k], c=side('left')[0] + side('left')[1] * (k + .5) * BAY) for k in range(4)]
ent = lambda ye, k: Prof(0, ye).line(.02, ye).line(.02, ye + .10 * k).line(.032, ye + .10 * k).line(.032, ye + .19 * k).cyma(.03, .035 * k).line(.062, ye + .235 * k).line(.062, ye + .245 * k).line(.018, ye + .245 * k).line(.018, ye + .44 * k).line(.03, ye + .44 * k).arc(.035, .035 * k, .25)
cor = lambda ye, k: Prof(.065, ye + .475 * k).line(.065, ye + .53 * k).line(.10, ye + .53 * k).line(.10, ye + .545 * k).line(.20 * k, ye + .545 * k).line(.20 * k, ye + .60 * k).line(.21 * k, ye + .60 * k).cyma(.055, .06 * k).line(.265 * k, ye + .68 * k).line(0, ye + .70 * k)
def scaled(gs, c, k):
    for g in gs: g.P = np.asarray(c, float) + (g.P - np.asarray(c, float)) * k
    out = [Grid(g.P, N=g.N, dens=g.dens, col=g.col) for g in gs]
    for a, b in zip(out, gs): a.flip = b.flip
    return out
def medal(c, d, n, r=.215):
    k = r / .215; pr = Prof(r, 0).line(r, .02).arc(-.045 * k, 0, -.5, 9).line(.165 * k, .02).line(.165 * k, .004); p, nn = pr.build(); t = np.linspace(0, 2 * np.pi, 33); D = np.cos(t)[:, None] * d + np.sin(t)[:, None] * UP; P = c + D[:, None] * p[None, :, :1] + n * p[None, :, 1:]
    ring = Grid(P, N=norm(D[:, None] * nn[None, :, :1] + n * nn[None, :, 1:]), toward=n); rr = np.linspace(.0001, .166 * k, 3); return ring, Grid(c + D[:, None] * rr[None, :, None] + n * .005, N=n, toward=n)
def rail_run(a, b, n, y, bals, posts, out, dens=1.):
    """欄干：a から b へ。子柱・親柱・笠木"""
    a, b, n = [np.asarray(x, float) for x in (a, b, n)]; L = np.linalg.norm(b - a); d = (b - a) / L; nb = max(1, int(round(L / BAY)))
    low = Prof(.13, y).line(.13, y + .10).arc(-.015, .02, .3, 4).line(-.115, y + .12).line(-.13, y + .10).line(-.13, y); hr = Prof(-.13, y + .70).line(-.10, y + .68).line(.10, y + .68).line(.10, y + .70).arc(.03, .03, .2, 4).line(.13, y + .78).line(.10, y + .80).line(-.10, y + .80).line(-.13, y + .78).line(-.13, y + .70)
    for pr in (low, hr): out.append(sweep(pr, np.stack([a, b]), n, UP, dens=dens))
    for i in range(nb + 1): c = a + d * L * i / nb; posts.extend(box(c + UP * (y + .42), np.abs(d * .14 + n * .14 + UP * .42), skip='-y', dens=dens))
    k = int(L / .235)
    for j in range(k):
        x = (j + .5) * L / k
        if min(abs(x - L * i / nb) for i in range(nb + 1)) > .19: bals.append(xf(t=a + d * x + UP * (y + .125)))
def floor_color(x, z):
    """床：0.625m の大理石板を二色に。縁取りの帯に淡い薔薇色、噴水のまわりの円環に青緑の象嵌。表示側と同じ式"""
    x, z = np.asarray(x, float), np.asarray(z, float); a, b, r, g = lch(.925, .005, 230), lch(.855, .014, 65), lch(.74, .062, 22), lch(.72, .040, 195); t = (np.floor(x / .625) + np.floor(z / .625)) % 2; c = a + (b - a) * t[..., None] * .55; e = 4.56 - np.maximum(abs(x), abs(z)); band = (e > 0) & (e < .24); c = np.where(band[..., None], r * .45 + a * .55, c)
    d = np.hypot(x - FC[0], z - FC[2]); c = np.where(((d > 1.30) & (d < 1.44))[..., None], g, c); c = np.where(((d > 1.44) & (d < 1.60))[..., None], a, c); return np.where(((d > 1.60) & (d < 1.655))[..., None], r, c)
FC = np.array([1.875, 0, 1.25])   # 噴水の中心
def build(S):
    wall, sof, arv, med, cols, entb, up, vault, inner, door, lfloor, gl = [[] for _ in range(12)]; caps, bigcaps, bals, dent, posts, roof, twall, tsof = [[] for _ in range(8)]
    # ================= 背の高い側（奥・左）=================
    for nm in ('back', 'left'):
        o, d, n = side(nm); L = N * BAY; win = nm == 'left'
        for i in range(N):
            x0 = (i + .5) * BAY
            for s in (1, -1):
                q = o + n * TS * s; twall.append(archface(q, d, n * s, x0, BAY / 2, RA2 + .19 if not win else RA2 + .19, YS2, YE2)); a = archivolt(q, d, n * s, x0, RA2, YS2, w=.19); arv.append(a)
                if win:
                    for (xa, xb) in ((-BAY / 2, -RA2), (RA2, BAY / 2)): twall.append(rect(q + d * (x0 + xa), d * (xb - xa), UP * YS2, n * s, nv=5))
                    twall.append(rect(q + d * (x0 - RA2), d * 2 * RA2, UP * (SILL - .06), n * s))
            tsof.append(soffit(o, d, n, x0, RA2, YS2, TS))
            if win:   # 窓：両脇の見込みと、腰かけられる窓台
                for sg in (-1, 1): tsof.append(rect(o + d * (x0 + sg * RA2) - n * TS + UP * SILL, n * 2 * TS, UP * (YS2 - SILL), -d * sg, nv=5))
                si = Prof(TS, SILL - .14).line(TS + .03, SILL - .14).arc(.03, .05, -.3).line(TS + .09, SILL - .08).line(TS + .09, SILL - .015).arc(-.012, .015, .3, 4).line(-TS - .06, SILL).line(-TS - .06, SILL - .08).line(-TS, SILL - .08); pa, pb = o + d * (x0 - RA2 - .10), o + d * (x0 + RA2 + .10); p, nn = si.build()
                posts.append(Grid(np.stack([pa, pb])[:, None] + n * p[None, :, :1] + UP * p[None, :, 1:], N=np.repeat((n * nn[:, :1] + UP * nn[:, 1:])[None], 2, 0), dens=1.1))
                for e, sg in ((pa, -1), (pb, 1)): posts.append(Grid(np.stack([np.stack([e + n * a + UP * b for b in (SILL - .10, SILL)]) for a in (TS - .02, TS + .075)]), N=d * sg, toward=d * sg))
                S.mark('窓', f'窓{i}', o + d * x0 + UP * (SILL + YS2 + RA2) / 2, [2 * RA2, YS2 + RA2 - SILL, 2 * TS], slot=i)
            else: S.mark('柱間', f'柱間{i}', o + d * x0 + UP * (YS2 + RA2) / 2, [2 * RA2, YS2 + RA2, 2 * TS], slot=4 + i)
            S.mark('大アーチ', f'{nm}アーチ{i}', o + d * x0 + UP * (YS2 + RA2 / 2), [2 * RA2, RA2, 2 * TS])
        for i in range(1, N):
            c = o + d * i * BAY
            if not win:
                cols += scaled(column_grids(c), c, SC); bigcaps.append(xf(t=c + UP * 2.645 * SC, s=SC)); S.mark('大円柱', f'大円柱{i}', c + UP * 2.6, [.92, 5.36, .92])
                ip = Prof(0, 5.352).line(.27, 5.352).line(.27, 5.40).arc(.02, .022, -.3, 5).line(.29, 5.45).line(0, 5.45); p, nn = ip.build(); dz = TS - .27 + .02
                for k in range(4):
                    R = rot([0, 1, 0], 90 * k); m = R @ [0, 0, 1.]; e = R @ [1., 0, 0]; zz = dz if abs(m @ n) > .5 else 0; ww = 0 if zz else dz
                    P = c + (np.array([-1., 1.])[:, None, None]) * e * (p[None, :, :1] + ww * (p[None, :, :1] > .01)) + m * (p[None, :, :1] + zz * (p[None, :, :1] > .01)) + UP * p[None, :, 1:]; cols.append(Grid(P, N=np.repeat((m * nn[:, :1] + UP * nn[:, 1:])[None], 2, 0), toward=m))
            else:   # 窓のあいだの付け柱
                pb = Prof(.055, 0).line(.055, .30).arc(-.02, .05, .3, 5).line(.030, .36).line(.030, 5.02).line(.045, 5.02).line(.045, 5.06).line(.030, 5.06).line(.030, 5.20).cyma(.05, .10).line(.09, 5.32).line(.09, 5.41).line(.075, 5.45).line(0, 5.45); p, nn = pb.build(); w = .17; ex = p[:, :1] - .030
                for s in (1, -1):
                    F = lambda sg: c + n * s * TS + UP * p[:, 1:] + d * sg * (w + ex); cols.append(Grid(np.stack([F(-1) + n * s * p[:, :1], F(1) + n * s * p[:, :1]]), N=np.repeat((n * s * nn[:, :1] + UP * nn[:, 1:])[None], 2, 0), toward=n * s))
                    for sg in (-1, 1): cols.append(Grid(np.stack([F(sg), F(sg) + n * s * p[:, :1]]), N=np.repeat((d * sg * nn[:, :1] + UP * nn[:, 1:])[None], 2, 0), toward=d * sg))
                S.mark('付け柱', f'付け柱{i}', c + n * TS + UP * 2.7, [.4, 5.45, .1])
            for s in (1, -1): a, b = medal(c + UP * 6.42 + n * s * TS, d, n * s, .24); arv.append(a); med.append(b)
            S.mark('丸い飾り板', f'{nm}飾り板{i}', c + UP * 6.42 + n * TS, [.48, .48, .04])
        # 軒と欄干
        for s in (1, -1):
            a0 = o + n * TS * s + d * (TS if s > 0 else -TS); a1 = o + n * TS * s + d * (L + (-TS if s > 0 else TS)); a1 = o + n * TS * s + d * (L + .34) if not (nm == 'back' and 0) else a1
            if nm == 'back': xa, xb, ma, mb = (TS, L + .34, 1, 0) if s > 0 else (-TS, L + .34, -1, 0)
            else: xa, xb, ma, mb = (-.34, L - TS, 0, 1) if s > 0 else (-.34, L + TS, 0, -1)
            q = o + n * TS * s
            for pr in (ent(YE2, 1.17), cor(YE2, 1.17)): entb.append(sweep(pr, np.stack([q + d * xa, q + d * xb]), n * s, UP, ma=ma or None, mb=mb or None))
        entb.append(rect(o - n * (TS + .3) + d * -.34 + UP * YT2, d * (L + .68), n * (2 * TS + .6), UP, dens=.4))
        k = int(L / .15); xs = (np.arange(k) + .5) * L / k; xs = xs[(xs > .42) & (xs < L - .42)]
        for x in xs: dent.append(xf(np.stack([d, UP, n], 1), o + d * x + n * (TS + .115) + UP * (YE2 + .588), 1.17))
        rail_run(o + d * 0 + UP * 0, o + d * L, n, YT2 + .0, bals, posts, up, .7)
        S.mark('軒', f'{nm}軒', o + d * L / 2 + UP * 7.4, [L if nm == 'back' else .9, .82, .9 if nm == 'back' else L]); S.mark('欄干', f'{nm}欄干', o + d * L / 2 + UP * 8.2, [L, .8, .28])
    # 端の妻壁
    for (c, m, e) in (([H + .34, 0, -H], [1, 0, 0], [0, 0, 1]), ([-H, 0, H + .34], [0, 0, 1], [1, 0, 0])): m, e = np.array(m, float), np.array(e, float); twall.append(rect(np.array(c) - e * TS, e * 2 * TS, UP * YE2, m, nv=5, dens=.6)); entb.append(rect(np.array(c) - e * (TS + .2) + UP * YE2, e * (2 * TS + .4), UP * (YT2 - YE2), m, dens=.5))
    for (sx, sz) in ((-1, -1), (1, -1), (-1, 1)): cols += scaled(pier_grids([sx * H, 0, sz * H], h=.185), [sx * H, 0, sz * H], 1.0) if 0 else tall_pier([sx * H, 0, sz * H]); S.mark('隅柱', f'大隅柱{sx}{sz}', [sx * H, 2.7, sz * H], [.68, 5.45, .68])
    # ================= 低い柱廊（右・手前）=================
    for nm in ('right', 'front'):
        o, d, n = side(nm); L = N * BAY
        for i in range(N):
            x0 = (i + .5) * BAY
            for s in (1, -1): wall.append(archface(o + n * T * s, d, n * s, x0, BAY / 2, RA + .17, YS, YE)); arv.append(archivolt(o + n * T * s, d, n * s, x0, RA, YS))
            sof.append(soffit(o, d, n, x0, RA, YS, T)); S.mark('アーチ', f'{nm}アーチ{i}', o + d * x0 + UP * (YS + RA / 2), [2 * RA, RA, 2 * T])
        for i in range(1, N):
            cc = o + d * i * BAY; caps.append(xf(t=cc + UP * 2.645)); cols += column_grids(cc); S.mark('円柱', f'{nm}円柱{i}', cc + UP * 1.6, [.54, 3.15, .54]); imp = Prof(0, 3.144).line(1, 3.144).line(1, 3.206).arc(.022, .020, -.3, 5).line(1.022, 3.244).line(0, 3.244); ip, inn = imp.build(); cs = np.array([[-1, -1], [1, -1], [1, 1], [-1, 1]]); hd, h0, h1 = .312, -.405, .285
            for k_ in range(4): A_, B_ = cs[k_], cs[(k_ + 1) % 4]; pt = lambda c_, q_: cc + d * (c_[0] * (hd * np.minimum(q_, 1) + np.maximum(q_ - 1, 0)))[:, None] + n * (((h1 + h0) / 2) + c_[1] * ((h1 - h0) / 2 * np.minimum(q_, 1) + np.maximum(q_ - 1, 0)))[:, None]; m_ = (A_ + B_) / 2; nn_ = d * m_[0] + n * m_[1]; cols.append(Grid(np.stack([pt(A_, ip[:, 0]) + UP * ip[:, 1:], pt(B_, ip[:, 0]) + UP * ip[:, 1:]]), N=np.repeat((nn_ * inn[:, :1] + UP * inn[:, 1:])[None], 2, 0), toward=nn_))
            a, b = medal(cc + UP * 4.17 + n * T, d, n); arv.append(a); med.append(b); S.mark('丸い飾り板', f'{nm}飾り板{i}', cc + UP * 4.17 + n * T, [.43, .43, .04])
        # 軒・屋上・欄干
        xa, xb = (TS, L - T) if nm == 'right' else (T, L - TS)
        for pr in (ent(YE, 1.), cor(YE, 1.)): entb.append(sweep(pr, np.stack([o + n * T + d * xa, o + n * T + d * xb]), n, UP, ma=None if nm == 'right' else 1, mb=1 if nm == 'right' else None))
        k = int(L / .13); xs = (np.arange(k) + .5) * L / k; xs = xs[(xs > .40) & (xs < L - .40)]
        for x in xs: dent.append(xf(np.stack([d, UP, n], 1), o + d * x + n * (T + .10) + UP * (YE + .503)))
        rail_run(o + d * (.36 if nm == 'right' else 0) + n * .06, o + d * (L if nm == 'right' else L - .36) + n * .06, n, YTOP, bals, posts, up, .7); S.mark('軒', f'{nm}軒', o + d * L / 2 + UP * 4.95, [.5, .7, L]); S.mark('欄干', f'{nm}欄干', o + d * L / 2 + UP * 5.7, [.28, .8, L])
        # 柱廊：天井・帯アーチ・内壁・扉
        dp = LOG - T
        for i in range(N): x0 = (i + .5) * BAY; hw = BAY / 2; u = np.linspace(-1, 1, 17); Uu, Vv = np.meshgrid(u, u, indexing='ij'); y = np.maximum(np.sqrt(np.clip(1 - Uu ** 2, 0, 1)), np.sqrt(np.clip(1 - Vv ** 2, 0, 1))) * 1.0 + YS + .06; c = o + d * x0 - n * (T + dp / 2); vault.append(Grid(c + Uu[..., None] * d * hw + Vv[..., None] * n * (dp / 2) + y[..., None] * UP, toward=-UP, dens=.8))
        for i in range(N + 1):
            a = np.linspace(0, np.pi, 21); C = o + d * i * BAY - n * (T + dp / 2); hw = .11; D = np.cos(a)[:, None] * n * (dp / 2) + np.sin(a)[:, None] * UP * 1.0; Nn = -norm(np.cos(a)[:, None] * n / (dp / 2) + np.sin(a)[:, None] * UP); C = C + UP * (YS + .06) + D; inp = Nn * .09; sof.append(Grid(np.stack([C + inp - d * hw, C + inp + d * hw], 1), N=np.repeat(Nn[:, None], 2, 1)))
            for s in (-1, 1): sof.append(Grid(np.stack([C + d * hw * s, C + inp + d * hw * s], 1), N=d * s, toward=d * s))
        q = o - n * LOG
        for i in range(0 if nm == 'right' else -1, N + 1 if nm == 'right' else N):
            xa, xb = (i * BAY, (i + 1) * BAY) if 0 <= i < N else ((-LOG, 0) if i < 0 else (L, L + LOG)); xa -= .14 * (nm == 'right' and i == 0); xb += .14 * (nm == 'front' and i == N - 1)
            if i == 1:
                x0 = (i + .5) * BAY; w, hh = .62, 2.45
                for (a, b, ya, yb) in ((xa, x0 - w, 0, 4.3), (x0 + w, xb, 0, 4.3), (x0 - w, x0 + w, hh, 4.3)): inner.append(rect(q + d * a + UP * ya, d * (b - a), UP * (yb - ya), n))
                m, g, _ = window(q, d, n, x0, 0, w, hh, dep=.16); inner += m[:3] + m[4:]; door += g; lfloor.append(Grid(np.stack([np.stack([q + d * (x0 + s * w) + n * t for t in (-.17, .0)]) for s in (-1, 1)]).astype(float), N=UP, toward=UP)); S.mark('扉', f'{nm}扉', q + d * x0 + UP * 1.2, [1.24, 2.45, .16])
                for sx in (-1, 1):
                    for (ya, yb) in ((.18, .82), (1.0, 2.25)):
                        a, b = sorted((sx * .07, sx * .54)); pp = [(a, ya), (b, ya), (b, yb), (a, yb)]; pr = Prof(0, 0).line(0, .02).line(.02, .02).arc(.03, -.018, .3, 4); p, nn = pr.build(); nn = -nn
                        for kk in range(4): A, B = np.array(pp[kk]), np.array(pp[(kk + 1) % 4]); t = (B - A) / np.linalg.norm(B - A); inn = np.array([-t[1], t[0]]); f = lambda q2: q + d * (x0 + q2[..., :1]) + UP * q2[..., 1:] - n * .16; P0 = A + p[:, :1] * (inn + t); P1 = B + p[:, :1] * (inn - t); w3 = lambda k2: d * k2[0] + UP * k2[1]; door.append(Grid(np.stack([f(P0) + n * p[:, 1:], f(P1) + n * p[:, 1:]]), N=np.repeat((w3(inn) * nn[:, :1] + n * nn[:, 1:])[None], 2, 0)))
            else: inner.append(rect(q + d * xa, d * (xb - xa), UP * 4.3, n))
        for a, b in ((-LOG, 1.5 * BAY - .77), (1.5 * BAY + .77, L + LOG)): inner.append(sweep(Prof(.045, 0).line(.045, .24).arc(-.02, .03, .25, 4).line(.0, .29), np.stack([q + d * a, q + d * b]), n, UP))
        inner.append(sweep(Prof(0, YS - .02).line(.03, YS - .02).arc(.02, .03, -.3, 4).line(.06, YS + .02).line(.06, YS + .055).line(0, YS + .06), np.stack([q - d * LOG, q + d * (L + LOG)]), n, UP))
        S.mark('柱廊', f'{nm}柱廊', o + d * L / 2 - n * LOG / 2 + UP * 2.1, [LOG, 4.3, L])
        x, e = (-.06, d) if nm == 'right' else (L + .06, -d); inner.append(rect(q + d * x, n * LOG, UP * 4.6, e, dens=.8))   # 柱廊の突き当たり。その先は翼屋が受ける
        roof.append(rect(o - n * (LOG + .25) + d * (0 if nm == 'right' else -LOG) + UP * YTOP, d * (L + LOG), n * (LOG + .25 + T), UP, dens=.25))
    # 柱廊の端を受ける翼屋：礎・隅の付け柱・窓・軒・屋上の胸壁まで備えた、中身の詰まった一棟（右の奥、左の手前）
    for k_, sw in enumerate((False, True)):
        M = (lambda v: np.array([v[2], v[1], v[0]], float)) if sw else (lambda v: np.array(v, float)); xa, xb, za, zb = H, H + LOG + .42, -H - TS, -H - LOG - .42; nx_, nz_ = M([-1, 0, 0]), M([0, 0, -1])
        for (a, b, m, g0, g1) in (([xa, 0, za], [xa, 0, zb], nx_, None, -1), ([xa, 0, zb], [xb, 0, zb], nz_, -1, None)):
            dk = .75 if g0 is None else .22; a, b = M(a), M(b); D = norm(b - a); Lw = np.linalg.norm(b - a); st = np.stack([a, b])
            for pr in (Prof(.07, 0).line(.07, .34).arc(-.03, .05, .3, 5).line(.03, .42).line(0, .42), Prof(0, YS - .10).line(.03, YS - .10).arc(.02, .03, -.3, 4).line(.055, YS - .03).line(.055, YS + .03).line(0, YS + .05), ent(YE, 1.), cor(YE, 1.), Prof(.02, YTOP + .60).line(.06, YTOP + .60).arc(.03, .03, .2, 4).line(.09, YTOP + .72).line(-.30, YTOP + .72)): inner.append(sweep(pr, st, m, UP, ma=g0, mb=g1, dens=dk))
            inner.append(rect(a + UP * YE, D * Lw, UP * (YTOP + .62 - YE), m, dens=.8 * dk))
            for x_ in (.17, Lw - .17):   # 隅の付け柱
                inner.append(rect(a + D * (x_ - .17) + m * .045, D * .34, UP * YE, m, nv=4, dens=dk)); [inner.append(rect(a + D * (x_ + sg * .17), m * .045, UP * YE, D * sg, nv=4, dens=dk)) for sg in (-1, 1)]
            c_ = Lw / 2; w, hh, y0 = .40, 1.62, .98
            for (p_, q_, ya, yb) in ((.34, c_ - w, 0, YE), (c_ + w, Lw - .34, 0, YE), (c_ - w, c_ + w, 0, y0), (c_ - w, c_ + w, y0 + hh, YE)): inner.append(rect(a + D * p_ + UP * ya, D * (q_ - p_), UP * (yb - ya), m, nv=3, dens=dk))
            mm, gg, bb = window(a, D, m, c_, y0, w, hh, dep=.14); inner += mm + bb; gl += gg
        u_, v_ = M([xa, YTOP + .30, za]), M([xb, YTOP + .30, zb]); roof.append(rect(np.minimum(u_, v_) * [1, 0, 1] + UP * (YTOP + .30), [abs(v_[0] - u_[0]), 0, 0], [0, 0, abs(v_[2] - u_[2])], UP, dens=.25)); S.mark('翼屋', f'翼屋{k_}', (u_ + v_) / 2 * [1, 0, 1] + UP * 3., [abs(v_[0] - u_[0]), 6., abs(v_[2] - u_[2])])
    e = LOG - T
    for c in ([H + T + e / 2, 0, H + T + e / 2],): c = np.array(c); u = np.linspace(-1, 1, 17); Uu, Vv = np.meshgrid(u, u, indexing='ij'); y = np.maximum(np.sqrt(np.clip(1 - Uu ** 2, 0, 1)), np.sqrt(np.clip(1 - Vv ** 2, 0, 1))) + YS + .06; vault.append(Grid(c + np.stack([Uu * e / 2, y, Vv * e / 2], -1), toward=-UP, dens=.8))
    cols += pier_grids([H, 0, H]); S.mark('隅柱', '小隅柱', [H, 1.6, H], [.58, 3.15, .58])
    for nm in ('right', 'front'):
        o, d, n = side(nm)
        for x in ((N * BAY, N * BAY + T) if nm == 'right' else (-LOG, -T)): vault.append(rect(o + d * x - n * LOG + UP * 4.23, d * (T if x > -LOG else LOG - T), n * (LOG - T), -UP, dens=.4))
    # ================= 床 =================
    nx = 101; X, Z = np.meshgrid(np.linspace(-H - TS, H + T, nx), np.linspace(-H - TS, H + T, nx), indexing='ij'); S.lm('floor', [Grid(np.stack([X, 0 * X, Z], -1), N=UP, toward=UP, col=floor_color(X, Z), st=np.stack([X, Z], -1), dens=1.35)], FLOORA, 'floor', h=.13); S.mark('床', '中庭の床', [0, 0, 0], [2 * H, 0, 2 * H])
    lf = list(lfloor)
    for (x0, x1, z0, z1) in ((-H - .34, H + LOG, H + T, H + LOG), (H + T, H + LOG, -H - LOG, H + T)): a, b = np.meshgrid([x0, x1], [z0, z1], indexing='ij'); lf.append(Grid(np.stack([a, 0 * a, b], -1).astype(float), N=UP, toward=UP, st=np.stack([a, b], -1).astype(float)))
    S.lm('lfloor', lf, FLOORA * .97, 'floor', h=.20, dens=.8)
    # ================= 外の露台：低い段と欄干。その先は庭の遠景 =================
    X0, X1 = H + TS, 9.6; tf = []
    for (x0, x1, z0, z1) in ((-X1, H + LOG + 2.2, -X1, -X0), (-X1, -X0, -X0, H + LOG + 2.2)): a, b = np.meshgrid(np.linspace(x0, x1, 9), np.linspace(z0, z1, 9), indexing='ij'); tf.append(Grid(np.stack([a, 0 * a - .02, b], -1), N=UP, toward=UP, st=np.stack([a, b], -1), dens=.32))
    S.lm('terrace', tf, STONE_T, 'floor', h=.4, dens=.8); S.mark('露台', '外の露台', [-X1 / 2, 0, -X1 / 2], [15, 0, 15])
    rail_run([-X1 + .2, -.02, -X1 + .2], [H + LOG + 2.2, -.02, -X1 + .2], [0, 0, 1], -.02, bals, posts, up, .5); rail_run([-X1 + .2, -.02, H + LOG + 2.2], [-X1 + .2, -.02, -X1 + .2], [1, 0, 0], -.02, bals, posts, up, .5); S.mark('欄干', '露台の欄干', [-X1, .4, -X1], [15, .8, 15])
    S.lm('wall', wall, MARBLE, 'marble', h=.16); S.lm('twall', twall, MARBLE, 'marble', h=.18, dens=.92); S.lm('soffit', sof, MARBLE, 'marble', h=.14, dens=.8); S.lm('tsoffit', tsof, MARBLE, 'marble', h=.14, dens=.95); S.lm('molding', arv, MARBLE, 'marble', h=.10, dens=.85); S.lm('medallion', med, PORPH, 'porph', h=.12, dens=.7); S.lm('column', cols, MARBLE, 'marble', h=.09, dens=.95); S.lm('entablature', entb, MARBLE, 'marble', h=.16, dens=.75); S.lm('upper', up + posts, MARBLE, 'marble', h=.24, dens=.62); S.lm('vault', vault, MARBLE, 'plaster', h=.20, dens=.62); S.lm('inner', inner, MARBLE, 'plaster', h=.20, dens=.66); S.lm('pane', gl, lch(.46, .045, 238), 'porph', h=.2, dens=.7); S.lm('door', door, WOOD, 'wood', h=.2, dens=.8); S.lm('roof', roof, lch(.88, .012, 75), 'marble', h=.4, dens=.6)
    S.mesh('capital', capital(), MARBLE, 'stone', h=.09, inst=np.array(caps)); S.mesh('bigcapital', capital(), MARBLE, 'stone', h=.14, inst=np.array(bigcaps)); bal = np.array(bals); S.mesh('baluster', baluster(), MARBLE, 'stone', h=.14, inst=bal, cast=4, cube=S.points('baluster', ((bal[:, :3, 3] + [0, .30, 0])[:, None] + AX6[None] * .055).reshape(-1, 3), np.tile(AX6, (len(bal), 1)))); V, Nn, I, _ = merge(box([0, 0, 0], [.038, .025, .05], skip='+y')); S.mesh('dentil', (V, Nn, I), MARBLE, 'stone', h=.12, inst=np.array(dent))
    for i, c in enumerate(caps + bigcaps): S.mark('柱頭', f'柱頭{i}', c[:3, 3], [.6, .5, .6])
    S.mark('子柱', '欄干の子柱', [0, 0, 0], [0, 0, 0], count=len(bals)); S.mark('歯飾り', '軒の歯飾り', [0, 0, 0], [0, 0, 0], count=len(dent))
def tall_pier(c):
    """背の高い隅柱：角柱の胴に、礎盤と柱頭の刳形"""
    g = []; h = .245; pr = [Prof(h + .075, 0).line(h + .075, .27).line(h + .06, .28).arc(0, .11, .5, 7).line(h + .03, .40).line(h + .03, .42).arc(-.03, .08, -.3).line(h, .52), Prof(h, .52).line(h, 4.70), Prof(h, 4.70).line(h + .03, 4.70).arc(0, .04, .5, 5).line(h, 4.74).line(h, 4.96).line(h + .02, 4.96).line(h + .02, 5.02).cyma(.06, .14).line(h + .085, 5.20).line(h + .095, 5.20).line(h + .095, 5.36).line(h + .085, 5.45).line(0, 5.45)]
    for k in range(4):
        R = rot([0, 1, 0], 90 * k); n = R @ [0, 0, 1.]; d = R @ [1., 0, 0]
        for p in pr: pp, nn = p.build(); P = np.asarray(c, float) + np.array([-1., 1.])[:, None, None] * (d * pp[None, :, :1]) + n * pp[None, :, :1] + UP * pp[None, :, 1:]; g.append(Grid(P, N=np.repeat((n * nn[None, :, :1] + UP * nn[None, :, 1:]), 2, 0)))
    return g

"""白大理石の中庭。手本：ウルビーノ公爵宮の中庭（円柱・刳形アーチ・丸い飾り板・上階の付け柱）とサン・マルティーノ修道院の回廊（交差ヴォールト・欄干）。
座標：+x 右、+y 上、+z 手前。中庭は x=±6.0, z=±7.2 の柱列に囲まれる（奥と手前が 5 間、左右が 6 間、柱間 2.4m）。"""
from kit import *
BAY = 2.4; NX, NZ = 5, 6; HX, HZ = 6.0, 7.2; T = .23; LOG = 2.75; YS = 3.15; RA = .96; YE = 4.58; YU = 5.26; YC = 8.55; YT = 9.02
MARBLE = lch(.930, .0020, 230); MARBLE2 = lch(.905, .007, 62); PORPH = lch(.66, .075, 20); FLOORA = lch(.905, .006, 200); GLASS = lch(.36, .045, 240); WOOD = lch(.46, .075, 52); GOLD = lch(.78, .125, 85); TURQ = lch(.66, .105, 205)
SIDES = [  # 名, 原点(柱列の左端), 進む向き, 中庭へ向く法線, 間数
 ('back', [-HX, 0, -HZ], [1, 0, 0], [0, 0, 1], NX), ('front', [HX, 0, HZ], [-1, 0, 0], [0, 0, -1], NX), ('left', [-HX, 0, HZ], [0, 0, -1], [1, 0, 0], NZ), ('right', [HX, 0, -HZ], [0, 0, 1], [-1, 0, 0], NZ)]
UP = np.array([0, 1., 0])
def local(o, d, n): return np.asarray(o, float), np.asarray(d, float), np.asarray(n, float)
def archface(o, d, n, x0, w, r, y0, y1, na=24, nr=2):
    """アーチの外側の面：円弧の縁から長方形の縁まで。x0=間の中心"""
    a = np.concatenate([np.linspace(0, np.arctan2(y1 - y0, w), 7)[:-1], np.linspace(np.arctan2(y1 - y0, w), np.pi - np.arctan2(y1 - y0, w), na - 12), np.linspace(np.pi - np.arctan2(y1 - y0, w), np.pi, 7)[1:]]); c, s = np.cos(a), np.sin(a); R = np.minimum(w / np.maximum(abs(c), 1e-9), (y1 - y0) / np.maximum(s, 1e-9)); t = np.linspace(0, 1, nr); rr = r + (R[:, None] - r) * t; X = x0 + c[:, None] * rr; Y = y0 + s[:, None] * rr
    P = o + X[..., None] * d + Y[..., None] * UP; st = np.stack([X + 31.7 * abs(d[0]), Y], -1); return Grid(P, N=n, toward=n, st=st)
def archivolt(o, d, n, x0, r, y0, na=33, w=.17, out=.055):
    p = Prof(0, 0).line(0, .012).line(.055, .012 + .0).line(.055, .026).line(.095, .026).arc(.035, .022, -.3).line(.13, out).line(.150, out).arc(.02, -.018, .35).line(w, 0); a = np.linspace(0, np.pi, na); D = np.cos(a)[:, None] * d + np.sin(a)[:, None] * UP; C = o + x0 * d + y0 * UP + D * r; q, nn = p.build(); nn = -nn; P = C[:, None] + D[:, None] * q[None, :, :1] + n * q[None, :, 1:]; N = norm(D[:, None] * nn[None, :, :1] + n * nn[None, :, 1:]); return Grid(P, N=N)
def soffit(o, d, n, x0, r, y0, t, na=33, nt=3):
    a = np.linspace(0, np.pi, na); D = np.cos(a)[:, None] * d + np.sin(a)[:, None] * UP; C = o + x0 * d + y0 * UP + D * r; s = np.linspace(-t, t, nt); return Grid(C[:, None] + n * s[None, :, None], N=np.repeat(-D[:, None], nt, 1))
COLB = Prof(.0, .16).line(.235, .16).arc(0, .085, .5, 9).line(.205, .245).line(.205, .262).arc(-.018, .05, -.35, 7).line(.187, .325).arc(0, .04, .5, 7).line(.172, .365).line(.172, .378).arc(-.012, .03, -.3, 5)
def column_grids(c):
    """台座＋アッティカ式の礎盤＋胴（わずかなふくらみ）。柱頭は別の網"""
    g = box(np.add(c, [0, .08, 0]), [.27, .08, .27], skip='-y'); g += [revolve(COLB, c, 32)]
    y = np.linspace(0, 1, 15); r = .160 - .024 * y ** 1.8 + .004 * np.sin(np.pi * np.clip(y * 1.25, 0, 1)); prof = (np.stack([r, .408 + y * 2.19], 1), np.stack([np.ones(15), np.full(15, .008)], 1)); g += [revolve(prof, c, 32, dens=1.15)]
    g += [revolve(Prof(.136, 2.598).line(.150, 2.602).arc(0, .028, .5, 7).line(.142, 2.63).line(.142, 2.645), c, 32)]; return g
def pier_grids(c, h=.29):
    g = []; p = Prof(h + .055, 0).line(h + .055, .16).line(h + .045, .165).arc(0, .07, .5, 7).line(h + .02, .235).line(h + .02, .25).arc(-.02, .05, -.3).line(h, .30); q = Prof(h, .30).line(h, 2.72); r = Prof(h, 2.72).line(h + .02, 2.72).arc(0, .025, .5, 5).line(h, 2.745).line(h, 2.86).line(h + .012, 2.86).line(h + .012, 2.90).cyma(.07, .10).line(h + .082, 3.02).line(h + .10, 3.02).line(h + .10, 3.10).line(h + .085, 3.15).line(0, 3.15)
    for k in range(4):
        R = rot([0, 1, 0], 90 * k); n = R @ [0, 0, 1.]; d = R @ [1., 0, 0]; C = np.asarray(c, float) + np.array([-1, 1.])[:, None] * d * 0
        for pr in (p, q, r):
            pp, nn = pr.build(); C2 = np.array([-1., 1.])[:, None, None] * (d * pp[None, :, :1]); P = np.asarray(c, float) + C2 + n * pp[None, :, :1] + UP * pp[None, :, 1:]; N = n * nn[None, :, :1] + UP * nn[None, :, 1:]; g.append(Grid(P, N=np.repeat(N, 2, 0)))
    return g
def capital():
    """コンポジット式柱頭：アカンサス 2 段（8 枚ずつ）＋四隅の渦巻き＋反りのある冠板。原点は柱頭の底（y=0）、高さ .505"""
    parts = []; gp = Prof(.135, 0).line(.135, .02).arc(.05, .40, -.10, 12).line(.20, .43); g = revolve(gp, [0, 0, 0], 32); parts.append(merge([g])[:3])
    def leaf(h, w, curl, ang, r0):
        nu, nv = 13, 15; u = np.linspace(-1, 1, nu); v = np.linspace(0, 1, nv); U, Vv = np.meshgrid(u, v, indexing='ij'); lob = .80 + .20 * abs(np.cos(Vv * np.pi * 3.2)) ; W = w * (1 - .15 * Vv) * np.sqrt(np.clip(1 - Vv ** 5, 0, 1)) * lob * (1 - .35 * np.exp(-((Vv - .0) / .18) ** 2)); y = h * (Vv - .42 * np.clip(Vv - .72, 0, 1) ** 2 / .28 * 1.55); out = .012 + .03 * Vv + curl * np.clip((Vv - .55) / .45, 0, 1) ** 2.1; rib = .012 * np.exp(-(U / .16) ** 2) + .007 * np.cos(U * 9.5) * (1 - abs(U)) * (1 - .4 * Vv); r = r0 + .05 * Vv + out + rib - .018 * abs(U) ** 2 + .012 * abs(U) ** 3
        th = U * W / np.maximum(r, .05); P = np.stack([np.sin(th) * r, y, np.cos(th) * r], -1); a = Grid(P); q = P - np.stack([np.sin(th), 0 * th, np.cos(th)], -1) * (.012 + .01 * (1 - Vv))[..., None]; V, N, I, _ = merge([Grid(P, away=[0, h * .4, 0])]); b = Grid(q); b.N = -b.N; V2, N2, I2, _ = merge([Grid(q, toward=None)]); f = (N2 * V2 * [1, 0, 1]).sum(); I2 = I2[:, ::-1] if f > 0 else I2; N2 = -N2 if f > 0 else N2; R = rot([0, 1, 0], ang); o = cat([(V, N, I), (V2, N2, I2)])[:3]; return (o[0] @ R.T, o[1] @ R.T, o[2])
    for k in range(8): parts.append(leaf(.215, .058, .058, k * 45, .135))
    for k in range(8): parts.append(leaf(.345, .055, .062, k * 45 + 22.5, .137))
    # 卵形の帯と渦巻き
    for k in range(20):
        a = 2 * np.pi * k / 20; P, N, I, _ = merge([revolve((np.stack([np.sin(np.linspace(0, np.pi, 7)) * .017, -np.cos(np.linspace(0, np.pi, 7)) * .024], 1), np.stack([np.sin(np.linspace(0, np.pi, 7)), -np.cos(np.linspace(0, np.pi, 7))], 1)), [0, 0, 0], 8)]); parts.append((P + [np.sin(a) * .196, .392, np.cos(a) * .196], N, I))
    for k in range(4):
        R = rot([0, 1, 0], 45 + 90 * k)
        for sg in (-1, 1):
            t = np.linspace(0, 1, 46); ang = -np.pi / 2 + t * np.pi * 4.6; r = .062 * (1 - t) ** .8 + .010; c = np.array([0, .378, .258]); X = np.stack([np.full_like(t, sg * (.020 + .010 * t)), c[1] - np.sin(ang) * r, c[2] - np.cos(ang) * r * 1.0], 1); lead = np.stack([np.linspace(sg * .055, sg * .020, 8), np.linspace(.408, c[1] + .072, 8) + .010 * np.sin(np.linspace(0, np.pi, 8)), np.linspace(.13, c[2], 8)], 1); X = np.concatenate([lead[:-1], X]); V, N, I = tube(X, np.linspace(.016, .009, len(X)), 6); parts.append((V @ R.T, N @ R.T, I))
        V, N, I, _ = merge(box([0, .378, .258], [.024, .055, .055])); 
        P, N, I, _ = merge([revolve((np.stack([np.r_[0, .054, .058, .054, 0], np.r_[-.024, -.024, 0, .024, .024]], 1), norm(np.stack([np.r_[0, .3, 1, .3, 0], np.r_[-1, -1, 0, 1, 1]], 1))), [0, 0, 0], 16)]); Z = rot([0, 0, 1], 90); parts.append((((P @ Z.T) + [0, .378, .258]) @ R.T, N @ Z.T @ R.T, I))
    # 冠板：四辺が内へ反る
    pr = Prof(0, .428).line(1, .428).line(1.0, .455).arc(.07, .022, -.25, 5).line(1.07, .482).line(1.07, .505).line(0, .505); p, n = pr.build(); th = np.linspace(0, 2 * np.pi, 65); a = (th % (np.pi / 2)) - np.pi / 4; rr = np.minimum(.205 / np.cos(a) + .078 * (abs(a) / (np.pi / 4)) ** 2.5, .292); d = np.stack([np.sin(th), 0 * th, np.cos(th)], 1); P = d[:, None] * (rr[:, None] * p[None, :, 0])[..., None] + UP * p[None, :, 1:]; N = norm(d[:, None] * n[None, :, :1] + UP * n[None, :, 1:]); parts.append(merge([Grid(P, N=N)])[:3])
    for k in range(4): # 冠板の中央の花
        R = rot([0, 1, 0], 90 * k); 
        for j in range(6):
            q = np.linspace(0, np.pi, 6); P, N, I, _ = merge([revolve((np.stack([np.sin(q) * .012, -np.cos(q) * .007], 1), norm(np.stack([np.sin(q), -np.cos(q) * 1.6], 1))), [0, 0, 0], 8)]); a = j * np.pi / 3; Q = rot([1, 0, 0], 90); parts.append(((P @ Q.T + [np.cos(a) * .018 * (j > 0 or 1), .466 + np.sin(a) * .018, .222]) @ R.T, N @ Q.T @ R.T, I))
    return cat(parts)[:3]
def baluster():
    p = Prof(.0, .0).line(.058, 0).line(.058, .05).line(.040, .05).arc(0, .03, .5, 5).line(.030, .08).arc(.030, .16, .22, 9).arc(-.036, .20, -.10, 9).line(.024, .44).arc(0, .026, .5, 5).line(.036, .466).line(.046, .50).line(.058, .50).line(.058, .55); P, N, I, _ = merge([revolve(p, [0, 0, 0], 12)]); return P, N, I
def perimeter(prof, off, col=None, names=('back', 'front', 'left', 'right'), **k):
    """中庭の四辺に刳形を回す（隅は 45 度の留め）。off=柱列から中庭側への出"""
    out = []
    for nm, o, d, n, c in SIDES:
        if nm not in names: continue
        o, d, n = local(o, d, n); L = c * BAY; C = np.stack([o + n * off + d * off, o + n * off + d * (L - off)]); out.append(sweep(prof, C, n, UP, ma=1, mb=1, **k))
    return out
ENT = Prof(0, YE).line(.02, YE).line(.02, YE + .10).line(.032, YE + .10).line(.032, YE + .19).cyma(.03, .035).line(.062, YE + .235)
ENT2 = Prof(.062, YE + .235).line(.062, YE + .245).line(.018, YE + .245).line(.018, YE + .44).line(.03, YE + .44).arc(.035, .035, .25)
COR = Prof(.065, YE + .475).line(.065, YE + .53).line(.10, YE + .53).line(.10, YE + .545).line(.20, YE + .545).line(.20, YE + .60).line(.21, YE + .60).cyma(.055, .06).line(.265, YE + .68).line(0, YE + .70)
def window(o, d, n, x0, y0, w, h, dep=.20):
    """上階の窓：刳形の額縁＋小さな庇＋奥まったガラスと桟"""
    m, gl = [], []; X = lambda x, y, z=0: o + d * (x0 + x) + UP * (y0 + y) + n * z
    for (a, b, c) in (((-w, 0), (-w, h), d), ((w, 0), (w, h), -d)): m.append(Grid(np.array([[X(a[0], a[1], -dep), X(a[0], a[1], 0)], [X(b[0], b[1], -dep), X(b[0], b[1], 0)]]), toward=c))
    m.append(Grid(np.array([[X(-w, h, -dep), X(-w, h, 0)], [X(w, h, -dep), X(w, h, 0)]]), toward=-UP)); m.append(Grid(np.array([[X(-w, 0, -dep), X(-w, 0, 0)], [X(w, 0, -dep), X(w, 0, 0)]]), toward=UP)); gl.append(Grid(np.array([[X(-w, 0, -dep), X(-w, h, -dep)], [X(w, 0, -dep), X(w, h, -dep)]]), toward=n))
    fr = Prof(0, 0).line(0, .03).line(.05, .03).line(.05, .045).line(.09, .045).arc(.03, .02, -.3).line(.13, .065).line(.145, .065).line(.145, 0); p, nn = fr.build(); nn = -nn
    for a, b, od, dd in ((X(-w, 0), X(-w, h), -d, UP), (X(w, 0), X(w, h), d, UP), (X(-w, h), X(w, h), UP, d)):
        P = np.stack([a, b])[:, None] + od * p[None, :, :1] + n * p[None, :, 1:]; s = p[:, :1]
        if abs(dd[1]) > .5: P[1] += dd * s
        else: P[0] -= dd * s; P[1] += dd * s
        m.append(Grid(P, N=np.repeat(norm(od * nn[None, :, :1] + n * nn[None, :, 1:]), 2, 0)))
    pr = Prof(.02, h + .145).line(.05, h + .145).line(.05, h + .24).line(.075, h + .24).arc(.05, .04, .25).line(.15, h + .28).line(.15, h + .32).line(.0, h + .35); w2 = w + .20; m += capped(pr, X(-w2, 0), X(w2, 0), n, d); si = Prof(0, -.12).line(.05, -.12).arc(.04, .05, -.3).line(.10, -.07).line(.10, -.01).line(.0, 0); m += capped(si, X(-w2, 0), X(w2, 0), n, d); bars = []
    for x in (-w / 3, w / 3): bars += box(X(x, h / 2, -dep + .02), np.abs(d * .013 + UP * h / 2 + n * .02), skip='')
    for k in range(1, 6): bars += box(X(0, h * k / 6, -dep + .018), np.abs(d * w + UP * .012 + n * .018), skip='')
    return m, gl, bars
def capped(pr, a, b, n, d):
    """両端が閉じた短い刳形"""
    p, nn = pr.build(); out = [Grid(np.stack([a, b])[:, None] + n * p[None, :, :1] + UP * p[None, :, 1:], N=np.repeat(n * nn[None, :, :1] + UP * nn[None, :, 1:], 2, 0))]; lo, hi = p[:, 1].min(), p[:, 1].max(); ys = np.linspace(lo, hi, 9); o = np.argsort(p[:, 1], kind='stable'); xs = np.interp(ys, p[o, 1], np.maximum.accumulate(p[o, 0]) * 0 + p[o, 0])
    for e, s in ((a, -1), (b, 1)): out.append(Grid(np.stack([e + UP * ys[:, None], e + n * xs[:, None] + UP * ys[:, None]], 1), N=d * s, toward=d * s))
    return out

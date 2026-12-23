"""6d 海山と遠い物：鋭い峰、帆船の眠る稜線、巨大な列柱の遺跡、中腹の灯りの村。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.s6_sea.common import *
from world.s6_sea.common import _r, _f, _u
from world.s6_sea.rocks import *
from world.s6_sea.rocks import carve
from world.s6_sea.plants import mixc, balls, ribbons, plants
from world.s6_sea.creatures import outward, sheet
import numba as nb
from scipy.ndimage import gaussian_filter1d
from world.s6_sea.forest import occ
def bluish(C, w): """遠さの色：霧ではなく岩そのものを淡い藤青へ寄せる"""; L = lin2lab(C); L[:, 0] = np.maximum(.70 + .62 * (L[:, 0] - .70), .60); return mixc(np.maximum(lab2lin(L), 1e-4), lch(.86, .042, 268), np.full(len(C), w))
def peak(sd, H=200., nu=216, nv=190, fine=False):
    """海山：稜線の立った尖峰の束。半径方向の尾根（リッジ状の揺らぎ）を層理で刻む。fine＝描く網：上半分に列を寄せ、頂を一点に閉じ、彫りを太さに見合う深さに抑えて、細い層と割れをもう一段刻む"""
    if fine: nu, nv = 250, 240
    a = np.arange(nu) * 2 * np.pi / nu; v = np.linspace(0, 1, nv); v = np.interp(v, [0, .30, 1], [0, .42, 1]) if fine else v; A, V = np.meshgrid(a, v, indexing='ij'); prof = np.interp(v, [0, .12, .30, .50, .68, .84, .95, 1], [1.0, .80, .62, .50, .37, .24, .13, .0005] if sd < 35 else [1.0, .74, .46, .33, .23, .15, .075, .0005]); prof = np.interp(v, np.linspace(0, 1, 190), gaussian_filter(np.interp(np.linspace(0, 1, 190), [0, .12, .30, .50, .68, .84, .95, 1], [1.0, .80, .62, .50, .37, .24, .13, .0005] if sd < 35 else [1.0, .74, .46, .33, .23, .15, .075, .0005]), 190 / 70, mode='nearest')) if fine else gaussian_filter(prof, nv / 70, mode='nearest'); prof[-1] = .0005; q = np.stack([np.sin(A) * 1.25, V * 1.1, np.cos(A) * 1.25], -1).reshape(-1, 3); r = 1 + .95 * (fbm(q, 1.25, 4, sd, True).reshape(A.shape) - .18) * np.sin(np.pi * np.clip(V * .85 + .12, 0, 1)) + .85 * fbm(q, .8, 3, sd + 9).reshape(A.shape) * (.4 + V); r = 1 + (r - 1) * (1 - .80 * ss(.58, .90, V)) if fine else r; rr = prof[None] * r * H * .52; y = H * (V ** .94) - H * .07 + H * .16 * V * (1 - .85 * ss(.60, .92, V) * fine) * fbm(q * [2.2, 0, 2.2], 1., 3, sd + 5).reshape(A.shape); lean = H * .17 * V ** 2 * np.array([np.sin(sd * 2.1), np.cos(sd * 2.1)])[:, None, None]; P = np.stack([np.sin(A) * rr + lean[0], y, np.cos(A) * rr + lean[1]], -1).reshape(-1, 3); k = 11.; I = tri_grid(nu, nv, True)[:, ::-1]
    if not fine: Q, I, C, top = carve(P / k, I, sd, .62, 1.25); return Q * k, I, C, top
    R_ = rr.reshape(-1) * (1 - ss(.90, 1., np.tile(v, nu))); cap = lambda A_, B_, m: A_ + (B_ - A_) * np.minimum(1, m * R_ / np.maximum(np.linalg.norm(B_ - A_, axis=1), 1e-6))[:, None]
    Q, I, C, top = carve(P / k, I, sd, .62, 1.25); Q = cap(P, P + (Q * k - P) * .80, .22); G2, _, C2, _ = carve(Q / 2.7, I, sd + 40, .46, 1.15); Q = cap(Q, G2 * 2.7, .15); lum = C2 @ [.2126, .7152, .0722]; C = C * np.clip(lum / np.median(lum), .72, 1.18)[:, None]; X, J = weld(np.c_[Q, C, top], I, nu, nv); return X[:, :3], J, X[:, 3:6], X[:, 6]
from scipy.ndimage import map_coordinates, gaussian_filter
def horn(sd=31, H=225.4, nu=250, nv=240):
    """最高峰（峰0 の外形）：裾が反って広がり頂へ鋭く細る凹んだ側線（半径 ∝ (1−h)^1.5）。頂から下る6本の稜は強さも間隔も不揃いで、うち2本は肩に副峰を持つ。角度は最高峰の個体を全景の目から見た左右で決める（0＝手前、＋＝画面の右）"""
    f3 = lambda q, *k: fbm(q.reshape(-1, 3), *k).reshape(q.shape[:-1]).astype(float); a = np.arange(nu) * 2 * np.pi / nu; v = np.linspace(0, 1, nv) ** .94; A, V = np.meshgrid(a, v, indexing='ij'); u = np.stack([np.sin(A), 0 * A, np.cos(A)], -1); e = u * 1.25
    R0 = 104. * (1 + .35 * (f3(e, 1.25, 4, sd, True) - .18) + .34 * f3(e, .8, 3, sd + 9)); rg_ = np.radians(-40 + np.array([-160., -92., -40., 14., 80., 146.])); st = np.array([.8, 1., .55, 1.05, .9, .75]); W = A + .16 * f3(np.stack([u[..., 0], V * 2.6, u[..., 2]], -1), 1.3, 3, sd + 21) * np.minimum(1, 3 * V) + .10 * np.sin(5 * V + sd)          # 稜は下るうちに少しうねる
    d = (W[..., None] - rg_ + np.pi) % (2 * np.pi) - np.pi; L = np.where(d >= 0, d, 9.).min(-1); iL = np.where(d >= 0, d, 9.).argmin(-1); Rr = np.where(d < 0, -d, 9.).min(-1); iR = np.where(d < 0, -d, 9.).argmin(-1); g = L + Rr; t = L / g; s_ = st[iL] * (1 - t) + st[iR] * t; w = 2 * np.minimum(t, 1 - t); crest = s_ * (1 - w) ** 1.25 - .58 * np.sin(np.pi * np.minimum(w, 1) / 2) ** 2      # 稜は尖り、谷は丸い
    env = ss(.0, .22, V) * (1 - .45 * ss(.70, 1., V)); G = 1 + .72 * env * crest
    gul = f3(np.stack([u[..., 0] * 3.2, V * 1.5, u[..., 2] * 3.2], -1), 1.25, 4, sd + 31, True) - .2; G *= 1 + .34 * gul * ss(.03, .25, V) * (1 - .6 * ss(.72, .97, V)); prof = (1 - V) ** 1.66 + .085 * (1 - V) ** .6 * V ** 2; rr = R0 * prof * np.maximum(G, .25); y = H * V - 14. - (H * .07 - 14.) * ss(0, .3, V) + H * .05 * V * (1 - V) * 2 * f3(e * 2.2, 1., 3, sd + 5); le = H * .075 * V ** 1.6; P = np.stack([u[..., 0] * rr + le * np.sin(sd * 2.1), y, u[..., 2] * rr + le * np.cos(sd * 2.1)], -1).reshape(-1, 3); R_ = (R0 * prof).reshape(-1) * (1 - ss(.93, 1., V.reshape(-1))); ck = cell(P * [1, .62, 1] + 5 * f3(P, 1 / 30., 3, sd + 41)[:, None], 1 / 21., sd + 42); P[:, [0, 2]] += (u.reshape(-1, 3) * (R_ * .30 * (ck[:, 2] - .5) * ss(0, .22, ck[:, 1] - ck[:, 0]) * ss(.02, .2, V.reshape(-1)))[:, None])[:, [0, 2]]      # 稜の線を、ところどころで折る
    for i, rs, ys, sl in ((1, 38., .775, 2.6), (4, 55., .615, 2.4), (2, 62., .42, 2.0)):          # 肩の副峰：稜の上に、凹んだ側線の小さな峰を重ねる（奥に鞍部が残る）
        an = rg_[i] + .04; D = np.hypot(P[:, 0] - np.sin(an) * rs, P[:, 2] - np.cos(an) * rs) * (1 + .35 * f3(P, 1 / 14., 3, sd + 50 + i)); yc = H * (ys - .07) - sl * 24 * (1 - np.exp(-D / 17.)) - .95 * D + np.minimum(D * .22, 3.5) * f3(P * [1, 0, 1], 1 / 9., 3, sd + 60 + i); yc -= 1.05 * np.sin(6.283 * (yc / 7.5 + .5 * f3(P * [1, 0, 1], 1 / 25., 2, sd + 70))); yc -= 90 * ss(.40, .14, V.reshape(-1)); P[:, 1] = np.where(V.reshape(-1) < .93, np.maximum(P[:, 1], yc), P[:, 1])      # 裾は持ち上げない（据える高さが狂う）
    k = 11.; I = tri_grid(nu, nv, True)[:, ::-1]
    cap = lambda A_, B_, m: A_ + (B_ - A_) * np.minimum(1, m * R_ / np.maximum(np.linalg.norm(B_ - A_, axis=1), 1e-6))[:, None]
    Q, I, C, top = carve(P / k, I, sd, .50, 1.25); Q = cap(P, P + (Q * k - P) * .75, .16); G2, _, C2, _ = carve(Q / 2.7, I, sd + 40, .40, 1.15); Q = cap(Q, G2 * 2.7, .11); lum = C2 @ [.2126, .7152, .0722]; C = C * np.clip(lum / np.median(lum), .72, 1.18)[:, None]; sh = np.clip(1 + .62 * (crest.reshape(-1) + .5 * gul.reshape(-1) - .12), .52, 1.16); X, J = weld(np.c_[Q, C, sh], I, nu, nv); return X[:, :3], J, X[:, 3:6], X[:, 6]
def seats(P, I, M, n, sd, w):
    """峰の家の席：面から多めに拾い、家の足元（半径 2.6m）の高低差が小さい所を間隔を空けて選ぶ。床は中央の面に合わせ、谷側のすき間は岩の台（転石）が受ける"""
    k = np.linalg.norm(M[:, 1]); p, _, _ = on_mesh(P, I, n * 60, sd, w); h = drop(P, I, p[:, 0].copy(), p[:, 2].copy()); p = p[(np.abs(h - p[:, 1]) < 1.5) & (h < 130)][:n * 18]; a = np.arange(8) * np.pi / 4; X = p[:, :1] + np.r_[0, np.sin(a)] * 2.6 / k; Z = p[:, 2:] + np.r_[0, np.cos(a)] * 2.6 / k; H = drop(P, I, X.ravel().copy(), Z.ravel().copy()).reshape(X.shape); sp = np.where(H.min(1) > -1e8, H.max(1) - H.min(1), 1e3); o = []      # 張り出しの下と頂のそばは使わない
    for gap, lim in ((7., 6.), (6., 9.), (4., 14.), (0., 900.)):
        for i in np.argsort(sp, kind='stable'):
            if len(o) < n and sp[i] * k < lim and i not in o and (not o or np.linalg.norm(p[o] - p[i], axis=1).min() * k > gap): o.append(i)
    p = p[o]; p[:, 1] = H[o, 0] + 1.0 / k; return p, sp[o] * k
SEAM = np.array([[.67, .050, 305], [.82, .064, 46], [.68, .046, 240], [.79, .066, 26], [.60, .052, 288], [.83, .056, 54], [.72, .046, 335]])      # 稜線の地層：藤・桃砂・青灰。となり合う層の明度を .10〜.18 離す
def ridge(sd=21, L=330., D=120., H=88., nu=820, ncap=80):
    """帆船と列柱を載せる長い稜線：厚さのまちまちな地層を積み、層ごとに輪郭と出入りを変え、縦の割れ目で塊に切る（角の立つ崖）。頂は段のある岩の棚で、割れ目に砂が溜まる"""
    rg = np.random.default_rng(sd); a = np.arange(nu) * 2 * np.pi / nu; c, s_ = np.cos(a), np.sin(a); e = 2 / 2.6; O = np.stack([np.sign(c) * np.abs(c) ** e * L / 2, np.sign(s_) * np.abs(s_) ** e * D / 2], 1); seg = np.linalg.norm(np.roll(O, -1, 0) - O, axis=1); arc = np.r_[0, np.cumsum(seg)][:-1]; q = np.stack([O[:, 0], 0 * c, O[:, 1]], 1); w = 1 + .20 * fbm(q, 1 / 48., 4, sd).astype(float) + .09 * fbm(q, 1 / 13., 4, sd + 3, True).astype(float); w = gaussian_filter1d(w, 1.5, mode='wrap')
    top = lambda x: H * np.interp(x / (L / 2), [-1, -.66, -.62, -.30, -.26, .10, .14, .8, 1], [.62, .66, .74, .76, .85, .88, 1.0, 1.0, .92]); ty = top(O[:, 0] * w * .92)
    B = [-14.]                                                                              # 層の境：薄い層と厚い層が不規則に
    while B[-1] < H + 2: B.append(B[-1] + float(np.clip(rg.lognormal(.62, .85), .5, 7.5)) * (1.9 if B[-1] < 30 else 1.))
    B = np.array(B); rows, Y = [], []; per = arc[-1] + seg[-1]
    for i in range(len(B) - 1):
        T = B[i + 1] - B[i]; cut = np.sort(rg.uniform(0, per, max(8, int(per / np.clip(T * 2.4, 7, 26))))); b = np.searchsorted(cut, arc) % len(cut); push = (rg.normal(0, .60, len(cut)) - 1.5 * (rg.random(len(cut)) < .13))[b] * np.clip(T * .5, .8, 3.4); d = np.min(np.abs(((arc[:, None] - cut[None] + per / 2) % per) - per / 2), 1); joint = -np.clip(T * .45, .7, 2.4) * np.exp(-(d / .95) ** 2); ledge_ = rg.uniform(-2.2, 2.4) + 4.2 * fbm(q + [0, 40. * i, 0], 1 / 34., 3, sd + 61).astype(float); wav = 2.2 * fbm(q + [0, 40. * i, 0], 1 / 9., 3, sd + 60).astype(float); off = ledge_ + push + joint + wav; m = int(np.clip(T / 1.3, 2, 6)); f = np.r_[0., .07, np.linspace(.0, 1., m)[1:-1], .93, 1.]      # 上下の角は 5% の幅で面取り（丸い枕にしない）
        for t in f: rows.append(off - (.35 if t in (0., 1.) else 0.)); Y.append(np.full(nu, B[i] + T * (.02 + .96 * t)))
    rows, Y = np.array(rows).T, np.array(Y).T; n = rows.shape[1]; Y = np.minimum(Y + 1.1 * fbm(np.stack([np.repeat(O[:, :1], n, 1), Y * .3, np.repeat(O[:, 1:], n, 1)], -1).reshape(-1, 3), 1 / 26., 3, sd + 9).reshape(Y.shape), ty[:, None] - 2e-3 * np.arange(n)[::-1]); tt = np.clip((Y + 14) / (H + 14), 0, 1); R = np.hypot(O[:, 0], O[:, 1]); rs = (1.17 - .25 * tt ** 1.3) * w[:, None] + rows / R[:, None]; X, Z = O[:, :1] * rs, O[:, 1:] * rs; lim_ = Y >= ty[:, None] - .3; j0 = np.where(lim_.any(1), lim_.argmax(1), n - 1); jj = np.minimum(np.arange(n)[None], j0[:, None]); X, Y, Z = (np.take_along_axis(q_, jj, 1) for q_ in (X, Y, Z))          # 頂より上へ出る段は、縁の一段に重ねて畳む（折り重なりの黒い線を作らない）
    g = 1 - np.linspace(0, 1, ncap + 1)[1:] ** .92; EX, EZ = X[:, -1:], Z[:, -1:]; CX, CZ = EX * g + O[:, :1] * .62 * (1 - g), EZ * g; Q = np.stack([CX, 0 * CX, CZ], -1).reshape(-1, 3); f_ = lambda k, o, s, rr=False: fbm(Q, k, o, s, rr).astype(float); ed = np.tile(1 - ss(.0, .06, 1 - g), nu)          # 中心の一点へ集めると放射状のひだになる → 背骨の線へ寄せる
    hx, hz = np.arange(-L * .75, L * .75, .5), np.arange(-D * .85, D * .85, .5); QQ, Q = Q, np.stack(np.meshgrid(hx, [0.], hz, indexing='ij'), -1).reshape(-1, 3); wq = Q + (1.1 * f_(1 / 6., 3, sd + 18))[:, None] * [1, 0, 1]; pl = cell(wq, 1 / 13., sd + 11); pk = cell(wq, 1 / 4.2, sd + 12); slab = 1.2 * np.floor(pl[:, 2] * 3) / 2 + .35 * (pk[:, 2] - .5) - .9 * ss(.07, .0, pl[:, 1] - pl[:, 0]) - .35 * ss(.07, .0, pk[:, 1] - pk[:, 0]); HG = gaussian_filter((slab - .8 + .9 * f_(1 / 21., 4, sd + 8) + .18 * f_(1 / 2.4, 3, sd + 13)).reshape(len(hx), len(hz)), 1.); Q = QQ; CY = top(CX * .92).ravel() + map_coordinates(HG, [(Q[:, 0] - hx[0]) / .5, (Q[:, 2] - hz[0]) / .5], order=1, mode='nearest'); CY = CY * (1 - ed) + ed * np.repeat(Y[:, -1], ncap)
    P = np.concatenate([np.stack([X, Y, Z], -1), np.stack([CX, CY.reshape(CX.shape), CZ], -1)], 1).reshape(-1, 3); m = n + ncap; I = tri_grid(nu, m, True); f = P[I[:, 0]]; I = I if np.einsum('ij,ij->', np.cross(P[I[:, 1]] - f, P[I[:, 2]] - f), f - [0, 40, 0]) > 0 else I[:, ::-1]; cap = np.tile(np.arange(m) >= n, nu); k = 7.; Q, I, C, tp = carve(P / k, I, sd, .11, .55, cr2=.5); G2, _, C2, _ = carve(Q * k / 2.4, I, sd + 40, .16, .9); Q = np.where(cap[:, None], Q, G2 * 2.4 / k); kl = np.clip(np.searchsorted(B, P[:, 1] - .2), 0, len(B)); h_ = np.floor(hash1(np.arange(len(B) + 1), 8) * 3).astype(int) - 1; th = np.r_[9., np.diff(B), 9.]; tk = th > 1.9; ix = np.where(tk, np.array([1, 0, 5, 2, 3, 4])[np.cumsum(tk) % 6], np.array([4, 2, 6, 0])[np.cumsum(~tk) % 4]); pal = SEAM[ix][kl]; fb = lambda s_, o, t: fbm(P, s_, o, sd + t).astype(float); lum = C2 @ [.2126, .7152, .0722]; lay = lch(np.clip(pal[:, 0] + .035 * fb(1 / 6., 3, 81) + .03 * fb(1 / 1.6, 3, 82), .3, .9), pal[:, 1], pal[:, 2] + 26 * fb(1 / 22., 3, 83)) * np.clip(lum / np.median(lum[~cap]), .62, 1.16)[:, None]; C = mixc(C, lay, np.where(cap, .0, .86)); cq = cell(P * [1, 0, 1], 1 / 4.2, sd + 12); cm = lch(np.clip(.72 + .08 * fbm(P * [1, 0, 1], 1 / 7., 4, sd + 16).astype(float) + .13 * (cq[:, 2] - .5) - .26 * ss(.08, .0, cq[:, 1] - cq[:, 0]), .5, .95), .045, 300 + 110 * fbm(P * [1, 0, 1], 1 / 18., 3, sd + 17).astype(float)); Q = np.where(cap[:, None], P / k, Q); C = np.where(cap[:, None], mixc(cm, lch(.83, .046, 48), .62 * ss(-.02, .22, fbm(P * [1, 0, 1], 1 / 9., 3, sd + 15).astype(float))), C)          # 頂の棚は層の細線を入れず、割れ板と砂だけ
    return Q * k, I, C, np.where(cap & (np.tile(np.arange(m) > n + 5, nu)), 1., 0.)
def ship():
    """沈んだ帆船：全長 1 = 50m。竜骨・肋骨・まだらに残る外板・甲板・三本の帆柱と裂けた薄衣の帆・船尾楼の金の窓。色は潮に晒された淡い桃木と藤"""
    g = Geo(); rg = np.random.default_rng(5); WOOD, PALE, DEEP = (.76, .048, 48), (.88, .030, 70), (.60, .055, 330); L = 50.
    hb = lambda u: 6.4 * np.clip(np.sin(np.pi * np.clip(u * .80 + .16, 0, 1)), 0, 1) ** .62 * (1 - .0 * u); sheer = lambda u: 7.6 + 5.2 * (u - .52) ** 2 * 4 + 2.4 * ss(.86, 1., 1 - u); keel = lambda u: 4.6 * ss(.80, 1.0, u) ** 1.6 + .5 * ss(.12, 0, u)
    def hull(u, v): """u=船尾0→船首1、v=竜骨0→舷1"""; y0, y1 = keel(u), sheer(u); f = np.clip(v, 0, 1); b = hb(u) * (np.sin(np.pi / 2 * f ** .62) ** (.9 + 1.6 * ss(.6, 1., u) + .5 * ss(.3, 0, u))) * (1 - .12 * ss(.75, 1.0, f)); return np.stack([b, y0 + (y1 - y0) * f, (u - .5) * L * (1 + .05 * f * ss(.7, 1, u))], -1)
    hole = lambda u, v, s: fbm(np.stack([u * 9, v * 2.2, 0 * u + s * 7.7], -1).reshape(-1, 3), 1.0, 3, 17).reshape(u.shape)
    for s in (-1, 1):
        for k in range(17):                                                               # 外板：一枚ずつの帯。朽ちた所は途切れ、奥の肋骨が見える
            v0, v1 = (k + .06) / 17, (k + .94) / 17; u = np.linspace(.015, .985, 150); al = hole(u, 0 * u + (k + .5) / 17, s) < (.13 + .20 * ((k + .5) / 17 < .35) + .12 * (k > 14)); a = np.flatnonzero(np.diff(np.r_[0, al.astype(int), 0])); 
            for i0, i1 in zip(a[::2], a[1::2]):
                if i1 - i0 < 4: continue
                uu = u[i0:i1]; vv = np.linspace(v0, v1, 4); U, V = np.meshgrid(uu, vv, indexing='ij'); G = hull(U, V); N = norm(np.cross(np.gradient(G, axis=0), np.gradient(G, axis=1))); N = N * np.sign(N[..., :1] + 1e-9); h = .13; o = G + N * (h + .05 * rg.random()); P = np.concatenate([o, G], 1); m = P.shape[1]; P = np.concatenate([o, G[:, ::-1]], 1).reshape(-1, 3) * [s, 1, 1]; I = tri_grid(len(uu), 8, False, True); c = np.arange(8); I = np.concatenate([I, np.array([[0, j, j + 1] for j in range(1, 7)]), np.array([[0, j + 1, j] for j in range(1, 7)]) + (len(uu) - 1) * 8]); g.add(outward(P, I), 's6_wood', tone(P, WOOD if k % 5 else PALE, .05, .014, 14, .35, k))
        for k in range(30): u = .03 + .94 * k / 29; v = np.linspace(.0, 1.03 + .07 * rg.random(), 26); X = hull(np.full(26, u), v) * [.965, 1, 1]; X[:, 1] += np.maximum(v - 1, 0) * 7; P, I = sweep(X, np.array([[-.17, -.20], [.17, -.20], [.17, .20], [-.17, .20]]), up=(0, 0, 1)); g.add(outward(P * [s, 1, 1], I), 's6_wood', tone(P, PALE, .03, .01, 8, .5, 60 + k))
        u = np.linspace(.0, 1.0, 90)
        for v, w, c, mt in ((1.0, .30, WOOD, 's6_wood'), (.82, .17, (.88, .06, 80), 'gold'), (.60, .15, DEEP, 's6_wood')): X = hull(u, 0 * u + v) * [1.03, 1, 1]; P, I = sweep(X, circle(w, 8), up=(0, 1, 0)); g.add(outward(P * [s, 1, 1], I), mt, None if mt == 'gold' else c)
        for k in range(44):                                                               # 欄干の挽物
            u = .06 + .88 * k / 43
            if rg.random() < .22: continue
            o = hull(np.array([u]), np.array([1.0]))[0] * [1.0, 1, 1]; P, I = lathe([(.10, 0), (.10, .10), (.05, .2), (.12, .55), (.05, .95), (.09, 1.1)], 8, sub=14); g.add((P + o, I), 's6_wood', PALE, M=np.c_[np.diag([s, 1., 1]), np.zeros(3)] if s > 0 else TRS([0, 0, 0])) if s > 0 else g.add((P + o * [-1, 1, 1], I), 's6_wood', PALE)
        X = hull(u := np.linspace(.05, .95, 70), 0 * u + 1.0); X[:, 1] += 1.15; P, I = sweep(X, circle(.13, 8)); g.add(outward(P * [s, 1, 1], I), 's6_wood', WOOD)
    zz = np.linspace(0, 1, 60); X = np.stack([0 * zz, keel(zz) - .25, (zz - .5) * L], 1); X = np.concatenate([X, [[0, sheer(1.) * .55 + 2, L * .535], [0, sheer(1.) + 1.6, L * .565]]]); P, I = sweep(spline(X, 90), np.array([[-.28, -.45], [.28, -.45], [.28, .45], [-.28, .45]])); g.add(outward(P, I), 's6_wood', WOOD)
    for k in range(9):                                                                    # 甲板の板（中ほどに抜け落ちた口）
        for j in range(-5, 6):
            u0, u1 = .08 + .098 * k, .08 + .098 * (k + 1) - .004; x = j * .98
            if rg.random() < .22 or (abs(j) < 2 and k in (3, 4)): continue
            uc = np.linspace(u0, u1, 5); 
            if abs(x) + .5 > hb(uc).min() * .88: continue
            G = np.stack([np.full(5, x), sheer(uc) - 1.1 + .10 * np.cos(x * .4), (uc - .5) * L], 1); P, I = sweep(G, np.array([[-.47, -.08], [.47, -.08], [.47, .08], [-.47, .08]])); g.add(outward(P, I), 's6_wood', tone(P, (.82, .038, 58), .03, .01, 9, .4, k * 9 + j + 90))
    # 船尾楼：貝の形の飾り破風、金の窓枠と灯
    st = sheer(0.) ; st -= 1.9; g.add(box(8.4, 5.0, 5.2, .25), 's6_wood', (.80, .045, 40), M=TRS([0, st - 2.2, -L / 2 + 2.6])); [g.add(box(8.4 + 2 * e, .22, 5.2 + 2 * e, .08), m, c, M=TRS([0, st + y, -L / 2 + 2.6])) for e, y, m, c in ((.35, 2.75, 'gold', None), (.25, 2.95, 's6_wood', PALE), (.18, -.62, 'gold', None))]; P, I = sweep(np.stack([np.linspace(-4.5, 4.5, 40), 1.25 * np.cos(np.linspace(-1.5, 1.5, 40)) + .12 * np.abs(np.sin(np.linspace(0, 9 * np.pi, 40))), 0 * np.linspace(0, 1, 40)], 1), np.array([[-2.75, -.12], [2.75, -.12], [2.75, .12], [-2.75, .12]]), up=(0, 1, 0)); g.add(outward(P, I), 'pearl', (.88, .05, 12), M=TRS([0, st + 3.1, -L / 2 + 2.6]))
    for f, (zz_, yaw) in enumerate(((-L / 2 - .03, 180), (-L / 2 + 5.23, 0))):
        for x in (-2.85, -.95, .95, 2.85):
            A = arch(1.35, 2.5, .55, 'point', 18); P, I = sweep(A, circle(.13, 8), up=(0, 0, 1)); g.add((P, I), 'gold', None, M=TRS([x, st - .4, zz_], yaw)); g.add(extrude(A[1:-1, :2], .10), 'window', None, M=np.c_[(rot([0, 1, 0], yaw) @ np.stack([[1, 0, 0], [0, 0, 1.], [0, 1, 0]], 1)), [x, st - .4, zz_ - .03 * (1 if yaw else -1)]])
    from amp.shells import scallop
    P, I, w, v = scallop(3.4, 15, .22, .05, 130, 50, 160); g.add(outward(P + [0, 0, 0], I), 'nacre', mixc(lch(.93, .03, 40), lch(.86, .06, 340), w), M=TRS([0, st + 3.6, -L / 2 - .3], 180)); g.add((outward(P + [0, 0, 0], I)[0] * [1, 1, .96], outward(P, I)[1][:, ::-1]), 'nacre', (.90, .04, 20), M=TRS([0, st + 3.6, -L / 2 - .15], 180))
    # 帆柱・帆桁・裂けた帆・索
    for u, h, lean, nm in ((.27, 25., -.06, 0), (.52, 33., .03, 1), (.77, 27., .10, 2)):
        z0 = (u - .5) * L; y0 = keel(u) + .5; top = np.array([lean * h * .5, y0 + 7 + h, z0 - .06 * h]); base = np.array([0, y0, z0]); t = np.linspace(0, 1, 24)[:, None]; X = base * (1 - t) + top * t; g.add(outward(*tube(X, np.linspace(.62, .20, 24), 14)), 's6_wood', WOOD); g.add(outward(*lathe([(.3, 0), (1.5, .3), (1.6, 1.1), (1.45, 1.1), (1.3, .4), (.2, .3)], 24, sub=30)), 's6_wood', PALE, M=TRS(base * .36 + top * .64)); g.add(outward(*lathe([(.05, 0), (.30, .1), (.38, .4), (.2, .7), (.02, 1.0)], 16, sub=20)), 'gold', None, M=TRS(top))
        for j, (q, w) in enumerate(((.50, 9.5), (.74, 7.2), (.93, 4.8))):
            if nm == 0 and j == 2: continue
            c = base * (1 - q) + top * q; tilt = rg.normal(0, .10); e = np.array([np.cos(tilt), np.sin(tilt), .22]) * w; Y = np.linspace(-1, 1, 20)[:, None]; g.add(outward(*tube(c + Y * e + [0, 0, .45], .26 - .15 * np.abs(Y[:, 0]), 10)), 's6_wood', WOOD)
            if (nm, j) in ((0, 1), (2, 2), (1, 0)): pass
            sw, sh = w * .90, h * (.205 if j < 2 else .15); a, b_ = np.meshgrid(np.linspace(-1, 1, 64), np.linspace(0, 1, 40), indexing='ij'); fr = fbm(np.stack([a * 3, b_ * 1.4, 0 * a + nm * 5 + j], -1).reshape(-1, 3), 1., 3, 9).reshape(a.shape); ln = sh * (.70 + .85 * np.clip(fr[:, -1:], -.35, .4) + .12 * np.abs(np.sin(a * 7 + j))); G = np.stack([c[0] + a * e[0] * .9 * (1 - .06 * b_) , c[1] + a * e[1] * .9 - ln * b_ - .25, c[2] + .55 + a * e[2] * .9 + 2.6 * np.sin(np.pi * np.clip(b_ * .72, 0, 1)) * (1 - .55 * a ** 2) * sh / 6 + .34 * np.sin(a * 11 + b_ * 3 + nm) * b_], -1); PI = sheet(G, .07); g.add(PI, 's6_sail', mixc(lch(.94, .022, 60), lch(.86, .055, 320), np.tile(b_.ravel(), 2) * .8 + .2 * np.tile(fr.ravel(), 2)))
        for s in (-1, 1):
            for k in range(4): e = hull(np.array([u - .045 + .03 * k]), np.array([1.0]))[0] * [s, 1, 1]; m = base * .36 + top * .64; g.add(tube(np.linspace(e, m, 14) + np.array([0, -1, 0]) * (np.sin(np.linspace(0, np.pi, 14)) * .35)[:, None], .07, 5), 's6_wood', DEEP)
            for k in range(9): q = (k + 1) / 10.5; e0, e1 = [hull(np.array([u - .045 + .03 * d]), np.array([1.0]))[0] * [s, 1, 1] for d in (0, 3)]; m = base * .36 + top * .64; g.add(tube(np.linspace(e0 * (1 - q) + m * q, e1 * (1 - q) + m * q, 5), .05, 4), 's6_wood', DEEP)
    b0 = np.array([0, sheer(1.) + .6, L * .53]); g.add(outward(*tube(np.linspace(b0 - [0, 1.2, 4], b0 + [0, 5.5, 12.5], 16), np.linspace(.5, .16, 16), 12)), 's6_wood', WOOD)
    P, I, u, v = nautilus(1.9, 2.4, 3.0, .5, 200, 30); g.add(outward(P, I), 'nacre', mixc(lch(.93, .03, 60), lch(.82, .08, 10), .6 * (np.sin(u * 60) > .3)), M=np.c_[rot([0, 1, 0], 90) @ rot([0, 0, 1], -30), b0 + [0, 1.4, 1.2]])                                     # 船首の飾り：真珠の巻貝
    return g
def column(sd, H=1.0, broken=False):
    """巨大列柱：高さ1。溝24本、蓮のように開く柱頭、欠けと付着物"""
    rg = np.random.default_rng(sd); P, I = lathe([(.110, -.04), (.110, .012), (.100, .02), (.106, .035), (.088, .05), (.080, .07), (.082, .30), (.074, .62), (.066, .86), (.072, .875), (.066, .89), (.080, .93), (.118, .975), (.124, .985), (.124, 1.0), (.0, 1.0)], 144, sub=170, mod=lambda a, k: 1 - .050 * np.abs(np.cos(12 * a)) ** .5 * ss(.14, .17, k) * ss(.80, .77, k) + .035 * np.cos(12 * a) * ss(.84, .92, k)); y = P[:, 1].copy()
    if broken: cut = .52 + .10 * fbm(P * [1, 0, 1], 9, 3, sd).astype(float) + .5 * P[:, 0]; k = y > cut; P[k] = np.stack([P[k, 0] * .9, cut[k] - .02 * (y[k] > .9), P[k, 2] * .9], 1); P[(y > .95)] = P[(y > .95)] * [.3, 1, .3]
    P, I = outward(P, I); N = normals(P, I).astype(float); n = fbm(P, 14, 4, sd).astype(float); chip = ss(.16, .30, fbm(P, 7, 3, sd + 3).astype(float)); P = P + N * (.004 * n - .010 * chip)[:, None]; C = tone(P, (.86, .034, 60), .03, .010, 12, 9, sd); C = mixc(C, lch(.76, .060, 175), .6 * ss(.05, .3, n + .5 * (1 - 2 * y))); C = mixc(C, lch(.80, .06, 330), .5 * chip); g = Geo().add((P, I), 'chalk', C); g.add(box(.25, .035, .25, .006), 'chalk', (.82, .035, 50), M=TRS([0, -.045, 0]));
    if not broken: g.add(box(.27, .035, .27, .006), 'chalk', (.88, .03, 60), M=TRS([0, 1.0, 0]))
    return g
def hut(sd, c):
    """灯の村の家：巻き貝の屋根の小さな丸家。高さおよそ 6m"""
    g = Geo(); P, I = lathe([(2.3, -.8), (2.35, 0), (2.1, .3), (2.2, 1.6), (1.95, 2.8), (2.3, 3.0), (2.3, 3.2)], 40, sub=30); g.add((P, I), 'pearl', tone(P, (.90, .035, 50), .02, .01, 8, .5, sd)); P, I, u, v = spire(5.0, 2.35, 9, .42, 0, 230, 14); g.add(outward(P + [0, 3.0, 0], I), 'pearl', mixc(lch(*c), lch(.92, .04, 60), .6 * (np.sin(v * 6.28) * .5 + .5)))
    for k in range(5): a = 72 * k + 12; A = arch(.8, 1.35, .5, 'round', 12); g.add(extrude(A[1:-1, :2], .10), 'lamp' if k % 2 == 0 else 'window', None, M=np.c_[(rot([0, 1, 0], a) @ np.stack([[1, 0, 0], [0, 0, 1.], [0, 1, 0]], 1)), rot([0, 1, 0], a) @ np.array([0, .75, 2.10])]); P, I = sweep(A, circle(.09, 6), up=(0, 0, 1)); g.add((P, I), 'gold', None, M=np.c_[rot([0, 1, 0], a), rot([0, 1, 0], a) @ np.array([0, .75, 2.18])])
    return g
def build():
    nb.set_num_threads(1); s = Stage('far'); b = s.b; rg = np.random.default_rng(909); plants(b); coral_parts(b); rock_parts(b); b.mat('s6_wood', col=W, rough=.62, f0=.03, sheen=[.05, .04, .05]); b.mat('s6_sail', col=W, rough=.50, f0=.03, trans=.55, trans_col=lcl(.96, .03, 330), sheen=[.08, .07, .09])
    # ---- 稜線：全景の右、都市の向こうの空に載る棚
    c = unscreen(975, 424, 790.); yaw = np.degrees(np.arctan2(*(EYE - c)[[0, 2]])); gy = 14.; P, I, C, tp = ridge(); b.part('稜線', Geo().add((P, I), 's6_rock', mixc(C, lch(.76, .045, 275), np.full(len(C), .08))).save('s6_ridge', deg=46)); M0 = TRS([c[0], gy, c[2]], yaw); b.put('稜線', M0); from scipy.spatial import cKDTree; PT = P[tp > .3]; KT = cKDTree(PT[:, [0, 2]]); hat = lambda x, z: PT[KT.query(np.stack([np.atleast_1d(x), np.atleast_1d(z)], 1), 5)[1], 1].mean(1)
    # ---- 目玉：珊瑚に抱かれた帆船。少し傾いて棚に身を預ける
    g = ship(); b.part('帆船', g.save('s6_ship', deg=40)); R = rot([0, 1, 0], 62) @ rot([0, 0, 1], 9) @ rot([1, 0, 0], -4); k = 1.22; ox, oz = 34., 8.; MS = mul(M0, np.c_[R * k, [ox, float(hat(ox, oz)[0]) - 2.6, oz]]); b.put('帆船', MS); V, F, *_ = g.arrays(); w = ((V[:, 1] < 9) & (np.abs(V[:, 0]) > 1)) + .25 * (V[:, 1] < 20); p, N, _ = on_mesh(V, F, 230, 3, w + 1e-9); N = N * np.sign(N[:, :1] * p[:, :1] + 1e-9); names = ['枝0', '枝1', '枝2', '卓1', '扇0', '扇1', '管0', 'あおさ1', '羽藻0', '羽藻1']; T = TRSn(p, rg.uniform(0, 360, len(p)), 1.9 * np.exp(rg.normal(0, .35, len(p))), norm(N * .7 + [0, .7, 0])); q = rg.integers(0, len(names), len(p)); [b.put(n, mul(MS[None], T[q == i]), np.exp(rg.normal(0, .08, ((q == i).sum(), 3)))) for i, n in enumerate(names)]
    # ---- 列柱：稜線を左へ段々に下りる巨大な遺跡。所々折れ、冠木が残る
    for i in range(3): b.part(f'巨柱{i}', column(40 + i, broken=i == 2).save(f's6_col{i}', deg=45))
    b.part('冠木', Geo().add(box(1, .16, .30, .012), 'chalk', (.86, .035, 58)).add(box(1.03, .05, .36, .01), 'chalk', (.90, .03, 62), M=TRS([0, .16, 0])).save('s6_lintel')); xs = np.r_[np.linspace(-161, -112, 6), np.linspace(-92, 6, 8)]; hh = 27.; st = []      # 冠木の残る六柱二列は、全景で大聖堂(横.752〜)の左の空へ抜ける所だけ。塔の裏に入る残りは折れ柱
    for r, z in enumerate((-14., 12.)):
        for i, x in enumerate(xs):
            bro = i > 5 or (r, i) in ((0, 2),); y = float(hat(x, z)[0]) - 1.; st.append((r, i, x, y, z, bro)); b.put('巨柱2' if bro else f'巨柱{rg.integers(2)}', mul(M0, TRS([x, y, z], rg.uniform(0, 360), hh)), np.exp(rg.normal(0, .04, 3)))
    for (r, i, x, y, z, bro), (r2, i2, x2, y2, z2, bro2) in zip(st[:-1], st[1:]):
        if r == r2 and not bro and not bro2 and i2 == i + 1 and abs(y - y2) < 5: b.put('冠木', mul(M0, np.c_[rot([0, 0, 1], np.degrees(np.arctan2(y2 - y, x2 - x))) * np.array([np.hypot(x2 - x, y2 - y) * 1.0, 22, 22]), [(x + x2) / 2, (y + y2) / 2 + hh * 1.034, z]]))
    for i in range(26): x, z = rg.uniform(-150, 20), rg.uniform(-26, 26); b.put(f'転石{rg.integers(3)}', mul(M0, TRS([x, float(hat(x, z)[0]) - .4, z], rg.uniform(0, 360), rg.uniform(1.5, 4.5))))   # 崩れた柱の塊
    # ---- 棚の縁：岩の露頭と着生（全景に写る手前の縁に寄せる）。ほかの乱数を動かさないよう、種は別に持つ
    r2 = np.random.default_rng(6464); ex = r2.uniform(-150, 150, 900); ez = np.array([PT[(np.abs(PT[:, 0] - x) < 2.5), 2].max() if (np.abs(PT[:, 0] - x) < 2.5).any() else 0. for x in ex]); ez = ez - np.abs(r2.normal(0, 5.5, 900)) - 1.; p = np.stack([ex, hat(ex, ez), ez], 1); far_ = np.hypot(ex - ox, (ez - oz) * 1.6) > 24; g_ = fbm(p * [1, 0, 1], 1 / 14., 3, 66).astype(float) > -.06; p = p[far_ & g_]; u = r2.random(len(p)); cv = [c[0] for c in COVER]; pr = np.array([c[2] for c in COVER]); q = r2.choice(len(COVER), len(p), p=pr / pr.sum())
    for nm in ('角0', '角1', '棚0', '棚2'): m = (u < .30) & (r2.integers(0, 4, len(p)) == ('角0', '角1', '棚0', '棚2').index(nm)); k_ = np.clip(r2.lognormal(.75, .40, m.sum()), 1.1, 4.2); b.put(nm, mul(M0[None], TRSn(p[m] - [0, .25, 0] * k_[:, None], r2.uniform(0, 360, m.sum()), k_, norm(np.c_[r2.normal(0, .10, m.sum()), np.ones(m.sum()), r2.normal(0, .10, m.sum())]))), np.asarray(lch(np.full(m.sum(), .80), np.full(m.sum(), .055), r2.choice([300., 45., 258., 326.], m.sum()))))
    for i in np.unique(q[u >= .30]): m = (u >= .30) & (q == i); b.put(cv[i], mul(M0[None], TRSn(p[m] - [0, .1, 0], r2.uniform(0, 360, m.sum()), COVER[i][1] * np.clip(r2.lognormal(1.05, .35, m.sum()), 1.6, 5.), np.tile([0., 1, 0], (m.sum(), 1)))), np.exp(r2.normal(0, .08, (m.sum(), 3))))
    # ---- 海山の峰：四方の遠景に尖峰の束。全景では宮殿と帯の間の空に淡く立つ
    for i in range(2): P, I, C, tp = peak(38, fine=True) if i else horn(); b.part(f'峰{i}', Geo().add((P, I), 's6_rock', bluish(C, .42) if i else bluish(C, .42) * tp[:, None]).save(f's6_peak{i}', deg=42)); globals()[f'_pf{i}'] = (P, I)      # 峰0 は horn（谷ほど暗く塗る）。家の席は描く網の上で選ぶ
    L = [(700, 1180, .80, 0), (752, 1120, .56, 1), (806, 1240, .66, 0), (862, 1100, .42, 1), (636, 1290, .74, 1), (1092, 1010, .66, 0), (548, 1330, .78, 0)]; pk = [(unscreen(x, 424, d), k, i) for x, d, k, i in L]
    for a in np.r_[np.linspace(48, 325, 17)]: d = rg.uniform(560, 900); q = np.array([np.sin(np.radians(a)), -np.cos(np.radians(a))]) * d; pk.append((np.array([q[0], 0, q[1] - 40]), rg.uniform(.45, .95), int(rg.integers(2))))
    sub = []                                                                              # 一つの海山＝主峰＋肩に寄り添う脇の峰（大・中・小）
    for p, k, i in pk:
        sub.append((p, k, i)); a0 = rg.uniform(0, 360)
        for j, r in enumerate((.62, .44, .33, .24)): a = np.radians(a0 + 137 * j + rg.uniform(-20, 20)); sub.append((p + np.array([np.sin(a), 0, np.cos(a)]) * k * 200 * (.24 + .10 * j) * rg.uniform(.9, 1.2), k * r * rg.uniform(.85, 1.15), int(rg.integers(2))))
    pk = [(p, k, i) for p, k, i in sub if abs(p[0]) < 975 and -1375 < p[2] < 475]; HM = []
    for p, k, i in pk:
        M = TRS([p[0], float(ground(p[0], p[2])) - 14 * k - 2, p[2]], rg.uniform(0, 360), np.array([1., rg.uniform(.9, 1.2), 1.]) * k); M = settle(f's6_peak{i}', M, 1.5); t3 = np.exp(rg.normal(0, .03, 3)); W_ = xf(rim(f's6_peak{i}'), M)
        if occ(W_[:, 0], W_[:, 2]).any(): continue                                          # 裾が町へ掛かる峰は置かない
        b.put(f'峰{i}', M, t3); HM.append((M, i, k))
    # ---- 中腹の灯の村：峰の緩い肩に家が身を寄せる
    for i, c_ in enumerate(((.80, .09, 15), (.80, .08, 200), (.84, .09, 70))): b.part(f'灯家{i}', hut(i, c_).save(f's6_hut{i}', deg=40))
    b.part('村の台', *b.parts['転石1']); nh = 0; SP = []
    for M, i, k in sorted(HM[:35], key=lambda q: -q[2])[:9] + HM[35::11]:
        P, I = globals()[f'_pf{i}']; N = normals(P, I); f = (P[:, 1] > 18) & (P[:, 1] < 120); Wp = xf(P, M); Nw = N @ M[:, :3].T; face = ((EYE - Wp) * Nw).sum(1) > 0; w = f * face * ss(.10, .5, N[:, 1]) * ss(-.15, .22, fbm(P, 1 / 26., 2, 5)); p, sp_ = seats(P, I, M, 34, 11 + nh, w + 1e-12); SP.append(sp_); q = xf(p, M) - [0, .8, 0]; T = TRSn(q, rg.uniform(0, 360, len(p)), rg.uniform(.8, 1.35, len(p))); [b.put(f'灯家{j}', T[j::3]) for j in range(3)]; hy = np.clip(sp_ * .55 + 1.2, 2.2, 7.) / .62; a_ = hash1(p[:, 0] * 91.7, 3) * 6.283; X_ = np.stack([np.cos(a_), 0 * a_, np.sin(a_)], 1) * 4.6; Z_ = np.stack([-np.sin(a_), 0 * a_, np.cos(a_)], 1) * 4.6; b.put('村の台', np.stack([X_, np.array([0, 1., 0]) * hy[:, None], Z_, q + [0, -.10, 0] - np.array([0, .62, 0]) * hy[:, None]], -1), np.array([.80, .92, 1.12])); nh += len(p)
    # ---- 遠い礁：稜線の裾と遠野に岩群と昆布
    for i in range(70):
        a, d = rg.uniform(0, 360), rg.uniform(430, 860); x, z = np.sin(np.radians(a)) * d, -60 - np.cos(np.radians(a)) * d
        if abs(x) > 950 or not -1350 < z < 450 or min(np.hypot(x - 165, z + 330) / 190, np.hypot(x + 170, z + 400) / 165) < 1.8: continue
        put_rock(b, rg, f'{rg.choice(["岩柱0", "岩柱1", "岩柱2", "天然橋0", "段礁0", "段礁2"])}', x, z, rg.uniform(1.2, 3.4), rg.uniform(0, 360), .8, cover=.6)
    print('  村の家', nh, '峰', len(HM), '家', sum(len(x) for x in SP), '家の足元の高低差 中央値と最大', np.round([np.median(np.concatenate(SP)), np.concatenate(SP).max()], 1)); s.save()
if __name__ == '__main__': build(); merge(['seabed', 'swim', 'forest', 'far']).write()

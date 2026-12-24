"""6b 岩と礁の部品：浸食された岩柱・天然橋・段丘の礁・転石。層理（硬い層が張り出す）と割れ目を頂点で彫り、上面に砂と藻と珊瑚。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.s6_sea.common import *
import numba as nb
from world.s6_sea.plants import mixc, balls
def ledge(u, sd): f = u % 1; return ss(0, .20, f) * ss(1.0, .84, f) * (.45 + .55 * (.5 + .5 * np.sin(np.floor(u) * 12.9898 + sd)))
def carve(P, I, sd, amp=1.0, T=1.7, cr2=1.):
    """層理・割れ目・風化で面を彫り、色を塗る。戻り値 (P, I, 色, 上面の度合い)"""
    N = normals(P, I).astype(float); f = lambda k, o, s, r=False: fbm(P, k, o, s + sd, r).astype(float); y = P[:, 1] + .55 * f(1 / 7., 3, 1) + .06 * P[:, 0]; st = .60 * ledge(y / T, sd) + .28 * ledge(y / (T * .31), sd + 2) + .12 * ledge(y / (T * .11), sd + 4); ck = cell(P * [1, .38, 1], .55 / amp, 5 + sd); cr = ss(.11, .0, ck[:, 1] - ck[:, 0]); ck2 = cell(P * [1, .5, 1], 2.3 / amp, 6 + sd); cr2 = cr2 * ss(.10, .0, ck2[:, 1] - ck2[:, 0]); side = np.hypot(N[:, 0], N[:, 2]); H = norm(N * [1, .25, 1]); d = amp * ((st - .45) * .62 * side + .50 * f(1 / 3.2, 4, 7) + .11 * f(1 / .7, 4, 8) - .34 * cr * side - .07 * cr2); Q = P + H * d[:, None]
    M = normals(Q, I).astype(float); top = ss(.45, .80, M[:, 1]); a, b, c = f(1 / 5., 3, 11), f(1 / 16., 3, 12), f(1 / .8, 3, 13); n = len(P); v = lambda L, C, h: lch(np.clip(L, .2, .95), np.maximum(C, .014), h); C = v(.735 + .12 * (st - .5) + .06 * c + .04 * a, .042 + .012 * a, 318 + 60 * b + 26 * np.sin(y / T * 1.9)); C = mixc(C, v(.86 + .03 * c, .050, 34 + 36 * a), .70 * ss(.48, .85, st) * side); C = mixc(C, v(.52, .055, 300 + 0 * a), .55 * np.maximum(cr * side, .5 * cr2)); C = mixc(C, v(.76 + .06 * c, .065 + .02 * a, 170 + 50 * a), .60 * ss(.0, .30, f(1 / 2.4, 4, 14) + .30 * M[:, 1])); C = mixc(C, v(.80 + .05 * c, .085, 8 + 40 * b), .55 * ss(.16, .34, f(1 / 1.3, 4, 15)) * ss(-.3, .4, M[:, 1])); C = mixc(C, v(.90 + .02 * c, .045, 52 + 0 * a), .85 * top * ss(-.12, .18, c + .5 * a)); C = C * (.80 + .20 * ss(-.7, .3, M[:, 1]))[:, None]; return Q, I, C, top
def stack(sd, H=14., R=3.6, waist=.55, lean=.08, nu=176, nv=196):
    """岩柱：足元が削れて細く、頂に硬い層の笠を載せる"""
    rg = np.random.default_rng(sd); v = np.linspace(0, 1, nv); r = R * np.interp(v, [0, .08, .28, .48, .62, .72, .82, .93, 1], [1.45, 1.15, waist + .18, waist, waist + .10, .80, 1.10, .98, .02]) ; r = gaussian_filter(r, nv / 60, mode='nearest'); r[-1] = .01; yy = H * np.interp(v, [0, .9, 1], [-.08, .985, 1.0])
    a = np.arange(nu) * 2 * np.pi / nu; A, V = np.meshgrid(a, np.arange(nv), indexing='ij'); q = np.stack([np.sin(A) * 1.3, V / nv * 4, np.cos(A) * 1.3], -1).reshape(-1, 3); k = (1 + .55 * fbm(q, 1.0, 3, sd)).reshape(A.shape); X = np.stack([np.sin(A) * r[V] * k + lean * H * (V / nv) ** 1.6, yy[V], np.cos(A) * r[V] * k * .86], -1).reshape(-1, 3); return carve(X, tri_grid(nu, nv, True)[:, ::-1], sd, .9, H / 8)
def arch_rock(sd, W=15., H=11., nu=310, nv=128):
    """天然橋：太さの違う両脚と、薄くなった梁"""
    t = np.linspace(0, 1, nu); th = np.pi * t; X = np.stack([-np.cos(th) * W / 2 * (1 + .10 * np.sin(th)), np.sin(th) ** .72 * H - 1.2 * np.cos(th * 2) - .2, 1.1 * np.sin(th * 1.6 + sd)], 1); X[:, 1] = np.where(t < .04, X[:, 1] - (0.04 - t) * 40, np.where(t > .96, X[:, 1] - (t - .96) * 40, X[:, 1])); R = np.interp(t, [0, .10, .30, .50, .66, .88, 1], [3.4, 2.7, 1.8, 1.25, 1.55, 2.2, 2.9]); P, I = sweep(X, circle(1.0, nv), up=(0, 0, 1), scale=np.stack([R, R * .9], 1)); m = fbm(P, 1 / 3.6, 3, sd).astype(float); N = normals(P, I).astype(float); return carve(P + N * (m * 1.1)[:, None], I, sd, .85, 1.5)
def weld(P, I, nu, nv, end=True):
    """周回の網(nu×nv)の端の輪を、平均の一点へ溶接して閉じる（つぶれた三角は捨てる）"""
    j = np.arange(nu) * nv + (nv - 1 if end else 0); P = P.copy(); P[j] = P[j].mean(0); m = np.arange(len(P)); m[j] = j[0]; I = m[I]; I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 2] != I[:, 0])]; u, I = np.unique(I, return_inverse=True); return P[u], I.reshape(-1, 3)
@nb.njit(cache=True)
def drop(P, I, X, Z):
    """網の (x,z) でのいちばん高い所（当たらなければ -1e9）"""
    H = np.full(len(X), -1e9)
    for f in range(len(I)):
        a, b, d = P[I[f, 0]], P[I[f, 1]], P[I[f, 2]]; e = (b[0] - a[0]) * (d[2] - a[2]) - (d[0] - a[0]) * (b[2] - a[2])
        if abs(e) < 1e-12: continue
        for q in range(len(X)):
            u = ((X[q] - a[0]) * (d[2] - a[2]) - (d[0] - a[0]) * (Z[q] - a[2])) / e; v = ((b[0] - a[0]) * (Z[q] - a[2]) - (X[q] - a[0]) * (b[2] - a[2])) / e
            if u >= 0 and v >= 0 and u + v <= 1: H[q] = max(H[q], a[1] + u * (b[1] - a[1]) + v * (d[1] - a[1]))
    return H
def terrace(sd, R=9., H=3.6, steps=4, nu=224, nv=150, closed=True):
    """段丘状の礁：水平の硬い層が棚になり、棚に珊瑚と砂がたまる。最上段の棚は中心まで続け、起伏は (x,z) だけで決めて（放射状の筋を作らずに）一点へ閉じる。closed=False は覆いの席を決める元の形"""
    if closed:
        a = np.arange(nu) * 2 * np.pi / nu; v = np.linspace(0, 1, nv); A, V = np.meshgrid(a, v, indexing='ij'); q = np.stack([np.sin(A) * 1.6, 0 * A, np.cos(A) * 1.6], -1).reshape(-1, 3); k = (1 + .85 * fbm(q, 1.0, 4, sd)).reshape(A.shape); f = np.clip(V * steps - (steps - 1), 0, 1); rr = R * (1 - (steps - 1 + ss(.30, 1., f)) / steps * .92) - .08 * R * ss(.30, 1., f); w = ss(.34, .56, f)
        X, I, C, top = _ter(sd, R, H, steps, nu, nv); X = X.reshape(nu, nv, 3); C = C.reshape(nu, nv, 3); qx, qz = np.sin(A) * rr * k, np.cos(A) * rr * k * .72; G = np.stack([qx, 0 * qx, qz], -1).reshape(-1, 3); g = lambda s_, o, t: fbm(G, s_, o, t + sd).astype(float).reshape(A.shape); ck = cell(G + (.25 * fbm(G, 1 / .9, 3, 3 + sd).astype(float))[:, None] * [1, 0, 1], 1 / 1.35, 21 + sd); jo = ss(.09, .0, ck[:, 1] - ck[:, 0]).reshape(A.shape); pl = ck[:, 2].reshape(A.shape)
        ring = X[:, int(np.argmax(f[0] > .34)), 1].mean(); y = ring + .10 + .16 * g(1 / 2.6, 3, 31) + .05 * g(1 / .55, 4, 32) + .15 * (pl - .5) - .09 * jo; X = X * (1 - w[..., None]) + np.stack([qx, y, qz], -1) * w[..., None]
        cc = lch(np.clip(.80 + .07 * g(1 / 1.1, 3, 33) + .08 * (pl - .5) - .20 * jo, .4, .93).ravel(), .046 + 0 * jo.ravel(), (330 + 75 * g(1 / 3., 3, 34)).ravel()).reshape(nu, nv, 3); s_ = lch(.90 + 0 * jo.ravel(), .045 + 0 * jo.ravel(), 52 + 0 * jo.ravel()).reshape(nu, nv, 3); m = .6 * ss(-.04, .20, g(1 / 1.7, 3, 35) + .10)[..., None]; C = C * (1 - w[..., None]) + (cc * (1 - m) + s_ * m) * w[..., None]
        P, J = weld(np.concatenate([X.reshape(-1, 3), C.reshape(-1, 3)], 1), I, nu, nv); return P[:, :3], J, P[:, 3:], ss(.45, .8, -normals(P[:, :3], J)[:, 1].astype(float))
    return _ter(sd, R, H, steps, nu, nv)
def _ter(sd, R, H, steps, nu, nv):
    a = np.arange(nu) * 2 * np.pi / nu; v = np.linspace(0, 1, nv); A, V = np.meshgrid(a, v, indexing='ij'); q = np.stack([np.sin(A) * 1.6, 0 * A, np.cos(A) * 1.6], -1).reshape(-1, 3); k = (1 + .85 * fbm(q, 1.0, 4, sd)).reshape(A.shape); u = V * steps; f = u % 1; yy = H * ((np.floor(u) + ss(.0, .30, f)) / steps) ** .9 - .7 * (1 - ss(0, .08, V)); rr = R * (1 - (np.floor(u) + ss(.30, 1.0, f)) / steps * .92); rr = rr + .16 * R / steps * np.sin(np.pi * np.clip(f / .30, 0, 1)) ; X = np.stack([np.sin(A) * rr * k, np.where(V > .999, H, yy), np.cos(A) * rr * k * .72], -1).reshape(-1, 3); return carve(X, tri_grid(nu, nv, True)[:, ::-1], sd, .42, .9)
def cube_dirs(n):
    """立方体の面から作る球の格子：極が無いので、上面に放射状の筋が出ない。戻り値 (方向, 三角)"""
    u = np.tan(np.linspace(-1, 1, n + 1) * np.pi / 4); A, B = np.meshgrid(u, u, indexing='ij'); o = np.ones_like(A); F = [(o, A, B), (-o, B, A), (B, o, A), (A, -o, B), (A, B, o), (B, A, -o)]; P = np.concatenate([norm(np.stack(f, -1).reshape(-1, 3)) for f in F]); I = np.concatenate([tri_grid(n + 1, n + 1) + k * (n + 1) ** 2 for k in range(6)]); _, a, b = np.unique(np.round(P, 6), axis=0, return_index=True, return_inverse=True); P = P[a]; I = b.ravel()[I]; f = P[I[:, 0]]; m = (np.cross(P[I[:, 1]] - f, P[I[:, 2]] - f) * f).sum(1) < 0; I[m] = I[m][:, ::-1]; return P, I
def chunk(sd, size, n=66, sides=7, chips=3, T=.30, out=.16, bev=26.):
    """節理で割れた岩：向きのばらつく割れ面で切り出し（角が立つ）、硬い層と軟らかい層で出入りさせ、上面は欠けて段になる。size=(幅, 高さ, 奥行き) の半分"""
    rg = np.random.default_rng(700 + sd); D, I = cube_dirs(n); a = np.arange(sides) * 2 * np.pi / sides + rg.normal(0, .28, sides); N = [np.stack([np.cos(a), rg.normal(.03, .15, sides), np.sin(a)], 1)]; h = [rg.uniform(.66, 1.0, sides)]; N.append([[rg.normal(0, .13), 1, rg.normal(0, .13)], [rg.normal(0, .1), -1, rg.normal(0, .1)]]); h.append([.80, .95]); c = norm(rg.normal(0, 1, (6, 3)) * [1, .7, 1]); N.append(c); h.append(rg.uniform(.84, 1.02, 6)); N, h = norm(np.concatenate(N)), np.concatenate(h)
    r = -np.log(np.exp(-bev * np.where(D @ N.T > .04, h / np.maximum(D @ N.T, .04), 9.)).sum(1)) / bev; P = D * r[:, None]; e = np.sort(np.r_[-1.2, rg.uniform(-.8, .8, max(2, int(1.7 / T)))]); o = rg.uniform(-1, .35, len(e)); wob = .10 * fbm(P, 1.4, 3, sd).astype(float); k = np.clip(np.searchsorted(e, P[:, 1] + wob) - 1, 0, len(e) - 1); sd_ = ss(.95, .6, np.abs(P[:, 1] + 0) / max(.80, 1e-6)); P[:, [0, 2]] *= (1 + out * o[k] * sd_)[:, None]
    for j in range(chips):                                                                # 上面の欠け：割れ面の向こう側が一段落ちる
        q = rg.uniform(0, 6.28); lv, of = .62 - .30 * j - rg.uniform(0, .12), rg.uniform(.10, .42) + .16 * j; w = ss(-.11, .10, P[:, 0] * np.cos(q) + P[:, 2] * np.sin(q) - of + .16 * fbm(P * [1, 0, 1], 2.6, 4, sd + j).astype(float)); lv = lv + .09 * fbm(P * [1, 0, 1], 2.6, 4, sd + 9 + j).astype(float); P[:, 1] = np.where(P[:, 1] > lv, P[:, 1] * (1 - w) + lv * w, P[:, 1])
    up = ss(.25, .6, P[:, 1]); g = cell(P * [1, .4, 1], 2.1, sd + 20); P[:, 1] += up * (.10 * fbm(P * [1, 0, 1], 2.4, 4, sd + 21).astype(float) + .16 * (g[:, 2] - .6) - .07 * ss(.10, .0, g[:, 1] - g[:, 0]))      # 上面は小さな割れ板が不揃いに並ぶ
    P = P * np.asarray(size, float); s_ = float(np.cbrt(np.prod(size))); Q, I, C, top = carve(P / s_, I, sd, .085, .26, cr2=.6); L = np.array([.90, .85, .93, .87, .91, .83, .92])[k % 7]; C = mixc(C * 1.12, lch(L, .030, 50 + 0 * L), .70 - .28 * top); return Q * s_, I, C, top                  # 地は淡い貝クリーム。色は置く場所の地層の札を掛けて決める
def shelves(): return [('棚0', chunk(3, (1.15, .40, .78))), ('棚1', chunk(8, (1.10, .38, .74), sides=6, chips=4, T=.42)), ('棚2', chunk(13, (1.0, .52, .80), sides=8)), ('角0', chunk(21, (.80, .72, .74), sides=5, chips=2, T=.5, out=.09)), ('角1', chunk(27, (.95, .62, .70), sides=6, T=.36, out=.12)), ('控0', chunk(33, (.62, 1.30, .70), sides=6, chips=1, T=.34, out=.20)), ('控1', chunk(38, (.76, 1.10, .66), chips=2, T=.24, out=.17))]
PW, PH = 1.3, 1.0
def panel(sd, nu=100):
    """壁に埋める岩板：幅 2.6m・高さ 2m の崖の一切れ。厚さのまちまちな層が水平の段になり、縦の割れ目が層ごとに食い違う。周りは不規則に壁の中へ沈む。+z が壁の外。面は後で壁の傾きに合わせて剪断する"""
    rg = np.random.default_rng(3300 + sd); s = np.linspace(-PW, PW, nu); e = [-PH]
    while e[-1] < PH: e.append(e[-1] + float(np.clip(rg.lognormal(-1.55, .55), .09, .46)))
    e = np.array(e); e = -PH + (e + PH) * 2 * PH / (e[-1] + PH); Y, D, K, J = [], [], [], []
    for i in range(len(e) - 1):
        T = e[i + 1] - e[i]; cut = np.cumsum(np.r_[-PW - rg.uniform(0, .9), np.clip(rg.lognormal(-.45, .65, 14), .16, 1.9)]); inc = rg.normal(0, .55, 15); lay = rg.uniform(-.15, .17); dep = rg.normal(0, .07, 40) - .20 * (rg.random(40) < .16); tl = rg.normal(0, .16, 40); wv = .07 * fbm(np.stack([s, 0 * s + i * 9., 0 * s], 1), 1 / .55, 4, sd).astype(float); lo_ = .05 * fbm(np.stack([s, 0 * s + i * 5., 0 * s], 1), 1 / .7, 4, sd + 71).astype(float)      # 割れ目は傾き、幅はまちまち、塊の面も少し振れ、所々は抜け落ちる
        for t in np.r_[0., .07, np.linspace(0, 1, int(np.clip(T / .06, 3, 8)))[1:-1], .93, 1.]: ct = cut + inc * (t - .5) * T; bl = np.searchsorted(ct, s); dj = np.abs(s[:, None] - ct).min(1); jo = np.exp(-(dj / .024) ** 2); pu = lay + dep[bl] + tl[bl] * (s - ct[np.clip(bl, 0, 14)]); Y.append(np.full(nu, e[i] + T * t) + .06 * fbm(np.stack([s, 0 * s, 0 * s], 1), 1 / 1.1, 3, sd + 70).astype(float) + lo_ * min(t, 1 - t) * 2 * .8); D.append(pu + wv - .11 * jo + .48 * (e[i] + T * t - (e[i] + e[i + 1]) / 2) - (.030 if t in (0., 1.) else 0.)); K.append(np.full(nu, i)); J.append(jo)
    Y, D, K, J = (np.array(q).T for q in (Y, D, K, J)); n = Y.shape[1]; S_ = np.repeat(s[:, None], n, 1); G = np.stack([S_, Y, 0 * Y], -1).reshape(-1, 3); r = ((np.abs(S_) / PW) ** 2.6 + (np.abs(Y) / PH) ** 2.6) ** (1 / 2.6) + .20 * fbm(G, 1 / .6, 4, sd + 5).astype(float).reshape(Y.shape); D = D - .85 * ss(.70, 1.0, r) + .045 * fbm(G, 1 / .22, 4, sd + 6).astype(float).reshape(Y.shape); P = np.stack([S_, Y, D], -1).reshape(-1, 3); I = tri_grid(nu, n); f = P[I[:, 0]]; I = I if np.cross(P[I[:, 1]] - f, P[I[:, 2]] - f)[:, 2].sum() > 0 else I[:, ::-1]
    Q, I, C, top = carve(P / .8, I, sd, .030, .26, cr2=.5); L = np.array([.92, .83, .90, .79, .93, .86, .81])[K.ravel() % 7]; C = mixc(C * 1.10, lch(L, .032 + 0 * L, 50 + 0 * L), .72 - .34 * top); return Q * .8, I, C * (1 - .42 * np.clip(J.ravel(), 0, 1))[:, None], top
def boulder(sd, R=1.0, nu=120, nv=70):
    U = np.arange(nu) / nu; V = np.linspace(0, 1, nv); U, V = np.meshgrid(U, V, indexing='ij'); D = np.stack([np.sin(np.pi * V) * np.sin(2 * np.pi * U), np.cos(np.pi * V), np.sin(np.pi * V) * np.cos(2 * np.pi * U)], -1).reshape(-1, 3); c = cell(D * 1.0, .95, sd); k = 1 + .55 * fbm(D, 1.1, 3, sd).astype(float) - .30 * ss(.5, .0, c[:, 1] - c[:, 0]) * 0 - .22 * c[:, 0]; P = D * [1.15, .72, .95] * (k * R)[:, None]; return carve(P, tri_grid(nu, nv, True), sd, .16 * R, .5 * R)
def under(P, I, k, rows=3):
    """底の無い椀・半球を閉じる：いちばん長い開いた縁から、下へすぼまる底（深さ＝縁の半径の k 倍）を張る"""
    J = np.unique(np.round(P, 5), axis=0, return_inverse=True)[1].ravel()[I]; J = J[(J[:, 0] != J[:, 1]) & (J[:, 1] != J[:, 2]) & (J[:, 2] != J[:, 0])]; U = np.unique(np.round(P, 5), axis=0); E = np.concatenate([J[:, [0, 1]], J[:, [1, 2]], J[:, [2, 0]]]); q = np.sort(E, 1); _, inv, c = np.unique(q[:, 0] * len(U) + q[:, 1], return_inverse=True, return_counts=True); nx = {int(a): int(b) for a, b in E[c[inv.ravel()] == 1]}; best = []
    while nx:
        a = next(iter(nx)); L = []
        while a in nx: L.append(a); a = nx.pop(a)
        best = L if len(L) > len(best) else best
    R = U[best]; o = R.mean(0); rad = np.hypot(*(R - o)[:, [0, 2]].T).mean(); n = len(R); t = np.linspace(0, 1, rows + 1)[:-1]; Q = np.concatenate([o + (R - o) * [np.cos(a * np.pi / 2)] * 3 - [0, np.sin(a * np.pi / 2) * k * rad, 0] for a in t] + [(o - [0, k * rad, 0])[None]]); i = np.arange(n); j = (i + 1) % n; F = [np.concatenate([np.stack([a * n + j, a * n + i, a * n + n + i], 1), np.stack([a * n + j, a * n + n + i, a * n + n + j], 1)]) for a in range(rows - 1)] + [np.stack([(rows - 1) * n + j, (rows - 1) * n + i, 0 * i + rows * n], 1)]; return Q, np.concatenate(F)
def coral_parts(b):
    """礁に載せる小さな珊瑚（岩の上に密に撒くので軽く、輪郭で見せる）"""
    pass
    for i, (c0, c1, sp, L, n) in enumerate((((.74, .150, 20), (.93, .05, 40), (22, 44), .20, (2, 3)), ((.72, .125, 340), (.93, .045, 340), (16, 34), .24, (2, 3)), ((.80, .105, 75), (.95, .04, 85), (26, 50), .17, (3, 4)))):
        r_ = np.random.default_rng(80 + i); br = []
        for q in range(4): br += branch(r_, (r_.normal(0, .07), -.03, r_.normal(0, .07)), (r_.normal(0, .45), 1, r_.normal(0, .45)), L, .034, 3, n, sp, (.72, .9), .80, 7, .2, seg=3)
        P, I, K = tubes(br, 6); E = [q[0][-1] for q in br if q[2] >= 3]; g = Geo(); h = np.clip(P[:, 1] / P[:, 1].max(), 0, 1); g.add((P, I), 'coral', mixc(lch(*c0), lch(*c1), h ** 2)); g.add(balls(np.array(E), .021, 6, 5, 1.1), 'coral', c1); b.part(f'枝{i}', g.save(f's6_cor{i}', smooth=True))
    for i, (c0, c1) in enumerate((((.82, .065, 305), (.93, .035, 320)), ((.82, .085, 40), (.94, .04, 60)))):               # 卓珊瑚：縁の波打つ皿が段々に重なる
        r_ = np.random.default_rng(90 + i); g = Geo()
        for q in range(5): R = (.62 - .08 * q) * r_.uniform(.8, 1.1); o = np.array([r_.normal(0, .16), .16 + .15 * q, r_.normal(0, .16)]); f = lambda U, V: (lambda a, r: np.stack([np.sin(a) * r, .05 * R * np.cos(5 * a + q) * (r / R) ** 2 + .10 * (r / R) ** 2 * R - .018 * (1 - (2 * V - 1) ** 2) * np.sign(.5 - V) * -1, np.cos(a) * r], -1))(2 * np.pi * U, R * np.sin(np.pi * np.clip(V, .0, 1)) ** .6 * (1 + .07 * np.sin(7 * 2 * np.pi * U + q) + .03 * np.sin(17 * 2 * np.pi * U))); P, I = surf(f, 64, 16, cu=True); V = np.tile(np.linspace(0, 1, 16), 64); rr = np.hypot(P[:, 0], P[:, 2]) / R; g.add((P + o, I), 'coral', mixc(lch(*c0), lch(*c1), ss(.5, 1.05, rr) * .8 + .2 * (np.abs(np.sin(np.arctan2(P[:, 0], P[:, 2]) * 24)) > .6))); g.add(tube(np.array([[0, -.05, 0], o - [0, .003, 0]]), np.array([.045, .10 * R]), 9), 'coral', tuple(np.array(c0) + [.08, -.02, 0]))
        g.add(tube(np.array([[0, -.42, 0], [0, -.18, 0], [0, .02, 0]]), np.array([.085, .062, .045]), 9), 'coral', tuple(np.array(c0) + [.06, -.02, 0])); b.part(f'卓{i}', g.save(f's6_tab{i}', deg=50))      # 茎の口は皿の下で止める（上へ抜けると中心に黒い輪が出る）。縁は折り目で分ける
    for i, (c0, c1) in enumerate((((.72, .10, 145), (.90, .08, 110)), ((.80, .095, 350), (.92, .05, 30)))):              # 脳珊瑚：迷路の畝
        P, I = surf(lambda U, V: np.stack([np.sin(np.pi * .62 * V) * np.sin(2 * np.pi * U), np.cos(np.pi * .62 * V) - .25, np.sin(np.pi * .62 * V) * np.cos(2 * np.pi * U)], -1), 150, 60, cu=True); w = np.sin(fbm(P + .10 * np.stack([fbm(P, 3, 2, 8), fbm(P, 3, 2, 9), fbm(P, 3, 2, 10)], 1), 2.1, 1, 5 + i).astype(float) * 34); N = norm(P + [0, .25, 0]); g = Geo().add((P * .42 + N * (.011 * w)[:, None], I[:, ::-1] if i < 0 else I), 'coral', mixc(lch(*c0), lch(*c1), ss(-.5, .6, w))); g.add(under(P * .42 + N * (.011 * w)[:, None], I, .36), 'coral', lch(c0[0] - .10, c0[1], c0[2])); b.part(f'脳{i}', g.save(f's6_brain{i}', smooth=True))
    for i, (c0, c1) in enumerate((((.76, .125, 60), (.93, .06, 70)), ((.74, .10, 285), (.92, .05, 310)))):               # 管海綿：背丈の違う筒の群れ、口に淡い縁
        r_ = np.random.default_rng(95 + i); g = Geo()
        for q in range(7): a = r_.uniform(0, 6.28); h = r_.uniform(.35, 1.0); d = np.array([np.sin(a), 0, np.cos(a)]); P, I = lathe([(.075, -.06), (.085, .2 * h), (.10, .7 * h), (.115, h), (.105, h + .018), (.085, h), (.07, h * .75), (.0, h * .70)], 18, sub=26, mod=lambda th, k: 1 + .05 * np.sin(6 * th)); P = P + d * .10 * (1 + q * .14) + d * (np.maximum(P[:, 1:2], 0) ** 1.5) * .28; g.add((P, I), 'soft', mixc(lch(*c0), lch(*c1), ss(.6 * h, h, P[:, 1])))
        b.part(f'管{i}', g.save(f's6_sponge{i}', smooth=True))
    for i, c in enumerate(((.74, .13, 350), (.80, .11, 60))):                                                            # 扇珊瑚：養分点の陣取りで網目に広がる（糸）
        r_ = np.random.default_rng(98 + i); a = r_.uniform(-1.05, 1.05, 700); rr = np.sqrt(r_.uniform(.02, 1, 700)); A = np.stack([np.sin(a) * rr * .8, np.cos(a) * rr * 1.0, .10 * np.sin(2.5 * a) * rr], 1); X, par = colonize(A, [0, -.04, 0], .30, .055, .026, 160, i); R = pipes(X, par, .0052, 2.5, .034); br = chains(X, par, R); threads(f's6_fan{i}', br, lambda q: lch(c[0] + .14 * np.clip(q[:, 1], 0, 1), c[1], c[2])); b.part(f'扇{i}', dict(file=f's6_fan{i}', mat='coral'))
COVER = [('枝0', .75, .20), ('枝1', .85, .18), ('枝2', .7, .14), ('卓0', .95, .10), ('卓1', .9, .10), ('脳0', .8, .07), ('脳1', .7, .07), ('管0', .6, .05), ('管1', .6, .05), ('扇0', .9, .05), ('扇1', .9, .05), ('羽藻0', .8, .04), ('羽藻1', .8, .04), ('あおさ0', .9, .06), ('あおさ1', .9, .06)]
ROCKS = {}
def rock_parts(b):
    """岩の部品と、その上面に生える覆いの表（局所座標）を作る"""
    ROCKS.clear()                                                                         # 種が len(ROCKS) に依るので、同じ計算の中で二度呼ばれても同じ覆いになるように
    b.mat('s6_rock', **dict(MATS['rock'], rough=.72, sheen=[.05, .04, .05])); L = [('岩柱0', stack(3)), ('岩柱1', stack(7, 18., 3.4, .50, .10)), ('岩柱2', stack(12, 10., 4.4, .66, .04)), ('天然橋0', arch_rock(5)), ('天然橋1', arch_rock(9, 10., 8.5, 260, 116)), ('段礁0', terrace(4, closed=False)), ('段礁1', terrace(8, 7., 2.8, 3, 200, 126, False)), ('段礁2', terrace(15, 5.2, 4.4, 5, 180, 160, False)), ('転石0', boulder(2)), ('転石1', boulder(6)), ('転石2', boulder(11)), *shelves()]; rg = np.random.default_rng(70); n = {'岩': 150, '天': 210, '段': 300, '転': 9, '棚': 26, '角': 20, '控': 30}
    for nm, (P, I, C, top) in L:
        f = 's6_rk_' + {'岩柱': 'st', '天然橋': 'ar', '段礁': 'te', '転石': 'bo', '棚': 'sh', '角': 'an', '控': 'ri'}[nm[:-1]] + nm[-1]; G = (P, I, C) if nm[0] != '段' else terrace(*{'0': (4,), '1': (8, 7., 2.8, 3, 200, 126), '2': (15, 5.2, 4.4, 5, 180, 160)}[nm[-1]])[:3]; b.part(nm, Geo().add(G[:2], 's6_rock', G[2]).save(f, smooth=True));      # 段の礁は天面を閉じた形を保存し、覆いの席は元の形で選んでから載せ直す
        y0 = P[:, 1].min(); w = top * (P[:, 1] > (.9 if nm[0] not in '転棚角控' else -.1)) + .10 * (normals(P, I)[:, 1] > .05) * (P[:, 1] > (.9 if nm[0] not in '棚角控' else .0)); p, N, _ = on_mesh(P, I, n[nm[0]], 5 + len(ROCKS), w + 1e-9); N = N * np.sign((N * normals(P, I)[I[:, 0]][_]).sum(1, keepdims=True)); keep = np.ones(len(p), bool); r0 = .62 if nm[0] not in '転棚角控' else .45 if nm[0] == '転' else .20
        for i in range(1, len(p)): keep[i] = (np.linalg.norm(p[:i][keep[:i]] - p[i], axis=1) > r0 * rg.uniform(.6, 1.6)).all()
        p, N = p[keep], N[keep]
        if nm[0] == '段': h0, h1 = drop(P, I, p[:, 0].copy(), p[:, 2].copy()), drop(G[0], G[1], p[:, 0].copy(), p[:, 2].copy()); p[:, 1] += np.where((h0 > -1e8) & (h1 > -1e8) & (np.abs(p[:, 1] - h0) < .05) & (np.abs(h1 - h0) < .8), h1 - h0, 0)
        q = rg.choice(len(COVER), len(p), p=np.array([c[2] for c in COVER]) / sum(c[2] for c in COVER)); s = np.array([COVER[k][1] for k in q]) * np.exp(rg.normal(0, .28, len(p))) * (1.25 if nm[0] not in '転棚角控' else .5); ROCKS[nm] = (TRSn(p - N * .04, rg.uniform(0, 360, len(p)), s, norm(N * .55 + [0, .6, 0])), q)
def put_rock(b, rg, nm, x, z, s=1., yaw=0., sink=.3, dy=0., cover=1.0):
    """岩を据え、その上の覆いも一緒に置く"""
    M = TRS([x, float(stick(x, z)) - sink * s + dy, z], yaw, s); M = settle(b.parts[nm][0]['file'], M) if dy == 0 else M; t = np.exp(rg.normal(0, .05, 3)) * rg.uniform(.94, 1.05); b.put(nm, M, t); L, q = ROCKS[nm]; A = mul(M[None], L); k = rg.random(len(q)) < cover; A[:, :, :3] /= s ** .5
    for i in np.unique(q[k]): m = k & (q == i); b.put(COVER[i][0], A[m], np.exp(rg.normal(0, .08, (m.sum(), 3))))
    return M
if __name__ == '__main__':
    from world.s6_sea.plants import plants
    s = Stage('testrock'); t = time.time(); plants(s.b); coral_parts(s.b); print(time.time() - t); rock_parts(s.b); print(time.time() - t); rg = np.random.default_rng(1)
    for k, n in enumerate(ROCKS): put_rock(s.b, rg, n, -160 + 22 * (k % 6), 20 - 26 * (k // 6))
    s.save(); b = merge(['testrock']); b.name = 's6_t'; st = b.write(); print({k: v for k, v in st['parts'].items()})

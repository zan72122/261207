"""髪：頭皮の一点から一本ずつ育てる。櫛の流れ → 重力 → 体への接触 → 房のまとまり → 波 → ほつれ。"""
from kit import *
import field, sys
from field import samp, grad
MATS = dict(hair=dict(kind='hair', col=[1, 1, 1], beta_m=.20, beta_n=.26, tilt=2.4), gem=dict(kind='glass', rough=.0, ior=1.42, disp=.03, sig_a=[4, 1.2, .6], frost=.14), silver=dict(kind='metal', col=lcl(.90, .022, 60), rough=.22))
@nb.njit(parallel=True, cache=True)
def grow(P0, D0, lay, L, n, g, o, h, hc, up, back, side, stiff, rnd):
    m = len(P0); X = np.empty((m, n, 3))
    for i in nb.prange(m):
        p = P0[i].copy(); d = D0[i].copy(); st = L[i] / (n - 1); X[i, 0] = p
        for k in range(1, n):
            s = k * st; sd = samp(g, o, h, p[0], p[1], p[2]); gx, gy, gz = grad(g, o, h, p[0], p[1], p[2]); G = np.array([gx, gy, gz])
            tgt = lay[i] * min(1.0, s / .035); w = min(1.0, st / stiff)
            fall = min(1.0, max(0.0, (s - .02) / .09)); d = d + np.array([0., -1., 0.]) * (w * (0.45 + 1.9 * fall))
            # 近い所では面に沿わせる
            near = max(0.0, 1 - max(sd - tgt, 0.0) / .02); dn = d @ G; 
            if dn < 0: d = d - G * dn * near
            d = d / np.sqrt(d @ d); q = p + d * st; sd2 = samp(g, o, h, q[0], q[1], q[2])
            if sd2 < tgt: gx, gy, gz = grad(g, o, h, q[0], q[1], q[2]); q = q + np.array([gx, gy, gz]) * (tgt - sd2) * (.9 if sd2 < tgt * .5 else .55)
            else:
                # 頭の上では髪の重みで面に吸い付く。耳の下から先は自由に落ちる
                hd = q - hc; hy = hd[0] * up[0] + hd[1] * up[1] + hd[2] * up[2]; cl = min(1.0, max(0.0, (hy + .055) / .05))
                if cl > 0 and sd2 < .09: gx, gy, gz = grad(g, o, h, q[0], q[1], q[2]); q = q - np.array([gx, gy, gz]) * (sd2 - tgt) * .30 * cl
            dd = q - p; l = np.sqrt(dd @ dd) + 1e-12; d = d * .35 + dd / l * .65; d = d / np.sqrt(d @ d); p = p + dd / l * st; X[i, k] = p
    return X
@nb.njit(parallel=True, cache=True)
def comb(P0, D0, lay, L, n, g, o, h, hc, up, wp, fr, free, cur):
    """結い流す：経由点 wp（後頭部や肩先）まで頭の面に沿って梳き、そこから先は重みで落とす。fr=落ちる時に寄る水平方向"""
    m = len(P0); X = np.empty((m, n, 3))
    for i in nb.prange(m):
        p = P0[i].copy(); d = D0[i].copy(); st = L[i] / (n - 1); X[i, 0] = p; ph = 0; K = wp.shape[1]; since = 0.0
        for k in range(1, n):
            s = k * st; sd = samp(g, o, h, p[0], p[1], p[2]); gx, gy, gz = grad(g, o, h, p[0], p[1], p[2]); G = np.array([gx, gy, gz]); tgt = lay[i] * min(1.0, s / .065)
            w = min(1.0, st / .055)
            if ph < K:
                t = wp[i, ph] - p; r = np.sqrt(t @ t) + 1e-9; hv = t[0] * up[0] + t[1] * up[1] + t[2] * up[2]
                
                if r < .026 or hv > .0: ph += 1
                t = t / r; tn = t @ G; t = t - G * tn * min(1.0, max(0.0, 1 - (sd - tgt) / .03)); d = d + t * (w * 1.7) + np.array([0., -1., 0.]) * (w * .10)
            else:
                since += st; f = min(1.0, since / .10); q1 = np.sin(p[1] * 13. + p[0] * 5.) ; q2 = np.cos(p[1] * 11. + p[2] * 6. + 1.); d = d + np.array([0., -1., 0.]) * (w * (.35 + .78 * f)) + fr[i] * (w * .30 * (1 - f)) + (cur * (1. + .5 * q1) + np.array([.28 * q2, .10 * q1, .28 * q1])) * (w * f * min(1.0, since / .30))
            near = max(0.0, 1 - max(sd - tgt, 0.0) / .02); dn = d @ G
            if dn < 0: d = d - G * dn * near
            d = d / np.sqrt(d @ d); q = p + d * st; sd2 = samp(g, o, h, q[0], q[1], q[2])
            if sd2 < tgt: gx, gy, gz = grad(g, o, h, q[0], q[1], q[2]); q = q + np.array([gx, gy, gz]) * (tgt - sd2) * (.9 if sd2 < tgt * .5 else .5)
            elif ph == 0 and free[i] < .5 and sd2 < .09: gx, gy, gz = grad(g, o, h, q[0], q[1], q[2]); q = q - np.array([gx, gy, gz]) * (sd2 - tgt) * .16
            dd = q - p; l = np.sqrt(dd @ dd) + 1e-12; d = d * .45 + dd / l * .55; d = d / np.sqrt(d @ d); p = p + dd / l * st; X[i, k] = p
    return X
@nb.njit(parallel=True, cache=True)
def pushout(X, g, o, h, mn):
    for i in nb.prange(X.shape[0]):
        for k in range(1, X.shape[1]):
            for _ in range(2):
                sd = samp(g, o, h, X[i, k, 0], X[i, k, 1], X[i, k, 2])
                if sd < mn: gx, gy, gz = grad(g, o, h, X[i, k, 0], X[i, k, 1], X[i, k, 2]); X[i, k, 0] += gx * (mn - sd); X[i, k, 1] += gy * (mn - sd); X[i, k, 2] += gz * (mn - sd)
def frames(T0):
    """平行移動枠"""
    n = T0.shape[1]; U = np.zeros_like(T0); a = np.where(np.abs(T0[:, 0, :1]) < .8, np.array([[1., 0, 0]]), np.array([[0, 0, 1.]])); u = norm(np.cross(T0[:, 0], a)); U[:, 0] = u
    for k in range(1, n): u = u - T0[:, k] * (u * T0[:, k]).sum(-1, keepdims=True); u = norm(u); U[:, k] = u
    return U, np.cross(T0, U)
def braid(path, nrm, nh, w, th, turns, rg, r):
    """三つ編み：3束が互いの下をくぐる。各束は楕円断面に詰めた本物の毛"""
    n = len(path); T = norm(np.gradient(path, axis=0)); S = norm(np.cross(nrm, T)); s = np.linspace(0, 1, n); env = np.sin(np.pi * np.clip(s, .0, 1)) ** .25 * .9 + .1; out = []
    for b in range(3):
        ph = 2 * np.pi * (turns * s + b / 3); cx = np.sin(ph) * w; cz = np.sin(2 * ph) * th * .62; C = path + S * (cx * env)[:, None] + nrm * ((cz + th * .8) * env)[:, None]; Tb = norm(np.gradient(C, axis=0)); Sb = norm(np.cross(nrm, Tb)); Nb = np.cross(Tb, Sb)
        a = rg.uniform(0, 2 * np.pi, nh); q = np.sqrt(rg.uniform(0, 1, nh)); ra, rb = w * .62, th * .66; tw = 2.2 * np.pi * s[None] * 1.0
        x = (q[:, None] * np.cos(a[:, None] + tw)) * ra * (1 + .06 * rg.normal(size=(nh, 1))); y = (q[:, None] * np.sin(a[:, None] + tw)) * rb; out.append(C[None] + Sb[None] * (x * env)[..., None] + Nb[None] * (y * env)[..., None] + np.cumsum(rg.normal(0, .00003, (nh, n, 3)), 1))
    return np.concatenate(out)
def tw_dir(v): import_ = __import__('stance'); return np.asarray(v) @ rot([0, 1, 0], import_.YAW).T
CUR = [.10, .06, -.62]   # 体座標での水の流れ（前へ歩くぶん後ろへ）
def build(dens=1.0, seed=7):
    D = np.load(os.path.join(CACHE, 'head.npz')); B = np.load(os.path.join(CACHE, 'posed.npz')); H, E = D['H'], D['E']; rg = np.random.default_rng(seed); tr = lambda p: p @ H[:3, :3].T + H[:3, 3]; Rm = H[:3, :3]
    hw = tr(E - [0, -.03, .08]); f = field.bake(B['v'], B['I'], hw - [.26, .86, .26], hw + [.26, .22, .26], .005); g, o, h = f['g'], f['o'], f['h']
    P, N = D['Q'], D['QN']; q = (P - E) * 1e3; x, y, z = q.T
    # 生え際（目の中点からの mm）。額は丸く、こめかみで下がり、耳の後ろへ回って襟足へ
    phi = np.degrees(np.arctan2(np.abs(x), z + 78)); hl = np.interp(phi, [0, 14, 26, 38, 50, 62, 74, 86, 100, 120, 150, 180], [55.5, 54.5, 51.5, 44, 31, 11, -2, -6, -22, -52, -70, -72]) + 3 * fbm(P, 1 / .012, 3, 3)
    dn = ss(-2.5, 9, y - hl + 2.2 * fbm(P, 1 / .005, 2, 19)); ok = (y > hl - 2.5) & (D['ear'] < .3); I = D['I']; ar = np.linalg.norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), axis=1); vm = np.zeros(len(P)); np.add.at(vm, I[:, 0], ar); w = vm * dn * ok
    n = int(105000 * dens); idx = rg.choice(len(P), n, p=w / w.sum()); p0, n0 = P[idx] + rg.normal(0, .0003, (n, 3)), N[idx]; X0 = q[idx]
    # 結い方：分け目から持ち上げて後ろへ梳き、後頭部へ流す（半結い）。本人の左の前髪の一部だけ肩の前へ
    px = 9.0; u1, u2 = rg.uniform(0, 1, n), rg.uniform(0, 1, n); lat = np.sign(X0[:, 0] - px) * ss(0, 10, np.abs(X0[:, 0] - px)); top = ss(20, 75, X0[:, 1]); front = ss(-70, 0, X0[:, 2])
    c = np.stack([lat * (.42 + .20 * top), .70 * front * top - .30 * (1 - top), -(1.15 * front + .55)], 1); c = c - n0 * (c * n0).sum(1, keepdims=True); d0 = norm(norm(c) + n0 * (.30 + .22 * front * top * (.4 + .6 * u2) + .15 * front * u2)[:, None])
    fz = X0[:, 2]; sd_ = np.where(X0[:, 0] > px, 1., -1.); hi = ss(-10, 90, X0[:, 1])
    fw = tw_dir([0, 0, 1.]); JL, JR, NK = B['J_upperarm01_L'], B['J_upperarm01_R'], B['J_neck01']; to = lambda q: hw + np.asarray(q) @ Rm.T
    # 第一経由点：耳の上から後ろ。額の毛ほど前へ膨らみ、耳を半ば覆う幕になる
    ax_ = sd_ * (.086 + .010 * hi + rg.normal(0, .004, n)); az = -.030 - .050 * (1 - ss(-95, -5, fz)) + rg.normal(0, .005, n) + .012 * hi * ss(-60, 0, fz); tc = (1 - ss(18, 60, np.abs(X0[:, 0]))) * ss(-120, -30, fz); A_ = np.stack([ax_ * np.interp(fz, [-175, -110], [.45, 1.0]) * (1 - .10 * tc), -.036 - .012 * u1 + .040 * tc, np.interp(fz, [-190, -110], [-.100, 0]) + az - .052 * tc], 1)
    # 第二経由点：首の横の後ろ → 背へ
    B_ = np.stack([np.clip(A_[:, 0] * .80, -.074, .074) + rg.normal(0, .005, n), -.125 - .02 * u1, np.minimum(A_[:, 2] - .022, -.050)], 1); wp = np.stack([to(A_), to(B_)], 1); fr = np.tile(-fw * .6, (n, 1)); low = X0[:, 1] < -14; wp[low, 0] = tr(p0[low]) + [0, -.008, 0]
    gk = fbm(p0, 1 / .020, 2, 41); fl = (sd_ > 0) & (fz > -118) & (gk > -.16 + .20 * ss(60, 110, X0[:, 1])); shL = NK + (JL - NK) * .56; wp[fl, 1] = shL + [0, .058, 0] + fw * .030 + (JL - NK) * (rg.uniform(-.16, .14, fl.sum())[:, None]) + rg.normal(0, .004, (fl.sum(), 3)); fr[fl] = fw * 1.0
    fr_ = (sd_ < 0) & (fz > -80) & (gk > .34); wp[fr_, 1] = NK + (JR - NK) * .60 + [0, .066, 0] + fw * .030 + rg.normal(0, .006, (fr_.sum(), 3)); fr[fr_] = fw * .9
    sw = .5 + .5 * fbm(p0, 1 / .030, 2, 61) * 2; lay = (.0022 + .025 * ss(-40, 95, X0[:, 1]) * (.25 + .75 * u2) * (.65 + .6 * sw)) + rg.uniform(0, .003, n) + .012 * u1 * ss(-60, 0, X0[:, 1]); L = rg.normal(.66, .050, n) * np.interp(X0[:, 1], [-70, 0, 90], [.72, .92, 1.10]); L = np.maximum(L, .2); np_ = 100
    # 顔まわりの後れ毛：こめかみから頬へ、ゆるく巻いて落ちる
    tm = (np.abs(X0[:, 0]) > 48) & (X0[:, 2] > -46) & (X0[:, 1] > 0) & (X0[:, 1] < 44) & (gk > -.05) & (rg.uniform(0, 1, n) < .17); hd_ = X0[:, 1] - np.interp(phi[idx], [0, 14, 26, 38, 50, 62, 74, 86, 100], [55.5, 54.5, 51.5, 44, 31, 11, -2, -6, -22]); t2 = (np.abs(X0[:, 0] - px) > 5) & (np.abs(X0[:, 0]) < 60) & (hd_ < 15) & (X0[:, 2] > -50) & (fbm(p0, 1 / .011, 2, 77) > .02) & (rg.uniform(0, 1, n) < .62); tm = tm | t2; L[tm] = rg.uniform(.18, .34, tm.sum()); sg = np.sign(X0[tm, 0]); sg = np.where(X0[tm, 0] > px, 1., -1.); wp[tm, 0] = to(np.stack([sg * (.079 + rg.normal(0, .003, tm.sum())), 0 * sg + .012, 0 * sg + .018], 1)); wp[tm, 1] = to(np.stack([sg * .083, 0 * sg - .062, 0 * sg + .006], 1)); fr[tm] = 0; lay[tm] = rg.uniform(.004, .014, tm.sum()); d0[tm] = norm(np.stack([sg * 1.0, 0 * sg + .25, 0 * sg - .05], 1) + n0[tm] * .55)
    bb = (X0[:, 1] - np.interp(phi[idx], [0, 14, 26, 38, 50, 62, 74, 86, 100], [55.5, 54.5, 51.5, 44, 31, 11, -2, -6, -22]) < 5.5) & (X0[:, 2] > -60) & (rg.uniform(0, 1, n) < .45) & ~tm; L[bb] = rg.uniform(.012, .055, bb.sum()); lay[bb] = rg.uniform(.001, .006, bb.sum())
    G = comb(tr(p0), d0 @ Rm.T, lay, L, np_, g, o, h, hw, H[:3, 1], wp, fr, tm.astype(float), np.array(tw_dir(CUR)))
    s = np.linspace(0, 1, np_); arc = s[None] * L[:, None]
    # 房：大房→小房へ二段に集める。波は房ごとに位相をそろえる
    def clump(X, k, amt, seed, prof):
        r = np.random.default_rng(seed); gi = r.choice(n, k, replace=False); from scipy.spatial import cKDTree as KD; key = np.concatenate([p0 * 1.0, X[:, np_ // 2] * .35, X[:, -1] * .15], 1); _, a = KD(key[gi]).query(key, workers=-1); C = X[gi][a]; return X + (C - X) * (amt * prof)[..., None], a, gi
    pf = lambda a, b: ss(a, b, arc); G[bb] += (np.cumsum(rg.normal(0, .00022, (bb.sum(), np_, 3)), 1) * ss(0, .3, s)[None, :, None])
    # 大巻き：肩へ落ちる毛を20束ほどの「巻き」に分け、束の中では位相をそろえて螺旋を描かせる
    X, a0, g0 = clump(G, 26, .30, 9, pf(.20, .50)); T = norm(np.gradient(X, axis=1)); U, W = frames(T); rr = np.random.default_rng(5); k0 = 26
    ph0 = rr.uniform(0, 6.28, k0)[a0]; wl0 = rr.uniform(.125, .165, k0)[a0]; hand = np.where(X0[:, 0] > 0, 1., -1.); am0 = rr.uniform(.85, 1.2, k0)[a0]; A0 = np.where(tm, 0, .024)[:, None] * am0[:, None] * pf(.15, .34) * (.80 + .35 * s[None]); th = hand[:, None] * (2 * np.pi * arc / wl0[:, None]) + ph0[:, None]
    X = X + (U * np.sin(th)[..., None] + W * (.85 * np.cos(th))[..., None]) * A0[..., None]
    X, a1, g1 = clump(X, 170, .55, 1, pf(.14, .42)); T = norm(np.gradient(X, axis=1)); U, W = frames(T); ph = rr.uniform(0, 2 * np.pi, 170)[a1]; wl = np.where(tm, .080, rr.uniform(.085, .120, 170)[a1]); am = rr.uniform(.7, 1.3, 170)[a1]; amp = np.where(tm[:, None], .0075 * pf(.05, .13), .0060 * am[:, None] * pf(.10, .30)); th = 2 * np.pi * arc / wl[:, None] + ph[:, None]
    X = X + (U * (np.sin(th))[..., None] + W * (.75 * np.cos(th))[..., None]) * amp[..., None]
    X, a2, g2 = clump(X, 2200, .66, 2, pf(.05, .30) * (.55 + .45 * s[None])); ph = rr.uniform(0, 6.28, 2200)[a2]; th = 2 * np.pi * arc / .062 + ph[:, None]; X = X + (U * np.sin(th)[..., None] + W * np.cos(th)[..., None]) * (.0016 * pf(.05, .3))[..., None]
    # 毛筋：1〜3mm の細束に寄せ、束の間に影の隙間を作る（これが無いと一画素に十数本が平均され、綿のように見える）
    X, a3, g3 = clump(X, 11000, .78, 7, pf(.02, .16) * (1 - .35 * ss(.80, 1, s)[None]))
    # ほつれ：一本ごとのゆらぎ、数%は大きく外れる
    k = np.arange(np_); nz = sum(a * np.sin(2 * np.pi * arc[..., None] / wv + (rr.uniform(0, 6.28, (11000, 1, 3))[a3] if q_ == 0 else rg.uniform(0, 6.28, (n, 1, 3)))) for q_, a, wv in ((0, .0016, .10), (0, .0007, .041), (1, .00030, .085), (1, .00012, .021))); wild = np.where(rg.uniform(0, 1, n) < .045, rg.uniform(2.5, 7, n), 1.0) * rg.uniform(.6, 1.2, n); X = X + nz * (wild[:, None] * pf(.012, .12))[..., None]
    pushout(X, g, o, h, .0022); r0 = 5.2e-5 / np.sqrt(max(dens, .05)) ** .85; R = r0 * rg.uniform(.75, 1.2, n)[:, None] * (1 - .72 * ss(.75, 1, s)[None]) * (.55 + .45 * ss(0, .02, arc)); X[:, 0] = tr(p0 - n0 * .0008)
    CP = np.concatenate([X, R[..., None]], -1).reshape(-1, 4); off = np.arange(n + 1) * np_; n1 = rg.normal(0, 1, n); lt = rr.normal(0, 1, 2200)[a2] * .6 + rr.normal(0, 1, 170)[a1] * .5 + rr.normal(0, 1, 11000)[a3] * .95
    # 色：根元は深く、先と表面ほど日に褪せた蜂蜜色。房ごとに濃淡
    Lc = .655 + .035 * lt[:, None] + .018 * n1[:, None] + .085 * ss(.05, .9, s)[None] - .06 * (1 - ss(0, .05, arc)); Cc = .068 + .008 * ss(.1, .9, s)[None] + .004 * lt[:, None]; hh = 71 + 6 * s[None] + 2.0 * n1[:, None]; col = lch(np.clip(Lc, .3, .93), np.broadcast_to(Cc, Lc.shape), np.broadcast_to(hh, Lc.shape)).reshape(-1, 3)
    # 冠の三つ編み：耳の上から頭頂を越えて反対の耳上へ
    a = np.radians(np.linspace(-92, 92, 260)); cen = np.array([0, .012, -.082]); PH = P[(P[:, 1] > E[1] - .02)]; from scipy.spatial import cKDTree as KD; dirs = np.stack([np.sin(a), np.cos(a), np.zeros_like(a) + .16 - .28 * (1 - np.cos(a))], 1); dirs = norm(dirs); KT = KD(norm(PH - (E + cen))); di, ii = KT.query(dirs, k=6); rad = np.linalg.norm(PH[ii] - (E + cen), axis=-1).mean(1); from scipy.ndimage import gaussian_filter1d as gf; 
    hs = (X[::5, 2:46].reshape(-1, 3) - H[:3, 3]) @ Rm - (E + cen); hr = np.linalg.norm(hs, axis=1); hd_ = KD(hs / hr[:, None]); near_ = hd_.query_ball_point(dirs, .045); rad = np.array([max(np.percentile(hr[k_], 93) if len(k_) > 20 else 0, r_ + .004) for k_, r_ in zip(near_, rad)]); rad = gf(rad, 9) - .0015; path_ = E + cen + dirs * rad[:, None]; path_ = tr(path_); nr = norm(gf(dirs, 3, axis=0)) @ Rm.T
    Br = braid(path_, nr, int(620 * dens ** .5) + 60, .0098, .0062, 7.6, rg, r0); m, bn = Br.shape[:2]; rb = np.full((m, bn, 1), r0 * 1.0) * (1 - .5 * ss(.97, 1, np.linspace(0, 1, bn)) - .5 * ss(.03, 0, np.linspace(0, 1, bn)))[None, :, None]; cb = lch(np.broadcast_to(.680 + .035 * rg.normal(size=(m, 1)), (m, bn)), .062, 76).reshape(-1, 3)
    CP = np.concatenate([CP, np.concatenate([Br, rb], -1).reshape(-1, 4)]); off = np.concatenate([off, off[-1] + np.arange(1, m + 1) * bn]); col = np.concatenate([col, cb]); curves('hair', CP=CP, off=off, C=col); np.savez(os.path.join(CACHE, 'braid.npz'), path=path_, nrm=nr); print('hair strands', n, '+', m, 'points', len(CP), 'finite', np.isfinite(CP).all())
PARTS = [('tiara_ice', 'gem'), ('tiara_wire', 'silver'), ('tiara_k', 'pearl')]
def tiara():
    """氷のティアラ：銀の細線に六角柱の氷の結晶を挿す"""
    D = np.load(os.path.join(CACHE, 'braid.npz')); p, nr = D['path'], D['nrm']; H = np.load(os.path.join(CACHE, 'head.npz'))['H']; fw = H[:3, 2]; n = len(p); s = np.linspace(0, 1, n); m = np.sin(np.pi * s); base = p + fw * (.021 * m[:, None] ** .8 + .004) - nr * (.0045 + .004 * m[:, None]); rg = np.random.default_rng(4); W, V, I, o = [], [], [], 0; base = spline(base[::12], 600); s = np.linspace(0, 1, 600); from scipy.interpolate import interp1d; nn = norm(interp1d(np.linspace(0, 1, n), nr, axis=0)(s)); t = norm(np.gradient(base, axis=0)); up = norm(nn + fw * .28)
    for off in (-.0011, .0011): a = s * 2 * np.pi * 70; W.append(np.concatenate([base + up * off + (up * np.sin(a + off * 3000)[:, None] + fw * np.cos(a + off * 3000)[:, None]) * .00035, np.full((600, 1), .00042)], 1))
    K = []; idx = np.linspace(70, 529, 27).astype(int); c = (len(idx) - 1) / 2
    for j, i in enumerate(idx):
        e = 1 - abs(j - c) / (c + 1); hgt = (.006 + .027 * e ** 1.5) * (1.0 if j % 2 == 0 else .58); w = .0010 + .0013 * e * (1 if j % 2 == 0 else .7); ax = norm(up[i] + t[i] * (j - c) / c * .22 + rg.normal(0, .02, 3)); e1 = norm(np.cross(ax, fw)); e2 = np.cross(ax, e1); q = np.arange(6) * np.pi / 3 + .3; ring = np.cos(q)[:, None] * e1 + np.sin(q)[:, None] * e2; b = base[i] + ax * .0012; P = np.concatenate([b + ring * w * .55, b + ax * hgt * .18 + ring * w, b + ax * hgt * .74 + ring * w * .86, [b], [b + ax * hgt]])
        for a_ in range(6): z = (a_ + 1) % 6; [I.append([o + r0 + a_, o + r0 + z, o + r0 + 6 + z]) or I.append([o + r0 + a_, o + r0 + 6 + z, o + r0 + 6 + a_]) for r0 in (0, 6)]; I.append([o + 12 + a_, o + 12 + z, o + 19]); I.append([o + z, o + a_, o + 18])
        V.append(P); o += 20; K.append(base[i] + fw * .0012)
        if j < len(idx) - 1: i2 = idx[j + 1]; u = np.linspace(0, np.pi, 30); q0, q1 = base[i], base[i2]; arc_ = q0 + (q1 - q0) * (u / np.pi)[:, None] + up[i] * (np.sin(u) * (.0025 + .006 * e))[:, None]; W.append(np.concatenate([arc_, np.full((30, 1), .00030)], 1))
    P = np.concatenate(V); I = np.array(I); P2 = P[I.ravel()]; I2 = np.arange(len(P2)).reshape(-1, 3); mesh('tiara_ice', P2, I2, N=np.repeat(norm(np.cross(P2[1::3] - P2[::3], P2[2::3] - P2[::3])), 3, 0)); curves('tiara_wire', W); spheres('tiara_k', np.array(K), .0011, C=lch(.92, .02, 30))
if __name__ == '__main__' and sys.argv[1:2] == ['tiara']: tiara()
elif __name__ == '__main__': build(float(sys.argv[1]) if len(sys.argv) > 1 else 1.0); tiara()

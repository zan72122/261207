"""髪：頭皮の一点から一本ずつ育てる。櫛の流れ → 重力 → 体への接触 → 房のまとまり → 波 → ほつれ。"""
from kit import *
import field, sys
from field import samp, grad
MATS = dict(hair=dict(kind='hair', col=lcl(.60, .088, 68), beta_m=.20, beta_n=.26, tilt=2.4))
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
def build(dens=1.0, seed=7):
    D = np.load(os.path.join(CACHE, 'head.npz')); B = np.load(os.path.join(CACHE, 'posed.npz')); H, E = D['H'], D['E']; rg = np.random.default_rng(seed); tr = lambda p: p @ H[:3, :3].T + H[:3, 3]; Rm = H[:3, :3]
    hw = tr(E - [0, -.03, .08]); f = field.bake(B['v'], B['I'], hw - [.26, .86, .26], hw + [.26, .22, .26], .005); g, o, h = f['g'], f['o'], f['h']
    P, N = D['P'], D['N']; q = (P - E) * 1e3; x, y, z = q.T
    # 生え際（目の中点からの mm）。額は丸く、こめかみで下がり、耳の後ろへ回って襟足へ
    phi = np.degrees(np.arctan2(np.abs(x), z + 78)); hl = np.interp(phi, [0, 14, 26, 38, 50, 62, 74, 86, 100, 120, 150, 180], [60, 59, 55, 45, 30, 10, -2, -6, -22, -52, -70, -72]) + 3 * fbm(P, 1 / .012, 3, 3)
    dn = ss(-1, 7, y - hl); ok = (y > hl - 1) & (D['ear'] < .3); I = D['I']; ar = np.linalg.norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), axis=1); vm = np.zeros(len(P)); np.add.at(vm, I[:, 0], ar); w = vm * dn * ok
    n = int(105000 * dens); idx = rg.choice(len(P), n, p=w / w.sum()); p0, n0 = P[idx] + rg.normal(0, .0003, (n, 3)), N[idx]; X0 = q[idx]
    # 櫛の流れ：分け目(本人の左へ 12mm)から外へ、顔まわりは後ろへ流す
    px = 9.0; lat = np.sign(X0[:, 0] - px) * ss(0, 14, np.abs(X0[:, 0] - px)); top = ss(20, 75, X0[:, 1]); fr = ss(-60, 10, X0[:, 2]); c = np.stack([lat * (1.0 + .15 * top), -.55 - .5 * (1 - top), -(1.05 * fr + .32)], 1); c = c - n0 * (c * n0).sum(1, keepdims=True); d0 = norm(norm(c) + n0 * .35)
    lay = (.0022 + .016 * ss(-60, 95, X0[:, 1]) * (.55 + .45 * rg.uniform(0, 1, n))) + rg.uniform(0, .003, n); L = rg.normal(.60, .045, n) * np.interp(X0[:, 1], [-70, 0, 90], [.80, .95, 1.06]); L = np.maximum(L, .2); np_ = 84
    G = grow(tr(p0), d0 @ Rm.T, lay, L, np_, g, o, h, hw, H[:3, 1], -H[:3, 2], H[:3, 0], .085, 0)
    s = np.linspace(0, 1, np_); arc = s[None] * L[:, None]
    # 房：大房→小房へ二段に集める。波は房ごとに位相をそろえる
    def clump(X, k, amt, seed, prof):
        r = np.random.default_rng(seed); gi = r.choice(n, k, replace=False); from scipy.spatial import cKDTree as KD; key = np.concatenate([p0 * 1.0, X[:, np_ // 2] * .35, X[:, -1] * .15], 1); _, a = KD(key[gi]).query(key, workers=-1); C = X[gi][a]; return X + (C - X) * (amt * prof)[..., None], a, gi
    pf = lambda a, b: ss(a, b, arc)
    X, a1, g1 = clump(G, 150, .52, 1, pf(.05, .40)); T = norm(np.gradient(X, axis=1)); U, W = frames(T); rr = np.random.default_rng(5); ph = rr.uniform(0, 2 * np.pi, 150)[a1]; wl = rr.uniform(.115, .150, 150)[a1]; am = rr.uniform(.75, 1.25, 150)[a1]; amp = .0165 * am[:, None] * pf(.09, .30) * (1 - .15 * s[None]); th = 2 * np.pi * arc / wl[:, None] + ph[:, None]
    X = X + (U * (np.sin(th))[..., None] + W * (.75 * np.cos(th))[..., None]) * amp[..., None]
    X, a2, g2 = clump(X, 2200, .62, 2, pf(.03, .30) * (.55 + .45 * s[None])); ph = rr.uniform(0, 6.28, 2200)[a2]; th = 2 * np.pi * arc / .062 + ph[:, None]; X = X + (U * np.sin(th)[..., None] + W * np.cos(th)[..., None]) * (.0016 * pf(.05, .3))[..., None]
    # ほつれ：一本ごとのゆらぎ、数%は大きく外れる
    k = np.arange(np_); nz = sum(a * np.sin(2 * np.pi * arc[..., None] / wv + rg.uniform(0, 6.28, (n, 1, 3))) for a, wv in ((.0011, .11), (.0006, .045), (.00025, .017))); wild = np.where(rg.uniform(0, 1, n) < .045, rg.uniform(2.5, 7, n), 1.0) * rg.uniform(.6, 1.2, n); X = X + nz * (wild[:, None] * pf(.012, .12))[..., None]
    pushout(X, g, o, h, .0022); r0 = 4.0e-5 / np.sqrt(max(dens, .05)) ** .85; R = r0 * rg.uniform(.75, 1.2, n)[:, None] * (1 - .72 * ss(.75, 1, s)[None]) * (.55 + .45 * ss(0, .02, arc)); X[:, 0] = tr(p0 - n0 * .0008)
    CP = np.concatenate([X, R[..., None]], -1).reshape(-1, 4); off = np.arange(n + 1) * np_; n1 = rg.normal(0, 1, n); lt = rr.normal(0, 1, 2200)[a2] * .6 + rr.normal(0, 1, 150)[a1] * .5
    # 色：根元は深く、先と表面ほど日に褪せた蜂蜜色。房ごとに濃淡
    Lc = .70 + .035 * lt[:, None] + .018 * n1[:, None] + .085 * ss(.05, .9, s)[None] - .06 * (1 - ss(0, .05, arc)); Cc = .062 + .010 * ss(.1, .9, s)[None] + .004 * lt[:, None]; hh = 74 + 6 * s[None] + 2.0 * n1[:, None]; col = lch(np.clip(Lc, .3, .85), np.broadcast_to(Cc, Lc.shape), np.broadcast_to(hh, Lc.shape)).reshape(-1, 3)
    # 冠の三つ編み：耳の上から頭頂を越えて反対の耳上へ
    a = np.radians(np.linspace(-97, 97, 260)); cen = np.array([0, .012, -.082]); PH = P[(P[:, 1] > E[1] - .02)]; from scipy.spatial import cKDTree as KD; dirs = np.stack([np.sin(a), np.cos(a), np.zeros_like(a) + .16 - .28 * (1 - np.cos(a))], 1); dirs = norm(dirs); KT = KD(norm(PH - (E + cen))); di, ii = KT.query(dirs, k=6); rad = np.linalg.norm(PH[ii] - (E + cen), axis=-1).mean(1); from scipy.ndimage import gaussian_filter1d as gf; rad = gf(rad, 6) + .0085; path_ = E + cen + dirs * rad[:, None]; path_ = tr(path_); nr = norm(gf(dirs, 3, axis=0)) @ Rm.T
    Br = braid(path_, nr, int(620 * dens ** .5) + 60, .0098, .0062, 7.6, rg, r0); m, bn = Br.shape[:2]; rb = np.full((m, bn, 1), r0 * 1.0) * (1 - .5 * ss(.97, 1, np.linspace(0, 1, bn)) - .5 * ss(.03, 0, np.linspace(0, 1, bn)))[None, :, None]; cb = lch(np.broadcast_to(.715 + .035 * rg.normal(size=(m, 1)), (m, bn)), .064, 77).reshape(-1, 3)
    CP = np.concatenate([CP, np.concatenate([Br, rb], -1).reshape(-1, 4)]); off = np.concatenate([off, off[-1] + np.arange(1, m + 1) * bn]); col = np.concatenate([col, cb]); curves('hair', CP=CP, off=off, C=col); np.savez(os.path.join(CACHE, 'braid.npz'), path=path_, nrm=nr); print('hair strands', n, '+', m, 'points', len(CP), 'finite', np.isfinite(CP).all())
if __name__ == '__main__': build(float(sys.argv[1]) if len(sys.argv) > 1 else 1.0)

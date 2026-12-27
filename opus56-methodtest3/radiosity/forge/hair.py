"""髪：頭皮の一点から一本ずつ育てる。櫛の流れ → 重み → 体への接触 → 房 → 大きな巻き → ほつれ。約1万本、全て太さのある三角断面の管。
板（ヘアカード）は使わない。毛の一本一本が光を遮り、髪の奥の暗さもラジオシティが解く。"""
from human import *
from scipy.ndimage import gaussian_filter1d as gf1, gaussian_filter
from body import hairs, ORIGIN, RB, tw, tb
HAIR = lch(.60, .085, 63)
@nb.njit(parallel=True, cache=True)
def comb(P0, D0, lay, L, n, g, o, h, up, wp, fr, free):
    """経由点 wp まで頭の面に沿って梳き、そこから先は重みで落とす"""
    m = len(P0); X = np.empty((m, n, 3))
    for i in nb.prange(m):
        p = P0[i].copy(); d = D0[i].copy(); st = L[i] / (n - 1); X[i, 0] = p; ph = 0; K = wp.shape[1]; since = 0.0
        for k in range(1, n):
            s = k * st; sd = samp(g, o, h, p[0], p[1], p[2]); gx, gy, gz = grad(g, o, h, p[0], p[1], p[2]); G = np.array([gx, gy, gz]); tgt = lay[i] * min(1.0, s / .065); w = min(1.0, st / .055)
            if ph < K:
                t = wp[i, ph] - p; r = np.sqrt(t @ t) + 1e-9
                if r < .026 or t @ up > 0: ph += 1
                t = t / r; tn = t @ G; t = t - G * tn * min(1.0, max(0.0, 1 - (sd - tgt) / .03)); d = d + t * (w * 1.7) + np.array([0., -1., 0.]) * (w * .10)
            else: since += st; f = min(1.0, since / .10); d = d + np.array([0., -1., 0.]) * (w * (.35 + 1.5 * f)) + fr[i] * (w * .30 * (1 - f))
            near = max(0.0, 1 - max(sd - tgt, 0.0) / .02); dn = d @ G
            if dn < 0: d = d - G * dn * near
            d = d / np.sqrt(d @ d); q = p + d * st; sd2 = samp(g, o, h, q[0], q[1], q[2])
            if sd2 < tgt: gx, gy, gz = grad(g, o, h, q[0], q[1], q[2]); q = q + np.array([gx, gy, gz]) * (tgt - sd2) * (.9 if sd2 < tgt * .5 else .5)
            elif ph == 0 and free[i] < .5 and sd2 < .09: gx, gy, gz = grad(g, o, h, q[0], q[1], q[2]); q = q - np.array([gx, gy, gz]) * (sd2 - tgt) * .16
            dd = q - p; l = np.sqrt(dd @ dd) + 1e-12; d = d * .45 + dd / l * .55; d = d / np.sqrt(d @ d); p = p + dd / l * st; X[i, k] = p
    return X
def frames(T):
    n = T.shape[1]; U = np.zeros_like(T); a = np.where(np.abs(T[:, 0, :1]) < .8, np.array([[1., 0, 0]]), np.array([[0, 0, 1.]])); u = norm(np.cross(T[:, 0], a)); U[:, 0] = u
    for k in range(1, n): u = norm(u - T[:, k] * (u * T[:, k]).sum(-1, keepdims=True)); U[:, k] = u
    return U, np.cross(T, U)
HL = ([0, 14, 26, 38, 50, 62, 74, 86, 100, 120, 150, 180], [50.5, 50.0, 47.5, 41, 29, 11, -2, -6, -22, -52, -70, -72])   # 生え際（目の中点からの高さ mm、横の角度ごと）
def make(n=7800, np_=52, seed=7):
    from scipy.spatial import cKDTree as KD
    D = np.load(CACHE + '/head.npz'); B = np.load(CACHE + '/posed.npz'); H, E = D['H'], D['E']; Rm = H[:3, :3]; rg = np.random.default_rng(seed); tr = lambda p: np.asarray(p) @ Rm.T + H[:3, 3]; hw = tr(E - [0, -.03, .08]); f = bake(B['v'], B['I'], hw - [.26, .80, .26], hw + [.26, .22, .26], .005); g, o, h = f['g'], f['o'], f['h']; P, N = D['P'], D['N']; q = (P - E) * 1e3; x, y, z = q.T
    phi = np.degrees(np.arctan2(np.abs(x), z + 78)); hl = np.interp(phi, *HL) + 3 * fbm(P, 1 / .012, 3, 3); dn = ss(-2.5, 9, y - hl + 2.2 * fbm(P, 1 / .005, 2, 19)); ok = (y > hl - 2.5) & (D['ear'] < .3); I = D['I']; ar = np.linalg.norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), axis=1); vm = np.zeros(len(P)); np.add.at(vm, I[:, 0], ar); w = vm * dn * ok * (1 + .8 * ss(-30, 20, z)); np.savez(CACHE + '/scalp.npz', dn=dn * ok)
    idx = rg.choice(len(P), n, p=w / w.sum()); p0, n0 = P[idx] + rg.normal(0, .0008, (n, 3)), N[idx]; X0 = q[idx]; px = -9.  # 分け目は本人の右寄り
    u1, u2 = rg.uniform(0, 1, n), rg.uniform(0, 1, n); lat = np.sign(X0[:, 0] - px) * ss(0, 10, np.abs(X0[:, 0] - px)); hi_ = ss(20, 75, X0[:, 1]); front = ss(-70, 0, X0[:, 2]); c = np.stack([lat * (.46 + .20 * hi_), .70 * front * hi_ - .30 * (1 - hi_), -(1.05 * front + .55)], 1); c = c - n0 * (c * n0).sum(1, keepdims=True); d0 = norm(norm(c) + n0 * (.26 + .16 * front * hi_ * (.4 + .6 * u2) * ss(4, 34, np.abs(X0[:, 0] - px)) + .12 * front * u2)[:, None])
    fz = X0[:, 2]; sd_ = np.where(X0[:, 0] > px, 1., -1.); hi = ss(-10, 90, X0[:, 1]); fw = RB @ [0, 0, 1.]; JL, JR, NK = B['J_upperarm01_L'][0], B['J_upperarm01_R'][0], B['J_neck01'][0]; to = lambda q: hw + np.asarray(q) @ Rm.T
    ax_ = sd_ * (.087 + .012 * hi + rg.normal(0, .004, n)); az = -.030 - .050 * (1 - ss(-95, -5, fz)) + rg.normal(0, .005, n) + .014 * hi * ss(-60, 0, fz); tc = (1 - ss(18, 60, np.abs(X0[:, 0]))) * ss(-120, -30, fz); A_ = np.stack([ax_ * np.interp(fz, [-175, -110], [.45, 1.]) * (1 - .10 * tc), -.036 - .012 * u1 + .040 * tc, np.interp(fz, [-190, -110], [-.100, 0]) + az - .052 * tc], 1); B_ = np.stack([np.clip(A_[:, 0] * .80, -.074, .074) + rg.normal(0, .005, n), -.125 - .02 * u1, np.minimum(A_[:, 2] - .022, -.050)], 1); wp = np.stack([to(A_), to(B_)], 1); fr = np.tile(-fw * .6, (n, 1)); low = X0[:, 1] < -14; wp[low, 0] = tr(p0[low]) + [0, -.008, 0]
    gk = fbm(p0, 1 / .020, 2, 41)   # 肩の前へ落ちる房：両側とも一部だけ
    for sg, J, th_ in ((1, JL, -.02), (-1, JR, -.10)): fl = (sd_ == sg) & (fz > -112) & (gk > th_ + .20 * ss(60, 110, X0[:, 1])); k = fl.sum(); wp[fl, 1] = NK + (J - NK) * .54 + [0, .060, 0] + fw * .030 + (J - NK) * rg.uniform(-.15, .13, k)[:, None] + rg.normal(0, .004, (k, 3)); fr[fl] = fw
    sw = .5 + fbm(p0, 1 / .030, 2, 61); part = .55 + .45 * ss(2, 22, np.abs(X0[:, 0] - px)); lay = (.0022 + .023 * part * ss(-40, 95, X0[:, 1]) * (.25 + .75 * u2) * (.65 + .6 * sw)) + rg.uniform(0, .003, n) + .012 * u1 * ss(-60, 0, X0[:, 1]); L = np.maximum(rg.normal(.60, .045, n) * np.interp(X0[:, 1], [-70, 0, 90], [.72, .92, 1.10]), .2); base_h = X0[:, 1] - np.interp(phi[idx], *HL)
    tm = (np.abs(X0[:, 0]) > 46) & (X0[:, 2] > -46) & (X0[:, 1] > 0) & (X0[:, 1] < 46) & (gk > -.05) & (rg.uniform(0, 1, n) < .34); tm |= (np.abs(X0[:, 0] - px) > 5) & (np.abs(X0[:, 0]) < 60) & (base_h < 15) & (X0[:, 2] > -50) & (fbm(p0, 1 / .011, 2, 77) > .10) & (rg.uniform(0, 1, n) < .45); L[tm] = rg.uniform(.20, .34, tm.sum()); sg = np.where(X0[tm, 0] > px, 1., -1.); k = tm.sum(); wp[tm, 0] = to(np.stack([sg * (.080 + rg.normal(0, .003, k)), 0 * sg + .012, 0 * sg + .014], 1)); wp[tm, 1] = to(np.stack([sg * .085, 0 * sg - .062, 0 * sg + .002], 1)); fr[tm] = 0; lay[tm] = rg.uniform(.004, .014, k); d0[tm] = norm(np.stack([sg, 0 * sg + .25, 0 * sg - .05], 1) + n0[tm] * .55)
    bb = (base_h < 5.5) & (X0[:, 2] > -60) & (rg.uniform(0, 1, n) < .30) & ~tm; L[bb] = rg.uniform(.012, .050, bb.sum()); lay[bb] = rg.uniform(.001, .006, bb.sum())
    n1 = 100; X = comb(tr(p0), d0 @ Rm.T, lay, L, n1, g, o, h, H[:3, 1].copy(), wp, fr, tm.astype(float)); s = np.linspace(0, 1, n1); arc = s[None] * L[:, None]; pf = lambda a, b: ss(a, b, arc); rr = np.random.default_rng(5)
    def clump(X, k, amt, seed, prof): r = np.random.default_rng(seed); gi = r.choice(n, k, replace=False); key = np.concatenate([p0, X[:, n1 // 2] * .35, X[:, -1] * .15], 1); _, a = KD(key[gi]).query(key, workers=-1); return X + (X[gi][a] - X) * (amt * prof)[..., None], a
    def coil(X, a, k, wl, amp, prof, hand=None, el=.8): T = norm(np.gradient(X, axis=1)); U, W_ = frames(T); ph = rr.uniform(0, 6.283, k)[a]; w_ = rr.uniform(*wl, k)[a]; am = rr.uniform(.8, 1.25, k)[a]; th = (1 if hand is None else hand[:, None]) * 2 * np.pi * arc / w_[:, None] + ph[:, None]; return X + (U * np.sin(th)[..., None] + W_ * (el * np.cos(th))[..., None]) * (amp * am[:, None] * prof)[..., None]
    big = ~tm; X, a0 = clump(X, 24, .32, 9, pf(.20, .50)); X = coil(X, a0, 24, (.130, .175), .026 * big[:, None], pf(.16, .36) * (.8 + .35 * s[None]), np.where(X0[:, 0] > 0, 1., -1.), .85); X, a1 = clump(X, 120, .58, 1, pf(.12, .40)); X = coil(X, a1, 120, (.085, .125), np.where(tm, .0095, .0065)[:, None], np.where(tm[:, None], pf(.05, .13), pf(.10, .30)), None, .75); X, a2 = clump(X, 900, .70, 2, pf(.04, .26) * (1 - .30 * ss(.75, 1, s)[None])); X = coil(X, a2, 900, (.055, .075), .0018, pf(.05, .3))
    nz = sum(a_ * np.sin(2 * np.pi * arc[..., None] / wv + rg.uniform(0, 6.28, (n, 1, 3))) for a_, wv in ((.0008, .11), (.0004, .047))); wild = np.where(rg.uniform(0, 1, n) < .05, rg.uniform(3, 8, n), 1.) * rg.uniform(.6, 1.2, n); X = X + nz * (wild[:, None] * pf(.012, .12))[..., None]; X = gf1(X, 1.9, axis=1, mode='nearest'); pushout(X, g, o, h, .0024); X[:, 0] = tr(p0 - n0 * .0010)
    R = 2.3e-4 * rg.uniform(.75, 1.25, n)[:, None] * (1 - .72 * ss(.70, 1, s)[None]) * (.55 + .45 * ss(0, .02, arc)) * np.where(bb | (wild > 3), .55, 1)[:, None]; t = np.linspace(0, 1, np_) ; X, R = bend_sample(X, R, np_); s = t
    lt = rr.normal(0, 1, 900)[a2] * .8 + rr.normal(0, 1, 120)[a1] * .55; L_ = .575 + .030 * lt[:, None] + .022 * rg.normal(0, 1, n)[:, None] + .075 * ss(.05, .9, s)[None] - .06 * (1 - ss(0, .10, s))[None]; C_ = .080 + .012 * ss(.1, .9, s)[None] + .004 * lt[:, None]; h_ = 60 + 9 * s[None] + 2 * rg.normal(0, 1, n)[:, None]; col = lchv(np.clip(L_, .25, .80), np.clip(C_, .03, .13), h_)
    np.savez(CACHE + '/hair.npz', X=X.astype('f4'), R=R.astype('f4'), C=col.astype('f4'), core=~(tm | bb) & (wild < 3)); print('髪', X.shape, '有限', np.isfinite(X).all(), '長さ', round(float(L.mean()), 2))
@nb.njit(parallel=True, cache=True)
def bend_sample(X, R, m):
    """曲がりの強い所へ点を寄せて取り直す。少ない点でも巻き毛の角が目立たない"""
    n, k = X.shape[:2]; Q = np.empty((n, m, 3)); r = np.empty((n, m))
    for i in nb.prange(n):
        c = np.zeros(k); bd = np.zeros(k)
        for j in range(1, k - 1):
            a = X[i, j] - X[i, j - 1]; b = X[i, j + 1] - X[i, j]; la = np.sqrt((a * a).sum()) + 1e-9; lb = np.sqrt((b * b).sum()) + 1e-9; bd[j] = np.arccos(min(1.0, max(-1.0, (a * b).sum() / la / lb))) / (.5 * (la + lb))
        for j in range(1, k): d = X[i, j] - X[i, j - 1]; c[j] = c[j - 1] + np.sqrt((d * d).sum()) * (1 + .045 * min(.5 * (bd[j] + bd[j - 1]), 120.0))
        j = 0
        for q in range(m):
            t = c[-1] * q / (m - 1)
            while j < k - 2 and c[j + 1] < t: j += 1
            f = min(1.0, max(0.0, (t - c[j]) / max(c[j + 1] - c[j], 1e-9)))
            p0 = X[i, max(j - 1, 0)]; p1 = X[i, j]; p2 = X[i, j + 1]; p3 = X[i, min(j + 2, k - 1)]; f2 = f * f; f3 = f2 * f
            Q[i, q] = .5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f2 + (3 * p1 - p0 - 3 * p2 + p3) * f3); r[i, q] = R[i, j] * (1 - f) + R[i, j + 1] * f
    return Q, r
def core(S, X, use, C, h=.0055):
    """髪の芯：毛の密な所を包む滑らかな面。毛のすき間から向こうの明るい壁が白い粒で抜けるのを塞ぐ"""
    from skimage.measure import marching_cubes; from scipy.spatial import cKDTree as KD
    Y = X[use][:, 3:-5]; T_ = norm(np.gradient(X[use], axis=1))[:, 3:-5].reshape(-1, 3); Q = Y.reshape(-1, 3); lo = Q.min(0) - .04; n = np.ceil((Q.max(0) + .04 - lo) / h).astype(int); D = np.histogramdd(Q, n, [(lo[k], lo[k] + n[k] * h) for k in range(3)])[0]; D = gaussian_filter(D, 1.5)
    th = np.percentile(D[D > .02], 74); nk = np.load(CACHE + '/posed.npz')['J_neck01'][0]; gx = np.stack(np.meshgrid(*[lo[k] + (np.arange(n[k]) + .5) * h for k in range(3)], indexing='ij'), -1) - nk  # 首のまわりは薄い所まで包む
    D = gaussian_filter(D * (1 + (4 + 36 * (1 - ss(.010, .050, gx @ (RB @ [0, 0, 1.])))) * np.exp(-((gx[..., 0] ** 2 + gx[..., 2] ** 2) / .150 ** 2) ** 2 - ((gx[..., 1] - .02) / .122) ** 4)), .7); v, f, nn, _ = marching_cubes(D, th); v = lo + (v + .5) * h
    import scipy.sparse as sp; E = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); A = sp.csr_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (len(v),) * 2); A.data[:] = 1; d = np.asarray(A.sum(1)).ravel()[:, None]
    lab = sp.csgraph.connected_components(A)[1] if hasattr(sp, 'csgraph') else __import__('scipy.sparse.csgraph', fromlist=['x']).connected_components(A)[1]; big = np.bincount(lab)[lab] > 2500
    for _ in range(6): v = v * .4 + .6 * (A @ v) / d
    f = f[big[f].all(1)]; u, inv = np.unique(f, return_inverse=True); v = v[u]; f = inv.reshape(-1, 3); N = vnormals(v, f); vol = (np.cross(v[f[:, 0]], v[f[:, 1]]) * v[f[:, 2]]).sum(); f, N = (f, N) if vol > 0 else (f[:, ::-1], -N); k = KD(Q).query(v, 48, workers=-1)[1]; sf = np.minimum(np.percentile(((Q[k] - v[:, None]) * N[:, None]).sum(-1), 14, axis=1), -.0085).clip(-.034); d = np.maximum(np.bincount(f.ravel(), minlength=len(v)), 1)  # 芯は近くの毛の八割より下に沈める
    for _ in range(8): a_ = sf[f].mean(1); sf = np.bincount(f.ravel(), np.repeat(a_, 3), len(v)) / d
    v = v + N * sf[:, None]; k = k[:, :8]; t = T_[k]; t = norm((t * np.sign((t * t[:, :1]).sum(-1, keepdims=True))).mean(1)); c = np.tile(np.array(lch(.40, .062, 57)), (len(v), 1)); print('髪の芯', len(v)); S.mesh('haircore', (v, N, f, c), lch(.40, .062, 57), 'hair', h=.03, attr=np.c_[t, np.full(len(v), -.5)], smooth=1)
def off_cloth(S, X, lift=.0035):
    """胴着・スカート・帯の内側へ入った毛を外へ出す。一本ずつでなく房ごと同じだけ動かし、房の厚みを保つ"""
    from scipy.spatial import cKDTree as KD
    G = [(KD(m['VNI'][0]), np.asarray(m['VNI'][0], float), norm(m['VNI'][1]), far) for m in S.m for nm, far in (('skirt', .22), ('bodice', .10), ('sash', .06)) if m['name'] == nm]; sh = X.shape; g = np.random.default_rng(3); n0 = 0
    def need(q):
        D = np.zeros_like(q)
        for kd, V, N, far in G: r = q + D; d, k = kd.query(r, distance_upper_bound=far, workers=-1); ok = np.isfinite(d); k = np.where(ok, k, 0); D += N[k] * np.where(ok, np.clip(lift - ((r - V[k]) * N[k]).sum(1), 0, None), 0)[:, None]
        return D
    # 深く埋もれる毛（元は服の中を通っていた房）は、布へ入る所で切り上げて襟元に収める
    d0 = np.linalg.norm(need(X.reshape(-1, 3)), axis=1).reshape(sh[:2]); deep = np.nonzero(d0.max(1) > .0095)[0]; t = np.linspace(0, 1, sh[1])
    fw = RB @ [0, 0, 1.]; nk = np.load(CACHE + '/posed.npz')['J_neck01'][0]; deep = np.array([i for i in deep if (X[i, np.argmax(d0[i] > .0040)] - nk) @ fw > -.010])  # 背中の毛は切らずに押し出す
    for i in deep:
        k = max(int(np.argmax(d0[i] > .0040)), 4); q = X[i, :k + 1].copy(); u = np.linspace(0, 1, k + 1); X[i] = np.stack([np.interp(t, u, q[:, c]) for c in range(3)], 1)
    print('襟元で切り上げた毛', len(deep))
    for it in range(5):
        Q = X.reshape(-1, 3); D = need(Q); l = np.linalg.norm(D, axis=1); n = int((l > 1e-5).sum()); n0 = n0 or n
        if it < 3:
            pick = g.choice(len(Q), 60000, replace=False); near = np.nonzero(KD(Q[l > 1e-4]).query(Q, distance_upper_bound=.03, workers=-1)[0] < .03)[0]; k = KD(Q[pick]).query(Q[near], 20, workers=-1)[1]; ln = l[pick][k]; o = np.argsort(ln, 1)[:, -6:]; W = np.take_along_axis(ln, o, 1).mean(1); dr = D[pick][k].sum(1); dr = dr / np.maximum(np.linalg.norm(dr, axis=1, keepdims=True), 1e-9); E = np.zeros_like(Q); E[near] = dr * W[:, None]; D = gf1(E.reshape(sh), 3., axis=1)
        else: D = D.reshape(sh)
        D[:, 0] = 0; X = X + D
    print('布の内側の毛の点', n0, '→', int((np.linalg.norm(need(X.reshape(-1, 3)), axis=1) > .0036).sum())); return X
def build(S):
    K = np.load(CACHE + '/hair.npz'); X, R, C = K['X'].astype(float), K['R'].astype(float), K['C'].astype(float); X = off_cloth(S, X); m, n = X.shape[:2]; V, N, I, T, s = hairs(list(zip(X, R)), 3); S.mesh('hair', (V, N, I, np.repeat(C.reshape(-1, 3), 3, 0)), HAIR, 'hair', h=.07, cast=3, attr=np.c_[T, s], strands=[m, n, 3]); core(S, X, K['core'], C)
if __name__ == '__main__': make()

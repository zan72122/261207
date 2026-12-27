"""プリンセスの体：顔立ちの台本 → 姿勢 → 顔だけ細かく割る → 骨と筋の彫り → 血色。目・睫毛・眉も実体で作る。"""
from human import *
ORIGIN = np.array([1.46, 0., -.04]); YAW = 30.
X = lambda a: rot([1, 0, 0], a)
Y = lambda a: rot([0, 1, 0], a)
Z = lambda a: rot([0, 0, 1], a)
RB = Y(YAW); tw = lambda p: np.asarray(p, float) @ RB.T + ORIGIN; tb = lambda p: (np.asarray(p, float) - ORIGIN) @ RB   # 体の座標（+Z 前、+X 本人の左）⇄ 世界
LOOK = np.array([.15, 1.50, 5.2])   # 視線の先（既定の視点）
FACE = {'eyes/@-eye-scale-incr': .78, 'eyes/@-eye-height2-incr': .72, 'eyes/@-eye-height1-incr': .22, 'eyes/@-eye-height3-incr': .26, 'eyes/@-eye-corner1-up': .20, 'eyes/@-eye-eyefold-down': .20, 'eyes/@-eye-eyefold-concave': .45, 'eyes/@-eye-bag-decr': .55,
 'nose/nose-scale-horiz-decr': .40, 'nose/nose-width3-decr': .34, 'nose/nose-width2-decr': .22, 'nose/nose-point-up': .26, 'nose/nose-point-width-decr': .36, 'nose/nose-volume-decr': .28, 'nose/nose-scale-vert-decr': .16, 'nose/nose-base-up': .12, 'nose/nose-curve-concave': .12, 'nose/nose-flaring-decr': .28,
 'mouth/mouth-upperlip-volume-incr': .40, 'mouth/mouth-lowerlip-volume-incr': .36, 'mouth/mouth-cupidsbow-incr': .38, 'mouth/mouth-scale-horiz-decr': .20, 'mouth/mouth-angles-up': .16, 'mouth/mouth-trans-up': .08, 'mouth/mouth-philtrum-volume-incr': .15,
 'chin/chin-width-decr': .48, 'chin/chin-triangle': .28, 'chin/chin-jaw-drop-decr': .18, 'chin/chin-prominent-incr': .14, 'chin/chin-height-decr': .08, 'chin/chin-bones-decr': .25, 'head/head-oval': .40, 'head/head-scale-horiz-decr': .15, 'head/head-fat-incr': .06, 'head/head-age-decr': .06,
 'cheek/@-cheek-bones-incr': .34, 'cheek/@-cheek-volume-incr': .16, 'cheek/@-cheek-trans-up': .16, 'eyebrows/eyebrows-trans-up': .28, 'eyebrows/eyebrows-angle-up': .12, 'forehead/forehead-trans-backward': .10,
 'neck/neck-scale-horiz-decr': .35, 'neck/neck-scale-depth-decr': .20, 'neck/neck-scale-vert-incr': .30, 'ears/@-ear-scale-decr': .30, 'ears/@-ear-wing-decr': .4, 'hands/@-hand-fingers-diameter-decr': .30, 'hands/@-hand-fingers-length-incr': .20, 'hands/@-hand-scale-decr': .10}
SMILE = dict(mouthSmileLeft=.33, mouthSmileRight=.30, cheekSquintLeft=.18, cheekSquintRight=.17, eyeSquintLeft=.05, eyeSquintRight=.05, mouthDimpleLeft=.10, mouthDimpleRight=.08, browInnerUp=.12, eyeLookDownLeft=.12, eyeLookDownRight=.12)
# 体は右の薔薇の柱へ、顔は光と見る人の方へ。左手が柱の薔薇に触れ、右腕に赤い薔薇の花束を抱く
SPEC = dict(
 rot={'root': Z(-1.5) , 'spine05': Z(2.5) @ X(1), 'spine04': Z(1.5) @ X(-1), 'spine03': X(1.5) @ Y(-2), 'spine02': X(1) @ Y(-3) @ Z(-1), 'spine01': X(-1) @ Y(-3), 'neck01': X(5) @ Y(-5), 'neck02': X(2) @ Y(-5) @ Z(-1), 'neck03': X(0) @ Y(-4) @ Z(-1), 'head': X(3) @ Y(-7) @ Z(-2.5), 'clavicle.L': Z(3) @ Y(-6), 'clavicle.R': Z(3), 'shoulder01.L': Z(3)},
 arm=dict(
  L=dict(wrist=[.500, 1.290, .300], pole=[.35, -1, -.35], point=[.86, .16, .42], back=[-.30, 1, .15], curl=[(4, 8, 8), (2, 10, 8), (12, 18, 12), (20, 26, 16), (26, 32, 20)], spread=[10, -5, -1, 4, 9]),
  R=dict(wrist=[-.075, 1.045, .245], pole=[-1, -.75, -.35], point=[.80, .36, .48], back=[-.05, -.42, 1], curl=[(14, 22, 18), (52, 58, 34), (56, 62, 38), (58, 64, 38), (58, 62, 36)], spread=[8, -2, 0, 2, 4])))
def shape():
    V, F, G = base()
    for r, w in (('caucasian', .60), ('asian', .40)): add(V, f'macrodetails/{r}-female-young', w)
    for m, w in (('average', .45), ('min', .55)): add(V, f'macrodetails/universal-female-young-averagemuscle-{m}weight', w); add(V, f'macrodetails/proportions/female-young-averagemuscle-{m}weight-idealproportions', w)
    for k, w in FACE.items():
        for s in ('lr' if '@' in k else 'x'): add(V, k.replace('@', s), w)
    for k in ('nipple-point-decr', 'nipple-size-decr'): add(V, 'breast/' + k, 1.)
    for k, w in SMILE.items(): unit(V, k, w)
    return V, F, G
def posed():
    V, F, G = shape(); bones, w = rig(); V = V - [0, V[:13380, 1].min(), 0] - [0, 0, V[grp('joint-pelvis')].mean(0)[2]]; V[:, 1] += .55; R = solve(V, bones, SPEC); root = np.eye(4); root[:3, :3] = RB; root[:3, 3] = ORIGIN * 10; Q, M, J, A = pose(V, bones, w, R, root); F = F[G == 'body']; P = lambda b, e=0: (M[b] @ np.append(J[b][e], 1))[:3] * .1
    return dict(V=V * .1, F=F, Q=Q * .1, M=M, J=J, A=A, P=P)
@nb.njit(parallel=True, cache=True)
def _hit(c, D, A, E1, E2):
    """c から D 方向への最初の命中距離（なければ 0）"""
    out = np.zeros(len(D))
    for i in nb.prange(len(D)):
        d = D[i]; best = 1e9
        for k in range(len(A)):
            e1 = E1[k]; e2 = E2[k]; p0 = d[1] * e2[2] - d[2] * e2[1]; p1 = d[2] * e2[0] - d[0] * e2[2]; p2 = d[0] * e2[1] - d[1] * e2[0]; det = e1[0] * p0 + e1[1] * p1 + e1[2] * p2
            if abs(det) < 1e-16: continue
            t0 = c[0] - A[k, 0]; t1 = c[1] - A[k, 1]; t2 = c[2] - A[k, 2]; u = (t0 * p0 + t1 * p1 + t2 * p2) / det
            if u < 0 or u > 1: continue
            q0 = t1 * e1[2] - t2 * e1[1]; q1 = t2 * e1[0] - t0 * e1[2]; q2 = t0 * e1[1] - t1 * e1[0]; v = (d[0] * q0 + d[1] * q1 + d[2] * q2) / det
            if v < 0 or u + v > 1: continue
            t = (e2[0] * q0 + e2[1] * q1 + e2[2] * q2) / det
            if t > 1e-6 and t < best: best = t
        out[i] = best if best < 1e8 else 0
    return out
def lids(P, I, c, r):
    """眼球の中心から外へ光線を放ち、瞼の縁の線を測る。上縁・下縁の点列（目頭→目尻）"""
    from scipy import ndimage as nd
    w = 420; th = np.tan(np.radians(56)); m = (np.linalg.norm(P[I].mean(1) - c, axis=1) < r * 2.6); T = P[I[m]]; g = (np.arange(w) + .5 - w / 2) / (w / 2) * th; X, Y_ = np.meshgrid(g, g, indexing='ij'); D = norm(np.stack([X, Y_, np.ones_like(X)], -1)).reshape(-1, 3); z = _hit(c, D, T[:, 0], T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]).reshape(w, w); miss = (z <= 0) | (z > r * 2.4); lab, n = nd.label(miss); k = lab[w // 2, w // 2] or lab[w // 2, w // 2 - 12]; m = nd.binary_fill_holes(lab == k); D = D.reshape(w, w, 3); up, lo = [], []
    for i in np.nonzero(m.any(1))[0]:
        js = np.nonzero(m[i])[0]
        for j, o, s in ((js[-1], up, 2), (js[0], lo, -2)): q = z[i, min(max(j + s, 0), w - 1)]; q = q if r * .8 < q < r * 1.6 else r * 1.03; o.append(c + D[i, j] * q)
    f = lambda q: nd.gaussian_filter1d(np.array(q), 5, axis=0, mode='nearest'); up, lo = f(up), f(lo)
    if abs(up[0][0]) > abs(up[-1][0]): up, lo = up[::-1], lo[::-1]
    return up, lo
def eyeball(V, s): e = V[grp(f'helper-{s}-eye')]; x = np.linalg.lstsq(np.c_[2 * e, np.ones(len(e))], (e ** 2).sum(1), rcond=None)[0]; return x[:3], np.sqrt(x[3] + (x[:3] ** 2).sum())
SKIN = (.815, .054, 45.)
def build():
    B = posed(); V = B['V']; reg = regions(); aw = np.zeros(len(V)); [np.add.at(aw, np.array(l)[:, 0].astype(int), np.array(l)[:, 1]) for k, l in rig()[1].items() if l and k.startswith(('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal'))]; A = B['A'][:, :3, :].reshape(-1, 12).copy(); A[:, [3, 7, 11]] *= .1; ec = {s: eyeball(V, s) for s in 'lr'}; E = (ec['l'][0] + ec['r'][0]) / 2; keys = ['lips', 'eyelids', 'ears', 'fingernails', 'inside-mouth']; R0 = np.stack([reg[k] for k in keys], 1); v, f, u = compact(V, B['F']); a, rg = A[u], R0[u]
    # 布と髪の計算用の体（姿勢つき、1段だけ滑らかに）
    vq, fq, qa, armw = catmull(v, f, a, aw[u]); T = qa.reshape(-1, 3, 4); vq = (T[:, :, :3] @ vq[:, :, None])[:, :, 0] + T[:, :, 3]; Iq = quadtris(fq)
    for _ in range(2): v, f, a, rg = catmull(v, f, a, rg)
    I = quadtris(f); hy = E[1]; hands = np.array([B['J'][f'finger3-1.{s}'][0] * .1 for s in 'LR'])
    def want(X):
        p = X[:, :3]; y = p[:, 1] - hy; w = np.full(len(p), .011); head = y > -.115; fr = ss(.035, .075, p[:, 2] - (E[2] - .075)) * head; w = np.where(y > -.26, .0075, w); w = np.where(head, .0075 - .0050 * fr, w); w = np.where((X[:, 15] > .3) | (X[:, 16] > .25), .0010, w); w = np.where((X[:, 17] > .4) & head, .0022, w)
        for h in hands: w = np.minimum(w, .0045 + .012 * ss(.09, .22, np.linalg.norm(p - h, axis=1)))
        return w
    P, I, a, rg = refine(v, I, want, (a, rg), 6); N = vnormals(P, I); fm = P[I[:, 0], 1] > hy - .12; m_ = {s: lids(P, I[fm], *ec[s]) for s in 'lr'}; print('顔と体', len(P), '頂点', len(I), '三角形')
    lip, lid, ear, nail, inm = rg.T; x, y, z = (P - E).T * 1e3; ax = np.abs(x); head = ss(-118, -95, y); front = ss(-55, -25, z) * head; g = lambda cx, cy, sx, sy: np.exp(-((ax - cx) / sx) ** 2 - ((y - cy) / sy) ** 2); lipm = ss(.42, .60, lip) * front; near = np.minimum(*[np.linalg.norm((P - ec[s][0]) * 1e3, axis=1) for s in 'lr'])
    # ---- 彫り（mm）：鎖骨、胸鎖乳突筋、手の腱と関節、唇の縦のゆるい起伏
    dsp = .04 * fbm(P, 1 / .012, 3, 5) * front * (1 - lipm) + lipm * .05 * fbm(P * [1, .25, 1], 1 / .0016, 2, 13); JP = lambda n, e=0: np.asarray(B['J'][n][e]) * .1
    for s in 'LR':
        a0, a1 = JP(f'clavicle.{s}'), JP(f'clavicle.{s}', 1); sx = np.sign(a1[0]); a0 = np.array([sx * .016, a0[1] - .004]); a1 = np.array([a1[0] * .97, a1[1] + .012]); q = P[:, :2]; t = ((q - a0) @ (a1 - a0)) / ((a1 - a0) @ (a1 - a0)); yl = a0[1] + (a1[1] - a0[1]) * t - .006 * np.sin(np.clip(t, 0, 1) * np.pi * 1.6); dy = (P[:, 1] - yl) * 1e3; w = ss(-.06, .10, t) * (1 - ss(.72, 1.02, t)) * ss(.1, .55, N[:, 2]) * (1 - head); dsp += w * (2.8 * np.exp(-(dy / 4.8) ** 2) - 2.5 * np.exp(-((dy - 12) / 8) ** 2) - 1.1 * np.exp(-((dy + 11) / 7) ** 2))
        e0 = np.array([sx * .058, hy - .055]); e1 = np.array([sx * .013, a0[1] + .004]); t = ((q - e0) @ (e1 - e0)) / ((e1 - e0) @ (e1 - e0)); dl = np.abs((q[:, 0] - e0[0]) * (e1 - e0)[1] - (q[:, 1] - e0[1]) * (e1 - e0)[0]) / np.linalg.norm(e1 - e0) * 1e3; dsp += 1.9 * np.exp(-(dl / 5) ** 2) * ss(.15, .55, t) * (1 - ss(.96, 1.06, t)) * ss(0, .4, N[:, 2])
    red = np.zeros(len(P))
    for s in 'LR':
        Wr = JP(f'wrist.{s}'); hm = np.where(np.linalg.norm(P - JP(f'finger3-1.{s}'), axis=1) < .13)[0]; p_, n_ = P[hm], N[hm]; n0 = norm(np.cross(JP(f'finger2-1.{s}') - Wr, JP(f'finger5-1.{s}') - Wr)); nw = nail[hm] > .6; n0 = n0 * (np.sign((n_[nw] @ n0).mean()) if nw.any() else 1); dor = ss(.10, .55, n_ @ n0); dd = np.zeros(len(hm)); kr = np.zeros(len(hm)); flat = lambda v: v - (v @ n0)[..., None] * n0
        for q in range(1, 6):
            kq = JP(f'finger{q}-1.{s}')
            if q > 1:
                a_ = Wr + (kq - Wr) * .1; ab = flat(kq - a_); w_ = flat(p_ - a_); t = (w_ @ ab) / (ab @ ab); lat = np.linalg.norm(w_ - t[:, None] * ab, axis=1); dd += .8 * np.exp(-(lat / .0022) ** 2) * dor * ss(.10, .55, t) * (1 - ss(.90, 1.04, t)); r_ = np.linalg.norm(flat(p_ - kq), axis=1); dd += 1.0 * np.exp(-(r_ / .0062) ** 2) * dor; kr += .8 * np.exp(-(r_ / .0075) ** 2) * dor
                if q < 5: dd -= .75 * np.exp(-(np.linalg.norm(flat(p_ - (kq + JP(f'finger{q + 1}-1.{s}')) / 2), axis=1) / .0065) ** 2) * dor
            for e, am in ((2, 1.), (3, .7)): j = JP(f'finger{q}-{e}.{s}'); t_ = norm(JP(f'finger{q}-{e}.{s}', 1) - j); x_ = (p_ - j) @ t_ * 1e3; lat = np.linalg.norm(flat(p_ - j) - ((p_ - j) @ t_)[:, None] * flat(t_), axis=1); win = np.exp(-(lat / .0068) ** 4) * dor; dd += win * .4 * am * np.exp(-(x_ / 4.6) ** 2); kr += am * np.exp(-(x_ / 5) ** 2) * win
        dd += -.22 * np.exp(-((nail[hm] - .34) / .16) ** 2) + .12 * ss(.5, .8, nail[hm]); dsp[hm] += dd; red[hm] = np.clip(kr, 0, 1.2)
    P1 = P + N * (dsp * 1e-3)[:, None]
    # ---- 血色（OKLCH）：頬・鼻先・耳・指先は血が透け、瞼は薄く、唇は薔薇色
    n1, n2 = fbm(P, 1 / .018, 3, 21), fbm(P, 1 / .0045, 2, 22); L = SKIN[0] + .012 * n1 + .010 * n2; C = SKIN[1] + .009 * n1 + .006 * n2; h = SKIN[2] + 4 * n1
    def tint(w, dL, dC, th): nonlocal L, C, h; L = L + dL * w; C = C + dC * w; h = h + (th - h) * np.clip(w, 0, 1) * .8
    tint(g(35, -28, 20, 14) * front, -.012, .015, 25); tint(g(24, -25, 14, 10) * front, -.006, .007, 30); tint(g(0, -42, 11, 9) * front, -.026, .022, 28); tint(ss(.4, .8, ear) * head, -.03, .030, 28); tint(g(0, -98, 14, 9) * front, -.012, .012, 32); tint((1 - ss(15, 27, near)) * front, -.026, .010, 28); tint(np.clip(lid, 0, 1) * front, -.045, .020, 24); tint(1 - head, .010, -.003, 50)
    from scipy.spatial import cKDTree as KD
    for s in 'lr': up, lo = m_[s]; du, dl = KD(up).query(P1)[0] * 1e3, KD(lo).query(P1)[0] * 1e3; tint(np.exp(-(du / 1.15) ** 2) * front, -.42, .0, 38); tint(np.exp(-(du / 3.4) ** 2) * front * (P[:, 1] > up[:, 1].mean() - .001), -.05, .014, 32); tint(np.exp(-(dl / .7) ** 2) * front, -.08, .016, 28)
    # 眉の下地：毛の間から見える淡い影
    for sg in (1, -1): bl = np.array(BROW) * [sg, 1]; bs = spline(np.c_[bl, np.zeros(len(bl))], 80)[:, :2]; d, k = KD(bs).query(np.stack([x, y], 1)); hw = np.interp(k / 79, [0, .1, .35, .65, 1], [3.0, 3.7, 3.5, 2.6, .7]); tint(np.exp(-(d / hw / .85) ** 2) * front * ss(-20, 0, z), -.12, .004, 48)
    for s in 'LR':
        for q in range(1, 6):
            for e, w, r in ((3, 1, .010), (2, 0, .008), (1, 0, .010)): tint(np.exp(-(np.linalg.norm(P - JP(f'finger{q}-{e}.{s}', w), axis=1) / r) ** 2) * .8, -.022, .026, 26)
    tint(red, -.024, .024, 24); nm = ss(.45, .62, nail) * (1 - head); tint(np.exp(-((nail - .34) / .14) ** 2) * (1 - head), -.045, .022, 26); tint(nm, .02, .026, 14); inner = ss(.55, 1., lip); lipc = lchv(.660 - .05 * inner + .012 * n2, .098 + .020 * inner + .008 * n1, 18 + 3 * n1); col = lchv(np.clip(L, .2, .93), np.clip(C, .01, .2), h) * (1 - lipm[:, None]) + lipc * lipm[:, None]; mouth = ss(.3, .7, inm) * (1 - lipm) * head; col = col * (1 - mouth[:, None]) + lch(.42, .10, 20) * mouth[:, None]
    # 肌の描き分け：つや（唇・鼻・爪）と、肌の薄さ（耳・鼻・指）
    attr = np.stack([np.clip(.35 * front + .5 * lipm + .4 * nm + .12 * g(0, -20, 12, 30) * front, 0, 1), lipm, np.clip(ss(.3, .8, ear) * head + .6 * g(0, -42, 14, 10) * front + .35 * (1 - head) * 0, 0, 1), nm], 1)
    # 瞬き：上瞼の縁から眉の下まで、眼球の中心まわりに下ろす重み（唇の値の負の側に相乗りさせる）
    bl = np.zeros(len(P)); an = []
    for s in 'lr':
        c = ec[s][0]; up, lo = m_[s]; d = P1 - c; w_ = np.abs(d[:, 0]) < .024; ang = np.degrees(np.arctan2(d[:, 1], d[:, 2])); uu = up[np.argsort(up[:, 0])] - c; ll = lo[np.argsort(lo[:, 0])] - c; au = np.interp(d[:, 0], uu[:, 0], np.degrees(np.arctan2(uu[:, 1], uu[:, 2]))); al = np.interp(d[:, 0], ll[:, 0], np.degrees(np.arctan2(ll[:, 1], ll[:, 2]))); x0, x1 = uu[0, 0], uu[-1, 0]; side = ss(x0 - .0015, x0 + .006, d[:, 0]) * (1 - ss(x1 - .006, x1 + .0015, d[:, 0])); mx = np.degrees(np.arctan2(uu[:, 1], uu[:, 2]) - np.arctan2(np.interp(uu[:, 0], ll[:, 0], ll[:, 1]), np.interp(uu[:, 0], ll[:, 0], ll[:, 2]))).max(); an.append(mx); gap = np.clip((au - al) / mx, 0, 1); near_ = np.linalg.norm(d, axis=1) < ec[s][1] * 1.9; w = near_ * (d[:, 2] > 0) * side * gap * ss(-7, -1.0, ang - au) * (1 - ss(3, 26, ang - au)); bl = np.maximum(bl, w)
    attr[:, 1] = np.where(bl > .002, -bl, attr[:, 1]); print('  瞬きの角度', np.round(an, 1))
    T = a.reshape(-1, 3, 4); Pw = (T[:, :, :3] @ P1[:, :, None])[:, :, 0] + T[:, :, 3]; H = B['M']['head'].copy(); H[:3, 3] *= .1; hd = P[:, 1] > hy - .16; idx = np.full(len(P), -1); idx[hd] = np.arange(hd.sum()); fI = idx[I]; fI = fI[(fI >= 0).all(1)]
    np.savez(CACHE + '/body.npz', P=Pw, N=vnormals(Pw, I), I=I, C=col, attr=attr, head=(P[:, 1] - hy)); np.savez(CACHE + '/head.npz', P=P1[hd], N=vnormals(P1, I)[hd], I=fI, lip=lipm[hd], lid=lid[hd], ear=ear[hd], E=E, H=H, ecl=ec['l'][0], ecr=ec['r'][0], er=ec['l'][1], upl=m_['l'][0], lol=m_['l'][1], upr=m_['r'][0], lor=m_['r'][1], blink=np.radians(np.mean(an)))
    names = [k for k in B['J'] if k.split('.')[0].startswith(('neck', 'spine', 'upperarm', 'lowerarm', 'wrist', 'finger', 'root', 'foot', 'clavicle', 'head'))]; np.savez(CACHE + '/posed.npz', v=vq, I=Iq, arm=armw, **{'J_' + k.replace('.', '_').replace('-', '_'): np.stack([B['P'](k), B['P'](k, 1)]) for k in names}); print('  目の中点(世界)', np.round(H[:3, :3] @ E + H[:3, 3], 3), '身長', round(float(vq[:, 1].max()), 3))
BROW = [[11.5, 15.0], [19, 18.0], [29, 20.6], [38, 20.6], [46, 16.8], [51, 12.6]]
# ---------------------------------------------- 目・睫毛・眉
IR, PUP = .0066, .0021
def eyes(S):
    D = np.load(CACHE + '/head.npz'); H = D['H']; r = float(D['er']) * .992; TL = np.arcsin(IR * 1.02 / r); parts, att, fr = [], [], []; tr = lambda p: np.asarray(p) @ H[:3, :3].T + H[:3, 3]
    for k, s in enumerate('lr'):
        c = tr(D['ec' + s]); z = norm(LOOK - c); fw = H[:3, 2] / np.linalg.norm(H[:3, 2]); z = norm(z * .92 + fw * .08); x = norm(np.cross(H[:3, 1], z)); y = np.cross(z, x); M = np.stack([x, y, z], 1); fr.append(dict(c=c.tolist(), x=x.tolist(), y=y.tolist(), z=z.tolist()))
        th = np.concatenate([np.linspace(0, TL * 1.05, 14), np.linspace(TL * 1.05, np.pi * .62, 22)[1:]]); a = np.linspace(0, 2 * np.pi, 57); Rc = r * .66; z0 = r * np.cos(TL) - np.sqrt(Rc ** 2 - (IR * 1.02) ** 2); q = np.where(th < TL * 1.06, 1, 0); ct = np.cos(th); cr = z0 * ct + np.sqrt(np.maximum(Rc ** 2 - (z0 * np.sin(th)) ** 2, 0)); rad = np.where(th < TL * 1.4, np.maximum(r, cr), r)
        loc = np.stack([np.sin(th)[None] * np.cos(a)[:, None] * rad, np.sin(th)[None] * np.sin(a)[:, None] * rad, np.broadcast_to(ct * rad, (57, len(th)))], -1); d = np.broadcast_to(th / TL, (57, len(th))); L = np.where(d < .36, .12, np.where(d < 1, .46, .86)); C = np.where(d < 1, .05, .016); hh = np.where(d < 1, 205., 60.); P, N, I, col = merge([Grid(c + loc @ M.T, away=c, col=lchv(L, C, hh))]); parts.append((P, N, I, col)); att.append(np.concatenate([loc.reshape(-1, 3) / r, np.full((loc.shape[0] * loc.shape[1], 1), k)], 1))
    p = cat(parts); S.mesh('eyes', p, lch(.86, .016, 60), 'eye', h=.012, attr=np.concatenate(att), eyes=fr, r=r, ir=IR, pup=PUP, ax=norm(H[:3, 0]).tolist(), fw=(RB @ [0, 0, 1.]).tolist(), blink=float(D['blink']))
def hairs(items, k=3):
    """細い毛の束を k 角の管に。items: [(点列(n,3), 太さ(n))]。同じ点数の物をまとめて作る"""
    P = np.stack([p for p, _ in items]); R = np.stack([r for _, r in items]); m, n = P.shape[:2]; T = norm(np.gradient(P, axis=1)); u = norm(np.cross(T[:, 0], np.array([.3, .5, .81]))); U = np.empty_like(P)
    for i in range(n): u = norm(u - T[:, i] * (u * T[:, i]).sum(1, keepdims=True)); U[:, i] = u
    Wd = np.cross(T, U); a = np.arange(k) * 2 * np.pi / k; N = U[:, :, None] * np.cos(a)[None, None, :, None] + Wd[:, :, None] * np.sin(a)[None, None, :, None]; V = P[:, :, None] + N * R[:, :, None, None]; i = np.arange(n - 1)[:, None] * k + np.arange(k); j = np.arange(n - 1)[:, None] * k + (np.arange(k) + 1) % k; q = np.stack([np.stack([i, j, j + k], -1), np.stack([i, j + k, i + k], -1)], 2).reshape(-1, 3); I = (q[None] + (np.arange(m) * n * k)[:, None, None]).reshape(-1, 3); return V.reshape(-1, 3), N.reshape(-1, 3), I, np.repeat(T[:, :, None], k, 2).reshape(-1, 3), np.broadcast_to(np.linspace(0, 1, n)[None, :, None], (m, n, k)).reshape(-1)
def facehair(S, seed=4):
    D = np.load(CACHE + '/head.npz'); H, E, P, N = D['H'], D['E'], D['P'], D['N']; rg = np.random.default_rng(seed); tr = lambda p: np.asarray(p) @ H[:3, :3].T + H[:3, 3]; st = []; fl = []; from scipy.spatial import cKDTree as KD
    for s in 'lr':
        c, up, lo = D['ec' + s], D['up' + s], D['lo' + s]; sg = 1 if s == 'l' else -1
        for q, n, L0, u_ in ((up, 104, .0094, 1), (lo, 40, .0040, 0)):
            t = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); t /= t[-1]; cl = np.sort((np.arange(n) + .5) / n + rg.normal(0, .5 / n, n)); gi = np.repeat(np.arange(n), rg.integers(2, 5, n))[:n]; gl = rg.uniform(.84, 1.12, n); gc = np.array([cl[gi == a].mean() if (gi == a).any() else 0 for a in range(n)])
            for i, u in enumerate(cl):
                if not .05 < u < .985: continue
                b = np.array([np.interp(u, t, q[:, k]) for k in range(3)]); out = norm(b - c); b = b + out * (.0007 if u_ else .0004) + rg.normal(0, .00012, 3); lat = np.interp(u, [0, .35, 1], [-.35, .10, .95]) * sg; ln = L0 * np.interp(u, [0, .12, .45, .8, 1], [.45, .68, 1., 1.24, .95]) * gl[gi[i]] * rg.uniform(.78, 1.08); dv = (gc[gi[i]] - u) * .022 * sg / ln * .0112 + rg.normal(0, .001); w = np.linspace(0, 1, 8)[:, None]
                if u_: d0 = norm(np.array([lat * .8, .12 + rg.normal(0, .05), 1.])); cu = np.array([lat * .46 + dv * 60, rg.normal(.90, .10), -.10])
                else: d0 = norm(np.array([lat * .62 + rg.normal(0, .07), -.40 + rg.normal(0, .06), .9])); cu = np.array([lat * .42 + dv * 80, rg.normal(.10, .12), .10])
                X = b + ln * (d0 * w + cu * w ** 2 * .52); fl.append(u_); st.append((tr(X), (.000125 if u_ else .000055) * rg.uniform(.75, 1.15) * (1 - .88 * np.linspace(0, 1, 8) ** 1.5)))
    V, Nn, I, T, s_ = hairs(st); s_ = s_ + np.repeat(np.array(fl) * 2., 8 * 3); S.mesh('lashes', (V, Nn, I), lch(.20, .022, 45), 'lash', h=.02, cast=1, attr=np.c_[T, s_])
    f = (N[:, 2] > .15) & (P[:, 1] > E[1] - .13); PF, NF = P[f], N[f]; T2 = KD(PF[:, :2])
    def surf(xy): d, i = T2.query(xy, k=4); w = 1 / (d + 1e-6); w /= w.sum(-1, keepdims=True); return (PF[i] * w[..., None]).sum(-2), norm((NF[i] * w[..., None]).sum(-2))
    st = []; bx = spline(np.c_[np.array(BROW), np.zeros(len(BROW))], 100)[:, :2] * 1e-3; hw = np.interp(np.linspace(0, 1, 100), [0, .10, .35, .65, 1], [3., 3.7, 3.5, 2.6, .7]) * 1e-3
    for sg in (1, -1):
        for i in range(560):
            u = rg.beta(1.15, 1.25) if i > 60 else rg.uniform(0, .25); k = u * 99; a = bx[int(k)]; v = np.clip(rg.normal(0, .48), -1, 1); tg = norm(bx[min(int(k) + 3, 99)] - bx[max(int(k) - 3, 0)]); nr = np.array([-tg[1], tg[0]]); b = a + nr * v * hw[int(k)]; an = np.radians(np.interp(u, [0, .12, .35, .7, 1], [78, 52, 24, 6, -4]) - v * np.interp(u, [0, .3, .7], [6, 26, 18]) + rg.normal(0, 7)); ln = np.interp(u, [0, .15, .6, 1], [5.5, 7.6, 7.4, 4.6]) * 1e-3 * rg.uniform(.7, 1.1); d = tg * np.cos(an) + nr * np.sin(an); w = np.linspace(0, 1, 6)[:, None]
            p, n = surf(E[:2] + (b + ln * (d * w - nr * np.sign(v + .2) * .12 * w ** 2)) * [sg, 1]); Xh = p + n * (.00008 + .0005 * np.sin(np.pi * np.clip(w * .85, 0, 1))); Xh[0] = p[0] - n[0] * .0002; st.append((tr(Xh), .000072 * rg.uniform(.7, 1.15) * (1 - .8 * np.linspace(0, 1, 6) ** 1.6)))
    V, Nn, I, T, s_ = hairs(st); S.mesh('brows', (V, Nn, I), lch(.34, .045, 48), 'lash', h=.02, cast=0, attr=np.c_[T, s_])
if __name__ == '__main__': build()

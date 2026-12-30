# 人と動物の造形。距離関数で肉づけし、骨の重みを付けて assets/people.bin へ。向きは +z、足もとが y=0、左が +x
import sys, time, numpy as np
from geo import *
SKIN, HAIR, CLOTH, KOMON, SHIMA, STRAW, FUR, GLOSS, PAPER, FACE, KASURI, FEATHER = range(12)
S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
lin = lambda c: np.power(np.array(c, float), 2.2)
class Fig(Mesh):
    def __init__(s, seed=1): super().__init__(seed); s.W = []; s.done = 0
    def sk(s, f):  # 直前に足した頂点へ重みを付ける。f(P)→{骨:重み}
        P = np.concatenate(s.P)[s.done:]; d = f(P) if callable(f) else {f: np.ones(len(P))}; ks = list(d); w = np.stack([np.broadcast_to(np.asarray(d[k], float), (len(P),)) for k in ks], 1); w = np.clip(w, 0, None); w /= w.sum(1, keepdims=True)
        o = np.argsort(-w, 1)[:, :4]; ww = np.take_along_axis(w, o, 1); ii = np.array(ks)[o]; 
        if ww.shape[1] < 4: q = 4 - ww.shape[1]; ww = np.pad(ww, ((0, 0), (0, q))); ii = np.pad(ii, ((0, 0), (0, q)))
        s.W.append((ii, ww / ww.sum(1, keepdims=True))); s.done = len(P) + s.done; return s
    def skin(s): return np.concatenate([a for a, _ in s.W]), np.concatenate([b for _, b in s.W])
    def sdf(s, f, lo, hi, step, tris, layer, col, colf=None):
        V, F, N = field(f, lo, hi, step, tris); C = np.asarray(col, float) if colf is None else colf(V, N); s.raw(V, N, V[:, :2] * 4, F, layer, C); return V
def grad(f, p, e=.002): return norm(np.stack([f(p + np.eye(3)[i] * e) - f(p - np.eye(3)[i] * e) for i in range(3)], 1))
def snap(f, p, off=0, it=14):  # 曲線を体の面へ吸いつける
    p = np.array(p, float)
    for _ in range(it): p = p - grad(f, p) * (f(p) - off)[:, None] * .8
    return p
def band(m, f, pts, w, th, layer, col, off=0., n=10, prof=5, fit=True, wf=None, closed=False):
    c = curve(pts, n) if n else np.asarray(pts, float); c = snap(f, c, off) if fit else c; t = norm(np.gradient(c, axis=0)); 
    if closed: t[0] = t[-1] = norm(t[0] + t[-1])
    nn = grad(f, c); nn = norm(nn - t * (nn * t).sum(1, keepdims=True)); b = np.cross(t, nn); a = np.linspace(-1, 1, prof); ws = np.full(len(c), w) if wf is None else w * wf(np.linspace(0, 1, len(c))); P = c[:, None] + b[:, None] * (a[None, :, None] * ws[:, None, None]) + nn[:, None] * ((th * np.sqrt(np.clip(1 - np.abs(a) ** 3, 0, 1)))[None, :, None] - .004 * (np.abs(a) > .99)[None, :, None])
    if fit: Q = P.reshape(-1, 3); d = f(Q); g = grad(f, Q); lo = np.tile(th * np.sqrt(np.clip(1 - np.abs(a) ** 3, 0, 1)) - .004 * (np.abs(a) > .99), len(c)) + off; Q = Q + g * np.clip(lo - d, 0, .05)[:, None]; P = Q.reshape(P.shape)
    N = norm(nn[:, None] * 1. + b[:, None] * (np.sign(a) * np.abs(a) ** 3 * 1.1)[None, :, None]); u, v = np.meshgrid(np.arange(prof) / (prof - 1), np.arange(len(c)) * .1); k = (np.arange(len(c) - 1)[:, None] * prof + np.arange(prof - 1)).ravel(); I = np.concatenate([np.stack([k, k + 1, k + prof], 1), np.stack([k + 1, k + prof + 1, k + prof], 1)]); p = P.reshape(-1, 3); q = np.cross(p[I[:, 1]] - p[I[:, 0]], p[I[:, 2]] - p[I[:, 0]]); I = I[:, ::-1] if (q * N.reshape(-1, 3)[I[:, 0]]).sum() < 0 else I
    return m.raw(p, N.reshape(-1, 3), np.stack([u, v], -1).reshape(-1, 2), I, layer, col)
B = dict(hips=0, spine=1, chest=2, neck=3, head=4, armL=5, foreL=6, handL=7, armR=8, foreR=9, handR=10, thL=11, shL=12, ftL=13, thR=14, shR=15, ftR=16, tail1=17, tail2=18)
def human(o):
    m = Fig(o['seed']); leg, tor, hr, sw, g = o['leg'], o['tor'], o['hr'], o['sw'], o['g']; hip = leg; nk = leg + tor; hy = nk + .150 * hr; ua, fa = o['arm']; lw = .062 * (sw / .125) ** .6; A = .72; c, s_ = np.cos(A), np.sin(A); kn, an = leg * .555, .065
    J = np.zeros((19, 3)); J[0] = (0, hip, 0); J[1] = (0, hip + tor * .22, 0); J[2] = (0, hip + tor * .52, 0); J[3] = (0, nk - .005, -.004); J[4] = (0, nk + .035 * hr, 0)
    for k, sg in ((5, 1), (8, -1)): J[k] = (sg * sw, nk - .052 * (tor / .36), -.004); J[k + 1] = J[k] + np.array([sg * c, -s_, 0]) * ua; J[k + 2] = J[k + 1] + np.array([sg * c, -s_, .06]) / np.linalg.norm([c, s_, .06]) * fa
    for k, sg in ((11, 1), (14, -1)): J[k] = (sg * lw, hip - .01, 0); J[k + 1] = (sg * lw, kn, .012); J[k + 2] = (sg * lw, an, -.004)
    J[17] = (0, nk + .06 * hr, -.105 * hr); J[18] = (0, nk - .14, -.118 * hr)
    sk = o['skin']; H = lambda x, y, z: np.array([x * hr, hy + y * hr, z * hr])
    # 頭と顔
    face = lambda p: smin(smin(ell(p, H(0, .012, -.004), np.array([.100, .112, .106]) * hr), ell(p, H(0, -.040, .020), np.array([.080 * o.get('jaw', 1), .072, .080]) * hr), .045 * hr), ell(p, H(0, -.028, .1085), np.array([.0095, .011, .009]) * hr * o.get('nose', 1)), .016 * hr)
    ear = lambda p: np.minimum(*[smax(ell(p, H(q * .101, -.012, -.012), np.array([.014, .031, .021]) * hr), -ell(p, H(q * .114, -.010, -.004), np.array([.010, .019, .011]) * hr), .006) for q in (1, -1)])
    headf = lambda p: smin(smin(face(p), ear(p), .008), cap(p, (0, nk - .03, -.008), H(0, -.05, -.008), .040 * hr * o.get('neck', 1), .038 * hr * o.get('neck', 1)), .02 * hr)
    V, F, N = field(headf, H(-.13, -.21, -.13), H(.13, .14, .14), .0075, o.get('ht', 1700)); U = np.stack([(V[:, 0] / hr) / .20 + .5, (V[:, 1] - hy) / hr / .20 + .5], 1); m.raw(V, N, U, F, FACE, sk); m.sk(lambda P: {4: S(nk + .0, nk + .045 * hr, P[:, 1]), 3: 1 - S(nk - .0, nk + .045 * hr, P[:, 1]) + 1e-6})
    o['hairf'](m, o, H, headf, J, hy, nk, hr)
    # 小袖。上半身と裾を一枚の布として作る
    hem, wst = o['hem'], hip + tor * .27; sw2 = sw + .012; rx = lambda y: np.interp(y, [hem, hip * .82, wst, hip + tor * .55, nk - .045, nk + .02], np.array([.128, .118, .092, .108, .098, .052]) * g * np.array([o.get('flare', 1), 1.02, 1, 1, sw / .125 / g, .92 / g ** .7])); rz = lambda y: np.interp(y, [hem, hip * .82, wst, hip + tor * .55, nk - .045, nk + .02], np.array([.108, .100, .076, .083, .066, .050]) * g * np.array([o.get('flare', 1), 1, o.get('belly', 1), 1, 1, 1 / g ** .7])); st = o.get('stoop', 0)
    def robe(p, inner=0.):
        y = p[:, 1]; a, b = rx(y) - inner, rz(y) - inner; q = np.sqrt((p[:, 0] / a) ** 2 + ((p[:, 2] - st * S(wst, nk, y)) / b) ** 2); fold = o.get('fold', .0055) * S(wst - .02, hem, y) * (np.sin(np.arctan2(p[:, 0], p[:, 2]) * 9 + y * 5) + .6 * np.sin(np.arctan2(p[:, 0], p[:, 2]) * 5 - 1)); d = (q - 1) * np.minimum(a, b) * .92 - fold; return smax(smax(d, hem - y, .006), y - (nk + .012), .012)
    slv = o.get('sleeve', .86); def_arm = lambda k: (J[k], J[k] + (J[k + 1] - J[k]) * slv + (J[k + 2] - J[k + 1]) * max(0, slv - 1))
    def sleeve(p, inner=0.):
        r = []
        for k in (5, 8): a, b = def_arm(k); ax = norm(b - a); e = b + ax * .03; r.append(smax(cap(p, a, e, .049 * g ** .6 * o.get('sr', 1) - inner, .064 * g ** .5 * o.get('sr', 1) - inner) - .0022 * np.sin((p - a) @ ax * 95 + p[:, 2] * 40) * (inner == 0), (p - b) @ ax, .010))
        return np.minimum(*r)
    lap = lambda p: 0.; body = lambda p: smax(smin(robe(p), sleeve(p), .030), -np.minimum(np.maximum(robe(p, .019), (p[:, 1] - (hem + .10))), sleeve(p, .018)), .006); sh = J[5][1]
    lo, hi = [-sw - ua - .08, hem - .02, -.2 * g], [sw + ua + .08, nk + .03, .2 * g]
    def cw(P):
        y, x = P[:, 1], np.abs(P[:, 0]); arm = S(sw - .030, sw + .045, x) * S(sh - .17 * (tor / .36), sh - .06, y + (x - sw) * .9); up = S(wst - .02, wst + tor * .30, y); mid = S(hip - .02, wst + .02, y) * (1 - up); t = S(hip - .01, hip - .16, y) * o.get('thw', .80); L = S(-.05, .05, P[:, 0]); b = (1 - arm); kz = t * S(kn + .06, kn - .05, y) * .45
        fo = lambda k: (S(-.03, .04, (P - J[k + 1]) @ norm(J[k + 1] - J[k])) if slv > 1 else np.zeros(len(P)))
        return {5: arm * (P[:, 0] > 0) * (1 - fo(5)), 8: arm * (P[:, 0] < 0) * (1 - fo(8)), 6: arm * (P[:, 0] > 0) * fo(5), 9: arm * (P[:, 0] < 0) * fo(8), 2: b * up, 1: b * mid, 0: b * (1 - up - mid) * (1 - t) + 1e-6, 11: b * (1 - up - mid) * t * L * (1 - kz), 14: b * (1 - up - mid) * t * (1 - L) * (1 - kz), 12: b * (1 - up - mid) * t * L * kz, 15: b * (1 - up - mid) * t * (1 - L) * kz}
    m.sdf(body, lo, hi, .0095 * o.get('sc', 1), o.get('bt', 3000), o['pat'], o['robe']); m.sk(cw)
    outer = lambda p: smin(robe(p), sleeve(p), .030)
    gp = lambda u, v: np.stack([(u - .5) * .100 * (1 - v * .9), nk + .020 - v * .088, st + .030 + (.09 * g) * np.clip(v * 2.5, 0, 1)], -1); uu, vv = np.meshgrid(np.linspace(0, 1, 9), np.linspace(0, 1, 8)); Q = snap(outer_ := (lambda p: smin(robe(p), sleeve(p), .030)), gp(uu, vv).reshape(-1, 3), .0028, 26); a = (np.arange(7)[:, None] * 9 + np.arange(8)).ravel(); I = np.concatenate([np.stack([a, a + 9, a + 1], 1), np.stack([a + 1, a + 9, a + 10], 1)]); m.raw(Q, grad(outer_, Q), Q[:, :2], I, SKIN, sk); m.sk(2)
    # 衿：左前身頃が上（正面から見て「y」）
    y0 = nk + .004; f = lambda x, y, z: (x, y, z); yc = hip + tor * .52; zf = .09 * g + st
    for q, layer, col, wd, off in ((-1, PAPER, o.get('eri2', (.86, .84, .80)), .014, .0045), (1, PAPER, o.get('eri2', (.86, .84, .80)), .014, .0050)):
        band(m, outer, [(q * .012, nk + .012, -.046), (q * .040, nk + .010, -.018), (q * .038, nk - .004, .030), (q * .017, nk - .038, zf * .8), (-q * .002, nk - .066, zf)], wd * .82, .004, layer, col, off - .002, 6); m.sk(2)
    for q, off in ((-1, .004), (1, .0060)):
        band(m, outer, [(q * .004, nk + .004, -.052), (q * .046, nk + .001, -.020), (q * .047, nk - .014, .030), (q * .026, nk - .050, zf)] + ([(-q * .018, yc + .012, zf), (-q * .058, wst + .02, zf * .8)] if q > 0 else [(q * .008, nk - .082, zf)]), .0135 * g ** .3, .0042, o['pat'] if o.get('erisame') else CLOTH, o['eri'], off, 7); m.sk(cw)
    zz = .16 * g; band(m, robe, [(-.050 * g, wst - .03, zz), (-.056 * g, hip * .8, zz), (-.060 * g, hem + .06, zz), (-.058 * g, hem + .012, zz)], .0042, .0042, o['pat'], np.asarray(o['robe']) * .80, .0, 6, 5); m.sk(cw)
    hm = lambda y: [(np.sin(a) * rx(y), y, np.cos(a) * rz(y)) for a in np.linspace(0, TAU, 33)]; band(m, robe, hm(hem + .010), .0085, .0040, CLOTH, o['eri'], .0, 0, 5, closed=True); m.sk(cw)
    # 帯
    ring = lambda y, k=1.: [(np.sin(a) * rx(y) * k, y, np.cos(a) * rz(y) * k + st * S(wst, nk, y)) for a in np.linspace(0, TAU, 25)]
    band(m, outer, ring(wst + .008), .033 * o.get('obiw', 1), .010, o.get('obip', CLOTH), o['obi'], .001, 0, 7, closed=True); m.sk({1: 1, 0: .35} if False else (lambda P: {1: np.full(len(P), .75), 0: np.full(len(P), .25)}))
    if o.get('himo') is not None: band(m, outer, ring(wst + .008), .006, .005, CLOTH, o['himo'], .009, 0, 5, closed=True); m.sk(lambda P: {1: np.full(len(P), .75), 0: np.full(len(P), .25)})
    if o.get('knot', 1):
        zb = -rz(wst) - .014 + 0; kn2 = lambda p: np.minimum.reduce([ell(p, (q * .036, wst + .018 + .004 * q, zb - .006), (.040, .021, .017)) for q in (1, -1)] + [ell(p, (0, wst + .016, zb - .014), (.016, .020, .014))] + [ell(p, (q * .026, wst - .040, zb - .004), (.019, .046, .010)) for q in (1, -1)]); m.sdf(kn2, [-.1, wst - .1, zb - .05], [.1, wst + .06, zb + .04], .0065, 420, o.get('obip', CLOTH), np.asarray(o['obi']) * .95); m.sk(lambda P: {1: np.full(len(P), .75), 0: np.full(len(P), .25)})
    if o.get('tasuki') is not None:  # 襷：背でばってん、前は脇をくぐる
        zf2, zb2 = .1 * g + st, -.09 * g + st; yk = J[5][1]
        for q in (1, -1): band(m, outer, [(-q * (sw - .035), yk - .10, zb2 * .75), (0, yk - .035, zb2 * 1.1), (q * (sw - .045), yk + .035, zb2 * .5), (q * (sw - .028), yk + .055, 0), (q * (sw - .030), yk + .012, zf2 * .55), (q * (sw - .022), yk - .070, zf2 * .55), (q * (sw - .012), yk - .118, .01), (q * (sw - .035), yk - .10, zb2 * .75)], .0105, .005, CLOTH, o['tasuki'], .003 + .003 * (q > 0), 7); m.sk(2)
        kk = lambda p: np.minimum.reduce([ell(p, (q * .030, yk - .042, zb2 * 1.05 - .010), (.030, .014, .010)) for q in (1, -1)] + [ell(p, (0, yk - .042, zb2 * 1.05 - .014), (.010, .013, .010))]); m.sdf(kk, [-.08, yk - .08, zb2 * 1.05 - .04], [.08, yk, zb2 * 1.05 + .02], .006, 260, CLOTH, o['tasuki']); m.sk(2)
    if o.get('apron') is not None:
        ap = lambda u, v: np.stack([(u - .5) * (.17 + .05 * v) * g, wst - .012 - v * (wst - hem) * .78, np.sqrt(np.clip(1 - ((u - .5) * (.17 + .05 * v) * g / rx(wst - .012 - v * (wst - hem) * .78)) ** 2, .05, 1)) * rz(wst - .012 - v * (wst - hem) * .78) + .007 + .003 * np.sin(u * 14)], -1); m.grid(ap, 10, 8, o.get('app', CLOTH), o['apron'], flip=False)
        V_, N_ = m.P[-1], m.N[-1]; 
        if N_[:, 2].mean() < 0: m.N[-1] = -N_; m.I[-1] = m.I[-1][:, ::-1]
        m.sk(cw)
    if o.get('vest') is not None:  # 袖なし羽織
        vs = lambda p: smax(smax(smax(robe(p) - .010, -(robe(p) - .001), .003), hip - .03 - p[:, 1], .005), -np.maximum.reduce([np.abs(p[:, 0]) - (.012 + .055 * S(nk - .16, nk, p[:, 1]) + .028 * S(nk - .2, hip, p[:, 1])), -p[:, 2]]), .005); vv = lambda p: smax(vs(p), smax(np.abs(p[:, 0]) - sw - .012, -1 * np.ones(len(p)), .001), .004); m.sdf(vv, [-sw - .1, hip - .06, -.2 * g], [sw + .1, nk + .03, .2 * g], .0095, 1500, o.get('vesp', CLOTH), o['vest']); m.sk(cw)
    # 腕と手
    for k, q in ((5, 1), (8, -1)):
        a, b, h = J[k], J[k + 1], J[k + 2]; d = norm(h - b); fw = np.array([0, 0, 1.]); up = norm(np.cross(d, fw)) * q; fw = norm(np.cross(up, d)) * q if False else fw; hc = h + d * .030 * hr; R = np.stack([d, up if up[1] > 0 else -up, fw], 1)
        def hand(p, z=hr):
            l = (p - h) @ R / z; pal = ell(l, (.030, -.002, 0), (.033, .015, .026)); fin = [cap(l, (.050, .001, .019 - i * .0125), (.070 - .004 * abs(i - 1.3), -.012, .019 - i * .0125), .0082, .0074) for i in range(4)]; fin2 = [cap(l, (.070 - .004 * abs(i - 1.3), -.012, .019 - i * .0125), (.058, -.029, .018 - i * .0118), .0074, .0066) for i in range(4)]; th = np.minimum(cap(l, (.018, -.006, .022), (.040, -.020, .034), .0092, .008), cap(l, (.040, -.020, .034), (.056, -.029, .024), .008, .0068)); f_ = np.minimum.reduce([smin(x, y, .004) for x, y in zip(fin, fin2)]); return smin(smin(pal, f_, .006), th, .008) * z
        arm = lambda p: smin(cap(p, a + (b - a) * .5, b, .030 * g ** .4, .0275 * g ** .3), cap(p, b, h, .0275 * g ** .3, .0195 * g ** .2), .01); m.sdf(lambda p: smin(arm(p), hand(p), .012), np.minimum(a, h) - .10, np.maximum(b, h) + .10, .0058 * hr, o.get('at', 900), SKIN, sk)
        m.sk(lambda P: (lambda t, u: {k: 1 - S(-.03, .03, t) + 1e-6, k + 1: S(-.03, .03, t) * (1 - S(-.015, .012, u)), k + 2: S(-.015, .012, u)})((P - b) @ norm(b - a), (P - h) @ d))
        if o.get('sleeve2') is not None:
            a2 = b + (h - b) * .1; e2 = b + (h - b) * .82; m.sdf(lambda p: smax(cap(p, a2, e2 + d * .05, .0375, .029), (p - e2) @ d, .004), np.minimum(a2, e2) - .06, np.maximum(a2, e2) + .06, .0075, 300, CLOTH, o['sleeve2']); m.sk(k + 1)
    # 脚・脚絆・草鞋
    for k, q in ((11, 1), (14, -1)):
        a, b, h = J[k], J[k + 1], J[k + 2]; gl = g ** .45; legf = lambda p: smin(cap(p, a - (0, .06, 0), b, .050 * gl, .035 * gl), smin(cap(p, b, b + (h - b) * .45 + (0, 0, -.006), .034 * gl, .0355 * gl), cap(p, b + (h - b) * .45 + (0, 0, -.006), h, .0355 * gl, .024 * gl), .01), .014); foot = lambda p: smin(ell(p, h + np.array([0, -.022, .026]) * hr, np.array([.029, .027, .050]) * hr), ell(p, h + np.array([q * .002, -.036, .068]) * hr, np.array([.031, .017, .034]) * hr), .02)
        lsk = lambda P: (lambda t, u: {k: S(-.035, .035, t) + 1e-6, k + 1: (1 - S(-.035, .035, t)) * S(-.02, .015, u), k + 2: 1 - S(-.02, .015, u)})(P[:, 1] - b[1], P[:, 1] - h[1])
        m.sdf(lambda p: smin(legf(p), foot(p), .015), np.minimum(a, h) - (.08, .08, .08), np.maximum(a, h) + (.08, 0, .13), .0075, o.get('lt', 700), SKIN if o.get('mono') is None else CLOTH, sk if o.get('mono') is None else o['mono']); m.sk(lsk)
        if o.get('kyahan') is not None:
            m.sdf(lambda p: smax(smax(legf(p) - .0055, p[:, 1] - (kn - .035), .004), h[1] + .012 - p[:, 1], .004), h - (.07, .02, .07), b + (.07, .02, .07), .0065, 480, o.get('kyap', CLOTH), o['kyahan']); m.sk(k + 1)
            for yy in (kn - .050, h[1] + .030): w = np.linspace(0, TAU, 13); band(m, legf, np.stack([a[0] + np.cos(w) * .04, np.full(13, yy), np.sin(w) * .04], 1), .0042, .004, CLOTH, o.get('kyah', np.asarray(o['kyahan']) * .55), .0055, 0, 3, closed=True); m.sk(k + 1)
        so = lambda p: smax(ell(p, h + np.array([q * .001, -.058, .040]) * hr, np.array([.041, .040, .094]) * hr), np.abs(p[:, 1] - (h[1] - .0535 * hr)) - .0075 * hr, .004); m.sdf(so, h + np.array([-.06, -.08, -.08]) * hr, h + np.array([.06, -.02, .16]) * hr, .0065 * hr, 260, STRAW, lin([.80, .66, .40])); m.sk(k + 2)
        sm = lambda p: smin(foot(p), legf(p), .015); wr = lambda x, y, z: h + np.array([x, y, z]) * hr
        for pts in ([wr(-.036, -.045, .012), wr(-.024, -.012, .040), wr(q * .004, -.018, .080)], [wr(.036, -.045, .012), wr(.024, -.012, .040), wr(q * .004, -.018, .080)], [wr(-.036, -.045, -.012), wr(-.028, -.004, .012), wr(0, .003, .030), wr(.028, -.004, .012), wr(.036, -.045, -.012)]): band(m, sm, pts, .0052, .0045, STRAW, lin([.78, .62, .36]), .001, 5, 3); m.sk(k + 2)
    return m, J, o
# ── 髪
def cut(p, y): return p[:, 1] - y
BLK = lin([.115, .095, .100])
def hair_hime(m, o, H, hd, J, hy, nk, hr):
    q = lambda p: (p - (0, hy, 0)) / hr; col = o['hair']
    def cap_(p):
        l = q(p); an = np.arctan2(l[:, 0], l[:, 2]); st = .0013 * np.sin(an * 46) + .0010 * np.sin(an * 23 + 1.3); d = smin(ell(l, (0, .024, -.010), (.1135, .114, .1195)), ell(l, (0, -.030, -.050), (.100, .080, .076)), .03); fr = np.maximum(np.maximum(np.abs(l[:, 0]) - .0755, l[:, 1] - (.041 + .0030 * np.sin(l[:, 0] * 190) - 1.1 * l[:, 0] ** 2)), -(l[:, 2] - .012)); return smax(smax(d - st, -fr, .010), -(l[:, 1] + .092 + .3 * l[:, 2]), .008) * hr
    def side(p):
        l = q(p); r = []; y = l[:, 1]; t = np.clip((.045 - y) / .150, 0, 1); x0 = np.interp(t, [0, .35, 1], [.0985, .0945, .0850]); z0 = np.interp(t, [0, .5, 1], [.030, .040, .042]); u = np.abs(l[:, 0]) - x0; v = l[:, 2] - z0; d = (np.sqrt((u / .0105) ** 2 + (v / .0265) ** 2) - 1) * .0098 - .0012 * np.sin(v * 520)
        return smax(smax(d, y - .06, .01), -(y + .102 + .10 * (l[:, 2] - .04)), .003) * hr
    m.sdf(lambda p: smin(cap_(p), side(p), .010 * hr), H(-.15, -.14, -.16), H(.15, .16, .15), .0056, 3600, HAIR, col); m.sk(4)
    def tail(p):  # 背へ流して白い紙で束ねた長い髪
        y = p[:, 1]; top, bot = nk + .075 * hr, o['tail']; t = np.clip((top - y) / (top - bot), 0, 1); w = np.interp(t, [0, .13, .22, .45, .80, 1], [.052, .034, .027, .044, .040, .020]) * hr; zz = np.interp(t, [0, .15, .4, 1], [-.080, -.118, -.128, -.118]) * hr - .012; x = p[:, 0]; d = (np.sqrt((x / w) ** 2 + ((p[:, 2] - zz) / (w * .62)) ** 2) - 1) * w * .62 * .8 - .0016 * np.sin(x * 330 + t * 5); return smax(smax(d, bot - y + .006 * np.sin(x * 200), .006), y - top, .02)
    m.sdf(tail, [-.09, o['tail'] - .02, -.22 * hr], [.09, nk + .1 * hr, -.03], .0068, 1100, HAIR, col); tw = lambda P: (lambda a, b: {4: a, 17: (1 - a) * (1 - b), 18: (1 - a) * b})(S(nk + .0, nk + .07 * hr, P[:, 1]), S(J[18][1] + .10, J[18][1] - .08, P[:, 1])); m.sk(tw); L = nk + .075 * hr - o['tail']
    for t, w in ((.185, .012), (.80, .007)):
        y = nk + .075 * hr - L * t; w_ = np.linspace(0, TAU, 15); z0 = float(np.interp(t, [0, .15, .4, 1], [-.080, -.118, -.128, -.118]) * hr - .012); band(m, tail, np.stack([np.cos(w_) * .05, np.full(15, y), z0 + np.sin(w_) * .04], 1), w, .005, PAPER, (.88, .87, .84), .001, 0, 5, closed=True); m.sk(tw)
    kk = lambda p: np.minimum.reduce([ell(p, (s * .026, nk + .075 * hr - L * .185 + .004, -.150 * hr), (.026, .013, .006)) for s in (1, -1)] + [ell(p, (s * .017, nk + .075 * hr - L * .185 - .030, -.150 * hr), (.010, .030, .005)) for s in (1, -1)]); m.sdf(kk, [-.07, nk - .12, -.19 * hr], [.07, nk + .08, -.12 * hr], .0055, 260, PAPER, (.90, .89, .86)); m.sk(tw)
def hair_bob(m, o, H, hd, J, hy, nk, hr):
    q = lambda p: (p - (0, hy, 0)) / hr
    def f(p): l = q(p); an = np.arctan2(l[:, 0], l[:, 2]); st = .0013 * np.sin(an * 40) + .001 * np.sin(an * 21); d = smin(ell(l, (0, .022, -.010), (.117, .115, .121)), ell(l, (0, -.040, -.024), (.112, .072, .100)), .03); fr = np.maximum(np.maximum(np.abs(l[:, 0]) - .078, l[:, 1] - (.036 + .003 * np.sin(l[:, 0] * 170))), -(l[:, 2] - .020)); return smax(smax(d - st, -fr, .010), -(l[:, 1] + .088), .006) * hr
    m.sdf(f, H(-.15, -.14, -.16), H(.15, .16, .15), .0065, 2000, HAIR, o['hair']); m.sk(4)
    rb = lambda p: np.minimum.reduce([ell(p, H(.082 + s * .022, .075, .045), np.array([.022, .013, .010]) * hr) for s in (1, -1)] + [ell(p, H(.082, .075, .052), np.array([.008, .010, .008]) * hr)]); m.sdf(rb, H(.03, .04, .01), H(.14, .11, .09), .0055, 240, CLOTH, lin([.78, .18, .16])); m.sk(4)
def hair_boy(m, o, H, hd, J, hy, nk, hr):
    q = lambda p: (p - (0, hy, 0)) / hr
    def f(p): l = q(p); an = np.arctan2(l[:, 0], l[:, 2]); st = .0016 * np.sin(an * 34 + l[:, 1] * 60); d = ell(l, (0, .020, -.012), (.110, .111, .114)); fr = np.maximum(l[:, 1] - (.050 + .010 * np.cos(l[:, 0] * 48) - 1.6 * l[:, 0] ** 2), -(l[:, 2] - .018)); si = np.maximum(-(l[:, 2] + .030), l[:, 1] - .012); return smax(smax(smax(d - st, -fr, .008), -si, .008), -(l[:, 1] + .062), .008) * hr
    m.sdf(f, H(-.15, -.14, -.16), H(.15, .16, .15), .0065, 1500, HAIR, o['hair']); m.sk(4)
    tk = lambda p: np.minimum(cap(p, H(0, .125, -.030), H(0, .150, -.034), .017 * hr, .012 * hr), smin(cap(p, H(0, .155, -.034), H(.004, .196, -.030), .013 * hr, .020 * hr), cap(p, H(0, .19, -.03), H(-.012, .206, -.018), .015 * hr, .005 * hr), .01)); m.sdf(tk, H(-.05, .10, -.08), H(.05, .24, .02), .0055, 420, HAIR, o['hair']); m.sk(4); w = np.linspace(0, TAU, 11); band(m, tk, np.stack([np.cos(w) * .02 * hr, np.full(11, hy + .150 * hr), -.034 * hr + np.sin(w) * .02 * hr], 1), .006, .003, CLOTH, lin([.75, .2, .15]), .001, 0, 3, closed=True); m.sk(4)
def hair_baa(m, o, H, hd, J, hy, nk, hr):
    q = lambda p: (p - (0, hy, 0)) / hr
    def f(p): l = q(p); an = np.arctan2(l[:, 0], l[:, 1] - .0); st = .0014 * np.sin(l[:, 0] * 260); d = ell(l, (0, .018, -.012), (.109, .107, .112)); fr = np.maximum(l[:, 1] - (.062 - 2.4 * l[:, 0] ** 2), -(l[:, 2] - .006)); si = np.maximum(-(l[:, 2] + .024), l[:, 1] - .008); return smax(smax(smax(d - st, -fr, .008), -si, .008), -(l[:, 1] + .062), .010) * hr
    m.sdf(f, H(-.15, -.14, -.16), H(.15, .16, .15), .0068, 1000, HAIR, o['hair']); m.sk(4); bun = lambda p: ell(p, H(0, -.020, -.122), np.array([.042, .036, .030]) * hr) - .0014 * np.sin(p[:, 1] * 420) ; m.sdf(bun, H(-.07, -.08, -.18), H(.07, .05, -.06), .006, 360, HAIR, o['hair']); m.sk(4)
    def tn(p): l = q(p); d = ell(l, (0, .026, -.014), (.1185, .1165, .1215)) - .0016 * np.sin(l[:, 0] * 70 + l[:, 2] * 40); return smax(smax(smax(d, -(d + .009), .002), -(l[:, 1] - (.050 - .55 * (l[:, 2] - .02) * (l[:, 2] < .02) * -1 * -1 - .0)), .006), -(l[:, 1] + .02), .004) * hr
    m.sdf(tn, H(-.15, -.06, -.17), H(.15, .17, .15), .0066, 1300, KASURI, (.86, .87, .88)); m.sk(4); kt = lambda p: np.minimum.reduce([ell(p, H(s * .026, .000, -.150), np.array([.030, .014, .010]) * hr) for s in (1, -1)] + [ell(p, H(0, .0, -.152), np.array([.011, .013, .011]) * hr)]); m.sdf(kt, H(-.08, -.04, -.19), H(.08, .04, -.11), .006, 240, KASURI, (.86, .87, .88)); m.sk(4)
def hair_jii(m, o, H, hd, J, hy, nk, hr):
    q = lambda p: (p - (0, hy, 0)) / hr
    def f(p): l = q(p); st = .0022 * np.sin(l[:, 1] * 210 + l[:, 0] * 90 + l[:, 2] * 130); d = ell(l, (0, .012, -.012), (.111, .110, .114)); band_ = np.maximum(l[:, 1] - (.045 + .25 * -np.minimum(l[:, 2], 0)), -(l[:, 1] + .058)); return smax(smax(d - st, band_, .010), np.maximum(l[:, 2] - .012, -1), .008) * hr
    m.sdf(f, H(-.15, -.14, -.16), H(.15, .16, .15), .0065, 1100, HAIR, o['hair']); m.sk(4)
    mage = lambda p: smin(cap(p, H(0, .108, -.055), H(0, .134, -.040), .014 * hr, .012 * hr), cap(p, H(0, .134, -.040), H(0, .137, -.004), .013 * hr, .008 * hr), .008); m.sdf(mage, H(-.04, .07, -.1), H(.04, .17, .03), .0055, 260, HAIR, o['hair']); m.sk(4)
    def beard(p): l = q(p); return smax(smin(ell(l, (0, -.108, .072), (.034, .036, .024)), cap(l, (0, -.120, .078), (.004, -.165, .070), .019, .004), .012) - .0016 * np.sin(l[:, 0] * 300), -(ell(l, (0, -.070, .098), (.026, .012, .03))), .004) * hr
    m.sdf(beard, H(-.07, -.19, .0), H(.07, -.05, .13), .0055, 460, HAIR, o['hair']); m.sk(4)
    for s in (1, -1): br = lambda p: cap(p, H(s * .020, .038, .100), H(s * .058, .034, .080), .0075 * hr, .0055 * hr); m.sdf(br, H(min(s * .01, s * .075), .02, .06), H(max(s * .01, s * .075), .055, .12), .004, 90, HAIR, o['hair']); m.sk(4)
SK = lin([.930, .755, .655])
PEOPLE = dict(
 hime=dict(seed=1, leg=.500, tor=.325, hr=1.13, sw=.110, g=.92, arm=(.142, .128), skin=SK, hair=BLK, hairf=hair_hime, tail=.470, hem=.225, flare=1.17, robe=lin([.880, .560, .600]), pat=KOMON, eri=lin([.70, .25, .31]), obi=lin([.17, .27, .38]), obip=CLOTH, himo=lin([.86, .68, .34]), tasuki=lin([.72, .10, .11]), kyahan=lin([.90, .88, .83]), kyah=lin([.80, .20, .20]), bt=3400, ht=1900),
 baa=dict(seed=2, leg=.545, tor=.385, hr=1.14, sw=.138, g=1.28, arm=(.175, .155), skin=SK * (.95, .90, .86), hair=lin([.80, .80, .80]), hairf=hair_baa, hem=.17, stoop=.020, flare=.98, robe=lin([.27, .33, .46]), pat=SHIMA, eri=lin([.24, .27, .38]), obi=lin([.62, .47, .32]), knot=1, apron=lin([.56, .30, .22]), app=KASURI, sleeve=1.55, sr=.96, kyahan=lin([.85, .84, .80]), jaw=1.04, nose=1.15, tasuki=None),
 jii=dict(seed=3, leg=.590, tor=.415, hr=1.14, sw=.142, g=1.20, arm=(.180, .160), skin=SK * (.86, .78, .70), hair=lin([.90, .90, .89]), hairf=hair_jii, hem=.29, stoop=.018, robe=lin([.45, .38, .29]), pat=SHIMA, eri=lin([.40, .33, .25]), obi=lin([.30, .24, .20]), knot=0, vest=lin([.33, .30, .27]), sleeve=1.5, sr=.95, mono=lin([.27, .33, .43]), jaw=1.06, nose=1.35, lt=700),
 ko1=dict(seed=4, leg=.385, tor=.275, hr=1.03, sw=.100, g=.92, arm=(.122, .110), skin=SK * (.97, .92, .88), hair=BLK, hairf=hair_boy, hem=.225, flare=1.0, robe=lin([.24, .42, .52]), pat=KASURI, eri=lin([.15, .27, .36]), obi=lin([.72, .55, .27]), knot=1, bt=2300, ht=1500, at=700),
 ko2=dict(seed=5, leg=.365, tor=.265, hr=1.03, sw=.096, g=.94, arm=(.118, .105), skin=SK * (.99, .95, .92), hair=BLK * 1.4, hairf=hair_bob, hem=.185, flare=1.1, robe=lin([.80, .62, .30]), pat=KOMON, eri=lin([.62, .31, .14]), obi=lin([.60, .19, .19]), knot=1, bt=2300, ht=1500, at=700),
)
# ── いきもの
def inu():  # 柴犬。0胴 1胸 2頭 3尾 4-7脚上(前左,前右,後左,後右) 8-11脚下
    m = Fig(9); J = np.array([(0, .33, -.10), (0, .35, .10), (0, .44, .20), (0, .42, -.23), (.062, .28, .13), (-.062, .28, .13), (.062, .28, -.17), (-.062, .28, -.17), (.062, .15, .125), (-.062, .15, .125), (.064, .16, -.20), (-.064, .16, -.20)], float)
    tan, crm = lin([.77, .50, .28]), lin([.97, .91, .82]); hd = lambda p: smin(smin(smin(ell(p, (0, .500, .235), (.098, .086, .090)), ell(p, (0, .470, .255), (.086, .056, .076)), .02), smin(cap(p, (0, .468, .300), (0, .462, .355), .040, .026), ell(p, (0, .474, .366), (.020, .017, .016)), .012), .022), np.minimum(*[smax(cap(p, (s * .060, .560, .215), (s * .072, .632, .218), .034, .006), -ell(p, (s * .066, .585, .243), (.018, .034, .014)), .004) for s in (1, -1)]), .014)
    bd = lambda p: smin(smin(smin(ell(p, (0, .345, .075), (.094, .108, .125)), ell(p, (0, .345, -.120), (.086, .092, .125)), .06), cap(p, (0, .38, .12), (0, .46, .20), .078, .068), .04), hd(p), .025); lg = lambda p: np.minimum.reduce([smin(smin(cap(p, J[i] + (0, .02, 0), J[i + 4], .043 if i < 6 else .054, .026), cap(p, J[i + 4], (J[i + 4][0], .035, J[i + 4][2] + (.0 if i < 6 else .018)), .025, .019), .012), ell(p, (J[i + 4][0], .020, J[i + 4][2] + (.014 if i < 6 else .032)), (.025, .020, .034)), .010) for i in range(4, 8)])
    fz = lambda p: .0035 * noise3(p * (90, 60, 90)) + .003 * noise3(p * 45); al = lambda p: smin(bd(p), lg(p), .028) - fz(p)
    def cf(V, N): x, y, z = np.abs(V[:, 0]), V[:, 1], V[:, 2]; b = S(.30, .24, y + .35 * x * 0) * .9; b = np.maximum(b, S(.02, -.35, N[:, 1]) * S(.48, .30, y)); fr = S(.10, .16, z) * S(.475, .435, y + x * .15) * S(.0, .5, N[:, 2] + .4); ck = S(.485, .455, y) * S(.22, .26, z); mz = S(.300, .325, z) * S(.520, .495, y); br = np.exp(-((x - .034) ** 2 + (y - .545) ** 2) / .00014) * (z > .27); b = np.clip(np.maximum.reduce([b, fr, ck, mz, br]), 0, 1)[:, None]; return tan * (1 - b) + crm * b
    m.sdf(al, [-.16, -.01, -.30], [.16, .66, .42], .0092, 5200, FUR, tan, cf)
    def w(P): y, z = P[:, 1], P[:, 2]; h = S(.17, .235, z) * S(.40, .455, y); L = {}; low = S(.30, .235, y) * (1 - h); fr, lf = S(-.02, .03, z), S(-.02, .02, P[:, 0]); sh = S(.175, .135, y); bdw = (1 - low) * (1 - h); fb = S(-.06, .08, z); L[2] = h; L[1] = bdw * fb; L[0] = bdw * (1 - fb) + 1e-6; [L.update({4 + i: low * a * b * (1 - sh), 8 + i: low * a * b * sh}) for i, (a, b) in enumerate(((fr, lf), (fr, 1 - lf), (1 - fr, lf), (1 - fr, 1 - lf)))]; return L
    m.sk(w)
    a = np.linspace(-.5, 4.3, 12); tl = np.stack([.012 * np.sin(a), .485 - .055 * np.cos(a) * 1. + 0, -.215 - .058 * np.sin(a)], 1); tl[0] = (0, .41, -.215); tr = np.interp(np.linspace(0, 1, 12), [0, .2, .6, 1], [.028, .040, .042, .012]); tf = lambda p: np.minimum.reduce([cap(p, tl[i], tl[i + 1], tr[i], tr[i + 1]) for i in range(11)]) - fz(p); m.sdf(tf, [-.08, .36, -.34], [.08, .62, -.08], .0092, 800, FUR, tan, lambda V, N: tan * (1 - S(.02, .5, N @ np.array([0, .3, .9]))[:, None] * .9) + crm * S(.02, .5, N @ np.array([0, .3, .9]))[:, None] * .9); m.sk(3)
    for s in (1, -1): m.sdf(lambda p: ell(p, (s * .0415, .512, .3085), (.0125, .0135, .011)), [s * .0415 - .02, .49, .29], [s * .0415 + .02, .535, .33], .004, 130, GLOSS, lin([.10, .07, .06])); m.sk(2)
    m.sdf(lambda p: ell(p, (0, .481, .381), (.0155, .0115, .010)), [-.03, .46, .36], [.03, .50, .40], .004, 120, GLOSS, lin([.09, .07, .07])); m.sk(2); hf = lambda p: hd(p); band(m, hf, [(-.026, .447, .355), (-.012, .450, .375), (0, .458, .383), (.012, .450, .375), (.026, .447, .355)], .0018, .0012, GLOSS, lin([.16, .1, .1]), .001, 5, 3); m.sk(2)
    nf = lambda p: cap(p, (0, .38, .12), (0, .46, .20), .078, .068) - .006; w_ = np.linspace(0, TAU, 21); ax = norm(np.array([0, .08, .08])); u = np.array([1., 0, 0]); v = np.cross(ax, u); c = np.array([0, .418, .160]); band(m, lambda p: np.minimum(nf(p), bd(p) - .002), c + np.cos(w_)[:, None] * u * .1 + np.sin(w_)[:, None] * v * .1, .0075, .005, CLOTH, lin([.62, .12, .12]), .002, 0, 5, closed=True); m.sk(1); return m, J, {}
def tori(chick=0):  # 鶏とひよこ。0胴 1首頭 2左脚 3右脚 4左羽 5右羽 6尾
    m = Fig(12 + chick); k = 1 if not chick else 1; W = lin([.95, .92, .86]) if not chick else lin([.98, .84, .40]); BR = lin([.72, .42, .22])
    if chick:
        J = np.array([(0, .055, 0), (0, .082, .022), (.014, .036, 0), (-.014, .036, 0), (.030, .064, .008), (-.030, .064, .008), (0, .065, -.035)]); f = lambda p: smin(ell(p, (0, .058, -.004), (.036, .034, .044)), ell(p, (0, .100, .024), (.0265, .0265, .0265)), .016) - .0016 * noise3(p * 190); m.sdf(f, [-.06, .01, -.07], [.06, .14, .07], .0048, 900, FEATHER, W); m.sk(lambda P: {1: S(.070, .088, P[:, 1]) * S(-.02, .012, P[:, 2]), 0: 1 - S(.070, .088, P[:, 1]) * S(-.02, .012, P[:, 2]) + 1e-6}); hz, hy, br, lr, ly = .024, .103, .0085, .0032, .036
        for s, b in ((1, 4), (-1, 5)): m.sdf(lambda p: ell(p, (s * .035, .060, -.004), (.008, .017, .024)), [min(s * .02, s * .05), .035, -.04], [max(s * .02, s * .05), .085, .03], .004, 110, FEATHER, W * .93); m.sk(b)
        eye, beak = (.0235, .107, .034), [(0, .098, .048), (0, .096, .062)]; er = .0042
    else:
        J = np.array([(0, .19, 0), (0, .27, .07), (.035, .13, .0), (-.035, .13, .0), (.075, .23, .03), (-.075, .23, .03), (0, .25, -.12)]); f = lambda p: smin(smin(ell(p, (0, .205, -.005), (.082, .082, .125)), cap(p, (0, .245, .075), (0, .365, .105), .058, .031), .05), ell(p, (0, .378, .112), (.031, .031, .034)), .018) - .0030 * noise3(p * (90, 70, 60)); cf = lambda V, N: W * (1 - S(.31, .24, V[:, 1]) * S(.02, -.12, V[:, 2])[:, None].ravel() * 0)[:, None] * 1.; m.sdf(f, [-.12, .09, -.17], [.12, .44, .17], .0085, 1900, FEATHER, W, lambda V, N: W * (.90 + .10 * noise3(V * 60))[:, None]); m.sk(lambda P: (lambda a: {1: a, 0: 1 - a + 1e-6})(S(.235, .32, P[:, 1]) * S(.0, .06, P[:, 2])))
        tl = lambda p: np.minimum.reduce([ell((p - (0, .245, -.105)) @ rot('x', .55 + i * .16) - (i_ * .010, .055, -.045), (0, 0, 0), (.010, .075 - .004 * abs(i), .026)) for i in range(-1, 4) for i_ in (-1, 1)]); m.sdf(tl, [-.05, .20, -.27], [.05, .43, -.04], .0072, 700, FEATHER, W * .96, lambda V, N: W * (1 - .75 * S(.31, .39, V[:, 1]))[:, None]); m.sk(6)
        for s, b in ((1, 4), (-1, 5)): m.sdf(lambda p: np.minimum.reduce([ell(p, (s * (.079 - i * .001), .222 - .010 * i, .010 - .038 * i), (.013, .044 - .006 * i, .062 - .004 * i)) for i in range(3)]) - .0014 * np.sin(p[:, 2] * 260 + p[:, 1] * 80), [min(s * .05, s * .11), .15, -.16], [max(s * .05, s * .11), .29, .09], .0068, 520, FEATHER, W * .93); m.sk(b)
        cm = lambda p: np.minimum.reduce([ell(p, (0, .412 + .006 * np.sin(i * 1.3), .085 + i * .016), (.0055, .018, .010)) for i in range(5)]); m.sdf(cm, [-.02, .38, .06], [.02, .45, .17], .0048, 260, CLOTH, lin([.86, .14, .12])); m.sk(1); m.sdf(lambda p: np.minimum(*[ell(p, (s * .009, .345, .137), (.007, .017, .008)) for s in (1, -1)]), [-.03, .32, .11], [.03, .37, .16], .0045, 160, CLOTH, lin([.86, .14, .12])); m.sk(1); hz, lr, ly = .1, .0068, .13; eye, beak = (.0285, .383, .124), [(0, .374, .140), (0, .368, .168)]; er = .0055
    for s in (1, -1): m.sdf(lambda p: ell(p, (s * eye[0], eye[1], eye[2]), (er * .6, er, er)), [s * eye[0] - .012, eye[1] - .012, eye[2] - .012], [s * eye[0] + .012, eye[1] + .012, eye[2] + .012], er * .5, 60, GLOSS, lin([.09, .06, .05])); m.sk(1)
    m.tube(np.array(beak), [.0085 if chick else .010, .001], 6, PAPER, lin([.93, .66, .25]), var=0); m.sk(1)
    for s, b in ((1, 2), (-1, 3)):
        x = s * (.014 if chick else .035); m.tube([(x, ly, 0), (x, .006, .004)], [lr * 1.3, lr], 6, PAPER, lin([.92, .66, .28]), var=0); [m.tube([(x, .005, .003), (x + np.sin(a) * lr * 5.5, .003, .003 + np.cos(a) * lr * 5.5)], [lr * .8, lr * .5], 5, PAPER, lin([.92, .66, .28]), var=0) for a in (-.6, 0, .6, 3.14)]; m.sk(b)
    return m, J, {}
def kaeru():
    m = Fig(20); G, C = lin([.45, .66, .24]), lin([.93, .94, .80]); f = lambda p: smin(smin(ell(p, (0, .034, -.005), (.034, .026, .046)), ell(p, (0, .044, .030), (.032, .021, .025)), .015), np.minimum.reduce([ell(p, (s * .020, .063, .030), (.0115, .0115, .0115)) for s in (1, -1)]), .006); l = lambda p: np.minimum.reduce([q for s in (1, -1) for q in (cap(p, (s * .030, .024, -.028), (s * .054, .032, .004), .014, .009), cap(p, (s * .054, .030, .004), (s * .046, .007, -.034), .008, .006), cap(p, (s * .046, .006, -.034), (s * .062, .004, .004), .005, .006), cap(p, (s * .024, .026, .032), (s * .036, .005, .044), .008, .005), ell(p, (s * .038, .004, .050), (.010, .004, .010)))]); cf = lambda V, N: (lambda b: G * (1 - b) + C * b)(S(.2, -.5, N[:, 1])[:, None]) * (1 - .35 * (np.exp(-(np.abs(V[:, 0]) - .012) ** 2 / .000012) * S(.3, .7, N[:, 1]))[:, None])
    m.sdf(lambda p: smin(f(p), l(p), .006), [-.08, -.004, -.07], [.08, .09, .08], .0042, 1500, GLOSS, G, cf); m.sk(0)
    for s in (1, -1): m.sdf(lambda p: ell(p, (s * .0245, .066, .034), (.0080, .0085, .0080)), [s * .0245 - .012, .054, .022], [s * .0245 + .012, .078, .046], .003, 90, GLOSS, lin([.10, .08, .04])); m.sk(0)
    return m, np.array([(0, 0, 0.)]), {}
def sakana():  # 川の魚。0頭 1胴 2尾
    m = Fig(21); A_, C = lin([.48, .50, .40]), lin([.93, .92, .84]); f = lambda p: smin(ell(p, (0, 0, .02), (.024, .036, .105)), ell(p, (0, .002, -.07), (.011, .016, .055)), .02); fin = lambda p: np.minimum.reduce([ell((p - (0, s * .026, -.135)) @ rot('x', s * .55), (0, 0, 0), (.0035, .015, .040)) for s in (1, -1)] + [ell(p, (0, .036, .005), (.003, .020, .032)), ell(p, (0, -.034, -.035), (.003, .014, .018))] + [ell((p - (s * .026, -.012, .055)) @ rot('y', s * -.6), (0, 0, 0), (.003, .010, .022)) for s in (1, -1)]); cf = lambda V, N: (lambda b: A_ * (1 - b) + C * b)(S(.25, -.35, N[:, 1] + .2 * noise3(V * 60))[:, None])
    m.sdf(lambda p: smin(f(p), fin(p), .005), [-.05, -.075, -.19], [.05, .075, .14], .0062, 1100, GLOSS, A_, cf); m.sk(lambda P: {0: S(.0, .06, P[:, 2]), 1: (1 - S(.0, .06, P[:, 2])) * S(-.09, -.03, P[:, 2]) + 1e-6, 2: 1 - S(-.09, -.03, P[:, 2])}); [(m.sdf(lambda p: ell(p, (s * .0165, .008, .092), (.004, .006, .006)), [s * .0165 - .01, -.002, .082], [s * .0165 + .01, .018, .102], .0028, 60, GLOSS, lin([.07, .06, .05])), m.sk(0)) for s in (1, -1)]; return m, np.array([(0, 0, .04), (0, 0, .0), (0, 0, -.06)]), {}
M = {k: (lambda o=o: human(o)) for k, o in PEOPLE.items()}; M.update(inu=inu, niwatori=lambda: tori(0), hiyoko=lambda: tori(1), kaeru=kaeru, sakana=sakana)
def one(k): return k, M[k]()
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    import json; out = sys.argv[1]; names = sys.argv[2:] or list(M); t = time.time()
    with ProcessPoolExecutor(4) as ex: R = dict(ex.map(one, names))
    print('造形', round(time.time() - t, 1)); D = {}; rig = {}
    for k in names:
        m, J, o = R[k]; D[k] = (m, {'skin': m.skin(), 'dist': .5, 'ground': False}); rig[k] = {'J': np.round(J, 4).tolist(), **({'hr': o['hr'], 'hy': round(o['leg'] + o['tor'] + .150 * o['hr'], 4)} if o else {})}
    meta = pack(D, out + '/people.bin'); open(out + '/rig.json', 'w').write(json.dumps(rig, separators=(',', ':'))); print({k: v['i'] // 3 for k, v in meta.items()}, round(time.time() - t, 1), 's')

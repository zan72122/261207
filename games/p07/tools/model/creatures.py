"""鳥と羊。python creatures.py OUT
鳥：止まる形と飛ぶ形の二つを一つの面に持たせ、頂点の計算で行き来する。羊：毛・顔・足。細かさは三段"""
import sys, json, gzip
import numpy as np
from people import Blob, unit, ss, lerp, tnormals, TAU, A
OUT = sys.argv[1]


class M:
    def __init__(s): s.P, s.Q, s.T, s.C, s.K, s.n = [], [], [], [], [], 0
    def grid(s, P, col, k, Q=None, wrap=False, out=None, both=False, flip=False):
        """P=一つ目の形、Q=二つ目の形（鳥の飛ぶ姿）、k=部位の番号と重み (…,4)"""
        P = np.asarray(P, float); nu, nv = P.shape[:2]; Q = P if Q is None else np.asarray(Q, float); q = np.arange(nu * nv).reshape(nu, nv); T = np.concatenate([np.stack([q[:-1, :-1], q[1:, :-1], q[1:, 1:]], -1).reshape(-1, 3), np.stack([q[:-1, :-1], q[1:, 1:], q[:-1, 1:]], -1).reshape(-1, 3)]); F = P.reshape(-1, 3)
        if out is not None:
            n = np.cross(F[T[:, 1]] - F[T[:, 0]], F[T[:, 2]] - F[T[:, 0]]); c = F[T].mean(1); o = np.broadcast_to(out, P.shape).reshape(-1, 3)[T].mean(1); flip = (n * (c - o)).sum() < 0
        if flip: T = T[:, ::-1]
        a = len(F) if wrap else 0; s.P.append(F); s.Q.append(Q.reshape(-1, 3)); s.T.append(T + s.n); s.C.append(np.broadcast_to(np.asarray(col, float), (nu, nv, 3)).reshape(-1, 3)); s.K.append(np.broadcast_to(np.asarray(k, float), (nu, nv, 4)).reshape(-1, 4)); s.n += len(F)
        if both: s.grid(P, np.asarray(col) * .85, k, Q, flip=not flip) if out is None else s.grid(P, np.asarray(col) * .85, k, Q, flip=not flip)
    def tube(s, C, r, col, k, n=8, f=(1, 1), Q=None, rq=None):
        def mk(C, r):
            C = np.asarray(C, float); r = np.broadcast_to(np.asarray(r, float), len(C)); T = unit(np.gradient(C, axis=0)); u = A(1., 0, 0); X, Y = [], []
            for t in T: v = u - t * (u @ t); u_ = unit(v); X.append(u_); Y.append(np.cross(t, u_))
            a = np.linspace(0, TAU, n + 1); return C[None] + (np.array(X)[None] * np.cos(a)[:, None, None] * f[0] + np.array(Y)[None] * np.sin(a)[:, None, None] * f[1]) * r[None, :, None]
        P = mk(C, r); s.grid(P, col, k, None if Q is None else mk(Q, r if rq is None else rq), True, out=np.broadcast_to(np.asarray(C, float)[None], P.shape))
    def out(s, B, name, smooth_wrap=True):
        P, Q, T, C, K = [np.concatenate(x) for x in (s.P, s.Q, s.T, s.C, s.K)]; key = np.round(P * 20000).astype(int); _, iv = np.unique(np.concatenate([key, np.round(K[:, :1] * 100).astype(int)], 1), axis=0, return_inverse=True); iv = iv.ravel()
        def nm(P): n = np.zeros((iv.max() + 1, 3)); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); [np.add.at(n, iv[T[:, k]], f) for k in range(3)]; return unit(n[iv])
        sc = float(max(np.abs(P).max(), np.abs(Q).max()) * 1.0001); B.d[name] = dict(n=len(P), s=sc, pos=B.put(np.concatenate([np.round(P / sc * 32767), 0 * P[:, :1]], 1), '<i2'), pos2=B.put(np.concatenate([np.round(Q / sc * 32767), 0 * P[:, :1]], 1), '<i2'), nrm=B.put(np.concatenate([np.round(nm(P) * 127), 0 * P[:, :1]], 1), 'i1'), nrm2=B.put(np.concatenate([np.round(nm(Q) * 127), 0 * P[:, :1]], 1), 'i1'), col=B.put(np.concatenate([np.clip(C, 0, 1) ** .5 * 255 + .5, 0 * P[:, :1]], 1), 'u1'), k=B.put(np.clip(K, 0, 1) * 255 + .5, 'u1'), idx=B.put(T, '<u2')); print(name, len(P), len(T))


def bird(B, name, lod):
    """小鳥（体長 15 cm、+Z が前）。色：r=背の色の重み g=腹 b=翼の帯 を塗り分け用に入れ、三つの色はシェーダーで選ぶ。k=(部位, 翼の先へ 0..1, 尾, 頭)"""
    m = M(); nu, nv = ((17, 15), (11, 9), (7, 6))[lod]; a = np.linspace(0, TAU, nu); t = np.linspace(0, 1, nv)
    def body(t, stand):  # 体の芯と太さ
        if stand: z = np.interp(t, [0, .2, .5, .72, .86, 1], [-.050, -.032, .004, .030, .046, .062]); y = np.interp(t, [0, .2, .5, .72, .86, 1], [.034, .040, .054, .082, .094, .092])
        else: z = np.interp(t, [0, .2, .5, .72, .86, 1], [-.062, -.040, .002, .038, .058, .076]); y = np.interp(t, [0, .2, .5, .72, .86, 1], [.004, .003, .0, .004, .008, .006])
        w = np.interp(t, [0, .10, .30, .50, .64, .76, .88, .97, 1], [.004, .014, .027, .031, .027, .0245, .0235, .013, .002]); h = np.interp(t, [0, .10, .30, .50, .64, .76, .88, .97, 1], [.004, .013, .027, .033, .029, .0255, .0235, .013, .002]); return z, y, w, h
    def surf(st):
        z, y, w, h = body(t, st); C = np.stack([0 * z, y, z], -1); T = unit(np.gradient(C, axis=0)); U = unit(np.cross(T, A(1., 0, 0))); U = np.where(U[:, 1:2] < 0, -U, U); return C[None] + A(1., 0, 0) * (np.sin(a)[:, None] * w[None])[..., None] + U[None] * (np.cos(a)[:, None] * h[None])[..., None], C
    P, C = surf(True); Q, _ = surf(False); up = np.cos(a)[:, None]; tt = t[None]; back = ss(-.15, .35, up + .25 * ss(.7, .95, tt)); bel = ss(.1, -.5, up); mask = ss(.80, .86, tt) * ss(.99, .95, tt) * np.exp(-((up - .1) / .35) ** 2); col = np.stack(np.broadcast_arrays(back, bel, mask * .9), -1); hd = np.broadcast_to(ss(.62, .80, tt), P.shape[:2]); k = np.stack([0 * hd, 0 * hd, 0 * hd, hd], -1); m.grid(P, col, k, Q, True, out=np.broadcast_to(C[None], P.shape))
    bz = [(0, .092, .060), (0, .0905, .072), (0, .088, .082)]; bq = [(0, .006, .074), (0, .005, .086), (0, .003, .096)]
    if lod < 2: m.tube(np.array(bz), A(.0075, .0048, .0006), (0, 0, .30), (.25, 0, 0, 1), 6, (1, .8), np.array(bq))
    if lod == 0:
        for sg in (1, -1):  # 目
            for c0, c1, r, kk in ((A(sg * .0215, .0975, .0525), A(sg * .0215, .0115, .0635), .0052, .5),):
                b = np.linspace(.05, np.pi - .05, 6); e = np.linspace(0, TAU, 9); S = np.stack([np.sin(b)[None] * np.sin(e)[:, None], np.broadcast_to(np.cos(b), (9, 6)), np.sin(b)[None] * np.cos(e)[:, None]], -1) * r * A(.6, 1, 1); m.grid(S + c0, (0, 0, 0), (kk, 0, 0, 1), S + c1, True, out=np.broadcast_to(c0, S.shape))
            for dz in (0,):  # 足
                f = A(sg * .012, .0, .004); m.tube(np.array([A(sg * .012, .030, -.002), A(sg * .012, .016, -.006), f + A(0, .002, 0)]), .0014, (0, 0, .30), (.25, 0, 0, 0), 5, Q=np.array([A(sg * .012, -.022, -.018), A(sg * .012, -.027, -.030), A(sg * .012, -.025, -.040)])); [m.tube(np.array([f + A(0, .0015, 0), f + A(np.sin(q) * .012, .0010, np.cos(q) * .014)]), A(.0013, .0007), (0, 0, .30), (.25, 0, 0, 0), 4, Q=np.array([A(sg * .012, -.025, -.040), A(sg * .012 + np.sin(q) * .003, -.024, -.050)])) for q in (-.5, 0, .5, np.pi)]
    # 翼：たたむ形と広げる形。k.y = 付け根から先へ
    ns, nc = ((13, 5), (8, 3), (5, 2))[lod]; u = np.linspace(0, 1, ns); c = np.linspace(0, 1, nc + 1)
    for sg in (1, -1):
        lead = np.stack([.018 + u * .118, .012 + .0 * u, .030 + .012 * np.sin(u * np.pi * .9) - .050 * u ** 2.2], -1); ch = np.interp(u, [0, .12, .45, .75, .93, 1], [.050, .056, .052, .044, .024, .006]) * (1 + .10 * np.cos(u * 40) * (u > .4) * (lod == 0)); Q = lead[:, None] + np.stack(np.broadcast_arrays(0 * ch[:, None] * c, .006 * np.sin(np.pi * c)[None] * (1 - .5 * u[:, None]) + .003 * (1 - c), -ch[:, None] * c), -1); Q[..., 0] += .012 * (u[:, None] ** 2) * -c[None]
        fold = np.stack([.0225 + .0095 * np.sin(np.pi * np.clip(u * 1.25, 0, 1)) - .016 * u ** 2.0, .074 - .044 * u + .004 * np.sin(np.pi * u), .030 - .104 * u], -1); wd = np.interp(u, [0, .15, .45, .8, 1], [.012, .022, .026, .015, .003]); P = fold[:, None] + np.stack(np.broadcast_arrays(.007 * np.sin(np.pi * c)[None] * (1 - u[:, None] * .5) - .001 * c, -wd[:, None] * (c - .25), -.006 * c), -1); P[..., 0] *= sg; Q[..., 0] *= sg
        bar = np.exp(-((u[:, None] - .42) / .10) ** 2) * ss(.2, .8, c)[None] + .75 * ss(.62, .95, u[:, None]); col = np.stack(np.broadcast_arrays(1 - .35 * c[None], 0 * u[:, None], .35 + .55 * np.clip(bar, 0, 1)), -1); k = np.stack(np.broadcast_arrays(.75 if sg > 0 else 1.0, u[:, None], c[None], 0), -1); m.grid(P, col, k, Q, both=True, flip=sg > 0)
    # 尾羽
    nt = (5, 3, 2)[lod]; v = np.linspace(-1, 1, nt * 2 + 1); L = np.linspace(0, 1, 4 if lod == 0 else 2); P = np.stack(np.broadcast_arrays(v[:, None] * (.006 + .008 * L), .036 - .018 * L + .003 * (1 - v[:, None] ** 2), -.046 - .062 * L * (1 - .10 * v[:, None] ** 2)), -1); Q = np.stack(np.broadcast_arrays(v[:, None] * (.007 + .026 * L), .003 + .002 * (1 - v[:, None] ** 2) + 0 * L, -.056 - .060 * L * (1 - .16 * v[:, None] ** 2)), -1); m.grid(P, np.stack(np.broadcast_arrays(.9, 0 * v[:, None], .3 + .5 * np.abs(v[:, None]) + 0 * L), -1), np.stack(np.broadcast_arrays(0, 0 * v[:, None], 0, 0 * L), -1) + A(.1, 0, 0, 0), Q, both=True)
    m.out(B, name)


def sheep(B, name, lod):
    """羊（体高 62 cm、+Z が前）。k = (部位：0 毛 .25 頭 .5 足 .75 目 1 鈴, 足の番号/4, 付け根からの割合, 首の付け根からの重み)"""
    m = M(); g = np.random.default_rng(4); nu, nv = ((29, 22), (17, 13), (10, 8))[lod]; a = np.linspace(0, TAU, nu); b = np.linspace(.03, np.pi - .03, nv)
    S = np.stack([np.sin(b)[None] * np.sin(a)[:, None], np.cos(b)[None] + 0 * a[:, None], np.sin(b)[None] * np.cos(a)[:, None]], -1); S[-1] = S[0]
    def puff(D, n, amp, seed):  # もこもこ：小さな球の寄せ集めの表面
        i = np.arange(n) + .5; ph = np.arccos(1 - 2 * i / n); th = np.pi * (1 + 5 ** .5) * i + seed; c = np.stack([np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)], 1); d = np.arccos(np.clip(D @ c.T, -1, 1)).min(-1); return amp * np.sqrt(np.clip(1 - (d / (2.05 / np.sqrt(n))) ** 2, 0, 1))
    R = 1 + (puff(S, 62, .17, 1.) if lod < 2 else .10 + 0 * S[..., 0]); wool = S * R[..., None] * A(.205, .200, .300) + A(0, .435, -.02); wool[..., 1] += .02 * np.sin((wool[..., 2] + .1) * 6); sh = (.55 + .45 * (R - 1) / .17) if lod < 2 else .85 + 0 * R; W = A(.80, .73, .61); m.grid(wool, W * np.clip(sh, .5, 1)[..., None], (0, 0, 0, 0), None, True, out=np.broadcast_to(A(0, .435, -.02), wool.shape))
    hc = A(0, .590, .300); H = S * A(.082, .092, .135); t = S[..., 2]; H[..., 0] *= 1 - .28 * ss(.0, .9, t); H[..., 1] = H[..., 1] * (1 - .26 * ss(.0, .9, t)) - .045 * ss(-.2, 1, t); DK = A(.125, .075, .050); fc = lerp(DK * 1.25, DK * .55, ss(.80, .98, t)[..., None]); m.grid(H + hc, fc, (.25, 0, 0, 1), None, True, out=np.broadcast_to(hc, H.shape))
    n2 = ((19, 13), (12, 8), (7, 5))[lod]; a2 = np.linspace(0, TAU, n2[0]); b2 = np.linspace(.03, np.pi - .03, n2[1]); S2 = np.stack([np.sin(b2)[None] * np.sin(a2)[:, None], np.cos(b2)[None] + 0 * a2[:, None], np.sin(b2)[None] * np.cos(a2)[:, None]], -1); S2[-1] = S2[0]; R2 = 1 + (puff(S2, 20, .26, 2.) if lod < 2 else .14 + 0 * S2[..., 0]); tc = hc + A(0, .066, -.045); m.grid(S2 * R2[..., None] * A(.082, .062, .088) + tc, W * 1.04 * np.clip(.6 + (R2 - 1) * 2, .6, 1)[..., None], (0, 0, 0, 1), None, True, out=np.broadcast_to(tc, S2.shape))
    m.tube(np.array([A(0, .50, .16), A(0, .56, .24), A(0, .60, .30)]), A(.125, .105, .07), W * .9, (0, 0, 0, .5), (9, 7, 5)[lod])
    tl = A(0, .47, -.335); m.grid(S2 * R2[..., None] * A(.045, .062, .042) + tl, W, (0, 0, 0, 0), None, True, out=np.broadcast_to(tl, S2.shape)) if lod < 2 else None
    for sg in (1, -1):
        e = np.linspace(0, 1, 6 if lod == 0 else 3); C = np.stack([sg * (.066 + .100 * e), .625 - .030 * e ** 1.5 - .012 * e, .262 - .018 * e], 1); m.tube(C, .030 * np.interp(e, [0, .3, .7, 1], [.45, 1, .85, .10]), lerp(DK, A(.40, .22, .18), .15), (.25, 0, 0, 1), (8, 6, 4)[lod], (.45, 1.))
        if lod < 2: ec = hc + A(sg * .069, .018, .052); m.grid(S2[::(1 if lod == 0 else 2)] * .0170 * A(.7, 1.15, 1) + ec, (.75, .72, .66), (.75, 0, 0, 1), None, True, out=np.broadcast_to(ec, S2[::(1 if lod == 0 else 2)].shape)); pc = ec + A(sg * .0062, .0005, .004); m.grid(S2[::(1 if lod == 0 else 2)] * .0128 * A(.7, 1.25, 1) + pc, (.008, .006, .005), (.80, 0, 0, 1), None, True, out=np.broadcast_to(pc, S2[::(1 if lod == 0 else 2)].shape))
    for i, (x, z) in enumerate(((.105, .145), (-.105, .145), (.105, -.175), (-.105, -.175))):
        e = np.linspace(0, 1, (7, 4, 3)[lod]); C = np.stack([0 * e + x * (1 - .06 * e), .345 * (1 - e) + .012, z + .012 * np.sin(e * np.pi) * (1 if i < 2 else -1)], 1); r = np.interp(e, [0, .2, .45, .55, .85, .9, 1], [.050, .040, .026, .029, .021, .029, .030]); m.tube(C, r, np.where((e > .84)[:, None], A(.05, .034, .026), DK)[None], np.stack([.5 + 0 * e, (i + .5) / 4 + 0 * e, e, 0 * e], 1)[None], (9, 6, 4)[lod])
    if lod < 2: C = np.array([A(0, .463, .262), A(0, .452, .266), A(0, .425, .272), A(0, .410, .274)]); m.tube(C, A(.006, .020, .026, .030), (.85, .58, .20), (1.0, 0, 0, .55), (10, 7)[lod]); q = np.linspace(0, TAU, 17 if lod == 0 else 9); C = np.stack([np.sin(q) * .098, .52 - .058 * np.cos(q), .222 + .052 * np.cos(q)], 1); m.tube(C, .0095, (.52, .045, .03), (.30, 0, 0, .5), 5)
    m.out(B, name)


def butterfly(B):
    m = M(); m.tube(np.array([A(0, 0, -.014), A(0, 0, .0), A(0, .001, .012)]), A(.0012, .0022, .0014), (.05, .035, .03), (0, 0, 0, 0), 5)
    for sg in (1, -1):
        for (ln, a0, a1, r) in ((1, -.15, 1.15, .030), (0, 1.15, 2.35, .024)):
            q = np.linspace(a0, a1, 7); e = np.linspace(0, 1, 4); R = r * (.72 + .28 * np.sin(np.pi * (q - a0) / (a1 - a0)) ** .6); P = np.stack([sg * (.001 + np.sin(q)[:, None] * R[:, None] * e), 0 * q[:, None] * e, np.cos(q)[:, None] * R[:, None] * e + .004 * (1 if ln else -1)], -1); m.grid(P, np.stack(np.broadcast_arrays(1 - .75 * ss(.80, 1, e)[None], 1 - .8 * ss(.78, 1, e)[None], 1 - .8 * ss(.78, 1, e)[None] + 0 * q[:, None]), -1), np.stack(np.broadcast_arrays(.75 if sg > 0 else 1., e[None] * np.sin(q)[:, None] * R[:, None] / .03, 0, 0), -1), both=True)
    m.out(B, 'butterfly')


B = Blob()
for l in range(3): bird(B, f'bird{l}', l); sheep(B, f'sheep{l}', l)
butterfly(B); raw = gzip.compress(bytes(B.b), 9, mtime=0); open(f'{OUT}/herd.bin', 'wb').write(raw); json.dump(B.d, open(f'{OUT}/herd.json', 'w'), separators=(',', ':')); print('herd', len(B.b) >> 10, 'KB →', len(raw) >> 10, 'KB')

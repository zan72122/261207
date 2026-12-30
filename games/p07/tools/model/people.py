"""人。頭と手は MakeHuman（CC0）の素体を絵本ふうに作り替え、服・髪・冠・靴はここで組む。単位 dm、最後に m。

  python people.py WORK OUT RAYS [name…]
"""
import sys, os, json, struct, gzip, subprocess
import numpy as np
from scipy.spatial import cKDTree
from scipy.interpolate import LinearNDInterpolator
from mh import load, target, BONES as B0, PARENT as PA0, skeleton, weights, UNIT
A = lambda *a: np.array(a, float); TAU = 2 * np.pi
EXTRA = ['brL1', 'brL2', 'brL3', 'brR1', 'brR2', 'brR3']; BONES = B0 + EXTRA; PARENT = dict(PA0, **{f'br{s}1': 'head' for s in 'LR'}, **{f'br{s}{k}': f'br{s}{k - 1}' for s in 'LR' for k in (2, 3)}); BI = {b: i for i, b in enumerate(BONES)}; NB = len(BONES)
SKIN, CLOTH, HAIR, EYE, GOLD, LEATHER, FLUFF, STRAW = range(8)
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
lerp = lambda a, b, t: a + (b - a) * t
V0, _, F0, _, G0 = load(); N0 = len(V0); WB = WB0 = np.concatenate([weights(N0), np.zeros((N0, 6))], 1); _T = {}
def tg(n):
    if n not in _T: _T[n] = target(N0, n)
    return _T[n]
def tnormals(P, T):
    n = np.zeros_like(P); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); [np.add.at(n, T[:, k], f) for k in range(3)]; return unit(n)
def smooth(P, T, it, k=.5, w=None):
    E = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); d = np.zeros(len(P)); np.add.at(d, E[:, 0], 1); np.add.at(d, E[:, 1], 1); P = P.copy(); w = np.ones(len(P)) if w is None else w
    for _ in range(it): s = np.zeros_like(P); np.add.at(s, E[:, 0], P[E[:, 1]]); np.add.at(s, E[:, 1], P[E[:, 0]]); P += (k * w)[:, None] * (s / np.maximum(d, 1)[:, None] - P)
    return P


class Person:
    def __init__(s, shape, k=1.3, eye=(.52, .60, .30), old=0., male=False, hue=None):
        P = V0.copy()
        for t, w in shape: P = P + tg(t) * w
        s.H, _, _ = skeleton(P); q = 3.88 / (s.H['neck'][1] - s.H['root'][1]); P = (P - A(0, s.H['root'][1], s.H['root'][2])) * q + A(0, -1.81, -.42); s.q = q; s.H, J, _ = skeleton(P); s.k = k; s.fy = P[np.unique(F0[G0 == 'body']), 1].min(); print('foot', s.fy.round(2), 'scale', round(q, 3))  # 首と腰の間をそろえ、寸法を使い回す
        s.c = s.H['head'].copy(); s.old = old; s.male = male
        q = P - s.c; hw0 = np.maximum(ss(-.48, -.10, q[:, 1] + .9 * q[:, 2]), ss(-.55, -.05, q[:, 1])) * (np.abs(P[:, 0]) < 1.1) * (P[:, 1] > s.c[1] - .9); s.WB = WB0.copy(); h0 = WB0[:, BI['head']]; hh = np.maximum(hw0, h0) * (P[:, 1] > s.c[1] - .9); s.WB *= ((1 - hh) / np.maximum(1 - h0, 1e-6) * (h0 < .9999))[:, None]; s.WB[:, BI['head']] = hh; globals()['WB'] = s.WB
        eg = [np.unique(F0[G0 == f'helper-{n}-eye']) for n in 'lr']; s.eyec = [P[i].mean(0) for i in eg]; s.eamp = np.array(eye); hw = WB[:, BI['head']].copy(); s.hw = hw
        isf = np.isin(np.arange(N0), np.unique(F0[np.char.startswith(G0, 'helper-l-e') | np.char.startswith(G0, 'helper-r-e') | np.isin(G0, ['helper-tongue', 'helper-upper-teeth', 'helper-lower-teeth', 'helper-hair'])])); s.hw = np.where(isf, 1., hw)
        ey = s.eyec[0][1]; s.ey0 = ey; lipu = np.linalg.norm(tg('mouth/mouth-upperlip-volume-incr'), axis=1); lipl = np.linalg.norm(tg('mouth/mouth-lowerlip-volume-incr'), axis=1); s.lip = np.clip(lipu / lipu.max() * 1.6, 0, 1) + np.clip(lipl / lipl.max() * 1.6, 0, 1); s.lip = np.clip(s.lip, 0, 1); body = np.unique(F0[G0 == 'body']); s.mc = (P[body] * s.lip[body, None]).sum(0) / s.lip[body].sum(); nose = body[np.abs(P[body, 0]) < .05]; nose = nose[(P[nose, 1] > s.mc[1] + .08) & (P[nose, 1] < ey + .05)]; s.nt = P[nose[P[nose, 2].argmax()]]
        s.P0 = P; s.P = s.style(P); s.J = {b: s.style1(p, 1. if b == 'head' else .0) for b, p in s.H.items()}; s.eg = eg; s.parts = []
        E = np.unique(F0[G0 == 'helper-l-eye']); print('eye', s.P[E].min(0).round(3), s.P[E].max(0).round(3), 'mouth', s.mc.round(2), 'nose', s.nt.round(2))
    def style1(s, p, w): return s.style(np.array(p)[None], np.array([w]))[0]
    def style(s, P, hw=None):
        """絵本の顔：頭は大きく、目は大きく離し、鼻と口は小さく、頬はふっくら、あごは小さく"""
        hw = s.hw if hw is None else hw; P = P.copy(); c = s.c; Q = P.copy(); ey = s.ey0
        # 下半分を短く、あごを細く
        low = ss(ey - .10, ey - .80, Q[:, 1]); Q[:, 0] *= 1 - .10 * low * (1 - .5 * s.male); Q[:, 1] += (.04 * ss(ey - .3, ey - .6, P[:, 1]) * -1 + .12 * ss(ey - .55, ey - .95, P[:, 1])) * (1 - .5 * s.old); fr = ss(.3, .9, Q[:, 2]); Q[:, 2] -= .07 * low * fr
        up = ss(ey, ey + .7, Q[:, 1]); Q[:, 0] *= 1 + .10 * up; Q[:, 1] += .06 * up; Q[:, 2] += .05 * up * ss(.2, .8, Q[:, 2])
        for sg in (1, -1):
            d = np.linalg.norm((P - A(sg * .47, ey - .34, .74)) / A(.36, .36, .46), axis=1); w = np.exp(-d * d); Q += w[:, None] * A(sg * .05, .0, .045) * (1 - .3 * s.old)
        # 鼻・口
        m = s.nt - A(0, 0, .17); d = np.linalg.norm((P - s.nt + A(0, -.10, .1)) / A(.24, .30, .30), axis=1); w = np.exp(-d * d)[:, None]; ns = A(.42, .30, .46) * (1 - .55 * s.old); Q += (m - P) * w * ns
        d = np.linalg.norm((P - s.mc) / A(.34, .20, .30), axis=1); w = np.exp(-d * d)[:, None]; Q += (s.mc - P) * w * A(.16, .10, .0) + w * A(0, .035, -.01)
        for i, e in enumerate(s.eyec):
            sg = 1 if e[0] > 0 else -1; dn = ss(.06, -.10, P[:, 1] - e[1])[:, None]; d = np.linalg.norm((P - e) / A(.42, .42, .60), axis=1); w = np.exp(-d ** 2.2)[:, None]; Q += (P - e) * s.eamp * w * (1 - A(0, .42, 0) * dn) + w * A(sg * .055, -.02, -.015)
        return P + ((Q - c) * s.k + c - P) * hw[:, None]
    def add(s, P, T, mat, col, w, uv=None, N=None, lat=None, morph=None):
        n = len(P); col = np.broadcast_to(np.asarray(col, float), (n, 3)); s.parts.append(dict(P=np.asarray(P, float), T=np.asarray(T, int), N=tnormals(P, T) if N is None else N, m=np.full(n, mat), c=col.copy(), w=w, uv=np.zeros((n, 2)) if uv is None else uv, l=np.zeros((n, 2)) if lat is None else lat, mo=morph)); return s.parts[-1]
    def rigid(s, n, *bw): w = np.zeros((n, NB)); [w.__setitem__((slice(None), BI[b]), v) for b, v in (bw if isinstance(bw[0], tuple) else [(bw[0], 1.)])]; return w
    def grid(s, P, mat, col, w=None, uv=None, wrap=False, lat=None, morph=None, both=False, flip=False, nout=None):
        P = np.asarray(P, float); nu, nv = P.shape[:2]; du, dv = np.gradient(P, axis=0), np.gradient(P, axis=1)
        if wrap: du[0] = du[-1] = (P[1] - P[-2]) / 2
        N = unit(np.cross(du, dv)); q = np.arange(nu * nv).reshape(nu, nv); T = np.concatenate([np.stack([q[:-1, :-1], q[1:, :-1], q[1:, 1:]], -1).reshape(-1, 3), np.stack([q[:-1, :-1], q[1:, 1:], q[:-1, 1:]], -1).reshape(-1, 3)])
        if nout is not None: flip = (N.reshape(-1, 3) * (P.reshape(-1, 3) - np.broadcast_to(nout, P.shape).reshape(-1, 3))).sum() < 0
        if flip: N = -N; T = T[:, ::-1]
        if uv is None: uv = np.stack([np.concatenate([np.zeros((1, nv)), np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=2), 0)]), np.concatenate([np.zeros((nu, 1)), np.cumsum(np.linalg.norm(np.diff(P, axis=1), axis=2), 1)], 1)], -1)
        R = lambda a, k: np.broadcast_to(a, (nu, nv, k)).reshape(-1, k) if np.ndim(a) == 3 or np.ndim(a) == 1 else np.asarray(a).reshape(-1, k)
        P = P.reshape(-1, 3); w = s.skinw(P) if w is None else (s.rigid(len(P), w) if isinstance(w, str) else w); r = s.add(P, T, mat, R(col, 3), w, R(uv, 2), N.reshape(-1, 3), None if lat is None else R(lat, 2), morph)
        if both: s.add(P, T[:, ::-1], mat, R(col, 3) * .8, w, R(uv, 2), -N.reshape(-1, 3), None if lat is None else R(lat, 2), morph)
        return r
    def tube(s, C, r, mat, col, w=None, n=10, f=(1, 1), cap=True, up=None, uvk=1., lat=None, ph=0):
        C = np.asarray(C, float); r = np.broadcast_to(np.asarray(r, float), len(C)).copy(); T = unit(np.gradient(C, axis=0)); u = np.asarray(up if up is not None else ([0, 0, 1.] if abs(T[0, 2]) < .8 else [0, 1., 0])); X, Y = [], []
        for t in T: u = unit(u - t * (u @ t)); X.append(u); Y.append(np.cross(t, u))
        X, Y = np.array(X), np.array(Y); a = np.linspace(0, TAU, n + 1) + ph; P = C[None] + (X[None] * np.cos(a)[:, None, None] * f[0] + Y[None] * np.sin(a)[:, None, None] * f[1]) * r[None, :, None]; L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]); uv = np.stack(np.broadcast_arrays(a[:, None] * r.max() * uvk, L[None] * uvk), -1)
        if cap: P = np.concatenate([np.broadcast_to(C[0], (n + 1, 1, 3)), P, np.broadcast_to(C[-1], (n + 1, 1, 3))], 1); uv = np.concatenate([uv[:, :1], uv, uv[:, -1:]], 1); C = np.concatenate([C[:1], C, C[-1:]])
        if isinstance(w, np.ndarray): w = np.broadcast_to((np.concatenate([w[:1], w, w[-1:]]) if cap else w)[None], (n + 1, len(C), NB)).reshape(-1, NB)
        return s.grid(P, mat, col, w, uv, True, lat, nout=np.broadcast_to(C[None], P.shape))
    def ball(s, c, r, mat, col, w, n=16, m=10, uv=None):
        a, b = np.linspace(0, TAU, n + 1), np.linspace(.02, np.pi - .02, m + 1); P = np.stack([np.sin(b)[None] * np.sin(a)[:, None], np.broadcast_to(np.cos(b), (n + 1, m + 1)), np.sin(b)[None] * np.cos(a)[:, None]], -1); return s.grid(P * np.asarray(r) + np.asarray(c), mat, col, w, P[..., :2] if uv is None else uv(P), True, nout=np.asarray(c))
    # ---- 体の寸法と重み ----
    def prep(s):
        b = np.unique(F0[np.isin(G0, ['body', 'helper-tights'])]); s.bi = b[WB[b, :NB].sum(1) > .5]; s.kd = cKDTree(s.P[s.bi]); arm = sum(WB[s.bi, BI[x + q]] for x in ('arm', 'fore', 'hand', 'fing', 'thumb') for q in 'LR') + WB[s.bi, BI['fingL2']] + WB[s.bi, BI['fingR2']]; hd = WB[s.bi, BI['head']]; s.tp = s.P[s.bi][(arm < .55) & (hd < .3)]
        hv = np.unique(F0[G0 == 'body']); hv = hv[(s.hw[hv] > .6)]; hp = s.P[hv]; s.hc = A(0, s.style1(A(0, s.ey0 + .22, .28), 1.)[1], (hp[:, 2].min() + hp[:, 2].max()) / 2 - .05); d = hp - s.hc; s.hr = np.linalg.norm(d, axis=1); s.hd = cKDTree(d / s.hr[:, None]); fr = hp[(hp[:, 2] > s.hc[2] + .15)]; s.fz = LinearNDInterpolator(fr[:, :2], fr[:, 2])
    def skinw(s, P, k=14, sig=.35, drop=('head',)):
        d, i = s.kd.query(P, k=k); g = np.exp(-((d - d[:, :1]) / sig) ** 2); w = (WB[s.bi][i] * g[..., None]).sum(1); [w.__setitem__((slice(None), BI[b]), w[:, BI[b]] * 0) for b in drop]; return w / np.maximum(w.sum(1, keepdims=True), 1e-6)
    def skull(s, D, k=6):  # 向き → 頭の表面までの距離
        d, i = s.hd.query(unit(D).reshape(-1, 3), k=k); w = 1 / (d + .02) ** 2; return ((s.hr[i] * w).sum(1) / w.sum(1)).reshape(np.shape(D)[:-1])
    def rad(s, y, a, win=.11, q=1.0):  # 胴まわり。高さ y、向き a（0=前、+=左）
        out = np.zeros(np.broadcast(y, a).shape); y = np.broadcast_to(y, out.shape); a = np.broadcast_to(a, out.shape); zc = s.zc(y)
        for i in np.ndindex(out.shape):
            m = np.abs(s.tp[:, 1] - y[i]) < win; q_ = s.tp[m]; d = q_[:, 0] * np.sin(a[i]) + (q_[:, 2] - zc[i]) * np.cos(a[i]); out[i] = np.percentile(d, 98) if len(d) > 3 else 0
        return out
    def zc(s, y): # 胴の芯
        if not hasattr(s, '_z'):
            Y = np.linspace(-2.6, 2.2, 40); Z = []
            for t in Y: q = s.tp[np.abs(s.tp[:, 1] - t) < .25]; Z.append((q[:, 2].min() + q[:, 2].max()) / 2 if len(q) else 0)
            s._z = (Y, np.convolve(np.pad(Z, 3, mode='edge'), np.ones(7) / 7, 'valid'))
        return np.interp(y, *s._z)
    def shell(s, ys, off, mat, col, a0=0., a1=TAU, na=48, uvk=1., w=None, fold=0., nf=9, both=False, seed=0., sm=2, lat=None):
        """胴に沿う布。off(y の割合, a) で浮かせる"""
        ys = np.asarray(ys, float); a = np.linspace(a0, a1, na + 1); t = np.linspace(0, 1, len(ys)); R = s.rad(ys[None], a[:, None])
        full = abs(a1 - a0 - TAU) < 1e-6
        for _ in range(sm):
            R[:, 1:-1] = (R[:, :-2] + 2 * R[:, 1:-1] + R[:, 2:]) / 4; Q = np.concatenate([R[-2:-1], R, R[1:2]]) if full else np.concatenate([R[:1], R, R[-1:]]); R = (Q[:-2] + 2 * Q[1:-1] + Q[2:]) / 4
        O = off(t[None], a[:, None]) if callable(off) else off; R = R + O + fold * np.sin(a[:, None] * nf + seed + 2 * np.sin(a[:, None] * 2 + seed)) * t[None]; z = s.zc(ys); P = np.stack([np.sin(a)[:, None] * R, np.broadcast_to(ys, R.shape), np.cos(a)[:, None] * R + z], -1); return s.grid(P, mat, col, w, None, full, lat, both=both, nout=np.stack([0 * R, np.broadcast_to(ys, R.shape), np.broadcast_to(z, R.shape)], -1)), P
    def drape(s, wy, s0, s1, nt, off, mat, col, a0=0., a1=TAU, na=64, both=False, rim=0., lat=None, ytop=2.36):
        """首の付け根から胸・背へ沿って下りる布。s0,s1 = えりぐりからの道のり（s1=None で腰まで）"""
        ga = np.linspace(0, TAU, 65); ys = np.linspace(ytop, wy, 90)
        if not hasattr(s, '_pf'):
            R = s.rad(ys[None], ga[:, None]); R = np.maximum.accumulate(np.where(ys[None] > 1.45, R, 0), 1) * (ys[None] > 1.45) + R * (ys[None] <= 1.45)
            for _ in range(5): R[:, 1:-1] = (R[:, :-2] + 2 * R[:, 1:-1] + R[:, 2:]) / 4; Q = np.concatenate([R[-2:-1], R, R[1:2]]); R = (Q[:-2] + 2 * Q[1:-1] + Q[2:]) / 4
            nk = np.interp(np.cos(ga), [-1, 0, 1], [.44, .47, .47]); i0 = np.array([np.argmax(r > n) for r, n in zip(R, nk)]); y0 = ys[i0].astype(float); y0 = np.interp(np.cos(ga), [-1, -.3, .5, 1], [2.20, 2.24, 2.12, 1.98]); s._pf = (R, y0)
        R, y0 = s._pf; a = np.linspace(a0, a1, na + 1); full = abs(a1 - a0 - TAU) < 1e-6; P = np.zeros((na + 1, nt + 1, 3)); C = np.zeros_like(P)
        for i, q in enumerate(a):
            m = np.mod(q, TAU); r = np.array([np.interp(m, ga, R[:, k]) for k in range(len(ys))]); yy = np.linspace(np.interp(m, ga, y0), wy, 120); rr = np.interp(-yy, -ys, r); rr[0] = min(rr[0], .50); rr[:6] = np.linspace(rr[0], rr[5], 6); L = np.concatenate([[0], np.cumsum(np.hypot(np.diff(yy), np.diff(rr)))]); e = s1(q) if callable(s1) else (s1 or L[-1]); b = np.linspace(s0, min(e, L[-1]), nt + 1); t = np.linspace(0, 1, nt + 1); Y, Rr = np.interp(b, L, yy), np.interp(b, L, rr); dy, dr = np.gradient(Y), np.gradient(Rr); l = np.hypot(dy, dr) + 1e-9; o = off(t, q) if callable(off) else off; Rr = Rr - dy / l * o; Y = Y + dr / l * o; P[i] = np.stack([np.sin(q) * Rr, Y, np.cos(q) * Rr + s.zc(Y)], 1); C[i] = np.stack([0 * Y, Y - .5, s.zc(Y)], 1)
        return s.grid(P, mat, col, None, None, full, lat, both=both, nout=C)
    # ---- 肌 ----
    def skin(s, tone, lips=(.62, .20, .19), blush=.55, eyecol=(.26, .13, .05), brow=(.10, .045, .018), lash=1., arm=.0):
        body = np.where(G0 == 'body')[0]; hn = WB[:, BI['head']] + WB[:, BI['neck']]; ctr = s.P[F0].mean(1); f = body[(hn[F0[body]].mean(1) > .25) | ((ctr[body, 1] > s.J['clavL'][1] - .15) & (np.abs(ctr[body, 0]) < .9))]; idx, inv = np.unique(F0[f], return_inverse=True); q = inv.reshape(-1, 4); T = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); P = s.P[idx]
        ed = np.min([np.linalg.norm((s.P0[idx] - e) / A(1, 1, 1), axis=1) for e in s.eyec], 0); keep = np.clip(ss(.20, .34, ed), 0, 1) * (1 - np.clip(s.lip[idx] * 1.2, 0, 1)) * (1 - .8 * s.old); earw = ss(.62, .70, np.abs(s.P0[idx, 0])) ; keep *= 1 - .7 * earw * ss(0, .3, s.P0[idx, 1] - s.c[1] + .1); P = smooth(P, T, 5, .5, keep); s.P[idx] = P; N = tnormals(P, T); col = np.ones((len(idx), 3)) * tone
        E = [s.style1(e, 1.) for e in s.eyec]; s.E = E; ch = [A(E[i][0] * 1.45, E[i][1] - .40 * s.k, 0) for i in (0, 1)]; bl = sum(np.exp(-(((P[:, :2] - c[:2]) / A(.30, .20)) ** 2).sum(1)) for c in ch) * ss(.2, .7, P[:, 2]); tip = np.exp(-(((s.P0[idx] - s.nt) / .13) ** 2).sum(1)) * .45; ear = ss(.70, .76, np.abs(s.P0[idx, 0])) * (np.abs(s.P0[idx, 1] - s.ey0) < .35) * .5; bl = np.clip(bl * blush + tip * blush + ear * .4, 0, 1)[:, None]; col = col * (1 - bl) + bl * np.asarray(tone) * A(1.02, .56, .50); L = (np.clip(s.lip[idx] * 1.25 - .12, 0, 1) * .85)[:, None]; col = col * (1 - L) + L * np.asarray(lips); inside = (s.P0[idx, 2] < s.mc[2] - .16) & (s.P0[idx, 2] > s.mc[2] - .50) & (np.abs(s.P0[idx, 0]) < .24) & (np.abs(s.P0[idx, 1] - s.mc[1]) < .22) & (N[:, 2] < .35); col[inside] = (.28, .06, .06)
        # まぶたの縁とふたえの影
        lid = np.exp(-((ed - .165) / .035) ** 2) * (s.P0[idx, 1] > s.ey0 + .01); col *= (1 - .22 * lid)[:, None]
        U = 'expression/units/caucasian/'; MO = dict(blink=[('eye-left-closure', 1.), ('eye-right-closure', 1.)], smile=[('mouth-corner-puller', .95), ('mouth-elevation', .15), ('eye-left-slit', .18), ('eye-right-slit', .18)], open=[('mouth-open', .60), ('mouth-corner-puller', .5)]); s.D = {}
        for m, l in MO.items(): s.D[m] = s.style(s.P0 + sum(tg(U + t) * a for t, a in l) * s.q) - s.style(s.P0)
        s.add(P, T, SKIN, col, WB[idx], None, N, morph={m: d[idx] for m, d in s.D.items()}); s.fz = LinearNDInterpolator(P[N[:, 2] > .15][:, :2], P[N[:, 2] > .15][:, 2])
        for g, cl in (('helper-upper-teeth', (.86, .83, .77)), ('helper-tongue', (.60, .20, .20))):
            q = F0[G0 == g]; ix, inv = np.unique(q, return_inverse=True); q = inv.reshape(-1, 4); T2 = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); s.add(s.P[ix] - A(0, 0, .02), T2, SKIN, cl, s.rigid(len(ix), 'head'), morph={m: d[ix] * (0 if 'teeth' in g else 1) for m, d in s.D.items()})
        # 目玉・まつげ・まゆ
        for i, nm in enumerate('lr'):
            sg = 1 - 2 * i; ep = s.P[s.eg[i]]; c = (ep.min(0) + ep.max(0)) / 2; r = np.ptp(ep, axis=0) / 2; s.ball(c, r * A(1.0, 1.0, 1.0), EYE, eyecol, 'head', 28, 18, uv=lambda Q: np.where(Q[..., 2:] > -.2, Q[..., :2], 3.)); s.er = r
            ix = np.unique(F0[G0 == f'helper-{nm}-eyelashes-2']); hv = np.unique(F0[f]); dd, _ = cKDTree(s.P[hv]).query(s.P[ix]); near = s.P[ix][dd < np.percentile(dd, 45)]; near = near[np.argsort(near[:, 0] * sg)]; xs = near[:, 0] * sg; fy, fz = np.polyfit(xs, near[:, 1], 4), np.polyfit(xs, near[:, 2], 4); m_ = 26; u = np.linspace(0, 1, m_); xx = lerp(xs[0] + .004, xs[-1] + .014, u); L0 = np.stack([xx * sg, np.polyval(fy, xx), np.polyval(fz, xx) + .012], 1); out = unit(L0 - c); wd = lash * (.030 + .060 * u ** 1.4) * np.minimum(1, (1 - u) * 8 + .22) * np.minimum(1, u * 7 + .25); q = np.linspace(0, 1, 4); PP = L0[:, None] + (out[:, None] * (q[None, :, None] * .9) + A(0, 1., 0) * (q[None, :, None] ** 2 * .75 - .10) + A(sg, 0, 0) * (q[None, :, None] * .55 * u[:, None, None])) * wd[:, None, None]
            dl, kk = cKDTree(s.P[ix]).query(PP.reshape(-1, 3), k=3); wl = 1 / (dl + 1e-3); wl /= wl.sum(1, keepdims=True); mo = {m: (d[ix][kk] * wl[..., None]).sum(1) for m, d in s.D.items()}; s.grid(PP, SKIN, (.030, .014, .010), 'head', None, morph=mo, both=True)
            ex, ey = c[0], c[1]; t = np.linspace(0, 1, 18); bx = ex + sg * lerp(-.13, .23, t) * s.k; by = ey + (.345 + .03 * s.old + .045 * np.sin(np.pi * np.clip(t * 1.05 + .08, 0, 1)) - .05 * t) * s.k * (1 + .1 * s.old); bz = s.fz(np.stack([bx, by], 1)); bz = np.where(np.isnan(bz), np.nanmin(bz), bz); bz = np.convolve(np.pad(bz, 2, mode='edge'), np.ones(5) / 5, 'valid'); th = (.010 + .021 * np.sin(np.pi * t ** .75)) * (1 + 1.2 * s.old + .4 * s.male) * s.k; s.tube(np.stack([bx, by, bz + .012], 1), th, HAIR, brow, 'head', 8, (.55, 1.0), up=(0, 0, 1.))
        # 手と前腕
        ad = sum(WB[:, BI[x + q]] for x in ('hand', 'fing', 'thumb') for q in 'LR') + WB[:, BI['fingL2']] + WB[:, BI['fingR2']]; fo = sum(WB[:, BI['fore' + q]] for q in 'LR') * arm; hf = body[(ad + fo)[F0[body]].mean(1) > .55]; idx, inv = np.unique(F0[hf], return_inverse=True); q = inv.reshape(-1, 4); T = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); P = smooth(s.P[idx], T, 1, .4); N = tnormals(P, T); P += N * .012; nl = ss(.4, .9, WB[idx][:, [BI['fingL2'], BI['fingR2'], BI['thumbL'], BI['thumbR']]].sum(1)) * .25; s.add(P, T, SKIN, np.asarray(tone) * (1 - nl[:, None] * A(0, .22, .20)), WB[idx], None, N)
    def sleeve(s, q, prof, mat, col, fold=.06, nf=10, uvk=1., both=False, cuff=None):
        for sd in 'LR':
            a, f, h = s.J['arm' + sd], s.J['fore' + sd], s.J['hand' + sd]; cl = s.J['clav' + sd]; K = np.array([a + (a - f) * .20, a, lerp(a, f, .5), f, lerp(f, h, .5), h]); kt = A(-.10, 0, .25, .5, .75, 1.); t = np.linspace(q[0], q[1], 26); C = np.stack([np.interp(t, kt, K[:, i]) for i in range(3)], 1)
            for _ in range(3): C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4
            r = np.interp(np.linspace(0, 1, 26), prof[0], prof[1]); T = unit(np.gradient(C, axis=0)); X = unit(np.cross(T, A(0, 0, 1.))); Y = np.cross(X, T); n = 40; an = np.linspace(0, TAU, n + 1); u = np.linspace(0, 1, 26); R = r[None] * (1 + fold * np.cos(an[:, None] * nf + np.sin(an[:, None] * 3 + u[None] * 3)) * np.interp(u, [0, .12, .4, .85, 1], [1, .9, .5, .9, 1.])[None]); P = C[None] + (X[None] * np.cos(an)[:, None, None] + Y[None] * np.sin(an)[:, None, None]) * R[..., None]; w = np.zeros((26, NB)); up = np.interp(t, [-.10, .06], [.55, 0]); e = ss(.42, .58, t); hh = ss(.94, 1.04, t) * .5; w[:, BI['clav' + sd]] = up; w[:, BI['arm' + sd]] = (1 - up) * (1 - e); w[:, BI['fore' + sd]] = e * (1 - hh); w[:, BI['hand' + sd]] = e * hh; W = np.broadcast_to(w[None], (n + 1, 26, NB)).reshape(-1, NB); s.grid(P, mat, col, W, None, True, both=both, nout=np.broadcast_to(C[None], P.shape))
            if cuff: C2 = C[-2:]; ln = unit(C[-1] - C[-3]); cc, cr, cw = cuff; pr = np.array([(-cw, 0), (-cw, .02), (-cw * .5, .035), (cw * .5, .035), (cw, .02), (cw, 0)]); P = C[-1] + ln * pr[None, :, :1] + (X[-1] * np.cos(an)[:, None, None] + Y[-1] * np.sin(an)[:, None, None]) * (cr + pr[None, :, 1:]); s.grid(P, mat, cc, np.broadcast_to(w[-1], (P.shape[0] * P.shape[1], NB)), None, True, nout=np.broadcast_to(C[-1], P.shape))
    def skirt(s, y0, y1, r0, spread, folds, amp, mat, col, a0=0., a1=TAU, na=120, nt=20, off=0., seed=0., hem=None, both=True, prof=None, wav=.05, kind=1., ref=None, inset=0.):
        a = np.linspace(a0, a1, na + 1); t = np.linspace(0, 1, nt + 1); full = abs(a1 - a0 - TAU) < 1e-6; pr = np.interp(t, *(prof or ([0, .06, .16, .34, .60, 1.0], [0, .22, .46, .70, .87, 1.0]))) * spread; k = np.interp(t, [0, .05, .3, 1], [.10, .22, .55, 1.]); f1 = np.sin(a * folds + 1.2 * np.sin(a * 3 + seed) + seed); f2 = np.sin(a * folds * 2 + 1.7 * np.sin(a * 2 + seed * 2)); F = (.66 * f1 + .28 * f2); F = np.where(F > 0, F, F * 1.2)[:, None] * amp * k[None]; y = lerp(y0, y1, t)[None] + wav * f1[:, None] * t[None] ** 4; zc = s.zc(y0); R = r0(a)[:, None] + off + pr[None] + F - (inset * ss(1.10, .95, np.abs((a + np.pi) % TAU - np.pi))[:, None] * np.interp(t, [0, .06, .85, 1], [0, 1, 1, .4])[None]); tt = t if ref is None else np.clip((ref[0] - lerp(y0, y1, t)) / (ref[0] - ref[1]), 0, 1); P = np.stack([np.sin(a)[:, None] * R, np.broadcast_to(y, R.shape), np.cos(a)[:, None] * R + zc], -1); L = np.stack(np.broadcast_arrays(tt[None], np.full(R.shape, kind)), -1); w = np.zeros((R.size, NB)); w0 = np.broadcast_to(np.interp(t, [0, .10], [.6, 0])[None], R.shape).ravel(); w[:, BI['root']] = 1 - w0; w[:, BI['spine']] = w0; C = np.asarray(col, float) * (1 + (.30 * np.clip(F / amp, -1.3, 1.1) * np.interp(t, [0, .15, .5, 1], [.6, 1, 1, .8])[None])[..., None]) * np.interp(t, [0, .10, .3], [.74, .92, 1])[None, :, None] if amp else np.broadcast_to(np.asarray(col, float), (*R.shape, 3)).copy()
        if hem is not None:
            for lo, hi, cl in hem: C[:, (t >= lo) & (t <= hi)] = cl
        s.grid(P, mat, C, w, None, full, L, both=both, nout=np.stack([0 * R, np.broadcast_to(y, R.shape), 0 * R + zc], -1)); return P
    def legs(s, q0, q1, prof, mat, col, fold=.04, nf=8):
        for sd in 'LR':
            K = np.array([s.J['thigh' + sd], s.J['shin' + sd], s.J['foot' + sd]]); t = np.linspace(q0, q1, 20); C = np.stack([np.interp(t, [0, .5, 1.], K[:, i]) for i in range(3)], 1); C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4; u = np.linspace(0, 1, 20); r = np.interp(u, *prof); an = np.linspace(0, TAU, 25); R = r[None] * (1 + fold * np.cos(an[:, None] * nf + 5 * u[None])); P = C[None] + np.stack([np.cos(an)[:, None] * R, 0 * R, np.sin(an)[:, None] * R], -1); w = np.zeros((20, NB)); e = ss(.42, .58, t); rt = ss(.16, -.04, t) * .5; f = ss(.93, 1.05, t) * .6; w[:, BI['root']] = rt; w[:, BI['thigh' + sd]] = (1 - rt) * (1 - e); w[:, BI['shin' + sd]] = e * (1 - f); w[:, BI['foot' + sd]] = e * f; s.grid(P, mat, col, np.broadcast_to(w[None], (25, 20, NB)).reshape(-1, NB), None, True, nout=np.broadcast_to(C[None], P.shape))
    def boots(s, col, sole, top=.60, r=.40, rt=.46, cuff=None, lace=True):
        for sd in 'LR':
            K, Fj = s.J['shin' + sd], s.J['foot' + sd]; bi = np.unique(F0[G0 == 'body']); fp = s.P[bi][WB[bi, BI['foot' + sd]] > .5]; y0 = fp[:, 1].min(); z0, z1 = fp[:, 2].min() - .03, fp[:, 2].max() + .10; cx = fp[:, 0].mean(); u = np.linspace(0, 1, 22); a = np.linspace(0, TAU, 29)
            # 足首から甲へ曲がる筒
            top_p = lerp(Fj, K, top); path = np.array([top_p, lerp(Fj, K, top * .5), Fj + A(0, .10, -.02), A(lerp(Fj[0], cx, .5), y0 + .46, lerp(z0, z1, .36)), A(cx, y0 + .34, lerp(z0, z1, .60)), A(cx, y0 + .25, lerp(z0, z1, .84)), A(cx, y0 + .20, z1 - .05)]); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]); L /= L[-1]; C = np.stack([np.interp(u, L, path[:, i]) for i in range(3)], 1)
            for _ in range(3): C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4
            T = unit(np.gradient(C, axis=0)); X = np.broadcast_to(A(1., 0, 0), T.shape); Y = unit(np.cross(T, X)); wx = np.interp(u, [0, .3, .5, .66, .85, .96, 1], [rt, r, r * .98, r * .98, r * 1.02, r * .72, .02]); wy = np.interp(u, [0, .3, .5, .66, .85, .96, 1], [rt * 1.05, r * 1.05, r * 1.02, .36, .27, .20, .02]); P = C[None] + X[None] * (np.cos(a)[:, None] * wx)[..., None] + Y[None] * (np.sin(a)[:, None] * wy)[..., None]; P[..., 1] = np.where(P[..., 1] < y0 + .02, y0 + .02 + (P[..., 1] - y0 - .02) * .06, P[..., 1]); sh = (ss(.34, .0, u) * (1 - 0)); w = np.zeros((22, NB)); w[:, BI['shin' + sd]] = sh; w[:, BI['foot' + sd]] = 1 - sh; cr = 1 - .16 * np.exp(-((u[None] - .40) / .05) ** 2) * (1 + np.sin(a[:, None] * 2)) * .5; s.grid(P, LEATHER, np.asarray(col) * cr[..., None], np.broadcast_to(w[None], (29, 22, NB)).reshape(-1, NB), None, True, nout=np.broadcast_to(C[None], P.shape))
            q = np.linspace(0, TAU, 33); ct = lerp(z0, z1, .5); hl = (z1 - z0) / 2 + .02; ox = cx + np.sin(q) * (r * 1.0) * (1 - .16 * np.clip(-np.cos(q), 0, 1)); oz = ct + np.cos(q) * hl; pr = np.array([(0.96, .11), (1.03, .10), (1.05, .05), (1.02, 0), (.9, -.012), (.0, -.012)]); P = np.stack([cx + (ox - cx)[:, None] * pr[None, :, 0], np.broadcast_to(y0 + pr[:, 1], (33, 6)), ct + (oz - ct)[:, None] * pr[None, :, 0]], -1); s.grid(P, LEATHER, sole, 'foot' + sd, None, True, nout=A(cx, y0 + .05, ct))
            if cuff is not None: P0 = P; s.tube(C[0] + np.stack([np.cos(q) * (rt + .015), 0 * q, np.sin(q) * (rt * 1.05 + .015)], 1), .05, LEATHER, cuff, 'shin' + sd, 8, cap=False)
            if lace:
                for i, uu in enumerate(np.linspace(.12, .50, 5)): j = uu * 21; k = int(j); cc = lerp(C[k], C[k + 1], j - k); yy = Y[k] * (1 if Y[k][2] > 0 or (Y[k] @ A(0, .3, 1)) > 0 else -1); e = np.linspace(-1, 1, 7); wk = np.interp(uu, u, wy); s.tube(cc + X[k] * (e * .15)[:, None] + yy * (wk * np.sqrt(1 - (e * .42) ** 2) + .012)[:, None], .018, CLOTH, (.75, .66, .50), np.broadcast_to(w[k], (7, NB)).copy(), 6)
    # ---- 髪 ----
    def cap(s, line, th, col, part=0., nu=96, nv=22, crown=A(0, .93, -.36), ridge=.014, nr=34, seed=0., mat=HAIR, flow=.0):
        """頭をおおう髪。line(a) = 生え際の高さ（仰角の sin）。分け目から生え際へ流れる"""
        a = np.linspace(-np.pi, np.pi, nu + 1); t = np.linspace(0, 1, nv + 1); top = unit(crown); E = line(a); D1 = np.stack([np.sin(a) * np.sqrt(1 - E ** 2), E, np.cos(a) * np.sqrt(1 - E ** 2)], -1); om = np.arccos(np.clip(D1 @ top, -1, 1)); D = (np.sin((1 - t)[None] * om[:, None])[..., None] * top + np.sin(t[None] * om[:, None])[..., None] * D1[:, None]) / np.maximum(np.sin(om), 1e-3)[:, None, None]; D = unit(D); R = s.skull(D); [R.__setitem__(slice(None), (np.roll(R, 1, 1) * 0 + np.concatenate([R[:, :1], R[:, :-1]], 1) + 2 * R + np.concatenate([R[:, 1:], R[:, -1:]], 1)) / 4) for _ in range(2)]
        rg = (np.sin(a * nr + seed) * .6 + np.sin(a * nr * .43 + 2 + seed) * .8 + np.sin(a * nr * 1.9 + 1) * .35)[:, None] * ridge * np.interp(t, [0, .12, .5, 1], [0, .5, 1, .8])[None]; pg = -np.exp(-(np.where(np.cos(a)[:, None] > -2, np.sin(a)[:, None] * t[None] * 1.2, 9) / .035) ** 2) * .03 * (np.cos(a)[:, None] > 0) * part; H = np.interp(t, [0, .3, .85, .96, 1.0], [1, 1.1, 1.0, .72, .12])[None] * th + rg + pg; P = s.hc + D * (R + H)[..., None]; cl = np.asarray(col) * (1 + .10 * np.sin(a * nr * .43 + 2)[:, None, None] + .05 * np.sin(a * nr * 1.9)[:, None, None]) * np.interp(t, [0, 1], [1.08, .9])[None, :, None]; return s.grid(P, mat, cl, 'head', np.stack(np.broadcast_arrays(a[:, None] * 1.2, t[None] * 1.4), -1), True, nout=s.hc)
    def lock(s, pts, r, col, w='head', f=(.42, 1.), n=8, lift=.0, m=12, up=None):
        """毛束。通る点を頭の表面から浮かせて通す"""
        pts = np.asarray(pts, float); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]); from scipy.interpolate import CubicSpline; u = np.linspace(0, 1, m); C = CubicSpline(L / L[-1], pts)(u); rr = np.interp(u, [0, .15, .5, .85, 1], [r * .55, r * .95, r, r * .62, r * .06]); return s.tube(C, rr, HAIR, np.asarray(col), w, n, f, up=up if up is not None else unit(C[m // 2] - s.hc))
    def on(s, az, el, h):  # 頭の表面の点（方位・仰角・浮き）
        d = A(np.sin(az) * np.cos(el), np.sin(el), np.cos(az) * np.cos(el)); return s.hc + d * (s.skull(d[None])[0] + h)
    def braid(s, C, r, col, bones, tie=None, turns=6.):
        """三つ編み。三本の毛束を本当に編む"""
        C = np.asarray(C, float); from scipy.interpolate import CubicSpline; L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]); S = CubicSpline(L / L[-1], C); m = 48; u = np.linspace(0, 1, m); c = S(u); T = unit(S(u, 1)); fw = unit(c - (s.hc + A(0, -1.6, 0)) * A(1, 0, 1) - c * A(0, 1, 0)); X = unit(np.cross(T, fw)); Y = np.cross(X, T); rr = r * np.interp(u, [0, .1, .45, .9, 1], [.82, 1, 1.02, .70, .55]); ks = np.linspace(0, 1, len(bones)); W = np.zeros((m, NB)); [W.__setitem__((slice(None), BI[b]), np.clip(1 - np.abs(u - k) * (len(bones) - 1), 0, 1)) for b, k in zip(bones, ks)]
        for i in range(3): p = u * turns * TAU / 2 + i * TAU / 3; q = c + X * (np.sin(p) * rr * .62)[:, None] + Y * (np.sin(2 * p) * rr * .34)[:, None]; s.tube(q, rr * .64, HAIR, np.asarray(col) * (1 + .07 * (i - 1)), W, 7, (1., 1.), up=Y[0])
        e = c[-1]; wl = s.rigid(1, bones[-1])[0]
        if tie is not None: s.tube(np.array([e + T[-1] * t for t in (-.10, -.05, .05, .10)]), A(.55, .66, .66, .55) * r * 1.08, CLOTH, tie, bones[-1], 12); [s.lock([e, e + Y[-1] * .05 + X[-1] * sg * .13 * 1.3 + A(0, .07, 0), e + Y[-1] * .07 + X[-1] * sg * .30 + A(0, .02, 0), e + Y[-1] * .03 + X[-1] * sg * .10 - A(0, .02, 0)], .085, tie, bones[-1], (.3, 1.), m=12) and s.parts[-1]['m'].fill(CLOTH) for sg in (1, -1)]
        for k in range(5): an = k * TAU / 5; o = X[-1] * np.cos(an) + Y[-1] * np.sin(an); s.tube(np.array([e + T[-1] * .08 + o * r * .25, e + T[-1] * .25 + o * r * .50, e + T[-1] * .45 + o * r * .42, e + T[-1] * .62 + o * r * .10]), A(.32, .42, .30, .03) * r, HAIR, col, bones[-1], 7)
    # ---- 書き出し ----
    def out(s, B, work, rays, name, height, meta):
        P = np.concatenate([p['P'] for p in s.parts]); o = 0; T = []
        for p in s.parts: T.append(p['T'] + o); o += len(p['P'])
        T = np.concatenate(T); cat = lambda k: np.concatenate([p[k] for p in s.parts]); y0 = P[:, 1].min(); k = height / np.ptp(P[:, 1]) ; P = (P - A(0, y0, s.J['root'][2])) * k; N = unit(cat('N')); m = cat('m'); mo = {q: np.concatenate([(p['mo'][q] if p['mo'] else np.zeros_like(p['P'])) for p in s.parts]) * k for q in ('blink', 'smile', 'open')}
        G = np.array([[-3, 0, -3], [-3, 0, 3], [3, 0, 3], [-3, 0, -3], [3, 0, 3], [3, 0, -3]], float).reshape(2, 3, 3) - A(0, .004, 0); tr = np.concatenate([P[T], G]); f = f'{work}/pp_{name}'
        with open(f + '.in', 'wb') as h: h.write(struct.pack('<4I', len(tr), len(P), 1, 0)); [h.write(np.ascontiguousarray(a).astype('<f4').tobytes()) for a in (tr.reshape(-1), np.full(len(tr), .4), np.concatenate([P + N * .002, N], 1).reshape(-1), A(0, 9, 0, 0))]
        subprocess.run([f'{os.path.dirname(os.path.abspath(__file__))}/../bake/target/release/bake', f + '.in', f + '.out', str(rays)], check=True); ao = np.fromfile(f + '.out', '<f4').reshape(-1, 3)[:, 0]; ao = np.where(m == EYE, .9, ao)
        sc = float(np.abs(P).max() * 1.0001); ms = float(max(np.abs(d).max() for d in mo.values()) * 1.001 + 1e-6); w = cat('w'); i = np.argsort(-w, 1)[:, :4]; ww = np.take_along_axis(w, i, 1); ww /= np.maximum(ww.sum(1, keepdims=True), 1e-6); q = np.floor(ww * 255 + .5); q[:, 0] += 255 - q.sum(1); uv = cat('uv') * np.where(m == EYE, 1, k)[:, None]; J = {b: ((p - A(0, y0, s.J['root'][2])) * k).tolist() for b, p in s.J.items()}
        d = dict(n=len(P), s=sc, ms=ms, pos=B.put(np.concatenate([np.round(P / sc * 32767), m[:, None]], 1), '<i2'), nrm=B.put(np.concatenate([np.round(N * 127), 0 * N[:, :1]], 1), 'i1'), uv=B.put(np.round(np.clip(uv / 4, -1, 1) * 32767), '<i2'), col=B.put(np.concatenate([np.clip(cat('c'), 0, 1) ** .5 * 255 + .5, ao[:, None] * 255], 1), 'u1'), bi=B.put(i, 'u1'), bw=B.put(q, 'u1'), lat=B.put(np.concatenate([cat('l') * 255, 0 * cat('l')], 1), 'u1'), idx=B.put(T, '<u4' if len(P) > 65535 else '<u2'), J=J, meta=dict(meta, k=k, y0=float(y0)))
        for q_ in mo: d['m_' + q_] = B.put(np.concatenate([np.round(mo[q_] / ms * 32767), 0 * P[:, :1]], 1), '<i2')
        print(name, 'verts', len(P), 'tris', len(T), 'parts', len(s.parts)); B.d[name] = d


CREAM = (.64, .56, .43); POPPY = (.40, .042, .030); GOLDC = (.95, .66, .24)
def arc(a, *p): return lambda t: np.interp(t, *p)
def apron_bow(s, y, col, r=1.):
    z = s.zc(y) - s.rad(np.array([y]), np.array([np.pi]))[0] - .16; c = A(0, y, z)
    for sg in (1, -1):
        t = np.linspace(0, 1, 14); C = np.stack([sg * .42 * r * np.sin(np.pi * t) * (1 + .15 * np.sin(np.pi * t)), .20 * r * np.sin(TAU * t) * (.6 + .4 * t) + .05 * np.sin(np.pi * t), -.09 * np.sin(np.pi * t)], 1) + c; n = np.linspace(-1, 1, 5); P = C[:, None] + A(0, 0, 0) + n[None, :, None] * (A(0, .02, .0) + A(sg * .015, .04, -.13)) * (.35 + .65 * np.sin(np.pi * t))[:, None, None]; s.grid(P, CLOTH, col, 'root', both=True)
        t = np.linspace(0, 1, 12); C = c + np.stack([sg * (.05 + .22 * t + .03 * np.sin(6 * t)), -1.35 * t * r, -.05 - .30 * t + .02 * np.sin(8 * t)], 1); P = C[:, None] + n[None, :, None] * A(.085, 0, .02) * (.7 + .5 * t)[:, None, None]; s.grid(P, CLOTH, col, 'root', both=True, lat=np.stack(np.broadcast_arrays(.62 * t[:, None], np.full((12, 5), .9)), -1))
    s.ball(c - A(0, 0, .03), (.085, .10, .07), CLOTH, col, 'root', 10, 8)


def hime(B, work, rays):
    s = Person([('macrodetails/caucasian-female-child', .55), ('macrodetails/asian-female-child', .45), ('macrodetails/universal-female-child-averagemuscle-averageweight', 1.), ('cheek/l-cheek-volume-incr', .35), ('cheek/r-cheek-volume-incr', .35), ('head/head-round', .4), ('mouth/mouth-angles-up', .45)] + [(f'eyes/{q}-eye-height{k}-incr', w) for q in 'lr' for k, w in ((1, .55), (2, .85), (3, .6))], k=1.34, eye=(.66, .92, .16)); tone = A(.74, .47, .345); s.skin(tone, (.66, .17, .16), .62, (.105, .040, .014), (.15, .062, .024), arm=1.); s.prep(); H = A(.235, .095, .034)
    # --- 服：けし色のドレス、生成りの前かけ ---
    wy = -.72; s.drape(wy, 0, None, 26, lambda t, a: .05 + .03 * np.sin(np.pi * t), CLOTH, POPPY); r0 = lambda a: s.rad(np.array([wy])[:, None], a[None])[0]; a = np.linspace(0, TAU, 65); ra = r0(a); Rw = lambda q: np.interp(np.mod(q, TAU), a, ra)
    hem = -6.35; s.skirt(wy + .02, hem, Rw, 1.62, 15, .17, CLOTH, POPPY, off=.07, seed=.6, hem=[(.90, .925, CREAM), (.945, .955, CREAM)], nt=40, inset=.07); RF = (wy + .02, hem); s.skirt(wy - .3, hem - .20, Rw, 1.36, 15, .13, CLOTH, (.66, .61, .53), off=-.02, seed=.6, nt=12, na=96, kind=.80, ref=RF)
    s.skirt(wy + .03, hem + 1.0, Rw, 1.53, 15, .145, CLOTH, CREAM, a0=-.92, a1=.92, na=60, nt=30, off=.155, seed=.6, kind=.90, hem=[(.86, .885, POPPY), (.915, .925, POPPY), (.93, 1., (.66, .59, .47))], wav=.03, ref=RF); s.shell(np.linspace(wy + .16, wy - .10, 6), .175, CLOTH, CREAM, na=64); yb = np.linspace(1.02, wy, 12); s.shell(yb, lambda t, a: .115 + .03 * np.sin(np.pi * t), CLOTH, CREAM, a0=-.62, a1=.62, na=20); s.shell(np.linspace(1.06, 1.00, 3), .13, CLOTH, POPPY, a0=-.63, a1=.63, na=20)
    for sg in (1, -1):  # 肩ひも：背中で交わる
        t = np.linspace(0, 1, 30); az = np.interp(t, [0, .38, .55, 1], [.55, .95, 1.9, 3.5]) * sg; yy = np.interp(t, [0, .30, .46, .60, 1], [1.02, 1.56, 1.66, 1.45, wy]); R = s.rad(yy, az) + .15; C = np.stack([np.sin(az) * R, yy, np.cos(az) * R + s.zc(yy)], 1)
        for _ in range(3): C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4
        tt = unit(np.gradient(C, axis=0)); o = unit(C - np.stack([0 * yy, yy - .35, s.zc(yy)], 1)); sd = unit(np.cross(tt, o)); n = np.linspace(-1, 1, 5); s.grid(C[:, None] + sd[:, None] * n[None, :, None] * .10 + o[:, None] * (.015 * (1 - n ** 2))[None, :, None], CLOTH, CREAM, nout=np.broadcast_to(np.stack([0 * yy, yy - .35, s.zc(yy)], 1)[:, None], (30, 5, 3)))
    apron_bow(s, wy + .03, CREAM, 1.15)
    # えり
    for sg in (1, -1):
        s.drape(wy, 0, lambda q: .52 * min(1, abs(np.sin(q)) * 2.2 + .38) * (1 if np.cos(q) < .9 else 1.05), 7, lambda t, q: .085 + .04 * np.sin(np.pi * t) - .02 * t, CLOTH, (.70, .65, .57), .04 * sg, (np.pi - .03) * sg, 30, both=True)
    s.ball(A(0, 1.86, s.zc(1.86) + s.rad(np.array([1.86]), np.array([0.]))[0] + .10), (.075, .075, .045), GOLD, GOLDC, 'chest', 14, 8)
    s.sleeve((-.07, .40), ([0, .10, .35, .75, .92, 1.], [.36, .60, .74, .66, .44, .37]), CLOTH, POPPY, .10, 13, cuff=(CREAM, .36, .07))
    s.legs(.42, 1.0, ([0, .3, .7, 1], [.44, .43, .35, .30]), CLOTH, (.80, .74, .64), .015, 24); s.boots((.235, .105, .045), (.10, .055, .03), .52, .37, .44, cuff=(.17, .075, .035))
    # --- 髪：分け目から二本のおさげ ---
    line = lambda a: np.interp(np.abs(a), [0, .35, .75, 1.15, 1.45, 1.75, 2.3, np.pi], [.50, .50, .42, .10, -.16, -.34, -.50, -.46]); s.cap(line, .10, H, part=1., crown=A(0, .92, .05))
    for sg in (1, -1):  # 前髪：分け目から流れる毛束
        for i, (e, l, r) in enumerate(((.20, .10, .115), (.40, .02, .125), (.60, -.02, .125), (.80, -.14, .12), (1.00, -.34, .115))): s.lock([s.on(sg * .04, 1.02, .10), s.on(sg * (.10 + e * .30), .86, .165), s.on(sg * (.06 + e * .80), .60, .16), s.on(sg * e * 1.05, .30 + l * .5, .10), s.on(sg * (e * 1.08 + .10), .10 + l * .8, .045)], r * 1.18, H * (1 + .10 * (i % 2)), up=None)
        s.lock([s.on(sg * 1.06, .40, .11), s.on(sg * 1.20, .02, .10), s.on(sg * 1.24, -.36, .10), s.on(sg * 1.16, -.62, .13), s.on(sg * 1.02, -.80, .12)], .10, H * 1.05)  # 耳の前のおくれ毛
        for q in range(4): s.lock([s.on(sg * (.9 + q * .5), .85, .10), s.on(sg * (1.35 + q * .38), .42 - q * .05, .15), s.on(sg * (1.55 + q * .25), -.10 - q * .06, .14), s.on(sg * 1.72, -.55, .13)], .14, H * (1 + .07 * (q % 2)))
        for i, (e, r) in enumerate(((1.18, .12), (.96, .145), (.72, .16), (.46, .17), (.20, .17), (-.08, .165), (-.34, .15), (-.54, .125))):  # 後ろ：まん中の分け目から、おさげの根もとへ流れる
            m_ = lambda k: e + (-.60 - e) * k; s.lock([s.on(sg * (np.pi - .015), e, .055), s.on(sg * (np.pi - .30), m_(.10) - .03, .135), s.on(sg * 2.42, m_(.40) - .05, .165), s.on(sg * 1.98, m_(.78) - .03, .15), s.on(sg * 1.68, -.60, .115)], r, H * (.96 + .10 * (i % 2) + .02 * (i % 3)), m=15)
        b0 = s.on(sg * 1.62, -.62, .13); bn = [f'br{"L" if sg > 0 else "R"}{k}' for k in (1, 2, 3)]; C = np.array([b0, b0 + A(sg * .14, -.30, .06), b0 + A(sg * .20, -.85, .34), b0 + A(sg * .12, -1.50, .56), b0 + A(sg * .06, -2.15, .60)]); s.braid(C, .185, H, bn, POPPY, 7.); s.J[bn[0]], s.J[bn[1]], s.J[bn[2]] = C[0], C[2], C[4]; s.tube(np.array([b0 + A(0, .05, 0), b0 + A(sg * .02, -.05, 0), b0 + A(sg * .05, -.12, .02)]), .165, CLOTH, POPPY, bn[0], 12)
    # --- 冠 ---
    a = np.linspace(0, TAU, 97); cy = s.on(0, .86, 0)[1]; cc = A(0, s.on(0, 1.5, .17)[1] - .20, s.on(0, 1.5, 0)[2] + .02); R = .60; tilt = lambda P: (P - cc) @ np.array([[1, 0, 0], [0, .97, .243], [0, -.243, .97]]) + cc; pk = .12 + .22 * np.maximum(np.cos(a * 5), 0) ** 1.6; pr = [(0, 0, -.02), (0, 0, 0), (.018, 0, .02), (.018, 1, 0), (0, 1, .012), (-.018, 1, 0), (-.018, 0, 0), (0, 0, -.02)]; P = np.stack([np.stack([np.sin(a) * (R + o * 1.3 + .05 * h), cc[1] - cc[1] + pk * h + e, np.cos(a) * (R + o * 1.3 + .05 * h)], -1) for o, h, e in pr], 1) + cc; s.grid(tilt(P), GOLD, GOLDC, 'head', None, True, nout=np.stack([np.stack([np.sin(a) * R, pk * .5, np.cos(a) * R], -1)] * len(pr), 1) + cc); s.tube(tilt(np.stack([np.sin(a) * (R + .012), 0 * a + .015, np.cos(a) * (R + .012)], 1) + cc), .024, GOLD, GOLDC, 'head', 7, cap=False)
    for i in range(5): q = i * TAU / 5; s.ball(tilt((A(np.sin(q) * (R + .055), .345, np.cos(q) * (R + .055)) + cc)[None])[0], .034 if i else .042, GOLD if i else EYE + 0 * i, GOLDC if i else (.7, .05, .04), 'head', 10, 8) if i else s.ball(tilt((A(0, .10, R + .03) + cc)[None])[0], (.05, .06, .035), LEATHER, (.75, .03, .03), 'head', 12, 8)
    s.out(B, work, rays, 'hime', 1.24, dict(waist=wy, hem=hem, wr=float(np.mean(ra))))


class Blob:
    def __init__(s): s.b = bytearray(); s.d = {}
    def put(s, a, t):
        while len(s.b) % 4: s.b.append(0)
        o = len(s.b); a = np.ascontiguousarray(a).astype(t); s.b.extend(a.tobytes()); return [o, int(a.size), t]
if __name__ == '__main__':
    WORK, OUT, RAYS = sys.argv[1], sys.argv[2], sys.argv[3]; B = Blob(); B.d['bones'] = BONES; B.d['parent'] = [BONES.index(PARENT[b]) if PARENT[b] else -1 for b in BONES]
    import folk
    for n in (sys.argv[4:] or ['hime', 'miller', 'baker', 'boy']): (globals().get(n) or getattr(folk, n))(B, WORK, RAYS)
    raw = gzip.compress(bytes(B.b), 9, mtime=0); open(f'{OUT}/people.bin', 'wb').write(raw); json.dump(B.d, open(f'{OUT}/people.json', 'w'), separators=(',', ':')); print('people', len(B.b) >> 10, 'KB →', len(raw) >> 10, 'KB')

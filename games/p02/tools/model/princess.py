"""姫。頭・手は MakeHuman CC0、ドレス・髪・冠・靴はここで組む。単位は dm（最後に m へ）。

  python princess.py WORK   → WORK/princess.pkl（world.py と同じ焼き込みに載せる部品）と dist/assets/tex/face_c.webp
"""
import sys
from arch import *
from mh import load, target, SHAPE, BABY, FACE, UNIT, MORPHS, BONES, PARENT, skeleton, weights
from scipy.spatial import cKDTree

B = {b: i for i, b in enumerate(BONES)}
ROSE, IVORY, GOLD = (.60, .085, .135), (.86, .76, .62), (1, 1, 1)
HAIR = np.array([.330, .165, .062])


class Part:
    """骨に付く面。w: (n, 25) の重み。lat: (u, v, 種類) 布と髪のゆれ格子の座標"""
    def __init__(s, patch, mat, w, lat=None, morph=None): s.p, s.mat, s.w, s.lat, s.morph = patch, mat, w, lat, morph


def rigid(n, b): w = np.zeros((n, len(BONES))); w[:, B[b]] = 1; return w


def sub(P, F, faces):
    f = F[faces]; idx, inv = np.unique(f, return_inverse=True); q = inv.reshape(-1, 4); T = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); return idx, T


def smooth_mesh(P, T, it, k=.5, keep=None):
    n = len(P); E = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); d = np.zeros(n); np.add.at(d, E[:, 0], 1); np.add.at(d, E[:, 1], 1); P = P.copy()
    for _ in range(it):
        s = np.zeros_like(P); np.add.at(s, E[:, 0], P[E[:, 1]]); np.add.at(s, E[:, 1], P[E[:, 0]]); Q = P + k * (s / np.maximum(d, 1)[:, None] - P)
        if keep is not None: Q[keep] = P[keep]
        P = Q
    return P


def build(work, texdir):
    V, VT, F, FT, G = load(); n = len(V); P = V.copy()
    for t, w in SHAPE + FACE: P += target(n, t) * w
    # 顔だけ幼くする：乳児の頭を同じ大きさにそろえて混ぜる
    Pb = V.copy()
    for t, w in BABY + [SHAPE[2]] + FACE: Pb += target(n, t) * w
    H0, _, _ = skeleton(P); Hb, _, _ = skeleton(Pb); W0 = weights(n); hv = np.where(W0[:, B['head']] > .95)[0]; sb = np.ptp(P[hv, 1]) / np.ptp(Pb[hv, 1]); ge = np.unique(F[np.char.startswith(G, 'helper-l-e') | np.char.startswith(G, 'helper-r-e') | np.isin(G, ['helper-tongue', 'helper-upper-teeth', 'helper-lower-teeth', 'helper-hair', 'joint-l-eye', 'joint-r-eye'])]); w0 = W0[:, B['head']].copy(); w0[ge] = 1; sk0 = __import__('mh').json.load(open(__import__('mh').ROOT + '/rigs/default.mhskel'))['joints']; w0[np.array(sk0['eye.L____head'] + sk0['eye.L____tail'] + sk0['eye.R____head'] + sk0['eye.R____tail'])] = 1
    P = P + ((Pb - Hb['head']) * sb + H0['head'] - P) * (w0 * .24)[:, None]
    # 頭をすこし大きく（絵本の姫の比率）
    H, J, _ = skeleton(P); W = weights(n); hw = W[:, B['head']][:, None]; g_eye = np.isin(np.arange(n), np.unique(F[np.char.startswith(G, 'helper-l-e') | np.char.startswith(G, 'helper-r-e') | (G == 'helper-hair') | (G == 'helper-tongue') | (G == 'helper-upper-teeth') | (G == 'helper-lower-teeth')])); hw = np.where(g_eye[:, None], 1.0, hw)
    k = 1.10; c = H['head']; P = P + (P - c) * (k - 1) * hw; eyeL, eyeR = [(J[f'eye.{s}____head'] - c) * k + c for s in 'LR']; fl = (J['eye.L____tail'] - J['eye.L____head'])
    morph = {m: sum(target(n, UNIT + t) * a for t, a in l) * k for m, l in MORPHS.items()}
    parts = []; body = np.where(G == 'body')[0]; hn = W[:, B['head']] + W[:, B['neck']]
    # ---- 頭と首 ----
    ctr = P[F].mean(1); fw = lambda b: W[F][:, :, b].mean(1)
    head = body[(hn[F[body]].mean(1) > .35) | (ctr[body][:, 1] > 1.5) & (np.abs(ctr[body][:, 0]) < .90)]; idx, T = sub(P, F, head); q = P[idx]
    lipU, lipL = [np.linalg.norm(target(n, 'mouth/mouth-' + t), axis=1)[idx] for t in ('upperlip-volume-incr', 'lowerlip-volume-incr')]; lip = np.clip(lipU / lipU.max() * 1.5, 0, 1) + np.clip(lipL / lipL.max() * 1.5, 0, 1); lip = np.clip(lip, 0, 1)
    ax = np.arctan2(q[:, 0], q[:, 2] - (c[2] - .05)); uv = np.stack([.5 + .5 * np.sign(ax) * (np.abs(ax) / np.pi) * (2 - np.abs(ax) / np.pi), (q[:, 1] - 1.5) / 3.2], 1)
    hp = Patch(q, tri_normals(q, T), uv, T); orient(hp, (c[0], c[1] + .4, c[2])); mouth_in = (q[:, 2] < .95) & (np.abs(q[:, 0]) < .42) & (np.abs(q[:, 1] - 2.86) < .35) & (hp.nrm[:, 2] < .2); 
    col = np.ones((len(q), 3)); my = float((q[:, 1] * lip).sum() / lip.sum()); col = lerp(col, np.array([.90, .44, .42]), (lip * .72)[:, None]); hp.col = col.astype(np.float32); print('mouth y', round(my, 3), 'eye', eyeL.round(3), 'head top', q[:, 1].max().round(3))
    parts.append(Part(hp, 'skin', W[idx], morph={m: d[idx] for m, d in morph.items()}))
    paint_face(texdir, eyeL, my, c, q, hp)
    # 目：白目と虹彩は面の材質側で描く
    rad = .150 * k * 1.0; eg = [i for i in np.unique(F[G == 'helper-l-eye'])]; ec = P[eg]; cen = ec.mean(0); r_e = np.linalg.norm(ec - cen, axis=1).mean()
    for s, e, nm in ((1, eyeL, 'l'), (-1, eyeR, 'r')):
        ev = P[np.unique(F[G == f'helper-{nm}-eye'])]; cc = (ev.min(0) + ev.max(0)) / 2; rr = np.ptp(ev, 0).max() / 2; b = ball(rr * 1.0, 28, 18); b.tilt((1, 0, 0), np.pi / 2); b.uv = b.pos[:, :2] / rr * .5 + .5; b.uv[b.pos[:, 2] < 0] = 0; b.move(cc); parts.append(Part(b, 'eye', rigid(len(b.pos), 'head'))); print('eye r', round(rr, 3), cc.round(3))
        # まつげ：上まぶたの縁に沿う細い帯を一本。縁の形は型紙（helper）の内側の列から取る
        ix = np.unique(F[G == f'helper-{nm}-eyelashes-2']); sv = np.unique(F[head]); dd, jj = cKDTree(P[sv]).query(P[ix]); near = P[ix][dd < np.percentile(dd, 45)]; o_ = np.argsort(near[:, 0] * s); near = near[o_]; xs = near[:, 0] * s; fy = np.polyfit(xs, near[:, 1], 4); fz = np.polyfit(xs, near[:, 2], 4); m_ = 28; u = np.linspace(0, 1, m_); xx = lerp(xs[0] + .005, xs[-1] + .012, u); L0 = np.stack([xx * s, np.polyval(fy, xx), np.polyval(fz, xx) + .010], 1); L0[-3:, 1] = L0[-3, 1] + np.array([0, .004, .012]); out = norm(L0 - cc); wd = (.012 + .040 * u ** 1.3) * np.minimum(1, (1 - u) * 9 + .25) * np.minimum(1, u * 8 + .2); up = np.array([0, 1.0, 0]); q = np.linspace(0, 1, 4); PP = L0[:, None] + (out[:, None] * (q[None, :, None] * .85) + up * (q[None, :, None] ** 2 * .75) + np.array([s * 1.0, 0, 0]) * (q[None, :, None] * .55 * u[:, None, None])) * wd[:, None, None]
        for f_ in (False, True): lp = grid(PP, np.stack(np.broadcast_arrays(u[:, None], q[None]), -1), flip=f_); lp.tint((.060, .028, .016)); dl, kk = cKDTree(P[ix]).query(lp.pos, k=3); wl = 1 / (dl + 1e-3); wl /= wl.sum(1, keepdims=True); parts.append(Part(lp, 'lash', rigid(len(lp.pos), 'head'), morph={m: (d[ix][kk] * wl[..., None]).sum(1) for m, d in morph.items()}))
    for g_, cl in (('helper-upper-teeth', (.80, .76, .70)), ('helper-tongue', (.50, .16, .16))): ix, t2 = sub(P, F, np.where(G == g_)[0]); tp = Patch(P[ix], tri_normals(P[ix], t2), P[ix][:, :2], t2); parts.append(Part(tp.tint(cl), 'plainskin', rigid(len(ix), 'head')))
    # ---- 手 ----
    hand = sum(W[:, B[b + s]] for b in ('hand', 'fing', 'thumb') for s in 'LR') + W[:, B['fingL2']] + W[:, B['fingR2']]; hf = body[hand[F[body]].mean(1) > .55]; ix, t2 = sub(P, F, hf); hq = Patch(P[ix], tri_normals(P[ix], t2), np.stack([np.full(len(ix), .5), np.full(len(ix), .17)], 1) + P[ix][:, :2] * .008, t2); parts.append(Part(hq.tint((1.0, .96, .94)), 'skin', W[ix], morph=None))
    # ---- 身ごろと袖（helper-tights を服の型紙にする） ----
    tg = np.where(G == 'helper-tights')[0]; tc = P[F[tg]].mean(1); hw2 = hand[F[tg]].mean(1); leg = sum(W[:, B[b + s]] for b in ('thigh', 'shin', 'foot') for s in 'LR')[F[tg]].mean(1); neckl = 1.78 + .10 * np.abs(tc[:, 0]); arm = sum(W[:, B[b + s]] for b in ('arm', 'fore') for s in 'LR'); armf = arm[F[tg]].mean(1)
    bod = tg[(leg < .5) & (tc[:, 1] > -1.35) & (hw2 < .85) & (tc[:, 1] < 1.93) & ((armf < .5) | (np.linalg.norm(tc - np.where(tc[:, :1] > 0, H['armL'], H['armR']), axis=1) < .50))]; ix, t2 = sub(P, F, bod); q = smooth_mesh(P[ix], t2, 5, .5); N = tri_normals(q, t2); q = q + N * .055
    ed = np.concatenate([t2[:, [0, 1]], t2[:, [1, 2]], t2[:, [2, 0]]]); key = np.sort(ed, 1); _, iv, ct = np.unique(key, axis=0, return_inverse=True, return_counts=True); be = ed[ct[iv.ravel()] == 1]; nx = {int(a): int(b) for a, b in be}; seen = set()
    for st in list(nx):   # 袖ぐりの縁をなめらかな輪にして、縁取りをつける
        if st in seen: continue
        lp = [st]; seen.add(st)
        while nx.get(lp[-1]) is not None and nx[lp[-1]] not in seen: lp.append(nx[lp[-1]]); seen.add(lp[-1])
        c0 = q[lp].mean(0)
        if len(lp) < 12 or abs(c0[0]) < .6: continue
        L0 = q[lp].copy()
        for _ in range(26): L0 = L0 * .4 + (np.roll(L0, 1, 0) + np.roll(L0, -1, 0)) * .3
        L0 = c0 + (L0 - c0) * 1.06; q[lp] = L0; g = tube(np.concatenate([L0, L0[:1]]), .034, n=7, uv=(.3, 1)); w = W[ix][lp]; w = np.concatenate([w, w[:1]]); parts.append(Part(g, 'gold', w[cKDTree(np.concatenate([L0, L0[:1]])).query(g.pos)[1]]))
    N = tri_normals(q, t2); y = q[:, 1]
    a_ = np.arctan2(q[:, 0], q[:, 2]); bp = Patch(q, N, np.stack([a_ / TAU * 4, y / 2.0], 1), t2); parts.append(Part(bp.tint(ROSE), 'bodice', W[ix]))
    for s in 'LR':   # 袖：肩でふくらみ、手首で締まる
        sg = 1 if s == 'L' else -1; hA, hF, hH = H['arm' + s], H['fore' + s], H['hand' + s]; pth = np.concatenate([[hA + (hA - H['clav' + s]) * .02 + (hA - hF) * .16], lerp(hA, hF, np.linspace(.12, .92, 8)[:, None]), lerp(hF, hH, np.linspace(.08, .97, 8)[:, None])]); q = np.linspace(0, 1, 30); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pth, axis=0), axis=1))]); L /= L[-1]; C = np.stack([np.interp(q, L, pth[:, i]) for i in range(3)], 1); C[1:-1] = (C[:-2] + C[1:-1] * 2 + C[2:]) / 4
        r0 = np.interp(q, [0, .06, .16, .30, .42, .46, .52, .75, .95, 1.0], [.26, .60, .74, .67, .41, .315, .335, .30, .255, .29]); T = norm(np.gradient(C, axis=0)); u0 = norm(np.cross(T, [0, 0, 1.0])); w0 = np.cross(u0, T); a = np.linspace(0, TAU, 49); fold = np.interp(q, [0, .05, .2, .38, .46, .5, .9, 1], [.10, .10, .055, .10, .12, .01, .01, .03]); ph = 3 * np.sin(q * 4)
        R = r0[None] * (1 + fold[None] * np.cos(a[:, None] * 12 + .7 * np.sin(a[:, None] * 3) + 0 * ph[None]) + .025 * np.sin(q * 60)[None] * np.interp(q, [.5, .6, .9, 1], [0, 1, 1, 0])[None]); PP = C[None] + (u0[None] * np.cos(a)[:, None, None] + w0[None] * np.sin(a)[:, None, None]) * R[..., None]; g = orient(grid(PP, np.stack(np.broadcast_arrays(a[:, None] / TAU * 2, q[None] * 2), -1)), np.broadcast_to(C[None], PP.shape)); t = q[None].repeat(49, 0).ravel(); cl = np.where((t < .46)[:, None], np.array(IVORY), np.array(IVORY)); g.tint(cl)
        w = np.zeros((len(g.pos), len(BONES))); e = np.interp(t, [.50, .60], [0, 1]); up = np.interp(t, [0, .12], [.35, 0]); w[:, B['clav' + s]] = up; w[:, B['arm' + s]] = (1 - up) * (1 - e); w[:, B['fore' + s]] = e; hw3 = np.interp(t, [.95, 1.0], [0, .35]); w *= (1 - hw3)[:, None]; w[:, B['hand' + s]] += hw3; parts.append(Part(g, 'silk', w))
        k1 = 2; cc = C[k1] + (u0[k1] * np.cos(a)[:, None] + w0[k1] * np.sin(a)[:, None]) * (np.interp(q[k1], [0, .06, .16], [.26, .60, .74]) * .99); g = tube(cc, .048, n=8, uv=(6, 1)); w = np.zeros((len(g.pos), len(BONES))); w[:, B['clav' + s]] = .30; w[:, B['arm' + s]] = .70; parts.append(Part(g, 'gold', w))  # 肩の合わせ目の金の縁
        for q0, rr in ((.465, .335), (.985, .285)):   # 袖口の金の帯
            i0 = int(q0 * 29); c0 = C[min(i0, 29)]; tt = T[min(i0, 29)]; b_ = np.array([(-.045, 0), (-.045, .025), (0, .04), (.045, .025), (.045, 0)]); PP = c0 + (u0[i0] * np.cos(a)[:, None, None] + w0[i0] * np.sin(a)[:, None, None]) * (rr + b_[None, :, 1:2]) + tt * b_[None, :, :1]; g = orient(grid(PP, np.stack(np.broadcast_arrays(a[:, None] / TAU * 2, b_[None, :, 0]), -1)), np.broadcast_to(c0, PP.shape)); k0 = 'arm' if q0 < .5 else 'hand'; parts.append(Part(g, 'gold', rigid(len(g.pos), k0 + s)))
    # えりの金の縁とレース
    def torso_r(y, a, off):
        """その高さ・向きの胴の表面までの距離（まわりの点から）"""
        bix = np.unique(F[tg]); p = P[bix]; m = np.abs(p[:, 0]) < 1.6; p = p[m]; return p
    # ---- スカート ----
    wy = -.92; hem = -7.55; tix = np.unique(F[tg]); tp = P[tix]; tp = tp[(np.abs(tp[:, 1] - wy) < .22) & (np.abs(tp[:, 0]) < 1.3)]; cz = (tp[:, 2].min() + tp[:, 2].max()) / 2; rx, rz = np.abs(tp[:, 0]).max() + .05, np.ptp(tp[:, 2]) / 2 + .05; print('waist', rx, rz, cz)
    def skirt(a0, a1, na, off, spread, seed, folds, mat, tint, hemy, vv=1.0, nt=26, open_=False):
        a = np.linspace(a0, a1, na + 1); t = np.linspace(0, 1, nt + 1); A0 = np.broadcast_to(a[:, None], (na + 1, nt + 1)); full = abs(a1 - a0 - TAU) < 1e-6
        if open_: m = (a0 + a1) / 2; A = m + (A0 - m) * (1 - .10 * t[None] ** .8)
        else: A = A0
        prof = np.interp(t, [0, .05, .14, .30, .55, .80, 1.0], [0, .10, .42, .95, 1.62, 2.20, 2.62]) * spread; f1 = np.sin(A * folds + 1.3 * np.sin(A * 3 + seed) + seed); f2 = np.sin(A * folds * 2.0 + 2 * np.sin(A * 2 + seed * 2)); fold = (.62 * f1 + .25 * f2) * np.interp(t, [0, .06, .3, 1], [.012, .028, .10, .30])[None]; fold = np.where(fold > 0, fold, fold * 1.25)
        ex = rx + off + prof[None] + fold; ez = rz + off + prof[None] * 1.02 + fold; y = lerp(wy + .02, hemy, t)[None] + .05 * f1 * t[None] ** 4; X = np.sin(A) * ex; Z = np.cos(A) * ez + cz - .10 * t[None]; PP = np.stack([X, np.broadcast_to(y, X.shape), Z], -1); L = np.broadcast_to(t[None], X.shape)
        g = orient(grid(PP, np.stack([A0 / TAU * 16 * vv, L], -1)), np.stack([0 * X, np.broadcast_to(y, X.shape) - 1.0, 0 * Z + cz], -1))
        if full: k = na * (nt + 1); g.nrm[k:] = g.nrm[:nt + 1] = norm(g.nrm[k:] + g.nrm[:nt + 1])
        g.tint(tint); w = np.zeros((len(g.pos), len(BONES))); w[:, B['root']] = 1; w0 = np.interp(L.ravel(), [0, .06], [.6, 0]); w[:, B['root']] -= w0; w[:, B['spine']] = w0; return Part(g, mat, w, lat=np.stack([(A.ravel() / TAU) % 1.0, L.ravel(), np.ones(X.size)], 1))
    parts.append(skirt(0, TAU, 132, .02, .94, .6, 13, 'petti', IVORY, hem)); parts.append(skirt(.30, TAU - .30, 150, .075, 1.06, 2.1, 11, 'gown', ROSE, hem + .42, open_=True)); inner = skirt(.30, TAU - .30, 150, .060, 1.055, 2.1, 11, 'silk', (.50, .09, .13), hem + .43, open_=True); inner.p.tri = inner.p.tri[:, ::-1].copy(); inner.p.nrm = -inner.p.nrm; parts.append(inner)
    # 腰の金の帯とリボン
    a = np.linspace(0, TAU, 65); b_ = np.array([(-.13, 0), (-.13, .05), (-.08, .075), (.08, .075), (.13, .05), (.13, 0)]); tq = P[tix]; tq = tq[(np.abs(tq[:, 1] - wy - .05) < .20) & (np.abs(tq[:, 0]) < 1.3)] - np.array([0, 0, cz]); rb = np.array([max(rx * .72, np.max(tq[:, 0] * np.sin(q) + tq[:, 2] * np.cos(q))) for q in a[:-1]]); rb = (np.roll(rb, 2) + np.roll(rb, 1) * 2 + rb * 3 + np.roll(rb, -1) * 2 + np.roll(rb, -2)) / 9; rb = np.append(rb, rb[0])[:, None] + .012  # 帯は胴の断面に沿わせる
    PP = np.stack([np.sin(a)[:, None] * (rb + b_[None, :, 1]), wy + .05 + b_[None, :, 0] - .10 * np.cos(a)[:, None], np.cos(a)[:, None] * (rb + b_[None, :, 1]) + cz], -1); g = orient(grid(PP, np.stack(np.broadcast_arrays(a[:, None] * 2, b_[None, :, 0] * 4), -1)), np.broadcast_to(np.array([0, wy, cz]), PP.shape)); w = np.zeros((len(g.pos), len(BONES))); w[:, B['root']] = w[:, B['spine']] = .5; parts.append(Part(g, 'gold', w))
    ribbon(parts, np.array([0, wy + .10, cz - rz - .16]), rx)
    # ---- 靴 ----
    foot = body[(sum(W[:, B['foot' + s]] for s in 'LR')[F[body]].mean(1) > .5)]; ix, t2 = sub(P, F, foot); q = P[ix]; N = tri_normals(q, t2); q = smooth_mesh(q + N * .10, t2, 14, .6); N = tri_normals(q, t2); q = q + N * .06; q[:, 1] = np.maximum(q[:, 1], -8.34); sp = Patch(q, tri_normals(q, t2), q[:, [0, 2]] / 2, t2); parts.append(Part(sp.tint((.62, .10, .15)), 'silk', W[ix]))
    # ---- 髪と冠 ----
    hair(parts, P, F, body, W, c); crown(parts, c, P, F, body, W)
    collar(parts, P, F, tg, W)
    import pickle
    s = .1; foot0 = min(p.p.pos[:, 1].min() for p in parts)
    for p in parts: p.p.pos = (p.p.pos - np.array([0, foot0, 0], np.float32)) * s
    for p in parts:
        if p.morph: p.morph = {m: d * s for m, d in p.morph.items()}
    J2 = {b: (H[b] - np.array([0, foot0, 0])) * s for b in BONES}; pickle.dump((parts, J2, PARENT, dict(eye=[((e - np.array([0, foot0, 0])) * s).tolist() for e in (eyeL, eyeR)], hem=(hem - foot0) * s, waist=(wy - foot0) * s, rx=rx * s, rz=rz * s, cz=cz * s)), open(f'{work}/princess.pkl', 'wb')); tot = sum(len(p.p.tri) for p in parts); print('princess', len(parts), 'parts', tot, 'tris', 'height', max(p.p.pos[:, 1].max() for p in parts)); from collections import Counter; c_ = Counter(); [c_.update({p.mat: len(p.p.tri)}) for p in parts]; print(c_)


def ribbon(parts, at, rx):
    """背中のちょう結び"""
    for sg in (-1, 1):
        t = np.linspace(0, 1, 15); lp = np.stack([sg * np.sin(t * np.pi) * .95 * (1 - .15 * t), .34 * np.sin(t * TAU) + .10 * np.sin(t * np.pi), -.10 - .16 * np.sin(t * np.pi)], 1); w = .10 + .24 * np.sin(np.clip(t, 0, 1) * np.pi) ** .8; up = np.array([0, 0, 1.0]); T = norm(np.gradient(lp, axis=0)); S = norm(np.cross(T, up)); k = np.linspace(-1, 1, 7); PP = lp[:, None] + np.array([0, 0, 1.0]) * (k[None, :, None] * w[:, None, None]) * .55 + S[:, None] * (k[None, :, None] * w[:, None, None]) * .55 + np.array([0, 0, -1.0]) * (.03 * np.cos(k * 7))[None, :, None]
        for f in (False, True): g = grid(PP + at, np.stack(np.broadcast_arrays(t[:, None], k[None]), -1), flip=f); parts.append(Part(g.tint(ROSE), 'silk', _rs(len(g.pos))))
        t = np.linspace(0, 1, 18); C = np.stack([sg * (.10 + .62 * t + .10 * np.sin(t * 5)), -.10 - 2.7 * t, -.12 - .95 * t ** .75 - .06 * np.sin(t * 9)], 1); wd = .13 + .15 * t; PP = C[:, None] + np.array([1.0, .12 * sg, 0]) * (k[None, :, None] * wd[:, None, None]) + np.array([0, 0, -1.0]) * (.04 * np.cos(k * 5) * (1 + 0 * k))[None, :, None]; L = np.broadcast_to(t[:, None], PP.shape[:2]); v_ = np.clip(L * .40, 0, 1).ravel(); u_ = np.full(v_.shape, .5 + sg * .03)
        for f in (False, True): g = grid(PP + at, np.stack(np.broadcast_arrays(t[:, None] * 2, k[None]), -1), flip=f); parts.append(Part(g.tint(ROSE), 'silk', _rs(len(g.pos)), lat=np.stack([u_, v_, np.ones(len(v_))], 1)))
    b = ball(.17, 14, 10).move(at + np.array([0, 0, -.10])); parts.append(Part(b.tint(ROSE), 'silk', _rs(len(b.pos))))


def _rs(n): w = np.zeros((n, len(BONES))); w[:, B['root']] = w[:, B['spine']] = .5; return w


def collar(parts, P, F, tg, W):
    """首まわりの金の縁と、小さなレースのひだ"""
    ix = np.unique(F[tg]); p = P[ix]; a = np.linspace(0, TAU, 73); m = (p[:, 1] > 1.55) & (p[:, 1] < 2.3) & (np.abs(p[:, 0]) < 1.0); pp = p[m]; ang = np.arctan2(pp[:, 0], pp[:, 2] - .02); ye = 1.86 + .10 * np.sin(a) ** 2 - .07 * np.cos(a); R = []
    for t, y in zip(a, ye): d = np.abs((ang - t + np.pi) % TAU - np.pi) / .30 + np.abs(pp[:, 1] - y) / .16; w = np.exp(-d ** 2); R.append((w * np.hypot(pp[:, 0], pp[:, 2] - .02)).sum() / w.sum())
    R = np.array(R); R = (np.roll(R[:-1], 1) + 2 * R[:-1] + np.roll(R[:-1], -1)) / 4; R = np.append(R, R[0]); C = np.stack([np.sin(a) * (R + .06), ye, np.cos(a) * (R + .06) + .02], 1); g = tube(C, .045, n=8, uv=(.3, 1)); w = np.zeros((len(g.pos), len(BONES))); w[:, B['chest']] = .75; w[:, B['neck']] = .25; parts.append(Part(g, 'gold', w))
    p0 = np.array([0, ye[0] - .02, R[0] + .10]); b = ball(.115, 18, 12); b.pos[:, 2] *= .4; w = np.zeros((len(b.pos), len(BONES))); w[:, B['chest']] = .75; w[:, B['neck']] = .25; parts.append(Part(b.move(p0), 'gold', w)); b = ball(.075, 16, 10); b.pos[:, 2] *= .7; w = np.zeros((len(b.pos), len(BONES))); w[:, B['chest']] = .75; w[:, B['neck']] = .25; parts.append(Part(b.move(p0 + np.array([0, 0, .035])).tint((.05, .16, .60)), 'gem', w))
    a = np.linspace(0, TAU, 145); R2 = np.interp(a, np.linspace(0, TAU, 73), R); y2 = np.interp(a, np.linspace(0, TAU, 73), ye); q = np.linspace(0, 1, 5); wav = .035 * np.sin(a * 30); PP = np.stack([np.sin(a)[:, None] * (R2[:, None] + .05 - .02 * q[None] + wav[:, None] * q[None]), y2[:, None] + .20 * q[None], np.cos(a)[:, None] * (R2[:, None] + .05 - .02 * q[None] + wav[:, None] * q[None]) + .02], -1)
    for f in (False, True): g = grid(PP, np.stack(np.broadcast_arrays(a[:, None], q[None]), -1), flip=f); w = np.zeros((len(g.pos), len(BONES))); w[:, B['chest']] = .5; w[:, B['neck']] = .5; parts.append(Part(g.tint(IVORY), 'silk', w))


# ---- 髪 -----------------------------------------------------------------------------------------
def hair(parts, P, F, body, W, c):
    hv = np.unique(F[body]); hp = P[hv]; m = (hp[:, 1] > 2.6); hp = hp[m]; O = np.array([0, c[1] + .62, c[2] - .10]); D = norm(hp - O); R = np.linalg.norm(hp - O, axis=1); tree = cKDTree(D)
    bk = np.unique(F[body]); bp = P[bk]; bt = cKDTree(bp[:, [0, 1]][bp[:, 2] < .1]); bz = bp[bp[:, 2] < .1][:, 2]
    def surf(phi, th, off):
        d = np.stack([np.sin(phi) * np.sin(th), np.cos(phi), np.sin(phi) * np.cos(th)], -1); dd, ii = tree.query(d, k=8); w = np.exp(-(dd / .10) ** 2) + 1e-9; r = (R[ii] * w).sum(-1) / w.sum(-1); return O + d * (r + off)[..., None]
    rg = np.random.default_rng(12)
    def clump(C, w, th, up, seed, lat, tone, n=7, flat=.35, ends=.12):
        """C: 道。w: 幅。up: 外向き。三日月形の断面"""
        T = norm(np.gradient(C, axis=0)); up = norm(up - T * np.einsum('ij,ij->i', up, T)[:, None]); S = np.cross(T, up); k = np.linspace(-1, 1, n); t = np.linspace(0, 1, len(C)); wd = w * np.minimum(1, .55 + t * 3) * (1 - (1 - ends) * smooth(.62, 1, t) ** 1.4); bump = (1 - k ** 2) ** .8
        PP = C[:, None] + S[:, None] * (k[None] * wd[:, None])[..., None] + up[:, None] * ((bump[None] * th - th * .3) * np.minimum(wd / w, 1)[:, None])[..., None]; UV = np.stack(np.broadcast_arrays((k[None] * .5 + .5) * w * 1.6 + seed * .37, t[:, None] * 2), -1); g = orient(grid(PP, UV), np.broadcast_to((C - up * .6)[:, None], PP.shape)); g.tint(HAIR * tone); g.col = g.col * (np.repeat(.80 + .24 * smooth(0, .5, t), n)[:, None]) * (np.tile(.90 + .10 * bump, len(C))[:, None]); g.col = g.col.astype(np.float32)
        ww = np.zeros((len(g.pos), len(BONES))); h_ = np.repeat(lat[:, 1], n); f = np.interp(h_, [0, .12, .34, .60, 1.0], [1, .92, .40, .06, 0]); ww[:, B['head']] = f; ww[:, B['chest']] = 1 - f; parts.append(Part(g, 'hair', ww, lat=np.concatenate([np.repeat(lat, n, 0), np.full((len(g.pos), 1), 2.0)], 1)))
    def lock(th0, sweep_, phi0, w, off, tone, seed, end=-.55, wave=1.0, thick=.10):
        """つむじから頭に沿って下り、うなじから先はまっすぐ垂れる"""
        ph = np.linspace(phi0, 1.86, 13); th = th0 + sweep_ * smooth(phi0, 1.7, ph); A = surf(ph, th, off + .02 * np.sin(ph * 5 + seed)); d = norm(np.array([np.sin(th[-1]), 0, np.cos(th[-1])])); p = A[-1].copy(); n = 15; y1 = end + rg.uniform(-.25, .25); C = list(A); o = p.copy()
        for i in range(1, n + 1):
            f = i / n; y = lerp(o[1], y1, f); s = o + d * (.12 * np.sin(f * np.pi * .9)) * 1.0; x = s[0] * (1 + .10 * f) + .10 * wave * np.sin(f * 8.5 + seed) * f ** .6; z = s[2] - .05 * f + .07 * wave * np.cos(f * 8.5 + seed * 1.3) * f ** .6
            if z < .3:   # 背中に沿わせる
                dd, ii = bt.query([x * .9, min(y, 1.9)], k=6); zb = bz[ii].min() - .13 - off * .8; z = min(z, zb)
            C.append(np.array([x, y, z]))
        C = np.array(C); C[11:16] = (C[10:15] + 2 * C[11:16] + C[12:17]) / 4; C[11:16] = (C[10:15] + 2 * C[11:16] + C[12:17]) / 4; up = np.concatenate([norm(A - O), np.repeat(d[None], n, 0)]); up[11:17] = norm(up[11:17] + .0); v_ = np.concatenate([np.zeros(12), np.linspace(.04, 1, n + 1)]); clump(C, w, thick, up, seed, np.stack([np.full(len(C), (th[-1] / TAU) % 1), v_], 1), tone)
    # 下の層
    for i, t in enumerate(np.linspace(np.radians(72), np.radians(288), 17)): sd = np.sign(np.sin(t)); f = np.exp(-((abs((t + np.pi) % TAU - np.pi) - np.radians(72)) / .5) ** 2); lock(t, .55 * f * sd, .20, .38, .07, .86, i, end=-.75, thick=.10)
    # 上の層
    for i in range(34): t = np.radians(66) + (i + .5 + rg.uniform(-.25, .25)) / 34 * np.radians(228); sd = np.sign(np.sin(t)); f = np.exp(-((abs((t + np.pi) % TAU - np.pi) - np.radians(66)) / .55) ** 2); lock(t, .62 * f * sd, .10 + .10 * rg.random(), rg.uniform(.16, .25), .14 + .05 * rg.random(), rg.uniform(.92, 1.18), 20 + i, end=rg.uniform(-.95, -.35), wave=1.3, thick=.10)
    # 前髪：まん中で分け、こめかみへ流す
    for sd in (-1, 1):
        for i in range(12):
            f = i / 11; t0 = sd * lerp(.02, .62, f); t = np.linspace(0, 1, 18); ph = lerp(lerp(.40, .30, f), lerp(1.50, 1.74, f), t ** .95); th = t0 + sd * lerp(1.18, .72, f) * smooth(.10, 1.0, t) ** lerp(1.55, 1.0, f); C = surf(ph, th, .085 + .055 * np.sin(t * np.pi) + .012 * (i % 3)); clump(C, .155 - .04 * f, .080, norm(C - O), 60 + i + 20 * (sd > 0), np.stack([np.full(18, .2 if sd > 0 else .8), np.zeros(18)], 1), rg.uniform(.92, 1.14), ends=.10)
        # 顔のわきの細い毛束
        for i in range(2):
            t = np.linspace(0, 1, 16); th = sd * (1.18 + .10 * i); A = surf(np.linspace(1.0, 1.75, 7), np.full(7, th), .12); p = A[-1]; C = list(A) + [p + np.array([sd * (.05 * np.sin(f * 7 + i) + .04 * f), -1.35 * f * (1 - .2 * i), .07 * np.cos(f * 6 + i) - .05 * f]) for f in np.linspace(.11, 1, 9)]; C = np.array(C); clump(C, .085, .06, np.repeat(norm(np.array([[sd, 0, .35]])), 16, 0), 90 + i, np.stack([np.full(16, .25 if sd > 0 else .75), np.concatenate([np.zeros(7), np.linspace(.05, .55, 9)])], 1), 1.1, ends=.08)
        # 三つ編み
        t = np.linspace(0, 1, 60); ph = lerp(1.00, 1.12, t) - .05 * np.sin(t * np.pi); th = sd * lerp(1.12, np.pi - .10, t); C = surf(ph, th, .235); up = norm(C - O); T = norm(np.gradient(C, axis=0)); S = np.cross(T, up)
        for j in range(3): a = t * TAU * 5.2 + j * TAU / 3; Q = C + S * (.095 * np.minimum(1, .2 + t * 6) * np.sin(a))[:, None] + up * (.050 * np.sin(2 * a))[:, None]; g = tube(Q, .066 * (.25 + .75 * np.minimum(1, t * 5)), n=7, uv=(.4, 1.6)); g.uv = g.uv[:, ::1]; g.tint(HAIR * 1.12); parts.append(Part(g, 'hair', rigid(len(g.pos), 'head'), lat=np.stack([np.full(len(g.pos), .5), np.zeros(len(g.pos)), np.full(len(g.pos), 2.0)], 1)))
    # 髪留め
    p = surf(np.array([1.12]), np.array([np.pi]), .32)[0]; b = ball(.17, 18, 12, 1.0); b.pos[:, 2] *= .45; parts.append(Part(b.move(p), 'gold', rigid(len(b.pos), 'head'))); g = ball(.085, 14, 10); g.pos[:, 2] *= .7; parts.append(Part(g.move(p + np.array([0, 0, -.07])).tint((.62, .03, .10)), 'gem', rigid(len(g.pos), 'head')))
    for i in range(5):
        a = i / 5 * TAU; s = ball(.075, 10, 6, 1.0); s.pos[:, 2] *= .4; parts.append(Part(s.move(p + np.array([np.sin(a) * .20, np.cos(a) * .20, .02])), 'gold', rigid(len(s.pos), 'head')))
    hair.surf, hair.O = surf, O


def crown(parts, c, P, F, body, W):
    """前の高い小さな金の冠"""
    surf, O = hair.surf, hair.O; a = np.linspace(-np.radians(118), np.radians(118), 81); ph = .72 - .16 * np.cos(a) * 0 + .0 * a; C = surf(np.full(81, .74), a, .24); rr = np.hypot(C[:, 0], C[:, 2] - c[2]); M_ = np.stack([np.ones(81), np.cos(a), np.cos(2 * a)], 1); rf = M_ @ np.linalg.lstsq(M_, rr, rcond=None)[0] + .015; C = np.stack([np.sin(a) * rf, C[:, 1].mean() + .05 + .06 * np.cos(a), np.cos(a) * rf + c[2]], 1); cx = C.mean(0) * np.array([0, 1, 1]); out = norm((C - np.array([0, 0, cx[2] - .2])) * np.array([1, 0, 1])); up = norm(np.array([0, 1.0, .10]) + out * .12)
    b_ = np.array([(-.05, -.02), (-.05, .02), (0, .035), (.05, .02), (.05, -.02), (-.05, -.02)]); PP = C[:, None] + up[:, None] * b_[None, :, :1] + out[:, None] * b_[None, :, 1:2]; g = orient(grid(PP, np.stack(np.broadcast_arrays(a[:, None] * 2, b_[None, :, 0]), -1)), np.broadcast_to(C[:, None], PP.shape)); ps = [hard(g, 35)]; gm = []
    for i, k in enumerate(np.linspace(-1, 1, 9)):
        j = int((k * .92 * .5 + .5) * 80); h = .22 + .34 * np.exp(-(k / .42) ** 2) + (.07 if i % 2 == 0 else -.05); p, o, u = C[j], out[j], up[j]; s = np.cross(u, o); t = np.linspace(0, 1, 9)
        for sg in (-1, 1): Q = p + s * (sg * .115 * np.sin(t * np.pi) * (1 - .25 * t))[:, None] + u * (h * t)[:, None]; ps.append(tube(Q, .018 * (1 - .4 * t), n=6, uv=(.1, 1)))
        ps.append(ball(.036 if i % 2 else .050, 12, 8).move(p + u * (h + .03)))
        gg = ball(.050 if i % 2 == 0 else .034, 12, 8, 1.3); gg.move(p + u * (h * .45) + o * .01); gm.append((gg, (.62, .02, .08) if i % 2 == 0 else (.05, .16, .60)))
        if i < 8: j2 = int(((k + .125) * .92 * .5 + .5) * 80); t2 = np.linspace(0, TAU * .8, 14); q = C[j2] + np.cross(up[j2], out[j2]) * (np.cos(t2) * .06 * (1 - t2 / 9))[:, None] + up[j2] * (.11 + np.sin(t2) * .06 * (1 - t2 / 9))[:, None]; ps.append(tube(q, .013, n=5, uv=(.1, 1)))
    g = join(ps); parts.append(Part(g, 'gold', rigid(len(g.pos), 'head')))
    for q, cl in gm: parts.append(Part(q.tint(cl), 'gem', rigid(len(q.pos), 'head')))


def paint_face(texdir, eye, my, c, q, hp):
    """顔の図版：血色、そばかすのない肌のむら、眉、髪の生えぎわ。u は正面ほど細かい"""
    from PIL import Image, ImageDraw, ImageFilter
    N = 1024; S = 2; u = (np.arange(N) + .5) / N; vv = 1 - (np.arange(N) + .5) / N; t = np.abs(u - .5) * 2; ang = np.sign(u - .5) * (1 - np.sqrt(np.maximum(1 - t, 0))) * np.pi; Y = vv[:, None] * 3.2 + 1.5; A = ang[None]
    fr = hp.nrm[:, 2] > .15; tr = cKDTree(np.stack([np.arctan2(q[:, 0], q[:, 2] - (c[2] - .05)), (q[:, 1] - 3) * .9], 1)[fr]); dd, ii = tr.query(np.stack(np.broadcast_arrays(np.clip(A, -1.3, 1.3), (Y - 3) * .9), -1).reshape(-1, 2), k=4); w = 1 / (dd + 1e-3); X = ((q[fr][:, 0][ii] * w).sum(1) / w.sum(1)).reshape(N, N)
    g = lambda x, y, sx, sy: np.exp(-((X - x) / sx) ** 2 - ((Y - y) / sy) ** 2)[..., None]
    skin = np.array([.80, .545, .415]); col = np.broadcast_to(skin, (N, N, 3)).copy(); r = np.random.default_rng(3); no = np.asarray(Image.fromarray((r.random((128, 128)) * 255).astype('u1')).resize((N, N), Image.BICUBIC)).astype(float)[..., None] / 255 - .5; fi = np.asarray(Image.fromarray((r.random((N, N)) * 255).astype('u1')).filter(ImageFilter.GaussianBlur(.8))).astype(float)[..., None] / 255 - .5; col *= 1 + .05 * no + .05 * fi
    red = np.array([.86, .36, .30]); ey = eye[1]
    for s in (-1, 1): col = col + (red - col) * .46 * g(s * .46, ey - .36, .24, .17); col = col * (1 - .20 * g(s * abs(eye[0]), ey + .10, .20, .07)); col = col + (np.array([.62, .30, .26]) - col) * .22 * g(s * abs(eye[0]), ey - .02, .24, .13)
    
    for s in (-1, 1): col = col * (1 - .22 * g(s * (abs(eye[0]) + .02), ey - .115, .17, .022))
    col = col + (red - col) * .26 * g(0, (ey + my) / 2 + .10, .14, .12) + (red - col) * .14 * g(0, my - .36, .22, .12)
    im = Image.new('L', (N * 2, N * 2), 0); d = ImageDraw.Draw(im); inv = lambda x, y: None
    # 眉：毛を一本ずつ
    def uv_of(x, y): z = np.interp(abs(x), [0, .2, .4, .6], [1.02, .99, .86, .62]) + (c[2] - .05) * 0; a = np.arctan2(x, z); t = abs(a) / np.pi; return (.5 + .5 * np.sign(a) * t * (2 - t)) * N * 2, (1 - (y - 1.5) / 3.2) * N * 2
    for s in (-1, 1):
        for i in range(260):
            f = r.random(); x = lerp(.115, .50, f); y = ey + .265 + .085 * np.sin(np.clip(f * 1.15, 0, 1) * np.pi * .78) - .02 * f + r.normal() * .020 * (1 - .65 * f); L = .06 * (1 - .35 * f); an = lerp(1.05, .05, min(1, f * 1.5)) - (.35 * (f > .7)); p0 = uv_of(s * x, y); p1 = uv_of(s * (x + np.cos(an) * L), y + np.sin(an) * L * .7); d.line([p0, p1], fill=int(r.uniform(90, 190)), width=3)
    br = np.asarray(im.resize((N, N), Image.LANCZOS).filter(ImageFilter.GaussianBlur(.7))).astype(float)[..., None] / 255; col = col + (np.array([.20, .095, .04]) - col) * np.clip(br * 1.25, 0, .92)
    # 生えぎわ：額の上と横・うしろ
    hl = smooth(.0, .22, Y - (ey + .98 - 1.15 * np.clip(np.abs(A) - .62, 0, .9) ** 1.2 * 1.6))[..., None]; back = smooth(1.62, 1.86, np.abs(A))[..., None] * smooth(2.4, 2.8, Y)[..., None]; h = np.clip(hl + back, 0, 1); col = col + (HAIR * .75 - col) * h
    Image.fromarray((np.clip(col, 0, 1) ** (1 / 2.2) * 255 + .5).astype('u1')).save(f'{texdir}/face_c.webp', quality=92)


if __name__ == '__main__': import princess; princess.build(sys.argv[1], sys.argv[2])

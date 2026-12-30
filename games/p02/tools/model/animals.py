"""小鳥・ふくろう・魚・くじら・魔法の本・大きなつぼみ。

小鳥は「飛ぶ姿」と「止まる姿」の 2 つの頂点位置を持ち、頂点シェーダが混ぜる。
info = (部位, 翼の左右×付け根からの割合, 長さ方向 0..1, 幅方向 -1..1)
部位: 0 からだ 1 羽 2 くちばし 3 目 4 足 5 雨おおい 6 尾
"""
import numpy as np
from lib import *


class Geo:
    def __init__(s, keys): s.k = keys; s.a = {k: [] for k in keys}; s.t = []; s.n = 0
    def add(s, T, **d):
        n = len(next(iter(d.values()))); T = np.asarray(T).reshape(-1, 3)
        for k in s.k: s.a[k].append(np.asarray(d[k], float).reshape(n, -1))
        s.t.append(T + s.n); s.n += n
    def out(s, B, name, sizes={}):
        r = {}
        for k in s.k: a = np.concatenate(s.a[k]); r[k] = [B.put(a, '<f4'), a.shape[1]]
        t = np.concatenate(s.t); print(name, s.n, 'verts', len(t), 'tris'); return dict(attr=r, idx=B.put(t, '<u2'), n=s.n)


def gtri(m, n):
    i, j = np.meshgrid(np.arange(m - 1), np.arange(n - 1), indexing='ij'); a = (i * n + j).ravel(); return np.concatenate([np.stack([a, a + n, a + n + 1], 1), np.stack([a, a + n + 1, a + 1], 1)])


def face(P, T, ref):
    """法線を計算し、ref から外向きにそろえる"""
    N = tri_normals(P, T); a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; w = np.cross(b - a, c - a); r = (a + b + c) / 3 - ref[T].mean(1); f = (w * r).sum(1).sum() < 0
    return (-N if f else N), (T[:, ::-1] if f else T)


# ---- 小鳥 -----------------------------------------------------------------------------------------
FLY = np.array([(-.066, .005, .006, .005), (-.050, .003, .016, .014), (-.028, -.001, .0275, .026), (-.004, -.003, .034, .033), (.018, -.001, .0335, .033), (.038, .004, .028, .029), (.052, .010, .0268, .0275), (.066, .0145, .0275, .0280), (.079, .0150, .0232, .0235), (.0885, .0130, .0140, .0142), (.093, .0115, .005, .005)])
PER = np.array([(-.052, .026, .006, .005), (-.044, .033, .016, .014), (-.028, .044, .0285, .026), (-.010, .058, .0355, .034), (.005, .074, .035, .034), (.0135, .090, .0285, .029), (.0165, .102, .0268, .0275), (.0215, .1125, .0275, .0278), (.0310, .1185, .0232, .0230), (.0405, .1190, .0140, .0142), (.0450, .1180, .005, .005)])


def side(R, y, z):
    """からだの横の表面の x。(y, z) は横から見た位置、R は (z, y, 横の太さ, 縦の太さ) の列"""
    g = R[np.linspace(0, len(R) - 1, 120).astype(int)] if len(R) >= 120 else np.stack([np.interp(np.linspace(0, len(R) - 1, 160), np.arange(len(R)), R[:, k]) for k in range(4)], 1); d = np.hypot(g[:, 1] - y, g[:, 0] - z); q = np.maximum(1 - (d / g[:, 3]) ** 2, 0); return float((g[:, 2] * np.sqrt(q)).max())


def rings(R, na, bend=0.0):
    c = np.stack([0 * R[:, 0], R[:, 1], R[:, 0]], 1); T = norm(np.gradient(c, axis=0)); a = np.linspace(0, TAU, na + 1)
    if bend: # 首の曲がりで輪どうしが交わって折れ目が出ないよう、頭の輪の向きをそろえる
        q = np.linspace(0, 1, len(R)); w = smooth(.38, .62, q)[:, None] * bend; T = norm(T * (1 - w) + norm(np.array([0, .62, .55]))[None] * w)
    B_ = np.cross(T, [1.0, 0, 0]); B_ = B_ * np.sign((B_ * np.array([0, 1.0, -.6])).sum(1))[:, None]
    P = c[:, None] + np.array([1.0, 0, 0]) * (np.cos(a)[None] * R[:, 2:3])[..., None] + B_[:, None] * (np.sin(a)[None] * R[:, 3:4])[..., None]; return P, c, a


def bird(B, name, na, nr, prim, sec, cov, legs):
    G = Geo(['pf', 'nf', 'pp', 'np', 'info']); q = np.linspace(0, 10, nr); from_ = __import__('scipy.interpolate', fromlist=['PchipInterpolator']).PchipInterpolator; f = np.arange(11); FR = from_(f, FLY)(q); PR = from_(f, PER)(q); T = gtri(nr, na + 1)
    P1, c1, a = rings(FR, na); P2, c2, _ = rings(PR, na, .72); N1, T1 = face(P1.reshape(-1, 3), T, np.repeat(c1, na + 1, 0)); N2, _ = face(P2.reshape(-1, 3), T1, np.repeat(c2, na + 1, 0))
    for N in (N1, N2): m = N.reshape(nr, na + 1, 3); m[:, 0] = m[:, -1] = norm(m[:, 0] + m[:, -1])
    G.add(T1, pf=P1.reshape(-1, 3), nf=N1, pp=P2.reshape(-1, 3), np=N2, info=np.stack([np.zeros(nr * (na + 1)), np.zeros(nr * (na + 1)), np.repeat(np.linspace(0, 1, nr), na + 1), np.tile(np.sin(a), nr)], 1))
    # くちばし
    for up in (1, -1):
        def beak(z0, y0, d):
            d = norm(np.array(d)); u = np.array([0, d[2], -d[1]]); k = 5; an = np.linspace(0, np.pi, k); base = np.array([0, y0, z0]); P = [base + np.array([np.cos(t) * .0070, 0, 0]) + u * up * np.sin(t) * (.0062 if up > 0 else .0045) for t in an]; P.append(base + d * (.0215 if up > 0 else .019) + u * (-.0015 if up > 0 else -.0005)); return np.array(P)
        P1 = beak(.0885, .0128, (0, -.12, 1)); P2 = beak(.0405, .1185, (0, -.18, 1)); t = np.array([[i, i + 1, 5] for i in range(4)]); r1 = np.repeat(P1.mean(0)[None] - np.array([0, .003 * up, 0]), 6, 0); r2 = np.repeat(P2.mean(0)[None] - np.array([0, .003 * up, 0]), 6, 0); N1, t1 = face(P1, t, r1); N2, _ = face(P2, t1, r2); G.add(t1, pf=P1, nf=N1, pp=P2, np=N2, info=[(2, 0, 0, up)] * 5 + [(2, 0, 1, up)])
    # 目
    e = ball(1.0, 12, 8) if legs else ball(1.0, 6, 4)
    for s in (-1, 1): E1, E2 = np.array([s * .0205, .0195, .0765]), np.array([s * .0210, .1210, .0320]); G.add(e.tri, pf=E1 + e.pos * np.array([.0032, .0050, .0050]), nf=e.nrm, pp=E2 + e.pos * np.array([.0032, .0050, .0050]), np=e.nrm, info=np.tile([3, 0, 0, 0], (len(e.pos), 1)))
    # 羽の一枚。両方の姿で (付け根, 向き, 長さ, 幅, 面の向き) を与える
    def feather(kind, A, Bp, su, n=3, tone=0.0):
        r = []
        ts = np.array([0, .30, .62, .86, 1.0])[:n + 2] if n == 3 else np.array([0, .55, 1.0]); wd = np.array([.55, .95, 1.0, .70, .0])[:n + 2] if n == 3 else np.array([.7, 1.0, .0])
        for b, d, L, w, nn in (A, Bp):
            d = norm(np.array(d, float)); nn = norm(np.array(nn, float)); nn = norm(nn - d * (nn @ d)); sd = np.cross(nn, d); P, N = [], []
            for t, ww in zip(ts, wd):
                c = np.array(b) + d * L * t - nn * L * .10 * t * t
                for s in ((-1, 1) if ww > 0 else (0,)): P.append(c + sd * s * w * ww - nn * abs(s) * w * .16); N.append(norm(nn + sd * s * .28 + d * .1 * t))
            r.append((np.array(P), np.array(N)))
        m = len(ts) - 1; t = []
        for i in range(m - 1): t += [(2 * i, 2 * i + 1, 2 * i + 3), (2 * i, 2 * i + 3, 2 * i + 2)]
        k = 2 * (m - 1); t.append((k, k + 1, k + 2)); inf = [(kind, su, tt, s) for tt, ww in zip(ts, wd) for s in ((-1, 1) if ww > 0 else (0,))]; G.add(t, pf=r[0][0], nf=r[0][1], pp=r[1][0], np=r[1][1], info=np.array(inf, float) + [tone, 0, 0, 0])
    X = lambda u: .020 + .150 * u; Z = lambda u: .026 + .030 * np.sin(np.minimum(u / .42, 1) * np.pi / 2) - .070 * np.maximum((u - .42) / .58, 0) ** 1.5; fd = np.array([0, -.66, -.75]); step = 2 if na < 10 else 3
    for s in (-1, 1):
        for i in range(prim):   # 初列
            q = i / max(prim - 1, 1); u = lerp(.95, .50, q); al = np.radians(lerp(34, 80, q ** .8)); L = lerp(.090, .094, q) * (1 + .10 * np.sin(q * np.pi)); w = .0165 * (9 / prim) ** .8; j = lerp(1, .42, q)
            feather(1, ((s * X(u), .012 + .0012 * q, Z(u) - .004), (s * np.cos(al), .02, -np.sin(al)), L, w, (0, 1, 0)), ((s * lerp(.0345, .0330, q), lerp(.066, .076, q), lerp(.000, -.004, q)), (s * -.13, fd[1] - .05 * q, fd[2]), L * lerp(.98, .74, q), w * .62, (s * .95, .30, -.25)), s * u, step)
        for i in range(sec):    # 次列
            q = i / max(sec - 1, 1); u = lerp(.46, .06, q); al = np.radians(lerp(82, 97, q)); L = lerp(.094, .080, q); w = .0165 * (8 / sec) ** .8
            feather(1, ((s * X(u), .0135, Z(u) - .008), (s * np.cos(al), .0, -np.sin(al)), L, w, (0, 1, 0)), ((s * lerp(.0330, .0205, q), lerp(.079, .0905, q), lerp(-.002, -.012, q)), (s * -.12, fd[1] + .04 * q, fd[2]), L * lerp(.92, .80, q), w * .72, (s * lerp(.92, .5, q), .5, -.45)), s * u, step)
        for i in range(cov):    # 雨おおい
            q = i / max(cov - 1, 1); u = lerp(.90, .07, q); al = np.radians(lerp(38, 92, min(1, q * 1.5))); L = lerp(.034, .050, min(1, q * 2)); w = .0145 * (10 / cov) ** .8
            feather(5, ((s * X(u), .0165, Z(u) - .003), (s * np.cos(al), .02, -np.sin(al)), L, w, (0, 1, 0)), ((s * lerp(.0350, .0260, q), lerp(.074, .0945, q), lerp(.010, -.001, q)), (s * -.10, fd[1], fd[2]), L * .95, w * .9, (s * .9, .5, -.2)), s * u, step)
        # 羽の下の一枚の面：どこから見ても翼が面に見える。止まる姿では体の中へたたむ
        mu, mv = (12, 5) if na >= 14 else (8, 4); uu = np.linspace(0, 1.0, mu); vv = np.linspace(0, 1, mv); Us, Vs = np.meshgrid(uu, vv, indexing='ij'); ch = np.where(Us < .5, lerp(.088, .094, Us / .5), .094 * np.sqrt(np.maximum(1 - ((Us - .5) / .56) ** 2, .02))); ang = np.radians(np.where(Us < .5, 94, lerp(88, 46, (Us - .5) / .5)))
        P1 = np.stack([s * (X(Us) + np.cos(ang) * ch * Vs), .0118 - .10 * ch * Vs ** 2, Z(Us) - np.sin(ang) * ch * Vs], -1).reshape(-1, 3); P2 = np.stack([s * (.006 + .010 * Vs), lerp(.074, .050, Us), lerp(.004, -.018, Us)], -1).reshape(-1, 3); T = gtri(mu, mv); G.add(T, pf=P1, nf=np.tile([0, 1.0, 0], (len(P1), 1)), pp=P2, np=np.tile([0, 1.0, 0], (len(P1), 1)), info=np.stack([np.full(len(P1), 1.0), np.maximum(Us, .001).ravel() * s, Vs.ravel(), (np.sin(Us * 60) * .6).ravel()], 1))
        # 前縁のふくらみ
        m = 10 if na >= 10 else 5; k = 5; us = np.linspace(-.02, 1.0, m); an = np.linspace(-.5 * np.pi, .62 * np.pi, k); P1 = np.zeros((m, k, 3)); P2 = P1.copy(); ref1 = P1.copy(); ref2 = P1.copy()
        for i, u in enumerate(us):
            r = .0075 * (1 - u) ** .5 + .0012; ch = lerp(.020, .008, u); c = np.array([s * X(u), .0125, Z(u) - ch]); P1[i] = [c + np.array([0, np.sin(t) * r, np.cos(t) * ch * (1 if t < np.pi / 2 else 1.0)]) for t in an]; ref1[i] = c
            # 止まる姿では、からだに沿ってたたんだ翼の表になる
            uu_ = max(u, 0.0); c2 = np.array([0, .0935, .0100]) + np.array([0, fd[1], fd[2]]) * .074 * uu_; wd2 = .0185 * (np.sin(min(1, uu_ / .30) * np.pi / 2) * .55 + .45) * (1 - .62 * max(0, (uu_ - .30) / .70) ** 1.5); vv2 = np.linspace(-1, 1, k)
            for h, vq in enumerate(vv2): Q = c2 + np.array([0, .75, -.66]) * wd2 * vq * -1; P2[i, h] = [s * max(side(PER, Q[1], Q[2]) + .0046 * (1 - vq * vq) - .0012 * abs(vq) ** 3, .0105 + .002 * (1 - vq * vq)), Q[1], Q[2]]
            ref2[i] = [s * -.02, c2[1], c2[2]]
        T = gtri(m, k); N1, T1 = face(P1.reshape(-1, 3), T, ref1.reshape(-1, 3)); N2, _ = face(P2.reshape(-1, 3), T1, ref2.reshape(-1, 3)); G.add(T1, pf=P1.reshape(-1, 3), nf=N1, pp=P2.reshape(-1, 3), np=N2, info=np.stack([np.full(m * k, 5.5), np.repeat(np.maximum(us, 0.001) * s, k), np.repeat(us, k), np.tile(np.sin(an), m)], 1))
    nt = 6 if na >= 10 else 3
    for i in range(nt): q = i / (nt - 1) * 2 - 1; feather(6, ((q * .004, .006 - abs(q) * .001, -.058), (np.sin(q * .42), .02, -np.cos(q * .42)), .066 - .006 * (1 - abs(q)), .0095 * (6 / nt) ** .7, (0, 1, 0)), ((q * .004, .0300, -.046), (np.sin(q * .12), -.52, -.85), .068, .0088 * (6 / nt) ** .5, (0, .85, -.52)), 0, step)
    if legs:
        for s in (-1, 1):
            hip, knee, ft = np.array([s * .013, .034, -.002]), np.array([s * .0145, .018, -.007]), np.array([s * .0150, .0022, .003]); ps = [tube(np.array([hip, knee, ft]), .0016, n=4)] + [tube(np.array([ft, ft + np.array([np.sin(a_) * .5, -.12, np.cos(a_)]) * .012]), .0013, n=4) for a_ in (-.6, 0, .6, np.pi)]
            g = join(ps); z = np.tile([s * .010, -.024, -.012], (len(g.pos), 1)); G.add(g.tri, pf=z, nf=g.nrm, pp=g.pos, np=g.nrm, info=np.tile([4, 0, 0, 0], (len(g.pos), 1)))
    return G.out(B, name)


# ---- 魚 -------------------------------------------------------------------------------------------
def fish(B):
    G = Geo(['pos', 'nrm', 'info']); z = np.array([-.5, -.44, -.30, -.12, .06, .22, .34, .43, .49, .515]); h = np.array([.045, .05, .10, .165, .195, .185, .15, .10, .05, .008]); w = h * np.array([.35, .4, .45, .48, .50, .54, .58, .62, .6, .6]); na = 10; a = np.linspace(0, TAU, na + 1); c = np.stack([0 * z, .012 * np.sin(z * 3), z], 1); P = c[:, None] + np.stack([np.cos(a)[None] * w[:, None], np.sin(a)[None] * h[:, None], np.zeros((len(z), na + 1))], -1); N, T = face(P.reshape(-1, 3), gtri(len(z), na + 1), np.repeat(c, na + 1, 0)); m = N.reshape(len(z), na + 1, 3); m[:, 0] = m[:, -1] = norm(m[:, 0] + m[:, -1]); G.add(T, pos=P.reshape(-1, 3), nrm=N, info=np.stack([np.zeros(P.size // 3), np.repeat((z + .5), na + 1), np.tile(np.sin(a), len(z))], 1))
    def fin(pts, nn, kind=1):   # 扇形のひれ。pts: 付け根 2 点 + 先端の並び
        b0, b1, tips = np.array(pts[0], float), np.array(pts[1], float), np.array(pts[2:], float); k = len(tips); bs = np.stack([lerp(b0, b1, i / (k - 1)) for i in range(k)]); mid = (bs + tips) / 2 + np.array(nn) * .012; P = np.concatenate([bs, mid, tips]); T = []
        for r in range(2):
            for i in range(k - 1): q = r * k + i; T += [(q, q + 1, q + k + 1), (q, q + k + 1, q + k)]
        G.add(T, pos=P, nrm=np.tile(np.array(nn, float), (len(P), 1)), info=np.stack([np.full(len(P), kind), np.repeat([0, .5, 1], k), np.tile(np.linspace(0, 1, k), 3)], 1))
    fin([(0, .04, -.47), (0, -.04, -.47), (0, .235, -.76), (0, .14, -.69), (0, .02, -.63), (0, -.12, -.69), (0, -.215, -.75)], (1, 0, 0)); fin([(0, .16, .22), (0, .09, -.28), (0, .31, .02), (0, .30, -.08), (0, .255, -.18), (0, .20, -.27), (0, .15, -.36)], (1, 0, 0)); fin([(0, -.14, .02), (0, -.08, -.28), (0, -.25, -.12), (0, -.235, -.2), (0, -.18, -.3), (0, -.12, -.36)], (1, 0, 0))
    for s in (-1, 1): fin([(s * .09, -.02, .22), (s * .085, -.07, .20), (s * .20, .02, .08), (s * .22, -.04, .04), (s * .205, -.10, .05), (s * .16, -.13, .09)], (s * .5, .7, .3), 2); e = ball(.028, 8, 6); G.add(e.tri, pos=e.pos + np.array([s * .083, .035, .375]), nrm=e.nrm, info=np.tile([3, 0, 0], (len(e.pos), 1)))
    return G.out(B, 'fish')


# ---- くじら：ざとうくじらに近い体つき。長さ 7 m -------------------------------------------------------
def whale(B):
    G = Geo(['pos', 'nrm', 'info']); t = np.linspace(0, 1, 34); t[-3:] = [.955, .985, 1.0]; z = lerp(3.4, -3.16, t); w = np.interp(t, [0, .015, .05, .12, .22, .34, .46, .60, .74, .86, .955, .985, 1], [.03, .26, .52, .78, .98, 1.02, .96, .74, .47, .26, .15, .09, .004]); top = np.interp(t, [0, .02, .07, .15, .25, .38, .50, .62, .76, .88, .955, .985, 1], [.02, .13, .24, .42, .66, .78, .74, .60, .40, .25, .16, .08, .003]); bot = np.interp(t, [0, .02, .06, .13, .22, .34, .46, .58, .72, .86, .955, .985, 1], [-.02, -.30, -.52, -.78, -.94, -.92, -.74, -.54, -.37, -.23, -.14, -.07, -.003]); na = 28; a = np.linspace(0, TAU, na + 1); ca, sa = np.cos(a), np.sin(a); sg = lambda x, p: np.sign(x) * np.abs(x) ** p
    P = np.zeros((34, na + 1, 3)); P[..., 0] = w[:, None] * sg(ca, .92)[None]; yc = np.where(sa[None] > 0, top[:, None] * np.abs(sa)[None] ** .95, bot[:, None] * np.abs(sa)[None] ** .92); P[..., 1] = yc + .10 * np.sin(t * np.pi)[:, None]; P[..., 2] = z[:, None]; gr = np.clip(-sa - .15, 0, 1)[None] * smooth(.02, .08, t)[:, None] * (1 - smooth(.42, .55, t))[:, None]; P[..., 1] += .018 * np.sin(a * 44)[None] * gr * 0
    c = np.stack([0 * z, .1 * np.sin(t * np.pi), z], 1); N, T = face(P.reshape(-1, 3), gtri(34, na + 1), np.repeat(c, na + 1, 0)); m = N.reshape(34, na + 1, 3); m[:, 0] = m[:, -1] = norm(m[:, 0] + m[:, -1]); G.add(T, pos=P.reshape(-1, 3), nrm=N, info=np.stack([np.zeros(P.size // 3), np.repeat(t, na + 1), np.tile(sa, 34)], 1))
    def blade(root, tip, chord0, chord1, th, sweep_, nrm_, kind, bumps=0.0, ns=12):
        q = np.linspace(0, 1, ns); an = np.linspace(0, TAU, 13); R, T_ = np.array(root, float), np.array(tip, float); d = norm(T_ - R); nn = norm(np.array(nrm_, float)); ch = norm(np.cross(nn, d)); ch = ch * np.sign(ch[2] + 1e-9); cw = np.interp(q, [0, .25, .7, .93, 1], [chord0, chord0 * 1.04, lerp(chord0, chord1, .6), chord1, .02]); C = R + (T_ - R) * q[:, None] - ch * (sweep_ * q ** 1.7)[:, None]; PP = np.zeros((ns, 13, 3))
        for i in range(ns): le = cw[i] * .5 * (1 + bumps * np.sin(q[i] * 34) * q[i]); PP[i] = C[i] + ch * (np.cos(an) * np.where(np.cos(an) > 0, le, cw[i] * .5))[:, None] + nn * (np.sin(an) * th * (1 - .8 * q[i]) * (.55 + .45 * np.cos(an)))[:, None]
        N, T = face(PP.reshape(-1, 3), gtri(ns, 13), np.repeat(C, 13, 0)); G.add(T, pos=PP.reshape(-1, 3), nrm=N, info=np.stack([np.full(ns * 13, kind), np.repeat(q, 13), np.tile(np.sin(an), ns)], 1))
    for s in (-1, 1): blade((s * .80, -.34, 1.55), (s * 2.55, -.95, .55), .62, .26, .085, .15, (s * .32, 1, .0), 1, .10); blade((-s * .05, .015, -2.90), (s * 1.42, .12, -3.16), .74, .18, .080, .46, (0, 1, 0), 2, 0, 12); e = ball(.078, 16, 12); G.add(e.tri, pos=e.pos * np.array([1, 1, 1.25]) + np.array([s * .778, -.120, 2.43]), nrm=e.nrm, info=np.tile([3, 0, 0], (len(e.pos), 1)))
    blade((0, .66, -.72), (0, .98, -1.12), .52, .10, .05, .10, (1, 0, 0), 1, 0, 7); return G.out(B, 'whale')


# ---- ふくろう：高さ 42 cm。首は別の部品 ------------------------------------------------------------------
def owl(B):
    out = {}; na = 30
    def lat(G, R, kind, ref_off=0):
        P, c, a = rings2(R, na); N, T = face(P.reshape(-1, 3), gtri(len(R), na + 1), np.repeat(c, na + 1, 0)); m = N.reshape(len(R), na + 1, 3); m[:, 0] = m[:, -1] = norm(m[:, 0] + m[:, -1]); q = np.linspace(0, 1, len(R)); G.add(T, pos=P.reshape(-1, 3), nrm=N, info=np.stack([np.full(P.size // 3, kind), np.repeat(q, na + 1), np.tile(np.sin(a), len(R))], 1)); return P
    def rings2(R, na):
        a = np.linspace(0, TAU, na + 1); c = np.stack([0 * R[:, 0], R[:, 0], R[:, 1]], 1); P = np.stack([np.cos(a)[None] * R[:, 2:3], np.repeat(R[:, :1], na + 1, 1), np.sin(a)[None] * R[:, 3:4] + R[:, 1:2]], -1); return P, c, a
    up = lambda R, n: np.stack([np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(R)), np.array(R)[:, i]) for i in range(4)], 1)
    G = Geo(['pos', 'nrm', 'info']); lat(G, up([(.030, -.020, .02, .02), (.045, -.012, .065, .058), (.085, -.004, .092, .086), (.140, .002, .104, .098), (.195, .002, .103, .095), (.240, -.001, .096, .088), (.280, -.003, .086, .079)], 18), 0)
    for s in (-1, 1):   # たたんだ翼
        q = np.linspace(0, 1, 16); v_ = np.linspace(-1, 1, 9); P = np.zeros((16, 9, 3)); ref = P.copy()
        for i, t in enumerate(q):
            y = lerp(.262, .035, t); hw = np.interp(t, [0, .12, .45, .85, 1], [.035, .088, .090, .046, .008]); ang = np.pi * .5 * (1 + 0) ; ph = lerp(-.02, -.52, t); rx = np.interp(y, [.03, .085, .14, .195, .24, .275], [.055, .092, .104, .103, .096, .086]) - .006; rz = rx * .94
            for j, vv in enumerate(v_): th = ph + vv * hw / rx; P[i, j] = [s * np.cos(th) * (rx + .024 * (1 - vv ** 4)), y - .012 * abs(vv) * 0, np.sin(th) * (rz + .024 * (1 - vv ** 4))]; ref[i, j] = [0, y, 0]
        N, T = face(P.reshape(-1, 3), gtri(16, 9), ref.reshape(-1, 3)); G.add(T, pos=P.reshape(-1, 3), nrm=N, info=np.stack([np.full(144, 1), np.repeat(q, 9), np.tile(v_, 16)], 1))
        for k in range(3): c = np.array([s * .034 + (k - 1) * .013, .012, .038]); g = ball(.0105, 8, 6); g.pos[:, 2] *= 2.0; G.add(g.tri, pos=g.pos + c, nrm=g.nrm, info=np.tile([4, 0, 0], (len(g.pos), 1)))
        g = ball(.030, 12, 8); g.pos[:, 1] *= 1.25; G.add(g.tri, pos=g.pos + np.array([s * .036, .042, .012]), nrm=g.nrm, info=np.tile([0, .1, .8], (len(g.pos), 1)))
    q = np.linspace(0, 1, 8); v_ = np.linspace(-1, 1, 7); P = np.stack([np.stack([v_ * lerp(.045, .040, t), np.full(7, lerp(.075, -.060, t)), np.full(7, lerp(-.075, -.105, t)) - .008 * (1 - v_ ** 2)], 1) for t in q]); N, T = face(P.reshape(-1, 3), gtri(8, 7), P.reshape(-1, 3) + np.array([0, 0, .1])); G.add(np.concatenate([T, T[:, ::-1]]), pos=P.reshape(-1, 3), nrm=N, info=np.stack([np.full(56, 1), np.repeat(q, 7), np.tile(v_, 8)], 1)); out['owlBody'] = G.out(B, 'owlBody')
    G = Geo(['pos', 'nrm', 'info']); lat(G, up([(-.030, -.002, .080, .073), (.000, .000, .087, .080), (.035, .003, .090, .083), (.070, .002, .086, .078), (.100, -.004, .066, .060), (.116, -.008, .036, .034), (.121, -.010, .004, .004)], 18), 0)
    for s in (-1, 1):
        r = np.linspace(0, 1, 9); a = np.linspace(0, TAU, 25); c = np.array([s * .036, .046, .060]); P = np.zeros((9, 25, 3))
        for i, q in enumerate(r): R = .046 * q; x = c[0] + np.cos(a) * R * 1.0; y = c[1] + np.sin(a) * R * 1.12; z = np.sqrt(np.maximum(1 - (x / .094) ** 2 - ((y - .035) / .098) ** 2, .02)) * .086 + .006 - .012 * np.exp(-(q / .42) ** 2) + .003 * np.exp(-((q - .95) / .07) ** 2); P[i] = np.stack([x, y, z], 1)
        N, T = face(P.reshape(-1, 3), gtri(9, 25), P.reshape(-1, 3) - np.array([0, 0, .1])); G.add(T, pos=P.reshape(-1, 3), nrm=N, info=np.stack([np.full(225, 2), np.repeat(r, 25), np.tile(np.sin(a), 9)], 1))
        e = ball(.0205, 20, 14); G.add(e.tri, pos=e.pos + np.array([s * .035, .047, .0735]), nrm=e.nrm, info=np.stack([np.full(len(e.pos), 3), e.pos[:, 0] / .0205, e.pos[:, 1] / .0205], 1))
        t = np.linspace(0, 1, 8); k = np.linspace(-1, 1, 5); C = np.stack([s * lerp(.034, .070, t), lerp(.098, .150, t ** .9), lerp(.036, .016, t)], 1); P = C[:, None] + np.array([1, -s * .35, .25]) * (k[None, :, None] * (.017 * (1 - t) ** .8)[:, None, None]) + np.array([0, .1, 1]) * (.006 * (1 - k ** 2)[None, :, None] * (1 - t)[:, None, None]); N, T = face(P.reshape(-1, 3), gtri(8, 5), P.reshape(-1, 3) - np.array([0, 0, .1])); G.add(np.concatenate([T, T[:, ::-1]]), pos=P.reshape(-1, 3), nrm=N, info=np.stack([np.full(40, 1), np.repeat(t, 5), np.tile(k, 8)], 1))
    t = np.linspace(0, 1, 7); C = np.stack([0 * t, .044 - .030 * t, .080 + .020 * np.sin(t * 2.4)], 1); g = tube(C, .0085 * (1 - .75 * t), n=8); G.add(g.tri, pos=g.pos, nrm=g.nrm, info=np.tile([4, 1, 0], (len(g.pos), 1))); out['owlHead'] = G.out(B, 'owlHead'); return out


# ---- 魔法の本：形は頂点シェーダが (side, u, v, layer) から組み立てる ------------------------------------------
def book(B, name, nu, nv):
    G = Geo(['bk', 'e'])   # bk = side, u, v, layer   e = 面の種類(0 表紙外 1 表紙内 2 頁の面 3 頁の小口 4 背), 縁の法線
    u = np.linspace(0, 1, nu); v_ = np.linspace(-1, 1, nv); U_, V_ = np.meshgrid(u, v_, indexing='ij'); T = gtri(nu, nv); n = nu * nv
    for s in (-1, 1):
        for ly, k in ((0, 0), (.12, 1), (1, 2)): T2 = T if (s > 0) == (k != 0) else T[:, ::-1]; G.add(T2, bk=np.stack([np.full(n, s), U_.ravel(), V_.ravel(), np.full(n, ly)], 1), e=np.tile([k, 0, 0], (n, 1)))
        for vv in (-1, 1):   # 天地の小口と表紙の厚み
            for l0, l1, k in ((.12, 1, 3), (0, .12, 0)): m = nu; P = np.concatenate([np.stack([np.full(m, s), u, np.full(m, vv), np.full(m, l)], 1) for l in (l0, l1)]); T3 = np.array([q for i in range(m - 1) for q in ((i, i + 1, i + 1 + m), (i, i + 1 + m, i + m))]); G.add(np.concatenate([T3, T3[:, ::-1]]), bk=P, e=np.tile([k, vv, 0], (2 * m, 1)))
        for l0, l1, k in ((.12, 1, 3), (0, .12, 0)): m = nv; P = np.concatenate([np.stack([np.full(m, s), np.ones(m), v_, np.full(m, l)], 1) for l in (l0, l1)]); T3 = np.array([q for i in range(m - 1) for q in ((i, i + 1, i + 1 + m), (i, i + 1 + m, i + m))]); G.add(np.concatenate([T3, T3[:, ::-1]]), bk=P, e=np.tile([k, 0, 1], (2 * m, 1)))
    k = 7; x = np.linspace(-1, 1, k); P = np.stack([np.repeat(x, 2), np.zeros(2 * k), np.tile([-1.0, 1.0], k), np.full(2 * k, -1.0)], 1); T3 = np.array([q for i in range(k - 1) for q in ((2 * i, 2 * i + 1, 2 * i + 3), (2 * i, 2 * i + 3, 2 * i + 2))]); G.add(np.concatenate([T3, T3[:, ::-1]]), bk=P, e=np.tile([4, 0, 0], (2 * k, 1))); return G.out(B, name)


def build(B):
    return dict(geo=dict(bird0=bird(B, 'bird0', 16, 21, 9, 8, 10, True), bird1=bird(B, 'bird1', 9, 9, 5, 4, 0, False), fish=fish(B), whale=whale(B), book0=book(B, 'book0', 9, 4), book1=book(B, 'book1', 5, 2), **owl(B)))


if __name__ == '__main__':
    from cast import Blob; build(Blob())

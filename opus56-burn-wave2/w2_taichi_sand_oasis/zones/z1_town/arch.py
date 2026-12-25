"""土の建物の道具: 閉じた輪郭を展開した帯（弧長 s × 高さ z）に開口を本当に開け、角を丸めて壁に戻す。窓・扉・傷み・吹きだまりを壁の座標で取り付ける"""
import numpy as np, math
import core.kit as K
from core.kit import Mesh, join
# ---- 網の細分と溶接 ----
def subdiv(V, F, big, it=14):
    V = np.asarray(V, float); F = np.asarray(F, np.int64)
    for _ in range(it):
        E = F[:, [[0, 1], [1, 2], [2, 0]]]; a, b = V[E[..., 0]], V[E[..., 1]]; m = big((a + b) / 2, b - a)
        if not m.any(): break
        k = np.sort(E, -1); k = k[..., 0] * len(V) + k[..., 1]; u, i0, inv = np.unique(k.ravel(), return_index=True, return_inverse=True); inv = inv.reshape(-1, 3); mk = np.zeros(len(u), bool); mk[inv[m]] = True; m = mk[inv]; ix = np.full(len(u), -1); ix[mk] = len(V) + np.arange(mk.sum()); EE = E.reshape(-1, 2)[i0[mk]]; V = np.concatenate([V, (V[EE[:, 0]] + V[EE[:, 1]]) / 2]); M = ix[inv]; c = m.sum(1); out = [F[c == 0]]
        q = c == 3; f, g = F[q], M[q]; out += [np.c_[f[:, 0], g[:, 0], g[:, 2]], np.c_[f[:, 1], g[:, 1], g[:, 0]], np.c_[f[:, 2], g[:, 2], g[:, 1]], g]
        for r in range(3):
            p = [r, (r + 1) % 3, (r + 2) % 3]; q = (c == 1) & m[:, r]; f, g = F[q][:, p], M[q][:, p]; out += [np.c_[f[:, 0], g[:, 0], f[:, 2]], np.c_[g[:, 0], f[:, 1], f[:, 2]]]
            q = (c == 2) & ~m[:, (r + 2) % 3]; f, g = F[q][:, p], M[q][:, p]; out += [np.c_[g[:, 0], f[:, 1], g[:, 1]], np.c_[f[:, 0], g[:, 0], g[:, 1]], np.c_[f[:, 0], g[:, 1], f[:, 2]]]
        F = np.concatenate(out)
    return V, F
def weld(m, e=1e-3):
    q = np.round(m.P / e).astype(np.int64); _, i, inv = np.unique(q, axis=0, return_index=True, return_inverse=True); F = inv.ravel()[m.F]; ok = (F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 2] != F[:, 0]); return Mesh(m.P[i], F[ok], m.M[ok], m.names, m.T[i])
# ---- 閉じた輪郭（反時計回り、外向き法線つき）----
class Path:
    """segs: [(s0,s1,曲がりか)]、side: 面の名前→(s0,s1)"""
    def __init__(s, S, C, N, segs, side): s.S, s.Ct, s.Nt, s.segs, s.side, s.L = np.asarray(S, float), np.asarray(C, float), np.asarray(N, float), segs, side, float(S[-1])
    def C(s, t): t = np.clip(t, 0, s.L); return np.stack([np.interp(t, s.S, s.Ct[:, k]) for k in (0, 1)], -1)
    def N(s, t): t = np.clip(t, 0, s.L); n = np.stack([np.interp(t, s.S, s.Nt[:, k]) for k in (0, 1)], -1); return n / (np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9)
    def at(s, side, u=0.): a, b = s.side[side]; return (a + b) / 2 + u
    def width(s, side): a, b = s.side[side]; return b - a
def rrect(w, d, r=.28, nc=5):
    """front=-y（+x へ進む）、right=+x、back=+y、left=-x"""
    S, C, N, segs, side = [0.], [], [], [], {}; t = 0.; c0 = [(-w / 2 + r, -d / 2), (w / 2, -d / 2 + r), (w / 2 - r, d / 2), (-w / 2, d / 2 - r)]; Ls = [w - 2 * r, d - 2 * r, w - 2 * r, d - 2 * r]; D = [(1, 0), (0, 1), (-1, 0), (0, -1)]
    C.append(c0[0]); N.append((0, -1))
    for k, nm in enumerate(('front', 'right', 'back', 'left')):
        e = (c0[k][0] + D[k][0] * Ls[k], c0[k][1] + D[k][1] * Ls[k]); n = (D[k][1], -D[k][0]); S.append(t + Ls[k]); C.append(e); N.append(n); segs.append((t, t + Ls[k], False)); side[nm] = (t, t + Ls[k]); t += Ls[k]; cc = np.array(e) - np.array(n) * r; a0 = math.atan2(n[1], n[0]); t1 = t + r * np.pi / 2
        for j in range(1, nc + 1): a = a0 + np.pi / 2 * j / nc; S.append(t + (t1 - t) * j / nc); C.append(tuple(cc + r * np.array([math.cos(a), math.sin(a)]))); N.append((math.cos(a), math.sin(a)))
        segs.append((t, t1, True)); t = t1
    return Path(S, C, N, segs, side)
def circle(R, m=8, off=0.):
    """m 枚の曲がった面に分ける。面 k の中心は方位 off+360k/m 度（x軸から反時計）"""
    a = np.linspace(0, 2 * np.pi, 121) + math.radians(off) - np.pi / m; u = np.stack([np.cos(a), np.sin(a)], -1); S = np.linspace(0, 2 * np.pi * R, 121); q = 2 * np.pi * R / m; return Path(S, u * R, u, [(k * q, (k + 1) * q, True) for k in range(m)], {k: (k * q, (k + 1) * q) for k in range(m)})
def ngon(R, n=8, off=0.):
    """正多角形（R=内接円の半径）。面 k の中心は方位 off+360k/n 度"""
    S, C, N, segs, side = [], [], [], [], {}; t = 0; h = R * math.tan(math.pi / n)
    for k in range(n): a = math.radians(off + 360 * k / n); nn = np.array([math.cos(a), math.sin(a)]); tt = np.array([-nn[1], nn[0]]); S += [t + 1e-6 * (k > 0), t + 2 * h]; C += [nn * R - tt * h, nn * R + tt * h]; N += [nn, nn]; segs.append((t, t + 2 * h, False)); side[k] = (t, t + 2 * h); t += 2 * h
    return Path(S, C, N, segs, side)
# ---- 壁の殻 ----
def shell(p, z0, z1, t=.30, ops=(), mat='adobe', batter=0., ls=.62, lz=.75, top=None, notch=(), inner=None, coping=.0, cmat=None, dirt=.22):
    """p の輪郭に沿う厚さ t の壁。ops: dict(s, z, w, h, kind)。top(s)->上端の足し高（z1 より .55 下から滑らかに効く）。notch: [(s0,s1,深さ)] 上端の切り欠き"""
    zr = z1 - .6; big_n = lambda s: np.zeros_like(s) if top is None else top(s)
    def mp(s, z, dep, flip):
        q = np.clip((z - zr) / (z1 - zr), 0, 1); zz = z + big_n(s) * q; n = p.N(s); c = p.C(s) - n * (dep + batter * np.clip(z - max(z0, 0), 0, None))[:, None]; return np.c_[c, zz]
    out = []; copl = []; T = []
    for a, b, curved in p.segs:
        H = [K.arch_outline(o['w'], o['h'], o.get('kind', 'arch'), o.get('n', 9)) + [o['s'], o['z']] for o in ops if a <= o['s'] < b]; nt = [q for q in notch if a <= (q[0] + q[1]) / 2 < b]; rect = [[a, z0], [b, z0], [b, z1]]
        for q in sorted(nt, key=lambda q: -q[0]): rect += [[q[1], z1], [q[1], z1 - q[2]], [q[0], z1 - q[2]], [q[0], z1]]
        rect += [[a, z1]]; corner = curved and (b - a) < 1.0 and not H; l = ls if not curved else min(ls, (b - a) / 4 if not corner else 9)
        if corner:
            nz = 1; 
            while (z1 - z0) / nz > lz: nz *= 2
            c = p.S[(p.S >= a - 1e-9) & (p.S <= b + 1e-9)]; nc = len(c); zz = np.linspace(z0, z1, nz + 1); V = np.stack(np.meshgrid(c, zz, indexing='ij'), -1).reshape(-1, 2); I = np.arange(nc * (nz + 1)).reshape(nc, nz + 1); Q = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4); F = np.concatenate([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]])
        else:
            m2 = K.poly(np.array(rect), H); V, F = subdiv(m2.P[:, :2], m2.F, lambda c, d: (d[..., 0] / l) ** 2 + (d[..., 1] / lz) ** 2 > 1.)
        A = mp(V[:, 0], V[:, 1], 0., 0); tv = -dirt * np.exp(-np.clip(V[:, 1] - max(z0, 0), 0, None) / .45) + .05 * np.clip(V[:, 1] / 6, 0, 1); out.append(Mesh(A, F, names=[mat], T=tv)); 
        if corner: V2, F2 = V, F
        else: V2, F2 = subdiv(m2.P[:, :2], m2.F, lambda c, d: (d[..., 0] / (l * (1 if curved else 2.2))) ** 2 + (d[..., 1] / (lz * 2.2)) ** 2 > 1.)
        B = mp(V2[:, 0], V2[:, 1], t, 0); out.append(Mesh(B, F2[:, ::-1], names=[inner or mat], T=np.full(len(B), -.1)))
        for h in H:
            n = len(h); P = np.concatenate([mp(h[:, 0], h[:, 1], 0., 0), mp(h[:, 0], h[:, 1], t, 0)]); i = np.arange(n); j = (i + 1) % n; q = np.stack([i, i + n, j + n, j], -1); ar = K._area(h); out.append(K.quads(P, q[:, ::-1] if ar > 0 else q, names=[mat], T=np.full(2 * n, -.06)))
        R = np.array(rect[2:]); 
        for u, v in zip(R[:-1], R[1:]):
            k = max(2, int(abs(u[0] - v[0]) / .5) + 1, 5 if corner else 0); e = u + (v - u) * np.linspace(0, 1, k)[:, None]; P = np.concatenate([mp(e[:, 0], e[:, 1], 0., 0), mp(e[:, 0], e[:, 1], t, 0)]); i = np.arange(k - 1); out.append(K.quads(P, np.stack([i + k, i + 1 + k, i + 1, i], -1), names=[mat])); copl.append(e)
    m = weld(join(out))
    if coping:
        e = np.concatenate(copl); o = np.argsort(e[:, 0], kind='stable'); E = []
        for a, b, cv in p.segs:  # 面ごとの上端を s の順に
            q = [x[::-1] for x in copl if a - 1e-6 <= x[:, 0].min() and x[:, 0].max() <= b + 1e-6]; q.sort(key=lambda x: (round(x[:, 0].min(), 4), round(x[:, 0].max(), 4))); 
            for x in q: E.append(x if len(x) else x)
        e = np.concatenate(E); keep = np.r_[True, (np.abs(np.diff(e, axis=0)).sum(1) > .012)]; e = e[keep]; e = e[:-1] if np.abs(p.C(e[-1:, 0]) - p.C(e[:1, 0])).sum() < .01 else e; c = mp(e[:, 0], e[:, 1], t / 2, 0); n = np.c_[p.N(e[:, 0]), np.zeros(len(e))]; a = np.linspace(0, 2 * np.pi, 9)[:-1]; hw = t / 2 + coping; r = 1 + .10 * np.sin(e[:, 0] * 3.1) * np.sin(e[:, 0] * 1.7 + 1); G = c[:, None] + n[:, None] * (np.cos(a) * hw)[None, :, None] + np.array([0, 0, 1.]) * ((np.sin(a) * .5 + .18) * (coping * 2 + .10) * r[:, None])[..., None]; m = m + K.grid(G, wrapu=True, wrapv=True, mat=cmat or mat)
    return m
def slab(p, z, off=.02, mat='adobe', th=.18, ls=.7):
    """屋根・床の板（わずかにたわむ）"""
    s = np.concatenate([np.linspace(a, b, 2 if not c else (6 if b - a < 1 else 7))[:-1] for a, b, c in p.segs]); o = p.C(s) - p.N(s) * off; m = K.poly(o, mat=mat); V, F = subdiv(m.P[:, :2], m.F, lambda c, d: (d ** 2).sum(-1) > ls * ls); zz = z + .03 * np.sin(V[:, 0] * 1.7 + z) * np.sin(V[:, 1] * 1.3); return Mesh(np.c_[V, zz], F, names=[mat], T=.06 * np.sin(V[:, 0] * 2.1) * np.sin(V[:, 1] * 2.7)) + K.poly(o, z=z - th, flip=True, mat=mat)
def fix(p, s, z, m, batter=0., out=0., zb=0.):
    """正面 -y の部品を壁の (s,z) に取り付ける"""
    n = p.N(np.array([s]))[0]; c = p.C(np.array([s]))[0] - n * (batter * max(z - zb, 0) - out); return m.rot('z', math.degrees(math.atan2(n[1], n[0])) + 90).move(c[0], c[1], z)
def spot(p, s, z, out=0., batter=0.): n = p.N(np.array([s]))[0]; c = p.C(np.array([s]))[0] - n * (batter * max(z, 0) - out); return (float(c[0]), float(c[1]), float(z)), math.degrees(math.atan2(n[1], n[0])) + 90
# ---- 傷みと繕い ----
def blot(r, a=.5, b=.35, n=16, rough=.28): t = np.linspace(0, 2 * np.pi, n, endpoint=False); q = 1 + rough * (np.sin(t * 2 + r.uniform(0, 6)) * .5 + np.sin(t * 3 + r.uniform(0, 6)) * .6 + np.sin(t * 5 + r.uniform(0, 6)) * .35); return np.c_[a * q * np.cos(t), b * q * np.sin(t)]
def patch(r, a=.5, b=.35, mat='adobe_pale', th=.012): return K.extrude(blot(r, a, b), th, (), mat).rot('x', 90).move(0, .004, 0).tint(r.uniform(-.12, .1))
def bricks(r, a=.6, b=.4):
    """塗りが落ちて日干し煉瓦が見える所"""
    o = blot(r, a, b, 20, .4); m = []
    for j, z in enumerate(np.arange(-b * 1.4, b * 1.4, .115)):
        for x in np.arange(-a * 1.5 + (j % 2) * .15, a * 1.5, .30):
            if K.inside(o, np.array([[x, z]]))[0]: m.append(K.box(.275 + r.uniform(-.02, .01), .06, .095, 0, 'adobe_dark').move(x + r.uniform(-.008, .008), .012 + r.uniform(-.006, .012), z).tint(r.uniform(-.2, .25)))
    return join(m)
def stain(r, w=.16, h=1.3, mat='adobe_dark'):
    z = np.linspace(0, 1, 7); q = w / 2 * (1 - .75 * z ** 1.4) * (1 + r.normal(0, .16, 7)); x = r.normal(0, .010, 7); o = np.concatenate([np.c_[x - q, -z * h], np.c_[x + q, -z * h][::-1]]); return K.extrude(o, .005, (), mat).rot('x', 90).move(0, .003, 0).tint(-.10)
def spout(r): return K.box(.13, .62, .05, 0, 'wood').move(0, -.16, 0) + K.box(.03, .62, .10, 0, 'wood').move(-.06, -.16, 0) + K.box(.03, .62, .10, 0, 'wood').move(.06, -.16, 0)
def viga(L=.34, r=.065): return K.cyl(r, L + .15, 8, r * .92, 'wood', .012).rot('x', 90).move(0, .15, 0)
def apron(p, T, x0, y0, yaw, zf, lee=(-.94, -.34), hi=.55, lo=.14, D=1.1, seed=0, skip=(), ds=.16, nu=11):
    """壁の裾に吹き寄せた砂。風下（西南西）の面ほど高い。細かく割って実際の地面に沿わせ、裾は地面の 15cm 下へ、戸口など skip の前では面ごと地面の下へ沈める。返り値は家の局所座標"""
    r = np.random.default_rng(seed); s = np.concatenate([np.linspace(a, b, max(12 if cv else 3, int((b - a) / ds) + 1))[:-1] for a, b, cv in p.segs]); c, n = p.C(s), p.N(s); ca, sa = math.cos(math.radians(yaw)), math.sin(math.radians(yaw)); L = p.L; sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    f = np.clip(np.stack([n[:, 0] * ca - n[:, 1] * sa, n[:, 0] * sa + n[:, 1] * ca], -1) @ np.array(lee), 0, 1) ** 1.2; w = np.gradient(np.unwrap(s, period=L)); q = np.abs(s[:, None] - s[None]); q = np.exp(-(np.minimum(q, L - q) / .45) ** 2) * w[None]; f = (q @ f) / q.sum(1)  # 角で急に変わらないよう、壁に沿ってならす
    k = 2 * np.pi / L; A = (lo + (hi - lo) * f) * (1 + .30 * np.sin(k * round(1.3 / k) * s + r.uniform(0, 6)) + .16 * np.sin(k * round(2.9 / k) * s + r.uniform(0, 6))); g = np.ones(len(s))
    for a, b in skip: e = np.min([np.maximum(a - .3 - s - m, s + m - b - .3) for m in (-L, 0, L)], 0); g *= sm(0., 1.15, e)
    u = np.linspace(0, 1, nu) ** 1.15; wd = D * (.6 + 1.0 * f) * (.45 + .55 * g) * (1 + .10 * np.sin(k * round(4.1 / k) * s + r.uniform(0, 6))); G = c[:, None] + n[:, None] * (-.04 + u[None, :, None] * wd[:, None, None]); H = T.height(x0 + G[..., 0] * ca - G[..., 1] * sa, y0 + G[..., 0] * sa + G[..., 1] * ca) - zf
    Z = H + (A * g)[:, None] * (.5 + .5 * np.cos(np.pi * u)) ** 1.15 - .16 * sm(.55, 1., u) - .16 * (1 - g)[:, None] * (1 - sm(.55, 1., u)); return K.grid(np.concatenate([G, Z[..., None]], -1), wrapu=True, mat='sand_pile', flip=False)
def cloth(name, w=1., d=1., h=1., mat='cloth_saffron', var=0, step=2, thick=.014):
    """書棚の布を間引いて使う"""
    from core.paths import cache
    P = _lib()[f'{name}{var}']; i = np.unique(np.r_[np.arange(0, P.shape[0], step), P.shape[0] - 1]); j = np.unique(np.r_[np.arange(0, P.shape[1], step), P.shape[1] - 1]); P = P[i][:, j] * [w, d, h]; n = np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1)); n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9; A, B = P + n * thick / 2, P - n * thick / 2; a, b = P.shape[:2]; I = np.arange(a * b).reshape(a, b); e = np.concatenate([I[:-1, 0], I[-1, :-1], I[1:, -1][::-1], I[0, 1:][::-1]]); e2 = np.roll(e, -1); return K.grid(A, mat=mat) + K.grid(B, flip=True, mat=mat) + K.quads(np.concatenate([A.reshape(-1, 3), B.reshape(-1, 3)]), np.stack([e, e2, e2 + a * b, e + a * b], -1), names=[mat])
_L = None
def _lib():
    global _L
    if _L is None:
        from core.paths import cache
        d = np.load(cache('cloth_lib.npz')); _L = {k: d[k] for k in d.files}
    return _L
def scales(prof, n, mats=('pool',), rows=16, th=.02, seed=0, lap=1.35):
    """丸屋根の瓦: 鱗の形の釉薬瓦を下から上へ重ねる。prof: (半径, z)"""
    r = np.random.default_rng(seed); p = np.asarray(prof, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; f = lambda s: np.stack([np.interp(s, L, p[:, 0]), np.interp(s, L, p[:, 1])], -1); dl = L[-1] / rows; u = np.array([-.5, -.5, -.34, 0, .34, .5, .5]); v = np.array([1., .30, .08, 0, .08, .30, 1.]); o = []
    for j in range(rows):
        s0 = j * dl; q0 = f(s0 + dl * .3); k = max(6, int(round(n * max(q0[0], .02) / p[:, 0].max()))); a = (np.arange(k) + .5 * (j % 2)) * 2 * np.pi / k; s = s0 + v * dl * lap; q = f(np.minimum(s, L[-1])); tn = f(np.minimum(s0 + dl, L[-1])) - f(s0); tn /= np.linalg.norm(tn) + 1e-9; nr = np.array([tn[1], -tn[0]]); lift = np.where(v >= 1, .002, th); q = q + nr * lift[:, None]; ang = a[:, None] + u[None] * 2 * np.pi / k * .97; bulge = 1 + 0 * ang; P = np.stack([q[None, :, 0] * np.cos(ang), q[None, :, 0] * np.sin(ang), np.broadcast_to(q[None, :, 1], ang.shape)], -1); mid = P.mean(1, keepdims=True) + np.stack([np.cos(a) * nr[0], np.sin(a) * nr[0], np.full(k, nr[1])], -1)[:, None] * th * .6; bk = P - np.stack([np.cos(ang) * nr[0], np.sin(ang) * nr[0], np.full(ang.shape, nr[1])], -1) * th * 1.2; V = np.concatenate([P, mid, bk], 1); m = V.shape[1]; i = np.arange(7); jn = (i + 1) % 7; F = np.concatenate([np.stack([i, jn, np.full(7, 7)], -1), np.stack([i, i + 8, jn + 8], -1), np.stack([i, jn + 8, jn], -1)]); o.append(Mesh(V.reshape(-1, 3), (np.arange(k)[:, None, None] * m + F[None]).reshape(-1, 3), names=[mats[j % len(mats)]], T=np.repeat(r.uniform(-.28, .28, k), m)))
    return join(o)

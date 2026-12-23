"""S3 珊瑚の種：枝・面・場の規則で一株ずつ育てる部品。部品名は s3_*。色は「素地 body → 先 tip」の階調を頂点に置き、株ごとの tint で家系の色へ寄せる。"""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.layout import *
from world.palette import *
from scipy.spatial import cKDTree
KEEP = bool(os.environ.get('S3_KEEP'))                    # 開発時だけ：既にある部品ファイルを使い回す
S3M = dict(s3_dew=dict(MATS['soft'], rough=.16, rough2=.07, mix2=.5, f0=.06, trans=.30, sheen=[.05, .05, .06]))   # 海ぶどう・水玉珊瑚：露のような艶
REG, BASE = {}, {}                                         # 部品の札／素地の色
def blend(a, b, t, dL=0., dh=0.):
    """OKLCH の二色を t で混ぜる（色相は近い方へ回る）"""
    a, b = [(c[0] + (.90 - c[0]) * .10, c[1] * .84, c[2]) for c in (a, b)]; t = np.clip(np.asarray(t, float), 0, 1); h = a[2] + ((b[2] - a[2] + 180) % 360 - 180) * t; return lch(np.clip(a[0] + (b[0] - a[0]) * t + dL, .12, .95), np.maximum(a[1] + (b[1] - a[1]) * t, .012), h + dh)
def reg(name, fn, col=None, **k):
    """部品を彫って登録。fn(rg)->(P,I,C) か 札。既にあれば使い回す"""
    f = 's3_' + name; BASE[name] = col; j = path(f) + '.k'
    if KEEP and os.path.exists(j): REG[name] = json.load(open(j)); return name
    t = time.time(); r = fn(np.random.default_rng(zlib.crc32(name.encode()))); s = r if isinstance(r, list) else [r]; REG[name] = s; json.dump(s, open(j, 'w')); print(f'  {name:12s} {sum(prims(q["file"])[0] for q in s) / 1e3:7.1f}k {time.time() - t:5.1f}s', flush=True); return name
import json, zlib
def out(name, P, I, C, mat='coral', smooth=True, deg=38): return Geo().add((P, I), mat, C).save(name, deg, smooth)
def tips(br):
    """枝の先端の点"""
    S = np.array([b[0][0] for b in br]); T = np.array([b[0][-1] for b in br]); d, _ = cKDTree(S).query(T); return T[d > 1e-6] if (d > 1e-6).any() else T
def ico(n=5):
    """正二十面体を n 回割った球（継ぎ目なし）"""
    from scipy.spatial import ConvexHull
    g = (1 + 5 ** .5) / 2; P = norm(np.array([[0, a, b * g] for a in (-1, 1) for b in (-1, 1)] + [[a, b * g, 0] for a in (-1, 1) for b in (-1, 1)] + [[b * g, 0, a] for a in (-1, 1) for b in (-1, 1)], float)); I = ConvexHull(P).simplices; k = (np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]) * P[I].mean(1)).sum(1) < 0; I = np.where(k[:, None], I[:, ::-1], I)
    for _ in range(n):
        E = np.sort(np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]), 1); u, inv = np.unique(E, axis=0, return_inverse=True); m = inv.ravel().reshape(3, -1).T + len(P); P = np.concatenate([P, norm(P[u].mean(1))]); I = np.concatenate([np.stack([I[:, 0], m[:, 0], m[:, 2]], 1), np.stack([I[:, 1], m[:, 1], m[:, 0]], 1), np.stack([I[:, 2], m[:, 2], m[:, 1]], 1), m])
    return P, I
def relax(P, I, it=4):
    """網の角ばりを均す（膨らみを保つ二段の平滑化）"""
    import scipy.sparse as sp
    n = len(P); E = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); A = sp.coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(n, n)).tocsr(); A.data[:] = 1; A = sp.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
    for _ in range(it): P = P + .55 * (A @ P - P); P = P - .57 * (A @ P - P)
    return P
def maze(P, I, w, it=26, seed=0):
    """網の上の反応拡散（近くは助け合い・遠くは抑え合う）で迷路の縞 -1..1 を育てる。w=縞の周期(辺の数)"""
    import scipy.sparse as sp
    n = len(P); E = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); A = sp.coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(n, n)).tocsr(); A.data[:] = 1; A = (sp.diags(1 / np.asarray(A.sum(1)).ravel()) @ A).astype(np.float32); m1 = max(1, int(round(2 * (w / 6.4) ** 2))); m2 = int(round(m1 * 2.7)); u = np.random.default_rng(seed).normal(0, .5, n).astype(np.float32)
    for _ in range(it):
        a = u
        for k in range(m2):
            a = A @ a
            if k == m1 - 1: b = a
        u = np.tanh(9 * (b - a)).astype(np.float32)
    for _ in range(2): u = A @ u
    return u
DOME, DOME3 = (0, .62, .82, .94, 1), (0, .66, .88, 1)       # 先を丸く刻む輪の位置
def nubs(P0, N0, L, r, n=5, seg=3, lean=None, tip=1.0, ks=None):
    """たくさんの丸い小突起を一度に：根 P0、向き N0、長さ L、太さ r。戻り値 (P,I,先への割合, 番号)。n=周の分割、ks=輪の位置 0..1（省くと等間隔 seg 段）。歩く道から 3m で見える太さ 2cm 以上の物は n=14 と DOME にする"""
    m = len(P0); L, r = np.broadcast_to(L, (m,)), np.broadcast_to(r, (m,)); a = np.where(np.abs(N0[:, :1]) < .8, [[1., 0, 0]], [[0, 0, 1.]]); S = norm(np.cross(N0, a)); T = np.cross(N0, S); th = np.arange(n) * 2 * np.pi / n; k = np.linspace(0, 1, seg + 1) if ks is None else np.asarray(ks, float); seg = len(k) - 1; prof = np.where(k < .62, 1.0 + (tip - 1) * k / .62, tip * np.sqrt(np.maximum(1 - ((k - .62) / .38) ** 2, 0))); prof[-1] = .0
    C = P0[:, None] + N0[:, None] * (k[None, :, None] * L[:, None, None]) + (0 if lean is None else lean[:, None] * (k[None, :, None] ** 2 * L[:, None, None])); ring = S[:, None, :] * np.cos(th)[None, :, None] + T[:, None, :] * np.sin(th)[None, :, None]; V = (C[:, :-1, None] + ring[:, None] * (prof[:-1][None, :, None, None] * r[:, None, None, None])).reshape(m, -1, 3); V = np.concatenate([V, C[:, -1:]], 1); w = V.shape[1]; i = np.arange(n); j = (i + 1) % n; F = [np.concatenate([np.stack([q * n + i, q * n + j, (q + 1) * n + j], 1), np.stack([q * n + i, (q + 1) * n + j, (q + 1) * n + i], 1)]) for q in range(seg - 1)] + [np.stack([(seg - 1) * n + i, (seg - 1) * n + j, 0 * i + seg * n], 1)]; F = np.concatenate(F)[:, [0, 2, 1]]
    F = F[:, [0, 2, 1]]; t = np.r_[np.repeat(k[:-1], n), 1.0]; return V.reshape(-1, 3), (F[None] + np.arange(m)[:, None, None] * w).reshape(-1, 3), np.tile(t, m), np.repeat(np.arange(m), w)
# ---------------------------------------------------------------- 1 鹿角珊瑚
def staghorn(name, H=1.0, h=.008, stems=6, depth=3, r=.030, col=((.68, .15, 12), (.93, .045, 40)), bump=.0016, up=.5, spread=(24, 44)):
    def f(rg):
        br = [(np.array([[0, -.10, 0], [0, .04, 0]]), np.array([.10, .085]) * H, 0)]
        for i in range(stems): a = 2 * np.pi * (i + rg.uniform(-.3, .3)) / stems; e = np.radians(rg.uniform(30, 72)); br += branch(rg, (0, .01, 0), (np.cos(a) * np.cos(e), np.sin(e), np.sin(a) * np.cos(e)), .30 * H * rg.uniform(.8, 1.15), r * H, depth, (2, 3), spread, (.66, .88), .84, 10, up)
        P, I = skin(br, h, .9); P = relax(P, I, 3); d, _ = cKDTree(tips(br)).query(P); t = np.exp(-(d / (.075 * H)) ** 1.3); N = normals(P, I); c = cell(P, 1 / (.017 * H), 3); b = np.exp(-(c[:, 0] / .36) ** 2); P = P + N * (bump * H * b)[:, None]; y = P[:, 1] / H
        return out('s3_' + name, P, I, blend(col[0], col[1], t * .95 + .10 * b, -.13 * (1 - ss(0, .5, y)) + .02 * fbm(P, 6, 3, 2), 8 * fbm(P, 3, 2, 5)))
    return reg(name, f, col[0])
# ---------------------------------------------------------------- 2 指状 / 3 こん棒
def fingers(name, R=.42, n=60, L=(.16, .34), r=(.030, .042), h=.009, club=1.0, col=((.74, .13, 50), (.94, .05, 80)), dome=.5, seed=0):
    def f(rg):
        k = np.arange(n) + .5; ph = np.arccos(1 - k / n * .92); th = np.pi * (1 + 5 ** .5) * k; D = np.stack([np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)], 1); D = norm(D + rg.normal(0, .06, D.shape)); br = [(np.array([[0, -.12, 0], [0, .10 * R, 0]]), np.array([R * .55, R * .42]), 0)]
        for q in D: b = q * [R * .42, R * dome * .5, R * .42]; d = norm(q + [0, .55, 0]); l = rg.uniform(*L) * (1.05 - .25 * (1 - q[1])); m = norm(d + rg.normal(0, .16, 3) + [0, .3, 0]); X = np.stack([b, b + d * l * .5, b + d * l * .5 + m * l * .5]); rr = rg.uniform(*r); br.append((X, np.array([rr * .92, rr * (1 + (club - 1) * .4), rr * club]), 1))
        P, I = skin(br, h, .55); P = relax(P, I, 3); T = np.array([b[0][-1] for b in br[1:]]); d, _ = cKDTree(T).query(P); t = np.exp(-(d / .085) ** 1.8); N = normals(P, I); c = cell(P, 45, 4)[:, 0]; P = P + N * (.0011 * np.cos(np.minimum(c * 3.4, 3.14)))[:, None]; q = np.linalg.norm(P * [1, 1.4, 1], axis=1) / (R + L[1])
        return out('s3_' + name, P, I, blend(col[0], col[1], t, -.16 * (1 - ss(.35, .75, q)) + .02 * fbm(P, 7, 3, 1), 10 * fbm(P, 2.5, 2, 9)))
    return reg(name, f, col[0])
# ---------------------------------------------------------------- 4 卓状珊瑚
def table(name, R=.9, H=.42, nub=1100, nu=150, nv=34, col=((.70, .11, 295), (.93, .05, 250)), tiers=1, n=7):
    def f(rg):
        g = Geo()
        for q in range(tiers):
            Rq = R * (1 - .30 * q); Hq = H * (1 + .55 * q); off = np.array([.12, 0, -.08]) * R * q; s = int(rg.integers(1e6)); lob = lambda a: 1 + .10 * np.sin(3 * a + s) + .06 * np.sin(7 * a + 2 * s) + .03 * np.sin(17 * a + s)
            def top(a, v): rr = Rq * v * lob(a); return np.stack([np.sin(a) * rr, Hq + .10 * Rq * v ** 2 + .025 * R * np.sin(4 * a + s) * v ** 2 - .02 * R, np.cos(a) * rr], -1) + off
            def surf_(U, V):
                a = 2 * np.pi * U; k = V * 2; up = top(a, np.clip(k, 0, 1)); v = np.clip(2 - k, 0, 1); lo = top(a, v); th = .030 * R + .02 * R * (1 - v); fl = Hq * (1 - v) ** 5.0; lo = lo - np.stack([0 * a, th * np.sqrt(np.clip(1 - v ** 8, 0, 1)) + fl * 1.25 + .012 * R * np.abs(np.sin(9 * a)) * v * (1 - v) * 4, 0 * a], -1); core = np.maximum(0, .13 * R - np.hypot(lo[..., 0] - off[0], lo[..., 2] - off[2])) * (1 - v) ** .5; d = np.stack([np.sin(a), 0 * a, np.cos(a)], -1); return np.where((k > 1)[..., None], lo + d * core[..., None], up)
            P, I = surf(surf_, nu, nv * 2, cu=True); vv = np.tile(np.linspace(0, 2, nv * 2), nu); e = np.where(vv < 1, vv, 2 - vv); g.add((P, I), 'coral', blend(col[0], col[1], .85 * ss(.80, 1, e), np.where(vv > 1, -.13, -.05) + .02 * fbm(P, 5, 3, 1), 8 * fbm(P, 2, 2, 2)))
            m = nub if q == 0 else nub // 2; k = np.arange(m) + .5; v = np.sqrt(k / m) * .99; a = 2.399963 * np.arange(m) + rg.normal(0, .06, m); B = top(a, v) - [0, .004, 0]; D = norm(np.stack([np.sin(a) * v ** 2 * .9, 1 + 0 * a, np.cos(a) * v ** 2 * .9], 1) + rg.normal(0, .13, (m, 3))); sp = R * np.sqrt(np.pi / m); V, F, t, i = nubs(B, D, sp * rg.uniform(.9, 1.7, m) * (1 + .5 * v), sp * rg.uniform(.26, .36, m), n, ks=DOME3); g.add((V, F), 'coral', blend(col[0], col[1], .10 + .75 * t ** 1.3 + .25 * v[i] ** 6, .03 * fbm(V, 4, 3, 1), 8 * fbm(V, 2, 2, 2)))
        return g.save('s3_' + name, smooth=True)
    return reg(name, f, col[0])
# ---------------------------------------------------------------- 5 脳珊瑚
def brain(name, R=.42, n=6, w=11., amp=.026, sq=.72, col=((.62, .13, 350), (.88, .075, 25)), lump=.10):
    def f(rg):
        P, I = ico(n); s = int(rg.integers(1000)); P = P + rg.normal(0, .0, 3); k = P[:, 1] > -.55; u = maze(P, I, w, 26, s); L = 1 + lump * fbm(P, 1.3, 3, s); b = np.clip(u * 1.25, -1, 1); b = np.sign(b) * np.abs(b) ** .7; Q = P * L[:, None] * R * [1, sq, 1]; N = normals(Q, I); Q = Q + N * (amp * R / .42 * b * .5)[:, None]; m = k[I].all(1); id_ = np.full(len(P), -1); use = np.unique(I[m]); id_[use] = np.arange(len(use)); C = blend(col[0], col[1], .5 + .5 * b, -.12 * ss(.25, -.5, P[:, 1]) + .02 * fbm(P, 3, 3, 3), 10 * fbm(P, 1.5, 2, 4)); Q[:, 1] += R * sq * .30
        return out('s3_' + name, Q[use], id_[I[m]], C[use])
    return reg(name, f, col[0])
# ---------------------------------------------------------------- 6 扇珊瑚
def fan(name, W=1.1, H=1.2, n=9000, step=.011, di=.30, dk=.0165, r0=.0040, p=2.45, cup=.18, col=((.62, .17, 18), (.80, .12, 40)), lobes=5):
    def f(rg):
        x, y = rg.uniform(-1, 1, n * 3), rg.uniform(0, 1.05, n * 3); a = np.arctan2(x, y + .08); q = np.hypot(x, (y + .08) / 1.05); s = rg.uniform(0, 6); lim = .84 + .11 * np.sin(lobes * a + s) + .05 * np.sin(2 * lobes * a + 2 * s); k = (q < lim) & (np.abs(a) < 1.35) & (q > .16); A = np.stack([x[k], y[k], 0 * x[k]], 1)[:n] * [W / 2, H, 1]; X, par = colonize(A, [[0, .0, 0]] + [], di, dk, step, 600, int(rg.integers(1e6)), (0, .12, 0))
        X[:, 2] = 0; R = pipes(X, par, r0, p, .035 * H); pi_ = np.maximum(par, 0); tg = norm(X - X[pi_]); pr = cKDTree(X).query_pairs(.052, output_type='ndarray'); e = X[pr[:, 1]] - X[pr[:, 0]]; l = np.linalg.norm(e, axis=1); e = e / l[:, None]; ok = (l > .012) & (np.abs((e * tg[pr[:, 0]]).sum(1)) < .34) & (np.abs((e * tg[pr[:, 1]]).sum(1)) < .45) & (np.maximum(R[pr[:, 0]], R[pr[:, 1]]) < r0 * 4.5); pr = pr[ok][np.argsort(l[ok])]; free = np.ones(len(X), bool); L = []; T = cKDTree(X)   # 隣り合う枝を横糸でつなぐ＝網
        for i, j in pr:
            if free[i] and free[j]: L.append((i, j)); free[T.query_ball_point((X[i] + X[j]) / 2, .021)] = False
        z = lambda Q: cup * W * ((Q[:, 0] / (W / 2)) ** 2 * .5 + .35 * (Q[:, 1] / H) ** 2) + .03 * W * np.sin(Q[:, 0] / W * 7 + s) * Q[:, 1] / H; X[:, 2] = z(X); ch = chains(X, par, R); S = [np.c_[P, r] for P, r, _ in ch] + [np.c_[X[[i, j]], [r0 * .9, r0 * .9]] for i, j in L]; q = np.concatenate([np.repeat(i, len(s)) for i, s in enumerate(S)]); CP = np.concatenate(S); t = np.clip(CP[:, 1] / H, 0, 1) * .55 + .45 * np.exp(-(CP[:, 3] - r0) / (.0035)); C = blend(col[0], col[1], t, .03 * fbm(CP[:, :3], 5, 3, 3), 8 * fbm(CP[:, :3], 2, 2, 6)); curves('s3_' + name, S, C=C)
        P, I, _ = tubes([(np.array([[0, -.10, z(np.zeros((1, 2)))[0]], [0, 0, 0], [0, .05 * H, 0]]), np.array([.05, .034, .018]) * H, 0)], 14); g = out('s3_' + name + 'k', P, I, blend(col[0], col[1], 0 * P[:, 0], -.05)); return [dict(file='s3_' + name, mat='coral'), g]
    return reg(name, f, col[0])
# ---------------------------------------------------------------- 7 葉状珊瑚（薔薇）
def rose(name, R=.5, n=22, nu=54, nv=20, th=.013, open_=1.0, col=((.66, .13, 5), (.93, .055, 45)), wave=.085):
    def f(rg):
        g = Geo()
        for i in range(n):
            u0 = (i + 1.2) / (n + .2); yaw = 137.508 * i + rg.uniform(-10, 10); r = R * (.22 + .78 * u0 ** .85); el = np.radians(86 - 54 * u0 ** 1.3 * open_); wd = np.radians(120 - 34 * u0); s = rg.uniform(0, 6.28); k1, k2 = rg.integers(2, 4), rg.integers(4, 6)
            def fp(U, V): t = (2 * U - 1); a = t * wd * .62; e = el * (1 - .10 * V); rr = r * V ** .9 * (1 - .42 * np.abs(t) ** 3.0); curl = .20 * r * V ** 3.6 * open_; y = np.sin(e) * rr - curl * .55 + wave * r * V ** 2.4 * (np.sin(k1 * np.pi * t + s) * .8 + .45 * np.sin(k2 * np.pi * t + 2 * s) * V ** 2); h = np.cos(e) * rr + curl + .055 * R * (1 - V) * u0; return np.stack([np.sin(a) * (h + .10 * R * u0), y, np.cos(a) * (h + .10 * R * u0)], -1)
            P, I = surf(fp, nu, nv); N = normals(P, I); v = np.tile(np.linspace(0, 1, nv), nu); T = th * R / .5 * (1.25 - .55 * v) * np.where(v > .97, .45, 1); m = nu * nv; Q = np.concatenate([P + N * T[:, None] / 2, P - N * T[:, None] / 2]); q = np.arange(m).reshape(nu, nv); b = np.concatenate([q[0, :], q[1:, -1], q[-1, ::-1][1:]]); E = np.concatenate([np.stack([b[:-1], b[1:], b[1:] + m], 1), np.stack([b[:-1], b[1:] + m, b[:-1] + m], 1)]); vv = np.r_[v, v]; g.add((Q, np.concatenate([I, I[:, ::-1] + m, E])), 'coral', blend(col[0], col[1], .22 * vv + .78 * ss(.74, 1.02, vv) ** 1.3, -.10 * (1 - ss(0, .6, vv)) + .015 * np.sin(vv * 40), 14 * (u0 - .5)), M=TRS([0, -.02 * R, 0], yaw))
        return g.save('s3_' + name, deg=70)
    return reg(name, f, col[0])
# ---------------------------------------------------------------- 8 筒海綿
def sponge(name, n=7, H=.62, r=.062, nu=66, nv=22, col=((.74, .11, 300), (.90, .06, 320)), rib=11, mat='coral'):
    def f(rg):
        g = Geo(); X = poisson([-1, -1], [1, 1], .56, 4000, int(rg.integers(1e6)), lambda x, z: (np.hypot(x, z) < 1) * 1.); X = X[np.argsort(np.hypot(*X.T))][:n]
        for i, q in enumerate(X):
            h = H * rg.uniform(.62, 1.05) * (1.1 - .45 * np.hypot(*q)); rr = r * rg.uniform(.85, 1.2) * (h / H) ** .3; v = np.r_[np.linspace(0, 1, nv), np.linspace(1, .45, nv // 2)]; w = np.r_[np.zeros(nv), np.linspace(0, 1, nv // 2)]; prof = rr * (.72 + .36 * v ** 1.2 + .05 * np.sin(v * 9 + i)); lip = np.exp(-((np.arange(len(v)) - nv + .5) / 1.6) ** 2); prof = np.where(w > 0, prof * (.86 - .20 * w), prof) + lip * .05 * rr; y = h * v + lip * .12 * rr; th = np.arange(nu) * 2 * np.pi / nu; T, K = np.meshgrid(th, np.arange(len(v)), indexing='ij'); R_ = prof[K] * (1 + .045 * np.sin(rib * T + i) * (1 - w[K]) + .05 * fbm(np.stack([np.cos(T) * 2 + i * 7, v[K] * 6, np.sin(T) * 2], -1).reshape(-1, 3), 1, 3, i).reshape(T.shape)); ln = norm(np.array([q[0], 0, q[1]])) * np.hypot(*q) * .34; P = np.stack([np.sin(T) * R_, y[K] - .06 * (v[K] < .02), np.cos(T) * R_], -1) + ln * (v[K] ** 1.3 * h)[..., None] + np.array([q[0], 0, q[1]]) * r * 2.1; t = np.where(w[K] > 0, .55 - .9 * w[K], ss(.35, 1, v[K]) * .95).ravel(); P = P.reshape(-1, 3); g.add((P, tri_grid(nu, len(v), True)[:, ::-1]), mat, blend(col[0], col[1], t, (-.10 * (1 - ss(0, .4, v[K])) - .22 * w[K]).ravel() + .025 * fbm(P, 9, 3, 3), 8 * fbm(P, 2, 2, 2)))
        B, J = ico(3); g.add((B * [r * 3.0, r * .9, r * 3.0] * (1 + .2 * fbm(B, 2, 3, 1))[:, None], J), mat, blend(col[0], col[1], 0 * B[:, 0], -.08)); return g.save('s3_' + name, smooth=True)
    return reg(name, f, col[0])
# ---------------------------------------------------------------- 9 傘形の柔らかい珊瑚
def parasol(name, n=3, R=.30, H=.42, nu=110, nv=30, pol=420, col=((.80, .09, 85), (.94, .04, 95)), ruff=.16):
    def f(rg):
        g = Geo()
        for i in range(n):
            a = 2 * np.pi * i / max(n, 1) + rg.uniform(-.4, .4); o = np.array([np.sin(a), 0, np.cos(a)]) * R * (.95 if n > 1 else 0) * rg.uniform(.8, 1.1); k = rg.uniform(.62, 1.0) if i else 1.0; Rr, Hh = R * k, H * k * rg.uniform(.9, 1.15); s = rg.uniform(0, 6.28); m = int(rg.integers(6, 9)); lean = o * .35
            def fp(U, V):
                a = 2 * np.pi * U; q = V; stalk = q < .36; k1 = np.clip(q / .36, 0, 1); k2 = np.clip((q - .36) / .30, 0, 1); k3 = np.clip((q - .66) / .34, 0, 1); rs = Rr * (.34 - .10 * np.sin(k1 * np.pi) + .0 * a); ys = Hh * .70 * k1; ru = 1 + ruff * np.sin(m * a + s) + .4 * ruff * np.sin(2 * m * a + 2.2 * s); ro = Rr * (.34 + .66 * k2 ** .8 * ru); yo = Hh * (.70 + .22 * k2 ** 1.6) + .09 * Rr * np.sin(m * a + s + 1.2) * k2 ** 2; ri = ro * (1 - k3); yi = Hh * (.92 + .13 * np.sin(k3 * np.pi / 2)) + .09 * Rr * np.sin(m * a + s + 1.2) * (1 - k3) ** 2 + .05 * Rr * np.sin(np.pi * np.clip(k3 * 6, 0, 1)); r = np.where(stalk, rs, np.where(q < .66, ro, ri)); y = np.where(stalk, ys, np.where(q < .66, yo, yi)); return np.stack([np.sin(a) * r, y - .05 * (q < .02), np.cos(a) * r], -1) + o + lean * (y / Hh)[..., None]
            P, I = surf(fp, nu, nv * 2, cu=True); v = np.tile(np.linspace(0, 1, nv * 2), nu); I = I[:, ::-1]; g.add((P, I), 'soft', blend(col[0], col[1], np.exp(-((v - .68) / .10) ** 2) * .9, np.where(v < .62, -.07, -.03) + .02 * fbm(P, 9, 3, 1)))
            q = np.sqrt((np.arange(int(pol * k)) + .5) / int(pol * k)); an = 2.399963 * np.arange(len(q)); B = fp(an / (2 * np.pi) % 1, .66 + .34 * (1 - q * .96)); D = norm(np.stack([np.sin(an) * q * .5, 1 + 0 * an, np.cos(an) * q * .5], 1)); V, F, t, j = nubs(B, D, .030 * rg.uniform(.7, 1.2, len(q)) * k, .0062 * k, 7, ks=DOME3, tip=1.7); g.add((V, F), 'soft', blend(col[0], (.95, .035, col[1][2]), .3 + .7 * t))
        return g.save('s3_' + name, smooth=True)
    return reg(name, f, col[0])
# ---------------------------------------------------------------- 10 磯巾着（花）
def anemone(name, R=.16, rings=((10, .30, .62), (15, .52, .85), (21, .76, 1.0), (26, .98, .95)), L=.17, r=.0135, n=8, seg=8, col=((.72, .13, 345), (.94, .06, 60)), H=.13):
    def f(rg):
        g = Geo(); prof = np.array([(R * 1.12, -.03), (R * 1.0, .02), (R * .86, H * .55), (R * 1.0, H * .92), (R * 1.03, H), (R * .85, H * 1.03), (R * .4, H * .98), (.002, H * .96)]); P, I = lathe(prof, 56, sub=40, mod=lambda T, K: 1 + .035 * np.abs(np.sin(11 * T)) * (K < .6)); g.add((P, I), 'soft', blend(col[0], col[1], .25 * ss(H * .8, H, P[:, 1]), -.06 * (1 - ss(0, H, P[:, 1])))); V, F, K, o = [], [], [], 0
        for m, q, l in rings:
            for i in range(m):
                a = 2 * np.pi * (i + rg.uniform(-.18, .18)) / m; d = np.array([np.sin(a), 0, np.cos(a)]); e = np.radians(82 - 70 * q + rg.uniform(-7, 7)); s = np.linspace(0, 1, seg + 1); ll = L * l * rg.uniform(.88, 1.12); ang = e + .75 * s ** 1.6 * (.5 + q * .5); X = np.cumsum(np.concatenate([[d * R * q * .92 + [0, H * .97, 0]], (d * np.cos(ang[:-1])[:, None] + np.array([0, 1, 0]) * np.sin(ang[:-1])[:, None]) * ll / seg]), 0); rr = r * (1.0 - .18 * s + .30 * np.exp(-((s - .88) / .12) ** 2)); e_ = norm(X[-1] - X[-2]) * rr[-1]; X = np.concatenate([X, X[-1] + e_ * np.array([.45, .78, .96, 1.0])[:, None]]); rr = np.r_[rr, rr[-1] * np.array([.89, .62, .28, .02])]; v, f_ = tube(X, rr, n); V.append(v); F.append(f_ + o); o += len(v); K.append(np.r_[np.repeat(np.r_[s, 1.02, 1.04, 1.06, 1.08], n), 0, 1.1])
        V, F, K = np.concatenate(V), np.concatenate(F), np.concatenate(K); g.add((V, F), 'soft', blend(col[0], col[1], ss(.35, .92, K), -.05 * (1 - ss(0, .3, K)))); return g.save('s3_' + name, smooth=True)
    return reg(name, f, col[0])
# ---------------------------------------------------------------- 11 海の花（ウミユリ）
def lily(name, H=.75, arms=12, L=.34, pin=20, col=((.70, .14, 55), (.94, .07, 90)), stalks=1, r0=.0024):
    def f(rg):
        S, K = [], []; g = Geo()
        for q in range(stalks):
            a0 = rg.uniform(0, 6.28); h = H * (1 if q == 0 else rg.uniform(.55, .85)); b = np.array([np.sin(a0), 0, np.cos(a0)]) * (.0 if q == 0 else .10 * H); top = b * 2.2 + np.array([rg.normal(0, .05), h, rg.normal(0, .05)]) * [H, 1, H]; X = spline(np.stack([b - [0, .06, 0], b + [0, .02, 0], (b + top) / 2 + rg.normal(0, .03, 3), top]), 34); rr = .010 * H * (1 + .25 * (np.arange(34) % 2)) + .004; P, I = tube(X, rr, 9); g.add((P, I), 'coral', blend(col[0], col[1], P[:, 1] / h * .5, -.08)); B, J = ico(3); g.add((B * .030 * [1, 1.1, 1] + top, J), 'coral', blend(col[0], col[1], .5 + .5 * B[:, 1])); m = arms
            for i in range(m):
                a = 2 * np.pi * (i + rg.uniform(-.2, .2)) / m; d = np.array([np.sin(a), 0, np.cos(a)]); s = np.linspace(0, 1, 15); l = L * rg.uniform(.85, 1.1) * h / H; e = np.radians(68) - 1.55 * s ** 1.15 + 2.0 * np.maximum(s - .72, 0) * 1.2; A = top + np.cumsum(np.concatenate([[d * .02], (d * np.cos(e[:-1])[:, None] + np.array([0, 1, 0]) * np.sin(e[:-1])[:, None]) * l / 14]), 0); S.append(np.c_[A, .0062 * H ** .5 * (1 - .65 * s)]); K.append(.25 + .5 * s); T = norm(np.gradient(A, axis=0)); N = np.cross(T, np.cross(T, [0, 1, 0]) + 1e-9); w = np.cross(T, norm(N)); 
                for j in np.linspace(.10, .985, pin):
                    c = np.array([np.interp(j, s, A[:, k]) for k in range(3)]); t = norm(np.array([np.interp(j, s, T[:, k]) for k in range(3)])); ww = norm(np.array([np.interp(j, s, w[:, k]) for k in range(3)])); lp = .30 * l * (np.sin(np.pi * (.16 + .80 * j)) ** .8)
                    for sg in (-1, 1): e1 = c + (ww * sg * .8 + t * .45) * lp * .5; e2 = c + (ww * sg * .85 + t * .95 + np.array([0, .18, 0])) * lp; S.append(np.c_[np.stack([c, e1, e2]), [r0 * 1.15, r0 * 1.1, r0 * .9]]); K.append(np.array([.45, .75, 1.0]))
        CP = np.concatenate(S); K = np.concatenate(K); curves('s3_' + name, S, C=blend(col[0], col[1], K, .02 * fbm(CP[:, :3], 9, 2, 1))); return [dict(file='s3_' + name, mat='soft'), g.save('s3_' + name + 'k', smooth=True)]
    return reg(name, f, col[0])
# ---------------------------------------------------------------- 12 石灰藻の丸玉
def rhodo(name, R=.07, n=4, k=60, col=((.68, .13, 355), (.90, .06, 20))):
    def f(rg): P, I = ico(n); c = norm(rg.normal(size=(k, 3))); d = 1 - np.max(P @ c.T, 1); b = np.sqrt(np.clip(1 - (d / (3.2 / k)) , 0, 1)); Q = P * (R * (1 + .16 * fbm(P, 1.4, 3, k) + .20 * b))[:, None]; Q[:, 1] += R * .8; return out('s3_' + name, Q, I, blend(col[0], col[1], b * .8 + .2 * P[:, 1], .03 * fbm(P, 4, 3, 2)))
    return reg(name, f, col[0])
# ---------------------------------------------------------------- 13 海ぶどう
def grapes(name, n=11, H=.26, r=.0105, col=((.66, .13, 140), (.88, .11, 118))):
    def f(rg):
        S, Q, R, K = [], [], [], []
        for i in range(n):
            a, q = 2.4 * i, .035 * np.sqrt(i + .3) * H / .26; b = np.array([np.sin(a) * q, -.02, np.cos(a) * q]); d = norm(np.array([np.sin(a) * q * 4, 1, np.cos(a) * q * 4]) + rg.normal(0, .12, 3)); h = H * rg.uniform(.6, 1.05); s = np.linspace(0, 1, 9); X = b + d * (s * h)[:, None] + np.array([np.sin(a), 0, np.cos(a)]) * (s ** 2.2 * h * .30)[:, None]; S.append(np.c_[X, .0034 * (1.2 - .5 * s)]); m = int(h / (r * .62)); j = np.arange(m) / m; c = np.stack([np.interp(.12 + .88 * j, s, X[:, k]) for k in range(3)], 1); th = 2.399963 * np.arange(m); rr = r * (1.05 - .45 * j) * rg.uniform(.9, 1.1, m); Q.append(c + np.stack([np.cos(th), 0 * th + .15, np.sin(th)], 1) * (rr * 1.12)[:, None]); R.append(rr); K.append(j)
        Q, R, K = np.concatenate(Q), np.concatenate(R), np.concatenate(K); spheres('s3_' + name, Q, R, C=blend(col[0], col[1], K, .03 * fbm(Q, 9, 2, 1))); curves('s3_' + name + 'k', S, C=lch(np.full(sum(map(len, S)), .55), .10, 140)); return [dict(file='s3_' + name, mat='s3_dew'), dict(file='s3_' + name + 'k', mat='weed')]
    return reg(name, f, col[0])
# ---------------------------------------------------------------- 14 苔の敷物・まりも
def moss(name, R=.34, H=.10, n=2600, col=((.64, .085, 152), (.86, .105, 118)), l=.020, r=.0021):
    def f(rg):
        P, I = ico(4); k = P[:, 1] > -.25; e = 1 + .75 * fbm(P * [1, 0, 1], 1.5, 4, int(R * 1000)) + .22 * fbm(P * [1, 0, 1], 5, 2, 7); Q = P * [R, H, R] * e[:, None]; Q[:, 1] *= .75 + .9 * np.maximum(fbm(P, 2.6, 3, 3) + .25, 0); m = k[I].all(1); id_ = np.full(len(P), -1); u = np.unique(I[m]); id_[u] = np.arange(len(u)); F = id_[I[m]]; Q = Q[u]; X, N, _ = on_mesh(Q, F, n, 3); q = X[:, 1] > -.01; X, N = X[q], N[q]; D = norm(N + rg.normal(0, .38, N.shape) + [0, .25, 0]); L = l * rg.uniform(.5, 1.25, len(X)); S = np.stack([X - N * .003, X + D * L[:, None] * .55, X + D * L[:, None] + [0, 0, 0]], 1); C = np.stack([blend(col[0], col[1], np.full(len(X), t), .10 * fbm(X, 6, 3, 5) - .02) for t in (.15, .55, 1.)], 1); CP = np.concatenate([S.reshape(-1, 3), np.tile([r, r * 1.05, r * .8], len(X))[:, None]], 1); curves('s3_' + name, CP=CP, off=np.arange(len(X) + 1) * 3, C=C.reshape(-1, 3)); return [dict(file='s3_' + name, mat='weed'), out('s3_' + name + 'k', Q, F, blend(col[0], col[1], .25 + .3 * ss(0, H, Q[:, 1]), .08 * fbm(Q, 6, 3, 5)))]
    return reg(name, f, col[0])
# ---------------------------------------------------------------- 15 星花（花の絨毯）
def daisies(name, R=.30, sp=.052, pet=8, col=((.72, .13, 350), (.92, .07, 20)), eye=(.90, .11, 92)):
    def f(rg):
        g = Geo(); X = poisson([-R, -R], [R, R], sp, 20000, int(rg.integers(1e6)), lambda x, z: (np.hypot(x, z) < R * (.86 + .12 * np.sin(5 * np.arctan2(x, z)))) * 1.); m = len(X); h = .022 + .030 * (1 - (np.hypot(*X.T) / R) ** 2) + rg.uniform(0, .018, m); up = norm(np.c_[X[:, 0] / R * .5, np.ones(m), X[:, 1] / R * .5] + rg.normal(0, .14, (m, 3))); B = np.c_[X[:, 0], h, X[:, 1]]; V, F, t, _ = nubs(np.c_[X[:, 0], 0 * h - .02, X[:, 1]], up, h + .02, .0045, 5, 2); g.add((V, F), 'soft', blend((.60, .10, 140), (.72, .11, 130), t)); a = np.arange(pet) * 2 * np.pi / pet; sx = norm(np.cross(up, [0, 0, 1.])); sz = np.cross(sx, up); rs = sp * .52 * rg.uniform(.8, 1.12, m)
        d = (sx[:, None] * np.cos(a + 0)[None, :, None] + sz[:, None] * np.sin(a)[None, :, None]); w = np.cross(up[:, None], d); PP = []; prof = np.array([(.10, .10, .0), (.45, .30, .10), (.80, .27, .16), (1.0, .0, .12)])
        for (u, ww, y) in prof: c = B[:, None] + d * (u * rs[:, None, None]) + up[:, None] * (y * rs[:, None, None]); PP += [c - w * (ww * rs[:, None, None]), c + up[:, None] * (.09 * rs[:, None, None]) * (ww > 0), c + w * (ww * rs[:, None, None]), c - up[:, None] * (.10 * rs[:, None, None]) * (ww > 0)]
        V = np.stack(PP, 2).reshape(-1, 3); f1 = []
        for k in range(3):
            for i in range(4): j = (i + 1) % 4; f1 += [(k * 4 + i, k * 4 + j, k * 4 + 4 + j), (k * 4 + i, k * 4 + 4 + j, k * 4 + 4 + i)]
        F = (np.array(f1)[None] + np.arange(m * pet)[:, None, None] * 16).reshape(-1, 3); t = np.tile(np.repeat(prof[:, 0], 4), m * pet); q = np.repeat(rg.normal(0, 1, m), pet * 16); g.add((V, F), 'soft', blend(col[0], col[1], t ** 1.5, .02 * q, 6 * q)); Q, J = ico(1); g.add(((Q[None] * (rs[:, None, None] * .30) * [1, .7, 1] + (B + up * rs[:, None] * .05)[:, None]).reshape(-1, 3), (J[None] + np.arange(m)[:, None, None] * len(Q)).reshape(-1, 3)), 'soft', eye); return g.save('s3_' + name, deg=80)
    return reg(name, f, col[0])
# ---------------------------------------------------------------- 16 水玉珊瑚
def bubbles(name, R=.24, r=.036, n=130, col=((.80, .07, 175), (.93, .035, 160))):
    def f(rg): k = np.arange(n) + .5; ph = np.arccos(1 - k / n * .98); th = np.pi * (1 + 5 ** .5) * k; D = np.stack([np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)], 1); rr = r * rg.uniform(.72, 1.18, n); Q = D * [R, R * .62, R] * (1 + .10 * fbm(D, 1.5, 2, 1))[:, None]; spheres('s3_' + name, Q, rr, C=blend(col[0], col[1], .5 + .5 * D[:, 1], 0, 14 * fbm(D, 2, 2, 7))); P, I = ico(3); return [dict(file='s3_' + name, mat='s3_dew'), out('s3_' + name + 'k', P * [R, R * .62, R], I, col[0])]
    return reg(name, f, col[0])
# ---------------------------------------------------------------- 17 仕立て珊瑚（丸刈りの木・生垣）
def topiary(name, balls=((1.15, .36),), trunk=.045, m=1500, col=((.66, .14, 5), (.93, .05, 40)), bark=(.80, .06, 40), n=8):
    def f(rg):
        g = Geo(); H = balls[0][0]; t = np.linspace(0, 1, 40)
        for s in (0, 180): a = np.radians(s) + t * 7.5; X = np.stack([np.sin(a) * trunk * .75, -.08 + t * (H + .08), np.cos(a) * trunk * .75], 1); P, I = tube(X, trunk * (1.05 - .45 * t + .8 * np.exp(-t * 9)), 12); g.add((P, I), 'coral', tone(P, bark, .03, .01, 6, 6))
        for y, R in balls:
            P, I = ico(4); g.add((P * R * .88 + [0, y, 0], I), 'coral', blend(col[0], col[1], 0 * P[:, 0], -.14)); k = int(m * (R / balls[0][1]) ** 2); j = np.arange(k) + .5; ph = np.arccos(1 - 2 * j / k); th = np.pi * (1 + 5 ** .5) * j; D = np.stack([np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)], 1); D2 = norm(D + rg.normal(0, .10, D.shape)); sp = R * np.sqrt(4 * np.pi / k); V, F, q, i = nubs(D * R * .84 + [0, y, 0], D2, R * .16 * rg.uniform(.85, 1.25, k) + sp * .3, sp * rg.uniform(.30, .40, k), n, ks=DOME3); g.add((V, F), 'coral', blend(col[0], col[1], q ** 1.4, -.05 * (1 - q) + .05 * D[i, 1] + .03 * fbm(V, 4, 3, 1), 8 * fbm(V, 2, 2, 2)))
        return g.save('s3_' + name, smooth=True)
    return reg(name, f, col[0])
def hedge(name, L=.62, W=.30, H=.34, m=900, col=((.62, .11, 165), (.90, .07, 140)), n=7):
    def f(rg):
        P, I = ico(5); q = lambda v, e: np.sign(v) * np.abs(v) ** e; Q = np.stack([q(P[:, 0], .30) * L / 2, q(P[:, 1], .45) * H / 2 + H / 2 - .03, q(P[:, 2], .50) * W / 2], 1); N = normals(Q, I); g = Geo().add((Q - N * .012, I), 'coral', blend(col[0], col[1], 0 * P[:, 0], -.12)); k = Q[I][..., 1].mean(1) > .0; X, Nf, f_ = on_mesh(Q, I[k], m * 4, 1); o = rg.permutation(len(X)); X, Nf = X[o], Nf[o]; T = cKDTree(X); sp = .031; keep = np.ones(len(X), bool)
        for i, nb_ in enumerate(T.query_ball_point(X, sp)):
            if keep[i]: keep[[j for j in nb_ if j > i]] = False
        X, Nf = X[keep], Nf[keep]; V, F, t, _ = nubs(X - Nf * .014, norm(Nf + rg.normal(0, .14, Nf.shape)), rg.uniform(.034, .052, len(X)), .0125 * rg.uniform(.85, 1.15, len(X)), n, ks=DOME3); g.add((V, F), 'coral', blend(col[0], col[1], t ** 1.3, -.10 * (1 - ss(0, H * .8, V[:, 1])) + .03 * fbm(V, 5, 3, 1))); return g.save('s3_' + name, smooth=True)
    return reg(name, f, col[0])
# ---------------------------------------------------------------- 18 帯の海草・団扇藻
def ribbon(name, n=9, H=.55, w=.030, col=((.52, .11, 150), (.80, .13, 118)), nu=18):
    def f(rg):
        g = Geo()
        for i in range(n):
            a = 2.4 * i; q = .028 * np.sqrt(i); h = H * rg.uniform(.55, 1.05); t = np.linspace(0, 1, nu); s = rg.uniform(0, 6); X = np.stack([np.sin(a) * q + .10 * h * np.sin(t * 4.5 + s) * t + .30 * h * t ** 2, -.04 + (h + .04) * t * (1 - .12 * t), np.cos(a) * q + .07 * h * np.cos(t * 5 + s) * t - .12 * h * t ** 2], 1); c = np.array([(-1, 0), (-.5, .22), (0, .30), (.5, .22), (1, 0), (.5, -.10), (0, -.03), (-.5, -.10)]) * [w / 2, w / 3]; P, I = sweep(X, c, mode='pt', scale=np.stack([np.sin(np.pi * np.clip(.18 + .80 * t, 0, 1)) ** .7 + .02] * 2, 1), twist=t * 2.2 + s); g.add((P, I), 'weed', blend(col[0], col[1], np.clip(P[:, 1] / h, 0, 1), .03 * fbm(P, 9, 2, 1)))
        return g.save('s3_' + name, smooth=True)
    return reg(name, f, col[0])
def rock(name, R=.6, sq=.7, n=6, col=((.70, .045, 330), (.86, .040, 40)), seed=0):
    """丸みのある石灰岩：大きな塊＋割れ目＋桃色の石灰藻の衣"""
    def f(rg):
        P, I = ico(n); s = int(rg.integers(9999)); c = cell(P + .25 * fbm(P, 2, 2, s)[:, None], 1.35, s); d = 1 + .34 * fbm(P, .9, 4, s) - .16 * np.exp(-((c[:, 1] - c[:, 0]) / .10) ** 2) + .05 * fbm(P, 5, 4, s + 3) + .014 * fbm(P, 22, 3, s + 5); Q = P * [R, R * sq, R] * d[:, None] ; Q[:, 1] = np.where(Q[:, 1] < -.2 * R, -.2 * R + (Q[:, 1] + .2 * R) * .3, Q[:, 1]); N = normals(Q, I); u = ss(-.2, .8, N[:, 1]); k = ss(.05, .30, fbm(P, 2.2, 4, s + 8)); C = blend(col[0], col[1], .25 + .75 * u, .10 * fbm(P, 7, 4, s) - .10 * np.exp(-((c[:, 1] - c[:, 0]) / .07) ** 2)); a = np.stack([k] * 3, 1) * .75; C = C * (1 - a) + blend((.70, .11, 355), (.84, .08, 10), u) * a; return out('s3_' + name, Q, I, C, 'rock')
    return reg(name, f, col[1])
def grow(q=1.0):
    """全種を育てる。q=細かさの倍率"""
    P_, W_, Y_, V_, A_, G_ = (.70, .155, 10), (.95, .035, 60), (.82, .125, 78), (.66, .125, 305), (.70, .105, 200), (.68, .11, 150)
    staghorn('stagA', 1.0, .0085, 6, 3, .030, (P_, (.95, .04, 45))); staghorn('stagB', .9, .0085, 5, 3, .034, ((.68, .125, 285), (.92, .06, 230)), up=.8, spread=(18, 34)); staghorn('stagC', .8, .0085, 7, 3, .026, (Y_, (.95, .06, 95)), up=.2, spread=(28, 50)); staghorn('stagS', .5, .0075, 5, 2, .040, ((.74, .13, 35), (.95, .045, 70)), bump=0)
    fingers('fingA', .42, 64, (.18, .34), (.030, .040), .0095, 1.05, ((.76, .125, 48), (.95, .05, 75))); fingers('fingB', .34, 42, (.14, .26), (.034, .046), .0095, 1.0, ((.70, .12, 330), (.93, .05, 350))); fingers('fingC', .5, 84, (.14, .24), (.026, .034), .0095, 1.1, ((.72, .10, 190), (.94, .045, 180)))
    fingers('clubA', .30, 22, (.26, .44), (.032, .042), .010, 1.75, ((.78, .12, 85), (.95, .06, 98)), .4); fingers('clubB', .28, 18, (.24, .50), (.036, .046), .010, 1.6, ((.66, .14, 350), (.93, .055, 20)), .4)
    table('tabA', .95, .46, 1300, 150, 30, ((.68, .115, 300), (.94, .045, 270))); table('tabB', .8, .40, 1000, 130, 28, ((.72, .105, 200), (.95, .04, 180)), 2); table('tabC', 1.0, .62, 1100, 140, 28, ((.76, .13, 40), (.95, .05, 70)), 3)
    brain('brainA', .42, 6, 11., .026, .72, ((.60, .145, 350), (.90, .06, 30))); brain('brainB', .36, 6, 13., .024, .82, ((.62, .11, 175), (.90, .075, 110))); brain('brainC', .46, 6, 12., .028, .62, ((.58, .125, 300), (.88, .06, 330)))
    fan('fanA', 1.75, 1.25, 11000, col=((.60, .175, 14), (.80, .13, 32))); fan('fanB', 2.0, 1.1, 11000, col=((.58, .15, 315), (.82, .10, 330)), lobes=4); fan('fanC', 1.35, 1.3, 9000, col=((.74, .14, 70), (.92, .09, 92)), lobes=3)
    rose('roseA', .5, 24); rose('roseB', .46, 20, open_=1.12, col=((.74, .10, 62), (.95, .045, 92)), wave=.11); rose('roseC', .42, 20, open_=.8, col=((.66, .105, 300), (.93, .045, 330)), wave=.07)
    sponge('spoA', 7); sponge('spoB', 5, .8, .07, col=((.82, .11, 88), (.95, .06, 95)), rib=9); sponge('spoC', 10, .44, .055, col=((.70, .10, 205), (.92, .05, 190)), rib=13)
    parasol('parA', 3); parasol('parB', 1, .42, .60, col=((.80, .085, 10), (.95, .04, 40)), pol=700); parasol('parC', 4, .24, .32, col=((.74, .09, 160), (.94, .05, 130)))
    anemone('aneA'); anemone('aneB', .13, ((8, .28, .6), (13, .55, .9), (18, .95, 1.)), .13, .0155, col=((.80, .11, 80), (.95, .05, 100))); anemone('aneC', .18, col=((.68, .12, 300), (.94, .05, 340))); anemone('aneD', .15, L=.14, r=.016, col=((.74, .10, 185), (.95, .045, 150)))
    lily('lilyA', .75); lily('lilyB', .95, 14, .40, 22, ((.68, .15, 5), (.94, .06, 40)), 2); lily('lilyC', .55, 10, .30, 18, ((.66, .12, 300), (.93, .05, 320)), 3)
    rhodo('rhoA'); rhodo('rhoB', .055, 4, 90, ((.70, .11, 325), (.92, .05, 350))); rhodo('rhoC', .085, 4, 40, ((.74, .12, 30), (.93, .05, 55)))
    grapes('graA'); grapes('graB', 7, .20, .0125, ((.72, .10, 165), (.93, .07, 140)))
    moss('mosA'); moss('mosB', .26, .15, 2200, ((.66, .08, 168), (.87, .085, 145))); moss('mosC', .16, .14, 1500, ((.68, .095, 130), (.89, .11, 112)))
    daisies('daiA'); daisies('daiB', col=((.80, .10, 78), (.95, .05, 95)), eye=(.74, .13, 45)); daisies('daiC', col=((.68, .115, 295), (.92, .05, 310)), eye=(.92, .09, 95)); daisies('daiD', .26, .046, 7, ((.88, .045, 350), (.95, .02, 60)), (.80, .13, 60))
    bubbles('bubA'); bubbles('bubB', .18, .030, 100, ((.84, .06, 20), (.95, .03, 50)))
    topiary('topA'); topiary('topB', ((1.55, .26), (1.05, .34)), .040, 900, ((.72, .115, 60), (.95, .05, 90))); topiary('topC', ((1.6, .46),), .055, 1900, ((.66, .125, 310), (.94, .045, 340)))
    hedge('hedA'); hedge('hedB', .60, .28, .30, 900, ((.66, .13, 355), (.92, .055, 20)))
    ribbon('ribA'); ribbon('ribB', 12, .36, .036, ((.56, .10, 175), (.82, .10, 150)))
    staghorn('stagN', 1.0, .0062, 6, 3, .033, ((.72, .15, 16), (.95, .045, 50)), bump=.0019); fingers('puff', .26, 34, (.12, .20), (.030, .040), .0125, 1.15, ((.85, .050, 30), (.95, .022, 60)), 1.0)
    rock('rocA', .60, .70, 6); rock('rocB', .75, .55, 6, ((.68, .05, 300), (.86, .04, 50))); rock('rocC', .45, .95, 6, ((.70, .05, 350), (.87, .045, 60))); rock('pebA', .12, .6, 4); rock('pebB', .09, .7, 4, ((.76, .04, 40), (.90, .03, 70)))
if __name__ == '__main__': t = time.time(); grow(); print('種', len(REG), sum(prims(q['file'])[0] for s in REG.values() for q in s) / 1e6, 'M', time.time() - t)

"""S3 珊瑚庭園の生成器：種(species)→造作(build)→骨格(plan)→床・擁壁・階段・花壇・植え込み・礁・生き物→ cache/s3.json。
 python3 world/s3_garden/gen.py  の一発でまっさらから同じ物が出来る（S3_KEEP=1 で部品だけ使い回し）"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import time; T00 = time.time()
from build import *
grow(); build(); bigtree('treeA', 7.6, 5); bigtree('treeB', 6.4, 5, ((.80, .05, 320), (.93, .03, 340)))
from plan import *
import plan
b = Bag('s3', '珊瑚庭園'); [b.mat(k, **v) for k, v in S3M.items()]; [b.part(k, *v) for k, v in REG.items()]
rg = np.random.default_rng(3); MARK = []
def mark(sec, kind, name, p, note=''): MARK.append((sec, kind, name, [round(float(np.ravel(v)[0]), 2) for v in p], note))
def lap(s): print(f'{time.time() - T00:6.1f}s {s}', flush=True)
adj = lambda c: (c[0] + (.90 - c[0]) * .10, c[1] * .84, c[2])
def tint(name, c, n=1, j=1.0):
    """素地の色 BASE[name] を目標の色 c へ寄せる倍率（株ごとの揺らぎつき）"""
    a = adj(BASE[name]); q = lch(np.clip(c[0] + rg.normal(0, .022 * j, n), .3, .93), np.maximum(c[1] * .70 * (1 + rg.normal(0, .10 * j, n)), .014), c[2] + rg.normal(0, 6 * j, n)); return np.clip(q / lch(*a), .40, 1.6)
def put(name, x, z, s=1.0, yaw=None, y=None, c=None, sink=.03, up=None, j=1.0):
    """床の上へ置く。sink=沈める深さ（倍率に比例）"""
    x, z = np.atleast_1d(np.asarray(x, float)), np.atleast_1d(np.asarray(z, float)); n = len(x)
    if not n: return
    y = fh(x, z) if y is None else np.broadcast_to(y, (n,)); s = np.broadcast_to(s, (n,)); yaw = rg.uniform(0, 360, n) if yaw is None else np.broadcast_to(yaw, (n,)); b.put(name, TRSn(np.stack([x, y - sink * s, z], 1), yaw, s, up), None if c is None else tint(name, c, n, j) if len(c) == 3 and np.ndim(c[0]) == 0 else c)
# ================================================================ 床
SOIL = [(.810, .062, 28), (.800, .050, 72), (.800, .052, 318), (.760, .062, 172), (.770, .070, 128), (.700, .085, 146), (.800, .066, 12)]
SEA = np.array([.79, .455, .455])                                                                    # 他区画（S6）の海底の砂の色。敷地の縁はこの色へ溶かす
def grade(P):
    """段の庭の奥ほど暗く冷たく（全景で、明るい参道・白い街との間に一段沈んだ層を作る）。3a と外縁・礁はそのまま"""
    P = np.asarray(P, float).reshape(-1, 3); u = P[:, 0] - px(P[:, 2]); k = ss(21, 46, np.hypot(P[:, 0] + 2.6, P[:, 2] - 9.2)) * ss(66, 58, u) * ss(-60, -50, P[:, 2]); return 1 - k[:, None] * (1 - np.array([.66, .71, .80]))
def clear_ring(n, M):
    """門の輪の中（全景の画素 x=950〜1010）に頭を出す仕立て木だけ抜く。輪の奥に東屋の屋根が一つ見える"""
    if not n.startswith('top'): return np.ones(len(M), bool)
    c = CAMS['wide']; P0 = np.array(c['pos'], float); F = norm(np.array(c['look'], float) - P0); R = norm(np.cross(F, [0, 1, 0])); d = (M[:, :, 3] - P0) @ F; x = 600 + 375 / np.tan(np.radians(c['fov']) / 2) * ((M[:, :, 3] - P0) @ R) / np.maximum(d, 1); return ~((d > 25) & (d < 58) & (x > 950) & (x < 1010))
def gsv(g, name, *a, **k):
    for i, P in enumerate(g.V): g.K[i] = g.K[i] * grade(P)
    return g.save(name, *a, **k)
def mix(a, b, w): return a * (1 - w[:, None]) + b * w[:, None]
def floors():
    for k in range(5):
        z = np.concatenate([np.arange(20, 8, -.13), np.arange(8, -10, -.055), np.arange(-10, -52.3, -.13)]) if k == 0 else np.arange(20, -52.3, -(.10 if k < 3 else .14)); m = 200 if k == 0 else 136 if k < 3 else 96 if k == 3 else 270; s = np.linspace(0, 1, m); a = np.full(len(z), 4.6) if k == 0 else uw(k - 1, z) + .06; e = uw(k, z) - .06 if k < 4 else np.full(len(z), 82.); u = a[:, None] + (e - a)[:, None] * s[None]; Z = np.repeat(z[:, None], m, 1); X = u + px(Z); Y = fh(X, Z, k); P = np.stack([X, Y, Z], -1).reshape(-1, 3); I = tri_grid(len(z), m)
        E = samp('E', u, Z).ravel(); B = samp('B', u, Z, 0).ravel().astype(int); c = np.array([SOIL[RECIPE.get(int(q), (1,))[0]] for q in range(G['n'] + 1)])[B]; t = ss(.02, .22, E); L0, C0, h0 = .862, .040, 64; n = fbm(P, 1.6, 4, 9); lf = np.clip(lift(u, Z).ravel() * 1.15 - .1 + .35 * n, 0, 1); I = I if normals(P, I)[:, 1].mean() > 0 else I[:, ::-1]; Ny = normals(P, I)[:, 1]; D = samp('D', u, Z).ravel(); V = samp('V', u, Z).ravel(); _, ra, rf = [q.ravel() for q in rip(u, Z)]; ur = u.ravel()
        q0 = lch(.84 + (L0 - .84) * lf + .03 * n, C0, 48 + (h0 - 48) * lf); q0 = mix(q0, lch(np.clip(.79 + .05 * n, .6, .9), .058, 345), ss(.0, .20, fbm(P, .24, 3, 95)) * .55); q0 = q0 * (1 - ss(.1, -1.0, ra)[:, None] * [.24, .30, .25])                    # 湿った藤色の砂の斑、砂紋の谷の濃い色
        q0 = mix(q0, lch(np.clip(.75 + .10 * fbm(P, 5, 2, 96), .5, .9), .075, 26), ss(-.42, -.02, D) * (E <= .02) * (.25 + .75 * ss(-.12, .12, fbm(P, .6, 2, 97))) * .75); q0 = mix(q0, lch(np.full(len(P), .72), .055, 38), ss(.03, -.03, V) * .8)            # 縁に寄った貝の砂、敷石の目地
        if k == 4: sc = sea(X, Z)[1].reshape(-1, 3); v_ = bankv(u, Z).ravel(); q0 = mix(q0, blend((.68, .065, 335), (.84, .050, 35), .5 + 1.3 * fbm(P * [.4, 3.2, .4], 1., 3, 98)), ss(.93, .74, Ny) * ss(-.05, .1, v_) * np.maximum(ss(1.5, 1.0, v_), led(u, Z)[1].ravel())); se = np.maximum(ss(.55, 1.35, v_ + 1.1 * fbm(P, .4, 3, 99)) * (1 - .85 * led(u, Z)[1].ravel() * ss(.95, .78, Ny)), ss(17, 19.5, Z.ravel()))
        else: sc = np.where((Z.ravel() > 15)[:, None], sea(X, Z)[1].reshape(-1, 3), SEA * (1 + .25 * n[:, None])); se = ss(17, 19.5, Z.ravel()) * ss(6, 9, ur)
        so = lch(np.clip(c[:, 0] + .09 * n, .3, .93), c[:, 1] * (1 + .5 * fbm(P, 2.6, 3, 14)), c[:, 2] + 22 * fbm(P, .7, 2, 4)); so = mix(so, lch(np.clip(c[:, 0] - .10 + .06 * n, .3, .9), c[:, 1] * 1.15, c[:, 2] + 34), ss(-.02, .14, fbm(P, 1.0, 3, 94)) * .8); so = so * (1 - ss(.1, -1.0, rf)[:, None] * [.30, .36, .30])        # 花壇の土：二色の斑と鋤き目
        g_ = grade(P); Q = mix(mix(q0, so, t) * g_, sc, se); b.obj(Geo().add((P, I), 'sand', Q).save(f's3_floor{k}', smooth=True))
    x = np.arange(9.5, 81, .20); z = np.concatenate([np.arange(-49.95, -78, -.17), np.arange(-78, -95.1, -.30)]); Z, U = np.meshgrid(z, x - 4.5, indexing='ij'); X = U + px(Z); Y = reef_y(X, Z); P = np.stack([X, Y, Z], -1).reshape(-1, 3); I = tri_grid(len(z), len(x)); I = I if normals(P, I)[:, 1].mean() > 0 else I[:, ::-1]; N = normals(P, I); n = fbm(P, .55, 4, 9); q = ss(.86, .66, N[:, 1] + .18 * n) ; ed = ss(6.0, 11.0, U.ravel() + 5 * fbm(P, .35, 3, 13)); q = q * ed; a = ss(-.05, .35, fbm(P, .62, 4, 12)) * ss(-.1, .1, fbm(P, .16, 2, 15)) * .75 * ed; L = .84 + .05 * n; C = lch(L, .036, 48) * (1 - q[:, None]) + blend((.74, .055, 330), (.86, .045, 30), .5 + 1.2 * n) * q[:, None]; C = C * (1 - .55 * a[:, None]) + blend((.72, .10, 350), (.70, .085, 160), ss(-.1, .1, fbm(P, .13, 2, 44))) * (.55 * a[:, None]); se = np.maximum(ss(59, 69, U.ravel() + 13 * fbm(P, .17, 3, 97) + 3 * n), ss(-84, -92, Z.ravel() + 5 * n)); C = mix(C, np.where((U.ravel() > 50)[:, None], sea(X, Z)[1].reshape(-1, 3), SEA * (1 + .3 * n[:, None])), se); b.obj(Geo().add((P, I), 'sand', C).save('s3_reef', smooth=True))
# ================================================================ 擁壁・欄干・階段
def curve(k, z0=20.4, z1=-52.4):
    z = np.arange(z0, z1, -.02); u = uw(k, z); P = np.stack([u + px(z), 0 * z, z], 1); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); s = np.arange(0, L[-1], .10); Q = np.stack([np.interp(s, L, P[:, i]) for i in range(3)], 1); Q[:, 0] = gaussian_filter(Q[:, 0], 1.0, mode='nearest'); return Q, s
def walls():
    core = Geo(); trim = Geo()
    for k in range(4):
        Q, s = curve(k); T = norm(np.gradient(Q, axis=0)); N = np.stack([-T[:, 2], 0 * s, T[:, 0]], 1); n = len(s); zz = Q[:, 2]; top = level(k, zz) + .06; O = Q + N * 1.2; low = np.minimum(ground(O[:, 0], O[:, 2]), ground(Q[:, 0], Q[:, 2])) - .5
        sec = [(-.42, top - .01), (-.42, low), (0, low), (0, top - .01)]; P = np.stack([Q + N * o + np.array([0, 1, 0]) * y[:, None] for o, y in sec], 1).reshape(-1, 3); core.add((P, tri_grid(n, 4, False, True)), 'chalk', tone(P, (.80, .036, 40), .03, .008, 8, 1.5))
        gaps = [zo for zo, _ in STAIR[k]]; go = np.min([np.abs(zz - g) for g in gaps], 0) > 1.12; seg = np.split(np.arange(n), np.nonzero(np.diff(go.astype(int)))[0] + 1); pr = np.array([(-.46, -.02), (.06, -.05), (.10, -.01), (.13, .03), (.13, .08), (.10, .12), (-.46, .12)])
        for q in seg:
            if not go[q[0]] or len(q) < 6: continue
            C = Q[q] + np.array([0, 1, 0]) * top[q][:, None]; P, I = sweep(C[::2] if len(q) > 12 else C, pr); trim.add((P, I), 'pearl', tone(P, TRIM, .025, .006, 6, 1.2)); R = np.array([(-.10, 0), (.10, 0), (.125, .03), (.11, .075), (.05, .10), (-.05, .10), (-.11, .075), (-.125, .03)]); C2 = C - N[q] * .17; P, I = sweep((C2 + [0, .69, 0])[::2] if len(q) > 12 else C2 + [0, .69, 0], R); trim.add((P, I), 'pearl', tone(P, TRIM, .02, .005, 6, 1.2))
            S = along(C2 + [0, .12, 0], .265); br = k == 0 and q[0] > 0; H = np.array([np.r_[x.o, np.degrees(np.arctan2(x.R[0, 2], x.R[2, 2]))] for x in S]); keep = np.ones(len(H), bool)
            if k == 0 and abs(zz[q].mean() + 5) < 14: i = np.argmin(np.abs(H[:, 2] + 4.5)); keep[i:i + 3] = False; mark('3b', '痕跡', '欠けた欄干（三本抜け、下に落ちて割れている）', H[i + 1, :3]); FALL.append(H[i + 1, :3])
            b.put('balu', TRSn(H[keep, :3], H[keep, 3], (1.05, .985, 1.05) * np.ones((keep.sum(), 3))))
            ln = len(q) * .10; m = max(1, int(round(ln / 3.3)))
            for j in range(m + 1):                                                                        # 親柱：真珠・鉢・燈を交互に
                i = q[min(int(j * (len(q) - 1) / m), len(q) - 1)]; c = Q[i] - N[i] * .17; y = top[i] + .10; yaw = np.degrees(np.arctan2(N[i, 0], N[i, 2])); P, I = box(.36, .74, .36, .03); trim.add((P, I), 'pearl', (.905, .028, 60), M=TRS([c[0], y, c[2]], yaw)); P, I = box(.44, .07, .44, .02); trim.add((P, I), 'pearl', TRIM, M=TRS([c[0], y + .74, c[2]], yaw)); w = (j + k) % 4 if 0 < j < m else 1; Y = y + .81
                if w == 0: b.put('urn', TRS([c[0], Y - .01, c[2]], yaw, .52), lch(.93, .03, 40 + 80 * k)); POTS.append((c[0], Y + .39, c[2], .52))
                elif w == 2 and j % 8 == 2: b.put('lamp', TRS([c[0], Y - .02, c[2]], yaw, .62))
                else: b.put('pearl', TRS([c[0], Y + .145, c[2]], 0, .155), lch(.92, .035, [40, 330, 80, 200][j % 4]))
        # 石積み：段ごとに長さを抽選（grammar の split と同じ割り方）
        for r in range(12):
            t = rg.uniform(0, .5)
            while t < s[-1] - .4:
                L = rg.choice([.38, .52, .66, .84], p=[.25, .35, .28, .12]); i = min(int((t + L / 2) / .10), n - 1); h = .285; y = top[i] - .10 - (r + .5) * h
                if y > low[i] - .1 and go[i]: b.put(f'stone{rg.integers(5)}', np.c_[np.stack([T[i] * (L * 1.0), [0, h * .985, 0], N[i] * .26 * rg.uniform(.85, 1.2)], 1), Q[i] + [0, y, 0] + N[i] * .0], np.clip(lch(.93 + rg.normal(0, .022), .014, rg.choice([50, 30, 80, 330], p=[.5, .25, .2, .05])) / .84, .5, 1.25))
                t += L
        for i in range(20, n - 20, 42):                                                                    # 付け柱と帆立の飾り
            if not go[i] or top[i] - low[i] < 2.2: continue
            yaw = np.degrees(np.arctan2(N[i, 0], N[i, 2])); P, I = box(.40, top[i] - low[i] - .02, .36, .03); trim.add((P, I), 'pearl', tone(P, (.895, .032, 55), .02, .006, 6, 1.5), M=TRS([Q[i, 0], low[i], Q[i, 2]], yaw)); b.put('scal', np.c_[rot([0, 1, 0], yaw) * .34, Q[i] + N[i] * .17 + [0, top[i] - .62, 0]]); j = i + 21
            if j < n and go[j] and top[j] - low[j] > 2.2: yj = np.degrees(np.arctan2(N[j, 0], N[j, 2])); b.put(['scal', 'scalB', 'scalC'][(i // 42) % 3], np.c_[rot([0, 1, 0], yj) * .74, Q[j] + N[j] * .10 + [0, top[j] - 1.70, 0]])
    b.obj(gsv(core, 's3_walls', 30)); b.obj(gsv(trim, 's3_trim', 34))
STEPS = {}
def stairs():
    """曲がり階段：四分の一の弧。踏み面は中央が擦り減り、両脇に欄干"""
    g = Geo()
    for k in range(4):
        for zo, s in STAIR[k]:
            ox = float(uw(k, zo) + px(zo)); y1 = float(level(k, zo)) + .11; a1 = np.pi / 2; e = np.array([ox + RS, zo + s * RS]); y0 = float(fh(e[0], e[1] + s * .5, k + 1)); n = int(round((y1 - y0) / .165)); ri = (y1 - y0) / n; f0 = .06; C = np.array([ox, 0, zo + s * RS]); pos = lambda r, a: np.stack([ox + r * np.sin(a), 0 * a, zo + s * (RS - r * np.cos(a))], -1); L = []
            V, I = box(1.0, .5, 2.24, .03); g.add((V, I), 'pearl', TRIM, M=TRS([ox - .32, y1 - .5, zo]))
            for i in range(n - 1):
                a, q = f0 + (a1 - f0) * i / (n - 1), f0 + (a1 - f0) * (i + 1) / (n - 1); y = y1 - (i + 1) * ri; r = np.linspace(RS - WS / 2, RS + WS / 2, 15); A = np.array([a - .012, a - .006, (a + q) / 2, q + .004, q + .012]); R, F = np.meshgrid(r, A, indexing='ij'); dip = -.016 * np.exp(-((R - RS) / .42) ** 2) * ss(a, q, F); Y = y + dip - np.array([.4, 0, 0, 0, .018])[None]; P = pos(R, F); P[..., 1] = Y; nr, na = 15, 5; top = P.reshape(-1, 3); bot = top.copy(); bot[:, 1] = y0 - .45; idx = np.arange(75).reshape(15, 5); lp = np.concatenate([idx[:, 0], idx[-1, 1:], idx[::-1, -1][1:], idx[0, ::-1][1:]]); J = np.concatenate([tri_grid(15, 5), np.stack([lp[:-1], lp[1:], lp[1:] + 75], 1), np.stack([lp[:-1], lp[1:] + 75, lp[:-1] + 75], 1)]); PP = np.concatenate([top, bot]); 
                if normals(top, tri_grid(15, 5))[:, 1].mean() < 0: J = J[:, ::-1]
                g.add((PP, J), 'pearl' if i % 2 else 'tile', tone(PP, (.89, .034, 55) if i % 2 else (.87, .046, 25), .02, .005, 6, 2)); L.append((np.r_[pos(RS, (a + q) / 2)[[0, 2]], y], (a + q) / 2))
            STEPS[(k, zo)] = L; am = np.linspace(-.02, a1 + .02, 40); ym = np.interp(am, [0, f0, a1], [y1, y1 - .10, y0 + ri * .8])
            for r, sd in ((RS - WS / 2 - .11, 1), (RS + WS / 2 + .11, -1)):
                X = pos(np.full(40, r), am); X[:, 1] = ym; pr = np.array([(-.11, -3.2), (.11, -3.2), (.11, .20), (.15, .23), (.15, .28), (-.15, .28), (-.15, .23), (-.11, .20)]); P, I = sweep(X, pr); P[:, 1] = np.maximum(P[:, 1], y0 - .45); g.add((P, I), 'pearl', tone(P, TRIM, .02, .005, 6, 1.5)); P, I = sweep(X + [0, .84, 0], np.array([(-.09, 0), (.09, 0), (.11, .04), (.06, .09), (-.06, .09), (-.11, .04)])); g.add((P, I), 'pearl', tone(P, TRIM, .02, .005, 6, 1.5)); 
                if sd < 0:
                    Yb = np.full(40, y0 + .02); m_ = X[:, 1] - Yb > .30; Pb = np.c_[X[:, 0], Yb, X[:, 2]][m_]; V, J = sweep(Pb, np.array([(-.17, -.5), (.17, -.5), (.17, .16), (.13, .21), (-.13, .21), (-.17, .16)])); g.add((V, J), 'pearl', tone(V, WARM, .02, .006, 6, 1.5)); V, J = sweep(X + [0, .02, 0], np.array([(-.135, 0), (.135, 0), (.15, .03), (.135, .06), (-.135, .06), (-.15, .03)])); g.add((V, J), 'pearl', (.87, .06, 22))
                    for i_ in (3, 9, 15, 21, 26): t_ = am[i_]; hh = X[i_, 1] - y0 - .25; o_ = pos(np.array([r + .11]), np.array([t_]))[0]; nr_ = norm(o_ - C - [0, 0, 0]); (hh > .45) and b.put(['scal', 'scalB', 'scalC'][i_ % 3], np.c_[rot([0, 1, 0], np.degrees(np.arctan2(nr_[0], nr_[2]))) * min(.62, hh * .42), [o_[0], y0 + .25 + hh * .16, o_[2]]])
                S = along(X + [0, .27, 0], .27); b.put('balu', np.array([TRS(q.o, np.degrees(np.arctan2(q.R[0, 2], q.R[2, 2])), (1, 1.0, 1)) for q in S]))
                for i, e_ in ((0, 0), (-1, 1)):
                    c = X[i] + ((X[-1] - X[-2]) * 3 if e_ else -(X[1] - X[0]) * .5); P, I = box(.38, 1.0 + .5, .38, .03); g.add((P, I), 'pearl', (.905, .028, 60), M=TRS([c[0], c[1] - .5 + .0, c[2]])); P, I = box(.46, .07, .46, .02); g.add((P, I), 'pearl', TRIM, M=TRS([c[0], c[1] + 1.0, c[2]]))
                    if e_ and k == 0: b.put('horseS', TRS([c[0], c[1] + 1.06, c[2]], 0 if s > 0 else 180 * 0 + 20, 1.05))
                    elif e_: b.put('pearl', TRS([c[0], c[1] + 1.26, c[2]], 0, .21))
                    else: b.put('urn', TRS([c[0], c[1] + 1.06, c[2]], 0, .5)); POTS.append((c[0], c[1] + 1.45, c[2], .5))
    b.obj(gsv(g, 's3_stairs', 32))
FALL, POTS = [], []
# ================================================================ 花壇の縁石
def curbs():
    g = Geo()
    for Q, closed in iso(gaussian_filter((G['E'] > 0).astype(float), 1.1), .5):
        u, z = UL + Q[:, 0] * CELLR, ZL + Q[:, 1] * CELLR; X = np.stack([u + px(z), 0 * u, z], 1); L = np.linalg.norm(np.diff(X, axis=0), axis=1).sum()
        if L < 2: continue
        n = max(int(L / .16), 12); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(X, axis=0), axis=1))]); v = np.linspace(0, L, n + 1)[:-1] if closed else np.linspace(0, L, n); X = np.stack([np.interp(v, s, X[:, i]) for i in range(3)], 1)
        for i in (0, 2): X[:, i] = gaussian_filter(X[:, i], 1.6, mode='wrap' if closed else 'nearest')
        X[:, 1] = fh(X[:, 0], X[:, 2]); a = np.arange(9) / 9 * 2 * np.pi; P, I = sweep(X + [0, .035, 0], np.stack([.085 * np.cos(a), .085 * np.sin(a)], 1) * [1, 1.0], closed=closed); k = int(B_at(X)); c = [(.90, .034, 40), (.90, .030, 70), (.89, .034, 330), (.89, .034, 100)][k % 4]; g.add((P, I), 'pearl', tone(P, c, .03, .008, 8, 1.2)); near = X[:, 2] > -99; S = along(np.concatenate([X, X[:1]]) if closed else X, .50); sg = np.array([(q.o, q.R[:, 2], q.R[:, 0]) for q in S]); o, t, r = sg[:, 0], sg[:, 1], sg[:, 2]; y = np.degrees(np.arctan2(r[:, 0], r[:, 2])); e = samp('E', o[:, 0] + r[:, 0] * .3 - px(o[:, 2] + r[:, 2] * .3), o[:, 2] + r[:, 2] * .3) > samp('E', o[:, 0] - r[:, 0] * .3 - px(o[:, 2] - r[:, 2] * .3), o[:, 2] - r[:, 2] * .3); y = np.where(e, y + 180, y); nm = ['scalB', 'scalC', 'scalD', 'scalB'][k % 4]   # 貝は小径の側を向く
        M = np.array([np.c_[rot([0, 1, 0], yy) @ rot([1, 0, 0], -14) * .175, oo + [0, .02, 0]] for yy, oo in zip(y, o)]); w = rg.random(len(M)) > .05; b.put(nm, M[w]); m = (o + np.roll(o, -1, 0)) / 2; m = m[np.linalg.norm(o - np.roll(o, -1, 0), axis=1) < 1]; b.put('pearl', TRSn(m + [0, .125, 0], 0, .052), lch(.92, .035, 40 + 70 * (k % 4)))
    b.obj(gsv(g, 's3_curbs', smooth=True))
def pave():
    """不ぞろいの敷石：場 V の内側へ点を撒き、ボロノイの升を縮めて角を丸め、面取りした石にする。擦り減った所は石が抜けて砂がのぞく"""
    from scipy.spatial import Voronoi
    g = Geo(); r = np.random.default_rng(63); X = poisson([4, -52], [52, 19.5], lambda x, z: .25 + .13 * ss(-.2, .3, fbm(np.stack([x, 0 * x, z], 1), .8, 2, 64)), 120000, 63, lambda x, z: (samp('V', x - px(z), z) < .25) * (x - px(z) > 5.6)); vo = Voronoi(X); v0 = samp('V', X[:, 0] - px(X[:, 1]), X[:, 1]); wear = fbm(np.c_[X[:, 0], 0 * v0, X[:, 1]], .55, 3, 65); n = 0; PAL = [(.86, .055, 22), (.89, .038, 72), (.82, .055, 330), (.84, .034, 215), (.86, .050, 48), (.85, .042, 160)]
    pi = fbm(np.c_[X[:, 0], 0 * v0, X[:, 1]], .5, 2, 66)
    for i in np.nonzero(v0 < .02)[0]:
        q = vo.regions[vo.point_region[i]]
        if -1 in q or len(q) < 4 or wear[i] + r.normal(0, .05) > .33: continue
        A = vo.vertices[q]; c = A.mean(0); d = A - c; L = np.linalg.norm(d, axis=1)
        if L.max() > .62 or L.max() < .08 or (samp('E', A[:, 0] - px(A[:, 1]), A[:, 1]) > .0).any(): continue
        A = c + d * np.maximum(1 - .020 / L, .2)[:, None]
        for _ in range(2 if dist([c[0], 0, c[1]]) < 34 else 1): A = np.stack([A * .84 + np.roll(A, -1, 0) * .16, A * .16 + np.roll(A, -1, 0) * .84], 1).reshape(-1, 2)
        m = len(A); d = A - c; L = np.linalg.norm(d, axis=1)[:, None]; y = float(fh(c[0], c[1])); tl = r.normal(0, .012, 2); h = .020 + r.uniform(-.006, .010); T = np.array([(1, -.06, 0), (1, h - .014, 0), (1, h, .016)]); P = np.concatenate([np.c_[c[0] + (d * (1 - o / L))[:, 0], y + dy + (d @ tl), c[1] + (d * (1 - o / L))[:, 1]] for _, dy, o in T] + [[[c[0], y + h + .006, c[1]]]]); j = np.arange(m); k = (j + 1) % m; I = np.concatenate([np.stack([j + a * m, k + a * m, k + (a + 1) * m, j + a * m, k + (a + 1) * m, j + (a + 1) * m], 1).reshape(-1, 3) for a in (0, 1)] + [np.stack([j + 2 * m, k + 2 * m, 0 * j + 3 * m], 1)]); I = I if normals(P, I)[-1, 1] > 0 else I[:, ::-1]; a = PAL[int(np.clip((pi[i] + .5) * 6 + r.normal(0, 1.1), 0, 5))]; g.add((P, I), 'tile', tone(P, (a[0] + r.normal(0, .022), a[1], a[2] + r.normal(0, 8)), .02, .006, 6, 5)); n += 1
    b.count('敷石', n); b.obj(gsv(g, 's3_pave', smooth=True))
def B_at(X): u = X[:, 0] - px(X[:, 2]); v = [int(samp('B', u[i:i + 1] + d, X[i:i + 1, 2] + e, 0)[0]) for i in range(0, len(X), max(1, len(X) // 6)) for d, e in ((.4, 0), (-.4, 0), (0, .4), (0, -.4))]; v = [q for q in v if q]; return max(set(v), key=v.count) if v else 0
# ================================================================ 花壇の配合（素地の色, 高い種, 中の種, 低い種, 色の家系, 混み具合）
ROS, APR, LEM, LIL, AQ, MIN, CRI, CRM, SKY, FUC = (.74, .14, 8), (.78, .125, 48), (.86, .115, 88), (.70, .115, 305), (.76, .095, 200), (.76, .095, 160), (.66, .165, 20), (.89, .05, 70), (.74, .095, 240), (.70, .145, 345)
MIX = dict(薔薇園=(6, ['topA', 'topB'], ['roseA', 'roseB', 'roseC', 'roseA'], ['daiA', 'daiD', 'rhoA', 'aneA'], [ROS, CRM, APR, FUC], (.55, 1.0, .9)), 枝の森=(1, ['stagA', 'stagC', 'stagA'], ['stagS', 'fingA', 'clubA'], ['mosA', 'graA', 'daiB', 'rhoC'], [CRI, APR, ROS, LEM], (.9, .8, .7)), 海綿の谷=(2, ['spoB', 'spoA'], ['spoA', 'spoC', 'bubA', 'parC'], ['aneC', 'aneD', 'rhoB', 'graB'], [LIL, LEM, AQ, SKY], (.8, .9, .8)),
 卓の茂み=(3, ['tabA', 'tabB', 'tabC'], ['brainA', 'brainB', 'fingC', 'brainC'], ['mosB', 'daiC', 'graA', 'rhoB'], [LIL, AQ, APR, MIN], (.8, .8, .7)), 海の花野=(4, ['lilyA', 'lilyB', 'lilyC', 'lilyB'], ['parA', 'parB', 'ribB', 'lilyC'], ['daiB', 'daiA', 'mosC', 'daiD'], [LEM, ROS, LIL, CRM], (1.0, .7, 1.0)), 苔の庭=(5, ['topC'], ['brainB', 'rocB', 'parB'], ['mosA', 'mosB', 'mosC', 'mosA'], [MIN, LIL, CRM, MIN], (.18, .22, 1.0)), 扇の垣=(0, ['fanA', 'fanC', 'fanB'], ['clubB', 'clubA', 'fingB'], ['aneA', 'aneB', 'daiA', 'rhoA'], [CRI, FUC, LEM, LIL], (.9, .8, .8)))
RAD = dict(stagN=.55, topA=.42, topB=.42, topC=.5, stagA=.55, stagB=.45, stagC=.5, tabA=.95, tabB=.85, tabC=.95, lilyA=.30, lilyB=.38, lilyC=.30, fanA=.75, fanB=.8, fanC=.6, spoB=.24, roseA=.5, roseB=.46, roseC=.42, stagS=.30, fingA=.50, fingB=.42, fingC=.52, clubA=.42, clubB=.42, spoA=.24, spoC=.24, bubA=.24, parA=.55, parB=.42, parC=.45, brainA=.43, brainB=.37, brainC=.47, ribB=.14, rocB=.6, daiA=.30, daiB=.30, daiC=.30, daiD=.26, rhoA=.09, rhoB=.08, rhoC=.10, aneA=.30, aneB=.24, aneC=.32, aneD=.26, mosA=.33, mosB=.26, mosC=.17, graA=.12, graB=.11)
FILL = {0: ['daiA', 'rhoA', 'mosC', 'aneB'], 1: ['mosC', 'graA', 'daiB', 'rhoC'], 2: ['rhoB', 'graB', 'daiC', 'aneD'], 3: ['mosC', 'graA', 'daiC', 'rhoB'], 4: ['ribB', 'daiB', 'mosC', 'daiD'], 5: ['mosC', 'mosA', 'graA', 'mosB'], 6: ['daiD', 'rhoA', 'mosC', 'daiA']}
RECIPE = {}
def recipes():
    """花壇ごとの配合：段の性格＋隣と被らない抽選"""
    nm = list(MIX); cz = {}; r = np.random.default_rng(12); pref = {0: ['薔薇園', '枝の森', '海の花野', '海綿の谷', '扇の垣'], 1: ['扇の垣', '薔薇園', '海綿の谷', '卓の茂み', '苔の庭'], 2: ['海の花野', '薔薇園', '枝の森', '苔の庭', '海綿の谷', '扇の垣'], 3: ['苔の庭', '卓の茂み', '枝の森', '海の花野', '海綿の谷'], 4: ['海の花野', '卓の茂み', '苔の庭', '枝の森']}
    for q in range(1, G['n'] + 1):
        m = G['B'] == q
        if not m.any(): continue
        c = np.array([G['U'][m].mean(), G['Z'][m].mean()]); k = int(np.median(G['T'][m])); near = sorted(cz, key=lambda j: np.hypot(*(cz[j][0] - c)))[:2]; ok = [n for n in pref[k] if n not in [cz[j][1] for j in near]] or nm; n = ok[r.integers(len(ok))]
        if m[int((7 - UL) / CELLR), int((-4 - ZL) / CELLR)]: n = '枝の森'
        cz[q] = (c, n, k); RECIPE[q] = (MIX[n][0], n, k, c, G['area'][q], int(r.integers(4)))
def planting():
    """大→中→小。種の選び方は株の群れになるよう、種ごとの濃淡の場の勝者で決める"""
    done = [];
    def free(X, R, f=.80):
        ok = np.ones(len(X), bool)
        for Y, S in done:
            if len(Y):
                T = cKDTree(X)
                for i, l in enumerate(T.query_ball_point(Y, S * f + R.max() * f)):
                    if l: l = np.array(l); d = np.hypot(*(X[l] - Y[i]).T); ok[l[d < (S[i] + R[l]) * f]] = False
        return ok
    done.append((np.array([[c[0] + px(c[1]), c[1]] for c, r in KEEPOUT]), np.array([r for c, r in KEEPOUT])))
    for lay, (r0, e0, e1, n) in enumerate(((1.02, .75, 9, 9000), (.60, .38, 9, 26000), (.30, .14, 9, 60000), (.12, .08, 9, 90000))):
        i, j = np.nonzero(G['E'] > e0); w = rg.integers(len(i), size=n); u, z = UL + (i[w] + rg.random(n)) * CELLR, ZL + (j[w] + rg.random(n)) * CELLR; q = G['B'][i[w], j[w]]; e = G['E'][i[w], j[w]]; X = np.stack([u + px(z), z], 1); P = np.stack([X[:, 0], 0 * z, X[:, 1]], 1); names = np.empty(n, object); col = np.zeros((n, 3)); R = np.zeros(n); dens = np.zeros(n); sc = rg.lognormal(0, .16, n)
        for bq, (soil, nm, k, c, ar, sh) in RECIPE.items():
            m = q == bq; L = MIX[nm][1 + lay] if lay < 3 else FILL[MIX[nm][0]]; F = np.stack([fbm(P[m] + 31 * t, .42 if lay < 2 else .6, 2, 40 + t + 7 * lay) for t in range(len(L))], 1); a = np.argmax(F + rg.normal(0, .03, F.shape), 1); names[m] = np.array(L, object)[a]; fam = MIX[nm][4]; f = fbm(P[m], .34, 2, 77 + lay); ci = np.clip(np.digitize(f, [-.13, .10, .24]) + 0, 0, 3); ci = (ci + (sh if lay == 1 else 0)) % 4 if nm != '苔の庭' else ci; col[m] = np.array(fam)[ci]; dens[m] = (MIX[nm][5][lay] if lay < 3 else .62 * min(MIX[nm][5][2], 1)) * (.55 + .9 * ss(-.25, .2, fbm(P[m], .55, 3, 90 + lay)))
        R = np.array([RAD[a] for a in names]) * sc; sc = sc * (.42 if lay == 3 else 1); h = np.where(u < 8, .72, 1.0) if lay == 0 else 1.0; R = R * h; sc = sc * h; ok = (rg.random(n) < dens) & (e > R * (.72 if lay < 2 else .45)); X, u, z, R, sc, names, col = X[ok], u[ok], z[ok], R[ok], sc[ok], names[ok], col[ok]; o = np.argsort(-R + rg.uniform(0, .25, len(R))) if lay == 0 else np.arange(len(R)); X, R, sc, names, col = X[o], R[o], sc[o], names[o], col[o]; k = free(X, R); X, R, sc, names, col = X[k], R[k], sc[k], names[k], col[k]
        keep = np.ones(len(X), bool); T = cKDTree(X); f = .86 if lay == 0 else .80
        for i_ in range(len(X)):
            if keep[i_]:
                l = np.array(T.query_ball_point(X[i_], (R[i_] + R.max()) * f)); l = l[(l > i_) & keep[l]]; d = np.hypot(*(X[l] - X[i_]).T); keep[l[d < (R[i_] + R[l]) * f]] = False
        X, R, sc, names, col = X[keep], R[keep], sc[keep], names[keep], col[keep]; done.append((X, R))
        for nm in sorted(set(names)):
            m = names == nm; yaw = rg.uniform(0, 360, m.sum()) if not nm.startswith('fan') else -20 + rg.normal(0, 26, m.sum()); c = None if nm.startswith(('mos', 'gra', 'roc', 'rib')) else np.array([tint(nm, tuple(q))[0] for q in col[m]]); put(nm, X[m, 0], X[m, 1], sc[m] / 1.0, yaw, c=c, sink=.02 if lay == 2 else .04)
        b.count(('大株', '中株', '小株', '埋め草')[lay], len(X))
KEEPOUT = []
# ================================================================ 岩や幹の表面へ株を付ける
_L = {}
def local(name):
    """部品の網（位置と三角形）を取り出す"""
    if name not in _L: d = load(REG[name][0]['file']); _L[name] = (d['P'].astype(float), d['I'].astype(np.int64))
    return _L[name]
_S = {}
def pool(name):
    """部品の表面の見本点を一度だけ作って使い回す"""
    if name not in _S: P, I = local(name); X, N, _ = on_mesh(P, I, 9000, 1); _S[name] = (X, N)
    return _S[name]
_W = {}
def foot(name):
    """株の根元の半径（底から 6cm までの点の広がり）"""
    if name not in _W: d = load(REG[name][0]['file']); P = np.asarray(d['P'] if 'P' in d else d['CP'][:, :3], float); q = P[P[:, 1] < max(P[:, 1].min(), -.03) + .07]; _W[name] = float(np.percentile(np.hypot(q[:, 0], q[:, 2]), 85)) if len(q) else .05
    return _W[name]
_V, _K = {}, {}
def rooted(host, M, name, T):
    """株 name を変換 T(n,3,4) で置いたとき、根元の点が host の面に触れるか中にあるか、床に入っているか"""
    if host not in _V: P, I = local(host); _V[host] = (cKDTree(P), P, normals(P, I))
    if name not in _K: d = load(REG[name][0]['file']); P = np.asarray(d['P'] if 'P' in d else d['CP'][:, :3], float); q = P[P[:, 1] < P[:, 1].min() + .05]; _K[name] = q[np.random.default_rng(0).choice(len(q), min(24, len(q)), replace=False)]
    t, P, N = _V[host]; X = np.einsum('nij,mj->nmi', T[:, :, :3], _K[name]) + T[:, None, :, 3]; A = np.linalg.inv(M[:, :3]); sc = np.linalg.norm(M[:, 1]); L = (X - M[:, 3]) @ A.T; d, i = t.query(L); ins = ((L - P[i]) * N[i]).sum(-1) < 0; return ((d * sc < .02) | ins | (X[..., 1] < fh(X[..., 0], X[..., 2]) - .01)).mean(1) > .5
def encrust(name, M, n, kinds, seed, smin=.35, smax=1.0, fam=(ROS, APR, LEM, LIL), pack=.62, floor=None, top=0.0, face=None):
    """部品 name を変換 M で置いた面へ、大→小の順に株を生やす。日当たり（SUN と法線）の良い所ほど大株。kinds=[(名前,重み)]"""
    r = np.random.default_rng(seed); X, N = pool(name); k = r.choice(len(X), max(n * 14, 600), replace=False); X, N = X[k], N[k]; A = M[:, :3]; X = xf(X, M); N = norm(N @ np.linalg.inv(A)); sun = N @ SUN; k = (N[:, 1] > top) & (X[:, 1] > (fh(X[:, 0], X[:, 2]) if floor is None else floor(X[:, 0], X[:, 2])) + .02) & (sun > -.35)
    if face is not None: k &= (N @ np.asarray(face)) > -.3
    X, N, sun = X[k], N[k], sun[k]
    if not len(X): return 0
    nm = [q for q, _ in kinds]; F = np.stack([fbm(X + 17 * i, .8, 2, seed + i) + .25 * np.log(w) for i, (_, w) in enumerate(kinds)], 1) + r.normal(0, .05, (len(X), len(kinds))); a = F.argmax(1); s = (smin + (smax - smin) * r.random(len(X)) ** 2.2) * (.75 + .35 * np.clip(sun, 0, 1)); s = s * np.where(np.char.startswith(np.array(nm)[a], 'tab'), .72, 1); R = np.array([RAD[nm[i]] for i in a]) * s; o = np.argsort(-R * r.uniform(.6, 1.1, len(R))); keep = []; T = cKDTree(X); dead = np.zeros(len(X), bool)
    for i in o:
        if dead[i]: continue
        keep.append(i); l = np.array(T.query_ball_point(X[i], (R[i] + R.max()) * pack)); d = np.linalg.norm(X[l] - X[i], axis=1); dead[l[d < (R[i] + R[l]) * pack]] = True
        if len(keep) >= n: break
    keep = np.array(keep); kept = 0; ci = np.clip(np.digitize(fbm(X[keep], .5, 2, seed + 9), [-.1, .06, .2]), 0, 3)
    for j in np.unique(a[keep]):
        q = nm[j]; m = a[keep] == j; i = keep[m]; up = norm(N[i] * (.22 if q.startswith(('tab', 'fan', 'lily')) else .75) + [0, .6, 0]); yaw = -20 + r.normal(0, 25, len(i)) if q.startswith('fan') else r.uniform(0, 360, len(i)); sn = np.sqrt(np.clip(1 - (N[i] * up).sum(1) ** 2, 0, 1)); T_ = TRSn(X[i] - up * .03 * s[i, None] - N[i] * np.minimum(foot(q) * s[i] * sn * .85, .22)[:, None], yaw, s[i], up); g_ = rooted(name, M, q, T_); LOST[0] += int((~g_).sum()); kept += int(g_.sum())
        if g_.any(): b.put(q, T_[g_], None if q.startswith(('mos', 'gra', 'rib', 'roc')) else np.concatenate([tint(q, fam[w]) for w in ci[m]])[g_])
    return kept
BIG = [('stagA', 1.0), ('stagB', .8), ('stagC', .8), ('fanA', .45), ('tabA', .5), ('brainA', .8), ('roseA', .9), ('fingA', 1.), ('fingB', .8), ('clubA', .7), ('spoA', .7)]
SML = [('aneA', 1.), ('aneB', .9), ('aneC', .8), ('daiA', 1.), ('daiC', .8), ('mosA', .9), ('mosC', .8), ('rhoA', 1.), ('graA', .8), ('stagS', .7), ('bubA', .5), ('spoC', .7)]
def xz(u, z): return float(u + px(z)), float(z)
def lay(name, u, z, s=1.0, yaw=0.0, sink=.03, **k): x, z = xz(u, z); put(name, x, z, s, yaw, sink=sink, **k); return x, float(fh(x, z)), z
# ================================================================ 3a 右手前の額縁
def frame3a():
    fl = lambda x, z: fh(x, z); R = [('rocC', 8.15, -4.9, 1.75, 40, .26), ('rocA', 6.75, -6.0, 1.15, 200, .22), ('rocB', 7.35, -3.35, 1.0, 100, .20), ('rocC', 9.9, -7.0, 1.9, 300, .30), ('rocA', 9.1, -2.6, 1.55, 20, .28), ('rocB', 6.55, -8.6, .75, 10, .2), ('rocA', 9.3, 4.4, 1.3, 70, .25), ('rocC', 12.2, 7.6, 1.6, 120, .3), ('rocB', 7.9, 8.6, 1.2, 160, .25)]
    fr = lambda x, z: (x - .62 + float(px(z - 1.8)), z - 1.8) if z < 0 else (x + float(px(z)) + 1.0, z)          # 骨格の座標→世界（参道の縁 3m を空け、画面の右端に載せる）
    R = [(n, *fr(x, z), s * (1.18 if i in (0, 3) else 1), y_, sk) for i, (n, x, z, s, y_, sk) in enumerate(R)]
    big = [('stagN', 1.3), ('stagB', .6), ('stagC', .7), ('fingA', .8), ('fingB', .7), ('roseA', 1.0), ('brainA', .7), ('clubB', .6)]
    for i, (n, x, z, s, yaw, sk) in enumerate(R):
        M = TRS([x, float(fh(x, z)) - sk * s * .5, z], yaw, s); b.put(n, M); c = encrust(n, M, 16, big, 50 + i, .45, 1.05, (ROS, APR, CRI, LEM) if i % 2 == 0 else (FUC, LIL, ROS, APR), .60); c += encrust(n, M, 70, SML, 90 + i, .28, .62, (ROS, LEM, LIL, AQ), .66, top=-.2); b.count('3a 岩に付く株', c)
        t = np.linspace(0, 2 * np.pi, 41)[:-1]; r = np.linspace(.04, 1.0, 15); T, Q = np.meshgrid(t, r, indexing='ij'); rr = s * .78 * Q * (1 + .18 * np.sin(3 * T + i)); X = x + np.sin(T) * rr + .14 * s; Z = z + np.cos(T) * rr - .16 * s; Y = fh(X, Z) + .07 * s * (1 - ss(.30, .97, Q)) - .03 * Q ** 6; P = np.stack([X, Y, Z], -1).reshape(-1, 3); P = np.concatenate([P, P[::15].mean(0)[None]]); I = tri_grid(40, 15, True); j_ = np.arange(40); I = np.concatenate([I, np.stack([0 * j_ + 600, (j_ + 1) % 40 * 15, j_ * 15], 1)]); I = I if normals(P, I)[:600, 1].mean() > 0 else I[:, ::-1]; DRIFT.append((P, I))
    x, z = R[0][1:3]; mark('3a', '目玉', '薔薇の岩（扇珊瑚を戴く珊瑚の岩山）', (x, fh(x, z) + 1.0, z), '画面右端の額縁。岩の肩に扇、裾に薔薇珊瑚と花')
    top = lambda x, z, n, M: (lambda P: min(P[(np.hypot(P[:, 0] - x - a, P[:, 2] - z - c) < .08)][:, 1].max() for a, c in ((0, 0), (.1, 0), (-.1, 0), (0, .1), (0, -.1))))(xf(local(n)[0], M))   # 根元のまわりで一番低い肩に合わせる
    for (n, x, z, s, yaw, sk), dx, dz, f, fs, c, fy in ((R[0], -.10, -.25, 'fanA', 2.25, CRI, -24), (R[0], -.50, .25, 'fanC', .95, LEM, 4), (R[1], .1, 0, 'fanB', 1.30, FUC, -30), (R[3], .2, .2, 'fanB', 1.25, LIL, -20), (R[4], .2, .1, 'fanA', 1.05, APR, -38), (R[6], 0, 0, 'fanC', 1.1, FUC, -60), (R[7], 0, 0, 'fanA', 1.3, CRI, -60)):
        M = TRS([x, float(fh(x, z)) - sk * s * .5, z], yaw, s); y = top(x + dx, z + dz, n, M); b.put(f, TRS([x + dx, y - .04 - .13 * max(fs - .9, 0), z + dz], fy, fs), tint(f, c)); mark('3a', '中物', f'扇珊瑚 {f}', (x + dx, y + .5 * fs, z + dz)) if fs > 1.1 else None
    for (n, x, z, s, yaw, c, dy) in (('clam0', 6.15, -4.35, .52, -28, None, .02), ('clam1', 6.35, -7.35, .42, -40, None, .02), ('clam2', 7.2, -1.55, .46, -35, None, .02), ('brainA', 5.95, -5.75, .72, 30, ROS, .03), ('brainB', 6.95, -10.2, .9, 80, MIN, .03), ('roseA', 6.05, -3.0, .70, 0, ROS, .02), ('roseB', 6.9, -4.75, .72, 50, CRM, .02), ('tabA', 7.7, -8.0, .75, 0, LIL, .03), ('parA', 5.95, -9.1, .72, 0, LEM, .03), ('stagN', 5.95, -10.9, .62, 200, APR, .03), ('lilyB', 7.25, -6.95, .95, 0, LEM, .03), ('lilyA', 7.05, -7.3, .9, 90, ROS, .03), ('lilyC', 6.1, -8.15, .95, 30, LIL, .03), ('spoA', 7.55, -5.9, .95, 0, LIL, .03), ('spoB', 8.9, -6.1, 1.1, 0, LEM, .03)):
        x, z = fr(x, z)
        put(n, x, z, s, yaw, c=c, sink=dy); KEEPOUT.append(((x - float(px(z)), z), RAD.get(n, 1.0) * s * .9)); mark('3a', '中物', dict(clam='シャコ貝', brai='脳珊瑚', rose='薔薇珊瑚', tabA='卓状珊瑚', parA='傘珊瑚', stag='鹿角珊瑚', lily='海の花', spoA='筒海綿', spoB='筒海綿')[n[:4]], (x, fh(x, z) + .3 * s, z))
    for n, x, z, s, yaw, sk in R: KEEPOUT.append(((x - float(px(z)), z), .62 * s))
    # 物語：ヤドカリの行列（大きい順、小径を庭の奥へ。しんがりの子は殻の代わりに真珠を抱える）
    Q = spline(np.array([(8.8, -13.6), (9.3, -11.8), (10.3, -9.8), (11.0, -7.8), (11.4, -5.6)]), 100); s = np.array([.36, .29, .25, .21, .17, .14, .11, .085]); d = np.concatenate([[0], np.cumsum((s[:-1] + s[1:]) * .95 + .10)]); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))])
    for i, (q, k) in enumerate(zip(d, s)):
        u, z = np.interp(q, L, Q[:, 0]), np.interp(q, L, Q[:, 1]); u2, z2 = np.interp(q - .2, L, Q[:, 0]), np.interp(q - .2, L, Q[:, 1]) - (.2 if q < .2 else 0); x, z = xz(u, z); yaw = np.degrees(np.arctan2(u2 + px(z2) - x, z2 - z)) + rg.normal(0, 7); put(['hermA', 'hermB', 'hermC'][i % 3], x, z, k, yaw, sink=.0)
        if i == len(s) - 1: b.put('pearl', TRS([x, fh(x, z) + .08, z], 0, .030))
        if i in (0, 7): mark('3a', '物語', 'ヤドカリの行列（大きい順に八匹、小径を奥へ）' + ('先頭' if i == 0 else 'しんがり'), (x, fh(x, z) + .1, z))
    for u, z, s in ((6.2, -1.9, .13), (6.35, -6.6, .11), (7.0, -9.4, .14), (8.4, -11.0, .12)): x, y, z = lay('crabA', u, z, s, rg.uniform(-60, 60), 0.0); mark('3a', '小物', '蟹', (x, y, z))
    lay('horseA', 6.75, -7.1, .30, 30, -.5); lay('horseB', 6.45, -7.75, .24, -10, -.9); mark('3a', '小物', '生きた海馬（海の花の茎のそば）', (6.75 + px(-7.1), fh(6.75 + px(-7.1), -7.1) + .3, -7.1))
    [lay('shard', 6.1 + .5 * i, -10.0 - i, .8, 77 * i, 0) for i in range(3)]; mark('3a', '痕跡', '割れた殻の破片だまり', (6.1 + px(-10), fh(6.1 + px(-10), -10), -10)); mark('3a', '痕跡', '岩の風下に寄った砂の吹きだまり', (R[1][1] + .3, fh(R[1][1] + .3, R[1][2] - .6), R[1][2] - .6)); mark('3a', '痕跡', '岩に付いた桃色の石灰藻と小株', (R[4][1], fh(R[4][1], R[4][2]) + .9, R[4][2]))
DRIFT = []; STRING = []; LOST = [0]
# ================================================================ 庭の造作の配置
def features():
    at = lambda c: (c[0] + float(px(c[1])), c[1])
    x, z = at(FTN); y = float(fh(x, z)); b.put('plazF', TRS([x, y + .02, z], 10)); b.put('fount', TRS([x, y + .10, z])); KEEPOUT.append((FTN, 4.6)); mark('3b', '目玉', '三段の貝の噴水（真珠を戴く）と馬蹄形の階段', (x, y + 2.6, z), '泡が立ちのぼる')
    r = np.random.default_rng(8); n = 420; h = r.random(n) ** 1.25; a = h * 9 + r.uniform(0, 6.28, n); q = .10 + .55 * h + r.normal(0, .10, n); P = np.stack([x + q * np.sin(a), y + 4.9 + 8.5 * h, z + q * np.cos(a)], 1); w = curl(P, .5, 3) * .35 * h[:, None]; b.put('bub', TRSn(P + w, 0, .010 + .045 * r.random(n) ** 2.5 * (.5 + h)))
    for R, yy, m, l in ((1.42, 1.84, 16, .52), (.92, 2.96, 12, .36), (.55, 3.88, 10, .22)):                  # 盤の縁から垂れる真珠の飾り綱と滴
        for k in range(m):
            t0, t1 = 2 * np.pi * k / m, 2 * np.pi * (k + 1) / m; s = np.linspace(0, 1, int(26 * R) + 5)[:-1]; t = t0 + (t1 - t0) * s; dy = -l * .55 * 4 * s * (1 - s); X = np.stack([x + np.sin(t) * R * 1.015, y + .10 + yy + dy - .02, z + np.cos(t) * R * 1.015], 1); b.put('pearl', TRSn(X, 0, .021 * R ** .3 * np.where(np.arange(len(s)) % 6 == 0, 1.6, 1)), lch(.93, .03, 30 + 30 * (k % 3)))
    m = 330; t = r.uniform(0, 6.28, m); q = np.sqrt(r.uniform(.42, 2.9, m)); rr = r.uniform(.04, .085, m); b.put('pearl', TRSn(np.stack([x + np.sin(t) * q, y + .28 + rr * .7 + .08 * r.random(m), z + np.cos(t) * q], 1), 0, rr), lch(np.full(m, .92), .04, r.choice([20, 60, 330, 200, 90], m)))
    for (k, c), nm, s, h in (((1, PAV), 'pavil', 1.0, '東屋'),): x, z = at(c); y = float(fh(x, z)); b.put(nm, TRS([x, y + .02, z], 0, s)); KEEPOUT.append((c, 3.7)); mark('3d', '中物', '貝屋根の東屋', (x, y + 3.0, z)); [b.put('pearl', TRS([x + .35 * np.sin(a) * w, y + 1.26 + .055, z + .35 * np.cos(a) * w], 0, .055), lch(.92, .05, 40 * a)) for a, w in zip(np.arange(9) * 2.4, np.sqrt(np.arange(9) / 9))]
    x, z = at(SUND); y = float(fh(x, z)); b.put('plazS', TRS([x, y + .01, z], 0, 1.0)); b.put('dial', TRS([x, y + .08, z], -42)); KEEPOUT.append((SUND, 2.4)); mark('3b', '中物', '日時計（巻き貝の指針、真珠の時刻）', (x, y + 1.3, z))
    for k in range(4):
        for c, r_ in BAST[k]: x, z = at((U0 + STEP * (k + 1) - .35 - (.35 if r_ > 2.7 else .2), c)); y = float(fh(x - 1, z, k)); b.put('plazS', TRS([x, y + .02, z], 0, (r_ / 2.76, 1, r_ / 2.76))); lay('bench', U0 + STEP * (k + 1) - 1.9, c + 1.9, .95, 60); lay('urn', U0 + STEP * (k + 1) - 2.2, c - 2.0, .9, 0); p = xz(U0 + STEP * (k + 1) - 2.2, c - 2.0); POTS.append((p[0], float(fh(*p)) + .68, p[1], .9))
    x, z = at(HORSE); y = float(fh(x, z)); b.put('plazS', TRS([x, y + .01, z])); b.put('ped', TRS([x, y + .06, z], 0, (1.7, 1.25, 1.7))); b.put('horseS', TRS([x, y + 1.10, z], 0, 3.1)); KEEPOUT.append((HORSE, 2.6)); mark('3c', '中物', '海馬の大きな像', (x, y + 2.6, z))
    # 大樹：花房は枝先へ
    for nm, c, s, yaw, fam, sec in (('treeA', KNOT, 1.0, 0, (ROS, CRM, APR), '3c'), ('treeB', GROVE, 1.12, 40, (LIL, CRM, FUC), '3d'), ('treeA', (45.0, 13.8), .8, 120, (LEM, CRM, APR), '3c'), ('treeB', (57.5, -44.5), .95, 200, (CRM, ROS, APR), '3c')):
        x, z = at(c); y = float(fh(x, z)); M = TRS([x, y - .05, z], yaw, s); b.put(nm, M); KEEPOUT.append((c, 1.2 * s)); T = TIPS[nm]; r = np.random.default_rng(4); Q = xf(T, M); ctr = np.array([x, y + 3.6 * s, z]); up = norm(Q - ctr + [0, 1.2, 0]); sc = r.uniform(.62, 1.10, len(Q)) * s; w = np.digitize(fbm(Q, .45, 2, 5), [-.12, .12]); cl = np.array([tint('puff', (min(fam[i][0] + .10, .92), fam[i][1] * .85, fam[i][2]))[0] for i in w]); b.put('puff', TRSn(Q - up * .05, r.uniform(0, 360, len(Q)), sc, up), cl); j = r.permutation(len(Q))[:len(Q) // 5]
        for i in j:                                                                                       # 枝から垂れる真珠の簾
            m = int(r.integers(5, 12)); STRING.append(np.c_[Q[i][0] + 0 * np.arange(4), Q[i][1] + .03 - (.13 + .085 * (m - 1)) * np.linspace(0, 1, 4), Q[i][2] + 0 * np.arange(4), np.full(4, .0045)]); b.put('pearl', TRSn(Q[i] + np.stack([0 * np.arange(m), -.10 - .085 * np.arange(m), 0 * np.arange(m)], 1), 0, .026 + .016 * (np.arange(m) == m - 1)), lch(.93, .03, 40))
        mark(sec, '目玉' if c is KNOT else '中物', '珊瑚の大樹（花房と真珠の簾）', (x, y + 4.2 * s, z))
        m = 46; t, q = r.uniform(0, 6.28, m), r.uniform(.8, 3.0, m) * s; put('puff', x + np.sin(t) * q, z + np.cos(t) * q, r.uniform(.10, .2, m), c=fam[0], sink=.0) if nm == 'treeA' else None
    mark('3c', '痕跡', '大樹の下に散った花房', (KNOT[0] + px(KNOT[1]) + 1.5, fh(KNOT[0] + px(KNOT[1]) + 1.5, KNOT[1] + 1), KNOT[1] + 1))
    # 並木道：珊瑚のアーチ
    A = spline(np.array(ways()[1][1]), 400); X = np.c_[W(A[:, 0], A[:, 1]), 0 * A[:, 0]][:, [0, 2, 1]]; n = 0
    for i, s in enumerate(along(X, 3.45)):
        z = s.o[2]
        if z < -51 or z > -26.0 or min(abs(z + 23.6), abs(z + 38.4)) < .95: continue
        y = float(fh(s.o[0], z)); yaw = np.degrees(np.arctan2(s.R[0, 2], s.R[2, 2])) + rg.normal(0, 2.5); k = [0, 1, 2, 0, 1, 2, 1][n % 7]; b.put(f'arch{k}', TRS([s.o[0], y - .04, z], yaw + 180 * (n % 2), (1.02, rg.uniform(.94, 1.04), 1.1))); n += 1; d = rot([0, 1, 0], yaw) @ np.array([1.53, 0, 0])
        for q in (-1, 1): p = s.o + q * d; KEEPOUT.append(((p[0] - float(px(p[2])), p[2]), .50)); put(['aneA', 'aneC', 'aneB', 'aneD'][(n + q) % 4], p[0] + .34 * q, p[2] + .25, .75); put(['daiA', 'daiB'][n % 2], p[0] + .1, p[2] - .42, .8)
        if n in (1, 5): mark('3b' if n == 1 else '3d', '中物', '珊瑚を仕立てたアーチの並木道', (s.o[0], y + 1.6, z))
    for k, P_, sp in ((0, ways()[1][1], .74), (1, ways()[8][1], .78), (3, np.array([(44.4, 17), (44.4, -50)]), .82)):   # 踏み石
        P_ = np.asarray(P_, float); Q = spline(P_, 500); Q = np.c_[W(Q[:, 0], Q[:, 1]), 0 * Q[:, 0]][:, [0, 2, 1]]
        for i, s in enumerate(along(Q, sp)):
            u = s.o[0] - px(s.o[2])
            if s.o[2] < -50.4 or (k == 1 and min(np.hypot(u - c[0], s.o[2] - c[1]) - r_ for c, r_ in ((FTN, 4.6), (SUND, 2.6), (PAV, 3.7))) < 0): continue
            o = s.o + s.R[:, 0] * (.26 * (-1) ** i + rg.normal(0, .04)); b.put('step', TRSn([[o[0], fh(o[0], o[2]) - .055 + rg.uniform(-.012, .008), o[2]]], rg.uniform(0, 360), rg.uniform(.85, 1.1), norm([[rg.normal(0, .02), 1, rg.normal(0, .02)]])), np.clip(lch(.86 + rg.normal(0, .02), .05, rg.choice([20, 330, 200, 60])) / lch(.86, .02, 40), .75, 1.2))
    x, z = xz(6.9, -15.0); y = float(fh(x, z)); b.put('gate', TRS([x, y - .03, z], -70, .80)); KEEPOUT.append(((6.9, -15.0), 1.7)); mark('3b', '中物', '庭の門（貝の冠と金の唐草の扉）', (x, y + 1.4, z)); grove()
    # シャコ貝の列：参道側の縁／噴水のまわり／果樹園の道
    for z in np.arange(-19.5, -48, -4.1): lay(f'clam{int(abs(z) * 7) % 3}', 6.35, z, .50, -62, .02); KEEPOUT.append(((6.35, z), .55))
    mark('3b', '中物', 'シャコ貝の列（参道側の縁）', (6.35 + px(-23.6), fh(6.35 + px(-23.6), -23.6) + .3, -23.6))
    for a in np.arange(0, 360, 20): u, z = FTN[0] + 6.3 * np.sin(np.radians(a)), FTN[1] + 6.3 * np.cos(np.radians(a)); (samp('E', u, z) > .28 and (lay(f'clam{a // 20 % 3}', u, z, .55, a + 180, .02), KEEPOUT.append(((u, z), .6))))
    for z in np.arange(12.5, -48, -4.0): [(lay(f'clam{int(z * 3 + s) % 3}', 44.4 + s * 1.35, z, .42, -90 * s, .02), KEEPOUT.append(((44.4 + s * 1.35, z), .45))) for s in (-1, 1) if samp('E', 44.4 + s * 1.35, z) > .1]
    # 果樹園：花壇の中央に仕立ての木を並べる
    for q, (soil, nm, k, c, ar, sh) in RECIPE.items():
        if k == 3 and q != NURS and ar < 60:
            for dz in (-1.45, 1.45): u, z = c[0] + rg.normal(0, .1), c[1] + dz; t = ['topA', 'topB', 'topC'][(q + int(dz > 0)) % 3]; s = rg.uniform(1.15, 1.5); lay(t, u, z, s, rg.uniform(0, 360), .02, c=MIX[nm][4][(q + sh) % 4]) if samp('E', u, z) > .3 else None; KEEPOUT.append(((u, z), .34)); mark('3c', '中物', '仕立て珊瑚の果樹', (u + px(z), fh(u + px(z), z) + 1.8, z)) if q % 5 == 0 else None
    mark('3c', '中物', '結び目花壇の輪と生垣', (KNOT[0] + float(px(KNOT[1])) - 5.3, float(fh(KNOT[0] + float(px(KNOT[1])) - 5.3, KNOT[1])) + .3, KNOT[1])); [mark('3b' if k == 0 else '3c', '中物', f'曲がり階段（{k + 1}→{k + 2}の段）', (S_[len(S_) // 2][0][0], S_[len(S_) // 2][0][2], S_[len(S_) // 2][0][1])) for (k, zo), S_ in STEPS.items()]; mark('3b', '中物', '擁壁と欄干（帆立の飾り）', (float(uw(0, -8.) + px(-8.)) + .1, -1.6, -8.0)); mark('3b', '中物', '見晴らしの半円の張り出し', (float(uw(0, -15.) + px(-15.)) - 2.6, 0.2, -15.0))
    # 生垣：結び目花壇の外周
    for i, s in enumerate(Scope((KNOT[0], 0, KNOT[1])).polar(44, r=5.35)):
        u, z = s.o[0], s.o[2]; (samp('E', u, z) > .12) and (lay('hedA' if i % 2 else 'hedB', u, z, 1.0, 360 * i / 44, .03, c=MIN if i % 2 else FUC), KEEPOUT.append(((u, z), .34)))
    for z, u in [(z, u) for z in np.arange(14, -20, -6.3) for u in (18.75, 22.2)] + [(-20.5, 18.6), (-20.5, 22.0), (-41.2, 19.0), (-41.2, 22.4)] + [(z, 31.2) for z in np.arange(12, -46, -7.0)] + [(z, 7.05) for z in (-17.2, -29.4, -42.8)]: samp('E', u, z) > .15 and (lay('lamp', u, z, .92, 0, .03), KEEPOUT.append(((u, z), .22)))
    # 鉢植え：親柱と台の上の鉢
    for i, (x, y, z, s) in enumerate(POTS): q = ['roseA', 'fingB', 'lilyC', 'stagS', 'aneA', 'topA', 'parB', 'fingA', 'spoC'][i * 5 % 9]; f = dict(topA=.7, stagS=.95, parB=.75, lilyC=1.0, spoC=1.2, aneA=1.7).get(q, .82); b.put(q, TRS([x, y - .03 * s, z], rg.uniform(0, 360), s * f), tint(q, (ROS, LEM, LIL, APR, AQ, CRM)[i % 6]))
# ================================================================ 物語と痕跡
def stories():
    # 3b：階段の上で倒れた壺から、真珠が段々を下る
    S = STEPS[(0, -23.6)]; o = float(uw(0, -23.6) + px(-23.6)); y = float(level(0, -23.6)) + .11; b.put('amph', np.c_[rot([0, 1, 0], 62) @ rot([1, 0, 0], 82) * .95, [o - .75, y + .25, -23.95]]); r = np.random.default_rng(6); P, R = [], []
    for i, (p, a) in enumerate(S):
        for _ in range(int(r.integers(2, 7)) if i else 9): s = r.uniform(.030, .058); w = r.normal(0, .42); d = np.array([np.sin(a), 0, -(-1) * np.cos(a)]); q = np.array([p[0], p[2], p[1]]) + d * np.clip(w, -.8, .8) + r.normal(0, .06, 3) * [1, 0, 1]; q[1] = p[2] + s - .012; P.append(q); R.append(s)
    e, a = S[-1]; m = 70; t = r.uniform(-.2, 1.4, m); d = r.gamma(2., .55, m); X = np.stack([e[0] + .5 * d * np.cos(t) + r.normal(0, .3, m), 0 * d, e[1] - d * .9 + .2], 1); s = r.uniform(.030, .058, m); X[:, 1] = fh(X[:, 0], X[:, 2]) + s * .9; P = np.concatenate([np.array(P), X, np.stack([o - .35 + r.normal(0, .16, 14), np.full(14, y + .045), -23.6 + r.normal(0, .2, 14)], 1)]); R = np.concatenate([R, s, np.full(14, .046)]); b.put('pearl', TRSn(P, 0, R), lch(np.full(len(R), .92), .045, r.choice([15, 50, 330, 80], len(R)))); mark('3b', '物語', '割れた壺から転がった真珠が階段を下っている', (o - .6, y + .2, -23.8)); q = S[8][0]; mark('3b', '物語', '同・階段の途中の真珠', (q[0], q[2], q[1]))
    q = S[7][0]; mark('3b', '痕跡', '擦り減った踏み面', (q[0], q[2], q[1]))
    for f in FALL:                                                                                          # 落ちた欄干と、その下の破片
        z = f[2]; u = float(uw(0, z)) + .9; x = u + float(px(z)); y = float(fh(x, z)); [b.put('balu', np.c_[rot([0, 1, 0], a) @ rot([1, 0, 0], 86), [x + dx, y + .045, z + dz]]) for a, dx, dz in ((30, 0, 0), (110, .35, .5))]; put('shard', x + .2, z - .5, 1.0, sink=.0)
    # 3c：植え付け途中の花壇
    c = RECIPE[NURS][3]; r = np.random.default_rng(2); x0 = c[0]; z0 = c[1]
    for i in range(6):
        for j in range(5):
            u, z = x0 - 1.15 + .46 * j, z0 - 1.9 + .56 * i
            if i * 5 + j < 17: lay(['stagS', 'fingB', 'stagS', 'roseC'][i % 4], u, z, (.62, .40, .62, .42)[i % 4] * r.uniform(.8, 1.15), r.uniform(0, 360), .02, c=(APR, ROS, LEM, LIL)[i % 4])
            else: P, I = ico(2); lay('pebB', u + .13, z, .5, 30 * j, .02)
    for i in range(6): x, y, z = lay('clam%d' % (i % 3), x0 + 1.75, z0 - 1.9 + .62 * i, .20, -90, .0, ); b.put('stagS', TRS([x - .06, y + .07, z], 50 * i, .26), tint('stagS', (APR, ROS, LEM)[i % 3]))
    x, y, z = lay('tools', x0 + .2, z0 + 1.75, 1.0, 150, -.0); mark('3c', '物語', '植え付け途中の花壇（苗の列、貝の苗鉢、置かれた手鋤と真珠の籠）', (x, y + .1, z))
    # 3d：谷を望む腰掛けに、尾を絡めた二匹の海馬
    x, y, z = lay('bench', 13.1, -49.2, 1.15, 172, .02); [b.put(n, TRS([x + dx, y + .52, z - .10], yw, .52)) for n, dx, yw in (('horseA', -.17, 120), ('horseB', .17, -120))]; mark('3d', '物語', '谷を望む腰掛けで寄り添う二匹の海馬', (x, y + .8, z)); KEEPOUT.append(((13.1, -49.2), 1.2))
    # 擁壁：真珠層の滴り・崩れた石・壁ぎわの砂
    B0, N0, L0, R0 = [], [], [], []
    for k in range(4):
        Q, s = curve(k); T = norm(np.gradient(Q, axis=0)); N = np.stack([-T[:, 2], 0 * s, T[:, 0]], 1); r = np.random.default_rng(20 + k)
        for i0 in r.choice(np.arange(60, len(s) - 60), 9, replace=False):
            if min(abs(Q[i0, 2] - zo) for zo, _ in STAIR[k]) < 2: continue
            m = int(r.integers(7, 16)); i = np.clip(i0 + np.sort(r.integers(-9, 9, m)), 0, len(s) - 1); y = level(k, Q[i, 2]) + .02; B0.append(Q[i] + N[i] * .125 + np.stack([0 * y, y, 0 * y], 1)); N0.append(np.tile([0, -1., 0], (m, 1)) + r.normal(0, .02, (m, 3))); L0.append(r.gamma(3, .10, m) + .1); R0.append(r.uniform(.018, .034, m))
            if len(B0) in (2, 20): mark('3b' if k == 0 else '3c', '痕跡', '笠石から垂れた真珠層の滴り', Q[i0] + N[i0] * .13 + [0, float(level(k, Q[i0, 2])) - .2, 0])
        for i0 in r.choice(np.arange(80, len(s) - 80), 3, replace=False):
            p = Q[i0] + N[i0] * .75; m = 7; X = p + np.stack([r.normal(0, .5, m), 0 * np.zeros(m), r.normal(0, .6, m)], 1); u = X[:, 0] - px(X[:, 2]); ok = u > uw(k, X[:, 2]) + .3; X = X[ok]; X[:, 1] = fh(X[:, 0], X[:, 2]) + .05
            for q in X: b.put(f'stone{r.integers(5)}', np.c_[rot(norm(r.normal(size=3)), r.uniform(0, 50)) @ rot([0, 1, 0], r.uniform(0, 180)) * [.5, .27, .3], q], lch(.95, .03, 40) / .86)
            if k == 1 and not any(m_[2].startswith('崩れて') for m_ in MARK): mark('3c', '痕跡', '崩れて落ちた擁壁の石', p + [0, float(fh(p[0], p[2])), 0])
    V, F, t, _ = nubs(np.concatenate(B0), norm(np.concatenate(N0)), np.concatenate(L0), np.concatenate(R0), 7, 5, tip=.55); b.obj(Geo().add((V, F), 'nacre', blend((.90, .035, 60), (.94, .03, 330), t)).save('s3_drips', smooth=True))
# ================================================================ 3d 庭の奥と谷の縁：野生の礁
FAMS = [(ROS, APR, CRM, FUC), (LIL, SKY, AQ, FUC), (LEM, APR, CRM, ROS)]; ROCKS = []
def reef():
    r = np.random.default_rng(31); g0 = fhs; R = lambda x, z: 1.45 + 1.0 * ss(-54, -70, z) + .8 * (fbm(np.stack([x, 0 * x, z], 1), .12, 2, 3) > .05); X = poisson([8, -93], [80, -51.5], R, 19000, 5, lambda x, z: (1 - .86 * ss(60, 73, x - px(z) + 14 * fbm(np.stack([x, 0 * x, z], 1), .17, 3, 97))) * (x - px(z) > np.where(z < -57, 7.4, 6.4)) * (.35 + .65 * (np.hypot(x - 18.5, z + 58) > 4)) * ((np.abs(x - 15.2 + .12 * (z + 52)) > 1.7) | (z < -70))); X = X[~((np.hypot(X[:, 0] - 19.3, X[:, 1] + 49.5) < 3))]; tot = 0
    for i, (x, z) in enumerate(X):
        d = dist([x, 0, z]); s = float(np.clip(r.lognormal(.52, .42), .8, 3.6)) * (1.0 if z < -58 else .75) * (1 - .5 * float(ss(60, 74, x - px(z)))); n = ['rocA', 'rocB', 'rocC'][r.integers(3)]; up = norm(gnormal(np.array([x]), np.array([z]))[0] * .6 + [0, .5, 0]); M = TRSn([[x, float(g0(x, z)) - .20 * s, z]], r.uniform(0, 360), s, up[None])[0]; b.put(n, M, lch(.94 + r.normal(0, .02), .035, r.choice([20, 330, 60, 290])) / .86); f = fbm(np.array([[x, 0, z]]), .06, 2, 8)[0]; fk = 0 if f < -.06 else 1 if f < .08 else 2; fam = FAMS[fk]; ROCKS.append((x, z, s * .62, fk))
        kinds = [BIG, [('fanA', .5), ('fanB', .5), ('stagB', 1.1), ('spoB', 1.), ('roseB', .9), ('clubB', 1.), ('fingA', .9)], [('tabA', .8), ('fanC', .5), ('stagC', .9), ('roseA', .9), ('brainA', .8), ('brainC', .8), ('stagA', .8), ('fingC', .8)]][i % 3]; kinds = kinds if x - px(z) < 60 else [('stagB', 1.), ('fingA', 1.), ('clubB', 1.), ('brainA', .9), ('roseB', .9), ('fanC', .35), ('spoB', .8)]; tot += encrust(n, M, 11, kinds, 200 + i, .6, 1.5 + .35 * min(s, 2.4), fam, .60, floor=g0, top=.05); tot += encrust(n, M, 26, SML, 700 + i, .5, 1.25, fam[::-1], .72, floor=g0)
    b.count('3d 礁の株', tot); b.count('3d 岩', len(X))
    # 岩の裾：子岩→小株が、離れるほど小さくまばらに散る（岩ごとに同じ色の家系）
    rk = np.array(ROCKS); m = 15; c = np.repeat(rk, m, 0); t = r.uniform(0, 6.28, len(c)); q = c[:, 2] * (.62 + .42 * r.gamma(1.5, .55, len(c))); Y = np.stack([c[:, 0] + np.sin(t) * q, c[:, 1] + np.cos(t) * q], 1); fall = np.exp(-(q / c[:, 2] - .7) * .8) * r.uniform(.6, 1.15, len(c)); ok = (Y[:, 0] - px(Y[:, 1]) > np.where(Y[:, 1] < -57, 7.2, 6.2)) & (np.abs(Y[:, 0] - 15.2 + .12 * (Y[:, 1] + 52)) > 1.1) & (Y[:, 1] < -51.5) & (Y[:, 1] > -93) & (fall > .18); d, i_ = cKDTree(rk[:, :2]).query(Y); ok &= d > rk[i_, 2] * .55; Y, c, fall, q = Y[ok], c[ok], fall[ok], q[ok]; up = gnormal(Y[:, 0], Y[:, 1]); nm = np.array(['rocA', 'rocB', 'rocC', 'stagS', 'rhoA', 'fingB', 'daiA', 'aneB', 'pebA', 'mosC', 'rocB', 'spoC'])[r.integers(12, size=len(Y))]
    for n in sorted(set(nm)):
        w = nm == n; s = fall[w] * (np.clip(.30 * c[w, 2], .2, .7) if n[:3] == 'roc' else 1.6 if n in ('rhoA', 'pebA') else .85); g_ = c[w, 3].astype(int); put(n, Y[w, 0], Y[w, 1], s, r.uniform(0, 360, w.sum()), y=g0(Y[w, 0], Y[w, 1]), sink=.10 if n[:3] == 'roc' else .13 if n == 'mosC' else .06, up=norm(up[w] + [0, .4, 0]), c=None if n.startswith('mos') else np.clip(lch(np.full(w.sum(), .93), .035, r.choice([20, 330, 60], w.sum())) / .86, .5, 1.3) if n[:3] in ('roc', 'peb') else np.array([tint(n, FAMS[k][int(j)])[0] for k, j in zip(g_, r.integers(0, 3, w.sum()))]))
    # 古い門：崩れた石のアーチに珊瑚が茂る（目玉）
    xg, zg = 15.3, -55.5; yg = float(min(g0(xg - 2, zg), g0(xg + 2, zg))) - .25; H, wd = 2.7, 3.9; blk = []
    for sx in (-1, 1):
        for j in range(9 if sx < 0 else 8): blk.append((np.array([xg + sx * wd / 2 + r.normal(0, .02), yg + .17 + .345 * j, zg + r.normal(0, .02)]), rot([0, 1, 0], r.normal(0, 3)), np.array([.92 if j == 0 else .74, .35, .92 if j == 0 else .74])))
    for j, q in enumerate(along(np.array(arch(wd, 1.9, .0, 'round', 60)) + [xg, yg + .345 * 9, zg], .40, level=False, up=(0, 0, 1))):
        if q.a['t'] > .72: continue                                                                         # 右肩は落ちている
        blk.append((q.o + [0, 0, r.normal(0, .015)], q.R[:, [1, 2, 0]] @ np.eye(3), np.array([.60, q.s[2] * .97, .74])))
    blk += [(np.array([xg + 1.2 + 1.5 * r.random(), 0, zg + r.uniform(-1.6, 1.8)]), rot(norm(r.normal(size=3)), r.uniform(10, 80)), np.array([.62, .38, .7]) * r.uniform(.7, 1)) for _ in range(7)]
    for i, (o, Rm, s) in enumerate(blk):
        if i >= len(blk) - 7: o = np.array([o[0], float(g0(o[0], o[2])) + .10, o[2]])
        b.put(f'stone{i % 5}', np.c_[Rm * s, o], lch(.94, .035, [40, 60, 20, 330][i % 4]) / .86)
        if i % 2 == 0 or i > 16: encrust(f'stone{i % 5}', np.c_[Rm * s, o], 3, [('fanC', .8), ('stagC', 1.), ('roseB', .9), ('spoA', .8), ('fingB', .8)], 900 + i, .35, .85, (ROS, APR, LEM, FUC), .7, floor=g0, top=.1); encrust(f'stone{i % 5}', np.c_[Rm * s, o], 9, SML, 950 + i, .3, .65, (ROS, LIL, LEM, AQ), .7, floor=g0, top=-.3)
    mark('3d', '目玉', '珊瑚に覆われた古い石の門（右肩が落ちている）', (xg, yg + 3.0, zg)); mark('3d', '痕跡', '門から落ちた石と欠けた肩', (xg + 2, float(g0(xg + 2, zg)) + .2, zg + .3))
    # 沈んだ石段：谷へ向かって埋もれていく踏み石
    for i, z in enumerate(np.arange(-52.4, -71, -.78)): x = 15.2 - .12 * (z + 52) + .25 * np.sin(i * 1.3); u = norm(gnormal(np.array([x]), np.array([z]))[0] + [0, .8, 0]); b.put('step', TRSn([[x, float(g0(x, z)) - .03 - .004 * i, z]], 40 * i, 1.55, u[None]))
    mark('3d', '痕跡', '谷へ下るにつれ砂に埋もれる踏み石', (15.2 + .12 * 10, float(g0(16.4, -62)), -62))
    for i, (x, z, a, t) in enumerate(((22.5, -55.0, 20, 0), (27.5, -57.5, 70, 84), (33.0, -55.5, 0, 0), (38.0, -58.0, 120, 88))):                                             # 折れた柱
        for j in range(4 if not t else 5): o = np.array([x, float(g0(x, z)) + (.42 * j - .1 if not t else .16), z]) + (0 if not t else rot([0, 1, 0], a) @ np.array([0, 0, .46 * j])); o[1] = o[1] if not t else float(g0(o[0], o[2])) + .14; b.put('stone%d' % (1 + 2 * (j % 2)), np.c_[rot([0, 1, 0], a) @ (rot([1, 0, 0], t) if t else np.eye(3)) * [.62, .44, .62], o], lch(.95, .03, 60) / .87)
        encrust('stone1', np.c_[np.eye(3) * [.62, .44, .62], [x, float(g0(x, z)) + 1.15, z]], 5, SML, 1200 + i, .4, .8, (ROS, LEM, LIL, AQ), .6, floor=g0) if not t else None
    mark('3d', '痕跡', '倒れて砂に埋もれた柱の胴', (27.5, float(g0(27.5, -57.5)) + .2, -57.5)); mark('3d', '中物', '折れた柱の並び', (22.5, float(g0(22.5, -55)) + .8, -55)); q = X[np.argsort(np.hypot(X[:, 0] - 14, X[:, 1] + 66))[:3]]; [mark('3d', '中物', '崖を飾る礁の岩（扇・卓・鹿角）', (a, float(g0(a, c)) + 1.2, c)) for a, c in q]
def sprout(r, xx, zz, far):
    """岩のそばの小株：床の傾きに合わせて沈め、離れる(far)ほど小さく"""
    e_ = .15; hy = fhs(xx, zz); nn = norm(np.stack([fhs(xx - e_, zz) - fhs(xx + e_, zz), 0 * xx + 2 * e_, fhs(xx, zz - e_) - fhs(xx, zz + e_)], 1)); nm = np.array(['mosC', 'mosA', 'daiA', 'aneB', 'stagS', 'fingB', 'rhoA', 'rhoC', 'daiC', 'spoC', 'graA', 'pebA', 'aneA', 'clubB'])[r.integers(14, size=len(xx))]; sc = r.uniform(.45, 1.0, len(xx)) * np.exp(-far / 16)
    for q in sorted(set(nm)):
        w = (nm == q) & (nn[:, 1] > (.80 if q in ('fingB', 'clubB', 'stagS') else .62)); t_ = sc[w] * (1.5 if q[:3] in ('rho', 'peb') else .62 if q in ('fingB', 'clubB') else 1); f = np.digitize(fbm(np.stack([xx[w], 0 * xx[w], zz[w]], 1), .10, 2, 8), [-.05, .07]); j = r.integers(0, 3, w.sum()); sl = np.sqrt(np.clip(1 - nn[w, 1] ** 2, 0, 1)); put(q, xx[w], zz[w], t_, r.uniform(0, 360, w.sum()), y=hy[w] - .5 * foot(q) * t_ * sl, sink=.05, up=norm(nn[w] + [0, .35, 0]), c=None if q[:3] in ('mos', 'gra', 'peb') else np.array([tint(q, FAMS[a][int(b_)])[0] for a, b_ in zip(f, j)]).reshape(-1, 3))
def crag(GAP, NM, BK, rock, area=None):
    """谷側の斜面の岩棚：棚の立った面に、裾の岩と縁へ頭を出す岩を二段に積み、下へ崩れ石をこぼす。向きは斜面の下る向き。返り値 (x,z,大きさ) の列"""
    r = np.random.default_rng(188 if area is None else 388); X = poisson([60, -60], [88, -23], lambda x, z: 1.0 + .55 * ss(-.15, .25, fbm(np.stack([x, 0 * x, z], 1), .30, 2, 102)), 30000, 189); u = X[:, 0] - px(X[:, 1]); _, m, f = led(u, X[:, 1]); k = (m > .45) & (f > .40) & (f < .78) & (fbm(np.stack([u, 0 * u, X[:, 1]], 1), .28, 2, 103) > -.24); P = np.concatenate([X[k], np.array([(q + float(px(z)), z) for q, z in GAP]).reshape(-1, 2)])
    if area is not None: P = np.zeros((0, 2))
    lo, hi, ua, ub = area or ([60, -54], [86, -14], 60.3, 79); got = []; n = c = 0
    def todo():                                                                                             # 一巡したあと、まだ岩の無い急な面（布のように見える所）を探して埋める
        yield from P
        for _ in range(3):
            Y = poisson(lo, hi, .45, 40000, 190); e = .35; sl = np.hypot(fhs(Y[:, 0] + e, Y[:, 1]) - fhs(Y[:, 0] - e, Y[:, 1]), fhs(Y[:, 0], Y[:, 1] + e) - fhs(Y[:, 0], Y[:, 1] - e)) / (2 * e); K = np.concatenate([M.reshape(-1, 3, 4) for q in NM for M, _ in b.buf[q]]); K = K[np.linalg.norm(K[:, :, 0], axis=1) > .7][:, [0, 2], 3]; d = cKDTree(K).query(Y)[0]; Y = Y[(sl > .62) & (d > 1.05) & (Y[:, 0] - px(Y[:, 1]) > ua) & (Y[:, 0] - px(Y[:, 1]) < ub)]; t = []
            for q in Y[r.permutation(len(Y))]:
                if all(np.hypot(*(q - o)) > 1.5 for o in t): t.append(q)
            yield from t
    for x, z in todo():
        e = .7; g = np.array([float(fhs(x + e, z) - fhs(x - e, z)), float(fhs(x, z + e) - fhs(x, z - e))]) / (2 * e); L = np.hypot(*g)
        if L < .18: continue
        d = -g / L; t = np.array([-d[1], d[0]]); sx = r.uniform(1.15, 2.1) * (1.45 if r.random() < .12 else 1); H_ = lambda o: fhs(x + d[0] * o + t[0] * sx * np.array([-.45, 0, .45]), z + d[1] * o + t[1] * sx * np.array([-.45, 0, .45])); a_ = float(np.median(H_(-.7))); b_ = float(H_(.85).min()) + .05; H = np.clip(a_ - b_, .25, 2.2); fb = float(fbm(np.array([[x, 0, z]]), .10, 2, 8)[0]); fam = FAMS[0 if fb < -.05 else 1 if fb < .07 else 2]; live = r.random() < .6
        for low in (1, 0):
            q = NM[r.integers(3)]; g_ = 1.35 if q == 'rocC' else .85 if q == 'rocB' else 1.; sy = (.62 * H + .30) / .66 * r.uniform(.9, 1.15); o, l_ = (.30, r.normal(0, .3) * sx) if low else (-.28, 0.); y = b_ - .15 + .21 * sy if low else a_ + r.uniform(.02, .18) - .45 * sy; M = TRS([x + d[0] * o + t[0] * l_, y, z + d[1] * o + t[1] * l_], np.degrees(np.arctan2(d[0], d[1])) + r.normal(0, 13), (sx * g_, sy, r.uniform(1.0, 1.3) * g_)); b.put(q, M, rock(1) * r.uniform(.80, 1.0)); n += 1; got.append((M[0, 3], M[2, 3], sx * .6))
            if live or r.random() < .25: c += encrust(q, M, int(r.integers(2, 7)), BK, 5000 + n, .45, 1.0, fam, .66, floor=fhs, top=.55); c += encrust(q, M, 13, SML, 6000 + n, .4, .95, fam[::-1], .70, floor=fhs, top=.52)
        m_ = int(r.integers(4, 11)); o = .9 + r.gamma(1.8, .55, m_); l_ = r.normal(0, .55, m_) * sx; q = np.stack([x + d[0] * o + t[0] * l_, z + d[1] * o + t[1] * l_], 1); s = np.clip(.13 + .13 * r.pareto(1.8, m_), .13, .75) * np.exp(-(o - .9) / 6); nm = r.integers(3, size=m_); T = TRSn(np.stack([q[:, 0], fhs(q[:, 0], q[:, 1]) - .20 * s, q[:, 1]], 1), r.uniform(0, 360, m_), s, norm(r.normal(0, .3, (m_, 3)) + [0, 1, 0])); C = rock(m_); got += [(q[i, 0], q[i, 1], s[i]) for i in range(m_)]
        for i in range(m_):
            b.put(NM[nm[i]], T[i], C[i]); n += 1
            if s[i] > .30: c += encrust(NM[nm[i]], T[i], int(4 + 9 * s[i]), SML + BK[:3], 7000 + n, .32, .45 + .55 * min(s[i], 1), fam, .72, floor=fhs, top=.25)
    b.count('谷側の岩棚の岩' if area is None else '手前の段差の岩', n); b.count('土手の株', c)
    if area is None: mark('3c', '中物', '谷側の斜面の岩棚と崩れ石', (float(P[0][0]), float(fhs(*P[0])) + .5, float(P[0][1])))
    return np.array(got)
def front():
    """庭の手前の縁（z>17）から砂へ：擁壁の端と縁に石を寄せ、小株と小石を数m〜十m散らす。離れるほど小さくまばら"""
    r = np.random.default_rng(288); NM = ['rocA', 'rocB', 'rocC']; BK = [('stagB', 1.), ('fingA', 1.), ('clubB', .9), ('brainA', .9), ('roseB', .9), ('spoB', .8), ('fingC', .7), ('clubA', .7)]; m = 900; u = np.where(r.random(m) < .45, np.array([uw(k, 18.) for k in range(4)] + [61.])[r.integers(5, size=m)] + r.normal(0, 1.3, m), r.uniform(7, 66, m)); z = 17.4 + r.gamma(1.4, 2.6, m); k = (r.random(m) < .60 * np.exp(-np.maximum(z - 19, 0) / 5) * ss(-.16, .10, fbm(np.stack([u, 0 * u, z], 1), .22, 2, 289))) & (u > 7) & (z < 33); u, z = u[k], z[k]; x = u + px(z); s = np.clip(.16 + .17 * r.pareto(1.7, len(x)), .16, 1.1) * np.exp(-np.maximum(z - 19, 0) / 14); nm = r.integers(3, size=len(x)); T = TRSn(np.stack([x, fhs(x, z) - .20 * s, z], 1), r.uniform(0, 360, len(x)), s, norm(r.normal(0, .25, (len(x), 3)) + [0, 1, 0])); C = np.clip(lch(np.clip(.90 + r.normal(0, .03, len(x)), .7, .95), .04, r.choice([20, 330, 60, 300], len(x))) / .86, .5, 1.25)
    crag([], NM, BK, lambda m_: np.clip(lch(np.clip(.90 + r.normal(0, .03, m_), .7, .95), .04, r.choice([20, 330, 60, 300], m_)) / .86, .5, 1.25), area=([6, 17.3], [66, 27], 7.5, 60))          # 擁壁の先に残る地形の段差を岩で受ける
    # 小さな礁の島：石2〜4個を寄せた塊。庭の縁から z=31 まで、離れるほど間があいて小さい
    J = poisson([9, 18.6], [70, 31.5], lambda x, z: 2.6 + .16 * (z - 18), 6000, 292, lambda x, z: np.exp(-(z - 18.5) / 8)); J = J[J[:, 0] - px(J[:, 1]) > 8]; A = []
    for (x0, z0) in J:
        S0 = r.uniform(.8, 1.75) * (1 - .035 * (z0 - 18)); m_ = int(r.integers(2, 5)); a = r.uniform(0, 6.28) + np.arange(m_) * 2.2; w = S0 * np.r_[1, r.uniform(.35, .75, m_ - 1)]; o = np.r_[0, .62 * (S0 + w[1:]) * r.uniform(.6, .9, m_ - 1)]; A.append(np.stack([x0 + o * np.sin(a), z0 + o * np.cos(a), w], 1))
    A = np.concatenate(A); y_ = np.min([fhs(A[:, 0] + .45 * A[:, 2] * p_, A[:, 1] + .45 * A[:, 2] * q_) for p_, q_ in ((1, 0), (-1, 0), (0, 1), (0, -1))], 0); T2 = TRSn(np.stack([A[:, 0], y_ + .07 * A[:, 2], A[:, 1]], 1), r.uniform(0, 360, len(A)), A[:, 2], norm(r.normal(0, .12, (len(A), 3)) + [0, 1, 0])); n2 = r.integers(3, size=len(A)); T = np.concatenate([T, T2]); nm = np.r_[nm, n2]; x = np.r_[x, A[:, 0]]; z = np.r_[z, A[:, 1]]; s = np.r_[s, A[:, 2]]; C = np.concatenate([C, np.clip(lch(np.clip(.88 + r.normal(0, .03, len(A)), .7, .95), .045, r.choice([20, 330, 60, 300], len(A))) / .86, .5, 1.25)]); b.count('手前の礁の島', len(J))
    for i in range(3): b.put(NM[i], T[nm == i], C[nm == i])
    c = 0
    for i in np.nonzero(s > .60)[0]: f = float(fbm(np.array([[x[i], 0, z[i]]]), .10, 2, 8)[0]); c += encrust(NM[nm[i]], T[i], int(5 * s[i]), BK, 9000 + i, .4, .95, FAMS[0 if f < -.05 else 1 if f < .07 else 2], .66, floor=fhs, top=.5)
    for i in np.nonzero(s > .30)[0]: f = float(fbm(np.array([[x[i], 0, z[i]]]), .10, 2, 8)[0]); c += encrust(NM[nm[i]], T[i], int(4 + 9 * s[i]), SML + [('stagB', 1.), ('fingA', 1.), ('clubB', .9), ('brainA', .7)], 8000 + i, .32, .45 + .5 * min(s[i], 1), FAMS[0 if f < -.05 else 1 if f < .07 else 2], .72, floor=fhs, top=.25)
    m = 9000; uu = r.uniform(6.5, 68, m); zz = 17.2 + r.gamma(1.3, 3.2, m); xx = uu + px(zz); d, i_ = cKDTree(np.stack([x, z], 1)).query(np.stack([xx, zz], 1)); far = np.maximum(zz - 19, 0); cl = ss(.0, .22, fbm(np.stack([uu, 0 * uu, zz], 1), .42, 2, 290)); k = (d > s[i_] * .55) & (zz < 32) & (r.random(m) < (.55 * np.exp(-d / .7) + .20 * cl) * np.exp(-far / 7)); xx, zz, far = xx[k], zz[k], far[k]; sprout(r, xx, zz, far * .8)
    m = 9000; uu = r.uniform(6.5, 68, m); zz = 17.0 + r.gamma(1.3, 3.4, m); q = np.stack([uu, 0 * uu, zz], 1); k = (zz < 33) & (r.random(m) < (.05 + .55 * ss(-.05, .16, fbm(q, .5, 2, 291))) * np.exp(-np.maximum(zz - 19, 0) / 7)); uu, zz = uu[k], zz[k]; nm = np.where(r.random(len(uu)) < .5, 'pebA', 'pebB')
    for q in ('pebA', 'pebB'): w = nm == q; put(q, uu[w] + px(zz[w]), zz[w], r.uniform(.7, 1.9, w.sum()), r.uniform(0, 360, w.sum()), y=fhs(uu[w] + px(zz[w]), zz[w]), sink=.02)
    b.count('手前の縁の石', len(x)); b.count('手前の縁の株', c + len(xx)); b.count('手前の縁の小石', len(uu)); mark('3b', '痕跡', '庭の手前の縁からこぼれた石と小株', (float(x[0]), float(fhs(x[0], z[0])) + .1, float(z[0])))
def bank():
    """外縁の岩組みの土手と、砂側へほどける礁：岩棚の縁に岩を据え、裾へ崩れ石、岩の上だけに株、外へ行くほど小さくまばらに"""
    r = np.random.default_rng(88); gu = np.arange(59.5, 80, .1); BK = [('stagB', 1.), ('fingA', 1.), ('clubB', .9), ('brainA', .9), ('roseB', .9), ('spoB', .8), ('fingC', .7), ('clubA', .7)]; NM = ['rocA', 'rocB', 'rocC']; n = c = 0; GAP = []; rock = lambda m: np.clip(lch(np.clip(.90 + r.normal(0, .03, m), .7, .95), .04, r.choice([20, 330, 60, 300], m)) / .86, .5, 1.25)
    inv = lambda v, z: np.array([gu[np.argmax(bankv(gu, np.full(len(gu), b_)) >= a_)] for a_, b_ in zip(np.atleast_1d(v), np.atleast_1d(z))])
    for j, v0 in enumerate((1 / 6, .5, 5 / 6)):                                                          # 段差ごとに、裾から積む下の岩と、棚の縁へ頭を出す上の岩。高さは段差を測って合わせ、下腹を必ず埋める
        z = 18.5 - r.uniform(0, 1.5)
        while z > -53:
            sx = r.uniform(1.25, 2.4); z -= sx * .5; w = float(fbm(np.array([[7. * j, 0, z]]), .35, 2, 89)[0])
            if w > -.20:
                u = inv(v0 + r.normal(0, .02), z)[0]; du = (inv(v0, z + .8)[0] - inv(v0, z - .8)[0]) / 1.6; f = float(fbm(np.array([[u, 0, z]]), .10, 2, 8)[0]); fam = FAMS[0 if f < -.05 else 1 if f < .07 else 2]; a_, b_ = [float(np.median(fhs(u + o + float(px(z)), z + np.array([-.4, 0, .4]) * sx))) for o in (-.7, .8)]; b_ = min(b_, float(np.min(fhs(u + .8 + float(px(z)), z + np.array([-.4, 0, .4]) * sx))) + .1); H = max(a_ - b_, .25); live = r.random() < .62
                for low in (1, 0):
                    zz = z + r.normal(0, .3) * sx * low; q = NM[r.integers(3)]; g_ = 1.35 if q == 'rocC' else .85 if q == 'rocB' else 1.; sy = (.62 * H + .30) / .66 * r.uniform(.9, 1.15); y = b_ - .15 + .21 * sy if low else a_ + r.uniform(.02, .20) - .45 * sy; M = TRS([u + (.30 if low else -.28) + float(px(zz)), y, zz], np.degrees(np.arctan2(du, 1)) + 90 + r.normal(0, 13), (sx * g_, sy, r.uniform(1.0, 1.35) * g_)); b.put(q, M, rock(1) * r.uniform(.80, 1.0)); n += 1
                    if live or r.random() < .25: c += encrust(q, M, int(r.integers(2, 7)), BK, 2000 + n, .45, 1.0, fam, .66, floor=fhs, top=.55); c += encrust(q, M, 13, SML, 2600 + n, .4, .95, fam[::-1], .70, floor=fhs, top=.52)
            elif z < -20 and z > -51: GAP += [(float(inv(v0, q_)[0]), q_) for q_ in (z, z - 1.5)]
            z -= sx * r.uniform(.30, .55) + (r.uniform(.4, 1.4) if w < -.20 else 0)
    b.count('土手の岩', n); b.count('土手の株', c); CR = crag(GAP, NM, BK, rock)
    # 崩れ石：裾へ大きいものほど遠く転がる。砂に三分の一埋まる
    m = 3200; z = r.uniform(-52, 18, m); v = .35 + r.gamma(2.2, .33, m); k = (r.random(m) < np.exp(-np.maximum(v - .9, 0) * 1.3) * (.25 + ss(-.12, .15, fbm(np.stack([0 * z, 0 * z, z], 1), .3, 2, 90)))) & (v < 3.2); z, v = z[k], v[k]; u = inv(v, z); k = u > 60; z, v, u = z[k], v[k], u[k]; x = u + px(z); s = np.clip(.12 + .13 * r.pareto(1.7, len(z)), .12, .85); nm = r.integers(3, size=len(z)); up = norm(r.normal(0, .3, (len(z), 3)) + [0, 1, 0])
    # 砂側へほどける礁：z<-50 の東の縁の外、数m〜十数m
    m2 = 420; z2 = r.uniform(-80, -50, m2); u2 = 62 + r.gamma(1.6, 5.0, m2); k = (r.random(m2) < np.exp(-np.maximum(u2 - 66, 0) / 7) * ss(-.12, .10, fbm(np.stack([u2, 0 * z2, z2], 1), .22, 2, 87))) & (u2 < 88); z2, u2 = z2[k], u2[k]; x = np.r_[x, u2 + px(z2)]; z = np.r_[z, z2]; s = np.r_[s, np.clip(.14 + .16 * r.pareto(1.8, len(z2)), .14, 1.05) * np.exp(-np.maximum(u2 - 68, 0) / 22)]; nm = np.r_[nm, r.integers(3, size=len(z2))]; up = np.concatenate([up, norm(r.normal(0, .25, (len(z2), 3)) + [0, 1, 0])]); y = fhs(x, z); T = TRSn(np.stack([x, y - .20 * s, z], 1), r.uniform(0, 360, len(x)), s, up); C = rock(len(x))
    for i in range(3): b.put(NM[i], T[nm == i], C[nm == i])
    b.count('崩れ石', len(x)); c = 0
    for i in np.nonzero(s > .34)[0]: f = float(fbm(np.array([[x[i], 0, z[i]]]), .10, 2, 8)[0]); fam = FAMS[0 if f < -.05 else 1 if f < .07 else 2]; c += encrust(NM[nm[i]], T[i], int(4 + 9 * s[i]), SML + BK[:3], 3200 + i, .32, .45 + .55 * min(s[i], 1), fam, .72, floor=fhs, top=.25)
    b.count('土手の株', c)
    # 小株：岩のそばから砂へ。離れるほど小さい
    H = np.stack([x, z], 1); tr = cKDTree(H); t2 = cKDTree(np.concatenate([H[s > .22], CR[:, :2]])); m = 9000; zz = r.uniform(-80, 18, m); uu = np.where(zz > -51, UO(zz) + r.uniform(-.6, 13, m), r.uniform(61, 86, m)); xx = uu + px(zz); d, i_ = tr.query(np.stack([xx, zz], 1)); far = np.maximum(uu - np.where(zz > -51, UO(zz) + 5, 67), 0); N = gnormal(xx, zz); k = (d > s[i_] * .55) & (r.random(m) < .75 * np.exp(-d / .55 - far / 6) + .018 * np.exp(-far / 6)) ; k &= ~((zz < -24) & (zz > -56) & (t2.query(np.stack([xx, zz], 1))[0] > .95)); xx, zz, far = xx[k], zz[k], far[k]; sprout(r, xx, zz, far)          # 谷側の斜面では、岩から離れた一株ずつは置かない
    b.count('土手と砂側の小株', len(xx)); mark('3c', '中物', '外縁の岩組みの土手（岩棚・崩れ石・砂の寄り）', (float(UO(0.) + 2), float(fhs(UO(0.) + 2, 0.)) + .5, 0.)); mark('3d', '痕跡', '砂丘へほどける礁の小株', (float(68 + px(-60)), float(fhs(68 + px(-60), -60.)) + .1, -60.))
# ================================================================ 生き物と小物
def grove():
    """円錐の仕立て木立：全景の目から見て、門の輪の奥と大扇の奥に、静かな濃い青緑の面を作る（奥の街の細かさを受け止める）。画面の横位置と距離から置き場所を逆算し、花壇の中だけに植える"""
    c = CAMS['wide']; P = np.array(c['pos'], float); F = norm(np.array(c['look'], float) - P); Rt = norm(np.cross(F, [0, 1, 0])); t = np.tan(np.radians(c['fov']) / 2); r = np.random.default_rng(52); got = []; hz = P[1]
    for (x0, x1), (d0, d1), n, (h0, h1) in (((905, 1056), (30, 46), 7, (3.0, 4.4)), ((1105, 1210), (27, 50), 8, (2.6, 4.6)), ((1045, 1110), (40, 60), 3, (2.6, 3.6)), ((800, 925), (44, 62), 5, (2.8, 4.0))):
        k = 0
        for _ in range(4000):
            xp = r.uniform(x0, x1)
            if 958 < xp < 1003: continue                                                                # 門の輪の真ん中は奥まで抜く
            a = (xp - 600) / 600 * t * 1.6; d = r.uniform(d0, d1); q = P + d * (F + a * Rt); x, z = q[0], q[2]; u = x - float(px(z))
            if z < -49.5 or u < 6 or u > 58 or samp('E', u, z) < .34 or any(np.hypot(x - g[0], z - g[1]) < 1.15 for g in got) or any(np.hypot(u - c_[0], z - c_[1]) < r_ + .35 for c_, r_ in KEEPOUT): continue
            y = float(fh(x, z)); top = hz + d * (463 - r.uniform(402, 432)) / 1089; h = top - y
            if h < 2.2 or h > 7.2: continue
            got.append((x, z)); s = h / 3.0; w = min(s, 1.35) * r.uniform(.9, 1.1); b.put(['cypA', 'cypB'][k % 2], TRS([x, y - .05, z], r.uniform(0, 360), (w, s, w)), np.clip(1 + r.normal(0, .05, 3), .85, 1.15)); KEEPOUT.append(((u, z), .55 * w)); k += 1
            if k == n: break
    b.count('円錐の木立', len(got)); mark('3b', '中物', '円錐の仕立て木立（門の奥の静かな面）', (got[0][0], fh(*got[0]) + 1.5, got[0][1]))
def critters():
    r = np.random.default_rng(77); S = [((8.0, 1.75, -7.5), 9, .75, 'fishA', 250, 1.25), ((23.8, 1.2, -31.0), 26, 2.6, 'fishB', 120, 1.35), ((36.3, -1.0, -17.5), 24, 2.4, 'fishC', 60, 1.4), ((14.0, 1.9, -30.0), 14, 1.6, 'fishC', 200, 1.3), ((17.5, 1.6, -56.0), 22, 2.2, 'fishA', 290, 1.5), ((34, -9.0, -70), 40, 5.0, 'fishB', 330, 2.0), ((22.0, -4.0, -64), 30, 3.2, 'fishA', 20, 1.8), ((47, -4.6, -6), 18, 2.0, 'fishA', 90, 1.4)]
    for c, n, w, f, yaw, s in S:
        X = r.normal(0, 1, (n * 5, 3)) * [w, w * .30, w * .55]; X = X @ rot([0, 1, 0], yaw).T + c; keep = []
        for q in X:
            if all(np.linalg.norm(q - k) > .34 * s for k in keep) and q[1] > fh(q[0], q[2]) + .5: keep.append(q)
            if len(keep) == n: break
        X = np.array(keep); y = yaw + 90 + 28 * fbm(X, .5, 2, 3) + r.normal(0, 7, len(X)); b.put(f, TRSn(X, y, s * r.uniform(.8, 1.2, len(X)), norm(np.c_[r.normal(0, .06, len(X)), np.ones(len(X)), r.normal(0, .06, len(X))])))
    mark('3a', '小物', '蝶々魚の小群', S[0][0]); mark('3b', '小物', '噴水のまわりの魚', S[1][0]); mark('3c', '小物', '大樹をめぐる魚', S[2][0]); mark('3d', '小物', '礁の魚の群れ', S[5][0])
    # 小径の縁：小貝・小石・海星・真珠（水の流れで縁に寄る）
    X = poisson([4, -52], [64, 19], .15, 260000, 21, lambda x, z: (lambda D, E: (E <= .0) * (D < .40) * (.02 + .75 * np.exp(-((D + .10) / .20) ** 2) + .55 * ss(.12, .38, D)))(samp('D', x - px(z), z), samp('E', x - px(z), z)) * (x - px(z) > 5.7) * (.12 + 1.0 * ss(-.05, .12, fbm(np.stack([x, 0 * x, z], 1), .5, 2, 5)))); u = X[:, 0] - px(X[:, 1]); ok = np.ones(len(X), bool)
    for c, q in KEEPOUT: ok &= np.hypot(X[:, 0] - c[0] - px(c[1]), X[:, 1] - c[1]) > q * .9
    X = X[ok]; k = r.choice(9, len(X), p=[.26, .16, .10, .10, .10, .06, .10, .06, .06])
    for i, (n, s0, s1, c) in enumerate((('pebA', .25, .62, None), ('pebB', .3, .7, None), ('scalB', .05, .10, None), ('scalC', .04, .09, None), ('spire0', .07, .15, None), ('naut', .05, .09, None), ('rhoB', .4, .8, FUC), ('pearl', .02, .04, None), ('spire2', .06, .13, None))):
        m = k == i; q = X[m]; s = r.uniform(s0, s1, len(q)); lie = n[:3] in ('sca', 'spi', 'nau'); y = fh(q[:, 0], q[:, 1])
        if lie: R_ = [rot([0, 1, 0], a) @ rot([1, 0, 0], -80 if n[0] == 's' and n[1] == 'c' else 82 if n[:2] == 'sp' else 90) for a in r.uniform(0, 360, len(q))]; h = dict(sca=.06, spi=.20, nau=.30)[n[:3]]; b.put(n, np.array([np.c_[a * t, [p[0], yy + h * t, p[1]]] for a, t, p, yy in zip(R_, s, q, y)]))
        elif n == 'pearl': b.put(n, TRSn(np.stack([q[:, 0], y + s * .85, q[:, 1]], 1), 0, s), lch(np.full(len(q), .92), .04, r.choice([20, 60, 330], len(q))))
        else: put(n, q[:, 0], q[:, 1], s, sink=.02, c=c)
    # 落ち花：薔薇と仕立て木のそばから流れ、縁と敷石の目に溜まる。色はその場の花壇の色
    n = 150000; u_ = r.uniform(5.6, 60, n); z_ = r.uniform(-50, 18, n); D = samp('D', u_, z_); E = samp('E', u_, z_); q = np.stack([u_, 0 * u_, z_], 1); w = (D < .5) * (E < .5) * (.02 + np.exp(-((D + .16) / .20) ** 2)) * ss(.02, .24, fbm(q, .34, 3, 23)); m = r.random(n) < w * .42; u_, z_, q = u_[m], z_[m], q[m]; f = np.clip(np.digitize(fbm(q, .22, 2, 24), [-.12, .03, .16]), 0, 3); fam = [(.80, .10, 5), (.86, .075, 45), (.80, .085, 330), (.90, .05, 80)]; up = norm(np.stack([r.normal(0, .35, len(q)), np.ones(len(q)), r.normal(0, .35, len(q))], 1)); s_ = r.uniform(.7, 1.35, len(q)); b.put('petal', TRSn(np.stack([u_ + px(z_), fh(u_ + px(z_), z_) + .016 + .01 * s_, z_], 1), r.uniform(0, 360, len(q)), s_, up), np.stack([lch(np.clip(fam[a][0] + r.normal(0, .03), .5, .94), fam[a][1], fam[a][2]) for a in f]) / lch(.90, .03, 40)); b.count('落ち花', len(q)); mark('3b', '痕跡', '縁に溜まった落ち花', (u_[0] + px(z_[0]), fh(u_[0] + px(z_[0]), z_[0]), z_[0]))
    b.count('小径の小貝と小石', len(X)); st = X[r.choice(len(X), 60, replace=False)]; [put(f'star{i % 3}', q[0], q[1], r.uniform(.09, .17), sink=.0) for i, q in enumerate(st)]
    for sec, f in (('3a', lambda x, z: z > -10), ('3b', lambda x, z: (z < -12) & (z > -40) & (x < 30)), ('3c', lambda x, z: x > 32), ('3d', lambda x, z: z < -41)):
        m = np.nonzero(f(X[:, 0], X[:, 1]))[0]; nm = ['丸石', '丸石', '帆立の小貝', '帆立の小貝', '巻き貝', 'オウムガイ', '石灰藻の玉', '真珠', '巻き貝']
        for i in m[r.permutation(len(m))[:21]]: mark(sec, '小物', nm[k[i]], (X[i, 0], fh(X[i, 0], X[i, 1]), X[i, 1]))
    for u, z, s in ((20.6, -20.5, .15), (12.4, -28.0, .13), (33.0, 3.0, .15), (44.6, -9.0, .14), (9.4, -50.4, .15), (36.0, -31.0, .14)): x, y, z = lay('crabA', u, z, s, r.uniform(0, 360), 0.); mark('3b' if u < 26 else '3c', '小物', '蟹', (x, y, z))
def quota():
    """台帳：MARK をそのまま表にする（座標は生成器が実際に置いた値）"""
    T = ['# S3 珊瑚庭園 台帳（gen.py が置いた実際の世界座標から自動で書き出す）', '', '3a 右手前 / 3b 一・二の段 / 3c 三〜五の段 / 3d 庭の奥と谷の縁。y は見せ場の高さ。', '']
    for sec in ('3a', '3b', '3c', '3d'):
        L = [m for m in MARK if m[0] == sec]; L.sort(key=lambda m: ['目玉', '中物', '物語', '痕跡', '小物'].index(m[1])); T += [f'## {sec}（' + '・'.join(f'{k}{sum(m[1] == k for m in L)}' for k in ('目玉', '中物', '物語', '痕跡', '小物')) + '）', '', '| 種別 | 名前 | 世界座標 x,y,z | 見え方 |', '|---|---|---|---|'] + [f'| {m[1]} | {m[2]} | {m[3][0]}, {m[3][1]}, {m[3][2]} | {m[4]} |' for m in L] + ['']
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'QUOTA.md'), 'w').write('\n'.join(T))
def main():
    global NURS; import numba; numba.set_num_threads(1)                                                  # 小さな雑音計算を何千回も呼ぶので、並列の待ち合わせを避ける
    recipes(); c = [(np.hypot(v[3][0] - 41.8, v[3][1] + 18), q) for q, v in RECIPE.items() if v[2] == 3]; NURS = min(c)[1]; v = RECIPE[NURS]; RECIPE[NURS] = (1, '苗床') + v[2:]; MIX['苗床'] = (1, ['stagS'], ['stagS'], ['mosC', 'rhoC'], [ROS] * 4, (0, 0, .03))
    floors(); lap('床'); walls(); lap('擁壁'); stairs(); curbs(); pave(); lap('階段・縁石'); features(); frame3a(); lap('造作・3a'); planting(); lap('植え込み'); stories(); reef(); bank(); front(); lap('物語・礁'); critters()
    g = Geo(); [g.add(q, 'sand', (.905, .024, 72)) for q in DRIFT]; b.obj(g.save('s3_drift', smooth=True)); curves('s3_strings', STRING, C=lch(.86, .06, 80)); b.obj(dict(file='s3_strings', mat='pearl')); b.buf = {n: [(M[k], t[k] * (1 if n == 'pavil' else grade(M[k][:, :, 3]).astype(np.float32))) for M, t in L for k in [clear_ring(n, M)] if k.any()] for n, L in b.buf.items()}; b.log['花壇'] = len(RECIPE); b.log['根が浮くので外した株'] = LOST[0]; quota(); return b.write()
if __name__ == '__main__': main(); lap('完')

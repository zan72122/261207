"""S3 庭の造作：真珠と貝の石積み・欄干・階段・敷石・噴水・東屋・珊瑚のアーチ・海馬・シャコ貝・燈・門と、小さな生き物の部品。"""
from species import *
STONE, WARM, TRIM = (.875, .034, 62), (.865, .045, 38), (.915, .024, 80)
def thick(P, I, nu, nv, t):
    """一枚の面 (nu×nv) に厚みを与えて閉じる"""
    N = normals(P, I).astype(float); m = nu * nv; q = np.arange(m).reshape(nu, nv); b = np.concatenate([q[:, 0], q[-1, 1:], q[::-1, -1][1:], q[0, ::-1][1:]]); E = np.concatenate([np.stack([b[:-1], b[1:] + m, b[1:]], 1), np.stack([b[:-1], b[:-1] + m, b[1:] + m], 1)]); t = np.broadcast_to(t, (m,)); return np.concatenate([P, P - N * t[:, None]]), np.concatenate([I, I[:, ::-1] + m, E])
def shell(R=1.0, ribs=11, nu=100, nv=40, col=(ROSE, IVORY), dome=.30, mat=('nacre', 'chalk'), t=.022):
    """帆立貝（表＝白亜の肋、裏＝真珠）。要が原点、+y へ開き、+z へ膨らむ"""
    P, I, w, v = scallop(R, ribs, dome, .05, nu, nv, 150, .02); Q, J = thick(P, I, nu, nv, t * R); g = Geo(); m = len(P); band_ = .5 + .5 * np.sin(v * 26 + 1); C = blend(col[0], col[1], .25 + .45 * v + .3 * w * band_, .02 * fbm(P / R, 5, 3, 1)); g.add((Q, J), mat[1], np.concatenate([C, C])); P2, I2 = box(.34 * R, .16 * R, .10 * R, .03 * R); g.add((P2, I2), mat[1], col[0], M=TRS([0, -.06 * R, .02 * R])); return g
def kit():
    """欄干・石・貝などの繰り返し部品"""
    def balu(rg): P, I = lathe([(.062, 0), (.062, .035), (.045, .05), (.034, .085), (.050, .16), (.062, .23), (.052, .32), (.030, .43), (.026, .47), (.040, .50), (.040, .525), (.058, .545), (.058, .58)], 24, sub=46, mod=lambda T, K: 1 - .05 * np.abs(np.cos(6 * T)) * ss(.12, .2, K) * ss(.78, .7, K)); return out('s3_balu', P, I, tone(P, TRIM, .015, .004, 5, 5), 'pearl', False)
    reg('balu', balu)
    for k in range(5):
        def st(rg, k=k):
            P, I = ico(3); q = lambda v, e: np.sign(v) * np.abs(v) ** e; e = [.34, .30, .38, .28, .42][k]; Q = np.stack([q(P[:, 0], e) * .5, q(P[:, 1], e) * .5, q(P[:, 2], e + .15) * .5], 1); Q = Q * (1 + .07 * fbm(Q, 2.2, 3, 11 * k + 1))[:, None] + .012 * np.stack([fbm(Q, 7, 3, k + s) for s in (1, 2, 3)], 1); return out(f's3_stone{k}', Q, I, tone(Q, [STONE, WARM, (.885, .030, 80), (.855, .040, 20), (.870, .032, 330)][k], .035, .008, 8, 2.2, k), 'chalk' if k % 2 else 'pearl')
        reg(f'stone{k}', st)
    reg('scal', lambda rg: shell(1.0, 13, 130, 46).save('s3_scal', 50)); reg('scalB', lambda rg: shell(1.0, 9, 72, 26, ((.84, .075, 45), IVORY), .34).save('s3_scalB', 50)); reg('scalC', lambda rg: shell(1.0, 10, 72, 26, ((.82, .06, 310), (.92, .025, 60)), .30).save('s3_scalC', 50)); reg('scalD', lambda rg: shell(1.0, 8, 64, 24, ((.84, .06, 200), (.92, .025, 100)), .36).save('s3_scalD', 50))
    def pearl(rg): spheres('s3_pearl', [[0, 0, 0]], [1.0]); return dict(file='s3_pearl', mat='pearl_s')
    reg('pearl', pearl)
    def bub(rg): spheres('s3_bub', [[0, 0, 0]], [1.0]); return dict(file='s3_bub', mat='bubble')
    reg('bub', bub)
    for k, (R, tr, wh, rb, c) in enumerate(((.24, 7, .55, 0, ((.80, .09, 40), (.94, .04, 70))), (.34, 6, .7, 9, ((.78, .08, 330), (.93, .04, 20))), (.20, 10, .5, 0, ((.80, .075, 200), (.94, .03, 90))))):
        reg(f'spire{k}', lambda rg, k=k, R=R, tr=tr, wh=wh, rb=rb, c=c: (lambda P, I, u, v: out(f's3_spire{k}', P, I, blend(c[0], c[1], .5 + .5 * np.sin(v * 6.28 * 2 + u * 3), .10 * (u - .4) + .02 * fbm(P, 9, 2, 1)), 'nacre'))(*spire(1.0, R, tr, wh, rb, nv=26)))
    reg('naut', lambda rg: (lambda P, I, u, v: out('s3_naut', P, I, blend((.93, .03, 70), (.74, .11, 38), ss(.35, .75, .5 + .5 * np.sin(u * 62)) * (.5 + .5 * np.cos(v * 6.28)) * ss(1.0, .55, u)), 'nacre'))(*nautilus(1.0, nu=200, nv=36)))
    for k, c in enumerate((((.72, .14, 30), (.92, .07, 70)), ((.70, .11, 300), (.92, .05, 330)), ((.80, .12, 80), (.95, .05, 95)))): reg(f'star{k}', lambda rg, k=k, c=c: (lambda P, I, v: out(f's3_star{k}', P + normals(P, I) * (.018 * np.exp(-(cell(P, 9, 2)[:, 0] / .3) ** 2))[:, None], I, blend(c[0], c[1], .85 * np.exp(-(cell(P, 9, 2)[:, 0] / .3) ** 2) + .1 * v)))(*star(1.0, 5, .24, 150, 30)))
def clams():
    """口を開けたシャコ貝：下の殻・上の殻・柔らかな外套の縁取り・大粒の真珠。前(+z)へ開く"""
    for k, (cs, cm) in enumerate(((((.90, .035, 60), (.84, .06, 20)), ((.70, .11, 200), (.92, .07, 180))), (((.89, .035, 340), (.80, .08, 330)), ((.68, .13, 310), (.92, .06, 350))), (((.91, .035, 85), (.86, .07, 55)), ((.72, .13, 20), (.94, .06, 60))))):
        def f(rg, k=k, cs=cs, cm=cm):
            g = Geo(); P, I, v = clam(1.0, 5, .42, 170, 56, .05); n = len(P) // 2; uu = np.tile(np.repeat(np.linspace(-1, 1, 170), 56), 2); P = P + np.stack([uu * .46 * (1 - v) ** 1.25, 0 * v, -.04 * (1 - v) ** 3 * (1 - uu ** 2)], 1); C = np.concatenate([blend(cs[1], cs[0], .5 + .5 * np.sin(v[:n] * 34), .02 * fbm(P[:n], 6, 3, 1)), blend(cs[0], cs[1], .55 * v[n:] ** 3)]); io = (I < n).any(1); th = np.radians(50); A = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float); B = np.array([[1, 0, 0], [0, np.sin(th), np.cos(th)], [0, np.cos(th), -np.sin(th)]]) * [1, 1, 1]
            for Rm, fl in ((A, 1), (B * [-1, 1, 1], 1)):
                for q, m in ((io, 'chalk'), (~io, 'nacre')): J = I[q]; g.add((P, J if np.linalg.det(Rm) > 0 else J[:, ::-1]), m, C, M=np.c_[Rm, [0, .42, 0]])
            def mant(U, V):                                                                                # 外套：殻の内側に沿う柔らかな座布団。縁は波打つ襞
                t = (2 * U - 1) * np.radians(63); U = (t / np.radians(74) + 1) / 2; w = np.cos(U * 10 * np.pi); a = V * 2 * np.pi; q = .60 + .315 * np.cos(a) * (1 - .25 * np.abs(2 * U - 1) ** 2); k = q ** .8; r = k * (1 - .10 * np.abs(2 * U - 1) ** 2.5) * (1 + .09 * w * q ** 3); z = .42 * np.sin(np.pi * np.clip(q * .72 + .05, 0, 1)) + .085 * w * q ** 1.6; up = .045 + .060 * np.maximum(np.sin(a), -.2) + .022 * np.sin(U * 94) * np.clip(np.cos(a), 0, 1) ** 2 * (np.sin(a) > -.5); return np.stack([np.sin(t) * r * 1.06, .42 - z + up, np.cos(t) * r * .97], -1)
            P2, I2 = surf(mant, 210, 26, cv=True); P2 = np.concatenate([P2, P2[:26].mean(0)[None], P2[-26:].mean(0)[None]]); m2 = 210 * 26; j_ = np.arange(26); I2 = np.concatenate([I2, np.stack([0 * j_ + m2, j_, (j_ + 1) % 26], 1), np.stack([0 * j_ + m2 + 1, m2 - 26 + (j_ + 1) % 26, m2 - 26 + j_], 1)]); va = np.tile(np.arange(26) / 26 * 2 * np.pi, 210); I2 = I2 if normals(P2, I2)[np.tile(np.arange(26), 210) == 6 if False else slice(6, 5000, 26), 1].mean() > 0 else I2[:, ::-1]; g.add((P2, I2), 'soft', blend(cm[0], cm[1], np.r_[.5 + .5 * np.cos(va), 0, 0] ** 2 * .8 + .1, .05 * np.sin(np.r_[np.repeat(np.linspace(0, 1, 210), 26), 0, 0] * 94)))
            B0, J0 = ico(4); g.add((B0 * .17 + [0, .36, .50], J0), 'pearl_s', (.93, .025, 60)); q_ = lambda v, e: np.sign(v) * np.abs(v) ** e; Bz = np.stack([q_(B0[:, 0], .6) * .47, B0[:, 1] * .085 + .42, B0[:, 2] * .10 - .015], 1); g.add((Bz * (1 + .03 * np.cos(B0[:, :1] * 22)), J0), 'chalk', blend(cs[1], cs[0], .5 + .5 * np.cos(B0[:, 0] * 22))); return g.save(f's3_clam{k}', 60)
        reg(f'clam{k}', f)
def seahorse(name, C0, C1, mat, h=.011, eye=True):
    """海馬：背骨の S 字を紐の彫刻で。高さ約 1.0、顔は +z"""
    def f(rg):
        from sculpt import Clay, bake, polygonize
        S = np.array([(.10, .905, .050), (.055, .925, .072), (-.005, .90, .070), (-.045, .83, .062), (-.040, .74, .078), (.005, .64, .108), (.030, .54, .118), (.012, .44, .098), (-.030, .34, .070), (-.055, .25, .052), (-.045, .16, .042), (.005, .085, .035), (.075, .065, .030), (.125, .105, .025), (.120, .160, .021), (.078, .172, .018), (.055, .140, .015), (.070, .118, .012)]); X = np.c_[0 * S[:, 0], S[:, 1], S[:, 0]]; q = spline(np.c_[X, S[:, 2]], 90); c = Clay(); c.loft(q[:, :3], q[:, 3], (1, 0, 0), .78, 1.0, k=.02); c.loft([[0, .915, .12], [0, .885, .20], [0, .868, .262], [0, .862, .280]], [.044, .024, .023, .032], k=.05); 
        for a in range(5): e = np.radians(-50 + 25 * a); c.loft([[0, .955, .03], [.045 * np.sin(e), 1.01 + .030 * np.cos(e), .03 - .02 * abs(a - 2)]], [.020, .008], k=.02)
        for sx in (-1, 1): c.ball([sx * .042, .925, .085], .024, k=.012)
        fl = bake(c, [-.17, -.0, -.22], [.17, 1.09, .33], h); P, I = polygonize(fl); T = cKDTree(q[:, :3]); d, i = T.query(P); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q[:, :3], axis=0), axis=1))]); N = normals(P, I); body = np.exp(-((d - q[i, 3] * .9) / .03) ** 2) * (i > 12); rd = .5 + .5 * np.cos(s[i] * 2 * np.pi / .046); P = P + N * (.0065 * (rd - .4) * body)[:, None]; g = Geo().add((P, I), mat, blend(C0, C1, .35 * rd * body + .5 * ss(-.03, .10, P[:, 2] - q[i, 2]), .02 * fbm(P, 8, 3, 1)))
        def fin(U, V): a = np.radians(200 + 70 * (U - .5) * 2 * .55); r = .10 + .125 * V * (1 - .35 * np.abs(2 * U - 1) ** 2); return np.stack([.010 * np.sin(U * 40) * V, .60 + np.sin(a) * r * -.2 + (U - .5) * .20 * (1 + .5 * V), .02 + np.cos(a) * r], -1)
        P2, I2 = surf(fin, 44, 10); Q, J = thick(P2, I2, 44, 10, .007); g.add((Q, J), mat, blend(C1, C0, .4 + .4 * np.sin(np.tile(np.repeat(np.linspace(0, 1, 44), 10), 2) * 40)))
        if eye:
            B, J = ico(3)
            for sx in (-1, 1): g.add((B * .0135 + [sx * .060, .930, .092], J), 'pearl_s', (.30, .05, 280)); g.add((B * .0045 + [sx * .070, .935, .099], J), 'pearl_s', (.94, .02, 90))
        return g.save('s3_' + name, 60)
    return reg(name, f, C0)
def fish(name, cols, L=.16):
    """蝶々魚：丸い体・ちいさな口・長い背びれ。前が +z"""
    def f(rg):
        z = np.array([-.42, -.36, -.26, -.12, .05, .20, .32, .41, .47, .50]); up = np.array([.055, .075, .17, .27, .31, .27, .17, .085, .045, .0]); lo = np.array([.055, .070, .15, .24, .28, .24, .14, .06, .025, .0]); wd = np.array([.012, .022, .055, .085, .10, .098, .078, .048, .026, .0]); t = np.linspace(0, 1, 46); s = np.linspace(0, 1, 10); q = spline(np.stack([z, up, lo, wd], 1), 46); a = np.arange(26) * 2 * np.pi / 26; c, sn = np.cos(a), np.sin(a); yy = np.where(sn[None] > 0, q[:, 1:2] * sn[None], q[:, 2:3] * sn[None]); P = np.stack([q[:, 3:4] * np.sign(c)[None] * np.abs(c)[None] ** .85, yy, np.repeat(q[:, :1], 26, 1)], -1).reshape(-1, 3); I = tri_grid(46, 26, False, True)[:, ::-1]; Z = P[:, 2]; g = Geo(); base, bnd, tl = cols; w = np.exp(-((Z - .31 - .10 * P[:, 1]) / .035) ** 2) + .9 * np.exp(-((Z + .30 + .1 * P[:, 1]) / .03) ** 2); w2 = .5 + .5 * np.sin((Z - P[:, 1] * .8) * 46); C = blend(base, (.95, .02, 80), .55 * w2 * ss(.25, -.1, np.abs(P[:, 1])) + .3 * ss(.05, -.25, P[:, 1])); w = np.clip(w, 0, 1)[:, None]; C = C * (1 - w) + lch(*bnd) * w; g.add((P * L, I), 'fish', C)
        def fin(pts, th=.012):
            X = np.asarray(pts, float); V, J = extrude(X, th, .004); V = np.stack([V[:, 1] - th / 2, V[:, 0], V[:, 2]], 1); return V, J[:, ::-1] if ((V[J].mean(1) - V.mean(0)) * np.cross(V[J[:, 1]] - V[J[:, 0]], V[J[:, 2]] - V[J[:, 0]])).sum() < 0 else J
        u = np.linspace(0, 1, 16); dor = np.concatenate([np.stack([.16 + .19 * np.sin(np.pi * (.12 + .80 * u)) ** .7 + .10 * u * (1 - u) * 2, .22 - .62 * u], 1), np.stack([np.interp(u[::-1], [0, .4, .8, 1], [.20, .24, .12, .05]), .22 - .60 * u[::-1]], 1)]); tail = np.array([(.05, -.40), (.10, -.50), (.17, -.62), (.12, -.63), (.0, -.60), (-.12, -.63), (-.17, -.62), (-.10, -.50), (-.05, -.40)])
        for X, k in ((dor, 0), (dor * [-.92, 1], 0), (tail, 1)): V, J = fin(X); g.add((V * L, J), 'fish', blend(tl, base, ss(.42, .10, np.abs(V[:, 1])) if not k else ss(-.6, -.42, V[:, 2])))
        B, J = ico(3)
        for sx in (-1, 1): g.add((B * .034 * L + np.array([sx * .066, .055, .335]) * L, J), 'fish', (.92, .04, 90)); g.add((B * .023 * L + np.array([sx * .083, .056, .340]) * L, J), 'fish', (.20, .04, 285)); V, I2 = fin(np.array([(-.02, .12), (.06, .02), (.03, -.10), (-.05, -.10), (-.07, .0)]), .010); g.add((xf(V * L, TRS([sx * .10 * L, -.05 * L, .02 * L], sx * -24)), I2), 'fish', tl)
        return g.save('s3_' + name, 60)
    return reg(name, f)
def crab(name, C0, C1, shellk=None):
    """蟹（shellk があればヤドカリ：巻き貝を背負う）。前が +z、幅約 1"""
    def f(rg):
        g = Geo(); B, J = ico(4); q = lambda v, e: np.sign(v) * np.abs(v) ** e; P = np.stack([q(B[:, 0], .8) * .34, q(B[:, 1], .9) * .15 + .20, q(B[:, 2], .8) * .25], 1) * (.8 if shellk is not None else 1); g.add((P, J), 'coral', blend(C0, C1, .5 + .5 * np.cos(cell(P, 9, 2)[:, 0] * 5) * (P[:, 1] > .2), -.06 * (P[:, 1] < .18)))
        for sx in (-1, 1):
            for k in range(4 if shellk is None else 3): a = np.radians(-38 + 30 * k); d = np.array([sx * np.cos(a), 0, -np.sin(a)]); X = spline(np.stack([d * .24 + [0, .20, 0], d * .42 + [0, .30, 0], d * .56 + [0, .12, 0], d * .62 + [0, -.01, 0]]), 12); V, I = tube(X, np.interp(np.linspace(0, 1, 12), [0, .4, .8, 1], [.036, .040, .024, .006]), 8); g.add((V, I), 'coral', blend(C0, C1, np.repeat(np.linspace(0, 1, 12), 8).tolist() + [0, 1]))
            X = spline(np.array([[sx * .22, .20, .16], [sx * .40, .25, .26], [sx * .36, .24, .40]]), 9); V, I = tube(X, .042, 9); g.add((V, I), 'coral', C0); c = np.array([sx * .30, .25, .50])
            for m, s in ((1, 1.0), (-1, .62)): Q = B * [.075 * s + .01, .062, .135]; Q = Q @ rot([0, 1, 0], sx * m * 14).T; g.add((Q + c + [m * sx * .048, 0, .04 * (s < 1)], J), 'coral', blend(C0, C1, ss(-.05, .13, Q[:, 2])))
            V, I = tube(np.array([[sx * .09, .30, .18], [sx * .10, .40, .22]]), .016, 7); g.add((V, I), 'coral', C1); g.add((B * .036 + [sx * .10, .42, .23], J), 'pearl_s', (.22, .04, 285)); g.add((B * .012 + [sx * .108, .437, .259], J), 'pearl_s', (.94, .02, 90))
        if shellk is not None: P, I, u, v = spire(.95, .30, 6, .65, 8 if shellk else 0, nv=24); c = (((.80, .09, 40), (.94, .04, 70)), ((.78, .08, 320), (.94, .04, 30)), ((.80, .08, 200), (.95, .03, 90)))[shellk]; g.add((P, I), 'nacre', blend(c[0], c[1], .5 + .5 * np.sin(v * 12.6 + u * 3)), M=np.c_[rot([1, 0, 0], -62) @ np.eye(3), [0, .30, -.02]])
        return g.save('s3_' + name, 60)
    return reg(name, f, C0)
# ---------------------------------------------------------------- 建てる物
def plaza(name, R, rings=9, cols=None, hub=.5):
    """円い敷石の広場：輪ごとに目地をずらした扇形の石。貝の放射模様"""
    cols = cols or [(.90, .030, 70), (.87, .055, 20), (.89, .035, 60), (.86, .050, 200), (.90, .030, 80), (.86, .050, 330)]
    def f(rg):
        g = Geo(); e = np.linspace(hub, R, rings + 1); P, I = lathe([(0.001, .05), (hub - .015, .05), (hub - .015, -.3)][::-1], 40); g.add((P, I), 'nacre', (.90, .04, 20))
        for i in range(rings):
            r0, r1 = e[i], e[i + 1]; n = 8 * max(1, int(round(2 * np.pi * (r0 + r1) / 2 / .42 / 8))); sh = .5 * (i % 2)
            for k in range(n):
                a0, a1 = 2 * np.pi * (k + sh) / n, 2 * np.pi * (k + 1 + sh) / n; gp = .006 / ((r0 + r1) / 2); t = np.linspace(a0 + gp, a1 - gp, 6); lob = .10 * (r1 - r0) * np.sin(np.pi * np.linspace(0, 1, 6)); X = np.concatenate([np.stack([np.sin(t), np.cos(t)], 1) * (r1 - .012 + lob)[:, None], (np.stack([np.sin(t), np.cos(t)], 1) * (r0 + lob)[:, None])[::-1]]); V, J = extrude(X, .30 + rg.uniform(-.004, .004), .010); w = (k // max(1, n // 16) + i) % 2; c = cols[(i // 2 * 2 + w) % len(cols)]; g.add((V - [0, .25, 0], J), 'tile' if w else 'pearl', (c[0] + rg.uniform(-.02, .02), c[1], c[2] + rg.uniform(-6, 6)))
        a = np.linspace(0, 2 * np.pi, 121)[:-1]; V, J = sweep(np.stack([np.sin(a) * (R + .11), 0 * a, np.cos(a) * (R + .11)], 1), np.array([(-.10, -.3), (.10, -.3), (.10, .06), (.06, .10), (-.06, .10), (-.10, .06)]), closed=True); g.add((V, J), 'pearl', tone(V, TRIM, .02, .005, 6, 2)); return g.save('s3_' + name, 30)
    return reg(name, f)
def basin(R, depth, lobes, y, col, g, mat='pearl', n=160):
    P, I = lathe([(.10 * R, -.42 * depth), (.16 * R, -.40 * depth), (.30 * R, -.10 * depth), (.62 * R, .30 * depth), (.92 * R, .78 * depth), (1.0 * R, 1.0 * depth), (.985 * R, 1.06 * depth), (.93 * R, 1.0 * depth), (.80 * R, .80 * depth), (.45 * R, .50 * depth), (.001, .42 * depth)], n, sub=70, mod=lambda T, K: 1 + (.055 * np.abs(np.cos(lobes * T / 2)) ** .7 - .02) * ss(.08, .4, K) * ss(1.0, .82, K)); P[:, 1] += .10 * depth * np.abs(np.cos(lobes * np.arctan2(P[:, 0], P[:, 2]) / 2)) * ss(.75, 1.0, np.hypot(P[:, 0], P[:, 2]) / R); g.add((P + [0, y, 0], I), mat, tone(P, col, .015, .006, 6, 1.5)); return P
def fountain():
    """三段の貝の水盤と、頂の大真珠（全高 5.0m）"""
    def f(rg):
        g = Geo(); a = np.linspace(0, 2 * np.pi, 161)[:-1]; oc = 2.05 * (1 + .045 * np.cos(8 * a)); P, I = sweep(np.stack([np.sin(a) * oc, 0 * a, np.cos(a) * oc], 1), np.array([(-.17, -.2), (.17, -.2), (.17, .06), (.12, .10), (.10, .34), (.15, .40), (.18, .46), (.14, .51), (-.14, .51), (-.18, .46), (-.12, .38), (-.12, -.1)]), closed=True); g.add((P, I), 'pearl', tone(P, TRIM, .02, .006, 6, 1.5)); P, I = lathe([(1.95, -.1), (1.95, .16), (.6, .18), (.001, .18)], 80); g.add((P, I), 'tile', (.84, .06, 195))
        for r, y0, y1, c in ((.40, .0, 1.36, IVORY), (.25, 1.55, 2.60, PEACH), (.155, 2.78, 3.66, IVORY)): h = y1 - y0; P, I = lathe([(r * 1.5, 0), (r * 1.5, .07 * h), (r * 1.1, .12 * h), (r * .72, .24 * h), (r * .86, .5 * h), (r * .62, .76 * h), (r * .85, .88 * h), (r * 1.15, h)], 96, sub=60, mod=lambda T, K: 1 - .07 * np.abs(np.cos(6 * T + K * 2.4))); g.add((P + [0, y0, 0], I), 'pearl', tone(P, c, .02, .006, 6, 2))
        for R, d, l, y, c in ((1.42, .46, 16, 1.36, (.885, .050, 15)), (.92, .34, 12, 2.60, (.895, .042, 45)), (.55, .24, 10, 3.62, (.90, .036, 75))): basin(R, d, l, y, c, g)
        for y, R in ((1.40, 1.38), (2.64, .90), (3.64, .54)):                                              # 盤の下を支える小貝の持ち送り
            for k in range(8): s = shell(.30 * R / 1.38 + .05, 7, 40, 16, (WARM, TRIM), .3, ('pearl', 'pearl'), .03); t = np.radians(45 * k); g.join(s, np.c_[rot([0, 1, 0], 45 * k) @ rot([1, 0, 0], 40), np.array([np.sin(t), 0, np.cos(t)]) * R * .26 + [0, y - .16 * R / 1.38, 0]])
        for k in range(6): s = shell(.50, 9, 60, 24, (ROSE, TRIM), .34, ('nacre', 'pearl'), .02); t = 60 * k; g.join(s, np.c_[rot([0, 1, 0], t) @ rot([1, 0, 0], 26), np.array([np.sin(np.radians(t)), 0, np.cos(np.radians(t))]) * .13 + [0, 3.98, 0]])
        B, J = ico(5); g.add((B * .40 + [0, 4.60, 0], J), 'pearl_s', (.93, .026, 50)); return g.save('s3_fount', 34)
    reg('fount', f)
def pavilion():
    """貝屋根の東屋：八本柱・貝の軒・帆立の瓦を葺いた丸屋根（全高 6.6m、半径 2.7m）"""
    def f(rg):
        g = Geo()
        for i, (r, h) in enumerate(((3.35, .16), (3.02, .32), (2.70, .48))): P, I = lathe([(r, -.5), (r, h - .03), (r - .03, h), (.001, h)], 96); g.add((P, I), 'pearl' if i < 2 else 'tile', tone(P, TRIM if i < 2 else (.89, .04, 30), .02, .006, 6, 1))
        for k in range(8):
            a = np.radians(45 * k + 22.5); p = np.array([np.sin(a), 0, np.cos(a)]) * 2.25 + [0, .48, 0]; H = 2.75; y = np.array([0, .10, .12, .18, .24, .30, 1.4, H - .34, H - .30, H - .24, H - .06, H]); r = np.array([1.6, 1.6, 1.3, 1.45, 1.15, 1.0, 1.0, .84, 1.0, 1.05, 1.7, 1.75]) * .125; P, I = lathe(np.stack([r, y], 1), 64, sub=70, mod=lambda T, K: 1 - .06 * np.abs(np.cos(7 * T + K * 5)) * ss(.12, .16, K) * ss(.88, .84, K)); g.add((P + p, I), 'pearl', tone(P, IVORY, .02, .006, 5, 1.5, 3)); s = shell(.24, 7, 36, 14, (ROSE, TRIM), .3, ('nacre', 'pearl'), .03); g.join(s, np.c_[rot([0, 1, 0], 45 * k + 22.5) @ rot([1, 0, 0], 22), p + [0, H - .34, 0] + np.array([np.sin(a), 0, np.cos(a)]) * .10])
            a1 = a + np.pi / 4; q = np.array([np.sin(a1), 0, np.cos(a1)]) * 2.25 + [0, .48, 0]; m = (p + q) / 2; X = arch(np.linalg.norm(q - p) - .20, .80, .0, 'shell', 40); u = norm(q - p); V = m + u * X[:, :1] + np.array([0, 1, 0]) * (X[:, 1:2] + H - .62); P, I = sweep(V, np.array([(-.07, -.06), (.07, -.06), (.09, .0), (.07, .06), (-.07, .06), (-.09, 0)]), up=np.array([np.sin(a + np.pi / 8), 0, np.cos(a + np.pi / 8)])); g.add((P, I), 'pearl', TRIM)
        P, I = lathe([(2.05, 3.23), (2.52, 3.23), (2.52, 3.36), (2.60, 3.40), (2.66, 3.52), (2.80, 3.60), (2.82, 3.68), (2.70, 3.72), (2.2, 3.72), (2.05, 3.6)], 96); g.add((P, I), 'pearl', tone(P, TRIM, .015, .005, 5, 1)); a = np.linspace(0, 2 * np.pi, 49)[:-1]
        prof = np.array([(2.62, 3.70), (2.58, 4.05), (2.30, 4.55), (1.75, 5.05), (1.05, 5.42), (.42, 5.72), (.14, 6.05), (.05, 6.30)]); s = spline(np.c_[prof, 0 * prof[:, :1]], 90)[:, :2]; P, I = lathe(s * [.97, 1] - [0, .03], 96); g.add((P, I), 'pearl', (.84, .06, 25)); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(s, axis=0), axis=1))]); rows = 9
        for i in range(rows):                                                                              # 帆立の瓦：下の段から重ねる
            l = L[-1] * .80 * (i + .02) / rows; r, y = np.interp(l, L, s[:, 0]), np.interp(l, L, s[:, 1]); r2, y2 = np.interp(l + .3, L, s[:, 0]), np.interp(l + .3, L, s[:, 1]); t = np.degrees(np.arctan2(r - r2, y2 - y)); n = max(8, 28 - 2 * i - (i > 5) * 3 * (i - 5)); w = 2 * np.pi * r / n
            for k in range(n): q = shell(max(w * .70, L[-1] * .8 / rows * 1.02), 7, 22, 9, (blendc(i, rows), TRIM), .20, ('pearl', 'pearl'), .05); an = 360 * (k + .5 * (i % 2)) / n; d = np.array([np.sin(np.radians(an)), 0, np.cos(np.radians(an))]); g.join(q, np.c_[rot([0, 1, 0], an) @ rot([1, 0, 0], 180 - t - 7), d * (r2 + .06) + [0, y2 + .06, 0]])
        for k in range(16): B, J = ico(2); t = np.radians(22.5 * k); g.add((B * .085 + [np.sin(t) * 2.72, 3.80, np.cos(t) * 2.72], J), 'pearl_s', (.93, .03, 40))
        B, J = ico(4); g.add((B * .20 + [0, 6.42, 0], J), 'pearl_s', (.93, .03, 50)); P, I = lathe([(.10, 6.18), (.14, 6.24), (.08, 6.30)], 24); g.add((P, I), 'gold'); P, I = lathe([(.05, 6.58), (.02, 6.8), (.002, 7.0)], 12); g.add((P, I), 'gold')
        P, I = lathe([(.42, .48), (.40, .52), (.13, .60), (.11, .95), (.16, 1.05), (.62, 1.12), (.64, 1.17), (.62, 1.20), (.001, 1.20)], 48); g.add((P, I), 'pearl', (.90, .035, 60)); return g.save('s3_pavil', 34)
    reg('pavil', f)
def blendc(i, n): t = i / max(n - 1, 1); return (.80 + .06 * t, .095 - .035 * t, 18 + 40 * t)
def corarch(k, w=3.0, h=2.75, col=((.72, .13, 12), (.94, .05, 40)), hh=.0185):
    """仕立てた珊瑚のアーチ：三つ編みの幹をアーチに這わせ、背から小枝と花"""
    def f(rg):
        X = spline(arch(w, h, .52, 'round', 30)[:, :3], 60); T, S, U = frames(X, (0, 0, 1)); br = []; s = np.linspace(0, 1, 60)
        for j in range(3): a = s * 15 + j * 2.094; rr = .105 * (1.15 - .45 * np.sin(np.pi * s)); br.append((X + (S * np.cos(a)[:, None] + U * np.sin(a)[:, None]) * rr[:, None], rr * .72, 0))
        for i in rg.permutation(np.arange(4, 56))[:46]:
            d = norm(np.array([X[i, 0] * .9, X[i, 1] - h * .45, 0]) + rg.normal(0, .45, 3) * [1, 1, 1.6]); br += branch(rg, X[i], d, .19 * rg.uniform(.8, 1.4), .034, 2, (2, 3), (22, 42), (.68, .9), .80, 9, .10)
        for sx in (-1, 1): br.append((np.array([[sx * w / 2, -.25, 0], [sx * w / 2, .10, 0], [sx * w / 2, .30, 0]]), np.array([.24, .20, .13]), 0))
        P, I = skin(br, hh, .8); P = relax(P, I, 6); tp = tips(br); d, _ = cKDTree(tp).query(P); t = np.exp(-(d / .075) ** 1.5); N_ = normals(P, I); P = P + N_ * (.016 * fbm(P, 4.5, 2, 5))[:, None]; g = Geo().add((P, I), 'coral', blend(col[0], col[1], .12 + .85 * t, .07 * fbm(P, 6, 4, 2) - .06 * (1 - ss(0, .8, P[:, 1])), 14 * fbm(P, 2, 2, 3))); V0, Nv, _ = on_mesh(P, I, 2400, 7); w_ = fbm(V0, 2.2, 3, 8) > -.10; V0, Nv = V0[w_], Nv[w_]; R_ = rg.uniform(.012, .021, len(V0)); spheres(f's3_arch{k}n', V0 + norm(Nv + rg.normal(0, .15, Nv.shape)) * (R_ * .45)[:, None], R_, C=blend(col[0], col[1], .45 + .5 * rg.random(len(V0)), .03 * fbm(V0, 3, 2, 4)))            # 芽は本物の球（どの近さでも丸い）。球は不均等に拡大すると芯が暗いので、アーチは一様な倍率で置く
        tp = tp[(tp[:, 1] > .8)]; m = min(44, len(tp)); q = tp[rg.permutation(len(tp))[:m]]; u = norm(q - np.array([0, h * .45, 0]) * [1, 1, 1] - np.c_[0 * q[:, 0], 0 * q[:, 0], 0 * q[:, 0]]); B, J = ico(2)
        for p, n in zip(q, u): g.add((B * .036 * rg.uniform(.7, 1.2) + p + n * .02, J), 'pearl_s', (.93, .035, 40 + rg.uniform(-60, 40)))
        return [g.save(f's3_arch{k}', 60), dict(file=f's3_arch{k}n', mat='coral')]
    reg(f'arch{k}', f, col[0])
def pots():
    """鉢・壺・燈・腰掛け・日時計・台座・門・道具"""
    def urn(rg):
        g = Geo(); P, I = lathe([(.30, 0), (.30, .06), (.20, .10), (.11, .20), (.14, .27), (.34, .42), (.42, .60), (.40, .72), (.46, .78), (.47, .82), (.42, .83), (.36, .78), (.001, .74)], 88, sub=90, mod=lambda T, K: 1 + .045 * np.abs(np.cos(8 * T)) * ss(.30, .42, K) * ss(.72, .62, K)); g.add((P, I), 'pearl', tone(P, (.89, .040, 40), .02, .006, 6, 3)); return g.save('s3_urn', 40)
    reg('urn', urn)
    def lampf(rg):
        g = Geo(); P, I = lathe([(.20, 0), (.20, .05), (.14, .09), (.07, .18), (.045, .34), (.040, 1.55), (.06, 1.60), (.045, 1.66), (.08, 1.74)], 40, sub=70, mod=lambda T, K: 1 - .10 * np.abs(np.cos(4 * T + 14 * K))); g.add((P, I), 'pearl', tone(P, IVORY, .02, .006, 6, 3))
        for k in range(5): t = 72 * k; g.join(shell(.30, 7, 40, 18, (PEACH, TRIM), .34, ('nacre', 'pearl'), .025), np.c_[rot([0, 1, 0], t) @ rot([1, 0, 0], 32), np.array([np.sin(np.radians(t)), 0, np.cos(np.radians(t))]) * .05 + [0, 1.74, 0]])
        B, J = ico(3); g.add((B * .115 + [0, 1.93, 0], J), 'lamp', (.93, .05, 70)); return g.save('s3_lamp', 40)
    reg('lamp', lampf)
    def bench(rg):
        g = Geo(); s = shell(.95, 11, 110, 40, (ROSE, TRIM), .22, ('nacre', 'pearl'), .05); g.join(s, np.c_[rot([1, 0, 0], -14), [0, .40, -.22]]); P, I = lathe([(.001, .46), (.62, .46), (.66, .43), (.66, .39), (.60, .35), (.40, .30), (.001, .30)][::-1], 56); g.add((P * [1.15, 1, .62] + [0, 0, .06], I), 'pearl', tone(P, TRIM, .02, .005, 5, 2))
        for sx in (-1, 1): P, I = nautilus(.21, nu=90, nv=18)[:2]; g.add((P * [sx, 1, 1] + [sx * .42, .17, .06], I if sx > 0 else I[:, ::-1]), 'pearl', (.89, .04, 40))
        return g.save('s3_bench', 40)
    reg('bench', bench)
    def dial(rg):
        g = Geo()
        for i, r in enumerate((1.0, .80, .60)): P, I = lathe([(r, -.3 if i == 0 else .14 * i - .02), (r, .14 * i + .11), (r - .03, .14 * i + .14), (.001, .14 * i + .14)], 8); g.add((P, I), 'pearl', (TRIM, PEACH, TRIM)[i])
        P, I = lathe([(.26, .42), (.26, .47), (.16, .54), (.12, .75), (.17, .98), (.34, 1.10), (.62, 1.16), (.64, 1.20), (.62, 1.23), (.001, 1.23)], 72, sub=70, mod=lambda T, K: 1 - .05 * np.abs(np.cos(6 * T)) * (K < .62)); g.add((P, I), 'pearl', tone(P, IVORY, .02, .006, 5, 3)); P, I = lathe([(.52, 1.232), (.52, 1.245), (.49, 1.25), (.46, 1.245), (.46, 1.232)][::-1], 64); g.add((P, I), 'gold'); B, J = ico(2)
        for k in range(12): t = np.radians(30 * k); g.add((B * (.034 if k % 3 else .05) + [np.sin(t) * .40, 1.245, np.cos(t) * .40], J), 'pearl_s', (.93, .03, 40) if k % 3 else (.80, .10, 20))
        P, I, u, v = spire(.52, .07, 9, .5, nv=18); g.add((P, I), 'gold', None, M=np.c_[rot([1, 0, 0], -36), [0, 1.20, .16]]); return g.save('s3_dial', 34)
    reg('dial', dial)
    def ped(rg): P, I = lathe([(.42, -.2), (.42, .10), (.36, .14), (.30, .20), (.28, .66), (.33, .72), (.40, .78), (.40, .86), (.001, .86)], 8); g = Geo().add((P, I), 'pearl', tone(P, WARM, .02, .005, 5, 2)); [g.join(shell(.24, 7, 32, 12, (ROSE, TRIM), .25, ('pearl', 'pearl'), .03), np.c_[rot([0, 1, 0], 90 * k + 22.5) @ rot([1, 0, 0], 4), np.array([np.sin(np.radians(90 * k + 22.5)), 0, np.cos(np.radians(90 * k + 22.5))]) * .255 + [0, .30, 0]]) for k in range(4)]; return g.save('s3_ped', 30)
    reg('ped', ped)
    def gate(rg):
        g = Geo()
        for sx in (-1, 1):
            P, I = box(.62, .34, .62, .04); g.add((P, I), 'pearl', TRIM, M=TRS([sx * 1.45, -.04, 0])); P, I = lathe([(.25, 0), (.25, .08), (.21, .13), (.19, .22), (.19, 2.0), (.23, 2.06), (.31, 2.18), (.31, 2.24)], 72, sub=80, mod=lambda T, K: 1 - .07 * np.abs(np.cos(6 * T + 9 * K)) * ss(.12, .16, K) * ss(.90, .86, K)); g.add((P, I), 'pearl', tone(P, IVORY, .02, .006, 5, 2), M=TRS([sx * 1.45, .30, 0])); P, I = box(.70, .10, .70, .025); g.add((P, I), 'pearl', TRIM, M=TRS([sx * 1.45, 2.52, 0])); B, J = ico(4); g.add((B * .20 + [sx * 1.45, 2.84, 0], J), 'pearl_s', (.93, .03, 50)); P, I = lathe([(.22, 2.62), (.24, 2.66), (.10, 2.70)], 32); g.add((P, I), 'gold', None, M=TRS([sx * 1.45, 0, 0]))
        X = arch(2.9, 1.42, .06, 'round', 60)[1:-1] + [0, 2.60, 0]; n_ = len(X)
        for rr, o_, c in ((.085, 0., TRIM), (.045, .15, (.88, .055, 22))): Y = X + norm(X - [0, 2.6, 0]) * o_; P, I = tube(Y, rr, 14); g.add((P, I), 'pearl', tone(P, c, .02, .006, 5, 2))
        B, J = ico(2)
        for k in range(1, 16): p = X[int(k * n_ / 16)]; d = norm(p - [0, 2.6, 0]); g.add((B * .042 + p + d * .235, J), 'pearl_s', (.93, .03, 40))
        for k, a in enumerate((-58, -30, 30, 58)):                                                        # 冠：扇に並ぶ帆立と、中央の大きな帆立（表裏とも作る）
            p = np.array([np.sin(np.radians(a)) * 1.45, 2.69 + np.cos(np.radians(a)) * 1.33, 0]); q = shell(.30 if abs(a) < 40 else .23, 9, 56, 22, (PEACH, TRIM), .30, ('nacre', 'pearl'), .03); [g.join(q, np.c_[rot([0, 0, 1], -a) @ rot([0, 1, 0], y_), p + norm(p - [0, 2.6, 0]) * .13]) for y_ in (0, 180)]
        for y_ in (0, 180): g.join(shell(.62, 11, 100, 40, (ROSE, TRIM), .30, ('nacre', 'pearl'), .03), np.c_[rot([0, 1, 0], y_), [0, 4.06, .02 if not y_ else -.02]])
        B, J = ico(4); g.add((B * .13 + [0, 4.10, .16], J), 'pearl_s', (.93, .03, 50)); t = np.linspace(-1, 1, 41); P, I = tube(np.stack([t * 1.38, 2.62 + .16 * t ** 2 - .10, 0 * t], 1), .022, 8); g.add((P, I), 'gold')
        for sx in (-1, 1):                                                                              # 開いた扉：金の唐草
            M = np.c_[rot([0, 1, 0], -sx * 62), [sx * 1.22, .36, 0]]; W = -sx * 1.12
            for q in np.linspace(0, 1, 6): V, I = tube(np.array([[W * q, 0, 0], [W * q, 1.62 + .28 * (1 - q) ** 1.5, 0]]), .016, 8); g.add((V, I), 'gold', None, M=M)
            for y in (.05, .62, 1.18): V, I = tube(np.array([[0, y, 0], [W, y, 0]]), .015, 8); g.add((V, I), 'gold', None, M=M)
            t = np.linspace(0, 1, 40); V, I = tube(np.stack([W * t, 1.64 + .30 * (1 - t) ** 1.5, 0 * t], 1), .020, 8); g.add((V, I), 'gold', None, M=M)
            for q in range(5):
                for y0, s in ((.90, 1), (.34, -1)): a = np.linspace(0, 2.6 * np.pi, 40); r = .095 * np.exp(-a / 5.5); V, I = tube(np.stack([W * (q + .5) / 5 + r * np.cos(a) * s, y0 + r * np.sin(a) * 1.5 , 0 * a], 1), .008, 6); g.add((V, I), 'gold', None, M=M)
        return g.save('s3_gate', 34)
    reg('gate', gate)
    def amph(rg):
        """割れた壺：胴に大きな欠け"""
        g = Geo(); P, I = lathe([(.001, 0), (.10, 0), (.13, .03), (.23, .20), (.29, .42), (.25, .62), (.13, .76), (.10, .84), (.15, .92), (.16, .94), (.13, .93), (.085, .84), (.11, .75), (.225, .61), (.262, .42), (.20, .20), (.10, .05), (.001, .03)], 110, sub=130); c = P[I].mean(1); d = np.linalg.norm((c - [.12, .55, .24]) * [1, 1, 1], axis=1) + .05 * fbm(c, 9, 3, 4); k = d > .23; g.add((P, I[k]), 'pearl', tone(P, (.86, .06, 30), .03, .01, 8, 4)); 
        for sx in (-1, 1): X = spline(np.array([[sx * .10, .86, 0], [sx * .24, .88, 0], [sx * .28, .74, 0], [sx * .24, .60, 0]]), 20); V, J = tube(X, .022, 9); g.add((V, J), 'pearl', (.86, .06, 30))
        return g.save('s3_amph', 40)
    reg('amph', amph)
    def shard(rg):
        g = Geo()
        for q in range(5): n = 6; a = np.sort(rg.uniform(0, 6.28, n)); X = np.stack([np.cos(a), np.sin(a)], 1) * rg.uniform(.05, .11, n)[:, None]; V, J = extrude(X, .022, .004); V[:, 1] += .5 * (V[:, 0] ** 2 + V[:, 2] ** 2) * 2; g.add((V + [rg.uniform(-.3, .3), -.004, rg.uniform(-.25, .25)], J), 'pearl', (.86, .06, 30 + rg.uniform(-8, 8)))
        return g.save('s3_shard', 30)
    reg('shard', shard)
    def petal(rg): P, I = surf(lambda U, V: np.stack([(U - .5) * .085 * np.sin(np.pi * (.12 + .80 * V)) ** .6, .020 * ((2 * U - 1) ** 2 * .7 + (V - .35) ** 2 * 1.6), (V - .5) * .095], -1), 6, 7); J = np.concatenate([I, I[:, ::-1] + len(P)]); Q = np.concatenate([P, P - [0, .0025, 0]]); return out('s3_petal', Q, J, blend((.86, .05, 20), (.95, .02, 60), np.tile(np.linspace(0, 1, 7), 12)), 'soft')
    reg('petal', petal)
    def cyp(name, H, R0, m, seed):                                                                       # 円錐の仕立て：黄金角の小突起を重ねた密な円錐。先は少し傾ぐ
        def f(rg):
            g = Geo(); pr = lambda t: R0 * np.sin(np.pi * np.clip(.10 + .90 * t, 0, 1)) ** .55 * (1 - t) ** .62 * 1.25; t = np.linspace(0, 1, 40); X = np.stack([.05 * t ** 2, H * t * .30 - .1, 0 * t], 1); P, I = tube(X, .075 * (1.3 - .4 * t), 12); g.add((P, I), 'coral', (.74, .05, 40)); a = np.linspace(0, 2 * np.pi, 49)[:-1]; T, A = np.meshgrid(np.linspace(0, .985, 44), a, indexing='ij'); bx = lambda T_: .10 * T_ ** 2; w = 1 + .07 * np.sin(3 * A + 9 * T); y0 = .22; V = np.stack([np.sin(A) * pr(T) * w * .92 + bx(T), y0 + T * (H - y0), np.cos(A) * pr(T) * w * .92], -1).reshape(-1, 3); J = tri_grid(44, 48, False, True); J = J if (normals(V, J)[:, [0, 2]] * V[:, [0, 2]]).sum(1).mean() > 0 else J[:, ::-1]; g.add((V, J), 'coral', blend(col[0], col[1], 0 * V[:, 0], -.12))
            z = np.linspace(0, .99, 400); cdf = np.cumsum(pr(z) + .02); q = np.interp((np.arange(m) + .5) / m, cdf / cdf[-1], z); th = 2.399963 * np.arange(m); w = 1 + .07 * np.sin(3 * th + 9 * q); rr = pr(q) * w * .90; B = np.stack([np.sin(th) * rr + bx(q), y0 + q * (H - y0), np.cos(th) * rr], 1); sl = -np.gradient(pr(z), z)[np.minimum((q / .99 * 399).astype(int), 399)] / 1; D = norm(np.stack([np.sin(th), .35 + np.clip(sl / (H - y0), -.6, 1.2), np.cos(th)], 1) + rg.normal(0, .10, (m, 3))); sp = .045; VV, F, k, i = nubs(B, D, .075 * rg.uniform(.8, 1.25, m), sp * rg.uniform(.62, .85, m), 14, ks=DOME); g.add((VV, F), 'coral', blend(col[0], col[1], k ** 1.3, .05 * fbm(VV, 1.6, 3, seed), 14 * fbm(VV, 1.1, 2, seed))); return g.save('s3_' + name, smooth=True)
        col = ((.55, .080, 200), (.80, .072, 178)); return reg(name, f, col[0])
    cyp('cypA', 3.0, .56, 1500, 3); cyp('cypB', 3.0, .47, 1300, 8)
    def tools(rg):
        """庭師の忘れ物：帆立の手鋤と、真珠の籠"""
        g = Geo(); g.join(shell(.17, 7, 44, 18, (CHAMP, TRIM), .30, ('nacre', 'pearl'), .04), np.c_[rot([1, 0, 0], 78), [0, .035, .12]]); V, I = tube(spline(np.array([[0, .04, .13], [0, .07, -.05], [0, .05, -.24]]), 14), np.linspace(.013, .020, 14), 10); g.add((V, I), 'rosegold'); P, I = lathe([(.001, .01), (.13, .01), (.17, .10), (.19, .19), (.20, .20), (.18, .20), (.155, .10), (.12, .03), (.001, .03)], 60, sub=50, mod=lambda T, K: 1 + .05 * np.sin(15 * T + 0 * K) * np.sign(np.sin(K * 40)) * .6); g.add((P + [.42, 0, 0], I), 'coral', tone(P, (.82, .08, 75), .03, .01, 6, 8)); a = np.linspace(0, np.pi, 24); V, I = tube(np.stack([.42 + .19 * np.cos(a), .19 + .20 * np.sin(a), 0 * a], 1), .012, 8); g.add((V, I), 'coral', (.80, .08, 75)); B, J = ico(3)
        for k in range(16): t = 2.4 * k; r = .034 * np.sqrt(k); g.add((B * .036 + [.42 + np.sin(t) * r, .165 + .04 * (1 - r / .14), np.cos(t) * r], J), 'pearl_s', (.92, .04, 40 + 30 * (k % 5) - 60 * (k % 2)))
        return g.save('s3_tools', 40)
    reg('tools', tools)
TIPS = {}
def bigtree(name, H, depth, col=((.80, .06, 25), (.92, .045, 40))):
    """珊瑚の大樹：ねじれた幹と根張り、傘のように広がる枝。花の付く先端は TIPS に残し、花房は配置で付ける"""
    def f(rg):
        br = branch(rg, (0, -.35, 0), (.06, 1, .02), .27 * H, .050 * H, depth, (2, 3), (24, 44), (.64, .82), .72, 9, .16, seg=6)
        for i in range(7): a = 2 * np.pi * i / 7 + rg.uniform(-.2, .2); d = np.array([np.sin(a), 0, np.cos(a)]); X = np.array([[0, .10 * H, 0], *[d * r * H + [0, y * H, 0] for r, y in ((.035, .055), (.075, .018), (.13, -.004), (.20, -.03))]]); br.append((spline(X, 9), np.linspace(.030, .009, 9) * H, 0))
        t = np.concatenate([tips(br)] + [x[0][[-1]] for x in br if x[2] >= depth - 1]); t = t[t[:, 1] > .35 * H]; np.save(path('s3_' + name)[:-4] + '_tips.npy', t); V, I, K = tubes(br, 16, 11); V = V + normals(V, I) * (.0035 * H * fbm(V, 7 / H, 3, 2) * (V[:, 1] < .5 * H))[:, None]; g = Geo().add((V, I), 'coral', blend(col[0], col[1], ss(0, .9 * H, V[:, 1]), .05 * fbm(V, 2.5, 4, 1) - .05 * (1 - ss(0, .15 * H, V[:, 1])), 14 * fbm(V, .8, 2, 3))); return g.save('s3_' + name, smooth=True)
    reg(name, f, col[0]); TIPS[name] = np.load(path('s3_' + name)[:-4] + '_tips.npy')
def build():
    kit(); clams(); seahorse('horseS', (.88, .045, 60), (.93, .025, 80), 'pearl', eye=False); seahorse('horseA', (.78, .12, 70), (.94, .06, 90), 'coral'); seahorse('horseB', (.72, .12, 350), (.93, .05, 30), 'coral')
    fish('fishA', ((.86, .12, 92), (.50, .09, 290), (.90, .10, 95))); fish('fishB', ((.80, .09, 340), (.62, .13, 300), (.92, .07, 20))); fish('fishC', ((.84, .07, 210), (.80, .13, 80), (.88, .08, 200)))
    crab('crabA', (.70, .15, 25), (.93, .06, 60)); crab('hermA', (.74, .13, 35), (.94, .05, 60), 0); crab('hermB', (.72, .10, 340), (.94, .05, 20), 1); crab('hermC', (.74, .09, 210), (.94, .04, 160), 2)
    plaza('plazF', 4.3, 9); plaza('plazS', 2.3, 5, [(.89, .035, 60), (.86, .055, 45), (.90, .030, 80), (.86, .050, 300)]); 
    def stp(rg): a = np.linspace(0, 2 * np.pi, 49)[:-1]; r = np.array([0, .35, .75, .95, 1.0, .985, .9]); h = np.array([.012, .012, .008, .0, -.022, -.10, -.14]); A, R_ = np.meshgrid(a, np.arange(7), indexing='ij'); lob = 1 + .045 * np.abs(np.cos(3.5 * A)) - .02 * np.sin(2 * A); rr = .37 * r[R_] * lob; P = np.stack([np.sin(A) * rr, .075 + h[R_] + .004 * np.cos(A * 7) * r[R_] ** 2 * (R_ < 4), np.cos(A) * rr * .88], -1).reshape(-1, 3); return out('s3_step', P, tri_grid(48, 7, True), blend((.76, .085, 15), (.86, .055, 48), .5 + .5 * np.cos(7 * A.ravel()) * (R_.ravel() > 0), .03 * fbm(P, 6, 3, 2)), 'tile', False, 40)
    reg('step', stp)
    fountain(); pavilion(); pots()
    corarch(0); corarch(1, col=((.72, .115, 330), (.94, .05, 350))); corarch(2, col=((.80, .11, 78), (.95, .05, 95)))
if __name__ == '__main__': t = time.time(); build(); print('造作', len(REG), sum(prims(q['file'])[0] for s in REG.values() for q in s) / 1e6, 'M', time.time() - t)

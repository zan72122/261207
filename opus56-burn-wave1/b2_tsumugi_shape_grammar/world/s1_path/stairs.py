"""大階段：帆立の成長線のように、段鼻が弧を描いて奥へ広がる五つの段床。両袖に巻き貝の塔柱と、真珠のこぼれる段々の水盤。"""
from bridge import *
NS = [6, 5, 5, 3, 2]; SU = US0 + np.array([.9, 8.3, 15.7, 23.1, 30.5]); LV = np.array([0, 5.90, 6.65, 7.30, 7.72, 8.0])        # 段数・各段の始まり・踊り場の高さ
UE = U1 - .1
def hw(u): return 2.75 + 5.25 * np.clip((np.asarray(u, float) - US0) / (UE - US0), 0, 1) ** .9
def front(s, x): w = hw(s); return s + .20 * w * (np.abs(x) / w) ** 2                                                          # 弧の段鼻
def tower(k, q=1.0):
    """巻き貝の塔柱（高さ約 6.4）：台座の鼓→帆立の輪→首輪→螺旋の塔→金の冠と真珠"""
    g = Geo(); n = int(96 * q); g.add(box(2.1, .34, 2.1, .05), 'pearl', IV); g.add(box(1.9, .22, 1.9, .05), 'pearl', (.90, .035, 40), M=TRS([0, .34, 0])); d = [(.90, .55), (.90, .62), (.82, .68), (.84, .76), (.74, .84), (.70, .95), (.68, 1.0), (.68, 1.62), (.70, 1.68), (.80, 1.76), (.92, 1.80), (.95, 1.86), (.95, 1.95), (.88, 1.99), (0, 2.0)]; P, I = lathe(d, n, mod=lambda th, k_: 1 + 0 * th); g.add((P, I), 'pearl', tone(P, IV, .02, .006, 6, 1, k)); g.add(lathe([(.70, 1.02), (.735, 1.05), (.70, 1.08)], n), 's1_gold'); g.add(lathe([(.93, 1.885), (.975, 1.905), (.93, 1.925)], n), 's1_gold')
    for i in range(10): a = i * 36; g.join(valve(.5, CC['cream'][0], (CC['rose'], CC['lilac'], CC['peach'])[k][1], 11, i), np.c_[rot([0, 1, 0], a) * .44, rot([0, 1, 0], a) @ np.array([0, 1.14, .66])])
    P, I, u, w = raup(10, 1.27, .37, 3.05, .50, 1.55, int(400 * q), int(32 * q), .16 if k != 1 else 0, .03, .010 if k == 1 else 0); H = 4.72; dy = .85; s = H / P[:, 1].max(); P = P * [.80, s, .80]; I = I[P[I, 1].max(1) > dy + .06]; g.add((P + [0, 1.99 - dy, 0], I), 'nacre', bands(P, w * 2 + u * .5, ((.915, .030, 60), (.905, .030, 330), (.915, .030, 180))[k], (CC['rose'], CC['lilac'], CC['aqua'])[k][1], 1, 5, .50), aux=(.06, 0, .3, 0)); y = 1.99 - dy + H
    fr = lambda th, k_: 1 + .030 * np.cos(14 * th) * ss(.30, .55, k_) * ss(1.0, .80, k_); g.add(*lathe_g([(.66, 1.97), (.80, 1.98), (.84, 2.02), (.80, 2.06), (.82, 2.12), (.90, 2.22), (.97, 2.31), (.985, 2.345), (.955, 2.36), (.90, 2.31), (.84, 2.22), (.80, 2.10)], n, 110, flute=fr, base=(.915, .034, (20, 320, 200)[k]))); g.add(lathe([(.835, 2.035), (.865, 2.055), (.835, 2.075)], n), 's1_gold')      # 受けの輪：貝の底を抱く
    U_, V_ = np.meshgrid(np.linspace(0, 1, 97), np.linspace(0, 1, 26), indexing='ij'); rr = .92 * V_; a_ = U_ * 2 * np.pi; X_ = np.stack([np.sin(a_) * rr, 0 * rr, np.cos(a_) * rr], -1).reshape(-1, 3); X_[:, 1] = 2.36 - .14 * ss(.55, .92, rr.ravel()) + .035 * fbm(X_ + k * 3, 3.0, 3, 9); g.add((X_, tri_grid(97, 26)), 'sand', tone(X_, (.86, .045, 55), .02, .006, 5, 6, 3))      # 砂の座：底が面で埋まる
    rq = np.random.default_rng(60 + k)
    for i in range(26): a = rq.uniform(0, 6.28); rr = rq.uniform(.80, .90); s_ = rq.uniform(.026, .058); g.add(ellip((np.sin(a) * rr, 2.255 + s_ * .7, np.cos(a) * rr), s_, 16, 10), 'pearl_s', (.94, .035, rq.choice([20, 70, 200, 320])))
    g.add(lathe([(.02, y - .16), (.08, y - .08), (.20, y + .02), (.27, y + .10), (.24, y + .07), (.05, y + .0), (0, y)], n), 's1_gold'); g.add(ellip((0, y + .22, 0), .185, 60, 40), 'pearl_s', (.95, .035, 60))
    for i in range(6): a = i * 1.0472; g.add(lathe([(.016, 0), (.028, .09), (.004, .24)], 10), 's1_gold', M=TRS([np.sin(a) * .26, y + .08, np.cos(a) * .26]))
    return g
def basin(q=1.0, k=0):
    """帆立の水盤：脚つき。半径 1、縁の高さ約 .62"""
    R_ = 2.05; ca, cb = ((.905, .030, 60), (.90, .035, 20))[k], ((.84, .06, 20), (.83, .055, 305))[k]; ribs = 17; nu, nv = ribs * 14 + 9, 82; P, I, w, v = fanshell(R_, ribs, .34, .055, nu, nv); P[:, 2] += .008 * R_ * np.sin(v * 70) * w * ss(.15, .4, v); Q, J = thick(P, nu, nv, .035 * R_ * (1.05 - .6 * v)); n = nu * nv; C = np.concatenate([bands(P, v, ca, cb, 4.5, k) * (1 - .10 * (1 - w[:, None])), tone(P, (.92, .035, 200), .015, .008, 14, 2.5 / R_, k + 3)]); A = np.zeros((2 * n, 4)); A[:n, 2] = .75; A[:n, 0] = .22
    if (np.cross(Q[J[:, 1]] - Q[J[:, 0]], Q[J[:, 2]] - Q[J[:, 0]])[:, 2][:len(I)]).sum() < 0: A = A[::-1]; C = np.concatenate([C[n:], C[:n]])
    B = np.array([[1, 0, 0], [0, 0, -1], [0, -1, 0.]]); W = lambda X: X @ B.T + [0, .95, 1.10]; g = Geo().add((W(Q), J if np.linalg.det(B) > 0 else J[:, ::-1]), 'nacre', C, aux=A); E = W(P).reshape(nu, nv, 3); hb = W(Q)[:, 1].min()
    X, F = ellip((0, 0, 0), (.150, .105, .120), 64, 40); X = X * (1 + .05 * np.cos(np.arctan2(X[:, 0], X[:, 1]) * 9))[:, None] * [1, 1, 1] + [0, .925, 1.075]; g.add((X, F), 'nacre', bands(X, np.linalg.norm(X - [0, .90, 1.0], axis=1) * 5, ca, cb, 2, k, .7), aux=(.12, 0, .6, 0))      # 殻頂：丸い瘤が殻の丸みに収まる
    for i in (0, -1): e = E[i, :int(nv * .34)]; g.add(tube(e + [0, .004, 0], np.linspace(.050, .012, len(e)), 14), 'nacre', ca, aux=(.12, 0, .6, 0))                                                             # 蝶番の稜：縁に沿って細く消える
    g.add(lathe(np.array([(.60, 0), (.60, .22), (.50, .36), (.36, .55), (.31, .74), (.35, .92), (.42, 1.08), (.0, 1.10)]) * [1, hb], 48, sub=60, mod=lambda th, t: 1 - .06 * np.abs(np.cos(8 * th)) ** .6 * ss(.2, .3, t)), 'pearl', IV, M=TRS([0, 0, .05])); return g, W(Q)      # 脚の天端は殻の底の下で止まる
import numba
@numba.njit(cache=True)
def _heap(B, X, r, cx, cz, R, top, dome):
    """真珠を一粒ずつ落とす：殻の面 B と、先に載った珠の上で止まる高さを求め、盛りの面を越えない物だけ残す。近くの6か所で一番低い所に収まる"""
    n = len(X); Y = np.zeros(n); K = np.zeros(n, numba.boolean); L = np.zeros(n, numba.int64); m = 0
    for i in range(n):
        by = 1e9; bx = bz = 0.
        for q in range(6):
            x = X[i, 0] + r[i] * np.cos(q * 1.047) * (q > 0); z = X[i, 1] + r[i] * np.sin(q * 1.047) * (q > 0); y = -1e9
            for j in range(len(B)):
                d = (B[j, 0] - x) ** 2 + (B[j, 2] - z) ** 2
                if d < r[i] * r[i]: y = max(y, B[j, 1] + np.sqrt(r[i] * r[i] - d))
            if y < -1e8: continue
            for k in range(m):
                a = L[k]; s = r[a] + r[i]; d = (X[a, 0] - x) ** 2 + (X[a, 1] - z) ** 2
                if d < s * s: y = max(y, Y[a] + np.sqrt(s * s - d))
            if y < by: by = y; bx = x; bz = z
        d = ((bx - cx) ** 2 + (bz - cz) ** 2) / (R * R)
        if by < 1e8 and d < .84 and by < top + dome * (1 - d / .8): X[i, 0] = bx; X[i, 1] = bz; Y[i] = by; K[i] = True; L[m] = i; m += 1
    return Y, K
def stairs(b, rg):
    g = Geo(); Y0 = float(deck(US0)[0]); Y = np.r_[Y0, LV[1:]]; prof = lambda h: np.array([[-.95, -h - .12], [-.035, -h - .12], [-.035, -.075], [-.012, -.062], [.004, -.045], [.008, -.028], [.002, -.012], [-.014, -.002], [-.06, .0], [-.95, .0]])
    for i in range(5):
        h = (Y[i + 1] - Y[i]) / NS[i]
        for k in range(NS[i]):
            s = SU[i] + k * .44; w = hw(s) + .05; n = int(2 * w / .045); x = np.linspace(-w, w, n); rib = np.abs(np.sin(np.pi * x / w * (9 + 2 * i))) ** .7; u = front(s, x) - .055 * rib; y = Y[i] + (k + 1) * h - .020 * np.exp(-(x / 1.1) ** 2) * (1 + .3 * np.sin(k * 5.)); y += .004 * np.sin(x * 3 + k); PI = sweep(vat(u, x, y), prof(h)); C = tone(PI[0], ((.905, .028, 65), (.895, .036, 35))[k % 2], .02, .008, 8, 1.2, i * 9 + k); g.add(PI, 'pearl', C)
        b.count('階段の段', NS[i]); s = SU[i] + (NS[i] - 1) * .44; e = SU[i + 1] if i < 4 else UE; w = hw(e) + .15; X, T = np.meshgrid(np.linspace(-1, 1, 90), np.linspace(0, 1, 30), indexing='ij'); ww = hw(s) * (1 - T) + w * T; x = X * ww; u = (front(s, x) + .5) * (1 - T) + ((front(e, x) + .30) if i < 4 else UE + 0 * x) * T; P = vat(u, x, Y[i + 1] - .012).reshape(-1, 3); g.add((P, tri_grid(90, 30)), 'tile', tone(P, (.84, .050, 20), .02, .008, 8, .8, 60 + i))
        # 踊り場の敷石：大きなうろこ（参道と同じ部品を 2.2 倍）と、円花
        S = 2.1; r = RS * S; c0 = (s + e) / 2 + .10 * hw(s) + .25; rm = 1.35 if i < 4 else 1.7; F = []
        for j in range(-20, 20):
            for m in range(-25, 26):
                xx = 2 * r * m + (r if j % 2 else 0); uu = c0 + j * r; 
                if abs(xx) > hw(uu) - r * 1.2 or uu < front(s, xx) + .16 + r or uu > (front(e, xx) - .10 - r if i < 4 else UE - r) or np.hypot(uu - c0, xx) < rm + r * .55: continue
                F.append((uu, xx))
        F = np.array(F); 
        if len(F) and b.has('鱗B0'):
            P, R, U_, B = frame(F[:, 0]); p = vat(F[:, 0], F[:, 1], Y[i + 1] + rg.uniform(-.002, .003, len(F))); B2 = norm(B * [1, 0, 1]); M = np.concatenate([np.stack([R * S, 0 * R + [0, 1, 0], B2 * S], -1), p[:, :, None]], -1); T_ = tint(p, rg, (.45, .22, .10, .12, .06, .05)); k = rg.integers(0, 8, len(F))
            for m in range(8): (k == m).any() and b.put(f'鱗B{m}', M[k == m], T_[k == m])
            b.count('踊り場のうろこ', len(F)); rosette(b, vat(c0, 0., Y[i + 1] + .003), rm / 1.775, rg)
    # ---- 袖壁・塔柱・水盤
    b.part('塔柱0', tower(0).save('s1_tow0')); b.part('塔柱1', tower(1).save('s1_tow1')); b.part('塔柱2', tower(2).save('s1_tow2')); BS = [basin(1, i) for i in (0, 1)]; [b.part(f'水盤{i}', BS[i][0].save(f's1_bas{i}', smooth=False)) for i in (0, 1)]; rb = np.random.default_rng(77); PX_, PR, PC = [], [], []
    cop = np.array([[-.48, -.30], [-.40, -.34], [.40, -.34], [.48, -.30], [.52, -.18], [.46, -.10], [.42, .0], [.30, .05], [-.30, .05], [-.42, .0], [-.46, -.10], [-.52, -.18]])
    for sg in (-1, 1):
        for i in range(5):
            a = SU[i] + .20 * hw(SU[i]) - .4; e = (SU[i + 1] + .20 * hw(SU[i + 1]) - .4) if i < 4 else UE + .05; q = np.linspace(a, e, 24); top = Y[i + 1] + .62; pts = vat(q, sg * (hw(q) + .42), top); gl = min(gy(q, sg * (hw(q) + .42)).min(), gy(q, sg * (hw(q) + .9)).min()) - .7; body = np.array([[-.40, gl - top], [.40, gl - top], [.36, -.34], [-.36, -.34]]); g.add(sweep(pts, body), 'pearl', tone(np.repeat(pts, 4, 0), (.890, .032, 55), .01, .006, 5, .6) if False else (.890, .032, 55)); g.add(sweep(pts, cop), 'pearl', IV); g.add(sweep(pts + [0, -.20, 0], np.array([[-.545, -.02], [.545, -.02], [.545, .02], [-.545, .02]])), 's1_gold')
            nn = max(2, int((e - a) / .75)); mu = np.linspace(a + .5, e - .5, nn); R = frame(mu)[1] * -sg                              # 袖壁の内側に帆立の浮彫り
            for u, r_ in zip(mu, R): b.has('持送り') and b.put('持送り', np.c_[np.stack([np.cross([0, 1., 0], r_), [0, 1., 0], r_], 1) * .36, vat(u, sg * (hw(u) + .42 - .40), Y[i + 1] + .02)])
            ut = SU[i] + .20 * hw(SU[i]) - .75; xt = sg * (hw(ut) + .95); p = vat(ut, xt, 0.); lo = min(float(ground(p[0] + dx, p[2] + dz)) for dx in (-1, 1) for dz in (-1, 1)); base = max(Y[i] - .05, lo - .1); g.add(box(2.3, base - lo + .9, 2.3, .06), 'pearl', (.885, .034, 50), M=TRS([p[0], lo - .8, p[2]])); sc = [.80, .94, 1.08, 1.22, 1.38][i]; B = frame(ut)[3][0]; yw = np.degrees(np.arctan2(B[0], B[2])); b.put(f'塔柱{(i + (sg > 0)) % 3}', TRS([p[0], base + .08, p[2]], yw + 45 * (i % 2) * 0, sc), lch(1, .012, rg.uniform(0, 360))); b.count('塔柱')
            # 水盤：袖の内側を段に沿って降りる三つ（上ほど大きい）。真珠が満ちて次へこぼれる
            if i < 4:
                for k, (du, rr) in enumerate(((3.66, .74), (2.10, .58), (.86, .45))):
                    u = SU[i + 1] - 4.4 + du + .20 * hw(SU[i + 1]) - .5; xx = sg * (hw(u) - rr * 1.10); p = vat(u, xx, Y[i + 1] + 0.); B = frame(u)[3][0]; j = (i + k) % 2; sy = rr * (1.24 - .10 * k); M = TRS([p[0], Y[i + 1] - .02, p[2]], np.degrees(np.arctan2(B[0], B[2])) - sg * 25, (rr, sy, rr)); b.put(f'水盤{j}', M); b.count('水盤')
                    S_ = BS[j][1][::2] @ M[:, :3].T + M[:, 3]; c = M[:, :3] @ [0, 0, .075] + M[:, 3]; m = int(900 * rr); th = rb.uniform(0, 6.28, m); rd = np.sqrt(rb.uniform(0, 1, m)) * rr * .95; r2 = rb.uniform(.034, .078, m) * (.62 + .5 * rr); XZ = np.stack([c[0] + rd * np.sin(th), c[2] + rd * np.cos(th)], 1); y_, ok = _heap(S_.astype(np.float64), XZ, r2, c[0], c[2], rr * 1.0, M[1, 3] + .95 * sy - .045, .17 * rr); PX_.append(np.stack([XZ[ok, 0], y_[ok], XZ[ok, 1]], 1)); PR.append(r2[ok]); PC.append(lch(np.full(ok.sum(), .93), .035, rb.choice([20., 70, 200, 300, 340], ok.sum())))      # 真珠は落として積む：底も脚も見えない盛りになる
                m = 26; t = rg.uniform(0, 1, m); u = SU[i + 1] - 4.6 + t * 3.0 + .2 * hw(SU[i + 1]); r2 = rg.uniform(.03, .065, m); xx = sg * (hw(u) - rg.uniform(.35, 2.3, m)); p = vat(u, xx, Y[i + 1] + .002 + r2 * .92); PX_.append(p); PR.append(r2); PC.append(lch(np.full(m, .93), .035, rg.choice([20., 70, 200, 300, 340], m)))
        # 足元：海馬の対
        p = vat(US0 - .6, sg * 3.95, 0.); p[1] = min(ground(p[0] + a, p[2]) for a in (-.5, .5)) - .08; B = frame(US0)[3][0]
        if not b.has('燈柱0A'): b.part('燈柱0A', lamp(0, 1.).save('s1_la0A'))
        b.put('燈柱0A', TRS(p, np.degrees(np.arctan2(B[0], B[2])) - sg * 72, 1.35), lch(1, .012, 60)); b.count('海馬の像')
    print('  水盤の真珠', [len(x) for x in PX_][:8]); X = np.concatenate(PX_); b.obj(dict(file=spheres('s1_baspearl', X, np.concatenate(PR), C=np.concatenate(PC)), mat='pearl_s')); b.count('水盤の真珠', len(X)); b.obj(g.save('s1_stairs', deg=40)); sandfoot(b, Y)
def rosette(b, p, s, rg):
    """円花の部品を縮めて踊り場に置く（同じ規則の再利用）"""
    if not b.has('円花a0'): return
    pol = lambda n: np.stack([mul(TRS(p, 0, (s, 1, s)), TRS([0, 0, 0], 360 * i / n)) for i in range(n)]); c = [(.885, .030, 72), (.84, .050, 18), (.83, .034, 208), (.82, .044, 303), (.855, .05, 74)]
    for nm, n, v, tn in (('a', 1, 1, [0]), ('b', 12, 3, [1, 4]), ('c', 12, 3, [2]), ('d', 16, 4, [0, 1, 0, 3]), ('e', 16, 3, [3, 2])):
        M = pol(n)
        for i in range(n): b.put(f'円花{nm}{i % v}', M[i], lch(*c[tn[i % len(tn)]]))
def sandfoot(b, Y):
    """痕跡：踊り場の隅と袖壁の外に溜まった砂の吹きだまり"""
    g = Geo(); n = 0
    for sg in (-1, 1):
        for i in range(5):
            a = SU[i] + (NS[i]) * .44 + .2 * hw(SU[i]) + .2; e = (SU[i + 1] + .2 * hw(SU[i + 1]) - .2) if i < 4 else UE; q = np.linspace(a, e, 60); v = np.linspace(0, 1, 14); U, V = np.meshgrid(q, v, indexing='ij'); A = np.stack([U, 0 * U + i * 7 + sg, 0 * U], -1).reshape(-1, 3); w = .30 + .75 * np.clip(.30 + fbm(A, .55, 3, 5).reshape(U.shape), 0, 1) ; w = w * np.sin(np.pi * np.clip((U - a) / (e - a), .02, .98)) ** .5; x = sg * (hw(U) + .06 - w * V); h = .34 * w * (1 - V) ** 1.7 + .010 * np.sin((U + .5 * V) * 2 * np.pi / .16) * (1 - V) * ss(0, .2, V); P = vat(U, x, Y[i + 1] + .004 + h - .012 * (V > .99)).reshape(-1, 3); g.add((P, tri_grid(60, 14)), 'sand', tone(P, (.84, .036, 50), .02, .006, 5, 1.5, 3)); n += 1
    b.obj(g.save('s1_stsand', smooth=True)); b.count('階段の砂溜まり', n)

"""泡と真珠の泉：裂け目の強さ → 泡の上昇（膨張・合体・分裂）→ 触れた量の堆積 → 真珠の芽生えと成長 → 転がり、を値で連鎖させる。"""
from parts import *
from floor import POSTS
from shoulder import SHOBJ
import time, numba
GY = -.235; CEN = np.array([4.28, 1.30])                                                       # 地面の高さ、シャコ貝の中心 (x,z)
CRACK = spline(np.array([[3.95, 0, 2.25], [4.30, 0, 1.75], [4.62, 0, 1.0], [4.52, 0, .2], [4.22, 0, -.7], [4.30, 0, -1.6], [4.12, 0, -2.6], [4.18, 0, -3.2]], float), 240)   # 裂け目の骨格（手で決めるのはこれだけ）
def rocks(rg):
    """裂け目の両岸に丸い岩を積む。岸からの距離と高さは裂け目に沿った場で決まる"""
    L = []; s = np.linspace(0, 1, len(CRACK)); T = norm(np.gradient(CRACK, axis=0)); S = np.stack([-T[:, 2], 0 * s, T[:, 0]], 1); t = .02
    k = 0
    while t < .99:
        for sg in (-1, 1):
            i = int(np.clip(t + rg.uniform(-.02, .02), 0, 1) * (len(s) - 1)); big = .75 + .7 * np.exp(-((CRACK[i, 2] + 2.5) / .8) ** 2) + .45 * np.exp(-((CRACK[i, 2] - 1.2) / .9) ** 2); r = np.array([rg.uniform(.22, .34), rg.uniform(.20, .32) * big * (1 - .52 * ss(.3, 1.1, CRACK[i, 2])), rg.uniform(.24, .38)]) * (.8 + .25 * big); c = CRACK[i] + S[i] * sg * (r[0] * .92 + .035); L.append((c + [0, GY + r[1] * .30, 0], r, rg.uniform(0, 360), k)); k += 1
        t += rg.uniform(.085, .125)
    for a, d, y, r in ((0, .02, -.12, .44), (75, .60, -.12, .34), (140, .62, .0, .40), (215, .62, .0, .42), (275, .70, -.20, .30)): L.append((np.array([CEN[0] + d * np.sin(np.radians(a)), GY + .10 + y, CEN[1] + d * np.cos(np.radians(a))]), np.array([r, r * .62, r]), a, k)); k += 1
    V, I, C, o = [], [], [], 0
    for c, r, yaw, k in L:
        d = np.linalg.norm(c - [1.2, 1.1, 5.0]); h = .0112 if d < 4.6 else (.0138 if d < 6 else .018); n = int(2 * np.pi * r.max() / h); P, J = ellip((0, 0, 0), 1.0, n, n // 2); rq = np.random.default_rng(900 + k); D_ = norm(rq.normal(0, 1, (15, 3)) * [1, .8, 1]); hh = rq.uniform(.72, .98, 15); e = np.full(len(P), 1.25); a_ = P @ D_.T; e = -np.log(np.sum(np.exp(-14 * np.where(a_ > .05, hh / np.maximum(a_, .05), 3.)), 1)) / 14; P = P * np.minimum(e, 1.15)[:, None]; q = P * r; f = .030 * fbm(q + k * 5, 5.2, 4, k) + .020 * fbm(q + k * 5, 15, 4, k + 3, True) - .012 * ss(.62, .95, np.sin((q[:, 1] + .25 * q[:, 0] + .05 * fbm(q, 4, 2, 7)) * 2 * np.pi / .11)) + .004 * fbm(q, 60, 3, k); N = normals(q, J); q = (q + N * f[:, None]) @ rot([0, 1, 0], yaw).T + c; keep = q[:, 1] > GY - .10; m = np.full(len(q), -1); m[keep] = np.arange(keep.sum()); J = m[J]; J = J[(J >= 0).all(1)]; V.append(q[keep]); I.append(J + o); o += keep.sum(); C.append(np.full(keep.sum(), k))
    return np.concatenate(V), np.concatenate(I), np.concatenate(C)
def tridacna(R, folds=5, nu=290, nv=112, th=.034):
    """シャコ貝の片殻：丸い扇形の輪郭、縁へ向かって深くなる波のひだ、厚い縁。蝶番が原点、+y へ開き +z へ膨らむ"""
    def f(U, V): q = 2 * U - 1; t = q * np.radians(84); w = np.cos(U * folds * 2 * np.pi); e = R * np.cos(t * .88) ** .42 * V ** .82; e = e * (1 + .050 * w * V ** 3 * (1 - .5 * q * q)); z = .46 * R * np.sin(np.pi * np.clip(V * .70 + .05, 0, 1)) ** .9 * (1 - .55 * np.abs(q) ** 3) + .062 * R * w * V ** 1.7 * (1 - .45 * q * q); return np.stack([np.sin(t) * e * 1.05, np.cos(t) * e, z], -1)
    P, I = surf(f, nu, nv); v = np.tile(np.linspace(0, 1, nv), nu); Q, J = thick(P, nu, nv, th * R * (.55 + .75 * v ** 2)); n = nu * nv
    if (normals(Q, J)[:n, 2]).mean() < 0: Q = np.concatenate([Q[n:], Q[:n]]); J = np.where(J < n, J + n, J - n)
    return Q, J, np.tile(v, 2)
def clam_mesh():
    """シャコ貝の揺り籠：下殻と、半ば開いた上殻。戻り値 [(P,I,内側か,縁への割合)]"""
    f = norm(np.array([-.62, 0, .78])); up = np.array([0, 1., 0]); s = np.cross(up, f); out = []; hinge = np.array([CEN[0], GY + .47, CEN[1]]) - f * .58
    for k, (el, sg) in enumerate(((13, -1), (52, 1))):
        P, I, v = tridacna(.86); n = len(P) // 2; u = np.repeat(np.linspace(0, 1, 290), 112); u = np.tile(u, 2); gl = np.sin(v * 58 + 1.5 * np.sin(u * 40)); P[:n, 2] += (.010 * gl * ss(.10, .4, v[:n].mean() * 0 + v[:n]) if False else .011 * gl[:n] * ss(.12, .4, v[:n])) ; P[:n, 2] += .035 * ss(.55, .95, np.abs((v[:n] * 6) % 1)) * ss(.2, .5, v[:n]) * ss(.2, .9, np.cos(u[:n] * 10 * np.pi)); y = norm(f * np.cos(np.radians(el)) + up * np.sin(np.radians(el))); z = sg * norm(up * np.cos(np.radians(el)) - f * np.sin(np.radians(el))); x = np.cross(y, z); R = np.stack([x, y, z], 1); inner = np.r_[np.zeros(n, bool), np.ones(n, bool)]; J = I if np.linalg.det(R) > 0 else I[:, ::-1]; out.append((P @ R.T + hinge, J, inner, v, u))
    return out, hinge, f
def hinge_plate(shells, hinge, f, nv=230, nw=84):
    """蝶番：上下の殻の後ろの縁どうしを、左右いっぱいの幅で結ぶ厚い板。合わせ目は歯が噛み合う山形の溝、裏は波打つ靭帯。見た目だけの別の網（堆積と転がりの計算には入れない）"""
    side = np.cross([0, 1., 0], f); E = [(P[:len(P) // 2].reshape(290, 112, 3) + P[len(P) // 2:].reshape(290, 112, 3)) / 2 for P, *_ in shells]; g = Geo(); v0 = np.linspace(0, 1, 112); tri = lambda x: 2 * np.abs((x % 1) * 2 - 1) - 1
    for i in (0, -1):
        lo, hi = E[0][i], E[1][-1 - i]; ed = lambda c, v: np.stack([np.interp(v, v0, c[:, k]) for k in range(3)], -1); sg = np.sign((lo[-1] - hinge) @ side)
        def F(U, V):
            v, w = U, -.05 + 1.10 * V; h = np.sin(np.pi * np.clip(w, 0, 1)); q = v * (1 - .20 * h ** 1.4); z = .5 + .15 * tri(v * 8.5 + .25) * ss(0, .12, v); gr = np.exp(-((w - z) / .028) ** 2); rib = np.cos(2 * np.pi * (v * 8.5 + .25)) * np.sign(w - z) * ss(.0, .08, np.abs(w - z)) * h; dep = .15 * h ** .8 * ss(-.05, .35, v) + .016 * gr - .009 * rib
            return ed(lo, q) * (1 - w)[..., None] + ed(hi, q) * w[..., None] - f * dep[..., None] + side * (sg * .02 * h)[..., None]
        P, I = surf(F, nv, nw); Q, J = thick(P, nv, nw, .034); n = nv * nw; N = normals(Q, J); fr = (N @ f) > 0; U, V = [np.tile(a.ravel(), 2) for a in np.meshgrid(np.linspace(0, 1, nv), np.linspace(-.05, 1.05, nw), indexing='ij')]; seam = np.exp(-((V - (.5 + .15 * tri(U * 8.5 + .25) * ss(0, .12, U))) / .045) ** 2)[:, None]
        ci = tone(Q, (.925, .030, 350), .015, .010, 22, 2.2, 8); ci = ci * (1 - .8 * seam) + lch(.76, .100, 345) * .8 * seam; co = bands(Q, U * .9 + .02 * np.sin(V * 40), (.905, .032, 60), (.80, .075, 25), 7, 5, .8); co = co * (1 - .5 * seam) + lch(.74, .09, 20) * .5 * seam; a = np.zeros((len(Q), 4)); a[:, 0] = np.where(fr, -.04, .20); a[:, 2] = np.where(fr, 0, .7); g.add((Q, J), 'nacre', np.where(fr[:, None], ci, co), aux=a)
        t = np.linspace(.0, .74, 120); h = .5; c = ed(lo, t * .80) * .5 + ed(hi, t * .80) * .5 - f * (.15 * ss(-.05, .35, t) + .030)[:, None]; g.add(tube(c, (.018 + .010 * np.sin(np.pi * t / .74) + .0022 * np.sin(t * 150)) * ss(.76, .60, t) ** .5, 26), 'nacre', (.84, .070, 62), aux=(.12, 0, .6, 0))      # 靭帯
    P, I = ellip(hinge - f * .055, (.085, .075, .065), 60, 40); g.add((P, I), 'nacre', bands(P, np.linalg.norm(P - hinge, axis=1) * 9, (.905, .032, 60), (.80, .075, 25), 2, 5, .8), aux=(.1, 0, .5, 0)); return g
@nb.njit(cache=True)
def _walk(st, ad, V, start, vol, D, seed, steps, loss):
    """堆積の滴り：量を持った滴が、網の上を一番低い隣へ歩きながら少しずつ残していく"""
    np.random.seed(seed)
    for a in range(len(start)):
        i = start[a]; q = vol[a]
        for k in range(steps):
            y = V[i, 1]; j = -1; best = 1e9
            for t in range(st[i], st[i + 1]):
                g = ad[t]; dx = V[g, 0] - V[i, 0]; dy = V[g, 1] - V[i, 1]; dz = V[g, 2] - V[i, 2]; l = np.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9; sl = dy / l + .22 * np.random.random()
                if sl < best: best = sl; j = g
            D[i] += q * loss
            q *= 1 - loss * .55
            if j < 0 or V[j, 1] > y + .002: D[i] += q * .5; break
            i = j
def neigh(n, I):
    E = np.unique(np.sort(np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]), 1), axis=0); E = np.concatenate([E, E[:, ::-1]]); o = np.argsort(E[:, 0], kind='stable'); return np.r_[0, np.cumsum(np.bincount(E[:, 0], minlength=n))].astype(np.int64), E[o, 1].astype(np.int64)
def smooth(st, ad, D, it):
    c = np.diff(st); idx = np.repeat(np.arange(len(D)), c)
    for _ in range(it): D = .5 * D + .5 * np.bincount(idx, D[ad], len(D)) / np.maximum(c, 1)
    return D
_FL = None
def flow(X, t):
    """渦だけの流れ(curl)を一度だけ格子に焼き、上へ流しながら読む"""
    global _FL
    from scipy.ndimage import map_coordinates as mc
    if _FL is None:
        h = .085; n = (54, 130, 94); G_ = np.stack(np.meshgrid(*[np.arange(k) * h for k in n], indexing='ij'), -1).reshape(-1, 3); _FL = [(curl(G_, .85, 5) * .055 + curl(G_, 2.6, 9) * .012).reshape(n + (3,)), h]
    F, h = _FL; q = [(X[:, 0] - 2.0) / h, (X[:, 1] + 1 - .14 * t) / h, (X[:, 2] + 5.0) / h]; return np.stack([mc(F[..., k], q, order=1, mode='wrap') for k in range(3)], 1)
YU, YL = 1.90, .55                                                                                  # ここから上は「外の澄んだ水」と混ざる層
_y = np.linspace(1.5, 11, 400); lean = lambda y: .295 * ss(2.3, 3.0, y) * ss(6.0, 5.0, y); _x = np.cumsum(lean(_y)) * (_y[1] - _y[0])
def axis(y, z):
    """筋の芯：上の弱い横流れに傾き（1m 昇るごとに最大 30cm 右へ）、ゆるく蛇行する"""
    side = z > -1.2; w = ss(2.5, 4, y); return np.stack([np.where(side, 4.4, 4.27 + np.interp(y, _y, _x) + .07 * np.sin(y * 1.7) * w + .10 * np.sin(y * 2.3 - .6) * ss(.6, 1.6, y) * ss(4.0, 2.6, y)), np.where(side, z, -2.45 + .06 * np.sin(y * 1.3 + 1) * w + .09 * np.cos(y * 1.9) * ss(.6, 1.6, y) * ss(4.0, 2.6, y))], 1)
def ascend(UP, UL, T, dt=.04, back=34.0, kd=.0087):
    """(2') 柱がほどける段。U=高さ YU を横切った泡の記録 (時刻, 位置, 半径, 位相)。乱れで広がり、混ざる層で溶けて縮み、大粒は速く抜け、割れ、まれに合体する。乱数は独立（下の段と真珠の連鎖を変えない）"""
    rs = np.random.default_rng(4041); M = UL.copy(); gust = ss(-.10, .22, fbm(np.stack([M[:, 0], 0 * M[:, 0], 0 * M[:, 0]], 1), .55, 3, 44)); M = M[rs.random(len(M)) < .07 + .36 * gust]      # 主の柱：息づくように群れて出る（群れと群れの間が空く）
    M[:, 4] = np.clip(M[:, 4] * np.exp(rs.normal(-.42, .62, len(M))), .0034, .036); U = np.concatenate([UP, M]); U = U[U[:, 0] > T - back]; U = U[np.argsort(U[:, 0], kind='stable')]; X = np.zeros((0, 3)); r = np.zeros(0); ph = np.zeros(0); W = np.zeros((0, 3)); i = 0; mg = br = gone = 0
    for k in range(int((T - back) / dt), int(T / dt)):
        t = k * dt; j = np.searchsorted(U[:, 0], t + 1e-9, side='right')
        if j > i: X = np.concatenate([X, U[i:j, 1:4]]); r = np.r_[r, U[i:j, 4]]; ph = np.r_[ph, U[i:j, 5]]; W = np.concatenate([W, np.zeros((j - i, 3))]); i = j
        if not len(X): continue
        y = X[:, 1]; a = ss(2.05, 2.7, y); mix = a * (1 - .90 * ss(2.9, 3.7, y)); vt = .74 * np.sqrt(9.8 * r) + .02; mz = X[:, 2] < -1.2; sg = np.where(mz, .10 + .13 * ss(.7, 2.8, y), .03 + .085 * ss(2.0, 4.5, y)); e = np.exp(-dt / .7)
        W = W * e + rs.normal(0, 1, X.shape) * (sg * np.sqrt(1 - e * e))[:, None] * [1, 1.6, 1]; v = flow(X, t) * (1 + .5 * a)[:, None] + W; v[:, 1] += vt; h = 2 * np.pi * 1.5 * t + ph; am = .055 * np.minimum(1, .010 / r)
        v[:, 0] += am * np.cos(h) + lean(y) * vt; v[:, 2] += am * np.sin(h); v[:, [0, 2]] += (axis(y, X[:, 2]) - X[:, [0, 2]]) * np.where(mz, .60 - .42 * ss(.8, 2.6, y), .75 - .45 * ss(2.4, 6.0, y))[:, None]; X = X + v * dt
        r = r + (.11 * r / (1 + .11 * y) * vt - kd * np.where(mz, .68, 1.) * mix * (1 + .010 / np.maximum(r, .002))) * dt
        if k % 3 == 0 and len(X) > 2:
            pa = cKDTree(X).query_pairs(.09, output_type='ndarray'); dd = np.linalg.norm(X[pa[:, 0]] - X[pa[:, 1]], axis=1); pa = pa[(dd < .45 * (r[pa[:, 0]] + r[pa[:, 1]])) & (X[pa[:, 0], 1] > 2.6)]; used = np.zeros(len(X), bool)
            for p, q in pa:
                if used[p] or used[q]: continue
                used[p] = used[q] = True; g = (r[p] ** 3 + r[q] ** 3) ** (1 / 3); f = r[p] ** 3 / g ** 3; X[p] = X[p] * f + X[q] * (1 - f); r[p] = g; r[q] = 0; mg += 1
        big = np.flatnonzero(rs.random(len(X)) < np.clip(dt * (r / .036) ** 5, 0, .5) * (r > .026) * (.15 + .85 * ss(3.9, 3.0, X[:, 1])))
        if len(big): d = norm(rs.normal(0, 1, (len(big), 3)) * [1, .5, 1]) * (r[big] * 1.7)[:, None]; f = rs.uniform(.06, .5, len(big)); r2 = r[big] * f ** (1 / 3); r[big] *= (1 - f) ** (1 / 3); X[big] -= d * .5; X = np.concatenate([X, X[big] + d]); r = np.r_[r, r2]; ph = np.r_[ph, ph[big] + 3.1]; W = np.concatenate([W, -W[big]]); br += len(big)
        K = (r > .0025) & (X[:, 1] < 10.4); gone += int((r <= .0025).sum()); X, r, ph, W = X[K], r[K], ph[K], W[K]
    return X, r, dict(溶けて消えた泡=gone, 上での合体=mg, 上での分裂=br)
def show_bubbles(b, X, r):
    k = (r > .0285) & (X[:, 1] > 2.3); b.obj(dict(file=spheres('s1_bub', X[~k], r[~k]), mat='bubble')); q = np.random.default_rng(4042); b.count('笠形の泡', int(k.sum()))
    if k.any(): b.part('笠形の泡', cap_bubble().save('s1_bcap', smooth=True)); b.put('笠形の泡', TRSn(X[k], q.uniform(0, 360, k.sum()), r[k], norm(q.normal(0, .22, (k.sum(), 3)) + [0, 1, 0])))
def cap_bubble():
    """笠形の泡（半径1の球と同じ体積）：大粒は流れに押されて、丸い笠と浅くくぼんだ底になる"""
    t = np.radians(np.linspace(0, 66, 26)); rim = np.array([[.945, .36], [.945, .32], [.915, .292]]); q = np.linspace(.86, 0, 14); P = np.concatenate([np.stack([np.sin(t), np.cos(t)], 1), rim, np.stack([q, .285 + .10 * (1 - (q / .86) ** 2)], 1)]); P[:, 1] -= .62; return Geo().add(lathe(P[::-1] / .625, 40), 'bubble', (.95, .02, 220))
def bubbles(V, N, E, rg, ball, T=46.0, dt=.04, rate=760):
    """(1)→(2)：強さ E に比例した数と大きさの泡を生み、浮力＋渦で昇らせる。戻り値 最後の瞬間の泡 (位置,半径)、触れた記録 (位置, 重み)、統計"""
    pr = np.cumsum(E) / E.sum(); tree = cKDTree(V); X = np.zeros((0, 3)); m = np.zeros(0); y0 = np.zeros(0); ph = np.zeros(0); lif = np.zeros(0); axz = np.zeros((0, 2)); CX, CW, UP, UL = [], [], [], []; born = merged = split = touched = 0; Em = E.max(); grow = lambda y, y0: 1 + .11 * np.maximum(y - y0, 0)
    for k in range(int(T / dt)):
        t = k * dt; puls = 1 + .6 * np.sin(t * .8) * np.sin(t * .31 + 1); n = rg.poisson(rate * dt * max(puls, .1))
        if n: i = np.minimum(np.searchsorted(pr, rg.random(n)), len(V) - 1); i = i[(V[i, 2] >= -1.2) | (rg.random(n) < .30)]; n = len(i)
        if n: main = V[i, 2] < -1.2; r = np.where(main, .0105 + .0140 * (E[i] / Em) ** .5, .0016 + .0125 * (E[i] / Em) ** .5) * rg.lognormal(0, .42, n); X = np.concatenate([X, V[i] + N[i] * (r[:, None] + .004)]); m = np.r_[m, r]; y0 = np.r_[y0, V[i, 1]]; ph = np.r_[ph, rg.uniform(0, 6.28, n)]; lif = np.r_[lif, rg.uniform(5.2, 10.2, n)]; axz = np.concatenate([axz, V[i][:, [0, 2]]]); born += n
        r = m * grow(X[:, 1], y0); vt = .74 * np.sqrt(9.8 * np.minimum(r, .035)) + .02; h = np.maximum(X[:, 1] - GY, 0); v = np.zeros_like(X); v[:, 1] = vt
        c = flow(X, t); v += c * ss(.02, .5, h)[:, None]; w = 2 * np.pi * 1.5; v[:, 0] += .055 * np.cos(w * t + ph) * ss(.1, .6, h); v[:, 2] += .055 * np.sin(w * t + ph) * ss(.1, .6, h); cx, cz = CRACK[:, 0], CRACK[:, 2]
        core = np.stack([np.interp(-axz[:, 1], -cz, cx) + np.where(axz[:, 1] < -1.2, .05, -.055) * h - .10 * np.sin(h * .75 + axz[:, 1]) * ss(0, 2, h), np.where(axz[:, 1] < -1.2, -2.55, np.where(axz[:, 1] < .5, axz[:, 1], 1.0)) + .035 * h + .10 * np.sin(h * .62 + 1.3) * ss(0, 2, h)], 1); v[:, [0, 2]] += (core - X[:, [0, 2]]) * (.30 * ss(.1, 1.0, h))[:, None]; yo = X[:, 1]; X = X + v * dt; q = np.flatnonzero((yo < YU) & (X[:, 1] >= YU)); q = q[axz[q, 1] >= -1.2]; UP.append(np.c_[np.full(len(q), t), X[q], r[q], ph[q]]); q = np.flatnonzero((yo < YL) & (X[:, 1] >= YL) & (axz[:, 1] < -1.2)); UL.append(np.c_[np.full(len(q), t), X[q], r[q], ph[q]])      # 主の柱は YL から、脇の筋は YU から、見せる方の段へ渡す（真珠に触れる計算はこの下でそのまま続く）
        lo = X[:, 1] < 1.35
        if lo.any():
            q = np.flatnonzero(lo); d, j = tree.query(X[q], distance_upper_bound=.05, workers=2); ok = np.isfinite(d); q, j = q[ok], j[ok]; dn = ((X[q] - V[j]) * N[j]).sum(1); hit = dn < r[q] + .003; q, j, dn = q[hit], j[hit], dn[hit]; X[q] += N[j] * (r[q] + .003 - dn)[:, None]; touched += len(q); CX.append(V[j]); CW.append((r[q] / .006) ** 2 * dt)
        q = X - ball[0]; l = np.linalg.norm(q, axis=1); r = m * grow(X[:, 1], y0); w = l < ball[1] + r + .002; X[w] = ball[0] + q[w] / l[w, None] * (ball[1] + r[w] + .002)[:, None]      # 大真珠をよけて昇る
        if k % 3 == 0 and len(X) > 2:
            r = m * grow(X[:, 1], y0); tr = cKDTree(X); pa = tr.query_pairs(.03, output_type='ndarray'); dd = np.linalg.norm(X[pa[:, 0]] - X[pa[:, 1]], axis=1); pa = pa[dd < .40 * (r[pa[:, 0]] + r[pa[:, 1]])]; used = np.zeros(len(X), bool); dead = np.zeros(len(X), bool)
            for a, b_ in pa:
                if used[a] or used[b_]: continue
                used[a] = used[b_] = True; g = (r[a] ** 3 + r[b_] ** 3) ** (1 / 3); wa = r[a] ** 3 / g ** 3; X[a] = X[a] * wa + X[b_] * (1 - wa); m[a] = g / grow(X[a, 1], y0[a]); dead[b_] = True; merged += 1
            r = m * grow(X[:, 1], y0); big = np.flatnonzero((r > .036) & ~dead & (rg.random(len(r)) < np.clip(.10 * (r / .036) ** 5, 0, .9))); dead |= X[:, 1] > lif
            if len(big): m[big] *= .5 ** (1 / 3); e = norm(rg.normal(0, 1, (len(big), 3)) * [1, .3, 1]) * r[big][:, None] * .9; X = np.concatenate([X, X[big] + e]); m = np.r_[m, m[big]]; y0 = np.r_[y0, y0[big]]; ph = np.r_[ph, ph[big] + 3.1]; lif = np.r_[lif, lif[big]]; axz = np.concatenate([axz, axz[big]]); dead = np.r_[dead, np.zeros(len(big), bool)]; split += len(big)
            K = ~dead; X, m, y0, ph, lif, axz = X[K], m[K], y0[K], ph[K], lif[K], axz[K]
    r = m * grow(X[:, 1], y0); K = X[:, 1] < np.where(axz[:, 1] < -1.2, YL, YU); Xu, ru, su = ascend(np.concatenate(UP), np.concatenate(UL), T); X = np.concatenate([X[K], Xu]); r = np.r_[r[K], ru]
    return X, r, np.concatenate(CX), np.concatenate(CW), dict(生まれた泡=born, 合体=merged, 分裂=split, 触れた回数=touched, 残っている泡=len(X), **su)
@numba.njit(cache=True)
def _push(X, R, pr):
    for a in range(len(pr)):
        i, j = pr[a]; ex = X[i, 0] - X[j, 0]; ez = X[i, 1] - X[j, 1]; l = (ex * ex + ez * ez) ** .5 + 1e-9; o = R[i] + R[j] - l
        if o > 0: o *= .5 / l; X[i, 0] += ex * o; X[i, 1] += ez * o; X[j, 0] -= ex * o; X[j, 1] -= ez * o
def roll(X0, R0, H, x0, z0, h, wall, rg, T=10.0, dt=.02):
    """(5) 育ちすぎた真珠を斜面へ転がす：高さの場の勾配で加速、転がり摩擦で止まる。珠どうしは押し合う"""
    from scipy.ndimage import map_coordinates as mc
    X = X0[:, [0, 2]].astype(np.float64).copy(); R0 = np.asarray(R0, float); R0m = 2 * R0.max(); n = len(X); v = rg.normal(0, .10, (n, 2)) + [-.12, .0]; f = lambda q: mc(H, [(q[:, 0] - x0) / h, (q[:, 1] - z0) / h], order=1, mode='nearest'); L = [X.copy()]; t0 = rg.uniform(0, 2.0, n)
    for k in range(int(T / dt)):
        on = (k * dt > t0)[:, None]; g = np.stack([f(X + [h, 0]) - f(X - [h, 0]), f(X + [0, h]) - f(X - [0, h])], 1) / (2 * h); g = np.clip(g, -1.6, 1.6); a = -9.8 * .30 * g / (1 + (g * g).sum(1, keepdims=True)); sp = np.linalg.norm(v, axis=1, keepdims=True); v = v + a * dt * on; v *= np.maximum(1 - (.055 / np.maximum(sp, .02) + .25) * dt, 0); X = X + v * dt * on
        d, nr = wall(X); q = R0 - d; b = q > 0; X[b] += nr[b] * q[b, None]; vn = (v * nr).sum(1); v[b & (vn < 0)] -= (1.4 * vn[:, None] * nr)[b & (vn < 0)]
        pr = cKDTree(X).query_pairs(R0m, output_type='ndarray'); pr = pr[np.lexsort((pr[:, 1], pr[:, 0]))]; _push(X, R0, pr)
        if k % 25 == 0: L.append(X.copy())
    return X, np.array(L)
def go(b):
    rg = np.random.default_rng(404); V, I, K = rocks(rg); N = normals(V, I).astype(float); shells, hinge, f = clam_mesh(); nr = len(V)
    # 全ての面を一つの点の集まりに（岩 → 下殻 → 上殻 → 参道の腰石の壁）
    VV, II, NN = [V], [I], [N]; o = nr
    for P, J, inn, v, u in shells: VV.append(P); II.append(J + o); NN.append(normals(P, J).astype(float)); o += len(P)
    Pw = P = None; prof = np.array([[HW + .010, -.34 + .021 * i] for i in range(20)] + [[HW + .010, .08 + .02 * i] for i in range(3)] + [[HW + .004, .136], [HW - .010, .146], [HW - .026, .1505]] + [[HW - .026 - .02 * i, .1515] for i in range(1, 11)]); ua = np.arange(-1.5, 4.2, .02); us, ks = np.meshgrid(ua, np.arange(len(prof)), indexing='ij'); P, R, U, _ = frame(us.ravel()); Pw = P + R * prof[ks.ravel(), 0][:, None]; Pw[:, 1] = P[:, 1] + prof[ks.ravel(), 1]; wi = tri_grid(*us.shape); VV.append(Pw); wn = normals(Pw, wi).astype(float); wn = wn * np.sign((wn * R).sum(1).mean() + 1e-9); II.append(wi + o); NN.append(wn); A, AI, AN = np.concatenate(VV), np.concatenate(II), np.concatenate(NN)
    # (1) 発生源の強さの場：裂け目への近さ × 凹み × むら。貝は蝶番の内側に弱い場
    d, i = cKDTree(CRACK[:, [0, 2]]).query(A[:, [0, 2]]); y = A[:, 1]; vent = .35 + 1.0 * np.exp(-((CRACK[i, 2] + 2.55) / .30) ** 2) * 5.0 + .8 * np.exp(-((CRACK[i, 2] - 1.75) / .30) ** 2) + .5 * np.exp(-((CRACK[i, 2] + .5) / .25) ** 2); E = np.exp(-(d / .075) ** 2) * vent * ss(GY - .03, GY + .05, y) * ss(.42, -.05, y) * np.clip(.35 + 1.8 * fbm(A, 3.2, 3, 17), .02, 2); cre = np.zeros(nr); S3 = np.arange(nr)[::3]
    for k in np.unique(K):                                                                  # 岩と岩の合わせ目も裂け目（隣の岩までの近さ）
        w = K == k; t_ = cKDTree(V[S3[K[S3] != k]]); q = t_.query(V[w], distance_upper_bound=.05)[0]; cre[w] = np.exp(-(np.where(np.isfinite(q), q, 9) / .020) ** 2)
    E[:nr] += .34 * cre * ss(GY + .01, GY + .06, V[:, 1]) * ss(.45, .30, V[:, 1]) * np.clip(.2 + 2.2 * fbm(V, 2.6, 3, 19), 0, 2) * (.35 + ss(1.6, .6, np.hypot(V[:, 0] - CEN[0], V[:, 2] - CEN[1]))); E[:nr] *= np.where(V[:, 2] < -1.2, 1.15, .75); E[nr:] = 0; o = nr
    for P, J, inn, v, u in shells: E[o:o + len(P)] = inn * np.exp(-(v / .16) ** 2) * .16; o += len(P)
    tick('岩と貝と裂け目')
    big = hinge + f * .60 + np.array([0, .10, 0])
    # (2) 泡の一生
    X, r, CX, CW, st = bubbles(A, AN, E, rg, (big, .185)); tick('泡'); show_bubbles(b, X, r)
    # (3) 触れた量の堆積 → 滴り
    s1, ad = neigh(len(A), AI); D0 = touch(A, CX, CW, .030); hi = CX[:, 1] > -.20; D0 = D0 + .30 * touch(A, CX[hi], CW[hi], .10); tick('堆積'); n = 9000; pr = np.minimum(D0, np.quantile(D0[D0 > 0], .85)) * np.where((A[:, 1] > -.14) & (AN[:, 1] > -.3), 7.0, 1.0); sd = rg.choice(len(A), n, p=pr / pr.sum()); D0 = D0 + settle(A, AN, CX, CW) * np.quantile(D0[D0 > 0], .80); pr = np.minimum(D0, np.quantile(D0[D0 > 0], .85)) * np.where((A[:, 1] > -.14) & (AN[:, 1] > -.3), 7.0, 1.0); sd = rg.choice(len(A), n, p=pr / pr.sum()); D = D0.copy(); q0 = np.quantile(D0[D0 > 0], .75); _walk(s1, ad, A, sd, np.full(n, q0 * 6), D, 5, 110, .030); D = smooth(s1, ad, D, 5); ref = np.quantile(D[D > 1e-6], .90); film = .0135 * (1 - np.exp(-(D / ref) ** .75 * 1.7)) + .004 * np.minimum(D / ref, 3) * ss(.6, 2.0, D / ref); film = smooth(s1, ad, film, 2)
    Cr = tone(V, (.690, .026, 300), .050, .010, 24, 2.4, 11); q = ss(.05, .32, fbm(V, 3.4, 4, 31) + .30 * N[:, 1] - .10)[:, None]; Cr = Cr * (1 - .70 * q) + lch(.80, .036, 66) * .70 * q; q = ss(.20, .34, fbm(V, 6.0, 4, 37) + .08 * N[:, 1])[:, None]; Cr = Cr * (1 - .60 * q) + lch(.745, .085, 8) * .60 * q; q = ss(GY + .12, GY + .0, V[:, 1:2] + .05 * fbm(V, 5, 3, 3)[:, None]); Cr = Cr * (1 - q) + lch(.83, .038, 52) * q; b.obj(mesh_('s1_sprock', V, I, Cr, 'rock'))
    o = nr; g = Geo()
    for k, (P, J, inn, v, u) in enumerate(shells):
        co = bands(P, v + .012 * np.sin(u * 60), (.905, .032, 60), (.80, .075, 25), 7, 5 + k, .8) * (1 - .16 * ss(.3, -.6, np.cos(u * 10 * np.pi))[:, None]); ci = tone(P, (.925, .030, 350), .015, .010, 22, 2.2, 8 + k); rim = ss(.86, 1.0, v)[:, None]; ci = ci * (1 - .55 * rim) + lch(.84, .075, 330) * .55 * rim; C = np.where(inn[:, None], ci, co); a = np.zeros((len(P), 4)); a[:, 2] = np.where(inn, 0, .7 * ss(.004, .0, film[o:o + len(P)])); a[:, 0] = np.where(inn, -.04, .20); a[:, 3] = .25 * v; g.add((P, J), 'nacre', C, aux=a); o += len(P)
    b.obj(g.save('s1_clam', smooth=True)); b.obj(hinge_plate(shells, hinge, f).save('s1_hinge', smooth=True)); k = film > .0011; T = AI[k[AI].any(1)]; use = np.unique(T); mp = np.full(len(A), -1); mp[use] = np.arange(len(use)); W = A[use] + AN[use] * (film[use] - .0016)[:, None]; aux = np.zeros((len(use), 4)); aux[:, 3] = np.clip(-.30 + film[use] * 42, -.3, .6); aux[:, 0] = -.10; b.obj(dict(file=mesh('s1_drip', W, mp[T], C=tone(W, (.925, .034, 352), .012, .012, 50, 3.5, 21), A=aux), mat='nacre'))
    tick('滴り')
    # (4) 量の多い所に真珠が芽生える：径は量の立方根、層の数は径÷0.5mm、膜厚の増分も量から
    c = np.flatnonzero((D > ref * .38) & (AN[:, 1] > -.25) & (A[:, 1] > GY + .05)); c = c[np.argsort(-D[c] * rg.lognormal(0, .5, len(c)))][:60000]; R = np.clip(.0185 * (D[c] / ref) ** (1 / 3) * rg.lognormal(-.10, .34, len(c)), .005, .062); PQ, PR, PD, NV = [], [], [], []; tr = None; cap = 900
    for j, a in enumerate(c):
        p = A[a] + AN[a] * (film[a] + R[j] * .62)
        if PQ and (np.linalg.norm(np.array(PQ) - p, axis=1) < (np.array(PR) + R[j]) * (1.0 if j % 3 else 1.6)).any(): continue
        PQ.append(p); PR.append(R[j]); PD.append(D[a] / ref); NV.append(AN[a])
        if len(PQ) >= cap: break
    PQ, PR, PD, NV = map(np.array, (PQ, PR, PD, NV)); heavy = (PR > .024) & (NV[:, 1] < .85) | (NV[:, 1] < .15) & (PR > .013); lay_ = np.round(PR / .0005).astype(int)
    tick('芽生え')
    # (5) 重い真珠は落ちて転がる（一つの芽から量に応じて何代も）
    x0, z0, h = 1.2, -4.2, .025; gx, gz = np.meshgrid(np.arange(x0, 6.2, h), np.arange(z0, 4.4, h), indexing='ij'); H = drop([dict(file='s1_sprock', mat='rock'), dict(file='s1_clam', mat='nacre'), *SHOBJ], gx, gz, top=6.)['p'][:, 1].reshape(gx.shape) 
    from scipy.ndimage import gaussian_filter
    Hs = gaussian_filter(H, 1.2); hv = np.flatnonzero(heavy); gen = 1 + rg.poisson(np.clip(PD[hv], 0, 4) * 2.4); src = np.repeat(hv, gen); S0 = PQ[src] + rg.normal(0, .03, (len(src), 3)); SR = PR[src] * rg.uniform(.65, 1.0, len(src)); gu = np.arange(-6, 7, .02); W0, WR, _, _ = frame(gu); W0 = W0 + WR * (HW + .03); wt = cKDTree(W0[:, [0, 2]])
    def wall(q): _, i = wt.query(q); nn = WR[i][:, [0, 2]]; return ((q - W0[i][:, [0, 2]]) * nn).sum(1), nn
    XR, tr = roll(S0, SR, Hs, x0, z0, h, wall, rg); hh = drop([dict(file='s1_sprock', mat='rock'), dict(file='s1_clam', mat='nacre'), *SHOBJ], XR[:, 0], XR[:, 1], top=6.); on = hh['t'] > 0; yy = hh['p'][:, 1][on]; XR, SR, src = XR[on], SR[on], src[on]; Pr = np.stack([XR[:, 0], yy + SR * .90, XR[:, 1]], 1); keep = ~heavy; allP = np.concatenate([PQ[keep], Pr]); allR = np.r_[PR[keep], SR]; allD = np.r_[PD[keep], PD[src]]
    tick('転がり')
    for j in range(8): b.part(f'育つ真珠{j}', pearl_layers(j).save(f's1_gp{j}', smooth=True))
    kk = np.clip((np.log(allR / .005) / np.log(.062 / .005) * 8).astype(int), 0, 7); M = TRSn(allP - [0, 0, 0], rg.uniform(0, 360, len(allP)), allR, norm(rg.normal(0, .5, (len(allP), 3)) + [0, 1, 0])); hue = np.array([20., 75, 205, 305, 340])[rg.choice(5, len(allP), p=[.28, .30, .12, .14, .16])]
    for j in range(8):
        if (kk == j).any(): b.put(f'育つ真珠{j}', M[kk == j], lch(np.clip(.93 + .01 * np.minimum(allD[kk == j], 3), 0, .97), .032, hue[kk == j]))
    P, J = ellip((0, 0, 0), 1, 260, 150); P = P * (1 + .004 * fbm(P, 2.2, 3, 3))[:, None]; a = np.zeros((len(P), 4)); a[:, 3] = .20 * np.sin(P[:, 1] * 9) + .1; b.obj(dict(file=mesh('s1_bigpearl', P * .185 + big, J, C=tone(P, (.875, .042, 22), .012, .014, 60, 1.6, 5), A=a), mat='nacre'))
    np.savez_compressed(os.path.join(CACHE, 's1_chain.npz'), src_pos=A[::7].astype(np.float32), src_E=E[::7].astype(np.float32), bub_pos=X.astype(np.float32), bub_r=r.astype(np.float32), touch_pos=CX[::5].astype(np.float32), touch_w=CW[::5].astype(np.float32), dep=D[::7].astype(np.float32), film=film[::7].astype(np.float32), pearl_pos=allP.astype(np.float32), pearl_r=allR.astype(np.float32), pearl_dep=allD.astype(np.float32), pearl_layers=np.round(allR / .0005).astype(np.int32), rolled=np.r_[np.zeros(keep.sum(), bool), np.ones(len(SR), bool)], roll_track=tr.astype(np.float32))
    st.update({'堆積した頂点': int((film > .0011).sum()), '膜厚の最大mm': round(float(film.max() * 1000), 1), '芽生えた真珠': len(PQ), '転がった真珠': len(SR), '真珠の半径mm(中央,最大)': [round(float(np.median(allR) * 1000), 1), round(float(allR.max() * 1000), 1)], '泡の半径mm(中央,最大)': [round(float(np.median(r) * 1000), 1), round(float(r.max() * 1000), 1)], '泡の最高m': round(float(X[:, 1].max()), 1)}); print('  泉', st, flush=True); b.log.update({'泉_' + k: v for k, v in st.items()}); deco(b, rg, V, I, N, film[:nr], hinge, f)
def settle(A, AN, X, W, c=.02, sig=6.0):
    """触れてはじけた泡から散る微粒が、すぐ下の上向きの面へ降り積もる量（泡の触れた量の水平分布をぼかし、上から見える面だけに積む）"""
    from scipy.ndimage import gaussian_filter, maximum_filter
    lo = np.array([1.0, -4.6]); n = (260, 460); B = np.zeros(n); ij = ((X[:, [0, 2]] - lo) / c).astype(int); np.add.at(B, (ij[:, 0].clip(0, n[0] - 1), ij[:, 1].clip(0, n[1] - 1)), W); B = gaussian_filter(np.minimum(B, np.quantile(B[B > 0], .8)), sig); B /= B.max(); T = np.full(n, -9.); q = ((A[:, [0, 2]] - lo) / c).astype(int); np.maximum.at(T, (q[:, 0], q[:, 1]), A[:, 1]); see = A[:, 1] > maximum_filter(T, 3)[q[:, 0], q[:, 1]] - .05; return B[q[:, 0], q[:, 1]] * np.clip(AN[:, 1], 0, 1) * see * np.clip(.4 + 2.4 * fbm(A, 5.0, 3, 23), 0, 2)
def touch(A, X, W, r):
    """deposit を、触れた点から r 以内の頂点だけに掛ける（残りは 0）"""
    x, w = thin_(X, W, 16000) if len(X) > 16000 else (X, W); d, _ = cKDTree(x).query(A, distance_upper_bound=r, workers=2); k = np.flatnonzero(np.isfinite(d)); o = np.zeros(len(A)); o[k] = deposit(A[k], x, r, w); return o
_t = [time.time()]
def tick(s): print(f'   {s} {time.time() - _t[0]:.1f}s', flush=True); _t[0] = time.time()
def thin_(X, W, n=55000): k = np.random.default_rng(1).permutation(len(X))[:n]; return X[k], W[k] * len(X) / n
def mesh_(name, P, I, C, mat): mesh(name, P, I, C=C); return dict(file=name, mat=mat)
def pearl_layers(j):
    """同心の層：径の級 j ごとに輪の数と膜厚が違う真珠"""
    n = 40 + 14 * j; P, I = ellip((0, 0, 0), 1, n, n // 2 + 4); t = np.arccos(np.clip(P[:, 1], -1, 1)); P = P * (1 + (.0035 - .0003 * j) * np.sin(t * (7 + 3 * j)) + .012 * fbm(P + j, 1.6, 2, j))[:, None]; a = np.zeros((len(P), 4)); a[:, 3] = -.22 + .075 * j + .10 * np.sin(t * (5 + 2 * j)); return Geo().add((P, I), 'nacre', (.95, .015, 30), aux=a)
def deco(b, rg, V, I, N, film, hinge, f):
    """岩肌の住人：笠貝・海星・小さな帆立・海草。物語 1b：泡を帽子にした小さな蟹"""
    D = small(); w = np.maximum(N[:, 1], 0) ** 1.5 * (film < .003) * (V[:, 1] > GY + .08); P, Q, _ = on_mesh(V, I, 70, 8, w); nm = ['笠貝', '帆立_rose', '宝貝_gold', '海星_lilac', '海星_coral', 'さざえ_peach', '雲丹の殻_rose', '海草の株1']; t = rg.choice(len(nm), len(P), p=[.30, .16, .09, .08, .08, .12, .07, .10])
    k = _ap(P, np.array([D[n][1] for n in nm])[t] * .7); P, Q, t = P[k], Q[k], t[k]
    for i, n in enumerate(nm):
        q = t == i
        if not q.any(): continue
        if not b.has(n + 'A'): b.part(n + 'A', D[n][0](1.).save(f's1_dc{i}', smooth=True))
        s = D[n][1] * rg.uniform(.45, .9, q.sum()); b.put(n + 'A', TRSn(P[q] - Q[q] * (.05 * s)[:, None], rg.uniform(0, 360, q.sum()), s, Q[q]))
    b.count('岩の住人', len(P)); g = Geo(); no = Geo().add(ellip((0, .20, 0), (.24, .10, .17), 40, 24), 'coral', (.74, .12, 30)); g.join(crab()); b.part('小蟹', g.save('s1_crabby', smooth=True)); c = np.flatnonzero((N[:, 1] > .75) & (V[:, 1] > .02) & (np.hypot(V[:, 0] - 3.62, V[:, 2] - 1.25) < .35) & (film < .004)); c = c if len(c) else np.flatnonzero((N[:, 1] > .8) & (np.hypot(V[:, 0] - 3.62, V[:, 2] - 1.25) < .6)); a = c[np.argmax(V[c, 1])]; b.put('小蟹', TRSn(V[a] - N[a] * .004, -38, .13, N[a])); b.obj(dict(file=spheres('s1_hat', [V[a] + N[a] * .13 * .56], [.13 * .26]), mat='bubble')); print('  小蟹', V[a].round(2)); np.save(os.path.join(CACHE, 's1_crabpos.npy'), V[a])
def _ap(X, r):
    k = np.ones(len(X), bool)
    for i in range(len(X)): k[i] = not (k[:i] & (np.linalg.norm(X[:i] - X[i], axis=1) < r[:i] + r[i])).any()
    return k
def crab():
    """小さな蟹（正面 +z）"""
    g = Geo(); cl = lambda P, L=0: tone(P, (.76 + L, .110, 28), .02, .01, 6, 9, 3); P, I = ellip((0, .24, 0), (.30, .13, .21), 60, 34); g.add((P, I), 'coral', cl(P) * (1 - .3 * ss(.24, .12, P[:, 1:2])) + 0); T = lambda p, r, n=12: tube(spline(np.array(p, float), 16), np.interp(np.linspace(0, 1, 16), np.linspace(0, 1, len(r)), r), n)
    for s in (-1, 1):
        for k, a in enumerate((70, 95, 120)): d = np.array([s * np.sin(np.radians(a)), 0, np.cos(np.radians(a))]); P, I = T([np.array([s * .2, .22, .02 - .07 * k]), np.array([s * .2, .30, .02 - .07 * k]) + d * .20, np.array([s * .2, .14, .02 - .07 * k]) + d * .36, np.array([s * .2, .0, .02 - .07 * k]) + d * .42], [.035, .034, .024, .008]); g.add((P, I), 'coral', cl(P, .03))
        P, I = T([[s * .22, .24, .12], [s * .36, .30, .22], [s * .34, .40, .34]], [.036, .040, .04]); g.add((P, I), 'coral', cl(P))
        for o, w in ((.040, .13), (-.034, .11)): P, I = ellip((s * .34 + o, .47, .40), (.034, .11, .045), 22, 16, rot([0, 0, 1], -np.sign(o) * 10)); g.add((P, I), 'coral', cl(P, .06))
        P, I = T([[s * .08, .32, .16], [s * .09, .40, .19]], [.018, .016], 10); g.add((P, I), 'coral', cl(P, .05)); g.add(ellip((s * .09, .43, .20), .034, 22, 14), 'pearl_s', (.20, .03, 280)); g.add(ellip((s * .09 + .008, .443, .228), .010, 12, 8), 'pearl_s', (.95, .015, 80))
    return g

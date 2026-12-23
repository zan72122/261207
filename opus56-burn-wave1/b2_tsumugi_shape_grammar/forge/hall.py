"""氷の宮殿：雪の丸天井、氷レンガの窓、氷柱とアーチ、組紐の透かし、白鳥、シャンデリア。"""
from sculpt import *
from sculpt import _smooth
import sys
def rbox(w, h, d, r, n=10):
    """角の丸い箱（各面 n 分割、面を少し波打たせる余地を残す）"""
    g = np.linspace(-1, 1, n); V, I = [], []; o = 0
    for ax in range(3):
        for s in (1, -1):
            a, b = np.meshgrid(g, g, indexing='ij'); q = np.zeros((n, n, 3)); q[..., ax] = s; q[..., (ax + 1) % 3] = a; q[..., (ax + 2) % 3] = b; V.append(q.reshape(-1, 3)); i = np.arange(n - 1)[:, None]; j = np.arange(n - 1)[None]; k = lambda i, j: i * n + j + o; t = np.stack([k(i, j), k(i + 1, j), k(i + 1, j + 1), k(i, j), k(i + 1, j + 1), k(i, j + 1)], -1).reshape(-1, 3); I.append(t if s > 0 else t[:, ::-1]); o += n * n
    V = np.concatenate(V); I = np.concatenate(I); H = np.array([w, h, d]) / 2; p = np.sign(V) * (np.abs(V) ** .7) * H; inn = np.clip(p, -(H - r), H - r); dlt = p - inn; P = inn + dlt / np.maximum(np.linalg.norm(dlt, axis=1, keepdims=True), 1e-9) * r * (np.linalg.norm(dlt, axis=1, keepdims=True) > 1e-9); return P, I
def merge(L):
    V, I, o = [], [], 0
    for p, i in L: V.append(p); I.append(i + o); o += len(p)
    return np.concatenate(V), np.concatenate(I)
def vault(t, hw=3.7, ht=5.3, spr=1.7):
    """尖頭アーチの断面。t:-1..1 → (x,y)。下部は垂直、上は二つの円弧"""
    t = np.asarray(t, float); s = np.sign(t); a = np.abs(t); y0 = spr; R = ((ht - y0) ** 2 + hw ** 2) / (2 * hw); th = np.arcsin(np.clip((ht - y0) / R, -1, 1)); L1 = y0; L2 = R * th; d = (1 - a) * (L1 + L2); up = np.clip(d - L1, 0, None) / R; x = np.where(d < L1, hw, hw - R + R * np.cos(up)); y = np.where(d < L1, d, y0 + R * np.sin(up)); return s * x, y
def shell():
    """雪の壁と天井：鑿の跡が並ぶ"""
    nu, nz = 900, 900; t = np.linspace(-1, 1, nu); z = np.linspace(-6.2, 2.6, nz); x, y = vault(t); T, Zz = np.meshgrid(np.arange(nu), z, indexing='ij'); P = np.stack([x[T], y[T], Zz], -1).reshape(-1, 3); I = gridI(nu, nz); N = normals(P, I); c = np.array([0, 2., 0]); f = 1 if ((c - P) * N * [1, 1, 0]).sum(1).mean() > 0 else -1; N *= f
    s = np.repeat(np.linspace(0, 13, nu), nz); q = np.stack([s, P[:, 2], 0 * s], 1); w = fbm(q, .9, 3, 2); rip = np.abs(((s * 7.5 + 1.1 * w + .45 * np.sin(P[:, 2] * 7 + w * 5)) % 1) - .5) * 2; cel = cell(q * [1, 1, 0] + [0, 0, .5], 6.0, 4); d = .012 * rip ** 1.5 * (.5 + .5 * ss(-.3, .3, fbm(q, .6, 2, 8))) + .020 * cel[:, 0] + .06 * fbm(q, .5, 4, 9) + .004 * fbm(q, 30, 2, 3); P = P + N * d[:, None]; mesh('hall_shell', P, I if f > 0 else I[:, ::-1])
def gridI(a, b): i = np.arange(a - 1)[:, None]; j = np.arange(b - 1)[None]; q = lambda i, j: i * b + j; return np.stack([q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j), q(i + 1, j + 1), q(i, j + 1)], -1).reshape(-1, 3)
WIN = dict(z=-5.6, cx=-.35, hw=2.05, spr=1.55, ht=4.35)
def window():
    """奥の氷レンガ窓：一つずつ形の違う氷の塊を積む"""
    rg = np.random.default_rng(2); L = []; bw, bh, bd = .54, .235, .16; r = 0; y = .0
    while y < WIN['ht']:
        x = WIN['cx'] - WIN['hw'] - .4 - (r % 2) * bw / 2
        while x < WIN['cx'] + WIN['hw'] + .4:
            w = bw * rg.uniform(.86, 1.12); p, i = rbox(w - .006, bh - .006, bd * rg.uniform(.85, 1.1), .012, 14); p = p @ rot([0, 1, 0], rg.normal(0, .8)).T @ rot([1, 0, 0], rg.normal(0, .6)).T; k = p + [x + w / 2, y + bh / 2, 0]; p = p + (normals(p, i) * (.0045 * fbm(k, 5, 3, 3) + .0016 * fbm(k, 24, 2, 4))[:, None]); L.append((p + [x + w / 2, y + bh / 2, WIN['z'] + rg.normal(0, .008)], i)); x += w
        y += bh; r += 1
    P, I = merge(L); mesh('hall_bricks', P, I)
    # 窓を縁取る雪の厚いアーチ（壁）
    n = 400; t = np.linspace(-1, 1, n); xi, yi = vault(t, WIN['hw'], WIN['ht'], WIN['spr']); xo, yo = vault(t, 3.9, 5.6, 1.9); m = 90; s = np.linspace(0, 1, m); X = (xi + WIN['cx'])[:, None] * (1 - s) + xo[:, None] * s; Y = yi[:, None] * (1 - s) + yo[:, None] * s; Zz = np.full_like(X, WIN['z'] + .30) - .34 * (1 - ss(0, .045, s)); p = np.stack([X, Y, Zz], -1).reshape(-1, 3); q = p * 1.0; I = gridI(n, m); N = normals(p, I); N *= np.sign(N[len(N) // 2 + 60, 2]); p = p + N * (.014 * cell(q * [1, 1, 0] + [0, 0, .5], 7, 8)[:, 0] + .05 * fbm(q, .8, 4, 5) + .004 * fbm(q, 30, 2, 3))[:, None]; mesh('hall_end', p, I)
def ornament(c, base, w, h, z, fl=1.0, r=.030):
    """組紐の透かし：原画の広間のアーチ内装飾。上下に編み分けた帯"""
    B = np.asarray(base, float); P = lambda x, y, dz=0: B + [x * w, y * h, z + dz]; e = .028
    A = [[(-.80, 0), (-.80, .35), (-.62, .62), (-.25, .82), (.12, .90), (.30, .76), (.18, .60), (0, .62)], [(.80, 0), (.80, .35), (.62, .62), (.25, .82), (-.12, .90), (-.30, .76), (-.18, .60), (0, .62)], [(-.50, 0), (-.52, .25), (-.30, .48), (.05, .56), (.36, .44), (.50, .22), (.50, 0)], [(-.50, .0), (-.20, .22), (.0, .42), (.20, .22), (.50, .0)]]
    for k, a in enumerate(A): m = len(a); c.loft([P(x, y, e * (1 if (i + k) % 2 else -1)) for i, (x, y) in enumerate(a)], r * fl, (0, 0, 1), .75, 1.25, k=.010, n=60)
def arch(c, x0, x1, y, rise, z, r, fz=1.5, k=.02, depth=0):
    """尖頭アーチの刳形：太い親骨と細い子骨"""
    hw = (x1 - x0) / 2; cx = (x0 + x1) / 2; t = np.linspace(-1, 1, 60); xx, yy = vault(t, hw, rise + 1e-3, 1e-3); P = np.stack([cx + xx, y + yy, 0 * xx + z], 1); c.loft(P, r, (0, 0, 1), fz, 1.0, k=k)
    for d in (-1, 1): c.loft(np.stack([cx + xx * (1 - r * .9 / hw), y + yy * (1 - r * .6 / rise), 0 * xx + z + d * r * fz * .62], 1), r * .34, k=.008)
    c.loft(np.stack([cx + xx * (1 + r * .95 / hw), y + yy * (1 + r * .7 / rise), 0 * xx + z], 1), r * .42, (0, 0, 1), 2.2, 1, k=.010)
def column(c, x, z, h, r):
    """氷柱：礎石、胴のふくらみ、環、葉飾りの柱頭"""
    c.loft([[x, 0, z], [x, .10, z]], r * 1.62, k=.02); c.loft([[x, .14, z], [x, .15, z]], r * 1.42, k=.02); c.loft([[x, .2, z], [x, h * .35, z], [x, h - .34, z]], [r * 1.06, r * 1.04, r * .88], k=.03, n=14)
    for yy, rr in ((.23, 1.18), (h - .33, 1.04), (h - .29, 1.0)): c.loft([[x + r * rr * np.cos(a), yy, z + r * rr * np.sin(a)] for a in np.linspace(0, 6.2832, 28)], .018, k=.01)
    c.loft([[x, h - .28, z], [x, h - .14, z], [x, h - .03, z]], [r * .90, r * 1.12, r * 1.5], k=.02, n=8); c.loft([[x, h - .015, z], [x, h + .03, z]], r * 1.62, k=.012)
    for i in range(12): a = i * np.pi / 6; d = np.array([np.cos(a), 0, np.sin(a)]); s = np.array([-d[2], 0, d[0]]); b = np.array([x, h - .30, z]); c.loft([b + d * r * .92, b + d * r * 1.12 + [0, .10, 0], b + d * r * 1.38 + [0, .19, 0], b + d * r * 1.58 + [0, .185, 0]], [.020, .034, .030, .012], s, 1.0, .5, k=.010, n=10)
def arcade(h=.0062):
    """側廊：八角の氷柱（積んだ塊の継ぎ目つき）、段を刻んだ柱頭と歯飾り、刳形の尖頭アーチ、組紐の透かし"""
    H = 2.35; W = 1.9; lo = np.array([-.30, -.02, -.29]); n = np.ceil(np.array([W + .60, H + 1.78, .58]) / h).astype(int); ax = [lo[k] + np.arange(n[k]) * h for k in range(3)]; X, Y = np.meshgrid(ax[0], ax[1], indexing='ij'); Zv = ax[2]; g = np.full(n, 9., np.float32); az = np.abs(Zv)[None, None]
    um = lambda a, b, k: smin_(a, b, k)
    def sq(hx, y0, y1, r=.006):   # 平面が正方形の段
        q = np.maximum(np.maximum(dx - hx, az - hx), np.maximum(y0 - Y, Y - y1)[..., None]); c = (dx + az - hx * 2 + .035) * .7071; return np.maximum(q, c)
    for cx in (0, W):
        dx = np.abs(X - cx)[..., None]; q = sq(.225, -.1, .115); q = np.minimum(q, sq(.192, .1, .150)); q = np.minimum(q, sq(.170, .14, .185)); oc = lambda r, jx=0, jz=0: np.maximum(np.maximum(np.abs(X - cx - jx)[..., None] - r, np.abs(Zv - jz)[None, None] - r), (np.abs(X - cx - jx)[..., None] + np.abs(Zv - jz)[None, None]) * .7071 - r * 1.035)
        rg = np.random.default_rng(int(cx * 10) + 3); y = .18
        while y < H - .30:
            ht = min(rg.uniform(.38, .52), H - .30 - y); ht = H - .30 - y if H - .30 - y - ht < .15 else ht; r = .132 + rg.uniform(-.002, .002); sg = np.maximum(oc(r, rg.normal(0, .0022), rg.normal(0, .0022)), (np.abs(Y - y - ht / 2) - ht / 2 + .0012)[..., None]); bev = (np.maximum(np.abs(X - cx)[..., None], az) + (np.abs(Y - y - ht / 2) - ht / 2)[..., None] - r + .007) * .7071; q = np.minimum(q, np.maximum(sg, bev)); y += ht
        q = np.minimum(q, np.maximum(oc(.150), (np.abs(Y - .205) - .018)[..., None]))
        for r, a_, b_ in ((.152, H - .315, H - .285), (.142, H - .285, H - .215), (.165, H - .215, H - .185), (.182, H - .185, H - .135), (.212, H - .098, H - .060), (.238, H - .060, H + .012)): q = np.minimum(q, sq(r, a_, b_))
        per = .036; fr = lambda v: np.abs(((v / per) % 1) - .5) * per - .0095; dent = np.maximum(np.maximum(sq(.206, H - .137, H - .096), 0 * q - 9), -9); cut = np.maximum(np.minimum(np.maximum(fr(X - cx)[..., None], .184 - az), np.maximum(fr(Zv)[None, None], .184 - dx)), -9); dent = np.maximum(dent, -np.minimum(-cut, 9) if False else np.minimum(np.maximum(fr(X - cx)[..., None], 0 * az - 9), 9) * 0 + np.where(az > dx, fr(X - cx)[..., None], fr(Zv)[None, None])); q = np.minimum(q, dent); g = np.minimum(g, q.astype(np.float32))
    # アーチ：曲線からの距離を段のある刳形の断面に読み替える
    from scipy.spatial import cKDTree as KD
    t = np.linspace(-1, 1, 1600); xx, yy = vault(t, W / 2 - .01, 1.48, 1e-3); C = np.stack([W / 2 + xx, H + yy], 1); d, i = KD(C).query(np.stack([X.ravel(), Y.ravel()], 1), workers=-1); T = np.gradient(C, axis=0); Q = np.stack([X.ravel(), Y.ravel()], 1) - C[i]; sg = np.sign(T[i, 0] * Q[:, 1] - T[i, 1] * Q[:, 0]); d = (d * sg).reshape(X.shape); d = d if d[X.shape[0] // 2, 0] < 0 else -d; ar = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]); sa = ar[i].reshape(X.shape); seam = np.abs(((sa / .31) % 1) - .5) * .31; up = (H + .008 - Y)
    for w0, w1, tz in ((-.095, .115, .062), (-.070, .095, .088), (-.036, .066, .112), (.090, .128, .080)): q = np.maximum(np.maximum(np.maximum(w0 - d, d - w1)[..., None], az - tz), up[..., None]); q = np.maximum(q, ((.155 - seam) * -1 + 0 * d)[..., None] * 0 - 9); g = np.minimum(g, q.astype(np.float32))
    cut = np.maximum(np.abs(seam - .155) - .0018, np.maximum(-.102 - d, d - .135)); cut = np.maximum(cut, H + .05 - Y)[..., None]; dep = np.maximum(cut, -(np.minimum(np.abs(d + .102), 9)[..., None] * 0 + 9)); g = np.maximum(g, -np.maximum(cut, .5 * (az * 0 - 9))).astype(np.float32)
    c = Clay(); ornament(c, [W / 2, H + .0, 0], .885, 1.36, 0, r=.034); f = dict(o=lo, h=h, g=g); o = bake(c, lo, lo + (n - 1) * h, h)['g'][:n[0], :n[1], :n[2]]; o = np.maximum(o, np.abs(Zv)[None, None] - .052).astype(np.float32); f['g'] = smin_(g, o, .008).astype(np.float32); _smooth(f['g'], .03, 1); P, I = polygonize(f); N = fnormals(f, P); ch = cell(P * [1, .4, 1], 1 / .030, 3); dsp = .0016 * fbm(P * [1, .4, 1], 14, 3, 1) + .0006 * fbm(P, 60, 2, 2) + .0010 * (.5 - ch[:, 0]); P = P + N * dsp[:, None]
    fr_ = ss(-.05, .35, fbm(P * [1, .35, 1], 4.5, 4, 8)); A = np.zeros((len(P), 4)); A[:, 0] = .26 * fr_ + .05 * fbm(P, 40, 2, 5) ; A[:, 1] = .75 * ss(.12, .55, fbm(P * [1, .4, 1], 5.5, 5, 18)) + .85 * ss(.55, .9, N[:, 1]) + .10 * fr_ - .02; mesh('hall_arcade', P, I, A=A); print('arcade', len(P))
def smin_(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def pillars():
    """手前の額縁：積み上げた透明な氷の角柱（原画ユニコーンの手前の柱）"""
    rg = np.random.default_rng(4); L = []; y = 0
    for k in range(8): h = rg.uniform(.42, .62); p, i = rbox(.50, h - .004, .46, .014, 150); q = p + [k * 3.1, y, 0]; p = p + normals(p, i) * (.004 * fbm(q, 4, 4, 6) + .0016 * fbm(q * [1, .12, 1], 40, 2, 7))[:, None]; L.append((p @ rot([0, 1, 0], rg.normal(0, .7)).T + [rg.normal(0, .004), y + h / 2, rg.normal(0, .004)], i)); y += h
    P, I = merge(L); N = normals(P, I); wet = np.zeros(len(P)); D = np.zeros(len(P))
    # 融け水の筋：各面を伝って降り、途中で止まって玉になる（原画の氷柱の縦筋）
    for ax, sg in ((0, 1), (0, -1), (2, 1), (2, -1)):
        f = N[:, ax] * sg > .6; idx = np.where(f)[0]; t = P[idx, 2 - ax]; y_ = P[idx, 1]
        for _ in range(26):
            c = rg.uniform(-.23, .23); y1 = rg.uniform(1.0, 3.9); y0 = y1 - rg.uniform(.25, 1.9); w = rg.uniform(.0016, .0034); wob = c + .0050 * np.sin(y_ * rg.uniform(5, 9) + rg.uniform(0, 6)) + .0022 * np.sin(y_ * rg.uniform(19, 31) + rg.uniform(0, 6)); sp = ss(y0 - .004, y0 + .010, y_) * (1 - ss(y1 - .25, y1, y_)); end = np.exp(-((y_ - y0 - .012) / .013) ** 2); ww = w * (1 + 1.1 * end); g = np.exp(-((t - wob) / ww) ** 2) * np.maximum(sp, end * .9); np.maximum.at(D, idx, g * (.0011 + .0020 * end)); np.maximum.at(wet, idx, np.exp(-((t - wob) / (ww * 2.2)) ** 2) * sp)
    P = P + N * D[:, None]; N = normals(P, I); A = np.zeros((len(P), 4)); q = P * [1, .30, 1]; A[:, 1] = .60 * ss(.16, .55, fbm(q, 6, 5, 21)) + .7 * ss(.6, .95, N[:, 1]) + .45 * ss(.45, .62, np.abs(fbm(P * [1, .1, 1], 24, 2, 23))) * .5 - .02; A[:, 1] = np.maximum(A[:, 1], .30 * ss(.05, .42, fbm(P * [1, .22, 1], 11, 5, 31)) + .10) * (1 - .95 * np.clip(wet, 0, 1)) - .02 * wet; mesh('hall_pillar', P, I, A=A)
    # 氷の中：斜めに走る割れ（薄い空気の襞）と、層になって凍り込んだ気泡
    n = 40; u, v = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, n), indexing='ij'); ed = np.clip(1 - np.hypot(u, v) ** 2, 0, 1); q = np.stack([u, 0 * u, v], -1).reshape(-1, 3); wv = .10 * fbm(q, 1.6, 3, 5) + .025 * fbm(q, 7, 3, 6); th = (.0045 * ed ** .5).reshape(-1); g = np.arange(n * n).reshape(n, n); q1 = np.stack([g[:-1, :-1], g[1:, 1:], g[1:, :-1], g[:-1, :-1], g[:-1, 1:], g[1:, 1:]], -1).reshape(-1, 3); k = (ed.reshape(-1)[q1] > 0).any(1); V = np.concatenate([q + np.stack([0 * wv, wv + th, 0 * wv], 1), q + np.stack([0 * wv, wv - th, 0 * wv], 1)]); mesh('veil', V, np.concatenate([q1[k], q1[k][:, ::-1] + n * n])); M = []; Mb = []
    for cx, cz in ((-2.33, 1.55), (2.27, 1.35)):
        for _ in range(9): s = rg.uniform(.05, .15); r = rot(norm(rg.normal(0, 1, 3)), rg.uniform(20, 70)) @ rot([0, 0, 1], 90 * (rg.uniform() < .5)); lim = .235 - s * 1.05; M.append(np.concatenate([r * [s, s, s * rg.uniform(.5, 1)], np.array([[cx + rg.uniform(-lim, lim)], [rg.uniform(.35, 3.4)], [cz + rg.uniform(-lim, lim) * .9]])], 1))
        for _ in range(2600): s = rg.lognormal(np.log(.0011), .5); yb = rg.choice([.42, .95, 1.5, 1.95, 2.5]) + rg.normal(0, .07); Mb.append(np.concatenate([np.eye(3) * [s, s * rg.uniform(1, 3), s], np.array([[cx + rg.uniform(-.235, .235)], [yb], [cz + rg.uniform(-.215, .215)]])], 1))
    insts('veil', M); insts('pbub', Mb)
def swan():
    c = Clay(); Z = np.array([0, 0, 1.0])
    T = np.array([[.26, .20, .045, .7], [.18, .185, .095, .95], [.05, .175, .135, 1.12], [-.10, .175, .145, 1.12], [-.23, .195, .110, 1.05], [-.33, .235, .055, 1.1], [-.40, .275, .018, 1.3]]); c.loft(T[:, [0, 1, 1]] * [1, 1, 0], T[:, 2], Z, T[:, 3], 1, k=.03, n=30)
    nk = np.array([[.20, .20, 0], [.285, .30, 0], [.255, .43, 0], [.165, .54, 0], [.145, .655, 0], [.215, .740, 0], [.300, .725, 0]]); c.loft(nk, [.062, .044, .031, .026, .0245, .026, .030], Z, .92, 1, k=.04, n=40); c.loft([[.29, .73, 0], [.335, .70, 0]], [.0315, .023], Z, .85, 1, k=.02); c.loft([[.335, .70, 0], [.385, .668, 0], [.415, .650, 0]], [.0165, .0115, .006], Z, 1.15, .7, k=.010); c.ball([.342, .722, 0], .011, k=.008)
    for z in (1, -1):
        c.ball([.318, .727, .0225 * z], .0055, k=.002)
        for row, (cnt, ln, up, w) in enumerate(((9, .20, .055, .023), (10, .30, .095, .026), (9, .40, .145, .028))):  # 三列の羽根を少し持ち上げて重ねる
            for i in range(cnt):
                u = i / (cnt - 1); b = np.array([.135 - .10 * u - row * .035, .245 + .02 * row + .045 * np.sin(u * 2.5), (.115 + .012 * row - .035 * u) * z]); d = np.array([-1, .10 + .55 * up * 5 * (1 - u) * .5 + .28 * u, (.42 - .36 * u) * z]); d = norm(d); L = ln * (.72 + .4 * np.sin(u * 2.6 + .3)); q = [b + d * L * t + np.array([0, up * np.sin(t * 2.2) * 1.0, (.035 * np.sin(t * 2.6)) * z]) for t in (0, .33, .66, 1)]; sd = norm(np.cross(d, [0, .35, z])); c.loft(q, np.array([.7, 1.05, .95, .30]) * w, sd, 1.0, .33, k=.006, n=14)
    for i in range(7): a = (i - 3) * .16; c.loft([[-.30, .235, .02 * (i - 3)], [-.40, .275, .035 * (i - 3)], [-.47, .315, .045 * (i - 3)]], [.022, .022, .007], [0, .2, 1], 1, .35, k=.006, n=10)
    c.loft([[.02, .0, 0], [-.02, .055, 0]], [.20, .16], Z, .8, 1, k=.03, ); c.loft([[.0, -.09, 0], [0, -.19, 0]], .3, k=.004, op=1)
    # 台の氷と一続きの波：胴を受ける水の渦と、胸元の飛沫の襞
    c.loft([[.15, .02, 0], [.185, .13, 0]], [.085, .055], (0, 0, 1), .95, 1.0, k=.03)   # 胸を受ける波頭
    c.loft([[-.05, .02, 0], [-.05, .085, 0]], [.150, .125], (0, 0, 1), .72, 1.0, k=.03); c.loft([[-.19, .05, 0], [.09, .05, 0]], .062, (0, 0, 1), 1.5, .9, k=.03)
    for i in range(16): a = i * 2 * np.pi / 16; d = np.array([np.cos(a) * 1.25, 0, np.sin(a) * .85]); c.loft([d * .13 + [-.04, .10, 0], d * .185 + [-.04, .035, 0], d * .225 + [-.04, .025, 0], d * .245 + [-.04, .050, 0]], [.030, .034, .024, .008], k=.018, n=14)
    f = bake(c, [-.55, -.02, -.30], [.46, .80, .30], .0030); _smooth(f['g'], .02, 1); P, I = polygonize(f); N = fnormals(f, P)
    # 羽毛：胴と首の付け根に、後ろへ流れる鱗状の羽を一枚ずつ浅く彫る
    ang = np.arctan2(P[:, 2], P[:, 1] - .175); bd = ss(-.44, -.36, P[:, 0]) * (1 - ss(.20, .30, P[:, 0])) * (1 - ss(.30, .40, P[:, 1])) * ss(.075, .11, P[:, 1]); fr = .036; u = (-P[:, 0]) / fr; row = np.floor(u); w_ = ang * .13 / .026 + .5 * (row % 2); fu = u - row; fv = (w_ % 1) - .5; tip_ = .30 + .68 * np.sqrt(np.clip(1 - (fv * 2) ** 2, 0, 1)); lift_ = np.where(fu < tip_, .35 + .65 * fu / np.maximum(tip_, .1), 0.12); rib = .16 * np.exp(-(fv / .06) ** 2) + .05 * np.cos(fv * 60 + fu * 12); P = P + N * ((lift_ + rib) * .0040 * bd)[:, None]; N = normals(P, I) if True else N
    A = np.zeros((len(P), 4)); A[:, 1] = .30 + .45 * ss(.2, .9, N[:, 1]) + .35 * fbm(P, 9, 4, 5); mesh('swan', P, I, N=N, A=A); print('swan', len(P))
    c = Clay(); c.loft([[0, .02, 0], [0, .10, 0]], [.31, .30], k=.02); c.loft([[0, .12, 0], [0, .72, 0]], [.215, .20], k=.03); c.loft([[0, .74, 0], [0, .84, 0]], [.27, .305], k=.02)
    for i in range(16): a = i * np.pi / 8; c.loft([[.222 * np.cos(a), .14, .222 * np.sin(a)], [.208 * np.cos(a), .70, .208 * np.sin(a)]], .016, k=.012, op=1)
    f = bake(c, [-.4, -.02, -.4], [.4, .95, .4], .006); f['g'] = np.maximum(f['g'], (f['o'][1] + np.arange(f['g'].shape[1]) * f['h'] - .845)[None, :, None]).astype(np.float32); f['g'] = np.maximum(f['g'], (.003 - f['o'][1] - np.arange(f['g'].shape[1]) * f['h'])[None, :, None]).astype(np.float32); _smooth(f['g'], .03, 2); P, I = polygonize(f); mesh('plinth', P, I); print('plinth', len(P))
def crystal(n=6, L=.09, r=.012, tip=.35, top=.18):
    """切子の雫：平らな面のまま（法線を割る）"""
    a = np.arange(n) * 2 * np.pi / n; ring = lambda y, r: np.stack([r * np.cos(a), np.full(n, y), r * np.sin(a)], 1); R = [ring(0, r * .28), ring(-L * top, r), ring(-L * (1 - tip), r * .82), ring(-L, r * .04)]; T = []
    for k in range(3):
        for i in range(n): j = (i + 1) % n; T += [[R[k][i], R[k][j], R[k + 1][j]], [R[k][i], R[k + 1][j], R[k + 1][i]]]
    for i in range(1, n - 1): T += [[R[0][0], R[0][i + 1], R[0][i]], [R[3][0], R[3][i], R[3][i + 1]]]
    T = np.array(T); P = T.reshape(-1, 3); I = np.arange(len(P)).reshape(-1, 3); N = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); 
    if (N * (T.mean(1) - [0, -L / 2, 0])).sum() < 0: I = I[:, ::-1]; N = -N
    return P, I, np.repeat(norm(N), 3, 0)
def chandelier():
    c = Clay(); c.loft([[0, 1.05, 0], [0, .85, 0], [0, .72, 0], [0, .55, 0], [0, .38, 0], [0, .20, 0], [0, .05, 0], [0, -.10, 0]], [.018, .022, .055, .030, .075, .040, .085, .012], k=.02, n=50); M, C = [], []; S = []
    tiers = ((.62, .02, 12), (.40, .34, 8))
    for R, y, n in tiers:
        c.loft([[R * np.cos(a), y, R * np.sin(a)] for a in np.linspace(0, 6.2832, 90)], .017, (0, 1, 0), 1.7, .8, k=.01)
        for i in range(n):
            a = i * 2 * np.pi / n; d = np.array([np.cos(a), 0, np.sin(a)]); U = np.array([0, 1., 0]); c.loft([d * .05 + U * (y + .10), d * R * .35 + U * (y - .06), d * R * .72 + U * (y - .03), d * R * .98 + U * (y + .05), d * R * 1.10 + U * (y + .10)], [.016, .014, .012, .012, .010], (0, 1, 0), 1.2, .9, k=.012, n=24); p = d * R * 1.10 + U * (y + .10); c.loft([p, p + U * .012], [.040, .046], k=.008); c.loft([p + U * .02, p + U * .10], [.012, .011], k=.004); S.append(p + U * .125)
    rg = np.random.default_rng(3); XP, XI, XN = crystal(); mesh('crystal', XP, XI, N=XN)
    def hang(p, s): a = rg.uniform(0, 6.28); t = rot([0, 1, 0], np.degrees(a)) @ rot([1, 0, 0], rg.normal(0, 2)); M.append(np.concatenate([t * s, np.array(p)[:, None]], 1))
    for R, y, n in tiers:
        for i in range(n * 5): a = i * 2 * np.pi / (n * 5); hang([R * np.cos(a), y - .018, R * np.sin(a)], (1.25 if i % 5 == 0 else .85) * rg.uniform(.95, 1.05))
        for i in range(n):  # 鎖状の玉飾り
            a0, a1 = i * 2 * np.pi / n, (i + 1) * 2 * np.pi / n
            for t in np.linspace(0, 1, 15): a = a0 + (a1 - a0) * t; rr = R * 1.09 - .05 * np.sin(np.pi * t); C.append([rr * np.cos(a), y + .09 - .115 * np.sin(np.pi * t), rr * np.sin(a)])
    for R, y, n in ((.16, -.02, 20), (.10, -.08, 14), (.05, -.13, 8)):
        for i in range(n): a = i * 2 * np.pi / n; hang([R * np.cos(a), y, R * np.sin(a)], 1.2)
    f = bake(c, [-.76, -.16, -.76], [.76, 1.08, .76], .0046); _smooth(f['g'], .02, 1); P, I = polygonize(f); mesh('chand', P, I, N=fnormals(f, P)); insts('chand_x', M); spheres('chand_beads', C, .0095); np.save(os.path.join(CACHE, 'chand_flames.npy'), np.array(S)); a = np.linspace(0, 2 * np.pi, 19); curves('chain', [np.stack([(np.cos(a) * .0085) * (k % 2 == 0), 1.075 + k * .0265 + np.sin(a) * .0165, (np.cos(a) * .0085) * (k % 2 == 1), 0 * a + .0024], 1) for k in range(62)])
    th = np.linspace(0, np.pi, 22); r = np.sin(th) ** 1.1 * (1 - .52 * np.cos(th)) ; r = np.interp(np.linspace(0, 1, 22), np.linspace(0, 1, 22), r); y = -np.cos(th); q = np.arange(16) * np.pi / 8; Pf = np.stack([(.0078 * r * (1 - .75 * ss(.1, 1, y)))[:, None] * np.cos(q), (.024 * y + .012)[:, None] * np.ones(16), (.0078 * r * (1 - .75 * ss(.1, 1, y)))[:, None] * np.sin(q)], -1).reshape(-1, 3); i = np.arange(21)[:, None]; j = np.arange(16)[None]; Q = lambda i, j: i * 16 + j % 16; If = np.stack([Q(i, j), Q(i + 1, j + 1), Q(i, j + 1), Q(i, j), Q(i + 1, j), Q(i + 1, j + 1)], -1).reshape(-1, 3); vv = ss(-1, 1, y); cf = lch(.80 + .16 * vv, .10 - .05 * vv, 58 + 20 * vv); mesh('flame', Pf, If, C=np.repeat(cf, 16, 0)); print('chandelier', len(P), len(M))
if __name__ == '__main__':
    for k in (sys.argv[1:] or ['shell', 'window', 'arcade', 'pillars', 'swan', 'chandelier']): globals()[k]()

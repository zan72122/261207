"""泉の流体と湿り（N1 層 12.5cm 格子）。全て Taichi カーネル:
 1) 浅水流（仮想管の格子法）: 泉の底の湧き口から水が入り、西の角の細い流れへ出て、砂を削り・運び・溜める → 流れの筋と瀬
 2) 波動方程式: 湧き上がりの輪と風のさざ波 → 水面の起伏 eta（6.25cm 格子）
 3) 湿りの非線形拡散＋蒸発: 水ぎわから砂へ染み上がり、外へ広がり、境目に塩を残す（水位が下がった分の古い縁も残る）
 4) 花びら: 流れに運ばれる粒子の行き着く筋
 python -m sim.spring → cache/patch_N1.npz, cache/spring.npz, cache/petals.npy"""
import os, time, math, numpy as np, taichi as ti
from scipy import ndimage as nd
from core.paths import cache
from core import terrain as TR
from core.terrain import smooth, shore
from core.shade import shade
DX = .125; X0, Y0, NX, NY = -92., -66., 1240, 1056
SPR = [(2.0, -25.0, 1.0), (-9.0, -26.5, .7), (11.5, -22.0, .55), (-17.5, -19.0, .5), (19.5, -14.5, .4), (4.5, -29.0, .5)]  # 湧き口（x, y, 勢い）
CH = np.array([(-24.5, 14.5), (-27.5, 18.5), (-33, 22), (-40, 24.2), (-47, 29.5), (-54, 31.5), (-60, 37), (-67, 42), (-71.5, 47.5), (-76, 50.5)], float)
def spline(P, n):
    t = np.linspace(0, len(P) - 1, n); i = np.minimum(t.astype(int), len(P) - 2); u = (t - i)[:, None]; Q = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]]); a, b, c, d = Q[i], Q[i + 1], Q[i + 2], Q[i + 3]; return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u ** 2 + (3 * b - 3 * c + d - a) * u ** 3)
@ti.data_oriented
class Flow:
    def __init__(s, b, d, dx=DX, th=True):
        sh = b.shape; s.dx = dx; s.n, s.m = sh; F = lambda: ti.field(ti.f32, sh); s.b, s.d, s.b0, s.th, s.salt, s.k, s.t, s.sed, s.st, s.q = [F() for _ in range(10)]; s.f = ti.Vector.field(4, ti.f32, sh); s.v = ti.Vector.field(2, ti.f32, sh); s.pool = F(); s.src = F(); s.b.from_numpy(b.astype('f4')); s.b0.from_numpy(b.astype('f4')); s.d.from_numpy(d.astype('f4')); s.ero = F()
    @ti.kernel
    def water(s, dt: ti.f32, inf: ti.f32):
        g = 9.81; A = s.dx * .6
        for i, j in s.d:
            if 0 < i < s.n - 1 and 0 < j < s.m - 1:
                h = s.b[i, j] + s.d[i, j]; f = s.f[i, j] * .996
                o = ti.Vector([h - s.b[i + 1, j] - s.d[i + 1, j], h - s.b[i - 1, j] - s.d[i - 1, j], h - s.b[i, j + 1] - s.d[i, j + 1], h - s.b[i, j - 1] - s.d[i, j - 1]])
                f = ti.max(f + dt * A * g * o / s.dx, 0.0); T = f.sum() * dt / (s.dx * s.dx)
                if T > s.d[i, j]: f *= s.d[i, j] / ti.max(T, 1e-9)
                s.f[i, j] = f
        for i, j in s.d:
            if 0 < i < s.n - 1 and 0 < j < s.m - 1:
                f = s.f[i, j]; a, b, c, e = s.f[i - 1, j][0], s.f[i + 1, j][1], s.f[i, j - 1][2], s.f[i, j + 1][3]; d0 = s.d[i, j]; d1 = ti.max(d0 + dt * (a + b + c + e - f.sum()) / (s.dx * s.dx) + s.src[i, j] * dt, 0.0)
                w = ti.Vector([a - f[1] + f[0] - b, c - f[3] + f[2] - e]) * .5; db = .5 * (d0 + d1); s.v[i, j] = w / (s.dx * ti.max(db, .02)) if db > .002 else ti.Vector([0., 0.])
                s.t[i, j] = ti.max(d1 - inf * dt * (1 - s.pool[i, j]), 0.0)
        for i, j in s.d: s.d[i, j] = s.t[i, j] + s.pool[i, j] * ti.max(-s.b[i, j] - s.t[i, j], -s.t[i, j]) * .2 * 1.0  # 泉の水位は湧水で 0 に保たれる
    @ti.kernel
    def erode(s, dt: ti.f32, kc: ti.f32):  # 掃流砂: 速い所で削り、遅い所で溜める
        for i, j in s.d:
            if 1 < i < s.n - 2 and 1 < j < s.m - 2:
                v = ti.min(s.v[i, j].norm(), 1.6); c = kc * ti.max(v - .10, 0.) * ti.min(s.d[i, j] * 12, 1.); e = (c - s.sed[i, j]) * (.5 if c > s.sed[i, j] else .35) * dt * (1 - s.pool[i, j]); e = ti.min(e, .004); s.b[i, j] -= e; s.sed[i, j] += e; s.ero[i, j] += e
        for i, j in s.st:
            p = ti.Vector([i, j]) - s.v[i, j] * dt / s.dx; x = ti.math.clamp(p[0], 0., s.n - 1.01); y = ti.math.clamp(p[1], 0., s.m - 1.01); a = ti.floor(x, ti.i32); b = ti.floor(y, ti.i32); u = x - a; w = y - b; s.st[i, j] = (s.sed[a, b] * (1 - u) + s.sed[a + 1, b] * u) * (1 - w) + (s.sed[a, b + 1] * (1 - u) + s.sed[a + 1, b + 1] * u) * w
        for i, j in s.st: s.sed[i, j] = s.st[i, j]
    @ti.kernel
    def bank(s, k: ti.f32):  # 岸の砂は 33 度（湿ると 45 度）を超えると崩れる
        for i, j in s.b:
            q = 0.; h = s.b[i, j]
            if 0 < i < s.n - 1 and 0 < j < s.m - 1:
                for a, c in ti.static(((1, 0), (-1, 0), (0, 1), (0, -1))): g = s.b[i + a, j + c]; e = ti.abs(g - h) - s.dx * (.65 + .35 * s.th[i, j]); q += (e if g > h else -e) if e > 0 else 0.
            s.t[i, j] = q * k
        for i, j in s.b: s.b[i, j] += s.t[i, j]
    @ti.kernel
    def wet(s, dt: ti.f32, lev: ti.f32, ev: ti.f32):  # 湿り: 乾くほど通しにくい非線形拡散。水面からの高さに比べて吸い上げが弱まる
        for i, j in s.th:
            if 0 < i < s.n - 1 and 0 < j < s.m - 1:
                h = s.th[i, j]; z = s.b[i, j] - lev; q = 0.
                for a, c in ti.static(((1, 0), (-1, 0), (0, 1), (0, -1))): g = s.th[i + a, j + c]; m = .5 * (g + h); q += (.02 + m * m * m) * s.k[i, j] * (g - h) * ti.exp(-ti.max(s.b[i, j] - s.b[i + a, j + c], 0.) * 1.5 / DX * .3)
                cap = ti.exp(-ti.pow(ti.max(z, 0.) / .34, 2.0)); n = h + dt * (q / (DX * DX) * .012 - ev * h * (1.15 - cap)); s.t[i, j] = ti.math.clamp(n, 0., 1.)
                front = h * (1 - h) * 4; s.salt[i, j] += dt * ev * h * front * .055
        for i, j in s.th: s.th[i, j] = 1. if (s.d[i, j] > .004 or (s.b[i, j] < lev and s.src[i, j] > .5)) else s.t[i, j]
@ti.data_oriented
class Wave:
    def __init__(s, mask, dep):
        sh = mask.shape; s.n, s.m = sh; F = lambda: ti.field(ti.f32, sh); s.a, s.b, s.c, s.k, s.w = F(), F(), F(), F(), F(); s.k.from_numpy(mask.astype('f4')); s.w.from_numpy(np.clip(dep, .02, .5).astype('f4'))
    @ti.kernel
    def step(s, dt: ti.f32, h: ti.f32, t: ti.f32, src: ti.types.ndarray()):
        for i, j in s.a:
            if s.k[i, j] > .5 and 0 < i < s.n - 1 and 0 < j < s.m - 1:
                l = 0.; c0 = s.a[i, j]
                for a, b in ti.static(((1, 0), (-1, 0), (0, 1), (0, -1))): l += (s.a[i + a, j + b] - c0) * s.k[i + a, j + b]
                l2 = 0.; c2 = 1.15 * s.w[i, j]; f = 0.
                for q in range(src.shape[0]):
                    r2 = (i - src[q, 0]) ** 2 + (j - src[q, 1]) ** 2
                    if r2 < 90.: f += src[q, 2] * ti.exp(-r2 / 14.) * ti.sin(src[q, 3] * t + src[q, 4])
                s.c[i, j] = 2 * c0 - s.b[i, j] + dt * dt * (c2 * l / (h * h) + f) - (c0 - s.b[i, j]) * .22 * dt
        for i, j in s.a: s.b[i, j] = s.a[i, j]; s.a[i, j] = s.c[i, j]
@ti.kernel
def advect(p: ti.types.ndarray(), v: ti.types.ndarray(), d: ti.types.ndarray(), dt: ti.f32, n: ti.i32, m: ti.i32):
    for q in range(p.shape[0]):
        x = (p[q, 0] - X0) / DX; y = (p[q, 1] - Y0) / DX; i = ti.math.clamp(ti.cast(x, ti.i32), 1, n - 2); j = ti.math.clamp(ti.cast(y, ti.i32), 1, m - 2); a = p[q, 0] + (v[i, j, 0] - .012 * 1.0) * dt + (ti.random() - .5) * .012; b = p[q, 1] + (v[i, j, 1] - .003) * dt + (ti.random() - .5) * .012
        u = ti.math.clamp(ti.cast((a - X0) / DX, ti.i32), 1, n - 2); w = ti.math.clamp(ti.cast((b - Y0) / DX, ti.i32), 1, m - 2)
        if d[u, w] > .012: p[q, 0] = a; p[q, 1] = b
def shore_tile():  # MPM の岸: 岸からの距離 u（水へ下る向き）と岸沿い v の差分
    d = np.load(cache('mpm_shore1.npz')); D = nd.gaussian_filter(d['H'] - d['H0'], 1.1); g = nd.gaussian_filter(d['H'], 1.0); return D, g, float(d['dx'])
if __name__ == '__main__':
    t0 = time.time(); T = TR.load(); T.ground = None; T.patches = [p for p in T.patches if p.dx > .5]; T.stamps = []; xs, ys = X0 + np.arange(NX) * DX, Y0 + np.arange(NY) * DX; X, Y = np.meshgrid(xs, ys, indexing='ij'); h = T.height(X, Y).astype(np.float64); sd = shore(X, Y); r = np.random.default_rng(4)
    # --- 流れの谷（最初の浅い窪みだけ敷き、あとは水に彫らせる）---
    P = spline(CH, 700); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; nrm = np.gradient(P, axis=0)[:, ::-1] * [-1, 1]; nrm /= np.linalg.norm(nrm, axis=1)[:, None]; P = P + nrm * (1.3 * np.sin(s * .55) + .6 * np.sin(s * 1.27 + 1))[:, None] * np.clip(s / 8, 0, 1)[:, None] * np.clip((s[-1] - s) / 8, 0, 1)[:, None]
    box = np.s_[0:int((-17 - X0) / DX), int((2 - Y0) / DX):]; bx, by = X[box], Y[box]; val = np.full(bx.shape, 1e3); c2 = 4; vx, vy = bx[::c2, ::c2], by[::c2, ::c2]; vc = np.full(vx.shape, 1e3)
    for k in range(0, len(P), 3):  # 谷は「各点からの広がり」の下側の包絡面なので折れ目が出ない
        dd = np.hypot(vx - P[k, 0], vy - P[k, 1]); hw = .85 - .3 * s[k] / s[-1]; vc = np.minimum(vc, -.20 - .0135 * s[k] + .16 * np.clip(dd / hw, 0, 1) ** 2 + np.maximum(dd - hw, 0) * (.17 + .12 * np.clip(dd / 9, 0, 1)))
    bedmin = -.20 - .0135 * s[-1]; e = np.hypot(vx - P[-1, 0], (vy - P[-1, 1]) * 1.3); vc = np.minimum(vc, bedmin - .55 + .55 * np.clip(e / 5.5, 0, 9) ** 1.6); val = nd.zoom(nd.gaussian_filter(vc, 1.2), (bx.shape[0] / vc.shape[0], bx.shape[1] / vc.shape[1]), order=1); hh = h[box]; k = 1.2; q = np.clip(.5 + .5 * (val - hh) / k, 0, 1); bw = smooth(-17, -22, bx) * smooth(2, 7, by); h[box] = hh * (1 - bw) + bw * (val * (1 - q) + hh * q - k * q * (1 - q))
    from scipy.spatial import cKDTree
    ds = nd.zoom(cKDTree(P).query(np.c_[X[::4, ::4].ravel(), Y[::4, ::4].ravel()], workers=3)[0].reshape(X[::4, ::4].shape), 4, order=1)[:NX, :NY] - 4.5 * np.exp(-((X - P[-1, 0]) ** 2 + (Y - P[-1, 1]) ** 2) / 90); w = smooth(4, 9, sd) * smooth(5, 11, ds); hb = nd.zoom(nd.gaussian_filter(h[::4, ::4], 9), 4, order=1)[:NX, :NY]; q = np.clip(.5 + .5 * (hb - .55) / .8, 0, 1); h += w * (hb * q + .55 * (1 - q) + .8 * q * (1 - q) - hb)  # 泉とつながらない低地は、砂で埋まった乾いた窪地にする
    w = smooth(2.4, .8, np.abs(sd + .2)); h = h * (1 - w) + w * nd.gaussian_filter(h, 4.)  # 水ぎわはなだらかに水へ入る
    # --- MPM の岸のずり落ちを水ぎわに沿って刻む ---
    D, g, dt_ = shore_tile(); a = np.arctan2(Y, X); inner = np.hypot(X, Y - 12.5) < 31.5; arc = np.where(inner, a * 27.5, a * 34.) + 400; edge = 2.3; near = (sd > -2.6) & (sd < 2.6) & (np.hypot(X + 28, Y - 19) > 5)
    u = (edge + .15 - sd[near]) / dt_; per = (D.shape[1] - 24) * dt_ * 2.3; v = np.abs((arc[near] / per) % 2 - 1) * per / dt_ / 2.3 + 12; amp = .30 * smooth(2.6, 1.4, np.abs(sd[near])) * (.35 + .65 * (np.sin(arc[near] * .11) > -.2)); dz = nd.map_coordinates(D, [np.clip(u, 8, D.shape[0] - 9), v], order=1); h[near] += amp * np.where(dz > 0, .3 * dz, 1.15 * dz)  # 盛り上がりは波がならす。沈んだ段だけを残す
    h += .012 * nd.gaussian_filter(r.normal(0, 1, h.shape), 2.2) * 8 * smooth(-2, 1, sd) * .5 + .006 * nd.gaussian_filter(r.normal(0, 1, h.shape), .8) * 2
    ti.init(arch=ti.cpu, cpu_max_num_threads=3, random_seed=2); pool = (sd < .35) & (np.hypot(X + 30.5, Y - 20.5) > 4.5) & (h < .02); d0 = np.where(pool, np.maximum(-h, 0), 0.); t1 = time.time()
    # 泉ぜんたい（25cm 格子）: 湧き口から西の角へ向かう大きな流れ
    c = 2; hc, pc = h[::c, ::c], pool[::c, ::c]; hc = np.where(sd[::c, ::c] < 3, hc, 5.); G = Flow(hc, np.where(pc, np.maximum(-hc, 0), 0), DX * c); src = np.zeros_like(hc); [np.add(src, .35 * w * np.exp(-((X[::c, ::c] - x) ** 2 + (Y[::c, ::c] - y) ** 2) / .6), out=src) for x, y, w in SPR]; hole = np.hypot(X[::c, ::c] + 30, Y[::c, ::c] - 20) < 2.5; src -= hole * src.sum() / hole.sum(); G.src.from_numpy(src.astype('f4'))
    for k in range(2600): G.water(.03, 0.)
    vG = nd.zoom(G.v.to_numpy(), (c, c, 1), order=1)[:NX, :NY]
    # 西の細い流れ（12.5cm 格子）: 砂を削り、溜める
    I, J = slice(0, int((-19 - X0) / DX)), slice(int((4 - Y0) / DX), NY); L = Flow(h[I, J], d0[I, J]); L.pool.from_numpy(pool[I, J].astype('f4'))
    for k in range(6500):
        L.water(.016, .0011)
        if k > 600: L.erode(.016, .030)
        if k % 6 == 0: L.bank(.10)
    d = d0.copy(); b = h.copy(); v = vG.copy() * pool[..., None]; d[I, J] = L.d.to_numpy(); b[I, J] = L.b.to_numpy(); vL = L.v.to_numpy(); kp = pool[I, J][..., None]; v[I, J] = vL * (1 - kp) + v[I, J] * kp; t2 = time.time(); ero = L.ero.to_numpy(); print('流れ %.0fs 流速の最大 %.2f m/s 削れ %.2f 溜まり %.2f 水のある格子 %d' % (t2 - t1, np.hypot(v[..., 0], v[..., 1]).max(), ero.max(), -ero.min(), (d > .01).sum()), flush=True)
    np.savez(cache('flow_tmp.npz'), b=b, d=d, v=v); L = Flow(b, d)
    # --- 湿り: 水位が 0.42→0 へ段階的に下がる。通しやすさのむらで縁が指の形になる ---
    kk = np.exp(.9 * nd.gaussian_filter(r.normal(0, 1, h.shape), 5) * 18 * .55 + .4 * nd.gaussian_filter(r.normal(0, 1, h.shape), 1.6) * 5.6 * .8); L.k.from_numpy(np.clip(kk, .15, 5).astype('f4')); L.th.fill(0); seg = [(.30, 420), (.18, 360), (.08, 360), (0., 800)]
    L.src.from_numpy((nd.distance_transform_edt(d < .01) * DX < 3.2).astype('f4')); fr = []
    for lev, it in seg:
        for _ in range(it): L.wet(.16, lev, .010)
        fr.append(L.th.to_numpy())
    th = L.th.to_numpy(); raw = L.salt.to_numpy(); raw = raw / max(np.percentile(raw[raw > 0], 99.), 1e-6); salt = np.zeros_like(th); brk = nd.gaussian_filter(r.normal(0, 1, h.shape), 7) * 24
    for f, w, wd in ((fr[0], .75, .075), (fr[-1], 1., .095)):  # 湿りの縁が長く止まった2本の線（最も高かった時と今）に、幅 10〜20cm の塩が析出する
        f = nd.gaussian_filter(f, 1.); g = np.hypot(*np.gradient(f, DX)); salt = np.maximum(salt, w * np.exp(-((f - .30) / (g * wd + 1e-3)) ** 2) * (f > .02) * smooth(.0, .3, g) * np.clip(.80 + .30 * brk, .25, 1.) * np.clip(.4 + raw, 0, 1))
    hs = b + .030 * nd.gaussian_filter(r.normal(0, 1, h.shape), 10) * 35 * .5 + .006 * brk  # 寄せ波の跡: 波が届いた高さごとに残る、細かい殻と砂の低い線
    for lv, w in ((.045, .30), (.085, .36), (.15, .26)): g = np.hypot(*np.gradient(nd.gaussian_filter(hs, 1.), DX)); ln = np.exp(-((hs - lv) / (g * .055 + 1e-3)) ** 2) * smooth(3.4, 1.8, sd) * smooth(-.6, .1, sd) * smooth(.02, .06, g); salt = np.maximum(salt, w * ln); b = b + .010 * ln
    t3 = time.time(); print('湿り %.0fs 塩 %.2f' % (t3 - t2, salt.max()), flush=True)
    # --- 波紋 ---
    hx = .0625; wx0, wy0 = -39., -37.; nx, ny = 1200, 1000; WX, WY = np.meshgrid(wx0 + np.arange(nx) * hx, wy0 + np.arange(ny) * hx, indexing='ij'); gi = [(WX - X0) / DX, (WY - Y0) / DX]; dep = nd.map_coordinates(d, gi, order=1); W = Wave(dep > .02, dep); S = [(( x - wx0) / hx, (y - wy0) / hx, 2.4 * w, om, ph) for (x, y, w) in SPR for om, ph in ((3.3 + r.uniform(-.4, .4), r.uniform(0, 6)), (6.9 + r.uniform(-1, 1), r.uniform(0, 6)))]
    S += [((x - wx0) / hx, (y - wy0) / hx, r.uniform(.5, 1.1), r.uniform(6, 11), r.uniform(0, 6)) for x, y in zip(r.uniform(-32, 32, 400), r.uniform(-33, 18, 400)) if -9 < shore(x, y) < -1.][:14]; S = np.array(S, np.float32)
    for k in range(2600): W.step(.016, hx, k * .016, S)
    eta = W.a.to_numpy(); t4 = time.time(); print('波紋 %.0fs 振れ %.4f 標準偏差 %.4f' % (t4 - t3, np.abs(eta).max(), eta[dep > .02].std()), flush=True)
    # --- 花びら（流れに運ばれて筋になる）---
    pt = np.zeros((9000, 2), np.float32); c = 0
    while c < len(pt):
        x, y = r.uniform(-36, 36, 20000), r.uniform(-34, 24, 20000); ok = nd.map_coordinates(d, [(x - X0) / DX, (y - Y0) / DX], order=1) > .03; dens = np.exp(-np.minimum(np.abs(shore(x, y)), 9) / 3.) + .4 * np.exp(-((x + 22) ** 2 + (y - 8) ** 2) / 90); ok &= r.random(len(x)) < dens; q = np.c_[x[ok], y[ok]][:len(pt) - c]; pt[c:c + len(q)] = q; c += len(q)
    vs = nd.gaussian_filter(v, (2, 2, 0)); swirl = nd.gaussian_filter(r.normal(0, 1, h.shape), 14) * 14 * 14 * .06; sgx, sgy = np.gradient(swirl); vs = np.stack([vs[..., 0] + sgy * .5, vs[..., 1] - sgx * .5], -1).astype('f4')
    for _ in range(900): advect(pt, vs, d.astype('f4'), .10, NX, NY)
    np.save(cache('petals.npy'), pt)
    # 水面: 泉は波、流れは b+d
    nW = int(np.ceil((62 - (-84)) / hx)); fx0, fy0 = -84., -37.; FX, FY = np.meshgrid(fx0 + np.arange(int((36 + 84) / hx)) * hx, fy0 + np.arange(int((62 + 37) / hx)) * hx, indexing='ij'); gi = [(FX - X0) / DX, (FY - Y0) / DX]; dd = nd.map_coordinates(d, gi, order=1); bb = nd.map_coordinates(b, gi, order=1); pl = nd.map_coordinates(pool.astype('f4'), gi, order=1); lvl = np.where(pl > .5, 0., bb + dd); wtr = dd > .010; lv = nd.gaussian_filter(np.where(wtr, lvl, 0), 1.5) / np.maximum(nd.gaussian_filter(wtr.astype('f4'), 1.5), 1e-3); E = np.zeros_like(FX); i0, j0 = int(round((wx0 - fx0) / hx)), int(round((wy0 - fy0) / hx)); mi, mj = min(nx, FX.shape[0] - i0), min(ny, FX.shape[1] - j0); E[i0:i0 + mi, j0:j0 + mj] = eta[:mi, :mj]; vv = np.stack([nd.map_coordinates(v[..., k], gi, order=1) for k in (0, 1)], -1); sp = np.hypot(vv[..., 0], vv[..., 1])
    rip = .010 * np.clip(sp, 0, 1) * nd.gaussian_filter(r.normal(0, 1, E.shape), (1.2, 1.2)) * 4  # 速い瀬の細かな立ち波
    keep = nd.binary_dilation(wtr, iterations=2); np.savez(cache('_sp.npz'), x0=fx0, y0=fy0, dx=hx, eta=(np.where(keep, np.where(pl > .3, 0, lv), 0) + E + rip).astype('f4'), mask=keep, speed=sp.astype('f4'))
    green = smooth(.35, .75, th) * smooth(9, 2, sd) * smooth(-.3, .8, sd) * smooth(.2, .7, nd.gaussian_filter(r.normal(0, 1, h.shape), 9) * 32 * .5 + .35)
    os.replace(cache('_sp.npz'), cache('spring.npz')); np.savez(cache('_n1.npz'), x0=X0, y0=Y0, dx=DX, h=b.astype('f4'), fade=10., wet=np.clip(th, 0, 1).astype('f4'), salt=np.clip(salt * 1.0, 0, 1.2).astype('f4'), green=(green * .55).astype('f4'), water=(d > .01).astype('f4')); os.replace(cache('_n1.npz'), cache('patch_N1.npz'))
    from PIL import Image
    im = np.stack([th, np.clip(salt, 0, 1), np.clip(d, 0, 1)], -1)[:, ::-1].transpose(1, 0, 2); Image.fromarray((np.clip(im, 0, 1) * 255).astype('u1')).save(cache('spring_a.png')); shade(b, DX, az=80, el=18, size=1000, out=cache('spring_b.png')); eg = eta[::-1] if 0 else eta; Image.fromarray(np.uint8(np.clip(128 + 900 * np.gradient(eta, hx, axis=0) , 0, 255))[:, ::-1].T).save(cache('spring_c.png')); print('計 %.0fs' % (time.time() - t0))

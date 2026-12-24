"""布（XPBD、色分けガウス-ザイデル）。Taichi カーネル。日よけ・旗・垂れ幕・天幕・幕・敷物の書棚と、姫の衣装の両方で使う。
 python -m sim.cloth → cache/cloth_lib.npz"""
import sys, time, math, numpy as np, taichi as ti
from core.paths import cache

@ti.data_oriented
class Cloth:
    def __init__(s, X, wrap=False, rest=None, mass=.18, stretch=1e-7, shear=4e-6, bend=6e-5, inv=None, sdf=None, ground=None, fric=.35):
        """X[n,m,3] 初期形。wrap: i 方向に閉じる（n は偶数）。rest: 縫い目の長さを決める形（None なら X）"""
        s.n, s.m = X.shape[:2]; s.wrap = wrap; assert not wrap or s.n % 4 == 0; n, m = s.n, s.m; V = lambda: ti.Vector.field(3, ti.f32, (n, m)); s.x, s.p, s.v = V(), V(), V(); s.w = ti.field(ti.f32, (n, m)); s.x.from_numpy(X.astype('f4')); s.goal = V(); s.goal.from_numpy(X.astype('f4')); s.nr = V()
        R = X if rest is None else rest; d = lambda a, b: np.linalg.norm(np.roll(np.roll(R, -a, 0), -b, 1) - R, axis=-1).astype('f4'); s.kinds = [(1, 0, stretch), (0, 1, stretch), (1, 1, shear), (1, -1, shear), (2, 0, bend), (0, 2, bend)]; s.L = ti.field(ti.f32, (6, n, m))
        s.L.from_numpy(np.stack([d(a, b) for a, b, _ in s.kinds])); s.w.from_numpy((np.ones((n, m)) if inv is None else inv).astype('f4') / mass); s.wind = ti.Vector.field(3, ti.f32, ()); s.t = ti.field(ti.f32, ()); s.hasg = ground is not None; s.ground = float(ground or 0); s.fric = fric; s.sd = sdf is not None; s.area = float(np.median(d(1, 0)) * np.median(d(0, 1)))
        if s.sd: a, lo, h = sdf; s.sf = ti.field(ti.f32, a.shape); s.sf.from_numpy(a.astype('f4')); s.lo = ti.Vector([float(q) for q in lo]); s.h = float(h); s.sr = a.shape
    @ti.func
    def S(s, q):
        u = (q - s.lo) / s.h; r = .2
        if u.x > 1 and u.y > 1 and u.z > 1 and u.x < s.sr[0] - 2 and u.y < s.sr[1] - 2 and u.z < s.sr[2] - 2:
            b = ti.floor(u).cast(ti.i32); f = u - b; r = 0.0
            for i, j, k in ti.static(ti.ndrange(2, 2, 2)): r += s.sf[b.x + i, b.y + j, b.z + k] * (f.x if i else 1 - f.x) * (f.y if j else 1 - f.y) * (f.z if k else 1 - f.z)
        return r
    @ti.kernel
    def predict(s, dt: ti.f32, g: ti.f32, drag: ti.f32, gust: ti.f32):
        n, m = s.n, s.m
        for i, j in s.x:
            a = s.x[(i + 1) % n if s.wrap else ti.min(i + 1, n - 1), j] - s.x[(i - 1) % n if s.wrap else ti.max(i - 1, 0), j]; b = s.x[i, ti.min(j + 1, m - 1)] - s.x[i, ti.max(j - 1, 0)]; s.nr[i, j] = a.cross(b).normalized(1e-9)
        for i, j in s.x:
            if s.w[i, j] > 0:
                q = s.x[i, j]; t = s.t[None]; u = s.wind[None] * (1 + gust * (ti.sin(q.x * 3.1 + t * 5.3) * ti.cos(q.y * 2.3 - t * 3.7) + .5 * ti.sin(q.z * 5.7 + q.x * 2.9 - t * 7.9))) + gust * s.wind[None].norm() * .35 * ti.Vector([ti.sin(q.y * 4.1 + t * 4.1), ti.sin(q.z * 3.3 - t * 5.1), ti.sin(q.x * 3.7 + t * 6.1)])
                r = u - s.v[i, j]; f = s.nr[i, j] * r.dot(s.nr[i, j]) * r.norm() * drag * s.area + r * .02 * drag * s.area; s.v[i, j] += dt * (ti.Vector([0, 0, -g]) + f * s.w[i, j] / s.area * .06); s.v[i, j] *= ti.exp(-dt * .8)
            s.p[i, j] = s.x[i, j]; s.x[i, j] += dt * s.v[i, j] * (1.0 if s.w[i, j] > 0 else 0.0)
    @ti.func
    def pair(s, k, a, b, comp, dt):
        d = s.x[a] - s.x[b]; L = d.norm(1e-9); wa, wb = s.w[a], s.w[b]; c = L - s.L[k, a[0], a[1]]
        if wa + wb > 0 and (k < 4 or c < 0): l = -c / (wa + wb + comp / (dt * dt)); s.x[a] += d / L * l * wa; s.x[b] -= d / L * l * wb
    @ti.kernel
    def solve(s, k: ti.i32, da: ti.i32, db: ti.i32, col: ti.i32, comp: ti.f32, dt: ti.f32):
        n, m = s.n, s.m
        for i, j in s.x:
            c = 0
            if da == 2: c = (i // 2) % 2
            elif db == 2: c = (j // 2) % 2
            elif da == 1: c = i % 2
            else: c = j % 2
            if c == col:
                a, b = i + da, j + db; ok = 0 <= b < m and (s.wrap or a < n)
                if ok: s.pair(k, ti.Vector([i, j]), ti.Vector([a % n, b]), comp, dt)
    @ti.kernel
    def collide(s, th: ti.f32):
        for i, j in s.x:
            if s.w[i, j] > 0:
                q = s.x[i, j]
                if ti.static(s.sd):
                    d = s.S(q)
                    if d < th:
                        e = s.h * .7; g = ti.Vector([s.S(q + ti.Vector([e, 0, 0])) - s.S(q - ti.Vector([e, 0, 0])), s.S(q + ti.Vector([0, e, 0])) - s.S(q - ti.Vector([0, e, 0])), s.S(q + ti.Vector([0, 0, e])) - s.S(q - ti.Vector([0, 0, e]))]).normalized(1e-9); q += g * (th - d); mv = q - s.p[i, j]; q -= (mv - g * mv.dot(g)) * s.fric; s.x[i, j] = q
                if ti.static(s.hasg):
                    if q.z < s.ground: q.z = s.ground; q.x += (s.p[i, j].x - q.x) * .5; q.y += (s.p[i, j].y - q.y) * .5; s.x[i, j] = q
    @ti.kernel
    def finish(s, dt: ti.f32):
        for i, j in s.x: s.v[i, j] = (s.x[i, j] - s.p[i, j]) / dt
    def run(s, T, dt=1 / 600., g=9.81, wind=(0, 0, 0), drag=1.2, gust=.5, it=1, th=.006):
        s.wind[None] = [float(q) for q in wind]
        for k in range(int(T / dt)):
            s.t[None] += dt; s.predict(dt, g, drag, gust)
            for _ in range(it):
                for q, (a, b, c) in enumerate(s.kinds):
                    for col in (0, 1): s.solve(q, a, b, col, c, dt)
            s.collide(th); s.finish(dt)
        return s.x.to_numpy()

def plane(n, m, f): u, v = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, m), indexing='ij'); return np.stack(f(u, v), -1).astype(np.float32)
if __name__ == '__main__':
    ti.init(arch=ti.cpu, cpu_max_num_threads=2, random_seed=1); O = {}; t0 = time.time(); n = 40
    for k in range(3):
        r = np.random.default_rng(k); W, D = 3., 2.3; X = plane(n, n, lambda u, v: ((u - .5) * W, -v * D, -.30 * v + 0 * u)); R = X * [1.06 + .02 * k, 1.05, 1]; w = np.ones((n, n)); w[:, 0] = 0; w[0, -1] = w[-1, -1] = 0; 
        if k == 2: w[n // 2, -1] = 0
        P = Cloth(X, rest=R, inv=w).run(2.2, wind=(1.5, 1.2, 1.6 - k), gust=.7); O[f'awning{k}'] = P / [W, D, 1.]
        W, H = 1.8, 1.1; X = plane(n, n, lambda u, v: (u * W, .03 * np.sin(9 * u + k), v * H - .10 * u)); w = np.ones((n, n)); w[0, :] = 0; P = Cloth(X, inv=w).run(2.4 + .23 * k, wind=(8., 1.2, .3), gust=.55, drag=2.0); O[f'flag{k}'] = P / [W, W, H]
        W, H = .9, 2.6; X = plane(n, n, lambda u, v: ((u - .5) * W, .01 * np.sin(5 * v + k), -v * H)); w = np.ones((n, n)); w[:, 0] = 0; P = Cloth(X, inv=w).run(2.0 + .3 * k, wind=(1.5, 3.2, .2), gust=.8); O[f'banner{k}'] = P / [W, W, H]
        W, D = 6., 5.; z0 = .55; X = plane(48, 48, lambda u, v: ((u - .5) * W, (v - .5) * D, z0 + 1.9 * np.minimum(1, 2.3 * np.minimum(np.minimum(u, 1 - u) * 1.1, np.minimum(v, 1 - v))))); w = np.ones((48, 48)); w[[16, 31], 24] = 0
        for a in (0, 15, 32, 47): w[a, 0] = w[a, -1] = 0
        for a in (15, 32): w[0, a] = w[-1, a] = 0
        P = Cloth(X, rest=X * [1.02, 1.02, .94], inv=w, ground=.02).run(2.0, wind=(2.5 - 2 * k, 1.5, .4), gust=.6); O[f'tent{k}'] = P / [W, D, 1.]
        W, H = 1.6, 2.3; f = .52 + .1 * k; X = plane(64, n, lambda u, v: ((u - .5) * W * f, .05 * np.sin(u * 2 * np.pi * (6 + k)) * (1 - .2 * v), -v * H)); R = plane(64, n, lambda u, v: ((u - .5) * W, 0 * u, -v * H)); w = np.ones((64, n)); w[:, 0] = 0; P = Cloth(X, rest=R, inv=w).run(1.8, wind=(.6, 1.2, 0), gust=.8); O[f'curtain{k}'] = P / [W * f, W * f, H]
        W, H = 1.3, 1.9; X = plane(n, 48, lambda u, v: ((u - .5) * W, np.where(v < .45, -.03, .03) + 0 * u, -np.abs(v - .45) * H)); w = np.ones((n, 48)); w[:, 21:23] = 0; P = Cloth(X, inv=w, bend=2e-5).run(1.8, wind=(.4, 1.6, 0), gust=.8); O[f'rug{k}'] = P / [W, W, H]
        print(k, f'{time.time()-t0:.0f}s', {a: bool(np.isnan(b).any()) for a, b in O.items() if a.endswith(str(k))}, flush=True)
    np.savez_compressed(cache('cloth_lib.npz'), **{k: v.astype('f4') for k, v in O.items()})

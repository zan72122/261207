"""風に運ばれる砂粒（粒子系、Taichi）。稜線の上で強まる風が砂を巻き上げ、跳ねながら風下へ飛び、剥離の陰で落ちて積もる。
 出力 cache/blown.npz: pts(x,y,z,大きさ)=ある瞬間の砂塵の筋, dep=風下に積もった量（N2 格子）, src=巻き上がった量
 python -m sim.blown [n=900000]"""
import sys, time, math, numpy as np, taichi as ti
from scipy import ndimage as nd
from core.paths import cache
from sim.dunes import Dunes
WDIR = math.radians(196.); U = 11.5
def main(n=900000, steps=620, dt=.03):
    d = np.load(cache('patch_N2.npz')); h = d['h'].astype('f4'); dx = float(d['dx']); x0, y0 = float(d['x0']), float(d['y0']); N = h.shape[0]; wx, wy = math.cos(WDIR), math.sin(WDIR); D = Dunes(N, dx); D.h.from_numpy(h); D.S.copy_from(D.h)
    for _ in range(60): D.shadow(wx, wy)
    D.shear(wx, wy, cap=3.2); tau = D.tau.to_numpy(); S = D.S.to_numpy(); lee = np.clip((S - h) / 1.2, 0, 1); from core import terrain as TR; X, Y = np.meshgrid(x0 + np.arange(N) * dx, y0 + np.arange(N) * dx, indexing='ij'); wetm = TR.shore(X, Y) > 9
    e = np.clip(tau - 1.55, 0, 2) ** 2 * (lee < .05) * wetm; near = np.hypot(X, Y) < 640; e = e * near; p = (e / e.sum()).ravel(); r = np.random.default_rng(3); c = r.choice(N * N, 400000, p=p); SX = np.stack([c // N, c % N], -1).astype('f4')
    H = ti.field(ti.f32, (N, N)); TA = ti.field(ti.f32, (N, N)); LE = ti.field(ti.f32, (N, N)); DEP = ti.field(ti.f32, (N, N)); H.from_numpy(h); TA.from_numpy(tau.astype('f4')); LE.from_numpy(lee.astype('f4')); SF = ti.Vector.field(2, ti.f32, len(SX)); SF.from_numpy(SX); x = ti.Vector.field(3, ti.f32, n); v = ti.Vector.field(3, ti.f32, n); g = ti.field(ti.f32, n); life = ti.field(ti.f32, n)
    @ti.func
    def smp(f, a, b): i = ti.math.clamp(ti.floor(a, ti.i32), 0, N - 2); j = ti.math.clamp(ti.floor(b, ti.i32), 0, N - 2); u = a - i; w = b - j; return (f[i, j] * (1 - u) + f[i + 1, j] * u) * (1 - w) + (f[i, j + 1] * (1 - u) + f[i + 1, j + 1] * u) * w
    @ti.func
    def emit(q):
        s = SF[ti.cast(ti.random() * len(SX), ti.i32) % len(SX)]; a = s.x + ti.random() - .5; b = s.y + ti.random() - .5; x[q] = ti.Vector([a * dx, b * dx, smp(H, a, b) + .02]); lift = ti.sqrt(ti.max(smp(TA, a, b), 0.)); sp = 1.4 + 2.2 * ti.random(); v[q] = ti.Vector([wx * sp * lift, wy * sp * lift, (.5 + 1.9 * ti.random() ** 2) * lift]); g[q] = .25 + ti.random() ** 2; life[q] = 0.
    @ti.kernel
    def init():
        for q in x: emit(q); life[q] = -ti.random() * 12.
    @ti.kernel
    def step(dt: ti.f32, t: ti.f32):
        for q in x:
            life[q] += dt
            if life[q] < 0: continue
            a = x[q].x / dx; b = x[q].y / dx
            if a < 2 or b < 2 or a > N - 3 or b > N - 3: emit(q); continue
            hh = smp(H, a, b); z = x[q].z - hh; le = smp(LE, a, b); ta = ti.sqrt(ti.max(smp(TA, a, b), .1)); prof = ti.math.clamp(ti.log(1 + z / .02) / ti.log(1 + 6. / .02), 0., 1.3); in_lee = le * ti.math.clamp(1 - z / 2.2, 0., 1.); sp = U * prof * ta * (1 - 1.15 * in_lee); gust = 1 + .35 * ti.sin(x[q].x * .045 + t * .7) * ti.cos(x[q].y * .06 - t * .5)
            w = ti.Vector([wx * sp * gust, wy * sp * gust, .55 * ti.sin(x[q].x * .11 + t * 1.3) * ti.cos(x[q].y * .13) * (1 - in_lee) - .4 * in_lee]); tp = .30 + 1.6 * g[q]; tur = ti.Vector([ti.randn(), ti.randn(), ti.randn() * .7]) * .9 * prof; v[q] += dt * ((w + tur * 2.2 - v[q]) / tp + ti.Vector([0., 0., -9.81 * (.10 + .28 * g[q])])); x[q] += dt * v[q]; a = x[q].x / dx; b = x[q].y / dx; hh = smp(H, a, b)
            if x[q].z < hh:
                lee2 = smp(LE, a, b)
                if ti.random() < .10 + .55 * lee2: i = ti.math.clamp(ti.cast(a + .5, ti.i32), 0, N - 1); j = ti.math.clamp(ti.cast(b + .5, ti.i32), 0, N - 1); DEP[i, j] += g[q] ** 1.5; emit(q)
                else: x[q].z = hh + .005; v[q] = ti.Vector([v[q].x * .75, v[q].y * .75, ti.abs(v[q].z) * .55 + .7 * ti.random()])
    init(); t0 = time.time()
    for k in range(steps): step(dt, k * dt)
    P = x.to_numpy(); G = g.to_numpy(); L = life.to_numpy(); ok = L > .05; P = P[ok]; G = G[ok]; hh = nd.map_coordinates(h, [P[:, 0] / dx, P[:, 1] / dx], order=1); z = P[:, 2] - hh; ok = z > .03; P, G, z = P[ok], G[ok], z[ok]; P[:, 0] += x0; P[:, 1] += y0; dep = DEP.to_numpy(); a = np.degrees(np.arctan2(1, 0))
    # 風向きに引き伸ばして「堆積の筋」にする（粒の着地点は元から筋状。離散の粒むらだけ均す）
    Y2 = nd.rotate(dep, 0, reshape=False) if 0 else dep; dep = nd.gaussian_filter(dep, .8); dep = dep / np.percentile(dep[dep > 0], 98); np.savez(cache('blown.npz'), pts=np.c_[P, G].astype('f4'), z=z.astype('f4'), dep=np.clip(dep, 0, 1.5).astype('f4')); print(f'砂塵 {n} 粒 {steps}歩 {time.time()-t0:.0f}s 空中 {len(P)} 高さ中央 {np.median(z):.2f} 最大 {z.max():.1f} m'); from core.shade import shade
    from PIL import Image
    I = np.histogram2d(P[:, 0], P[:, 1], bins=800, range=[[-400, 400], [-400, 400]])[0]; Image.fromarray(np.uint8(np.clip(np.stack([I / 12, dep[int((-400 - x0) / dx):int((400 - x0) / dx), int((-400 - y0) / dx) if y0 < -400 else 0:][:842, :842].clip(0, 1).repeat(1, 0)[:800, :800] if 0 else I * 0, (nd.zoom(dep, 800 * 1. / (800 / dx), order=1)[int((-400 - x0)):, int((-400 - y0)):][:800, :800])], -1), 0, 1) * 255)[:, ::-1].transpose(1, 0, 2)).save(cache('blown.png'))
if __name__ == '__main__':
    o = {k: int(float(v)) for k, v in (a.split('=') for a in sys.argv[1:])}; ti.init(arch=ti.cpu, cpu_max_num_threads=3, random_seed=9); main(**o)

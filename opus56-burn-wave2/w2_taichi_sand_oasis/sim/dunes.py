"""砂丘列の生成。砂丘を1つずつ盛らず、風で「育てる」。
 連続体の砂丘モデル: 起伏が作る剪断応力の増減（Jackson-Hunt 型、FFT）→ 飽和流量 qs →
 飽和距離 ls だけ遅れて流量 q が追う → dh/dt = -div q。風下の剥離域（15度の陰）では qs=0 なので砂が落ちて積もり、
 安息角 33 度を超えた分は雪崩で崩れる。流量・陰・雪崩は Taichi カーネル。周期境界、bed は固い地面。
 使い方: python -m sim.dunes <名前> [鍵=値 ...]"""
import sys, time, numpy as np, taichi as ti
from scipy import fft as sf
from core.paths import cache
CONF = {
    'L3': dict(n=1536, dx=5.2, sand=15.0, stages=((700, 11., 1.1), (700, 26., .9)), winds=((195, .56), (160, .26), (232, .18)), seed=7),
    'L4': dict(n=1024, dx=44., sand=80., stages=((600, 100., 7.), (400, 200., 6.)), winds=((200, .56), (160, .26), (240, .18)), seed=21),
}
TAN_REP = float(np.tan(np.radians(33.0))); TAN_SH = float(np.tan(np.radians(14.0)))

@ti.data_oriented
class Dunes:
    def __init__(s, n, dx, bed=None, m=None):
        s.n, s.m, s.dx = n, m or n, dx; sh = (s.n, s.m); F = lambda: ti.field(ti.f32, sh)
        s.h, s.bed, s.S, s.t, s.d, s.q, s.tau = F(), F(), F(), F(), F(), F(), F()
        s.slide = F()  # 雪崩で動いた量の積算（崩れ跡の材質に使う）
        s.dep = F()    # 風下に積もった量の積算（堆積の筋）
        s.bed.from_numpy((bed if bed is not None else np.zeros(sh)).astype(np.float32))
    @ti.func
    def bil(s, f, x, y):
        i = ti.floor(x); j = ti.floor(y); a = x - i; b = y - j
        i0 = ti.cast(i, ti.i32) % s.n; j0 = ti.cast(j, ti.i32) % s.m; i1 = (i0 + 1) % s.n; j1 = (j0 + 1) % s.m
        return (f[i0, j0] * (1 - a) + f[i1, j0] * a) * (1 - b) + (f[i0, j1] * (1 - a) + f[i1, j1] * a) * b
    @ti.kernel
    def shadow(s, wx: ti.f32, wy: ti.f32):  # 風上の稜線が落とす剥離域の上面を1格子ずつ風下へ運ぶ
        for i, j in s.t: s.t[i, j] = ti.max(s.h[i, j], s.bil(s.S, i - wx, j - wy) - TAN_SH * s.dx)
        for i, j in s.S: s.S[i, j] = s.t[i, j]
    @ti.kernel
    def flux(s, wx: ti.f32, wy: ti.f32, ls: ti.f32):  # 流量は飽和値を ls だけ遅れて追う
        for i, j in s.t:
            up = s.bil(s.q, i - wx, j - wy); sh = s.S[i, j] - s.h[i, j]
            qs = ti.pow(ti.max(s.tau[i, j], 0.0), 1.5) * (1 - ti.math.smoothstep(.02 * s.dx, .12 * s.dx, sh))
            a = 1 - ti.exp(-s.dx / ls); g = (qs - up) * a
            if sh > .06 * s.dx: g = (qs - up) * .45
            if g > 0: g *= ti.math.clamp((s.h[i, j] - s.bed[i, j]) / (.12 * s.dx), 0.0, 1.0)
            s.t[i, j] = ti.max(up + g, 0.0)
        for i, j in s.q: s.q[i, j] = s.t[i, j]
    @ti.kernel
    def update(s, wx: ti.f32, wy: ti.f32, step: ti.f32):
        ax = ti.abs(wx); ay = ti.abs(wy); sx = 1 if wx > 0 else -1; sy = 1 if wy > 0 else -1
        for i, j in s.h:
            d = -step * (ax * (s.q[i, j] - s.q[(i - sx) % s.n, j]) + ay * (s.q[i, j] - s.q[i, (j - sy) % s.m]))
            s.d[i, j] = d
        for i, j in s.h:
            s.h[i, j] = ti.max(s.h[i, j] + s.d[i, j], s.bed[i, j]); s.dep[i, j] = s.dep[i, j] * .995 + ti.max(s.d[i, j], 0.0)
    @ti.kernel
    def avalanche(s, k: ti.f32, tanr: ti.f32):
        for i, j in s.d:
            h = s.h[i, j]; q = 0.0
            for a in range(-1, 2):
                for b in range(-1, 2):
                    if a != 0 or b != 0:
                        p = (i + a) % s.n; r = (j + b) % s.m; L = s.dx * ti.sqrt(ti.cast(a * a + b * b, ti.f32)); g = s.h[p, r]
                        e = ti.abs(g - h) - tanr * L
                        if e > 0:
                            if g > h: q += ti.min(e, ti.max(g - s.bed[p, r], 0.0))
                            else: q -= ti.min(e, ti.max(h - s.bed[i, j], 0.0))
            s.d[i, j] = q * k
        for i, j in s.h:
            s.h[i, j] = ti.max(s.h[i, j] + s.d[i, j], s.bed[i, j]); s.slide[i, j] = s.slide[i, j] * .999 + ti.abs(s.d[i, j])
    def shear(s, wx, wy, A=3.6, B=1.9, cap=3.2):
        S = s.S.to_numpy(); kx = 2 * np.pi * sf.fftfreq(s.n, s.dx)[:, None]; ky = 2 * np.pi * sf.rfftfreq(s.m, s.dx)[None]
        k = np.hypot(kx, ky); k[0, 0] = 1; kw = kx * wx + ky * wy; cut = np.exp(-(k * s.dx * 1.1) ** 2)
        z = sf.rfft2(S, workers=4) * (A * kw * kw / k + 1j * B * kw) * cut
        s.tau.from_numpy(np.clip(1 + sf.irfft2(z, s=S.shape, workers=4), 0, cap).astype(np.float32))
    def run(s, it, ls, step, winds, seed, aval=4, episode=80, log=True, shear_every=4, cap=3.2):
        rng = np.random.default_rng(seed); w = np.array([x[1] for x in winds]); w = w / w.sum(); t0 = time.time(); wx = wy = 0.
        s.S.copy_from(s.h); s.q.fill(1.0)
        for k in range(it):
            if k % episode == 0:
                a = np.radians(winds[rng.choice(len(w), p=w)][0] + rng.normal(0, 5)); wx, wy = float(np.cos(a)), float(np.sin(a))
                for _ in range(16): s.shadow(wx, wy)
                s.shear(wx, wy, cap=cap)
                for _ in range(24): s.flux(wx, wy, ls)
            s.shadow(wx, wy)
            if k % shear_every == 0: s.shear(wx, wy, cap=cap)
            s.flux(wx, wy, ls); s.update(wx, wy, step)
            for _ in range(aval): s.avalanche(.11, TAN_REP)
            if log and k % 300 == 299: print(f'  {k+1}/{it} {time.time()-t0:.0f}s 起伏の標準偏差 {s.h.to_numpy().std():.2f} m', flush=True)
        for _ in range(40): s.avalanche(.11, TAN_REP)
        s.wind = (wx, wy); return time.time() - t0

def fractal(n, seed, beta=2.2, lo=2, hi=400, m=None):
    m = m or n; r = np.random.default_rng(seed); fx = np.fft.fftfreq(n) * n; fy = np.fft.fftfreq(m) * n; k = np.hypot(*np.meshgrid(fx, fy, indexing='ij')); k[0, 0] = 1
    a = np.where((k >= lo) & (k <= hi), k ** (-beta / 2), 0) * np.exp(2j * np.pi * r.random((n, m))); z = np.fft.ifft2(a).real; return z / z.std()

if __name__ == '__main__':
    name = sys.argv[1]; c = dict(CONF[name]); out = name
    for a in sys.argv[2:]:
        k, v = a.split('=')
        if k == 'out': out = v
        elif k == 'stages': c[k] = eval(v)
        else: c[k] = type(c.get(k, 1))(float(v))
    ti.init(arch=ti.cpu, cpu_max_num_threads=int(c.get('threads', 4)), random_seed=c['seed'], default_fp=ti.f32)
    n, dx = c['n'], c['dx']; D = Dunes(n, dx)
    h0 = c['sand'] * (1 + .30 * fractal(n, c['seed'], 1.2, 2, n // 8)); D.h.from_numpy(np.maximum(h0, .2).astype(np.float32))
    t = 0
    for k, (it, ls, step) in enumerate(c['stages']): t += D.run(it, ls, step, c['winds'], c['seed'] + k, cap=c.get('cap', 3.2))
    h = D.h.to_numpy(); np.savez_compressed(cache(f'dunes_{out}.npz'), h=h, dx=dx, slide=D.slide.to_numpy(), dep=D.dep.to_numpy())
    print(f'{out}: n={n} dx={dx} {sum(x[0] for x in c["stages"])}回 {t:.0f}s  高さ {h.min():.1f}..{h.max():.1f} m')
    from core.shade import shade
    shade(h, dx, out=cache(f'dunes_{out}.png'))

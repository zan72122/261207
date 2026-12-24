"""粒状体: MLS-MPM ＋ Drucker-Prager の砂（Klar 2016 の戻し写像、体積補正つき）。湿った砂は粘着項を足す。Taichi カーネル。
 場面:
  slip  … 砂丘の滑落面。安息角より 4〜6 度きつい斜面の上部に砂が積もり過ぎて、舌の形に崩れ落ちる（崩れ跡）
  shore … 泉の岸。水を含んだ砂が自重で沈み、段と亀裂を残してずり落ちる
  foot  … 足跡。足形の剛体を 3cm 押し込み、抜く。乾いた砂は縁が崩れ、湿った砂は縁が残る
 出力: 高さ場（柱ごとの表面）と初期との差、粒子。 python -m sim.mpm_sand slip seed=1 out=slip1"""
import sys, time, numpy as np, taichi as ti
from core.paths import cache

@ti.data_oriented
class MPM:
    def __init__(s, res, dx, npart, E=4e5, nu=.25, rho=1600., phi=34., coh=0., g=9.81, dt=None, damp=0.):
        s.res, s.dx, s.inv = res, dx, 1 / dx; s.n = npart; s.vol = (dx * .5) ** 3; s.rho = rho; s.m = s.vol * rho
        s.mu, s.la = E / (2 * (1 + nu)), E * nu / ((1 + nu) * (1 - 2 * nu)); sp = np.sin(np.radians(phi)); s.al = np.sqrt(2 / 3) * 2 * sp / (3 - sp)
        s.coh = coh; gv = g if isinstance(g, tuple) else (0., 0., -g); s.dt = dt or .22 * dx / np.sqrt((s.la + 2 * s.mu) / rho + 25.); s.damp = damp
        V = lambda k=(): None
        s.x = ti.Vector.field(3, ti.f32, npart); s.v = ti.Vector.field(3, ti.f32, npart); s.C = ti.Matrix.field(3, 3, ti.f32, npart); s.F = ti.Matrix.field(3, 3, ti.f32, npart); s.vc = ti.field(ti.f32, npart)
        s.gv = ti.Vector.field(3, ti.f32, res); s.gm = ti.field(ti.f32, res)
        s.sdf = ti.field(ti.f32, res)          # 地面（剛体）までの距離。負で中
        s.sdn = ti.Vector.field(3, ti.f32, res); s.fric = .62
        s.tool = ti.Vector.field(3, ti.f32, ()); s.tdepth = ti.field(ti.f32, res[:2]); s.usetool = ti.field(ti.i32, ()); s.gvec = ti.Vector.field(3, ti.f32, ()); s.gvec[None] = [float(q) for q in gv]; s.toolv = ti.field(ti.f32, ())
    def load(s, x): s.x.from_numpy(x.astype(np.float32)); s.reset()
    @ti.kernel
    def reset(s):
        for p in s.x: s.v[p] = ti.Vector.zero(ti.f32, 3); s.C[p] = ti.Matrix.zero(ti.f32, 3, 3); s.F[p] = ti.Matrix.identity(ti.f32, 3); s.vc[p] = 0.0
    @ti.func
    def project(s, e0, vc):
        e = e0 + vc / 3.0; tr = e.sum(); d = e - tr / 3.0; dn = d.norm(1e-12); c = s.coh
        r = e; dq = 0.0; tr2 = tr - 3 * c
        if tr2 >= 0.0 and dn < 1e9:
            if tr2 >= 0: r = ti.Vector([c, c, c]); dq = e.sum() - r.sum()
        if tr2 < 0.0:
            gam = dn + (3 * s.la + 2 * s.mu) / (2 * s.mu) * tr2 * s.al
            if gam > 0: r = e - gam / dn * d; dq = 0.0
        return r, dq
    @ti.kernel
    def step(s, dt: ti.f32):
        for I in ti.grouped(s.gm): s.gm[I] = 0.0; s.gv[I] = ti.Vector.zero(ti.f32, 3)
        ti.loop_config(block_dim=256)
        for p in s.x:
            b = (s.x[p] * s.inv - .5).cast(ti.i32); fx = s.x[p] * s.inv - b.cast(ti.f32); w = [.5 * (1.5 - fx) ** 2, .75 - (fx - 1) ** 2, .5 * (fx - .5) ** 2]
            F = (ti.Matrix.identity(ti.f32, 3) + dt * s.C[p]) @ s.F[p]; U, S, V = ti.svd(F, ti.f32)
            e = ti.Vector([ti.log(ti.max(S[k, k], .05)) for k in range(3)]); en, dq = s.project(e, s.vc[p]); s.vc[p] = dq
            S2 = ti.Matrix([[ti.exp(en[0]), 0, 0], [0, ti.exp(en[1]), 0], [0, 0, ti.exp(en[2])]]); s.F[p] = U @ S2 @ V.transpose()
            tr = en.sum(); P = ti.Matrix([[2 * s.mu * en[0] + s.la * tr, 0, 0], [0, 2 * s.mu * en[1] + s.la * tr, 0], [0, 0, 2 * s.mu * en[2] + s.la * tr]])
            aff = (-dt * s.vol * 4 * s.inv * s.inv) * (U @ P @ U.transpose()) + s.m * s.C[p]
            for i, j, k in ti.static(ti.ndrange(3, 3, 3)):
                o = ti.Vector([i, j, k]); dp = (o.cast(ti.f32) - fx) * s.dx; ww = w[i][0] * w[j][1] * w[k][2]
                s.gv[b + o] += ww * (s.m * s.v[p] + aff @ dp); s.gm[b + o] += ww * s.m
        for I in ti.grouped(s.gm):
            if s.gm[I] > 0:
                v = s.gv[I] / s.gm[I]; v += dt * s.gvec[None]; v *= 1 - s.damp * dt
                if s.sdf[I] < 0:
                    n = s.sdn[I]; vn = v.dot(n)
                    if s.fric > 5: v = ti.Vector.zero(ti.f32, 3)  # 固着
                    elif vn < 0:
                        vt = v - vn * n; L = vt.norm(1e-9); v = vt * ti.max(0.0, 1 + s.fric * vn / L)
                if s.usetool[None] == 1:
                    z = I[2] * s.dx; td = s.tdepth[I[0], I[1]]
                    if td > -1e3 and z > s.tool[None][2] + td: v = ti.Vector([v[0] * .3, v[1] * .3, ti.min(v[2], s.toolv[None])])
                for a in ti.static(range(3)):
                    if I[a] < 3 and v[a] < 0: v[a] = 0
                    if I[a] > s.res[a] - 4 and v[a] > 0: v[a] = 0
                s.gv[I] = v
        ti.loop_config(block_dim=256)
        for p in s.x:
            b = (s.x[p] * s.inv - .5).cast(ti.i32); fx = s.x[p] * s.inv - b.cast(ti.f32); w = [.5 * (1.5 - fx) ** 2, .75 - (fx - 1) ** 2, .5 * (fx - .5) ** 2]
            nv = ti.Vector.zero(ti.f32, 3); nC = ti.Matrix.zero(ti.f32, 3, 3)
            for i, j, k in ti.static(ti.ndrange(3, 3, 3)):
                o = ti.Vector([i, j, k]); dp = o.cast(ti.f32) - fx; g = s.gv[b + o]; ww = w[i][0] * w[j][1] * w[k][2]
                nv += ww * g; nC += 4 * s.inv * ww * g.outer_product(dp)
            s.v[p] = nv; s.C[p] = nC; s.x[p] += dt * nv
            for a in ti.static(range(3)): s.x[p][a] = ti.math.clamp(s.x[p][a], 2.5 * s.dx, (s.res[a] - 3.5) * s.dx)
    def ground(s, H, nrm):  # H(x,y): 地面の高さ配列（格子点）, nrm: 法線
        k = np.arange(s.res[2]) * s.dx; s.sdf.from_numpy(((k[None, None] - H[..., None]) * nrm[..., 2:3]).astype(np.float32)); s.sdn.from_numpy(np.broadcast_to(nrm[:, :, None], s.res + (3,)).astype(np.float32))
    def surface(s, sub=2):
        """柱ごとの粒の体積から厚さを出す（2次の重み）。最高点を取るより粒の凹凸が出ない"""
        x = s.x.to_numpy(); n0, n1 = s.res[0] * sub, s.res[1] * sub; q = x[:, :2] * s.inv * sub; b = np.floor(q - .5).astype(int); f = q - b; w = [.5 * (1.5 - f) ** 2, .75 - (f - 1) ** 2, .5 * (f - .5) ** 2]; H = np.zeros(n0 * n1)
        for i in range(3):
            for j in range(3): H += np.bincount(np.clip(b[:, 0] + i, 0, n0 - 1) * n1 + np.clip(b[:, 1] + j, 0, n1 - 1), w[i][:, 0] * w[j][:, 1], n0 * n1)
        return H.reshape(n0, n1) * s.vol / (s.dx / sub) ** 2

def fill(H0, H1, dx, seed):  # 地面 H0 から砂の面 H1 まで粒子を詰める（格子の1/2間隔＋ゆらぎ）
    r = np.random.default_rng(seed); n0, n1 = H0.shape; h = dx / 2; g = np.stack(np.meshgrid(np.arange(6, 2 * n0 - 7), np.arange(6, 2 * n1 - 7), indexing='ij'), -1).reshape(-1, 2)
    from scipy.ndimage import map_coordinates as mc
    a = mc(H0, (g / 2 + .25).T, order=1); b = mc(H1, (g / 2 + .25).T, order=1); out = []
    for k in range(int(np.ceil(H1.max() / h)) + 1):
        z = (k + .5) * h; m = (z > a) & (z < b); q = np.c_[(g[m] + .5) * h, np.full(m.sum(), z)]; out.append(q + r.uniform(-.24, .24, q.shape) * h)
    return np.concatenate(out)

def smoothn(z, s):
    from scipy.ndimage import gaussian_filter; return gaussian_filter(z, s)

def scene_slip(o):
    """斜面の座標系（x=斜面の下り方向、z=斜面の法線）で解き、重力の方を傾ける。下端で地面が水平に戻る"""
    from sim.dunes import fractal
    dx = o.get('dx', .20); L, W, th = 27., 18., o.get('th', 1.0); res = (int(L / dx), int(W / dx), int((3.2 + 4 * dx + th) / dx)); sd = int(o.get('seed', 1)); X, Y = np.meshgrid(np.arange(res[0]) * dx, np.arange(res[1]) * dx, indexing='ij')
    ang = np.radians(o.get('ang', 32.5)); toe = 20.5; u = X - toe; b0 = 4 * dx; Z = 3.2 + b0 + th; base = np.tan(ang) * .5 * (u + np.sqrt(u * u + 4.0)); base = np.minimum(base - base.min() + b0, Z - th - .6)
    r = np.random.default_rng(sd); n = fractal(res[0], sd + 50, 2.4, 2, 24, m=res[1]); top = np.zeros_like(X)
    for _ in range(int(o.get('lobes', 3))):  # 稜線のすぐ下に吹き溜まった過剰な砂
        cy = r.uniform(3.5, W - 3.5); cx = r.uniform(3.0, 5.0); w = r.uniform(1.3, 2.8); top += r.uniform(.6, 1.0) * np.exp(-((Y - cy) / w) ** 2 - ((X - cx) / 2.2) ** 2)
    H1 = base + th * (1 + .03 * n) + top * o.get('amt', 1.3) * (1 + .25 * n)
    gx, gy = np.gradient(base, dx); nr = np.stack([-gx, -gy, np.ones_like(gx)], -1); nr /= np.linalg.norm(nr, axis=-1, keepdims=True)
    return res, dx, base, nr, H1, dict(phi=o.get('phi', 33.), coh=0., E=2.4e5, g=(9.81 * np.sin(ang), 0., -9.81 * np.cos(ang))), o.get('T', 5.0)

def scene_shore(o):
    """湿った岸の沈み込み: x 方向に水へ下る。水ぎわほど粘着が弱い（飽和）"""
    from sim.dunes import fractal
    dx = o.get('dx', .06); L, W, Z = 6.4, 7.2, 1.9; res = (int(L / dx), int(W / dx), int(Z / dx)); sd = int(o.get('seed', 1)); X, Y = np.meshgrid(np.arange(res[0]) * dx, np.arange(res[1]) * dx, indexing='ij')
    base = np.clip(.98 - .26 * np.clip(X - 1.2, 0, 9), 4 * dx, 2); n = fractal(res[0], sd + 9, 2.2, 1, 20, m=res[1])
    edge = 2.3 + .55 * fractal(res[1], sd, 2.0, 1, 6, m=res[1])[0][None]; H1 = base + .30 + .50 / (1 + np.exp((X - edge) / .10)) + .012 * n; base = smoothn(base, 1.5)
    gx, gy = np.gradient(base, dx); nr = np.stack([-gx, -gy, np.ones_like(gx)], -1); nr /= np.linalg.norm(nr, axis=-1, keepdims=True)
    return res, dx, base, nr, H1, dict(phi=26., coh=o.get('coh', .0012), E=1.2e5), o.get('T', 1.6)

def scene_foot(o):
    """足跡: 靴底の形の剛体を押し込んで抜く。+x が進行方向。乾いた砂 coh=0、湿った砂 coh>0"""
    from sim.dunes import fractal
    dx = o.get('dx', .008); L, W = .44, .30; top = .115; Z = .165; res = (int(L / dx), int(W / dx), int(Z / dx)); sd = int(o.get('seed', 1)); X, Y = np.meshgrid(np.arange(res[0]) * dx, np.arange(res[1]) * dx, indexing='ij')
    base = np.full_like(X, 4 * dx); H1 = top + .0016 * fractal(res[0], sd, 1.6, 2, 20, m=res[1]) + .0022 * np.sin(2 * np.pi * (X + .02 * np.sin(Y * 20)) / .11)
    nr = np.zeros(X.shape + (3,)); nr[..., 2] = 1; u, v = X - L / 2, (Y - W / 2) * o.get('side', 1.)
    A = 1 - ((u - .042) / .062) ** 2 - ((v - .004) / .034) ** 2; B = 1 - ((u + .058) / .036) ** 2 - ((v + .003) / .025) ** 2; C = 1 - (np.abs(u + .01) / .055) ** 4 - ((v + .004 - .10 * u) / .021) ** 2; m = np.maximum(np.maximum(A, B), C)
    sole = np.where(m > 0, .0045 * np.clip((u + .02) / .06, 0, 1) + .012 * np.clip((u - .075) / .03, 0, 1) ** 2 + .004 * (1 - np.clip(m * 6, 0, 1)), -1e4)
    return res, dx, base, nr, H1, dict(phi=o.get('phi', 33.), coh=o.get('coh', 0.), E=o.get('E', 4e5)), .46, (sole, top, o.get('press', .030))

if __name__ == '__main__':
    name = sys.argv[1]; o = {}; out = name; 
    for a in sys.argv[2:]:
        k, v = a.split('='); 
        if k == 'out': out = v
        else: o[k] = float(v)
    ti.init(arch=ti.cpu, cpu_max_num_threads=int(o.get('threads', 3)), default_fp=ti.f32, random_seed=int(o.get('seed', 1)))
    res, dx, base, nr, H1, mat, T, *tool = {'slip': scene_slip, 'shore': scene_shore, 'foot': scene_foot}[name](o)
    x = fill(base, H1, dx, int(o.get('seed', 1))); M = MPM(res, dx, len(x), **mat); M.fric = 9.; M.ground(base, nr); M.load(x); H0 = M.surface(); t0 = time.time(); n = int(T / M.dt); print(f'{out}: 格子 {res} 粒子 {len(x)} dt {M.dt:.2e} {n} 歩', flush=True)
    lim = o.get('limit', 1e9)
    if tool: M.tdepth.from_numpy(tool[0][0].astype('f4'))
    for k in range(n):
        if tool:  # 0.16 秒で押し込み、0.04 秒とどまり、0.16 秒かけて抜く
            _, top, pr = tool[0]; t = k * M.dt; dn = min(1, t / .16); up = max(0., t - .20) / .16; z = top + .008 - (pr + .008) * dn + (pr + .02) * up; M.tool[None] = [0, 0, z]; M.toolv[None] = -(pr + .008) / .16 if t < .16 else (0. if t < .20 else (pr + .02) / .16); M.usetool[None] = 1 if t < .36 else 0  # 急に消すと弾んで戻るので、ゆっくり抜く
        M.step(M.dt)
        if k in (20, 200): ti.sync(); print(f'  1歩 {(time.time()-t0)/(k+1)*1000:.1f} ms', flush=True)
        if time.time() - t0 > lim: print('時間切れ', k * M.dt); break
    ti.sync(); H = M.surface(); np.savez_compressed(cache(f'mpm_{out}.npz'), H0=H0, H=H, dx=dx / 2, x=M.x.to_numpy()[::4].astype('f2'), base=base, name=name)
    v = M.v.to_numpy(); print(f'{out}: {time.time()-t0:.0f}s t={k*M.dt:.2f}s 残り速度 {np.linalg.norm(v,axis=1).mean():.3f} m/s NaN {np.isnan(v).sum()}')

"""布の力学：格子の布を XPBD で落とす。伸び・剪断・曲げ・体の手触り(SDF)・床・自己接触。襞は描かずに生まれさせる。"""
from kit import *
from field import samp, grad
from kit import _h
@nb.njit(parallel=True, cache=True)
def _dist(X, W, nu, nv, du, dv, L0, comp, closed, par, axis):
    # (i,j)-(i+du,j+dv) の距離拘束を、衝突しない組に分けて並列に解く
    for i in nb.prange(nu):
        if axis == 0:
            if (i // du) % 2 != par: continue
            if i + du >= nu and not closed: continue
        i2 = (i + du) % nu
        for j in range(nv - dv):
            if axis == 1 and (j // dv) % 2 != par: continue
            a = i * nv + j; b = i2 * nv + j + dv; w = W[a] + W[b]
            if w == 0: continue
            dx = X[b, 0] - X[a, 0]; dy = X[b, 1] - X[a, 1]; dz = X[b, 2] - X[a, 2]; l = np.sqrt(dx * dx + dy * dy + dz * dz) + 1e-12; c = l - L0[i, j]; k = c / (l * (w + comp)); X[a, 0] += W[a] * k * dx; X[a, 1] += W[a] * k * dy; X[a, 2] += W[a] * k * dz; X[b, 0] -= W[b] * k * dx; X[b, 1] -= W[b] * k * dy; X[b, 2] -= W[b] * k * dz
@nb.njit(parallel=True, cache=True)
def _collide(X, Pv, W, g, o, h, thick, floor, fr):
    for i in nb.prange(len(X)):
        if W[i] == 0: continue
        sd = samp(g, o, h, X[i, 0], X[i, 1], X[i, 2])
        if sd < thick:
            gx, gy, gz = grad(g, o, h, X[i, 0], X[i, 1], X[i, 2]); d = thick - sd; X[i, 0] += gx * d; X[i, 1] += gy * d; X[i, 2] += gz * d; vx = X[i, 0] - Pv[i, 0]; vy = X[i, 1] - Pv[i, 1]; vz = X[i, 2] - Pv[i, 2]; q = vx * gx + vy * gy + vz * gz; tx = vx - q * gx; ty = vy - q * gy; tz = vz - q * gz; l = np.sqrt(tx * tx + ty * ty + tz * tz) + 1e-12; k = min(1.0, fr * d / l); X[i, 0] -= tx * k; X[i, 1] -= ty * k; X[i, 2] -= tz * k
        if X[i, 1] < floor: d = floor - X[i, 1]; X[i, 1] = floor; tx = X[i, 0] - Pv[i, 0]; tz = X[i, 2] - Pv[i, 2]; l = np.sqrt(tx * tx + tz * tz) + 1e-12; k = min(1.0, .7 * (d + 2e-5) / l); X[i, 0] -= tx * k; X[i, 2] -= tz * k
@nb.njit(parallel=True, cache=True)
def _self(X, W, nu, nv, r, out):
    n = len(X); inv = 1.0 / r; nh = 1 << 20; key = np.empty(n, np.int64)
    for i in nb.prange(n): key[i] = _h(int(np.floor(X[i, 0] * inv)), int(np.floor(X[i, 1] * inv)), int(np.floor(X[i, 2] * inv)), 0) & (nh - 1)
    st = np.zeros(nh + 1, np.int64)
    for i in range(n): st[key[i] + 1] += 1
    for i in range(nh): st[i + 1] += st[i]
    od = np.empty(n, np.int64); c = st[:-1].copy()
    for i in range(n): od[c[key[i]]] = i; c[key[i]] += 1
    r2 = r * r
    for i in nb.prange(n):
        cx = int(np.floor(X[i, 0] * inv)); cy = int(np.floor(X[i, 1] * inv)); cz = int(np.floor(X[i, 2] * inv)); ax = 0.0; ay = 0.0; az = 0.0; m = 0; iu = i // nv; iv = i % nv
        for a in range(-1, 2):
            for b in range(-1, 2):
                for d in range(-1, 2):
                    q = _h(cx + a, cy + b, cz + d, 0) & (nh - 1)
                    for t in range(st[q], st[q + 1]):
                        j = od[t]
                        if j == i: continue
                        du = abs(j // nv - iu); du = min(du, nu - du)
                        if du <= 2 and abs(j % nv - iv) <= 2: continue
                        ex = X[i, 0] - X[j, 0]; ey = X[i, 1] - X[j, 1]; ez = X[i, 2] - X[j, 2]; l2 = ex * ex + ey * ey + ez * ez
                        if l2 < r2 and l2 > 1e-14: l = np.sqrt(l2); k = .5 * (r - l) / l; ax += ex * k; ay += ey * k; az += ez * k; m += 1
        if m: s = 1.0 / m ** .5; out[i, 0] = ax * s; out[i, 1] = ay * s; out[i, 2] = az * s
        else: out[i, 0] = 0; out[i, 1] = 0; out[i, 2] = 0
    for i in nb.prange(n):
        if W[i] > 0: X[i] += out[i]
def sim(X, W, nu, nv, rest, f, closed=True, T=2.5, dt=1 / 60, sub=12, g=9.8, stretch=0.0, shear=2e-7, bend=3e-6, thick=.003, floor=.004, selfr=None, damp=.012, wind=(0, 0, 0), pressure=0.0, fric=.35, move=None, log=True):
    """X:(nu*nv,3) rest: (Lu[nu,nv], Lv[nu,nv], Ld1, Ld2) 各休止長。W は逆質量(0=固定)"""
    X = np.ascontiguousarray(X, float).copy(); V = np.zeros_like(X); out = np.zeros_like(X); h = dt / sub; Lu, Lv, Ld = rest; n = int(T / dt); wd = np.array(wind, float); G, o, hh = f['g'], f['o'], f['h']; Lu2 = Lu + np.roll(Lu, -1, 0); Lv2 = np.zeros_like(Lv); Lv2[:, :-1] = Lv[:, :-1] + Lv[:, 1:]; a = 1 / h ** 2; mass = 1.0
    X0 = X.copy()
    for t in range(n):
        for s in range(sub):
            Pv = X.copy(); V[:, 1] -= g * h * (W > 0)
            if wd.any(): V += (wd * (1 + .5 * np.sin(t * .11)) * h)[None] * (W > 0)[:, None]
            if pressure:
                P = X.reshape(nu, nv, 3); du = np.roll(P, -1, 0) - np.roll(P, 1, 0); dv = np.zeros_like(P); dv[:, 1:-1] = P[:, 2:] - P[:, :-2]; N = np.cross(du, dv).reshape(-1, 3); V += N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-9) * pressure * h * (W > 0)[:, None]
            X += V * h
            if move is not None: move(X, X0, (t + s / sub) / n)
            for par in (0, 1): _dist(X, W, nu, nv, 0, 1, Lv, stretch * a, closed, par, 1)
            for par in (0, 1): _dist(X, W, nu, nv, 1, 0, Lu, stretch * a, closed, par, 0)
            for par in (0, 1): _dist(X, W, nu, nv, 1, 1, Ld, shear * a, closed, par, 0)
            for par in (0, 1): _dist(X, W, nu, nv, 2, 0, Lu2, bend * a, closed, par, 0)
            for par in (0, 1): _dist(X, W, nu, nv, 0, 2, Lv2, bend * a, closed, par, 1)
            if selfr and s % 4 == 0: _self(X, W, nu, nv, selfr, out)
            _collide(X, Pv, W, G, o, hh, thick, floor, fric); V = (X - Pv) / h * (1 - damp); vm = np.linalg.norm(V, axis=1, keepdims=True); V *= np.minimum(1, 3.0 / np.maximum(vm, 1e-9))
        if log and t % 40 == 0: print('  t', t, 'v', float(np.abs(V).mean()).__round__(4), flush=True)
    return X
def upsample(X, nu, nv, k=2):
    """周期×開の格子を滑らかに k 倍へ（三次補間）"""
    from scipy.ndimage import map_coordinates
    P = X.reshape(nu, nv, 3); pad = 4; Q = np.concatenate([P[-pad:], P, P[:pad]], 0); U, V = np.meshgrid(np.arange(nu * k) / k + pad, np.linspace(0, nv - 1, (nv - 1) * k + 1), indexing='ij'); return np.stack([map_coordinates(Q[..., c], [U, V], order=3, mode='nearest') for c in range(3)], -1).reshape(-1, 3), nu * k, (nv - 1) * k + 1
def gridtris(nu, nv, closed=True):
    i = np.arange(nu if closed else nu - 1)[:, None]; j = np.arange(nv - 1)[None]; q = lambda i, j: (i % nu) * nv + j; return np.stack([q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j), q(i + 1, j + 1), q(i, j + 1)], -1).reshape(-1, 3)

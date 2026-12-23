"""粒を流す：発生源の場 → 粒の移動 → 痕跡 → 次の変化、を値で連鎖させる道具。集光模様の光子計算もここ。"""
import os
import numpy as np, numba as nb
from kit import CACHE, fbm
def curl(P, f=1.0, seed=0, t=0.0, e=.01):
    """渦だけの（湧き出しの無い）流れ (n,3)"""
    P = np.asarray(P, float); o = np.array([0, t, 0]); g = lambda q, s: fbm(q + o, f, 3, seed + s * 31).astype(float); X, Y, Z = np.eye(3) * e / f; d = lambda s, v: (g(P + v, s) - g(P - v, s)) / (2 * e); return np.stack([d(2, Y) - d(1, Z), d(0, Z) - d(2, X), d(1, X) - d(0, Y)], 1)
def advect(P0, vel, dt, n, stop=None):
    """粒を流す。vel(P, k)->(m,3)。戻り値 軌跡 (n+1,m,3)。stop(P)->bool で止まった粒はその場に残る"""
    P = np.asarray(P0, float).copy(); out = [P.copy()]; live = np.ones(len(P), bool)
    for k in range(n):
        v = vel(P, k); m = vel(P + v * dt * .5, k); P = P + m * dt * live[:, None]
        if stop is not None: live &= ~stop(P)
        out.append(P.copy())
    return np.array(out)
def deposit(V, X, r, w=None):
    """粒 X が触れた量を、半径 r の滑らかな核で面の点 V に積む"""
    from scipy.spatial import cKDTree
    T = cKDTree(X); L = T.query_ball_point(V, r, workers=-1); w = np.ones(len(X)) if w is None else np.asarray(w); out = np.zeros(len(V))
    for i, q in enumerate(L):
        if q: d = np.linalg.norm(X[q] - V[i], axis=1) / r; out[i] = (w[q] * (1 - d * d) ** 2).sum()
    return out
@nb.njit(parallel=True, cache=True)
def _photon(n, N, size, K, A, F, dep, seed, th):
    B = np.zeros((th, N, N), np.float32)
    for t in nb.prange(th):
        np.random.seed(seed + t * 977)
        for _ in range(n // th):
            x = np.random.random() * size; z = np.random.random() * size; gx = 0.0; gz = 0.0
            for k in range(len(A)): s = -A[k] * np.sin(K[k, 0] * x + K[k, 1] * z + F[k]); gx += s * K[k, 0]; gz += s * K[k, 1]
            X = (x - gx * .25 * dep) / size * N; Z = (z - gz * .25 * dep) / size * N; X -= np.floor(X / N) * N; Z -= np.floor(Z / N) * N; i = int(X); j = int(Z); a = X - i; b = Z - j; i %= N; j %= N; i2 = (i + 1) % N; j2 = (j + 1) % N; B[t, i, j] += (1 - a) * (1 - b); B[t, i2, j] += a * (1 - b); B[t, i, j2] += (1 - a) * b; B[t, i2, j2] += a * b
    return B
def caustic(name='caustic', N=1024, size=9.0, dep=7.5, waves=46, amp=.030, photons=6e7, seed=3):
    """海面の波（周期 size m の正弦の和）を無数の光子が通り、水の底に着地する密度を数える。平均1の表を cache/<name>.f32 に置く。
    屈折のずれは小角近似で (1-1/1.333)=0.25×傾き×深さ dep"""
    rg = np.random.default_rng(seed); k = []; 
    while len(k) < waves:
        q = rg.integers(-9, 10, 2); m = np.hypot(*q)
        if 1.5 < m < 9: k.append(q)
    k = np.array(k); K = 2 * np.pi * k / size; m = np.hypot(*k.T); A = amp * rg.uniform(.4, 1.0, waves) * (2.2 / m) ** 1.9; B = _photon(int(photons), N, size, K, A, rg.uniform(0, 6.28, waves), dep, seed, 8).sum(0); B = B / B.mean()
    from scipy.ndimage import gaussian_filter
    B = gaussian_filter(B, .8, mode='wrap'); p = os.path.join(CACHE, name + '.f32'); B.astype(np.float32).tofile(p); return p, B

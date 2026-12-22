# 頭に沿う輪（編み込み・ティアラ）の経路。素の頭部空間で方位と仰角を決め、頭の面へ投影する
from nf import *


def ring_path(bvh, H, HC, HS, elev, lift, n, f0=-math.pi, f1=math.pi):
    """elev(f)[度]：正面 f=0。戻り値：中心線と外向き法線（ポーズ後の空間）"""
    f = np.linspace(f0, f1, n)
    el = np.radians(elev(f))
    d = np.stack([np.sin(f) * np.cos(el), -np.cos(f) * np.cos(el), np.sin(el)], -1)
    R = H[:3, :3]
    c = H[:3, :3] @ HC + H[:3, 3]
    P, N = [], []
    for x in d:
        w = R @ x
        h = bvh.ray_cast(Vector(c + w * .30), Vector(-w))
        P.append(np.array(h[0]))
        N.append(w)
    P, N = np.array(P), np.array(N)
    closed = abs((f1 - f0) - 2 * math.pi) < 1e-6
    for _ in range(max(n // 12, 6)):
        if closed:
            Q = P[:-1]
            Q = (np.roll(Q, 1, 0) + 2 * Q + np.roll(Q, -1, 0)) / 4
            P = np.concatenate([Q, Q[:1]])
        else:
            P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4
    T = np.gradient(P, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None]
    N = N - T * (N * T).sum(1)[:, None]
    N /= np.linalg.norm(N, axis=1)[:, None]
    return P + N * lift, N

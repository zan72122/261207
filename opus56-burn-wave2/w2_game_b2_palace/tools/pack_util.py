import numpy as np
def ico(n):
    t = (1 + 5 ** .5) / 2; V = np.array([[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]], float); F = np.array([[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]); V /= np.linalg.norm(V, axis=1, keepdims=True)
    for _ in range(n):
        T = V[F]; Q = np.concatenate([T, (T + np.roll(T, -1, 1)) / 2], 1); G = np.array([[0, 3, 5], [3, 1, 4], [5, 4, 2], [3, 4, 5]]); V, i = np.unique(np.round(Q.reshape(-1, 3), 9), axis=0, return_inverse=True); F = (i.reshape(-1, 6)[:, G]).reshape(-1, 3); V = V / np.linalg.norm(V, axis=1, keepdims=True)
    return V, F.astype(np.int64)

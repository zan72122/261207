"""点描の確認画像（ブラウザを使わず姿勢だけを素早く見る）：look.py 出力.png 点(npz) ..."""
import numpy as np
from PIL import Image
def splat(P, N, C, az, el=0, w=420, h=840, span=1.8, cy=.9, cx=0., up=2):
    a, e = np.radians(az), np.radians(el); f = np.array([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)]); r = np.array([np.cos(a), 0, -np.sin(a)]); u = np.cross(f, r)
    s = h / span; X = ((P @ r - cx) * s + w / 2).astype(int); Y = (h / 2 - (P @ u - cy) * s).astype(int); Z = P @ f; k = (X >= 0) & (X < w - 1) & (Y >= 0) & (Y < h - 1) & (N @ f > -.05)
    X, Y, Z, n, c = X[k], Y[k], Z[k], N[k], C[k]; L = np.array([.62, .5, .6]); L = L / np.linalg.norm(L); col = c * (.35 + .75 * np.clip(n @ L, 0, 1))[:, None]; o = np.argsort(Z); img = np.full((h, w, 3), .45)
    for dx in (0, 1):
        for dy in (0, 1): img[Y[o] + dy, X[o] + dx] = col[o]
    return (np.clip(img, 0, 1) * 255).astype(np.uint8)

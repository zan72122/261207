# images.py DIR ENV_PREFIX — packs the pictures the game needs: env.webp (what a shiny thing in the hall sees, path traced with B1, 6 views -> one round picture), floorlight.webp, caustic.webp
import sys, numpy as np
from PIL import Image
d, pre = sys.argv[1:3]; rd = lambda f: (lambda b: np.frombuffer(b[8:], np.float32).reshape(*np.frombuffer(b[:8], np.int32)[::-1], -1))(open(f, 'rb').read())
F = [rd(f'{pre}_{i}.raw').astype(np.float64) for i in range(1, 7)]; n = F[0].shape[0]
W, H = 1024, 512; v, u = np.mgrid[0:H, 0:W]; th = (v + .5) / H * np.pi; ph = (u + .5) / W * 2 * np.pi - np.pi; D = np.stack([np.sin(th) * np.sin(ph), np.cos(th), -np.sin(th) * np.cos(ph)], -1) # u=.5 looks to -z, u=.75 to +x
at = [(0, 0, -1), (0, 0, 1), (1, 0, 0), (-1, 0, 0), (1e-5, 1, 0), (1e-5, -1, 0)]; out = np.zeros((H, W, 3)); best = np.full((H, W), -1.)
for f, a in zip(F, at):
    w = np.array(a, float); w /= np.linalg.norm(w); r = np.cross(w, [0, 1, 0]); r /= np.linalg.norm(r); up = np.cross(r, w); z = D @ w; m = z > best; x = (D @ r) / np.maximum(z, 1e-6); y = (D @ up) / np.maximum(z, 1e-6); X = np.clip((x * .5 + .5) * n - .5, 0, n - 1.001); Y = np.clip((.5 - y * .5) * n - .5, 0, n - 1.001); i, j = X.astype(int), Y.astype(int); fx, fy = (X - i)[..., None], (Y - j)[..., None]
    c = (f[j, i] * (1 - fx) + f[j, i + 1] * fx) * (1 - fy) + (f[j + 1, i] * (1 - fx) + f[j + 1, i + 1] * fx) * fy; out[m] = c[m]; best[m] = z[m]
save = lambda a, fn, q=92: (Image.fromarray(np.round(np.clip(a, 0, 1) * 255).astype(np.uint8)).save(fn, quality=q, method=6), print(fn))
print('env mean', out.mean((0, 1)), 'max', out.max()); save(np.sqrt(np.clip(out, 0, 16) / 16), d + '/env.webp', 93)
A = rd(d + '/floorlight.bin'); print('floor light mean', A.reshape(-1, 4).mean(0), 'max', A.reshape(-1, 4).max(0)); save(np.sqrt(np.clip(A[..., :3], 0, 16) / 16), d + '/floorlight.webp', 95)
f = rd(d + '/caustic_fine.f32')[..., 0]; b = rd(d + '/caustic_big.f32')[..., 0]; s = rd(d + '/shaft.f32')[..., 0]; print('caustic', f.mean(), np.percentile(f, [1, 50, 99, 99.9]), b.mean(), 'shaft', s.mean(), s.max()); f2 = f.reshape(512, 2, 512, 2).mean((1, 3))
save(np.stack([np.sqrt(np.clip(f2, 0, 5) / 5), np.sqrt(np.clip(b, 0, 3) / 3), s / 1.5], -1), d + '/caustic.webp', 92)

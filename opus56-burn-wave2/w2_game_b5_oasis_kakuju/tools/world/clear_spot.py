"""動くようになった物（らくだ）の下に焼き込まれた影を、まわりの砂からならして消す。 使い方: python tools/world/clear_spot.py assets/ground.bin x z 向き(度)"""
import sys, json, struct, math, numpy as np
f, X, Z, Y = sys.argv[1], *map(float, sys.argv[2:5]); d = bytearray(open(f, 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; M = json.loads(d[8:8 + n]); B0 = 8 + n; s, c = math.sin(math.radians(Y)), math.cos(math.radians(Y))
def fill(a, m):  # m の中を、縁の値からなめらかに張る
    j, i = np.where(m); j0, j1, i0, i1 = j.min() - 2, j.max() + 3, i.min() - 2, i.max() + 3; A = a[j0:j1, i0:i1].astype(float); k = m[j0:j1, i0:i1]; A[k] = A[~k].mean(0)
    for _ in range(1500): q = (np.roll(A, 1, 0) + np.roll(A, -1, 0) + np.roll(A, 1, 1) + np.roll(A, -1, 1)) / 4; A[k] = q[k]
    r = np.random.default_rng(3); nz = r.normal(0, 1.2, A.shape); A[k] += nz[k]; a[j0:j1, i0:i1] = np.clip(np.round(A), 0, 255).astype('u1')
for key, ch in (('cA', 4), ('cB', 4), ('lamp', 1)):
    N = M[key]['N']; o = B0 + M[key]['d']['o']; L = M[key]['d']['n']; a = np.cumsum(np.frombuffer(bytes(d[o:o + L]), 'u1').reshape(ch, N, N).astype(np.int64), axis=2) & 255; a = a.transpose(1, 2, 0).astype('u1'); t = 256. / N; x = (np.arange(N) - N / 2) * t; zz, xx = np.meshgrid(x, x, indexing='ij'); dx, dz = xx - X, zz - Z; l = dx * c - dz * s; fw = dx * s + dz * c - .15; m = (l / 1.15) ** 2 + (fw / 1.75) ** 2 < 1
    if '--show' in sys.argv: j, i = np.where(m); print(key, '\n'.join(' '.join('%3d' % v for v in r) for r in a[j.min() - 2:j.max() + 3, i.min() - 2:i.max() + 3, ch - 1])); continue
    if key != 'cB': continue
    q = a[..., 3:4].copy(); fill(q, m); a[..., 3] = q[..., 0]  # 遮りの列だけ
    e = a.astype(np.int16); q = e.copy(); q[:, 1:] -= e[:, :-1]; d[o:o + L] = (q & 255).astype('u1').transpose(2, 0, 1).tobytes()
if '--show' not in sys.argv: open(f, 'wb').write(bytes(d)); print('なおした', f)

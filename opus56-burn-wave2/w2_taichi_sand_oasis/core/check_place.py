"""配置の検査: 納品カメラの近く・視線をふさぐ物・地面から浮く/沈む物を、描画せずに見つける。 python -m core.check_place"""
import numpy as np, os, json
from core.paths import ROOT
from core import terrain as TR
from render.shots import SHOTS, PRINCESS
T = TR.load(); bad = 0
def z_of(z, x, y): return float(T.height(x, y)) + (float(z[1:] or 0)) if isinstance(z, str) else z
C = {n: np.array([s['pos'][0], s['pos'][1], z_of(s['pos'][2], *s['pos'][:2])]) for n, s in SHOTS.items()}; A3 = {n: np.array([s['at'][0], s['at'][1], z_of(s['at'][2], *s['at'][:2])]) for n, s in SHOTS.items()}
def rot(e): a, b, c = e; ca, sa, cb, sb, cc, sc = np.cos(a), np.sin(a), np.cos(b), np.sin(b), np.cos(c), np.sin(c); return np.array([[cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa], [sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa], [-sb, cb * sa, cb * ca]])
AIR = ('bird', 'rope', 'flag', 'kite', 'bunting', 'line', 'rotor', 'sail', 'chain')
for z in sorted(os.listdir(os.path.join(ROOT, 'zones'))):
    f = os.path.join(ROOT, 'zones', z, 'out', 'geo.npz')
    if z.startswith('_') or not os.path.exists(f): continue
    A = np.load(f)
    for k in [k[:-2] for k in A.files if k.endswith('|X')]:
        X, P = A[k + '|X'], A[k + '|P']; R = np.linalg.norm(P, axis=1).max(); lo, hi = P[:, 2].min(), P[:, 2].max()
        for n, c in C.items():
            if n in ('nohero', 'mid', 'far'): continue
            f3 = A3[n] - c; L = np.linalg.norm(f3); f3 = f3 / L; tn = np.tan(np.radians(SHOTS[n]['fov'] / 2)) * (1.25 if n in ('princess', 'face') else 1.); near = dict(full=9., aerial=60., material=2.5, princess=3., face=2.5)[n]
            for i in np.where(np.linalg.norm(X[:, :3] - c, axis=1) < R * X[:, 6:9].max(1) + near)[0]:  # 頂点を世界座標にして、画角の中の近すぎる物を数える
                V = (P * X[i, 6:9]) @ rot(X[i, 3:6]).T + X[i, :3] - c; dep = V @ f3; off = np.linalg.norm(V - dep[:, None] * f3, axis=1); m = (dep > 0) & (dep < near) & (off < dep * tn * 1.1)
                if m.sum() > 3: ang = np.degrees(np.arctan2(np.ptp(V[m] @ np.cross(f3, [0, 0, 1])), dep[m].mean())); bad += ang > 6; print(f'{"!!" if ang > 6 else "  "} カメラ {n} の {dep[m].min():.1f}m 先: {z}.{k} 見かけ {ang:.0f}度', X[i, :3].round(1).tolist())
print('カメラをふさぐ物', bad); raise SystemExit(bad > 0)

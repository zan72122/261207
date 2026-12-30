"""砂の地面の資材：近く（12.5cm）・中（1m）・遠（6m）の高さと地図、遠くの砂丘と岩山の網。
使い方: W2_VENV=… python ground.py <b5フォルダ> <作業フォルダ>   → work/ground.npz（光の焼き込みと詰め込みは bake の後）
ゲームの座標は x=東, y=上, z=南。絵の行は z が増える向き"""
import sys, os, time, math, numpy as np
sys.path.insert(0, sys.argv[1]); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); os.chdir(sys.argv[1]); import mo
from core import terrain as TR; from scipy import ndimage as nd
OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True); T = TR.load(); t0 = time.time(); log = lambda *a: print('%.0fs' % (time.time() - t0), *a, flush=True)
def grid(N, c): v = (np.arange(N) - N / 2) * c; return np.meshgrid(v, -v)  # X[j,i], Y(北)[j,i]
def u8(a, m=1.): return np.clip(np.asarray(a) / m * 255 + .5, 0, 255).astype('u1')
R = {}
# 近く：泉の町
N, c = 2048, .125; X, Y = grid(N, c); h = T.height(X, Y).astype('f4'); h += T.ground.tracks(X, Y).astype('f4') * .8; R['near_h'] = h; log('近', h.min(), h.max())
X2, Y2 = grid(1024, .25); R['cA'] = np.stack([u8(T.channel('wet', X2, Y2)), u8(T.channel('salt', X2, Y2)), u8(T.channel('path', X2, Y2)), u8(T.channel('slide', X2, Y2), 2.4)], -1); R['cB'] = np.stack([u8(T.channel('dep', X2, Y2), 1.2), u8(T.channel('streak', X2, Y2)), u8(T.channel('green', X2, Y2)), np.full(X2.shape, 255, 'u1')], -1); log('近の地図', {k: R[k].reshape(-1, 4).max(0) for k in ('cA', 'cB')})
s = TR.shore(X2, Y2); R['shore'] = s.astype('f4')
# 中・遠：高さ・滑落面・筋・岩・日の影・月の影
def dirv(az, el): a, e = math.radians(az), math.radians(el); return math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.tan(e)  # x, z(南), 傾き
def vis(H, c, az, el, reach):
    """光の向きへ歩いて、地平の角を測る。半影をつけて 0..1"""
    a = math.radians(az); dx, dz = math.sin(a), -math.cos(a); m = np.full(H.shape, -9., 'f4'); j, i = np.mgrid[0:H.shape[0], 0:H.shape[1]].astype('f4'); t = c * 1.5
    while t < reach: q = nd.map_coordinates(H, [j + dz * t / c, i + dx * t / c], order=1, mode='nearest'); m = np.maximum(m, (q - H - .02 * c) / t); t *= 1.09; t += c * .35
    e = np.degrees(np.arctan(m)); return np.clip((el + .7 - e) / 1.4, 0, 1)
for k, N, c in (('mid', 2048, 1.0), ('far', 1024, 6.0)):
    X, Y = grid(N, c); H = T.height(X, Y).astype('f4'); rk = T.rock(X, Y, H); R[k + '_h'] = H; R['c' + k] = np.stack([u8(T.channel('slide', X, Y), 2.4), u8(T.channel('streak', X, Y)), u8(rk), u8(vis(H, c, 80, 10.5, 900 if N == 2048 else 2600))], -1); R['v' + k] = u8(vis(H, c, 9, 25, 500 if N == 2048 else 1500)); log(k, H.min(), H.max(), '岩', rk.mean())
np.savez(os.path.join(OUT, 'ground.npz'), **R)
# 遠くの網：極座標の細かい格子を、見かけの角度でそろえた空間で間引く
na, nr = 4096, 900; a = np.arange(na) / na * 2 * np.pi; r = np.geomspace(118, 24000, nr); A, Q = np.meshgrid(a, r); X, Y = Q * np.sin(A), Q * np.cos(A); Z = T.height(X, Y).astype('f8'); Z -= Q ** 2 / (2 * 6.371e6); P = np.stack([X, Z, -Y], -1).reshape(-1, 3)
rr = np.sqrt((P ** 2).sum(1)); w = np.log1p(rr / 100) / rr; Pw = (P * w[:, None]).astype('f4'); i, j = np.meshgrid(np.arange(na), np.arange(nr - 1)); v = j * na + i; b = j * na + (i + 1) % na; F = np.concatenate([np.stack([v, b, v + na], -1), np.stack([b, b + na, v + na], -1)], 0).reshape(-1, 3).astype('u4')
n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); 
if n[:, 1].mean() < 0: F = F[:, ::-1].copy(); n = -n
VN = np.zeros_like(P);
for k in range(3): np.add.at(VN, F[:, k], n / np.linalg.norm(n, axis=1, keepdims=True).clip(1e-12) / 1.0)
VN /= np.linalg.norm(VN, axis=1, keepdims=True).clip(1e-12); log('遠い網 元', len(F))
F2, e = mo.simplify(Pw, F, int(sys.argv[3]) if len(sys.argv) > 3 else 190000, .0009, None, None, None, mo.ABS); log('遠い網', len(F2), '見かけの誤差', e)
np.savez(os.path.join(OUT, 'dune.npz'), P=P.astype('f4'), N=VN.astype('f4'), F=F2)

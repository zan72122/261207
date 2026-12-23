"""うねりの斑：海面の大きなうねりが陽を集めて散らし、数十〜数百mの明暗を世界に落とす（集光模様の親玉）。
発生源＝波の束（波長 30〜300m、振幅は波長の台本で固定）→ 光子が屈折して着地 → 着地密度の表 → 太陽の強さへ掛ける（core の swell）。
波の「位相」だけは、全景の明暗の下絵 PLAN（主役と主塔は陽の中、右の庭と谷の斜面は陰）に寄るよう逆算して選ぶ。値を直接描かない。
python3 world/swell.py → cache/swell.f32"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.join(sys.path[0], 'world'))
from world.layout import *
from amp import *
X0, X1, Z0, Z1, N = -700., 900., -1150., 450., 1100
DEP, LO_, HI_, STR = 260.0, .12, 1.42, .13        # 海面から底までの深さ、陰と陽の倍率の下限と上限、集まり方の強さ（強すぎると焦点を通り越して網目になる）
# 明暗の下絵：全景の画面 (u0,v0,u1,v1, 陽=+1/陰=-1, 重み)
PLAN = [(.00, .10, .14, .95, -.7, .4), (.20, .20, .34, .75, .8, .6), (.30, .76, .80, .97, 1.0, 2.0), (.45, .60, .62, .72, .6, .8), (.35, .60, .45, .74, -.8, 1.2), (.33, .08, .42, .55, 1.1, 2.0),
        (.46, .18, .57, .50, .5, 1.0), (.58, .34, .70, .54, -.7, 1.0), (.44, .53, .60, .60, .7, .8), (.62, .56, .86, .72, -1.1, 1.8), (.75, .31, .89, .47, 1.0, 1.6), (.70, .47, 1.0, .58, -1.0, 1.4), (.90, .56, 1.0, .80, .3, .5)]
def targets():
    """下絵の升に写る世界の点を、光線プローブで求める（結果は world/swell_plan.npz に残し、再生成は区画に依存しない）"""
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'swell_plan.npz')
    if os.path.exists(f): d = np.load(f); return d['Q'], d['T'], d['W']
    from world.scene import scene
    k = CAMS['wide']; o = np.array(k['pos'], float); fw = norm(np.array(k['look'], float) - o); r = norm(np.cross(fw, [0, 1, 0])); u = np.cross(r, fw); t = np.tan(np.radians(k['fov'] / 2)); U, T, W = [], [], []
    for a, b, c, d, v, w in PLAN: g = np.stack(np.meshgrid(np.linspace(a, c, 9)[1:-1], np.linspace(b, d, 9)[1:-1]), -1).reshape(-1, 2); U.append(g); T += [v] * len(g); W += [w] * len(g)
    q = np.concatenate(U); D = norm(fw + r * ((2 * q[:, :1] - 1) * t * 1.6) + u * ((1 - 2 * q[:, 1:]) * t)); S = [x for x in scene(None, princess='none')['objects'] if 'bub' not in x['file']]; h = rays(S, np.broadcast_to(o, D.shape).copy(), D, tag='swell'); ok = h['t'] > 0
    p = h['p'][ok]; Q = (p - SUN[None] * (p[:, 1:2] / SUN[1]))[:, [0, 2]]; T, W = np.array(T)[ok], np.array(W)[ok]; np.savez_compressed(f, Q=Q.astype(np.float32), T=T.astype(np.float32), W=W.astype(np.float32)); return Q, T, W
def waves(seed=5, n=320):
    rg = np.random.default_rng(seed); lam = np.exp(rg.uniform(np.log(26), np.log(300), n)); a = rg.uniform(0, 2 * np.pi, n); k = 2 * np.pi / lam; K = np.c_[k * np.cos(a), k * np.sin(a)]
    c = (lam / 60) ** .5; c *= STR / np.sqrt((c ** 2).sum() / 2)                                    # c：線形の明暗の強さ（標準偏差 STR）。A = c / (.25 DEP k^2)
    return K, c, c / (.25 * DEP * k ** 2), rg.uniform(0, 2 * np.pi, n)
def solve():
    Q, T, W = targets(); g, q = np.unique(np.round(Q / 7).astype(int), axis=0, return_inverse=True); q = q.ravel(); w = np.bincount(q, W); T = np.bincount(q, T * W) / w; Q = np.stack([np.bincount(q, Q[:, k] * W) / w for k in (0, 1)], 1); W = np.sqrt(w)      # 7m の升にまとめる（遠近の重なりを均す）
    K, c, A, F = waves(); ph = Q @ K.T; m = v = np.zeros(len(F)); W = W / W.sum(); D = c[:, None] * K / (K ** 2).sum(1, keepdims=True)
    for i in range(1, 2500):      # 明暗が下絵に寄り、かつ光子の横ずれ（屈折の傾き）が 4m ほどに収まる位相を探す
        C, S = np.cos(ph + F), np.sin(ph + F); e = C @ c - T * STR * 1.35; d = -(S @ D); g = -2 * ((W * e)[:, None] * c * S).sum(0) / STR ** 2 - 2 * ((W[:, None] * d) @ D.T * C).sum(0) / 16.0
        m = .9 * m + .1 * g; v = .99 * v + .01 * g * g; F = F - .04 * (m / (1 - .9 ** i)) / (np.sqrt(v / (1 - .99 ** i)) + 1e-9)
    L = (c * np.cos(ph + F)).sum(1); print('下絵との相関 %.2f' % np.corrcoef(L, T)[0, 1], '点', len(T), '横ずれ %.1fm' % np.linalg.norm(np.sin(ph + F) @ D, axis=1).mean()); return K, c, A, F
@nb.njit(parallel=True, cache=True)
def _land(M, K, A, F, th=16):
    """海面の M×M 点から光子を一つずつ落とし、屈折で横へずれた着地点の升へ配る"""
    B = np.zeros((th, N, N), np.float32); s = (X1 - X0) * 1.12 / M; k25 = .25 * DEP
    for t in nb.prange(th):
        for i in range(t, M, th):
            for j in range(M):
                x = X0 - (X1 - X0) * .06 + (i + .5) * s; z = Z0 - (Z1 - Z0) * .06 + (j + .5) * s; gx = 0.0; gz = 0.0
                for q in range(len(A)): g = -A[q] * np.sin(K[q, 0] * x + K[q, 1] * z + F[q]); gx += g * K[q, 0]; gz += g * K[q, 1]
                u = (x + gx * k25 - X0) / (X1 - X0) * (N - 1); w = (z + gz * k25 - Z0) / (Z1 - Z0) * (N - 1); a = int(np.floor(u)); b = int(np.floor(w))
                if a < 0 or b < 0 or a >= N - 1 or b >= N - 1: continue
                fu = u - a; fw = w - b; B[t, a, b] += (1 - fu) * (1 - fw); B[t, a + 1, b] += fu * (1 - fw); B[t, a, b + 1] += (1 - fu) * fw; B[t, a + 1, b + 1] += fu * fw
    return B
def build():
    from scipy.ndimage import gaussian_filter
    K, c, A, F = solve(); B = _land(2600, K, A.astype(np.float64), F).sum(0); B = gaussian_filter(B, 2.8); B /= B[80:-80, 80:-80].mean(); a, b = np.percentile(B[80:-80, 80:-80], [11, 89]); t = np.clip((B - a) / (b - a), 0, 1)       # ぼけ 2.8升=4m：陽の見かけの大きさと水の散乱
    Q, T, W = targets(); i = ((Q[:, 0] - X0) / (X1 - X0) * (N - 1)).round().astype(int); j = ((Q[:, 1] - Z0) / (Z1 - Z0) * (N - 1)).round().astype(int); print('下絵の升ごとの倍率', ' '.join('%s:%+.1f→%.2f' % (P[:2], P[4], LO_ + (HI_ - LO_) * t[i, j][(T == P[4]) & (W == P[5])].mean()) for P in PLAN)); print('着地後の相関 %.2f' % np.corrcoef(t[i, j], T)[0, 1])
    t = t * t * (3 - 2 * t); S = LO_ + (HI_ - LO_) * t
    S.astype(np.float32).tofile(os.path.join(CACHE, 'swell.f32')); print('うねり：光子 %.1fM、着地密度 p5 %.2f / p50 %.2f / p95 %.2f、倍率の平均 %.2f' % (2600 ** 2 / 1e6, *np.percentile(B, [5, 50, 95]), S.mean())); return B, S
SPEC = dict(file=os.path.join(CACHE, 'swell.f32'), x0=X0, z0=Z0, x1=X1, z1=Z1)
if __name__ == '__main__':
    B, S = build()
    if '--png' in sys.argv: from PIL import Image; Image.fromarray((np.clip(S.T / HI_, 0, 1) * 255).astype(np.uint8)).save(os.path.join(OUT, 'swell.png'))

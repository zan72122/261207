"""B20 の検査：宮殿の全域へ真上から 10cm 刻みで光線を撃ち、周りを囲まれた落ち込み（口の開いた屋根・ひさし・ドームの受け）を拾う。python3 world/s4_palace/check_top.py [深さの下限 .5]
落ち込み＝水を張った時に溜まる所。露台・水盤・中庭も溜まるので、深さ・口の幅・底に当たった部品を並べ、深さが幅の 0.7 倍を超える「井戸」に印を付ける"""
import sys, os, json, heapq; R_ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); [sys.path.insert(0, p) for p in (R_, R_ + '/forge')]
import numpy as np, collections
from numba import njit
from scipy import ndimage as nd
from amp.scatter import rays
DMIN = float(sys.argv[1]) if len(sys.argv) > 1 else .5; E = .10; O = np.array([0, 8., -205])
ob = json.load(open(R_ + '/cache/s4.json'))['objects']; bed = [o for o in json.load(open(R_ + '/cache/s6.json'))['objects'] if 's6_seabed' in o['file']]; ob = ob + bed
n_ = np.cumsum([len(np.fromfile(o['insts'], np.float32)) // 15 if 'insts' in o else 1 for o in ob])
xs = np.arange(-88, 88, E) + E / 2; zs = np.arange(-88, 92, E) + E / 2; Z, X = np.meshgrid(zs, xs); H = np.full(X.shape, -99., np.float32); W = np.full(X.shape, -1, np.int32)
for a in range(0, X.shape[0], 220):
    x, z = X[a:a + 220].ravel(), Z[a:a + 220].ravel(); P = np.stack([x + O[0], 0 * x + 130, z + O[2]], 1); h = rays(ob, P, np.tile([[0, -1., 0]], (len(P), 1)), tag='s4_top'); t = h['t']; H[a:a + 220] = np.where(t > 0, 130 - t - O[1], -99).reshape(-1, X.shape[1]); W[a:a + 220] = np.where(t > 0, np.searchsorted(n_, h['inst'], side='right'), -1).reshape(-1, X.shape[1])
@njit(cache=False)
def flood(H):
    n, m = H.shape; F = np.full((n, m), np.float32(1e9)); q = [(np.float32(0), 0, 0)]; q.pop(); done = np.zeros((n, m), np.bool_)
    for i in range(n):
        for j in (0, m - 1): F[i, j] = H[i, j]; heapq.heappush(q, (H[i, j], i, j)); done[i, j] = True
    for j in range(1, m - 1):
        for i in (0, n - 1): F[i, j] = H[i, j]; heapq.heappush(q, (H[i, j], i, j)); done[i, j] = True
    while len(q):
        f, i, j = heapq.heappop(q)
        for a in (-1, 0, 1):
            for b in (-1, 0, 1):
                k, l = i + a, j + b
                if 0 <= k < n and 0 <= l < m and not done[k, l]: done[k, l] = True; F[k, l] = max(H[k, l], f); heapq.heappush(q, (F[k, l], k, l))
    return F
D = flood(H) - H; L, m = nd.label(D > DMIN); np.savez_compressed('/tmp/claude-0/s/007457255758/scratchpad/s4p/top.npz', H=H, D=D, W=W) if os.path.isdir('/tmp/claude-0/s/007457255758/scratchpad/s4p') else None
rows = []
for k, sl in enumerate(nd.find_objects(L), 1):
    c = L[sl] == k; ar = c.sum() * E * E
    if c.sum() < 6: continue
    d = D[sl][c]; w = 2 * nd.distance_transform_edt(np.pad(c, 1)).max() * E; dm = np.percentile(d, 90); i, j = np.argwhere(c)[np.argmax(d)]; nm = collections.Counter(W[sl][c & (D[sl] > dm * .7)]).most_common(3); rows.append((dm / w, dm, w, ar, xs[sl[0]][i], zs[sl[1]][j], H[sl][i, j], ' '.join(f"{os.path.basename(ob[a]['file'])}×{b}" for a, b in nm if a >= 0), xs[sl[0]].mean(), zs[sl[1]].mean()))
rows.sort(key=lambda r: -r[1]); well = [r for r in rows if r[0] > .7]; print(f'真上から {H.size} 本（{E * 100:.0f}cm 刻み）：囲まれた落ち込み（深さ {DMIN}m 超）{len(rows)} 個、うち井戸（深さ＞幅×0.7）{len(well)} 個')
for r in rows:
    if r[0] > .7 or r[1] > 1.3: print('井戸' if r[0] > .7 else '    ', f'深さ {r[1]:.2f} 幅 {r[2]:.2f} 面積 {r[3]:.2f}m2 最深 ({r[4]:.1f},{r[6]:.1f},{r[5]:.1f}) 中心 ({r[8]:.1f},{r[9]:.1f})', r[7])

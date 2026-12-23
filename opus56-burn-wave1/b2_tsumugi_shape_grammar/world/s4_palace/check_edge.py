"""B1 の検査：砂の面（縁の裏込めと吹き溜まり）の切り口を全て拾い、真下へ光線を撃って空きを測る。python3 world/s4_palace/check_edge.py"""
import sys, os, json; R_ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); [sys.path.insert(0, p) for p in (R_, R_ + '/forge')]
import numpy as np
from amp.scatter import rays
from world.layout import *
from kit import load
O = np.array([0, 8., -205]); J = json.load(open(R_ + '/cache/s4.json')); S6 = json.load(open(R_ + '/cache/s6.json')); bed = [o for o in S6['objects'] if o['file'].endswith('s6_seabed') or 's6_seabed' in o['file']]; ob = J['objects'] + bed
def rim(P, I):
    """網の境の辺の中点（折り目で分かれた頂点は座標で溶接してから数える）"""
    _, f, v = np.unique(np.round(P, 4), axis=0, return_index=True, return_inverse=True); P, I = P[f], v.reshape(-1)[I]
    E = np.sort(np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]), 1); u, n = np.unique(E, axis=0, return_counts=True); u = u[n == 1]; return (P[u[:, 0]] + P[u[:, 1]]) / 2
def exposed(X):
    """切り口の点が、上から物に覆われる(隠れる)か、下の空きが 5cm 以下なら良い。戻り値=見える空き(m)"""
    d = rays(ob, X - [0, .004, 0], np.tile([[0, -1., 0]], (len(X), 1)), tag='s4_edge')['t']; u = rays(ob, X + [0, .004, 0], np.tile([[0, 1., 0]], (len(X), 1)), tag='s4_edge')['t']; hid = ((u > 0) & (u < .60)) | (X[:, 1] < ground(X[:, 0], X[:, 2]) - .02); return np.where(hid, 0., np.where(d < 0, 9., d)), hid
D = load('s4_fill'); X = rim(D['P'].astype(float), D['I'].astype(int)); g, h = exposed(X); a = np.degrees(np.arctan2(X[:, 0], X[:, 2] + 205)); print(f'縁の裏込め：切り口 {len(X)} 点（全周 {np.ptp(a[a > 5]):.0f}+{np.ptp(a[a < -5]):.0f} 度）、土か笠の下に隠れる {h.sum()} 点、見える空きの最大 {g.max() * 100:.1f}cm、5cm 超 {(g > .05).sum()} 点')
for i in np.nonzero(g > .05)[0][:12]: print('   ', (X[i] - O).round(2), g[i].round(2))
n = bad = 0; w = 0.
for o in J['objects']:
    if 'drift' not in o['file']: continue
    M = np.fromfile(o['insts'], np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4).astype(float); D = load(os.path.basename(o['file']).replace('.tsg', '')); r = rim(D['P'].astype(float), D['I'].astype(int)); 
    X = np.einsum('nij,kj->nki', M[:, :, :3], r) + M[:, None, :, 3]; g, h = exposed(X.reshape(-1, 3)); g = g.reshape(len(M), -1); n += len(M); bad += (g.max(1) > .05).sum(); w = max(w, g.max()); [print('   吹き溜まり', (M[i, :, 3] - O).round(2), g[i].max().round(2)) for i in np.nonzero(g.max(1) > .05)[0][:8]]
print(f'吹き溜まり {n} 個：見える空きの最大 {w * 100:.1f}cm、5cm 超 {bad} 個')
# 全周の床：石垣の笠から内へ 9m までを真上から見て、最初に当たる面と石垣の天端・砂との段差を数える
A, B = np.meshgrid(np.radians(np.r_[np.arange(10.5, 180, .5), np.arange(180, 339, .5)]), np.arange(.3, 9, .3), indexing='ij'); ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); w_ = np.degrees(A); w_ = np.where(w_ > 180, w_ - 360, w_); r = 80 + 4.4 * ss(20, 48, np.abs(w_)) - B; X = np.stack([np.sin(A) * r, 0 * r + 8.75, np.cos(A) * r - 205], -1).reshape(-1, 3); q = rays(ob, X, np.tile([[0, -1., 0]], (len(X), 1)), tag='s4_edge'); y = 8.75 - q['t'] - 8; y = np.where(q['t'] > 0, y, np.nan); print(f'縁の床を真上から {len(X)} 点：高さ 最低 {np.nanmin(y):.2f}m 1% {np.nanpercentile(y, 1):.2f}m 中央 {np.nanmedian(y):.2f}m／天端より 15cm 以上低い点 {(y < -.15).sum()}')
for i in np.nonzero(y < -.15)[0][::max(1, (y < -.15).sum() // 10)]: print('   低い所', (X[i] - O)[[0, 2]].round(1), y[i].round(2))

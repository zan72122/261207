"""自己検査：姫へ落ちる影・視線の遮り・浮き（地面に置いた部品の底と地面の隙間）・敷地。python3 world/s2_corridor/check.py"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.layout import *
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from garden import terrace
J = json.load(open(os.path.join(CACHE, 's2.json'))); ob = [{**o, **({'insts': os.path.join(ROOT, o['insts'])} if 'insts' in o else {})} for o in J['objects']]
g = np.stack(np.meshgrid(np.linspace(-.7, .7, 15), np.linspace(.1, 1.9, 19), np.linspace(-.7, .7, 15), indexing='ij'), -1).reshape(-1, 3); r = rays(ob, g, SUN[None], 's2chk'); print('姫の周りから太陽へ：回廊に遮られる割合', round(float((r['t'] > 0).mean()), 4))
d = g - HERO; L = np.linalg.norm(d, axis=1); r = rays(ob, HERO[None], d / L[:, None], 's2chk'); print('目から姫への視線を遮る割合', round(float(((r['t'] > 0) & (r['t'] < L - .8)).mean()), 4))
SMALL = ('貝', '珊', '花', '藻', '石', '垣', '塔', '燈柱', 'やど', '砂', '東屋_基', '円堂_基', '脚2', '片'); bad = 0; n = 0
for o in ob:
    k = os.path.basename(o.get('insts', '')).replace('s2__', '')[:-4]
    if not k.startswith(SMALL): continue
    M = np.fromfile(o['insts'], np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4).astype(float); q = load(o['file']); P = q['P'] if 'P' in q else q['CP'][:, :3]
    if 'P' not in q: continue
    b = P[P[:, 1] <= P[:, 1].min() + .04 * np.ptp(P[:, 1]) + 1e-6]; b = b[:: max(1, len(b) // 60)]; W = np.einsum('nij,mj->nmi', M[:, :, :3], b) + M[:, None, :, 3]; fl = np.maximum(ground(W[..., 0], W[..., 2]), terrace(W[..., 0], W[..., 2])[0]); gap = (W[..., 1] - fl).min(1); X = M[:, :, 3]; near = np.interp(X[:, 2], CORR[::-1, 2], CORR[::-1, 0]); on = (np.abs(X[:, 0] - near) < 3.5) | ((X[:, 1] - ground(X[:, 0], X[:, 2])) > .8); f = (gap > .02) & ~on; n += (~on).sum(); bad += f.sum()
    if f.any(): print('浮き', k, int(f.sum()), '/', len(M), '最大', round(float(gap[f].max()), 3), X[f][np.argmax(gap[f])].round(1))
print('地面の物', int(n), '浮き', int(bad))

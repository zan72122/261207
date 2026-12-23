"""B20 の検査その2：露台や庇の陰も含め、塔の屋根の下地・胴・巻き貝（どれも軸まわりの回転体）の内側の面が外から見える所を拾う。斜め24方向から 25cm 刻みで平行光線を撃つ。python3 world/s4_palace/check_inside.py"""
import sys, os, json, re; R_ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); [sys.path.insert(0, p) for p in (R_, R_ + '/forge')]
import numpy as np, collections
from amp.scatter import rays
O = np.array([0, 8., -205]); ob = json.load(open(R_ + '/cache/s4.json'))['objects']; nm = [os.path.basename(o['file']).replace('.tsg', '') for o in ob]
I = [np.fromfile(o['insts'], np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4) if 'insts' in o else np.eye(3, 4)[None] for o in ob]; n_ = np.cumsum([len(i) for i in I]); M = np.concatenate(I); K = np.repeat(np.arange(len(ob)), [len(i) for i in I]); rev = np.array([bool(re.match(r's4_(under|drum|conch|ring_eave)_', n)) for n in nm]); hits = collections.defaultdict(list); N = 0
for el in (20, 45, 70):
    for az in np.arange(8) * 45 + el * .3:
        e, a = np.radians([el, az]); d = -np.array([np.cos(e) * np.sin(a), np.sin(e), np.cos(e) * np.cos(a)]); r = np.cross(d, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, d); A, B = np.meshgrid(np.arange(-90, 90, .25), np.arange(-75, 75, .25), indexing='ij'); P = O + [0, 32, 0] - d * 160 + A.reshape(-1, 1) * r + B.reshape(-1, 1) * u; h = rays(ob, P, np.broadcast_to(d, P.shape).copy(), tag='s4_ins'); N += len(P); g = np.nonzero(h['t'] > 0)[0]; k = K[h['inst'][g]]; g = g[rev[k]]; m = M[h['inst'][g]]; p = h['p'][g]; ax = m[:, :, 1] / np.linalg.norm(m[:, :, 1], axis=1, keepdims=True); q = p - m[:, :, 3]; q = q - (q * ax).sum(1, keepdims=True) * ax; L = np.linalg.norm(q, axis=1); s = (q * h['n'][g]).sum(1) / np.maximum(L, 1e-6)
        face = (h['n'][g] * d).sum(1)      # 法線が光線と同じ向き＝裏の面。光線の側へ向け直されている時は、軸へ向く法線＝内側
        bad = (L > .15) & ((face > .05) | (s < -.35))
        for i in np.nonzero(bad)[0]: hits[int(h['inst'][g[i]])].append((*(p[i] - O), el, L[i], s[i], face[i], *d))
print(f'斜め24方向 {N} 本：内側の面が見えた部品 {len(hits)} 個'); 
for i, v in sorted(hits.items(), key=lambda t: -len(t[1])): v = np.array(v); print(nm[K[i]], '据えた所', (M[i][:, 3] - O).round(1), '本数', len(v), '見えた高さ', v[:, 1].min().round(1), '〜', v[:, 1].max().round(1), '例', v[len(v) // 2, :3].round(1), '仰角', sorted(set(v[:, 3].astype(int).tolist())), '軸から', v[:, 4].min().round(2), '〜', v[:, 4].max().round(2), '法線の外向き', np.median(v[:, 5]).round(2), '光線との向き', v[:, 6].max().round(2))
# 詰め：疑いのある本ごとに、海底も入れた場面で、まわり ±20cm を 1cm 刻みで撃ち直し、内側の面が続けて見える広さを測る（1本だけなら面の継ぎ目の計算誤差）
from scipy import ndimage as nd
ob2 = ob + [o for o in json.load(open(R_ + '/cache/s6.json'))['objects'] if 's6_seabed' in o['file']]; u_ = np.arange(-20, 21) * .01; big = []
Q = [(i, np.array(v)) for i, vs in hits.items() if 'ring_eave' not in nm[K[i]] for v in vs[:4]]; PP, DD = [], []
for i, v in Q: d = v[7:10]; r = np.cross(d, [0, 1, 0]); r /= np.linalg.norm(r); w = np.cross(r, d); A, B = np.meshgrid(u_, u_, indexing='ij'); PP.append(v[:3] + O - d * 170 + A.reshape(-1, 1) * r + B.reshape(-1, 1) * w); DD.append(np.broadcast_to(d, PP[-1].shape))
if Q:
    h = rays(ob2, np.concatenate(PP), np.concatenate(DD), tag='s4_ins')
    for j, (i, v) in enumerate(Q):
        sl = slice(j * 1681, (j + 1) * 1681); m = M[i]; ax = m[:, 1] / np.linalg.norm(m[:, 1]); q = h['p'][sl] - m[:, 3]; q -= (q @ ax)[:, None] * ax; s = (q * h['n'][sl]).sum(1) / np.maximum(np.linalg.norm(q, axis=1), 1e-6); b = ((h['t'][sl] > 0) & (h['inst'][sl] == i) & (s < -.35)).reshape(41, 41); L_, c = nd.label(b); wd = 2 * nd.distance_transform_edt(np.pad(b, 1)).max() if b.any() else 0; big.append((wd, int(b.sum()), nm[K[i]], v[:3].round(2)))
    big.sort(key=lambda t: -t[0]); print(f'詰め：{len(big)} 所のうち、内側の面が幅 3cm を超えて見える所 {sum(b[0] > 3 for b in big)}')
    for b in big[:12]: print('   幅 %.0fcm 点 %d' % b[:2], b[2], b[3])

"""B21 の検査：宮殿の旗と垂れ幕の全部について、布の網の辺が他の物を横切る数と、布から面までの近さを光線で測る。python3 world/s4_palace/check_cloth.py"""
import sys, os, json, re, collections; R_ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); [sys.path.insert(0, p) for p in (R_, R_ + '/forge')]
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from amp.scatter import rays
from kit import load
O = np.array([0, 8., -205]); J = json.load(open(R_ + '/cache/s4.json'))['objects']; S6 = [o for f in ('s6', 's5') if os.path.exists(R_ + f'/cache/{f}.json') for o in json.load(open(R_ + f'/cache/{f}.json'))['objects']]; nm = lambda o: os.path.basename(o['file']).replace('.tsg', ''); MT = lambda o: np.fromfile(o['insts'], np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4).astype(float) if 'insts' in o else np.eye(3, 4)[None]
F = [o for o in J if re.match(r's4_(flag|banner)\d', nm(o))]; ob = [o for o in J + S6 if not re.match(r's4_(flag|banner)\d', nm(o))]; cnt = np.cumsum([len(MT(o)) for o in ob]); tot = 0; near = 9.; Q, A, DD, LL = [], [], [], []
for o in F:
    D = load(nm(o)); P, I = D['P'].astype(float), D['I'].astype(int); _, f, v = np.unique(np.round(P, 4), axis=0, return_index=True, return_inverse=True); P, I = P[f], v.reshape(-1)[I]; _, l = connected_components(coo_matrix((np.ones(2 * len(I)), (np.r_[I[:, 0], I[:, 1]], np.r_[I[:, 1], I[:, 2]])), shape=(len(P),) * 2), directed=False); big = np.bincount(l).argmax(); ban = 'banner' in nm(o)
    keep = np.array([c == big or (ban and P[l == c, 2].min() > .02) for c in range(l.max() + 1)])      # 旗は布だけ（竿は頂飾りに挿さる）。垂れ幕は布・紋・横竿（壁へ入る腕木は除く）
    I = I[keep[l[I[:, 0]]]]; E = np.unique(np.sort(np.concatenate([I[:, :2], I[:, 1:], I[:, [2, 0]]]), 1), axis=0); c = np.unique(I[l[I[:, 0]] == big])
    for n, m in enumerate(MT(o)): X = P @ m[:, :3].T + m[:, 3]; z = m[:, 2] / np.linalg.norm(m[:, 2]); a, b = X[E[:, 0]], X[E[:, 1]]; L = np.linalg.norm(b - a, axis=1); k = L > 1e-6; Q.append((f'{nm(o)} {n} 付け根 {m[:, 3].round(1)}', k.sum(), len(c))); A += [a[k], X[c], X[c]]; DD += [(b - a)[k] / L[k, None], np.tile(z, (len(c), 1)), np.tile(-z, (len(c), 1))]; LL += [L[k], np.full(2 * len(c), 99.)]
h = rays(ob, np.concatenate(A), np.concatenate(DD), tag='s4_cloth'); LL = np.concatenate(LL); i = 0
for t, a, c in Q:
    x = h['t'][i:i + a]; k = (x > 1e-5) & (x < LL[i:i + a]); who = collections.Counter(nm(ob[j]) for j in np.searchsorted(cnt, h['inst'][i:i + a][k], side='right')); d = h['t'][i + a:i + a + 2 * c]; d = d[d > 0].min() if (d > 0).any() else 99.; near = min(near, d); tot += bool(k.any()); i += a + 2 * c; print('貫く' if k.any() else ' 良 ', t, f'辺の交差 {k.sum()}  前後の面まで {d:.2f}m', dict(who.most_common(4)) if k.any() else '')
print(f'旗と垂れ幕 {len(Q)} 枚：貫く物 {tot} 枚、前後の面までの最小 {near:.2f}m')

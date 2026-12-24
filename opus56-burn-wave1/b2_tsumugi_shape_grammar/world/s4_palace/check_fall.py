"""P1 の検査：段瀑の水の帯と真珠の筋の下端を、保存した現物から光線で測る。python3 world/s4_palace/check_fall.py
帯＝下端の 73 点（並びの分からない古い網は横 60 列の最下点）から真下の面（帯・真珠・草を除く）までの空き。筋＝下に続く真珠が無い粒の空き。10cm 超を「宙で終わる」と数える。帯の網の辺が岩を横切る数も数える"""
import sys, os, json, re, collections; R_ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); [sys.path.insert(0, p) for p in (R_, R_ + '/forge')]
import numpy as np
from scipy.spatial import cKDTree
from amp.scatter import rays
from kit import load
O = np.array([0, 8., -205]); J = json.load(open(R_ + '/cache/s4.json'))['objects']; S6 = json.load(open(R_ + '/cache/s6.json'))['objects']; nm = lambda o: os.path.basename(o['file']).replace('.tsg', ''); MT = lambda o: np.fromfile(o['insts'], np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4).astype(float) if 'insts' in o else np.eye(3, 4)[None]
F = [o for o in J if re.match(r's4_fall', nm(o))]; ob = [o for o in J if not re.match(r's4_(fall|pearl$|grass|kelp|foam|coral|anem|shell)', nm(o))] + [o for o in S6 if 'seabed' in nm(o) or '_rk_' in nm(o)]; cnt = np.cumsum([len(MT(o)) for o in ob])
def down(X, up=.45):
    """X の真上 up から落とし、X より下の面までの空き（面の下に沈んでいれば負）"""
    return rays(ob, X + [0, up, 0], np.tile([[0, -1., 0]], (len(X), 1)), tag='s4_fall')
END = np.load(R_ + '/cache/s4_fall_ends.npz')['E'] if os.path.exists(R_ + '/cache/s4_fall_ends.npz') else None; OFF = [0.]
buried = lambda X: np.where(rays(ob, X, np.tile([[0, 1., 0]], (len(X), 1)), tag='s4_fall')['t'] > 0, -1., 99.)      # 真下に面が無い時、上に海底があれば埋まっている
T, G, EA, EB, EO = [], [], [], [], []
for o in F:
    D = load(nm(o)); P, I = D['P'].astype(float), D['I'].astype(int); E = np.sort(np.concatenate([I[:, :2], I[:, 1:], I[:, [2, 0]]]), 1); E = np.unique(E, axis=0)
    for n, m in enumerate(MT(o)):
        X = P @ m[:, :3].T + m[:, 3]; G.append((nm(o), n, m[:, 3])); EA.append(X[E[:, 0]]); EB.append(X[E[:, 1]]); EO.append(np.full(len(E), len(G) - 1))
        if END is not None and nm(o).startswith('s4_fall') and int(nm(o)[7:]) < len(END): t = END[int(nm(o)[7:])]; OFF.append(cKDTree(X).query(t)[0].max()); T.append(t); continue      # 生成した時の下端 73 点（保存した網に載っているかも測る）
        X = P @ m[:, :3].T + m[:, 3]; u = P[:, 0]; b = np.clip(((u - u.min()) / np.ptp(u) * 60).astype(int), 0, 59); lo = []
        for c in range(1, 59): k = np.nonzero(b == c)[0]; lo.append(X[k[np.argmin(X[k, 1])]]) if len(k) else None
        T.append(np.array(lo))
A = np.concatenate(T); w = np.repeat(np.arange(len(T)), [len(t) for t in T]); h = down(A); gap = np.where(h['t'] < 0, buried(A), h['t'] - .45); air = np.array([(gap[w == i] > .10).mean() for i in range(len(T))]); mx = np.array([gap[w == i].max() for i in range(len(T))])
print(f'帯 {len(T)} 本：下端が宙で終わる列（空き 10cm 超）のある帯 {(air > 0).sum()} 本、列で {(gap > .10).sum()}/{len(gap)}、空きの最大 {gap.max():.2f}m')
for i in np.argsort(-mx)[:8 if '-v' in sys.argv else 3]: print('   ', G[i][0], G[i][1], '縁', (G[i][2]).round(1), f'宙の列 {air[i] * 100:.0f}% 最大 {mx[i]:.2f}m')
a, b = np.concatenate(EA), np.concatenate(EB); L = np.linalg.norm(b - a, axis=1); k = L > 1e-4; a, b, L, w = a[k], b[k], L[k], np.concatenate(EO)[k]; h = rays(ob, a, (b - a) / L[:, None], tag='s4_fall'); hit = (h['t'] > 1e-4) & (h['t'] < L); who = np.array([nm(ob[j]) for j in np.searchsorted(cnt, h['inst'][hit], side='right')]); rk = np.array([bool(re.search(r'ledge|rock|_rk_|seabed', x)) for x in who], bool); wh = w[hit]; bot = np.array([t[:, 1].max() for t in T]); land = h['p'][hit][:, 1] < bot[wh] + .50; print(f'保存した網と下端の点のずれ 最大 {max(OFF) * 100:.1f}cm；着水の所（下端から 50cm 以内）で岩・海底に触れる辺 {(rk & land).sum()}（着水の一部として除く）'); rk &= ~land
bad = collections.Counter((int(i), n) for i, n in zip(wh[rk], who[rk])); print(f'着水より上で岩・海底が帯の面を突き抜ける：帯 {len(set(wh[rk].tolist()))} 本、辺 {rk.sum()}'); [print('   ', G[i][0], G[i][1], '縁', G[i][2].round(1), n, c, '所', h['p'][hit][rk][(wh[rk] == i) & (who[rk] == n)].mean(0).round(1)) for (i, n), c in bad.most_common(40 if '-v' in sys.argv else 6)]; print('   ほかの物との交わり（水盤の縁など）', collections.Counter(who[~rk]).most_common(6))
Q = np.concatenate([MT(o) for o in J if nm(o) == 's4_pearl']); r = np.linalg.norm(Q[:, :, 0], axis=1); X = Q[:, :, 3]; C = np.array([g[2] for g in G]); k = (cKDTree(C).query(X)[0] < 8) & (r < .2); X, r = X[k], r[k]; nb = cKDTree(X).query_ball_point(X, .30); has = np.array([any(X[j, 1] < X[i, 1] - .03 for j in q) or (lambda d: len(d) > 1 and (d @ d.T).min() < 0)(X[[j for j in q if j != i]] - X[i]) for i, q in enumerate(nb)])      # 下に続くか、両側に続く粒は端でない
e = np.nonzero(~has)[0]; top = np.array([any(m != i and X[m, 1] < min(X[n, 1] - .03, X[i, 1]) for n in nb[i] if n != i for m in nb[n]) for i in e]); print('水盤の縁から始まる筋の上の端', top.sum(), '粒は除く'); e = e[~top]; h = down(X[e], .30); g = np.where(h['t'] < 0, buried(X[e]), h['t'] - .30 - r[e]); print(f'真珠の筋の下端 {len(e)} 粒：宙で終わる物（空き 10cm 超）{(g > .10).sum()}、最大 {g.max():.2f}m')
for i in np.argsort(-g)[:12 if '-v' in sys.argv else 4]: print('    粒', X[e[i]].round(1), '径', r[e[i]].round(2), '空き %.2f' % g[i], '近くの粒', len(nb[e[i]]) - 1)

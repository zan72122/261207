"""浮き・埋もれの検査：S6 の海底と自分の床の高低差、置いた物の底と床の差を光線で測る。"""
import os, sys; os.environ['S3_KEEP'] = '1'; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from plan import *
r = np.random.default_rng(0); u = r.uniform(5, 63, 6000); z = r.uniform(-90, 19, 6000); x = u + px(z); sea = 's6_seabed' if os.path.exists(path('s6_seabed')) else 'ground_base'; o = [dict(file=sea, mats=['sand', 'rock'])] if sea[0] == 's' else [dict(file=sea, mat='sand')]
h = drop(o, x, z)['p'][:, 1]; g = ground(x, z); d = h - g
for nm, m in (('段の庭 z>-50', z > -50), ('奥 z<-53', z < -53)): print(nm, '海底-ground()  中央', np.round(np.percentile(d[m], [0, 1, 5, 50, 95, 99, 100]), 3))
f = fh(x, z); m = (z < 17) & (z > -93) & (u > 7.4) & (u < 61) & (np.min([np.abs(u - uw(k, z)) for k in range(4)], 0) > .6); e = h - f; print("海底-自分の床", np.round(np.percentile(e[m], [1, 5, 50, 95, 99, 100]), 3), "突き出し率", (e[m] > 0).mean()); i = np.argsort(-e * m)[:12]; print(np.c_[u[i], z[i], e[i]].round(2))
# ---- 置いた物の浮き。主（床・岩・石・壁・木・鉢…）と客（株）に分け、主は低い点と床の差、客は根元の点から主だけへ光線を撃って測る
J = json.load(open(os.path.join(CACHE, 's3.json'))); GUEST = ('stag', 'fing', 'club', 'tab', 'brain', 'fan', 'rose', 'spo', 'par', 'ane', 'lily', 'rho', 'gra', 'mos', 'dai', 'bubA', 'bubB', 'puff', 'star', 'rib', 'peb', 'hed', 'top')
AIR = ('fish', 'pearl', 'bub'); host, G_, H_ = [], [], []
for q in J['objects']:
    n = os.path.basename(q['file'])[3:]; o = dict({a: c for a, c in q.items() if a in ('file', 'mat', 'mats')}, **({'insts': os.path.join(ROOT, q['insts'])} if 'insts' in q else {})); g_ = n.startswith(GUEST)
    if not g_ and not n.startswith(('fish', 'bub.', 'crab', 'herm', 'horse')): host.append(o)
    if 'insts' not in q or n.endswith('k') or n in ('bub', 'pearl') or n.startswith(('fish', 'puff')): continue  # puff は枝先の座標へ直接付けているので対象外
    D = load(os.path.basename(q['file']) if not (n.startswith('lily') and os.path.exists(path('s3_' + n + 'k'))) else 's3_' + n + 'k'); P = (D['P'] if 'P' in D else D['CP'][:, :3]).astype(float); M = np.fromfile(os.path.join(ROOT, q['insts']), np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4).astype(float); (G_ if g_ else H_).append((n, P, M))
if sea[0] == 's': host.append(dict(file=sea, mats=['sand', 'rock']))                                # 外縁の小株は隣の砂の上にも立つ
Ob, Ow = [], []
for n, P, M in G_:
    c = P[P[:, 1] < P[:, 1].min() + .05]; k = c[r.choice(len(c), min(6, len(c)), replace=False)]; k = np.concatenate([k, np.repeat(k[-1:], 6 - len(k), 0)]); X = np.einsum('nij,mj->nmi', M[:, :, :3], k) + M[:, None, :, 3]; up = norm(M[:, :, 1]); Ob.append((X.reshape(-1, 3), np.repeat(up, 6, 0))); Ow += [(n, *p.round(2), float(np.linalg.norm(m[:, 1]))) for p, m in zip(M[:, :, 3], M)]
for n, P, M in H_:
    X = np.einsum('nij,mj->nmi', M[:, :, :3], P[r.choice(len(P), min(700, len(P)), replace=False)]) + M[:, None, :, 3]; k = np.take_along_axis(X, np.argsort(X[..., 1], 1)[:, :6, None], 1); d = (k[..., 1] - fh(k[..., 0], k[..., 2])).min(1); w = np.nonzero(d > .02)[0]; print('主', n, len(M), '床より上', len(w), [(round(float(d[i]), 2), *M[i, :, 3].round(1)) for i in w[:3]]) if len(w) else None
O = np.concatenate([a for a, _ in Ob]); U = np.concatenate([a for _, a in Ob]); f = O[:, 1] - fhs(O[:, 0], O[:, 2]); down = rays(host, O + U * .002, -U)['t']; q2 = rays(host, O + [0, .002, 0], np.broadcast_to([0, -1., 0], O.shape)); q3 = rays(host, O + [0, .002, 0], np.broadcast_to([0, 1., 0], O.shape)); dn2 = q2['t']; upw = rays(host, O, U)['t']; inside = (q2['t'] > 0) & (q3['t'] > 0) & (q2['inst'] == q3['inst'])                                       # 上下が同じ一個の岩＝中に根がある
down, dn2 = np.where(down < 0, 9, down), np.where(dn2 < 0, 9, dn2); upw = np.where(upw < 0, 9, upw); g = np.where(f < .02, 0, np.minimum(np.minimum(down, dn2), np.where((upw < .35) | inside, 0, 9))).reshape(-1, 6); near, far = g.min(1), np.median(g, 1); print('客', len(near), '触れていない(根元のどの点も>2cm)', int((near > .02).sum()), '>5cm', int((near > .05).sum()), '片側が浮く(中央>8cm)', int((far > .08).sum())); bad = {}
HT = {n: (P, M) for n, P, M in H_ if n.startswith(('roc', 'stone'))}; KT = {}; Ox = O.reshape(-1, 6, 3)
def inside_rock(X):
    """光線で決まらなかった株の再判定：近い岩の網への最短距離と法線で、中にあるか・触れているかを見る"""
    for n, (P, M) in HT.items():
        if n not in KT: d = load('s3_' + n); q = d['P'].astype(float); KT[n] = (cKDTree(q), q, normals(q, d['I']))
        t, q, N = KT[n]
        for j in np.argsort(np.linalg.norm(M[:, :, 3] - X.mean(0), axis=1))[:5]:
            L = (X - M[j][:, 3]) @ np.linalg.inv(M[j][:, :3]).T; d, h = t.query(L)
            if ((((L - q[h]) * N[h]).sum(1) < 0) | (d * np.linalg.norm(M[j][:, 1]) < .02)).any(): return True
    return False
left = 0
for i, (w, a, m) in enumerate(zip(Ow, near, far)):
    if a > .02 and not inside_rock(Ox[i]): left += 1; bad.setdefault(w[0], []).append((round(float(a), 2), *w[1:4]))
print('再判定のあと残った浮き', left); [print(' ', n, len(v), [tuple(float(c) for c in q) for q in v[:4]]) for n, v in sorted(bad.items(), key=lambda t: -len(t[1]))]

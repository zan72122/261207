"""浮き・埋もれの検査：S6 の海底と自分の床の高低差、置いた物の底と床の差を光線で測る。"""
import os, sys; os.environ['S3_KEEP'] = '1'; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from plan import *
r = np.random.default_rng(0); u = r.uniform(5, 63, 6000); z = r.uniform(-90, 19, 6000); x = u + px(z); sea = 's6_seabed' if os.path.exists(path('s6_seabed')) else 'ground_base'; o = [dict(file=sea, mats=['sand', 'rock'])] if sea[0] == 's' else [dict(file=sea, mat='sand')]
h = drop(o, x, z)['p'][:, 1]; g = ground(x, z); d = h - g
for nm, m in (('段の庭 z>-50', z > -50), ('奥 z<-53', z < -53)): print(nm, '海底-ground()  中央', np.round(np.percentile(d[m], [0, 1, 5, 50, 95, 99, 100]), 3))
f = fh(x, z); m = (z < 17) & (z > -93) & (u > 7.4) & (u < 61) & (np.min([np.abs(u - uw(k, z)) for k in range(4)], 0) > .6); e = h - f; print("海底-自分の床", np.round(np.percentile(e[m], [1, 5, 50, 95, 99, 100]), 3), "突き出し率", (e[m] > 0).mean()); i = np.argsort(-e * m)[:12]; print(np.c_[u[i], z[i], e[i]].round(2))
# ---- 置いた物の浮き：各インスタンスの低い点が、床より下か、すぐ下（または脇）に他の面があるか
J = json.load(open(os.path.join(CACHE, 's3.json'))); bad = {}; tot = 0; O, W_ = [], []
for q in J['objects']:
    n = os.path.basename(q['file'])[3:]
    if 'insts' not in q or n.startswith(('fish', 'bub', 'pearl', 'treeAk')) or (n.endswith('k') and n[:-1] in REG) : continue
    D = load(os.path.basename(q['file'])); P = (D['P'] if 'P' in D else D['CP'][:, :3]).astype(float); P = P[r.choice(len(P), min(500, len(P)), replace=False)]; M = np.fromfile(os.path.join(ROOT, q['insts']), np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4).astype(float); X = np.einsum('nij,mj->nmi', M[:, :, :3], P) + M[:, None, :, 3]; i = np.argsort(X[..., 1], 1)[:, :3]; L = np.take_along_axis(X, i[..., None], 1); f = fh(L[..., 0], L[..., 2]); g = ground(L[..., 0], L[..., 2]); up = (L[..., 1] - np.maximum(f, g)).min(1); m = up > .02; tot += len(M)
    for a in np.nonzero(m)[0]: O.append(L[a]); W_.append((n, up[a], M[a, :, 3]))
O = np.array(O); print('置いた物', tot, '床に触れていない物', len(O))
ob = [dict({a: c for a, c in q.items() if a in ('file', 'mat', 'mats')}, **({'insts': os.path.join(ROOT, q['insts'])} if 'insts' in q else {})) for q in J['objects']]
ds = np.concatenate([norm(np.array([[0, -1, 0], [.8, -.6, 0], [-.8, -.6, 0], [0, -.6, .8], [0, -.6, -.8], [0, 1., 0]]))]); g = np.full((len(O), 3 * len(ds)), 9.0)
for j, d in enumerate(ds):
    h = rays(ob, O.reshape(-1, 3) + d * .002, np.broadcast_to(d, (len(O) * 3, 3)))['t'].reshape(-1, 3); g[:, j * 3:j * 3 + 3] = np.where(h < 0, 9, h)
gap = g.min(1); k = gap > .08
for (n, u_, p), w, z_ in zip(W_, k, gap):
    if w: bad.setdefault(n, []).append((round(u_, 2), round(float(z_), 2), *p.round(2)))
print('浮きの疑い', int(k.sum())); [print(' ', n, len(v), v[:4]) for n, v in sorted(bad.items(), key=lambda t: -len(t[1]))]

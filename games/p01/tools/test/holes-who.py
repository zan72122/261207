"""holes.mjs の結果を、その面を作った temple.py の行に結びつける。python tools/test/holes-who.py <holes のログの接頭辞>"""
import sys, json, inspect, numpy as np, glob; sys.path.insert(0, 'tools/world'); import grid; from scipy.spatial import cKDTree
_g = grid.World.grid
def g(s, *a, **k):
    f = inspect.stack(); src = [q for q in f if q.filename.endswith(('temple.py', 'decor.py'))]; via = [q.function for q in f[1:4] if q.filename.endswith('grid.py')]; r = _g(s, *a, **k); s.patches[-1]['src'] = (src[0].lineno if src else 0, '/'.join(via)); return r
grid.World.grid = g; import temple; W = temple.W
if not W.patches:
    for n in ('court', 'hall', 'deep', 'sanct', 'terrain'): getattr(temple, n)()
C = []; I = []
for i, p in enumerate(W.patches):
    P = p['P']; n = 4
    for a in np.linspace(0, 1, n+1):
        for b in np.linspace(0, 1, n+1): pass
    q = [(P[:-1, :-1]*(1-a)*(1-b)+P[1:, :-1]*a*(1-b)+P[:-1, 1:]*(1-a)*b+P[1:, 1:]*a*b).reshape(-1, 3) for a in (.12, .37, .63, .88) for b in (.12, .37, .63, .88)]; q = np.concatenate(q); C.append(q); I.append(np.full(len(q), i))
T = cKDTree(np.concatenate(C)); I = np.concatenate(I); D = {}
for f in glob.glob(sys.argv[1]+'?.log'):
    for l in open(f):
        if l[0] != '[': continue
        n, x, y, z, d, c = json.loads(l); e, j = T.query([x, y, z]); p = W.patches[I[j]]; k = (p['area'],)+p['src']+(p['mat'],); v = D.setdefault(k, [0, 0, None, 1e9, None]); v[0] += n; v[1] += 1
        if d < v[3]: v[2] = (x, y, z); v[3] = d; v[4] = c
for k, v in sorted(D.items(), key=lambda q: -q[1][0]): print(k, 'px', v[0], 'n', v[1], 'near', v[2], 'd', v[3], 'from', v[4])

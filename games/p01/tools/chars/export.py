"""姫と生きものを書き出す：python export.py <raw> <chars_meta.json> [fine]"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, princess as P, creatures as K
R, META = sys.argv[1], sys.argv[2]; os.makedirs(R, exist_ok=True); out = []; O = np.array([0, P.FOOT, 0])
def emit(name, V, N, T, **a):
    q = np.linalg.norm(np.cross(V[T[:, 1]]-V[T[:, 0]], V[T[:, 2]]-V[T[:, 0]]), axis=1); T = T[q > 1e-10]; used = np.unique(T); mp = np.zeros(len(V), int); mp[used] = np.arange(len(used)); T = mp[T]; b = [T.astype(np.uint32).tobytes()]; d = dict(name=name, nv=len(used), nt=len(T), attrs={}, kind='char')
    for k, x in dict(position=V, normal=N, **a).items():
        if x is None: continue
        q = np.asarray(x)[used].astype(np.float32); d['attrs'][k] = q.shape[1]; b.append(q.tobytes())
    open(f'{R}/{name}.raw', 'wb').write(b''.join(b)); out.append(d)
D = P.build('fine' in sys.argv)
def merge(ks, keys):
    V, N, T, n = [], [], [], 0; e = {k: [] for k in keys}; si, sw = [], []
    for k in ks:
        d = D[k]; m = len(d['V']); V.append((d['V']+O)*.01); N.append(d['N']); T.append(np.asarray(d['T'])+n); n += m; si.append(d['skin'][0]); sw.append(d['skin'][1])
        for q in keys: e[q].append(dict(color=lambda: d['C'], aux=lambda: d['X'], uv=lambda: d.get('U', np.zeros((m, 2))), m0=lambda: d['M'][0]*.01, m1=lambda: d['M'][1]*.01, m2=lambda: d['M'][2]*.01)[q]())
    return dict(V=np.concatenate(V), N=np.concatenate(N), T=np.concatenate(T), **{k: np.concatenate(v) for k, v in e.items()}, skinIndex=np.concatenate(si), skinWeight=np.concatenate(sw))
emit('pr_head', **merge(['head'], ['color', 'm0', 'm1', 'm2'])); emit('pr_lash', **merge(['lash'], ['color', 'm0', 'm1', 'm2'])); emit('pr_skin', **merge(['body', 'handL', 'handR'], ['color'])); emit('pr_hair', **merge(['hair'], ['color', 'uv', 'aux'])); emit('pr_dress', **merge(['dress', 'shoe'], ['color', 'uv'])); emit('pr_jewel', **merge(['jewel'], ['color'])); emit('pr_eyes', **merge(['eyes'], ['uv', 'aux'])); emit('pr_mouth', **merge(['mouth'], ['color']))
for k, d in K.all_().items(): emit('cr_'+k, d['V'], d['N'], d['T'], color=d['C'], aux=d.get('X'))
def strand(n=24):   # 首かざり：集めた真珠がのる場所。胸もとの面のすぐ外をたどる
    V = np.concatenate([(D[k]['V']+O)*.01 for k in ('body', 'dress')]); c = np.array([0, -.016]); q = np.linspace(-1.30, 1.30, n); y = .842-.062*np.cos(q*.92)**1.3; r = []
    a = np.arctan2(V[:, 0], V[:, 2]-c[1]); rr = np.hypot(V[:, 0], V[:, 2]-c[1])
    for qi, yi in zip(q, y): m = (np.abs(V[:, 1]-yi) < .010) & (np.abs(a-qi) < .16) & (rr < .085); r.append(rr[m].max() if m.any() else np.nan)
    r = np.array(r); r = np.where(np.isnan(r), np.nanmean(r), r); r = np.convolve(np.pad(r, 2, 'edge'), [.1, .2, .4, .2, .1], 'valid'); r = np.maximum(r, .03)+.0045
    return [[round(float(v), 5) for v in p] for p in np.stack([np.sin(q)*r, y, np.cos(q)*r+c[1]], 1)]
json.dump(out, open(f'{R}/chars.json', 'w')); json.dump(dict(bones=[dict(n=b[0], p=-1 if b[1] is None else P.BI[b[1]], q=[round((c+o)*.01, 5) for c, o in zip(b[2], O)]) for b in P.BONES], eye=[round(float(c)*.01, 5) for c in (P.HP+(P.EYE-P.HP)*P.HS+O)], er=P.ER*P.HS*.01, strand=strand()), open(META, 'w')); print(sum(d['nt'] for d in out), 'tris')

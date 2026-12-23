"""部品の覗き窓（網・玉・糸をまとめて）：python3 world/s2_corridor/peek.py 区画札 列数 部品名... [--yaw 25 --el 14 --w 1400 --h 800 --out 名前]。部品は cache/<札>__<名>.ins を持つ配置済みの物から探す"""
import sys, os, json, argparse; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))); sys.path.insert(0, 'world')
from world.scene import *
a = argparse.ArgumentParser(); a.add_argument('s'); a.add_argument('cols', type=int); a.add_argument('n', nargs='+'); a.add_argument('--yaw', type=float, default=25); a.add_argument('--el', type=float, default=14); a.add_argument('--w', type=int, default=1400); a.add_argument('--h', type=int, default=800); a.add_argument('--spp', type=int, default=8); a.add_argument('--out', default='s2_peek'); a = a.parse_args()
J = json.load(open(os.path.join(CACHE, a.s + '.json'))); M = {**WM, **J['mats']}; ob = []; x = 0.; R = []; L = []
for n in a.n:
    q = [o for o in J['objects'] if os.path.basename(o.get('insts', '')) == f'{a.s}__{n}.ins']; lo, hi = np.full(3, 1e9), np.full(3, -1e9)
    if not q: print('無い', n); continue
    for o in q: d = load(o['file']); P = d['P'] if 'P' in d else d['CP'][:, :3]; r = 0 if 'P' in d else d['CP'][:, 3:]; lo = np.minimum(lo, (P - r).min(0)); hi = np.maximum(hi, (P + r).max(0))
    L.append((n, q, lo, hi)); print(n, np.round(lo, 2), np.round(hi, 2))
c = a.cols; rows = [L[i:i + c] for i in range(0, len(L), c)]; y = 0.; W = 0
for r in rows[::-1]:
    s = 2.2; h = max((l[3] - l[2])[1] / max((l[3] - l[2]).max(), 1e-6) * 2 for l in r); mesh(f's2_pk{len(ob)}', *box(c * s * 1.02, .1, 2.4, .02)); ob.append(dict(file=f's2_pk{len(ob)}', mat='sand', insts=insts(f's2_pk{len(ob)}', [TRS([0, y - .1, 0])], [lch(.84, .03, 50)])))
    for i, (n, q, lo, hi) in enumerate(r):
        k = 2.0 / max(hi - lo); T = TRS([(i - (len(r) - 1) / 2) * s, y, 0], a.yaw) ; T = mul(T, np.c_[np.eye(3) * k, -np.array([(lo + hi)[0] / 2, lo[1], (lo + hi)[2] / 2]) * k]); I = insts(f's2_pkI_{n}', [T]); ob += [{**{kk: v for kk, v in o.items() if kk in ('file', 'mat', 'mats')}, 'insts': I} for o in q]
    y += max(h, 1) + .35
W = c * 2.2; H = y; D = max(W / a.w * a.h, H) / 2 / np.tan(np.radians(11)) * 1.04; e = np.radians(a.el); t = np.array([0, H / 2 - .1, 0]); p = t + D * np.array([0, np.sin(e), np.cos(e)])
r = render(dict(objects=ob, materials=M, lights=LIGHTS, env=ENV, cam=cam(p, t, 22), depth=24, clamp=8., ao=1.), a.out, a.w, a.h, a.spp, threads=2); f = os.path.join(OUT, a.out + '.png'); save(develop(bloom(denoise(r))), f); print(f)

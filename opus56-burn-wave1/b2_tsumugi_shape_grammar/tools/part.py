"""部品の覗き窓：python3 tools/part.py <部品ファイル名[:物質]> [...] [--yaw 30 --el 12 --fov 24 --zoom 1 --at x,y,z --w 700 --h 700 --spp 12 --clay --out 名前]
 cache/<名前>.tsg を原点に置いて、寸法に合わせて自動で画角を決める。区画の json にある部品なら物質は自動で分かる。複数並べると横に並ぶ。"""
import sys, os, argparse, glob, json; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.join(sys.path[0], 'world'))
from world.scene import *
a = argparse.ArgumentParser(); a.add_argument('files', nargs='+'); a.add_argument('--yaw', type=float, default=30); a.add_argument('--el', type=float, default=12); a.add_argument('--fov', type=float, default=24); a.add_argument('--zoom', type=float, default=1); a.add_argument('--at'); a.add_argument('--w', type=int, default=700); a.add_argument('--h', type=int, default=700); a.add_argument('--spp', type=int, default=12); a.add_argument('--clay', action='store_true'); a.add_argument('--ev', type=float, default=0); a.add_argument('--out'); a = a.parse_args()
know = {}; M = dict(WM)
for f in glob.glob(os.path.join(CACHE, '*.json')):
    J = json.load(open(f))
    if not isinstance(J, dict) or 'objects' not in J: continue
    M.update(J.get('mats', {}))
    for o in J['objects']: know[os.path.basename(o['file'])] = {k: v for k, v in o.items() if k in ('mat', 'mats')}
obs, x, lo, hi = [], 0.0, [], []
for q in a.files:
    n, _, m = q.partition(':'); d = load(n); P = d['P'] if 'P' in d else d['CP'][:, :3]; l, h = P.min(0), P.max(0); c = (l + h) / 2; o = dict(file=n, **(dict(mats=m.split('+')) if '+' in m else dict(mat=m) if m else know.get(n, dict(mat='pearl')))); x += (h[0] - l[0]) / 2
    obs.append({**o, 'insts': insts('part_' + n, [TRS([x - c[0], -l[1], -c[2]])])}); lo.append([x - (h[0] - l[0]) / 2, 0, l[2] - c[2]]); hi.append([x + (h[0] - l[0]) / 2, h[1] - l[1], h[2] - c[2]]); x += (h[0] - l[0]) / 2 * 1.15; print(n, '寸法', np.round(h - l, 3), '底', round(float(l[1]), 3), '実体', len(d['I']) if 'I' in d else len(P))
lo, hi = np.min(lo, 0), np.max(hi, 0); c = (lo + hi) / 2 if not a.at else np.array([float(v) for v in a.at.split(',')]); r = np.linalg.norm(hi - lo) / 2; D = r / np.sin(np.radians(a.fov / 2)) / 1.0; e, y = np.radians(a.el), np.radians(a.yaw); p = c + D * np.array([np.sin(y) * np.cos(e), np.sin(e), np.cos(y) * np.cos(e)]); p[1] = max(p[1], .02 * r)
g = max(r * 30, 5); mesh('part_floor', np.array([[-g, 0, -g], [-g, 0, g], [g, 0, g], [g, 0, -g]]) + [c[0], 0, 0], np.array([[0, 1, 2], [0, 2, 3]]), C=lch(np.full(4, .80), .035, 48)); obs.append(dict(file='part_floor', mat='sand')); M['sand'] = dict(M['sand'], glint=0)
sc = dict(objects=obs, materials=M, lights=LIGHTS, env=ENV, cam=cam(p, c, a.fov / a.zoom), depth=24, clamp=8., ao=r * .3); n = a.out or 'part_' + a.files[0].partition(':')[0]; r = render(sc, n, a.w, a.h, a.spp, mode='clay' if a.clay else '', threads=2); f = os.path.join(OUT, n + '.png'); save(srgb(r[..., :3]) if a.clay else develop(bloom(denoise(r)), ev=a.ev), f); print(f)

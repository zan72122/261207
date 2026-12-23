"""部品の見本帳：python3 world/s3_garden/look.py 名前,名前,... [列数] [出力名] [拡大]  — 部品を格子に並べて描く"""
import os, sys; os.environ['S3_KEEP'] = '1'; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from world.scene import *
from species import S3M
N = sys.argv[1].split(','); nc = int(sys.argv[2]) if len(sys.argv) > 2 else 4; nm = sys.argv[3] if len(sys.argv) > 3 else 's3_look'; zoom = float(sys.argv[4]) if len(sys.argv) > 4 else 1; ya = float(sys.argv[5]) if len(sys.argv) > 5 else 25; el = float(sys.argv[6]) if len(sys.argv) > 6 else 22
Q = []
for n in N:
    s = json.load(open(path('s3_' + n) + '.k')); lo, hi = [], []
    for q in s: d = load(q['file']); P = d['P'] if 'P' in d else d['CP'][:, :3]; lo.append(P.min(0)); hi.append(P.max(0))
    Q.append((n, s, np.min(lo, 0), np.max(hi, 0)))
c = 1.3; obs = []; R = rot([0, 1, 0], ya); u, v = np.array([1., 0, 0]), np.array([0, 0, 1.]); nr = int(np.ceil(len(Q) / nc))
for i, (n, s, lo, hi) in enumerate(Q):
    k = 1.0 / max((hi - lo).max(), 1e-3); p = R @ np.array([(i % nc - (nc - 1) / 2) * c, 0, (i // nc - (nr - 1) / 2) * c * 1.25]); m = (lo + hi) / 2; A = np.eye(3) * k; t = p - A @ np.array([m[0], max(lo[1], -.02 / k), m[2]]); f = insts('s3_look_%d' % i, [np.c_[A, t]])
    for q in s: obs.append(dict({a: b for a, b in q.items() if a in ('file', 'mat', 'mats')}, insts=f))
g = 40; mesh('s3_look_floor', np.array([[-g, 0, -g], [-g, 0, g], [g, 0, g], [g, 0, -g.__float__()]]), np.array([[0, 1, 2], [0, 2, 3]]), C=lch(np.full(4, .80), .035, 48)); obs.append(dict(file='s3_look_floor', mat='sand')); M = {**WM, **S3M}; M['sand'] = dict(M['sand'], glint=0)
D = 30.; e = np.radians(el); d = R @ np.array([0, np.sin(e), np.cos(e)]); W = nc * c; H = nr * c * 1.25 * np.sin(e) + 1.0 * np.cos(e) + .1; w, h = 1400, int(1400 * H / W); fov = np.degrees(2 * np.arctan(H / 2 / D)) / zoom
sc = dict(objects=obs, materials=M, lights=LIGHTS, env=ENV, cam=cam([0, .42, 0] + d * D, [0, .42, 0], fov), depth=24, clamp=8., ao=1.); r = render(sc, nm, w, h, 10, threads=2); save(develop(bloom(denoise(r))), os.path.join(OUT, nm + '.png'))

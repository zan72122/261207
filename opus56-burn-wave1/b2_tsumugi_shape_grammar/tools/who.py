"""これは誰の物か：python3 tools/who.py <px,py,pz,lx,ly,lz,fov> <u,v> [...]   画面の位置 (0..1, 左上が原点) に写る物の 区画・ファイル・世界座標・物質 を答える。--ar 横/縦（既定1.6）"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.join(sys.path[0], 'world'))
from world.scene import *
a = sys.argv[1:]; ar = 1.6
if '--ar' in a: i = a.index('--ar'); ar = float(a[i + 1]); del a[i:i + 2]
v = [float(x) for x in a[0].split(',')] if ',' in a[0] else [*CAMS[a[0]]['pos'], *CAMS[a[0]]['look'], CAMS[a[0]]['fov']]; o = np.array(v[:3]); f = norm(np.array(v[3:6]) - o); r = norm(np.cross(f, [0, 1, 0])); u = np.cross(r, f); t = np.tan(np.radians(v[6] / 2)); q = np.array([[float(x) for x in s.split(',')] for s in a[1:]])
D = norm(f + r * ((2 * q[:, :1] - 1) * t * ar) + u * ((1 - 2 * q[:, 1:]) * t)); S = scene(None, princess='none')['objects']; h = rays(S, np.broadcast_to(o, D.shape).copy(), D, tag='who'); n = [len(np.fromfile(x['insts'], np.float32)) // 15 if 'insts' in x else 1 for x in S]; e = np.cumsum(n)
for k in range(len(D)):
    if h['t'][k] < 0: print(a[1 + k], '空'); continue
    i = int(np.searchsorted(e, h['inst'][k], side='right')); print(a[1 + k], os.path.basename(S[i]['file']), '個体', h['inst'][k] - (e[i] - n[i]), '/', n[i], '位置', h['p'][k].round(2), '法線', h['n'][k].round(2), h['m'][k], f"距離 {h['t'][k]:.1f}m")

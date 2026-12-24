"""納品8画角の画素あたり実寸。画面の代表点から地形・水面へ光線を飛ばした距離と、主な被写体までの距離から計算する。 python -m core.pixel_scale"""
import numpy as np, math
from core import terrain as TR
from render.shots import SHOTS, PRINCESS
T = TR.load(); Z = lambda z, x, y: float(T.height(x, y)) + float(z[1:] or 0) if isinstance(z, str) else z
SUB = {'full': [('姫', (-1.3, -38.2, 1)), ('月の楼閣', (-17, 27, 12)), ('砂の都の頂', (163, 1245, 110))], 'nohero': [('対岸の石段', (2, 8, 1)), ('砂の都の頂', (163, 1245, 110))], 'princess': [('姫', (-1.3, -38.2, 1))], 'face': [('顔', (-1.12, -38.29, 1.53))], 'mid': [('月の楼閣', (-17, 27, 12)), ('朝の門', (3, 20, 4))], 'far': [('砂の都の頂', (163, 1245, 110)), ('都の大門', (150, 1150, 40))], 'aerial': [('月の泉', (0, 0, 0)), ('砂の都', (163, 1245, 60))], 'material': [('敷物と灯り', (9, -33.5, .3))]}
fmt = lambda m: f'{m*1000:.2f} mm' if m < .01 else f'{m*100:.1f} cm' if m < 1 else f'{m:.2f} m'
print('| 画角 | 画素数 | 水平画角 | 画面下端の地面 | 主な被写体（距離 → 1画素の実寸） |\n|---|---|---|---|---|')
for n, s in SHOTS.items():
    p = np.array([*s['pos'][:2], Z(s['pos'][2], *s['pos'][:2])]); a = np.array([*s['at'][:2], Z(s['at'][2], *s['at'][:2])]); f = (a - p) / np.linalg.norm(a - p); r = np.cross(f, [0, 0, 1]); r /= np.linalg.norm(r); u = np.cross(r, f); W, H = s['res']; k = math.tan(math.radians(s['fov'] / 2)); px = 2 * k / W  # 距離1mでの1画素
    d = f - u * k * H / W; t = np.geomspace(.3, 3000, 6000); q = p + d * t[:, None]; h = np.maximum(T.height(q[:, 0], q[:, 1]), 0); i = np.argmax(q[:, 2] < h); L = t[i] * 1.  # 光軸方向の距離
    print(f"| {n} | {W}×{H} | {s['fov']}° | {L:.1f} m → {fmt(L*px)} | " + '、'.join(f'{m}（{np.dot(np.array(c)-p, f):.1f} m → {fmt(np.dot(np.array(c)-p, f)*px)}）' for m, c in SUB[n]) + ' |')

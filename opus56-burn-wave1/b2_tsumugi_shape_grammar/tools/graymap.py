"""灰色地図：どこが灰に寄っているか（OKLCH の彩度 C が低い所）を地図にし、誰の物かを名指しして、物の側の色を直す手掛かりにする。
python3 tools/graymap.py <画像.png> <カメラ名> [しきい値 .012] [--no-who]   → out/gray_<名>.png と持ち主の表"""
import sys, os, subprocess; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.join(sys.path[0], 'forge'))
from kit import *
from PIL import Image
from scipy.ndimage import uniform_filter
M1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]]); M2 = np.array([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .7827717662, -.8086757660]])
def lchmap(a): s = a / 255.; l = np.where(s <= .04045, s / 12.92, ((s + .055) / 1.055) ** 2.4); q = np.cbrt(l @ M1.T) @ M2.T; return q[..., 0], np.hypot(q[..., 1], q[..., 2]), np.degrees(np.arctan2(q[..., 2], q[..., 1])) % 360
if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if x != '--no-who']; im = np.asarray(Image.open(a[0]).convert('RGB')).astype(float); th = float(a[2]) if len(a) > 2 else .012; L, C, H = lchmap(im); h, w = C.shape; g = C < th
    print(f'{os.path.basename(a[0])} {w}x{h}  灰寄り(C<{th}) {g.mean() * 100:.2f}%  C の中央 {np.median(C):.3f}  p5 {np.percentile(C, 5):.3f}  最小 {C.min():.4f}')
    o = np.clip(im * .35 + 40, 0, 255); o[g] = [255, 70, 40]; n = os.path.splitext(os.path.basename(a[0]))[0]; Image.fromarray(o.astype(np.uint8)).resize((w // 2, h // 2)).save(os.path.join(OUT, f'gray_{n}.png'))
    d = uniform_filter(g.astype(np.float32), max(9, w // 60)); P = []; r = w // 25
    for _ in range(12):
        i, j = np.unravel_index(d.argmax(), d.shape)
        if d[i, j] < .10: break
        ys, xs = np.nonzero(g[max(0, i - r // 3):i + r // 3 + 1, max(0, j - r // 3):j + r // 3 + 1]); k = len(ys) // 2
        if len(ys): P.append(((xs[k] + max(0, j - r // 3) + .5) / w, (ys[k] + max(0, i - r // 3) + .5) / h, d[i, j]))
        d[max(0, i - r):i + r, max(0, j - r):j + r] = 0
    if P and '--no-who' not in sys.argv: print(subprocess.run([sys.executable, os.path.join(ROOT, 'tools/who.py'), a[1], *[f'{u:.4f},{v:.4f}' for u, v, _ in P], '--ar', str(w / h)], capture_output=True, text=True).stdout)

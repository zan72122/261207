"""textures.py SRC DST [what] [quality] — 焼いた光を絵（WebP）にする。what: p=頁, f=遠景, s=空, e=環境"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rawio import *
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
S, D = sys.argv[1], sys.argv[2]; what = sys.argv[3] if len(sys.argv) > 3 else 'pfse'; Q = int(sys.argv[4]) if len(sys.argv) > 4 else 86
def save(e, fn, q): Image.fromarray(to8(e)).save(f'{D}/{fn}', quality=q, method=4); print(fn, os.path.getsize(f'{D}/{fn}') // 1024, 'KB', flush=True)
jobs = []
if 'p' in what:
    n = int(open(S + '/pages.txt').read().split()[0])
    for k in range(n):
        fn = f'{S}/page{k}.raw'
        if os.path.exists(fn): jobs.append(lambda fn=fn, k=k: save(enc(raw(fn)), f'page{k}.webp', Q))
if 'f' in what:
    for k in (0, 1):
        def far(k=k):
            c = raw(f'{S}/far{k}.raw'); h = c.shape[0] // 4 * 4; save(enc(c[:h]), f'far{k}.webp', Q)
        jobs.append(far)
def calm(e):
    """地平に近い雲には、光を刻んで計算した時の細かい筋が残る。輪郭を保ったまま（案内つき平滑化）、低い空ほど強くならす。"""
    def box(a, r):
        for ax in (0, 1):
            p = np.concatenate([np.repeat(a[:1], r + 1, 0), a, np.repeat(a[-1:], r, 0)], 0) if ax == 0 else np.concatenate([a[:, -r - 1:], a, a[:, :r]], 1); c = np.cumsum(p, ax, dtype=np.float64); n = 2 * r + 1
            a = ((c[n:] - c[:-n]) if ax == 0 else (c[:, n:] - c[:, :-n])) / n
        return a
    e = e.astype(np.float64); o = e; w = np.clip((np.arange(e.shape[0]) - 640) / 200, 0, 1)[:, None, None]
    for r, ep in ((2, .0011), (3, .0004)):
        g = o.mean(2, keepdims=True); mg = box(g, r); v = box(g * g, r) - mg * mg; mo = box(o, r); k = (box(g * o, r) - mg * mo) / (v + ep); b = mo - k * mg; o = box(k, r) * g + box(b, r)
    return (e * (1 - w) + o * w).astype(np.float32)
if 's' in what: jobs.append(lambda: save(calm(enc(raw(S + '/sky.raw'))), 'sky.webp', 90))
if 'e' in what:
    def env():
        c = raw(S + '/env.raw'); c = np.minimum(c, 30); h, w, _ = c.shape; c = c.reshape(h // 2, 2, w // 2, 2, 3).mean((1, 3)); c = np.roll(c, w // 4, 1)[::-1]; save(enc(c), 'env.webp', 92)
    jobs.append(env)
with ThreadPoolExecutor(2) as ex: [f.result() for f in [ex.submit(j) for j in jobs]]

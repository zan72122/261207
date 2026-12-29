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
if 's' in what: jobs.append(lambda: save(enc(raw(S + '/sky.raw')), 'sky.webp', 88))
if 'e' in what:
    def env():
        c = raw(S + '/env.raw'); c = np.minimum(c, 30); h, w, _ = c.shape; c = c.reshape(h // 2, 2, w // 2, 2, 3).mean((1, 3)); c = np.roll(c, w // 4, 1)[::-1]; save(enc(c), 'env.webp', 92)
    jobs.append(env)
with ThreadPoolExecutor(2) as ex: [f.result() for f in [ex.submit(j) for j in jobs]]

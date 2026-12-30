"""matgen の PNG を配信用の webp にする。python textures.py MATDIR OUT"""
import sys, os
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
M, O = sys.argv[1], sys.argv[2]; os.makedirs(O, exist_ok=True)
BIG = 'cobble flags lane meadow tilth limewash rubble ashlar'.split(); SMALL = 'cliff weathered beam deal painted clay straw canvas iron crust pebbles'.split()
def color(n):
    im = Image.open(f'{M}/{n}_c.png')
    if n != 'rubble': return im.convert('RGB')
    a = np.asarray(im).astype(float) / 255; h = a[..., 3]; lo, hi = np.percentile(h, [4, 34]); m = np.clip((hi - h) / (hi - lo), 0, 1)[..., None] ** .8; c = a[..., :3]; g = c.mean(-1, keepdims=True)  # 目地は石灰のしっくい。暗い線にしない
    c = c * (1 - m) + m * (np.array([.56, .52, .45]) * (.72 + .28 * np.clip(g / max(g.mean(), .01), 0, 1.4))); return Image.fromarray((np.clip(c, 0, 1) * 255).astype('u1'))
def one(a):
    n, big = a; s = 1024 if big else 512; q = 80 if big else 82
    color(n).resize((s, s), Image.LANCZOS).save(f'{O}/{n}_c.webp', quality=q, method=6, use_sharp_yuv=True); Image.open(f'{M}/{n}_n.png').convert('RGB').resize((s, s), Image.LANCZOS).save(f'{O}/{n}_n.webp', quality=q + 4, method=6, use_sharp_yuv=True)
def hgt(_): Image.merge('RGB', [Image.open(f'{M}/{n}_c.png').getchannel('A').resize((512, 512), Image.LANCZOS) for n in ('cobble', 'lane', 'tilth')]).save(f'{O}/height.webp', quality=88, method=6)
if __name__ == '__main__':
    with ProcessPoolExecutor() as p: list(p.map(one, [(n, True) for n in BIG] + [(n, False) for n in SMALL])); hgt(0)
    print(sum(os.path.getsize(f'{O}/{f}') for f in os.listdir(O)) >> 10, 'KB')

"""matgen の PNG を配信用の webp にする。python textures.py MATDIR OUT"""
import sys, os
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
M, O = sys.argv[1], sys.argv[2]; os.makedirs(O, exist_ok=True)
BIG = 'cobble flags lane meadow tilth limewash rubble ashlar'.split(); SMALL = 'cliff weathered beam deal painted clay straw canvas iron crust pebbles'.split()
NQ = dict(meadow=64, tilth=70, lane=76, crust=76, canvas=80)  # 細かい葉と土くれの凹凸は、粗く詰めても見えない。空いた分を石と木へ
def color(n): return Image.open(f'{M}/{n}_c.png').convert('RGB')
def normal(n): r, g, b = Image.open(f'{M}/{n}_n.png').convert('RGB').split(); return Image.merge('RGB', (r, g.point(lambda v: 255 - v), b))  # 絵の上は v=0。シェーダは v のふえる向きで足すので、縦を裏返す
def one(a):
    n, big = a; s = 1024 if big else 512; q = 80 if big else 82
    color(n).resize((s, s), Image.LANCZOS).save(f'{O}/{n}_c.webp', quality=q, method=6, use_sharp_yuv=True); normal(n).resize((s, s), Image.LANCZOS).save(f'{O}/{n}_n.webp', quality=NQ.get(n, q + 4), method=6, use_sharp_yuv=True)
def hgt(_): Image.merge('RGB', [Image.open(f'{M}/{n}_c.png').getchannel('A').resize((512, 512), Image.LANCZOS) for n in ('lane', 'lane', 'tilth')]).save(f'{O}/height.webp', quality=86, method=6)  # 石畳の高さは粗さの絵から引く
if __name__ == '__main__':
    with ProcessPoolExecutor() as p: list(p.map(one, [(n, True) for n in BIG] + [(n, False) for n in SMALL])); hgt(0)
    print(sum(os.path.getsize(f'{O}/{f}') for f in os.listdir(O)) >> 10, 'KB')

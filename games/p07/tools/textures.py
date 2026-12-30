"""matgen の PNG を配信用の webp にする。python textures.py MATDIR OUT"""
import sys, os
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
M, O = sys.argv[1], sys.argv[2]; os.makedirs(O, exist_ok=True)
BIG = 'cobble flags lane meadow tilth limewash rubble ashlar'.split(); SMALL = 'cliff weathered beam deal painted clay straw canvas iron crust pebbles'.split()
def one(a):
    n, big = a; s = 1024 if big else 512; q = 80 if big else 82
    Image.open(f'{M}/{n}_c.png').convert('RGB').resize((s, s), Image.LANCZOS).save(f'{O}/{n}_c.webp', quality=q, method=6, use_sharp_yuv=True); Image.open(f'{M}/{n}_n.png').convert('RGB').resize((s, s), Image.LANCZOS).save(f'{O}/{n}_n.webp', quality=q + 4, method=6, use_sharp_yuv=True)
def hgt(_): Image.merge('RGB', [Image.open(f'{M}/{n}_c.png').getchannel('A').resize((512, 512), Image.LANCZOS) for n in ('cobble', 'lane', 'tilth')]).save(f'{O}/height.webp', quality=88, method=6)
if __name__ == '__main__':
    with ProcessPoolExecutor() as p: list(p.map(one, [(n, True) for n in BIG] + [(n, False) for n in SMALL])); hgt(0)
    print(sum(os.path.getsize(f'{O}/{f}') for f in os.listdir(O)) >> 10, 'KB')

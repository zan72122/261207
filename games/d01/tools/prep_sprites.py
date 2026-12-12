# Resize Microsoft Fluent Emoji (3D, MIT licence) PNGs into assets/img/.
# argv[1] = folder with the downloaded *_3d.png files renamed to <name>.png
import os, sys
from PIL import Image
SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'img')
NAMES = ['kangaroo', 'koala', 'ewe', 'blossom', 'mango', 'camel', 'watermelon', 'giraffe', 'zebra',
         'elephant', 'parrot', 'sloth', 'llama', 'pineapple', 'eagle', 'polar_bear', 'beaver', 'bison',
         'sunflower', 'ear_of_corn', 'maple_leaf', 'tulip', 'cow', 'deer', 'tiger', 'two-hump_camel',
         'panda', 'rice_ball', 'cherry_blossom', 'ox', 'penguin', 'seal', 'whale', 'dolphin', 'turtle',
         'sailboat', 'deciduous_tree', 'tropical_fish']
os.makedirs(OUT, exist_ok=True)
tot = 0
for n in NAMES:
    im = Image.open(os.path.join(SRC, n + '.png')).convert('RGBA')
    bb = im.getbbox()
    im = im.crop(bb)
    w, h = im.size
    sc = 176 / max(w, h)
    im = im.resize((max(1, round(w * sc)), max(1, round(h * sc))), Image.LANCZOS)
    p = os.path.join(OUT, n + '.png')
    im.save(p, optimize=True)
    tot += os.path.getsize(p)
    print(n, im.size, os.path.getsize(p))
print('total', tot)

#!/usr/bin/env python3
"""Colour audit: no pure white / pure black / neutral grey pixel may exist in shots/*.png (needs numpy + pillow)."""
import sys, glob, numpy as np
from PIL import Image
def oklab(a):
    c = a / 255.0; c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
    l = np.cbrt(c @ [.4122214708, .5363325363, .0514459929]); m = np.cbrt(c @ [.2119034982, .6806995451, .1073969566]); s = np.cbrt(c @ [.0883024619, .2817188376, .6299787005])
    return (.2104542553*l + .7936177850*m - .0040720468*s, 1.9779984951*l - 2.4285922050*m + .4505937099*s, .0259040371*l + .7827717662*m - .8086757660*s)
ok = True
for f in sys.argv[1:] or sorted(glob.glob('shots/0*.png')):
    a = np.asarray(Image.open(f).convert('RGB')).astype(np.float64); L, A, B = oklab(a); C = np.hypot(A, B)
    white = int((a.min(-1) >= 254).sum()); black = int((a.max(-1) <= 1).sum()); grey = int(((a.max(-1) - a.min(-1)) == 0).sum())
    ok &= white == 0 and black == 0 and grey == 0
    print(f"{f}: {a.shape[1]}x{a.shape[0]}  L {L.min():.3f}..{L.max():.3f}  Cmin {C.min():.4f}  white {white} black {black} grey {grey}")
print('OK' if ok else 'NG'); sys.exit(0 if ok else 1)

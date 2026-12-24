#!/usr/bin/env python3
"""左: 元の静止画、右: ビューワー。 使い方: python3 compare.py <元の shots/> <shot.mjs の出力> <出力先>"""
import os, sys
from PIL import Image
src, shots, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
for name, ref in dict(full='01_full', princess='02_princess', portrait='03_portrait', scales='04_scales', foam='05_foam', fluke='06_fluke').items():
    b = Image.open(os.path.join(shots, name + '.png')).convert('RGB')
    a = Image.open(os.path.join(src, ref + '.png')).convert('RGB').resize(b.size, Image.LANCZOS)
    c = Image.new('RGB', (b.width * 2 + 8, b.height), (40, 30, 40)); c.paste(a, (0, 0)); c.paste(b, (b.width + 8, 0))
    if c.width > 1800:
        c = c.resize((1800, round(c.height * 1800 / c.width)), Image.LANCZOS)
    c.save(os.path.join(out, ref + '.jpg'), quality=86)

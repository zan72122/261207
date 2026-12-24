#!/usr/bin/env python3
"""compare/*.jpg: original still (left) and viewer screenshot (right). usage: compare.py <original shots dir> <viewer shots dir>"""
import sys, pathlib
from PIL import Image
src, ours = map(pathlib.Path, sys.argv[1:3]); out = pathlib.Path(__file__).resolve().parent.parent / 'compare'; out.mkdir(exist_ok=True)
for i, (a, b) in enumerate([('01_full', 'full'), ('02_princess', 'princess'), ('03_portrait', 'portrait'), ('04_crystal', 'crystal'), ('05_floor', 'floor'), ('06_eyes', 'eyes')], 1):
    ims = [Image.open(src / f'{a}.png').convert('RGB'), Image.open(ours / f'{b}.png').convert('RGB')]
    ims = [m.resize((round(m.width * 600 / m.height), 600), Image.LANCZOS) for m in ims]
    c = Image.new('RGB', (ims[0].width + ims[1].width + 8, 600), (20, 24, 48)); c.paste(ims[0], (0, 0)); c.paste(ims[1], (ims[0].width + 8, 0)); c.save(out / f'{a}.jpg', quality=85)

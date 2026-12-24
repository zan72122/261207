#!/usr/bin/env python3
"""最終PNGを読み直し、純白・純黒・R=G=B の画素を数える（レンダラ内の計数とは別実装）。"""
import sys
from PIL import Image
tot = [0, 0, 0, 0]
for f in sys.argv[1:]:
    im = Image.open(f).convert("RGB"); w, h = im.size
    n = {}
    for c, rgb in im.getcolors(w * h):
        if rgb[0] == rgb[1] == rgb[2]: n["gray"] = n.get("gray", 0) + c
        if rgb == (255, 255, 255): n["white"] = n.get("white", 0) + c
        if rgb == (0, 0, 0): n["black"] = n.get("black", 0) + c
    print(f"{f} {w}x{h} white={n.get('white',0)} black={n.get('black',0)} R=G=B={n.get('gray',0)} / {w*h}")
    tot[0] += n.get("white", 0); tot[1] += n.get("black", 0); tot[2] += n.get("gray", 0); tot[3] += w * h
print(f"合計 white={tot[0]} black={tot[1]} R=G=B={tot[2]} / {tot[3]}")

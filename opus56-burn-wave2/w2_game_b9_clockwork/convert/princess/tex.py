#!/usr/bin/env python3
"""焼いた画布を WebP にする。tex.py RAWDIR OUTDIR"""
import sys, numpy as np; from PIL import Image
R, O = sys.argv[1], sys.argv[2]
import os
def load(n, w, h): return np.frombuffer(open(f'{R}/{n}.rgba', 'rb').read(), np.uint8).reshape(h, w, 4)
def sv(a, n, q): Image.fromarray(a).save(f'{O}/{n}.webp', quality=q, method=6); print(n, a.shape, os.path.getsize(f'{O}/{n}.webp'))
n=os.path.getsize(f'{R}/face.rgba')/4; h=w=int(round(n**.5)); a=load('face',w,h); sv(a[...,:3],'face',93); sv(np.repeat(a[::3,::3,3:4],3,2),'face_g',85)
s = int((os.path.getsize(f'{R}/head.rgba') / 4) ** .5); a = load('head', s, s); sv(a[..., :3], 'head', 92); sv(np.repeat(a[::4, ::4, 3:4], 3, 2), 'head_g', 85)
a = load('body', 1024, 1024); sv(a[..., :3], 'body', 88)
for n, w, h in (('satin', 1024, 512), ('tulle', 1024, 256)): a = load(n, w, h); sv(a[..., :3], n, 90)
s = int((os.path.getsize(f'{R}/haira.rgba') / 4) ** .5); a = load('haira', s, s); b = load('hairb', s, s); sv(a[..., :3], 'hair', 82); sv(b[::2, ::2, :3], 'hair_n', 84)

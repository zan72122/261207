#!/usr/bin/env python3
"""audit.py — 実測の検査：色（純白・純黒・無彩色が無いか）／前後の画素の差／層を1つずつ外した差。結果は data/audit.json と data/ablation.json"""
import os, glob, json, sys
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def lab(a):
    c = a.astype(np.float32) / 255; c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
    l = np.cbrt(c @ np.array([.4122214708, .5363325363, .0514459929], np.float32)); m = np.cbrt(c @ np.array([.2119034982, .6806995451, .1073969566], np.float32)); s = np.cbrt(c @ np.array([.0883024619, .2817188376, .6299787005], np.float32))
    return np.stack([.2104542553*l+.7936177850*m-.0040720468*s, 1.9779984951*l-2.4285922050*m+.4505937099*s, .0259040371*l+.7827717662*m-.8086757660*s], -1)
def audit(p, _=1):
    a = np.asarray(Image.open(p).convert('RGB')).reshape(-1, 3); w = int((a.min(1) >= 255).sum()); b = int((a.max(1) <= 0).sum()); g = int(((a[:, 0] == a[:, 1]) & (a[:, 1] == a[:, 2])).sum()); n = len(a)  # 純白・純黒・無彩色は全画素で数える
    a = a[::7]; q = lab(a); C = np.hypot(q[:, 1], q[:, 2])  # 明度と彩度の範囲は 1/7 の抽出
    return dict(pixels=n, white=w, black=b, exact_gray=g, Lmin=round(float(q[:, 0].min()), 3), Lmax=round(float(q[:, 0].max()), 3), Cmin=round(float(C.min()), 4), C_p01=round(float(np.percentile(C, .1)), 4))
R = {}
for p in sorted(glob.glob(f'{H}/work/tex/*_after_albedo.png')): R['texture ' + os.path.basename(p)] = audit(p, 1)
for p in sorted(glob.glob(f'{H}/shots/*.png')): R['shot ' + os.path.basename(p)] = audit(p, 1)
D = {}
for b in sorted(glob.glob(f'{H}/shots/before_*.png')):
    a = b.replace('before_', 'after_')
    if os.path.exists(a):
        x, y = [np.asarray(Image.open(p).convert('RGB').resize((1000, int(1000 * Image.open(p).height / Image.open(p).width)), Image.BOX)) for p in (b, a)]; d = np.linalg.norm(lab(x) - lab(y), axis=-1); D[os.path.basename(b)[7:-4]] = dict(mean_dE_oklab=round(float(d.mean()), 4), changed_ratio=round(float((d > .02).mean()), 3))
AB = {}; DT = {}
PATCH = {'brass': (470, 300, 560, 420), 'copper': (330, 300, 370, 360), 'blued_shaft': (960, 380, 1060, 460)}  # shots/ablation_*.png の中の、真鍮・赤銅・青焼きの軸の平らな所
def patch(im, b): q = lab(np.asarray(im.crop(b)).reshape(-1, 3)).mean(0); return dict(L=round(float(q[0]), 3), C=round(float(np.hypot(q[1], q[2])), 3), h=round(float(np.degrees(np.arctan2(q[2], q[1])) % 360), 1))
p0 = f'{H}/shots/ablation_all.png'
if os.path.exists(p0):
    base = lab(np.asarray(Image.open(p0).convert('RGB')))
    for k in 'abcdef':
        p = f'{H}/shots/ablation_{k}.png'
        if not os.path.exists(p): continue
        im = Image.open(p).convert('RGB'); d = np.linalg.norm(lab(np.asarray(im)) - base, axis=-1); w = d.shape[1] // 2; m = d > .02; AB[k] = round(float(d.mean()), 5)
        DT[k] = dict(mean=AB[k], wheel=round(float(d[:, :w].mean()), 4), bearing=round(float(d[:, w:].mean()), 4), changed_ratio=round(float(m.mean()), 3), mean_in_changed=round(float(d[m].mean()), 3), patches={n: patch(im, b) for n, b in PATCH.items()})
    DT['all'] = dict(patches={n: patch(Image.open(p0).convert('RGB'), b) for n, b in PATCH.items()})
os.makedirs(f'{H}/data', exist_ok=True); json.dump(dict(colour=R, before_after=D, ablation=DT), open(f'{H}/data/audit.json', 'w'), indent=1, ensure_ascii=False)
if AB: json.dump(AB, open(f'{H}/data/ablation.json', 'w'), indent=1)
bad = {k: v for k, v in R.items() if v['white'] or v['black'] or v['exact_gray']}
for k, v in R.items(): print(k, v)
print('前後差', json.dumps(D, ensure_ascii=False)); print('層を外した差', AB); print('純白・純黒・無彩色を含む画像:', list(bad) or 'なし')

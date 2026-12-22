# 焼いた素材を HTML に埋め込む形（WebP）へ： python pack.py <素材フォルダ> <出力フォルダ>
import sys, os, glob, bpy, numpy as np
from PIL import Image
S, O = sys.argv[1], sys.argv[2]; os.makedirs(O, exist_ok=True)
def exr(n):
    im = bpy.data.images.load(f'{S}/{n}.exr', check_existing=False); im.colorspace_settings.name = 'Non-Color'; w, h = im.size
    a = np.empty(w * h * 4, dtype=np.float32); im.pixels.foreach_get(a); return a.reshape(h, w, 4)[::-1, :, :3].copy()
def enc(a, k): return Image.fromarray((np.clip(a / k, 0, 1) ** (1 / 2.2) * 255 + .5).astype('uint8'))
def have(n): return os.path.exists(f'{S}/{n}.exr')
for n, k, q in (('day', 2.5, 90), ('fire', 1.6, 84), ('lamp', 2.5, 88)):
    if have(n):
        a = exr(n); print(n, a.shape, 'p99.9', np.percentile(a, 99.9)); im = enc(a, k)
        if n == 'fire': im = im.resize((1600, round(1600 * im.height / im.width)), Image.LANCZOS)
        im.save(f'{O}/{n}.webp', quality=q, method=6)
irr = []
for n, k in (('irr_day', 4), ('irr_fire', 2), ('irr_lamp', 2)): a = exr(n); print(n, a.shape, a.max(), a.mean()); irr.append(enc(a, k))
w, h = irr[0].size; M = Image.new('RGB', (w, h * 3)); [M.paste(i, (0, h * k)) for k, i in enumerate(irr)]; M.save(f'{O}/irr.webp', quality=92, method=6)
m = exr('mask'); Image.fromarray((np.clip(m, 0, 1) * 255 + .5).astype('uint8')).save(f'{O}/mask.webp', lossless=True, method=6)
AT = Image.new('RGBA', (1152, 1664)); names = [f'straw{i}' for i in range(4)] + [f'blue{i}' for i in range(3)] + [f'choco{i}' for i in range(3)] + [f'konp{i}' for i in range(6)] + [f'orange{i}' for i in range(2)] + [f'kiwi{i}' for i in range(2)]
for k, n in enumerate(names): AT.paste(Image.open(f'{S}/sp/{n}.png').resize((192, 192), Image.LANCZOS), ((k % 6) * 192, (k // 6) * 192))
for d in range(5):
    for j, ps in enumerate(('idle', 'blink', 'hop', 'peck')): AT.paste(Image.open(f'{S}/sp/chick_{d}_{ps}.png').resize((224, 224), Image.LANCZOS), (d * 224, 768 + j * 224))
AT.save(f'{O}/atlas.webp', quality=90, alpha_quality=95, method=6)
for f in sorted(glob.glob(f'{O}/*.webp')): print(os.path.basename(f), os.path.getsize(f) // 1024, 'KB')

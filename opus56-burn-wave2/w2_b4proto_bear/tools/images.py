# images.py B4_DIST ASSETS — copy B4's painted surroundings; street charts and dress patterns are halved because this page only sees them from one spot
import sys, os, shutil
from PIL import Image
src, out = sys.argv[1:3]
for f in ['sky', 'far_day', 'far_lamps', 'ref_day', 'ref_lamps']: shutil.copy(f'{src}/{f}.webp', f'{out}/{f}.webp')
for f, k, q in [('street_l', .5, 82), ('street_n', .5, 82)]:
    im = Image.open(f'{src}/{f}.webp'); im = im.convert('L').resize((int(im.width * k), int(im.height * k)), Image.LANCZOS); im.convert('RGB').save(f'{out}/{f}.webp', quality=q, method=6)
for f, e, k in [('satin', 'webp', .5), ('cape', 'webp', .5), ('thread', 'png', .5)]:
    p = f'{out}/pr_{f}.{e}'; im = Image.open(p).convert('RGB'); im = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS); os.remove(p); im.save(f'{out}/pr_{f}.webp', quality=86, method=6); print(f, im.size)

# 左: 元の shots / 右: ビューワー。 python3 compare.py <元作品の場所> <撮影先>
import sys, os
from PIL import Image
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'compare'); os.makedirs(out, exist_ok=True)
for v, f in [('full', '01_full'), ('prin', '02_princess'), ('face', '03_face'), ('jar', '04_catching_the_star'), ('sugar', '05_star_sugar'), ('scope', '06_telescope')]:
    b = Image.open(f'{sys.argv[2]}/{v}.jpg').convert('RGB'); a = Image.open(f'{sys.argv[1]}/shots/{f}.png').convert('RGB').resize(b.size)
    c = Image.new('RGB', (b.width * 2 + 8, b.height), (255, 255, 255)); c.paste(a, (0, 0)); c.paste(b, (b.width + 8, 0)); c.thumbnail((1600, 1000)); c.save(f'{out}/{f}.jpg', quality=85)

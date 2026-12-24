"""左=元の静止画、右=ビューワー画面の並置。使い方: python3 compare.py <元の shots> <ビューワーの撮影> <出力先>"""
import sys, os
from PIL import Image
src, shot, out = sys.argv[1:]; os.makedirs(out, exist_ok=True)
for name, view in [('01_full', 'full'), ('02_princess', 'princess'), ('03_portrait', 'portrait'), ('04_basket', 'basket'), ('05_drift', 'drift'), ('06_cloche', 'cloche'), ('07_eyes', 'eyes')]:
    a = Image.open(os.path.join(src, name + '.png')).convert('RGB'); b = Image.open(os.path.join(shot, view + '.jpg')).convert('RGB')
    H = 640; a = a.resize((round(a.width * H / a.height), H), Image.LANCZOS); b = b.resize((round(b.width * H / b.height), H), Image.LANCZOS)
    c = Image.new('RGB', (a.width + b.width + 8, H), 'white'); c.paste(a, (0, 0)); c.paste(b, (a.width + 8, 0)); c.save(os.path.join(out, name + '.jpg'), quality=85)

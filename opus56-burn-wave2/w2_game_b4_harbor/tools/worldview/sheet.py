# sheet.py OUT.jpg TILE_WIDTH DIR… — the same fixed cameras side by side: one row for every picture, one column for every folder
import sys, glob, os
from PIL import Image
out, w, dirs = sys.argv[1], int(sys.argv[2]), sys.argv[3:]; names = [n for n in sorted(os.listdir(dirs[0])) if n.endswith('.png') and '.mask' not in n]; keep = os.environ.get('ONLY'); names = [n for n in names if not keep or any(k in n for k in keep.split(','))]
rows = []
for n in names:
    ims = [Image.open(os.path.join(d, n)).convert('RGB') if os.path.exists(os.path.join(d, n)) else None for d in dirs]; h = round(w * ims[0].height / ims[0].width); r = Image.new('RGB', (w * len(dirs), h), (20, 20, 40))
    for i, im in enumerate(ims):
        if im: r.paste(im.resize((w, h), Image.LANCZOS), (i * w, 0))
    rows.append(r)
S = Image.new('RGB', (w * len(dirs), sum(r.height for r in rows))); y = 0
for r in rows: S.paste(r, (0, y)); y += r.height
S.save(out, quality=88)

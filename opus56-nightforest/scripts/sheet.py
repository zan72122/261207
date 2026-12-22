# 画像を横に並べる。使い方: sheet.py out.png a.png b.png ... [--h=600] [--cols=4]
import sys
from PIL import Image
A = [a for a in sys.argv[1:] if not a.startswith('--')]
o = dict(a[2:].split('=') for a in sys.argv[1:] if a.startswith('--'))
h, cols = int(o.get('h', 600)), int(o.get('cols', 9))
I = [Image.open(p).convert('RGB') for p in A[1:]]
I = [i.resize((round(i.width * h / i.height), h), Image.LANCZOS) for i in I]
rows = [I[k:k + cols] for k in range(0, len(I), cols)]
W = max(sum(i.width + 6 for i in r) for r in rows)
S = Image.new('RGB', (W, (h + 6) * len(rows)), (24, 26, 36))
for y, r in enumerate(rows):
    x = 0
    for i in r:
        S.paste(i, (x, y * (h + 6))); x += i.width + 6
S.save(A[0])

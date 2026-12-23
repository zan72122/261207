"""並べて見る：python3 tools/sheet.py 出力.png 列数 a.png b.png ...（各枚を同じ幅へ縮めて並べる。--w 1枚の幅）"""
import sys; from PIL import Image
a = sys.argv[1:]; W = 640
if '--w' in a: i = a.index('--w'); W = int(a[i + 1]); del a[i:i + 2]
o, c, L = a[0], int(a[1]), [Image.open(f).convert('RGB') for f in a[2:]]; L = [i.resize((W, round(i.height * W / i.width)), Image.LANCZOS) for i in L]; R = [L[i:i + c] for i in range(0, len(L), c)]; S = Image.new('RGB', (W * c, sum(max(i.height for i in r) for r in R)), (20, 24, 40)); y = 0
for r in R:
    for k, i in enumerate(r): S.paste(i, (k * W, y))
    y += max(i.height for i in r)
S.save(o); print(o, S.size)

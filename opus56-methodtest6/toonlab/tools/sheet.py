#!/usr/bin/env python3
"""撮影した静止画を、見出し付きの比較シートにまとめる。

    python3 tools/sheet.py <画像フォルダ> <出力フォルダ>
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont

src, dst = sys.argv[1], sys.argv[2]
FONT = '/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf'
big, small = ImageFont.truetype(FONT, 30), ImageFont.truetype(FONT, 22)
NAMES = {'wood': ('木目', 'WoodFloor061'), 'fabric': ('布', 'Fabric081A'), 'metal': ('金属', 'Metal049C')}
VIEWS = [('whole', '全景'), ('close', '近接'), ('macro', '最接近')]
W, H, G, TOP, LEFT = 960, 645, 10, 92, 0
for key, (jp, ref) in NAMES.items():
    sheet = Image.new('RGB', (W * 3 + G * 2, TOP + (H + 44) * 2 + G), '#f4f4f2')
    d = ImageDraw.Draw(sheet)
    d.text((20, 14), f'{jp}：同じモデル・同じ照明・同じ材質設定。違うのはテクスチャだけ', font=big, fill='#111')
    d.text((20, 56), '1 タイルの実寸も同じ。画素数は自作 2048、基準 1920 でほぼ同じ', font=small, fill='#555')
    for r, (source, label) in enumerate((('matgen', '自作 matgen（2048px、レシピ JSON から生成）'), ('ref', f'基準素材 {ref}（ambientCG、CC0、1920px）※ MapSynth の代替'))):
        y = TOP + r * (H + 44 + G)
        d.text((20, y + 8), label, font=small, fill='#111')
        for c, (view, vj) in enumerate(VIEWS):
            im = Image.open(os.path.join(src, f'{key}-{view}-{source}.png')).convert('RGB').resize((W, H), Image.LANCZOS)
            sheet.paste(im, (c * (W + G), y + 44))
            d.text((c * (W + G) + W - 90, y + 8), vj, font=small, fill='#555')
    sheet.save(os.path.join(dst, f'compare-{key}.jpg'), quality=90)

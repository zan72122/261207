#!/usr/bin/env python3
"""make_compare.py — shots/ の before_*.png・after_*.png から静止画の比較ページを作る"""
import os, glob, html
from PIL import Image
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.makedirs(f'{H}/dist/shots', exist_ok=True)
CAP = {'01_front': ('正面', '遠目では真鍮の色むらと歯の谷の汚れが効き、のっぺりした金色ではなくなります。'),
 '02_material': ('大歯車とぜんまい', 'B9の納品カットと同じ画角です。ほうろうの欠け、赤銅の帯の曇り、ねじ頭の摩耗を見てください。'),
 '03_closeup': ('接写：歯と鋲', '旋盤目、布で拭いた細い線、擦り傷、角の摩耗がここで見えます。'),
 '04_bevel': ('かさ歯車と青焼きの小歯車', '均一だった溝の筋が、旋盤目と曇りに変わります。小歯車の歯には赤錆が出ます。上を向いた面の埃はごく薄く、この画ではほとんど見えません。'),
 '05_bearing': ('塗装した軸受', '塗膜の欠け、下塗り、鉄の地、赤錆の順に層が見えます。'),
 '06_weakest_rear': ('最も弱い角度：裏側', '日陰で、面が広く、部品の情報が少ない側です。Beforeの単調さがいちばん目立ちます。'),
 '07_hub': ('中心の軸', '段付きの真鍮、角穴車、マイナスねじ。')}
out = ['<h2 style="margin-top:28px">前後の比較</h2>']
for b in sorted(glob.glob(f'{H}/shots/before_*.png')):
    n = os.path.basename(b)[7:-4]; a = f'{H}/shots/after_{n}.png'
    if not os.path.exists(a): continue
    for t, p in (('before', b), ('after', a)):
        im = Image.open(p).convert('RGB'); im.thumbnail((1800, 1800), Image.LANCZOS); im.save(f'{H}/dist/shots/{t}_{n}.webp', quality=90, method=5); w, h = im.size
    t, c = CAP.get(n, (n, '')); t = html.escape(t)
    out.append(f'<h2>{t}</h2><p>{html.escape(c)}</p><div class="cmp"><img src="shots/after_{n}.webp" width="{w}" height="{h}" alt="{t} After"><div class="b"><img src="shots/before_{n}.webp" width="{w}" height="{h}" alt="{t} Before"></div><i></i><span class="l">Before</span><span class="r">After</span><input type="range" min="0" max="100" value="50" step="0.2" aria-label="{t}：境目の位置"></div>')
ab = []
LAY = [('all', '6層すべて', '基準'), ('a', '(a) 角の摩耗を外す', ''), ('b', '(b) 凹みの汚れを外す', ''), ('c', '(c) 埃を外す', ''), ('d', '(d) roughness のむらを外す', ''), ('e', '(e) 色むらを外す', ''), ('f', '(f) 錆・緑青を外す', '')]
import json
M = json.load(open(f'{H}/data/ablation.json')) if os.path.exists(f'{H}/data/ablation.json') else {}
for k, t, s in LAY:
    p = f'{H}/shots/ablation_{k}.png'
    if os.path.exists(p):
        im = Image.open(p).convert('RGB'); im.thumbnail((900, 900), Image.LANCZOS); im.save(f'{H}/dist/shots/ablation_{k}.webp', quality=88, method=5); v = M.get(k); s = s or (f'画面の差（OKLab、平均） {v:.4f}' if v is not None else '')
        ab.append(f'<figure><a href="shots/ablation_{k}.webp"><img src="shots/ablation_{k}.webp" width="{im.width}" height="{im.height}" loading="lazy" alt="{t}"></a><figcaption><b>{t}</b><br>{s}</figcaption></figure>')
abl = ('<h2>1層ずつ外した画</h2><p>差が大きい層ほど、その層が見た目に効いています。</p><div class="grid">' + ''.join(ab) + '</div>') if ab else ''
import re
LIMITS = ''
if os.path.exists(f'{H}/METHOD.md'):  # METHOD.md の「既知の制限」をそのまま載せる
    m = re.search(r'\n## [0-9. ]*既知の制限[^\n]*\n(.*?)(?=\n## |\Z)', open(f'{H}/METHOD.md').read(), re.S)
    if m:
        li = [re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', html.escape(l[2:].strip())).replace('`', '') for l in m.group(1).split('\n') if l.startswith('- ')]
        LIMITS = '<h2>既知の制限</h2><ul class="lim">' + ''.join(f'<li>{l}</li>' for l in li) + '</ul>'
abl += LIMITS
t = open(f'{H}/viewer/compare.html').read().replace('<!--SHOTS-->', '\n'.join(out)).replace('<!--ABLATION-->', abl); open(f'{H}/dist/compare.html', 'w').write(t); print('compare.html', len(out) - 1, 'pairs')

# 比較ページ pdca/index.html を作る: 原画と最新の撮影を並べ、周回ごとの同じ構図を横に並べる（画像は相対パスで参照）
import os, re, sys, html
R = [d for d in sorted(os.listdir('shots'), key=lambda d: (len(d), d)) if re.fullmatch(r'r\d+', d)]; L = R[-1]
OK = lambda l, c, h: f'oklch({l} {c} {h})'
def score(r):
    p = f'pdca/{r}/review.md'
    if not os.path.exists(p): return ''
    t = open(p).read(); m = re.search(r'総合\s*\*\*\s*(\d+)|\*\*\s*(\d+)\s*点?\s*/\s*100|総合[^\n]{0,12}?(\d+)\s*(?:点|/|\*)', t); return next((g for g in m.groups() if g), '') if m else ''
pairs = [('広間の光・壁・氷のブロック', 'benchmark_hall.jpg', '01_start.jpg'), ('広間：雪どけの後', 'benchmark_hall.jpg', '10_100s.jpg'), ('ユニコーンの彫刻（触れる前は雪、触れると氷）', 'benchmark_unicorn.jpg', '12_unicorn.jpg'), ('ユニコーンの彫刻：溶けはじめ', 'benchmark_unicorn.jpg', '02_melting.jpg'), ('氷の質感', 'benchmark_unicorn.jpg', '08_swan_melt.jpg')]
names = {'01_start': '開始画面', '02_melting': '溶けはじめ', '03_island': '花畑の島', '04_flowers_close': '花の寄り', '05_greet': '挨拶', '06_face_34': '顔・斜め', '07_face_front': '顔・正面', '08_swan_melt': '白鳥', '09_60s': '60秒後', '10_100s': '100秒後', '11_pool': '池', '12_unicorn': 'ユニコーン', '13_tree': '桜', '14_walk_strip': '歩きの連続コマ', '15_melt_strip': '溶けの連続コマ'}
def fig(src, cap): return f'<figure><a href="{src}"><img loading="lazy" src="{src}" alt="{html.escape(cap)}"></a><figcaption>{html.escape(cap)}</figcaption></figure>'
H = [f'''<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>こおりの宮殿と春のプリンセス — 原画との比較</title><style>
body{{margin:0;padding:28px clamp(16px,4vw,56px);background:{OK(.965,.012,225)};color:{OK(.30,.035,245)};font:16px/1.7 system-ui,"Hiragino Sans","Noto Sans JP",sans-serif}}
h1{{font-size:26px;margin:0 0 4px}}h2{{font-size:19px;margin:40px 0 10px;padding-top:12px;border-top:1px solid {OK(.86,.025,225)}}}p{{max-width:62em}}
.row{{display:grid;gap:12px;grid-template-columns:repeat(var(--n),minmax(0,1fr))}}figure{{margin:0}}img{{width:100%;display:block;border-radius:6px;background:{OK(.90,.02,225)}}}figcaption{{font-size:13px;color:{OK(.47,.035,240)};padding-top:4px}}
@media(max-width:760px){{.row{{grid-template-columns:1fr}}}}</style>
<h1>原画と撮影画像の比較</h1><p>左が原画（実写の氷のホテル）、右が実画面の撮影（{L}）です。原画に人物はないため、プリンセスには物差しになる画像がありません。画像を押すと原寸で開きます。</p>''']
for t, a, b in pairs:
    if os.path.exists(f'shots/{L}/{b}'): H.append(f'<h2>{t}</h2><div class="row" style="--n:2">{fig("../reference/" + a, "原画")}{fig(f"../shots/{L}/{b}", "撮影 " + L)}</div>')
H.append('<h2>周回ごとの移り変わり</h2><p>各周の採点は、実装者とは別のエージェントが画像だけを見て付けたものです（100点満点）。' + ' → '.join(f'{r}: {score(r) or "—"}' for r in R) + '。本人の承認とは別のものです。批評と対処の記録は各 review.md にあります。</p>')
for k, n in names.items():
    have = [r for r in R if os.path.exists(f'shots/{r}/{k}.jpg')]
    if have: H.append(f'<h2>{n}</h2><div class="row" style="--n:{min(len(have), 3)}">' + ''.join(fig(f'../shots/{r}/{k}.jpg', f'{r}') for r in have) + '</div>')
open('pdca/index.html', 'w').write('\n'.join(H)); print('pdca/index.html', len(R), '周')

# sweep.json から図を1枚作る。 使い方： python fig.py （matplotlib と IPAゴシックが要る）
import json, os
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
HERE = os.path.dirname(os.path.abspath(__file__)); FONT = '/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf'
fm.fontManager.addfont(FONT); plt.rcParams.update({'font.family': fm.FontProperties(fname=FONT).get_name(), 'axes.unicode_minus': False})
D = json.load(open(os.path.join(HERE, 'sweep.json')))
INK, SUB, GRID, HIT, MISS = '#191919', '#666666', '#e6e6e6', '#257de0', '#9c9c9c'
COLS = [('children', 'first', '最初の山場までの秒数', '子ども3人', '{:.0f}秒'), ('children', 'gap', '山場の間隔の秒数', '子ども3人', '{:.0f}秒'), ('children', 'vsIdle', '玉の数が放置の何倍か', '子ども3人', '{:.2f}倍'), ('children', 'loses', '玉の数で放置に負けた割合', '子ども3人', '{:.2f}'), ('one', 'oneBorn', '連打の玉は子どもの何倍か', '連打と子ども3人', '{:.1f}倍')]
rows, y, heads, bands = [], 0, [], []
for p in D['params']:
    y0 = y; heads.append((y, f"{p['label']}（原本 {p['base']:g}）")); y += 1
    for v in p['values']:
        if v['runs'] >= 4: rows.append((y, v)); y += 1 # 4回より少ない値は載せない
    bands.append((y0, y)); y += .45
H = .235 * y + 2.1; fig, axs = plt.subplots(1, len(COLS), figsize=(15, H), sharey=True, facecolor='white')
top, bot = 1 - 1.55 / H, .55 / H; fig.subplots_adjust(left=.052, right=.985, top=top, bottom=bot, wspace=.10)
for ax, (g, k, title, who, bf) in zip(axs, COLS):
    ax.set_facecolor('white'); ax.set_ylim(y, -.6); ax.axvline(0, color=SUB, lw=1, zorder=1)
    pts = [(yy, v['d'][g][k]) for yy, v in rows if v['d'].get(g, {}).get(k) and v['d'][g][k]['se'] is not None]
    lim = max([1e-6] + [abs(e) for _, s in pts for e in (s['d'] - s['se'] * 1.2, s['d'] + s['se'] * 1.2)]) * 1.08
    for yy, s in pts:
        hit = s['mark'] in ('動いた', 'はっきり動いた'); c = HIT if hit else MISS
        ax.plot([max(-lim, s['lo']), min(lim, s['hi'])], [yy, yy], color=c, lw=2, solid_capstyle='round', zorder=2)
        ax.plot(s['d'], yy, 'o', ms=8.5, mfc=c if hit else 'white', mec='white' if hit else c, mew=1.4 if hit else 1.8, zorder=3)
    for yy, v in rows:
        if not (v['d'].get(g, {}).get(k)): ax.text(0, yy, 'この数は無し', ha='center', va='center', fontsize=8, color=SUB, backgroundcolor='white')
    ax.set_xlim(-lim, lim); ax.xaxis.set_major_locator(plt.MaxNLocator(5, symmetric=True)); ax.xaxis.set_major_formatter(lambda x, _: '0' if abs(x) < 1e-9 else f'{x:+g}')
    ax.grid(axis='x', color=GRID, lw=.8); ax.set_axisbelow(True); ax.tick_params(length=0, labelsize=9.5, colors=SUB)
    for s in ax.spines.values(): s.set_visible(False)
    b = D['base'][g][k]; ax.set_title(f"{title}\n", fontsize=11.5, color=INK, loc='left', pad=10); ax.text(0, 1.004, f"{who}。原本の平均 {bf.format(b['mean'])}", transform=ax.transAxes, fontsize=9.5, color=SUB, va='bottom')
    for a, _ in bands[1:]: ax.axhline(a - .22, color=GRID, lw=.8)
axs[0].set_yticks([r[0] for r in rows]); axs[0].set_yticklabels([f"{r[1]['value']:g}" for r in rows], fontsize=10.5, color=INK)
fig.canvas.draw()
for yy, t in heads: fig.text(.026, fig.transFigure.inverted().transform(axs[0].transData.transform((0, yy)))[1], t, fontsize=10.5, color=INK, va='center', ha='left', zorder=9, bbox=dict(fc='white', ec='none', pad=1.2))
HEAD = os.environ.get('HEAD') or (open(os.path.join(HERE, 'fig_title.txt'), encoding='utf8').read().strip() if os.path.exists(os.path.join(HERE, 'fig_title.txt')) else '数値を1つずつ動かしたときの、原本との差')
fig.text(.012, 1 - .28 / H, HEAD, fontsize=16, color=INK, va='top'); fig.text(.012, 1 - .66 / H, f"横軸は、同じ種・同じ遊び手どうしの「原本との差」の平均。線は95%の幅。左の数字が、入れた値。1回{D['secs']}秒、全部で{D['runs']}回", fontsize=10.5, color=SUB, va='top')
lx = .70; ly = 1 - .42 / H
for dx, c, t, hit in ((0, HIT, '動いた', 1), (.075, MISS, '揺れの範囲で分からない', 0)):
    fig.add_artist(plt.Line2D([lx + dx - .009, lx + dx + .009], [ly, ly], color=c, lw=2)); fig.add_artist(plt.Line2D([lx + dx], [ly], marker='o', ms=8.5, mfc=c if hit else 'white', mec='white' if hit else c, mew=1.6, ls='')); fig.text(lx + dx + .014, ly, t, fontsize=10.5, color=INK, va='center')
fig.savefig(os.path.join(HERE, 'sweep.png'), dpi=110, facecolor='white'); print('sweep.png', len(rows), '行')

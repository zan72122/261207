# results/sweep-m09.jsonl から図を1枚作る（1回ごとの差をそのまま点で出す）。 python fig.py （matplotlib と IPAゴシックが要る）
import json, os, statistics as st
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
HERE = os.path.dirname(os.path.abspath(__file__)); FONT = '/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf'
fm.fontManager.addfont(FONT); plt.rcParams.update({'font.family': fm.FontProperties(fname=FONT).get_name(), 'axes.unicode_minus': False})
R = [json.loads(l) for l in open(os.path.join(HERE, '../../results/sweep-m09.jsonl'))]; B = {(r['who'], r['seed']): r for r in R if r['param'] == 'base'}
P = [('lv5', '山場になる玉の量（原本56）', [28, 112]), ('rest', '山場のあとの休みの秒数（原本10）', [0, 30]), ('handBlow', 'ストロー1回の玉の数（原本9）', [3, 18]), ('autoCap', 'ひとりでに吹くのを止める玉の数（原本46）', [30, 62]), ('lv4', '4段階目に要る玉の量（原本22）', [12, 40])]
K = [('childA', '#257de0', 'はじめての子'), ('childB', '#f47230', 'ふつうの子'), ('childC', '#00b894', 'なれた子')]; INK, SUB, GRID = '#191919', '#666666', '#e6e6e6'
M = [('最初の山場までの秒数', lambda r: r['first'] if r['first'] is not None else r['secs']), ('山場の間隔の秒数（1回の中の中央値）', lambda r: st.median(r['gaps']) if r['gaps'] else None), ('出た玉の数', lambda r: r['end']['born'] - r['start']['born'])]
fig, axs = plt.subplots(1, 3, figsize=(14, 6.6), sharey=True, facecolor='white'); fig.subplots_adjust(left=.265, right=.985, top=.80, bottom=.07, wspace=.08)
rows, y = [], 0
for p, lab, vs in P: rows += [(y + i, p, v, lab if i == 0 else '') for i, v in enumerate(vs)]; y += len(vs) + .6
for ax, (t, f) in zip(axs, M):
    ax.axvline(0, color=SUB, lw=1.2, zorder=1); ax.grid(axis='x', color=GRID, lw=.8); ax.set_axisbelow(True); ax.tick_params(length=0, labelsize=10, colors=SUB); ax.set_title(t, fontsize=12, color=INK, loc='left'); [s.set_visible(False) for s in ax.spines.values()]; big = 1
    for yy, p, v, _ in rows:
        for i, (w, c, _) in enumerate(K):
            for r in R:
                if (r['param'], r['value'], r['who']) == (p, v, w):
                    a, b = f(r), f(B[(w, r['seed'])])
                    if a is not None and b is not None: big = max(big, abs(a - b)); ax.plot(a - b, yy + (i - 1) * .22, 'o', ms=9, mfc=c, mec='white', mew=1.4, zorder=3)
    ax.set_xlim(-big * 1.1, big * 1.1); ax.xaxis.set_major_formatter(lambda x, _: '0' if abs(x) < 1e-9 else f'{x:+g}')
axs[0].set_ylim(y - .2, -.7); axs[0].set_yticks([r[0] for r in rows]); axs[0].set_yticklabels([f'{r[2]:g}' for r in rows], fontsize=11, color=INK)
for yy, _, _, lab in rows: axs[0].text(-.13, yy + .5, lab, transform=axs[0].get_yaxis_transform(), ha='right', va='center', fontsize=11, color=INK)
fig.text(.012, .965, '両端の値へ動かしたときの、原本との差（種1だけ・点1つが1回）', fontsize=16, color=INK, va='top'); fig.text(.012, .905, '同じ種・同じ遊び手どうしの差。種が1つなので、揺れと効き目は見分けられない。小鳥の2つとビンは未測定。ほかに点が無い所は、未測定か、山場が2回来なかった回', fontsize=10.5, color=SUB, va='top')
fig.legend(handles=[plt.Line2D([], [], marker='o', ls='', ms=9, mfc=c, mec='white', label=l) for _, c, l in K], loc='upper right', bbox_to_anchor=(.99, .985), ncol=3, frameon=False, fontsize=11)
fig.savefig(os.path.join(HERE, 'sweep.png'), dpi=110, facecolor='white')

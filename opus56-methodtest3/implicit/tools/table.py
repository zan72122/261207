#!/usr/bin/env python3
"""out/sweep.txt（tools/sweep.sh の結果）と out/full_倍率.log から、METHOD.md 用の表を作る。使い方：python3 tools/table.py"""
import re, collections
P = [('skin', '肌（全身）', 10, .11), ('lash_l', 'まつ毛（片目）', 11.5, .0185), ('hair', '髪', 10, None), ('glaze', 'ドレスの上がけ', 10, .30), ('melt_fountain_to_dress', '噴水〜裾のチョコ', 1000, None), ('setts_near', '石畳（近く）', 1000, None), ('treat_a', '菓子と茶器', 1000, None), ('cafe_a', 'テーブル一式', 1000, None)]
H1 = {'melt_fountain_to_dress': 5.6, 'setts_near': 13.5, 'treat_a': 2.1, 'cafe_a': 5.2, 'hair': 1.15, 'skin': 1.10, 'lash_l': .213, 'glaze': 3.0}
d = collections.defaultdict(dict); q = None
for l in open('out/sweep.txt'):
    if l.startswith('## q='): q = l.strip()[5:]; continue
    m = re.match(r'(\S+)\s+h=\S+ blk\s+\d+ ev\s+([\d.]+)M raw\s+(\d+) fin\s+(\d+) .*?find ([\d.]+) eval ([\d.]+) tet ([\d.]+) ref ([\d.]+) sim ([\d.]+) \| dev ([\d.]+) ([\d.]+) mm area ([\d.]+) cm2 comp (\d+)', l)
    if m: d[m[1]][q] = m.groups()[1:]
o = ['### 全体（59 部品、4 コアで並列、光の計算は除く）', '', '| 倍率 | 場の計算 | 素の三角形 | 最終の三角形 | 抽出から間引きまで |', '|---|---|---|---|---|']
for q in ('0.35', '0.5', '0.7', '1.0'):
    e = r = f = 0; t = 0
    for l in open(f'out/full_{q}.log'):
        m = re.search(r'ev\s+([\d.]+)M raw\s+(\d+) fin\s+(\d+)', l)
        if m: e += float(m[1]); r += int(m[2]); f += int(m[3])
        m = re.match(r'real\s+(\d+)m([\d.]+)s', l)
        if m: t = int(m[1]) * 60 + float(m[2])
    o.append(f'| {q} | {e:.0f} M | {r:,} | {f:,} | {t:.0f} 秒 |')
open('out/table_all.md', 'w').write('\n'.join(o) + '\n'); o = []
for k, name, _, _ in P:
    o += [f'**{name}**（`{k}`）', '', '| 倍率 | 間隔 mm | 場の計算 | 素の三角形 | 最終の三角形 | 抽出 秒 | 磨き 秒 | 間引き 秒 | ずれ 平均／99% mm | 面積 cm² | 塊 |', '|' + '---|' * 11]
    for q in ('0.35', '0.5', '0.7', '1.0', '1.4'):
        ev, raw, fin, a, b, c, ref, sim, dm, d9, ar, n = d[k][q]
        o.append(f'| {q} | {H1[k] / float(q):.2f} | {ev} M | {int(raw):,} | {int(fin):,} | {float(a) + float(b) + float(c):.1f} | {float(ref):.1f} | {float(sim):.1f} | {float(dm):.3f}／{float(d9):.2f} | {float(ar):,.1f} | {n} |')
    o.append('')
open('out/table_parts.md', 'w').write('\n'.join(o).strip() + '\n')

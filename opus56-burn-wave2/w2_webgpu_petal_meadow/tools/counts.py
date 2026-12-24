"""PROGRESS.md の構造物件数表を semantics.json から書き直す"""
import json, re
from collections import Counter
s = json.load(open('semantics.json')); c = Counter(e['type'] for e in s); z = Counter(e['zone'] for e in s)
J = [('bridge', '橋'), ('lamp', '灯'), ('prop', '小物'), ('water', '水'), ('door', '扉'), ('tree', '木'), ('building', '建物'), ('house', '家'), ('window', '窓'), ('shop', '店'), ('tower', '塔'), ('character', '人物')]
assert set(c) <= {k for k, _ in J}, set(c); f = lambda n: f'{n:,}'
row = '| 件数（seed 1） | ' + ' | '.join(f(c[k]) for k, _ in J) + f' | {f(len(s))} |'
t = open('PROGRESS.md').read(); t = re.sub(r'\| 件数（seed 1） \|.*', row, t)
t = re.sub(r'可動部 [\d,]+ 件、反応点 [\d,]+ 件。.*', f"可動部 {f(sum(1 for e in s if e['movable']))} 件、反応点 {f(sum(1 for e in s if e['interact']))} 件。区画別：" + '、'.join(f'{k} {f(v)}' for k, v in sorted(z.items())) + '（hilltop は姫1件を含む）', t)
open('PROGRESS.md', 'w').write(t); print(row)

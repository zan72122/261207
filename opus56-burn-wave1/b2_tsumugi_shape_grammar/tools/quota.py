"""ノルマ表：各区画の台帳 world/s#_*/QUOTA.md を数え、PROGRESS.md の表を書き直す。 python3 tools/quota.py [通過]
 数え方：1行＝1種。1行に「・」で並ぶ物は、並んだ数だけ、「○種」と書かれた物はその数だけ種として数える。"""
import re, glob, os, sys
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); K = [('目玉', 1), ('中物', 5), ('小物', 20), ('痕跡', 3), ('物語', 1)]; T = {}
for f in sorted(glob.glob('world/s?_*/QUOTA.md')):
    c = None
    for l in open(f):
        if m := re.match(r'#+\s*([1-6][a-d])\b', l): c = m[1]; T.setdefault(c, dict.fromkeys([k for k, _ in K], 0))
        elif c and l.startswith('|'):
            q = [x.strip() for x in l.strip().strip('|').split('|')]
            if q[0] in T[c] and len(q) > 2: T[c][q[0]] += sum(int(m[1]) if (m := re.search(r'(\d+)[種形]', x)) else 1 for x in q[1].split('・')) if q[0] in ('小物', '痕跡') else 1
s = open('PROGRESS.md').read().split('\n'); ok = '☑' if '通過' in sys.argv else None; bad = 0
for i, l in enumerate(s):
    q = l.split('|')
    if l.startswith('| S') and len(q) > 9 and (c := q[2].strip()) in T:
        for j, (k, n) in enumerate(K): v = T[c][k]; bad += v < n; q[5 + j] = f' {"☑" if v >= n else "☐"} {v} '
        if ok: q[10] = f' {ok} '
        s[i] = '|'.join(q)
open('PROGRESS.md', 'w').write('\n'.join(s)); print(*[f'{c} {v}' for c, v in T.items()], sep='\n'); print('不足', bad)

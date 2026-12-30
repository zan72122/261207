# 判定の計算を、別の書き方でやり直して tools/judge.mjs と突き合わせる。使い方: python3 tests/crosscheck.py results/calib.jsonl [版,版,…]
import json, subprocess, sys, os
from statistics import median
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); path = sys.argv[1]; only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
KEYS = {'m09': ['climax', 'born', 'grown', 'merges', 'combo', 'firstClimax'], 'm01': ['steps', 'snowmen', 'animals', 'deco', 'crowd', 'size', 'firstParty'], 'c08': ['pop', 'hits', 'best']}
PAIRS = [('mash', 'idle'), ('curious', 'idle'), ('shortest', 'idle'), ('curious', 'mash'), ('shortest', 'twin')]
data = {}
for line in open(path, encoding='utf8'):
    r = json.loads(line)
    if only and r['build'] not in only: continue
    data.setdefault(r['build'], {}).setdefault(r['bot'], []).append(r['metrics'])
def value(a, b):
    ma, mb = median(a), median(b); big = max(abs(ma), abs(mb)); size = abs(ma - mb) / big if big else 0
    win = sum(x > y for x in a for y in b); lose = sum(x < y for x in a for y in b); return size * abs(win - lose) / (len(a) * len(b))
mine = {}
for b, bots in data.items():
    mine[b] = [median([value([m[k] for m in bots[x]], [m[k] for m in bots[y]]) for k in KEYS[b.split('-')[0]]]) for x, y in PAIRS]
out = subprocess.run(['node', os.path.join(root, 'tools/judge.mjs'), path] + (['--builds', ','.join(only)] if only else []), capture_output=True, text=True, check=True).stdout.split('\n\n')[0].splitlines()[2:]
bad = 0
for line in out:
    if line.startswith('追加検査'):  # 間合いの点（最短×時刻ずらし）
        b = line.split(' ')[1].split('：')[0]; bots = data[b]; t = median([value([m[k] for m in bots['shortest']], [m[k] for m in bots['late']]) for k in KEYS[b.split('-')[0]]])
        ok = abs(float(line.split('） ')[1].split(' ')[0]) - t) <= .00501; bad += not ok; print('OK ' if ok else 'NG ', b.ljust(14), f'間合いの点 {t:.3f}'); continue
    c = [x.strip().strip('*') for x in line.strip('|').split('|')]; m = mine[c[0]]; touch, pick = max(m[:3]), max(m[3:]); want = [min(touch, pick), touch, pick] + m
    verdict = '要確認' if .15 <= touch < .3 or (touch >= .3 and .15 <= pick < .3) else '疑い：動画と同じ' if touch < .15 else '疑い：どこを触っても同じ' if pick < .15 else '操作が効いている'
    ok = c[1] == verdict and all(abs(float(a) - b) <= .00501 for a, b in zip(c[2:10], want)); bad += not ok; print('OK ' if ok else 'NG ', c[0].ljust(14), verdict, ' '.join(f'{v:.2f}' for v in want))
print('不一致', bad, '件') if bad else print('すべて一致'); sys.exit(bad > 0)

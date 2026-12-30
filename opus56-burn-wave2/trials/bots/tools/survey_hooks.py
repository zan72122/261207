#!/usr/bin/env python3
"""ゲームの状態を外から読める窓口（window.__名前）が、リポジトリのゲームにどれだけ付いているかを数える。
先に全枝を取得しておく: git fetch origin '+refs/heads/*:refs/remotes/origin/*'
使い方: python3 tools/survey_hooks.py
"""
import re, subprocess
from collections import Counter

git = lambda *a: subprocess.run(['git', *a], capture_output=True, text=True, errors='replace').stdout
seen, own = {}, {}
for b in git('for-each-ref', '--format=%(refname)', 'refs/remotes/origin').split():
    for f in git('ls-tree', '-r', '--name-only', '--full-tree', b).split('\n'):
        m = re.fullmatch(r'(games/[^/]+)/index\.html', f)
        if m and m[1] not in seen: seen[m[1]] = b
for g, b in sorted(seen.items()):
    own[g] = set(re.findall(r'window\.(__[A-Za-z0-9_]+) *=', git('show', f'{b}:{g}/index.html'))) - {'__THREE__'}
names = Counter(x for h in own.values() for x in h)
print(f'ゲームのフォルダ {len(own)}個、窓口あり {sum(1 for h in own.values() if h)}個、名前 {len(names)}通り')
print('多い名前:', '、'.join(f'{k} {n}個' for k, n in names.most_common(5)))

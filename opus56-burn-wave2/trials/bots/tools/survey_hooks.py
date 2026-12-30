#!/usr/bin/env python3
"""リポジトリにあるゲームに、この測定台をすぐ使えるかを数える（1分以内）。
  (1) 状態を外から読める窓口（window.__名前）が index.html にあるか
  (2) 測定台が送る PointerEvent を受け取るか（コードに pointerdown があるか。ライブラリや検査用のファイルは除く）
先に全枝を取得しておく: git fetch origin '+refs/heads/*:refs/remotes/origin/*'
使い方: python3 tools/survey_hooks.py
"""
import re, subprocess
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

git = lambda *a: subprocess.run(['git', *a], capture_output=True, text=True, errors='replace').stdout
seen, files = {}, {}
for b in git('for-each-ref', '--format=%(refname)', 'refs/remotes/origin').split():
    tree = git('ls-tree', '-r', '--name-only', '--full-tree', b).split('\n')
    for f in tree:
        m = re.fullmatch(r'(games/[^/]+)/index\.html', f)
        if m and m[1] not in seen:
            seen[m[1]] = b
            files[m[1]] = [x for x in tree if x.startswith(m[1] + '/') and re.search(r'\.(html|m?js)$', x) and not re.search(r'(three|vendor|lib|node_modules|test|shot|tools?)[/.\-_]', x, re.I)]
def look(g):
    own = set(re.findall(r'window\.(__[A-Za-z0-9_]+) *=', git('show', f'{seen[g]}:{g}/index.html'))) - {'__THREE__'}
    return own, any('pointerdown' in git('show', f'{seen[g]}:{f}') for f in files[g])
with ThreadPoolExecutor(8) as pool: found = list(pool.map(look, sorted(seen)))
names = Counter(x for own, _ in found for x in own)
print(f'ゲームのフォルダ {len(found)}個、窓口あり {sum(1 for own, _ in found if own)}個、名前 {len(names)}通り、pointerdown を使う {sum(p for _, p in found)}個')
print('多い名前:', '、'.join(f'{k} {n}個' for k, n in names.most_common(5)))

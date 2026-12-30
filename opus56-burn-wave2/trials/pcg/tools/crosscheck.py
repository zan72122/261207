"""検証器の検証。JS版とは別の考え方でルールを書き直し、全 2,000 盤面で「解けるか」「最短手数」を突き合わせる。
JS版: 1手 = 板の移し替え、主人公は「歩ける範囲」で表す。
こちら: 主人公が1マスの足場に立ち、歩く・拾う・置くを別々の動作として 0-1 BFS で調べる。
python3 tools/crosscheck.py            全 2,000 盤面を4並列で確認
"""
import json, os, sys
from collections import deque
from multiprocessing import Pool
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
DIRS = ((1, 0), (-1, 0), (0, 1), (0, -1))

def solve(b, cap=2_000_000):
    W, H = b['w'] + 1, b['h']
    rock = {tuple(r) for r in b['rocks']}
    land = lambda c: c[0] in (0, W) or c in rock
    norm = lambda c: ('S',) if c[0] == 0 else ('G',) if c[0] == W else c
    def feet(n):
        return [(0, y) for y in range(H)] if n == ('S',) else [(W, y) for y in range(H)] if n == ('G',) else [n]
    def water(c, d, L): return [(c[0] + d[0] * k, c[1] + d[1] * k) for k in range(1, L)]
    def between(p):
        (x1, y1), (x2, y2) = p
        L = abs(x2 - x1) + abs(y2 - y1); d = ((x2 > x1) - (x2 < x1), (y2 > y1) - (y2 < y1))
        return water((x1, y1), d, L)
    planks = []
    for p in b['planks']:
        planks.append((p['len'], None if p['at'] == 'S' else tuple(sorted(((p['at'][0], p['at'][1]), (p['at'][2], p['at'][3]))))))
    start = (('S',), None, tuple(sorted(planks, key=repr)))   # 立っている所, 手に持つ板の長さ, 残りの板
    dist, q = {start: 0}, deque([start])
    while q:
        s = q.popleft(); d0 = dist[s]; me, hand, ps = s
        if me == ('G',) and hand is None: return d0
        nxt = []
        for L, p in ps:                                        # 歩く
            if p:
                a, c = norm(p[0]), norm(p[1])
                if me == a: nxt.append((0, (c, hand, ps)))
                elif me == c: nxt.append((0, (a, hand, ps)))
        if hand is None:                                       # 拾う (ここで1手と数える)
            for i, (L, p) in enumerate(ps):
                if (p is None and me == ('S',)) or (p and me in (norm(p[0]), norm(p[1]))):
                    nxt.append((1, (me, L, ps[:i] + ps[i + 1:])))
        else:                                                  # 置く
            if me == ('S',): nxt.append((0, (me, None, tuple(sorted(ps + ((hand, None),), key=repr)))))
            busy = {c for _, p in ps if p for c in between(p)}
            for f in feet(me):
                for d in DIRS:
                    e = (f[0] + d[0] * hand, f[1] + d[1] * hand)
                    if not (0 <= e[0] <= W and 0 <= e[1] < H) or not land(e) or norm(e) == me: continue
                    if f[0] in (0, W) and d[0] == 0: continue
                    mid = water(f, d, hand); pl = tuple(sorted((f, e)))
                    if any(land(c) or c in busy for c in mid) or any(p == pl for _, p in ps): continue
                    nxt.append((0, (me, None, tuple(sorted(ps + ((hand, pl),), key=repr)))))
        for w, t in nxt:
            if d0 + w < dist.get(t, 1 << 30):
                dist[t] = d0 + w; (q.append if w else q.appendleft)(t)
        if len(dist) > cap: return 'cap'
    return -1

def one(line):
    b = json.loads(line); r = solve(b); return b['i'], b['len'] if b['ok'] else -1, r

if __name__ == '__main__':
    bad = 0; out = {}
    with Pool(4) as pool:
        for m in 'ab':
            res = pool.map(one, open(os.path.join(D, f'boards_{m}.jsonl')).read().splitlines(), chunksize=25)
            ng = [r for r in res if r[1] != r[2]]; bad += len(ng)
            out[m] = {'boards': len(res), 'agree': len(res) - len(ng), 'mismatch': ng[:10]}
    json.dump(out, open(os.path.join(D, 'crosscheck.json'), 'w')); print(out); sys.exit(bad > 0)

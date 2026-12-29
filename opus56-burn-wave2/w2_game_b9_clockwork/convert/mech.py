"""mech.py MECH.json WORLD.json OUT.json — 軸の一覧を実時間用にまとめる。
動力の区切り（六つの受け持ち）は、噛み合う歯の間ではなく、軸の途中の継ぎ手に置く：
 0 ぜんまい塔  1 歯車花壇  2 水車  3 広場の遊星歯車  4 北の花畑と運河  5 大橋・風車・塔  6 時計の針（遊びの時刻で動く）
一本の軸の両端が別の受け持ちになる所は、軸を二つに写して片方を付け替える。"""
import json, sys, collections
d = json.load(open(sys.argv[1])); w = json.load(open(sys.argv[2])); S = d['shafts']; G = d['gears']
par = [-1 if s['drive'] == 0 else (G[s['a']]['shaft'] if s['drive'] == 1 else s['a']) for s in S]
CUT = {0: 0, 3: 1, 8: 2, 18: 3, 141: 4, 26: 5}
OVR = {'parterre.gear.0': (2, 1), 'northbank.crossing.a': (125, 4), 'northline.flywheel.bevel.a': (26, 5)}
grp = [0] * len(S)
def g_of(i):
    while i not in CUT: i = par[i]
    return CUT[i]
for i in range(len(S)): grp[i] = g_of(i)
sys.setrecursionlimit(9999)
grp[138] = 1                       # g6 は花壇の受け持ち
for i, s in enumerate(S):
    if abs(s['w']) < .0021: grp[i] = 6
out = [[*[round(v, 5) for v in s['p']], *[round(v, 6) for v in s['A']], s['w'], grp[i]] for i, s in enumerate(S)]
name = {s[0]: i for i, s in enumerate(w['sems'])}; ov = []
for nm, (sh, g) in OVR.items():
    out.append(out[sh][:7] + [g])
    if nm in name: ov.append([name[nm], sh, len(out) - 1])
gears = {}
pairs = []
for a, b, *_ in d['pairs']: pairs.append([name.get(G[a]['name'], -1), name.get(G[b]['name'], -1)])
json.dump({'shafts': out, 'over': ov, 'pairs': pairs}, open(sys.argv[3], 'w'), separators=(',', ':'))
print('shafts', len(out), 'groups', collections.Counter(o[7] for o in out), 'override parts', ov, 'pairs named', sum(p[0] >= 0 and p[1] >= 0 for p in pairs), '/', len(pairs))

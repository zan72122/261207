"""区画×ノルマの表を info.json から数えて PROGRESS.md の <!--QUOTA--> の間へ書く。 python -m core.quota"""
import json, os, re, collections
from core.paths import ROOT
NEED = dict(landmark=1, mid=5, small=20, trace=3, story=1); JP = dict(landmark='目玉', mid='中物', small='小物', trace='痕跡', story='物語')
RING = dict(z1_town='R1 中央（月の町・月の楼閣）', z2_west='R1 西（西岸と細い流れ）', z3_east='R1 東（東岸・橋・隊商宿）', z4_city='R2 北（砂の都の塔群）', z5_farwest='R2 北西（遠い西の砂丘と集落）', z6_fareast='R2 東・南（砂の帆船・南の野営）', z0_shore='R0 南岸（親の担当）')
def rows():
    d = os.path.join(ROOT, 'zones'); out = []
    for z in RING:
        f = os.path.join(d, z, 'out', 'info.json')
        if not os.path.exists(f): continue
        I = json.load(open(f)); c = collections.Counter((q['name'].split('/')[0], q['kind']) for q in I['quota'])
        for s in (('a', 'b') if z == 'z0_shore' else 'abc'):
            n = {k: c[(s, k)] for k in NEED}; ok = all(n[k] >= NEED[k] for k in NEED); out.append((z, s, n, ok, I['stats']))
    return out
def table():
    L = ['| 区画（リング・方向） | 小区画 | 目玉 1 | 中物 5 | 小物 20 | 痕跡 3 | 物語 1 | 数の達成 |', '|---|---|---|---|---|---|---|---|']
    for z, s, n, ok, st in rows(): L.append(f'| {RING[z]} | {s} | ' + ' | '.join(str(n[k]) for k in NEED) + f' | {"✔" if ok else "—" if z != "z0_shore" else "（必達コア。姫と泉が目玉）"} |')
    return '\n'.join(L)
if __name__ == '__main__':
    p = os.path.join(ROOT, 'PROGRESS.md'); s = open(p).read(); t = '<!--QUOTA-->\n' + table() + '\n<!--/QUOTA-->'
    s = re.sub(r'<!--QUOTA-->.*?<!--/QUOTA-->', lambda m: t, s, flags=re.S) if '<!--QUOTA-->' in s else s + '\n## 区画×ノルマ（info.json の的を数えた表。絵で見えるかは critique/ の監査で確かめる）\n完了条件：各小区画が「目玉1・中物5・小物20・痕跡3・物語1」以上、かつ監査で S0〜S2 が残っていない。\n\n' + t + '\n'
    open(p, 'w').write(s); print(table())

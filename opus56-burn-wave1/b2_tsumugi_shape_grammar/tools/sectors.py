"""区画ごとの実数：python3 tools/sectors.py → 場面の実ファイル（cache/s#.json の部品と配置）を数え直す。各区画の Bag の統計は使わない"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.join(sys.path[0], 'world'))
from world.layout import *
N = ['S1 参道・橋・大階段・泉', 'S2 回廊と左の庭', 'S3 珊瑚庭園', 'S4 真珠宮殿', 'S5 海底都市', 'S6 海']; T = np.zeros(4)
print('| 区画 | 部品 | 配置 | 固有の実体 | 見かけの実体 |\n|---|---|---|---|---|')
for i in range(6):
    seen = set(); v = np.zeros(4)
    for o in json.load(open(os.path.join(CACHE, f's{i + 1}.json')))['objects']:
        d = load(o['file']); n = (len(d['I']) if 'I' in d else 0) or (len(d['CP']) if 'CP' in d else 0) or len(d['P']); k = os.path.getsize(os.path.join(ROOT, o['insts'])) // 60 if 'insts' in o else 1
        if o['file'] not in seen: seen.add(o['file']); v[2] += n; v[0] += 1
        v[1] += k; v[3] += k * n
    T += v; print(f'| {N[i]} | {int(v[0])} | {int(v[1]):,} | {v[2] / 1e6:.2f}M | {v[3] / 1e6:,.0f}M |')
print(f'| 計 | {int(T[0]):,} | {int(T[1]):,} | {T[2] / 1e6:.2f}M | {T[3] / 1e6:,.0f}M |')

# measure_scale.py — real sizes [m] of the things of B1, from the list of every seen copy written by the converter (bounds in the world), and the colours of its materials.
#   python3 -I tools/worldview/measure_scale.py insts.tsv movers.tsv mats.tsv princess.txt > scale.json     (princess.txt = "lowest highest widthx widthz" of the princess model)
import sys, json, collections
import numpy as np
G = collections.defaultdict(list); M = collections.Counter(); tot = 0
for f in sys.argv[1:3]:
    for l in open(f): c = l.rstrip('\n').split('\t'); k = c[1].split('|')[0]; G[k].append([float(v) for v in c[4].split()]); tot += 1
def of(kind, what):
    b = np.array(G[kind]); e = b[:, 3:] - b[:, :3]; v = e[:, 1] if what == '高さ' else e[:, [0, 2]].max(1) if what == '長さ' else np.sort(e, 1)[:, 2]
    p = lambda q: round(float(np.percentile(v, q)), 2); d = np.hypot((b[:, 0] + b[:, 3]) / 2, (b[:, 2] + b[:, 5]) / 2)
    return {'測った所': what, '種類名': kind, '個数': len(v), '最小': p(0), '5%': p(5), '中央': p(50), '95%': p(95), '最大': p(100), '原点からの距離の中央': round(float(np.median(d)))}
R = {'数えた物': tot}
for n, (k, w) in {'広間の大柱': ('bake:R0_hall:bigcol6.2_0', '高さ'), '柱': ('column', '高さ'), '広間の植木鉢': ('bake:R0_hall:planter_b4', '高さ'), '大きな壺': ('urn', '高さ'), '貝（開いた貝）': ('clam', '長さ'), 'ほら貝': ('conch', '長さ'), '帆立貝': ('scallop', '長さ'), 'ひとで': ('starfish', '長さ'), '真珠の玉': ('ball', '高さ'), 'つり灯り': ('lantern', '高さ'), '橋の灯り': ('bake:R1_center:brlamp', '高さ'), '窓': ('window', '高さ'), '貝のいす': ('bake:R1_east:ShellChair0', '高さ'), '旗と日よけ': ('banner', '高さ'), '海底都市の家': ('bake:R2_center:TH8', '高さ'), '小舟': ('w2_boat', '長さ'), '魚': ('fish', '一番長い辺'), 'くらげ': ('jellyfish', '高さ'), '亀': ('turtle', '長さ'), 'マンタ': ('manta', '長さ'), 'くじら': ('e2_whale', '長さ'), 'たつのおとしご': ('seahorse', '高さ'), '大きな海藻': ('kelp', '高さ'), '海の扇（やぎ）': ('fan', '高さ'), '脳珊瑚': ('brain', '長さ'), '枝珊瑚': ('staghorn', '高さ'), '海草': ('seagrass', '高さ'), 'いそぎんちゃく': ('anemone', '高さ')}.items(): R[n] = of(k, w)
a = [float(v) for v in open(sys.argv[4]).read().split()]; R['姫(宝冠まで)'] = {'測った所': '高さ', '種類名': '姫のモデルの頂点', '床から宝冠の先': round(a[1], 3), 'ドレスの幅x': round(a[2], 3), 'ドレスの奥行z': round(a[3], 3)}
C = {}; 
for l in open(sys.argv[3]):
    c = l.rstrip('\n').split('\t'); C[c[1]] = {'地の色 [L,C,H]': [float(v) for v in c[16].split()], '混ざる色 [L,C,H]': [float(v) for v in c[17].split()], '模様': c[2]}
pick = {'広間の石': 'hall_stone', '床の白': 'floor_a', '床の水色': 'floor_c', '真珠の白': 'pearl_white', '真珠の桃': 'pearl_pink', '真珠の金': 'pearl_gold', '真珠の藤': 'pearl_lilac', '真珠の水': 'pearl_aqua', '大貝の外': 'shell_growth', '大貝の内': 'nacre_light', '大貝の外套膜': 'mantle_pink', '金': 'gold', '青緑の屋根': 'roof_teal', 'ばら色の屋根': 'roof_rose', '布ばら': 'cloth_rose', '布水': 'cloth_aqua', '珊瑚桃': 'coral_pink', '珊瑚赤紫': 'coral_magenta', '珊瑚橙': 'coral_orange', '珊瑚黄': 'coral_yellow', '海草': 'seagrass', '魚金': 'fish_gold', '魚青': 'fish_blue', '魚銀': 'fish_silver'}
R = {'寸法': R, '材質の色': {k: C[v] for k, v in pick.items() if v in C}, '材質の数': len(C), '材質の彩度の最大': (lambda m: {'材質': m, 'C': max(C[m]['地の色 [L,C,H]'][1], C[m]['混ざる色 [L,C,H]'][1])})(max(C, key=lambda m: max(C[m]['地の色 [L,C,H]'][1], C[m]['混ざる色 [L,C,H]'][1]) if not m.startswith('lamp') else 0))}
json.dump(R, sys.stdout, ensure_ascii=False, indent=1)

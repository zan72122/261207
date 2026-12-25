# measure_scale.py — real sizes [m] of the things of the harbour, from semantics.json (31,692 things) and from the vertices of princess.glb.
#   python3 -I tools/worldview/measure_scale.py semantics.json dist/princess.glb > scale.json
import sys, json, struct
import numpy as np
E = json.load(open(sys.argv[1]))['entries']; G = {}
for e in E: e.get('kind') and G.setdefault(e['kind'], []).append(e['bounds']); # bounds = width x, height y, depth z of the model before it is turned
def of(kind, what): # what: 高さ = y, 長さ = the longer side on the ground, 幅 = x
    b = np.array(G[kind], float); v = b[:, 1] if what == '高さ' else b[:, [0, 2]].max(1) if what == '長さ' else b[:, 0]
    return {'個数': len(v), '最小': round(float(v.min()), 2), '5%': round(float(np.percentile(v, 5)), 2), '中央': round(float(np.median(v)), 2), '95%': round(float(np.percentile(v, 95)), 2), '最大': round(float(v.max()), 2)}
R = {}
L = {'町の人': ('townsperson', '高さ'), '港の人': ('harbour_folk', '高さ'), '雪だるま': ('snowman', '高さ'), '犬': ('dog', '高さ'), '馬': ('horse', '長さ'), 'かもめ': ('gull', '幅'), 'あざらし': ('seal', '長さ'), '白鳥': ('swan', '長さ'), '街灯': ('street_lamp', '高さ'), '雪のランタン': ('snowlantern', '高さ'), '氷のランタン': ('icelantern', '高さ'), '市の屋台': ('market_stall', '高さ'), '樽': ('barrel', '高さ'), 'ベンチ': ('bench', '長さ'), '鉢植えの樅': ('potted_fir', '高さ'), '町家': ('town_house', '高さ'), '商館': ('merchant_house', '高さ'), '丘の家': ('hill_house', '高さ'), '市庁舎(時計塔)': ('town_hall', '高さ'), '市場広間': ('market_hall', '高さ'), '教会': ('church', '高さ'), '広場の大ツリー': ('christmas_tree', '高さ'), '冬市のツリー': ('market_christmas_tree', '高さ'), '灯台': ('lighthouse', '高さ'), '大型帆船(長さ)': ('tall_ship', '長さ'), '大型帆船(高さ)': ('tall_ship', '高さ'), '漁船スマック(長さ)': ('smack', '長さ'), '手こぎ舟': ('rowing_boat', '長さ'), '客車・機関車(長さ)': ('train_car', '長さ'), '客車・機関車(高さ)': ('train_car', '高さ'), '陸橋の橋脚': ('viaduct_pier', '高さ'), '風車': ('windmill', '高さ')}
for n, (k, w) in L.items(): R[n] = {'測った所': w, '種類名': k, **of(k, w)}
for t, n, w in [('door', '扉', '高さ'), ('door', '扉(幅)', '幅'), ('window', '窓', '高さ'), ('clock', '時計の文字盤', '幅')]:
    b = np.array([e['bounds'] for e in E if e['type'] == t], float); v = b[:, 1 if w == '高さ' else 0]; R[n] = {'測った所': w, '種類名': 'type=' + t, '個数': len(v), '最小': round(float(v.min()), 2), '中央': round(float(np.median(v)), 2), '最大': round(float(v.max()), 2), '5%': round(float(np.percentile(v, 5)), 2), '95%': round(float(np.percentile(v, 95)), 2)}
# ---- the princess: the real height of the model
f = open(sys.argv[2], 'rb').read(); n = struct.unpack('<I', f[12:16])[0]; J = json.loads(f[20:20 + n]); lo, hi = [], []; info = []
for nd in J['nodes']:
    if 'mesh' not in nd: continue
    s, t = np.array(nd.get('scale', [1, 1, 1]), float), np.array(nd.get('translation', [0, 0, 0]), float)
    for p in J['meshes'][nd['mesh']]['primitives']:
        a = J['accessors'][p['attributes']['POSITION']]; d = {5120: 127, 5122: 32767, 5121: 255, 5123: 65535}.get(a['componentType'], 1) if a.get('normalized') else 1; x, y = np.array(a['min']) / d * s + t, np.array(a['max']) / d * s + t; lo.append(np.minimum(x, y)); hi.append(np.maximum(x, y)); info.append((nd.get('name'), np.round(lo[-1], 3).tolist(), np.round(hi[-1], 3).tolist()))
R['姫(宝冠まで)'] = {'測った所': '高さ', '種類名': 'princess.glb の頂点', '最小y': round(float(min(l[1] for l in lo)), 3), '最大y': round(float(max(h[1] for h in hi)), 3)}; R['姫の裾'] = {'測った所': '幅', '種類名': 'princess.glb の頂点', '幅x': round(float(max(h[0] for h in hi) - min(l[0] for l in lo)), 3)}
D = lambda p: round(float(np.hypot(p[0], p[2])), 0); far = {k: next(e for e in E if e.get('kind') == k)['position'] for k in ['christmas_tree', 'town_hall', 'lighthouse', 'tall_ship', 'church', 'abbey']}; R['姫の立つ所からの距離'] = {k: D(p) for k, p in far.items()}
json.dump(R, sys.stdout, ensure_ascii=False, indent=1); print(info, file=sys.stderr)

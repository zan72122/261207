# make_measured.py LIGHT.json SCALE.json IMAGE.json REFERENCE.json SCENE.json > measured.yaml — puts the measurements together; nothing in measured.yaml is typed by hand
import sys, json
import yaml
L, S, I, REF, SC = [json.load(open(f)) for f in sys.argv[1:6]]; REF = REF['参考作品']
class F(dict): pass
class Q(list): pass
class D(yaml.SafeDumper): pass
D.add_representer(F, lambda d, v: d.represent_mapping('tag:yaml.org,2002:map', v.items(), flow_style=True)); D.add_representer(Q, lambda d, v: d.represent_sequence('tag:yaml.org,2002:seq', v, flow_style=True)); D.ignore_aliases = lambda *a: True
def flow(v): return F({k: flow(x) for k, x in v.items()}) if isinstance(v, dict) else Q(flow(x) for x in v) if isinstance(v, list) else v
KEY = ['明るさL平均', '暖色%', '寒色%', '中間%', '彩度C_中央', '彩度C_99%', '彩度C_最大', '濃い色%', '緑から青緑%', '濃い寒色%', '純白', '純黒', '灰']; P = I['納品画']; use = [k for k in P if not k.startswith('07')]
span = {k: Q([min(P[c][k] for c in use), max(P[c][k] for c in use)]) for k in KEY[:10]}
hue = {n: F({'赤〜黄 0-90度': round(sum(r['色相10度ごと%'][0:9]), 1), '緑〜青緑 90-250度': round(sum(r['色相10度ごと%'][9:25]), 1), '青〜青紫 250-300度': round(sum(r['色相10度ごと%'][25:30]), 1), '紫〜桃 300-360度': round(sum(r['色相10度ごと%'][30:36]), 1)}) for n, r in P.items()}
M = {
 'これは何か': '本体（B1「真珠の海底宮殿と小さな姫」）の納品画とモデル、本人が高く評価した参考作品（雪明かりの港町）の納品画、組み直したゲーム版の場面から測った値。WORLDVIEW.yaml の「数値の規則」の根拠。測定スクリプトが書き出したもので、手では直さない（直す時は測り直す）。値はすべて自己申告（作者自身の計測）で、第三者の確認は受けていない。',
 '測った物': {
  '納品画': 'ブランチ claude/peaceful-ritchie-bb4tb5 の opus56-burn-wave1/b1_cpp_shape_grammar/shots/ の8枚',
  '元のコード': '同じ場所の src/look.cpp・src/materials.cpp・grammar/・sectors/（日の光・水の光・灯り・材質の色は、ここに OKLCH で書かれている）',
  'モデル': '元のコードを走らせて組み立てた世界（909,692個の複製）のうち、ゲームのカメラの範囲から見える ' + f"{S['寸法']['数えた物']:,}" + '個の実寸',
  '参考作品': '「雪明かりの港町」（opus56-burn-wave1/b3_mitsuba_harbor/shots/ のうち、下の表に名前のある画）',
  'ゲーム版の場面': 'world/ の規則から組み立てた世界の一覧（insts.tsv）と、convert/w2_dusk.h の光の数'},
 '測り直し方': ['python3 -I tools/worldview/measure_image.py 納品画=shots > image.json', 'python3 -I tools/worldview/measure_light.py B1のフォルダ > light.json', 'python3 -I tools/worldview/measure_scale.py insts.tsv movers.tsv mats.tsv princess.txt > scale.json   # 表は convert/ の変換が書き出す', 'python3 -I tools/worldview/measure_image.py 参考作品=港町のshots > reference.json', 'python3 -I tools/worldview/measure_scene.py 変換の作業フォルダ > scene.json', 'python3 tools/worldview/make_measured.py light.json scale.json image.json reference.json scene.json > measured.yaml'],
 '言葉の決め方': {
  '暖色・寒色': 'OKLab の青黄の軸 b が +0.0075 より大きい画素を暖色、−0.0075 より小さい画素を寒色、間を中間とする。0.0075 は、本体の現像が必ず残す最小の彩度と同じ値（src/post.cpp）',
  '濃い色': 'OKLCH の彩度 C > 0.11 かつ明るさ L > 0.45 の画素', '緑から青緑': 'C > 0.04 かつ色相 100〜250度', '濃い寒色': '濃い色のうち色相 100〜350度（緑・青・紫・桃）',
  '色温度': '光の色（線形sRGB）を CIE 1960 uv に直し、黒体の線の一番近い点の温度。duv は線からのずれ（＋は緑寄り、−は桃寄り）。CIE の等色関数は Wyman ほか 2013 の近似式。検算の誤差は 1.1% 以内'},
 '光源の色温度': {k: flow(v) for k, v in L.items()},
 '材質の色（OKLCH）': {**{k: flow(v) for k, v in S['材質の色'].items()}, '一番濃い材質': flow(S['材質の彩度の最大']), '材質の数': S['材質の数']},
 '画面の色': {'納品画': {n: F({k: r[k] for k in KEY}) for n, r in P.items()}, '遊べる高さから見た7枚の幅（俯瞰を除く）': span, '色相の内わけ%': hue},
  '参考作品の画面の色（雪明かりの港町）': {'画': {n: F({k: r[k] for k in KEY}) for n, r in REF.items()}, '幅': {k: Q([min(r[k] for r in REF.values()), max(r[k] for r in REF.values())]) for k in KEY[:10]}},
 '寸法 [m]': {k: flow(v) if isinstance(v, dict) else v for k, v in S['寸法'].items()},
 'ゲーム版の場面（組み直した後）': {k: {a: flow(b) for a, b in v.items()} if isinstance(v, dict) else v for k, v in SC.items()}}
yaml.dump(M, sys.stdout, Dumper=D, allow_unicode=True, sort_keys=False, width=1000)

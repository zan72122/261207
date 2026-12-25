# make_measured.py LIGHT.json SCALE.json IMAGE.json IDEAS.json IDEAS_NOW.json > measured.yaml — puts the measurements together; every block says where it comes from and how it was measured. Nothing in measured.yaml is typed by hand except the sources of the material colours below
import sys, json
import yaml
L, S, I, X, X2 = [json.load(open(f)) for f in sys.argv[1:6]]; ST = ['薄暮', '全灯', '祝祭', '消灯']; cams = list(dict.fromkeys(k.split('__')[0] for k in I['拡充前'])); order = [c for c in ['全景', '姫', '顔', '素材', '中景', '遠景', '通り', '海'] if c in cams]
class F(dict): pass
class Q(list): pass
class D(yaml.SafeDumper): pass
D.add_representer(F, lambda d, v: d.represent_mapping('tag:yaml.org,2002:map', v.items(), flow_style=True)); D.add_representer(Q, lambda d, v: d.represent_sequence('tag:yaml.org,2002:seq', v, flow_style=True)); D.ignore_aliases = lambda *a: True
def flow(v): return F({k: flow(x) for k, x in v.items()}) if isinstance(v, dict) else Q(flow(x) for x in v) if isinstance(v, list) else v
rows = lambda d: {k: flow(v) for k, v in d.items()}
KEY = ['明るさL平均', '暖色%', '寒色%', '彩度C_99%', '彩度C_最大', '濃い色%', '緑から青緑%', '濃い寒色%', '自発光%']; pick = lambda r: F({k: r[k] for k in KEY if r.get(k) is not None})
B = I['拡充前']; table = {c: {s: pick(B[f'{c}__{s}']) for s in ST} for c in order}
span = {s: {k: Q([min(B[f'{c}__{s}'][k] for c in order), max(B[f'{c}__{s}'][k] for c in order)]) for k in KEY} for s in ST}
def worst(n): return {s: F({k: (lambda d: [round(d[0], 3), d[1]])(max(((I[n][f'{c}__{s}'][k] - B[f'{c}__{s}'][k], c) for c in order), key=lambda q: abs(q[0]))) for k in ['明るさL平均', '暖色%', '寒色%', '濃い色%', '緑から青緑%', '濃い寒色%', '自発光%']}) for s in ST}
hue = {}
for n, r in I['納品画'].items(): h = r['色相10度ごと%']; hue[n] = F({'赤〜黄 0-90度': round(sum(h[0:9]), 1), '緑〜青緑 90-250度': round(sum(h[9:25]), 1), '青〜青紫 250-300度': round(sum(h[25:30]), 1), '紫〜桃 300-360度': round(sum(h[30:36]), 1)})
M = {
 'これは何か': '本体の承認済みの絵とモデルから測った値。WORLDVIEW.yaml の「数値の規則」の根拠。測定スクリプトが書き出したもので、手では直さない（直す時は測り直す）。値はすべて自己申告（作者自身の計測）で、第三者の確認は受けていない。',
 '測った物': {
  '納品画': 'ブランチ claude/amazing-dijkstra-z2qf7y の opus56-burn-wave1/b4_breeding_face_harbor/shots/ の8枚（コミット df752f6）',
  '元のコード': '同じ場所の src/ と zones/（灯り・夕日・空・材質の色は、ここに OKLCH で書かれている）',
  '拡充前の本体': 'dist/checkpoint_03/（拡充16案が入る前の、遊べる版）',
  'モデル': 'semantics.json（31,692件の実寸）と dist/princess.glb（姫の頂点）'},
 '測り直し方': ['node tests/worldview/shoot.mjs 出力先        # WORLDVIEW.yaml の固定カメラで撮る（DIST=dist/checkpoint_03 で拡充前）', 'node tests/worldview/shoot_ideas.mjs 出力先  # 触った時の反応の、一番目立つ瞬間', 'python3 tools/worldview/measure_light.py / measure_scale.py / measure_image.py / measure_ideas.py → make_measured.py'],
 '言葉の決め方': {
  '暖色・寒色': 'OKLab の青黄の軸 b が +0.0075 より大きい画素を暖色、−0.0075 より小さい画素を寒色、間を中間とする。0.0075 は、本体の現像が必ず残す最小の彩度と同じ値（src/post.cpp の mn）',
  '濃い色': 'OKLCH の彩度 C > 0.11 かつ明るさ L > 0.45 の画素', '緑から青緑': 'C > 0.04 かつ色相 100〜250度', '濃い寒色': '濃い色のうち色相 100〜350度（緑・青・紫・桃）',
  '自発光': '自分で光る面（灯った窓のガラス・ランプ・炎・火花・遠くの街の灯）が占める画素。画面と同じ形で光る面だけを白く塗った図を描いて数えた。納品画には図が無いので測っていない',
  '色温度': '光の色（線形sRGB）を CIE 1960 uv に直し、黒体の線の一番近い点の温度。duv は線からのずれ（＋は緑寄り、−は桃寄り）。CIE の等色関数は Wyman ほか 2013 の近似式'},
 '光源の色温度': {'検算': flow(L['検算']), '町の灯り（ランプ・窓・ろうそく・電飾）': {k: flow(v) for k, v in L['町の灯り'].items()}, '窓の灯り': rows(L['窓の灯り']), '炭火・かがり火': {k: flow(v) for k, v in L['炭火・かがり火'].items()}, '夕日': flow(L['夕日']), '空の光（雪の平らな面に届く分）': rows(L['空の光']), '月': flow(L['月']), '星': flow(L['星']), 'ゲームが使う灯りの色 uLampC': flow(L['ゲームの灯りの色 uLampC (1.654,.877,.294)']), 'それ以外の色の灯り（元のコードに直接書かれた物）': flow(L['それ以外の色の灯り']), '上の一覧の場所': ['zones/z2/grand.cpp:75 消防の建物の赤い灯', 'zones/z3/props.cpp:34 丘のツリーの飾り玉', 'zones/z5/rail.cpp:94 鉄道の赤い灯', 'zones/z6/landmarks.cpp:50 ケーブルカーの柱の赤い灯'], 'それ以外の色の灯り（変数で書かれた物。読んで確かめた）': ['教会・小教会・城の礼拝堂のステンドグラス: zones/z3/kit.cpp:23,25／zones/z2/grand.cpp:79／zones/z5/common.cpp:55', '船の航海灯（赤・緑）: zones/z4/hull.cpp:45', '鉄道の信号と航路の標識（赤・緑）: zones/z5/extras.cpp:12,98', '浮標の灯（赤・緑）: zones/z4/util.cpp:37／zones/z6/sea.cpp:14'], '拡充で足した光源': rows(L['拡充の光源'])},
 '材質の色（元のコードの OKLCH。[明るさL, 彩度C, 色相H]）': {'雪': Q([.945, .014, 248]), '雪の影': Q([.90, .022, 258]), '姫のケープと身頃のビロード': Q([.385, .152, 8]), '姫のサテンの上から下へ': Q([Q([.735, .105, 4]), Q([.790, .080, 356]), Q([.815, .060, 330]), Q([.845, .045, 300])]), '姫の刺繍の金': Q([.83, .105, 84]), '姫の毛皮': Q([Q([.86, .026, 55]), Q([.955, .012, 80])]), '家の壁（zones/z2/layout.txt の pal 0-16）': F({'赤': Q([.47, .115, 32]), '黄土': Q([.75, .085, 77]), 'クリーム': Q([.88, .040, 88]), '松の緑': Q([.43, .050, 165]), '青灰': Q([.58, .045, 243]), 'ばら色': Q([.73, .060, 18]), 'からし': Q([.70, .100, 82]), '薄荷': Q([.78, .040, 165]), 'れんが': Q([.48, .085, 31]), 'えんじ': Q([.40, .100, 18])}), '扉（pal 30-35）': F({'緑': Q([.40, .080, 155]), '赤': Q([.46, .130, 27]), '青': Q([.42, .080, 250]), '黄': Q([.76, .110, 85])}), '窓の暗いガラス': Q([.22, .03, 255]), '壁の塗りの彩度の最大': .115, '出所': 'src/matlib.cpp:5,66／src/costume.cpp:54,55,75,78／zones/z2/layout.txt:3-32'},
 '画面の色': {'納品画8枚': {n: F({k: r[k] for k in KEY[:-1]}) for n, r in I['納品画'].items()}, '納品画8枚の色相の割合%': hue, '拡充前の本体（固定カメラ × 場面）': table, '拡充前の本体の、8台のカメラでの幅 [最小, 最大]': span, '純白・純黒・灰の画素（納品画8枚と拡充前32枚の合計）': sum(r['純白'] + r['純黒'] + r['灰'] for g in ('納品画', '拡充前') for r in I[g].values())},
 '画面の色のずれ（拡充前の本体と同じカメラ・同じ瞬間を比べ、8台のうち一番ずれた値と、そのカメラ）': {'拡充前をもう一度撮っただけ（自然なばらつき）': worst('拡充前2'), '静かな版 checkpoint_19（見直し後。保留の4案入り）': worst('今の版'), '今の版 checkpoint_20（保留の4案を外し、判定役の指摘を直した版）': worst('直した版'), '16案版 checkpoint_17（本人の評価：違和感が大きい）': worst('16案版')},
 '寸法 [m]': rows(S),
 '拡充の反応、checkpoint_19（一番目立つ瞬間。保留の4案を含む）': {k: {a: flow(b) for a, b in v.items() if a in ('足した物', '変わった所', '自発光%', '彩度C_最大', '純白', '純黒', '灰')} for k, v in X.items()},
 '拡充の反応、今の版 checkpoint_20': {k: {a: flow(b) for a, b in v.items() if a in ('足した物', '変わった所', '自発光%', '彩度C_最大', '純白', '純黒', '灰')} for k, v in X2.items()}}
print('# measured.yaml — 実測値（WORLDVIEW.yaml の数の根拠）。tools/worldview/make_measured.py が書き出す'); yaml.dump(M, sys.stdout, Dumper=D, allow_unicode=True, sort_keys=False, width=100000)

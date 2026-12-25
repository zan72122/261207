# check.py — holds a version of the game against the number rules of WORLDVIEW.yaml. Exit code 1 if anything is outside.
#   python3 tools/worldview/check.py [NAME=]DIR…            DIR = pictures of tests/worldview/shoot.mjs (fixed cameras) or of shoot_ideas.mjs (reactions)
#   python3 tools/worldview/check.py --files                the rules themselves: do they contain what was measured, and are the lights of the source code inside
import sys, os, re, glob, math
from multiprocessing import Pool
import yaml
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.join(here, '../..'); sys.path.insert(0, here); from measure_image import measure
W = yaml.safe_load(open(root + '/WORLDVIEW.yaml')); M = yaml.safe_load(open(root + '/measured.yaml')); R = W['数値の規則']; REF = M['画面の色']['拡充前の本体（固定カメラ × 場面）']; bad = []
def inside(v, r): return (r[0] is None or v >= r[0]) and (r[1] is None or v <= r[1])
def say(ok, what): print(('  合う   ' if ok else '  外れる ') + what); ok or bad.append(what)
def files():
    L = M['光源の色温度']; T = R['光源の色温度の範囲']; t = L['町の灯り（ランプ・窓・ろうそく・電飾）']; e = L['炭火・かがり火']; print('規則と実測')
    say(inside(t['K']['最小'], T['町の灯り']) and inside(t['K']['最大'], T['町の灯り']), f"町の灯り {t['K']['最小']}〜{t['K']['最大']} K"); say(all(inside(v, T['炭火とかがり火']) for v in e['K']), f"炭火とかがり火 {e['K']} K"); say(inside(L['夕日']['K'], T['夕日']), f"夕日 {L['夕日']['K']} K"); S = L['空の光（雪の平らな面に届く分）']; say(inside(S['薄暮 (灯りなし)']['計算値K'], T['空の光_薄暮']) and inside(S['全灯・納品画の夕方']['計算値K'], T['空の光_全灯']), '空の光')
    for st, r in R['暖色と寒色の面積比の範囲'].items(): v = [REF[c][st] for c in REF]; say(all(inside(x['暖色%'], r['暖色']) and inside(x['寒色%'], r['寒色']) for x in v), f'{st} の暖色と寒色（固定カメラ{len(v)}台）')
    A = [x for c in REF.values() for x in c.values()]; say(max(x['彩度C_最大'] for x in A) <= R['彩度の上限']['画面のどの画素も'], '彩度の上限'); say(max(x['自発光%'] for x in A) <= R['自発光']['面積比の上限%'], '自発光の上限')
    D = M['寸法 [m]']; name = {'町の人の高さ': '町の人', '扉の高さ': '扉', '窓の高さ': '窓', '街灯の高さ': '街灯', '屋台の高さ': '市の屋台', '町家の高さ': '町家', '丘の家の高さ': '丘の家', '雪だるまの高さ': '雪だるま', '氷のランタンの高さ': '氷のランタン', '手こぎ舟の長さ': '手こぎ舟', '漁船の長さ': '漁船スマック(長さ)', '客車の長さ': '客車・機関車(長さ)', '時計の文字盤の直径': '時計の文字盤', 'あざらしの長さ': 'あざらし', 'かもめの幅': 'かもめ'}
    off = [k for k, n in name.items() if abs(R['代表寸法の範囲'][k][0] - D[n]['5%']) > .05 * D[n]['5%'] + .011 or abs(R['代表寸法の範囲'][k][1] - D[n]['95%']) > .05 * D[n]['95%'] + .011]; say(not off, f'代表寸法 {len(name)}種類 ' + ' '.join(off)); say(abs(D['姫(宝冠まで)']['最大y'] - R['代表寸法の範囲']['姫の高さ'][0]) < .01, f"姫の高さ {D['姫(宝冠まで)']['最大y']} m")
    print('拡充で足した光源の色温度（viewer/src の色から計算）')
    for n, d in L['拡充で足した光源'].items():
        for k, v in d.items(): say(inside(v['K'], T['町の灯り']) and inside(v['duv'], T['黒体の線からのずれ_duv']), f"{n} {k} = {v['K']} K（duv {v['duv']}）")
def folder(name, d):
    fs = sorted(f for f in glob.glob(d + '/*.png') if '.mask' not in f and '.added' not in f)
    with Pool(4) as P: X = {os.path.basename(f)[:-4]: r for f, r in zip(fs, P.map(measure, fs, chunksize=1))}
    fixed = [k for k in X if '__' in k and k.split('__')[0] in REF]; print(f'{name}: {len(X)}枚（固定カメラ {len(fixed)}枚）'); C = R['彩度の上限']
    m = max(X, key=lambda k: X[k]['彩度C_最大']); say(X[m]['彩度C_最大'] <= C['画面のどの画素も'], f"彩度の最大 {X[m]['彩度C_最大']}（{m}）／上限 {C['画面のどの画素も']}"); n = sum(r['純白'] + r['純黒'] + r['灰'] for r in X.values()); say(n == R['純白と純黒と灰の画素'], f'純白・純黒・灰の画素 {n}')
    if not fixed: return
    m = max(fixed, key=lambda k: X[k]['自発光%']); say(X[m]['自発光%'] <= R['自発光']['面積比の上限%'], f"自発光の最大 {X[m]['自発光%']}%（{m}）／上限 {R['自発光']['面積比の上限%']}%")
    m = max(fixed, key=lambda k: X[k]['緑から青緑%']); say(X[m]['緑から青緑%'] <= C['緑から青緑の面積_最大%'] + R['許すずれ']['緑から青緑%'], f"緑から青緑の最大 {X[m]['緑から青緑%']}%（{m}）／上限 {C['緑から青緑の面積_最大%']}＋許すずれ {R['許すずれ']['緑から青緑%']}"); lit = [k for k in fixed if k.endswith(('全灯', '祝祭'))]
    m = max(lit, key=lambda k: X[k]['濃い寒色%']); say(X[m]['濃い寒色%'] <= C['濃い寒色の面積_全灯と祝祭_最大%'] + .05, f"全灯と祝祭の濃い寒色の最大 {X[m]['濃い寒色%']}%（{m}）")
    for st, r in R['暖色と寒色の面積比の範囲'].items():
        ks = [k for k in fixed if k.endswith(st)]; o = [k for k in ks if not (inside(X[k]['暖色%'], [r['暖色'][0] - 2, r['暖色'][1] + 2]) and inside(X[k]['寒色%'], [r['寒色'][0] - 2, r['寒色'][1] + 2]))]; say(not o, f'{st}: 暖色と寒色の面積比の範囲 ' + '、'.join(o))
        for q, t in R['許すずれ'].items(): key = '明るさL平均' if q == '明るさL' else q; k = max(ks, key=lambda k: abs(X[k][key] - REF[k.split('__')[0]][st][key])); v = X[k][key] - REF[k.split('__')[0]][st][key]; say(abs(v) <= t, f'{st}: {q} のずれ {v:+.3f}（{k.split("__")[0]}）／許すずれ {t}')
if __name__ == '__main__':
    for a in sys.argv[1:] or ['--files']: files() if a == '--files' else folder(*(a.split('=', 1) if '=' in a else (os.path.basename(a), a)))
    print('外れた規則', len(bad)); sys.exit(1 if bad else 0)

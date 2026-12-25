# check.py — holds the rules of WORLDVIEW.yaml against measured.yaml, and pictures of the game against the rules. Exit code 1 if anything is outside.
#   python3 tools/worldview/check.py --files            do the rules contain what was measured?
#   python3 tools/worldview/check.py DIR [IMAGE.json]   DIR = pictures of tests/worldview/shoot.mjs (fixed cameras)
import sys, os, glob, json
from multiprocessing import Pool
import yaml
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.join(here, '../..'); sys.path.insert(0, here); from measure_image import measure
W = yaml.safe_load(open(root + '/WORLDVIEW.yaml')); M = yaml.safe_load(open(root + '/measured.yaml')); R = W['数値の規則']; P = M['画面の色']['納品画']; bad = []
inside = lambda v, r: r[0] <= v <= r[1]
def say(ok, what): print(('  合う   ' if ok else '  外れる ') + what); ok or bad.append(what)
def files():
    L = M['光源の色温度']; G = M['ゲーム版の場面（組み直した後）']; T = R['光源の色温度の範囲']; print('規則と実測'); d = G['三つの光']['日の光']; say(inside(d['K'], T['日の光']), f"日の光 {d['K']} K"); k = L['ランプ（置かれた灯り）']; say(inside(k['K']['最小'], T['窓と灯り']) and inside(k['K']['最大'], T['窓と灯り']), f"電球色の灯り {k['K']['最小']}〜{k['K']['最大']} K"); say(all(inside(v, T['黒体の線からのずれ_duv_電球色']) for v in k['duv']), f"電球色の duv {k['duv']}")
    say(all(226 <= v['H'] <= 262 and .060 <= v['C'] <= .082 for v in G['三つの光']['水の青'].values()), '水の青の色相と彩度')
    Q = M['参考作品の画面の色（雪明かりの港町）']['幅']; w = R['暖色と寒色の面積比の範囲']; near = lambda a, b, e=.06: all(abs(x - y) <= e for x, y in zip(a, b)); say(near(Q['明るさL平均'], R['明るさL平均の範囲'], .0011) and near(Q['暖色%'], w['暖色']) and near(Q['寒色%'], w['寒色']), '明るさ・暖色・寒色の範囲は、参考作品の実測の幅どおり')
    C = R['彩度の上限']; A = {n: r for n, r in P.items() if not n.startswith('07')}; say(all(r['彩度C_最大'] <= C['画面のどの画素も'] and r['彩度C_99%'] <= C['画面の99%'] and r['濃い色%'] <= C['濃い色の面積_最大%'] for r in A.values()), '彩度の上限'); say(M['材質の色（OKLCH）']['一番濃い材質']['C'] <= C['足す材質の彩度の上限'], '一番濃い材質')
    X = R['構造']; a = {k: v['遊ぶ人の方からのずれの最大 [度]'] for k, v in G['窓'].items()}; say(max(a.values()) <= X['窓の向きのずれ_最大度'], f"窓 {sum(v['数'] for v in G['窓'].values())}枚の向き（遊ぶ人の方からのずれの最大 {a}）"); say(G['宮殿より奥にある建物の数'] == X['宮殿より奥にある建物'], f"宮殿より奥にある建物 {G['宮殿より奥にある建物の数']}"); say(all(any(p in q for q in W['構造の納得感']['場所と役割']) for p in ('あずまや', '宮殿', '町', '港')), '場所の役割がすべて書かれている')
    D = M['寸法 [m]']; name = {'広間の大柱の高さ': '広間の大柱', '魚の長さ': '魚', 'くらげの高さ': 'くらげ', '亀の長さ': '亀', 'マンタの幅': 'マンタ', 'くじらの長さ': 'くじら', '真珠の直径': '真珠の玉', 'つり灯りの高さ': 'つり灯り', 'ひとでの幅': 'ひとで'}; off = [k for k, n in name.items() if abs(R['代表寸法の範囲'][k][0] - D[n]['5%']) > .011 or abs(R['代表寸法の範囲'][k][1] - D[n]['95%']) > .011]; say(not off, f'代表寸法 {len(name)}種類 ' + ' '.join(off)); say(abs(D['姫(宝冠まで)']['床から宝冠の先'] - R['代表寸法の範囲']['姫の高さ'][0]) < .011, f"姫の高さ {D['姫(宝冠まで)']['床から宝冠の先']} m")
def folder(d, out):
    fs = sorted(glob.glob(d + '/*.png'));
    with Pool(4) as p: X = {os.path.basename(f)[:-4]: r for f, r in zip(fs, p.map(measure, fs, chunksize=1))}
    if out: json.dump(X, open(out, 'w'), ensure_ascii=False, indent=1)
    C = R['彩度の上限']; print(f'{d}: {len(X)}枚'); n = sum(r['純白'] + r['純黒'] + r['灰'] for r in X.values()); say(n == 0, f'純白・純黒・灰の画素 {n}'); m = max(X, key=lambda k: X[k]['彩度C_最大']); say(X[m]['彩度C_最大'] <= C['画面のどの画素も'], f"彩度の最大 {X[m]['彩度C_最大']}（{m}）／上限 {C['画面のどの画素も']}")
    for k, r in X.items():
        cam, when = (k.split('__') + ['静か'])[:2]; fest = when.startswith('祝祭') or cam == '姫'; w = R['暖色と寒色の面積比_祝祭と近寄り' if fest else '暖色と寒色の面積比の範囲']; l = R['明るさL平均の範囲_祝祭' if fest else '明るさL平均の範囲']
        o = [n for n, ok in [('明るさ', inside(r['明るさL平均'], l)), ('暖色', inside(r['暖色%'], w['暖色'])), ('寒色', inside(r['寒色%'], w['寒色'])), ('彩度99%', r['彩度C_99%'] <= C['画面の99%']), ('濃い色', r['濃い色%'] <= C['濃い色の面積_最大%'])] if not ok]
        say(not o, f"{k}: L {r['明るさL平均']} 暖 {r['暖色%']} 寒 {r['寒色%']} C99 {r['彩度C_99%']} 濃い {r['濃い色%']}" + ('   外れ: ' + '・'.join(o) if o else ''))
if __name__ == '__main__':
    files() if sys.argv[1] == '--files' else folder(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None); print('外れた項目', len(bad)); sys.exit(1 if bad else 0)

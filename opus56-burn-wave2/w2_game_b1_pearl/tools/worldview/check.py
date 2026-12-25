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
    L = M['光源の色温度']; T = R['光源の色温度の範囲']; print('規則と実測'); say(inside(L['日の光']['K'], T['日の光']), f"日の光 {L['日の光']['K']} K"); k = L['ランプ（置かれた灯り）']; say(inside(k['K']['最小'], T['窓と灯り']) and inside(k['K']['最大'], T['窓と灯り']), f"電球色の灯り {k['K']['最小']}〜{k['K']['最大']} K"); say(all(inside(v, T['黒体の線からのずれ_duv_電球色']) for v in k['duv']), f"電球色の duv {k['duv']}"); say(all(inside(L['窓とランプの材質'][n]['K'], T['窓と灯り']) for n in ['glass_warm', 'glow_warm']), '窓のガラス')
    A = {n: r for n, r in P.items() if not n.startswith('07')}; C = R['彩度の上限']; w = R['暖色と寒色の面積比の範囲']
    say(all(inside(r['明るさL平均'], R['明るさL平均の範囲']) for r in A.values()), '明るさ'); say(all(inside(r['暖色%'], [w['暖色'][0] - .05, w['暖色'][1] + .05]) and inside(r['寒色%'], [w['寒色'][0] - .05, w['寒色'][1] + .05]) for r in A.values()), '暖色と寒色'); say(all(r['彩度C_最大'] <= C['画面のどの画素も'] and r['彩度C_99%'] <= C['画面の99%'] and r['濃い色%'] <= C['濃い色の面積_最大%'] and r['緑から青緑%'] <= C['緑から青緑の面積_最大%'] and r['濃い寒色%'] <= C['濃い寒色の面積_最大%'] for r in A.values()), '彩度の上限'); say(sum(r['純白'] + r['純黒'] + r['灰'] for r in P.values()) == 0, '純白・純黒・灰 0'); say(M['材質の色（OKLCH）']['一番濃い材質']['C'] <= C['足す材質の彩度の上限'], '一番濃い材質')
    D = M['寸法 [m]']; name = {'広間の大柱の高さ': '広間の大柱', '魚の長さ': '魚', 'くらげの高さ': 'くらげ', '亀の長さ': '亀', 'マンタの幅': 'マンタ', 'くじらの長さ': 'くじら', '真珠の直径': '真珠の玉', 'つり灯りの高さ': 'つり灯り', 'ひとでの幅': 'ひとで'}; off = [k for k, n in name.items() if abs(R['代表寸法の範囲'][k][0] - D[n]['5%']) > .011 or abs(R['代表寸法の範囲'][k][1] - D[n]['95%']) > .011]; say(not off, f'代表寸法 {len(name)}種類 ' + ' '.join(off)); say(abs(D['姫(宝冠まで)']['床から宝冠の先'] - R['代表寸法の範囲']['姫の高さ'][0]) < .011, f"姫の高さ {D['姫(宝冠まで)']['床から宝冠の先']} m")
def folder(d, out):
    fs = sorted(glob.glob(d + '/*.png'));
    with Pool(4) as p: X = {os.path.basename(f)[:-4]: r for f, r in zip(fs, p.map(measure, fs, chunksize=1))}
    if out: json.dump(X, open(out, 'w'), ensure_ascii=False, indent=1)
    C = R['彩度の上限']; T = R['許すずれ']; cam = W['固定カメラ']['一覧']; print(f'{d}: {len(X)}枚'); n = sum(r['純白'] + r['純黒'] + r['灰'] for r in X.values()); say(n == 0, f'純白・純黒・灰の画素 {n}'); m = max(X, key=lambda k: X[k]['彩度C_最大']); say(X[m]['彩度C_最大'] <= C['画面のどの画素も'], f"彩度の最大 {X[m]['彩度C_最大']}（{m}）／上限 {C['画面のどの画素も']}")
    for k, r in X.items():
        c = cam.get(k.split('__')[0]); q = P.get(c.get('納品画')) if c else None; w = R['暖色と寒色の面積比の範囲']; print(f"   {k}: L {r['明るさL平均']} 暖 {r['暖色%']} 寒 {r['寒色%']} C99 {r['彩度C_99%']} 濃い {r['濃い色%']} 緑〜青緑 {r['緑から青緑%']}" + (f"   納品画 L {q['明るさL平均']} 暖 {q['暖色%']} 寒 {q['寒色%']} C99 {q['彩度C_99%']} 濃い {q['濃い色%']} 緑〜青緑 {q['緑から青緑%']}" if q else ''))
        if q: o = [f'{n} {r[a] - q[a]:+.3f}' for n, a in [('明るさL', '明るさL平均'), ('暖色%', '暖色%'), ('寒色%', '寒色%'), ('彩度C_99%', '彩度C_99%')] if abs(r[a] - q[a]) > T[n]]; say(not o, f'{k}: 納品画とのずれ ' + '、'.join(o))
if __name__ == '__main__':
    files() if sys.argv[1] == '--files' else folder(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None); print('外れた項目', len(bad)); sys.exit(1 if bad else 0)

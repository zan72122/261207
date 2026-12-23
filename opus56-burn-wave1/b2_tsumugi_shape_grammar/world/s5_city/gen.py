"""S5 海底都市：python3 world/s5_city/gen.py → cache/s5.json"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from town import *
def landmarks(b):
    """目玉と水道橋・水面の部品"""
    for n, f in (('真珠塔', pearl_tower), ('大聖堂', nautilus_cathedral), ('双塔', twin_cathedral), ('大舞台', shell_stage), ('水道橋', lambda: aqua_bay('a'))): b.part(n, f().end('s5_lm_' + n_(n)))
    m = moat(); b.part('堀', dict(file=mesh('s5_moat', m[0], m[1], C=m[3]), mat='s5_milk')); b.part('水縁の玉', pack([it(ball(1., 14, 10), 'pearl_s', (.95, .025, 30))], 's5_wball'))
def place_landmarks(t):
    """目玉を据える：床の高さは敷地の地面の最大（基壇が谷側を受ける）、正面は全景の目へ"""
    for k, n, deep in (('a', '真珠塔', 6), ('b', '大聖堂', 29), ('c', '双塔', 15), ('d', '大舞台', 25)):
        x, z = t.disc(LM[k], LR[k]); t.mark(x, z, 5); G = ground(x, z); y = min(G.max() + .10, G.min() + deep); yaw = np.degrees(np.arctan2(HERO[0] - LM[k][0], HERO[2] - LM[k][1])) + {'a': 12, 'b': 0, 'c': 10, 'd': 6}[k]; M = TRS([LM[k][0], y, LM[k][1]], yaw, 1.35 if k == 'b' else 1.); t.put(n, M, key='目玉'); t.marks.append((n, [round(float(v), 1) for v in (LM[k][0], y, LM[k][1])], round(float(G.min()), 1), round(float(G.max()), 1)))
        if k == 'a': t.put('堀', M, key='目玉')
def aqueduct(t, A, B, top):
    """水道橋：谷を一直線に渡る。地面が水路の高さに届く所は間引く"""
    d = B - A; L = np.linalg.norm(d); n = int(L / 12); u = d / L; yaw = np.degrees(np.arctan2(-u[1], u[0]))
    for i in range(n):
        c = A + u * (i + .5) * 12; g = ground(c[0] + np.array([-6, 0, 6]) * u[0], c[1] + np.array([-6, 0, 6]) * u[1])
        if g.max() > top - 1.5 or t.zat(*c) == 0: continue
        t.put('水道橋', TRS([c[0], top, c[1]], yaw), t.tint(1)); x, z = t.rect((c[0], 0, c[1]), rot([0, 1, 0], yaw), 12.4, 6.4); t.mark(x, z, 7)
def quota(t):
    """台帳から QUOTA.md を書き出す：目玉・中物・小物・痕跡・物語の世界座標（実際に置いた物だけが載る）"""
    import re; b = t.b; Z = {1: ('5a 右の谷：底の都心', LM['a'] + [10, 60]), 2: ('5b 右の谷：斜面の街', np.array([250., -480.])), 3: ('5c 左の谷の都市', LM['c'] + [30, 60]), 4: ('5d 宮殿の麓の下町と街道', LM['d'] + [6, 34])}; P = {n: np.concatenate([a for a, _ in L])[:, :, 3] for n, L in b.buf.items()}; O = ['# S5 海底都市 ノルマ表（gen.py が台帳から自動で書く。座標は世界の x,y,z）', '']; mk = {k: v for k, v, *_ in t.marks}
    look = dict(真珠塔='堀と四つの橋、三段の基壇、八巻きの巻き貝の塔身、帆立の花冠に直径15mの真珠', 大聖堂='高さ40mのオウムガイを頂く大聖堂。三つ扉と双塔、谷へ張り出すアーチの大基壇', 双塔='62m と 54m の藤色の鱗の尖塔、帆立の薔薇窓、飛び梁', 大舞台='崖に張り出す半径9mの立ち貝と大真珠の舞台')
    kinds = dict(長屋='帆立や段の破風の長屋', 寄棟='貝瓦の寄棟の家', 巻貝塔='窓が螺旋に昇る巻き貝の塔', 玉葱館='玉葱屋根の館', 段々住宅='屋上庭の重なる段々の集合住宅', 重ね塔='八角の胴が段々に細る高層の館', 鐘楼='金の鐘と時の輪の鐘楼', 潮車='帆立の羽根車の潮車', 燈台='螺旋縞の燈台', 劇場='オウムガイの劇場', 神殿='列柱の神殿', 市場='丸屋根の市場', 温室='泡のドームの温室', 巻貝家='巻き貝の小家', 崖の家='崖に立つ奥行の浅い家', 大会堂='柱廊と大穹窿の公共の館')
    small = dict(街燈='金や真珠の街燈', 木='珊瑚の木（枝先にポリプの房）', 玉仕立='三段の玉仕立ての鉢', 長椅子='貝の背もたれの長椅子', 壺='壺の寄せ集め', 旗飾='通りに渡した旗飾り', 干場='海藻の干し場', 舟='貝の小舟', 天幕='縞の天幕と売り台', 像='台座の飾り', 噴水b='小庭の噴水', 欄干='子柱の欄干', 擁壁='盲アーチと小燈の擁壁', 舗装='うろこ張りの敷石', 段='踏み段', 前石='玄関前の橋板', 堡='通りの端の見晴らしの堡', 基礎='窓のある高い基礎', 砂丘='砂の吹きだまり', 付着='小貝の群れ', 瓦礫='欠けた柱と瓦', 水縁の玉='水路の縁や石段に転がる真珠の粒', 水道橋='二段アーチの水道橋', 並木='緑の帯の海松の並木', 植込='足元の植え込み', 段庭='等高線の段庭', 岩棚='地層の岩棚', 草むら='斜面の草むら', 踏石='戸口への踏石', 囲い='街の囲いの壁', 門前='門前の扇の石段', 張出='張り出し広場', 縁石='縁石')
    for z, (title, c) in Z.items():
        O += [f'## {title}', '', '| 種別 | 名前 | 世界座標 x,y,z | 見え方 |', '|---|---|---|---|']; f = lambda v: ', '.join(f'{x:.1f}' for x in v); n = {1: '真珠塔', 2: '大聖堂', 3: '双塔', 4: '大舞台'}[z]; O.append(f'| 目玉 | {n} | {f(mk[n])} | {look[n]} |'); got = {}
        for k, st, o, zz, hh in t.placed:
            if zz == z: d = np.hypot(o[0] - c[0], o[2] - c[1]); got[k] = min(got.get(k, (1e9,)), (d, o, hh, st), key=lambda q: q[0])
        for k, (d, o, hh, st) in sorted(got.items(), key=lambda q: -q[1][2])[:9]: O.append(f'| 中物 | {k}（{sum(1 for q in t.placed if q[0] == k and q[3] == z)}軒） | {f(o)} | {kinds[k]}、高さ{hh:.0f}m |')
        g = {}
        for n, X in P.items():
            k = n if n in small else re.sub('[0-9a-f]+$', '', n)
            if k not in small: continue
            q = X[t.zat(X[:, 0], X[:, 2]) == z]
            if len(q): d = np.hypot(q[:, 0] - c[0], q[:, 2] - c[1]); i = d.argmin(); e = g.get(k, (1e9, None, 0)); g[k] = (min(e[0], d[i]), q[i] if d[i] < e[0] else e[1], e[2] + len(q))
        O += [f'| 小物 | {k} ×{m} | {f(o)} | {small[k]} |' for k, (d, o, m) in sorted(g.items(), key=lambda q: -q[1][2])]; O += [f"| {k.split(' ')[1]} | {k.split(' ', 2)[2]} | {f(v)} | 通りの上 |" for k, v in mk.items() if k.startswith('5' + 'abcd'[z - 1])] + ['']
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'QUOTA.md'), 'w').write('\n'.join(O))
def main():
    t0 = time.time(); b = Bag('s5', '海底都市'); b.mats.update(S5MATS); import hashlib, pickle; key = hashlib.md5(b''.join(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), f), 'rb').read() for f in ('kit5.py', 'houses.py', 'small.py', 'land.py'))).hexdigest(); f = os.path.join(CACHE, 's5_parts.pkl'); C = pickle.load(open(f, 'rb')) if os.path.exists(f) else {}
    if C.get('key') == key: H = C['H']; b.parts.update(C['parts'])               # 部品の台本が前回と同じなら彫り直さない
    else:
        H = build(); [b.part(h['name'], *h['spec']) for h in H]; parts(b); landmarks(b); pickle.dump(dict(key=key, H=H, parts=b.parts), open(f, 'wb'))
    print('部品 %.0fs' % (time.time() - t0)); t = Town(b, H); t.catalog(); rg = t.rg
    place_landmarks(t); CP = {}
    for k, e, w in (('a', (252., -650.), 7.5), ('c', (-214., -640.), 7.)): u = norm(np.array(e) - LM[k]); q = np.arange(0, 1, .01)[::-1, None]; P = LM[k] + u * (LR[k] - .8) + (np.array(e) - LM[k] - u * LR[k]) * q + np.array([-u[1], u[0]]) * 7 * np.sin(q * 9) * q; CP[k] = (P, w)
    A, B = np.array([84., -512.]), np.array([378., -338.]); ua = norm(B - A); na = np.array([-ua[1], ua[0]]); P = CP['a'][0]; i = np.abs((P - A) @ na).argmin(); A = A + ua * (((P[i] - A) @ ua) % 12 - 6); aqueduct(t, A, B, 15.); AQ = (A, ua, na); [canal(t, *CP[k], 's5_canal' + k) for k in CP]      # 水路が橋脚の間を抜けるように径間をずらす
    # 街道 → 環状 → 放射
    t.road(np.array([74., -140.]), LM['a'] + [-30, 20], 5.4, 'd', .17); t.road(np.array([-88., -178.]), LM['c'] + [18, 24], 5.4, 'd', .17)
    for i, y in enumerate((2.0, -11.5, -24.5)):                      # 麓：丘を巻く等高線の小路
        a = np.radians(np.arange(0, 361, 1.5)); r = np.arange(94, 150, .5); A, Rr = np.meshgrid(a, r, indexing='ij'); G = ground(PC[0] + np.sin(A) * Rr, PC[1] + np.cos(A) * Rr); k = (G < y).argmax(1); hit = (G < y).any(1) & (k > 0); rr = gaussian_filter1d(np.where(hit, r[k], 150.), 1.4, mode='wrap'); j = 0
        while j < len(a):
            if not hit[j]: j += 1; continue
            m = j
            while m < len(a) and hit[m] and (m == j or abs(rr[m] - rr[m - 1]) < 3): m += 1
            if m - j > 6: t.street(np.stack([PC[0] + np.sin(a[j:m]) * rr[j:m], PC[1] + np.cos(a[j:m]) * rr[j:m]], 1), 2.8, 'ring', 'd', (4,))
            j = max(m, j + 1)
    for i in range(13): t.radial(PC, 360 / 13 * i + 11 + rg.uniform(-5, 5), 93, 152, 2.4, 'd', i, (4,))
    z = np.arange(-745., -300., 2.); xs = np.arange(-200., 260., 1.); A, B = np.meshgrid(xs, z, indexing='ij'); D = np.hypot(A - CR[0], B - CR[1]) / 190 - np.hypot(A - CL[0], B - CL[1]) / 165; bx = xs[(D < 0).argmax(0)]; t.street(np.stack([gaussian_filter1d(bx, 4) + 5 * np.sin(z / 23), z], 1), 10., 'road', 'b')      # 二つの谷の境は大通り
    for c, sty, R0, zs in ((CR, 'ab', 190., (1, 2)), (CL, 'cc', 165., (3,))):
        f = R0 * 1.25 / 9
        for r in (28., 54.): t.ring(c, r * R0 / 190, 5., sty[0], 6, seed=r, zs=zs)
        for k in range(9): t.ring(c, .42 * R0 + f * k + 4.0, 8. if k == 4 else 4.6 if k % 2 == 0 else 3.8, sty[0 if k == 0 else 1], 7.5, seed=k + R0, zs=zs, green=3.4 if c is CR and k in (4, 7) else 0.)
        if c is CR:                                                      # 右の谷：30度ごとに緑の帯を持つ大階段（街区の境）、その間に細い階段坂
            for k in range(24): t.radial(c, 15. * k, (30 if k % 4 == 0 else 80) if k % 2 == 0 else R0 * .60, R0 * 1.62, 5.4 if k % 2 == 0 else 3.0, sty[1], 3, zs, green=3.0 if k % 2 == 0 else 0.)
        else:
            for k in range(26):
                for q in t.radial(c, 360 * k / 26 + rg.uniform(-3, 3), 30 if k % 2 == 0 else R0 * .60, 273., 4.0 if k % 2 == 0 else 3.0, sty[1], k + R0, zs):
                    e = 0 if np.hypot(q['P'][0, 0] - c[0], q['P'][0, 2] - c[1]) > 262 else -1; p = q['P'][e]
                    if np.hypot(p[0] - c[0], p[2] - c[1]) > 262 and not q['sk'][e] and p[2] > -330: q['gate'] = e
    A, ua, na = AQ; f0 = LM['b'] + norm(HERO[[0, 2]] - LM['b']) * 31; f1 = LM['a'] + np.array([30., -44.]); q = [((A - f0) @ na) / ((f1 - f0) @ na)][0]; m = f0 + (f1 - f0) * q; f1 = f1 + ua * (6 - ((m - A) @ ua) % 12) / q; t.street(np.stack([f0, f1]), 8., 'stair', 'b')      # 大聖堂から都心へ下る大階段
    t.radial(LM['a'], 28, 29, 90, 5, 'a', 3); t.radial(LM['a'], 118, 29, 80, 5, 'a', 4); t.plaza('a', 36.5, 'a', 14.); t.plaza('c', 29.5, 'c', 10.); t.tops(); t.pave(); t.mosaic(); t.reserve(); t.civic(); print('通り %.0fs' % (time.time() - t0))
    for q in sorted(t.st, key=lambda q: dict(road=0, ring=1, stair=2)[q['kind']]): [t.frontage(q, e) for e in (1, -1)]
    print('沿道', len(t.placed), '%.0fs' % (time.time() - t0)); t.infill(7.5, 60000, 11, ('寄棟', '巻貝塔', '玉葱館', '巻貝家', '潮車', '温室', '重ね塔')); t.infill(5.5, 90000, 12, ('寄棟', '巻貝家', '巻貝塔')); print(t.why); print('建物', len(t.placed), '%.0fs' % (time.time() - t0)); t.renew(); t.gaps(); t.rails(); t.walls(); t.ledges(); t.terraces(); t.feet(); t.garnish(); t.covers(); t.stories(); t.g.done(); pickle.dump([(k, st, o, z) for k, st, o, z, h in t.placed], open(os.path.join(CACHE, 's5_placed.pkl'), 'wb')); [print(' ', *m) for m in t.marks]
    if '--map' in sys.argv: from PIL import Image; pal = np.array([[60, 70, 90], [0, 0, 0], [235, 220, 190], [230, 130, 110], [120, 190, 120], [250, 220, 90], [90, 190, 240], [200, 200, 230]] + [[30, 30, 40]] * 248, np.uint8); Image.fromarray(pal[t.occ].transpose(1, 0, 2)).save(os.path.join(OUT, 's5_map.png'))      # 台帳の地図（確認用）
    for n in [n for n in b.buf if n.startswith(('木', '並木', '草むら', '岩棚'))]:             # 枝の張る木は 6m、草むらは 2.5m、船着き場と S2 の庭の範囲から離す
        for i, (M, c) in enumerate(b.buf[n]): pd = 2.5 if n.startswith('草') else 6.; k = ~(dock(M[:, 0, 3], M[:, 2, 3], pd) | court(M[:, 0, 3], M[:, 2, 3], pd - 1.5)); b.buf[n][i] = (M[k], c[k] if c is not None and len(np.shape(c)) == 2 and len(c) == len(M) else c)
    np.savez_compressed(os.path.join(CACHE, 's5_occ.npz'), occ=t.occ, x0=X0, z0=Z0, cell=CS)      # 敷地の台帳：occ[i,j] は x=x0+(i+.5)*cell, z=z0+(j+.5)*cell。2=通り 3=家 4=庭・段庭 5=目玉 6=水 7=水道橋 255=範囲外
    from settle import settle; settle(b); b.write(dict(counts=t.n)); from settle import stand; stand(b); quota(t); st = b.write(dict(counts=t.n)); print({k: v for k, v in sorted(t.n.items(), key=lambda x: -x[1])}); print('計 %.0fs' % (time.time() - t0)); return t
if __name__ == '__main__': main()

"""semantics.py WORLD.json MECH.json OUT.json — 触ると何が起き、何に連鎖するか。
生成側の一覧（元作品の構造物＋名のない植え込み等）に、遊びのために足した物を加えた全件に、効果と連鎖先を付ける。"""
import json, sys, math, collections, zlib
W = json.load(open(sys.argv[1])); M = json.load(open(sys.argv[2])); S = W['sems']
EFF = {
 'spin': ['歯車がぐいっと回り、金色に光って歯の音がする。その受け持ちの歯車列がいっしょに少し進む', '噛み合う歯車へ順に光と音が伝わる'],
 'glint': ['軸の上を光が走り、低くうなる', '軸でつながる隣の装置が小さく鳴る'],
 'bloom': ['触れた所から輪になって花が開き、花びらと蝶が舞い上がる', '隣の花壇も続けて開く'],
 'rustle': ['葉がざわっと揺れて、葉や花びらが散り、小鳥が飛び立つ', '隣の木や植え込みへ揺れが渡る'],
 'splash': ['しぶきが上がり、水面に輪が広がる', '下流の水と噴水へ、しぶきが順に続く'],
 'bell': ['建物がぽんと弾み、窓に灯がともって鐘が鳴る', '隣の建物へ灯と鐘が渡る'],
 'open': ['扉や門がかたんと揺れて、中から光と蝶がこぼれる', '持ち主の建物に灯がともる'],
 'chime': ['文字盤や像が弾んで光り、オルゴールの音で鳴る', '近くの時計や像が追いかけて鳴る'],
 'lamp': ['灯がふわっとともり、光の粒が昇る', '隣の灯も順にともる'],
 'hop': ['ぴょんと弾んで、こつんと音がする', '隣の小物も続けて弾む'],
 'ring': ['触れた所から光の輪が石の面をつたって広がり、石琴の音がする（歩ける所なら姫が来る）', '輪が届いた物が小さく光る'],
 'wave': ['草や畑に風の輪が渡り、小鳥が飛び立つ', '隣の野へ風が渡る'],
 'bob': ['水の上で揺れて、輪と水音が広がる', '近くの水面がはねる'],
 'wind': ['巻き歯車が回り、姫が歩いて来て最後まで巻く。受け持ちの装置が目を覚ます', '力の波が庭園を渡り、装置・音楽・灯・花時計のつぼみが一段ずつ増える'],
 'flower': ['大きな花がふるえて光り、花びらと鐘の音を出す', '隣の花時計の花へ音が渡る'],
 'coil': ['ぜんまいが震えて虹色に光り、低い弦の音がする', '香箱の歯車が続けて回る'],
 'engine': ['梁や腕や桶がぐいっと動いて、機械の音がする。つながった歯車列がいっしょに少し進む', '動力をくれる歯車と、となりの機械へ順に光と音が伝わる'],
 'cam': ['足もとの軸が回り、カムに押されて機械の花が開いたり閉じたりする。花びらと蝶が舞う', '同じ軸の花へ、開く波が順に渡る'],
 'princess': ['姫が手を振ったり、くるりと回ったり、お辞儀をする', '足もとから光の輪が広がり、まわりの花が開く'],
 'duck': ['背中の鍵が巻けて、ぜんまいのあひるが歩きだす。姫の後を一列でついて来て、ほどけると止まる', '次のあひるがぴょんと跳ねる'],
 'tuned-bell': ['槌が鐘を打って、その鐘の音が鳴る', '隣の鐘へ順に鳴り渡る'],
 'drum': ['ピンの付いた胴が回り、てこと槌を動かして、ひとりでに一節を奏でる', '鐘が続けて鳴る'],
 'frame': ['枠をたたくと、八つの鐘が小さくさざめく', '胴と鐘へ響きが伝わる'],
 'songbird': ['屋根の扉が開き、ぜんまいの小鳥が出て、羽を動かして歌う', '下の鐘が小さく鳴る'],
 'toy-boat': ['鍵が巻けて外輪が回り、小舟が水路を進む。水が流れていれば、流れをさかのぼり、ほどけると流されて戻る', '次の小舟と水路へ、水の輪が渡る'],
 'watering': ['姫が歩いて来てじょうろを取り、そばの花時計の花に水をやる。花は背が伸びる', '水をもらう花がふるえて光る'],
 'sky': ['空に光の星がはじけ、鳥の群れが渡る', '塔の鐘がひとつ遠くで答える'],
}
def eff(n, t, mv, re):
    if n == 'spring.mainspring': return 'coil', 'shaft'
    if n in ('pumphouse.beam-engine', 'northline.trip-hammer.lever', 'northline.pump.engine', 'westslope.fruit-lift', 'eastgarden.water-organ', 'westgarden.musicbox.cylinder'): return 'engine', 'chime' if 'organ' in n or 'music' in n else 'gear'
    if '.flower.' in n or 'cam-flower.' in n or 'camrow' in n and n.count('.') == 2: return 'cam', 'bloom'
    if t in ('gear', 'flowerbed-gear', 'wheel') or 'sails' in mv or (t == 'mill'): return 'spin', 'gear'
    if t == 'shaft': return 'glint', 'shaft'
    if 'cam-flower' in mv or t == 'flowerbed' and ('lawn' not in n and 'grass' not in n): return 'bloom', 'bloom'
    if t in ('tree', 'plants', 'fence', 'hedge') or 'hedge' in n or 'plants' in t: return 'rustle', 'leaf'
    if t in ('water', 'fountain', 'channel', 'sluice') or re == 'splash': return 'splash', 'splash'
    if t == 'boat': return 'bob', 'splash'
    if t == 'clock' or re in ('chime',) and t not in ('floor', 'path', 'bridge'): return 'chime', 'bell' if t in ('clock', 'tower') else 'chime'
    if t in ('building', 'house', 'tower', 'village'): return 'bell', 'tower' if t == 'tower' else 'bell'
    if t in ('door', 'gate'): return 'open', 'wood'
    if t == 'lamp': return 'lamp', 'chime'
    if t in ('field', 'rock', 'ground', 'flowerbed') or n.endswith('lawn') or 'grass' in n: return 'wave', 'leaf'
    if t in ('floor', 'path', 'terrace', 'stairs', 'stair', 'wall', 'bridge', 'grounds'):
        if n.startswith('grounds.plants'): return 'rustle', 'leaf'
        return 'ring', 'stone'
    if t in ('statue', 'animal'): return 'chime', 'chime'
    return 'hop', 'wood' if t in ('bench', 'cart', 'crane') else 'pop'
ST = []
for i, (n, t, mv, re, b) in enumerate(S):
    e, snd = eff(n, t, mv, re); c = [(b[k] + b[k + 3]) / 2 for k in range(3)]; ST.append(dict(id=n, type=t, effect=e, sound=snd, note=zlib.crc32(n.encode()) % 11, chain=[], c=c, b=b))
base = len(ST)
ADD = [(f'game.station.{i}', 'winding-gear', 'wind', 'wake') for i in range(6)] + [(f'game.clock-flower.{i}', 'flower', 'flower', 'bell') for i in range(12)] + [('game.clock-hand.hour', 'clock', 'chime', 'bell'), ('game.clock-hand.minute', 'clock', 'chime', 'bell'), ('game.princess', 'person', 'princess', 'bloom'), ('game.sky', 'sky', 'sky', 'chime')]
# 第2次拡充
ADD += [(f'game.duck.{i}', 'animal', 'duck', 'ratchet') for i in range(4)] + [(f'game.carillon.bell.{i}', 'bell', 'tuned-bell', 'bell') for i in range(8)] + [('game.carillon.drum', 'machine', 'drum', 'gear'), ('game.carillon.frame', 'statue', 'frame', 'chime'), ('game.carillon.songbird', 'animal', 'songbird', 'bird')] + [(f'game.boat.{i}', 'boat', 'toy-boat', 'splash') for i in range(3)] + [('game.watering-can', 'prop', 'watering', 'chime'), ('game.watering-stand', 'prop', 'watering', 'stone')]
for n, t, e, s in ADD: ST.append(dict(id=n, type=t, effect=e, sound=s, note=zlib.crc32(n.encode()) % 11, chain=[], c=[0, 0, 0], b=None))
idx = {s['id']: i for i, s in enumerate(ST)}
# 噛み合い
adj = collections.defaultdict(list)
for a, b in M['pairs']:
    if a >= 0 and b >= 0: adj[a].append(b); adj[b].append(a)
def dist(p, q):  # 箱どうしの隙間＋中心の近さを少し
    g = sum(max(0, p['b'][k] - q['b'][k + 3], q['b'][k] - p['b'][k + 3]) ** 2 for k in range(3)); return math.sqrt(g) + .12 * math.dist(p['c'], q['c'])
FAM = {'spin': ('spin', 'glint'), 'glint': ('spin', 'glint'), 'bloom': ('bloom', 'rustle'), 'rustle': ('rustle', 'bloom'), 'splash': ('splash', 'bob'), 'bob': ('splash',), 'bell': ('bell', 'chime', 'open'), 'open': ('bell',), 'chime': ('chime', 'bell', 'hop'), 'lamp': ('lamp', 'bell'), 'hop': ('hop', 'chime', 'rustle'), 'ring': ('chime', 'hop', 'lamp', 'bloom', 'splash'), 'wave': ('wave', 'rustle'), 'coil': ('spin',), 'engine': ('spin', 'engine', 'glint'), 'cam': ('cam', 'glint', 'bloom')}
byE = collections.defaultdict(list)
for i in range(base): byE[ST[i]['effect']].append(i)
for i in range(base):
    s = ST[i]; ch = [j for j in dict.fromkeys(adj[i]) if j != i][:4]
    cand = [j for e in FAM[s['effect']] for j in byE[e] if j != i and j not in ch]
    cand.sort(key=lambda j: dist(s, ST[j]) + (0 if ST[j]['effect'] == FAM[s['effect']][0] else 3)); need = max(1, 3 - len(ch)) if ch else 3; s['chain'] = ch + cand[:need]
near = lambda pfx: [i for i in range(base) if ST[i]['id'].startswith(pfx)]
# 並びは viewer/src/game.js の ST（0 広場・1 ぜんまい・2 花の歯車・3 水車・4 下の庭の東・5 下の庭の西）と同じ
STN = [['plaza.sun', 'plaza.ring', 'plaza.celestial'], ['spring.mainspring', 'mainspring.barrel-wheel', 'spring.governor'], ['parterre.gear.3', 'parterre.bed.m1', 'parterre.tier.1'], ['scoopwheel.rim-gear', 'garden.cascade', 'terrace.cascade'], ['northbank.crossing.b', 'parterre.camrow.north', 'canal.channel'], ['bridge.great-wheel.0', 'bridge.great-wheel.e1', 'bridge.clock.wheel.1']]
def find(n):
    if n in idx: return idx[n]
    c = near(n); return c[0] if c else None
for k in range(6): ST[idx[f'game.station.{k}']]['chain'] = [j for j in map(find, STN[k]) if j is not None] + [idx[f'game.clock-flower.{k * 2}'], idx[f'game.clock-flower.{k * 2 + 1}']]
for k in range(12): ST[idx[f'game.clock-flower.{k}']]['chain'] = [idx[f'game.clock-flower.{(k + 1) % 12}'], idx[f'game.clock-flower.{(k + 11) % 12}']]
ST[idx['game.clock-hand.hour']]['chain'] = [idx['game.clock-hand.minute'], idx['plaza.ring']]; ST[idx['game.clock-hand.minute']]['chain'] = [idx['game.clock-hand.hour'], idx['plaza.ring']]; ST[idx['game.princess']]['chain'] = [idx['plaza.dais']]; ST[idx['game.sky']]['chain'] = [find('bridge.clock')]
ch = lambda a, *b: ST[idx[a]].__setitem__('chain', [j for j in (find(x) for x in b) if j is not None])
for k in range(4): ch(f'game.duck.{k}', f'game.duck.{(k + 1) % 4}', f'game.duck.{(k + 3) % 4}')
for k in range(8): ch(f'game.carillon.bell.{k}', f'game.carillon.bell.{(k + 1) % 8}', f'game.carillon.bell.{(k + 2) % 8}')
ch('game.carillon.drum', 'game.carillon.songbird'); ch('game.carillon.frame', 'game.carillon.drum', 'terrace.wing.west'); ch('game.carillon.songbird', 'game.carillon.bell.7', 'game.carillon.bell.5', 'game.carillon.bell.3')
for k in range(3): ch(f'game.boat.{k}', f'game.boat.{(k + 1) % 3}', 'plaza.rill')
ch('game.watering-can', 'game.clock-flower.4', 'game.clock-flower.3'); ch('game.watering-stand', 'game.watering-can', 'game.clock-flower.4')
# 足した仕掛けと元の庭を、両方の向きへつなぐ：水・動力の軸・花時計が、足した物にも伝わる
LINK = [('plaza.rill', 'game.boat.0'), ('plaza.rill.toy-boat', 'game.boat.1'), ('terrace.cascade', 'game.boat.2'), ('bridge.clock', 'game.carillon.drum'), ('spring.mainspring', 'game.carillon.drum'), ('terrace.wing.west', 'game.carillon.frame'), ('plaza.dais', 'game.princess'), ('plaza.ring', 'game.clock-hand.minute'), ('plaza.sun', 'game.clock-hand.hour'), ('terrace.apron', 'game.duck.0'), ('terrace.citrus.2', 'game.watering-can')]
linked = 0
for a, b in LINK:
    i = find(a)
    if i is None: print('no such structure:', a); continue
    c = ST[i]['chain']; j = idx[b]
    if j not in c: c.insert(1, j)
    linked += 1
ST[idx['game.princess']]['chain'].append(idx['game.duck.0'])
out = dict(count=len(ST), generated=base, original=sum(not s['id'].startswith('grounds.') for s in ST[:base]), added=len(ADD), effects={k: dict(touch=v[0], then=v[1]) for k, v in EFF.items()}, structures=[dict(id=s['id'], type=s['type'], effect=s['effect'], sound=s['sound'], note=s['note'], chain=[ST[j]['id'] for j in s['chain']]) for s in ST])
assert all(s['chain'] for s in ST), [s['id'] for s in ST if not s['chain']][:9]
assert len(idx) == len(ST), 'duplicate id: %s' % [k for k, v in collections.Counter(s['id'] for s in ST).items() if v > 1][:9]
json.dump(out, open(sys.argv[3], 'w'), ensure_ascii=False, separators=(',', ':')); print('links to added things', linked, 'of', len(LINK)); print('structures', len(ST), '=', base, '+', len(ADD), collections.Counter(s['effect'] for s in ST))

"""工程1：意味マップ。B2 の生成器の配置表（cache/s*.json と .ins）と部品の実寸から semantics.json を組む"""
from clams import *; from layout import PATH, ground; import datetime
RU = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'indiv.json'))); px = lambda z: np.interp(z, PATH[::-1, 2], PATH[::-1, 0]); W = WORK
TY = [('pearl', ('珠', '真珠', '育つ真珠', '運ぶ真珠', 'pearl', '玉', 's1_beads', 's1_neck', 's1_garland', 's1_baspearl', 's1_gpearl', 's1_mdpearl', 's1_bigpearl', 's2_w_pearl', 's3_strings', '水縁の玉', 's4_pearl')),
 ('clam', ('貝5', 'clam', '大シャコ', '仰向け帆立', '口開き貝', '大貝', 's1_clam', 's1_hinge')), ('pillar', ('柱', '座', '頭', '尖', '親柱', '燈柱', '塔柱', '巨柱', '小柱', 's4_col', '橋の親柱', 's4_les')), ('gate', ('門', 'gate', 'arch', '弧', '冠木', '天然橋', 's1_gate')), ('dome', ('玉葱', 's4_rib', 's4_lid', 's4_cone', '円堂', '天井', '屋根', '寄棟', 's4_under')),
 ('light', ('灯籠', '燈籠', 'lamp', '橋燈', '街燈', '灯家')), ('jar', ('割れ壺', '壺', '鉢', 'urn', '貝の鉢', '水盤', '玉仕立', 's4_urn', 'amph')), ('creature', ('海馬', 'horse', 'anthias', 'silver', 'tang', 'butter', 'angel', 'veil', 'puff0', '鱏', '亀', '海月', '鯨', '蝶魚', 'fish', 'ヤドカリ', 'やど', '小蟹', '蟹', 'crab', 'herm', '鎖の海馬')),
 ('shell', ('帆立', 'さざえ', '刺さざえ', '宝貝', '花の殻', '雲丹', '笠貝', '芋貝', '法螺貝', '錐貝', '鸚鵡貝', '管貝', '貝', 'scal', 'spire', 'naut', 'star', '海星', '円貝', '巻貝', '大巻貝', 's4_shell', 's4_conch', '付着', '着')), ('coral', ('小株', '珊', '枝', '卓', '脳', '管', '扇', 'cyp', 'top', 'hed', 'rose', 'fing', 'par', 'lil', 'stag', 'spo', 'brain', 'club', 'dai', 'bubA', 'fan', 'tab', 'rho', 'ane', 'puff', 'tree', 'rib', '垣', 's4_coral', '花', '木', '並木')),
 ('plant', ('草', '海草', '藻', '羽藻', 'あおさ', '大昆布', '帯昆布', 'mos', 'gra', 'petal', 's4_grass', '植込')), ('water', ('泡', 'bub', '笠形の泡', 's1_hat', 's1_bub', '堀', 'fount', 's2_casc', '噴水', 's5_canal', 's1_drip', '滴', 's3_drips', 's4_drip')), ('path', ('鱗', '半', '円花', '見切り', '帯A', '帯B', '鋲', '縁', '腰', '床', '雫', 's1_cut', 's1_md', 's1_sill', 's1_gold', 's1_stairs', 's2_steps', 's2_stair', 's2_road', 's3_pave', 's3_stairs', 's3_curbs', '舗装', '段', '踏石', 'step', 'plaz', '広場', '基壇', 's5_mosaic')),
 ('ground', ('s1_bed', 's1_sh', 's1_look', 's1_ledge', 's1_pier', 's1_stsand', 's1_sprock', '土留め', '小石', '落石', '石', '岩', '転石', '段礁', '棚', '角', '控', '受角', '壁板', '砂', 's2_dunes', 's2_banks', 's2_apron', 's3_floor', 's3_reef', 's3_drift', 'pebA', 'pebB', 'roc', 'stone', 's6_seabed', '稜線', '峰', '村の台', '砂丘', 's5_base', 's5_gaps', '岩棚')), ('prop', ('竪琴', '長椅子', '像', 'bench', 'dial', 'ped', 'tools', '錨', '宝箱', '幕', '旗', '舟', 's4_harp', 's4_bench', 's4_statue', 's1_scope', '片', 'shard', '破片', '瓦礫', '海の硝子', '乗上舟', '帆船', '割れ', '扉', '欄', '手すり', '持送り', 'balu'))]
def typ(s, n):
    best = None
    for t, L in TY:
        for k in L:
            if n.startswith(k) and (best is None or len(k) > best[0]): best = (len(k), t)
    return best[1] if best else 'building'
SOFT = ('草むら', '海草', '藻', 'あおさ', '羽藻', '大昆布', '帯昆布', '花', 'mos', 'gra', 'petal', '幕', 'ane', 'lil', 'par', 'rib', '植込')
# さわると何が起きるか：(名前の頭, 反応, 触れる点の高さ＝実寸の上からの割合)
ACT = [(1, '親柱', 'glow', .90), (1, '燈柱', 'glow', .93), (1, '灯籠', 'glow', .75), (1, '法螺貝', 'bubble', .55), (1, '割れ壺', 'bubble', .5), (1, '貝の鉢', 'bubble', .7), (1, '鸚鵡貝A', 'bubble', .6), (1, 'さざえ', 'bubble', .6), (1, '仰向け帆立と真珠A', 'glow', .7), (1, '口開き貝', 'bubble', .5), (1, '小株', 'bubble', .7), (1, 'ヤドカリ', 'bubble', .5), (1, '運ぶ真珠', 'glow', .5),
 (2, '長椅子', 'bubble', .6), (2, '鉢', 'bubble', .8), (2, '水盤', 'bubble', .8), (2, '像', 'bubble', .75), (2, '親柱', 'glow', .9), (2, '竪琴', 'chime', .6), (2, '壺', 'bubble', .5), (2, '貝5', 'bubble', .4), (2, '燈籠', 'glow', .5), (2, '珊1', 'bubble', .7), (2, '珊7', 'bubble', .7),
 (3, 'clam', 'bubble', .4), (3, 'horse', 'glow', .7), (3, 'arch', 'glow', .9), (3, 'gate', 'glow', .9), (3, 'roseA', 'bubble', .7), (3, 'tabA', 'bubble', .8), (3, 'brainA', 'bubble', .7), (3, 'crabA', 'bubble', .5), (3, 'hermA', 'bubble', .5)]
SWIMR = {'鯨': 'sing'}
def unsolid(e):
    for c in (e['collision'] if isinstance(e['collision'], list) else [e['collision']]): c['solid'] = False
r3 = lambda a: [round(float(x), 3) for x in a]
def main():
    t0 = time.time(); obs, m, L = world(); SH = {j['src']: j for j in json.load(open(f'{TMP}/shells.json'))}; G = {}; items = []
    for o in obs: G.setdefault((o['sec'], o['name']), []).append(o)
    for (s, n), v in G.items():
        lo, hi = np.full(3, 1e9), np.full(3, -1e9)
        for o in v:
            q = read(o['path']) if head(o['path'])[2] < 6000000 else None; X, r = (q['P'], 0) if 'P' in q else (q['CP'][:, :3], q['CP'][:, 3:].max() if len(q['CP']) else 0); lo = np.minimum(lo, X.min(0) - r); hi = np.maximum(hi, X.max(0) + r)
        M = v[0]['M'].astype(float); p = M[:, :, 3]; sc = np.linalg.norm(M[:, :, 0], axis=1); c0, d0 = (lo + hi) / 2, hi - lo; cen = np.einsum('nij,j->ni', M[:, :, :3], c0) + p; T = typ(s, n); ind = v[0]['ins'] is not None and any(n.startswith(k) for k in RU['個別'].get(str(s), [])); swim = s == 6 and n.startswith(SWIM) and not n.startswith('泡'); pop = n.startswith(('笠形の泡',)) or (s == 6 and n == '泡'); yw = np.arctan2(M[:, 0, 2], M[:, 2, 2]); mem = lambda i: r3([*p[i], yw[i], sc[i]])
        def ent(id, i, solid, act=True):
            size = d0 * sc[i]; yaw = float(np.degrees(np.arctan2(M[i, 0, 2], M[i, 2, 2]))); c = cen[i]; e = dict(id=id, type=T, position=r3(p[i] if v[0]['ins'] else c), bounds=r3(size), movable=None, interact=None); hgt = float(np.abs(M[i, 1, :3]) @ d0); top = c[1] + hgt / 2; thin = min(size[0], size[2]) / max(size[0], size[2], 1e-6)
            if (T == 'pillar' and s == 2) or thin > .72: rad = (.34 if n.startswith('柱_') else .50 if n.startswith(('座', '頭')) else min(size[0], size[2]) / 2 * .94); col = dict(shape='cylinder', center=r3([c[0], c[1], c[2]]), radius=round(float(rad), 3), height=round(hgt, 3))
            else: col = dict(shape='box', center=r3(c), size=r3([size[0], hgt, size[2]]), yaw=round(yaw, 1))
            if n.startswith('弧') and s == 2: h2 = hgt * .42; col['center'][1] = round(float(top - h2 / 2), 3); col['size'][1] = round(h2, 3)
            col['solid'] = bool(solid and not n.startswith(SOFT) and T not in ('path', 'ground', 'water') and (v[0]['ins'] is not None or max(size[0], size[2]) < 6)); e['collision'] = col
            if s == 3 and n.startswith(('arch', 'gate')) and size[0] > 1.2:        # くぐれる門：脚 2 本と上の梁
                ax = M[i, :, 0] / sc[i]; w_ = size[0] / 2 - .22; e['collision'] = [dict(shape='cylinder', center=r3([c[0] + ax[0] * w_ * q, c[1], c[2] + ax[2] * w_ * q]), radius=.24, height=round(hgt, 3), solid=True) for q in (-1, 1)] + [dict(shape='box', center=r3([c[0], top - hgt * .11, c[2]]), size=r3([size[0], hgt * .22, size[2]]), yaw=round(yaw, 1), solid=True)]
            if act:
                a = [q for q in ACT if q[0] == s and n.startswith(q[1])]
                if a: q = max(a, key=lambda q: len(q[1])); y = c[1] + hgt * (q[3] - .5); e['interact'] = dict(point=r3([c[0], y, c[2]]), reaction=q[2], radius=round(float(np.clip(max(size[0], size[2]) / 2, .16, .7)), 3))
            if swim: e['interact'] = dict(point=r3(c), reaction=next((r for k, r in SWIMR.items() if n.startswith(k)), 'swim'), radius=round(float(max(size) / 2), 3)); unsolid(e)
            if pop: e['interact'] = dict(point=r3(c), reaction='pop', radius=round(float(max(size) / 2), 3)); unsolid(e)
            return e
        k = np.argmin(np.linalg.norm(p * [1, 0, 1] - [1, 0, -10], axis=1)); g = ent(f's{s}/{n}', k, v[0]['ins'] is None or len(M) == 1, act=False)
        if len(M) > 1: g['count'] = len(M); a = np.stack([cen.min(0), cen.max(0)]); g['spread'] = dict(min=r3(a[0]), max=r3(a[1])); unsolid(g)
        if ind and not swim: g['interact'] = None; unsolid(g)
        if n == 's1_clam': j = SH[f's{s}/{n}']; g.update(movable=dict(kind='lid', axis=r3(j['axis']), pivot=r3(j['pivot']), angle=j['angle'], front=r3(j['front'])), interact=dict(point=r3(j['pearl']), reaction='open', radius=.8), pearl=dict(center=r3(j['pearl']), radius=round(j['r'], 4), sink=r3(j['sink']), shrink=j['shrink']), mesh='mother', collision=dict(shape='cylinder', center=r3(np.array(j['pos']) + [0, .30, 0]), radius=.82, height=1.9, solid=True))
        w = (p[:, 2] > RU['z0']) & (p[:, 2] < RU['z1']) & (p[:, 0] > px(p[:, 2]) - RU['左']) & (p[:, 0] < px(p[:, 2]) + RU['右']); g['size'] = round(float(sc.mean()), 4)
        if (swim or pop) and len(M) <= 120: g['members'] = [mem(i) for i in range(len(M))]
        if swim and ind and (w.all() or n.startswith('海馬')): g['interact'] = None
        if (s, n) == (1, '運ぶ真珠'): k_ = np.median(cen, axis=0); g['interact'] = dict(point=r3(k_), reaction='glow', radius=.55)      # こぼれた真珠は、ひとまとまりで光る
        items.append(g)
        if ind:
            for i in np.flatnonzero(w):
                e = ent(f's{s}/{n}#{i}', i, True); j = SH.get(e['id'])
                if swim: e['member'] = mem(i)
                if j:
                    d = r3(np.array(j['pearl'])); e.update(position=r3(j['pos']), bounds=r3([j['width'], j['width'] * .72, j['width'] * .62]), movable=dict(kind='lid', axis=r3(j['axis']), pivot=r3(j['pivot']), angle=j['angle'], front=r3(j['front'])), interact=dict(point=d, reaction='open', radius=round(j['width'] * .62, 3)), pearl=dict(center=d, radius=round(j['r'], 4), sink=r3(j['sink']), shrink=j['shrink']), mesh=j['name'], collision=dict(shape='cylinder', center=r3(np.array(j['pearl']) + [0, .12, 0]), radius=round(j['width'] * .47, 3), height=round(j['width'] * 1.0, 3), solid=True))
                items.append(e)
    items.append(dict(id='princess', type='character', position=[0, 0, 0], bounds=[1.05, 1.66, 1.10], movable=dict(kind='glide', speed=3.1), interact=dict(point=[0, .95, 0], reaction='twirl', radius=.5), collision=dict(shape='cylinder', center=[0, .86, 0], radius=.46, height=1.72, solid=True)))
    out = dict(name='真珠の海底宮殿と小さな姫：意味マップ', units='m', up='+y', rule=RU['規則'], count=len(items), items=items); s = json.dumps(out, ensure_ascii=False, separators=(',', ':')).replace('},{"id"', '},\n{"id"'); open(f'{W}/semantics.json', 'w').write(s); ids = [e['id'] for e in items]; assert len(set(ids)) == len(ids); tick(t0, 'items', len(items), 'bytes', len(s)); from collections import Counter; print(Counter(e['type'] for e in items)); print('interact', Counter(e['interact']['reaction'] for e in items if e['interact']), 'solid', sum(any(c['solid'] for c in (e['collision'] if isinstance(e['collision'], list) else [e['collision']])) for e in items), 'lid', [e['id'] for e in items if e['movable'] and e['movable']['kind'] == 'lid']); print('buildingな S1-3,6', [e['id'] for e in items if e['type'] == 'building' and e['id'][1] in '1236'][:40])
main()

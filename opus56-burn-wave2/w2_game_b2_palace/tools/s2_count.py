"""数の突き合わせ：B2 の生成器が書いた配置表（cache/s1..s6.json と .ins）だけを直に読み、件数を数える。semantics.json を作る s1_semantics.py とは別の道筋（共有するのは規則 indiv.json だけ）"""
import json, struct, sys, os, array
B, W = sys.argv[1], sys.argv[2]; sys.path.insert(0, f'{B}/world'); RU = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'indiv.json')))
import layout; PA = sorted([(float(p[2]), float(p[0])) for p in layout.PATH])
def px(z):
    if z <= PA[0][0]: return PA[0][1]
    for (a, x), (b, y) in zip(PA, PA[1:]):
        if z <= b: return x + (y - x) * (z - a) / (b - a)
    return PA[-1][1]
groups, single, inst, ids = set(), 0, 0, set()
for s in range(1, 7):
    for o in json.load(open(f'{B}/cache/s{s}.json'))['objects']:
        f = o.get('insts'); n = os.path.splitext(os.path.basename(f))[0].split('__', 1)[1] if f else os.path.splitext(os.path.basename(o['file']))[0]; g = (s, n); new = g not in groups; groups.add(g)
        if not f: inst += new; continue
        if not new: continue                                    # 同じ名前の別の部品（重ね）は同じ物
        a = array.array('f'); a.frombytes(open(f'{B}/{f}', 'rb').read()); m = len(a) // 15; inst += m
        if not any(n.startswith(k) for k in RU['個別'].get(str(s), [])): continue
        for i in range(m):
            x, z = a[i * 15 + 3], a[i * 15 + 11]
            if RU['z0'] < z < RU['z1'] and px(z) - RU['左'] < x < px(z) + RU['右']: single += 1; ids.add(f's{s}/{n}#{i}')
gen = {f's{s}/{n}' for s, n in groups} | ids | {'princess'}; sem = [e['id'] for e in json.load(open(f'{W}/semantics.json'))['items']]
print(f'生成器側：名前 {len(groups)}（配置 {inst}）＋個別 {single}＋姫 1 ＝ {len(gen)} 件'); print(f'semantics.json：{len(sem)} 件（重複なし {len(set(sem))}）'); print('一致' if set(sem) == gen and len(sem) == len(gen) else '不一致', '片方だけ:', sorted(set(sem) ^ gen)[:10]); sys.exit(0 if set(sem) == gen else 1)

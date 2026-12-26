# measure_scene.py WORK_DIR > scene.json — the scene of the game as it was built (not of B1): its three lights, the places, and whether the buildings make sense: which way every window looks, what stands behind the palace
#   WORK_DIR holds insts.tsv (every placed copy, with its bounds, turning and place) of the converter; the light is read from convert/w2_dusk.h
import sys, re, json, math, io, contextlib, collections
import numpy as np
here = __file__.rsplit('/', 1)[0]; src = open(here + '/measure_light.py').read().split('look = open(')[0]; sys_argv = sys.argv; sys.argv = ['x', 'x']; ns = {}; exec(src, ns); sys.argv = sys_argv; one = ns['one']
h = open(here + '/../../convert/w2_dusk.h').read(); f = lambda p: [float(x) for x in re.search(p, h).groups()]
sd = np.array(f(r'normalize\(vec3\((-?[\d.]+)f,([\d.]+)f,([\d.]+)f\)')); sd /= np.linalg.norm(sd); c, hue, pw = f(r'"DSC",([\d.]+)f\).*?"DSH",([\d.]+)f\).*?"DSI",([\d.]+)f')
R = {'三つの光': {'日の光': {**one(c, hue, pw), '高さの角度': round(math.degrees(math.asin(sd[1])), 1), '向き(x右,y上,z手前)': [round(float(v), 3) for v in sd]}}}
env = {n: f(rf'{k}=lightcol\(([\d.]+)f,([\d.]+),([\d.]+)f') for n, k in (('水の上の方', 'top'), ('水平の方', 'hor'), ('下の方', 'low'))}; R['三つの光']['水の青'] = {k: one(*v) for k, v in env.items()}; sig = f(r'vec3\(\.?([\d.]+)f,\.?([\d.]+)f,\.?([\d.]+)f\)\*w2ev\("DWS"'); sg = [float(x) for x in re.search(r'duskSig\(\)\{return vec3\(([\d.]+)f,([\d.]+)f,([\d.]+)f', h).groups()]; R['三つの光']['水が光を吸う割合 [1/m] 赤・緑・青'] = sg; R['三つの光']['100m先で残る光 赤・緑・青'] = [round(math.exp(-100 * s), 2) for s in sg]
AREA = {'G1': 'あずまや', 'G2': '宮殿と灯りの道', 'G3': '町の通り', 'G4': '港'}
rows = [l.rstrip('\n').split('\t') for l in open(sys.argv[1] + '/insts.tsv')]; win = []; box = collections.defaultdict(list)
for r in rows:
    n = r[1]; b = np.array([float(v) for v in r[4].split()]); q = [float(v) for v in r[5].split()][:4]; mid = (b[:3] + b[3:]) / 2
    if n.startswith('window|'):
        a = -2 * math.atan2(q[2], q[0]); d = np.array([math.sin(a), math.cos(a)]); to = -mid[[0, 2]] + [0, -3.2]; dist = np.linalg.norm(to); win.append((mid, d, math.degrees(math.acos(np.clip(np.dot(d, to / dist), -1, 1)))))
    m = re.match(r'bake:(G\d)_', n)
    if m: box[m[1]].append((n.split(':')[-1], b))
where = lambda p: '宮殿' if p[2] < -100 else '港' if p[0] > 5 else '町の通り'
W = collections.defaultdict(list); [W[where(m)].append((round(math.degrees(math.atan2(d[0], d[1])) / 5) * 5, a)) for m, d, a in win]
R['窓'] = {k: {'数': len(v), '向き（手前が0度、右が＋）と数': {f'{a}度': n for a, n in sorted(collections.Counter(a for a, _ in v).items())}, '遊ぶ人の方からのずれの最大 [度]': round(max(a for _, a in v))} for k, v in W.items()}
big = lambda r: re.search('wall|roof|house|tower|keep|spire|lighthouse$', r[0]); pal = min(b[2] for n, b in box['G2'] if big((n, b))); R['宮殿より奥にある建物の数'] = sum(1 for k in box for n, b in box[k] if big((n, b)) and k != 'G2' and b[5] < pal)
R['場所ごとの物の数'] = {AREA[k]: len(v) for k, v in box.items() if k in AREA}
span = lambda k, pat: (lambda B: {'幅': round(float(B[:, 3].max() - B[:, 0].min()), 1), '奥行': round(float(B[:, 5].max() - B[:, 2].min()), 1), '下の高さ': round(float(B[:, 1].min()), 2), '高さ': round(float(B[:, 4].max() - B[:, 1].min()), 1), '姫の広間からの距離': round(float(np.hypot(*(B[:, [0, 2]].mean(0) + B[:, [3, 5]].mean(0)) / 2)), 0)})(np.array([b for n, b in box[k] if re.match(pat, n)]))
R['大きさ [m]'] = {'宮殿の本館': span('G2', 'palace_house'), '宮殿の奥の塔': span('G2', 'palace_keep'), '町の家（通りに面した4軒）': [span('G3', 'house_walls' + k) for k in ('g_rose5.6', 'g_mint6', 'g_peach5.8')], '時計塔': span('G3', 'clock_tower$|clock_tower\\d*$'), '灯台': span('G4', 'lighthouse\\d*$'), '倉': span('G4', 'store_walls'), '貝の舟': span('G4', 'shell_boat0'), '町の街灯': span('G3', 'street_lamp') | {}, '広間の柱': span('G1', 'hall_column')}
for k in ('町の街灯', '広間の柱', '倉'): R['大きさ [m]'][k] = {a: b for a, b in R['大きさ [m]'][k].items() if a in ('高さ', '下の高さ')}
json.dump(R, sys.stdout, ensure_ascii=False, indent=1)

"""距離帯ごとの分割の実測：python3 tools/bands.py → 帯ごとの 配置数・見かけの実体・固有の実体・概算メモリ・網の辺の平均(mm)・全景(2560x1600)での画素換算
帯は全景の目から：A 0–12m、B 12–60m、C 60–400m、D 400m–。固有とメモリは、その部品がいちばん近く置かれた帯に数える"""
import sys, os, json, glob; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.join(sys.path[0], 'world'))
from world.layout import *
EYE = np.array(CAMS['wide']['pos'], float); PX = 2 * np.tan(np.radians(CAMS['wide']['fov'] / 2)) / 1600; E = [0, 12, 60, 400, 1e9]; B = np.zeros((4, 7))   # inst, shown, uniq, bytes, Σedge*n, Σpx*n, n
def prims(d): return (len(d['I']) if 'I' in d else 0) or (len(d['CP']) if 'CP' in d else 0) or len(d['P'])
for f in sorted(glob.glob(os.path.join(CACHE, 's[1-6].json'))):
    for o in json.load(open(f))['objects']:
        p = path(o['file']) if not str(o['file']).endswith('.tsg') else o['file']; d = load(o['file']); n = prims(d); P = d['P'] if 'P' in d else d['CP'][:, :3]; by = n * 118
        if 'I' in d and len(d['I']): I = d['I'][np.random.default_rng(0).integers(0, len(d['I']), min(len(d['I']), 4000))]; e = np.linalg.norm(P[I[:, 0]] - P[I[:, 1]], axis=1); ec = P[I[:, 0]]
        else: e = ec = None
        if 'insts' in o:
            M = np.fromfile(os.path.join(ROOT, o['insts']), np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4).astype(float); c = P.mean(0); C = np.einsum('nij,j->ni', M[:, :, :3], c) + M[:, :, 3]; D = np.linalg.norm(C - EYE, axis=1); s = np.cbrt(np.abs(np.linalg.det(M[:, :, :3]))); k = np.searchsorted(E, D, side='right') - 1
            for q in range(4): m = k == q; B[q, 0] += m.sum(); B[q, 1] += m.sum() * n
            if e is not None:
                for q in range(4): m = k == q; B[q, 4] += (s[m] * e.mean() * n).sum(); B[q, 5] += (s[m] * e.mean() / (np.maximum(D[m], 1) * PX) * n).sum(); B[q, 6] += m.sum() * n
            B[k.min(), 2] += n; B[k.min(), 3] += by
        else:
            D = np.linalg.norm(P[:: max(1, len(P) // 4000)] - EYE, axis=1); k = np.searchsorted(E, D, side='right') - 1; w = np.bincount(k, minlength=4) / len(k); B[:, 1] += w * n; B[:, 2] += w * n; B[:, 3] += w * by; B[k.min(), 0] += 1
            if e is not None:
                D = np.linalg.norm(ec - EYE, axis=1); k = np.searchsorted(E, D, side='right') - 1
                for q in range(4):
                    m = k == q
                    if m.any(): z = m.mean() * n; B[q, 4] += e[m].mean() * z; B[q, 5] += (e[m] / (np.maximum(D[m], 1) * PX)).mean() * z; B[q, 6] += z
print('| 帯 | 距離 | 配置 | 見かけの実体 | 固有の実体 | 概算メモリ | 網の辺の平均 | 全景での画素換算 |\n|---|---|---|---|---|---|---|---|')
for q in range(4): b = B[q]; print(f"| {'ABCD'[q]} | {['0–12 m', '12–60 m', '60–400 m', '400 m–'][q]} | {int(b[0]):,} | {b[1] / 1e6:,.1f}M | {b[2] / 1e6:.2f}M | {b[3] / 1e6:,.0f} MB | {b[4] / max(b[6], 1) * 1e3:.1f} mm | {b[5] / max(b[6], 1):.2f} px |")
b = B.sum(0); print(f'| 計 | | {int(b[0]):,} | {b[1] / 1e6:,.0f}M | {b[2] / 1e6:.2f}M | {b[3] / 1e6:,.0f} MB | | |')

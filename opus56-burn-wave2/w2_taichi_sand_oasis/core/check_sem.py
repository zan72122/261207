"""意味マップの独立検査。生成コードが配置のたびに書いた構造物リスト（list.json: 原型・行・id・部位数）と、
 描画に使う配置データと形（place.npz・geo.npz）と、semantics.json を突き合わせる。位置は「描画に使う頂点の箱の中心」と比べる。 python -m core.check_sem"""
import json, os, collections, numpy as np
from core.paths import ROOT
from core.zone import eul as rot
S = json.load(open(os.path.join(ROOT, 'semantics.json'))); E = S['entries']; bad = 0; tot = 0; worst = 0.; NEED = ('id', 'type', 'position', 'bounds', 'movable', 'interact', 'collision')
miss = [q['id'] for q in E if any(k not in q for k in NEED)]; dup = len(E) - len({q['id'] for q in E}); nan = [q['id'] for q in E if not np.isfinite(q['position'] + q['bounds']).all()]; by = collections.defaultdict(dict)
for q in E: by[q['id'].split('.')[0]][q['id']] = q
for z in sorted(os.listdir(os.path.join(ROOT, 'zones'))):
    d = os.path.join(ROOT, 'zones', z, 'out'); f = os.path.join(d, 'list.json')
    if z.startswith('_') or not os.path.exists(os.path.join(d, 'place.npz')): continue
    M = by.pop(z, {})
    if not os.path.exists(f): print(z, '構造物リストが無い（build の回し直しが要る）'); bad += 1; continue
    P = np.load(os.path.join(d, 'place.npz')); G = np.load(os.path.join(d, 'geo.npz')); box = {}; L = json.load(open(f)); rows = collections.defaultdict(list); b = 0; nparts = 0
    for n, i, sid, k in L:
        rows[n].append(i); q = M.get(sid); nparts += k
        if q is None: b += 1; print('  意味マップに無い', sid); continue
        if n not in box: V = G[n + '|P']; box[n] = (V.min(0) + V.max(0)) / 2, V.max(0) - V.min(0); assert np.array_equal(G[n + '|X'], P[n]), n
        X = P[n][i]; c = rot(X[3:6]) @ (box[n][0] * X[6:9]) + X[:3]; e = np.linalg.norm(c - q['position']); worst = max(worst, e)
        if e > .35 + .06 * np.linalg.norm(q['bounds']): b += 1; print('  位置の不一致', sid, c.round(2).tolist(), q['position'])
    for n, v in rows.items():
        if sorted(v) != list(range(len(P[n]))): b += 1; print('  行の不一致', z, n, len(v), len(P[n]))
    ok = len(L) + nparts == len(M); b += not ok; bad += b; tot += len(M); free = sum(len(P[n]) for n in P.files) - len(L); print(f'{z}: 生成側 構造物 {len(L)} ＋ 部位 {nparts} ＝ {len(L) + nparts}／意味マップ {len(M)}／名前を持たない散らし物 {free}／不一致 {b}')
rest = {k: len(v) for k, v in by.items()}; tot += sum(rest.values()); print('固定の要素（姫・水面）', rest); good = not (bad or miss or dup or nan) and tot == len(E) == S['count']
print(f'位置のずれの最大 {worst:.2f}m'); print(f'合計 {tot} ／ semantics.json {len(E)} ／ 重複 {dup} ／ 必須欄の欠け {len(miss)} ／ 数でない値 {len(nan)} ／ 不一致 {bad} → {"合格" if good else "不合格"}'); raise SystemExit(0 if good else 1)

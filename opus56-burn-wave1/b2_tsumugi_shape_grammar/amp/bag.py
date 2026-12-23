"""部品とインスタンスの袋。部品は一度だけ彫り、配置は 3x4 変換の列として持つ。write() で cache/<区画>.json に場面の断片と統計を書く。"""
import json, os, struct, time
import numpy as np
from kit import CACHE, path, insts as _insts
from .lod import dist, band, BANDS
def prims(file):
    """実体の数（網=三角形、糸=節、球=個）とメモリの見積り(MB)"""
    with open(path(file) if not file.endswith('.tsg') else file, 'rb') as f: h = struct.unpack('<6I', f.read(24))
    n = h[3] if h[1] == 0 else (max(h[2] - h[3], 0) if h[1] == 1 else h[2]); return n, n * (118 if h[1] == 0 else 96 if h[1] == 1 else 92) / 1e6
class Bag:
    def __init__(s, sector, note=''): s.name, s.note = sector, note; s.parts, s.buf, s.objs, s.lts, s.log, s.mats = {}, {}, [], [], {}, {}; s.t0 = time.time()
    def part(s, name, *specs):
        """部品を登録：specs は Geo.save() の札や dict(file=, mat=)。複数なら同じ変換で一緒に置かれる"""
        s.parts[name] = [dict(x) for x in specs]; return name
    def has(s, name): return name in s.parts
    def put(s, name, M, tint=None):
        """部品 name を M:(3,4) か (n,3,4) へ置く。tint:(3,) か (n,3) の線形RGB倍率"""
        assert name in s.parts, f'未登録の部品 {name}'
        M = np.asarray(M, np.float32).reshape(-1, 3, 4); assert np.isfinite(M).all(), f'{name}: 変換に NaN'; t = np.ones((len(M), 3), np.float32) if tint is None else np.broadcast_to(np.asarray(tint, np.float32), (len(M), 3)); s.buf.setdefault(name, []).append((M, t)); return len(M)
    def lod(s, names, M, tint=None, cuts=(12, 60, 400)):
        """距離で部品を選んで置く。names=[近,中,遠,彼方]（少なければ最後を使う）"""
        M = np.asarray(M, np.float32).reshape(-1, 3, 4); k = np.minimum(np.searchsorted(cuts, dist(M[:, :, 3]), side='right'), len(names) - 1)
        for i, n in enumerate(names):
            q = k == i
            if q.any(): s.put(n, M[q], None if tint is None else (np.broadcast_to(tint, (len(M), 3))[q]))
    def obj(s, spec, tint=None):
        """世界座標で彫った一点物をそのまま置く"""
        d = dict(spec); 
        if tint is not None: d['tint'] = [float(x) for x in tint]
        s.objs.append(d)
    def light(s, **k): s.lts.append(k)
    def mat(s, name, **k):
        """区画専用の物質を足す（名前は s1_… のように区画の札を付ける）"""
        s.mats[name] = k; return name
    def count(s, key, n=1): s.log[key] = s.log.get(key, 0) + n
    def write(s, extra=None):
        out, st = [], dict(sector=s.name, note=s.note, uniq=0, mb=0.0, inst=0, shown=0, bands={b[0]: dict(inst=0, prims=0) for b in BANDS}, parts={}); seen = set()
        for n, L in s.buf.items():
            M = np.concatenate([a for a, _ in L]); T = np.concatenate([b for _, b in L]); f = _insts(f'{s.name}__{n}', M, T); b = band(dist(M[:, :, 3])); np_ = 0
            for q in s.parts[n]:
                k, mb = prims(q['file']); np_ += k; d = {a: c for a, c in q.items() if a in ('file', 'mat', 'mats', 'tint')}; d['insts'] = os.path.relpath(f, os.path.dirname(CACHE)); out.append(d)
                if q['file'] not in seen: seen.add(q['file']); st['uniq'] += k; st['mb'] += mb
            st['inst'] += len(M); st['shown'] += np_ * len(M); st['parts'][n] = [int(np_), int(len(M))]
            for i, bb in enumerate(BANDS): c = int((b == i).sum()); st['bands'][bb[0]]['inst'] += c; st['bands'][bb[0]]['prims'] += c * np_
        for q in s.objs:
            k, mb = prims(q['file']); out.append({a: c for a, c in q.items() if a in ('file', 'mat', 'mats', 'tint', 'insts')})
            if q['file'] not in seen: seen.add(q['file']); st['uniq'] += k; st['mb'] += mb
            st['shown'] += k
        st['grammar'] = s.log; st['sec'] = round(time.time() - s.t0, 1); st.update(extra or {})
        json.dump(dict(objects=out, lights=s.lts, mats=s.mats, stats=st), open(os.path.join(CACHE, s.name + '.json'), 'w'), default=lambda x: np.asarray(x).tolist())
        print(f"[{s.name}] 固有 {st['uniq'] / 1e6:.2f}M 実体 / 配置 {st['inst']} 個 → 見かけ {st['shown'] / 1e6:.1f}M 実体 / 約 {st['mb']:.0f} MB / {st['sec']}s", flush=True); return st

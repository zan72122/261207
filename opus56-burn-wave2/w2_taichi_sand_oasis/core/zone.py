"""区画（リング×セクター）の書き出し器。規則と seed から、原型メッシュ・配置・意味マップ・ノルマ表を1つのフォルダに出す"""
import numpy as np, json, os, math
from core import terrain as TR, kit as K
from core.oklch import oklch
from core.paths import ROOT
TYPES = ('building', 'shop', 'house', 'door', 'window', 'lamp', 'bridge', 'tower', 'tree', 'water', 'prop', 'character')
def tint(L=0., C=1., H=0.):
    """個体ごとの色の倍率。L: 明るさの差, C: 彩度の倍率ではなく色味の強さ, H: 寄せる色相（度）"""
    a = oklch(np.clip(.80 + L, .2, .97), .06 * abs(C - 1) + .004, H); b = oklch(.80, .004, H); return tuple(float(x) for x in a / b)
def eul(e): a, b, c = e; ca, sa, cb, sb, cc, sc = np.cos(a), np.sin(a), np.cos(b), np.sin(b), np.cos(c), np.sin(c); return np.array([[cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa], [sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa], [-sb, cb * sa, cb * ca]])
def tilt(n, align, yaw):
    """自分の軸で yaw だけ回してから、地面の法線 n の方へ align の割合で倒す。Blender の XYZ オイラー角で返す"""
    n = np.array([n[0] * align, n[1] * align, n[2]]); n = n / np.linalg.norm(n); c, s = math.cos(yaw), math.sin(yaw); k = 1 / (1 + n[2])
    R = np.array([[1 - n[0] ** 2 * k, -n[0] * n[1] * k, n[0]], [-n[0] * n[1] * k, 1 - n[1] ** 2 * k, n[1]], [-n[0], -n[1], n[2]]]) @ np.array([[c, -s, 0], [s, c, 0], [0, 0, 1.]])
    return math.atan2(R[2, 1], R[2, 2]), -math.asin(max(-1, min(1, R[2, 0]))), math.atan2(R[1, 0], R[0, 0])
def cap(X, m=1.15):  # 個体の色倍率は 1.15 まで（それ以上は自分で光って見える）。色味の比は保って暗い側へ寄せる
    X = X.copy(); k = np.maximum(X[:, 9:12].max(1) / m, 1); X[:, 9:12] /= k[:, None]; return X
class Zone:
    def __init__(s, name, seed=1):
        s.name, s.seed, s.r = name, seed, np.random.default_rng(seed); s.T = TR.load(); s.protos, s.place, s.sems, s.quota, s.count = {}, {}, [], [], {}; s.occ = []; s.struct = []; s.T.ground.reset(name)
    # --- 地面への書き込み（物を置く前に呼ぶ。z は「切り下げ」の後の高さで決まる）---
    def path(s, pts, w=1.4, s_=1., tracks=None, lanes=1, fade=True):
        """踏み道。pts=[(x,y),…]、w=幅 m、s_=踏み固めの濃さ 0..1（風紋が消え、色が変わり、わずかに沈む）。
        tracks: None／'foot'（人1列）／'camel'（らくだ）／'cart'（2本の轍）／'many'（道幅いっぱいの行き来）。両端は 4m かけて消える"""
        s.T.ground.add(s.name, 'path', dict(pts=[[round(float(q), 3) for q in p[:2]] for p in pts], w=float(w), s=float(s_), tracks=tracks, lanes=int(lanes), fade=int(fade)))
    def wet(s, edge, band=1.8, salt=.8):
        """池のまわりの湿りと塩の輪。edge=水ぎわの点の列、または (x,y,半径)。band=湿りの幅 m"""
        if len(edge) == 3 and np.isscalar(edge[0]): a = np.linspace(0, 2 * np.pi, 25)[:-1]; edge = np.c_[edge[0] + edge[2] * np.cos(a), edge[1] + edge[2] * np.sin(a)]
        s.T.ground.add(s.name, 'wet', dict(pts=[[round(float(q), 3) for q in p[:2]] for p in edge], band=float(band), salt=float(salt)))
    def cut(s, x, y, w, d, z, yaw=0., fade=1., level=False):
        """地面を高さ z まで切り下げる（level=True なら平らに均す）。中心 x,y、w×d m、yaw 度、fade m で周りへなじむ"""
        s.T.ground.add(s.name, 'cut', [float(x), float(y), float(w), float(d), float(z), math.cos(math.radians(yaw)), math.sin(math.radians(yaw)), float(fade), int(level)])
    def heap(s, x, y, rx, ry, h, yaw=0.):
        """吹きだまり。中心 x,y、半径 rx×ry m、高さ h m、yaw 度。壁ぎわは中心を壁の線に置く（半分は壁の向こう）。物の砂山は使わない"""
        s.T.ground.add(s.name, 'heap', [float(x), float(y), float(rx), float(ry), float(h), math.cos(math.radians(yaw)), math.sin(math.radians(yaw))])
    # --- 原型 ---
    def proto(s, name, mesh, type=None, parts=(), coll='box', lod_far=None):
        """原型を登録。type があれば置くたびに意味マップへ1件＋parts の件数が載る。
        parts: [dict(name='door0', type='door', pos=(x,y,z), size=(w,h,d), yaw=0, movable={...}|None, interact={'pos':(x,y,z),'action':'open'}|None)]（原型の座標）"""
        assert name not in s.protos, name; assert np.isfinite(mesh.P).all(), name + ' に NaN'; s.protos[name] = dict(mesh=mesh, type=type, parts=list(parts), coll=coll); s.place[name] = []; return name
    def h(s, x, y): return s.T.height(x, y)
    def put(s, name, x, y, z=None, yaw=0., scale=1., rot=None, tint=(1, 1, 1), label=None, sink=0., foot=None, interact=None):
        """1つ置く。z=None で地面（foot=半径 を渡すと足元の最も低い所に合わせる）。yaw は度（反時計）。rot=(rx,ry,rz) 度で上書き"""
        if z is None:
            if foot: a = np.linspace(0, 2 * np.pi, 9)[:-1]; z = float(np.min(s.T.height(x + foot * np.cos(a), y + foot * np.sin(a))))
            else: z = float(s.T.height(x, y))
            z -= sink
        sc = (scale,) * 3 if np.isscalar(scale) else tuple(scale); r = rot if rot is not None else (0, 0, yaw); s.place[name].append((float(x), float(y), float(z), *[math.radians(q) for q in r], *map(float, sc), *map(float, tint))); p = s.protos[name]
        if p['type']:
            k = s.count.get(name, 0); s.count[name] = k + 1; sid = f"{s.name}.{label or name + '_%03d' % k}"; s.struct.append((name, len(s.place[name]) - 1, sid, len(p['parts']))); lo, hi = p['mesh'].bounds(); s._emit(sid, p['type'], lo, hi, (x, y, z), r, sc, None, interact, p['coll'])
            for q in p['parts']: sz = np.array([q['size'][0], q['size'][2], q['size'][1]]) / 2; c = np.array(q['pos'], float); s._emit(f"{sid}.{q['name']}", q['type'], c - sz, c + sz, (x, y, z), r, sc, q.get('movable'), q.get('interact'), q.get('coll', 'box'), q.get('yaw', 0))
        return z
    def _R(s, r): a, b, c = [math.radians(q) for q in r]; ca, sa, cb, sb, cc, sc = math.cos(a), math.sin(a), math.cos(b), math.sin(b), math.cos(c), math.sin(c); return np.array([[cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa], [sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa], [-sb, cb * sa, cb * ca]])
    def _emit(s, sid, type, lo, hi, o, r, sc, movable, interact, coll, yaw=0):
        assert type in TYPES, type; R = s._R(r); c = R @ (((np.asarray(lo) + hi) / 2) * sc) + o; d = (np.asarray(hi) - lo) * sc; f = lambda v: [round(float(q), 3) for q in v]; mv = None
        if movable: mv = dict(movable); 
        if mv and 'axis_pos' in mv: mv['axis_pos'] = f(R @ (np.array(mv['axis_pos']) * sc) + o)
        if mv and 'axis_dir' in mv: mv['axis_dir'] = f(R @ np.array(mv['axis_dir']))
        it = None if not interact else dict(pos=f(R @ (np.array(interact['pos']) * sc) + o), action=interact['action'])
        cl = dict(shape='cylinder', center=f(c), radius=round(float(max(d[0], d[1]) / 2), 3), height=round(float(d[2]), 3)) if coll == 'cylinder' else dict(shape='box', center=f(c), size=[round(float(d[0]), 3), round(float(d[2]), 3), round(float(d[1]), 3)], yaw_deg=round(float(r[2] + yaw), 2))
        s.sems.append(dict(id=sid, type=type, position=f(c), bounds=[round(float(d[0]), 3), round(float(d[2]), 3), round(float(d[1]), 3)], yaw_deg=round(float(r[2] + yaw), 2), movable=mv, interact=it, collision=cl))
    # --- 散布（小石・草など、名前を持たない物の大量配置）---
    def block(s, x, y, r): s.occ.append((x, y, r))  # この円には散布しない
    def free(s, x, y):
        m = np.ones(len(x), bool)
        if s.occ:
            o = np.array(s.occ)
            for k in range(0, len(o), 200): q = o[k:k + 200]; m &= (np.hypot(x[:, None] - q[None, :, 0], y[:, None] - q[None, :, 1]) > q[None, :, 2]).all(1)
        return m
    def scatter(s, names, n, area, density=None, scale=(.7, 1.3), slope=(0, 32), align=.6, sink=.03, mind=0., tintv=.06, shore=(1.0, 1e9), avoid=True, seed=None, blocks=False):
        """area=(x0,y0,x1,y1) か (cx,cy,r)。density(x,y)->0..1。地面へ投下し、斜度・水ぎわ距離・占有で間引く。align: 地面の法線への傾き 0..1。戻り値は置いた数"""
        r = np.random.default_rng(seed if seed is not None else s.r.integers(1 << 30)); m = int(n * 3)
        if len(area) == 3: a = r.uniform(0, 2 * np.pi, m); q = area[2] * np.sqrt(r.random(m)); x, y = area[0] + q * np.cos(a), area[1] + q * np.sin(a)
        else: x, y = r.uniform(area[0], area[2], m), r.uniform(area[1], area[3], m)
        ok = np.ones(m, bool)
        if density is not None: ok &= r.random(m) < density(x, y)
        d = TR.shore(x, y); ok &= (d >= shore[0]) & (d <= shore[1])
        if avoid: ok &= s.free(x, y)
        x, y = x[ok], y[ok]; N = s.T.normal(x, y, .4); sl = np.degrees(np.arccos(np.clip(N[:, 2], -1, 1))); k = (sl >= slope[0]) & (sl <= slope[1]); x, y, N = x[k], y[k], N[k]
        if mind > 0 and len(x):
            g = np.full(len(x), True); C = {}
            for i, (a, b) in enumerate(zip((x / mind).astype(int), (y / mind).astype(int))):
                for u in (-1, 0, 1):
                    for v in (-1, 0, 1):
                        for j in C.get((a + u, b + v), ()): 
                            if (x[i] - x[j]) ** 2 + (y[i] - y[j]) ** 2 < mind * mind: g[i] = False
                if g[i]: C.setdefault((a, b), []).append(i)
            x, y, N = x[g], y[g], N[g]
        x, y, N = x[:n], y[:n], N[:n]; z = s.T.height(x, y); names = [names] if isinstance(names, str) else list(names); w = r.integers(0, len(names), len(x))
        for i in range(len(x)):
            q = r.uniform(*scale); t = 1 + r.normal(0, tintv, 3) * .5 + r.normal(0, tintv); s.place[names[w[i]]].append((x[i], y[i], z[i] - sink * q, *tilt(N[i], align, r.uniform(0, 6.283)), q, q, q, *np.clip(t, .6, 1.4)))
            if blocks: s.block(x[i], y[i], mind * .4)
        return len(x)
    def drop(s, x, y):
        """占有だけ確認して地面の高さを返す"""
        return float(s.T.height(x, y))
    # --- ノルマ（目玉1・中物5・小物20・痕跡3・物語1）---
    def mark(s, kind, name, x, y, z=None, r=5., note=''):
        """kind: landmark/mid/small/trace/story。監査の寄りの的になる。r=見渡す半径 m"""
        assert kind in ('landmark', 'mid', 'small', 'trace', 'story'); s.quota.append(dict(kind=kind, name=name, pos=[round(float(x), 2), round(float(y), 2), round(float(s.T.height(x, y) if z is None else z), 2)], r=r, note=note))
    def save(s):
        d = os.path.join(ROOT, 'zones', s.name, 'out'); os.makedirs(d, exist_ok=True); A = {}; info = {}
        for n, p in s.protos.items():
            m = p['mesh']; 
            if not s.place[n]: continue
            A[n + '|P'], A[n + '|F'], A[n + '|M'], A[n + '|T'], A[n + '|X'] = m.P.astype('f4'), m.F.astype('i4'), m.M.astype('i2'), m.T.astype('f2'), cap(np.array(s.place[n], np.float64)).astype('f4'); info[n] = m.names
        np.savez_compressed(os.path.join(d, 'geo.tmp.npz'), **A); os.replace(os.path.join(d, 'geo.tmp.npz'), os.path.join(d, 'geo.npz')); np.savez_compressed(os.path.join(d, 'place.npz'), **{k[:-2]: v for k, v in A.items() if k.endswith('|X')}); json.dump(info, open(os.path.join(d, 'mats.json'), 'w')); json.dump(s.sems, open(os.path.join(d, 'sem.json'), 'w'), ensure_ascii=False); json.dump(s.struct, open(os.path.join(d, 'list.json'), 'w'), ensure_ascii=False); json.dump(s.T.ground.z[s.name], open(os.path.join(d, 'ground.json'), 'w')); ids = [q['id'] for q in s.sems]; assert len(ids) == len(set(ids)), '意味マップの id が重複'
        c = {k: sum(q['kind'] == k for q in s.quota) for k in ('landmark', 'mid', 'small', 'trace', 'story')}; st = dict(zone=s.name, seed=s.seed, protos=len(info), instances=int(sum(len(s.place[n]) for n in info)), unique_tris=int(sum(s.protos[n]['mesh'].ntri() for n in info)), total_tris=int(sum(s.protos[n]['mesh'].ntri() * len(s.place[n]) for n in info)), sem_expected=int(sum(len(s.place[n]) * (1 + len(s.protos[n]['parts'])) for n in info if s.protos[n]['type'])), sem=len(s.sems), quota=c)
        json.dump(dict(stats=st, quota=s.quota), open(os.path.join(d, 'info.json'), 'w'), ensure_ascii=False, indent=1); print(json.dumps(st, ensure_ascii=False)); return st

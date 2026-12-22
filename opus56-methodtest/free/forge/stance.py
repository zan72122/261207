"""姿勢：王女の立ち位置・腕の逆運動学・指の表情。角度ではなく『手首をどこへ、肘をどちらへ』で指示する。"""
from witness import *
# 王女の置き場所（足元）と体の向き（カメラは +Z 側、一角獣は -X 側）
ORIGIN = np.array([0.62, 0.0, 0.02]); YAW = -50.0
def align(a, b):
    a, b = norm(a), norm(b); v = np.cross(a, b); c = a @ b
    if c < -.9999: return rot([1, 0, 0], 180)
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def yaw(p): return rot([0, 1, 0], YAW) @ np.asarray(p, float)
def solve(V, bones, spec):
    """spec: 胴・頭の回転、手首目標(体座標 m)、手の向き、指。戻り値 rots"""
    J = {k: (a * .1, b * .1) for k, (a, b) in joints(V, bones).items()}; R = {}; G = {}
    for k in spec['rot']: R[k] = spec['rot'][k]
    def world(k):  # 親からの合成（回転, 並進）
        if not k: return np.eye(4)
        if k in G: return G[k]
        h = J[k][0]; r = R.get(k, np.eye(3)); L = np.eye(4); L[:3, :3] = r; L[:3, 3] = h - r @ h; G[k] = world(bones[k]['parent']) @ L; return G[k]
    for s in 'RL':
        a = spec['arm'][s]; up = [f'upperarm01.{s}', f'upperarm02.{s}']; lo = [f'lowerarm01.{s}', f'lowerarm02.{s}']; wr = f'wrist.{s}'
        S = J[up[0]][0]; El = J[lo[0]][0]; Wr = J[wr][0]; P = world(bones[up[0]]['parent']); Sw = (P @ np.append(S, 1))[:3]; T = np.array(a['wrist'], float); la, lb = np.linalg.norm(El - S), np.linalg.norm(Wr - El)
        d = T - Sw; D = np.linalg.norm(d); D2 = min(D, (la + lb) * .995); d = d / D; x = (la ** 2 - lb ** 2 + D2 ** 2) / (2 * D2); hh = np.sqrt(max(la ** 2 - x ** 2, 0)); pole = np.array(a['pole'], float); pole = norm(pole - d * (pole @ d)); E = Sw + d * x + pole * hh; T = Sw + d * D2
        print(f'arm {s}: reach {D:.3f}/{la + lb:.3f} elbow', np.round(E, 3))
        # 上腕：方向合わせ＋肘の曲がる面を極に合わせる
        Pr = P[:3, :3]; r0 = align(El - S, Pr.T @ (E - Sw)); restn = r0 @ norm(np.cross(El - S, Wr - El) + 1e-9); wantn = norm(Pr.T @ np.cross(E - Sw, T - E)); ax = norm(Pr.T @ (E - Sw)); tw = np.degrees(np.arctan2(np.cross(restn, wantn) @ ax, restn @ wantn)); tw = (tw + 180) % 360 - 180
        R[up[0]] = rot(ax, tw * a.get('ut', .5)) @ r0; G.pop(up[0], None); Pq = world(up[0])[:3, :3]; ax2 = norm(Pq.T @ (E - Sw)); R[up[1]] = rot(ax2, tw * (1 - a.get('ut', .5)) * a.get('utw', 1)); G.pop(up[1], None)
        Pq = world(up[1])[:3, :3]; R[lo[0]] = align(Wr - El, Pq.T @ (T - E)); G.pop(lo[0], None)
        # 手：指す向きと手の甲の向き。ひねりは前腕後半と手首で分ける
        mid = f'finger3-1.{s}'; f0 = norm(J[mid][0] - Wr); n0 = np.cross(J[f'finger2-1.{s}'][0] - Wr, J[f'finger5-1.{s}'][0] - Wr); n0 = norm(n0) * (1 if s == 'L' else -1)
        if n0[1] < 0 and False: n0 = -n0
        want = np.stack([norm(a['point']), norm(np.cross(a['back'], a['point'])), norm(np.cross(a['point'], np.cross(a['back'], a['point'])))], 1); rest = np.stack([f0, norm(np.cross(n0, f0)), norm(np.cross(f0, np.cross(n0, f0)))], 1); Hw = want @ rest.T
        Pq = world(lo[0])[:3, :3]; loc = Pq.T @ Hw; axl = norm(Wr - El); q = np.array([loc[2, 1] - loc[1, 2], loc[0, 2] - loc[2, 0], loc[1, 0] - loc[0, 1]]); w = np.sqrt(max(1 + np.trace(loc), 1e-9)); tw = 2 * np.degrees(np.arctan2(q @ axl / w / 2 * 1, w / 2)); tw = (tw + 180) % 360 - 180; print(f'  forearm twist {tw:.0f}')
        R[lo[0]] = R[lo[0]] @ rot(axl, tw * .30); G.pop(lo[0], None); R[lo[1]] = rot(axl, tw * .50); G.pop(lo[1], None); Pq = world(lo[1])[:3, :3]; R[wr] = Pq.T @ Hw; G.pop(wr, None)
        # 指：曲げ軸は各指の長さ方向と甲の法線から
        for f in range(1, 6):
            c = a['curl'][f - 1]; sp = a['spread'][f - 1]; d0 = norm(J[f'finger{f}-3.{s}'][1] - J[f'finger{f}-1.{s}'][0]); fx = norm(np.cross(n0, d0)); 
            if f == 1: fx = norm(np.cross(n0 * .35 + norm(J[f'finger2-1.{s}'][0] - J[f'finger5-1.{s}'][0]) * .9, d0))
            for k in range(3): R[f'finger{f}-{k + 1}.{s}'] = rot(fx, c[k]) @ (rot(n0, sp * (1 if s == 'L' else -1)) if k == 0 else np.eye(3))
    return R

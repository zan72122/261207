# check_walls.py DIR PATH.json NEARDIST — does anything pass through anything? Pearls, the princess and the fish of the festival against the triangles that are drawn
import sys, json, subprocess, tempfile, numpy as np
D, F = sys.argv[1] + '/', json.load(open(sys.argv[2])); T = np.load(D + 'tri.npy'); C = np.array(F['clam'])
BIN = sys.argv[3]
def near_d(tri, pts, M):  # exact distance to the triangles, no farther than M
    with tempfile.TemporaryDirectory() as d: np.asarray(tri, np.float32).tofile(d + '/t'); np.asarray(pts, np.float32).tofile(d + '/p'); subprocess.run([BIN, d + '/t', d + '/p', d + '/o', str(M)], check=True); return np.fromfile(d + '/o', np.float32)
bad = 0; hall = T[(np.abs(T[:, :, 0]).min(1) < 7) & (T[:, :, 2].max(1) > -13) & (T[:, :, 2].min(1) < 9) & (T[:, :, 1].min(1) < 5)]
K = np.load(D + 'clam_tri.npy', allow_pickle=True).item(); low = np.concatenate([K['lower'], K['soft']]) + C; up = K['upper']; H = np.array(F['hinge'])
pen = {}; worst = {}; rows = [(f, q) for f, L in enumerate(F['pearls']) for q in L]; fr = np.array([f for f, _ in rows]); P = np.array([q[1:4] for _, q in rows]); r = np.array([q[4] for _, q in rows]); st = np.array([q[5] for _, q in rows]); an = np.array(F['open'])[fr]; ca, sa = np.cos(an), np.sin(an)
Q = P - C - H; R = np.stack([Q[:, 0], ca * Q[:, 1] + sa * Q[:, 2], -sa * Q[:, 1] + ca * Q[:, 2]], 1); near = np.full(len(P), 9.); who = np.array(st); s0 = np.searchsorted(fr, np.arange(len(F['pearls']) + 1))
for i, j in zip(s0[:-1], s0[1:]):
    if j - i > 1: dd = np.linalg.norm(P[i:j, None] - P[None, i:j], axis=2) + 9 * np.eye(j - i) - r[None, i:j]; near[i:j] = dd.min(1) - r[i:j]; who[i:j] = st[i:j][dd.argmin(1)]
for k, v in {'宮殿': near_d(hall, P, .2) - r, '貝の下': near_d(low, P, .2) - r, '貝の上': near_d(up, R, .2) - r, '真珠どうし': near}.items():
    for s in np.unique(st):
        if s == 'born' and k == '真珠どうし': continue
        m = np.flatnonzero(st == s); worst[(k, s)] = float(v[m].min()); q = m[v[m] < -.03]
        if len(q): pen[(k, s)] = [(int(fr[i]), rows[i][1][0], round(float(v[i]), 3), P[i].round(2).tolist(), str(who[i])) for i in q]
for k in sorted(worst): n = len(pen.get(k, [])); bad += n * (k[0] != '真珠どうし' or k[1] in ('roll',)); print(f'{k[0]} × {k[1]:5s} 最も深い食い込み {max(0, -worst[k]) * 100:5.1f} cm  3cm を超えた回数 {n}', pen[k][:2] if n else '')
# the pearls and the princess: her real triangles, turned and lifted as she was in that moment
h = np.array(F['hero']); DP = np.array(F['dress']['p']).reshape(-1, 3); DT = DP[np.array(F['dress']['i']).reshape(-1, 3)]; hh = h[fr]; c, s = np.cos(hh[:, 2]), np.sin(hh[:, 2]); x, z = P[:, 0] - hh[:, 0], P[:, 2] - hh[:, 1]; LP = np.stack([c * x - s * z, P[:, 1] - .015 - .022 - hh[:, 3], s * x + c * z], 1); dd = near_d(DT, LP, .3) - r
for k in np.unique(st):
    m = st == k; v = dd[m]; n = int((v < -.01).sum()); bad += n; print(f'姫のドレス × {k:5s} 最も深い食い込み {max(0, -float(v.min())) * 100:5.1f} cm  1cm を超えた回数 {n}', [(int(fr[i]), rows[i][1][0], round(float(dd[i]), 3), LP[i].round(2).tolist()) for i in np.flatnonzero(m)[v < -.01][:3]])
print(f'姫が浮いた高さ 最大 {h[:, 3].max() * 100:.1f} cm、浮いていた時間 {(h[:, 3] > .03).mean() * 100:.0f}%')
ys = [.15, .45, .75, 1.05, 1.35]; hp = np.concatenate([np.stack([h[:, 0], 0 * h[:, 0] + y, h[:, 1]], 1) for y in ys]); dh = near_d(hall, hp, 1.2).reshape(len(ys), -1)[1:].min(0); dc = np.hypot(h[:, 0] - C[0], h[:, 1] - C[2]); print(f'姫：物までの最も近い距離 {dh.min():.2f} m（ドレスの半径 約.45 m）、大貝の中心まで {dc.min():.2f} m（貝の半径 約1.1 m）、動いた長さ {np.linalg.norm(np.diff(h[:, :2], axis=0), axis=1).sum():.1f} m、1コマの最大の動き {np.linalg.norm(np.diff(h[:, :2], axis=0), axis=1).max() * 100:.1f} cm'); bad += int((dh < .38).sum() + (dc < 1.45).sum())
P = np.array(F['parade']['pts'])[:, :3]; df = near_d(T, P, 1.); an = np.linspace(0, 6.283, 200); r = F['ring']; ring = np.stack([r[0] + np.cos(an) * r[3], 0 * an + r[1], r[2] + np.sin(an) * r[3]], 1); dr = near_d(T, ring, 1.)
print(f'祝祭の魚：道から物まで 最も近い所 {df.min():.2f} m、群れの太さ .46 m → 触れる点 {int((df < .46).sum())}／{len(P)}；輪 {dr.min():.2f} m'); bad += int((df < .40).sum() + (dr < .40).sum())
print('PASS' if not bad and F['loops'] else 'FAIL', bad); sys.exit(bool(bad))

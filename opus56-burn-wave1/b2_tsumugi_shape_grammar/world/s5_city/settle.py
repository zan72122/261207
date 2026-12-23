"""接地と浮き検査。床の高さの表（路面・敷石・石段・前石・基礎・堡・水路の縁）を実物の配置から作り、
settle()＝書き出す前に小物をその床へ降ろす／main()＝書き出した物を読み直し、どこにも触れていない物・敷地外の物を数える"""
from town import *
from scipy.ndimage import maximum_filter
import json
G_ = .5; NX, NZ = int((X1 - X0) / G_), int((Z1 - Z0) / G_); FLOOR = ('基礎', '堡', '前石', '段', '舗装', '張出'); LOOSE = ('玉仕立', '長椅子', '壺', '付着', '街燈', '砂丘', '木', '干場', '瓦礫', '天幕', '舟', '旗飾')
cell_ = lambda x, z: (np.clip(((x - X0) / G_).astype(int), 0, NX - 1), np.clip(((z - Z0) / G_).astype(int), 0, NZ - 1))
def table(items):
    """items = (部品名, 部品の下端, 上端, 変換)。原点の高さが踏み面という約束の部品だけを使う"""
    S = np.full((NX, NZ), -999.)
    for n, lo, hi, M in items:
        if not n.startswith(FLOOR): continue
        if n[:2] == '舗装': lo, hi = lo * [0, 1, 1] - [2.08, 0, 0], hi * [0, 1, 1] + [2.08, 0, 0]      # 路面の土台（s5_base）は縁石の下まで通っている
        q = np.stack([a.ravel() for a in np.meshgrid(*[np.linspace(lo[k], hi[k], max(2, int((hi[k] - lo[k]) / .21))) for k in (0, 2)])], 1)
        q = q[np.hypot(*q.T) < 8.4] if n[:2] == '張出' else q[:0] if n[:2] == '段庭' else q
        for i in range(0, len(M), 1500): m = M[i:i + 1500]; X = np.einsum('nij,kj->nki', m[:, :, [0, 2]], q) + m[:, None, :, 3]; np.maximum.at(S, cell_(X[..., 0].ravel(), X[..., 2].ravel()), X[..., 1].ravel())
    import glob
    for f in glob.glob(os.path.join(CACHE, 's5_mosaic*.tsg')): P = load(os.path.basename(f)[:-4])['P'].astype(float); E = np.full((NX, NZ), -999.); np.maximum.at(E, cell_(P[:, 0], P[:, 2]), P[:, 1]); S = np.maximum(S, maximum_filter(E, 3))
    for c in 'ac': E = np.full((NX, NZ), -999.); P = load(f's5_canal{c}_e')['P'].astype(float); np.maximum.at(E, cell_(P[:, 0], P[:, 2]), P[:, 1]); S = np.maximum(S, maximum_filter(E, 3))
    return S
def feet(P): lo, hi = P.min(0), P.max(0); q = P[P[:, 1] < lo[1] + max(.05, .02 * (hi[1] - lo[1]))]; return lo, hi, q[np.linspace(0, len(q) - 1, min(24, len(q))).astype(int)]
def gaps(S, low, M): X = np.einsum('nij,kj->nki', M[:, :, :3], low) + M[:, None, :, 3]; return (X[..., 1] - np.maximum(ground(X[..., 0], X[..., 2]), S[cell_(X[..., 0], X[..., 2])])).min(1)
def settle(b):
    geo = {n: feet(load(b.parts[n][0]['file'])['P'].astype(float)) for n in b.buf if n.startswith(FLOOR + LOOSE)}; S = table([(n, *geo[n][:2], np.concatenate([a for a, _ in b.buf[n]]).astype(float)) for n in geo]); m = 0
    for n in geo:
        if not n.startswith(LOOSE): continue
        for a, _ in b.buf[n]: g = gaps(S, geo[n][2], a.astype(float)); k = g > .04; a[k, 1, 3] -= (g[k] + .03).astype(a.dtype); m += int(k.sum())
    print('接地：降ろした小物', m)
STAND = ('長椅子', '玉仕立', '壺', '付着', '街燈', '砂丘', '木', '干場', '瓦礫', '天幕', '舟', '像', '噴水', '並木')
SINK = dict(木=1.1, 並木=.45, 砂丘=.60, 付着=.30, 瓦礫=.30, 街燈=.40, 干場=.40, 天幕=.30, 舟=.30, 玉仕立=.16, 壺=.12); TILT = ('長椅子', '玉仕立', '壺', '天幕', '舟', '砂丘', '瓦礫', '干場')      # 縁を埋めてよい深さ（m、書いてない物は .08）と、坂に合わせて傾けてよい物（10度まで）
def foot9(P):
    """足元の九点：いちばん低い所の頂点から、中心にいちばん近い 1 点と八方へいちばん遠い 8 点"""
    lo, hi = P.min(0), P.max(0); q = P[P[:, 1] < lo[1] + max(.03, .015 * (hi[1] - lo[1]))]; c = (q.min(0) + q.max(0)) / 2; v = (q - c)[:, [0, 2]]; a = np.arange(8) * np.pi / 4; i = np.r_[np.hypot(*v.T).argmin(), (v @ np.stack([np.sin(a), np.cos(a)])).argmax(0)]; X = q[i].copy(); X[:, 1] = lo[1]; return X
def measure(F, items, up=.6):
    """物の足元の九点から真下へ光線を撃ち、床までの隙間を測る（正=浮き、負=埋まり）。items=[(九点, 変換(n,3,4))]"""
    from amp.scatter import rays
    X = [np.einsum('nij,kj->nki', M[:, :, :3], p) + M[:, None, :, 3] for p, M in items]; n = [len(x) * 9 for x in X]; Q = np.concatenate([x.reshape(-1, 3) for x in X]); h = rays(F, Q + [0, up, 0], np.array([[0, -1., 0]]), tag='s5st'); g = np.where(h['t'] > 0, h['t'] - up, 99.); g = np.minimum(g, Q[:, 1] - ground(Q[:, 0], Q[:, 2]) + .02); return [v.reshape(-1, 9) for v in np.split(g, np.cumsum(n)[:-1])]
def floor_scene(J):
    """床になる物だけの場面：S5 から立つ物・草・真珠を除いた全部と、海底（S6 の海底があればそれも）"""
    from world.layout import base_mesh; from kit import path
    if not os.path.exists(path('ground_base')): base_mesh()
    f = os.path.join(CACHE, 's6.json'); F = [{k: v for k, v in o.items() if k in ('file', 'mat', 'mats')} for o in json.load(open(f))['objects'] if 's6_seabed' in o['file'] and 'insts' not in o] if os.path.exists(f) else []
    if not F:
        if not os.path.exists(path('ground_base')): base_mesh()
        F = [dict(file='ground_base', mat='sand')]
    for o in J['objects']:
        n = os.path.basename(o.get('insts', ''))[4:-4]
        if n.startswith(STAND + ('草むら', '水縁', '旗飾', 'やどかり', '竪琴', '割れ壺', '乗上舟')) or o.get('mat') == 'bubble': continue
        F.append({k: (os.path.join(os.path.dirname(CACHE), v) if k == 'insts' else v) for k, v in o.items() if k in ('file', 'mat', 'mats', 'insts')})
    return F
def lean(m, p, h, sk):
    """床の九点の高さ h(9) に平面を当て、変換 m(3,4) の上向きの軸をその法線へ倒して（10度まで）全点を床に付ける。当てはまらなければ None"""
    X = p @ m[:, :3].T; x, z = X[:, 0], X[:, 2]; a, c, e = np.linalg.lstsq(np.stack([x, z, 1 + 0 * x], 1), h, rcond=None)[0]; rs = h - a * x - c * z - e; s_ = np.hypot(a, c)
    if s_ > .18 or np.ptp(rs) > sk + .02: return None
    u = norm(np.array([-a, 1., -c])); v = np.cross([0, 1., 0], u); K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); q = m.copy(); q[:, :3] = (np.eye(3) + K + K @ K / (1 + u[1])) @ m[:, :3]; q[1, 3] = (h - (p @ q[:, :3].T)[:, 1]).min(); return q
def stand(b, tol=.03):
    """立つ物を九点で測る。床の坂に合わせて傾け（10度まで）、全点が 3cm 以内に載るまで降ろす。段差や隙間へはみ出す物は、近くの空いた平らな所（2.4m まで）へ動かす。それでも載らない物は消す"""
    from amp.scatter import rays; from scipy.spatial import cKDTree
    J = json.load(open(os.path.join(CACHE, 's5.json'))); F = floor_scene(J); N = [n for n in b.buf if n.startswith(STAND)]; geo = {n: foot9(np.concatenate([load(q['file'])['P'] for q in b.parts[n]]).astype(float)) for n in N}; M = {n: np.concatenate([a for a, _ in b.buf[n]]).astype(float) for n in N}; T = {n: np.concatenate([c for _, c in b.buf[n]]) for n in N}; tot = sum(map(len, M.values())); first = down = tilt = move = 0; C = {}; sink = lambda n: next((v for k, v in SINK.items() if n.startswith(k)), .08); ang = np.arange(8) * np.pi / 4; off = np.concatenate([r * np.stack([np.sin(ang), 0 * ang, np.cos(ang)], 1) for r in (.5, .9, 1.4, 1.9, 2.4)])
    for turn in range(4):
        G = measure(F, [(geo[n], M[n]) for n in N]); lost = []
        for n, g in zip(N, G):
            sk = sink(n); m = M[n]; hi = g.max(1); fl = hi > tol; bad = fl | (g.min(1) < -sk - .02) & n.startswith(TILT[:3]); first += int(fl.sum()) if turn == 0 else 0
            if turn == 3: key = ''.join(c for c in n if ord(c) > 255); C[key] = C.get(key, 0) + int(bad.sum()); b.buf[n] = [(m[~bad].astype(np.float32), T[n][~bad])]; continue
            for i in np.where(bad)[0]:
                q = None
                if n.startswith(TILT) and hi[i] < 3.: q = lean(m[i], geo[n], (geo[n] @ m[i, :, :3].T)[:, 1] + m[i, 1, 3] - g[i], sk)
                if q is not None: tilt += 1; m[i] = q
                elif fl[i] and hi[i] < 3. and (np.ptp(g[i]) <= sk or turn == 2 or n.startswith('木')): m[i, 1, 3] -= hi[i]; down += 1
                elif turn == 1 and not n.startswith('木'): lost.append((n, i))
        if lost:                                                               # 近くの平らな所を、頭上 2m から撃って探す（壁・手すり・家に当たらない所だけ）
            X = np.stack([geo[n] @ M[n][i, :, :3].T + M[n][i, :, 3] for n, i in lost]); Q = X[:, None] + off[None, :, None] + [0, 2., 0]; h = rays(F, Q.reshape(-1, 3), np.array([[0, -1., 0]]), tag='s5mv'); H = np.where(h['t'] > 0, Q.reshape(-1, 3)[:, 1] - h['t'], -999.).reshape(len(lost), len(off), 9); every = np.concatenate([M[n][:, :, 3] for n in N]); tree = cKDTree(every)
            for (n, i), hh, x in zip(lost, H, X):
                r = np.hypot(*(x - M[n][i, :, 3])[:, [0, 2]].T).max()
                for o, hk in zip(off, hh):
                    if np.ptp(hk) > .35 or hk.max() > x[0, 1] + .9: continue
                    m = M[n][i].copy(); m[:, 3] += o; q = lean(m, geo[n], hk, sink(n))
                    if q is None or len(tree.query_ball_point(q[:, 3], r + .45)) > 0: continue
                    M[n][i] = q; move += 1; break
    print('九点の接地：立つ物', tot, 'うち初めに浮いていた物', first, '傾けた', tilt, '降ろした', down, '動かした', move, '消した', sum(C.values()), {k: v for k, v in C.items() if v})
def main(tol=.03):
    """書き出した街を読み直し、立つ物の足元の九点をすべて測る。全点が 3cm 以内でない物を数える"""
    J = json.load(open(os.path.join(CACHE, 's5.json'))); F = floor_scene(J); L, seen = [], set()
    for o in J['objects']:
        n = os.path.basename(o.get('insts', ''))[4:-4]
        if n.startswith(STAND) and n not in seen: seen.add(n); P = np.concatenate([load(q['file'])['P'] for q in J['objects'] if q.get('insts') == o['insts']]).astype(float); L.append((n, foot9(P), np.fromfile(os.path.join(CACHE, os.path.basename(o['insts'])), np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4).astype(float)))
    G = measure(F, [(p, M) for _, p, M in L]); print('立つ物', sum(map(len, G)), '個を九点ずつ測った。全点が %.0fcm 以内でない物' % (tol * 100), sum(int((g.max(1) > tol).sum()) for g in G))
    for (n, _, M), g in zip(L, G):
        k = g.max(1) > tol
        if k.any(): i = int(g.max(1).argmax()); print('  %4d / %4d  %-8s 最大 %.2fm 中央 %.2fm  %s' % (k.sum(), len(M), n, g[i].max(), np.median(g[i]), M[i, :, 3].round(1).tolist()))
if __name__ == '__main__': main()

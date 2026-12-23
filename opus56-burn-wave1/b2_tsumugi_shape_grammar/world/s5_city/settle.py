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
    X = [np.einsum('nij,kj->nki', M[:, :, :3], p) + M[:, None, :, 3] for p, M in items]; n = [len(x) * 9 for x in X]; Q = np.concatenate([x.reshape(-1, 3) for x in X]); h = rays(F, Q + [0, up, 0], np.array([[0, -1., 0]]), tag='s5st'); g = np.where(h['t'] > 0, h['t'] - up, 99.); return [v.reshape(-1, 9) for v in np.split(g, np.cumsum(n)[:-1])]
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
def stand(b, tol=.03):
    """立つ物を九点で測り、床の坂に合わせて傾け（10度まで）、全点が 3cm 以内に載るまで降ろす。測り直しても載らない物と、段差で縁が埋まりすぎる物は消す"""
    J = json.load(open(os.path.join(CACHE, 's5.json'))); F = floor_scene(J); N = [n for n in b.buf if n.startswith(STAND)]; geo = {n: foot9(np.concatenate([load(q['file'])['P'] for q in b.parts[n]]).astype(float)) for n in N}; M = {n: np.concatenate([a for a, _ in b.buf[n]]).astype(float) for n in N}; T = {n: np.concatenate([c for _, c in b.buf[n]]) for n in N}; tot = sum(map(len, M.values())); first = 0; down = tilt = 0; C = {}
    for turn in (0, 1, 2):
        G = measure(F, [(geo[n], M[n]) for n in N])
        for n, g in zip(N, G):
            sk = next((v for k, v in SINK.items() if n.startswith(k)), .08); m = M[n]; hi = g.max(1); fl = hi > tol; first += int(fl.sum()) if turn == 0 else 0
            if turn < 2:
                fix = fl | (g.min(1) < -sk); near = hi < 3.
                if turn == 0 and n.startswith(TILT):                            # 九点の床に平面を当て、上向きの軸をその法線へ倒す
                    X = np.einsum('nij,kj->nki', m[:, :, :3], geo[n]) + m[:, None, :, 3]; h = X[:, :, 1] - g; x, z = X[:, :, 0] - m[:, None, 0, 3], X[:, :, 2] - m[:, None, 2, 3]
                    for i in np.where(fix & near)[0]:
                        a, c, e = np.linalg.lstsq(np.stack([x[i], z[i], 1 + 0 * x[i]], 1), h[i], rcond=None)[0]; rs = h[i] - a * x[i] - c * z[i] - e; s_ = np.hypot(a, c)
                        if .02 < s_ < .18 and np.ptp(rs) < sk + .03: u = norm(np.array([-a, 1., -c])); v = np.cross([0, 1., 0], u); w = 1 / (1 + u[1]); K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); m[i, :, :3] = (np.eye(3) + K + K @ K * w) @ m[i, :, :3]; Y = (m[i, :, :3] @ geo[n].T).T; m[i, 1, 3] = (h[i] - Y[:, 1]).min(); tilt += 1; fix[i] = False
                k = fix & near; m[k, 1, 3] -= hi[k]; down += int(k.sum())
            else:
                bad = fl | (g.min(1) < -sk - .02); key = ''.join(c for c in n if ord(c) > 255); C[key] = C.get(key, 0) + int(bad.sum()); b.buf[n] = [(m[~bad].astype(np.float32), T[n][~bad])]
    print('九点の接地：立つ物', tot, 'うち初めに浮いていた物', first, '傾けた', tilt, '降ろした（のべ）', down, '消した', sum(C.values()), {k: v for k, v in C.items() if v})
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

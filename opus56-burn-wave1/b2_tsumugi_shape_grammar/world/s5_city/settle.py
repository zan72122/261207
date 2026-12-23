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
def main(tol=.12):
    L = [];
    for o in json.load(open(os.path.join(CACHE, 's5.json')))['objects']:
        if 'insts' in o and o.get('mat') != 'bubble': L.append((os.path.basename(o['insts'])[4:-4], *feet(load(o['file'])['P'].astype(float)), np.fromfile(os.path.join(CACHE, os.path.basename(o['insts'])), np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4).astype(float)))
    S = table([(n, lo, hi, M) for n, lo, hi, _, M in L]); bad, tot, out = [], 0, 0
    for n, lo, hi, low, M in L:
        g = gaps(S, low, M); k = g > tol; tot += len(M); f = forbid(M[:, 0, 3], M[:, 2, 3]); out += int(f.sum())
        if f.any(): print('  境界の際', n, int(f.sum()), M[f][0, :, 3].round(1))
        if k.any(): i = int(g.argmax()); bad.append((int(k.sum()), n, len(M), round(float(g[i]), 2), M[i, :, 3].round(1).tolist()))
    print('検査', tot, '個 / 触れていない物', sum(q[0] for q in bad), '/ 境界の際', out); [print('  %5d / %5d  %-10s 最大 %.2fm  %s' % (q[0], q[2], q[1], q[3], q[4])) for q in sorted(bad, reverse=True)]
if __name__ == '__main__': main()

"""工程B1：球の部品（鎖・柱・噴水などの玉飾り）は、網の簡略化では消えてしまうので、球のまま並べる。見える物だけを選び、日なたと日かげの色を焼く → $W2TMP/beads.npz"""
from a3_cull import *
def isball(o): return not o.get('dyn') and head(o['path'])[1] == 2 and not o['name'].startswith(('泡', '笠形'))
def wsph(f, C, R, col):
    n = len(C)
    with open(f, 'wb') as q: q.write(struct.pack('<6I', 0x474d5354, 2, n, 0, 0, 1)); np.c_[C, R].astype(np.float32).tofile(q); np.zeros((n, 4), np.float32).tofile(q); np.ascontiguousarray(col, np.float32).tofile(q)
if __name__ == '__main__':
    t0 = time.time(); PMIN = float(sys.argv[1]); VN = int(sys.argv[2]); spp = int(sys.argv[3]); O, m, L, tr = world2(); MK = list(m); A = []
    for j, o in enumerate(O):
        if not isball(o): continue
        q = read(o['path']); cp = q['CP']; c0 = q.get('C'); c0 = np.ones((len(cp), 3), np.float32) if c0 is None else c0; mt = MK.index((o.get('mats') or [o['mat']])[0])
        for i, M in enumerate(o['M']): s = np.cbrt(abs(np.linalg.det(M[:, :3].astype(float)))); A.append(np.c_[cp[:, :3] @ M[:, :3].T + M[:, 3], cp[:, 3] * s, c0 * o['tn'][i], np.full(len(cp), mt), np.full(len(cp), j)].astype(np.float32))
    A = np.concatenate(A); nb = len(A)
    if os.path.exists(f'{TMP}/balls.npz'):      # 網の中のまん丸の部品（柱の真珠など）。木の葉の玉は網のまま
        B = np.load(f'{TMP}/balls.npz')['A']; tree = np.array([O[int(j)]['name'].startswith(('木', 's4_coral', 's4_relief')) for j in B[:, 8]]); B = B[~tree]; B = B[B[:, 3] / (np.maximum(tube(B[:, :3]), DMIN) * PX) > float(os.environ.get('W2BALL', 5))]; print('網の中の球', len(B)); A = np.concatenate([A, B[:, :9].astype(np.float32)])
    isb = np.arange(len(A)) >= nb; d = np.maximum(tube(A[:, :3]), DMIN); px = A[:, 3] / (d * PX); dew = np.isin(A[:, 7].astype(int), [MK.index(x) for x in ('s3_dew',) if x in MK]); k = (px > np.where(dew, PMIN * 2.2, PMIN)) | isb; print('全部', len(A), '大きさで残る', k.sum(), [int((px > x).sum()) for x in (.5, .8, 1, 1.5, 2, 3, 5)]); A, d, px, isb = A[k], d[k], px[k], isb[k]; tick(t0, 'pick')
    if VN == 0: sys.exit()
    f = f'{TMP}/beads.tsg'; wsph(f, A[:, :3], A[:, 3], A[:, 4:7]); sc = scene([dict(file=f, mat='chalk'), dict(file=f'{TMP}/m0.tsg', mat='chalk')], m); cm = np.load(f'{TMP}/cams.npy'); cm.astype(np.float32).tofile(f'{TMP}/v4.in'); sc['vis'] = f'{TMP}/v4.in'; sc['visn'] = VN; sc['prim'] = True; run(sc, f'{TMP}/v4.out'); q = np.fromfile(f'{TMP}/v4.out', np.uint32); os.remove(f'{TMP}/v4.out'); h = q[4:4 + len(A)]; print('命中', q[:4], (h > 0).sum(), np.percentile(h[h > 0], [5, 25, 50, 75, 95]))
    ex = VN * len(cm) * A[:, 3] ** 2 / (4 * d ** 2); k = h > .002 * ex
    for _ in range(4): t = (A[1:, 8] == A[:-1, 8]) & (np.linalg.norm(np.diff(A[:, :3], axis=0), axis=1) < 5 * A[1:, 3]); k = k | np.r_[k[1:] & t, False] | np.r_[False, k[:-1] & t]      # 鎖は途切れさせない
    k |= np.isin(A[:, 8].astype(int), [j for j, o in enumerate(O) if o['name'] == 's1_beads'])      # 参道の真珠の鎖は全部
    A, d, px, h, isb = A[k], d[k], px[k], h[k], isb[k]; print('残す', len(A), 'px', np.percentile(px, [5, 25, 50, 75, 95]).round(1)); tick(t0, 'vis')
    # 日なた側・上・手前の3点で色を焼く。陽の割合は日なた側から
    s = scene(sceneobs(O), m); sun = np.array([-.45, .80, .40]) / np.linalg.norm([-.45, .80, .40]); v = np.array([-3, 1.6, -13]) - A[:, :3]; v[:, 2] = np.clip(-A[:, 2] * 0 + v[:, 2], -18, 18); v /= np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-6); C = 0; Sn = 0; W = 0; RR = []
    for nn, w in ((np.tile(sun, (len(A), 1)), 1.), (v, 1.), (v * .7 + [0, .7, 0], 1.)):
        nn = nn / np.linalg.norm(nn, axis=1, keepdims=True); r = bake(s, A[:, :3] + nn * A[:, 3:4], nn, spp, A[:, 3] * .35, np.maximum(A[:, 3] * .12, .0015), A[:, 3] * .6 + .004, 'bd'); g = (r['k'] > 0)[:, None] & (r['c'].sum(1) > 1e-3)[:, None]; C = C + r['c'] * g * w; Sn = Sn + r['s'] * g * w; W = W + g * w; RR.append(r['c'].mean(0))
    print('三方の平均', np.round(RR, 3), '当たらず', (W == 0).mean()); ok = W[:, 0] > 0; W = np.maximum(W, 1); C, Sn = C / W, Sn / W; W = 1.; from scipy.spatial import cKDTree
    for q in np.unique(A[:, 8]): g = np.flatnonzero(ok & (A[:, 8] == q)); b = np.flatnonzero(~ok & (A[:, 8] == q)); d2, i = cKDTree(A[g, :3]).query(A[b, :3], distance_upper_bound=.4) if len(g) and len(b) else (np.zeros(0), np.zeros(0, int)); w = np.isfinite(d2); C[b[w]] = C[g[i[w]]]; Sn[b[w]] = Sn[g[i[w]]]; ok[b[w]] = True
    np.savez(f'{TMP}/beads.npz', P=A[ok, :3], r=A[ok, 3], c=(C / W)[ok], s=(Sn / W)[ok], mat=A[ok, 7].astype(int), names=np.array(MK), obj=A[ok, 8].astype(int), px=px[ok], ball=isb[ok]); tick(t0, 'done', ok.sum())

"""置いた珊瑚・海星の据わりを全数、光線で測って直す（gen.py が最後に呼ぶ）。縁で座る物（脳珊瑚・海星）は縁の 12 点、根で立つ物（卓・枝・管）は根の先から真下へ撃ち、S6 の岩と海底までのすき間を測る。
 すき間が残る物は、①自分の軸に沿って沈める → ②下の面に合わせて傾けて沈める → ③いちばん近い岩の面へ横に寄せる → ④外す、の順で 0 にする。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.s6_sea.common import *
from amp.scatter import rays
from forge.kit import insts as _ins
from scipy.spatial import cKDTree
RIMMED, ROOTED, SOLID = ('脳', '海星'), ('卓', '枝', '管'), ('棚', '角', '控', '露頭', '転石', '段礁', '受', '岩柱', '天然橋', '稜線', '峰', '壁板')
LIM, LIMR = .06, .10
def rim12(P, frac=.88):
    """縁の周の 12 点（方位 30 度ごとの、外側のいちばん低い点）。底を張り足した部品でも、縁＝外側 12% の輪だけを見る"""
    r = np.hypot(P[:, 0], P[:, 2]); a = (np.degrees(np.arctan2(P[:, 2], P[:, 0])) // 30).astype(int); L = []
    for j in range(-6, 6):
        q = np.flatnonzero(a == j); q = q[r[q] > frac * r.max()] if (r[q] > frac * r.max()).any() else q[r[q] >= r[q].max() - 1e-6]; L.append(P[q[np.argmin(P[q, 1])]])
    return np.array(L)
def fit(b):
    obs = [dict(file=o['file'], mats=o['mats']) for o in b.objs if o['file'] == 's6_seabed']; tmp = []
    for k, L in b.buf.items():
        if not k.startswith(SOLID) or not sum(len(m) for m, _ in L): continue
        f = _ins(f's6_fit__{len(tmp)}', np.concatenate([np.asarray(m, float) for m, _ in L])); tmp.append(f); obs += [dict({a: c for a, c in q.items() if a in ('file', 'mat', 'mats')}, insts=f) for q in b.parts[k]]
    cnt = np.array([os.path.getsize(o['insts']) // 60 if 'insts' in o else 1 for o in obs]); end = np.cumsum(cnt); TREE = {}
    def side(i):
        if i not in TREE: d = load(obs[i]['file']); P, N = d['P'].astype(float), d['N'].astype(float); sg = 1. if 'insts' not in obs[i] else np.sign(((P - P.mean(0)) * N).sum()); TREE[i] = (cKDTree(P), N * sg, np.fromfile(obs[i]['insts'], np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4).astype(float) if 'insts' in obs[i] else np.eye(3, 4)[None])
        return TREE[i]
    def inside(u):
        """上へ撃って最初に当たる面が「中から外へ出る面」か（描画器の法線は光線の側へ裏返るので、部品の元の法線を引いて見分ける）"""
        r = np.zeros(len(u['t']), bool); w = np.flatnonzero(u['t'] > 0); o = np.searchsorted(end, u['inst'][w], side='right')
        for i in np.unique(o): q = w[o == i]; T, N, A = side(i); A = A[u['inst'][q] - (end[i] - cnt[i])]; L = np.linalg.solve(A[:, :, :3], (u['p'][q] - A[:, :, 3])[..., None])[..., 0]; n = N[T.query(L, workers=2)[1]]; r[q] = np.einsum('ni,ni->n', np.linalg.inv(A[:, :, :3])[:, :, 1], n) > 0      # 法線は逆転置で運ぶ
        return r
    def shoot(q, d): return rays(obs, q.reshape(-1, 3), d.reshape(-1, 3), tag='s6fit')
    def pts(M, R): return np.einsum('nij,nmj->nmi', M[:, :, :3], R) + M[:, None, :, 3]
    def gaps(M, R):
        """(n,)：12 点から下の面までのすき間の最大。物の中・地面の中の点は 0"""
        q = pts(M, R) + [0, .02, 0]; m = q.shape[0] * q.shape[1]; h = shoot(np.concatenate([q.reshape(-1, 3)] * 2), np.repeat([[0, -1., 0], [0, 1., 0]], m, 0)); g = np.where(h['t'][:m] > 0, h['t'][:m] - .02, 99.); return np.where(inside({k_: h[k_][m:] for k_ in ('t', 'p', 'inst')}), 0, np.maximum(g, 0)).reshape(len(M), -1).max(1)
    def seat(M, R):
        """縁の上から面を探し、12 点の当たりに平面を当てて、その向きへ傾ける"""
        s = np.linalg.norm(M[:, :, 1], axis=1); h = .45 * s; q = pts(M, R) + [0, 1, 0] * h[:, None, None]; r = shoot(q, np.broadcast_to([0, -1., 0], q.shape)); p = np.where((r['t'] > 0)[:, None], r['p'], q.reshape(-1, 3) - [0, 2., 0]).reshape(q.shape); c = np.median(p, 1); w = 1 / (1 + (np.abs(p[..., 1] - c[:, None, 1]) / (.35 * s[:, None])) ** 2); X = np.concatenate([p[..., [0, 2]] - c[:, None, [0, 2]], np.ones(p.shape[:2] + (1,))], 2); A = np.einsum('nki,nkj,nk->nij', X, X, w) + 1e-6 * np.eye(3); B = np.einsum('nki,nk,nk->ni', X, p[..., 1] - c[:, None, 1], w); a = np.linalg.solve(A, B[..., None])[..., 0]; g = np.hypot(a[:, 0], a[:, 1]); a[:, :2] *= (np.minimum(g, 1.4) / np.maximum(g, 1e-9))[:, None]
        n = norm(np.stack([-a[:, 0], 1 + 0 * g, -a[:, 1]], 1)); sc = np.linalg.norm(M[:, :, :3], axis=1); x = M[:, :, 0] - n * (M[:, :, 0] * n).sum(1)[:, None]; x = norm(np.where(np.linalg.norm(x, axis=1)[:, None] > 1e-4, x, np.cross(n, [0, 0, 1.]))); z = np.cross(x, n); o = np.stack([M[:, 0, 3], c[:, 1] + a[:, 2] + a[:, 0] * (M[:, 0, 3] - c[:, 0]) + a[:, 1] * (M[:, 2, 3] - c[:, 2]), M[:, 2, 3]], 1) - n * (R[..., 1].mean(1) * s + .02)[:, None]; return np.stack([x * sc[:, :1], n * sc[:, 1:2], z * sc[:, 2:], o], 2)
    # ---- 全部品をまとめて測る（縁の物と根の物で点の数だけ違う）
    out = {}; gone = []
    for pre in (RIMMED, ROOTED):
        rim = pre is RIMMED; ks = [k for k in b.buf if k.startswith(pre) and sum(len(m) for m, _ in b.buf[k])]; M = []; T = []; R = []; R2 = []; H = []; K = []
        for i, k in enumerate(ks):
            m = np.concatenate([np.asarray(q, float) for q, _ in b.buf[k]]); P = load(b.parts[k][0]['file'])['P'].astype(float); r = rim12(P) if rim else np.array([[0, {'卓': -.05, '枝': -.03, '管': -.06}[k[0]], 0.]]); M.append(m); T.append(np.concatenate([np.broadcast_to(np.ones(3) if t is None else t, (len(q), 3)) for q, t in b.buf[k]])); R.append(np.repeat(r[None], len(m), 0)); R2.append(np.repeat((r if k[0] != '卓' else np.array([[0, P[:, 1].min(), 0.]]))[None], len(m), 0)); H.append(np.full(len(m), .8 if k[0] == '卓' else np.ptp(P[:, 1]))); K.append(np.full(len(m), i))
        M, T, R, R2, H, K = map(np.concatenate, (M, T, R, R2, H, K)); s = np.linalg.norm(M[:, :, 1], axis=1); lim, goal = (LIM, LIM - .01) if rim else (LIMR, .02); g = gaps(np.concatenate([M, M]), np.concatenate([R, R2])).reshape(2, -1); before = g[0] > lim; bad = np.flatnonzero(g[1] > np.where(np.char.startswith(np.array(ks)[K], '卓') | rim, goal, lim)); did = np.zeros(len(M), int); M0 = M.copy()
        for stage, Q in enumerate(((.06, .12, .18, .25, .32), (0., .05, .10, .16, .24, .34))):
            if not len(bad): break
            B = seat(M0[bad], R[bad]) if stage and rim else M0[bad]; up = B[:, :, 1] / np.linalg.norm(B[:, :, 1], axis=1)[:, None] if rim or not stage else np.tile([0., 1, 0], (len(bad), 1)); C = np.stack([B] * len(Q))
            for i, q in enumerate(Q): C[i, :, :, 3] -= up * (q * H[bad] * s[bad])[:, None]
            ok = (gaps(C.reshape(-1, 3, 4), np.tile(R2[bad], (len(Q), 1, 1))) <= goal).reshape(len(Q), -1); j = np.flatnonzero(ok.any(0)); M[bad[j]] = C[ok.argmax(0)[j], j]; did[bad[j]] = stage + 1; bad = np.delete(bad, j)
        if len(bad):                                                                        # 岩の側面から根が外れた物：いちばん近い面へ横に寄せて埋める
            an = np.arange(12) * np.pi / 6; D = np.stack([np.cos(an), 0 * an - .25, np.sin(an)], 1); D /= np.linalg.norm(D, axis=1)[:, None]; o = pts(M0[bad], R[bad]).mean(1); h = shoot(np.repeat(o[:, None], 12, 1), np.repeat(D[None], len(bad), 0)); t = np.where(h['t'] > 0, h['t'], 99.).reshape(-1, 12); i = t.argmin(1); t = t.min(1); w = np.flatnonzero(t < .75 * s[bad] + .10); B = M0[bad[w]]; C = np.stack([B] * 4)
            for j, q in enumerate((.06, .15, .26, .40)): C[j, :, :, 3] += D[i[w]] * (t[w] + q * s[bad[w]])[:, None]
            if len(w): ok = (gaps(C.reshape(-1, 3, 4), np.tile(R2[bad[w]], (4, 1, 1))) <= goal).reshape(4, -1); j = np.flatnonzero(ok.any(0)); M[bad[w[j]]] = C[ok.argmax(0)[j], j]; did[bad[w[j]]] = 4; bad = np.delete(bad, w[j])
        did[bad] = 3; gone += [(ks[K[i]], M0[i]) for i in bad]; kp = did != 3; aft = np.zeros(len(M), bool); aft[kp] = gaps(M[kp], (R if rim else R2)[kp]) > lim
        for i, k in enumerate(ks): q = K == i; b.buf[k] = [(M[q & kp], T[q & kp])]; out[k] = (int(q.sum()), int(before[q].sum()), *(int((did[q] == v).sum()) for v in (1, 2, 4, 3)), int(aft[q].sum()))
    rep = out; global GONE; GONE = gone
    for f in tmp: os.path.exists(f) and os.remove(f)
    print('  据わりの全数検査（すき間 ' + f'{LIM * 100:.0f}cm・根は {LIMR * 100:.0f}cm 超）部品: 個数 前 →(沈めた, 傾けた, 横へ寄せた, 外した)→ 後'); [print(f'    {k}: {v[0]} 個  {v[1]} →({v[2]}, {v[3]}, {v[4]}, {v[5]})→ {v[6]}') for k, v in rep.items()]; b.log['据わり 前'] = sum(v[1] for v in rep.values()); b.log['据わり 後'] = sum(v[6] for v in rep.values()); return rep

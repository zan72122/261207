"""置いた珊瑚・海星の据わりを全数、光線で測って直す（gen.py が最後に呼ぶ）。縁で座る物（脳珊瑚・海星）は縁の 12 点、根で立つ物（卓・枝・管）は根の先から真下へ撃ち、S6 の岩と海底までのすき間を測る。
 すき間が残る物は、①自分の軸に沿って沈める → ②下の面に合わせて傾けて沈める → ③外す、の順で 0 にする。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.s6_sea.common import *
from amp.scatter import rays
from forge.kit import insts as _ins
RIMMED, ROOTED, SOLID = ('脳', '海星'), ('卓', '枝', '管'), ('棚', '角', '控', '露頭', '転石', '段礁', '受', '岩柱', '天然橋', '稜線', '峰', '壁板')
LIM, LIMR = .06, .10
def rim12(P, frac=.75):
    """縁の周の 12 点（方位 30 度ごとの、外側のいちばん低い点）。底を張り足した部品でも、縁＝外側 25% の輪だけを見る"""
    r = np.hypot(P[:, 0], P[:, 2]); a = (np.degrees(np.arctan2(P[:, 2], P[:, 0])) // 30).astype(int); L = []
    for j in range(-6, 6):
        q = np.flatnonzero(a == j); q = q[r[q] > frac * r.max()] if (r[q] > frac * r.max()).any() else q[r[q] >= r[q].max() - 1e-6]; L.append(P[q[np.argmin(P[q, 1])]])
    return np.array(L)
def fit(b):
    obs = [dict(file=o['file'], mats=o['mats']) for o in b.objs if o['file'] == 's6_seabed']; tmp = []
    for k, L in b.buf.items():
        if not k.startswith(SOLID) or not sum(len(m) for m, _ in L): continue
        f = _ins(f's6_fit__{len(tmp)}', np.concatenate([np.asarray(m, float) for m, _ in L])); tmp.append(f); obs += [dict({a: c for a, c in q.items() if a in ('file', 'mat', 'mats')}, insts=f) for q in b.parts[k]]
    def gaps(M, R):
        """(n,12)：点から下の面までのすき間。物の中・地面の中の点は 0"""
        q = (np.einsum('nij,mj->nmi', M[:, :, :3], R) + M[:, None, :, 3]).reshape(-1, 3) + [0, .02, 0]; d = rays(obs, q, np.array([[0, -1., 0]]), tag='s6fit'); u = rays(obs, q, np.array([[0, 1., 0]]), tag='s6fit'); g = np.where(d['t'] > 0, d['t'] - .02, 99.); return np.where((u['t'] > 0) & (u['n'][:, 1] > 0), 0, np.maximum(g, 0)).reshape(len(M), -1)
    def seat(M, R):
        """縁の上から面を探し、12 点の当たりに平面を当てて、その向きへ傾ける"""
        s = np.linalg.norm(M[:, :, 1], axis=1); h = .45 * s; q = (np.einsum('nij,mj->nmi', M[:, :, :3], R) + M[:, None, :, 3]) + [0, 1, 0] * h[:, None, None]; r = rays(obs, q.reshape(-1, 3), np.array([[0, -1., 0]]), tag='s6fit'); p = np.where((r['t'] > 0)[:, None], r['p'], q.reshape(-1, 3) - [0, 2., 0]).reshape(q.shape); c = np.median(p, 1); w = 1 / (1 + (np.abs(p[..., 1] - c[:, None, 1]) / (.35 * s[:, None])) ** 2); X = np.concatenate([p[..., [0, 2]] - c[:, None, [0, 2]], np.ones(p.shape[:2] + (1,))], 2); A = np.einsum('nki,nkj,nk->nij', X, X, w) + 1e-6 * np.eye(3); B = np.einsum('nki,nk,nk->ni', X, p[..., 1] - c[:, None, 1], w); a = np.linalg.solve(A, B[..., None])[..., 0]; g = np.hypot(a[:, 0], a[:, 1]); a[:, :2] *= (np.minimum(g, 1.4) / np.maximum(g, 1e-9))[:, None]
        n = norm(np.stack([-a[:, 0], 1 + 0 * g, -a[:, 1]], 1)); sc = np.linalg.norm(M[:, :, :3], axis=1); x = M[:, :, 0] - n * (M[:, :, 0] * n).sum(1)[:, None]; x = norm(np.where(np.linalg.norm(x, axis=1)[:, None] > 1e-4, x, np.cross(n, [0, 0, 1.]))); z = np.cross(x, n); o = np.stack([M[:, 0, 3], c[:, 1] + a[:, 2] + a[:, 0] * (M[:, 0, 3] - c[:, 0]) + a[:, 1] * (M[:, 2, 3] - c[:, 2]), M[:, 2, 3]], 1) - n * (R[:, 1].mean() * s + .02)[:, None]; return np.stack([x * sc[:, :1], n * sc[:, 1:2], z * sc[:, 2:], o], 2)
    rep = {}
    for k, L in b.buf.items():
        if not k.startswith(RIMMED + ROOTED) or not sum(len(m) for m, _ in L): continue
        M = np.concatenate([np.asarray(m, float) for m, _ in L]); T = np.concatenate([np.broadcast_to(np.ones(3) if t is None else t, (len(m), 3)) for m, t in L]); P = load(b.parts[k][0]['file'])['P'].astype(float); rim = k.startswith(RIMMED); lim = LIM if rim else LIMR
        R = rim12(P) if rim else np.array([[0, {'卓': -.05, '枝': -.03, '管': -.06}[k[0]], 0.]]); R2 = np.array([[0, P[:, 1].min(), 0.]]) if k[0] == '卓' else R; s = np.linalg.norm(M[:, :, 1], axis=1); H = np.ptp(P[:, 1]) if k[0] != '卓' else .8; before = int((gaps(M, R).max(1) > lim).sum()); bad = np.flatnonzero(gaps(M, R2).max(1) > (LIM - .01 if rim else .02)); sunk = tilt = 0; M0 = M.copy()
        for stage in (0, 1):
            if not len(bad): break
            B = M0[bad] if stage == 0 else seat(M0[bad], R) if rim else M0[bad]; todo = np.arange(len(bad)); up = B[:, :, 1] / np.linalg.norm(B[:, :, 1], axis=1)[:, None]
            for q in (.06, .12, .18, .25, .32) if stage == 0 else (0., .05, .10, .16, .24, .34):
                if not len(todo): break
                C = B[todo].copy(); C[:, :, 3] -= (up[todo] if stage == 0 or rim else np.array([[0, 1., 0]])) * (q * H * s[bad[todo]])[:, None]; ok = gaps(C, R2).max(1) <= (LIM - .01 if rim else .02); M[bad[todo[ok]]] = C[ok]; sunk, tilt = sunk + (int(ok.sum()) if stage == 0 else 0), tilt + (int(ok.sum()) if stage else 0); todo = todo[~ok]
            bad = bad[todo]
        keep = np.ones(len(M), bool); keep[bad] = 0; M, T = M[keep], T[keep]; b.buf[k] = [(M, T)]; after = int((gaps(M, R2 if k[0] == '卓' else R).max(1) > lim).sum()); rep[k] = (len(keep), before, sunk, tilt, len(bad), after)
    for f in tmp: os.path.exists(f) and os.remove(f)
    print('  据わりの全数検査（すき間 ' + f'{LIM * 100:.0f}cm・根は {LIMR * 100:.0f}cm 超）部品: 個数 前 →(沈めた, 傾けた, 外した)→ 後'); [print(f'    {k}: {v[0]} 個  {v[1]} →({v[2]}, {v[3]}, {v[4]})→ {v[5]}') for k, v in rep.items()]; b.log['据わり 前'] = sum(v[1] for v in rep.values()); b.log['据わり 後'] = sum(v[5] for v in rep.values()); return rep

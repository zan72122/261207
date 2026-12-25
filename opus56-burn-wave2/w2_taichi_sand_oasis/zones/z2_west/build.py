"""z2_west: 泉の西の岸（a 椰子園と水車）・隊商の野営（b）・砂丘の肩の見張り塔と大壺の遺構（c）"""
import os, sys, json
from zones.z2_west import common as C, a_shore, b_camp, c_ridge, d_west  # 読み込む順に置かれる
np = C.np; again = int(os.environ.get('Z2_AGAIN', 0))
def rerun(nudge, why): json.dump(dict(C.NEW, nudge=nudge), open(C.PLANF, 'w')); print('計画を書き直して再実行:', why, flush=True); os.environ['Z2_AGAIN'] = str(again + 1); os.execv(sys.executable, [sys.executable, '-m', 'zones.z2_west.build'])
def gap(k): a, b = C.NEW[k], C.PLAN.get(k, []); return 9. if len(a) != len(b) else max([abs(u - v) for p, q in zip(a, b) for u, v in zip(p, q)] + [0.])
off = max(gap('cut'), gap('heap'))
if off > .06 and again < 5: rerun(C.NUDGE if off < .5 else {}, f'盛り土と切り下げ {len(C.NEW["heap"])}+{len(C.NEW["cut"])} 件（差 {off:.2f}）')
def overlap():
    """人・獣が、まわりの物（織り機・水槽・天幕・桶・壺・荷・木・ほかの人と獣）に触れていれば、離れる向きの最小の移動量を返す"""
    from core.zone import eul; from scipy.spatial import cKDTree
    pr, g = C.Z.protos, np.random.default_rng(0); S = {}; L = []; skip = ('w_', 'bird', 'grass', 'reed', 'bush', 'stone', 'crop', 'heron', 'shards', 'drymat'); mv = ('p_', 'camel', 'sheep', 'lamb', 'dog', 'donkey', 'shepherd'); ok = {('p_sit_a', 'lute'), ('p_stand_g', 'watchtower')}
    for n, X in C.Z.place.items():
        if not X or n.startswith(skip): continue
        m = pr[n]['mesh']; A = m.P[m.F]; a = np.linalg.norm(np.cross(A[:, 1] - A[:, 0], A[:, 2] - A[:, 0]), axis=1); k = g.choice(len(A), int(min(9000, max(400, a.sum() / .006))), p=a / a.sum()); q = np.sqrt(g.random(len(k)))[:, None]; v = g.random(len(k))[:, None]; S[n] = np.r_[A[k, 0] * (1 - q) + A[k, 1] * q * (1 - v) + A[k, 2] * q * v, m.P[::max(1, len(m.P) // 1500)]]
        for i, x in enumerate(X): x = np.array(x); W = (S[n] * x[6:9]) @ eul(x[3:6]).T + x[:3]; L.append((n, i, W[(W[:, 2] > C.T.height(W[:, 0], W[:, 1]) + .12) & (W[:, 2] < x[2] + 3.2)], x[:2]))
    ct = np.array([l[3] for l in L]); R = np.array([np.hypot(*(l[2][:, :2] - l[3]).T).max() if len(l[2]) else 0 for l in L]); out = {}; rep = []
    for k, (n, i, W, c) in enumerate(L):
        if not n.startswith(mv) or n in ('camel_walk', 'camel_walk2') or not len(W): continue
        near = [j for j in np.nonzero(np.hypot(*(ct - c).T) < R + R[k] + 1.8)[0] if j != k and len(L[j][2]) and (n, L[j][0]) not in ok]
        if not near: continue
        B = np.concatenate([L[j][2] for j in near]); own = np.concatenate([np.full(len(L[j][2]), j) for j in near]); t = cKDTree(B); d, q = t.query(W, distance_upper_bound=.05); h = np.isfinite(d)
        if h.sum() < 8: continue
        w = sorted({L[j][0] for j in own[q[h]]}); e = c - B[q[h]][:, :2].mean(0); a0 = math.atan2(e[1], e[0]); best = None
        for s in np.arange(.1, 2.3, .1):
            for a in (0, .5, -.5, 1., -1., 1.6, -1.6):
                v = s * np.array([math.cos(a0 + a), math.sin(a0 + a)])
                if np.isfinite(t.query(W + [*v, 0], distance_upper_bound=.07)[0]).sum() < 3: best = v; break
            if best is not None: break
        rep.append((n, c.round(1).tolist(), w, None if best is None else best.round(2).tolist()))
        if best is not None and (n != 'camel_drink' or 'trough' in w): o = C.NUDGE.get(f'{n}#{i}', [0, 0]); out[f'{n}#{i}'] = [round(float(o[0] + best[0]), 2), round(float(o[1] + best[1]), 2)]
    return out, rep
import math
out, rep = overlap(); print('重なり', len(rep), '件', *rep, sep='\n  ')
if out and again < 5: rerun({**C.NUDGE, **out}, f'重なりを逃がす {len(out)} 件')
for n, ms in C.W.items(): C.Z.proto('w_' + n, C.K.join(ms)); C.Z.put('w_' + n, 0, 0, z=0)
def check():
    """水に沈む物・宙に浮く物を洗い出す（水車・堰・橋・岸壁・鳥などは水の上でよい）"""
    ok = ('noria', 'spill', 'aqueduct', 'pierblock', 'sluice', 'stonebridge', 'gatehouse', 'w_', 'bird', 'reed', 'water_steps', 'post', 'camel_drink')
    for n, X in C.Z.place.items():
        if n.startswith(ok) or not X: continue
        X = C.np.array(X); x, y, z = X[:, 0], X[:, 1], X[:, 2]; lo = C.Z.protos[n]['mesh'].P[:, 2].min() * X[:, 8]; w = C.T.channel('water', x, y) > .3; d = z - C.T.height(x, y); k = w | (d + lo > .12) & (C.np.abs(X[:, 3]) < .2)
        for i in C.np.nonzero(k)[0][:4]: print('要確認', n, x[i].round(1), y[i].round(1), '水' if w[i] else '', '地面との差', d[i].round(2))
if __name__ == '__main__': check(); C.Z.save()

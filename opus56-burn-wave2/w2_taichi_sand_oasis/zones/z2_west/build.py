"""z2_west: 泉の西の岸（a 椰子園と水車）・隊商の野営（b）・砂丘の肩の見張り塔と大壺の遺構（c）"""
import os, sys, json
from zones.z2_west import common as C, a_shore, b_camp, c_ridge  # 読み込む順に置かれる
off = 9. if len(C.NEW) != len(C.PLAN) else max([abs(u - v) for a, b in zip(C.NEW, C.PLAN) for u, v in zip(a, b)] + [0.])
again = int(os.environ.get('Z2_AGAIN', 0))
if off > .06 and again < 2:  # 盛り土の計画が変わった: 書き直して最大2回まで通し直す
    os.makedirs(os.path.dirname(C.PLANF), exist_ok=True); json.dump(C.NEW, open(C.PLANF, 'w')); print('盛り土', len(C.NEW), '件を書き直して再実行', flush=True); os.environ['Z2_AGAIN'] = str(again + 1); os.execv(sys.executable, [sys.executable, '-m', 'zones.z2_west.build'])
if off > .05: print('盛り土の計画との食い違い 最大', round(off, 2), 'm')
for n, ms in C.W.items(): C.Z.proto('w_' + n, C.K.join(ms)); C.Z.put('w_' + n, 0, 0, z=0)
def check():
    """水に沈む物・宙に浮く物を洗い出す（水車・堰・橋・岸壁・鳥などは水の上でよい）"""
    ok = ('noria', 'spill', 'aqueduct', 'pierblock', 'sluice', 'stonebridge', 'gatehouse', 'w_', 'bird', 'reed', 'water_steps', 'post', 'camel_drink')
    for n, X in C.Z.place.items():
        if n.startswith(ok) or not X: continue
        X = C.np.array(X); x, y, z = X[:, 0], X[:, 1], X[:, 2]; lo = C.Z.protos[n]['mesh'].P[:, 2].min() * X[:, 8]; w = C.T.channel('water', x, y) > .3; d = z - C.T.height(x, y); k = w | (d + lo > .12) & (C.np.abs(X[:, 3]) < .2)
        for i in C.np.nonzero(k)[0][:4]: print('要確認', n, x[i].round(1), y[i].round(1), '水' if w[i] else '', '地面との差', d[i].round(2))
if __name__ == '__main__': check(); C.Z.save()

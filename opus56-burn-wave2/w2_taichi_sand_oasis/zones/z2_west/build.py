"""z2_west: 泉の西の岸（a 椰子園と水車）・隊商の野営（b）・砂丘の肩の見張り塔と大壺の遺構（c）"""
from zones.z2_west import common as C, a_shore, b_camp, c_ridge  # 読み込む順に置かれる
for n, ms in C.W.items(): C.Z.proto('w_' + n, C.K.join(ms)); C.Z.put('w_' + n, 0, 0, z=0)
def check():
    """水に沈む物・宙に浮く物を洗い出す（水車・堰・橋・岸壁・鳥などは水の上でよい）"""
    ok = ('noria', 'spill', 'aqueduct', 'pierblock', 'sluice', 'stonebridge', 'gatehouse', 'w_', 'bird', 'reed', 'water_steps', 'post')
    for n, X in C.Z.place.items():
        if n.startswith(ok) or not X: continue
        X = C.np.array(X); x, y, z = X[:, 0], X[:, 1], X[:, 2]; lo = C.Z.protos[n]['mesh'].P[:, 2].min() * X[:, 8]; w = C.T.channel('water', x, y) > .3; d = z - C.T.height(x, y); k = w | (d + lo > .12) & (C.np.abs(X[:, 3]) < .2)
        for i in C.np.nonzero(k)[0][:4]: print('要確認', n, x[i].round(1), y[i].round(1), '水' if w[i] else '', '地面との差', d[i].round(2))
if __name__ == '__main__': check(); C.Z.save()

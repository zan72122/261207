"""z2_west: 泉の西の岸（a 椰子園と水車）・隊商の野営（b）・砂丘の肩の見張り塔と大壺の遺構（c）"""
from zones.z2_west import common as C, a_shore, b_camp, c_ridge  # 読み込む順に置かれる（a の水路の終わりが b の水槽になる）
for n, ms in C.W.items(): C.Z.proto('w_' + n, C.K.join(ms)); C.Z.put('w_' + n, 0, 0, z=0)
if __name__ == '__main__': C.Z.save()

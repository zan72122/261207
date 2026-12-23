"""主街路の雪面(姫の足跡パッチと街路区画が共有する基準面)。PATCH 内の雪面メッシュは princess 区画、外側は street 区画が作る。両者とも base() を呼ぶので継ぎ目が合う。"""
import numpy as np
from . import terrain as T, native as nt
PATCH=(-1.9,2.6,-3.6,17.0)   # x0,x1,y0,y1  足跡の過程シミュレーション範囲
SNOW_D=.09                   # 街路中央の新雪の深さ m(石畳面 = base - SNOW_D 付近)
def cobble_z(x,y): return T.street_z(y)-.03
def base(x,y):
    """新雪に覆われた街路の雪面高さ。中央は平ら、両脇は除雪の土手で盛り上がる"""
    x,y=np.broadcast_arrays(np.asarray(x,float),np.asarray(y,float));P=np.stack([x,y],-1);u=np.abs(x-T.street_x(y))
    return T.street_z(y)+SNOW_D-.03+.016*nt.fbm(P,1/1.1,3,seed=31)+.0035*nt.fbm(P,1/.16,3,seed=32)+.20*T._sstep(2.9,4.3,u)*(1+.5*nt.fbm(P,1/.9,3,seed=33))

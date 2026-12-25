"""地面の書き込みが並列でも一度だけ組み立てられることの検査: 並列で引いた高さと、先に組み立てて引いた高さの差が 0。 python -m core.check_ground"""
import numpy as np, sys
from core import terrain as TR
T=TR.load(force=True); x=np.random.default_rng(0).uniform(-60,60,1200000); y=np.random.default_rng(1).uniform(-60,60,1200000); a=T.height(x,y); n1=len(T.ground.cuts); h1=len(T.ground.heaps)
T.ground.dirty=True; T.ground.build(); b=T.height(x,y); print('最初', n1,h1,'正', len(T.ground.cuts),len(T.ground.heaps),'最大差',np.abs(a-b).max())

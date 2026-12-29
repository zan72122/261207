"""配置の台本。水面を y=0 とする。"""
import numpy as np
PX,PZ=1.70,1.20          # 泉の内のり（半分）
DEPTH=.42                # 水深
RIM_Y=.10; RIM_W=.46     # 縁石の高さと幅
PAVE_Y=-.32              # 石畳
FOUNT=np.array([-.78,-.10])   # ガラスの噴水の軸 (x,z)
BOWL1_R=.40; BOWL1_Y=.40; BOWL2_R=.22; BOWL2_Y=.82
LIPS=6
_a=np.arange(LIPS)*2*np.pi/LIPS+.35
IMPACTS=[(FOUNT[0]+.475*np.cos(a),FOUNT[1]+.475*np.sin(a)) for a in _a]
FINGER=(.74,-1.005)        # 姫の指先が水に触れる所
SUN_EL,SUN_AZ=31.,38.5   # 高さ角、方位（-Z から +X へ測った、光の進む向き）
_e,_z=np.radians(SUN_EL),np.radians(SUN_AZ)
SUN_DIR=np.array([-np.cos(_e)*np.sin(_z),np.sin(_e),np.cos(_e)*np.cos(_z)])   # 太陽の方向

# 姫：縁石に横座り
SEAT=np.array([.90,RIM_Y+.105,-1.41]); YAW=-46.   # 骨盤の位置と体の向き（+Z から）
GAZE=np.array([.05,.0,.05])       # 顔の向く先
EYES=np.array([.20,.0,.10])       # 視線の先：指先から広がる輪と光の網

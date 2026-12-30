"""姫の配置の台本（世界座標。x 右、y 上、z 手前。池の水面がおよそ y=0、岩の天面が y=0.36）"""
import numpy as np
SEAT=np.array([-.330,.468,.745]); YAW=8.       # 骨盤の位置と腰の向き（+Z から +X へ）。胸は背骨でさらに左へ回す
PALM=np.array([.360,.800,.720])                # 左の掌の芯（水が落ちる所）
SPOUT=np.array([.470,1.005,.649])                 # 木の樋の口
LOOK=np.array([.370,.865,.728])                # 視線の先
SUN=np.array([-.55,.62,.40]); SUN=SUN/np.linalg.norm(SUN)

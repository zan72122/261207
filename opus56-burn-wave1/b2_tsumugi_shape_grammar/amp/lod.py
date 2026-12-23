"""距離で割る：実体の分割密度を、主カメラ（全景）から見た画素の大きさで決める。"""
import numpy as np
HERO = np.array([-2.6, 2.0, 9.2])            # 全景の目の位置（world/layout.py の CAMS['wide'] と同じ）
PX = 0.43e-3                                 # 全景(2560px幅)の1画素が張る角度(rad)。距離 d(m) の1画素は d*PX(m)
BANDS = [('A', 0, 12), ('B', 12, 60), ('C', 60, 400), ('D', 400, 1e9)]
def dist(p): return np.linalg.norm(np.asarray(p, float) - HERO, axis=-1)
def edge(d, px=2.0): return np.maximum(np.asarray(d, float) * PX * px, .0015)
def band(d): return np.searchsorted([12., 60., 400.], np.asarray(d, float), side='right')   # 0..3 = A..D

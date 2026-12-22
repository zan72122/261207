# 場面の配置の正本。水面 z=0、カメラは -Y 側、プリンセスは原点の平たい石の上
import numpy as np, math
from nf import fbm, vnoise, smooth

STONE_TOP = 0.075                       # プリンセスの立つ石の上面
_az, _el = math.radians(26), math.radians(36)
MOON_DIR = np.array([-math.sin(_az) * math.cos(_el), math.cos(_az) * math.cos(_el), math.sin(_el)])   # 左奥・仰角36°

CAMS = {   # 位置, 注視点, 焦点距離, F値, 合焦点, 解像度比
    'wide': dict(loc=(-1.15, -7.9, 1.62), target=(0.12, 0.6, 1.22), lens=32, fstop=2.8, focus=(0, -0.15, 1.3), res=(16, 9)),
    'swirl': dict(loc=(-1.55, -5.2, 1.98), target=(0.02, 0.0, 1.12), lens=48, fstop=2.0, focus=(0.0, -0.15, 1.45), res=(16, 9)),
    'face': dict(loc=(-0.74, -1.18, 1.60), target=(0.045, -0.075, 1.515), lens=80, fstop=2.8, focus=None, res=(4, 5)),
}


def shore(x, y):
    """泉の岸からの符号つき距離の近似。負=水の中、正=陸"""
    x, y = np.asarray(x, float), np.asarray(y, float)
    cx, cy, rx, ry = 0.3, -0.6, 5.6, 5.4
    a = np.arctan2((y - cy) / ry, (x - cx) / rx)
    d = np.hypot((x - cx) / rx, (y - cy) / ry)
    w = 1 + 0.10 * np.sin(2 * a + 0.8) + 0.07 * np.sin(3 * a - 1.1) + 0.045 * np.sin(5 * a + 2.0) + 0.03 * np.sin(9 * a)
    # カメラ側は水面が画面の外まで続く
    w = w + 0.75 * np.exp(-((np.abs(np.arctan2(np.sin(a + np.pi / 2), np.cos(a + np.pi / 2)))) / 0.75) ** 2)
    P = np.stack([x * 0.9, y * 0.9, np.zeros_like(x)], -1)
    return (d - w) * 0.5 * (rx + ry) + 0.22 * fbm(P, 3, 5)


def ground(x, y):
    """地面の高さ。泉の底はなだらかなすり鉢、岸の外は緩い起伏"""
    x, y = np.asarray(x, float), np.asarray(y, float)
    s = shore(x, y)
    P = np.stack([x, y, np.zeros_like(x)], -1)
    land = 0.10 * smooth(0, 0.35, s) + 0.30 * smooth(0.2, 3.5, s) + 1.1 * smooth(3, 16, s) \
        + 0.10 * fbm(P * 0.55, 4, 11) * smooth(0.1, 2.0, s) + 0.020 * fbm(P * 3.1, 3, 12) * smooth(-.1, .4, s)
    basin = -0.55 * smooth(0, 2.6, -s) - 0.10 * smooth(0, 0.35, -s) + 0.05 * fbm(P * 1.1, 3, 13) * smooth(0, 1, -s)
    return land + basin

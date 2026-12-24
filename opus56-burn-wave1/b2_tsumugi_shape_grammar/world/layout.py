"""世界の骨格：座標・参道の線・敷地・地面の高さ・カメラ。Y が上、単位メートル。姫の足元が原点、姫はおよそ +z（カメラ側）へ歩いて来る。
 全景の目は (-2.6,2.0,9.2)。宮殿は奥 z=-200、回廊は左、珊瑚の庭は右手前、海底都市は右奥の谷と左奥の谷の斜面。"""
import os, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from amp import *
from scipy.ndimage import map_coordinates, gaussian_filter
SUN = norm(np.array([-.45, .80, .40]))        # 太陽の来る向き（左手前の上）
PATH = spline(np.array([[-19, 0, 60], [-12.5, 0, 38], [-7.0, 0, 21], [-3.2, 0, 9], [0, 0, 0], [2.6, 0, -10], [3.8, .2, -26], [5.0, .8, -50], [6.0, 2.2, -84], [4.0, 5.0, -114], [0, 7.6, -140], [0, 8.0, -152]], float), 900)   # 参道の中心線（手前から奥へ）
PATH_W = 4.6                                   # 参道の幅
PALACE = dict(o=np.array([0, 8.0, -205.0]), r=78.0, top=78.0)      # 宮殿の敷地（円）と主塔の頂の高さの目安
CORR = np.stack([PATH[:, 0] - 10.5 - 3.5 * ss(-20, -110, PATH[:, 2]), PATH[:, 1] + .0, PATH[:, 2]], 1)[(PATH[:, 2] < 13) & (PATH[:, 2] > -136)]   # 回廊の中心線（参道の左 10.5〜14m）
CITY_R = dict(o=np.array([165.0, -40.0, -330.0]), r=190.0)         # 右奥の谷の海底都市（すり鉢の底の中心、半径）
CITY_L = dict(o=np.array([-170.0, -30.0, -400.0]), r=165.0)        # 左奥の谷の都市
GARDEN = dict(x=(5.0, 62.0), z=(-66.0, 22.0), steps=5, fall=13.0)   # 右手前の段々の珊瑚の庭
WATER_Y = 260.0                                # 海面の高さ
LO, HI, CELL = np.array([-1000., -1400.]), np.array([1000., 500.]), 2.5      # 地形の格子 (x,z)
def _near(x, z):
    """参道までの水平距離と、その地点の参道の高さ"""
    from scipy.spatial import cKDTree
    d, i = cKDTree(PATH[:, [0, 2]]).query(np.stack([x.ravel(), z.ravel()], 1), workers=-1); return d.reshape(x.shape), PATH[i, 1].reshape(x.shape), PATH[i, 0].reshape(x.shape)
def macro(x, z):
    """浸食前の大きな起伏と、建物の敷地の固さ(1=削れない)"""
    x, z = np.asarray(x, float), np.asarray(z, float); P = np.stack([x, 0 * x, z], -1).reshape(-1, 3); n = lambda f, o, s: fbm(P, f, o, s).reshape(x.shape).astype(float); d, py, px = _near(x, z); pxz = np.interp(z, PATH[::-1, 2], PATH[::-1, 0])
    r = np.hypot(x, z + 200); h = 5.5 * n(1 / 160, 5, 11) - 3.0 + 2.0 * n(1 / 45, 4, 12) * ss(20, 60, d)
    far = ss(420, 900, r); h = h + far * (150 * np.maximum(n(1 / 420, 5, 13) + .22, 0) ** 1.3 + 120 * np.maximum(fbm(P, 1 / 300, 5, 14, True).reshape(x.shape), 0) ** 2.2 + 18)      # 遠景の海山
    for c, top in ((CITY_R, 120), (CITY_L, 100)):                                                                                                       # 都市のすり鉢：底は平ら、手前は低い縁、奥は客席のような段々の斜面で立ち上がる
        dx, dz = x - c['o'][0], z - c['o'][2]; q = np.hypot(dx, dz) / c['r']; aw = norm(np.array([c['o'][0] - HERO[0], c['o'][2] - HERO[2]])); fw = ss(-.35, .75, (dx * aw[0] + dz * aw[1]) / np.maximum(np.hypot(dx, dz), 1)); st = np.clip((q - .42) / 1.25, 0, 1) * 9; ter = (np.floor(st) + ss(.60, 1.0, st % 1)) / 9
        b = c['o'][1] + fw * top * ter + (1 - fw) * 22 * ss(.55, 1.7, q); w = 1 - ss(1.5, 2.3, q); h = h * (1 - w) + b * w
    q = np.hypot(x - PALACE['o'][0], z - PALACE['o'][2]); m = 1 - ss(PALACE['r'], PALACE['r'] * 1.75, q); h = h * (1 - m) + PALACE['o'][1] * m                    # 宮殿の丘
    gx = np.clip((x - pxz - 3.6) / (GARDEN['x'][1] - 3.6), 0, 1.6); st = gx * GARDEN['steps']; tr = (np.floor(st) + ss(.72, 1.0, st % 1)) / GARDEN['steps']; g = -.25 - GARDEN['fall'] * tr; w = (1 - ss(22, 34, z)) * ss(-92, -62, z) * (1 - ss(1.15, 1.6, gx)) * (x > pxz); h = h * (1 - w) + g * w     # 段々の庭
    gorge = np.exp(-((z + 84 + .10 * x) / 17.0) ** 2) * ss(260, 60, np.abs(x)); h = h - gorge * (16 + 2 * n(1 / 30, 3, 15))                                       # 参道の橋がまたぐ谷
    ed = PATH_W / 2 + 1.2; w = 1 - ss(ed, ed + 7.0, d); w = w * (1 - .97 * gorge * ss(1.5, 3.0, d + 3)); h = h * (1 - w) + (py - .35) * w                                 # 参道の土台（橋の部分を除く）
    cd = np.abs(x - pxz + 10.5 + 3.5 * ss(-20, -110, z)); w = (1 - ss(4.2, 9.5, cd)) * ss(18, 12, z) * ss(-141, -134, z) * (1 - .97 * gorge); h = h * (1 - w) + (py - .30) * w         # 回廊の地盤
    hard = np.maximum.reduce([1 - ss(8, 26, d), 1 - ss(PALACE['r'], PALACE['r'] * 1.4, q), (1 - ss(12, 22, cd)) * (z > -141) * (z < 18), 1 - ss(50, 80, np.hypot(x, z)), .55 * (1 - ss(1.2, 1.6, np.hypot(x - 165, z + 330) / 190)), .55 * (1 - ss(1.2, 1.6, np.hypot(x + 170, z + 400) / 165))]); return h, hard
_G = None
def _grid():
    global _G
    if _G is None:
        f = os.path.join(CACHE, 'terrain.npz')
        if not os.path.exists(f): build()
        _G = np.load(f)['H']
    return _G
def build():
    """骨格の起伏 → 雨粒の浸食 → 崩落 → 堆積。結果の格子が ground() の正本"""
    x = np.arange(LO[0], HI[0] + 1, CELL); z = np.arange(LO[1], HI[1] + 1, CELL); X, Z = np.meshgrid(x, z, indexing='ij'); h, hard = macro(X, Z); H, S, F = erode(h, CELL, 900000, 5, hard=hard, life=80); H = slump(H, CELL, 40, 12, hard); np.savez(os.path.join(CACHE, 'terrain.npz'), H=H.astype(np.float32), S=S.astype(np.float32), F=F.astype(np.float32), hard=hard.astype(np.float32)); print('terrain', H.shape, H.min(), H.max(), '浸食の平均', np.abs(H - h).mean())
def ground(x, z):
    """地面の高さ（物を置くときは必ずこれを使う）"""
    x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); q = [((x - LO[0]) / CELL).ravel(), ((z - LO[1]) / CELL).ravel()]; return map_coordinates(_grid(), q, order=1, mode='nearest').reshape(x.shape).astype(float)
def gnormal(x, z, e=1.5): return norm(np.stack([ground(x - e, z) - ground(x + e, z), 0 * np.asarray(x, float) + 2 * e, ground(x, z - e) - ground(x, z + e)], -1))
def field(k, x, z):
    """浸食の副産物：k='S'(堆積) 'F'(流量)"""
    g = np.load(os.path.join(CACHE, 'terrain.npz'))[k]; x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); return map_coordinates(g, [((x - LO[0]) / CELL).ravel(), ((z - LO[1]) / CELL).ravel()], order=1, mode='nearest').reshape(x.shape).astype(float)
def base_mesh():
    """下見用の軽い地面（区画の担当者の足場。本番の海底は S6 が彫る）"""
    s = np.concatenate([[0], np.cumsum(np.geomspace(.5, 26, 190))]); s = s[s < 1400]; u = np.concatenate([-s[::-1][:-1], s]); X, Z = np.meshgrid(u, u - 30, indexing='ij'); k = (X > -1000) & (X < 1000) & (Z > -1400) & (Z < 500); X, Z = np.clip(X, -999, 999), np.clip(Z, -1399, 499); P = np.stack([X, ground(X, Z), Z], -1).reshape(-1, 3); n = len(u); mesh('ground_base', P, tri_grid(n, n), C=tone(P, (.84, .036, 48), .02, .006, 5, 1 / 9.))
CAMS = dict(
 wide=dict(pos=[-2.6, 2.0, 9.2], look=[-1.22, 2.75, .0], ev=-.20, contrast=1.54, fov=38),                 # (1)(2) 全景。横 2560×1600
 hero=dict(pos=[-1.60, 1.42, 4.95], look=[-.02, .90, .0], ev=-0.30, contrast=1.50, fov=25, ap=.003, focus=4.95),                   # (3) 主人公寄り（顔カメラと同じ向き＝瞳の明かりが両方で入る）
 face=dict(pos=[-.606, 1.545, 1.784], look=[-.02, 1.462, .10], ev=-0.16, contrast=1.45, fov=11.5, ap=.0025, focus=1.80),             # (4) 顔寄り
 mid=dict(pos=[2.2, 3.2, 6.0], look=[-8.0, 3.2, -34.0], ev=-0.18, contrast=1.52, fov=20),                 # (5) 中景の寄り
 far=dict(pos=[-2.6, 2.0, 9.2], look=[250.0, 42.0, -470.0], ev=-0.2, contrast=1.5, fov=9),                 # (6) 遠景の寄り（望遠）：大聖堂と大真珠の塔
 aerial=dict(pos=[95, 210, 95], look=[10, -10, -190], fov=48, ev=-.45, contrast=1.62),             # (7) 上空俯瞰
 pearl=dict(pos=[1.2, 1.1, 5.0], look=[4.2, .4, 1.5], ev=-0.8, contrast=1.55, fov=20),                    # (8) 素材の見せ場（泡と真珠の泉）
)
if __name__ == '__main__': build(); base_mesh()

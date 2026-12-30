"""村の地図。地形の高さ・道・小川・建物の置き場所。造形・焼き込み・歩ける場所・ゲームが、全部ここを読む。

広場の真ん中が (0, 0)。X=東, Z=南。
"""
import numpy as np
from kit import *

HALF = 72.0            # 歩ける村の地面は ±72 m の四角
MILL = A(-25., -31.); MILL_Y = 7.4
FACE = np.arctan2(25., 31.)   # 風車は広場のほうを向く（+z から +x へ測る角）
PLAZA_R = 13.5
WELL = A(7.6, -3.4); TABLE = A(1.2, 6.6); TABLE_ROT = 0.06
OVEN = A(15.5, -9.0); OVEN_ROT = -1.05       # 窯の口は広場（西）を向く
BRIDGE = A(25.1, 3.5); BRIDGE_ROT = .10
FOLD = A(47., -9.); FOLD_ROT = -1.2
BELL = A(35.5, -.6)    # 羊を呼ぶ鈴の柱
BELFRY = A(-9.6, 8.2)  # 村の鐘
FEED = [A(-3.6, -4.2), A(-7.6, .8), A(2.8, -7.2), A(-1.6, .4)]     # 古い石臼の餌台
STALL = A(11.3, 6.0); STALL_ROT = -1.95     # りんごの木かげの、果物の台
FIELD = dict(c=A(-31., 20.), w=25., d=18., rot=.16)               # 麦畑
HOUSES = [  # x, z, 向き(扉の向く方向), 間口, 奥行, 壁高, 型
    dict(p=A(-16.6, -3.6), r=np.pi / 2 - .12, w=6.6, d=5.2, h=3.0, kind=0, shut=0),
    dict(p=A(-3.0, -18.2), r=.10, w=7.4, d=5.4, h=3.1, kind=1, shut=1),
    dict(p=A(-13.6, 16.8), r=2.55, w=6.2, d=5.0, h=2.9, kind=1, shut=2),
    dict(p=A(3.6, 19.0), r=np.pi + .04, w=7.8, d=5.4, h=3.0, kind=0, shut=1),
    dict(p=A(17.0, 14.6), r=np.pi + .62, w=6.4, d=5.0, h=2.8, kind=0, shut=2),
    dict(p=A(9.8, -19.6), r=-.22, w=5.8, d=4.8, h=2.7, kind=0, shut=0),
]
STREAM = spline([(46, -110), (39, -74), (34, -46), (28.5, -24), (25.6, -4), (24.6, 10), (21.0, 26), (13.0, 44), (8.0, 74), (4, 112)], 120)
LANES = [
    dict(l=spline([(-8, -8), (-11.0, -14.5), (-20.5, -17.5), (-28.5, -18.8), (-29.6, -23.2), (-23.6, -25.4), (-21.0, -26.2)], 60), w=1.55),   # 風車へ。丘をひと曲がり
    dict(l=spline([(9, -5), (12.0, -7.0), (13.2, -8.6)], 14), w=1.6),
    dict(l=spline([(11, 2.4), (17, 3.0), (21, 3.6), (29.4, 3.3), (34, 1.8), (39, -2.2), (42.6, -5.6)], 50), w=1.5),   # 橋を渡って羊小屋へ
    dict(l=spline([(34, 1.8), (41, 6), (50, 9)], 24), w=.9),
    dict(l=spline([(-11, 4), (-16.2, 7.4), (-19.2, 12.4)], 24), w=1.5),   # 麦畑へ
    dict(l=spline([(-19.2, 12.4), (-18.0, 22), (-17.0, 34), (-20, 52), (-26, 74)], 50), w=1.2),
    dict(l=spline([(-5, 10), (-9.6, 13.4)], 8), w=1.0), dict(l=spline([(2.2, 11), (3.3, 15.8)], 8), w=1.1), dict(l=spline([(9, 8), (14.6, 11.6)], 10), w=1.0),
    dict(l=spline([(-1.6, -12), (-2.6, -15.0)], 6), w=1.1), dict(l=spline([(4.5, -11), (8.6, -16.6)], 10), w=1.0), dict(l=spline([(-11.5, -2.5), (-13.6, -3.2)], 5), w=1.1),
]
TREES = [  # x, z, 種類(0 大きな菩提樹 1 りんご 2 ポプラ 3 オリーブ風の丸木), 大きさ
    (-8.4, 12.2, 0, 1.0), (13.6, 5.9, 1, .95), (-21.6, 4.6, 1, 1.0), (-22.2, -9.2, 0, .92), (6.4, -25.6, 0, .95), (20.8, -17.0, 1, 1.0), (18.6, -23.8, 3, 1.0), (22.6, 9.6, 3, .9), (11.0, 24.6, 1, 1.05), (-5.0, 25.0, 0, .9),
    (31.8, -13.0, 3, 1.0), (30.2, 13.6, 3, 1.1), (55.0, 3.0, 0, 1.12), (38.0, 16.4, 1, .9), (51.0, -21.0, 3, 1.05), (-36.6, -20.6, 1, .9), (-14.6, -35.0, 1, .95), (-39.6, -37.0, 0, .9), (-47.0, 6.0, 2, 1.0), (-49.6, 11.0, 2, 1.1), (-50.4, 17.0, 2, .95), (-51.6, 23.0, 2, 1.05), (-52.0, 29.4, 2, 1.0), (-22.0, 40.0, 0, 1.0), (4.0, 38.0, 3, 1.1), (-34.0, 41.0, 1, 1.0), (24.0, 36.0, 0, .95), (33.0, 30.0, 3, 1.1), (-34.6, -4.0, 3, 1.0), (-42.0, -14.0, 3, .95), (2.0, -36.0, 3, 1.1), (16.0, -38.0, 0, 1.0), (43.0, 22.0, 1, .9), (57.0, 16.0, 3, 1.0), (41.0, -28.0, 0, .95),
]


def water_y(t): return lerp(1.15, -2.25, ss(0, 1, t) * .5 + t * .5)
def _bump(x, z, c, r, flat=0.): d = np.hypot(x - c[0], z - c[1]); return 1 - ss(flat, r, d)
def outer(x, z):
    """村の外の丘と山。遠景の地形もこれ"""
    r = np.hypot(x, z); q = np.stack([x / 85, z / 85, 0 * x], -1); a = np.arctan2(x, z)
    h = ss(60, 210, r) * (7 + 13 * (fbm(q, 4, 21) + .25)) + ss(180, 620, r) * (20 + 34 * fbm(q * .42, 4, 33)); h += ss(560, 1500, r) * (90 + 150 * np.abs(fbm(q * .16, 5, 57)))
    v = np.exp(-((np.abs(a) - .10) / .42) ** 2) + np.exp(-((a - 2.72) / .30) ** 2)       # 小川の谷は開けておく
    return h * (1 - .82 * np.clip(v, 0, 1) * ss(900, 160, r))
def height(x, z, detail=True):
    x, z = np.asarray(x, float), np.asarray(z, float); q = np.stack([x / 19, z / 19, 0 * x], -1); h = .55 * fbm(q, 3, 3) + outer(x, z)
    h = h + 2.7 * _bump(x, z, (55, 16), 24) + 1.7 * _bump(x, z, (48, -26), 20) + 1.2 * _bump(x, z, (-44, 2), 20)
    def flat(h, c, r0, r1, y): k = 1 - ss(r0, r1, np.hypot(x - c[0], z - c[1])); return lerp(h, y, k)
    hill = 1 - ss(0, 1, (np.hypot(x - MILL[0], z - MILL[1]) - 7.2) / 21.); h = lerp(h, h * .3 + MILL_Y, hill)
    f = FIELD; c, s = np.cos(f['rot']), np.sin(f['rot']); dx, dz = x - f['c'][0], z - f['c'][1]; u, v = dx * c - dz * s, dx * s + dz * c; k = (1 - ss(0, 7, np.abs(u) - f['w'] / 2)) * (1 - ss(0, 7, np.abs(v) - f['d'] / 2)); h = lerp(h, h * .35 + .35 + .022 * u * -1, k)
    h = flat(h, (0, 0), PLAZA_R, PLAZA_R + 10, 0.); h = flat(h, OVEN, 3.6, 8, .06); h = flat(h, FOLD, 7.0, 14, 1.15); h = flat(h, BELL, 2, 6, .55)
    for i, b in enumerate(HOUSES): h = flat(h, b['p'], 4.2, 7.4, house_y(i))
    d, t = poly_dist(np.stack([x, z], -1), STREAM); w = water_y(t); h = lerp(h, np.clip(h, w + .34 + .02 * d, w + .62 + .03 * d), 1 - ss(3.2, 9.5, d)); bed = w - .42 + .10 * fbm(q * 9, 2, 8); h = lerp(bed, h, ss(1.15, 2.9, d + .35 * fbm(q * 7, 2, 9)))
    if detail:
        l = lane_w(x, z); h = h - .045 * l * (np.hypot(x, z) > PLAZA_R - 1) * ss(2.6, 4.2, d) + .035 * fbm(q * 22, 2, 12) * (1 - ss(PLAZA_R + 1, PLAZA_R - 1, np.hypot(x, z))) * (1 - .7 * l)
    return h
def house_y(i): return [.10, .22, .18, .05, .0, .25][i]
def lane_w(x, z):
    """道らしさ 0..1"""
    p = np.stack([np.asarray(x, float), np.asarray(z, float)], -1); k = 0; n = fbm(np.stack([p[..., 0] / 1.7, p[..., 1] / 1.7, 0 * p[..., 0]], -1), 3, 41)
    for l in LANES: d, _ = poly_dist(p, l['l']); k = np.maximum(k, 1 - ss(l['w'] * .72, l['w'] * 1.28, d + .38 * n))
    return k
def field_uv(x, z): f = FIELD; c, s = np.cos(f['rot']), np.sin(f['rot']); dx, dz = np.asarray(x, float) - f['c'][0], np.asarray(z, float) - f['c'][1]; return dx * c - dz * s, dx * s + dz * c
def field_xz(u, v): f = FIELD; c, s = np.cos(f['rot']), np.sin(f['rot']); return f['c'][0] + u * c + v * s, f['c'][1] - u * s + v * c

# 通れない所。k: 'c' 丸(r) 'b' 箱(hw, hd, rot)。y1 は高さ（カメラの当たり用）
SOLIDS = []
def solid_c(x, z, r, y1, cam=True): SOLIDS.append(dict(k='c', x=float(x), z=float(z), r=float(r), y1=float(y1), cam=cam))
def solid_b(x, z, hw, hd, rot, y1, cam=True): SOLIDS.append(dict(k='b', x=float(x), z=float(z), hw=float(hw), hd=float(hd), rot=float(rot), y1=float(y1), cam=cam))
def local(o, r, x, z): c, s = np.cos(r), np.sin(r); return A(o[0] + x * c + z * s, o[1] - x * s + z * c)

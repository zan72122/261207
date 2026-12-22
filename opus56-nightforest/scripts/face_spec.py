# プリンセスの顔立ちの仕様（素の姿勢、左右対称）。DETAIL は MPFB ターゲット名: 重み（* は左右両方）
import numpy as np

MACRO = {'gender': 0.0, 'age': 0.46, 'muscle': 0.45, 'weight': 0.44, 'proportions': 0.95, 'height': 0.52,
         'cupsize': 0.42, 'firmness': 0.75, 'race': {'asian': 0.30, 'caucasian': 0.70, 'african': 0.0}}

DETAIL = {
    'eyes/*-eye-height2-incr': 0.6, 'eyes/*-eye-corner2-up': 0.35, 'eyes/*-eye-eyefold-up': 0.5, 'eyes/*-eye-bag-decr': 1.0, 'eyes/*-eye-bag-in': 0.4,
    'nose/nose-scale-horiz-decr': 0.45, 'nose/nose-scale-vert-decr': 0.35, 'nose/nose-point-width-decr': 0.3,
    'nose/nose-point-up': 0.15, 'nose/nose-width2-decr': 0.4, 'nose/nose-volume-decr': 0.5, 'nose/nose-curve-concave': 0.2,
    'nose/nose-nostrils-width-decr': 0.45, 'nose/nose-scale-depth-decr': 0.55,
    'mouth/mouth-scale-horiz-decr': 0.05, 'mouth/mouth-cupidsbow-incr': 0.4,
    'mouth/mouth-trans-up': 0.2, 'mouth/mouth-angles-up': 0.70, 'mouth/mouth-trans-backward': 0.35,
    'head/head-oval': 0.5, 'cheek/*-cheek-volume-incr': 0.3, 'chin/chin-width-decr': 0.4,
    'chin/chin-height-decr': 0.25, 'chin/chin-triangle': 0.35, 'chin/chin-prominent-incr': 0.25, 'head/head-fat-decr': 0.1,
    'neck/neck-scale-horiz-decr': 0.5, 'neck/neck-scale-depth-decr': 0.4, 'neck/neck-scale-vert-incr': 0.25,
    'breast/nipple-point-decr': 1.0, 'breast/nipple-size-decr': 1.0,
    'ears/*-ear-scale-decr': 0.5, 'ears/*-ear-wing-decr': 0.5,
    # ほほえみ：口角を上げ、下まぶたを少し押し上げる
    'expression/units/caucasian/mouth-corner-puller': 0.52, 'expression/units/caucasian/mouth-elevation': 0.0,
    'expression/units/caucasian/eye-left-slit': 0.10, 'expression/units/caucasian/eye-right-slit': 0.10,
}

EYE_SCALE = 1.27        # 目まわり全体の拡大率
IRIS_R = 0.515          # 虹彩半径 / 眼球半径
PUPIL_R = 0.42          # 瞳孔半径 / 虹彩半径
HEAD_SCALE = 1.10       # 頭部の拡大率
GAZE = (-9.0, 5.0)      # 視線（右, 上）度。カメラ側のホタルへ少し寄せる


def _w(V, c, rad, core=0.35):
    r = np.sqrt((((V - np.asarray(c)) / np.asarray(rad)) ** 2).sum(1))
    t = np.clip((1 - r) / (1 - core), 0, 1)
    return (t * t * t * (t * (6 * t - 15) + 10))[:, None]


def move(V, c, rad, d, core=0.2, mirror=True):
    """なめらかな引っぱりブラシ。mirror で左右対称に掛ける"""
    c, d = np.array(c, float), np.array(d, float)
    out = V + _w(V, c, rad, core) * d
    if mirror and abs(c[0]) > 1e-6:
        f = np.array([-1, 1, 1])
        out = out + _w(V, c * f, rad, core) * (d * f)
    return out


def scale(V, c, rad, s, core=0.5, mirror=True):
    c, s = np.array(c, float), np.array(s, float)
    out = V + _w(V, c, rad, core) * (V - c) * (s - 1)
    if mirror and abs(c[0]) > 1e-6:
        cm = c * np.array([-1, 1, 1])
        out = out + _w(V, cm, rad, core) * (V - cm) * (s - 1)
    return out


def eye(V, G, s='l'):
    e = V[G[f'helper-{s}-eye']]
    return (e.max(0) + e.min(0)) / 2, (e.max(0) - e.min(0)).max() / 2


def lid_stretch(V, G, side, kx, kz_up, kz_lo, droop=0.0):
    """まぶたの開きだけを、眼球の球面に沿って広げる（眼球からの距離は変えない）"""
    c, R = eye(V, G, side)
    sg = 1 if side == 'l' else -1
    idx = G['body']
    d = V[idx] - c
    r = np.linalg.norm(d, axis=1)
    az = np.arctan2(d[:, 0] * sg, -d[:, 1])
    el = np.arcsin(np.clip(d[:, 2] / (r + 1e-12), -1, 1))
    ang = np.arccos(np.clip(-d[:, 1] / (r + 1e-12), -1, 1))
    f = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    w = (1 - f(1.25 * R, 2.3 * R, r)) * (1 - f(.80, 1.75, ang))
    az2 = az + w * (kx - 1) * az
    el2 = el + w * (np.where(el > 0, kz_up, kz_lo) - 1) * el + w * droop * np.clip(az, 0, 1)
    ce = np.cos(el2)
    V = V.copy()
    V[idx] = c + np.stack([np.sin(az2) * ce * sg, -np.cos(az2) * ce, np.sin(el2)], 1) * r[:, None]
    # 目尻などでまぶたが眼球から浮かないよう、縁の近くを球面へ寄せる
    d = V[idx] - c
    r = np.linalg.norm(d, axis=1)
    ang = np.arccos(np.clip(-d[:, 1] / (r + 1e-12), -1, 1))
    k = (1 - f(1.04 * R, 1.22 * R, r)) * (1 - f(1.15, 1.6, ang)) * (r > R * .98)
    r2 = np.where(r > 1.012 * R, 1.012 * R + (r - 1.012 * R) * .30, r)
    V[idx] = c + d / (r[:, None] + 1e-12) * (r + (r2 - r) * k)[:, None]
    return V


def relax(V, E, w, it=6, lam=.5):
    """重み付きのラプラシアン平滑化。引っぱりの継ぎ目を消す"""
    n = np.zeros(len(V))
    np.add.at(n, E[:, 0], 1)
    np.add.at(n, E[:, 1], 1)
    for _ in range(it):
        a = np.zeros_like(V)
        np.add.at(a, E[:, 0], V[E[:, 1]])
        np.add.at(a, E[:, 1], V[E[:, 0]])
        V = V + (a / np.maximum(n, 1)[:, None] - V) * (w * lam)[:, None]
    return V


def sculpt(V, G, E):
    c0, R0 = eye(V, G)
    k = EYE_SCALE
    V = scale(V, c0, (.040, .046, .038), (k, k, k), core=.45)
    V = move(V, c0, (.045, .050, .040), (.0026, .0044, -.0015), core=.45)
    for s in 'lr':
        V = lid_stretch(V, G, s, 1.25, 1.40, 1.12, droop=.015)
    # 目のまわりの引っぱり跡をならす
    c, R = eye(V, G)
    r = np.minimum(np.linalg.norm(V - c, axis=1), np.linalg.norm(V - c * [-1, 1, 1], axis=1))
    ring = np.clip((r - 1.22 * R) / (.40 * R), 0, 1) * np.clip((3.6 * R - r) / (1.4 * R), 0, 1)
    isb = np.zeros(len(V), bool)
    isb[G['body']] = True
    V = relax(V, E, ring * isb, it=26, lam=.5)
    # 下まぶたの下の溝：平滑化してから頬側を浅く持ち上げる
    for sg in (1, -1):
        q = (V - c * [sg, 1, 1] - np.array([sg * .006, -.7 * R, -1.15 * R])) / np.array([.027, .030, .0125])
        w = np.clip(1.25 * (1 - np.sqrt((q ** 2).sum(1))), 0, 1)
        dd = V - c * [sg, 1, 1]
        el = np.degrees(np.arcsin(np.clip(dd[:, 2] / np.linalg.norm(dd, axis=1), -1, 1)))
        w = w * np.clip((-34 - el) / 12, 0, 1)          # まぶたの縁には触れない
        V = relax(V, E, w * isb, it=60, lam=.5)
    V = move(V, c + np.array([.008, -.6 * R, -1.30 * R]), (.028, .032, .015), (0, -.0024, .0), core=.1)
    # 胸元は衣装の下地としてなだらかにする
    w = isb * (V[:, 1] < -.03) * (np.abs(V[:, 0]) < .16) * (V[:, 2] > c[2] - .47) * (V[:, 2] < c[2] - .27)
    V = relax(V, E, w.astype(float), it=40, lam=.5)
    # 口：小さく、薄く
    L = V[G['lips']]
    mc = (L.max(0) + L.min(0)) / 2
    mc[0] = 0
    V = scale(V, mc, (.045, .040, .026), (.97, .92, .80), core=.45, mirror=False)
    # 頭を体に対してひとまわり大きく（首のつけ根へなめらかにつなぐ）
    z0, z1 = c[2] - .135, c[2] - .045
    t = np.clip((V[:, 2] - z0) / (z1 - z0), 0, 1)
    t = (t * t * (3 - 2 * t))[:, None]
    near = (np.abs(V[:, 0]) < .13)[:, None]
    piv = np.array([0, c[1] + .085, c[2] - .085])
    V = V + (V - piv) * (HEAD_SCALE - 1) * t * near
    V = refine(V, G, E, isb)
    return warp(V, G, E, isb) if WARP else V


def _s(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def refine(V, G, E, isb):
    """仕上げの造形（頭の拡大後の実寸で行う）。輪郭を細くし、鼻筋と鼻先を整える"""
    c, R = eye(V, G)
    ze = c[2]
    ax = np.abs(V[:, 0])
    z = V[:, 2] - ze
    head = isb * _s(-.128, -.108, z)
    # 顔の下半分を短く（若く、やわらかい印象へ）。首でなだらかに吸収する
    V = V.copy()
    dz = .0062 * _s(-.040, -.098, z) * (1 - _s(-.115, -.185, z)) * isb * (np.abs(V[:, 0]) < .1)
    V[:, 2] += dz
    z = V[:, 2] - ze
    # 頬から顎へ細く。目より内側と額は動かさない
    k = .085 * _s(.036, .078, ax) * (1 - .70 * _s(-.015, .045, z)) * head
    k = k + .060 * _s(.012, .050, ax) * np.exp(-((z + .080) / .022) ** 2) * head * (V[:, 1] < -.03)
    de = np.minimum(np.linalg.norm(V - c, axis=1), np.linalg.norm(V - c * [-1, 1, 1], axis=1))
    k = k * _s(1.22 * R, 2.1 * R, de)            # まぶたには触れない
    V = V.copy()
    V[:, 0] *= 1 - k
    b = isb & (np.abs(V[:, 0]) < .006) & (z < -.004) & (z > -.050)
    ix = np.nonzero(b)[0]
    tip = V[ix[V[ix, 1].argmin()]].copy()
    tip[0] = 0
    V = move(V, tip, (.0145, .022, .0150), (0, -.0010, -.0024), core=.15, mirror=False)       # 鼻先をわずかに下げる
    V = move(V, (0, tip[1] + .010, (tip[2] + ze) / 2 + .004), (.0085, .026, .024), (0, -.0024, 0), core=.05, mirror=False)   # 鼻筋
    return V


# ───────── 目印による造形：正面から見た位置（目の線を原点、mm）ごとに動かす量を決め、なめらかに補間する ─────────
# (x, z): (dx, dy, dz)。dy は手前が負。x>0 だけ書けば左右対称に掛かる
WARP = {
    # 固定点：額・頭頂・こめかみ
    (0, 62): (0, 0, 0), (38, 55): (0, 0, 0), (0, 28): (0, 0, 0), (62, 25): (0, 0, 0),
    # 眼のまわり：眼を少し奥へ、目尻の外のくぼみと頬の上を埋めてなだらかに
    (34, 0): (0, 1.8, 0), (34, 22): (0, .3, .6), (56, 4): (.6, -2.2, 0), (50, -16): (.4, -2.4, 1.0), (34, -20): (0, -.8, 1.0), (14, -6): (0, 0, 0),
    # 鼻：短く、少し上向き
    (0, -14): (0, 0, 1.0), (0, -30): (0, -.6, 4.4), (0, -41): (0, 0, 6.4), (13, -36): (-1.6, 0, 5.8),
    # 頬：高い位置でふっくら
    (40, -30): (0, -1.6, 2.4), (60, -26): (-.5, 0, 1.5), (30, -42): (0, -1.0, 5.0),
    # 口・顎：上へ詰め、顎先へ向かって細く
    (0, -49): (0, 0, 7.8), (0, -58): (0, 0, 8.4), (25, -56): (-3.2, 0, 8.4), (0, -68): (0, 0, 9.4),
    (0, -80): (0, 0, 10.5), (0, -92): (0, -1.0, 11.5), (14, -90): (-3.0, 0, 12.0), (26, -84): (-5.0, 0, 12.5), (42, -68): (-5.0, 0, 9.5), (56, -48): (-3.5, 0, 4.5),
}


def surf_y(V, G, x, z, bvh):
    from mathutils import Vector
    h = bvh.ray_cast(Vector((x, -.4, z)), Vector((0, 1, 0)))
    return h[0].y if h[0] else None


def warp(V, G, E, isb):
    from mathutils.bvhtree import BVHTree
    c, R = eye(V, G)
    F = G.get('_faces')
    if F is None:
        raise RuntimeError('G["_faces"] に体の面が要る')
    bvh = BVHTree.FromPolygons([tuple(v) for v in V], F)
    A, D = [], []
    for (x, z), d in WARP.items():
        for sg in ((1, -1) if x else (1,)):
            X, Z = sg * x * .001, c[2] + z * .001
            y = surf_y(V, G, X, Z, bvh)
            if y is None:
                print('anchor miss', x, z); continue
            A.append((X, y, Z)); D.append((sg * d[0] * .001, d[1] * .001, d[2] * .001))
    # 後頭部・耳・首の下は動かさない
    for q in ((0, .10, .02), (.075, .06, 0), (-.075, .06, 0), (0, .11, -.06), (0, .02, .12), (.05, .03, -.12), (-.05, .03, -.12), (0, -.0, -.17), (.06, .02, -.17), (-.06, .02, -.17), (0, .07, -.17)):
        A.append((q[0], c[1] + q[1], c[2] + q[2])); D.append((0, 0, 0))
    A, D = np.array(A), np.array(D)
    n = len(A)
    S = .05
    K = (np.linalg.norm(A[:, None] - A[None], axis=2) / S) ** 3
    P = np.concatenate([np.ones((n, 1)), (A - c) / S], 1)
    M = np.block([[K + np.eye(n) * 1e-3, P], [P.T, np.zeros((4, 4))]])
    W = np.linalg.solve(M, np.concatenate([D, np.zeros((4, 3))]))
    m = (V[:, 2] > c[2] - .20) & (V[:, 2] < c[2] + .16)
    Q = V[m]
    B = np.concatenate([(np.linalg.norm(Q[:, None] - A[None], axis=2) / S) ** 3, np.ones((len(Q), 1)), (Q - c) / S], 1) @ W
    k = _s(-.165, -.125, Q[:, 2] - c[2]) * (1 - _s(.03, .085, Q[:, 1] - c[1])) * (1 - _s(.085, .125, Q[:, 2] - c[2]))
    V = V.copy()
    # 眼球の部品は、中心の動きだけを平行移動で受ける
    Vn = Q + B * k[:, None]
    ix = np.nonzero(m)[0]
    V[ix] = Vn
    for s_ in 'lr':
        g = G[f'helper-{s_}-eye']
        pos = np.searchsorted(ix, g)
        V[g] = Q[pos] + (B * k[:, None])[pos].mean(0)
    return V


def hairline(f):
    """生え際の仰角[度]。f は頭の中心から見た方位[度]（正面0）。素の頭部空間"""
    f = np.abs(np.asarray(f, float))
    return np.interp(f, [0, 12, 25, 38, 48, 58, 66, 74, 84, 95], [29.5, 29.0, 26.5, 20.0, 11.0, -1.0, -13., -18., -11., -5.])


def polar(q):
    """頭の中心からの相対位置 → 方位[度], 仰角[度]"""
    return np.degrees(np.arctan2(q[..., 0], -q[..., 1])), np.degrees(np.arctan2(q[..., 2], np.hypot(q[..., 0], q[..., 1])))


def head_center(V, G):
    SC = V[G['scalp']]
    return np.array([0, (SC[:, 1].max() + SC[:, 1].min()) / 2 + .004, SC[:, 2].max() - .098 * HEAD_SCALE])

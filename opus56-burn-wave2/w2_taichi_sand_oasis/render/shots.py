"""納品画角8点の正本。同じシーンを撮る（寄り専用の造形は足さない）。pos/at は m（x東 y北 z上）、z は 'g+1.5' で地面からの高さ"""
_C = (3.0, -61.0, 9.6)  # 全景の立ち位置: 南の砂丘の肩、水面から 9.6m
SHOTS = {
    # name: pos, at, 水平画角, 解像度, 主人公を出すか
    'full':     dict(pos=_C, at=(1.12, -7.0, 2.35), fov=62, res=(2560, 1440), hero=True),
    'nohero':   dict(pos=_C, at=(1.12, -7.0, 2.35), fov=62, res=(2560, 1440), hero=False),
    'princess': dict(pos=(6.2, -45.4, 'g+1.2'), at=(-1.3, -38.4, 1.15), fov=20, res=(1600, 2000), hero=True),
    'face':     dict(pos=(2.6, -41.0, 1.95), at=(-1.12, -38.29, 1.53), fov=5.9, res=(1600, 2000), hero=True),
    'mid':      dict(pos=_C, at=(-10.5, 18, 6.2), fov=24, res=(2400, 1350), hero=False),
    'far':      dict(pos=_C, at=(163, 1245, 88), fov=23, res=(2400, 1350), hero=False),
    'aerial':   dict(pos=(-112, -290, 228), at=(58, 260, 0), fov=56, res=(2400, 1600), hero=True),
    'material': dict(pos=(17.0, -44.5, 'g+1.0'), at=(9.0, -33.5, .05), fov=38, res=(2400, 1500), hero=False),
}
PRINCESS = dict(xy=(-1.3, -38.2), yaw=92.0)  # 立ち位置と進む向き（方位、北から東回り）
CITY_AZ = 7.6
def sight(x, y):
    """全景から都を隠さないための高さの上限 z（m）。都の見える方位では目線より少し上まで、左の楼閣の側と外側は自由"""
    import numpy as np
    dx, dy = np.asarray(x) - _C[0], np.asarray(y) - _C[1]; a = np.degrees(np.arctan2(dx, dy)); d = np.hypot(dx, dy); m = (a > -5) & (a < 19) & (dy > 0); return np.where(m, _C[2] + d * .026, 1e3)

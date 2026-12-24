"""納品画角8点の正本。同じシーンを撮る（寄り専用の造形は足さない）。pos/at は m（x東 y北 z上）、z は 'g+1.5' で地面からの高さ"""
SHOTS = {
    # name: pos, at, 水平画角, 解像度, 主人公を出すか, 焦点(m)
    'full':     dict(pos=(-15.5, -70.0, 'g+3.1'), at=(9, 20, 9.0), fov=58, res=(2560, 1440), hero=True),
    'nohero':   dict(pos=(-15.5, -70.0, 'g+3.1'), at=(9, 20, 9.0), fov=58, res=(2560, 1440), hero=False),
    'princess': dict(pos=(1.6, -58.6, 'g+1.25'), at=(-6.2, -51.2, 1.85), fov=24, res=(1600, 2000), hero=True),
    'face':     dict(pos=(-2.4, -53.2, 2.4), at=(-6.2, -51.2, 2.2), fov=11, res=(1600, 2000), hero=True),
    'mid':      dict(pos=(-15.5, -70.0, 'g+3.1'), at=(4, 30, 4.6), fov=19, res=(2400, 1350), hero=False),
    'far':      dict(pos=(-15.5, -70.0, 'g+3.1'), at=(330, 1420, 95), fov=15.5, res=(2400, 1350), hero=False),
    'aerial':   dict(pos=(-120, -330, 330), at=(40, 130, 0), fov=52, res=(2400, 1600), hero=True),
    'material': dict(pos=(21.0, -58.0, 'g+1.1'), at=(11.0, -47.0, .1), fov=36, res=(2400, 1500), hero=False),
}
PRINCESS = dict(xy=(-6.2, -51.2), yaw=96.0)  # 立ち位置と進む向き（方位、北から東回り）

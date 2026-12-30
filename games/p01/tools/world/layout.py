"""配置の正本。造形・歩行・水・仕掛けはすべてこの数値を見る（layout.json として書き出す）。"""
import json, math
L = dict(
  sun=[0.46, 0.80, -0.39],                       # 光の来る向き（水面の上から）
  dome=dict(c=[0, -6, -42], r=78),
  start=[0, 0, 10.5],
  # ---- 池：面積は水量の計算に使う
  pools=dict(
    moat=dict(id=0, shape='rect', x0=-9, x1=9, z0=-13, z1=-8, bottom=-2.2, start=-1.85, full=-.22, area=90),
    spring=dict(id=1, shape='circle', c=[0, -28.5], r=5.0, bottom=.6, start=.78, full=2.05, area=round(math.pi*25, 1)),
    deep=dict(id=2, shape='rect', x0=-8, x1=8, z0=-64, z1=-51, bottom=-1.6, start=-1.2, full=3.24, mid=.70, area=208-20),
    altar=dict(id=3, shape='ring', c=[0, -87], r0=3.0, r=4.6, bottom=5.7, start=5.85, full=6.67, area=round(math.pi*(4.6**2-9), 1))),
  # ---- 空中の水（粒子）。p=出口の中心, w=口の幅の向きと半分, v=初速
  falls=dict(
    gate=dict(p=[-8, 2.55, -4.42], w=[.50, 0, 0], v=[0, .1, -1.5], land='trough', y=1.12),
    lip=dict(p=[-8, 1.18, -8.45], w=[.48, 0, 0], v=[0, 0, -1.5], land='moat'),
    s1=dict(p=[-5.75, 3.55, -24.95], w=[.10, 0, .10], v=[3.35, 4.3, -2.2], land='spring'),
    s2=dict(p=[5.75, 3.55, -24.95], w=[.10, 0, -.10], v=[-3.35, 4.3, -2.2], land='spring'),
    s3=dict(p=[-5.75, 3.55, -32.05], w=[.10, 0, -.10], v=[3.35, 4.3, 2.2], land='spring'),
    fount=dict(p=[0, 4.75, -28.5], w=[.05, 0, 0], v=[0, 3.6, 0], land='spring', radial=.75),
    tier=dict(p=[0, 3.28, -28.5], ring=1.28, v=[0, .1, 0], land='spring', radial=.55),
    bucketL=dict(p=[-3.95, 1.70, -39.2], w=[.24, 0, 0], v=[0, 0, -.9], land='y', y=.7),
    bucketR=dict(p=[3.95, 1.70, -39.2], w=[.24, 0, 0], v=[0, 0, -.9], land='y', y=.7),
    great_a=dict(p=[-6.88, 8.98, -61.2], w=[0, 0, 1.30], v=[2.1, 0, 0], land='deep'),
    great_b=dict(p=[6.88, 8.98, -61.2], w=[0, 0, 1.30], v=[-2.1, 0, 0], land='deep'),
    chute=dict(p=[0, 3.36, -63.98], w=[1.36, 0, 0], v=[0, 0, 1.4], land='deep'),
    pearl=dict(p=[0, 8.9, -87], w=[.08, 0, 0], v=[0, 5.2, 0], land='altar', radial=1.75),
    s1b=None),
  valves=dict(
    a=dict(p=[-5.6, 0, -4.0], yaw=math.pi/2, stand=[-4.5, 0, -4.0]),
    c=dict(p=[-4.2, 3.4, -50.2], yaw=0, stand=[-4.2, 3.4, -49.0]),
    d=dict(p=[7.72, 1.75, -57.6], yaw=-math.pi/2, wall=True, stand=[6.0, .8, -57.6])),
  springs=[dict(p=[-6.15, 1.8, -24.55], look=[0, -28.5], stand=[-7.1, 1.8, -23.75]), dict(p=[6.15, 1.8, -24.55], look=[0, -28.5], stand=[7.1, 1.8, -23.75]), dict(p=[-6.15, 1.8, -32.45], look=[0, -28.5], stand=[-7.1, 1.8, -33.25])],
  wheel=dict(p=[-8, -.02, -9.75], r=1.25, w=1.05),
  shells=[dict(p=[-.22, -8.98], r=.76), dict(p=[.26, -10.5], r=.80), dict(p=[-.14, -12.04], r=.76)],
  raft=dict(r=1.5, sleep=[-3.3, -57.6], dock=[[-3.3, -57.6], [5.6, -57.6], [0, -62.3]], south=[3.2, -52.7]),
  door=dict(p=[0, 1.8, -41], w=4.4, spring=2.5, hinge=-.45, r=5.35, blades=13),
  buckets=[[-3.95, -40.0], [3.95, -40.0]],
  altar=dict(p=[0, 6.6, -80.9], stand=[0, 6.6, -79.7]), oyster=dict(p=[0, 6.6, -87], r=1.9),
  medallion=dict(c=[0, 3.0], r=3.0),
  lamps=[],   # build で追加: p, g(0/1), area
  pearls=[
    # 1 前庭（最初から歩ける4つ、水が来てから2つ）
    [4.2, 0, 6.2, 0], [-4.6, 0, 8.6, 0], [8.6, 0, -1.6, 0], [2.6, 0, -5.8, 0], [-3.7, 0, -13.55, 1], [3.7, 0, -13.55, 1],
    # 2 泉の間（最初から4つ、池から浮いてくる3つ）
    [10.2, 1.8, -20.4, 1], [-10.2, 1.8, -29.0, 1], [10.2, 1.8, -31.2, 1], [-3.2, 1.8, -36.4, 1],
    # 3 大滝の間
    [-9.5, 3.4, -48.3, 3], [9.5, 3.4, -48.3, 3], [-6.4, .8, -58.2, 3], [9.8, 3.4, -66.6, 5], [-9.8, 3.4, -66.6, 5],
    # 4 祭壇
    [-6.9, 6.6, -84.4, 5], [6.9, 6.6, -84.4, 5], [0, 6.6, -94.3, 5]],
  floatpearls=[dict(pool='spring', a=-2.30, r=4.15), dict(pool='spring', a=.45, r=4.15), dict(pool='spring', a=2.62, r=4.15), dict(pool='deep', p=[2.0, -58.6]), dict(pool='deep', p=[-1.6, -60.6]), dict(pool='deep', p=[3.4, -60.8])],
  treasures=[dict(id='conch', p=[0, 1.8, -19.6]), dict(id='coral', p=[0, 3.4, -47.4]), dict(id='star', p=[0, 3.4, -67.2])],
  views=dict())
L['falls'].pop('s1b')
if __name__ == '__main__': print(json.dumps(L))

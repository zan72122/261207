"""手本：貝殻屋根の小さな東屋を、部品（一度だけ彫る）＋文法（配置）で六つ建てる。python3 world/example.py → cache/ex.json → python3 tools/view.py 6,4,14,0,2,0,40 --s ex"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from world.layout import *
from world.palette import *
rg = np.random.default_rng(7); b = Bag('ex', '手本')
# --- 部品：柱（溝16本）、屋根（葱花の丸屋根）、真珠
def column(H=2.6, r=.13, n=96, name='ex_col'):
    y = np.array([0, .10, .11, .16, .20, .24, 1.2, H - .32, H - .28, H - .22, H - .06, H]); R = np.array([1.55, 1.55, 1.30, 1.42, 1.18, 1.0, 1.02, .86, 1.0, 1.05, 1.62, 1.66]) * r
    P, I = lathe(np.stack([R, y], 1), n, sub=90, mod=lambda th, yy: 1 - .055 * np.abs(np.cos(8 * th)) ** .6 * ss(.24, .32, yy) * ss(H - .32, H - .42, yy))
    g = Geo().add((P, I), 'pearl', tone(P, IVORY, .02, .006, 5, 1.5, 3), aux=(0, 0, 0, 0)); g.add(box(r * 3.4, .06, r * 3.4, .012), 'gold', None, M=TRS([0, H, 0])); return g.save(name)
b.part('柱', column())
P, I, vv, ridge = onion(1.45, 1.7, 16, .06, 128, 60); b.part('屋根', Geo().add((P, I), 'pearl', tone(P, ROSE, .025, .01, 8, 1.0, 5)).add(tube(np.array([[0, 1.6, 0], [0, 2.1, 0]]), np.array([.05, .012]), 12), 'gold').save('ex_roof'))
spheres('ex_ball', [[0, 0, 0]], [1.0]); b.part('玉', dict(file='ex_ball', mat='pearl_s'))
# --- 文法：東屋 → 台座の輪に柱を polar で → 梁に玉を並べる → 屋根
g = Grammar(b, seed=3)
@g.rule('東屋')
def _(g, s):
    for q in s.polar(6 if s.a.get('big') else 4, r=1.25, h=2.6): g('柱', q)
    for q in s.sub(y=2.70).polar(28, r=1.30): g.put('玉', q, k=.055)
    g.put('屋根', s.sub(y=2.72), tint=lch(1.0, .02, g.rg.uniform(0, 360)) / lch(1.0, .02, 0).mean())
@g.rule('柱')
def _(g, s): g.put('柱', s)
P2 = poisson([-14, -16], [14, 4], 5.5, 400, 2)
for x, z in P2[:6]: g('東屋', Scope((x, ground(x, z), z), yaw=rg.uniform(0, 60)), big=rg.random() < .5)
g.done(); b.write()

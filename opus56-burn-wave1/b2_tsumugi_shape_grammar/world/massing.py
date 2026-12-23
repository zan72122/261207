"""量塊：構図と敷地を確かめるための粗い置き物。まだ出来ていない区画の代わり（m1..m5）で、本番には一つも残さない。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from world.layout import *
rg = np.random.default_rng(1)
def go():
    b = Bag('m1'); g = Geo().add(sweep(PATH[::6] + [0, -.2, 0], np.array([[-2.3, -.2], [2.3, -.2], [2.3, .2], [-2.3, .2]])), 'tile', (.88, .03, 40)); b.obj(g.save('m1_path')); b.write()
    b = Bag('m2'); c = Geo().add(lathe([(.5, 0), (.36, .3), (.32, 5.2), (.5, 5.6)], 20), 'pearl', (.90, .03, 60)); c.add(sweep(arch(4.4, 2.6, .1, 'point', 20) + [2.2, 5.5, 0], np.array([[-.3, -.2], [.3, -.2], [.3, .2], [-.3, .2]]), up=(0, 0, 1)), 'pearl', (.90, .03, 60)); b.part('bay', c.save('m2_bay'))
    for s in along(CORR, 4.5, (5, 8, 4.5)):
        for x in (-2.4, 2.4): b.put('bay', np.c_[s.R @ rot([0, 1, 0], -90), s.at(x, 0, -s.s[2] / 2)])
    b.write()
    b = Bag('m4'); o = PALACE['o']; g = Geo()
    for x, z, r, h in ((0, 0, 15, 78), (-24, 12, 9, 50), (24, 12, 9, 50), (-46, 0, 8, 40), (46, 0, 8, 40), (-14, 24, 6, 34), (14, 24, 6, 34), (0, -26, 10, 62), (-62, 18, 6, 30), (62, 18, 6, 30)): g.add(lathe([(r, 0), (r * .8, h * .62), (r * 1.05, h * .66), (r * .6, h * .8), (.1, h)], 24), 'pearl', (.90, .03, 40), M=TRS(o + [x, 0, z]))
    g.add(box(120, 16, 22), 'pearl', (.90, .03, 60), M=TRS(o + [0, 0, 14])); b.obj(g.save('m4_pal')); b.write()
    b = Bag('m5'); g = Geo().add(lathe([(.5, 0), (.4, .7), (.55, .75), (.02, 1)], 10), 'pearl', (.88, .04, 20)); b.part('tw', g.save('m5_tw')); M = []
    for c in (CITY_R, CITY_L): n = 900; a, r = rg.uniform(0, 6.28, n), 1.7 * c['r'] * np.sqrt(rg.uniform(0, 1, n)); x, z = c['o'][0] + r * np.sin(a), c['o'][2] + r * np.cos(a); h = rg.lognormal(2.7, .5, n); k = np.hypot(x, z + 205) > 95; M.append(TRSn(np.stack([x, ground(x, z), z], 1)[k], 0, np.stack([h * .3, h, h * .3], 1)[k]))
    b.put('tw', np.concatenate(M)); b.write()
go()

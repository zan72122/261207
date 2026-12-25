"""街の原型: 家・小塔・城壁・門・王宮・橋・階段・水段・崖の細工・市場・小物。正面は -y、原点は底面中心。"""
import numpy as np, math
import core.kit as K, core.folk as F
from core.kit import join
from zones.z4_city.geom import *
from zones.z4_city.geom import vine
from zones.z4_city import towers as TW
from zones.z4_city.stone import masonry, buttress, retwall, RV, brickwall, sheet, cascade, flames, fire, ball
PI = math.pi
def pot(h=.8, mat='terracotta', n=8, x=0., y=0., z=0.): return K.lathe(np.array([(1e-3, 0), (.18, 0), (.36, .36), (.30, .66), (.13, .84), (.19, 1.), (.12, 1.), (.08, .85), (1e-3, .82)]) * h, n, mat).move(x, y, z)
def beam(L, r=.09, mat='wood', n=5): return K.cyl(r, L, n, mat=mat).rot('x', 90)
DOORS = []
def vol(r, w, d, h, fl=1, x=0., y=0., z=0., door=None, dens=.6, wall='adobe', trim='plaster', lit=.28, roof='flat', ph=.75, plinth=2.6, shape=None, ww=1.0, wh=1.5, frame=0., bars=0, faces=(1, 1, 1, 1), taper=.985, dh=2.3, dw=1.25, glass='glass_warm', beams=True, rot=0., dmat='wood_dark', dpane=None, open_front=None, sides=True):
    """1つの直方体の棟。door=前面の何列目に扉。open_front=(w,h) で前面を大きな開口に"""
    s = Shell(int(r.integers(1 << 30)), wall, trim, lit=lit, glass=glass); s.z = z; cw, cd = max(1, round(w / 2.7)), max(1, round(d / 2.7)); sh = shape or ['arch', 'pointed', 'rect'][int(r.integers(3))]; jit = r.random((fl, 2 * cw + 2 * cd)); zz = min(1.15, max(.5, h / fl * .32))
    if open_front: cw = 1
    def f(q, i, L):
        fc = 0 if i < cw else (1 if i < cw + cd else (2 if i < 2 * cw + cd else 3))
        if open_front and fc == 0 and q == 0: return pt(w=open_front[0], h=open_front[1], z=0., shape='pointed', deep=min(1.6, d * .3), pane='shade', frame=.18)
        if door is not None and q == 0 and fc == 0 and i == door: return pt(w=dw, h=dh, z=0., shape=sh if sh != 'rect' else 'arch', deep=.35, pane=dpane or dmat, frame=.14)
        k = jit[q % fl, i]; return pt(w=ww * (.8 if k < dens * .3 else 1.), h=wh * (.7 if k < dens * .3 else 1.), z=zz + (.4 if k < dens * .3 else 0), shape=sh, deep=.32, frame=frame, bars=max(bars, int(k >= dens * .3))) if k < dens and faces[fc] else None
    if door is not None or open_front: a = math.radians(rot); dx = 0. if open_front else -w / 2 + (door + .5) * w / cw; DOORS.append((x + dx * math.cos(a) + d / 2 * math.sin(a), y + dx * math.sin(a) - d / 2 * math.cos(a), z, *(open_front or (dw, dh)), rot))
    for q in range(fl): # 側面にも階ごとに必ず1つは窓
        for a, b in ((cw, cw + cd), (2 * cw + cd, 2 * cw + 2 * cd)):
            if faces[1] and jit[q, a:b].min() >= dens: jit[q, a + int(np.argmin(jit[q, a:b]))] = dens * .6
    s.shaft(h, rect(w, d, cw, cd), 1, taper, fl, f, plinth=plinth, cap=roof != 'none'); o = [s.mesh()]; W, D = w * taper, d * taper
    if plinth > 1 and h > 3. and d > 4.2 and sides: rr = np.random.default_rng(int(w * 1000 + d * 77 + h * 13)); o += [sideface(d, h, wall, rr, z, roof == 'flat').rot('z', 90 * sg).move(sg * (w / 2 - .02), 0, 0) for sg in (-1, 1)]
    if roof == 'flat': o.append(flatroof(W + .06, D + .06, z + h - .12, ph, .28, wall)) 
    if beams and roof == 'flat': n = max(2, int(w / 1.3)); o += [beam(.7).move((i - (n - 1) / 2) * w * .86 / max(n - 1, 1), -D / 2 + .1, z + h - .5) for i in range(n)]
    return join(o).rot('z', rot).move(x, y, 0)
def sideface(L, h, wall, rr, z=0., roof=True):
    """通りに面した一枚壁を埋める: 梁の並び・はげた漆喰の下の煉瓦・小窓と鎧戸・立てかけた梯子・雨どい・つるした布（正面 -y、壁の面が y=0）"""
    o = []; n = max(2, int(L / 1.1)); under = {'plaster': 'adobe', 'adobe_pale': 'adobe', 'plaster_rose': 'adobe', 'adobe': 'adobe_dark'}.get(wall, 'adobe_dark'); X = lambda: float(rr.uniform(-.5, .5)) * max(L - 2.2, .1); f = float(rr.choice([-1, 1]))
    if roof: o += [beam(.85, .10).move((i - (n - 1) / 2) * L * .84 / max(n - 1, 1), .1, h - .62) for i in range(n)] + [K.box(.22, 1.1, .10, mat='wood').move(L * .42 * f, -.35, h - .18), K.box(.05, 1.1, .16, mat='wood').move(L * .42 * f - .11, -.35, h - .16), K.box(.05, 1.1, .16, mat='wood').move(L * .42 * f + .11, -.35, h - .16)]
    x, zz = -f * L * .24, float(rr.uniform(.25, .5)) * h; w = float(rr.uniform(1.1, 1.9)); q = np.linspace(0, TAU, 14)[:-1]; e = 1 + .22 * np.sin(q * 3 + zz) + .12 * np.sin(q * 7 + x); o += [K.extrude(np.c_[np.cos(q) * w * .62 * e, np.sin(q) * w * .42 * e], .05, (), under).rot('x', 90).move(x, .03, zz), masonry(w * .92, w * .52, int(rr.integers(999)), (.16, .19), (.30, .40), mat=under, pop=(.045, .07), miss=.12, tv=.14, gap=.03).move(x, 0, zz - w * .26)]
    k = 2 if h > 6 else 1
    for i in range(k): zx, zw = f * L * .12 + .5 * i, h * (.42 + .33 * i) if k > 1 else h * .46; o += [K.frame(.62, 1.05, ['pointed', 'rect', 'arch'][int(rr.integers(3))], .13, .26, 'plaster', 6).move(zx, -.06, zw), K.pane(.64, 1.07, 'rect', .06, 'glass_warm' if rr.random() < .35 else 'shade').move(zx, .0, zw), K.box(.95, .3, .1, mat='plaster').move(zx, -.12, zw - .12), K.box(.36, .06, 1.05, mat='cloth_teal' if rr.random() < .5 else 'wood').rot('z', 24).move(zx - .55, -.16, zw)]
    c = int(rr.integers(4))
    if c == 0: o.append(ladder2(h * .92).rot('x', -13).move(f * L * .33, -h * .22, -.05))
    if c == 1: o += [cloth('rug', 1.3, .4, 1.9, 'carpet', 0, 6).move(f * L * .34, -.12, h * .72), beam(1.6, .05).rot('z', 90).move(f * L * .34 - .8, -.12, h * .73)]
    if c == 2: o += [pot(.95, 'terracotta', 8, f * L * .34, -.6), pot(.7, 'ceramic_blue', 7, f * L * .34 - .7, -.5), K.box(1.7, .5, .45, .04, 'adobe_pale').move(f * L * .1, -.3, 0)]
    if c == 3: o += [vine(1.7, min(2.8, h * .55), int(rr.integers(99)), 'leaf_green', 'flower_pink', 5).move(f * L * .34, -.05, h - .1)]
    return join(o).move(0, 0, z)
def awning(w, d, z, mat, var=0): return cloth('awning', w, d, d * .55, mat, var, 8) .move(0, 0, z) + K.cyl(.05, z - d * .4, 4, mat='wood').move(-w * .47, -d * .93, 0) + K.cyl(.05, z - d * .4, 4, mat='wood').move(w * .47, -d * .93, 0)
def laundry(L=4., seed=0, h=2.2):
    r = np.random.default_rng(seed); o = [K.cyl(.05, h, 4, mat='wood').move(-L / 2, 0, 0), K.cyl(.05, h, 4, mat='wood').move(L / 2, 0, 0), K.tube([(-L / 2, 0, h - .05), (0, 0, h - .22), (L / 2, 0, h - .05)], .02, 3, 'rope')]; x = -L / 2 + .5
    while x < L / 2 - .5: w = r.uniform(.6, 1.1); o.append(cloth('curtain', w, .6, r.uniform(.8, 1.4), str(r.choice(['cloth_cream', 'cloth_rose', 'cloth_teal', 'cloth_saffron', 'cloth_red', 'cloth_stripe'])), int(r.integers(3)), 5).move(x, 0, h - .16)); x += w * 1.3
    return join(o)
def outstair(w, h, L, mat='adobe', plinth=2.): n = max(4, int(h / .3)); return K.stairs(w, L / n, h / n, n, mat, plinth)
def roofstuff(r, w, d, z):
    o = []; k = r.integers(0, 6)
    if k == 0: o.append(laundry(min(w * .8, 4.5), int(r.integers(99)), 2.).rot('z', 20).move(0, 0, z))
    if k == 1: o += [pot(r.uniform(.6, 1.), 'terracotta', 7, *(r.uniform(-.35, .35, 2) * [w, d]), z) for _ in range(4)]
    if k == 2: o.append(join([K.cyl(.07, 2.2, 4, mat='wood').move(sx * w * .3, sy * d * .3, z) for sx in (-1, 1) for sy in (-1, 1)] + [cloth('awning', w * .66, d * .66, .8, str(r.choice(['cloth_stripe', 'cloth_teal', 'cloth_saffron', 'cloth_cream'])), 0, 7).move(0, d * .32, z + 2.5)]))
    if k == 3: o += [leafy(r.uniform(.45, .8), int(r.integers(999)), 3, 'leaf_green').move(*(r.uniform(-.35, .35, 2) * [w, d]), z + .1) for _ in range(3)]
    if k == 4: o.append(cloth('rug', 1.6, .5, 1.5, 'carpet', 0, 6).move(w * .1, -d / 2 - .15, z + .75)); o.append(vol(r, 2.2, 2.2, 2.2, z=z - .1, plinth=.1, dens=.2, door=0, wall='adobe', ph=.25, beams=False, x=-w * .25, y=d * .22))
    if k == 5: o.append(K.dome(min(w, d) * .24, 'hemi', .9, 12, 'plaster', rings=6).move(w * .15, d * .1, z - .05)); o += [K.cyl(.22, .9, 6, mat='adobe_pale').move(w * -.3, d * .25, z)]
    return o
# ---- 家 ----
def h_cube(r, wall):
    w, d, h = r.uniform(6.4, 8), r.uniform(6, 7.5), r.uniform(4.2, 5); fl = int(r.integers(1, 3)); h *= 1 + .55 * (fl - 1); o = [vol(r, w, d, h, fl, door=int(r.integers(0, 2)), wall=wall)]
    if r.random() < .55: o.append(K.cyl(min(w, d) * .36, .6, 14, mat='plaster', z=h - .05) + K.dome(min(w, d) * .34, 'pointed', .9, 16, str(r.choice(['plaster', 'copper', 'cloth_teal', 'plaster_rose'])), rings=8).move(0, 0, h + .5) + finial(1.2).move(0, 0, h + .5 + min(w, d) * .34 * 1.38))
    else: o += roofstuff(r, w, d, h)
    if r.random() < .6: o.append(awning(3, 1.8, 2.9, str(r.choice(['cloth_stripe', 'cloth_saffron', 'cloth_stripe_teal'])), int(r.integers(3))).move(0, -d / 2 - .02, 0))
    return join(o), w, d
def h_step(r, wall):
    w, d = r.uniform(9, 10.5), r.uniform(7, 8); h = r.uniform(3.8, 4.4); w2 = w * r.uniform(.5, .62); h2 = r.uniform(3.2, 6.6); sg = r.choice([-1, 1]); o = [vol(r, w, d, h, 1, door=1, wall=wall), vol(r, w2, d * .82, h2, max(1, int(h2 / 3)), x=sg * (w - w2) / 2 * .96, y=d * .06, z=h - .1, plinth=.1, wall=wall, dens=.7), outstair(1.4, h, 5., wall).move(-sg * (w / 2 + .72), -2.2, 0)]; q = sg * (w - w2) / 2; o += [m.move(-sg * w * .28, 0, 0) for m in roofstuff(r, w * .4, d, h)] + [m.move(q, d * .06, 0) for m in roofstuff(r, w2, d * .8, h + h2 - .1)]; return join(o), w + 1.4, d
def oriel(w, h, d, mat='wood'):
    """張り出しの格子窓"""
    s = Shell(1, mat, mat, bar=mat, lit=.6); s.shaft(h, rect(w, d, 2, 1), 1, 1, 1, lambda f, i, L: pt(w=w * .36, h=h * .6, z=h * .2, shape='pointed', deep=.15, bars=2)); return s.mesh() + K.box(w + .3, d + .3, .14, mat=mat).move(0, 0, h) + K.box(w, d, .3, mat=mat).move(0, 0, -.28) + join([beam(d + .3, .08).move(x, d / 2, -.35) for x in (-w * .35, w * .35)])
def h_tall(r, wall):
    w, d, h = r.uniform(5.8, 7), r.uniform(5.8, 7), r.uniform(10, 13.5); o = [vol(r, w, d, h, 3, door=0, wall=wall, dens=.65, taper=.94, frame=.12, ph=.5)]; n = 5
    o += [K.box(.7, .3, .9, mat=wall).move((i - (n - 1) / 2) * w * .94 / n, -d * .47 + .15, h + .3).rot('z', 90 * a) for i in range(n) for a in range(4)]; o.append(oriel(2.2, 2.3, 1.1).move(r.uniform(-.8, .8), -d * .47 - .5, h * .42)); return join(o), w, d
def h_court(r, wall):
    W, D = r.uniform(14, 16), r.uniform(13, 15); t = 4.; hs = r.uniform(3.8, 4.4, 4) + np.array([0, 0, 3.2, 0]) * r.integers(0, 2) + np.array([0, 2.8, 0, 0]) * r.integers(0, 2); o = [vol(r, W, t, hs[0], 1, y=-D / 2 + t / 2, door=2, wall=wall, dens=.4), vol(r, D, t, hs[1], max(1, int(hs[1] / 3.2)), x=W / 2 - t / 2, wall=wall, dens=.5, rot=90), vol(r, W, t, hs[2], max(1, int(hs[2] / 3.2)), y=D / 2 - t / 2, wall=wall, dens=.7), vol(r, D, t, hs[3], 1, x=-W / 2 + t / 2, wall=wall, dens=.5, rot=-90), K.poly(K.rbox_outline(W - 6, D - 6, 0), z=.12, mat='plaster'), K.cyl(1.5, .7, 8, mat='tile_blue') + K.lathe([(1.25, .55), (1e-3, .55)], 8, 'pool').move(0, 0, .18), K.palm(5.5, int(r.integers(99)), 8, 8, lod=2, dates=False).move(2.2, 1.8, 0)]; o += [m.move(0, D / 2 - t / 2, 0) for m in roofstuff(r, W * .7, t, hs[2])]; o.append(K.dome(1.7, 'pointed', 1, 14, str(r.choice(['copper', 'cloth_teal', 'plaster'])), rings=7, ).move(-W / 2 + t / 2, D / 2 - t / 2, max(hs[2], hs[3]) - .1)); return join(o), W, D
def h_ell(r, wall):
    w, d = 9.5, 9.; h = r.uniform(3.8, 4.5); o = [vol(r, w, 4.4, h + 3, 2, y=d / 2 - 2.2, wall=wall, door=1), vol(r, 4.4, 5., h, 1, x=-w / 2 + 2.2, y=-d / 2 + 2.5, wall=wall, door=0), K.box(5., .35, 1.3, mat=wall).move(w / 2 - 2.5, -d / 2 + .2, 0), outstair(1.2, h + 3, 6, wall).rot('z', -90).move(w / 2 - 6.2, .1 - .5, 0).move(.2, -.2, 0)]
    for x in (.4, 4.4): o.append(K.cyl(.1, 2.5, 4, mat='wood').move(x, -2.6, 0))
    o += [K.box(5., .1, .1, mat='wood').move(2.3, y, 2.5) for y in np.linspace(-3, .2, 6)] + [leafy(.9, 3, 4, 'leaf_green').scale(1.8, 1.4, .5).move(2.4, -1.6, 2.6)] + [pot(.8, 'terracotta', 7, 3.8, -3.4)] + roofstuff(r, 4.2, 4.2, h)[:1]; return join(o), w, d
def barrel(w, L, z, mat, n=9): a = np.linspace(0, PI, n); return K.extrude(np.c_[w / 2 * np.cos(a), w / 2 * np.sin(a) * .9], L, (), mat).rot('x', 90).move(0, L / 2, z)
def h_vault(r, wall):
    w, d, h = r.uniform(4.6, 5.4), r.uniform(9, 12), r.uniform(3, 3.8); k = int(r.integers(1, 4)); o = []
    for i in range(k): x = (i - (k - 1) / 2) * (w - .1); o += [vol(r, w, d, h, 1, x=x, door=0 if i == k // 2 else None, roof='cap', wall=wall, dens=.4, beams=False), barrel(w * .985, d * .985, h - .05, wall).move(x, 0, 0), K.cyl(.45, .25, 10, mat='shade').rot('x', 90).move(x, -d * .4925 + .02, h + w * .2) ]
    return join(o), w * k, d
def h_badgir(r, wall):
    w, d, h = r.uniform(7.5, 9), r.uniform(6.5, 8), r.uniform(4.4, 5.6); q = r.uniform(2.4, 3.2); hb = r.uniform(6, 9); x, y = w * .22, d * .15; o = [vol(r, w, d, h, 1 + int(h > 5), door=1, wall=wall), K.box(q, q, hb * .5 + .6, .06, wall).move(x, y, h - .4), K.badgir(q * 1.05, hb * .5, wall, 4).move(x, y, h + hb * .5)] + [beam(q + 1.2, .07).move(x + j * q * .3, y + q * .5 + .6, h + hb * .45) for j in (-1, 0, 1)] + [m.move(-w * .2, 0, 0) for m in roofstuff(r, w * .45, d, h)]; return join(o), w, d
def goods(r, w):
    o = []
    for i in range(int(w / .8)): x = (i + .5) * .8 - w / 2; c = str(r.choice(['dates', 'cloth_saffron', 'cloth_red', 'leaf_green', 'terracotta'])); o.append(K.lathe([(1e-3, 0), (.26, 0), (.34, .3), (.30, .3), (1e-3, .24)], 7, 'rope').move(x, 0, .8)); o.append(K.dome(.28, 'hemi', .7, 7, c, rings=4).move(x, 0, 1.04))
    return o + [K.box(w, .8, .8, .03, 'wood')]
def h_shop(r, wall):
    w, d, h = r.uniform(6, 7.5), r.uniform(5, 6), r.uniform(4, 4.6); fl2 = r.random() < .6; o = [vol(r, w, d, h, 1, wall=wall, open_front=(w * .62, 2.9), roof='cap' if fl2 else 'flat', dens=.3), awning(w * .9, 2.6, 3.7, str(r.choice(['cloth_stripe', 'cloth_red', 'cloth_saffron', 'cloth_stripe_teal'])), int(r.integers(3))).move(0, -d / 2, 0)] + [m.move(0, -d / 2 - 1.1, 0) for m in goods(r, w * .6)] + [pot(.9, 'ceramic_blue', 7, w * .42, -d / 2 - .6), cloth('banner', .8, .3, 1.8, 'cloth_violet', 1, 6).move(-w * .42, -d / 2 - .7, 4.), beam(1., .04).move(-w * .42, -d / 2, 4.05)]
    if fl2: o.append(vol(r, w * .98, d * .98, 3.4, 1, z=h - .05, plinth=.05, wall=wall, dens=.8)); h += 3.3
    return join(o + roofstuff(r, w, d, h)), w, d
def h_loggia(r, wall):
    w, d, h = r.uniform(11, 13), r.uniform(7, 8.5), 7.4; n = 4; o = [vol(r, w, d - 2.6, h, 2, y=1.3, door=1, wall=wall, dens=.75, frame=.1), K.arcade(n, w / n, 3.6, .4, 'pointed', 'plaster', .5, .7).move(0, -d / 2 + .2, 0), K.arcade(n, w / n, 3.3, .3, 'horseshoe', 'plaster', .5, .7).move(0, -d / 2 + .2, 3.75), K.box(w, 2.8, .2, mat=wall).move(0, -d / 2 + 1.4, 3.55), K.box(w + .3, 3., .25, .05, 'plaster').move(0, -d / 2 + 1.35, 7.02), K.box(w, .25, 2.2, mat='plaster', z=-2.2).move(0, -d / 2 + .2, 0)] + [K.dome(1.6, 'pointed', 1, 14, str(r.choice(['copper', 'cloth_teal'])), rings=7).move(x, 1.6, h - .1) for x in ((-w * .3, 0, w * .3) if r.random() < .5 else (w * .28,))] + roofstuff(r, w * .5, d * .5, h); return join(o), w, d
def h_garden(r, wall):
    w, d, h = r.uniform(8, 9.5), r.uniform(8, 9), r.uniform(5.6, 7.2); o = [vol(r, w, d, h, 2, door=1, wall=wall, trim='plaster', frame=.12)] + [leafy(r.uniform(.8, 1.4), int(r.integers(999)), 4, ['leaf_green', 'leaf_silver'][int(r.integers(2))], None).move(*(r.uniform(-.36, .36, 2) * [w, d]), h) for _ in range(6)] + [K.palm(4.2, int(r.integers(99)), 7, 8, lod=2, dates=False).move(w * .2, d * .2, h), vine(2.8, 3.2, 3, 'leaf_green', 'flower_pink', 6).move(w * .2, -d / 2 - .1, h + .7), vine(2., 2.4, 4, 'leaf_green', None, 5).rot('z', 90).move(w / 2 + .1, -d * .1, h + .7)] + laundry_or_pergola(r, w, h); return join(o), w, d
def laundry_or_pergola(r, w, h): return [K.cyl(.08, 2.3, 4, mat='wood').move(x, y, h) for x in (-w * .38, 0) for y in (-2.6, 1.)] + [K.box(w * .42, .1, .1, mat='wood').move(-w * .19, y, h + 2.3) for y in np.linspace(-2.6, 1, 5)]
def h_hives(r, wall):
    n = int(r.integers(4, 7)); o = []; P = [(0, 0)] + [(3.3 * math.cos(a), 3.0 * math.sin(a)) for a in np.linspace(.2, TAU * .85, n - 1)]
    for i, (x, y) in enumerate(P):
        R = r.uniform(1.8, 2.4); h = r.uniform(3.6, 5.6); s = Shell(int(r.integers(999)), wall, 'plaster', lit=.4); a = math.degrees(math.atan2(y, x)) + 90; s.shaft(1.6 + .6, ngon(12), R * 1.02, R, 1, lambda f, j, L: pt(w=.95, h=1.75, z=0., deep=.4, pane='shade' if i % 2 else 'wood_dark') if j == 0 else None, plinth=2, cap=False); t = np.linspace(0, 1, 7); s.o.append(K.lathe(np.c_[np.maximum(R * (1 - t ** 1.9), 1e-3), 2.18 + (h - 1.4) * t], 12, wall)); s.o.append(K.lathe(K.spline([(.24, 0), (.31, .16), (.25, .36), (.12, .50), (1e-3, .55)], 9).clip(1e-3), 16, 'plaster').move(0, 0, h + .7)); s.band(2.1, ngon(12), R, .12, .25); o.append(s.mesh().rot('z', a if i else 10).move(x, y, 0))
    return join(o + [pot(.8, 'terracotta', 7, 4.4, -3.8), pot(.6, 'terracotta', 7, 5., -3.3)]), 9., 9.
def h_arch(r, wall):
    """道をまたぐ家（下を通り抜けられる）"""
    w = 13.; d = 6.; o = [vol(r, 4., d, 4.4, 1, x=sg * 4.5, wall=wall, dens=.5, roof='cap', door=0 if sg > 0 else None, beams=False) for sg in (-1, 1)]; o += [K.extrude(np.concatenate([[[2.55, 0], [2.55, 4.4], [-2.55, 4.4], [-2.55, 0]], K.arch_outline(5.0, 3.6, 'pointed', 8)[2:][::-1]]), d * .98, (), wall).rot('x', 90).move(0, d * .49, 0), vol(r, w * .97, d * .97, 3.6, 1, z=4.35, plinth=.05, wall=wall, dens=.8, frame=.1)] + roofstuff(r, w * .5, d, 7.9) + [K.box(.5, .5, 1.2, mat='plaster').move(sg * w * .46, -d * .46, 7.8) for sg in (-1, 1)]; return join(o), w, d
def h_ruin(r, wall):
    """崩れた家: 欠けた壁と土の山"""
    o = []; w, d = 8., 7.
    for a, L, y in ((0, w, -d / 2), (90, d, -w / 2), (180, w, -d / 2), (270, d, -w / 2)): k = np.linspace(L / 2, -L / 2, 8); top = np.c_[k, 1.2 + 2.6 * np.abs(np.sin(k * 1.3 + a)) * r.uniform(.6, 1.1, 8)]; o.append(K.wall(L, 3, .5, [dict(x=-1.5, z=0, w=1.2, h=min(1.6, top[:, 1].min() * .8), kind='rect')] if a == 0 else [], wall, top).move(0, y + .25, 0).rot('z', a)); o.append(K.box(L, .5, 2.5, mat=wall, z=-2.5).move(0, y + .25, 0).rot('z', a))
    o += [K.rock(r.uniform(.3, .8), int(i), 1, .3, .7, wall).move(*(r.uniform(-.6, .6, 2) * [w, d]), .1) for i in range(12)] + [heap(2.1, 1.2, 2).move(-1.6, 1., 0)]; return join(o), w, d
def h_khan(r, wall):
    """隊商宿: 二層の回廊が中庭を囲む"""
    W = 27.; t = 5.; h = 8.; o = []
    for a in range(4): o.append((vol(r, W, t, h, 2, y=-W / 2 + t / 2, wall=wall, dens=.5, door=4 if a else None, faces=(1, 0, 0, 0), open_front=None, frame=.1, sides=False) + K.arcade(5, 3.3, 3.8, .4, 'pointed', 'plaster', .5, .7).move(0, -W / 2 + t + .2, 0) + K.arcade(5, 3.3, 3.8, .4, 'pointed', 'plaster', .5, .8).move(0, -W / 2 + t + .2, 3.9)).rot('z', 90 * a))
    for a in range(4): s = Shell(a, wall, 'plaster', 'copper', lit=.3); s.shaft(10.5, ngon(8), 2.8, 2.6, 3, TW.pat(s, .9, 1.7, .9, 2, .2, bars=0), plinth=3); s.cornice(.35, .5); s.dome(2.3, 'pointed', .9, 'copper', n=12, rings=6); o.append(s.mesh().move(-W / 2 + .6, -W / 2 + .6, 0).rot('z', 90 * a))
    p = Shell(5, 'plaster', 'plaster_rose', lit=.5); p.shaft(12, rect(8, 3, 1, 1), 1, .98, 1, lambda f, i, L: pt(w=4.6, h=8.4, z=0., shape='pointed', deep=1.6, pane='wood_dark', frame=.4) if i == 0 else None, plinth=3); o.append(p.mesh().move(0, -W / 2 + .2, 0)); o += [K.box(1., .5, 1.1, mat='plaster').move(x, -W / 2 - 1.1, 11.9) for x in np.linspace(-3.4, 3.4, 5)]; o += [K.poly(K.rbox_outline(W - 9, W - 9, 0), z=.1, mat='adobe_pale'), K.cyl(2.2, .8, 12, mat='tile_blue'), K.lathe([(1.9, .7), (1e-3, .7)], 12, 'pool').move(0, 0, .13), K.palm(7, 3, 9, 9, lod=2, dates=False).move(5, 4, 0), awning(5, 3, 3.6, 'cloth_stripe', 1).move(-5, 3, 0)]; return join(o), W + 2, W + 2
def h_hall(r, wall):
    """祈りの広間: 小丸屋根の格子と細い塔"""
    w, d = 15., 11.; o = [vol(r, w, d, 6., 1, door=2, wall=wall, dens=.8, wh=2.4, frame=.15, dh=3.6, dw=1.9)] + [K.cyl(1.9, .5, 12, mat='plaster', z=5.9).move(x, y, 0) + K.dome(1.8, 'pointed', .95, 14, m, rings=7).move(x, y, 6.35) for x, m in ((-4.8, 'copper'), (0, 'cloth_teal'), (4.8, 'copper')) for y in (-2.4, 2.4)]; s = Shell(3, 'plaster', 'plaster_rose', 'copper', lit=.4); s.shaft(17, ngon(8), 1.7, 1.25, 5, TW.pat(s, .55, 1.5, 1., 3, .1, bars=0), plinth=3); s.cornice(.6, .8, corb=8, cs=.25); s.gallery(2.6, 1.25, 6, 0, deep=.2); s.cornice(.3, .3); s.dome(1.3, 'onion', 1.1, n=12, rings=8); return join(o + [s.mesh().move(w / 2 + 1., -d / 2 + 1.6, 0)]), w + 3, d
def h_bath(r, wall):
    w, d = 12., 10.; o = [vol(r, w, d, 4., 1, door=1, wall=wall, dens=.45, shape='round', wh=.9, ww=.9)]
    for x, y, R in ((-2.6, .8, 3.), (2.4, 1.6, 2.3), (2.6, -2.8, 1.6), (-3.8, -3.2, 1.2), (5., 1.2, .9)):
        o += [K.cyl(R * 1.04, .45, 14, mat='plaster', z=3.95).move(x, y, 0), K.dome(R, 'hemi', .85, 16, 'plaster_rose' if R > 2.5 else 'plaster', rings=7).move(x, y, 4.35)]; o += [K.cyl(.16, .22, 6, mat='glass_teal').move(x + R * .55 * math.cos(q), y + R * .55 * math.sin(q), 4.35 + R * .69) for q in np.arange(5) * TAU / 5]
    o += [K.cyl(.6, 8, 8, .42, 'adobe').move(-w * .42, d * .38, 0), K.box(4, 2.6, .7, .05, 'tile_blue').move(3.2, -d / 2 - 1.8, 0), K.box(3.4, 2., .12, mat='pool').move(3.2, -d / 2 - 1.8, .62)]; return join(o), w, d + 3
def h_mill(r, wall):
    """布の帆の風車小屋"""
    s = Shell(4, wall, 'plaster', 'wood_dark', lit=.3); s.shaft(10, ngon(12), 3.8, 2.7, 3, TW.door(s, 1.4, 2.4, 0, TW.pat(s, .8, 1.3, 1., 3, .1, bars=0)), plinth=3); s.cornice(.4, .5); s.o.append(K.lathe([(3.2, s.z - .05), (2.2, s.z + 1.4), (.5, s.z + 3.), (1e-3, s.z + 3.3)], 14, 'wood_dark')); z = 10.6; o = [s.mesh(), beam(3., .22).move(0, -1.6, z)]
    for i in range(6): a = 60 * i + 14; o.append((K.box(.14, .14, 6.4, mat='wood') + cloth('flag', 2., 1.2, 4.4, ['cloth_cream', 'cloth_rose'][i % 2], i % 3, 6).move(0, 0, 1.7)).rot('y', a).move(0, -4.3, z))
    return join(o), 8., 8.
def h_kiln(r, wall):
    """焼き物屋: 窯と干した壺"""
    o = [vol(r, 7, 5.5, 3.8, 1, x=-2, y=1.5, door=1, wall=wall)] + [K.lathe([(1.9, -2), (2., .4), (1.7, 1.8), (.9, 2.8), (.5, 3.6), (.55, 4.2), (.35, 4.2), (1e-3, 3.4)], 14, 'terracotta').move(4.4, .6, 0), K.pane(1., 1.2, 'arch', .1, 'shade').move(4.4, -1.0, 0), fire(1.1).move(4.4, -1.25, .05), K.extrude(K.arch_outline(1.5, 1.6, 'arch', 7), .3, [K.arch_outline(.98, 1.18, 'arch', 7) + [0, .01]], 'adobe').rot('x', 90).move(4.4, -1.2, 0)] + [pot(r.uniform(.5, .9), 'terracotta', 7, x, y) for x in np.linspace(-4.5, 2, 7) for y in (-3.4, -2.5)] + [K.box(7.4, 2., .12, mat='wood_pale').move(-1.2, -3, -.05)]; return join(o + roofstuff(r, 6, 5, 3.8)), 13, 9
def h_lean(r, wall):
    """擁壁に背をつけて建つ浅い家。屋根は上の路地から降りられる物干し場"""
    w, d = r.uniform(5.2, 8.4), r.uniform(3.5, 4.3); fl = int(r.random() < .45) + 1; h = 3.5 + 2.7 * (fl - 1) + r.uniform(-.2, .4); o = [vol(r, w, d, h, fl, door=int(r.integers(0, max(1, round(w / 2.7)))), wall=wall, dens=.75, frame=.12 * int(r.integers(2)), sides=False)] + roofstuff(r, w * .9, d * .8, h); k = int(r.integers(3))
    if k == 0: o.append(awning(2.8, 1.5, 2.9, str(r.choice(['cloth_stripe', 'cloth_saffron', 'cloth_stripe_teal', 'cloth_red'])), int(r.integers(3))).move(r.uniform(-.2, .2) * w, -d / 2, 0))
    if k == 1: o.append(oriel(1.9, 2.1, .9).move(w * .24, -d / 2 - .4, h * .52))
    if k == 2: o += [vine(2.4, 2.4, int(r.integers(99)), 'leaf_green', 'flower_pink', 6).move(-w * .28, -d / 2 - .1, h + .6)]
    for sg in (-1, 1): rr = np.random.default_rng(int(w * 900 + sg)); o.append(sideface(d, h, wall, rr).rot('z', 90 * sg).move(sg * (w / 2 - .02), 0, 0))
    return join(o), w, d
HOUSES = dict(lean=h_lean, cube=h_cube, step=h_step, tall=h_tall, court=h_court, ell=h_ell, vault=h_vault, badgir=h_badgir, shop=h_shop, loggia=h_loggia, garden=h_garden, hives=h_hives, arch=h_arch, ruin=h_ruin, khan=h_khan, hall=h_hall, bath=h_bath, mill=h_mill, kiln=h_kiln)
# ---- 小塔（街なかに数多く立つ）----
def mini(kind, seed):
    s = Shell(seed, ['adobe', 'adobe_pale', 'plaster', 'adobe'][seed % 4], 'plaster', 'copper', lit=.3); p = lambda **k: TW.pat(s, **{**dict(w=.9, h=1.9, z=1.1, every=2, drop=.25, bars=0), **k})
    if kind == 'minaret': s.shaft(15, ngon(8), 2.3, 1.8, 4, TW.door(s, 1.4, 2.6, 0, p()), plinth=4); s.cornice(.8, .9, corb=8, cs=.3); s.balcony(.3, 16, 'wall', 0); s.R = 1.5; s.shaft(6, ngon(8), 1.5, 1.3, 2, p()); s.gallery(3, 1.4, 6, 0, deep=.25); s.cornice(.35, .35); s.dome(1.45, 'onion', 1.1, 'copper', 6, .06, n=18, rings=10)
    if kind == 'badgir': s.shaft(12, rect(5, 5, 2, 2), 1, .93, 3, TW.door(s, 1.4, 2.4, 0, p(every=1, drop=.45)), plinth=4); s.o.append(K.badgir(5.2, 6, 'adobe', 5).move(0, 0, 12)); s.o += [beam(6.4, .1).move(x, 3.2, 11.2) for x in (-1.5, 0, 1.5)]; s.z = 18.; s.dome(1.4, 'pointed', 1, 'copper', n=12, rings=6)
    if kind == 'hex': s.shaft(17, ngon(6), 3.4, 2.9, 5, TW.door(s, 1.5, 2.6, 0, p(every=1, drop=.4, shape='pointed', frame=.12)), plinth=4, belt=2); s.cornice(.6, .8); s.dome(2.8, 'pointed', 1.1, 'cloth_teal', 6, .05, drum=2.4, wins=8, n=24, rings=9)
    if kind == 'watch': s.wall = 'adobe'; s.shaft(13, rect(5.4, 5.4, 2, 2), 1, .88, 3, TW.door(s, 1.4, 2.4, 0, p(every=1, drop=.55, w=.6)), plinth=4); s.R = 1; s.o.append(K.box(5.8, 5.8, .5, .1, 'adobe_pale').move(0, 0, 12.8)); s.o += [K.box(.9, .4, 1.3, mat='adobe_pale').move(i * 1.6 - 2.4, -2.7, 13.3).rot('z', 90 * a) for i in range(4) for a in range(4)]; s.o += [K.cyl(.12, 3, 5, mat='wood').move(x, y, 13.3) for x in (-1.9, 1.9) for y in (-1.9, 1.9)] + [K.lathe([(3.4, 16.), (.1, 17.8), (1e-3, 17.8)], 4, 'cloth_stripe').rot('z', 45), K.lathe([(3.3, 15.95), (1e-3, 17.6)], 4, 'wood').rot('z', 45)]
    if kind == 'spire': s.shaft(19, rib(6, rr=1.1), 2.5, 1.7, 5, TW.door(s, 1.4, 2.6, 0, p(every=1, drop=.5)), plinth=4); s.sec = ngon(12); s.cornice(.6, .7, corb=12, cs=.25); s.dome(1.9, 'spire', 1.1, 'plaster_rose', 6, .05, drum=1.6, wins=0, n=18, rings=10)
    if kind == 'belfry': s.shaft(11, rect(4.6, 4.6, 2, 2, bev=.4), 1, .94, 3, TW.door(s, 1.4, 2.4, 0, p(every=1, drop=.4)), plinth=4); s.o += [K.arcade(1, 4.2, 4.2, .5, 'pointed', 'plaster', 1.3, .7).move(0, -1.85, 11).rot('z', 90 * a) for a in range(4)] + [K.box(4.9, 4.9, .4, .1, 'plaster').move(0, 0, 15.1), K.lathe([(1e-3, 14.4), (.3, 14.4), (.5, 13.6), (.8, 13), (1e-3, 13.2)], 10, 'gold')]; s.z = 15.4; s.dome(2., 'onion', 1, 'copper', 8, .05, n=24, rings=9)
    if kind == 'round': s.shaft(12, ngon(12), 3.6, 3.1, 3, TW.door(s, 1.5, 2.5, 0, p(every=3, drop=.1)), plinth=4); s.cornice(.6, .8, corb=12, cs=.3); s.crenel(10, 1.3, 1., .3, 'round'); s.R = 2; s.shaft(3.4, ngon(8), 1.9, 1.8, 1, p(every=2, drop=0)); s.dome(1.95, 'hemi', 1.1, 'plaster_rose', n=14, rings=7)
    if kind == 'steps':
        for w, h in ((6.6, 8), (5., 6), (3.6, 5)): s.shaft(h, rect(w, w, 2, 2), 1, .96, 2, TW.door(s, 1.4, 2.4, 0, p(every=1, drop=.4)) if w > 6 else p(every=1, drop=.4), plinth=4 if w > 6 else 0); s.o.append(flatroof(w * .97, w * .97, s.z - .1, .8, .3, s.m['wall']))
        s.gallery(2.4, 1.3, 6, 0, deep=.2); s.dome(1.5, 'pointed', 1, 'cloth_teal', n=12, rings=6)
    return s.mesh()
MINI = ('minaret', 'badgir', 'hex', 'watch', 'spire', 'belfry', 'round', 'steps')
# ---- 城壁 ----
def mer(n, L, h, t, y, z, mat='adobe', sh=0): q = [[[-.5, 0], [.5, 0], [.5, .55], [.2, .55], [0, 1], [-.2, .55], [-.5, .55]], [[-.5, 0], [.5, 0], [.5, .7], [0, 1], [-.5, .7]]][sh]; w = L / n * .62; m = K.extrude(np.array(q) * [w, h], t, (), mat).rot('x', 90); return [m.move((i + .5) * L / n - L / 2, y + t / 2, z) for i in range(n)]
def wallseg(L=10., h=5.5, var=0):
    """外壁の1区間: 裏込めの厚み、歩廊、狭間、控え柱"""
    o = [K.box(L + .5, 2.2, h + 11, mat='adobe', z=-11, taper=0), K.box(L + .5, .5, .5, mat='adobe_pale').move(0, -1.25, h - .5)] + mer(5, L, 1.7, .55, -.9, h - .02, 'adobe') + [K.box(.5, .25, 1.5, mat='shade').move(x, -1.02, h * .45) + K.frame(.5, 1.5, 'rect', .15, .2, 'adobe_pale') .move(x, -1.15, h * .45) for x in (-L * .25, L * .25)] + [K.box(1.4, 1.2, h + 9, .1, 'adobe', z=-9, taper=.12).move(L / 2, -1.4, 0)]
    if var == 1: o += [K.box(3.4, .3, 2.4, .05, 'adobe_pale').move(-1, -1.05, .8), K.box(1.6, .28, 1.5, .05, 'terracotta').move(1.6, -1.06, 2.4)]   # 修理の跡
    if var == 2: o += [K.box(L * .8, 2.2, .2, mat='wood').move(0, -1.9, h - .1), K.box(L * .8, .12, 1.7, mat='wood_dark').move(0, -2.9, h)] + [beam(2.6, .1).move(x, -.4, h - .3) for x in np.linspace(-L * .36, L * .36, 6)] + [K.lathe([(1.9, 0), (1e-3, 1.4)], 4, 'wood_dark').rot('z', 45).scale(L * .32, 1.0, 1).move(0, -1.9, h + 1.7)] + [K.cyl(.09, 1.8, 4, mat='wood').move(x, -1., h) for x in np.linspace(-L * .38, L * .38, 4)]
    if var == 3: o.append(TW.banner(2.4, 7, 'cloth_red', 1).move(0, -1.5, h + .2))
    return join(o)
def turret(seed, h=13.):
    s = Shell(seed, 'adobe', 'adobe_pale', ['copper', 'cloth_teal', 'plaster_rose'][seed % 3], lit=.3); s.shaft(h, [ngon(10), ngon(8), rect(6.8, 6.8, 2, 2, bev=.8)][seed % 3], [3.9, 3.9, 1][seed % 3], [3.4, 3.3, .92][seed % 3], 3, TW.pat(s, .7, 1.7, 1.4, 2, .2, bars=0), plinth=13); s.sec = ngon(12); s.R = 3.5; s.cornice(.7, 1., corb=12, cs=.35); seed < 3 and s.crenel(10, 1.5, 1.2, .4, 'step')
    if seed == 3: s.o += [K.cyl(.13, 2.4, 5, mat='wood', z=h + .8).move(3.2 * math.cos(q * PI / 4), 3.2 * math.sin(q * PI / 4), 0) for q in range(8)] + [K.lathe([(4.6, h + 3.0), (2.2, h + 4.6), (.5, h + 6.6), (1e-3, h + 6.8)], 10, 'terracotta'), K.lathe([(4.5, h + 2.95), (1e-3, h + 4.4)], 10, 'wood')]
    elif seed == 4: s.R = 3.2; s.dome(3.3, 'hemi', .95, 'plaster', 8, .05, n=24, rings=9); s.o.append(K.lathe([(.8, h + 4.0), (.8, h + 5.2), (1.05, h + 5.3), (.5, h + 6.), (1e-3, h + 6.3)], 10, 'copper'))
    elif seed % 3 == 0: s.R = 2.4; s.shaft(2.6, ngon(8), 2.4, 2.4, 1, TW.pat(s, .7, 1.4, .6, 2, .0, bars=0)); s.dome(2.6, 'pointed', 1.05, n=14, rings=7)
    elif seed % 3 == 1: s.o += [K.cyl(.12, 7, 5, mat='wood', z=h), cloth('flag', 6, 3, 2.6, 'cloth_red', 1, 9).rot('z', 196).move(0, 0, h + 4.4)]
    else: s.o += [K.cyl(.14, 3.6, 5, mat='wood', z=h + 1).move(x, y, 0) for x in (-2, 2) for y in (-2, 2)] + [K.lathe([(3.9, h + 4.3), (1.4, h + 6.2), (1e-3, h + 7.6)], 8, 'wood_dark'), K.lathe([(3.8, h + 4.25), (1e-3, h + 6)], 8, 'wood')]; s.o.append(K.cyl(.7, .8, 8, mat='iron', z=h + 1) + K.dome(.6, 'pointed', 1.2, 8, 'lamp_glow', rings=5).move(0, 0, h + 1.8))
    return s.mesh()
def rail(L=8., var=0):
    """段の縁の欄干（低い透かし）"""
    n = 5; o = [K.box(L + .3, .7, 9.4, mat='adobe_pale', z=-9), K.box(L * .9, .6, 6., mat='adobe', z=-14.5), K.wall(L, 1.5, .4, [dict(x=(i - 2) * L / n, z=.35, w=L / n * .55, h=.85, kind='pointed', n=10) for i in range(n)], 'plaster').move(0, 0, .4), K.box(L + .2, .6, .2, mat='plaster').move(0, 0, 1.85), K.box(.8, .9, 2.6, .08, 'plaster').move(L / 2, 0, 0), K.dome(.42, 'onion', .9, 10, 'copper', rings=7).move(L / 2, 0, 2.6)]
    if var == 1: o += [K.lantern(1.1, 'gold', n=5).move(L / 2, 0, 3.3)]
    if var == 2: o += [vine(3.4, 3.6, 1, 'leaf_green', 'flower_pink', 10).move(-1.2, -.4, 2.), vine(2.4, 2.2, 2, 'leaf_silver', None, 7).move(1.9, -.4, 2.)]
    return join(o)
# ---- 門 ----
def gate_main():
    """上の大門: 太い双塔にはさまれた高い門。通り抜けられる"""
    o = []; W = 9.
    p = K.extrude(np.concatenate([[[-11, 0], [-W / 2, 0]], K.arch_outline(W, 15, 'pointed', 16)[2:][::-1], [[W / 2, 0], [11, 0], [11, 23], [-11, 23]]]), 8, (), 'adobe_pale').rot('x', 90).move(0, 4, 0); o.append(p); o += [K.frame(W, 15, 'pointed', .9, .7, 'cloth_teal', 16).move(0, -4.2, 0), K.box(19, .5, 1., .1, 'plaster').move(0, -4.2, 16.8), K.box(19, .4, .8, .1, 'gold').move(0, -4.15, 18), K.box(23, 9., 1., .15, 'plaster').move(0, 0, 22.6)] + mer(9, 22, 2.4, .7, -4., 23.5, 'plaster') + mer(9, 22, 2.4, .7, 4., 23.5, 'plaster')
    s = Shell(3, 'adobe_pale', 'plaster', lit=.5); C = []
    for i in range(7): x = (i - 3) * 2.6; o.append(K.pane(1.1, 2.3, 'pointed', .3, 'glass_warm').move(x, -4.02, 19.4) + K.frame(1.1, 2.3, 'pointed', .2, .35, 'plaster', 8).move(x, -4.1, 19.4))
    for sg in (-1, 1):
        t = Shell(20 + sg, 'adobe_pale', 'plaster', 'copper', lit=.35); t.shaft(28, ngon(12), 6.2, 5.2, 6, TW.pat(t, 1.1, 2.6, 1.3, 2, .15, 'pointed', .18), plinth=13, belt=2); t.cornice(1., 1.4, corb=16); t.crenel(14, 1.9, 1.4, .5, 'step'); t.R = 4; t.dome(4., 'onion', 1.05, 'copper', 10, .06, drum=4., wins=8, n=40, rings=16); o.append(t.mesh().move(sg * 15, 0, 0)); o.append(TW.banner(3., 11, ['cloth_red', 'cloth_saffron'][sg > 0], sg % 3).move(sg * 8.2, -4.7, 15.5))
        lf = K.extrude(np.array([[0, 0], [W / 2, 0], [W / 2, 8.5], [W * .36, 11.6], [0, 14.6]]) * [sg, 1], .4, (), 'wood_dark').rot('x', 90); o.append(lf.move(-sg * 0, 0, 0).move(-sg * 0, .2, 0).warp(lambda P, sg=sg: np.c_[sg * W / 2 - (sg * W / 2 - P[:, 0]) * math.cos(1.25) + 0 * P[:, 1], 1. + np.abs(sg * W / 2 - P[:, 0]) * math.sin(1.25) + P[:, 1], P[:, 2]])); o.append(K.lantern(2.2, 'gold', n=6).move(sg * 5.6, -5.4, 9)); o.append(beam(1.6, .08, 'iron').move(sg * 5.6, -4, 11.2))
    return join(o)
def gate_low():
    """坂の下の門: ひとりで立つ三連のアーチと番小屋"""
    o = [K.wall(26, 15, 3.4, [dict(x=0, z=0, w=7., h=10.6, kind='pointed', n=14), dict(x=-8.4, z=0, w=3.6, h=6., kind='pointed'), dict(x=8.4, z=0, w=3.6, h=6., kind='pointed')], 'adobe', [(13, 9.6), (6.5, 9.6), (6.2, 14.6), (-6.2, 14.6), (-6.5, 9.6), (-13, 9.6)]), K.box(27, 4.4, 8, .1, 'adobe', z=-8), K.frame(7., 10.6, 'pointed', .7, .5, 'cloth_teal', 14).move(0, -1.85, 0), K.box(13.4, 4.2, .6, .1, 'plaster').move(0, 0, 14.4), K.box(6.9, 4., .5, .1, 'plaster').move(-9.7, 0, 9.4), K.box(6.9, 4., .5, .1, 'plaster').move(9.7, 0, 9.4)] + mer(6, 12.6, 1.8, .6, -1.5, 14.9, 'plaster') + mer(6, 12.6, 1.8, .6, 1.5, 14.9, 'plaster') + [(K.box(1.1, 1.1, 2., .1, 'plaster') + K.dome(.8, 'onion', 1, 10, 'copper', rings=7).move(0, 0, 2.)).move(x, 0, z) for x, z in ((-12.4, 9.8), (12.4, 9.8), (-5.6, 14.9), (5.6, 14.9))] + [K.lantern(1.6, 'gold', n=6).move(x, -2.6, 6.6) for x in (-5., 5.)] + [beam(1.4, .06, 'iron').move(x, -1.4, 8.2) for x in (-5., 5.)] + [TW.banner(1.9, 6, 'cloth_saffron', 2).move(0, -2.2, 16.5) ]; return join(o)
def gstair(w, run, rise, land=4., lane=0., arches=0, posts=0, mat='adobe_pale', deep=6.):
    """大階段。上端が y=0・z=rise、-y へ下りる。lane>0 で中央にらくだの坂。arches: 側面のくぐり穴の数"""
    n = max(4, int(rise / .38)); st = [[land, -deep], [land, rise], [0, rise]] + sum([[[-run * i / n, rise * (1 - (i + 1) / n)], [-run * (i + 1) / n, rise * (1 - (i + 1) / n)]] for i in range(n)], []) + [[-run - 1.5, 0], [-run - 1.5, -deep]]; H = []
    for i in range(arches): t = (i + .6) / (arches + .4); h = rise * (1 - t) - 2.2; bw = run / (arches + .6) * .62; h > 2.2 and H.append(K.arch_outline(bw, h + deep * .5, 'pointed', 8) + [-run * t, -deep * .5])
    o = [K.extrude(np.array(st), w, H, mat).rot('x', 90).rot('z', 90).move(-w / 2, 0, 0)]
    q = lambda x, ww, a, b, m: K.sweep([(x, land * .3, rise), (x, 0, rise), (x, -run, 0), (x, -run - 1.5, 0)], [(-ww / 2, a), (ww / 2, a), (ww / 2, b), (-ww / 2, b)], mat=m); o += [q(sg * (w / 2 - .25), .6, -.6, 1.25, 'plaster') for sg in (-1, 1)]
    if lane: o.append(q(0, lane, -.5, .42, 'adobe')); o += [q(sg * lane / 2, .35, -.4, .8, 'plaster') for sg in (-1, 1)]
    for i in range(posts):
        t = i / max(posts - 1, 1)
        for sg in (-1, 1): y, z = -run * t, rise * (1 - t); o += [K.box(1., 1., 3., .08, 'plaster').move(sg * (w / 2 - .25), y, z - .3), K.lantern(1.3, 'gold', n=6).move(sg * (w / 2 - .25), y, z + 2.7)]
    return join(o)
def channel(L, w=2.4):
    """町なかの水路（+x 方向）"""
    return K.box(L, w, 1.4, mat='plaster', z=-1.).move(L / 2, 0, 0) + K.box(L, .4, .5, .05, 'plaster').move(L / 2, w / 2 - .2, .35) + K.box(L, .4, .5, .05, 'plaster').move(L / 2, -w / 2 + .2, .35) + K.box(L, w - .7, .06, mat='pool').move(L / 2, 0, .52) + K.box(2.4, w + 1.4, .3, .05, 'adobe_pale').move(L * .5, 0, .8)
def bridge(L, kind='arch', w=3.4):
    """塔と塔をつなぐ空中の橋（+x 方向、床の上面が z=0）"""
    t = np.linspace(0, 1, 15); o = []
    if kind == 'arch': # 尖った大アーチが下から支える
        sag = L * .30; top = np.c_[t * L, 0 * t]; low = np.c_[t * L, -.7 - sag * (np.abs(2 * t - 1) ** 1.8)]; o.append(K.extrude(np.concatenate([low, top[::-1]]), w * .62, (), 'adobe_pale').rot('x', 90).move(0, w * .31, 0)); o.append(K.box(L, w, .5, mat='plaster').move(L / 2, 0, -.45)); n = max(3, int(L / 3)); o += [m for sg in (-1, 1) for m in ([K.box(L, .22, .22, mat='plaster').move(L / 2, sg * (w / 2 - .1), 1.05)] + [K.box(.22, .22, 1.1, mat='plaster').move((i + .5) * L / (n * 2), sg * (w / 2 - .1), 0) for i in range(n * 2)])]; o += [K.lantern(1., 'gold', n=5).move((i + .5) * L / 4, sg * (w / 2 - .1), 1.2) for i in range(4) for sg in (-1, 1)]
    if kind == 'hall': # 屋根のある空中回廊
        s = Shell(int(L * 7), 'plaster', 'plaster_rose', 'copper', lit=.55); n = max(4, int(L / 3.4)); P = [(t0, w / 2) for t0 in ()]; s.z = 0; s.shaft(4.4, rect(L, w, n, 1), 1, 1, 1, lambda f, i, Lx: pt(w=1.5, h=2.7, z=.9, shape='pointed', frame=.15, bars=1, deep=.4)); o.append(s.mesh().move(L / 2, 0, 0)); o.append(barrel(w * 1.12, L, 4.35, 'copper').rot('z', 90).move(L / 2, 0, 0)); o.append(K.box(L, w + .7, .6, mat='plaster').move(L / 2, 0, -.5)); low = np.c_[t * L, -.4 - L * .20 * (np.abs(2 * t - 1) ** 2.2)]; o += [K.extrude(np.concatenate([low, (low + [0, 0]) * [1, 0] + [0, -.3]])[np.r_[0:15, 29:14:-1]], .5, (), 'plaster').rot('x', 90).move(0, y + .25, 0) for y in (-w * .4, w * .4)]; o += [(K.dome(.7, 'onion', 1, 10, 'copper', rings=6) + K.cyl(.7, .5, 10, mat='plaster', z=-.4)).move((i + .5) * L / 3, 0, 4.4 + w * .5) for i in range(3)]
    if kind == 'rope': # 吊り橋
        z = -L * .06 * (1 - (2 * t - 1) ** 2); n = int(L / .9); u = (np.arange(n) + .5) / n; o += [K.box(.62, w * .7, .12, mat='wood').move(q * L, 0, -L * .06 * (1 - (2 * q - 1) ** 2) - .1) for q in u] + [K.tube(np.c_[t * L, 0 * t + sg * w * .36, z + h], .08, 4, 'rope') for sg in (-1, 1) for h in (-.05, 1.2)] + [K.cyl(.04, 1.2, 3, mat='rope').move(q * L, sg * w * .36, -L * .06 * (1 - (2 * q - 1) ** 2)) for q in u[::3] for sg in (-1, 1)] + [cloth('banner', .8, .3, 1.4, ['cloth_red', 'cloth_saffron', 'cloth_teal'][i % 3], i % 3, 5).move((i + .5) * L / 7, w * .36, 1.) for i in range(7)]
    if kind != 'hall': o += [(K.frame(2., 3.1, 'pointed', .4, .9, 'plaster', 8) + K.pane(2.05, 3.15, 'pointed', .3, 'wood_dark')).rot('z', 90).move(x, 0, 0) for x in (1.35, L - 1.35)]  # 塔へ入る戸口
    return join(o)
# ---- 王宮 ----
def palace(seed=0):
    """頂の王宮: 回廊の基壇、正面の大きなくぼみ門（イーワーン）、左右の翼、大丸屋根と八つの小塔"""
    r = np.random.default_rng(seed); o = []; W, D = 66., 44.
    s = Shell(31, 'plaster', 'plaster_rose', 'copper', lit=.42); s.shaft(10, rect(W, D, 16, 10), 1, .99, 1, lambda f, i, L: pt(w=2.7, h=6.4, z=1., shape='pointed', deep=1.1, frame=.25, bars=1) if i % 16 != 99 else None, plinth=14); o.append(s.mesh()); o.append(flatroof(W * .99 + .3, D * .99 + .3, 9.9, 1.2, .5, 'plaster')); o += [m.move(0, 0, 0) for m in mer(22, W, 1.5, .4, -D / 2 + .4, 11., 'plaster', 1) + mer(22, W, 1.5, .4, D / 2 - .4, 11., 'plaster', 1)] + [m.rot('z', 90) for sg in (-1, 1) for m in mer(14, D, 1.5, .4, sg * (W / 2 - .5), 11., 'plaster', 1)]
    for x, w, h, fl in ((-19, 19, 9.5, 2), (19, 19, 9.5, 2), (0, 30, 13, 3)): q = Shell(40 + int(x), 'adobe_pale', 'plaster', 'copper', lit=.35); q.z = 9.9; dd = 26 if x else 28; q.shaft(h, rect(w, dd, max(5, int(w / 3)), 8), 1, .985, fl, lambda f, i, L, q=q: pt(kind='win', w=1.4, h=2.7, z=.9, shape='pointed', deep=.5, frame=.18, bars=1) if q.r.random() < .82 else None); o.append(q.mesh().move(x, 4, 0)); o.append(flatroof(w * .985 + .5, dd * .985 + .5, 9.8 + h, 1.2, .5, 'plaster', x=x, y=4)); o += [m.move(x, 4, 0) for m in mer(int(w / 2.4), w, 1.3, .4, -dd / 2 + .4, 10.9 + h, 'plaster', 1)]
    def dm(x, y, z, R, kind, mat, drum, wins, ribs=0, h=1., fin=1.1, inlay=None): d = Shell(int(abs(x * 3 + y) + R), 'plaster', 'plaster_rose', mat, lit=.6); d.z = z; d.dome(R, kind, h, mat, ribs, .06, drum=drum, wins=wins, n=48 if R > 5 else 24, rings=16 if R > 5 else 9, fin=fin, inlay=inlay); o.append(d.mesh().move(x, y, 0))
    dm(0, -1, 22.8, 9.8, 'pointed', 'gold', 6.5, 16, 16, 1.1); dm(-19, 0, 19.3, 6., 'onion', 'cloth_teal', 3.6, 12, 12, inlay='gold'); dm(19, 0, 19.3, 6., 'onion', 'cloth_teal', 3.6, 12, 12, inlay='gold')
    for x in (-26.5, 26.5, -12, 12): dm(x, -5.5 if abs(x) > 20 else 12, 19.3 if abs(x) > 20 else 22.8, 2.3, 'pointed', 'plaster_rose', 1.6, 8)
    # 正面の大門
    p = Shell(50, 'plaster', 'plaster_rose', 'copper', lit=.6); p.shaft(29, rect(20, 9, 1, 2), 1, .985, 1, lambda f, i, L: pt(w=13., h=22., z=0., shape='pointed', deep=4.5, pane='tile_blue', frame=.9) if i == 0 else None, plinth=14); o.append(p.mesh().move(0, -D / 2 - 1, 0)); y0 = -D / 2 - 5.5 + 4.4; o += [K.pane(5, 9, 'pointed', .3, 'wood_dark').move(0, y0, 0), K.frame(5, 9, 'pointed', .5, .6, 'gold', 12).move(0, y0 - .2, 0)] + [K.pane(1.8, 4, 'pointed', .3, 'glass_warm').move(x, y0, z) + K.frame(1.8, 4, 'pointed', .2, .5, 'plaster', 8).move(x, y0 - .1, z) for x, z in ((-4.4, 6), (4.4, 6), (0, 11.4), (-2.6, 11.2), (2.6, 11.2))] + [K.box(20.6, 9.6, .9, .15, 'plaster_rose').move(0, -D / 2 - 1, 28.6)] + [m.move(0, -D / 2 - 1, 0) for m in mer(8, 20, 2.2, .6, -4.2, 29.4, 'plaster', 1)] + [K.lantern(2.4, 'gold', n=6).move(0, y0 - 2, 14.8), K.cyl(.05, 5, 4, mat='gold', z=17).move(0, y0 - 2, 0)]
    for x, y, h, R in ((-11.4, -D / 2 - 2.2, 38, 2.1), (11.4, -D / 2 - 2.2, 38, 2.1), (-W / 2, -D / 2, 21, 3.2), (W / 2, -D / 2, 21, 3.2), (-W / 2, D / 2, 21, 3.2), (W / 2, D / 2, 21, 3.2)):
        t = Shell(int(60 + x), 'plaster', 'plaster_rose', 'copper', lit=.35); t.shaft(h * .78, ngon(8), R, R * .82, max(4, int(h / 6)), TW.pat(t, .8, 2., 1.2, 2, .1, 'pointed', 0, 0), plinth=14, belt=2); t.cornice(.7, .9, corb=8, cs=.35); t.balcony(.3, 16, 'wall', 0, h=.9); t.gallery(h * .13, R * .85, 8, 0, deep=.3); t.cornice(.4, .4); t.dome(R * .95, 'onion', 1.1, n=18, rings=10); o.append(t.mesh().move(x, y, 0))
    o += [TW.banner(3.2, 12, 'cloth_red', 0).move(sg * 14.8, -D / 2 - .8, 13) + TW.banner(2.4, 8, 'cloth_saffron', 1).move(sg * 21, -D / 2 - .8, 9.6) for sg in (-1, 1)]; return join(o)
# ---- 崖の細工 ----
CAVE = ('pointed', 'tall', 'twin', 'oriel')
def roof(k, w, h, seed):
    """崖の家の屋根5種: 狭間だけ・素焼きの寄棟・丸屋根・並ぶかまぼこ屋根・日よけの棚"""
    if k == 1: e = .55; P = np.array([(-w / 2 - e, -.7, 0), (w / 2 + e, -.7, 0), (w / 2 + e, 7.4, 0), (-w / 2 - e, 7.4, 0), (-w / 2 + 2.6, 3.3, 2.3), (w / 2 - 2.6, 3.3, 2.3)]); m = K.Mesh(P, np.array([[0, 1, 5], [0, 5, 4], [2, 3, 4], [2, 4, 5], [1, 2, 5], [3, 0, 4], [0, 3, 2], [0, 2, 1]]), names=['terracotta']); return [m.move(0, 0, h + .55), K.box(w + .9, 7.9, .22, .04, 'wood_dark').move(0, 3.35, h + .36), K.tube([(-w / 2 + 2.6, 3.3, h + 2.86), (w / 2 - 2.6, 3.3, h + 2.86)], .16, 6, 'terracotta')] + [K.box(.10, .10, 1., mat='terracotta').move(0, 0, 0).scale(1, 1, 1).move(x, -.62, h + .1) for x in np.linspace(-w / 2, w / 2, 7)]
    if k == 2: return [K.cyl(1.9, .5, 14, mat='plaster', z=h).move(-w * .18, 3., 0), K.dome(1.8, 'pointed', .95, 18, ['copper', 'cloth_teal'][seed % 2], rings=9).move(-w * .18, 3., h + .45), finial(.9).move(-w * .18, 3., h + 2.95)]
    if k == 3: n = max(2, int(w / 2.7)); b = w / n; a = np.linspace(0, PI, 11); pr = np.c_[np.cos(a) * b * .47, np.sin(a) * b * .40]; return [K.extrude(pr, 6.4, (), 'plaster').rot('x', 90).move((i + .5) * b - w / 2, 6.3, h + .3) for i in range(n)]
    if k == 4: return [K.cyl(.09, 2.5, 5, mat='wood').move(x, y, h) for x in (-w * .4, 0, w * .4) for y in (.7, 4.)] + [K.box(.10, 4.2, .12, mat='wood').move(x, 2.3, h + 2.45) for x in np.linspace(-w * .42, w * .42, 8)] + [cloth('awning', w * .55, 3.6, .5, ['cloth_saffron', 'cloth_teal', 'cloth_rose'][seed % 3], seed % 3, 8).move(-w * .12, 4.1, h + 2.62), leafy(.7, seed, 4, 'leaf_green', 'flower_pink').move(w * .3, 1.2, h + .1), pot(.8, 'terracotta', 8, w * .4, 1.6, h)]
    return []
def cave(kind, seed):
    """崖の家: 岩から前へ出た正面と、奥へのびる箱。窓の型は 尖頭・縦長・2連・出窓 の4種、前は手すりつきの張り出し"""
    r = np.random.default_rng(seed); w, h = r.uniform(6, 10), [5.2, 6.8, 4.4, 6.2][CAVE.index(kind)] * r.uniform(.94, 1.08); fl = 1 + int(h > 5.6); v = seed - 3; wall = ['plaster_rose', 'adobe', 'plaster', 'adobe_pale', 'plaster_saffron', 'adobe', 'plaster_lilac', 'plaster_saffron', 'adobe_pale', 'plaster', 'adobe', 'plaster_rose'][v % 12]; rf = [0, 1, 2, 3, 3, 4, 2, 0, 1, 3, 2, 4][v % 12]; c = max(2, round(w / 2.6)); dr = int(r.integers(c)); wn = dict(pointed=dict(w=1.15, h=2.1, z=1., shape='pointed', frame=.16, bars=1), tall=dict(w=.72, h=2.3, z=.75, shape='arch', frame=.12), twin=dict(kind='twin', w=.7, h=1.55, z=1.2, shape='arch', frame=.12), oriel=dict(w=.95, h=1.4, z=1.1, shape='rect', frame=.12, bars=1))[kind]
    s = Shell(seed, wall, 'plaster', lit=.42); s.shaft(h, rect(w, 11, c, 4), 1, .985, fl, lambda f, i, L: (pt(w=1.35, h=2.5, z=0., pane='wood_dark', deep=.5, frame=.2, shape='pointed' if kind != 'tall' else 'arch') if f == 0 and i == dr else pt(**{**dict(deep=.45), **wn})) if i < c and (i == dr or r.random() < .86) or (c <= i < c + 1 or i == 2 * c + 7) and r.random() < .8 else None, plinth=3); o = [s.mesh().move(0, 5.5, 0), K.box(w + 1., 3.4, .35, mat='plaster', z=-.33).move(0, -1.35, 0), K.box(w + .5, 6.2, 13.6, mat='adobe', z=-13.9).move(0, .2, 0), masonry(w + .5, 13.5, seed + 60, (.45, .7), (.7, 1.6), mat='rock_pale').move(0, -2.9, -13.9)] + [masonry(6.2, 13.5, seed + 61 + sg, (.45, .7), (.7, 1.6), mat='rock_pale').rot('z', 90 * sg).move(sg * (w / 2 + .25), .2, -13.9) for sg in (-1, 1)] + [buttress(12.1 if (seed + i) % 2 else 10.7, 1.1, 1.5, .35, seed + i).move(x, -2.9, -12.9) for i, x in enumerate(np.linspace(-w * .42, w * .42, 2 + int(w > 8)))]
    o += [K.box(w + .6, .5, .4, .06, 'plaster').move(0, -.1, h - .1), K.box(w * .985, .3, .8, mat=wall).move(0, .1, h)] + ([K.box(.55, .32, .55, mat=wall).move(x, .1, h + .75) for x in np.linspace(-w * .44, w * .44, int(w / 1.25))] if rf in (0, 2) else []) + roof(rf, w, h, seed)
    if seed % 2: o += [K.wall(w + .8, .95, .22, [dict(x=x, z=.2, w=.5, h=.55, kind='pointed', n=6) for x in np.arange(-w * .42, w * .42, .95)], 'plaster').move(0, -2.9, 0)]
    else: o += [K.box(.1, .1, 1., mat='wood').move(x, -2.9, 0) for x in np.linspace(-w / 2, w / 2, 7)] + [K.box(w + .3, .1, .1, mat='wood').move(0, -2.9, z) for z in (.5, 1.)]
    X = lambda i: -w / 2 + (i + .5) * w / c; q = (dr + 1) % c
    if kind == 'oriel': o += [oriel(2.0, 2.4, 1.2).move(X(q), -.6, h * .5), K.lathe([(1.5, 0), (.9, .7), (1e-3, 1.1)], 4, 'wood_dark').rot('z', 45).scale(1, .75, 1).move(X(q), -.6, h * .5 + 2.45)]
    if kind == 'pointed': o.append(cloth('awning', w * .5, 2., 1., ['cloth_red', 'cloth_teal', 'cloth_stripe', 'cloth_saffron'][seed % 4], seed % 3, 7).move(X(dr), -.1, 3.3))
    if kind == 'tall': o += laundry_line(w * .7, h) if seed % 2 else [vine(2.4, 2.8, seed, 'leaf_green', 'flower_pink', 6).move(X(q), -.15, h + .7)]
    return join(o + [pot(.85, 'terracotta', 8, w * .4, -1.6), pot(.6, 'ceramic_cream', 7, w * .4 - .7, -1.9), leafy(.5, seed, 3, 'leaf_green', 'flower_pink').move(-w * .4, -2., .05)])
def laundry_line(w, h): return [laundry(w, 5, 2.1).move(0, -1.9, 0)]
def scaffold(seed, H=17., W=11.):
    """崖にかけた足場（手前が -y）"""
    r = np.random.default_rng(seed); o = []; nz = int(H / 3.2)
    for x in np.linspace(-W / 2, W / 2, 5): o += [K.cyl(.12, H + 6 + r.uniform(0, 1.5), 5, mat='wood', z=-6).move(x, y, 0) for y in (0, -2.)]
    for k in range(1, nz + 1): z = k * H / nz; o += [K.box(W, .12, .12, mat='wood').move(0, y, z - .15) for y in (-2.1, .1)] + [K.box(W * .96, 2., .1, mat='wood_pale').move(0, -1, z), beam(9, .1).move(-W / 2, 7, z - .2), beam(9, .1).move(W / 2, 7, z - .2)] + [ladder2(H / nz + .9).rot('x', -10).move((-1) ** k * W * .3, -1.4, z - H / nz)] + ([pot(.7, 'terracotta', 6, r.uniform(-3, 3), -1, z), K.box(1.2, .8, .7, mat='adobe_pale').move(r.uniform(-4, 4), -.9, z + .1)] if k < nz else [])
    o += [K.box(W * .27, .1, .1, mat='wood').rot('y', 50 * (-1) ** k).move(W * .25 * (-1) ** k, -2.15, 2 + 3 * k) for k in range(4)]; return join(o)
def repair():
    """塀の修理: 半分だけ積み直した塀、小さな足場、練り土と煉瓦"""
    k = np.linspace(4, -4, 9); return join([K.wall(8, 4, .8, [], 'adobe_pale', np.c_[k, [3.6, 3.6, 3.1, 3.1, 2.4, 1.9, 1.9, 2.7, 3.6]]), K.box(8.2, 1.0, 3, mat='adobe_pale', z=-3), K.box(2.6, .1, 1.7, mat='terracotta').move(1.8, -.44, .9)] + [K.cyl(.07, 4.6, 5, mat='wood').move(x, y, 0) for x in (-3, 0, 3) for y in (-1., -2.2)] + [K.box(6.6, 1.3, .1, mat='wood_pale').move(0, -1.6, 1.9), beam(1.6, .05).move(-3, -.8, 1.85), beam(1.6, .05).move(3, -.8, 1.85), ladder2(2.8).rot('x', -14).move(1.6, -2.9, 0), bricks().move(-3.4, -4, 0), bricks().scale(.7).move(1.4, -1.6, 2.)])
def ladder2(L): return TW.ladder(L, .55)
def hoist(drop=18.):
    """荷揚げの櫓: 縁から腕を出し、綱で籠をつる"""
    o = [K.box(.35, .35, 7.4, mat='wood').rot('x', sg * 9).rot('y', sx * 6).move(sx * 1.7, sg * 1.6, -.4) for sg in (-1, 1) for sx in (-1, 1)] + [K.box(4.9, 4.7, 7.6, .08, 'rock_pale', z=-7.55), masonry(4.9, 7.4, 5, (.4, .6), (.6, 1.3), mat='rock_pale').move(0, -2.35, -7.5), K.box(4.4, 4., .25, mat='wood').move(0, 0, 3.4), K.box(3., 3., .25, mat='wood').move(0, 0, 6.6), K.box(.4, 9., .45, .04, 'wood_dark').move(0, -3., 7.), K.cyl(.55, .4, 10, mat='wood_dark').rot('y', 90).move(-.2, -7.2, 6.8), K.cyl(1.3, .35, 12, mat='wood').rot('y', 90).move(-2.7, .4, 1.8), K.cyl(.35, 3.6, 8, mat='rope').rot('y', 90).move(-2.2, .4, 1.8), K.cyl(.06, drop, 4, mat='rope').move(0, -7.6, 6.8 - drop), K.lathe([(1e-3, 0), (.9, 0), (1.15, 1.1), (1.0, 1.1), (1e-3, .9)], 10, 'rope').move(0, -7.6, 6.8 - drop - 1.6), pot(.9, 'terracotta', 7, .2, -7.5, 7.6 - drop - 1.6), K.lathe([(3., 0), (1e-3, 1.8)], 4, 'cloth_stripe').rot('z', 45).move(0, 0, 7.5), K.lathe([(2.9, -.05), (1e-3, 1.7)], 4, 'wood').rot('z', 45).move(0, 0, 7.5)]; return join(o)
# ---- 市場と小物 ----
def stall(seed):
    r = np.random.default_rng(seed); m = ['cloth_stripe', 'cloth_red', 'cloth_saffron', 'cloth_teal', 'cloth_violet'][seed % 5]; w = 3.6; return join([K.cyl(.06, 2.8 if y > 0 else 2.2, 4, mat='wood').move(x, y, 0) for x in (-w / 2, w / 2) for y in (-1.2, 1.2)] + [cloth('awning', w * 1.1, 3., 1., m, seed % 3, 8).move(0, 1.4, 2.95)] + [q.move(0, -.5, 0) for q in goods(r, 3.2)] + [pot(.7, 'terracotta', 7, 1.4, .8), K.box(.9, .7, .6, .03, 'wood_pale').move(-1.2, .7, 0)])
def cart():
    o = [K.box(1.6, 2.8, .15, mat='wood', z=.95), K.box(.08, 2.8, .6, mat='wood', z=1.05).move(-.78, 0, 0), K.box(.08, 2.8, .6, mat='wood', z=1.05).move(.78, 0, 0), beam(2.4, .06).move(-.5, -1.2, 1.), beam(2.4, .06).move(.5, -1.2, 1.)]; a = np.linspace(0, TAU, 17)
    for sg in (-1, 1): o.append(K.tube(np.stack([0 * a + sg * .95, .75 * np.cos(a), .78 + .75 * np.sin(a)], -1), .07, 5, 'wood_dark', caps=False)); o += [K.box(.07, .07, 1.4, mat='wood', z=-.7).rot('x', 45 * i).move(sg * .95, 0, .78) for i in range(4)]
    o += [K.dome(.45, 'hemi', .8, 8, m, rings=4).move(x, y, 1.1) for x, y, m in ((-.3, -.7, 'rope'), (.35, -.4, 'cloth_stripe'), (-.2, .4, 'rope'), (.3, .8, 'terracotta'))]; return join(o)
def well(): return K.lathe([(1.3, -1), (1.3, .9), (1.0, .9), (1.0, .3), (1e-3, .3)], 14, 'adobe_pale') + K.lathe([(1.0, .45), (1e-3, .45)], 14, 'pool') + K.cyl(.09, 2.6, 5, mat='wood').move(-1.1, 0, 0) + K.cyl(.09, 2.6, 5, mat='wood').move(1.1, 0, 0) + beam(2.6, .09).rot('z', 90).move(-1.3, 0, 2.5) + K.cyl(.02, 1.4, 3, mat='rope', z=1.1) + K.lathe([(1e-3, 0), (.16, 0), (.2, .3), (1e-3, .26)], 7, 'wood').move(0, 0, .9)
def fountain():
    """三段の噴水"""
    o = [K.lathe([(3.4, -1), (3.4, .7), (3.6, .85), (3.0, .85), (2.95, .2), (1e-3, .2)], 8, 'plaster').rot('z', 22.5), K.lathe([(3.0, .62), (1e-3, .62)], 8, 'pool').rot('z', 22.5)]
    for z, r in ((1.9, 1.5), (3.1, .85)): o += [K.lathe([(.22, z - 1.6), (.18, z - .4), (r * .5, z - .2), (r, z), (r * 1.02, z + .1), (r * .9, z + .1), (1e-3, z - .05)], 14, 'cloth_teal' if r > 1 else 'plaster'), K.lathe([(r * .9, z + .04), (1e-3, z + .04)], 14, 'pool')] + [TW.streams(.22, z - (.65 if r > 1 else 2.0), .35, i, 1).move(0, -r, z + .08).rot('z', 60 * i) for i in range(6)]
    return join(o + [K.lathe([(.12, 3.), (.10, 3.6), (.25, 3.8), (.05, 4.2), (1e-3, 4.25)], 8, 'gold')])
def bed(seed=0): return K.box(5., 1.5, .6, .06, 'plaster', z=-.2) + K.box(4.7, 1.2, .1, mat='adobe_dark', z=.36) + join([leafy(.55, seed + i, 4, ['leaf_green', 'leaf_silver'][i % 2]).move(i * 1.1 - 1.65, 0, .4) for i in range(4)]) + join([K.dome(.12, 'hemi', .9, 5, ['flower_pink', 'flower_white', 'flower_violet'][(seed + i) % 3], rings=3).move(math.sin(i * 7.3) * 2.1, math.cos(i * 4.1) * .45, .85 + .12 * math.sin(i * 3.)) for i in range(18)])
def dais(): return K.box(9.5, 3.4, 3.2, .08, 'plaster', z=-2.) + K.box(9.9, 3.8, .25, .06, 'plaster_rose', z=.98) + K.box(7.6, 2.2, .05, mat='carpet', z=1.22) + join([K.box(1.8, .5, .4 * (3 - i), mat='plaster').move(-3.2, 1.95 + .5 * i, 0) for i in range(3)])
def lamppost(): return K.box(.7, .7, .5, .05, 'plaster', z=-.2) + K.cyl(.10, 3.4, 6, mat='iron') + K.lantern(1., 'gold', n=6).move(0, 0, 3.3)
def crates(seed): r = np.random.default_rng(seed); return join([K.box(.9, .7, .6, .03, 'wood_pale').rot('z', r.uniform(-20, 20)).move(x, y, z) for x, y, z in ((0, 0, 0), (.95, .1, 0), (.4, .05, .6))] + [pot(.8, 'ceramic_cream', 7, -1., .2), pot(.6, 'terracotta', 7, -.8, -.6), K.dome(.4, 'hemi', 1.1, 8, 'rope', rings=4).move(1.6, -.6, 0)])
def rugs(): return join([cloth('rug', 1.8, .6, 2.4, m, v, 7).move(x, 0, 2.2) for x, m, v in ((-2.2, 'carpet', 0), (0, 'cloth_red', 1), (2.2, 'cloth_violet', 2))] + [K.cyl(.06, 2.3, 4, mat='wood').move(x, 0, 0) for x in (-3.3, 0, 3.3)] + [beam(6.6, .05).rot('z', 90).move(-3.3, 0, 2.22)] + [K.cyl(.25, 1.8, 8, mat='carpet').rot('x', 90).move(x, -.8, .25) for x in (-1, -.45, .1)])
def firepit(): return join([K.rock(.28, i, 1, .3, .7, 'rock').move(.9 * math.cos(i * .785), .9 * math.sin(i * .785), .05) for i in range(8)] + [K.lathe([(.8, .03), (.4, .12), (1e-3, .14)], 9, 'shade')] + [K.cyl(.07, 1.1, 5, mat='wood_dark').rot('y', 78).rot('z', 60 * i).move(-.45 * math.cos(i), -.4 * math.sin(i), .1) for i in range(3)] + [fire(1.15).move(0, 0, .1), pot(.5, 'iron', 7, .1, -1.3)])
def trough(): return K.box(3., 1., .8, .06, 'adobe') + K.box(2.6, .6, .1, mat='pool', z=.74)
def hay(): return K.dome(1.5, 'pointed', .8, 10, 'grass_dry', rings=6, ribs=7, rib=.12) + K.cyl(.05, 2.4, 4, mat='wood').rot('y', 20).move(1.1, 0, 0)
def bricks(): r = np.random.default_rng(3); return join([K.box(.55, .28, .2, mat='adobe_pale').rot('z', 90 * (k % 2)).move((i % 4) * .6 - .9, (i // 4) * .34 - .4, k * .2) for k in range(3) for i in range(12) if r.random() < .9] + [K.lathe([(1e-3, 0), (.7, 0), (.75, .25), (1e-3, .2)], 8, 'wood').move(1.9, 0, 0), K.dome(.6, 'hemi', .5, 9, 'adobe_dark', rings=4).move(1.9, 0, .1)])
def tent(mat): return cloth('tent', 6, 5, 1.2, mat, 0, 14) + K.cyl(.08, 2.75, 5, mat='wood') + K.box(3.4, 2.6, .08, mat='carpet').move(0, 0, .02) + join([pot(.6, 'terracotta', 7, 1.6, -1.6), K.dome(.4, 'hemi', .7, 7, 'cloth_red', rings=4).move(-1, .6, .08), K.dome(.4, 'hemi', .7, 7, 'cloth_saffron', rings=4).move(-.2, .9, .08)])
def sail(w, d, mat, var): 
    """通りにわたした日よけ"""
    return cloth('awning', w, d, d * .25, mat, var, 9).move(0, d / 2, 4.6) + join([K.cyl(.08, 4.7 if y > 0 else 4.7 - d * .2, 4, mat='wood').move(x, y, 0) for x in (-w / 2, w / 2) for y in (-d / 2, d / 2)])
def field(kind, seed, w=14., d=9.):
    """畑の1枚: 土のあぜ、うね、作物"""
    r = np.random.default_rng(seed); o = [K.box(w, .6, .8, .1, 'adobe_dark', z=-.4).move(0, sg * d / 2, 0) for sg in (-1, 1)] + [K.box(.6, d, .8, .1, 'adobe_dark', z=-.4).move(sg * w / 2, 0, 0) for sg in (-1, 1)] + [K.box(w - .4, d - .4, 3., mat='adobe_dark', z=-2.94)]
    if kind == 'water': return join(o + [K.box(w - .5, d - .5, .1, mat='pool', z=.12)] + [K.tuft(.7, int(i), 5, .3, 'reed', .06, .4).move(*(r.uniform(-.45, .45, 2) * [w, d]), .1) for i in range(26)])
    m, h, b = dict(green=('leaf_green', .6, 6), grain=('grass_dry', 1.0, 7), silver=('leaf_silver', .5, 6))[kind]; n = int(d / 1.1)
    for j in range(n): y = (j + .5) / n * (d - 1) - (d - 1) / 2; o.append(K.box(w - 1.2, .5, .22, mat='adobe', z=.02, taper=.1).move(0, y, 0)); o += [K.tuft(h * r.uniform(.8, 1.2), int(r.integers(999)), b, .5, m, .05, .4).move(x + r.normal(0, .1), y, .2) for x in np.arange(-w / 2 + 1, w / 2 - .8, .95)]
    return join(o)
def shaduf(): return K.box(.3, .3, 3.4, mat='wood').move(-.7, 0, 0) + K.box(.3, .3, 3.4, mat='wood').move(.7, 0, 0) + beam(1.8, .1).rot('z', 90).move(-.9, 0, 3.3) + K.cyl(.10, 7.5, 6, mat='wood').rot('x', 68).move(0, 3., 2.2) + K.dome(.6, 'hemi', 1, 8, 'adobe_dark', rings=5).move(0, 2.7, 1.9) + K.cyl(.03, 3.6, 4, mat='rope').move(0, -3.9, 1.3) + K.lathe([(1e-3, 0), (.25, 0), (.32, .45), (1e-3, .4)], 8, 'wood').move(0, -3.9, .9) + K.lathe([(1.6, -1), (1.6, .5), (1.2, .5), (1.2, .1), (1e-3, .1)], 12, 'adobe') .move(0, -3.9, 0) + K.lathe([(1.2, .3), (1e-3, .3)], 12, 'pool').move(0, -3.9, 0)
def pen(): return join([K.box(.18, .18, 1.5, mat='wood', z=-.3).move(6 * math.cos(a), 5 * math.sin(a), 0) for a in np.arange(16) * TAU / 16] + [K.tube([(6 * math.cos(a), 5 * math.sin(a), h) for a in np.linspace(.4, TAU, 18)], .06, 4, 'wood') for h in (.5, 1.)] + [trough().move(1, 2.6, 0), hay().scale(.8).move(-2.5, 2, 0)])
def goat(seed, mat='fur_white', graze=False): z = .62; hd = (0, -.62, .95 if not graze else .18); return light(F.blob([('ell', (0, 0, z), (.17, .36, .19)), ('cap', (0, -.28, z + .05), hd, .11, .075), ('ell', hd, (.07, .13, .075)), ('cap', (0, .34, z + .05), (0, .46, z + .02), .03, .02)] + [('cap', (sx * .1, sy * .24, z - .1), (sx * .1, sy * .25 + .02, .03), .05, .032) for sx in (-1, 1) for sy in (-1, 1)] + [('cap', (sx * .04, hd[1] + .04, hd[2] + .06), (sx * .09, hd[1] + .16, hd[2] + .2), .02, .01) for sx in (-1, 1)], .05, .045, mat), .05)
def drift(seed=0):
    """風下の吹きだまり"""
    a = np.linspace(0, 1, 9); b = np.linspace(-1, 1, 11); A, B = np.meshgrid(a, b, indexing='ij'); h = np.sin(PI * np.clip(A * .8 + .2, 0, 1)) ** 1.5 * np.cos(B * PI / 2) * (1 + .15 * np.sin(B * 5 + seed)); return K.grid(np.stack([B * 5 * (1 - .25 * A), -A * 5 + .8, h * 1.5 - .12], -1), mat='sand_pile')
def rubble(seed): r = np.random.default_rng(seed); return join([K.rock(r.uniform(.25, .9), int(i), 1, .3, .8, ['adobe', 'adobe_dark'][i % 2]).move(*(r.normal(0, 1.4, 2)), r.uniform(-.1, .3)) for i in range(9)] + [K.box(1.4, .8, .6, .05, 'adobe').rot('y', 24).move(.4, .6, .3)])
def boat(): return K.lathe([(1e-3, 0), (1, .1), (1.2, .8), (1.1, .8), (1e-3, .2)], 12, 'wood').scale(1.1, 2.6, 1)
def heap(r=1.3, h=.85, seed=0, mat='sand_pile'):
    """安息角で崩れた砂の山"""
    q = np.linspace(0, 1, 8); m = K.lathe(np.c_[np.maximum(r * 1.45 * (1 - q), 1e-3), h * (q ** 1.25 * .94 + .06 * np.sin(q * PI / 2)) - .06], 18, mat); return m.warp(lambda P: np.c_[P[:, :2] * (1 + .13 * np.sin(np.arctan2(P[:, 1:2], P[:, :1]) * 3 + seed) + .07 * np.sin(np.arctan2(P[:, 1:2], P[:, :1]) * 5 + 2 * seed)), P[:, 2]])
def spade(): return K.cyl(.04, 1.7, 6, mat='wood').rot('y', 14).move(0, 0, -.1) + K.box(.3, .05, .5, .02, 'iron').rot('y', 14).move(-.05, 0, -.38) + K.box(.26, .07, .07, .02, 'wood').rot('y', 14).move(.41, 0, 1.55)
def telescope(): return join([K.cyl(.05, 1.4, 5, mat='wood').rot('x', 16).rot('z', 120 * i) .move(0, 0, -.05) for i in range(3)] + [K.cyl(.13, 1., 8, mat='gold').rot('x', 84).move(0, .2, 1.4), K.cyl(.17, .9, 8, mat='gold').rot('x', 84).move(0, -.75, 1.5)])
def cypress(h=8.):
    m = leafy(1., 5, 34, 'leaf_green'); return m.warp(lambda P: np.c_[P[:, :2] * (1.02 - .55 * np.clip(P[:, 2:], 0, 1) ** 2), .7 + P[:, 2] * (h - .7)]).tint(.12) + K.lathe([(.12, -.5), (.12, .8), (.62, 1.2), (.82, h * .35), (.58, h * .62), (.2, h * .86), (1e-3, h * .93)], 8, 'leaf_green').tint(.05)
PEOPLE = dict(walk1=dict(pose='walk', robe='cloth_cream', scarf='cloth_saffron'), walk2=dict(pose='walk', robe='cloth_teal', scarf='cloth_cream', woman=True), carryh=dict(pose='carry_head', robe='cloth_rose', scarf='cloth_cream', woman=True), carry=dict(pose='carry', robe='cloth_cream', scarf='cloth_teal', prop='basket', hat='turban'), sit=dict(pose='sit', robe='cloth_saffron', scarf='cloth_cream', hat='turban'), stand=dict(pose='stand', robe='cloth_violet', scarf='cloth_rose', prop='staff'), guard=dict(pose='stand', robe='cloth_red', scarf='cloth_cream', prop='staff', hat='turban', woman=False), lead=dict(pose='lead', robe='cloth_cream', scarf='cloth_red', hat='turban', woman=False), point=dict(pose='point', robe='cloth_teal', scarf='cloth_saffron', hat='hood'), child=dict(pose='walk', robe='cloth_saffron', scarf='cloth_red', h=1.12), childp=dict(pose='point', robe='cloth_rose', scarf='cloth_cream', h=1.1))
def people(): return {k: light(F.person(seed=11 + i, res=.05, **v), .036) for i, (k, v) in enumerate(PEOPLE.items())}
def camels(): return dict(camel_w=light(F.camel('walk', 1, True, res=.09), .085), camel_w2=light(F.camel('walk', 5, True, 'fur_white', 'cloth_teal', res=.09), .085), camel_s=light(F.camel('sit', 2, False, res=.09), .085), camel_d=light(F.camel('drink', 3, False, res=.09), .085))

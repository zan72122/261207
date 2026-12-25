"""大塔の一族。1本ずつ輪郭が違う。どれも t_xxx(H, seed) -> Mesh（原点=足もと中心、H=飾りの先までの高さ）"""
import numpy as np, math
import core.kit as K
from core.kit import join
from zones.z4_city.geom import *
from zones.z4_city.stone import sheet, falls, flames, fire, ball, dabs
PI = math.pi
def pat(s, w=1.3, h=2.6, z=1.5, every=2, drop=.25, shape='arch', frame=.0, bars=1, twin=0., phase=None, deep=.5, tall=0.):
    """窓の並べ方: every 枚おき、階ごとにずらし、ときどき抜き、ときどき背を高く"""
    r = s.r
    def f(fl, i, L):
        o = (fl * phase if phase is not None else int(r.integers(0, 2) * 0 + (fl % 2))) if every > 1 else 0
        if (i + o) % every or r.random() < drop: return None
        k = r.random(); hh = h * (1.45 if k < tall else (.8 if k > .85 else 1)); return pt(kind='twin' if r.random() < twin else 'win', w=w * .7 if twin and k < twin else w, h=hh, z=z, shape=shape, frame=frame, bars=bars, deep=deep)
    return f
def door(s, w=2.6, h=4.6, face=0, base=None):
    def f(fl, i, L):
        if fl == 0 and i % L == face: return pt(kind='win', w=w, h=h, z=0., shape='pointed', frame=.35, bars=0, deep=.9, pane='wood_dark')
        return base(fl, i, L) if base else None
    return f
def flags_on(s, z, r, n=4, L=5., mats=('cloth_red', 'cloth_saffron')):
    for k in range(n): a = 360 * k / n + 20; m = K.cyl(.09, L * 1.5, 5, mat='wood').rot('y', 0) + cloth('flag', L, L * .6, L * .45, mats[k % len(mats)], k % 3, 8).move(.05, 0, L * 1.0); q = math.radians(a); s.o.append(m.rot('z', 196).move(r * math.cos(q), r * math.sin(q), z))
def streams(w, h, out=1., seed=0, foam=1): return sheet(w, h, out, seed, min(foam, 1))
def banner(w, h, mat, var=0): return cloth('banner', w, .25 * h, h, mat, var, 9) + K.cyl(.07, w * 1.15, 5, mat='wood').rot('y', 90).move(-w * .575, 0, .03)
# ---------------------------------------------------------------- 目玉
def t_moon(H=124, seed=1):
    """主塔「月抱きの塔」: 束ね柱の胴が三度くびれ、頂で大きな三日月が光る玉を抱く"""
    s = Shell(seed, 'plaster', 'adobe_pale', 'cloth_teal', lit=.30); k = H / 124.
    s.shaft(9 * k, ngon(16), 13.2, 12.0, 2, door(s, 3.2, 5.6, 0, pat(s, 1.6, 2.6, 1.2, 2)), plinth=9, belt=1); s.cornice(1.0, 1.2, corb=16)
    s.shaft(30 * k, lobe(12, b=.17, j=5), 11.6, 9.4, 6, pat(s, 1.5, 3.4, 1.2, 1, .42, frame=.18, tall=.2), bulge=.02, belt=2); s.R *= .97; s.sec = ngon(24); s.cornice(1.5, 1.8, corb=24); s.balcony(1.0, 40, 'post', 0)
    s.R = 8.4; s.shaft(24 * k, rib(12, rr=1.12), 8.1, 6.9, 5, pat(s, 1.35, 3.0, 1.2, 1, .45, frame=.15), twist=.35, belt=0); s.sec = ngon(24); s.R = 7.0; s.cornice(1.9, 1.8, corb=20); s.balcony(.8, 36, 'post', 0)
    s.gallery(7 * k, 6.4, 10, 1.6, 'pointed', .9); s.sec = ngon(20); s.cornice(.9, 1.0, 'roof'); s.R = 5.6
    s.shaft(15 * k, star(10, q=.86), 5.4, 4.1, 4, pat(s, .9, 2.4, .8, 5, .2, bars=0), twist=.5); s.sec = ngon(20); s.R = 4.0; s.cornice(1.5, 1.4, corb=14, cs=.35)
    p = np.array([(4.4, 0), (4.6, .8), (3.6, 1.8), (2.0, 2.8), (1.25, 4.4), (1.1, 6.), (1.7, 6.8), (1.9, 7.4), (1.3, 8.2), (.75, 9.2), (.9, 9.8), (.3, 10.4), (1e-3, 10.6)]) * [1, k]; s.o.append(K.lathe(K.spline(p, 24).clip(1e-3) + [0, s.z], 24, 'cloth_teal', 12, .05)); s.o.append(K.lathe([(1.12, s.z + 5.4 * k), (1.35, s.z + 5.7 * k), (1.35, s.z + 6.2 * k), (1.1, s.z + 6.4 * k)], 16, 'gold')); z = s.z + 9.6 * k; R = (H - z) / 1.62
    a = np.linspace(-2.42, 2.42, 90); w = .20 * R * np.cos(a / 2.5 * PI / 2) ** .75 + .03; q = np.array([(1, .42), (.70, 1), (-.70, 1), (-1, .42), (-1, -.42), (-.70, -1), (.70, -1), (1, -.42)]); u, v = w[:, None] * q[None, :, 0], .52 * w[:, None] * q[None, :, 1]; rr = R + u  # 三日月: 表裏は平ら、縁は45度の面取り
    m = K.grid(np.stack([rr * np.sin(a)[:, None], v, z + R - rr * np.cos(a)[:, None]], -1), wrapv=True, mat='gold'); T = m.P[m.F] - m.P.mean(0); m.F = m.F if np.einsum('ij,ij->i', T[:, 0], np.cross(T[:, 1], T[:, 2])).sum() > 0 else m.F[:, ::-1]; s.o.append(m)
    c0, rb = z + R * .95, lambda t: R * .40 * np.sin(t) ** .8; hb = lambda t: c0 - R * .50 * np.cos(t); t = np.linspace(.12, PI - .12, 15)  # 灯り: 骨の太い金の籠の中に、割れた炎の芯
    for q in range(8): s.o.append(K.tube(np.stack([rb(t) * math.cos(q * PI / 4 + .2), rb(t) * math.sin(q * PI / 4 + .2), hb(t)], -1), .030 * R, 6, 'gold'))
    for t1 in (.95, PI / 2, PI - .95): b = np.linspace(0, TAU, 33); s.o.append(K.tube(np.stack([rb(t1) * np.cos(b), rb(t1) * np.sin(b), 0 * b + hb(t1)], -1), .022 * R, 6, 'gold', caps=False))
    s.o += [K.lathe([(1e-3, c0 - R * .53), (R * .16, c0 - R * .50), (R * .24, c0 - R * .36), (R * .20, c0 - R * .35), (1e-3, c0 - R * .42)], 20, 'gold'), K.lathe([(R * .13, c0 + R * .46), (R * .10, c0 + R * .52), (R * .03, c0 + R * .60), (1e-3, c0 + R * .70)], 16, 'gold'), flames(R * .27, R * .74, 5, 9).move(0, 0, c0 - R * .40), ball(R * .13).move(0, 0, c0 - R * .26)]
    s.o.append(K.cyl(.07 * R, .42 * R, 8, mat='gold', z=z + .1 * R))
    for q in range(8): # 根もとの飛び梁
        a = np.linspace(0, 1, 9); P = np.stack([0 * a, -(20.5 - 9.8 * a ** .9), 4 + 26 * k * a ** .62 - 2], -1); s.o.append(K.sweep(P, [(-.55, -1.2), (.55, -1.2), (.55, .5), (-.55, .5)], mat='plaster').rot('z', q * 45 + 22.5)); s.o.append((K.box(2.6, 2.6, 13 + 19, .1, 'plaster', z=-19) + K.dome(1.35, 'spire', .8, 8, 'cloth_teal', rings=6).move(0, 0, 13)).move(0, -20.5, 0).rot('z', q * 45 + 22.5))
    return s.mesh()
def t_star(H=95, seed=2):
    """縦ひだの塔: 星形の断面が段ごとに向きを変え、露台が輪のように巻く"""
    s = Shell(seed, 'adobe_pale', 'plaster', 'copper', lit=.22); k = H / 95.
    s.shaft(5 * k, ngon(12), 8.6, 8.2, 1, door(s, 2.6, 4), plinth=12); R = 7.6; hs = (24, 19, 14, 9.5)
    for j, h in enumerate(hs):
        sec = [star(10, q=.83), lobe(12, b=.2, j=3), star(12, q=.86, rot=.2), rib(8, rr=1.12)][j]; s.shaft(h * k, sec, R, R * .86, max(2, int(h * k / 5)), pat(s, [1.1, .9, .8, 1.1][j], 2.6, 1.2, [4, 3, 5, 2][j], .15, bars=0, phase=1), bulge=.01); s.R = R * .87; s.sec = ngon(20); s.cornice(.8, .9, corb=16, cs=.4); s.balcony(.9, 28, 'post', 0); R *= .76
    s.R = R; s.gallery(4.6 * k, R * 1.05, 8, 0, deep=.4); s.sec = ngon(16); s.cornice(.6, .6); z = s.z; s.dome(R * 1.02, 'spire', max(.4, (H - z - R * .55) / (R * 1.02 * 4.4)), 'copper', 8, .08); return s.mesh()
def t_onion(H=76, seed=3):
    """玉葱の塔: 太い八角の胴に、胴より大きなねじり縞の玉葱"""
    s = Shell(seed, 'adobe_pale', 'plaster_rose', 'cloth_teal', lit=.25); k = H / 76.; f = pat(s, 1.5, 3., 1.4, 1, .45, 'pointed', .2, twin=.2)
    s.shaft(28 * k, ngon(8), 9.2, 7.9, 5, door(s, 2.8, 4.6, 0, f), plinth=12, belt=2); s.cornice(1.0, 1.2, corb=16); s.gallery(5.5 * k, 7.6, 12, 2.2, 'horseshoe', .7); s.cornice(.9, .9, corb=0)
    s.R = 6.6; s.shaft(5 * k, ngon(16), 6.6, 6.6, 1, pat(s, 1.2, 2.8, .9, 2, .1)); s.band(s.z - .4, ngon(16), 6.6, .4, .7, 'roof'); R = 9.0; z = s.z; h = (H - z) / (R * (2.1 + .55)); s.dome(R, 'onion', h * 1.03, 'cloth_teal', 12, .10, twist=.055, n=60, rings=22, inlay='gold')
    for a in range(4): q = Shell(seed + a, 'plaster', 'plaster_rose', 'copper'); q.shaft(9, ngon(8), 1.5, 1.3, 2, pat(q, .6, 1.6, 1., 3, .1, bars=0)); q.dome(1.6, 'onion', 1, ribs=0, n=12, rings=8); s.o.append(q.mesh().move(8.8, 0, 28 * k).rot('z', 45 + 90 * a))
    return s.mesh()
def t_spiral(H=66, seed=4):
    """螺旋の坂の塔: 円すいを坂道が五周し、頂に小さな東屋"""
    s = Shell(seed, 'adobe', 'adobe_pale', 'plaster_rose', lit=.3); T = 5.; Hb = H - 11; R0, R1 = 15.5, 4.2; n = 40; N = int(T * n); q = np.arange(N + 1) / N; a = q * T * TAU - 1.0; z = Hb * q ** .95; r = R0 + (R1 - R0) * q; wd = 2.1
    # 壁: 坂の外面（1周ぶん下の坂まで下りる）と路面、手すり
    zl = np.where(q * T > 1, Hb * np.clip(q - 1 / T, 0, 1) ** .95, -10); c = np.stack([np.cos(a), np.sin(a)], -1); ro = r + 0.; P0 = np.c_[c * (ro + .35)[:, None], zl]; P1 = np.c_[c * ro[:, None], z]; C = np.stack([P0[:-1], P0[1:], P1[1:], P1[:-1]], 1); keys = []
    for i in range(N): hh = z[i] - max(zl[i], 0); keys.append(pt(w=1.2, h=2.4 + (i % 7 == 0), z=max(0, 0) + 3.2 + 1.2 * ((i * 7) % 3) + (10 if zl[i] < 0 else 0), shape='arch', bars=1, frame=.15) if (i % 4 == 1 and hh > 7 and s.r.random() < .8) else None)
    s.cells(C, keys); ri = r - wd - .5; s.o.append(K.grid(np.stack([P1, np.c_[c * ri[:, None], z]], 1), mat='adobe_pale', flip=False)); zz = z + 1.1; e = .3; g = np.stack([P1, np.c_[c * ro[:, None], zz], np.c_[c * (ro - e)[:, None], zz], np.c_[c * (ro - e)[:, None], z - .02]], 1); s.o.append(K.grid(g, mat='adobe_pale'))
    s.o.append(K.lathe([(R0 - 2, -4), (R0 * .82, Hb * .22), (R1 - 1.5, Hb - .4), (1e-3, Hb - .4)], 24, 'adobe')); s.z = Hb - .6; s.R = R1 - 1; s.shaft(1.4, ngon(12), R1 + .3, R1 + .3, 1); s.gallery(4.4, 3.2, 8, 0, deep=.4); s.sec = ngon(8); s.cornice(.7, .5); s.dome(3.0, 'pointed', max(.5, (H - s.z - 1.7) / 4.7), 'plaster_rose', 8, .06, n=24)
    s.o.append(K.quads(np.array([[P1[-1][0], P1[-1][1], zl[-1]], [c[-1][0] * ri[-1], c[-1][1] * ri[-1], zl[-1]], [c[-1][0] * ri[-1], c[-1][1] * ri[-1], z[-1]], P1[-1]]), [[0, 1, 2, 3], [3, 2, 1, 0]], names=['adobe'])); return s.mesh()
def t_wind(H=62, seed=5):
    """風の塔: 四角い胴の上に、縦の羽根が並ぶ背の高い風受けが三つ重なる"""
    s = Shell(seed, 'adobe', 'adobe_pale', 'cloth_teal', lit=.25); k = H / 62.; f = pat(s, 1.2, 2.4, 1.3, 1, .5, 'arch', 0, 1, twin=.25)
    s.shaft(24 * k, rect(11.4, 11.4, 4, 4, bev=.7), 1, .90, 5, door(s, 2.5, 4.2, 1, f), plinth=12, belt=2); s.R = 1; w = 10.6
    for fl in (1, 3):
        for a in range(4):
            for j in range(6): s.o.append(K.cyl(.13, 1.5, 6, mat='wood').rot('x', 90).move((j - 2.5) * 1.6, -5.1 + fl * .1, (4.6 + fl * 5) * k).rot('z', 90 * a))
    for j, (w, h) in enumerate(((10.4, 13), (7.6, 9), (5.0, 6))):
        h *= k; z = s.z; s.o += [K.box(w + 1.2, w + 1.2, .5, .1, 'adobe_pale').move(0, 0, z), K.box(w * .72, w * .72, h, mat='shade').move(0, 0, z), K.box(w + 1.0, w + 1.0, .6, .1, 'adobe_pale').move(0, 0, z + h - .3), K.box(w + .5, w + .5, .35, mat='adobe').move(0, 0, z + h * .30), K.box(w + .5, w + .5, .35, mat='adobe').move(0, 0, z + h * .72)]
        nf = 7 - j
        for a in range(4):
            for i in range(nf): s.o.append(K.box(.34, w * .18, h, mat='adobe').move((i / (nf - 1) - .5) * (w - .34), -w * .41, z).rot('z', 90 * a))
            for i in range(nf - 1): s.o.append(K.extrude(K.arch_outline(w / nf * .95, h * .14, 'pointed', 6), .3, (), 'adobe').rot('x', 90).scale(1, 1, 1).move((i + .5 - (nf - 1) / 2) * (w - .34) / (nf - 1), -w * .36, z + h * .72 + .3).rot('z', 90 * a))
        s.z += h + .3
        if j < 2:
            for a in range(4): s.o.append((K.box(.9, .9, 2.2, .1, 'adobe_pale') + K.dome(.55, 'pointed', 1, 8, 'cloth_teal', rings=5).move(0, 0, 2.2)).move(w / 2, w / 2, s.z).rot('z', 90 * a))
    s.dome(2.3, 'pointed', 1.0, 'cloth_teal', n=16, fin=1.); return s.mesh()
def t_pierced(H=80, seed=6):
    """透かしの冠の塔: 上へ広がる首と、炎のような透かし細工の冠"""
    s = Shell(seed, 'plaster', 'plaster_rose', 'gold', lit=.25); k = H / 80.
    s.shaft(48 * k, lobe(8, b=.13, j=5), 8.2, 5.6, 9, door(s, 2.4, 4.4, 0, pat(s, 1.4, 3.0, 1.2, 1, .45, 'pointed', .2)), plinth=12, prof=lambda t: 1 - .10 * math.sin(PI * min(t * 1.15, 1)) + .30 * max(0, t - .82) / .18, sub=1, belt=3); s.sec = ngon(16); s.R = 5.6 * 1.28; s.cornice(1.0, 1.0, corb=16); s.balcony(.8, 32, 'post', 0); z0 = s.z
    for tier, (r, h, n, out) in enumerate(((6.4, 11 * k, 12, .22), (4.2, 9 * k, 9, .05))):
        W = 2 * r * math.sin(PI / n) * 1.12; m = K.extrude(np.array([[-W / 2, 0], [W / 2, 0], [W * .52, h * .45], [W * .40, h * .66], [W * .16, h * .82], [0, h], [-W * .16, h * .82], [-W * .40, h * .66], [-W * .52, h * .45]]), .55, [K.arch_outline(W * .66, h * .52, 'pointed', 8) + [0, h * .06], K.arch_outline(W * .26, W * .30, 'round')[::2] + [0, h * .63]], 'plaster').rot('x', 90); m = m.warp(lambda P: np.c_[P[:, 0], P[:, 1] - out * P[:, 2] * np.clip(P[:, 2] / h, 0, 1), P[:, 2]]).move(0, -r + .27, z0 + tier * 1.5); s.o += [m.rot('z', 360 * i / n + 11 * tier) for i in range(n)]
        s.o += [K.dome(.38, 'onion', 1, 8, 'gold', rings=6).move(0, -r - out * h, z0 + h + tier * 1.5 - .2).rot('z', 360 * i / n + 11 * tier) for i in range(n)]
    s.cap(s.ring(ngon(16)[0] * 6.6, z0 + .2)); s.z = z0 + .2; s.o.append(K.cyl(2.2, 1.6, 12, mat='plaster_rose', z=z0)); s.o.append(K.lathe(K.spline([(1.6, z0 + 1.4), (2.3, z0 + 3.4), (1.7, z0 + 6.5), (.5, z0 + 9.5), (1e-3, z0 + 11)], 14).clip(1e-3), 24, 'glass_warm')); s.o.append(K.lathe([(.35, z0 + 9), (.28, z0 + 16 * k), (.9, z0 + 17 * k), (1.0, z0 + 17.6 * k), (.3, z0 + 18.5 * k), (.2, z0 + 22 * k), (1e-3, z0 + 22 * k)], 10, 'gold')); s.z = z0 + 21.8 * k; s.finial(max(2, H - s.z)); return s.mesh()
def t_twinA(H=88, seed=7):
    s = Shell(seed, 'adobe_pale', 'plaster', 'cloth_teal', lit=.27); k = H / 88.; f = pat(s, 1.5, 3.2, 1.2, 1, .4, 'pointed', .22, twin=.15)
    s.shaft(40 * k, ngon(8), 7.4, 6.4, 7, door(s, 2.6, 4.6, 0, f), plinth=12, belt=3); s.cornice(.9, 1.1, corb=16); s.balcony(.9, 24, 'wall', 0); s.R = 5.6; s.shaft(16 * k, ngon(8, rot=PI / 8), 5.6, 5.0, 3, f); s.cornice(.8, .9, corb=8); s.crenel(16, 1.5, .9, .3, 'round'); s.R = 4.4; s.dome(4.3, 'onion', max(.6, (H - s.z - 4.5 - 2.3) / 9.0), ribs=8, rib=.09, drum=4.5, wins=8, n=48, rings=18, inlay='gold'); return s.mesh()
def t_twinB(H=88, seed=8):
    s = Shell(seed, 'adobe_pale', 'plaster', 'cloth_teal', lit=.27); k = H / 88.; f = pat(s, 1.5, 3.2, 1.2, 1, .4, 'pointed', .22, twin=.15)
    s.shaft(46 * k, ngon(8), 7.0, 5.9, 8, door(s, 2.6, 4.6, 0, f), plinth=12, belt=3); s.cornice(.9, 1.1, corb=16); s.balcony(.9, 24, 'wall', 0); s.gallery(6 * k, 4.9, 8, 1.2); s.sec = ngon(8); s.cornice(.8, .8); s.dome(5.0, 'spire', max(.3, (H - s.z - 2.7) / 22.), 'copper', ribs=8, rib=.07, n=32, rings=14); return s.mesh()
def t_twist(H=72, seed=9):
    """ねじれの塔: 四角い胴が半回転しながら細る"""
    s = Shell(seed, 'plaster_saffron', 'plaster', 'copper', lit=.24); k = H / 72.; s.shaft(6 * k, rect(12, 12, 3, 3), 1, .97, 1, door(s, 2.4, 4.4, 1), plinth=12); s.o.append(K.box(12.4, 12.4, .8, .1, 'plaster', z=s.z - .3))
    s.shaft(46 * k, rect(10.6, 10.6, 3, 3, bev=.55), 1, .56, 13, pat(s, 1.3, 2.2, .7, 1, .45, 'rect', 0, 1), twist=PI * .95, sub=1); s.sec = ngon(16); s.R = 3.7; s.cornice(1.0, 1.2, corb=12); s.gallery(4.6 * k, 3.7, 8, .5); s.cornice(.6, .6)
    for a in range(4): s.o.append(K.tube([(3.4 * math.cos(a * PI / 2 + t * 1.4), 3.4 * math.sin(a * PI / 2 + t * 1.4), s.z + (H - s.z - 3) * t) if t < 1 else (0, 0, H - 3) for t in np.linspace(0, .96, 14)] , .32, 6, 'gold').warp(lambda P: _pinch(P, s.z, H - 3)))
    s.dome(3.0, 'spire', max(.3, (H - s.z - 1.6) / 13.2), n=20, ribs=4, rib=.1, twist=.16, rings=16); return s.mesh()
def _pinch(P, z0, z1): t = np.clip((P[:, 2] - z0) / (z1 - z0), 0, 1); f = 1 - t ** 1.2; return np.c_[P[:, 0] * (f * .95 + .05), P[:, 1] * (f * .95 + .05), P[:, 2]]
def t_step(H=52, seed=10):
    """段々の塔: 屋上庭園を重ねた四角い段"""
    s = Shell(seed, 'adobe', 'adobe_pale', 'cloth_teal', lit=.3); w = 19.; hs = np.array([.26, .20, .16, .13]) * (H - 7); r = s.r
    for j, h in enumerate(hs):
        c = max(2, int(w / 3.2)); s.R = 1; s.shaft(h, rect(w, w, c, c, bev=.6), 1, .955, max(1, int(h / 4.6)), door(s, 2.6, 4., c // 2, pat(s, 1.3, 2.5, 1.0, 1, .4, 'pointed', .15, twin=.2)) if j == 0 else pat(s, 1.3, 2.3, 1., 1, .4, 'pointed', 0), plinth=12 if j == 0 else 0); W = w * .955; s.o.append(flatroof(W + .3, W + .3, s.z - .2, 1.1, .5, 'adobe_pale'))
        for a in range(4):
            for i in range(int(W / 2.2)): s.o.append(K.box(1.0, .5, .8, mat='adobe_pale').move((i - (int(W / 2.2) - 1) / 2) * 2.2, -W / 2 + .1, s.z + .9).rot('z', 90 * a))
            for i in range(4): x, y = (r.uniform(-.45, .45) * W, -W / 2 + 1.4); s.o.append(leafy(r.uniform(.7, 1.3), int(r.integers(9999)), 5, ['leaf_green', 'leaf_silver'][int(r.integers(2))]).move(x, y, s.z + .1).rot('z', 90 * a))
            s.o.append(vine(3., h * .5, a, 'leaf_green', 'flower_pink', 6).move((r.random() - .5) * W * .6, -W / 2 - .28, s.z + .9).rot('z', 90 * a)) if j in (0, 2) and a % 2 == 0 else None
        w *= .72
    s.gallery(4.5, w * .62, 8, 0, deep=.4); s.cornice(.5, .5); s.dome(w * .58, 'pointed', max(.4, (H - s.z - w * .3) / (w * .58 * 1.56)), n=20); return s.mesh()
def t_lotus(H=60, seed=11):
    """蓮の塔: 細くくびれた胴の上で、花びらが三重に開く"""
    s = Shell(seed, 'plaster', 'plaster_lilac', 'plaster_rose', lit=.25); k = H / 60.; s.shaft(38 * k, rib(8, rr=1.08), 7.4, 4.2, 7, door(s, 2.4, 4.2, 0, pat(s, 1.3, 2.8, 1.2, 1, .45, 'pointed', .16)), plinth=12, prof=lambda t: 1 - .16 * math.sin(PI * t), belt=0); s.sec = ngon(16); s.R = 4.0; s.cornice(1.1, 1.0, corb=12); z = s.z
    for j, (n, L, w, e0, e1, m) in enumerate(((12, 8.5, 3.6, .30, 1.15, 'plaster_rose'), (10, 8.0, 3.2, .75, 1.35, 'plaster_rose'), (8, 7.5, 2.8, 1.15, 1.55, 'plaster'))):
        u = np.linspace(0, 1, 9); e = e0 + (e1 - e0) * u; d = np.cumsum(np.r_[0, np.cos(e[:-1])]) / 8 * L * k; h = np.cumsum(np.r_[0, np.sin(e[:-1])]) / 8 * L * k; W = w * np.sin(PI * np.clip(u * .86 + .14, 0, 1)) ** .8; v = np.linspace(-1, 1, 5); G = np.stack([W[:, None] * v[None] * .5, -(3.4 - j * .8) - d[:, None] + (v[None] ** 2) * W[:, None] * .22, z + h[:, None] + (v[None] ** 2) * W[:, None] * .05 + 0 * v[None]], -1); N = np.array([0, .16, .10]); q = K.grid(G, mat=m, flip=True) + K.grid(G + N, mat=m); I = np.arange(45).reshape(9, 5); ed = np.concatenate([I[:-1, 0], I[-1, :-1], I[1:, -1][::-1], I[0, 1:][::-1]]); f = np.roll(ed, -1); q = q + K.quads(np.concatenate([G.reshape(-1, 3), (G + N).reshape(-1, 3)]), np.stack([f, ed, ed + 45, f + 45], -1), names=[m]); q = q + K.quads(np.concatenate([G.reshape(-1, 3), (G + N).reshape(-1, 3)]), np.stack([ed, f, f + 45, ed + 45], -1), names=[m]); s.o += [q.rot('z', 360 * (i + .5 * j) / n) for i in range(n)]
    s.z = z; s.dome(3.0, 'onion', max(.6, (H - z - 4.5 - 1.6) / 6.3), 'gold', 12, .06, n=36, drum=4.5, wins=8); return s.mesh()
def t_bell(H=46, seed=12):
    """鐘の塔: 上三段が吹き放ちで、金の鐘が透けて見える"""
    s = Shell(seed, 'adobe_pale', 'plaster', 'copper', lit=.25); k = H / 46.; s.shaft(18 * k, rect(9, 9, 3, 3, bev=.9), 1, .93, 4, door(s, 2.4, 4, 1, pat(s, 1.2, 2.4, 1.1, 1, .5, 'arch', .15)), plinth=12, belt=0); s.o.append(K.box(9.6, 9.6, .7, .15, 'plaster', z=s.z - .2)); s.z += .4
    for w, h, sc in ((8.0, 7.5, 1.5), (6.4, 6., 1.1), (4.9, 4.6, .8)):
        h *= k; a = K.arcade(2, w / 2, h, .7, 'pointed', 'adobe_pale', .7, .9); s.o += [a.move(0, -w / 2 + .35, s.z).rot('z', 90 * q) for q in range(4)]; s.o.append(K.box(w + .9, w + .9, .5, .12, 'plaster', z=s.z + h)); s.o.append(K.lathe(np.array([(1e-3, .0), (.2, .0), (.42, -.12), (.52, -.5), (.62, -.95), (.80, -1.2), (.72, -1.2), (.5, -.9), (1e-3, -.8)]) * 1.5 * sc + [0, s.z + h - .3], 16, 'gold')); s.o.append(K.box(w, .25, .25, mat='wood', z=s.z + h - .4)); s.z += h + .45
        s.o += [(K.box(.5, .5, 1.2, mat='plaster') + K.dome(.36, 'onion', 1, 8, 'copper', rings=5).move(0, 0, 1.2)).move(w / 2, w / 2, s.z - .05).rot('z', 90 * q) for q in range(4)]
    s.dome(2.5, 'hemi', max(.6, (H - s.z - 1.4 - 1) / 2.5), 'copper', 8, .05, drum=1., n=24); return s.mesh()
def t_astro(H=56, seed=13):
    """天文の塔: 頂に傾いた三つの輪"""
    s = Shell(seed, 'plaster', 'plaster_lilac', 'copper', lit=.3); k = H / 56.; s.shaft(30 * k, ngon(12), 7.6, 6.2, 6, door(s, 2.4, 4.2, 0, pat(s, 1.4, 2.8, 1.2, 2, .25, 'arch', .2)), plinth=12, belt=2); s.cornice(1.8, 1.6, corb=20); s.balcony(.6, 32, 'post', 0); s.dome(5.0, 'hemi', .8, 'copper', 0, drum=3., wins=12, n=28, fin=0); z = s.z - .4; R = (H - z) / 2.15; c = z + R * 1.1; a = np.linspace(0, TAU, 33)
    for rr, ax, ay, w in ((1.0, 90, 12, .055), (.86, 58, -20, .05), (.72, 20, 24, .05)): s.o.append(K.tube(np.stack([R * rr * np.cos(a), R * rr * np.sin(a), 0 * a], -1), w * R, 6, 'gold', caps=False).rot('x', ax).rot('z', ay).move(0, 0, c))
    s.o.append(ball(R * .22).move(0, 0, c)); s.o.append(K.cyl(.05 * R, 2.1 * R, 6, mat='gold').move(0, 0, -R * 1.05).rot('y', 23).move(0, 0, c)); s.o.append(K.lathe([(1.2, z - .3), (.5, z + R * .1), (.3, z + R * .14)], 10, 'gold')); return s.mesh()
def t_build(H=58, seed=14):
    """工事中の塔: 半ばまで積んだ胴、足場、クレーンと吊り荷"""
    s = Shell(seed, 'adobe', 'adobe_pale', 'cloth_teal', lit=.15); r = s.r; h = H * .62; f = pat(s, 1.4, 2.6, 1.2, 1, .45, 'arch', .0); s.shaft(h, ngon(12), 8.2, 7.2, 8, door(s, 2.6, 4.2, 0, f), plinth=12, cap=False); P = ngon(12)[0] * 7.2; j = np.roll(np.arange(12), -1); T = h + 2.2 + 3.4 * np.abs(np.sin(np.arange(12) * 1.7 + 1)) # 欠けた天端
    a, b = np.c_[P, np.full(12, h)], np.c_[P, T]; C = np.stack([a, a[j], b[j], b], 1); s.cells(C, [None] * 12); q = P * .86; ai, bi = np.c_[q, np.full(12, h - 1)], np.c_[q, T]; s.cells(np.stack([ai[j], ai, bi, bi[j]], 1), [None] * 12); s.cells(np.stack([b, b[j], bi[j], bi], 1), [None] * 12); s.cap(np.c_[q, np.full(12, h - .3)])
    for lv in range(1, 10): # 足場板
        z = lv * H * .072 + 4
        for i in range(12):
            if r.random() < .16: continue
            A = i * TAU / 12 + .26; W = 4.7; s.o.append(K.box(W, 1.5, .12, mat='wood_pale').move(0, -9.4 + z * .01, z).rot('z', math.degrees(A)))
    for i in range(12): A = 30 * i; s.o += [K.cyl(.12, H * .74 + r.uniform(-1, 3), 5, mat='wood').move(0, y, 0 if y > -9 else -6).rot('z', A) for y in (-8.7, -10.2)]; z0 = r.integers(1, 8) * H * .072 + 4; s.o.append(K.box(6.4, .10, .10, mat='wood').rot('y', -48 if i % 2 else 48).move(-2 if i % 2 else 2, -10.25, z0).rot('z', A + 15))
    for i in range(3): s.o.append(ladder(H * .072 + .8).rot('x', -12).move(0, -9.4, 4 + H * .072 * (2 * i + 1)).rot('z', 40 + 95 * i))
    zc = h + 2; s.o += [K.box(.7, .7, H - zc - 1, .05, 'wood', z=zc - 2.5), K.box(.4, 15, .5, .05, 'wood').move(0, -3.2, H - 4), K.cyl(1.0, .5, 12, mat='wood').rot('y', 90).move(-.25, -10.4, H - 4.2), K.tube([(0, 4, H - 3.6), (0, 0, H - .2), (0, -10, H - 3.6)], .06, 4, 'rope'), K.cyl(.05, H - 4 - h * .72, 4, mat='rope').move(0, -10.9, h * .72), K.box(2., 1.4, 1.2, .05, 'adobe_pale').move(0, -10.9, h * .72 - 1.2), K.box(1.8, 1.8, 1.6, .05, 'rock').move(0, 4, H - 5.3)]; s.o.append(cloth('awning', 5, 4, 2, 'cloth_stripe', 1, 9).move(0, -7.6, h - 3).rot('z', 150)); return s.mesh()
def ladder(L, w=.6): return K.cyl(.05, L, 4, mat='wood').move(-w / 2, 0, 0) + K.cyl(.05, L, 4, mat='wood').move(w / 2, 0, 0) + join([K.box(w, .05, .06, mat='wood').move(0, 0, z) for z in np.arange(.4, L, .45)])
def t_beacon(H=44, seed=15):
    """のろしの塔（灯台）: 裾の広い円筒、火を抱く柱の籠"""
    s = Shell(seed, 'plaster', 'adobe', 'copper', lit=.22); k = H / 44.; s.shaft(27 * k, ngon(20), 7.8, 4.2, 6, door(s, 2.2, 4, 0, pat(s, 1.0, 2.2, 1.2, 5, .1, 'arch', .15, phase=1)), plinth=12, prof=lambda t: 1 - .14 * math.sin(PI * t))
    for i in (1, 3): z = 27 * k * i / 5.; s.band(z, ngon(20), 7.8 - 3.3 * i / 5 - .3, .5, 3.2 * k, 'adobe')
    s.cornice(1.5, 1.4, corb=16); s.balcony(.7, 28, 'post', 0); s.R = 3.2; z = s.z; s.o.append(K.lathe([(1.2, z), (1.0, z + 1), (2.0, z + 1.9), (2.1, z + 2.2), (1e-3, z + 2.0)], 14, 'copper')); s.o.append(flames(1.7, 4.4, 3, 8).move(0, 0, z + 1.9)); s.o += [K.cyl(.16, 3., 6, mat='wood_dark').rot('y', 74).rot('z', 60 * i).move(-1.3 * math.cos(i * PI / 3), -1.3 * math.sin(i * PI / 3), z + 1.9) for i in range(6)]; s.cap(s.ring(ngon(16)[0] * 4, z + .05))
    s.o += [K.column(6.4, .28, 'plaster', 8).move(3.1 * math.cos(q * PI / 4), 3.1 * math.sin(q * PI / 4), z) for q in range(8)]; s.z += 6.4; s.sec = ngon(16); s.R = 3.2; s.cornice(.7, .6); s.dome(3.0, 'pointed', max(.5, (H - s.z - 1.6) / 4.7), 'copper', 8, .05, n=24); return s.mesh()
def t_pigeon(H=38, seed=16):
    """鳩の塔: 丸い筒を七つ束ね、丸窓と止まり木がびっしり"""
    s = Shell(seed, 'adobe', 'plaster', 'adobe_pale', lit=.08); r = s.r; k = H / 38.
    for i in range(7):
        R = 3.6 if i == 0 else 2.9; h = (26 if i == 0 else [15, 19, 13, 21, 16, 18][i - 1]) * k; q = Shell(seed + i, 'adobe', 'plaster', 'plaster_rose', lit=.10); fl = int(h / 2.1); q.shaft(h, ngon(12), R * 1.12, R, fl, (lambda f, j, L: pt(w=.55, h=.6, z=.9, shape='round', bars=0, deep=.35) if f > 1 else (pt(w=1.3, h=1.8, z=0., pane='wood_dark') if f == 0 and j == 0 and i else None)), plinth=12); q.band(h - .5, ngon(12), R, .35, .6); q.band(h * .55, ngon(12), R * 1.05, .25, .4)
        for f in range(3, fl, 2): q.o += [K.cyl(.05, .8, 4, mat='wood').rot('x', 90).move(0, -R * 1.02, f * h / fl + .5).rot('z', 30 * j + 15 * (f % 4)) for j in range(0, 12, 2)]
        q.dome(R * .95, 'pointed' if i else 'spire', .8 if i else max(.3, (H - h - 1.8) / (R * .95 * 4.4)), 'plaster_rose' if i else 'plaster_rose', n=16, rings=8, fin=.9); a = i * TAU / 6; s.o.append(q.mesh().move(0 if i == 0 else 5.2 * math.cos(a), 0 if i == 0 else 5.2 * math.sin(a), 0))
    return s.mesh()
def t_books(H=62, seed=17):
    """書庫の塔: 高さの違う六角の柱を束ねた塔"""
    s = Shell(seed, 'plaster', 'plaster_sky', 'cloth_teal', lit=.32); r = s.r; hs = np.array([.80, .56, .68, .44, .60, .50, .36]) * H
    for i, h in enumerate(hs):
        R = 4.4; q = Shell(seed + i, ['plaster', 'adobe_pale', 'adobe'][i % 3], 'plaster', 'cloth_teal', lit=.32); f = pat(q, 1.3, 2.9, 1.1, 1, .4, 'pointed', .15, 1); q.shaft(h, ngon(6), R, R * .93, max(3, int(h / 5)), door(q, 2.2, 4, 0, f) if i in (0, 3, 6) else f, plinth=12, belt=3); q.cornice(.5, .7)
        if i in (0, 2, 5): q.dome(R * .86, ['spire', 'x', 'onion', 'x', 'x', 'pointed'][i], [max(.25, (H - h - 2.9) / (R * .86 * 4.4)), 1, .9, 1, 1, .9][i], ['cloth_teal', 0, 'copper', 0, 0, 'cloth_teal'][i], 6, .05, n=24)
        else: q.crenel(9, 1.4, 1.0, .3, 'round')
        a = i * TAU / 6 + .5; s.o.append(q.mesh().move(0 if i == 0 else 7.3 * math.cos(a), 0 if i == 0 else 7.3 * math.sin(a), 0))
    return s.mesh()
def t_glass(H=54, seed=18):
    """砂時計の塔: 中ほどがくびれ、くびれに輪の橋、上は大きな鉢の庭"""
    s = Shell(seed, 'adobe_pale', 'plaster', 'cloth_teal', lit=.25); k = H / 54.; s.shaft(40 * k, ngon(20), 8.4, 8.0, 12, door(s, 2.2, 3.2, 0, pat(s, 1.1, 1.9, .8, 2, .3, 'arch', 0, 1)), plinth=12, prof=lambda t: 1 - .52 * math.sin(PI * t) ** 1.6, sub=1); s.cornice(.9, 1.0, corb=20); s.crenel(24, 1.3, 1.1, .3, 'round')
    z = 20 * k; s.o.append(K.lathe([(7.2, z), (8.0, z + .2), (8.0, z + 1.1), (7.8, z + 1.1), (7.8, z + .4), (6.0, z + .4), (6.0, z)], 28, 'plaster')); s.o += [K.box(.4, 4.4, .5, mat='plaster').move(0, -5.6, z - .2).rot('z', 45 * i) for i in range(8)]
    for i in range(9): a = i * 2.4; q = 5.2 * math.sqrt((i + 1) / 10); s.o.append(K.palm(5.5 + (i % 3), i, 9, 9, lod=2, dates=False).move(q * math.cos(a), q * math.sin(a), s.z - .5)) if i < 5 else s.o.append(leafy(1.2, i, 7).move(q * math.cos(a), q * math.sin(a), s.z))
    s.R = 2; s.gallery(4.5, 2.4, 8, 0, deep=.3); s.dome(2.6, 'onion', max(.5, (H - s.z - 1.4) / 5.4), n=18); return s.mesh()
def t_aqua(H=44, seed=19):
    """水の塔: 持ち上げた鉢から水が四方の受け皿へ落ちる"""
    s = Shell(seed, 'plaster', 'plaster_sky', 'cloth_teal', lit=.2); k = H / 44.; s.shaft(26 * k, ngon(8), 6.0, 4.8, 5, door(s, 2.2, 3.8, 0, pat(s, 1.1, 2.4, 1.2, 1, .5, 'pointed', .15)), plinth=12)
    s.o += [K.arcade(1, 5.4, 26 * k - 1.6, 1.0, 'pointed', 'plaster', 1.5, 4).move(-6.6, 0, 0).rot('z', 90 * i + 22) for i in range(4)]; z = s.z; s.o.append(K.lathe([(4.6, z - 1), (6.4, z + .4), (9.2, z + 1.4), (9.6, z + 3.4), (9.1, z + 3.4), (8.9, z + 1.9), (2.0, z + 1.6)], 32, 'cloth_teal')); s.o.append(K.lathe([(9.0, z + 3.0), (1e-3, z + 3.0)], 32, 'pool')); s.o.append(K.lathe([(9.25, z + 3.4), (9.75, z + 3.5), (9.75, z + 3.9), (9.2, z + 3.9), (9.0, z + 3.3)], 32, 'gold'))
    for i in range(4):
        s.o.append((K.lathe([(3.6, -12), (3.6, 5), (4.0, 6.6), (3.5, 6.6), (3.3, 5.4), (1e-3, 5.4)], 14, 'plaster').move(0, -12.6, 0) + K.lathe([(3.45, 6.2), (1e-3, 6.2)], 14, 'pool').move(0, -12.6, 0)).rot('z', 90 * i + 22))
    s.z = z + 1.6; s.R = 2; s.gallery(6.5, 2.6, 8, 0, deep=.3); s.sec = ngon(16); s.cornice(.6, .5); s.dome(2.7, 'onion', max(.5, (H - s.z - 1.5) / 5.6), ribs=8, n=32); return s.mesh()
def aqua_falls(H=44, seed=19):
    """水の塔の落ちる水だけ（色を変えられるよう別の原型）: 1か所につき4筋ほど、下へ細って切れ切れに散る"""
    z = 26 * H / 44.; o = []
    for i in range(4):
        g = np.random.default_rng(seed + i); L = [(x + g.uniform(-.07, .07), a) for x, a in zip((-.95, -.80, -.38, -.24, .20, .34, .88)[:7 - i % 2], g.permutation([.17, .05, .11, .04, .13, .06, .08]))]
        D_ = [(g.normal(0, .5), -2.7 * v ** .55 + g.normal(0, .16), -(z - 2.6) * v ** 1.6) for v in g.uniform(.45, .98, 34)]  # 散る水玉
        o.append((falls(2.2, z - 2.55, 2.7, seed + i, L, 'salt', 0., .5) + dabs([(x + g.normal(0, a), -.04 + g.normal(0, .08), .02) for x, a in L for _ in range(3)], .10, i) + dabs(D_, .055, i + 4) + dabs([(g.normal(0, .55), -2.75 + g.normal(0, .42), -(z - 2.5) + abs(g.normal(0, .15))) for _ in range(46)], .15, i + 9)).move(0, -9.5, z + 3.75).rot('z', 90 * i + 22))
    return join(o)
BIG = dict(moon=t_moon, star=t_star, onion=t_onion, spiral=t_spiral, wind=t_wind, pierced=t_pierced, twinA=t_twinA, twinB=t_twinB, twist=t_twist, step=t_step, lotus=t_lotus, bell=t_bell, astro=t_astro, build=t_build, beacon=t_beacon, pigeon=t_pigeon, books=t_books, glass=t_glass, aqua=t_aqua)

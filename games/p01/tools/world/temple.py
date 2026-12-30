"""神殿の造形。World（格子パッチ）に4つの区画と外海の地形を積む。"""
import numpy as np
from grid import World, fbm, vnoise, ss, A
from layout import L
W = World(); lamps = []; PI = np.pi
def lamp(x, y, z, g, r=.26, a=None): lamps.append(dict(p=[x, y, z], g=g, area=W.area if a is None else a, r=r))
def lamp_post(x, z, y, g, h=1.15):
    """真珠の灯り台：八角の台座と貝の受け皿"""
    W.box(x, y, z, .74, .16, .74, .03); W.lathe(x, z, y+.16, [(.27, 0), (.30, .05), (.25, .10), (.17, .20), (.145, h*.5), (.16, h-.35), (.20, h-.28), (.16, h-.24), (.19, h-.18), (.42, h), (.44, h+.03), (.38, h+.03), (.10, h-.06)], seg=24, mod=lambda a, hh, r: r*(1+.10*ss(h-.2, h, hh)*np.cos(a*8)))
    W.blocks.append(('c', x, z, .55)); lamp(x, y+.16+h+.17, z, g)
def ground(x, z):
    x = A(x, float); z = A(z, float); b = np.interp(-z, [-40, -14, 12, 30, 48, 62, 78, 98, 130], [-3.4, -1.7, -1.6, -.4, .8, 1.8, 3.6, 4.6, 1.0]); s = np.abs(x)
    fall = ss(14, 62, s)*(b+3.6); r = np.hypot(x, z+42); P = np.stack([x*.055, z*0+3, z*.055], -1)
    return b-fall+1.5*fbm(P, 3, 21)*ss(10, 26, s+np.maximum(z-10, 0)+np.maximum(-z-92, 0))+.25*fbm(P*6, 3, 22)+ss(60, 120, r)*(-3.0+5*fbm(P*.7, 2, 25))

# ============================ 1 前庭とお堀 ============================
def court():
    W.area = 0; mx, mz = L['medallion']['c']; mr = L['medallion']['r']
    W.floor(-11, 11, 7, 14, 0); W.floor(-11, -4, -1, 7, 0); W.floor(4, 11, -1, 7, 0); W.floor(-11, 11, -8+.0, -1, 0)
    W.sqring(-4, 4, -1, 7, mx, mz, mr+.16, 0); W.disc(mx, mz, 0, mr, .012, 'medallion', uvc=(mx, mz), seg=72)
    W.lathe(mx, mz, 0, [(mr, .012), (mr+.02, .035), (mr+.14, .035), (mr+.16, .0)], seg=72, hint=(0, 1, 0))
    # 入口の階段と手すり
    W.stairs(-4, 4, 17.2, 14, -1.6, 0, 8); 
    for s in (-1, 1):
        W.wall(s*4, 14, s*11, 14, -3, 0, (0, 0, 1)); W.box(s*4.35, -1.8, 15.7, .7, 2.0, 3.6, .05); W.box(s*4.35, .0, 14.1, .85, .95, .85, .05); W.blocks.append(('c', s*4.35, 14.1, .7))
        W.lathe(s*4.35, 14.1, .95, [(.36, 0), (.40, .06), (.30, .14), (.22, .2), (.30, .28), (.27, .30), (.12, .26)], seg=40); lamp(s*4.35, 1.42, 14.1, 0, .30)
        path = [(s*4.8, 0, 13.65), (s*10.6, 0, 13.65)]
        W.box(s*7.7, 0, 13.68, 5.8, .22, .42, .03); W.box(s*7.7, .78, 13.68, 5.8, .18, .46, .05, bottom=True)
        for i in range(9): x = s*(5.15+i*.64); W.lathe(x, 13.68, .22, [(.10, 0), (.11, .03), (.06, .08), (.115, .22), (.10, .30), (.055, .43), (.09, .50), (.10, .56)], seg=18)
        W.blocks.append(('r', *sorted((s*4.7, s*11)), 13.35, 14.2))
    # 左の壁：窓が並ぶ。右の壁：海へ崩れおちる
    pz = lambda i: {1: 0, 3: 3, 4: 2}.get(i, None)
    W.arcade(-11, 14, -11, -14.2, 0, 5.0, 4.03, 2.3, 2.35, skip=(1, 3), pan=pz); W.sweep([(-11, 5.0, 14), (-11, 5.0, 4), (-11, 5.0, -5), (-11, 5.0, -14.2)], [(.35, -.05), (.42, 0), (.46, .10), (.58, .18), (.60, .30), (.52, .36), (0, .42)], ends=True)
    W.sweep([(-11, 5.0, 14), (-11, 5.0, 4), (-11, 5.0, -5), (-11, 5.0, -14.2)][::-1], [(.35, -.05), (.42, 0), (.46, .10), (.58, .18), (.60, .30), (.52, .36), (0, .42)], ends=True)
    W.sweep([(-11, 4.42, 14), (-11, 4.42, -14.2)][::-1], [(.37, 0), (.37, .5)], 'trim', trimrow=3)
    brk = lambda q: np.interp(A(q, float), [0, 4, 8.1, 9.6, 12, 14, 17, 20, 24, 28.2], [5.0, 5.0, 4.9, 3.9, 3.9, 3.8, 3.9, 4.8, 5.0, 5.0])+.35*fbm(np.stack([A(q)*1.6, A(q)*0, A(q)*0], -1), 3, 4)*ss(7, 9, A(q))*(1-ss(19, 21, A(q)))
    W.arcade(11, -14.2, 11, 14, 0, 5.0, 4.03, 2.3, 2.35, top=lambda q: brk(28.2-A(q, float)), skip=(5,), pan=lambda i: 1)
    for s in (-1, 1): W.blocks.append(('r', *sorted((s*10.45, s*12)), -14.2, 14))
    for i, (x, z, r) in enumerate([(12.6, 1.5, .8), (13.6, .2, 1.1), (12.5, -1.6, .6), (14.6, 2.6, .7), (13, 4.4, .5)]): W.boulder(x, ground(x, z)+r*.4, z, r, 40+i)
    for i, (x, z, sx, sy, sz, yw) in enumerate([(9.4, 2.7, .95, .5, .6, .5), (9.8, 1.6, .7, .4, .55, 1.2), (9.15, 1.75, .4, .28, .35, 2.0)]): W.box(x, 0, z, sx, sy, sz, .05, yw, 'ashlar', wob=.03, seg=0) if False else W.box(x, 0, z, sx, sy, sz, .06, yw, wob=.05); W.blocks.append(('c', x, z, max(sx, sz)*.62))
    # 独立柱と梁
    zs = [11.2, 7.2, 3.2, -.8]
    for i, z in enumerate(zs): W.column(-7.2, z, 0, 5.2)
    W.beam(-7.2, 11.2+.8, -7.2, -.8-.8, 5.2, frieze=0)
    W.column(7.2, 11.2, 0, 5.2); W.column(7.2, 7.2, 0, 5.2); W.beam(7.2, 11.2+.8, 7.2, 7.2-1.5, 5.2, frieze=0); W.column(7.2, 3.2, 0, 5.2, broken=.52); W.column(7.2, -.8, 0, 5.2)
    for s in (-1, 1): W.floor(*sorted((s*11.0, s*11.36)), -14.2, 14, 0, 'limestone')
    # 倒れた柱の太鼓石
    for x, z, yw, r in ((8.7, 4.6, .4, .42), (5.7, 1.9, 1.3, .42)):
        c, s = np.cos(yw), np.sin(yw); a = np.linspace(0, 2*PI, 49)[:, None]; l = A([0, .02, .06, .5, .94, .98, 1.])[None]*.95-.475; rr = r*(1-.075*np.abs(np.sin(a*8))**.8)*(1-.08*(np.abs(l) > .46)); P = np.stack([x+l*c+np.cos(a)*rr*-s, r*.94+np.sin(a)*rr, z+l*s+np.cos(a)*rr*c], -1)
        W.grid(P, np.stack(np.broadcast_arrays(a/6.28, l/2), -1), 'limestone', ('out', (x, r, z)), closed=True); W.blocks.append(('c', x, z, .75))
        for e in (-1, 1): W.disc2((x+e*.470*c, r*.94, z+e*.470*s), (-s, 0, c), (0, 1, 0), r*.90, (e*c, 0, e*s), n=13, bump=.035, seed=5+e)
    lamp_post(-4.6, -6.9, 0, 0); lamp_post(4.6, -6.9, 0, 0); lamp_post(-9.2, 5.2, 0, 0); lamp_post(9.2, 9.6, 0, 0)
    # 水門の塔・溝
    tx, tz = -8, -3.2
    W.box(tx, 0, tz, 2.3, .35, 2.4, .05); W.blocks.append(('r', tx-1.35, tx+1.35, tz-6.2, tz+1.4))
    for q in [((tx-1, tz+1.05), (tx+1, tz+1.05), (0, 0, 1)), ((tx+1, tz+1.05), (tx+1, tz-1.05), (1, 0, 0)), ((tx-1, tz+1.05), (tx-1, tz-1.05), (-1, 0, 0))]: W.wall(*q[0], *q[1], .3, 3.95, q[2])
    W.box(tx, 3.95, tz, 2.5, .22, 2.6, .06, bottom=True); W.box(tx, 4.17, tz, 2.0, .20, 2.1, .06); W.lathe(tx, tz, 4.37, [(.80, 0), (.84, .08), (.70, .16), (.62, .5), (.40, .85), (.12, 1.05), (.16, 1.12), (.10, 1.24), (.0, 1.28)], seg=36, mod=lambda a, h, r: r*(1+.05*np.abs(np.cos(a*7))*(h < 1)))
    # 北面：四角い口（水門）
    zf = tz-1.05
    for x0, x1, y0, y1 in ((tx-1, tx-.62, .3, 3.95), (tx+.62, tx+1, .3, 3.95), (tx-.62, tx+.62, 3.45, 3.95), (tx-.62, tx+.62, .3, 2.30)): W.wall(x0, zf, x1, zf, y0, y1, (0, 0, -1), u0=x0)
    for x, n in ((tx-.62, (1, 0, 0)), (tx+.62, (-1, 0, 0))): W.wall(x, zf, x, zf+1.2, 2.3, 3.45, n, 'limestone')
    W.quad((tx-.62, 2.3, zf), (tx+.62, 2.3, zf), (tx+.62, 2.3, zf+1.2), (tx-.62, 2.3, zf+1.2), 'limestone', (0, 1, 0)); W.quad((tx-.62, 3.45, zf), (tx+.62, 3.45, zf), (tx+.62, 3.45, zf+1.2), (tx-.62, 3.45, zf+1.2), 'limestone', (0, -1, 0)); W.wall(tx-.62, zf+1.2, tx+.62, zf+1.2, 2.3, 3.45, (0, 0, -1))
    for x in (tx-.74, tx+.74): W.box(x, 1.4, zf-.06, .22, 2.35, .26, .03)
    W.box(tx, 3.62, zf-.08, 1.9, .26, .34, .05, bottom=True)
    # 溝：U字を北へ、口は堀の上へ
    z0, z1 = zf-.02, -8.45; pr = [(-.86, -1.02), (-.86, .52), (-.80, .58), (-.62, .58), (-.56, .52), (-.54, .06), (-.46, 0), (.46, 0), (.54, .06), (.56, .52), (.62, .58), (.80, .58), (.86, .52), (.86, -1.02)]
    W.sweep([(tx, 1.02, z0), (tx, 1.02, (z0+z1)/2), (tx, 1.02, -8.02)], pr, 'limestone', hint=(0, 1, 0))
    pr2 = [(-.72, -.16), (-.72, .40), (-.64, .44), (-.56, .40), (-.54, .06), (-.46, 0), (.46, 0), (.54, .06), (.56, .40), (.64, .44), (.72, .40), (.72, -.16)]; W.quad((tx-.72, .86, -8.45), (tx+.72, .86, -8.45), (tx+.72, .86, -8.02), (tx-.72, .86, -8.02), 'limestone', (0, -1, 0))
    for z, bt, cs in ((-8.02, -1.02, ([(-.86, .52), (-.80, .58), (-.62, .58), (-.56, .52), (-.54, .06), (-.46, 0)], [(.86, .52), (.80, .58), (.62, .58), (.56, .52), (.54, .06), (.46, 0)], [(-.46, 0), (.46, 0)])), (-8.45, -.16, ([(-.72, .40), (-.64, .44), (-.56, .40), (-.54, .06), (-.46, 0)], [(.72, .40), (.64, .44), (.56, .40), (.54, .06), (.46, 0)], [(-.46, 0), (.46, 0)]))):
        for q in cs: W.grid(A([[(tx+u, 1.02+bt, z) for u, _ in q], [(tx+u, 1.02+h, z) for u, h in q]]), A([[[u/2.4, bt/2.4] for u, _ in q], [[u/2.4, h/2.4] for u, h in q]]), 'limestone', (0, 0, -1))
    W.sweep([(tx, 1.02, -8.02), (tx, 1.02, -8.45)], pr2, 'limestone', hint=(0, 1, 0), closed=False); W.sweep([(tx+.865, .30, z0), (tx+.865, .30, -8.02)], [(0, 0), (0, .5)], 'trim', trimrow=0, hint=(1, 0, 0))
    # 堀
    m = L['pools']['moat']; x0, x1, za, zb, b = m['x0'], m['x1'], m['z0'], m['z1'], m['bottom']
    W.floor(x0, x1, za, zb, b, 'mosaic'); W.wall(x0, zb, x1, zb, b, -.10, (0, 0, -1)); W.wall(x0, za, x1, za, b, -.10, (0, 0, 1)); W.wall(x0, za, x0, zb, b, -.10, (1, 0, 0)); W.wall(x1, za, x1, zb, b, -.10, (-1, 0, 0))
    cp = [(0, -.12), (.05, -.10), (.05, 0), (.02, .035), (-.40, .035), (-.42, .0)]
    W.sweep([(x0, 0, zb), (0, 0, zb), (x1, 0, zb)][::-1], cp, hint=(0, 1, -.3), ends=True); W.sweep([(x0, 0, za), (0, 0, za), (x1, 0, za)], cp, hint=(0, 1, .3))
    for s in (-1, 1): W.floor(*sorted((s*9, s*11)), -14.2, -8, 0); W.sweep([(s*9, 0, za), (s*9, 0, zb)][::s], cp, hint=(0, 1, 0)); W.box(s*9.55, 0, -10.5, .5, .75, 4.8, .06); W.blocks.append(('r', *sorted((s*8.6, s*11)), -13.0, -7.7))
    W.floor(-9, 9, -14.2, -13, 0)
    # 池の縁の段（浅瀬）
    W.wall(-11, -14.2, -4.5, -14.2, 0, 1.8, (0, 0, 1)); W.wall(4.5, -14.2, 11, -14.2, 0, 1.8, (0, 0, 1))
    for s in (-1, 1): W.sweep([(s*4.5, 1.32, -14.2), (s*7.7, 1.32, -14.2), (s*11, 1.32, -14.2)][::s], [(.02, 0), (.02, .5)], 'trim', trimrow=2, hint=(0, 0, 1)); W.box(s*5.2, 0, -13.85, 1.0, 1.35, .9, .05); W.lathe(s*5.2, -13.85, 1.35, [(.34, 0), (.38, .06), (.24, .12), (.2, .2), (.40, .34), (.42, .37), (.36, .37), (.1, .28)], seg=24, mod=lambda a, h, r: r*(1+.09*ss(.2, .34, h)*np.cos(a*8))); lamp(s*5.2, 1.88, -13.85, 0, .30); W.blocks.append(('c', s*5.2, -13.85, .75))
    W.stairs(-4.5, 4.5, -14.2, -17.4, 0, 1.8, 9)
    for s in (-1, 1): W.floor(*sorted((s*4.5, s*12.35)), -17.4, -14.2, 1.8, 'pave'); W.sweep([(s*5.6, 1.8, -14.45), (s*11, 1.8, -14.45)][::s], [(.25, -.1), (.30, -.06), (.30, .10), (.25, .16), (-.25, .16), (-.28, .10), (-.28, 0)], hint=(0, 1, .2))
    for s in (-1, 1): W.wall(s*4.5, -14.2, s*4.5, -17.4, 0, 1.8, (-s, 0, 0)); W.box(s*4.8, 1.75, -15.9, .6, .55, 3.3, .06); W.blocks.append(('r', *sorted((s*4.35, s*5.1)), -17.4, -14.2))

# ============================ 2 泉の間 ============================
def hall():
    W.area = 1; y = 1.8; cx, cz = L['pools']['spring']['c']; r = L['pools']['spring']['r']; b = L['pools']['spring']['bottom']
    W.floor(-12, -6.5, -41, -17.4, y); W.floor(6.5, 12, -41, -17.4, y); W.floor(-6.5, 6.5, -22, -17.4, y); W.sqring(-6.5, 6.5, -34.05, -22, cx, cz, r+.54, y)
    for s in (-1, 1): W.floor(*sorted((s*.42, s*6.5)), -38.4, -34.05, y); W.floor(*sorted((s*4.55, s*6.5)), -41, -38.4, y)
    W.floor(-3.35, 3.35, -41, -39.0, y); W.floor(-3, 3, -41.2, -41, y, 'limestone')
    for s in (-1, 1): W.quad((s*4.25, y-.17, -39.0), (s*4.25, y-.17, -38.4), (s*4.25, y, -38.4), (s*4.25, y, -39.0), 'limestone', (-s, 0, 0))
    # 溝（泉→扉のおもり）
    ch = [(-.42, 0), (-.40, -.02), (-.38, -.14), (-.30, -.17), (.30, -.17), (.38, -.14), (.40, -.02), (.42, 0)]
    W.sweep([(0, y, -34.05), (0, y, -36), (0, y, -38.4)], ch, hint=(0, 1, 0)); 
    W.quad((-.42, y-.17, -38.4), (.42, y-.17, -38.4), (.42, y-.17, -39.0), (-.42, y-.17, -39.0), 'limestone', (0, 1, 0)); W.quad((-.42, y-.17, -39.0), (.42, y-.17, -39.0), (.42, y, -39.0), (-.42, y, -39.0), 'limestone', (0, 0, 1))
    for s in (-1, 1): W.sweep([(s*.42, y, -38.7), (s*2, y, -38.7), (s*4.25, y, -38.7)], [(-.30, 0), (-.28, -.14), (-.22, -.17), (.22, -.17), (.28, -.14), (.30, 0)], hint=(0, 1, 0)); W.floor(*sorted((s*4.25, s*4.55)), -39.0, -38.4, y); W.floor(*sorted((s*3.35, s*3.36)), -41, -39.0, y)
    # おもりの井戸
    for s in (-1, 1):
        c = s*3.95; W.wall(c-.6, -39.0, c+.6, -39.0, -.6, 1.63, (0, 0, -1)); W.wall(c-.6, -41, c-.6, -39, -.6, y, (1, 0, 0)); W.wall(c+.6, -41, c+.6, -39, -.6, y, (-1, 0, 0)); W.wall(c-.6, -40.98, c+.6, -40.98, -.6, y, (0, 0, 1)); W.floor(c-.6, c+.6, -41, -39, -.6, 'limestone'); W.blocks.append(('r', c-.75, c+.75, -41, -38.95))
        for x in (c-.66, c+.66): W.box(x, y, -40.0, .14, .34, 2.0, .03)
    # 丸い池
    a = W; W.disc(cx, cz, 0, r, b, 'medallion', uvc=(cx, cz), seg=72) if False else W.disc(cx, cz, 0, r, b, 'mosaic', seg=72, nr=3)
    al = np.sort(np.concatenate([np.linspace(-PI, PI, 73), [-PI/2-.0852, -PI/2-.0848, -PI/2+.0848, -PI/2+.0852]])); tp = np.where(np.abs(al+PI/2) < .085, y+.06, y+.36); W.grid(np.stack([np.stack([cx+np.cos(al)*r, h, cz+np.sin(al)*r], -1) for h in (al*0+b, tp)], 1), np.stack([np.stack([al*13/(2*PI), h/2.4], -1) for h in (al*0+b, tp)], 1), 'mosaic', ('in', (cx, 1.5, cz)), closed=True)
    # 縁（北に水の落とし口）
    aa = np.linspace(-PI/2+.085, 1.5*PI-.085, 97); path = np.stack([cx+np.cos(aa)*r, np.full_like(aa, y), cz+np.sin(aa)*r], -1); nr = np.stack([np.cos(aa), aa*0, np.sin(aa)], -1)
    W.sweep(path, [(-.04, .22), (-.05, .30), (-.02, .36), (.10, .385), (.42, .385), (.52, .36), (.55, .30), (.50, .24)], nrm=nr, hint=(0, 1, 0)); W.sweep(path, [(.50, .24), (.50, 0)], nrm=nr, hint=('out', (cx, y, cz))); W.sweep(path, [(.58, .0), (.58, .05), (.50, .07)], nrm=nr, hint=(0, 1, 0))
    for sgn, e in ((1, aa[0]), (-1, aa[-1])):
        n = A([np.cos(e), 0, np.sin(e)]); t = A([np.sin(e), 0, -np.cos(e)])*sgn; o = A([cx, y, cz]); pts = lambda q: o+n*(r+q[0])+A([0, q[1], 0]); pf = [(-.045, .30), (-.02, .36), (.10, .385), (.42, .385), (.52, .36), (.55, .30), (.56, .05)]; W.grid(A([[pts((u, -.26)) for u, _ in pf], [pts(q) for q in pf]]), A([[[u/2.4, -.11] for u, _ in pf], [[u/2.4, h/2.4] for u, h in pf]]), 'limestone', t)
    W.quad((-.50, y+.06, -33.43), (.50, y+.06, -33.43), (.50, y-.17, -34.1), (-.50, y-.17, -34.1), 'limestone', (0, 1, 0))
    W.blocks.append(('c', cx, cz, r+.62))
    # 中央の噴水：貝の受け皿 3段
    fl = lambda n, h0, h1, k: (lambda a, h, rr: rr*(1+k*ss(h0, h1, h)*np.cos(a*n)))
    W.lathe(cx, cz, b, [(1.0, 0), (1.05, .10), (.72, .22), (.46, .42), (.38, .8), (.36, 1.3), (.44, 1.7), (.40, 1.8), (.55, 1.95), (1.15, 2.30), (1.50, 2.56), (1.54, 2.62), (1.46, 2.63), (1.1, 2.46), (.4, 2.36)], seg=96, mod=fl(12, 1.95, 2.56, .075))
    W.lathe(cx, cz, b+2.36, [(.40, 0), (.30, .12), (.17, .3), (.155, .7), (.21, .86), (.18, .92), (.30, 1.02), (.62, 1.22), (.80, 1.38), (.82, 1.43), (.76, 1.43), (.5, 1.32), (.12, 1.28)], seg=72, mod=fl(9, 1.02, 1.38, .08)); W.lathe(cx, cz, b+3.64, [(.12, 0), (.10, .08), (.16, .16), (.14, .34), (.06, .42), (.0, .44)], seg=20)
    # 列柱と梁、そして肋骨のような大アーチ
    zs = [-19.5-3.6*k for k in range(6)]
    for s in (-1, 1):
        for i, z in enumerate(zs):
            if s > 0 and i == 1: W.column(s*8.3, z, y, 6.0, .47, broken=.42)
            else: W.column(s*8.3, z, y, 6.0, .47)
    W.beam(-8.3, zs[0]+.9, -8.3, zs[-1]-.9, y+6.0, w=1.0, frieze=1); W.beam(8.3, zs[2]+1.3, 8.3, zs[-1]-.9, y+6.0, w=1.0, frieze=1); W.beam(8.3, zs[0]+.9, 8.3, zs[0]-1.4, y+6.0, w=1.0, frieze=1)
    for i, z in enumerate((zs[2], zs[4])):
        an = np.linspace(PI, 0, 37); R = 8.3; c0 = y+7.24
        P = np.stack([np.cos(an)*R, c0+np.sin(an)*R*.92, np.full_like(an, z)], -1); N = np.stack([np.cos(an), np.sin(an), 0*an], -1); Bz = A([0, 0, 1.]); w = .34
        pr = [(-.30, -w), (-.36, -w+.06), (-.36, w-.06), (-.30, w), (.26, w), (.34, w-.08), (.34, -w+.08), (.26, -w), (-.30, -w)]
        G = np.stack([P+N*q[0]+Bz*q[1] for q in pr], 1); al = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
        W.grid(G, np.stack(np.broadcast_arrays(A([0, .04, .3, .34, .62, .66, .95, .99, 1.3])[None], al[:, None]/2), -1), 'limestone', ('in', (0, -30, z)) if False else None, dens=.8); q = W.patches[-1]
        if ((q['P']-(P[:, None]))*q['N']).sum() < 0: W.patches.pop(); W.grid(G[::-1], np.stack(np.broadcast_arrays(A([0, .04, .3, .34, .62, .66, .95, .99, 1.3])[None], al[::-1, None]/2), -1), 'limestone', None, dens=.8)
    # 外壁
    W.arcade(-12, -17.4, -12, -41, y, 5.6, 3.93, 2.2, 2.5, skip=(1, 4), pan=lambda i: {1: 2, 4: 1}[i]); W.arcade(12, -41, 12, -17.4, y, 5.6, 3.93, 2.2, 2.5, skip=(1, 4), pan=lambda i: {1: 3, 4: 0}[i], top=lambda q: 5.6-1.7*ss(17, 19, A(q, float))*(1-.5*ss(21, 23.6, A(q, float)))+.3*fbm(np.stack([A(q)*1.6, A(q)*0, A(q)*0], -1), 3, 8)*ss(16, 18, A(q)))
    cp = [(.35, -.05), (.42, 0), (.46, .10), (.58, .18), (.60, .30), (.52, .36), (0, .42)]
    W.sweep([(-12, y+5.6, -17.4), (-12, y+5.6, -29), (-12, y+5.6, -41)], cp); W.sweep([(-12, y+5.6, -17.4), (-12, y+5.6, -29), (-12, y+5.6, -41)][::-1], cp); W.sweep([(12, y+5.6, -33.5), (12, y+5.6, -41)], cp); W.sweep([(12, y+5.6, -33.5), (12, y+5.6, -41)][::-1], cp)
    W.sweep([(-12, y+5.0, -17.4), (-12, y+5.0, -41)][::-1], [(.37, 0), (.37, .5)], 'trim', trimrow=2)
    for s in (-1, 1): W.blocks.append(('r', *sorted((s*11.5, s*13)), -41, -17.4)); W.wall(s*11, -14.2, s*12.35, -17.4, -1.5, 1.8, (s, 0, .4)); W.wall(s*12.35, -17.4, s*12.35, -41, -2, 1.8, (s, 0, 0)); W.wall(s*11.35, 14, s*11.35, -14.2, -3.4, 0, (s, 0, 0))
    for s in (-1, 1): W.box(s*8.4, y, -17.75, 7.0, .8, .5, .06); W.blocks.append(('r', *sorted((s*4.8, s*12)), -18.1, -17.3))
    for s in (-1, 1): W.floor(*sorted((s*11.98, s*12.36)), -41, -17.4, y, 'limestone')
    lamp_post(-10.6, -24.9, y, 0); lamp_post(10.6, -28.4, y, 0); lamp_post(-10.6, -35.6, y, 1); lamp_post(10.6, -35.6, y, 1); lamp_post(6.35, -32.6, y, 0); lamp_post(-2.5, -39.6, y, 1, 1.0) if False else None
    # 扉の壁：大きな迫り持ち
    d = L['door']; z = -41.5; H = 7.6; w = d['w']; sp = d['spring']
    W.arcade(-13.2, z, 13.2, z, y, H, 26.4, w, sp+1.0, th=1.2, seg=28, top=lambda q: H+1.7*np.exp(-((A(q, float)-13.2)/3.6)**4)); W.blocks += [('r', -13.2, -w/2-.05, -42.2, -40.85), ('r', w/2+.05, 13.2, -42.2, -40.85)]
    for s in (-1, 1): W.column(s*3.25, -40.45, y, 5.2, .30, fl=12); W.beam(s*1.0+0, -40.45, s*3.9, -40.45, y+5.2, w=.7, frieze=1, cornice=True) if False else None; lamp(s*5.6, y+3.2, -40.55, 1, .30); W.lathe(s*5.6, -40.7, y+2.35, [(.02, 0), (.10, .08), (.16, .3), (.42, .52), (.44, .56), (.36, .56), (.1, .48)], seg=24)
    for s in (-1, 1):
        for sg in (1, -1): W.sweep([(s*3.0, y+4.9, z), (s*13, y+4.9, z)][::s*sg], [(.62, 0), (.62, .5)], 'trim', trimrow=1, hint=(0, 0, sg)); W.sweep([(s*3.0, y+5.45, z), (s*13, y+5.45, z)][::s*sg], [(.60, -.05), (.68, 0), (.80, .12), (.82, .24), (.74, .30), (.60, .34)], hint=(0, .3, sg))
        W.box(s*12.0, y, -40.75, 1.1, 7.3, .5, .05)
    # 大きな貝の額（扉の上）
    n = 23; a = np.linspace(-1.15, 1.15, n*4+1)[:, None]; q = np.linspace(.06, 1, 14)[None]; R = 2.35*(1-.10*(np.abs(a)/1.15)**2.4)*(1+.030*np.cos(a/1.15*PI*11)); X = np.sin(a)*q*R; Y = np.cos(a)*q*R; hgt = .62*np.sin(np.clip(q, 0, 1)*PI*.62)+.075*np.cos(a/1.15*PI*11)*ss(.05, .4, q); P = np.stack([X, y+6.35+Y*.86, z+.62+hgt], -1); W.grid(P, np.stack(np.broadcast_arrays(X, Y), -1)/2, 'limestone', (0, 0, 1))
    P2 = np.stack([X, y+6.35+Y*.86, z-.62-hgt], -1); W.grid(P2, np.stack(np.broadcast_arrays(X, Y), -1)/2, 'limestone', (0, 0, -1))

# ============================ 3 大滝の間 ============================
def deep():
    W.area = 2; y = 3.4; p = L['pools']['deep']; b = p['bottom']
    W.floor(-3, 3, -42.1, -40.9, 1.8, 'limestone'); W.stairs(-3, 3, -42.1, -45, 1.8, y, 8)
    for s in (-1, 1): W.wall(s*3, -42.1, s*3, -45, 1.8, y+.0, (-s, 0, 0)); W.box(s*3.3, y-.1, -43.6, .6, .55, 2.9, .06); W.blocks.append(('r', *sorted((s*2.85, s*3.7)), -45.1, -42)); W.floor(*sorted((s*3.6, s*13.2)), -45, -42.1, y, dens=.6)
    W.floor(-13, 13, -51, -45, y); W.floor(-13, -1.45, -69, -64, y); W.floor(1.45, 13, -69, -64, y); W.floor(-1.45, 1.45, -69, -64, y-.10, 'mosaic')
    for s in (-1, 1): W.wall(s*1.45, -69, s*1.45, -64, y-.10, y, (-s, 0, 0), 'limestone'); W.box(s*1.57, y-.05, -66.52, .26, .085, 4.96, .02)
    for s in (-1, 1): W.floor(*sorted((s*8, s*13)), -64, -51, y, 'rock', dens=.7)
    # 深い池
    W.floor(p['x0'], p['x1'], p['z0'], p['z1'], b, 'mosaic'); W.wall(-8, -51, 8, -51, b, y-.1, (0, 0, -1)); W.wall(-8, -64, 8, -64, b, y-.1, (0, 0, 1))
    for s in (-1, 1): W.wall(s*8, -51, s*8, -64, b, y-.1, (-s, 0, 0)); W.sweep([(s*8, y-.6, -51.0), (s*8, y-.6, -64)][::-s], [(.02, 0), (.02, .55)], 'trim', trimrow=0, hint=(-s, 0, 0))
    W.sweep([(-8, y-.6, -51), (8, y-.6, -51)][::-1], [(.02, 0), (.02, .5)], 'trim', trimrow=3, hint=(0, 0, -1)); W.sweep([(-8, y-.6, -64), (8, y-.6, -64)], [(.02, 0), (.02, .5)], 'trim', trimrow=3, hint=(0, 0, 1))
    cp = [(0, -.12), (.06, -.10), (.06, 0), (.02, .04), (-.44, .04), (-.46, 0)]
    W.sweep([(-6.2, y, -51), (0, y, -51), (8, y, -51)][::-1], cp, hint=(0, 1, -.3), ends=True)
    for x0, x1 in ((-8, -1.45), (1.45, 8)): W.sweep([(x0, y, -64), ((x0+x1)/2, y, -64), (x1, y, -64)], cp, hint=(0, 1, .3), ends=True)
    for s in (-1, 1): W.sweep([(s*8, y, -51), (s*8, y, -57), (s*8, y, -64)][::-s], cp, hint=(0, 1, 0), ends=True)
    # 池の中へ下りる階段と中の段
    sp = W.stairs(-8, -6.2, -56.0, -51, .8, y, 13); W.wall(-6.2, -51, -6.2, -56, b, .8, (1, 0, 0)); z = np.linspace(-51, -56, 14); 
    V = np.stack([np.stack([sp[:, 0]*0-6.2, sp[:, 1], sp[:, 0]], -1), np.stack([sp[:, 0]*0-6.2, sp[:, 0]*0+.8, sp[:, 0]], -1)], 1); W.grid(V, V[..., [2, 1]]/3, 'ashlar', (1, 0, 0))
    W.floor(-8, -5, -59.6, -56, .8); W.wall(-5, -59.6, -5, -56, b, .68, (1, 0, 0)); W.wall(-8, -59.6, -5, -59.6, b, .68, (0, 0, -1)); W.wall(-6.2, -56, -5, -56, b, .68, (0, 0, 1)); W.sweep([(-5, .8, -56), (-5, .8, -59.6), (-8, .8, -59.6)][::-1], [(0, -.12), (.05, -.1), (.05, 0), (.02, .035), (-.35, .035), (-.37, 0)], hint=(0, 1, 0))
    lamp_post(-7.5, -59.1, .8, 0, .75)
    # 右の水門の台座（壁）
    W.box(8.02, .30, -57.6, .5, 2.85, 2.5, .05); W.box(7.95, .55, -57.6, .5, 2.4, 2.0, .08); W.box(7.98, 3.0, -57.6, .72, .14, 2.7, .04, bottom=True)
    W.lathe(7.70, -57.6, 1.75, [(.0, .0)], seg=3) if False else None
    # 両岸の岩壁
    ht = lambda k: (lambda u: 11.5+2.6*fbm(np.stack([u*5+k, u*0, u*0], -1), 3, k)-2.6*ss(.62, .80, u)-5.0*(1-ss(0, .16, u)))
    bk = lambda u: .12+.88*ss(.06, .28, u)*(1-.55*ss(.74, .9, u))
    W.cliff([(-13.0, 0, -41.6), (-11.2, 0, -42.8), (-10.4, 0, -45.6), (-10.2, 0, -51), (-8.35, 0, -53.5), (-8.3, 0, -64.3), (-9.6, 0, -66.8), (-10.6, 0, -69.6), (-12.2, 0, -70.6), (-14.2, 0, -69.6), (-14.6, 0, -66.5)], y-.3, ht(3), 31, bk=bk); W.cliff([(-13.4, 0, -47.2), (-13.4, 0, -67.6)][::-1], -1, lambda u: 8.6+2*fbm(np.stack([u*5, u*0, u*0], -1), 3, 5)-3.4*(1-ss(0, .22, u))-3.4*ss(.78, 1, u), 33, nv=14, dens=.3, step=.8, back=1.1)
    W.cliff([(13.0, 0, -41.6), (11.2, 0, -42.8), (10.4, 0, -45.6), (10.2, 0, -51), (8.35, 0, -53.5), (8.3, 0, -64.3), (9.6, 0, -66.8), (10.6, 0, -69.6), (12.2, 0, -70.6), (14.2, 0, -69.6), (14.6, 0, -66.5)][::-1], y-.3, lambda u: ht(6)(1-u), 32, bk=lambda u: bk(1-u)); W.cliff([(13.4, 0, -47.2), (13.4, 0, -67.6)], -1, lambda u: 8.6+2*fbm(np.stack([u*5, u*0+4, u*0], -1), 3, 5)-3.4*(1-ss(0, .22, u))-3.4*ss(.78, 1, u), 34, nv=14, dens=.3, step=.8, back=1.1)
    W.blocks += [('r', -14, -9.6, -52.5, -42), ('r', 9.6, 14, -52.5, -42), ('r', -14, -7.9, -64.3, -52), ('r', 7.9, 14, -64.3, -52), ('r', -14, -10.1, -70, -64), ('r', 10.1, 14, -70, -64), ('r', -14, -9.8, -71.8, -68.9), ('r', 9.8, 14, -71.8, -68.9)]
    # 滝口：岩からせり出す巨大な貝
    for s in (-1, 1):
        a = np.linspace(-1.25, 1.25, 89)[:, None]; q = np.linspace(.05, 1, 12)[None]; R = 2.15*(1+.022*np.cos(a/1.25*PI*9)); 
        rim = []
        for off, h in ((0, (0, 1, 0)), (-.13, (0, -1, 0))):
            U = np.cos(a)*q*R; V = np.sin(a)*q*R*.98; yy = 8.95+.06*np.cos(a/1.25*PI*9)*ss(.1, .5, q)+.62*(np.abs(V)/2.1)**2.2-.14*q+off*(1.6-1.1*q**4); P = np.stack([s*(9.0-U), yy, -61.2+V], -1); rim.append(P[:, -1]); W.grid(P, np.stack(np.broadcast_arrays(U, V), -1)/2, 'limestone', h)
        W.grid(np.stack([rim[0], (rim[0]+rim[1])/2+A([-s*.025, 0, 0]), rim[1]], 1), np.stack(np.broadcast_arrays(a*1.05, A([0, .04, .08])[None]), -1), 'limestone', (-s, 0, 0))
        for i, (dz, dy, r) in enumerate([(-1.9, 8.3, .9), (1.9, 8.25, .85), (0, 7.75, 1.0), (-1.2, 10.4, .7), (1.3, 10.3, .75)]): W.boulder(s*9.15, dy, -61.2+dz, r, 60+i+int(s))
        # 水を吐く石の輪（貝の受け皿の奥）。水は輪 → 貝 → ふち → 池 の順に落ちる
        a = np.linspace(0, 2*PI, 65)[:, None]; b = np.linspace(0, 2*PI, 13)[None]; c = A([s*8.40, 9.80, -61.2]); tl = .20; ax = A([-s*np.cos(tl), -np.sin(tl), 0]); up = A([-s*np.sin(tl), np.cos(tl), 0]); sd = A([0, 0, 1.]); rad = up*np.cos(a)[..., None]+sd*np.sin(a)[..., None]; rr = .80+np.cos(b)*(.20+.022*np.cos(a*12)); P = c+rad*rr[..., None]+ax*(np.sin(b)*.24)[..., None]
        W.grid(P, np.stack(np.broadcast_arrays(a*.35, b*.10), -1), 'limestone', None, closed=True); q = W.patches[-1]
        if ((q['P']-(c+rad*.80))*q['N']).sum() < 0: W.patches.pop(); W.grid(P[::-1], np.stack(np.broadcast_arrays(a[::-1]*.35, b*.10), -1), 'limestone', None, closed=True)
        t = np.linspace(0, 1, 5)[None]; P = c+rad*(.66-.10*t)[..., None]-ax*(t*.42)[..., None]; W.grid(P, np.stack(np.broadcast_arrays(a*.3, t*.5), -1), 'rock', ('in', tuple(c-ax*.2)), closed=True); P = c+rad*(.92+.35*t)[..., None]-ax*(t*1.2)[..., None]; W.grid(P, np.stack(np.broadcast_arrays(a*.3, t*.5), -1), 'rock', ('out', tuple(c-ax*.6)), closed=True); W.disc2(tuple(c-ax*.40), tuple(up), tuple(sd), .62, tuple(ax), 'rock', n=9, bump=.03)
    # 北の回廊
    W.stairs(-5, -1.75, -69, -76.2, y, 6.6, 16); W.stairs(1.75, 5, -69, -76.2, y, 6.6, 16)
    # 水の階段（中央）
    pr = []; n = 8
    for i in range(n): z = -69-7.2/n*i; yy = y-.12+3.2/n*i; pr += [(z, yy), (z-.02, yy+3.2/n-.06), (z-.08, yy+3.2/n)]
    pr += [(-76.2, 6.48)]; pr = A(pr); x = np.linspace(-1.35, 1.35, 5); P = np.stack(np.broadcast_arrays(x[:, None], pr[None, :, 1]-.0, pr[None, :, 0]), -1); arc = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(pr, axis=0).T))]); W.grid(P, np.stack(np.broadcast_arrays(x[:, None], arc[None]), -1)/2.4, 'mosaic', (0, 1, .5))
    for s in (-1, 1):
        q = [(s*1.55, y, -68.9), (s*1.55, 6.6, -76.2)]; P0 = A(q); u = np.linspace(0, 1, 8)[:, None]; C = P0[0]+(P0[1]-P0[0])*u; pr3 = [(-.20, -.35), (-.20, .30), (-.15, .36), (.15, .36), (.20, .30), (.20, -.35)]; P = np.stack([C+A([o, h, 0]) for o, h in pr3], 1); W.grid(P, np.stack(np.broadcast_arrays(A([0, .3, .33, .5, .53, .85])[None], u*4), -1), 'limestone', (0, 1, 0)); 
        
        for E, hz in ((P[0], 1), (P[-1], -1)): Q = np.stack([E[:3], E[:2:-1]], 1); W.grid(Q, np.stack([Q[..., 0], Q[..., 1]], -1)/2.4, 'limestone', (0, 0, hz))
        W.blocks.append(('r', *sorted((s*1.3, s*1.85)), -76.3, -68.6))
        W.wall(s*5, -69, s*13, -69, y, 6.6, (0, 0, 1)); W.sweep([(s*5, 6.1, -69), (s*13, 6.1, -69)][::s], [(.02, 0), (.02, .5)], 'trim', trimrow=1, hint=(0, 0, 1)); W.wall(s*5, -69, s*5, -76.2, y, 6.6, (-s, 0, 0)); W.floor(*sorted((s*5, s*13)), -77.5, -69, 6.592, dens=.6); W.box(s*5.3, 6.55, -72.6, .6, .5, 7.2, .06); W.box(s*9.2, 6.558, -69.25, 7.6, .5, .55, .06); W.blocks.append(('r', *sorted((s*4.85, s*13)), -76.3, -68.9))
        W.box(s*5.55, y, -68.5, 1.1, 1.1, 1.0, .06); W.lathe(s*5.55, -68.5, y+1.1, [(.34, 0), (.38, .06), (.24, .12), (.2, .2), (.40, .34), (.42, .37), (.36, .37), (.1, .28)], seg=24, mod=lambda a, h, r: r*(1+.09*ss(.2, .34, h)*np.cos(a*8))); lamp(s*5.55, y+1.63, -68.5, 1, .30); W.blocks.append(('c', s*5.55, -68.5, .8))
    # 滝口へ落ちる溝（北の回廊を横切る）
    W.floor(-1.35, 1.35, -69, -64.0, y-.12, 'mosaic') if False else None
    lamp_post(-9.0, -50.2, y, 0); lamp_post(8.8, -50.0, y, 0); lamp_post(7.0, -66.4, y, 1); lamp_post(-7.0, -66.4, y, 1); lamp_post(1.6, -50.3, y, 0) if False else None
    for s in (-1, 1): W.column(s*5.6, -46.4, y, 6.4, .5) if s < 0 else W.column(s*5.6, -46.4, y, 6.4, .5, broken=.6)

# ============================ 4 真珠の祭壇 ============================
def sanct():
    W.area = 3; y = 6.6; c = L['pools']['altar']; cx, cz = c['c']; r0, r1 = c['r0'], c['r']; R = 10.2
    a0 = 0; W.disc(cx, cz, r1+.42, R, y, 'pave', seg=96, nr=3); x = np.linspace(-5, 5, 25)[:, None]; w = np.linspace(0, 1, 3)[None]; Z = -76.2*(1-w)+(cz+np.sqrt(R*R-x*x)-.12)*w; Q = np.stack([np.broadcast_to(x, Z.shape), np.full_like(Z, y-.004), Z], -1); W.grid(Q, np.stack([Q[..., 0], -Q[..., 2]], -1)/5, 'pave', (0, 1, 0)); W.lathe(cx, cz, 0, [(R, 1.5), (R, y-.03)], 'ashlar', seg=72, dens=.5)
    W.disc(cx, cz, r0-.02, r1+.02, c['bottom'], 'mosaic', seg=72, nr=2); W.lathe(cx, cz, 0, [(r1, c['bottom']), (r1, y+.0)], 'mosaic', seg=72, hint=('in', (cx, y, cz))); W.lathe(cx, cz, 0, [(r0, c['bottom']), (r0, y-.02)], 'mosaic', seg=60)
    g = .62; e0 = np.arcsin(g/(r1+.2)); aa = np.linspace(PI/2+e0, 2.5*PI-e0, 97); path = np.stack([cx+np.cos(aa)*r1, np.full_like(aa, y), cz+np.sin(aa)*r1], -1); nr = np.stack([np.cos(aa), aa*0, np.sin(aa)], -1)
    W.sweep(path, [(0, -.12), (-.04, .08), (-.03, .17), (.03, .20), (.34, .20), (.41, .16), (.43, .08), (.40, .0)], nrm=nr, hint=(0, 1, 0))
    for e in (aa[0], aa[-1]):
        n = A([np.cos(e), 0, np.sin(e)]); t = A([-np.sign(np.cos(e))*1., 0, 0]); o = A([cx, y, cz]); pf = [(-.04, .08), (-.03, .17), (.03, .20), (.34, .20), (.41, .16), (.43, .02)]; W.grid(A([[o+n*(r1+u)+A([0, -.12, 0]) for u, _ in pf], [o+n*(r1+u)+A([0, h, 0]) for u, h in pf]]), A([[[u/2.4, -.05] for u, _ in pf], [[u/2.4, h/2.4] for u, h in pf]]), 'limestone', t)
    W.quad((-.66, y+.012, -82.46), (.66, y+.012, -82.46), (.66, y+.012, -76.18), (-.66, y+.012, -76.18), 'mosaic', (0, 1, 0), nu=2, nv=12); W.quad((-1.40, y-.13, -76.18), (1.40, y-.13, -76.18), (1.40, y+.012, -76.18), (-1.40, y+.012, -76.18), 'mosaic', (0, 0, 1))
    for s in (-1, 1):
        for z0, z1 in ((-82.02, -81.5), (-80.3, -76.22)): W.box(s*.74, y-.03, (z0+z1)/2, .20, .13, z1-z0, .025)
        x = np.linspace(4.9, 7.4, 9)[:, None]; w = np.linspace(0, 1, 3)[None]; Z = -77.45*(1-w)+(cz+np.sqrt(R*R-x*x)-.15)*w; Q = np.stack([np.broadcast_to(s*x, Z.shape), np.full_like(Z, y-.012), Z], -1); W.grid(Q, np.stack([Q[..., 0], -Q[..., 2]], -1)/5, 'pave', (0, 1, 0))
    W.lathe(cx, cz, y, [(r0, -.10), (r0+.05, -.05), (r0+.04, .06), (r0-.06, .10), (2.5, .10), (2.45, .14), (2.45, .30), (2.38, .36), (1.4, .38), (.0, .38)], seg=72, hint=(0, 1, .0)); W.blocks.append(('c', cx, cz, r1+.12))
    # 水の落とし口：南へ
    W.quad((-1.35, y-.12, -82.3), (1.35, y-.12, -82.3), (1.35, y-.12, -76.2), (-1.35, y-.12, -76.2), 'mosaic', (0, 1, 0)) if False else None
    n = 12; rr = 8.7; ang = [PI/2+np.deg2rad(d) for d in (33, 57, 81, 105, 129, 157, 203, 231, 255, 279, 303, 327)]   # 階段の側を大きく開け、大貝が柱に隠れないようにする
    for i, a in enumerate(ang): W.column(cx+np.cos(a)*rr, cz+np.sin(a)*rr, y, 6.2, .44)
    aa = np.linspace(ang[0]-.13, ang[-1]+.13, 85); P = np.stack([cx+np.cos(aa)*rr, np.full_like(aa, y+6.2), cz+np.sin(aa)*rr], -1); W.beam(0, 0, 0, 0, 0, w=1.0, frieze=1, closed_path=P)
    # 祭壇
    ax, _, az = L['altar']['p']; W.box(ax, y, az, 2.5, .16, 1.25, .04); W.box(ax, y+.16, az, 2.05, .74, .85, .05); W.box(ax, y+.90, az, 2.45, .16, 1.15, .05, bottom=True); W.blocks.append(('r', ax-1.35, ax+1.35, az-.75, az+.75)); W.sweep([(ax-.95, y+.26, az+.435), (ax+.95, y+.26, az+.435)], [(0, 0), (0, .5)], 'trim', trimrow=0, hint=(0, 0, 1))
    for i in (-1, 0, 1): W.lathe(ax+i*.78, az, y+1.06, [(.16, 0), (.18, .03), (.10, .07), (.24, .13), (.25, .155), (.20, .155), (.05, .11)], seg=20)
    for i in ():
        a = ang[i]; W.box(cx+np.cos(a)*6.9, y, cz+np.sin(a)*6.9, .5, .02, .5, .005) if False else None
    for a in (PI*.5+.75, PI*.5-.75, PI+.55, -.55, 1.5*PI+.45, 1.5*PI-.45): lamp_post(cx+np.cos(a)*7.1, cz+np.sin(a)*7.1, y, 0 if np.sin(a) > .5 else 1)
    W.cliff([(-13.2, 0, -70), (-12.6, 0, -77), (-12.4, 0, -88), (-8.5, 0, -97), (0, 0, -100), (8.5, 0, -97), (12.4, 0, -88), (12.6, 0, -77), (13.2, 0, -70)][::-1], 1.0, lambda u: 6.4+1.4*fbm(np.stack([u*9, u*0, u*0], -1), 3, 77)+0*u, 35, nv=16, dens=.45, step=.6, back=2.0)
    # 壇と崖のすきま
    aa = np.linspace(0, 2*PI, 73)[:, None]; w = np.linspace(0, 1, 4)[None]; rx = R-.05+w*3.6; X = cx+np.cos(aa)*rx; Z = cz+np.sin(aa)*rx; Y = y-.12-w*.9+.35*fbm(np.stack([X*.8, X*0, Z*.8], -1), 3, 8)*ss(0, .3, w); Y = np.where(Z > -78.3, np.minimum(Y, y-.16), Y)-7*((Z > -76.7) & (np.abs(X) < 5.6)); W.grid(np.stack([X, Y, Z], -1), np.stack([X, -Z], -1)/6, 'rock', (0, 1, 0), closed=True, dens=.5)
    for s in (-1, 1): X, Z = np.meshgrid(s*np.linspace(6.0, 12.2, 14), np.linspace(-81.5, -77.2, 10), indexing='ij'); Y = y-.13+.16*fbm(np.stack([X*.9, X*0, Z*.9], -1), 3, 12)*ss(-77.4, -78.4, Z)-.10*ss(-78, -77.3, Z); W.grid(np.stack([X, Y, Z], -1), np.stack([X, -Z], -1)/6, 'rock', (0, 1, 0), dens=.5)
    W.blocks.append(('ring', cx, cz, R-1.15))

# ============================ 外の地形 ============================
def terrain():
    W.area = 4; x = np.concatenate([np.linspace(-120, -30, 26)[:-1], np.linspace(-30, 30, 61), np.linspace(30, 120, 26)[1:]]); z = np.concatenate([np.linspace(90, 24, 20)[:-1], np.linspace(24, -106, 118), np.linspace(-106, -180, 20)[1:]]); X, Z = np.meshgrid(x, z, indexing='ij'); Y = ground(X, Z)
    inside = (np.abs(X) < 11) & (Z < 14.5) & (Z > -99); Y = np.where(inside, np.minimum(Y, -2.6), Y)
    inside2 = (np.abs(X) < 11) & (Z < -42) & (Z > -98); Y = np.where(inside2, -3, Y)
    W.grid(np.stack([X, Y, Z], -1), np.stack([X, -Z], -1)/4, 'sand', (0, 1, 0), dens=.12, tag='terrain')
    rng = np.random.default_rng(5); k = 0
    for i in range(150):
        x = rng.uniform(-60, 60); z = rng.uniform(-110, 45)
        if abs(x) < 14.5 and -100 < z < 19: continue
        r = rng.uniform(.4, 1.6)*(1+1.8*(rng.random() < .14)); d = min(abs(x)-14.5 if -100 < z < 19 else 9, 40)
        W.boulder(x, float(ground(x, z))+r*.25, z, r, 100+i, sq=(1, rng.uniform(.5, .9), 1), dens=.35, seg=14); k += 1

court(); hall(); deep(); sanct(); terrain(); L['lamps'] = lamps

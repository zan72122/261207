"""村の人。粉屋のおじいさん・パン屋のおばさん・羊飼いの男の子（people.py から使う）"""
import people as Q
from people import *
SHIRT, LINEN = (.60, .55, .46), (.56, .50, .40)


def base(shape, **k): return Person(shape, **k)
def waistR(s, wy): a = np.linspace(0, TAU, 65); ra = s.rad(np.array([wy])[:, None], a[None])[0]; ra = np.convolve(np.pad(ra, 3, mode='wrap'), np.ones(7) / 7, 'valid'); return lambda q: np.interp(np.mod(q, TAU), a, ra)
def belt(s, wy, R, col, w=.12, off=.13):
    a = np.linspace(0, TAU, 65); pr = np.array([(-w, 0), (-w, .035), (0, .05), (w, .035), (w, 0)]); r = R(a)[:, None] + off + pr[None, :, 1]; P = np.stack([np.sin(a)[:, None] * r, np.broadcast_to(wy + pr[:, 0], r.shape), np.cos(a)[:, None] * r + s.zc(wy)], -1); s.grid(P, LEATHER, col, None, None, True, nout=A(0, wy, s.zc(wy)))
def hat(s, r0, brim, h, col, band, sag=.10, mat=STRAW, lift=.62, back=.10):
    c = A(0, s.on(0, 1.5, 0)[1] - lift, s.hc[2] - .02); a = np.linspace(0, TAU, 61); pr = [(.012, h), (r0 * .45, h * .985), (r0 * .78, h * .90), (r0 * .93, h * .62), (r0 * 1.0, .10), (r0 * 1.03, .02), (r0 * 1.25, -.02), (brim * .85, -.03), (brim, .03), (brim * 1.0, .0), (brim * .85, -.07), (r0 * 1.0, -.05)]; r = np.array([p[0] for p in pr]); y = np.array([p[1] for p in pr]); bend = sag * np.cos(a[:, None] * 2) * ss(r0, brim, r)[None]; P = np.stack([np.sin(a)[:, None] * r, y[None] - bend, np.cos(a)[:, None] * r * 1.08], -1); t = -back; R = np.array([[1, 0, 0], [0, np.cos(t), -np.sin(t)], [0, np.sin(t), np.cos(t)]]); L = np.concatenate([[0], np.cumsum(np.hypot(np.diff(r), np.diff(y)))]); s.grid(P @ R.T + c, mat, col, 'head', np.stack(np.broadcast_arrays(a[:, None] * r0, L[None]), -1), True, nout=np.broadcast_to(A(0, -.02, 0) + c, P.shape) if False else np.stack([np.sin(a)[:, None] * r * .55, np.broadcast_to(np.where(np.arange(len(r)) > 8, .4, -.3), (61, len(r))), np.cos(a)[:, None] * r * .55], -1) @ R.T + c)
    if band is not None: rr = np.array([.0, .03, .03, .0]) + r0 * 1.0; yy = np.array([.04, .06, .26, .28]); f = np.interp(yy, [.02, .62 * h], [1.0, .95]); P = np.stack([np.sin(a)[:, None] * (rr * f + .015), np.broadcast_to(yy, (61, 4)), np.cos(a)[:, None] * (rr * f + .015) * 1.08], -1); s.grid(P @ R.T + c, CLOTH, band, 'head', None, True, nout=c + A(0, .15, 0))
def tuft(s, pts, col, r, mat=FLUFF, w='head', **k): s.lock(pts, r, col, w, **k); s.parts[-1]['m'][:] = mat


def miller(B, work, rays):
    """粉屋のおじいさん：白いひげ、丸い鼻、粉まみれの前かけ、布の帽子"""
    s = base([('macrodetails/caucasian-male-old', .75), ('macrodetails/caucasian-male-child', .25), ('macrodetails/universal-male-old-averagemuscle-maxweight', .55), ('macrodetails/universal-male-old-averagemuscle-averageweight', .45)] + [(f'eyes/{q}-eye-height{k}-incr', w) for q in 'lr' for k, w in ((2, 1.), (1, .9), (3, .8))], k=1.26, eye=(.55, .85, .10), old=.45, male=True); s.skin(A(.66, .40, .29), (.50, .22, .18), .8, (.16, .22, .30), (.62, .60, .56), .35, arm=1.); s.prep(); wy = -.7; R = waistR(s, wy); W_ = A(.70, .67, .62)
    s.drape(wy, 0, None, 22, .07, CLOTH, (.36, .43, .50), ytop=2.7); s.skirt(wy + .02, -3.1, R, .55, 9, .07, CLOTH, (.36, .43, .50), off=.05, nt=14, na=72, ref=(wy + .05, -4.6), inset=.04, hem=[(.94, 1, (.28, .34, .41))]); s.drape(wy, 0, .42, 6, .12, CLOTH, (.44, .51, .58), both=True)
    s.skirt(wy + .05, -4.6, R, .60, 9, .08, CLOTH, LINEN, a0=-1.05, a1=1.05, na=44, nt=20, off=.125, kind=.9, ref=(wy + .05, -4.6), hem=[(.9, .93, (.44, .38, .29))]); s.drape(wy, .75, None, 18, .19, CLOTH, LINEN, -.62, .62, 26); belt(s, wy + .02, R, LINEN, .10, .115); apron_bow(s, wy, LINEN, .9)
    s.sleeve((-.10, .46), ([0, .10, .22, .40, .75, 1.], [.30, .47, .55, .565, .54, .52]), CLOTH, (.36, .43, .50), .035, 9, cuff=((.44, .51, .58), .53, .09)); s.legs(.0, .97, ([0, .1, .5, .85, 1], [.80, .78, .60, .52, .44]), CLOTH, (.22, .17, .12), .04, 7); s.boots((.16, .085, .045), (.07, .045, .03), .30, .47, .52)
    line = lambda a: np.interp(np.abs(a), [0, .6, 1.2, 1.6, 2.2, np.pi], [.66, .62, .20, -.10, -.42, -.50]); s.cap(line, .07, W_, crown=A(0, 1, -.1), ridge=.02, nr=26, mat=FLUFF)
    # ひげ：あごから胸へ、毛束を重ねる
    mc = s.style1(s.mc, 1.); g = np.random.default_rng(3); em = np.arcsin(np.clip((mc[1] - s.hc[1]) / np.linalg.norm(mc - s.hc), -1, 1)) - .20
    for row, (el, ln, r) in enumerate(((em - .16, .80, .17), (em - .30, .95, .17), (em, .50, .14))):
        for i, az in enumerate(np.linspace(-1.12, 1.12, 11 - row)):
            k = np.cos(az * .8); p0 = s.on(az, el + .42 * (1 - np.cos(az)), -.02); e = A(np.sin(az) * .30, -1, .18 * np.cos(az)); L = ln * (.35 + .65 * k) * (.9 + .2 * g.random()); tuft(s, [p0, p0 + unit(p0 - s.hc) * .14 + e * L * .3, p0 + unit(p0 - s.hc) * .16 + e * L * .7 - A(np.sin(az) * .10, 0, 0) * L, p0 + unit(p0 - s.hc) * .08 + e * L - A(np.sin(az) * .22, 0, 0) * L], W_ * (.92 + .14 * g.random()), r, n=7, m=9)
    for sg in (1, -1): tuft(s, [mc + A(sg * .02, .10, .06), mc + A(sg * .15, .08, .08), mc + A(sg * .32, -.03, -.02), mc + A(sg * .44, .02, -.14)], W_ * 1.04, .085, n=8, f=(.8, 1.))
    s.cap(lambda a: np.interp(np.cos(a), [-1, 0, 1], [.30, .42, .58]), .20, (.62, .58, .50), crown=A(.10, 1, -.22), ridge=.012, nr=12, mat=CLOTH, nu=60, nv=14); a = np.linspace(0, TAU, 49); E = np.interp(np.cos(a), [-1, 0, 1], [.27, .39, .55]); C = np.stack([s.on(q, np.arcsin(e), .13) for q, e in zip(a, E)]); s.tube(C, .095, CLOTH, (.56, .52, .44), 'head', 8, cap=False)
    s.out(B, work, rays, 'miller', 1.52, dict(waist=wy, hem=-3.1, wr=float(np.mean(R(np.linspace(0, TAU, 33))))))


def baker(B, work, rays):
    """パン屋のおばさん：ふくよか、頭巾、麦わら色の服に白い前かけ"""
    s = base([('macrodetails/caucasian-female-young', .6), ('macrodetails/caucasian-female-child', .4), ('macrodetails/universal-female-young-averagemuscle-maxweight', .75), ('macrodetails/universal-female-young-averagemuscle-averageweight', .25), ('cheek/l-cheek-volume-incr', .7), ('cheek/r-cheek-volume-incr', .7), ('mouth/mouth-angles-up', .6)] + [(f'eyes/{q}-eye-height{k}-incr', w) for q in 'lr' for k, w in ((2, .6), (1, .4))], k=1.22, eye=(.50, .62, .12), old=.2); s.skin(A(.70, .43, .32), (.58, .16, .15), .85, (.10, .13, .055), (.17, .085, .04), .7, arm=1.); s.prep(); wy = -.35; R = waistR(s, wy); DR = (.20, .31, .36); H = A(.20, .085, .035)
    s.drape(wy, 0, None, 24, .07, CLOTH, DR, ytop=2.7); hem = -7.3; s.skirt(wy + .02, hem, R, 1.55, 13, .13, CLOTH, DR, off=.07, seed=1.1, nt=26, na=110, inset=.06, hem=[(.93, .96, (.60, .50, .32))]); s.skirt(wy + .04, hem + 1.2, R, 1.44, 13, .115, CLOTH, SHIRT, a0=-1.1, a1=1.1, na=60, nt=20, off=.15, seed=1.1, kind=.9, ref=(wy + .02, hem), hem=[(.90, .92, DR)]); s.drape(wy, .62, None, 20, .19, CLOTH, SHIRT, -.75, .75, 30); belt(s, wy + .02, R, SHIRT, .12, .135); apron_bow(s, wy, SHIRT, 1.1)
    s.drape(wy, 0, .50, 6, .11, CLOTH, (.66, .60, .50), both=True); s.sleeve((-.10, .42), ([0, .10, .22, .42, .75, 1.], [.32, .52, .63, .66, .57, .50]), CLOTH, DR, .06, 11, cuff=(SHIRT, .52, .09)); s.boots((.14, .075, .04), (.07, .045, .03), .35, .40, .44)
    line = lambda a: np.interp(np.abs(a), [0, .5, 1.1, 1.5, 2.2, np.pi], [.52, .46, .06, -.25, -.55, -.60]); s.cap(line, .09, H, part=1., crown=A(0, .95, .1))
    for sg in (1, -1): [s.lock([s.on(sg * .05, .98, .08), s.on(sg * (.25 + q * .3), .74 - q * .04, .11), s.on(sg * (.70 + q * .30), .42 - q * .18, .09), s.on(sg * (1.05 + q * .14), .06 - q * .25, .05)], .13, H * (1 + .08 * q)) for q in range(2)]
    SC = (.52, .075, .05); s.cap(lambda a: np.interp(np.cos(a), [-1, -.2, .5, 1], [-.52, .02, .56, .66]), .15, SC, crown=A(0, 1, -.25), ridge=.012, nr=14, mat=CLOTH, nu=64, nv=16); a = np.linspace(0, TAU, 49); E = np.interp(np.cos(a), [-1, -.2, .5, 1], [-.53, .0, .54, .64]); s.tube(np.stack([s.on(q, np.arcsin(e), .09) for q, e in zip(a, E)]), .05, CLOTH, (.62, .52, .40), 'head', 7, cap=False)
    kn = s.on(np.pi, -.52, .12); s.ball(kn, (.12, .10, .09), CLOTH, SC, 'head', 10, 8)
    for sg in (1, -1): t = np.linspace(0, 1, 9); C = kn + np.stack([sg * (.05 + .28 * t), -.42 * t, -.06 - .04 * t], 1); n = np.linspace(-1, 1, 5); s.grid(C[:, None] + n[None, :, None] * A(.10, .07, .0) * (.4 + .9 * t)[:, None, None], CLOTH, SC, 'head', both=True)
    s.out(B, work, rays, 'baker', 1.50, dict(waist=wy, hem=hem, wr=float(np.mean(R(np.linspace(0, TAU, 33))))))


def boy(B, work, rays):
    """羊飼いの男の子：麦わら帽子、緑のチョッキ、ひざ下までのズボン"""
    s = base([('macrodetails/caucasian-male-child', .7), ('macrodetails/african-male-child', .3), ('macrodetails/universal-male-child-averagemuscle-averageweight', 1.), ('cheek/l-cheek-volume-incr', .3), ('cheek/r-cheek-volume-incr', .3), ('mouth/mouth-angles-up', .6)] + [(f'eyes/{q}-eye-height{k}-incr', w) for q in 'lr' for k, w in ((1, .5), (2, .8), (3, .5))], k=1.32, eye=(.58, .78, .14), male=True); s.skin(A(.60, .355, .235), (.52, .20, .17), .6, (.10, .060, .022), (.07, .035, .016), .6, arm=1.); s.prep(); wy = -.8; R = waistR(s, wy); H = A(.085, .042, .020); VE = (.15, .24, .095)
    s.drape(wy, 0, None, 22, .06, CLOTH, SHIRT); s.skirt(wy + .02, -2.7, R, .40, 9, .06, CLOTH, SHIRT, off=.06, nt=10, na=64); s.drape(wy, 0, .36, 6, .10, CLOTH, (.64, .59, .50), both=True)
    for sg in (1, -1): s.drape(wy, .30, None, 22, .16, CLOTH, VE, .34 * sg, np.pi * sg, 40, both=True)
    P = s.skirt(wy + .04, -2.2, R, .36, 9, .05, CLOTH, VE, a0=.34, a1=TAU - .34, off=.17, nt=10, na=64, kind=.9); belt(s, wy - .10, R, (.16, .085, .045), .085, .23); s.ball(A(0, wy - .10, s.zc(wy) + R(np.array([0.]))[0] + .28), (.11, .09, .03), GOLD, GOLDC, 'root', 10, 8)
    s.sleeve((-.10, .45), ([0, .10, .22, .4, .75, 1.], [.24, .38, .455, .475, .44, .39]), CLOTH, SHIRT, .05, 9, cuff=((.64, .59, .50), .39, .08)); s.legs(.0, .74, ([0, .1, .5, .9, 1], [.62, .60, .50, .47, .42]), CLOTH, (.26, .19, .12), .05, 7); s.legs(.68, 1.0, ([0, .4, 1], [.37, .35, .31]), CLOTH, (.50, .44, .34), .012, 22); s.boots((.20, .115, .06), (.08, .05, .03), .42, .38, .44, cuff=(.14, .075, .04))
    line = lambda a: np.interp(np.abs(a), [0, .5, 1.0, 1.4, 1.8, 2.4, np.pi], [.50, .46, .18, -.10, -.34, -.56, -.62]); s.cap(line, .07, H, crown=A(.18, 1, -.2), nr=22, ridge=.012); g = np.random.default_rng(5)
    for i, az in enumerate(np.linspace(-1.25, 1.25, 11)): s.lock([s.on(az * .9, .44, .0), s.on(az * .95, .38, .06), s.on(az + .10 * (g.random() - .5), .32 - .22 * abs(az) + .08 * g.random(), .10), s.on(az + .22, .20 - .30 * abs(az) + .10 * g.random(), .05)], .115, H * (.9 + .3 * g.random()))
    for az in np.linspace(1.5, 4.78, 13): s.lock([s.on(az, .2, .04), s.on(az, -.12, .13), s.on(az + .05, -.50, .12), s.on(az + .10, -.72 - .1 * g.random(), .10)], .13, H * (.9 + .3 * g.random()))
    hat(s, 1.02, 1.70, .80, (.60, .43, .18), (.52, .075, .05), .12, back=.16, lift=.50)
    s.out(B, work, rays, 'boy', 1.27, dict(waist=wy))

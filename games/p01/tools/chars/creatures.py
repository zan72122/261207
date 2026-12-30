"""ポコ（子ガメ）・クジラ・魚・エイの造形。すべて +z が前。
aux = (部位, 重み, 左右, 乱数)。動きは頂点シェーダーがこの印を見て作る"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../world'))
import numpy as np
from princess import su, sd, ell, cap, sph, L, mesh_sdf, A, F32, ss, lerp, ok, PI, rotX, rotY, rotZ
from props import Mesh
def tri(F): return np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]])
def cc(c, n): return np.tile(c, (n, 1))
# ---------- ポコ：単位 cm、甲らの中心が原点 ----------
def poco():
    ab = lambda p: np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1).astype(F32)
    shell = lambda q: np.maximum(ell(q, (0, -.2, -.5), (8.2, 6.4, 9.6)), -(q[..., 1]+.9))
    def body(p):
        q = ab(p); d = ell(q, (0, -.9, -.2), (7.0, 3.3, 8.6)); h = su(sph(q, (0, 3.9, 12.6), 5.0), ell(q, (1.6, 2.5, 14.0), (3.6, 3.0, 3.6)), 1.6); d = su(d, cap(q, (0, .2, 6), (0, 2.4, 10.5), 3.0, 3.3), 1.6); d = su(d, h, 1.2)
        d = su(d, cap(q, (0, -.6, -8.5), (0, -.2, -12.2), 1.3, .45), 1.0); R = rotY(-.35)@rotZ(-.22); d = su(d, ell(q, (10.2, -1.2, 4.2), (6.4, .95, 2.9), rotY(.55)), 1.2); d = su(d, ell(q, (6.6, -1.4, -7.8), (3.5, .85, 2.3), rotY(.8)), 1.0)
        return d
    V, N, T = mesh_sdf(body, (-17.5, -6, -14), (17.5, 10.5, 19.5), .30, 5200, 'poco'); x, y, z = V.T; ax = np.abs(x); green, cream, mint = ok(.80, .085, 165), ok(.94, .045, 95), ok(.88, .07, 170); C = lerp(cc(green, len(V)), cc(cream, len(V)), ss(-1.0, -2.4, y)*(z < 9)+ss(1.6, .4, y)*(z >= 9)*.8)
    sp = np.sin(x*1.9+.5*np.sin(z*1.3))*np.sin(z*1.7+x*.4); C = lerp(C, cc(ok(.70, .10, 168), len(V)), .55*ss(.25, .55, sp)*((ax > 6.5) | ((z > 9) & (y > 6.0)))*(y > -1.6)); C = lerp(C, cc(ok(.80, .12, 25), len(V)), .6*np.exp(-(((ax-3.6)/1.25)**2+((y-2.4)/.95)**2))*(z > 13)); 
    fr = ss(6.2, 9.0, ax)*(z > -1.5)*(z < 9); bk = ss(4.6, 7.0, ax)*(z <= -3.5); X = np.stack([np.where(fr > bk, 1., 2.)*((fr+bk) > .01), np.maximum(fr, bk), np.sign(x), np.zeros(len(V))], -1); hd = ss(7.5, 10.5, z)*(ax < 6.5); X[hd > 0, 0] = 3; X[hd > 0, 1] = hd[hd > 0]
    P = [(V, N, T, C, X)]
    # 甲ら：うろこ板の段差つき
    m = Mesh(); a = np.linspace(0, 2*PI, 97)[:, None]; q = np.linspace(0, 1, 34)[None]; sx, sz = np.cos(a)*q, np.sin(a)*q; hx = []; pts = [(0, 0)]+[(.0, .52), (.0, -.52)]+[(s*.52, k) for s in (-1, 1) for k in (-.28, .28)]+[(np.cos(t)*.93, np.sin(t)*.93) for t in np.linspace(0, 2*PI, 13)[:-1]+.26]; D = np.stack([np.hypot(sx-u, sz-v) for u, v in pts], -1); D.sort(-1); ed = ss(.0, .085, D[..., 1]-D[..., 0]); H = np.sqrt(np.clip(1-q**2.2, 0, 1)); bump = .55*ed*(q < .97); G = np.stack([np.cos(a)*q*8.7, -.7+H*6.6+bump*(1-.6*q), np.sin(a)*q*10.0-.5], -1); G = G+np.stack([np.cos(a), 0*a, np.sin(a)], -1)*(bump*q*.5)[..., None]
    c1, c2 = ok(.74, .125, 48), ok(.86, .10, 80); cen = np.exp(-(D[..., 0]/.17)**2); m.grid(G, lerp(lerp(ok(.56, .10, 45), c1, ed), c2, cen*.75*ed), np.stack(np.broadcast_arrays(a, q), -1), .0, closed=True, out=(0, 1, 0)); t = np.linspace(0, 2*PI, 97); m.tube(np.stack([np.cos(t)*8.75, -.75+.18*np.cos(t*12), np.sin(t)*10.05-.5], -1), .85, ok(.90, .085, 88), 9, cap=False); d = m.done(); P.append((d['V'], d['N'], tri(d['F']), d['C'][:, :3], np.zeros((len(d['V']), 4))))
    # 目
    m = Mesh()
    for s in (-1, 1): c = A([s*2.75, 5.0, 16.1]); m.sphere(c, 1.75, ok(.97, .008, 100), 18); m.sphere(c+A([s*.10, .02, .42]), 1.42, ok(.22, .05, 250), 18); m.sphere(c+A([s*.02-.35, .62, 1.62]), .42, ok(.985, .005, 100), 10); m.sphere(c+A([s*.02+.42, -.42, 1.62]), .20, ok(.95, .02, 200), 8)
    u = np.linspace(-1, 1, 15); sx = u*2.0; sy = 1.75+.62*np.abs(u)**1.8; sz = []
    for a_, b_ in zip(sx, sy):
        lo, hi = 8., 22.
        for _ in range(24):
            k = (lo+hi)/2
            if body(A([[a_, b_, k]], F32))[0] > 0: hi = k
            else: lo = k
        sz.append(lo)
    m.tube(np.stack([sx, sy, A(sz)], -1), .115, ok(.38, .08, 30), 6)
    for s in (-1, 1): m.sphere((s*.62, 3.25, sz[7]-.35), .13, ok(.45, .08, 160), 6)
    d = m.done(); X = np.zeros((len(d['V']), 4)); X[:, 0] = 3; X[:, 1] = 1; P.append((d['V'], d['N'], tri(d['F']), d['C'][:, :3], X)); return join(P, .01)
def join(P, s=1.):
    V, N, T, C, X = [], [], [], [], []; n = 0
    for v, nn, t, c, x in P: V.append(v*s); N.append(nn); T.append(t+n); C.append(np.c_[c, np.ones(len(c))]); X.append(x); n += len(v)
    return dict(V=np.concatenate(V), N=np.concatenate(N), T=np.concatenate(T), C=np.concatenate(C), X=np.concatenate(X))
# ---------- クジラ：体長 10（ゲーム側で拡大）。やさしい丸顔 ----------
def whale():
    def f(p):
        q = np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1).astype(F32); d = ell(q, (0, .05, 2.1), (1.18, 1.10, 2.75)); d = su(d, ell(q, (0, -.28, 2.3), (1.10, .95, 2.45)), .35); d = su(d, cap(q, (0, .12, 1.0), (0, .28, -4.1), .86, .20), .9); d = su(d, ell(q, (0, .30, -4.75), (.42, .10, .55)), .35)
        d = su(d, ell(q, (.92, .33, -5.15), (1.05, .085, .42), rotY(.42)), .18); d = su(d, ell(q, (1.75, -.72, 1.35), (1.25, .115, .40), rotY(.55)@rotZ(.32)), .28); d = su(d, ell(q, (0, 1.02, -1.35), (.09, .34, .42), rotX(-.5)), .30); d = su(d, ell(q, (0, 1.02, 2.95), (.22, .10, .34)), .25)
        yl = -.12+.30*np.exp(-((q[..., 2]-3.3)/1.1)**2)*0-.10*np.cos((q[..., 2]-2.0)*.95); d = d+.020*np.exp(-((q[..., 1]-yl)/.045)**2)*(q[..., 2] > 1.9)*ss(1.7, 2.4, q[..., 2]); return d
    V, N, T = mesh_sdf(f, (-3.3, -1.7, -6.1), (3.3, 1.9, 5.2), .075, 11000, 'whale'); x, y, z = V.T; ax = np.abs(x); top, mid, bel = ok(.50, .070, 238), ok(.62, .065, 225), ok(.93, .022, 200); yl = -.12-.10*np.cos((z-2.0)*.95); k = ss(yl+.10, yl-.16, y)*(z > -1.6)+ss(-.0, -.35, y)*(z <= -1.6)*ss(-4, -1.6, z); C = lerp(cc(top, len(V)), cc(mid, len(V)), ss(.9, -.1, y)); C = lerp(C, cc(bel, len(V)), np.clip(k, 0, 1)*(ax < 1.35)); g = .5+.5*np.cos(ax*26); C = C*(1-.20*(g**3)*np.clip(k, 0, 1)*(z > -.6)*(ax < 1.2))[:, None]
    fin = ss(1.25, 1.8, ax)*(z > 0); C = lerp(C, cc(ok(.72, .055, 215), len(V)), fin*.6*(N[:, 1] < 0)); ln = np.exp(-((y-yl-.02)/.030)**2)*(z > 1.95)*(ax > .2); C = lerp(C, cc(ok(.34, .06, 245), len(V)), .55*ln); r = np.random.default_rng(4)
    for _ in range(60): c = V[r.integers(len(V))]; w = r.uniform(.03, .07); C = lerp(C, cc(ok(.80, .04, 210), len(V)), .55*np.exp(-(((V-c)**2).sum(1)/w**2))*(c[1] > .1))
    C = lerp(C, cc(ok(.78, .10, 20), len(V)), .30*np.exp(-(((y+.02)/.16)**2+((z-2.35)/.26)**2))*(ax > .7)); X = np.stack([np.where(fin > .05, 1., 0.), fin, np.sign(x), np.zeros(len(V))], -1); P = [(V, N, T, C, X)]; m = Mesh()
    from princess import surf_z
    for s in (-1, 1):
        lo, hi = 0., 3.
        for _ in range(24):
            k = (lo+hi)/2
            if f(A([[k, .16, 2.55]], F32))[0] > 0: hi = k
            else: lo = k
        c = A([s*(lo-.045), .16, 2.55]); m.sphere(c, .135, ok(.20, .04, 260), 16); m.sphere(c+A([s*.105, .055, .045]), .036, ok(.98, .005, 100), 10); t = np.linspace(-1.1, 1.1, 9); m.tube(np.stack([s*(lo+.012-.03*t*t), .16+.16*np.cos(t), 2.55+.17*np.sin(t)], -1), .020, ok(.38, .06, 240), 5)
    d = m.done(); P.append((d['V'], d['N'], tri(d['F']), d['C'][:, :3], np.zeros((len(d['V']), 4)))); return join(P)
# ---------- 魚：体長 1。くねりは頂点シェーダー ----------
def fish(body, back, fin, tall=.24, thick=.10, stripe=None, fork=.55):
    m = Mesh(); u = np.linspace(0, 1, 9)[None]; a = np.linspace(0, 2*PI, 9)[:, None]; h = tall*np.sin(np.clip(u*.94+.03, 0, 1)*PI)**.8*(1-.42*u)*1.25*ss(-.012, .07, u)+.004; w = thick*np.sin(np.clip(u*.90+.05, 0, 1)*PI)**.75*(1-.5*u)*1.3*ss(-.012, .06, u)+.003; Z = .42-.80*u; Y = np.sin(a)*h; C = lerp(A(body), A(back), ss(-.1, .75, np.sin(a))*np.ones_like(u))
    if stripe is not None: C = lerp(C, np.broadcast_to(A(stripe), C.shape), (ss(.20, .24, u)*ss(.34, .30, u)+ss(.55, .59, u)*ss(.70, .66, u))*np.ones_like(a))
    m.grid(np.stack(np.broadcast_arrays(np.cos(a)*w, Y, Z), -1), C, closed=True, out=('out', (0, 0, 0))); 
    v = np.linspace(-1, 1, 7)[:, None]; q = np.linspace(0, 1, 3)[None]; m.grid(np.stack(np.broadcast_arrays(0*v, v*(.035+q*.20), -.36-q*(.10+.16*np.abs(v)**fork)), -1), lerp(A(fin), A(body), .4*(1-q)*np.ones_like(v)), out=(1, 0, 0)); t = np.linspace(0, 1, 6)[:, None]
    m.grid(np.stack(np.broadcast_arrays(0*t, tall*.86*np.sin((t*.62+.30)*PI)*1.0+q*.10*np.sin((t*.9+.08)*PI), .20-.44*t-.05*q), -1), fin, out=(1, 0, 0)); m.grid(np.stack(np.broadcast_arrays(0*t, -tall*.78*np.sin((t*.5+.38)*PI)-q*.075*np.sin((t*.9+.08)*PI), .02-.26*t-.05*q), -1), fin, out=(1, 0, 0))
    for s in (-1, 1): m.grid(np.stack([s*(thick*.95+q*.06*np.ones_like(t)), -.02-.05*q+(t-.5)*.06*(1+q), .14-.15*q*np.ones_like(t)], -1), fin, out=(s, 0, 0)); m.sphere((s*thick*.80, tall*.18, .285), .036, ok(.97, .01, 100), 5); m.sphere((s*(thick*.80+.014), tall*.18, .290), .026, ok(.18, .03, 260), 4)
    d = m.done(); return dict(V=d['V'], N=d['N'], T=tri(d['F']), C=np.c_[d['C'][:, :3], np.ones(len(d['V']))])
def pet(kind):   # 泡の中の魚。近くで見るので、ひれの筋・えら・大きな目まで作る
    m = Mesh(); clown = kind == 'clown'; tall, thick = (.225, .150) if clown else (.285, .120); n = 52; u = (np.linspace(0, 1, n)**1.35)[None]; nose = np.sqrt(np.clip(u/.05, 0, 1)*(2-np.clip(u/.05, 0, 1))); a = np.linspace(0, 2*PI, 33)[:, None]; sa, ca = np.sin(a), np.cos(a)
    body = np.sin(np.clip(u*.90+.085, 0, 1)*PI)**.62*(1-.48*u**1.6)*ss(-.03, .13, u)**.8+.012; body = body*nose; hh = tall*body*np.where(sa > 0, 1.0+.06*np.sin(u*PI), .94); w = thick*np.sin(np.clip(u*.86+.10, 0, 1)*PI)**.6*(1-.62*u**1.3)*ss(-.03, .12, u)**.7*1.12+.006; w = w*nose
    X = np.sign(ca)*np.abs(ca)**.92*w; Y = sa*hh; Z = .43-.80*u*np.ones_like(a); gill = ss(.012, 0., np.abs(u-.335-.05*sa*sa))*(np.abs(sa) < .75); X = X*(1-.05*gill)
    if clown:
        top, bel, fin, edge = ok(.70, .175, 42), ok(.82, .135, 62), ok(.74, .165, 48), ok(.30, .05, 40); C = lerp(cc3(top, X), cc3(bel, X), ss(.35, -.75, sa)*np.ones_like(u)); q = u+.045*np.cos(sa*1.4)
        for c0, wd in ((.335, .052), (.640, .040), (.955, .030)): d = np.abs(q-c0)-wd; C = lerp(C, cc3(edge, X), ss(.022, .010, d)*np.ones_like(a)); C = lerp(C, cc3(ok(.965, .012, 90), X), ss(.006, -.004, d)*np.ones_like(a))
    else:
        top, bel, fin, edge = ok(.60, .150, 250), ok(.90, .055, 215), ok(.88, .155, 98), ok(.86, .15, 96); C = lerp(cc3(top, X), cc3(bel, X), ss(.45, -.55, sa)*np.ones_like(u)); C = lerp(C, cc3(ok(.80, .11, 225), X), .55*(.5+.5*np.sin(u*46+np.round(a/(2*PI)*32)%2*PI))*ss(.30, .42, u)*ss(.95, .8, u)*(sa > -.4)); C = lerp(C, cc3(edge, X), ss(.30, .20, u+.05*sa)*.92*np.ones_like(a)); C = lerp(C, cc3(edge, X), ss(.90, .97, u)*np.ones_like(a))
    C = C*(1-.35*gill[..., None]); m.grid(np.stack([X, Y, Z], -1), C, closed=True, out=('out', (0, 0, 0)))
    tipc = ok(.97, .02, 90) if clown else ok(.95, .09, 104)
    def web(base, tip, k, bend=0.):   # ひれ：筋がうき、ふちが波うつ
        nt = len(base); t = np.linspace(0, 1, nt)[:, None]; q = np.linspace(0, 1, 6)[None]; ray = .5+.5*np.cos(t*k*2*PI); P = base[:, None]+(tip-base)[:, None]*(q*(1-.07*(1-ray)))[..., None]; P[..., 0] += .006*(ray-.5)*np.sin(q*PI)+bend*q*q; c = lerp(cc3(fin, P[..., 0]), cc3(tipc, P[..., 0]), np.clip(.70*ss(.62, 1., q)+.30*ray*q, 0, 1))
        if clown: c = lerp(c, cc3(edge, P[..., 0]), ss(.90, .97, q)*.85*np.ones_like(t))
        m.grid(P, c, out=(1, 0, 0))
    t = np.linspace(0, 1, 41); f = lambda x, y, z: np.stack([0*t+x, y, z], -1); hy = lambda z: np.interp((.43-z)/.80, u[0], body[0])*tall
    zb = .24-.50*t; web(f(0, hy(zb)*.93, zb), f(0, hy(zb)*.95+(.045+.115*np.sin(np.clip(t*.86+.14, 0, 1)*PI)**.8*(1-.25*np.exp(-((t-.52)/.07)**2)*clown)), zb-.10-.03*t), 13)
    zb = .02-.28*t; web(f(0, -hy(zb)*.88, zb), f(0, -hy(zb)*.90-.105*np.sin(np.clip(t*.80+.18, 0, 1)*PI)**.8-.01, zb-.10), 8)
    v = t*2-1; web(f(0, v*.040, 0*t-.350), f(0, v*.185+.02*np.sin(v*PI), -.350-(.20+.035*v*v-(.0 if clown else .03)*np.cos(v*PI/2))), 10)
    for s in (-1, 1):
        ph = -1.05+1.75*t; web(np.stack([0*t+s*thick*.80, -.045+.035*(t-.5), .085-.02*np.cos(t*PI)], -1), np.stack([s*(thick*.80+.095+.03*np.sin(t*PI)), -.045+.165*np.sin(ph)*1.0-.02, .085-.175*np.cos(ph)], -1), 9); ph = -.5+.9*t; web(np.stack([0*t+s*.030, -hy(.10)*.90+0*t, .13-.06*t], -1), np.stack([0*t+s*.075, -hy(.10)-.11+.03*t, .07-.12*t], -1), 6)
        z0 = .255; wx = float(np.interp((.43-z0)/.80, u[0], w[0]))*.90; e = np.array([s*wx, .052, z0]); d = np.array([s*.90, .10, .42]); d = d/np.linalg.norm(d); m.sphere(tuple(e-d*.018), .070, ok(.975, .006, 100), 20); m.sphere(tuple(e+d*.012), .053, ok(.50, .10, 65) if clown else ok(.46, .11, 235), 20); m.sphere(tuple(e+d*.032), .041, ok(.17, .03, 265), 20); m.sphere(tuple(e+d*.060+np.array([0, .018, .014])), .0125, ok(.99, .004, 100), 8)
    r = np.linspace(-1, 1, 13)[:, None]; c = np.linspace(0, 2*PI, 7)[None]; mx = r*.046; my = -.055+.020*r*r; mz = .4215-.42*(r*.046)**2/.02*.55; m.grid(np.stack(np.broadcast_arrays(mx+0*c, my+.0055*np.sin(c), mz+.0065*np.cos(c)), -1), ok(.42, .09, 25), out=('out', (0, -.05, .41)))
    d = m.done(); return dict(V=d['V'], N=d['N'], T=tri(d['F']), C=np.c_[d['C'][:, :3], np.ones(len(d['V']))])
def banner():   # 群れの大きな魚：帯のある、背びれの長い魚。体の丸み・うろこ・えら・筋のあるひれ
    m = Mesh(); tall, thick, n = .30, .115, 26; u = (np.linspace(0, 1, n)**1.3)[None]; nose = np.sqrt(np.clip(u/.05, 0, 1)*(2-np.clip(u/.05, 0, 1))); a = np.linspace(0, 2*PI, 21)[:, None]; sa, ca = np.sin(a), np.cos(a)
    body = (np.sin(np.clip(u*.90+.085, 0, 1)*PI)**.72*(1-.50*u**1.6)*ss(-.05, .20, u)**.9+.012)*nose; hh = tall*body*np.where(sa > 0, 1.05, .92); w = (thick*np.sin(np.clip(u*.86+.10, 0, 1)*PI)**.6*(1-.62*u**1.3)*ss(-.03, .14, u)**.7*1.12+.006)*nose; X = np.sign(ca)*np.abs(ca)**.92*w; Y = sa*hh; Z = .44-.80*u*np.ones_like(a)
    ivory, blush, plum, fin, tipc = ok(.955, .018, 70), ok(.86, .070, 20), ok(.40, .095, 318), ok(.80, .125, 28), ok(.95, .045, 60); C = lerp(cc3(blush, X), cc3(ivory, X), ss(.95, -.1, sa)*np.ones_like(u)); q = u+.05*np.cos(sa*1.5)
    for c0, wd in ((.20, .035), (.455, .062), (.80, .050)): C = lerp(C, cc3(plum, X), ss(.020, -.004, np.abs(q-c0-.10*sa*(c0 > .3))-wd)*.92*np.ones_like(a))
    C = C*(1-.10*(.5+.5*np.sin(u*64+np.round(a/(2*PI)*20)%2*PI))*ss(.32, .42, u)*ss(.95, .8, u))[..., None]; C = C*(1-.25*ss(.018, 0., np.abs(u-.30-.05*sa*sa))*(np.abs(sa) < .75))[..., None]; m.grid(np.stack([X, Y, Z], -1), C, closed=True, out=('out', (0, 0, 0)))
    def web(base, tip, k):
        t = np.linspace(0, 1, len(base))[:, None]; q = np.linspace(0, 1, 4)[None]; ray = .5+.5*np.cos(t*k*2*PI); P = base[:, None]+(tip-base)[:, None]*(q*(1-.08*(1-ray)))[..., None]; m.grid(P, lerp(cc3(fin, P[..., 0]), cc3(tipc, P[..., 0]), np.clip(.75*ss(.55, 1., q)+.35*ray*q, 0, 1)), out=(1, 0, 0))
    f = lambda x, y, z: np.stack([0*z+x, 0*z+y, z], -1); hy = lambda z: np.interp((.44-z)/.80, u[0], body[0])*tall
    t = np.linspace(0, 1, 19); zb = .20-.44*t; web(f(0, hy(zb)*.95, zb), f(0, hy(zb)+.06+.30*np.exp(-((t-.30)/.13)**2)+.09*np.sin(np.clip(t*.8+.2, 0, 1)*PI), zb-.10-.26*np.exp(-((t-.30)/.15)**2)), 6)
    t = np.linspace(0, 1, 15); zb = .02-.27*t; web(f(0, -hy(zb)*.88, zb), f(0, -hy(zb)*.90-.15*np.sin(np.clip(t*.80+.18, 0, 1)*PI)**.8, zb-.12), 5); v = t*2-1; web(f(0, v*.040, 0*t-.338), f(0, v*.20+.02*np.sin(v*PI), -.338-(.19+.05*v*v)), 5)
    for s in (-1, 1):
        ph = -1.05+1.75*t; web(np.stack([0*t+s*thick*.86, -.045+.035*(t-.5), .085-.02*np.cos(t*PI)], -1), np.stack([s*(thick*.86+.085+.03*np.sin(t*PI)), -.065+.155*np.sin(ph), .085-.175*np.cos(ph)], -1), 4)
        z0 = .285; wx = float(np.interp((.44-z0)/.80, u[0], w[0]))*.90; e = np.array([s*wx, .045, z0]); d = np.array([s*.92, .08, .38]); d = d/np.linalg.norm(d); m.sphere(tuple(e-d*.016), .054, ok(.96, .02, 85), 9); m.sphere(tuple(e+d*.018), .037, ok(.18, .03, 285), 9); m.sphere(tuple(e+d*.044+np.array([0, .014, .010])), .010, ok(.99, .004, 100), 5)
    d = m.done(); return dict(V=d['V'], N=d['N'], T=tri(d['F']), C=np.c_[d['C'][:, :3], np.ones(len(d['V']))])
def cc3(c, like): return np.broadcast_to(A(c), like.shape+(3,)).astype(float).copy()
def ray():   # エイ：幅 2
    m = Mesh(); u = np.linspace(-1, 1, 41)[:, None]; v = np.linspace(0, 1, 19)[None]; au = np.abs(u); fr = .52-.50*au**1.7+.05*np.cos(u*PI*3)*(au < .33); bk = -.42+.36*au**.9-.30*np.exp(-(u/.10)**2)*0; Z = fr+(bk-fr)*v; th = .115*np.exp(-(au/.36)**2)*np.sin(np.clip(v*.96+.02, 0, 1)*PI)**.7+.020*np.sin(np.clip(v, .02, .98)*PI)**.5*(1-au*.8); tc, sp = ok(.55, .060, 235), ok(.90, .03, 200); bl = np.exp(-((au-.42)/.16)**2-((v-.35)/.12)**2)
    for s, c in ((1, lerp(np.broadcast_to(tc, u.shape[:1]+v.shape[1:]+(3,)), np.broadcast_to(sp, u.shape[:1]+v.shape[1:]+(3,)), bl*.8)), (-1, ok(.94, .015, 200))): m.grid(np.stack(np.broadcast_arrays(u, s*th, Z), -1), c, out=(0, s, 0))
    t = np.linspace(0, 1, 8); m.tube(np.stack([0*t, 0*t+.01, -.38-.62*t], -1), .020*(1-t)+.004, tc, 6)
    for s in (-1, 1): m.tube([(s*.15, 0, .50), (s*.165, -.015, .60), (s*.14, -.03, .67)], [.035, .030, .016], tc, 7); m.sphere((s*.185, .045, .47), .024, ok(.16, .03, 260), 8)
    d = m.done(); return dict(V=d['V'], N=d['N'], T=tri(d['F']), C=np.c_[d['C'][:, :3], np.ones(len(d['V']))])
def all_():
    return dict(poco=poco(), whale=whale(), fishA=fish(ok(.80, .125, 40), ok(.74, .165, 32), ok(.82, .12, 10), .21, .095), fishB=banner(), fishC=fish(ok(.90, .03, 220), ok(.60, .10, 238), ok(.78, .06, 225), .14, .075), ray=ray(), petA=pet('clown'), petB=pet('tang'))

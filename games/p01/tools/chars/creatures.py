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
    m = Mesh(); u = np.linspace(0, 1, 15)[None]; a = np.linspace(0, 2*PI, 13)[:, None]; h = tall*np.sin(np.clip(u*.94+.03, 0, 1)*PI)**.8*(1-.42*u)*1.25*ss(-.012, .07, u)+.004; w = thick*np.sin(np.clip(u*.90+.05, 0, 1)*PI)**.75*(1-.5*u)*1.3*ss(-.012, .06, u)+.003; Z = .42-.80*u; Y = np.sin(a)*h; C = lerp(A(body), A(back), ss(-.1, .75, np.sin(a))*np.ones_like(u))
    if stripe is not None: C = lerp(C, np.broadcast_to(A(stripe), C.shape), (ss(.20, .24, u)*ss(.34, .30, u)+ss(.55, .59, u)*ss(.70, .66, u))*np.ones_like(a))
    m.grid(np.stack(np.broadcast_arrays(np.cos(a)*w, Y, Z), -1), C, closed=True, out=('out', (0, 0, 0))); 
    v = np.linspace(-1, 1, 11)[:, None]; q = np.linspace(0, 1, 5)[None]; m.grid(np.stack(np.broadcast_arrays(0*v, v*(.035+q*.20), -.36-q*(.10+.16*np.abs(v)**fork)), -1), lerp(A(fin), A(body), .4*(1-q)*np.ones_like(v)), out=(1, 0, 0)); t = np.linspace(0, 1, 11)[:, None]
    m.grid(np.stack(np.broadcast_arrays(0*t, tall*.86*np.sin((t*.62+.30)*PI)*1.0+q*.10*np.sin((t*.9+.08)*PI), .20-.44*t-.05*q), -1), fin, out=(1, 0, 0)); m.grid(np.stack(np.broadcast_arrays(0*t, -tall*.78*np.sin((t*.5+.38)*PI)-q*.075*np.sin((t*.9+.08)*PI), .02-.26*t-.05*q), -1), fin, out=(1, 0, 0))
    for s in (-1, 1): m.grid(np.stack([s*(thick*.95+q*.06*np.ones_like(t)), -.02-.05*q+(t-.5)*.06*(1+q), .14-.15*q*np.ones_like(t)], -1), fin, out=(s, 0, 0)); m.sphere((s*thick*.80, tall*.18, .285), .036, ok(.97, .01, 100), 9); m.sphere((s*(thick*.80+.014), tall*.18, .290), .026, ok(.18, .03, 260), 8)
    d = m.done(); return dict(V=d['V'], N=d['N'], T=tri(d['F']), C=np.c_[d['C'][:, :3], np.ones(len(d['V']))])
def ray():   # エイ：幅 2
    m = Mesh(); u = np.linspace(-1, 1, 41)[:, None]; v = np.linspace(0, 1, 19)[None]; au = np.abs(u); fr = .52-.50*au**1.7+.05*np.cos(u*PI*3)*(au < .33); bk = -.42+.36*au**.9-.30*np.exp(-(u/.10)**2)*0; Z = fr+(bk-fr)*v; th = .115*np.exp(-(au/.36)**2)*np.sin(np.clip(v*.96+.02, 0, 1)*PI)**.7+.020*np.sin(np.clip(v, .02, .98)*PI)**.5*(1-au*.8); tc, sp = ok(.55, .060, 235), ok(.90, .03, 200); bl = np.exp(-((au-.42)/.16)**2-((v-.35)/.12)**2)
    for s, c in ((1, lerp(np.broadcast_to(tc, u.shape[:1]+v.shape[1:]+(3,)), np.broadcast_to(sp, u.shape[:1]+v.shape[1:]+(3,)), bl*.8)), (-1, ok(.94, .015, 200))): m.grid(np.stack(np.broadcast_arrays(u, s*th, Z), -1), c, out=(0, s, 0))
    t = np.linspace(0, 1, 8); m.tube(np.stack([0*t, 0*t+.01, -.38-.62*t], -1), .020*(1-t)+.004, tc, 6)
    for s in (-1, 1): m.tube([(s*.15, 0, .50), (s*.165, -.015, .60), (s*.14, -.03, .67)], [.035, .030, .016], tc, 7); m.sphere((s*.185, .045, .47), .024, ok(.16, .03, 260), 8)
    d = m.done(); return dict(V=d['V'], N=d['N'], T=tri(d['F']), C=np.c_[d['C'][:, :3], np.ones(len(d['V']))])
def all_():
    return dict(poco=poco(), whale=whale(), fishA=fish(ok(.80, .125, 40), ok(.74, .165, 32), ok(.82, .12, 10), .21, .095), fishB=fish(ok(.93, .035, 95), ok(.80, .12, 245), ok(.90, .13, 98), .31, .085, None, .9), fishC=fish(ok(.90, .03, 220), ok(.60, .10, 238), ok(.78, .06, 225), .14, .075), ray=ray())

"""部品の造形：貝、珊瑚、花、仕掛け。頂点色つき。色は OKLCH で決める。
C.a は用途つき：花=開きぐあい用の根元0→先1、草=揺れ、その他=1"""
import numpy as np
from grid import fbm, ss, A, TILE
PI = np.pi
def bst(L, ax=0): return np.stack(np.broadcast_arrays(*L), ax)
def ok(l, c, h):
    h = np.deg2rad(h); l, a, b = np.broadcast_arrays(A(l, float), c*np.cos(h), c*np.sin(h)); L = (l+.3963377774*a+.2158037573*b)**3; M = (l-.1055613458*a-.0638541728*b)**3; S = (l-.0894841775*a-1.291485548*b)**3
    return bst([4.0767416621*L-3.3077115913*M+.2309699292*S, -1.2684380046*L+2.6097574011*M-.3413193965*S, -.0041960863*L-.7034186147*M+1.707614701*S], -1).clip(.002, 1)
def lerp(a, b, t): return A(a)*(1-t[..., None])+A(b)*t[..., None]

class Mesh:
    def __init__(s): s.V, s.N, s.U, s.C, s.F, s.n, s.X = [], [], [], [], [], 0, []
    def grid(s, P, col, uv=None, a=1., closed=False, out=None, two=False, X=None):
        """X: 追加の頂点情報 (…,4)。花びらの回転軸などに使う"""
        P = A(P, float); q = np.cross(P[1:, :-1]-P[:-1, 1:], P[1:, 1:]-P[:-1, :-1]); flip = False
        if out is not None:
            c = (P[:-1, :-1]+P[1:, 1:])/2; d = c-A(out[1], float) if isinstance(out, tuple) and out[0] == 'out' else np.broadcast_to(A(out, float), c.shape)
            flip = (q*d).sum() < 0
        N = np.zeros_like(P); N[:-1, :-1] += q; N[1:, :-1] += q; N[:-1, 1:] += q; N[1:, 1:] += q
        if closed: t = N[0]+N[-1]; N[0] = N[-1] = t
        for e in (0, -1):   # 極でつぶれた列は法線を平均
            if np.ptp(P[:, e], axis=0).max() < 1e-6: N[:, e] = N[:, e].sum(0)
            if np.ptp(P[e], axis=0).max() < 1e-6: N[e] = N[e].sum(0)
        N = N/np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-12); N = -N if flip else N; m, n = P.shape[:2]; i = np.arange(m*n).reshape(m, n)+s.n; f = bst([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
        if flip: f = f[:, ::-1]
        rgba = np.concatenate([np.broadcast_to(A(col, float), (m, n, 3)), np.broadcast_to(A(a, float), (m, n))[..., None]], -1); uv = np.zeros((m, n, 2)) if uv is None else np.broadcast_to(uv, (m, n, 2)); X = np.zeros((m, n, 4)) if X is None else np.broadcast_to(X, (m, n, 4))
        def put(P, N, f):
            s.V.append(P.reshape(-1, 3)); s.N.append(N.reshape(-1, 3)); s.U.append(uv.reshape(-1, 2)); s.C.append(rgba.reshape(-1, 4)); s.X.append(X.reshape(-1, 4)); s.F.append(f); s.n += m*n
        put(P, N, f)
        if two: put(P-N*.002, -N, (f+m*n)[:, ::-1])
        return s
    def tube(s, path, r, col, seg=8, a=1., cap=True, X=None, flat=1., ref=None):
        """曲線にそった管。両端は丸く閉じる"""
        P = A(path, float); n = len(P); r = np.broadcast_to(A(r, float), n).astype(float); T = np.gradient(P, axis=0); T /= np.maximum(np.linalg.norm(T, axis=1, keepdims=True), 1e-9)
        up = A(ref, float) if ref is not None else (A([0, 1., 0]) if abs(T[0, 1]) < .9 else A([1., 0, 0])); U = np.zeros_like(P); u = np.cross(up, T[0]); u /= np.linalg.norm(u)
        for i in range(n): u = u-T[i]*(u@T[i]); u /= max(np.linalg.norm(u), 1e-9); U[i] = u
        B = np.cross(T, U); col = np.broadcast_to(A(col, float), (n, 3)); al = np.broadcast_to(A(a, float), n)
        if cap:
            k = 3; th = np.linspace(0, PI/2, k+1)[:-1]; P = np.concatenate([[P[0]-T[0]*r[0]*np.cos(t)*.9 for t in th], P, [P[-1]+T[-1]*r[-1]*np.sin(t)*.9 for t in np.linspace(0, PI/2, k+1)[1:]]]); r = np.concatenate([[r[0]*np.sin(t) for t in th], r, [r[-1]*np.cos(t) for t in np.linspace(0, PI/2, k+1)[1:]]]); U = np.concatenate([U[:1]]*k+[U]+[U[-1:]]*k); B = np.concatenate([B[:1]]*k+[B]+[B[-1:]]*k); col = np.concatenate([col[:1]]*k+[col]+[col[-1:]]*k); al = np.concatenate([al[:1]]*k+[al]+[al[-1:]]*k)
            if X is not None and np.ndim(X) == 2: X = np.concatenate([X[:1]]*k+[X]+[X[-1:]]*k)
        an = np.linspace(0, 2*PI, seg+1)[:, None, None]; G = P[None]+(np.cos(an)*U[None]*flat+np.sin(an)*B[None])*r[None, :, None]; L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
        uv = bst([an[..., 0]/(2*PI), L[None]], -1); q = np.cross(G[1:, :-1]-G[:-1, 1:], G[1:, 1:]-G[:-1, :-1]); c = (P[:-1]+P[1:])/2; o = (q*((G[:-1, :-1]+G[1:, 1:])/2-c[None])).sum()
        if o < 0: G = G[::-1]; uv = uv[::-1]
        return s.grid(G, np.broadcast_to(col[None], G.shape), uv, np.broadcast_to(al[None], G.shape[:2]), closed=True, X=None if X is None else np.broadcast_to(A(X, float)[None] if np.ndim(X) == 2 else X, G.shape[:2]+(4,)))
    def sphere(s, c, r, col, seg=16, sq=(1, 1, 1), a=1., f=None, X=None, rot=None):
        t = np.linspace(0, 2*PI, seg+1)[:, None]; p = np.linspace(-PI/2, PI/2, seg//2+1)[None]; D = bst([np.cos(p)*np.cos(t), np.sin(p)*np.ones_like(t), np.cos(p)*np.sin(t)], -1); D[-1] = D[0]; R = D*A(sq)*r
        if f is not None: R = f(D, R)
        if rot is not None: R = R@A(rot).T
        cc = col(D) if callable(col) else col; return s.grid(A(c)+R, cc, bst([t/(2*PI), p/PI+.5], -1), a, closed=True, out=('out', c), X=X)
    def lathe(s, prof, col, seg=24, mod=None, c=(0, 0, 0), a=1., axis='y', out=None):
        pr = A(prof, float); t = np.linspace(0, 2*PI, seg+1)[:, None]; r = np.broadcast_to(pr[None, :, 0], (seg+1, len(pr))).copy(); h = np.broadcast_to(pr[None, :, 1], r.shape)
        if mod: r = mod(t, h, r)
        P = bst([np.cos(t)*r, h, np.sin(t)*r], -1)
        if axis == 'z': P = P[..., [0, 2, 1]]*[1, -1, 1]
        if axis == 'x': P = P[..., [1, 0, 2]]*[1, -1, 1]
        P = P+A(c); m = P.reshape(-1, 3).mean(0); cc = col(t, h, r) if callable(col) else col; arc = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(pr, axis=0).T))]); return s.grid(P, cc, bst([t/(2*PI)*max(1, round(6.28*pr[:, 0].max())), arc[None]], -1), a, closed=True, out=out or ('out', m))
    def box(s, c, sz, col, b=.02, R=None, a=1.):
        """角丸の箱（超楕円球）"""
        def f(D, r): q = np.sign(D)*np.abs(D)**.22; q = q/np.maximum(np.abs(q).max(-1, keepdims=True), 1e-9); h = A(sz)/2; w = np.clip(q*h, -h+b, h-b); n = D/np.linalg.norm(D, axis=-1, keepdims=True); return w+n*b
        return s.sphere(c, 1, col, 20, f=f, rot=R, a=a)
    def add(s, o, R=None, t=(0, 0, 0), sc=1.):
        R = np.eye(3) if R is None else A(R); d = o.done(); s.V.append(d['V']*sc@R.T+A(t)); s.N.append(d['N']@R.T); s.U.append(d['U']); s.C.append(d['C']); s.X.append(d['X']); s.F.append(d['F']+s.n); s.n += len(d['V']); return s
    def done(s): return dict(V=np.concatenate(s.V), N=np.concatenate(s.N), U=np.concatenate(s.U), C=np.concatenate(s.C), X=np.concatenate(s.X), F=np.concatenate(s.F))
def rotY(a): c, s = np.cos(a), np.sin(a); return A([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rotX(a): c, s = np.cos(a), np.sin(a); return A([[1, 0, 0], [0, c, -s], [0, s, c]])
def rotZ(a): c, s = np.cos(a), np.sin(a); return A([[c, -s, 0], [s, c, 0], [0, 0, 1]])

# ---------- 貝 ----------
def scallop_dish(R, ribs=11, depth=.20, outer=(.80, .075, 32), inner=(.90, .030, 60), amax=1.28, n=6, thick=.045, edge=.02):
    """帆立貝の片がら。蝶つがいは -z 側、口は +z へ。皿の内側が上"""
    m = Mesh(); na = ribs*n; a = np.linspace(-amax, amax, na+1)[:, None]; q = np.linspace(0, 1, 15)[None]**.85; t = np.abs(a)/amax
    RR = 2*R*(1-.20*t**2.3)*(1+edge*np.cos(a/amax*PI*ribs)); r = q*RR*.98; X = np.sin(a)*r*.86; Z = np.cos(a)*r-R; bowl = depth*R*(1-np.clip((X/(R*1.02))**2+((Z)/(R*1.02))**2, 0, 1.0)); rib = np.cos(a/amax*PI*ribs)*ss(.06, .45, q)
    yb = -bowl-.055*R*rib*.55; li = rib*.5+.5; gr = .5+.5*np.sin(q*46+1.5*fbm(bst([a*0+q*3, a*0+q, a*0+q*0], -1), 2, 3)); C1 = ok(outer[0]-.10*(1-li)+.035*gr-.10*(1-q), outer[1]*(1.15-.35*q), outer[2]+8*gr); C0 = ok(inner[0]-.02*(1-li)+.03*q, inner[1]+.022*(1-ss(0, .55, q)), inner[2]-35*(1-ss(0, .6, q)))
    e = ss(.86, 1, q); up = bst([X, yb+thick*R*(1-.75*e), Z], -1); dn = bst([X, yb-thick*R*.3, Z], -1)
    m.grid(up, C0, bst([X, Z], -1), 1., out=(0, 1, 0)); m.grid(dn, C1, bst([X, Z], -1), 0., out=(0, -1, 0)); rim = bst([up[:, -1], (up[:, -1]+dn[:, -1])/2+A([0, 0, .012*R]), dn[:, -1]], 1); m.grid(rim, ok(.90, .03, 50), out=('out', (0, 0, 0)))
    for s in (0, -1): m.grid(bst([up[s], dn[s]], 0), ok(.88, .035, 50), out=('out', (0, 0, 0)))
    ear = .46*R; m.box((0, -.02*R, -R*1.0), (ear*2, .10*R, .30*R), ok(.80, .07, 36), .03*R); return m
def conch(col1=(.86, .055, 45), col2=(.72, .11, 25), S=1.):
    """巻貝。口は +x 方向へひらき、殻頂は -x 側"""
    m = Mesh(); turns = 4.6; n = 150; t = np.linspace(0, 1, n); th = t*turns*2*PI; g = np.exp(3.15*(t-1)); seg = 26; ph = np.linspace(0, 2*PI, seg+1)[:, None]
    rad = .50*g; ax = -2.15*(1-g**.92)-.05; rr = .46*g*(1+.62*ss(.90, 1, t)); knob = 1+.17*np.maximum(np.cos(th*4.0), 0)**3*ss(.25, .5, t)*(1-ss(.93, 1, t)); el = 1.32+.45*ss(.86, 1, t)
    cy, cz = np.cos(th), np.sin(th); bulge = np.where(np.sin(ph) < 0, 1, 1)
    u = np.cos(ph)*rr*1.0; w = np.sin(ph)*rr*el; kk = 1+(knob-1)*np.clip(np.cos(ph-2.4), 0, 1)**2; d = rad+u*kk; P = bst([ax+w*kk, d*cy, d*cz], -1); band = .5+.5*np.cos(ph*3+th*.0); spot = ss(.2, 1.2, fbm(bst([w*7, d*cy*7, d*cz*7], -1), 3, 5)*2)
    C = lerp(ok(*col1), ok(*col2), np.clip(.30*band+.55*spot+.25*(1-g), 0, 1)*np.ones_like(d)); m.grid(P*S, C, closed=True, out=None)
    if (m.N[-1].reshape(P.shape)*(P-bst([ax, rad*cy, rad*cz], -1)[None])).sum() < 0: m.N[-1] *= -1; m.F[-1] = m.F[-1][:, ::-1]
    # 口の内側（桃色の真珠層）
    e = P[:, -1]; c0 = e.mean(0); k = np.linspace(0, 1, 8)[None, :, None]; tang = A([0, -np.sin(th[-1]), np.cos(th[-1])]); fl = e[:, None]*(1-k**1.0*.75)+c0*(k*.75)-tang*(ss(0, 1, k)*.55*g[-1]); fl[:, 0] = e; lip = e+(e-c0)*.06+tang*.035; m.grid(bst([e, lip, e*.96+c0*.04+tang*.02], 1)*S, ok(.90, .055, 30), closed=True, out=tang); fl[:, 0] = e*.96+c0*.04+tang*.02; m.grid(fl*S, lerp(ok(.90, .06, 25), ok(.70, .13, 12), np.linspace(0, 1, 8)[None]*np.ones((seg+1, 1))), closed=True, out=tang); return m
def starfish(R=1., col=(.80, .13, 78), col2=(.88, .10, 92)):
    m = Mesh(); n = 80; q = np.linspace(0, 1, 14)[None]; a = np.linspace(0, 2*PI, n+1)[:, None]; k = np.abs(((a/(2*PI)*5) % 1)-.5)*2; arm = .36+.64*ss(.18, 1, k)**2.1; r = q*arm*R; ridge = (1-q**2.2)*.20*R*(.65+.35*ss(.3, 1, k)); bump = .012*R*np.cos(q*42)*ss(.5, 1, k)*(1-q)
    for s in (1, -1): P = bst([np.sin(a)*r, s*(ridge*(1 if s > 0 else .35)+(bump if s > 0 else 0)), np.cos(a)*r], -1); m.grid(P, lerp(ok(*col), ok(*col2), np.clip(ss(.55, 1, k)*(1-q)+.35*np.cos(q*42), 0, 1)), closed=True, out=(0, s, 0))
    return m
# ---------- 珊瑚と花 ----------
def staghorn(seed, h=1., col=(.72, .135, 22), tip=(.93, .045, 60), stems=7, depth=3):
    """枝珊瑚：根元から何本も立ちあがり、細かく分かれる（手の形に見えないよう、幹を作らない）"""
    m = Mesh(); r = np.random.default_rng(seed)
    def grow(p, d, L, rad, k):
        n = 3; pts = [p]; q = p.copy(); v = d.copy()
        for i in range(n): v = v+r.normal(0, .10, 3)+A([0, .09, 0]); v /= np.linalg.norm(v); q = q+v*L/n; pts.append(q)
        t = np.clip((A(pts)[:, 1]/h-.30)/.85, 0, 1)*.55+(np.linspace(0, .5, n+1) if k == 0 else 0); m.tube(pts, np.linspace(rad, rad*.80, n+1), lerp(ok(*col), ok(*tip), np.clip(t, 0, 1)), 6)
        if k == 0: return
        a0 = r.uniform(0, 2*PI)
        for j in range(2 if k > 1 or r.random() < .45 else 3):
            a = a0+j*PI*(1. if k > 1 else .67)+r.normal(0, .3); s = np.cross(v, [np.cos(a), .15, np.sin(a)]); s /= np.linalg.norm(s); u = v*.80+s*.60; u /= np.linalg.norm(u); grow(q, u, L*r.uniform(.66, .92), rad*.80, k-1)
    for i in range(stems): a = i*2*PI/stems+r.normal(0, .25); w = r.uniform(.25, .75) if i else .05; d = A([np.cos(a)*w, 1., np.sin(a)*w]); grow(A([np.cos(a)*.10*h, -.04, np.sin(a)*.10*h])*(i > 0), d/np.linalg.norm(d), .30*h*r.uniform(.75, 1.1), .040*h, depth-1)
    return m
def seafan(seed, h=1.3, col=(.58, .13, 345), tip=(.78, .11, 10)):
    m = Mesh(); r = np.random.default_rng(seed)
    def grow(p, a, L, rad, k):
        n = 3 if k > 2 else 2; pts = [p]; q = p.copy()
        for i in range(n): a += r.normal(0, .07); q = q+A([np.sin(a), np.cos(a), .10*r.normal()])*L/n; pts.append(q)
        t = np.clip(A(pts)[:, 1]/h, 0, 1); m.tube(pts, np.linspace(rad, rad*.8, n+1), lerp(ok(*col), ok(*tip), t), 5 if k > 3 else 3)
        if k == 0: return
        grow(q, a-r.uniform(.20, .42), L*r.uniform(.78, .95), rad*.74, k-1); grow(q, a+r.uniform(.20, .42), L*r.uniform(.78, .95), rad*.74, k-1)
    grow(A([0, -.05, 0]), 0, .24*h, .040*h, 6); return m
def plate(seed, R=.9, col=(.70, .070, 195), rim=(.90, .05, 170)):
    m = Mesh(); r = np.random.default_rng(seed)
    for i in range(4):
        y = .12+.24*i*R; rr = R*(1-.17*i)*r.uniform(.85, 1.05); cx, cz = r.normal(0, .10*R, 2); a = np.linspace(0, 2*PI, 43)[:, None]; q = np.linspace(.0, 1, 8)[None]**.8; ph = r.uniform(0, 6); ru = 1+.10*np.sin(a*5+ph)+.05*np.sin(a*11+ph*2); X = cx+np.cos(a)*q*rr*ru; Z = cz+np.sin(a)*q*rr*ru; Y = y+.26*rr*q**2+.055*rr*np.sin(a*7+ph)*q**3
        for s, d in ((1, 0), (-1, -.05*rr)): m.grid(bst([X, Y+d*(1-q**6), Z], -1), lerp(ok(*col), ok(*rim), np.clip(ss(.72, 1, q)+.16*np.cos(q*34), 0, 1)*np.ones_like(a)), closed=True, out=(0, s, 0))
        m.tube([(cx*.3, y-.26*R, cz*.3), (cx, y+.02, cz)], [.16*R, .11*R], ok(*col), 9)
    return m
def flower(col=(.80, .125, 5), col2=(.93, .045, 80), n=13, core=(.86, .11, 88)):
    """海の花。X = (花びらの向き角, 根元からの割合, 層, 0)。開く動きは頂点シェーダー"""
    m = Mesh(); m.tube([(0, -.05, 0), (.01, .12, 0), (0, .24, 0)], [.15, .12, .17], lerp(ok(.62, .07, 150), ok(.80, .08, 110), np.linspace(0, 1, 3)), 14, a=0.)
    for lay, (N, L, w, tl) in enumerate(((n, .50, .135, .0), (n-3, .38, .12, .5))):
        for i in range(N):
            an = (i+tl)/N*2*PI; u = np.linspace(-1, 1, 5)[:, None]; v = np.linspace(0, 1, 7)[None]; W = w*np.sin(np.clip(v*.86+.14, 0, 1)*PI)**.62; X = u*W; Z = v*L; Y = .10*(u*u)*W/w*.35*np.ones_like(v)+.03*np.sin(v*PI); P = bst([X, Y, Z], -1)
            C = lerp(ok(*col), ok(*col2), np.clip(ss(.35, 1, v)*.85*np.ones_like(u)+.30*(np.abs(u) < .2)*(1-v), 0, 1)); Xs = bst([A(an), v+0*u, A(float(lay)), A(1.)], -1); m.grid(P, C, a=v*np.ones_like(u), out=(0, 1, 0), two=True, X=Xs)
    m.sphere((0, .27, 0), .125, lambda D: lerp(ok(*core), ok(.94, .06, 95), ss(-.2, .9, D[..., 1])), 14, sq=(1, .75, 1), a=0.); return m
def grass(seed, n=16, h=.6, col=(.50, .085, 160), tip=(.80, .10, 130), w=.030, spread=.16):
    m = Mesh(); r = np.random.default_rng(seed)
    for i in range(n):
        a = r.uniform(0, 2*PI); d = spread*np.sqrt(r.random()); H = h*r.uniform(.55, 1.1); b = r.uniform(.15, .55)*H; f = r.uniform(0, 2*PI); t = np.linspace(0, 1, 7)[None]; u = A([[-1.], [0.], [1.]]); W = w*(1-t**2.2)*r.uniform(.8, 1.3); X = d*np.cos(a)+np.cos(f)*b*t**1.8+np.cos(f+PI/2)*u*W; Z = d*np.sin(a)+np.sin(f)*b*t**1.8+np.sin(f+PI/2)*u*W; Y = H*(t-.12*t**3)-.02+0*u+.010*(1-np.abs(u)); m.grid(bst([X, Y, Z], -1), lerp(ok(*col), ok(*tip), t**1.3*np.ones_like(u)), a=t**1.5*np.ones_like(u), out=(np.cos(f)*-.4, 1, np.sin(f)*-.4), two=True)
    return m
def kelp(seed, h=9., col=(.46, .080, 118), tip=(.70, .10, 105)):
    m = Mesh(); r = np.random.default_rng(seed)
    for j in range(3):
        a = r.uniform(0, 6.28); H = h*r.uniform(.7, 1.05); t = np.linspace(0, 1, 18); x = .5*np.cos(a)*(j > 0)+.5*np.sin(t*5+a)*t; z = .5*np.sin(a)*(j > 0)+.4*np.cos(t*4+a)*t; y = t*H; m.tube(bst([x, y, z], -1), np.linspace(.05, .02, 18), ok(.44, .07, 112), 5, a=t**1.2)
        for i in range(1, 17):
            f = r.uniform(0, 6.28); L = .95*(1-.4*t[i])*r.uniform(.8, 1.2); v = np.linspace(0, 1, 6)[None]; u = A([[-1.], [0.], [1.]]); W = .13*np.sin(np.clip(v*.9+.08, 0, 1)*PI)**.8; X = x[i]+np.cos(f)*v*L-np.sin(f)*u*W; Z = z[i]+np.sin(f)*v*L+np.cos(f)*u*W; Y = y[i]+.40*L*v-.55*L*v*v+.03*np.cos(u*3); m.grid(bst([X, Y+0*u, Z], -1), lerp(ok(*col), ok(*tip), .3+.7*v*np.ones_like(u)), a=np.full((3, 6), t[i]**1.2+.03), out=(0, 1, 0), two=True)
    return m
# ---------- 仕掛け ----------
BZ = ok(.62, .085, 72); VG = ok(.58, .060, 178); GD = ok(.80, .115, 85); LS = ok(.83, .028, 82)
def valve():
    """水門の輪：波と星のかたち。回転軸は +z"""
    m = Mesh(); a = np.linspace(0, 2*PI, 73)
    P = bst([np.cos(a)*(.50+.018*np.cos(a*12)), np.sin(a)*(.50+.018*np.cos(a*12)), 0*a], -1); an = np.linspace(0, 2*PI, 13)[None, :, None]; N = bst([np.cos(a), np.sin(a), 0*a], -1)[:, None]; G = P[:, None]+(N*np.cos(an)+A([0, 0, 1.])*np.sin(an))*.052; m.grid(G, BZ, bst([a[:, None]*.5, an[..., 0]*.05], -1), closed=True)
    if (m.N[-1].reshape(G.shape)*(G-P[:, None])).sum() < 0: m.N[-1] *= -1; m.F[-1] = m.F[-1][:, ::-1]
    for i in range(6):
        b = i*PI/3; d = A([np.cos(b), np.sin(b), 0]); m.tube([d*.10, d*.28, d*.49], [.040, .030, .036], BZ, 10); m.tube([d*.49, d*.60, d*.68], [.034, .030, .046], GD, 10); m.sphere(d*.70, .058, GD, 12)
    s = starfish(.23, (.80, .12, 80), (.88, .10, 92)); m.add(s, rotX(PI/2), (0, 0, .055)); m.lathe([(0, -.10), (.10, -.10), (.125, -.05), (.12, .03), (.08, .06), (0, .07)], BZ, 20, axis='z'); m.lathe([(.045, -.45), (.045, -.05)], BZ, 14, axis='z'); return m
def valve_post():
    m = Mesh(); m.lathe([(.34, 0), (.36, .05), (.34, .12), (.24, .18), (.17, .30), (.145, .60), (.17, .82), (.24, .92), (.25, 1.0), (.20, 1.08), (0, 1.12)], LS, 28, mod=lambda t, h, r: r*(1+.05*np.cos(t*10)*ss(.18, .3, h)*(1-ss(.7, .85, h)))); m.lathe([(.12, -.16), (.15, -.12), (.15, .10), (.12, .16), (0, .165)], BZ, 24, axis='z', c=(0, .98, .06)); return m
def sluice():
    m = Mesh(); 
    for i in range(5): m.box((-.44+.22*i, .60, 0), (.215, 1.20, .09), ok(.50+.02*(i % 2), .045, 60), .02)
    for y in (.22, .98): m.box((0, y, .055), (1.12, .12, .05), BZ, .02); [m.sphere((-.45+.225*k, y, .085), .028, GD, 10) for k in range(5)]
    m.tube([(0, 1.18, 0), (0, 2.1, 0)], .035, BZ, 10); return m
def waterwheel(R=1.25, w=1.05, n=10):
    """水車。軸は x。帆立貝が水を受け、緑青のういた青銅の輪で支える"""
    m = Mesh(); 
    def ring(x, rr, ra, rx, col, wob=0., k=0): a = np.linspace(0, 2*PI, 81); q = rr+wob*np.cos(a*k); P = bst([a*0+x, np.cos(a)*q, np.sin(a)*q], -1); an = np.linspace(0, 2*PI, 11)[None, :, None]; N = bst([a*0, np.cos(a), np.sin(a)], -1)[:, None]; G = P[:, None]+N*np.cos(an)*ra+A([1., 0, 0])*np.sin(an)*rx; C = lerp(col, VG, (np.clip(.45+.5*np.sin(a*7+1.3*np.sin(a*3)), 0, 1)*.55)[:, None]*(.5-.5*np.cos(an[..., 0]))); m.grid(G, C, closed=True, out=None); g = m.N[-1].reshape(G.shape); (g*(G-P[:, None])).sum() < 0 and (m.N.__setitem__(-1, -m.N[-1]), m.F.__setitem__(-1, m.F[-1][:, ::-1]))
    for s in (-1, 1):
        x = s*w/2; ring(x, R*.97, .060, .042, BZ); ring(x, R*.60, .036, .030, BZ, .020, 20); ring(x+s*.030, R*.97, .020, .026, GD)
        for i in range(n):   # 波の形にしなう支えと、輪の上の金の粒
            b = (i+.5)*2*PI/n; t = np.linspace(0, 1, 9); r = R*(.10+.85*t); sw = b+.26*np.sin(t*PI); m.tube(bst([t*0+x, np.cos(sw)*r, np.sin(sw)*r], -1), .036-.012*np.sin(t*PI), lerp(BZ, VG, .25+.35*np.sin(t*PI)), 8); m.sphere((x+s*.045, np.cos(b)*R*.97, np.sin(b)*R*.97), .034, GD, 10)
        m.lathe([(0, -.10), (.19, -.10), (.23, -.05), (.23, .05), (.19, .10), (0, .10)], BZ, 28, axis='x', c=(x, 0, 0), mod=lambda t, h, r: r*(1+.05*np.cos(t*10)*(r > .2))); m.add(starfish(.19, (.80, .12, 80), (.88, .10, 92)), rotZ(-s*PI/2), (x+s*.105, 0, 0))
    m.tube([(-w*.75, 0, 0), (w*.75, 0, 0)], .065, BZ, 14)
    d = scallop_dish(.43, 9, .36, n=2, amax=1.22)
    for i in range(n):   # 受け：くぼみを上（回る向き）に向けた貝
        b = i*2*PI/n; o = A([0, np.cos(b), np.sin(b)]); t = A([0, np.sin(b), -np.cos(b)]); m.add(d, bst([A([1.02, 0, 0]), t, o], 1), o*R*.73)
    return m
def bucket():
    m = Mesh(); m.lathe([(0, -.42), (.36, -.42), (.42, -.36), (.45, .10), (.48, .30), (.50, .34), (.47, .36), (.42, .30), (.39, -.32), (0, -.34)], BZ, 32, mod=lambda t, h, r: r*(1+.02*np.cos(t*16)*(h > -.3)*(r > .3)))
    for y in (-.22, .16): a = np.linspace(0, 2*PI, 33)
    m.tube([(-.47, .30, 0), (-.40, .62, 0), (-.16, .84, 0), (0, .88, 0), (.16, .84, 0), (.40, .62, 0), (.47, .30, 0)], .030, GD, 9); return m
def door_blade(R=5.35, w=.30, ribs=1):
    """扇のようにたたまれる貝の一枚。根元(0,0)から +y へ。"""
    m = Mesh(); u = np.linspace(-1, 1, 11)[:, None]; v = np.linspace(.05, 1, 18)[None]; X = np.sin(u*w*.62)*v*R; Y = np.cos(u*w*.62)*v*R+(-.12*u*u*ss(.8, 1, v)); hg = .16*np.cos(u*PI/2)*ss(.02, .35, v)+.30*np.sin(np.clip(v, 0, 1)*PI*.7); gr = .5+.5*np.sin(v*60); C = lerp(ok(.86, .050, 40), ok(.74, .115, 20), np.clip((.5-.5*np.cos(u*PI/2)**1.0*1.2)+.12*gr+.30*(1-v), 0, 1)); C2 = lerp(ok(.92, .028, 80), ok(.86, .05, 10), np.clip(1-v, 0, 1)*np.ones_like(u))
    m.grid(bst([X, Y, hg], -1), C, bst([X, Y], -1), 0., out=(0, 0, 1)); m.grid(bst([X, Y, hg-.07], -1), C2, bst([X, Y], -1), 1., out=(0, 0, -1)); e = bst([X[:, -1], Y[:, -1], hg[:, -1]], -1); m.grid(bst([e, e+[0, .035, -.035], e+[0, 0, -.07]], 1), ok(.93, .03, 70), out=(0, 1, 0))
    for s in (0, -1): e = bst([X[s], Y[s], hg[s]], -1); m.grid(bst([e, e+[0, 0, -.07]], 0), ok(.90, .035, 60), out=(-1 if s == 0 else 1, 0, 0))
    return m
def oyster_half(R=1.9, top=True):
    """真珠の大貝。蝶つがいは -z。top は上ふた"""
    m = Mesh(); na = 72; a = np.linspace(0, 2*PI, na+1)[:, None]; q = np.linspace(0, 1, 16)[None]; ruf = 1+.045*np.sin(a*9)*(.4+.6*np.clip(np.sin(a)*.5+.5, 0, 1))+.03*np.sin(a*4+1); X = np.cos(a)*q*R*1.12*ruf; Z = np.sin(a)*q*R*ruf; wav = .15*R*np.sin(a*9)*ss(.62, 1, q)*(.35+.65*np.clip(np.sin(a)*.5+.5, 0, 1)); H = .56*R if top else .40*R; dome = H*np.sqrt(np.clip(1-(q*.985)**2.4, 0, 1)); s = 1 if top else -1
    lay = .5+.5*np.sin(q*26+1.2*np.sin(a*3)); Yo = s*dome+wav*.55; Yo = Yo+s*.035*R*lay*ss(.1, .4, q); Yi = s*dome*.86+wav*.55-s*.02; Co = lerp(ok(.62, .055, 300), ok(.86, .055, 20), np.clip(.55*lay+.5*q, 0, 1)*np.ones_like(a)); Ci = lerp(ok(.93, .028, 330), ok(.95, .022, 190), .5+.5*np.sin(q*7+a*2)); m.grid(bst([X, Yo, Z], -1), Co, bst([X, Z], -1), 0., closed=True, out=(0, s, 0)); m.grid(bst([X, Yi, Z], -1), Ci, bst([X, Z], -1), 1., closed=True, out=(0, -s, 0)); e = bst([X[:, -1], Yo[:, -1], Z[:, -1]], -1); f = bst([X[:, -1], Yi[:, -1], Z[:, -1]], -1); g = (e+f)/2*A([1.012, 1, 1.012]); m.grid(bst([e, g, f], 1), ok(.95, .025, 60), closed=True, out=('out', (0, 0, 0))); return m
def pearl_cushion(R=1.9):
    m = Mesh(); a = np.linspace(0, 2*PI, 73)[:, None]; q = np.linspace(0, 1, 12)[None]; X = np.cos(a)*q*R*.86; Z = np.sin(a)*q*R*.80; Y = -.12*R+.10*R*np.sin(a*8)*q**3+.16*R*np.cos(q*PI*.5); m.grid(bst([X, Y, Z], -1), lerp(ok(.90, .06, 10), ok(.80, .11, 5), q*np.ones_like(a)), closed=True, out=(0, 1, 0)); return m
def crab():
    """まるい小さなカニ。X.x = 脚の番号(-1..1), X.y=はさみ"""
    m = Mesh(); red = ok(.70, .15, 30); lt = ok(.90, .06, 60); m.sphere((0, .10, 0), .13, lambda D: lerp(red, lt, ss(.1, -.7, D[..., 1])), 18, sq=(1.25, .70, .95))
    for s in (-1, 1):
        for k in range(3): z = -.07+.06*k; m.tube([(s*.12, .09, z), (s*.21, .12, z*1.5), (s*.27, .01, z*1.9)], [.022, .019, .012], red, 6, X=np.tile([s*(k+1), 0, 0, 0], (3, 1)).astype(float))
        m.tube([(s*.12, .10, .08), (s*.20, .13, .15), (s*.19, .16, .22)], [.024, .024, .03], red, 7, X=np.tile([0, s, 0, 0], (3, 1)).astype(float)); m.sphere((s*.185, .185, .26), .062, red, 12, sq=(.75, .75, 1.1), X=(0, s, 0, 0)); m.tube([(s*.16, .20, .30), (s*.15, .215, .345)], [.024, .012], lt, 6, X=np.tile([0, s, 0, 0], (2, 1)).astype(float)); m.tube([(s*.205, .19, .30), (s*.20, .195, .35)], [.022, .012], lt, 6, X=np.tile([0, s, 0, 0], (2, 1)).astype(float))
        m.tube([(s*.05, .17, .09), (s*.055, .235, .105)], .014, red, 6); m.sphere((s*.056, .255, .108), .036, ok(.96, .01, 90), 12); m.sphere((s*.058, .260, .132), .021, ok(.18, .03, 280), 10); m.sphere((s*.064, .269, .148), .007, ok(.97, .01, 90), 6)
    m.tube([(-.035, .115, .122), (0, .103, .127), (.035, .115, .122)], .006, ok(.40, .09, 20), 5); return m
def pot_nautilus():
    m = Mesh(); n = 110; t = np.linspace(0, 1, n); th = t*2.35*2*PI; g = np.exp(2.55*(t-1)); seg = 22; ph = np.linspace(0, 2*PI, seg+1)[:, None]; R = .62*g; r = .40*g; d = R+np.cos(ph)*r*1.04; P = bst([np.sin(ph)*r*1.02, d*np.cos(th), d*np.sin(th)], -1); st = ss(-.1, .5, np.sin(th*7+1.2*np.cos(ph)))*ss(-.5, .4, np.cos(ph))*(1-ss(.62, .82, t)); C = lerp(ok(.93, .025, 85), ok(.66, .11, 45), st); m.grid(P, C, closed=True)
    if (m.N[-1].reshape(P.shape)*(P-bst([0*t, R*np.cos(th), R*np.sin(th)], -1)[None])).sum() < 0: m.N[-1] *= -1; m.F[-1] = m.F[-1][:, ::-1]
    e = P[:, -1]; c0 = e.mean(0); tg = A([0, -np.sin(th[-1]), np.cos(th[-1])]); k = np.linspace(0, 1, 6)[None, :, None]; m.grid(e[:, None]*(1-k*.9)+c0*k*.9-tg*.35*k, ok(.90, .04, 20), closed=True, out=tg); return m

def all_props():
    P = dict(shell=scallop_dish(1., 11, .20), raft=scallop_dish(1., 13, .17, (.76, .095, 18), (.93, .026, 60)), conch=conch(), conchblue=conch((.80, .075, 235), (.58, .12, 250)), star=starfish(), starpink=starfish(1., (.74, .12, 18), (.88, .07, 45)),
        stag1=staghorn(1), stag2=staghorn(2, 1., (.80, .10, 60), (.95, .04, 90)), stag3=staghorn(3, 1., (.68, .12, 350), (.92, .05, 20)), fan1=seafan(4, 1.4), fan2=seafan(5, 1.4, (.66, .125, 45), (.85, .10, 75)), plate1=plate(6), plate2=plate(7, .9, (.72, .08, 300), (.92, .04, 330)),
        flower1=flower(), flower2=flower((.84, .10, 60), (.95, .04, 95), 13, (.74, .13, 20)), flower3=flower((.72, .11, 320), (.92, .04, 350), 12, (.88, .10, 95)), grass1=grass(8), grass2=grass(9, 20, .42, (.56, .08, 175), (.84, .08, 150)), kelp1=kelp(10), kelp2=kelp(11, 11),
        valve=valve(), post=valve_post(), sluice=sluice(), wheel=waterwheel(), bucket=bucket(), blade=door_blade(), oystertop=oyster_half(1.9, True), oysterbot=oyster_half(1.9, False), cushion=pearl_cushion(), crab=crab(), nautilus=pot_nautilus(), coraltreasure=staghorn(12, 1., (.76, .14, 10), (.95, .05, 50), 6))
    return {k: v.done() for k, v in P.items()}
if __name__ == '__main__':
    for k, d in all_props().items(): print(k, len(d['V']), len(d['F'])*2, d['V'].min(0).round(2), d['V'].max(0).round(2))

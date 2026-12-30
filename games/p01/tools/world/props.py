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

EXTRA = {}  # 後から足す部品。関数のすぐ下で EXTRA['名前'] = lambda: 関数() と登録する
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
    # ちょうつがい：左右の耳（細い肋）と、まん中のふくらみ（殻頂）
    u = np.linspace(-1, 1, 41)[:, None]; w = np.linspace(0, 1, 7)[None]; X = u*.40*R*(1-.10*w); Z = -R*1.02+w*R*(.20+.10*np.abs(u)**1.5)-.035*R*(1-np.abs(u)**2); Yr = .010*R*np.cos(u*34)*(1-w)-.02*R*w; C = ok(outer[0]+.06+.03*np.cos(u*34)*np.ones_like(w), outer[1]*.75, outer[2])
    for sg, o in ((1, .022*R), (-1, -.022*R)): m.grid(bst([X, Yr*np.ones_like(X)+o-.03*R, Z*np.ones_like(X)], -1), C, bst([X, Z*np.ones_like(X)], -1), out=(0, sg, 0))
    e = bst([X[:, 0], Yr[:, 0], (Z*np.ones_like(X))[:, 0]], -1); m.grid(bst([e+[0, -.008*R, 0], e+[0, -.03*R, -.014*R], e+[0, -.052*R, 0]], 1), ok(.90, .035, 50), out=(0, 0, -1))
    m.sphere((0, -.055*R, -.90*R), .13*R, lambda D: ok(outer[0]+.05+.03*np.cos(D[..., 0]*22), outer[1]*.8, outer[2]), 20, sq=(1.15, .55, 1.1)); return m
def spiral(turns, W, rc, ar, L, n, seg, el=1., prof=None, ts=None):
    """巻貝の骨格。1巻きで W 倍に育つ。軸は x、殻頂は -x、口は +z を向く（口の中心は y>0 側）。
    rc=巻きの中心までの距離, ar=管の太さ, L=口から殻頂までの長さ（口での大きさを 1 とした比）"""
    t = np.linspace(0, 1, n) if ts is None else ts; th = 2*PI*turns*(t-1); g = W**(turns*(t-1)); ph = np.linspace(0, 2*PI, seg+1)[:, None]; k, e, dx, dr = prof(t, th, ph) if prof else (1., el, 0., 0.)
    d = rc*g+(np.cos(ph)*ar*k+dr)*g; x = -L*(1-g)+(np.sin(ph)*ar*e*k+dx)*g; return t, th, g, ph, bst([x, d*np.cos(th), d*np.sin(th)], -1), bst([-L*(1-g), rc*g*np.cos(th), rc*g*np.sin(th)], -1)
def conch(base=(.945, .026, 85), flame=(.80, .088, 62), dark=(.66, .080, 52), inner=(.93, .050, 72), deep=(.82, .088, 64), S=1., n=210, seg=66):
    """ほら貝：重なりあう巻き、肩のこぶ、らせんの筋、火炎もよう、反りかえった口。口は +z、殻頂は -x、前の水管は +x"""
    m = Mesh(); T, WW, rc, ar, L = 6.6, 1.60, .40, .47, 2.15
    def prof(t, th, ph):
        f = ss(.945, 1, t); out = np.clip(np.cos(ph), 0, 1); so = np.sin(ph); sh = np.exp(-((ph-(2*PI-.95))/.42)**2); kn = np.clip(np.cos(th*9/2+.0), 0, 1)**2; big = ss(.35, .62, t)*(1-.85*f)
        cord = np.cos(ph*11)*ss(-.35, .25, np.cos(ph))*(1-.8*f); vx = np.exp(-(((th/(2*PI)*1.5) % 1-.5)/.055)**2)*ss(.3, .5, t)*(1-ss(.88, .92, t))
        k = 1+.10*sh+.17*sh*kn*big+.020*cord+.045*vx*ss(-.2, .5, np.cos(ph))+f*(.30*out**1.2+.10*np.clip(-so, 0, 1)); e = 1.22+f*(.18+.50*np.clip(so, 0, 1)**2); return k, e, f*.10, f*.10*out
    u = np.linspace(0, 1, n); t, th, g, ph, P, C0 = spiral(T, WW, rc, ar, L, n, seg, prof=prof, ts=.45*u+.55*(1-(1-u)**2.2))  # 大きく育つ外の巻きほど、こまかく刻む
    co = .5+.5*np.cos(ph*11); nz = fbm(bst([th*np.ones_like(ph)*1.1, 1.3*np.cos(ph)+0*th, 1.3*np.sin(ph)+0*th], -1), 2, 5); fl = ss(.52, .86, .5+.5*np.cos(th*5.5+1.1*np.sin(ph*2+.5)+2.2*nz))*ss(-.5, .3, np.cos(ph)); C = lerp(ok(*base), ok(*flame), np.clip(fl*(.55+.45*co), 0, 1)); C = lerp(C, ok(*dark), np.clip(ss(.60, .95, fl)*(1-co)*.75, 0, 1)); C = lerp(C, ok(.86, .055, 30), (1-ss(.05, .42, t))*.55*np.ones_like(ph)); C = C*(1-.16*np.clip(-np.cos(ph)*1.2+.1, 0, 1))[..., None]
    m.grid(P*S, C, bst([ph/6.283+0*t, t*6+0*ph], -1), closed=True, out=None)
    if (m.N[-1].reshape(P.shape)*(P-C0[None])).sum() < 0: m.N[-1] *= -1; m.F[-1] = m.F[-1][:, ::-1]
    # 口：ふちの厚み → 内側のなめらかな面が奥へ巻きこんでいく
    e = P[:, -1]; c0 = C0[-1]+A([.10, .06, 0]); tg = A([0, 0, 1.]); ph1 = ph[:, 0]; wv = .022*np.cos(ph1*13)*ss(-.6, .2, np.cos(ph1)); lip = e+(e-c0)*(.050+wv)[:, None]+tg*(.030+wv*.6)[:, None]; bar = ss(.1, .9, np.cos(ph1*13))*ss(-.4, .3, np.cos(ph1))
    q = np.linspace(0, 1, 5); R = [e, (e+lip)/2+tg*.004, lip, e+(c0-e)*.07+tg*.036, e+(c0-e)*.14+tg*.006]; Cl = lerp(ok(*base)*np.ones((seg+1, 5, 3)), ok(*flame)*np.ones((seg+1, 5, 3)), np.clip(bar[:, None]*A([.9, .9, .8, .35, .1]), 0, 1)); m.grid(bst(R, 1)*S, Cl, closed=True, out=tg)
    b = np.concatenate([np.linspace(1, .955, 9), np.linspace(.945, .80, 9)]); w = np.linspace(0, 1, 18); _, th2, g2, _, Po, mid = spiral(T, WW, rc, ar, L, 0, seg, prof=prof, ts=b); I = mid[None]+(Po-mid[None])*(.86-.06*w)[None, :, None]; I[:, 0] = R[-1]
    ci = lerp(ok(*inner)*np.ones((seg+1, 18, 3)), ok(*deep)*np.ones((seg+1, 18, 3)), ss(.0, .55, w)[None]*np.ones((seg+1, 1)))*(1-.42*ss(.35, 1, w))[None, :, None]; m.grid(I*S, ci, closed=True, out=None); N2 = m.N[-1].reshape(I.shape)
    if (N2*(I-mid[None])).sum() > 0: m.N[-1] *= -1; m.F[-1] = m.F[-1][:, ::-1]
    m.grid(bst([I[:, -1], np.broadcast_to(I[:, -1].mean(0), I[:, -1].shape)], 1)*S, ok(*deep)*.35, closed=True, out=(0, .5, 1)); return m
def starfish(R=1., col=(.80, .13, 78), col2=(.88, .10, 92)):
    m = Mesh(); n = 80; q = np.linspace(0, 1, 14)[None]; a = np.linspace(0, 2*PI, n+1)[:, None]; k = np.abs(((a/(2*PI)*5) % 1)-.5)*2; arm = .36+.64*ss(.18, 1, k)**2.1; r = q*arm*R; ridge = (1-q**2.2)*.20*R*(.65+.35*ss(.3, 1, k)); bump = .012*R*np.cos(q*42)*ss(.5, 1, k)*(1-q)
    for s in (1, -1): P = bst([np.sin(a)*r, s*(ridge*(1 if s > 0 else .35)+(bump if s > 0 else 0)), np.cos(a)*r], -1); m.grid(P, lerp(ok(*col), ok(*col2), np.clip(ss(.55, 1, k)*(1-q)+.35*np.cos(q*42), 0, 1)), closed=True, out=(0, s, 0))
    return m
# ---------- 珊瑚と花 ----------
def scallop(col=(.83, .085, 62), pale=(.95, .025, 80)):
    """床にふせた、ほたて貝。放射の肋と、年ごとのしま"""
    m = Mesh(); nr = 13; a = np.linspace(-1.22, 1.22, nr*6+1)[:, None]; q = np.linspace(.03, 1, 20)[None]; rb = np.cos(a/1.22*PI*nr); R = 1.62*(1-.17*(np.abs(a)/1.22)**2.4)*(1+.018*rb*ss(.8, 1, q)); X = np.sin(a)*q*R*.80; Z = np.cos(a)*q*R-.78
    Y = .44*np.sin(np.clip(q, 0, 1)*PI*.80+.32)**.9*np.cos(a*.98)**.75-.135+.030*rb*ss(.08, .4, q); Y = np.maximum(Y, .0+.02*(1+rb)); n = fbm(bst([X*3, Z*3, 0*X], -1), 2, 31); g = .5+.5*np.sin(q*30+n*2.2)
    C = lerp(ok(*pale), ok(*col), np.clip(.22+.45*g+.30*(1-q)-.18*rb, 0, 1)); m.grid(bst([X, Y, Z], -1), C, bst([X, Z], -1), out=(0, 1, 0)); u = np.linspace(-1, 1, 21)[:, None]; w = np.linspace(0, 1, 5)[None]; m.grid(bst([u*.44*(1-.12*w), .10*(1-u*u*.5)+.02*np.cos(u*20)*w, -.88+w*.24*np.ones_like(u)], -1), lerp(ok(*col), ok(*pale), w*.6*np.ones_like(u)), out=(0, 1, -.4)); return m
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
def flower(col=(.80, .125, 5), col2=(.93, .045, 80), n=13, core=(.86, .11, 88), lo=False):
    """海の花。X = (花びらの向き角, 根元からの割合, 層, 0)。開く動きは頂点シェーダー"""
    m = Mesh(); m.tube([(0, -.05, 0), (.01, .12, 0), (0, .24, 0)], [.15, .12, .17], lerp(ok(.62, .07, 150), ok(.80, .08, 110), np.linspace(0, 1, 3)), 8 if lo else 14, a=0.)
    for lay, (N, L, w, tl) in enumerate(((n, .50, .135, .0), (n-3, .38, .12, .5))):
        for i in range(N):
            an = (i+tl)/N*2*PI; u = np.linspace(-1, 1, 3 if lo else 5)[:, None]; v = np.linspace(0, 1, 5 if lo else 7)[None]; W = w*np.sin(np.clip(v*.86+.14, 0, 1)*PI)**.62; X = u*W; Z = v*L; Y = .10*(u*u)*W/w*.35*np.ones_like(v)+.03*np.sin(v*PI); P = bst([X, Y, Z], -1)
            C = lerp(ok(*col), ok(*col2), np.clip(ss(.35, 1, v)*.85*np.ones_like(u)+.30*(np.abs(u) < .2)*(1-v), 0, 1)); Xs = bst([A(an), v+0*u, A(float(lay)), A(1.)], -1); m.grid(P, C, a=v*np.ones_like(u), out=(0, 1, 0), two=True, X=Xs)
    m.sphere((0, .27, 0), .125, lambda D: lerp(ok(*core), ok(.94, .06, 95), ss(-.2, .9, D[..., 1])), 8 if lo else 14, sq=(1, .75, 1), a=0.); return m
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
def patina(P, seed=0, k=6.):
    """青銅の色むら：くぼみは緑青、出た所はみがかれた金"""
    n = fbm(P*k, 3, 31+seed); return np.clip(.42+.9*n, 0, 1)
def bz(P, hi=0., seed=0, k=6.): q = patina(P, seed, k); return lerp(lerp(ok(.60, .080, 74), ok(.60, .055, 176), ss(.45, .95, q)*.62), GD, np.clip(np.asarray(hi)*np.ones(q.shape), 0, 1))
def turned(m, p0, p1, prof, seg=14, hi=None, seed=0):
    """p0→p1 の軸に沿うろくろ挽き。prof: [(半径, 位置0..1)]"""
    p0, p1 = A(p0, float), A(p1, float); d = p1-p0; L = np.linalg.norm(d); d = d/L; u = np.cross(d, [0, 0, 1.] if abs(d[2]) < .9 else [1., 0, 0]); u /= np.linalg.norm(u); v = np.cross(d, u); pr = A(prof, float); t = np.linspace(0, 2*PI, seg+1)[:, None, None]; c = p0+d*(pr[:, 1:]*L); G = c[None]+(np.cos(t)*u+np.sin(t)*v)*pr[None, :, :1]; mid = c[None]; C = bz(G, 0 if hi is None else np.interp(pr[:, 1], *hi)[None], seed); m.grid(G, C, bst([t[..., 0]*.1, pr[None, :, 1]*L], -1), closed=True)
    if (m.N[-1].reshape(G.shape)*(G-mid)).sum() < 0: m.N[-1] *= -1; m.F[-1] = m.F[-1][:, ::-1]
def valve():
    """水門の輪。みがかれた金の外輪、縄目のかざり、ろくろ挽きの支え、まん中に帆立貝。回転軸は +z"""
    m = Mesh(); a = np.linspace(0, 2*PI, 97)[:, None]; er = lambda q: bst([np.cos(a), np.sin(a), 0*a], -1)
    sec = A([(-.046, -.026), (-.050, 0), (-.046, .026), (-.030, .040), (-.018, .034), (0, .046), (.018, .034), (.030, .040), (.048, .026), (.054, 0), (.048, -.026), (.030, -.040), (0, -.044), (-.030, -.040), (-.046, -.026)]); rr = .50+sec[None, :, 0]; zz = sec[None, :, 1]+.007*np.cos(a*48)*(np.abs(sec[None, :, 0]) < .012)*(sec[None, :, 1] > 0); G = bst([np.cos(a)*rr, np.sin(a)*rr, zz], -1); hi = ss(.02, .05, np.abs(sec[None, :, 0]))*.35+.55*(np.abs(sec[None, :, 0]) < .012)*(sec[None, :, 1] > 0); m.grid(G, bz(G, hi*np.ones_like(a)), bst([a*.5, zz*np.ones_like(a)], -1), closed=True)
    if (m.N[-1].reshape(G.shape)*(G-bst([np.cos(a), np.sin(a), 0*a], -1)*.5)).sum() < 0: m.N[-1] *= -1; m.F[-1] = m.F[-1][:, ::-1]
    for i in range(6):
        b = i*PI/3; d = A([np.cos(b), np.sin(b), 0]); turned(m, d*.13, d*.46, [(.034, 0), (.036, .06), (.024, .12), (.020, .24), (.030, .42), (.036, .52), (.030, .62), (.020, .80), (.026, .90), (.036, .96), (.036, 1)], 12, ([0, .4, .52, .64, 1], [.1, .1, .75, .1, .3]), i)
        turned(m, d*.545, d*.80, [(.034, 0), (.036, .06), (.022, .12), (.019, .20), (.027, .40), (.032, .60), (.030, .78), (.022, .88), (.026, .92), (.030, .96), (.022, 1.0), (.0, 1.03)], 14, ([0, .15, .4, 1], [.3, .2, .95, 1]), i+9)
    m.lathe([(0, -.10), (.13, -.10), (.150, -.075), (.150, -.03), (.135, -.015), (.140, .0), (.150, .02), (.140, .045), (.10, .055), (0, .055)], lambda t, h, r: bz(bst([np.cos(t)*r, np.sin(t)*r, h], -1), .5*ss(.140, .150, r)), 32, axis='z')
    d = scallop_dish(.115, 9, .30, (.84, .105, 86), (.90, .09, 90), 1.22, 3); m.add(d, A([[1, 0, 0], [0, 0, 1], [0, -1, 0]]).T@rotY(PI), (0, .0, .105)); m.lathe([(.045, -.45), (.045, -.05)], bz(np.zeros((25, 2, 3))), 24, axis='z'); return m
def valve_post():
    """水門の台：石の柱。八枚の貝のひだの足、ふくらんだ胴、青銅の軸受け"""
    m = Mesh(); H = [(.0, .0), (.40, 0), (.415, .03), (.405, .075), (.355, .095), (.350, .115), (.372, .14), (.365, .175), (.30, .20), (.235, .25), (.190, .33), (.170, .44), (.165, .56), (.175, .66), (.200, .73), (.225, .765), (.222, .80), (.200, .815), (.215, .84), (.265, .875), (.285, .92), (.285, .985), (.270, 1.03), (.235, 1.075), (.17, 1.11), (.09, 1.13), (0, 1.135)]
    P2 = []; 
    for k in range(len(H)-1): 
        for t in ((0, .5) if k > 0 else (0,)): P2.append((H[k][0]*(1-t)+H[k+1][0]*t, H[k][1]*(1-t)+H[k+1][1]*t))
    P2.append(H[-1]); foot = lambda h: ss(.20, .24, h)*(1-ss(.60, .72, h))
    def mod(t, h, r): return r*(1+.055*np.abs(np.cos(t*6))**.7*foot(h)-.03*foot(h)+.020*np.cos(t*24)*ss(.10, .13, h)*(1-ss(.17, .20, h))+.022*np.cos(t*16)*ss(.84, .90, h)*(1-ss(.98, 1.03, h)))
    def col(t, h, r): P = bst([np.cos(t)*r, h, np.sin(t)*r], -1); n = fbm(P*5, 4, 61); al = np.clip(1.1*ss(.30, .0, h)+.6*n, 0, 1); gr = np.abs(np.cos(t*6))**.7*foot(h); c = lerp(ok(.80, .030, 80), ok(.88, .022, 86), np.clip(.5+n+.4*gr, 0, 1)); return lerp(c, ok(.60, .045, 165), al*.55)
    m.lathe(P2, col, 72, mod=mod)
    m.lathe([(.0, -.20), (.12, -.20), (.150, -.17), (.150, -.05), (.135, -.03), (.135, .05), (.155, .07), (.160, .18), (.145, .215), (.09, .225), (0, .225)], lambda t, h, r: bz(bst([np.cos(t)*r, np.sin(t)*r, h], -1), .6*ss(.148, .16, r)), 32, axis='z', c=(0, .98, .06)); return m
def cradle():
    """泉の巻貝をのせる石の台。ひだのある杯"""
    m = Mesh(); H = [(0, 0), (.62, 0), (.64, .04), (.63, .10), (.56, .13), (.55, .16), (.575, .19), (.56, .225), (.44, .27), (.36, .34), (.335, .42), (.36, .48), (.42, .52), (.40, .55), (.46, .60), (.60, .70), (.70, .79), (.735, .84), (.72, .87), (.66, .865), (.50, .78), (.30, .72), (0, .70)]; pr = np.repeat(A(H), 2, 0)[:-1]; pr[1::2] = (A(H)[:-1]+A(H)[1:])/2
    up = lambda h, r: ss(.56, .74, h)*ss(.3, .5, r)
    def col(t, h, r): P = bst([np.cos(t)*r, h, np.sin(t)*r], -1); n = fbm(P*3.4, 4, 71); c = lerp(ok(.80, .030, 80), ok(.90, .022, 86), np.clip(.5+n+.4*np.cos(t*14)*up(h, r), 0, 1)); return lerp(c, ok(.58, .050, 168), np.clip(.9*ss(.22, 0, h)+.7*n, 0, 1)*.5)
    m.lathe(pr, col, 84, mod=lambda t, h, r: r*(1+.055*np.cos(t*14)*up(h, r)+.022*np.cos(t*28)*ss(.14, .17, h)*(1-ss(.20, .23, h)))); return m
def pulley(D=.97):
    """くさりの滑車。壁（-z 側、D だけ奥）から出た腕と、溝のある車。車の軸は x、中心が原点"""
    m = Mesh(); m.lathe([(0, -.075), (.21, -.075), (.225, -.06), (.215, -.035), (.175, -.012), (.175, .012), (.215, .035), (.225, .06), (.21, .075), (0, .075)], lambda t, h, r: bz(bst([h, np.cos(t)*r, np.sin(t)*r], -1), .5*ss(.20, .22, r)), 40, axis='x')
    for s in (-1, 1):
        m.tube([(s*.115, .0, .06), (s*.115, .0, 0), (s*.115, -.06, -.40), (s*.115, -.22, -D)], [.040, .046, .042, .050], bz(np.zeros((4, 3))), 12); m.sphere((s*.13, 0, 0), .062, GD, 16, sq=(.8, 1, 1))
    m.lathe([(0, -.05), (.23, -.05), (.25, -.02), (.25, .02), (.21, .05), (0, .055)], lambda t, h, r: bz(bst([np.cos(t)*r, np.sin(t)*r, h], -1), .4*ss(.22, .25, r)), 36, axis='z', c=(0, -.19, .02-D)); m.lathe([(.085, 0), (.15, 0), (.175, .02), (.155, .055), (.12, .06), (.085, .02), (.080, -.10)], lambda t, h, r: bz(bst([np.cos(t)*r, np.sin(t)*r, h], -1), .4*ss(.14, .17, r)), 30, axis='z', c=(0, .19, .005-D)); m.lathe([(0, 0), (.10, 0)], ok(.10, .02, 220), 20, axis='z', c=(0, .19, .010-D)); return m
def crown():
    """さいごのかんむり。金の輪に、貝・珊瑚・ヒトデ・真珠。輪の半径 1、輪の下が y=0、正面 +z"""
    m = Mesh(); G2 = ok(.84, .115, 86); n = 96; a = np.linspace(0, 2*PI, n+1)[:, None]; PE = ok(.95, .022, 62)
    pr = A([(.94, .02), (1.02, .0), (1.06, .05), (1.02, .10), (1.03, .20), (1.02, .27), (1.06, .32), (1.02, .37), (.94, .35), (.93, .18), (.94, .02)]); G = bst([np.sin(a)*pr[None, :, 0], pr[None, :, 1]*np.ones_like(a), np.cos(a)*pr[None, :, 0]], -1); m.grid(G, lerp(G2*np.ones(G.shape), ok(.74, .115, 74), ss(.05, .0, np.abs(pr[None, :, 1]-.19)-.05)*.6*np.ones_like(a)), bst([a*.3, pr[None, :, 1]*np.ones_like(a)], -1), closed=True)
    if (m.N[-1].reshape(G.shape)*(G-bst([np.sin(a), 0*a+.18, np.cos(a)], -1))).sum() < 0: m.N[-1] *= -1; m.F[-1] = m.F[-1][:, ::-1]
    at = lambda q, r, y: A([np.sin(q)*r, y, np.cos(q)*r])
    for i in range(20): m.sphere(at(i*PI/10, 1.03, .185), .072 if i % 2 else .05, PE, 12)
    for i in range(10):   # 弓なりの金の線と、先の真珠
        q0 = i*PI/5; q = q0+PI/10; h = .62+.22*np.cos(q); t = np.linspace(0, 1, 9)
        for s in (-1, 1): m.tube([at(q+s*(PI/10)*(1-k)**1.6, 1.0+.10*np.sin(k*PI*.5), .33+h*np.sin(k*PI/2)) for k in t], np.interp(t, [0, 1], [.045, .030]), G2, 8)
        m.sphere(at(q, 1.11, .37+h), .098, PE, 16)
    def put(d, q, y, r, lean, sc):   # 部品を輪の上に立てる（部品の上 = y、正面 = z）
        L = rotY(q)@rotX(lean); m.add(d, L*sc, at(q, r, y))
    d = scallop_dish(1., 11, .30, (.80, .095, 30), (.95, .030, 60), 1.25, 3); m.add(d, (rotX(PI/2-.12)@rotX(PI))*.42, at(0, 1.02, .66)); m.sphere(at(0, 1.10, .49), .115, PE, 20)
    st = starfish(1., (.82, .125, 78), (.93, .08, 88)); m.add(st, rotX(PI/2-.12)*.36, at(0, 1.00, 1.24))
    for s in (-1, 1): m.add(st, rotY(s*2.05)@rotX(PI/2-.1)*.38, at(s*2.05, 1.04, .72))
    put(staghorn(12, 1., (.76, .14, 10), (.95, .05, 50), 5), 1.10, .26, 1.0, .06, .86)
    c2 = conch((.88, .050, 225), (.66, .120, 243), (.52, .125, 256), (.95, .030, 75), (.88, .060, 55), n=100, seg=20); m.add(c2, rotY(-1.08)@rotX(-.05)@rotZ(-PI/2)*.40, at(-1.08, .98, .86)); return m
def tray():
    """宝をのせてかかげる、金のふちの真珠貝の盆"""
    m = scallop_dish(1., 13, .16, (.84, .100, 84), (.95, .022, 60), 1.28, 6, .05); return m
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
        x = s*w/2; ring(x, R*.97, .060, .042, BZ); ring(x, R*.60, .036, .030, BZ); ring(x+s*.030, R*.97, .020, .026, GD)
        for i in range(n):   # 波の形にしなう支えと、輪の上の金の粒
            b = (i+.5)*2*PI/n; t = np.linspace(0, 1, 9); r = R*(.10+.85*t); sw = b+.0*t; m.tube(bst([t*0+x, np.cos(sw)*r, np.sin(sw)*r], -1), .044-.016*np.sin(t*PI), lerp(BZ, VG, .15+.30*np.sin(t*PI)), 8); m.sphere((x+s*.045, np.cos(b)*R*.97, np.sin(b)*R*.97), .034, GD, 10)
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
def door_blade(R=6.45, w=.30, ribs=1):
    """扇のようにたたまれる貝の一枚。根元(0,0)から +y へ。"""
    m = Mesh(); nb = 7; t0 = np.concatenate([[.05], *[k+np.array([.10, .38, .66, .86, .96]) for k in range(nb)], [nb]]); v = t0/nb; v[0] = .05; v = np.sort(v)[None]; u = np.linspace(-1, 1, 43)[:, None]; dome = np.cos(u*PI/2)
    X = np.sin(u*w*.62)*v*R; Y = np.cos(u*w*.62)*v*R+(-.12*u*u*ss(.8, 1, v)); f = (v*nb)%1.0; f = np.where(v > .9999, .97, f); lip = np.where(f < .9, (f/.9)**2.2, 1-(f-.9)/.1); rb = .5+.5*np.cos(u*PI*7)  # 年ごとの段と、細い肋
    hg = .20*dome**.8*ss(.02, .35, v)+.20*np.sin(np.clip(v, 0, 1)*PI*.7)+(.040*lip*ss(.05, .3, v)+.030*rb*ss(.10, .4, v))*(.35+.65*dome)
    a = np.clip(.10+.62*lip**1.4*(.55+.45*v)+.55*(1-v)**1.6+.22*(1-rb)*(1-u*u)+.30*u*u, 0, 1); C = lerp(ok(.95, .040, 72), ok(.735, .135, 33), a); C2 = C*.55+ok(.95, .02, 340)*.45
    m.grid(bst([X, Y, hg], -1), C, bst([X, Y], -1), 0., out=(0, 0, 1)); m.grid(bst([X, Y, hg-.06], -1), C2, bst([X, Y], -1), 1., out=(0, 0, -1)); e = bst([X[:, -1], Y[:, -1], hg[:, -1]], -1); m.grid(bst([e, e+[0, .035, -.035], e+[0, 0, -.06]], 1), ok(.93, .03, 70), out=(0, 1, 0))
    for s in (0, -1): e = bst([X[s], Y[s], hg[s]], -1); m.grid(bst([e, e+[0, 0, -.06]], 0), bst([C[s]*.86, C[s]*.62], 0), out=(-1 if s == 0 else 1, 0, 0))
    return m
def sill():
    """扉の下の敷居。角のまるい石に、青銅の細い線を二本"""
    m = Mesh(); x = np.linspace(-3.02, 3.02, 41)[:, None]; pf = A([(-.27, -.06), (-.262, .004), (-.235, .020), (-.10, .0235), (.10, .0235), (.235, .020), (.262, .004), (.27, -.06)]); n = fbm(bst([x*1.3+0*pf[None, :, 0], pf[None, :, 0]*3+0*x, 0*x+0*pf[None, :, 0]], -1), 3, 12)
    m.grid(bst([x, pf[None, :, 1], pf[None, :, 0]], -1), lerp(ok(.80, .030, 78), ok(.70, .035, 88), np.clip(.5+n, 0, 1)), closed=False, out=(0, 1, 0))
    for z in (-.155, .155): m.tube([(-3.0, .021, z), (0, .021, z), (3.0, .021, z)], .013, ok(.70, .085, 82), 8)
    t = np.linspace(0, 1, 19)[:, None]; top = .50*(1-t)**1.7+.004   # 両すみの、弓なりの石（貝の扉のまるみを受ける）
    for s in (-1, 1):
        x = s*(3.02-.62*t); z = np.array([[-.13, -.115, .115, .13]]); y = np.concatenate([top*0, top, top, top*0], 1); m.grid(bst([x+0*z, y, z+0*t], -1), lerp(ok(.80, .030, 78), ok(.70, .035, 88), np.clip(.5+fbm(bst([x*3+0*z, y*3, z+0*t], -1), 3, 12), 0, 1)), closed=False, out=(0, .4, 0)); m.tube(bst([x[:, 0], top[:, 0]+.004, 0*t[:, 0]+.118], -1), .014, ok(.70, .085, 82), 8)
    return m
def coping(L=1.30):
    """中の段の正面をふさぐ、角のまるい縁石。上の面が y=0、正面 +z"""
    m = Mesh(); x = np.linspace(-L/2, L/2, 15)[:, None]; pf = A([(-.36, -.24), (-.36, -.012), (-.345, .010), (-.10, .016), (.045, .014), (.075, .002), (.088, -.030), (.088, -.17), (.070, -.200), (.03, -.24), (-.36, -.24)]); n = fbm(bst([x*1.3+0*pf[None, :, 0], pf[None, :, 0]*3+pf[None, :, 1]*4+0*x, 0*x+0*pf[None, :, 0]], -1), 3, 31); C = lerp(ok(.86, .026, 62), ok(.78, .030, 72), np.clip(.5+n, 0, 1))
    m.grid(bst([x, pf[None, :, 1], pf[None, :, 0]], -1), C, closed=False, out=(0, .5, .5))
    for s in (-1, 1): q = np.linspace(0, 1, 2)[None]; P = bst([0*pf[:, None, 0]+s*L/2+0*q, pf[:, None, 1]*(1-q)-.12*q, pf[:, None, 0]*(1-q)-.13*q], -1); m.grid(P, ok(.82, .028, 66), out=(s, 0, 0))
    return m
def spout(r=5.0):
    """丸い池のあふれ口。池のふちから溝の底まで、一枚の石のすべり台（まん中がくぼむ）。原点は池の縁の内がわ、+z が下流"""
    m = Mesh(); w = .475; x = np.linspace(-1, 1, 25)[:, None]; z = np.linspace(0, 1, 21)[None]; Z = -.070+z*1.015; bowl = .030*(1-x**2)*ss(0, .2, z); ed = ss(.80, 1., np.abs(x)); Y = .072-.236*ss(.42, 1.0, z)-bowl*(1-ss(.8, 1, z))+.020*ed*(1-ss(.62, .95, z))-.050*(1-ss(0, .05, z))**2; W = w-.075*ss(.55, .72, z)
    n = fbm(bst([x*3, 0*x+z*4, 0*x+0*z], -1), 3, 5); m.grid(bst([x*W, Y, Z*np.ones_like(x)], -1), lerp(ok(.88, .020, 66), ok(.76, .024, 58), np.clip(.30+n+.45*(1-np.abs(x))*z, 0, 1)), uv=None, out=(0, 1, 0))
    m.grid(bst([x*W[:, :1]*np.ones((1, 2)), bst([Y[:, 0], Y[:, 0]*0-.09], -1), Z[:, :1]*np.ones((25, 2))], -1), ok(.76, .03, 85), out=(0, 0, -1)); return m
def oyster_half(R=1.9, top=True):
    """真珠の大貝。蝶つがいは -z。top は上ふた"""
    m = Mesh(); na = 72; a = np.linspace(0, 2*PI, na+1)[:, None]; q = np.linspace(0, 1, 16)[None]; ruf = 1+.045*np.sin(a*9)*(.4+.6*np.clip(np.sin(a)*.5+.5, 0, 1))+.03*np.sin(a*4+1); X = np.cos(a)*q*R*1.12*ruf; Z = np.sin(a)*q*R*ruf; wav = .15*R*np.sin(a*9)*ss(.62, 1, q)*(.35+.65*np.clip(np.sin(a)*.5+.5, 0, 1)); H = .56*R if top else .40*R; dome = H*np.sqrt(np.clip(1-(q*.985)**2.4, 0, 1)); s = 1 if top else -1
    lay = .5+.5*np.sin(q*26+1.2*np.sin(a*3)); Yo = s*dome+wav*.55; Yo = Yo+s*.035*R*lay*ss(.1, .4, q); Yi = s*dome*.86+wav*.55-s*.02; Co = lerp(ok(.62, .055, 300), ok(.86, .055, 20), np.clip(.55*lay+.5*q, 0, 1)*np.ones_like(a)); Ci = lerp(ok(.93, .028, 330), ok(.95, .022, 190), .5+.5*np.sin(q*7+a*2)); m.grid(bst([X, Yo, Z], -1), Co, bst([X, Z], -1), 0., closed=True, out=(0, s, 0)); m.grid(bst([X, Yi, Z], -1), Ci, bst([X, Z], -1), 1., closed=True, out=(0, -s, 0)); e = bst([X[:, -1], Yo[:, -1], Z[:, -1]], -1); f = bst([X[:, -1], Yi[:, -1], Z[:, -1]], -1); g = (e+f)/2*A([1.012, 1, 1.012]); m.grid(bst([e, g, f], 1), ok(.95, .025, 60), closed=True, out=('out', (0, 0, 0))); return m
def pearl_cushion(R=1.9):
    """真珠をのせる、やわらかい膜。下の貝の内がわにぴったり沿い、ふちはひだになって丸まる"""
    m = Mesh(); a = np.linspace(0, 2*PI, 193)[:, None]; w = np.linspace(0, 1, 25)[None]; q = .84*np.minimum(w/.90, 1); ruf = 1+.045*np.sin(a*9)*(.4+.6*np.clip(np.sin(a)*.5+.5, 0, 1))+.03*np.sin(a*4+1)
    base = -.40*R*np.sqrt(np.clip(1-(q*.985)**2.4, 0, 1))*.86+.15*R*np.sin(a*9)*ss(.62, 1, q)*(.35+.65*np.clip(np.sin(a)*.5+.5, 0, 1))*.55+.02
    b0 = base[:, :1]; t = q/.84; fill = (-.13-b0)*np.clip(1-t**2.2, 0, 1)**1.3; fold = (.030*np.sin(a*27)+.018*np.sin(a*16+1.7))*t**2*ss(.0, .5, t); e = ss(.90, 1, w); r = 1+.030*np.sin(e*PI)+.022*np.sin(a*27)*ss(.7, 1, t)
    Y = base+.045+fill+fold+.030*np.sin(ss(.72, .90, w)*PI*.5)-.075*e; X = np.cos(a)*q*R*1.12*ruf*r; Z = np.sin(a)*q*R*ruf*r
    c = np.clip(.12+.70*t**1.6+.28*np.sin(a*27)*t*.6, 0, 1); C = lerp(ok(.93, .045, 20), ok(.80, .105, 8), c); C = lerp(C, ok(.95, .030, 30), ss(.80, .92, w)*.75*np.ones_like(a)); m.grid(bst([X, Y, Z], -1), C, closed=True, out=(0, 1, 0)); return m
def crab():
    """石畳をさんぽするカニ。前がひろい甲羅、ぎざぎざのふち、二本の指があるはさみ、つま先が床につく八本の脚。X.x = 脚の番号(-1..1), X.y=はさみ"""
    m = Mesh(); red = ok(.665, .165, 31); dk = ok(.56, .150, 27); lt = ok(.90, .055, 66); org = ok(.76, .145, 44); up = lambda k, n: np.tile(k, (n, 1)).astype(float)
    a = np.linspace(0, 2*PI, 97)[:, None]; q = np.linspace(0, 1, 13)[None]; fr = np.clip(np.cos(a), 0, 1); sd = np.abs(np.sin(a)); rim = 1+.075*fr*sd*2-.05*np.clip(-np.cos(a), 0, 1)+.030*np.abs(np.sin(a*8.5))**.6*ss(.10, .35, sd)*ss(-.15, .25, np.cos(a))
    X = .172*np.sin(a)*rim*q; Z = .122*np.cos(a)*rim*q+.004; gv = np.exp(-((np.abs(X)-.052)/.012)**2)*ss(.105, .03, np.abs(Z)); Y = .098+.066*(1-q**2.6)-.006*gv+.0035*np.cos(q*20+a*0)*np.cos(a*9)*q*(1-q)*4
    n = fbm(bst([X*26, Y*26, Z*26], -1), 3, 71); C = lerp(red, org, np.clip(ss(.62, 1, q)*.75+.0*a, 0, 1)); C = lerp(C, dk, np.clip(gv*.7+ss(.55, .75, n)*.55, 0, 1)); C = lerp(C, lt, np.clip(ss(.70, .82, 1-n)*.75*(1-ss(.8, 1, q)), 0, 1)); m.grid(bst([X, Y, Z], -1), C, closed=True, out=(0, 1, 0))
    e = bst([X[:, -1], Y[:, -1], Z[:, -1]], -1); f = e*A([.93, 1, .93])-A([0, .020, 0]); m.grid(bst([e, (e+f)/2+(e-A([0, .098, 0]))*.05, f], 1), org, closed=True, out=('out', (0, .09, 0))); q2 = np.linspace(1, 0, 6)[None]; m.grid(bst([f[:, None, 0]*q2, .078-.040*(1-q2**2)*np.ones_like(a), f[:, None, 2]*q2], -1), lt, closed=True, out=(0, -1, 0))
    for s in (-1, 1):
        for k in range(4):
            z = -.075+.042*k; o = 1.15+.25*(k-1.5); r = .015-.001*abs(k-1.5); L = [(s*.125, .088, z), (s*.185, .118, z*1.55-.006), (s*.232, .086, z*1.9-.010), (s*.262, .036, z*2.15-.012), (s*.276, .001, z*2.25-.012)]; m.tube(L, [r, r*1.15, r*.95, r*.62, .003], np.array([dk, red, org, lt, dk]), 7, X=up([s*(k+1), 0, 0, 0], 5))
        cl = up([0, s, 0, 0], 3); m.tube([(s*.118, .092, .070), (s*.188, .104, .118), (s*.190, .128, .172)], [.021, .026, .024], np.array([dk, red, red]), 9, X=cl)
        m.sphere((s*.180, .142, .222), .058, lambda D: lerp(red, org, ss(-.2, .8, D[..., 1])), 18, sq=(.80, .86, 1.12), X=(0, s, 0, 0))
        m.tube([(s*.200, .138, .258), (s*.208, .138, .300), (s*.194, .144, .338), (s*.170, .150, .356)], [.030, .023, .013, .003], np.array([red, org, lt, lt]), 9, X=up([0, s, 0, 0], 4)); m.tube([(s*.156, .150, .258), (s*.134, .154, .292), (s*.134, .156, .326), (s*.152, .156, .350)], [.022, .017, .010, .003], np.array([red, org, lt, lt]), 9, X=up([0, s, 0, 0], 4))
        m.tube([(s*.046, .142, .078), (s*.050, .186, .100), (s*.052, .214, .114)], [.016, .012, .015], np.array([red, org, lt]), 10); m.sphere((s*.054, .236, .120), .032, ok(.955, .012, 88), 16); m.sphere((s*.056, .238, .1385), .0195, ok(.20, .035, 280), 12); m.sphere((s*.061, .247, .1545), .0065, ok(.97, .01, 90), 8)
    m.tube([(-.030, .092, .124), (0, .083, .129), (.030, .092, .124)], .0045, ok(.38, .09, 22), 5); return m
def pot_nautilus(n=170, seg=56):
    """オウムガイ：平らに巻き、巻きは前の巻きを包む。赤茶の火炎もよう、口の奥に真珠色の仕切り"""
    m = Mesh(); T, WW = 2.55, 3.05
    def prof(t, th, ph): f = ss(.95, 1, t); c = np.cos(ph); return 1+.05*f*np.clip(c, 0, 1)+.10*np.clip(-c, 0, 1)*(1-f), .90+.10*f-.10*np.clip(c, 0, 1)**2, 0., 0.
    t, th, g, ph, P, C0 = spiral(T, WW, .455, .475, 0., n, seg, prof=prof); al = 1.02; ca, sa = np.cos(al), np.sin(al); Rx = A([[1, 0, 0], [0, ca, -sa], [0, sa, ca]])
    side = np.abs(np.sin(ph)); nz = fbm(bst([th*np.ones_like(ph)*.9, 1.1*np.cos(ph)+0*th, 1.1*np.sin(ph)+0*th], -1), 2, 15); st = ss(.42, .70, .5+.5*np.cos(th*8+2.6*np.cos(ph)+2.0*nz))*(1-ss(.87, .985, t+.03*np.cos(ph)+.03*nz))*(.35+.65*ss(-.6, .2, np.cos(ph))); C = lerp(ok(.945, .022, 85), ok(.62, .118, 47), st*.92); C = lerp(C, ok(.90, .045, 60), .25*ss(.7, 1, t)*np.ones_like(ph)); C = lerp(C, ok(.45, .05, 45), ss(-.55, -.95, np.cos(ph))*ss(.6, .9, t)*.55)
    m.grid(P@Rx.T, C, bst([ph/6.283+0*t, t*4+0*ph], -1), closed=True, out=None)
    if (m.N[-1].reshape(P.shape)*((P-C0[None])@Rx.T)).sum() < 0: m.N[-1] *= -1; m.F[-1] = m.F[-1][:, ::-1]
    e = P[:, -1]; c0 = C0[-1]; tg = A([0, 0, 1.]); R = [e, e+(e-c0)*.035+tg*.018, e+(c0-e)*.03+tg*.030, e+(c0-e)*.075+tg*.004]; m.grid(bst(R, 1)@Rx.T, ok(.95, .02, 80), closed=True, out=Rx@tg)
    b = np.linspace(1, .86, 12); w = np.linspace(0, 1, 12); _, th2, g2, _, Po, mid = spiral(T, WW, .455, .475, 0., 0, seg, prof=prof, ts=b); I = mid[None]+(Po-mid[None])*(.90-.04*w)[None, :, None]; I[:, 0] = R[-1]; m.grid(I@Rx.T, lerp(ok(.93, .035, 40)*np.ones((seg+1, 12, 3)), ok(.80, .065, 30)*np.ones((seg+1, 12, 3)), w[None]*np.ones((seg+1, 1))), closed=True, out=None)
    if (m.N[-1].reshape(I.shape)*((I-mid[None])@Rx.T)).sum() > 0: m.N[-1] *= -1; m.F[-1] = m.F[-1][:, ::-1]
    k = np.linspace(0, 1, 6)[None, :, None]; E = I[:, -1]; c1 = E.mean(0); nd = A([0, -np.sin(th2[-1]), np.cos(th2[-1])]); m.grid((E[:, None]*(1-k)+c1*k-nd*.16*(1-(1-k)**2))@Rx.T, ok(.93, .030, 200), closed=True, out=Rx@nd); d = np.concatenate(m.V)[:, 1].min(); m.V = [v-A([0, d+.47, 0]) for v in m.V]; return m

def all_props(only=None):
    P = dict(shell=lambda: scallop_dish(1., 11, .20), raft=lambda: scallop_dish(1., 13, .17, (.76, .095, 18), (.93, .026, 60)), conch=lambda: conch(), conchblue=lambda: conch((.88, .050, 225), (.66, .120, 243), (.52, .125, 256), (.95, .030, 75), (.88, .060, 55)),
        star=lambda: starfish(), scallop=lambda: scallop(), scallop2=lambda: scallop((.78, .070, 300), (.93, .025, 330)), starpink=lambda: starfish(1., (.74, .12, 18), (.88, .07, 45)), stag1=lambda: staghorn(1, 1., (.60, .105, 292), (.90, .045, 300)), stag2=lambda: staghorn(2, 1., (.80, .10, 60), (.95, .04, 90)),
        stag3=lambda: staghorn(3, 1., (.70, .085, 196), (.93, .040, 170)), fan1=lambda: seafan(4, 1.4), fan2=lambda: seafan(5, 1.4, (.66, .125, 45), (.85, .10, 75)), plate1=lambda: plate(6),
        plate2=lambda: plate(7, .9, (.72, .08, 300), (.92, .04, 330)), **{f'flower{i+1}{s}': (lambda a=a, s=s: flower(*a, lo=bool(s))) for i, a in enumerate(((), ((.84, .10, 60), (.95, .04, 95), 13, (.74, .13, 20)), ((.72, .11, 320), (.92, .04, 350), 12, (.88, .10, 95)))) for s in ('', '_lo')},
        grass1=lambda: grass(8), grass2=lambda: grass(9, 20, .42, (.56, .08, 175), (.84, .08, 150)), kelp1=lambda: kelp(10), kelp2=lambda: kelp(11, 11),
        sill=lambda: sill(), coping=lambda: coping(), spout=lambda: spout(), valve=lambda: valve(), post=lambda: valve_post(), cradle=lambda: cradle(), pulley=lambda: pulley(), crown=lambda: crown(), tray=lambda: tray(), sluice=lambda: sluice(), wheel=lambda: waterwheel(),
        bucket=lambda: bucket(), blade=lambda: door_blade(), oystertop=lambda: oyster_half(1.9, True), oysterbot=lambda: oyster_half(1.9, False),
        cushion=lambda: pearl_cushion(), crab=lambda: crab(), nautilus=lambda: pot_nautilus(), coraltreasure=lambda: staghorn(12, 1., (.76, .14, 10), (.95, .05, 50), 6))
    P.update(EXTRA)
    return {k: v().done() for k, v in P.items() if only is None or k in only}
if __name__ == '__main__':
    for k, d in all_props().items(): print(k, len(d['V']), len(d['F'])*2, d['V'].min(0).round(2), d['V'].max(0).round(2))

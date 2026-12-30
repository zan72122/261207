"""格子パッチの造形。面はすべて (nu+1)x(nv+1) の点の格子で持つ。
1パッチ = 光テクスチャの長方形1枚。だから UV2 は切れ目なく、詰め込みも長方形詰めだけで済む。
座標はゲームと同じ（x 右, y 上, z 手前。北は -z）。"""
import numpy as np
TILE = dict(pave=5.0, ashlar=3.0, limestone=2.0, rock=6.0, sand=4.0, mosaic=2.4, medallion=6.0, bronze=1.0, trim=2.0, panel=3.0)
A = np.asarray

# ---------- 雑音 ----------
def _h(ix, iy, iz, s):
    n = (ix*374761393+iy*668265263+iz*2147483647+s*1274126177) & 0xffffffff
    n = ((n ^ (n >> 13))*1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffffff)/0xffffff*2-1
def vnoise(P, s=0):
    P = A(P, float); i = np.floor(P).astype(np.int64); f = P-i; f = f*f*f*(f*(f*6-15)+10); r = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = np.abs(1-dx-f[..., 0])*np.abs(1-dy-f[..., 1])*np.abs(1-dz-f[..., 2])
                r = r+w*_h(i[..., 0]+dx, i[..., 1]+dy, i[..., 2]+dz, s)
    return r
def fbm(P, oct=4, s=0, gain=.5):
    P = A(P, float); r = 0; a = 1; t = 0
    for k in range(oct): r = r+a*vnoise(P*2.0**k+k*17.3, s+k); t += a; a *= gain
    return r/t
def ss(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)

class World:
    def __init__(s): s.patches = []; s.blocks = []; s.area = 0; s.cols = []
    # 追加の本体
    def grid(s, P, uv, mat, hint=None, dens=1., closed=False, tag=None, layer='lm', col=None):
        P = A(P, float); uv = np.broadcast_to(A(uv, float), P.shape[:2]+(2,)).copy()
        q = np.cross(P[1:, :-1]-P[:-1, 1:], P[1:, 1:]-P[:-1, :-1])   # 面の法線（面積つき）
        if hint is not None:
            c = (P[:-1, :-1]+P[1:, 1:])/2
            if isinstance(hint[0], str): d = c-A(hint[1], float); d = d if hint[0] == 'out' else -d; sgn = (q*d).sum()
            else: sgn = (q*A(hint, float)).sum()
            if sgn < 0: P = P[::-1]; uv = uv[::-1]; q = -q[::-1]; col = None if col is None else col[::-1]
        N = np.zeros_like(P)
        N[:-1, :-1] += q; N[1:, :-1] += q; N[:-1, 1:] += q; N[1:, 1:] += q
        if closed: t = N[0]+N[-1]; N[0] = t; N[-1] = t
        l = np.linalg.norm(N, axis=-1, keepdims=True); N = N/np.maximum(l, 1e-12)
        s.patches.append(dict(P=P, N=N, uv=uv, mat=mat, dens=dens, area=s.area, tag=tag, layer=layer, col=col))
    # ---------- 基本形 ----------
    def uvw(s, P, mat, mode='box', n=None):
        t = TILE[mat]
        if mode == 'top': return np.stack([P[..., 0], -P[..., 2]], -1)/t
    def quad(s, a, b, c, d, mat, hint, nu=1, nv=1, uv=None, **k):
        """a→b が u、a→d が v"""
        a, b, c, d = map(lambda q: A(q, float), (a, b, c, d)); u = np.linspace(0, 1, nu+1)[:, None, None]; v = np.linspace(0, 1, nv+1)[None, :, None]
        P = (a*(1-u)+b*u)*(1-v)+(d*(1-u)+c*u)*v
        if uv is None: L = np.linalg.norm(b-a); H = np.linalg.norm(d-a); uv = np.concatenate(np.broadcast_arrays(u*L, v*H), -1)/TILE[mat]
        s.grid(P, uv, mat, hint, **k)
    def floor(s, x0, x1, z0, z1, y, mat='pave', **k):
        nx = max(1, int(abs(x1-x0)/4)); nz = max(1, int(abs(z1-z0)/4))
        X, Z = np.meshgrid(np.linspace(x0, x1, nx+1), np.linspace(z0, z1, nz+1), indexing='ij'); P = np.stack([X, np.full_like(X, y), Z], -1)
        s.grid(P, s.uvw(P, mat, 'top'), mat, (0, 1, 0), **k)
    def wall(s, x0, z0, x1, z1, y0, y1, n, mat='ashlar', u0=0, **k):
        L = np.hypot(x1-x0, z1-z0); nu = max(1, int(L/4)); nv = max(1, int((y1-y0)/3)); t = TILE[mat]
        u = np.linspace(0, 1, nu+1); v = np.linspace(y0, y1, nv+1); U, V = np.meshgrid(u, v, indexing='ij')
        P = np.stack([x0+(x1-x0)*U, V, z0+(z1-z0)*U], -1); s.grid(P, np.stack([(u0+U*L)/t, V/t], -1), mat, n, **k)
    def sqring(s, x0, x1, z0, z1, cx, cz, r, y, mat='pave', seg=64, **k):
        """四角い床に丸い穴"""
        a = np.linspace(0, 2*np.pi, seg+1); c, d = np.cos(a), np.sin(a)
        with np.errstate(divide='ignore'):
            t = np.minimum(np.where(c > 0, (x1-cx)/np.maximum(c, 1e-9), (cx-x0)/np.maximum(-c, 1e-9)), np.where(d > 0, (z1-cz)/np.maximum(d, 1e-9), (cz-z0)/np.maximum(-d, 1e-9)))
        # 角を含むように近い角度を寄せる
        px, pz = cx+c*t, cz+d*t
        for X in (x0, x1):
            for Z in (z0, z1): i = np.argmin((px-X)**2+(pz-Z)**2); px[i], pz[i] = X, Z
        px[-1], pz[-1] = px[0], pz[0]
        w = np.linspace(0, 1, 3)[None, :]; X = (cx+c*r)[:, None]*(1-w)+px[:, None]*w; Z = (cz+d*r)[:, None]*(1-w)+pz[:, None]*w
        P = np.stack([X, np.full_like(X, y), Z], -1); s.grid(P, s.uvw(P, mat, 'top'), mat, (0, 1, 0), closed=True, **k)
    def disc(s, cx, cz, r0, r1, y, mat, seg=64, nr=4, a0=0, a1=2*np.pi, uvc=None, h=None, **k):
        a = np.linspace(a0, a1, seg+1)[:, None]; r = np.linspace(r0, r1, nr+1)[None]
        X = cx+np.cos(a)*r; Z = cz+np.sin(a)*r; Y = np.full_like(X, y) if h is None else y+h(X, Z)
        P = np.stack([X, Y, Z], -1); t = TILE[mat]
        uv = np.stack([X, -Z], -1)/t if uvc is None else np.stack([(X-uvc[0])/t+.5, -(Z-uvc[1])/t+.5], -1)
        s.grid(P, uv, mat, (0, 1, 0), closed=abs(a1-a0-2*np.pi) < 1e-6, **k)
    def lathe(s, cx, cz, y0, prof, mat='limestone', seg=32, mod=None, hint=None, **k):
        """prof: [(r,h)...] 下から上。mod(a, h, r) -> r"""
        pr = A(prof, float); a = np.linspace(0, 2*np.pi, seg+1)[:, None]; r = np.broadcast_to(pr[None, :, 0], (seg+1, len(pr))).copy(); h = np.broadcast_to(pr[None, :, 1], r.shape)
        if mod is not None: r = mod(a, h, r)
        P = np.stack([cx+np.cos(a)*r, y0+h, cz+np.sin(a)*r], -1); t = TILE[mat]; R = pr[:, 0].max()
        arc = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(pr, axis=0).T))]); ox = (cx*3.7+cz*1.3) % 5
        uv = np.stack(np.broadcast_arrays(a*max(round(2*np.pi*R/t), 1)/(2*np.pi)+ox, arc[None]/t+ox*.3), -1)
        s.grid(P, uv, mat, hint or ('out', (cx, y0+pr[:, 1].mean(), cz)), closed=True, **k)
    def sweep(s, path, prof, mat='limestone', closed=False, up=(0, 1, 0), nrm=None, hint=None, trimrow=None, uoff=0, wob=0, ends=False, **k):
        """path: 水平の点列 (n,3)。prof: [(外向き, 上)...]。外向き=進行方向の右"""
        P0 = A(path, float); pr = A(prof, float); T = np.gradient(P0, axis=0)
        if closed: T[0] = T[-1] = P0[1]-P0[-2]
        T[:, 1] = 0; T /= np.linalg.norm(T, axis=1, keepdims=True); N = np.cross(T, [0, 1, 0]) if nrm is None else A(nrm, float)
        P = P0[:, None]+N[:, None]*pr[None, :, :1]+A(up, float)*pr[None, :, 1:]
        if wob: P = P+wob*np.stack([fbm(P*.9, 3, 5), fbm(P*.9, 3, 6), fbm(P*.9, 3, 7)], -1)
        L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P0, axis=0), axis=1))])+uoff; arc = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(pr, axis=0).T))]); t = TILE[mat]
        if trimrow is None: uv = np.stack(np.broadcast_arrays(L[:, None]/t, arc[None]/t), -1)
        else: v = arc/arc[-1]; uv = np.stack(np.broadcast_arrays(L[:, None]/t, 1-(trimrow+1)/4+.004+v[None]*.242), -1)
        s.grid(P, uv, mat, hint, closed=closed, **k)
        if ends and not closed:   # 切り口をふさぐ：断面を中心線まで張る
            w = np.linspace(0, 1, 3)[:, None, None]
            for i, sg in ((0, -1), (-1, 1)): e = P[i][None]; o = (P0[i]+A(up, float)*pr[:, 1:])[None]; Q = e*(1-w)+o*w; lo = np.broadcast_to(pr[None, :, :1], Q.shape[:2]+(1,))*(1-w); s.grid(Q, np.concatenate([lo, np.broadcast_to(pr[None, :, 1:], lo.shape)], -1)/2, 'limestone', T[i]*sg, **k)
    def disc2(s, c, U, V, r, hint, mat='limestone', n=9, bump=0, seed=3, **k):
        """まるい切り口。四角い格子を円に写すので、光の地図も模様もつぶれない"""
        g = np.linspace(-1, 1, n); X, Y = np.meshgrid(g, g, indexing='ij'); q = np.maximum(np.abs(X), np.abs(Y)); l = np.hypot(X, Y); f = np.where(l > 1e-6, q/np.maximum(l, 1e-6), 1); X = X*f; Y = Y*f; P = A(c, float)+(A(U, float)*X[..., None]+A(V, float)*Y[..., None])*r
        if bump: P = P+A(hint, float)*(bump*(.6*(1-q)+fbm(P*3.1, 3, seed))*(1-q**6))[..., None]
        s.grid(P, np.stack([X, Y], -1)*r/2+.37, mat, hint, **k)
    def box(s, cx, y0, cz, sx, sy, sz, b=.04, yaw=0, mat='limestone', top=True, bottom=False, wob=0, tilt=None, **k):
        """角を落とした石。側面の輪＋上面"""
        hx, hz = sx/2, sz/2; c = b
        pts = A([(hx-c, hz), (hx, hz-c), (hx, 0), (hx, -hz+c), (hx-c, -hz), (0, -hz), (-hx+c, -hz), (-hx, -hz+c), (-hx, 0), (-hx, hz-c), (-hx+c, hz), (0, hz), (hx-c, hz)])
        ca, sa = np.cos(yaw), np.sin(yaw)
        def W(x, y, z):
            p = np.stack([x, y, z], -1)
            if tilt is not None: p = p@tilt
            x, y, z = p[..., 0], p[..., 1], p[..., 2]; q = np.stack([cx+x*ca+z*sa, y0+y, cz-x*sa+z*ca], -1)
            if wob: q = q+wob*np.stack([fbm(q*1.7, 3, 1), fbm(q*1.7, 3, 2), fbm(q*1.7, 3, 3)], -1)
            return q
        nv = max(1, int(sy/1.2)); h = np.concatenate([np.linspace(0, sy-b, nv+1)])
        X = np.broadcast_to(pts[:, None, 0], (13, len(h))); Z = np.broadcast_to(pts[:, None, 1], X.shape); Y = np.broadcast_to(h, X.shape); t = TILE[mat]
        per = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]); o = (cx*1.7+cz*.9) % 3
        s.grid(W(X, Y, Z), np.stack(np.broadcast_arrays(per[:, None]/t+o, (Y+y0)/t), -1), mat, ('out', (cx, y0+sy/2, cz)), closed=True, **k)
        for on, yy, sg in ((top, sy, 1), (bottom, 0, -1)):
            if not on: continue
            gx = A([-hx, -hx+c, 0, hx-c, hx]); gz = A([-hz, -hz+c, 0, hz-c, hz]); GX, GZ = np.meshgrid(gx, gz, indexing='ij'); GY = np.full_like(GX, yy); e = (np.abs(GX) > hx-c/2) | (np.abs(GZ) > hz-c/2); GY[e] -= b if sg > 0 else 0
            cor = (np.abs(GX) > hx-c/2) & (np.abs(GZ) > hz-c/2); GX = np.where(cor, np.sign(GX)*(hx-c/2), GX); GZ = np.where(cor, np.sign(GZ)*(hz-c/2), GZ)
            P = W(GX, GY, GZ); s.grid(P, np.stack([GX/t+o, -GZ/t+o], -1), mat, ('out', (cx, y0+sy/2, cz)), **k)
    def stairs(s, x0, x1, z0, z1, y0, y1, n, mat='limestone', sidewalls=True, **k):
        """z0(下) → z1(上)。段鼻を少し丸めた1枚の格子"""
        rz = (z1-z0)/n; ry = (y1-y0)/n; pr = []; d = np.sign(rz)
        for i in range(n):
            z = z0+rz*i; y = y0+ry*i; pr += [(z, y), (z, y+ry-.035), (z+d*.012, y+ry-.010), (z+d*.035, y+ry)]
        pr.append((z1, y1)); pr = A(pr); nx = max(1, int((x1-x0)/2)); x = np.linspace(x0, x1, nx+1)
        # 踏まれて真ん中がへこむ
        P = np.stack(np.broadcast_arrays(x[:, None], pr[None, :, 1], pr[None, :, 0]), -1).copy()
        w = np.exp(-((x-(x0+x1)/2)/((x1-x0)*.28))**2)[:, None]; P[..., 1] -= .022*w*(np.arange(len(pr))[None] % 4 >= 2)
        arc = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(pr, axis=0).T))]); t = TILE[mat]
        s.grid(P, np.stack(np.broadcast_arrays(x[:, None]/t, arc[None]/t), -1), mat, (0, 1, .5), **k); return pr
    # ---------- 建築の部品 ----------
    def column(s, x, z, y0, H, r=.42, broken=None, fl=16, block=True, cap=True, **k):
        s.cols.append([round(float(v), 3) for v in (x, z, y0, y0+(H*broken+.5 if broken else H), r)]); ty = y0; s.box(x, y0, z, r*3.0, .18, r*3.0, .03, **k); y0 += .18
        # 礎盤：ふくらみ2段
        t = np.linspace(-np.pi/2, np.pi/2, 6); prof = [(r*1.30, 0)]+[(r*1.30+.075*np.cos(a), .085+.085*np.sin(a)) for a in t]+[(r*1.20, .19), (r*1.12, .23)]+[(r*1.13+.05*np.cos(a), .285+.05*np.sin(a)) for a in t]+[(r*1.06, .36), (r*.84, .372)]
        s.lathe(x, z, y0, prof, seg=40, **k); y0 += .36
        hs = H-.18-.36-(.62 if cap else 0); hh = np.linspace(0, 1, 9); ent = r*(1.0-.15*hh**1.7)
        def flute(a, h, rr):
            e = np.clip(np.minimum(h/.12, (hs-h)/.12), 0, 1); return rr*(1-.075*e*np.abs(np.sin(a*fl/2))**.8*1.0+0)
        def mod(a, h, rr):
            rr = flute(a, h, rr)
            return rr
        pr = [(ent[i], hh[i]*hs) for i in range(9)]; pr.insert(1, (ent[0], .06)); pr.insert(-1, (ent[-1], hs-.06))
        if broken is not None:
            hb = hs*broken; pr = [(r*(1-.15*(h/hs)**1.7), h) for h in np.linspace(0, hb, 7)]
            def mod2(a, h, rr): return flute(a, h*0+.2, rr)
            seg = fl*4; a = np.linspace(0, 2*np.pi, seg+1)[:, None]; p = A(pr); R = np.broadcast_to(p[None, :, 0], (seg+1, 7)); hgt = np.broadcast_to(p[None, :, 1], R.shape).copy()
            ca, sa = np.cos(a), np.sin(a); jag = .22*fbm(np.concatenate([ca*1.6+x, sa*1.6+z, ca*0], -1), 3, 9)+.18*ca[:, 0]; hgt += jag[:, None]*np.linspace(0, 1, 7)[None]**4
            RR = mod2(a, hgt, R); P = np.stack([x+ca*RR, y0+hgt, z+sa*RR], -1); s.grid(P, np.stack(np.broadcast_arrays(a/(2*np.pi)+x, p[None, :, 1]/2), -1), 'limestone', ('out', (x, y0+hb/2, z)), closed=True, **k)
            w = np.linspace(1, 0, 6)[None]; e = P[:, -1:]; c = A([x, e[..., 1].mean(), z]); Q = c+(e-c)*w[..., None]; q = Q*[2.2, 0, 2.2]; ti = fbm(q, 2, 7)*.30; Q[..., 1] = c[1]+(e[..., 1]-c[1])*w**1.6*.9+(ti+.05*fbm(Q*[7, 0, 7], 3, 3))*(1-w**3)-.05*(1-w); Q[:, 0] = e[:, 0]; Q[:, -1] = Q[:, -1].mean(0); s.grid(Q, np.stack([Q[..., 0], Q[..., 2]], -1)/2, 'limestone', (0, 1, 0), closed=True, **k)
        else:
            s.lathe(x, z, y0, pr, seg=fl*4, mod=mod, dens=1.0, **k); y0 += hs
            if cap:
                # 柱頭：帆立貝のひだがひらく鐘
                rt = r*.85; n = 10; v = np.linspace(0, 1, n); pc = [(rt*.90, -.01), (rt*1.10, 0), (rt*1.16, .03), (rt*1.10, .06)]+[(rt*1.02+(r*.95)*q**1.9, .07+.40*q) for q in v]+[(rt*1.02+r*.90, .485)]
                def lob(a, h, rr): q = np.clip((h-.10)/.36, 0, 1); return rr*(1+.085*q*np.cos(a*12))
                s.lathe(x, z, y0, pc, seg=72, mod=lob, **k); s.box(x, y0+.47, z, r*3.55, .15, r*3.55, .035, bottom=True, **k)
        if block: s.blocks.append(('c', x, z, r*1.5+.12))
        return ty+H
    def beam(s, x0, z0, x1, z1, y, w=.95, frieze=0, jag0=False, jag1=False, closed_path=None, cornice=True, cl=False, **k):
        """柱の上の梁。下から 二段の帯・浮き彫りの帯・軒"""
        if closed_path is None: n = max(2, int(np.hypot(x1-x0, z1-z0)/2)+1); t = np.linspace(0, 1, n)[:, None]; path = np.concatenate([x0+(x1-x0)*t, np.full_like(t, y), z0+(z1-z0)*t], -1)
        else: path = A(closed_path, float)
        h = w/2; c = path.mean(0); ps = path
        rev = ps[::-1]
        for q in (ps, rev):
            s.sweep(q, [(h-.10, 0), (h-.10, .16), (h-.06, .18), (h-.06, .34), (h-.02, .37), (h-.02, .40)], closed=cl, ends=True, **k)
            s.sweep(q, [(h-.02, .40), (h-.02, .88)], 'trim', trimrow=frieze, closed=cl, ends=True, **k)
            if cornice: s.sweep(q, [(h-.02, .88), (h+.04, .90), (h+.06, .96), (h+.16, 1.02), (h+.20, 1.06), (h+.20, 1.15), (h+.16, 1.20), (0, 1.24)], closed=cl, ends=True, **k)
            else: s.sweep(q, [(h-.02, .88), (h-.05, .92), (0, .92)], closed=cl, **k)
        s.sweep(ps, [(-h+.10, 0), (h-.10, 0)], closed=cl, hint=(0, -1, 0), **k)
        if not cl:   # 端面：折れた石
            for e, d in ((ps[0], ps[0]-ps[1]), (ps[-1], ps[-1]-ps[-2])):
                d = d/np.linalg.norm(d); nr = np.cross(d, [0, 1, 0]); u = np.linspace(-1, 1, 7); v = np.linspace(0, 1, 7); U, V = np.meshgrid(u, v, indexing='ij'); H = 1.22 if cornice else .92
                pt = e+nr*(U*h*.99)[..., None]+A([0, 1., 0])*(V*H)[..., None]; bump = (1-np.maximum(np.abs(U), np.abs(V*2-1))**6)*(.10+.16*fbm(pt*2.3, 3, 11)); pt = pt+d*bump[..., None]
                s.grid(pt, np.stack([U*h, V*H], -1)/2, 'limestone', d, **k)
    def arcade(s, x0, z0, x1, z1, y0, H, bay, ow, spring, th=.7, mat='ashlar', top=None, seg=14, skip=(), pan=None, **k):
        """アーチ窓の並ぶ壁。top(s)->高さ で崩れた上端も作れる。外向き=進行方向の右"""
        L = np.hypot(x1-x0, z1-z0); n = max(1, round(L/bay)); bw = L/n; T = A([(x1-x0)/L, 0, (z1-z0)/L]); N = np.cross(T, [0, 1, 0]); O = A([x0, y0, z0], float); t = TILE[mat]
        tp = (lambda q: np.full_like(A(q, float), H)) if top is None else top
        def W(u, v, off): return O+T*A(u)[..., None]+A([0, 1., 0])*A(v)[..., None]+N*(np.broadcast_to(off, np.shape(u)))[..., None]
        for i in range(n):
            a, b = i*bw, (i+1)*bw; c = (a+b)/2; r = ow/2
            if i in skip:
                U, V = np.meshgrid(np.linspace(a, b, 5), np.linspace(0, 1, 4), indexing='ij'); VV = V*tp(U)
                for off, h in ((th/2, N), (-th/2, -N)): s.grid(W(U, VV, off), np.stack([U, VV+y0], -1)/t, mat, h, **k)
                if pan is not None:
                    p = pan(i)
                    if p is not None:
                        for off, h in ((th/2+.012, N), (-th/2-.012, -N)):
                            g = 1.35; U, V = np.meshgrid(np.linspace(-g, g, 9), np.linspace(-g, g, 9), indexing='ij'); rr = np.hypot(U, V); q = np.maximum(np.abs(U), np.abs(V)); f = np.where(rr > 1e-6, q/np.maximum(rr, 1e-6), 1); U2, V2 = U*f, V*f
                            u0, v0 = (p % 2)*.5+.25, .75-(p//2)*.5; sg = 1 if off > 0 else -1; s.grid(W(c+U2, 2.35+V2, off), np.stack([u0+sg*U2/g*.225, v0+V2/g*.225], -1), 'panel', h, **k)
                continue
            an = np.linspace(np.pi, 0, seg+1); inner = [(c-r, 0), (c-r, spring*.5), (c-r, spring)]+[(c+r*np.cos(q), spring+r*np.sin(q)) for q in an[1:-1]]+[(c+r, spring), (c+r, spring*.5), (c+r, 0)]; inner = A(inner); outer = inner.copy()
            for j, (u, v) in enumerate(inner):
                if v <= spring: outer[j] = (a if u < c else b, v)
                else:
                    d = A([u-c, v-spring])/r; tt = 1e9
                    if abs(d[0]) > 1e-6: tt = min(tt, (bw/2)/abs(d[0]))
                    Ht = min(tp(a), tp(b), tp(c)); tt = min(tt, (Ht-spring)/max(d[1], 1e-6)); outer[j] = (c+d[0]*tt, spring+d[1]*tt)
            ang = np.arctan2(outer[:, 1]-spring, outer[:, 0]-c); Ht = min(tp(a), tp(b), tp(c))
            for X in (a, b): j = 3+np.argmin(np.abs(outer[3:-3, 0]-X)+np.abs(outer[3:-3, 1]-Ht)); outer[j] = (X, Ht)
            w = np.linspace(0, 1, 3)[None, :, None]; G = inner[:, None]*(1-w)+outer[:, None]*w
            for off, h in ((th/2, N), (-th/2, -N)): s.grid(W(G[..., 0], G[..., 1], off), np.stack([G[..., 0], G[..., 1]+y0], -1)/t, mat, h, **k)
            # 上に残る崩れ
            U = np.linspace(a, b, 7); V = np.linspace(0, 1, 3); UU, VV = np.meshgrid(U, V, indexing='ij'); VV = Ht+VV*np.maximum(tp(UU)-Ht, 0)
            if (tp(U)-Ht).max() > .03:
                for off, h in ((th/2, N), (-th/2, -N)): s.grid(W(UU, VV, off), np.stack([UU, VV+y0], -1)/t, mat, h, **k)
            # 抱き（内側の面）と迫石のふち
            depth = np.linspace(-th/2, th/2, 3); Pi = np.stack([W(inner[:, 0], inner[:, 1], d) for d in depth], 1); al = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(inner, axis=0).T))])
            s.grid(Pi, np.stack(np.broadcast_arrays(depth[None]/2, al[:, None]/2), -1), 'limestone', ('in', tuple(W(A([c]), A([spring*.7]), 0)[0])), **k)
            f = .17; d = inner[:, :]-A([c, spring]); d[inner[:, 1] <= spring, 1] = 0; d /= np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-6); o2 = inner+d*f
            for sg in (1, -1):
                e = th/2+.05; pr = [(inner, th/2), (inner, e-.02), (inner+d*.02, e), (o2-d*.03, e), (o2, e-.03), (o2, th/2)]; Pm = np.stack([W(q[:, 0], q[:, 1], sg*o) for q, o in pr], 1); s.grid(Pm, np.stack(np.broadcast_arrays(A([0, .05, .08, .22, .26, .31])[None]/2+.3, al[:, None]/2), -1), 'limestone', N*sg, **k)
        # 上端
        U = np.linspace(0, L, n*6+1); V = A([-th/2, 0, th/2]); P = np.stack([W(U, tp(U)+(.03 if j == 1 else 0), V[j]) for j in range(3)], 1); s.grid(P, np.stack(np.broadcast_arrays(U[:, None], V[None]), -1)/2, 'limestone', (0, 1, 0), **k)
        for u, h in ((0, -T), (L, T)):
            V = np.linspace(0, 1, 3)*tp(A([u]))[0]; P = np.stack([W(np.full(3, u), V, o) for o in (-th/2, th/2)], 0); s.grid(P, np.stack(np.broadcast_arrays(A([[0], [th]]), V[None]), -1)/t, mat, h, **k)
    def cliff(s, path, y0, htop, seed, nv=40, amp=1.1, dens=.6, lean=.10, mat='rock', back=4.0, step=.33, bk=None, **k):
        """地層のある岩壁。path は水平の点列、外向き=進行方向の右。上端は奥へ back だけ回りこむ"""
        Q = A(path, float); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]); n = max(4, int(d[-1]/step)); u = np.linspace(0, d[-1], n+1); sm = lambda a: np.convolve(np.pad(a, 6, mode='edge'), np.hanning(13)/np.hanning(13).sum(), 'valid') if n > 14 else a
        X = sm(np.interp(u, d, Q[:, 0])); Z = sm(np.interp(u, d, Q[:, 2])); T = np.stack([np.gradient(X), 0*X, np.gradient(Z)], -1); T /= np.linalg.norm(T, axis=1, keepdims=True); N = np.cross(T, [0, 1, 0]); H = htop(u/d[-1])[:, None]
        v = np.linspace(0, 1.22, nv+1)[None]; up = np.minimum(v, 1); over = np.clip(v-.93, 0, 1)/.29; yy = y0+(H-y0)*(up-.10*over**2); P = np.stack(np.broadcast_arrays(X[:, None], yy, Z[:, None]), -1).copy()
        big = fbm(P*[.22, .26, .22], 3, seed); st = P[..., 1]*.95+1.5*fbm(P*.10, 2, seed+3)+.25*fbm(P*.6, 2, seed+4); f = st-np.floor(st); ledge = ss(0, .30, f)*(1-ss(.45, 1, f)); cr = np.abs(fbm(P*[.55, .22, .55], 3, seed+9)); mid = fbm(P*[.8, 1.1, .8], 4, seed+7, .55)
        off = amp*(big*1.1+.38*(ledge-.4)+.42*mid-.42*(1-ss(0, .24, cr)))-lean*(P[..., 1]-y0); off = off*np.maximum(ss(0, .14, v), .2)-back*(1 if bk is None else bk(u/d[-1])[:, None])*over**1.3
        P = P+N[:, None]*off[..., None]; P[..., 1] += .55*fbm(P*.7, 3, seed+5)*ss(.5, 1, v)
        for _ in range(160):   # へこんだ角で面が折り重なる所を、なだらかにほどく
            e = np.einsum('ijk,ik->ij', P[1:]-P[:-1], (T[1:]+T[:-1])/2) < .30*step; bad = np.zeros(P.shape[:2], bool); bad[1:] |= e; bad[:-1] |= e; bad[1:] |= bad[:-1].copy(); bad[0] = bad[-1] = False
            if not bad.any(): break
            Q2 = P.copy(); Q2[1:-1] = (P[2:]+P[:-2])/2; P = np.where(bad[..., None], P*.4+Q2*.6, P)
        s.grid(P, np.stack(np.broadcast_arrays(u[:, None], y0+(H-y0)*v+0*u[:, None]), -1)/6, mat, None, dens=dens, **k); p = s.patches[-1]
        if (p['N'][:, :nv//2]*N[:, None]).sum() < 0: s.patches.pop(); s.grid(P[::-1], np.stack(np.broadcast_arrays(u[::-1, None], (y0+(H-y0)*v)[::-1]), -1)/6, mat, None, dens=dens, **k)
    def boulder(s, x, y, z, r, seed, sq=(1, .75, 1), mat='rock', dens=.8, seg=22, **k):
        a = np.linspace(0, 2*np.pi, seg+1)[:, None]; b = np.linspace(-np.pi/2, np.pi/2, seg//2+1)[None]; D = np.stack([np.cos(b)*np.cos(a), np.sin(b)*np.ones_like(a), np.cos(b)*np.sin(a)], -1); D[-1] = D[0]
        n = fbm(D*1.3+seed*7.1, 4, seed); st = D[..., 1]*2.6+n; f = st-np.floor(st); q = np.sign(D)*np.abs(D)**.82; P = A([x, y, z])+q*A(sq)*r*(1+.42*n+.07*ss(0, .3, f))[..., None]
        s.grid(P, np.stack(np.broadcast_arrays(a/(2*np.pi)*max(1, round(r*6.28/6)), P[..., 1]/6), -1), mat, ('out', (x, y, z)), closed=True, dens=dens, **k)

# ---------- 光テクスチャの詰め込み ----------
def pack_charts(patches, size, pad=3):
    """長方形の棚詰め。密度を二分探索で最大にする。戻り値：各パッチの uv1（0..1）と密度"""
    dims = []
    for p in patches:
        P = p['P']; du = np.linalg.norm(np.diff(P, axis=0), axis=-1).max(1); dv = np.linalg.norm(np.diff(P, axis=1), axis=-1).max(0)
        cu = np.concatenate([[0], np.cumsum(np.maximum(du, 1e-4))]); cv = np.concatenate([[0], np.cumsum(np.maximum(dv, 1e-4))]); dims.append((cu, cv, p['dens']))
    def place(k):
        R = []
        for i, (cu, cv, d) in enumerate(dims):
            w = max(2, int(np.ceil(cu[-1]*k*d)))+1; h = max(2, int(np.ceil(cv[-1]*k*d)))+1; rot = h > w
            if rot: w, h = h, w
            if w+2*pad > size: return None
            R.append((h, w, i, rot))
        R.sort(key=lambda r: (-r[0], -r[1])); out = {}; shelves = []; y = 0
        for h, w, i, rot in R:
            for sh in shelves:
                if sh[1]+w+2*pad <= size and h <= sh[2] and h > sh[2]*.0: out[i] = (sh[1]+pad, sh[0]+pad, w, h, rot); sh[1] += w+2*pad; break
            else:
                if y+h+2*pad > size: return None
                shelves.append([y, w+2*pad, h]); out[i] = (pad, y+pad, w, h, rot); y += h+2*pad
        return out
    lo, hi, best = .5, 200, None
    for _ in range(26):
        m = (lo+hi)/2; r = place(m)
        if r: lo = m; best = r
        else: hi = m
    for i, p in enumerate(patches):
        x, y, w, h, rot = best[i]; cu, cv, _ = dims[i]; a = cu/cu[-1]; b = cv/cv[-1]; AA, BB = np.meshgrid(a, b, indexing='ij')
        U, V = (BB, AA) if rot else (AA, BB); p['uv1'] = np.stack([(x+.5+U*(w-1))/size, (y+.5+V*(h-1))/size], -1)
    return lo

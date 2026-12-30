"""石と木の部品。hall.py と islands.py が使う"""
from lib import *

TRIM = dict(rope=(0.0, .07), balls=(.07, .17), roses=(.17, .32), vine=(.32, .5), ogee=(.5, .6), dentil=(.6, .7), plain=(.7, 1.0))
STONE = (1.0, .97, .92)
WOODCARVE = (.40, .235, .14)      # 彫り板を木の色に染める
WALNUT = (.92, .86, .80)
BRASS = (1.0, 1.0, 1.0)


def ring(r0, r1, y, mat_tile=2.4, n=96, a0=0.0, a1=TAU, rows=3, turns=None, vshift=0.0, y1=None):
    """水平の輪（上向き）"""
    A = np.linspace(a0, a1, n + 1); R = np.linspace(r0, r1, rows + 1)
    Y = np.linspace(y, y if y1 is None else y1, rows + 1)
    P = polar(A[:, None], R[None], Y[None])
    if turns is None: turns = max(1, round((r0 + r1) / 2 * abs(a1 - a0) / mat_tile))
    UV = np.stack(np.broadcast_arrays((A[:, None] - a0) / (a1 - a0) * turns, R[None] / mat_tile + vshift), -1)
    return grid(P, UV, flip=True)


def band(r0, y0, r1, y1, trim, n=96, a0=0.0, a1=TAU, inside=False, curve=0.0):
    """回り縁：断面が (r0,y0)→(r1,y1) の帯に、TRIM の 1 列を貼る"""
    lo, hi = TRIM[trim]; k = 5 if curve else 2
    t = np.linspace(0, 1, k); pr = np.stack([lerp(r0, r1, t) + curve * np.sin(t * np.pi), lerp(y0, y1, t)], 1)
    turns = max(1, round((r0 + r1) / 2 * abs(a1 - a0) / 2.0))
    return lathe(pr, n=n, a0=a0, a1=a1, uv=(turns, lerp(lo + .004, hi - .004, t)), flip=inside)


def outline(w2, sill, spring, n=20, base=None):
    """開口部の輪郭 (s, y) と外向きの向き。下端から時計回り"""
    a = np.linspace(np.pi, 0, n + 1)
    pts = [(-w2, sill)] + [(-w2, lerp(sill, spring, t)) for t in np.linspace(0, 1, 5)[1:-1]] + [(np.cos(q) * w2, spring + np.sin(q) * w2) for q in a] + [(w2, lerp(spring, sill, t)) for t in np.linspace(0, 1, 5)[1:-1]] + [(w2, sill)]
    pts = np.array(pts); nn = np.array([(-1, 0) if y <= spring + 1e-6 and x < 0 else (1, 0) if y <= spring + 1e-6 else (x / w2, (y - spring) / w2) for x, y in pts])
    return pts, nn


REF = 9.0
def onwall(ac, s, y, r):
    a = ac + np.asarray(s) / REF; return polar(a, r, y)


def wall_bay(ac, r, y0, y1, op=None, inside=True, tile=2.4, half=np.pi / 12 * REF, ny=6, u0=0.0):
    k = r / REF; out = []
    def g(S, Y):
        P = onwall(ac, S, Y, r); UV = np.stack([(S * k + u0) / tile, Y / tile], -1); return grid(P, UV, flip=inside)
    def rect(s0, s1, ya, yb, ns, nv):
        S, Y = np.meshgrid(np.linspace(s0, s1, ns + 1), np.linspace(ya, yb, nv + 1), indexing='ij'); return g(S, Y)
    if op is None: return [rect(-half, half, y0, y1, 8, ny)]
    w2, sill, spring = op
    out += [rect(-half, -w2, y0, y1, 3, ny), rect(w2, half, y0, y1, 3, ny)]
    if sill > y0 + 1e-6: out.append(rect(-w2, w2, y0, sill, 6, 2))
    s = np.cos(np.linspace(np.pi, 0, 21)) * w2; t = np.linspace(0, 1, 5)
    yb = spring + np.sqrt(np.maximum(w2 * w2 - s * s, 0)); S = np.repeat(s[:, None], 5, 1); Y = lerp(yb[:, None], y1, t[None])
    out.append(g(S, Y)); return out


def reveal(ac, op, r0, r1, tile=2.4, base=None):
    """開口部の厚み"""
    pts, _ = outline(*op); R = np.linspace(r0, r1, 4); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))])
    P = onwall(ac, pts[:, None, 0], pts[:, None, 1], R[None]); UV = np.stack(np.broadcast_arrays(L[:, None] / tile, R[None] / tile), -1)
    return grid(P, UV, flip=False)


def archivolt(ac, op, r, sgn, prof, trim, foot=0.0):
    """開口部を縁取る彫り。prof=[(外へ, 手前へ)]。sgn=-1 で内側の壁、+1 で外側"""
    pts, nn = outline(*op); lo, hi = TRIM[trim]; prof = np.array(prof, float)
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]); c = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(prof, axis=0), axis=1))]); c = c / c[-1]
    S = pts[:, None, 0] + nn[:, None, 0] * prof[None, :, 0]; Y = pts[:, None, 1] + nn[:, None, 1] * prof[None, :, 0]
    P = onwall(ac, S, Y, r + sgn * prof[None, :, 1]); n = max(1, round(L[-1] / 2.0))
    UV = np.stack(np.broadcast_arrays(L[:, None] / L[-1] * n, lerp(lo + .004, hi - .004, c)[None]), -1)
    g = grid(P, UV, flip=sgn > 0); rad = g.pos * np.array([1, 0, 1], np.float32); w = np.einsum('ij,ij->i', norm(rad), g.nrm).mean() * sgn
    if w < 0: g.tri = g.tri[:, ::-1].copy(); g.nrm = -g.nrm
    return g


def leaf_shape(w, h, curl, cup=.25, nu=4, nv=6):
    """柱頭の葉。根元が原点、+Y へ伸び +Z へ反る"""
    u = np.linspace(-1, 1, nu + 1); t = np.linspace(0, 1, nv + 1); U, T = np.meshgrid(u, t, indexing='ij')
    wid = w * (np.sin(np.pi * np.clip(T * .86 + .14, 0, 1)) ** .7) * (1 - .10 * np.abs(np.sin(T * np.pi * 3.5)))
    a = T ** 1.6 * curl; X = U * wid; Y = h * np.where(T < .6, T, .6 + .4 * np.sin((T - .6) / .4 * 1.2) / np.sin(1.2) * .8); Z = h * .42 * T ** 3 * curl + cup * wid * (1 - np.abs(U) ** 1.5) * .5
    return X, Y, Z


def column(h, r=.25, n=36, flutes=18, cap=.5, base=.3, mat_tint=STONE, simple=False):
    """基壇つきの溝彫り円柱と葉の柱頭。原点は床。simple は遠い上の階用"""
    ps = []; N = 16 if simple else 28
    b = r * 1.0
    prof = [(b * 1.62, 0), (b * 1.62, base * .30), (b * 1.60, base * .32)]
    ps += [('trim', lathe([(b * 1.62, 0), (b * 1.62, base * .34)], n=N, uv=(2, [.86, .90])))]
    ps += [('trim', lathe([(b * 1.62, base * .34), (b * 1.30, base * .36)], n=N, uv=(2, [.90, .92])))]
    t = np.linspace(-np.pi / 2, np.pi / 2, 7); ps.append(('trim', lathe(np.stack([b * 1.30 + np.cos(t) * base * .12, base * (.48 + .12 * np.sin(t))], 1), n=N, uv=(2, np.linspace(.72, .76, 7)))))
    ps.append(('trim', lathe([(b * 1.30, base * .60), (b * 1.13, base * .66), (b * 1.10, base * .74), (b * 1.16, base * .80)], n=N, uv=(2, np.linspace(.76, .80, 4)))))
    ps.append(('trim', lathe(np.stack([b * 1.12 + np.cos(t) * base * .07, base * (.86 + .07 * np.sin(t))], 1), n=N, uv=(2, np.linspace(.72, .76, 7)))))
    y0, y1 = base * .94, h - cap
    m = flutes * (2 if simple else 4); A = np.linspace(0, TAU, m + 1); Y = np.concatenate([[y0, y0 + .05], np.linspace(y0 + .12, y1 - .12, 3 if simple else 6), [y1 - .05, y1]])
    f = np.abs(np.sin(A * flutes / 2)) ** .7; fade = np.ones(len(Y)); fade[[0, 1, -1, -2]] = 0
    R = lerp(r, r * .86, ((Y - y0) / (y1 - y0)) ** 1.6)[None] * (1 - .075 * (1 - f)[:, None] * 0 - .085 * f[:, None] * fade[None])
    P = polar(A[:, None], R, Y[None]); ps.append(('trim', grid(P, np.stack(np.broadcast_arrays(A[:, None] / TAU * 1.0, .72 + .26 * ((Y[None] * .35) % 1.0) * 0 + np.linspace(.71, .99, len(Y))[None]), -1))))
    # 柱頭
    rt = r * .86; ps.append(('trim', lathe(np.stack([rt + np.cos(t) * .022, y1 + .02 + .022 * np.sin(t)], 1), n=N, uv=(2, np.linspace(.0, .07, 7)))))
    q = np.linspace(0, 1, 8); ps.append(('trim', lathe(np.stack([rt * (1.0 + .55 * q ** 2.6), y1 + .03 + (cap - .11) * q], 1), n=N, uv=(1, np.linspace(.72, .86, 8)))))
    lv = []
    for tier, (cnt, hh, ww, y, off, out) in enumerate([(8, cap * .46, r * .40, y1 + .035, 0, rt + .004), (8, cap * .76, r * .42, y1 + .04, .5, rt + .012)]):
        X, Yy, Z = leaf_shape(ww, hh, 1.0)
        g = grid(np.stack([X, Yy, Z], -1), np.stack([X * .3 + .5, .72 + .2 * Yy / hh], -1), flip=False)
        bk = g.copy(); bk.tri = bk.tri[:, ::-1]; bk.nrm = -bk.nrm; bk.pos = bk.pos - g.nrm * .004
        for i in range(cnt):
            for s in ((g,) if simple else (g, bk)): lv.append(s.copy().move(0, y, out).turn((i + off) / cnt * TAU))
    # 四隅の渦
    for i in range(4):
        a = np.linspace(0, TAU * 1.35, 16); rr = .052 * (1 - a / a[-1] * .8); c = np.stack([np.zeros_like(a), np.sin(a - .4) * rr, np.cos(a - .4) * rr], 1)
        stem = np.stack([np.zeros(8), np.linspace(-cap * .5, 0, 8), np.linspace(-.12, 0, 8) ** 1], 1)
        p = tube(np.concatenate([stem + c[0], c[1:]]), np.concatenate([np.linspace(.010, .017, 8), np.linspace(.017, .008, 15)]), n=5, uv=(.3, .1)); p.uv[:, 1] = p.uv[:, 1] % .2 + .74
        lv.append(p.move(0, h - .10, rt * 1.62 + .03).turn((i + .5) / 4 * TAU))
    ps.append(('trim', join(lv)))
    ab = rbox(rt * 3.0, .062, rt * 3.0, .012); ab.uv = ab.uv * .1 + np.array([0, .8]); ab.move(0, h - .031, 0); ps.append(('trim', ab))
    out = join([p for _, p in ps]); out.tint(mat_tint); return out


def baluster(h=.62, r=.055, n=8, lod=0):
    p = np.array([(1.0, 0), (1.0, .06), (.55, .09), (.50, .13), (.95, .30), (1.0, .38), (.80, .52), (.42, .72), (.40, .80), (.70, .84), (.70, .88), (.45, .90), (.95, .94), (.95, 1.0)])
    if lod: p = p[[1, 2, 4, 6, 8, 10, 12]]
    p = p * np.array([r, h]); g = lathe(p, n=6 if lod else n, uv=(.3, np.linspace(.72, .98, len(p)))); return g


def balustrade(sc, r, y, a0, a1, h=.72, step=.27, group=None, light='vl', lod=0, seg=.5):
    L = r * abs(a1 - a0); n = max(1, round(L / step)); A = (np.arange(n) + .5) / n * (a1 - a0) + a0
    b = baluster(h - .17, lod=lod); al = [b.copy().move(0, y + .08, r).turn(a) for a in A]; sc.add(join(al), 'trim', light, group)
    m = max(6, int(L / seg))
    for prof, vr in (([(-.10, 0), (-.10, .08), (-.085, .085), (.085, .085), (.10, .08), (.10, 0)], (.72, .80)), ([(-.09, h - .09), (-.115, h - .07), (-.115, h - .02), (-.09, h), (.09, h), (.115, h - .02), (.115, h - .07), (.09, h - .09), (-.09, h - .09)], (.80, .95))):
        P = polar(np.linspace(a0, a1, m + 1)[:, None], r + np.array(prof)[None, :, 0], y + np.array(prof)[None, :, 1])
        c = np.linspace(vr[0], vr[1], len(prof)); g = grid(P, np.stack(np.broadcast_arrays(np.linspace(0, L / 2, m + 1)[:, None], c[None]), -1), flip=False); pr = np.array(prof); orient(g, np.broadcast_to(polar(np.linspace(a0, a1, m + 1)[:, None], r + 0 * pr[None, :, 0], y + pr[:, 1].mean()), P.shape)); hard(g); sc.add(g, 'trim', light, group)


def hard(p, ang=40):
    """角度の大きい辺で頂点を割り、面の向きを立てる"""
    a, b, c = p.pos[p.tri[:, 0]], p.pos[p.tri[:, 1]], p.pos[p.tri[:, 2]]; fn = np.cross(b - a, c - a); fa = norm(fn)
    key = np.round(p.pos, 4); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel()
    corner = p.tri.ravel(); face = np.repeat(np.arange(len(p.tri)), 3); order = np.argsort(inv[corner], kind='stable'); cs = np.cos(np.radians(ang))
    N = np.zeros((len(corner), 3)); vid = inv[corner][order]; cut = np.flatnonzero(np.diff(vid)) + 1
    for g in np.split(order, cut):
        f = face[g]; M = fa[f] @ fa[f].T > cs; N[g] = M @ fn[f]
    N = norm(N); P = p.pos[corner]; UV = p.uv[corner]; C = p.col[corner]
    k = np.round(np.concatenate([P, N, UV], 1), 4); _, first, inv2 = np.unique(k, axis=0, return_index=True, return_inverse=True); inv2 = inv2.ravel()
    p.pos, p.nrm, p.uv, p.col, p.tri = P[first].astype(np.float32), N[first].astype(np.float32), UV[first].astype(np.float32), C[first], inv2.reshape(-1, 3).astype(np.int32)
    if p.anchor is not None: p.anchor = p.anchor[corner][first]
    p.luv = None; return p


def extrude(poly, d, b=.006, tile=1.6):
    """平面の輪郭 poly[(x,y)]（反時計回り）を厚み d で立体に。中心 z=0。凸でなくてもよい（耳切り）"""
    poly = np.asarray(poly, float); n = len(poly); T = earclip(poly); out = []
    c = poly.mean(0); e = np.roll(poly, -1, 0) - np.roll(poly, 1, 0); nn = norm(np.stack([e[:, 1], -e[:, 0]], 1)); inn = poly - nn * b
    for s in (1, -1):
        P = np.concatenate([inn, np.full((n, 1), s * d / 2)], 1); N = np.zeros((n, 3)); N[:, 2] = s
        out.append(Patch(P, N, inn / tile, T if s > 0 else T[:, ::-1]))
    q = np.concatenate([poly, poly[:1]]); qi = np.concatenate([inn, inn[:1]]); Z = [(qi, -d / 2), (q, -d / 2 + b), (q, d / 2 - b), (qi, d / 2)]
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))])
    P = np.stack([np.concatenate([a, np.full((n + 1, 1), z)], 1) for a, z in Z], 1); UV = np.stack(np.broadcast_arrays(L[:, None], np.array([0, b, d, d + b])[None]), -1) / tile
    g = grid(P, UV); out.append(hard(g, 50)); return join(out)


def earclip(P):
    n = len(P); idx = list(range(n)); T = []
    def cr(a, b, c): return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    guard = 0
    while len(idx) > 3 and guard < 5000:
        guard += 1; done = False
        for k in range(len(idx)):
            i, j, l = idx[k - 1], idx[k], idx[(k + 1) % len(idx)]
            if cr(P[i], P[j], P[l]) <= 1e-12: continue
            ok = True
            for m in idx:
                if m in (i, j, l): continue
                if cr(P[i], P[j], P[m]) >= 0 and cr(P[j], P[l], P[m]) >= 0 and cr(P[l], P[i], P[m]) >= 0: ok = False; break
            if ok: T.append((i, j, l)); idx.pop(k); done = True; break
        if not done: idx.pop(0)
    T.append(tuple(idx[:3])); return np.array(T)


# ---- 木 -----------------------------------------------------------------------------------------
def grow_tree(seed, trunk, r0, gens=3, spread=.7, up=.35, n0=6, length=2.6, leaf_every=.16, leaf_from=2, clear=None, bark_tile=(1.0, .45), flare=1.6, ratio=.62, ns=28, decay=None, bn=None):
    """trunk: 幹の道 (n,3)。戻り値 = (幹と枝の Patch, 葉の置き場 [(x,y,z, 向き, 大きさ)])"""
    r = np.random.default_rng(seed); parts, leaves, tips = [], [], []
    trunk = np.asarray(trunk, float); m = len(trunk); t = np.linspace(0, 1, m); dk = m * .55 if decay is None else decay
    rad = r0 * lerp(1, .42, t) * (1 + (flare - 1) * np.exp(-t * dk))
    # 幹：根張りの凹凸をつける
    a = np.linspace(0, TAU, ns + 1); P = np.zeros((ns + 1, m, 3)); T = norm(np.gradient(trunk, axis=0)); S = norm(np.cross(T, [0, 0, 1.0])); U = np.cross(S, T)
    lob = 1 + .22 * np.exp(-t * dk * .9)[None] * np.cos(a * 5 + seed)[:, None] + .05 * np.cos(a * 3 + 1)[:, None] + .04 * np.sin(a[:, None] * 2 + t[None] * 6)
    lob[-1] = lob[0]
    P = trunk[None] + (S[None] * np.cos(a)[:, None, None] + U[None] * np.sin(a)[:, None, None]) * (rad[None] * lob)[..., None]
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(trunk, axis=0), axis=1))])
    g = grid(P, np.stack(np.broadcast_arrays(a[:, None] / TAU * max(1, round(TAU * r0 / bark_tile[0] * .9)), L[None] * bark_tile[1]), -1), flip=True); parts.append(g)
    def branch(p, d, rad, ln, gen):
        k = 7 if gen < 3 else 5; pts = [p]; dd = d.copy(); w = norm(r.normal(size=3))
        for i in range(k):
            dd = norm(dd + w * .16 * r.uniform(.3, 1) + np.array([0, up * .16 * (1.2 if gen > 1 else .8), 0]) + r.normal(size=3) * .07)
            q = pts[-1] + dd * ln / k
            if clear is not None: q = clear(q)
            pts.append(q)
        pts = np.array(pts); R = np.linspace(rad, rad * .42, k + 1); parts.append(tube(pts, R, n=max(5, 9 - gen * 2 + (1 if gen < 2 else 0)), uv=(max(1, round(TAU * rad / .5)), bark_tile[1])))
        if gen >= leaf_from:
            for q in np.arange(ln * (.15 if gen > leaf_from else .45), ln, leaf_every):
                i = min(k - 1, int(q / ln * k)); f = q / ln * k - i; c = lerp(pts[i], pts[i + 1], f); out = norm(r.normal(size=3) + np.array([0, .5, 0])); leaves.append((*c, *out, r.uniform(.8, 1.25)))
        tips.append(pts[-1])
        if gen < gens:
            for j in range(r.integers(2, 4) + (1 if gen == 1 else 0)):
                i = r.integers(max(1, k // 3), k + 1); ax = norm(np.cross(dd, r.normal(size=3))); nd = norm(rot_axis(norm(pts[i] - pts[i - 1])[None], ax, r.uniform(.45, 1.0) * (.8 + spread * .4))[0] + np.array([0, .12, 0])); branch(pts[i], nd, R[i] * .72, ln * r.uniform(.52, .74), gen + 1)
    for i in range(n0):
        f = lerp(.55, 1.0, (i + r.uniform(0, .6)) / n0); k = min(m - 1, int(f * (m - 1))); a0 = i * 2.39996 + r.uniform(-.3, .3)
        d = norm(np.array([np.sin(a0), up + (1 - spread) * .8 + .5 * (f - .5), np.cos(a0)])); branch(trunk[k], d, rad[k] * ratio, length * lerp(1.15, .75, (f - .55) / .45) * r.uniform(.85, 1.1), 1)
    return parts, np.array(leaves), np.array(tips)

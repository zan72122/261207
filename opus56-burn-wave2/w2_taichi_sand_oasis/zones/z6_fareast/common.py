"""遠い東の共通部品: 板・棒・綱・はしご・吹きだまり・小物・山羊・紅鶴・貝の石"""
import math, numpy as np, core.kit as K, core.folk as F
from core.kit import Mesh, join, box, cyl, tube, lathe, extrude, rock
def slab(P, t, mat='wood', T=0.):
    """曲面 P[n,m,3] に厚み t を持たせた閉じた板"""
    P = np.asarray(P, float); n = np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1)); n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9; A, B = P + n * t / 2, P - n * t / 2; a, b = P.shape[:2]; I = np.arange(a * b).reshape(a, b); e = np.concatenate([I[:-1, 0], I[-1, :-1], I[1:, -1][::-1], I[0, 1:][::-1]]); e2 = np.roll(e, -1)
    r = K.quads(np.concatenate([A.reshape(-1, 3), B.reshape(-1, 3)]), np.stack([e, e2, e2 + a * b, e + a * b], -1), names=[mat]); return (K.grid(A, mat=mat) + K.grid(B, flip=True, mat=mat) + r).tint(T)
def bar(a, b, w, h=None, mat='wood', T=0.):
    """2点を結ぶ角材"""
    a, b = np.asarray(a, float), np.asarray(b, float); d = b - a; L = np.linalg.norm(d); d = d / max(L, 1e-9); u = np.cross(d, [0, 0, 1.]) if abs(d[2]) < .95 else np.array([1., 0, 0]); u /= np.linalg.norm(u); v = np.cross(u, d); h = w if h is None else h; m = box(w, h, L, mat=mat); m.P = (a + m.P[:, :1] * u + m.P[:, 1:2] * -v + m.P[:, 2:] * d).astype(np.float32); 
    q = m.P[m.F]; vol = np.einsum('ij,ij->i', q[:, 0] - a, np.cross(q[:, 1] - a, q[:, 2] - a)).sum()
    if vol < 0: m.F = m.F[:, ::-1]
    return m.tint(T)
def rope(a, b, sag=.0, r=.03, n=8, mat='rope', k=5):
    t = np.linspace(0, 1, n)[:, None]; c = np.asarray(a, float) * (1 - t) + np.asarray(b, float) * t; c[:, 2] -= sag * 4 * (t[:, 0] * (1 - t[:, 0])); return tube(c, r, k, mat)
def ladder(a, b, w=.6, step=.38, mat='wood', side=(1, 0, 0), r=.045, soft=0.):
    """はしご（soft>0 で縄ばしご）"""
    a, b, s = np.asarray(a, float), np.asarray(b, float), np.asarray(side, float); s /= np.linalg.norm(s); L = np.linalg.norm(b - a); o = [rope(a + s * q * w / 2, b + s * q * w / 2, soft, r, 9 if soft else 2, 'rope' if soft else mat, 4) for q in (-1, 1)]; k = max(2, int(L / step))
    for i in range(1, k): t = i / k; p = a + (b - a) * t - np.array([0, 0, soft * 4 * t * (1 - t)]); o.append(bar(p - s * w * .56, p + s * w * .56, r * 1.3, mat=mat))
    return join(o)
def decim(m, cell):
    """格子でまとめる軽量化（遠景用）。cell は数か z→数 の関数"""
    c = np.asarray(cell(m.P[:, 2]) if callable(cell) else np.full(len(m.P), cell)); q = np.c_[np.round(m.P / c[:, None]).astype(np.int64), np.round(c * 1e4).astype(np.int64)]; _, idx, inv = np.unique(q, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); n = len(idx); P = np.stack([np.bincount(inv, m.P[:, k], n) for k in range(3)], -1) / np.bincount(inv, minlength=n)[:, None]; f = inv[m.F]; k = (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 2] != f[:, 0]); return Mesh(P, f[k], m.M[k], m.names, m.T[idx])
def person(*a, **k): return decim(F.person(*a, res=.04, **k), lambda z: np.where(z > 1.30, .017, .036))
def camel(pose='walk', seed=0, **k): return decim(F.camel(pose, seed, res=.075, **k), .06)
def jitter(m, amp, scale, seed=0): return K.wobble(m, amp, scale, seed)
# ---- 小物 ----
def barrel(h=1.0, seed=0, broken=False):
    r = np.random.default_rng(seed); o = []; n = 14; R = lambda z: h * (.34 + .075 * np.sin(np.pi * z))
    for k in range(n):
        if broken and r.random() < .38: continue
        a = np.linspace(k, k + .93, 3) * 2 * np.pi / n; z = np.linspace(0, 1 if not broken else r.uniform(.55, 1), 6); o.append(slab(np.stack([R(z)[:, None] * np.cos(a), R(z)[:, None] * np.sin(a), np.repeat(z[:, None] * h, 3, 1)], -1), .045 * h, 'wood', r.uniform(-.25, .25)))
    for z in (.1, .32, .68, .9): q = R(z) + .025 * h; o.append(lathe([(q - .01, z * h - .035), (q + .015, z * h - .035), (q + .015, z * h + .035), (q - .01, z * h + .035)], 18, 'iron'))
    return join(o + [cyl(R(.0) * .97, .05 * h, 14, mat='wood', z=.05 * h)] + ([] if broken else [cyl(R(1.) * .97, .05 * h, 14, mat='wood_pale', z=.90 * h)]))
def crate(s=1., seed=0, fill=None):
    r = np.random.default_rng(seed); o = [box(s * .92, s * .92, s * .1, mat='wood', z=.0)]; 
    for k in range(4):
        for j in range(4): o.append(box(s, .05, s * .20, .008, 'wood').move(0, -s * .47, j * s * .235).rot('z', 90 * k).tint(r.uniform(-.25, .25)))
        o.append(box(.10, .10, s * .95, mat='wood_dark').move(-s * .43, -s * .43, 0).rot('z', 90 * k))
    o.append(box(s * .9, s * .9, s * .02, mat='shade', z=s * .5) if fill else box(s * .98, s * .98, .05, mat='wood_pale', z=s * .92))
    if fill:
        for k in range(26): o.append(rock(s * .09, k % 5, 1, .1, 1., fill).move(*(r.uniform(-.36, .36, 2) * s), s * (.70 + r.uniform(0, .1))))
    return join(o)
def basket(r=.35, seed=0, fill='dates'):
    g = np.random.default_rng(seed); o = [lathe([(1e-3, 0), (r * .75, 0), (r, r * .9), (r * 1.06, r * .95), (r * .93, r * .95), (r * .72, r * .12), (1e-3, r * .12)], 16, 'rope', ribs=16, rib=.05)]
    if fill: o.append(K.dome(r * .92, 'flat', n=14, rings=6, mat=fill).move(0, 0, r * .72)); o += [rock(r * .17, k % 4, 1, .1, 1., fill).move(*(g.normal(0, .3, 2) * r), r * (1.02 + g.uniform(-.05, .18))) for k in range(12)]
    return join(o)
def flames(r=1., h=3., seed=0, n=7, fat=.34):
    """炎: のろしの塔と同じ、ねじれながら先の割れる舌の束"""
    g = np.random.default_rng(seed); o = []; t = np.linspace(0, 1, 7)
    for i in range(n):
        a = i * 2.4 + g.uniform(-.3, .3); q = r * .78 * math.sqrt(i / n); H = h * (1.12 - .72 * i / n) * g.uniform(.85, 1.1); s = g.uniform(.05, .10) * h; ph = g.uniform(0, 6); c = np.stack([q * math.cos(a) * (1 - .35 * t) + s * t ** 1.5 * np.sin(t * 5 + ph) + .10 * h * t ** 2, q * math.sin(a) * (1 - .35 * t) + s * t ** 1.5 * np.cos(t * 4.3 + ph), H * t], -1); w = r * (fat - .10 * i / n) * np.clip(t * 5 + .45, 0, 1) * (1 - t) ** .85 + .004; o.append(tube(c, w, 7, 'flame'))
        if i % 3 == 0: c2 = c[3:] + np.outer(np.linspace(0, 1, 4) ** 1.2, [.22 * h * math.cos(a + 1), .22 * h * math.sin(a + 1), -.04 * h]); o.append(tube(c2, w[3:] * np.linspace(.9, .4, 4), 5, 'flame'))
    return join(o)
def brazier(h=1.4, s=1.):
    o = [K.column(h, .14, 'rock_pale', 10), lathe([(.02, h), (.30, h + .05), (.46, h + .32), (.50, h + .34), (.42, h + .34), (.02, h + .16)], 14, 'copper')]; g = np.random.default_rng(3)
    o += [bar([.3 * math.cos(a), .3 * math.sin(a), h + .24], [-.22 * math.cos(a), -.22 * math.sin(a), h + .36], .09, mat='wood_dark') for a in (.4, 1.5, 2.6)] + [flames(.42, .95, 3).move(0, 0, h + .24)]; return join(o).scale(s)
def lamp_post(h=3.4, glow=.8):
    return cyl(.10, h, 8, .07, 'wood_dark', z=-.8 * 0) + bar([0, 0, h - .3], [.9, 0, h], .09, mat='wood_dark') + bar([0, 0, h - 1.0], [.6, 0, h - .1], .07, mat='wood_dark') + K.lantern(glow, 'copper').move(.85, 0, h - glow * 1.12) + rock(.28, 5, 1).move(0, 0, 0)
def laundry(L=6., n=5, seed=0, h=2.6):
    r = np.random.default_rng(seed); o = [cyl(.07, h + .8, 7, .05, 'wood', z=-.6).move(s * L / 2, 0, 0) for s in (-1, 1)] + [rope([-L / 2, 0, h], [L / 2, 0, h], .18, .018, 9, k=4)]; c = ['cloth_red', 'cloth_cream', 'cloth_teal', 'cloth_saffron', 'cloth_rose', 'cloth_violet', 'cloth_stripe', 'cloth_cream']
    for k in range(n): x = -L / 2 + L * (k + .6) / (n + .2); o.append(decim(K.cloth('curtain', L / n * .62, .8, r.uniform(1.0, 1.7), c[(k + seed) % 8], var=k % 3), .10).move(x, 0, h - .16 * (1 - (2 * x / L) ** 2) - .02))
    return join(o)
def pots(n=4, seed=0):
    r = np.random.default_rng(seed); o = []
    for k in range(n): s = r.uniform(.45, .95); a = r.uniform(0, 6.28); d = .55 * math.sqrt(k); m = K.pot(s, seed * 7 + k, r.choice(['terracotta', 'terracotta', 'ceramic_blue', 'ceramic_cream']), 14); o.append((m if r.random() > .2 else m.rot('x', 82).move(0, 0, s * .36)).move(d * math.cos(a), d * math.sin(a), 0))
    return join(o)
def sacks(n=5, seed=0, mat='rope'):
    r = np.random.default_rng(seed); o = []
    for k in range(n): m = lathe(K.spline([(1e-3, 0), (.30, .02), (.36, .22), (.30, .46), (.10, .58), (.15, .68), (1e-3, .66)], 12), 12, mat).tint(r.uniform(-.2, .2)); o.append(m.rot('x', r.uniform(-10, 10)).move((k % 3) * .66 - .6 + r.normal(0, .05), (k // 3) * .6 + r.normal(0, .05), -.03 if k < 4 else -.03))
    return join(o)
def goat(seed=0, graze=False, mat='fur_white'):
    r = np.random.default_rng(seed); z = .62; hd = np.array([0, -.62, .42 if graze else 1.02]); b = [('ell', (0, 0, z), (.19, .40, .21)), ('cap', (0, -.30, z + .08), hd + [0, .08, .02], .11, .075), ('ell', hd + [0, -.05, 0], (.065, .13, .075)), ('cap', hd + [0, -.13, -.03], hd + [0, -.19, -.05], .045, .035), ('cap', (0, .38, z + .10), (0, .50, z + .20), .04, .02), ('cap', hd + [0, -.13, -.07], hd + [0, -.13, -.17], .025, .01)]
    for sx in (-1, 1):
        b += [('cap', hd + [sx * .05, .02, .03], hd + [sx * .15, .05, -.01], .025, .018)]
        for y in (-.26, .28): b += [('cap', (sx * .10, y, z - .08), (sx * .11, y + r.uniform(-.08, .08), .03), .06, .035)]
    m = decim(F.blob(b, .05, .045, mat), .035)
    for sx in (-1, 1): m = m + tube([hd + [sx * .035, .02, .06], hd + [sx * .05, .10, .19], hd + [sx * .07, .22, .22]], [.022, .017, .006], 5, 'rock_pale')
    return m
def flamingo(seed=0, feed=False):
    """浅い塩湖の紅鶴"""
    z = .95; hd = np.array([.0, -.42, 1.62]) if not feed else np.array([0, -.62, .16]); nk = K.spline([(0, -.22, z + .06), (0, -.44, z + .16), (0, -.30, z + .42), (0, -.34, z + .66), hd] if not feed else [(0, -.22, z + .06), (0, -.46, z + .10), (0, -.60, z - .20), (0, -.66, .5), hd], 12)
    b = [('ell', (0, 0, z), (.15, .29, .15)), ('cap', (0, .2, z + .02), (0, .42, z - .04), .08, .02), ('ell', hd, (.045, .07, .045))] + [('cap', nk[i], nk[i + 1], .034, .034) for i in range(11)]
    return decim(F.blob(b, .03, .03, 'flower_pink'), .025) + tube([hd + [0, -.05, 0], hd + [0, -.13, -.02], hd + [0, -.16, -.08]], [.024, .02, .008], 6, 'hair_dark') + tube([(.05, 0, z - .1), (.05, .02, .5), (.05, 0, -.08)], .012, 5, 'cloth_rose') + tube([(-.05, .03, z - .1), (-.05, .09, .5), (-.05, .02, -.08)], .012, 5, 'cloth_rose')
def ammonite(R=1., turns=2.6, seed=0, mat='rock_pale'):
    """渦巻き貝の石。半分砂に埋めて立てる"""
    n = int(turns * 40); a = np.linspace(0, turns * 2 * np.pi, n); r = R * np.exp(-(turns * 2 * np.pi - a) * .165); w = r * .36 * (1 + .10 * (np.sin(a * 11) > 0)); c = np.stack([(r - w * .6) * np.cos(a), np.zeros(n), (r - w * .6) * np.sin(a)], -1); return tube(c, np.maximum(w, .01), 12, mat, squash=.85)
def scallop(R=.5, mat='rock_pale'):
    """扇形の貝の石"""
    a = np.linspace(-1.15, 1.15, 57); s = np.linspace(.04, 1, 12); q = s[:, None]; w = 1 + .06 * np.cos(a * 24)[None]; h = .34 * np.sin(np.pi * np.clip(q, 0, 1) * .62) * np.cos(a * .95)[None] ** .6 + .05 * q * np.cos(a * 24)[None]; return slab(np.stack([R * q * np.sin(a) * w, R * h, R * q * np.cos(a) * w], -1), .05 * R, mat) + box(R * .5, R * .16, R * .16, .03, mat).move(0, 0, -.05 * R)
def cairn(h=1.6, seed=0, flag=None):
    r = np.random.default_rng(seed); o = []; z = 0.; k = 0
    while z < h: s = (.62 - .40 * z / h) * h * .62; t = s * .52; o.append(rock(s, seed * 9 + k, 1, .3, .42, 'rock_pale' if k % 3 else 'rock').rot('z', r.uniform(0, 360)).move(r.normal(0, .03), r.normal(0, .03), z + t * .35)); z += t * .72; k += 1
    if flag: o += [cyl(.045, h * 1.5, 6, .03, 'wood', z=h * .3), decim(K.cloth('flag', 1.3, .8, .7, flag), .05).rot('z', 196).move(0, 0, h * 1.8 - .8)]
    return join(o)
def fire(seed=0):
    """たき火の跡と残り火"""
    r = np.random.default_rng(seed); o = [rock(.17, k, 1, .3, .8).move(.62 * math.cos(k * .7), .62 * math.sin(k * .7), .04) for k in range(9)] + [lathe([(1e-3, .05), (.30, .06), (.55, .0), (.75, -.03)], 14, 'shade')]
    o += [bar([.4 * math.cos(a), .4 * math.sin(a), .04], [-.08 * math.cos(a), -.08 * math.sin(a), .28], .08, mat='wood_dark') for a in np.arange(5) * 1.26]; o.append(flames(.17, .60, seed + 5, 7, .62).move(0, 0, .03)); o += [bar([s * .75, 0, 0], [s * .1, 0, 1.25], .05, mat='wood_dark') for s in (-1, 1)] + [K.pot(.42, 3, 'copper', 12).move(0, 0, .52), rope([0, 0, 1.2], [0, 0, .9], 0, .012, 3)]; return join(o)
def footprints(n=6, seed=0, step=.62, big=1.):
    """足跡の列（へこみの縁の盛り上がりと暗い底）。+y へ進む"""
    r = np.random.default_rng(seed); o = []
    for k in range(n): x, y = (.13 if k % 2 else -.13) * big + r.normal(0, .02), (k - n / 2) * step * big; o.append((lathe([(.055, .0), (.10, .035), (.15, .03), (.22, -.02)], 10, 'sand_pile').scale(.9, 1.5, 1) + lathe([(1e-3, -.0), (.10, .012)], 10, 'sand_pile').scale(.9, 1.5, 1).tint(-1.0)).scale(big).move(x, y, 0))
    return join(o)
def rubble(n=9, R=2., seed=0, s=.4, mats=('rock', 'rock_pale')):
    r = np.random.default_rng(seed); return join([rock(s * r.uniform(.3, 1.2), seed * 31 + k, 1 if s < 1.5 else 2, .4, .75, mats[k % len(mats)]).rot('z', r.uniform(0, 360)).move(*(r.normal(0, .42, 2) * R), 0) for k in range(n)])
def drift(Z, x, y, yaw, L, W, H, step, bump=None, z0=None, mat='sand_pile', skirt=.12):
    """地面に沿う砂の吹きだまり。局所 +x が風下。bump(u,v)->0..1（u,v は -1..1）。原点 (x,y,z0) の局所メッシュを返す"""
    z0 = float(Z.h(x, y)) if z0 is None else z0; a = math.radians(yaw); u = np.linspace(-1, 1, max(6, int(2 * L / step))); v = np.linspace(-1, 1, max(6, int(2 * W / step))); U, V = np.meshgrid(u, v, indexing='ij'); X, Y = U * L, V * W; wx = x + X * math.cos(a) - Y * math.sin(a); wy = y + X * math.sin(a) + Y * math.cos(a)
    q = np.clip(1 - U * U - V * V, 0, 1); b = bump(U, V) if bump else q ** 1.3 * (1 + .25 * np.sin(U * 5 + V * 3)); return K.grid(np.stack([X, Y, Z.h(wx, wy) - z0 + b * H - skirt - .25 * (q <= 0)], -1), mat=mat)
def ribbon(Z, pts, prof, x0, y0, z0, mat='sand_pile', T=None):
    """地面に沿う帯（轍・道・水路）。prof=[(横,高さ)]。局所原点 (x0,y0,z0)"""
    c = np.asarray(pts, float); t = np.gradient(c, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9; n = np.stack([t[:, 1], -t[:, 0]], -1); q = np.asarray(prof, float); P = c[:, None] + n[:, None] * q[None, :, :1]; z = Z.h(P[..., 0], P[..., 1]) + q[None, :, 1]; m = K.grid(np.stack([P[..., 0] - x0, P[..., 1] - y0, z - z0], -1), mat=mat, flip=True)
    f = m.P[m.F]; 
    if np.cross(f[:, 1] - f[:, 0], f[:, 2] - f[:, 0])[:, 2].mean() < 0: m.F = m.F[:, ::-1]
    if T is not None: m.T = np.tile(np.asarray(T, np.float32), len(c))
    return m
def resample(p, step):
    p = np.asarray(p, float); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; t = np.linspace(0, s[-1], max(2, int(s[-1] / step) + 1)); return np.stack([np.interp(t, s, p[:, k]) for k in range(p.shape[1])], -1)
def sheep(seed=0, graze=False):
    """羊: もこもこの胴、黒っぽい顔と脚"""
    r = np.random.default_rng(seed); z = .60; hd = np.array([0, -.60, .34 if graze else .86]); w = [('ell', (0, 0, z), (.27, .45, .27)), ('ell', (0, -.34, z + .10), (.19, .20, .20)), ('ell', (0, .40, z + .02), (.10, .10, .13)), ('ell', hd + [0, .05, .10], (.10, .09, .07))]
    m = decim(F.blob(w, .07, .05, 'fur_white', lambda P, d: d + .022 * np.sin(P[..., 0] * 34) * np.sin(P[..., 1] * 31 + 1) * np.sin(P[..., 2] * 33)), .04); b = [('cap', (0, -.36, z + .08), hd, .10, .075), ('ell', hd + [0, -.06, -.02], (.075, .13, .085))] + [('cap', hd + [s * .06, .02, .03], hd + [s * .18, .05, -.02], .03, .02) for s in (-1, 1)]
    for sx in (-1, 1): b += [('cap', (sx * .13, y, z - .14), (sx * .13, y + r.uniform(-.06, .06), .03), .055, .04) for y in (-.26, .28)]
    return m + decim(F.blob(b, .03, .045, 'fur_dark'), .035)
def deadtree(h=4.5, seed=0):
    """枯れ木: ねじれた幹から枝分かれを3段。葉は無い"""
    r = np.random.default_rng(seed); o = []
    def grow(p, d, L, w, k):
        n = 5; q = [np.array(p, float)]
        for _ in range(n): d = d + r.normal(0, .16, 3) + [0, 0, .03]; d /= np.linalg.norm(d); q.append(q[-1] + d * L / n)
        o.append(tube(np.array(q), np.linspace(w, w * .55, n + 1), [8, 6, 5, 4][min(3 - k, 3)] if k else 4, 'palm_dry', caps=False).tint(-.35 + r.uniform(-.1, .1)))
        if k:
            for j in range(int(r.integers(2, 4))): a, e = r.uniform(0, 6.28), r.uniform(.5, 1.1); t = np.array([math.cos(a) * math.sin(e), math.sin(a) * math.sin(e), math.cos(e)]); grow(q[-1 - int(r.integers(0, 2))], d * .55 + t * .75, L * r.uniform(.55, .8), w * .55, k - 1)
    grow([0, 0, -.5], np.array([r.uniform(-.25, .25), r.uniform(-.25, .25), 1.]), h * .48, h * .045, 3); o += [tube(np.array([[0, 0, .12], [.5 * math.cos(a), .5 * math.sin(a), .03], [1.0 * math.cos(a + .3), 1.0 * math.sin(a + .3), -.14]]) * h / 4.5, np.array([.12, .07, .03]) * h / 4.5, 5, 'palm_dry').tint(-.35) for a in np.arange(5) * 1.26 + .4]; return join(o)

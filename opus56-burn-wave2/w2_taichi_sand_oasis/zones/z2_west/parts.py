"""西の岸と野営地の形。石積み・水車・水道・天幕・道具・獣。どれも規則と乱数から起こす立体"""
import numpy as np, math
import core.kit as K, core.folk as F
from core.kit import Mesh, join, box, cyl, lathe, tube, sweep, grid, extrude, rock
from core.folk import blob
rng = np.random.default_rng
def _tmpl():
    from scipy.spatial import ConvexHull
    S, A = [], []
    for a in range(3):
        for s in (-1, 1):
            for u in (-1, 1):
                for v in (-1, 1): q = [0, 0, 0]; q[a] = s; q[(a + 1) % 3] = u; q[(a + 2) % 3] = v; S.append(q); A.append(np.eye(3)[a])
    S, A = np.array(S, float), np.array(A); P = S * (.5 - .1 * (1 - A)); f = ConvexHull(P).simplices; v = P[f]; n = np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0]); flip = (n * v.mean(1)).sum(1) < 0; f[flip] = f[flip][:, ::-1]; return S, A, f.astype(np.int32)
_T = _tmpl()
def rotz(a): c, s, o, i = np.cos(a), np.sin(a), 0 * np.asarray(a), 0 * np.asarray(a) + 1; return np.stack([np.stack([c, -s, o], -1), np.stack([s, c, o], -1), np.stack([o, o, i], -1)], -2)
def blocks(C, S, R=None, seed=0, jit=.035, ch=.13, mat='rock_pale', tv=.16):
    """面取りした石・煉瓦をまとめて置く。C 中心(n,3) S 寸法(n,3) R 向き(n,3,3)。1個44三角形、角と寸法は1個ずつ違う"""
    C = np.asarray(C, float).reshape(-1, 3); n = len(C)
    if not n: return Mesh()
    r = rng(seed); S = np.broadcast_to(np.asarray(S, float), (n, 3)); sg, A, f = _T; e = np.minimum(S.min(1) * ch, .05)[:, None, None]; P = sg[None] * (S[:, None] / 2 - e * (1 - A)[None]) + r.normal(0, 1, (n, 24, 3)) * (S.min(1) * jit)[:, None, None]; P = P if R is None else np.einsum('nij,nkj->nki', R, P); P = P + C[:, None]
    return Mesh(P.reshape(-1, 3), (f[None] + (np.arange(n) * 24)[:, None, None]).reshape(-1, 3), names=[mat], T=np.repeat(r.normal(0, tv, n), 24))
def arclen(p): p = np.asarray(p, float); return np.r_[0, np.cumsum(np.linalg.norm(np.diff(p[:, :2], axis=0), axis=1))]
def resample(p, d): p = np.asarray(p, float); s = arclen(p); q = np.linspace(0, s[-1], max(2, int(s[-1] / d) + 1)); return np.stack([np.interp(q, s, p[:, k]) for k in range(p.shape[1])], -1)
def masonry(path, base, top, t=.5, course=.28, L=.55, seed=0, mat='rock', follow=False, miss=0., batter=0., deep=.4, jit=.035, tv=.16):
    """経路に沿う石積み。base(x,y)=地面 top(s,x,y)=天端 z。follow: 段を地面に沿わせる（空積みの畑の囲い）。miss: 欠けた石の割合"""
    r = rng(seed); p = np.asarray(path, float); s = arclen(p); tot = s[-1]; q = np.linspace(0, tot, 200); X, Y = np.interp(q, s, p[:, 0]), np.interp(q, s, p[:, 1]); B = np.asarray(base(X, Y), float) + 0 * X; H = np.asarray(top(q, X, Y), float) + 0 * X; dx, dy = np.gradient(X, q), np.gradient(Y, q); C, S, A = [], [], []
    zlo, zhi = (B.min(), H.max()) if not follow else (0., (H - B).max()); n0 = int(deep / course) + 1
    for k in range(-n0, int(math.ceil((zhi - zlo) / course)) + 1):
        z = zlo + k * course; c = np.cumsum(r.uniform(.65, 1.4, int(tot / L * 1.6) + 4) * L) - r.uniform(0, L) - L; a, b = np.clip(c[:-1], 0, tot), np.clip(c[1:], 0, tot); ok = b - a > .12 * L; a, b = a[ok], b[ok]; m = (a + b) / 2; g = np.interp(m, q, B); h = np.interp(m, q, H); zz = z + g if follow else np.full(len(m), z); ok = (zz + course * .55 < h) & (zz + course > g - deep) & (r.random(len(m)) >= miss * (zz > g)); m, a, b, zz, g = m[ok], a[ok], b[ok], zz[ok], g[ok]
        C.append(np.stack([np.interp(m, q, X), np.interp(m, q, Y), zz + course / 2], -1)); tt = t - 2 * batter * np.maximum(zz - g, 0); S.append(np.stack([(b - a) * 1.01, tt * r.uniform(.94, 1.06, len(m)), np.full(len(m), course * 1.01)], -1)); A.append(np.arctan2(np.interp(m, q, dy), np.interp(m, q, dx)))
    return blocks(np.concatenate(C), np.concatenate(S), rotz(np.concatenate(A)), seed + 1, jit=jit, mat=mat, tv=tv)
def facing(w, h, holes=(), course=.30, L=.6, t=.07, seed=0, mat='rock_pale', keep=None):
    """平らな壁（xz、外は -y）に貼る切石の層。holes=[(x中心, 下端z, 幅, 高さ, kind)] に掛かる石は省く。keep(x,z)->bool"""
    r = rng(seed); C, S = [], []
    for k in range(int(h / course)):
        z = k * course; c = np.cumsum(r.uniform(.6, 1.4, int(w / L * 1.8) + 4) * L) - r.uniform(0, L) - L - w / 2; a, b = np.clip(c[:-1], -w / 2, w / 2), np.clip(c[1:], -w / 2, w / 2); ok = b - a > .1 * L; a, b = a[ok], b[ok]; m = np.ones(len(a), bool)
        for hx, hz, hw, hh, kind in holes:
            o = K.arch_outline(hw, hh, kind, 12) + [hx, hz]
            for u in (a + .03, (a + b) / 2, b - .03):
                for v in (z + .04, z + course - .04): m &= ~K.inside(o, np.c_[u, np.full(len(u), v)])
        if keep is not None: m &= keep((a + b) / 2, np.full(len(a), z + course / 2))
        a, b = a[m], b[m]; C.append(np.stack([(a + b) / 2, np.full(len(a), -t / 2 + .02), np.full(len(a), z + course / 2)], -1)); S.append(np.stack([b - a, t * r.uniform(.8, 1.35, len(a)), np.full(len(a), course)], -1))
    return blocks(np.concatenate(C), np.concatenate(S), None, seed, jit=.05, mat=mat)
def voussoirs(w, h, kind='arch', d=.32, t=.12, seed=0, mat='rock_pale', n=15):
    """アーチの迫石（xz、外は -y）"""
    o = K.arch_outline(w, h, kind, 24)[1:]; o = np.concatenate([o[1:], K.arch_outline(w, h, kind, 24)[:1]]); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(o, axis=0), axis=1))]; ys = max(h - w / 2 * 1.0, 0); q = np.linspace(0, s[-1], n * 4); X, Z = np.interp(q, s, o[:, 0]), np.interp(q, s, o[:, 1]); k = Z > ys - .3; X, Z, q = X[k], Z[k], q[k]; m = np.linspace(q[0], q[-1], n + 1); c = (m[:-1] + m[1:]) / 2; tx, tz = np.gradient(X, q), np.gradient(Z, q); x, z, a, b = [np.interp(c, q, v) for v in (X, Z, tx, tz)]; g = np.hypot(a, b); a, b = a / g, b / g; O = 0 * a
    R = np.stack([np.stack([a, O, b], -1), np.stack([O, O + 1, O], -1), np.stack([b, O, -a], -1)], -1)  # 列: 接線, y, 外向き
    return blocks(np.stack([x + b * d * .5, O - t / 2 + .03, z - a * d * .5], -1), np.c_[np.full(n, (m[1] - m[0]) * 1.04), np.full(n, t), d * rng(seed).uniform(.9, 1.12, n)], R, seed, mat=mat, tv=.12)
def beam(a, b, w=.12, h=None, mat='wood', bevel=.012):
    """2点を結ぶ角材"""
    a, b = np.asarray(a, float), np.asarray(b, float); d = b - a; L = np.linalg.norm(d); t = d / L; u = np.cross([0, 0, 1.], t); u = np.array([1., 0, 0]) if np.linalg.norm(u) < 1e-3 else u / np.linalg.norm(u); v = np.cross(t, u); m = box(w, h or w, L, bevel, mat); m.P = (m.P @ np.stack([u, v, t]).astype('f4') + a).astype('f4'); return m
def rope(a, b, sag=.1, r=.014, n=8, mat='rope'): t = np.linspace(0, 1, n)[:, None]; p = np.asarray(a, float) * (1 - t) + np.asarray(b, float) * t; p[:, 2] -= 4 * sag * (t * (1 - t))[:, 0]; return tube(p, r, 5, mat)
def ring(r0, r1, t, n=48, mat='wood'): return lathe([(r0, -t / 2), (r1, -t / 2), (r1, t / 2), (r0, t / 2), (r0, -t / 2)], n, mat).rot('x', 90)
def wheel(R=3.5, w=1.0, n=12, jars=24):
    """水車（軸は y、中心が原点）。交差する2組の輻・二重の輪・水かき・素焼きの壺"""
    r = rng(4); o = [cyl(.16, w + 2.1, 14, mat='wood_dark').rot('x', 90).move(0, w / 2 + 1.05, 0), lathe([(1e-4, -w / 2 - .12), (.42, -w / 2 - .12), (.46, -w / 2), (.46, w / 2), (.42, w / 2 + .12), (1e-4, w / 2 + .12)], 12, 'wood_dark').rot('x', 90)] + [ring(.455, .49, .08, 24, 'iron').move(0, y, 0) for y in (-w * .3, w * .3)]
    for y in (-w / 2, w / 2):
        o += [ring(R - .30, R, .11, 72).move(0, y, 0), ring(R * .60, R * .60 + .12, .09, 48).move(0, y * .98, 0).tint(-.1)]
        for k in range(n):
            a = 2 * math.pi * k / n; c, s = math.cos(a), math.sin(a); L = R - .08
            for g in (-1, 1): e = .40 * g; b = beam([-s * e, y + g * .04, c * e], [c * L + s * e * 1.4, y + g * .04, s * L - c * e * 1.4], .115, .06, 'wood', .008); o.append(b.tint(r.uniform(-.2, .15)))
    m = 2 * n
    for k in range(m):
        a = 2 * math.pi * (k + .5) / m; o.append(box(.50, w * 1.02, .045, .01, 'wood_pale' if r.random() < .3 else 'wood').tint(r.uniform(-.25, .1)).move(R + .10, 0, -.02).rot('y', -math.degrees(a)))
    for k in range(jars): a = 360 * k / jars; j = lathe(np.array([(1e-4, 0), (.42, .04), (.60, .35), (.44, .74), (.26, .84), (.36, 1.), (.24, .98), (.18, .84), (1e-4, .60)]) * .40, 10, 'terracotta').tint(r.uniform(-.2, .2)); o += [j.move(R - .16, w / 2 + .24, -.2).rot('y', -a), ring(.19, .215, .03, 10, 'rope').rot('x', 90).move(R - .16, w / 2 + .24, -.02).rot('y', -a)]
    return join(o)
def wheel_frame(zc, y0, base=-1.4):
    """手前の支え（合掌の木組みと石の台）。軸の高さ zc、面 y0"""
    o = [masonry(np.array([[-1.5, y0], [1.5, y0]]), lambda x, y: 0 * x + base, lambda s, x, y: 0 * x + .62, .95, .33, .7, 5, 'rock_pale', deep=.0), box(3.1, 1.1, .12, .03, 'rock_pale').move(0, y0, .55)]
    for g in (-1, 1): o += [beam([g * 1.15, y0, .6], [g * .10, y0, zc + .25], .22, .22, 'wood_dark'), beam([g * .75, y0 - .02, zc * .55], [-g * .12, y0 - .02, zc * .55 + .02], .14, .12, 'wood')]
    return join(o + [box(.62, .30, .34, .03, 'wood_dark').move(0, y0, zc - .30), ring(.17, .24, .34, 16, 'iron').move(0, y0, zc), beam([0, y0 - .1, .62], [0, y0 - .1, zc - .3], .16, .16, 'wood')])
def aqueduct(L, H, ground, t=1.0, bay=3.5, pier=.95, x0=0., seed=0, fix=2):
    """石の水道橋。x 方向に L、天端 H、ground(x)=各所の地面（自分の座標）。地面が上がるとアーチは消えて壁になる。fix: 煉瓦で直した径間の番号"""
    B = -1.8; n = int(L / bay); ops = []; ho = []; o = []; r = rng(seed)
    for k in range(n):
        x = x0 + bay * (k + .5); g = float(ground(x)); top = H - 1.05
        if top - g > 1.5: ops.append((x, bay - pier, top - B, k)); ho.append((x, 0, bay - pier, top - B, 'arch'))
    o.append(K.wall(L, H - B, t, [dict(x=x - x0 - L / 2, z=0, w=w, h=h, kind='arch', n=16) for x, w, h, k in ops], 'adobe_pale').move(x0 + L / 2, 0, B)); gx = lambda u: np.asarray(ground(u + x0 + L / 2)); hs = [(x - x0 - L / 2, 0, w, h, 'arch') for x, w, h, k in ops]; keep = lambda u, z: z + B > gx(u) - .5
    o += [facing(L, H - B - .02, hs, .34, .72, .08, seed, 'rock_pale', keep).move(0, -t / 2, B).move(x0 + L / 2), facing(L, H - B - .02, [(-a, b, c, d, e) for a, b, c, d, e in hs], .34, .72, .08, seed + 7, 'rock_pale', lambda u, z: keep(-u, z)).rot('z', 180).move(x0 + L / 2, t / 2, B)]
    for x, w, h, k in ops:
        for g, y in ((0, -t / 2), (180, t / 2)): o.append(voussoirs(w, h, 'arch', .36, .13, seed + k, 'rock_pale' if k != fix else 'adobe_dark', 17).rot('z', g).move(x, y - (.03 if g == 0 else -.03), B))
        if k == fix:  # 直した跡: 煉瓦の詰めと支えの丸太
            o += [beam([x + s * (w / 2 - .25), -.1 + s * .15, float(ground(x)) - .5], [x + s * .25, -.1 + s * .15, H - 1.12], .16, .16, 'wood') for s in (-1, 1)] + [box(w * .8, .5, .12, .01, 'wood_dark').move(x, 0, H - 1.25)]
    for k in range(n + 1):  # 控え柱
        x = x0 + bay * k; g = float(ground(min(max(x, x0), x0 + L)))
        if H - .6 - g > 1.2:
            hh = min(H - 1.6, g + (H - g) * .72)
            for s in (-1, 1): o.append(masonry(np.array([[x - .36, s * (t / 2 + .17)], [x + .36, s * (t / 2 + .17)]]), lambda X, Y: 0 * X + g, lambda q, X, Y: 0 * X + hh, .36, .31, .4, seed + 30 + k, 'rock_pale', deep=.6)); o.append(box(.80, .42, .16, .03, 'rock_pale', taper=.05).move(x, s * (t / 2 + .17), hh - .05))
    # 天端の水路
    prof = [(-t / 2 - .14, -.16), (t / 2 + .14, -.16), (t / 2 + .14, .02), (t / 2 + .02, .06), (t / 2 + .02, .46), (.30, .46), (.30, .12), (-.30, .12), (-.30, .46), (-t / 2 - .02, .46), (-t / 2 - .02, .06), (-t / 2 - .14, .02)]; xs = np.linspace(x0, x0 + L, 2); p = np.stack([xs, 0 * xs, 0 * xs + H], -1); o += [sweep(p, prof, mat='rock_pale'), sweep(p, [(-.31, .05), (.31, .05), (.31, .36), (-.31, .36)], mat='pool')]
    c = np.arange(x0 + .3, x0 + L - .2, .62); C = np.concatenate([np.stack([c, 0 * c + s * (t / 2 - .10), 0 * c + H + .50], -1) for s in (-1, 1)]); o.append(blocks(C, np.c_[r.uniform(.54, .62, len(C)), np.full(len(C), .44), r.uniform(.11, .15, len(C))], None, seed + 3, mat='rock_pale')); return join(o)
def palm_mid(h, seed, lean):
    """中景の椰子。葉は lod=1 のまま、幹だけ丸く（14面・葉柄の跡の段つき）作り直す"""
    m = K.palm(h, seed, lean=lean, lod=1); k = m.M != m.names.index('palm_trunk'); g = rng(seed); a0 = g.uniform(0, 6.28); L = g.uniform(.3, 1.) * lean; t = np.linspace(0, 1, 27); c = np.stack([np.cos(a0) * L * h * t ** 1.8, np.sin(a0) * L * h * t ** 1.8, h * t], -1); c[0, 2] = -1.; rad = .19 * (1 - .32 * t) * (h / 7) ** .4 + .10 * np.exp(-t * 14)
    return Mesh(m.P, m.F[k], m.M[k], m.names, m.T) + tube(c, rad * (1 + .11 * (np.arange(27) % 2)), 14, 'palm_trunk') + K._trunk_scales(c, t, rad, h, seed, 1)
def kiosk(w=2.4, h=2.6, mat='plaster', domem='tile_turq', legs=1.0):
    """四方が抜けた小さな堂。水門番の上屋"""
    o = [box(w + .3, w + .3, .22, .03, 'rock_pale')]
    for k in range(4): o += [K.wall(w, h, .22, [dict(x=0, z=0, w=w * .56, h=h * .76, kind='keel')], mat).move(0, -w / 2 + .11, .2).rot('z', 90 * k), K.frame(w * .56, h * .76, 'keel', .07, .06, 'wood').move(0, -w / 2 - .01, .2).rot('z', 90 * k), K.crenel(w, .30, .26, .14, .16, 'step', mat).move(0, -w / 2 + .08, h + .34).rot('z', 90 * k)]
    return join(o + [box(w + .24, w + .24, .16, .03, mat).move(0, 0, h + .2), lathe([(w * .46, 0), (w * .46, .4), (w * .43, .45), (w * .1, .45)], 24, mat).move(0, 0, h + .34), K.dome(w * .42, 'pointed', 1, 32, domem, ribs=12, rib=.05, finial='gold').move(0, 0, h + .74)])
def gate(w=.9, h=1.5, lift=.35):
    """水門ひと組（石の柱・溝の木戸・巻き上げの把手）"""
    o = [box(.24, .34, h, .03, 'rock_pale').move(g * (w / 2 + .12), 0, 0) for g in (-1, 1)] + [box(w + .7, .30, .22, .03, 'rock_pale').move(0, 0, h), cyl(.05, w + .5, 8, mat='iron').rot('y', 90).move(-(w + .5) / 2, 0, h + .42)]
    for k in range(4): o.append(box(w * .98 / 4 - .01, .07, .80, .01, 'wood_dark').tint(.1 * (k % 2)).move((k - 1.5) * w / 4, 0, lift))
    for z in (.15, .6): o.append(box(w * .96, .05, .08, .01, 'wood').move(0, -.06, lift + z))
    for g in (-1, 1): o += [box(.10, .16, .36, .02, 'wood').move(g * (w / 2 + .1), 0, h + .2), tube([(g * w * .3, 0, lift + .8), (g * w * .3, 0, h + .42)], .012, 5, 'iron')]
    o += [beam([w / 2 + .28, .0, h + .42], [w / 2 + .28, .26 * math.cos(a), h + .42 + .26 * math.sin(a)], .03, .03, 'wood') for a in np.arange(4) * math.pi / 2]; return join(o)
def canal(p, z, g, w=.62, seed=0, mat='rock_pale'):
    """等高線水路（世界座標）。p(n,2) 経路、z(n) 水路底+.4 の天端。石の縁は1個ずつ"""
    c = np.c_[p, z]; o = [sweep(c, [(-w / 2 - .30, -1.1), (w / 2 + .30, -1.1), (w / 2 + .30, .0), (w / 2, .0), (w / 2, -.34), (-w / 2, -.34), (-w / 2, .0), (-w / 2 - .30, .0)], mat='rock_pale'), sweep(c, [(-w / 2 - .01, -.38), (w / 2 + .01, -.38), (w / 2 + .01, -.09), (-w / 2 - .01, -.09)], mat='pool')]; s = arclen(p); r = rng(seed)
    for sd in (-1, 1):
        q = np.cumsum(r.uniform(.42, .82, int(s[-1] / .55))); q = q[q < s[-1] - .2]; x, y, zz = [np.interp(q, s, v) for v in (p[:, 0], p[:, 1], z)]; a = np.arctan2(np.interp(q, s, np.gradient(p[:, 1], s)), np.interp(q, s, np.gradient(p[:, 0], s))); L = np.r_[np.diff(q), .5]; off = sd * (w / 2 + .17); o.append(blocks(np.stack([x - np.sin(a) * off, y + np.cos(a) * off, zz + .01], -1), np.c_[L * .97, r.uniform(.30, .42, len(q)), r.uniform(.13, .22, len(q))], rotz(a), seed + 5 + sd, mat=mat, jit=.05))
    return join(o)
def drape(T, x, y, w, d, yaw, th=.016, mat='carpet', n=20, lift=.012, fringe='rope', wrinkle=.016, seed=0):
    """地面にぴたりと沿う敷物（世界座標）"""
    u, v = np.meshgrid(np.linspace(-.5, .5, n), np.linspace(-.5, .5, n), indexing='ij'); a = math.radians(yaw); c, s = math.cos(a), math.sin(a); X, Y = u * w, v * d; r = rng(seed); Z = wrinkle * np.sin(X * 3 + r.uniform(0, 6) + 2 * np.sin(Y * 1.7)) * np.cos(Y * 2.6 + r.uniform(0, 6)); wx, wy = x + X * c - Y * s, y + X * s + Y * c; h = T.height(wx, wy) + lift + np.maximum(Z, -.008); edge = np.minimum(np.abs(np.abs(u) - .5), np.abs(np.abs(v) - .5)) < 1e-6; h = np.where(edge, h - np.maximum(Z, -.008) - lift, h); A = np.stack([wx, wy, h + np.where(edge, .012 * np.sin(wx * 9 + wy * 4 + seed), th)], -1); B = np.stack([wx, wy, h - .06], -1); m = grid(A, mat=mat) + grid(B, flip=True, mat=mat); I = np.arange(n * n).reshape(n, n); e = np.concatenate([I[:-1, 0], I[-1, :-1], I[1:, -1][::-1], I[0, 1:][::-1]]); e2 = np.roll(e, -1); m = m + K.quads(np.concatenate([A.reshape(-1, 3), B.reshape(-1, 3)]), np.stack([e, e2, e2 + n * n, e + n * n], -1), names=[mat])
    if fringe:
        for i in (0, n - 1):
            for t in np.linspace(.02, .98, int(d / .17)): k = t * (n - 1); q = np.array([np.interp(k, np.arange(n), A[i, :, j]) for j in range(3)]); g = -1 if i == 0 else 1; e = q + [g * c * .10, g * s * .10, 0]; e[2] = float(T.height(e[0], e[1])) + .02; m = m + tube([q - [0, 0, .01], e], .008, 3, fringe)
    return m
def basket(r=.22, h=.26, mat='rope', fill=None, seed=0, n=18):
    g = rng(seed); o = [lathe([(1e-4, 0), (r * .72, 0), (r * .86, h * .3), (r * .97, h * .7), (r, h), (r * 1.06, h * 1.04), (r * .94, h * 1.02), (r * .9, h * .7), (r * .8, h * .3), (r * .6, h * .12), (1e-4, h * .12)], n, mat)] + [ring(r * k, r * k + .02, .025, n, mat).rot('x', 90).move(0, 0, h * z).tint(-.2) for k, z in ((.84, .28), (.95, .66))]
    if fill:
        for k in range(26): a = g.uniform(0, 6.28); q = r * .8 * math.sqrt(g.random()); o.append(rock(r * .20, int(g.integers(9)), 1, .05, 1., fill).tint(g.uniform(-.2, .2)).move(q * math.cos(a), q * math.sin(a), h * .86 + r * .35 * (1 - (q / r) ** 2) * g.random()))
    return join(o)
def sack(s=.5, seed=0, mat='cloth_cream', tie='rope'):
    r = rng(seed); a = r.uniform(.8, 1.1); m = blob([('ell', (0, 0, .34 * s * 1.0), (.42 * s * a, .34 * s, .36 * s)), ('ell', (r.uniform(-.05, .05) * s, 0, .72 * s), (.24 * s, .20 * s, .26 * s)), ('cap', (0, 0, .9 * s), (.05 * s, .02 * s, 1.12 * s), .07 * s, .13 * s)], .10 * s, .07 * s, mat, lambda P, d: np.maximum(d + .012 * s * np.sin(np.arctan2(P[..., 1], P[..., 0]) * 9 + seed) * (P[..., 2] > .4 * s), .02 * s - P[..., 2])); return m + ring(.05 * s, .115 * s, .05 * s, 12, tie).rot('x', 90).move(.03 * s, .01 * s, .99 * s)
def chest(w=.9, d=.5, h=.5, mat='wood', band='gold'):
    a = np.linspace(0, np.pi, 9); lid = extrude(np.c_[d / 2 * np.cos(a), .16 * np.sin(a)], w, (), mat).rot('x', 90).rot('z', 90).move(-w / 2, 0, h); o = [box(w, d, h, .02, mat), lid.tint(-.08)]
    for x in (-.36, 0, .36): q = np.c_[(d / 2 + .012) * np.cos(a), .172 * np.sin(a)]; o += [box(.06, d + .03, h, .005, band).move(x * w, 0, 0), extrude(q, .06, (), band).rot('x', 90).rot('z', 90).move(x * w - .03, 0, h)]
    return join(o + [box(.12, .03, .14, .01, band).move(0, -d / 2 - .02, h - .09)])
def cushion(s=.5, seed=0, mat='cloth_red'): m = blob([('ell', (0, 0, .10), (s * .5, s * .5, .12))], .02, .045, mat, lambda P, d: np.maximum(np.maximum(np.abs(P[..., 0]), np.abs(P[..., 1])) - s * .48 + .3 * np.abs(P[..., 2] - .1), d * .3), pad=.05); return m + join([rock(.035, 1, 1, 0, 1, 'cloth_saffron').move(a * s * .47, b * s * .47, .1) for a in (-1, 1) for b in (-1, 1)])
def bolster(L=.8, r=.13, mat='carpet'): return lathe([(1e-4, 0), (r * .5, .0), (r, .05), (r * 1.05, L / 2), (r, L - .05), (r * .5, L), (1e-4, L)], 14, mat).rot('y', 90).move(-L / 2, 0, r)
def rolled(L=1.4, r=.16, mat='carpet', n=40): a = np.linspace(0, 2 * np.pi * 3.2, n); q = r * (.25 + .75 * a / a[-1]); c = np.c_[q * np.cos(a), q * np.sin(a)]; i = np.c_[(q - .026) * np.cos(a), (q - .026) * np.sin(a)][::-1]; return extrude(np.concatenate([c, i]), L, (), mat).rot('y', 90).move(-L / 2, 0, r) + join([ring(r * .99, r * 1.05, .03, 16, 'rope').rot('z', 90).move(x * L, 0, r) for x in (-.3, .3)])
def waterskin(s=.5, mat='wood_dark'): return blob([('ell', (0, 0, -.45 * s), (.24 * s, .18 * s, .42 * s)), ('cap', (0, 0, -.1 * s), (.02 * s, 0, .08 * s), .08 * s, .04 * s), ('cap', (-.16 * s, 0, -.75 * s), (-.25 * s, 0, -.95 * s), .05 * s, .03 * s), ('cap', (.16 * s, 0, -.75 * s), (.25 * s, 0, -.95 * s), .05 * s, .03 * s)], .06 * s, .045 * s, mat) + ring(.03 * s, .07 * s, .03, 10, 'rope').rot('x', 90).move(.01 * s, 0, .02 * s)
def saddle(mat='cloth_red'):
    """らくだの鞍（前後の木の橋・座布団・房）"""
    o = [cushion(.7, 0, mat).scale(1, 1.2, 1.3).move(0, 0, .22), box(.9, 1.0, .06, .02, 'carpet').move(0, 0, .20)]
    for y in (-.42, .42): o += [beam([g * .42, y, 0], [-g * .05, y, .62], .07, .07, 'wood') for g in (-1, 1)] + [lathe([(1e-4, 0), (.05, 0), (.07, .06), (.03, .14), (1e-4, .16)], 10, 'gold').move(0, y, .60)]
    for x in (-.46, .46): o += [beam([x * .9, -.5, .12], [x * .9, .5, .12], .06, .06, 'wood')] + [tube([(x, y, .18), (x * 1.04, y, -.02)], [.012, .024], 5, 'cloth_saffron') for y in np.linspace(-.4, .4, 6)]
    return join(o).move(0, 0, .02)
def lute(): m = blob([('ell', (0, 0, .09), (.17, .24, .10)), ('cap', (0, -.15, .10), (0, -.30, .10), .10, .03)], .05, .025, 'wood', lambda P, d: np.maximum(d, P[..., 2] - .10)); return m + beam([0, -.24, .10], [0, -.72, .13], .045, .03, 'wood_dark') + beam([0, -.72, .13], [0, -.84, .06], .05, .03, 'wood_dark') + cyl(.045, .006, 14, mat='wood_dark').move(0, 0, .10) + join([tube([(x, .16, .115), (x * .5, -.72, .152)], .002, 3, 'gold') for x in (-.024, -.008, .008, .024)])
def drum(r=.2, h=.34): return lathe([(1e-4, 0), (r * .7, 0), (r * .62, h * .3), (r, h * .8), (r, h), (1e-4, h)], 18, 'ceramic_blue') + cyl(r * .97, .012, 18, mat='cloth_cream').move(0, 0, h - .002) + join([tube([(r * math.cos(a), r * math.sin(a), h * .96), (r * .66 * math.cos(a + .2), r * .66 * math.sin(a + .2), h * .3)], .006, 3, 'rope') for a in np.arange(10) * .628])
def ladder(L=4., w=.45, n=None, mat='wood'):
    n = n or int(L / .33); return join([tube([(g * w / 2 * 1.1, 0, 0), (g * w / 2, .02, L)], [.035, .028], 7, mat) for g in (-1, 1)] + [cyl(.02, w * 1.12, 6, mat=mat).rot('y', 90).move(-w * .56, 0, L * (k + .7) / n).tint(-.1) for k in range(n)])
def tool(kind='hoe'):
    o = [tube([(0, 0, 0), (.01, 0, .8), (0, .01, 1.5)], .018, 7, 'wood')]
    return join(o + ([box(.20, .26, .02, .004, 'iron').move(0, -.13, 1.46), cyl(.03, .08, 8, mat='iron').move(0, 0, 1.43)] if kind == 'hoe' else [tube(np.array([(0, 0, 1.45), (.10, 0, 1.62), (.02, 0, 1.80), (-.14, 0, 1.84)]), [.014, .02, .016, .004], 5, 'iron')] if kind == 'sickle' else [box(.24, .03, .30, .008, 'iron').move(0, 0, -.05)]))
def bucket(r=.17, h=.26): a = np.linspace(0, np.pi, 11); return lathe([(1e-4, 0), (r * .8, 0), (r, h), (r * .92, h), (r * .74, .03), (1e-4, .03)], 16, 'wood') + ring(r * .86, r * .92, .02, 16, 'iron').rot('x', 90).move(0, 0, h * .3) + ring(r * .96, r * 1.02, .02, 16, 'iron').rot('x', 90).move(0, 0, h * .8) + tube(np.c_[r * np.cos(a), 0 * a, h + r * .9 * np.sin(a)], .008, 5, 'rope') + cyl(r * .85, .01, 14, mat='pool').move(0, 0, h * .72)
def tray(r=.34):
    o = [lathe([(1e-4, 0), (r * .9, 0), (r, .03), (r * .96, .04), (r * .88, .015), (1e-4, .015)], 24, 'gold')]; o += [lathe(np.array([(1e-4, 0), (.4, 0), (.75, .3), (.62, .62), (.22, .8), (.2, .95), (1e-4, 1.02)]) * .14, 14, 'copper').move(0, 0, .015), tube([(.09, 0, .07), (.15, 0, .11), (.17, 0, .15)], [.014, .01, .008], 6, 'copper').move(0, 0, .01), tube(np.array([(-.08, 0, .11), (-.15, 0, .11), (-.15, 0, .05), (-.09, 0, .04)]), .008, 5, 'copper').move(0, 0, .015)]; return join(o + [lathe(np.array([(1e-4, 0), (.6, 0), (.9, .9), (.8, .9), (.5, .15), (1e-4, .15)]) * .045, 10, 'ceramic_blue').move(r * .66 * math.cos(a), r * .66 * math.sin(a), .015) for a in (1., 2.2, 3.6, 4.7, 5.7)])
def lampstand(h=1.5): return join([beam([.22 * math.cos(a), .22 * math.sin(a), 0], [0, 0, .5], .035, .035, 'iron') for a in (0, 2.09, 4.19)] + [tube([(0, 0, .45), (0, 0, h), (.10, 0, h + .16), (.26, 0, h + .12)], .018, 6, 'iron'), K.lantern(.34).move(.26, 0, h - .22), tube([(.26, 0, h + .12), (.26, 0, h + .11 + .02)], .008, 4, 'iron')])
def firering(seed=0, lit=True):
    r = rng(seed); o = [rock(r.uniform(.13, .19), int(r.integers(99)), 2, .3, .8, 'rock').move(.62 * math.cos(a), .62 * math.sin(a), .05) for a in np.arange(12) * .5236] + [lathe([(1e-4, .05), (.35, .04), (.55, .0), (.6, -.05)], 20, 'fur_dark').tint(-.2)]
    for k in range(7): a = k * .9 + r.uniform(-.2, .2); o.append(tube([(.50 * math.cos(a), .50 * math.sin(a), .05), (.04 * math.cos(a), .04 * math.sin(a), .26)], [.05, .035], 7, 'wood_dark').tint(-.3))
    if lit:
        for k in range(9): a = r.uniform(0, 6.28); q = r.uniform(0, .16); hh = r.uniform(.22, .5) * (1 - q * 2); o.append(tube(np.array([(q * math.cos(a), q * math.sin(a), .08), (q * 1.4 * math.cos(a + .4), q * 1.4 * math.sin(a + .4), .08 + hh * .45), (q * .7 * math.cos(a + 1) - .05, q * .7 * math.sin(a + 1), .08 + hh)]), [.05, .045, .004], 6, 'flame'))
    return join(o)
def tripod(): return join([beam([.62 * math.cos(a), .62 * math.sin(a), -.05], [-.05 * math.cos(a), -.05 * math.sin(a), 1.55], .045, .045, 'wood') for a in (.4, 2.5, 4.6)] + [tube([(0, 0, 1.45), (0, 0, .80)], .008, 4, 'iron'), lathe(np.array([(1e-4, 0), (.5, .06), (.85, .4), (.80, .75), (.92, .82), (.80, .82), (.7, .7), (1e-4, .6)]) * .26, 18, 'copper').move(0, 0, .56), tube(np.array([(-.2, 0, .76), (-.12, 0, .86), (0, 0, .88), (.12, 0, .86), (.2, 0, .76)]), .008, 4, 'iron')])
def sheep(seed=0, mat='fur_white', pose='stand', lamb=False):
    """羊。頭は -y。もこもこの毛は距離の凹凸で作る"""
    r = rng(seed); g = pose == 'graze'; s = pose == 'lie'; z = .30 if s else .56; hd = np.array([r.uniform(-.06, .06), -.60, .20 if g else z + .28]); f = r.uniform(0, 6, 3)
    wool = blob([('ell', (0, .02, z), (.25, .42, .25)), ('ell', (0, -.26, z + .06), (.20, .20, .20)), ('ell', (0, .38, z - .02), (.10, .10, .12)), ('cap', (0, -.32, z + .08), hd + [0, .14, .02], .13, .085)], .10, .036, mat, lambda P, d: d + .016 * np.sin(P[..., 0] * 38 + f[0]) * np.sin(P[..., 1] * 36 + f[1]) * np.sin(P[..., 2] * 40 + f[2])); o = [wool, blob([('ell', hd, (.068, .11, .075)), ('cap', hd + [0, -.05, -.02], hd + [0, -.15, -.055], .052, .038)] + [('cap', hd + [k * .05, .05, .02], hd + [k * .15, .07, -.03], .022, .012) for k in (-1, 1)], .03, .016, 'fur_dark' if r.random() < .6 else mat)]
    if s: o.append(blob([('cap', (x, y, .10), (x * 1.2, y - .16, .04), .05, .03) for x in (-.16, .16) for y in (-.22, .30)], .02, .025, 'fur_dark'))
    else: o.append(blob([('cap', (x, y, z - .1), (x, y - .02 + r.uniform(-.05, .05), .03), .045, .028) for x in (-.12, .12) for y in (-.24, .26)], .01, .022, 'fur_dark'))
    return join(o + [blob([('ell', hd + [k * .058, -.03, .025], (.012, .016, .013))], .01, .008, 'hair_dark', pad=.02) for k in (-1, 1)]).scale(.55 if lamb else 1.)
def donkey(load=True):
    z = .86; hd = np.array([.03, -1.02, 1.14]); o = [blob([('ell', (0, 0, z), (.25, .50, .27)), ('ell', (0, -.34, z + .03), (.21, .24, .25)), ('ell', (0, .36, z + .01), (.22, .24, .25)), ('cap', (0, -.44, z + .10), hd + [0, .10, .02], .16, .10), ('ell', hd, (.085, .14, .10)), ('cap', hd + [0, -.08, -.04], hd + [0, -.24, -.13], .072, .058), ('cap', (0, .56, z + .12), (0, .66, z - .32), .025, .035)] + [('cap', hd + [k * .05, .06, .08], hd + [k * .10, .12, .30], .032, .014) for k in (-1, 1)] + [q for x in (-.13, .13) for y in (-.36, .40) for q in (('cap', (x, y, z - .10), (x, y + (.03 if y > 0 else -.02), .40), .095, .045), ('cap', (x, y + (.03 if y > 0 else -.02), .40), (x, y, .05), .045, .05))], .07, .045, 'fur_dark'), blob([('ell', hd + [0, -.23, -.12], (.066, .07, .06))], .02, .02, 'fur_white')] + [blob([('ell', hd + [k * .078, -.04, .03], (.014, .02, .016))], .01, .008, 'hair_dark', pad=.02) for k in (-1, 1)]
    if load: o += [blob([('ell', (0, .02, z + .14), (.31, .34, .20)), ('cut', (0, .02, z - .28), (.6, .6, .38))], .05, .045, 'cloth_stripe_teal')] + [basket(.23, .40, 'rope', 'dates', 3).move(k * .46, .02, z - .14) for k in (-1, 1)]
    return join(o)
def heron(seed=0, down=False):
    """浅瀬に立つ白い水鳥。首はS字、down=水をついばむ"""
    g = rng(seed); b = np.array([0, 0, .62]); hd = np.array([.02, -.42, .30]) if down else np.array([.01, -.17, 1.02]); nk = K.spline(np.array([b + [0, -.16, .05], b + [0, -.27, .10 if down else .16], b + [.01, -.30 if down else -.18, -.02 if down else .28], hd]), 14); lg = [K.spline(np.array([(k * .035, .02, .58), (k * .04, .05, .30), (k * .045, .02 - .10 * (k > 0) * g.random(), .0), (k * .045, .02, -.25)]), 8) for k in (-1, 1)]
    return join([blob([('ell', b, (.085, .20, .095)), ('cap', b + [0, .12, .01], b + [0, .30, -.06], .07, .015), ('cap', b + [0, -.10, .02], b + [0, -.18, .06], .06, .035)], .05, .022, 'fur_white'), tube(nk, np.linspace(.034, .018, 14), 9, 'fur_white'), blob([('ell', hd, (.026, .042, .028))], .01, .010, 'fur_white', pad=.03), lathe([(1e-4, 0), (.012, .002), (.001, .15)], 8, 'cloth_saffron').rot('x', 128 if down else 100).move(*(hd + [0, -.03, -.004]))] + [tube(p, .008, 6, 'hair_dark') for p in lg] + [tube([(k * .045, .02, .012), (k * .045 + u * .05, -.06, .004)], .005, 4, 'hair_dark') for k in (-1, 1) for u in (-1, 0, 1)])
def waystone(seed=0, h=2.2):
    """半ば埋まった道しるべの立石。腰に色褪せた布を巻く"""
    g = rng(seed); m = K.rock(.44, seed + 60, 3, .30, 1., 'rock_pale' if seed % 2 else 'rock'); P = m.P / np.abs(m.P).max(0); t = (P[:, 2] + 1) / 2; k = np.sqrt(np.clip(1 - np.abs(P[:, 2]) ** 7, 0, 1) / np.clip(1 - P[:, 2] ** 2, .02, 1)); P = P * np.c_[np.minimum(k, 3.4), np.minimum(k, 3.4), np.ones(len(k))]; m = Mesh(np.c_[P[:, 0] * (.44 - .11 * t) * (1 + .1 * np.sin(t * 9 + seed)) + .16 * t * g.normal(), P[:, 1] * (.33 - .08 * t), -.9 + (h + .9) * t], m.F, m.M, m.names, m.T); o = [m] + [K.rock(g.uniform(.12, .26), seed * 9 + k, 2, .35, .7, ('rock', 'rock_pale')[k % 2]).move(.62 * math.cos(k * 1.05 + g.normal(0, .2)), .56 * math.sin(k * 1.05), .05) for k in range(6)]
    if seed % 3 != 2:  # 石の断面を囲む凸な輪郭に沿わせて布を巻く
        z, c = h * .56, 'cloth_red' if seed % 2 else 'cloth_teal'; V = m.P[np.abs(m.P[:, 2] - z) < .22][:, :2]; c0 = V.mean(0); a = np.linspace(0, 2 * np.pi, 41); U = np.stack([np.cos(a), np.sin(a)], 1); S = ((V - c0) @ U.T).max(0); C = np.cos(a[:, None] - a[None]); R = np.where(C > .2, S[None] / np.maximum(C, .2), 9.).min(1) + .010; tz = np.linspace(-.10, .10, 5)
        A = np.stack([np.c_[c0 + U * (R + .008 * np.cos(k * 2.2 + a * 3))[:, None], z + dz + .03 * np.sin(a + seed)] for k, dz in enumerate(tz)], 1); o += [sheet(A, .012, c), K.cloth('banner', .26, .26, .7, c, .012, seed % 3).move(c0[0], c0[1] - R[30] - .015, z + .04)]
    return join(o)
def dog(): return blob([('ell', (0, 0, .46), (.11, .27, .13)), ('ell', (0, -.18, .48), (.10, .14, .14)), ('cap', (0, -.26, .54), (0, -.40, .70), .07, .055), ('ell', (0, -.44, .72), (.055, .085, .06)), ('cap', (0, -.48, .705), (0, -.60, .68), .038, .022), ('cap', (.05, -.40, .74), (.10, -.38, .62), .028, .02), ('cap', (-.05, -.40, .74), (-.10, -.38, .62), .028, .02), ('cap', (0, .24, .50), (0, .46, .56), .028, .016), ('cap', (0, .46, .56), (0, .52, .72), .02, .016)] + [('cap', (x, y, .42), (x, y - .02, .03), .05, .026) for x in (-.06, .06) for y in (-.18, .20)], .04, .028, 'cloth_cream')
def boat(L=5.2, w=1.25):
    """葦舟: 束ねた葦の筒を並べ、舳先と艫が反り上がる"""
    o = []; t = np.linspace(-1, 1, 30)
    for k, (y, z, r) in enumerate([(0, .0, .20), (-.27, .05, .19), (.27, .05, .19), (-.50, .20, .17), (.50, .20, .17), (-.60, .38, .13), (.60, .38, .13)]): f = np.sqrt(np.clip(1 - np.abs(t) ** 2.6, 0, 1)); c = np.stack([t * L / 2, y * w / 1.25 * f, z + .2 + 1.05 * np.abs(t) ** 4.5 + .10 * t * t], -1); o.append(tube(c, r * (.35 + .65 * f), 9, 'grass_dry').tint([-.1, .05, 0][k % 3]))
    for x in np.linspace(-.86, .86, 9): i = int((x + 1) / 2 * 29); f = math.sqrt(max(1 - abs(x) ** 2.6, 0)); a = np.linspace(-.35, np.pi + .35, 14); o.append(tube(np.stack([0 * a + x * L / 2, .78 * f * w / 1.25 * np.cos(a), .52 - .56 * np.sin(a) * f + 1.05 * abs(x) ** 4.5], -1), .02, 4, 'rope'))
    return join(o + [box(.24, 1.1, .05, .01, 'wood').move(-.6, 0, .55), tube([(-1.8, -.4, .72), (1.2, .45, .60)], .025, 6, 'wood'), box(.5, .16, .03, .01, 'wood').move(1.4, .5, .56)])
def cart():
    """二輪の荷車"""
    o = [box(1.3, .17, .05, .008, 'wood').tint(.12 * (k % 3) - .12).move(0, y, .92) for k, y in enumerate(np.arange(-.95, 1., .19))]
    for g in (-1, 1): o += [beam([g * .6, -2.6, .72], [g * .6, 1.1, .92], .10, .12, 'wood_dark')] + [beam([g * .62, y, .9], [g * .72, y, 1.45], .06, .06, 'wood') for y in (-.9, -.3, .3, .95)] + [beam([g * (.64 + .08 * q), -.98, 1.0 + .2 * q], [g * (.64 + .08 * q), 1.03, 1.0 + .2 * q], .035, .13, 'wood') for q in (.2, 1.2, 2.1)] + [cartwheel().move(g * .88, 0, .62)]
    return join(o + [cyl(.055, 1.95, 10, mat='iron').rot('y', 90).move(-.975, 0, .62), beam([-.62, 1.05, 1.05], [.62, 1.05, 1.05], .04, .3, 'wood')])
def cartwheel(R=.62, n=10): return (ring(R - .10, R, .10, 32, 'wood_dark') + ring(R, R + .02, .11, 32, 'iron') + lathe([(1e-4, -.14), (.09, -.14), (.12, 0), (.09, .14), (1e-4, .14)], 12, 'wood').rot('x', 90) + join([beam([.08 * math.cos(a), 0, .08 * math.sin(a)], [(R - .08) * math.cos(a), 0, (R - .08) * math.sin(a)], .055, .055, 'wood') for a in np.arange(n) * 2 * np.pi / n])).rot('z', 90)
def bigjar(h=4., seed=0, broken=0., n=40, mat='terracotta', gash=0.):
    """大壺。厚みのある二重の肌。broken: 口から割れた深さの割合。gash: 胴の欠け"""
    r = rng(seed); n = 72 if broken else n; p = K.spline([(.05, 0), (.17, .0), (.30, .16), (.39, .42), (.36, .66), (.20, .84), (.155, .90), (.17, .95), (.215, 1.0)], 30); a = np.linspace(0, 2 * np.pi, n, endpoint=False); cr = r.uniform(0, 2 * np.pi, 9); wr = r.uniform(.10, .55, 9); dr = r.uniform(.12, .95, 9) ** 1.5; sk = r.uniform(.25, .75, 9); dd = (a[:, None] - cr + np.pi) % (2 * np.pi) - np.pi; nt = (dr * np.clip(1 - np.where(dd < 0, -dd / (2 * wr * sk), dd / (2 * wr * (1 - sk))), 0, 1)).max(1); lim = 1 - broken * (.50 + .34 * np.sin(a + cr[0]) + .16 * np.sin(2 * a + cr[1]) + .55 * nt + .05 * r.random(n)); t = np.linspace(0, 1, 30); X = []
    for inner in (0, 1): f = np.stack([np.interp(np.minimum(t, np.interp(lim[k], p[:, 1], t)), t, np.arange(30)) for k in range(n)], 1); R = np.interp(f, np.arange(30), p[:, 0]) - inner * .030; Z = np.interp(f, np.arange(30), p[:, 1]) + inner * .02 * (1 - t[:, None]); q = np.stack([np.maximum(R, .004) * np.cos(a), np.maximum(R, .004) * np.sin(a), Z], -1); X.append(q if not inner else q[::-1])
    m = grid(np.concatenate(X) * h, wrapv=True, flip=True, mat=mat); o = [m]
    for z, w, mt in ((.30, .022, 'ceramic_blue'), (.36, .012, 'plaster_saffron'), (.56, .022, 'ceramic_blue')):
        if z < lim.min() - .02: R = float(np.interp(z, p[4:, 1], p[4:, 0])); o.append(lathe([(R - .01, z - w), (R + .008, z - w), (R + .012, z), (R + .006, z + w), (R - .012, z + w)], n, mt).scale(h))
    if lim.min() > .75:
        for k in range(24): R = float(np.interp(.46, p[4:, 1], p[4:, 0])); o.append(box(.030, .012, .030, 0, 'ceramic_cream').rot('y', 45).move(0, -R - .001, .46).rot('z', 15 * k).scale(h))
    if broken < .2:
        for g in (0, 180): s = np.linspace(0, 1, 16); o.append(tube(K.spline([(.15, 0, .885), (.215, 0, .915), (.295, 0, .905), (.335, 0, .845), (.325, 0, .775), (.275, 0, .715), (.245, 0, .69)], 16) * h, (.019 + .020 * np.abs(2 * s - 1) ** 3) * h, 10, mat).rot('z', g + 30))
    return join(o)
def cairn(seed=0, n=7, s=1.): 
    r = rng(seed); o = []; z = -.12
    for k in range(n): q = s * .46 * (1 - .62 * k / n) * r.uniform(.85, 1.15); m = rock(q, int(r.integers(999)), 2, .3, .5, ['rock', 'rock_pale', 'rock'][k % 3]).rot('z', r.uniform(0, 360)); lo, hi = m.bounds(); o.append(m.move(r.normal(0, .035), r.normal(0, .035), z - lo[2])); z += (hi[2] - lo[2]) * .82
    return join(o)
def spiral_tower(H=13., R=4.7, turns=2.7, seed=0, Rt=1.7, mat='adobe', step=.19, ruin=.0):
    """らせん階段が外をめぐる見張り塔。胴は煉瓦を1個ずつ貼り、段は本当の段。戻り値 (Mesh, 頂の高さ, 頂の半径)"""
    r = rng(seed); pitch = H / turns; Ro = lambda t: R + (Rt - R) * np.clip(t / (turns + 1), 0, 1) ** .85; ns = 40; T = np.arange(int(turns * ns) + 1) / ns; zr = lambda t: np.floor(np.clip(t, 0, turns) * pitch / step) * step; o = []; a = lambda t: 2 * np.pi * t
    t2 = np.repeat(np.arange(0, turns + 1 + 1e-6, 1 / ns / 2), 2)[1:-1]; tm = np.repeat((t2[0::2] + t2[1::2]) / 2, 2); zt = np.where(tm < turns, zr(tm), H); zl = np.where(tm < 1, -1.6, np.minimum(zr(tm - 1), H) - .02); ro, ri = Ro(t2), np.where(t2 < turns, Ro(t2 + 1) - .02, 0.02); C, S = np.cos(a(t2)), np.sin(a(t2)); P = np.stack([np.stack([q * C, q * S, z], -1) for q, z in ((ro * 1.012, zl), (ro, zt), (ri, zt))], 1); o.append(grid(P, mat=mat, flip=False))
    # 煉瓦の肌
    cz = .40; B, Sz, A = [], [], []; q = np.arange(0, turns + 1, .001); z1, z0 = np.interp(q, tm, zt), np.interp(q, tm, zl)
    for k in range(-2, int(H / cz) + 1):
        z = k * cz
        for base in range(int(turns) + 2):  # 角度 base..base+1 回転ぶん
            L = 0.; t = base + (k % 2) * .5 * .55 / (2 * np.pi * float(Ro(base)))
            while t < min(base + 1, turns + 1):
                w = r.uniform(.6, .98); dt = w / (2 * np.pi * float(Ro(t))); tc = t + dt / 2; i = min(int(tc / .001), len(q) - 1)
                if z >= z0[i] - .05 and z + cz <= z1[i] + .06: rr = float(Ro(tc)); B.append((rr * math.cos(a(tc)), rr * math.sin(a(tc)), z + cz / 2)); Sz.append((w * .985, .13, cz * .97)); A.append(a(tc) + math.pi / 2)
                t += dt
    o.append(blocks(B, Sz, rotz(np.array(A)), seed, jit=.06, mat=mat, tv=.13))
    # 縁の低い手すり（段に合わせて上がる柱と笠木）
    u = np.arange(.06, turns, .02); o.append(tube(np.stack([(Ro(u) - .10) * np.cos(a(u)), (Ro(u) - .10) * np.sin(a(u)), u * pitch + .78], -1), .055, 6, 'wood')); v = np.arange(.06, turns, .55 / (2 * np.pi * 3.)); o.append(blocks(np.stack([(Ro(v) - .12) * np.cos(a(v)), (Ro(v) - .12) * np.sin(a(v)), v * pitch + .34], -1), (.16, .16, .95), rotz(a(v)), seed + 2, mat='adobe_pale'))
    return join(o), H, float(Ro(turns)), Ro, pitch
def stripe(m, k, cols=('cloth_black', 'cloth_red'), rows=48, phase=0):
    """布の目に沿って帯を縫い分ける。k=1本の帯の幅（格子の列数）、rows=格子の j 方向の数。cols を順に繰り返す"""
    n = {48: 48, 40: 40}.get(rows, 0) * rows or (len(m.P) // 4); c = (m.F % n // rows).min(1); r = m.copy(); u = list(dict.fromkeys(cols)); r.names = u; r.M = np.array([u.index(q) for q in cols], np.int16)[(c // k + phase) % len(cols)]; return r
def sheet(A, th=.018, mat='cloth_black', nrm=None):
    """格子の面に厚みを付ける（表・裏・小口）"""
    n, m = A.shape[:2]
    if nrm is None: nrm = np.cross(np.gradient(A, axis=0), np.gradient(A, axis=1)); nrm = nrm / (np.linalg.norm(nrm, axis=-1, keepdims=True) + 1e-9)
    B = A - nrm * th; I = np.arange(n * m).reshape(n, m); e = np.concatenate([I[:-1, 0], I[-1, :-1], I[1:, -1][::-1], I[0, 1:][::-1]]); e2 = np.roll(e, -1); return grid(A, mat=mat) + grid(B, flip=True, mat=mat) + K.quads(np.concatenate([A.reshape(-1, 3), B.reshape(-1, 3)]), np.stack([e, e2, e2 + n * m, e + n * m], -1), names=[mat])
def skirt(top, k=0., mat='cloth_black', bottom=-.45, fold=.06):
    """上縁 top(n,3) から垂らす幕。ひだつき、裾は砂の中"""
    p = resample(top, .15); s = arclen(p); g = np.gradient(p, axis=0); L = np.linalg.norm(g[:, :2], axis=1, keepdims=True); nr = np.c_[g[:, 1:2] / L, -g[:, :1] / L, 0 * L]; v = np.linspace(0, 1, 6); q = fold * np.sin(s * 5.5 + k + .6 * np.sin(s * 1.3))[:, None] * (.25 + .75 * v[None]); A = p[:, None] + nr[:, None] * q[..., None]; A[..., 2] = p[:, 2:3] * (1 - v) + bottom * v; return sheet(A, .016, mat)
def valance(edge, out, seed=0, cols=('cloth_saffron', 'cloth_cream', 'cloth_red'), s=.33, drop=.28):
    """縁の飾り布（三角の連なりと金の玉）"""
    p = resample(edge, s); c = (p[1:] + p[:-1]) / 2; o = []
    for k, (q, a, b) in enumerate(zip(c, p[:-1], p[1:])): t = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])); u = q + np.array([*out, 0]) * .02; o += [extrude(np.array([[-s / 2, .05], [s / 2, .05], [0, -drop]]), .02, (), cols[k % len(cols)]).rot('x', 90).rot('z', t).move(*u), rock(.028, 1, 0, 0, 1, 'gold').move(u[0], u[1], u[2] - drop - .02)]
    return join(o)
def tent(w=8., d=6., h=1.35, seed=0, lift=1.0, cols=('cloth_black', 'cloth_red'), band=3, back=True, sides=(1, 1), var=0, trim=True, patch=False):
    """遊牧の天幕。K.cloth の幕に帯を縫い、前（-y）を柱で上げ、裏と脇に幕を下ろす。戻り値 (Mesh, 綱の付け根[(x,y,z,外向きx,y)])"""
    c = K.cloth('tent', w, d, h, 'cloth_black', .02, var).warp(lambda P: np.c_[P[:, :2], P[:, 2] + lift * np.clip(.5 - P[:, 1] / d, 0, 1) ** 1.6]); G = c.P[:48 * 48].reshape(48, 48, 3).astype(float); o = [stripe(c, band, cols)]; pins = []; fr, bk, lf, rt = G[:, 0], G[:, 47], G[0], G[47]
    pole = lambda q, r=.042, up=.10, mt='wood': tube([(q[0], q[1], -.6), (q[0], q[1], q[2] + up)], r, 7, mt)
    for i in (0, 15, 32, 47):
        for e, s in ((fr, -1), (bk, 1)): o += [pole(e[i]), rock(.05, 1, 1, 0, 1, 'gold').move(e[i][0], e[i][1], e[i][2] + .13)]; pins.append((*e[i], (1 if i == 47 else -1 if i == 0 else 0) * .7, s))
    for i in (15, 32):
        for e, s in ((lf, -1), (rt, 1)): o.append(pole(e[i])); pins.append((*e[i], s, 0))
    for i in (16, 31): q = G[i, 24]; o += [pole(q, .06, .32, 'wood_dark'), lathe([(1e-4, 0), (.07, .02), (.10, .10), (.04, .18), (.02, .26), (1e-4, .30)], 10, 'gold').move(q[0], q[1], q[2] + .30), lathe([(.06, -.34), (.34, -.42), (.38, -.38), (.07, -.24)], 14, 'cloth_saffron').move(q[0], q[1], q[2] + .10)]
    if back: o.append(stripe(skirt(bk[::-1] + [0, -.02, .0], 1.), 5, (cols[0], cols[0], cols[1]), 6))
    for e, on, s in ((lf, sides[0], -1), (rt, sides[1], 1)):
        if on: j = slice(14, 48) if s < 0 else slice(47, 13, -1); o.append(stripe(skirt(e[j] + [-.02 * s, 0, 0], 2. + s), 6, (cols[0], cols[1], cols[0]), 6))
    if trim: o.append(valance(fr, (0, -1)))
    if patch:  # 継ぎはぎ
        for i, j, a, b, mt in ((9, 12, 5, 6, 'cloth_cream'), (38, 34, 4, 5, 'cloth_saffron'), (22, 5, 5, 4, 'cloth_teal')): o.append(sheet(G[i:i + a, j:j + b] + [0, 0, .035], .03, mt))
    return join(o), pins, G
def pavilion(R=2.7, h=3.0):
    """八角の東屋。柱・鍵穴形の拱・腰掛け・瓦の円屋根"""
    n = 8; ap = R * math.cos(math.pi / n); sd = 2 * R * math.sin(math.pi / n); o = [lathe([(1e-4, -1.6), (R + 1.0, -1.6), (R + 1.0, .20), (R + .62, .20), (R + .62, .42), (R + .28, .42), (R + .28, .64), (1e-4, .64)], n, 'rock_pale').rot('z', 22.5)]
    for k in range(n):
        a = 360 * k / n; o += [K.column(h, .13, 'plaster', 14).move(R - .02, 0, .64).rot('z', a + 22.5), K.wall(sd - .06, .95, .16, [dict(x=0, z=0, w=sd - .42, h=.72, kind='keel')], 'plaster').move(0, -ap + .08, .64 + h - .55).rot('z', a), box(sd * .9, .10, .05, .01, 'gold').move(0, -ap - .01, .64 + h + .22).rot('z', a)]
        if k != 0: o += [box(sd - .30, .42, .40, .03, 'plaster_sky').move(0, -ap + .34, .64).rot('z', a), box(sd - .34, .46, .08, .03, ('cloth_teal', 'cloth_rose')[k % 2]).move(0, -ap + .34, 1.04).rot('z', a)]
        o.append(K.crenel(sd, .28, .28, .10, .14, 'round', 'plaster').move(0, -ap - .10, .64 + h + .54).rot('z', a))
    return join(o + [lathe([(1e-4, h + 1.0), (R - .08, h + 1.0), (R + .30, h + 1.02), (R + .36, h + 1.10), (R + .30, h + 1.2), (R * .8, h + 1.22), (R * .78, h + 1.7), (R * .74, h + 1.75), (1e-4, h + 1.75)], n, 'plaster').rot('z', 22.5), K.dome(R * .72, 'pointed', 1, 40, 'tile_turq', ribs=16, rib=.05, finial='gold').move(0, 0, h + 1.72), K.lantern(.5).move(0, 0, h + .38), tube([(0, 0, h + .85), (0, 0, h + 1.1)], .01, 4, 'iron')])
def bridge(L=4.2, w=1.9, rise=.55, n=1):
    """太鼓橋。n 連の拱の穴・踏み石・低い欄干。水の上へ rise だけ反る"""
    x = np.linspace(-L / 2, L / 2, 30); f = lambda u: rise * (1 - (2 * u / L) ** 2) + .16; bay = (L - 1.6) / n; cx = (np.arange(n) - (n - 1) / 2) * bay; aw = bay - .55; h = [float(f(c)) - .46 + 1.6 for c in cx]; o = [[-L / 2, -1.6]]
    for c, hh in zip(cx, h): a = K.arch_outline(aw, hh, 'arch', 14); o += [[c - aw / 2, -1.6]] + (a[2:][::-1] + [c, -1.6]).tolist() + [[c + aw / 2, -1.6]]
    m = [extrude(np.array(o + [[L / 2, -1.6]] + np.c_[x, f(x)][::-1].tolist()), w, (), 'rock_pale').rot('x', 90).move(0, w / 2, 0)]; xs = np.arange(-L / 2 + .2, L / 2, .42); sl = np.arctan(-8 * rise * xs / L ** 2)
    R = np.stack([np.stack([np.cos(sl), 0 * sl, np.sin(sl)], -1), np.stack([0 * sl, 0 * sl + 1, 0 * sl], -1), np.stack([-np.sin(sl), 0 * sl, np.cos(sl)], -1)], -1)
    for y, ww, hh, up in ((0, w * .9, .09, .03), (-w / 2 + .1, .24, .42, .21), (w / 2 - .1, .24, .42, .21)): m.append(blocks(np.stack([xs, 0 * xs + y, f(xs) + up], -1), (.43, ww, hh), R, int(abs(y) * 100) + 9, mat='rock_pale'))
    hs = [(c, -1.6 + 1.6, aw + .1, hh, 'arch') for c, hh in zip(cx, h)]; keep = lambda u, z: z - 1.6 < f(u) - .10
    for g in (0, 180): m += [facing(L, 1.6 + rise + .2, [((c if g == 0 else -c), 0, b, d, e) for c, _, b, d, e in hs], .27, .5, .07, 5 + g, 'rock_pale', keep).move(0, -w / 2, -1.6).rot('z', g)] + [voussoirs(aw, hh, 'arch', .28, .12, 4 + k, 'rock_pale', 13).move(c if g == 0 else -c, -w / 2 - .02, -1.6).rot('z', g) for k, (c, hh) in enumerate(zip(cx, h))]
    return join(m)
def cascade(h, w=1.5, step=.44, run=.66, seed=0):
    """水の階段: 高い水路から地面まで +x へ段々に落ちる。戻り値 (Mesh, 水平の長さ)"""
    n = max(2, int(round(h / step))); step = h / n; L = n * run; o = [masonry(np.array([[-.4, s * (w / 2 + .12)], [L + .3, s * (w / 2 + .12)]]), lambda x, y: 0 * x, lambda s, x, y: np.where(s > L + .3, .55, h - np.floor(np.clip(s - .4, 0, L - .01) / run) * step + .42), .34, .38, .8, seed + 1 + s, 'rock_pale', deep=1.4) for s in (-1, 1)]
    for k in range(n): z = h - (k + 1) * step; o += [box(run + .02, w, z + 1.4, 0, 'rock_pale', -1.4).move((k + .5) * run, 0, 0), box(run + .06, w - .08, .07, .02, 'pool').move((k + .5) * run, 0, z), box(.06, w - .12, step, .02, 'pool').move(k * run + .03, 0, z + .04)]
    return join(o), L
def block_tower(w, h, seed=0, mat='rock_pale'):
    """切石を1個ずつ貼った四角い塔（中は詰まっている）"""
    return join([box(w, w, h + 1.6, 0, 'adobe_pale', -1.6)] + [facing(w + .08, h + 1.2, (), .33, .66, .09, seed + k, mat).move(0, -w / 2, -1.2).rot('z', 90 * k) for k in range(4)] + [box(w + .34, w + .34, .22, .04, mat).move(0, 0, h - .18), box(w + .2, w + .2, .16, .03, mat).move(0, 0, h * .52)])
def basin(r=2.4, h=.62, seed=0):
    """石積みの丸い水槽"""
    a = np.linspace(0, 2 * np.pi, 60); p = np.c_[r * np.cos(a), r * np.sin(a)]; m = masonry(p, lambda x, y: 0 * x, lambda s, x, y: 0 * x + h, .46, .30, .62, seed, 'rock_pale', deep=.9); c = np.arange(int(2 * np.pi * r / .55)) * 2 * np.pi / int(2 * np.pi * r / .55); return m + blocks(np.stack([r * np.cos(c), r * np.sin(c), 0 * c + h + .02], -1), (.56, .60, .14), rotz(c + np.pi / 2), seed + 1, mat='rock_pale') + cyl(r - .1, h + .86, 40, mat='pool', z=-1.0)
def trough(L=2.6): return join([box(L, .75, .55, .04, 'rock_pale', z=-.15)] + [box(L - .24, .50, .06, 0, 'pool').move(0, 0, .37), box(L, .14, .12, .03, 'rock_pale').move(0, -.32, .38), box(L, .14, .12, .03, 'rock_pale').move(0, .32, .38), box(.14, .75, .12, .03, 'rock_pale').move(L / 2 - .07, 0, .38), box(.14, .75, .12, .03, 'rock_pale').move(-L / 2 + .07, 0, .38)])
def well(seed=0):
    """古い井戸: 石の輪・櫓・滑車・綱・はね釣瓶"""
    a = np.linspace(0, 2 * np.pi, 48); o = [masonry(np.c_[1.05 * np.cos(a), 1.05 * np.sin(a)], lambda x, y: 0 * x, lambda s, x, y: .82 + .10 * np.sin(s * 1.7), .40, .24, .42, seed, 'rock', deep=1.4), cyl(.9, 1.35, 28, mat='shade', z=-1.3)]
    for x in (-1.5, 1.5):
        for g in (-1, 1): o.append(beam([x, g * .85, -.5], [x * .96, -g * .06, 3.15], .14, .14, 'wood_dark'))
        o.append(beam([x * 1.0, -.55, 1.2], [x * 1.0, .55, 1.2], .10, .10, 'wood'))
    o += [cyl(.075, 3.7, 10, mat='wood').rot('y', 90).move(-1.85, 0, 2.98), ring(.10, .27, .08, 24, 'wood').rot('z', 90).move(0, 0, 2.98), ring(.27, .30, .12, 24, 'iron').rot('z', 90).move(0, 0, 2.98), rope((.0, -.28, 2.98), (0, -.30, 1.0), 0, .016), rope((0, .28, 2.98), (.3, 2.6, .5), .12, .016), bucket().move(0, -.30, .58)]
    p = np.array([3.0, .4]); o += [beam([p[0], p[1] + g * .22, -.6], [p[0], p[1] + g * .05, 2.5], .16, .16, 'wood_dark') for g in (-1, 1)] + [tube([(p[0] + 2.0, .55, 1.35), (p[0], .4, 2.45), (p[0] - 2.9, -.05, 4.0)], [.085, .07, .03], 8, 'wood'), rope((p[0] - 2.9, -.05, 4.0), (p[0] - 2.85, -.1, 1.35), 0, .014), blob([('ell', (p[0] + 2.0, .55, 1.15), (.32, .28, .26))], .05, .05, 'adobe_dark')] + [ring(.09, .13, .05, 10, 'rope').rot('z', 90).move(p[0] + 1.9, .55, 1.32)]
    return join(o)
def climber(seed=7):
    """椰子の幹に腰綱を回して登る子。幹は -y 側 0.42m"""
    m = F.person('carry', 'cloth_cream', 'cloth_teal', 'skin_b', 1.38, seed, 'cloth_red', False, 'turban', None, .03); a = np.linspace(0, 2 * np.pi, 20); return m + tube(np.stack([.27 * np.cos(a), -.30 + .40 * np.sin(a), .80 + .10 * np.sin(a)], -1), .02, 5, 'rope') + basket(.15, .22, 'rope', 'dates', 2).move(.30, .10, .55)
def reedmat(w=1.6, d=1.1, fruit='dates', seed=0):
    """実を干すござ（縁つき、実は1粒ずつ）"""
    r = rng(seed); o = [box(w / 14, d, .02, .004, 'grass_dry').tint(.18 * (k % 2) - .1).move((k - 6.5) * w / 14, 0, .02) for k in range(14)]; n = 90; x, y = r.uniform(-.44, .44, n) * w, r.uniform(-.42, .42, n) * d; return join(o + [rock(.032, k % 7, 0, 0, 1.1, fruit).tint(r.uniform(-.2, .2)).move(x[k], y[k], .062) for k in range(n)])
def loom():
    o = [beam([g * .75, y, -.2], [g * .75, y * .9, 1.7 if y > 0 else 1.0], .08, .08, 'wood') for g in (-1, 1) for y in (-.7, .7)] + [cyl(.06, 1.7, 8, mat='wood').rot('y', 90).move(-.85, .63, 1.6), cyl(.07, 1.7, 8, mat='wood').rot('y', 90).move(-.85, -.66, .9)]; t = np.linspace(-.62, .62, 34); o += [tube([(x, .63, 1.66), (x, -.60, .97)], .006, 3, ('cloth_cream', 'cloth_red', 'cloth_teal')[k // 4 % 3]) for k, x in enumerate(t)]; w = box(1.26, .75, .02, 0, 'carpet').rot('x', 29).move(0, -.27, 1.17); return join(o + [w])
def perch_falcon(): return join([tube([(0, 0, -.2), (0, 0, 1.1)], .03, 7, 'wood'), tube([(-.28, 0, 1.12), (.28, 0, 1.12)], .035, 8, 'cloth_red'), blob([('ell', (0, 0, 1.32), (.075, .085, .15)), ('ell', (0, -.03, 1.49), (.055, .062, .055)), ('cap', (0, -.08, 1.485), (0, -.115, 1.465), .016, .006), ('cap', (0, .05, 1.24), (0, .10, 1.02), .045, .03)], .03, .014, 'fur_dark'), blob([('ell', (0, -.045, 1.33), (.055, .06, .10))], .02, .014, 'cloth_cream')])
def rack(n=3, L=2.4, h=1.7, seed=0):
    """物干しの綱と敷物"""
    r = rng(seed); o = [tube([(g * L / 2, 0, -.4), (g * L / 2, 0, h + .1)], .04, 7, 'wood') for g in (-1, 1)] + [rope((-L / 2, 0, h), (L / 2, 0, h), .05, .014)]; w = L / n * .86
    for k in range(n): o.append(K.cloth('rug', w, .5, r.uniform(1.2, 1.9), ('carpet', 'cloth_stripe', 'cloth_teal', 'cloth_rose', 'cloth_saffron')[int(r.integers(5))], .014, k % 3).move((k - (n - 1) / 2) * L / n, 0, h - .03))
    return join(o)
def cargo(seed=0, nx=3, ny=2, nz=2):
    """荷の山: 荷台・袋・箱・巻いた敷物・壺を段に詰める文法"""
    r = rng(seed); o = [box(nx * .78 + .1, .12, .10, .01, 'wood').move(0, (j - (ny - 1) / 2) * .66, 0) for j in range(ny)] + [box(.11, ny * .7, .05, .008, 'wood').tint(r.uniform(-.2, .1)).move((i / (nx * 4 - 1) - .5) * nx * .78, 0, .10) for i in range(nx * 4)]
    for k in range(nz):
        for j in range(ny):
            for i in range(nx - k):
                if k and r.random() < .15: continue
                x, y, z = (i - (nx - k - 1) / 2) * .78, (j - (ny - 1) / 2) * .66, .15 + k * .52; q = r.random(); yaw = r.uniform(-9, 9)
                if q < .38: m = join([sack(.62, int(r.integers(99)), ('cloth_cream', 'rope', 'cloth_stripe', 'cloth_saffron')[int(r.integers(4))]).scale(1.25, 1.1, .85)])
                elif q < .62: m = chest(.72, .5, .38, ('wood', 'wood_dark')[int(r.integers(2))], ('gold', 'iron')[int(r.integers(2))])
                elif q < .82: m = join([rolled(.74, .13, ('carpet', 'cloth_teal', 'cloth_red', 'cloth_violet')[int(r.integers(4))]).move(0, (a - .5) * .28, b * .25) for a, b in ((0, 0), (1, 0), (.5, .9))])
                else: m = K.pot(.52, int(r.integers(99)), ('terracotta', 'ceramic_blue')[int(r.integers(2))]).move(-.17, 0, 0) + K.pot(.46, int(r.integers(99))).move(.18, .05, 0)
                o.append(m.rot('z', yaw).move(x, y, z))
    return join(o)
def scatter_blocks(seed, n, r0, s=(.42, .5, .22), mat='adobe'):
    """崩れ落ちた煉瓦の山"""
    r = rng(seed); q = r0 * r.random(n) ** .8; a = r.uniform(0, 6.283, n); z = np.maximum(0, (1 - q / r0) * r.uniform(-.1, .55, n)); from scipy.spatial.transform import Rotation as Ro; return blocks(np.stack([q * np.cos(a), q * np.sin(a), z + .04], -1), np.array(s) * r.uniform(.5, 1.05, (n, 3)), Ro.from_euler('zyx', np.c_[r.uniform(0, 6.28, n), r.normal(0, .4, n), r.normal(0, .4, n)]).as_matrix(), seed, jit=.08, mat=mat)

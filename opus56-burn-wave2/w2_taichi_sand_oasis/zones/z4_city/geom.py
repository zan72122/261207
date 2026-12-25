"""砂の都の形の文法（区画 z4_city 専用）。
 塔も家も「多角形の環を積み、環と環のあいだの面1枚ずつに開口の型をはめる」1つの仕組み（Shell）で作る。
 開口は本当にへこみ、側面と奥の板を持つ。面の型は (u,v,奥行き) で持ち、4隅の座標へ写すのでねじれた塔にも使える。"""
import numpy as np, math
from functools import lru_cache
import core.kit as K
from core.kit import Mesh, join
from core.paths import cache
TAU = 2 * math.pi
# ---- 断面: (k,2) の多角形（反時計回り）と、窓を開けてよい辺の印 ----
def ngon(m, r=1., rot=0.): a = np.arange(m) * TAU / m + rot - math.pi / 2 - math.pi / m; return np.c_[np.cos(a), np.sin(a)] * r, np.ones(m, bool)
def rib(k, r=1., rr=1.10, w=.30, rot=0.):
    """平らな面 k 枚のあいだに三角の縦ひれ"""
    P = []; S = TAU / k; c = r * math.cos(S * (1 - w) / 2)
    for i in range(k): a = i * S + rot - math.pi / 2; P += [(r, a - S * (1 - w) / 2), (r, a + S * (1 - w) / 2), (r * rr, a + S / 2)]
    p = np.array(P); return np.c_[p[:, 0] * np.cos(p[:, 1]), p[:, 0] * np.sin(p[:, 1])], np.tile([True, False, False], k)
def star(k, r=1., q=.84, rot=0.): a = np.arange(2 * k) * TAU / (2 * k) + rot - math.pi / 2; R = np.where(np.arange(2 * k) % 2 == 0, r, r * q); return np.c_[R * np.cos(a), R * np.sin(a)], np.ones(2 * k, bool)
def lobe(k, r=1., b=.16, j=5, rot=0.):
    """丸い束柱の断面"""
    a = np.arange(k * j) * TAU / (k * j) + rot - math.pi / 2 - TAU / k / 2; t = (np.arange(k * j) % j) / j; R = r * (1 - b + b * np.sin(np.pi * t) ** .55); f = np.zeros(k * j, bool); f[(np.arange(k * j) % j) == j // 2] = True; return np.c_[R * np.cos(a), R * np.sin(a)], f
def rect(w, d, cw=1, cd=1, rot=0., bev=0.):
    """辺を cw/cd 列に割った長方形。順は 前(-y) 右 後 左"""
    P = []; f = []; b = bev
    for (x0, y0), (x1, y1), c in (((-w / 2 + b, -d / 2), (w / 2 - b, -d / 2), cw), ((w / 2, -d / 2 + b), (w / 2, d / 2 - b), cd), ((w / 2 - b, d / 2), (-w / 2 + b, d / 2), cw), ((-w / 2, d / 2 - b), (-w / 2, -d / 2 + b), cd)):
        for i in range(c): P.append((x0 + (x1 - x0) * i / c, y0 + (y1 - y0) * i / c)); f.append(True)
        if b: P.append((x1, y1)); f.append(False)
    P = np.array(P); c, s = math.cos(rot), math.sin(rot); return P @ np.array([[c, s], [-s, c]]), np.array(f)
def spin(P, a): c, s = math.cos(a), math.sin(a); return P @ np.array([[c, s], [-s, c]])
# ---- 面の型 ----
def _strip(a, da, b, db, close=True):
    """輪 a（奥行き da）と b（db）を結ぶ帯。a が下側（反時計回りの外）、b が左側"""
    n = len(a); i = np.arange(n if close else n - 1); j = (i + 1) % n; V = np.concatenate([np.c_[a, np.full(n, da)], np.c_[b, np.full(n, db)]]); return V, np.concatenate([np.stack([i, j, j + n], -1), np.stack([i, j + n, i + n], -1)])
def _bx(x0, x1, y0, y1, d0, d1):
    """前後左右の箱（奥行き d0 が手前）。背面は省く"""
    V = np.array([[x0, y0, d0], [x1, y0, d0], [x1, y1, d0], [x0, y1, d0], [x0, y0, d1], [x1, y0, d1], [x1, y1, d1], [x0, y1, d1]], float); return V, np.array([[0, 1, 2], [0, 2, 3], [1, 5, 6], [1, 6, 2], [4, 0, 3], [4, 3, 7], [3, 2, 6], [3, 6, 7], [4, 5, 1], [4, 1, 0]])
@lru_cache(None)
def panel(kind, W, H, w, h, z, shape, deep, frame, bars, n=8):
    """W×H の面に w×h の開口を高さ z に1つ。戻り値 [(材質の役, V(u,v,奥行き m), F)]。kind: win / open（貫通）/ niche（奥も壁）/ twin"""
    o = []; holes = []; xs = (-w * .56, w * .56) if kind == 'twin' else (0.,)
    for x in xs:
        a = K.arch_outline(w, h, shape, n); holes.append(a + [x + W / 2, z])
    R = np.array([[0, 0], [W, 0], [W, H], [0, H]], float)
    if z <= 1e-6 and len(xs) == 1:
        a = holes[0]; ring = np.concatenate([[[0, 0]], a[:1], a[2:][::-1], a[1:2], [[W, 0], [W, H], [0, H]]]) if shape != 'rect' else np.concatenate([[[0, 0]], a[[0, 3, 2, 1]], [[W, 0], [W, H], [0, H]]]); f = K.poly(ring)
    else: f = K.poly(R, holes)
    o.append(('wall', np.c_[f.P[:, :2], np.zeros(len(f.P))], f.F))
    if kind == 'open': o.append(('wall', np.c_[f.P[:, :2], np.full(len(f.P), deep)], f.F[:, ::-1]))
    for a, x in zip(holes, xs):
        t = .10 if frame else 0.; V, F = _strip(a, -t, a, deep); o.append(('trim' if frame else 'wall', V, F))
        if kind != 'open': q = K.poly(a); o.append(('pane' if kind != 'niche' else 'inner', np.c_[q.P[:, :2], np.full(len(q.P), deep)], q.F))
        if frame:
            c = np.array([x + W / 2, z + h * .45]); b = c + (a - c) * [1 + 2 * frame / w, 1 + 2 * frame / h]; V, F = _strip(b, -t, a, -t); o.append(('trim', V, F)); V, F = _strip(b, -t, b, 0.); o.append(('trim', V, F[:, ::-1]))
        if bars and kind != 'open':
            X = x + W / 2
            for u in np.linspace(-.5, .5, bars + 2)[1:-1]: o.append(('bar', *_bx(X + u * w - .05, X + u * w + .05, z, z + h * (.98 - 1.2 * u * u), deep * .45, deep * .45 + .08)))
            for v in ((.36, .68) if h > 1.6 * w else (.5,)): o.append(('bar', *_bx(X - w / 2, X + w / 2, z + v * h - .05, z + v * h + .05, deep * .45, deep * .45 + .08)))
    if frame and z > .3: o.append(('trim', *_bx(W / 2 + xs[0] - w * .5 - .25, W / 2 + xs[-1] + w * .5 + .25, z - frame - .22, z - frame, -.30, 0.)))
    return tuple((r, V * [1 / W, 1 / H, 1], F) for r, V, F in o)
def stamp(C, tpl, mats):
    """C (m,4,3): 左下 右下 右上 左上（外から見て）。型を全部の面へ写す"""
    C = np.asarray(C, float); nrm = np.cross(C[:, 2] - C[:, 0], C[:, 3] - C[:, 1]); nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-12; out = []; m = len(C)
    for r, V, F in tpl:
        u, v, d = V[:, 0], V[:, 1], V[:, 2]; w = np.stack([(1 - u) * (1 - v), u * (1 - v), u * v, (1 - u) * v], -1); P = np.einsum('kq,mqc->mkc', w, C) - d[None, :, None] * nrm[:, None]; o = np.arange(m)[:, None, None] * len(V); out.append(Mesh(P.reshape(-1, 3), (F[None] + o).reshape(-1, 3), names=[mats[r]]))
    return out
_B = {}
class Shell:
    """塔・家の外皮を下から積む。mats: wall trim inner bar roof accent"""
    def __init__(s, seed=0, wall='adobe_pale', trim='plaster', roof='tile_turq', bar='wood', lit=.25, glass='glass_warm'):
        s.r = np.random.default_rng(seed); s.m = dict(wall=wall, trim=trim, inner=trim, bar=bar, roof=roof); s.lit = lit; s.glass = glass; s.o = []; s.win = []; s.doors = []; s.z = 0.
    def add(s, m, **k): s.o.append(m); return s
    def mesh(s): return join(s.o)
    # 面を1枚ずつ
    def cells(s, C, keys, wall=None):
        """C (m,4,3)、keys: 面ごとの型の指定（None=無地）。同じ型はまとめて写す"""
        mt = dict(s.m); mt['wall'] = wall or s.m['wall']; C = np.asarray(C, float); G = {}
        for i, k in enumerate(keys): G.setdefault(k, []).append(i)
        for k, I in G.items():
            c = C[I]
            if k is None: n = len(c); s.o.append(K.quads(c.reshape(-1, 3), np.arange(n * 4).reshape(n, 4), names=[mt['wall']])); continue
            t = dict(kind='win', shape='arch', deep=.45, frame=.0, bars=0, w=1.2, h=2.2, z=1.2, pane=None); t.update(dict(k)); W = round(float(np.median(np.linalg.norm(c[:, 1] - c[:, 0], axis=1))) * 2) / 2 or .5; H = round(float(np.median(np.linalg.norm(c[:, 3] - c[:, 0], axis=1))) * 2) / 2 or .5
            w = min(t['w'], W * (.86 if t['kind'] != 'twin' else .42)); z = min(t['z'], max(H - t['h'] - .25, 0) if t['z'] > 0 else 0); h = min(t['h'], H - z - .12); p = panel(t['kind'], W, H, round(w, 2), round(h, 2), round(z, 2), t['shape'], t['deep'], t['frame'], t['bars'], 8 if w < 3.5 else 20); pn = t['pane']
            if t['kind'] in ('win', 'twin') and pn is None:
                l = s.r.random(len(c)) < s.lit; parts = [(l, s.glass), (~l, 'shade')]
            else: parts = [(np.ones(len(c), bool), pn or 'shade')]
            for q, g in parts:
                if q.any(): mt['pane'] = g; s.o += stamp(c[q], p, mt)
            u, v = .5, (z + h / 2) / H; ctr = (c[:, 0] * (1 - v) + c[:, 3] * v + c[:, 1] * (1 - v) + c[:, 2] * v) / 2; (s.doors if t['z'] <= 0 else s.win).extend([(*q, w, h) for q in ctr])
    def ring(s, P, z): return np.c_[P, np.full(len(P), z)]
    def rows(s, rings, flags, pat, wall=None):
        """rings: [(k,3)] 下から。pat(f,i,L)->型 or None（i は窓を開けてよい辺の通し番号、L はその総数）"""
        idx = np.cumsum(flags) - 1; L = int(flags.sum()); C = []; keys = []
        for f in range(len(rings) - 1):
            a, b = rings[f], rings[f + 1]; j = np.roll(np.arange(len(a)), -1); C.append(np.stack([a, a[j], b[j], b], 1)); keys += [(pat(f, int(idx[i]), L) if flags[i] and pat else None) for i in range(len(a))]
        s.cells(np.concatenate(C), keys, wall)
    def shaft(s, h, sec, r0, r1, floors, pat=None, twist=0., bulge=0., wall=None, belt=0, cap=True, sub=1, prof=None, plinth=0.):
        """sec: 単位半径の断面 (P,flags)。r0→r1、階数、ねじり（rad、全高）、bulge: 中ほどのふくらみ。prof(t)->半径の倍率。belt: 何階ごとに帯"""
        P, fl = sec; n = floors * sub; t = np.linspace(0, 1, n + 1); R = (r0 + (r1 - r0) * t) * (1 + bulge * np.sin(np.pi * t)) * (np.array([prof(q) for q in t]) if prof else 1); z = s.z + h * t; g = [s.ring(spin(P, twist * q) * k, y) for q, k, y in zip(t, R, z)]
        if plinth: g0 = [s.ring(P * R[0] * 1.04, s.z - plinth)]; s.rows([g0[0], g[0]], fl, None, wall)
        s.rows(g, fl, (lambda f, i, L: pat(f // sub, i, L) if f % sub == 0 else None) if pat and sub > 1 else pat, wall)
        if belt:
            for f in range(belt, floors, belt): q = f * sub; s.band(z[q] - .2, (P, fl), R[q], .28, .55, tw=twist * t[q])
        s.z += h; s.R = float(R[-1]); s.sec = sec; s.tw = twist
        if cap: s.cap(g[-1], wall)
        return s
    def cap(s, ring, wall=None, up=True): q = K.poly(ring[:, :2], z=float(ring[0, 2]), flip=not up, mat=wall or s.m['wall']); s.o.append(q)
    def prof(s, sec, r, pr, mat='trim', tw=0.):
        """断面にそって輪郭 pr=[(外への張り出し, z)] を回す（下から外を通って上へ）。始点と終点は壁の中"""
        P = spin(sec[0], tw); n = P / (np.linalg.norm(P, axis=1, keepdims=True) + 1e-9); G = np.stack([s.ring(P * r + n * d, z) for d, z in pr], 0); s.o.append(K.grid(G, wrapv=True, flip=True, mat=s.m.get(mat, mat))); return s
    def band(s, z, sec, r, out=.3, h=.6, mat='trim', tw=0.): return s.prof(sec, r, [(-.05, z), (out, z + h * .15), (out, z + h * .85), (-.05, z + h)], mat, tw)
    def cornice(s, out=1., h=1.4, mat='trim', corb=0, cs=.5):
        """張り出し（もちおくり付き）。上面は平ら。以後の半径が増える"""
        z, r = s.z, s.R; s.prof(s.sec, r, [(-.05, z), (out * .35, z + h * .25), (out * .5, z + h * .55), (out, z + h * .7), (out, z + h), (-r * .9, z + h)], mat, s.tw)
        if corb:
            for a in np.arange(corb) * 360 / corb: s.o.append(K.box(cs, out * .9 + .2, h * .8, mat=s.m['wall']).warp(lambda P: np.c_[P[:, 0], np.where(P[:, 1] < 0, P[:, 1] * (.25 + .75 * P[:, 2] / (h * .8)), P[:, 1]), P[:, 2]]).move(0, -r - out * .42, z - h * .25).rot('z', a))
        s.z += h; return s
    def balcony(s, out=1.6, posts=24, rail='wall', brk=12, h=1.15):
        """床・腕木・欄干。塔の胴はそのまま上へ続く"""
        z, r = s.z, s.R; c = ngon(max(12, posts // 2)); P = c; s.prof(P, r, [(-.4, z - .9), (out * .4, z - .45), (out, z - .15), (out, z + .18), (-.6, z + .18)], 'trim')
        if rail == 'wall': s.prof(P, r + out, [(-.05, z + .15), (.05, z + h), (-.22, z + h), (-.22, z + .15)], 'wall')
        else:
            s.prof(P, r + out - .1, [(-.12, z + h - .14), (.08, z + h - .14), (.08, z + h), (-.12, z + h), (-.12, z + h - .14)], 'trim'); k = posts; a = np.arange(k) * TAU / k
            for q in a: s.o.append(K.box(.14, .14, h, mat=s.m['trim']).move((r + out - .16) * math.cos(q), (r + out - .16) * math.sin(q), z + .1))
        for q in np.arange(brk) * 360 / max(brk, 1): s.o.append(K.box(.35, out * .95, 1.5, mat=s.m['trim']).warp(lambda P: np.c_[P[:, 0], np.where(P[:, 1] < 0, P[:, 1] * (.1 + .9 * (P[:, 2] / 1.5) ** 1.5), P[:, 1]), P[:, 2]]).move(0, -r - out * .42, z - 1.75).rot('z', q))
        return s
    def gallery(s, h, r, n, core=0., shape='pointed', deep=.8, pier=.28, top=.18, wall=None, lamp=True):
        """吹き放ちの回廊。向こうの空が透ける。core>0 で中心の柱"""
        P, f = ngon(n); z = s.z; a = s.ring(P * r, z); b = s.ring(P * r, z + h); W = 2 * r * math.sin(math.pi / n); s.cap(s.ring(P * r, z + .02), wall); s.rows([a, b], f, lambda *_: tuple(dict(kind='open', shape=shape, w=round(W * (1 - pier), 2), h=round(h * (1 - top), 2), z=0., deep=deep).items()), wall); s.cap(b, wall); s.cap(s.ring(P * r * .98, z + h - .05), wall, False)
        if core: s.o.append(K.cyl(core, h, 10, mat=s.m['wall'], z=z))
        if lamp: s.o.append(K.lathe([(1e-3, z + h * .45), (r * .10 + .2, z + h * .52), (r * .10 + .2, z + h * .66), (1e-3, z + h * .74)], 8, 'lamp_glow')); s.o.append(K.cyl(.06, h * .3, 5, mat='iron', z=z + h * .72))
        s.z += h; s.R = r; s.sec = (P, f); s.tw = 0.; return s
    def crenel(s, n=None, h=1.6, w=1.2, t=.45, shape='step', out=0., mat=None):
        """環の胸壁"""
        r = s.R + out; n = n or max(6, int(TAU * r / (w * 1.7))); q = {'step': [[-.5, 0], [.5, 0], [.5, .4], [.26, .4], [.26, .75], [.1, .75], [0, 1], [-.1, .75], [-.26, .75], [-.26, .4], [-.5, .4]], 'tri': [[-.5, 0], [.5, 0], [.42, .4], [0, 1], [-.42, .4]], 'round': [[-.5, 0], [.5, 0], [.46, .5], [.25, .88], [0, 1], [-.25, .88], [-.46, .5]]}[shape]; m = K.extrude(np.array(q) * [w, h], t, (), mat or s.m['wall']).rot('x', 90).move(0, -r + t, s.z)
        s.o += [m.rot('z', 360 * k / n) for k in range(n)]; s.prof(ngon(max(n, 12)), r, [(0, s.z - .1), (0, s.z + .5), (-t, s.z + .5), (-t, s.z - .1)], mat or 'wall'); return s
    def dome(s, r, kind='onion', h=1., mat=None, ribs=0, rib=.06, twist=0., n=28, rings=14, drum=0., fin=1., wins=0, inlay=None):
        mat = mat or s.m['roof']
        if drum:
            k = max(8, wins); s.sec = ngon(k); s.R = r
            s.shaft(drum, ngon(k), r * 1.0, r * .98, 1, (lambda f, i, L: tuple(dict(w=.9, h=drum * .62, z=drum * .16, deep=.35).items())) if wins else None); s.band(s.z - .35, ngon(k), r, .28, .4)
        p = K.spline(K.DOMES[kind], rings); p[:, 0] = np.maximum(p[:, 0], 0) * r; p[:, 1] *= r * h; p[-1, 0] = 1e-3; p[:, 1] += s.z - .05; q = K.lathe(p - [0, 0], n, mat, ribs, rib, 0.)
        if inlay: # うねの谷に金の筋
            e = p[:-1]; q = join([q] + [K.tube(np.c_[(e[:, 0] + .02) * math.cos(a), (e[:, 0] + .02) * math.sin(a), e[:, 1]], np.maximum(.016 * r, .06) * np.linspace(1.2, .5, len(e)), 5, inlay) for a in np.arange(ribs) * TAU / ribs])
        if twist: c = s.z; q = q.warp(lambda P: _tw(P, twist, c))
        s.o.append(q); s.z = float(p[-1, 1]) - r * .02
        if fin: s.finial(r * .55 * fin)
        return s
    def finial(s, h, mat='gold'): s.o.append(finial(h, mat).move(0, 0, s.z - .02 * h)); s.z += h; return s
def _tw(P, t, z0): a = t * (P[:, 2] - z0); c, q = np.cos(a), np.sin(a); return np.c_[P[:, 0] * c - P[:, 1] * q, P[:, 0] * q + P[:, 1] * c, P[:, 2]]
def finial(h, mat='gold'):
    """遠目の月飾り（軽い）"""
    p = np.array([(1e-4, 0), (.10, 0), (.045, .10), (.12, .22), (.05, .34), (.035, .40), (.075, .46), (.022, .58), (1e-4, .64)]) * h; a = np.linspace(-2.35, 2.35, 13); R = .21 * h; c = np.stack([R * np.sin(a), 0 * a, .84 * h - R * np.cos(a)], -1); w = .05 * h * np.cos(a / 2.4 * 1.42) ** .7 + .004 * h; return K.lathe(p, 8, mat) + K.tube(c, w, 5, mat)
@lru_cache(None)
def _cl(name, var): return np.load(cache('cloth_lib.npz'))[f'{name}{var}']
def cloth(name, w=1., d=1., h=1., mat='cloth_saffron', var=0, n=10, thick=.03):
    """布の書棚を間引いた軽い版（表裏と縁つき）"""
    P = _cl(name, var); i = np.linspace(0, P.shape[0] - 1, n).round().astype(int); j = np.linspace(0, P.shape[1] - 1, n).round().astype(int); P = P[i][:, j] * [w, d, h]; N = np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1)); N /= np.linalg.norm(N, axis=-1, keepdims=True) + 1e-9; A, B = P + N * thick / 2, P - N * thick / 2; I = np.arange(n * n).reshape(n, n); e = np.concatenate([I[:-1, 0], I[-1, :-1], I[1:, -1][::-1], I[0, 1:][::-1]]); f = np.roll(e, -1); k = n * n
    return K.grid(A, mat=mat) + K.grid(B, flip=True, mat=mat) + K.quads(np.concatenate([A.reshape(-1, 3), B.reshape(-1, 3)]), np.stack([e, f, f + k, e + k], -1), names=[mat])
def light(m, cell):
    """頂点を格子にまとめて軽くする（人・らくだ・布の遠景用）"""
    P = m.P; q = np.floor(P / cell).astype(np.int64); u, inv = np.unique(q, axis=0, return_inverse=True); inv = inv.ravel(); c = np.bincount(inv); V = np.stack([np.bincount(inv, P[:, k]) / c for k in range(3)], -1); T = np.bincount(inv, m.T) / c; F = inv[m.F]; ok = (F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2]); F, M = F[ok], m.M[ok]; _, i = np.unique(np.sort(F, 1), axis=0, return_index=True); return Mesh(V, F[i], M[i], m.names, T)
def flatroof(w, d, z, ph=.8, t=.35, mat='adobe', sink=.0, x=0., y=0.):
    """屋上: 胸壁の内側と床"""
    a = K.rbox_outline(w, d, 0); b = K.rbox_outline(w - 2 * t, d - 2 * t, 0); g = np.stack([np.c_[a, np.full(4, z)], np.c_[a, np.full(4, z + ph)], np.c_[b, np.full(4, z + ph)], np.c_[b, np.full(4, z + .05)]], 0); return (K.grid(g, wrapv=True, flip=True, mat=mat) + K.poly(b, z=z + .05, mat=mat)).move(x, y, 0)
def pt(**k): return tuple(sorted(k.items(), key=lambda q: q[0]))
def leafy(r=1., seed=0, n=10, mat='leaf_green', flower=None):
    """遠目でも詰まって見える茂み: 芯の塊＋大きめの葉（1枚ずつ立体）"""
    g = np.random.default_rng(seed); m = int(26 + n * 6); d = g.normal(size=(m, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); d[:, 2] = np.abs(d[:, 2]) * .95; b = 1 + .22 * np.sin(d[:, 0] * 5 + seed) * np.cos(d[:, 1] * 4 + seed * 2); c = d * (r * .80 * b * g.uniform(.92, 1.12, m))[:, None]; t = np.cross(d, g.normal(size=(m, 3))); t /= np.linalg.norm(t, axis=1, keepdims=True); q = np.cross(d, t); z = r * .21 * g.uniform(.7, 1.3, m)[:, None]; V = np.stack([c - t * z, c - q * z * .5 + d * z * .4, c + q * z * .5 + d * z * .4, c + t * z + d * z * .3, c - d * z * .2], 1).reshape(-1, 3); f = np.array([[0, 1, 3], [0, 3, 2], [1, 0, 4], [3, 1, 4], [2, 3, 4], [0, 2, 4]]); core = K.rock(.80 * r, seed, 1, .5, .95, mat).tint(-.30); core.P[:, 2] = np.maximum(core.P[:, 2], -.05 * r); o = [core, Mesh(V, (np.arange(m)[:, None, None] * 5 + f[None]).reshape(-1, 3), names=[mat], T=np.repeat(g.uniform(-.3, .35, m), 5))]
    if flower: o += [K.dome(r * .09, 'hemi', .9, 5, flower, rings=3).move(*(x * 1.12)) for x in c[:14]]
    return join(o)
def vine(w, h, seed=0, mat='leaf_green', flower=None, n=9):
    """壁から垂れるつる草: 長さの違う茎が何本も下がり、葉の束が茎に付く（葉は1枚ずつ立体）。上端 z=0、壁は +y 側"""
    r = np.random.default_rng(seed); o = []; k = max(3, int(w * 2.4)); V, T, B = [], [], []; f = np.array([[0, 1, 3], [0, 3, 2], [1, 0, 4], [3, 1, 4], [2, 3, 4], [0, 2, 4]])
    for i in range(k):
        x = (i + .5 + r.uniform(-.4, .4)) / k - .5; H = h * (.35 + .65 * r.random() ** .8) * (1 - .5 * abs(2 * x) ** 2); t = np.linspace(0, 1, 7); ph = r.uniform(0, 6); c = np.stack([x * w + .14 * np.sin(t * 5 + ph) * t, -.10 - .05 * np.sin(t * 4 + ph), .12 - H * t], -1); o.append(K.tube(c, .022, 4, 'wood_dark')); m = max(5, int(H / .13)); q = np.sort(r.random(m)) ** .9
        for v in q: # 葉: 壁から外へ反る小さなひし形
            g = r.uniform(.11, .20) * (1.15 - .45 * v); p = np.array([np.interp(v, t, c[:, j]) for j in range(3)]) + [r.normal(0, .10), -abs(r.normal(.02, .06)), 0]; a = r.uniform(-1.1, 1.1); d = np.array([math.sin(a), -.35, -math.cos(a)]); s_ = np.array([math.cos(a), r.uniform(-.3, .3), math.sin(a)]); u = np.array([0, -.35, .1]); V.append([p - d * g * .5, p - s_ * g * .62 + u * g * .5, p + s_ * g * .62 + u * g * .5, p + d * g * 1.15, p + [0, .03, 0]]); T.append(r.uniform(-.28, .22) + .15 * v); B.append(p)
    V = np.array(V).reshape(-1, 3); o.append(Mesh(V, (np.arange(len(T))[:, None, None] * 5 + f[None]).reshape(-1, 3), names=[mat], T=np.repeat(T, 5)))
    if flower: o += [K.dome(.085, 'hemi', .8, 6, flower, rings=3).rot('x', 90).move(*(B[j] + [0, -.05, 0])) for j in r.choice(len(B), min(12, len(B)), replace=False)]
    return join(o)

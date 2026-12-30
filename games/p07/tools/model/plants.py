"""木・麦・花。葉も花びらも一枚ずつ面で作る。

FLORA[name] = (位置, 法線, 色, ゆれ, 面)   色は線形。ゆれ = (風で動く重み, 位相)
幹は village の素材で描くので、Mesh として TRUNK に入れる。
"""
from kit import *

FLORA = {}; TRUNK = {}


class Flora:
    def __init__(s): s.p, s.n, s.c, s.w, s.i, s.k = [], [], [], [], [], 0
    def add(s, P, N, C, W, I): P = np.asarray(P, float); m = len(P); s.p.append(P); s.n.append(np.broadcast_to(np.asarray(N, float), (m, 3))); s.c.append(np.broadcast_to(np.asarray(C, float), (m, 3))); s.w.append(np.broadcast_to(np.asarray(W, float), (m, 2))); s.i.append(np.asarray(I) + s.k); s.k += m
    def out(s): return tuple(np.concatenate(q) for q in (s.p, s.n, s.c, s.w, s.i))


def leaves(f, base, d, nrm, size, col, w, rich, g, shape=(.37, .235)):
    """葉をまとめて置く。base=付け根 d=伸びる向き nrm=面の向き（すべて n×3）"""
    n = len(base); t = unit(np.cross(nrm, d)); u = unit(np.cross(d, t)); s = size[:, None]
    if rich: pts = [base, base + d * s * .34 + t * s * shape[0] + u * s * .05, base + d * s * .72 + t * s * shape[1] + u * s * .02, base + d * s, base + d * s * .72 - t * s * shape[1] + u * s * .02, base + d * s * .34 - t * s * shape[0] + u * s * .05, base + d * s * .5 - u * s * .05]; tri = [(6, 0, 1), (6, 1, 2), (6, 2, 3), (6, 3, 4), (6, 4, 5), (6, 5, 0)]; sh = [.8, .95, 1.05, 1.12, 1.05, .95, .86]
    else: pts = [base, base + d * s * .44 + t * s * .335, base + d * s * 1.20, base + d * s * .44 - t * s * .335]; tri = [(0, 1, 2), (0, 2, 3)]; sh = [.8, 1, 1.12, 1]
    m = len(pts); P = np.stack(pts, 1).reshape(-1, 3); N = np.repeat(nrm, m, 0); C = np.repeat(col, m, 0) * np.tile(sh, n)[:, None]; W = np.repeat(w, m, 0); I = (np.array(tri)[None] + (np.arange(n) * m)[:, None, None]).reshape(-1, 3); f.add(P, N, C, W, I)


def branches(g, base, d, L, r, depth, up, spread, out, tips):
    """枝分かれ。out に管の道すじ、tips に葉の付く所"""
    n = 5; p = [base]; q = d
    for k in range(n): q = unit(q + g.normal(size=3) * .13 + A(0, up, 0) * .10); p.append(p[-1] + q * L / n)
    out.append((np.array(p), np.linspace(r, r * .55, n + 1), depth))
    if depth == 0: tips += p[2:]; return
    if depth <= 1: tips += p[3:]
    m = 3 if depth > 1 else 4; a0 = g.random() * TAU
    for j in range(m): a = a0 + TAU * j / m + g.normal() * .3; t = unit(np.cross(q, (0, 1, .01))); b = np.cross(q, t); e = unit(q * np.cos(spread) + (t * np.cos(a) + b * np.sin(a)) * np.sin(spread)); branches(g, p[-1] if j else p[-2], e, L * (.72 + .12 * g.random()), r * .56, depth - 1, up, spread, out, tips)


def tree(name, seed, H, crown, trunk_h, trunk_r, col, leaf, n0, n1, spread=.75, depth=3, up=.4, fruit=None):
    g = np.random.default_rng(seed); path, tips = [], []; n = 6; p = [A(0, -.3, 0)]; q = A(0, 1, 0)
    for k in range(n): q = unit(q + g.normal(size=3) * A(.07, 0, .07)); p.append(p[-1] + q * (trunk_h + .3) / n)
    rr = trunk_r * np.array([1.75, 1.18, 1.02, .95, .9, .84, .78])
    m = Mesh(); m.tube(p, rr, 11, 'weathered', (.80, .72, .62), uvv=2)
    for j in range(5): a = j * TAU / 5 + .3 * g.normal(); m.tube([A(0, .32, 0) + A(np.sin(a), 0, np.cos(a)) * trunk_r * .7, A(np.sin(a) * trunk_r * 1.7, .06, np.cos(a) * trunk_r * 1.7), A(np.sin(a) * trunk_r * 2.9, -.14, np.cos(a) * trunk_r * 2.9)], [trunk_r * .42, trunk_r * .34, trunk_r * .12], 6, 'weathered', (.76, .69, .60))
    c = A(*crown[0]); R = A(*crown[1])
    for j in range(4): a = TAU * j / 4 + g.normal() * .3; branches(g, p[-1] if j < 3 else p[-2], unit(A(np.sin(a) * np.sin(spread), np.cos(spread), np.cos(a) * np.sin(spread))), R[0] * .62, trunk_r * .52, depth - 1, up, spread, path, tips)
    m.tube([p[-1], p[-1] + A(0, H * .18, 0), p[-1] + A(.1, H * .32, .05)], [trunk_r * .7, trunk_r * .4, trunk_r * .15], 8, 'weathered', (.80, .72, .62))
    for q, r, dp in path:
        if dp >= 1: m.tube(q[::1] if dp > 1 else q[::2], r[::1] if dp > 1 else r[::2], 7 if dp > 1 else 5, 'weathered', (.76, .68, .58), cap=False)
    TRUNK[name] = m
    # 葉：葉むらの塊をまず決め、塊の表面に多く付ける
    nb = 16 if name != 'poplar' else 22; b = unit(g.normal(size=(nb * 6, 3))); keep = [0]
    for i in range(1, len(b)):
        if len(keep) < nb and min(np.linalg.norm(b[i] - b[k]) for k in keep) > (.62 if name != 'poplar' else .45): keep.append(i)
    b = b[keep] * (.50 + .18 * g.random((len(keep), 1))); b = np.concatenate([b, [[0, .1, 0]]]); br = .40 + .16 * g.random(len(b)); br[-1] = .52
    for lod, cnt in (('', n0), ('_1', n1)):
        f = Flora(); k = g.choice(len(b), cnt * 3, p=br ** 2 / (br ** 2).sum()); o = unit(g.normal(size=(cnt * 3, 3)) + A(0, .25, 0)); rad = br[k] * (.62 + .40 * g.random(cnt * 3) ** .4); q = b[k] + o * rad[:, None]; inside = np.min(np.linalg.norm(q[:, None] - b[None], axis=2) / br[None], 1); sel = np.argsort(-inside + .25 * g.random(cnt * 3))[:cnt]; q, o, inside, k = q[sel], o[sel], inside[sel], k[sel]
        P = c + q * R; N = unit(o * .75 + unit(q) * .55 + g.normal(size=(cnt, 3)) * .22); D = unit(np.cross(N, g.normal(size=(cnt, 3))) + A(0, -.35, 0)); e = np.clip(np.linalg.norm(q, axis=1), 0, 1.15); ao = np.clip(.30 + .70 * ss(.62, 1.02, inside) * ss(.25, .95, e) + .16 * q[:, 1], .22, 1.1); hue = g.random((cnt, 1)); C = lerp(A(*col[0]), A(*col[1]), hue) * (.82 + .36 * g.random((cnt, 1))) * ao[:, None]; big = leaf * (1 if lod == '' else np.sqrt(n0 / n1) * 1.08); W = np.stack([.25 + .75 * e, g.random(cnt)], 1)
        cp, ci = icosphere(2 if lod == '' else 1)   # 葉むらの芯：中が透けないように、暗い緑の塊を入れる
        for bb, rr_ in zip(b, br): qq = cp * (1 + .42 * fbm(cp * 2.9 + bb * 5, 3, seed))[:, None] * rr_ * .54; f.add(c + (bb + qq) * R, unit(cp + unit(bb + 1e-3) * .5), lerp(A(*col[0]) * .34, A(*col[0]) * .80, ss(-.7, .9, cp[:, 1:2] + bb[1] * .5)) * (.7 + .6 * g.random((len(cp), 1))), np.stack([.25 + .6 * np.clip(np.linalg.norm(bb + qq, axis=1), 0, 1), 0 * cp[:, 0] + .5], 1), ci)
        leaves(f, P, D, N, big * (.8 + .45 * g.random(cnt)), C, W, lod == '', g)
        if lod == '':   # 小枝ごとに 2 枚目
            leaves(f, P + D * leaf * .2, unit(D + np.cross(N, D) * .9), unit(N + g.normal(size=(cnt, 3)) * .3), big * (.7 + .4 * g.random(cnt)), C * .95, W, True, g)
        if fruit:
            fi = np.where((inside > .92) & (q[:, 1] < .55))[0][:46 if lod == '' else 30]
            for i in fi: ps, I = icosphere(1 if lod == '' else 0); f.add(P[i] + N[i] * .05 + A(0, -.07, 0) + ps * fruit[1], ps, lerp(A(*fruit[0]), A(*fruit[2]), ss(-.3, .8, ps[:, 0:1] * .5 + ps[:, 1:2])), W[i], I)
        FLORA[name + lod] = f.out()


def flower(name, seed, stem, heads, col, core, kind, n, h, leafc=(.13, .24, .05)):
    """一株。kind: 'cup' けし 'star' ひなぎく・矢車菊 'spike' ラベンダー"""
    for lod in (0, 1):
        g = np.random.default_rng(seed); f = Flora()
        for j in range(n if lod == 0 else max(2, n * 2 // 3)):
            a = g.random() * TAU; r = .13 * np.sqrt(g.random()); b = A(np.sin(a) * r, 0, np.cos(a) * r); lean = A(np.sin(a), 0, np.cos(a)) * .22 * g.random(); H = h * (.7 + .45 * g.random()); q = [b, b + lean * H * .4 + A(0, H * .55, 0), b + lean * H + A(0, H, 0)]; ph = g.random(); t = unit(np.cross(q[2] - q[0], (np.cos(a), 0, -np.sin(a) + .01)))
            wv = [(0, ph), (.35, ph), (1, ph)]; sw = .0035 if lod == 0 else .006; f.add([q[0] - t * sw, q[0] + t * sw, q[1] - t * sw, q[1] + t * sw, q[2] - t * sw * .6, q[2] + t * sw * .6], unit(A(np.sin(a), .5, np.cos(a))), np.array(stem) * np.array([.6, .6, .85, .85, 1.1, 1.1])[:, None], np.repeat(wv, 2, 0), [(0, 1, 3), (0, 3, 2), (2, 3, 5), (2, 5, 4)])
            up = unit(q[2] - q[1] + A(0, .25, 0) + A(.35, 0, .2) * (g.random() - .3)); e = unit(np.cross(up, (.3, 0, 1))); k = np.cross(up, e); c = q[2]; R = heads * (.8 + .4 * g.random()); tn = .85 + .3 * g.random()
            if kind == 'spike':
                m = 9 if lod == 0 else 4
                for i in range(m):
                    y = i / m; d = c + up * (y * .085 - .03); 
                    for z in range(4 if lod == 0 else 2): w = z * TAU / (4 if lod == 0 else 2) + i * 1.1; o = e * np.cos(w) + k * np.sin(w); s = R * (1 - .55 * y); tt = np.cross(up, o); f.add([d, d + o * s + up * s * .5 + tt * s * .5, d + o * s * .9 + up * s * 1.3, d + o * s + up * s * .5 - tt * s * .5], unit(o + up * .4), np.array(col) * tn * (.75 + .4 * y), (1, ph), [(0, 1, 2), (0, 2, 3)])
                continue
            np_ = {'cup': 5, 'star': 12}[kind] if lod == 0 else {'cup': 4, 'star': 6}[kind]; lift = {'cup': .75, 'star': .10}[kind]
            for i in range(np_):
                w = TAU * i / np_ + ph; o = e * np.cos(w) + k * np.sin(w); tt = np.cross(up, o); wd = (.62 if kind == 'cup' else .15) * (1 if lod == 0 else 1.6); ln = R * (1 if kind == 'cup' else .95 + .15 * g.random()); mid = c + o * ln * .62 + up * ln * lift * .42; tip = c + o * ln * (.92 if kind == 'cup' else 1.) + up * ln * lift; no = unit(up * 1.0 - o * .35 * (1 if kind == 'cup' else .1)); cc = np.array(col) * tn; cs = np.stack([cc * .45, cc * .92, cc * 1.12, cc * 1.12, cc * .92]) if kind == 'cup' else np.stack([cc * .75, cc, cc * 1.05, cc * 1.05, cc])
                f.add([c + o * R * .08, mid + tt * ln * wd, tip + tt * ln * wd * .55, tip - tt * ln * wd * .55, mid - tt * ln * wd], no, cs, (1, ph), [(0, 1, 2), (0, 2, 3), (0, 3, 4)])
            if lod == 0: P, I = icosphere(0); f.add(c + up * R * .16 + P * R * (.20 if kind == 'cup' else .26) * np.array([1, .8, 1]), unit(P + up), np.array(core), (1, ph), I)
        for j in range(5 if lod == 0 else 2): a = g.random() * TAU; o = A(np.sin(a), 0, np.cos(a)); t = np.cross(o, (0, 1, 0)); L = h * (.35 + .3 * g.random()); f.add([o * .02, o * L * .35 + A(0, L * .55, 0) + t * .012, o * L * .8 + A(0, L * .75, 0), o * L * .35 + A(0, L * .55, 0) - t * .012], unit(o * .4 + A(0, 1, 0)), np.array(leafc) * np.array([.6, 1, 1.25, 1])[:, None], [(0, 0), (.3, 0), (.6, 0), (.3, 0)], [(0, 1, 2), (0, 2, 3)])
        FLORA[name + ('_1' if lod else '')] = f.out()


def wheat():
    """麦。一株 3 本。穂は粒と芒を立体で持つ"""
    for var in range(3):
        for lod in (0, 1):
            g = np.random.default_rng(60 + var); f = Flora()
            for j in range(3):
                a = g.random() * TAU; r = .055 * np.sqrt(g.random()) + .01; b = A(np.sin(a) * r, 0, np.cos(a) * r); H = .84 * (.88 + .22 * g.random()); ln = A(np.sin(a * 1.7), 0, np.cos(a * 1.7)); q = [b, b + ln * .02 + A(0, H * .5, 0), b + ln * .055 + A(0, H * .86, 0), b + ln * .115 + A(0, H, 0)]; ph = g.random(); ws = [0, .32, .8, 1.]; tn = .86 + .28 * g.random(); st = np.array([(.30, .27, .085), (.52, .40, .135), (.70, .52, .20), (.76, .56, .22)]) * tn
                side = 2 if lod == 0 else 1
                for s in range(side): t = A(np.cos(a + s * 1.57), 0, -np.sin(a + s * 1.57)) * (.0040 if lod == 0 else .0062); n = unit(np.cross(t, (0, 1, 0)) + A(0, .3, 0)); f.add([p + e * t for p in q for e in (-1, 1)], n, np.repeat(st, 2, 0), np.repeat([(w, ph) for w in ws], 2, 0), [x for k in range(3) for x in ((k * 2, k * 2 + 1, k * 2 + 3), (k * 2, k * 2 + 3, k * 2 + 2))])
                d = unit(q[3] - q[2] + A(0, -.03, 0)); u = unit(np.cross(d, ln + A(.1, .2, .3))); v = np.cross(d, u); L = .098
                if lod == 0:
                    for i in range(7):
                        for o in ((u, -u) if i % 2 else (v, -v)): c = q[3] + d * L * (i + .2) / 7; s = .0125 * (1.12 - .065 * i); t = np.cross(d, o); f.add([c - d * s * .7, c + o * s + t * s * .62, c + o * s - t * s * .62, c + d * s * 1.9 + o * s * .55], np.stack([o - d * .5, o + t, o - t, o * .6 + d]), np.array([(.46, .29, .09), (.80, .56, .20), (.80, .56, .20), (.98, .76, .36)]) * tn, (1, ph), [(0, 1, 3), (0, 3, 2)]); e = c + d * .085 + o * .030; f.add([c + d * s + t * .0012, c + d * s - t * .0012, e], unit(o + d), np.array((.92, .72, .36)) * tn, (1, ph), [(0, 1, 2)])
                else:
                    pr = [(0, .006), (.3, .017), (.75, .014), (1.0, .002)]; f.add([q[3] + d * L * y + o * w for y, w in pr for o in (u, v, -u, -v)], np.concatenate([[unit(o) for o in (u, v, -u, -v)] for _ in pr]), np.repeat([(.52, .34, .11), (.80, .57, .21), (.90, .67, .28), (.98, .78, .38)], 4, 0) * tn, (1, ph), [x for k in range(3) for i in range(4) for x in ((k * 4 + i, k * 4 + (i + 1) % 4, k * 4 + 4 + (i + 1) % 4), (k * 4 + i, k * 4 + 4 + (i + 1) % 4, k * 4 + 4 + i))]); f.add([q[3] + d * L * .7 + u * .004, q[3] + d * L * .7 - u * .004, q[3] + d * (L + .07) + u * .03, q[3] + d * (L + .07) - u * .03], unit(v + d), np.array((.92, .72, .36)) * tn, (1, ph), [(0, 1, 3), (0, 3, 2)])
                for i in range(2 if lod == 0 else 1):   # 枯れかけの葉
                    y = H * (.30 + .28 * i); w = a + 2 + i * 2.6; o = A(np.sin(w), 0, np.cos(w)); t = A(o[2], 0, -o[0]) * .0060; c = lerp(q[0], q[1], min(1, y / (H * .5))) if y < H * .5 else lerp(q[1], q[2], (y / H - .5) / .36); f.add([c - t, c + t, c + o * .07 + A(0, .085, 0) - t, c + o * .07 + A(0, .085, 0) + t, c + o * .19 + A(0, .035, 0)], unit(A(o[0] * .4, 1, o[2] * .4)), np.array([(.34, .30, .09), (.34, .30, .09), (.60, .46, .16), (.60, .46, .16), (.70, .50, .20)]) * tn, [(.3, ph), (.3, ph), (.5, ph), (.5, ph), (.8, ph)], [(0, 1, 3), (0, 3, 2), (2, 3, 4)])
            FLORA[f'wheat{var}' + ('_1' if lod else '')] = f.out()


def far():
    """遠くの木：葉むらの塊だけ"""
    g = np.random.default_rng(77)
    for name, k, col in (('farA', (1, .86, 1), (.105, .160, .040)), ('farB', (.42, 1.6, .42), (.095, .150, .045))):
      for lv, sf in ((2, ''), (1, '_1')):
        P, I = icosphere(lv); d = 1 + .42 * fbm(P * 2.1 + len(name) + ord(name[-1]), 3, 7); Q = P * d[:, None] * np.array(k); fn = np.cross(Q[I[:, 1]] - Q[I[:, 0]], Q[I[:, 2]] - Q[I[:, 0]]); N = np.zeros_like(Q); [np.add.at(N, I[:, j], fn) for j in range(3)]; N = unit(N + g.normal(size=N.shape) * .02); Q[:, 1] += k[1] * .92; f = Flora(); f.add(Q, N, np.array(col)[None] * (.45 + .75 * ss(-.9, .8, P[:, 1:2])) * (.8 + .5 * g.random((len(P), 1))), (.1, 0), I); FLORA[name + sf] = f.out()


def build():
    tree('linden', 3, 8.6, ((0, 5.9, 0), (3.5, 3.1, 3.5)), 2.7, .27, ((.105, .185, .030), (.205, .290, .055)), .205, 3300, 1150)
    tree('apple', 5, 4.4, ((0, 3.05, 0), (2.15, 1.5, 2.15)), 1.35, .15, ((.110, .190, .040), (.190, .280, .065)), .150, 2300, 800, spread=.95, fruit=((.62, .060, .040), .062, (.86, .34, .10)))
    tree('poplar', 8, 11.5, ((0, 6.8, 0), (1.25, 5.6, 1.25)), 2.0, .19, ((.095, .170, .032), (.170, .265, .060)), .185, 2000, 820, spread=.35, up=1.3)
    tree('olive', 11, 3.4, ((0, 2.35, 0), (1.75, 1.35, 1.75)), 1.0, .17, ((.150, .190, .085), (.260, .300, .150)), .135, 1700, 620, spread=.9)
    G = (.12, .21, .045)
    flower('poppy', 21, G, .046, (.80, .060, .028), (.05, .045, .03), 'cup', 5, .40); flower('daisy', 22, G, .030, (.88, .84, .74), (.86, .55, .06), 'star', 7, .24); flower('corn', 23, (.13, .22, .09), .028, (.10, .17, .66), (.12, .06, .30), 'star', 6, .42); flower('lav', 24, (.17, .24, .12), .013, (.30, .17, .56), (.3, .2, .5), 'spike', 13, .38, (.20, .27, .15))
    wheat(); far(); return FLORA
if __name__ == '__main__': build(); print({k: len(v[4]) for k, v in FLORA.items()}, {k: v.tris() for k, v in TRUNK.items()})

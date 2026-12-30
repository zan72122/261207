"""森・海・星の島。どの島も「手前（+z'）が図書館の側」の局所座標で組み、置き場所へ回して運ぶ。

  forest        … はじめから見えている岩と地面
  forest.1〜.3  … 本を一冊ひらくごとに育つもの（頂点ごとの anchor を中心に大きくなる）
"""
from arch import *
import hall
from hall import skirt

SPOT = dict(forest=(np.pi * 1.5, 30.0, .55), sea=(np.pi * .5, 30.0, -.55), star=(np.pi, 30.5, 1.7))   # 方角・距離・高さ


class Isle:
    def __init__(s, sc, nav, name, R):
        s.sc, s.nav, s.name, s.R = sc, nav, name, R; a, d, h = SPOT[name]; s.a = a; s.c = polar(a, d, h); s.yaw = a + np.pi; s.tag = dict(forest=2, sea=3, star=4)[name]; s.r = np.random.default_rng(sum(map(ord, name)))
    def W(s, p): return rot_y(np.asarray(p, float), s.yaw) + s.c
    def add(s, p, mat, step=0, light='vl', anchor=None, **k):
        for q in (p if isinstance(p, (list, tuple)) else [p]):
            q.turn(s.yaw).move(s.c); s.sc.add(q, mat, light, s.name + (f'.{step}' if step else ''), anchor=s.W(anchor if anchor is not None else (0, 0, 0)) if step else None, **k)
    def node(s, name, pivot, yaw, parts): s.sc.node(name, s.W(pivot), s.yaw + yaw, parts)
    def touch(s, id, kind, pos, stand=None, yaw=0.0, **k):
        if 'box' in k: yaw = yaw + s.yaw
        s.sc.touch(id, kind, s.W(pos), stand=None if stand is None else s.W(stand), yaw=yaw, area=s.name, **k)
    def block(s, x, z, r): p = s.W((x, 0, z)); s.nav.block_disk(p[0], p[2], r)
    def local(s, X, Z):
        dx, dz = X - s.c[0], Z - s.c[2]; c, n = np.cos(-s.yaw), np.sin(-s.yaw); return dx * c + dz * n, -dx * n + dz * c
    def walk(s, inside, h):
        """inside(x,z), h(x,z) は局所座標。橋も歩ける所に加える"""
        x, z = s.local(s.nav.X, s.nav.Z); keep = s.nav.tag; s.nav.tag = s.tag
        d0 = np.hypot(s.c[0], s.c[2]) - 14.1; m = (np.abs(x) < .72) & (z < d0 + 1.6) & (z > s.R - 2.8) & ((z < d0) | (s.nav.ok == 0)); t = np.clip((d0 - .4 - z) / (d0 - .4 - (s.R - .9)), 0, 1); hb = smooth(0, 1, t) * s.c[1] + .42 * np.sin(t * np.pi); s.nav.put(m, hb)
        m2 = inside(x, z); s.nav.put(m2, h(x, z) + s.c[1]); s.nav.tag = keep
    def lamp(s, pos, k, r=.08): s.sc.lamps.append((*s.W(pos), k, r))
    def leaves(s, lv, name):
        q = lv.copy(); q[:, :3] = s.W(q[:, :3]); q[:, 3:6] = rot_y(q[:, 3:6], s.yaw); s.sc.inst[name] = np.concatenate([s.sc.inst[name], q]) if name in s.sc.inst else q
    def put(s, name, rows):
        """小物の置き場 (x,y,z,...) を世界座標で足す"""
        q = np.array(rows, float); q[:, :3] = s.W(q[:, :3]); s.sc.inst[name] = np.concatenate([s.sc.inst[name], q]) if name in s.sc.inst else q


def ground(isl, h, radius, mat, tile, density=.8, nr=26, na=120, r0=0.0, tint=None):
    A = np.linspace(0, TAU, na + 1); t = np.linspace(0, 1, nr) ** .85; R = r0 + (radius(A)[:, None] - r0) * t[None]; X, Z = np.sin(A)[:, None] * R, np.cos(A)[:, None] * R; Y = h(X, Z)
    e = np.clip((t[None] - .93) / .07, 0, 1); Y = Y - hall.YDROP * e ** 2; P, UV = skirt(np.stack([X, Y, Z], -1), tile); g = grid(P, UV, flip=True); isl.add(g.tint(tint(g.pos)) or g if callable(tint) else g, mat, 0, 'lm', density=density, tint=None if callable(tint) else tint)


def path_strip(isl, pts, w, h, mat, step=0, lift=.022, tile=2.4):
    pts = np.array(pts, float); t = np.linspace(0, 1, 34); k = (len(pts) - 1) * t; i = np.minimum(k.astype(int), len(pts) - 2); f = (k - i)[:, None]
    q = pts.copy(); m = np.gradient(q, axis=0); a, b, c, d = q[i], q[i + 1], m[i], m[i + 1]; C = (2 * f ** 3 - 3 * f ** 2 + 1) * a + (f ** 3 - 2 * f ** 2 + f) * c + (-2 * f ** 3 + 3 * f ** 2) * b + (f ** 3 - f ** 2) * d
    T = norm(np.gradient(C, axis=0)); N = np.stack([T[:, 1], -T[:, 0]], 1); u = np.linspace(-1, 1, 9); wid = w / 2 * (1 + .14 * fbm3(np.stack([t * 9, 0 * t, 0 * t], 1), 2, 4)); XZ = C[:, None] + N[:, None] * (u[None, :, None] * (wid + .30)[:, None, None])  # 草地にとける余白をつける。石はシェーダーが 1 個ずつ選ぶ
    P = np.stack([XZ[..., 0], h(XZ[..., 0], XZ[..., 1]) + lift - .03 * np.abs(u)[None] ** 6, XZ[..., 1]], -1); isl.add(orient(grid(P, P[..., [0, 2]] / tile), P - np.array([0, 1, 0])), mat, step, 'lm')
    if isl.name != 'sea':   # ふちと終わりに草をかぶせて、石の途中で切れた線を隠す
        g = np.random.default_rng(len(pts) * 7 + int(w * 10)); G = []; n = int(np.linalg.norm(np.diff(C, axis=0), axis=1).sum() * 42)
        for _ in range(n): j = g.integers(0, 34); s = g.choice([-1, 1]); e = s * wid[j] * (1.06 + g.normal() * .11) + s * .02; x, z = C[j] + N[j] * e + T[j] * g.uniform(-.15, .15); G.append((x, float(h(np.array(x), np.array(z))), z, g.uniform(.40, .85), g.uniform(0, TAU), int(isl.name == 'star')))
        for _ in range(60): u_ = g.uniform(-1, 1); x, z = C[-1] + N[-1] * u_ * wid[-1] + T[-1] * g.normal() * .06; G.append((x, float(h(np.array(x), np.array(z))), z, g.uniform(.4, .8), g.uniform(0, TAU), int(isl.name == 'star')))
        isl.edge = getattr(isl, 'edge', []) + G


def scatter_rocks(isl, h, spots, mat='boulder', step=0, moss=.8, seed=1):
    for i, (x, z, s) in enumerate(spots):
        q = rock((s, s * .72, s * .9), seed * 31 + i, 3); up = smooth(.25, .8, q.nrm[:, 1])[:, None]; q.tint(lerp(np.array([1, .98, .95]), np.array([.62, .84, .42]), up * moss)); y = h(np.array(x), np.array(z)); isl.add(q.move(x, float(y) + s * .18, z), mat, step, anchor=(x, float(y), z))


def build(sc, nav):
    forest(Isle(sc, nav, 'forest', 9.2)); sea(Isle(sc, nav, 'sea', 9.4)); star(Isle(sc, nav, 'star', 8.8))


# ==== 森 =========================================================================================
def mushroom(H, R, r=None, dome=.62, spots=True, seed=0):
    """傘・ひだ・つば・柄。原点は地面。傘のふちは波うち、斑点は傘の肌に沿って割れた皮のかけら"""
    big = R > .3; r = r or R * .29; g = np.random.default_rng(seed); na = 60 if big else 22; ps = []; f1, f2 = g.uniform(0, TAU, 2); tilt = R * .05
    wob = lambda a: 1 + .035 * np.sin(a * 3 + f1) + .022 * np.sin(a * 5 + f2)
    # 柄：根もとがふくらみ、上へ細る
    t = np.linspace(0, 1, 18 if big else 8); pr = r * (1.0 + .62 * np.exp(-((t - .06) / .12) ** 2) + .10 * (1 - t) - .10 * t); st = lathe(np.stack([pr, H * .90 * t], 1), n=28 if big else 12, uv=(2, 1.0)); q = st.pos; an = np.arctan2(q[:, 0], q[:, 2]); q *= np.stack([1 + .035 * np.sin(an * 4 + q[:, 1] * 3 + f1), np.ones(len(q)), 1 + .035 * np.sin(an * 4 + q[:, 1] * 3 + f1)], 1); q[:, 0] += tilt * np.sin(q[:, 1] / H * 2.2); st.nrm = tri_normals(st.pos, st.tri); orient(st, np.stack([0 * q[:, 1], q[:, 1], 0 * q[:, 1]], 1)); ps.append(('fiber', st.tint(lerp(np.array([.72, .60, .42]), np.array([1.0, .94, .80]), smooth(0, .22, q[:, 1] / H)[:, None]))))
    # つば：柄から生えて垂れる薄い膜（表と裏）
    if big:
        a = np.linspace(0, TAU, 61); k = np.linspace(0, 1, 7); Rk = r * (.90 + .95 * k ** 1.25) * (1 + .05 * k * np.sin(a * 9 + f2)[:, None]); Yk = H * .72 - r * (.10 * k + .62 * k ** 2.2) * (1 + .10 * np.sin(a * 9 + f2 + 1)[:, None]) + .10 * r * np.sin(k * np.pi); P = np.stack([np.sin(a)[:, None] * Rk + tilt, Yk + 0 * a[:, None], np.cos(a)[:, None] * Rk], -1); UV = np.stack(np.broadcast_arrays(a[:, None] / TAU * 5, k[None] * .5), -1)
        up = grid(P, UV); orient(up, (0, -H, 0)); dn = grid(P - np.array([0, .006, 0]), UV); orient(dn, (0, H * 6, 0)); ps += [('fiber', up.tint((1.0, .94, .80))), ('fiber', dn.tint((.86, .78, .64)))]
    # 傘：上は丸く、ふちはゆるく巻きこむ
    nq = 22 if big else 9; q = np.linspace(0, 1, nq); rr = np.sin(q * np.pi / 2 * 1.0) ** .92; yy = np.cos(q * np.pi / 2) ** .80; a = np.linspace(0, TAU, na + 1); W = lerp(1, wob(a)[:, None], q[None] ** 2); lipq = np.array([1.012, 1.0, .965]); lipy = np.array([-.045, -.085, -.095]); Rc = np.concatenate([R * rr[None] * W, R * lipq[None] * wob(a)[:, None]], 1); Yc = np.concatenate([np.broadcast_to(R * dome * yy[None], (na + 1, nq)), np.broadcast_to(R * lipy[None], (na + 1, 3))], 1) + R * .030 * np.sin(a * 3 + f2)[:, None] * np.concatenate([q ** 3, np.ones(3)])[None]
    Y0 = H * .80; P = np.stack([np.sin(a)[:, None] * Rc + tilt, Y0 + Yc, np.cos(a)[:, None] * Rc], -1); v_ = np.concatenate([q, [1.03, 1.06, 1.08]]); cap = grid(P, np.stack(np.broadcast_arrays(a[:, None] / TAU * 3, v_[None] * 1.0), -1)); orient(cap, (tilt, Y0 - R * .1, 0)); vv = np.tile(v_, na + 1); c = lerp(np.array([.60, .035, .020]), np.array([.82, .13, .035]), smooth(.25, .92, vv)[:, None]); c = lerp(c, np.array([.88, .36, .11]), (smooth(.965, 1.06, vv) * .55)[:, None]); c = c * (1 + .16 * fbm3(cap.pos * 3.2 / R + seed, 3)[:, None]); ps.append(('cap', cap.tint(np.clip(c * 1.35, 0, 1.6))))
    # ひだ：放射状の薄い板を波で表す
    ng = na * 3 if big else na; a = np.linspace(0, TAU, ng * 2 + 1); z = np.where(np.arange(ng * 2 + 1) % 2, 1.0, 0.0); w = wob(a); P = np.stack([np.stack([np.sin(a) * R * k * (w if k > .6 else 1) + tilt, Y0 + y - z * d * R, np.cos(a) * R * k * (w if k > .6 else 1)], -1) for k, y, d in ((.968, -R * .095, .0), (.80, -R * .02, .055), (.55, R * .045, .050), (r / R * .88, R * .09, .02))], 1); gl = grid(P, np.stack(np.broadcast_arrays(a[:, None] * 3, np.array([0, .3, .6, .9])[None]), -1)); orient(gl, (0, H * 4, 0)); gl.tint(np.repeat(lerp(np.array([.60, .46, .32]), np.array([1.05, .95, .78]), z[:, None]), 4, 0)); ps.append(('fiber', gl))
    if spots:   # 斑点：大きさも形もふぞろい。頂上ほど大きい
        N_ = 34 if big else 9
        for i in range(N_):
            f = (i + .5) / N_; th = i * 2.39996 + g.uniform(-.35, .35); qq = np.clip(np.sqrt(f) * .96 + g.uniform(-.03, .03), .05, .97); s = R * lerp(.105, .040, f) * g.uniform(.65, 1.30); m, k = (14, 5) if big else (7, 3); an = np.linspace(0, TAU, m + 1); e = 1 + .16 * np.sin(an * 2 + g.uniform(0, 6)) + .10 * np.sin(an * 3 + g.uniform(0, 6)) + .07 * np.sin(an * 5 + g.uniform(0, 6)); e[-1] = e[0]; kk = np.linspace(0, 1, k); rx = np.sin(kk * np.pi / 2) ** .8; hh = np.cos(kk * np.pi / 2) ** .7 * s * .20 - s * .05
            du = (np.cos(an)[:, None] * rx * e[:, None] * s) / (R * np.pi / 2 * 1.02); dv = (np.sin(an)[:, None] * rx * e[:, None] * s) / np.maximum(R * np.sin(qq * np.pi / 2), .05 * R); Qv = np.clip(np.abs(qq + du), 0, 1.0); Th = th + dv; ww = lerp(1, wob(Th), Qv ** 2); r_ = R * np.sin(Qv * np.pi / 2) ** .92 * ww; y_ = R * dome * np.cos(Qv * np.pi / 2) ** .80 + R * .030 * np.sin(Th * 3 + f2) * Qv ** 3; nn = norm(np.stack([np.sin(Th) * Qv, 0 * Qv + .75 * (1.15 - Qv), np.cos(Th) * Qv], -1)); P = np.stack([np.sin(Th) * r_ + tilt, Y0 + y_, np.cos(Th) * r_], -1) + nn * hh[None, :, None]; b = grid(P, np.stack([du * 3 + i * .37, dv * .6], -1)); orient(b, (tilt, Y0 - R * .2, 0)); ps.append(('cap', b.tint((1.10, 1.02, .86))))
    out = {}
    for m, p in ps: out.setdefault(m, []).append(p)
    return [(join(v), m) for m, v in out.items()]


def fern(isl, h, x, z, s, step, seed):
    """羽のように切れ込んだ葉が放射状に出るしだ。小葉は先が細く、軽く垂れる"""
    r = np.random.default_rng(seed); y = float(h(np.array(x), np.array(z))); P, N, T, C, U = [], [], [], [], []
    for i in range(9):
        a = i / 9 * TAU + r.uniform(-.3, .3); L = s * r.uniform(.75, 1.15); k = 19; t = np.linspace(.03, 1, k); arch = r.uniform(1.9, 2.5); q0 = len(P)
        sp = np.stack([np.sin(t * 1.45) * L * .85, np.sin(t * arch) * L * .55, 0 * t], 1); tg = norm(np.gradient(sp, axis=0)); up = np.stack([-tg[:, 1], tg[:, 0], 0 * t], 1)
        for j in range(k):   # 軸
            for sd in (-1, 1): P.append(sp[j] + np.array([0, 0, sd * .0045 * (1.2 - t[j]) * (1 + s)])); N.append(up[j]); C.append(np.array([.13, .13, .03])); U.append((sd * .03, t[j]))
            if j: q = len(P) - 4; T += [(q, q + 1, q + 3), (q, q + 3, q + 2)]
        for j in range(1, k - 1):
            w = L * .30 * np.sin(np.clip(t[j] * .90 + .10, 0, 1) * np.pi) ** .75 * r.uniform(.92, 1.06); bw = L / k * .50
            for sd in (-1, 1):
                q = len(P); d = norm(tg[j] * .42 + np.array([0, -.10, sd])); e = tg[j]; c = lerp(np.array([.045, .125, .018]), np.array([.15, .30, .045]), t[j]) * r.uniform(.88, 1.12)
                for f, wd, dr in ((0, .55, 0), (.38, 1.0, .02), (.74, .62, .10)):
                    for ee in (-1, 1): P.append(sp[j] + d * w * f + e * ee * bw * wd * .5 + np.array([0, -.30 * w * f * f - .02 * w * abs(ee) * 0, 0])); N.append(norm(up[j] + np.array([0, .3, sd * .3]) + e * ee * .28)); C.append(c * (.80 + .35 * f)); U.append((.25 + ee * .10, f * .5 + j * .13))
                P.append(sp[j] + d * w + np.array([0, -.30 * w, 0])); N.append(norm(up[j] + np.array([0, .2, sd * .5]))); C.append(c * 1.25); U.append((.25, .5 + j * .13)); T += [(q, q + 1, q + 3), (q, q + 3, q + 2), (q + 2, q + 3, q + 5), (q + 2, q + 5, q + 4), (q + 4, q + 5, q + 6)]
        P[q0:] = list(rot_y(np.array(P[q0:]), a)); N[q0:] = list(rot_y(np.array(N[q0:]), a))
    g = Patch(P, N, U, T); g.tint(np.array(C)); isl.add(g.move(x, y, z), 'fern', step, anchor=(x, y, z))


def forest(I):
    r = I.r; R = I.R
    rad = lambda a: R + .55 * np.sin(np.asarray(a) * 3 + .8) + .30 * np.sin(np.asarray(a) * 7 + 2)
    def h(x, z):
        d = np.hypot(x, z); m = .55 * smooth(4.6, 8.0, d) * (.5 + .5 * np.sin(np.arctan2(x, z) * 3 + 1.2)) + .06 * np.sin(x * 1.1) * np.cos(z * 1.3); path = np.exp(-(x / 1.4) ** 2) * smooth(2, 4, z); return m * (1 - path) * smooth(1.0, 3.5, d) + 0.0
    ground(I, h, rad, 'meadow', 2.0, .8); hall.underside(I.sc, rad, 10.5, 12, -.45, I.c[0], I.c[2], I.c[1], 'forest', na=96, nt=20)
    path_strip(I, [(0, R - .15), (.25, 6.5), (-.3, 4.2), (0, 2.2), (.2, .2), (-.1, -2.2)], 1.5, h, 'mossstone'); scatter_rocks(I, h, [(-3.6, 6.0, .62), (3.9, 5.7, .75), (6.6, 2.2, .9), (-7.0, 1.0, .8), (6.4, -3.6, 1.0), (-5.6, -5.0, .9), (4.6, 6.4, .35), (-3.0, 6.7, .3)], seed=4)
    # うろのある大木：うろの中が本棚
    tx, tz = 0.0, -4.9; y = np.linspace(-.1, 6.6, 46); tr = np.stack([tx + .22 * np.sin(y * .5), y, tz - .20 * np.sin(y * .42)], 1)
    parts, lv, tips = grow_tree(23, tr, 1.42, gens=4, n0=9, length=4.3, spread=.8, up=.40, leaf_every=.15, leaf_from=2, flare=1.55, ratio=.34, ns=84, decay=8.0); T = parts[0]; p = T.pos; dx, dz = p[:, 0] - tx, p[:, 2] - tz; an = np.arctan2(dx, dz); rr = np.hypot(dx, dz); s = an * 1.5; yy = p[:, 1]
    edge = np.maximum(np.abs(s) - .80, np.where(yy > 1.72, np.hypot(s, yy - 1.72) - .80, .28 - yy)); mk = smooth(.05, -.10, edge) * (dz > 0); lip = np.exp(-(edge / .11) ** 2) * (dz > 0) * (yy > .15) * (yy < 2.8); k = 1 - .66 * mk + .07 * lip; T.pos = p.copy(); T.pos[:, 0] = tx + dx * k; T.pos[:, 2] = tz + dz * k; T.nrm = tri_normals(T.pos, T.tri); orient(T, np.stack([tr[np.clip(((yy + .1) / 6.7 * 45).astype(int), 0, 45)][:, 0], yy, tr[np.clip(((yy + .1) / 6.7 * 45).astype(int), 0, 45)][:, 2]], 1)); T.tint(1 - .45 * mk[:, None]); T.pos[:, 1] -= .60 * smooth(.40, -.10, T.pos[:, 1])
    I.add(parts, 'bark', 2, anchor=(tx, 0, tz)); I.leaves(lv, 'leaves_forest'); fr = 1.42 * 1.2
    for j, sy in enumerate((.46, .92, 1.36, 1.80)):
        w = 1.42 if sy < 1.6 else 1.30; b = rbox(w, .04, .62, .008, seg=(4, 1, 1)).move(tx + .05, sy, tz + fr - .42); I.add(b, 'oak', 2, anchor=(tx, 0, tz)); bx = tx - w / 2 + .10
        if j == 3: break
        while bx < tx + w / 2 - .08:
            if j == 1 and abs(bx - tx - .05) < .19: bx += .05; continue   # 眠っている本の席
            th = r.uniform(.03, .06); bh = r.uniform(.24, .34); I.put('books_forest', [(bx + th / 2, sy + .02 + bh / 2, tz + fr - .34 - r.uniform(0, .03), I.yaw, 0, th, bh, .22, r.integers(0, 16), 0, -2)]); bx += th + .002
    I.lamp((tx + .1, 1.5, tz + fr - .3), .9, .10); I.sc.data['hollow'] = [(*I.W((tx + .05, .94 + .17, tz + fr - .28)), I.yaw)]; I.block(tx, tz, 1.75)
    I.touch('hollow', 'hollow', (tx, 1.2, tz + 1.35), r=1.0, stand=(tx, 0, tz + 2.85)); I.touch('bigoak', 'treeShake', (tx, 3.4, tz + .8), r=1.2, stand=(tx + .7, 0, tz + 2.9))
    # まわりの木
    for i, (x, z, H, r0) in enumerate([(-6.7, -2.6, 5.2, .30), (6.9, -1.0, 5.8, .34), (-6.9, 3.4, 4.6, .26), (6.3, 4.2, 4.3, .25), (4.6, -6.6, 5.0, .28), (-4.4, -7.0, 4.8, .27)]):
        y0 = float(h(np.array(x), np.array(z))); y = np.linspace(-.15, H, 16); q = np.stack([x + .25 * np.sin(y * .7 + i), y0 + y, z + .22 * np.cos(y * .6 + i * 2) - .22 * np.cos(i * 2)], 1); pp, l2, _ = grow_tree(40 + i, q, r0, gens=3, n0=7, length=2.1, spread=.75, up=.45, leaf_every=.12, leaf_from=2, flare=1.7, ratio=.45, ns=16)
        I.add(pp, 'bark', 2, anchor=(x, y0, z)); l2[:, 6] *= .95; I.leaves(l2, 'leaves_forest'); I.block(x, z, r0 + .25); I.touch(f'tree{i}', 'treeShake', (x, y0 + 1.6, z), cyl=(.55, 3.0), base=I.W((x, y0, z)), stand=(x * .80, 0, z * .80), k=i)
    # 本がひっかかっている低い枝（tree2）。もとの木の形は変えずに 1 本足す
    b2 = next(t for t in I.sc.touches if t['id'] == 'tree2')['base']; g = np.random.default_rng(77); C = np.array([(.17, 1.60, -.06), (.25, 1.83, -.34), (.39, 2.00, -.66), (.55, 2.09, -.94), (.72, 2.20, -1.22), (.92, 2.40, -1.48), (1.06, 2.66, -1.66)]) + b2
    def loc(p): x, z = I.local(p[..., 0], p[..., 2]); return np.stack([x, p[..., 1] - I.c[1], z], -1)
    tw = [(C, np.linspace(.105, .030, 7)), (np.array([C[4], C[4] + (.20, .16, .06), C[4] + (.44, .40, .02)]), [.036, .024, .012]), (np.array([C[5], C[5] + (-.14, .16, -.14), C[5] + (-.22, .40, -.30)]), [.030, .020, .010])]
    I.add([tube(loc(q), np.array(w, float), n=10, uv=(.6, .5)) for q, w in tw], 'bark', 2, anchor=tuple(loc(np.array(b2)[None])[0])); q = []
    for c, r0 in ((C[6], .30), (tw[1][0][2], .26), (tw[2][0][2], .24), (C[5], .16)):
        for _ in range(26): d = norm(g.normal(size=3)); q.append((*(c + d * r0 * g.random() ** .5 + (0, .06, 0)), *norm(d + (0, .5, 0)), g.uniform(.76, 1.15)))
    I.sc.inst['leaves_forest'] = np.concatenate([I.sc.inst['leaves_forest'], np.array(q)])
    # きのこ：大きいものは跳ねる
    for i, (x, z, H, Rr) in enumerate([(-3.7, -.9, 1.15, .78), (-4.7, .5, .80, .56), (-3.1, .9, .56, .42), (-4.5, -2.1, .62, .46)]):
        y0 = float(h(np.array(x), np.array(z))); I.node(f'mush{i}', (x, y0 - .02, z), i * 1.3, mushroom(H, Rr, seed=i)); I.block(x, z, Rr * .55); I.touch(f'mush{i}', 'mushroom', (x, y0 + H * .72, z), r=Rr * 1.05, stand=(x + .95 + Rr * .3, 0, z + .55), node=f'mush{i}')
    small = [(5.0, -2.2), (5.4, -2.6), (4.7, -2.8), (2.4, -6.0), (-2.2, -6.2), (-1.9, -5.7), (3.3, 5.2), (3.6, 5.5), (-6.0, 5.0), (-5.7, 5.3)]
    for i, (x, z) in enumerate(small):
        y0 = float(h(np.array(x), np.array(z)))
        for q, m in mushroom(r.uniform(.14, .26), r.uniform(.09, .15), spots=i % 2 == 0, seed=i + 9): I.add(q.move(x, y0 - .01, z), m, 3, anchor=(x, y0, z))
    # しだ
    for i in range(26):
        a = r.uniform(0, TAU); d = r.uniform(5.4, 8.2); x, z = np.sin(a) * d, np.cos(a) * d
        if abs(x) < 1.6 and z > 0 or np.hypot(x - tx, z - tz) < 2.0: continue
        fern(I, h, x, z, r.uniform(.45, .8), 1, i)
    # 泉
    sx, sz = 3.7, .4; a = np.linspace(0, TAU, 41); RR = np.linspace(0, 1.05, 5); P = np.stack([sx + np.sin(a)[:, None] * RR[None], .075 + 0 * a[:, None] * RR[None], sz + np.cos(a)[:, None] * RR[None] * .85], -1); I.add(grid(P, np.stack([.34 * (1 - (RR[None] / 1.05) ** 4) + .02 + 0 * P[..., 0], 0 * P[..., 0]], -1), flip=True), 'water', 1, anchor=(sx, 0, sz), tint=(.30, .62, .55))
    for i in range(13): aa = i / 13 * TAU + r.uniform(-.1, .1); s = r.uniform(.20, .36); q = rock((s, s * .62, s), 300 + i, 2); up = smooth(.2, .8, q.nrm[:, 1])[:, None]; q.tint(lerp(np.array([1, .98, .95]), np.array([.62, .84, .42]), up * .7)); I.add(q.move(sx + np.sin(aa) * 1.16, .04, sz + np.cos(aa) * 1.0), 'boulder', 1, anchor=(sx, 0, sz))
    I.block(sx, sz, 1.25); I.touch('spring', 'water', (sx, .15, sz), r=1.0, stand=(sx - 1.75, 0, sz + .5))
    # 花のつぼみ（大きな一輪）と花畑
    bx, bz = 3.1, 3.7; I.sc.data['bud'] = [(*I.W((bx, float(h(np.array(bx), np.array(bz))), bz)), I.yaw)]; I.block(bx, bz, .45); I.touch('bud', 'bud', (bx, .75, bz), r=.75, stand=(bx - 1.15, 0, bz + .35))
    beds = [(-3.2, 3.6), (5.2, 2.2), (2.6, -3.4), (-5.9, -3.9)]; fl = []
    for b, (x, z) in enumerate(beds):
        for i in range(24):
            d = .20 * np.sqrt(i + .5) * 1.15; a = i * 2.39996; xx, zz = x + np.cos(a) * d + r.normal() * .05, z + np.sin(a) * d + r.normal() * .05; fl.append((xx, float(h(np.array(xx), np.array(zz))), zz, r.uniform(.8, 1.25), r.uniform(0, TAU), b, i, r.uniform(0, 1)))
        I.touch(f'bed{b}', 'flowers', (x, float(h(np.array(x), np.array(z))) + .25, z), r=1.05, stand=(x * .72, 0, z * .72), bed=b)
    I.put('flowers', fl)
    # 灯り：木の枝に吊るしたランタン
    for i, (x, z) in enumerate([(-6.2, 2.7), (5.7, 3.6), (6.1, -.6), (-6.0, -2.0)]):
        y0 = float(h(np.array(x), np.array(z))) + 1.9; lantern(I, (x, y0, z), 3, f'lantern{i}', (x * .78, 0, z * .78), (x, 0, z))
    grass(I, h, rad, 4600, lambda x, z: (np.abs(x) > .95) | (z < -2.4), avoid=[(tx, tz, 1.9), (sx, sz, 1.4)])
    I.walk(lambda x, z: np.hypot(x, z) < 7.55 + .55 * np.sin(np.arctan2(x, z) * 3 + .8), h)


def lantern(I, p, step, id, stand, foot):
    """曲がった鉄の竿に下がる灯り"""
    x, y, z = p; fx, _, fz = foot; d = norm(np.array([-x, 0, -z])) * .34; q = np.linspace(0, 1, 15); pole = np.stack([x + d[0] * np.sin(q ** 3 * np.pi / 2) - d[0], (y + .42) * np.minimum(q * 1.02, 1) + .10 * np.sin(np.clip(q - .8, 0, .2) * 15) - .0, z + d[2] * np.sin(q ** 3 * np.pi / 2) - d[2]], 1)
    I.add(tube(pole, np.linspace(.030, .014, 15), n=7, uv=(.1, 1)), 'brass', step, anchor=(x, 0, z)); I.add(tube(np.array([(x, y + .36, z), (x, y + .24, z)]), .006, n=5, uv=(.1, 1)), 'brass', step, anchor=(x, 0, z))
    cap = lathe([(.115, .115), (.10, .15), (.055, .20), (.02, .225), (.014, .25)], n=16, uv=(.5, 1)); bt = lathe([(.0, -.145), (.05, -.14), (.085, -.12), (.10, -.115), (.10, -.10)], n=16, uv=(.5, 1)); orient(bt, (0, .1, 0)); I.add(join([cap, bt] + [tube(np.array([(np.sin(a) * .095, -.11, np.cos(a) * .095), (np.sin(a) * .112, 0, np.cos(a) * .112), (np.sin(a) * .10, .12, np.cos(a) * .10)]), .006, n=4, uv=(.05, 1)) for a in np.arange(6) / 6 * TAU]).move(x, y, z), 'brass', step, anchor=(x, 0, z))
    I.add(ball(.088, 16, 10, 1.15).move(x, y, z), 'lampglass', step, anchor=(x, 0, z)); I.lamp((x, y, z), 1.5, .09); I.touch(id, 'lamp', (x, y, z), r=.42, stand=stand, lamp=len(I.sc.lamps) - 1)


def grass(I, h, rad, n, ok, avoid=(), kind=0):
    r = I.r; out = []
    while len(out) < n:
        a, d = r.uniform(0, TAU), np.sqrt(r.uniform(0, 1)); d *= float(rad(np.array(a))) - .25; x, z = np.sin(a) * d, np.cos(a) * d
        if not ok(x, z) or any(np.hypot(x - ax, z - az) < ar for ax, az, ar in avoid): continue
        if r.random() > .35 + .65 * smooth(2.5, 6.5, d): continue
        out.append((x, float(h(np.array(x), np.array(z))) - hall.YDROP * max(0, (d / float(rad(np.array(a))) - .93) / .07) ** 2, z, r.uniform(.45, 1.05) * (.7 + .5 * smooth(4, 8, d)), r.uniform(0, TAU), kind))
    for a in np.linspace(0, TAU, 460): # 縁から垂れる草
        a = a + r.normal() * .01; R1 = float(rad(np.array(a))); d = R1 - .02 - .60 * r.random(); x, z = np.sin(a) * d, np.cos(a) * d
        if abs(x) < .95 and z > 0: continue
        out.append((x, float(h(np.array(x), np.array(z))) - hall.YDROP * max(0, (d / R1 - .93) / .07) ** 2, z, r.uniform(.6, 1.1), r.uniform(0, TAU), kind))
    I.put('grass_' + I.name, out + getattr(I, 'edge', []))


# ==== 海 =========================================================================================
def coral(seed, H, spread=.7, r0=.07, gens=4):
    r = np.random.default_rng(seed); ps = []
    def go(p, d, rad, L, g):
        k = 4; q = [p]
        for i in range(k): d = norm(d + r.normal(size=3) * .16 + np.array([0, .10, 0])); q.append(q[-1] + d * L / k)
        q = np.array(q); r1 = rad * (.74 if g < gens else .60); ps.append(tube(q, np.linspace(rad, r1, k + 1) * (1 + .07 * np.sin(np.arange(k + 1) * 2.1 + rad * 90)), n=8 if g < 2 else 6, uv=(1, 2))); b = ball(r1 * 1.05, 8 if g < 3 else 6, 6 if g < 3 else 4); ps.append(b.move(q[-1]))  # 節は玉でつなぎ、先は枝より細い丸で終わる
        if g >= gens: return
        for j in range(r.integers(2, 4)): ax = norm(np.cross(d, r.normal(size=3))); d2 = rot_axis(d[None], ax, r.uniform(.35, .75) * spread * 1.3)[0]; go(q[-1] - d2 * rad * .25, d2, rad * .74, L * r.uniform(.66, .86), g + 1)
    for i in range(4): a = i / 4 * TAU + r.uniform(-.4, .4); go(np.array([np.sin(a) * r0, 0, np.cos(a) * r0]), norm(np.array([np.sin(a) * spread, 1, np.cos(a) * spread])), r0, H * .36, 1)
    g = join(ps); t = smooth(.2, 1.0, g.pos[:, 1:2] / H); return g, t


def table_coral(R, H, seed, col=(1, 1, 1)):
    """卓の珊瑚。薄い板がふちで反り返り、波うつ。ふちは育っている所なので白っぽい"""
    r = np.random.default_rng(900 + seed); ph = r.uniform(0, TAU, 6); a = np.linspace(0, TAU, 97); f = lambda a: 1 + .09 * np.sin(a * 3 + ph[0]) + .06 * np.sin(a * 7 + ph[1]) + .035 * np.sin(a * 13 + ph[2]) + .02 * np.sin(a * 24 + ph[3]); rr = R * f(a); rr[-1] = rr[0]
    q = np.linspace(0, 1, 15); A, Q = np.meshgrid(a, q, indexing='ij'); rad = rr[:, None] * Q; wav = R * Q ** 2.4 * (.07 * np.sin(A * 4 + ph[4]) + .035 * np.sin(A * 9 + ph[5])); top = H - .10 * R + .22 * R * Q ** 2.2 + wav + .006 * np.sin(Q * 30 + 2 * np.sin(A * 5)) + .010 * Q * np.sin(A * 48) * (Q > .2); th = .030 + .55 * R * (1 - Q) ** 2.6; bot = top - th
    e = np.linspace(0, np.pi, 7); lip = np.stack([np.stack([np.sin(a) * (rr + .016 * np.sin(k)), (top[:, -1] + bot[:, -1]) / 2 + .015 * np.cos(k), np.cos(a) * (rr + .016 * np.sin(k))], -1) for k in e], 1)
    P = np.concatenate([np.stack([np.sin(A) * rad, top, np.cos(A) * rad], -1), lip, np.stack([np.sin(A) * rad, bot, np.cos(A) * rad], -1)[:, ::-1]], 1); K = np.concatenate([Q, np.ones((97, 7)), Q[:, ::-1]], 1)
    ref = P * np.array([.97, 0, .97]); ref[..., 1] = np.concatenate([np.repeat((top + bot) / 2, 1, 1), np.repeat(((top + bot) / 2)[:, -1:], 7, 1), ((top + bot) / 2)[:, ::-1]], 1); m = orient(grid(P, np.stack([P[..., 0] * 2.2, P[..., 2] * 2.2 + P[..., 1]], -1)), ref)
    col = np.array(col, float); k = K.reshape(-1, 1); shade = np.concatenate([np.full((97, 15), 1.), np.full((97, 7), 1.), np.full((97, 15), .62)], 1).reshape(-1, 1); m.tint((col * (.72 + .28 * k) + (np.array([1.15, 1.08, 1.0]) - col) * smooth(.80, 1.0, k) * .55) * shade)
    st = lathe([(R * .30, 0), (R * .20, H * .22), (R * .16, H * .6), (R * .24, H - .20 * R)], n=20, uv=(1, 2)); st.tint(col * .62); return join([m, st])


def clam_half(R, up=True):
    """大きな二枚貝の片側。蝶番が原点、口は +z。放射状の太いひだと、波うつ厚い縁を持つ"""
    u = np.linspace(-1, 1, 73); t = np.linspace(0, 1, 18); U, T = np.meshgrid(u, t, indexing='ij'); an = U * 1.42; rib = np.cos(U * np.pi * 4.5); Rr = R * (.90 + .10 * np.cos(U * 1.4)) * (1 + .075 * rib * T ** 2.5); hw = .30 * R * (1 - T) ** 1.2   # 蝶番に幅を持たせる
    X = np.sin(an) * Rr * T * 1.10 + U * hw; Z = np.cos(an) * Rr * T + .10 * R * T; body = np.sin(np.clip(T * 1.02, 0, 1) ** .72 * np.pi) ** .85 * (1 - .50 * U ** 2); Y = R * (.40 * body + .055 * rib * T ** 1.1 * (1 - .15 * T)); Y += .030 * R * (1 if up else -1) * rib * T ** 8
    P = np.stack([X, Y, Z], -1); UV = np.stack([U * 2, T * 2], -1); P[..., 1] = np.maximum(P[..., 1], .004); N0 = grid(P, UV).nrm.reshape(P.shape); N0 *= np.sign(N0[..., 1].mean()); th = R * (.050 - .012 * T); In = P - np.array([0, 1.0, 0]) * th[..., None] * .9 - N0 * th[..., None] * .25
    o = orient(grid(P, UV), (0, -5 * R, .4 * R)); g_ = T.ravel(); lines = .82 + .13 * np.sin(g_ * 58 + np.sin(U.ravel() * 9) * .8) * smooth(.12, .4, g_) + .06 * rib.ravel(); o.tint(lerp(np.array([.80, .66, .50]), np.array([1.0, .93, .80]), smooth(0, .8, g_)[:, None]) * lines[:, None])
    i = orient(grid(In, UV), (0, 5 * R, .4 * R)); i.tint(lerp(np.array([1.06, .74, .72]), np.array([1.16, 1.06, .98]), smooth(.25, .95, g_)[:, None])); e = np.linspace(0, 1, 4); C, D = P[:, -1], In[:, -1]; rim = np.stack([lerp(C, D, k) + np.stack([np.sin(an[:, -1]), 0 * an[:, -1], np.cos(an[:, -1])], 1) * np.sin(k * np.pi) * .018 * R for k in e], 1); w = orient(grid(rim, np.stack(np.broadcast_arrays(u[:, None] * 2, e[None] * .1), -1)), np.broadcast_to((C * .7)[:, None], rim.shape)); w.tint((1.12, 1.02, .90)); g = join([o, i, w])
    if not up: g.pos[:, 1] *= -1; g.nrm[:, 1] *= -1; g.tri = g.tri[:, ::-1].copy()
    return g


def conch(s, seed=0):
    """巻き貝"""
    n = 90; t = np.linspace(0, 1, n); a = t * TAU * 4.2; rr = s * .34 * t ** 1.7; c = np.stack([np.cos(a) * rr, s * (1 - t ** 1.15) * .95 + .02, np.sin(a) * rr], 1); g = tube(c, s * (.012 + .36 * t ** 1.8), n=12, uv=(1, 2)); g.tint(lerp(np.array([1.0, .74, .52]), np.array([1.1, 1.0, .88]), (.5 + .5 * np.sin(np.repeat(t, 13) * 60))[:, None])); return g.tilt((1, 0, .3), 1.35)


def starfish(s):
    a = np.linspace(0, TAU, 61); t = np.linspace(0, 1, 6); rr = s * (.36 + .64 * (np.abs(np.cos(a * 2.5)) ** 3.2)); P = np.stack([np.sin(a)[:, None] * rr[:, None] * t[None], s * .20 * (1 - t[None] ** 1.6) * (.5 + .5 * (rr[:, None] / s)) + 0 * a[:, None], np.cos(a)[:, None] * rr[:, None] * t[None]], -1); return orient(grid(P, P[..., [0, 2]] * 4), (0, -5, 0))


def sea(I):
    r = I.r; R = I.R
    rad = lambda a: R + .50 * np.sin(np.asarray(a) * 2 + .3) + .28 * np.sin(np.asarray(a) * 5 + 1)
    # 潟（まん中のやや奥）と、奥へこぼれる流れ
    lx, lz, lr = 0.4, -2.2, 3.3
    def pool(x, z): a = np.arctan2(x - lx, z - lz); d = np.hypot(x - lx, (z - lz) * 1.12); return d - lr * (1 + .07 * np.sin(a * 3 + 1) + .05 * np.sin(a * 5))
    def h(x, z):
        d = np.hypot(x, z); q = pool(x, z); ch = np.maximum(np.abs(x - .9) - .75, z + 3.6)   # 溝
        q2 = np.minimum(q, ch); base = .16 + .26 * smooth(5.0, 8.3, d) * (.55 + .45 * np.sin(np.arctan2(x, z) * 2 + 2)) + .015 * np.sin((x * .6 + z) * 7) * smooth(0, .8, q2); path = np.exp(-(x / 1.4) ** 2) * smooth(3, 5, z); base = base * (1 - .75 * path); return lerp(-.55 * smooth(.15, -1.6, q2), base * smooth(-.25, 1.0, q2), smooth(-.45, .45, q2))
    def wet(p):   # 水ぎわの濡れた砂は暗く、水の底は青みを帯びる
        q = np.minimum(pool(p[:, 0], p[:, 2]), np.maximum(np.abs(p[:, 0] - .9) - .75, p[:, 2] + 3.6)); k = smooth(.75, .12, q)[:, None]; u = smooth(.05, -.9, q)[:, None]; return lerp(lerp(np.array([1., 1., 1.]), np.array([.60, .56, .52]), k), np.array([.52, .74, .74]), u)
    ground(I, h, rad, 'sand', 1.6, .8, nr=56, na=168, tint=wet); hall.underside(I.sc, rad, 9.5, 31, -.45, I.c[0], I.c[2], I.c[1], 'sea', na=96, nt=20, moss=.12, base=(1.25, 1.08, .86))
    scatter_rocks(I, h, [(-4.4, 5.6, .6), (4.6, 5.2, .7), (7.4, .8, 1.0), (-7.3, -1.2, .95), (-6.0, -5.4, 1.1), (6.2, -5.2, 1.05), (2.4, -8.3, .8), (-.8, -8.2, .7), (-3.9, 6.0, .3), (7.2, 1.9, .45)], moss=.12, seed=9)
    # 水面：潟＋溝＋滝
    # 砂の下まで続く一枚の面にして、水ぎわは砂との交わりで決まるようにする。uv.x＝深さ、uv.y＝流れ
    ez = float(-rad(np.array(np.pi)) - .1); gx = np.union1d(np.linspace(lx - 4.7, lx + 4.7, 61), [-.10, 1.90]); gz = np.linspace(ez, 2.2, 76); X, Z = np.meshgrid(gx, gz, indexing='ij'); ch = np.maximum(np.abs(X - .9) - .75, Z + 3.6); q2 = np.minimum(pool(X, Z), ch); keep = (q2 < .80) & ~((Z < -5.9) & (np.abs(X - .9) > 1.001)); fl = smooth(-4.2, -5.6, Z) * smooth(1.1, .5, np.abs(X - .9)); Y = .055 - .10 * smooth(ez + 1.2, ez, Z); dep = np.clip(Y - h(X, Z), -.06, .6); w = grid(np.stack([X, Y, Z], -1), np.stack([dep, fl], -1)); w = orient(w, (0, -9, 0)); k = keep.ravel(); w.tri = w.tri[k[w.tri].all(1)]
    c = smooth(0, .42, dep.ravel())[:, None]; w.tint(lerp(np.array([[.50, .86, .80]]), np.array([[.05, .50, .58]]), c)); I.add(w, 'water', 1, anchor=(lx, -.4, lz)); w = np.linspace(-1.0, 1.0, 7)
    t = np.linspace(0, 1, 26); fy = -.04 - 15.0 * t ** 1.35; fz = ez - .10 - 1.15 * np.sqrt(t) * 1.6; ww = 1.0 * (1 + .60 * t); X = w[:, None] * ww[None]; P = np.stack([X + .9, np.broadcast_to(fy, X.shape), np.broadcast_to(fz, X.shape) - .10 * w[:, None] ** 2], -1); I.add(orient(grid(P, np.stack([X, 9 + np.broadcast_to(-fy, X.shape)], -1)), P + np.array([0, 0, 4.0])), 'fall', 1, anchor=(.9, -.1, ez), tint=(.55, .85, .90))
    # 珊瑚
    pal = [((.90, .22, .20), (1.25, .60, .46)), ((.95, .42, .12), (1.3, .86, .40)), ((.72, .16, .36), (1.2, .52, .66)), ((.42, .20, .55), (.86, .60, 1.0)), ((.80, .62, .20), (1.25, 1.1, .55))]
    spots = [(-5.0, -3.2, .95), (-6.2, .9, 1.05), (5.4, -2.5, 1.0), (6.4, 3.0, .85), (-5.7, 3.4, .7), (3.6, -6.6, .9), (-3.0, -6.6, 1.0), (7.0, -1.6, .7), (-6.8, -2.8, .6), (4.4, 6.5, .45), (-2.7, -5.4, .5), (-4.3, -4.6, .55)]
    for i, (x, z, H) in enumerate(spots):
        g, t = coral(500 + i, H, .75, .055 + .02 * H); c0, c1 = pal[i % 5]; g.tint(lerp(np.array(c0), np.array(c1), t)); y0 = float(h(np.array(x), np.array(z))) - .03; I.add(g.move(x, y0, z), 'coral', 2 if i % 3 else 1, anchor=(x, y0, z)); I.block(x, z, .42 * H)
        if i < 6: I.touch(f'coral{i}', 'coral', (x, y0 + H * .55, z), r=H * .62, stand=(x * .76, 0, z * .76), k=i)
    for i, (x, z, Rr, H, c) in enumerate([(-6.3, -.9, .75, .62, (.86, .50, .56)), (6.7, .2, .80, .70, (.56, .66, .52)), (4.9, -5.4, .70, .5, (.90, .66, .40)), (-4.9, -5.9, .85, .55, (.55, .52, .78))]): y0 = float(h(np.array(x), np.array(z))) - .03; g = table_coral(Rr, H, i, c); I.add(g.move(x, y0, z), 'coral', 2, anchor=(x, y0, z)); I.block(x, z, Rr * .8)
    # 珊瑚の本棚
    cx, cz = -4.3, 1.9; y0 = float(h(np.array(cx), np.array(cz))) - .03
    tops = []   # 皿の上の面の点（本をその高さに置く）
    def on(j, x, z): p = tops[j]; d = np.hypot(p[:, 0] - x, p[:, 2] - z); i = np.argsort(d)[:6]; return float(p[i, 1].mean())
    for j, (dx, dz, Rr, H) in enumerate([(0, 0, .72, .52), (-.35, -.25, .62, .98), (.12, -.42, .55, 1.42)]): g = table_coral(Rr, H, 7 + j, [(1.0, .55, .42), (1.05, .70, .46), (.92, .46, .52)][j]); g.move(cx + dx, y0, cz + dz); tops.append(g[0].pos[g[0].nrm[:, 1] > .5] if isinstance(g, list) else g.pos[g.nrm[:, 1] > .5]); I.add(g, 'coral', 2, anchor=(cx, y0, cz))
    for j, (dx, dz, H, n) in enumerate([(-.42, -.30, 1.05, 5), (.05, -.45, 1.49, 6)]):
        bx = cx + dx - .20
        for i in range(n): th = r.uniform(.032, .055); bh = r.uniform(.20, .27); I.put('books_sea', [(bx + th / 2, on(j + 1, bx + th / 2, cz + dz + .05) - .006 + bh / 2, cz + dz + .05, I.yaw + .1, 0, th, bh, .19, r.integers(0, 16), 0, -2)]); bx += th + .002
    I.sc.data['coralbook'] = [(*I.W((cx + .12, on(0, cx + .12, cz + .22) + .150, cz + .22)), I.yaw + .35)]; I.block(cx, cz, .95); I.touch('coralshelf', 'coralshelf', (cx, y0 + .85, cz), r=.95, stand=(cx + 1.65, 0, cz + .75))
    # 大きな二枚貝：砂の上、潟のほとり
    kx, kz = 4.0, 1.6; y0 = float(h(np.array(kx), np.array(kz))) + .10; ky = -.95; I.node('clamLow', (kx, y0 + .13, kz), ky, [(clam_half(.82, False), 'shell'), (ball(.50, 28, 12, .26).move(0, -.13, .46).tint((1.05, .80, .78)), 'shell')]); I.node('clamUp', (kx, y0 + .13, kz), ky, [(clam_half(.82, True), 'shell')]); I.sc.data['clam'] = [(*I.W((kx, y0 + .10, kz)), I.yaw + ky)]; I.block(kx + .1, kz + .25, .95); d = rot_y(np.array([0, 0, .5]), ky); I.touch('clam', 'clam', (kx + d[0], y0 + .28, kz + d[2]), r=.95, stand=(kx + d[0] * 3.3, 0, kz + d[2] * 3.3))
    # 貝・ひとで
    for i, (x, z, s) in enumerate([(-1.9, 4.8, .22), (2.3, 5.5, .17), (-3.4, 4.0, .15), (5.7, 4.6, .20), (-6.6, 4.6, .18)]): y0 = float(h(np.array(x), np.array(z))); I.node(f'conch{i}', (x, y0 + s * .32, z), i * 1.7, [(conch(s, i), 'shell')]); I.touch(f'conch{i}', 'shell', (x, y0 + .15, z), r=.34, stand=(x * .8, 0, z * .8 + .3), node=f'conch{i}')
    for i, (x, z, s, c) in enumerate([(-2.6, 3.4, .20, (1.1, .42, .20)), (3.0, 3.8, .17, (.95, .30, .34)), (5.9, 1.5, .22, (1.1, .62, .22)), (-5.0, 5.5, .18, (.70, .34, .60)), (1.6, 6.8, .13, (1.1, .5, .25))]): y0 = float(h(np.array(x), np.array(z))); I.add(starfish(s).turn(i).move(x, y0 + .01, z).tint(c), 'coral', 3, anchor=(x, y0, z))
    # 流木と灯り
    lantern(I, (-3.0, 1.75, 5.9), 3, 'lanternS0', (-2.2, 0, 5.0), (-3, 0, 5.9)); lantern(I, (6.3, 1.9, 2.0), 3, 'lanternS1', (5.2, 0, 1.9), (6.3, 0, 2)); lantern(I, (-6.6, 1.95, -1.9), 3, 'lanternS2', (-5.3, 0, -1.6), (-6.6, 0, -1.9))
    I.touch('lagoon', 'water', (lx, .06, lz), cyl=(lr * .92, .25), base=I.W((lx, 0, lz)), stand=(lx, 0, lz + 4.35)); I.sc.data['lagoon'] = [(*I.W((lx, .055, lz)), lr)]; I.sc.data['whale'] = [(*I.W((2.0, 1.5, -21.0)), I.yaw)]; I.sc.data['bubble'] = [(*I.W((-1.6, 1.15, 3.0)), 0.0)]; I.touch('bubble', 'bubble', (-1.6, 1.15, 3.0), r=.72, stand=(-.9, 0, 4.1)); I.touch('whale', 'whale', (2.0, 1.5, -21.0), r=5.0, stand=(-2.9, 0, -5.8), far=1)
    ok = lambda x, z: (np.hypot(x, z) < 7.9 + .5 * np.sin(np.arctan2(x, z) * 2 + .3)) & (np.minimum(pool(x, z), np.maximum(np.abs(x - .9) - .75, z + 3.6)) > .22)
    I.walk(ok, h)
    beach = []
    for i in range(420):
        a, d = r.uniform(0, TAU), r.uniform(5.2, 8.9); x, z = np.sin(a) * d, np.cos(a) * d
        if abs(x) < 1.1 and z > 0 or pool(x, z) < .4 or abs(x - .9) < 1.1 and z < -3: continue
        if r.random() < .45: beach.append((x, float(h(np.array(x), np.array(z))), z, r.uniform(.6, 1.1), r.uniform(0, TAU), 2))
    I.put('grass_sea', beach)


# ==== 星 =========================================================================================
def star(I):
    r = I.r; R = I.R
    rad = lambda a: R + .40 * np.sin(np.asarray(a) * 4 + .5) + .25 * np.sin(np.asarray(a) * 9 + 2)
    F = 4.7
    def h(x, z):
        d = np.hypot(x, z); return .30 * smooth(F + 1.05, F + .95, d) * .0 + .06 * np.sin(x * .9) * np.cos(z * .8) * smooth(F + .8, F + 2, d) + .22 * smooth(6.4, 8.2, d) * (.5 + .5 * np.sin(np.arctan2(x, z) * 3)) * (1 - np.exp(-(x / 1.3) ** 2) * (z > 0))
    ground(I, h, rad, 'meadow', 2.0, .8, tint=(.52, .66, 1.05), r0=F - .3); hall.underside(I.sc, rad, 11.0, 47, -.45, I.c[0], I.c[2], I.c[1], 'star', na=96, nt=20)
    # 石の基壇：一段上がった丸い床
    A = np.linspace(0, TAU, 97); Rr = np.linspace(0, 2.75, 9); P = polar(A[:, None], Rr[None], .16); I.add(grid(P, P[..., [0, 2]] / 5.5 + .5, flip=True), 'star_floor', 0, 'lm', density=1.4)
    I.add(ring(2.75, 3.10, .16, turns=26, n=96, rows=1, mat_tile=1.0), 'setts', 0, 'lm', tint=(.62, .60, .72)); I.add(ring(3.10, F, .16, turns=12, n=96, rows=4), 'flags', 0, 'lm'); I.add([band(F, 0, F, .10, 'plain'), band(F, .10, F + .05, .13, 'balls'), band(F + .05, .13, F - .02, .162, 'ogee')], 'trim', 0); I.add([ring(F - .1, F + .55, .06, turns=14, n=96, rows=2)], 'flags', 0, 'lm'); I.add([band(F + .55, -.06, F + .55, .062, 'plain')], 'trim', 0)
    path_strip(I, [(0, R - .1), (0, 7.0), (0, F + .45)], 1.6, h, 'mossstone')
    # 柱と、星を吊る輪
    col = column(3.1, .17, cap=.36, base=.24, flutes=12, simple=True); n = 7
    for i in range(n):
        a = (i + 1) / (n + 1) * TAU; q = polar(a, F - .42); I.add(col.copy().move(q[0], .16, q[2]), 'trim', 1, anchor=(q[0], .16, q[2])); I.block(q[0], q[2], .36)
    a0, a1 = 1 / (n + 1) * TAU, n / (n + 1) * TAU
    for p in (band(F - .24, 3.26, F - .24, 3.44, 'plain', n=72, a0=a0 - .05, a1=a1 + .05), band(F - .24, 3.44, F - .20, 3.60, 'roses', n=72, a0=a0 - .05, a1=a1 + .05), band(F - .20, 3.60, F - .10, 3.70, 'ogee', n=72, a0=a0 - .05, a1=a1 + .05), band(F - .60, 3.26, F - .60, 3.60, 'vine', n=72, a0=a0 - .05, a1=a1 + .05, inside=True), band(F - .60, 3.60, F - .74, 3.70, 'ogee', n=72, a0=a0 - .05, a1=a1 + .05, inside=True)): I.add(p, 'trim', 1, anchor=(0, .1, 0))
    I.add(ring(F - .74, F - .10, 3.70, n=72, a0=a0 - .05, a1=a1 + .05, rows=1), 'trim', 1, anchor=(0, .1, 0)); g = ring(F - .60, F - .24, 3.26, n=72, a0=a0 - .05, a1=a1 + .05, rows=1); orient(g, (0, 9, 0)); I.add(g, 'trim', 1, anchor=(0, .1, 0))
    for a in (a0 - .05, a1 + .05):  # 端のふた
        q = np.array([[polar(a, F - .60, 3.26), polar(a, F - .60, 3.62)], [polar(a, F - .24, 3.26), polar(a, F - .22, 3.62)]]); g = grid(q, np.array([[[0, .72], [0, .9]], [[.2, .72], [.2, .9]]])); orient(g, polar(np.pi, F, 3.4)); I.add(g, 'trim', 1, anchor=(0, .1, 0))
    # 天球儀
    ax, az = 0.0, -1.0; base = lathe([(.62, 0), (.62, .12), (.50, .16), (.34, .24), (.22, .40), (.18, .62), (.24, .74), (.30, .78)], n=40, uv=(1, np.linspace(.72, .98, 8))); I.add(base.move(ax, .16, az), 'trim', 2, anchor=(ax, .16, az)); C = 1.95
    def hoop(rr, w, th, n=72): a = np.linspace(0, TAU, n + 1); return orient(sweep([(-w, -th), (w, -th), (w, th), (-w, th), (-w, -th)], np.stack([np.cos(a) * rr, np.sin(a) * rr, 0 * a], 1), up=np.stack([np.cos(a), np.sin(a), 0 * a], 1), uv=(1, 1)), np.broadcast_to(np.stack([np.cos(a) * rr, np.sin(a) * rr, 0 * a], 1)[:, None], (n + 1, 5, 3))) if True else None
    st = join([tube(np.array([(ax + s * .22, .90, az), (ax + s * .62, 1.05, az), (ax + s * .98, 1.45, az), (ax + s * 1.06, C, az)]), .035, n=8, uv=(.2, 1)) for s in (-1, 1)]); I.add(st, 'brass', 2, anchor=(ax, .16, az))
    I.node('arm0', (ax, C, az), 0, [(hard(hoop(1.02, .045, .014)), 'gold')]); I.node('arm1', (ax, C, az), .6, [(hard(hoop(.90, .035, .012)), 'gold')]); I.node('arm2', (ax, C, az), 1.4, [(hard(hoop(.78, .060, .010)), 'gold')]); I.node('armCore', (ax, C, az), 0, [(ball(.17, 28, 16), 'gold'), (tube(np.array([(0, -.98, 0), (0, .98, 0)]), .010, n=6, uv=(.1, 1)), 'brass')])
    I.block(ax, az, 1.05); I.touch('armillary', 'armillary', (ax, C, az), r=1.10, stand=(ax, .16, az + 2.0)); I.sc.data['armillary'] = [(*I.W((ax, C, az)), I.yaw)]
    # 望遠鏡
    tx, tz = 3.0, 1.5; y0 = .16; legs = [tube(np.array([(tx + np.sin(a) * .50, y0, tz + np.cos(a) * .50), (tx + np.sin(a) * .06, y0 + 1.05, tz + np.cos(a) * .06)]), .028, n=7, uv=(.2, .6)) for a in np.arange(3) / 3 * TAU + .4]; I.add(legs, 'oak', 2, anchor=(tx, y0, tz)); I.add(lathe([(.09, 1.0), (.10, 1.04), (.07, 1.10), (.05, 1.16)], n=20, uv=(.5, 1)).move(tx, y0, tz), 'brass', 2, anchor=(tx, y0, tz))
    tb = lathe([(.0, -.62), (.030, -.62), (.034, -.56), (.030, -.54), (.030, -.42), (.052, -.40), (.052, -.10), (.060, -.09), (.060, -.05), (.056, -.04), (.056, .28), (.074, .30), (.074, .62), (.086, .64), (.086, .70), (.074, .70), (.070, .66)], n=28, uv=(.6, 1)).tilt((1, 0, 0), np.pi / 2); lens = lathe([(.072, .665), (.0, .672)], n=20, uv=(.2, 1)).tilt((1, 0, 0), np.pi / 2); I.node('scope', (tx, y0 + 1.22, tz), 2.4, [(hard(tb, 35), 'brass'), (lens.tint((.10, .14, .22)), 'globe')]); I.block(tx, tz, .62); I.touch('scope', 'telescope', (tx, y0 + 1.1, tz), r=.75, stand=(tx - .95, .16, tz + .25)); I.sc.data['scope'] = [(*I.W((tx, y0 + 1.22, tz)), I.yaw + 2.4)]
    # 三日月（低く降りて来た月）
    mx, mz = -3.0, .9; t = np.linspace(-1.25, 1.25, 41); cen = np.stack([-np.cos(t) * .62 + .30, np.sin(t) * .62, 0 * t], 1); w = .21 * np.cos(t / 1.25 * np.pi / 2) ** .75 + .004; mo = tube(cen, w, n=16, uv=(1, 1), up=(0, 0, 1)); mo.pos[:, 2] *= .62; mo.nrm = tri_normals(mo.pos, mo.tri); orient(mo, np.repeat(cen, 17, 0)); I.node('moon', (mx, 1.45, mz), .7, [(mo.tilt((0, 0, 1), .95), 'moon')]); I.sc.data['moon'] = [(*I.W((mx, 1.45, mz)), I.yaw + .7)]; I.touch('moon', 'moon', (mx, 1.35, mz), r=.85, stand=(mx + 1.15, .16, mz + .55)); I.lamp((mx, 1.45, mz), 1.6, .25)
    # 星座：触れる三つの星と、それを支える細い竿はない（宙に浮く＝本からこぼれたもの）
    S = [(-2.2, 1.55, 3.3), (-1.35, 2.05, 3.75), (1.55, 1.35, 3.7)]; S = [(-3.3, 1.55, -2.4), (-2.0, 2.55, -3.5), (2.3, 1.65, -3.1)]
    I.sc.data['stars'] = [(*I.W(p), 0) for p in S]
    for i, p in enumerate(S): I.touch(f'star{i}', 'constellation', p, r=.62, stand=(p[0] * .92, .16, -2.35 if abs(p[0]) > 1 else -2.55), k=i)
    # 灯りと石の腰掛け
    for i, (x, z) in enumerate([(-5.9, 3.6), (6.0, 3.2), (6.0, -3.6), (-6.2, -3.0)]): lantern(I, (x, 1.9, z), 3, f'lanternN{i}', (x * .86, 0, z * .86), (x, 0, z))
    scatter_rocks(I, h, [(-6.9, 1.2, .8), (7.0, .4, .7), (-4.6, -6.0, .9), (4.4, -6.3, .85), (-4.6, 6.0, .5), (4.8, 6.0, .55), (.6, -7.4, .7)], seed=14, moss=.5)
    for i, (x, z, H) in enumerate([(-6.7, -4.0, 4.6), (6.9, -2.4, 5.2), (-7.0, 2.6, 3.8), (3.2, -7.0, 4.4), (-2.6, -7.2, 5.0), (6.6, 4.4, 3.6)]):   # 糸杉
        y0 = float(h(np.array(x), np.array(z))); I.add(tube(np.array([(x, y0 - .1, z), (x + .03, y0 + H * .5, z), (x, y0 + H, z)]), [.11, .07, .01], n=8, uv=(1, .45)), 'bark', 2, anchor=(x, y0, z)); L = []
        for k in range(int(H * 95)):
            f = r.uniform(.03, 1.0); aa = r.uniform(0, TAU); rr = H * .125 * (1 - f) ** .62 * min(1, .35 + f * 5) * r.uniform(.72, 1.04); L.append((x + np.sin(aa) * rr, y0 + .22 + f * (H - .1), z + np.cos(aa) * rr, *norm(np.array([np.sin(aa) * .6, 1.0, np.cos(aa) * .6])), r.uniform(.8, 1.2) * .9))
        I.leaves(np.array(L), 'leaves_star'); I.block(x, z, .5); I.touch(f'cypress{i}', 'treeShake', (x, y0 + 1.6, z), cyl=(.6, 3.0), base=I.W((x, y0, z)), stand=(x * .82, 0, z * .82), k=i)
    beds = [(-5.7, 1.0), (5.8, 1.2), (3.6, -5.3)]; fl = []
    for b, (x, z) in enumerate(beds):
        for i in range(24): d = .20 * np.sqrt(i + .5) * 1.05; a = i * 2.39996; xx, zz = x + np.cos(a) * d, z + np.sin(a) * d; fl.append((xx, float(h(np.array(xx), np.array(zz))), zz, r.uniform(.8, 1.25), r.uniform(0, TAU), b + 4, i, r.uniform(0, 1)))
        I.touch(f'bed{b + 4}', 'flowers', (x, .25, z), r=1.0, stand=(x * .84, 0, z * .84), bed=b + 4)
    I.put('flowers', fl); grass(I, h, rad, 3000, lambda x, z: (np.hypot(x, z) > F + .75) and (abs(x) > 1.0 or z < 0), kind=1)
    I.walk(lambda x, z: np.hypot(x, z) < 7.3, lambda x, z: np.where(np.hypot(x, z) < F, .16, np.where(np.hypot(x, z) < F + .55, .07, h(x, z))))

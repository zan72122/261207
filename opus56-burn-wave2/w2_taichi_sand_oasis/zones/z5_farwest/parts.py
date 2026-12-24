"""z5 の部品: 石積み（1つずつの石）・大アーチ・列柱・塔・家・穀物倉・岩の台・池・砂の吹きだまり。全て seed から作る"""
import numpy as np, math
import core.kit as K, core.folk as F
from core.kit import Mesh, join, box, lathe, grid, tube, cyl
from core.paths import cache
PI = math.pi
def dec(m, c):
    """頂点を c m の升目に寄せて三角形を減らす（生き物の網用）"""
    k = np.round(m.P / c).astype(np.int64); u, inv = np.unique(k, axis=0, return_inverse=True); inv = inv.ravel(); n = len(u); w = np.bincount(inv, minlength=n); P = np.stack([np.bincount(inv, m.P[:, j], n) for j in range(3)], -1) / w[:, None]; T = np.bincount(inv, m.T, n) / w; f = inv[m.F]; ok = (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2]); f, M = f[ok], m.M[ok]; _, i = np.unique(np.sort(f, 1), axis=0, return_index=True); return Mesh(P, f[i], M[i], m.names, T)
def cl(name, w=1., d=1., h=1., mat='cloth_saffron', var=0, step=4, thick=.02):
    """布の書棚を間引いて軽くした K.cloth"""
    P = np.load(cache('cloth_lib.npz'))[f'{name}{var}']; f = lambda n: np.unique(np.r_[np.arange(0, n - 1, step), n - 1]); P = P[np.ix_(f(P.shape[0]), f(P.shape[1]))] * [w, d, h]; n = np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1)); n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9; A, B = P + n * thick / 2, P - n * thick / 2; a, b = P.shape[:2]; I = np.arange(a * b).reshape(a, b); e = np.concatenate([I[:-1, 0], I[-1, :-1], I[1:, -1][::-1], I[0, 1:][::-1]]); e2 = np.roll(e, -1)
    return grid(A, mat=mat) + grid(B, flip=True, mat=mat) + K.quads(np.concatenate([A.reshape(-1, 3), B.reshape(-1, 3)]), np.stack([e, e2, e2 + a * b, e + a * b], -1), names=[mat])
# ---- 石: 面取りした直方体 24 頂点 44 三角形をまとめて作る ----
_S = np.array([[x, y, z] for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)], float)
def _faces():
    f = []; V = np.zeros((24, 3)); 
    for c in range(8):
        for a in range(3): v = _S[c] * .8; v[a] = _S[c][a]; V[3 * c + a] = v
    def add(q):
        q = list(q); n = np.cross(V[q[1]] - V[q[0]], V[q[2]] - V[q[0]]); q = q if n @ V[q].mean(0) > 0 else q[::-1]; f.extend([[q[0], q[1], q[2]]] + ([[q[0], q[2], q[3]]] if len(q) == 4 else []))
    for a in range(3):
        b, e = [k for k in range(3) if k != a]
        for s in (-1, 1): I = [next(c for c in range(8) if _S[c][a] == s and _S[c][b] == u and _S[c][e] == v) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; add([3 * c + a for c in I])
    for a, b, e in ((0, 1, 2), (0, 2, 1), (1, 2, 0)):
        for u in (-1, 1):
            for v in (-1, 1): I = [next(c for c in range(8) if _S[c][a] == u and _S[c][b] == v and _S[c][e] == w) for w in (-1, 1)]; add([3 * I[0] + a, 3 * I[1] + a, 3 * I[1] + b, 3 * I[0] + b])
    for c in range(8): add([3 * c, 3 * c + 1, 3 * c + 2])
    return np.array(f, np.int32)
_BF = _faces()
def blocks(C, S, rng, ch=.07, jit=.03, chip=.22, tint=.16, mat='rock_pale', yaw=None, tilt=.0):
    """C 中心(n,3), S 大きさ(n,3), yaw 弧度(n)。角の欠け・ずれ・色むらつき。戻り値は1つの網"""
    C, S = np.atleast_2d(C).astype(float), np.atleast_2d(S).astype(float); n = len(C)
    if not n: return Mesh()
    h = S / 2; c = np.minimum(ch * rng.uniform(.6, 1.5, (n, 8)), h.min(1)[:, None] * .5); k = rng.random((n, 8)) < chip; c = np.where(k, np.minimum(c * rng.uniform(2, 6, (n, 8)), h.min(1)[:, None] * .85), c); V = np.zeros((n, 24, 3))
    for q in range(8):
        for a in range(3): v = _S[q] * (h - c[:, q, None] * rng.uniform(.7, 1.3, (n, 3))); v[:, a] = _S[q][a] * h[:, a]; V[:, 3 * q + a] = v
    if tilt:
        r = rng.normal(0, tilt, (n, 3)); V = V + np.cross(r[:, None], V)
    if yaw is not None: cs, sn = np.cos(yaw)[:, None], np.sin(yaw)[:, None]; V = np.stack([V[..., 0] * cs - V[..., 1] * sn, V[..., 0] * sn + V[..., 1] * cs, V[..., 2]], -1)
    V = V + (C + rng.normal(0, jit, (n, 3)) * [.4, 1, .3])[:, None]; return Mesh(V.reshape(-1, 3), (_BF[None] + np.arange(n)[:, None, None] * 24).reshape(-1, 3), names=[mat], T=np.repeat(np.clip(rng.normal(0, tint, n), -.45, .4), 24))
def courses(z0, z1, ch, bw, iv, rng, keep=None):
    """積み石の割り付け。iv(z)->[(a,b),…] の区間を段ごとに不揃いの幅で割る。戻り値 (n,4)=中心x,中心z,幅,高さ"""
    o = []; n = max(1, int(round((z1 - z0) / ch))); hs = np.cumsum(np.r_[0, rng.uniform(.8, 1.2, n)]); hs = z0 + hs / hs[-1] * (z1 - z0)
    for i in range(n):
        z, h = (hs[i] + hs[i + 1]) / 2, hs[i + 1] - hs[i]
        for a, b in iv(z):
            if b - a < .3: continue
            m = max(1, int(round((b - a) / bw + rng.uniform(-.3, .3)))); c = np.cumsum(np.r_[0, rng.uniform(.65, 1.35, m)]); c = a + c / c[-1] * (b - a)
            for x0, x1 in zip(c[:-1], c[1:]):
                if keep is None or keep((x0 + x1) / 2, z): o.append(((x0 + x1) / 2, z, x1 - x0, h))
    return np.array(o).reshape(-1, 4)
def face(q, y, d, rng, axis='x', at=0., prot=.05, **k):
    """courses の結果を面にする。axis='x': x に沿い y=y の面、axis='y': y に沿い x=at の面"""
    if not len(q): return Mesh()
    p = rng.normal(0, prot, len(q)); C = np.c_[q[:, 0], np.full(len(q), y) + p, q[:, 1]] if axis == 'x' else np.c_[np.full(len(q), at) + p, q[:, 0], q[:, 1]]; S = np.c_[q[:, 2], np.full(len(q), d), q[:, 3]] if axis == 'x' else np.c_[np.full(len(q), d), q[:, 2], q[:, 3]]; return blocks(C, S - .035, rng, **k)
def great_arch(rng, R=12.5, zs=14.5, W=46., D=10., base=7.):
    """大アーチ: 迫石・積み石・詰まった芯・崩れた頂・色タイルの帯。幅 W、正面は -y"""
    Re = R + 2.7; xs = np.array([-23, -20, -17, -13, -9, -5, -1, 3, 8, 13, 17, 20, 23.]); H = np.array([20, 25.5, 24, 28.5, 32.6, 33.2, 35, 38.5, 37.2, 41.5, 42, 41, 36.5]); top = lambda x: np.interp(x, xs, H); jag = lambda x, z: z < top(x) + rng.normal(0, .7); M = []; hw = W / 2
    def iv(z):
        if z < zs: return [(-hw, -R), (R, hw)]
        if z < zs + Re: q = math.sqrt(max(Re * Re - (z - zs) ** 2, 0)); return [(-hw, -max(q, .01)), (max(q, .01), hw)]
        return [(-hw, hw)]
    for s in (-1, 1): q = courses(-base, 42.5, 1.42, 2.7, iv, rng, jag); lg = (np.abs(q[:, 1] - zs) < .75) | (np.abs(q[:, 1] - 33.4) < .7); M += [face(q[~lg], s * (D / 2 - 1.), 2., rng, chip=.26), face(q[lg], s * (D / 2 - .8), 2.7, rng, chip=.4)]
    for s in (-1, 1): q = courses(-base, 42, 1.42, 2.4, lambda z: [(-D / 2 + 2, D / 2 - 2)], rng, lambda y, z: z < top(s * hw) + rng.normal(0, .8)); M.append(face(q, 0, 2., rng, 'y', s * (hw - 1))); q = courses(-base, zs, 1.42, 2.4, lambda z: [(-D / 2 + 2, D / 2 - 2)], rng); M.append(face(q, 0, 2., rng, 'y', s * (R + 1)))
    n = 25; C, S = [], []; Rm = R + 1.35
    for i in range(n):
        th = (i + .5) / n * PI; cut = np.r_[-D / 2 - .35, np.sort(rng.uniform(-D / 2 + 2, D / 2 - 2, 3)), D / 2 + .35]
        for a, b in zip(cut[:-1], cut[1:]):
            if b - a > .4: C.append((th * Rm, (a + b) / 2, 0)); S.append((PI * Rm / n - .05, b - a - .05, 2.7 + (.7 if i == n // 2 else rng.uniform(-.1, .15))))
    v = blocks(np.array(C), np.array(S), rng, ch=.09, chip=.3, jit=.04); P = v.P; th = P[:, 0] / Rm; r = Rm + P[:, 2]; v.P = np.c_[-r * np.cos(th), P[:, 1], zs + r * np.sin(th)].astype('f4'); v.F = v.F[:, ::1]; M.append(_out(v, 24, 44))
    a = np.linspace(PI, 0, 25); xt = np.linspace(hw - 1.2, -hw + 1.2, 40); o = np.concatenate([[[-hw + 1.2, -base], [-R - 1, -base]], np.c_[(R + 1.3) * np.cos(a), zs + (R + 1.3) * np.sin(a)], [[R + 1, -base], [hw - 1.2, -base]], np.c_[xt, top(xt) - 1.5 + .5 * np.sin(xt * 2.3)]]); M.append(K.extrude(o, D - 2.4, (), 'rock_pale').rot('x', 90).move(0, (D - 2.4) / 2, 0).tint(-.22))
    # 色タイルの帯（3割は欠け落ち）と迫石の間の円い飾り
    for s in (-1, 1):
        for x in np.arange(-21, 21.5, 1.75):
            if top(x) > (33.5 if abs(x) > 1.7 else 38) and rng.random() < .72: t = str(rng.choice(['tile_turq', 'tile_turq', 'tile_blue', 'plaster_rose'])); M.append(box(1.15, .3, 1.15, .05, t).move(0, 0, -.575).rot('y', 45).move(x, s * (D / 2 + .02), 31.6 if abs(x) > 1.7 else 36))
        for x in (-16.5, 16.5): M.append(lathe([(1e-4, .1), (.5, .16), (.55, .3), (.9, .3), (.95, .12), (1.5, .12), (1.55, .34), (2., .34), (2.05, 0)][::-1], 28, 'rock_pale').rot('x', 90 if s < 0 else -90).move(x, s * (D / 2 - .02), 23.2 if x > 0 else 21.5)); M += [box(.34, .16, .62, .04, 'tile_turq').move(0, 0, 1.0).rot('y', k * 45).move(x, s * (D / 2 + .14), 23.2 if x > 0 else 21.5) for k in range(8) if rng.random() < .7]
    return join(M)
def _out(m, nv, nf):
    """石ごとに面の向きを外へそろえる（鏡映する写像の後で使う）"""
    P = m.P.reshape(-1, nv, 3); F0 = m.F.reshape(-1, nf, 3); c = P.mean(1); t = m.P[m.F].reshape(-1, nf, 3, 3); nn = np.cross(t[:, :, 1] - t[:, :, 0], t[:, :, 2] - t[:, :, 0]); s = np.einsum('ijk,ijk->i', nn, t.mean(2) - c[:, None]); f = F0.copy(); f[s < 0] = f[s < 0][:, :, ::-1]; m.F = f.reshape(-1, 3); return m
def ring_gate(rng, R=7., w=2.6, d=2.4, n=22, miss=(7, 8)):
    """月の輪: 円い石の門。中心は z=0（埋める深さは置く側で決める）"""
    Rm = R + w / 2; C = [((i + .5) / n * 2 * PI * Rm, 0, 0) for i in range(n) if i not in miss]; v = blocks(np.array(C), np.tile([2 * PI * Rm / n - .06, d, w], (len(C), 1)), rng, ch=.1, chip=.3, jit=.05); P = v.P; th = P[:, 0] / Rm; r = Rm + P[:, 2]; v.P = np.c_[r * np.cos(th), P[:, 1], r * np.sin(th)].astype('f4'); _out(v, 24, 44); o = [v]
    for i in range(n):
        if i in miss: continue
        t = (i + .5) / n * 2 * PI
        for s in (-1, 1): o.append(lathe([(.62, 0), (.62, .12), (.42, .12), (.38, .04), (1e-4, .08)], 14, 'rock_pale' if i % 3 else 'tile_turq').rot('x', 90 if s < 0 else -90).move(Rm * math.cos(t), s * (d / 2 - .02), Rm * math.sin(t)))
    return join(o)
def drum(rng, r, h, n=24, broken=False):
    p = [(1e-4, 0), (r * .94, 0), (r, .06), (r * .985, h * .5), (r, h - .06), (r * .94, h), (1e-4, h)]; m = lathe(p, n, 'rock_pale', ribs=n // 2, rib=.055)
    if broken: a, b = rng.uniform(0, 6.28), rng.uniform(.3, .7); m = m.warp(lambda P: np.c_[P[:, :2], np.where(P[:, 2] > h * .4, P[:, 2] - b * h * (1 + (P[:, 0] * math.cos(a) + P[:, 1] * math.sin(a)) / r) * .5 - .12 * h * np.abs(np.sin(P[:, 0] * 5 + P[:, 1] * 3)), P[:, 2])])
    return m.tint(float(rng.normal(0, .1)))
def column(rng, H=14., r=.95, part=1., cap=True, sink=2.):
    """溝のある円柱を太鼓石で積む。part<1 は折れた柱"""
    o = [box(r * 2.9, r * 2.9, sink + .5, .08, 'rock_pale', z=-sink), lathe([(r * 1.35, .5), (r * 1.4, .75), (r * 1.2, .95), (r * 1.02, 1.05)], 24, 'rock_pale')]; z = 1.; hh = H * part - (1.9 if cap and part >= 1 else 0)
    while z < hh - .4: h = min(rng.uniform(1.5, 2.1), hh - z); last = z + h >= hh - .4 and part < 1; o.append(drum(rng, r * (1 - .16 * z / H), h, broken=last).rot('z', rng.uniform(0, 30)).move(rng.normal(0, .025), rng.normal(0, .025), z)); z += h
    if cap and part >= 1: rr = r * .84; o += [lathe([(rr, z), (rr * 1.08, z + .1), (rr * 1.0, z + .2), (rr * 1.25, z + .8), (rr * 1.75, z + 1.25), (rr * 1.7, z + 1.35)], 24, 'rock_pale', ribs=12, rib=.05), box(rr * 3.5, rr * 3.5, .55, .07, 'rock_pale').move(0, 0, z + 1.33)]
    return join(o)
def rubble(rng, w=2.2, d=1.7, h=1.3):
    m = blocks([[0, 0, h / 2]], [[w, d, h]], rng, ch=.12, chip=.6, jit=0); return m
def rest(q):
    """下の段に載っていない石を落とす（重心の下と幅の半分に石がある物だけ残す）"""
    o = []; pv = None
    for z in np.unique(q[:, 1]):
        c = q[q[:, 1] == z]
        if pv is not None: ov = lambda x, w: sum(max(0, min(x + w / 2, a + b / 2) - max(x - w / 2, a - b / 2)) for a, _, b, _ in pv); c = np.array([k for k in c if ov(k[0], k[2]) > .48 * k[2] and ov(k[0], .3 * k[2]) > .27 * k[2]]).reshape(-1, 4)
        o.append(c); pv = c
    return np.concatenate(o)
def block_wall(rng, L, H, topf, t=1.7, base=4., ch=1.25, bw=2.3):
    """崩れた外壁の一区間（x 方向）。topf(s) s=0..1 の残りの高さの割合"""
    q = courses(-base, H, ch, bw, lambda z: [(-L / 2, L / 2)], rng, lambda x, z: z < H * topf(x / L + .5) + rng.normal(0, .5)); return face(rest(q), 0, t, rng, prot=.09, chip=.32, jit=.04)
def stone_tower(rng, h=26., r=4.2, part=1., top='beacon'):
    """見張りの石塔: 段ごとの石・戸口・抜けた矢狭間・張り出した冠。part<1 は上が崩れている"""
    hh = h * part; ch = 1.3; rr = lambda z: r * (1 - .24 * np.clip(z, 0, h) / h) * (1 + .10 * np.exp(-np.clip(z + 1, 0, 99) / 2.)); a0 = rng.uniform(0, 6.28); L = PI * r; W = [(k, f) for f in range(1, int(h / 6) + 1) for k in (0, 1, 2)]; win = [((k / 3 * 2 - 1 + .33 * (f % 2)) * L * .98, f * 5.6 + 1.) for k, f in W]
    def keep(x, z):
        if abs(x) < .95 and 0 < z < 2.7: return False
        if any(abs(x - a) < .75 and abs(z - b) < .8 for a, b in win): return False
        return part >= 1 or z < hh * (1 + .16 * math.sin(x / r + a0) + .07 * math.sin(3 * x / r)) + rng.normal(0, .5)
    q = courses(-4, h, ch, 2.1, lambda z: [(-L, L)], rng, keep); m = face(q, 0, .8, rng, prot=.05, chip=.25, jit=.03, tint=.13); m = _bend(m, r, rr); o = [m]; zc = (hh * .80 if part < 1 else h - .2); p = [(max(rr(z) - .32, .2), z) for z in np.linspace(-4, zc, 9)]; o.append(lathe(p + [(1e-4, zc)], 20, 'rock_pale').tint(-.3))
    o.append(K.door(1.7, 2.5, 'pointed', studs=False).move(0, -rr(0) + .42, 0)); parts = [dict(name='door', type='door', pos=(0, -rr(0) + .3, 1.25), size=(1.7, 2.5, .2), movable=dict(kind='door', axis_pos=(-.85, -rr(0) + .3, 0), axis_dir=(0, 0, 1), angle_deg=90), interact=dict(pos=(0, -rr(0) - .8, 1.), action='open'))]
    for i, (a, b) in enumerate(win):
        if b < (hh * .8): t = a / r - PI / 2; o.append(box(1.1, .12, 1.5, mat='glass_warm' if part >= 1 and i % 2 else 'shade').move(0, 0, b - .75).rot('z', math.degrees(t) + 90).move((rr(b) - .3) * math.cos(t), (rr(b) - .3) * math.sin(t), 0))
    if part >= 1:
        R = rr(h); o.append(lathe([(R - .1, h - .9), (R + .55, h - .1), (R + .6, h + .35), (R - .1, h + .35), (1e-4, h + .3)], 20, 'rock_pale')); n = 10; k = np.array([j for j in range(n) if rng.random() < .8]); t = k / n * 2 * PI; o.append(blocks(np.c_[(R + .25) * np.cos(t), (R + .25) * np.sin(t), np.full(len(k), h + .95)], np.tile([.6, 1.3, 1.3], (len(k), 1)), rng, yaw=t, chip=.4))
        if top == 'beacon': o += [tube([(sx * .8, sy * .8, h + .3), (sx * .55, sy * .55, h + 2.1)], .09, 6, 'wood_dark') for sx in (-1, 1) for sy in (-1, 1)] + [lathe([(1e-4, 0), (.5, .05), (1., .6), (1.05, .7), (.9, .66), (.4, .2), (1e-4, .18)], 14, 'iron').move(0, 0, h + 2.), flame(2.3, .62, 3, 4).move(0, 0, h + 2.2)]; parts.append(dict(name='beacon', type='lamp', pos=(0, 0, h + 3), size=(2, 2, 2), interact=dict(pos=(0, -1.5, h + 1.2), action='light')))
        elif top == 'dome': o += [K.column(2.6, .16, 'rock_pale', 8).move(R * .62 * math.cos(t), R * .62 * math.sin(t), h + .3) for t in np.arange(6) * PI / 3] + [cyl(R * .85, .3, 20, mat='rock_pale').move(0, 0, h + 2.9), K.dome(R * .78, 'pointed', 1, 20, 'plaster', rings=10, finial='gold').move(0, 0, h + 3.2)]
        else: o += [tube([(sx * R * .6, sy * R * .6, h + .3), (sx * R * .55, sy * R * .55, h + 3)], .11, 6, 'wood') for sx in (-1, 1) for sy in (-1, 1)] + [lathe([(R * 1.05, 0), (R * 1.1, .12), (.2, 1.7), (1e-4, 1.8)], 12, 'palm_dry', ribs=12, rib=.05).move(0, 0, h + 2.8)]
    else: o += [tube([(math.cos(t) * .5 * r, math.sin(t) * .5 * r, zc - .3), (math.cos(t) * .5 * r + rng.normal(0, .3), math.sin(t) * .5 * r, zc + rng.uniform(1.5, 3.5))], .13, 6, 'wood') for t in rng.uniform(0, 6.28, 3)]
    return join(o), parts
def _bend(m, r, rr):
    P = m.P; t = P[:, 0] / r - PI / 2; R = rr(P[:, 2]) - P[:, 1] * -1 * -1; m.P = np.c_[R * np.cos(t), R * np.sin(t), P[:, 2]].astype('f4'); return _out(m, 24, 44)
# ---- 家 ----
def _door(x, y, w, h, parts, name='door', mat='wood_dark', kind='pointed', yaw=0):
    parts.append(dict(name=name, type='door', pos=(x, y, h / 2), size=(w, h, .15), movable=dict(kind='door', axis_pos=(x - w / 2, y, 0), axis_dir=(0, 0, 1), angle_deg=95), interact=dict(pos=(x, y - .8, 1.), action='open'))); return K.door(w, h, kind, mat, studs=False).move(x, y + .22, 0) + K.frame(w, h, kind, .12, .14, 'wood').move(x, y - .02, 0)
def house(seed, mat='adobe', kind=0):
    """村の家の文法: 主屋＋（二階・丸屋根・脇部屋）＋外階段＋囲い壁の中庭＋日よけ。正面 -y"""
    r = np.random.default_rng(seed); o, parts, W = [], [], []; w, d, h = r.uniform(6.2, 8.2), r.uniform(4.6, 5.8), r.uniform(3.5, 4.3); dx = r.uniform(-1.2, .4); y0 = 2.6
    win = [dict(x=x, z=1.15, w=.75, h=1.15, kind='arch') for x in (dx - 2.1, dx + 2.1) if abs(x) < w / 2 - .7]; sw = [dict(x=0, z=1.3, w=.7, h=1., kind='arch')]
    o.append(K.room(w, d, h, .42, [dict(x=dx, z=0, w=1.15, h=2.15, kind='pointed')] + win, [dict(x=-1.2, z=1.6, w=.6, h=.8)], sw, sw, mat, plinth=3.2, taper=.035).move(0, y0, 0)); yf = y0 - d / 2; o.append(_door(dx, yf, 1.15, 2.15, parts))
    def addwin(x, y, z, a, ww=.75, wh=1.15, k='arch'): c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); o.append(K.window(ww, wh, k, cell=.24).rot('z', a).move(x, y, z)); parts.append(dict(name=f'win{len(W)}', type='window', pos=(x, y, z + wh / 2), size=(ww, wh, .25), yaw=a, interact=dict(pos=(x + s * .8, y - c * .8, z), action='open'))); W.append(1)
    for q in win: addwin(q['x'], yf, 1.15, 0)
    addwin(w / 2 - .06, y0, 1.3, 90, .7, 1.); addwin(-w / 2 + .06, y0, 1.3, -90, .7, 1.); addwin(1.2, y0 + d / 2 - .05, 1.6, 180, .6, .8)
    o += [cyl(.075, .9, 6, mat='wood').rot('x', 90).move(x, yf + .25, h - .75) for x in np.arange(-w / 2 + .5, w / 2 - .3, .85)]
    rz = h - .5; o.append(K.crenel(w - .3, .42, .5, .45, .3, ['round', 'tri', 'step'][seed % 3], mat).move(0, yf + .22, h - .02))
    if kind == 0: # 二階と丸屋根
        w2, d2, h2 = w * .52, d * .74, 3.; sx = r.choice([-1, 1]) * (w - w2) * .42; q = [dict(x=0, z=.9, w=.7, h=1.2, kind='arch')]; o.append(K.room(w2, d2, h2 + .2, .34, q, (), q, q, mat, plinth=0, parapet=.3).move(sx, y0 + .5, rz)); addwin(sx, y0 + .5 - d2 / 2, rz + .9, 0, .7, 1.2); addwin(sx + w2 / 2, y0 + .5, rz + .9, 90, .7, 1.2); addwin(sx - w2 / 2, y0 + .5, rz + .9, -90, .7, 1.2); o.append(K.dome(min(w2, d2) * .42, 'pointed', 1, 20, 'plaster' if mat != 'plaster' else 'tile_turq', rings=10, finial='gold').move(sx, y0 + .5, rz + h2 - .15))
    elif kind == 1: # かまぼこ屋根2つ
        for s in (-1, 1): a = np.linspace(0, PI, 11); R = w * .225; o.append(K.extrude(np.c_[R * np.cos(a), R * np.sin(a) * .85], d - .9, (), mat).rot('x', 90).move(s * w * .235, y0 + (d - .9) / 2, rz - .05))
    elif kind == 2: # 風採り塔
        o.append(badgir(2., 3.6, mat).move(-w * .28, y0 + d * .16, rz)); parts.append(dict(name='badgir', type='tower', pos=(-w * .28, y0 + d * .16, rz + 1.7), size=(1.9, 3.4, 1.9)))
    else: # 低い丸屋根を並べる
        for s in (-1, 0, 1): o.append(K.dome(w * .15, 'hemi', 1, 14, mat, rings=7).move(s * w * .32, y0 + .2, rz - .05))
    # 外階段（右の壁ぞい、屋上へ）
    n = 13; o.append(K.stairs(1., .32, rz / n, n, mat, 3.).rot('z', 0).move(w / 2 + .62, y0 - 2.4, 0))
    # 中庭の囲い壁: 門と崩れぎみの天端
    cw, cd = w + 3.2, r.uniform(5.4, 7.); yb = yf - cd; hw = 1.75; gx = r.uniform(-1.5, 1.5); tp = lambda L, k: [(L / 2, hw + .1), *[(x, hw + .16 * math.sin(x * 1.7 + k) + r.uniform(-.06, .06)) for x in np.linspace(L / 2 - .5, -L / 2 + .5, 9)], (-L / 2, hw + .1)]
    o.append(K.wall(cw, hw, .34, [dict(x=gx, z=0, w=1.5, h=1.62, kind='rect')], mat, tp(cw, 0)).move(0, yb, 0)); L = cd + d * .55; o += [K.wall(L, hw, .34, (), mat, tp(L, s)).rot('z', 90).move(s * (cw / 2 - .17), yb + L / 2, 0) for s in (-1, 1)]
    o += [box(cw + .1, .44, 3.05, 0, mat, z=-3.).move(0, yb, 0)] + [box(.44, L, 3.05, 0, mat, z=-3.).move(s * (cw / 2 - .17), yb + L / 2, 0) for s in (-1, 1)] + [box(cw - .3, cd, 3., 0, 'sand_pile', z=-2.95).move(0, yb + cd / 2, 0).tint(-.12)] + [box(.62, .62, 2.35, .06, mat).move(gx + s * 1.05, yb, 0) for s in (-1, 1)] + [K.dome(.34, 'pointed', 1, 8, mat, rings=5).move(gx + s * 1.05, yb, 2.33) for s in (-1, 1)] + [K.stairs(1.7, .34, .2, 7, mat, .4).move(gx, yb - 2.2, -1.42)]
    # 日よけと暮らしの跡（壁の補修の塗り）
    ax = dx + (1.9 if dx < 0 else -1.9); cm = str(r.choice(['cloth_stripe', 'cloth_saffron', 'cloth_teal', 'cloth_red', 'cloth_rose', 'cloth_violet'])); o += [cl('awning', 3., 2.3, .9, cm).move(ax, yf - .05, 2.75)] + [tube([(ax + s * 1.4, yf - 2.2, -.1), (ax + s * 1.4, yf - 2.2, 2.05)], .05, 6, 'wood') for s in (-1, 1)]
    o += [box(r.uniform(.8, 1.6), .05, r.uniform(.6, 1.2), .02, 'adobe_pale' if mat != 'adobe_pale' else 'plaster').move(x, yf + .0, z) for x, z in ((-w * .36, .25), (w * .34, 2.5))]
    return join(o), parts
def granary(seed, h=13., r=4.4, band='plaster'):
    """丸い土の穀物倉: 砲弾形の胴に足がかりの突起・白い帯・高い小扉・草ぶきの笠"""
    g = np.random.default_rng(seed); Hc = h * .80; prof = K.spline([(r * .93, 0), (r * 1.02, h * .12), (r * 1.0, h * .30), (r * .88, h * .50), (r * .66, h * .68), (r * .42, Hc)], 16); b = lathe(np.r_[[(r * .97, -3.)], prof, [(1e-4, Hc)]], 36, 'adobe'); b = K.wobble(b, .07, .9, seed); o = [b]; R = lambda z: float(np.interp(z, prof[:, 1], prof[:, 0]))
    n = 26; t = np.arange(n) / n * 2 * PI; o.append(blocks(np.c_[(r * 1.02) * np.cos(t), (r * 1.02) * np.sin(t), np.full(n, .1)], np.tile([.75, 2 * PI * r / n * 1.02, 1.1], (n, 1)), g, yaw=t, mat='rock', chip=.4))
    for i, z in enumerate(np.arange(1.9, Hc - 1., 1.5)):
        m = max(5, int(2 * PI * R(z) / 2.6)); 
        for k in range(m): a = (k + .5 * (i % 2)) / m * 2 * PI; o.append(K.quads(np.array([[0, -.28, 0], [0, .28, 0], [0, 0, .62], [.30, -.05, .12], [.30, .05, .12], [.18, 0, .5]]), [[0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5], [3, 4, 5, 5]], names=['adobe']).move(R(z) - .05, 0, z).rot('z', math.degrees(a)))
    z = h * .40; ring = lambda z, e, w, mt: lathe([(R(z) - .05, z), (R(z) + e, z + .03), (R(z + w) + e, z + w - .03), (R(z + w) - .05, z + w)], 36, mt); o += [ring(z, .10, .34, band), ring(z + 1.35, .10, .26, band), ring(h * .74, .10, .3, 'plaster_rose')]
    m = 18; o += [box(.5, .16, .5, .03, 'plaster' if k % 2 else 'plaster_rose').move(0, 0, -.25).rot('y', 45).rot('z', 90).move(R(z + .85) + .02, 0, z + .85).rot('z', 360 * k / m) for k in range(m)]
    zd = h * .20; dy = -R(zd) - .02; o += [K.door(1.15, 1.7, 'arch', studs=False).move(0, dy - .22, zd), K.frame(1.15, 1.7, 'arch', .22, .5, 'plaster').move(0, dy - .05, zd), box(1.9, .8, .16, .03, 'wood').move(0, dy - .45, zd - .18)]; lx = -R(zd) - .75; o += [tube([(s * .32, lx - 1.35, -.9), (s * .32, lx, zd + .5)], .05, 6, 'wood') for s in (-1, 1)] + [tube([(-.36, lx - 1.35 * (1 - u), -.9 + (zd + 1.4) * u), (.36, lx - 1.35 * (1 - u), -.9 + (zd + 1.4) * u)], .035, 5, 'wood_pale') for u in np.linspace(.12, .9, 8)]
    rc = R(Hc) + .95; o += [lathe([(rc - .9, Hc - .35), (rc, Hc - .55), (rc + .04, Hc - .38), (rc * .72, Hc + h * .045), (rc * .36, Hc + h * .12), (.14, h - .1), (1e-4, h)], 32, 'grass_dry', ribs=16, rib=.05), lathe([(rc * .74, Hc + h * .040), (rc * .77, Hc + h * .05), (rc * .70, Hc + h * .06)], 24, 'rope'), K.moon_finial(1.5).move(0, 0, h - .15)]
    parts = [dict(name='hatch', type='door', pos=(0, dy, zd + .85), size=(1.15, 1.7, .2), movable=dict(kind='door', axis_pos=(-.57, dy, zd), axis_dir=(0, 0, 1), angle_deg=100), interact=dict(pos=(0, dy - .8, zd + .8), action='open'))]; return join(o), parts
def white_tower(seed, h=21., r=2.7):
    """白い鳩の塔: しっくいの円塔、鳩の巣穴の列、四隅の小塔、金の月"""
    g = np.random.default_rng(seed); R = lambda z: r * (1 - .20 * z / h); o = [K.wobble(lathe([(r * 1.35, -3), (r * 1.35, .5), (r * 1.1, .8)] + [(R(z), z) for z in np.linspace(1., h, 12)] + [(1e-4, h)], 28, 'plaster'), .03, .8, seed)]; parts = []
    for i, z in enumerate(np.arange(4.4, h - 1.6, 1.25)):
        for k in range(9): a = 360 * (k + .5 * (i % 2)) / 9; o.append((box(.62, .42, .07, 0, 'plaster_rose').move(0, -.16, 0) + K.frame(.36, .5, 'arch', .10, .26, 'plaster', 7).move(0, -.08, .07) + K.pane(.36, .5, 'arch', .04, 'shade').move(0, -.02, .07)).move(0, -R(z), z).rot('z', a))
    for z, m in ((3.6, 'tile_turq'), (h - .9, 'tile_blue')): o.append(lathe([(R(z) - .02, z), (R(z) + .10, z + .04), (R(z) + .08, z + .5), (R(z) - .05, z + .54)], 28, m))
    Rt = R(h); o += [lathe([(Rt, h - .3), (Rt + .5, h + .05), (Rt + .5, h + .9), (Rt + .22, h + .9), (Rt + .22, h + .15), (1e-4, h + .15)], 28, 'plaster'), lathe([(Rt * .72, h), (Rt * .70, h + 2.2)], 20, 'plaster'), K.dome(Rt * .74, 'onion', 1, 24, 'tile_turq', ribs=10, rings=12, finial='gold').move(0, 0, h + 2.1)] + [(cyl(.3, 1.5, 10, .24, 'plaster') + K.dome(.32, 'pointed', 1, 10, 'plaster_rose', rings=6).move(0, 0, 1.45)).move((Rt + .3) * math.cos(a), (Rt + .3) * math.sin(a), h + .5) for a in np.arange(6) * PI / 3]
    o += [K.pane(.5, 1.1, 'pointed', .05, 'glass_warm').move(0, -Rt * .72 - .01, h + .6).rot('z', a) + K.frame(.5, 1.1, 'pointed', .09, .16, 'plaster_rose').move(0, -Rt * .72 - .02, h + .6).rot('z', a) for a in range(0, 360, 60)]; o.append(_door(0, -r * 1.12 - .12, 1.2, 2.3, parts)); o.append(box(1.9, .9, 2.9, .06, 'plaster').move(0, -r * .86, 0)); parts.append(dict(name='lamp', type='lamp', pos=(0, 0, h + 1.2), size=(Rt * 1.4, 1.1, Rt * 1.4), interact=dict(pos=(0, -1, h + .5), action='light'))); return join(o), parts
def windmill(seed, h=11., r=3.1, sails=8):
    """白い風車: 先細りの円塔・草ぶきの笠・布の帆。羽根は -y 側"""
    g = np.random.default_rng(seed); parts = []; R = lambda z: r * (1 - .28 * z / h); L = 6.6; hz = h + .9
    o = [K.wobble(lathe([(r * 1.1, -3.5), (r * 1.1, .3)] + [(R(z), z) for z in np.linspace(.4, h, 8)] + [(1e-4, h)], 24, ['plaster', 'adobe_pale'][seed % 2]), .04, .8, seed), lathe([(R(h) + .1, h - .1), (R(h) + .4, h), (R(h) * .95, h + 1.), (.5, h + 2.9), (1e-4, h + 3.1)], 24, 'grass_dry', ribs=12, rib=.05), _door(0, -r - .02, 1.2, 2.2, parts), tube([(0, 1., hz), (0, -R(h) - 1.35, hz)], .17, 8, 'wood_dark'), lathe([(R(4.6) - .02, 4.6), (R(4.6) + .06, 4.65), (R(5.) + .06, 5.), (R(5.) - .05, 5.05)], 24, 'plaster_sky')]
    for a, z in ((-40, 6.6), (50, 6.6), (140, 6.), (230, 6.6)): o.append((K.pane(.6, .9, 'arch', .05, 'glass_warm') + K.frame(.6, .9, 'arch', .1, .16, 'wood')).move(0, -R(z) - .02, z).rot('z', a))
    y = -R(h) - 1.15; s = []; cm = ['cloth_cream', 'cloth_rose', 'cloth_saffron', 'cloth_cream'][seed % 4]
    for k in range(sails): q = [tube([(0, 0, 0), (0, 0, L)], .06, 5, 'wood')]; p = np.array([[.05, 1.], [.05, L - .2], [1.9 + g.uniform(-.2, .2), L - 1.2]]); q.append(K.extrude(p, .03, (), cm if k % 3 else 'cloth_cream').rot('x', 90).warp(lambda P: P + np.c_[P[:, 0] * 0, -.28 * np.sin(np.clip(P[:, 0] / 2, 0, 1) * PI), P[:, 0] * 0])); s.append(join(q).rot('y', 360 * k / sails + 7).move(0, y, hz))
    a = np.linspace(0, 2 * PI, sails * 1 + 1); s.append(tube(np.c_[(L - .3) * np.sin(a + .122), np.full(len(a), y), hz + (L - .3) * np.cos(a + .122)], .02, 4, 'rope')); parts.append(dict(name='sails', type='prop', pos=(0, y, hz), size=(2 * L, 2 * L, .5), movable=dict(kind='rotor', axis_pos=(0, y, hz), axis_dir=(0, 1, 0), angle_deg=360))); return join(o + s), parts
def mudtower(rng, r, h, mat='adobe', crown=True, n=12):
    """要塞の角の塔（先細り・段の帯・矢狭間・冠）"""
    R = lambda z: r * (1 - .16 * max(z, 0) / h); o = [lathe([(R(0) * 1.06, -9), (R(0) * 1.04, 0), (R(h * .55), h * .55), (R(h * .55) + .12, h * .55 + .05), (R(h * .6) + .12, h * .6), (R(h * .6), h * .6 + .05), (R(h), h), (R(h) + .35, h + .4), (R(h) + .35, h + 1.2), (R(h) + .02, h + 1.2), (R(h) + .02, h + .2), (1e-4, h + .2)], n * 2, mat)]
    for k in range(n): o.append(box(.45, R(h) * 2 * PI / n * .55, .8, 0, mat).move(R(h) + .2, 0, h + 1.15).rot('z', 360 * k / n)); 
    for f in (.32, .72):
        for k in range(5): o.append((box(.34, .1, 1.1, 0, 'glass_warm' if rng.random() < .5 else 'shade') + K.frame(.34, 1.1, 'rect', .12, .22, mat).move(0, -.06, 0)).move(0, -R(h * f) - .01, h * f).rot('z', 72 * k + 36 * (f > .5) + 20))
    return join(o)
def mesa(seed, a, b, H, down=30., nt=120, talus=.22, step=5, mat='rock_red', req=None):
    """岩の台・岩の塔: 層の硬さで段になった崖。頂は平ら（z=H）、裾は地中へ。req=[(極角, 半径)] を渡すと、上に載る物の外周より内へ崖が食い込まない"""
    g = np.random.default_rng(seed); t = np.linspace(0, 2 * PI, nt, endpoint=False); ph = g.uniform(0, 6.28, 9); base = 1 + .10 * np.sin(2 * t + ph[0]) + .08 * np.sin(3 * t + ph[1]) + .05 * np.sin(5 * t + ph[2]); fl = .055 * np.abs(np.sin(9 * t + ph[3] + 1.2 * np.sin(2 * t))) + .035 * np.abs(np.sin(17 * t + ph[4])) + .015 * np.sin(31 * t + ph[5]); z = np.r_[np.linspace(-down, 0, 7)[:-1], np.linspace(0, H, 26)]; rows = []; hard = g.uniform(0, 1, step + 1)
    for q in z:
        u = np.clip(q / H, 0, 1); k = u * step; i = min(int(k), step - 1); f = k - i; s = 1 + talus * (1 - u) ** 1.6 - .05 * hard[i] + .045 * (f ** 6) * (1 if q < H else 0) + (0 if q > 0 else -q / H * .55); w = 1 - fl * (1.7 - .9 * u) * (1.2 - .5 * hard[i]) + .012 * np.sin(23 * t + q * .8 + ph[6]); rows.append(np.c_[a * base * s * w * np.cos(t), b * base * s * w * np.sin(t), np.full(nt, q) + (.5 * np.sin(4 * t + ph[7]) if 0 < u < 1 else 0)])
    if req is not None: # 上に載る塔と城壁の外周＋余白まで岩を張り出させる
        ph_ = np.arctan2(rows[0][:, 1], rows[0][:, 0]); dq = np.abs((req[:, 0][None] - ph_[:, None] + PI) % (2 * PI) - PI); need = np.where(dq < 2.2 * PI / nt, req[:, 1][None], 0).max(1); need = np.maximum(need, np.maximum(np.roll(need, 1), np.roll(need, -1))); need = np.maximum(need, (np.roll(need, 2) + np.roll(need, -2) + need * 2) / 4)
        for j, q in enumerate(z):
            u = np.clip(q / H, 0, 1); k = u * step; i = min(int(k), step - 1); f = k - i; lo = need * (1 + .13 * (1 - u) ** 1.4 + .030 * (f ** 5) * (u < 1) + (0 if q > 0 else -q / H * .5)) + (1 - u) * 2.2 * np.abs(np.sin(9 * t + ph[3] + 1.2 * np.sin(2 * t))) + (1 - u) * 1.2 * np.abs(np.sin(17 * t + ph[4])); r0 = np.hypot(rows[j][:, 0], rows[j][:, 1]); rows[j][:, :2] *= (np.maximum(r0, lo) / r0)[:, None]
    for s, dz in ((.965, .15), (.80, .05), (.4, 0.), (.0005, 0.)): rows.append(np.c_[rows[len(z) - 1][:, :2] * s, np.full(nt, H + dz)])
    m = grid(np.stack(rows), wrapv=True, flip=True, mat=mat); m.names = [mat, 'sand_pile']; nz = len(z) - 1; m.M[:] = 0; q = np.arange(len(m.F)) % (len(m.F) // 2) // nt; m.M[q >= nz + 1] = 1; return m
def beast(kind='goat', pose='stand', seed=0):
    """やぎ・ひつじ・ろば。頭は -y"""
    r = np.random.default_rng(seed); S = 1.55 if kind == 'donkey' else 1.; fur = dict(goat='fur_dark', sheep='fur_white', donkey='camel', kid='fur_white')[kind]; z = .24 if pose == 'lie' else .56; fat = .20 if kind == 'sheep' else .155; b = [('ell', (0, 0, z), (fat, .36, fat + .03)), ('ell', (0, .2, z), (fat * .95, .2, fat))]; hd = np.array([r.uniform(-.06, .06), -.58, z + .30]) if pose != 'graze' else np.array([.05, -.60, .10]); b += [('cap', (0, -.28, z + .06), hd + [0, .08, 0], .095, .065), ('ell', hd, (.06, .10, .065)), ('cap', hd, hd + [0, -.13, -.045], .045, .034)] + [('cap', hd + [s * .04, .05, .03], hd + [s * (.12 if kind != 'donkey' else .05), .06, .02 if kind != 'donkey' else .17], .022, .012) for s in (-1, 1)] + [('cap', (0, .36, z + .05), (0, .44, z - .08), .03, .015)]
    b += [('cap', (s * .10, y, z - .05), (s * .105, y + r.uniform(-.06, .06), .03), .05, .028) for s in (-1, 1) for y in (-.24, .26)] if pose != 'lie' else [('ell', (s * .12, y, .07), (.05, .15, .05)) for s in (-1, 1) for y in (-.2, .25)]
    m = [dec(F.blob(b, .05, .038, fur, (lambda P, d: d + .012 * np.sin(P[..., 0] * 40) * np.sin(P[..., 1] * 37) * np.sin(P[..., 2] * 41)) if kind == 'sheep' else None), .045)]
    if kind == 'goat': m += [tube([hd + [s * .03, .04, .05], hd + [s * .05, .09, .15], hd + [s * .08, .18, .17]], [.016, .012, .004], 5, 'rock_pale') for s in (-1, 1)]
    return join(m).scale(S)
# ---- 地形に沿う網 ----
def heap(H, cx, cy, rx, ry, yaw, h, base=None, nr=9, nt=30, skew=.25, edge=.25):
    """砂の吹きだまり: 地面（または base(x,y)）の上に盛り、縁は地面の下へ消える。局所座標の網と原点の高さを返す"""
    t = np.linspace(0, 2 * PI, nt, endpoint=False); s = np.linspace(0.02, 1, nr)[:, None]; u, v = rx * s * np.cos(t) - skew * rx * (1 - s) , ry * s * np.sin(t) * (1 + .08 * np.sin(3 * t)); c, q = math.cos(math.radians(yaw)), math.sin(math.radians(yaw)); X, Y = cx + u * c - v * q, cy + u * q + v * c; g = H(X, Y); g = g if base is None else np.maximum(g, base(X, Y)); z = g + h * (1 - s ** 2) ** 1.5 - edge * s ** 5; z0 = float(H(cx, cy)); return grid(np.stack([X - cx, Y - cy, z - z0], -1), wrapv=True, flip=False, mat='sand_pile') + _cap(X, Y, z, cx, cy, z0), z0
def _cap(X, Y, z, cx, cy, z0): n = X.shape[1]; P = np.c_[X[0] - cx, Y[0] - cy, z[0] - z0]; return Mesh(np.r_[P, P.mean(0)[None]], np.stack([np.arange(n), (np.arange(n) + 1) % n, np.full(n, n)], -1), names=['sand_pile'])
def pond(Z, cx, cy, r, seed=0, nt=72):
    """池: 地面をなだらかな皿に彫り（Z.cut）、水位の等高線を岸にする。水面の網・水位・岸の半径関数・岸の点を返す"""
    g = np.random.default_rng(seed); H = Z.T.height; a = np.linspace(0, 2 * PI, 25)[:-1]; ring = np.concatenate([H(cx + r * k * np.cos(a), cy + r * k * np.sin(a)) for k in (.9, 1.2, 1.5)]); zw = float(np.percentile(ring, 4)) - .15
    Z.cut(cx, cy, 1.5 * r, 1.5 * r, zw + .45, g.uniform(0, 90), fade=1.9 * r, level=True); b = g.uniform(0, 6.28)
    for q, w in ((0, 1.0), (.62, .55), (.55, .62), (.7, .4)): Z.cut(cx + q * r * math.cos(b), cy + q * r * math.sin(b), 1.0 * r * w, .8 * r * w, zw - 1.0, g.uniform(0, 90), fade=.62 * r, level=False); b += 2.1 + g.uniform(-.4, .4)
    t = np.linspace(0, 2 * PI, nt, endpoint=False); q = np.arange(.3, 2.3 * r, .12); Q = H(cx + q[:, None] * np.cos(t), cy + q[:, None] * np.sin(t)) > zw; R0 = q[np.where(Q.any(0), Q.argmax(0), len(q) - 1)]; rho = lambda u: np.interp(np.asarray(u, float) % (2 * PI), np.r_[t, 2 * PI], np.r_[R0, R0[0]]); e = np.c_[cx + R0 * np.cos(t), cy + R0 * np.sin(t)]
    return K.poly(np.c_[(R0 + .8) * np.cos(t), (R0 + .8) * np.sin(t)], (), 0., mat='pool'), zw, rho, e
def spire(seed, r, H, down=26.):
    """岩の塔: 薄い地層を1枚ずつ積む。硬い層はひさしになり、柔らかい層はくぼむ。縦の割れ目が層を貫き、角の岩塊が欠け、裾は崖錐と落ち石"""
    g = np.random.default_rng(seed); o = []; LZ = [-3.]; 
    while LZ[-1] < H * 1.08: LZ.append(LZ[-1] + H * g.choice([.020, .038, .070, .13], p=[.3, .3, .22, .18]))
    LZ = np.array(LZ); nl = len(LZ) - 1; hard = g.uniform(0, 1, nl); hard[1::2] = np.clip(hard[1::2] + .45, 0, 1); big = g.random(nl) < .24; big[:3] = False; MT = np.where(big, 2, np.where(g.random(nl) < .10, 0, 1)); TN = g.uniform(-.34, .0, nl); TN[MT == 2] = g.uniform(-.06, .14, int((MT == 2).sum())); k_ = np.r_[False, big[:-1]]; TN[k_ & (MT == 1)] -= .12; SB = 1.14 - np.r_[0, np.cumsum(np.where(big, g.uniform(.07, .15, nl), .012))][:nl]; SB = np.maximum(SB, .30)
    nb = int(g.integers(3, 5)); ax = g.uniform(0, 6.28); xs = (np.arange(nb) - (nb - 1) / 2) * 1.12; hs = np.r_[1., np.sort(g.uniform(.26, .74, nb - 1))[::-1]]; hs = hs[np.argsort(np.abs(np.arange(nb) - g.integers(0, nb)))]; nt = 48; t = np.linspace(0, 2 * PI, nt, endpoint=False)
    for i in range(nb):
        h = H * hs[i]; rb = r * g.uniform(.66, .92) * (.75 + .35 * hs[i]); x0, y0 = r * xs[i], r * g.uniform(-.42, .42); a0, el = g.uniform(0, 6.28), g.uniform(.80, 1.2); n4 = g.uniform(2.2, 3.4)
        sq = (np.abs(np.cos(t - a0)) ** n4 + np.abs(np.sin(t - a0) * el) ** n4) ** (-1 / n4); nc = int(g.integers(5, 8)); ca = np.sort(g.uniform(0, 2 * PI, nc)); cd = g.uniform(.10, .30, nc); cw = g.uniform(.045, .075, nc); sec = np.searchsorted(ca, t) % nc; stp = g.uniform(0, .30, nc); stp[g.integers(nc)] = 0
        rows, M, T = [], [], []; bite = np.zeros(nc)
        for k in range(nl):
            z0, z1 = LZ[k], min(LZ[k + 1], h * 1.05); 
            if z0 > h: break
            u = max(z0, 0) / H; bite = np.clip(bite + (g.random(nc) < .16) * g.uniform(.03, .13, nc) - .008, 0, .30); fl = SB[k] + .10 * math.exp(-max(z0, 0) / (.07 * H)); cr = sum(d * np.exp(-((((t - c - .10 * math.sin(k * .7 + c * 5)) + PI) % (2 * PI) - PI) / w) ** 2) for c, d, w in zip(ca, cd, cw)); dead = (z0 > h * (1 - stp[sec]))
            jit = g.normal(0, .010, nt) + .030 * np.abs(np.sin(6.5 * t + i + .05 * k)) + .012 * np.sin(23 * t + k); base = rb * sq * fl * (1 - cr - bite[sec] + jit); base = np.where(dead, base * .62, base); lip = (.050 + .035 * hard[k]) if big[k] else .004 + .014 * hard[k]; th = z1 - z0
            for q, e in ((0., -.030 * (1 - hard[k]) * (k > 0 and big[k - 1]) - .008), (.34, lip * .55), (.97, lip)): R = base * (1 + e); rows.append(np.c_[x0 + R * np.cos(t), y0 + R * np.sin(t), z0 + th * q + .006 * H * np.sin(2 * t + a0) * min(max(z0, 0) / (.2 * H), 1)]); M.append(MT[k]); T.append(TN[k] + (.10 if q > .5 else -.10))
        top = rows[-1]; c = np.array([x0, y0, 0]); rows += [np.c_[(top[:, :2] - c[:2]) * .82 + c[:2], top[:, 2] + .012 * H * g.uniform(.2, 1)], np.c_[(top[:, :2] - c[:2]) * .42 + c[:2] + g.uniform(-.1, .1, 2) * rb, top[:, 2] + .020 * H], np.c_[(top[:, :2] - c[:2]) * .001 + c[:2], np.full(nt, top[:, 2].mean() + .022 * H)]]; M += [1, 1, 1]; T += [-.05, 0, 0]
        m = grid(np.stack(rows), wrapv=True, flip=True, mat='adobe_dark'); m.names = ['rock_red', 'adobe_dark', 'adobe']; q = (np.arange(len(m.F)) % (len(m.F) // 2)) // nt; m.M = np.array(M, 'i4')[np.minimum(q, len(M) - 1)].astype(m.M.dtype); m.T = np.repeat(np.array(T, 'f4'), nt); o.append(m)
    # 崖錐: 割れ目ごとに扇がふくらみ、上は急で下はゆるい。表に落ち石
    nq = 72; tq = np.linspace(0, 2 * PI, nq, endpoint=False); p = g.uniform(0, 6.28, 4); W = r * (nb * .56 + .35); E = lambda a: W * r / np.hypot(r * 1.0 * np.cos(a), W * np.sin(a)); fan = lambda a: 1 + .13 * np.abs(np.sin(3.5 * a + p[0])) + .06 * np.sin(8 * a + p[1]) + .03 * np.sin(19 * a + p[2]); zt = .20 * H; prof = [(-down, 3.1), (-down * .5, 2.62), (-.02 * H, 2.12), (.03 * H, 1.86), (.08 * H, 1.60), (.13 * H, 1.34), (.175 * H, 1.10), (zt, .86), (zt + .4, .001)]
    m = grid(np.stack([np.c_[E(tq) * k * fan(tq) * np.cos(tq), E(tq) * k * fan(tq) * np.sin(tq), np.full(nq, z) + (.012 * H * np.sin(11 * tq + k * 9) if z > -down else 0)] for z, k in prof]), wrapv=True, flip=True, mat='adobe_dark'); m.names = ['adobe_dark', 'sand_pile', 'rock_red']; q = (np.arange(len(m.F)) % (len(m.F) // 2)) // nq; m.M = np.where(q <= 2, 1, np.where((q * 7 + np.arange(len(m.F)) % nq // 5) % 3 == 0, 2, 0)).astype(m.M.dtype); m.T = np.repeat(np.array([0, 0, -.05, -.12, -.06, -.15, -.1, -.1, 0], 'f4'), nq) + g.normal(0, .05, nq * len(prof)).astype('f4'); o.append(m)
    for i in range(26): a = g.uniform(0, 6.28); k = g.uniform(1.05, 2.3); z = float(np.interp(k, [q[1] for q in prof[:8]][::-1], [q[0] for q in prof[:8]][::-1])); s = r * g.choice([.06, .10, .17, .26], p=[.4, .3, .2, .1]); o.append(K.rock(s, seed * 100 + i, 1, .5, .8, ['adobe_dark', 'adobe', 'rock_red'][i % 3]).tint(float(g.uniform(-.25, .1))).move(E(a) * k * float(fan(a)) * math.cos(a), E(a) * k * float(fan(a)) * math.sin(a), z + s * .15))
    return join(o)
def flame(h=.8, r=.2, seed=0, n=3):
    """炎: ねじれた舌を数枚寄せる"""
    g = np.random.default_rng(seed); return join([lathe([(1e-4, 0), (r * .8, h * .06), (r, h * .20), (r * .72, h * .46), (r * .30, h * .78), (1e-4, h)], 9, 'flame', ribs=5, rib=.22, twist=1.4 / h).scale(q, q, q).rot('x', g.uniform(-9, 9)).move(d * math.cos(a), d * math.sin(a), 0) for q, d, a in [(1., 0, 0)] + [(g.uniform(.45, .7), r * .75, 2.1 * k + g.uniform(-.4, .4)) for k in range(n)]])
def badgir(w, h, mat):
    """風採り塔: 詰まった胴と、上の三分の一だけの縦の口、庇と小さな冠"""
    hb = h * .56; o = [box(w, w, hb, .05, mat, taper=.04), box(w * .74, w * .74, h * .34, 0, 'shade').move(0, 0, hb), box(w * 1.12, w * 1.12, .16, .04, mat).move(0, 0, hb - .05), box(w * 1.14, w * 1.14, .20, .04, mat).move(0, 0, h * .90)] + [box(w * .20, w * .17, h * .36, 0, mat).move(u * w * .40, -w * .41, hb).rot('z', 90 * k) for k in range(4) for u in (-1, 0, 1)] + [cyl(.05, w + .7, 6, mat='wood').rot('x', 90).move(u * w * .28, w / 2 + .35, hb * .72) for u in (-1, 1)]; return join(o + [K.dome(w * .36, 'pointed', 1, 12, mat, rings=6).move(0, 0, h * .96)])

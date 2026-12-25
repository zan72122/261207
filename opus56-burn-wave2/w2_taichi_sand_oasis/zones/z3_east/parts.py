"""z3_east の部品: 石積み（段積み＋迫石）、水道橋の径間の文法、太鼓橋、東屋、隊商宿、小物。kit に無い形だけをここに書く"""
import numpy as np, math
import core.kit as K, core.folk as F
from core.kit import Mesh, join, box, cyl, lathe, tube, spline, extrude, wall, sweep, dome, lantern, pane, frame, grid
from core.paths import cache
# ---------- 石（面取りした六面体を何百個でも一度に作る）----------
def _tmpl():
    c = lambda s: (s[0] > 0) * 4 + (s[1] > 0) * 2 + (s[2] > 0); F_ = []; S = np.array([[x, y, z] for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)], float); V = np.stack([S * (1 - .2 * (1 - np.eye(3)[a])) for a in range(3)], 1).reshape(-1, 3)
    for a in range(3):
        b, d = (a + 1) % 3, (a + 2) % 3
        for g in (-1, 1):
            q = []
            for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1)): s = [0, 0, 0]; s[a], s[b], s[d] = g, u, v; q.append(c(s) * 3 + a)
            F_ += [q[:3], [q[0], q[2], q[3]]]
            for h in (-1, 1):  # a-b の稜
                e = []
                for w, ax in ((-1, a), (1, a), (1, b), (-1, b)): s = [0, 0, 0]; s[a], s[b], s[d] = g, h, w; e.append(c(s) * 3 + ax)
                F_ += [e[:3], [e[0], e[2], e[3]]]
    F_ += [[k * 3, k * 3 + 1, k * 3 + 2] for k in range(8)]; F_ = np.array(F_); t = V[F_]; n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); bad = (n * t.mean(1)).sum(1) < 0; F_[bad] = F_[bad][:, ::-1]; return S, F_
_S8, _F8 = _tmpl()
def hexa(Q, cham=.03, mat='rock_pale', T=None):
    """Q[n,8,3]: 角の並びは (x>0)*4+(y>0)*2+(z>0)。全ての稜を cham だけ落とす"""
    Q = np.asarray(Q, float).reshape(-1, 8, 3); n = len(Q)
    if not n: return Mesh()
    k = np.arange(8); D = []
    for b in (4, 2, 1): d = Q[:, k ^ b] - Q; L = np.linalg.norm(d, axis=-1, keepdims=True) + 1e-9; D.append(d / L * np.minimum(cham, L * .35))
    V = np.stack([Q + D[1] + D[2], Q + D[0] + D[2], Q + D[0] + D[1]], 2).reshape(n, 24, 3); vol = np.einsum('ni,ni->n', np.cross(Q[:, 4] - Q[:, 0], Q[:, 2] - Q[:, 0]), Q[:, 1] - Q[:, 0]); f = np.where((vol < 0)[:, None, None], _F8[None, :, ::-1], _F8[None]) + np.arange(n)[:, None, None] * 24
    return Mesh(V.reshape(-1, 3), f.reshape(-1, 3), names=[mat], T=None if T is None else np.repeat(np.asarray(T, float), 24))
def rotm(rx=0, ry=0, rz=0):
    a, b, c = np.radians([rx, ry, rz]); ca, sa, cb, sb, cc, sc = math.cos(a), math.sin(a), math.cos(b), math.sin(b), math.cos(c), math.sin(c); return np.array([[cc, -sc, 0], [sc, cc, 0], [0, 0, 1]]) @ np.array([[cb, 0, sb], [0, 1, 0], [-sb, 0, cb]]) @ np.array([[1, 0, 0], [0, ca, -sa], [0, sa, ca]])
def blocks(C, S, r, cham=.03, jit=.012, mat='rock_pale', tv=.16, R=None):
    """中心 C[n,3] と大きさ S[n,3] の石。角ごとに少しゆがみ、石ごとに明暗が違う"""
    C, S = np.asarray(C, float).reshape(-1, 3), np.asarray(S, float).reshape(-1, 3); q = _S8[None] * S[:, None] / 2 + r.normal(0, jit, (len(C), 8, 3))
    if R is not None: q = np.einsum('nij,nkj->nki', np.asarray(R, float).reshape(-1, 3, 3), q)
    return hexa(q + C[:, None], cham, mat, r.normal(0, tv, len(C)))
def fill(r, x0, x1, z0, z1, th, ch=.42, bl=.85, holes=(), keep=None, mat='rock_pale', cham=.03, jit=.012, tv=.16, layers=2, tumble=.0):
    """段積みの壁（xz 面、厚さ y=±th/2）。holes: f(z)->[(xa,xb),…] はその高さで空ける区間。keep(x,z)->bool で崩す"""
    C, S, R = [], [], []; n = max(1, round((z1 - z0) / ch)); h = (z1 - z0) / n
    for i in range(n):
        z = z0 + (i + .5) * h; iv = [(x0, x1)]
        for f in holes:
            for a, b in f(z): iv = [q for u, v in iv for q in ((u, min(v, a)), (max(u, b), v)) if q[1] - q[0] > .10]
        for u, v in iv:
            for l in range(layers):
                L = v - u; k = max(1, int(round(L / bl + r.uniform(-.25, .25)))); e = np.linspace(u, v, k + 1)
                if k > 1: e[1:-1] += (.25 if (i + l) % 2 else -.25) * L / k + r.uniform(-.1, .1, k - 1) * L / k
                for a, b in zip(e[:-1], e[1:]):
                    x = (a + b) / 2
                    if keep is not None and not keep(x, z): continue
                    C.append((x, (l - (layers - 1) / 2) * th / layers + r.normal(0, .010), z)); S.append((b - a - .008, th / layers, h - .006)); edge = tumble and keep is not None and not all(keep(x + dx, z + dz) for dx, dz in ((.7, 0), (-.7, 0), (0, .5))); R.append(rotm(*(r.normal(0, tumble, 3))) if edge else np.eye(3))
    return blocks(C, S, r, cham, jit, mat, tv, R) if C else Mesh()
def ring(r, cx, zs, ri, ro, th, n, a0=0., a1=180., keep=None, mat='rock_pale', cham=.025, tv=.14, layers=2, gap=.004):
    """迫石の輪"""
    A = np.radians(np.linspace(a0, a1, n + 1)); Q = []
    for i in range(n):
        for l in range(layers):
            am = (A[i] + A[i + 1]) / 2
            if keep is not None and not keep(cx + (ri + ro) / 2 * math.cos(am), zs + (ri + ro) / 2 * math.sin(am)): continue
            o = r.normal(0, .010); y0, y1 = -th / 2 + l * th / layers + o, -th / 2 + (l + 1) * th / layers + o - .004; q = []
            for a in (A[i] + gap / ri, A[i + 1] - gap / ri):
                for y in (y0, y1):
                    for R in (ri, ro): q.append((cx + R * math.cos(a), y, zs + R * math.sin(a)))
            Q.append(np.array(q) + r.normal(0, .008, (8, 3)))
    return hexa(np.array(Q), cham, mat, r.normal(0, tv, len(Q))) if Q else Mesh()
def arch_hole(cx, zs, r_): return lambda z: [(cx - r_, cx + r_)] if z <= zs else ([(cx - math.sqrt(r_ * r_ - (z - zs) ** 2), cx + math.sqrt(r_ * r_ - (z - zs) ** 2))] if z - zs < r_ else [])
def rep(m, X, yaw=None, tv=0., r=None, sc=None):
    """同じ形を何度も貼る"""
    X = np.asarray(X, np.float32).reshape(-1, 3); k = len(X)
    if not k: return Mesh()
    P = np.broadcast_to(m.P, (k, len(m.P), 3)).copy()
    if sc is not None: P *= np.asarray(sc, np.float32).reshape(-1, 1, 1)
    if yaw is not None: a = np.radians(np.asarray(yaw, float)); c, s = np.cos(a)[:, None], np.sin(a)[:, None]; P = np.stack([P[..., 0] * c - P[..., 1] * s, P[..., 0] * s + P[..., 1] * c, P[..., 2]], -1)
    P = P + X[:, None]; T = np.tile(m.T, (k, 1)) + (r.normal(0, tv, k)[:, None] if tv else 0); return Mesh(P.reshape(-1, 3), (m.F[None] + np.arange(k)[:, None, None] * len(m.P)).reshape(-1, 3), np.tile(m.M, k), m.names, T.ravel())
def star(r_, h=.04, n=8, q=.72, mat='gold'):
    """星形の浮き出し（xz 面、前は -y）"""
    a = np.pi * np.arange(2 * n) / n; R = np.where(np.arange(2 * n) % 2, r_ * q, r_); return extrude(np.c_[R * np.cos(a), R * np.sin(a)], h, (), mat).rot('x', 90)
def cloth2(name, w=1., d=1., h=1., mat='cloth_cream', var=0, step=2, thick=.014):
    """布の書棚を間引いて軽くした物"""
    P = np.load(cache('cloth_lib.npz'))[f'{name}{var}']; i = np.unique(np.r_[np.arange(0, P.shape[0], step), P.shape[0] - 1]); j = np.unique(np.r_[np.arange(0, P.shape[1], step), P.shape[1] - 1]); P = P[np.ix_(i, j)] * [w, d, h]; n = np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1)); n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9; A, B = P + n * thick / 2, P - n * thick / 2; a, b = P.shape[:2]; I = np.arange(a * b).reshape(a, b); e = np.concatenate([I[:-1, 0], I[-1, :-1], I[1:, -1][::-1], I[0, 1:][::-1]]); e2 = np.roll(e, -1); return grid(A, mat=mat) + grid(B, flip=True, mat=mat) + K.quads(np.concatenate([A.reshape(-1, 3), B.reshape(-1, 3)]), np.stack([e, e2, e2 + a * b, e + a * b], -1), names=[mat])
# ---------- 水道橋（天端 z=0、下は地中へ）----------
BAY, PW = 7.6, 2.2; RB = (BAY - PW) / 2; SP = -6.6; RS = 1.15; SX = 1.9
def aq_pier(seed, top=-3.25, ragged=0., H=19.):
    """橋脚。top より上は無い。ragged: 上端の崩れの幅 m"""
    r = np.random.default_rng(seed); s = r.uniform(-1, 1); kp = (lambda x, z: z < top - ragged * (.5 + .5 * math.sin(x * 2.3 + seed)) - .35 * ragged * s * x) if ragged else None
    m = [fill(r, -PW / 2, PW / 2, SP, top, 2.5, .44, .8, keep=kp, tumble=5.), fill(r, -PW / 2 - .10, PW / 2 + .10, -H, SP - .30, 2.7, .50, .95, keep=kp, tumble=5.)]
    if top > SP + ragged: m.append(fill(r, -PW / 2 - .26, PW / 2 + .26, SP - .30, SP, 3.0, .30, .9))
    return join(m)
def backing(cx, zc, R0, top, hy, x0, x1, mat, n=40):
    """輪石と上の石の間の裏込め: 輪石の外周の少し内から top(x) までを、石の面より少し奥の面でふさぐ（前後2面）"""
    x = np.linspace(x0, x1, n); lo = zc + np.sqrt(np.maximum(R0 ** 2 - (x - cx) ** 2, 0)); hi = np.maximum(top(x), lo); o = []
    for y, f in ((-hy, 0), (hy, 1)):
        P = np.stack([np.stack([x, np.full(n, y), q], -1) for q in (lo, hi)], 1); m = grid(P, mat=mat); t = m.P[m.F]; ny = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])[:, 1].sum(); o.append(m if ny * y > 0 else grid(P, flip=True, mat=mat))
    return join(o)
def aq_span(seed, kind='ok', holes=.03):
    """径間1つ。kind: ok / chip（天端の欠け）/ notop（上段が片側だけ）/ bare（上段なし）/ crown（大アーチの頂が落ちた）/ horn（両脇の迫り出しだけ）/ patch（日干し煉瓦で繕った）"""
    r = np.random.default_rng(seed); sg = r.choice([-1, 1]); a, b, c = r.uniform(.6, 1.4), r.uniform(0, 6.28), r.uniform(-.4, .4); jag = lambda x: .42 * math.sin(x * 2.1 * a + b) + .25 * math.sin(x * 5.3 + b * 2); lost = {}
    def keep(x, z):
        q = (round(x, 1), round(z, 1)); lost.setdefault(q, r.random() < holes)
        if lost[q] and z > -3.2: return False
        if kind == 'ok' or kind == 'patch': return z < -.35 or math.sin(x * 1.7 + b) > -.75
        if kind == 'chip': return z < -.55 - max(0, .9 * math.sin(x * .9 * a + b) + .2 * jag(x))
        if kind == 'notop': return z < -3.0 or (z < -2.1 and sg * x > c + jag(x) * .5) or (z >= -2.1 and sg * x > SX + .30 + .12 * jag(x) + max(0, z + 1.3) * .35 + (.45 if z > -.64 else 0))   # 拱は頂の手前で折れ、笠石の下は壁で詰まる
        if kind in ('bare', 'fillin'): return z < -3.05 + .3 * jag(x)
        if kind == 'crown': return abs(x - c) > 1.35 + (z - SP - RB) * .55 + .35 * jag(x + z) and z < -.6 + .4 * jag(x * 1.3)
        if kind == 'horn': return abs(x) > BAY / 2 - .9 - max(0, -(z + 3.4)) * .42 + .2 * jag(x + z * 2) and z < -4.3 + 1.1 * sg * np.sign(x) + .4 * jag(x)
        return True
    top_ok = kind not in ('bare', 'horn', 'fillin'); hb = arch_hole(0, SP, RB + .56); m = [ring(r, 0, SP, RB, RB + .58, 2.02, 17, keep=keep)]
    m.append(fill(r, -BAY / 2, BAY / 2, SP, -3.25, 1.92, .42, .85, [hb], keep, tumble=6.)); m.append(fill(r, -BAY / 2, BAY / 2, -3.25, -2.98, 2.3, .27, 1.1, (), keep))
    if top_ok:
        zs = -2.02; m += [ring(r, s * SX, zs, RS, RS + .30, 1.62, 11, keep=keep) for s in (-1, 1)]; m.append(fill(r, -BAY / 2, BAY / 2, -2.98, -.62, 1.52, .36, .7, [arch_hole(s * SX, zs, RS + .28) for s in (-1, 1)], keep, tumble=5.))
        m.append(fill(r, -BAY / 2, BAY / 2, -.62, -.44, 1.95, .18, 1.0, (), keep))
        for s in (-1, 1): m.append(fill(r, -BAY / 2, BAY / 2, -.44, -.12, .36, .32, .9, (), keep, layers=1).move(0, s * .62, 0))
        m.append(fill(r, -BAY / 2, BAY / 2, -.12, .02, 1.75, .14, .8, (), lambda x, z: keep(x, -.1) and math.sin(x * 1.9 + b * 3) > -.2, layers=1))
    if kind in ('ok', 'patch', 'notop'):
        for s in (-1, 1):
            if kind != 'notop' or s == sg: u = (SX + .66 if kind == 'notop' else SX - RS - .2, SX + RS + .2); m.append(backing(s * SX, zs, RS + .2, lambda x: np.full(np.shape(x), -.66), .71, *sorted((s * u[0], s * u[1])), 'rock_pale'))
    if kind == 'fillin': m.append(fill(r, -RB + .02, RB - .02, -17, SP + RB, 1.35, .38, .62, (), lambda x, z: abs(x) < math.sqrt(max(RB ** 2 - max(z - SP, 0) ** 2, 0)) - .2 and z < SP + RB - .5 - .5 * abs(math.sin(x * 1.3 + b)), 'rock_pale', .03, .012, layers=1))   # 後の世に石で塞いだ径間
    if kind == 'patch': m.append(fill(r, -RB + .02, RB - .02, -17, SP + 1.6, 1.3, .16, .34, [lambda z: [(-.75, .75)] if z < SP - .6 else []], lambda x, z: abs(x) < math.sqrt(max(RB ** 2 - max(z - SP, 0) ** 2, 0)) - .16, 'adobe_dark', .008, .006, layers=1))
    return join(m)
# ---------- 太鼓橋（x が橋の向き、z=0 が水面）----------
def bridge(r, zw=.95, ze=.95, rise=2.45, L=14., hw=1.35):
    base = (zw + ze) / 2; dk = lambda x: base + (ze - zw) / 2 * np.clip(x / (L / 2), -1, 1) + rise * (.5 + .5 * np.cos(np.pi * np.clip(x / (L / 2), -1, 1)))  # 両たもとの地面の高さに合わせる
    ri = 2.75; zs = base - 1.05; m, parts = [], []; X = np.linspace(-L / 2 - .4, L / 2 + .4, 60)
    top = lambda z: [(-99, X[dk(X) - .16 > z][0]), (X[dk(X) - .16 > z][-1], 99)] if (dk(X) - .16 > z).any() else [(-99, 99)]
    m += [ring(r, 0, zs, ri, ri + .40, 2 * hw + .10, 19, mat='rock_pale')] + [ring(r, s * 4.75, zs + .35, .62, .86, 2 * hw + .06, 9) for s in (-1, 1)]
    m.append(fill(r, -L / 2 - .3, L / 2 + .3, base - 2.7, base + rise, 2 * hw, .27, .62, [arch_hole(0, zs, ri + .38)] + [arch_hole(s * 4.75, zs + .35, .84) for s in (-1, 1)] + [lambda z: top(z + .14)], mat='adobe_pale', cham=.02, jit=.007))
    m.append(backing(0, zs, ri + .30, lambda x: dk(x) - .15, hw - .03, -2.98, 2.98, 'adobe_pale'))
    C, S = [], []; run = .40
    for x in np.arange(-L / 2, L / 2, run):
        for k in range(3): w = 2 * hw / 3; C.append((x + run / 2, -hw + (k + .5) * w, dk(x + run / 2) - .09)); S.append((run + .05, w - .012, .19))
    m.append(blocks(C, S, r, .02, .005, 'rock_pale', .12))
    for s in (-1, 1):
        p = np.c_[X, np.full(60, s * (hw + .03)), dk(X)]; m += [sweep(p, [(-.12, -.30), (.12, -.30), (.12, .10), (-.12, .10)], mat='plaster'), sweep(p + [0, s * .125, 0], [(-.02, -.20), (.02, -.20), (.02, .0), (-.02, .0)], mat='tile_turq'), sweep(p, [(-.10, .72), (.10, .72), (.12, .78), (.07, .86), (-.07, .86), (-.12, .78)], mat='plaster')]
        px = np.linspace(-L / 2, L / 2, 10)
        for i, x in enumerate(px):
            big = i in (0, 4, 5, 9); h = 1.22 if big else 1.0; y = s * (hw + .03); m += [box(.27, .27, h, .03, 'plaster').move(x, y, dk(x) - .1), box(.34, .34, .08, .02, 'tile_blue').move(x, y, dk(x) + h - .12)]
            if big: m.append(lantern(.52).move(x, y, dk(x) + h - .05)); parts.append(dict(name=f'lamp{len(parts)}', type='lamp', pos=(x, y, float(dk(x)) + h + .2), size=(.3, .5, .3), interact=dict(pos=(x, y * .6, float(dk(x)) + .2), action='light')))
            else: m.append(lathe([(1e-4, 0), (.10, 0), (.13, .06), (.10, .15), (.03, .22), (1e-4, .24)], 10, 'gold').move(x, y, dk(x) + h - .05))
        for a, b in zip(px[:-1], px[1:]):
            w = b - a - .24; g = wall(w, .66, .10, [dict(x=q * w / 3.2, z=.14, w=.27, h=.40, kind='keel', n=8) for q in (-1, 0, 1)], 'plaster'); k = (dk(b) - dk(a)) / (b - a); m.append(g.warp(lambda P: np.c_[P[:, 0] + (a + b) / 2, P[:, 1] + s * (hw + .03), P[:, 2] + .08 + dk(a) + (P[:, 0] + (b - a) / 2) * k]))
        for q in (-1, 1): f = -1 if s < 0 else 1; m += [cyl(.36, .06, 20, mat='tile_blue').rot('x', 90 if s < 0 else -90).move(q * 3.55, s * (hw + .02), base + .62), star(.26, .05).rot('z', 0 if s < 0 else 180).move(q * 3.55, s * (hw + .07), base + .62)]
    return join(m), parts, dk
# ---------- 茶屋の東屋（z=0 が水面、+x が岸）----------
def roof4(R, H, mat, up=.35, rings=16, n=40):
    """反りのある四角屋根（厚みつき）"""
    a = np.linspace(0, 2 * np.pi, n, endpoint=False); sq = 1 / np.maximum(np.abs(np.cos(a)), np.abs(np.sin(a))); sq = np.minimum(sq, 1.36); t = np.linspace(0, 1, rings); rad = R * (1 - t) ** 1.0 + .06; z = H * t ** 1.55; cor = ((sq - 1) / .36) ** 2
    P = np.stack([rad[:, None] * sq * np.cos(a), rad[:, None] * sq * np.sin(a), z[:, None] + up * cor[None] * (1 - t[:, None]) ** 2.2], -1); Q = P.copy(); Q[..., 2] -= .10; Q[..., :2] *= .985; m = grid(P, wrapv=True, flip=True, mat=mat) + grid(Q, wrapv=True, mat='wood'); e = np.stack([Q[0], P[0]]); return m + grid(e, wrapv=True, flip=True, mat='gold')
def pavilion(r):
    m, parts = [], []; dz = .80; hw = 2.35
    for x in (-hw + .1, 0, hw - .1):
        for y in (-hw + .1, 0, hw - .1): m.append(cyl(.11, dz + 3.2, 10, mat='wood_dark').move(x, y, -3.3))
    for x in (4.2, 6.0): m += [cyl(.09, dz + 2.8, 8, mat='wood_dark').move(x, y, -2.9) for y in (-.62, .62)]
    m += [box(.16, 2 * hw, .18, .02, 'wood_dark').move(x, 0, dz - .24) for x in (-hw + .1, 0, hw - .1)] + [box(5.4, .12, .14, .02, 'wood_dark').move(hw + 2.4, y, dz - .20) for y in (-.62, .62)]
    n = 25; w = 2 * hw / n; m.append(blocks([(0, -hw + (i + .5) * w, dz - .035) for i in range(n)], [(2 * hw + r.uniform(-.03, .08), w - .012, .07) for _ in range(n)], r, .008, .003, 'wood', .16))
    k = 24; m.append(blocks([(hw + .1 + (i + .5) * .20, r.normal(0, .015), dz - .03) for i in range(k)], [(.188, 1.62 + r.uniform(-.05, .05), .06) for _ in range(k)], r, .008, .004, 'wood', .2)); fix = [7, 8, 17]; m.append(blocks([(hw + .1 + (i + .5) * .20, 0, dz + .012) for i in fix], [(.19, 1.70, .03)] * 3, r, .006, .003, 'wood_pale', .1))
    c = hw - .18; H = 2.35
    for x, y in ((-c, -c), (0, -c), (c, -c), (-c, c), (0, c), (c, c), (-c, 0)): m += [lathe([(1e-4, 0), (.15, 0), (.15, .12), (.10, .20), (.085, 1.0), (.095, H - .4), (.15, H - .22), (.15, H), (1e-4, H)], 8, 'plaster_rose').move(x, y, dz)]
    m += [box(2 * c + .3, .16, .20, .02, 'wood').move(0, y, dz + H) for y in (-c, c)] + [box(.16, 2 * c + .3, .20, .02, 'wood').move(x, 0, dz + H) for x in (-c, c)]
    q = np.linspace(np.pi, 0, 15); w2 = (c - .2) / 2; fr = extrude(np.r_[[(-w2, 0), (-w2 + .10, 0)], np.c_[(w2 - .14) * np.cos(q), .06 + .40 * np.sin(q) ** .8], [(w2 - .10, 0), (w2, 0), (w2, .62), (-w2, .62)]], .05, (), 'wood').rot('x', 90).move(0, .025, 0) + rep(star(.085, .09, mat='gold'), [(-w2 + .16, .045, .50), (w2 - .16, .045, .50)])  # 欄間: 弓なりに抜いた板
    for sx in (-1, 1): m += [fr.move(sx * c / 2, y, dz + H - .62) for y in (-c, c)] + [fr.rot('z', 90).move(-c, sx * c / 2, dz + H - .62)]
    m += [K.lattice(c - .2, .46, .17, .022, .035, mat='wood').move(sx * c / 2, c, dz + .06) for sx in (-1, 1)] + [K.lattice(c - .2, .46, .17, .022, .035, mat='wood').rot('z', 90).move(-c, sx * c / 2, dz + .06) for sx in (-1, 1)] + [K.lattice(c - .2, .46, .17, .022, .035, mat='wood').move(c / 2, -c, dz + .06)]
    m += [box(c - .1, .09, .06, .015, 'wood').move(sx * c / 2, c, dz + .54) for sx in (-1, 1)] + [box(.09, c - .1, .06, .015, 'wood').move(-c, sx * c / 2, dz + .54) for sx in (-1, 1)] + [box(c - .1, .09, .06, .015, 'wood').move(c / 2, -c, dz + .54)]
    m.append(roof4(2.95, 1.75, 'copper').move(0, 0, dz + H + .17)); zt = dz + H + 1.75; m += [cyl(.30, .34, 8, mat='plaster').move(0, 0, zt), dome(.36, 'onion', mat='plaster_rose', n=20, rings=12, ribs=8, finial='gold').move(0, 0, zt + .32)]
    for i, (x, y) in enumerate(((-c, -c), (c, -c), (-c, c), (c, c))):
        X, Y = x * 1.24, y * 1.24; z = dz + H - .38; m += [tube([(X, Y, z + .48), (X, Y, z + .80)], .008, 4, 'iron'), lantern(.46).move(X, Y, z)]; parts.append(dict(name=f'lamp{i}', type='lamp', pos=(X, Y, z + .22), size=(.26, .46, .26), interact=dict(pos=(x, y, dz), action='light')))
    for i, (x, y, a, mt) in enumerate(((-c + .12, c - .55, 90, 'cloth_cream'), (c - .60, c - .08, 0, 'cloth_rose'), (-c + .5, c - .08, 0, 'cloth_cream'))): m.append(cloth2('curtain', .75, .7, 2.05, mt, i).rot('z', a).move(x, y, dz + H - .05))
    m.append(K.stairs(1.2, .26, .20, 6, 'wood', .1).rot('z', 0).move(-c / 2, -hw - 1.5, dz - 1.2)); return join(m), parts
def rug(w, l, mat='carpet', seed=0, wave=.012, t=.016):
    """敷物（平置き、皺と房つき）"""
    r = np.random.default_rng(seed); x, y = np.meshgrid(np.linspace(-w / 2, w / 2, 14), np.linspace(-l / 2, l / 2, 20), indexing='ij'); z = t + wave * (1 + np.sin(x * 5 + seed) * np.sin(y * 4 + seed * 2)); P = np.stack([x + .02 * np.sin(y * 3), y, z], -1); B = P.copy(); B[..., 2] = -.02; m = grid(P, mat=mat) + grid(B, flip=True, mat=mat)
    for i in (0, 13): e = np.stack([B[i], P[i]]); m = m + grid(e, flip=i == 0, mat=mat)
    for j in (0, 19): e = np.stack([B[:, j], P[:, j]]); m = m + grid(e, flip=j == 19, mat=mat)
    f = tube([(0, 0, .012), (0, .05, .010), (.004, .10, .004)], .007, 4, 'cloth_cream'); q = np.linspace(-w / 2 + .03, w / 2 - .03, int(w / .05)); return m + rep(f, np.c_[q, np.full(len(q), l / 2), q * 0]) + rep(f, np.c_[q, np.full(len(q), -l / 2), q * 0], np.full(len(q), 180.))
def cushion(w=.5, h=.14, mat='cloth_red'):
    u, v = np.meshgrid(np.linspace(-1, 1, 11), np.linspace(-1, 1, 11), indexing='ij'); e = (1 - np.abs(u) ** 4) * (1 - np.abs(v) ** 4); X = w / 2 * u * (1 - .10 * (1 - v ** 2) * 0 - .06 * np.abs(v) ** 0 * (1 - np.abs(v)) * np.abs(u)); Y = w / 2 * v; P = np.stack([X, Y, h / 2 + h / 2 * e ** .5], -1); Q = np.stack([X, Y, h / 2 - h / 2 * e ** .5], -1); return grid(P, mat=mat) + grid(Q, flip=True, mat=mat)
def table():
    m = [cyl(.42, .05, 8, mat='wood_dark', bevel=.012).move(0, 0, .30), cyl(.36, .012, 8, mat='tile_blue').move(0, 0, .35)] + [wall(.30, .30, .03, [dict(x=0, z=0, w=.20, h=.24, kind='pointed', n=8)], 'wood').move(0, -.33, 0).rot('z', 45 * k) for k in range(8)]; return join(m)
def teaset():
    pot_ = lathe(spline([(1e-4, 0), (.055, 0), (.085, .05), (.075, .11), (.04, .145), (.03, .16)], 12), 16, 'gold') + dome(.036, 'pointed', n=12, rings=6, mat='gold').move(0, 0, .155) + tube(spline([(.07, 0, .05), (.12, 0, .08), (.13, 0, .14), (.165, 0, .17)], 9), np.linspace(.014, .007, 9), 6, 'gold') + tube(spline([(-.06, 0, .05), (-.12, 0, .07), (-.12, 0, .13), (-.05, 0, .14)], 10), .006, 5, 'gold')
    cup = lathe([(1e-4, 0), (.018, 0), (.030, .02), (.033, .055), (.029, .055), (.026, .02), (1e-4, .012)], 12, 'ceramic_blue'); tray = lathe([(1e-4, 0), (.22, 0), (.25, .02), (.24, .025), (.215, .008), (1e-4, .008)], 24, 'copper'); m = [tray, pot_.move(-.04, .03, .01)] + [cup.move(x, y, .01) for x, y in ((.13, -.07), (.03, -.14), (.15, .08), (-.13, -.12))]
    dish = lathe([(1e-4, 0), (.05, 0), (.10, .03), (.095, .035), (.05, .01), (1e-4, .01)], 16, 'ceramic_cream').move(-.13, .13, .01); return join(m + [dish] + [K.rock(.022, i, 1, .1, 1.1, 'dates').move(-.13 + .04 * math.cos(i * 1.3), .13 + .04 * math.sin(i * 1.3), .035) for i in range(6)])
def boat(L=3.4, W=.95, awning=False):
    """板張りの小舟（外板・内板・舷縁・腰掛け・櫂）。喫水は z=0"""
    u = np.linspace(-1, 1, 25); v = np.linspace(-1, 1, 15); U, V = np.meshgrid(u, v, indexing='ij'); b = W / 2 * np.clip(1 - np.abs(U) ** 2.6, 0, 1) ** .75 + .01; sh = .34 + .30 * np.abs(U) ** 3; kl = -.16 + .28 * np.abs(U) ** 4; prof = np.abs(V) ** 2.4; P = np.stack([b * np.sign(V) * np.abs(V) ** .8, L / 2 * U * (1 + .06 * prof), kl + (sh - kl) * prof], -1); Q = P.copy(); Q[..., 0] *= .90; Q[..., 1] *= .97; Q[..., 2] = np.minimum(Q[..., 2] + .035, P[..., 2]); m = [grid(P, mat='wood', flip=True), grid(Q, mat='wood_dark')]
    for j in (0, 14): m.append(tube(P[:, j] * [1.0, 1, 1] + [0, 0, .005], .030, 6, 'wood_pale'))
    m += [box(W * .86, .20, .03, .008, 'wood_pale').move(0, y, .20) for y in (-.55, .45)] + [tube([(.30, -.9, .30), (.34, .55, .44)], .016, 6, 'wood_pale'), box(.13, .42, .025, .008, 'wood_pale').rot('x', 6).move(.345, .74, .44), lathe([(1e-4, 0), (.10, 0), (.12, .06), (.05, .16), (.03, .22), (1e-4, .22)], 12, 'terracotta').move(-.1, 1.0, .12)]
    if awning:
        a = np.linspace(-1.25, 1.25, 11); x = np.linspace(-.55, .75, 9); A, X = np.meshgrid(a, x, indexing='ij'); P = np.stack([W * .47 * np.sin(A) * 1.05, X, .34 + .82 * np.cos(A) - .03 * np.cos(X * 9)], -1); B = P * [.97, 1, .985]; m += [grid(P, mat='cloth_stripe', flip=True), grid(B, mat='cloth_stripe')] + [tube(np.stack([W * .46 * np.sin(a), np.full(11, y), .33 + .81 * np.cos(a)], -1), .012, 5, 'wood') for y in (-.55, .1, .75)]
    return join(m)
def flatboat(): return boat()
# ---------- 隊商宿（正面 -y の壁面が y=0、床 z=0）----------
def sarai(r, W=20., D=18.5, H=4.4):
    m, parts = [], []; side = lambda g, k: [g, g.rot('z', 90).move(W / 2, D / 2), g.rot('z', 180).move(0, D), g.rot('z', -90).move(-W / 2, D / 2)][k]
    def pt(k, p): x, y, z = p; return [(x, y, z), (W / 2 - y, D / 2 + x, z), (-x, D - y, z), (-W / 2 + y, D / 2 - x, z)][k]
    yw = [0, 90, 180, -90]; Ln = [W, D, W, D]
    # 基壇: 石張り＋縁石＋土の芯
    m.append(box(W + 1.0, D + 1.0, 6.5, mat='adobe_dark').move(0, D / 2, -6.55)); m.append(box(9.4, 2.4, 6.5, mat='adobe_dark').move(0, -1.2, -6.55))
    for k in range(4): m.append(side(fill(r, -Ln[k] / 2 - .75, Ln[k] / 2 + .75, -4.2, -.20, .42, .40, .85, (), None, 'rock_pale', .03, .014, layers=1).move(0, -.70, 0), k)); n = int((Ln[k] + 1.6) / 1.1); w = (Ln[k] + 1.7) / n; m.append(side(blocks([(-(Ln[k] + 1.7) / 2 + (i + .5) * w, -.55, -.10) for i in range(n)], [(w - .01, 1.05, .20)] * n, r, .025, .006, 'rock_pale'), k))
    for s, a in ((-1, -90), (1, 90)): m.append(fill(r, -1.2, 1.2, -4.2, -.2, .4, .4, .8, (), None, 'rock_pale', layers=1).rot('z', a).move(s * 4.6, -1.35, 0))
    m.append(fill(r, -4.8, 4.8, -4.2, -.2, .4, .4, .85, (), None, 'rock_pale', layers=1).move(0, -2.35, 0)); m.append(blocks([(-4.4 + i * 1.1, y, -.10) for i in range(9) for y in (-2.05, -1.1)], [(1.09, .94, .20)] * 18, r, .02, .005, 'rock_pale'))
    # 外壁と窓
    for k in range(4):
        L = Ln[k]; wx = [-7.6, -5.2, 5.2, 7.6] if k == 0 else list(np.linspace(-L / 2 + 2.6, L / 2 - 2.6, 5)); op = [dict(x=x, z=1.75, w=.66, h=1.15, kind='pointed') for x in wx]
        if k == 0: op.append(dict(x=0, z=0, w=6.2, h=H - .02, kind='rect'))
        g = [wall(L, H, .5, op, 'adobe').move(0, .25, 0)]
        for i, x in enumerate(wx):
            g.append(K.window(.66, 1.15, 'pointed', depth=.34, cell=.14).move(x, 0, 1.75)); parts.append(dict(name=f'win{k}_{i}', type='window', pos=pt(k, (x, 0, 2.3)), size=(.66, 1.15, .4), yaw=yw[k], interact=dict(pos=pt(k, (x, -.7, 1.6)), action='light')))
            g += [box(1.15, .07, .10, .02, 'tile_blue').move(x, -.02, 3.10), star(.17, .05, mat='tile_turq').move(x, -.0, 1.28)]
        xs = [x for x in np.linspace(-L / 2 + 1.35, L / 2 - 1.35, 6) if k or abs(x) > 4]; g += [box(.62, .46, 3.2, .06, 'adobe', taper=.07).move(x, -.12, -.02) for x in xs]; band = [(-(L / 2 + 3.6) / 2 - .0, L / 2 - 3.6), ((L / 2 + 3.6) / 2, L / 2 - 3.6)] if k == 0 else [(0, L)]
        for c, l in band: g += [box(l, .10, .30, .01, 'tile_turq').move(c, -.03, H - .72), box(l, .16, .09, .02, 'plaster').move(c, -.05, H - .40), box(l, .16, .09, .02, 'plaster').move(c, -.05, H - .82), K.crenel(l, .55, .52, .34, .30, 'step', 'adobe').move(c, .15, H)]; q = np.arange(c - l / 2 + .8, c + l / 2 - .5, 1.15); g.append(rep(cyl(.07, .55, 6, mat='wood').rot('x', 90).move(0, .1, 0), [(x, -.0, H - 1.05) for x in q if min(abs(x - y) for y in xs) > .2]))
        m.append(side(join(g), k))
    # 部屋の内壁・仕切り・扉（回廊の奥）
    ix, y0, y1 = W / 2 - 3.4, 3.4, D - 3.4; inner = [(2 * ix, 0., y0, 0), (y1 - y0, ix, (y0 + y1) / 2, 90), (2 * ix, 0., y1, 180), (y1 - y0, -ix, (y0 + y1) / 2, -90)]  # 中庭を向く面は外と逆
    for k, (L, cx, cy, a) in enumerate(inner):
        n = 4 if k % 2 == 0 else 3; w = L / n; op, g = [], []
        for i in range(n):
            x = -L / 2 + (i + .5) * w
            if k == 0 and abs(x) < 2.0 * w and i in (1, 2): continue
            op += [dict(x=x - .55, z=0, w=1.05, h=2.15, kind='pointed'), dict(x=x + .85, z=1.1, w=.55, h=.85, kind='pointed')]
        if k == 0: op.append(dict(x=0, z=0, w=3.4, h=3.3, kind='pointed'))
        g.append(wall(L, 3.62, .3, op, 'plaster').move(0, .15, 0))
        for i, q in enumerate(o for o in op if abs(o['w'] - 1.05) < .01):
            od = [0, 62, 0, 78][(i + k) % 4]; g += [K.door(1.05, 2.15, 'pointed', 'wood_dark', False, od).move(q['x'], .20, 0), frame(1.05, 2.15, 'pointed', .10, .10, ['tile_blue', 'tile_turq', 'tile_rose'][(i + k) % 3]).move(q['x'], -.02, 0), K.window(.55, .85, 'pointed', depth=.22, cell=.13, sill=False).move(q['x'] + 1.4, 0, 1.1)]; rr = lambda p: (lambda v: (v[0] + cx, v[1] + cy, p[2]))((rotm(0, 0, a + 180)[:2, :2] @ np.array(p[:2])))
            parts.append(dict(name=f'cell{k}_{i}', type='door', pos=rr((q['x'], .2, 1.07)), size=(1.05, 2.15, .1), yaw=a, movable=dict(kind='door', axis_pos=rr((q['x'] - .52, .2, 0)), axis_dir=(0, 0, 1), angle_deg=95), interact=dict(pos=rr((q['x'], -.5, 1)), action='open')))
            if od: g += [rug(1.1, 1.7, seed=i + k).move(q['x'], 1.5, .01), lantern(.4).move(q['x'] + .5, 1.6, .02)]
        m.append(join(g).rot('z', a + 180).move(cx, cy, 0))
    for y in np.linspace(y0, y1, 4): m += [box(3.0, .25, 3.6, mat='plaster').move(s * (W / 2 - 1.9), y, 0) for s in (-1, 1)]
    for x in (-ix / 2 - 1.2, ix / 2 + 1.2, -ix, ix, 0): m += [box(.25, 3.0, 3.6, mat='plaster').move(x, D - 1.9, 0)] + ([box(.25, 3.0, 3.6, mat='plaster').move(x, 1.9, 0)] if abs(x) > 3 else [])
    # 回廊
    ax, b0, b1 = ix - 2.0, y0 + 2.0, y1 - 2.0; AH = 3.62; lx, ly = 2 * ax + .4, b1 - b0 + .4
    for e_, (n, L, cx, cy, a) in enumerate(((5, lx, 0, b0, 180), (4, ly - .84, ax, (b0 + b1) / 2, 90 + 180), (5, lx, 0, b1, 0), (4, ly - .84, -ax, (b0 + b1) / 2, 90))):
        g = [K.arcade(n, L / n, AH, .42, 'keel', 'plaster', .46, .62)]; q = [(-L / 2 + i * L / n, -.21, AH - .62) for i in range(1, n)]; g += [rep(star(.20, .04, mat='tile_blue'), q), rep(star(.10, .07, mat='gold'), q), box(L, .10, .22, .01, 'tile_turq').move(0, -.20, AH - .24), box(L + (.3 if e_ % 2 == 0 else -.16), .60, .12, .02, 'plaster').move(0, -.0, AH + .22 + .004 * e_)] + [frame(L / n - .46, AH - .62, 'keel', .09, .06, 'tile_rose').move(-L / 2 + (i + .5) * L / n, -.21, 0) for i in range(n)]
        g += [lantern(.42).move(-L / 2 + (i + .5) * L / n, .9, 2.35) for i in range(0, n, 2)] + [tube([(-L / 2 + (i + .5) * L / n, .9, 2.78), (-L / 2 + (i + .5) * L / n, .9, AH)], .008, 4, 'iron') for i in range(0, n, 2)]; m.append(join(g).rot('z', a).move(cx, cy, 0))
    # 屋根と小さなドームの列
    o = .45; rf = [(W - 2 * o, b0 - o, 0, (b0 + o) / 2), (W - 2 * o, D - b1 - o, 0, (D - o + b1) / 2)]; m += [box(w, d, .24, mat='adobe_pale').move(x, y, AH - .01) for w, d, x, y in rf] + [box(W / 2 - ax - o, b1 - b0, .24, mat='adobe_pale').move(s * (W / 2 - o + ax) / 2, (b0 + b1) / 2, AH - .01) for s in (-1, 1)]
    for i, (x, y) in enumerate([(s * (W / 2 - 2.0), y) for s in (-1, 1) for y in np.linspace(4.2, D - 4.2, 4)] + [(x, y) for x in (-5.2, 5.2) for y in (2.0,)] + [(x, D - 2.0) for x in np.linspace(-5.4, 5.4, 4)]):
        t = ['plaster', 'tile_turq', 'plaster', 'plaster_rose'][i % 4]; m += [lathe([(1.18, 0), (1.18, .28), (1.24, .34), (1.05, .40)], 16, 'plaster').move(x, y, AH + .22), dome(1.06, 'pointed', .82, 20, t, ribs=0 if i % 4 != 3 else 10, rings=10).move(x, y, AH + .56), lathe([(1e-4, 0), (.06, 0), (.09, .10), (.03, .22), (1e-4, .34)], 8, 'gold').move(x, y, AH + .52 + 1.06 * .82 * 1.56)]
    # 隅の塔（小さな四阿つき）
    for i, (x, y) in enumerate(((-W / 2, 0), (W / 2, 0), (-W / 2, D), (W / 2, D))):
        h = 5.7 + .5 * (i % 2); m += [lathe([(1.75, -5.5), (1.62, 0), (1.60, .25), (1.42, .4), (1.32, h - .5), (1.55, h - .15), (1.55, h + .05), (1e-4, h + .05)], 8, 'adobe').rot('z', 22.5).move(x, y, 0), lathe([(1.36, h - 1.25), (1.40, h - 1.25), (1.40, h - .85), (1.36, h - .85)], 8, ['tile_turq', 'tile_blue'][i % 2]).rot('z', 22.5).move(x, y, 0)]
        m += [cyl(.075, 1.35, 8, mat='plaster').move(1.18, 0, h).rot('z', 45 * j + 22.5).move(x, y, 0) for j in range(8)] + [lathe([(1.02, 0), (1.42, 0), (1.42, .12), (1.18, .24), (1.02, .24)], 8, 'plaster').rot('z', 22.5).move(x, y, h + 1.3), lathe([(1.16, 0), (1.16, .32), (1.08, .32), (1.08, 0)], 8, 'plaster').rot('z', 22.5).move(x, y, h), dome(1.16, 'pointed' if i % 2 else 'onion', .95, 24, ['tile_turq', 'tile_rose', 'tile_blue', 'tile_turq'][i], ribs=8, finial='gold', rings=14).move(x, y, h + 1.5), lantern(.55).move(x, y, h + .06)]; parts.append(dict(name=f'towerlamp{i}', type='lamp', pos=(x, y, h + .3), size=(.34, .55, .34), interact=dict(pos=(x, y, h + .1), action='light')))
    # 中庭の石敷きと水盤
    u = np.arange(-ax + .2, ax - .1, .62); v = np.arange(b0 + .2, b1 - .1, .62); C = [(x + .31, y + .31, .0) for x in u for y in v if math.hypot(x + .31, y + .31 - (b0 + b1) / 2) > 1.65]; m.append(blocks(C, [(.61, .61, .09)] * len(C), r, .012, .004, 'rock_pale', .14)); cy = (b0 + b1) / 2
    m += [lathe([(1.75, -.02), (1.75, .42), (1.80, .46), (1.80, .54), (1.50, .54), (1.46, .30), (1.46, -.02)], 8, 'plaster').rot('z', 22.5).move(0, cy, 0), lathe([(1.765, .10), (1.785, .10), (1.785, .36), (1.765, .36)], 8, 'tile_blue').rot('z', 22.5).move(0, cy, 0), cyl(1.48, .04, 24, mat='pool').move(0, cy, .38), lathe(spline([(.20, 0), (.12, .2), (.09, .7), (.16, .85), (.50, .98), (.55, 1.05), (.46, 1.04), (.10, .92), (1e-4, .92)], 26), 20, 'plaster_rose').move(0, cy, .0), cyl(.46, .02, 18, mat='pool').move(0, cy, 1.0), dome(.09, 'onion', mat='gold', n=10, rings=8).move(0, cy, .94)]; parts.append(dict(name='fountain', type='water', pos=(0, cy, .5), size=(3.6, 1.1, 3.6), interact=dict(pos=(0, cy - 2.2, .5), action='splash')))
    # 塔門（目玉）
    m.append(gate(r, parts)); return join(m), parts, dict(W=W, D=D, court=(ax - .3, b0 + .3, b1 - .3), fountain=cy, ix=ix, y0=y0, y1=y1)
def gate(r, parts, GW=7.0, GH=10.6):
    """彩りタイルの塔門: 深い尖頭の窪み、鍾乳飾り、三重の額縁、星形の浮き出し、両脇の細い塔"""
    m = []; iw, ih = 4.5, 7.7; y0 = -1.42
    m.append(wall(GW, GH, 1.42, [dict(x=0, z=0, w=iw, h=ih, kind='pointed', n=24)], 'plaster').move(0, y0 + .71, 0)); m.append(wall(GW, GH - .5, .55, [dict(x=0, z=0, w=2.7, h=3.9, kind='pointed', n=18), dict(x=0, z=4.55, w=1.5, h=1.7, kind='pointed', n=14)], 'plaster_rose').move(0, .275, 0))
    ao, bo = K.arch_outline(iw, ih, 'pointed', 24), K.arch_outline(iw + 1.0, ih + .52, 'pointed', 24)
    f = lambda b, d, mt, off: frame(iw + 2 * off, ih + off, 'pointed', b, d, mt, 24)
    m += [f(.16, .10, 'gold', 0).move(0, y0 - .03, 0), f(.34, .07, 'tile_turq', .16).move(0, y0 - .025, 0), f(.10, .11, 'plaster_saffron', .50).move(0, y0 - .03, 0)]
    bw = [(.44, 'tile_blue', .08), (.12, 'gold', .12), (.0, '', 0)]; X = GW / 2
    for s in (-1, 1): m += [box(.46, .10, GH - .4, mat='tile_blue').move(s * (X - .25), y0 - .01, .1), box(.09, .12, GH - .4, mat='gold').move(s * (X - .52), y0 - .05, .1)]
    m += [box(GW, .10, .50, mat='tile_blue').move(0, y0 - .01, GH - .62), box(GW - .9, .12, .09, mat='gold').move(0, y0 - .05, GH - .74), box(GW - 1.1, .10, .62, mat='tile_rose').move(0, y0 - .01, GH - 1.42), box(GW - .9, .12, .07, mat='gold').move(0, y0 - .05, GH - 1.52)]
    q = np.linspace(-X + .95, X - .95, 11); m += [rep(star(.25, .05, mat='pool'), [(x, y0 - .06, GH - 1.10) for x in q], None, .1, r), rep(star(.12, .08, mat='gold'), [(x, y0 - .07, GH - 1.10) for x in q])]
    z = np.arange(.5, GH - 1.6, .62); S = [(s * (X - .25), y0 - .06, k) for s in (-1, 1) for k in z]; m += [rep(star(.19, .05, mat='pool'), S, None, .1, r), rep(star(.08, .08, mat='gold'), S)]
    g = [(x, y0 - .02, k) for i, k in enumerate(np.arange(5.0, GH - 1.75, .40)) for x in np.arange(-X + .82 + (i % 2) * .2, X - .75, .40)]; g = [p for p in g if not K.inside(bo, np.array([[p[0], p[2]]]))[0] and not K.inside(bo, np.array([[p[0] + .17 * np.sign(-p[0]), p[2] - .17]]))[0]]; m += [rep(star(.195, .06, 8, .70, 'pool'), g[::2], None, .18, r), rep(star(.195, .06, 8, .70, 'plaster_rose'), g[1::2], None, .15, r), rep(star(.085, .08, 6, .6, 'gold'), g)]
    # 鍾乳飾り: 上へ行くほど前へせり出す小さな窪みの段
    for i in range(6):
        zz = 6.15 + i * .30; y = -.10 - i * .20; half = 0
        for x in np.linspace(.1, iw / 2, 40):
            if K.inside(ao, np.array([[x, zz + .30]]))[0]: half = x
        if half < .25: continue
        n = max(1, int(round(2 * half / .46))); b = 2 * half / n; m.append(K.arcade(n, b, .32, .34, 'pointed', ['tile_turq', 'plaster', 'tile_rose', 'plaster', 'tile_blue', 'gold'][i], .07, .05).move(0, y - .02, zz)); m.append(box(2 * half, .30, .05, mat='plaster').move(0, y + .06, zz + .29))
    m += [K.window(1.5, 1.7, 'pointed', 'wood', 'glass_teal', .17, .40).move(0, 0, 4.55), frame(2.7, 3.9, 'pointed', .22, .12, 'tile_blue', 18).move(0, -.04, 0), frame(3.14, 4.12, 'pointed', .07, .16, 'gold', 18).move(0, -.04, 0)]; parts.append(dict(name='gatewindow', type='window', pos=(0, 0, 5.4), size=(1.5, 1.7, .4), interact=dict(pos=(0, -2, 1.6), action='light')))
    d = K.door(2.7, 3.9, 'pointed', 'wood_dark', True, 84).move(0, .42, 0); m.append(d)
    for s in (-1, 1): parts.append(dict(name='gatedoor' + 'LR'[s > 0], type='door', pos=(s * 1.35, 1.1, 1.95), size=(1.35, 3.9, .1), yaw=90, movable=dict(kind='door', axis_pos=(s * 1.35, .42, 0), axis_dir=(0, 0, 1), angle_deg=84), interact=dict(pos=(s * .6, -.8, 1), action='open')))
    m += [box(.3, 3.1, 3.62, mat='plaster').move(s * 1.95, 2.0, 0) for s in (-1, 1)] + [box(.10, .10, .0 + 3.0, mat='tile_turq').move(s * 1.78, 1.0 + k * 1.3, 0) for s in (-1, 1) for k in (0, 1)] + [box(4.2, 2.9, .2, mat='wood').move(0, 1.95, 3.62)]  # 通り抜け
    m += [box(GW, 2.0, .16, .03, 'plaster').move(0, y0 + 1.0, GH), K.crenel(GW, .85, .62, .28, .30, 'step', 'plaster').move(0, y0 + .2, GH + .16), box(GW + .1, .10, .12, mat='tile_turq').move(0, y0 - .02, GH + .02), K.crenel(GW, .85, .62, .28, .30, 'step', 'plaster').rot('z', 180).move(0, .38, GH + .16), box(GW + .1, .10, .12, mat='tile_turq').move(0, .56, GH + .02), box(GW - .4, .10, .40, mat='tile_blue').move(0, .55, GH - 1.15), box(GW - .4, .13, .07, mat='gold').move(0, .55, GH - 1.24), frame(1.5, 1.7, 'pointed', .30, .10, 'tile_turq', 14).rot('z', 180).move(0, .58, 4.55), frame(2.1, 2.0, 'pointed', .08, .14, 'gold', 14).rot('z', 180).move(0, .58, 4.55), rep(star(.20, .06, mat='pool').rot('z', 180), [(x, .55, zz) for x in (-2.8, -2.2, -1.6, 1.6, 2.2, 2.8) for zz in (4.6, 5.3, 6.0, 6.7, 7.4)] + [(x, .55, 7.6 + .5 * (i % 2)) for i, x in enumerate(np.linspace(-1.1, 1.1, 5))]), dome(1.55, 'pointed', .9, 32, 'tile_turq', 16, .04, finial='gold').move(0, .1 - .6, GH + .55), lathe([(1.7, 0), (1.7, .5), (1.78, .55), (1.5, .62)], 24, 'plaster').move(0, -.5, GH + .1)]
    for s in (-1, 1):
        x = s * (X + .42); h = GH + 1.2; m += [lathe([(1.0, -5.), (.98, 0), (.95, .5), (.78, .62), (.70, h * .5 - .2), (.76, h * .5 - .1), (.76, h * .5 + .1), (.68, h * .5 + .2), (.62, h - .5), (.95, h - .05), (.98, h + .28), (.90, h + .28), (.88, h + .02), (1e-4, h + .02)], 20, 'plaster').move(x, y0 + .5, 0)]
        for k, mt in enumerate(('tile_turq', 'tile_blue', 'tile_rose', 'tile_turq', 'tile_blue')): zz = 1.4 + k * 2.05; q = .745 - .016 * k; m += [lathe([(q - .02, zz), (q + .035, zz), (q + .03, zz + .62), (q - .02, zz + .62)], 20, mt, 0, 0).move(x, y0 + .5, 0), lathe([(q - .02, zz - .08), (q + .06, zz - .08), (q + .06, zz), (q - .02, zz)], 20, 'gold').move(x, y0 + .5, 0), rep(star(.13, .07, mat='gold'), [(0, 0, 0)]).move(0, -q - .0, zz + .31).rot('z', 0).move(x, y0 + .5, 0)]
        m += [cyl(.055, 1.05, 8, mat='plaster').move(.62, 0, h).rot('z', 60 * j).move(x, y0 + .5, 0) for j in range(6)] + [lathe([(.45, 0), (.86, 0), (.86, .10), (.66, .2), (.45, .2)], 18, 'plaster').move(x, y0 + .5, h + 1.02), dome(.66, 'onion', 1, 24, 'tile_rose', 10, .06, finial='gold').move(x, y0 + .5, h + 1.18), lantern(.62).move(x, y0 + .5, h + .04)]; parts.append(dict(name='gatelamp' + 'LR'[s > 0], type='lamp', pos=(x, y0 + .5, h + .35), size=(.4, .62, .4), interact=dict(pos=(x, y0 - 1, 1), action='light')))
        m += [tube(spline([(s * 1.95, -.1, 3.3), (s * 1.95, -.45, 3.5), (s * 1.95, -.62, 3.3)], 8), .022, 6, 'iron'), lantern(.62).move(s * 1.95, -.62, 2.66)]; parts.append(dict(name='porchlamp' + 'LR'[s > 0], type='lamp', pos=(s * 1.95, -.62, 3.), size=(.4, .62, .4), interact=dict(pos=(s * 1.7, -1.4, 0), action='light')))
    return join(m)
def broadsteps(r, n=24, rise=.145, run=.44, w=5.4):
    """基壇へ上る浅い段（らくだも上れる）。上端が z=0、-y へ下りる"""
    C, S = [], []
    for i in range(n):
        k = 4; e = np.linspace(-w / 2, w / 2, k + 1); e[1:-1] += r.uniform(-.15, .15, k - 1) + (.2 if i % 2 else -.2)
        for a, b in zip(e[:-1], e[1:]): C.append(((a + b) / 2, -(i + .5) * run, -(i + 1) * rise - .14 + rise)); S.append((b - a - .01, run + .10, .30))
    m = [blocks(C, S, r, .025, .006, 'rock_pale', .14)]; L = n * run
    for s in (-1, 1): m.append(extrude(np.array([(0, .02), (0, .55), (-.6, .55), (-L, .55 - n * rise), (-L, -n * rise - 1), (0, -1.5)]), .40, (), 'adobe').rot('x', 90).rot('z', 90).move(s * (w / 2 + .22) - .20, 0, 0)); m.append(extrude(np.array([(0.04, .55), (.04, .66), (-.62, .66), (-L, .66 - n * rise), (-L, .55 - n * rise), (-.6, .55)]), .52, (), 'plaster').rot('x', 90).rot('z', 90).move(s * (w / 2 + .22) - .26, 0, 0))
    m.append(extrude(np.array([(0, -.3), (-L, -.3 - n * rise), (-L, -5), (0, -5)]), w, (), 'adobe_dark').rot('x', 90).rot('z', 90).move(-w / 2, 0, 0)); return join(m)
# ---------- 小物 ----------
def lamppost(r, h=2.3):
    return join([blocks([(0, 0, -.25), (0, 0, .10)], [(.62, .62, .6), (.48, .48, .22)], r, .03, .01, 'rock_pale'), blocks([(0, 0, .2 + (i + .5) * (h - .3) / 4) for i in range(4)], [(.27 - .015 * i, .27 - .015 * i, (h - .3) / 4 - .005) for i in range(4)], r, .025, .008, 'rock_pale'), box(.46, .46, .12, .03, 'rock_pale').move(0, 0, h - .1), lantern(.62).move(0, 0, h + .01)])
def column_ruin(r, h=4.2, broken=False, fallen=False):
    """石の柱。fallen: 倒れて胴がばらけた列（+x へ倒れる）"""
    n = 6; hh = h / n; drum = lambda i, k=20: lathe([(1e-4, 0), (.36 - .012 * i, 0), (.385 - .012 * i, .03), (.385 - .014 * i, hh - .04), (.36 - .014 * i, hh - .01), (1e-4, hh - .01)], k, 'rock_pale', 16, -.05).tint(r.uniform(-.2, .2)); cap = lathe([(1e-4, 0), (.34, 0), (.36, .12), (.52, .34), (.55, .36), (.55, .48), (1e-4, .48)], 20, 'rock_pale') + box(1.12, 1.12, .16, .03, 'rock_pale').move(0, 0, .47); base = box(1.15, 1.15, .7, .04, 'rock_pale').move(0, 0, -.5) + lathe([(1e-4, 0), (.52, 0), (.54, .10), (.44, .16), (.46, .24), (1e-4, .24)], 20, 'rock_pale').move(0, 0, .2)
    if fallen:
        m = [base]; x = .9
        for i in range(n): g = r.uniform(.03, .30) * (1 + i * .3); m.append(drum(i).rot('y', 90).rot('x', r.uniform(0, 360)).rot('z', r.normal(0, 7)).move(x, r.normal(0, .12), .30 - .012 * i - r.uniform(0, .10))); x += hh + g
        return join(m + [cap.rot('y', 97).rot('x', r.uniform(0, 90)).move(x + .2, r.normal(0, .3), .40)])
    k = n if not broken else int(r.integers(2, 5)); m = [base] + [drum(i).move(r.normal(0, .012), r.normal(0, .012), .44 + i * hh) for i in range(k)]
    if not broken: m.append(cap.move(0, 0, .44 + n * hh))
    return join(m)
def basket(R=.24, h=.26, fruit=None, seed=0):
    r = np.random.default_rng(seed); p = [(1e-4, 0), (R * .72, 0)] + [(R * (.74 + .26 * t) + .012 * (i % 2), h * t) for i, t in enumerate(np.linspace(.06, 1, 10))] + [(R * .93, h), (R * .68, .05), (1e-4, .04)]; m = [lathe(p, 22, 'rope')]
    if fruit: m += [K.rock(R * .20, int(r.integers(99)), 1, .1, 1., fruit).move(R * .62 * math.sqrt(u) * math.cos(v), R * .62 * math.sqrt(u) * math.sin(v), h * .86 + R * .28 * (1 - u)) for u, v in zip(r.random(16), r.uniform(0, 6.28, 16))]
    else: m.append(F.blob([('ell', (0, 0, h * .82), (R * .82, R * .82, R * .30)), ('ell', (R * .2, 0, h * .98), (R * .45, R * .5, R * .25))], .04, .03, 'cloth_cream'))
    return join(m)
def sack(seed, mat='rope'):
    r = np.random.default_rng(seed); a = r.uniform(.8, 1.2, 3); m = F.blob([('ell', (0, 0, .22), (.27 * a[0], .24 * a[1], .24)), ('ell', (.02, 0, .38), (.17, .16, .16)), ('cap', (.02, 0, .50), (.05, .02, .60), .05, .08)], .06, .035, mat, lambda P, d: d + .010 * np.sin(np.arctan2(P[..., 1], P[..., 0]) * 9) * np.clip((P[..., 2] - .25) * 4, 0, 1)); m.P[:, 2] = np.maximum(m.P[:, 2], 0); return m + tube(np.stack([.02 + .062 * np.cos(np.linspace(0, 6.28, 13)), .062 * np.sin(np.linspace(0, 6.28, 13)), np.full(13, .505)], -1), .014, 5, 'cloth_red')
def bale(r, mat='cloth_stripe'): return box(.75, .5, .42, .09, mat) + rep(box(.03, .53, .45, .012, 'rope'), [(-.2, 0, -.01), (.2, 0, -.01)]) + box(.78, .03, .45, .012, 'rope').move(0, 0, -.01)
def crate(r):
    m = [box(.60, .44, .36, mat='wood_dark').move(0, 0, .02)]; m += [blocks([(0, s * .235, .06 + i * .125) for i in range(3) for s in (-1, 1)] + [(s * .315, 0, .06 + i * .125) for i in range(3) for s in (-1, 1)], [(.66, .03, .11)] * 6 + [(.03, .50, .11)] * 6, r, .006, .002, 'wood', .2), rep(box(.05, .05, .42, .008, 'wood_pale'), [(x, y, 0) for x in (-.30, .30) for y in (-.25, .25)])]; return join(m)
def rolls(r): return join([cyl(.10, 1.5, 14, mat=t, bevel=.02).rot('y', 90).move(-.75, y, z).tint(r.uniform(-.1, .1)) for t, y, z in (('carpet', -.21, .10), ('cloth_teal', 0, .10), ('carpet', .21, .10), ('cloth_rose', -.10, .27), ('cloth_saffron', .11, .27), ('carpet', .0, .44))])
def cart(r, broken=False):
    def wheel(): return lathe([(.46, -.05), (.54, -.05), (.54, .05), (.46, .05), (.46, -.05)], 28, 'wood_dark') + cyl(.09, .22, 12, mat='wood_dark').move(0, 0, -.11) + rep(box(.48, .05, .05, .01, 'wood').move(.25, 0, -.025), np.zeros((8, 3)), np.arange(8) * 45.)
    w = wheel().rot('x', 90); m = [w.move(0, -.62, .54), box(1.9, 1.05, .07, .015, 'wood').move(0, 0, .62), cyl(.04, 1.4, 8, mat='iron').rot('x', 90).move(0, .7, .54)] + [box(1.9, .05, .30, .01, 'wood').move(0, y, .69) for y in (-.5, .5)] + [tube([(.9, y, .66), (1.8, y * .9, .62), (2.6, y * .8, .60)], .035, 6, 'wood') for y in (-.42, .42)]
    if not broken: m.append(w.move(0, .62, .54)); return join(m)
    return join(m).move(0, 0, -.54).rot('x', -11).move(0, 0, .46) + wheel().rot('y', 16).move(.5, 1.45, .14)
def well(r):
    m = [ring(r, 0, 0, .62, .92, .30, 14, 0, 360, None, 'rock_pale', layers=1).rot('x', 90).move(0, 0, z) for z in (-.15, .15, .45)] + [lathe([(.60, .60), (.97, .60), (.99, .70), (.60, .70)], 20, 'plaster'), cyl(.63, .02, 20, mat='pool').move(0, 0, .02)]
    m += [box(.14, .14, 2.3, .02, 'wood').move(s * .88, 0, .0) for s in (-1, 1)] + [cyl(.075, 1.9, 10, mat='wood_dark').rot('y', 90).move(-.95, 0, 1.75), roof4(1.15, .62, 'cloth_stripe_teal', .08, 9, 24).move(0, 0, 2.3), tube([(0, .075, 1.75), (0, .08, 1.02)], .012, 5, 'rope'), lathe([(1e-4, 0), (.11, 0), (.14, .24), (.125, .24), (.10, .03), (1e-4, .03)], 12, 'wood_dark').move(0, .08, .78)] + [tube([(.95, 0, 1.75), (1.05, 0, 1.75), (1.05, .22, 1.62), (1.15, .22, 1.62)], .02, 6, 'iron')]; return join(m)
def column_parts(r, h=4.2):
    """倒れた柱をばらした部品: 台、横たわる胴6つ（軸が x、底が z=0）、柱頭"""
    n = 6; hh = h / n; R_ = lambda i: .385 - .013 * i; base = box(1.15, 1.15, .9, .04, 'rock_pale').move(0, 0, -.7) + lathe([(1e-4, 0), (.52, 0), (.54, .10), (.44, .16), (.46, .24), (1e-4, .24)], 20, 'rock_pale').move(0, 0, .2)
    D = [lathe([(1e-4, 0), (R_(i) - .025, 0), (R_(i), .03), (R_(i) - .002, hh - .04), (R_(i) - .025, hh - .01), (1e-4, hh - .01)], 20, 'rock_pale', 16, -.05).tint(r.uniform(-.2, .1)).move(0, 0, -hh / 2).rot('y', 90).rot('x', r.uniform(0, 360)).move(0, 0, R_(i)) for i in range(n)]
    cap = (lathe([(1e-4, 0), (.34, 0), (.36, .12), (.52, .34), (.55, .36), (.55, .48), (1e-4, .48)], 20, 'rock_pale') + box(1.12, 1.12, .16, .03, 'rock_pale').move(0, 0, .47)).move(0, 0, -.3).rot('y', 72); return base, D, cap.move(0, 0, -cap.P[:, 2].min())
def flame_tongue(h=.5, i=0):
    """炎の舌: 根もとが太く先が細い、少し揺れた涙形"""
    return lathe(spline([(1e-4, 0), (.055, .02), (.085, .12), (.070, .24), (.030, .40), (1e-4, .5)], 22), 14, 'flame').scale(h * 2 ** .5, h * 2 ** .5, h * 2).warp(lambda P: np.c_[P[:, 0] + .05 * np.sin(P[:, 2] * 7 + i * 1.7) * P[:, 2] / h, P[:, 1] + .04 * np.sin(P[:, 2] * 6 + i * 2.9) * P[:, 2] / h, P[:, 2]])
def stepcloth(w=.6, mat='cloth_teal', seed=0, rise=.165, run_=.46):
    """石段の角で折れて垂れる濡れ布。原点は上の段の鼻先の上端、-y が下り。上の段 → 蹴上げ → 次の段 → 次の蹴上げの途中"""
    k = [(.34, .012), (.10, .014), (.012, .013), (-.016, -.012), (-.020, -rise + .03), (-.050, -rise + .013), (-run_ * .55, -rise + .012), (-run_ + .010, -rise + .013), (-run_ - .016, -rise - .012), (-run_ - .022, -rise - .10)]
    k = np.array(k); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(k, axis=0), axis=1))]; t = np.unique(np.round(np.r_[d, np.linspace(0, d[-1], 40)], 5)); y, z = np.interp(t, d, k[:, 0]), np.interp(t, d, k[:, 1]); u = np.linspace(-1, 1, 33); U, T_ = np.meshgrid(u, t, indexing='ij'); f = .5 + .5 * np.sin(U * 9 + seed * 2 + 1.2 * np.sin(T_ * 5)); X = U * w / 2 * (1 - .08 * np.sin(T_ * 6 + seed)) + .03 * np.sin(T_ * 8 + seed); vert = np.abs(np.gradient(z, t)) > .5; Y = y[None] - np.where(vert, .018 * f, 0) + .02 * np.sin(U * 5 + seed) * (T_ < d[2]); Z_ = z[None] + np.where(vert, 0, .016 * f * (1 - np.abs(U) ** 6)); P = np.stack([X, Y, Z_], -1); return grid(P, mat=mat) + grid(P - [0, .004, .006], flip=True, mat=mat)
def trough(r): return join([fill(r, -1.3, 1.3, -.3, .48, .16, .26, .5, layers=1).move(0, y, 0) for y in (-.36, .36)] + [fill(r, -.36, .36, -.3, .48, .16, .26, .5, layers=1).rot('z', 90).move(x, 0, 0) for x in (-1.24, 1.24)] + [box(2.4, .62, .04, mat='pool').move(0, 0, .34), box(2.4, .62, .3, mat='adobe_dark').move(0, 0, -.1)])
def restshelter(r):
    """道の休み処: 石の腰掛けが回る半円の壁と、柱に張った日除け"""
    a0, a1 = 20, 160; m = [ring(r, 0, 0, 2.6, 3.05, .42, 13, a0 - 10, a1 + 10, None, 'rock_pale', layers=1).rot('x', -90).move(0, 0, z) for z in np.arange(-.4, 1.6, .42)] + [ring(r, 0, 0, 2.02, 2.62, .16, 9, a0, a1, None, 'plaster', layers=1).rot('x', -90).move(0, 0, .44), ring(r, 0, 0, 2.1, 2.6, .8, 9, a0, a1, None, 'rock_pale', layers=1).rot('x', -90).move(0, 0, 0)]
    p = [(-2.1, -1.5), (2.1, -1.5), (-2.4, 1.3), (2.4, 1.3)]; m += [tube([(x, y, -.5), (x * .98, y * .98, 2.5 + .3 * (y > 0))], .05, 7, 'wood') for x, y in p]; u, v = np.meshgrid(np.linspace(-1, 1, 17), np.linspace(-1, 1, 13), indexing='ij'); P = np.stack([u * (2.25 + .15 * v) * (1 - .05 * (1 - v * v)), v * 1.45 - .1, 2.65 + .15 * v - .26 * (1 - u ** 2) * (1 - v ** 2) + .03 * np.sin(u * 9 + v * 4)], -1); Q = P - [0, 0, .015]; m += [grid(P, mat='cloth_stripe'), grid(Q, flip=True, mat='cloth_stripe')]; fl = .28; e = np.linspace(-1, 1, 33); E = np.stack([e * 2.1, np.full(33, -1.55), 2.50 - .0 * e], -1); V = np.stack([E, E - np.stack([e * 0, .03 * np.sin(e * 30), fl * (.7 + .3 * np.abs(np.sin(e * 14)))], -1)]); m += [grid(V, mat='cloth_red'), grid(V + [0, .012, 0], flip=True, mat='cloth_red')]; return join(m)
def drift(L=3., W=1.6, H=.5, seed=0):
    """風下の吹きだまり（+x が風下、尾が細い）。縁は地面の下"""
    u, v = np.meshgrid(np.linspace(0, 1, 22), np.linspace(-1, 1, 15), indexing='ij'); u = u ** 1.4; w = W / 2 * (1 - u * .82) * np.sqrt(np.clip(u / .16, .002, 1) * (2 - np.clip(u / .16, .002, 1))); q = np.clip(u / .26, 0, 1); z = H * 1.25 * q * q * (3 - 2 * q) * (1 - u) ** 1.35 * (1 - v * v) ** 1.5 - .05 + .008 * np.sin(u * 22 + v * 3 + seed) * q; return grid(np.stack([u * L - .15 * L * 0, v * w, z], -1), mat='sand_pile')
def footprint(L=.28, W=.13, h=.028):
    a = np.linspace(0, 2 * np.pi, 14, endpoint=False); R = np.array([1.75, 1.35, 1.10, .92, .6, .02]); z = np.array([-.02, .55 * h, h, .35 * h, .10 * h, .06 * h]); s = (1 - .16 * np.cos(2 * a)); P = np.stack([R[:, None] * W / 2 * np.cos(a) * (1 + .15 * np.sin(a)), R[:, None] * L / 2 * np.sin(a), np.broadcast_to(z[:, None], (6, 14))], -1); return grid(P, wrapv=True, flip=True, mat='sand_pile')
def duck(mat='fur_white'): return F.blob([('ell', (0, 0, .06), (.10, .19, .09)), ('cap', (0, -.13, .10), (0, -.19, .24), .045, .035), ('ell', (0, -.21, .27), (.045, .06, .045)), ('cap', (0, .15, .10), (0, .26, .15), .05, .015)], .04, .02, mat) + F.blob([('cap', (0, -.25, .265), (0, -.32, .25), .020, .012)], .01, .01, 'cloth_saffron', pad=.03) + join([F.blob([('ell', (s * .034, -.235, .285), (.008, .010, .009))], .01, .005, 'hair_dark', pad=.02) for s in (-1, 1)])
def howdah(z=2.2):
    """らくだの背の天蓋つきの輿"""
    m = [F.blob([('ell', (0, .05, z - .56), (.47, .52, .40)), ('ell', (0, .05, z - .24), (.27, .42, .32)), ('cut', (0, .05, z - 1.36), (.9, .9, .72))], .10, .05, 'carpet'), box(.72, .92, .07, .02, 'wood_dark').move(0, .05, z), cushion(.62, .16, 'cloth_red').move(0, .05, z + .06)] + [tube([(sx * .33, y, z + .01), (sx * .47, y, z - .52)], .022, 6, 'wood') for sx in (-1, 1) for y in (-.22, .32)] + [tube([(sx * .34, .05, z), (sx * .52, .05, z - .5), (sx * .34, .05, z - 1.02), (0, .05, z - 1.19)], .014, 5, 'rope') for sx in (-1, 1)] + [tube([(x, y, z), (x * .96, y - .0, z + 1.0)], .018, 6, 'gold') for x in (-.32, .32) for y in (-.36, .46)] + [roof4(.52, .42, 'cloth_violet', .06, 9, 24).move(0, .05, z + .98), dome(.06, 'onion', mat='gold', n=10, rings=8).move(0, .05, z + 1.38)] + [cloth2('curtain', .30, .5, .80, 'cloth_rose', i, 4).move(x, y, z + .98) for i, (x, y) in enumerate(((-.2, .47), (.2, .47)))]; return join(m)
def laundry(r, n=4, L=5.2, seed=0):
    """物干し: 二本の竿と綱、布は1枚ずつ色と長さが違う"""
    rr = np.random.default_rng(seed); z = lambda x: 1.95 - .16 * (1 - (2 * x / L) ** 2); x = np.linspace(-L / 2, L / 2, 15); m = [tube(np.c_[x, x * 0, z(x)], .009, 5, 'rope')] + [tube([(s * (L / 2 + .05), y, -.4), (s * L / 2, 0, 2.08)], .032, 6, 'wood') for s in (-1, 1) for y in (-.42, .42)]; e = np.linspace(-L / 2 + .2, L / 2 - .2, n + 1); mats = rr.permutation(['cloth_rose', 'cloth_cream', 'cloth_saffron', 'cloth_teal', 'cloth_stripe', 'cloth_stripe_teal', 'cloth_violet'])
    for i in range(n): w = (e[i + 1] - e[i]) * rr.uniform(.62, .86); c = (e[i] + e[i + 1]) / 2; h = rr.uniform(.85, 1.35); m += [cloth2('curtain', w * .85, .55, h, mats[i % 7], i % 3).move(c - .05 * w, 0, z(c) + .01)] + [box(.02, .05, .08, .005, 'wood_pale').move(c + s * w * .36, 0, z(c) - .03) for s in (-1, 1)]
    return join(m)
def tent(w, d, h, mat, var=0, wallmat=None):
    """遊牧の天幕: Taichi の布の屋根を縁の柱で持ち上げ、三方に垂れ壁、前（-y）は開く。張り綱と杭つき"""
    P = np.load(cache('cloth_lib.npz'))[f'tent{var}'] * [w, d, h]; lift = 1.35 - .55 * h; m = [cloth2('tent', w, d, h, mat, var, 1, .02).move(0, 0, lift)]; P = P + [0, 0, lift]; n = P.shape[0]; at = lambda x, y: P.reshape(-1, 3)[np.argmin((P[..., 0].ravel() - x) ** 2 + (P[..., 1].ravel() - y) ** 2)]; wm = wallmat or mat
    for u in (-.5, -.18, .16, .5):
        for v in (-.5, -.18, .16, .5):
            if abs(u) == .5 or abs(v) == .5:
                q = at(u * w, v * d); m.append(tube([(q[0], q[1], -.35), (q[0], q[1], q[2] + .10)], .035, 6, 'wood')); o = np.array([u if abs(u) == .5 else 0, v if abs(v) == .5 else 0]); o = o / np.linalg.norm(o) * 1.5; m += [tube([(q[0], q[1], q[2] + .04), (q[0] + o[0], q[1] + o[1], -.02)], .009, 4, 'rope'), tube([(q[0] + o[0] * 1.03, q[1] + o[1] * 1.03, .12), (q[0] + o[0] * .97, q[1] + o[1] * .97, -.25)], .022, 5, 'wood')]
    for x in (-.24, .24): q = at(x * w, 0); m.append(tube([(q[0], q[1], -.35), (q[0], q[1], q[2] - .01)], .05, 7, 'wood'))
    t = np.linspace(0, 1, 7)
    for E, o in ((P[0], (-1, 0)), (P[-1], (1, 0)), (P[:, -1], (0, 1))):
        k = np.arange(n); g = np.stack([np.stack([E[:, 0] + o[0] * (.10 * np.sin(np.pi * c) + .05 * c * np.sin(k * .9)) - o[0] * .03, E[:, 1] + o[1] * (.10 * np.sin(np.pi * c) + .05 * c * np.sin(k * .8)) - o[1] * .03, E[:, 2] * (1 - c) - .55 * c], -1) for c in t], 0); m += [grid(g, mat=wm), grid(g - np.r_[np.array(o) * .015, 0], flip=True, mat=wm)]
    return join(m)
def waterwheel(r):
    """水汲み車: 素焼きの壺が輪に並び、木の樋で岸（+x）の水鉢へ送る。z=0 が水面、車軸は y 方向"""
    R, zc = 1.32, 1.08; m = [lathe([(R - .05, y - .03), (R + .05, y - .03), (R + .05, y + .03), (R - .05, y + .03), (R - .05, y - .03)], 30, 'wood_dark').rot('x', 90).move(0, 0, zc) for y in (-.20, .20)] + [cyl(.09, 1.5, 10, mat='wood_dark').rot('x', 90).move(0, .75, zc), cyl(.17, .5, 12, mat='wood').rot('x', 90).move(0, .25, zc)]
    for k in range(10):
        a = 36 * k; m += [box(R - .1, .05, .07, .01, 'wood').move((R + .1) / 2, y, -.035).rot('y', a).move(0, 0, zc) for y in (-.20, .20)]
        p = K.pot(.34, k, 'terracotta', 12).move(0, 0, -.17).rot('y', 78).move(0, 0, R + .02).rot('y', a + 18).move(0, 0, zc); m += [p, cyl(.02, .46, 6, mat='wood').rot('x', 90).move(R, .23, 0).rot('y', a + 18).move(0, 0, zc)]
    for y in (-.62, .62): m += [tube([(x, y, -1.4), (0, y, zc + .05)], .055, 7, 'wood') for x in (-.75, .75)] + [box(.26, .16, .16, .03, 'wood_dark').move(0, y, zc - .10), tube([(-.42, y, .35), (.42, y, .35)], .035, 6, 'wood')]
    L = 6.2; m += [box(L, .26, .03, mat='wood').move(.55 + L / 2, .62, 0), box(L, .03, .15, .005, 'wood').move(.55 + L / 2, .49, 0), box(L, .03, .15, .005, 'wood').move(.55 + L / 2, .75, 0), box(L - .04, .22, .02, mat='pool').move(.55 + L / 2, .62, .07)]; u = m[-4:]; m = m[:-4] + [g.rot('y', 3.2).move(0, 0, 2.02) for g in u] + [tube([(x, .62 + s * .28, -1.2), (x, .62 + s * .05, 1.98 - .056 * x)], .035, 6, 'wood') for x in (1.6, 3.6, 5.6) for s in (-1, 1)]
    m += [box(.9, .34, .05, .01, 'wood').move(.30, .42, 2.08), box(.9, .03, .16, .005, 'wood').move(.30, .24, 2.08), box(.03, .34, .16, .005, 'wood').move(-.14, .42, 2.08)]; return join(m)
def basin(r): return lathe([(1e-4, -.4), (.92, -.4), (.92, .48), (.98, .52), (.98, .62), (.74, .62), (.70, .40), (.70, .2), (1e-4, .2)], 8, 'plaster').rot('z', 22.5) + lathe([(.925, .16), (.95, .16), (.95, .40), (.925, .40)], 8, 'tile_turq').rot('z', 22.5) + cyl(.72, .03, 20, mat='pool').move(0, 0, .46)

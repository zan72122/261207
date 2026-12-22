# 木の部品：樹皮の起伏・根張り・枝・葉・小枝・散布・材質（31_trees.py から使う）
from nf import *
from mathutils.geometry import delaunay_2d_cdt

TAU = 2 * np.pi


# ───────── 小道具 ─────────
def unit(v):
    v = np.asarray(v, float)
    return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)


def lerp(a, b, t):
    return a + (b - a) * t


def quads2tris(F):
    return np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]])


def eul(X, Z):
    """x軸と z軸（ほぼ直交）の組 → XYZ オイラー角"""
    X = unit(X)
    Y = unit(np.cross(Z, X))
    Z = np.cross(X, Y)
    return np.stack([np.arctan2(Y[..., 2], Z[..., 2]), -np.arcsin(np.clip(X[..., 2], -1, 1)), np.arctan2(X[..., 1], X[..., 0])], -1)


class Geo:
    """頂点・面・材質番号・属性をためて1つのメッシュにする（面は全部四角か全部三角）"""

    def __init__(s):
        s.V, s.F, s.M, s.A, s.n = [], [], [], {}, 0

    def add(s, V, F, mat=0, **attrs):
        V = np.asarray(V, float)
        s.V.append(V)
        s.F.append(np.asarray(F) + s.n)
        s.M.append(np.full(len(F), mat))
        for k in set(s.A) | set(attrs):
            a = attrs.get(k)
            old = s.A.get(k)
            if old is None:                      # 途中から増えた属性は 0 で埋める
                dim = np.asarray(a).shape[1:] if np.ndim(a) else ()
                old = [np.zeros((s.n, *dim))] if s.n else []
            if a is None:
                a = np.zeros((len(V), *old[0].shape[1:]))
            elif np.ndim(a) == 0:
                a = np.full(len(V), float(a))
            s.A[k] = old + [np.asarray(a, float)]
        s.n += len(V)

    def mesh(s, name, mats, q=16384):
        # 座標は 1/q m、属性は 1/512 刻みに丸める（見た目は変わらず、保存時の圧縮が効く）
        A = {k: np.concatenate(v) for k, v in s.A.items()}
        bk = [A.pop(k, None) for k in ('bh', 'moss', 'film', 'thin')]
        me = mesh_data(name, np.round(np.concatenate(s.V) * q) / q, np.concatenate(s.F), mats=mats, mat_idx=np.concatenate(s.M),
                       attrs={k: np.round(v * (4096 if k == 'luv' else 256)) / (4096 if k == 'luv' else 256) for k, v in A.items()})
        if bk[0] is not None:                                   # 樹皮の4つの値は1つの8bit色属性 bk に詰める（R起伏 G苔 B緑の膜 A細枝）
            q = np.stack([np.zeros(s.n) if a is None else np.clip(a, 0, 1) for a in bk], -1).astype(np.float32)
            me.color_attributes.new('bk', 'BYTE_COLOR', 'POINT').data.foreach_set('color', q.ravel())
        return me


def ntris(me):
    c = np.empty(len(me.polygons), np.int32)
    me.polygons.foreach_get('loop_total', c)
    return int((c - 2).sum())


def tubeq(P, R, sides):
    """四角面だけの管。先端は細く閉じる"""
    P = np.asarray(P, float)
    _, N, B = frames(P)
    a = np.linspace(0, TAU, sides, endpoint=False)
    ring = N[:, None] * np.cos(a)[None, :, None] + B[:, None] * np.sin(a)[None, :, None]
    V = P[:, None] + ring * np.asarray(R)[:, None, None]
    return V.reshape(-1, 3), grid_faces(len(P), sides, close_v=True)[:, ::-1]


# ───────── 樹皮の模様 ─────────
def _h(i, j, seed):
    n = (i * 374761393 + j * 668265263 + seed * 1274126177) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    n = ((n ^ (n >> 16)) * 2246822519) & 0xFFFFFFFF
    return ((n ^ (n >> 15)) & 0xFFFFFF) / 0x1000000


def cells(u, v, nv, seed, ju=.9, jv=.7):
    """縦 u・横 v の互い違いの細胞。v は nv 個で一周。戻り値 F1, F2, 細胞ごとの乱数"""
    iu = np.floor(u).astype(np.int64)
    F1, F2, R = np.full(u.shape, 9.0), np.full(u.shape, 9.0), np.zeros(u.shape)
    for du in (-1, 0, 1):
        cu = iu + du
        st = .5 * (cu & 1)
        iv = np.floor(v - st).astype(np.int64)
        for dv in (-1, 0, 1):
            cv = iv + dv
            w = cv % nv
            a, b = _h(cu, w, seed), _h(cu, w, seed + 77)
            d = np.hypot(u - (cu + .5 + (a - .5) * ju), v - (cv + st + .5 + (b - .5) * jv))
            near = d < F1
            F2 = np.where(near, F1, np.minimum(F2, d))
            R = np.where(near, _h(cu, w, seed + 191), R)
            F1 = np.where(near, d, F1)
    return F1, F2, R


def S3(P, a, b):
    return P * np.array([a, a, b])


def bark_tulip(th, u, P, R0, seed):
    """ユリノキ：編んだような縦の稜と、紡錘形の溝。1=稜の上、0=溝の底"""
    nv = max(8, round(TAU * R0 / .037))
    v = th / TAU * nv + .55 * vnoise(S3(P, 3.2, 1.7), seed) + .15 * vnoise(S3(P, 14, 6), seed + 1) + .05 * vnoise(S3(P, 60, 45), seed + 12)
    uu = u / .20 + .60 * vnoise(S3(P, 7, 1.2), seed + 2)
    F1, F2, r = cells(uu, v, nv, seed)
    b = F2 - F1 + .15 * fbm(S3(P, 60, 16), 3, seed + 3)
    depth = .45 + .55 * smooth(.1, .7, r)
    h = 1 - smooth(.20, .40, b) * depth * .85 - smooth(.40, .80, b) * depth * .15     # 平たい稜と、壁の立った溝
    F1, F2, r2 = cells(u / .062 + .3 * vnoise(S3(P, 30, 5), seed + 4), v * 2 + .4 * vnoise(S3(P, 22, 9), seed + 5), nv * 2, seed + 9)
    h2 = 1 - smooth(.12, .34, F2 - F1 + .14 * vnoise(S3(P, 90, 30), seed + 6)) * (.2 + .8 * r2)
    ridge = smooth(.45, .85, h)
    q = u / .034 + 5 * r + 1.6 * vnoise(S3(P, 24, 9), seed + 7)  # 稜の上に重なる、うろこ状のはがれ
    q = q - np.floor(q)
    flake = (q ** 1.6 - .4) * (.4 + .6 * smooth(-.3, .5, vnoise(S3(P, 13, 8), seed + 11)))
    streak = np.clip(fbm(S3(P, 95, 14), 2, seed + 8), -1, 1)
    return np.clip(.74 * h + .18 * h2 * (.4 + .6 * ridge) + .17 * flake * ridge + .11 * streak + .03, 0, 1.1)


def bark_maple(th, u, P, R0, seed):
    """カエデ：縦に長い帯状の板が、端からはがれかけた樹皮（丸い鱗に見えないよう縦へ流す）"""
    nv = max(6, round(TAU * R0 / .040))
    v = th / TAU * nv + .60 * vnoise(S3(P, 4.5, 2.6), seed) + .22 * vnoise(S3(P, 21, 6), seed + 1)
    F1, F2, r = cells(u / .30 + .6 * vnoise(S3(P, 8, 2), seed + 2), v, nv, seed, jv=.85)
    b = F2 - F1 + .17 * fbm(S3(P, 58, 13), 3, seed + 3)
    plate = smooth(.04, .20, b)
    F1, F2, r2 = cells(u / .13 + .5 * vnoise(S3(P, 26, 4), seed + 4), v * 2 + .5 * vnoise(S3(P, 24, 8), seed + 5), nv * 2, seed + 9, jv=.85)
    split = (1 - smooth(.02, .15, F2 - F1 + .10 * vnoise(S3(P, 80, 22), seed + 6))) * smooth(.25, .7, r2)
    q = u / .085 + 6 * r + 1.2 * vnoise(S3(P, 20, 6), seed + 7)  # 板の下端が少し浮く
    q = q - np.floor(q)
    streak = np.clip(fbm(S3(P, 85, 11), 2, seed + 8), -1, 1)
    return np.clip(plate * (.58 + .26 * r + .16 * (1 - q) ** 2 - .30 * split) + .13 * streak + .04, 0, 1.1)


def bark_birch(th, u, P, R0, seed):
    """カンバ：横向きの皮目と、薄くめくれた帯"""
    band = vnoise(S3(P, 3.5, 17), seed) + .5 * vnoise(S3(P, 9, 48), seed + 1)
    len_ = smooth(.46, .66, vnoise(S3(P, 13, 110), seed + 2))
    top = .60 + .20 * smooth(-.1, .12, band) + .10 * fbm(S3(P, 16, 12), 2, seed + 3) - .34 * len_
    old = bark_maple(th, u, P, R0, seed + 5) * .62              # 根元は年を経た、暗く割れた樹皮になる
    return np.clip(lerp(top, old, smooth(.95, .30, u + .30 * vnoise(S3(P, 7, 4), seed + 9))), 0, 1.1)


def bark_beech(th, u, P, R0, seed):
    """ブナ：なめらかで、横じわと筋肉のようなうねり"""
    return np.clip(.55 + .30 * fbm(S3(P, 6, 3.2), 3, seed) + .07 * vnoise(S3(P, 7, 60), seed + 1), 0, 1.1)


BARK = dict(tulip=(bark_tulip, .0185), maple=(bark_maple, .0100), birch=(bark_birch, .0040), beech=(bark_beech, .0050))


# ───────── 幹と根 ─────────
class Trunk:
    """高さ H、胸高半径 R の幹。軸は z の関数、断面は少しいびつ"""

    def __init__(s, H, R, bark, seed, lean=(0, 0), bend=.05, roots=5, root_len=(.6, 1.5), gap=None, top_r=.018, moss=1.0, moss_az=2.2, fl=.20, moss_back=0.0):
        s.H, s.R, s.bark, s.seed, s.lean, s.bend, s.top_r, s.moss, s.moss_az, s.fl, s.moss_back = H, R, bark, seed, lean, bend, top_r, moss, moss_az, fl, moss_back
        s.rng = rng = np.random.default_rng(seed)
        s.k = k = R / .33                                      # 大きさの比
        s.zj = .35 + .85 * min(k, 1.1)                         # 根元の網と幹の網の境目
        s.ph = rng.uniform(0, TAU, 4)
        s.roots, s.raz = [], []
        if roots:
            a0 = rng.uniform(0, TAU)
            w = rng.uniform(.6, 1.5, roots)                    # 間隔を不ぞろいにする
            if gap:
                w[0] *= gap
            az = a0 + np.cumsum(w) / w.sum() * TAU
            for a in az:
                big = rng.uniform(.62, 1.20)
                L = lerp(*root_len, rng.uniform()) * (.40 + .60 * big)
                s.add_root(a, L, big)

    def add_root(s, az, L, big):
        """板根：幅を保ったまま土に沈ませ、先が尖って指や爪のように見えないようにする。先からは細い根が見え隠れして続く"""
        rng, R, k = s.rng, s.R, s.k

        def meander(q, amp):
            return amp * (np.sin(q * rng.uniform(4, 6) + rng.uniform(0, 6)) - .3 + .35 * np.sin(q * rng.uniform(10, 14) + rng.uniform(0, 6))) * smooth(.05, .5, q)
        t = np.linspace(0, 1, 18)
        r = R * big * (.34 * (1 - t) ** 1.6 + .20) + .012 * np.sin(t * rng.uniform(9, 14) + rng.uniform(0, 6)) * k
        rho = .28 * R + (R * .80 + L) * t ** 1.08
        a = az + rng.uniform(-.45, .45) * t ** 1.5 + meander(t, .075)
        kz = lerp(.62, 1.2, smooth(.0, .5, t))
        crest = .95 * k * big * np.exp(-t * 3.9) + .070 * k * big * (1 - smooth(.15, .8, t)) + .016 * np.sin(t * rng.uniform(9, 14) + rng.uniform(0, 6)) * smooth(.2, .5, t)
        crest -= (.06 + .13 * k) * smooth(.42, 1.0, t)
        s.roots.append((np.stack([rho * np.cos(a), rho * np.sin(a), crest - r / kz], -1), r, kz))
        s.raz.append((az, big))
        if big > .80 and k > .45:                                          # 太い根は幹の近くで二股に分かれる
            i, q = int(rng.integers(4, 7)), np.linspace(0, 1, 11)
            a2 = a[i] + rng.choice([-1, 1]) * rng.uniform(.45, .80) * q ** .8 + meander(q, .05)
            rho2 = rho[i] + (rho[-1] - rho[i]) * rng.uniform(.65, .95) * q
            r2 = r[i] * lerp(.80, .55, q)
            c2 = crest[i] * (1 - smooth(0, .75, q)) - .010 - (.05 + .12 * k) * smooth(.45, 1, q)
            s.roots.append((np.stack([rho2 * np.cos(a2), rho2 * np.sin(a2), c2 - r2 * .9], -1), r2, np.full(11, 1.1)))
        if rng.random() < .45:                                 # 先から続く細い根。まっすぐ細って一度だけ沈む（うねらせない）
            i, q = 11, np.linspace(0, 1, 9)
            a3 = a[i] + rng.uniform(-.30, .30) * q + meander(q, .03)
            rho3 = rho[i] + rng.uniform(.35, .75) * (.35 + .65 * k) * q
            r3 = lerp(r[i] * .55, .010, q ** .6)
            c3 = lerp(crest[i] - .004, .012, smooth(0, .4, q)) - .11 * smooth(.35, 1, q)
            s.roots.append((np.stack([rho3 * np.cos(a3), rho3 * np.sin(a3), c3 - r3], -1), r3, np.full(9, 1.0)))

    def axis(s, z):
        z = np.asarray(z, float)
        q = np.clip(z, -1, None)
        cur = q - .30 * q * np.abs(q) / s.H                    # 傾いた木は上で少し起き上がる
        o = np.zeros(z.shape + (3,))
        o[..., 0], o[..., 2] = z * .22, 3.3
        n = lambda sd: vnoise(o + sd * 7.7, s.seed + sd) - vnoise(o * 0 + np.array([0, 0, 3.3]) + sd * 7.7, s.seed + sd)
        return np.stack([math.tan(s.lean[0]) * cur + s.bend * n(1) * smooth(0, 3, q) * (1 + q * .22),
                         math.tan(s.lean[1]) * cur + s.bend * n(2) * smooth(0, 3, q) * (1 + q * .22)], -1)

    def rad(s, z, th):
        z = np.asarray(z, float)
        q = np.clip((z - 1.3) / (s.H - 1.3), 0, 1)
        r = s.top_r + (s.R - s.top_r) * (1 - q) ** .82 + s.R * .045 * np.clip(1.3 - z, 0, None)
        r = r + s.R * s.fl * np.exp(-np.clip(z / (.24 * s.k), -.5, None))
        low = np.exp(-np.clip(z, 0, None) / (2.4 * s.k))
        lob = .038 * np.cos(2 * th + s.ph[0] + .12 * z) + .026 * np.cos(3 * th + s.ph[1] - .1 * z) + .013 * np.cos(5 * th + s.ph[2]) * low
        for az, big in s.raz:                                  # 根へ続く縦の張り出し
            d = (th - az + np.pi) % TAU - np.pi
            lob = lob + .15 * big * np.exp(-np.clip(z, 0, None) / (.85 * s.k)) * np.exp(-(d / .33) ** 2)
        return r * (1 + lob)

    def polar(s, P):
        q = P[..., :2] - s.axis(P[..., 2])
        return np.hypot(q[..., 0], q[..., 1]), np.arctan2(q[..., 1], q[..., 0]) % TAU

    def sdf(s, P):
        r, th = s.polar(P)
        d = (r - s.rad(P[:, 2], th)) * .93
        for Q, rr, kz in s.roots:
            lo, hi = Q.min(0) - .42, Q.max(0) + .42
            m = ((P > lo) & (P < hi)).all(1)
            if not m.any():
                continue
            p = P[m]
            best = np.full(len(p), 9.0)
            for i in range(len(Q) - 1):
                a, e = Q[i], Q[i + 1] - Q[i]
                t = np.clip((p - a) @ e / (e @ e), 0, 1)
                w = p - a - t[:, None] * e
                low = np.clip(-w[:, 2], 0, None)
                w[:, 2] = np.where(w[:, 2] > 0, w[:, 2] * lerp(kz[i], kz[i + 1], t), 0)
                best = np.minimum(best, np.sqrt((w * w).sum(1)) - lerp(rr[i], rr[i + 1], t) - .16 * low)
            kk = .105 * s.k * np.clip(rr.max() / (.18 * s.R + 1e-6), .25, 1)
            h = np.clip(.5 + .5 * (d[m] - best) / kk, 0, 1)
            d[m] = lerp(d[m], best, h) - kk * h * (1 - h)
        return d + .010 * s.k * fbm(P * 4.5 / max(s.k, .5), 2, s.seed + 40) * np.exp(-np.clip(P[:, 2], 0, None) / .5)

    # 起伏と苔：滑らかな面の点 P と法線 N から、ずらした点と属性を返す
    def dress(s, P, N, fade=None, sink=0.0):
        f, amp = BARK[s.bark]
        amp = amp * (.45 + .55 * min(s.k, 1.1))
        r, th = s.polar(P)
        z = P[:, 2]
        ref = s.rad(1.1 * s.k, 0.0)
        out = np.clip(r - ref * 1.08, 0, None)                 # 根の上では外向きが「縦」
        u = z - .9 * out
        h = f(th, u, P, s.R, s.seed)
        on_root = smooth(.05, .5, out / s.k)
        amp = amp * (1 + .35 * np.exp(-np.clip(z, 0, None) / .6)) * (1 - .62 * on_root)
        if fade is not None:
            amp = amp * fade
        # 苔：低い所・上を向いた面・片側の湿った面
        k = min(s.k, 1.1) ** .5
        wetaz = .5 + .5 * np.cos(th - s.moss_az)
        top = (.32 + .95 * wetaz ** 2) * k
        n1 = fbm(S3(P, 2.6, 1.7) + 5, 4, s.seed + 50)
        m = smooth(.0, 1.0, (top + .42 * n1 - z) / (.55 * k) + .10) * .95
        m = np.maximum(m, smooth(.22, .75, N[:, 2] + .30 * n1) * smooth(4.5, 2.0, z) * .85)
        if s.moss_back:                                        # 傾いた木は背中側に苔が続く
            up = -np.cos(th - math.atan2(s.lean[1], s.lean[0]))
            m = np.maximum(m, smooth(-.05, .85, up + .55 * n1 - .11 * np.clip(z - 1.5, 0, None)) * smooth(7.0, 3.0, z) * s.moss_back)
        n2, n3 = fbm(S3(P, 11, 6), 5, s.seed + 51, .62), fbm(S3(P, 60, 42), 2, s.seed + 52)
        film = np.clip(m * s.moss, 0, 1)
        m = np.clip(smooth(.26, .92, m * s.moss + (.50 * n2 + .20 * n3 + .30 * (.62 - h)) * smooth(.04, .30, m) * (1.15 - .6 * m)), 0, 1)
        F1, F2, rr = cells(P[:, 2] / .030 + .5 * n1, th / TAU * round(TAU * s.R / .034), round(TAU * s.R / .034), s.seed + 60)
        cush = (1 - np.clip(F1, 0, 1) ** 2) * (.5 + .5 * rr) + .30 * fbm(P * 60, 2, s.seed + 61)
        disp = amp * (h - .5) * (1 - .55 * m) + m * (.0035 + .0085 * cush) * (.5 + .5 * k) - sink
        return P + N * disp[:, None], dict(bh=np.clip(h, 0, 1), moss=m, film=film)

    def grid(s, G, z0, z1, dz, nth, fade=None, joint=0.0):
        z = np.linspace(z0, z1, max(4, int(round((z1 - z0) / dz)) + 1))
        th = np.linspace(0, TAU, nth, endpoint=False)
        Z, T = np.meshgrid(z, th, indexing='ij')
        Z, T = Z.ravel(), T.ravel()
        ax, r = s.axis(Z), s.rad(Z, T)
        N = np.stack([np.cos(T), np.sin(T), np.zeros_like(T)], -1)
        P = np.stack([ax[:, 0] + r * N[:, 0], ax[:, 1] + r * N[:, 1], Z], -1)
        if s.lean[0] or s.lean[1]:                             # 傾いた幹では法線も傾ける
            N[:, 2] = -(N[:, 0] * math.tan(s.lean[0]) + N[:, 1] * math.tan(s.lean[1])) * .8
            N = unit(N)
        V, A = s.dress(P, N, None if fade is None else np.interp(Z, *fade), .0025 * smooth(z0 + joint, z0, Z) if joint else 0.0)
        G.add(V, grid_faces(len(z), nth, close_v=True)[:, ::-1], 0, **A)
        return V, N, A

    def base(s, G, h, sub=1, zbot=-.21):
        """根張り：なめらかに溶け合う距離場 → 面 → 細分 → 起伏"""
        pts = np.concatenate([q[0] for q in s.roots]) if s.roots else np.zeros((1, 3))
        m = s.R * 1.7
        lo = np.array([min(pts[:, 0].min() - .12, -m), min(pts[:, 1].min() - .12, -m), zbot])
        hi = np.array([max(pts[:, 0].max() + .12, m), max(pts[:, 1].max() + .12, m), s.zj + .045])
        V, F = surface_nets(s.sdf, lo, hi, h)
        me = mesh_data('tmp', V, F)
        ob = link(bpy.data.objects.new('tmp', me))
        sm = ob.modifiers.new('s', 'SMOOTH')
        sm.factor, sm.iterations = .5, 3
        if sub:
            sb = ob.modifiers.new('u', 'SUBSURF')
            sb.levels = sb.render_levels = sub
        dg = bpy.context.evaluated_depsgraph_get()
        me2 = bpy.data.meshes.new_from_object(ob.evaluated_get(dg), depsgraph=dg)
        P, N = verts(me2).astype(float), normals(me2).astype(float)
        F = np.empty(len(me2.loops), np.int32)
        me2.loops.foreach_get('vertex_index', F)
        F = F.reshape(-1, 4)
        if (N[:, :2] * unit(P[:, :2])).sum(1).mean() < 0:
            F, N = F[:, ::-1], -N
        for o in (ob,):
            bpy.data.objects.remove(o)
        bpy.data.meshes.remove(me)
        bpy.data.meshes.remove(me2)
        V, A = s.dress(P, N, None, .0025 * smooth(s.zj, s.zj + .045, P[:, 2]))
        G.add(V, F, 0, **A)
        return V, N, A


def surface_nets(f, lo, hi, h, q=4):
    """疎に評価した距離場から四角面の表面を取り出す"""
    nb = np.ceil((hi - lo) / (h * q)).astype(int)
    ax = [lo[i] + np.arange(nb[i] + 1) * h * q for i in range(3)]
    C = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3)
    Dc = f(C).reshape(nb + 1)
    n = nb * q + 1
    D = np.empty(n, np.float32)
    near = np.minimum.reduce([np.abs(Dc[i:nb[0] + i, j:nb[1] + j, k:nb[2] + k]) for i in (0, 1) for j in (0, 1) for k in (0, 1)]) < h * q * 1.35
    rep = lambda A: A.repeat(q, 0).repeat(q, 1).repeat(q, 2)
    D[:] = 1
    D[:-1, :-1, :-1] = rep(Dc[:-1, :-1, :-1])
    D[-1], D[:, -1], D[:, :, -1] = D[-2], D[:, -2], D[:, :, -2]
    act = np.zeros(n, bool)
    a = rep(near)
    for i in (0, 1):
        for j in (0, 1):
            for k in (0, 1):
                act[i:n[0] - 1 + i, j:n[1] - 1 + j, k:n[2] - 1 + k] |= a
    I = np.argwhere(act)
    D[act] = f(lo + I * h)
    S = D < 0
    c = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
    cnt = sum(S[i:n[0] - 1 + i, j:n[1] - 1 + j, k:n[2] - 1 + k].astype(np.int8) for i, j, k in c)
    A = np.argwhere((cnt > 0) & (cnt < 8))
    idx = np.full(np.array(n) - 1, -1, np.int64)
    idx[tuple(A.T)] = np.arange(len(A))
    pos, w = np.zeros((len(A), 3)), np.zeros(len(A))
    for a_ in c:
        for x in range(3):
            if a_[x]:
                continue
            b_ = list(a_)
            b_[x] = 1
            da, db = D[tuple((A + a_).T)], D[tuple((A + b_).T)]
            m = (da < 0) != (db < 0)
            t = np.where(m, da / np.where(m, da - db, 1), 0)
            p = np.tile(np.array(a_, float), (len(A), 1))
            p[:, x] = t
            pos[m] += p[m]
            w[m] += 1
    V = lo + (A + pos / w[:, None]) * h
    Fs = []
    for x in range(3):
        y, z = (x + 1) % 3, (x + 2) % 3
        sl = [slice(None)] * 3
        sl[x] = slice(0, -1)
        s2 = [slice(None)] * 3
        s2[x] = slice(1, None)
        E = np.argwhere(S[tuple(sl)] != S[tuple(s2)])
        E = E[(E[:, y] > 0) & (E[:, z] > 0) & (E[:, y] < n[y] - 1) & (E[:, z] < n[z] - 1)]
        inside = S[tuple(E.T)]
        q4 = []
        for dy, dz in ((1, 1), (0, 1), (0, 0), (1, 0)):
            e = E.copy()
            e[:, y] -= dy
            e[:, z] -= dz
            q4.append(idx[tuple(e.T)])
        q4 = np.stack(q4, -1)
        Fs.append(np.where(inside[:, None], q4, q4[:, ::-1]))
    return V, np.concatenate(Fs)


# ───────── 枝ぶり ─────────
class Tree:
    """枝の管と、小枝を置く点をためる"""

    def __init__(s, seed, trunk=None):
        s.rng, s.T, s.G, s.tw = np.random.default_rng(seed), trunk, Geo(), []
        s.moss_pts = []

    def bough(s, p0, az, L, el, bend=0.0, wig=.22, seg=.14):
        """方位 az・仰角の列 el に沿ってゆるく波打つ枝の中心線"""
        rng = s.rng
        n = max(5, int(L / seg) + 2)
        t = np.linspace(0, 1, n)
        nz = lambda: sum(np.sin(t * TAU * f * .8 + rng.uniform(0, TAU)) / f for f in (1, 2, 3)) * .5
        w = wig * smooth(0, .3, t)
        a = az + bend * t + w * nz() + rng.normal(0, .06, n)
        e = np.interp(t, np.linspace(0, 1, len(el)), el) + .5 * w * nz() + rng.normal(0, .045, n)
        d = np.stack([np.cos(e) * np.cos(a), np.cos(e) * np.sin(a), np.sin(e)], -1)
        P = np.concatenate([[np.zeros(3)], np.cumsum((d[1:] + d[:-1]) * .5 * L / (n - 1), 0)]) + p0
        return P, a, e

    def tube(s, P, r0, r1, collar=0.0):
        n = len(P)
        L = np.linalg.norm(np.diff(P, axis=0), axis=1)
        q = np.concatenate([[0], np.cumsum(L)])
        R = r1 + (r0 - r1) * (1 - q / q[-1]) ** .85
        if collar:
            R = R * (1 + .75 * np.exp(-q / collar))
        sides = 16 if r0 > .06 else 11 if r0 > .03 else 7 if r0 > .012 else 5 if r0 > .006 else 4 if r0 > .0035 else 3
        V, F = tubeq(P, R, sides)
        s.G.add(V, F, 0, bh=np.full(len(V), .62), moss=0.0, film=0.0, thin=np.repeat(smooth(.05, .008, R), sides))

    def twig(s, p, az, el, sc, hue, roll=.16):
        rng = s.rng
        a, e = az + rng.normal(0, .15), el + rng.normal(-.05, .13)
        d = np.array([math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e)])
        side = np.array([-math.sin(a), math.cos(a), 0])
        up = unit(np.cross(d, side) + side * rng.normal(0, roll))
        s.tw.append((*p, *d, *up, sc * rng.uniform(.82, 1.14), hue[0] + rng.normal(0, .28), hue[1] + rng.normal(0, .28)))

    def spray(s, p0, az, L, el, S, depth=0, r0=None, hue=(0, 0), collar=0.0, bend=None):
        """左右交互に子枝を出す、棚のように平らな枝"""
        rng = s.rng
        r0 = r0 or S.get('rk', .0135) * L ** 1.25 + .0012
        P, a, e = s.bough(p0, az, L, el, rng.normal(0, .22) if bend is None else bend, S.get('wig', .2), S['seg'][min(depth, len(S['seg']) - 1)])
        s.tube(P, r0, .0022 if L > .5 else .0014, collar)
        t = np.linspace(0, 1, len(P))
        at = lambda q: (np.array([np.interp(q, t, P[:, i]) for i in range(3)]), float(np.interp(q, t, a)), float(np.interp(q, t, e)))
        sg = rng.choice([-1, 1])
        if depth < S['depth'] and L > S['lmin']:
            q = L * S['t0'][depth] * rng.uniform(.85, 1.15)
            while q < L * .93:
                f = q / L
                p, al, ee = at(f)
                l = L * S['ratio'][depth] * (1 - .70 * f) * (.55 + .45 * smooth(0, .25, f)) * rng.uniform(.72, 1.22)
                az2 = al + sg * lerp(S['ang'][0], S['ang'][1], f) * rng.uniform(.85, 1.15)
                rp = float(np.interp(f, t, lerp(r0, .002, t)))
                if l > S.get('lcut', .16):
                    up = rng.normal(S.get('lift', .05), S.get('lsd', .09)) * (1 if depth == 0 else .5)
                    e2 = [ee * .55 + up, ee * .3 + up * .6, up * .2 + rng.normal(-.10, .08)]
                    s.spray(p, az2, l, e2, S, depth + 1, min(S.get('rk', .0135) * l ** 1.25 + .0012, rp * .75),
                            (hue[0] + rng.normal(0, .15), hue[1] + rng.normal(0, .18)), collar=rp * 1.4)
                else:
                    s.twig(p, az2, ee * .4, S['sc'], hue)
                sg = -sg
                q += S['space'][depth] * rng.uniform(.70, 1.30)
            start = .62
        else:
            start = S.get('tw0', .18)
        q = L * start
        while q < L * .96:                                      # 葉のついた小枝を交互に
            f = q / L
            p, al, ee = at(f)
            s.twig(p, al + sg * lerp(.95, .55, f) * rng.uniform(.8, 1.2), ee * .4, S['sc'], hue)
            sg = -sg
            q += S['tw'] * rng.uniform(.75, 1.25)
        p, al, ee = at(1.0)
        s.twig(p, al, ee * .6, S['sc'], hue)

    def limb(s, z, az, L, el, S, hue=(0, 0), r0=None, bend=None):
        """幹の高さ z から大枝を出す"""
        T = s.T
        ax = T.axis(np.array(z))
        r = float(T.rad(np.array(z), az))
        p = np.array([ax[0] + math.cos(az) * r * .45, ax[1] + math.sin(az) * r * .45, z - .25 * r])
        r0 = min(r0 or S.get('rk', .0135) * L ** 1.25 + .0012, r * .62)
        s.spray(p, az, L + r * .5, el, S, 0, r0, hue, collar=r * .55, bend=bend)

    def leaf_points(s, name, coll_, lib, nvar):
        W = np.array(s.tw)
        n = len(W)
        r = np.random.default_rng(n)
        return scatter(name, coll_, lib, W[:, :3], eul(W[:, 3:6], W[:, 6:9]), W[:, 9], r.integers(0, nvar, n),
                       np.stack([np.clip(W[:, 10], -1, 1), np.clip(W[:, 11], -1, 1), r.uniform(0, 1, n)], -1))


# ───────── 散布（ジオメトリノード） ─────────
def scatter_group():
    g = bpy.data.node_groups.get('NF_Scatter')
    if g:
        return g
    g = bpy.data.node_groups.new('NF_Scatter', 'GeometryNodeTree')
    g.is_modifier = True
    I = g.interface
    I.new_socket(name='Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
    I.new_socket(name='Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    I.new_socket(name='Library', in_out='INPUT', socket_type='NodeSocketCollection')
    I.new_socket(name='Scale', in_out='INPUT', socket_type='NodeSocketFloat').default_value = 1.0
    N = lambda t: g.nodes.new(t)
    gi, go, ci, m2p, iop, e2r, mul = (N(t) for t in ('NodeGroupInput', 'NodeGroupOutput', 'GeometryNodeCollectionInfo', 'GeometryNodeMeshToPoints',
                                                     'GeometryNodeInstanceOnPoints', 'FunctionNodeEulerToRotation', 'ShaderNodeMath'))

    def attr(name, dt):
        a = N('GeometryNodeInputNamedAttribute')
        a.data_type = dt
        a.inputs['Name'].default_value = name
        return a.outputs['Attribute']
    ci.inputs['Separate Children'].default_value = True
    ci.inputs['Reset Children'].default_value = True
    iop.inputs['Pick Instance'].default_value = True
    mul.operation = 'MULTIPLY'
    for a, b in ((gi.outputs['Geometry'], m2p.inputs['Mesh']), (m2p.outputs['Points'], iop.inputs['Points']), (gi.outputs['Library'], ci.inputs['Collection']),
                 (ci.outputs['Instances'], iop.inputs['Instance']), (attr('idx', 'INT'), iop.inputs['Instance Index']), (attr('rot', 'FLOAT_VECTOR'), e2r.inputs['Euler']),
                 (e2r.outputs['Rotation'], iop.inputs['Rotation']), (attr('scl', 'FLOAT'), mul.inputs[0]), (gi.outputs['Scale'], mul.inputs[1]),
                 (mul.outputs[0], iop.inputs['Scale']), (iop.outputs['Instances'], go.inputs['Geometry'])):
        g.links.new(a, b)
    return g


def set_input(md, name, value):
    it = next(i for i in md.node_group.interface.items_tree if i.item_type == 'SOCKET' and i.in_out == 'INPUT' and i.name == name)
    getattr(md.properties.inputs, it.identifier).value = value


def scatter(name, c, lib, P, rot, scl, idx, tint):
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(P))
    me.vertices.foreach_set('co', np.asarray(P, np.float32).ravel())
    for nm, typ, key, data, dt in (('rot', 'FLOAT_VECTOR', 'vector', rot, 'f4'), ('scl', 'FLOAT', 'value', scl, 'f4'),
                                   ('idx', 'INT', 'value', idx, 'i4'), ('tint', 'FLOAT_VECTOR', 'vector', tint, 'f4')):
        me.attributes.new(nm, typ, 'POINT').data.foreach_set(key, np.asarray(data, dt).ravel())
    ob = link(bpy.data.objects.new(name, me), c)
    md = ob.modifiers.new('NF_Scatter', 'NODES')
    md.node_group = scatter_group()
    set_input(md, 'Library', lib)
    return ob


# ───────── 葉 ─────────
HALF = {   # 葉の右半分の輪郭。x=付け根0→先1、y=幅
    'maple': [(0, 0), (-.06, .07), (-.08, .17), (-.03, .27), (.06, .37), (.16, .48), (.20, .39), (.27, .33), (.36, .41), (.48, .50), (.63, .58), (.60, .45),
              (.55, .33), (.47, .19), (.56, .195), (.68, .24), (.73, .16), (.83, .125), (.90, .055), (1.0, 0)],
    'tulip': [(0, 0), (-.03, .06), (-.045, .18), (-.02, .31), (.05, .42), (.18, .53), (.27, .45), (.36, .365), (.45, .34), (.56, .36), (.71, .425), (.89, .475),
              (.90, .36), (.87, .22), (.83, .10), (.80, 0)],
    'beech': [(0, 0), (.03, .07), (.10, .165), (.22, .255), (.36, .30), (.50, .295), (.64, .245), (.77, .165), (.88, .08), (.95, .03), (1, 0)],
    'birch': [(0, 0), (.02, .10), (.09, .21), (.20, .28), (.34, .295), (.48, .265), (.62, .205), (.76, .13), (.88, .062), (.95, .024), (1, 0)],
}
FAR = {'maple': [(0, 0), (.10, .43), (.30, .31), (.61, .56), (.49, .20), (1, 0)], 'tulip': [(0, 0), (.13, .50), (.40, .34), (.89, .47), (.80, 0)],
       'beech': [(0, 0), (.14, .20), (.42, .30), (.75, .17), (1, 0)], 'birch': [(0, 0), (.14, .25), (.42, .29), (.75, .14), (1, 0)]}
CORNER = {'maple': {5, 10, 13, 15, 17}, 'tulip': {5, 11}, 'beech': set(), 'birch': set()}
VEINS = {   # (太さ, 折れ線) 右半分。左は鏡映
    'maple': [(1.5, [(0, 0), (.30, .25), (.60, .55)]), (1.2, [(0, 0), (.07, .22), (.145, .45)]), (.7, [(.44, 0), (.56, .13), (.665, .225)]), (.6, [(.62, 0), (.73, .075), (.815, .118)]),
              (.5, [(.78, 0), (.86, .045)]), (.6, [(.27, .23), (.40, .28), (.52, .30)]), (.6, [(.21, .18), (.27, .27), (.35, .385)]), (.5, [(.045, .15), (-.02, .20), (-.055, .22)]),
              (.5, [(.40, .36), (.47, .44)])],
    'tulip': [(1.2, [(.06, 0), (.10, .24), (.17, .50)]), (.8, [(.20, 0), (.30, .16), (.41, .33)]), (1.2, [(.36, 0), (.60, .20), (.87, .455)]), (.7, [(.55, 0), (.70, .09), (.84, .20)]),
              (.5, [(.085, .15), (.02, .25), (-.01, .29)]), (.5, [(.54, .15), (.60, .27), (.63, .375)]), (.5, [(.70, .29), (.79, .30), (.87, .30)])],
}


def _curve(pts, k, corner):
    """角を残して Catmull-Rom で滑らかにする"""
    P = np.array(pts, float)
    out = []
    for i in range(len(P) - 1):
        p0 = P[i - 1] if i > 0 and i not in corner else P[i] * 2 - P[i + 1] if i > 0 else P[i]
        p3 = P[i + 2] if i + 2 < len(P) and (i + 1) not in corner else P[i + 1] * 2 - P[i] if i + 2 < len(P) else P[i + 1]
        t = np.linspace(0, 1, k, endpoint=False)[:, None]
        m1, m2 = (P[i + 1] - p0) * .5, (p3 - P[i]) * .5
        out.append((2 * t ** 3 - 3 * t ** 2 + 1) * P[i] + (t ** 3 - 2 * t ** 2 + t) * m1 + (-2 * t ** 3 + 3 * t ** 2) * P[i + 1] + (t ** 3 - t ** 2) * m2)
    out.append(P[-1:])
    return np.concatenate(out)


def _teeth(C, kind, rng):
    """鋸歯：弧長に沿って小さな歯を刻む"""
    if kind == 'tulip':
        return C
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))])
    n, a = {'maple': (36, .014), 'beech': (11, .013), 'birch': (30, .013)}[kind]
    per = {'maple': 4, 'beech': 7, 'birch': 4}[kind]
    q = np.linspace(0, d[-1], n * per + 1)
    P = np.stack([np.interp(q, d, C[:, 0]), np.interp(q, d, C[:, 1])], -1)
    T = unit(np.gradient(P, axis=0))
    N = np.stack([-T[:, 1], T[:, 0]], -1)
    f = (np.arange(len(q)) % per) / per
    saw = f ** 1.3 * (1 + .5 * rng.normal(0, .5, n + 1)[np.arange(len(q)) // per])
    w = np.sin(np.pi * np.clip(q / d[-1], 0, 1)) ** .5
    return P + N * (a * saw * w)[:, None]


def _inside(P, Q):
    x, y = P[:, 0], P[:, 1]
    r = np.zeros(len(P), bool)
    j = len(Q) - 1
    for i in range(len(Q)):
        (xi, yi), (xj, yj) = Q[i], Q[j]
        if yi != yj:
            r ^= ((yi > y) != (yj > y)) & (x < (xj - xi) * (y - yi) / (yj - yi) + xi)
        j = i
    return r


def _dseg(P, a, b):
    e = b - a
    t = np.clip((P - a) @ e / (e @ e + 1e-12), 0, 1)
    return np.linalg.norm(P - a - t[:, None] * e, axis=1), t


def pinnate(kind, n):
    """ブナ・カンバの側脈"""
    H = np.array(HALF[kind])
    o = []
    for x in np.linspace(.07, .80, n):
        x2 = min(x + .15, .97)
        w = float(np.interp(x2, H[1:, 0], H[1:, 1]))
        o.append((.62, [(x, 0), (x + .062, w * .45), (x2 - .004, w * .93)]))
    return o


def leaf2d(kind, lod, rng, nicks=0):
    """葉の平面形。戻り値 頂点(n,2), 三角形, 葉脈までの距離/太さ, 縁までの距離"""
    H = np.array(FAR[kind] if lod == 0 else HALF[kind], float)
    sides = []
    for sg in (1, -1):                                          # 左右を少し変える
        h = H.copy()
        h[1:-1] += rng.normal(0, .010 if lod else .02, h[1:-1].shape)
        h[:, 1] *= rng.uniform(.93, 1.07)
        if lod == 2:
            h = _teeth(_curve(h, 7, CORNER[kind]), kind, rng)
        elif lod == 1 and kind in ('beech', 'birch'):
            h = h[[0, 1, 2, 3, 4, 5, 6, 7, 8, 10]]
        h[:, 1] = np.clip(h[:, 1], 0, None) * sg
        sides.append(h)
    O = np.concatenate([sides[1][:-1], sides[0][::-1][:-1]])    # 反時計回り
    if lod == 2:
        d = np.linalg.norm(np.roll(O, -1, 0) - O, axis=1)
        O = O[d > .0025]
    holes = []
    for _ in range(nicks):                                      # 虫食い：縁を丸く欠く
        i = int(rng.integers(8, len(O) - 8))
        t = unit(O[(i + 2) % len(O)] - O[i - 2])
        rr = rng.uniform(.022, .055)
        c = O[i] + np.array([t[1], -t[0]]) * rr * .35
        v = O - c
        l = np.linalg.norm(v, axis=1)
        m = l < rr
        O[m] = c + v[m] / (l[m, None] + 1e-9) * rr
    if nicks and rng.random() < .5:
        for _ in range(60):
            c = np.array([rng.uniform(.25, .7), rng.uniform(-.25, .25)])
            rr = rng.uniform(.012, .022)
            if abs(c[1]) > .06 and _inside(c[None], O)[0] and min(_dseg(c[None], O[i], O[i - 1])[0][0] for i in range(len(O))) > rr * 2:
                a = np.linspace(0, TAU, 11, endpoint=False)
                holes.append(c + rr * np.stack([np.cos(a), np.sin(a) * rng.uniform(.6, 1)], -1) * rng.uniform(.8, 1.15, (11, 1)))
                break
    tip = H[-1, 0]
    mid_n = {0: 2, 1: 7, 2: 20}[lod]
    veins = [(2.0, np.stack([np.linspace(0, tip, mid_n + 1), np.zeros(mid_n + 1)], -1), True)]
    src = VEINS.get(kind) or pinnate(kind, {0: 0, 1: 7, 2: 10}[lod])
    if lod:
        for w, pl in src:
            if lod == 1 and w < .7 and kind in ('maple', 'tulip'):
                continue
            for sg in (1, -1):
                q = np.array(pl, float)
                q[:, 1] *= sg
                if lod == 2:
                    q = _curve(q, 5, set())
                    q[1:] += rng.normal(0, .0022, q[1:].shape)
                else:
                    q = q[[0, -1]] if kind in ('beech', 'birch') else q
                    q[-1] = lerp(q[0], q[-1], .90)
                veins.append((w, q, w > 1.1))
    pts, edges = [tuple(p) for p in O], [(i, (i + 1) % len(O)) for i in range(len(O))]
    for h in holes:
        b = len(pts)
        pts += [tuple(p) for p in h]
        edges += [(b + i, b + (i + 1) % len(h)) for i in range(len(h))]
    for w, q, _ in veins:
        q = q[1:-1] if q is veins[0][1] else q
        if lod == 2:
            q = q[_inside(q, O)]
        if len(q) == 0:
            continue
        b = len(pts)
        pts += [tuple(p) for p in q]
        edges += [(b + i, b + i + 1) for i in range(len(q) - 1)]
    if lod == 2:                                                # 内側の点
        g = .044
        X, Y = np.meshgrid(np.arange(-.1, 1.02, g), np.arange(-.6, .6, g * .87), indexing='ij')
        X = X + (np.arange(Y.shape[1]) % 2) * g / 2
        q = np.stack([X.ravel(), Y.ravel()], -1) + rng.normal(0, .003, (X.size, 2))
        q = q[_inside(q, O)]
        dO = np.min([_dseg(q, O[i], O[i - 1])[0] for i in range(len(O))], 0)
        dV = np.min([_dseg(q, v[i], v[i + 1])[0] for _, v, _ in veins for i in range(len(v) - 1)], 0)
        q = q[(dO > g * .45) & (dV > g * .45)]
        pts += [tuple(p) for p in q]
    r = delaunay_2d_cdt([Vector(p) for p in pts], edges, [], 0, 1e-5)
    V = np.array([tuple(v) for v in r[0]])
    F = np.array([f for f in r[2] if len(f) == 3])
    c = V[F].mean(1)
    ok_ = _inside(c, O)
    for h in holes:
        ok_ &= ~_inside(c, h)
    F = F[ok_]
    a, b, d = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]
    ar = (b[:, 0] - a[:, 0]) * (d[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (d[:, 0] - a[:, 0])
    F[ar < 0] = F[ar < 0][:, ::-1]
    used = np.unique(F)
    re_ = np.full(len(V), -1)
    re_[used] = np.arange(len(used))
    V, F = V[used], re_[F]
    vd, pd = np.full(len(V), 9.0), np.full(len(V), 9.0)
    for w, q, prim in veins:
        L = len(q) - 1
        for i in range(L):
            dd, t = _dseg(V, q[i], q[i + 1])
            vd = np.minimum(vd, dd / (w * (1 - .65 * (i + t) / L)))
            if prim:
                pd = np.minimum(pd, dd)
    ed = np.min([_dseg(V, O[i], O[i - 1])[0] for i in range(len(O))], 0)
    for h in holes:
        ed = np.minimum(ed, np.min([_dseg(V, h[i], h[i - 1])[0] for i in range(len(h))], 0) * .7)
    return V, F, vd, pd, ed


def leaf3d(V2, vd, pd, ed, kind, lod, rng, curl=None):
    """平面の葉を、中脈で折れ、脈間がふくらみ、縁が波打つ曲面にする"""
    x, y = V2[:, 0], V2[:, 1]
    ay = np.abs(y)
    fold = rng.uniform(.16, .42)
    z = fold * (np.sqrt(ay ** 2 + 4e-4) - .02) - rng.uniform(.2, .75) * ay ** 2
    if kind in ('maple', 'tulip'):
        z += rng.uniform(.10, .24) * np.minimum(pd, .16) - rng.uniform(.0, .5) * np.clip(ay - .3, 0, None) ** 1.5
    else:
        z += .010 * np.sin((x - ay * .55) * TAU * 10 * .73 + .6) * smooth(0, .06, ay) * (1 if lod == 2 else .35)
    if lod == 2:
        z += .0065 * (1 - np.exp(-(np.minimum(vd, 1) / .020) ** 2))
    P3 = np.stack([x * 2.6, y * 2.6, np.full_like(x, rng.uniform(0, 99))], -1)
    z += rng.uniform(.03, .07) * vnoise(P3, 3) + rng.uniform(.012, .03) * vnoise(P3 * 2.7, 4) * smooth(.12, 0, ed)
    k = rng.uniform(.15, .95) if curl is None else curl         # 先へ向かう垂れ
    y = y + rng.normal(0, .06) * x ** 2
    q = np.linspace(-.2, 1.1, 60)
    a = -k * np.sign(q) * np.abs(q) ** 1.4
    dx = q[1] - q[0]
    X = np.concatenate([[0], np.cumsum((np.cos(a[1:]) + np.cos(a[:-1])) * .5 * dx)])
    Z = np.concatenate([[0], np.cumsum((np.sin(a[1:]) + np.sin(a[:-1])) * .5 * dx)])
    X -= np.interp(0, q, X)
    Z -= np.interp(0, q, Z)
    aa = np.interp(x, q, a)
    tw = rng.normal(0, .22) * x                                  # ひねり
    y, z = y * np.cos(tw) - z * np.sin(tw), y * np.sin(tw) + z * np.cos(tw)
    return np.stack([np.interp(x, q, X) - np.sin(aa) * z, y, np.interp(x, q, Z) + np.cos(aa) * z], -1)


PET = dict(tulip=(.55, .85), maple=(.50, .85), beech=(.07, .12), birch=(.16, .26))


def put_leaf(G, kind, lod, rng, q0, d0, az, pitch, roll, S, nicks=0, leaf_mat=1, stem_mat=0, curl=None):
    """節 q0 から葉柄を伸ばし、その先に葉をつける。d0=葉柄の出る向き"""
    f = np.array([math.cos(pitch) * math.cos(az), math.cos(pitch) * math.sin(az), math.sin(pitch)])
    side = np.array([-math.sin(az), math.cos(az), 0])
    up = np.cross(f, side)
    side, up = side * math.cos(roll) + up * math.sin(roll), up * math.cos(roll) - side * math.sin(roll)
    pl = rng.uniform(*PET[kind]) * S
    q1 = q0 + d0 * pl * .55 + f * pl * .45
    n = {0: 2, 1: 4, 2: 9}[lod]
    t = np.linspace(0, 1, n)[:, None]
    c = q0 + d0 * pl * .55
    Q = (1 - t) ** 2 * q0 + 2 * t * (1 - t) * c + t ** 2 * q1
    rp = np.interp(t[:, 0], [0, .15, .9, 1], [.0019, .0011, .0010, .0012]) * (S / .1) ** .6
    V, F = tubeq(Q, rp, {0: 3, 1: 3, 2: 7}[lod])
    lr = rng.random()
    G.add(V, quads2tris(F), stem_mat, luv=np.zeros((len(V), 3)), lq=np.tile([lr, 1, 0], (len(V), 1)))
    V2, F, vd, pd, ed = leaf2d(kind, lod, rng, nicks)
    L = leaf3d(V2, vd, pd, ed, kind, lod, rng, curl) * S
    G.add(q1 + L @ np.stack([f, side, up]), F, leaf_mat, luv=np.stack([V2[:, 0], V2[:, 1], np.minimum(vd, 1)], -1),
          lq=np.stack([np.full(len(V2), lr), np.minimum(ed, 1), np.full(len(V2), rng.random())], -1))
    return len(F)


SIZE = dict(tulip=.118, maple=.092, beech=.088, birch=.078)
NODE = dict(tulip=.040, maple=.046, beech=.034, birch=.030)


def twig_mesh(name, kind, lod, seed, mats, nleaf=None, size=1.0):
    """葉5〜9枚の小枝。+X へ伸び、葉は交互に出て平らな棚をつくる"""
    rng = np.random.default_rng(seed)
    G = Geo()
    n = nleaf or int(rng.integers(6, 10))
    d = NODE[kind] * size
    L = n * d
    t = np.linspace(0, 1, n + 1)
    sg = rng.choice([-1, 1])
    yaw = np.cumsum(np.concatenate([[0], np.where(np.arange(n) % 2, 1, -1) * sg * .16 + rng.normal(0, .05, n)]))
    yaw -= yaw.mean() * .8
    pit = .10 - rng.uniform(.15, .45) * t + rng.normal(0, .03, n + 1)
    D = np.stack([np.cos(pit) * np.cos(yaw), np.cos(pit) * np.sin(yaw), np.sin(pit)], -1)
    P = np.concatenate([[np.zeros(3)], np.cumsum((D[1:] + D[:-1]) * .5 * d, 0)])
    V, F = tubeq(P, np.interp(t, [0, 1], [.0021, .0009]), 5 if lod else 3)
    G.add(V, quads2tris(F), 0, luv=np.zeros((len(V), 3)), lq=np.tile([rng.random(), 1, 0], (len(V), 1)))
    nt = 0
    for i in range(1, n + 1):
        f = i / n
        last = i == n
        s = 0 if last else sg * (1 if i % 2 else -1)
        a = yaw[i] + s * lerp(1.15, .70, f) * rng.uniform(.85, 1.15) + rng.normal(0, .08)
        d0 = unit(np.array([math.cos(a), math.sin(a), rng.uniform(.05, .45)]))
        S = SIZE[kind] * size * (.72 + .38 * math.sin(math.pi * min(f * .85 + .1, 1))) * rng.uniform(.84, 1.16) * (.82 if last else 1)
        droop = {'tulip': .42, 'maple': .34, 'beech': .16, 'birch': .30}[kind]
        nt += put_leaf(G, kind, lod, rng, P[i], d0, a * .92 + rng.normal(0, .14), -droop + rng.normal(0, .17), s * -.10 + rng.normal(0, .20), S)
    return G.mesh(name, mats), n, nt


# ───────── 苔の房 ─────────
def moss_tuft(name, seed, mat, n=46, rad=.017, h=.011):
    rng = np.random.default_rng(seed)
    r = rad * np.sqrt(rng.uniform(0, 1, n))
    a = rng.uniform(0, TAU, n)
    B = np.stack([r * np.cos(a), r * np.sin(a), np.zeros(n) - .002], -1)
    out = np.stack([np.cos(a), np.sin(a), np.zeros(n)], -1) * (r / rad)[:, None]
    D = unit(np.array([0, 0, 1.0]) + out * .75 + rng.normal(0, .28, (n, 3)))
    H = h * rng.uniform(.6, 1.35, n) * (1.1 - .45 * r / rad)
    w = rng.uniform(.0011, .0019, n)
    az = rng.uniform(0, TAU, n)
    S = unit(np.cross(D, np.stack([np.cos(az), np.sin(az), np.zeros(n)], -1)))
    K = np.cross(D, S)
    mid = B + D * (H * .55)[:, None] + K * (w * .9)[:, None]
    V = np.stack([B - S * w[:, None] * .6, B + S * w[:, None] * .6, mid + S * w[:, None], B + D * H[:, None] - K * (w * .4)[:, None], mid - S * w[:, None]], 1)
    F = (np.array([(0, 1, 2), (0, 2, 4), (4, 2, 3)])[None] + (np.arange(n) * 5)[:, None, None]).reshape(-1, 3)
    return mesh_data(name, V.reshape(-1, 3), F, mats=[mat], attrs=dict(mh=np.tile([0, 0, .6, 1, .6], n), mr=np.repeat(rng.random(n), 5)))


# ───────── 材質 ─────────
def mat_leaf(name, top, light, dark, under, trans, trans_y, fac=.42, rough=.46, frame=False):
    """蝋質のつやと光の透過をもつ葉。色はすべて ok() で渡す"""
    m, n = material(name)
    ti = n.xyz(n.attr('tint', 'Vector', 'INSTANCER'))
    lq = n.xyz(n.attr('lq', 'Vector'))
    luvv = n.attr('luv', 'Vector')
    luv = n.xyz(luvv)
    rnd = n.new('ShaderNodeObjectInfo').outputs['Random']
    f = n.m('ADD', n.m('MULTIPLY_ADD', ti[0], .26, n.m('MULTIPLY', n.m('SUBTRACT', lq[0], .5), .55)), n.m('MULTIPLY_ADD', n.m('SUBTRACT', rnd, .5), .25, .5), clamp=True)
    g = n.m('ADD', n.m('MULTIPLY_ADD', ti[1], .30, n.m('MULTIPLY', n.m('SUBTRACT', lq[2], .5), .5)), .5, clamp=True)
    c = n.ramp(f, [(.0, dark), (.45, top), (1.0, light)])
    c = n.mix(n.m('MULTIPLY', n.m('SUBTRACT', .5, g, clamp=True), 1.1), c, dark)
    c = n.mix(n.m('MULTIPLY', n.m('SUBTRACT', g, .5, clamp=True), .9), c, light)
    vein = n.rng(luv[2], .0025, .0125 if frame else .02, 1, 0, True)
    ptn = n.noise(luvv, 9.0, 3)
    c = n.mix(n.m('MULTIPLY', n.rng(ptn, .35, .75), .30), c, dark)
    topc = n.mix(n.m('MULTIPLY', vein, .50), c, light)
    undc = n.mix(n.m('MULTIPLY', vein, .40), under, light)
    bf = n.new('ShaderNodeNewGeometry').outputs['Backfacing']
    base = n.mix(bf, topc, undc)
    tr = n.mix(f, trans, trans_y)
    tr = n.mix(n.m('MULTIPLY', vein, .65), tr, dark)             # 脈は光を通しにくい
    nrm = None
    if frame:
        ne = n.voro(luvv, 30.0, 'DISTANCE_TO_EDGE')              # 細かい網目の脈
        net = n.rng(ne, .0, .075, 1, 0, True)
        tr = n.mix(n.m('MULTIPLY', net, .34), tr, dark)
        base = n.mix(n.m('MULTIPLY', net, .12), base, light)
        edge = n.m('MULTIPLY', n.rng(lq[1], .0, .010, 1, 0), n.rng(n.noise(luvv, 5, 2), .52, .66))
        base = n.mix(n.m('MULTIPLY', edge, .7), base, ok(.40, .06, 70, 'leaf_brown_edge'))
        hgt = n.m('ADD', n.m('MULTIPLY', vein, -.9), n.m('ADD', n.m('MULTIPLY', net, -.25), n.m('MULTIPLY', n.noise(luvv, 60, 2), .22)))
        nrm = n.bump(hgt, .45, .0011)
    else:
        nrm = n.bump(n.m('ADD', n.m('MULTIPLY', vein, -.8), n.m('MULTIPLY', n.noise(luvv, 7, 2), 1.2)), .5, .0016)
    ro = n.mixf(bf, n.m('ADD', rough, n.m('MULTIPLY', n.m('SUBTRACT', ptn, .5), .22)), rough + .22)
    p = n('ShaderNodeBsdfPrincipled', Base_Color=base, Roughness=ro, IOR=1.46, Specular_IOR_Level=.36, Normal=nrm)
    t = n('ShaderNodeBsdfTranslucent', Color=tr, Normal=nrm)
    n.out(n.mixsh(fac, p, t))
    return m


def mat_bark(name, deep, slope, ridge, warm, lichen, lich=.5, streak=(26, 5), bump=.9, crust=.5, fibre=.75):
    """樹皮：起伏の高さ bh で溝・壁・稜を塗り分け、細かい割れ・粉状の地衣・苔を重ねる"""
    m, n = material(name)
    P = n.obj()
    a_ = n.new('ShaderNodeAttribute', attribute_name='bk')
    sep = n('ShaderNodeSeparateColor', Color=a_.outputs['Color']).outputs
    bh, moss, film, thin = sep[0], sep[1], sep[2], a_.outputs['Alpha']
    big = n.noise(P, 1.7, 4)
    mid = n.noise(n.vm('MULTIPLY', P, (streak[0], streak[0], streak[1])), 1.0, 5, .62)
    fine = n.noise(n.vm('MULTIPLY', P, (120, 120, 46)), 1.0, 5, .66)
    grit = n.noise(n.vm('MULTIPLY', P, (300, 300, 170)), 1.0, 3, .6)
    ctr = lambda x, k: n.m('MULTIPLY', n.m('SUBTRACT', x, .5), k)
    h = n.m('ADD', bh, n.m('ADD', ctr(mid, .30), ctr(fine, .55)))
    c = n.ramp(h, [(.05, deep), (.42, slope), (.78, ridge)])
    c = n.mix(n.m('MULTIPLY', n.rng(big, .42, .66), .50), c, warm)
    c = n.mix(n.m('MULTIPLY', n.rng(fine, .47, .28), .62), c, deep)
    c = n.mix(n.m('MULTIPLY', n.rng(grit, .50, .72), .28), c, slope)
    fib = n.noise(n.vm('ADD', n.vm('MULTIPLY', P, (streak[0] * 3.2, streak[0] * 3.2, streak[1] * 2.6)), n.vm('SCALE', n.noise(P, 24, 3, col=True), s=.9)), 1.0, 2)
    fib = n.rng(n.m('ABSOLUTE', n.m('SUBTRACT', fib, .5)), .0, .034, 1, 0, True)      # 縦に走る細い割れ目
    fib = n.m('MULTIPLY', fib, n.rng(n.noise(P, 9, 3), .38, .58))
    c = n.mix(n.m('MULTIPLY', fib, fibre), c, deep)
    solid = n.m('SUBTRACT', 1.0, thin)
    # 粉をふいたような白っぽい地衣：稜の角に細かく散る
    cr = n.m('MULTIPLY', n.rng(n.noise(P, 88, 5, .7), .56, .66, 0, 1, True), n.m('MULTIPLY', n.rng(bh, .42, .80), n.rng(n.noise(P, 4.2, 3), .40, .62)))
    c = n.mix(n.m('MULTIPLY', n.m('MULTIPLY', cr, solid), crust), c, ok(.63, .018, 105, 'bark_crust'))
    # 葉状の地衣：不規則な縁の斑
    zone = n.rng(n.noise(P, 2.6, 3), .60 - .10 * lich, .74 - .10 * lich, 0, 1, True)
    sp = n.rng(n.m('ADD', n.noise(P, 21, 5, .68), n.m('MULTIPLY', zone, .13)), .665, .70, 0, 1, True)
    sp = n.m('MULTIPLY', n.m('MULTIPLY', sp, zone), n.m('MULTIPLY', n.rng(bh, .25, .6), solid))
    c = n.mix(n.m('MULTIPLY', sp, .72), c, n.mix(fine, lichen, ok(.50, .035, 150, 'lichen_dark')))
    c = n.mix(n.m('MULTIPLY', thin, .7), c, n.mix(mid, deep, warm))
    # 苔とその手前の薄い緑の膜
    mn = n.noise(P, 46, 4, .65)
    c = n.mix(n.m('MULTIPLY', n.rng(n.m('ADD', film, ctr(n.noise(P, 11, 4), .8)), .15, .75, 0, 1, True), .42), c, ok(.36, .060, 120, 'algae'))
    mcol = n.ramp(n.m('ADD', n.m('MULTIPLY', mn, .55), n.m('MULTIPLY', n.noise(P, 5.0, 3), .45)),
                  [(.32, ok(.24, .052, 138, 'moss_deep')), (.50, ok(.37, .085, 130, 'moss_mid')), (.70, ok(.48, .105, 121, 'moss_tip'))])
    mk = n.rng(n.m('ADD', moss, ctr(mn, .75)), .30, .66, 0, 1, True)
    c = n.mix(mk, c, mcol)
    hgt = n.m('ADD', n.m('MULTIPLY', mid, .40), n.m('ADD', n.m('MULTIPLY', fine, .55), n.m('SUBTRACT', n.m('MULTIPLY', grit, .20), n.m('MULTIPLY', fib, .22 * fibre))))
    b1 = n.bump(n.m('ADD', hgt, n.m('MULTIPLY', sp, .10)), bump, .012)
    b2 = n.bump(n.m('ADD', mn, n.m('MULTIPLY', n.noise(P, 190, 2), .7)), .8, .007)
    nm = n.new('ShaderNodeMix', data_type='VECTOR')
    for i, x in ((0, mk), (4, b1), (5, b2)):
        n.put(nm.inputs[i], x)
    p = n('ShaderNodeBsdfPrincipled', Base_Color=c, Roughness=n.mixf(mk, n.rng(fine, .3, .7, .92, .66), .95), Specular_IOR_Level=.40, Normal=nm.outputs[1],
          Sheen_Weight=n.m('MULTIPLY', mk, .30), Sheen_Roughness=.45, Sheen_Tint=ok(.66, .10, 125, 'moss_sheen'))
    n.out(p)
    return m


def mat_twig(name='NF_Bark_Twig'):
    m, n = material(name)
    c = n.mix(n.xyz(n.attr('lq', 'Vector'))[0], ok(.36, .045, 58, 'twig_a'), ok(.45, .075, 105, 'twig_b'))
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=c, Roughness=.55))
    return m


def mat_tuft(name='NF_Moss_Tuft'):
    m, n = material(name)
    f = n.m('ADD', n.m('MULTIPLY', n.attr('mh'), .62), n.m('ADD', n.m('MULTIPLY', n.attr('mr'), .22), n.m('MULTIPLY', n.new('ShaderNodeObjectInfo').outputs['Random'], .22)))
    c = n.ramp(f, [(.10, ok(.26, .06, 138)), (.55, ok(.36, .080, 128, 'moss_tuft')), (1.0, ok(.46, .088, 120, 'moss_tuft_tip'))])
    p = n('ShaderNodeBsdfPrincipled', Base_Color=c, Roughness=.62)
    n.out(n.mixsh(.38, p, n('ShaderNodeBsdfTranslucent', Color=ok(.48, .092, 121, 'moss_trans'))))
    return m

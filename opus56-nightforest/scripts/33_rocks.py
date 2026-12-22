# 岩：川の丸い岩 ROCK_A..H、プリンセスの平石 STONE_STEP、小石 PEBBLE_A..H → assets/rocks.blend
# 使い方: bl.sh 33_rocks.py [--items=ROCK_A,STONE] [--out=ファイル]
from plantlib import *

ONLY = opt('items')
ONLY = ONLY.split(',') if ONLY else None
reset()
BUILT = []


def want(nm):
    return ONLY is None or any(nm.startswith(k) or k.startswith(nm) for k in ONLY)


def rock_mesh(nm, V, Q, mats, attrs, step=2.0 ** -15):
    """属性 rk=(割れ目までの距離m, 苔, 地肌の帯) を持つ岩メッシュ"""
    V = np.round(V / step) * step
    A = np.stack([np.round(attrs['crk'] * 4096) / 4096, np.round(attrs['moss'] * 64) / 64, np.round(attrs['band'] * 64) / 64], -1)
    me = mesh_data(nm, V, Q, mats=mats, attrs={'rk': A})
    ob = link(bpy.data.objects.new(nm, me), nm)
    BUILT.append(nm)
    return ob


# ───────── 材質 ─────────
def rock_mat(name, a, b, warm, dark, moss=1.0, lichen=.5, step=False, pebble=False, seed=0.0):
    """岩肌：鉱物の粒・風化の濃淡・地衣・割れ目・上向き面の苔・ワールド高さの濡れ帯"""
    m, n = material(name)
    rk = n.xyz(n.attr('rk', 'Vector'))
    crk, mo, band = rk[0], rk[1], rk[2]
    rnd = n.new('ShaderNodeObjectInfo').outputs['Random']
    P = n.vm('ADD', n.obj(), n.comb(seed, n.m('MULTIPLY', rnd, 3.1), 0))
    geo = n.new('ShaderNodeNewGeometry')
    big, med, fin = n.noise(P, 3.2, 5, .6), n.noise(P, 17, 6, .62), n.noise(P, 95, 5, .65)
    grain = n.voro(P, 620 if not pebble else 1500, out='Color')
    gr = n.xyz(grain)[0]
    k = 9.0 if pebble else 1.0
    f = n.m('ADD', n.m('MULTIPLY', n.m('SUBTRACT', med, .5), 1.7), n.m('ADD', .5, n.m('MULTIPLY', n.m('SUBTRACT', fin, .5), .8)), clamp=True)
    if pebble:
        f = n.m('ADD', n.m('MULTIPLY', f, .45), n.m('MULTIPLY', rnd, .55))
    c = n.mix(f, a, b)
    wm = n.rng(n.m('ADD', big, n.m('MULTIPLY', n.m('SUBTRACT', fin, .5), .25)), .46, .62, 0, .80, True)
    if pebble:
        wm = n.m('MULTIPLY', n.rng(n.m('FRACT', n.m('MULTIPLY', rnd, 7.7)), .55, .75), .8)
    c = n.mix(wm, c, warm)
    c = n.mix(n.m('MULTIPLY', band, .55), c, ok(.60, .022, 85, 'rock_vein'))
    c = n.mix(n.rng(gr, .80, .92, 0, .45 if not pebble else .22), c, ok(.66, .018, 80, 'rock_grain_light'))     # 長石の粒
    c = n.mix(n.rng(gr, .16, .08, 0, .55 if not pebble else .28), c, dark)                                       # 黒雲母の粒
    st = n.rng(n.noise(n.vm('MULTIPLY', P, (1, 1, .35)), 6.5, 5, .65), .50, .70, 0, .6, True)
    c = n.mix(st, c, n.mix(.55, c, dark))                                                # 雨だれの染み
    # 地衣：輪郭のはっきりした淡い斑
    if lichen:
        v = n.voro(n.vm('ADD', P, n.vm('MULTIPLY', n.noise(P, 26, 4, col=True), (.045, .045, .045))), 9.5)
        up = n.xyz(geo.outputs['Normal'])[2]
        rs = n.m('MULTIPLY', n.rng(n.noise(P, 2.7, 2), .47, .60, 0, .36), n.rng(up, -.1, .4))
        li = n.m('MULTIPLY', n.rng(n.m('SUBTRACT', v, rs), .02, -.015, 0, 1), n.rng(n.noise(P, 140, 4), .32, .55, .15, 1))
        li = n.m('MULTIPLY', li, lichen)
        c = n.mix(li, c, n.mix(n.noise(P, 60, 3), ok(.60, .030, 140, 'lichen_a'), ok(.67, .045, 108, 'lichen_b')))
    # 割れ目：距離場から細い線を引く
    cd = n.m('ADD', crk, n.m('MULTIPLY', n.m('SUBTRACT', fin, .5), .004))
    line = n.rng(cd, .0004, .0030, 1, 0, True)
    halo = n.rng(cd, .0, .016, .45, 0, True)
    c = n.mix(n.m('MAXIMUM', n.m('MULTIPLY', line, .85), halo), c, ok(.24, .025, 60, 'rock_crack'))
    # 濡れ帯
    wet, under = wet_nodes(n)
    # 苔（上向き面をノイズで崩す）
    ms = n.m('ADD', mo, n.m('MULTIPLY', n.m('SUBTRACT', n.noise(P, 48, 5, .65), .5), .85))
    ms = n.rng(ms, .34, .56, 0, 1, True)
    ms = n.m('MULTIPLY', n.m('MULTIPLY', ms, moss), n.m('SUBTRACT', 1.0, n.m('MULTIPLY', wet, .85)), clamp=True)
    mc = n.mix(n.noise(P, 150, 4), ok(.22, .038, 98, 'rock_moss_dark'), ok(.33, .065, 114, 'rock_moss'))
    c = n.mix(ms, c, mc)
    # 水の下はうっすら藻の色
    c = n.mix(n.m('MULTIPLY', under, .30), c, ok(.34, .045, 110, 'algae'))
    dk = n.mixf(wet, 1.0, n.mixf(under, .60, .78))
    c = n.mix(1.0, c, n.comb(dk, dk, dk), 'MULTIPLY')
    ro = n.m('ADD', .62 if not pebble else .50, n.m('ADD', n.m('MULTIPLY', n.m('SUBTRACT', med, .5), .35), n.m('MULTIPLY', n.m('SUBTRACT', gr, .5), .12)))
    ro = n.mixf(ms, ro, .92)
    wr = n.mixf(under, n.rng(fin, .3, .7, .15, .25), .55)
    ro = n.mixf(n.m('MULTIPLY', wet, n.m('SUBTRACT', 1.0, n.m('MULTIPLY', ms, .6))), ro, wr)
    # 起伏：粒＋小穴＋割れ目。濡れた所は水膜でなめらか
    pit = n.rng(n.voro(P, 170), .05, .30, 0, 1, True)
    hh = n.m('ADD', n.m('MULTIPLY', n.noise(P, 210, 6, .7), .55), n.m('ADD', n.m('MULTIPLY', fin, .8), n.m('MULTIPLY', pit, .22)))
    hh = n.m('SUBTRACT', hh, n.m('MULTIPLY', line, 1.2))
    hh = n.m('ADD', hh, n.m('MULTIPLY', ms, n.m('MULTIPLY', n.noise(P, 420, 3), 1.6)))
    bs = n.mixf(wet, .62 if not pebble else .35, .28 if not pebble else .15)
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=c, Roughness=n.m('MAXIMUM', ro, .13), IOR=1.5, Diffuse_Roughness=.5, Normal=n.bump(hh, bs, .0022 if not pebble else .0007),
            Coat_Weight=n.m('MULTIPLY', wet, n.m('MULTIPLY', n.m('SUBTRACT', 1.0, under), .5)), Coat_Roughness=.10, Coat_IOR=1.33))
    return m


# ───────── 形 ─────────
def crack_field(P, planes, seed):
    """ゆがんだ平面との交線を割れ目とする。戻り値：最も近い割れ目までの距離と深さの重み"""
    d, w = np.full(len(P), 1.0), np.zeros(len(P))
    for k, (nn, off, wob, ln) in enumerate(planes):
        nn = np.asarray(nn, float); nn /= np.linalg.norm(nn)
        q = P @ nn - off + wob * fbm(P * 2.3 / max(wob * 18, .5) + 11 * k, 4, seed + k) + wob * .25 * vnoise(P * 30, seed + 40 + k)
        fade = smooth(-.15, .25, vnoise(P * ln + 5 * k, seed + 80 + k))       # 途中で消える
        dd = np.abs(q) + (1 - fade) * .05
        w = np.where(dd < d, fade, w)
        d = np.minimum(d, dd)
    return d, w


def boulder(rng, S, n, facets=13, p=9.0, chips=16, seed=0, strata=0.0, cracks=2):
    """川で丸まった岩：ランダムな面で切った多面体を p 乗和でなめらかにつなぎ、欠け・層・割れ目・小さな凹凸を足す"""
    D, Q = sphere_dirs(n)
    S = np.asarray(S, float)
    k = np.arange(facets) + .5                                  # ほぼ均等な面の向き＋ばらつき
    ph = np.arccos(1 - 2 * k / facets)
    th = np.pi * (1 + 5 ** .5) * k
    A = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], -1) + rng.normal(0, .24, (facets, 3))
    A /= np.linalg.norm(A, axis=1, keepdims=True)
    H = rng.uniform(.80, 1.06, facets)
    X = D @ A.T
    r = (np.maximum(X / H, 1e-4) ** p).sum(1) ** (-1 / p)
    r = r * (1 + .055 * fbm(D * 1.1 + seed * 3.1, 2, seed))
    V = D * r[:, None]
    # 角の欠け：表面をわずかに削る小さな平面
    for c in range(chips):
        a = rng.normal(0, 1, 3); a /= np.linalg.norm(a)
        h = (V @ a).max() * rng.uniform(.930, .985)
        q = V @ a - h
        soft = .012
        cut = soft * np.logaddexp(0, q / soft)
        V -= cut[:, None] * a * .93
    V = V * S / 2
    L = float(S.mean())
    N = vnormals(V, Q)
    # うねり→へこみ→ざらつき
    e = .012 * L * fbm(V / L * 3.1 + seed, 4, seed + 1, gain=.48)
    den = np.clip(-fbm(V / L * 5.5 + seed * 2, 2, seed + 2) - .25, 0, 1)
    e -= .030 * L * den ** 1.5
    if strata:                                                   # 堆積の層：硬さの違いで段になる
        ax = np.array([.18, .10, 1.0]); ax /= np.linalg.norm(ax)
        t = (V @ ax) / L * strata + .35 * fbm(V / L * 1.6, 3, seed + 3)
        e += .011 * L * (smooth(.0, .30, np.abs((t % 1.0) - .5) * 2) - .6) * (.5 + .5 * vnoise(np.stack([np.floor(t) * 3.3, 0 * t, 0 * t], -1), seed + 4))
        band = smooth(.55, .95, vnoise(np.stack([t * 1.7, 0 * t, 0 * t], -1), seed + 5) * .5 + .5)
    else:
        t = (V @ np.array([.5, .3, .8])) / L * 3.0 + .30 * fbm(V / L * 2, 3, seed + 6)
        band = smooth(.030, .010, np.abs((t % 1.0) - .5)) * smooth(-.1, .3, vnoise(V / L * 1.4, seed + 7))
    f1, e21, idc = worley(V / L * 9 + .5 * fbm(V / L * 4, 2, seed + 9)[:, None], seed + 8)
    e += .0040 * L * (idc - .5) * smooth(0, .25, e21) * smooth(-.1, .5, vnoise(V / L * 2.2, seed + 10))     # 剥がれた浅い面
    e += .0018 * fbm(V * 46, 4, seed + 11, gain=.6) + .0009 * fbm(V * 170, 2, seed + 12)
    pl = []
    for c in range(cracks):
        a = rng.normal(0, 1, 3) * [1, 1, .45]
        pl.append((a, rng.uniform(-.16, .16) * L, rng.uniform(.025, .05) * L, 3.2 / L))
    d, w = crack_field(V, pl, seed + 13) if cracks else (np.ones(len(V)), np.zeros(len(V)))
    e -= (.010 * L * np.exp(-(d / (.011 * L)) ** 2) + .009 * L ** .5 * np.exp(-(d / (.0045 + .002 * L)) ** 1.5)) * w
    V = V + N * e[:, None]
    return V, Q, d, band


def moss_weight(V, N, L, seed, lo=.45, amt=.6, water=.055):
    """上向き・くぼみ・ノイズで決まる苔の厚さ 0-1。水際には付けない"""
    m = N[:, 2] + amt * fbm(V / L * 2.6 + 9, 4, seed) * .9 - .10
    return smooth(lo, lo + .42, m) * smooth(water, water + .05, V[:, 2] + .02 * vnoise(V * 14, seed + 1))


if want('ROCK'):
    COOL = rock_mat('NF_Rock', ok(.35, .014, 252, 'rock_dark'), ok(.51, .015, 240, 'rock'), ok(.50, .040, 66, 'rock_warm'), ok(.26, .022, 262, 'rock_mica'))
    WARM = rock_mat('NF_RockWarm', ok(.38, .024, 60, 'rock_brown_dark'), ok(.53, .032, 72, 'rock_brown'), ok(.46, .018, 250), ok(.27, .024, 48), seed=4.2)
    SRC = moss_source()
    #      寸法(m)             網目  材質  埋める割合 苔の量 層 割れ目 面数 丸み
    SPEC = {'ROCK_A': ((1.02, .84, .66), 150, COOL, .36, .48, 0, 2, 13, 8.5), 'ROCK_B': ((.86, .62, .54), 140, WARM, .38, .42, 4.5, 2, 12, 9.0),
            'ROCK_C': ((.66, .58, .40), 118, COOL, .34, .55, 0, 1, 11, 8.0), 'ROCK_D': ((.74, .44, .34), 116, COOL, .36, .28, 5.0, 2, 12, 9.5),
            'ROCK_E': ((.46, .38, .32), 96, WARM, .36, .55, 0, 1, 12, 8.0), 'ROCK_F': ((.40, .30, .20), 88, COOL, .36, .30, 0, 1, 11, 7.5),
            'ROCK_G': ((.30, .24, .17), 80, WARM, .36, .0, 0, 1, 12, 7.0), 'ROCK_H': ((.23, .19, .14), 70, COOL, .36, .0, 0, 0, 11, 7.0)}
    for i, (nm, (S, n_, mt, bury, mo, st, cr, fc, pw)) in enumerate(SPEC.items()):
        if not (ONLY is None or nm in ONLY or 'ROCK' in ONLY):
            continue
        rng = np.random.default_rng(3300 + i)
        sd = 100 + 20 * i
        V, Q, d, band = boulder(rng, S, n_, fc, pw, seed=sd, strata=st, cracks=cr)
        V = V @ (rotz(rng.uniform(0, TAU)) @ rotx(rng.normal(0, .10))).T
        lo, hi = V[:, 2].min(), V[:, 2].max()
        V[:, 2] -= lo + (hi - lo) * bury                          # 高さの 35% 前後を地面の下へ
        N = vnormals(V, Q)
        L = float(np.mean(S))
        W = moss_weight(V, N, L, sd + 15, .72 - .55 * mo) * (mo > 0)
        thick = W * (.0045 + .010 * L * (.5 + .5 * fbm(V / L * 7, 3, sd + 16)))
        V2 = V + N * thick[:, None] * .8
        rock_mesh(nm, V2, Q, [mt], dict(crk=np.minimum(d + W * .03, .06), moss=W, band=band))
        if mo > 0:
            scatter_on(nm + '_moss', V2, vnormals(V2, Q), np.clip(W - .30, 0, 1), .0098, rng, SRC, 6, nm, (.65, 1.20), .35, .0018)

if want('PEBBLE'):
    PM = rock_mat('NF_Pebble', ok(.36, .020, 252, 'pebble_dark'), ok(.62, .018, 235, 'pebble_light'), ok(.52, .052, 58, 'pebble_warm'), ok(.28, .02, 262), moss=0.0, lichen=0, pebble=True, seed=9.0)
    for i, S in enumerate(((.100, .078, .046), (.082, .064, .050), (.070, .046, .032), (.058, .052, .030), (.047, .034, .026), (.038, .031, .018), (.029, .022, .017), (.021, .017, .012))):
        nm = f'PEBBLE_{"ABCDEFGH"[i]}'
        rng = np.random.default_rng(3340 + i)
        n_ = 30 if i < 4 else 20
        D, Q = sphere_dirs(n_)
        k = np.arange(9) + .5
        ph, th = np.arccos(1 - 2 * k / 9), np.pi * (1 + 5 ** .5) * k
        A = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], -1) + rng.normal(0, .3, (9, 3))
        A /= np.linalg.norm(A, axis=1, keepdims=True)
        r = (np.maximum(D @ A.T / rng.uniform(.88, 1.06, 9), 1e-4) ** 3.0).sum(1) ** (-1 / 3.0)
        r /= r.mean()
        V = D * r[:, None] * np.array(S) / 2
        L = float(np.mean(S))
        V += vnormals(V, Q) * (.020 * L * fbm(V / L * 2.6 + i, 3, 400 + i) - .02 * L * np.clip(-fbm(V / L * 5 + i, 2, 410 + i) - .35, 0, 1))[:, None]
        t = V @ np.array([.4, .8, .45]) / L * 2.0 + .25 * fbm(V / L * 2, 2, 420 + i)
        band = smooth(.055, .02, np.abs(((t + .5) % 1.0) - .5)) * (i in (1, 2, 5))
        V[:, 2] -= V[:, 2].min() + S[2] * .22
        rock_mesh(nm, V, Q, [PM], dict(crk=np.full(len(V), .06), moss=np.zeros(len(V)), band=band), 2.0 ** -17)

# ───────── 平石 ─────────
if want('STONE_STEP'):
    rng = np.random.default_rng(3360)
    SM = rock_mat('NF_StoneStep', ok(.38, .011, 245, 'step_dark'), ok(.54, .010, 210, 'step_light'), ok(.51, .028, 72, 'step_warm'), ok(.28, .020, 260), lichen=.55, step=True, seed=2.0)
    na, nb, ns = 470, 380, 96                                    # 上面の格子と側面の段数
    a, b = np.meshgrid(np.linspace(-1, 1, na), np.linspace(-1, 1, nb), indexing='ij')
    x, y = a * np.sqrt(1 - b * b / 2), b * np.sqrt(1 - a * a / 2)      # 正方形→円
    # 外周を一周する番号
    per = np.concatenate([np.arange(na - 1) * nb, (na - 1) * nb + np.arange(nb - 1), np.arange(na - 1, 0, -1) * nb + nb - 1, np.arange(nb - 1, 0, -1)])
    pa = np.arctan2(y.ravel()[per], x.ravel()[per])

    def outline(t):
        """不規則な輪郭：欠けた角のある多角形をゆるく丸める"""
        P = np.array([(1.01, .02), (.97, .40), (.74, .69), (.30, .82), (.02, .74), (-.36, .81), (-.80, .60), (-.90, .31), (-1.01, .06), (-.93, -.40), (-.62, -.60), (-.42, -.79), (.14, -.81), (.44, -.68), (.79, -.62), (.90, -.28)])
        P = smooth_poly(P, 24, 30)
        r = ray_outline(P, np.asarray(t).ravel()).reshape(np.shape(t))
        c = np.stack([np.cos(t), np.sin(t), 0 * t], -1)
        return r * (1 + .020 * fbm(c * 2.6, 4, 501) + .010 * vnoise(c * 11, 502))
    R = outline(np.arctan2(y, x))
    q = np.hypot(x, y)
    E = .075                                                     # 縁の丸み
    s = np.concatenate([np.zeros(1), np.cumsum(np.linspace(1, 1, ns))]) / ns

    def prof(t, u):
        """上面の端(t=0)から側面の下(t=1)へ：外への張り出しと高さ"""
        ang = np.clip(t / .20, 0, 1) * np.pi / 2
        o = np.where(t < .20, E * np.sin(ang), E - .10 * smooth(.35, 1.0, t))
        z = np.where(t < .20, -E * .62 * (1 - np.cos(ang)), -E * .62 - (t - .20) / .80 * (.45 - E * .62))
        return o, z
    top = np.stack([x * (R - E), y * (R - E), 0 * x], -1).reshape(-1, 3)
    rr, ca, sa = R.ravel()[per], np.cos(pa), np.sin(pa)
    rows = []
    for t in s[1:]:
        o, z = prof(t, 0)
        rows.append(np.stack([(rr - E + o) * ca, (rr - E + o) * sa, np.full(len(per), z)], -1))
    V = np.concatenate([top] + rows)
    nt_ = len(per)
    base = len(top)
    F = [grid_faces(na, nb)]
    i0 = per
    j = np.arange(nt_); j2 = (j + 1) % nt_
    prev = i0
    for k in range(ns):
        cur = base + k * nt_ + j
        F.append(np.stack([prev[j], cur[j], cur[j2], prev[j2]], -1))
        prev = cur
    F = np.concatenate(F)
    N = vnormals(V, F)
    if N[na // 2 * nb + nb // 2, 2] < 0:
        F = F[:, ::-1]; N = -N
    if (N[base + 40 * nt_:base + 50 * nt_, 0] * V[base + 40 * nt_:base + 50 * nt_, 0]).mean() < 0:
        k0 = (na - 1) * (nb - 1)
        F[k0:] = F[k0:, ::-1]; N = vnormals(V, F)
    rq = np.concatenate([q.ravel(), np.ones(len(V) - base)])     # 0=中央, 1=縁
    side = np.concatenate([np.zeros(base), np.repeat(s[1:], nt_)])
    hr = np.hypot(V[:, 0], V[:, 1])
    rim = smooth(.86, 1.0, rq) * smooth(.735, .80, hr)            # 中央 1.5m には縁の荒れを入れない
    P2 = V * [1, 1, 1]
    # 上面：ゆるい皿＋劈開の浅い段＋ざらつき。中央 1.5m は合計 1.5cm 未満
    e = (.0013 + .009 * rim) * fbm(P2 * 1.5 + 3, 4, 511)
    lay = fbm(P2 * [1.7, 1.7, 6] + 8, 4, 512)
    stepf = lay * 3.2
    e += (.0008 + .0034 * rim) * (np.floor(stepf) + smooth(.38, .62, stepf % 1.0)) / 1.6 * (1 - .4 * (side > .2))
    f1, e21, idc = worley(P2 * 6.5 + .5 * fbm(P2 * 3, 2, 514)[:, None], 513)
    e += .0011 * (idc - .5) * smooth(0, .2, e21)
    e += .0009 * fbm(P2 * 42, 4, 515, gain=.6) + .00045 * fbm(P2 * 160, 2, 516)
    # 側面：水平の層と欠け
    sd_ = smooth(.10, .35, side)
    cv = np.stack([fbm(P2 * 2.2 + 3 * k, 3, 560 + k) for k in range(3)], -1)
    g1, h1, i1 = worley(P2 * [3.4, 3.4, 5.5] + cv * .7, 561)              # 大きく割れた塊
    g2, h2, i2 = worley(P2 * [8.5, 8.5, 15] + cv * 1.1, 562)              # 小さな欠け
    tl = P2[:, 2] * 8.5 + 1.1 * fbm(P2 * 1.3, 4, 517)                     # 層は所々にだけ見える
    e += sd_ * (.050 * (i1 - .5) * smooth(0, .22, h1) + .016 * (i2 - .5) * smooth(0, .20, h2) - .010 * (1 - smooth(0, .12, h1)))
    e += sd_ * (.010 * (smooth(.0, .22, np.abs((tl % 1.0) - .5) * 2) - .7) * smooth(-.1, .5, vnoise(P2 * [2.2, 2.2, 4], 518)) + .026 * fbm(P2 * 3.0, 5, 519))
    chip = np.clip(fbm(P2 * 4.2 + 4, 3, 520) - .28, 0, 1)
    e -= rim * (1 - sd_ * .5) * .055 * chip
    pl = [((.55, 1.0, .05), .30, .10, 1.5), ((1.0, -.35, .1), -.42, .11, 1.7), ((.2, 1.0, 0), -.47, .07, 2.4), ((1.0, .5, 0), .60, .07, 2.2)]
    d, w = crack_field(P2, pl, 530)
    e -= (.0012 * np.exp(-(d / .010) ** 2) + .0030 * np.exp(-(d / .0040) ** 1.5)) * w
    V = V + N * e[:, None]
    N = vnormals(V, F)
    c_ = (np.hypot(V[:base, 0], V[:base, 1]) < .75)
    for r_ in (.3, .5, .65, .72, .75):
        z_ = V[:base][np.hypot(V[:base, 0], V[:base, 1]) < r_][:, 2]
        print('  r<%.2f range %.1f mm' % (r_, 1000 * (z_.max() - z_.min())))
    # 中央の平均を z=0 に合わせる
    V[:, 2] -= np.median(V[:base][c_][:, 2])
    zc = V[:base][c_][:, 2]
    print('STONE top centre 1.5m: min %.4f max %.4f range %.2f mm' % (zc.min(), zc.max(), 1000 * (zc.max() - zc.min())))
    # 苔：縁だけ。中央には付けない
    an = np.arctan2(V[:, 1], V[:, 0])
    pat = fbm(np.stack([np.cos(an) * 1.9, np.sin(an) * 1.9, rq * 1.6], -1) + 2, 3, 541) + .45 * fbm(P2 * 7, 3, 542)
    W = smooth(.10, .55, pat + 1.5 * (rq - .90) - .10) * smooth(.80, .93, rq + .05 * vnoise(P2 * 6, 543)) * smooth(.15, .55, N[:, 2]) * smooth(.74, .78, np.hypot(V[:, 0], V[:, 1]))
    W *= 1 - smooth(-.02, -.05, V[:, 2])
    V2 = V + N * (W * (.007 + .007 * fbm(P2 * 15, 3, 544)))[:, None]
    t = V @ np.array([.55, .80, .20]) * 2.4 + .35 * fbm(P2 * 1.7, 4, 545)
    band = smooth(.022, .006, np.abs((t % 1.0) - .5)) * smooth(.05, .35, vnoise(P2 * 1.9, 546))
    rock_mesh('STONE_STEP', V2, F, [SM], dict(crk=np.minimum(d + (1 - w) * .02 + W * .03, .06), moss=W, band=band))
    scatter_on('STONE_STEP_moss', V2, vnormals(V2, F), np.clip(W - .28, 0, 1), .0086, rng, moss_source(), 6, 'STONE_STEP', (.55, 1.10), .45, .0018)

info = report(BUILT)
print('materials', sorted(m.name for m in bpy.data.materials))
if ONLY is None:
    json.dump(info, open(os.path.join(TMP, 'plants', 'rocks_report.json'), 'w'), indent=1)
save(opt('out') or (os.path.join(ASSETS, 'rocks.blend') if ONLY is None else os.path.join(TMP, 'plants', 'part_rocks.blend')))

# 下草と水草：シダ・草・アヤメ・小花・ツタ・きのこ・苔・落ち葉・倒木・スイレン → assets/plants.blend
# 使い方: bl.sh 32_plants.py [--items=FERN,GRASS] [--out=ファイル]   items を絞ると tmp/plants/part.blend へ書く
from plantlib import *

ONLY = opt('items')
ONLY = ONLY.split(',') if ONLY else None
reset()
BUILT = []


def want(nm):
    return ONLY is None or any(nm.startswith(k) for k in ONLY)


def emit(nm, geo, mats, to=None, **kw):
    """1個のメッシュを品目コレクションに置く"""
    ob = link(bpy.data.objects.new(nm, geo.mesh(nm, mats, **kw)), to or nm)
    if to is None and nm not in BUILT:
        BUILT.append(nm)
    return ob


# ═════════ シダ ═════════
def pinna_sword(rng, L, side, q):
    """クリスマスファーン型の羽片：鎌形、付け根の耳、細かい鋸歯。x=長さ方向、+y=葉先側"""
    L = max(L, .004)
    teeth = max(4, int(L / .0030))
    st = max(9, min(teeth * 3, 36))
    x = np.linspace(0, 1, st + 1)
    W = L * rng.uniform(.108, .124) + .0008
    prof = smooth(-.04, .10, x) * (1 - x ** 3.2) ** .75
    tooth = 1 + .10 * ((x * teeth) % 1.0 - .5) * (x > .08)
    ear = 1 + 1.05 * np.exp(-((x - .085) / .055) ** 2)
    wl, wr = W * prof * tooth * ear, W * prof * tooth * (1 - .25 * np.exp(-((x - .03) / .06) ** 2))
    cup = rng.uniform(.10, .30)
    g = strip(x * L, wl + 1e-5, wr + 1e-5, z=lambda u, v, y: -cup * np.abs(y) * np.abs(v) + .0010 * np.sin(u * 19 + v * 2.0) * np.abs(v) ** 2, shear=.18)
    s = rng.uniform(.10, .30)
    d = rng.uniform(.25, .75)
    return g.bend(L, lambda t: .16 - d * t ** 1.4, lambda t: (s + .05) * t ** 1.5, rng.normal(0, .10), n=16)


def pinna_lobed(rng, L, side, q):
    """ゼンマイ・クサソテツ型の羽片：深く裂けた丸い裂片"""
    L = max(L, .005)
    nl = int(np.clip(L / .0052, 3, 17))
    ph = np.array([0, .10, .36, .68, .91])
    x = np.concatenate([(k + ph) for k in range(nl)] + [[nl]]) / nl
    f = (x * nl) % 1.0
    lob = np.clip(1 - np.abs(2 * f - 1) ** 2.8, 0, 1) ** (1 / 2.4)
    lob[-1] = 0
    W = min(L * .17 + .0016, .0125) * rng.uniform(.92, 1.08)
    env = (.72 + .28 * smooth(0, .15, x)) * (1 - x ** 2.4) ** .8
    keep = .30 + .55 * x ** 2
    jag = 1 + .07 * np.repeat(rng.normal(0, 1, nl + 1), 5)[:len(x)]
    w = W * env * (keep + (1 - keep) * lob) * jag
    cup = rng.uniform(.08, .22)
    g = strip(x * L, w + 1e-5, w * rng.uniform(.93, 1.05) + 1e-5, cols=(-1, -.55, 0, .55, 1), shear=.30 * (1 - x ** 4),
              z=lambda u, v, y: -cup * np.abs(y) * np.abs(v) - .0011 * (2 * np.broadcast_to(f[:, None], y.shape) - 1) ** 2 * np.abs(v))
    d = rng.uniform(.25, .7)
    return g.bend(L, lambda t: .20 - d * t ** 1.5, lambda t: .22 * t ** 1.8, rng.normal(0, .12), n=18)


_pin = {}


def pinnule(rng, k):
    """レース状のシダの小羽片（長さ1の平らな型、丸い浅い裂片つき）"""
    if k not in _pin:
        nl = 4
        ph = np.array([0, .28, .72])
        x = np.concatenate([(i + ph) for i in range(nl)] + [[nl]]) / nl
        f = (x * nl) % 1.0
        lob = np.clip(1 - np.abs(2 * f - 1) ** 2.4, 0, 1) ** .5
        lob[-1] = 0
        env = (.62 + .38 * smooth(0, .18, x)) * (1 - x ** 2.6) ** .7
        kp = .50 + .4 * x
        w = .235 * env * (kp + (1 - kp) * lob) * (1 + .05 * np.repeat(rng.normal(0, 1, nl + 1), 3)[:len(x)])
        c = rng.uniform(.15, .4)
        g = strip(x, w + .002, w + .002, cols=(-1, 0, 1), shear=.35 * (1 - x ** 4),
                  z=lambda u, v, y: -c * np.abs(y) - .035 * (2 * np.broadcast_to(f[:, None], y.shape) - 1) ** 2 * np.abs(v))
        d = rng.uniform(.2, .7)
        _pin[k] = g.bend(1.0, lambda t: .15 - d * t ** 1.4, .16, rng.normal(0, .1), n=12)
    return _pin[k]


def pinna_lace(rng, L, side, q):
    """2回羽状の羽片：小羽片を左右に並べ、軸ごと曲げる"""
    L = max(L, .006)
    n = int(np.clip(L / .0056, 3, 17))
    g = Geo()
    for i in range(n):
        t = (i + .35) / n
        ln = min(L * .245, .021) * (1 - t ** 1.7) ** .85 * (.86 + .14 * smooth(0, .15, t)) + .0008
        for sd in (1, -1):
            a = .30 + .25 * t + rng.normal(0, .05)
            up = rng.normal(.05, .06)
            D = np.array([math.sin(a), sd * math.cos(a), up])
            D /= np.linalg.norm(D)
            Z = np.array([0, 0, 1.0]) - D * D[2]
            Z /= np.linalg.norm(Z)
            E = -sd * np.cross(Z, D)
            k = ln * rng.uniform(.93, 1.07) * (1.12 if (i == 0 and sd == -1) else 1)
            g.merge(pinnule(rng, int(rng.integers(0, 10))), np.stack([D, E, Z], 1) * k, [L * (t + (.012 if sd > 0 else 0)), 0, 0], flip=sd > 0)
    x = np.linspace(0, 1, 9)
    g.merge(strip(x * L, .00055 * (1 - x) + .00015, cols=(-1, 0, 1), z=lambda u, v, y: .0005 - np.abs(y) * .6 + 0 * u))
    d = rng.uniform(.25, .75)
    return g.bend(L, lambda t: .22 - d * t ** 1.5, lambda t: .20 * t ** 1.6, rng.normal(0, .12), n=20)


def frond(rng, L, kind, pitch0, droop, stipe=.22, pairs=28, Lp=.045, age=0.0, tint=.5, sway=.15, curlp=1.0, bare=0.0):
    """1枚の葉：中軸に羽片を並べて平らに作り、中軸ごと弧に曲げる"""
    fn, lenf, angf = {
        'sword': (pinna_sword, lambda q: (.70 + .30 * smooth(0, .22, q)) * (1 - q ** 1.9) ** .85, lambda q: .10 + .50 * q ** 1.5),
        'lobed': (pinna_lobed, lambda q: (.42 + .58 * smooth(-.05, .42, q)) * (1 - q ** 2.6) ** .95, lambda q: .12 + .62 * q ** 1.6),
        'lace': (pinna_lace, lambda q: (.86 + .14 * smooth(0, .12, q)) * (1 - q ** 1.35) ** .92, lambda q: .10 + .55 * q ** 1.4)}[kind]
    g = Geo()
    sL, bL = L * stipe, L * (1 - stipe)
    e = .82 if kind != 'sword' else .88                      # 先へ行くほど間隔が詰まる
    q = 1 - (1 - np.linspace(0, 1, pairs) * .985) ** (1 / e) if e != 1 else np.linspace(0, .985, pairs)
    q = np.linspace(0, .985, pairs) ** e
    for k, qk in enumerate(q):
        for sd in (1, -1):
            if rng.random() < bare * (1 - .5 * qk):
                continue
            ln = Lp * max(float(lenf(qk)), .03) * rng.normal(1, .045)
            a = float(angf(qk)) + rng.normal(0, .045)
            lift = rng.normal(.16, .06) - .10 * qk
            p = fn(rng, ln, sd, qk)
            if age > .3:
                p.bend(ln, lambda t: -curlp * rng.uniform(.4, 1.5) * t, rng.normal(0, .3), rng.normal(0, .5) * curlp, n=12)
            D = np.array([math.sin(a) * math.cos(lift), sd * math.cos(a) * math.cos(lift), math.sin(lift)])
            Z = np.array([0, 0, 1.0]) - D * D[2]
            Z /= np.linalg.norm(Z)
            tw = rng.normal(0, .10)
            E = -sd * np.cross(Z, D)
            Z, E = Z * math.cos(tw) + E * math.sin(tw), E * math.cos(tw) - Z * math.sin(tw)
            x0 = sL + bL * (qk + (.35 / pairs if sd > 0 else 0) * (1 - qk))
            g.merge(p, np.stack([D, E, Z], 1), [x0, sd * .0006, .0004], flip=sd > 0, tint=np.clip(tint + rng.normal(0, .10), 0, 1),
                    age=np.clip(age + (rng.normal(.05, .16) if age > .1 else (rng.uniform(.06, .16) * (rng.random() < .010))), 0, 1))
    s = np.linspace(0, 1, 30)
    R = L * (.0040 * (1 - s) ** .8 + .0009)
    g.merge(rod(np.stack([s * L, 0 * s, -R * .4], -1), R, 6, tint=tint, age=np.clip(age * .8, 0, 1), mat=1))
    for i in range(46 if kind != 'lobed' else 14):          # 葉柄の鱗片
        t = rng.beta(1, 2.4) * stipe * 1.25
        ln = rng.uniform(.004, .009) * L / .6
        a = rng.uniform(0, TAU)
        D = np.array([rng.uniform(.5, 1.2), math.cos(a) * .8, math.sin(a) * .8])
        D /= np.linalg.norm(D)
        E = np.cross([0, 0, 1.0], D)
        E /= np.linalg.norm(E)
        xx = np.linspace(0, 1, 5)
        g.merge(strip(xx * ln, ln * .16 * (1 - xx) ** .6 + 1e-5, cols=(-1, 0, 1), z=lambda u, v, y: .3 * np.abs(y) - ln * .3 * u * u, mat=2, tint=rng.random()),
                np.stack([D, E, np.cross(D, E)], 1), [t * L, math.cos(a) * R[0] * .8, math.sin(a) * R[0] * .8])
    y1, tw = rng.normal(0, sway), rng.normal(0, .22)
    return g.bend(L, lambda t: pitch0 - droop * smooth(-.15, 1.15, t) ** 1.15 * (1 + .18 * t), lambda t: y1 * t ** 1.6, lambda t: tw * t + .05 * np.sin(t * 7), n=64)


def fiddlehead(rng, H, r0=.0030, R=.013):
    """ぜんまい：茎の先が渦を巻く"""
    n1, n2 = 26, 74
    t = np.linspace(0, 1, n1)
    lean = rng.uniform(.1, .25)
    stem = np.stack([lean * H * t ** 2 * .5, 0 * t, H * t], -1)
    d0 = math.atan2(1.0, lean)
    th = np.linspace(0, 2.35 * TAU, n2)[1:]
    rr = R * np.exp(-th * .155)
    ang = d0 - th                                          # 右回りに巻く
    ds = rr * np.diff(np.concatenate([[0], th]))
    P2 = stem[-1] + np.cumsum(np.stack([np.cos(ang) * ds, 0 * ds, np.sin(ang) * ds], -1), 0)
    P = np.concatenate([stem, P2])
    s = np.linspace(0, 1, len(P))
    rad_ = r0 * np.concatenate([np.linspace(1.15, .95, n1), .95 * (rr / R) ** .72])
    P[n1:, 1] += .0016 * np.sin(np.linspace(0, 2, len(P2)))
    g = rod(P, rad_, 9, mat=1, tint=.75)
    T, N, B = frames(P, (0, 1, 0))
    for k in range(n1 - 5, len(P) - 3):                      # 巻いた内側に畳まれた羽片
        for sd in (1, -1):
            if rng.random() < .12:
                continue
            r = rad_[k]
            i_ = np.array([-T[k][2], 0, T[k][0]]) * -1
            D = i_ * .75 + np.array([0, sd * 1.0, 0]) + T[k] * .35
            D /= np.linalg.norm(D)
            ln = r * rng.uniform(1.7, 2.5)
            E = T[k] - D * (T[k] @ D)
            E /= np.linalg.norm(E)
            xx = np.linspace(0, 1, 6)
            b = strip(xx * ln, ln * .36 * np.sin(np.pi * np.clip(xx * .9 + .1, 0, 1)) ** .7 + 1e-5, cols=(-1, 0, 1), z=lambda u, v, y: -.5 * np.abs(y), tint=rng.uniform(.6, 1))
            b.bend(ln, lambda t: -2.2 * t, n=10)
            g.merge(b, np.stack([D, E, np.cross(D, E)], 1), P[k] + D * r * .55)
    for i in range(60):                                      # 茶色の綿毛状の鱗片
        k = int(rng.integers(0, len(P) - 6))
        a = rng.uniform(0, TAU)
        out = N[k] * math.cos(a) + B[k] * math.sin(a)
        D = out * .7 + T[k] * rng.uniform(.3, 1)
        D /= np.linalg.norm(D)
        E = np.cross(D, out + .01)
        E /= np.linalg.norm(E)
        ln = rng.uniform(.003, .006)
        xx = np.linspace(0, 1, 4)
        g.merge(strip(xx * ln, ln * .13 * (1 - xx) + 1e-5, cols=(-1, 0, 1), mat=2, tint=rng.random()), np.stack([D, E, np.cross(D, E)], 1), P[k] + out * rad_[k] * .9)
    return g


def fern_crown(rng, r):
    """株元：古い葉柄の切り株が集まった塊"""
    g = Geo()
    for i in range(34):
        a, q = rng.uniform(0, TAU), rng.uniform(0, 1) ** .6
        b = np.array([math.cos(a), math.sin(a), 0]) * r * q
        h = rng.uniform(.010, .034) * (1.2 - .5 * q)
        P = b + np.linspace(0, 1, 5)[:, None] * (np.array([math.cos(a) * q * .9, math.sin(a) * q * .9, 1.0]) * h) - [0, 0, .008]
        g.merge(rod(P, rng.uniform(.002, .0036) * np.linspace(1.2, .8, 5), 6, mat=1, age=rng.uniform(.75, 1), tint=rng.random()))
    for i in range(90):
        a, q = rng.uniform(0, TAU), rng.uniform(0, 1.05)
        ln = rng.uniform(.008, .018)
        D = np.array([math.cos(a) * q, math.sin(a) * q, rng.uniform(.2, 1.1)])
        D /= np.linalg.norm(D)
        E = np.cross([0, 0, 1.0], D) + 1e-6
        E /= np.linalg.norm(E)
        xx = np.linspace(0, 1, 5)
        g.merge(strip(xx * ln, ln * .10 * (1 - xx) + 1e-5, cols=(-1, 0, 1), mat=2, z=lambda u, v, y: -.2 * ln * u * u, tint=rng.random()),
                np.stack([D, E, np.cross(D, E)], 1), np.array([math.cos(a), math.sin(a), 0]) * r * q * .8)
    return g


def fern_mats():
    return [leaf_mat('NF_FernLeaf', ok(.34, .085, 146, 'fern_dark'), ok(.50, .125, 134, 'fern_light'), ok(.56, .095, 138, 'fern_back'), ok(.60, .115, 130), nv=11, slope=1.5, vw=.10, lw=.09,
                     lat=.30, midk=.55, rough=.42, sss=.50, bump=.4),
            stem_mat('NF_FernStem', ok(.36, .05, 75, 'fern_stipe'), ok(.50, .10, 128, 'fern_rachis'), .5, 90, ok(.36, .055, 58)),
            leaf_mat('NF_FernScale', ok(.35, .06, 55), ok(.55, .085, 68, 'fern_scale'), ok(.5, .07, 62), ok(.45, .07, 60), aged=False, rough=.6, sss=.35)]


if want('FERN'):
    MT = fern_mats()
    # A：クリスマスファーン。葉ごとに全部ちがう形
    rng = np.random.default_rng(3201)
    g = fern_crown(rng, .026)
    nf_ = 13
    for i in range(nf_):
        az = i * TAU * .381966 + rng.normal(0, .16)
        inner = i / nf_
        L = rng.uniform(.54, .72) * (1 - .25 * inner ** 2)
        f = frond(rng, L, 'sword', rad(rng.uniform(63, 70) + 13 * inner), rad(rng.uniform(70, 96) - 30 * inner), .20, int(29 + L * 16), rng.uniform(.054, .064), tint=rng.uniform(.25, .8))
        g.merge(f, rotz(az), np.array([math.cos(az), math.sin(az), 0]) * .016)
    f = frond(rng, .56, 'sword', rad(34), rad(62), .2, 32, .050, age=.62, tint=.4, bare=.08)       # くたびれた1枚
    g.merge(f, rotz(4.05), [-.01, -.012, .004])
    for a, h in ((1.0, .10), (2.9, .065)):
        g.merge(fiddlehead(rng, h, .0032, .0125), rotz(a), np.array([math.cos(a), math.sin(a), 0]) * .02)
    g.co = floor_clamp(g.co, .012, -.004)
    emit('FERN_A', g, MT)

    # B：レース状（オシダ・メシダ型）。5枚の型を10回使う
    rng = np.random.default_rng(3202)
    fr = []
    for i in range(4):
        L = (.66, .60, .70, .54)[i]
        fr.append(frond(rng, L, 'lace', rad((68, 72, 65, 77, 62)[i]), rad((78, 88, 70, 62, 100)[i]), .30, 22, .165 * L / .62, tint=rng.uniform(.35, .85)).mesh(f'FERN_B_frond{i}', MT))
    g = fern_crown(rng, .024)
    f = frond(rng, .52, 'lace', rad(30), rad(56), .30, 20, .130, age=.55, tint=.4, bare=.05)
    g.merge(f, rotz(2.2), [-.006, .012, .004])
    for a, h in ((.4, .13), (4.4, .08), (3.4, .05)):
        g.merge(fiddlehead(rng, h, .0028, .0115), rotz(a), np.array([math.cos(a), math.sin(a), 0]) * .018)
    g.co = floor_clamp(g.co, .012, -.004)
    emit('FERN_B', g, MT)
    for i in range(11):
        o = link(bpy.data.objects.new(f'FERN_B_f{i:02d}', fr[(0, 2, 1, 3, 2, 0, 1, 2, 3, 0, 3)[i]]), 'FERN_B')
        az = i * TAU * .381966 + rng.normal(0, .15)
        o.rotation_euler = (rng.normal(0, .07), rng.normal(0, .07) - (.10 if i > 6 else 0), az)
        o.location = (math.cos(az) * .014, math.sin(az) * .014, rng.uniform(-.004, .004))
        o.scale = [rng.uniform(.84, 1.06)] * 3

    # C：花瓶形に立つ大株（クサソテツ・ヤマドリゼンマイ型）
    rng = np.random.default_rng(3203)
    fr = [frond(rng, L, 'lobed', rad(a), rad(d), .17, 32, .088 * L / .74, tint=rng.uniform(.4, .95)).mesh(f'FERN_C_frond{i}', MT)
          for i, (L, a, d) in enumerate(((.82, 76, 66), (.78, 72, 82), (.84, 78, 54), (.70, 70, 92)))]
    g = fern_crown(rng, .032)
    f = frond(rng, .60, 'lobed', rad(36), rad(60), .17, 28, .070, age=.7, tint=.4, bare=.07)
    g.merge(f, rotz(5.3), [.012, -.012, .004])
    for a, h in ((.9, .17), (2.4, .11), (3.0, .14)):
        g.merge(fiddlehead(rng, h, .0040, .0165), rotz(a), np.array([math.cos(a), math.sin(a), 0]) * .014)
    g.co = floor_clamp(g.co, .012, -.004)
    emit('FERN_C', g, MT)
    for i in range(11):
        o = link(bpy.data.objects.new(f'FERN_C_f{i:02d}', fr[(0, 2, 1, 3, 2, 0, 1, 2, 3, 1, 0)[i]]), 'FERN_C')
        az = i * TAU / 11 + rng.normal(0, .13)
        o.rotation_euler = (rng.normal(0, .06), rng.normal(0, .06), az)
        o.location = (math.cos(az) * .022, math.sin(az) * .022, rng.uniform(-.004, .004))
        o.scale = [rng.uniform(.82, 1.04)] * 3


# ═════════ 草（スゲの株） ═════════
def blade(rng, L, W, p0, droop, fold=.55, age=None, tint=.5, twist=.5, kink=None, power=1.7, rows=13):
    x = np.linspace(0, 1, rows) ** .9
    w = W * (.62 + .38 * smooth(0, .22, x)) * (1 - x ** 2.6) ** .85 + 1e-5
    tip = rng.uniform(.80, 1.05)
    a = age if age is not None else (smooth(tip - .10, tip + .10, x) * .75 + .22 * (1 - smooth(0, .07, x))) * (rng.random() < .55)
    a = np.broadcast_to(a, x.shape)
    g = strip(x * L, w, w, z=lambda u, v, y: fold * np.abs(y) * (1 - .45 * u), tint=tint, age=np.clip(a, 0, 1))
    y1, tw = rng.normal(0, .22), rng.normal(0, twist)
    if kink:
        pf = lambda t: p0 - droop * t ** power - rad(62) * smooth(kink - .035, kink + .035, t)
    else:
        pf = lambda t: p0 - droop * t ** power
    return g.bend(L, pf, lambda t: y1 * t ** 1.5, lambda t: tw * t, n=40)


def tuft(rng, shoots, per, Lr, W, base, p_in, p_out, droop, dead=.12, fold=.55):
    g = Geo()
    for s in range(shoots):
        q = math.sqrt((s + .5) / shoots)
        a0 = s * TAU * .381966 + rng.normal(0, .3)
        c = np.array([math.cos(a0), math.sin(a0), 0]) * base * q
        ti0 = rng.uniform(.15, .85)
        for k in range(int(rng.integers(per - 1, per + 2))):
            az = a0 + rng.normal(0, .55 + .9 * (1 - q))
            L = rng.uniform(*Lr) * (1 - .18 * q)
            p0 = rad(p_in + (p_out - p_in) * q + rng.normal(0, 6))
            old = rng.random() < dead
            b = blade(rng, L * (.8 if old else 1), W * rng.uniform(.75, 1.2), p0 - (rad(20) if old else 0), rad(rng.uniform(*droop)) * (.8 + .4 * L / Lr[1]), fold,
                      age=rng.uniform(.55, .75) if old else None, tint=np.clip(ti0 + rng.normal(0, .15), 0, 1), kink=rng.uniform(.45, .75) if rng.random() < .07 else None)
            g.merge(b, rotz(az), c + rng.normal(0, .003, 3) * [1, 1, 0] - [0, 0, .004])
    return g


def thatch(rng, n, r, L):
    """株元に寝た枯れ葉"""
    g = Geo()
    for i in range(n):
        az = rng.uniform(0, TAU)
        b = blade(rng, L * rng.uniform(.5, 1), .0016, rad(rng.uniform(2, 38)), rad(rng.uniform(20, 60)), .3, age=rng.uniform(.6, .9), tint=rng.random(), rows=9)
        g.merge(b, rotz(az), np.array([math.cos(az), math.sin(az), 0]) * r * rng.uniform(0, 1))
    return g


def sedge_spike(rng, H, az):
    """穂のついた三角の茎"""
    g = Geo()
    lean, dr = rad(rng.uniform(76, 86)), rad(rng.uniform(20, 55))
    P, T, S, N = spine(H, lambda t: lean - dr * t ** 2.2, 0.0, n=26)
    g.merge(rod(P, np.linspace(.0011, .0006, 26), 3, tint=.6, mat=1))
    for j, t in enumerate((.97, .86, .76)):
        i = int(t * 25)
        ln = rng.uniform(.018, .030) * (1.1 if j == 0 else .9)
        D = T[i] * .9 + (0 if j == 0 else 1) * (S[i] * rng.choice([-1, 1]) * .45 + N[i] * rng.normal(0, .2))
        D /= np.linalg.norm(D)
        for m_ in range(34):                                # 果胞
            q = (m_ + .5) / 34
            a = m_ * 2.4
            E = np.cross(D, [.2, .3, 1.0]); E /= np.linalg.norm(E)
            F_ = np.cross(D, E)
            o = E * math.cos(a) + F_ * math.sin(a)
            r = .0021 * math.sin(math.pi * (q * .9 + .06)) ** .6
            c = P[i] + D * ln * q + o * r * .5
            Dd = D * .8 + o * .75
            Dd /= np.linalg.norm(Dd)
            Ee = np.cross(o, D)
            xx = np.linspace(0, 1, 5)
            l2 = .0042
            g.merge(strip(xx * l2, l2 * .24 * np.sin(np.pi * np.clip(xx * .85 + .12, 0, 1)) + 1e-5, cols=(-1, 0, 1), z=lambda u, v, y: -.7 * np.abs(y), mat=2, tint=rng.random()),
                    np.stack([Dd, Ee, np.cross(Dd, Ee)], 1), c)
    x = np.linspace(0, 1, 9)
    i = int(.74 * 25)
    b = strip(x * .09, .0013 * (1 - x ** 2) + 1e-5, z=lambda u, v, y: .5 * np.abs(y), tint=.6).bend(.09, lambda t: .9 - 1.2 * t, n=12)
    g.merge(b, None, P[i])
    return Geo().merge(g, rotz(az))


if want('GRASS'):
    MG = [leaf_mat('NF_Grass', ok(.38, .085, 140, 'grass_dark'), ok(.56, .125, 128, 'grass_light'), ok(.55, .09, 134), ok(.60, .11, 126), nv=0, lat=0, vw=.16, midk=.35, rough=.38, sss=.45, streak=26, bump=.3),
          stem_mat('NF_GrassStem', ok(.42, .075, 110), ok(.52, .10, 124), .5, 80),
          leaf_mat('NF_SedgeSeed', ok(.42, .065, 72), ok(.60, .095, 95, 'sedge_seed'), ok(.5, .07, 80), ok(.36, .05, 60), aged=False, rough=.55, sss=.3)]
    rng = np.random.default_rng(3211)
    g = tuft(rng, 50, 4, (.34, .52), .0024, .036, 86, 58, (70, 135), .10)
    g.merge(thatch(rng, 46, .035, .26))
    g.co = floor_clamp(g.co, .014, -.003)
    emit('GRASS_A', g, MG)
    rng = np.random.default_rng(3212)
    g = tuft(rng, 38, 4, (.44, .66), .0030, .032, 88, 68, (45, 105), .08, .6)
    for i in range(7):
        a = rng.uniform(0, TAU)
        g.merge(sedge_spike(rng, rng.uniform(.42, .60), a), None, np.array([math.cos(a), math.sin(a), 0]) * .014)
    g.merge(thatch(rng, 40, .032, .30))
    g.co = floor_clamp(g.co, .014, -.003)
    emit('GRASS_B', g, MG)
    rng = np.random.default_rng(3213)
    g = tuft(rng, 84, 4, (.17, .33), .0011, .040, 84, 48, (65, 150), .14, .4)
    g.merge(thatch(rng, 60, .04, .18))
    g.co = floor_clamp(g.co, .010, -.003)
    emit('GRASS_C', g, MG)


# ═════════ アヤメ ═════════
def sword(rng, L, W, p0, droop, tint, age_tip=.0):
    x = np.linspace(0, 1, 24)
    w = W * (.70 + .30 * smooth(0, .35, x)) * (1 - x ** 4.2) ** .8 + 2e-5
    a = np.clip(smooth(.86, 1.02, x) * age_tip, 0, 1)
    asym = .82 + .3 * x
    g = strip(x * L, w, w * asym, cols=(-1, -.72, -.4, -.12, .12, .4, .72, 1), z=lambda u, v, y: W * .22 * (1 - np.abs(v) ** 1.6) * (1 - u) + .0006 * np.sin(v * 9), tint=tint, age=a)
    y1, tw = rng.normal(0, .10), rng.normal(0, .28)
    k = rng.uniform(.62, .8) if rng.random() < .14 else None
    return g.bend(L, (lambda t: p0 - droop * t ** 2.4 - (rad(70) * smooth(k - .04, k + .05, t) if k else 0)), lambda t: y1 * t * t, lambda t: tw * t, n=48)


def iris_fan(rng, n, Lr, W, az):
    """扇形に重なる剣状の葉"""
    g = Geo()
    for i in range(n):
        q = (i - (n - 1) / 2) / max((n - 1) / 2, 1)
        L = rng.uniform(*Lr) * (1 - .30 * abs(q) ** 1.5)
        p = math.pi / 2 - abs(q) * rad(24) + rng.normal(0, .03)
        b = sword(rng, L, W * rng.uniform(.85, 1.1), p, rad(rng.uniform(4, 34)) * (.4 + abs(q)), rng.uniform(.2, .8), rng.choice([0, 0, .5, .8]))
        face = az + (0 if q >= 0 else math.pi) + rng.normal(0, .10)
        # 葉の面は扇の面内に立つ：背骨まわりに 90 度まわした帯を作る
        g.merge(Geo().merge(b), rotz(face), np.array([math.cos(az), math.sin(az), 0]) * q * .020 + np.array([-math.sin(az), math.cos(az), 0]) * (.004 * (i % 2) - .002))
    return g


def petal(L, W, shape, pitch, cols=13, rows=34, ruffle=0.0, rng=None, cup=0.0, mat=0, tint=.5, yaw=0.0, claw=.25, tipw=1.0, rfreq=16):
    """花びら。shape(x) が半幅、pitch(t) が反り"""
    x = 1 - (1 - np.linspace(0, 1, rows)) ** 1.6
    c = np.linspace(-1, 1, cols)
    ph = rng.uniform(0, TAU, 3) if rng is not None else np.zeros(3)
    w = W * shape(x) + 2e-5
    g = strip(x * L, w, w, cols=c, tint=tint, mat=mat,
              z=lambda u, v, y: cup * np.abs(y) * np.abs(v) + ruffle * np.abs(v) ** 2.5 * smooth(.2, .7, u) * (np.sin(u * rfreq + ph[0] + v) + .6 * np.sin(u * rfreq * 1.7 + ph[1])))
    return g.bend(L, pitch, yaw, n=40)


def iris_flower(rng, s=1.0):
    """青紫のアヤメ：外花被3（垂れる）、内花被3（立つ）、花柱の枝3"""
    g = Geo()
    fall = lambda x: np.where(x < .32, .20 + .30 * (x / .32) ** 2, .50 + .50 * np.sin(np.clip((x - .32) / .68, 0, 1) * np.pi * .62)) * (1 - np.clip(x, 0, 1) ** 7) ** .5
    stand = lambda x: (.16 + .84 * np.sin(np.clip(x * .93 + .03, 0, 1) * np.pi * .72) ** 1.4) * (1 - x ** 7) ** .6
    for k in range(3):
        a = k * TAU / 3 + rng.normal(0, .05)
        d = rng.uniform(1.9, 2.3)
        g.merge(petal(.060 * s, .0195 * s, fall, lambda t: rad(52) - d * smooth(.08, .95, t), ruffle=.0019 * s, rng=rng, cup=-.16, tint=rng.uniform(.3, .6)), rotz(a), np.array([math.cos(a), math.sin(a), 0]) * .003 * s)
        b = a + TAU / 6 + rng.normal(0, .06)
        g.merge(petal(.050 * s, .0125 * s, stand, lambda t: rad(66) + .55 * np.sin(t * 2.6) - .5 * t, ruffle=.0011 * s, rng=rng, cup=.45, tint=rng.uniform(.6, .95)), rotz(b), np.array([math.cos(b), math.sin(b), 0]) * .003 * s)
        st = lambda x: (.42 + .58 * smooth(.2, .8, x)) * (1 - .5 * smooth(.86, 1, x))
        g.merge(petal(.030 * s, .0052 * s, st, lambda t: rad(58) - 1.15 * t + 1.5 * smooth(.75, 1, t), cols=7, rows=16, cup=-.6, tint=.95), rotz(a), [0, 0, .003 * s])
    return g


if want('IRIS'):
    MI = [leaf_mat('NF_IrisLeaf', ok(.40, .075, 148, 'iris_leaf_dark'), ok(.54, .105, 136, 'iris_leaf_light'), ok(.52, .08, 145), ok(.58, .09, 138), nv=0, lat=0, vw=.12, midk=.18, rough=.40, sss=.38, streak=34, bump=.35)]
    m, n = material('NF_IrisPetal')
    x = n.xyz(n.attr('lf', 'Vector'))
    P = n.obj()
    c = n.mix(n.m('ADD', x[2], n.m('MULTIPLY', n.m('SUBTRACT', n.noise(P, 90, 3), .5), .5), clamp=True), ok(.50, .165, 288, 'iris_deep'), ok(.68, .125, 292, 'iris_light'))
    c = n.mix(n.rng(n.m('ABSOLUTE', x[1]), .55, 1, 0, .45, True), c, ok(.76, .095, 295))
    fan = n.m('SINE', n.m('ADD', n.m('MULTIPLY', x[1], 24), n.m('MULTIPLY', n.noise(P, 60, 2), 3)))
    vv = n.m('MULTIPLY', n.rng(fan, .25, .95, 0, 1), n.rng(x[0], .80, .15, 0, .75))
    c = n.mix(vv, c, ok(.36, .15, 292, 'iris_vein'))
    sig = n.m('MULTIPLY', n.rng(x[0], .50, .16, 0, 1, True), n.rng(n.m('ABSOLUTE', x[1]), .85, .10, 0, 1, True))
    sig = n.m('MULTIPLY', sig, n.rng(x[2], .60, .58, 0, 1))
    c = n.mix(n.m('MULTIPLY', sig, n.m('SUBTRACT', 1.0, n.m('MULTIPLY', vv, .8))), c, n.mix(n.rng(x[0], .20, .42), ok(.84, .15, 92, 'iris_signal'), ok(.93, .035, 100)))
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=c, Roughness=.48, Thin_Wall=True, Subsurface_Weight=.55, IOR=1.4, Sheen_Weight=.25, Sheen_Tint=ok(.8, .08, 295), Normal=n.bump(fan, .18, .0005)))
    MI.append(m)
    MI.append(stem_mat('NF_IrisStem', ok(.40, .08, 138), ok(.52, .10, 130), .42, 40))
    rng = np.random.default_rng(3221)
    g = Geo()
    for k in range(5):
        a = k * 2.4 + rng.normal(0, .3)
        g.merge(iris_fan(rng, int(rng.integers(4, 8)), (.46, .78), .0125, rng.uniform(0, math.pi)), None, np.array([math.cos(a), math.sin(a), 0]) * rng.uniform(.02, .085) - [0, 0, .004])
    for k in range(9):                                       # 株元の古い葉
        b = sword(rng, rng.uniform(.14, .34), .009, rad(rng.uniform(5, 40)), rad(35), .5, 0)
        b.pack().A[0][:] = rng.uniform(.6, .85)
        g.merge(b, rotz(rng.uniform(0, TAU)), rng.normal(0, .03, 3) * [1, 1, 0])
    g.co = floor_clamp(g.co, .012, -.004)
    emit('IRIS_A', g, MI)
    rng = np.random.default_rng(3222)
    g = Geo()
    for k in range(4):
        a = k * 2.4 + rng.normal(0, .3)
        g.merge(iris_fan(rng, int(rng.integers(4, 7)), (.42, .70), .0115, rng.uniform(0, math.pi)), None, np.array([math.cos(a), math.sin(a), 0]) * rng.uniform(.015, .07) - [0, 0, .004])
    for k, (h, a, op) in enumerate(((.70, .5, 1.0), (.60, 2.7, 1.0), (.52, 4.4, 0.0))):
        P_, T_, S_, N_ = spine(h, lambda t: rad(86) - rad(16) * t ** 2 + .05 * np.sin(6 * t), 0, n=30)
        R_ = rotz(a)
        o = np.array([math.cos(a), math.sin(a), 0]) * .018
        g.merge(rod(P_, np.linspace(.0036, .0024, 30), 9, mat=2, tint=.6), R_, o)
        top, tz = P_[-1] @ R_.T + o, T_[-1] @ R_.T
        X_ = np.cross([-R_[0, 1], R_[1, 1], 0] if abs(tz[2]) > .999 else [0, 0, 1.0], tz)
        X_ /= np.linalg.norm(X_)
        Mt = np.stack([X_, np.cross(tz, X_), tz], 1)          # 茎の先の向き
        for sd, ln, dn in ((1, .062, .036), (-1, .050, .030)):   # 苞：茎を抱く舟形の葉
            b = petal(ln, .0066, lambda x: (.72 + .28 * np.sin(x * 2.6)) * (1 - x ** 3.2) ** .8, lambda t: rad(88) + .10 * np.sin(np.pi * t) - .16 * t ** 2, cols=9, cup=.95, tint=.6, rng=rng, mat=0)
            g.merge(b, Mt @ rotz(0 if sd > 0 else math.pi), top - tz * dn + Mt @ np.array([sd * .0036, 0, 0]))
        z_ = np.linspace(-.014, .017, 10)
        g.merge(rod(np.stack([0 * z_, 0 * z_, z_], -1), .0030 * np.array([.8, .95, 1.1, 1.2, 1.2, 1.1, .95, .8, .7, .65]), 9, mat=2), Mt, top)
        if op:
            f = iris_flower(rng, 1.0 if k == 0 else .92)
            for M in f.pack().MQ:
                M[:] = 1
            g.merge(f, Mt @ rotx(rng.normal(0, .12)) @ roty(rng.normal(-.12, .08)) @ rotz(rng.uniform(0, TAU)), top + tz * .015)
        else:                                                # つぼみ
            z = np.linspace(0, 1, 18)
            r = .0066 * np.sin(np.pi * np.clip(z * .90 + .06, 0, 1)) ** .8 * (1 - .35 * z)
            b = revolve(r, z * .050, 30, wob=lambda th, u: 1 + .17 * np.cos(3 * (th + u * 3.5)) * smooth(.1, .4, u), tint=.35, mat=1, u=np.full(18, .9))
            g.merge(b, Mt, top + tz * .010)
        b = sword(rng, h * .42, .008, rad(74), rad(24), .6, .0)
        g.merge(b, R_ @ rotz(rng.choice([0, math.pi]) + .2), P_[9] @ R_.T + o)
    g.co = floor_clamp(g.co, .012, -.004)
    emit('IRIS_B', g, MI)


# ═════════ 小さな白い花 ═════════
def sym(half, rng, j=.012):
    """半分の輪郭を左右に写し、わずかに崩す"""
    o = np.concatenate([half, (half[::-1] * [1, -1])[1 if half[-1, 1] == 0 else 0:]])
    return o + rng.normal(0, j, o.shape)


def lobed_leaf(rng, L, lobes, depth, teeth, tooth, cordate=.25, rings=9, nth=132, width=1.0, point=.35):
    """掌状の葉（ズダヤクシュ・ツタ）。lobes は裂片の角度と長さ [(角度, 長さ)]。長さ1の型を L 倍"""
    th = np.linspace(-np.pi, np.pi, 720, endpoint=False)
    r = np.zeros_like(th)
    ang = np.array([a for a, _ in lobes])
    ln = np.array([l for _, l in lobes])
    d = np.angle(np.exp(1j * (th[:, None] - ang[None])))
    wid = np.pi / (len(lobes)) * .92
    body = (ln[None] * np.cos(np.clip(np.abs(d) / wid, 0, 1) * np.pi / 2) ** point)
    r = body.max(1)
    base = np.where(np.abs(th) < 2.4, .55, .42)
    r = np.maximum(r * depth + (1 - depth) * ln.max() * .82, base * (1 - cordate) * .8)
    back = np.exp(-((np.abs(np.abs(th) - np.pi)) / .30) ** 2)
    r = r * (1 - (1 - .10) * back)
    if teeth:
        r = r * (1 + tooth * (np.abs(((th * teeth / TAU + .25 * np.sin(3 * th)) % 1.0) - .5) * 4 - 1) * (1 - back))
    out = np.stack([r * np.cos(th), r * np.sin(th) * width], -1)
    return polar_leaf(out, sorted(math.atan2(math.sin(a) * width, math.cos(a)) for a in ang), rings, nth), L


def shape_leaf(g, rng, L, fold=.25, droop=.6, ripple=.03, cupv=.12):
    """平らな葉に折れ・波・垂れを付けて L 倍する"""
    V = g.co.copy()
    r = np.hypot(V[:, 0], V[:, 1])
    s = rng.uniform(0, 100)
    v = g.L[0][:, 1]
    V[:, 2] += fold * np.abs(V[:, 1]) * (1 - .5 * np.abs(V[:, 1])) - cupv * r ** 2 - .05 * np.exp(-(v / .12) ** 2) * r
    V[:, 2] += ripple * fbm(np.stack([V[:, 0] * 3.2 + s, V[:, 1] * 3.2, 0 * r], -1), 2, 3) * r * 1.6
    V = V * L
    m_ = V[:, 0].min()
    V[:, 0] -= m_
    V = bend(V, V[:, 0].max(), lambda t: .1 - droop * t, 0, rng.normal(0, .12), n=20)
    p0 = bend(np.array([[-m_, 0, 0]]), 1e-9 + (g.co[:, 0].max() * L - m_), lambda t: .1 - droop * t, 0, 0, n=20)
    g.co = V - p0
    return g


def petiole(rng, a, b, bow, R0, R1, mat, tint=.5, n=12, sides=6, age=0.0):
    t = np.linspace(0, 1, n)[:, None]
    a, b = np.asarray(a, float), np.asarray(b, float)
    P = a * (1 - t) + b * t + np.asarray(bow) * 4 * t * (1 - t)
    return rod(P, np.linspace(R0, R1, n), sides, mat=mat, tint=tint, age=age), P


def leaf_frame(az, tilt, roll):
    """葉の x 軸を方位 az・下向き tilt に向ける枠"""
    return rotz(az) @ roty(tilt) @ rotx(roll)


FOAM = [(0, 1.0), (.92, .82), (-.92, .82), (1.85, .62), (-1.85, .62)]


def star_flower(rng, r=.0042, mat_p=1, mat_s=3):
    """ズダヤクシュの1輪：細い花弁5＋がく5＋長いおしべ10"""
    g = Geo()
    for k in range(5):
        a = k * TAU / 5
        for off, L, W, e, ti in ((0, r, r * .24, .35, .8), (TAU / 10, r * .74, r * .23, .15, .3)):
            x = np.linspace(0, 1, 7)
            w = W * (.35 + .65 * np.sin(np.pi * np.clip(x * .86 + .08, 0, 1))) * (1 - x ** 6)
            p = strip(x * L, w + 1e-5, cols=(-1, 0, 1), z=lambda u, v, y: .5 * np.abs(y), mat=mat_p, tint=ti)
            c = rng.uniform(.3, .9)
            p.bend(L, lambda t: e + .55 - c * t, rng.normal(0, .1), n=10)
            g.merge(p, rotz(a + off + rng.normal(0, .05)))
    for k in range(10):
        a = k * TAU / 10 + rng.normal(0, .1)
        ln = r * rng.uniform(1.05, 1.35)
        D = np.array([math.cos(a) * .55, math.sin(a) * .55, 1.0])
        P = np.linspace(0, 1, 5)[:, None] * D * ln / 1.14
        g.merge(rod(P, .00013, 3, mat=mat_p, tint=.9, cap=False))
        g.merge(rod(P[-1] + np.linspace(-1, 1, 4)[:, None] * np.array([0, 0, .00036]), .00036 * np.array([.5, 1, 1, .5]), 5, mat=mat_s, tint=rng.random()))
    g.merge(revolve([.0001, .0007, .0009, .0004], [-.0008, -.0004, .0004, .0010], 8, mat=mat_p, tint=.4))
    return g


def bud(r, mat=1, tint=.1):
    z = np.linspace(0, 1, 8)
    return revolve(r * np.sin(np.pi * np.clip(z * .94 + .03, 0, 1)) ** .7, z * r * 2.5, 9, wob=lambda th, u: 1 + .07 * np.cos(5 * th), mat=mat, tint=tint)


def raceme(rng, H, az, n):
    g = Geo()
    P, T, S, N = spine(H, lambda t: rad(87) - rad(14) * t ** 1.5 + .04 * np.sin(9 * t), 0, n=40)
    g.merge(rod(P, np.linspace(.0011, .0005, 40), 6, mat=2, tint=.4))
    for k in range(n):
        q = k / (n - 1)
        t = .50 + .49 * q ** .92
        i = min(int(t * 39), 38)
        a = k * 2.399 + rng.normal(0, .25)
        o = S[i] * math.cos(a) + N[i] * math.sin(a)
        pl = (.0095 * (1 - q) ** .8 + .0014) * rng.uniform(.85, 1.15)
        D = o * .9 + T[i] * (.35 + .5 * q)
        D /= np.linalg.norm(D)
        tt = np.linspace(0, 1, 5)[:, None]
        pp = P[i] + D * pl * tt + np.array([0, 0, .15 * pl]) * tt ** 2
        g.merge(rod(pp, .00028, 4, mat=2, tint=.7, cap=False))
        Z = D + np.array([0, 0, .25])
        Z /= np.linalg.norm(Z)
        X = np.cross([.3, .1, 1.0], Z)
        X /= np.linalg.norm(X)
        M = np.stack([X, np.cross(Z, X), Z], 1)
        if q > .70:
            g.merge(bud(.0013 * (1.25 - .75 * (q - .70) / .3)), M, pp[-1], tint=.35 - .3 * (q - .7) / .3)
        else:
            g.merge(star_flower(rng, .0046 * (1.08 - .30 * q) * rng.uniform(.93, 1.07)), M @ rotz(rng.uniform(0, 1)), pp[-1])
    return Geo().merge(g, rotz(az))


def bell(rng, s=1.0):
    """スズランの花：6裂の反り返る縁をもつ鐘。口が -z"""
    z = np.linspace(0, 1, 15)
    r = np.interp(z, [0, .06, .2, .45, .7, .85, .95, 1.0], [.0003, .0016, .0031, .0039, .0037, .0038, .0045, .0052]) * s
    h = -np.interp(z, [0, .1, .3, .6, .82, .93, 1.0], [0, .0004, .0017, .0044, .0060, .0063, .0060]) * s
    g = revolve(r, h, 36, wob=lambda th, u: 1 + smooth(.72, 1, u) * (.10 * np.cos(6 * th)) + .02 * np.cos(6 * th), mat=1, tint=rng.uniform(.6, .9), flip=True)
    V = g.co
    a = np.arctan2(V[:, 1], V[:, 0])
    e = smooth(.80, 1, g.L[0][:, 0])
    V[:, 2] += e * .0011 * s * np.cos(6 * a)
    g.co = V
    g.merge(rod(np.array([[0, 0, -.001], [0, 0, -.003], [0, 0, -.0048]]) * s, np.array([.0008, .0006, .0004]) * s, 6, mat=1, tint=.4))
    for k in range(6):
        a = k * TAU / 6 + .5
        c = np.array([math.cos(a) * .0016, math.sin(a) * .0016, -.0032]) * s
        g.merge(rod(c + np.linspace(-1, 1, 4)[:, None] * [0, 0, .0008 * s], np.array([.5, 1, 1, .5]) * .0005 * s, 5, mat=3, tint=rng.random()))
    return g


if want('FLOWER'):
    m, n = material('NF_FlowerPetal')
    x = n.xyz(n.attr('lf', 'Vector'))
    c = n.ramp(x[2], [(.0, ok(.72, .095, 15, 'foam_bud')), (.35, ok(.86, .05, 20)), (.6, ok(.93, .022, 95, 'petal_white')), (1, ok(.95, .018, 110))])
    c = n.mix(n.rng(x[0], .25, 0, 0, .35), c, ok(.84, .07, 125))
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=c, Roughness=.45, Thin_Wall=True, Subsurface_Weight=.55, IOR=1.38, Normal=n.bump(n.noise(n.obj(), 900, 2), .15, .0002)))
    m2, n = material('NF_Anther')
    x = n.xyz(n.attr('lf', 'Vector'))
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=n.mix(x[2], ok(.70, .15, 62, 'anther'), ok(.82, .14, 88)), Roughness=.7))
    leafF = leaf_mat('NF_ShadeLeaf', ok(.37, .09, 142, 'shade_leaf_dark'), ok(.53, .12, 132, 'shade_leaf_light'), ok(.58, .085, 138), ok(.60, .10, 128), nv=8, slope=2.0, vw=.075, lw=.10, lat=.38, midk=.65, rough=.52, sss=.5, fuzz=.18, bump=.6, bdist=.0009)
    MF = [leafF, m, stem_mat('NF_FlowerStem', ok(.42, .085, 95), ok(.54, .105, 122), .5, 100, sss=.0), m2]
    rng = np.random.default_rng(3231)
    g = Geo()
    for k in range(11):                                      # 根生葉
        az = k * 2.399 + rng.normal(0, .25)
        q = (k + 1) / 11
        L = rng.uniform(.040, .058) * (.8 + .3 * q)
        dist, h = .025 + .085 * q * rng.uniform(.8, 1.15), rng.uniform(.035, .085) * (1.25 - .55 * q)
        tipP = np.array([math.cos(az) * dist, math.sin(az) * dist, h])
        pt, _ = petiole(rng, [rng.normal(0, .006), rng.normal(0, .006), -.003], tipP, [0, 0, h * .22], .0011, .0008, 2, .5)
        g.merge(pt)
        lf, _ = lobed_leaf(rng, L, FOAM, .40, 25, .045, rings=10, nth=150, point=.55)
        shape_leaf(lf, rng, L, .18, rng.uniform(.4, .9), .05)
        old = .45 if k == 9 else 0
        g.merge(lf, leaf_frame(az + rng.normal(0, .3), rng.uniform(.0, .35), rng.normal(0, .18)), tipP, tint=rng.uniform(.15, .9), age=old)
    for k, h in enumerate((.27, .23, .29, .19)):
        a = k * 1.7 + .4
        g.merge(raceme(rng, h, rng.uniform(0, TAU), int(26 + 30 * (h - .19) / .1 * .4)), None, np.array([math.cos(a), math.sin(a), 0]) * .012)
    g.co = floor_clamp(g.co, .008, -.004)
    emit('FLOWER_A', g, MF)

    rng = np.random.default_rng(3232)
    g = Geo()
    for k in range(4):
        c0 = np.array([math.cos(k * 2.3), math.sin(k * 2.3), 0]) * (.0 if k == 0 else rng.uniform(.045, .075))
        az = rng.uniform(0, TAU)
        for j in range(2 if k else 3):                       # 広い葉
            L = rng.uniform(.150, .205) * (1 if k < 3 else .8)
            x = np.linspace(0, 1, 26)
            w = L * .165 * (.10 + .90 * np.sin(np.pi * np.clip(x * .93 + .02, 0, 1) ** 1.05) ** .85) * (1 - x ** 7)
            fo = rng.uniform(.45, .7)
            b = strip(x * L, w + 2e-5, cols=(-1, -.8, -.55, -.28, 0, .28, .55, .8, 1), tint=rng.uniform(.3, .85),
                      z=lambda u, v, y: fo * np.abs(y) * (1.35 - .95 * u) - .03 * L * np.exp(-(v / .1) ** 2) * .1 + .0012 * np.sin(u * 11 + 3 * v) * np.abs(v), mat=4)
            p0, dr = rad(rng.uniform(66, 80)), rad(rng.uniform(40, 85))
            b.bend(L, lambda t: p0 - dr * t ** 1.7, rng.normal(0, .12), lambda t: .25 * t * rng.choice([-1, 1]), n=36)
            g.merge(b, rotz(az + j * 2.5 + rng.normal(0, .2)), c0 - [0, 0, .006])
        if k < 3:
            H = (.215, .19, .17)[k]
            a2 = az + 1.2
            P, T, S, N = spine(H, lambda t: rad(86) - rad(74) * t ** 2.0, 0, n=44)
            st = rod(P, np.linspace(.0013, .0006, 44), 6, mat=2, tint=.8)
            nb = (11, 9, 8)[k]
            for i in range(nb):
                q = i / (nb - 1)
                j = int((.46 + .52 * q) * 43)
                sd = 1 if i % 2 else -1
                pl = .0085 * (1 - .45 * q)
                D = S[j] * sd * .75 - N[j] * .15 + np.array([.25, 0, .1])
                D /= np.linalg.norm(D)
                t_ = np.linspace(0, 1, 7)[:, None]
                pp = P[j] + D * pl * t_ - np.array([0, 0, .0065]) * t_ ** 2.4
                st.merge(rod(pp, .00030, 4, mat=2, tint=.9, cap=False))
                s = 1.12 * (1 - .42 * q) * rng.uniform(.95, 1.05)
                M = rotx(rng.normal(0, .15) + sd * .22) @ roty(rng.normal(-.1, .15)) @ rotz(rng.uniform(0, 1))
                if q > .88:
                    st.merge(bud(.0020 * s, tint=.55), M @ np.diag([1, 1, -1.0]), pp[-1], flip=True)
                else:
                    st.merge(bell(rng, s), M, pp[-1])
            g.merge(st, rotz(a2), c0)
    g.co = floor_clamp(g.co, .008, -.004)
    lily = leaf_mat('NF_BroadLeaf', ok(.39, .095, 146, 'broad_leaf_dark'), ok(.53, .12, 136, 'broad_leaf_light'), ok(.55, .09, 140), ok(.60, .11, 132), nv=0, lat=0, vw=.05, midk=.5, rough=.36, sss=.45, streak=30, bump=.5, bdist=.0008)
    emit('FLOWER_B', g, MF + [lily])


# ═════════ ツタ ═════════
if want('IVY'):
    MV = [leaf_mat('NF_IvyLeaf', ok(.31, .070, 142, 'ivy_dark'), ok(.47, .100, 131, 'ivy_light'), ok(.55, .08, 135), ok(.72, .075, 125, 'ivy_vein'), nv=6, slope=2.2, vw=.045, lw=.06, lat=.28, midk=.62, rough=.44, sss=.35, bump=.55, bdist=.0008, spec=.42),
          stem_mat('NF_IvyStem', ok(.38, .055, 62), ok(.45, .085, 100), .55, 120)]
    rng = np.random.default_rng(3241)
    g = Geo()
    IV = np.array([(-.10, .05), (-.19, .16), (-.20, .30), (-.08, .44), (.07, .40), (.17, .37), (.27, .43), (.40, .53), (.50, .55), (.535, .42), (.56, .29), (.66, .22), (.84, .11), (1.0, 0)])
    IW = np.array([(-.10, .05), (-.17, .18), (-.13, .33), (.02, .40), (.18, .40), (.33, .39), (.47, .33), (.60, .25), (.74, .17), (.88, .08), (1.0, 0)])
    occ = []                                                 # 葉の重なり高さ
    for s in range(14):
        a = s * TAU / 14 + rng.normal(0, .25)
        n_ = 46
        L = rng.uniform(.20, .42)
        yaw = a + np.cumsum(rng.normal(0, .06, n_)) + .30 * np.sin(np.linspace(0, 4, n_) + s * 1.7)
        st = np.array([math.cos(a), math.sin(a)]) * rng.uniform(0, .05)
        P = np.concatenate([[st], st + np.cumsum(np.stack([np.cos(yaw), np.sin(yaw)], -1) * L / n_, 0)])
        z = .004 + .010 * np.abs(np.sin(np.linspace(0, 9, n_ + 1) + s)) * np.linspace(1, .3, n_ + 1)
        P = np.column_stack([P, z])
        g.merge(rod(P, np.linspace(.0021, .0009, n_ + 1), 7, mat=1, tint=.5))
        k = 1
        while k < n_:
            q = k / n_
            sd = 1 if len(occ) % 2 else -1
            size = rng.uniform(.030, .046) * (1.05 - .62 * q ** 1.6)
            d = np.array([math.cos(yaw[k] + sd * 1.0), math.sin(yaw[k] + sd * 1.0)])
            tip = P[k, :2] + d * rng.uniform(.012, .034) * (1 - .4 * q)
            lay = sum(1 for o in occ if np.hypot(*(o - tip)) < .034)
            h = .014 + min(lay, 5) * .0085 + rng.uniform(0, .008)
            occ.append(tip)
            tp = np.array([*tip, h])
            pt, _ = petiole(rng, P[k], tp, [0, 0, .006], .0008, .0006, 1, .8, 8, 5)
            g.merge(pt)
            mx = rng.uniform(0, 1) ** .7                      # 裂け方の個体差
            half = (IV if mx > .25 else IW) * [rng.uniform(.86, 1.05), rng.uniform(.90, 1.12)]
            lf = polar_leaf(smooth_poly(sym(half, rng, .014), 5, 2), [0, .86, -.86, 1.78, -1.78], 6, 84)
            shape_leaf(lf, rng, size, .16, rng.uniform(.2, .8), .05)
            out = math.atan2(d[1], d[0]) - sd * rng.uniform(.2, .8)
            g.merge(lf, leaf_frame(out, rng.uniform(.05, .45), rng.normal(0, .22)), tp, tint=np.clip(.25 + .7 * q ** 1.5 + rng.normal(0, .18), 0, 1), age=.24 if rng.random() < .03 else 0)
            k += int(rng.integers(2, 5))
    g.co = floor_clamp(g.co, .006, .001)
    emit('IVY_A', g, MV)


# ═════════ 苔 ═════════
def moss_base_mat():
    m, n = material('NF_MossBase')
    P = n.obj()
    c = n.mix(n.noise(P, 40, 4), ok(.24, .038, 95, 'moss_base'), ok(.34, .06, 116))
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=c, Roughness=.9, Normal=n.bump(n.noise(P, 420, 4), .9, .002)))
    return m


def cushion(rng, r, h, nr=30, nth=84, lumps=.25, seed=0, ell=1.0):
    """盛り上がった苔の土台。縁は地面の下へ入る"""
    th = np.linspace(0, TAU, nth, endpoint=False)
    q = np.linspace(0, 1, nr)
    X = q[:, None] * np.cos(th) * r
    Y = q[:, None] * np.sin(th) * r * ell
    rim = 1 + .16 * fbm(np.stack([np.cos(th) * 1.3 + seed, np.sin(th) * 1.3, 0 * th], -1), 3, seed)
    X, Y = X * rim, Y * rim
    bump_ = fbm(np.stack([X / r * 2.6, Y / r * 2.6, 0 * X + seed], -1), 3, seed + 3)
    Z = h * (1 - q[:, None] ** 2.6) ** .75 * (1 + lumps * bump_) - .006 * smooth(.85, 1, q)[:, None]
    return np.stack([X, Y, Z], -1).reshape(-1, 3), grid_faces(nr, nth, close_v=True)


def moss_foot(nm, rng, r, h, ell):
    """根元に敷く小さな苔。品目の一部として散布する"""
    V, Q = cushion(rng, r, h, nr=22, nth=70, seed=int(rng.integers(1, 90)), ell=ell, lumps=.8)
    V[:, 2] -= .002
    emit(nm + '_moss', Geo().add(V, Q=Q), [moss_base_mat()], to=nm)
    w = np.repeat(np.linspace(0, 1, 22), 70) * (V[:, 2] > -.003)
    scatter_on(nm + '_tufts', V, vnormals(V, Q), w + .1 * (w > 0), .0072, rng, moss_source(), 6, nm, (.55, 1.0), .5)


# ═════════ きのこ ═════════
def mushroom(rng, H, R, dome, stem_r, lean, tint, warts=0, gills=54, bell_=0.0, young=0.0):
    """丸いかさ＋ひだ＋ふくらんだ軸"""
    g = Geo()
    P, T, S, N = spine(H, lambda t: math.pi / 2 - lean * np.sin(t * 2.2) * 1.1 + lean * .5 * t, 0, n=22)
    t = np.linspace(0, 1, 22)
    sr = stem_r * (1 + .60 * np.exp(-t * 7) - .12 * np.sin(np.pi * t) + .12 * smooth(.8, 1, t))
    st = rod(P, sr, 30, mat=1, tint=tint)
    V = st.co
    a_ = np.arctan2(V[:, 1] - np.interp(V[:, 2], P[:, 2], P[:, 1]), V[:, 0] - np.interp(V[:, 2], P[:, 2], P[:, 0]))
    V += np.stack([np.cos(a_), np.sin(a_), 0 * a_], -1) * (stem_r * (.045 * np.cos(9 * a_ + V[:, 2] * 60) + .10 * fbm(V / stem_r * .55 + H * 90, 2, 5)))[:, None]   # 縦の筋とふくらみ
    st.co = V
    g.merge(st)
    nth = 72
    # かさの断面（頂点→縁→巻き込み）
    q = np.linspace(0, 1, 30)
    a = q * np.pi / 2 * 1.12
    r = R * np.sin(np.minimum(a, np.pi / 2)) ** (.92 - .25 * bell_) * np.where(a > np.pi / 2, np.cos((a - np.pi / 2) * 1.5), 1)
    z = dome * R * np.sign(np.cos(a)) * np.abs(np.cos(a)) ** (1.0 + .55 * bell_)
    z = np.where(a > np.pi / 2, -(a - np.pi / 2) * R * .55, z)
    p1, p2 = rng.uniform(0, TAU, 2)
    wob = lambda th, u: 1 + u ** 2 * (.030 * np.cos(2 * th + p1) + .018 * np.cos(3 * th + p2) + .008 * np.cos(7 * th + p1))
    cap = revolve(r[::-1], z[::-1], nth, wob=lambda th, u: wob(th, 1 - u), mat=0, tint=tint, u=q[::-1])
    V = cap.co
    V[:, 2] += R * .035 * np.cos(2 * np.arctan2(V[:, 1], V[:, 0]) + p2) * (np.hypot(V[:, 0], V[:, 1]) / R) ** 2 + R * .030 * fbm(V / R * 1.6 + H * 70, 3, 6) + R * .006 * fbm(V / R * 9 + H * 70, 2, 7)
    cap.co = V
    # ひだ：放射状に深く折った面
    rs = np.linspace(stem_r * .95 / R, float(r[-1] / R) * .985, 12)
    th = np.repeat(np.arange(gills) / gills * TAU, 4) + np.tile(np.array([0, .30, .38, .68]) / gills * TAU, gills)
    dep = np.tile([0, 0, 1.0, 1.0], gills)
    zt = z[-1] + dome * R * .20 * (1 - rs) ** .8
    GX = rs[:, None] * R * wob(th[None], np.ones(1)[:, None])
    rn = (rs - rs[0]) / (rs[-1] - rs[0])
    d2 = R * .16 * (1 - rn ** 5) * (.35 + .65 * smooth(0, .25, rn))
    GZ = zt[:, None] - dep[None] * d2[:, None]
    GV = np.stack([GX * np.cos(th), GX * np.sin(th), GZ + R * .035 * np.cos(2 * th + p2) * rs[:, None] ** 2], -1)
    cap.add(GV, Q=grid_faces(12, 4 * gills, close_v=True)[:, ::-1], u=np.repeat(rs, 4 * gills), v=np.tile(dep, 12), tint=tint, mat=2)
    for k in range(warts):                                   # やわらかい水玉
        e, az = math.acos(1 - .86 * (k + .6) / warts), k * 2.399 + rng.normal(0, .25)
        i = int(np.argmin(np.abs(a - e)))
        c = np.array([r[i] * math.cos(az), r[i] * math.sin(az), z[i]])
        nn = np.array([math.sin(e) * math.cos(az), math.sin(e) * math.sin(az), math.cos(e) / max(dome, .3)])
        nn /= np.linalg.norm(nn)
        X = np.cross([.1, .2, 1.0], nn); X /= np.linalg.norm(X)
        s = R * rng.uniform(.07, .125) * (1 - .25 * e)
        zz = np.linspace(0, 1, 7)
        w = revolve(s * np.cos(zz * np.pi / 2) ** .6 + 1e-6, s * .42 * np.sin(zz * np.pi / 2) - s * .14, 14, wob=lambda th_, u: 1 + .12 * np.cos(2 * th_ + k) + .07 * np.cos(3 * th_ + 2 * k), mat=3, tint=rng.random())
        cap.merge(w, np.stack([X, np.cross(nn, X), nn], 1), c)
    tt = T[-1]
    X = np.cross([0, 1.0, 0], tt); X /= np.linalg.norm(X)
    M = np.stack([X, np.cross(tt, X), tt], 1) @ rotx(rng.normal(0, .10)) @ roty(rng.normal(0, .10))
    g.merge(cap, M, P[-1] - tt * (zt[0] - R * .02))
    return g


def mush_mats():
    out = []
    glow = ok(.86, .115, 78, 'mushroom_glow')
    for nm, a, b, st, bump, sc in (('NF_MushCapHoney', ok(.60, .125, 55, 'mush_cap_deep'), ok(.80, .095, 76, 'mush_cap_light'), .35, .10, 160), ('NF_MushStem', ok(.76, .045, 80), ok(.88, .035, 90, 'mush_stem'), .30, .30, 260),
                                   ('NF_MushGill', ok(.74, .06, 74), ok(.89, .045, 86, 'mush_gill'), 1.0, .1, 200), ('NF_MushWart', ok(.86, .035, 85), ok(.93, .025, 92, 'mush_wart'), .30, .3, 500),
                                   ('NF_MushCapRose', ok(.62, .095, 20, 'mush_rose_deep'), ok(.84, .055, 48, 'mush_rose_light'), .35, .1, 160)):
        m, n = material(nm)
        x = n.xyz(n.attr('lf', 'Vector'))
        P = n.obj()
        nz = n.noise(P, 90, 4)
        if 'Cap' in nm:
            f = n.m('ADD', n.rng(x[0], .05, .95, 0, 1, True), n.m('MULTIPLY', n.m('SUBTRACT', nz, .5), .55), clamp=True)
            stri = n.m('SINE', n.m('MULTIPLY', x[1], TAU * 54))
            col = n.mix(f, a, b)
            col = n.mix(n.m('MULTIPLY', n.rng(stri, .2, 1), n.rng(x[0], .62, .86, 0, .22)), col, a)
            ro, es = n.rng(n.noise(P, 240, 4), .3, .7, .34, .58), n.m('MULTIPLY', n.rng(x[0], .45, .92, .15, 1, True), st)
        elif 'Gill' in nm:
            col = n.mix(x[1], a, b)
            ro, es = .6, n.rng(x[0], .2, 1, 1.0, .55)
        else:
            col = n.mix(n.m('ADD', x[0], n.m('MULTIPLY', n.m('SUBTRACT', nz, .5), .7), clamp=True), a, b)
            ro, es = .55, n.m('MULTIPLY', n.rng(x[0], .3, 1, .15, 1), st) if 'Stem' in nm else st
        val = n.new('ShaderNodeValue', name='NF_GLOW', label='NF_GLOW')
        val.outputs[0].default_value = .15
        n.out(n('ShaderNodeBsdfPrincipled', Base_Color=col, Roughness=ro, IOR=1.42, Subsurface_Weight=.55, Subsurface_Radius=(1.0, .55, .25), Subsurface_Scale=.006, Coat_Weight=.18 if 'Cap' in nm else 0, Coat_Roughness=.2,
                Emission_Color=glow, Emission_Strength=n.m('MULTIPLY', es, val.outputs[0]), Normal=n.bump(n.noise(P, sc, 4), bump, .0006)))
        out.append(m)
    return out


if want('MUSHROOM'):
    MM = mush_mats()
    rng = np.random.default_rng(3251)
    g = Geo()
    for x_, y_, H, R, d, ln in ((0, 0, .072, .031, .80, .10), (.040, .012, .050, .024, .82, .22), (-.034, .020, .056, .022, .86, -.2), (.014, -.036, .036, .0185, .90, .22),
                                (-.022, -.026, .026, .0125, 1.0, .16), (.058, -.020, .022, .0105, 1.0, .25), (-.056, -.004, .018, .0085, 1.05, .2)):
        m_ = mushroom(rng, H, R, d, R * .30, ln, rng.random(), warts=int(9 + R * 420), gills=int(30 + R * 900))
        g.merge(m_, rotz(math.atan2(y_, x_ + 1e-6) + rng.normal(0, .3)), [x_, y_, -.003])
    emit('MUSHROOM_A', g, MM[:4])
    moss_foot('MUSHROOM_A', rng, .072, .011, .72)
    rng = np.random.default_rng(3252)
    g = Geo()
    for x_, y_, H, R, d, ln in ((0, 0, .088, .017, 1.12, .16), (.026, .008, .070, .0145, 1.15, .28), (-.022, .014, .062, .0135, 1.18, .25), (.010, -.024, .050, .012, 1.2, .3), (-.016, -.018, .038, .0095, 1.25, .3),
                                (.040, -.016, .032, .0085, 1.25, .35), (-.040, .0, .026, .007, 1.3, .35), (.020, .034, .030, .0075, 1.3, .3), (-.008, .036, .020, .006, 1.35, .3)):
        m_ = mushroom(rng, H, R, d, R * .17 + .0004, ln, rng.random(), gills=int(20 + R * 900), bell_=.9)
        g.merge(m_, rotz(math.atan2(y_, x_ + 1e-6) + rng.normal(0, .3)), [x_, y_, -.003])
    emit('MUSHROOM_B', g, [MM[4], MM[1], MM[2], MM[3]])
    moss_foot('MUSHROOM_B', rng, .058, .010, .9)


# ═════════ 苔のクッション ═════════
if want('MOSS') or want('LOG'):
    MB = moss_base_mat()
    SRC = moss_source()

if want('MOSS'):
    MML = moss_mat()
    rng = np.random.default_rng(3261)
    # A：まんじゅう形のクッション
    parts = [(0, 0, .085, .052, 0), (.095, .030, .050, .034, 1), (-.070, .070, .044, .028, 2), (.02, -.10, .040, .024, 3)]
    g, Vs, Ns = Geo(), [], []
    for x_, y_, r, h, sd in parts:
        V, Q = cushion(rng, r, h, seed=sd + 10)
        V = V + [x_, y_, 0]
        g.add(V, Q=Q)
        Vs.append(V); Ns.append(vnormals(V, Q))
    emit('MOSS_A', g, [MB])
    V, N = np.concatenate(Vs), np.concatenate(Ns)
    w = np.concatenate([np.repeat(np.linspace(0, 1, 30), 84) * p[2] ** 2 for p in parts]) * (V[:, 2] > -.001)
    w = np.where(w > 0, .35 + w * 80, 0)
    scatter_on('MOSS_A_tufts', V, N, w, .0066, rng, SRC, 6, 'MOSS_A', (.65, 1.0), .25)
    # B：背の高いスギゴケ（星形の芽）
    rng = np.random.default_rng(3262)
    ms = [moss_shoots(rng, n=3, spread=.007, h=rng.uniform(.018, .030), leaves=26, w=.00042, out=.33, curl=.3).mesh(f'NF_MossStar_{k}', [MML]) for k in range(6)]
    S2 = source('NF_MossStarSrc', ms)
    V, Q = cushion(rng, .105, .020, seed=21, ell=.8, lumps=.6)
    g = Geo().add(V, Q=Q)
    emit('MOSS_B', g, [MB])
    w = np.repeat(np.linspace(0, 1, 30), 84) * (V[:, 2] > -.002)
    w = np.where(w > 0, .3 + w, 0)
    scatter_on('MOSS_B_stars', V, vnormals(V, Q), w, .0088, rng, S2, 6, 'MOSS_B', (.6, 1.15), .9, .002)
    scatter_on('MOSS_B_floor', V, vnormals(V, Q), w, .010, rng, SRC, 6, 'MOSS_B', (.7, 1.1), .4)
    # C：這う苔の敷物。胞子体の細い柄を少し立てる
    rng = np.random.default_rng(3263)
    V, Q = cushion(rng, .165, .020, nr=44, nth=130, seed=31, ell=.72, lumps=1.1)
    g = Geo().add(V, Q=Q)
    N = vnormals(V, Q)
    for k in range(46):
        i = int(rng.integers(0, 28 * 130))
        i = i if rng.random() < .35 else int(np.argmin(np.hypot(V[:, 0] - .05 + rng.normal(0, .025), V[:, 1] - .02 + rng.normal(0, .02))))
        H = rng.uniform(.014, .026)
        l_ = rng.normal(0, .25, 2)
        t = np.linspace(0, 1, 9)[:, None]
        P = V[i] + t * [0, 0, H] + np.array([*l_, 0]) * H * t ** 2
        g.merge(rod(P, .00022, 4, mat=1, tint=.5, cap=False))
        D = np.array([l_[0] * 1.6, l_[1] * 1.6, .6]); D /= np.linalg.norm(D)
        g.merge(rod(P[-1] + np.linspace(0, 1, 6)[:, None] * D * .0026, .00062 * np.array([.4, .9, 1.05, 1, .75, .25]), 7, mat=1, tint=.9, u=np.linspace(.6, 1, 6)))
    emit('MOSS_C', g, [MB, stem_mat('NF_MossSeta', ok(.45, .11, 42, 'moss_seta'), ok(.55, .10, 65), .45, 200)])
    w = np.repeat(np.linspace(0, 1, 44), 130) * (V[:, 2] > -.002)
    w = np.where(w > 0, .35 + w, 0)
    scatter_on('MOSS_C_tufts', V, N, w, .0072, rng, SRC, 6, 'MOSS_C', (.6, 1.1), .35)


# ═════════ 落ち葉と小枝 ═════════
TULIP = np.array([(.0, .02), (.05, .14), (.10, .30), (.20, .43), (.30, .47), (.36, .40), (.46, .30), (.55, .29), (.66, .34), (.84, .41), (.95, .40), (.92, .26), (.86, .12), (.83, 0)])
MAPLE = np.array([(-.04, .06), (-.10, .20), (-.02, .33), (.04, .44), (.12, .40), (.20, .43), (.24, .34), (.33, .40), (.38, .52), (.48, .53), (.52, .62), (.60, .57), (.72, .58), (.64, .46), (.62, .36), (.50, .24), (.46, .13),
                  (.60, .16), (.66, .23), (.74, .18), (.84, .15), (.90, .07), (1.0, 0)])


def dry_leaf(rng, kind, L):
    """枯れ葉1枚：輪郭→葉脈→丸まり→波打ち。長さ L、付け根が原点、+x が葉先"""
    if kind == 'tulip':
        o = smooth_poly(sym(TULIP, rng), 5, 2)
        g = polar_leaf(o - [.40, 0], [0, 2.2, -2.2, .72, -.72, np.pi - 1e-3], 9, 120, pinnate=True)
        V = g.co; V[:, 0] += .40; g.co = V
        g.pack().L[0][:, 0] += .40
    elif kind == 'maple':
        g = polar_leaf(smooth_poly(sym(MAPLE, rng), 4, 1), [0, .82, -.82, 1.75, -1.75], 10, 156)
    else:
        nt_ = 15
        x = np.linspace(0, 1, nt_ * 2 + 1)
        w = (.255 if kind == 'beech' else .30) * np.sin(np.pi * np.clip(x, 0, 1) ** .86) ** .82 * (1 - .25 * x) * (1 + .035 * np.where(np.arange(len(x)) % 2, 1, -1)) + .001
        g = strip(x, w, w, cols=(-1, -.72, -.42, -.14, 0, .14, .42, .72, 1), shear=.16)
    V = g.co
    s = rng.uniform(0, 200)
    lf = g.pack().L[0]
    # 側脈ごとの波板＋縁の波
    ph = lf[:, 0] * 8 - np.abs(lf[:, 1]) * 1.2
    r2 = V[:, 1] ** 2
    V[:, 2] += .010 * np.cos(ph * TAU) * smooth(.1, .6, np.abs(lf[:, 1]))
    V[:, 2] += rng.uniform(.03, .08) * fbm(np.stack([V[:, 0] * 2.6 + s, V[:, 1] * 2.6, 0 * r2], -1), 3, 7) * (.25 + 2.2 * np.sqrt(r2 + 1e-6))
    # 主脈まわりに丸める（根元から先へ強さが変わる）
    k0, k1 = rng.uniform(.2, 1.7) * rng.choice([1, 1, 1, -1]), rng.uniform(.4, 3.0)
    K = k0 + (k1 * np.sign(k0) - k0) * smooth(.2, 1, V[:, 0]) + .6 * np.sign(V[:, 1]) * rng.normal(0, 1)
    K = np.where(np.abs(K) < .05, .05, K)
    y, zc = V[:, 1], V[:, 2]
    A = K * y
    V[:, 1] = np.sin(A) / K - np.sin(A) * zc
    V[:, 2] = (1 - np.cos(A)) / K + np.cos(A) * zc
    b0, b1, tw = rng.normal(.05, .15), rng.normal(0, .55), rng.normal(0, .35)
    x0 = V[:, 0].min()
    V[:, 0] -= x0
    V = bend(V, V[:, 0].max(), lambda t: b0 + b1 * t, rng.normal(0, .15), lambda t: tw * t, n=24)
    g.co = V * L
    t = np.linspace(0, 1, 9)                                 # 葉柄
    pl = L * (.75 if kind in ('tulip', 'maple') else .13)
    c1, c2 = rng.normal(0, .3), rng.normal(.1, .25)
    i0 = int(np.argmin(np.abs(lf[:, 0]) + np.abs(lf[:, 1])))
    p0 = g.co[i0].copy()
    P = p0 + np.stack([-t * pl, c1 * pl * t ** 2, c2 * pl * t ** 2], -1)
    g.merge(rod(P, np.linspace(.0007, .0011, 9), 5, mat=1, tint=.5, age=.8))
    return g


def twig(rng, L, R, forks=2):
    """折れた小枝：節で少しずつ曲がる"""
    n = 26
    d = np.cumsum(rng.normal(0, .09, (n, 2)), 0) * 1.0
    k = rng.choice(n, 4)
    d[k.min():] += rng.normal(0, .22, 2)
    P = np.concatenate([[[0, 0, 0]], np.cumsum(np.stack([np.ones(n), d[:, 0], d[:, 1] * .25], -1), 0) * L / n])
    r = R * np.linspace(1, .45, n + 1) * (1 + .10 * rng.normal(0, 1, n + 1)) * (1 + .35 * (np.arange(n + 1) % 6 == 3))
    g = rod(P, r, 8, mat=2, tint=rng.random())
    for f in range(forks):
        i = int(rng.integers(6, n - 4))
        a = rng.choice([-1, 1]) * rng.uniform(.5, .95)
        s = twig(rng, L * rng.uniform(.2, .42), r[i] * .7, 0)
        g.merge(s, rotz(math.atan2(d[i, 0], 1) + a) @ roty(rng.normal(-.1, .1)), P[i])
    return g


class Pile:
    """高さ地図を使い、先に置いた物の上へ軽く重ねる"""

    def __init__(s, r=.5, n=260):
        s.r, s.n, s.H = r, n, np.zeros((n, n))

    def ij(s, V):
        return tuple(np.clip(((V[:, k] + s.r) / (2 * s.r) * s.n).astype(int), 0, s.n - 1) for k in (0, 1))

    def drop(s, V, soft=.30, thick=.0008, dig=.006):
        """なめらかにした高さ地図の上へ落とす。めり込みは dig まで持ち上げ、形を引き伸ばさない"""
        i, j = s.ij(V)
        Hs = s.H
        for _ in range(5):
            Hs = .5 * Hs + .125 * (np.roll(Hs, 1, 0) + np.roll(Hs, -1, 0) + np.roll(Hs, 1, 1) + np.roll(Hs, -1, 1))
        g_ = Hs[i, j]
        V = V.copy()
        V[:, 2] -= np.quantile(V[:, 2] - g_, soft)
        V[:, 2] += np.clip(g_ + thick - V[:, 2], 0, dig)
        V[:, 2] = np.where(V[:, 2] < .0012, .0012 + (V[:, 2] - .0012) * .12, V[:, 2])
        np.maximum.at(s.H, (i, j), np.minimum(V[:, 2], Hs[i, j] + .009))
        return V


def litter_mats():
    m = leaf_mat('NF_LitterLeaf', ok(.37, .050, 58, 'litter_a'), ok(.52, .065, 72, 'litter_b'), ok(.60, .06, 70), ok(.42, .06, 58), nv=8, slope=1.2, vw=.045, lw=.09, lat=.40, midk=.85, rough=.55, sss=.30, aged=False, mott=.6, bump=.7, bdist=.001)
    # 個体差で色を広げる（黄土・赤茶・こげ茶・少し緑の残る葉）
    n = NT(m.node_tree, clear=False)
    b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    old = b.inputs['Base Color'].links[0].from_socket
    t = n.xyz(n.attr('lf', 'Vector'))[2]
    P = n.obj()
    hue = n.ramp(n.m('FRACT', n.m('MULTIPLY', t, 7.31)), [(0, ok(.36, .045, 52, 'litter_umber')), (.30, ok(.49, .062, 66, 'litter_tan')), (.52, ok(.41, .072, 42, 'litter_russet')), (.70, ok(.56, .080, 80, 'litter_gold')), (.86, ok(.45, .060, 102, 'litter_olive')), (1, ok(.30, .032, 45))])
    c = n.mix(.70, old, hue)
    sp = n.rng(n.voro(P, 150), .10, .22, 1, 0)
    c = n.mix(n.m('MULTIPLY', sp, n.rng(n.noise(P, 30, 3), .5, .65, 0, .75)), c, ok(.24, .035, 45))
    c = n.mix(n.rng(n.noise(P, 14, 4), .45, .75, 0, .55), c, ok(.29, .04, 50))
    n.put(b.inputs['Base Color'], c)
    m2, n = material('NF_Twig')
    P = n.obj()
    c = n.mix(n.noise(P, 70, 5), ok(.27, .03, 55, 'twig_dark'), ok(.45, .04, 70, 'twig_light'))
    c = n.mix(n.rng(n.noise(P, 16, 3), .56, .66, 0, .6), c, ok(.46, .07, 128))
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=c, Roughness=.85, Normal=n.bump(n.noise(P, 260, 5), .8, .001)))
    return [m, stem_mat('NF_LitterStem', ok(.38, .06, 52), ok(.47, .08, 62), .6, 100), m2]


if want('LITTER'):
    ML = litter_mats()
    for nm, sd, nl, nt_, rr, el, mixk in (('LITTER_A', 3271, 46, 7, .21, 1.0, (.42, .28, .30)), ('LITTER_B', 3272, 58, 5, .26, .8, (.20, .40, .40)), ('LITTER_C', 3273, 32, 9, .24, .55, (.35, .20, .45))):
        rng = np.random.default_rng(sd)
        g, pile = Geo(), Pile(.5)
        order = ['t'] * (nt_ // 2) + ['l'] * nl + ['t'] * (nt_ - nt_ // 2)
        mid_ = order[nt_ // 2:]
        order = order[:nt_ // 2] + list(rng.permutation(mid_))
        for k in order:
            a, q = rng.uniform(0, TAU), rng.uniform(0, 1) ** .62
            c = np.array([math.cos(a) * q * rr, math.sin(a) * q * rr * el, 0])
            if k == 't':
                L = rng.uniform(.10, .30)
                o = twig(rng, L, rng.uniform(.0016, .0040), int(rng.integers(0, 3)))
                V = o.co @ rotz(rng.uniform(0, TAU)).T + c * .7 - [L * .2, 0, 0]
                V[:, 2] += rng.normal(0, .02) * (V[:, 0] - c[0])
                o.co = pile.drop(V, .10, .0)
                g.merge(o)
            else:
                kind = rng.choice(['tulip', 'maple', 'beech' if rng.random() < .6 else 'birch'], p=mixk)
                L = {'tulip': rng.uniform(.075, .125), 'maple': rng.uniform(.058, .090), 'beech': rng.uniform(.055, .095), 'birch': rng.uniform(.045, .075)}[kind]
                o = dry_leaf(rng, kind, L)
                fl = rng.random() < .42                       # 裏返し
                M = rotz(rng.uniform(0, TAU)) @ rotx((math.pi if fl else 0) + rng.normal(0, .09)) @ roty(rng.normal(0, .09))
                o.co = pile.drop((o.co - o.co.mean(0)) @ M.T + c)
                g.merge(o, tint=rng.random())
        emit(nm, g, ML)


# ═════════ 倒木 ═════════
if want('LOG'):
    rng = np.random.default_rng(3281)
    nx, nt_ = 560, 240
    Lg, R0 = 2.2, .150
    x = np.linspace(0, 1, nx)
    th = np.linspace(0, TAU, nt_, endpoint=False)
    X, TH = np.meshgrid(x, th, indexing='ij')
    cx = np.stack([(x - .5) * Lg, .055 * np.sin(x * 2.8 + .3) - .03, .128 + .018 * np.sin(x * 4 + 1)], -1)
    Rr = R0 * (1.10 - .20 * x)[:, None] * (1 + .05 * np.cos(2 * TH + 1.2 + X * 2) + .03 * np.cos(3 * TH + X * 5))
    C = np.stack([np.cos(TH) * R0 * 1.0, np.sin(TH) * R0 * 1.0, X * Lg], -1)
    # 樹皮：縦長の菱形の板が組み合う割れ目。長さ方向に伸ばした2枚のうねりの谷で作る
    wv = np.stack([fbm(C * [8, 8, 3.2] + k * 5, 3, 41 + k) for k in range(3)], -1)
    _, e1_, id1 = worley(C * [36, 36, 6.2] + wv * [.75, .75, 1.0], 51)
    _, e2_, id2 = worley(C * [70, 70, 20] + wv * [1.2, 1.2, 1.6] + 9, 52)
    thin = .10 + .10 * (vnoise(C * [12, 12, 5], 54) * .5 + .5)          # 割れ目の幅は場所で変わる
    plate = smooth(.0, 1, e1_ / thin) ** .7 * (.80 + .20 * id1) - .16 * (1 - smooth(.0, .10, e2_)) * smooth(.3, .8, id2)
    plate = np.clip(plate + .10 * fbm(C * [44, 44, 7], 3, 55), 0, 1.1)   # 板の表面の縦の繊維
    fine = fbm(C * [90, 90, 26], 3, 53)
    # 樹皮がはがれて木肌の出た所
    bare = smooth(.16, .34, fbm(C * [4.2, 4.2, 1.7] + 3.3, 3, 61) - .10 * np.cos(TH - .6))
    bare *= smooth(.02, .06, X) * (1 - smooth(.94, .98, X)) * 1.0
    knot = np.zeros_like(X)
    for kx, kt, kr in ((.30, 1.9, .050), (.71, .7, .035), (.55, 4.2, .040)):
        d = np.sqrt(((X - kx) * Lg) ** 2 + (np.angle(np.exp(1j * (TH - kt))) * R0) ** 2)
        knot += .022 * np.exp(-(d / kr) ** 2) - .020 * np.exp(-(d / (kr * .38)) ** 2)
    wood = .0016 * fbm(C * [120, 120, 5], 3, 63) + .0030 * fbm(C * [30, 30, 2.5], 2, 64)
    h = (1 - bare) * (.0115 * plate + .0016 * fine) + bare * (wood - .003) + knot + .010 * fbm(C * [5, 5, 2.2], 3, 65)
    upz = np.sin(TH)
    mf = fbm(C * [6, 6, 3.6] + 11, 4, 66)
    moss = smooth(.10, .62, upz + .55 * mf - .05) * (1 - .8 * bare)
    h = h * (1 - .55 * moss) + moss * (.010 + .010 * fbm(C * [16, 16, 14], 3, 67))
    R = Rr + h
    T_, N_, B_ = frames(cx, (0, 0, 1))
    V = cx[:, None] + R[..., None] * (N_[:, None] * np.sin(TH)[..., None] - B_[:, None] * np.cos(TH)[..., None])
    # 折れ口：縁を不ぞろいにして中心へ閉じる
    ends = []
    for e, i in ((-1, 0), (1, nx - 1)):
        cs = np.stack([np.cos(th), np.sin(th), 0 * th + 4 * e], -1)
        jag = .016 * fbm(cs * 1.5, 3, 71) + .030 * e * np.sin(th + .9) + .006 * np.abs(vnoise(cs * 9, 72))
        fall = np.exp(-np.arange(nx) / 22.0) if e < 0 else np.exp(-(nx - 1 - np.arange(nx)) / 22.0)
        V += (T_[i] * e)[None, None] * (jag[None] * fall[:, None])[..., None]
        q = np.linspace(1, 0, 46)[1:]
        rim = V[i]
        c_ = rim.mean(0)
        sm = rim.copy()                                      # 内側へ行くほど樹皮の凹凸を消し、なめらかな断面にする
        for _ in range(160):
            sm = .5 * sm + .25 * (np.roll(sm, 1, 0) + np.roll(sm, -1, 0))
        kq = smooth(.90, 1.0, q)[:, None, None]
        ring = c_ + ((rim - c_)[None] * kq + (sm - c_)[None] * (1 - kq)) * q[:, None, None]
        qx = np.stack([q[:, None] * np.cos(th), q[:, None] * np.sin(th), 0 * q[:, None] * th + 3 * e], -1)
        wq = q[:, None] + .035 * fbm(qx * 2.2, 3, 73)                       # 年輪のゆがみ
        inn = np.minimum(1, (1 - q) * 9)[:, None]
        h_ = -.007 * inn + .0035 * fbm(qx * 3.0, 4, 74) + .0010 * np.sin(wq * 74) + .0011 * fbm(qx * [14, 14, 1], 3, 75)
        for tk, wd, dp, rq0 in ((.4, .030, .020, .15), (2.1, .022, .014, .35), (3.5, .034, .024, .10), (4.6, .018, .010, .45), (5.6, .024, .016, .25)):
            da = np.angle(np.exp(1j * (th + .20 * np.sin(q[:, None] * 5 + tk) - tk))) * q[:, None]
            h_ -= dp * np.exp(-(np.abs(da) / wd) ** 1.3) * smooth(rq0, rq0 + .25, q[:, None]) * inn
        h_ -= .045 * smooth(.42, .10, q[:, None] + .10 * fbm(qx * 3.4, 3, 76)) * (1 + .25 * fbm(qx * 8, 3, 77))   # 朽ちた芯
        ring = ring + (T_[i] * e) * h_[..., None]
        ends.append((ring, i, e))
    g = Geo()
    Vv = V.reshape(-1, 3)
    Q = grid_faces(nx, nt_, close_v=True)
    if np.einsum('ij,ij->i', vnormals(Vv, Q)[::97], (V - cx[:, None]).reshape(-1, 3)[::97]).mean() < 0:
        Q = Q[:, ::-1]
        fl = True
    else:
        fl = False
    fc = np.stack([bare.ravel(), moss.ravel(), plate.ravel()], -1)
    g.add(Vv, Q=Q, u=fc[:, 0], v=fc[:, 1], tint=fc[:, 2])
    N = vnormals(Vv, Q)
    for ring, i, e in ends:
        k = len(ring)
        A = np.concatenate([V[i][None], ring]).reshape(-1, 3)
        q = np.linspace(1, 0, 46)
        F = grid_faces(k + 1, nt_, close_v=True)
        if vnormals(A, F)[nt_ * 5:nt_ * 25].mean(0) @ (T_[i] * e) < 0:
            F = F[:, ::-1]
        g.add(A, Q=F, u=np.repeat(q, nt_), v=np.tile(th / TAU, k + 1), tint=.5, mat=1)
    # 折れた枝の付け根
    for kx, kt, L_, r_ in ((.30, 1.9, .13, .026), (.71, .7, .07, .017)):
        i = int(kx * (nx - 1))
        o = N_[i] * math.sin(kt) - B_[i] * math.cos(kt)
        D = o + T_[i] * .55
        D /= np.linalg.norm(D)
        t = np.linspace(0, 1, 40)
        ss = 40
        a = np.linspace(0, TAU, ss, endpoint=False)
        E = np.cross(D, [0, .3, 1.0]); E /= np.linalg.norm(E)
        F_ = np.cross(D, E)
        b0 = cx[i] + o * R0 * .90
        cc = b0 + D * (t[:, None] * L_) + np.array([0, 0, .02]) * t[:, None] ** 2
        rr_ = r_ * (1 + .9 * np.exp(-t * 6) - .25 * t)[:, None] * (1 + .10 * np.abs(vnoise(np.stack([np.cos(a) * 3 + 0 * t[:, None], np.sin(a) * 3 + 0 * t[:, None], t[:, None] * 3 + 0 * a], -1), 81)) * 1.6)
        jag = (.018 * np.abs(vnoise(np.stack([np.cos(a) * 4, np.sin(a) * 4, 0 * a + kx], -1), 82)))[None] * (t[:, None] ** 12)
        W = cc[:, None] + rr_[..., None] * (E * np.cos(a)[None, :, None] + F_ * np.sin(a)[None, :, None]) + D * jag[..., None]
        q = np.linspace(1, 0, 10)[1:]
        end = cc[-1] - D * .004 + (W[-1] - (cc[-1] - D * .004))[None] * q[:, None, None]
        end = end + D * (.006 * fbm(np.stack([q[:, None] * np.cos(a) * 5, q[:, None] * np.sin(a) * 5, 0 * q[:, None] * a], -1), 3, 83))[..., None]
        Fq = grid_faces(40, ss, close_v=True)
        Wf = W.reshape(-1, 3)
        if np.einsum('ij,ij->i', vnormals(Wf, Fq), (W - cc[:, None]).reshape(-1, 3)).mean() < 0:
            Fq = Fq[:, ::-1]
        g.add(Wf, Q=Fq, u=0, v=.15, tint=np.clip(np.abs(vnoise(Wf * 60, 84)) * 2, 0, 1))
        En = np.concatenate([W[-1][None], end]).reshape(-1, 3)
        Fe = grid_faces(10, ss, close_v=True)
        if vnormals(En, Fe).mean(0) @ D < 0:
            Fe = Fe[:, ::-1]
        g.add(En, Q=Fe, u=np.repeat(np.linspace(1, 0, 10), ss), v=0, mat=1)
    m, n = material('NF_LogBark')
    x_ = n.xyz(n.attr('lf', 'Vector'))
    P = n.obj()
    S = n.vm('MULTIPLY', P, (1.0, 6.0, 6.0))
    fib = n.noise(n.vm('MULTIPLY', P, (3.0, 70.0, 70.0)), 1.6, 5)
    bk = n.mix(n.m('ADD', n.m('MULTIPLY', x_[2], .75), n.m('MULTIPLY', n.m('SUBTRACT', n.noise(P, 38, 5), .5), .7), clamp=True), ok(.20, .022, 48, 'bark_deep'), ok(.44, .028, 66, 'bark_light'))
    bk = n.mix(n.rng(n.noise(P, 9, 4), .48, .68, 0, .55), bk, ok(.47, .025, 110, 'bark_lichen'))
    wd = n.mix(fib, ok(.33, .030, 58, 'wood_dark'), ok(.50, .032, 72, 'wood_light'))
    wd = n.mix(n.rng(n.noise(P, 12, 3), .45, .7, 0, .6), wd, ok(.33, .035, 52))
    c = n.mix(n.rng(n.m('ADD', x_[0], n.m('MULTIPLY', n.m('SUBTRACT', n.noise(P, 55, 4), .5), .5)), .35, .60, 0, 1, True), bk, wd)
    ms_ = n.rng(n.m('ADD', x_[1], n.m('MULTIPLY', n.m('SUBTRACT', n.noise(P, 60, 4), .5), .7)), .22, .50, 0, 1, True)
    c = n.mix(ms_, c, n.mix(n.noise(P, 30, 4), ok(.20, .035, 100), ok(.30, .06, 118)))
    crk = n.voro(n.vm('ADD', n.vm('MULTIPLY', P, (22.0, 95.0, 95.0)), n.vm('MULTIPLY', n.noise(P, 40, 3, col=True), (1.4, 1.4, 1.4))), 1.0, 'DISTANCE_TO_EDGE')
    crk = n.rng(crk, 0.0, .09, 0, 1, True)
    c = n.mix(n.m('MULTIPLY', n.m('SUBTRACT', 1.0, crk), n.m('MULTIPLY', n.m('MULTIPLY', n.m('SUBTRACT', 1.0, ms_), .55), n.rng(n.noise(P, 26, 3), .42, .62))), c, ok(.18, .02, 48))
    hh = n.m('ADD', n.m('ADD', n.m('MULTIPLY', n.noise(P, 130, 5), .5), n.m('MULTIPLY', fib, .8)), n.m('MULTIPLY', crk, n.rng(n.noise(P, 26, 3), .42, .62, .05, .6)))
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=c, Roughness=n.mixf(ms_, .78, .95), Normal=n.bump(hh, .8, .0025)))
    m2, n = material('NF_LogWood')
    x_ = n.xyz(n.attr('lf', 'Vector'))
    P = n.obj()
    wq = n.m('ADD', x_[0], n.m('MULTIPLY', n.m('SUBTRACT', n.noise(P, 9, 3), .5), .10))
    rg = n.m('SINE', n.m('ADD', n.m('MULTIPLY', wq, 190), n.m('MULTIPLY', n.noise(P, 30, 3), 3)))
    c = n.mix(n.rng(rg, -.6, 1, 0, .55), ok(.50, .045, 68, 'wood_ring'), ok(.38, .045, 55))
    c = n.mix(n.rng(n.noise(P, 26, 5), .40, .70, 0, .70), c, ok(.42, .022, 80, 'wood_grey'))
    c = n.mix(n.rng(n.m('ADD', x_[0], n.m('MULTIPLY', n.m('SUBTRACT', n.noise(P, 20, 4), .5), .4)), .52, .18, 0, .9, True), c, ok(.23, .030, 48, 'wood_rot'))
    c = n.mix(n.rng(x_[0], .90, .97, 0, .9), c, ok(.24, .025, 50))
    up_ = n.rng(n.m('ADD', n.xyz(P)[2], n.m('MULTIPLY', n.noise(P, 40, 4), .10)), .25, .31, 0, .8, True)
    c = n.mix(up_, c, ok(.33, .065, 118))
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=c, Roughness=.9, Normal=n.bump(n.m('ADD', n.noise(P, 160, 5), n.m('MULTIPLY', rg, .16)), .7, .0016)))
    emit('LOG_A', g, [m, m2])
    w = np.clip(moss.ravel() - .16, 0, 1) * (Vv[:, 2] > .02) * (1 - smooth(.15, .45, bare.ravel()))
    scatter_on('LOG_A_moss', Vv, N, w, .0088, rng, SRC, 6, 'LOG_A', (.75, 1.35), .30, .0020)


# ═════════ スイレン ═════════
def lily_pad(rng, D, notch, gap, seed):
    """葉1枚：厚みのある円盤、切れ込み、放射状の脈、波打つ縁、下へ伸びる柄。切れ込みは +x"""
    Rm = D / 2
    nth, nr = 200, 26
    a0 = gap
    th = np.linspace(a0, TAU - a0, nth)
    # 切れ込みの両端は丸い耳になる
    ed = np.minimum(th - a0, TAU - a0 - th)
    R = Rm * (1 + .025 * np.sin(2 * th + seed) + .018 * np.sin(3 * th + 2 * seed) + .010 * fbm(np.stack([np.cos(th) * 4, np.sin(th) * 4, 0 * th + seed], -1), 3, seed))
    R = R * (1 - .16 * np.exp(-ed / .10)) * (1 + .05 * np.exp(-((ed - .25) / .16) ** 2))
    for _ in range(int(rng.integers(1, 4))):                 # 虫食いの小さな欠け
        c = rng.uniform(a0 + .4, TAU - a0 - .4)
        R = R * (1 - rng.uniform(.03, .07) * np.exp(-((th - c) / rng.uniform(.03, .06)) ** 4))
    q = np.linspace(0, 1, nr) ** .9
    ph = rng.uniform(0, TAU, 4)
    wave = .0022 + .0014 * np.sin(4 * th + ph[0]) + .0012 * np.sin(7 * th + ph[1]) + .0008 * np.sin(11 * th + ph[2]) + .0008 * np.sin(2 * th + ph[3])
    wave = np.clip(wave, .0002, .0058)
    Q_, TH = q[:, None], th[None]
    # 切れ込みに沿う線は中心の少し手前で合わさる：角度を中心に向けて縮める
    cl = 1 - (1 - np.clip(Q_ / .10, 0, 1)) * .0
    ang = np.pi + (TH - np.pi) * cl
    X, Y = Q_ * R * np.cos(ang), Q_ * R * np.sin(ang)
    nv = 11
    vein = np.abs(((TH - a0) / (TAU - 2 * a0) * nv * 2) % 1 - .5) * 2
    Z = .0018 + wave[None] * smooth(.78, 1, Q_) ** 1.5 + .0011 * vein * smooth(.05, .4, Q_) * (1 - .3 * Q_) + .0013 * fbm(np.stack([X / Rm * 3, Y / Rm * 3, 0 * X + seed], -1), 4, seed + 5) + .0006 * np.abs(vnoise(np.stack([X / Rm * 9, Y / Rm * 9, 0 * X + seed], -1), 9)) * Q_
    Z -= .0007 * np.exp(-(Q_ / .06) ** 2)
    g = Geo()
    U, A = np.broadcast_to(Q_, X.shape), np.broadcast_to((TH - np.pi) / (np.pi - a0), X.shape)
    ti = rng.random()
    F = grid_faces(nr, nth)
    top = np.stack([X, Y, Z], -1)
    # 縁を丸く回り込ませて裏面へ続ける
    out = np.stack([np.cos(ang[-1]), np.sin(ang[-1]), 0 * th], -1)
    lip1 = top[-1] + out * .0005 - [0, 0, .0005]
    lip2 = top[-1] + out * .0002 - [0, 0, .0011]
    bq = q[::-1]
    bot = np.stack([bq[:, None] * R * .997 * np.cos(ang[-1]), bq[:, None] * R * .997 * np.sin(ang[-1]), np.interp(np.tile(bq[:, None], (1, nth)), [0, 1], [0, 0])], -1)
    jj = np.arange(nth)
    for k, b in enumerate(bq):
        i = min(int(np.searchsorted(q, b)), nr - 1)
        bot[k, :, 2] = top[i, :, 2] - .0012 - .0010 * (1 - b)
    allv = np.concatenate([top, lip1[None], lip2[None], bot], 0)
    nn_ = len(allv)
    F = grid_faces(nn_, nth)
    uu = np.concatenate([q, [1, 1], bq])
    aa = (th - np.pi) / (np.pi - a0)
    rowm = np.zeros((nn_ - 1) * (nth - 1), int)
    rowm[(nr + 0) * (nth - 1):] = 1
    V = allv.reshape(-1, 3)
    g.add(V, Q=F[rowm == 0], u=np.repeat(uu, nth), v=np.tile(aa, nn_), tint=ti, mat=0)
    g.Q.append(F[rowm == 1]); g.MQ.append(np.full((rowm == 1).sum(), 1, np.int32))
    e1 = np.arange(nr) * nth                                  # 切れ込みの側面をふさぐ
    side = []
    ib = np.array([nr + 2 + int(np.argmin(np.abs(bq - x))) for x in q]) * nth
    for off, fl in ((0, 0), (nth - 1, 1)):
        s_ = np.stack([e1[:-1] + off, e1[1:] + off, ib[1:] + off, ib[:-1] + off], -1)
        side.append(s_ if fl else s_[:, ::-1])
    g.Q.append(np.concatenate(side)); g.MQ.append(np.ones(2 * (nr - 1), np.int32))
    n_ = 30                                                   # 葉柄
    t = np.linspace(0, 1, n_)
    b = rng.uniform(0, TAU)
    amp = rng.uniform(.04, .09)
    P = np.stack([math.cos(b) * amp * t ** 1.6 + .012 * np.sin(5 * t), math.sin(b) * amp * t ** 1.6 + .010 * np.sin(4 * t + 1) - .0084 * t, -.001 - .30 * t], -1)
    g.merge(rod(P, np.linspace(.0026, .0021, n_) * (D / .16) ** .4, 9, mat=2, tint=.5))
    return g


def lily_mats():
    # 表：二又に分かれる放射脈を角度と半径から計算
    m, n = material('NF_LilyPad')
    x = n.xyz(n.attr('lf', 'Vector'))
    r, a, t = x[0], x[1], x[2]
    P = n.obj()
    nz = n.noise(P, 34, 4)
    aw = n.m('ADD', n.m('MULTIPLY', a, 11.0), n.m('MULTIPLY', n.m('SUBTRACT', nz, .5), .30))
    p = n.m('ABSOLUTE', n.m('SUBTRACT', n.m('FRACT', aw), .5))
    f1 = n.rng(r, .30, .72, 0, .25, True)
    d1 = n.m('ABSOLUTE', n.m('SUBTRACT', p, f1))
    f2 = n.rng(r, .62, .95, 0, .11, True)
    d2 = n.m('ABSOLUTE', n.m('SUBTRACT', d1, f2))
    dist = n.m('MULTIPLY', d2, r)
    vein = n.m('MULTIPLY', n.rng(dist, .003, .017, 1, 0, True), n.rng(r, .02, 1.0, 1, .30))
    rnd = n.new('ShaderNodeObjectInfo').outputs['Random']
    f = n.m('ADD', n.m('ADD', n.m('MULTIPLY', t, .4), n.m('MULTIPLY', rnd, .6)), n.m('MULTIPLY', n.m('SUBTRACT', n.noise(P, 12, 4), .5), .9), clamp=True)
    c = n.mix(f, ok(.38, .085, 140, 'pad_dark'), ok(.54, .125, 126, 'pad_light'))
    c = n.mix(n.m('MULTIPLY', vein, .42), c, ok(.64, .11, 118, 'pad_vein'))
    red = n.rng(n.m('ADD', r, n.m('MULTIPLY', n.m('SUBTRACT', n.noise(P, 18, 3), .5), .30)), .88, 1.04, 0, .85, True)
    c = n.mix(n.m('MULTIPLY', red, n.rng(rnd, 0, 1, .55, 1.0)), c, ok(.40, .095, 32, 'pad_rim'))
    c = n.mix(n.rng(r, .10, .02, 0, .8), c, ok(.56, .11, 70))
    c = n.mix(n.rng(n.noise(P, 70, 5, .7), .42, .72, 0, .32), c, ok(.36, .07, 120))
    sp = n.m('MAXIMUM', n.m('MULTIPLY', n.rng(n.voro(P, 62), .10, .19, 1, 0), n.rng(n.noise(P, 21, 2), .46, .56, 0, 1)), n.m('MULTIPLY', n.rng(n.voro(P, 210), .13, .24, 1, 0), n.rng(n.noise(P, 33, 2), .50, .60, 0, .7)))
    c = n.mix(n.m('MULTIPLY', sp, .85), c, ok(.27, .045, 45, 'pad_spot'))
    yel = n.rng(n.noise(P, 9, 3), .60, .78, 0, .7)
    c = n.mix(n.m('MULTIPLY', yel, n.rng(rnd, .55, .9)), c, ok(.66, .13, 92, 'pad_yellow'))
    h = n.m('ADD', n.m('MULTIPLY', vein, -.45), n.m('MULTIPLY', n.noise(P, 420, 3), .16))
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=c, Roughness=n.m('ADD', .25, n.m('ADD', n.m('MULTIPLY', nz, .16), n.m('MULTIPLY', sp, .3))), IOR=1.48, Subsurface_Weight=.18, Subsurface_Radius=(.6, 1.0, .25), Subsurface_Scale=.0025,
            Coat_Weight=.15, Coat_Roughness=.16, Normal=n.bump(h, .5, .0008)))
    m2, n = material('NF_LilyPadUnder')
    P = n.obj()
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=n.mix(n.noise(P, 30, 3), ok(.36, .09, 18, 'pad_under'), ok(.46, .09, 40)), Roughness=.45))
    m3 = stem_mat('NF_LilyStalk', ok(.44, .09, 45, 'lily_stalk'), ok(.36, .075, 38), .4, 40)
    return [m, m2, m3]


def lily_petal(rng, L, W, p0, curl, cup, tint, mat=0, point=1.0):
    x = 1 - (1 - np.linspace(0, 1, 26)) ** 1.25
    w = W * (.34 + .66 * np.sin(np.pi * np.clip(x * .80 + .10, 0, 1)) ** 1.1) * (1 - x ** (3.4 * point)) ** .8 + 2e-5
    ph = rng.uniform(0, TAU)
    g = strip(x * L, w, w, cols=(-1, -.8, -.55, -.28, 0, .28, .55, .8, 1), tint=tint, mat=mat,
              z=lambda u, v, y: cup * np.abs(y) * np.abs(v) ** .8 * (1 - .25 * u) + .0007 * np.sin(u * 8 + ph) * v ** 2 - .0006 * np.exp(-(v / .16) ** 2) * (1 - u))
    tw = rng.normal(0, .08)
    e = rng.normal(0, .10)
    return g.bend(L, lambda t: p0 + curl * smooth(0, .75, t) - (.35 + e) * smooth(.72, 1.05, t), rng.normal(0, .05), lambda t: tw * t, n=32)


def lily_flower(rng, op, S=1.0):
    """op=1 で全開、0.45 で半開き"""
    g = Geo()
    hub = .0085 * S
    whorls = [(4, .052, .0110, 3, 6, .55, 1, 0), (5, .056, .0128, 9, 12, .60, 0, .12), (6, .055, .0120, 22, 14, .62, 0, .38), (6, .050, .0105, 34, 12, .66, 0, .62), (5, .042, .0085, 46, 10, .70, 0, .85)]
    k0 = 0
    for w, (n_, L, W, el, cu, cup, m_, ti) in enumerate(whorls):
        el2 = el + (1 - op) * (62 - .45 * el) * (0.72 if m_ else 1)
        for k in range(n_):
            a = k * TAU / n_ + w * 1.05 + k0 + rng.normal(0, .06)
            p = lily_petal(rng, L * S * rng.uniform(.94, 1.05), W * S * rng.uniform(.95, 1.06), rad(el2 + rng.normal(0, 3.0)), rad(cu + (1 - op) * 16), cup, np.clip(ti + rng.normal(0, .05), 0, 1), mat=m_, point=1.0 if not m_ else .9)
            r = hub * (1 - .13 * w)
            g.merge(p, rotz(a), [math.cos(a) * r, math.sin(a) * r, .002 * S + .0014 * S * w])
        k0 += .35
    if op > .4:                                              # おしべ：外は平たく、内ほど細く内へ曲がる
        for ring, (n_, L, W, el, r) in enumerate(((14, .0235, .0019, 58, .0068), (16, .0205, .0014, 68, .0058), (16, .0170, .0011, 78, .0048), (13, .0130, .0009, 88, .0038))):
            for k in range(n_):
                a = (k + .5 * (ring % 2)) * TAU / n_ + rng.normal(0, .07)
                x = np.linspace(0, 1, 10)
                w_ = W * S * (.8 + .35 * np.sin(np.pi * x)) * (1 - x ** 8)
                p = strip(x * L * S, w_ + 1e-5, cols=(-1, -.5, 0, .5, 1), z=lambda u, v, y: -.55 * np.abs(y), tint=rng.random(), mat=2)
                c = rng.uniform(.5, 1.0) + ring * .16
                e0 = rad(el - 16 * op + rng.normal(0, 4))
                p.bend(L * S, lambda t: e0 + c * t ** 1.4, rng.normal(0, .1), n=16)
                g.merge(p, rotz(a), [math.cos(a) * r * S, math.sin(a) * r * S, .0065 * S])
        q = np.linspace(0, 1, 12)
        g.merge(revolve(.0052 * S * (1 - q) + 1e-5, (.0088 - .0016 * np.cos(q * np.pi) * 0 - .0012 * np.sin(q * np.pi)) * S + 0 * q, 40, mat=2, tint=.9, wob=lambda th, u: 1 + .05 * np.cos(16 * th)))
    q = np.linspace(0, 1, 9)                                  # がくの下の受け
    g.merge(revolve(.0092 * S * np.sin(q * np.pi / 2) ** .8 + 1e-5, (-.009 + .013 * q) * S, 24, mat=1, tint=.4))
    return g


if want('LILY'):
    MP = lily_mats()
    for nm, sd, D, gp in (('LILYPAD_A', 1, .22, .10), ('LILYPAD_B', 2, .175, .05), ('LILYPAD_C', 3, .145, .16), ('LILYPAD_D', 4, .11, .08), ('LILYPAD_E', 5, .080, .13)):
        rng = np.random.default_rng(3290 + sd)
        emit(nm, lily_pad(rng, D, .9, gp, sd), MP)
    m, n = material('NF_LilyPetal')
    x = n.xyz(n.attr('lf', 'Vector'))
    P = n.obj()
    nz = n.noise(P, 60, 3)
    pink = n.mix(n.rng(x[0], 0, 1, 0, 1), ok(.86, .075, 8, 'lily_pink'), ok(.80, .105, 2, 'lily_pink_tip'))
    cream = n.mix(n.rng(x[0], 0, 1), ok(.94, .035, 95, 'lily_cream'), ok(.92, .035, 25))
    c = n.mix(n.m('ADD', x[2], n.m('MULTIPLY', n.m('SUBTRACT', nz, .5), .25), clamp=True), pink, cream)
    st = n.m('SINE', n.m('ADD', n.m('MULTIPLY', x[1], 30), n.m('MULTIPLY', nz, 2)))
    c = n.mix(n.m('MULTIPLY', n.rng(st, .3, 1), n.rng(x[0], 1, .2, .04, .16)), c, ok(.78, .11, 5))
    c = n.mix(n.rng(x[0], .22, .0, 0, .6, True), c, ok(.90, .07, 100))
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=c, Roughness=.42, Thin_Wall=True, Subsurface_Weight=.60, IOR=1.4, Sheen_Weight=.10, Sheen_Tint=ok(.9, .04, 20), Normal=n.bump(st, .12, .0004)))
    sep = leaf_mat('NF_LilySepal', ok(.42, .055, 92, 'lily_sepal'), ok(.52, .080, 122), ok(.80, .055, 35), ok(.55, .08, 60), aged=False, nv=0, lat=0, vw=.1, midk=.3, rough=.45, sss=.35, streak=24, bump=.3)
    m2, n = material('NF_LilyStamen')
    x = n.xyz(n.attr('lf', 'Vector'))
    c = n.mix(x[0], ok(.86, .13, 92, 'stamen_base'), n.mix(x[2], ok(.78, .165, 76, 'stamen_gold'), ok(.86, .16, 90)))
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=c, Roughness=.55, Subsurface_Weight=.35, Subsurface_Radius=(1.0, .6, .15), Subsurface_Scale=.002, Normal=n.bump(n.noise(n.obj(), 900, 3), .35, .0003)))
    ML_ = [m, sep, m2, MP[2]]
    for nm, sd, op, S, zoff in (('LILYFLOWER_A', 3297, 1.0, 1.12, .003), ('LILYFLOWER_B', 3298, .42, .95, .020)):
        rng = np.random.default_rng(sd)
        g = Geo().merge(lily_flower(rng, op, S), rotx(rng.normal(0, .05)) @ roty(.06 if op > .9 else .16), [0, 0, zoff])
        t = np.linspace(0, 1, 34)
        a = rng.uniform(0, TAU)
        P_ = np.stack([math.cos(a) * .07 * t ** 1.8, math.sin(a) * .07 * t ** 1.8 + .008 * np.sin(5 * t), zoff - .006 - (.30 + zoff) * t], -1)
        g.merge(rod(P_, np.linspace(.0036, .0030, 34), 10, mat=3, tint=.5))
        emit(nm, g, ML_)


# ═════════ 保存 ═════════
info = report(BUILT)
print('materials', sorted(m.name for m in bpy.data.materials))
if ONLY is None:
    json.dump(info, open(os.path.join(TMP, 'plants', 'plants_report.json'), 'w'), indent=1)
save(opt('out') or (os.path.join(ASSETS, 'plants.blend') if ONLY is None else os.path.join(TMP, 'plants', 'part.blend')))

# 木の一式を作って assets/trees.blend に保存する（乱数の種は固定）
#   bl.sh 31_trees.py                      … 全部
#   bl.sh 31_trees.py --only=hero_A,mid_B --out=/path/part.blend … 一部だけ（確認用）
from treelib import *

t00 = time.time()
ONLY = opt('only')
ONLY = ONLY.split(',') if ONLY else None
OUT = opt('out') or os.path.join(ASSETS, 'trees.blend')
want = lambda k: ONLY is None or k in ONLY
reset()
STATS = {}

# ───────── 材質 ─────────
M_TWIG, M_TUFT = mat_twig(), mat_tuft()
LEAF = {
    'tulip': mat_leaf('NF_Leaf_Tulip', ok(.45, .10, 140, 'leaf_top'), ok(.56, .125, 126, 'leaf_light'), ok(.33, .075, 148, 'leaf_dark'), ok(.57, .07, 130, 'leaf_under'),
                      ok(.58, .112, 146, 'leaf_trans'), ok(.68, .135, 130, 'leaf_trans_y')),
    'maple': mat_leaf('NF_Leaf_Maple', ok(.44, .105, 138, 'leaf_maple'), ok(.55, .125, 124), ok(.32, .078, 146), ok(.58, .06, 135, 'leaf_maple_under'),
                      ok(.57, .115, 144), ok(.67, .138, 128), rough=.49),
    'beech': mat_leaf('NF_Leaf_Beech', ok(.46, .105, 136, 'leaf_beech'), ok(.58, .13, 122), ok(.34, .08, 145), ok(.56, .085, 129, 'leaf_beech_under'),
                      ok(.61, .120, 141), ok(.71, .140, 126), rough=.44),
    'birch': mat_leaf('NF_Leaf_Birch', ok(.47, .10, 134, 'leaf_birch'), ok(.59, .125, 120), ok(.35, .08, 143), ok(.58, .075, 128),
                      ok(.62, .115, 139), ok(.72, .135, 124), rough=.48),
}
FRAME = {
    'maple': mat_leaf('NF_Leaf_FrameMaple', ok(.44, .105, 138), ok(.56, .125, 124), ok(.32, .078, 146), ok(.58, .06, 135), ok(.57, .115, 144), ok(.67, .138, 128), rough=.40, frame=True),
    'beech': mat_leaf('NF_Leaf_FrameBeech', ok(.46, .105, 136), ok(.58, .13, 122), ok(.34, .08, 145), ok(.56, .085, 129), ok(.61, .120, 141), ok(.71, .140, 126), rough=.34, frame=True),
}
BARKM = {
    'tulip': mat_bark('NF_Bark_Tulip', ok(.25, .028, 48, 'bark_deep'), ok(.48, .036, 68, 'bark_slope'), ok(.44, .020, 74, 'bark'), ok(.40, .027, 60, 'bark_warm'), ok(.60, .038, 142, 'lichen'), .7),
    'maple': mat_bark('NF_Bark_Maple', ok(.23, .020, 60), ok(.38, .024, 68), ok(.45, .017, 90, 'bark_maple'), ok(.39, .022, 75), ok(.62, .040, 145), .8),
    'birch': mat_bark('NF_Bark_Birch', ok(.27, .025, 55), ok(.44, .035, 72), ok(.58, .030, 84, 'bark_birch'), ok(.50, .045, 74), ok(.60, .035, 140), .3, streak=(7, 30), bump=.45, crust=.2, fibre=.25),
    'beech': mat_bark('NF_Bark_Beech', ok(.36, .018, 95), ok(.47, .016, 110), ok(.55, .015, 120, 'bark_beech'), ok(.48, .022, 90), ok(.66, .028, 150), 1.1, streak=(9, 12), bump=.35, crust=.35, fibre=.12),
}

# ───────── 小枝の部品（インスタンスの元） ─────────
LIBROOT = coll('LIB_trees')
NV = 10


def lib(name):
    return coll(name, LIBROOT)


TW = {}


def twigs(kind, far=False):
    """樹種ごとの小枝 NV 種。far=True は葉8〜12三角の簡易版"""
    k = kind + ('_far' if far else '')
    if k not in TW:
        c = lib('LIB_twig_' + k)
        tot, lt, nl = 0, 0, 0
        for i in range(NV if not far else 8):
            me, n, nt = twig_mesh(f'NF_twig_{k}_{i:02d}', kind, 0 if far else 1, 1000 + 37 * i + sum(map(ord, k)), [M_TWIG, LEAF[kind]], 9 if far else None, (1.32 if kind == 'beech' else 1.12) if far else 1.0)
            link(bpy.data.objects.new(me.name, me), c)
            tot, lt, nl = tot + ntris(me), lt + nt, nl + n
        TW[k] = (c, NV if not far else 8, tot, lt / nl, nl / (NV if not far else 8))
        print(f'twig {k}: {tot} tris, {lt / nl:.1f} tris/leaf, {nl} leaves', flush=True)
    return TW[k]


_tuft = None


def tufts():
    global _tuft
    if _tuft is None:
        _tuft = lib('LIB_moss_tuft')
        for i in range(6):
            link(bpy.data.objects.new(f'NF_tuft_{i}', moss_tuft(f'NF_tuft_{i}', 70 + i, M_TUFT)), _tuft)
    return _tuft


def finish(name, tr, kind, far=False, moss=None, bark=None, ntuft=0):
    """集めた枝・幹・葉の点をコレクションにまとめる"""
    c = coll(name)
    tris = 0
    print('  面の内訳', [len(f) for f in tr.G.F[:4]], '枝', sum(len(f) for f in tr.G.F[4:]))
    me = tr.G.mesh(name + '_wood', [BARKM[bark or kind]], 8192)
    link(bpy.data.objects.new(name + '_wood', me), c)
    tris += ntris(me)
    lc, nv, lt, tpl, lpt = twigs(kind, far)
    tr.leaf_points(name + '_leaves', c, lc, nv)
    tot = tris + len(tr.tw) * lt / nv
    if ntuft and moss:
        V, N, A = (np.concatenate(q) for q in zip(*[(v, n, a['moss']) for v, n, a in moss]))
        r = np.random.default_rng(5)
        w = np.clip(A - .40, 0, 1) ** 1.3 * (V[:, 2] > -.14)
        i = r.choice(len(V), ntuft, replace=False, p=w / w.sum())
        X = np.cross(N[i], unit(r.normal(size=(ntuft, 3))))
        Z = unit(N[i] + np.array([0, 0, .35]) + r.normal(0, .12, (ntuft, 3)))
        X = np.cross(np.cross(Z, X), Z)
        scatter(name + '_moss', c, tufts(), V[i] - N[i] * .002, eul(X, Z), r.uniform(.6, 1.25, ntuft) * (.55 + .5 * A[i]), r.integers(0, 6, ntuft), np.zeros((ntuft, 3)))
        tris += 46 * 3 * 6
    P = np.concatenate([verts(me), np.array(tr.tw)[:, :3]])
    STATS[name] = dict(wood_tris=ntris(me), twig_lib_tris=lt, unique_tris=tris + lt, twigs=len(tr.tw), leaves=round(len(tr.tw) * lpt), tris_per_leaf=round(tpl, 1),
                       rendered_tris=round(tot), tufts=ntuft, bbox=[[round(float(x), 2) for x in P.min(0)], [round(float(x), 2) for x in P.max(0)]])
    print(name, json.dumps(STATS[name]), f'{time.time() - t00:.0f}s', flush=True)


GA = 2.39996


def crown(tr, S, z0, z1, n, Lf, elf, az0=0.0, small=.35):
    """高さ z0〜z1 に n 本の大枝。長さ Lf(f)・仰角 elf(f) は樹冠の下0→上1の関数"""
    r = tr.rng
    for i in range(n):
        f = (i + r.uniform(-.35, .35)) / max(n - 1, 1)
        f = min(max(f, 0), 1)
        z = lerp(z0, z1, f ** .92)
        az = az0 + GA * i + r.normal(0, .30)
        L = Lf(f) * (r.uniform(.82, 1.18) if r.random() > small else r.uniform(.42, .70))   # 大小を混ぜて段々の松のようにしない
        e = elf(f) + r.normal(0, .06)
        hue = (r.normal(0, .42), r.normal(0, .42) + .25 * f)
        k = S.get('asc', .22)                                   # 先まで上向きに伸びる度合い
        tr.limb(z, az, L, [e, e * (.52 + .45 * k), e * k, (-.05 + e * .10) if k < .3 else e * k * .55], S, hue)
    H, top = tr.T.H, Lf(1.0)
    for j in range(5):                                          # 梢は小枝で包み、幹の先を裸で突き出さない
        tr.limb(H - .12 - .20 * j, r.uniform(0, TAU), top * r.uniform(.35, .70), [1.05, .75, .4], S, (r.normal(0, .3), .3))
    p = tr.T.axis(np.array(H))
    tr.spray(np.array([p[0], p[1], H - .03]), r.uniform(0, TAU), .45, [1.35, 1.1, .7], S, S['depth'], .006, (0, .3))


SH = dict(asc=.52, lift=.22, lsd=.36, depth=2, lmin=.42, seg=[.18, .12, .09], space=[.34, .20], ratio=[.50, .50], t0=[.20, .20], ang=(1.05, .62), tw=.105, sc=1.0, lcut=.17)
SM = dict(lift=.10, lsd=.20, depth=2, lmin=.52, seg=[.16, .13, .11], space=[.17, .15], ratio=[.50, .46], t0=[.14, .2], ang=(1.05, .60), tw=.072, sc=1.0, lcut=.16, tw0=.15)
SF = dict(asc=.38, lift=.16, lsd=.32, depth=2, lmin=.70, seg=[.35, .25, .2], space=[.24, .20], ratio=[.50, .48], t0=[.16, .2], ang=(1.05, .60), tw=.105, sc=1.0, lcut=.22, tw0=.18)


def big_trunk(tr, T, h=.0170, nth=372, dz=.0128, top=5.2, mid=9.5):
    """根元の網 → 細かい起伏の幹 → 上の幹"""
    a = T.base(tr.G, h)
    b = T.grid(tr.G, T.zj - .045, top, dz, nth, joint=.045)
    T.grid(tr.G, top - .01, mid, .031, nth // 2)
    T.grid(tr.G, mid - .02, T.H, .10, 44, fade=([mid, mid + .5], [.6, .0]))
    return [a, b]


def small_trunk(tr, T, h, nth, dz, top, sub=1):
    a = T.base(tr.G, h, sub)
    b = T.grid(tr.G, T.zj - .045, top, dz, nth, joint=.045)
    T.grid(tr.G, top - .01, T.H, .05, max(20, nth // 5), fade=([top, top + .8], [.8, .15]))
    return [a, b]


# ───────── ユリノキの大木 ─────────
if want('hero_A'):
    T = Trunk(17.5, .345, 'tulip', 11, bend=.16, roots=6, root_len=(.55, 1.25), gap=1.9, moss=1.0)
    tr = Tree(21, T)
    ms = big_trunk(tr, T)
    crown(tr, SH, 5.8, 17.0, 33, lambda f: 4.4 * (1 - .66 * f ** 2.2) * (.62 + .38 * smooth(0, .25, f)), lambda f: lerp(.55, 1.05, f))
    finish('TREE_hero_A', tr, 'tulip', moss=ms, ntuft=9000)
if want('hero_B'):
    T = Trunk(15.0, .255, 'tulip', 12, lean=(.035, -.02), bend=.22, roots=5, root_len=(.45, 1.05), gap=1.6, moss=.86, moss_az=.6)
    tr = Tree(22, T)
    ms = big_trunk(tr, T, h=.0165, nth=288)
    crown(tr, SH, 5.1, 14.5, 37, lambda f: 3.8 * (1 - .64 * f ** 2.2) * (.62 + .38 * smooth(0, .25, f)), lambda f: lerp(.50, 1.05, f), 1.0)
    finish('TREE_hero_B', tr, 'tulip', moss=ms, ntuft=6500)

# ───────── 水辺で傾く木 ─────────
if want('lean'):
    T = Trunk(10.5, .185, 'maple', 13, lean=(math.radians(13.5), .03), bend=.20, roots=5, root_len=(.35, .85), gap=1.5, moss=1.0, moss_az=math.pi, moss_back=1.0)
    tr = Tree(23, T)
    ms = small_trunk(tr, T, .0150, 200, .0135, 4.8)
    SL = dict(SM, depth=2, lmin=.40, space=[.24, .17], ratio=[.44, .48], tw=.080, seg=[.16, .11, .08])
    tr.limb(3.05, .10, 3.75, [.34, .10, -.03, -.16], SL, (.15, .1), r0=.062, bend=.18)          # 画面の上に伸びる低い枝
    tr.limb(3.9, -.75, 2.6, [.45, .20, .02, -.10], SL, (-.2, .1))
    tr.limb(3.55, 1.35, 2.2, [.40, .18, .02, -.10], SL, (.3, -.1))
    crown(tr, SM, 4.3, 10.2, 24, lambda f: 2.9 * (1 - .65 * f ** 1.4), lambda f: lerp(.40, .95, f), 2.2)
    finish('TREE_lean', tr, 'maple', moss=ms, ntuft=6000)

# ───────── 中くらいの木 ─────────
if want('mid_A'):
    T = Trunk(11.0, .160, 'maple', 14, lean=(.03, .045), bend=.20, roots=5, root_len=(.28, .65), gap=1.5, moss=.80)
    tr = Tree(24, T)
    ms = small_trunk(tr, T, .0155, 170, .014, 4.0)
    crown(tr, SM, 2.7, 10.6, 36, lambda f: 2.7 * (1 - .70 * f ** 1.5) * (.62 + .38 * smooth(0, .25, f)), lambda f: lerp(.28, .95, f))
    finish('TREE_mid_A', tr, 'maple', moss=ms, ntuft=2600)
if want('mid_B'):
    T = Trunk(10.0, .110, 'birch', 15, lean=(-.05, .03), bend=.26, roots=4, root_len=(.22, .5), gap=1.4, moss=.85, moss_az=1.0)
    tr = Tree(25, T)
    ms = small_trunk(tr, T, .0165, 104, .017, 3.8)
    crown(tr, dict(SM, tw=.066), 2.9, 9.7, 36, lambda f: 2.1 * (1 - .66 * f ** 1.5) * (.65 + .35 * smooth(0, .25, f)), lambda f: lerp(.45, 1.05, f))
    finish('TREE_mid_B', tr, 'birch', moss=ms, ntuft=1500)
if want('mid_C'):
    T = Trunk(9.5, .140, 'beech', 16, lean=(.02, -.06), bend=.22, roots=6, root_len=(.3, .7), gap=1.3, moss=.90, moss_az=3.6, moss_back=.55)
    tr = Tree(26, T)
    ms = small_trunk(tr, T, .0185, 100, .022, 3.8)
    crown(tr, SM, 2.1, 9.2, 38, lambda f: 2.75 * (1 - .68 * f ** 1.4) * (.66 + .34 * smooth(0, .22, f)), lambda f: lerp(.20, .90, f))
    finish('TREE_mid_C', tr, 'beech', moss=ms, ntuft=2200)

# ───────── 若木 ─────────
YS = dict(SM, depth=1, lmin=.62, lift=.05, lsd=.10, space=[.17], ratio=[.46], tw=.066, tw0=.18, seg=[.11, .08], rk=.0085)
for nm, seed, H, R, kind, n, Lm, z0, ln in (('young_A', 17, 3.6, .020, 'beech', 19, 1.20, .60, (.05, .03)), ('young_B', 18, 2.5, .014, 'maple', 12, .84, .50, (-.07, .04))):
    if want(nm):
        T = Trunk(H, R, 'beech' if kind == 'beech' else 'maple', seed, lean=ln, bend=.55, roots=0, top_r=.0025, moss=.35, fl=.55)
        tr = Tree(seed + 10, T)
        T.grid(tr.G, -.12, H, .022, 14)
        crown(tr, YS, z0, H * .93, n, lambda f: Lm * (1 - .62 * f ** 1.6) * (.72 + .28 * smooth(0, .2, f)), lambda f: lerp(.18, .72, f))
        p = T.axis(np.array(H))
        tr.spray(np.array([p[0], p[1], H - .01]), 1.0, .30, [.9, .5], YS, 1, .003)
        finish('TREE_' + nm, tr, kind)

# ───────── 奥の木（簡易版） ─────────
for nm, seed, H, R, kind, n, Lm, z0, ln in (('far_A', 19, 13.5, .185, 'tulip', 33, 3.2, 3.6, (.02, .03)), ('far_B', 20, 10.5, .120, 'beech', 33, 2.6, 2.3, (-.04, .02))):
    if want(nm):
        T = Trunk(H, R, 'maple' if nm == 'far_A' else 'beech', seed, lean=ln, bend=.26, roots=4, root_len=(.3, .6), gap=1.4, moss=.9)
        tr = Tree(seed + 10, T)
        T.base(tr.G, .024, 0)
        T.grid(tr.G, T.zj - .01, H, .09, 30, fade=([0, 6, 7], [1, 1, .2]))
        crown(tr, SF, z0, H * .95, n, lambda f: Lm * (1 - .66 * f ** 1.4) * (.68 + .32 * smooth(0, .2, f)), lambda f: lerp(.32, .95, f))
        finish('TREE_' + nm, tr, kind, far=True, bark='maple' if nm == 'far_A' else 'beech')


# ───────── 手前の枝（最高品質の葉） ─────────
def frame_branch(name, kind, seed, L, nside, bendz):
    rng = np.random.default_rng(seed)
    G = Geo()
    tr = Tree(seed)
    nl = [0, 0]

    def stem(P, r0, r1, sides):
        q = np.linspace(0, 1, len(P))
        R = lerp(r0, r1, q ** .8)
        V, F = tubeq(P, R, sides)
        G.add(V, quads2tris(F), 0, luv=np.zeros((len(V), 3)), lq=np.tile([.35 * (r0 < .004) + .1, 1, 0], (len(V), 1)))

    def dress(P, a, e, d, q0, sg):
        """枝 P の節ごとに葉をつける"""
        S0 = np.linalg.norm(np.diff(P, axis=0), axis=1)
        s_ = np.concatenate([[0], np.cumsum(S0)])
        q = q0
        while True:
            last = q >= s_[-1] - d * .5
            q = min(q, s_[-1])
            p = np.array([np.interp(q, s_, P[:, i]) for i in range(3)])
            al = float(np.interp(q, s_, a))
            f = q / s_[-1]
            sd = 0 if last else sg
            az = al + sd * lerp(1.10, .72, f) * rng.uniform(.85, 1.15) + rng.normal(0, .08)
            d0 = unit(np.array([math.cos(az), math.sin(az), rng.uniform(.05, .40)]))
            S = SIZE[kind] * rng.uniform(.80, 1.18) * (.80 if last else 1)
            dr = {'maple': .38, 'beech': .20}[kind]
            nt = put_leaf(G, kind, 2, rng, p, d0, az * .95 + al * .05 + rng.normal(0, .12), -dr + rng.normal(0, .18), -sd * .12 + rng.normal(0, .20), S,
                          nicks=int(rng.choice([0, 0, 0, 1, 1, 2])))
            nl[0] += 1
            nl[1] += nt
            V, F = tubeq(np.stack([p - d0 * .003, p + d0 * .001, p + d0 * .004, p + d0 * .0075]), [.0016, .0021, .0017, .0003], 6)   # 冬芽
            G.add(V, quads2tris(F), 0, luv=np.zeros((len(V), 3)), lq=np.tile([.6, 1, 0], (len(V), 1)))
            if last:
                break
            sg = -sg
            q += d * rng.uniform(.8, 1.2)
    P, a, e = tr.bough(np.zeros(3), 0.0, L, bendz, .10, .16, .05)
    stem(P, .0105 * L / 1.5, .0016, 12)
    t = np.linspace(0, 1, len(P))
    sg = 1
    for i in range(nside):
        f = lerp(.16, .84, i / (nside - 1)) + rng.normal(0, .012)
        p = np.array([np.interp(f, t, P[:, k]) for k in range(3)])
        al, ee = float(np.interp(f, t, a)), float(np.interp(f, t, e))
        l = L * .40 * (1 - .62 * f) * rng.uniform(.82, 1.18)
        Q, b, c = tr.bough(p, al + sg * lerp(1.0, .65, f) * rng.uniform(.88, 1.12), l, [ee * .5 + .10, ee * .3, -.14], sg * -.12, .16, .035)
        stem(Q, .0040 * (l / .4) ** .7, .0011, 8)
        dress(Q, b, c, NODE[kind] * 1.25, l * .24, sg)
        sg = -sg
    k = int(len(P) * .86)
    dress(P[k:], a[k:], e[k:], NODE[kind] * 1.1, .02, sg)
    me = G.mesh(name + '_mesh', [M_TWIG, FRAME[kind]])
    link(bpy.data.objects.new(name + '_mesh', me), coll(name))
    V = verts(me)
    STATS[name] = dict(unique_tris=ntris(me), leaves=nl[0], tris_per_leaf=round(nl[1] / nl[0]), bbox=[[round(float(x), 2) for x in V.min(0)], [round(float(x), 2) for x in V.max(0)]])
    print(name, json.dumps(STATS[name]), f'{time.time() - t00:.0f}s', flush=True)


if want('frame_A'):
    frame_branch('BRANCH_frame_A', 'maple', 41, 1.55, 8, [.16, .05, -.10, -.24])
if want('frame_B'):
    frame_branch('BRANCH_frame_B', 'beech', 42, 1.25, 9, [.12, .04, -.06, -.18])

# ───────── 保存 ─────────
for lc in bpy.context.view_layer.layer_collection.children:     # 開いたとき全部が重ならないよう表示を切る（インスタンスには影響しない）
    lc.exclude = lc.name not in ('TREE_hero_A',)
json.dump(STATS, open(os.path.join(TMP, 'trees', 'stats.json' if ONLY is None else 'stats_part.json'), 'w'), indent=1)
save(OUT)
print(f'TOTAL {time.time() - t00:.0f}s')

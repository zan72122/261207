# 工程5：髪。半分を編み込みの冠でまとめ、残りをゆるい波で背中と肩へ流す → assets/hair.blend
from hairlib import *
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

bpy.ops.wm.open_mainfile(filepath=os.path.join(ASSETS, 'body_posed.blend'))
G = np.load(os.path.join(ASSETS, 'body_groups.npz'))
J = json.load(open(os.path.join(ASSETS, 'pose.json')))
body = bpy.data.objects['Body']
rng = np.random.default_rng(11)
QUAL = opt('q', 1.0, float)          # 毛の本数の倍率
P0 = verts(body.data).astype(float)
isb = np.zeros(len(P0), bool)
isb[G['body']] = True
F = [tuple(p.vertices) for p in body.data.polygons if isb[list(p.vertices)].all()]
# 髪がのるのは頭・首・肩・胴だけ。広げた腕の面に沿って手まで流れてしまうのを防ぐ
_arm = {g.index for g in body.vertex_groups if g.name.split('.')[0].startswith(('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal'))}
_aw = np.array([sum(q.weight for q in v.groups if q.group in _arm) for v in body.data.vertices])
F = [f for f in F if _aw[list(f)].max() < .55]
bvh = BVHTree.FromPolygons([tuple(v) for v in P0], F)
H = np.array(J['head']['M']) @ np.linalg.inv(np.array(J['head']['rest']))   # 素の姿勢 → ポーズ後
Hi = np.linalg.inv(H)
rest = lambda p: p @ Hi[:3, :3].T + Hi[:3, 3]
pose = lambda p: p @ H[:3, :3].T + H[:3, 3]
ex, ey, ez = H[:3, 0], H[:3, 1], H[:3, 2]     # 頭の右左・後ろ・上
SC = rest(P0[G['scalp']])
top = SC[:, 2].max()
bk = SC[:, 1].max()
import face_spec as FS
HS = FS.HEAD_SCALE
HC = np.array([0, (SC[:, 1].max() + SC[:, 1].min()) / 2 + .004, top - .098 * HS])   # 頭の中心（素の空間）
print('scalp', SC.min(0).round(3), SC.max(0).round(3), 'HC', HC.round(3))


def near(p):
    h = bvh.find_nearest(Vector(p))
    d = np.array(p) - np.array(h[0])
    s = 1.0 if d @ np.array(h[1]) >= 0 else -1.0
    return np.array(h[0]), np.array(h[1]), s * np.linalg.norm(d)


# ───────── 根元：頭皮の面から一様に抽選 ─────────
scs = np.zeros(len(P0), bool)
scs[G['scalp']] = True
_q = rest(P0) - HC
_f, _e = FS.polar(_q)
_front = isb & (np.abs(_f) < 97) & (_e > FS.hairline(_f) - 14) & (_q[:, 2] > -.09)
SF = np.array([f for f in F if len(f) == 4 and (scs | _front)[list(f)].all()])


def inside(p):
    """生え際の曲線から内側への角度[度]。横と後ろは頭皮の群そのものなので十分大きい値"""
    f, e = FS.polar(rest(p) - HC)
    return np.where(np.abs(f) < 95, e - FS.hairline(f), 30.0)


tri = np.concatenate([SF[:, [0, 1, 2]], SF[:, [0, 2, 3]]])
ar = np.linalg.norm(np.cross(P0[tri[:, 1]] - P0[tri[:, 0]], P0[tri[:, 2]] - P0[tri[:, 0]]), axis=1)


def _draw(n):
    t = tri[rng.choice(len(tri), n, p=ar / ar.sum())]
    a, b = rng.uniform(size=(2, n, 1))
    fl = a + b > 1
    a, b = np.where(fl, 1 - a, a), np.where(fl, 1 - b, b)
    return P0[t[:, 0]] * (1 - a - b) + P0[t[:, 1]] * a + P0[t[:, 2]] * b


def sample_roots(n, lo=-1.0, hi=3.5, jit=1.3):
    """生え際では密度をなだらかに落とす"""
    out, m = [], 0
    while m < n:
        p = _draw(n)
        k = inside(p) + rng.normal(0, jit, len(p))
        p = p[rng.uniform(size=len(p)) < smooth(lo, hi, k)]
        out.append(p); m += len(p)
    return np.concatenate(out)[:n]


PART = .010          # 分け目の位置（素の空間の x）
GATH = HC + np.array([0, .088, -.004])     # 後頭部でまとめる点


HCp = pose(HC[None])[0]


def flow(root, lift, L, xt=0.0, over=False, front=0.0, seed=0):
    """根元から頭の丸みに沿って後ろへ流れ、後頭部から先は重力で落ちる中心線"""
    p = np.array(root, float)
    q = rest(p)
    sg = 1.0 if q[0] > PART else -1.0
    n = near(p)[1]
    pts = [p.copy()]
    v = n * .8 + ey * .3
    ds = .008
    for i in range(int(L / ds)):
        q = rest(p) - HC
        s = i * ds
        onhead = q[2] > -.075 * HS and np.linalg.norm(q * [1.05, .85, .8]) < .125 * HS
        if onhead and not (front and s > .10):
            g = GATH - rest(p)
            up_ = smooth(-.03, .05, q[2])
            d = (ex * sg * (.62 * smooth(.0, -.08, q[1])) * smooth(.085, .03, abs(q[0])) + ey * (.95 - .75 * smooth(.02, .09, q[1]))
                 - ez * (.18 + .9 * smooth(.03, .10, q[1]) + .75 * (1 - up_)))
            d += (H[:3, :3] @ (g / (np.linalg.norm(g) + 1e-9))) * .55 * up_
            fz_, ez_ = FS.polar(q)
            fw = smooth(82, 50, abs(fz_)) * smooth(34, 12, ez_ - FS.hairline(fz_))       # 生え際の帯：分け目から横へ流し、こめかみを覆う
            if fw > 0:
                a_ = min(abs(fz_) / 60, 1.0)
                d = d * (1 - fw) + (ex * sg * (1.05 - .55 * a_) + ey * (.42 + .75 * a_) - ez * (.10 + .55 * a_ * (1 - a_) * 2.4)) * fw
            if front:
                d += -ez * .8 + ex * sg * .3 - ey * .55
        else:
            d = np.array([0, 0, -1.0])
            lat = (p - HCp) @ ex
            if front:
                d += -ey * .30 * smooth(.30, .10, s) + ex * np.clip((sg * .088 - lat) * 7, -.5, .5)
            else:
                d += ex * np.clip((xt - lat) * 6, -.75, .75) + ey * (.20 * smooth(.30, .12, s) if not over else -.75 * smooth(.40, .16, s))
        v = v * .74 + d / np.linalg.norm(d) * .26 * 1.35
        v /= np.linalg.norm(v)
        p = p + v * ds
        c, nn, dist = near(p)
        want = lift * smooth(.0, .06, s) + .0012
        if dist < want:                       # 皮膚から離しておく
            p = p + nn * (want - dist)
        elif onhead and s > .02 and dist > want * 1.5:
            p = p - nn * (dist - want * 1.5) * .5
        pts.append(p.copy())
    P = np.array(pts)
    return smooth_path(P, 5)


# ───────── 毛束（ロック）の中心線 ─────────
K = 64
roots = sample_roots(6000)
rq = rest(roots) - HC
keep = []                                       # ポアソン風の間引き
order = rng.permutation(len(roots))
for i in order:
    if all(np.linalg.norm(roots[i] - roots[j]) > .0135 for j in keep):
        keep.append(i)
print('locks', len(keep))
LP, LL, LR, LW, LPH, LT = [], [], [], [], [], []
for j, i in enumerate(keep):
    q = rq[i]
    fr = 0.0
    sgn = 1 if rest(roots[i])[0] > PART else -1
    if abs(q[0]) > .055 and q[1] < -.045 and rng.uniform() < .22:
        fr = 1.0                                # 顔まわりの後れ毛
    depth = smooth(-.06, .09, q[2])             # 上の髪ほど外側の層
    lift = .004 + .013 * depth + rng.uniform(0, .006)
    fe = inside(roots[i])
    lift += .004 * smooth(22, 8, fe) * smooth(60, 20, abs(FS.polar(q)[0]))
    if fr:
        L = rng.uniform(.20, .34)
    else:
        L = .30 + .42 * rng.uniform(.82, 1.08) + .10 * depth
    xt = float(np.clip(q[0] * 1.45 + rng.normal(0, .035), -.17, .17))
    ov = abs(xt) > .065 and rng.uniform() < (.46 if xt < 0 else .05)      # 肩の前へ流す束は、カメラ側（本人の右）だけ
    if ov:
        xt = np.sign(xt) * rng.uniform(.085, .125)
    P = flow(roots[i], lift, L, xt=xt, over=ov, front=fr, seed=j)
    R, ln = resample(P, K)
    LP.append(R); LL.append(ln); LT.append(fr)
LP, LL, LT = np.array(LP), np.array(LL), np.array(LT)
M = len(LP)
t = np.linspace(0, 1, K)
rootq = np.array([rest(p[0]) for p in LP])
UPN = np.array([near(p[0])[1] for p in LP])            # 根元の頭皮の法線
s_abs = t[None] * LL[:, None]
hq = (LP - HCp) @ ez


def ribbon_frames(P):
    """束の接線 T、体の軸から外を向く O、横 W。横に広く前後に薄いリボンとして流すための枠"""
    T = np.gradient(P, axis=1); T /= np.linalg.norm(T, axis=2, keepdims=True) + 1e-12
    ax = HCp + np.array([0, .01, 0])
    O = P - ax; low = smooth(.02, -.10, hq)[..., None]
    O = O * [1, 1, 0] * low + O * (1 - low)                # 頭の上では頭の丸みの法線、下では水平
    O = O + ey * .02 * low
    O -= T * (O * T).sum(2, keepdims=True); O /= np.linalg.norm(O, axis=2, keepdims=True) + 1e-9
    for _ in range(6):
        O[:, 1:-1] = O[:, 1:-1] * .5 + (O[:, :-2] + O[:, 2:]) * .25
    O -= T * (O * T).sum(2, keepdims=True); O /= np.linalg.norm(O, axis=2, keepdims=True) + 1e-9
    return T, O, np.cross(T, O)


# 波：実物の巻き髪は面の中で左右に振れる S 字。らせんにすると縄に見える
T_, O_, W_ = ribbon_frames(LP)
wl = rng.uniform(.088, .128, M)[:, None] * (1.25 - .40 * t[None])
grow = smooth(-.050, -.19, hq)
amp = (.0085 + .0060 * rng.uniform(0, 1, M))[:, None] * grow * (1 + .25 * t[None])
ph = 2 * np.pi * fbm(rootq * 9, 2, 3) * .9 + rng.normal(0, .55, M)
phase = 2 * np.pi * np.cumsum(np.gradient(s_abs, axis=1) / wl, 1) + ph[:, None]
WV = LP + W_ * (amp * np.sin(phase))[..., None] + O_ * (amp * .34 * np.cos(phase + .4) + .004 * grow)[..., None]
for i in range(M):                                # 体へのめり込みを直す
    for k in range(6, K):
        c, nn, dist = near(WV[i, k])
        if dist < .006:
            WV[i, k] += nn * (.006 - dist)
    WV[i, 4:] = smooth_path(WV[i, 4:], 2)
print('locks done')

# ───────── 1本ずつの毛：3段の束（太い束 → 中の束 → 細い束）─────────
n_all = int(80000 * QUAL)
R0 = sample_roots(n_all)
kd = KDTree(M)
for i in range(M):
    kd.insert(Vector(LP[i, 0]), i)
kd.balance()
part_side = lambda p: rest(p)[..., 0] > PART
Lside = part_side(LP[:, 0])
Rs = part_side(R0)
own, own2, mixw = np.zeros(n_all, int), np.zeros(n_all, int), np.zeros(n_all)
endp = WV[:, -1]
for i in range(n_all):
    best = kd.find_n(Vector(R0[i]), 7)
    c = sorted([(d * rng.uniform(.85, 1.25), j) for _, j, d in best if Lside[j] == Rs[i] and not (LT[j] and d > .010)] or [(best[0][2], best[0][1])])
    own[i] = c[0][1]
    own2[i] = own[i]
    if len(c) > 1 and LT[c[0][1]] == 0 and LT[c[1][1]] == 0 and np.linalg.norm(endp[c[0][1]] - endp[c[1][1]]) < .10 and rng.uniform() < .34:
        own2[i] = c[1][1]                              # 隣の束とのあいだを埋める毛
        mixw[i] = rng.uniform(.25, .60)
T, O, W = ribbon_frames(WV)
# 根元の法線から、離れるにつれてリボンの枠へ
taper = 1 - .72 * smooth(.55, 1.0, t)[None] ** 1.15
wide = (.0128 * rng.uniform(.75, 1.25, M) * (1 - .42 * LT))[:, None] * (.60 + .40 * smooth(.05, .30, t)[None]) * taper
thick = wide * rng.uniform(.30, .46, M)[:, None]
a, rr = rng.uniform(0, 2 * np.pi, n_all), np.sqrt(rng.uniform(0, 1, n_all))
ox, oy = rr * np.cos(a), rr * np.sin(a)
N2_, N3_ = 7, 5
s2 = rng.integers(0, N2_, n_all); s3 = rng.integers(0, N3_, n_all)
a2, r2_ = rng.uniform(0, 2 * np.pi, (M, N2_)), np.sqrt(rng.uniform(.03, .85, (M, N2_)))
c2x, c2y = (r2_ * np.cos(a2))[own, s2], (r2_ * np.sin(a2))[own, s2]
c3x, c3y = rng.normal(0, .20, (M, N2_, N3_))[own, s2, s3], rng.normal(0, .20, (M, N2_, N3_))[own, s2, s3]
k2 = .74 * smooth(.10, .80, t)[None]
k3 = .60 * smooth(.35, 1.0, t)[None]
X2 = ox[:, None] * (1 - k2) + (c2x[:, None] + .30 * ox[:, None]) * k2
Y2 = oy[:, None] * (1 - k2) + (c2y[:, None] + .30 * oy[:, None]) * k2
X3 = (c2x + c3x)[:, None] + .10 * ox[:, None]
Y3 = (c2y + c3y)[:, None] + .10 * oy[:, None]
OX, OY = X2 * (1 - k3) + X3 * k3, Y2 * (1 - k3) + Y3 * k3
# 中の束ごとに波の位相と振れ幅が少しずれ、束がほどけて見える
dph = rng.normal(0, .55, (M, N2_))[own, s2][:, None]
dam = rng.normal(0, .30, (M, N2_))[own, s2][:, None]
extra = amp[own] * (np.sin(phase[own] + dph) * (1 + dam) - np.sin(phase[own])) * smooth(.15, .7, t)[None]


def bundle_of(j):
    return WV[j] + W[j] * (OX * wide[j] + extra)[..., None] + O[j] * (OY * thick[j])[..., None]


bundle = bundle_of(own)
q_ = mixw > 0
bundle[q_] = bundle[q_] * (1 - mixw[q_])[:, None, None] + (WV[own2[q_]] + W[own2[q_]] * (OX[q_] * wide[own2[q_]])[..., None] + O[own2[q_]] * (OY[q_] * thick[own2[q_]])[..., None]) * mixw[q_][:, None, None]
rootoff = R0 - LP[own, 0]
hs = smooth(-.035, -.135, hq)[own]                # 頭に沿う間は根元の間隔を保って面をつくり、離れてから束になる
bl = (1 - hs)[..., None]
lay = (rng.uniform(0, 1, n_all) ** 1.5 * .0075)[:, None] * smooth(.0, .10, t)[None]
S = bundle * (1 - bl) + (WV[own] + rootoff[:, None] * (1 - .35 * smooth(0, .4, t))[None, :, None] + O[own] * lay[..., None]) * bl


def fz_(sc, seed, off):
    return fbm(np.stack([np.broadcast_to(np.arange(n_all)[:, None] * 1.7 + off, (n_all, K)), t[None] * LL[own][:, None] * sc, np.full((n_all, K), float(seed))], -1).reshape(-1, 3), 2, seed).reshape(n_all, K)


# 縮れ・ゆるみ・飛び毛
fly = np.where(rng.uniform(size=n_all) < .042, rng.uniform(4, 13, n_all), 1.0)[:, None]
fa = .00095 * smooth(.04, .5, t)[None] * fly
S += O[own] * (fz_(24, 21, 0) * fa * .8)[..., None] + W[own] * (fz_(24, 22, 500) * fa)[..., None]
del bundle
# 長さのばらつき（毛先を切りそろえない）
cut = 1 - np.abs(rng.normal(0, .10, n_all)) - .16 * (rng.uniform(size=n_all) < .22)
q = np.clip(t[None] * cut[:, None], 0, 1) * (K - 1)
i0 = np.clip(np.floor(q).astype(int), 0, K - 2)
w = (q - i0)[..., None]
ii = np.arange(n_all)[:, None]
S = S[ii, i0] * (1 - w) + S[ii, i0 + 1] * w
S[:, 0] = R0
edge = smooth(9, 0, inside(R0))                   # 生え際ほど細い毛
rad = (.000050 / QUAL ** .85) * (1 - .45 * edge)[:, None] * rng.uniform(.8, 1.2, n_all)[:, None] * (1 - .70 * smooth(.6, 1, t))[None]
rnd = np.clip(.50 * rng.uniform(size=(M, N2_))[own, s2] + .22 * rng.uniform(size=M)[own] + .28 * rng.uniform(size=n_all) + .20 * edge, 0, 1)
mat = hair_mat('Hair', ok(.60, .095, 62, 'hair_base'), ok(.43, .080, 52, 'hair_dark'), ok(.76, .105, 74, 'hair_light'))
for ob in list(bpy.data.objects):
    bpy.data.objects.remove(ob)
# ───────── 編み込みの冠 ─────────
from headgear import ring_path
C, Nn = ring_path(bvh, H, HC, HS, lambda f: 25 + 25 * np.cos(f) + 3 * np.cos(2 * f), .0085, 900)
Ln = np.linalg.norm(np.diff(C, axis=0), axis=1).sum()
cyc = round(Ln / .046)
kk = 230
u = np.linspace(0, 1, 900)
Tn = np.gradient(C, axis=0); Tn /= np.linalg.norm(Tn, axis=1)[:, None]
Bn = np.cross(Tn, Nn)
BS, BR, Bd = [], [], []
per = int(330 * min(QUAL * 1.4, 1.0))
for tow in range(3):
    ph_ = 2 * np.pi * (cyc * u + tow / 3)
    lat, nor = .0098 * np.sin(ph_), .0046 * np.sin(2 * ph_) + .0052
    Tc = C + Bn * lat[:, None] + Nn * nor[:, None]
    Tt = np.gradient(Tc, axis=0); Tt /= np.linalg.norm(Tt, axis=1)[:, None]
    N2 = Nn - Tt * (Nn * Tt).sum(1)[:, None]; N2 /= np.linalg.norm(N2, axis=1)[:, None]
    B2 = np.cross(Tt, N2)
    for _ in range(per):
        a_, r_ = rng.uniform(0, 2 * np.pi), math.sqrt(rng.uniform(.12, 1)) * (1.0 if rng.uniform() > .04 else rng.uniform(1.1, 1.5))
        ln_ = rng.uniform(.22, .55); s0_ = rng.uniform(-.2, 1.0 - ln_ * .6)
        q_ = np.clip(np.linspace(s0_, s0_ + ln_, kk), 0, 1) * 899
        i_ = np.minimum(q_.astype(int), 898); f_ = (q_ - i_)[:, None]
        g = lambda M_: M_[i_] * (1 - f_) + M_[i_ + 1] * f_
        aa_ = a_ + q_ / 899 * 5.5 + .25 * np.sin(q_ * .02 + a_ * 3)
        BS.append(g(Tc) + g(B2) * (np.cos(aa_) * r_ * .0074)[:, None] + g(N2) * (np.sin(aa_) * r_ * .0050)[:, None])
        BR.append(np.full(kk, .000052 / min(QUAL * 1.4, 1.0) ** .85 * rng.uniform(.8, 1.2)))
        Bd.append(np.clip(rng.normal(.55, .22), 0, 1))
# 生え際の産毛：細く短く、近くの毛の流れに沿って寝る
RB = sample_roots(9000, -4.0, -.5, 1.0)
RB = RB[inside(RB) < 4.0][:1500]
KB = 10
SB, RBr = [], []
for p_ in RB:
    c_, nn_, _ = near(p_)
    j_ = kd.find(Vector(p_))[1]
    dr_ = LP[j_, 7] - LP[j_, 0]
    dr_ = dr_ / np.linalg.norm(dr_) + rng.normal(0, .20, 3)
    dr_ -= nn_ * (dr_ @ nn_)
    dr_ /= np.linalg.norm(dr_)
    l_ = rng.uniform(.010, .030)
    u_ = np.linspace(0, 1, KB)[:, None]
    bend_ = np.cross(nn_, dr_) * rng.normal(0, .35)
    SB.append(p_ - nn_ * .0004 + (dr_ * u_ + bend_ * u_ ** 2) * l_ + nn_ * (.0035 * u_ ** .8 * rng.uniform(.3, 1.3)))
    RBr.append(.000022 * (1 - .8 * np.linspace(0, 1, KB)))
curves_ob('HairBaby', np.array(SB), np.array(RBr), mat, per_curve={'rnd': rng.uniform(.4, 1, len(SB))}, per_point={'t': np.full((len(SB), KB), .6)})
curves_ob('HairBraid', np.array(BS), np.array(BR), mat, per_curve={'rnd': Bd}, per_point={'t': np.full((len(BS), kk), .45)})
curves_ob('HairMain', S, rad, mat, per_curve={'rnd': rnd}, per_point={'t': np.broadcast_to(t, (n_all, K))})
np.savez_compressed(os.path.join(TMP, 'hair_dbg.npz'), LP=LP, WV=WV)
save(os.path.join(ASSETS, 'hair.blend'))

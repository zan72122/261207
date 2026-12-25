"""区画 z4_city「砂の都」: 4段の岩の台地を読み取り、段ごとに城壁・通り・家並み・塔・水段・崖の細工を規則で敷く。
 読み取り(Site) → 大塔の輪郭の設計(PLAN) → 軸線（門・大階段・王宮）→ 水段 → 城壁 → 家並み → 小物・人 → ふもとの集落と畑。
 seed を変えると家並み・小塔・崖・人の配置が別の都になる。a=頂と二段目まで, b=南と西, c=東と北とふもと"""
import numpy as np, math, time
from collections import Counter
from scipy import ndimage as ND
import core.kit as K
from core import terrain as TR
from core.zone import Zone, tint
from zones.z4_city import towers as TW, town as H
from zones.z4_city.geom import cloth, finial, leafy
t0 = time.time(); SEED = 7; Z = Zone('z4_city', seed=SEED); R = np.random.default_rng(SEED); CX, CY = TR.CITY; TAU = 2 * math.pi; PI = math.pi
VA = math.atan2(CX - 3, CY + 61); ER = np.array([math.cos(VA), -math.sin(VA)]); ED = np.array([math.sin(VA), math.cos(VA)])  # 画面の右・奥
def view(sx, sd): return CX + sx * ER[0] + sd * ED[0], CY + sx * ER[1] + sd * ED[1]
def pol(phi, r): return CX + r * math.cos(phi), CY + r * math.sin(phi)
def az2phi(az): return math.radians(90 - az)
def out_yaw(phi): return math.degrees(phi) + 90
# ================================================================ 1. 地形の読み取り
HALF = 520; N = 2 * HALF + 1; u = np.arange(N) - HALF; GX, GY = np.meshgrid(CX + u, CY + u); HH = Z.T.height(GX, GY).astype(float); gy, gx = np.gradient(ND.gaussian_filter(HH, 1.)); SL = np.degrees(np.arctan(np.hypot(gx, gy))); RR = np.hypot(GX - CX, GY - CY)
HT = HH  # HT=素の地形（切り下げ後）、HH=石積みの段の床も足した高さ
def _rz(A, x, y): return ND.map_coordinates(A, [np.atleast_1d(y) - CY + HALF, np.atleast_1d(x) - CX + HALF], order=1, mode='nearest')
def rz(x, y): return _rz(HH, x, y)
def raw(x, y): return _rz(HT, x, y)
fl = HH[(SL < 4) & (RR < 330) & (HH > 30)]; hist, e = np.histogram(fl, np.arange(30, 110, .5)); lev = []
for i in np.argsort(-hist):
    if all(abs(e[i] - q) > 8 for q in lev): lev.append(float(e[i]) + .25)
    if len(lev) == 4: break
LEV = sorted(lev); NA = 720; PH = np.arange(NA) * TAU / NA; rs = np.arange(0, 340, 1.); PR = ND.map_coordinates(HH, [(CY + rs[None] * np.sin(PH)[:, None]) - CY + HALF, (rs[None] * np.cos(PH)[:, None]) + HALF], order=1); RIN, ROUT = [], []
def _run(q): g = np.nonzero(np.diff(q) > 5)[0]; return q[g[0]] if len(g) and q[g[0]] - q[0] > 20 else q[-1]  # 外の砂丘が同じ高さでも、途切れた所で止める

for k, z in enumerate(LEV):
    m = np.abs(PR - z) < 1.1; i = np.array([rs[q].min() if q.any() else 0 for q in m]); o = np.array([_run(rs[q]) if q.any() else 0 for q in m]); o = ND.minimum_filter1d(ND.median_filter(o, 9, mode='wrap'), 13, mode='wrap'); i = ND.maximum_filter1d(ND.median_filter(i, 9, mode='wrap'), 13, mode='wrap'); ROUT.append(ND.gaussian_filter1d(o, 5, mode='wrap')); RIN.append(ND.gaussian_filter1d(i, 5, mode='wrap'))
def pr(a, phi): return float(np.interp((phi % TAU) / TAU * NA, np.arange(NA + 1), np.r_[a, a[0]]))
print('段', [round(q, 1) for q in LEV], [f'{a.mean():.0f}-{b.mean():.0f}' for a, b in zip(RIN, ROUT)], f'{time.time()-t0:.1f}s')
def tier(x, y): z = float(rz(x, y)[0]); return int(np.sum(z > np.array(LEV) - 6)) - 1
def azof(x, y): return math.degrees(math.atan2(x - CX, y - CY)) % 360
def region(x, y): t = tier(x, y); return 'a' if t >= 2 else ('b' if 140 <= azof(x, y) <= 300 else 'c')
# ---- 占有の升目（1m）
OC = np.zeros((N, N), bool)
def obb(x, y, w, d, yaw, stamp=False, grow=0.):
    r = math.hypot(w, d) / 2 + grow + 1; i0, i1, j0, j1 = [int(np.clip(q, 0, N - 1)) for q in (y - CY + HALF - r, y - CY + HALF + r + 1, x - CX + HALF - r, x - CX + HALF + r + 1)]; X, Y = GX[i0:i1, j0:j1] - x, GY[i0:i1, j0:j1] - y; c, s = math.cos(math.radians(yaw)), math.sin(math.radians(yaw)); q = (np.abs(X * c + Y * s) < w / 2 + grow) & (np.abs(-X * s + Y * c) < d / 2 + grow)
    if stamp: OC[i0:i1, j0:j1] |= q; return
    return float(OC[i0:i1, j0:j1][q].mean()) if q.any() else 0., q, (i0, i1, j0, j1)
def disc(x, y, r): OC[(GX - x) ** 2 + (GY - y) ** 2 < r * r] = True
def strip(p, q, w): p, q = np.array(p), np.array(q); d = q - p; L = np.hypot(*d); obb(*(p + q) / 2, L, w, math.degrees(math.atan2(d[1], d[0])), True)
def free(x, y, r=.8): i, j = int(y - CY + HALF), int(x - CX + HALF); q = int(math.ceil(r)); return not OC[max(i - q, 0):i + q + 1, max(j - q, 0):j + q + 1].any()
LOG = {}
UPR = ('palm', 'cypress', 'lamppost', 'p_', 'flag', 'streamer', 'well', 'fountain', 'camel_w', 'camel_d', 'goat', 'shaduf'); FP = {}
def seat(name, x, y, yaw, sc):
    """足もとの形で地面を読み、浮かない高さを返す。(最も低い高さ, 高低差, 半幅)"""
    if name not in FP: P = Z.protos[name]['mesh'].P; b = P[P[:, 2] < max(P[:, 2].min() + .08, .30)]; FP[name] = (np.clip(b[:, :2].min(0), -4, 4), np.clip(b[:, :2].max(0), -4, 4))
    lo, hi = FP[name]; sx, sy = (sc, sc) if np.isscalar(sc) else sc[:2]; u, v = np.meshgrid(np.linspace(lo[0], hi[0], 4) * sx, np.linspace(lo[1], hi[1], 4) * sy); a = math.radians(yaw); h = rz(x + (u * math.cos(a) - v * math.sin(a)).ravel(), y + (u * math.sin(a) + v * math.cos(a)).ravel()); return float(h.min()), float(np.ptp(h)), float(max(hi[0] - lo[0], hi[1] - lo[1]) / 2)
def put(name, x, y, z=None, yaw=0., foot=None, **k):
    if z is None:
        if foot: a = np.linspace(0, TAU, 13); z = float(rz(x + foot * np.cos(a), y + foot * np.sin(a)).min())
        elif Z.protos[name]['type'] is None and not name.startswith('bush') or Z.protos[name]['type'] in ('building', 'house', 'tower', 'bridge'): z = float(rz(x, y)[0])
        else:
            lo, dz, hw = seat(name, x, y, yaw, k.get('scale', 1.))
            if name.startswith(UPR) or dz < .22: z = lo + .02 if dz < 1.5 or name.startswith('camel') else None
            elif dz < 1.8 and hw < 4.5: return putn(name, x, y, yaw, max(hw, .6), .04, .22, **k)
            if z is None: return None
    LOG.setdefault(name, []).append((x, y, z, yaw)); return Z.put(name, x, y, z=z, yaw=yaw, **k)
def putn(name, x, y, yaw=0., span=3., sink=.05, tol=9., **k):
    """砂丘の斜面にそわせて置く"""
    a = np.linspace(0, TAU, 17)[:-1]; q = rz(x + span * np.cos(a), y + span * np.sin(a)); q0 = float(rz(x, y)[0]); f = lambda w: 2 * np.mean((q - q0) * w)
    if np.abs(q - q0 - f(np.cos(a)) * np.cos(a) - f(np.sin(a)) * np.sin(a)).max() > tol: return None
    a = math.radians(yaw); ux, uy = math.cos(a), math.sin(a); h = rz(np.array([x + ux * span, x - ux * span, x - uy * span, x + uy * span, x]), np.array([y + uy * span, y - uy * span, y + ux * span, y - ux * span, y])); LOG.setdefault(name, []).append((x, y, float(h[4]), yaw)); return Z.put(name, x, y, z=float(h[4]) - sink, rot=(math.degrees(math.atan2(h[2] - h[3], 2 * span)), -math.degrees(math.atan2(h[0] - h[1], 2 * span)), yaw), **k)
def loc(x, y, yaw, lx, ly): a = math.radians(yaw); return x + lx * math.cos(a) - ly * math.sin(a), y + lx * math.sin(a) + ly * math.cos(a)
def doorp(n, x, y, z, w, h, yaw=0., act='open'): return dict(name=n, type='door', pos=(x, y, z + h / 2), size=(w, h, .12), yaw=yaw, movable=dict(kind='door', axis_pos=(x - w / 2, y, z), axis_dir=(0, 0, 1), angle_deg=95), interact=dict(pos=(x, y - .6, z + 1), action=act))
def lampp(n, x, y, z, s=.8): return dict(name=n, type='lamp', pos=(x, y, z), size=(s, s * 1.4, s), interact=dict(pos=(x, y, z), action='light'))
def slope_fit(k, phi, tan=.62, w=5., back=9.):
    """段 k の縁（k=0 が外周）から下りる直線。岩に埋まらない一番手前の始点と、着地までの長さ"""
    lo = LEV[k - 1] if k else None; rt = pr(ROUT[k], phi); t = np.arange(0, 110, .5); off = np.linspace(-w / 2, w / 2, 3); c, s = math.cos(phi), math.sin(phi)
    for b in np.arange(-1, 16, 1.):
        r = rt + b + t; X = CX + r[None] * c - off[:, None] * s; Y = CY + r[None] * s + off[:, None] * c; h = raw(X.ravel(), Y.ravel()).reshape(X.shape); line = LEV[k] - tan * t; g = np.nonzero(h.min(0) >= line - .05)[0]; g = g[t[g] > 6]
        if len(g) == 0: continue
        e = g[0]
        if (h.max(0)[:e] <= line[:e] + .9).all() or b >= 15: return rt + b, float(t[e]) + 1., float(LEV[k] - h[:, min(e + 2, len(t) - 1)].min())
    return rt, 30., 16.
# 門の方位: 正面近くで、ふもとが全景から見え、砂が平らな所を選ぶ
best = max(np.arange(170, 194, 1.), key=lambda az: float(TR.visible(*pol(az2phi(az), 322), float(rz(*pol(az2phi(az), 322))[0]) + 9).mean()) * 2 - abs(az - 181) * .08 - float(np.std(rz(*np.array([pol(az2phi(az), r) for r in range(305, 350, 5)]).T))) * .05); AZ = [best, best + 3, best + 5, best + 7]; GP = az2phi(AZ[0]); rg, run, rise = slope_fit(0, GP, .44, 16); rg -= 0; print('大門の方位', best, '坂', round(run), round(rise, 1))
CA = [best + d for d in (25, 22, 20, 19)]
# 崖の階段と荷揚げ・足場
used = {k: [AZ[k], CA[3 - k]] for k in range(4)}
def pick(k, n, gap):
    o = []
    for _ in range(400):
        az = R.uniform(0, 360)
        if all(abs((az - q + 180) % 360 - 180) > gap for q in used[k]): o.append(az); used[k].append(az)
        if len(o) == n: break
    return o
def cliff(k, phi, z):  # 段 k の崖で地面の高さが z になる半径（外から内へ）
    a = pr(ROUT[k], phi) - 2; b = pr(RIN[k - 1], phi) if k else a + 40; r = np.arange(b, a, -.5); h = raw(CX + r * math.cos(phi), CY + r * math.sin(phi)); i = np.nonzero(h >= z)[0]; return float(r[i[0]]) if len(i) else None
def along(k, off, L, f):
    """段 k の縁に沿って長さ L ごとに f(x,y,yaw,i,az) を呼ぶ"""
    P = np.array([pol(p, pr(ROUT[k], p) - off) for p in np.linspace(0, TAU, 1441)]); s = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; n = int(round(s[-1] / L)); q = np.linspace(0, s[-1], n + 1); X = np.interp(q, s, P[:, 0]); Y = np.interp(q, s, P[:, 1])
    for i in range(n): d = (X[i + 1] - X[i], Y[i + 1] - Y[i]); x, y = (X[i] + X[i + 1]) / 2, (Y[i] + Y[i + 1]) / 2; f(x, y, math.degrees(math.atan2(d[1], d[0])), i, azof(x, y), math.hypot(*d) / L)
# ================================================================ 1b. 崖の家の場所を決め、岩を平らに削る（物を置く前）
RT = np.random.default_rng(SEED + 40); ang = lambda a, b: abs((a - b + 180) % 360 - 180)
ST = {k: pick(k, n, [20, 20, 24, 30][k]) for k, n in ((1, 6), (2, 5), (3, 2), (0, 3))}; SCF = pick(0, 5, 13); HOI = {0: pick(0, 5, 11), 1: pick(1, 2, 9)}
CV = []; CKS = {'pointed': (6.5, 10), 'tall': (6.5, 10), 'twin': (6.5, 10), 'oriel': (6.5, 10)}
for v in range(12): Z.proto(f'cave{v}', H.cave(H.CAVE[v % 4], v + 3), type='house', parts=[doorp('扉', 0, 0, 0, 1.3, 2.4)])
for q0 in range(900): # 隣との間（rd）と高さを家ごとに変え、列にならないようにする
    p = RT.uniform(0, TAU) if q0 % 3 == 0 else az2phi(RT.normal(188, 30)); az = (90 - math.degrees(p)) % 360; z = LEV[0] + RT.uniform(-20.5, -8.4) + 1.6 * math.sin(p * 17); low = z < LEV[0] - 11.8; rd = float(RT.choice([12.6, 16., 23., 32.], p=[.42, .25, .20, .13])); r = cliff(0, p, z)
    if r is None or any(ang(az, q) * PI / 180 * r < (15 if j == 0 else 9.5) for j, q in enumerate(used[0])) or (low and z < float(raw(*pol(p, r + 9))[0]) + 1.2 - 3): continue
    r += 2. if low else .6; x, y = pol(p, r)
    if any(math.hypot(x - q[0], y - q[1]) < max(12.6, (rd + q[7]) / 2) for q in CV) or float(raw(*pol(p, r - 9))[0]) < z + 2.2: continue
    v = int(RT.integers(12)); NR = [q[5] for q in sorted(CV, key=lambda q: math.hypot(x - q[0], y - q[1]))[:7]]; near = [q % 4 for q in NR[:2]]; v = next((w for w in ((v + i) % 12 for i in range(12)) if w % 4 not in near and w not in NR), v); CV.append((x, y, z, out_yaw(p) + RT.normal(0, 9), RT.uniform(.80, 1.12), v, p, rd))
    if len(CV) >= 150: break
for x, y, z, yw, sc, v, p, _ in CV: w = float(np.ptp(Z.protos[f'cave{v}']['mesh'].P[:, 0])) * sc; c = pol(p, math.hypot(x - CX, y - CY) + .6); Z.cut(*c, w + 1.6, 12.4, z - .30, yw, fade=1.2)
HT = Z.T.height(GX, GY).astype(float); HH = HT.copy(); print('崖の家', len(CV), Counter(H.CAVE[q[5] % 4] for q in CV), f'{time.time()-t0:.1f}s')
# ================================================================ 1c. 段と段の間: 石積みの擁壁を3段に重ね、間を路地にする
RISE = 3; LEDGE = []; WSEG = {}; sm = lambda a, w: ND.gaussian_filter1d(ND.maximum_filter1d(a, 2 * w + 1, mode='wrap'), w * .8, mode='wrap')
for i, kd in enumerate(H.RV):
    for v in range(2 if kd in ('plain', 'weep', 'vine', 'door') else 1): dw = kd in ('door', 'shopdoor'); Z.proto(f'ret_{kd}{v}', H.retwall(kd, 8., 5., 10 * i + v + 1), type='house' if dw else None, parts=[doorp('擁壁の戸', 0, -.1, 0, 1.4, 2.5)] if dw else []); WSEG.setdefault(kd, []).append(f'ret_{kd}{v}')
Z.proto('pier', H.masonry(1.5, 6.4, 5, mat='rock_pale', base=-1.).move(0, -.75, 0) + H.masonry(1.5, 6.4, 6, mat='rock_pale', base=-1.).move(0, -.75, 0).rot('z', 90) + H.masonry(1.5, 6.4, 7, mat='rock_pale', base=-1.).move(0, -.75, 0).rot('z', -90) + K.box(1.48, 1.48, 9.3, mat='adobe', z=-3.) + K.box(1.9, 1.9, .3, .05, 'plaster', z=6.3) + K.dome(.72, 'onion', 1, 14, 'copper', rings=8).move(0, 0, 6.6) + finial(1.1).move(0, 0, 7.7), type=None)
FV = []; FF = []; rngA = np.arange(NA)
def strip_mesh(A, B, z, n0=0):  # 前の縁 A と奥の縁 B（同じ点数）を結ぶ床と、両端の小口
    m = len(A); o = sum(len(v) for v in FV); V = np.concatenate([np.c_[A, np.full(m, z)], np.c_[B, np.full(m, z)], [[*A[0], z - 6], [*B[0], z - 6], [*A[-1], z - 6], [*B[-1], z - 6]]]); i = np.arange(m - 1); F = np.concatenate([np.stack([i, i + 1, i + 1 + m], -1), np.stack([i, i + 1 + m, i + m], -1), [[0, m, 2 * m + 1], [0, 2 * m + 1, 2 * m], [m - 1, 2 * m + 2, 2 * m + 3], [m - 1, 2 * m + 3, 2 * m - 1]]]); FV.append(V); FF.append(F + o)
for k in (1, 2, 3):
    lo, hi = ROUT[k] - 10, np.maximum(RIN[k - 1] + 8, ROUT[k] + 16); t = np.linspace(0, 1, 260); RR2 = lo[:, None] + (hi - lo)[:, None] * t; h = raw((CX + RR2 * np.cos(PH)[:, None]).ravel(), (CY + RR2 * np.sin(PH)[:, None]).ravel()).reshape(RR2.shape); zz = np.linspace(LEV[k - 1], LEV[k], RISE + 1); W0 = max(3, int(6 / (ROUT[k].mean() * TAU / NA)))
    def con(z): m = h >= z; j = np.where(m.any(1), h.shape[1] - 1 - np.argmax(m[:, ::-1], 1), 0); return RR2[rngA, j]
    C = [None] * RISE; C[RISE - 1] = np.maximum(sm(con(zz[RISE - 1] + .5), W0), ROUT[k] + 1.)
    for j in range(RISE - 2, -1, -1): C[j] = np.maximum(sm(con(zz[j] + (.5 if j else .6)), W0), C[j + 1] + 7.3)
    gaps = sorted([(az2phi(AZ[k]) % TAU, [0, 15, 13, 14][k] / 2 - .5), (az2phi(CA[3 - k]) % TAU, 3.)] + [(az2phi(q) % TAU, 2.1) for q in ST[k]]); rmean = float(C[0].mean()); old = ROUT[k].copy(); at = lambda j, p: float(np.interp((p % TAU) / TAU * NA, np.arange(NA + 1), np.r_[C[j], C[j][0]]))
    for gi, (g0, w0) in enumerate(gaps):
        g1, w1 = gaps[(gi + 1) % len(gaps)]; g1 += TAU * (g1 <= g0); Lr = (g1 - g0) * rmean
        if Lr < w0 + w1 + 2: continue
        ns = max(1, int(round(Lr / 50))); B = np.linspace(g0, g1, ns + 1); B[1:-1] += RT.uniform(-.15, .15, ns - 1) * (g1 - g0) / ns
        for si in range(ns):
            lev = [LEV[k - 1]] + [zz[j] + RT.uniform(-.7, .9) for j in range(1, RISE)] + [LEV[k]]; off = [RT.uniform(0, 1.6) if j < RISE - 1 else 0. for j in range(RISE)]
            a0 = lambda r: B[si] + (w0 / r if si == 0 else 0.); a1 = lambda r: B[si + 1] - (w1 / r if si == ns - 1 else 0.)
            ring = lambda j, d, n=None: np.array([pol(q, at(j, q) + off[j] + d) for q in np.linspace(a0(at(j, B[si]) + off[j]), a1(at(j, B[si + 1]) + off[j]), n)])
            n = max(4, int((B[si + 1] - B[si]) * rmean / 1.5)); slot = {j: [] for j in range(RISE + 1)}
            for j in range(RISE - 1): # 路地 j: 前の縁 C[j]、奥の擁壁 C[j+1]。家の場所を先に取る
                A = ring(j, -.2, n); D_ = ring(j + 1, -.6, n); strip_mesh(A, D_, lev[j + 1]); q = B[si] + (w0 + 3) / rmean
                while q < B[si + 1] - 5 / rmean:
                    rb = at(j + 1, q) + off[j + 1]; ww = RT.uniform(6.5, 9.5); q2 = q + ww / rb; e_ = np.linspace(q, q2, 5); rb = max(at(j + 1, v) for v in e_) + off[j + 1]; wd = min(at(j, v) for v in e_) + off[j] - rb - .3
                    if q2 > B[si + 1] - 2 / rb: break
                    vis = 130 < (90 - math.degrees(q)) % 360 < 245
                    if wd > 5.9 and RT.random() < (.66 if vis else .5): LEDGE.append((q + ww / rb / 2, rb, wd, ww, lev[j + 1])); slot[j + 1].append((q, q2)); q = q2 + RT.choice([.4, 2.5, 6.], p=[.4, .35, .25]) / rb
                    else: q += RT.uniform(4, 9) / rb
            A = ring(RISE - 1, -.2, n); strip_mesh(A, np.array([pol(q, min(pr(old, q) - 3, at(RISE - 1, q) - 3)) for q in np.linspace(B[si], B[si + 1], n)]), LEV[k] - .02)
            for j in range(RISE):
                P = ring(j, 0., 60); s_ = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; ns_ = max(1, int(round(s_[-1] / 8.))); q = np.linspace(0, s_[-1], ns_ + 1); X = np.interp(q, s_, P[:, 0]); Y = np.interp(q, s_, P[:, 1]); H_ = lev[j + 1] - lev[j]; last = ''
                for i in range(ns_):
                    x, y = (X[i] + X[i + 1]) / 2, (Y[i] + Y[i + 1]) / 2; d = (X[i + 1] - X[i], Y[i + 1] - Y[i]); ph = math.atan2(y - CY, x - CX); beh = any(a - .012 < (ph - B[si]) % TAU + B[si] < b + .012 for a, b in slot[j]); kd = 'plain' if beh else str(RT.choice(['plain', 'weep', 'niche', 'door', 'vine', 'patch', 'stair', 'spout', 'shopdoor'], p=[.13, .20, .10, .17, .17, .07, .06, .04, .06])); kd = 'weep' if kd == last and kd != 'plain' or kd == 'stair' and (ns_ < 3 or j == RISE - 1) else kd; last = kd
                    put(str(RT.choice(WSEG[kd])), x, y, lev[j], math.degrees(math.atan2(d[1], d[0])), scale=(math.hypot(*d) / 8. * 1.012, 1., H_ / 5.), tint=tint(RT.uniform(-.05, .05), 1.35, RT.uniform(52, 80))); obb(x, y, math.hypot(*d), 2.2, math.degrees(math.atan2(d[1], d[0])), True)
                    if kd in ('stair', 'spout'): obb(*loc(x, y, math.degrees(math.atan2(d[1], d[0])), 0, -1.5), 8, 3.4, math.degrees(math.atan2(d[1], d[0])), True)
                if si > 0: put('pier', *P[0], lev[j], math.degrees(math.atan2(Y[1] - Y[0], X[1] - X[0])), scale=(1, 1, max(lev[j + 1], lev[j]) - lev[j] > 5.6 and 1.06 or 1.))
            pi_ = (np.arctan2(GY - CY, GX - CX) - B[si]) % TAU; box = (RR > old.min() - 6) & (RR < C[0].max() + 3) & (pi_ < B[si + 1] - B[si]); I = np.nonzero(box); ph = pi_[I] + B[si]; r = RR[I]; ip = (ph % TAU) / TAU * NA; g = lambda a: np.interp(ip, np.arange(NA + 1), np.r_[a, a[0]]); ed = np.minimum((ph - B[si]) * r - (w0 if si == 0 else 0), (B[si + 1] - ph) * r - (w1 if si == ns - 1 else 0)); v = HH[I]
            for j in range(RISE): m = (r < g(C[j]) + off[j] - .1) & (r > g(old) - 3.5) & (ed > 0); v = np.where(m, lev[j + 1], v)
            HH[I] = v
    RIN[k - 1] = np.maximum(RIN[k - 1], C[0] + 2.8); ROUT[k] = C[RISE - 1] - .1
Z.proto('terrace', K.Mesh(np.concatenate(FV) - [CX, CY, 0], np.concatenate(FF), names=['adobe_pale']), type=None); Z.put('terrace', CX, CY, z=0.); gy, gx = np.gradient(ND.gaussian_filter(HH, .6)); SL = np.degrees(np.arctan(np.hypot(gx, gy))); print('擁壁', sum(len(LOG.get(n, [])) for v in WSEG.values() for n in v), '路地の家の場所', len(LEDGE), [f'{a.mean():.0f}-{b.mean():.0f}' for a, b in zip(RIN, ROUT)], f'{time.time()-t0:.1f}s')
# ================================================================ 2. 大塔（輪郭の設計）。sx=画面右, sd=奥, top=頂の標高
PLAN = [('moon', '月抱きの主塔', 3, 27, 214, 8), ('star', '縦ひだの塔', 45, 10, 181, 0), ('twinA', '双子塔・兄', -45, 6, 172, 20), ('twinB', '双子塔・妹', -76, 44, 163, -10), ('pierced', '透かし冠の塔', 80, 46, 148, 0), ('onion', '玉葱の塔', 98, -26, 137, 10), ('spiral', '螺旋坂の塔', -98, -24, 133, 60),
        ('wind', '風の塔', -146, 34, 121, 38), ('twist', 'ねじれの塔', 142, 62, 128, 25), ('lotus', '蓮の塔', 166, -34, 109, 0), ('step', '段々庭の塔', -152, -56, 101, 40), ('bell', '鐘の塔', -196 + 24, -4, 96, 40), ('books', '書庫の塔', 224, 40, 104, 0), ('build', '工事中の塔', -212, -98, 92, 0), ('beacon', 'のろしの塔', -246, 20, 82, 0), ('pigeon', '鳩の塔', 214, -112, 76, 0), ('aqua', '水の塔', -66, -72, 108, 0), ('astro', '天文の塔', 62, 152, 126, 0), ('glass', '砂時計の塔', -84, 146, 118, 0), ('twinB', '北の見張り塔', 20, 236, 112, 30)]
TOW = {}; names = {}
def radius_at(m, z): q = m.P[np.abs(m.P[:, 2] - z) < 3.5]; return float(np.percentile(np.hypot(q[:, 0], q[:, 1]), 80)) if len(q) else 3.
for k, (kind, jp, sx, sd, top, yw) in enumerate(PLAN):
    x, y = view(sx + R.normal(0, 1.), sd + R.normal(0, 1.)); a = np.linspace(0, TAU, 13); rr = {'moon': 14, 'spiral': 15, 'step': 11, 'books': 11, 'aqua': 14}.get(kind, 8.5); zb = float(np.median(rz(x + rr * np.cos(a), y + rr * np.sin(a)))); m = TW.BIG[kind](top - zb, seed=k + 1); hd = lambda q: math.hypot(q[0], q[1]); pid = 'tw_' + kind + ('' if 'tw_' + kind not in Z.protos else '2'); lo, hi = m.bounds(); Hh = float(hi[2])
    parts = [doorp('大扉', 0, -rr * .85, 0, 2.6, 4.4), lampp('頂の灯', 0, 0, Hh * .86, 2.), dict(name='露台の窓', type='window', pos=(0, -radius_at(m, Hh * .5), Hh * .5), size=(1.4, 2.8, .3), interact=dict(pos=(0, -radius_at(m, Hh * .5), Hh * .5), action='open'))]
    Z.proto(pid, m, type='tower', parts=parts, coll='cylinder'); tn = {'twist': tint(.02, 1.3, 95), 'onion': tint(.02, 1.4, 60), 'spiral': tint(.05, 1.5, 70), 'wind': tint(.05, 1.3, 60), 'lotus': tint(.03, 1.3, 60), 'build': tint(.02, 1.2, 60)}.get(kind, (1, 1, 1)); put(pid, x, y, zb, out_yaw(math.atan2(y - CY, x - CX)) + yw * .3 if kind not in ('moon',) else -math.degrees(VA) - 8, tint=tn, label=jp); kind == 'aqua' and (Z.proto('aquaw', TW.aqua_falls(top - zb, k + 1), type=None), put('aquaw', x, y, zb, out_yaw(math.atan2(y - CY, x - CX)) + yw * .3, tint=tint(.08, 1.4, 210))); disc(x, y, rr + 3); TOW[jp] = (x, y, zb, Hh, m)
print('大塔', len(TOW), f'{time.time()-t0:.1f}s')
def link(a, b, kind, f=.55, w=3.4, zz=None):
    """塔と塔の空中の橋。低い方の塔の高さ f の所へ、両端が胴に食い込むようにかける"""
    A, B = TOW[a], TOW[b]; z = zz or min(A[2] + A[3] * f, B[2] + B[3] * f); d = np.array([B[0] - A[0], B[1] - A[1]]); D = np.hypot(*d); d /= D; ra, rb = radius_at(A[4], z - A[2]) - 1.1, radius_at(B[4], z - B[2]) - 1.1; L = D - ra - rb; n = f'br_{a}_{b}'; Z.proto(n, H.bridge(L, kind, w), type='bridge', parts=[lampp('橋の灯', L / 2, w * .5, 1.8, .7)]); put(n, A[0] + d[0] * ra, A[1] + d[1] * ra, z, math.degrees(math.atan2(d[1], d[0])), label=f'空の橋・{a}〜{b}')
link('双子塔・兄', '双子塔・妹', 'hall', .60, 3.6); link('月抱きの主塔', '双子塔・兄', 'arch', .56); link('月抱きの主塔', '縦ひだの塔', 'arch', .50); link('縦ひだの塔', '透かし冠の塔', 'arch', .50, 3.); link('透かし冠の塔', '玉葱の塔', 'hall', .36, 3.4); link('双子塔・妹', '螺旋坂の塔', 'rope', .52, 2.6); link('透かし冠の塔', 'ねじれの塔', 'rope', .40, 2.6); link('蓮の塔', 'ねじれの塔', 'arch', .52, 2.8); link('風の塔', '鐘の塔', 'arch', .58, 2.8); link('段々庭の塔', '螺旋坂の塔', 'rope', .46, 2.6); link('天文の塔', '砂時計の塔', 'rope', .55, 2.6)
# ================================================================ 3. 軸線: 王宮・大門・大階段
PAL = view(-1, -9); PY = -math.degrees(VA) - 13; ps = [doorp('王宮の大扉', 0, -23.2, 0, 5, 9), lampp('大門の吊り灯', 0, -25.2, 15.5, 2.4), lampp('左翼の灯', -19, -22, 5, 1.5), lampp('右翼の灯', 19, -22, 5, 1.5)] + [dict(name=f'玉座の間の窓{i}', type='window', pos=(x, -23, z), size=(1.8, 4, .3), interact=dict(pos=(x, -23, z), action='open')) for i, (x, z) in enumerate(((-4.4, 8), (4.4, 8)))]
Z.proto('palace', H.palace(3), type='building', parts=ps); put('palace', *PAL, float(np.median(rz(*(np.array(PAL)[:, None] + R.normal(0, 15, (2, 40)))))), PY, label='月の王宮'); obb(*PAL, 74, 54, PY, True)
def mk_stair(k, phi, w, tan, name, label, **kw):
    r, run, rise = slope_fit(k, phi, tan, w); Z.proto(name, H.gstair(w, run, rise, land=kw.pop('land', 5.) + max(0, r - pr(ROUT[k], phi)), **kw), type='building'); x, y = pol(phi, r); put(name, x, y, LEV[k] - rise, out_yaw(phi), label=label); strip(pol(phi, r - 16), pol(phi, r + run + 7), w + 3); return r, run, rise
Z.proto('ramp', H.gstair(17, run, rise, land=8 + max(0, rg - pr(ROUT[0], GP)), lane=5.5, arches=5, posts=8, deep=9), type='building', parts=[lampp(f'坂の灯{i}', sg * 8.2, -run * t, rise * (1 - t) + 3.4, 1.) for i, (sg, t) in enumerate([(a, b) for a in (-1, 1) for b in (0, .29, .57, .86)])]); put('ramp', *pol(GP, rg), LEV[0] - rise, out_yaw(GP), label='隊商の大階段'); strip(pol(GP, rg - 40), pol(GP, rg + run + 40), 20)
gx0, gy0 = pol(GP, pr(ROUT[0], GP) - 4.5); Z.proto('gate_main', H.gate_main(), type='building', parts=[doorp('左の扉', -4.4, 1, 0, 4.4, 14), doorp('右の扉', 4.4, 1, 0, 4.4, 14), lampp('門灯・左', -5.6, -5.4, 9.8, 1.5), lampp('門灯・右', 5.6, -5.4, 9.8, 1.5)]); put('gate_main', gx0, gy0, LEV[0], out_yaw(GP), label='暁の大門'); obb(gx0, gy0, 44, 14, out_yaw(GP), True)
glx, gly = pol(GP, rg + run + 9); Z.proto('gate_low', H.gate_low(), type='building', parts=[lampp('灯・左', -5, -2.6, 7.4, 1.2), lampp('灯・右', 5, -2.6, 7.4, 1.2)]); put('gate_low', glx, gly, None, out_yaw(GP), foot=7, label='砂の門'); obb(glx, gly, 28, 8, out_yaw(GP), True)
for k in (1, 2, 3): mk_stair(k, az2phi(AZ[k]), [0, 15, 13, 14][k], .52, f'gst{k}', ['', '市の大階段', '泉の大階段', '王の大階段'][k], lane=[0, 4, 0, 5][k], arches=3, posts=4)
AV = [pol(GP, pr(ROUT[0], GP) - 8)] + sum([[pol(az2phi(AZ[k]), pr(RIN[k - 1], az2phi(AZ[k])) + 9), pol(az2phi(AZ[k]), pr(ROUT[k], az2phi(AZ[k])) - 14)] for k in (1, 2, 3)], [])
for k in range(0, len(AV) - 1, 2): strip(AV[k], AV[k + 1], 13)
for k in range(1, 3): p = np.mean([AV[2 * k - 1 + 1], AV[2 * k - 1 + 1]], 0); disc(*p, 9)
PLZ = [pol(GP - .02, (pr(ROUT[0], GP) + pr(RIN[0], GP)) / 2), pol(az2phi(AZ[1] + 2), (pr(ROUT[1], az2phi(AZ[1])) + pr(RIN[1], az2phi(AZ[1]))) / 2)]; disc(*PLZ[0], 15); disc(*PLZ[1], 12)
GAR = []; RUTS_ = []
# ================================================================ 4. 水段: 頂から下まで落ちる一本の水
prev = None
for k in (3, 2, 1, 0):
    phi = az2phi(CA[3 - k]); r, ru, ri = slope_fit(k, phi, .62, 7); n = f'cas{k}'; Z.proto(n, H.cascade(6.5, ru, ri, 5 if k else 7), type='water'); x, y = pol(phi, r); put(n, x, y, LEV[k] - ri, out_yaw(phi), label=f'水の段{4-k}'); Z.proto(f'casw{k}', H.cascade(6.5, ru, ri, 5 if k else 7, True), type=None); put(f'casw{k}', x, y, LEV[k] - ri, out_yaw(phi), tint=tint(.05, 1.75, 192)); strip(pol(phi, r - 4), pol(phi, r + ru + 6), 11)
    if prev is not None: # 町なかの水路
        q = pol(phi, r - 1); d = np.subtract(q, prev); L = float(np.hypot(*d)); Z.proto(f'ch{k}', H.channel(L), type='water'); put(f'ch{k}', *prev, LEV[k] - .1, math.degrees(math.atan2(d[1], d[0])), label=f'水路{k}'); strip(prev, q, 5)
    prev = pol(phi, r + ru + 6)
    if k: strip(prev, np.array(prev) - ED * 40, 8.5); GAR.append((prev, k))  # 全景から水が見えるよう、手前を水の庭にして家を建てない
Z.proto('pond', K.lathe([(7.5, -4), (7.5, .7), (6.8, .7), (6.8, .3), (1e-3, .3)], 20, 'plaster') + K.lathe([(6.8, .5), (1e-3, .5)], 20, 'pool'), type='water'); q = pol(az2phi(CA[3]), np.hypot(prev[0] - CX, prev[1] - CY) + 7.5); a = np.linspace(0, TAU, 24); put('pond', *q, float(np.percentile(rz(q[0] + 6 * np.cos(a), q[1] + 6 * np.sin(a)), 85)) - .1, label='水の終わりの池'); disc(*q, 10)
for k, n in ((1, 5), (2, 4), (3, 2), (0, 3)):
    for i, az in enumerate(ST[k]): mk_stair(k, az2phi(az), [5, 5, 4.6, 4.4][k], .66, f'st{k}_{i}', f'崖の階段{k}-{i}', arches=2, posts=2)
for i in range(3): Z.proto(f'scaf{i}', H.scaffold(i, 15 + 2 * i, 10 + i), type='building')
Z.proto('hoist1', H.hoist(9.2), type='building'); Z.proto('hoist', H.hoist(18), type='building', parts=[dict(name='籠', type='prop', pos=(0, -7.6, -12.4), size=(2, 1.2, 2), movable=dict(kind='slide', axis_pos=(0, -7.6, -12.4), axis_dir=(0, 0, 1), distance=16), interact=dict(pos=(0, -4, 1), action='open'))])
for k in (0,):
    for i, az in enumerate(SCF):
        phi = az2phi(az); r = cliff(k, phi, (LEV[k] + (LEV[k - 1] if k else LEV[0] - 20)) / 2 - 5)
        if r and i % 5 != 4: x, y = pol(phi, r + 1.5); put(f'scaf{i%3}', x, y, None, out_yaw(phi), foot=2.)
for k in (0, 1):
    for az in HOI[k]: phi = az2phi(az); x, y = pol(phi, pr(ROUT[k], phi) - 2.1); put('hoist1' if k else 'hoist', x, y, LEV[k] + .1, out_yaw(phi)); disc(x, y, 4)
# ================================================================ 5. 城壁・欄干・小塔
for v in range(4): Z.proto(f'wall{v}', H.wallseg(10., 5.5, v), type='building')
for v in range(3): Z.proto(f'rail{v}', H.rail(8., v), type='building')
for v in range(5): Z.proto(f'turret{v}', H.turret(v), type='tower', parts=[doorp('戸口', 0, -3.6, 0, 1.4, 2.4)])
gap = lambda k, az, w: any(abs((az - q + 180) % 360 - 180) * PI / 180 * ROUT[k].mean() < w for q in used[k][:0])
def wall(x, y, yaw, i, az, s):
    d = abs((az - AZ[0] + 180) % 360 - 180) * PI / 180 * ROUT[0].mean(); c = abs((az - CA[3] + 180) % 360 - 180) * PI / 180 * ROUT[0].mean()
    if d < 21 or c < 6: return
    st = any(abs((az - q + 180) % 360 - 180) * PI / 180 * ROUT[0].mean() < 6 for q in stairs0)
    if st: return
    if i % 4 == 2: v = [int(R.integers(3)), 3, int(R.integers(3)), 4][i // 4 % 4]; x2, y2 = loc(x, y, yaw, 0, -1.); put(f'turret{v}', x2, y2, LEV[0], yaw, scale=(1, 1, R.uniform(.82, 1.25)), tint=tint(R.uniform(-.06, .07), R.uniform(1.2, 1.7), R.uniform(35, 100))); obb(x, y, 9, 9, yaw, True)
    put(f"wall{int(R.choice(4, p=[.58,.14,.14,.14]))}", x, y, LEV[0], yaw, scale=(s, 1, R.uniform(.96, 1.06)), tint=tint(R.uniform(-.03, .05), 1.3, R.uniform(45, 75))); obb(x, y, 11, 5, yaw, True)
stairs0 = [azof(*q[:2]) for n in LOG if n.startswith('st0_') for q in LOG[n]]; along(0, 2.6, 10., wall)
for k in (1, 2, 3):
    st = ST[k]
    def rl(x, y, yaw, i, az, s, k=k):
        g = lambda q, w: abs((az - q + 180) % 360 - 180) * PI / 180 * ROUT[k].mean() < w
        if g(AZ[k], 10.5) or g(CA[3 - k], 6) or any(g(q, 5) for q in st): return
        put(f"rail{int(R.choice(3, p=[.62,.18,.20]))}", x, y, LEV[k] - .15, yaw, scale=(s, 1, 1)); obb(x, y, 8, 2.4, yaw, True)
    along(k, .75, 8., rl)
Z.proto('repair', H.repair(), type='prop'); REP = []
for k, azs in ((3, (60, 118)), (2, (300, 150, 45)), (1, (232, 78)), (0, (212, 20))): # 修理中の塀（場所だけ先に取る）
    for az in azs:
        for t in range(20):
            p = az2phi(az + t * 2.5); x, y = pol(p, pr(ROUT[k], p) - 7); yw = out_yaw(p) + 180
            if obb(x, y, 9, 9, yw)[0] == 0: obb(x, y, 9, 9, yw, True); REP.append((x, y, yw)); break
DRF = []
for k, n in ((3, 3), (2, 6), (1, 7), (0, 8)): # 欄干と崖の陰の吹きだまり（場所だけ先に取る）
    for _ in range(60):
        p = az2phi(R.uniform(0, 360)); x, y = pol(p, pr(ROUT[k], p) - 4.2); yw = out_yaw(p) + 180
        if obb(x, y, 9, 5, yw)[0] < .25: obb(x, y, 9, 5, yw, True); DRF.append((x, y, yw)); n -= 1
        if n == 0: break
STP = pol(az2phi(AZ[3] - 14), pr(ROUT[3], az2phi(AZ[3] - 14)) - 4.6); disc(*STP, 8)  # 頂の物語の場所
# ================================================================ 6. 家並み
HP = {}; WL = {}; ROSE = []
for i, (kind, n) in enumerate((('lean', 6), ('cube', 4), ('step', 4), ('tall', 3), ('court', 2), ('ell', 2), ('vault', 2), ('badgir', 2), ('shop', 3), ('loggia', 2), ('garden', 2), ('hives', 2), ('arch', 1), ('ruin', 1), ('khan', 1), ('hall', 1), ('bath', 1), ('mill', 1), ('kiln', 1))):
    for j in range(n):
        H.DOORS.clear(); r = np.random.default_rng(100 * i + j + SEED); wl = ['adobe', 'adobe_pale', 'plaster', 'adobe_pale', 'adobe', 'plaster', 'plaster_rose'][(i * 3 + j * 2) % 7] if kind not in ('ruin', 'kiln', 'hives', 'khan', 'bath') else ['adobe', 'adobe_pale'][j % 2]; m, w, d = H.HOUSES[kind](r, wl); dr = H.DOORS[0] if H.DOORS else (0, -d / 2, 0, 1.2, 2.2, 0); big = kind in ('khan', 'hall', 'bath', 'mill', 'kiln', 'arch'); nm = f'h_{kind}{j}'; pt = [doorp('扉', *dr)]
        if kind == 'mill': pt.append(dict(name='帆', type='prop', pos=(0, -4.3, 10.6), size=(12, 12, 1), movable=dict(kind='rotate', axis_pos=(0, -4.3, 10.6), axis_dir=(0, 1, 0), angle_deg=360)))
        Z.proto(nm, m, type={'shop': 'shop', 'kiln': 'shop'}.get(kind, 'building' if big else 'house'), parts=pt); HP[nm] = (w, d, kind, float(m.bounds()[1][2])); WL[nm] = wl
        if wl == 'plaster_rose':
            for sfx, w2, rk in (('b', 'plaster_saffron', 1), ('c', 'plaster', 3)): m2, _, _ = H.HOUSES[kind](np.random.default_rng(100 * i + j + SEED), w2); ht = float(np.percentile(m2.P[:, 2], 99.5)); Z.proto(nm + sfx, m2 + K.join(H.roof(rk, min(w, 7.) * .8, 0, j)).scale(.8, .55, .8).move(0, -d * .10, ht - .75), type='house', parts=pt); ROSE.append(nm)
for i, k in enumerate(H.MINI): Z.proto('m_' + k, H.mini(k, i), type='tower', parts=[doorp('扉', 0, -2.4, 0, 1.4, 2.4), lampp('窓明かり', 0, 0, 12, 1.2)])
D = {'rich': dict(court=2, loggia=3, garden=3, step=1.5, tall=1.5, cube=.7), 'mid': dict(cube=2, step=3, tall=3, ell=1.5, badgir=2, garden=.7, loggia=.8, shop=.8, court=.8), 'poor': dict(cube=3, vault=2, hives=1.2, step=2, ell=1.5, badgir=1.2, tall=1), 'market': dict(shop=5, step=1.5, tall=1.5, loggia=1, cube=1), 'village': dict(cube=2.5, vault=1.5, hives=2, badgir=1, ell=1)}
def choose(dist):
    w = D[dist]; k = str(R.choice(list(w), p=np.array(list(w.values())) / sum(w.values()))); return str(R.choice([n for n in HP if HP[n][2] == k]))
def sty(dist): L, H0 = dict(rich=(.06, 70), mid=(.02, 58), poor=(-.03, 52), market=(.03, 45), village=(0, 60))[dist]; return tint(L + R.normal(0, .035), 1.25 + R.uniform(0, .35), H0 + R.normal(0, 16))
HS = []
def house(n, x, y, yaw, dist, hz=(.88, 1.3), z=None, lim=.05, mark=True):
    w, d, kind, h = HP[n]; f, q, (i0, i1, j0, j1) = obb(x, y, w * .97, d * .97, yaw)
    if f > lim: return False
    hh = HH[i0:i1, j0:j1][q]
    if z is None and hh.max() - hh.min() > 1.6: return False
    if z is None and float(rz(*np.array([loc(x, y, yaw, u_ * w, -d / 2 - 1.5) for u_ in (-.45, 0, .45)]).T).min()) < hh.min() - .35: return False
    s = (R.uniform(.9, 1.1), R.uniform(.92, 1.08), R.uniform(*hz)); 
    if kind in ('mill', 'hall', 'khan', 'bath', 'arch', 'kiln'): s = (1, 1, 1)
    zz = float(hh.min()) if z is None else z; put(n + (str(RT.choice(['', 'b', 'c'])) if n in ROSE else ''), x, y, zz - .05, yaw, scale=s, tint=sty(dist) if WL[n] != 'plaster_rose' else tint(.06 + R.normal(0, .03), 1.75, 105 + R.normal(0, 18))); obb(x, y, w * s[0], d * s[1], yaw, True); HS.append((x, y, zz, yaw, w * s[0], d * s[1], kind, dist, h * s[2])); return True
noise = lambda p, k: math.sin(p * 3 + k * 1.7 + SEED) * .5 + math.sin(p * 7 + k * 2.9) * .3 + math.sin(p * 13 + k) * .2
# 目立つ大きな建物と小塔を先に
for kind, k, azs in (('khan', 0, (best - 14, 62)), ('hall', 1, (best + 16, 38, 285)), ('bath', 1, (best - 16, 110)), ('hall', 2, (best + 26, 80)), ('mill', 0, (best + 48, best - 40, 20, 100, 300)), ('kiln', 0, (best + 36, 130)), ('hall', 0, (best + 62, 340)), ('bath', 2, (330,))):
    for az in azs:
        for t in range(14):
            p = az2phi(az + R.uniform(-3, 3) * t * .6); mid = (pr(RIN[k], p) + pr(ROUT[k], p)) / 2 + R.uniform(-4, 4)
            if house(f'h_{kind}0', *pol(p, mid), out_yaw(p) + R.uniform(-6, 6), 'mid', lim=.02): break
for k, n in ((0, 34), (1, 28), (2, 14), (3, 5)):
    c = 0; P = []
    for _ in range(1500):
        p = R.uniform(0, TAU); a, b = pr(RIN[k], p) + 4 if k < 3 else 30, pr(ROUT[k], p) - 6; r = R.uniform(a, b); x, y = pol(p, r)
        if any((x - q[0]) ** 2 + (y - q[1]) ** 2 < 19 ** 2 for q in P) or obb(x, y, 8, 8, 0)[0] > 0: continue
        P.append((x, y)); kd = H.MINI[int(R.integers(len(H.MINI)))]; put('m_' + kd, x, y, None, out_yaw(p) + R.uniform(-30, 30), foot=2.5, scale=(R.uniform(.9, 1.15),) * 2 + (R.uniform(.8, 1.25) * (1.08 if k < 2 else .9),), tint=sty(['poor', 'mid', 'rich', 'rich'][k])); obb(x, y, 7.5, 7.5, 0, True); c += 1
        if c == n: break
# 通りに沿った列: 縁から順に、表・裏・通り・表・裏…
for k in (0, 1, 2, 3):
    for ri, o in enumerate((10., 19.5, 32.5, 42., 55., 64.)):
        p = R.uniform(0, .1); cnt = 0
        while p < TAU:
            ro, ii = pr(ROUT[k], p), pr(RIN[k], p) if k < 3 else 0.; r = ro - o + 2.2 * noise(p, ri + 7 * k)
            if r < ii + 5.5: p += 5 / max(ro, 30); continue
            az = (90 - math.degrees(p)) % 360; dg = abs((az - best + 180) % 360 - 180); dist = 'market' if (k == 0 and dg < 22) or (k == 1 and dg < 16) else ('rich' if k >= 2 else ('poor' if k == 0 and noise(p * 1.3, 3) > -.05 else 'mid')); n = choose(dist); w, d, kind, h = HP[n]; inward = ri % 2 == 1; saw = 16 * noise(p * .8, 11) + (14 if 130 < az < 250 else 0); yaw = out_yaw(p) + (180 if inward else 0) + saw * (.4 if k == 0 and ri == 0 else 1) + R.normal(0, 3); ok = house(n, *pol(p, r), yaw, dist, (.9, 1.45) if k < 2 else (.85, 1.15)); cnt += ok; p += ((w * .98 + (R.choice([.2, .4, 2.8], p=[.45, .3, .25]))) if ok else 2.4) / r
# すきまを小さな家で埋める
for k in (0, 1, 2):
    for _ in range(1500 if k < 2 else 500):
        p = R.uniform(0, TAU); a, b = pr(RIN[k], p) + 5, pr(ROUT[k], p) - 6; r = math.sqrt(R.uniform(a * a, max(b * b, a * a + 1))); x, y = pol(p, r); n = str(R.choice(['h_cube0', 'h_cube1', 'h_cube2', 'h_tall0', 'h_tall1', 'h_step1', 'h_cube3']))
        if obb(x, y, HP[n][0] + 1.6, HP[n][1] + 1.6, 0)[0] < .03: house(n, x, y, out_yaw(p) + R.choice([0, 90, 180, 270]) + R.normal(0, 8), ['poor', 'mid', 'rich'][k], (.8, 1.2))
print('家', len(HS), f'{time.time()-t0:.1f}s')
for x, y, z, yw, sc, v, p, _ in CV: put(f'cave{v}', x, y, z, yw, scale=sc, tint=tint(RT.uniform(-.05, .05), RT.uniform(1.2, 1.7), RT.uniform(35, 110))); obb(*loc(x, y, yw, 0, 2), 9, 12, yw, True)
# 路地の家: 擁壁に背をつける
nl = 0; LH = [n for n in HP if HP[n][2] == 'lean']; BH = [n for n in HP if HP[n][2] in ('cube', 'tall', 'shop')]
for i, (q, rb, wd, ww, z) in enumerate(LEDGE):
    for t in range(5):
        n = str(RT.choice(BH if wd > 11.5 and t < 2 else LH)); w, d = HP[n][:2]
        if d + .75 + max(1.15, -float(Z.protos[n]['mesh'].P[:, 1].min()) - d / 2 + .5) > wd: continue
        x, y = pol(q, rb + .75 + d / 2); u_, v_ = np.meshgrid(np.linspace(-w / 2 - .3, w / 2 + .3, 9), np.linspace(-d / 2 - 1.5, d / 2 - .8, 7)); a_ = math.radians(out_yaw(q))
        if np.abs(rz(x + (u_ * math.cos(a_) - v_ * math.sin(a_)).ravel(), y + (u_ * math.sin(a_) + v_ * math.cos(a_)).ravel()) - z).max() > .4: continue
        if house(n, *pol(q, rb + .75 + d / 2), out_yaw(q) + RT.normal(0, 1.5), ['mid', 'rich', 'poor'][i % 3], (.88, 1.12), z=z, lim=.12): nl += 1; break
print('路地の家', nl)
# 崖の足もとの岩
for i in range(5): Z.proto(f'rock{i}', K.rock(1., i + 3, 2, .4, .8, 'rock'), type=None)
for k, n in ((0, 420),):
    for _ in range(n):
        p = R.uniform(0, TAU); az = (90 - math.degrees(p)) % 360; r = cliff(k, p, LEV[k] - (R.uniform(9, 17) if k else R.uniform(12, 23)))
        if r is None or any(abs((az - q + 180) % 360 - 180) * PI / 180 * r < 11 for q in used[k]): continue
        sc = (R.uniform(1, 3.4), R.uniform(1, 2.6), R.uniform(1.2, 3.)); x, y = pol(p, r + R.uniform(-1, 3)); q = np.linspace(0, TAU, 13); hh = np.r_[rz(x + max(sc[:2]) * np.cos(q), y + max(sc[:2]) * np.sin(q)), rz(x + max(sc[:2]) * .5 * np.cos(q), y + max(sc[:2]) * .5 * np.sin(q))]
        if free(x, y, 1.5) and np.ptp(hh) < 1.1 * sc[2]: put(f'rock{int(R.integers(5))}', x, y, float(hh.min()) - .12 * sc[2], R.uniform(0, 360), scale=sc, tint=tint(R.uniform(-.06, .03), 1.8, 38))
# ================================================================ 7. 小物・木・布・人
TYPED = dict(cart=H.cart, well=H.well, lamppost=H.lamppost, rugs=H.rugs, firepit=H.firepit, trough=H.trough, hay=H.hay, bricks=H.bricks, boat=H.boat)
for n, f in TYPED.items(): Z.proto(n, f(), type={'well': 'water', 'trough': 'water', 'lamppost': 'lamp', 'firepit': 'lamp'}.get(n, 'prop'))
for i in range(5): Z.proto(f'stall{i}', H.stall(i), type='shop')
for i in range(3): Z.proto(f'crates{i}', H.crates(i), type='prop'); Z.proto(f'laundry{i}', H.laundry(4.5, i, 2.4), type='prop'); Z.proto(f'palm{i}', K.palm(8, i + 2, lod=2, dates=False), type='tree'); Z.proto(f'sail{i}', H.sail(9, 6.5, ['cloth_stripe', 'cloth_saffron', 'cloth_rose'][i], i), type='prop')
for i, (m, f) in enumerate((('leaf_green', 'flower_pink'), ('leaf_silver', None), ('leaf_green', None))): Z.proto(f'bush{i}', leafy(1.15, i, 14, m, f), type=None)
Z.proto('cypress', H.cypress(9), type='tree'); Z.proto('pots', sum([H.pot(h, m, 8, x, y) for h, m, x, y in ((.9, 'terracotta', 0, 0), (.7, 'terracotta', .8, .1), (1.1, 'ceramic_cream', .3, .8), (.5, 'ceramic_blue', -.6, .4))], K.Mesh()), type='prop')
FC = ('cloth_red', 'cloth_saffron', 'cloth_teal', 'cloth_rose')
for i, m in enumerate(FC): Z.proto(f'flag{i}', K.cyl(.16, 17, 6, mat='wood') + K.dome(.3, 'onion', 1, 8, 'gold', rings=5).move(0, 0, 16.9) + cloth('flag', 10, 5, 4.6, m, i % 3, 14, .05).move(.1, 0, 12), type='prop'); Z.proto(f'streamer{i}', K.cyl(.10, 11, 5, mat='wood') + cloth('flag', 7, 4, 1.6, m, (i + 1) % 3, 12, .04).move(.05, 0, 9.1), type='prop')
PP = H.people(); [Z.proto('p_' + n, m, type='character') for n, m in PP.items()]; [Z.proto(n, m, type='character') for n, m in H.camels().items()]
[Z.proto(f'bed{i}', H.bed(i), type='prop') for i in range(3)]; Z.proto('goat0', H.goat(0, 'fur_white'), type='character'); Z.proto('goat1', H.goat(1, 'fur_dark', True), type='character')
for i, f in enumerate((.32, -.22, .55)): from core.folk import bird; from zones.z4_city.geom import light; Z.proto(f'bird{i}', light(bird(.95, f), .018), type='character')
gst = lambda n, x, y, yaw=0., **k: put(n, x, y, None, yaw, interact=dict(pos=(0, -1, 1.2), action='greet'), **k)
SP = []; PW = np.array([4, 2, 2, 2, 1, 1, 1, 1.2, 1.5, 1, 1.5, .8, .8, .7, .7, 1.6, .5]); PW /= PW.sum()
for x, y, z, yaw, w, d, kind, dist, h in HS: # 戸口と軒先の小物
    for t in range(2):
        px, py = loc(x, y, yaw, R.uniform(-.45, .45) * w, -d / 2 - R.uniform(1.2, 2.2))
        if R.random() > .62 or not free(px, py, 1) or any((px - q[0]) ** 2 + (py - q[1]) ** 2 < 3 for q in SP[-40:]): continue
        n = str(R.choice(['pots', 'crates0', 'crates1', 'crates2', 'laundry0', 'laundry1', 'laundry2', 'cart', 'bush0', 'bush1', 'bush2', 'rugs', 'hay', 'trough', 'bricks', 'lamppost', 'firepit'], p=PW)); put(n, px, py, None, yaw + R.normal(0, 14), scale=R.uniform(.9, 1.15)); SP.append((px, py))
        if n in ('cart', 'rugs', 'hay', 'laundry0', 'laundry1', 'laundry2'): obb(px, py, 3, 2, yaw, True)
def spots(n, k, r=2., tries=20):
    o = []
    for _ in range(n * tries):
        p = R.uniform(0, TAU); a, b = pr(RIN[k], p) + 3 if k < 3 else 5, pr(ROUT[k], p) - 4; q = math.sqrt(R.uniform(a * a, b * b)); x, y = pol(p, q)
        if free(x, y, r) and np.ptp(rz(x + np.array([3, -3, 0, 0]), y + np.array([0, 0, 3, -3]))) < 1. and all((x - s[0]) ** 2 + (y - s[1]) ** 2 > 16 for s in o): o.append((x, y, p))
        if len(o) == n: break
    return o
for k, n in ((0, 90), (1, 70), (2, 45), (3, 10)):
    for x, y, p in spots(n, k): put(['palm0', 'palm1', 'palm2', 'cypress', 'palm0'][int(R.integers(5))], x, y, None, R.uniform(0, 360), scale=R.uniform(.75, 1.25)); disc(x, y, 1)
for k, n in ((0, 16), (1, 12), (2, 8)):
    for i, (x, y, p) in enumerate(spots(n, k, 4)): put(['well', 'sail0', 'sail1', 'sail2'][i % 4], x, y, None, out_yaw(p)); disc(x, y, 3)
def along_av(k, side, step, f): 
    a, b = np.array(AV[k]), np.array(AV[k + 1]); d = b - a; L = np.hypot(*d); d /= L; n = np.array([d[1], -d[0]])
    for s in np.arange(2, L - 1, step): f(*(a + d * s + n * side), math.degrees(math.atan2(d[1], d[0])), s)
for k in range(0, len(AV) - 1, 2): # 大通りの並木・灯・市
    for sd in (-1, 1): along_av(k, sd * 6.2, 7.5, lambda x, y, yw, s: min(math.hypot(x - q[0], y - q[1]) for q in PLZ) > 15 and (put(['palm1', 'cypress'][int(s / 7.5) % 2], x, y, None, R.uniform(0, 360), scale=R.uniform(.85, 1.1)), put('lamppost', x + 1.6, y + .5)))
for c, (px, py) in enumerate(PLZ): # 市の広場: 天幕を輪に並べる
    n = 11 if c == 0 else 8; rr = 12 if c == 0 else 9
    for i in range(n):
        a = i * TAU / n + .2; x, y = px + rr * math.cos(a), py + rr * math.sin(a)
        if abs(((a - (GP if c == 0 else az2phi(AZ[1]))) + PI) % PI - 0) < .28: continue
        put(f'stall{(i*2)%5}', x, y, None, math.degrees(a) - 90 + R.normal(0, 6))
    put('well', px, py); [put(f'sail{i%3}', px + (rr - 6) * math.cos(a), py + (rr - 6) * math.sin(a), None, math.degrees(a)) for i, a in enumerate((1.2, 3.3, 5.2))]
    for i in range(16 if c == 0 else 11): a = R.uniform(0, TAU); r = R.uniform(3.5, rr - 2.2); gst('p_' + str(R.choice(list(PP))), px + r * math.cos(a), py + r * math.sin(a), R.uniform(0, 360))
for x, y, z, yaw, w, d, kind, dist, h in HS: # 通りの人
    if R.random() < .13: px, py = loc(x, y, yaw, R.uniform(-.4, .4) * w, -d / 2 - 2.6); free(px, py, 1) and gst('p_' + str(R.choice(list(PP))), px, py, R.uniform(0, 360))
for k in range(0, len(AV) - 1): a, b = np.array(AV[k]), np.array(AV[k + 1]); [gst('p_' + str(R.choice(['walk1', 'walk2', 'carryh', 'carry', 'child'])), *(a + (b - a) * t + R.uniform(-3.5, 3.5, 2)), R.uniform(0, 360)) for t in R.random(5) if k % 2 == 0]
for (gx, gy), k in GAR: # 水の庭: 低い植えこみと灯
    for t in np.arange(3, 38, 5.):
        for sd in (-3.4, 3.4): x, y = np.array([gx, gy]) - ED * t + ER * sd; tier(x, y) == k - 1 and SL[int(y - CY + HALF), int(x - CX + HALF)] < 6 and put(['bush0', 'bush1', 'bush2', 'lamppost', 'pots'][int(t + sd) % 5], x, y, None, t * 40, scale=R.uniform(.9, 1.3))
for k in range(0, len(AV) - 1, 2): a, b = np.array(AV[k]), np.array(AV[k + 1]); Z.path([a, (a + b) / 2 + 1., b], w=7.5, s_=.9, tracks='many'); d_ = (b - a) / np.hypot(*(b - a)); Z.path([a + np.array([-d_[1], d_[0]]) * 2.2, b + np.array([-d_[1], d_[0]]) * 2.2], w=2.2, s_=.8, tracks='cart')
for c, (px, py) in enumerate(PLZ):
    for rr in ((3.6, 9.) if c == 0 else (3.2, 7.)): Z.path([(px + rr * math.cos(q), py + rr * math.sin(q)) for q in np.linspace(0, TAU, 25)], w=6., s_=.9, tracks='many', fade=False)
for k, o, w, tr in ((0, 4.6, 3., None), (0, 26., 3.2, 'cart'), (0, 48.5, 2.6, None), (1, 4.6, 3., None), (1, 26., 3., 'cart'), (2, 4.6, 3., 'cart'), (2, 26., 2.6, None), (3, 5., 3., 'many')): # 段をめぐる通り（家並みの列の間）
    P_ = []; q = [q for q in np.linspace(0, TAU, 181)]
    for p in q:
        r = pr(ROUT[k], p) - o + (2.2 * noise(p, 2 + 7 * k) if o > 20 else 0); ok = r > (pr(RIN[k], p) + 2 if k < 3 else 20)
        if ok: P_.append(pol(p, r))
        if (not ok or p == q[-1]) and P_:
            if len(P_) > 6: Z.path(P_, w=w, s_=.7, tracks=tr); tr == 'cart' and not any(a_ == ('a' if k > 1 else 'c') for a_, *_ in RUTS_) and azof(*P_[len(P_) // 2]) < 120 and RUTS_.append(('a' if k > 1 else 'c', *P_[len(P_) // 2]))
            P_ = []
nq = 0
for i in range(900): # 石積みの段の路地: 植木・腰かけ・灯・人
    q, rb, wd, ww, z = LEDGE[int(RT.integers(len(LEDGE)))]; p = q + RT.uniform(-9, 9) / rb; r = rb + RT.uniform(1.6, max(1.7, wd - 1.4)); x, y = pol(p, r)
    if not free(x, y, 1) or abs(float(rz(x, y)[0]) - z) > .1: continue
    n = str(RT.choice(['pots', 'bush0', 'bush1', 'lamppost', 'crates0', 'crates1', 'laundry0', 'laundry1', 'rugs', 'cypress', 'palm1', 'bed0', 'bed1', 'p'], p=[.13, .08, .06, .10, .07, .06, .07, .06, .03, .05, .05, .04, .04, .16])); obb(x, y, 2.4, 2.4, 0, True); nq += 1
    if n == 'p': gst('p_' + str(RT.choice(list(PP))), x, y, RT.uniform(0, 360))
    else: put(n, x, y, None, out_yaw(p) + RT.normal(0, 10), scale=RT.uniform(.7, .85) if n in ('cypress', 'palm1') else RT.uniform(.9, 1.1))
print('路地の小物', nq)
# 旗: 城壁の小塔と段の角、門前。風下（西南西）へなびく
fl_n = 0
for k, n in ((0, 16), (1, 14), (2, 9), (3, 6)):
    for i in range(n): p = (i + R.uniform(.2, .8)) * TAU / n; x, y = pol(p, pr(ROUT[k], p) - 5.4); (k < 3 or abs((azof(x, y) - AZ[3] + 180) % 360 - 180) > 38) and put(f'flag{int(R.integers(4))}' if i % 2 else f'streamer{int(R.integers(4))}', x, y, LEV[k] - .2, 196 + R.normal(0, 6), scale=R.uniform(.85, 1.15)); fl_n += 1
for sg in (-1, 1): x, y = loc(gx0, gy0, out_yaw(GP), sg * 9.6, 1.); put(f'flag{0 if sg < 0 else 1}', x, y, LEV[0] + 22.6, 196, scale=1.0)
for x, y, zp in ((*loc(*PAL, PY, -28, 8), 11.), (*loc(*PAL, PY, 28, 8), 11.), (*loc(*PAL, PY, -7, -23), 29.), (*loc(*PAL, PY, 7, -23), 29.)): put(f'flag{int(R.integers(4))}', x, y, LEV[3] + zp, 196 + R.normal(0, 5), scale=.95)
# 鳥の群れ: 主塔をめぐる輪と、右へ抜ける列
T0 = TOW['月抱きの主塔']
for i in range(46): a = i * .23 + R.normal(0, .05); r = 38 + 9 * math.sin(i * .5) + R.normal(0, 3); x, y = T0[0] + r * math.cos(a), T0[1] + r * math.sin(a); put(f'bird{i%3}', x, y, T0[2] + 66 + i * .9 + R.normal(0, 2.4), math.degrees(a) + 180, scale=R.uniform(2., 2.8))
for i in range(34): s = (i + 1) // 2; sg = 1 if i % 2 else -1; x, y = view(-150 - s * 4.2 + R.normal(0, 1), -90 + sg * s * 2.2); put(f'bird{i%3}', x, y, 141 + sg * s * 1.1 + R.normal(0, .8), -math.degrees(VA) + 90, scale=R.uniform(2., 2.6))
for i in range(22): a = R.uniform(0, TAU); q = TOW['鳩の塔']; r = R.uniform(10, 26); put(f'bird{i%3}', q[0] + r * math.cos(a), q[1] + r * math.sin(a), q[2] + R.uniform(18, 40), math.degrees(a) + 180, scale=R.uniform(1.2, 1.6))
# ================================================================ 8. 門前の隊商（b）
Z.proto('tent0', H.tent('cloth_stripe'), type='building'); Z.proto('tent1', H.tent('cloth_black'), type='building'); Z.proto('drift0', H.drift(0), type=None); Z.proto('drift1', H.drift(3), type=None); Z.proto('rubble0', H.rubble(0), type=None); Z.proto('rubble1', H.rubble(5), type=None); Z.proto('spade', H.spade(), type='prop'); Z.proto('telescope', H.telescope(), type='prop', parts=[])
def on_ramp(t, lx): x, y = loc(*pol(GP, rg), out_yaw(GP), lx, -run * t); return x, y, LEV[0] - rise + rise * (1 - t) + .42
for i, t in enumerate((.10, .20, .295, .53, .625, .84, .935)): x, y, z = on_ramp(t, R.uniform(-.5, .5)); up = out_yaw(GP) + 180; pitch = math.degrees(math.atan(rise / run)); Z.protos['camel_w'] and put('camel_w' if i % 3 else 'camel_w2', x, y, z - .35, up, scale=1.12, label=f'隊商のらくだ{i}', interact=dict(pos=(0, -1, 1.5), action='pet')); xx, yy, zz = on_ramp(t - .035, 1.4); put(['p_lead', 'p_walk1', 'p_lead', 'p_walk2'][i % 4], xx, yy, zz - .1, up, label=f'隊商の人{i}', interact=dict(pos=(0, -1, 1.2), action='greet'))
# 砂の門から外へ: 砂丘の低い所をたどる道（少しずつ向きを変え、登りを避ける）
P = [np.array(pol(GP, rg + run + 14))]; hd0 = GP
for i in range(34):
    c = [hd0 + q for q in np.linspace(-.35, .35, 15)]; s = [abs(float(rz(*(P[-1] + 9 * np.array([math.cos(q), math.sin(q)])))[0]) - float(rz(*P[-1])[0])) + .25 * max(0, float(rz(*(P[-1] + 9 * np.array([math.cos(q), math.sin(q)])))[0]) - 14) + 1.2 * abs(q - hd0) + .5 * abs(q - az2phi(196)) for q in c]; hd0 = c[int(np.argmin(s))]; P.append(P[-1] + 7.5 * np.array([math.cos(hd0), math.sin(hd0)]))
    if np.hypot(*(P[-1] - [CX, CY])) > HALF - 12: break
TRK = P; RUTS = []
def herd(P, n, tag, side=1.7, gap=(12, 21)):
    """道にそって2〜3頭ずつの固まりで歩く隊商。固まりの頭に引く人"""
    P = np.array(P, float); s_ = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; f = lambda q: np.array([np.interp(q, s_, P[:, c]) for c in (0, 1)]); q = 4.; i = 0
    while i < n and q < s_[-1] - 5:
        m = int(RT.choice([2, 3, 3])); 
        for j in range(m + 1):
            if q > s_[-1] - 3: break
            a, b = f(q - 1.5), f(q + 1.5); yw = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])); x, y = f(q)
            if j == 0: gst(['p_lead', 'p_walk1', 'p_walk2'][i % 3], x, y, yw + 90)
            else: lx, ly = loc(x, y, yw, 0, RT.normal(0, .35)); put('camel_w' if RT.random() < .7 else 'camel_w2', lx, ly, None, yw + 90 + RT.normal(0, 5), scale=1.12 * RT.uniform(.93, 1.05), label=f'{tag}{i}', interact=dict(pos=(0, -1, 1.5), action='pet')); i += 1
            q += RT.uniform(2.6, 3.2) if j == 0 else RT.uniform(3.9, 5.2)
        if RT.random() < .6: a = f(q - 7); gst('p_carry', a[0] + side, a[1] + .6, yw + 90)
        q += RT.uniform(*gap)
herd(P[:27], 11, '道のらくだ')
Z.path([pol(GP, rg + run - 2)] + [tuple(q) for q in P], w=6., s_=.95, tracks='many'); Z.path([(q[0] + 1.2, q[1] + .5) for q in P], w=3., s_=.8, tracks='camel', lanes=3); d_ = np.gradient(np.array(P), axis=0); d_ /= np.linalg.norm(d_, axis=1)[:, None]; Z.path(np.array(P) + np.c_[-d_[:, 1], d_[:, 0]] * 3.4, w=2.2, s_=.7, tracks='cart'); RUTS.append(('b', *(np.array(P) + np.c_[-d_[:, 1], d_[:, 0]] * 3.4)[4]))
# 砂丘を越える隊列: 全景から見える斜面を通る道筋を、候補を多数投げて選ぶ
cand = []
for _ in range(500):
    az = R.uniform(150, 238); d = R.uniform(ROUT[0].mean() + 45, 500); x0, y0 = pol(az2phi(az), d); hd = R.uniform(0, TAU); t = np.linspace(0, 118, 14); bend = R.uniform(-.5, .5); X = x0 + np.cumsum(np.cos(hd + bend * t / 118)) * 118 / 14; Y = y0 + np.cumsum(np.sin(hd + bend * t / 118)) * 118 / 14
    if np.hypot(X - CX, Y - CY).max() > HALF - 8 or np.hypot(X - CX, Y - CY).min() < 312: continue
    zz = rz(X, Y); cand.append((TR.visible(X, Y, zz + 1.2, n=120).mean() * 3 - np.abs(np.diff(zz)).max() / 9.1 * 2.2 - abs(math.cos(hd - VA + PI / 2)) * 0 + .6 * abs(math.cos(hd - math.atan2(ER[1], ER[0]))), X, Y))
cs, X, Y = max(cand, key=lambda q: q[0]); print('砂丘の隊列', round(cs, 2), round(float(X[0])), round(float(Y[0])))
if (math.hypot(X[0] - glx, Y[0] - gly) < math.hypot(X[-1] - glx, Y[-1] - gly)): X, Y = X[::-1], Y[::-1]
herd(np.c_[X, Y], 10, '砂丘のらくだ'); Z.path(np.c_[X, Y], w=2.4, s_=.7, tracks='camel', lanes=2)
q = np.array(pol(GP, rg + run + 26)); pn = np.array([-math.sin(GP), math.cos(GP)])
for i, (s, t) in enumerate(((20, 2), (31, 12), (-19, 4), (-30, 15), (27, 26), (-22, 28))): x, y = q + pn * s + np.array([math.cos(GP), math.sin(GP)]) * t; put(f'tent{i%2}', x, y, None, out_yaw(GP) + (90 if s < 0 else -90) + R.normal(0, 12), foot=2.5, scale=R.uniform(1., 1.4)); put('firepit', x - np.sign(s) * pn[0] * 7.4, y - np.sign(s) * pn[1] * 7.4); putn('camel_s', x + 1.5, y - 6, R.uniform(0, 360), .8); gst(['p_sit', 'p_stand', 'p_carry'][i % 3], x - np.sign(s) * pn[0] * 9., y - np.sign(s) * pn[1] * 9. + 1, R.uniform(0, 360)); put(['crates0', 'pots', 'hay', 'cart'][i % 4], x + 3.4, y + 2.6, None, 30 * i)
wx, wy = q + pn * 9; put('well', wx, wy); put('trough', wx + 3, wy - 1, None, 20); put('camel_d', wx + 3, wy - 3.4, None, 200); gst('p_carryh', wx - 2.2, wy, 90)
gm = lambda lx, ly: loc(gx0, gy0, out_yaw(GP), lx, ly)
for sg in (-1, 1): gst('p_guard', *gm(sg * 5.6, -5.4), out_yaw(GP) + sg * 8); gst('p_guard', *loc(glx, gly, out_yaw(GP), sg * 4.4, -3.2), out_yaw(GP))
rmp = lambda ly: LEV[0] - max(0, (pr(ROUT[0], GP) - 4.5 - ly) - rg) * rise / run + (.42 if (pr(ROUT[0], GP) - 4.5 - ly) > rg else 0); mx, my = gm(1.2, -9.2); put('p_child', mx, my, rmp(-9.2), out_yaw(GP) - 10, label='父を迎える子', interact=dict(pos=(0, -.5, 1), action='greet')); put('p_childp', *gm(2.6, -8.8), rmp(-8.8), out_yaw(GP) + 10, label='手を振る妹', interact=dict(pos=(0, -.5, 1), action='greet')); put('p_stand', *gm(3.8, -8.), rmp(-8.), out_yaw(GP), label='迎える母', interact=dict(pos=(0, -.5, 1), action='greet')); put('p_lead', *gm(.4, -12.4), rmp(-12.4), out_yaw(GP) + 180, label='帰ってきた父', interact=dict(pos=(0, -.5, 1), action='greet'))
# ================================================================ 9. 東と北のふもと（c）: 集落・畑・砂に埋まる外壁
VIL = []
sc = -SL * .9 - .12 * np.abs(HH - 14) + 0.; edge = np.interp((np.arctan2(GY - CY, GX - CX) % TAU) / TAU * NA, np.arange(NA + 1), np.r_[ROUT[0], ROUT[0][0]]); DE = RR - edge; AZG = np.degrees(np.arctan2(GX - CX, GY - CY)) % 360; ok = (DE > 45) & (DE < 185) & ((AZG < 128) | (AZG > 318)) & (RR < HALF - 45); SC = np.where(ok, ND.gaussian_filter(sc, 14), -1e9)
def peak(r, n):
    o = []
    for _ in range(n): i, j = np.unravel_index(np.argmax(SC), SC.shape); o.append((GX[i, j], GY[i, j])); SC[(GX - GX[i, j]) ** 2 + (GY - GY[i, j]) ** 2 < r * r] = -1e9
    return o
for i, m in enumerate(('green', 'grain', 'silver', 'water')): Z.proto(f'field{i}', H.field(m, i), type='prop')
Z.proto('shaduf', H.shaduf(), type='water', parts=[dict(name='はねつるべ', type='prop', pos=(0, 0, 3.2), size=(.4, 3, 7.5), movable=dict(kind='rotate', axis_pos=(0, 0, 3.3), axis_dir=(1, 0, 0), angle_deg=35), interact=dict(pos=(0, -3.9, 1), action='splash'))]); Z.proto('pen', H.pen(), type='prop')
PK = peak(88, 7); FLD = PK[:3]; VIL = PK[3:7]; nf = 0; FS = []
for ci, (cx, cy) in enumerate(FLD): # 畑: 等高線の向きにそろえた升目
    i, j = int(cy - CY + HALF), int(cx - CX + HALF); g = ND.gaussian_filter(HH, 6)[i - 1:i + 2, j - 1:j + 2]; yw = math.degrees(math.atan2(g[2, 1] - g[0, 1], g[1, 2] - g[1, 0])) + 90
    for a in range(-3, 4):
        for b in range(-3, 4):
            x, y = loc(cx, cy, yw, a * 14.8 + 7.4 * (b % 2), b * 9.8); f, q, (i0, i1, j0, j1) = obb(x, y, 14, 9, yw); h = HH[i0:i1, j0:j1][q]
            if len(h) == 0 or f > 0 or h.max() - h.min() > 1.9 or x < GX.min() + 9: continue
            k = [0, 1, 0, 2, 1, 3, 0][int((a * 3 + b * 5 + ci) % 7)]; put(f'field{k}', x, y, float(np.percentile(h, 88)) + .05, yw, scale=(1, 1, 1)); obb(x, y, 14, 9, yw, True); nf += 1; FS.append((x, y, yw))
    x, y = min((loc(cx, cy, yw, u_, v_) for u_ in (-46, -36, -20, 0, 20, 36, 46) for v_ in (-40, -36, 36, 40)), key=lambda q: np.ptp(rz(q[0] + np.array([0, 3, -3, 0, 0]), q[1] + np.array([0, 0, 0, 5, -5]))) + 9 * (not free(*q, 3))); put('shaduf', x, y, None, yw, foot=3.); disc(x, y, 4)
nv = 0
for vi, (cx, cy) in enumerate(VIL): # 集落: 井戸を囲んで輪に育つ
    put('well', cx, cy, None, 0, foot=1.3); disc(cx, cy, 6)
    for i in range(70):
        r = 11 + 3.6 * math.sqrt(i) * 1.15; a = i * 2.39996 + vi; x, y = cx + r * math.cos(a), cy + r * math.sin(a); n = choose('village') if i != 5 else 'h_mill0' if vi == 0 else 'h_kiln0'; nv += house(n, x, y, math.degrees(a) - 90 + R.normal(0, 16), 'village', (.8, 1.05), lim=0)
    for i in range(16): a = R.uniform(0, TAU); r = R.uniform(7, 34); x, y = cx + r * math.cos(a), cy + r * math.sin(a); free(x, y, 1.5) and (put(['palm0', 'palm1', 'palm2'][i % 3], x, y, None, R.uniform(0, 360), scale=R.uniform(.8, 1.2)), disc(x, y, 1))
    for i in range(14): a = R.uniform(0, TAU); r = R.uniform(5, 30); x, y = cx + r * math.cos(a), cy + r * math.sin(a); free(x, y, 1.) and put(['pots', 'crates1', 'laundry1', 'hay', 'cart', 'firepit', 'bush2'][i % 7], x, y, None, R.uniform(0, 360))
    for i in range(7): a = R.uniform(0, TAU); r = R.uniform(4, 24); x, y = cx + r * math.cos(a), cy + r * math.sin(a); free(x, y, 1.) and gst('p_' + str(R.choice(list(PP))), x, y, R.uniform(0, 360))
    x, y = loc(cx, cy, 40 * vi + 10, 0, 46); 
    if free(x, y, 6) and float(rz(x, y)[0]) < 40 and putn('pen', x, y, 0, 5., tol=.8) is not None: [putn(f'goat{i%2}', x + R.uniform(-4, 4), y + R.uniform(-3, 2), R.uniform(0, 360), .5, .02, interact=dict(pos=(0, -.5, .8), action='pet')) for i in range(7)]; disc(x, y, 7)
# 砂に埋まる古い外壁: 天端の高さはゆるく波打ち、砂丘が高い所では砂の下に消える
def heap(x, y, rx, ry, h, yaw=0.):
    """砂の面を盛り上げ、置く高さの升目にも同じ高さを写す"""
    Z.heap(x, y, rx, ry, h, yaw); q = int(max(rx, ry) * 1.3) + 2; i, j = int(round(y - CY)) + HALF, int(round(x - CX)) + HALF; I = np.s_[max(i - q, 0):i + q + 1, max(j - q, 0):j + q + 1]; HH[I] = Z.T.height(GX[I], GY[I])
nb = 0; BUR = []; RUB = []; Z.proto('oldwall0', H.wallseg(10., 5.5, 0), type='building'); [Z.proto(f'oldwall{i + 1}', H.brickwall(i + 4, 10.5, 5.2, [.045, -.03, .07][i], [(.95, .5), (.5, .8), (.8, .95)][i]), type='building') for i in range(3)]
for az in np.arange(24, 150, 1.45):
    p = az2phi(az); r = pr(ROUT[0], p) + 96 + 12 * math.sin(az * .09); x, y = pol(p, r); zt = 25 + 4.5 * math.sin(az * .11 + 1); g = float(rz(x, y)[0]); yw = out_yaw(p) + 180 * 0
    if g > zt + 1 or zt - g > 13 or obb(x, y, 11, 4, yw)[0] > .1 or r > HALF - 14: continue
    tall = zt - g; k = f'oldwall{int(RT.integers(1, 4))}' if RT.random() < .68 else 'oldwall0'; put(k, x, y, zt - 5.5, yw, scale=(1.02 * r * math.radians(1.45) / 10, 1, 1), tint=tint(-.03, 1.4, 55)); obb(x, y, 11, 4, yw, True); BUR.append((x, y, zt, tall, yw)); nb += 1
    if nb % 6 == 3 and tall < 9: put(f'turret{nb%3}', x, y, zt - 9, yw, tint=tint(-.05, 1.4, 55), scale=(1.15, 1.15, .9))
    if tall > 2.5 and R.random() < .6: RUB.append((*loc(x, y, yw, 0, -2.6), nb % 2, R.uniform(0, 360)))
    if tall > 2.: heap(*loc(x, y, yw, RT.uniform(-2, 2), -.4), RT.uniform(6, 10), RT.uniform(4., 6.5), min(tall * .5, RT.uniform(1., 2.2)), yw)
for x, y, v, a in RUB: putn(f'rubble{v}', x, y, a, 1.6, .22, .25)
# 掘り起こす人々（物語 c）: 砂の上に頭を出した壁を囲む
if BUR:
    bx, by, bz, bt, byw = min(BUR, key=lambda q: abs(q[3] - 3.5)); f = lambda lx, ly: loc(bx, by, byw, lx, ly); DIG = f(0, -5); 
    for i, (lx, ly) in enumerate(((-4, -5.5), (3.6, -5.2), (-.5, -8.8), (7.4, -6.6))): hx, hy = f(lx, ly); heap(hx, hy, *RT.uniform(2.4, 3.6, 2), RT.uniform(.9, 1.4), byw + 50 * i); sx_, sy_ = loc(hx, hy, byw + 50 * i, .5, .3); put('spade', sx_, sy_, float(rz(sx_, sy_)[0]), byw + 50 * i, label=f'すき{i}')
    for i, (n, lx, ly, yw) in enumerate((('p_carry', -2.6, -4.2, 150), ('p_carry', 2., -7.2, 20), ('p_point', .6, -4., 180), ('p_child', 5.2, -4., 200), ('p_stand', -5.8, -8, 160), ('p_carryh', 4.4, -9.4, 330))): put(n, *f(lx, ly), None, byw + yw, label=f'掘る人{i}', interact=dict(pos=(0, -.5, 1), action='greet'))
    put('cart', *f(-8, -7), None, byw + 70); put('camel_s', *f(9.6, -9.2), None, byw + 120); put('pots', *f(6.4, -8.6)); w_ = [f(-6.6, -6.6), f(-14, -9.5), f(-26, -12), f(-42, -10), f(-60, -13), f(-84, -16)]; Z.path(w_, w=2.4, s_=.75, tracks='cart'); RUTS.append(('c', *w_[1])); Z.path([f(11, -8), f(3, -6.5), f(-6, -6)], w=2.6, s_=.8, tracks='many')
# 頂の物語（a）: 王宮の前の露台で、見張りの子が遠眼鏡をのぞき、泉のほうを指さす
sx, sy = STP; face = -math.degrees(VA)
Z.proto('dais', H.dais(), type='building'); put('dais', *loc(sx, sy, face, .8, 1.1), None, face, label='見晴らしの壇')
for n, lx, ly, yw, lb in (('telescope', 0, 0, 0, '遠眼鏡'), ('p_child', .15, 1.0, 0, 'のぞく子'), ('p_childp', -1.4, .2, 6, '指さす子'), ('p_stand', 1.7, .9, -10, '見守る王妃'), ('p_guard', 4., 1.4, 0, '番の人'), ('rugs', -7.6, 3., 0, None), ('lamppost', 6.4, -.2, 0, None)): x, y = loc(sx, sy, face, lx, ly); up = 1.26 if lb else 0.; put(n, x, y, float(rz(x, y)[0]) + up if lb else None, face + yw, **(dict(label=lb, interact=dict(pos=(0, -.5, 1.2), action='greet')) if lb else {}))
STA = (sx, sy)
Z.proto('fountain', H.fountain(), type='water', parts=[dict(name='噴き口', type='prop', pos=(0, 0, 3.8), size=(.5, .8, .5), interact=dict(pos=(0, -3.8, .8), action='splash'))])
for lx, ly in ((-25, -31.5), (29, -30)): x, y = loc(*PAL, PY, lx, ly); free(x, y, 2) and SL[int(y - CY + HALF), int(x - CX + HALF)] < 6 and (put('fountain', x, y), disc(x, y, 3.5))
for i, lx in enumerate((-31, -14, 14, 31)): x, y = loc(*PAL, PY, lx, -29.3); SL[int(y - CY + HALF), int(x - CX + HALF)] < 6 and put(f'bed{i%3}', x, y, None, PY)
for k, n in ((3, 9), (2, 12), (1, 9), (0, 8)):
    for i, (x, y, p) in enumerate(spots(n, k, 3.2)): put(f'bed{i%3}' if i % 3 else 'fountain', x, y, None, out_yaw(p)); obb(x, y, 5, 5 if i % 3 == 0 else 2, out_yaw(p), True)
for x, y, yw in REP: put('repair', x, y, None, yw); gst('p_carry', *loc(x, y, yw, -1.5, -3.6), yw + 30); put('bricks', *loc(x, y, yw, 3.4, -4.4), None, yw + 20)
for i, (x, y, yw) in enumerate(DRF): xx, yy = loc(x, y, yw, 0, 1.6); putn(f'drift{i%2}', xx, yy, yw, 3.2, .08, .35, scale=(.95, .9, R.uniform(.6, 1.1)))
# 崩れ・吹きだまり: 城壁の風下と段の内側
for k, n in ((0, 26), (1, 12), (2, 8)):
    for i in range(n):
        p = R.uniform(0, TAU); r = pr(RIN[k], p) + 1.5 if i % 2 else pr(ROUT[k], p) - 5.5; x, y = pol(p, r)
        if free(x, y, 2): putn(f'drift{i%2}', x, y, out_yaw(p) + (0 if i % 2 else 180), 3., .08, .35, scale=(1.1, .8, R.uniform(.5, 1.)))
for i in range(12):
    p = R.uniform(0, TAU); r = pr(ROUT[0], p) + R.uniform(24, 34); x, y = pol(p, r)
    if float(rz(x, y)[0]) < 30: putn(f'rubble{i%2}', x, y, R.uniform(0, 360), 1.6, .22, .25, scale=R.uniform(1., 1.8))
print('配置', f'{time.time()-t0:.1f}s', '崖の家', len(CV), '畑', nf, '集落の家', nv, '埋もれ壁', nb)
# ================================================================ 10. ノルマの印
def mk(kind, nm, x, y, z=None, r=6., note=''): Z.mark(kind, nm, x, y, z, r, note)
for a, nm, n, dz, r in (('a', '月抱きの主塔', '月抱きの主塔', 60, 70), ('b', '暁の大門と大階段', None, 0, 45), ('c', '砂に埋まる外壁', None, 0, 26)):
    if n: q = TOW[n]; mk('landmark', f'{a}/{nm}', q[0], q[1], q[2] + dz, r, '三日月が光る玉を抱く')
mk('landmark', 'a/月の王宮', *PAL, LEV[3] + 16, 48, '大丸屋根と飛び出した大門'); mk('landmark', 'b/暁の大門と大階段', gx0, gy0, LEV[0] + 8, 42, '双塔の門から砂へ下りる大階段'); 
if BUR: mk('landmark', 'c/砂に埋まる外壁', bx, by, bz, 24, '砂丘に沈む古い城壁を掘り起こす')
for jp, (x, y, zb, Hh, m) in TOW.items(): mk('mid', f'{region(x, y)}/{jp}', x, y, zb + Hh * .55, Hh * .6, '')
SM = {'pots': '壺', 'crates0': '木箱', 'crates1': '木箱と籠', 'laundry0': '洗濯物', 'laundry1': '洗濯物', 'rugs': '干した敷物', 'cart': '荷車', 'lamppost': '街灯', 'firepit': '焚き火', 'hay': '干し草', 'trough': '水おけ', 'bricks': '日干し煉瓦の山', 'stall0': '屋台', 'stall1': '屋台', 'stall2': '屋台', 'stall3': '屋台', 'bird0': '鳥', 'goat0': '山羊', 'streamer0': '吹き流し', 'telescope': '遠眼鏡', 'bed0': '花壇', 'bed1': '花壇'}
cn = {}
for a in 'abc':
    for n, jp in SM.items():
        for x, y, z, yw in [q for q in LOG.get(n, []) if region(q[0], q[1]) == a][:3 if n in ('pots', 'cart', 'lamppost', 'rugs', 'laundry0', 'hay') else 2]: cn[a] = cn.get(a, 0) + 1; mk('small', f'{a}/{jp}{cn[a]}', x, y, z + .8, 4.5)
MD = {'h_khan0': '隊商宿', 'h_hall0': '祈りの広間', 'h_bath0': '湯屋', 'h_mill0': '風車小屋', 'h_kiln0': '焼き物屋', 'tent0': '天幕', 'well': '井戸', 'sail0': '通りの日よけ', 'pen': '山羊の囲い', 'field0': '畑', 'shaduf': 'はねつるべ', 'hoist': '荷揚げの櫓', 'scaf0': '崖の足場', 'cave1': '岩に彫った家', 'camel_w': '隊商', 'fountain': '噴水'}
for a in 'abc':
    for n, jp in MD.items():
        for x, y, z, yw in [q for q in LOG.get(n, []) if region(q[0], q[1]) == a][:1]: mk('mid', f'{a}/{jp}', x, y, z + 3, 14)
for a in 'abc':
    for n, jp, r in (('drift0', '吹きだまり', 7), ('drift1', '吹きだまり', 7), ('wall1', '城壁の修理の跡', 9), ('repair', '塀の積み直し', 8), ('rubble0', '崩れた土壁', 6), ('h_ruin0', '崩れた家', 9), ('scaf1', '足場の掛け直し', 12), ('firepit', '焚き火の跡', 4), ('bricks', '積みかけの煉瓦', 4)):
        for x, y, z, yw in [q for q in LOG.get(n, []) if region(q[0], q[1]) == a][:1]: mk('trace', f'{a}/{jp}', x, y, z + .5, r)
for a, x, y in RUTS + RUTS_: mk('trace', f'{a}/荷車のわだち', x, y, float(rz(x, y)[0]) + .3, 9)
mk('story', 'a/遠眼鏡の子', *STA, LEV[3] + 1.4, 7, '子が遠眼鏡で泉の姫を見つけ、弟が指さす'); mk('story', 'b/父の帰り', *gm(1.4, -10), LEV[0] + 1.2, 8, '隊商から戻った父へ子が駆け寄る')
if BUR: mk('story', 'c/埋もれた壁を掘る村人', *DIG, None, 11, '砂に沈んだ壁を村人が籠で掘り起こす')
print({k: len(v) for k, v in LOG.items() if len(v) > 25}); print(Counter((q['name'][0], q['kind']) for q in Z.quota)); Z.save(); print(f'計 {time.time()-t0:.1f}s')
import os; os.environ.get('Z4DBG') and np.savez(os.environ['Z4DBG'], HH=HH, HT=HT, OC=OC, L=np.array([(q[0], q[1], q[4]) for q in LEDGE]))

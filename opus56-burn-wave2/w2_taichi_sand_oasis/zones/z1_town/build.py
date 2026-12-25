"""区画1: 三日月の泉に抱かれた町。規則（岸からの距離の輪・道の折れ線・敷地の投入・屋上と戸口の飾りの文法）と seed から町を1つ生む。
 目玉は 月の楼閣(a)・朝の門(b)・青い月の浴場と北の門(c)。python -m zones.z1_town.build [seed]"""
import sys, os, math, numpy as np, core.kit as K, core.folk as F
from core import terrain as TR
from core.kit import Mesh, join, box, tube, lathe, cyl
from core.oklch import oklch
from core.zone import Zone, tint
from core.paths import ROOT
from render.shots import sight as _sight
from zones.z1_town import arch as A, houses as H, props as P, marks as M, stone as ST
SEED = int(sys.argv[1]) if len(sys.argv) > 1 else 22; Z = Zone('z1_town', seed=SEED); r = Z.r; T = Z.T; hgt = lambda x, y: T.height(x, y); LOG = []; rad, deg = math.radians, math.degrees
def sight(x, y):
    """頂の上限: 都の見える筋（共通の規則）に加え、全景から楼閣の胴と外階段が見えるよう、その手前の家並みを低く抑える"""
    x, y = np.asarray(x, float), np.asarray(y, float); a = np.degrees(np.arctan2(x - 3, y + 61)); return np.where((a > -17.4) & (a < -10.6) & (y < 24), np.minimum(_sight(x, y), 8.3), _sight(x, y))
def zone(x, y): return 'b' if y < 2 or (y < 16 and x > -6) and not (x > 8 and y > 5) else ('a' if x < 1 and y < 40 else 'c')
def face(dx, dy): return deg(math.atan2(dx, -dy))  # 正面(-y)を (dx,dy) へ向ける yaw
def world(x, y, yaw, u, v): c, s = math.cos(rad(yaw)), math.sin(rad(yaw)); return x + u * c - v * s, y + u * s + v * c
def recolor(a, b): return tuple(float(q) for q in oklch(*b) / oklch(*a))
def log(kind, name, x, y, z=None, R=4., note='', zn=None): LOG.append(dict(kind=kind, name=name, x=x, y=y, z=float(hgt(x, y)) + .6 if z is None else z, r=R, note=note, zone=zn or zone(x, y)))
def put(n, x, y, z=None, yaw=0., jp=None, kind='small', R=3., note='', **k): z = Z.put(n, x, y, z, yaw, **k); (log(kind, jp, x, y, z + .5, R, note) if jp else None); return z
OCC = []  # 置いた道具の (x,y,z,半径)。重なりを避ける
def fits(x, y, z, rr, ground=False):
    if any(abs(z - q[2]) < 1.3 and (x - q[0]) ** 2 + (y - q[1]) ** 2 < (rr + q[3]) ** 2 for q in OCC): return False
    return not (ground and any(hit((x, y, 0, rr * .6, rr * .6), q) for q in RECT))
def tput(n, x, y, z=None, yaw=0., jp=None, rr=.3, **k):
    """重ならない時だけ置く"""
    if not fits(x, y, float(hgt(x, y)) if z is None else z, rr, z is None): return None
    q = put(n, x, y, z, yaw, jp, **k); OCC.append((x, y, q, rr)); return q
# ---- 道 ----
def smooth_line(p, step=.5): q = K.spline(np.array(p, float), 40 * len(p)); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; s = np.arange(0, L[-1], step); return np.c_[np.interp(s, L, q[:, 0]), np.interp(s, L, q[:, 1])]
def contour(d, a0, a1, c=(0., 21.), n=60):
    """中心から見た角 a0..a1（度）の範囲で、岸から d の等距離線"""
    o = []
    for a in np.linspace(a0, a1, n):
        u = np.array([math.cos(rad(a)), math.sin(rad(a))]); q = np.linspace(2, 40, 240); s = TR.shore(c[0] + u[0] * q, c[1] + u[1] * q); i = np.nonzero(s < d)[0]; o.append(np.array(c) + u * q[i[0] if len(i) else -1])
    return np.array(o)
GATE = (2.2, -2.6); TOWER = (-18.5, 25.); BATH = (16.2, 14.5); NG = (3.5, 52.); WELL = (2.6, 26.5); YARD = (-7.6, 25.5)
MAIN = smooth_line([(2.2, -7.5), GATE, (1.2, 3.5), (-1.2, 9.5), (1.4, 16), (.6, 21), WELL, (4.6, 33), (2.8, 39), (3.6, 45), NG, (5.5, 60), (7., 66)]); LA = smooth_line([(-16.8, 14.6), (-11, 11.6), (-5.5, 9.6), (-1.2, 9.5), (5, 9.), (10.5, 7.6), (14, 6.4)]); LB = smooth_line([(.8, 20.5), (-5, 20.3), (-11.5, 20.)]); LC = smooth_line([(4.6, 33), (11, 31.5), (17, 26), (21, 19.5), (21.5, 12), (17, 6)]); PROM = contour(5.4, -152, -28); LD = smooth_line([(2.8, 40), (-6, 41.5), (-14, 38), (-17, 33.5)])
LANES = [MAIN, LA, LB, LC, PROM, LD]; ALL = np.concatenate(LANES); HW = .98
def lane_d(x, y): return np.min(np.hypot(ALL[:, 0] - x, ALL[:, 1] - y))
# ---- 敷地 ----
RECT = []  # (x,y,yaw,w/2,d/2)
def corners(q): x, y, a, hw, hd = q; return np.array([world(x, y, a, u * hw, v * hd) for u in (-1, 1) for v in (-1, 1)])
def hit(a, b, m=.0):
    A_, B_ = corners((*a[:3], a[3] + m, a[4] + m)), corners(b)
    for an in (a[2], a[2] + 90, b[2], b[2] + 90):
        u = np.array([math.cos(rad(an)), math.sin(rad(an))]); p, q = A_ @ u, B_ @ u
        if p.max() < q.min() or q.max() < p.min(): return False
    return True
def ok_site(q, gap=.38, lane=HW, shore=2.9):
    c = np.r_[corners(q), [[q[0], q[1]]]]; S = TR.shore(c[:, 0], c[:, 1])
    if S.min() < shore: return False
    ca, sa = math.cos(rad(q[2])), math.sin(rad(q[2])); d = ALL - [q[0], q[1]]; u, v = d[:, 0] * ca + d[:, 1] * sa, -d[:, 0] * sa + d[:, 1] * ca
    if ((np.abs(u) < q[3] + lane) & (np.abs(v) < q[4] + lane)).any(): return False
    return not any(hit(q, b, gap) for b in RECT)
def reserve(x, y, yaw, hw, hd): RECT.append((x, y, yaw, hw, hd))
reserve(*TOWER, 0, 6.1, 6.1); reserve(*GATE, 0, 5.5, 1.4); reserve(BATH[0], BATH[1], 38, 5.2, 5.0); reserve(*NG, 0, 5., 2.2); reserve(*YARD, 0, 4.3, 3.7); reserve(*WELL, 0, 2.2, 2.2); reserve(WELL[0] + 3.6, WELL[1] + 2.9, 0, .9, .9); reserve(NG[0] - 5.6, NG[1] - 3.4, 20, .9, 1.6)
T_PALMS = [('palm_a', TOWER[0] - 6.8, TOWER[1] - 5.5), ('palm_b', TOWER[0] - 5.2, TOWER[1] - 8.2), ('palm_a', TOWER[0] + 8.2, TOWER[1] + 5.6)]; [reserve(x, y, 0, .8, .8) for _, x, y in T_PALMS]
# ---- 地面の下ごしらえ（物を置く前に、石段・門・座るらくだの足元の砂を切り下げる・均す）----
rp = np.random.default_rng(SEED + 500); PAVED, NY = [], []  # 石組み用の乱数と、敷き終えた道 (点列, 幅)
def ground_work():
    qx = GATE[0]; ys = np.linspace(-9, -21, 241); edge = float(ys[np.argmax(TR.shore(np.full(241, qx), ys) < .15)]); best = None
    for jw in (4, 5, 6):  # 水面のすぐ上の段が水ぎわに来て、踊り場の天端が砂の高さに合う段数
        qy = edge + .35 + 1 + .68 * jw; z0 = .105 + .175 * jw; d = z0 - float(hgt(qx, qy + 1.3))
        if best is None or -.06 < d < .16 or abs(d) < abs(best[3]): best = (jw, qy, z0, d)
    jw, qy, z0, _ = best; F_ = ST.Fan(qx, qy, 7., z0, jw + 3); v = np.arange(.9, 3.2, .05); g = hgt(np.full(len(v), qx), qy + v); F_.back = float(v[np.argmax(g > z0 - .02)]) if (g > z0 - .02).any() else 3.2; F_.fit(hgt); zg = float(.5 * (hgt(GATE[0], GATE[1] - 1.4) + hgt(*GATE))) + .05; i = int(len(PROM) * .74); fx, fy = out_dir(*PROM[i]); cs = PROM[i] + np.array([fx, fy]) * .3; zc = float(hgt(*cs)); C = F_.cuts(hgt)
    for x, y, w, d, z, a in C: Z.cut(x, y, w, d, z, a, fade=.30)
    y0, y1 = qy + F_.back + .1, GATE[1] - 1.6; u_ = np.linspace(.10, .95, 11); sd = .5 * (hgt(np.full(11, GATE[0] - 4.4), y0 + (y1 - y0) * u_) + hgt(np.full(11, GATE[0] + 4.4), y0 + (y1 - y0) * u_)); ln = z0 - .02 + (zg - .03 - z0) * u_; w_ = np.sin(np.pi * u_) ** .5; ZR = ln * (1 - w_) + np.minimum(sd, ln) * w_ - .03; q_ = [(L_[0], L_[1], float(np.min(hgt(L_[0] + np.array([-.9, 0, .9]), np.full(3, L_[1]))))) for L_ in MAIN[(MAIN[:, 1] > GATE[1] + 1.7) & (MAIN[:, 1] < 6.5)][::2]]; q_z = np.convolve(np.pad([c_[2] for c_ in q_], 2, 'edge'), np.ones(5) / 5, 'valid')
    for u, z in zip(u_, ZR): Z.cut(GATE[0], y0 + (y1 - y0) * u, 8.4, .35, float(z), 0., fade=.55, level=True)
    for (x, y, _), z in zip(q_, q_z): Z.cut(x, y, 2.7, 1.1, float(z), 0., fade=.9)  # 門の奥の道に寄った砂の山をどける
    Z.cut(qx, y0 + .1, F_.W - .4, .5, z0 - .02, fade=.4, level=True); Z.cut(GATE[0], GATE[1], 4.8, 3.0, zg - .05, 4., fade=.5, level=True);  # 石段の上から門までの砂の斜路
    Z.cut(*cs, 1.3, 2.5, zc, face(fx, fy), fade=1.3, level=True); print('石段', jw + 3, '踊り場', round(z0, 2), '奥行き', round(F_.back, 2), '切り下げ', len(C)); return F_, zg, (*cs, face(fx, fy))
def drape(n, m, x, y, yaw, up=.018, type='prop', **k):
    """敷物を地面の起伏に沿わせて置く"""
    X, Y = world(x, y, yaw, m.P[:, 0], m.P[:, 1]); m = m.copy(); m.P[:, 2] += hgt(X, Y) - float(hgt(x, y)) + up; Z.proto(n, m, type=type); return put(n, x, y, None, yaw, **k)
def plant(m, x, y, yaw):
    """四つ足を1本ずつ地面へ下ろす。体は前後の足元の差だけ傾け、残りは脚の長さで合わせる。(網, z, 口先の世界座標)"""
    P0 = m.P.astype(float); K_ = [(sx, sy) for sx in (-1, 1) for sy in (-1, 1)]; lo = P0[:, 2] < .10; Q = [P0[lo & (np.sign(P0[:, 0]) == a) & ((P0[:, 1] > .05) == (b > 0)) & (np.abs(P0[:, 1]) < 1.15)] for a, b in K_]; c = np.array([[*q[:, :2].mean(0), q[:, 2].min()] for q in Q]); G = lambda q: hgt(*world(x, y, yaw, q[:, 0], q[:, 1])); g = G(c); fr = np.array([b < 0 for a, b in K_]); th = math.atan2(g[~fr].mean() - g[fr].mean(), c[~fr, 1].mean() - c[fr, 1].mean()); ro = lambda q: np.c_[q[:, 0], q[:, 1] * math.cos(th) - q[:, 2] * math.sin(th), q[:, 1] * math.sin(th) + q[:, 2] * math.cos(th)]; P1, c1 = ro(P0), ro(c); g = G(c1); z = float((g - c1[:, 2]).mean()); dl = g - c1[:, 2] - z - .015
    for (a, b), q, h in zip(K_, c, dl): k = (np.sign(P0[:, 0]) == a) & ((P0[:, 1] > .05) == (b > 0)) & (np.abs(P0[:, 1] - q[1]) < .45); w = np.clip((.95 - P0[:, 2]) / .75, 0, 1); P1[:, 2] += k * h * w * w * (3 - 2 * w)
    r_ = m.copy(); r_.P = P1.astype('f4'); h = P1[(P0[:, 1] < -1.45) & (P0[:, 2] < 1.)]; mo = h[h[:, 2].argmin()] if len(h) else np.zeros(3); return r_, z, np.array([*world(x, y, yaw, mo[0], mo[1]), mo[2] + z]), dl, math.degrees(th)
# ---- 目玉 ----
def ground_fn(x0, y0, yaw, zf, sc=1.):
    def g(u, v): X, Y = world(x0, y0, yaw, np.asarray(u, float) * sc, np.asarray(v, float) * sc); return (hgt(X, Y) - zf) / sc
    return g
def put_tower():
    x, y = TOWER; sc = .88; fx, fy = x + 8.4 * math.cos(rad(-80)), y + 8.4 * math.sin(rad(-80)); zf = float(hgt(fx, fy)) - .25; b, L = M.moon_tower(ground_fn(x, y, 0, zf, sc), SEED); Z.proto('moon_tower', b.mesh(.012), type='tower', parts=b.parts); Z.put('moon_tower', x, y, zf, 0, sc, label='moon_tower')
    for n, c in (('tiles', recolor((.55, .08, 200), (.47, .130, 262))), ('core', recolor((.55, .08, 200), (.36, .11, 268))), ('rose', (1, 1, 1))): Z.proto('tower_' + n, L[n]); Z.put('tower_' + n, x, y, zf, 0, sc, tint=c)
    log('landmark', '月の楼閣', x, y, zf + 11, 16, '瑠璃瓦の丸屋根を大きな三日月が抱く塔。外を巻く階段と柱の間の月の灯', 'a'); return zf, sc, b
def put_gate():
    x, y = GATE; yaw = 4.; zf = ZG; b = M.dawn_gate(ground_fn(x, y, yaw, zf), SEED); Z.proto('dawn_gate', b.mesh(.010), type='building', parts=b.parts); Z.put('dawn_gate', x, y, zf, yaw, label='dawn_gate'); log('landmark', '朝の門', x, y, zf + 3.4, 9, 'まん丸の開口と昇る日輪の門', 'b'); return zf
def put_bath():
    x, y = BATH; yaw = 38.; dx, dy = world(x, y, yaw, 0, -5.4); zf = float(hgt(dx, dy)) + .30; b, L = M.bath(ground_fn(x, y, yaw, zf), T, (x, y, yaw, zf), SEED); Z.proto('bath', b.mesh(.012), type='building', parts=b.parts); Z.put('bath', x, y, zf, yaw, label='moon_bath'); Z.proto('bath_tiles', L['tiles']); Z.put('bath_tiles', x, y, zf, yaw, tint=recolor((.55, .08, 200), (.62, .115, 222))); log('landmark', '青い月の浴場', x, y, zf + 4, 11, '青い丸屋根と星の明かり採りの浴場', 'c'); print('bath top', zf + b.top, 'sight', float(sight(x, y))); return zf, b
def put_north():
    x, y = NG; yaw = 176.; zf = float(hgt(x, y)) + .05; b = M.north_gate(ground_fn(x, y, yaw, zf), SEED); Z.proto('north_gate', b.mesh(.012), type='building', parts=b.parts); Z.put('north_gate', x, y, zf, yaw, label='north_gate'); log('mid', '北の門', x, y, zf + 3, 9, '都への道の始まり', 'c')
# ---- 家 ----
WALLS = (['adobe'] * 8 + ['adobe_pale'] * 5 + ['adobe_dark'] + ['plaster'] * 4 + ['plaster_rose'] * 3 + ['plaster_sky'] * 2 + ['plaster_lilac'] * 2 + ['plaster_saffron'])
HOUSES = []
def try_house(x, y, yaw, w, d, tall=False):
    q = (x, y, yaw, w / 2, d / 2)
    if not ok_site(q): return False
    side = None
    for sd, s in sorted((('right', 1), ('left', -1)), key=lambda _: r.random()):  # 外階段の分の余地
        X, Y = world(x, y, yaw, s * (w / 2 + .5), 0)
        if d > 4.5 and ok_site((X, Y, yaw, .5, d / 2), .25, .5, 3.2): side = sd; break
    i = len(HOUSES); u = float(r.uniform(-.25, .25) * w); fx, fy = world(x, y, yaw, u, -d / 2 - .7); zf = float(hgt(fx, fy)) + r.uniform(.12, .34); c = corners(q); cap = float(np.min(sight(c[:, 0], c[:, 1]))) - .25 - zf; m = ['plaster_rose', 'adobe', 'plaster', 'plaster_sky', 'adobe_pale', 'plaster_saffron', 'plaster_lilac', 'adobe'][i] if i < 8 else WALLS[(i * 7 + int(r.integers(3))) % len(WALLS)]
    opts = ['flat2', 'flat2', 'bay', 'badgir', 'dome', 'vault', 'domes', 'crown2', 'dome2'] if not tall else ['tall', 'tall', 'crown2', 'dome2', 'bay']; r.shuffle(opts); opts = [o for o in opts if [h.kind for h in HOUSES].count(o) < 6] + ['flat1']
    for o in opts:
        h0 = r.uniform(2.9, 3.4); h1 = r.uniform(2.6, 2.95); fl = dict(flat2=[h0, h1], bay=[h0, h1 + .1], badgir=[h0], dome=[h0], vault=[h0], flat1=[h0], domes=[h0], crown2=[h0, h1], dome2=[h0, h1], tall=[h0, h1, h1 * .96])[o]; est = sum(fl) + dict(badgir=3.8, dome=.8 + min(w, d) * .4 * 1.75, vault=1.3, dome2=2.9, domes=1.7).get(o, .95)
        if est > cap: continue
        b = H.house(SEED * 1000 + i * 13 + 1, w, d, fl, m, dict(badgir='badgir', dome='dome', vault='vault', domes='domes', dome2='dome', tall=str(r.choice(['flat', 'dome']))).get(o, 'flat'), ground_fn(x, y, yaw, zf), T, (x, y, yaw, zf), 'wood' if r.random() < .6 else 'wood_dark', u, .5, side if o in ('flat1', 'flat2', 'bay', 'crown2', 'dome2', 'badgir') else None, o == 'bay' or (o == 'tall' and r.random() < .6), str(r.choice(['step', 'round', 'tri'])) if o in ('crown2', 'dome') and r.random() < .8 else None, o == 'tall', dopen=float(r.choice([0, 0, 0, 38])))
        if b.topz > cap: continue
        n = f'house_{i:02d}'; b.zf, b.x, b.y, b.yaw, b.w, b.d, b.side, b.u, b.kind, b.wall = zf, x, y, yaw, w, d, side, u, o, m; Z.proto(n, b.mesh(), type='house', parts=b.parts); Z.put(n, x, y, zf, yaw, label=n); HOUSES.append(b); RECT.append(q)
        if side and o in ('flat1', 'flat2', 'bay', 'crown2', 'dome2', 'badgir'): X, Y = world(x, y, yaw, (1 if side == 'right' else -1) * (w / 2 + .5), 0); RECT.append((X, Y, yaw, .5, d / 2))
        return True
    return False
def out_dir(x, y, e=1.5): gx, gy = TR.shore(x + e, y) - TR.shore(x - e, y), TR.shore(x, y + e) - TR.shore(x, y - e); n = math.hypot(gx, gy) + 1e-6; return -gx / n, -gy / n
def town():
    for d, a0, a1 in ((12.2, -172, -8), (17.6, -165, -5), (22.6, -160, -10), (9.4, 165, 200), (9.0, -25, 25)):  # 岸からの距離の輪に、外へ向けて並べる
        c = contour(d, a0, a1, n=130); i = 0
        while i < len(c):
            x, y = c[i]; fx, fy = out_dir(x, y); w, dp = r.uniform(3.9, 5.5), r.uniform(3.7, 4.8)
            if try_house(x - fx * dp / 2, y - fy * dp / 2, face(fx, fy) + r.normal(0, 7), w, dp, x < -7 and r.random() < .6): i += 6
            i += 1
    n = 0
    for _ in range(6000):  # 残りの隙間と裏手は、道へ向けて投げ入れる
        if len(HOUSES) >= 33: break
        x, y = r.uniform(-24, 24), r.uniform(8, 50); k = int(np.argmin(np.hypot(ALL[:, 0] - x, ALL[:, 1] - y))); dx, dy = ALL[k] - [x, y]; D = math.hypot(dx, dy)
        if D > 8 or (y < 34 and D > 6.5): continue
        w, dp = r.uniform(3.6, 5.2), r.uniform(3.6, 4.7); n += try_house(x, y, face(dx, dy) + r.normal(0, 5), w, dp, x < -8 and r.random() < .5)
    g = np.array([(x, y) for x in np.arange(-24, 25, .7) for y in np.arange(-2, 49, .7)]); r.shuffle(g)
    for lim, siz in ((9., 4.4), (9., 3.7), (11., 3.4)):  # 空き地を総当たりで探し、小さな家で隙間を縫う
        for x, y in g:
            if len(HOUSES) >= 32: break
            k = int(np.argmin(np.hypot(ALL[:, 0] - x, ALL[:, 1] - y))); dx, dy = ALL[k] - [x, y]
            if math.hypot(dx, dy) > lim or math.hypot(dx, dy) < 2.5 or TR.shore(x, y) < 5: continue
            yw = face(dx, dy)
            if any(hit((x, y, yw, siz / 2 - .1, siz / 2 - .2), b, .3) for b in RECT): continue
            try_house(x, y, yw + r.normal(0, 3), siz * r.uniform(.98, 1.1), siz * r.uniform(.94, 1.02), x < -8 and r.random() < .5)
    print('家', len(HOUSES), '投入', n)
# ---- 原型（道具・人） ----
def proto_all():
    C = ['cloth_saffron', 'cloth_teal', 'cloth_red', 'cloth_stripe', 'cloth_violet', 'cloth_rose', 'cloth_cream', 'cloth_stripe_teal', 'cloth_saffron', 'cloth_rose']
    for k, g in enumerate(P.GOODS[:-1]): Z.proto('stall_' + g, P.stall(SEED + k, g, C[k], 3.0 + .15 * (k % 3)), type='shop', parts=[dict(name='counter', type='prop', pos=(0, -.5, .5), size=(2.6, 1., .8), interact=dict(pos=(0, -1.6, 1.), action='open'))])
    I = lambda a, z=.6: [dict(name='use', type='prop', pos=(0, 0, z), size=(.5, .5, .5), interact=dict(pos=(0, -.6, z), action=a))]
    for n, m, a in (('well', P.well(1), 'splash'), ('shaduf', P.shaduf(), 'splash'), ('cart', P.cart(np.random.default_rng(3)), None), ('firewood', P.firewood(np.random.default_rng(4)), None), ('ladder', P.ladder(), None), ('laundry_a', P.laundry(1), None), ('laundry_b', P.laundry(5, 3.2), None), ('laundry_c', P.laundry(9, 2.3), None), ('bed', P.bed(2), None), ('tea', P.tea(np.random.default_rng(5)), 'open'), ('dovecote', P.dovecote(), 'open'), ('boat_a', P.boat(1), None), ('boat_b', P.boat(2, 5.8, .8, 'cloth_teal', 'cloth_saffron'), None), ('boat_c', P.boat(3, 4.6, .62, 'plaster_rose'), None), ('pier', P.pier(8.), None), ('nets', P.nets(np.random.default_rng(2)), None), ('sundial', P.sundial(), 'open'), ('trough', P.trough(), 'splash'), ('bench', P.bench(), None), ('crates', P.anchor_stack(np.random.default_rng(8)), None), ('tray', P.date_tray(np.random.default_rng(6)), None)): Z.proto(n, m, type='prop', parts=I(a) if a else ())
    for k in range(4): Z.proto(f'jars_{k}', P.jars(k + 3, 2 + k % 3), type='prop')
    for k, (m, f) in enumerate((('terracotta', 'flower_pink'), ('ceramic_blue', 'flower_white'), ('terracotta', 'flower_violet'), ('ceramic_cream', 'flower_pink'))): Z.proto(f'planter_{k}', P.planter(k, m, f, .40, .36), type='prop')
    Z.proto('basket_a', P.fruit(np.random.default_rng(1), 'orange'), type='prop'); Z.proto('basket_b', P.fruit(np.random.default_rng(2), 'pome'), type='prop'); Z.proto('basket_c', P.fruit(np.random.default_rng(3), 'lemon'), type='prop'); Z.proto('rolls', join([P.carpet_roll(1.5, .1, m).move(x, 0, z) for m, x, z in (('carpet', 0, 0), ('cloth_red', .22, 0), ('cloth_stripe_teal', .11, .19))]), type='prop'); Z.proto('rug', P.fringe_rug(1.9, 1.3, 'carpet', 4), type='prop'); Z.proto('broom', P.broom()); Z.proto('lamp_post', cyl(.055, 2.5, 8, .04, 'wood_dark', z=-.3) + tube([(0, 0, 2.1), (0, -.3, 2.32), (0, -.52, 2.25)], .02, 5, 'iron') + K.lantern(.46, 'gold').move(0, -.52, 1.78) + cyl(.13, .35, 8, .10, 'rock_pale', z=-.2), type='lamp')
    Z.proto('orange_tree', P.tree(1, 3.3), type='tree'); Z.proto('olive', P.tree(2, 3.0, 'leaf_silver', None, .72), type='tree'); Z.proto('pome_tree', P.tree(5, 2.7, 'leaf_green', 'cloth_red', .62, 5), type='tree'); Z.proto('palm_a', K.palm(7.6, 3, 25, 28), type='tree'); Z.proto('palm_b', K.palm(6.2, 8, 24, 27, lean=.22), type='tree'); Z.proto('palm_c', K.palm(5., 12, lod=1), type='tree'); Z.proto('vine_a', P.vine(1), type=None); Z.proto('vine_b', P.vine(2, 1.4, 2.5, 'flower_violet'))
    for k in range(4): Z.proto(f'pebble_{k}', K.rock(.10, k, 0, .3, .6, 'rock_pale' if k % 2 else 'rock'))
    for k in range(2): Z.proto(f'step_{k}', box(1.9 - .2 * k, .40, .54, .035, 'rock_pale', z=-.46)); Z.proto(f'brick_{k}', K.wobble(box(.30, .15, .10, .015, 'adobe_dark'), .008, 9, k))
    Z.proto('tuft_a', K.tuft(.5, 1, 18, .45, 'grass_dry')); Z.proto('tuft_b', K.tuft(.7, 2, 20, .3, 'reed')); Z.proto('bush', K.shrub(.42, 3, 16, 'leaf_silver')); Z.proto('bush_f', K.shrub(.42, 11, 22, 'leaf_green', 'flower_pink')); Z.proto('bush_v', K.shrub(.40, 12, 22, 'leaf_green', 'flower_white'))
    for n, m, ps in (('cat_sit', P.cat(0, 'fur_white'), 'pet'), ('cat_loaf', P.cat(1, 'camel', 'loaf'), 'pet'), ('cat_walk', P.cat(2, 'fur_dark', 'walk'), 'pet')): Z.proto(n, m, type='character', parts=[dict(name='body', type='character', pos=(0, 0, .2), size=(.2, .3, .3), interact=dict(pos=(0, -.4, .2), action=ps))])
    Z.proto('dove', P.dove()); Z.proto('dove_fly', F.bird(.62, .30)); Z.proto('dove_fly2', F.bird(.62, -.12))
    W = [('walker', 'walk', 'cloth_cream', 'cloth_teal', {}), ('water_woman', 'carry_head', 'cloth_rose', 'cloth_cream', dict(woman=True)), ('sitter', 'sit', 'cloth_teal', 'cloth_cream', dict(hat='turban', woman=False)), ('grandma', 'sit', 'cloth_violet', 'cloth_cream', dict(woman=True, sash='cloth_saffron')), ('seller', 'stand', 'cloth_saffron', 'cloth_red', dict(hat='turban', woman=False)), ('buyer', 'point', 'cloth_teal', 'cloth_rose', dict(woman=True)), ('porter', 'carry', 'cloth_cream', 'cloth_saffron', dict(prop='basket', hat='turban', woman=False)), ('leader', 'lead', 'cloth_red', 'cloth_cream', dict(hat='turban', woman=False)), ('elder', 'stand', 'cloth_cream', 'cloth_violet', dict(prop='staff', hat='turban', woman=False)), ('maid', 'carry', 'cloth_saffron', 'cloth_teal', dict(prop='pot', woman=True, hat='hood')), ('sitter_b', 'sit', 'cloth_saffron', 'cloth_violet', dict(woman=True)), ('seller_b', 'carry', 'cloth_violet', 'cloth_cream', dict(woman=True, prop='basket')), ('child_a', 'walk', 'cloth_red', 'cloth_cream', dict(h=1.12, hat='turban', skin='skin_a')), ('child_b', 'point', 'cloth_violet', 'cloth_rose', dict(h=1.02, woman=True, skin='skin_c', sash='cloth_saffron')), ('guest', 'walk', 'cloth_saffron', 'cloth_teal', dict(woman=True, sash='cloth_violet', hat='hood'))]
    for k, (n, po, a, b, kw) in enumerate(W): kw = {'skin': ['skin_b', 'skin_a', 'skin_c'][k % 3], **kw}; m = F.person(po, a, b, seed=SEED + k, res=.040, **kw); hh = float(m.P[:, 2].max()); Z.proto(n, m, type='character', parts=[dict(name='talk', type='character', pos=(0, 0, hh * .6), size=(.5, .5, hh * .8), interact=dict(pos=(0, -.8, hh * .7), action='greet'))], coll='cylinder')
    for n, m in (('camel_walk', F.camel('walk', 1, res=.055)), ('camel_sit', F.camel('sit', 2, False, res=.055))): Z.proto(n, m, type='character', parts=PET)
PET = [dict(name='pet', type='character', pos=(0, -1.4, 1.2), size=(.5, .8, .8), interact=dict(pos=(0, -2., 1.2), action='pet'))]
def _drift(): u = np.linspace(-1, 1, 25); X, Y = np.meshgrid(u, u, indexing='ij'); q = np.clip(1 - X ** 2 - Y ** 2, 0, 1); return np.stack([X * 1.5, Y * .9, .42 * q ** 1.5 * (1 + .3 * np.sin(X * 3 + Y)) - .05], -1)
# ---- 屋上と戸口の飾り ----
def dress():
    for i, b in enumerate(HOUSES):
        W = lambda u, v: world(b.x, b.y, b.yaw, u, v); zn = zone(b.x, b.y); cap = float(_sight(b.x, b.y))
        for (x0, x1, y0, y1, z) in b.anch:
            w, d = x1 - x0, y1 - y0; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; zz = b.zf + z; pool = ['laundry', 'bed', 'tea', 'dovecote', 'plants', 'tray', 'jars', 'rug']; r.shuffle(pool); used = 0
            for o in pool:
                if used >= (3 if w * d > 9 else 2): break
                if o == 'laundry' and max(w, d) > 2.7 and zz + 2 < cap: n = 'laundry_c' if max(w, d) < 3.1 else str(r.choice(['laundry_a', 'laundry_b' if max(w, d) > 3.5 else 'laundry_a'])); a = 0 if w > d else 90; X, Y = W(cx + (0 if w > d else x1 - .3 - cx), cy + (y1 - .3 - cy if w > d else 0)); used += tput(n, X, Y, zz, b.yaw + a, '屋上の洗濯物', .9, R=4) is not None
                elif o == 'bed' and w > 1.2 and d > 2.2: X, Y = W(x0 + .6, cy); used += tput('bed', X, Y, zz, b.yaw + r.normal(0, 4), '屋上の寝床', .75, R=3) is not None
                elif o == 'tea' and w > 2.1 and d > 1.8: X, Y = W((x0 + x1) / 2, y0 + 1.0); q = tput('tea', X, Y, zz, b.yaw + r.normal(0, 8), 'お茶の敷物', 1.05, R=3); used += q is not None; b.tea = (X, Y, zz) if q is not None else getattr(b, 'tea', None)
                elif o == 'dovecote' and w > 1.5 and d > 1.5 and zz + 3.1 < cap and sum(q['name'] == '鳩小屋' for q in LOG) < 4 and all(math.hypot(b.x - q['x'], b.y - q['y']) > 11 for q in LOG if q['name'] == '鳩小屋'): X, Y = W(x1 - .6, y1 - .6); q = tput('dovecote', X, Y, zz, b.yaw, '鳩小屋', .7, kind='mid', R=4); used += q is not None; b.dove = (X, Y, zz) if q is not None else getattr(b, 'dove', None); [tput('dove', *W(x1 - r.uniform(.2, 1.6), y1 - r.uniform(1.3, 2.2)), zz, r.uniform(0, 360), None, .1) for _ in range(6 if q is not None else 0)]
                elif o == 'plants':
                    for k in range(int(min(5, w / .8))): X, Y = W(x0 + .2 + k * .8, y0 + .12); tput(f'planter_{int(r.integers(4))}', X, Y, zz, r.uniform(0, 360), '屋上の植木' if k == 0 else None, .26, scale=r.uniform(.8, 1.1))
                    used += .5
                elif o == 'tray' and w > 1.5 and d > 1.3: X, Y = W(x1 - .8, y0 + .8); used += tput('tray', X, Y, zz, b.yaw + 90 * r.integers(2), '干しなつめ', .62, R=3) is not None
                elif o == 'jars': X, Y = W(x0 + .35, y1 - .4); tput(f'jars_{int(r.integers(4))}', X, Y, zz, r.uniform(0, 360), '屋上の壺', .55); used += .5
                elif o == 'rug' and w > 1.9 and d > 1.3: used += tput('rug', *W(cx, cy), zz, b.yaw + r.normal(0, 6), '屋上の敷物', .75, R=3) is not None
        # 戸口
        fy = -b.d / 2; items = [('planter', .55), ('jars', .42), ('bench', .62), ('broom', .2), ('basket', .35)]; s = 1 if b.u < 0 else -1; u = b.u + s * 1.15
        for n, dv in items:
            if abs(u) > b.w / 2 - .1 or r.random() < .25: continue
            X, Y = W(u, fy - dv); g0 = float(hgt(X, Y))
            if n == 'planter': tput(f'planter_{int(r.integers(4))}', X, Y, None, r.uniform(0, 360), '戸口の花', .3); u += s * .75
            elif n == 'jars': tput(f'jars_{int(r.integers(4))}', X, Y, None, r.uniform(0, 360), '戸口の壺', .5, foot=.3); u += s * 1.0
            elif n == 'bench': X, Y = W(u + s * .3, fy - .55); q = tput('bench', X, Y, None, b.yaw, '腰かけ', .55, foot=.4); (put('cat_loaf' if r.random() < .5 else 'cat_sit', X, Y, q + .455, b.yaw + r.uniform(-30, 30), '腰かけの猫') if q is not None and r.random() < .4 else None); u += s * 1.6
            elif n == 'broom': X, Y = W(u, fy - .30); tput('broom', X, Y, None, b.yaw + 180, None, .12); u += s * .4
            else: tput(str(r.choice(['basket_a', 'basket_b', 'basket_c'])), X, Y, None, 0, '果物の籠', .27); u += s * .6
        sd = {'right': -1, 'left': 1}.get(b.side, 1 if r.random() < .5 else -1); X, Y = W(sd * (b.w / 2 + .32), .4)  # 階段のない側の壁: 薪・梯子・蔓・木箱
        if not any(hit((X, Y, b.yaw + 90, .8, .3), q) for q in RECT if abs(q[0] - b.x) > .01):
            c = i % 4; g0 = float(hgt(X, Y))
            if c == 0: put('firewood', *W(sd * (b.w / 2 + .06), .3), None, b.yaw - 90 * sd, '積んだ薪', foot=.5); OCC.append((X, Y, g0, .8))
            elif c == 1: Lh = b.zf + b.fp[0] * 0 + 3.4 - g0; X, Y = W(sd * (b.w / 2 + .75), -.4); (Z.put('ladder', X, Y, None, rot=(-13, 0, b.yaw + 90 * sd), scale=1.02), log('small', '立てかけた梯子', X, Y, g0 + 1.6, 3), OCC.append((X, Y, g0, .4))) if fits(X, Y, g0, .3, True) else None
            elif c == 2: tput('crates', *W(sd * (b.w / 2 + .62), .3), None, b.yaw + 90, '木箱と果物', .6, foot=.4)
        if i % 3 == 0: v = b.u - s * 1.45; v = np.clip(v, -b.w / 2 + .7, b.w / 2 - .7); (put('vine_a' if i % 2 else 'vine_b', *W(v, fy - .02), min(b.zf, float(hgt(*W(v, fy - .2)))), b.yaw, 'ブーゲンビリア', R=4, tint=(1, 1, 1)) if abs(v - b.u) > 1.5 else None)
# ---- 道と階段・敷石 ----
def on_rect(x, y, m=.12): return any(hit((x, y, 0, m, m), q) for q in RECT)
def pave():
    """路地の敷石。重なりを禁じ、厚みの8割を砂に埋める。急な所は石段"""
    n = 0
    for k, (L, wd, dens) in enumerate(((FORE, 1.0, 1.), (MAIN[MAIN[:, 1] > GATE[1] + 1.3], 1.0, .93), (LA, .8, .82), (LB, .7, .72), (LC, .7, .62), (LD, .6, .5))):
        t = np.gradient(L, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); z = hgt(L[:, 0], L[:, 1]); st = (np.abs(np.gradient(z)) / .5 > .25) & (L[:, 1] < 54) & (k > 0); wide = np.convolve(st, np.ones(5), 'same') > 0
        def keep(x, y):
            i = int(np.argmin(np.hypot(L[:, 0] - x, L[:, 1] - y))); return not (wide[i] or y > 54 or (k and on_rect(x, y, .3)) or math.hypot(x - WELL[0], y - WELL[1]) < 2.92 or any(np.hypot(Q[:, 0] - x, Q[:, 1] - y).min() < w + .42 for Q, w in PAVED))
        m, c = ST.paving(L, wd, hgt, rp, dens=dens, keep=keep, row=.62 if k == 0 else .56, cell=.70 if k == 0 else .58); n += c; PAVED.append((L, wd)); z0 = float(hgt(*L[0])); Z.proto(f'paving_{k}', m.move(0, 0, -z0)); Z.put(f'paving_{k}', *L[0], z0)
        for i in np.nonzero(st)[0]:
            if on_rect(*L[i], .2): continue
            for q in (L[i], L[i] + t[i] * .25): Z.put(f'step_{int(rp.integers(2))}', *q, float(hgt(*q)) + .05, yaw=face(*t[i]) + rp.normal(0, 2), tint=tint(rp.uniform(-.08, .02), 1.2, 60))
    x, y = WELL; m, c = ST.ring_paving(x, y, 1.12, 2.4, hgt, rp); z0 = float(hgt(x, y)); Z.proto('paving_well', m.move(0, 0, -z0)); Z.put('paving_well', x, y, z0); return n + c
# ---- 水ぎわの市 ----
SUN = (GATE[0] + 6.0, GATE[1] - 4.6); CART = (GATE[0] - 7.6, GATE[1] - 3.0); reserve(*SUN, 0, 1.6, 1.6); reserve(*CART, 70, .9, 1.7)
def market():
    c = contour(8.6, -150, -30, n=400); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; goods = ['bread', 'fruit', 'spice', 'jars', 'lamps', 'carpet', 'melon', 'cloth', 'plants']; jp = dict(fruit='果物屋', spice='香辛料屋', jars='壺屋', lamps='灯り屋', carpet='絨毯屋', melon='瓜屋', cloth='布屋', bread='パン焼き', plants='花屋', brass='真鍮屋'); k = 0; u = 1.; st = []; rm = np.random.default_rng(SEED + 640); brk = []
    while u < s[-1] - 2 and k < 12:
        x, y = np.interp(u, s, c[:, 0]), np.interp(u, s, c[:, 1]); fx, fy = out_dir(x, y); yaw = face(fx, fy) + r.normal(0, 4); q = (x, y, yaw, 1.75, 1.35)
        if abs(x - GATE[0]) > 5.2 and not any(hit(q, b, .25) for b in RECT) and TR.shore(x, y) > 5:
            g = goods[k % 9]; zp = float(hgt(x, y)) - .10; fl = 'stall_' + g; tn = (1, 1, 1) if k < 9 else tint(.02, 1.3, 40)
            if x < GATE[0]: brk.append((k, zp)); Z.cut(*world(x, y, yaw, rm.uniform(-.2, .2), -.4 + rm.uniform(-.25, .2)), 2.9 + rm.uniform(-.3, .3), 2.7 + rm.uniform(-.3, .2), zp, yaw + rm.uniform(-9, 9), fade=rm.uniform(2.0, 2.7), level=True); z = None  # 左の市は先に裾の広い坂をつくり、あとで店の床だけを平らにする
            else: Z.cut(*world(x, y, yaw, 0, -.4), 3.3, 3.1, zp, yaw, fade=1.5, level=True); z = put(fl, x, y, None, yaw, jp[g], 'mid', 4, tint=tn)
            RECT.append(q); st.append((x, y, yaw, z, g)); k += 1; u += 4.1 + r.uniform(0, .7)
        else: u += .5
    for i, zp in brk: x, y, yaw, _, g = st[i]; Z.cut(*world(x, y, yaw, 0, -.1), 3.1, 2.6, zp, yaw, fade=.8, level=True)
    for i, zp in brk:  # 前の坂を所々えぐって崩す。店の床には届かない
        x, y, yaw, _, g = st[i]; q_ = world(x, y, yaw, rm.uniform(-1.4, 2.4), -2.75 - rm.uniform(0, .5)); Z.cut(*q_, rm.uniform(.5, 1.1), rm.uniform(.2, .5), float(hgt(*q_)) - rm.uniform(.05, .12), yaw + rm.uniform(-35, 35), fade=rm.uniform(.6, .9))
    for i, zp in brk: x, y, yaw, _, g = st[i]; st[i] = (x, y, yaw, put('stall_' + g, x, y, None, yaw, jp[g], 'mid', 4), g)
    for i, (x, y, yaw, z, g) in enumerate(st):
        X, Y = world(x, y, yaw, r.uniform(-.5, .5), .45); pr = ['sitter', 'seller', 'sitter_b', 'seller_b'][i % 4]; (put(pr, X, Y, z + (.0 if 'seller' in pr else .02), yaw + r.uniform(-20, 20), None, tint=tint(r.uniform(-.05, .05), 1.5, r.uniform(0, 360))) if g not in ('carpet',) else None)
        if g == 'carpet': drape('rug_market', P.fringe_rug(1.3, 1.0, 'carpet', 2), *world(x, y, yaw, .5, -1.36), yaw + 6, jp='広げた絨毯')
        if i % 2 == 0: X, Y = world(x, y, yaw, r.uniform(-.8, .8), -2.5); put(str(r.choice(['buyer', 'maid', 'elder', 'buyer'])), X, Y, None, yaw + 180 + r.uniform(-25, 25), '店先の客' if i < 3 else None)
        if i % 3 == 1: put(str(r.choice(['basket_a', 'basket_b', 'basket_c'])), *world(x, y, yaw, 1.9, -1.2), None, 0, '果物の籠'); put(f'jars_{i % 4}', *world(x, y, yaw, -2.0, -.6), None, i * 50, '壺', foot=.3)
        if i % 3 == 2: put('rolls', *world(x, y, yaw, 1.95, -.2), None, yaw, '巻いた絨毯', foot=.3)
    return st
PIERS = []
def trail(L, side, sd):
    """らくだ1頭と引く人の足跡。1歩ずつ砂を切り下げて刻む（遠目の網でも消えない）。side: 人が歩く側（+1 店の側、-1 水の側）"""
    g = np.random.default_rng(SEED + sd); L = smooth_line(L, .1); t = np.gradient(L, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); n = np.c_[-t[:, 1], t[:, 0]]; S = np.arange(len(L)) * .1; c = 0; Z.path(L[::8], w=1.5, s_=.16, fade=False)
    for st_, hw, off, (w, l), dp, fd in ((.80, .21, 0., (.07, .10), .115, .13), (.56, .10, .60, (.02, .15), .075, .065)):  # らくだ, 人
        a = .2; k = 0
        while a < S[-1]:
            m = int(np.searchsorted(S, a)); sg = 1 if k % 2 else -1; q = L[m] + n[m] * (sg * hw - side * off * np.sign(n[m] @ out_dir(*L[m])) + g.normal(0, .025)); Z.cut(*q, w * g.uniform(.88, 1.15), l * g.uniform(.88, 1.15), float(hgt(*q)) - dp * g.uniform(.75, 1.15), face(*t[m]) - sg * 7 + g.normal(0, 5), fade=fd * g.uniform(.85, 1.3)); a += st_ * g.uniform(.88, 1.12); k += 1; c += 1
    print('足跡', c, '長さ', round(S[-1], 1), L[0].round(1), L[-1].round(1)); return L
def trails(i, d):
    """店先の坂の下を歩いてきた今のらくだの列と、朝日の当たる水ぎわを石段へ向かった、少し前の列"""
    j = np.arange(max(0, i - 24), i + 1, 2); e = np.clip((i - j) / 9., 0, 1); e = e * e * (3 - 2 * e); L = np.array([PROM[a] + np.array(out_dir(*PROM[a])) * .85 * b for a, b in zip(j, e)]); L[-1] = PROM[i] - d * 1.0; A_ = trail(L, 1, 641); log('trace', 'らくだと人の足跡の列', *A_[-45], None, 4, '1歩ずつ砂に刻んだ、2列のへこみ', 'b')
    B = trail(contour(3.05, -121, -98, n=14), -1, 642); log('trace', '石段へ向かった隊商の足跡', *B[len(B) // 2], None, 5, '朝日が横から当たる水ぎわの砂に続く', 'b')
def waterfront(zgate):
    # 扇形の石段（砂に潜る所で段を切り、捨て石で境を作る）
    q = FAN; qx, qy = q.x, q.y; Z.proto('quay', q.mesh(SEED), type='building'); Z.put('quay', qx, qy, 0., 0); log('mid', '石段の水辺', qx, qy - 2.4, .8, 6, '扇形に広がる段が水の中まで続く', 'b'); log('trace', '水ぎわで濡れて黒ずんだ段', qx + 1.4, qy - q.b(q.n - 4) + .3, .3, 3, '水面から20cmほどが濡れ、上端に塩が残る', 'b')
    for k in range(6): Z.proto(f'riprap_{k}', K.rock(1., 40 + k, 2, .42, .72, 'rock_pale').tint(-.25 - .12 * (k % 3)))
    for k, (x, y, R_) in enumerate(q.border(hgt, rp)): Z.put(f'riprap_{k % 6}', x, y, None, rp.uniform(0, 360), R_, sink=R_ * .22, tint=tint(rp.uniform(-.10, .0), 1.2, 60))
    def on(j, u, back=.34): v = -q.b(j) * math.sqrt(1 - (u / q.a(j)) ** 2) + back; return qx + u, qy + v, q.z(j)
    W3 = q.n - 4  # 水面のすぐ上の段
    put('water_woman', *on(W3 - 2, -1.6), 180 + 12, '水を運ぶ人'); put('sitter', *on(W3 - 1, 1.5, .50), 12, '水ぎわに座る人'); put('jars_1', *on(W3 - 1, 2.6, .36), 40, '水汲みの壺', scale=.8); put('child_b', *on(1, .5), -30, '水辺の子'); put('cat_sit', *on(1, -2.3), 30, '石段の猫'); log('story', '水を汲んで石段を上る女と、水ぎわに座る人、舟を指さす子', qx, qy - 2.5, 1.2, 5, '', 'b')
    for sg in (-1, 1): put('lamp_post', qx + sg * 4.5, qy + .7, None, sg * -20, '水ぎわの灯り' if sg > 0 else None)
    # 桟橋と小舟
    B = PIERS
    for k, (a, nm) in enumerate(((-118, 'pier_w'), (-61, 'pier_e'))):
        p = contour(.9, a, a, n=1)[0]; fx, fy = out_dir(*p); yaw = face(fx, fy); put('pier', p[0], p[1], .02, yaw, '木の桟橋', 'mid', 7, label=nm); B.append(p); e = p + np.array([fx, fy]) * 5.2; sd = np.array([-fy, fx])
        for j, (bt, off, al) in enumerate((('boat_b', 1.95, 3.0), ('boat_a', -1.9, 4.6)) if k == 0 else (('boat_a', 1.9, 4.4), ('boat_c', -1.75, 3.4))): q = p + np.array([fx, fy]) * al + sd * off; put(bt, *q, .0, deg(math.atan2(fy, fx)) + r.normal(0, 4) + (180 if j else 0), '三日月の小舟', 'small', 5, tint=(1, 1, 1)); b0 = q
        if k == 0: q = p + np.array([fx, fy]) * 3.0 + sd * 1.95; put('elder', q[0] + fx * 1.0, q[1] + fy * 1.0, .16, yaw + 60, None); put('porter', *(p + np.array([fx, fy]) * 2.6), .57, yaw + 180, '荷を下ろす人'); put('basket_a', *(p + np.array([fx, fy]) * 4.6 + sd * .5), .57, 0, '桟橋の籠'); put('crates', *(p + np.array([fx, fy]) * 6.2 - sd * .3), .57, yaw + 90, '桟橋の木箱')
        else: put('sitter', *(p + np.array([fx, fy]) * 7.3 + sd * .35), .57, yaw, '桟橋の端で涼む人'); put('cat_loaf', *(p + np.array([fx, fy]) * 6.3 + sd * .5), .57, yaw + 40, '桟橋の猫'); put('jars_2', *(p + np.array([fx, fy]) * 3.4 - sd * .45), .57, 0, '桟橋の壺')
    q = contour(-3.4, -96, -96, n=1)[0]; put('boat_c', *q, 0., 24, '沖の小舟', R=5)  # 沖に1つ
    p = contour(2.0, -40, -40, n=1)[0]; fx, fy = out_dir(*p); put('shaduf', *p, None, face(fx, fy), '撥ね釣瓶', 'mid', 6); put('walker', *(p - np.array([fx, fy]) * .9 + [.35, 0]), None, face(fx, fy), None)
    p = contour(2.6, -138, -138, n=1)[0]; fx, fy = out_dir(*p); put('nets', *p, None, face(fx, fy) + 20, '干した網', R=4); put('boat_c', *(p + [1.6, 2.2]), float(hgt(*(p + [1.6, 2.2]))) + .12, -30, '岸に上げた古舟', R=5, tint=tint(-.10, 1.4, 60)) if False else None
    # らくだ
    p = contour(2.2, -74, -74, n=1)[0]; fx, fy = out_dir(*p); yw = face(fx, fy) + 4; cm = F.camel('drink', 3, True, blanket='cloth_stripe_teal', res=.05); sp = os.path.join(ROOT, 'cache', 'spring.npz'); eta = np.load(sp) if os.path.exists(sp) else None
    def wl(x, y):  # 水面の高さ（波）
        if eta is None: return 0.
        i, j = int(round((x - float(eta['x0'])) / float(eta['dx']))), int(round((y - float(eta['y0'])) / float(eta['dx']))); return float(np.clip(EH[i, j], -.05, .05))
    EH = eta['eta'] if eta is not None else None; best = None
    for u in np.arange(-.6, 3.0, .06):  # 口先がちょうど水面に着く所まで歩かせる
        c = p + np.array([fx, fy]) * u; m, z, mo, dl, th = plant(cm, *c, yw); e = abs(mo[2] - (wl(*mo[:2]) - .012)) + max(0, float(TR.shore(*mo[:2])) + .15)
        if best is None or e < best[0]: best = (e, c, m, z, mo, dl, th)
    e, c, m, z, mo, dl, th = best; Z.proto('camel_drink', m, type='character', parts=PET); put('camel_drink', *c, z, yw, '水を飲むらくだ', R=5); w0 = wl(*mo[:2]); print('飲むらくだ', c.round(2), '口先 z', round(mo[2], 3), '水面', round(w0, 3), '岸から', round(float(TR.shore(*mo[:2])), 2), '傾き', round(th, 1), '脚の伸び', dl.round(3))
    o = []  # 波紋: なだらかな低い盛り上がりの帯。外ほど低く、ところどころ水面に消えて途切れる。実際の水面の波に沿わせる
    for k, (R_, w_, h_, gp) in enumerate(((.13, .060, .0060, 1), (.29, .080, .0042, 2), (.50, .100, .0028, 3))):
        an = np.linspace(0, 2 * np.pi, 73); en = np.clip((.55, .30, .12)[k] + .85 * np.sin(gp * an + 1.3 + k * 2.1) + .25 * np.sin((gp + 2) * an + k), 0, 1); u = np.linspace(-1, 1, 9); rr = R_ + u[:, None] * w_ / 2 * (.55 + .45 * en); X, Y = mo[0] + rr * np.cos(an), mo[1] + rr * np.sin(an); W0 = np.array([[wl(p, q) for p, q in zip(i, j)] for i, j in zip(X, Y)]); H_ = h_ * np.cos(u * np.pi / 2)[:, None] ** 2 * en - .010 * (1 - en) ** 2 - .0010; o.append(K.grid(np.stack([X - mo[0], Y - mo[1], W0 - w0 + H_], -1), mat='pool').tint(-1.85))
    rip = join(o); v_ = rip.P[rip.F]; rip.F = rip.F if np.cross(v_[:, 1] - v_[:, 0], v_[:, 2] - v_[:, 0])[:, 2].mean() > 0 else rip.F[:, ::-1]; Z.proto('ripple', rip); Z.put('ripple', mo[0], mo[1], w0); log('small', '口先から広がる波紋', mo[0], mo[1], w0 + .1, 2)
    Z.path([PROM[int(np.argmin(np.hypot(*(PROM - p).T)))], p, c], w=1.0, s_=.6, tracks='camel', fade=False)
    i = int(len(PROM) * .30); d = PROM[i + 2] - PROM[i]; d /= np.linalg.norm(d); yw = face(*d); m, z, _, dl, _ = plant(F.camel('walk', 1, res=.055), *PROM[i], yw); Z.proto('camel_market', m, type='character', parts=PET); put('camel_market', *PROM[i], z, yw, '荷を運ぶらくだ', R=5); put('leader', *(PROM[i] + d * 2.7), None, yw, 'らくだを引く人', sink=.03); trails(i, d)
    put('camel_sit', *CSIT[:2], None, CSIT[2], '休むらくだ', R=4, sink=.03); i = int(len(PROM) * .74); fx, fy = out_dir(*PROM[i]); put('trough', *(PROM[i] + np.array([fx, fy]) * 2.75), None, face(fx, fy), 'らくだの水桶', foot=.5)
    put('sundial', *SUN, None, 0, '日時計', 'mid', 4, foot=1.2); put('child_a', GATE[0] + 3.4, GATE[1] - 3.6, None, 110, '駆ける子'); put('cart', *CART, None, 70, '瓜の荷車', 'mid', 4, foot=.6); put('elder', GATE[0] - 2.9, GATE[1] - 2.2, None, 60, None); put('guest', GATE[0] - 1.5, GATE[1] - 3.6, None, face(1.5, 3.6), '門へ向かう人')
def patch_ground(name, x, y, R, mat, seed, up=.018, tn=0.):
    """地面に沿う薄い染み（濡れ・灰）"""
    g = np.random.default_rng(seed); a = np.linspace(0, 2 * np.pi, 40, endpoint=False); q = R * (1 + .16 * np.sin(2 * a + g.uniform(0, 6)) + .12 * np.sin(3 * a + g.uniform(0, 6)) + .07 * np.sin(7 * a + g.uniform(0, 6))); u = np.linspace(0, 1, 7)[:, None]; X, Y = q * u * np.cos(a), q * u * np.sin(a); zc = float(hgt(x, y)); Zz = hgt(x + X, y + Y) - zc + up * (1 - u ** 6) - .01 * u ** 6; Z.proto(name, K.grid(np.stack([X, Y, Zz], -1), wrapv=True, mat=mat).tint(tn)); Z.put(name, x, y, zc)
# ---- 中庭（a）----
def yard():
    x, y = YARD; W, D = 8.4, 7.2; zf = float(hgt(x, y)); b = H.Bld(SEED + 77, ground_fn(x, y, 0, zf)); p = A.rrect(W, D, .3); m = 'plaster'; gt = p.at('front', 1.6); b.add(A.shell(p, -2.2, 1.12, .32, [dict(s=p.at('left', 0), z=.0, w=1.3, h=1.25, kind='rect')] if False else (), m, 0., notch=[(gt - .8, gt + .8, 1.9), (p.at('left', 0) - .7, p.at('left', 0) + .7, 1.9)], top=lambda s: .06 * np.sin(s * 2.4), coping=.06, cmat='adobe_pale')); b.add(A.apron(p, T, x, y, 0, zf, seed=5, skip=[(gt - 1.2, gt + 1.2), (p.at('left', 0) - 1.1, p.at('left', 0) + 1.1)]))
    b.add(A.fix(p, gt, 0, M.garden_gate(rp)))
    st = np.linspace(0, 2 * np.pi, 17)[:-1]; q = np.where(np.arange(16) % 2 == 0, 1.35, 1.0); o = np.c_[q * np.cos(st), q * np.sin(st)]; b.add(K.extrude(o, .95, [o * .80], 'plaster', z=-.6)).add(K.extrude(o * 1.02, .05, [o * .78], 'tile_blue', z=.35)).add(K.poly(o * .82, z=.26, mat='pool')).add(lathe([(1e-4, -.3), (.12, .2), (.08, .45), (.30, .62), (.34, .68), (.10, .60), (.05, .85), (1e-4, .95)], 14, 'plaster')); 
    b.add(M.jets(rp, .93, .262))
    for u, v in ((-3., -2.4), (3.0, 2.3), (-3.0, 2.3)): t = np.linspace(0, 2 * np.pi, 19)[:-1]; b.add(K.extrude(np.c_[.80 * np.cos(t), .80 * np.sin(t)], 1.25, [np.c_[.64 * np.cos(t), .64 * np.sin(t)]], 'adobe_pale', z=-.98), u, v, 0).add(K.poly(np.c_[.66 * np.cos(t), .66 * np.sin(t)], z=.20, mat='adobe_dark'), u, v, 0)  # 庭木の植え升
    b.add(A.fix(p, p.at('front', -2), .5, A.bricks(b.r, .6, .28))).add(A.fix(p, p.at('right', .5), .55, A.patch(b.r, .5, .25)))
    Z.proto('yard', b.mesh(.015), type='building', parts=[dict(name='fountain', type='water', pos=(0, 0, .4), size=(2.6, 2.6, .9), interact=dict(pos=(0, -1.6, .5), action='splash')), dict(name='arch', type='door', pos=(1.6, -D / 2, 1.1), size=(1.45, 2.25, .5))]); Z.put('yard', x, y, zf, label='star_yard'); log('mid', '星の泉の中庭', x, y, zf + 1, 7, '', 'a')
    kp = lambda X, Y: abs(X - x) < W / 2 - .7 and abs(Y - y) < D / 2 - .55 and all(math.hypot(X - x - u, Y - y - v) > 1.15 for u, v in ((-3., -2.4), (3.0, 2.3), (-3.0, 2.3))); m1, c1 = ST.ring_paving(x, y, 1.42, 2.55, hgt, rp, keep=kp); L = np.array([(x + 1.6 - .28 * t, y - 5.0 + 2.5 * t) for t in np.linspace(0, 1, 7)]); m2, c2 = ST.paving(L, .62, hgt, rp, keep=lambda X, Y: math.hypot(X - x, Y - y) > 2.95 and abs(Y - (y - D / 2)) > .75, cell=.55); g = float(hgt(x, y)); Z.proto('paving_yard', m1.move(0, 0, -g) + m2.move(L[0][0] - x, L[0][1] - y, -g)); Z.put('paving_yard', x, y, g); NY.append(c1 + c2)
    for u, v in ((-1.2, 2.9), (.9, 3.05), (3.4, .9), (3.4, -.9), (-3.5, .4), (-3.6, -.6)): put('bush_f' if u > 0 else 'bush_v', x + u, y + v, None, r.uniform(0, 360), '中庭の花壇', scale=r.uniform(.9, 1.25))
    drape('rug_yard', P.fringe_rug(1.9, 1.3, 'carpet', 4), x + 2.75, y - 1.75, 78, jp='祖母の敷物')
    put('orange_tree', x - 3., y - 2.4, zf + .15, 30, 'みかんの木', 'mid', 4); put('pome_tree', x + 3., y + 2.3, zf + .15, 0, 'ざくろの木', 'small', 4); put('olive', x - 3., y + 2.3, zf + .15, 0, 'オリーブの木', 'small', 4); g = float(hgt(x + .3, y - 2.2)); put('bench', x + .2, y + 2.7, None, 0, '中庭の腰かけ'); put('grandma', x + .2, y - 2.3, None, 280, '鳩に餌をやる祖母'); put('child_b', x + 1.6, y - 1.7, None, -100, None)
    for k in range(11): a = r.uniform(0, 6.28); q = r.uniform(.3, 1.0); X, Y = x - 1.2 + q * math.cos(a) * 1.2, y - 2.0 + q * math.sin(a) * .7; Z.put('dove', X, Y, yaw=face(x + .2 - X, y - 2.3 - Y) + r.normal(0, 40), tint=tint(r.uniform(-.08, .04), 1.2, r.uniform(200, 320)))
    log('story', '祖母が鳩に餌をまき、子が指さして笑う', x - .4, y - 2.1, zf + .6, 4, '', 'a'); put('cat_sit', x + 2.9, y - .4, None, 90, '鳩をうかがう猫'); [put(f'planter_{k % 4}', x - 3.7 + .85 * k, y + 3.1, None, 0, '中庭の植木' if k == 0 else None) for k in range(4)]; put('basket_b', x - 1.9, y - 2.9, None, 0, '摘んだ果物'); put('jars_0', x + 3.4, y - 2.8, None, 30, '中庭の壺')
def tower_life(zf, sc, b):
    x, y = TOWER; at = lambda a, R: (x + sc * R * math.cos(rad(a)), y + sc * R * math.sin(rad(a))); zd, z1, z2 = [zf + sc * q[0] for q in b.deck]; put('maid', *at(-60, 4.5), z1, 25, '回廊から町を眺める人', R=4); put('elder', *at(-38, 1.5), z2 + .0, 232, '月の灯の番人', R=4); put('walker', *at(-4, 5.3), zd, 100, None)
    for k, a in enumerate((-52, -108, -18, -140)): put(f'planter_{k}', *at(a, 5.3), zd, 0, '楼閣の植木' if k == 0 else None, scale=1.15)
    put('jars_3', *at(-128, 4.95), zd, 0, '楼閣の壺'); put('rug', *at(-24, 4.95), zd + .02, 60, '楼閣の敷物'); put('cat_walk', *at(-95, 5.4), zd, 80, '楼閣の猫'); put('basket_c', *at(-32, 4.5), zd, 0, '楼閣の籠'); log('trace', '壇の雨染みと、煉瓦の見える胴', *at(-110, 6.3), zf + 1, 4, '', 'a')
    for k in range(6): Z.put('dove', *at(-150 + 14 * k, 4.95), z1 + .86 * sc, yaw=-60 + 14 * k)
# ---- 裏手・右（c）----
_a = TR.bearing(-3.9, 77.); FLOCK = (float(_a[0]), float(_a[1]), 9.6 + 77. * math.tan(rad(10.)))  # 鳩の群れ: 全景から方位 -8〜0°・仰角 8〜12° の空。都の塔（方位 1〜8°）には重ねない
def back(zb, bb):
    x, y = BATH; yaw = 38.; W = lambda u, v: world(x, y, yaw, u, v); put('firewood', *W(-1.8, 4.6), None, yaw + 180, '湯釜の薪', foot=.6); put('firewood', *W(-6.0, 2.8), None, yaw - 90, None, foot=.6); put('porter', *W(-.2, 5.6), None, yaw + 60, '薪を運ぶ釜たき'); log('mid', '湯釜の煙突', *W(-3.6, 4.05), zb + 3.5, 5, '', 'c'); log('trace', '煙突のすすの跡', *W(-3.6, 3.6), zb + 5, 3, '', 'c'); put('maid', *W(1.5, -7.6), None, yaw + 160, '浴場へ向かう人'); put('laundry_b', *W(5.6, -2.6), None, yaw + 86, '湯上がりの布', R=4); put('jars_0', *W(2.4, -4.9), None, 0, '玄関の壺', foot=.3); put('planter_1', *W(-2.4, -4.9), None, 0, '玄関の花'); put('bench', *W(-3.4, -4.6), None, yaw, '浴場の腰かけ'); put('cat_loaf', *W(-3.4, -4.6), float(hgt(*W(-3.4, -4.6))) + .44, yaw + 30, '湯冷ましの猫')
    x, y = WELL; put('well', x, y, None, 20, '縄の溝が残る井戸', 'mid', 4, foot=.8); log('trace', '井戸の縁の縄の跡と水の染み', x + .6, y - .8, None, 3, '', 'c'); Z.wet((x + .3, y - .4, 1.0), band=1.1, salt=.12); put('water_woman', x - 1.7, y + .4, None, 100, '井戸端の人'); put('jars_2', x + 1.5, y + .9, None, 0, '井戸端の壺'); put('olive', x + 3.6, y + 2.9, None, 40, '井戸の木陰', 'mid', 4, foot=.3); put('bench', x + 2.9, y + 1.5, None, 230, None)
    # 鳩を放つ人（右側で屋上が開けた家を選ぶ）
    C = [b for b in HOUSES if zone(b.x, b.y) == 'c' and b.anch]; C.sort(key=lambda b: (b.y > 30, not getattr(b, 'dove', None), bool(getattr(b, 'tea', None)), -b.zf - b.anch[0][4], b.y)); b = C[0]; a = max(b.anch, key=lambda q: (q[1] - q[0]) * (q[3] - q[2])); X, Y = world(b.x, b.y, b.yaw, (a[0] * .65 + a[1] * .35), a[2] + .5); z = b.zf + a[4]; OCC.extend([]); q = next((w for w in [world(b.x, b.y, b.yaw, a[0] + (a[1] - a[0]) * u, a[2] + (a[3] - a[2]) * v) for v in (.15, .4, .65, .9) for u in (.5, .3, .7, .1, .9)] if fits(*w, z, .3)), (X, Y)); X, Y = q; put('buyer', X, Y, z, face(FLOCK[0] - X, FLOCK[1] - Y), '鳩を放つ人'); OCC.append((X, Y, z, .35)); q = next((w for w in [world(b.x, b.y, b.yaw, a[0] + (a[1] - a[0]) * u, a[2] + (a[3] - a[2]) * v) for v in (.1, .5, .9) for u in (.8, .2, .5)] if fits(*w, z, .3)), None); (put('child_a', *q, z, 200, None) if q else None); log('story', '屋上から鳩を放ち、群れが輪を描く', X, Y, z + 1.4, 7, '群れは町の上の空（全景で楼閣の右上）', 'c')
    for k in range(17): t = k * 2.4; q = math.sqrt((k + .5) / 17); x = FLOCK[0] + 4.0 * q * math.cos(t); y = FLOCK[1] + 3.6 * q * math.sin(t); h = FLOCK[2] + 1.9 * math.sin(k * 1.9 + .4) * (1.05 - .4 * q); Z.put(['dove_fly', 'dove_fly2'][k % 2], x, y, h, rot=(r.uniform(-8, 8), -16, deg(t) + 180), tint=tint(r.uniform(-.05, .03), 1.1, 260))
    T2 = [b for b in HOUSES if getattr(b, 'tea', None)]
    for b in T2[:2]: X, Y, z = b.tea; put('sitter_b', X - .75, Y + .05, z + .02, b.yaw + 90, 'お茶を飲む人'); put('grandma', X + .75, Y + .1, z + .02, b.yaw - 90, None)
    # 北の壁と道
    wall_north(); x, y = NG; put('elder', x + 2.0, y + 2.6, None, 170, '門番'); put('camel_walk', *MAIN[-9], None, face(*(MAIN[-8] - MAIN[-9])), '都へ向かうらくだ', R=5); d = MAIN[-8] - MAIN[-9]; d /= np.linalg.norm(d); put('leader', *(MAIN[-9] + d * 2.7), None, face(*d), None); Z.path(MAIN[-28:-8:3], w=.9, s_=.3, tracks='camel', fade=False); Z.path(MAIN[-28:-6:3] + [.5, 0], w=.8, s_=.15, tracks='foot'); Z.path(MAIN[-32::3] - [1.3, 0], w=1.7, s_=.35, tracks='cart'); log('trace', '隊商の足跡と轍', *MAIN[-16], None, 5, '', 'c'); put('cart', x - 5.6, y - 3.4, None, 20, '門の荷車', 'mid', 4, foot=.6); tput('crates', x + 5.2, y + 2.2, None, 10, '門の荷', .7, foot=.4)
    # 焚き火の跡
    X, Y = x + 6.5, y + 3.6; patch_ground('ash', X, Y, .85, 'fur_dark', 9, .02, .1); [Z.put(f'pebble_{k % 4}', X + .8 * math.cos(k * .7), Y + .8 * math.sin(k * .7), scale=1.7, yaw=k * 40) for k in range(9)]; Z.proto('char', join([cyl(.05, .8, 7, mat='hair_dark').rot('y', 90).move(-.4, 0, .06).rot('z', 60 * k) for k in range(3)])); Z.put('char', X, Y, sink=-.01); log('trace', '夜番の焚き火の跡', X, Y, None, 3, '', 'c')
def wall_north():
    """北の低い土塀。一か所は崩れて砂に埋もれる"""
    for nm, pts, brk in (('wall_w', [(-26, 40), (-21, 45.5), (-12, 49.8), (NG[0] - 3.9, NG[1] + .1)], .52), ('wall_e', [(NG[0] + 3.9, NG[1] - .3), (14, 50.2), (22, 46), (27, 39.5)], .60)):
        c = smooth_line(pts, .4); t = np.gradient(c, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); n = np.c_[t[:, 1], -t[:, 0]]; g = hgt(c[:, 0], c[:, 1]); s = np.linspace(0, 1, len(c)); ker = np.ones(9) / 9; gs = np.convolve(np.pad(g, 4, 'edge'), ker, 'valid'); hh = 2.3 + .12 * np.sin(s * 40); dip = np.exp(-((s - brk) / .055) ** 2); hh = hh * (1 - .93 * dip) + .15 * dip * np.sin(s * 160); pr = [(-.55, -1.6, 0), (-.48, 0, 0), (-.40, 0, .85), (-.36, 0, 1), (-.20, .10, 1), (.20, .10, 1), (.36, 0, 1), (.40, 0, .85), (.48, 0, 0), (.55, -1.6, 0)]; x0, y0 = c[0]; z0 = float(gs[0]); G = np.stack([np.c_[c + n * u, gs + a + b * hh] for u, a, b in pr], 1) - [x0, y0, z0]; m = K.wobble(K.grid(G, mat='adobe', flip=False), .05, .8, 4); ar = m.P[m.F]; m = m + K.poly(G[0][:, [0, 2]], mat='adobe').warp(lambda P_: P_ * 0 + G[0][:len(P_)]) 
        for i in range(1, len(c) - 1, 3):
            if dip[i] < .02: m = m + K.crenel(.8, .42, .62, .3, .34, 'round', 'adobe').rot('z', deg(math.atan2(t[i, 1], t[i, 0]))).move(c[i, 0] - x0, c[i, 1] - y0, gs[i] + hh[i] + .02 - z0)
        Z.proto(nm, m, type='building'); Z.put(nm, x0, y0, z0); i = int(brk * len(c)); X, Y = c[i]; log('mid' if nm == 'wall_w' else 'trace', '北の土塀' if nm == 'wall_w' else '崩れて砂に埋もれた塀', X, Y, None, 6, '', 'c')
        for k in range(26): q = r.normal(0, 1.1, 2) + n[i] * r.uniform(.2, 1.4); Z.put(f'brick_{k % 2}', X + q[0], Y + q[1], rot=(r.uniform(-25, 25), r.uniform(-25, 25), r.uniform(0, 360)), sink=.0, scale=r.uniform(.8, 1.3))
        for k in (-1, 0, 1): drape(f'drift_{nm}_{k + 1}', K.grid(_drift(), mat='sand_pile').scale(1.5, 1.4, 1.3), *(c[i + k * 3] - n[i] * (.9 + .2 * k) * (1 if nm == 'wall_w' else -1)), deg(math.atan2(t[i, 1], t[i, 0])) + 10 * k, up=-.09, type=None)  # 縁まで地面に沿わせる
# ---- 植栽と細かな物 ----
def green():
    c = T_PALMS; k = 0
    for n, x, y in c: put(n, x, y, None, r.uniform(0, 360), '楼閣の椰子', 'mid' if k == 0 else 'small', 6, foot=.3); k += 1; Z.block(x, y, .5)
    m = 0
    for _ in range(900):
        if m >= 17: break
        x, y = r.uniform(-28, 28), r.uniform(-9, 50); s = float(TR.shore(x, y)); g = float(hgt(x, y)); n = str(r.choice(['palm_a', 'palm_b', 'palm_c', 'palm_c', 'olive', 'pome_tree'])); top = g + dict(palm_a=9.2, palm_b=7.6, palm_c=6.4, olive=3.5, pome_tree=3.2)[n]
        if s < 1.6 or lane_d(x, y) < 1.7 or (-5 < x < 10 and y < 1) or (y < 12 and 5.5 < deg(math.atan2(x - 3, y + 61)) < 14.5) or top > float(sight(x, y)) or any(hit((x, y, 0, *((1.25,) * 2 if 'palm' in n else (.7, .7))), q) for q in RECT) or not fits(x, y, g, .4) or (4.5 < s < 11 and y < 0) or any(math.hypot(x - a, y - b) < 2.6 for a, b in TREES): continue
        TREES.append((x, y)); put(n, x, y, None, r.uniform(0, 360), '椰子の木' if 'palm' in n else '庭の木', 'small', 5, foot=.3, scale=r.uniform(.9, 1.08)); m += 1; Z.block(x, y, .5)
    for q in RECT: Z.block(q[0], q[1], max(q[3], q[4]) * 1.05)
    dl = lambda x, y: np.min(np.hypot(x[:, None] - ALL[None, ::2, 0], y[:, None] - ALL[None, ::2, 1]), 1)
    Z.scatter([f'pebble_{k}' for k in range(4)], 700, (-32, -12, 32, 60), lambda x, y: .15 + .85 * np.exp(-(dl(x, y) - 1.3) ** 2), (.4, 1.4), shore=(1.5, 99)); Z.scatter(['tuft_a', 'bush'], 130, (-30, -8, 30, 58), lambda x, y: np.where(dl(x, y) > 1.5, .6, 0) * np.where((y < 1) & (np.abs(x) < 16), .15, 1), (.6, 1.2), shore=(3, 99), mind=.8); Z.scatter(['tuft_b', 'tuft_a'], 150, (-28, -13, 28, 40), lambda x, y: np.where((y > 0) | (np.abs(x) > 17), 1., .05), (.6, 1.2), shore=(1.2, 3.2), mind=.35)
TREES = []
def lamps():
    for L, off in ((MAIN, 1.45), (LA, 1.3), (LC, 1.2), (PROM, -1.6)):
        s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]; t = np.gradient(L, axis=0)
        for k, u in enumerate(np.arange(4, s[-1] - 5, 8.5)):
            i = int(np.searchsorted(s, u)); n = np.array([-t[i, 1], t[i, 0]]) / np.linalg.norm(t[i]) * (1 if k % 2 or L is PROM else -1); p = L[i] + n * off
            if any(hit((*p, 0, .2, .2), q) for q in RECT) or abs(p[0] - GATE[0]) < 6 and abs(p[1] - GATE[1]) < 5: continue
            put('lamp_post', *p, None, face(*-n), '道の灯り')
def town_strings():
    """家と家の間に張った小旗と灯りの綱"""
    k = 0
    for i, a in enumerate(HOUSES):
        for b in HOUSES[i + 1:]:
            D = math.hypot(a.x - b.x, a.y - b.y)
            if 6.5 < D < 10.5 and k < 7 and r.random() < .35 and a.y < 20:
                u = np.array([b.x - a.x, b.y - a.y]) / D; P0 = np.array([a.x + u[0] * a.d * .5, a.y + u[1] * a.d * .5, a.zf + 3.5]); P1 = np.array([b.x - u[0] * b.d * .5, b.y - u[1] * b.d * .5, b.zf + 3.5]); q = np.linspace(0, 1, 11)[:, None]
                if np.linalg.norm(P1 - P0) < 1.8: continue
                c = P0 + (P1 - P0) * q - np.c_[0 * q, 0 * q, .5 * np.sin(np.pi * q)]; Z.proto(f'string_{k}', P.buntings(c - P0, r)); Z.put(f'string_{k}', *P0[:2], P0[2]); log('small', '小旗と灯りの綱', *c[5][:2], c[5][2], 4); k += 1
def links():
    """隣り合う家の角どうしを低い塀でつなぎ、小さな庭と路地を作る。長い塀には木戸の口を開ける"""
    k = 0; done = []
    for i, a in enumerate(HOUSES):
        for b in HOUSES[i + 1:]:
            if k >= 16 or math.hypot(a.x - b.x, a.y - b.y) > 11: continue
            ca, cb = corners((a.x, a.y, a.yaw, a.w / 2 - .25, a.d / 2 - .25)), corners((b.x, b.y, b.yaw, b.w / 2 - .25, b.d / 2 - .25)); D = np.linalg.norm(ca[:, None] - cb[None], axis=-1); u, v = np.unravel_index(D.argmin(), D.shape); P0, P1 = ca[u], cb[v]; L = float(D[u, v])
            if not 1.3 < L < 6.: continue
            q = P0 + (P1 - P0) * np.linspace(0, 1, 16)[:, None]; yw = deg(math.atan2(*(P1 - P0)[::-1])); c = (P0 + P1) / 2
            if any(lane_d(*w) < 1.15 for w in q) or any(hit((*c, yw, max(L / 2 - .7, .1), .15), w) for w in RECT) or any(math.hypot(*(c - w)) < 2.5 for w in done) or any(math.hypot(tx - w[0], ty - w[1]) < .8 for tx, ty in TREES for w in q): continue
            g = hgt(q[:, 0], q[:, 1]); z0 = float(g.min()); hh = 1.75 + r.uniform(-.2, .35); top = [(L / 2, float(g[-1]) - z0 + hh)] + [(L / 2 - L * t, float(np.interp(1 - t, np.linspace(0, 1, 16), g)) - z0 + hh + .06 * math.sin(t * 9 + k)) for t in np.linspace(.08, .92, 9)] + [(-L / 2, float(g[0]) - z0 + hh)]; m = a_mat(a); gate = L > 2.6; zd = float(g[8]) - z0; w = K.wall(L, hh, .30, [dict(x=0, z=zd + .02, w=.95, h=1.55 if hh > 1.7 else 1.4, kind='arch')] if gate else [], m, top); w = w + K.extrude(np.array([[-L / 2, -1.4], [L / 2, -1.4], [L / 2, 0], [-L / 2, 0]]), .30, (), m).rot('x', 90).move(0, .15, 0); V, F_ = A.subdiv(w.P, w.F, lambda c_, e: (e ** 2).sum(-1) > .55 ** 2); w = Mesh(V, F_, names=[m], T=-.2 * np.exp(-np.clip(V[:, 2], 0, 9) / .4)); t = np.array(top); w = w + tube(np.c_[t[:, 0], 0 * t[:, 0], t[:, 1]], .19, 8, m, squash=.62)
            if gate: w = w + K.frame(.95, 1.55 if hh > 1.7 else 1.4, 'arch', .08, .10, 'wood').move(0, -.16, zd + .02) + H.door_leaf(.93, 1.5 if hh > 1.7 else 1.35, 'arch', str(r.choice(['copper', 'wood', 'wood_dark'])), 0).move(0, .05, zd + .02)
            n = f'garden_wall_{k}'; Z.proto(n, K.wobble(w, .02, 1.1, k), type='building', parts=[dict(name='door', type='door', pos=(0, 0, zd + .8), size=(.95, 1.55, .08), movable=dict(kind='door', axis_pos=(-.47, 0, zd), axis_dir=(0, 0, 1), angle_deg=90), interact=dict(pos=(0, -.8, zd + 1), action='open'))] if gate else ()); Z.put(n, *c, z0, yw); log('mid' if gate else 'small', '庭の木戸' if gate else '庭の塀', *c, z0 + 1, 4); done.append(c); k += 1
    print('塀', k)
def a_mat(b): return b.wall if hasattr(b, 'wall') else 'adobe'
def shades():
    """路地の上に張る日よけ布: 道の両側の杭か軒から"""
    k = 0
    for L, i in ((LA, 9), (LA, 27), (MAIN, 30), (MAIN, 44), (LB, 9), (LC, 14), (LD, 10), (LD, 24)):
        p = L[i]; d = L[i + 1] - L[i - 1]; yw = deg(math.atan2(d[1], d[0])); c = [world(*p, yw, u, v) for u in (-1.5, 1.5) for v in (-1.35, 1.35)]
        if any(hit((*p, yw, 1.6, 1.45), w) for w in RECT) or float(hgt(*p)) + 3.3 > float(sight(*p)): continue
        zz = float(max(hgt(*w) for w in c)) + 2.75; m = ['cloth_saffron', 'cloth_rose', 'cloth_teal', 'cloth_cream', 'cloth_stripe', 'cloth_violet'][k % 6]; u = np.linspace(-1, 1, 15); U, V_ = np.meshgrid(u, u, indexing='ij'); S = np.stack([U * 1.5 * (1 - .07 * (1 - V_ ** 2)), V_ * 1.35 * (1 - .07 * (1 - U ** 2)), .22 * U * V_ - .34 * (1 - U ** 2) * (1 - V_ ** 2) + .025 * np.sin(U * 9 + V_ * 5)], -1); o = [K.grid(S, mat=m), K.grid(S - [0, 0, .014], mat=m, flip=True)]
        for a_, w in zip([(-1, -1), (-1, 1), (1, -1), (1, 1)], c): h = float(hgt(*w)) - zz; e = np.array([a_[0] * 1.5, a_[1] * 1.35, .22 * a_[0] * a_[1]]); o += [tube([e * [1.04, 1.04, 0] + [0, 0, h - .5], e * [1.04, 1.04, 1] + [0, 0, .14]], .045, 7, 'wood')]
        for s_, e_ in ((0, 1), (1, 3), (3, 2), (2, 0)):
            idx = {0: (0, 0), 1: (0, 14), 2: (14, 0), 3: (14, 14)}; A0, B0 = np.array(idx[s_]), np.array(idx[e_]); line = np.array([S[tuple((A0 + (B0 - A0) * t / 14).astype(int))] for t in range(15)]); o.append(tube(line, .012, 4, 'rope'))
        o.append(K.lantern(.36, 'gold').move(0, 0, -.34 - .40)); Z.proto(f'shade_{k}', join(o), type='prop', parts=[dict(name='lamp', type='lamp', pos=(0, 0, -.55), size=(.2, .36, .2), interact=dict(pos=(0, 0, -.6), action='light'))]); Z.put(f'shade_{k}', *p, zz, yw); log('mid', '路地の日よけ', *p, zz - 1, 4); k += 1
    print('日よけ', k)
def quota():
    need = dict(landmark=1, mid=7, small=24, trace=6, story=2)
    for zn in 'abc':
        for kd, n in need.items():
            q = [l for l in LOG if l['zone'] == zn and l['kind'] == kd]; by = {}
            for l in q: by.setdefault(l['name'], []).append(l)
            pick = []
            while len(pick) < n and any(by.values()):  # 種類を散らして拾う
                for v in by.values():
                    if v and len(pick) < n: pick.append(v.pop(0))
            for i, l in enumerate(pick): Z.mark(kd, f"{zn}/{l['name']}" + (f' {i}' if sum(p['name'] == l['name'] for p in pick) > 1 else ''), l['x'], l['y'], l['z'], l['r'], l['note'])
            print(zn, kd, len(pick), '/', len(q), '種類', len(by))
if __name__ != '__main__': raise SystemExit
FAN, ZG, CSIT = ground_work(); FORE = smooth_line([(FAN.x, FAN.y + FAN.back + .12), (GATE[0] - .1, -6.2), (GATE[0] + .08, GATE[1] - 1.26)]); proto_all(); zf, sc, tb = put_tower(); zg = put_gate(); zb, bb = put_bath(); put_north(); yard(); st = market(); town(); dress(); NP = pave(); waterfront(zg); tower_life(zf, sc, tb); back(zb, bb); lamps(); town_strings(); shades()
for b in HOUSES: log('mid', {'badgir': '風の塔の家', 'dome': '丸屋根の家', 'vault': '蒲鉾屋根の家', 'domes': '双子屋根の家', 'tall': '塔の家', 'bay': '張り出し窓の家', 'dome2': '二階の丸屋根の家'}.get(b.kind, '段の家'), b.x, b.y, b.zf + 2.5, 7)
def traces():
    """実際に作った傷みの位置を記録する（小区画ごとに種類を変えて2つ＋風下の吹きだまり）"""
    for zn in 'abc':
        seen = set(); H_ = sorted([b for b in HOUSES if zone(b.x, b.y) == zn], key=lambda b: b.y)
        for b in H_:
            for nm, u, v, z in b.tr:
                X, Y = world(b.x, b.y, b.yaw, u, v)
                if nm in seen or len(seen) >= 3 or z + b.zf < float(hgt(X, Y)) + .3 or any(hit((X, Y, 0, .3, .3), q) for q in RECT if abs(q[0] - b.x) > .01): continue
                seen.add(nm); log('trace', nm, X, Y, b.zf + z, 3, '', zn)
        for b in H_[:1]:
            nm = max((((sx * math.cos(rad(b.yaw)) - sy * math.sin(rad(b.yaw))) * -.94 + (sx * math.sin(rad(b.yaw)) + sy * math.cos(rad(b.yaw))) * -.34, sx, sy) for sx, sy in ((1, 0), (-1, 0), (0, 1), (0, -1)))); X, Y = world(b.x, b.y, b.yaw, nm[1] * (b.w / 2 + .3), nm[2] * (b.d / 2 + .3)); log('trace', '壁の風下に寄せた吹きだまり', X, Y, None, 4, '', zn)
traces()
def near(x, y): k = int(np.argmin(np.hypot(ALL[:, 0] - x, ALL[:, 1] - y))); return ALL[k]
def paths():
    """踏み道の網: 道・市の店先・井戸・戸口・門・石段・桟橋をつなぐ。風紋はここで消える"""
    for L, w in ((MAIN, 2.6), (LA, 2.2), (LB, 2.0), (LC, 2.0), (PROM[int(len(PROM) * .30) + 1:], 2.8), (LD, 1.8)): Z.path(L[::5], w=w, s_=1., tracks='many')
    Z.path(FORE[::3], w=3.6, s_=1., tracks='many', fade=False); Z.path([(FAN.x - 3.2, FAN.y + FAN.back + .9), (FAN.x, FAN.y + FAN.back + 1.2), (FAN.x + 3.2, FAN.y + FAN.back + .9)], w=2.4, s_=.9, tracks='many')
    for sg in (-1, 1): q = PROM[PROM[:, 0] < 0] if sg < 0 else PROM[PROM[:, 0] > 5]; e = q[-1] if sg < 0 else q[0]; Z.path([(FAN.x + sg * 2.6, FAN.y + FAN.back + .8), tuple(e)], w=2.4, s_=.9, tracks='many', fade=False)
    F2 = contour(7.0, -150, -30, n=60); [Z.path(q[::4], w=w, s_=.95, tracks='many') for q, w in ((F2[F2[:, 0] < GATE[0] - 4.5], 2.4), (F2[F2[:, 0] > GATE[0] + 5], 3.2)) if len(q) > 8]  # 店先
    def door(x, y, yaw, u, v, w=1.1, s_=.85): a = world(x, y, yaw, u, v + .3); b = world(x, y, yaw, u, v - 1.1); Z.path([a, b, tuple(near(*b))], w=w, s_=s_, tracks='foot', fade=False)
    for b in HOUSES: door(b.x, b.y, b.yaw, b.u, -b.d / 2)
    for x, y, yaw, z, g in st: a, c = world(x, y, yaw, 0, .3), world(x, y, yaw, 0, -2.2); Z.path([a, c] + ([] if x < GATE[0] else [tuple(PROM[int(np.argmin(np.hypot(*(PROM - c).T)))])]), w=2.2, s_=.85, fade=False)
    door(*TOWER, 0, 1.2, -5.6, 1.8); door(*BATH, 38, 0, -5.4, 2.2); door(*YARD, 0, 1.6, -3.7, 1.6); a = np.linspace(0, 2 * np.pi, 13); Z.path(np.c_[WELL[0] + 2.1 * np.cos(a), WELL[1] + 2.1 * np.sin(a)], w=3.0, s_=1., tracks='many', fade=False); Z.path([(SUN[0], SUN[1] - 1.9), (SUN[0] - 2.4, SUN[1] - .6), (FAN.x + .6, -6.)], w=1.2, s_=.7, tracks='foot'); Z.path([(NG[0] - 3.6, NG[1] - 3.2), (NG[0], NG[1] - 2.6), (NG[0] + 3.4, NG[1] - 2.8)], w=2.4, s_=.8, tracks='many')
    x, y = YARD; Z.path([(x + 1.6, y - 3.4), (x + 1.4, y - 2.2), (x - 1.2, y - 2.2)], w=2.4, s_=.9, tracks='many', fade=False); Z.path(np.c_[x + 2.3 * np.cos(a), y + 2.0 * np.sin(a)], w=1.8, s_=.8, fade=False)
    for p in PIERS + [contour(2.0, -40, -40, n=1)[0]]: Z.path([tuple(p), tuple(PROM[int(np.argmin(np.hypot(*(PROM - p).T)))])], w=1.5, s_=.8, tracks='many', fade=False)
paths()
def back_yard():
    """町の北西の裏: 壁ぎわに、立てかけた梯子・薪・干した布・壺を1か所にまとめる"""
    C = sorted([b for b in HOUSES if b.x < -8 and b.y > 33], key=lambda b: b.x - b.y)
    for b in C[:3]:
        for sd, a in sorted((((0, 1), 0), ((-1, 0), 90), ((1, 0), -90)), key=lambda q: -(np.array([math.cos(rad(b.yaw)) * q[0][0] - math.sin(rad(b.yaw)) * q[0][1], math.sin(rad(b.yaw)) * q[0][0] + math.cos(rad(b.yaw)) * q[0][1]]) @ [-.6, .8])):
            h = b.d / 2 if sd[0] == 0 else b.w / 2; L = b.w if sd[0] == 0 else b.d; W_ = lambda u, v: world(b.x, b.y, b.yaw, sd[1] * u + sd[0] * (h + v), sd[0] * u + sd[1] * (h + v)) if sd[0] == 0 else world(b.x, b.y, b.yaw, sd[0] * (h + v), u)
            if any(any(hit((*W_(u, 1.2), 0, .5, .5), q) for q in RECT) for u in (-1, 0, 1)): continue
            yw = b.yaw + (180 if sd[0] == 0 else 90 * sd[0]); X, Y = W_(L * .28, .75); Z.put('ladder', X, Y, None, rot=(-13, 0, yw), scale=1.02); log('small', '裏の梯子', X, Y, None, 4); X, Y = W_(-L * .22, .08); Z.put('firewood', X, Y, yaw=yw, sink=.08); log('small', '裏に積んだ薪', X, Y, None, 4); X, Y = W_(-.3, 2.5); put('laundry_a', X, Y, None, yw, '裏の物干し', R=5); put('jars_2', *W_(L * .05, .55), None, 40, '裏の壺', foot=.3); put('basket_a', *W_(.4, 1.9), None, 0, None); Z.path([W_(-1.6, 1.4), W_(1.8, 1.4), tuple(near(*W_(1.8, 1.4)))], w=1.6, s_=.7, tracks='foot'); return
back_yard()
green(); links(); quota(); s = Z.save() if 'dry' not in sys.argv else {}; print('敷石', NP + sum(NY), '人と動物', sum(len(Z.place[n]) for n, p in Z.protos.items() if p['type'] == 'character'))

if 'map' in sys.argv:
    from PIL import Image, ImageDraw
    from core.paths import cache
    S = 14; im = Image.new('RGB', (76 * S, 86 * S), (222, 190, 150)); d = ImageDraw.Draw(im); w = lambda p: ((p[0] + 38) * S, (66 - p[1]) * S); gx, gy = np.meshgrid(np.arange(-38, 38, .5), np.arange(-20, 66, .5)); wt = TR.shore(gx, gy) < 0; [d.rectangle([w((a, b))[0], w((a, b))[1] - S / 2, w((a, b))[0] + S / 2, w((a, b))[1]], fill=(120, 180, 200)) for a, b in zip(gx[wt], gy[wt])]
    for L in LANES: d.line([w(p) for p in L], fill=(170, 130, 100), width=int(2 * S))
    for q in RECT: c = corners(q); d.polygon([w(c[i]) for i in (0, 1, 3, 2)], fill=(235, 215, 190), outline=(90, 50, 40)); f0 = world(*q[:3], 0, -q[4]); d.ellipse([w(f0)[0] - 4, w(f0)[1] - 4, w(f0)[0] + 4, w(f0)[1] + 4], fill=(200, 40, 40))
    for i, b in enumerate(HOUSES): d.text(w((b.x, b.y)), f'{i}{b.kind}', fill=(20, 20, 60))
    for l in LOG: d.ellipse([w((l['x'], l['y']))[0] - 2, w((l['x'], l['y']))[1] - 2, w((l['x'], l['y']))[0] + 2, w((l['x'], l['y']))[1] + 2], fill=dict(landmark=(255, 0, 0), mid=(0, 120, 255), small=(0, 140, 60), trace=(120, 0, 120), story=(255, 140, 0))[l['kind']])
    im.save(cache('zv', 'z1_town_map.png'))

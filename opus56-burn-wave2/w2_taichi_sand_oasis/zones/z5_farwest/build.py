"""区画5「左奥の砂丘の海」: a=オアシスの小村 / b=砂に埋もれた神殿の跡 / c=稜線の要塞・見張り塔の列・隊商・離れオアシス。
 置き場所は全て規則で選ぶ: 方位と距離で候補を投げ、全景から地形に隠れない高さ need(x,y)・斜度・間隔で採る。SEED を変えると別の谷になる"""
import numpy as np, math, sys
import core.kit as K, core.folk as F
from core import terrain as TR
from core.zone import Zone, tint
from core.kit import Mesh, join, box, lathe, tube, cyl
from zones.z5_farwest import props
from zones.z5_farwest.parts import *
SEED = 5; Z = Zone('z5_farwest', seed=SEED); H = Z.T.height; g = np.random.default_rng(SEED); CAM = np.array([3., -61., 9.6]); QN = {}
props.register(Z, g)
# ---- 見える所を探す道具 ----
def polar(x, y): dx, dy = np.asarray(x) - CAM[0], np.asarray(y) - CAM[1]; return np.degrees(np.arctan2(dx, dy)), np.hypot(dx, dy)
def need(x, y, n=260):
    """全景カメラから見えるために地面から何 m 要るか（0=地面そのものが見える）"""
    x, y = np.atleast_1d(np.asarray(x, float)), np.atleast_1d(np.asarray(y, float)); n = n if x.size < 2500 else 170; t = np.linspace(.02, .992, n); d = np.hypot(x - CAM[0], y - CAM[1]); X, Y = CAM[0] + (x[:, None] - CAM[0]) * t, CAM[1] + (y[:, None] - CAM[1]) * t; e = ((H(X, Y) - CAM[2]) / (d[:, None] * t)).max(1); return np.maximum(e * d + CAM[2] - H(x, y), 0)
def slope(x, y, e=3.): return Z.T.slope_deg(np.asarray(x, float), np.asarray(y, float), e)
def relief(x, y, r):
    a = np.linspace(0, 2 * PI, 13)[:-1]; q = np.concatenate([H(np.asarray(x)[:, None] + r * k * np.cos(a), np.asarray(y)[:, None] + r * k * np.sin(a)) for k in (.5, 1.)], 1); return q.max(1) - q.min(1)
def throw(n, az, d): u = g.uniform(d[0] ** 2, d[1] ** 2, n) ** .5; return TR.bearing(g.uniform(*az, n), u)
def clear(x, y, m):
    """既に置いた木・柵・建物から m 以上はなれているか"""
    o = np.array(Z.occ); return np.array([(np.hypot(o[:, 0] - a, o[:, 1] - b) > np.minimum(o[:, 2], 9) + m).all() for a, b in zip(x, y)])
def greedy(x, y, score, n, mind, occ=()):
    """点数の高い順に、間隔 mind を守って n 個採る"""
    P = []; 
    for i in np.argsort(-np.asarray(score)):
        if not np.isfinite(score[i]): break
        if all(math.hypot(x[i] - a, y[i] - b) > mind for a, b in P) and all(math.hypot(x[i] - a, y[i] - b) > r for a, b, r in occ): P.append((float(x[i]), float(y[i])))
        if len(P) >= n: break
    return P
def yaw_down(x, y, mix=150., lim=45.):
    """斜面の下手を向きつつ、朝日の入る東南寄りにおさめる"""
    N = Z.T.normal(np.array([x]), np.array([y]), 4.)[0]; a = math.degrees(math.atan2(N[0], N[1])) % 360; k = min(1, math.hypot(N[0], N[1]) / .12); d = ((a - mix + 180) % 360 - 180) * k; return 180 - (mix + np.clip(d, -lim, lim))
head = lambda dx, dy: math.degrees(math.atan2(dx, -dy))  # -y 向きの原型を進む向きへ
FLAT = ('carpet_tea', 'mat_date', 'board', 'plot_a', 'plot_b', 'plot_c')
def lie(x, y, yaw):
    """平たい物を地面の傾きに沿わせる回転"""
    N = Z.T.normal(np.array([x]), np.array([y]), 1.)[0]; c, s = math.cos(math.radians(yaw)), math.sin(math.radians(yaw)); a, b = N[0] * c + N[1] * s, -N[0] * s + N[1] * c; return (math.degrees(-math.asin(b)), math.degrees(math.atan2(a, N[2])), yaw)
QUAD = ('camel_w1', 'camel_w2', 'camel_w3', 'camel_st', 'camel_sit', 'camel_dr', 'goat_a', 'goat_b', 'sheep_a', 'sheep_b', 'sheep_c', 'donkey'); FT = {}; GND = []; HZ = {}; put0 = Z.put
def feet(name):
    """獣の足裏（4か所の中心と底の高さ、原型の座標）"""
    if name not in FT: P = Z.protos[name]['mesh'].P; P = P[P[:, 2] < P[:, 2].min() + .07]; c = (P[:, :2].min(0) + P[:, :2].max(0)) / 2; k = (P[:, 0] > c[0]) * 2 + (P[:, 1] > c[1]); FT[name] = np.array([[*P[k == j][:, :2].mean(0), P[k == j][:, 2].min()] for j in range(4) if (k == j).any()])
    return FT[name]
def plant(name, x, y, yaw, scale=1.):
    """四つ足を地面の面に合わせて傾け、足裏が浮かない高さを返す。戻り値 (回転, z, 足裏のすきまの幅, 横の傾き)"""
    f = feet(name) * scale; c, q = math.cos(math.radians(yaw)), math.sin(math.radians(yaw)); X, Y = x + f[:, 0] * c - f[:, 1] * q, y + f[:, 0] * q + f[:, 1] * c; k = np.linalg.lstsq(np.c_[np.ones(len(f)), f[:, :2]], H(X, Y) - f[:, 2], rcond=None)[0]; n = np.array([-k[1], -k[2], 1.]); n /= np.linalg.norm(n); rot = (math.degrees(-math.asin(n[1])), math.degrees(math.atan2(n[0], n[2])), yaw)
    W = f @ Z._R(rot).T; e = W[:, 2] - H(x + W[:, 0], y + W[:, 1]); return rot, -float(e.max()) + .01, float(np.ptp(e)), abs(rot[1])
def zput(name, x, y, z=None, yaw=0., scale=1., rot=None, **k):
    """地面に置く物を覚えておき、後から地面が変わったら settle() で据え直す"""
    on = z is None
    if on and name in QUAD and rot is None:
        if plant(name, x, y, yaw, scale)[3] > 6: yaw += min(np.linspace(-20, 20, 9) if '_w' in name else np.linspace(-90, 90, 25), key=lambda o: (lambda q: q[3] + .7 * abs(q[0][0]) + .06 * abs(o))(plant(name, x, y, yaw + o, scale))) # 横に傾く時は向きを変えて立つ
        rot, z, _, _ = plant(name, x, y, yaw, scale); k.pop('sink', None); k.pop('foot', None)
    elif on and name[:2] == 'p_' and not k.get('foot'): k['foot'] = .2
    r = put0(name, x, y, z, yaw, scale, rot, **k)
    if on: GND.append((name, len(Z.place[name]) - 1, float(H(x, y))))
    return r
Z.put = zput
def settle():
    """置いた後に盛り・ならしで動いた地面へ、小物・人・獣を据え直す。柱や塔は砂に埋もれるのは許し、浮く時だけ下げる"""
    at = {q['id']: i for i, q in enumerate(Z.sems)}; sid = {(n, i): (at[d], m) for n, i, d, m in Z.struct}; c = 0
    for n, i, h0 in GND:
        t = Z.place[n][i]; d = float(H(t[0], t[1])) - h0
        if abs(d) < .01 or (d > 0 and n.startswith(('col', 'stower', 'mill', 'spire', 'granary', 'rubble', 'rock', 'pylon', 'white', 'watch', 'sphere', 'b_', 'c_', 'palm', 'fig'))): continue
        if n in QUAD: rot, z, _, _ = plant(n, t[0], t[1], math.degrees(t[5]), t[6]); d = z - t[2]; t = (*t[:2], z, *[math.radians(q) for q in rot], *t[6:])
        else: t = (*t[:2], t[2] + d, *t[3:])
        Z.place[n][i] = t; c += 1
        if (n, i) in sid:
            j, m = sid[(n, i)]
            for q in Z.sems[j:j + m + 1]:
                for v in (q['position'], (q.get('collision') or {}).get('center'), (q.get('movable') or {}).get('axis_pos'), (q.get('interact') or {}).get('pos')):
                    if v: v[2] = round(v[2] + d, 3)
    print('据え直し', c, '/', len(GND))
def level(x, y, w, d, yaw, fade=4.):
    """天幕や野営の床になる所を平らにならす。戻り値 元の高低差"""
    u, v = [q.ravel() for q in np.meshgrid(np.linspace(-w / 2, w / 2, 9), np.linspace(-d / 2, d / 2, 9))]; h = H(*Fr(x, y, yaw)(u, v)); Z.cut(x, y, w, d, float(h.mean()), yaw, fade=fade, level=True); return float(np.ptp(h))
def put(sub, name, x, y, mark=None, kind='small', r=3., note='', block=None, dz=.6, **k):
    if props.IT.get(name) and 'interact' not in k: k['interact'] = props.IT[name]
    if name in FLAT[:3] and k.get('z') is None: level(x, y, 3., 2.6, k.get('yaw', 0), 1.6); k['sink'] = -.012 # 敷物の下は平らにならす
    elif name in FLAT and k.get('z') is None and 'rot' not in k: k['rot'] = lie(x, y, k.get('yaw', 0)); k['sink'] = -.05
    if name == 'hay' and k.get('z') is None: k['foot'] = 1.1
    z = Z.put(name, x, y, **k); 
    if mark: n = QN.get((sub, mark), 0); QN[(sub, mark)] = n + 1; Z.mark(kind, f"{sub}/{mark}{'' if n == 0 else n + 1}", x, y, z=z + dz, r=r, note=note)
    if block: Z.block(x, y, block)
    return z
class Fr:
    """局所の枠: u=右, v=奥（正面は -v）"""
    def __init__(s, x, y, yaw): s.x, s.y, s.yaw, s.c, s.s = x, y, yaw, math.cos(math.radians(yaw)), math.sin(math.radians(yaw))
    def __call__(s, u, v): return s.x + u * s.c - v * s.s, s.y + u * s.s + v * s.c
    def inv(s, X, Y): dx, dy = X - s.x, Y - s.y; return dx * s.c + dy * s.s, -dx * s.s + dy * s.c
def dune(sub, x, y, rx, ry, yaw, h, mark=None, note='', slab=None):
    """風下（西南西）へ伸びる吹きだまり。砂の面そのものを盛る。slab=高さ なら、砂で満たした石の床（その高さ）の上に盛る"""
    if slab is None: Z.heap(x, y, rx * 1.15, ry * 1.25, h, yaw)
    else: Z.cut(x, y, max(.3, (rx - ry) * 1.2), .3, slab + h, yaw, fade=ry, level=True)
    if mark: Z.mark('trace', f'{sub}/{mark}', x, y, r=max(rx, ry) * 1.3, note=note)
ROADS = []  # 踏み道は最後にまとめて地面へ書く（高さは変わらないので順番は問わない）
def road(pts, w=1.4, s_=1., tracks=None, lanes=1, clear=True):
    p = np.asarray(pts, float); ROADS.append(dict(pts=p, w=w, s_=s_, tracks=tracks, lanes=lanes))
    if clear:
        d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
        for q in np.arange(0, d[-1] + .1, 2.4): Z.block(float(np.interp(q, d, p[:, 0])), float(np.interp(q, d, p[:, 1])), w * .5 + .25)
def trail(sub, pts, mark=None, name='foot', note='', w=None, s_=.85, lanes=1):
    """1列の足跡。foot=人、camel=らくだ、cart=轍"""
    road(pts, w or dict(foot=1.2, camel=1.8, cart=2.2, many=3.)[name], max(s_, .9) if name == 'cart' else s_, name, lanes); p = np.asarray(pts)[len(pts) // 2]
    if mark: Z.mark('trace', f'{sub}/{mark}', *p, r=3.5, note=note)
def kerb(pts, w, dens=.7):
    """道ばたに寄せた石の列（実物の小石）。所々とぎれ、大きさも間もそろわない"""
    p = np.asarray(pts, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; q = np.random.default_rng(int(abs(p[0, 0]) * 10)); P = lambda t: np.array([np.interp(t, d, p[:, 0]), np.interp(t, d, p[:, 1])])
    for sd in (-1, 1):
        t = 1.5
        while t < d[-1] - 1.5:
            t += q.uniform(.7, 1.9); a, b = P(t - .5), P(t + .5); l = np.hypot(*(b - a)) + 1e-9; X, Y = P(t) + sd * (w * .5 + .1 + q.normal(0, .14)) * np.array([-(b - a)[1], (b - a)[0]]) / l
            if q.random() > dens * (.55 + .45 * math.sin(t * .35 + sd)) + .12 or slope(X, Y) > 24 or any(math.hypot(X - u, Y - v) < 6. and -6.6 < Fr(u, v, yy).inv(X, Y)[0] < 6.9 and -8.4 < Fr(u, v, yy).inv(X, Y)[1] < 6.5 for u, v, yy in HS): continue
            if min(np.hypot(*(r_['pts'] - [X, Y]).T).min() - r_['w'] * .5 for r_ in ROADS if r_['w'] < 5) < -.3: continue # 交わる道をふさがない
            j = int(q.choice(3, p=[.45, .43, .12])); Z.put(f'rock_{j}', float(X), float(Y), sink=.08, yaw=q.uniform(0, 360), scale=q.uniform(.6, 1.15) * (.5 if j == 2 else 1), tint=tint(q.uniform(-.02, .12), 1.2, 60))
def yard(x, y, r, s_=.85, tracks='many'):
    """人の集まる所の踏み固め"""
    a = g.uniform(0, PI); c, q = math.cos(a) * r * .55, math.sin(a) * r * .55; ROADS.append(dict(pts=np.array([(x - c, y - q), (x + q * .12, y - c * .12), (x + c, y + q)]), w=r * 1.5, s_=s_, tracks=tracks, lanes=1, fade=False))
def network(c, rad, dst, srcs, walls, cell=1.5):
    """踏み道の網: 斜面と建物を避ける最短路を1本ずつ引き、先に出来た道へ合流させる。walls=[(x,y,半径)] と [(枠, u0,u1,v0,v1)]"""
    from skimage.graph import MCP_Geometric
    n = int(2 * rad / cell); ax = (np.arange(n) - n / 2) * cell; X, Y = np.meshgrid(c[0] + ax, c[1] + ax, indexing='ij'); C = 1 + (slope(X.ravel(), Y.ravel(), 2.).reshape(X.shape) / 9.) ** 2
    for q in walls:
        if len(q) == 3: C[np.hypot(X - q[0], Y - q[1]) < q[2]] = 400
        else: u, v = q[0].inv(X, Y); C[(u > q[1]) & (u < q[2]) & (v > q[3]) & (v < q[4])] = 400
    ij = lambda p: tuple(np.clip(np.round((np.asarray(p[:2]) - c) / cell + n / 2).astype(int), 0, n - 1)); net = [ij(d) for d in dst]; out = []
    for k, p in enumerate(srcs):
        a = ij(p); m = MCP_Geometric(C); cost, _ = m.find_costs([a]); b = min(net, key=lambda q: cost[q]); q = np.array(m.traceback(b)); C[q[:, 0], q[:, 1]] = np.maximum(C[q[:, 0], q[:, 1]] * .4, .3); net += [tuple(t) for t in q]
        if len(q) < 4: continue
        P = np.c_[c[0] + ax[q[:, 0]], c[1] + ax[q[:, 1]]]; P[0] = p[:2]; e = np.pad(P, ((3, 3), (0, 0)), 'edge'); S = np.stack([np.convolve(e[:, j], np.ones(7) / 7, 'valid') for j in (0, 1)], 1); S[0] = P[0]; out.append(S[np.unique(np.r_[np.arange(0, len(S), 3), len(S) - 1])])
    return out
HW = (-6.3, 6.6, -7.8, 6.2)  # 家の囲いの外形（局所）
def wander(a, b, n=30, amp=3., seed=0): r = np.random.default_rng(seed); t = np.linspace(0, 1, n); d = np.array(b) - a; m = np.array([-d[1], d[0]]) / (np.hypot(*d) + 1e-9); w = amp * (np.sin(t * PI * 1.0) * r.uniform(-1, 1) + .5 * np.sin(t * PI * 2.6 + r.uniform(0, 6)) * np.sin(t * PI)); return np.asarray(a) + t[:, None] * d + w[:, None] * m
# ==== 家などの原型（村・要塞・離れオアシスで共用）====
HM = []
for k, (mt, kd) in enumerate((('adobe', 0), ('adobe_pale', 1), ('plaster', 0), ('adobe', 2), ('adobe_dark', 3), ('plaster_rose', 1), ('adobe_pale', 2))): m, pt = house(100 + SEED * 10 + k, mt, kd); Z.proto(f'house_{k}', m, 'house', pt); HM.append(f'house_{k}')
for k, (h, r) in enumerate(((16.5, 5.2), (13., 4.4), (10.5, 3.7))): m, pt = granary(7 + k, h, r, ['plaster', 'plaster_rose', 'plaster_saffron'][k]); Z.proto(f'granary_{k}', m, 'building', pt, coll='cylinder')
def dressing(sub, h, yaw, x, y, rich=1.):
    """家のまわりの暮らしの物（規則: 戸口の壺、壁ぞいの道具、門の外の荷、軒先の灯り）"""
    f = Fr(x, y, yaw); zf = QN.get(('z', h)); L = [('pot_a', -1.6, -.9, '水がめ'), ('basket_fruit', 1.7, -1., '果物の籠'), ('pots', -3., -1.3, '壺の群れ'), ('jarstand', 3.2, -1.6, '壺の棚'), ('basket_date', .6, -2.6, 'なつめの籠'), ('bench', -2.4, -2.3, '長椅子'), ('sacks', 2.6, -2.7, '麦の袋'), ('rugs', -.2, -3.4, '干した敷物'), ('firewood', -3.3, -3.1, '薪の束'), ('quern', 1.2, -3.4, '石うす'), ('tools', -4., .1, '農具'), ('lamp_gnd', .9, -.6, '戸口の灯籠'), ('chest', 3.6, -.4, '木箱'), ('pot_b', 2.2, -.5, '青い壺')]; i = g.permutation(len(L))[:int(5 * rich + 2)]
    for j in i: n, u, v, nm = L[j]; X, Y = f(u + g.uniform(-.2, .2), v - .1); put(sub, n, X, Y, nm if QN.get((sub, nm), 0) < 2 else None, z=zf + .05, yaw=yaw + g.uniform(-14, 14), r=2.6)
def hut(sub, k, x, y, yaw, sc=1., rich=1., mark=None, note=''):
    """家を斜面に据える。床は足もとの中ほどの高さ、基礎と石段が下手を受ける"""
    a = np.linspace(0, 2 * PI, 9)[:-1]; z = float(np.median(H(x + 4.6 * np.cos(a), y + 4.6 * np.sin(a)))) + .1; QN[('z', HM[k])] = z; put(sub, HM[k], x, y, mark, 'mid', 13, note, block=8.5 * sc, dz=2., z=z, yaw=yaw, scale=sc, tint=tint(g.uniform(-.05, .04), 1.25, g.uniform(35, 80)))
    if rich > 0: dressing(sub, HM[k], yaw, x, y, rich)
    return z
PD_ = {}
def dig(x, y, r, seed): PD_[seed] = (*pond(Z, x, y, r, seed), x, y); return PD_[seed][1:3]
def oasis(sub, x, y, r, seed, palms, mark, kind='mid', note='', far=True, rp=2.2, trees=('palm_n0', 'palm_n1', 'palm_n2', 'palm_n0', 'palm_n1')):
    """泉: 地面を彫った皿に水を張る。湿りと塩の輪・葦・石・椰子の輪・水場へ向かうらくだの足跡。戻り値 水位と岸の半径関数"""
    if seed not in PD_: dig(x, y, r, seed)
    w, zw, rho, edge, _, _ = PD_[seed]; n = f'{sub}_pool{seed}'; Z.proto(n, w, 'water'); Z.put(n, x, y, z=zw, interact=dict(pos=(0, -r, .4), action='splash')); Z.wet(edge[::3], band=max(2.9, .40 * r), salt=1.); Z.mark(kind, f'{sub}/{mark}', x, y, z=zw + 1, r=r * 2.2, note=note); Z.block(x, y, float(rho(np.linspace(0, 6.28, 60)).max()) + .6); q = np.random.default_rng(seed)
    for a in q.uniform(0, 6.28, int(r * 7)):
        if math.sin(a * 2 + seed) > -.25: X, Y = [c + rho(a) * q.uniform(.86, 1.03) * f(a) for c, f in ((x, math.cos), (y, math.sin))]; Z.put(str(q.choice(['reed_a', 'reed_a', 'reed_b'])), X, Y, z=max(float(H(X, Y)), zw - .30) - .03, yaw=q.uniform(0, 360), scale=q.uniform(.7, 1.25), tint=tint(q.uniform(-.06, .06), 1.3, 110))
    for a in np.arange(0, 6.28, .8 / r): 
        if q.random() < .42 and math.sin(a * 3 + seed * 2) > -.4: R = rho(a) * q.uniform(.98, 1.12); Z.put(f'rock_{q.choice([0, 1, 1, 2], p=[.4, .3, .2, .1])}', x + R * math.cos(a), y + R * math.sin(a), sink=.10, yaw=q.uniform(0, 360), scale=q.uniform(.6, 1.2), tint=tint(q.uniform(-.05, .08), 1.2, 60))
    for k in range(3): # 水場へ向かう足跡: 遠くから岸まで。岸の手前で消える
        a = q.uniform(0, 6.28) if k == 0 else a + q.uniform(1.5, 2.6); R = rho(a) + 1.0; ln = q.uniform(26, 48); a1 = a + q.uniform(-.35, .35); P = np.array([(x + (R + ln * u) * math.cos(a + (a1 - a) * u), y + (R + ln * u) * math.sin(a + (a1 - a) * u)) for u in np.linspace(0, 1, 9)]); P[1:-1] += q.normal(0, .5, (7, 2)); road(P[::-1], 2.7, 1., 'camel', 3, clear=True)
    pt = []; c = 0
    while len(pt) < palms and c < palms * 40:
        c += 1; a = q.uniform(0, 6.28); R = 1.6 + rho(a) * (1.10 + (rp - 1.10) * q.random() ** 1.5); X, Y = x + R * math.cos(a), y + R * math.sin(a)
        if all(math.hypot(X - u, Y - v) > 2.3 for u, v in pt) and Z.free(np.array([X]), np.array([Y]))[0]: pt.append((X, Y)); k = R / rho(a); Z.put(str(q.choice(trees)), X, Y, sink=.05, yaw=q.uniform(0, 360), scale=q.uniform(.75, 1.25), tint=tint(q.uniform(-.08, .05), 1.2, q.uniform(95, 130)))
    for X, Y in pt[::2]: Z.put(str(q.choice(['shrub_a', 'shrub_b', 'grass_a'])), X + q.uniform(-1.4, 1.4), Y + q.uniform(-1.4, 1.4), z=None, scale=q.uniform(.7, 1.3), yaw=q.uniform(0, 360), sink=-.02)
    for X, Y in pt: Z.block(X, Y, .7)
    return zw, rho
# ================= a: オアシスの小村 =================
x, y = throw(1500, (-24, -13), (385, 480)); z = H(x, y); s = -relief(x, y, 11) - .10 * z - (slope(x, y) > 9) * 9; i = int(np.argmax(s)); A = (float(x[i]), float(y[i])); print('村の池', A, polar(*A), 'z', z[i], '起伏', relief(x[i:i + 1], y[i:i + 1], 11))
RA = 9.; dig(*A, RA, 1); x, y = throw(9000, (-31, -9), (390, 590)); dA = np.hypot(x - A[0], y - A[1]); nd = need(x, y); sl = slope(x, y); zz = H(x, y)
# 尾根の上の穀物倉の群れ（目玉）: 池から 45〜120m、空に抜ける所
s = np.where((nd < .4) & (dA > 45) & (dA < 125) & (sl < 13), zz - .06 * dA - .5 * np.abs(sl - 4), -np.inf); G0 = greedy(x, y, s, 1, 9)[0]; print('倉', G0, polar(*G0), H(*G0))
s = np.where((sl < 17) & (nd < 6), -np.hypot(x - G0[0], y - G0[1]) + 1.2 * (nd < .5) * 6, -np.inf); GP = greedy(x, y, s, 7, 11.6)
for k, (X, Y) in enumerate(GP): j = [0, 1, 0, 2, 1, 2, 1][k]; put('a', f'granary_{j}', X, Y, '大きな丸い穀物倉の群れ' if k == 0 else None, 'landmark', 30, '尾根に並ぶ砲弾形の土の倉。白と紅の帯、草ぶきの笠、金の月', block=[7.6, 6.8, 6.][j], dz=7, foot=[4, 3.4, 3][j], yaw=yaw_down(X, Y) + g.uniform(-15, 15), scale=(1, 1, g.uniform(.92, 1.1)), tint=tint(g.uniform(-.03, .04), 1.3, g.uniform(40, 70)))
# 白い鳩の塔: 倉から離れた尾根の肩
m, pt = white_tower(3); Z.proto('white_tower', m, 'tower', pt, coll='cylinder'); s = np.where((nd < 1.) & (sl < 12) & (np.hypot(x - G0[0], y - G0[1]) > 30) & (dA < 170) & (np.abs(polar(x, y)[0] + 14.4) < 1.6), zz * .6 - .05 * dA, -np.inf); W0 = greedy(x, y, s, 1, 9)[0]; put('a', 'white_tower', *W0, '白い鳩の塔', 'mid', 20, '巣穴の並ぶしっくいの塔', block=9, dz=9, foot=3.2, yaw=35); print('塔', W0, polar(*W0))
s = np.where((nd < 3) & (sl < 14) & (np.hypot(x - G0[0], y - G0[1]) > 34) & (np.hypot(x - W0[0], y - W0[1]) > 26) & (dA < 130), -nd + zz * .3, -np.inf); V0 = greedy(x, y, s, 1, 9, [(*W0, 26)])[0]; put('a', 'watch', *V0, '見張りの櫓', 'mid', 12, 'はしごと草屋根の木の櫓', block=5, dz=5, foot=2, yaw=yaw_down(*V0))
# 家: 池から尾根まで、下手向きに。隣と 17m
pick = np.where((polar(x, y)[0] > -25.5) & (sl < 16) & (dA > 27) & (dA < 118), 8 * np.exp(-nd / 4) - .045 * dA + g.uniform(0, 5, len(x)) - np.maximum(sl - 9, 0) * .5, -np.inf); HP = greedy(x, y, pick, 20, 17.5, [(X, Y, 14) for X, Y in GP] + [(*W0, 17), (*V0, 12)]); hs = []
for k, (X, Y) in enumerate(HP): yw = yaw_down(X, Y) + g.uniform(-9, 9); HZ[(X, Y)] = hut('a', int(g.permutation(7)[0]) if k > 6 else k, X, Y, yw, g.uniform(.92, 1.1), 1. if k % 3 else 1.6, '囲い壁の家' if k == 1 else None, '中庭と日よけと外階段'); hs.append((X, Y, yw))
zwA, rhoA = oasis('a', *A, RA, 1, 62, '村の水場', note='葦と石に囲まれた池、椰子の輪', rp=3.6, trees=('palm_n0', 'palm_n1', 'palm_n2'))
# 畑: 池の近くの緩い所へ、向きをそろえた升目で
fx, fy = throw(4000, (-26, -10), (350, 480)); dF = np.hypot(fx - A[0], fy - A[1]); s = np.where((dF > RA * 2.3 + 6) & (dF < 62), -slope(fx, fy, 5) - .04 * dF, -np.inf); F0 = greedy(fx, fy, s, 1, 9, [(X, Y, 20) for X, Y, _ in hs])[0]; fr = Fr(*F0, yaw_down(*F0) + 6); nf = 0
for i in range(-2, 3):
    for j in range(-2, 3):
        X, Y = fr(i * 5.7, j * 4.7)
        if Z.free(np.array([X]), np.array([Y]))[0] and slope(X, Y, 3) < 13 and nf < 18: put('a', ['plot_a', 'plot_b', 'plot_a', 'plot_c'][int(g.integers(4))], X, Y, '畑' if nf == 3 else None, 'mid', 13, 'あぜで仕切った麦・瓜・うね', z=float(H(X, Y)) + .42, yaw=fr.yaw, tint=tint(g.uniform(-.05, .05), 1.2, 90)); nf += 1; Z.block(X, Y, 3.4)
X, Y = fr(-2.6, -12.2); put('a', 'tools', X, Y, '畑の農具', yaw=fr.yaw + 20); X, Y = fr(1.2, -12.6); put('a', 'p_basket', X, Y, '畑から戻る人', yaw=fr.yaw + 60, dz=1); X, Y = fr(3.6, -12.4); put('a', 'donkey', X, Y, 'ろば', yaw=fr.yaw + 100)
def bankpt(a, k): R = rhoA(a) * k; X, Y = A[0] + R * math.cos(a), A[1] + R * math.sin(a); return X, Y, None
a0 = math.atan2(CAM[1] - A[1], CAM[0] - A[0]) + .5
X, Y, zz0 = bankpt(a0 + 1.5, 1.17); put('a', 'shadoof', X, Y, 'はねつるべ', 'mid', 7, '池の水を畑へくみ上げる', z=zz0, yaw=head(A[0] - X, A[1] - Y), dz=2)
for k, (n, da, kk, nm) in enumerate((('camel_dr', 0, 1.19, '水を飲むらくだ'), ('camel_st', .34, 1.24, 'らくだ'), ('camel_dr', -.4, 1.2, None), ('p_water', .75, 1.2, '水くみの人'), ('p_lead', .16, 1.5, None))): X, Y, q = bankpt(a0 + da, kk); put('a', n, X, Y, nm, z=q, yaw=head(A[0] - X, A[1] - Y) + (0 if 'dr' in n else g.uniform(-40, 40)), dz=1.2, r=4)
PM = np.array([t[:2] for n in ('palm_n0', 'palm_n1', 'palm_n2') for t in Z.place[n]]); dt = max(np.linspace(1.6, 2.9, 40), key=lambda t: min(3.5, np.hypot(*(PM - bankpt(a0 + t, 1.62)[:2]).T).min()) - .3 * abs(t - 2.2)) - 2.2 # お茶の敷物は椰子の幹から離す
for n, da, kk, nm in (('trough', -1.2, 1.55, '石の水ぶね'), ('sheep_a', -1.32, 1.72, None), ('sheep_b', -1.1, 1.75, 'ひつじ'), ('waterskin', .95, 1.5, '革の水袋'), ('pots', 1.05, 1.2, None), ('carpet_tea', 2.2 + dt, 1.62, 'お茶の敷物'), ('p_tea', 2.34 + dt, 1.66, None), ('p_tea2', 2.05 + dt, 1.7, None), ('lamp_post', 2.5 + dt, 1.5, '水場の灯り')): X, Y, q = bankpt(a0 + da, kk); put('a', n, X, Y, nm, z=q, yaw=head(A[0] - X, A[1] - Y))
[Z.wet((*(np.array(bankpt(a0 + .78, 1.36)[:2]) + o), r0), band=.8, salt=0) for o, r0 in (((0, 0), .5), ((.9, .5), .25), ((1.9, .7), .2))]; Z.mark('trace', 'a/こぼれ水の染み', *bankpt(a0 + .78, 1.36)[:2], r=2.5, note='水くみの帰り道にこぼれた水')
Z.mark('trace', 'a/踏み道の足跡', *bankpt(a0 + .8, 1.7)[:2], r=5, note='水場から家へ、家から畑へ続く踏み道と足跡'); SQ = []
# 羊の囲い
kx, ky = throw(3000, (-28, -10), (380, 540)); dk = np.hypot(kx - A[0], ky - A[1]); s = np.where((dk < 95) & (dk > 30) & clear(kx, ky, 3.4), 3 * (need(kx, ky) < 2) - slope(kx, ky, 5), -np.inf); KP = greedy(kx, ky, s, 5, 17, [(X, Y, 16) for X, Y, _ in hs] + [(*F0, 22)]); C0 = KP[0]; n = 15; R = 3.3 / 2 / math.sin(PI / n)
for k in range(n - 1): a = 2 * PI * k / n; Z.put('fence', C0[0] + R * math.cos(a), C0[1] + R * math.sin(a), yaw=math.degrees(a) + 90, sink=.05)
Z.mark('mid', 'a/羊の囲い', *C0, r=11, note='木の柵とやぎ・ひつじ、干し草の山'); put('a', 'hay', C0[0] + 3.4, C0[1] + 2.2, '干し草の山'); Z.block(*C0, 9)
gk, PEN = np.random.default_rng(157), [(3.4, 2.2, 1.1)] # 干し草と互いから離して立たせる
for k in range(13):
    a, q = g.uniform(0, 6.28), 5.2 * g.random() ** .5
    for _ in range(400):
        X, Y = q * math.cos(a), q * math.sin(a)
        if all(math.hypot(X - u, Y - v) > 1.6 + e for u, v, e in PEN): break
        a, q = gk.uniform(0, 6.28), 5.2 * gk.random() ** .5
    PEN.append((X, Y, 0.)); put('a', ['goat_a', 'goat_b', 'sheep_a', 'sheep_b', 'sheep_c'][k % 5], C0[0] + X, C0[1] + Y, ['やぎ', None, None][k % 3] if k < 3 else None, yaw=g.uniform(0, 360), scale=g.uniform(.8, 1.1), tint=tint(g.uniform(-.1, .1), 1.3, 60))
put('a', 'p_staff', C0[0] + 7.4, C0[1] - 6.4, '羊飼い', yaw=200, dz=1)
# 広場まわりの中物
for n, nm, nt, r, at in (('well', '屋根つきの井戸', 'つるべと滑車', 5, 1), ('cart', '荷車', '麦の袋を積んだ荷車', 5, 2), ('arbor', '草ぶきの日よけ棚', '織物と果物の売り台', 7, 3), ('oven', 'パン焼きかまど', '土のかまどに火が入る', 5, 4)):
    if at >= len(KP): continue
    X, Y = KP[at]; yw = yaw_down(X, Y); SQ.append((X, Y, yw)); yard(X, Y, 4.6); put('a', n, X, Y, nm, 'mid', r, nt, yaw=yw, dz=1.2, foot=.9); Z.block(X, Y, 4); f = Fr(X, Y, yw)
    for m2, u, v, t2 in dict(well=(('pots', -2.6, -1.2, None), ('p_water', 1.4, -2.4, '頭に壺をのせた人'), ('trough', 3.6, .5, None)), cart=(('donkey', 0, -3.6, None), ('sacks', 2., 1., None), ('p_walk', -1.9, -2.2, '荷車をひく人')), arbor=(('carpet_tea', -.8, .2, None), ('basket_fruit', 1.4, -.9, None), ('rugs', 0, 2.3, None), ('p_tea', -1.4, 1., None), ('bundle', 1.6, .8, '巻いた織物'), ('jarstand', -3.4, -.6, None)), oven=(('firewood', 1.8, .4, None), ('board', -1.8, -.6, '生地の板'), ('p_basket', .2, -2., 'パンを運ぶ人'), ('mat_date', 4., -1.6, '干しなつめ')))[n]: put('a', m2, *f(u, v), t2, yaw=yw + g.uniform(-25, 25), dz=.8)
    if n == 'cart': X2, Y2 = f(0, 1.4); t = wander((X2, Y2), f(9, 46), 24, 4, 8); trail('a', t, '荷車の轍', 'cart', '村の外から続く二すじの轍')
# 物語: 鳩に穀物をまく人
f = Fr(*W0, 35); X, Y = f(-1.5, -7.6); put('a', 'p_point', X, Y, yaw=30); Z.mark('story', 'a/鳩の塔の下で麦をまく人と、集まってくる鳩', X, Y, z=H(X, Y) + 1, r=6, note='人の前に鳩が輪になり、塔からも舞い降りてくる'); put('a', 'basket_date', *f(-2.7, -7.2), 'まく麦の籠'); put('a', 'bench', *f(3.4, -5.4), None, yaw=60)
for k in range(17): a, q = g.uniform(3.3, 6.1), g.uniform(1.4, 3.2); put('a', 'bird_g', X + q * math.cos(a), Y + q * math.sin(a), '地面の鳩' if k == 0 else None, yaw=head(-math.cos(a), -math.sin(a)) + g.uniform(-50, 50), scale=g.uniform(.9, 1.2), tint=tint(g.uniform(-.15, .1), 1.5, 280))
for k in range(16): a, q, u = g.uniform(0, 6.28), g.uniform(4, 11), g.uniform(0, 1); put('a', 'bird_f', W0[0] + q * math.cos(a), W0[1] + q * math.sin(a), None, z=H(*W0) + 3 + 24 * u, yaw=math.degrees(a) + 180 + g.uniform(-20, 20), rot=(g.uniform(-.2, .2) * 57, g.uniform(-15, 15), math.degrees(a) + 180), scale=g.uniform(.9, 1.3))
put('a', 'laundry', *Fr(*hs[2])(-7.8, -2), '洗濯物', yaw=hs[2][2] + 80, r=4); put('a', 'ladder', *Fr(*hs[3])(-4.6, 6.2), '立てかけたはしご', yaw=hs[3][2] + 180); put('a', 'flagpole', *Fr(*hs[4])(6.8, -4), '赤い旗', yaw=196, dz=3); put('a', 'flagpole2', G0[0] + 8, G0[1] - 7, '黄の旗', yaw=196, dz=3); Z.put('sherds', *Fr(*hs[5])(4.9, -8.6), yaw=40); Z.mark('trace', 'a/割れた壺', *Fr(*hs[5])(4.9, -8.6), r=2, note='門の脇で割れたまま')
for X, Y, yw in hs: # 家の西の陰に吹きだまり、門前に足跡
    f = Fr(X, Y, yw)
    if g.random() < .7: Z.cut(*f(.15, -.8), 12., 13.2, HZ[(X, Y)] - .15, yw, fade=.25); dune('a', *f(-7.3, g.uniform(-3, 1)), 4.2, 2.2, yw + 90 + g.uniform(-6, 6), g.uniform(.6, 1.2), '壁ぎわの吹きだまり' if not any(q['name'] == 'a/壁ぎわの吹きだまり' for q in Z.quota) else None, '風下の壁に寄せた砂')
    road([f(-4.6, -9.6), f(0, -10.2), f(4.8, -9.4)], 5., .85, 'many')  # 門前の踏み固め
# 踏み道の網: 池・井戸・荷車・日よけ棚・かまど・畑・囲い・倉・鳩の塔・家の門をつなぐ
FA = [Fr(*h) for h in hs]; wl = [(X, Y, [8.4, 7.2, 6.][[0, 1, 0, 2, 1, 2, 1][k]] - 1.6) for k, (X, Y) in enumerate(GP)] + [(*A, float(rhoA(np.linspace(0, 6.28, 40)).max()) + .8), (*C0, 8.8), (*W0, 4.4), (*V0, 2.8)] + [(X, Y, 1.9) for X, Y, _ in SQ] + [(f_, *HW) for f_ in FA] + [(fr, -14.6, 14.6, -12., 12.)]
gt = [f_(0, -9.4) for f_ in FA]; gt.sort(key=lambda q: math.hypot(q[0] - A[0], q[1] - A[1])); qf = lambda X, Y, yw, d: Fr(X, Y, yw)(0, -d)
MAIN = [qf(*SQ[0], 3.2), fr(0, -13.4), (C0[0] + 6.6, C0[1] - 6.8)] + [qf(*q, 3.2) for q in SQ[1:]] + [Fr(*W0, 35)(0, -6.5), qf(*GP[0], yaw_down(*GP[0]), 9)]
nw_ = network(A, 135., [bankpt(a0 + t, 1.35)[:2] for t in (-.9, 0, .8, 1.9, 2.9)], MAIN + gt + [qf(X, Y, yaw_down(X, Y), 8.6) for X, Y in GP[1:]], wl)
for k, q in enumerate(nw_): road(q, 4.2 if k < len(MAIN) else 3., 1. if k < len(MAIN) else .9, 'many' if k < len(MAIN) else 'foot', 2)
HS = hs; [kerb(q, 4.2 if k < len(MAIN) else 3., .8 if k < len(MAIN) else .5) for k, q in enumerate(nw_)]; yard(*bankpt(a0 + .3, 1.5)[:2], 5.5); yard(*Fr(*W0, 35)(-1.5, -7.6), 4.4); yard(C0[0] + 6.6, C0[1] - 6.8, 3.4); print('村の踏み道', len(nw_), '本', int(sum(np.hypot(*np.diff(q, axis=0).T).sum() for q in nw_)), 'm')
for k, (X, Y) in enumerate(greedy(*(lambda q: (q[0], q[1], np.where(Z.free(*q) & (slope(*q) < 14) & (np.hypot(q[0] - A[0], q[1] - A[1]) < 105) & (np.hypot(q[0] - A[0], q[1] - A[1]) > 26), g.random(len(q[0])), -np.inf)))(throw(3000, (-29, -8), (370, 560))), 44, 5.)): put('a', ['palm_n0', 'palm_n1', 'palm_n2', 'fig', 'palm_n0', 'palm_n1'][k % 6], X, Y, 'いちじくの木' if k == 3 else None, yaw=g.uniform(0, 360), scale=g.uniform(.8, 1.2), dz=2, r=5, tint=tint(g.uniform(-.06, .05), 1.2, 110)); Z.block(X, Y, .8)
wet = lambda x, y: np.exp(-(np.hypot(x - A[0], y - A[1]) / 45) ** 2)
Z.scatter(['grass_a', 'grass_b', 'shrub_a', 'grass_a'], 420, (*A, 95), density=lambda x, y: .1 + .9 * wet(x, y), slope=(0, 18), scale=(.6, 1.4)); Z.scatter(['rock_0', 'rock_1'], 260, (*A, 120), scale=(.3, 1.1), slope=(0, 25), sink=.1)
# ================= b: 半ば砂に埋もれた神殿の跡 =================
x, y = throw(9000, (-30.5, -26.6), (850, 985)); nd = need(x, y); z = H(x, y); i = int(np.argmax(np.where(nd < 3.5, z - 1.5 * nd - 3. * np.abs(polar(x, y)[0] + 29.0), -99))); B = Fr(float(x[i]), float(y[i]), 34.); zp = float(z[i]) + 1.3; print('神殿', (B.x, B.y), polar(B.x, B.y), 'z', zp)
PL, PD = 60., 27.; Lh = lambda u, v: H(*B(np.asarray(u, float), np.asarray(v, float))); m = []
for ax, at, L in (('x', -PD / 2, PL), ('x', PD / 2, PL), ('y', -PL / 2, PD), ('y', PL / 2, PD)):
    gr = (lambda s: Lh(s, at)) if ax == 'x' else (lambda s: Lh(at, s)); lo = max(float(gr(np.linspace(-L / 2, L / 2, 30)).min()) - 1.5, zp - 24); q = courses(lo - zp, -.02, 1.3, 2.6, lambda z: [(-L / 2, L / 2)], g, lambda s, z: zp + z > float(gr(s)) - 1.6 and not (z > -2.6 and g.random() < .10)); m.append(face(q, at + (.8 if at < 0 else -.8), 1.7, g, ax, at + (.8 if at < 0 else -.8), prot=.07, chip=.33, jit=.04))
u, v = np.meshgrid(np.arange(-PL / 2 + 1.5, PL / 2, 3.), np.arange(-PD / 2 + 1.35, PD / 2, 2.7)); k = g.random(u.size) > .07; SLAB = np.c_[u.ravel()[k], v.ravel()[k]]; m += [blocks(np.c_[u.ravel()[k], v.ravel()[k], np.full(k.sum(), -.12) + g.normal(0, .03, k.sum())], np.tile([2.94, 2.64, .5], (k.sum(), 1)), g, chip=.3, jit=.02, tilt=.006), box(PL - 2, PD - 2, 24, 0, 'rock_pale', z=-24.4).tint(-.2)]; Z.proto('b_podium', join(m), 'building'); put('b', 'b_podium', B.x, B.y, '石の大基壇', 'mid', 40, '崩れかけた石積みの擁壁と敷石', z=zp, yaw=B.yaw)
Z.proto('b_arch', great_arch(g, base=.6), 'building'); X, Y = B(0, 6.5); put('b', 'b_arch', X, Y, '砂に立つ大アーチ', 'landmark', 45, '幅46mの石のアーチ。左の頂が崩れ、色タイルの帯が残る', z=zp + .1, yaw=B.yaw, dz=20)
# 大階段: 砂の斜面を基壇まで上る。左は砂に埋もれる
SW, run, rise = 23., .60, .42; C, S = [], []; n = 0; sz = lambda v: zp - np.ceil(np.maximum(-PD / 2 - v, 0) / run) * rise
while n < 130:
    v = -PD / 2 - (n + .5) * run; zt = zp - (n + 1) * rise; cu = np.linspace(-SW / 2 - .3, SW / 2 + .3, 6) + np.r_[0, g.uniform(-1.1, 1.1, 4), 0]; gz = Lh((cu[1:] + cu[:-1]) / 2, np.full(5, v))
    if (gz > zt + .4).all() and n > 12: break
    for a, b, q in zip(cu[:-1], cu[1:], gz):
        if q < zt + .3 and g.random() > .025: C.append(((a + b) / 2, v - .05, zt - zp - .28)); S.append((b - a - .03, run + .3, .56))
    n += 1
VE = -PD / 2 - n * run; m = [blocks(np.array(C), np.array(S), g, ch=.05, chip=.25, jit=.02, tilt=.004), K.extrude(np.array([[-PD / 2 + 1, -.6], [VE, -n * rise - .6], [VE, -n * rise - 9], [-PD / 2 + 1, -26]]), SW + 1.4, (), 'rock_pale').rot('x', 90).rot('z', 90).move(-(SW + 1.4) / 2, 0, 0).tint(-.2)]
for s in (-1, 1):
    for k in range(int(n / 9) + 1): v = -PD / 2 - k * 9 * run - 2.9; zt = -k * 9 * rise + .9; q = courses(-14.5, 0, 1.6, 2.7, lambda z: [(-3., 3.)], g, lambda a, z: Lh(s * (SW / 2 + 1.2), v + a) < zp + zt + z + 1.6); m += [face(q, 0, 2.1, g, 'y', 0, chip=.35).move(s * (SW / 2 + 1.2), v, zt)] + ([lathe([(1e-4, -.95), (.55, -.8), (.95, -.35), (1., 0), (.95, .35), (.55, .8), (1e-4, .95)], 16, 'rock_pale').move(s * (SW / 2 + 1.2), v, zt + .9)] if g.random() < .6 else [])
Z.proto('b_stairs', join(m), 'building'); put('b', 'b_stairs', B.x, B.y, None, z=zp, yaw=B.yaw); Z.mark('mid', 'b/大階段', *B(0, (VE - PD / 2) / 2), z=zp - n * rise / 2 + 1, r=26, note='砂の斜面をのぼる広い石段。左半分は砂の下'); print('階段', n, 'v', VE)
def rows_(uw, V, zf, fade, st=2.):
    """斜面の石段の中を砂で満たす・盛る: 段々のならしを奥から手前へ重ねる。uw(v)=(中心 u, 幅)。重ねるほど下がる分は、試し置きで測って戻す"""
    Q = Z.T.ground.z[Z.name]['cut']; V = np.arange(*V, -st); off = 0.
    for _ in range(3):
        n0 = len(Q); [Z.cut(*B(uw(v)[0], v), uw(v)[1], st, float(zf(v)) + off, B.yaw, fade=fade, level=True) for v in V]; k = V[2:-3]; e = float(np.median([zf(v) - H(*B(uw(v)[0], v)) for v in k]))
        if _ < 2: off += e; del Q[n0:]; Z.T.ground.dirty = True
    return round(e, 3)
sl_ = lambda v: zp - max(-PD / 2 - v, 0) * rise / run; v0, v1 = -PD / 2 - .28 * n * run, VE + 3
q = lambda v: float(np.clip((v0 - v) / (v0 - v1), 0, 1)); fat = lambda v: (math.sin(PI * q(v)) ** .7 if 0 < q(v) < 1 else 0.) * (.72 + .28 * math.sin(q(v) * 11. + .6)) # 吹きだまりの太り方: 途中で一度くびれる
print('石段の砂 のずれ', rows_(lambda v: (0, SW - 7), (v0 + 4, v1), lambda v: sl_(v) - .55, 3.), *[rows_(lambda v: (-12. + .5 * (.6 + wd * fat(v)), .6 + wd * fat(v)), (v0, v1), lambda v: sl_(v) - .55 + hh * fat(v), 2.6) for wd, hh in ((8.8, .42), (7.5, .84), (6.2, 1.25), (4.8, 1.65), (3.3, 2.03), (1.7, 2.35), (.4, 2.6))])
Z.mark('trace', 'b/階段を埋める吹きだまり', *B(-8.6, -PD / 2 - .5 * n * run), z=sl_(-PD / 2 - .5 * n * run) + 1.5, r=13, note='左から流れ込んだ砂が石段をのみこむ'); dune('b', *B(9, VE + 1), 9, 5, B.yaw + 70, 1.3)
Z.cut(B.x, B.y, PL - 10, PD - 9, zp - .15, B.yaw, fade=3., level=True) # 基壇の中は砂で満ちている（抜けた敷石の跡にも砂がたまる）
for u, v, rx, ry, a, h in ((-19, 1.5, 7, 5, 0, 2.2), (17.5, 2, 5, 3.6, 15, 1.1), (-23.6, -3.6, 5.4, 5.2, 0, 2.)): dune('b', *B(u, v), rx, ry, B.yaw + a, h, slab=zp - .15)
# 円柱: 立つ・折れる・傾く・倒れる
for k, p in enumerate((1., 1., .72, .5, .30)): Z.proto(f'col_{k}', column(g, 14.5, .98, p), 'building', coll='cylinder')
Z.proto('col_sq', column(g, 9., .7, 1.), 'building', coll='cylinder'); dl = join([drum(g, .95 * (1 - .02 * k), 1.8).rot('x', 90).rot('z', g.uniform(-9, 9)).move(g.uniform(-.25, .25), 6.4 - k * 2.15, .62 + g.uniform(-.1, .1)) for k in range(6)] + [box(2.9, .55, 2.9, .07, 'rock_pale').rot('x', 14).move(.2, -7.4, -.9)]); Z.proto('col_fall', dl, 'building'); Z.proto('beam', blocks(np.array([[-1.6, 0, .55], [1.9, 0, .55]]), np.array([[3.3, 1.7, 1.1], [3.5, 1.7, 1.1]]), g, chip=.4), None)
for k in range(4): Z.proto(f'rubble_{k}', rubble(g, *[(2.6, 1.9, 1.35), (1.7, 1.4, 1.2), (3.2, 1.6, 1.1), (1., .9, .8)][k]))
for u, k in ((-26, 3), (-20.5, 0), (-15, 1), (15, 0), (20.5, 1), (26, 2)): X, Y = B(u, -9.2); put('b', f'col_{k}', X, Y, '基壇の円柱' if u == 15 else None, 'mid', 10, '溝を彫った太鼓石の柱と横石', z=zp + .08, yaw=B.yaw, dz=7)
for u in (-17.8, 17.8): X, Y = B(u, -9.2); Z.put('beam', X, Y, z=zp + 14.55, yaw=B.yaw + g.uniform(-2, 2))
def crest(xw, y0, w=26): ys = np.linspace(y0 - w, y0 + w, 60); return float(ys[int(np.argmax(H(np.full(60, xw), ys)))])
yc = B.y; ncol = 0
for sg in (-1, 1): # 稜線にそって並ぶ柱の列（空に抜ける影絵）
    xw, yc = B.x + sg * 36, B.y
    for k in range(9):
        yc = crest(xw, yc, 14); r = g.random(); j = int(np.searchsorted([.30, .5, .70, .86], r)) if k not in (1, 2) else 0; tl = (g.normal(0, 2.6), g.normal(0, 2.6)) if r < .8 else (g.uniform(5, 11) * sg * .4, -g.uniform(5, 10))
        put('b', f'col_{j}', xw, yc, '稜線の列柱' if (sg, k) == (1, 2) else ('傾いた柱' if (sg, k) == (-1, 3) else None), 'mid', 24, '砂丘の背に並ぶ柱。折れ、傾き、砂に沈む', foot=1.2, sink=g.uniform(.2, 2.6), rot=(*tl, B.yaw + g.uniform(-8, 8)), dz=6, tint=tint(g.uniform(-.05, .05), 1.2, 60)); Z.block(xw, yc, 3)
        if k % 3 == 0: X, Y = xw - 7 + g.uniform(-2, 2), yc - g.uniform(8, 13); put('b', 'col_fall', X, Y, '倒れた柱' if (sg, k) == (1, 0) else None, 'mid', 12, '太鼓石がばらけて砂に沈む', rot=(math.degrees(math.atan((H(X, Y + 5) - H(X, Y - 5)) / 10)), 0, g.uniform(-12, 12)), sink=.35, dz=1); Z.block(X, Y, 5)
        if r > .5: dune('b', xw - 2.4, yc - .5, 4.4, 2.2, 190, g.uniform(.8, 1.6))
        xw += sg * g.uniform(7.2, 9.)
# 参道: 階段の足もとから谷へ。両側の低い柱と対の石塔
def pylon(g, w=5.2, h=17.):
    m = []; tw = lambda z: w * (1 - .30 * z / h)
    q0 = [courses(-4, h, 1.3, 1.8, lambda z: [(-tw(max(z, 0)) / 2, tw(max(z, 0)) / 2)], g, lambda x, z: z < h * (.93 + .06 * math.sin(x * 2 + k)) + g.normal(0, .3)) for k in range(4)]
    for k, q in enumerate(q0):
        f = blocks(np.c_[q[:, 0], np.array([-tw(max(z, 0)) / 2 + .5 for z in q[:, 1]]), q[:, 1]], np.c_[q[:, 2], np.full(len(q), 1.1), q[:, 3]] - .03, g, chip=.28); m.append(f.rot('z', 90 * k))
    m += [box(w - 1.2, w - 1.2, h + 2.6, 0, 'rock_pale', z=-4, taper=w * .13).tint(-.25)] + [join([lathe([(1.05, 0), (1.05, .25), (.8, .28), (.75, .1), (1e-4, .12)], 18, 'rock_pale'), lathe([(.5, 0), (.5, .3), (1e-4, .34)], 14, 'tile_turq')]).rot('x', 90).move(0, -tw(z) / 2 + .02, z).rot('z', 90 * k) for k in range(4) for z in (h * .68,)] + [lathe([(.5, 0), (.5, .2), (.3, .2), (1e-4, .14)], 12, 'tile_blue').rot('x', 90).move(0, -tw(z) / 2 + .02, z).rot('z', 90 * k) for k in range(4) for z in (h * .52, h * .4, h * .3) if g.random() < .8]; return join(m)
Z.proto('pylon', pylon(g), 'tower')
for s in (-1, 1): X, Y = B(s * 19, VE - 5); put('b', 'pylon', X, Y, '対の石塔' if s > 0 else None, 'mid', 15, '月の満ち欠けの円を刻んだ石塔', foot=3, yaw=B.yaw + (0 if s > 0 else 6), rot=(0, 0, B.yaw) if s > 0 else (3.5, -4., B.yaw + 6), dz=9); Z.block(X, Y, 5); dune('b', *B(s * 19 - 4.5, VE - 5), 6.5, 4, B.yaw + 10, 2.2)
for k in range(8):
    for s in (-1, 1): X, Y = B(s * (9.5 + g.normal(0, .3)), VE - 13 - k * 7.4); r = g.random(); put('b', 'col_sq' if r < .45 else ['col_3', 'col_4', 'col_4'][int(g.integers(3))], X, Y, '参道の柱' if (k, s) == (2, 1) else None, 'mid', 13, '谷へ下る参道', foot=1, sink=g.uniform(.3, 3.4), rot=(g.normal(0, 4), g.normal(0, 4), B.yaw), dz=3); Z.block(X, Y, 2.4)
# 外壁: 前庭を囲み、谷へ向かって砂に沈む
nw = 0
for s in (-1, 1):
    pl = [(s * 33, -10), (s * 44, -30), (s * 43, -52), (s * 33, -76), (s * 17, -90)]; 
    for (u0, v0), (u1, v1) in zip(pl[:-1], pl[1:]):
        L = math.hypot(u1 - u0, v1 - v0); a0, a1 = B(u0, v0), B(u1, v1); nn = max(1, round(L / 14))
        for k in range(nn):
            if g.random() < .16: continue
            t0, t1 = k / nn, (k + 1) / nn; P0, P1 = [np.array(a0) * (1 - t) + np.array(a1) * t for t in (t0, t1)]; l = np.hypot(*(P1 - P0)); hz = H(*[np.linspace(P0[j], P1[j], 9) for j in (0, 1)]); c = (P0 + P1) / 2; z0 = float(hz.min()); top = float(hz.max() - z0) + g.uniform(3.4, 7.) * (1 - .35 * (abs(v0) > 60)); p = g.uniform(0, 6.28); nw += 1; Z.proto(f'b_wall{nw}', block_wall(g, l, top, lambda q: .78 + .22 * math.sin(q * 5 + p) - .25 * (q < .12 or q > .9), base=2.5), 'building'); put('b', f'b_wall{nw}', c[0], c[1], '砂に沈む外壁' if nw == 3 else None, 'mid', 16, '段ごとに崩れた石積みの壁', z=z0, yaw=math.degrees(math.atan2(*(P1 - P0)[::-1])), dz=3); Z.block(*c, 7)
            if g.random() < .75: n2 = np.array([-(P1 - P0)[1], (P1 - P0)[0]]) / l; n2 = n2 * (1 if n2 @ [-.97, -.17] > 0 else -1); q = c + n2 * 2.2; dune('b', q[0], q[1], l * .5, 4., math.degrees(math.atan2(*(P1 - P0)[::-1])), g.uniform(1.4, 2.8), '外壁の吹きだまり' if nw == 5 else None, '風下がわに積もった砂')
# 月の輪: もう一つ奥の稜線に立つ円い石の門
x, y = throw(5000, (-26.4, -23.4), (1010, 1110)); nd = need(x, y); i = int(np.argmax(np.where(nd < .5, H(x, y) - 1.0 * np.abs(polar(x, y)[0] + 24.6), -99))); RG = (float(x[i]), float(y[i])); Z.proto('ring', ring_gate(g), 'building'); z = float(H(*RG)); put('b', 'ring', *RG, '月の輪の石門', 'mid', 18, '円い門が砂に三分の一沈む。欠けた所から空が見える', z=z + 5.2, rot=(-3, 4, 28), dz=0); print('輪', RG, polar(*RG)); dune('b', RG[0] - 5, RG[1] - 1, 8, 4.4, 200, 2.2)
xw, yc = RG[0], RG[1]
for sg in (-1, 1):
    xw, yc = RG[0] + sg * 15, RG[1]
    for k in range(5): yc = crest(xw, yc, 12); put('b', ['col_0', 'col_2', 'col_3', 'col_4', 'col_sq'][int(g.integers(5))], xw, yc, foot=1, sink=g.uniform(.4, 3), rot=(g.normal(0, 4), g.normal(0, 4), g.uniform(0, 90))); Z.block(xw, yc, 3); xw += sg * g.uniform(8, 10)
# 石の球と散らばる切石
sp = lathe([(3.4 * math.sin(a), -3.4 * math.cos(a)) for a in np.linspace(.0005, PI - .0005, 22)], 40, 'rock_pale'); sp = K.wobble(sp, .05, .8, 2) + join([lathe([(3.4 * math.cos(a) - .05, 3.4 * math.sin(a) - .16), (3.4 * math.cos(a) + .12, 3.4 * math.sin(a) - .12), (3.4 * math.cos(a) + .12, 3.4 * math.sin(a) + .12), (3.4 * math.cos(a) - .05, 3.4 * math.sin(a) + .16)], 40, m) for a, m in ((0, 'tile_turq'), (.5, 'rock_pale'), (-.5, 'rock_pale'))]); Z.proto('sphere', sp, 'prop', coll='cylinder'); X, Y = B(25.5, VE + 8); put('b', 'sphere', X, Y, '転げ落ちた石の球', 'mid', 9, '帯を彫った大きな球', sink=-1.6, rot=(24, 12, 0)); Z.block(X, Y, 5); dune('b', X - 3, Y - .6, 4.6, 3.2, 190, 1.5)
for k in range(70): u, v = g.normal(0, 26), g.uniform(VE - 40, 22) if g.random() < .7 else -PD / 2 - abs(g.normal(0, 12)); X, Y = B(u, v); on = abs(u) < PL / 2 and abs(v) < PD / 2; X, Y = B(*SLAB[int(np.argmin(np.hypot(SLAB[:, 0] - u, SLAB[:, 1] - v)))]) if on else (X, Y); st = abs(u) < SW / 2 and VE < v < -PD / 2; Z.block(X, Y, 1.8); hid = abs(u - 2.) < 4.2 and abs(v + PD / 2 + 11 * run) < 5.5; X, Y = B(u - 8.4, v) if hid else (X, Y); Z.put(f'rubble_{int(g.choice(4, p=[.25, .3, .15, .3]))}', X, Y, z=zp + .02 if on else (float(max(H(X, Y), sz(v))) if st else None), rot=(g.uniform(-14, 14), g.uniform(-14, 14), g.uniform(0, 360)) if on else (g.uniform(-28, 28), g.uniform(-28, 28), g.uniform(0, 360)), sink=0 if (on or st) else g.uniform(.1, .8), tint=tint(g.uniform(-.08, .06), 1.2, 60))
Z.mark('trace', 'b/崩れ落ちた切石', *B(-22, -5), z=zp, r=7, note='アーチの左肩から落ちた石')
# 旅人の野営: 階段の近くの緩い所
x, y = B(g.uniform(-75, 75, 7000), g.uniform(VE - 75, VE - 2, 7000)); oc = np.array(Z.occ); near = np.array([(np.hypot(oc[:, 0] - a, oc[:, 1] - b) < 12.5).sum() for a, b in zip(x, y)]); s = np.where(Z.free(x, y), -1.6 * near - relief(x, y, 11) * 6.5 - .22 * np.minimum(need(x, y), 32) - .07 * np.hypot(x - B(0, VE)[0], y - B(0, VE)[1]), -np.inf); T0 = greedy(x, y, s, 1, 5)[0]; f = Fr(*T0, yaw_down(*T0, 140, 30)); print('野営', T0, polar(*T0), 'need', need(*T0), '起伏', relief(np.array([T0[0]]), np.array([T0[1]]), 7)); print('野営をならす前の高低差', level(*f(0, 1.), 24., 17., f.yaw, 7.)); put('b', 'campfire', *T0, 'たき火', yaw=f.yaw)
Z.mark('mid', 'b/旅人の野営', *T0, r=11, note='黒い天幕と縞の天幕、休むらくだ')
for n, u, v, a, nm in (('tent_a', -4.5, 7.5, 0, '黒い天幕'), ('tent_b', 6.8, 6., -24, '縞の天幕'), ('p_tea', -1.7, .6, 105, None), ('p_tea2', .4, 1.9, 5, None), ('p_tea', 1.9, -.2, -95, None), ('carpet_tea', -1.7, 2.2, 10, 'お茶の道具'), ('camel_sit', -8.5, -3.4, 60, 'すわるらくだ'), ('camel_sit', -5.4, -5.8, 20, None), ('camel_st', -10.8, .4, 100, None), ('camel_sit', 8.8, -4, -60, None), ('saddle', 4.2, -2.6, 30, 'おろした鞍'), ('bundle', 4.6, 1.2, 80, '巻いた荷'), ('sacks', 5.4, -.4, 0, '荷の袋'), ('chest', 3.2, 3.6, 10, '旅の箱'), ('pots', -4.4, 1., 0, '水の壺'), ('waterskin', 3., -4.4, 0, '革の水袋'), ('firewood', -.6, -2.6, 40, '集めた薪'), ('lamp_gnd', -2.2, 4.4, 0, '天幕の灯り'), ('lamp_post', 9.8, 1.6, 0, '野営の灯り'), ('rugs', -9.8, 5.6, 70, '干した敷物'), ('laundry', 11.6, 6., 60, '洗濯物'), ('flagpole2', .6, 9.4, 196 - f.yaw, '野営の旗'), ('goat_a', -7.6, 2.8, 200, 'やぎ'), ('basket_date', .9, .9, 0, 'なつめの籠'), ('basket_fruit', -3.2, 3., 0, '果物の籠'), ('hay', 12.5, -4.5, 0, None), ('tools', 7.6, 1.6, 30, '旅の道具'), ('jarstand', -7.4, 5.2, 90, None)): X, Y = f(u, v); put('b', n, X, Y, nm, yaw=f.yaw + a, dz=.7 if 'camel' not in n else 1.2, r=2.8 if 'tent' not in n else 6, sink=0)
Z.block(*T0, 13); Z.put('ash', *f(-3.4, -8.4)); Z.mark('trace', 'b/ゆうべの焚き火の跡', *f(-3.4, -8.4), r=2.5, note='冷えた灰と焦げた枝')
trail('b', wander(f(2.5, -7), B(3, VE - 1.5), 14, 6, 3), '階段へ向かう足跡', note='野営から石段へ', w=3.2, s_=1., lanes=2); trail('b', wander(f(-9, -4), f(-44, -40), 14, 5, 6), 'らくだの足跡', name='camel', note='谷から来た', w=2.6, s_=1., lanes=2); yard(*T0, 5.6); yard(*f(-7.5, -3.6), 4.2, .7); trail('b', wander(B(9, VE - 2), B(15, VE - 60), 14, 5, 5), None, 'many', w=4.6, s_=1.); kerb(ROADS[-1]['pts'], 4.6, .8)
q = [B(1.5 + .3 * i, -PD / 2 - k * run) for i, k in ((0, 9), (3, 12))]; put('b', 'p_point', *q[0], None, z=float(sz(-PD / 2 - 9 * run)) + .02, yaw=B.yaw + 185); put('b', 'p_walk', *q[1], None, z=float(sz(-PD / 2 - 12 * run)) + .02, yaw=B.yaw + 175); Z.mark('story', 'b/大アーチを見上げて指さす旅人と、火を囲んで待つ仲間', *q[0], z=zp - 2.4, r=8, note='二人が石段をのぼり、下では三人がお茶を飲む'); put('b', 'lamp_gnd', *B(.4, -PD / 2 - 9 * run), '石段の灯籠', z=float(sz(-PD / 2 - 9 * run)) + .02)
for k, (u, v) in enumerate(((-7, -11), (4, -10.5), (12.4, -10), (-1, -3))): u, v = SLAB[int(np.argmin(np.hypot(SLAB[:, 0] - u, SLAB[:, 1] - v)))]; put('b', ['pot_a', 'pot_b', 'cairn', 'basket_date'][k], *B(u, v), ['供えの壺', '青い壺', '道しるべの石積み', None][k], z=zp + .1)
for k in range(10): a = g.uniform(0, 6.28); X, Y = B(g.uniform(-22, 22), g.uniform(0, 12)); put('b', 'bird_f', X, Y, 'アーチをくぐる鳥' if k == 0 else None, z=zp + g.uniform(8, 48), yaw=g.uniform(0, 360), scale=1.4, dz=0)
Z.scatter(['grass_a', 'grass_b', 'shrub_a'], 260, (*B(0, -40), 85), density=lambda x, y: np.where(slope(x, y) < 15, .8, .15), slope=(0, 24), scale=(.6, 1.5)); Z.scatter(['rock_0', 'rock_1', 'rubble_3'], 220, (*B(0, -30), 80), scale=(.3, 1.), sink=.2)
# ================= c: 稜線の要塞・塔の列・隊商・離れオアシス =================
x, y = throw(16000, (-24.4, -21.6), (1400, 1640)); nd = need(x, y); z = H(x, y); i = int(np.argmax(z - 1.6 * nd - 1.2 * np.abs(polar(x, y)[0] + 23.0))); FO = (float(x[i]), float(y[i])); HM0 = float(np.clip(nd[i] + 2.5, 15, 24)); zt = float(z[i]) + HM0; FF = Fr(*FO, 38.); print('要塞', FO, polar(*FO), 'z', z[i], 'need', nd[i], '岩の頂', zt)
NT = 132; MA, MB = 58., 40.; ms = mesa(SEED + 3, MA, MB, HM0, 34., NT, talus=.16, step=4); rows = ms.P[:32 * NT].reshape(32, NT, 3); Z.block(*FO, MA * 1.25)
PHR = np.arctan2(rows[0][:, 1], rows[0][:, 0])
def mrad(t, zz):
    """岩の台の半径（局所角 t、頂から測った高さ zz）"""
    d = (PHR - t + PI) % (2 * PI) - PI; j = np.argsort(np.abs(d))[:2]; w = np.abs(d[j]).astype(float); w = (w[::-1] + 1e-6) / (w.sum() + 2e-6); return float(sum(k * np.interp(zz + HM0, rows[:, i, 2], np.hypot(rows[:, i, 0], rows[:, i, 1])) for i, k in zip(j, w)))
tv = -PI / 2 + np.array([-.30, .30, .95, 1.65, 2.45, 3.25, 3.95, 4.7, 5.35]); vt = [np.array([math.cos(t), math.sin(t)]) * mrad(t, -.5) * .90 for t in tv]; WH = 9.; TH, TRR = [15.5, 15.5, 19, 14, 21, 14.5, 17, 24, 13], [3.6, 3.6, 4.2, 3.6, 4.6, 3.6, 4., 4.6, 3.6]
# 岩の台は塔と城壁の外周より 4m 以上外へ出す（極角ごとの必要半径を渡して作り直す）
ca_ = np.linspace(0, 2 * PI, 49)[:-1]; rq = np.concatenate([v + (r * 1.08 + 4.4) * np.c_[np.cos(ca_), np.sin(ca_)] for v, r in zip(vt, TRR)] + [vt[k] + (vt[(k + 1) % 9] - vt[k]) * t + 5.4 * np.c_[np.cos(ca_), np.sin(ca_)] for k in range(9) for t in np.linspace(0, 1, 24)]); ms = mesa(SEED + 3, MA, MB, HM0, 34., NT, talus=.16, step=4, req=np.c_[np.arctan2(rq[:, 1], rq[:, 0]), np.hypot(*rq.T) / .965]); Z.proto('c_mesa', ms); Z.put('c_mesa', *FO, z=zt - HM0, yaw=FF.yaw); mr0 = mrad; rin = {}; rows_in = rows; rows = ms.P[:32 * NT].reshape(32, NT, 3)
m, pt = [], []
def fwall(a, b, h, t=1.7, mat='adobe', cr=True):
    d = b - a; L = float(np.hypot(*d)); an = math.degrees(math.atan2(d[1], d[0])); o = [box(L + .6, t * 1.25, 3, 0, mat, z=-2.6), box(L, t, h, 0, mat, taper=.18)] + ([K.crenel(L - .6, 1.15, .95, .55, .42, 'step', mat).move(0, -t / 2 + .38, h - .02)] if cr else []) + [box(.9, .8, h * .72, 0, mat, taper=.15).move(u, -t / 2 - .2, 0) for u in np.arange(-L / 2 + 5, L / 2 - 4, 6.2)] + [box(.3, .14, 1.2, 0, 'shade').move(u, -t / 2 + .06, h * .62) for u in np.arange(-L / 2 + 2.2, L / 2 - 1, 6.2)] + [cyl(.1, 1.1, 6, mat='wood').rot('x', 90).move(u, -t / 2 + .3, h * .84) for u in np.arange(-L / 2 + 1.5, L / 2 - 1, 1.55)]; return join(o).rot('z', an).move(*(a + b) / 2, 0)
for k in range(9):
    a, b = vt[k], vt[(k + 1) % 9]
    if k == 0: # 門楼
        d = (b - a) / np.hypot(*(b - a)); c = (a + b) / 2; an = math.degrees(math.atan2(d[1], d[0])); gw = K.wall(10, 13, 5., [dict(x=0, z=0, w=4.2, h=6.4, kind='pointed')], 'adobe_pale').move(0, .6, 0) + box(10.2, 5.2, 3, 0, 'adobe_pale', z=-2.98).move(0, .6, 0) + K.crenel(9.8, 1.2, .9, .5, .45, 'step', 'adobe_pale').move(0, -1.6, 13) + K.frame(4.2, 6.4, 'pointed', .6, .5, 'plaster').move(0, -1.95, 0) + join([box(.95, .3, .95, .04, 'tile_turq').move(0, 0, -.47).rot('y', 45).move(u, -1.95, 9.9) for u in (-3.6, -2.2, -.75, .75, 2.2, 3.6)]) + K.door(4.2, 6.4, 'pointed', open_deg=38).move(0, .4, 0) + join([K.window(.9, 1.5, 'pointed', cell=.3).move(u, -1.95, 11) for u in (-2.6, 0, 2.6)]); m += [gw.rot('z', an).move(*c, 0), fwall(a, c - d * 4.9, WH), fwall(c + d * 4.9, b, WH)]; pt.append(dict(name='gate', type='door', pos=(c[0], c[1], 3.2), size=(4.2, 6.4, .5), yaw=an, movable=dict(kind='door', axis_pos=(c[0] - 2.1 * d[0], c[1] - 2.1 * d[1], 0), axis_dir=(0, 0, 1), angle_deg=95), interact=dict(pos=(c[0], c[1] - 3.5, 1.2), action='open'))); GC = c
    else: m.append(fwall(a, b, WH + g.uniform(-.8, 1.2)))
    h, r = TH[k], TRR[k]; n_ = 15; tq = np.arange(n_) * 2 * PI / n_ + .2 * k; kq = g.random(n_) > .18; m.append(blocks(np.c_[a[0] + (r * 1.10) * np.cos(tq[kq]), a[1] + (r * 1.10) * np.sin(tq[kq]), g.uniform(-.25, .3, kq.sum())], np.c_[g.uniform(.9, 1.5, kq.sum()), np.full(kq.sum(), 2 * PI * r * 1.1 / n_ * .95), g.uniform(1., 1.7, kq.sum())], g, yaw=tq[kq], mat='rock_pale', chip=.42, jit=.08)); mt = ['adobe', 'adobe', 'adobe_pale'][k % 3]; m.append(mudtower(g, r, h, mt).move(*a, 0)); pt.append(dict(name=f'tower{k}', type='tower', pos=(a[0], a[1], h / 2), size=(2 * r, h, 2 * r)))
    if k in (2, 4, 7): m += [lathe([(r * .72, h + .1), (r * .70, h + 2.6)], 16, mt).move(*a, 0), K.dome(r * .76, 'pointed', 1, 18, ['tile_turq', 'plaster_rose', 'plaster'][k // 2 - 1 if k < 7 else 2], rings=9, finial='gold').move(*a, h + 2.5)] + [K.pane(.7, 1.5, 'pointed', .06, 'glass_warm').move(0, -r * .72, h + .8).rot('z', q).move(*a, 0) for q in range(0, 360, 60)]
Z.proto('fort', join(m), 'building', pt); put('c', 'fort', *FO, '稜線の要塞', 'landmark', 75, '岩の台に載る土の城。九つの塔、門へ巻き上がる坂道、奥の主塔', z=zt + .1, yaw=FF.yaw, dz=16); print('要塞の壁', join(m).ntri())
# 主塔と郭の中の家
kp, kpt = [], []; q = [dict(x=u, z=z0, w=1., h=1.9, kind='pointed') for z0 in (5.5, 10.) for u in (-5.4, -1.8, 1.8, 5.4)]; kp += [K.room(16, 12.5, 14.5, .6, q + [dict(x=0, z=0, w=2., h=3.4, kind='pointed')], [], q[:3], q[:3], 'adobe_pale', plinth=3, taper=.07, parapet=.9), K.crenel(14.4, 1., .8, .45, .35, 'step', 'adobe_pale').move(0, -5.6, 14.4), K.door(2., 3.4, 'pointed', studs=False).move(0, -5.95, 0)] + [K.window(1., 1.9, 'pointed', cell=.3).move(u['x'] * (1 - .07 * u['z'] / 14.5), -6.25 * (1 - .07 * (u['z'] + 1) / 14.5) + .02, u['z']) for u in q] + [K.window(1., 1.9, 'pointed', cell=.3).rot('z', 90 * s).move(s * 8 * (1 - .07 * (u['z'] + 1) / 14.5) - s * .02, s * u['x'], u['z']) for u in q[:3] for s in (-1, 1)]
q2 = [dict(x=u, z=1.6, w=1., h=2., kind='pointed') for u in (-2.6, 0, 2.6)]; kp += [K.room(10.5, 8.5, 8.2, .5, q2, q2, [q2[1]], [q2[1]], 'plaster', plinth=0, taper=.05, parapet=.8).move(0, .8, 13.4), K.crenel(9.6, .9, .7, .4, .3, 'round', 'plaster').move(0, -3., 21.5)] + [K.window(1., 2., 'pointed', cell=.3).move(u, -3.4 + .12, 15.) for u in (-2.6, 0, 2.6)] + [K.window(1., 2., 'pointed', cell=.3).rot('z', 90 * s).move(s * 5.1, .8, 15.) for s in (-1, 1)] + [lathe([(3.3, 20.6), (3.4, 20.8), (3.2, 21.), (3.15, 23.6), (3.5, 23.8), (3.4, 24.1)], 24, 'plaster').move(0, .8, 0), K.dome(3.3, 'onion', 1, 28, 'tile_turq', ribs=12, rings=14, finial='gold').move(0, .8, 24)] + [K.pane(.7, 1.6, 'pointed', .06, 'glass_warm').move(0, -3.2, 21.6).rot('z', a).move(0, .8, 0) for a in range(0, 360, 45)] + [(cyl(1.25, 9, 12, 1.1, 'adobe_pale') + K.dome(1.25, 'pointed', 1, 12, 'plaster_rose', rings=7, finial='gold').move(0, 0, 9)).move(sx * 6.4, sy * 4.8, 11.6) for sx in (-1, 1) for sy in (-1, 1)]
kpt = [dict(name='door', type='door', pos=(0, -6., 1.7), size=(2., 3.4, .3), movable=dict(kind='door', axis_pos=(-1, -6, 0), axis_dir=(0, 0, 1), angle_deg=95), interact=dict(pos=(0, -7.5, 1.2), action='open')), dict(name='lantern_room', type='lamp', pos=(0, .8, 22.4), size=(6, 2.6, 6), interact=dict(pos=(0, -3, 21.8), action='light'))] + [dict(name=f'win{k}', type='window', pos=(u['x'], -6.2, u['z'] + 1), size=(1., 1.9, .3), interact=dict(pos=(u['x'], -7, u['z']), action='open')) for k, u in enumerate(q)]; Z.proto('keep', join(kp), 'building', kpt); put('c', 'keep', *FF(-6, 9), '要塞の主塔', 'mid', 24, '重ね箱の館に青い玉ねぎ屋根', z=zt + .1, yaw=FF.yaw + 4, dz=12)
min_ = lambda t: .90 * min(mrad(t, -.5), 56.)
inn = []; c = 0
while len(inn) < 12 and c < 6000:
    c += 1; t = g.uniform(0, 2 * PI); q = g.uniform(.1, .72) * min_(t); u, v = q * math.cos(t), q * math.sin(t)
    if math.hypot(u + 6, v - 9) > 17 and all(math.hypot(u - a, v - b) > 13.5 for a, b in inn) and math.hypot(u - 6, v + 8) > 13 and not (abs(u - GC[0]) < 6.5 and v < -6): inn.append((u, v)); X, Y = FF(u, v); j = int(g.integers(7)); yw = FF.yaw + 90 * int(g.integers(-1, 2)) + g.uniform(-8, 8); Z.put(HM[j], X, Y, z=zt + .12, yaw=yw, scale=.86, tint=tint(g.uniform(-.05, .05), 1.2, 60)); QN[('z', HM[j])] = zt + .1; dressing('c', HM[j], yw, X, Y, .5)
for k in range(9): t = g.uniform(0, 6.28); q = g.uniform(.25, .76) * min_(t); Z.put(['palm_n0', 'palm_n1', 'palm_n2'][k % 3], *FF(q * math.cos(t), q * math.sin(t)), z=zt + .1, yaw=g.uniform(0, 360), scale=g.uniform(.7, .95)) if all(math.hypot(q * math.cos(t) - a, q * math.sin(t) - b) > 7.5 for a, b in inn) and math.hypot(q * math.cos(t) + 6, q * math.sin(t) - 9) > 12 else None
for k in (0, 1, 4, 5): put('c', 'flagpole' if k % 2 == 0 else 'flagpole2', *FF(*vt[k]), '要塞の旗' if k == 0 else None, z=zt + [15.5, 15.5, 19, 14, 21, 14.5][k] + .3, yaw=196, dz=3, scale=1.2)
for n, u, v, a, nm in (('well', 6, -8, 20, '要塞の広場の井戸'), ('arbor', 14, -3, 80, None), ('carpet_tea', 14, -3, 80, None), ('jarstand', 12, -6, 0, '広場の壺売り'), ('p_basket', 11, -8, -60, '広場の人'), ('camel_sit', 2, -13, 40, None), ('camel_st', -1, -4, 120, None), ('sacks', 3, -4, 0, None), ('cart', -4, -9, 60, None), ('p_water', 4, -10.4, 150, None), ('hay', -8, -14, 0, None), ('lamp_post', 9, -13, 0, '広場の灯り'), ('fig', 9.6, -11.4, 0, None), ('pots', 5.6, -5.4, 0, None), ('goat_b', 0, -8, 30, None)): put('c', n, *FF(u, v), nm, z=zt + .02, yaw=FF.yaw + a, r=5, kind='small')
# 坂道: 門から岩の台を巻いて砂へ下りる
def ramp(t0, sgn, w=5.4, sl=.155):
    t, zz, P = t0, .0, []; R0 = float(np.hypot(*GC)); 
    for i in range(170):
        r = max(mrad(t, zz - 1.) * 1.0 + w * .5 + .4, R0 + 4) if i > 3 else R0 + 3 + 1.1 * i; u, v = r * math.cos(t), r * math.sin(t); X, Y = FF(u, v); P.append((u, v, zz)); gz = float(H(X, Y)) - zt
        if zz < gz + .1: break
        ds = 2.6; t += sgn * ds / r * (1 if i > 2 else .25); zz -= sl * ds if i > 3 else .12
    return np.array(P)
rp = min((ramp(math.atan2(GC[1], GC[0]), s) for s in (-1, 1)), key=len); k3 = np.ones(5) / 5; sm = rp.copy(); sm[2:-2, 0] = np.convolve(rp[:, 0], k3, 'valid'); sm[2:-2, 1] = np.convolve(rp[:, 1], k3, 'valid'); rp = sm; ot = np.sign(np.cross(np.r_[rp[8, :2] - rp[6, :2], 0], np.r_[-rp[7, :2], 0])[2])
io = -ot * 9.; C, S, YW = [], [], []
for i in range(1, len(rp) - 1, 1):
    d = rp[i + 1, :2] - rp[i - 1, :2]; L = np.hypot(*d) / 2; d = d / (2 * L); nr = np.array([d[1], -d[0]]) * ot; gz = float(H(*FF(*(rp[i, :2] + nr * 3)))) - zt
    for k in range(9):
        zc = rp[i, 2] - .75 - 1.5 * k
        if zc > gz - .8: q = rp[i, :2] + nr * (2.62 + .03 * k) + d * (L * .5 * (k % 2)); C.append((q[0], q[1], zc)); S.append((L + .02, .8, 1.46)); YW.append(math.atan2(d[1], d[0]))
pr = [(min(io, ot * 2.7), 0), (max(io, ot * 2.7), 0), (max(io, ot * 2.9), -15), (min(io, ot * 2.9), -15)]
rm = blocks(np.array(C), np.array(S), g, mat='rock_pale', yaw=np.array(YW), chip=.2, jit=.03, tint=.12) + K.sweep(rp, pr, mat='adobe_dark') + K.sweep(rp[1:], [(ot * 2.35 - .28, -.2), (ot * 2.35 + .28, -.2), (ot * 2.35 + .28, 1.05), (ot * 2.35 - .28, 1.05)], mat='adobe'); print('坂道の石', len(C)); Z.proto('c_ramp', rm, 'bridge'); Z.put('c_ramp', *FO, z=zt, yaw=FF.yaw); Z.mark('mid', 'c/要塞へのぼる坂道', *FF(*rp[len(rp) // 2, :2]), z=zt + rp[len(rp) // 2, 2] + 1, r=22, note='岩を巻く坂道と胸壁'); RE = FF(*rp[-1, :2]); print('坂道', len(rp), 'end', RE)
for t in np.arange(0, 6.28, .7): r = mrad(t, -HM0); X, Y = FF(r * 1.12 * math.cos(t), r * 1.12 * math.sin(t)); dune('c', X, Y, 17, 8, FF.yaw + math.degrees(t) + 90, g.uniform(2, 4.4), '岩すその吹きだまり' if t == 0 else None, '岩の台の裾へ吹き上げた砂')
for k in range(46): t = g.uniform(0, 6.28); r = mrad(t, -HM0) * g.uniform(1.12, 1.62); X, Y = FF(r * math.cos(t), r * math.sin(t)); Z.put(f'rockr_{int(g.choice(3, p=[.55, .32, .13]))}', X, Y, yaw=g.uniform(0, 360), scale=g.uniform(.6, 1.4), sink=.3) if min(np.hypot(*(rp[:, :2] - [r * math.cos(t), r * math.sin(t)]).T)) > 6.5 else None
dist_mesa = lambda x, y: np.array([math.hypot(*q) - mrad(math.atan2(q[1], q[0]), -HM0) for q in zip(*FF.inv(np.asarray(x), np.asarray(y)))])
# 坂道をのぼる人・荷
for k, (n, j, o) in enumerate((('p_basket', .15, .6), ('donkey', .3, -.5), ('p_lead', .33, .4), ('p_water', .62, .2), ('p_staff', .06, -1.2))): i = int(j * (len(rp) - 2)); a, b = rp[i], rp[i + 1]; d = b - a; d = -d; X0, Y0 = FF(a[0], a[1]); D = np.array(FF(*b[:2])) - np.array([X0, Y0]); put('c', n, X0 + o, Y0 + o * .4, ['坂をのぼる人', None, None, '水を運ぶ人', '門番'][k], z=zt + a[2] - .02, yaw=head(*(-D)), dz=1)
# 要塞の足もとの村
x, y = throw(6000, tuple(polar(*FO)[0] + np.array([-5, 5.5])), tuple(polar(*FO)[1] + np.array([-160, 120]))); dO = np.hypot(x - FO[0], y - FO[1]); s = np.where((dO > 84) & (dO < 165) & (slope(x, y) < 14) & Z.free(x, y), 10 * np.exp(-need(x, y) / 12) - .03 * np.hypot(x - RE[0], y - RE[1]) - .15 * slope(x, y) + g.uniform(0, 7, len(x)), -np.inf); CV = greedy(x, y, s, 15, 18, [(*RE, 12)]); cs = []
for k, (X, Y) in enumerate(CV[:11]): yw = yaw_down(X, Y); hut('c', int(g.integers(7)), X, Y, yw, g.uniform(.9, 1.05), .9 if k < 7 else .4, 'ふもとの家' if k == 1 else None, '要塞の足もとの小さな村'); cs.append((X, Y, yw))
for (X, Y), n, nm, nt in zip(CV[11:], ('well', 'granary_2', 'cart', 'arbor'), ('ふもとの井戸', '小さな穀物倉', 'ふもとの荷車', None), ('要塞の村の井戸', '丸い土の倉', '荷を積んだ車', None)): put('c', n, X, Y, nm, 'mid', 8, nt, foot=1.5, yaw=yaw_down(X, Y), dz=2); Z.block(X, Y, 6)
for k, (X, Y) in enumerate(greedy(x, y, np.where(Z.free(x, y) & (dO < 170) & (slope(x, y) < 16), g.random(len(x)), -np.inf), 26, 6.)): Z.put(['palm_n0', 'palm_n1', 'palm_n1', 'palm_n2', 'shrub_a', 'fig'][k % 6], X, Y, yaw=g.uniform(0, 360), scale=g.uniform(.8, 1.2)); Z.block(X, Y, 1)
for n, j, u, v, nm in (('lamp_post', 0, 3.4, -11, '道の灯り'), ('laundry', 1, -8, -3, '洗濯物'), ('goat_a', 2, 2, -11, 'やぎ'), ('goat_b', 2, 3.6, -12, None), ('p_walk', 0, -1, -12, 'ふもとの人'), ('mat_date', 3, 4, -11, '干しなつめ'), ('hay', 4, 8, 3, '干し草'), ('waterskin', 5, 3, -10.6, '革の水袋'), ('flagpole2', 3, -7, -8, '村の旗')): X, Y = Fr(*cs[j])(u, v); put('c', n, X, Y, nm, yaw=196 if 'flag' in n else cs[j][2] + 20)
for q in cs: f = Fr(*q); road([f(-4.6, -9.6), f(0, -10.2), f(4.8, -9.4)], 5., .85, 'many')
wq = [(X, Y, yaw_down(X, Y)) for X, Y in CV[11:]]; mc = np.mean([q[:2] for q in cs] + [RE], 0); nc_ = network(mc, float(max(math.hypot(q[0] - mc[0], q[1] - mc[1]) for q in cs + [RE])) + 40, [RE], [Fr(*q)(0, -4.4) for q in wq] + sorted([Fr(*q)(0, -9.4) for q in cs], key=lambda q: math.hypot(q[0] - RE[0], q[1] - RE[1])), [(Fr(*q), *HW) for q in cs] + [(X, Y, 3.) for X, Y, _ in wq], 2.)
for k, q in enumerate(nc_): road(q, 4.2 if k < 4 else 3., 1., 'many' if k < 4 else 'foot', 2)
HS = cs; [kerb(q, 4.2 if k < 4 else 3., .8 if k < 4 else .5) for k, q in enumerate(nc_)]; [yard(X, Y, 4.6) for X, Y, _ in wq]; yard(*RE, 6.5); print('ふもとの踏み道', len(nc_))
# 風車の丘: 見える稜線の上（need が最も小さい所）
for k in range(2): m, p_ = windmill(k, [11., 12.5][k], [3.1, 3.4][k], [8, 6][k]); Z.proto(f'mill_{k}', m, 'building', p_)
def ridge(az, d, n, mind, far=0., occ=(), w=1., steep=20):
    x, y = throw(7000, az, d); nd = need(x, y); return greedy(x, y, np.where((slope(x, y) < steep) & Z.free(x, y), -w * nd - np.abs(H(x, y) - np.maximum(H(x + 9, y), H(x - 9, y))) * .3, -np.inf), n, mind, occ)
MI = ridge((-26.5, -23.4), (1190, 1300), 2, 30) + ridge((-13.4, -11.), (1190, 1300), 2, 32) + ridge((-20.5, -18.8), (1380, 1620), 1, 30)
for k, (X, Y) in enumerate(MI): put('c', f'mill_{k % 2}', X, Y, '風車の丘' if k == 0 else ('二つ目の風車' if k == 2 else None), 'mid', 18, '布の帆を張った白い風車', foot=3, yaw=40 + g.uniform(-12, 14), dz=9); Z.block(X, Y, 8); print('風車', polar(X, Y), need(X, Y))
f = Fr(*MI[0], 40); [put('c', n, *f(u, v), nm, yaw=40 + a) for n, u, v, a, nm in (('sacks', 3.4, -3.4, 0, '粉の袋'), ('sacks', 4.4, -2.6, 50, None), ('quern', -3.2, -4., 0, '石うす'), ('donkey', 2.2, -6.2, 60, 'ろば'), ('p_basket', .4, -5.6, 170, '粉ひきの人'), ('cart', -6.4, -5, 30, None), ('firewood', -4.6, -1.6, 90, '薪の束'))]
# 見張りの塔の列: 稜線の高みに。全て高さ・欠け・傾きが違う
TW = [(27, 4.2, 1., 'beacon'), (31, 4.6, 1., 'dome'), (24, 4., .62, ''), (29, 4.1, 1., 'roof'), (33, 4.8, 1., 'beacon'), (26, 4.4, .45, ''), (30, 4.3, .8, '')]
for k, (h, r, p, tp) in enumerate(TW): m, pt = stone_tower(g, h, r, p, tp); Z.proto(f'stower_{k}', m, 'tower', pt, coll='cylinder')
x, y = throw(26000, (-36, -5.2), (1180, 3400)); zz = H(x, y); a8 = np.linspace(0, 2 * PI, 9)[:-1]; pk = np.all([zz > H(x + 22 * math.cos(a), y + 22 * math.sin(a)) - .4 for a in a8], 0) & (Z.T.rock(x, y, zz) < .1) & (slope(x, y) < 16) & Z.free(x, y); x, y, zz = x[pk], y[pk], zz[pk]; nd = need(x, y); az_, d_ = polar(x, y); occ = [(*FO, 190)] + [(X, Y, 60) for X, Y in MI] + [(B.x, B.y, 220)]
vis = greedy(az_ * 30, d_ * .12, np.where(nd < 24, -nd, -np.inf), 15, 34); S1 = []
for a, d in vis: X, Y = TR.bearing(a / 30, d / .12); S1.append((float(X), float(Y))) if all(math.hypot(X - u, Y - v) > r for u, v, r in occ) else None
S2 = greedy(x, y, np.where(nd < 60, g.random(len(x)) - nd * .004, -np.inf), 9, 260, occ + [(X, Y, 200) for X, Y in S1]); print('塔', len(S1), len(S2), [(round(float(polar(*p)[0]), 1), int(polar(*p)[1]), round(float(need(*p)[0]), 1)) for p in S1])
for k, (X, Y) in enumerate(S1 + S2):
    j = [0, 1, 3, 2, 4, 6, 5][k % 7]; n0 = float(need(X, Y)[0]); hh = TW[j][0] * TW[j][2]; j = j if n0 < hh - 5 or n0 > 27 else [1, 4][k % 2]; sc = g.uniform(.9, 1.12); put('c', f'stower_{j}', X, Y, {0: '稜線の見張り塔', 1: '二つ目の見張り塔', 3: '崩れた見張り塔'}.get(k), 'mid', 24, '石積みの塔が稜線づたいに火をつなぐ', foot=3.6, sink=.2, scale=(sc, sc, sc * g.uniform(.9, 1.2)), rot=(g.normal(0, 1.4), g.normal(0, 1.4), 40 + g.uniform(-40, 40)), dz=12, tint=tint(g.uniform(-.05, .04), 1.3, g.uniform(40, 75))); Z.block(X, Y, 9)
    if k < 12: dune('c', X - 6, Y - 1.2, 9, 5, 190 + g.uniform(-15, 15), g.uniform(1.4, 3.), '塔の風下の吹きだまり' if k == 0 else None, '塔の陰に伸びる砂の尾')
    if TW[j][2] < 1 or k % 3 == 0: [Z.put(f'rubble_{int(g.integers(4))}', X + g.normal(0, 7), Y + g.normal(0, 7), rot=tuple(g.uniform(-25, 25, 3) * [1, 1, 7]), sink=g.uniform(.1, .6)) for _ in range(9)]
X, Y = S1[0]; f = Fr(X, Y, 40); [put('c', n, *f(u, v), nm, yaw=40 + a) for n, u, v, a, nm in (('p_staff', 2.6, -7.4, 10, '塔の番人'), ('campfire', 4.6, -8.2, 0, '番人のたき火'), ('ladder', 4.4, -2.6, 0, 'はしご'), ('firewood', 6.2, -6.6, 40, None), ('pots', -4.2, -6, 0, '番人の壺'), ('camel_sit', 8.6, -9, -50, '番人のらくだ'), ('cairn', -7, -8, 0, '道しるべの石積み'))]
q = next((p for k, p in enumerate(S1) if k == 3), S1[-1]); Z.mark('trace', 'c/崩れ落ちた塔の石', *q, r=12, note='塔の足もとに散る石')
# 岩の塔: 風と砂に削られた柱。二つ三つ寄り添う
for k in range(4): Z.proto(f'spire_{k}', spire(50 + k, [13, 15, 11, 18][k], [62, 48, 74, 38][k]), None)
DN = []
def spz(name, x, y, foot, yaw, sc):
    """岩の塔の置く高さ: 崖錐の裾の輪が、斜面の下手でも全周 1m 以上砂に入るまで下げる"""
    a = np.linspace(0, 2 * PI, 9)[:-1]; z = float(H(x + foot * np.cos(a), y + foot * np.sin(a)).min()); P = Z.protos[name]['mesh'].P * np.asarray(sc, float); P = P[P[:, 2] < P[:, 2].min() + .02 * np.ptp(P[:, 2])]; X, Y = Fr(x, y, yaw)(P[:, 0], P[:, 1]); d = max(0., float((z + P[:, 2] - H(X, Y)).max()) + 1.); DN.append(d); return z - d
x, y = throw(9000, (-33, -5.4), (1900, 3400)); zz = H(x, y); nd = need(x, y); az_, d_ = polar(x, y); s = np.where((nd < 48) & (Z.T.rock(x, y, zz) < .1), -.35 * nd + 4 * np.sin(az_ * 1.3), -np.inf); SP = [TR.bearing(a / 30, d / .1) for a, d in greedy(az_ * 30, d_ * .1, s, 7, 95)]; ks = 0
for X, Y in SP:
    X, Y = float(X), float(Y)
    if any(math.hypot(X - u, Y - v) < 90 for u, v in S1 + S2): X, Y = X + 90, Y + 60
    n0 = float(need(X, Y)[0]); j = int(g.integers(4)); H0 = [62, 48, 74, 38][j]; RT = tuple(g.uniform(.94, 1.0) * np.array([1., 1., 1.])); sz_ = max(.75, (n0 + g.uniform(26, 44)) / H0); yw, sc_ = g.uniform(0, 360), (min(sz_, 1.25) * .72, min(sz_, 1.25) * .72, sz_); put('c', f'spire_{j}', X, Y, None, z=spz(f'spire_{j}', X, Y, 8, yw, sc_), yaw=yw, scale=sc_, tint=RT); Z.block(X, Y, 24); Z.mark('mid', f'c/岩の塔{ks or ""}', X, Y, z=H(X, Y) + H0 * sz_ * .5, r=50, note='層の縞が出た岩の柱'); ks += 1
    for i in range(int(g.integers(1, 3))): a = g.uniform(0, 6.28) if i == 0 else a + g.uniform(1.6, 3.); j2, yw = int(g.integers(4)), g.uniform(0, 360); sc_ = np.array([.6, .6, g.uniform(.4, .7)]) * min(sz_, 1.3); q = X + 27 * math.cos(a), Y + 27 * math.sin(a); Z.put(f'spire_{j2}', *q, z=spz(f'spire_{j2}', *q, 6, yw, sc_), yaw=yw, scale=sc_, tint=RT)
    for i in range(9): a = g.uniform(0, 6.28); r = g.uniform(18, 42); Z.put(f'rockr_{int(g.integers(3))}', X + r * math.cos(a), Y + r * math.sin(a), yaw=g.uniform(0, 360), scale=g.uniform(.6, 1.6), sink=.4, tint=RT)
print('岩の塔の裾を下げた量', [round(q, 1) for q in DN]); print('岩の塔', [(round(float(polar(*p)[0]), 1), int(polar(*p)[1])) for p in SP])
# 離れオアシス: 平らなくぼ地。椰子の頂が見える所を優先
x, y = throw(5000, (-34, -5.5), (1200, 3300)); s = np.where((slope(x, y) < 6) & Z.free(x, y) & (Z.T.rock(x, y, H(x, y)) < .1), -relief(x, y, 8) * 1.2 - np.clip(need(x, y) - 7, 0, 25) * .12, -np.inf); s[(polar(x, y)[1] > 2000)] += 1.2; xo, yo = throw(9000, (-32, -8.5), (1150, 1900)); nO = need(xo, yo); O1 = greedy(xo, yo, np.where((slope(xo, yo) < 12) & Z.free(xo, yo) & (nO < 11.5), -2.4 * relief(xo, yo, 7) - .45 * nO, -np.inf), 2, 215, [(*FO, 150), (B.x, B.y, 200)] + [(X, Y, 55) for X, Y in S1 + S2] + [(X, Y, 34 if k == 0 else 15) for k, (X, Y) in enumerate(MI)]); OS = O1 + greedy(x, y, s, 6 - len(O1), 330, [(*FO, 200), (B.x, B.y, 260)] + [(X, Y, 330) for X, Y in O1] + [(X, Y, 55) for X, Y in S1 + S2] + [(X, Y, 34 if k == 0 else 15) for k, (X, Y) in enumerate(MI)]); print('離れオアシス', [(round(float(polar(*p)[0]), 1), int(polar(*p)[1]), round(float(need(*p)[0]), 1)) for p in OS])
for k, (X, Y) in enumerate(OS):
    r = g.uniform(6, 9.5); np_ = int(g.integers(22, 34)); dig(X, Y, r, 20 + k); a = g.uniform(0, 6.28) + np.linspace(0, 2 * PI, 49)[:-1]; a = np.tile(a, 12); ra = r * np.repeat(np.linspace(2.9, 6.8, 12), 48); cx, cy = X + ra * np.cos(a), Y + ra * np.sin(a); j = int(np.argmin(np.maximum(relief(cx, cy, 9.), .4) + .22 * (ra / r - 2.9) + 9. * ~clear(cx, cy, 5.))); a = float(a[j]); f = Fr(float(cx[j]), float(cy[j]), math.degrees(a) - 90)
    if k < 4 and k % 2 == 0: print('天幕の場所', k, '高低差', level(*f(0, 2.4), 15., 11.6, f.yaw, 5.))
    Z.block(*f(0, 4.4), 8.6); Z.block(*f(0, -2.4), 6.); oasis('c', X, Y, r, 20 + k, np_, f'離れオアシス{k or ""}', note='砂丘のくぼみの泉と椰子', rp=3.6)
    yard(*f(0, -3), 4.6); a_ = math.atan2(f(0, 0)[1] - Y, f(0, 0)[0] - X); road([f(0, -5), (X + (PD_[20 + k][2](a_) + 1.2) * math.cos(a_), Y + (PD_[20 + k][2](a_) + 1.2) * math.sin(a_))], 1.4, .9, 'foot', 2)
    if k < 4: X2, Y2 = f(0, 5); hut('c', int(g.integers(7)), X2, Y2, yaw_down(X2, Y2), .9, .7) if k % 2 else [put('c', n, *f(u, v), nm if k == 0 else None, yaw=f.yaw + b) for n, u, v, b, nm in (('tent_a', 0, 4, 0, '泉のほとりの天幕'), ('campfire', 0, -3.4, 0, None), ('p_tea', 1.5, -3.4, -90, '泉で休む人'), ('p_tea2', -1.5, -3.6, 90, None), ('camel_sit', 7, -1, -40, None), ('camel_st', -7.6, 0, 70, 'らくだ'), ('pots', 3.4, 0, 0, None), ('rugs', -5.6, 5, 90, None))]
    else: [put('c', n, *f(u, v), None, yaw=f.yaw + b) for n, u, v, b in (('goat_a', 0, 0, 20), ('goat_b', 2, 1, 120), ('p_staff', -2, 1, 200), ('camel_st', 4, -2, 60))]
# 隊商: 見える稜線を動的計画法でたどる。先頭は灯籠と杖、しんがりが物語
def ridgeline(az0, az1, d0, d1, up=0., da=.12, nd_=70):
    az = np.arange(az0, az1, da); d = np.linspace(d0, d1, nd_); AA, DD = np.meshgrid(az, d, indexing='ij'); X, Y = TR.bearing(AA, DD); N = need(X.ravel(), Y.ravel()).reshape(X.shape); sl = slope(X.ravel(), Y.ravel()).reshape(X.shape); c = np.minimum(N, 12) + np.maximum(sl - 22, 0) * .3 - up * H(X, Y) + (~Z.free(X.ravel(), Y.ravel()).reshape(X.shape)) * 40; dd = np.abs(d[:, None] - d[None]) * .16; J = c[0]; bk = []
    for i in range(1, len(az)): q = J[None] + dd; b = q.argmin(1); bk.append(b); J = q[np.arange(nd_), b] + c[i]
    j = int(J.argmin()); path = [j]
    for b in bk[::-1]: path.append(int(b[path[-1]]))
    path = np.array(path[::-1]); dp = np.convolve(np.pad(d[path], 4, 'edge'), np.ones(9) / 9, 'valid'); X, Y = TR.bearing(az, dp); return np.c_[X, Y], float(J.min() / len(az)), N[np.arange(len(az)), path]
def walkable(nm, a, nr, ya, sc_, r=2.6):
    """列から左右 r m の中で、横に傾かず足裏もそろう位置"""
    W = np.linspace(-r, r, 27); q = [plant(nm, *(a + nr * w), ya, sc_) for w in W]; return float(W[int(np.argmin([t[3] + 60 * t[2] + 1.2 * abs(w) + 3. * float(need(*(a + nr * w))[0]) for t, w in zip(q, W)]))])
def caravan(pts, n, mark, note, start=0., kind='mid', tail=10.1):
    """2〜3頭ずつ綱でつながる固まりと、その間のあき。人は固まりの先か脇を歩く"""
    p = np.asarray(pts); s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; at = lambda q: np.array([np.interp(q, s, p[:, 0]), np.interp(q, s, p[:, 1])]); q0 = s[-1] - 6 - start; of, gi, c, i = [0.], [0], 0., 0
    while len(of) < n:
        i += 1; m = int(g.choice([2, 3, 3])); c += g.uniform(6.2, 11.5) if i > 1 else 4.4
        for j in range(m): c += 0 if j == 0 else g.uniform(3.3, 4.2); of.append(c); gi.append(j)
    of = [q for q in of[:n] if q0 - q > tail + 3.9]; gi = gi[:len(of)]; md = at(q0 - of[len(of) // 2])
    for k, (o_, j) in enumerate(zip(of, gi)):
        a, b = at(q0 - o_), at(q0 - o_ + .8); w = g.normal(0, .35); d = (b - a) / .8; nr = np.array([-d[1], d[0]]); nm = 'p_lead' if k == 0 else ['camel_w1', 'camel_w2', 'camel_w1', 'camel_w3', 'camel_w2'][int(g.integers(5))]; ya, sc_ = head(*(b - a)) + g.uniform(-7, 7), 1 if k == 0 else g.uniform(.90, 1.08); w = w if k == 0 else walkable(nm, a, nr, ya, sc_); put('c', nm, *(a + nr * w), None, yaw=ya, scale=sc_, tint=tint(g.uniform(-.10, .06), 1.3, g.uniform(45, 75)))
        if k and j == 0: e = a + d * 2.9 + nr * g.uniform(-.9, .9); put('c', ['p_walk', 'p_staff', 'p_water', 'p_walk'][k % 4], *e, None, yaw=head(*(b - a)) + g.uniform(-12, 12))
    road(p[s <= q0 + 2][::6] if len(p) > 40 else p[s <= q0 + 2], 2.7, .95, 'camel', 3); Z.mark(kind, f'c/{mark}', *md, r=max(20, of[-1] * .36), note=note); return at, q0 - of[-1] - 3.9
best = [(*ridgeline(a0, a1, d0, d1, .12), (a0, a1, d0, d1)) for a0, a1, d0, d1 in ((-9.6, -3.05, 860, 1035), (-27.6, -23.2, 480, 560))]; print('隊商の稜線', [(round(q[1], 2), q[3]) for q in best])
pA = best[0][0]; sA = np.r_[0, np.cumsum(np.hypot(*np.diff(pA, axis=0).T))]; tl = np.arange(10, max(sA[-1] - 60, 12), 2.); ok = need(np.interp(tl - 9, sA, pA[:, 0]), np.interp(tl - 9, sA, pA[:, 1])) + need(np.interp(tl, sA, pA[:, 0]), np.interp(tl, sA, pA[:, 1])); hd = np.minimum(sA[-1] - 6, tl + 30 * 5.3); b = int(np.argmax((hd - tl) - 60 * np.minimum(ok, 9))); nA = int((hd[b] - tl[b]) / 5.3); print('先頭の隊商', nA, '頭 しんがりの need', ok[b]); at, qe = caravan(pA, nA, '稜線をゆく隊商', '長い列のらくだが朝の稜線を都へ向かう', start=sA[-1] - 6 - hd[b], tail=tl[b]); qe = tl[b]; e = at(qe - 9); e2 = at(qe - 1); X, Y = e
put('c', 'p_basket', X, Y, None, yaw=head(*(e2 - e)) + 180); put('c', 'dates_sp', X - 1.2, Y - .2); put('c', 'sherds', *at(qe - 11.5)); d = (e2 - e) / np.hypot(*(e2 - e)); nr = np.array([-d[1], d[0]]); q = [(at(t), walkable('camel_w3', at(t), nr, head(*d) + o, 1.), o) for t in np.arange(qe - 5.5, qe - 1.9, .6) for o in (-20, 0, 25)]; q = min(q, key=lambda t: (lambda m: 60 * m[2] + m[3] + .5 * abs(m[0][0]))(plant('camel_w3', *(t[0] + nr * t[1]), head(*d) + t[2]))); put('c', 'camel_w3', *(q[0] + nr * q[1]), None, yaw=head(*d) + q[2]); Z.mark('story', 'c/隊商のしんがり、落とした荷を拾いに戻る人', X, Y, r=7, note='割れた壺とこぼれたなつめ、立ち止まって待つらくだ'); Z.mark('trace', 'c/隊商の足跡', *at(qe + 5), r=6, note='稜線に残る大きな足跡の帯'); trail('c', [at(q) for q in np.linspace(qe - 9, qe - 1, 4)], None)
pB = best[1][0]; caravan(pB, 14, '二つ目の隊商', '村へ入る小さな隊商')
a = np.radians(np.arange(-100, 60, 8.)); qx, qy = RE[0] + 125 * np.cos(a), RE[1] + 125 * np.sin(a); Wl = [(Fr(*q), *HW) for q in cs] + [(X, Y, 3.) for X, Y, _ in wq]; ps = [network(np.array(RE), 140., [RE], [(float(u), float(v))], Wl, 2.)[0] for u, v in zip(qx, qy)]; st = [float(np.percentile(np.abs(np.diff(H(*q.T))) / np.hypot(*np.diff(q, axis=0).T), 85)) for q in ps]; t = ps[int(np.argmin(st))]; print('要塞への道の勾配', round(min(st), 2)); caravan(t, 18, '要塞へ入る隊商', '坂道の下へ着いた列'); a = np.tile(np.arange(0, 6.28, .2), 6); q = np.repeat(np.linspace(11, 34, 6), 32); cx, cy = RE[0] + q * np.cos(a), RE[1] + q * np.sin(a); td = np.array([np.hypot(*(t - [u, v]).T).min() for u, v in zip(cx, cy)]); i = int(np.argmin(relief(cx, cy, 7.) + .05 * q + 9. * ~clear(cx, cy, 5.5) + 9. * (td < 8) + 9. * (dist_mesa(cx, cy) < 4))); X, Y = float(cx[i]), float(cy[i]); print('荷おろし場 高低差', level(X + 1, Y - 1, 13., 8., 0, 4.)); [put('c', n, X + u, Y + v, nm, yaw=a) for n, u, v, a, nm in (('bundle', 0, 0, 20, 'おろした荷'), ('sacks', 2, -1, 0, '麦の袋'), ('saddle', -1.6, -1.4, 40, '鞍'), ('camel_sit', 5, 2, 60, 'すわるらくだ'), ('chest', 1, -2.6, 10, '木箱'), ('basket_fruit', -2.6, .6, 0, '果物の籠'), ('trough', 6, -4, 30, '水ぶね'), ('lamp_gnd', 2.6, .8, 0, '荷の番の灯籠'), ('jarstand', -4, -2.4, 30, '壺の棚'))]
t = wander((RE[0] + 3, RE[1] - 6), (RE[0] + 95, RE[1] - 60), 20, 9, 12); trail('c', t, '坂道の下の轍', 'cart', '荷車が通いつめた二すじ')
Z.scatter(['grass_a', 'grass_b', 'rock_0', 'rock_1'], 240, (*FO, 170), slope=(0, 24), scale=(.6, 1.4))
for q in ROADS: Z.path(q['pts'], q['w'], q['s_'], q['tracks'], q['lanes'], q.get('fade', True))
print('踏み道', len(ROADS)); assert not [n for n in Z.protos if n in ('foot', 'pad', 'stain')]
for n, p in Z.protos.items(): assert all(isinstance(q, str) for q in p['mesh'].names), n + ' の材質名が文字列でない'
settle(); Z.save()

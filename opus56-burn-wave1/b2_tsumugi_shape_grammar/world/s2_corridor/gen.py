"""S2 回廊と左の庭：python3 world/s2_corridor/gen.py → cache/s2.json。部品（cols/arches/base/small/garden）を一度だけ彫り、文法で並べる。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from small import *
from multiprocessing import Pool
b = Bag('s2', '回廊と左の庭'); g = Grammar(b, seed=20); rg = np.random.default_rng(77)
b.mat('s2_silk', **dict(MATS['weed'], rough=.32, trans=.72, trans_col=lcl(.99, .012, 90), sheen=[.14, .13, .14]))
import garden
# ---- 部品の表：名前 → 彫る関数
PARTS = {**{f'柱_{n}': (lambda n=n: shaft(n)) for n in KINDS}, '柱_折': broken, **{f'座{i}': (lambda i=i: pedestal(i)) for i in range(3)}, **{f'頭{i}': (lambda i=i: capital(i)) for i in range(3)},
         **{f'弧{i}': (lambda i=i: arch_part(i)) for i in range(6)}, '弧_素': lambda: arch_part(0, True), '弧_素2': lambda: arch_part(4, True), '軒': cornice, **{f'胸壁{i}': (lambda i=i: parapet(i)) for i in range(3)}, **{f'尖{i}': (lambda i=i: pinnacle(i)) for i in range(4)},
         '天井0': lambda: vault(True, 0), '天井1': lambda: vault(True, 3), '天井2': lambda: vault(True, 1), '骨': skeleton, '楼窓': domewin, '肋': lambda: vault(False), **{f'屋根{i}': (lambda i=i: roof(i)) for i in range(3)}, **{f'楼{i}': (lambda i=i: lantern_dome(i)) for i in range(3)},
         **{f'床{i}': (lambda i=i: floor(i)) for i in range(4)}, '基壇': stylobate, '腰0': course, '腰1': lambda: course(1), '橋弧0': viaduct_arch, '橋弧1': lambda: viaduct_arch(1), **{f'脚{i}': (lambda i=i: pier(i)) for i in range(3)},
         **{f'貝{i}': (lambda i=i: shell_flat(i)) for i in range(7)}, **{f'珊{i}': (lambda i=i: coral(i)) for i in range(6)}, **{f'珊{6 + i}': (lambda i=i: coral([0, 1, 0, 4][i], [3, 4, 7, 5][i])) for i in range(4)}, **{f'岩{i}': (lambda i=i: rock(i)) for i in range(3)}, **{f'花{i}': (lambda i=i: flower(i)) for i in range(4)}, **{f'鉢{i}': (lambda i=i: pot(i)) for i in range(3)}, **{f'藻{i}': (lambda i=i: weed(i)) for i in range(3)},
         '長椅子': bench, '水盤': fountain, '燈籠': lantern, '燈柱': lamppost, '連0': lambda: swag(.75, 58), '連1': lambda: swag(1.25, 68, True, 2), '連2': lambda: swag(.42, 52, False, 3), **{f'幕{i}': (lambda i=i: drape(i)) for i in range(3)}, '像0': seahorse, '像1': dolphin, '像2': shellstatue, '扉': door, **{f'片{i}': (lambda i=i: rubble(i)) for i in range(4)}, '竪琴': harp, '壺': jar, '珠0': lambda: pearls(14), '珠1': lambda: pearls(6, .07, .2, 3), '珠2': lambda: pearls(30, .035, .24, 5), **garden.PARTS}
b.parts.update({n: [] for n in PARTS})            # 名前だけ先に登録（実体は最後にまとめて彫る）
def _carve(a):
    n, shear = a; k = PARTS[n](); B = []
    if shear: B = [(m, np.concatenate([x for x, _, _ in L]), np.concatenate([x for _, x, _ in L]), np.concatenate([x for _, _, x in L])) for m, L in k.b.items()]; k.b = {}
    return n, k.save(FILES[n]), B
def shear(M): R = np.asarray(M)[:, :, :3]; G = np.einsum('nki,nkj->nij', R, R); d = G[:, 0, 0][:, None, None]; return bool((np.abs(G / d - np.eye(3)) > 1e-3).any())
FILES = {n: 'p%03d' % i for i, n in enumerate(PARTS)}
POOL = Pool(3)                                   # 数値計算の並列が動き出す前に子を分ける（後だと fork が壊れる）
# ---- 骨格：回廊の中心線を 33 の柱間に割る
L_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(CORR, axis=0), axis=1))]; NB = 33
pt = lambda s: np.array([np.interp(s, L_, CORR[:, k]) for k in range(3)])
K = np.array([pt(s) for s in np.linspace(0, L_[-1], NB + 1)]); Tn = norm(np.gradient(K, axis=0) * [1, 0, 1]); Rt = np.stack([-Tn[:, 2], 0 * Tn[:, 0], Tn[:, 0]], 1)      # 進行(奥)向きと右手(参道側)
def node(i, side): return K[i] + Rt[i] * side * HW
def between(p, q, w=BAY, y=0.0, flip=False):
    """p→q を結ぶ斜交の変換：x=p→q（傾きは剪断で吸収）、y=上、z=水平な法線"""
    d = q - p; h = norm(d * [1, 0, 1]); z = np.cross(h, [0, 1., 0]) * (-1 if flip else 1); x = d / w * (-1 if flip else 1); return np.c_[x, [0, 1., 0], z, (p + q) / 2 + [0, y, 0]]
def tint(h, c=.018, l=1.0): t = lch(.9, c, h); return t / t.mean() * l
def sc(j, **a): return Scope((K[j] + K[j + 1]) / 2, s=(2 * HW, 9, np.linalg.norm(K[j + 1] - K[j])), a={'i': j, **a})
def frame(i): """柱間の床の枠：x=参道側、z=手前（奥が -z）""" ; c = (K[i] + K[i + 1]) / 2; d = K[i + 1] - K[i]; r = norm(Rt[i] + Rt[i + 1]); return np.c_[r, [0, 1., 0], -d / BAY, c]
def loc(i, x, y, z, yaw=0, s=1.0): """柱間 i の局所座標へ小物を置く変換（傾きは入れない）"""; F = frame(i); p = F[:, :3] @ np.array([x, y, z]) + F[:, 3]; r = np.degrees(np.arctan2(-F[2, 0], F[0, 0])); return TRS(p, r + yaw, s)
SKEL = lambda i: 1 < i < 11 or i % 3 == 0         # 骨組みの天井：姫の近くは多めに透かして、参道脇へ光を落とす
GP = {}                                          # 谷：柱間ごとの地面までの深さ
for i in range(NB): F = frame(i); q = np.array([F[:, :3] @ np.array([x, 0, z]) + F[:, 3] for x in (-3.3, 0, 3.3) for z in (-2.2, 0, 2.2)]); GP[i] = float((q[:, 1] - ground(q[:, 0], q[:, 2])).max())
HUES = [lambda l: tint(8, .012, l), lambda l: tint(300, .018, l), lambda l: tint(72, .008, l), lambda l: tint(205, .024, l), lambda l: tint(345, .012, l), lambda l: tint(285, .018, l)]     # 柱ごとのかすかな色み：桃・藤・乳・水・薔薇・菫（母は乳白）
def column(n, M, t=None, v=None): """柱＝座＋身＋頭（三つの部品を同じ変換で積む）"""; v = KINDS.index(n) % 3 if v is None else v; [b.put(q, M, t) for q in (f'座{v}', '柱_' + n, f'頭{v}')]
# ---- 規則
@g.rule('回廊')
def _(g, s):                                     # 棟（3〜5柱間）と楼を交互に
    i = 0; run = 4; TOWER.clear()
    while i < NB: n = min(run, NB - i); [g('柱間', sc(j, role='棟', k=j - i)) for j in range(i, i + n)]; i += n; run = int(g.rg.integers(3, 6)); i < NB and (TOWER.append(i), g('柱間', sc(i, role='楼', k=0))); i += 1
    for i in range(NB + 1): g('柱対', sc(min(i, NB - 1), i=i))
@g.rule('柱間')
def _(g, s): i = s.a['i']; g('足元', s); g('床', s); g('天井', s); g('側', s, side=1); g('側', s, side=-1); g('調度', s)
BIG, TOWER, last = [], [], [None]
@g.rule('柱対')
def _(g, s):
    i = s.a['i']; n = KINDS[0] if i % 2 == 0 else g.rg.choice([k for k in KINDS[1:] if k != last[0]], p=None); last[0] = n if i % 2 else last[0]
    for side in (-1, 1):
        if (i, side) == (7, -1): M = TRS(node(i, side), 40); b.put('柱_折', M); b.put('座0', M); b.put('頭0', M); continue
        column(n, TRS(node(i, side), np.degrees(np.arctan2(Tn[i, 0], Tn[i, 2])) + 90 * g.rg.integers(4)), HUES[(i * 2 + (side > 0) * 3 + i // 4) % 6](g.rg.uniform(.98, 1.02))); g('頂', s, i=i, side=side)
@g.rule('頂')
def _(g, s): i, side = s.a['i'], s.a['side']; v = 3 if i in TOWER or i - 1 in TOWER else [0, 1, 0, 2][i % 4]; b.put(f'尖{v}', TRS(node(i, side) + [0, HC + CT, 0], np.degrees(np.arctan2(Tn[i, 0], Tn[i, 2])), g.rg.uniform(1.0, 1.12) * (1.28 if v == 3 else 1)), tint(g.rg.uniform(-20, 60), .02))
@g.rule('床')
def _(g, s): i = s.a['i']; b.put(f"床{2 if s.a['role'] == '楼' else [0, 1, 0, 3][i % 4]}", frame(i), tint(g.rg.uniform(0, 360), .012))
@g.rule('足元', when=lambda s: GP[s.a['i']] < 3.4)
def _(g, s):                                     # 地面まで石積みを重ねる
    i = s.a['i']; b.put('基壇', frame(i)); y = -.33
    while y > -GP[i] - .3: b.put(f'腰{int(g.rg.integers(2))}', mul(frame(i), TRS([0, y, 0])), tint(g.rg.uniform(20, 90), .014, g.rg.uniform(.96, 1.02))); y -= .55
@g.rule('足元', when=lambda s: GP[s.a['i']] >= 3.4)
def _(g, s): b.put('基壇', frame(s.a['i'])); BIG.append(s.a['i'])
@g.rule('天井', when=lambda s: s.a['role'] == '楼')
def _(g, s): i = s.a['i']; M = mul(frame(i), TRS([0, HC, 0])); b.put('肋', M); r = np.degrees(np.arctan2(-M[2, 0], M[0, 0])); Q = TRS(M[:, 3] - [0, .12, 0], r); b.put(f'楼{i % 3}', Q); b.put('楼窓', np.stack([mul(Q, w) for w in DOMEWIN]))
@g.rule('天井', when=lambda s: s.a['role'] != '楼' and not SKEL(s.a['i']))
def _(g, s): i = s.a['i']; M = mul(frame(i), TRS([0, HC, 0])); b.put(f'天井{int(g.rg.integers(3))}', M); b.put(f'屋根{int(g.rg.integers(2))}', M, tint(g.rg.uniform(0, 60), .02))
@g.rule('天井', when=lambda s: s.a['role'] != '楼' and SKEL(s.a['i']))
def _(g, s): b.put('骨', mul(frame(s.a['i']), TRS([0, HC, 0])))
FULL = {3}                                       # 左側が扉・像・竪琴で埋まっている柱間（長椅子と鉢を重ねない）
ARCHSEQ = [0, 4, 0, 2, 5, 0, 1, 3]
@g.rule('側')
def _(g, s):
    i, side = s.a['i'], s.a['side']; M = between(node(i, side), node(i + 1, side), BAY, HC, flip=side < 0); t = tint(g.rg.uniform(-10, 70), .012)
    g('面', s, M=M, t=t); b.put('軒', M); b.put(f"胸壁{[0, 1, 0, 2][i % 4]}", M, t)
@g.rule('面', w=7)
def _(g, s): i = s.a['i']; b.put(f"弧{ARCHSEQ[(i + (s.a['side'] < 0) * 3) % 8]}", s.a['M'], s.a['t']); g('垂れ', s)
@g.rule('面', w=2.2, when=lambda s: s.a['side'] < 0 and s.a['i'] not in (6, 7))
def _(g, s): FULL.add(s.a['i']); b.put('弧_素', s.a['M'], s.a['t']); F = s.a['M']; b.put(f"像{g.rg.integers(3)}", loc(s.a['i'], -HW - .05, 0, 0, 90 + g.rg.uniform(-12, 12), 1.12), tint(g.rg.uniform(20, 90), .012)); [b.put(f'鉢{int(g.rg.integers(3))}', loc(s.a['i'], -HW - .1, 0, z, g.rg.uniform(0, 360), .8)) for z in (-1.15, 1.15)]
@g.rule('面', w=1.8, when=lambda s: s.a['side'] < 0 and s.a['i'] not in (6, 7))
def _(g, s):                                     # 透かしの扉：左右の扉が違う角度で開いている
    b.put('弧_素2', s.a['M'], s.a['t']); i = s.a['i']; FULL.add(i)
    for q, z in ((1, 1.72), (-1, -1.72)): a = g.rg.uniform(15, 75); b.put('扉', mul(loc(i, -HW, .0, z, 90), TRS(R=np.diag([1., 1, 1]) @ rot([0, 1, 0], a if q > 0 else 180 - a))))
@g.rule('垂れ', w=1.3)
def _(g, s): b.put(f"連{int(g.rg.integers(3))}", mul(s.a['M'], TRS([0, -.10, .10 * s.a['side']]))); g.rg.random() < .5 and b.put('連2', mul(s.a['M'], TRS([0, -.06, -.12])))
@g.rule('垂れ', w=.7, when=lambda s: s.a['side'] < 0)
def _(g, s): b.put(f"幕{int(g.rg.integers(3))}", loc(s.a['i'], -HW, HC - .1, 1.35, 90, (1, 1, 1)))
@g.rule('垂れ', w=1.0)
def _(g, s): pass
@g.rule('調度')
def _(g, s):
    i = s.a['i']; r = g.rg
    if i % 2 == 0 or s.a['role'] == '楼': b.put('燈籠', loc(i, 0, HC + RISE - .45, 0, r.uniform(0, 90)))
    if s.a['role'] == '楼': b.put('水盤', loc(i, -.2, 0, 0, 0, .95))
    elif r.random() < .55 and i not in FULL: b.put('長椅子', loc(i, -HW + .25, 0, r.uniform(-.3, .3), 90))
    for z in (-1, 1):
        if r.random() < .55: b.put(f'鉢{int(r.integers(3))}', loc(i, HW * (1 if i in FULL else r.choice([-1, 1])), 0, z * 1.25, r.uniform(0, 360), r.uniform(.85, 1.1)), tint(r.uniform(0, 360), .015))
g('回廊', Scope(K[0]))
# ---- 両端の妻面：横断のアーチ・軒・胸壁
for i, f in ((0, True), (NB, False)): M = between(node(i, -1), node(i, 1), BAY, HC, flip=not f); b.put('弧0', M); b.put('軒', M); b.put('胸壁0', M)
# ---- 谷：二柱間ごとの大アーチを二層、間に帯、橋脚を地面まで
@g.rule('橋')
def _(g, s):
    a, c = s.a['a'], s.a['c']; p, q = K[a], K[c]; M = between(p, q, 2 * BAY, -.70); mid = (p + q) / 2; gy = float(ground(mid[0], mid[2])); y = 0.; top = min(p[1], q[1]) - .7
    for t in range(2):
        if top + y - 1.6 < gy: break
        b.put(f"橋弧{t}", mul(M, TRS([0, y, 0])), tint(g.rg.uniform(20, 80), .012)); y -= 6.4
PIER = []
@g.rule('橋脚')
def _(g, s):
    i = s.a['i']; PIER.append(i); p = K[i]; yaw = np.degrees(np.arctan2(-(Tn[i, 2]), Tn[i, 0])); q = [ground(p[0] + x, p[2] + z) for x in (-2.6, 0, 2.6) for z in (-1.2, 0, 1.2)]; lo = float(np.min(q)); y = p[1] - .7; n = 0
    while y > lo - .4:
        for t in range(1):
            if n % 2 == 0: b.put('脚0', TRS([p[0], y - 0, p[2]], yaw, (.96, 3.5, .93))); y -= 5.6
            else: b.put('脚1', TRS([p[0], y, p[2]], yaw, (.98, 1, 1.0))); y -= .8
        n += 1
    b.put('脚2', TRS([p[0], lo + 1.15, p[2]], yaw, (1.0, 1, 1.0)))
if BIG:
    a0, a1 = min(BIG), max(BIG) + 1; J = list(range(a0, a1, 2)) + [a1]; [g('橋', Scope(K[a]), a=a, c=c) for a, c in zip(J[:-1], J[1:])]; [g('橋脚', Scope(K[a]), i=a) for a in J]; print('谷の柱間', a0, a1, '深さ', round(max(GP.values()), 1))
_t = np.linspace(0, L_[-1], 420); _j = (np.arange(.26, L_[-1] - .1, 1.52)[:, None] + np.array([-.03, -.012, 0, .012, .03])).ravel(); b.obj(steps(np.array([pt(s) for s in np.r_[_t, _j][np.argsort(np.r_[_t, _j])]])).save('steps')[0])       # 基壇の段は一筆で
garden.lay(b, g, rg, globals())
g.done()
garden.settle(b, PARTS)
garden.seat_floor(b, PARTS, [frame(i) for i in range(NB)], np.concatenate([K[:-1] + (K[1:] - K[:-1]) * t for t in np.linspace(0, 1, 9)]))
garden.sills(b, [frame(i) for i in range(NB)], K)
garden.curbs(b, [frame(i) for i in range(NB)])
used = {n for n in b.buf}
if __name__ == '__main__':
    names = [n for n in PARTS if n in used]
    with POOL as P:
        W_ = {}                                  # 描画核は球の配置を相似変換と仮定する → 剪断される部品の玉は世界座標へ焼き込む
        for n, sp, B in P.imap_unordered(_carve, [(n, shear(np.concatenate([m for m, _ in b.buf[n]]))) for n in names]):
            b.parts[n] = sp
            for m, X, r, c in B:
                for M, T in b.buf[n]:
                    for A, t in zip(M, T): W_.setdefault(m, []).append((n, xf(X, A), r * np.cbrt(np.linalg.det(A[:, :3])), c * t))
    for m, L in W_.items(): L.sort(key=lambda q: (q[0], *q[1][0])); spheres(f's2_w_{m}', np.concatenate([q[1] for q in L]), np.concatenate([q[2] for q in L]), np.concatenate([q[3] for q in L])); b.obj(dict(file=f's2_w_{m}', mat=m))
    for n in names:
        if not b.parts[n]: del b.buf[n]
    b.write()
    garden.unbury()

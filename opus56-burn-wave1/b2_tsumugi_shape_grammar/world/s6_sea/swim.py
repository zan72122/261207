"""6c 泳ぐ者の配置：導きの線（骨格）へ引き寄せられながら潮の渦に乗る粒の軌跡の上に、一匹ずつ向きを揃えて置く。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.s6_sea.common import *
from world.s6_sea.creatures import *
from world.s6_sea.common import _r, _f, _u
from scipy.spatial import cKDTree
import numba as nb
def keepout(P, pad=6):
    """主塔の輪郭・姫・画面を塞ぐ近さ を避ける（True=置いてよい）"""
    x, y, z = screen(P); front = z > .5; o = PALACE['o']; tw = []
    for h, r in ((8, 17), (40, 17), (62, 17), (90, 6)): q = screen(np.array([[o[0] - r, h, o[2]], [o[0] + r, h, o[2]]])); tw.append((q[1][0], q[0][0], q[0][1]))
    tw = np.array(tw)[::-1]; xl, xr = np.interp(y, tw[:, 0], tw[:, 1]), np.interp(y, tw[:, 0], tw[:, 2]); bad = front & (y > tw[0, 0] - pad) & (y < tw[-1, 0]) & (x > xl - pad) & (x < xr + pad) & (z < 215)
    bad |= front & (x > 605) & (x < 775) & (y > 440) & (z < 10); return ~bad & (np.linalg.norm(P - EYE, axis=1) > 4.0)
def school(b, names, line, n, width, size, seed, tint=None, swirl=.5, steps=260, gap=2.2, flow=1.0, taper=(.4, 1, .5), far=36., roll=.0, flat=.55, clear=True):
    """魚群：line=導きの線（世界座標）、width=帯の太さ(m)、size=体長(m)。戻り値 置いた数"""
    rg = np.random.default_rng(seed); L = spline(np.asarray(line, float), 400); T = norm(np.gradient(L, axis=0)); k = cKDTree(L); Ln = np.linalg.norm(np.diff(L, axis=0), axis=1).sum(); m = 420; ns = int(np.clip(Ln / (width * .6), 60, 260)); m = 420 * 90 // ns; s0 = rg.random(m) ** 1.0; i0 = (s0 * 399).astype(int); wd = lambda s: width * np.interp(s, np.linspace(0, 1, len(taper)), taper); off = rg.normal(0, 1, (m, 3)) * [1, flat, 1]; off = off * (rg.random((m, 1)) ** .33) / np.maximum(np.linalg.norm(off, axis=1, keepdims=True), 1e-6); P0 = L[i0] + off * wd(s0)[:, None]; dt = Ln / ns / 6
    def vel(P, j): d, i = k.query(P); q = P - L[i]; w = wd(i / 399); r = np.linalg.norm(q, axis=1); pull = np.maximum(r - w, 0) / np.maximum(w, 1e-6); return 6 * T[i] * flow - q * np.minimum(.9 * pull, .5 / dt)[:, None] + swirl * 3.0 * curl(P / width, .55, seed)
    A = advect(P0, vel, dt, ns); V = np.gradient(A, axis=0); A, V = A.reshape(-1, 3), V.reshape(-1, 3); d, i = k.query(A); ok = (i > 1) & (i < 398) & (rg.random(len(A)) < np.interp(i / 399, np.linspace(0, 1, len(taper)), np.array(taper) ** 1.6 + .08)); A, V, i = A[ok], V[ok], i[ok]; o = rg.permutation(len(A)); A, V, i = A[o], V[o], i[o]; sz = size * np.exp(rg.normal(0, .13, len(A)))
    A3 = A / (gap * size * .5); keep = np.zeros(len(A), bool); seen = {}                       # 体が重ならない間隔だけ残す
    for j, c in enumerate(map(tuple, np.floor(A3).astype(int))):
        if c not in seen: seen[c] = 1; keep[j] = True
    ok = keep & (A[:, 1] > ground(A[:, 0], A[:, 2]) + 1.2 * size + .8) & (keepout(A) if clear else True); A, V, i, sz = A[ok][:n], V[ok][:n], i[ok][:n], sz[ok][:n]; R = basis(V, roll=rg.normal(roll, .16, len(A))); M = place(A, R, sz); t = np.ones((len(A), 3))
    if tint is not None: t = tint(i / 399, rg, len(A))
    dd = dist(A); 
    for q in range(len(names) * 3):
        nm, ps = names[q // 3], q % 3; w = rg.permutation(len(A)) if q == 0 else w
        sel = w[q::len(names) * 3]; nr = sel[dd[sel] < far]; fr = sel[dd[sel] >= far]
        if len(nr): b.put(f'{nm}{min(ps, NEAR[nm] - 1)}', M[nr], t[nr])
        if len(fr): b.put(f'{nm}{ps}f', M[fr], t[fr])
    b.count('魚', len(A)); return len(A)
def hue(seq, a=.10):
    """群れの頭から尾へ色が移ろう倍率（虹の帯）"""
    c = np.array([lch(*q) for q in seq]); c = c / c.max(1, keepdims=True) * 1.02
    def f(s, rg, n): k = np.linspace(0, 1, len(c)); u = np.clip(s + rg.normal(0, .06, n), 0, 1); return np.stack([np.interp(u, k, c[:, j]) for j in range(3)], 1) * np.exp(rg.normal(0, a, (n, 1)))
    return f
def one(b, name, px, py, d, T, s, up=(0, 1, 0), roll=0., tint=None): """一匹を画面座標と距離で置く。T=進行方向(世界)"""; P = unscreen(px, py, d); b.put(name, place(P[None], basis(np.array([T], float), up, np.array([roll])), s), tint); return P
def shoal(b, name, c, T, k, w, size, seed, tint=None):
    """小さな家族：間隔を保って緩く並ぶ（全員ほぼ同じ向き）"""
    rg = np.random.default_rng(seed); T = norm(np.asarray(T, float)); S = norm(np.cross(T, [0, 1., 0])); q = []
    while len(q) < k:
        x = rg.normal(0, 1, 3) * [w * 1.25, w * .55, w * .55]
        if all(np.linalg.norm((x - y) * [1, 1.6, 1.6]) > size * 1.35 for y in q) or rg.random() < .002: q.append(x)
    q = np.array(q); P = c + q[:, :1] * T + q[:, 1:2] * [0, 1., 0] + q[:, 2:] * S; P[:, 1] = np.maximum(P[:, 1], ground(P[:, 0], P[:, 2]) + size * .8 + .5); D = T + rg.normal(0, .13, (k, 3)) * [1, .5, 1]; M = place(P, basis(D, roll=rg.normal(0, .1, k)), size * np.exp(rg.normal(0, .16, k))); n = NEAR[name]; far = np.linalg.norm(c - EYE) > 30
    for i in range(k): b.put(f'{name}{i % 3}f' if far else f'{name}{i % n}', M[i], tint)
    b.count('魚', k)
def build():
    nb.set_num_threads(1)
    s = Stage('swim'); b = s.b; mats(b); fishes(b); giants(b); greeters(b); rg = np.random.default_rng(66); U = lambda q: unscreen(*np.array(q, float).T)
    # ---- 目玉：右上の空、都市の上をゆく鯨の親子
    v = norm(-_r * .93 + np.array([0, .20, 0]) + _f * -.10); one(b, '鯨母', 905, 92, 150, v, 17.5, roll=.34); one(b, '鯨子', 838, 138, 141, norm(v + [0, .05, .0]), 6.8, roll=.40)
    # ---- 導きの帯：右上から弧を描いて宮殿の大階段へ降りる花鯛の細い帯二本。太さに緩急、桃→真珠→淡い水色と移ろう
    HB = hue([(.94, .030, 350), (.93, .038, 15), (.95, .016, 60), (.92, .050, 205), (.89, .075, 215), (.93, .040, 300), (.92, .045, 345)], .03)
    n1 = school(b, ['anthias'], U([(690, -70, 21), (850, -14, 22), (978, 52, 24), (1012, 150, 27), (950, 204, 31), (838, 222, 36), (735, 272, 42), (650, 345, 50), (585, 402, 60)]), 760, .78, .30, 1, HB, taper=(.25, .9, .45, 1.15, .40, .95, .35, .60, .16), swirl=.30, gap=3.1)
    n1 += school(b, ['anthias'], U([(1130, 212, 26), (1050, 205, 27), (968, 172, 30), (884, 190, 34), (806, 214, 38), (722, 246, 45), (652, 318, 53)]), 330, .50, .26, 5, HB, taper=(.2, .8, .35, 1.0, .35, .7, .12), swirl=.28, gap=3.1)
    # ---- 塔をめぐる輪：宮殿の右の塔に銀の群れが巻きつく
    c = unscreen(640, 250, 214); a = np.linspace(1.0, 2.75, 60) * 2 * np.pi; rr = 8.0 + 1.2 * a / 6.28; n2 = school(b, ['silver'], np.stack([c[0] + np.sin(a) * rr, c[1] - 10 + 2.2 * a + 2 * np.sin(a + 1), c[2] + np.cos(a) * rr], 1), 1000, 1.25, .95, 2, hue([(.90, .05, 200), (.92, .05, 230), (.92, .04, 300), (.92, .05, 20)]), taper=(.15, .7, 1.1, .8, 1.0, .2), swirl=.25, gap=2.0)
    # ---- 参道の上を渡る帯：左の海藻林から右の庭へ、瑠璃と銀
    n3 = school(b, ['tang', 'silver'], np.array([[-46, 16, -66], [-24, 13.5, -52], [-6, 11, -44], [9, 9.5, -41], [26, 8, -45], [44, 4, -56], [64, 0, -76]]), 150, .75, .34, 3, taper=(.3, 1, .5, .9, .5, .2), swirl=.25, gap=3.2)
    # ---- 左の空：海藻林の上で渦を巻く銀の玉（アーチごしに見える）
    c = unscreen(150, 200, 105); a = np.linspace(0, 5.4, 80) * 2 * np.pi; rr = 8.5 * np.sin(np.pi * np.linspace(.06, .94, 80)) ** .7; n4 = school(b, ['silver'], np.stack([c[0] + np.sin(a) * rr, c[1] + np.linspace(-11, 12, 80), c[2] + np.cos(a) * rr], 1), 3000, 1.6, .62, 4, hue([(.92, .04, 220), (.93, .04, 190), (.92, .045, 320)]), taper=(.7, 1, 1, .7), swirl=.35, gap=1.6)
    # ---- 蝶魚の家族たち・天使魚の行列・花鯛：近〜中景の飾り
    for j, (x, y, d, nm, k, w, sz) in enumerate([(935, 330, 16, 'butter', 6, .55, .15), (960, 412, 26, 'angel', 6, 1.1, .36), (268, 395, 17, 'butter', 6, .6, .16), (1004, 392, 14, 'tang', 5, .5, .17), (430, 408, 24, 'anthias', 14, 1.0, .20), (170, 330, 28, 'angel', 7, 1.2, .6)]):
        shoal(b, nm, unscreen(x, y, d), rg.normal(0, .25, 3) * [1, .25, 1] + (-_r if x > 500 else _r) + [0, .05, 0], k, w, sz, 20 + j, lch(.86, .085, 10) / lch(.86, .085, 10).max() if nm == 'anthias' else None)
    for x, y, d, sz, r in ((758, 304, 13., .30, .1), (792, 268, 14., .24, -.1)): one(b, 'veil' + str(int(rg.random() < .5)), x, y, d, norm(-_r + [0, .10 + .1 * r, 0] + _f * r), sz, roll=r)
    for x, y, d, sz in ((985, 452, 7.2, .20), (1022, 436, 7.6, .16), (1052, 456, 7.4, .13), (244, 505, 8.4, .17)): one(b, 'puff0', x, y, d, norm(-_r * (1 if x > 500 else -1) + _f * -.35), sz)
    # ---- 鱏：空の中ほどを三枚が連なる。翼を傾けて旋回し、腹と背をかわるがわる見せる
    for (x, y, d, sz, up, m) in ((752, 92, 50, 2.9, -.80, 0), (655, 46, 68, 2.8, .70, 2), (578, 78, 92, 2.9, -.70, 1)): one(b, f'鱏{m}', x, y, d, norm(-_r * .86 + _f * .30 + [0, .24, 0]), sz, up=norm(_u * .55 + _f * up + _r * .1))
    # ---- 海亀の親子
    for (x, y, d, sz, r, m) in ((690, 178, 27, 1.7, -.35, 0), (742, 200, 25, .70, -.25, 1), (300, 250, 40, 1.5, .4, 0)): one(b, f'亀{m}', x, y, d, norm((-_r if x > 500 else _r) + _f * .25 + [0, .18, 0]), sz, roll=r)
    # ---- 海月：右上の海へほどける三つの群れ。奥行き 17〜78m、間隔も大きさも揃えず、縦の列に見せない。大聖堂・真珠の塔・帆船の輪郭の外
    for x, y, d, z in ((1088, 186, 21., 1.0), (1036, 116, 47, 1.35), (1091, 296, 34, .95), (998, 72, 66, 1.7), (1062, 30, 40, .85), (1089, 84, 58, 1.35), (958, 122, 78, 1.25), (1084, 356, 30, .62), (902, 58, 62, .9), (936, 18, 70, .8), (602, 40, 74, 1.0), (571, 82, 86, 1.3)):
        P = unscreen(x + rg.normal(0, 5), y + rg.normal(0, 5), d); up = norm([rg.normal(0, .22) - .16, 1, rg.normal(0, .22)]); b.put(f'海月{rg.integers(5)}', TRSn(P, rg.uniform(0, 360), z, up[None]))
    c = unscreen(215, 120, 60)
    for i in range(12): P = c + rg.normal(0, 1, 3) * [7, 6, 9]; b.put(f'海月{rg.integers(5)}', TRSn(P, rg.uniform(0, 360), rg.uniform(.7, 1.6), norm([[rg.normal(0, .15) - .12, 1, 0]])))
    # ---- 物語：姫の指先へ挨拶に来た四匹の小さな蝶魚（姫の視線の先）
    tip = np.array([-.525, 1.381, .354]); rg2 = np.random.default_rng(12)
    for k, (P, L) in enumerate((((-.632, 1.392, .432), .046), ((-.705, 1.442, .475), .052), ((-.725, 1.365, .545), .043), ((-.815, 1.478, .580), .056))):
        P = np.array(P); T = norm(tip + [0, .012 * k, 0] - P); T = norm(T + [0, .10 * (k == 1) - .02, 0] + rg2.normal(0, .05, 3)); b.put(f'蝶魚{k % 2}', place(P[None], basis(T[None], roll=np.array([(.14, -.18, .10, -.12)[k]])), L)); b.count('魚')
    # ---- 物語：真珠を抱き合う海馬のつがい（尾を結んで心臓の形）
    c = unscreen(455, 462, 8.6); R = np.stack([_r, np.array([0, 1., 0]), np.cross(_r, [0, 1., 0])], 1)
    for k, nm in ((-1, '海馬金'), (1, '海馬藤')): b.put(nm, np.c_[np.stack([np.cross([0, 1., 0], -k * _r), [0, 1., 0], -k * _r], 1) * .40, c + _r * k * .115])
    spheres('s6_pearl1', [[0, 0, 0]], [1.0]); b.part('真珠', dict(file='s6_pearl1', mat='pearl_s')); b.put('真珠', TRS(c + [0, .205, 0], 0, .030), lch(.95, .03, 20))
    print('  群れ', n1, n2, n3, n4); s.save()
if __name__ == '__main__': build(); merge(['seabed', 'swim']).write()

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
    s = Stage('swim'); b = s.b; mats(b); fishes(b); giants(b); rg = np.random.default_rng(66); U = lambda q: unscreen(*np.array(q, float).T)
    # ---- 目玉：右上の空、都市の上をゆく鯨の親子
    v = norm(-_r * .93 + np.array([0, .20, 0]) + _f * -.10); one(b, '鯨母', 905, 92, 150, v, 17.5, roll=.34); one(b, '鯨子', 838, 138, 141, norm(v + [0, .05, .0]), 6.8, roll=.40)
    # ---- 導きの帯：右上から弧を描いて宮殿の大階段へ降りる花鯛。頭から尾へ薔薇→杏→藤と移ろう
    n1 = school(b, ['anthias'], U([(690, -70, 21), (850, -12, 22), (975, 58, 24), (1004, 160, 27), (940, 248, 31), (835, 310, 36), (730, 352, 42), (640, 384, 50), (578, 408, 60)]), 2300, 1.30, .31, 1, hue([(.86, .07, 320), (.85, .09, 350), (.88, .08, 30), (.92, .07, 65), (.91, .06, 40), (.87, .07, 330)]), taper=(.35, .7, 1.0, 1.15, 1.0, .85, .6, .42, .28), swirl=.55, gap=1.7, far=24.)
    # ---- 塔をめぐる輪：宮殿の右の塔に銀の群れが巻きつく
    c = unscreen(640, 250, 214); a = np.linspace(-.7, 2.5, 60) * 2 * np.pi; rr = 9.5 + .9 * a / 6.28; n2 = school(b, ['silver'], np.stack([c[0] + np.sin(a) * rr, c[1] - 10 + 2.2 * a + 2 * np.sin(a + 1), c[2] + np.cos(a) * rr], 1), 2600, 2.0, 1.0, 2, hue([(.90, .05, 200), (.92, .05, 230), (.92, .04, 300), (.92, .05, 20)]), taper=(.3, .9, 1.1, 1.0, .8, .3), swirl=.4, gap=1.6)
    # ---- 参道の上を渡る帯：左の海藻林から右の庭へ、瑠璃と銀
    n3 = school(b, ['tang', 'silver'], np.array([[-46, 16, -66], [-24, 13.5, -52], [-6, 11, -44], [9, 9.5, -41], [26, 8, -45], [44, 4, -56], [64, 0, -76]]), 700, 1.3, .42, 3, taper=(.4, 1, .9, .9, 1, .4), gap=1.9)
    # ---- 左の空：海藻林の上で渦を巻く銀の玉（アーチごしに見える）
    c = unscreen(150, 200, 105); a = np.linspace(0, 5.4, 80) * 2 * np.pi; rr = 8.5 * np.sin(np.pi * np.linspace(.06, .94, 80)) ** .7; n4 = school(b, ['silver'], np.stack([c[0] + np.sin(a) * rr, c[1] + np.linspace(-11, 12, 80), c[2] + np.cos(a) * rr], 1), 3000, 1.6, .62, 4, hue([(.92, .04, 220), (.93, .04, 190), (.92, .045, 320)]), taper=(.7, 1, 1, .7), swirl=.35, gap=1.6)
    # ---- 蝶魚の家族たち・天使魚の行列・花鯛：近〜中景の飾り
    for j, (x, y, d, nm, k, w, sz) in enumerate([(905, 335, 11, 'butter', 8, .55, .27), (955, 402, 19, 'angel', 7, 1.0, .5), (268, 395, 15, 'butter', 8, .7, .27), (1000, 392, 9, 'tang', 6, .45, .25), (430, 408, 22, 'anthias', 22, 1.0, .24), (775, 395, 17, 'anthias', 24, .9, .22), (170, 330, 28, 'angel', 7, 1.2, .6)]):
        shoal(b, nm, unscreen(x, y, d), rg.normal(0, .25, 3) * [1, .25, 1] + (-_r if x > 500 else _r) + [0, .05, 0], k, w, sz, 20 + j)
    for x, y, d, sz, r in ((862, 322, 7.6, .56, .1), (936, 282, 8.8, .46, -.1)): one(b, 'veil' + str(int(rg.random() < .5)), x, y, d, norm(-_r + [0, .10 + .1 * r, 0] + _f * r), sz, roll=r)
    for x, y, d, sz in ((985, 452, 7.2, .20), (1022, 436, 7.6, .16), (1052, 456, 7.4, .13), (244, 505, 8.4, .17)): one(b, 'puff0', x, y, d, norm(-_r * (1 if x > 500 else -1) + _f * -.35), sz)
    # ---- 鱏：空の中ほどを三枚が連なる。翼を傾けて旋回し、腹と背をかわるがわる見せる
    for (x, y, d, sz, up, m) in ((752, 92, 50, 2.9, -.80, 0), (655, 46, 68, 2.8, .70, 2), (578, 78, 92, 2.9, -.70, 1)): one(b, f'鱏{m}', x, y, d, norm(-_r * .86 + _f * .30 + [0, .24, 0]), sz, up=norm(_u * .55 + _f * up + _r * .1))
    # ---- 海亀の親子
    for (x, y, d, sz, r, m) in ((760, 204, 27, 1.7, -.35, 0), (822, 222, 25, .70, -.25, 1), (300, 250, 40, 1.5, .4, 0)): one(b, f'亀{m}', x, y, d, norm((-_r if x > 500 else _r) + _f * .25 + [0, .18, 0]), sz, roll=r)
    # ---- 海月の列：庭の奥から右の縁を昇っていく。高いほど小さく淡い
    g = np.linspace(0, 1, 15); q = spline(np.array([(1066, 470, 27.), (1088, 400, 28), (1050, 318, 31), (1078, 236, 35), (1052, 150, 40), (1076, 74, 46), (1046, 12, 53)]), 15)
    for i in range(15): P = unscreen(q[i, 0] + rg.normal(0, 9), q[i, 1] + rg.normal(0, 6), q[i, 2] + rg.normal(0, 1.5)); z = rg.uniform(.75, 1.35); up = norm([rg.normal(0, .14) - .12, 1, rg.normal(0, .14)]); b.put(f'海月{rg.integers(5)}', TRSn(P, rg.uniform(0, 360), z, up[None]))
    c = unscreen(215, 120, 60)
    for i in range(12): P = c + rg.normal(0, 1, 3) * [7, 6, 9]; b.put(f'海月{rg.integers(5)}', TRSn(P, rg.uniform(0, 360), rg.uniform(.7, 1.6), norm([[rg.normal(0, .15) - .12, 1, 0]])))
    # ---- 物語：真珠を抱き合う海馬のつがい（尾を結んで心臓の形）
    c = unscreen(905, 430, 6.6); R = np.stack([_r, np.array([0, 1., 0]), np.cross(_r, [0, 1., 0])], 1)
    for k, nm in ((-1, '海馬金'), (1, '海馬藤')): b.put(nm, np.c_[np.stack([np.cross([0, 1., 0], -k * _r), [0, 1., 0], -k * _r], 1) * .40, c + _r * k * .115])
    spheres('s6_pearl1', [[0, 0, 0]], [1.0]); b.part('真珠', dict(file='s6_pearl1', mat='pearl_s')); b.put('真珠', TRS(c + [0, .205, 0], 0, .030), lch(.95, .03, 20))
    print('  群れ', n1, n2, n3, n4); s.save()
if __name__ == '__main__': build(); merge(['seabed', 'swim']).write()

"""急斜面と谷の壁：勾配から自動で {露頭（地層の棚の束）｜岩棚｜崩れ石｜着生} を大中小で据える。他区画の足元（touch.npz）からの距離で大きさを決めるので、建物の隣でも刺さらない。
 もう一つの規則「縁のほどけ」：S3 の庭の礁の外側 7m に、離れるほど小さくまばらな珊瑚と小石を散らす。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.s6_sea.common import *
KIND = ['棚0', '棚1', '棚2', '角0', '角1', '控0', '控1']
def build():
    from world.s6_sea.rocks import coral_parts, rock_parts, ROCKS, COVER; from world.s6_sea.plants import plants; from world.s6_sea.forest import pathd, plan, behind_head; from world.s6_sea.small import clams; import numba as nb
    nb.set_num_threads(1); s = Stage('slope'); b = s.b; plants(b); coral_parts(b); rock_parts(b); [b.parts.__setitem__('受' + n, b.parts[n]) for n in KIND]; rg = np.random.default_rng(5150); cov = np.array([c[2] for c in COVER]); cov = cov / cov.sum(); CL = np.array([(c[0], c[1], c[2]) for c in clams()]); RP = np.array(plan()); cnt = {}
    def frame(x, z): N = gnormal(x, z, 1.2); D = norm(N * [1, 0, 1] + [1e-6, 0, 0]); return N, D
    def stratum(P, L, C, h, rg):
        """その高さの地層の色になるように、部品の地の色で割った色札"""
        a, b_, c = band(layer(P[:, 0], P[:, 2], P[:, 1])); return np.clip(lch(np.clip(a + .02, 0, .93), b_, c) / lch(np.full(len(P), L), C, np.full(len(P), float(h))), .35, 1.7) * np.exp(rg.normal(0, .05, (len(P), 3)))
    def ledge(x, z, k, dip=8., cover=.8, y=None, kind=None, pre=''):
        """岩を壁から生やす：板（棚）・角ばった塊（角）・壁に沿う控え柱（控）を、根元の 3〜4 割を斜面へ埋めて据える"""
        if not len(x): return
        N, D = frame(x, z); n = len(x); st = steep(x, z)[:, None]; w = np.array([.20, .15, .19, .20, .20, .03, .03]) * (st <= .8) + np.array([.15, .10, .15, .16, .16, .15, .13]) * (st > .8); q = (rg.random(n)[:, None] > np.cumsum(w, 1) / w.sum(1, keepdims=True)).sum(1) if kind is None else np.full(n, kind); IN, DN, TL = np.array([.42, .44, .42, .30, .30, .26, .26])[q], np.array([.12, .10, .14, .26, .24, .30, .28])[q], np.array([.14, .14, .14, .34, .34, .10, .10])[q]
        a = np.degrees(np.arctan2(D[:, 0], D[:, 2])) + rg.normal(0, 26, n); P = np.stack([x, stick(x, z) if y is None else y, z], 1) - D * (IN * k)[:, None] - [0, 1, 0] * (DN * k)[:, None]; up = norm(np.stack([rg.normal(0, np.radians(dip), n), np.ones(n), rg.normal(0, np.radians(dip), n)], 1) + N * TL[:, None]); M = TRSn(P, a, 1., up); M[:, :, :3] *= (k[:, None] * np.stack([rg.uniform(.85, 1.35, n), rg.uniform(.75, 1.2, n), rg.uniform(.9, 1.25, n)], 1))[:, None]; T = stratum(P, .90, .030, 50, rg)
        for i, nm in enumerate(KIND):
            m = np.flatnonzero(q == i); L, c = ROCKS[nm]
            if not len(m): continue
            b.put(pre + nm, M[m], T[m]); A = np.concatenate([mul(M[j][None], L) for j in m]); kk = np.repeat(k[m], len(L)); A[:, :, :3] /= (kk ** .45)[:, None, None]; cc = np.tile(c, len(m)); w = rg.random(len(cc)) < cover
            for u in np.unique(cc[w]): v = w & (cc == u); b.put(COVER[u][0], A[v], np.exp(rg.normal(0, .08, (v.sum(), 3))))
    def ok(x, z, m, who='all'): return (near(x, z, who) > m) & (pathd(x, z) > 3.4 + m) & (np.hypot(x[:, None] - CL[:, 0], z[:, None] - CL[:, 1]) > 2 * CL[:, 2] + m).all(1) & (np.hypot(x - EYE[0], z - EYE[2]) > 9)
    lo, hi = [-420, -760], [430, 80]; ey = lambda x, z: np.hypot(x - EYE[0], z - EYE[2]); W1 = lambda x, z: ss(.24, .50, steep(x, z)) * ss(780, 420, ey(x, z))
    # ---- 大：露頭 → 高さをずらした 2〜4 枚の棚の束
    X = poisson(lo, hi, 5.2, 90000, 51, W1); x, z = X.T; k = np.clip(rg.lognormal(.92, .28, len(x)), 1.5, 4.2); k = np.minimum(k, near(x, z) / 1.05); m = (k > 1.3) & ok(x, z, 0) & (steep(x, z) > .3); x, z, k = x[m], z[m], k[m]; N, D = frame(x, z); C = np.stack([D[:, 2], -D[:, 0]], 1); cnt['露頭'] = len(x); BIG = np.stack([x, z, k], 1)
    for i in range(4): m = rg.random(len(x)) < (1., .85, .6, .35)[i]; f = (1., .78, .62, .5)[i]; u = rg.normal(0, .55, len(x)) * k * (i > 0); v = (.0, .55, -.50, 1.0)[i] * k; xx, zz = x + C[:, 0] * u + D[:, 0] * v, z + C[:, 1] * u + D[:, 2] * v; kk = np.minimum(k * f, near(xx, zz) / 1.05); m &= kk > .45; ledge(xx[m], zz[m], kk[m])
    # ---- 中：単独の岩棚
    X = poisson(lo, hi, 2.3, 300000, 52, lambda x, z: W1(x, z) * ss(620, 300, ey(x, z))); x, z = X.T; k = np.minimum(np.clip(rg.lognormal(-.12, .34, len(x)), .42, 1.7), near(x, z) / 1.05); m = (k > .38) & ok(x, z, 0); ledge(x[m], z[m], k[m], 9., .7); cnt['岩棚'] = int(m.sum())
    # ---- 小：崩れ石。露頭の谷側に扇のように溜まる
    from scipy.spatial import cKDTree; KB = cKDTree(BIG[:, :2]); X = poisson(lo, hi, 1.0, 900000, 53, lambda x, z: np.clip(ss(.12, .34, steep(x, z)) * (.25 + .6 * np.exp(-KB.query(np.stack([x, z], 1))[0] / 4.)), 0, 1) * ss(420, 180, ey(x, z))); x, z = X.T; k = np.minimum(np.clip(rg.lognormal(-1.25, .5, len(x)), .10, .95), near(x, z) / 1.2); m = (k > .09) & ok(x, z, 0); x, z, k = x[m], z[m], k[m]; q = rg.integers(0, 3, len(x)); P = np.stack([x, stick(x, z) - .12 * k, z], 1); N = gnormal(x, z, 1.); [b.put(f'転石{i}', TRSn(P[q == i], rg.uniform(0, 360, (q == i).sum()), k[q == i], norm(N[q == i] + [0, 1, 0])), stratum(P[q == i], .77, .05, 330, rg)) for i in range(3)]; cnt['崩れ石'] = len(x)
    # ---- 着生：面の向きへ伸びる珊瑚・海綿・藻。群れて生え、間に岩肌を残す
    X = poisson(lo, hi, .80, 1200000, 54, lambda x, z: np.clip(ss(.10, .30, steep(x, z)) * ss(-.06, .16, fbm(np.stack([x, 0 * x, z], 1), 1 / 5.5, 3, 55).astype(float)), 0, 1) * ss(330, 130, ey(x, z))); x, z = X.T; m = ok(x, z, .55); x, z = x[m], z[m]; k = np.clip(rg.lognormal(-.15, .38, len(x)), .35, 1.8); N = gnormal(x, z, 1.); P = np.stack([x, stick(x, z), z], 1) - N * .03; q = rg.choice(len(COVER), len(x), p=cov); sc = np.array([c[1] for c in COVER])
    for i in np.unique(q): m = q == i; b.put(COVER[i][0], TRSn(P[m], rg.uniform(0, 360, m.sum()), k[m] * sc[i], norm(N[m] * .8 + [0, .5, 0])), np.exp(rg.normal(0, .08, (m.sum(), 3))))
    cnt['着生'] = len(x)
    # ---- 壁：勾配 .7 を超える面は、平面の点撒きでは縦に間延びする。海底の網の面積から直に撒く（小さな棚と、棚の間に付く珊瑚・藻）
    d = load('s6_seabed0'); Q, J = d['P'].astype(float), d['I']; c = Q[J].mean(1); j = np.flatnonzero((ey(c[:, 0], c[:, 2]) < 330) & (steep(c[:, 0], c[:, 2]) > .6)); u = np.cross(Q[J[j, 1]] - Q[J[j, 0]], Q[J[j, 2]] - Q[J[j, 0]]); ar = np.linalg.norm(u, axis=1) / 2; ok_ = np.hypot(u[:, 0], u[:, 2]) > .6 * np.abs(u[:, 1]); j, ar, u = j[ok_], ar[ok_], u[ok_]; cs = np.cumsum(ar); f_ = lambda P, s_, o: fbm(P * [1, 1.5, 1], 1 / s_, 3, o).astype(float)
    def wall(n, o): t = np.searchsorted(cs, np.random.default_rng(o).random(n) * cs[-1]); t = np.clip(t, 0, len(j) - 1); return c[j[t]], norm(u[t] * np.sign(u[t][:, 1:2] + 1e-9))
    side = lambda P: (np.abs(P[:, 0] - 2) < 18) & (P[:, 2] < -55) & (P[:, 2] > -118)          # 回廊の脇と橋の下：建物のすぐ際まで小さな岩と着生を寄せる（刺さる物は clear が立体の表で除く）
    P, N = wall(int(cs[-1] * .55), 61); k = np.minimum(np.clip(rg.lognormal(-.62, .40, len(P)), .26, 1.4), near(P[:, 0], P[:, 2], 'hard') / .85 + .55 * side(P)); m = (k > .24) & (ok(P[:, 0], P[:, 2], 0, 'hard') | side(P)) & (f_(P, 4., 62) > -.22); ledge(P[m, 0], P[m, 2], k[m], 8., .75, y=P[m, 1]); cnt['壁の棚'] = int(m.sum())
    P, N = wall(int(cs[-1] * 1.5), 63); m = (ok(P[:, 0], P[:, 2], .30, 'hard') | side(P)) & (f_(P, 3., 64) > -.02); P, N = P[m], N[m]; k = np.clip(rg.lognormal(-.30, .40, len(P)), .30, 1.5); q = rg.choice(len(COVER), len(P), p=cov); [b.put(COVER[i][0], TRSn(P[q == i] - N[q == i] * .03, rg.uniform(0, 360, (q == i).sum()), k[q == i] * sc[i], norm(N[q == i] + [0, .45, 0])), np.exp(rg.normal(0, .08, ((q == i).sum(), 3)))) for i in np.unique(q)]; cnt['壁の着生'] = len(P); cnt['壁m2'] = int(cs[-1])
    # ---- 支え：崖に貼り付いて見える他区画の岩(perch)の真下に、壁から生えた岩を差し入れる
    E = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'touch.npz'))['perch']; E = E[steep(E[:, 0], E[:, 2]) > .55]; E = E[near(E[:, 0], E[:, 2], 'hard') > .55 * E[:, 3]]; k = np.clip(E[:, 3] * .80, .5, 2.6); ledge(E[:, 0], E[:, 2], k, 5., .5, y=E[:, 1] - .10 * k, kind=4, pre='受'); cnt['支え'] = len(E)
    # ---- 縁のほどけ：庭の礁(S3)から砂側へ数m。離れるほど小さく、まばらに
    X = poisson([40, -92], [100, 40], .62, 90000, 56, lambda x, z: np.exp(-np.maximum(near(x, z, 's3') - .6, 0) / 2.6) * (near(x, z, 's3') < 8.5) * ss(.0, .8, near(x, z, 's3')) * ((x > 60) | (z < -62))); x, z = X.T; m = ok(x, z, .4); x, z = x[m], z[m]; d3 = near(x, z, 's3'); k = np.clip(rg.lognormal(.05, .32, len(x)) * np.exp(-d3 / 7.), .28, 1.5); P = np.stack([x, stick(x, z) - .04, z], 1); N = gnormal(x, z, 1.); nm = [c[0] for c in COVER] + ['転石0', '転石1', '転石2']; p = np.r_[cov * .82, .06, .06, .06]; q = rg.choice(len(nm), len(x), p=p / p.sum()); [b.put(nm[i], TRSn(P[q == i], rg.uniform(0, 360, (q == i).sum()), k[q == i] * (sc[i] if i < len(COVER) else .42), norm(N[q == i] * .7 + [0, .6, 0])), np.exp(rg.normal(0, .08, ((q == i).sum(), 3)))) for i in np.unique(q)]; cnt['縁のほどけ'] = len(x)
    print('  斜面', cnt); s.save()
if __name__ == '__main__': build()

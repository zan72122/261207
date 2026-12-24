"""6a・6d の小物と物語：砂に半ば埋もれた大巻貝、開いた大シャコ貝、貝殻・海星・棘の丸い雲丹・真珠・壺・錨・宝箱、ヤドカリの行列と砂の宮殿、蟹。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.s6_sea.common import *
from world.s6_sea.common import _r, _f, _u
from world.s6_sea.plants import mixc, balls
from world.s6_sea.rocks import under
from world.s6_sea.creatures import outward, lc
from world.s6_sea.forest import free, plant, YAW
import numba as nb, pickle
STORY = np.array([-88.0, 26.0]); NAUT = np.array([-104.0, 8.0])     # 骨格：砂の宮殿と、埋もれた大巻貝
def eyeball(r, pos, k=1): P, I = surf(lambda U, V: np.stack([np.cos(V * np.pi), np.sin(V * np.pi) * np.cos(U * 6.2832), np.sin(V * np.pi) * np.sin(U * 6.2832)], -1), 20, 14, cu=True); C = mixc(lc((.94, .02, 80), len(P)), lc((.17, .04, 275), len(P)), ss(.10, .25, P[:, 2])); C = mixc(C, lc((.95, .012, 80), len(P)), ss(.40, .28, np.linalg.norm(P - norm([.35, .5, .8]), axis=1))); return outward(P * r + pos, I), C
def limb(pts, r, n=8, m=14): p = spline(np.asarray(pts, float), m); return outward(*tube(p, np.interp(np.linspace(0, 1, m), np.linspace(0, 1, len(r)), r), n))
def crab(name, shell=None):
    """蟹（体の幅1）。shell を与えると、その貝を背負ったヤドカリになる"""
    g = Geo(); c0, c1 = (.80, .115, 25), (.93, .045, 50); P, I = surf(lambda U, V: np.stack([np.sin(U * 6.2832) * np.sin(V * np.pi) * .50 * (1 + .06 * np.cos(U * 6.2832 * 6)), .20 * np.cos(V * np.pi) * (1 + .3 * (np.cos(V * np.pi) > 0)), np.cos(U * 6.2832) * np.sin(V * np.pi) * .36], -1), 60, 26, cu=True); P = P + [0, .30, 0]
    if shell is None: g.add(outward(P, I), 'coral', mixc(lch(*c0), lch(*c1), ss(.35, .15, P[:, 1]) + .5 * (fbm(P, 9, 3, 2) > .12)))
    else: g.add(outward(P * [.6, .8, .8] + [0, .0, .16], I), 'coral', c0)
    w = 1 if shell is None else .62
    for s in (-1, 1):
        for k in range(4 if shell is None else 3): a = np.radians(58 + 27 * k); d = np.array([np.sin(a) * s, 0, np.cos(a)]); o = np.array([0, .27, .0 if shell is None else .14]); g.add(limb([o + d * .32 * w, o + d * .62 * w + [0, .16, 0], o + d * .86 * w + [0, .0, 0], o + d * 1.02 * w + [0, -.26, 0]], [.055, .05, .035, .010], 8), 'coral', c0)
        o = np.array([.24 * s * w, .30, .26]); q = o + [.20 * s, .06, .26]; g.add(limb([o, o + [.22 * s * w, .05, .08], q], [.05, .055, .06], 10), 'coral', c0); P, I = surf(lambda U, V: np.stack([np.cos(U * 6.2832) * np.sin(V * np.pi) * .085, np.sin(U * 6.2832) * np.sin(V * np.pi) * .11, -np.cos(V * np.pi) * .17], -1), 24, 18, cu=True); g.add(outward(P + q + [0, .03, .10], I), 'coral', mixc(lch(*c0), lch(*c1), ss(-.05, .16, P[:, 2]))); [g.add(limb([q + [e * .05, .03, .20], q + [e * .085, .05, .30], q + [e * .02, .04, .40]], [.045, .036, .008], 8), 'coral', c1) for e in (-1, 1)]
        g.add(limb([[.10 * s, .40, .30], [.12 * s, .52, .36]], [.022, .020], 7), 'coral', c0); (PI, C) = eyeball(.055, [.12 * s, .56, .37]); g.add(PI, 'pearl_s', C, aux=(-.1, .05, .9, 0))
    if shell is not None: P, I, u, v = spire(1.35, .46, 6, .6, 0, 150, 20); g.add(outward(P @ rot([1, 0, 0], -58).T + [0, .22, -.02], I), 'pearl_s', mixc(lch(*shell), lch(.94, .03, 60), .5 + .5 * np.sin(v * 6.28)))
    return g.save(name, smooth=True)
def urchin(name, c0, c1):
    """丸い短い棘の雲丹（てまりのような五つ割りの模様）"""
    P, I = surf(lambda U, V: np.stack([np.sin(V * np.pi) * np.sin(U * 6.2832), np.cos(V * np.pi) * .72, np.sin(V * np.pi) * np.cos(U * 6.2832)], -1), 80, 36, cu=True); a = np.arctan2(P[:, 0], P[:, 2]); w = np.abs(np.cos(a * 2.5)); g = Geo().add(outward(P * (.5 + .015 * w)[:, None] + [0, .32, 0], I), 'chalk', mixc(lch(*c0), lch(*c1), ss(.3, .8, w))); k = np.arange(150); y = 1 - 1.7 * (k + .5) / 150; th = k * 2.39996; r = np.sqrt(1 - y * y); D = np.stack([r * np.sin(th), y * .8, r * np.cos(th)], 1)
    for d in D: p = d * .49 * [1, .9, 1] + [0, .32, 0]; g.add(outward(*tube(np.stack([p, p + d * .11, p + d * .19]), [.020, .017, .008], 6)), 'chalk', c1)
    return g.save(name, smooth=True)
def urn():
    """象牙の壺（縁が欠け、口から真珠がこぼれる向きに寝かせて使う）"""
    P, I = lathe([(.0, .0), (.20, .0), (.22, .03), (.16, .08), (.30, .30), (.40, .56), (.36, .80), (.20, .96), (.17, 1.04), (.25, 1.12), (.26, 1.15), (.22, 1.14), (.13, 1.02), (.15, .92), (.30, .76), (.33, .56), (.0, .20)], 72, sub=120, mod=lambda a, k: 1 + .018 * np.cos(12 * a) * ss(.15, .3, k) * ss(.5, .42, k)); y = P[:, 1]; a = np.arctan2(P[:, 0], P[:, 2]); P[:, 1] -= .11 * ss(1.06, 1.13, y) * ss(.55, .75, np.cos(a - 1.2) + .1 * np.cos(9 * a)); C = tone(P, (.90, .035, 60), .02, .01, 8, 4, 2); C = mixc(C, lch(.80, .085, 15), .85 * (np.abs(y - .56) < .055)); C = mixc(C, lch(.72, .09, 205), .8 * (np.abs(y - .56) < .10) * (np.abs(y - .56) > .07)); C = mixc(C, lch(.76, .08, 340), .7 * (np.abs(np.sin(a * 8) * .10 + .72 - y) < .018)); g = Geo().add((P, I), 'pearl', C)
    for s in (-1, 1): g.add(outward(*tube(spline(np.array([[.19 * s, 1.03, 0], [.42 * s, 1.00, 0], [.47 * s, .82, 0], [.37 * s, .70, 0]]), 24), .028, 10)), 'gold')
    return g.save('s6_urn', deg=50)
def chest():
    """宝箱：貝の蓋が開き、金貨と真珠があふれる"""
    g = Geo(); rg = np.random.default_rng(4); g.add(box(1.5, .75, .95, .05), 's6_wood', (.80, .06, 40))
    for x in (-.70, -.25, .25, .70): g.add(box(.09, .80, 1.0, .02), 'gold', None, M=TRS([x, -.01, 0]))
    P, I, r, v = scallop(1.05, 13, .42, .06, 110, 50, 150); M = np.c_[rot([1, 0, 0], -28) * np.array([.86, .95, 1]), [0, .74, -.42]]; g.add(outward(P, I), 'nacre', mixc(lch(.93, .04, 30), lch(.86, .07, 350), r), M=M); g.add((P * [.97, .97, .9], outward(P, I)[1][:, ::-1]), 'nacre', (.93, .04, 60), M=M); P, I = surf(lambda U, V: np.stack([np.cos(U * 6.2832) * V * .68, .74 + .30 * (1 - V ** 2) + .03 * np.sin(U * 40) * V, np.sin(U * 6.2832) * V * .42], -1), 60, 16, cu=True); g.add((P, I[:, ::-1]), 'gold')
    X = rg.uniform(-1, 1, (150, 2)) * [.66, .40]; h = .76 + .30 * np.clip(1 - (X[:, 0] / .68) ** 2 - (X[:, 1] / .42) ** 2, 0, 1); coin = lathe([(.0, 0), (.055, 0), (.062, .004), (.062, .010), (.055, .013), (.046, .010), (.0, .010)], 18)
    for (x, z), y in zip(X[:110], h): g.add(coin, 'gold', None, M=np.c_[basis(rg.normal(0, 1, (1, 3)) * [1, .25, 1], roll=rg.normal(0, .5, 1))[0] * 1.15, [x, y + .01, z]])
    P, I = balls(np.c_[X[110:, 0], h[110:] + .02, X[110:, 1]], .045, 14, 10, 1.); g.add((P, I), 'pearl_s', (.95, .02, 30)); return g.save('s6_chest', deg=40)
def anchor(): g = Geo(); g.add(outward(*tube(np.array([[0, .1, 0], [0, 1.6, 0]]), .055, 14)), 'silverp'); a = np.linspace(-1.15, 1.15, 40); X = np.stack([.72 * np.sin(a), .80 - .72 * np.cos(a), 0 * a], 1); g.add(outward(*tube(X, .035 + .05 * np.cos(a) ** 2, 14)), 'silverp'); [g.add(outward(*sweep(np.stack([X[i] - [s * .02, .08, 0], X[i] + [s * .05, .20, 0]]), circle(1., 4), scale=np.array([.13, .01]), up=(0, 0, 1))), 'silverp') for i, s in ((0, -1), (-1, 1))]; g.add(outward(*tube(np.array([[-.42, 1.38, 0], [.42, 1.38, 0]]), .05, 12)), 's6_wood', (.80, .05, 45)); t = np.linspace(0, 2 * np.pi, 40); g.add(outward(*sweep(np.stack([.14 * np.sin(t[:-1]), 1.74 + .14 * np.cos(t[:-1]), 0 * t[:-1]], 1), circle(.035, 10), closed=True)), 'gold'); return g.save('s6_anchor', deg=40)
def sandcastle():
    """ヤドカリの砂の宮殿：本物の宮殿を写した掌の城。貝殻の窓と海星の旗印"""
    g = Geo(); rg = np.random.default_rng(6); S = (.86, .065, 48); tw = [(0, 0, .15, .95), (-.33, .10, .10, .62), (.33, .10, .10, .66), (-.55, -.05, .08, .46), (.56, -.02, .08, .50), (-.17, .30, .075, .42), (.19, .31, .075, .44), (0, -.32, .11, .72)]
    for x, z, r, h in tw: P, I = lathe([(r * 1.5, -.05), (r * 1.35, .0), (r * 1.05, .06), (r, h * .30), (r * .96, h * .60), (r * 1.22, h * .64), (r * 1.22, h * .68), (r * .98, h * .69), (r * .62, h * .84), (r * .10, h * .985), (.004, h)], 56, sub=60, mod=lambda a, k: 1 + .035 * np.sign(np.sin(8 * a)) * ss(.60, .62, k) * ss(.70, .68, k) + .012 * np.sin(11 * a + 40 * k)); P = P + norm(P * [1, 0, 1] + 1e-9) * (.010 * fbm(P + x * 7, 26, 3, 3).astype(float))[:, None]; g.add((P + [x, 0, z], I), 'sand', tone(P, S, .03, .01, 8, 9, int(h * 90))); P, I = balls(np.array([[x, h + .018, z]]), .024, 14, 10, 1); g.add((P, I), 'pearl_s', (.95, .02, 20))
    for x, z, w, d, h in ((0, .10, .95, .16, .24), (0, .05, .55, .5, .30), (-.44, .02, .20, .14, .30), (.44, .02, .20, .14, .30)): P, I = adapt(*box(w, h, d, .02), .03); P, I = displace(P, I, lambda p: .008 * fbm(p, 24, 3, 5).astype(float)); g.add((P + [x, 0, z], I), 'sand', tone(P, S, .03, .01, 8, 9, 7))
    A = arch(.13, .20, .5, 'point', 16); g.add(extrude(A[1:-1, :2], .02), 'chalk', (.55, .06, 320), M=np.c_[np.stack([[1, 0, 0], [0, 0, 1.], [0, 1, 0]], 1), [0, .01, .29]]); P, I, r, v = scallop(.15, 11, .3, .05, 60, 26); g.add(outward(P, I), 'nacre', mixc(lch(.94, .03, 50), lch(.86, .08, 5), r), M=TRS([0, .235, .30])); P, I, t = star(.075, nu=80, nv=14); g.add(outward(P, I), 'coral', (.82, .12, 35), M=np.c_[rot([1, 0, 0], 90), [0, .43, .158]])
    P, I = surf(lambda U, V: np.stack([np.sin(U * 6.2832) * (.25 + V * .95), .05 - .13 * V ** 1.5 + .012 * np.sin(U * 6.2832 * 9 + V * 8) * V, np.cos(U * 6.2832) * (.25 + V * .75)], -1), 120, 24, cu=True); g.add((P, I if normals(P, I)[:, 1].mean() > 0 else I[:, ::-1]), 'sand', tone(P, S, .03, .01, 8, 6, 9)); return g.save('s6_sandcastle', deg=50)
def parts(b):
    from world.s6_sea.creatures import mats; mats(b); b.mat('s6_wood', col=W, rough=.62, f0=.03, sheen=[.05, .04, .05]); cols = [((.93, .04, 40), (.84, .10, 15)), ((.94, .03, 80), (.84, .085, 330)), ((.94, .03, 200), (.84, .075, 285))]
    for i, (a, c) in enumerate(cols): P, I, r, v = scallop(1, 11 + 2 * i, .30, .05, 56, 24); g = Geo().add(outward(P, I), 'pearl_s', mixc(lch(*a), lch(*c), .8 * (np.sin(v * 16 + r) > .1) * .6 + .4 * v)); g.add((P * [.98, .98, .86], outward(P, I)[1][:, ::-1]), 'nacre', a); b.part(f'帆立{i}', g.save(f's6_sc{i}', smooth=True)); P, I, u, v = spire(1.5, .36, 8, .55, 6 if i == 1 else 0, 130, 14); b.part(f'巻貝{i}', Geo().add(outward(P, I), 'pearl_s', mixc(lch(*a), lch(*c), .5 + .5 * np.sin(v * 6.28 + u * 9))).save(f's6_sp{i}', smooth=True)); P, I, t = star(1., 5, .16, 90, 14); w = (np.sin(t * 34) > .55) * (t > .1); b.part(f'海星{i}', Geo().add(outward(P, I), 'coral', mixc(lch(*[(.80, .125, 30), (.82, .10, 340), (.84, .10, 75)][i]), lch(.94, .04, 60), .8 * w)).add(under(*outward(P, I), .16), 'coral', (.80, .07, 40)).save(f's6_star{i}', smooth=True))
    b.part('雲丹0', urchin('s6_ur0', (.88, .05, 330), (.74, .10, 310))); b.part('雲丹1', urchin('s6_ur1', (.92, .04, 70), (.82, .085, 20))); P, I = surf(lambda U, V: np.stack([np.sin(U * 6.2832) * np.sin(V * np.pi) * .5, .055 * np.cos(V * np.pi) * (1 + .5 * (V < .5)), np.cos(U * 6.2832) * np.sin(V * np.pi) * .5], -1), 80, 30, cu=True); a = np.arctan2(P[:, 0], P[:, 2]); r = np.hypot(P[:, 0], P[:, 2]); pet = ss(.34, .30, r) * ss(.05, .09, r) * (np.abs(np.cos(2.5 * a)) > .86); b.part('円貝', Geo().add(outward(P + [0, .05, 0], I), 'chalk', mixc(lch(.94, .025, 60), lch(.80, .07, 330), .8 * pet)).save('s6_dollar', smooth=True))
    P, I, u, v = nautilus(1., 2.6, 3.1, .62, 420, 56); st = np.sin(u * 2.6 * 6.283 * 6 + 1.2 * np.cos(v * 6.2832)); b.part('大巻貝', Geo().add(outward(P, I), 'pearl', mixc(mixc(lch(.94, .028, 60), lch(.80, .095, 28), .9 * ss(.1, .5, st) * ss(1.03, .84, u)), lch(.88, .05, 330), .4 * ss(.5, 1, u))).save('s6_naut', smooth=True))
    b.part('大シャコ', tridacna('s6_clam')); spheres('s6_pearl2', [[0, 0, 0]], [1.0]); b.part('珠', dict(file='s6_pearl2', mat='pearl_s')); b.part('泡', dict(file='s6_pearl2', mat='bubble'))
    b.part('壺', urn()); b.part('宝箱', chest()); b.part('錨', anchor()); b.part('蟹', crab('s6_crab')); [b.part(f'ヤドカリ{i}', crab(f's6_hermit{i}', c)) for i, c in enumerate(((.82, .10, 350), (.82, .085, 200)))]; b.part('砂の宮殿', sandcastle())
def tridacna(name, th=60.):
    """大シャコ貝（幅約2・奥行き1、原点は蝶番の中央、口は +z）。幅のある蝶番を二枚が分け合い、咬み合う歯と靭帯でつながる。下殻は真珠を受ける深い椀、上殻は th 度開く"""
    nu, nv, F = 220, 84, 5; U, V = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); q = 2 * U - 1; a = q * np.radians(82); w = np.cos(q * F * np.pi); r = V ** .85 * (1 - .10 * np.abs(q) ** 2.5) * (1 + .045 * w * V ** 3); x, z = q * .40 * (1 - V) ** 1.4 + np.sin(a) * r * 1.02, np.cos(a) * r; g = Geo(); rib = (.055 * w * V ** 1.3 * (1 - .35 * V) + .055 * w * V ** 5)
    def shell(sg, M):
        y = sg * -.335 * (1 - (2 * V - 1) ** 2) ** .85 + sg * .035 * V ** 4 + rib; G = np.stack([x, y, z], -1); N = norm(np.cross(np.gradient(G, axis=0), np.gradient(G, axis=1))); N *= np.sign(N[..., 1].sum()) * -sg; T = (.052 * (1 - .72 * V ** 2) + .006 * np.sin(V * 46) * ss(.1, .3, V))[..., None]; n = nu * nv; I = tri_grid(nu, nv); k = np.arange(n).reshape(nu, nv); e = np.concatenate([k[:, 0], k[-1, 1:], k[::-1, -1][1:], k[0, ::-1][1:]]); E = np.concatenate([np.stack([e[:-1], e[1:], e[1:] + n], 1), np.stack([e[:-1], e[1:] + n, e[:-1] + n], 1)]); P = np.concatenate([(G + N * T).reshape(-1, 3), G.reshape(-1, 3)]); I = np.concatenate([I, I[:, ::-1] + n, E]); I = outward(P, I)[1] if sg > 0 else I; v = V.ravel(); s_ = np.sin(v * 46) * .5 + .5
        out = mixc(mixc(lch(.90, .040, 40), lch(.80, .085, 345), ss(.35, 1., v)), lch(.94, .030, 60), .35 * s_); inn = mixc(mixc(lch(.95, .022, 60), lch(.90, .045, 330), ss(.45, .85, v)), lch(.76, .095, 300), ss(.86, .99, v)); C = np.concatenate([out, inn]); f = np.einsum('ij,ij->', np.cross(P[I[:4000, 1]] - P[I[:4000, 0]], P[I[:4000, 2]] - P[I[:4000, 0]]), np.tile(N.reshape(-1, 3), (2, 1))[I[:4000, 0]]); g.add((P, I if f > 0 else I[:, ::-1]), 'nacre', C, M=M)
    shell(1, None); shell(-1, np.c_[rot([1, 0, 0], -th), [0, 0, 0]])
    t = np.linspace(-.41, .41, 40); g.add(outward(*tube(np.stack([t, 0 * t - .004, 0 * t - .018], 1), .040 * (1 - .45 * (np.abs(t) / .41) ** 3), 12)), 'nacre', (.84, .085, 45)); e = np.linspace(-.34, .34, 9); g.add(balls(np.stack([e, .022 * (-1.) ** np.arange(9), 0 * e + .024], 1), .044, 12, 9, .8), 'nacre', (.93, .035, 60)); return g.save(name, smooth=True)
_SEAT = None
def seat(u, w):
    """大シャコ貝の座の砂の高さ（貝の寸法単位、地面から）：下殻の外形のすぐ下に沿い、縁の外では盛り上がってなだらかに消える"""
    global _SEAT
    from scipy.ndimage import distance_transform_edt, gaussian_filter, map_coordinates, minimum_filter
    if _SEAT is None:
        tridacna('s6_clam'); L = load('s6_clam')['P'][:220 * 84 * 2].astype(float); T = np.full((160, 160), 9.); i, j = np.floor((L[:, 0] + 1.6) / .02).astype(int), np.floor((L[:, 2] + 1.1) / .02).astype(int); np.minimum.at(T, (i, j), L[:, 1] + .17); T = minimum_filter(T, 3); out = T > 5; D, (a, b) = distance_transform_edt(out, return_indices=True); D = D * .02; E = T[a, b] - .022; _SEAT = gaussian_filter(np.where(out, np.minimum(E, .11) + (.115 - np.minimum(E, .11)) * ss(0, .13, D), np.minimum(E, .13)), .8) * np.exp(-np.maximum(D - .13, 0) ** 2 / .16)
    return map_coordinates(_SEAT, [(u + 1.6) / .02 - .5, (w + 1.1) / .02 - .5], order=1, mode='constant', cval=0.)
_CL = None
def clams():
    """大シャコ貝の席 [(x, z, 大きさ, 向き)]：先頭が揺り籠。海底の網はこの席の下を椀の形に掘る"""
    global _CL
    if _CL is None:
        from world.s6_sea.forest import plan, crib; from world.s6_sea.lane import dl; rg = np.random.default_rng(1919); L = [(*crib(), 1.5, 207.)]; T = trail(); C = poisson([-280, -120], [290, 74], 19, 5000, 8, lambda a, c: .5 * (np.abs(a) > 78)); C = np.concatenate([[[-79.4, 39.4]], C]); C = C[free(C[:, 0], C[:, 1], 2.5) & (steep(C[:, 0], C[:, 1]) < .22) & (near(C[:, 0], C[:, 1]) > 4.5) & (dl(C[:, 0], C[:, 1]) > 3.4)]; RP = plan()
        for x, z in C:
            k = float(rg.uniform(.85, 1.9))
            if len(L) < 20 and all(np.hypot(x - a, z - c) > r * 1.45 + 2.2 * k for a, c, r in RP) and np.hypot(x - NAUT[0], z - NAUT[1]) > 11 and np.hypot(x - STORY[0], z - STORY[1]) > 5 and np.hypot(T[:, 0] - x, T[:, 2] - z).min() > 1.6 * k: L.append((float(x), float(z), k if len(L) > 1 else 1.0, float(rg.uniform(0, 360)) if len(L) > 1 else 40.))
        _CL = L
    return _CL
def giant_clam(b, x, z, k, yaw, rp=.27):
    """席に据える。戻り値＝(真珠の中心, 向きの行列)"""
    n = gnormal(np.array([x]), np.array([z]))[0]; f = np.array([np.sin(np.radians(yaw)), 0, np.cos(np.radians(yaw))]); f = norm(f - n * (f @ n)); R = np.stack([np.cross(n, f), n, f], 1); h = np.array([x, float(ground(x, z)), z]) + n * .17 * k; b.put('大シャコ', np.c_[R * k, h]); c = h + R @ np.array([0, -.045, .50]) * k; b.put('珠', TRS(c, 0, rp * k), lch(.95, .028, 20)); return c, R
def on(x, z, dy=0.): return np.stack([x, stick(np.atleast_1d(x), np.atleast_1d(z)).reshape(np.shape(x)) + dy, z], -1)
def trail(): """ヤドカリの行列の道（這い跡は海底の網にも刻む）""" ; return spline(np.array([[-75.2, 0, 36.4], [-77.6, 0, 35.4], [-79.5, 0, 33.2], [-81.5, 0, 30.2], [-84.2, 0, 30.4], [-85.6, 0, 28.6], [-87.2, 0, 27.6]]), 200)
def build():
    nb.set_num_threads(1); s = Stage('small'); b = s.b; parts(b); rg = np.random.default_rng(303); T = trail()
    # ---- 6a 目玉：砂に半ば埋もれた大巻貝（差し渡し 11m）と、口からこぼれた真珠
    x, z = NAUT; b.put('大巻貝', np.c_[rot([0, 1, 0], 38) @ rot([1, 0, 0], -14) @ rot([0, 0, 1], 24) * 7.2, [x, float(stick(x, z)) + 1.7, z]]); q = poisson([x - 9, z - 1], [x + 9, z + 9], .34, 900, 5, lambda a, c: np.exp(-np.hypot(a - x - 4.5, c - z - 4.2) / 1.9)); r = np.clip(rg.lognormal(-2.35, .5, len(q)), .04, .34); b.put('珠', TRSn(on(q[:, 0], q[:, 1]) + r[:, None] * [0, .62, 0], 0, r), lch(.95, .022, rg.uniform(-20, 80, len(q))))
    # ---- 物語：貝を背負ったヤドカリの行列が、真珠を一つずつ砂の宮殿へ運ぶ
    x, z = STORY; yaw = 52; b.put('砂の宮殿', TRS([x, float(stick(x, z)) - .055, z], yaw, 1.35)); L = [q for q in along(T, .62) if q.o[0] < -79.3]; [b.put(f'ヤドカリ{i % 2}', np.c_[basis(gnormal(q.o[0:1], q.o[2:3]) * 0 + q.R[:, 2], gnormal(q.o[0:1], q.o[2:3]))[0] * .30, [q.o[0], float(stick(q.o[0], q.o[2])), q.o[2]]]) for i, q in enumerate(L)]; [b.put('珠', TRS([q.o[0] + q.R[0, 2] * .27, float(stick(q.o[0], q.o[2])) + .115, q.o[2] + q.R[2, 2] * .27], 0, .042), lch(.95, .03, 20 + 25 * i)) for i, q in enumerate(L)]; b.put('蟹', TRS([x + 1.9, float(stick(x + 1.9, z - .9)), z - .9], 120, .42)); b.put('蟹', TRS([x - 1.3, float(stick(x - 1.3, z + 1.5)), z + 1.5], -20, .34))
    # ---- 中物：開いた大シャコ貝と真珠・寝かせた壺・錨（潮下に砂の吹きだまり＝網の側で盛る）
    C = poisson([-280, -120], [290, 74], 19, 5000, 8, lambda a, c: .5 * (np.abs(a) > 78)); C = C[free(C[:, 0], C[:, 1], 2.5)]; 
    from world.s6_sea.lane import dl; CL = clams(); [giant_clam(b, *c) for c in CL[1:]]; C = C[(dl(C[:, 0], C[:, 1]) > 3.5) & np.all([np.hypot(C[:, 0] - c[0], C[:, 1] - c[1]) > 3.2 * c[2] + 2 for c in CL], 0)]
    for i, (x, z) in enumerate(C[:36]):
        y = float(stick(x, z)); a = rg.uniform(0, 360); k = rg.uniform(.8, 1.9)
        if i % 2 == 0: R = rot([0, 1, 0], a) @ rot([1, 0, 0], 82); b.put('壺', np.c_[R * k * .8, [x, y + .12 * k, z]]); m = rg.integers(7, 16); d = np.sort(rg.uniform(.95, 2.6, m)) * k; o = rg.normal(0, .16, m) * d; X = np.stack([x + np.sin(np.radians(a)) * d + np.cos(np.radians(a)) * o, z + np.cos(np.radians(a)) * d - np.sin(np.radians(a)) * o], 1); r = rg.uniform(.03, .075, m); b.put('珠', TRSn(on(X[:, 0], X[:, 1]) + r[:, None] * [0, .7, 0], 0, r), lch(.95, .025, rg.uniform(-30, 90, m)))
        else: b.put('錨', np.c_[rot([0, 1, 0], a) @ rot([0, 0, 1], 24) @ rot([1, 0, 0], -30) * k * 1.4, [x, y - .22 * k, z]])
    # ---- 小物：砂紋の野に散る貝・海星・雲丹・真珠（岩の裾と林の縁に濃く）
    X = poisson([-280, -280], [290, 76], .75, 120000, 9, lambda a, c: .22 * np.clip(.35 + 1.6 * fbm(np.stack([a, 0 * a, c], 1), 1 / 13., 3, 77), 0, 1)); X = X[free(X[:, 0], X[:, 1], .4) & np.all([np.hypot(X[:, 0] - c[0], X[:, 1] - c[1]) > 1.9 * c[2] for c in CL], 0)][:9000]; nm = ['帆立0', '帆立1', '帆立2', '巻貝0', '巻貝1', '巻貝2', '海星0', '海星1', '海星2', '雲丹0', '雲丹1', '円貝', '珠']; sz = np.array([.13, .15, .11, .12, .14, .10, .17, .15, .19, .16, .15, .16, .05]); q = rg.choice(13, len(X), p=np.array([9, 9, 9, 8, 8, 8, 7, 7, 7, 5, 5, 8, 10]) / 100.); k = sz[q] * np.exp(rg.normal(0, .3, len(X))); N = gnormal(X[:, 0], X[:, 1], .8); P = on(X[:, 0], X[:, 1])
    for i, n in enumerate(nm):
        m = q == i; Y = rg.uniform(0, 360, m.sum())
        if n[0] == '帆': M = place(P[m] + N[m] * .02, basis(np.stack([np.sin(Y), 0 * Y, np.cos(Y)], 1), N[m]) @ rot([1, 0, 0], -78), k[m])
        elif n[0] == '巻': M = place(P[m] + N[m] * (.26 * k[m])[:, None], basis(np.stack([np.sin(Y), 0 * Y, np.cos(Y)], 1), N[m]) @ rot([1, 0, 0], 84), k[m])
        else: M = TRSn(P[m] + N[m] * (.6 * k[m] if n == '珠' else -.02 * k[m])[:, None], Y, k[m], N[m])
        b.put(n, M, np.exp(rg.normal(0, .06, (m.sum(), 3))))
    X = X[rg.permutation(len(X))[:60]] + .4; b.put('蟹', TRSn(on(X[:, 0], X[:, 1]), rg.uniform(0, 360, 60), rg.uniform(.16, .3, 60), gnormal(X[:, 0], X[:, 1])))
    # ---- 6b 物語：天然橋の下の揺り籠。開いた貝に真珠を寝かせ、海馬の両親と六匹の子が見守る
    fs = pickle.load(open(os.path.join(CACHE, 's6_stage_swim.pkl'), 'rb')); [b.part(n, *fs['parts'][n]) for n in ('海馬金', '海馬藤')]; x, z, k, yaw = clams()[0]; h, R = giant_clam(b, x, z, k, yaw)
    def look(p, s_): f = norm((h - p) * [1, 0, 1]); return np.c_[np.stack([np.cross([0, 1., 0], f), [0, 1., 0], f], 1) * s_, p]
    [b.put(n, look(h + R @ np.array([e * 1.75, .95, .55]), 1.5)) for e, n in ((-1, '海馬金'), (1, '海馬藤'))]; t = np.linspace(-1.05, 1.05, 6); [b.put(('海馬金', '海馬藤')[i % 2], look(h + R @ np.array([1.45 * np.sin(q), 1.20 + .80 * np.cos(q) + rg.normal(0, .07), .55 + .25 * np.cos(q)]), rg.uniform(.36, .50))) for i, q in enumerate(t)]; print('  揺り籠', h.round(1), '向き', (R @ np.array([0, 0, 1.])).round(2))
    # ---- 6c 痕跡：鯨の吐いた息の泡の筋・亀の水を掻いた泡
    for c, d, n, sp, r0 in ((np.array([64.2, 49.6, -115.0]), np.array([.10, 1, .05]), 60, 13., .20), (unscreen(748, 190, 27.2), _r + [0, .15, 0], 26, 2.6, .030), (unscreen(1003, 150, 40), np.array([0, 1., 0]), 30, 9., .06)): t = np.sort(rg.uniform(0, 1, n)) ** 1.2 * sp; P = c + d * t[:, None] + curl((c + d * t[:, None]) / 3., .6, 4) * (.10 * t[:, None] * sp / 8) + rg.normal(0, .02 * sp, (n, 3)); b.put('泡', TRSn(P, 0, r0 * np.exp(rg.normal(-.3, .5, n)) * (1 + t / sp)))
    # ---- 6d 物語：船倉から転がり出た宝箱。真珠と金貨が棚を下っている
    f = pickle.load(open(os.path.join(CACHE, 's6_stage_far.pkl'), 'rb')); MS, M0 = (f['buf'][k][0][0][0].astype(float) for k in ('帆船', '稜線')); from world.s6_sea.far import ridge; from scipy.spatial import cKDTree; P, I, C, tp = ridge(); PT = P[tp > .3]; KT = cKDTree(PT[:, [0, 2]]); hat = lambda x, z: PT[KT.query(np.stack([np.atleast_1d(x), np.atleast_1d(z)], 1), 5)[1], 1].mean(1)
    b.put('宝箱', mul(M0, TRS([20., float(hat(20., 26.)[0]) - .2, 26.], 20, 2.2))); m = 46; t = rg.uniform(0, 1, m); x, z = 20 - 9 * t + rg.normal(0, .8, m), 28.5 + 13 * t + rg.normal(0, .7, m); r = rg.uniform(.12, .42, m); b.put('珠', mul(M0[None], TRSn(np.stack([x, hat(x, z) + r * .6, z], 1), 0, r)), lch(.95, .025, rg.uniform(-20, 90, m))); b.put('錨', mul(M0, np.c_[rot([0, 1, 0], 30) @ rot([0, 0, 1], 30) * 3.4, [-4., float(hat(-4., 27.)[0]) - .6, 27.]])); b.put('壺', mul(M0, np.c_[rot([0, 1, 0], -40) @ rot([1, 0, 0], 84) * 2.4, [30., float(hat(30., 30.)[0]) + .6, 30.]]))
    s.save()
if __name__ == '__main__': build(); merge(['seabed', 'swim', 'forest', 'far', 'small']).write()

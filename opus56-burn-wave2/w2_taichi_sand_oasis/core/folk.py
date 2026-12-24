"""人・らくだ・鳥などの生き物。丸みのある立体を符号つき距離で溶かし合わせて網にする（blob）。遠目用で顔は簡素、着衣のみ"""
import numpy as np, math
from core.kit import Mesh, join, tube, lathe, box, cyl, spline
def _cap(P, a, b, ra, rb):
    a, b = np.asarray(a, float), np.asarray(b, float); d = b - a; t = np.clip(((P - a) @ d) / max(d @ d, 1e-9), 0, 1); return np.linalg.norm(P - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
def _ell(P, c, r): r = np.asarray(r, float); q = (P - np.asarray(c, float)) / r; k = np.linalg.norm(q, axis=-1); return (k - 1) * r.min() * np.clip(k, .5, 1)
def _smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def blob(parts, k=.04, res=.03, mat='cloth_cream', fn=None, pad=.12):
    """parts: ('cap', a, b, ra, rb) / ('ell', 中心, 半径3) / ('cut', 中心, 半径3)。k=溶け合いの幅 m、res=網の細かさ m。fn(P, d) で距離を加工できる"""
    from skimage.measure import marching_cubes
    q = []
    for p in parts:
        if p[0] == 'cap': q += [np.minimum(p[1], p[2]) - max(p[3], p[4]), np.maximum(p[1], p[2]) + max(p[3], p[4])]
        elif p[0] == 'ell': q += [np.subtract(p[1], p[2]), np.add(p[1], p[2])]
    lo, hi = np.min(q, 0) - pad, np.max(q, 0) + pad; n = np.ceil((hi - lo) / res).astype(int) + 1; G = np.stack(np.meshgrid(*[lo[i] + np.arange(n[i]) * res for i in range(3)], indexing='ij'), -1); d = None
    for p in parts:
        e = _cap(G, *p[1:]) if p[0] == 'cap' else _ell(G, p[1], p[2]); d = e if d is None else (np.maximum(d, -e) if p[0] == 'cut' else _smin(d, e, k))
    if fn: d = fn(G, d)
    V, F, _, _ = marching_cubes(d.astype('f4'), 0., spacing=(res,) * 3); m = Mesh(V + lo, F, names=[mat]); v = m.P[m.F]; vol = np.einsum('ij,ij->i', v[:, 0], np.stack([v[:, 1, 1] * v[:, 2, 2] - v[:, 1, 2] * v[:, 2, 1], v[:, 1, 2] * v[:, 2, 0] - v[:, 1, 0] * v[:, 2, 2], v[:, 1, 0] * v[:, 2, 1] - v[:, 1, 1] * v[:, 2, 0]], -1)).sum()
    if vol < 0: m.F = m.F[:, ::-1]
    return m
def _elbow(s, h, L1, L2, out):  # 肩と手先から肘の位置
    s, h = np.asarray(s, float), np.asarray(h, float); d = h - s; L = np.linalg.norm(d); L_ = min(L, (L1 + L2) * .985); u = d / max(L, 1e-6); h = s + u * L_; a = (L1 ** 2 - L2 ** 2 + L_ ** 2) / (2 * L_); q = math.sqrt(max(L1 ** 2 - a * a, 1e-6)); o = np.asarray(out, float); o = o - (o @ u) * u; o /= max(np.linalg.norm(o), 1e-6); return s + u * a + o * q, h
def person(pose='stand', robe='cloth_cream', scarf='cloth_saffron', skin='skin_b', h=1.68, seed=0, sash='cloth_red', woman=None, hat='scarf', prop=None, res=.022):
    """着衣の人。+y が後ろ、-y が正面（建物の前面と同じ向き）。足裏が z=0。
    pose: stand / walk / carry_head（頭に壺）/ carry（両手に荷）/ sit（地面にすわる）/ lead（手綱を引く）/ point / pray は無し
    hat: scarf / turban / hood。prop: None / 'pot' / 'basket' / 'staff' / 'jug'"""
    r = np.random.default_rng(seed); S = h / 1.68; woman = bool(r.random() < .5) if woman is None else woman; sit = pose == 'sit'; hz = .42 if sit else .92; st = .17 if pose in ('walk', 'lead') else .035; sw = r.uniform(-.03, .03); ch = hz + .40; sh = hz + .49; lean = -.03 if st > .1 else 0
    C = np.array([sw, lean, 0]); shl = lambda s: C + [s * (.165 if woman else .19), 0, sh]
    tg = {'stand': ([-.24, -.02, hz - .06], [.24, -.04, hz - .04]), 'walk': ([-.24, -.24, hz + .02], [.24, .20, hz]), 'carry_head': ([-.24, -.06, hz - .04], [.16, -.10, sh + .50]), 'carry': ([-.14, -.34, hz + .16], [.14, -.34, hz + .16]), 'sit': ([-.20, -.30, hz - .06], [.20, -.30, hz - .10]), 'lead': ([-.24, .10, hz], [.18, .42, hz + .26]), 'point': ([-.24, -.02, hz - .05], [.36, -.56, sh + .10])}[pose]
    A = []; Hn = []
    for s, t in zip((-1, 1), tg): e, w = _elbow(shl(s), C + t, .28, .27, (s * .8, .5, -.5)); A.append((shl(s), e, w)); Hn.append(w)
    ph = r.uniform(0, 6.28); nf = int(r.integers(9, 14)); body = [('cap', C + [0, .01, hz + .02], C + [0, 0, ch + .02], .150, .150), ('cap', shl(-1) * [.8, 1, 1], shl(1) * [.8, 1, 1], .075, .075)]
    if sit: body += [('ell', C + [0, -.10, .17], (.40, .36, .17)), ('cap', C + [-.2, -.05, .16], C + [-.12, -.38, .13], .12, .10), ('cap', C + [.2, -.05, .16], C + [.12, -.38, .13], .12, .10)]
    else: body += [('cap', C + [0, .0, hz - .02], C + [0, st * .3, .16], .17, .245 if woman else .20), ('cap', C + [-.06, 0, hz - .1], C + [-.08, -st, .17], .13, .15), ('cap', C + [.06, 0, hz - .1], C + [.08, st, .17], .13, .15)]
    for a, e, w in A: body += [('cap', a, e, .072, .066), ('cap', e, w, .064, .080)]
    def folds(P, d):
        t = np.arctan2(P[..., 1] - lean, P[..., 0]); z = P[..., 2]; w = np.clip((hz + .1 - z) / (.5 if not sit else .3), 0, 1); d = d + (.018 if not sit else .010) * w * np.sin(t * nf + ph + 1.6 * np.sin(z * 3 + ph)) + .006 * np.sin(z * 34 + 5 * np.sin(t * 2 + ph)) * np.exp(-((z - ch + .05) / .16) ** 2); return np.maximum(d, (.045 if not sit else .012) - z)
    m = [blob(body, .055, res, robe, folds)]; hc = C + [0, -.012, sh + .245]
    m.append(blob([('ell', hc, (.076, .092, .112)), ('ell', hc + [0, -.030, -.052], (.052, .058, .058)), ('cap', C + [0, .005, sh], hc + [0, .02, -.06], .052, .050), ('cap', hc + [0, -.088, .008], hc + [0, -.108, -.020], .009, .013)], .025, .011, skin))
    for s in (-1, 1): m.append(blob([('ell', hc + [s * .030, -.083, .012], (.012, .008, .008))], .01, .005, 'hair_dark', pad=.02)); w = Hn[(s + 1) // 2]; a = A[(s + 1) // 2]; u = (w - a[1]) / np.linalg.norm(w - a[1]); m.append(blob([('ell', w + u * .055, (.034, .034, .046)), ('cap', w + u * .02, w + u * .125 + [0, -.01, 0], .028, .014)], .02, .011, skin))
    if not sit:
        for s in (-1, 1): m.append(blob([('ell', C + [s * .085, s * st * 1.0 - .05, .035], (.047, .115, .042))], .02, .018, 'wood_dark').warp(lambda P: np.c_[P[:, :2], np.maximum(P[:, 2], 0)]))
    if hat == 'turban': m.append(blob([('ell', hc + [0, .012, .075], (.112, .118, .062)), ('ell', hc + [0, .015, .115], (.085, .088, .058))], .03, .016, scarf, lambda P, d: d + .006 * np.sin((P[..., 2] * 1.0 + .5 * P[..., 0]) * 150)))
    else:
        g = .118 if hat == 'hood' else .104; m.append(blob([('ell', hc + [0, .022, .018], (g, g + .012, g + .034)), ('cap', hc + [0, .05, -.05], C + [0, .085, ch - (.12 if woman else 0)], .098, .145), ('cut', hc + [0, -.105, -.022], (.070, .085, .098))], .05, .016, scarf, lambda P, d: d + .006 * np.sin(np.arctan2(P[..., 1], P[..., 0]) * 11 + ph)))
    if sash and not sit: m.append(lathe([(.158, hz + .06), (.172, hz + .075), (.174, hz + .12), (.160, hz + .135)], 28, sash).scale(1.05, .98, 1).move(*C))
    from core import kit as K
    if prop == 'staff': w = Hn[0]; m.append(tube([w + [0, -.03, -w[2]], w + [0, -.03, 0], w + [0, -.02, .62]], .016, 6, 'wood'))
    if pose == 'carry_head' or prop == 'pot': b = hc + [0, .0, .13] if pose == 'carry_head' else (Hn[0] + Hn[1]) / 2 + [0, -.10, -.10]; m.append(K.pot(.36, seed, 'terracotta').move(*b))
    if prop == 'basket': b = (Hn[0] + Hn[1]) / 2 + [0, -.08, -.08]; m.append(lathe([(0, 0), (.15, 0), (.21, .16), (.19, .17), (.14, .05), (0, .05)], 18, 'rope').move(*b)); m += [blob([('ell', b + [r.uniform(-.1, .1), r.uniform(-.1, .1), .13], (.05, .05, .045))], .01, .02, 'dates') for _ in range(5)]
    return join(m).scale(S)
def camel(pose='stand', seed=0, load=True, mat='camel', blanket='carpet', res=.045):
    """ひとこぶらくだ。頭は -y。肩高 約1.9m。pose: stand / walk / sit / drink"""
    r = np.random.default_rng(seed); sit = pose == 'sit'; z = .62 if sit else 1.45; dr = pose == 'drink'
    hd = np.array([r.uniform(-.1, .1), -1.62 if not dr else -1.75, z + .78 if not dr else .32]); nk = np.array([0, -1.32, z + .02 if not dr else z - .35]); b = [('ell', (0, 0, z), (.40, .78, .44)), ('ell', (0, -.52, z + .02), (.31, .36, .38)), ('ell', (0, .55, z - .02), (.32, .36, .36)), ('ell', (0, .06, z + .44), (.20, .34, .32)), ('cap', (0, -.72, z + .05), nk, .21, .135), ('cap', nk, hd + [0, .10, -.02], .130, .095)]
    b += [('ell', hd, (.095, .17, .105)), ('cap', hd + [0, -.10, -.03], hd + [0, -.26, -.07], .075, .062), ('cap', (0, .85, z + .12), (0, 1.0, z - .38), .035, .02)] + [('cap', hd + [s * .07, .10, .07], hd + [s * .10, .13, .17], .025, .012) for s in (-1, 1)]
    if sit:
        for sx in (-1, 1): b += [('cap', (sx * .24, -.50, .42), (sx * .28, -.92, .14), .13, .08), ('cap', (sx * .28, -.92, .12), (sx * .26, -.35, .08), .075, .07), ('cap', (sx * .28, .5, .42), (sx * .36, .05, .15), .17, .09), ('cap', (sx * .36, .05, .13), (sx * .34, .62, .08), .08, .07)]
    else:
        w = .24 if pose == 'walk' else .03
        for sx, sy, o in ((-1, -1, 1), (1, -1, -1), (-1, 1, -1), (1, 1, 1)):
            y0 = -.52 if sy < 0 else .60; kn = (sx * .20, y0 - o * w * .6 - .03, .74); ft = (sx * .19, y0 - o * w + (.05 if sy > 0 else 0), .07); b += [('cap', (sx * .19, y0, z - .16), kn, .15 if sy > 0 else .125, .072), ('cap', kn, ft, .066, .052), ('ell', (ft[0], ft[1] - .03, .05), (.095, .12, .05))]
    m = [blob(b, .085, res, mat, lambda P, d: d + .008 * np.sin(P[..., 0] * 31) * np.sin(P[..., 1] * 27 + P[..., 2] * 23), pad=.15)]
    m += [blob([('ell', hd + [s * .082, -.03, .035], (.016, .022, .018))], .01, .009, 'hair_dark', pad=.03) for s in (-1, 1)]
    if load:
        m.append(blob([('ell', (0, .05, z + .20), (.47, .50, .40)), ('ell', (0, .05, z + .50), (.24, .38, .33)), ('cut', (0, .05, z - .62), (.9, .9, .72))], .10, .05, blanket)); 
        for s in (-1, 1): m.append(blob([('ell', (s * .52, .06, z + .06), (.17, .36, .30))], .05, .05, r.choice(['cloth_stripe', 'cloth_red', 'rope', 'cloth_teal']))); m.append(tube([(s * .54, -.28, z + .2), (s * .3, -.12, z + .62), (0, .05, z + .86)], .014, 5, 'rope'))
        m.append(tube([hd + [.08, -.13, -.02], hd + [0, -.15, .06], hd + [-.08, -.13, -.02], hd + [0, -.14, -.12], hd + [.08, -.13, -.02]], .012, 5, 'cloth_red'))
    return join(m)
def bird(span=.9, flap=.25, mat='fur_white'):
    """飛ぶ鳥。頭は -y"""
    m = [blob([('ell', (0, 0, 0), (.07, .20, .065)), ('ell', (0, -.21, .03), (.042, .055, .042)), ('cap', (0, -.25, .025), (0, -.31, .012), .012, .004), ('cap', (0, .15, 0), (0, .33, .01), .045, .02)], .04, .02, mat)]
    for s in (-1, 1): x = np.linspace(0, 1, 9); z = flap * np.sin(x * 2.2) * span / 2; c = .15 * (1 - x ** 2.2) + .03; y = -.05 + .10 * x ** 2 - .05 * np.sin(x * 3.1); P = np.concatenate([np.stack([s * x * span / 2, y - c / 2 + q * c, z + t], -1) for q, t in ((0, 0), (.4, .014), (1, 0), (.4, -.008))]); n = 9; F = [[a * n + i, a * n + i + 1, ((a + 1) % 4) * n + i + 1, ((a + 1) % 4) * n + i] for a in range(4) for i in range(n - 1)]; F = np.array(F); F = F if s < 0 else F[:, ::-1]; m.append(Mesh(P, np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]]), names=[mat]))
    return join(m)

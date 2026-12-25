"""人・らくだ・鳥などの生き物。丸みのある立体を符号つき距離で溶かし合わせて網にする（blob）。遠目用で顔は簡素、着衣のみ"""
import numpy as np, math
from core.kit import Mesh, join, tube, lathe, box, cyl, spline, grid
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
def paint(m, fn, mat, tint=0.):
    """面の重心で場所を選び、材質を塗り替える。fn(重心) -> bool"""
    k = fn(m.P[m.F].mean(1)); r = m.copy(); r.names = list(m.names) + [mat]; r.M = np.where(k, len(m.names), m.M).astype(np.int16)
    if tint: r.T[np.unique(m.F[k])] += tint
    return r
def _touch(m, o, d):
    """点 o から向き d に見た網の表面の点（線や目鼻を肌に沿わせる）"""
    o = np.asarray(o, float); d = np.asarray(d, float) / np.linalg.norm(d); v = m.P - o; t = v @ d; e = np.linalg.norm(v - t[:, None] * d, axis=1) + 9 * (t < 0); return o + d * float(np.mean(t[np.argsort(e)[:3]]))
def _band(c, u, rx, w, t, mat, ry=None, n=16):
    """軸 u のまわりの帯（袖口・鉢巻き）"""
    u = np.asarray(u, float) / np.linalg.norm(u); a = np.cross(u, [0, 1., 0]) if abs(u[1]) < .9 else np.cross(u, [1., 0, 0]); a /= np.linalg.norm(a); b = np.cross(u, a); q = np.linspace(0, 2 * np.pi, n, endpoint=False); ry = ry or rx; R = np.cos(q)[:, None] * a, np.sin(q)[:, None] * b
    P = np.stack([np.asarray(c) + R[0] * (rx + k * t) + R[1] * (ry + k * t) + u * z * w for k, z in ((-1, -.5), (1, -.4), (1, .4), (-1, .5))]); m = grid(P, wrapv=True, mat=mat); v = m.P[m.F[len(m.F) // 2]]; return m if np.cross(v[1] - v[0], v[2] - v[0]) @ (v.mean(0) - c) > 0 else Mesh(m.P, m.F[:, ::-1], m.M, m.names, m.T)
def _fur(m, fn, n, L, w, mat, lay=(0, 0, -1.), seed=0, tint=0., wild=.16):
    """毛の房: 網の表面から生える先の尖った三角錐の束。fn(点, 法線) -> bool で生える場所を選ぶ"""
    r = np.random.default_rng(seed + 5); v = m.P[m.F]; N = np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0]); A = np.linalg.norm(N, axis=1) + 1e-12; N = N / A[:, None]; c = v.mean(1); k = np.nonzero(fn(c, N))[0]
    if not len(k): return Mesh()
    k = r.choice(k, n, p=A[k] / A[k].sum()); c, N = c[k], N[k]; d = N * .55 + np.asarray(lay, float) + r.normal(0, wild, (n, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); s = np.cross(d, r.normal(0, 1, (n, 3))); s /= np.linalg.norm(s, axis=1, keepdims=True); q = np.cross(d, s); l = L * r.uniform(.6 if wild < .2 else .35, 1.25 if wild < .2 else 1.4, (n, 1)); o = c - N * .02
    P = np.stack([o + w * (s * math.cos(a) + q * math.sin(a)) for a in (0, 2.094, 4.189)] + [o + d * l], 1).reshape(-1, 3); I = np.arange(n)[:, None, None] * 4; F = (I + np.array([[0, 1, 3], [1, 2, 3], [2, 0, 3]])[None]).reshape(-1, 3); return Mesh(P, F, names=[mat], T=np.repeat(r.uniform(-.12, .12, n) + tint, 4))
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
    q = np.random.default_rng(seed + 977); trim = sash or scarf; trim = next(c for c in (trim, scarf, 'cloth_teal', 'cloth_red') if c != robe)  # 縁取りの色（衣と必ず違える）
    if sit:  # あぐら: 横へ開いたひざ、前で組むすね、ひざの間にたるむ布
        body += [('cap', C + [0, .05, .17], C + [0, .01, hz], .18, .155), ('ell', C + [0, -.10, .09], (.25, .22, .085))]
        for s in (-1, 1): body += [('cap', C + [s * .11, .02, .165], C + [s * .37, -.17, .150], .125, .100), ('cap', C + [s * .37, -.19, .115], C + [-s * .03, -.37 - .05 * s, .080], .088, .062)]
    else: body += [('cap', C + [0, .0, hz - .02], C + [0, st * .3, .16], .17, .245 if woman else .20), ('cap', C + [-.06, 0, hz - .1], C + [-.08, -st, .17], .13, .15), ('cap', C + [.06, 0, hz - .1], C + [.08, st, .17], .13, .15)]
    for a, e, w in A: body += [('cap', a, e, .072, .066), ('cap', e, w, .064, .080)]
    def folds(P, d):
        t = np.arctan2(P[..., 1] - lean, P[..., 0]); z = P[..., 2]; w = np.clip((hz + .1 - z) / (.5 if not sit else .3), 0, 1); d = d + (.018 if not sit else .005) * w * np.sin(t * nf + ph + 1.6 * np.sin(z * 3 + ph)) + .006 * np.sin(z * 34 + 5 * np.sin(t * 2 + ph)) * np.exp(-((z - ch + .05) / .16) ** 2); return np.maximum(d, (.045 if not sit else .012) - z)
    robe_ = blob(body, .055, res, robe, folds); m = [robe_]; cuff = [_band(w - (w - e) / np.linalg.norm(w - e) * .012, w - e, .083, .040, .007, trim) for a, e, w in A]
    if not sit: zz = robe_.P[:, 2]; fr = np.round((zz / res) % 1, 2) % 1; u_, n_ = np.unique(fr, return_counts=True); off = u_[n_.argmax()] * res; zh = off + round((.13 - off) / res) * res; m = [paint(robe_, lambda c: (c[:, 2] < zh) & (c[:, 2] > .05), trim)]  # 裾の縁取り
    fy = lambda x, z: _touch(robe_, C + [x, .0, z], (0, -1, 0)) + [0, -.002, 0]; low = hz - .02 if sit else .15
    m += cuff + [tube(np.stack([fy(0, z) for z in np.linspace(ch - .03, low, 9)]), .0095, 5, trim), tube(np.stack([fy(x, z) for x, z in ((-.085, sh + .035), (-.066, sh - .01), (-.036, ch + .02), (0, ch - .035), (.036, ch + .02), (.066, sh - .01), (.085, sh + .035))]), .014, 6, trim)]  # 袖口・前の合わせ・襟
    hc = C + [0, -.012, sh + .245]
    m.append(blob([('ell', hc, (.076, .092, .112)), ('ell', hc + [0, -.030, -.052], (.052, .058, .058)), ('cap', C + [0, .005, sh], hc + [0, .02, -.06], .052, .050), ('cap', hc + [0, -.088, .008], hc + [0, -.108, -.020], .009, .013)], .025, .011, skin))
    for s in (-1, 1): m.append(blob([('ell', hc + [s * .030, -.083, .012], (.012, .008, .008))], .01, .005, 'hair_dark', pad=.02)); w = Hn[(s + 1) // 2]; a = A[(s + 1) // 2]; u = (w - a[1]) / np.linalg.norm(w - a[1]); m.append(blob([('ell', w + u * .055, (.034, .034, .046)), ('cap', w + u * .02, w + u * .125 + [0, -.01, 0], .028, .014)], .02, .011, skin))
    if sit:  # 組んだ足先（すねの先から出る素足）
        for s in (-1, 1): m.append(blob([('cap', C + [-s * .05, -.415 - .05 * s, .072], C + [-s * .19, -.400 - .05 * s, .050], .045, .034), ('ell', C + [-s * .215, -.398 - .05 * s, .048], (.032, .030, .026))], .02, .016, skin))
    if not sit:
        for s in (-1, 1): m.append(blob([('ell', C + [s * .085, s * st * 1.0 - .05, .035], (.047, .115, .042))], .02, .018, 'wood_dark').warp(lambda P: np.c_[P[:, :2], np.maximum(P[:, 2], 0)]))
    if hat == 'turban': m.append(blob([('ell', hc + [0, .012, .075], (.112, .118, .062)), ('ell', hc + [0, .015, .115], (.085, .088, .058))], .03, .016, scarf, lambda P, d: d + .006 * np.sin((P[..., 2] * 1.0 + .5 * P[..., 0]) * 150))); m.append(blob([('ell', hc + [0, -.112, .088], (.016, .010, .020))], .01, .009, 'gold', pad=.03))
    if hat == 'turban' and q.random() < .55: m.append(blob([('cap', hc + [.05, .10, .05], C + [.09, .13, ch + .08], .034, .046), ('cap', hc + [.05, .10, .05], hc + [0, .09, .07], .034, .03)], .03, .022, scarf))  # 後ろへ垂らした端
    elif hat != 'turban':
        g = .118 if hat == 'hood' else .104; kind = int(q.integers(3)); ends = [[('cap', hc + [0, .05, -.05], C + [0, .085, ch - (.12 if woman else 0)], .098, .145)], [('cap', hc + [0, .05, -.05], C + [0, .070, sh - .04], .098, .150), ('cap', C + [.12, -.03, sh + .04], C + [-.075, -.158, ch + .05], .056, .044), ('cap', C + [-.075, -.158, ch + .05], C + [-.10, -.172, ch - .10], .044, .052)], [('cap', hc + [0, .05, -.05], C + [0, .080, ch + .02], .098, .160)]][kind]  # 長く垂らす／首に巻いて肩へ流す／短く肩まで
        m.append(blob([('ell', hc + [0, .022, .018], (g, g + .012, g + .034))] + ends + [('cut', hc + [0, -.105, -.022], (.070, .085, .098))], .05, .016, scarf, lambda P, d: d + .007 * np.sin(np.arctan2(P[..., 1] - C[1] - .05, P[..., 0] - C[0]) * 5 + ph + P[..., 2] * 7)))
        if hat == 'scarf': m += [_band(hc + [0, .010, .074], (0, -.20, 1), .101, .026, .009, trim, .119), blob([('ell', hc + [0, -.034, .052], (.068, .056, .046))], .01, .014, 'hair_dark')]  # 鉢巻きと生え際
    if not woman and q.random() < .5: m.append(blob([('ell', hc + [0, -.046, -.100], (.048, .040, .036)), ('ell', hc + [0, -.020, -.070], (.066, .050, .030))], .02, .013, 'hair_dark').tint(.35))  # ひげ
    if sash: m.append(lathe([(.158, hz + .06), (.172, hz + .075), (.174, hz + .12), (.160, hz + .135)], 28, sash).scale(1.05, .98, 1).move(*C))
    from core import kit as K
    if prop == 'staff': w = Hn[0]; m.append(tube([w + [0, -.03, -w[2]], w + [0, -.03, 0], w + [0, -.02, .62]], .016, 6, 'wood'))
    if pose == 'carry_head' or prop == 'pot': b = hc + [0, .0, .13] if pose == 'carry_head' else (Hn[0] + Hn[1]) / 2 + [0, -.10, -.10]; m.append(K.pot(.36, seed, 'terracotta').move(*b))
    if prop == 'basket': b = (Hn[0] + Hn[1]) / 2 + [0, -.08, -.08]; m.append(lathe([(0, 0), (.15, 0), (.21, .16), (.19, .17), (.14, .05), (0, .05)], 18, 'rope').move(*b)); m += [blob([('ell', b + [r.uniform(-.1, .1), r.uniform(-.1, .1), .13], (.05, .05, .045))], .01, .02, 'dates') for _ in range(5)]
    return join(m).scale(S)
def camel(pose='stand', seed=0, load=True, mat='camel', blanket='carpet', res=.045):
    """ひとこぶらくだ。頭は -y。肩高 約1.9m。pose: stand / walk / sit / drink（口先は z=.10）
    mat: camel（砂色）/ fur_dark（焦げ茶）/ fur_white（淡い砂色）。ほかの材質（石の彫刻など）は一色のまま"""
    r = np.random.default_rng(seed); sit = pose == 'sit'; z = .62 if sit else 1.45; dr = pose == 'drink'; base, dark, tb, td = {'camel': ('camel', 'fur_dark', 0., .10), 'fur_dark': ('fur_dark', 'fur_dark', .12, -.30), 'fur_white': ('camel', 'camel', .22, -.28)}.get(mat, (mat, mat, 0., 0.)); live = mat in ('camel', 'fur_dark', 'fur_white')
    hd = np.array([r.uniform(-.1, .1), -1.62 if not dr else -1.75, z + .78 if not dr else .36]); f, u = (np.array([0, -.97, -.24]), np.array([0, -.24, .97])) if not dr else (np.array([0, -.78, -.626]), np.array([0, -.626, .78])); X = np.array([1., 0, 0]); hx = hd[0]
    nk = [((0, -.58, z + .03), .26), ((hx * .1, -1.00, z - .04), .180), ((hx * .4, -1.32, z + .16), .125), ((hx * .8, -1.49, z + .46), .096), (tuple(hd - f * .10 - u * .03), .086)] if not dr else [((0, -.58, z - .02), .26), ((hx * .1, -.98, z - .24), .180), ((hx * .4, -1.27, .92), .128), ((hx * .8, -1.47, .62), .098), (tuple(hd - f * .11 + u * .03), .086)]  # 首: 根もとから頭へ先細りの曲線
    b = [('ell', (0, 0, z), (.40, .78, .44)), ('ell', (0, -.52, z + .02), (.31, .36, .38)), ('ell', (0, .55, z - .02), (.32, .36, .36)), ('ell', (0, .06, z + .44), (.20, .34, .32)), ('cap', (0, .85, z + .12), (0, 1.0, z - .38), .035, .02)] + [('cap', p0, p1, r0, r1) for (p0, r0), (p1, r1) in zip(nk[:-1], nk[1:])]
    if sit:
        for sx in (-1, 1): b += [('cap', (sx * .24, -.50, .42), (sx * .28, -.92, .14), .13, .08), ('cap', (sx * .28, -.92, .12), (sx * .26, -.35, .08), .075, .07), ('cap', (sx * .28, .5, .42), (sx * .36, .05, .15), .17, .09), ('cap', (sx * .36, .05, .13), (sx * .34, .62, .08), .08, .07)]
    else:
        w = .24 if pose == 'walk' else .03
        for sx, sy, o in ((-1, -1, 1), (1, -1, -1), (-1, 1, -1), (1, 1, 1)):
            y0 = -.52 if sy < 0 else .60; kn = (sx * .20, y0 - o * w * .6 - .03, .74); ft = (sx * .19, y0 - o * w + (.05 if sy > 0 else 0), .07); b += [('cap', (sx * .19, y0, z - .16), kn, .15 if sy > 0 else .125, .066), ('ell', kn, (.082, .086, .090)), ('cap', kn, ft, .060, .050), ('ell', (ft[0], ft[1] - .03, .05), (.095, .12, .05))]
    body = blob(b, .085, res, base, lambda P, d: d + .008 * np.sin(P[..., 0] * 31) * np.sin(P[..., 1] * 27 + P[..., 2] * 23), pad=.15).tint(tb); wob = lambda c: .05 * np.sin(c[:, 0] * 23 + seed) * np.sin(c[:, 1] * 19) + .03 * np.sin(c[:, 1] * 41 + c[:, 2] * 37)
    ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); Nk = np.array([q[0] for q in nk]); under = lambda c: np.interp(-c[:, 1], -Nk[:, 1], Nk[:, 2]) - c[:, 2]
    hump = lambda c: ss(z + .50, z + .74, c[:, 2] + wob(c)) * ss(.55, .35, np.abs(c[:, 1] - .06)); bib = lambda c: ss(-.70, -.86, c[:, 1]) * ss(nk[3][0][1] - .06, nk[3][0][1] + .10, c[:, 1]) * ss(.0, .13, under(c) + wob(c)); tail = lambda c: ss(.90, .96, c[:, 1]) * ss(z - .10, z - .24, c[:, 2]) * (c[:, 2] > (0. if sit else .85))
    knee = lambda c: ss(.13, .03, np.abs(c[:, 2] - .75) + wob(c) * .4) * (np.abs(c[:, 1]) < 1.1) if not sit else ss(.22, .10, c[:, 2] + wob(c)) * ss(-.84, -.94, c[:, 1])  # 毛の濃い所 0..1（こぶ・首の下・尾の先・ひざ）
    hs = 1.13; G = lambda a, s, h: hd + (f * a + X * s + u * h) * hs; hr = max(.019, res * .42)  # 頭: 頭頂・ほお・鼻づら・ふくらんだ唇・下あご・まゆ・耳
    hp = [('cap', G(-.05, 0, .01), G(.06, 0, .015), .112 * hs, .100 * hs), ('cap', G(-.02, 0, -.055), G(.10, 0, -.050), .082 * hs, .066 * hs), ('cap', G(.08, 0, .005), G(.22, 0, -.010), .078 * hs, .060 * hs), ('ell', G(.265, 0, -.008), (.076 * hs, .066 * hs, .060 * hs)), ('cap', G(.10, 0, -.080), G(.235, 0, -.078), .040 * hs, .038 * hs)] + [('ell', G(.035, s * .078, .062), (.034, .050, .026)) for s in (-1, 1)] + [('cap', G(-.075, s * .085, .070), G(-.110, s * .150, .165), .036, .015) for s in (-1, 1)]
    head = blob(hp, .035, hr, base, pad=.08).tint(tb); m = [body, head]; pt = lambda o, d: _touch(head, G(*o), f * d[0] + X * d[1] + u * d[2]); eye = 'hair_dark' if live else mat
    m.append(tube(np.stack([pt((.17, 0, -.050), (math.cos(a), math.sin(a), 0)) for a in np.linspace(-1.95, 1.95, 13)]), .0075, 5, eye))  # 口の線
    for s in (-1, 1):
        e = pt((.045, 0, .030), (.18, s, .10)); n = pt((.235, 0, .0), (.75, s * .55, .52)); m += [blob([('ell', e, (.021, .025, .023))], .01, .010, eye, pad=.03), blob([('cap', e + f * .034 + X * s * .003 + u * .010, e - f * .034 + X * s * .003 + u * .012, .012, .012), ('ell', e + u * .024, (.018, .034, .014))], .014, .011, base, pad=.03).tint(td if live else 0), blob([('cap', n - X * s * .012 + f * .010, n + X * s * .012 - f * .008, .009, .007)], .01, .007, eye, pad=.02)]  # 目・まぶた・鼻の穴
    if live:
        body.T[:] = body.T - .40 * np.clip(hump(body.P) + bib(body.P) + tail(body.P) + knee(body.P) * .8, 0, 1); k = max(.35, min(1., .055 / res)); N_ = lambda n: int(n * k); fd, ft_ = (dark, td) if mat != 'camel' else ('fur_dark', .30)  # 色は頂点でぼかし、上に毛の房を寝かせる
        m += [_fur(body, lambda c, n: (bib(c) > .55) & (n[:, 2] < .35), N_(820), .070, .013, fd, (0, .35, -1.5), seed, ft_ + .16, .42), _fur(body, lambda c, n: tail(c) > .5, N_(40), .17, .009, fd, (0, .1, -2.), seed + 1, ft_), _fur(head, lambda c, n: ((c - hd) @ f < .02) & ((c - hd) @ u > .085) & (np.abs((c - hd)[:, 0]) < .075), N_(80), .055, .009, fd, tuple(-f * .9 + u * .3), seed + 2, ft_), _fur(body, lambda c, n: knee(c) > .5, N_(110), .040, .009, fd, (0, 0, -1.5), seed + 3, ft_)]
        if not load: m.append(_fur(body, lambda c, n: hump(c) > .6, N_(330), .060, .011, fd, (0, 1.5, -.5), seed + 4, ft_))
    if load:
        cl = blob([('ell', (0, .05, z + .20), (.47, .50, .40)), ('ell', (0, .05, z + .50), (.24, .38, .33)), ('cut', (0, .05, z - .62), (.9, .9, .72))], .10, .05, blanket); m.append(paint(cl, lambda c: _ell(c, (0, .05, z - .62), (.9, .9, .72)) < .055, 'cloth_saffron') if live else cl)  # 掛け布の縁取り
        for s in (-1, 1): m.append(blob([('ell', (s * .52, .06, z + .06), (.17, .36, .30))], .05, .05, r.choice(['cloth_stripe', 'cloth_red', 'rope', 'cloth_teal']))); m.append(tube([(s * .54, -.28, z + .2), (s * .3, -.12, z + .62), (0, .05, z + .86)], .014, 5, 'rope'))
        a = np.linspace(0, 2 * np.pi, 13); m += [tube(np.stack([pt((o, 0, -.03), (0, math.sin(q), math.cos(q))) for q in a]), .011, 5, 'cloth_red') for o in (.15,)] + [tube(np.stack([pt((o, 0, -.02), (.05, s, .0)) for o in (.15, .08, 0., -.06)]), .010, 5, 'cloth_red') for s in (-1, 1)]  # 頭絡
    return join(m)
def bird(span=.9, flap=.25, mat='fur_white'):
    """飛ぶ鳥。頭は -y。細い胴・伸びた首・くちばし・扇の尾羽・手首で折れて先の尖る翼"""
    m = [blob([('ell', (0, .02, 0), (.045, .165, .042)), ('cap', (0, -.10, .006), (0, -.245, .035), .032, .018), ('ell', (0, -.268, .040), (.025, .036, .025))], .035, .013, mat, pad=.05), tube([(0, -.292, .038), (0, -.330, .034), (0, -.372, .024)], [.011, .008, .002], 5, 'cloth_saffron')]
    for s in (-1, 1): m.append(blob([('ell', (s * .021, -.280, .046), (.006, .007, .006))], .004, .004, 'hair_dark', pad=.012))
    def plate(A, B, t, tip=0.):  # 前縁 A・後縁 B の間を張る、中ほどの厚い板
        n = len(A); M = A * .62 + B * .38; q = np.linspace(1, .25, n)[:, None] * [[0, 0, t]]; P = np.stack([A, M + q, B, M - q * .6]); g = grid(P, wrapv=True, mat=mat); g.T[:] = np.tile(np.linspace(0, 1, n) ** 3 * tip, 4); return g
    x = np.array([0, .12, .26, .42, .58, .74, .88, 1.]); y0 = np.array([-.085, -.098, -.118, -.130, -.108, -.060, -.004, .070]); c = np.array([.150, .150, .142, .128, .112, .088, .055, .004]); z = flap * np.sin(x * 2.2) * span / 2; k = span / .9
    for s in (-1, 1):
        A = np.stack([s * x * span / 2, y0 * k, z], -1); w = plate(A, A + np.stack([0 * x, c * k, -.012 * x], -1), .012, -.35); t = np.linspace(0, 1, 4); u = plate(np.stack([s * (.012 + .070 * t), .150 + .165 * t, 0 * t], -1), np.stack([0 * t + s * .001, .150 + .200 * t, 0 * t], -1), .007, -.2)
        for g in (w, u): v = g.P[g.F]; nn = np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0]); up = v.mean(1)[:, 2] - np.interp(np.abs(v.mean(1)[:, 0]), x * span / 2, z) if g is w else v.mean(1)[:, 2]; m.append(g if (nn[:, 2] * np.sign(up)).sum() > 0 else Mesh(g.P, g.F[:, ::-1], g.M, g.names, g.T))
    return join(m)

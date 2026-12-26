"""身につける物と手に持つ物：金と紅玉のティアラ、首飾り、耳飾り、右腕に抱く赤い薔薇の花束、左手が触れる柱の薔薇の枝。"""
from human import *
from body import ORIGIN, RB, tw, tb
from dress import GOLDC, PEARL, CRIM, CRIM_T, pearls, whole
from props import rose, leaflet, basis, ROSE, ROSE_T, LEAF, LEAF_T, AC, AW
RUBY = lch(.42, .165, 18)
def gem(n=8):
    """面で切った宝石（法線は面ごと）。長さ 1 のしずく形"""
    a = np.arange(n) * 2 * np.pi / n; rings = [(.0, -.55), (.30, -.32), (.42, -.02), (.26, .30), (.0, .50)]; V, I = [], []
    P = [np.stack([np.cos(a + (k % 2) * np.pi / n) * r, np.full(n, y), np.sin(a + (k % 2) * np.pi / n) * r], 1) for k, (r, y) in enumerate(rings)]
    for k in range(4):
        for j in range(n):
            q = [P[k][j], P[k][(j + 1) % n], P[k + 1][(j + 1) % n], P[k + 1][j]]; T = [(q[0], q[1], q[2]), (q[0], q[2], q[3])]
            for t in T:
                if np.linalg.norm(np.cross(t[1] - t[0], t[2] - t[0])) > 1e-9: V += list(t)
    V = np.array(V).reshape(-1, 3, 3); m = np.cross(V[:, 1] - V[:, 0], V[:, 2] - V[:, 0]); f = (m * V.mean(1)).sum(1) < 0; V[f] = V[f][:, ::-1]; m = norm(np.cross(V[:, 1] - V[:, 0], V[:, 2] - V[:, 0])); return V.reshape(-1, 3), np.repeat(m, 3, 0), np.arange(len(V) * 3).reshape(-1, 3)
def jewel(S):
    D = np.load(CACHE + '/head.npz'); H, E = D['H'], D['E']; Rm = H[:3, :3]; tr = lambda p: np.asarray(p) @ Rm.T + H[:3, 3]; X = np.load(CACHE + '/hair.npz')['X']; from scipy.spatial import cKDTree as KD; from scipy.ndimage import gaussian_filter1d as gf
    W_, GM, PL = [], [], []; cen = np.array([0, .010, -.078]); a = np.radians(np.linspace(-66, 66, 420)); d = norm(np.stack([np.sin(a), np.cos(a), .42 - .55 * (1 - np.cos(a))], 1)); hs = (X[:, 1:22].reshape(-1, 3) - H[:3, 3]) @ Rm - (E + cen); hr = np.linalg.norm(hs, axis=1); near = KD(hs / hr[:, None]).query_ball_point(d[::6], .055); rad = np.array([np.percentile(hr[k], 90) if len(k) > 8 else np.nan for k in near]); rad = np.interp(np.arange(len(rad)), np.where(np.isfinite(rad))[0], rad[np.isfinite(rad)]); rad = np.interp(np.arange(420), np.arange(70) * 6, gf(rad, 5)) + .0005
    B = E + cen + d * rad[:, None]; T = norm(np.gradient(B, axis=0)); up = norm(d * [1, 1, .15]); up = norm(up - T * (up * T).sum(1, keepdims=True)); fw = np.cross(T, up); fw = fw * np.sign((fw @ [0, 0, 1.]).mean()); t = np.linspace(0, 1, 420); m = np.sin(np.pi * t); at = lambda u, y, z=0.: np.stack([np.interp(u, t, B[:, k] + 0 * t) + np.interp(u, t, up[:, k]) * y + np.interp(u, t, fw[:, k]) * z for k in range(3)], -1)
    hg = lambda u: .0045 + .0040 * np.sin(np.pi * u) ** .8; u = np.linspace(.004, .996, 400); W_ += [(at(u, 0 * u), .0011), (at(u, hg(u)), .0009)]; ub = np.linspace(.01, .99, 78); PL += [(p, .00165) for p in at(ub, hg(ub) * .5, .0008)]
    N = 11; cs = np.linspace(.085, .915, N); hw = (cs[1] - cs[0]) / 2
    for i, c in enumerate(cs):
        e = 1 - abs(i - (N - 1) / 2) / (N / 2); ht = (.009 + .025 * e ** 1.25) * (1 if i % 2 == (N // 2) % 2 else .72); q = np.linspace(-1, 1, 40); y = hg(c) + ht * (1 - np.abs(q)) ** .62 * (1 - .10 * np.sin(np.pi * np.abs(q))); W_.append((at(c + q * hw * .96, y), .00085))
        for sg in (-1, 1): # 内側の渦
            v = np.linspace(0, 1, 34); ang = -1.2 + v * 5.6; r = ht * .20 * (1 - v) ** .75 + .0008; W_.append((at(c + sg * (hw * .42 + np.cos(ang) * r / .30 * .55), hg(c) + ht * .30 + np.sin(ang) * r, .0004), .00055))
        GM.append((at(np.array([c]), np.array([hg(c) + ht * .50]), .0010)[0], np.interp(c, t, np.arange(420)), .0065 + .0065 * e * (1 if i % 2 == (N // 2) % 2 else .6))); PL.append((at(np.array([c]), np.array([hg(c) + ht + .0016]))[0], .0013 + .0011 * e))
        if i < N - 1: PL.append((at(np.array([c + hw]), np.array([hg(c) + .0022]), .0006)[0], .0014))
    P = [(tr(p), r) for p, r in W_]; Gm = [xf(np.stack([Rm @ T[int(k)], Rm @ up[int(k)], Rm @ fw[int(k)]], 1) @ np.diag([1, 1, .62]), tr(p), s) for p, k, s in GM]; pl = [(tr(p), r) for p, r in PL]
    # 首飾り：首の根元を回って鎖骨の間へ垂れる
    f = whole(); th = np.linspace(-np.pi, np.pi, 361); nk = np.load(CACHE + '/posed.npz')['J_neck01'][0]; nb_ = tb(nk); y = nb_[1] + .012 - .078 * ((1 + np.cos(th)) / 2) ** 2.2; r = np.arange(.02, .15, .0008); q = np.stack([nb_[0] + np.sin(th)[:, None] * r, np.broadcast_to(y[:, None], (361, len(r))), nb_[2] - .004 + np.cos(th)[:, None] * r], -1); dd = dist(f, tw(q.reshape(-1, 3)).reshape(q.shape)); k = np.argmax(dd > .0022, 1); C_ = q[np.arange(361), k]; C_ = np.stack([gf(C_[:, j], 5) for j in range(3)], 1); Cw = tw(C_); P.append((Cw, .0009)); nn = norm(np.gradient(Cw, axis=0)); c0 = tw([nb_[0], 0, nb_[2]]) * [1, 0, 1]; o = norm((Cw - c0) * [1, 0, 1]); arc = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Cw, axis=0), axis=1))]); mid = arc[180]
    for j in range(-9, 10):
        i = int(np.argmin(np.abs(arc - (mid + j * .0125)))); s = .0095 - .0005 * abs(j); n = norm(np.cross(nn[i], [0, 1., 0])); n = n * np.sign(n @ o[i]); ax = norm(np.array([0, 1., 0]) - n * n[1]); drop = .0045 + (.013 if j == 0 else .004 * (j % 2 == 0)); s = s * (1.75 if j == 0 else 1.0 if j % 2 == 0 else .55); Gm.append(xf(np.stack([np.cross(ax, n), ax, n], 1) @ np.diag([1, 1, .6]), Cw[i] - ax * drop + n * .0022, s)); P.append((np.stack([Cw[i], Cw[i] - ax * (drop - s * .5) + n * .001]), .0006)); pl.append((Cw[i] + n * .0010, .0019))
    # 耳飾り
    for sg in (1, -1): m_ = (D['ear'] > .5) & (D['P'][:, 0] * sg > 0); q = D['P'][m_]; lo = q[np.argsort(q[:, 1])[:12]].mean(0) + [sg * .002, .003, .003]; e = tr(lo); pl += [(e, .0022), (e + [0, -.0155, 0], .0042)]; P.append((np.stack([e, e + [0, -.014, 0]]), .0006)); Gm.append(xf(np.eye(3), e + [0, -.0075, 0], .0075))
    V, N_, I, _ = cat([tube(p, r, 5) for p, r in P]); S.mesh('goldwire', (V, N_, I), GOLDC, 'gold', h=.04, cast=0); S.mesh('ruby', gem(), RUBY, 'gem', h=.04, cast=0, inst=np.array(Gm)); pearls(S, 'crownpearl', np.array([p for p, _ in pl]), np.array([r for _, r in pl]))
def bouquet(S):
    B = np.load(CACHE + '/posed.npz'); J = lambda n, e=0: B[f'J_{n}_R'][e]; rg = np.random.default_rng(8); c = np.mean([J(f'finger{k}_2', e) for k in (2, 3, 4) for e in (0, 1)] + [J(f'finger{k}_1') for k in (2, 3, 4)], 0); ax = norm(J('finger2_1') - J('finger5_1')); print('  花束の軸(体の座標)', np.round(ax @ RB, 2), '握りの中心', np.round(tb(c), 3)); ax = norm(ax + RB @ [-.55, .55, .10])
    ctr = c + ax * .185; Rb = .092; K = [(rose(22, .85, 21, 13, 12), [], []), (rose(17, .45, 22, 13, 12), [], [])]; st, lm, lc = [], [], []; R0 = basis(ax); n = 17
    for k in range(n):
        t = (k + .5) / n; po = np.arccos(1 - 1.18 * t); az = k * 2.39996; d = R0 @ [np.sin(po) * np.cos(az), np.cos(po), np.sin(po) * np.sin(az)]; p = ctr + d * Rb * rg.uniform(.94, 1.06) * (1 - .10 * (po > 1.2)); kd = int(rg.uniform() < .3); s = rg.uniform(.036, .043) * (1 if kd == 0 else .86); K[kd][1].append(xf(basis(norm(d + ax * .35), spin=rg.uniform(0, 360)), p, s)); K[kd][2].append(rg.uniform(.88, 1.10) * np.array([1, rg.uniform(.85, 1.2), rg.uniform(.85, 1.2)])); a = 2.4 * k; off = R0 @ [np.cos(a) * .0085 * np.sqrt(t), 0, np.sin(a) * .0085 * np.sqrt(t)]; end = c - ax * rg.uniform(.085, .125) - off * 4.5; st.append(tube(spline(np.stack([p - d * s * .3, ctr - ax * .045 + off * 5 + d * .012, c + off, end]), 16), .0024, 6))
        for q in range(3): e = norm(np.cross(d, rg.normal(0, 1, 3))); bp = ctr + d * Rb * .80 + e * .030; nn = norm(d + e * .5 + rg.normal(0, .2, 3)); dd = norm(e + d * .35); dd = norm(dd - nn * (dd @ nn)); lm.append(xf(np.stack([np.cross(nn, dd), nn, dd], 1), bp, rg.uniform(.040, .056))); lc.append(rg.uniform(.85, 1.25) * np.array([rg.uniform(.9, 1.2), 1, rg.uniform(.8, 1.1)]))
    for k in range(16): az = k * 2.39996 * 1.3; d = R0 @ norm([np.cos(az), -.35 + .3 * (k % 3), np.sin(az)]); nn = norm(d * .6 + ax * .8 + rg.normal(0, .15, 3)); dd = norm(d - nn * (d @ nn)); lm.append(xf(np.stack([np.cross(nn, dd), nn, dd], 1), ctr - ax * .025 + d * .060, rg.uniform(.060, .078))); lc.append(rg.uniform(.8, 1.15) * np.array([1, 1, 1]))
    for i, (g, M, col) in enumerate(K): S.mesh(f'brose{i}', g, ROSE, 'petal', h=.03, two=1, tau=ROSE_T, inst=np.array(M), icol=np.array(col))
    S.mesh('bleaf', leaflet(), LEAF, 'leaf', h=.05, two=1, tau=LEAF_T, inst=np.array(lm), icol=np.array(lc)); V, N, I, _ = cat(st)
    # 左手の先の薔薇：柱から前へ伸びた一枝
    q = B['J_finger2_3_L'][1]; q3 = B['J_finger1_3_L'][1]; tip = (q + q3) / 2; root = AC + [AW - .10, 1.02, .26]; to = norm(q - B['J_wrist_L'][0]); p = q + to * .030 + np.array([0, .016, .0]); K2, L2, C2 = [], [], []; cane = spline(np.stack([root + [.06, -.35, -.05], root, (root + p) / 2 + [.05, .02, .03], p + [.045, -.075, -.02], p + [.004, -.014, .0]]), 60); br = [tube(cane, np.linspace(.0062, .0026, 60), 7)]; face = norm(-to * .35 + [-.25, .55, .65]); K2.append(xf(basis(face, spin=40), p, .046)); C2.append([1.02, 1, 1])
    for k, (u, dv, s) in enumerate(((.66, [.05, .10, .10], .036), (.45, [-.02, .12, .12], .044), (.30, [-.10, .05, .10], .030))):
        b = cane[int(u * 59)]; e = b + np.array(dv) * .85; br.append(tube(spline(np.stack([b, b + np.array(dv) * .4 + [0, .015, 0], e]), 12), np.linspace(.0034, .0022, 12), 6)); K2.append(xf(basis(norm(np.array(dv) + [-.1, .35, .5]), spin=k * 77), e, s)); C2.append([.95 + .05 * k, 1, 1])
    for k in range(9):
        i = 8 + k * 5; b = cane[i]; t = norm(cane[i + 1] - cane[i]); e = norm(np.cross(t, rg.normal(0, 1, 3)) + [0, .2, .35]); nn = norm(np.cross(t, e) * .6 + [0, .8, .35]); dd = norm(e - nn * (e @ nn)); s = rg.uniform(.040, .055); br.append(tube(np.stack([b, b + dd * s * 1.5]), .0011, 4)); cc = rg.uniform(.85, 1.2) * np.array([1.05, 1, .95])
        for (a, l, tt) in ((0, 1., 1.55), (52, .92, .95), (-52, .92, .95), (60, .72, .30), (-60, .72, .30)): L2.append(xf(np.stack([np.cross(nn, dd), nn, dd], 1) @ rot([0, 1, 0], a) @ rot([1, 0, 0], -4), b + dd * s * tt, s * l)); lc.append(cc)
    S.mesh('hrose', K[0][0], ROSE, 'petal', h=.03, two=1, tau=ROSE_T, inst=np.array(K2), icol=np.array(C2)); S.mesh('hleaf', leaflet(), LEAF, 'leaf', h=.05, two=1, tau=LEAF_T, inst=np.array(L2), icol=np.array(lc[-len(L2):])); v, n_, i_, _ = cat(br); S.mesh('stems', cat([(V, N, I), (v, n_, i_)])[:3], lch(.46, .075, 125), 'stem', h=.05)
    # 花束を束ねる絹
    u = np.linspace(0, 2 * np.pi, 41); y = np.linspace(-.050, -.030, 8); P = c + ax * y[None, :, None] + ((R0 @ np.stack([np.cos(u), 0 * u, np.sin(u)])).T)[:, None] * (.0165 + .0014 * np.sin(y * 900))[None, :, None]; S.mesh('wrap', merge([Grid(P, away=c)])[:3], CRIM, 'velvet', h=.03)
def build(S): jewel(S); bouquet(S)

"""街の導出：地形 → 通り（環状＝勾配の少ない道筋を動的計画で／放射＝階段坂／街道＝最小費用の道）→ 広場・水路 → 沿道の敷地割り → 建物の種類 → 基礎 → 街路樹・燈・小物。"""
from land import *
from scipy.ndimage import gaussian_filter1d, maximum_filter1d, gaussian_filter
X0, Z0, X1, Z1, CS = -470., -800., 530., -20., .5           # 敷地の台帳（0.5m 格子）
CR, CL, PC = CITY_R['o'][[0, 2]], CITY_L['o'][[0, 2]], np.array([0., -205.])
LM = dict(a=np.array([206., -338.]), b=np.array([290., -566.]), c=np.array([-128., -452.]), d=np.array([99., -180.])); LR = dict(a=28.6, b=31.5, c=23.0, d=11.0)   # 目玉の位置（骨格）
def zone(x, z):
    """街区：0=範囲外 1=a 都心 2=b 斜面 3=c 左の谷 4=d 麓の下町"""
    x, z = np.asarray(x, float), np.asarray(z, float); qr, ql, qp = np.hypot(x - CR[0], z - CR[1]) / 190, np.hypot(x - CL[0], z - CL[1]) / 165, np.hypot(x - PC[0], z - PC[1]); o = np.where(qr < ql, np.where(qr < .50, 1, 2), 3); o = np.where((qp < 146) & (ground(x, z) > -29), 4, o); bad = (np.minimum(qr, ql) > 1.70) | (qp < 92) | forbid(x, z); return np.where(bad, 0, o)
_T = None
def dock(x, z, pad=0.):
    """S4 の裏の船着き場と、その海側（中心から右手 -26〜22m、海へ -16〜34m）"""
    u, v = np.asarray(x, float) - 46.4, np.asarray(z, float) + 292.3; r, s = -.883 * u - .469 * v, .469 * u - .883 * v; return (r > -26 - pad) & (r < 22 + pad) & (s > -16 - pad) & (s < 34 + pad)
def court(x, z, pad=0.):
    """S2 の左の庭（段丘の池・塔・円堂）。実体の端 x -78・z -142 に 3m の余白を足した範囲"""
    x, z = np.asarray(x, float), np.asarray(z, float); return (x > -83 - pad) & (x < -20) & (z > -145.5 - pad)
def forbid(x, z, line=True):
    """他の区画の敷地と、参道・回廊・橋の谷"""
    global _T
    if _T is None:
        from scipy.spatial import cKDTree
        _T = cKDTree(np.concatenate([PATH[PATH[:, 2] > -165][:, [0, 2]], CORR[:, [0, 2]]]))
    x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); d, _ = _T.query(np.stack([x.ravel(), z.ravel()], 1), workers=-1); d = d.reshape(x.shape); return (d < 20) | ((x > -100) & (x < 78) & (z > -110)) | ((np.abs(x) < 30) & (z > -170)) | (line & (z > -72 - .10 * np.abs(x))) | dock(x, z) | court(x, z) | (np.abs(z + 84 + .10 * x) < 14) & (np.abs(x) < 90)
wob_ = lambda r, seed: (5 * np.sin(r / 31 + seed * 1.7) + 2.5 * np.sin(r / 13 + seed)) / np.maximum(r, 40)      # 放射路の蛇行（街区の境にも同じ式を使う）
def frame_y(n, a):
    """法線 n を +y にした向き（まわりに a 回す）"""
    x = norm(np.cross([np.sin(a), 0., np.cos(a)], n)); return np.stack([np.cross(n, np.cross(x, n)), n, np.cross(x, n)], 1)
def longest(k):
    """真が続く一番長い区間 [a, b)"""
    e = np.flatnonzero(np.diff(np.r_[False, k, False].astype(int))); return (0, 0) if not len(e) else tuple(e[2 * int((e[1::2] - e[::2]).argmax()):][:2])
class Town:
    def __init__(s, b, H):
        s.b, s.H, s.rg, s.st = b, H, np.random.default_rng(55), []; nx, nz = int((X1 - X0) / CS), int((Z1 - Z0) / CS); s.occ = np.zeros((nx, nz), np.uint8); X, Z = np.meshgrid(X0 + (np.arange(nx) + .5) * CS, Z0 + (np.arange(nz) + .5) * CS, indexing='ij'); s.zn = zone(X[::4, ::4], Z[::4, ::4]).repeat(4, 0).repeat(4, 1)[:nx, :nz].astype(np.uint8); s.occ[s.zn == 0] = 255; s.wy, s.sy, s.rk = (np.full((nx, nz), -999., np.float32) for _ in range(3)); s.houses, s.greens, s.bands, s.steps, s.hid = [], [], [], [], []; s.why = {}; s.n = {}; s.placed = []; s.jobs = []; s.lots = []; s.marks = []
        gx, gz = np.meshgrid(np.arange(X0, X1, 4.), np.arange(Z0, Z1, 4.), indexing='ij'); P = np.stack([gx, 0 * gx, gz], -1).reshape(-1, 3); s.nf, s.nc = fbm(P, 1 / 55., 2, 21).reshape(gx.shape), cell(P, 1 / 64., 5)[:, 2].reshape(gx.shape)     # 高さのむら・街区の好み（4m 格子の表）
        s.g = Grammar(b, 7); s.rules(); s.rg2 = np.random.default_rng(2202); s.tint2 = lambda: np.clip(lch(min(s.rg2.normal(.975, .02), 1.), .014, s.rg2.uniform(0, 360)), .8, 1.05)
    # ---- 台帳
    def ij(s, x, z): return np.clip(((np.asarray(x) - X0) / CS).astype(int), 0, s.occ.shape[0] - 1), np.clip(((np.asarray(z) - Z0) / CS).astype(int), 0, s.occ.shape[1] - 1)
    def zat(s, x, z): i, j = s.ij(x, z); return s.zn[i, j]
    def rect(s, o, R, w, d, st=.45):
        u = np.arange(-w / 2, w / 2 + st * .5, st); v = np.arange(-d / 2, d / 2 + st * .5, st); U, V = np.meshgrid(u, v, indexing='ij'); return o[0] + R[0, 0] * U + R[0, 2] * V, o[2] + R[2, 0] * U + R[2, 2] * V
    def free(s, x, z): return not s.occ[s.ij(x, z)].any()
    def mark(s, x, z, v=1): i, j = s.ij(x, z); s.occ[i, j] = np.maximum(s.occ[i, j], v)
    def disc(s, c, r, v=1): u = np.arange(-r, r + .3, .4); U, V = np.meshgrid(u, u, indexing='ij'); k = np.hypot(U, V) <= r; return c[0] + U[k], c[1] + V[k]
    def put(s, n, M, tint=None, key=None): s.n[key or n] = s.n.get(key or n, 0) + len(np.asarray(M).reshape(-1, 3, 4)); s.b.put(n, M, tint)
    def tint(s, z, amt=1., o=None): L, c, h = s.rg.normal(.975, .022 * amt) * (1. if o is None else s.block(o)), abs(s.rg.normal(.014, .012)), {1: 60, 2: 30, 3: 290, 4: 55}.get(int(z), 60) + s.rg.normal(0, 60); t = lch(min(L, 1.0), c, h); return np.clip(t, .74, 1.06)
    def block(s, o):
        """辻から辻までの一区画ごとの明るさ：同じ配色の中にも中くらいのまとまりを作る"""
        x, z = o[0] - CR[0], o[2] - CR[1]; k = (int(np.degrees(np.arctan2(x, z)) % 360 / 12) * 7 + int(np.hypot(x, z) / 26.4) * 13) % 5; return (.90, .96, 1., 1.03, .93)[k]
    def sup(s, o, r=.35):
        """足元の高さ：沿道なら路面（と玄関前の石）、それ以外は半径 r の中で一番低い地面"""
        y = float(s.sy[s.ij(o[0], o[2])]); a = np.arange(0, 6.28, 1.05); g = float(ground(o[0] + r * np.sin(a), o[2] + r * np.cos(a)).min()); return y if y > g - .3 else g
    # ---- 通り
    def street(s, P, w, kind, st, zs=(1, 2, 3, 4), green=0.):
        """中心線 P(n,2) → 1m 刻みに直し、路面の高さ（幅の中の地面の最大を均す）を決めて台帳へ。範囲外で切れる"""
        P = np.asarray(P, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = max(4, int(L[-1])); u = np.linspace(0, L[-1], n); Q = np.stack([np.interp(u, L, P[:, k]) for k in (0, 1)], 1); ok = maximum_filter1d(np.isin(s.zat(Q[:, 0], Q[:, 1]), zs).astype(int), 5).astype(bool) & (s.zat(Q[:, 0], Q[:, 1]) > 0);      # 街区の境を2mだけ越えて止まる
        T = norm(np.gradient(Q, axis=0)); N = np.stack([-T[:, 1], T[:, 0]], 1); off = np.linspace(-w / 2 - .2, w / 2 + .2, 7); G = ground(Q[:, :1] + N[:, :1] * off, Q[:, 1:] + N[:, 1:] * off); m = G.max(1); y = gaussian_filter1d(maximum_filter1d(m, 3 if kind == 'stair' else 5), 1.2 if kind == 'stair' else 3.0); y = np.maximum(y, m + .03) + .14; wy = s.wy[s.ij(Q[:, 0], Q[:, 1])]; c = np.maximum(gaussian_filter1d(maximum_filter1d(np.where(wy > -900, wy + 1.5, -999.), 5), .1), -999.); k = c > -900; y = np.where(k, np.maximum(y, c), y); y = np.maximum(y, gaussian_filter1d(maximum_filter1d(y, 5 if k.any() else 1), 2.0)) if k.any() else y
        if kind == 'stair': c = s.sy[s.ij(Q[:, 0], Q[:, 1])] - .03; D = np.abs(u[:, None] - u[None]); y = np.maximum(y, (np.where(c > -900, c, -9e3)[None] - 1.15 * D).max(1))      # 先に敷いた通りの高さへ必ず登り着く（崖では急な段）
        i = 0; out = []      # 水路の上は太鼓橋に持ち上げる
        while i < n:
            if not ok[i]: i += 1; continue
            j = i
            while j < n and ok[j]: j += 1
            e1 = j; i += 5 * bool(i > 0 and court(*Q[i - 1])); j -= 5 * bool(j < n and court(*Q[j]))      # S2 の庭の手前では 5m 控えて、円い堡で納める
            if j - i < 15: i = e1; continue
            yy = y[i:j].copy(); sk = np.zeros(j - i, bool); lo = G.min(1)[i:j] - .45; c = np.arange(j - i)      # 他の区画との境では、路面を砂の下へ沈めて消す（切り口も壁も残さない）
            for at, nx, dd in ((i, i - 1, c), (j - 1, j, c[::-1])):
                if 0 <= nx < n and forbid(*Q[nx], line=False).any(): f_ = ss(1, 13, dd); yy = yy * f_ + np.minimum(yy, lo) * (1 - f_); sk |= dd < 13
            Lh = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q[i:j], axis=0), axis=1))]; kn = np.r_[np.arange(0, Lh[-1], 2.5), Lh[-1]]; yy = np.interp(Lh, kn, np.interp(kn, Lh, yy))      # 舗装の 2.5m 割りの弦に合わせる（燈や鉢が踏み面から浮かない）
            if j - i > 14: q = dict(sk=sk, P=np.c_[Q[i:j, 0], yy, Q[i:j, 1]], T=T[i:j], N=N[i:j], w=w, kind=kind, st=st, id=len(s.st), green=green); s.st.append(q); out.append(q)
            i = e1
        for q in out:
            if kind != 'stair': o = np.arange(-w / 2 + .1, w / 2, .25); m = len(q['P']); k = np.arange(0, m - 1, .25); R, Nn = (np.stack([np.interp(k, np.arange(m), X[:, j]) for j in (0, 1)], 1) for X in (q['P'][:, [0, 2]], q['N'])); s.rk[s.ij(R[:, :1] + Nn[:, :1] * o, R[:, 1:] + Nn[:, 1:] * o)] = np.interp(k, np.arange(m), q['P'][:, 1])[:, None]
            if green: o = np.arange(-w / 2 - green, w / 2 + green + .1, .4); m = len(q['P']); k = np.arange(0, m - 1, .4); R, Nn = (np.stack([np.interp(k, np.arange(m), X[:, j]) for j in (0, 1)], 1) for X in (q['P'][:, [0, 2]], q['N'])); A_, B_ = R[:, :1] + Nn[:, :1] * o, R[:, 1:] + Nn[:, 1:] * o; g_ = ground(A_, B_) > np.interp(k, np.arange(m), q['P'][:, 1])[:, None] - .7; s.mark(A_[g_], B_[g_], 1); s.greens.append(q)      # 緑の帯は道と同じ高さか山側だけ
            o = np.arange(-w / 2 - .15, w / 2 + .3, .3); m = len(q['P']); k = np.arange(0, m - 1, 1 / (2 if w < 7 else 4)); R, Nn = (np.stack([np.interp(k, np.arange(m), X[:, j]) for j in (0, 1)], 1) for X in (q['P'][:, [0, 2]], q['N'])); s.mark(R[:, :1] + Nn[:, :1] * o, R[:, 1:] + Nn[:, 1:] * o, 2); o = np.arange(-w / 2 - 1.8, w / 2 + 1.81, .3); ii = s.ij(R[:, :1] + Nn[:, :1] * o, R[:, 1:] + Nn[:, 1:] * o); s.sy[ii] = np.maximum(s.sy[ii], np.interp(k, np.arange(m), q['P'][:, 1])[:, None])
        return out
    def ring(s, c, r, w, st, win=7., a0=0., a1=360., wob=2.5, seed=0, zs=(1, 2, 3, 4), green=0.):
        """環状の通り：極座標の格子で『幅の中の高低差』が最も少ない道筋を動的計画で選ぶ＝等高線に沿う"""
        n = max(60, int(2 * np.pi * r / 2.2)); a = np.radians(np.linspace(a0, a1, n)); k = np.arange(-win, win + .1, .7); wb = wob * np.sin(3 * a + seed) + wob * .6 * np.sin(7 * a + 2 * seed); A, K = np.meshgrid(a, k, indexing='ij'); R = r + K + wb[:, None]; g = np.stack([ground(c[0] + np.sin(A) * (R + e), c[1] + np.cos(A) * (R + e)) for e in (-w / 2, 0, w / 2)]); cost = g.max(0) - g.min(0) + .012 * K ** 2; D = cost[0].copy(); B = np.zeros(cost.shape, int); J = .9 * np.abs(k[:, None] - k[None]) + .25 * (k[:, None] - k[None]) ** 2
        for i in range(1, n): q = D[None] + J + .30 * np.abs(g[1][i][:, None] - g[1][i - 1][None]); B[i] = q.argmin(1); D = q.min(1) + cost[i]
        j = int(D.argmin()); idx = np.zeros(n, int)
        for i in range(n - 1, -1, -1): idx[i] = j; j = B[i][j]
        rr = gaussian_filter1d(R[np.arange(n), idx], 2.5, mode='wrap' if a1 - a0 >= 360 else 'nearest'); 
        if a1 - a0 >= 360: rr[-1] = rr[0]
        if green: s.bands.append((np.degrees(a), rr))
        return s.street(np.stack([c[0] + np.sin(a) * rr, c[1] + np.cos(a) * rr], 1), w, 'ring', st, zs, green)
    def radial(s, c, deg, r0, r1, w, st, seed=0, zs=(1, 2, 3, 4), green=0.):
        """放射の階段坂：中心から外へ。ゆるく蛇行"""
        r = np.arange(r0, r1, 1.); a = np.radians(deg) + wob_(r, seed); return s.street(np.stack([c[0] + np.sin(a) * r, c[1] + np.cos(a) * r], 1), w, 'stair', st, zs, green)
    def road(s, p0, p1, w, st, grade=.10):
        """街道：勾配に罰金を課した最小費用の道（ダイクストラ）。急な丘は自然につづら折れになる"""
        from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra
        c = 3.; lo = np.minimum(p0, p1) - 70; hi = np.maximum(p0, p1) + 70; x, z = np.arange(lo[0], hi[0], c), np.arange(lo[1], hi[1], c); X, Z = np.meshgrid(x, z, indexing='ij'); H = gaussian_filter(ground(X, Z), 1.); bad = (s.zat(X, Z) == 0); nx, nz = X.shape; I = np.arange(nx * nz).reshape(nx, nz); r_, c_, v_ = [], [], []
        for di, dj in ((1, 0), (0, 1), (1, 1), (1, -1), (2, 1), (1, 2), (2, -1), (1, -2)):
            a = (slice(0, nx - di), slice(max(0, -dj), nz - max(0, dj))); b_ = (slice(di, nx), slice(max(0, dj), nz - max(0, -dj))); L = c * np.hypot(di, dj); g = np.abs(H[a] - H[b_]) / L; q = L * (1 + (g / grade) ** 2 * 1.4) + 400. * (bad[a] | bad[b_]); r_.append(I[a].ravel()); c_.append(I[b_].ravel()); v_.append(q.ravel())
        G = coo_matrix((np.concatenate(v_), (np.concatenate(r_), np.concatenate(c_))), shape=(nx * nz,) * 2).tocsr(); f = lambda p: int(I[int((p[0] - lo[0]) / c), int((p[1] - lo[1]) / c)]); _, pr = dijkstra(G, False, f(p0), return_predecessors=True); k = f(p1); q = []
        while k >= 0: q.append((X.ravel()[k], Z.ravel()[k])); k = pr[k]
        q = np.array(q[::-1]); q = np.stack([gaussian_filter1d(q[:, i], 2.6, mode='nearest') for i in (0, 1)], 1); return s.street(q, w, 'road', st)
    def tops(s):
        """通りの上面の台帳：環状路と街道は rk、階段は幅の広い順に tk（高さ）と tid（通りの番号）"""
        s.tk = np.full(s.occ.shape, -999., np.float32); s.tid = np.full(s.occ.shape, -1, np.int32)
        for q in sorted([q for q in s.st if q['kind'] == 'stair'], key=lambda q: (-q['w'], q['id'])):
            m = len(q['P']); k = np.arange(0, m - 1, .25); o = np.arange(-q['w'] / 2 + .1, q['w'] / 2, .25); R, Nn = (np.stack([np.interp(k, np.arange(m), X[:, j]) for j in (0, 1)], 1) for X in (q['P'][:, [0, 2]], q['N'])); i, j = s.ij(R[:, :1] + Nn[:, :1] * o, R[:, 1:] + Nn[:, 1:] * o); y = np.broadcast_to(np.interp(k, np.arange(m), q['P'][:, 1])[:, None], i.shape); f = s.tid[i, j] < 0; s.tk[i[f], j[f]] = y[f]; s.tid[i[f], j[f]] = q['id']
    def other(s, q, x, z, y=None):
        """その点にある、q 以外の通りの上面の高さ（無ければ -999）。y を渡すと、近い高さの方を返す"""
        i, j = s.ij(x, z); a = s.rk[i, j] if q['kind'] == 'stair' else np.full(np.shape(i), -999.); b = np.where(s.tid[i, j] != q['id'], s.tk[i, j], -999.)
        return np.maximum(a, b) if y is None else np.where(np.abs(a - y) < np.abs(b - y), a, b)
    def gaps(s, r=1.7):
        """通りと通りの間に残る細い三角（B17）：台帳を閉じて見つけ、両側の通りの高さへ合わせた石張りの隅で埋める"""
        from scipy.ndimage import distance_transform_edt as edt, label, map_coordinates; H = np.maximum(s.rk, s.tk); road = H > -900; c = edt(edt(~road) * CS <= r) * CS; ij = edt(~road, return_distances=False, return_indices=True); near = H[ij[0], ij[1]]; shut = (c > r + .26) & ~road; from scipy.ndimage import maximum_filter, minimum_filter; shut &= maximum_filter(near, 5) - minimum_filter(near, 5) < 2.6      # 擁壁の上下の道を坂で繋がない
        free = np.isin(s.occ, (0, 1)) | (s.occ == 2); G = shut & free; lb, n = label(G); s.fh = np.full(s.occ.shape, -999., np.float32); sz = np.bincount(lb.ravel()); ok = np.where((sz >= 6) & (np.arange(len(sz)) > 0))[0]; V, F, C, off, area, beds = [], [], [], 0, 0., []; rg = np.random.default_rng(1717)
        from scipy.ndimage import find_objects; so = find_objects(lb)
        for l in ok:
            a, b = so[l - 1]; a = slice(max(a.start - 5, 0), a.stop + 5); b = slice(max(b.start - 5, 0), b.stop + 5); m = lb[a, b] == l; h = near[a, b]; wt = gaussian_filter((m | road[a, b]).astype(float), 1.2) + 1e-6; h = gaussian_filter(h * (m | road[a, b]), 1.2) / wt; h = np.minimum(h, near[a, b]) - .07; X, Z = np.meshgrid(X0 + (np.arange(a.start, a.stop) + .5) * CS, Z0 + (np.arange(b.start, b.stop) + .5) * CS, indexing='ij'); g = ground(X, Z); h = np.where(m, np.maximum(h, g + .05), h)
            if (h[m] - g[m]).max() > 9 or m.sum() * .25 > 90: continue
            s.fh[a, b][m] = h[m]; s.occ[a, b][m & (s.occ[a, b] < 2)] = 4; area += m.sum() * .25; f = 3; mm = gaussian_filter((m | (road[a, b] & (edt(~m) <= 1.6))).astype(float), .8); nx, nz = (int((k - 1) * f + 1) for k in m.shape); U, W = np.meshgrid(np.arange(nx) / f, np.arange(nz) / f, indexing='ij'); mk = map_coordinates(mm, [U, W], order=1) > .5; hh = map_coordinates(h, [U, W], order=1); x, z = X[0, 0] + U * CS, Z[0, 0] + W * CS; idx = np.full(mk.shape, -1); idx[mk] = np.arange(mk.sum()); q = mk[:-1, :-1] & mk[1:, :-1] & mk[:-1, 1:] & mk[1:, 1:]; i, j = np.where(q)
            if not len(i): continue
            v = np.stack([x[mk], hh[mk], z[mk]], 1); A, B, D, E = idx[i, j], idx[i + 1, j], idx[i, j + 1], idx[i + 1, j + 1]; t = np.concatenate([np.stack([A, D, B], 1), np.stack([B, D, E], 1)]); e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); k = np.sort(e, 1); _, inv, cnt = np.unique(k, axis=0, return_inverse=True, return_counts=True); e = e[cnt[inv.ravel()] == 1]
            for _ in range(5): w_ = np.zeros((len(v), 3)); np.add.at(w_, e[:, 0], v[e[:, 1]]); np.add.at(w_, e[:, 1], v[e[:, 0]]); c_ = np.bincount(e.ravel(), minlength=len(v)); u = c_ == 2; v[u] = v[u] * .5 + w_[u] / 2 * .5      # 縁のぎざぎざを均す
            n0 = len(v); lo = np.stack([v[:, 0], np.minimum(ground(v[:, 0], v[:, 2]), v[:, 1]) - .6, v[:, 2]], 1); t = np.concatenate([t, np.stack([e[:, 0], e[:, 0] + n0, e[:, 1]], 1), np.stack([e[:, 1], e[:, 0] + n0, e[:, 1] + n0], 1)]); V.append(np.concatenate([v, lo])); F.append(t + off); off += 2 * n0; zc = int(np.median(s.zn[a, b][m])); st = ST['abcd'[max(zc, 1) - 1]]; C.append(lch(np.tile([st['base'][0], st['base'][1], st['base'][2]], (2 * n0, 1))[:, 0], st['base'][1], st['base'][2]))
            wd = .42; px, pz = np.meshgrid(np.arange(X[0, 0], X[-1, 0], wd), np.arange(Z[0, 0], Z[0, -1], wd * .5), indexing='ij'); px = px + (np.arange(px.shape[1])[None] % 2 - .5) * wd * .5; I_ = (px - X[0, 0]) / CS, (pz - Z[0, 0]) / CS; k = map_coordinates(mm, I_, order=1) > .62; k &= map_coordinates((road[a, b]).astype(float), I_, order=1) < .5
            if k.any(): hp = map_coordinates(h, I_, order=1)[k]; gx = (map_coordinates(h, (I_[0] + .5, I_[1]), order=1)[k] - hp) / (.5 * CS); gz = (map_coordinates(h, (I_[0], I_[1] + .5), order=1)[k] - hp) / (.5 * CS); gx, gz = np.clip(gx, -1.2, 1.2), np.clip(gz, -1.2, 1.2); P = np.stack([px[k], hp + .012, pz[k] - .18], 1); P[:, 1] += -gz * .18; Xd = np.stack([1 + 0 * gx, gx, 0 * gx], 1); Dd = np.stack([0 * gz, gz, 1 + 0 * gz], 1); Nd = norm(np.cross(Dd, Xd)); c3 = np.array([st['pave'], st['trim']])[(rg.random(len(P)) < .22).astype(int)]; T = tiles(P, Xd, Dd, Nd, np.full(len(P), wd * .96), np.full(len(P), wd * .86), st['pave'], rg, th=.055, jit=.014, c2=c3); V.append(T[0]); F.append(T[1] + off); C.append(T[2]); off += len(T[0])
            d = edt(m) * CS; k = np.unravel_index(d.argmax(), d.shape)
            if d.max() >= .8: beds.append((X[k], h[k], Z[k], d.max()))
        V, F, C = np.concatenate(V), np.concatenate(F), np.concatenate(C); s.b.obj(dict(file=mesh('s5_gaps', V.astype(np.float32), F, C=C), mat='pearl')); s.beds = beds; print('三角の隅', len(ok), '面積 %.0f m2' % area, '網', len(F), '植え込み', len(beds))
    def pave(s):
        """通りの実体：芯の土台（一枚網）＋舗装か踏み段＋谷側の擁壁と欄干＋燈と街路樹"""
        V, F, o = [], [], 0; g_ = s.g; rg = s.rg
        for q in s.st:
            P, T, N, w, st = q['P'], q['T'], q['N'], q['w'], q['st']; n = len(P); side = []; low = min((P[:, 1] - ground(P[:, 0], P[:, 2])).min(), 0)
            G = [ground(P[:, 0] + e * N[:, 0] * (w / 2 + 1.0), P[:, 2] + e * N[:, 1] * (w / 2 + 1.0)) for e in (-1, 1)]; k = np.unique(np.r_[np.arange(0, n, 1 if q['kind'] == 'stair' else 2), n - 1]); m = len(k); dp = np.stack([np.maximum(P[:, 1] - G[0], 0), np.maximum(P[:, 1] - G[1], 0)], 1)[k] + 1.2; hy = -.38 if q['kind'] == 'stair' else -.12; pr = [(-w / 2, None), (-w / 2, hy), (w / 2, hy), (w / 2, None)]; W = np.stack([np.stack([P[k, 0] + N[k, 0] * x, P[k, 1] + (yy if yy is not None else -dp[:, 0 if x < 0 else 1]), P[k, 2] + N[k, 1] * x], 1) for x, yy in pr], 1)
            if q['kind'] == 'stair': rk = s.rk[s.ij(W[:, :, 0], W[:, :, 2])]; W[:, 1:3, 1] = np.where((rk > -900) & (rk < W[..., 1] + .9), np.minimum(W[..., 1], rk - .30), W[..., 1])[:, 1:3]      # 踊り場では階段の土台を環状路の下へ潜らせる
            V.append(W.reshape(-1, 3)); I = np.concatenate([tri_grid(m, 4), [[0, 2, 1], [0, 3, 2], [m * 4 - 4, m * 4 - 3, m * 4 - 2], [m * 4 - 4, m * 4 - 2, m * 4 - 1]]]); F.append(I + o); o += m * 4
            Lc = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[:, [0, 2]], axis=0), axis=1))]; tot = Lc[-1]; f = lambda c, A: np.interp(c, Lc, A); s_ = lambda e: np.abs(np.gradient(P[:, 1]))
            sm = np.interp(np.arange(0, tot, 2.5) + 1.25, Lc, gaussian_filter1d(np.abs(np.gradient(P[:, 1], Lc)), 1.2))
            for i, sl in enumerate(sm):                                        # 2.5m ごとに、緩い所は敷石、急な所は踏み段
                a, b_ = i * 2.5, min((i + 1) * 2.5, tot); A, B = (np.array([f(c, P[:, j]) for j in range(3)]) for c in (a, b_)); d = B - A; L = np.hypot(d[0], d[2])
                if L < .3 or q.get('mosaic'): continue
                inn = q['kind'] == 'stair' and all(s.rk[s.ij(*(A + (B - A) * u)[[0, 2]])] > (A + (B - A) * u)[1] - .15 for u in (0, .5, 1))
                if inn: continue
                t = np.array([d[0] / L, 0, d[2] / L]); x = np.array([t[2], 0, -t[0]])
                if sl < .22: ta, tb = ([f(c, T[:, j]) for j in (0, 1)] for c in (a, b_)); g_('舗道', Scope((A + B) / 2, (w, 1, L), np.stack([x, [0, 1, 0], t], 1), dict(dy=d[1] / L, st=st, k=((tb[1] - ta[1]) * t[0] - (tb[0] - ta[0]) * t[2]) / L)))      # k=曲がり
                else:
                    ns = max(2, int(np.ceil(max(L / .42, abs(d[1]) / .20)))); up = np.sign(d[1]) or 1; Rm = np.stack([x * up, [0, 1, 0], -t * up], 1) if up > 0 else np.stack([-x, [0, 1, 0], t], 1); c = (np.arange(ns) + .5) / ns; Q = A + d * c[:, None]; Q[:, 1] = A[1] + d[1] * (c + .5 / ns); m_ = np.arange(-w / 2 + .12, w / 2, .24); X_, Z_ = (Q[:, None, k] + x[k] * m_ for k in (0, 2)); hi = np.min([s.other(q, X_ + t[0] * u, Z_ + t[2] * u, Q[:, 1:2]) for u in (-.3, 0, .3)], 0) if q['kind'] == 'stair' else np.full(X_.shape, -999.); cut = (hi > Q[:, 1:2] - .10) & (hi < Q[:, 1:2] + 1.8); keep = [longest(~c_) for c_ in cut]; ok_ = np.array([k[1] - k[0] >= 3 for k in keep])      # ほかの通りの面に入る所は切り詰める＝踊り場へ斜めに入る階段も端がそろう
                    if not ok_.any(): continue
                    full = np.array([k[1] - k[0] == len(m_) for k in keep]); c0 = np.array([0. if v else (m_[k[0]] + m_[k[1] - 1]) / 2 for k, v in zip(keep, full)]); w0 = np.array([w if v else (k[1] - k[0]) * .24 for k, v in zip(keep, full)]); Q = (Q + x * c0[:, None])[ok_]; w0 = w0[ok_]; ns = len(Q)
                    M = np.concatenate([Rm[None] * np.stack([w0 / 4., np.ones(ns), np.ones(ns)], 1)[:, None, :], Q[:, :, None]], -1); s.put(f'段{st}', M, key='段'); s.steps.append((M, w))
        for q in s.st:                                                     # 通りの両端は円い見晴らしの堡で納める
            for e in (0, -1):
                if q['sk'][e] or q.get('gate') == e: continue
                p = q['P'][e]; o = np.array([p[0], p[1] + .06, p[2]]); x, z = s.disc((p[0], p[2]), 3.2); G = ground(x, z)
                if (s.wy[s.ij(x, z)] > -900).any() or (s.occ[s.ij(x, z)] >= 5).any() or G.max() > o[1] + 1.5: continue
                T = q['T'][e] * (1 if e else -1); s.mark(x, z, 3); s.put(f"堡{q['st']}", TRS(o, np.degrees(np.arctan2(T[0], T[1]))), key='堡')
        P = np.concatenate(V); I = np.concatenate(F); n = normals(P, I); d = s.b.obj(dict(file=mesh('s5_base', P, I, C=tone(P, (.84, .044, 50), .02, .006, 8, .3, 3)), mat='pearl')); print('通り', len(s.st), '本', sum(len(q['P']) for q in s.st), 'm / 土台', len(I))
    def rails(s):
        """欄干・擁壁・家の前の橋板：建物が決まってから、谷側だけに"""
        WL, RL = {}, {}
        for q in s.st:
            P, T, N, w, st = q['P'], q['T'], q['N'], q['w'], q['st']; G = [ground(P[:, 0] + e * N[:, 0] * (w / 2 + 1.0), P[:, 2] + e * N[:, 1] * (w / 2 + 1.0)) for e in (-1, 1)]; Lc = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[:, [0, 2]], axis=0), axis=1))]; tot = Lc[-1]; f = lambda c, A: np.interp(c, Lc, A)
            stair = q['kind'] == 'stair'; U = 1.25 if stair else 2.5; m = int(tot / U); c = (np.arange(m) + .5) * U; at = lambda c, A_: np.stack([f(c, A_[:, j]) for j in range(A_.shape[1])], 1)
            if m < 1: continue
            for e in (-1, 1):                                                  # 欄干と擁壁：隣の面（地面・ほかの通り・隅石）より .30m 以上高い側
                A, B = at(c - U / 2, P), at(c + U / 2, P); n2 = at(c, N) * e; nn = np.stack([n2[:, 0], 0 * c, n2[:, 1]], 1); d = B - A; L = np.maximum(np.hypot(d[:, 0], d[:, 2]), .1); t = d / L[:, None]; mid = (A + B) / 2; C = mid + nn * (w / 2); y = mid[:, 1]
                g = ground(C[:, 0] + nn[:, 0], C[:, 2] + nn[:, 2]); fh = s.fh[s.ij(C[:, 0] + nn[:, 0] * .6, C[:, 2] + nn[:, 2] * .6)]; inn = s.other(q, C[:, 0] - nn[:, 0] * .2, C[:, 2] - nn[:, 2] * .2, y); inn = np.abs(inn - y) < .55      # inn=縁そのものがほかの通りの中
                nb = np.stack([s.other(q, C[:, 0] + nn[:, 0] * .8 + t[:, 0] * u, C[:, 2] + nn[:, 2] * .8 + t[:, 2] * u, y + t[:, 1] * u) for u in (-.45 * U, 0, .45 * U)], 1); far = np.stack([y + t[:, 1] * u for u in (-.45 * U, 0, .45 * U)], 1); rkn = np.stack([s.rk[s.ij(C[:, 0] + nn[:, 0] * .8 + t[:, 0] * u, C[:, 2] + nn[:, 2] * .8 + t[:, 2] * u)] for u in (-.45 * U, 0, .45 * U)], 1); lim = np.where(rkn > -900, .50, .16) if stair else np.full(nb.shape, 1.0); opn = (np.abs(nb - far) < lim); opn = opn.sum(1) >= 2 if stair else opn.any(1)      # opn=同じ高さの通りへ開いた口
                oc = s.occ[s.ij(C[:, 0] + nn[:, 0], C[:, 2] + nn[:, 2])]; side = np.maximum(np.maximum(g, fh), np.where(nb[:, 1] < y + .3, nb[:, 1], -999.)); dr = y - side; h3 = np.stack([s.occ[s.ij(C[:, 0] + nn[:, 0] * 1.7 + t[:, 0] * u, C[:, 2] + nn[:, 2] * 1.7 + t[:, 2] * u)] == 3 for u in (-.8, .8)], 1).all(1) & (nb[:, 1] < -900)
                go = (dr >= .30) & ~inn & ~opn & (oc != 5); rail_ = go & ~h3; Mr = np.concatenate([np.stack([nn, np.tile([0., 1, 0], (m, 1)), t * (L / U)[:, None]], -1), (C + [0, -.02, 0])[:, :, None]], -1)
                if stair: k = np.r_[False, rail_, False]; rail_ = rail_ & (k[:-2] | k[2:])                       # 1 枚だけの切れ端は置かない
                for i in np.where(go)[0]:
                    if h3[i]: (not stair or i % 2 == 0) and RL.setdefault(f'前石{st}', []).append(np.c_[Mr[i][:, :2], Mr[i][:, 2] * (1. if not stair else 1.), Mr[i][:, 3]])      # 家の前は手すりの代わりに石の橋板
                    if dr[i] > 1.0: X = np.c_[np.stack([nn[i], [0, 1, 0], t[i] * L[i] / 3.0 * 1.02], 1), C[i] + [0, -.05, 0]]; WL.setdefault(f'擁壁{st}3' if dr[i] < 2.8 else f'擁壁{st}8', []).append(X); (dr[i] > 7.8) and WL[f'擁壁{st}8'].append(X + np.c_[np.zeros((3, 3)), [0, -7.9, 0]])
                for i in np.where(rail_)[0]:
                    RL.setdefault(f"{'欄短' if stair else '欄干'}{st}", []).append(Mr[i] + np.c_[np.zeros((3, 3)), [0, .16 * stair, 0]])
                    if stair and i % 2 == 0 and i and rail_[i - 1]: RL.setdefault(f'小柱{st}', []).append(np.c_[np.stack([nn[i], [0, 1, 0], np.cross(nn[i], [0, 1, 0])], 1), A[i] + nn[i] * (w / 2) + [0, .14, 0]])
                    for o_, p in ((i - 1, A[i]), (i + 1, B[i])):                # 続きの両端は親柱で納める
                        if not (0 <= o_ < m and rail_[o_]): RL.setdefault(f'親柱{st}', []).append(np.c_[np.stack([nn[i], [0, 1, 0], np.cross(nn[i], [0, 1, 0])], 1), p + nn[i] * (w / 2) + [0, -.02 + .10 * stair, 0]])
                c1 = np.arange(.625, tot - .3, 1.25); X = at(c1, P); X0_, X1_ = at(c1 - .625, P), at(c1 + .625, P); t1 = X1_ - X0_; Lt = np.maximum(np.hypot(t1[:, 0], t1[:, 2]), .1)[:, None]; t1 = t1 / Lt; n1 = at(c1, N) * e; Nn = np.stack([n1[:, 0], 0 * c1, n1[:, 1]], 1); C1 = X + Nn * (w / 2 - .05); y1 = X[:, 1]      # 縁石・側桁：1.25m ごと。同じ高さの通りへ開く所だけ置かない＝階段の幅だけ口が開く
                k = np.ones(len(c1), bool)
                for u in (-.5, 0, .5): p = C1 + Nn * .75 + t1 * [1, 0, 1] * u; o1 = s.other(q, p[:, 0], p[:, 2], y1 + t1[:, 1] * u); near = np.abs(o1 - y1 - t1[:, 1] * u); lm = np.where(s.rk[s.ij(p[:, 0], p[:, 2])] > -900, .40, .10) if stair else 1.0; k &= ~(near < lm) & (s.occ[s.ij(p[:, 0], p[:, 2])] != 5)
                k &= ~(np.abs(s.other(q, C1[:, 0] - Nn[:, 0] * .15, C1[:, 2] - Nn[:, 2] * .15, y1) - y1) < (.45 if stair else .45))
                if k.any(): s.put(f"{'側桁' if stair else '縁石'}{st}", np.concatenate([np.stack([Nn, np.tile([0., 1, 0], (len(c1), 1)), t1 * Lt / 1.25], -1), C1[:, :, None]], -1)[k], key='側桁' if stair else '縁石')
        for x_, y_, z_, d_ in s.beds: s.put(f'草むら{s.rg2.integers(4)}', TRS([x_, y_ + .02, z_], s.rg2.uniform(0, 360), min(.62, .30 * d_ + .12)), s.tint2(), key='隅の植え込み')
        for D in (WL, RL):
            for k, v in D.items(): s.put(k, np.array(v), key=k[:2])
    # ---- 規則（街区→敷地→建物→添え物）
    def rules(s):
        g, rg = s.g, s.rg
        @g.rule('舗道')
        def _(g, c):
            for q in c.split('x', ['1r'] * max(1, round(c.s[0] / 3.6))): g('敷石', q, 伸=max(.6, 1 + c.a['k'] * float((q.o - c.o) @ c.R[:, 0]) + abs(c.a['k']) * q.s[0] / 2))      # 弧の外側ほど長い石
        @g.rule('敷石')
        def _(g, c): t = c.R[:, 2] + [0, c.a['dy'], 0]; s.put(f"舗装{c.a['st']}{g.rg.integers(2)}", np.c_[np.stack([c.R[:, 0] * c.s[0] / 4., [0, 1, 0], t * c.s[2] / 2.5 * 1.03 * c.a.get('伸', 1.)], 1), c.o], key='舗装')
        @g.rule('敷地')                                                      # 敷地 → 基礎 ＋ 一軒 ＋ 玄関まわりの添え物
        def _(g, c): h = c.a['h']; g('基礎', c); s.put(h['name'], c.M() * np.array([1, g.rg.uniform(.93, 1.10) if h['h'] < 24 else 1., 1, 1]), s.tint(c.a['z'], 1.4, c.o if c.a['z'] == 2 else None), key='建物:' + h['kind']); g('玄関先', c.sub(z=c.s[2] / 2 + .55, y=0, d=1.1))
        @g.rule('基礎')
        def _(g, c):
            dr = max(c.a['drop'], c.a.get('最低', 0))
            if dr < .45: return
            H = 4 if dr < 3.8 else 10 if dr < 9.6 else 20; q = np.array([(c.s[0] + .1) / 8, 1.0, (c.s[2] + .1) / 8]); s.put(f"基礎{c.a['st']}{H}", np.c_[c.R * q, c.o - [0, .10, 0]], s.tint(c.a['z']), key='基礎')
        @g.rule('玄関先', w=2)
        def _(g, c): pass
        @g.rule('玄関先', w=2)
        def _(g, c): [g('小物', c.sub(x=x * (c.s[0] / 2 - .9), yaw=g.rg.uniform(-20, 20)), pool='鉢') for x in (-1, 1)]
        @g.rule('玄関先', w=1.2)
        def _(g, c): x = g.rg.choice([-1, 1]); g('小物', c.sub(x=x * (c.s[0] / 2 - 1.1)), pool='椅子'); g('小物', c.sub(x=-x * (c.s[0] / 2 - 1.0), yaw=g.rg.uniform(0, 90)), pool='壺')
        @g.rule('玄関先', w=.5)
        def _(g, c): g('小物', c.sub(x=g.rg.uniform(-.3, .3) * c.s[0], z=-.1), pool='砂')
        @g.rule('小庭')
        def _(g, c):
            g('基礎', c, 最低=.5); st = c.a['st']; s.put(['噴水b', f'像{st}', f'像{g.rg.choice(list("abcd"))}'][g.rg.integers(3)], c.sub(y=-.05).M(), key='小庭の主')
            for q in c.sub(y=-.1).polar(5, r=c.s[0] * .36, a0=g.rg.uniform(0, 72)): g('小物', q, pool='庭', k=g.rg.uniform(.7, 1.))
            for i, x in enumerate((-1, 1)): g('小物', c.sub(x=x * 2.4, z=c.s[2] * .40, yaw=180), pool='椅子', 床=1)
            for f in c.faces():
                if (f.R[:, 2] * c.R[:, 2]).sum() < .5: [s.put(f'欄干{st}', np.c_[np.stack([q.R[:, 2], [0, 1, 0], q.R[:, 0] * q.s[0] / 2.5], 1), q.o - [0, .05, 0]], key='欄干') for q in f.repeat('x', 2.5)]
        @g.rule('小物')
        def _(g, c):
            st = c.a.get('st', 'a')
            if c.a['pool'] in ('鉢', '椅子', '壺', '砂') and not c.a.get('床'):      # 玄関先の物は、家の床でなく路面に立てる
                y = s.sup(c.o)
                if abs(y - c.o[1]) > 1.6: return
                c.o = np.array([c.o[0], y + .02, c.o[2]])
            P = dict(鉢=[f'玉仕立{st}', f'玉仕立{g.rg.choice(list("abcd"))}'], 椅子=[f'長椅子{st}'], 壺=[f'壺{st}', '付着1'], 砂=['砂丘0', '砂丘1', '砂丘2'], 庭=[f'木{k}' for k in range(7)] + [f'玉仕立{st}'] * 2, 裏=['干場0', '干場1', '干場2', f'壺{st}', f'舟{st}', '砂丘1'], 広場=[f'天幕{st}', f'天幕{st}', f'天幕{g.rg.choice(list("abcd"))}', f'長椅子{st}', f'壺{st}', f'玉仕立{st}', f'像{st}'], 痕=[f'瓦礫{st}', '砂丘0', '砂丘2', '付着0', '付着2'])[c.a['pool']]; n = P[g.rg.integers(len(P))]; k = g.rg.uniform(.85, 1.15) * c.a.get('k', 1.); s.put(n, np.c_[c.R * k, c.o - [0, .04 - (c.a.get('坂', 0) if n[0] == '木' else 0), 0]], None if n[:2] in ('砂丘', '付着') else s.tint(1, .8), key='小物:' + ''.join(q for q in n if ord(q) > 255))
    def catalog(s):
        """街区×場所ごとの好み"""
        base = dict(巻貝塔=1.5, 玉葱館=1.7, 長屋=1.15, 劇場=.16, 鐘楼=.30, 神殿=.16, 段々住宅=1.3, 市場=.20, 燈台=.16, 潮車=.30, 崖の家=.02, 門塔=.0, 温室=.12, 巻貝家=.45, 寄棟=1.5, 重ね塔=.8, 大会堂=0.); zs = {1: dict(重ね塔=2.2, 長屋=1.4, 巻貝家=.0, 寄棟=.25, 神殿=2., 巻貝塔=1.5, 市場=2, 段々住宅=1.5), 2: dict(巻貝塔=1.2, 段々住宅=1.3, 潮車=1.5, 燈台=1.6, 温室=1.5), 3: dict(燈台=2, 鐘楼=1.5, 巻貝塔=1.4, 温室=2.), 4: dict(崖の家=170., 巻貝家=3.0, 寄棟=2.2, 重ね塔=.35, 段々住宅=.35, 神殿=.4, 劇場=.8, 市場=.8, 潮車=2.2, 玉葱館=.8)}; stw = {1: dict(a=1, d=.12, b=.10, c=.10, e=.05, f=.20), 2: dict(r=1, g=1, h=1, f=1, a=1, b=.02, c=.02, d=.02, e=.02), 3: dict(c=1, b=.08, a=.14, d=.03, e=1.1, f=.12), 4: dict(d=1, b=.22, a=.10, c=.05, e=.04, f=.9)}
        s.W = {z: np.array([base[h['kind']] * zs[z].get(h['kind'], 1.) * stw[z].get(h['st'], .02) for h in s.H]) for z in zs}; s.HT = np.array([h['h'] for h in s.H]); s.ROW = {z: [i for i, h in enumerate(s.H) if h['kind'] == ('長屋' if z < 4 else '崖の家') and h['st'] in {1: 'a', 2: 'rfgha', 3: 'ce', 4: 'df'}[z]] for z in zs}; s.SIG = np.array([h['sig'] for h in s.H]); s.HS = np.array([h['st'] for h in s.H])
    def target(s, x, z, zn):
        """その場所に似合う高さ：都心は目玉へ向かって高く、斜面は粗いむらで塊と谷間を作る"""
        n = float(s.nf[int((x - X0) / 4), int((z - Z0) / 4)])
        if zn == 1: return 13 + 17 * np.exp(-((np.hypot(x - LM['a'][0], z - LM['a'][1]) - 34) / 38) ** 2) + 16 * n
        if zn == 3: return 12 + 15 * np.exp(-((np.hypot(x - LM['c'][0], z - LM['c'][1]) - 30) / 34) ** 2) + 16 * n
        if zn == 4: return 8.5 + 7 * n
        q = np.hypot(x - CR[0], z - CR[1]) / 190; c = s.nc[int((x - X0) / 4), int((z - Z0) / 4)]; return 12.5 + 20 * n + 13 * float((c * 331) % 1 < .30) * float(ss(1.0, 1.45, q)) + 7 * float((c * 731) % 1 < .16)     # 稜線の近くには塔の塊を置き、空を切る影絵を不揃いに
    def quarter(s, x, z, zn):
        """街区の色：64m の細胞ごとに壁と屋根の一揃いを一つ選ぶ（遠目に大きな色の面で読ませる）"""
        if zn == 2:                                                          # 右の谷の斜面：扇の区（30度）×環の帯。境は並木道。明るい街と暗い街を市松に
            x, z = x - CR[0], z - CR[1]; r = np.hypot(x, z); sec = int((np.degrees(np.arctan2(x, z) - wob_(r, 3)) % 360) / 30); th = float(np.degrees(np.arctan2(x, z)) % 360); band = sum(r > np.interp(th, a_, r_) for a_, r_ in s.bands); return ('ahagarfhagfr', 'garahagaraha', 'fhagfgfrahfg')[min(band, 2)][sec % 12]      # 配色表（帯ごとに扇 12 区）：明(a f)と暗(r g h)を必ず隣り合わせ、珊瑚 f と薔薇 r は離す
        return ' ' if zn == 0 else {1: 'aaad', 2: 'bbffbe', 3: 'ccecee', 4: 'ddf'}[int(zn)][int((s.nc[int((x - X0) / 4), int((z - Z0) / 4)] * 977.) % 1 * {1: 4, 2: 6, 3: 6, 4: 3}[int(zn)])]
    def choose(s, x, z, zn, wmax=99., avoid=()):
        q = s.nc[int((x - X0) / 4), int((z - Z0) / 4)]; fav = int(q * 15); kinds = list(dict.fromkeys(h['kind'] for h in s.H)); t = s.target(x, z, zn); w = s.W[zn] * np.exp(-.5 * ((s.HT - t) / 5.0) ** 2) + s.W[zn] * .012; w = w * np.where(s.HS == s.quarter(x, z, zn), 16., .01) * np.where(np.isin(s.SIG, avoid), 1e-6, 1.); w = w * np.array([(2.6 if h['kind'] == kinds[fav % len(kinds)] else 1.) * (h['w'] < wmax) for h in s.H]); return int(s.rg.choice(len(w), p=w / w.sum()))
    def lot(s, h, o, R, st, z, emb=5., deep=17., slack=.0, row=False):
        """敷地に建てられるか：台帳が空き、地面との高低差が限度内なら建てる"""
        w, d = h['w'], h['d']; x, zz = s.rect(o, R, w - slack, d - slack); v = o - HERO; dv = np.hypot(v[0], v[2]); vs = LM['d'] - HERO[[0, 2]]; ds = np.hypot(*vs)
        if z == 4 and dv < ds and abs(v[0] * vs[1] - v[2] * vs[0]) / ds / dv * ds < 13 and o[1] + h['h'] > 3.5: return False      # 全景の目から大舞台への見通しを残す
        W = s.why.setdefault(z, dict(ok=0, 塞=0, 前=0, 埋=0, 崖=0))
        if not s.free(x, zz): W['塞'] += 1; return False
        G = ground(x, zz); fr = G[:, -2:].max(); W['前'] += fr > o[1] + (1.15 if z == 4 else .5); W['埋'] += G.max() > o[1] + emb or (G > o[1] + h['h'] * (.72 if z == 4 else .5)).any(); W['崖'] += G.min() < o[1] - deep
        if fr > o[1] + (1.15 if z == 4 else .5) or G.max() > o[1] + emb or G.min() < o[1] - deep or (G > o[1] + h['h'] * (.72 if z == 4 else .5)).any(): return False
        W['ok'] += 1; s.mark(x, zz, 3); s.houses.append((o, R, w, d)); s.hid.append(h['name']); s.placed.append((h['kind'], h['st'], o.round(1).tolist(), z, round(h['h'], 1))); s.g('敷地', Scope(o, (w, h['h'], d), R, dict(h=h, st=st, z=z, drop=o[1] - G.min()))); return True
    def frontage(s, q, e):
        """通りの片側を歩きながら敷地を割る。長屋は続けて並べ、ときどき路地と街路樹の空きを残す"""
        P, N, w = q['P'], q['N'], q['w']; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[:, [0, 2]], axis=0), axis=1))]; pos = s.rg.uniform(1, 4); run, rs, seq = 0, 0, []; f = lambda c: np.array([np.interp(c, L, P[:, j]) for j in range(3)]); fn = lambda c: norm(np.array([np.interp(c, L, N[:, 0]), 0, np.interp(c, L, N[:, 1])])) * e; stair = q['kind'] == 'stair'
        while pos < L[-1] - 3:
            c = f(pos); nn = fn(pos); zn = int(s.zat(c[0] + nn[0] * 4, c[2] + nn[2] * 4))
            if zn == 0: pos += 3; run = 0; continue
            st = 'abcd'[zn - 1]; ok = False
            if run <= 0 and not stair and s.rg.random() < .055 and s.park(q, pos, e, f, fn, st, zn): pos += 10.; continue
            if run <= 0 and s.rg.random() < {1: .055, 2: .045, 3: .045, 4: .04}[zn] and not stair: run = int(s.rg.integers(3, 9)); ro = [i for i in s.ROW[zn] if s.HS[i] == s.quarter(c[0], c[2], zn)] or s.ROW[zn]
            for t in range(3):
                if run > 0: q_ = [k for k in ro if s.SIG[k] not in seq[-1:]] or ro; i = int(s.rg.choice(q_))      # 隣と同じ破風は続けない
                else: i = s.choose(c[0], c[2], zn, 99. if t == 0 else 12. if t == 1 else 9., seq[-1:])
                h = s.H[i]; cw = pos + h['w'] / 2
                if cw + h['w'] / 2 > L[-1]: continue
                c0, c1 = f(pos), f(pos + h['w']); m = f(cw); tn = norm((c1 - c0) * [1, 0, 1]); nv = np.array([-tn[2], 0, tn[0]]); nv = nv * np.sign((nv * fn(cw)).sum()); gr = q['green'] + .4 if q['green'] and s.occ[s.ij(*(m + nv * (w / 2 + q['green'] * .6))[[0, 2]])] == 1 else 0.; y = max(c0[1], m[1], c1[1]) if not stair else m[1]; set_ = (.95 if zn == 4 else 1.15) + (0 if run > 0 else s.rg.uniform(0, .25 if zn == 4 else .7)); o = m + nv * (w / 2 + gr + set_ + h['d'] / 2)
                if abs(c0[1] - c1[1]) > (2.8 if stair else 1.6): o[1] = min(c0[1], c1[1]) + .9
                else: o[1] = y + (.50 if zn == 4 else .05)
                R = np.stack([np.cross([0, 1, 0], -nv), [0, 1, 0], -nv], 1)
                if s.lot(h, o, R, st, zn, emb=9. if zn == 4 else 6.5, deep=9.5 if zn == 4 else 19., slack=1.1 if run > 0 else .2): ok = True; seq.append(s.SIG[i]); gr and s.path(m + nv * (w / 2 + .1), o - nv * h['d'] / 2); break
            run -= 1
            if not ok: seq = seq if run > 0 else seq[-1:]
            if ok: pos += h['w'] + (0. if run > 0 else s.rg.choice([.5, 1.2, 2.6], p=[.5, .35, .15]))
            else: pos += 1.4; run = 0 if run <= 0 else run
    def park(s, q, pos, e, f, fn, st, zn, W=9.):
        """通りに開いた小庭：低い塀の中に像か噴水、木立、長椅子"""
        c0, c1, m = f(pos), f(pos + W), f(pos + W / 2); tn = norm((c1 - c0) * [1, 0, 1]); nv = np.array([-tn[2], 0, tn[0]]); nv = nv * np.sign((nv * fn(pos + W / 2)).sum()); o = m + nv * (q['w'] / 2 + .9 + W / 2); R = np.stack([np.cross([0, 1, 0], -nv), [0, 1, 0], -nv], 1); x, z = s.rect(o, R, W, W); G = ground(x, z)
        if not s.free(x, z) or G.max() > o[1] + 1.2 or G.min() < o[1] - 8: return False
        s.mark(x, z, 3); o[1] = max(o[1], G.max() + .1); s.g('小庭', Scope(o, (W, 3, W), R, dict(st=st, z=zn, drop=o[1] - G.min() + 1.)), pool='庭'); return True
    def plaza(s, k_, r, st, w=9.):
        """目玉を囲む環状の広場：敷石の輪に、天幕・像・玉仕立・長椅子を polar の規則で"""
        for q in s.ring(LM[k_], r, w, st, .7, wob=0.):
            q['mosaic'] = k_
            P = q['P']; n = len(P)
            for k, u in enumerate(np.arange(3, n - 3, 4.2)):
                i = int(u); e = [-1, 1][k % 2]; o = P[i] + np.array([q['N'][i, 0], 0, q['N'][i, 1]]) * e * (w / 2 - 2.1); g = np.array([q['N'][i, 0], 0, q['N'][i, 1]]) * e; s.g('小物', Scope(o, R=np.stack([np.cross([0, 1, 0], -g), [0, 1, 0], -g], 1), a=dict(st=st)), pool='広場')
    def spot(s, kind, near, zn, slope=(0., 9.), used=[]):
        """条件に合う通りの一点を探す：種類・街区・勾配と、目当ての場所からの近さ"""
        best = None
        for q in s.st:
            P = q['P']; n = len(P)
            if q['kind'] != kind or n < 30: continue
            g = np.abs(gaussian_filter1d(np.gradient(P[:, 1]), 4)); i = np.arange(12, n - 12); ok = (g[i] >= slope[0]) & (g[i] <= slope[1]) & (s.zat(P[i, 0], P[i, 2]) == zn); d = np.where(ok, np.hypot(P[i, 0] - near[0], P[i, 2] - near[1]), 1e9); j = int(d.argmin())
            if d[j] < 1e8 and (best is None or d[j] < best[0]) and not any(np.hypot(P[i[j], 0] - u[0], P[i[j], 2] - u[1]) < 9 for u in used): best = (float(d[j]), q, int(i[j]))
        _, q, i = best; used.append((q['P'][i, 0], q['P'][i, 2])); return q, i
    def beach(s, q, i, d, rec):
        """貝の舟を石段に据える：舳先を坂の上へ、踏み段の角を結ぶ線に船底を合わせ、触れるまで降ろす。手すりとの隙間も数える"""
        P = q['P']; o = P[i]; a, b = (np.array([np.interp(i + v, np.arange(len(P)), P[:, k]) for k in range(3)]) for v in (d * 1.5, -d * 1.5)); f = norm(b - a); r = norm(np.cross([0, 1, 0], f)); B = np.stack([r, np.cross(f, r), f], 1); R = B @ rot([0, 1, 0], 5) @ rot([0, 0, 1], 4); V = load(s.b.parts['乗上舟'][0]['file'])['P'].astype(float) @ R.T + [o[0], 0, o[2]]; F = np.full(len(V), -999.)
        for M, w in s.steps:
            for m in M[np.hypot(M[:, 0, 3] - o[0], M[:, 2, 3] - o[2]) < 4]: u = (V - m[:, 3])[:, [0, 2]]; e = m[[0, 2]][:, [0, 2]]; e = e / np.linalg.norm(e, axis=0); u = u @ e; k = (np.abs(u[:, 0]) < w / 2) & (np.abs(u[:, 1]) < .23); F[k] = np.maximum(F[k], m[1, 3])
        j = s.rk[s.ij(V[:, 0], V[:, 2])]; F = np.maximum(F, np.where((j > o[1] - 3) & (j < o[1] + 3), j + .02, -999.)); y = float((F - V[:, 1]).max()); g = V[:, 1] + y - F; lat = np.abs((V - [o[0], 0, o[2]]) @ r)[V[:, 1] < V[:, 1].min() + 1.6].max(); print('舟：段に触れる点(2cm以内)', int((g < .02).sum()), '横の張り出し %.2f / 手すりの内側 %.2f' % (lat, q['w'] / 2 - .15)); s.put('乗上舟', np.c_[R, [o[0], y, o[2]]], key='物語')
    def stories(s):
        """小さな物語と、確かめやすい痕跡。場所は spot が通りの中から選ぶ"""
        rg = np.random.default_rng(12); down = lambda q, i: 1 if q['P'][min(i + 6, len(q['P']) - 1), 1] < q['P'][max(i - 6, 0), 1] else -1; at = lambda q, u: np.array([np.interp(u, np.arange(len(q['P'])), q['P'][:, k]) for k in range(3)]); nr = lambda q, i: np.array([q['N'][i, 0], 0, q['N'][i, 1]]); rec = lambda k, o: s.marks.append((k, [round(float(v), 1) for v in o]))
        def spill(q, i, n, span, c):
            """転がった真珠：粒は坂を下り、勢いを失うほど散って踏み面に止まる"""
            d = down(q, i); u = np.sort(rg.exponential(span * .45, n)).clip(.2, span); M = []
            for v in u: w_ = int(np.clip(i + d * v, 0, len(q['P']) - 1)); r = rg.uniform(.09, .22); o = at(q, i + d * v) + nr(q, w_) * rg.normal(0, .25 + .04 * v) * min(1, q['w'] / 4); M.append(np.c_[np.eye(3) * r, o + [0, r - .01, 0]])
            s.put('水縁の玉', np.array(M), lch(.95, .03, c), key='転がる真珠')
        q, i = s.spot('stair', LM['a'] + [26, 44], 1, (.0, .9)); o = at(q, i); T = q['T'][i] * down(q, i); s.put('割れ壺', TRS(o + [0, .02, 0], np.degrees(np.arctan2(T[0], T[1])) + 12, 1.3), key='物語'); spill(q, i, 70, 16, 20); rec('5a 物語 割れた壺から転がる真珠', o)
        q, i = s.spot('stair', np.array([246., -470.]), 2, (.35, 2.)); d = down(q, i); s.boat_ = 0
        for k in range(11): u = i - d * k * 1.05; w_ = int(np.clip(u, 0, len(q['P']) - 1)); T = q['T'][w_] * -d; s.put('やどかり', TRS(at(q, u) + nr(q, w_) * .5 * np.sin(k * .8) + [0, .06, 0], np.degrees(np.arctan2(T[0], T[1])), 1.0 - .055 * k), s.tint(2, 2), key='物語')
        rec('5b 物語 階段坂を登るやどかりの行列', at(q, i))
        q, i = s.spot('ring', LM['c'] + [30, 34], 3, (0, .15)); o = at(q, i); n = nr(q, i); y = np.degrees(np.arctan2(HERO[0] - o[0], HERO[2] - o[2])); s.put('長椅子c', TRS(o + [0, 0, 0], y), key='物語'); s.put('竪琴', TRS(o + rot([0, 1, 0], y) @ [.35, .53, .02], y + 12, .8), key='物語'); s.put('街燈2', TRS(o + rot([0, 1, 0], y) @ [-1.3, 0, -.2], y), key='物語'); rec('5c 物語 長椅子に忘れられた竪琴', o)
        q, i = s.spot('stair', LM['d'] + [-22, 34], 4, (.2, 2.)); d = down(q, i); o = at(q, i); s.beach(q, i, d, rec); spill(q, i, 60, 12, 40); s.put('壺d', TRS(at(q, i - d * 2.2) + nr(q, i) * .5, 30), key='物語'); rec('5d 物語 石段に乗り上げた貝の舟と、こぼれた積み荷', o)
        for zn, near, nm in ((1, LM['a'] + [8, 46], '5a'), (2, np.array([262., -470.]), '5b'), (3, LM['c'] + [34, 44], '5c'), (4, LM['d'] + [6, 30], '5d')):
            for kind, part, tx in (('ring', '砂丘0', '欄干の根に寄せた砂の吹きだまり'), ('ring', f"瓦礫{'abcd'[zn - 1]}", '欠けた柱と落ちた瓦'), ('road' if zn in (1, 4) else 'ring', '付着0', '路肩に付いた小貝の群れ')):
                q, i = s.spot(kind if any(x['kind'] == kind and (s.zat(x['P'][:, 0], x['P'][:, 2]) == zn).any() for x in s.st) else 'ring', near, zn, (0, .30)); o = at(q, i) + nr(q, i) * (q['w'] / 2 - .75); T = q['T'][i]; s.put(part, TRS(o - [0, .03, 0], np.degrees(np.arctan2(T[0], T[1])) + 90, .75 if part != '付着0' else 1.), key='痕跡'); rec(f'{nm} 痕跡 {tx}', o)
    # ---- 監査1回目の直しで足した規則：公共の館と展望広場・段庭・足元の植え込み・草むら・街の囲い・敷き模様
    def tilt(s, a, b, n=0):
        """a→b の地面の弦に沿わせた姿勢（+z が a→b）。中点と弦の低い方へ合わせる"""
        A, B = (np.array([p[0], ground(p[0], p[1]), p[1]]) for p in (np.asarray(a, float), np.asarray(b, float))); d = B - A; L = np.linalg.norm(d); f = d / L; r = norm(np.cross([0, 1, 0], f)); m = (A + B) / 2; m[1] = min(m[1], float(ground(m[0], m[2]))); return np.stack([r, np.cross(f, r), f], 1), m, L
    def path(s, a, b):
        """道から戸口までの踏石"""
        a, b = np.asarray(a)[[0, 2]], np.asarray(b)[[0, 2]]; L = np.hypot(*(b - a)); n = max(1, int(round(L / 3.)))
        for i in range(n): R, m, l = s.tilt(a + (b - a) * i / n, a + (b - a) * (i + 1) / n); s.put(f'踏石{s.rg.integers(3)}', np.c_[R * [1, 1, l / 3.], m + [0, .03, 0]], key='踏石')
    def reserve(s):
        """S2 の庭との境に、囲いを立てる幅 3m の帯を空けておく"""
        x, z = np.meshgrid(np.arange(-86, -20, .4), np.arange(-148.5, -108, .4), indexing='ij'); k = court(x, z, 3.) & (s.occ[s.ij(x, z)] == 0); s.mark(x[k], z[k], 1)
    def civic(s, n=6, gap=52.):
        """街区の切れ目：全景の目から見える環状路を歩き、大会堂（山側）と張り出し広場（谷側）を間隔を保って置く"""
        t = np.linspace(.03, .97, 60)[:, None]; got = []; hall = {h['st']: h for h in s.H if h['kind'] == '大会堂'}; C = []
        for q in s.st:
            if q['kind'] != 'ring': continue
            P = q['P'][6:-6:4]; N = q['N'][6:-6:4]
            if not len(P): continue
            E = HERO; vis = (ground(E[0] + (P[:, 0] - E[0]) * t, E[2] + (P[:, 2] - E[2]) * t) < E[1] + (P[:, 1] + 9 - E[1]) * t).all(0) & (s.zat(P[:, 0], P[:, 2]) == 2); C += [(p, np.array([m[0], 0, m[1]]), q) for p, m, v in zip(P, N, vis) if v]
        for kind, j in [(k, j) for k in (1, 0) for j in s.rg.permutation(len(C))]:
            p, m, q = C[j]
            if sum(k == kind for _, k in got) >= n or any(np.hypot(p[0] - o[0], p[2] - o[1]) < (gap if k == kind else 26) for o, k in got): continue
            m = m * (1 if ground(p[0] + m[0] * 14, p[2] + m[2] * 14) > ground(p[0] - m[0] * 14, p[2] - m[2] * 14) else -1)      # m = 山側
            if kind == 0:
                zq = s.quarter(p[0] + m[0] * 14, p[2] + m[2] * 14, 2); h = hall['a' if zq in 'rgh' else 'c']; o = p + m * (q['w'] / 2 + 1.1 + h['d'] / 2); R = np.stack([np.cross([0, 1, 0], -m), [0, 1, 0], -m], 1)
                if not s.lot(h, np.array([o[0], p[1] + .05, o[2]]), R, 'b', 2, emb=11., deep=19.): continue
            else:
                o = p - m * (q['w'] / 2 + 9.2); x, z = s.disc((o[0], o[2]), 8.7); G = ground(x, z)
                if not s.free(x, z) or G.max() > p[1] + .6 or G.min() < p[1] - 19: continue
                st = 'b' if s.quarter(o[0], o[2], 2) in 'rgh' else 'c'; s.mark(x, z, 5); s.put(f'張出{st}', np.c_[np.stack([np.cross([0, 1, 0], -m), [0, 1, 0], -m], 1), [o[0], max(p[1] - .02, G.max() + .04), o[2]]], key='張り出し広場'); c = Scope((o[0], max(p[1] + .03, G.max() + .09), o[2]), (1, 1, 1))
                for v in c.polar(9, r=6.0, a0=20): i = v.a['i']; s.put([f'並木{i % 3}', f'天幕{st}', f'長椅子{st}'][i % 3], (v.sub(yaw=180) if i % 3 == 2 else v).M(), s.tint(1), key='広場の物')
                s.put(f'像{st}', c.M(), key='広場の物'); s.marks.append((f'5b 物語 張り出し広場{len(got) + 1}', [round(float(v), 1) for v in (o[0], p[1], o[2])]))
            got.append(((o[0], o[2]), kind))
        print('候補', len(C), '大会堂', sum(k == 0 for _, k in got), '広場', sum(k == 1 for _, k in got))
    def mosaic(s):
        """目玉を囲む広場の敷き模様：花弁の波を円環に葺き、路面の高さへ沿わせた一枚"""
        for q in s.st:
            if not q.get('mosaic'): continue
            c, st = LM[q['mosaic']], q['st']; P = q['P']; r = np.hypot(P[:, 0] - c[0], P[:, 2] - c[1]).mean(); a = np.unwrap(np.arctan2(P[:, 0] - c[0], P[:, 2] - c[1])); k = np.argsort(a); (V, I, m, C), = rosette(ST[st], r + q['w'] / 2, .85, 28 if q['mosaic'] == 'a' else 18, r - q['w'] / 2); th = np.arctan2(V[:, 0], V[:, 2]); T = th[I].copy(); th = th + 2 * np.pi * np.round((a.mean() - th) / 2 / np.pi); ok = (th > a.min() - .01) & (th < a.max() + .01) if len(P) * 1. < 2 * np.pi * r - 6 else np.ones(len(th), bool); V = V + np.stack([np.full(len(V), c[0]), np.interp(th, a[k], P[k, 1]) - .05, np.full(len(V), c[1])], 1); F = I[ok[I].all(1)]; s.b.obj(dict(file=mesh(f"s5_mosaic{q['mosaic']}{q['id']}", V.astype(np.float32), F, C=C), mat='pearl'))
    def terraces(s, dy=2.3):
        """斜面の空き地を等高線の段庭にする：同じ高さの線を 3m ずつ辿り、低い石積みと植え込みを並べる"""
        gx, gz = np.meshgrid(np.arange(X0 + 6, X1 - 6, 3.), np.arange(Z0 + 6, Z1 - 6, 3.), indexing='ij'); k = (s.zat(gx, gz) > 0) & (s.occ[s.ij(gx, gz)] == 0); Q = np.stack([gx[k], gz[k]], 1); nr = gnormal(Q[:, 0], Q[:, 1]); sl = np.hypot(nr[:, 0], nr[:, 2]) / nr[:, 1]; near = np.hypot(Q[:, 0] - LM['d'][0], Q[:, 1] - LM['d'][1]) < 46; k = (sl > .50) & (sl < 1.7) & (near | (s.zat(Q[:, 0], Q[:, 1]) == 2)); Q = Q[k][s.rg.permutation(int(k.sum()))]; n = 0
        def onto(p, lv):
            for _ in range(4): m = gnormal(p[0], p[1]); g = -m[[0, 2]] / m[1]; p = p + np.clip((lv - float(ground(p[0], p[1]))) / max((g * g).sum(), .05), -3, 3) * g
            return p, g
        def fits(a, b, g): c = (a + b) / 2 - g / max(np.hypot(*g), 1e-6) * -.0; u = norm(b - a); v = np.array([-u[1], u[0]]); v = v * np.sign((v * g).sum()); U, W = np.meshgrid(np.linspace(-1.5, 1.5, 7), np.linspace(-.6, 2.3, 7)); x, z = c[0] + u[0] * U + v[0] * W, c[1] + u[1] * U + v[1] * W; return s.free(x, z), u, v, x, z
        for p in Q:
            if s.occ[s.ij(*p)] != 0: continue
            lv = np.round(float(ground(*p)) / dy) * dy; p, g = onto(p, lv); chain = []
            for sg in (1, -1):
                a = p
                for _ in range(14):
                    g_ = onto(a, lv)[1]; t = np.array([-g_[1], g_[0]]) / max(np.hypot(*g_), 1e-6) * sg; b, gb = onto(a + t * 2.95, lv)
                    if not 2.2 < np.hypot(*(b - a)) < 3.6 or np.hypot(*gb) < .4: break
                    ok, u, v, x, z = fits(a, b, g_)
                    if not ok: break
                    chain.append((a, b, v)); a = b
            if len(chain) < 2: continue
            for a, b, v in chain: u = norm(b - a); c = (a + b) / 2; U, W = np.meshgrid(np.linspace(-1.5, 1.5, 7), np.linspace(-.6, 2.3, 7)); s.mark(c[0] + u[0] * U + v[0] * W, c[1] + u[1] * U + v[1] * W, 4); X = np.array([-v[0], 0, -v[1]]); s.put(f'段庭{s.rg.integers(4)}', np.c_[np.stack([X, [0, 1, 0], np.cross(X, [0, 1, 0]) * np.hypot(*(b - a)) / 3.], 1), [c[0], lv + .85, c[1]]], s.tint(1), key='段庭'); n += 1
        print('段庭', n)
    def feet(s):
        """家の足元（B11）：横と裏の壁際に植え込みを地面の傾きに沿わせて並べ、表の道から裏手へ踏石を回す"""
        n = 0
        for o, R, w, d in s.houses:
            if s.zat(o[0], o[2]) not in (1, 2, 3): continue
            X, Z = R[[0, 2], 0], R[[0, 2], 2]; c = o[[0, 2]]
            for nn, tt, dep, wid in ((-Z, X, d / 2, w), (X, Z, w / 2, d), (-X, Z, w / 2, d)):
                m = int(wid // 3.0)
                for i in range(m):
                    p = c + nn * (dep + .85) + tt * ((i + .5) / m - .5) * wid; a, b = p - tt * 1.5, p + tt * 1.5; u = np.array([[a, p, b], [a + nn * .4, p + nn * .4, b + nn * .4]]); 
                    if (s.occ[s.ij(u[..., 0], u[..., 1])] != 0).any() or s.rg.random() < .18: continue
                    r_, q, l = s.tilt(a, b)
                    if abs(r_[1, 2]) > .75: continue
                    s.mark(u[..., 0], u[..., 1], 4); s.put(f'植込{s.rg.integers(3)}', np.c_[np.stack([r_[:, 2] * l / 3., [0, 1, 0], np.cross(r_[:, 2], [0, 1, 0])], 1), q - [0, .06, 0]], s.tint(1), key='植え込み'); n += 1
        for q in s.st:                                                           # 都市の前縁の通り：砂へ出る縁を植え込みで受ける
            P, N, w = q['P'], q['N'], q['w']
            for i in range(4, len(P) - 4, 4):
                if P[i, 2] < -150 or s.zat(P[i, 0], P[i, 2]) not in (1, 2, 3): continue
                for e in (-1, 1):
                    m = N[i] * e; t = q['T'][i]; p = P[i, [0, 2]] + m * (w / 2 + .95); u = np.array([p - t * 1.4, p, p + t * 1.4])
                    if (s.occ[s.ij(u[:, 0], u[:, 1])] != 0).any() or s.rg.random() < .15: continue
                    r_, c, l = s.tilt(u[0], u[2])
                    if abs(r_[1, 2]) < .6: s.mark(u[:, 0], u[:, 1], 4); s.put(f'植込{s.rg.integers(3)}', np.c_[np.stack([r_[:, 2] * l / 2.8, [0, 1, 0], np.cross(r_[:, 2], [0, 1, 0])], 1), c - [0, .06, 0]], s.tint(1), key='植え込み')
        for q in s.greens:                                                       # 緑の帯：海松の並木と植え込み
            P, N, w, G = q['P'], q['N'], q['w'], q['green']
            for i in range(3, len(P) - 3, 3):
                for e in (-1, 1):
                    m = np.array([N[i, 0], N[i, 1]]) * e; p = P[i, [0, 2]] + m * (w / 2 + G * .55); t = q['T'][i]
                    if s.occ[s.ij(*p)] != 1: continue
                    if (i // 3) % 2 == 0: s.put(f'並木{s.rg.integers(3)}', TRS([p[0], float(ground(*p)) - .05, p[1]], s.rg.uniform(0, 360), s.rg.uniform(.85, 1.25)), s.tint(1), key='並木')
                    else:
                        r_, c, l = s.tilt(p - t * 1.5, p + t * 1.5)
                        if abs(r_[1, 2]) < .75: s.put(f'植込{s.rg.integers(3)}', np.c_[np.stack([r_[:, 2] * l / 3., [0, 1, 0], np.cross(r_[:, 2], [0, 1, 0])], 1), c - [0, .06, 0]], s.tint(1), key='植え込み')
        print('足元の植え込み', n)
    def ledges(s):
        """岩棚（C3）：急な空き地に張り出す地層の岩。大舞台の下は密に、ほかはまばらに"""
        Q = poisson([X0, Z0], [X1, Z1], 4.4, 120000, 77); nr = gnormal(Q[:, 0], Q[:, 1]); sl = np.hypot(nr[:, 0], nr[:, 2]) / nr[:, 1]; near = np.hypot(Q[:, 0] - LM['d'][0], Q[:, 1] - LM['d'][1]) < 46; k = (s.zat(Q[:, 0], Q[:, 1]) > 0) & (sl > .38) & (s.rg.random(len(Q)) < np.where(near, 1., .24)); m = 0
        for p, v in zip(Q[k], nr[k]):
            x, z = s.disc(p, 1.6)
            if not np.isin(s.occ[s.ij(x, z)], (0,)).all(): continue
            s.mark(x, z, 4); y = float(ground(*p)); e = norm(v * [1, 0, 1]); a = rot([0, 1, 0], float(s.rg.uniform(-18, 18))); f = a @ e; s.put(f'岩棚{s.rg.integers(4)}', np.c_[np.stack([np.cross([0, 1, 0], f), [0, 1, 0], f], 1) * s.rg.uniform(.75, 1.15), [p[0], y - .05, p[1]]], s.tint(1), key='岩棚'); m += 1
        print('岩棚', m)
    def covers(s, r=2.3):
        """残った斜面を草むらで覆う：むらのある群れ。地面の法線へ傾ける"""
        Q = poisson([X0, Z0], [X1, Z1], r, 260000, 131); Q = Q[(s.occ[s.ij(Q[:, 0], Q[:, 1])] == 0) & (s.zat(Q[:, 0], Q[:, 1]) > 0)]; f = fbm(np.stack([Q[:, 0], 0 * Q[:, 0], Q[:, 1]], 1), 1 / 13., 2, 5); f = (f - f.mean()) / f.std(); near = np.hypot(Q[:, 0] - LM['d'][0], Q[:, 1] - LM['d'][1]) < 46; k = s.rg.random(len(Q)) < np.where(near, .95, np.clip(.60 + .4 * f, .08, .95)); Q = Q[k]; n = gnormal(Q[:, 0], Q[:, 1]); y = ground(Q[:, 0], Q[:, 1]); kd = ((f[k] * 1.3 + 40).astype(int)) % 4; M = np.stack([np.c_[frame_y(m, s.rg.uniform(0, 6.28)) * s.rg.uniform(.75, 1.25), [q[0], v - .03, q[1]]] for m, q, v in zip(n, Q, y)]); C = np.stack([s.tint(1) for _ in Q])
        for i in range(4): s.put(f'草むら{i}', M[kd == i], C[kd == i], key='草むら')
    def walls(s, r=275., L=4.):
        """左の都市の前縁（C11）：放射路の端に門前の石段、その間を街の囲いで結ぶ"""
        n = int(2 * np.pi * r / L); H = HERO[[0, 2]] - CL; H = H / np.hypot(*H); m = 0
        for q in s.st:
            if 'gate' in q: p, t = q['P'][q['gate']], q['T'][q['gate']]; s.put('門前c', TRS([p[0], p[1] + .02, p[2]], np.degrees(np.arctan2(t[0], t[1]))), key='門前の石段')
        for i in range(n):
            a = 2 * np.pi * (i + .5) / n; e = np.array([np.sin(a), np.cos(a)]); p = CL + e * r; x, z = s.rect((p[0], 0, p[1]), rot([0, 1, 0], np.degrees(a) - 90), 2.6, L * 1.15)
            if e @ H < -.25 or s.zat(*(CL + e * (r - 5))) != 3 or not np.isin(s.occ[s.ij(x, z)], (0, 4, 255)).all() or forbid(x, z).any(): continue
            y = float(ground(*(p - e * 1.2))); s.mark(x, z, 4); s.put('囲いc', TRS([p[0], y + .05, p[1]], np.degrees(a) - 90, (1, 1, 2 * np.pi * r / n / L)), s.tint(3), key='街の囲い'); m += 1
        A = np.array([(-62., -146.9), (-84.4, -146.9), (-84.4, -109.)]); m2 = 0      # S2 の庭との境（L 字）：砂の上は囲い、通りの端は堡
        for a, b in zip(A[:-1], A[1:]):
            n_ = max(1, int(round(np.hypot(*(b - a)) / L))); u = (b - a) / n_; t = norm(u); e = np.array([-t[1], t[0]]); e = e if court(*((a + b) / 2 + e * 4)) else -e; yaw = np.degrees(np.arctan2(-e[1], e[0]))
            for k in range(n_):
                p = a + u * (k + .5); x, z = s.rect((p[0], 0, p[1]), rot([0, 1, 0], yaw), 1.6, L * .9)
                if s.zat(*(p - e * 4)) != 4 or not np.isin(s.occ[s.ij(x, z)], (0, 1, 4, 255)).all(): continue
                g = ground(*s.rect((p[0], 0, p[1]), rot([0, 1, 0], yaw), 1.4, L)); s.mark(x, z, 4); s.put('囲いd', TRS([p[0], float(np.median(g)) + .05, p[1]], yaw, (1, 1, np.hypot(*u) / L)), s.tint(4), key='街の囲い'); m2 += 1
        print('街の囲い', m, '＋ S2 の庭との境', m2)
    def renew(s):
        """左の都市の前列（C-N6）：並んだ箱の家を、約 40m ごとに塔・丸屋根・円い広場へ建て替え、間の家も背と屋根の形を散らす。乱数は別に持ち、右の谷の並びは変えない"""
        rg = np.random.default_rng(606); keep = s.rg, s.g.rg; s.rg = s.g.rg = rg; box_ = ('長屋', '寄棟', '崖の家', '段々住宅'); H = HERO[[0, 2]] - CL; H = H / np.hypot(*H); idr = np.full(s.occ.shape, -1, np.int32); dead = set(); by = {}; [by.setdefault(h['kind'] + h['st'], []).append(h) for h in s.H]
        for n, (o, R, w, d) in enumerate(s.houses): idr[s.ij(*s.rect(o, R, w, d, .3))] = n
        def cells(o, R, w, d): return s.ij(*s.rect(o, R, w, d, .3))
        def erase(ids):
            for n in ids:
                o, R, w, d = s.houses[n]; dead.add(n)
                for nm in list(s.b.buf):
                    hs = nm == s.hid[n] or nm.startswith('基礎')
                    if not hs and not nm.startswith(('玉仕立', '長椅子', '壺', '付着', '砂丘')): continue
                    for i, (M, c) in enumerate(s.b.buf[nm]): v = M[:, :, 3] - o; u, z = v @ R[:, 0], v @ R[:, 2]; k = (np.hypot(v[:, 0], v[:, 2]) < .15) if hs else (np.abs(u) < w / 2 + .1) & (z > d / 2 - .1) & (z < d / 2 + 1.5) & (np.abs(v[:, 1]) < 2.5); s.b.buf[nm][i] = (M[~k], c[~k])
        def swap(n, h):
            """n 番の家の間口に h を建てる。左右と奥へ少しずらして納まる所を探し、当たる隣家も箱なら一緒に退ける"""
            o, R, w, d = s.houses[n]
            for dx, dz in ((0, 0), (1.6, 0), (-1.6, 0), (0, .7), (3.2, 0), (-3.2, 0), (1.6, .7), (-1.6, .7), (3.2, .7), (-3.2, .7)):
                q = o + R[:, 2] * ((d - h['d']) / 2 - dz) + R[:, 0] * dx; ids = set(np.unique(idr[cells(q, R, h['w'] + .3, h['d'] + .3)]).tolist()) - {-1} | {n}
                if len(ids) > 3 or ids & dead or any(s.placed[i][0] not in box_ for i in ids): continue
                sv = [cells(*s.houses[i]) for i in ids]; val = [s.occ[a].copy() for a in sv]
                for a in sv: s.occ[a] = np.where(s.occ[a] == 3, 0, s.occ[a])
                if s.lot(h, q, R, 'c', 3, emb=6.5, deep=19., slack=.2): erase(ids); idr[cells(q, R, h['w'], h['d'])] = len(s.houses) - 1; return True
                for a, v in zip(sv, val): s.occ[a] = v
            return False
        def round_(n, k):
            """円い小広場：路面の高さの基壇に、並木・天幕・長椅子・像。k は基壇の縮め（敷地の奥行きに合わせる）"""
            o, R, w, d = s.houses[n]; m = R[:, 2]; r = 8.4 * k; q = o + m * (d / 2 - r + .3); a = s.ij(*s.disc((q[0], q[2]), r + .4)); ids = set(np.unique(idr[a]).tolist()) - {-1}; oc = s.occ[a]
            if len(ids) > 6 or ids & dead or any(s.placed[i][0] not in box_ for i in ids) or np.isin(oc, (5, 6, 7, 255)).any() or (oc == 2).mean() > .02: return False
            G = ground(*s.disc((q[0], q[2]), r + .4)); y = o[1]
            if G.max() > y + 1.1 or G.min() < y - 14: return False
            for i in ids: c = cells(*s.houses[i]); s.occ[c] = np.where(s.occ[c] == 3, 0, s.occ[c])
            erase(ids); s.occ[a] = np.where(oc == 2, 2, 5); idr[a] = -1; y = max(y - .02, G.max() + .04); s.put('張出c', np.c_[np.stack([np.cross([0, 1, 0], -m), [0, 1, 0], -m], 1) * k, [q[0], y, q[2]]], key='張り出し広場'); c = Scope((q[0], y + .05, q[2]), (1, 1, 1)); s.put(['噴水b', '像c'][C['広場'] % 2], c.M(), key='広場の物')
            for v in c.polar(9, r=r - 2.3, a0=20): i = v.a['i']; s.put([f'並木{i % 3}', '天幕c', '長椅子c'][i % 3], (v.sub(yaw=180) if i % 3 == 2 else v).M(), s.tint(1), key='広場の物')
            return True
        def pos(n): e = s.houses[n][0][[0, 2]] - CL; r = np.hypot(*e); return r, float(e @ H) / max(r, 1e-6)
        N = [n for n in range(len(s.houses)) if s.placed[n][3] == 3 and s.placed[n][0] in box_ and pos(n)[0] > 150 and pos(n)[1] > .15]; got = []; T = [h for k in ('巻貝塔c', '鐘楼c', '重ね塔c', '燈台c') for h in by.get(k, [])]; D = [h for k in ('大会堂c', '玉葱館c', '劇場c', '市場c', '温室c') for h in by.get(k, [])]; C = {'塔': 0, '丸屋根': 0, '広場': 0}
        for want, lim, near, k in (('広場', 62., 26., 1.), ('広場', 62., 26., .84), ('広場', 62., 26., .70), ('丸屋根', 50., 24., 1), ('塔', 38., 20., 1)):
            for n in rg.permutation(N):
                if n in dead: continue
                p = s.houses[n][0]
                if any(np.hypot(p[0] - a, p[2] - b) < (lim if c == want else near) for a, b, c in got): continue
                L_ = T if want == '塔' else D; ok = round_(n, k) if want == '広場' else any(swap(n, L_[(C[want] + u) % len(L_)]) for u in range(3))
                if ok: got.append((p[0], p[2], want)); C[want] += 1
        S_ = [h for k in ('巻貝塔e', '玉葱館e', '鐘楼c', '巻貝家c', '巻貝塔c', '潮車c', '玉葱館c') for h in by.get(k, [])]; m = 0
        for n in rg.permutation(N):                                              # 間の家：3 軒に 1 軒ほどを、丸い屋根と小さな塔へ
            p = s.houses[n][0]
            if n in dead or pos(n)[0] < 175 or any(np.hypot(p[0] - a, p[2] - b) < 9.5 for a, b, k in got): continue
            if any(swap(n, S_[(m + u) % len(S_)]) for u in range(3)): got.append((p[0], p[2], '小')); m += 1
        s.houses, s.placed, s.hid = ([v for i, v in enumerate(X) if i not in dead] for X in (s.houses, s.placed, s.hid)); s.rg, s.g.rg = keep; s.marks += [(f'5c 前列の広場{i + 1} 円い小広場', [round(float(a), 1), round(float(ground(a, b)), 1), round(float(b), 1)]) for i, (a, b, k) in enumerate(got) if k == '広場']; print('左の前列', len(N), '軒 → 塔・丸屋根・広場', C, '小', m, '退けた家', len(dead))
    def infill(s, r, n, seed, kinds, prob=1., smax=34.):
        """裏手の空き地を埋める：poisson の点に、斜面の下を向いた小さな家か庭"""
        P = poisson([X0, Z0], [X1, Z1], r, n, seed); z = s.zat(P[:, 0], P[:, 1]); i, j = s.ij(P[:, 0], P[:, 1]); P = P[(z > 0) & (s.occ[i, j] == 0)]; nr = gnormal(P[:, 0], P[:, 1], 3.); sl = np.degrees(np.arccos(nr[:, 1])); ids = [k for k, h in enumerate(s.H) if h['kind'] in kinds and h['w'] < 10.5 and h['h'] < 19]; m = 0
        for p, nn, a in zip(P, nr, sl):
            if a > smax or s.rg.random() > prob: continue
            zn = int(s.zat(*p)); den = 1 - .75 * ss(-190, -110, p[1]) * (zn != 4); 
            if s.rg.random() > den: continue
            w = s.W[zn][ids] * np.where(s.HS[ids] == s.quarter(p[0], p[1], zn), 16., .01) + 1e-9; h = s.H[ids[s.rg.choice(len(ids), p=w / w.sum())]]; dn = norm(nn * [1, 0, 1]) if a > 6 else norm(np.array([-(p[0] + 2.6), 0, 9.2 - p[1]]) + s.rg.normal(0, 90, 3) * [1, 0, 1]); R = np.stack([np.cross([0, 1, 0], dn), [0, 1, 0], dn], 1); x, z_ = s.rect((p[0], 0, p[1]), R, h['w'], 1.); fr = np.array([p[0], 0, p[1]]) + dn * (h['d'] / 2 + .3); xx, zz = s.rect(fr, R, h['w'], .6); y = float(ground(xx, zz).max()) + .12; m += s.lot(h, np.array([p[0], y, p[1]]), R, 'abcd'[zn - 1], zn, emb=6.5, deep=12.)
        return m
    def garnish(s):
        """街燈・街路樹・旗飾り・長椅子を通り沿いに along で、庭木と干し場と痕跡を裏手に poisson で"""
        rg = s.rg; M = {}
        for q in s.st:
            P = q['P']; 
            if len(P) < 16: continue
            w = q['w']; dens = 9. if q['kind'] != 'stair' else 11.
            for c in along(P[::3] if len(P) > 30 else P, dens, (w, 1, 1)):
                e = 1 if c.a['i'] % 2 else -1; o = c.at(e * (w / 2 - .38), 0, 0); i = c.a['i']; y = np.interp(0, [0, 1], [o[1], o[1]]); k = np.argmin(np.abs(P[:, 0] - o[0]) + np.abs(P[:, 2] - o[2])); o[1] = P[k, 1] - .06; zn = int(s.zat(o[0], o[2])); den = 1 - .5 * ss(-170, -100, o[2]) * (zn != 4)
                if rg.random() > den or q['sk'][k]: continue
                ot = o + c.R[:, 0] * e * np.array([1., 0, 1]); 
                if s.occ[s.ij(ot[0], ot[2])] == 2 or s.occ[s.ij(*(ot + c.R[:, 0] * e * .5)[[0, 2]])] == 5: continue          # ほかの通りの口・展望広場の口には立てない
                if i % 3 != 2: s.put(f'街燈{0 if zn in (1, 0) else 1 if zn == 2 else 2 if zn == 3 else 0}', TRS(o, rg.uniform(0, 360) if zn != 3 else np.degrees(np.arctan2(*(c.R[:, 0] * -e)[[0, 2]]))), key='街燈')
                elif q['kind'] != 'stair' and w > 3.4: s.put(f'木{rg.integers(7)}', TRS(o, rg.uniform(0, 360), rg.uniform(.7, 1.05)), s.tint(1), key='街路樹')
                if i % 7 == 3 and q['kind'] != 'road' and s.zat(o[0], o[2]) > 0: s.put(f"旗飾{'abcd'[max(zn, 1) - 1]}", np.c_[c.R * [min(w - .4, 9) / 9., 1, 1], c.o + [0, -.1, 0]], key='旗飾')
        for r, n, pool, pr, sm, seed in ((3.4, 160000, '庭', .60, 40, 1), (5.0, 90000, '裏', .50, 16, 2), (7.0, 60000, '痕', .6, 24, 3), (2.6, 120000, '庭', .16, 44, 4)):
            Q = poisson([X0, Z0], [X1, Z1], r, n, 100 + seed); i, j = s.ij(Q[:, 0], Q[:, 1]); k = s.occ[i, j] == 0; Q = Q[k]; nr = gnormal(Q[:, 0], Q[:, 1]); sl = np.degrees(np.arccos(nr[:, 1])); Y = ground(Q[:, 0], Q[:, 1])
            for p, a, y in zip(Q, sl, Y):
                zn = int(s.zat(*p))
                if a > sm or zn == 0 or rg.random() > min(pr * (4. if zn == 4 and a > 28 else 1.), .75) * (1 - .6 * ss(-170, -90, p[1]) * (zn != 4)): continue
                x, z = s.disc(p, 1.0)
                if not s.free(x, z): continue
                lo = ground(*s.disc(p, 1.3 if pool == '裏' else .5))
                if lo.max() - lo.min() > 1.1: continue
                s.mark(x, z, 4); g_ = Scope((p[0], lo.min() - .02, p[1]), yaw=rg.uniform(0, 360)); s.g('小物', g_, pool=pool, st='abcd'[zn - 1], k=rg.uniform(.8, 1.25) if pool == '庭' else 1., 坂=.8 * float(lo.max() - lo.min()))

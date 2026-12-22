"""氷の宮殿：雪の丸天井、氷レンガの窓、氷柱とアーチ、組紐の透かし、白鳥、シャンデリア。"""
from sculpt import *
from sculpt import _smooth
import sys
def rbox(w, h, d, r, n=10):
    """角の丸い箱（各面 n 分割、面を少し波打たせる余地を残す）"""
    g = np.linspace(-1, 1, n); V, I = [], []; o = 0
    for ax in range(3):
        for s in (1, -1):
            a, b = np.meshgrid(g, g, indexing='ij'); q = np.zeros((n, n, 3)); q[..., ax] = s; q[..., (ax + 1) % 3] = a; q[..., (ax + 2) % 3] = b; V.append(q.reshape(-1, 3)); i = np.arange(n - 1)[:, None]; j = np.arange(n - 1)[None]; k = lambda i, j: i * n + j + o; t = np.stack([k(i, j), k(i + 1, j), k(i + 1, j + 1), k(i, j), k(i + 1, j + 1), k(i, j + 1)], -1).reshape(-1, 3); I.append(t if s > 0 else t[:, ::-1]); o += n * n
    V = np.concatenate(V); I = np.concatenate(I); H = np.array([w, h, d]) / 2; p = np.sign(V) * (np.abs(V) ** .7) * H; inn = np.clip(p, -(H - r), H - r); dlt = p - inn; P = inn + dlt / np.maximum(np.linalg.norm(dlt, axis=1, keepdims=True), 1e-9) * r * (np.linalg.norm(dlt, axis=1, keepdims=True) > 1e-9); return P, I
def merge(L):
    V, I, o = [], [], 0
    for p, i in L: V.append(p); I.append(i + o); o += len(p)
    return np.concatenate(V), np.concatenate(I)
def vault(t, hw=3.7, ht=5.3, spr=1.7):
    """尖頭アーチの断面。t:-1..1 → (x,y)。下部は垂直、上は二つの円弧"""
    t = np.asarray(t, float); s = np.sign(t); a = np.abs(t); y0 = spr; R = ((ht - y0) ** 2 + hw ** 2) / (2 * hw); th = np.arcsin(np.clip((ht - y0) / R, -1, 1)); L1 = y0; L2 = R * th; d = (1 - a) * (L1 + L2); up = np.clip(d - L1, 0, None) / R; x = np.where(d < L1, hw, hw - R + R * np.cos(up)); y = np.where(d < L1, d, y0 + R * np.sin(up)); return s * x, y
def shell():
    """雪の壁と天井：鑿の跡が並ぶ"""
    nu, nz = 900, 900; t = np.linspace(-1, 1, nu); z = np.linspace(-6.2, 2.6, nz); x, y = vault(t); T, Zz = np.meshgrid(np.arange(nu), z, indexing='ij'); P = np.stack([x[T], y[T], Zz], -1).reshape(-1, 3); I = gridI(nu, nz); N = normals(P, I); c = np.array([0, 2., 0]); f = 1 if ((c - P) * N * [1, 1, 0]).sum(1).mean() > 0 else -1; N *= f
    s = np.repeat(np.linspace(0, 13, nu), nz); q = np.stack([s, P[:, 2], 0 * s], 1); w = fbm(q, .9, 3, 2); rip = np.abs(((s * 7.5 + 1.1 * w + .45 * np.sin(P[:, 2] * 7 + w * 5)) % 1) - .5) * 2; cel = cell(q * [1, 1, 0] + [0, 0, .5], 6.0, 4); d = .012 * rip ** 1.5 * (.5 + .5 * ss(-.3, .3, fbm(q, .6, 2, 8))) + .020 * cel[:, 0] + .06 * fbm(q, .5, 4, 9) + .004 * fbm(q, 30, 2, 3); P = P + N * d[:, None]; mesh('hall_shell', P, I if f > 0 else I[:, ::-1])
def gridI(a, b): i = np.arange(a - 1)[:, None]; j = np.arange(b - 1)[None]; q = lambda i, j: i * b + j; return np.stack([q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j), q(i + 1, j + 1), q(i, j + 1)], -1).reshape(-1, 3)
WIN = dict(z=-5.6, cx=-.35, hw=2.05, spr=1.55, ht=4.35)
def window():
    """奥の氷レンガ窓：一つずつ形の違う氷の塊を積む"""
    rg = np.random.default_rng(2); L = []; bw, bh, bd = .54, .235, .16; r = 0; y = .0
    while y < WIN['ht']:
        x = WIN['cx'] - WIN['hw'] - .4 - (r % 2) * bw / 2
        while x < WIN['cx'] + WIN['hw'] + .4:
            w = bw * rg.uniform(.86, 1.12); p, i = rbox(w - .006, bh - .006, bd * rg.uniform(.85, 1.1), .012, 14); p = p @ rot([0, 1, 0], rg.normal(0, .8)).T @ rot([1, 0, 0], rg.normal(0, .6)).T; k = p + [x + w / 2, y + bh / 2, 0]; p = p + (normals(p, i) * (.0045 * fbm(k, 5, 3, 3) + .0016 * fbm(k, 24, 2, 4))[:, None]); L.append((p + [x + w / 2, y + bh / 2, WIN['z'] + rg.normal(0, .008)], i)); x += w
        y += bh; r += 1
    P, I = merge(L); mesh('hall_bricks', P, I)
    # 窓を縁取る雪の厚いアーチ（壁）
    n = 400; t = np.linspace(-1, 1, n); xi, yi = vault(t, WIN['hw'], WIN['ht'], WIN['spr']); xo, yo = vault(t, 3.9, 5.6, 1.9); m = 90; s = np.linspace(0, 1, m); X = (xi + WIN['cx'])[:, None] * (1 - s) + xo[:, None] * s; Y = yi[:, None] * (1 - s) + yo[:, None] * s; Zz = np.full_like(X, WIN['z'] + .30) - .34 * (1 - ss(0, .045, s)); p = np.stack([X, Y, Zz], -1).reshape(-1, 3); q = p * 1.0; I = gridI(n, m); N = normals(p, I); N *= np.sign(N[len(N) // 2 + 60, 2]); p = p + N * (.014 * cell(q * [1, 1, 0] + [0, 0, .5], 7, 8)[:, 0] + .05 * fbm(q, .8, 4, 5) + .004 * fbm(q, 30, 2, 3))[:, None]; mesh('hall_end', p, I)
def ornament(c, base, w, h, z, fl=1.0, r=.030):
    """組紐の透かし：原画の広間のアーチ内装飾。上下に編み分けた帯"""
    B = np.asarray(base, float); P = lambda x, y, dz=0: B + [x * w, y * h, z + dz]; e = .028
    A = [[(-.80, 0), (-.80, .35), (-.62, .62), (-.25, .82), (.12, .90), (.30, .76), (.18, .60), (0, .62)], [(.80, 0), (.80, .35), (.62, .62), (.25, .82), (-.12, .90), (-.30, .76), (-.18, .60), (0, .62)], [(-.50, 0), (-.52, .25), (-.30, .48), (.05, .56), (.36, .44), (.50, .22), (.50, 0)], [(-.50, .0), (-.20, .22), (.0, .42), (.20, .22), (.50, .0)]]
    for k, a in enumerate(A): m = len(a); c.loft([P(x, y, e * (1 if (i + k) % 2 else -1)) for i, (x, y) in enumerate(a)], r * fl, (0, 0, 1), .75, 1.25, k=.010, n=60)
def arch(c, x0, x1, y, rise, z, r, fz=1.5, k=.02, depth=0):
    """尖頭アーチの刳形：太い親骨と細い子骨"""
    hw = (x1 - x0) / 2; cx = (x0 + x1) / 2; t = np.linspace(-1, 1, 60); xx, yy = vault(t, hw, rise + 1e-3, 1e-3); P = np.stack([cx + xx, y + yy, 0 * xx + z], 1); c.loft(P, r, (0, 0, 1), fz, 1.0, k=k)
    for d in (-1, 1): c.loft(np.stack([cx + xx * (1 - r * .9 / hw), y + yy * (1 - r * .6 / rise), 0 * xx + z + d * r * fz * .62], 1), r * .34, k=.008)
    c.loft(np.stack([cx + xx * (1 + r * .95 / hw), y + yy * (1 + r * .7 / rise), 0 * xx + z], 1), r * .42, (0, 0, 1), 2.2, 1, k=.010)
def column(c, x, z, h, r):
    """氷柱：礎石、胴のふくらみ、環、葉飾りの柱頭"""
    c.loft([[x, 0, z], [x, .10, z]], r * 1.62, k=.02); c.loft([[x, .14, z], [x, .15, z]], r * 1.42, k=.02); c.loft([[x, .2, z], [x, h * .35, z], [x, h - .34, z]], [r * 1.06, r * 1.04, r * .88], k=.03, n=14)
    for yy, rr in ((.23, 1.18), (h - .33, 1.04), (h - .29, 1.0)): c.loft([[x + r * rr * np.cos(a), yy, z + r * rr * np.sin(a)] for a in np.linspace(0, 6.2832, 28)], .018, k=.01)
    c.loft([[x, h - .28, z], [x, h - .14, z], [x, h - .03, z]], [r * .90, r * 1.12, r * 1.5], k=.02, n=8); c.loft([[x, h - .015, z], [x, h + .03, z]], r * 1.62, k=.012)
    for i in range(12): a = i * np.pi / 6; d = np.array([np.cos(a), 0, np.sin(a)]); s = np.array([-d[2], 0, d[0]]); b = np.array([x, h - .30, z]); c.loft([b + d * r * .92, b + d * r * 1.12 + [0, .10, 0], b + d * r * 1.38 + [0, .19, 0], b + d * r * 1.58 + [0, .185, 0]], [.020, .034, .030, .012], s, 1.0, .5, k=.010, n=10)
def arcade():
    """側廊：柱とアーチを一続きの氷として彫る（左右と奥行き違いで再利用）"""
    c = Clay(); H = 2.35; W = 1.9
    for x in (0, W): column(c, x, 0, H, .135)
    arch(c, 0, W, H + .05, 1.45, 0, .085); ornament(c, [W / 2, H + .02, 0], .78, 1.32, 0, r=.032); f = bake(c, [-.30, -.02, -.30], [W + .30, H + 1.75, .30], .0085); _smooth(f['g'], .05, 2)
    P, I = polygonize(f); n = fnormals(f, P); d = .0022 * fbm(P, 9, 3, 1) + .0009 * fbm(P, 45, 2, 2) - .004 * (1 - ss(0, .012, np.abs(((P[:, 1] + .01 * fbm(P, 3, 2, 5)) % .47) - .235) - .0)) * (P[:, 1] < H - .3); P = P + n * d[:, None]; mesh('hall_arcade', P, I); print('arcade', len(P))
def pillars():
    """手前の額縁：積み上げた透明な氷の角柱（原画ユニコーンの手前の柱）"""
    rg = np.random.default_rng(4); L = []; y = 0
    for k in range(8): h = rg.uniform(.42, .62); p, i = rbox(.50, h - .004, .46, .014, 40); q = p + [k * 3.1, y, 0]; p = p + normals(p, i) * (.004 * fbm(q, 4, 4, 6) + .0016 * fbm(q * [1, .12, 1], 40, 2, 7))[:, None]; L.append((p @ rot([0, 1, 0], rg.normal(0, .7)).T + [rg.normal(0, .004), y + h / 2, rg.normal(0, .004)], i)); y += h
    P, I = merge(L); mesh('hall_pillar', P, I)
def swan():
    c = Clay(); Z = np.array([0, 0, 1.0])
    T = np.array([[.26, .20, .045, .7], [.18, .185, .095, .95], [.05, .175, .135, 1.12], [-.10, .175, .145, 1.12], [-.23, .195, .110, 1.05], [-.33, .235, .055, 1.1], [-.40, .275, .018, 1.3]]); c.loft(T[:, [0, 1, 1]] * [1, 1, 0], T[:, 2], Z, T[:, 3], 1, k=.03, n=30)
    nk = np.array([[.20, .20, 0], [.285, .30, 0], [.255, .43, 0], [.165, .54, 0], [.145, .655, 0], [.215, .740, 0], [.300, .725, 0]]); c.loft(nk, [.062, .044, .031, .026, .0245, .026, .030], Z, .92, 1, k=.04, n=40); c.loft([[.29, .73, 0], [.335, .70, 0]], [.0315, .023], Z, .85, 1, k=.02); c.loft([[.335, .70, 0], [.385, .668, 0], [.415, .650, 0]], [.0165, .0115, .006], Z, 1.15, .7, k=.010); c.ball([.342, .722, 0], .011, k=.008)
    for z in (1, -1):
        c.ball([.318, .727, .0225 * z], .0055, k=.002)
        for row, (cnt, ln, up, w) in enumerate(((9, .20, .055, .023), (10, .30, .095, .026), (9, .40, .145, .028))):  # 三列の羽根を少し持ち上げて重ねる
            for i in range(cnt):
                u = i / (cnt - 1); b = np.array([.135 - .10 * u - row * .035, .245 + .02 * row + .045 * np.sin(u * 2.5), (.115 + .012 * row - .035 * u) * z]); d = np.array([-1, .10 + .55 * up * 5 * (1 - u) * .5 + .28 * u, (.42 - .36 * u) * z]); d = norm(d); L = ln * (.72 + .4 * np.sin(u * 2.6 + .3)); q = [b + d * L * t + np.array([0, up * np.sin(t * 2.2) * 1.0, (.035 * np.sin(t * 2.6)) * z]) for t in (0, .33, .66, 1)]; sd = norm(np.cross(d, [0, .35, z])); c.loft(q, np.array([.7, 1.05, .95, .30]) * w, sd, 1.0, .33, k=.006, n=14)
    for i in range(7): a = (i - 3) * .16; c.loft([[-.30, .235, .02 * (i - 3)], [-.40, .275, .035 * (i - 3)], [-.47, .315, .045 * (i - 3)]], [.022, .022, .007], [0, .2, 1], 1, .35, k=.006, n=10)
    c.loft([[.02, .0, 0], [-.02, .055, 0]], [.20, .16], Z, .8, 1, k=.03, ); c.loft([[.0, -.09, 0], [0, -.19, 0]], .3, k=.004, op=1)
    f = bake(c, [-.55, -.02, -.30], [.46, .80, .30], .0034); _smooth(f['g'], .02, 1); P, I = polygonize(f); mesh('swan', P, I, N=fnormals(f, P)); print('swan', len(P))
    c = Clay(); c.loft([[0, .02, 0], [0, .10, 0]], [.31, .30], k=.02); c.loft([[0, .12, 0], [0, .72, 0]], [.215, .20], k=.03); c.loft([[0, .74, 0], [0, .84, 0]], [.27, .305], k=.02)
    for i in range(16): a = i * np.pi / 8; c.loft([[.222 * np.cos(a), .14, .222 * np.sin(a)], [.208 * np.cos(a), .70, .208 * np.sin(a)]], .016, k=.012, op=1)
    f = bake(c, [-.4, -.02, -.4], [.4, .95, .4], .006); f['g'] = np.maximum(f['g'], (f['o'][1] + np.arange(f['g'].shape[1]) * f['h'] - .845)[None, :, None]).astype(np.float32); f['g'] = np.maximum(f['g'], (.003 - f['o'][1] - np.arange(f['g'].shape[1]) * f['h'])[None, :, None]).astype(np.float32); _smooth(f['g'], .03, 2); P, I = polygonize(f); mesh('plinth', P, I); print('plinth', len(P))
def crystal(n=6, L=.09, r=.012, tip=.35, top=.18):
    """切子の雫：平らな面のまま（法線を割る）"""
    a = np.arange(n) * 2 * np.pi / n; ring = lambda y, r: np.stack([r * np.cos(a), np.full(n, y), r * np.sin(a)], 1); R = [ring(0, r * .28), ring(-L * top, r), ring(-L * (1 - tip), r * .82), ring(-L, r * .04)]; T = []
    for k in range(3):
        for i in range(n): j = (i + 1) % n; T += [[R[k][i], R[k][j], R[k + 1][j]], [R[k][i], R[k + 1][j], R[k + 1][i]]]
    for i in range(1, n - 1): T += [[R[0][0], R[0][i + 1], R[0][i]], [R[3][0], R[3][i], R[3][i + 1]]]
    T = np.array(T); P = T.reshape(-1, 3); I = np.arange(len(P)).reshape(-1, 3); N = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); 
    if (N * (T.mean(1) - [0, -L / 2, 0])).sum() < 0: I = I[:, ::-1]; N = -N
    return P, I, np.repeat(norm(N), 3, 0)
def chandelier():
    c = Clay(); c.loft([[0, 1.05, 0], [0, .85, 0], [0, .72, 0], [0, .55, 0], [0, .38, 0], [0, .20, 0], [0, .05, 0], [0, -.10, 0]], [.018, .022, .055, .030, .075, .040, .085, .012], k=.02, n=50); M, C = [], []; S = []
    tiers = ((.62, .02, 12), (.40, .34, 8))
    for R, y, n in tiers:
        c.loft([[R * np.cos(a), y, R * np.sin(a)] for a in np.linspace(0, 6.2832, 90)], .017, (0, 1, 0), 1.7, .8, k=.01)
        for i in range(n):
            a = i * 2 * np.pi / n; d = np.array([np.cos(a), 0, np.sin(a)]); U = np.array([0, 1., 0]); c.loft([d * .05 + U * (y + .10), d * R * .35 + U * (y - .06), d * R * .72 + U * (y - .03), d * R * .98 + U * (y + .05), d * R * 1.10 + U * (y + .10)], [.016, .014, .012, .012, .010], (0, 1, 0), 1.2, .9, k=.012, n=24); p = d * R * 1.10 + U * (y + .10); c.loft([p, p + U * .012], [.040, .046], k=.008); c.loft([p + U * .02, p + U * .10], [.012, .011], k=.004); S.append(p + U * .125)
    rg = np.random.default_rng(3); XP, XI, XN = crystal(); mesh('crystal', XP, XI, N=XN)
    def hang(p, s): a = rg.uniform(0, 6.28); t = rot([0, 1, 0], np.degrees(a)) @ rot([1, 0, 0], rg.normal(0, 2)); M.append(np.concatenate([t * s, np.array(p)[:, None]], 1))
    for R, y, n in tiers:
        for i in range(n * 5): a = i * 2 * np.pi / (n * 5); hang([R * np.cos(a), y - .018, R * np.sin(a)], (1.25 if i % 5 == 0 else .85) * rg.uniform(.95, 1.05))
        for i in range(n):  # 鎖状の玉飾り
            a0, a1 = i * 2 * np.pi / n, (i + 1) * 2 * np.pi / n
            for t in np.linspace(0, 1, 15): a = a0 + (a1 - a0) * t; rr = R * 1.09 - .05 * np.sin(np.pi * t); C.append([rr * np.cos(a), y + .09 - .115 * np.sin(np.pi * t), rr * np.sin(a)])
    for R, y, n in ((.16, -.02, 20), (.10, -.08, 14), (.05, -.13, 8)):
        for i in range(n): a = i * 2 * np.pi / n; hang([R * np.cos(a), y, R * np.sin(a)], 1.2)
    f = bake(c, [-.76, -.16, -.76], [.76, 1.08, .76], .0046); _smooth(f['g'], .02, 1); P, I = polygonize(f); mesh('chand', P, I, N=fnormals(f, P)); insts('chand_x', M); spheres('chand_beads', C, .0095); np.save(os.path.join(CACHE, 'chand_flames.npy'), np.array(S)); print('chandelier', len(P), len(M))
if __name__ == '__main__':
    for k in (sys.argv[1:] or ['shell', 'window', 'arcade', 'pillars', 'swan', 'chandelier']): globals()[k]()

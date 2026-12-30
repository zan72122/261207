# 素材の詰め合わせ。地面・石畳・岩・壁土・樹皮・木は MapSynth の出力を使い、茅・竹・布・植物は自作する。
# 使い方: python3 textures.py <MapSynthの出力フォルダ> <assets> [terrain|props|veg]
import sys, os, numpy as np
from PIL import Image, ImageFilter
SRC, OUT = sys.argv[1], sys.argv[2]
what = sys.argv[3] if len(sys.argv) > 3 else 'all'
os.makedirs(OUT + '/tex', exist_ok=True)
rng = np.random.default_rng(7)

def load(name, k, n):
    im = Image.open(f'{SRC}/{name}_{k}_1k.png')
    im = im.convert('L' if k in ('disp', 'rough') else 'RGB')
    if k == 'disp':
        a = np.asarray(im, float); lo, hi = np.percentile(a, 1), np.percentile(a, 99)
        im = Image.fromarray((np.clip((a - lo) / max(hi - lo, 1), 0, 1) * 255).astype('u1'))
    return np.asarray(im.resize((n, n), Image.LANCZOS), float) / 255

def save(name, alb, nor, hei):
    n = alb.shape[0]
    Image.fromarray((np.clip(alb, 0, 1) * 255).astype('u1')).save(f'{OUT}/tex/{name}_a.webp', quality=84, method=5)
    b = np.dstack([nor[..., 0], nor[..., 1], hei])
    Image.fromarray((np.clip(b, 0, 1) * 255).astype('u1')).save(f'{OUT}/tex/{name}_n.jpg', quality=80 if name[1]=='0' else 86, subsampling=0)

def sat(a, s, tint=(1, 1, 1), g=1.0):
    l = (a @ np.array([.3, .59, .11]))[..., None]
    return np.clip((l + (a - l) * s) * np.array(tint) * g, 0, 1)

def tn(shape, cells, seed, octv=4):  # 端のつながる値ノイズ
    r = np.random.default_rng(seed); h, w = shape; out = np.zeros(shape); amp = 1; tot = 0
    cx, cy = (cells, cells) if np.isscalar(cells) else cells
    for o in range(octv):
        gx, gy = cx * 2 ** o, cy * 2 ** o; g = r.random((gy, gx))
        x = np.arange(w) / w * gx; y = np.arange(h) / h * gy
        xi, yi = x.astype(int), y.astype(int); fx, fy = x - xi, (y - yi)[:, None]
        fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy)
        a = g[yi % gy][:, xi % gx]; b = g[yi % gy][:, (xi + 1) % gx]; c = g[(yi + 1) % gy][:, xi % gx]; d = g[(yi + 1) % gy][:, (xi + 1) % gx]
        out += amp * ((a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy); tot += amp; amp *= .5
    return out / tot

def nrm(h, k):  # 高さ→法線(GL)
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k
    q = np.sqrt(dx * dx + dy * dy + 1); return np.dstack([-dx / q * .5 + .5, dy / q * .5 + .5, 1 / q * .5 + .5])

def terrain():
    # 並び順は src/world/terrain.js の LAYER と同じ
    for name, src, s, tint, g in [
        ('t0_grass', 'sato_grass', .92, (1.03, 1, .9), .97), ('t1_litter', 'sasa_litter', .80, (1, .97, .9), .86),
        ('t2_path', 'sato_path', .86, (1, .985, .95), .98), ('t3_moss', 'sato_moss', .9, (1, 1, .9), 1.0),
        ('t4_kawara', 'sato_kawara', .9, (1, 1, 1), .95), ('t5_tanbo', 'sato_tanbo', .9, (1, 1, 1), .95),
        ('t6_ishidatami', 'sato_ishidatami', .8, (1, .985, .94), .9), ('t7_iwa', 'sato_iwa', .8, (1, .99, .94), .92)]:
        save(name, sat(load(src, 'diff', 1024), s, tint, g), load(src, 'nor_gl', 1024), load(src, 'disp', 1024))

def kaya(n):
    h = tn((n, n), (6, 3), 3) * .3; c = np.zeros((n, n)); 
    for i in range(5200):
        L = int(rng.integers(n // 9, n // 3)); x0 = rng.random() * n; y0 = rng.integers(0, n); sl = rng.normal() * .035; z = rng.random() * .6 + .4 * i / 5200; b = rng.random()
        t = np.arange(L); y = (y0 + t) % n; x = x0 + sl * t
        for w in (-1, 0, 1):
            xi = (np.floor(x).astype(int) + w) % n; zz = z - abs(w) * .16
            m = zz > h[y, xi]; h[y[m], xi[m]] = zz; c[y[m], xi[m]] = b + (.12 if w == 0 else 0)
    base = np.array([.50, .42, .30]); dark = np.array([.25, .20, .145]); pale = np.array([.70, .62, .47])
    a = dark + (base - dark) * np.clip(h * 1.5, 0, 1)[..., None]; a = a + (pale - a) * (np.clip(c, 0, 1) ** 2.2)[..., None] * .55
    a *= (.78 + .44 * tn((n, n), 4, 9))[..., None]
    return a, nrm(h, 1.7), h

def weave(n, k=16):
    y, x = np.mgrid[0:n, 0:n] / n * k; xi, yi = np.floor(x), np.floor(y); fx, fy = x - xi - .5, y - yi - .5
    over = ((xi + yi) % 2) == 0
    hh = np.sqrt(np.clip(1 - (fy * 2.12) ** 2, 0, 1)) * (.62 + .38 * np.where(over, np.cos(fx * np.pi), -np.cos(fx * np.pi) * .9))
    hv = np.sqrt(np.clip(1 - (fx * 2.12) ** 2, 0, 1)) * (.62 + .38 * np.where(over, -np.cos(fy * np.pi) * .9, np.cos(fy * np.pi)))
    h = np.maximum(hh, hv); horiz = hh >= hv
    r = np.random.default_rng(4); sh = np.where(horiz, r.random(k)[yi.astype(int) % k], r.random(k)[xi.astype(int) % k])
    fib = np.where(horiz, tn((n, n), (4, 96), 5, 2), tn((n, n), (96, 4), 6, 2))
    a = np.array([.74, .60, .36]) * (.72 + .36 * sh + .3 * (fib - .5))[..., None] * (.25 + .75 * np.clip(h, 0, 1) ** .8)[..., None]
    return a, nrm(h, 4.5), h

def bamboo(n):
    f = tn((n, n), (160, 3), 11, 3); b = tn((n, n), (6, 3), 12, 4); sp = tn((n, n), 64, 13, 2)
    a = np.ones((n, n, 3)) * .80 * (.86 + .22 * f + .16 * (b - .5) - .22 * np.clip((sp - .70) * 6, 0, 1))[..., None]
    return a, nrm(f * .5, 1.2), .5 + (f - .5) * .4

def cloth(n):
    y, x = np.mgrid[0:n, 0:n]; h = .5 + .25 * np.sin(x * np.pi / 2) * np.cos(y * np.pi / 2) + .25 * (tn((n, n), (128, 8), 21, 2) - .5) + .25 * (tn((n, n), (8, 128), 22, 2) - .5)
    a = np.ones((n, n, 3)) * .86 * (.90 + .16 * h)[..., None]; return a, nrm(h, 1.2), h

def shikkui(n):
    h = tn((n, n), 4, 31, 6); st = tn((n, n), (3, 9), 32, 4)
    a = np.array([.90, .875, .82]) * (.93 + .1 * h - .12 * np.clip(st - .56, 0, 1))[..., None]; return a, nrm(h, 5), h

def oldwood(n):
    a = load('wood_old', 'diff', 1024); nn = load('wood_old', 'nor_gl', 1024); h = load('wood_old', 'disp', 1024)
    s = tn((1024, 1024), (7, 230), 41, 3); s2 = tn((1024, 1024), (3, 60), 42, 3); k = np.clip((s - .5) * 2.6, -1, 1)
    a = sat(a, .55, (.80, .76, .72)) * (1 + .26 * k + .5 * (s2 - .5))[..., None] * (1 - .55 * np.clip((s - .66) * 7, 0, 1))[..., None]
    m = nrm(s * .7, 3.2); nn = nn + (m - .5) * np.array([1, 1, 0]); h = np.clip(h * .8 + .35 * (s - .5), 0, 1)
    f = lambda t: np.asarray(Image.fromarray((np.clip(t, 0, 1) * 255).astype('u1')).resize((n, n), Image.LANCZOS), float) / 255
    return f(a), f(nn), f(h)

def props():
    n = 512; g = lambda s, *q: (sat(load(s, 'diff', n), *q), load(s, 'nor_gl', n), load(s, 'disp', n))
    L = [('p00_wood', oldwood(n)), ('p01_newwood', g('wood_new', .8, (1, .98, .92), .95)), ('p02_kaya', kaya(n)), ('p03_arakabe', g('sato_arakabe', .85, (1, .98, .93), .95)),
         ('p04_shikkui', shikkui(n)), ('p05_ishigaki', g('sato_ishigaki', .8, (1, .985, .94), .92)), ('p06_iwa', g('sato_iwa', .8, (1, .99, .94), .92)), ('p07_sugi', g('japanese_cedar_bark', .8, (1.1, 1, .92), 1.25)),
         ('p08_sakura', g('sakura_bark', .6, (1, .95, .92), .95)), ('p09_take', bamboo(n)), ('p10_kago', weave(n)), ('p11_nuno', cloth(n))]
    for nm, (a, b, h) in L: save(nm, a, b, h)

# ───────── 植物アトラス 4x4（各512）。根元はセル下端の中央
A = 512
class Cell:
    def __init__(s): s.c = np.zeros((A, A, 3)); s.a = np.zeros((A, A)); s.k = 0
    def over(s, x0, y0, col, al):
        h, w = al.shape; X0, Y0 = max(x0, 0), max(y0, 0); X1, Y1 = min(x0 + w, A), min(y0 + h, A)
        if X1 <= X0 or Y1 <= Y0: return
        sx, sy = X0 - x0, Y0 - y0; al = al[sy:sy + Y1 - Y0, sx:sx + X1 - X0]; col = col[sy:sy + Y1 - Y0, sx:sx + X1 - X0]
        A0 = s.a[Y0:Y1, X0:X1]; C0 = s.c[Y0:Y1, X0:X1]; na = al + A0 * (1 - al)
        s.c[Y0:Y1, X0:X1] = np.where(na[..., None] > 1e-4, (col * al[..., None] + C0 * (A0 * (1 - al))[..., None]) / np.maximum(na, 1e-4)[..., None], C0); s.a[Y0:Y1, X0:X1] = na
    # 葉：根元(x,y)から角度 an（0=上、右回り）へ長さ L 幅 W。bend は先へ行くほどの曲がり
    def leaf(s, x, y, an, L, W, c0, c1, bend=0, belly=.38, fold=.16, vein=.18, teeth=0):
        for _ in range(5):  # セルの外へはみ出す葉は縮め、それでも出るなら描かない
            tx, ty = x + np.sin(an + bend * .8) * L * 1.04, y - np.cos(an + bend * .8) * L * 1.04; m = 5 + W * .4
            if m < tx < A - m and m < ty < A - 2 and m * .6 < x < A - m * .6: break
            L *= .8
        else: return
        R = int(L * 1.15 + W) + 3; yy, xx = np.mgrid[-R:R + 1, -R:R + 1].astype(float); ox, oy = x - np.floor(x), y - np.floor(y); xx -= ox; yy -= oy
        dx, dy = np.sin(an), -np.cos(an); u = (xx * dx + yy * dy) / L; v = (xx * -dy + yy * dx) - bend * L * np.clip(u, 0, 1.2) ** 2
        t = np.clip(u, 0, 1); w = W * .5 * (np.where(t < belly, np.sin(t / belly * np.pi / 2) ** .8, np.cos((t - belly) / (1 - belly) * np.pi / 2) ** .85))
        if teeth: w = w * (1 - .14 * np.abs(np.sin(t * teeth * np.pi)))
        d = w - np.abs(v); al = np.clip(d + .5, 0, 1) * ((u > 0) & (u < 1))
        c = c0 + (c1 - c0) * t[..., None]; sh = 1 + fold * np.sign(v) * np.clip(np.abs(v) / 1.5, 0, 1) + vein * np.exp(-(v / max(W * .045, .7)) ** 2) - .10 * np.clip(1 - d / 2.5, 0, 1)
        s.over(int(np.floor(x)) - R, int(np.floor(y)) - R, np.clip(c * sh[..., None], 0, 1), al)
    def stem(s, pts, w0, w1, c):
        P = np.array(pts, float); n = max(int(np.sum(np.hypot(*np.diff(P, axis=0).T)) / 1.2), 2); q = np.linspace(0, len(P) - 1, n); i = np.minimum(q.astype(int), len(P) - 2); f = (q - i)[:, None]; X = P[i] * (1 - f) + P[i + 1] * f
        for k, (x, y) in enumerate(X):
            r = (w0 + (w1 - w0) * k / n) * .5; R = int(r) + 2; yy, xx = np.mgrid[-R:R + 1, -R:R + 1]; d = np.hypot(xx - (x - int(x)), yy - (y - int(y))); s.over(int(x) - R, int(y) - R, np.broadcast_to(np.array(c) * (1.1 - .3 * (xx / (R + .1)))[..., None], d.shape + (3,)), np.clip(r + .5 - d, 0, 1))
    def disc(s, x, y, r, c, sq=1, soft=0):
        if not (r + 4 < x < A - r - 4 and r + 4 < y < A - 4): return
        R = int(r) + 2; yy, xx = np.mgrid[-R:R + 1, -R:R + 1]; d = np.hypot(xx - (x % 1), (yy - (y % 1)) / sq); s.over(int(x) - R, int(y) - R, np.broadcast_to(np.array(c) * (1.12 - .32 * (yy / R * .5 + .5))[..., None], d.shape + (3,)), np.clip(r + .5 - d, 0, 1))
C = lambda *c: np.array(c, float)
def jit(c, k=.07): return np.clip(c * (1 + rng.normal(0, k)) + rng.normal(0, k * .25, 3), 0, 1)

def bamboo_cell(seed, n):
    global rng; rng = np.random.default_rng(seed); s = Cell(); g0, g1, g2 = C(.27, .40, .11), C(.42, .55, .17), C(.60, .62, .24)
    main = [(A / 2, A - 2)]; an = rng.normal(0, .12); x, y = main[0]
    for i in range(7): x += np.sin(an) * 52; y -= np.cos(an) * 52; an += rng.normal(0, .16); main.append((x, y))
    tw = [(main, 1)]
    for i in range(1, 6):
        for sd in ((-1, 1) if rng.random() < .75 else (rng.choice([-1, 1]),)):
            x, y = main[i]; a = sd * rng.uniform(.55, 1.05); p = [(x, y)]
            for j in range(int(rng.integers(2, 5))): x += np.sin(a) * 36; y -= np.cos(a) * 36; a += rng.normal(0, .15) + sd * .05; p.append((x, y))
            tw.append((p, sd))
    for lay in range(2):
        for p, sd in tw:
            if lay == 0: s.stem(p, 3.2 if p is main else 2.2, 1.2, C(.42, .46, .16))
            for j in range(1, len(p)):
                bx, by = p[j]; ba = np.arctan2(p[j][0] - p[j - 1][0], -(p[j][1] - p[j - 1][1])); m = n if j == len(p) - 1 else max(n - 3, 1)
                for q in range(m):
                    a = ba + (q - (m - 1) / 2) * .46 + rng.normal(0, .16); c = jit(g0 + (g1 - g0) * rng.random() ** (1.2 if lay else 2.4)) * (.72 if lay == 0 else 1); tip = c * .8 + g2 * .2 if rng.random() < .85 else C(.66, .58, .30)
                    s.leaf(bx + rng.normal(0, 3), by + rng.normal(0, 3), a, rng.uniform(62, 104), rng.uniform(10, 15.5), c, tip, rng.normal(0, .12), belly=.22, fold=.13, vein=.20)
    return s
def sasa_cell():
    s = Cell()
    for i in range(24):
        x = A / 2 + rng.normal(0, 60); a = (x - A / 2) / 190 + rng.normal(0, .3); L = rng.uniform(150, 290); hx, hy = x + np.sin(a) * L * .7, A - np.cos(a) * L; s.stem([(A / 2 + (x - A / 2) * .4, A), (hx, hy)], 3, 2, C(.38, .38, .16))
        for q in range(int(rng.integers(3, 6))):
            c = jit(C(.26, .40, .13) * rng.uniform(.75, 1.15)); s.leaf(hx, hy, a + rng.normal(0, .75), rng.uniform(100, 165), rng.uniform(24, 36), c, c * 1.12, rng.normal(0, .12), belly=.35, vein=.3)
    return s
# 木の葉は「枝先の小枝の束」。五角形（根元の1点→左右の肩→上の2点。src/veg/species.js の spray と同じ形）の内側だけに描く。角やまっすぐな切り口を出さない
def roomy(x, y, m=0):
    t = (A - y) / A; h = .5 * t / .42 if t < .42 else .5 - .16 * (t - .42) / .58; return 4 + m < y < A - 1 and abs(x / A - .5) * A < h * A - m
def reach(x, y, a, m):
    d = 0
    while d < A and roomy(x + np.sin(a) * d, y - np.cos(a) * d, m): d += 6
    return d
def twig(x, y, a, L, st=14, wob=.07, turn=0):  # 折れ線の小枝 [(x,y,向き)]
    p = [(x, y, a)]
    for j in range(max(int(L / st), 1)): a += rng.normal(0, wob) + turn; x += np.sin(a) * st; y -= np.cos(a) * st; p.append((x, y, a))
    return p
def sprig(m, gap, ang, first=.14, sub=True, lean=.10):  # 主軸→脇枝→孫枝。戻り値は (点列, 太さ) の列。奥に描く順
    ax = twig(A / 2, A - 3., rng.normal(0, .05), A * .87, wob=.05, turn=rng.normal(0, lean / 34)); ax = [q for q in ax if q[1] > A * .53 or roomy(q[0], q[1], m)]; out = []; n = len(ax); sd = rng.choice([-1, 1]); k = n * first
    while k < n - 2:
        x, y, a = ax[int(k)]; f = k / n; b = a + sd * (ang + rng.normal(0, .12)) * (1.12 - .35 * f); r = reach(x, y, b, m)
        if r > 26:
            q = twig(x, y, b, r * rng.uniform(.58, 1), turn=-sd * .016); out.append((q, 2.6))
            if sub:
                s2 = rng.choice([-1, 1]); i = 2 + int(rng.integers(0, 2))
                while i < len(q) - 1: X, Y, B = q[i]; c = B + s2 * rng.uniform(.6, .95); r2 = min(reach(X, Y, c, m), 92 * (1.1 - i / len(q))); (r2 > 22) and out.append((twig(X, Y, c, r2 * rng.uniform(.6, 1), turn=-s2 * .03), 1.8)); s2 = -s2; i += int(rng.integers(2, 4))
        sd = -sd; k += gap * rng.uniform(.7, 1.3)
    rng.shuffle(out); return out + [(ax, 5)]
def sakura_cell(seed):  # 山桜：短い枝ごとに3〜5輪がかたまり、赤茶の若葉がいっしょに開く
    global rng; rng = np.random.default_rng(seed); s = Cell(); tw = sprig(14, 2.5, 1.02); bark = C(.27, .19, .17)
    def flower(fx, fy, r, k):
        if not roomy(fx, fy, r + 3): return
        ph = rng.random() * 6.3; sq = rng.uniform(.62, 1)
        for pt in range(5): an = ph + pt * 1.2566; c = jit(C(1.0, .888, .916) * k, .02); s.leaf(fx, fy, an, r * (sq if abs(np.sin(an)) < .5 else 1), r * .9, c * C(1, .86, .90), c, 0, belly=.68, fold=.03, vein=.05)
        s.disc(fx, fy, 1.7, C(.80, .42, .46))
        for pt in range(5): s.disc(fx + np.sin(ph + pt * 1.25 + .6) * 3.6, fy - np.cos(ph + pt * 1.25 + .6) * 3.6, .8, C(.94, .80, .46))
    for lay in range(2):
        for q, w in tw:
            if lay == 0: s.stem([v[:2] for v in q], w, 1.4, bark)
        for q, w in tw:
            i = 3 if w > 4 else 1
            while i < len(q):
                x, y, a = q[i]; last = i >= len(q) - 2; o = rng.choice([-1, 1]); cx, cy = x + np.cos(a) * o * rng.uniform(4, 13), y + np.sin(a) * o * rng.uniform(4, 13)
                if rng.random() < (.26 if lay else .22):
                    for _ in range(int(rng.integers(1, 3))): c = jit(C(.52, .33, .20) + C(.0, .14, .02) * rng.random()); L = rng.uniform(26, 50); b = a + rng.normal(0, .65); (roomy(cx + np.sin(b) * L, cy - np.cos(b) * L, 5)) and s.leaf(cx, cy, b, L, L * rng.uniform(.30, .38), c * .85, c * C(1.08, 1.25, 1.05), rng.normal(0, .14), belly=.45, vein=.18, teeth=6)
                if rng.random() < (.72 if lay else .60):
                    for _ in range(int(rng.integers(3, 6))): r = rng.uniform(7.6, 10.8); e = rng.random() * 6.3; d = rng.uniform(5, 19); fx, fy = cx + np.sin(e) * d, cy - np.cos(e) * d; lay == 0 and roomy(fx, fy, 10) and s.stem([(x, y), (fx, fy)], 1.2, 1, C(.50, .42, .22)); flower(fx, fy, r, .80 + .13 * lay + rng.uniform(0, .07))
                i += int(rng.integers(1, 4))
    return s
def kaede_cell():  # 楓：節ごとに2枚ずつ向かいあう。葉は平らに重なりすぎず、すき間から枝が見える
    s = Cell(); tw = sprig(16, 2.9, 1.02); bark = C(.34, .27, .16)
    def momiji(x, y, a, r, k):
        if not roomy(x, y, r * .8) or not roomy(x + np.sin(a) * r, y - np.cos(a) * r, 4): return
        c = jit(C(.36, .51, .16) * k + C(.10, -.02, 0) * rng.random() ** 2)
        for g, l in ((-2.2, .42), (2.2, .42), (-1.42, .74), (1.42, .74), (-.70, .94), (.70, .94), (0, 1.06)): s.leaf(x, y, a + g, r * l, r * .33, c * .94, c * 1.12, 0, belly=.36, fold=.07, vein=.16, teeth=3)
    for lay in range(2):
        if lay: [s.stem([v[:2] for v in q], w * .9, 1.4, bark) for q, w in tw]
        for q, w in tw:
            i = 3 if w > 4 else 1
            while i < len(q):
                x, y, a = q[i]; last = i >= len(q) - 2
                for sd in (-1, 1) + ((0,) if last else ()):
                    if rng.random() < (.30 if lay == 0 else .22): continue
                    b = a + sd * rng.uniform(.85, 1.35) + rng.normal(0, .12); d = rng.uniform(9, 22); hx, hy = x + np.sin(b) * d, y - np.cos(b) * d; lay == 0 and roomy(hx, hy, 6) and s.stem([(x, y), (hx, hy)], 1.4, 1.1, C(.52, .36, .18)); momiji(hx, hy, b + rng.normal(0, .3), rng.uniform(16, 26), rng.uniform(.66, .80) if lay == 0 else rng.uniform(.88, 1.08))
                i += int(rng.integers(2, 4))
    return s
def broad_cell():  # 欅：細い枝に小さな葉が左右たがいちがい。先ほど小さい
    s = Cell(); tw = sprig(10, 2.0, 1.02); bark = C(.31, .25, .17)
    for lay in range(2):
        if lay: [s.stem([v[:2] for v in q], w, 1.4, bark) for q, w in tw]
        for q, w in tw:
            sd = 1; i = 2.5 if w > 4 else .6; tone = rng.uniform(.84, 1.12)
            while i < len(q) - 1:
                x, y, a = q[int(i)]; x2, y2, _ = q[int(i) + 1]; f = i - int(i); x, y = x + (x2 - x) * f, y + (y2 - y) * f; e = 1 - .35 * i / len(q)
                if rng.random() < (.62 if lay == 0 else .80): c = jit(C(.34, .47, .14) * tone * (rng.uniform(.62, .76) if lay == 0 else rng.uniform(.90, 1.10))); L = rng.uniform(25, 41) * e; b = a + sd * rng.uniform(.75, 1.15) + (lay == 0) * rng.normal(0, .4); roomy(x + np.sin(b) * L, y - np.cos(b) * L, 4) and s.leaf(x, y, b, L, L * rng.uniform(.38, .47), c * .95, c * 1.14, rng.normal(0, .10), belly=.36, fold=.14, vein=.2, teeth=5)
                sd = -sd; i += rng.uniform(.62, 1.0)
            x, y, a = q[-1]; c = jit(C(.40, .54, .17) * tone); lay and roomy(x + np.sin(a) * 24, y - np.cos(a) * 24, 4) and s.leaf(x, y, a, 24, 10, c, c * 1.1, 0, teeth=4)
    return s
def sugi_cell():  # 杉：針の葉が縄のように小枝をつつむ。小枝の先ほど明るい
    s = Cell(); tw = sprig(8, 1.12, .86, first=.04, lean=.05)
    for q, w in tw:
        s.stem([v[:2] for v in q], 7 if w > 4 else 4.5, 2, C(.20, .20, .10)); n = len(q); tone = rng.uniform(.66, 1.10); big = 1.25 if w > 4 else 1
        for i in range(n - 1):
            (x0, y0, a), (x1, y1, _) = q[i], q[i + 1]; f = i / n
            for h in range(4):
                x, y = x0 + (x1 - x0) * h / 4, y0 + (y1 - y0) * h / 4
                for sd in (-1, 1): c = jit((C(.24, .37, .16) + C(.18, .19, .05) * f ** 2) * tone * (1 if sd > 0 else .84)); L = rng.uniform(13, 20) * big * (1 - .3 * f); b = a + sd * rng.uniform(.35, .75); roomy(x + np.sin(b) * L, y - np.cos(b) * L, 3) and s.leaf(x, y, b, L, 4.6, c * .8, c * 1.22, -sd * .12, belly=.3, vein=0)
            c = jit((C(.25, .38, .16) + C(.18, .19, .05) * f ** 2) * tone); roomy(x1 + np.sin(a) * 9, y1 - np.cos(a) * 9, 3) and s.leaf(x0, y0, a + rng.normal(0, .2), 13, 3.6, c, c * 1.15, 0, vein=0)
    return s
def grass_cell(seed, n, wid, tone, seedhead=False):
    global rng; rng = np.random.default_rng(seed); s = Cell()
    for i in range(n):
        x = A / 2 + rng.normal(0, 46); a = (x - A / 2) / 240 + rng.normal(0, .22); L = rng.uniform(170, 455) * (1 - abs(a) * .28); dep = i / n; c = jit(tone * (.55 + .5 * dep)); t = c * 1.25 + (C(.24, .16, .04) if rng.random() < .25 else 0)
        s.leaf(x, A + 4, a, L, rng.uniform(*wid), c * .7, np.clip(t, 0, 1), np.sign(a + 1e-3) * rng.uniform(0, .32), belly=.18, fold=.12, vein=.12)
        if seedhead and i % 5 == 0:
            hx, hy = x + np.sin(a) * L * .95, A - np.cos(a) * L * .95; s.stem([(x, A), (hx, hy)], 2.4, 1.6, C(.50, .52, .24))
            for q in range(14): f = q / 14; s.leaf(hx - np.sin(a) * f * 80, hy + np.cos(a) * f * 80, a + rng.normal(0, .5), 15, 5, C(.66, .60, .36), C(.76, .68, .44), 0, vein=0)
    return s
def fern_cell():
    s = Cell()
    for i in range(9):
        o = (i - 4) + rng.normal(0, .2); a = o * .24; L = rng.uniform(330, 440); x, y = A / 2 + o * 5, A - 2.; p = [(x, y)]; N = 24
        for j in range(N):
            x += np.sin(a) * L / N; y -= np.cos(a) * L / N; a += o * .021; p.append((x, y)); f = j / N; w = 74 * np.sin(np.pi * min(f * 1.05 + .12, 1)) ** .8
            if f < .1: continue
            for sd in (-1, 1): c = jit(C(.24, .40, .10) * rng.uniform(.8, 1.15)); s.leaf(x, y, a + sd * 1.15, w, 14.5 * (1 - f * .5), c, c * 1.15, sd * -.08, belly=.2, vein=.15, teeth=6)
        s.stem(p, 4, 1.5, C(.40, .38, .16))
    return s
def flower_cell(kind):
    s = Cell(); n = {'renge': 13, 'nano': 9, 'tanpopo': 15, 'sumire': 17}[kind]
    if kind != 'nano':
        for i in range(44):
            x = A / 2 + rng.normal(0, 92); L = rng.uniform(60, 165); c = jit(C(.27, .43, .12) * rng.uniform(.7, 1.1)); s.leaf(x, A + 3, rng.normal(0, .7), L, 22 if kind != 'tanpopo' else 28, c, c * 1.1, rng.normal(0, .2), belly=.6, teeth=0 if kind == 'sumire' else 4, vein=.2)
    order = sorted(range(n), key=lambda i: -((i * 7) % n))
    for i in order:
        a = rng.normal(0, .30); L = (rng.uniform(170, 330) if kind != 'nano' else rng.uniform(300, 440)); x = A / 2 + rng.normal(0, 70 if kind != 'nano' else 40); hx, hy = x + np.sin(a) * L, A - np.cos(a) * L
        s.stem([(x, A), ((x + hx) / 2 + rng.normal(0, 6), (A + hy) / 2), (hx, hy)], 4, 2.6, C(.36, .48, .18))
        if kind == 'renge':
            for lay in range(2):
                for q in range(11): an = (q - 5) * .30 + rng.normal(0, .08); c = jit(C(.80, .33, .60) * (.82 + .2 * lay), .04); s.leaf(hx, hy + 5, an, rng.uniform(30, 40) * (1 - .22 * lay), 14, C(.95, .82, .90), c, 0, belly=.62, vein=.05)
        if kind == 'nano':
            for q in range(5): f = .15 + q * .15; c = jit(C(.30, .47, .18)); s.leaf(x + np.sin(a) * L * f, A - np.cos(a) * L * f, a + rng.choice([-1, 1]) * rng.uniform(.6, 1), rng.uniform(55, 95), 24, c, c * 1.1, 0, teeth=4)
            for q in range(30):
                r = rng.random() ** .5; t = rng.random() * 6.3; fx, fy = hx + np.cos(t) * r * 38, hy + np.sin(t) * r * 34 - 4; k = .82 + .2 * (1 - (fy - hy + 40) / 80)
                for pt in range(4): c = jit(C(.99, .84, .10) * k, .03); s.leaf(fx, fy, pt * 1.57 + t, 11, 10, c * C(1, .9, .7), c, 0, belly=.62, fold=.04, vein=0)
        if kind == 'tanpopo':
            for lay in range(3):
                for q in range(20): c = jit(C(.99, .80 + .05 * lay, .08), .04); s.leaf(hx, hy, q * .314 + lay * .15, (30 - lay * 7) * (.75 + .25 * abs(np.sin(q * .314))), 7, c * .9, c, 0, belly=.6, vein=0)
        if kind == 'sumire':
            for an, l in ((-.5, 25), (.5, 25), (-1.6, 23), (1.6, 23), (3.14, 29)): c = jit(C(.46, .27, .74), .05); s.leaf(hx, hy, an, l, 20, C(.88, .82, .95), c, 0, belly=.64, vein=.08)
            s.disc(hx, hy, 3, C(.97, .82, .3))
    return s

def boxb(t, r):
    for ax in (0, 1):
        c = np.cumsum(np.pad(t, [(r + 1, r) if k == ax else (0, 0) for k in (0, 1)]), ax); n = t.shape[ax]
        t = (np.take(c, np.arange(n) + 2 * r + 1, ax) - np.take(c, np.arange(n), ax)) / (2 * r + 1)
    return t
def one(i):  # セルごとに独立した乱数なので並列に描ける
    global rng; rng = np.random.default_rng(700 + i)
    return [lambda: bamboo_cell(1, 5), lambda: bamboo_cell(2, 6), lambda: bamboo_cell(5, 4), sasa_cell, lambda: sakura_cell(3), lambda: sakura_cell(8), kaede_cell, broad_cell, sugi_cell,
            lambda: grass_cell(4, 64, (9, 16), C(.33, .47, .13)), lambda: grass_cell(6, 52, (6, 11), C(.40, .49, .17), True), fern_cell,
            lambda: flower_cell('renge'), lambda: flower_cell('nano'), lambda: flower_cell('tanpopo'), lambda: flower_cell('sumire')][i]()
def veg():
    from multiprocessing import Pool
    with Pool(4) as p: cells = p.map(one, range(16), 1)
    rgb = np.zeros((A * 4, A * 4, 3)); al = np.zeros((A * 4, A * 4))
    for i, s in enumerate(cells):
        c, a = s.c.copy(), s.a.copy(); a[:3], a[-1:], a[:, :3], a[:, -3:] = 0, 0, 0, 0; m = a > .04; w = m.astype(float); cc = c * w[..., None]
        for r in (2, 4, 8, 16, 32, 64):  # 縁の色を外へ広げ、縮小時の白縁を防ぐ
            f = lambda t: boxb(t, r)
            W = f(w); B = np.dstack([f(cc[..., k]) for k in range(3)]) / np.maximum(W, 1e-5)[..., None]; q = (~m) & (W > 1e-3); c[q] = B[q]; m |= q; w = m.astype(float); cc = c * w[..., None]
        y, x = (i // 4) * A, (i % 4) * A; rgb[y:y + A, x:x + A] = c; al[y:y + A, x:x + A] = a
    Image.fromarray((np.clip(rgb, 0, 1) * 255).astype('u1')).save(f'{OUT}/tex/veg_rgb.webp', quality=88, method=5); Image.fromarray((al * 255).astype('u1')).save(f'{OUT}/tex/veg_a.png', optimize=True)
    bg = np.array([.55, .62, .68]); Image.fromarray(((bg + (rgb - bg) * al[..., None]) * 255).astype('u1')).save(__import__('os').path.join(__import__('tempfile').gettempdir(), 'p03_veg.jpg'), quality=90)
for k, f in (('terrain', terrain), ('props', props), ('veg', veg)):
    if what in ('all', k): f()

# 森の質感：苔・落ち葉の道・樹皮・白い樹皮・岩（くり返し模様）と、葉のアトラス。すべて手続きで描く
import numpy as np, cairo, math, sys, os
from PIL import Image
from scipy import ndimage as ndi
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(__file__)); from ok import srgb, enc
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets'); os.makedirs(OUT, exist_ok=True)

def tnoise(n, f, rng, o=5, ax=1.0, gain=.5):
    """くり返す値ノイズ。f: 1枚あたりの山の数、ax: 縦の細かさの比"""
    s = np.zeros((n, n)); a = 1; t = 0
    for _ in range(o):
        fx, fy = max(1, int(round(f))), max(1, int(round(f * ax))); g = rng.random((fy, fx)); g = np.pad(g, ((2, 3), (2, 3)), 'wrap')
        y = np.linspace(0, fy, n, endpoint=False) + 2; x = np.linspace(0, fx, n, endpoint=False) + 2
        s += a * ndi.map_coordinates(g, np.meshgrid(y, x, indexing='ij'), order=3, mode='nearest'); t += a; a *= gain; f *= 2
    return s / t
def normal(h, k): gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k; l = np.sqrt(gx * gx + gy * gy + 1); return np.stack([-gx / l * .5 + .5, -gy / l * .5 + .5], -1)
def ao(h, r, k): b = ndi.gaussian_filter(h, r, mode='wrap'); return np.clip(1 - np.maximum(0, b - h) * k, .25, 1)
def save_tile(name, rgb, h, nk, aor=8, aok=2.2, q=86, size=512):
    """_a: 色（影を少し焼き込む）、_n: 法線xy・高さ"""
    h = (h - h.min()) / (h.max() - h.min()); A = ao(h, aor, aok); n = normal(h, nk)
    c = np.clip(rgb * (.55 + .45 * A[..., None]), 0, 1)
    Image.fromarray((c * 255 + .5).astype('u1')).resize((size, size), Image.LANCZOS).save(f'{OUT}/{name}_a.webp', quality=q, method=6)
    Image.fromarray((np.dstack([n, h]) * 255 + .5).astype('u1')).resize((size, size), Image.LANCZOS).save(f'{OUT}/{name}_n.webp', quality=q, method=6)
class Cv:
    def __init__(s, n, m=None, bg=None):
        s.n = n; s.m = m or n; s.sf = cairo.ImageSurface(cairo.FORMAT_ARGB32, n, s.m); s.c = cairo.Context(s.sf)
        if bg is not None: s.c.set_source_rgb(*bg); s.c.paint()
    def arr(s): s.sf.flush(); a = np.ndarray((s.m, s.n, 4), 'u1', s.sf.get_data()).astype(float)[:, :, [2, 1, 0, 3]] / 255; return a
def wrap9(x, y, r, n):
    for dx in (-n, 0, n):
        for dy in (-n, 0, n):
            if -r < x + dx < n + r and -r < y + dy < n + r: yield x + dx, y + dy

def moss():
    N = 1024; rng = np.random.default_rng(3); cv = Cv(N, bg=srgb(.23, .045, 150)); hv = Cv(N, bg=(.0, .0, .0)); base = tnoise(N, 5, rng, 4); layers = 7
    for L in range(layers):
        z = L / (layers - 1)
        for _ in range(int(5200 - z * 1500)):
            x, y = rng.random(2) * N; b = base[int(y) % N, int(x) % N]
            if z > .35 and rng.random() > b * 1.9 - .25 + (1 - z) * .55: continue
            a = rng.random() * 6.283; ln = (7 + rng.random() * 11) * (1.1 - z * .35); w = 1.5 + rng.random() * 1.9; hue = 128 + rng.normal() * 9 - z * 12; col = srgb(.27 + z * .33 + rng.normal() * .025 + (b - .5) * .12, .06 + z * .045, hue)
            cx, cy = rng.normal(size=2) * ln * .25
            for X, Y in wrap9(x, y, 30, N):
                for c, k in ((cv.c, col), (hv.c, (.15 + z * .7,) * 3)):
                    c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_width(w); c.set_source_rgba(*k, .92); c.move_to(X, Y); c.curve_to(X + cx, Y + cy, X + math.cos(a) * ln * .6, Y + math.sin(a) * ln * .6, X + math.cos(a) * ln, Y + math.sin(a) * ln); c.stroke()
    rgb = cv.arr()[..., :3]; h = ndi.gaussian_filter(hv.arr()[..., 0], .8, mode='wrap') * .55 + base * .75; save_tile('moss', rgb, h, 7, 7, 2.4)

def leafpath(c, L, W, kind=0):
    """先のとがった葉。根元が原点、+x 向き"""
    c.move_to(0, 0)
    if kind == 0: c.curve_to(L * .25, -W * .75, L * .7, -W * .6, L, 0); c.curve_to(L * .7, W * .6, L * .25, W * .75, 0, 0)
    else: c.curve_to(L * .12, -W * .95, L * .62, -W * .85, L, 0); c.curve_to(L * .62, W * .85, L * .12, W * .95, 0, 0)
    c.close_path()
def leaf(c, x, y, a, L, W, col, col2, vein, kind=0, al=1, shade=0):
    c.save(); c.translate(x, y); c.rotate(a)
    if shade: c.save(); c.translate(shade * .5, shade); leafpath(c, L * 1.02, W * 1.04, kind); c.set_source_rgba(.05, .07, .07, .3); c.fill(); c.restore()
    leafpath(c, L, W, kind); g = cairo.LinearGradient(0, -W * .5, 0, W * .5); g.add_color_stop_rgba(0, *col2, al); g.add_color_stop_rgba(.49, *col, al); g.add_color_stop_rgba(.51, *(np.array(col) * .86), al); g.add_color_stop_rgba(1, *(np.array(col2) * .92), al); c.set_source(g); c.fill_preserve(); c.clip()
    c.set_source_rgba(*vein, .55); c.set_line_width(max(.7, W * .05)); c.move_to(0, 0); c.line_to(L * .96, 0); c.stroke(); c.set_line_width(max(.5, W * .025)); c.set_source_rgba(*vein, .33)
    for i in range(1, 6): t = i / 6.5; c.move_to(L * t, 0); c.curve_to(L * (t + .08), -W * .2, L * (t + .16), -W * .32, L * (t + .22), -W * .5); c.move_to(L * t, 0); c.curve_to(L * (t + .08), W * .2, L * (t + .16), W * .32, L * (t + .22), W * .5)
    c.stroke(); c.restore()

def litter():
    N = 1024; rng = np.random.default_rng(8); n1 = tnoise(N, 6, rng, 6); n2 = tnoise(N, 40, rng, 3); L = .345 + (n1 - .5) * .22 + (n2 - .5) * .13; soil = srgb(L, .038 + .01 * n1, 62 + 14 * n2)
    sf = np.dstack([soil[..., 2], soil[..., 1], soil[..., 0], np.ones((N, N))]); b = (sf * 255).astype('u1').copy(); surf = cairo.ImageSurface.create_for_data(b, cairo.FORMAT_ARGB32, N, N); c = cairo.Context(surf); hv = Cv(N, bg=(.3, .3, .3)); hc = hv.c
    for _ in range(520):  # 小石
        x, y = rng.random(2) * N; r = 2.5 + rng.random() ** 3 * 13; l = .42 + rng.random() * .16; e = .65 + rng.random() * .35; a = rng.random() * 3.14
        for X, Y in wrap9(x, y, 30, N):
            c.save(); c.translate(X, Y); c.rotate(a); c.scale(1, e); c.arc(1, 2.5, r * 1.12, 0, 6.3); c.set_source_rgba(.06, .06, .07, .45); c.fill(); g = cairo.RadialGradient(-r * .3, -r * .35, 0, 0, 0, r); g.add_color_stop_rgb(0, *srgb(l + .08, .018, 80)); g.add_color_stop_rgb(1, *srgb(l - .1, .02, 60)); c.arc(0, 0, r, 0, 6.3); c.set_source(g); c.fill(); c.restore()
            hc.save(); hc.translate(X, Y); hc.rotate(a); hc.scale(1, e); g = cairo.RadialGradient(0, 0, 0, 0, 0, r); g.add_color_stop_rgb(0, .8, .8, .8); g.add_color_stop_rgb(1, .35, .35, .35); hc.set_source(g); hc.arc(0, 0, r, 0, 6.3); hc.fill(); hc.restore()
    for i in range(430):  # 落ち葉。古い物ほど暗く、下に
        z = i / 430; x, y = rng.random(2) * N; a = rng.random() * 6.283; ln = 26 + rng.random() * 34; w = ln * (.38 + rng.random() * .22); hue = rng.choice([44, 58, 72, 88, 108], p=[.26, .3, .22, .14, .08]) + rng.normal() * 5; l = .33 + z * .2 + rng.normal() * .035; ch = .05 + z * .04; k = int(rng.random() < .5)
        for X, Y in wrap9(x, y, 70, N): leaf(c, X, Y, a, ln, w, srgb(l, ch, hue), srgb(l + .07, ch, hue + 6), srgb(l - .13, ch * .8, hue - 8), k, .97, 3); hc.save(); hc.translate(X, Y); hc.rotate(a); leafpath(hc, ln, w, k); hc.set_source_rgb(*(.42 + z * .4,) * 3); hc.fill(); hc.set_line_width(1.4); hc.set_source_rgb(*(.3 + z * .3,) * 3); hc.move_to(0, 0); hc.line_to(ln, 0); hc.stroke(); hc.restore()
    for _ in range(70):  # 小枝
        x, y = rng.random(2) * N; a = rng.random() * 6.283; ln = 30 + rng.random() * 60; bx, by = rng.normal(size=2) * 9
        for X, Y in wrap9(x, y, 100, N):
            for ctx, k, w, o in ((c, (.07, .06, .07), 4, 2.5), (c, srgb(.36, .03, 58), 3, 0), (hc, (.85,) * 3, 3, 0)): ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_line_width(w); ctx.set_source_rgba(*k, .5 if o else 1); ctx.move_to(X, Y + o); ctx.curve_to(X + math.cos(a) * ln * .3 + bx, Y + math.sin(a) * ln * .3 + by + o, X + math.cos(a) * ln * .6 - by, Y + math.sin(a) * ln * .6 + bx + o, X + math.cos(a) * ln, Y + math.sin(a) * ln + o); ctx.stroke()
    surf.flush(); rgb = b.astype(float)[..., [2, 1, 0]] / 255; h = ndi.gaussian_filter(hv.arr()[..., 0], 1.1, mode='wrap') * .7 + n1 * .35 + n2 * .12; save_tile('litter', rgb, h, 5, 6, 2.2)

def warp(img, dx, dy): n = img.shape[0]; y, x = np.mgrid[0:n, 0:n].astype(float); return ndi.map_coordinates(img, [(y + dy) % n, (x + dx) % n], order=1, mode='wrap')
def worley(n, fx, fy, rng):
    y, x = np.mgrid[0:n, 0:n]; u = x / n * fx; v = y / n * fy; iu = np.floor(u).astype(int); iv = np.floor(v).astype(int); px = rng.random((fy, fx)); py = rng.random((fy, fx)); d1 = np.full((n, n), 9.); d2 = d1.copy(); idn = np.zeros((n, n)); r = rng.random((fy, fx))
    for j in (-1, 0, 1):
        for i in (-1, 0, 1): cu = (iu + i) % fx; cv = (iv + j) % fy; d = np.hypot(iu + i + px[cv, cu] - u, iv + j + py[cv, cu] - v); m = d < d1; d2 = np.where(m, d1, np.minimum(d2, d)); idn = np.where(m, r[cv, cu], idn); d1 = np.where(m, d, d1)
    return d1, d2, idn
def bark():
    N = 1024; rng = np.random.default_rng(21); w1 = (tnoise(N, 4, rng, 4) - .5) * 150; w2 = (tnoise(N, 7, rng, 4) - .5) * 90; d1, d2, idn = worley(N, 11, 4, rng); crack = warp(np.clip((d2 - d1) * 2.4, 0, 1), w1, w2); idn = warp(idn, w1, w2)
    d1, d2, _ = worley(N, 30, 9, rng); fine = warp(np.clip((d2 - d1) * 2.2, 0, 1), w1 * .6, w2 * .6); grain = tnoise(N, 70, rng, 3, .12); big = tnoise(N, 3, rng, 4)
    h = crack ** .7 * .62 + fine ** .8 * .2 + grain * .22 + idn * .12; L = .2 + h * .27 + (idn - .5) * .05 + (grain - .5) * .1; rgb = srgb(L, .026 + .016 * idn, 58 + 22 * big + 8 * idn)
    lich = np.clip((tnoise(N, 9, rng, 5) - .6) * 7, 0, 1) * np.clip(h * 1.6 - .35, 0, 1); rgb = rgb * (1 - lich[..., None] * .55) + srgb(.55 + .1 * fine, .045, 128) * lich[..., None] * .55; save_tile('bark', rgb, h, 9, 9, 2.0)
def birch():
    N = 1024; rng = np.random.default_rng(5); g = tnoise(N, 5, rng, 5, 3); grain = tnoise(N, 14, rng, 4, 9); L = .74 + (g - .5) * .16 + (grain - .5) * .13; rgb = srgb(L, .018 + .01 * g, 82 + 30 * (g - .5)); h = .6 + (grain - .5) * .25; cv = Cv(N); c = cv.c
    for _ in range(260):
        x, y = rng.random(2) * N; w = 14 + rng.random() ** 2 * 120; t = 1.2 + rng.random() * 4.2
        for X, Y in wrap9(x, y, 160, N): c.save(); c.translate(X, Y); c.scale(w / 2, t); c.arc(0, 0, 1, 0, 6.3); c.restore(); c.set_source_rgba(0, 0, 0, .55 + rng.random() * .4); c.fill()
    for _ in range(9):
        x, y = rng.random(2) * N; s = 26 + rng.random() * 30
        for X, Y in wrap9(x, y, 120, N):
            for k in range(7): c.save(); c.translate(X, Y + (k - 3) * s * .13); c.scale(s * (1.25 - abs(k - 3) * .27), s * .1); c.arc(0, 0, 1, 0, 6.3); c.restore(); c.set_source_rgba(0, 0, 0, .5); c.fill()
    m = warp(cv.arr()[..., 3], (tnoise(N, 30, rng, 2) - .5) * 14, (tnoise(N, 24, rng, 3) - .5) * 16); peel = np.clip((tnoise(N, 5, rng, 4, 2.5) - .6) * 6, 0, 1); rgb = rgb * (1 - peel[..., None] * .5) + srgb(.6, .05, 62) * peel[..., None] * .5; rgb = rgb * (1 - m[..., None]) + srgb(.27 + grain * .08, .018, 60) * m[..., None]; save_tile('birch', rgb, h - m * .5 - peel * .1, 4, 5, 1.4)
def rock():
    N = 1024; rng = np.random.default_rng(31); a = tnoise(N, 4, rng, 7); w1 = (tnoise(N, 5, rng, 4) - .5) * 120; d1, d2, idn = worley(N, 6, 6, rng); cr = warp(np.clip((d2 - d1) * 5, 0, 1), w1, np.roll(w1, 300, 0)); idn = warp(idn, w1, np.roll(w1, 300, 0)); g = tnoise(N, 60, rng, 3); h = a * .8 + cr * .13 + idn * .12 + g * .13; L = .36 + (a - .5) * .3 + (idn - .5) * .07 + (g - .5) * .12 - (1 - cr) * .08; save_tile('rock', srgb(L, .017 + .012 * idn, 85 + 90 * (a - .5)), h, 8, 8, 1.8)

# ---- 葉のアトラス（2048x2048、4x4 の区画、各 512） ----
CELLS = ['branchA', 'branchB', 'branchC', 'fern', 'grassA', 'grassB', 'clover', 'ivy', 'needle', 'sprig', 'reed', 'fernB', 'litterA', 'mossball', 'lily', 'flowerleaf']
def cell(name):
    S = 1024; cv = Cv(S); c = cv.c; rng = np.random.default_rng(abs(hash(name)) % 1 + sum(map(ord, name)) * 7)
    def twig(x0, y0, x1, y1, w, col=srgb(.33, .03, 60)): c.set_source_rgb(*col); c.set_line_width(w); c.set_line_cap(cairo.LINE_CAP_ROUND); c.move_to(x0, y0); c.curve_to(x0 + (x1 - x0) * .3 + (y1 - y0) * .06, y0 + (y1 - y0) * .3 - (x1 - x0) * .06, x0 + (x1 - x0) * .7 + (y1 - y0) * .05, y0 + (y1 - y0) * .7, x1, y1); c.stroke()
    if name in ('branchA', 'branchB', 'branchC', 'sprig'):
        hue, kind, asp, ln0 = {'branchA': (128, 1, .55, 128), 'branchB': (118, 0, .5, 104), 'branchC': (134, 1, .72, 104), 'sprig': (124, 1, .6, 150)}[name]; items = []; n = {'branchA': 11, 'branchB': 15, 'branchC': 15, 'sprig': 6}[name]
        for i in range(n):
            t = i / n; a = -math.pi / 2 + (rng.normal() * .1) + (1 if i % 2 else -1) * (1.15 - t * .75); L = S * (.46 - .26 * t) * (.85 + rng.random() * .2); bx, by = S * .5 + math.sin(t * 2.2) * 26, S * (.96 - .74 * t); ex, ey = bx + math.cos(a) * L, by + math.sin(a) * L; twig(bx, by, ex, ey, 6 - 3 * t); m = 6 if name != 'sprig' else 3
            for k in range(m + 1): u = (k + .7) / (m + .7); s = 1 if k % 2 else -1; items.append((bx + (ex - bx) * u, by + (ey - by) * u, a + (s * (.95 + rng.normal() * .2) if k < m else rng.normal() * .15), ln0 * (.72 + rng.random() * .45), rng.random()))
        twig(S * .5, S * .99, S * .53, S * .2, 9); items += [(S * .53, S * .2, -math.pi / 2 + rng.normal() * .4, ln0, .9) for _ in range(3)]; items.sort(key=lambda q: q[4])
        for x, y, a, L, z in items:
            if x < 40 or x > S - 40: continue
            l = .34 + z * .25 + rng.normal() * .02; ch = .075 + z * .035; h = hue + rng.normal() * 7 - z * 8; ex, ey = x + math.cos(a) * L, y + math.sin(a) * L; f = min(1, (S - 14 - max(ex, 0)) / 60 + 1, (ex - 14) / 60 + 1, (ey - 10) / 60 + 1); leaf(c, x, y, a, L * max(.4, min(1, f)), L * asp, srgb(l, ch, h), srgb(l + .055, ch, h - 4), srgb(l + .14, ch * .7, h - 14), kind, 1, 5)
    elif name in ('fern', 'fernB'):
        n = 20 if name == 'fern' else 17; hue = 130 if name == 'fern' else 122; px = lambda t: S * .5 + math.sin(t * 1.6) * 22
        for i in range(n, -1, -1):
            t = i / n; y = S * (.985 - .95 * t); W = S * (.36 if name == 'fern' else .42) * min(1, t * 5 + .45) * (1 - t) ** .8 + 8
            for s in (-1, 1):
                a = -math.pi / 2 + s * (1.2 - t * .45); q = 11 if name == 'fern' else 0; ex, ey = px(t) + math.cos(a) * W, y + math.sin(a) * W; l = .36 + t * .17 + rng.normal() * .02; twig(px(t), y, ex, ey, 2.4, srgb(l - .04, .07, hue - 6))
                if q:
                    for k in range(q, 0, -1):
                        u = k / (q + .2); lw = (W * .062 + 7) * (1.12 - u * .8) + 3
                        for v in (-1, 1): leaf(c, px(t) + math.cos(a) * W * u, y + math.sin(a) * W * u, a + v * 1.05, lw * 1.5, lw * .85, srgb(l + u * .05, .092, hue + rng.normal() * 4), srgb(l + .05 + u * .05, .092, hue - 6), srgb(l + .1, .07, hue - 12), 1)
                else: leaf(c, px(t), y, a, W, S * .062, srgb(l, .09, hue), srgb(l + .05, .09, hue - 5), srgb(l + .13, .06, hue - 12), 0)
        c.set_source_rgb(*srgb(.47, .07, 108)); c.set_line_width(7); c.move_to(S * .5, S); [c.line_to(px(t), S * (.985 - .95 * t)) for t in np.linspace(0, 1, 20)]; c.stroke()
    elif name in ('grassA', 'grassB', 'reed'):
        n = {'grassA': 74, 'grassB': 46, 'reed': 26}[name]; bl = []
        for i in range(n): z = rng.random(); x = S * (.5 + max(-2, min(2, rng.normal())) * (.12 if name != 'reed' else .09)); bl.append((z, x, S * (.38 + rng.random() * .56) * (1 if name != 'grassB' else .8), rng.normal() * (.3 if name == 'grassA' else .42 if name == 'grassB' else .16), (15 if name == 'grassA' else 25 if name == 'grassB' else 24) * (.7 + rng.random() * .5)))
        for z, x, H, b, w in sorted(bl):
            tx = min(S - 12, max(12, x + b * H * 1.05)); ty = S - H; l = .34 + z * .22; h = 126 - z * 14 + rng.normal() * 5; g = cairo.LinearGradient(0, S, 0, ty); g.add_color_stop_rgb(0, *srgb(l - .13, .06, h + 8)); g.add_color_stop_rgb(.6, *srgb(l, .095, h)); g.add_color_stop_rgb(1, *srgb(l + .1, .1, h - 10)); mx = x + b * H * .22
            c.move_to(x - w / 2, S); c.curve_to(mx - w / 2, S - H * .5, mx - w * .3 + b * H * .2, S - H * .8, tx, ty); c.curve_to(mx + w * .3 + b * H * .2, S - H * .78, mx + w / 2, S - H * .5, x + w / 2, S); c.set_source(g); c.fill(); c.set_line_width(1.6); c.set_source_rgba(*srgb(l + .13, .08, h - 8), .45); c.move_to(x, S); c.curve_to(mx, S - H * .5, mx + b * H * .2, S - H * .8, tx, ty); c.stroke()
    elif name in ('clover', 'flowerleaf'):
        for z in np.linspace(0, 1, 34 if name == 'clover' else 15):
            r = S * (.055 + rng.random() * .035) * (1 if name == 'clover' else 1.9); a = rng.random() * 6.28; d = rng.random() ** .6 * (S * .4 - r * .6); x, y = S * .5 + math.cos(a) * d, S * .5 + math.sin(a) * d; l = .36 + z * .2; h = 134 + rng.normal() * 6; b = rng.random() * 6.28
            if name == 'clover':
                for k in range(3): leaf(c, x, y, b + k * 2.094, r * 1.5, r * 1.55, srgb(l, .09, h), srgb(l + .06, .09, h - 5), srgb(l + .17, .05, h - 8), 1, 1, 4)
            else: leaf(c, S * .5, S * .5, a, S * .42 * (.75 + .3 * z), S * .17, srgb(l, .085, h), srgb(l + .06, .085, h - 6), srgb(l + .13, .06, h - 10), 1, 1, 6)
    elif name == 'ivy':
        for v in range(6):
            x = S * (.1 + .16 * v) + rng.normal() * 20; pts = []; y = 0; H = S * (.55 + rng.random() * .42)
            while y < H: pts.append((x, y)); y += 34; x += rng.normal() * 12; x = min(S - 90, max(90, x))
            c.set_source_rgb(*srgb(.33, .04, 80)); c.set_line_width(5); [c.line_to(*p) for p in pts]; c.stroke()
            for i, (X, Y) in enumerate(pts): t = Y / H; r = 78 * (1.1 - t * .6) * (.8 + rng.random() * .4); l = .33 + rng.random() * .2; h = 134 + rng.normal() * 6; leaf(c, X, Y, math.pi / 2 + (1 if i % 2 else -1) * (.7 + rng.normal() * .2), r, r * .82, srgb(l, .08, h), srgb(l + .06, .08, h - 5), srgb(l + .15, .05, h - 10), 1, 1, 6)
    elif name == 'needle':
        for i in range(13):
            t = i / 13; y = S * (.97 - .9 * t)
            for s in (-1, 1):
                a = -math.pi / 2 + s * (1.25 - .45 * t); L = S * (.46 - .4 * t); ex, ey = S * .5 + math.cos(a) * L, y + math.sin(a) * L; twig(S * .5, y, ex, ey, 5)
                for k in range(int(L / 9)): u = k / (L / 9); X, Y = S * .5 + math.cos(a) * L * u, y + math.sin(a) * L * u; l = .33 + rng.random() * .2; c.set_source_rgb(*srgb(l, .07, 150 + rng.normal() * 6)); c.set_line_width(5); q = a + (1 if k % 2 else -1) * .75; ln = 46 * (1.1 - .4 * u); c.move_to(X, Y); c.line_to(X + math.cos(q) * ln, Y + math.sin(q) * ln); c.stroke()
        twig(S * .5, S, S * .5, S * .04, 10)
    elif name == 'litterA':
        for z in np.linspace(0, 1, 30): a = rng.random() * 6.28; d = rng.random() ** .6 * S * .33; hu = rng.choice([42, 55, 70, 90]); l = .38 + z * .18; L = S * (.13 + rng.random() * .07); leaf(c, S * .5 + math.cos(a) * d, S * .5 + math.sin(a) * d, rng.random() * 6.28, L, L * .55, srgb(l, .085, hu), srgb(l + .07, .085, hu + 6), srgb(l - .12, .06, hu), int(z * 9) % 2, 1, 7)
    elif name == 'mossball':
        for z in np.linspace(0, 1, 2600): a = rng.random() * 6.28; d = rng.random() ** .5 * S * .44 * (1 - z * .55); x, y = S * .5 + math.cos(a) * d, S * .5 + math.sin(a) * d - z * 40; l = .28 + z * .32; q = a + rng.normal() * .5; ln = 34 + 18 * rng.random(); c.set_source_rgb(*srgb(l, .085, 128 - z * 10 + rng.normal() * 5)); c.set_line_width(5); c.set_line_cap(cairo.LINE_CAP_ROUND); c.move_to(x, y); c.line_to(x + math.cos(q) * ln, y + math.sin(q) * ln); c.stroke()
    elif name == 'lily':
        for (x, y, r, a) in ((.5, .5, .44, .4),):
            X, Y, R = x * S, y * S, r * S; c.move_to(X, Y); c.arc(X, Y, R, a + .16, a + 6.12); c.close_path(); g = cairo.RadialGradient(X, Y, 0, X, Y, R); g.add_color_stop_rgb(0, *srgb(.56, .1, 128)); g.add_color_stop_rgb(.75, *srgb(.45, .09, 136)); g.add_color_stop_rgb(1, *srgb(.38, .06, 140)); c.set_source(g); c.fill(); c.set_source_rgba(*srgb(.68, .07, 120), .5); c.set_line_width(5)
            for k in range(15): q = a + .3 + k * .4; c.move_to(X, Y); c.line_to(X + math.cos(q) * R * .93, Y + math.sin(q) * R * .93)
            c.stroke()
    a = cv.arr(); im = a[..., :3] / np.maximum(a[..., 3:], 1e-3); m = a[..., 3] > .4  # 透明な所へ色をにじませる（縁の黒ずみ防止）
    idx = ndi.distance_transform_edt(~m, return_distances=False, return_indices=True); im = im[idx[0], idx[1]]; return np.dstack([np.clip(im, 0, 1), a[..., 3]])
def atlas():
    A = np.zeros((2048, 2048, 4)); 
    for i, n in enumerate(CELLS):
        im = Image.fromarray((cell(n) * 255 + .5).astype('u1'))
        rgb = np.asarray(im.convert('RGB').resize((512, 512), Image.BOX)); al = np.asarray(im.getchannel('A').resize((512, 512), Image.BOX)); r, c = divmod(i, 4); A[r * 512:r * 512 + 512, c * 512:c * 512 + 512] = np.dstack([rgb, al])
    B = A.astype('u1'); Image.fromarray(B).save(f'{OUT}/leaves.webp', quality=84, method=5, exact=True); bg = np.full((2048, 2048, 3), 60.); al = B[..., 3:] / 255; Image.fromarray((B[..., :3] * al + bg * (1 - al)).astype('u1')).save('/tmp/claude-0/s/495017341424/scratchpad/atlas.png')
JOBS = dict(moss=moss, litter=litter, bark=bark, birch=birch, rock=rock, atlas=atlas)
def run(n): JOBS[n](); return n
if __name__ == '__main__':
    names = sys.argv[1:] or list(JOBS)
    with ProcessPoolExecutor(4) as ex: print(list(ex.map(run, names)))

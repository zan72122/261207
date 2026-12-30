"""MapSynth の素材をゲーム用に縮め、足りない図版（色ガラス・地球儀・緑青の銅・紙・鉄）を描き足す。

  python textures.py GEN OUT
"""
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from concurrent.futures import ThreadPoolExecutor

GEN, OUT = sys.argv[1], sys.argv[2]
only = set(sys.argv[3:])
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)


def noise(w, h, cells, octv=5, seed=0, gain=.55):
    r = np.random.default_rng(seed); out = np.zeros((h, w)); a = 1.0; t = 0
    for o in range(octv):
        cx, cy = cells[0] << o, cells[1] << o; g = r.normal(size=(cy, cx)); x = np.arange(w) / w * cx; y = np.arange(h) / h * cy
        xi, yi = x.astype(int), y.astype(int); fx, fy = x - xi, y - yi; fx = fx * fx * (3 - 2 * fx); fy = (fy * fy * (3 - 2 * fy))[:, None]
        A, B = g[yi % cy][:, xi % cx], g[yi % cy][:, (xi + 1) % cx]; C, D = g[(yi + 1) % cy][:, xi % cx], g[(yi + 1) % cy][:, (xi + 1) % cx]
        out += a * ((A + (B - A) * fx) * (1 - fy) + (C + (D - C) * fx) * fy); t += a * a; a *= gain
    return out / np.sqrt(t) * .9


def normal_rough(h, rough, k):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; dy = (np.roll(h, 1, 0) - np.roll(h, -1, 0)) * k; l = np.sqrt(dx * dx + dy * dy + 1)
    return Image.fromarray((np.clip(np.stack([-dx / l * .5 + .5, -dy / l * .5 + .5, rough], -1), 0, 1) * 255 + .5).astype('u1'))


def save(im, name, q=88): im.convert('RGB').save(f'{OUT}/{name}.webp', quality=q, method=5)


# ---- MapSynth から -------------------------------------------------------------------------------
SIZE = dict(rug_a=(768, 1152), rug_b=(384, 1152), dome_night=(512, 1536), dome_gild=None, star_floor=(1024, 1024), bindings=(2048, 1024), brass=(512, 512), leather=(512, 512), linen=(512, 512), rug_c=None)
def sheet(n):
    s = SIZE.get(n, (1024, 1024))
    if s is None: return
    c = Image.open(f'{GEN}/{n}_c.png').convert('RGB'); m = Image.open(f'{GEN}/{n}_n.png').convert('RGB')
    if c.size != s: c = c.resize(s, Image.LANCZOS)
    ns = s if n in ('trim', 'panel', 'bindings') else (s[0] // 2 if max(s) > 1100 else s[0], s[1] // 2 if max(s) > 1100 else s[1])
    if m.size != ns: m = m.resize(ns, Image.LANCZOS)
    save(c, n + '_c', 86); save(m, n + '_n', 86)


# ---- 色ガラス ------------------------------------------------------------------------------------
def window(k):
    """512x1024 の窓を 3 倍で描く。4 枚で 4 つの世界（鳥・森・海・星）"""
    q = 3; W, H = 512 * q, 1024 * q; im = Image.new('RGB', (W, H), (0, 0, 0)); d = ImageDraw.Draw(im); r = np.random.default_rng(40 + k)
    lead = (12, 11, 14)
    base = [((236, 214, 160), (222, 190, 138), (240, 224, 188)), ((196, 214, 140), (160, 196, 128), (226, 226, 170)), ((150, 206, 214), (118, 180, 206), (196, 226, 220)), ((92, 104, 178), (70, 80, 150), (124, 128, 196))][k]
    rim = [((178, 44, 44), (214, 120, 40)), ((40, 112, 64), (196, 150, 40)), ((24, 88, 150), (30, 150, 150)), ((40, 40, 120), (216, 160, 50))][k]
    def jit(c, a=.10): f = 1 + r.normal() * a; return tuple(int(np.clip(v * f + r.normal() * 4, 0, 255)) for v in c)
    def poly(p, c, lw=5):
        p = [(float(x) * q, float(y) * q) for x, y in p]; d.polygon(p, fill=jit(c)); d.line(p + [p[0], p[1]], fill=lead, width=lw * q, joint='curve')
    # 菱形の地
    s = 44
    for j in range(-1, 26):
        for i in range(-1, 14):
            x, y = i * s + (j % 2) * s / 2, j * s * .86; poly([(x, y - s * .86), (x + s / 2, y), (x, y + s * .86), (x - s / 2, y)], base[r.integers(0, 3)], 3)
    # 縁の帯
    for y in range(0, 1024, 64):
        for x0 in (0, 512 - 40): poly([(x0, y), (x0 + 40, y), (x0 + 40, y + 64), (x0, y + 64)], rim[(y // 64) % 2], 5)
    for x in range(40, 472, 54): poly([(x, 984), (x + 54, 984), (x + 54, 1024), (x, 1024)], rim[(x // 54) % 2], 5)
    def ell(cx, cy, rx, ry, c, n=22, a=0, lw=5): t = np.linspace(0, 2 * np.pi, n, endpoint=False); X, Y = np.cos(t) * rx, np.sin(t) * ry; poly(np.stack([cx + X * np.cos(a) - Y * np.sin(a), cy + X * np.sin(a) + Y * np.cos(a)], 1), c, lw)
    def petals(cx, cy, r0, r1, n, c, a0=0, w=.9):
        for i in range(n):
            a = a0 + i / n * 2 * np.pi; t = np.linspace(0, 1, 9); wid = np.sin(t * np.pi) ** .7 * w * np.pi / n * (r0 + r1) / 2; R = r0 + (r1 - r0) * t; L = np.stack([cx + np.cos(a) * R - np.sin(a) * wid, cy + np.sin(a) * R + np.cos(a) * wid], 1); M = np.stack([cx + np.cos(a) * R + np.sin(a) * wid, cy + np.sin(a) * R - np.cos(a) * wid], 1)[::-1]
            poly(np.concatenate([L, M[1:-1]]), c[i % len(c)], 4)
    # 上の輪の中の花（窓の石の輪に合わせる）
    cx, cy = 256, 210; ell(cx, cy, 118, 118, rim[1]); ell(cx, cy, 100, 100, base[2]); petals(cx, cy, 18, 96, 8, [rim[0], rim[1]]); ell(cx, cy, 22, 22, (244, 206, 96), 14)
    if k == 0:    # 飛び立つ鳥
        for cx, cy, s, f in ((256, 520, 1.0, 1), (170, 740, .72, -1), (340, 840, .62, 1)):
            P = lambda pts: [(cx + x * s * f, cy + y * s) for x, y in pts]; w = (246, 240, 226)
            poly(P([(-20, 10), (-70, -40), (-150, -60), (-110, -10), (-60, 26)]), (206, 220, 232)); poly(P([(-10, 6), (-30, -70), (-86, -140), (20, -90), (46, -4)]), w); poly(P([(10, -6), (60, -90), (130, -130), (104, -50), (60, 6)]), (214, 226, 236))
            poly(P([(-60, 26), (-20, 8), (50, -6), (92, -18), (112, 2), (70, 34), (10, 48), (-40, 42)]), w); poly(P([(92, -18), (118, -30), (138, -14), (132, 4), (112, 2)]), (250, 244, 232)); poly(P([(138, -14), (164, -6), (132, 4)]), (232, 150, 40)); poly(P([(-60, 26), (-130, 44), (-150, 72), (-96, 66), (-40, 42)]), (206, 220, 232))
    elif k == 1:  # 木
        poly([(232, 984), (240, 760), (214, 640), (244, 660), (256, 560), (270, 660), (300, 636), (274, 762), (284, 984)], (120, 74, 40))
        for i in range(46):
            a, R = i * 2.4, 20 * np.sqrt(i + .5); x, y = 256 + np.cos(a) * R * 1.12, 560 + np.sin(a) * R * 1.0; aa = r.uniform(0, 6.28); t = np.linspace(0, 1, 7); wd = np.sin(t * np.pi) * 17; u = np.array([np.cos(aa), np.sin(aa)]); v = np.array([-u[1], u[0]]); L = [np.array([x, y]) + u * (tt - .5) * 62 + v * ww for tt, ww in zip(t, wd)]; M = [np.array([x, y]) + u * (tt - .5) * 62 - v * ww for tt, ww in zip(t, wd)][::-1]; poly(L + M[1:-1], [(60, 140, 60), (110, 170, 60), (34, 104, 58), (190, 180, 60)][i % 4], 4)
        for i in range(7): ell(150 + i * 36, 800 + 60 * np.sin(i * 1.7), 13, 13, (206, 60, 50), 12, lw=4)
    elif k == 2:  # 魚と波
        for j in range(5):
            y = 800 + j * 40; t = np.linspace(40, 472, 28); up = y + 16 * np.sin(t / 34 + j * 1.3); poly(np.concatenate([np.stack([t, up], 1), np.stack([t, up + 40], 1)[::-1]]), [(20, 80, 150), (36, 130, 176), (24, 104, 150), (60, 170, 190), (16, 60, 120)][j], 5)
        for cx, cy, s, f, c in ((250, 470, 1.15, 1, (232, 120, 50)), (180, 620, .8, -1, (240, 190, 70)), (340, 700, .9, 1, (220, 84, 90))):
            P = lambda pts: [(cx + x * s * f, cy + y * s) for x, y in pts]; poly(P([(-60, 0), (-110, -44), (-96, 0), (-110, 44)]), c); poly(P([(-60, 0), (-30, -30), (20, -40), (30, 0), (20, 40), (-30, 30)]), c); poly(P([(20, -40), (66, -26), (92, 0), (66, 26), (20, 40), (30, 0)]), (246, 220, 180)); poly(P([(-20, -34), (4, -66), (34, -40)]), c); ell(cx + 62 * s * f, cy - 8 * s, 6 * s, 6 * s, (24, 30, 60), 10, lw=3)
    else:         # 月と星
        t = np.linspace(-2.2, 2.2, 24); O = np.stack([256 + 118 * np.cos(t + np.pi), 620 + 118 * np.sin(t + np.pi)], 1); I = np.stack([286 + 88 * np.cos(t * .93 + np.pi), 620 + 88 * np.sin(t * .93 + np.pi)], 1)[::-1]; poly(np.concatenate([O, I]), (248, 214, 110))
        for x, y, R in ((330, 560, 40), (150, 440, 30), (370, 760, 32), (140, 830, 36), (256, 880, 24), (380, 420, 24), (318, 660, 20)):
            a = np.arange(10) * np.pi / 5 - np.pi / 2; rr = np.where(np.arange(10) % 2, R * .45, R); poly(np.stack([x + np.cos(a) * rr, y + np.sin(a) * rr], 1), (250, 226, 150), 4)
    im = im.resize((512, 1024), Image.LANCZOS); a = np.asarray(im).astype(float); n = noise(512, 1024, (6, 12), 5, k)[..., None]; a = a * (1 + .10 * n) + 3; return a
def glass():
    a = np.concatenate([window(k) for k in range(4)], 1); save(Image.fromarray(np.clip(a, 0, 255).astype('u1')), 'glass_c', 90)


# ---- 地球儀 --------------------------------------------------------------------------------------
def globe():
    W, H = 1024, 512; lon = np.linspace(0, 2 * np.pi, W, endpoint=False)[None]; lat = np.linspace(np.pi / 2, -np.pi / 2, H)[:, None]; P = np.stack([np.cos(lat) * np.sin(lon), np.sin(lat) + 0 * lon, np.cos(lat) * np.cos(lon)], -1)
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'model')); from lib import fbm3
    h = fbm3(P * 1.7 + 4, 6, 9) + .10 * np.cos(lat * 2) - .02; land = h > .03; sea = np.array([46, 92, 118.]) * (1 + .5 * np.clip(h, -.5, .1)[..., None]); g = np.array([186, 158, 96.]); m = np.array([120, 134, 72.]); f = np.clip((h - .03) * 5, 0, 1)[..., None]
    c = np.where(land[..., None], m + (g - m) * f, sea); coast = np.exp(-(np.abs(h - .03) / .010) ** 2)[..., None]; c = c * (1 - .72 * coast) + np.array([60, 40, 26.]) * .72 * coast
    ring = np.exp(-(np.abs(((h - .03) * -1) % .045 - .0225) / .003) ** 2)[..., None] * (h < .02)[..., None] * (h > -.12)[..., None]; c = c * (1 - .30 * ring)
    gl = np.minimum(np.abs((lon * 180 / np.pi) % 15 - 0), np.abs(15 - (lon * 180 / np.pi) % 15)); gt = np.minimum(np.abs((lat * 180 / np.pi) % 15), np.abs(15 - (lat * 180 / np.pi) % 15)); ln = np.maximum(np.exp(-(gl * np.cos(lat) / .22) ** 2), np.exp(-(gt / .22) ** 2))[..., None]; c = c * (1 - .28 * ln) + np.array([236, 200, 120.]) * .22 * ln
    c = c * (.86 + .14 * noise(W, H, (12, 6), 5, 3)[..., None]) + np.array([26, 16, 4.]); save(Image.fromarray(np.clip(c, 0, 255).astype('u1')), 'globe_c', 90)


# ---- 銅・紙・鉄 ----------------------------------------------------------------------------------
def copper():
    n = 512; a = noise(n, n, (3, 3), 6, 11); b = noise(n, n, (4, 1), 6, 12); f = np.clip(.62 + .34 * a + .30 * b, 0, 1)[..., None]; dk = np.array([104, 70, 50.]); vd = np.array([112, 158, 140.]); lt = np.array([164, 196, 172.]); fine = noise(n, n, (24, 24), 4, 13)[..., None]
    c = dk + (vd - dk) * np.clip(f * 1.7, 0, 1) + (lt - vd) * np.clip(f * 2.2 - 1.3, 0, 1); c *= 1 + .08 * fine; save(Image.fromarray(np.clip(c, 0, 255).astype('u1')), 'copper_c'); normal_rough(a * .5 + fine[..., 0] * .3, .50 + .32 * f[..., 0], .5).save(f'{OUT}/copper_n.webp', quality=86)
def paper():
    n = 512; g = noise(n, n, (64, 64), 3, 21); c = np.array([232, 216, 184.]) * (1 + .02 * g[..., None] + .04 * noise(n, n, (3, 3), 4, 22)[..., None])
    im = Image.fromarray(np.clip(c, 0, 255).astype('u1')); d = ImageDraw.Draw(im); r = np.random.default_rng(5)
    # 文字に見えない、頁の行のような線と小さな挿し絵
    for i in range(24):
        y = 70 + i * 17
        if 8 <= i <= 14: continue
        x = 48
        while x < 460:
            w = r.integers(8, 34); d.line([(x, y), (min(x + w, 464), y)], fill=(126, 100, 78), width=3); x += w + 7
    d.rectangle([110, 206, 402, 312], outline=(150, 110, 70), width=3)
    for i in range(30): a = i * 2.4; R = 8.5 * np.sqrt(i + .5); x, y = 256 + np.cos(a) * R * 2.0, 259 + np.sin(a) * R * .85; d.ellipse([x - 6, y - 6, x + 6, y + 6], fill=[(176, 84, 60), (92, 128, 92), (206, 158, 76), (76, 104, 142)][i % 4])
    save(im.filter(ImageFilter.GaussianBlur(.6)), 'paper_c')
def iron():
    n = 256; g = noise(n, n, (12, 12), 4, 31); c = np.array([46, 44, 50.]) * (1 + .18 * g[..., None]); save(Image.fromarray(np.clip(c, 0, 255).astype('u1')), 'iron_c')

def cap():   # きのこの傘：湿ったむらと、頂上からふちへ走る細い繊維。色は頂点色で付ける
    n = 512; a = noise(n, n, (5, 5), 5, 71); f = noise(n, n, (90, 4), 3, 72); g = noise(n, n, (40, 40), 3, 73); c = np.array([224, 220, 212.]) * (1 + .07 * a + .018 * f + .025 * g)[..., None]; save(Image.fromarray(np.clip(c, 0, 255).astype('u1')), 'cap_c'); save(normal_rough(a * .22 + f * .10 + g * .28, np.clip(.46 + .13 * a + .05 * g, .2, .9), 1.1), 'cap_n')
def fiber():   # 柄・ひだ・しだ：縦に走る繊維
    n = 512; a = noise(n, n, (4, 3), 4, 81); f = noise(n, n, (48, 2), 4, 82, .7); g = noise(n, n, (30, 30), 3, 83); c = np.array([226, 220, 208.]) * (1 + .05 * a + .045 * f + .03 * g)[..., None]; save(Image.fromarray(np.clip(c, 0, 255).astype('u1')), 'fiber_c'); save(normal_rough(f * .34 + g * .28, np.clip(.74 + .08 * a, .3, .98), 1.4), 'fiber_n')


jobs = [(n, lambda n=n: sheet(n)) for n in 'ashlar flags setts mossstone cliff boulder meadow woodland sand bark oak walnut rug_a rug_b dome_night star_floor trim panel net bindings brass leather linen'.split()] + [('glass', glass), ('globe', globe), ('copper', copper), ('paper', paper), ('iron', iron), ('cap', cap), ('fiber', fiber)]
with ThreadPoolExecutor(4) as ex: list(ex.map(lambda j: j[1](), [j for j in jobs if not only or j[0] in only]))
print(sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT)) / 1e6, 'MB')

# Procedural sky textures: assets/sky_moon.jpg (grey), sky_cloud.jpg (R cirrus veil, G altocumulus, B star dust), sky_bank.jpg (R opacity, G top-lit, B thin edge)
# usage: python tools/gen_sky.py [assets dir]
import sys, os, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'assets')
rng = np.random.default_rng(808)
def spec(shape, beta, lo=0., aniso=None, seed=0):
    """periodic noise with a power-law spectrum, zero mean, unit variance"""
    r = np.random.default_rng(seed); f = np.fft.rfftn(r.standard_normal(shape).astype(np.float32))
    k = [np.fft.fftfreq(n) * n for n in shape[:-1]] + [np.fft.rfftfreq(shape[-1]) * shape[-1]]
    a = aniso or [1] * len(shape); q = 0
    for i, ki in enumerate(k): q = q + (ki * a[i]).reshape([-1 if j == i else 1 for j in range(len(shape))]) ** 2
    q = np.sqrt(q); w = np.where(q > max(lo, .5), 1. / np.maximum(q, 1e-3) ** (beta / 2), 0)
    x = np.fft.irfftn(f * w, s=shape, axes=range(len(shape))).astype(np.float32); return (x - x.mean()) / x.std()
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def save(name, a, q):
    p = os.path.join(OUT, name); im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); im.save(p, quality=q, optimize=True, **({'subsampling': 0} if a.ndim == 3 else {})); print(name, im.size, os.path.getsize(p) // 1024, 'KB')

def moon(n=1024, out=512):
    y, x = np.mgrid[0:n, 0:n]; x = (x + .5) / n * 2 - 1; y = 1 - (y + .5) / n * 2; x *= 1.02; y *= 1.02
    r2 = x * x + y * y; z = np.sqrt(np.clip(1 - r2, 0, 1)); lim = np.sqrt(np.maximum(r2, 1)); X, Y = x / lim, y / lim
    P = np.stack([X, Y, z], -1).astype(np.float32)
    d = lambda lon, lat: np.array([np.cos(np.radians(lat)) * np.sin(np.radians(lon)), np.sin(np.radians(lat)), np.cos(np.radians(lat)) * np.cos(np.radians(lon))], np.float32)
    ang = lambda lon, lat: np.degrees(np.arccos(np.clip(P @ d(lon, lat), -1, 1)))
    # noise on the sphere, sampled from a periodic volume so that it foreshortens at the limb
    V = [spec((128,) * 3, b, s, seed=sd) for b, s, sd in ((3.6, 0, 1), (3.0, 5, 2), (2.6, 12, 3))]
    def nz(v, s, o=0): return map_coordinates(v, [(P[..., i] * s * 20 + 64 + o * (i + 1)) for i in range(3)], order=1, mode='wrap')
    big, mid, fin = nz(V[0], 2.2), nz(V[1], 2.6, 7), nz(V[2], 3., 13); fin2 = nz(V[2], 9., 31)
    maria = [(-15.6, 33, 18.5, 1), (17.5, 27.5, 11.5, 1), (30, 9, 13.5, 1.05), (59, 17, 7.6, 1.1), (51.5, -6, 10, .9), (35, -15.5, 5.6, .9), (-16.6, -20.5, 11, .85), (-38.6, -24.4, 6.8, 1), (-23, -10, 7, .9),
             (-30, 6, 8, .75), (-50, 25, 15, .95), (-55, 5, 14, 1), (-46, 40, 9, .8), (-45, -8, 9, .85), (3.6, 13, 4.2, .75), (-50, 56, 6, .7), (-30, 58, 5.5, .7), (-12, 59, 5, .65), (6, 57, 5, .65), (22, 56, 5, .6), (36, 53, 4, .55),
             (1.7, 1.5, 4.5, .6), (-9, 11, 4.5, .7), (81, 57, 4, .8), (87, -1, 6, .7), (85, 13, 5, .7), (-68, -5, 3, 1.1), (-9.4, 51.6, 1.8, 1.15), (25, -2, 7, .8), (43, 3, 7, .9)]
    m = np.zeros((n, n), np.float32)
    for lon, lat, r, w in maria:
        a = ang(lon, lat) + big * 1.9 + mid * .9 + fin * .3; k_ = w * (1 - ss(r * .74, r * 1.22, a)); m = np.sqrt(m * m + k_ * k_ * (1 - .35 * m))
    m = np.clip(m, 0, 1.12)
    alb = .74 + .030 * mid + .030 * fin + .014 * fin2                 # highlands
    alb = alb * (1 - m) + m * (.335 + .030 * big + .022 * mid + .022 * fin)
    # ray craters
    def rays(lon, lat, r, length, amp, k, seed):
        nonlocal alb
        c = d(lon, lat); a = ang(lon, lat); u = np.cross(c, [0, 1, 0]); u /= np.linalg.norm(u); v = np.cross(u, c); th = np.arctan2(P @ v, P @ u)
        q = np.random.default_rng(seed); s = np.zeros_like(alb)
        for _ in range(k):
            t0 = q.uniform(-np.pi, np.pi); L = length * q.uniform(.35, 1.); wd = q.uniform(.35, 1.2); off = (np.angle(np.exp(1j * (th - t0)))) ; across = np.abs(np.sin(off)) * a; s = np.maximum(s, np.where(np.cos(off) > 0, np.exp(-(across / (wd * (1 + a * .02))) ** 2) * np.clip(1 - a / L, 0, 1) ** .8, 0))
        s = s * np.clip(.75 + .35 * fin + .2 * mid, .1, 1.4)
        alb = alb + amp * s * (1 - .15 * m) + amp * 1.0 * np.exp(-(a / (r * 2.6)) ** 2) ; alb = alb - .10 * np.exp(-((a - r * 1.75) / (r * .45)) ** 2) * (r > 1) + .10 * np.exp(-(a / (r * .9)) ** 2)
    rays(-11.2, -43.3, 1.6, 75, .27, 24, 1); rays(-20, 9.6, 1.7, 17, .27, 22, 2); rays(-38, 8.1, .8, 11, .28, 16, 3); rays(-47.5, 23.7, .9, 9, .36, 12, 4); rays(61, -8.9, 1.9, 9, .16, 10, 5); rays(46.8, 16, .8, 10, .22, 9, 6)
    rays(54, -32.5, 1.2, 14, .17, 14, 7); rays(16, 16.3, .6, 5, .2, 8, 8); rays(-65, -24.5, .8, 10, .17, 10, 9); rays(33, -45, .9, 9, .1, 9, 10); rays(5, -67, 1.2, 10, .1, 8, 11); rays(43, 50, .8, 8, .12, 8, 12)
    # small craters: bright rim, slightly darker floor (denser in the southern highlands)
    q = np.random.default_rng(5)
    for _ in range(420):
        lon, lat = q.uniform(-85, 85), np.degrees(np.arcsin(q.uniform(-.98, .98)));
        if q.random() > (.95 if lat < 5 else .4): continue
        r = .5 + 1.9 * q.random() ** 3; a = ang(lon, lat); s = q.uniform(.03, .085); alb += s * np.exp(-((a - r) / (r * .24)) ** 2) - s * .8 * np.exp(-(a / (r * .7)) ** 2)
    # raised terrain has a hint of relief, the limb fades a little
    alb *= .90 + .10 * np.clip(z, 0, 1) ** .5
    alb = np.where(r2 > 1.0, 0.80 * .9, alb)      # colour bleeds past the limb, coverage is analytic in the shader
    im = Image.fromarray((np.clip(alb, 0, 1) * 255).astype(np.uint8)).resize((out, out), Image.LANCZOS); save('sky_moon.jpg', np.asarray(im) / 255., 86)

def cloud(n=1024):
    y, x = np.mgrid[0:n, 0:n].astype(np.float32); W = lambda a, dx, dy: map_coordinates(a, [y + dy, x + dx], order=1, mode='wrap')
    wx, wy = spec((n, n), 4.6, seed=11), spec((n, n), 4.6, seed=12); w2x, w2y = spec((n, n), 4.4, 4, seed=13), spec((n, n), 4.4, 4, seed=14)
    # cirrus: long combed fibres bent by a slow warp, patchy
    fib = W(spec((n, n), 3.3, 1, aniso=[1, 5.5], seed=15), wx * 34 + w2x * 5, wy * 34 + w2y * 5); fib2 = W(spec((n, n), 3.0, 7, aniso=[1, 7], seed=16), wx * 34 + w2x * 7, wy * 34 + w2y * 7)
    patch = W(spec((n, n), 4.4, seed=17), w2x * 14, w2y * 14); puff = spec((n, n), 3.1, 6, seed=24); ci = ss(-.35, 3.1, fib * .62 + fib2 * .30 + puff * .30 + patch * .95) ** 1.1
    # altocumulus: rounded cells (Worley) in rows, thinning towards the edge of each patch
    pts = []; k = 30
    for i in range(k):
        for j in range(k): pts.append(((j + .5 * (i % 2) + rng.uniform(-.34, .34)) / k % 1, (i + rng.uniform(-.34, .34)) / k % 1))
    from scipy.spatial import cKDTree
    t = cKDTree(np.array(pts), boxsize=1.0000001); s1, s2 = spec((n, n), 3.2, 12, seed=22), spec((n, n), 3.2, 12, seed=23)
    ux = (x + w2x * 10 + wx * 26 + s1 * 4) / n % 1; uy = (y + w2y * 10 + wy * 26 + s2 * 4) / n % 1
    d, _ = t.query(np.stack([ux, uy], -1).reshape(-1, 2), k=2); f1 = (d[:, 0] * k).reshape(n, n); f2 = (d[:, 1] * k).reshape(n, n); cell = np.clip((f2 - f1) * 1.1, 0, 1) ** .6 * np.clip(1.12 - f1, 0, 1)
    pat = W(spec((n, n), 4.2, seed=19), w2x * 12, w2y * 12); cover = ss(-.1, 1.7, pat + s1 * .10); ac = ss(1 - cover * 1.0, 1.55 - cover * .75, cell + .12) * (.35 + .65 * cover); ac = gaussian_filter(ac, 3.0, mode='wrap') * (.85 + .15 * s1)
    # star dust for the milky way
    du = W(spec((n, n), 3.1, 1, aniso=[1.8, 1], seed=20), w2x * 8, w2y * 8); du = ss(-1.6, 2.2, du)
    save('sky_cloud.jpg', np.stack([ci, ac, du], -1), 80)

def bank(w=2048, h=256):
    # fair-weather cumulus over the sea, one strip = 180 deg x 14 deg: puffs piled on flat bases, small and low in the distance
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); yy = h - 1 - yy; q = np.random.default_rng(12)
    n1 = [spec((h * 2, w), b, lo, aniso=[w / h / 2, 1], seed=sd)[:h] for b, lo, sd in ((3.5, 22, 41), (3.5, 22, 42), (3.2, 70, 43), (3.2, 70, 44))]; det = spec((h * 2, w), 2.9, 40, aniso=[w / h / 2, 1], seed=45)[:h]
    op = np.zeros((h, w), np.float32); lit = np.zeros_like(op); thin = np.zeros_like(op)
    rows = [(16, 22, 40, 6), (40, 11, 64, 11), (80, 6, 100, 19), (142, 3, 130, 25)]                # base height px, count, half width px, puff radius px
    for base, cnt, hw, pr in rows:
        for c in range(cnt):
            cx = (c + q.uniform(-.42, .42)) / cnt * w; by = base * q.uniform(.86, 1.16); W_ = hw * q.uniform(.35, 1.25); pk = q.uniform(-.5, .5); tall = q.uniform(.5, 1.35)
            th = np.zeros_like(op); hz = np.zeros_like(op); X = (xx - cx + w / 2) % w - w / 2; am = pr / 25.; X = X + (n1[0] * 6 + n1[2] * 2.6) * am; Y = yy - by + (n1[1] * 6 + n1[3] * 2.6) * am
            sel = np.abs(X) < W_ + pr * 3
            for _ in range(int(16 + 26 * W_ / hw)):
                u = q.uniform(-1, 1); env = max(1 - abs(u - pk * .5) ** 1.6, .05); r = pr * q.uniform(.45, 1.) * (.45 + .55 * env); px = u * W_; py = q.uniform(0, 1) * env * pr * 1.9 * tall
                d2 = ((X - px) / 1.18) ** 2 + (Y - py) ** 2; ch = np.sqrt(np.clip(r * r - d2, 0, None)); th += ch / pr; hz = np.maximum(hz, ch * (1 + .25 * np.sin(px * 1.7 + py)))
            flat = ss(-pr * .30, pr * .12, Y + n1[1] * 1.0 * am); th = gaussian_filter(th, pr * .05) * flat
            o = 1 - np.exp(-th * 1.9); gy, gx = np.gradient(gaussian_filter(hz, pr * .07)); nz = 1 / np.sqrt(1 + gx * gx + gy * gy); ny = -gy * nz * -1
            ny = gy * nz * -1.                                             # image rows run downwards, so an upward-facing slope has gy > 0 in rows
            hgt = np.clip(Y / (pr * 2.4 * tall), 0, 1); l = np.clip(.30 + .52 * hgt + .30 * -ny + .05 * det, 0, 1); t = np.exp(-th * .95)
            op = o + op * (1 - o); lit = l * o + lit * (1 - o); thin = t * o + thin * (1 - o)
    # bleed the colour channels outwards so that filtering never meets black
    for a in (lit, thin):
        num = gaussian_filter(a, 5, mode=['nearest', 'wrap']); dn = gaussian_filter(op, 5, mode=['nearest', 'wrap']); a[:] = np.where(op > .02, a / np.maximum(op, .02), np.clip(num / np.maximum(dn, 1e-3), 0, 1))
    op *= ss(255, 225, yy)
    save('sky_bank.jpg', np.stack([op, np.clip(lit, 0, 1), np.clip(thin, 0, 1)], -1), 84)
which = sys.argv[2].split(',') if len(sys.argv) > 2 else ['moon', 'cloud', 'bank']
for f in which: globals()[f]()

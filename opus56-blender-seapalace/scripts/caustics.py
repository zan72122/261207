"""caustics.py — real caustic maps by refracting sun photons through a periodic wave surface (numpy only).

A tileable, time-looping directional wave spectrum eta(x,y,t) is built from integer wave vectors on an L x L tile.
Every pixel-sized bundle of parallel sun rays is refracted (Snell, small slope) to the receiving depth and splatted
with bilinear weights; energy is conserved, so the bright filaments are genuine folds (not a voronoi look-alike).
R/G/B use slightly different refractive indices -> the faint colour fringes visible in reference/benchmark_sea.jpg.

usage (plain python or Blender python): caustics.py <frames> <res> <outdir>      -> cau_0001.exr ... (linear float)
"""
import os, sys, math
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
TILE = 14.0           # metres covered by one tile on the receiving plane
LOOP = 8.0            # seconds for a perfect loop
N_RGB = (1.3310, 1.3335, 1.3370)


def spectrum(seed=3, tile=TILE, lo=.26, hi=2.6, n=240, slope_rms=.115, wind=math.radians(35), spread=1.15):
    """list of (kx, ky, amp, phase, omega): waves between lo..hi metres wavelength; omega quantised to the loop"""
    rng = np.random.default_rng(seed)
    W = []
    k0 = 2 * math.pi / tile
    used = set()
    while len(W) < n:
        lam = math.exp(rng.uniform(math.log(lo), math.log(hi)))
        th = wind + rng.normal(0, spread)
        kx, ky = round(tile / lam * math.cos(th)), round(tile / lam * math.sin(th))
        if (kx, ky) in used or kx == ky == 0:
            continue
        used.add((kx, ky))
        k = k0 * math.hypot(kx, ky)
        L = 2 * math.pi / k
        s = (L / .8) ** .55 if L < .8 else (.8 / L) ** .75                     # slope share per wave: peaks near 0.8 m
        a = s / k * rng.rayleigh(.8)
        om = math.sqrt(9.81 * k)
        om = 2 * math.pi / LOOP * max(1, round(om * LOOP / (2 * math.pi)))
        W.append((kx * k0, ky * k0, a, rng.uniform(0, 2 * math.pi), om))
    W = np.array(W)
    rms = math.sqrt((0.5 * (W[:, 2] ** 2) * (W[:, 0] ** 2 + W[:, 1] ** 2)).sum())
    W[:, 2] *= slope_rms / rms
    return W


def surface(W, res, t, tile=TILE):
    """eta, dx, dy on a res x res periodic grid through an inverse FFT-style sum (separable phases)"""
    x = np.arange(res) * tile / res
    e = np.zeros((res, res), np.float32); dx = e.copy(); dy = e.copy()
    for kx, ky, a, ph, om in W:
        cx, cy = np.exp(1j * kx * x), np.exp(1j * (ky * x + ph - om * t))
        z = np.outer(cy, cx)                                                       # row = y, col = x
        e += (a * z.real).astype(np.float32)
        dx -= (a * kx * z.imag).astype(np.float32)
        dy -= (a * ky * z.imag).astype(np.float32)
    return e, dx, dy


def caustic(W, t, res=1024, depth=2.4, over=2, blur=.006, tile=TILE):
    """energy-conserving photon map, mean = 1; returns (res,res,3)"""
    R = res * over
    e, dx, dy = surface(W, R, t, tile)
    x = (np.arange(R) + .5) * tile / R
    X, Y = np.meshgrid(x, x)
    out = np.empty((res, res, 3), np.float32)
    px = res / tile
    for c, n in enumerate(N_RGB):
        g = depth * (1 - 1 / n)
        u = ((X - g * dx) * px - .5); v = ((Y - g * dy) * px - .5)
        i = np.floor(u).astype(np.int64); j = np.floor(v).astype(np.int64)
        fu = (u - i).astype(np.float32).ravel(); fv = (v - j).astype(np.float32).ravel()
        i0 = (i % res).ravel(); j0 = (j % res).ravel(); i1 = (i0 + 1) % res; j1 = (j0 + 1) % res
        acc = np.bincount(j0 * res + i0, (1 - fu) * (1 - fv), res * res)
        acc += np.bincount(j0 * res + i1, fu * (1 - fv), res * res)
        acc += np.bincount(j1 * res + i0, (1 - fu) * fv, res * res)
        acc += np.bincount(j1 * res + i1, fu * fv, res * res)
        m = acc.reshape(res, res) / (over * over)
        f = np.fft.rfft2(m)                                                       # sun disc + water scatter blur (periodic)
        ky = np.fft.fftfreq(res, 1 / px)[:, None]; kx = np.fft.rfftfreq(res, 1 / px)[None]
        m = np.fft.irfft2(f * np.exp(-2 * (math.pi * blur) ** 2 * (kx ** 2 + ky ** 2)), (res, res))
        out[..., c] = np.maximum(m, 0)
    return out


def write_exr(path, a):
    """through Blender when available (float EXR), otherwise .npy"""
    try:
        import bpy
    except ImportError:
        np.save(path.replace(".exr", ".npy"), a)
        return
    h, w = a.shape[:2]
    im = bpy.data.images.new("cau", w, h, float_buffer=True, alpha=False)
    im.colorspace_settings.name = "Non-Color"
    px = np.ones((h, w, 4), np.float32); px[..., :3] = a
    im.pixels.foreach_set(px.ravel())
    im.filepath_raw = path
    im.file_format = "OPEN_EXR"
    im.save()
    bpy.data.images.remove(im)


def bake(frames=1, res=2048, outdir=None, t0=1.3, **kw):
    outdir = outdir or os.path.join(ROOT, "cache", "caustics")
    os.makedirs(outdir, exist_ok=True)
    W = spectrum()
    for f in range(frames):
        p = os.path.join(outdir, f"cau_{f + 1:04d}.exr")
        if not os.path.exists(p):
            write_exr(p, caustic(W, t0 + LOOP * f / frames, res, **kw))
            print("[caustics]", p, flush=True)
    return outdir


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    bake(int(a[0]) if a else 1, int(a[1]) if len(a) > 1 else 2048, a[2] if len(a) > 2 else None)

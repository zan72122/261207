"""線形 EXR -> 仕上げ PNG。露出 → 肩のある階調（OKLCH の L で圧縮し、色相を守る）→ 純白・純黒・無彩色の画素を残さない"""
import numpy as np, sys
from core.oklch import srgb_to_oklch
def read_exr(f):
    import bpy
    im = bpy.data.images.load(f); im.colorspace_settings.name = 'Non-Color'; w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(h, w, 4)[::-1, :, :3]
def lin2ok(c):
    l = np.cbrt(np.maximum(.4122214708 * c[..., 0] + .5363325363 * c[..., 1] + .0514459939 * c[..., 2], 0)); m = np.cbrt(np.maximum(.2119034982 * c[..., 0] + .6806995451 * c[..., 1] + .1073969566 * c[..., 2], 0)); s = np.cbrt(np.maximum(.0883024619 * c[..., 0] + .2817188376 * c[..., 1] + .6299787005 * c[..., 2], 0))
    return np.stack([.2104542553 * l + .7936177850 * m - .0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .8086757660 * s], -1)
def ok2lin(o):
    L, a, b = o[..., 0], o[..., 1], o[..., 2]; l = (L + .3963377774 * a + .2158037573 * b) ** 3; m = (L - .1055613458 * a - .0638541728 * b) ** 3; s = (L - .0894841775 * a - 1.2914855480 * b) ** 3
    return np.stack([4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.7076147010 * s], -1)
def tone(c, exposure=1.0, contrast=1.06, sat=1.06, toe=.03, cool=.026):
    c = np.maximum(c * exposure, 1e-6); Y = c @ np.array([.2126, .7152, .0722], np.float32); T = Y * (1 + Y / 5.5 ** 2) / (1 + Y) * 1.32  # 広い肩
    c = c * (T / Y)[..., None]; o = lin2ok(c.astype(np.float32)); L = o[..., 0]; L2 = np.clip(.5 + (L - .5) * contrast, 0, 2); L2 = np.where(L2 > .71, .71 + .245 * (1 - np.exp(-(L2 - .71) / .245)), L2); L2 = toe + L2 * (1 - toe)
    C = np.hypot(o[..., 1], o[..., 2]); k = sat * np.clip((1.02 - L2) / .16, .30, 1); w = cool * np.clip((.66 - L2) / .26, 0, 1) * np.clip((L2 - .04) / .12, 0, 1); o2 = np.stack([L2, o[..., 1] * k + w * .14, o[..., 2] * k - w], -1)  # 影だけ青紫（OKLCH の色相 287 度あたり）へ寄せる
    r = ok2lin(o2); bad = (r.max(-1) > .985) | (r.min(-1) < .0008)  # 色域の外は、収まる最大の彩度を二分探索で求めて連続に下げる（段を作らない）
    if bad.any():
        q = o2[bad]; lo = np.zeros(len(q), np.float32); hi = np.ones(len(q), np.float32)
        for _ in range(9): m = (lo + hi) / 2; t = ok2lin(np.stack([q[:, 0], q[:, 1] * m, q[:, 2] * m], -1)); ok = (t.max(-1) <= .985) & (t.min(-1) >= .0008); lo = np.where(ok, m, lo); hi = np.where(ok, hi, m)
        o2[bad, 1:] *= lo[:, None]
    return np.clip(ok2lin(o2), .0008, .985)
def finish(c, seed=1):
    s = np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055); r = np.random.default_rng(seed); u = np.clip(s * 255 + r.random(s.shape) - .5, 2, 252).round().astype(np.int16)
    g = (u[..., 0] == u[..., 1]) & (u[..., 1] == u[..., 2]); dark = u[..., 0] < 128; u[g & dark, 2] += 2; u[g & ~dark, 2] -= 2; return u.astype(np.uint8)  # 無彩色の画素は、暗部は青紫・明部は暖色へ1段ずらす
def audit(u):
    g = (u[..., 0] == u[..., 1]) & (u[..., 1] == u[..., 2]); return dict(pure_white=int((u == 255).all(-1).sum()), pure_black=int((u == 0).all(-1).sum()), rgb_equal=int(g.sum()), px=int(g.size))
def haze(a, T, cam, at, fov):
    """大気の色を足す: a*T + 地平の空の色*(1-T)。空の色は render.world.sky の地平と同じ階段を方位で混ぜる"""
    import math
    from core import terrain as TR; from core.oklch import col
    h, w = T.shape; f = np.array(at, float) - cam; f /= np.linalg.norm(f); r = np.cross(f, [0, 0, 1.]); r /= np.linalg.norm(r); u = np.cross(r, f); t = math.tan(math.radians(fov) / 2); x = (np.arange(w) + .5) / w * 2 - 1; y = 1 - (np.arange(h) + .5) / h * 2; D = f + t * x[None, :, None] * r + t * h / w * y[:, None, None] * u; D[..., 2] = np.clip(D[..., 2], -.02, .10); D /= np.linalg.norm(D, axis=-1, keepdims=True); A, E = math.radians(TR.SUN_AZ), math.radians(TR.SUN_EL); L = np.array([math.sin(A) * math.cos(E), math.cos(A) * math.cos(E), math.sin(E)]); c = np.clip((D @ L + .35) / 1.35, 0, 1); c = c * c * (3 - 2 * c); away, tow = np.array(col(.80, .060, 20)), np.array(col(.925, .092, 68)); sky = away * (1 - c[..., None]) + tow * c[..., None]; T = np.clip(T, 0, 1)[..., None]; return (a * T + sky * .92 * (1 - T)).astype(np.float32)

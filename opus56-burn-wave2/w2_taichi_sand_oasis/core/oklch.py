"""OKLCH (L, C, H度) -> 線形 Rec.709。全ての色はここを通す。純白・純黒・無彩色は拒否する。"""
import numpy as np
def oklch(L, C, H):
    L, C, H = np.broadcast_arrays(np.asarray(L, float), np.asarray(C, float), np.asarray(H, float))
    a, b = C * np.cos(np.radians(H)), C * np.sin(np.radians(H))
    l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    b2 = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    return np.maximum(np.stack([r, g, b2], -1), 1e-4)
def col(L, C, H):
    """部品の色。(r,g,b) の組を返す"""
    assert 0.02 < L < 0.99 and C >= 0.004, f'純白・純黒・無彩色は禁止: {L},{C},{H}'
    return tuple(float(x) for x in oklch(L, C, H))
def srgb_to_oklch(rgb):
    """0..1 の sRGB 画像 -> L,C,H（色の監査用）"""
    c = np.where(rgb <= .04045, rgb / 12.92, ((rgb + .055) / 1.055) ** 2.4)
    l = np.cbrt(.4122214708 * c[..., 0] + .5363325363 * c[..., 1] + .0514459939 * c[..., 2])
    m = np.cbrt(.2119034982 * c[..., 0] + .6806995451 * c[..., 1] + .1073969566 * c[..., 2])
    s = np.cbrt(.0883024619 * c[..., 0] + .2817188376 * c[..., 1] + .6299787005 * c[..., 2])
    L = .2104542553 * l + .7936177850 * m - .0040720468 * s
    a = 1.9779984951 * l - 2.4285922050 * m + .4505937099 * s
    b = .0259040371 * l + .7827717662 * m - .8086757660 * s
    return np.stack([L, np.hypot(a, b), np.degrees(np.arctan2(b, a)) % 360], -1)

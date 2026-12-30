import numpy as np
def oklch(L, C, H):
    L, C, H = np.broadcast_arrays(np.asarray(L, float), np.asarray(C, float), np.asarray(H, float)); h = np.radians(H); a = C * np.cos(h); b = C * np.sin(h)
    l = (L + .3963377774 * a + .2158037573 * b) ** 3; m = (L - .1055613458 * a - .0638541728 * b) ** 3; s = (L - .0894841775 * a - 1.291485548 * b) ** 3
    return np.clip(np.stack([4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s], -1), 0, 1)
def enc(x): x = np.clip(x, 0, 1); return np.where(x <= .0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - .055)
def srgb(L, C, H): return enc(oklch(L, C, H))

"""確認用の陰影図（低い太陽）"""
import numpy as np, sys
from PIL import Image
def shade(h, dx, az=78, el=14, size=900, out=None):
    gx, gy = np.gradient(h, dx); a, e = np.radians(90 - az), np.radians(el)
    L = np.array([np.cos(e) * np.cos(a), np.cos(e) * np.sin(a), np.sin(e)]); n = 1 / np.sqrt(1 + gx * gx + gy * gy)
    s = np.clip((-gx * L[0] - gy * L[1] + L[2]) * n, 0, 1); z = (h - h.min()) / (np.ptp(h) + 1e-6)
    img = np.stack([.12 + .95 * s + .08 * z, .10 + .78 * s + .07 * z, .22 + .45 * s + .1 * z], -1)
    im = Image.fromarray((np.clip(img, 0, 1) ** .8 * 255).astype('u1').transpose(1, 0, 2)[::-1])
    im = im.resize((size, int(size * im.height / im.width)), Image.LANCZOS)
    if out: im.save(out)
    return im

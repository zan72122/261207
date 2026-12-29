"""光と現像の値。全て OKLCH で書く。現像の式はビューワーの GLSL と同じもの。"""
from kit import *
SUN_DIR = norm([-.62, .60, -.70])   # 左奥の空から。床では x へ 1.03、z へ 1.17 ずつ流れる
def light(): return dict(sun_dir=SUN_DIR, sun_e=lch(.950, .074, 73) * 4.0, sun_deg=.75, sky_zenith=lch(.76, .070, 250) * 1.10, sky_horizon=lch(.91, .026, 110) * 1.10, sky_glow=lch(.93, .075, 76) * 1.1, sky_ground=lch(.74, .065, 72) * .62, env_pos=[.4, 1.5, 1.0])
EXPOSURE = .415
def curve(x):  # 直線部のある S 字（GT 型）。暗部は粘り、明部は 1 の手前で寝る
    P, a, m, l, c = 1.0, 1.0, .20, .38, 1.28; l0 = (P - m) * l / a; S0 = m + l0; S1 = m + a * l0; C2 = a * P / (P - S1); x = np.maximum(x, 0); w0 = 1 - ss(0, m, x); w2 = (x > m + l0) * 1.; w1 = 1 - w0 - w2; T = m * (x / m) ** c; Lh = m + a * (x - m); Sh = P - (P - S1) * np.exp(-C2 * (x - S0) / P); return T * w0 + Lh * w1 + Sh * w2
def develop(lin, exposure=EXPOSURE):
    x = np.asarray(lin, float) * exposure; y = x @ [.2126, .7152, .0722]; c = curve(x + (y[..., None] - x) * .055);  # 強い赤が一色につぶれないよう、わずかに隣の色へ滲ませる
    lab = lin2oklab(np.clip(c, 0, 1)); L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    sh = np.clip((.90 - L) / .62, 0, 1); sh = sh * (.75 + .25 * sh); a = a + .010 * sh; b = b - .026 * sh; hi = ss(.80, 1.0, L); b = b + .007 * hi; a = a + .001 * hi  # 影は暗い青紫へ、明部はわずかに暖かく
    C = np.hypot(a, b); k = np.where(C < .006, .006 / np.maximum(C, 1e-6), 1); a, b = np.where(C < 1e-6, .006, a * k), b * k; L = .085 + (.985 - .085) * np.clip(L, 0, 1) ** 1.02; r = np.clip(oklab2lin(np.stack([L, a, b], -1)), 0, 1); return np.where(r <= .0031308, r * 12.92, 1.055 * r ** (1 / 2.4) - .055)
def save(lin, path, exposure=EXPOSURE, scale=None):
    from PIL import Image
    im = Image.fromarray((develop(lin, exposure) * 255 + .5).clip(0, 255).astype(np.uint8))
    if scale: im = im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS)
    im.save(path)
def show(f32, w, h, path, **k): save(np.fromfile(f32, 'f4').reshape(h, w, 3), path, **k)

"""目：強膜・角膜・虹彩繊維・瞳孔を、実際の層の順に置く。絵は使わず、虹彩は繊維の起伏そのもの。"""
from kit import *
R = 0.01466; RI = 0.0067  # 眼球半径・虹彩半径(m)
TL = np.arcsin(RI * 1.02 / R)
def vnoise(x, y, seed=0, per=None):
    """周期つき2D値ノイズ"""
    x = np.asarray(x, float); y = np.asarray(y, float); x, y = np.broadcast_arrays(x, y); xi = np.floor(x).astype(int); yi = np.floor(y).astype(int); fx = x - xi; fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy)
    def h(a, b):
        if per: a = a % per
        k = (a.astype(np.int64) * 374761393 + b.astype(np.int64) * 668265263 + seed * 144665) & 0xffffffff; k = ((k ^ (k >> 13)) * 1274126177) & 0xffffffff; return ((k ^ (k >> 16)) & 0xffff) / 65535.0
    return (h(xi, yi) * (1 - fx) + h(xi + 1, yi) * fx) * (1 - fy) + (h(xi, yi + 1) * (1 - fx) + h(xi + 1, yi + 1) * fx) * fy
def polar(na, nr, fz):
    """(角度, 半径) 格子を閉じた面にする"""
    a = np.arange(na) * 2 * np.pi / na; A, S = np.meshgrid(a, np.linspace(0, 1, nr), indexing='ij'); P, C = fz(A, S); i = np.arange(na)[:, None]; j = np.arange(nr - 1)[None]; q = lambda i, j: (i % na) * nr + j
    t = np.stack([q(i, j), q(i, j + 1), q(i + 1, j + 1), q(i, j), q(i + 1, j + 1), q(i + 1, j)], -1).reshape(-1, 3); return P.reshape(-1, 3), t, C.reshape(-1, C.shape[-1])
def build(seed=3, pupil=0.0021):
    # --- 強膜：輪部でなだらかに透明へ、奥ほど赤み、細い血管
    def scl(A, S):
        th = TL * 0.985 + (np.pi * .80 - TL) * S ** 1.35; P = np.stack([np.sin(th) * np.cos(A), np.sin(th) * np.sin(A), np.cos(th)], -1) * R
        d = (th - TL) * R * 1e3  # 輪部からの距離 mm
        base = np.stack([.905 - .02 * ss(2, 9, d), .012 + .022 * ss(1.5, 8, d), np.full_like(d, 62.)], -1)
        v = 0
        for k, (n, w, sd) in enumerate(((13, .05, 1), (23, .035, 2), (41, .028, 5))):
            x = A * n / (2 * np.pi); wob = (vnoise(x * 2, d * .55 + k * 7, sd, 2 * n) - .5) * 1.5 + (vnoise(x * 4, d * 1.5, sd + 9, 4 * n) - .5) * .5; f = np.abs(((x + wob) % 1) - .5); amp = vnoise(np.floor(x + wob), d * .35 + 3, sd + 20) ** 2; v = np.maximum(v, np.exp(-(f / w) ** 2) * amp * ss(1.0, 5.5, d))
        L = base[..., 0] - .17 * v * .8; C = base[..., 1] + .11 * v; h = base[..., 2] * (1 - np.clip(v * 2, 0, 1)) + 25 * np.clip(v * 2, 0, 1)
        lim = np.exp(-(np.maximum(d, 0) / .55) ** 1.4); L = L * (1 - lim * .42); C = C * (1 - lim * .3) + .012 * lim; h = np.where(lim > .3, 235, h); return P, lch(L, C, h)
    P, I, C = polar(768, 200, scl); mesh('eye_sclera', P, I, C=C)
    # --- 角膜：強膜より小さい曲率で前へ膨らむ
    zl = R * np.cos(TL); Rc = R * .66; z0 = zl - np.sqrt(Rc ** 2 - (RI * 1.02) ** 2); tm = np.arcsin(RI * 1.045 / Rc)
    def cor(A, S): th = np.maximum(tm * S, 1e-4); return np.stack([Rc * np.sin(th) * np.cos(A), Rc * np.sin(th) * np.sin(A), z0 + Rc * np.cos(th)], -1), np.ones(A.shape + (3,))
    P, I, _ = polar(256, 72, cor); mesh('eye_cornea', P, I[:, ::1] if 1 else I)
    # --- 虹彩：放射状の繊維束＋捲縮輪＋陰窩
    zi = zl - .0004
    def iri(A, S):
        r = pupil + (RI * 1.03 - pupil) * S; q = S; tw = A + .10 * np.sin(q * 5 + 2) * (vnoise(A * 9 / 6.2832, q * 1.5, seed, 9) - .5); f = 0
        for n, a, sd in ((90, .55, 1), (170, .35, 2), (330, .2, 3)):
            x = tw * n / (2 * np.pi) + (vnoise(tw * n / 4 / 6.2832, q * 3 + sd, sd + seed, None if n % 4 else n // 4) - .5) * 1.6 * q; f = f + a * (1 - np.abs(((x + vnoise(x * .5, q * 6, sd + 7 + seed) * .8) % 1) * 2 - 1)) ** .8 * (.72 + .56 * vnoise(np.floor(x), q * 4, sd + 13 + seed))
        cz = .30 + .055 * (vnoise(A * 26 / 6.2832, 0 * q, 5 + seed, 26) - .5) + .03 * np.sin(A * 3 + 1); ring = np.exp(-((q - cz) / .045) ** 2); cr = .6 * ss(.60, .98, vnoise(tw * 30 / 6.2832 + .5 * vnoise(tw * 60 / 6.2832, q * 9, 3, 60), q * 4.2 + .4 * vnoise(tw * 60 / 6.2832, q * 9, 4, 60), 31 + seed, 30)) * ss(.30, .42, q) * (1 - ss(.66, .8, q))
        h = .00021 * (f - .5) * ss(0, .12, q) * (1 - .55 * ss(.8, 1, q)) + .00022 * ring - .0003 * cr - .00034 * ss(cz - .02, 0, q) * 0 - .00025 * (1 - ss(0, .06, q)); z = zi - .0004 * (1 - q) ** 1.5 * 0 + .00035 * np.sin(np.clip(q, 0, 1) * np.pi) + h
        w = np.clip(f * .9 - .1, 0, 1); inner = 1 - ss(cz - .06, cz + .13, q + .12 * (f - .5))  # 瞳孔側は琥珀、外は春の青緑
        L = .50 + .30 * w - .16 * cr + .06 * ring; Cc = .034 + .014 * (1 - w); hh = np.full_like(L, 186.) + 12 * (vnoise(tw * 12 / 6.2832, q * 3, 8, 12) - .5); a = inner[..., None]; o = lch(L, Cc, hh) * (1 - a) + lch(L * .88, .050, 80.) * a; lim = ss(.80, 1.0, q + .05 * (f - .5)); o = o * (1 - lim[..., None] * .87) + lch(.24, .03, 235) * lim[..., None] * .87; pu = 1 - ss(0, .05, q); o = o * (1 - .8 * pu[..., None]); return np.stack([r * np.cos(A), r * np.sin(A), z], -1), o
    P, I, C = polar(1536, 180, iri); mesh('eye_iris', P, I, C=C)
    def pup(A, S): r = pupil * 1.25 * S; return np.stack([r * np.cos(A), r * np.sin(A), np.full_like(r, zi - .0005)], -1), np.ones(A.shape + (3,)) * lch(.13, .015, 300)
    P, I, C = polar(64, 4, pup); mesh('eye_pupil', P, I, C=C)
MATS = dict(eye_sclera=dict(kind='skin', col=[1, 1, 1], rough=.10, f0=.030, mfp=[.0012, .0009, .0008]), eye_cornea=dict(kind='glass', rough=.0, ior=1.336, shadow_skip=True), eye_iris=dict(col=[1, 1, 1], rough=.5, f0=.01), eye_pupil=dict(col=[1, 1, 1], rough=.6, f0=.0))
def place(c, gaze, name, scale=1.0, up=(0, 1, 0)):
    """中心 c、視線 gaze へ向けて4層を置く"""
    z = norm(gaze); x = norm(np.cross(up, z)); y = np.cross(z, x); M = np.concatenate([np.stack([x, y, z], 1) * scale, np.asarray(c)[:, None]], 1); p = insts(name, [M]); return [dict(file=k, mat=k, insts=p) for k in MATS]
if __name__ == '__main__':
    build()
    sc = dict(objects=place([0, 0, 0], [.0, .0, 1], 't_eye'), materials=MATS, lights=[dict(p=[-.25, .1, .25], u=[0, .2, 0], v=[.15, 0, .15], le=light(.95, .05, 75, 7)), dict(p=[.1, .2, -.0], u=[.2, 0, .1], v=[0, .1, .2], le=light(.85, .06, 250, 2))], env=dict(up=light(.7, .05, 250, .9), mid=light(.8, .03, 240, .8), down=light(.5, .05, 300, .6)), cam=cam([.03, .01, .16], [0, 0, 0.004], 11))
    peek(sc, 't_eye', 800, 800, 48)

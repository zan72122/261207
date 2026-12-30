"""sprites.py OUT.webp [MASS.webp] — 葉・花びら・草の房の札（4 変種 × 3 種、RGB=明暗の倍率（0.5 が等倍）、A=形）"""
import numpy as np, sys
from PIL import Image, ImageDraw
C = 512; SS = 2; rng = np.random.default_rng(7)
def leaf(L, W, tip=1.0):  # 葉一枚の輪郭（原点＝付け根、+y へ伸びる）
    t = np.linspace(0, 1, 15); w = W * np.sin(np.pi * t ** .85) ** .9 * (1 - .15 * t); return np.concatenate([np.stack([-w, t * L], 1), np.stack([w, t * L], 1)[::-1]])
def petal(L, W): t = np.linspace(0, 1, 13); w = W * np.sin(np.pi * t ** .62) ** .7; return np.concatenate([np.stack([-w, t * L], 1), np.stack([w, t * L], 1)[::-1]])
def blade(L, W, b): t = np.linspace(0, 1, 15); w = W * (1 - t) ** .75; cx = b * t * t; return np.concatenate([np.stack([cx - w, t * L], 1), np.stack([cx + w, t * L], 1)[::-1]])
def rot(p, a): c, s = np.cos(a), np.sin(a); return np.stack([p[:, 0] * c - p[:, 1] * s, p[:, 0] * s + p[:, 1] * c], 1)
def box(a, k):
    for ax in (0, 1):
        p = np.pad(a, [(k + 1, k) if i == ax else (0, 0) for i in range(a.ndim)]); c = np.cumsum(p, ax); n = a.shape[ax]; hi = np.take(c, np.arange(n) + 2 * k + 1, ax); lo = np.take(c, np.arange(n), ax); a = (hi - lo) / (2 * k + 1)
    return a
def cell(kind, v):
    n = C * SS; im = Image.new('RGB', (n, n), (118, 120, 116)); al = Image.new('L', (n, n), 0); d = ImageDraw.Draw(im); a = ImageDraw.Draw(al); r = np.random.default_rng(kind * 10 + v + 3)
    def put(P, val, tint, vein=None):
        q = [(float(x), float(n - y)) for x, y in P]; c = tuple(int(np.clip(val * t, 0, 255)) for t in tint); d.polygon(q, fill=c); a.polygon(q, fill=255)
        if vein is not None: d.line([(float(x), float(n - y)) for x, y in vein], fill=tuple(int(min(255, k * 1.16)) for k in c), width=max(2, n // 340))
    if kind == 0:  # 葉の房：奥（暗い）→手前（明るい）。いくつかの小枝に分けて、縁をでこぼこにする
        K = 330; T = 9; tw = [np.array([.5 + (.06 if q < 2 else .235) * np.cos(q * .9 + v), .5 + (.06 if q < 2 else .235) * np.sin(q * .9 + v)]) * n + r.normal(0, .035 * n, 2) for q in range(T)]
        for i in range(K):
            f = i / K; t0 = tw[i % T]; ang = r.uniform(0, 2 * np.pi); rad = np.sqrt(r.random()) * .150 * n; c = t0 + rad * np.array([np.cos(ang), np.sin(ang)]); o2 = c - .5 * n; ang = np.arctan2(o2[1], o2[0]); L = r.uniform(.066, .108) * n; W = L * r.uniform(.17, .25); th = ang - np.pi / 2 + r.normal(0, .75); P = rot(leaf(L, W), th) + c - rot(np.array([[0, L * .4]]), th); up = (c[1] / n - .5)
            val = 46 + 104 * f ** 1.15 + 40 * up + r.normal(0, 11); tint = (1 + r.normal(0, .05), 1.0, 1 - .14 * f + r.normal(0, .035)); P = np.clip(P, 6, n - 6); half = P[len(P) // 2:]
            put(P, val * .90, tint); put(np.concatenate([P[:15][:, :] * .5 + P[15:][::-1] * .5, P[15:]]), val * 1.13, tint, (P[:15] + P[15:][::-1]) * .5)
    elif kind == 1:  # 花の房：五弁の花を重ねる
        K = 13
        for i in range(K):
            f = i / K; ang = r.uniform(0, 2 * np.pi); rad = np.sqrt(r.random()) * .33 * n; c = np.array([.5 * n + rad * np.cos(ang), .5 * n + rad * np.sin(ang)]); R = r.uniform(.11, .155) * n; a0 = r.uniform(0, 6.28); sq = r.uniform(.72, 1.0); val = 98 + 34 * f + r.normal(0, 6)
            for k in range(5):
                P = rot(petal(R, R * .42), a0 + k * 2 * np.pi / 5); P[:, 1] *= sq; P = np.clip(P + c, 6, n - 6); put(P, val * (1 + .10 * np.cos(a0 + k * 1.256 + .8)), (1.02, .98, 1.0)); Q = rot(petal(R * .5, R * .17), a0 + k * 2 * np.pi / 5); Q[:, 1] *= sq; put(Q + c, val * .86, (1.04, .92, .98))
            d.ellipse([c[0] - R * .16, n - c[1] - R * .16, c[0] + R * .16, n - c[1] + R * .16], fill=(168, 142, 84))
    else:  # 立つ草：根元は暗く、穂先は明るい
        K = 34
        for i in range(K):
            f = i / K; x = r.uniform(.10, .90) * n; L = r.uniform(.42, .97) * n * (1 - .35 * abs(x / n - .5)); P = blade(L, n * r.uniform(.011, .019), n * r.normal(0, .13)) + np.array([x, 0]); P = np.clip(P, 4, n - 4)
            for s in range(7): m = P[s * 2:s * 2 + 3]; m2 = P[::-1][s * 2:s * 2 + 3][::-1]; put(np.concatenate([m, m2]), 70 + 40 * f + 62 * (s / 7), (1.0 + .05 * (s / 7), 1.0, .92))
        if v % 2: 
            for i in range(5): x, y, R = r.uniform(.15, .85) * n, r.uniform(.6, .9) * n, r.uniform(.02, .033) * n; d.ellipse([x - R, n - y - R, x + R, n - y + R], fill=(176, 162, 150)); a.ellipse([x - R, n - y - R, x + R, n - y + R], fill=255)
    im = im.resize((C, C), Image.LANCZOS); al = al.resize((C, C), Image.LANCZOS)
    A = np.asarray(al).astype(float) / 255; I = np.asarray(im).astype(float)
    if kind == 0: I = I * (112. / max(1, (I.mean(2) * A).sum() / A.sum()))  # 明るさの平均をそろえる
    # 透明な所へ色をにじませる（縮小で縁が黒ずまない）
    acc = I * A[..., None]; w = A.copy(); out = np.where(A[..., None] > .5, I, 0); known = A > .5
    for k in (2, 4, 8, 16, 32):
        b = box(acc, k); bw = box(w, k); m = ~known & (bw > 1e-3); out[m] = b[m] / bw[m][:, None]; known |= m
    out[~known] = 118; return np.dstack([out, A * 255]).clip(0, 255).astype('u1')
im = np.zeros((C * 3, C * 4, 4), 'u1')
for k in range(3):
    for v in range(4): im[k * C:(k + 1) * C, v * C:(v + 1) * C] = cell(k, v)
Image.fromarray(im, 'RGBA').save(sys.argv[1], quality=88, method=6, exact=True, alpha_quality=90)

# 生垣・刈り込みの面に貼る、つなぎ目のない葉の重なり（平均が 0.5 になる明暗の倍率）
if len(sys.argv) > 2:
    n = 512 * SS; r = np.random.default_rng(21); im = Image.new('RGB', (n, n), (22, 26, 24)); d = ImageDraw.Draw(im); K = 2300
    for i in range(K):
        f = i / K; c = r.random(2) * n; L = r.uniform(.050, .078) * n; W = L * r.uniform(.22, .31); th = r.uniform(0, 2 * np.pi); P = rot(leaf(L, W), th); lit = .62 + .38 * np.cos(th - .6); val = (34 + 118 * f ** 1.25) * (.72 + .46 * lit) + r.normal(0, 7); tint = (1 + .10 * f + r.normal(0, .05), 1.0, .90 - .12 * f + r.normal(0, .04)); half = np.concatenate([P[:15] * .5 + P[15:][::-1] * .5, P[15:]])
        for ox in (-n, 0, n):
            for oy in (-n, 0, n):
                q = P + c + (ox, oy)
                if q[:, 0].max() < 0 or q[:, 1].max() < 0 or q[:, 0].min() > n or q[:, 1].min() > n: continue
                d.polygon([tuple(map(float, k)) for k in q], fill=tuple(int(np.clip(val * t, 0, 255)) for t in tint)); d.polygon([tuple(map(float, k)) for k in half + c + (ox, oy)], fill=tuple(int(np.clip(val * 1.13 * t, 0, 255)) for t in tint))
    a = np.asarray(im.resize((512, 512), Image.LANCZOS)).astype(float); a *= 127.5 / a.mean((0, 1)); Image.fromarray(a.clip(0, 255).astype('u1')).save(sys.argv[2], quality=86, method=6)

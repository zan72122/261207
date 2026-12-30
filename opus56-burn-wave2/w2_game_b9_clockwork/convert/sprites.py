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
def cell(kind, v, C=C):
    # 縮小段ごとに描き直す：小さい段ほど葉を大きく・少なく描いて、遠くの木も一枚ずつの葉のざわめきを保つ（ぼかして縮めると、丸い塊に見える）
    SS = 2 if C > 200 else 8; n = C * SS; im = Image.new('RGB', (n, n), (118, 120, 116)); al = Image.new('L', (n, n), 0); d = ImageDraw.Draw(im); a = ImageDraw.Draw(al); r = np.random.default_rng(kind * 10 + v + 3)
    def put(P, val, tint, vein=None):
        q = [(float(x), float(n - y)) for x, y in P]; c = tuple(int(np.clip(val * t, 0, 255)) for t in tint); d.polygon(q, fill=c); a.polygon(q, fill=255)
        if vein is not None: d.line([(float(x), float(n - y)) for x, y in vein], fill=tuple(int(min(255, k * 1.16)) for k in c), width=max(2, n // 340))
    if kind == 0:  # 葉の房：奥（暗い）→手前（明るい）。いくつかの小枝に分けて、縁をでこぼこにする
        Lm = max(.11, 4.6 / C); Wr = max(.205, .82 / C / Lm); K = max(7, int(.55 / (1.2 * Lm * Lm * Wr)))
        for i in range(K):
            f = i / K; t0 = np.array([.5, .5]) * n; ang = r.uniform(0, 2 * np.pi); rad = r.random() ** .62 * .43 * n; c = t0 + rad * np.array([np.cos(ang), np.sin(ang)]); o2 = c - .5 * n; ang = np.arctan2(o2[1], o2[0]); L = r.uniform(.78, 1.22) * Lm * n; W = L * r.uniform(.84, 1.16) * Wr; th = ang - np.pi / 2 + r.normal(0, .9); P = rot(leaf(L, W), th) + c - rot(np.array([[0, L * .4]]), th); up = (c[1] / n - .5)
            val = 26 + 128 * f ** 1.35 + 34 * up + r.normal(0, 16); tint = (1 + r.normal(0, .05), 1.0, 1 - .14 * f + r.normal(0, .035)); P = np.clip(P, n * .006, n * .994); half = P[len(P) // 2:]
            put(P, val * .90, tint); put(np.concatenate([P[:15][:, :] * .5 + P[15:][::-1] * .5, P[15:]]), val * 1.13, tint, (P[:15] + P[15:][::-1]) * .5)
    elif kind == 1:  # 花の房：五弁の花を重ねる
        Rm = max(.1325, 1.9 / C); K = max(4, int(13 * (.1325 / Rm) ** 2))
        for i in range(K):
            f = i / K; ang = r.uniform(0, 2 * np.pi); rad = np.sqrt(r.random()) * .33 * n; c = np.array([.5 * n + rad * np.cos(ang), .5 * n + rad * np.sin(ang)]); R = r.uniform(.83, 1.17) * Rm * n; a0 = r.uniform(0, 6.28); sq = r.uniform(.72, 1.0); val = 98 + 34 * f + r.normal(0, 6)
            for k in range(5):
                P = rot(petal(R, R * .42), a0 + k * 2 * np.pi / 5); P[:, 1] *= sq; P = np.clip(P + c, 6, n - 6); put(P, val * (1 + .10 * np.cos(a0 + k * 1.256 + .8)), (1.02, .98, 1.0)); Q = rot(petal(R * .5, R * .17), a0 + k * 2 * np.pi / 5); Q[:, 1] *= sq; put(Q + c, val * .86, (1.04, .92, .98))
            d.ellipse([c[0] - R * .16, n - c[1] - R * .16, c[0] + R * .16, n - c[1] + R * .16], fill=(168, 142, 84))
    else:  # 立つ草：根元は暗く、穂先は明るい
        wm = max(.015, .85 / C); K = max(5, int(34 * .015 / wm))
        for i in range(K):
            f = i / K; x = r.uniform(.10, .90) * n; L = r.uniform(.42, .97) * n * (1 - .35 * abs(x / n - .5)); P = blade(L, n * wm * r.uniform(.73, 1.27), n * r.normal(0, .13)) + np.array([x, 0]); P = np.clip(P, 4, n - 4)
            for s in range(7): m = P[s * 2:s * 2 + 3]; m2 = P[::-1][s * 2:s * 2 + 3][::-1]; put(np.concatenate([m, m2]), 70 + 40 * f + 62 * (s / 7), (1.0 + .05 * (s / 7), 1.0, .92))
        if v % 2: 
            for i in range(5): x, y, R = r.uniform(.15, .85) * n, r.uniform(.6, .9) * n, r.uniform(.02, .033) * n; d.ellipse([x - R, n - y - R, x + R, n - y + R], fill=(176, 162, 150)); a.ellipse([x - R, n - y - R, x + R, n - y + R], fill=255)
    im = im.resize((C, C), Image.LANCZOS); al = al.resize((C, C), Image.LANCZOS)
    A = np.asarray(al).astype(float) / 255; A = np.clip((A - .5) * (1.0 if C > 200 else 1.7) + .5, 0, 1); I = np.asarray(im).astype(float)
    if kind == 0: I = I * (112. / max(1, (I.mean(2) * A).sum() / A.sum()))  # 明るさの平均をそろえる
    # 透明な所へ色をにじませる（縮小で縁が黒ずまない）
    acc = I * A[..., None]; w = A.copy(); out = np.where(A[..., None] > .5, I, 0); known = A > .5
    for k in (2, 4, 8, 16, 32):
        b = box(acc, k); bw = box(w, k); m = ~known & (bw > 1e-3); out[m] = b[m] / bw[m][:, None]; known |= m
    out[~known] = 118; return np.dstack([out, A * 255]).clip(0, 255).astype('u1')
for l in range(7):
    c = C >> l; im = np.zeros((c * 3, c * 4, 4), 'u1')
    for k in range(3):
        for v in range(4): im[k * c:(k + 1) * c, v * c:(v + 1) * c] = cell(k, v, c)
    Image.fromarray(im, 'RGBA').save(sys.argv[1] if l == 0 else sys.argv[1].replace('.webp', f'{l}.webp'), quality=88 if l == 0 else 94, method=6, exact=True, alpha_quality=90 if l == 0 else 100)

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

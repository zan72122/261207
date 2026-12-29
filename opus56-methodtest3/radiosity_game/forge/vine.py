"""光の象嵌の下絵：床の象嵌とドレスの金糸と同じ語彙（蔓草・アカンサスの葉・五弁の花）を、2.5m 角でつながる一枚の模様にする。
vine.py <出力.bin>  2048×2048、4 列：葉と茎 / 花びら / 金の細線 / 育つ順番（0=根もと → 1=花の先）。画像ファイルは使わず、deflate の列で書く"""
import sys, zlib, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
P = 2.5; N = 2048; SS = 2; M = N * SS; K = M / P     # 1 画素 0.61mm で描いて、半分に縮める
im = {k: Image.new('L', (M, M), 0) for k in 'lpgt'}; dr = {k: ImageDraw.Draw(v) for k, v in im.items()}
rng = np.random.default_rng(7)
def poly(pts, ch, t, line=.0030, edge=True):
    """閉じた形を塗る。ch: l=葉と茎 p=花びら。t: 育つ順番（一つの値）。縁に金の細い線"""
    pts = np.asarray(pts, float); lo, hi = pts.min(0), pts.max(0)
    for ox in range(int(np.floor(lo[0] / P)) , int(np.floor(hi[0] / P)) + 1):
        for oy in range(int(np.floor(lo[1] / P)), int(np.floor(hi[1] / P)) + 1):
            q = [tuple(v) for v in (pts - [ox * P, oy * P]) * K]
            dr['l' if ch == 'l' else 'p'].polygon(q, fill=255); dr['p' if ch == 'l' else 'l'].polygon(q, fill=0); dr['g'].polygon(q, fill=0); dr['t'].polygon(q, fill=int(np.clip(t, 0, 1) * 254) + 1)
            if edge: dr['g'].line(q + [q[0]], fill=255, width=max(2, int(line * K)), joint='curve')
def gline(pts, w, t=None):
    pts = np.asarray(pts, float); lo, hi = pts.min(0), pts.max(0)
    for ox in range(int(np.floor(lo[0] / P)), int(np.floor(hi[0] / P)) + 1):
        for oy in range(int(np.floor(lo[1] / P)), int(np.floor(hi[1] / P)) + 1): dr['g'].line([tuple(v) for v in (pts - [ox * P, oy * P]) * K], fill=255, width=max(2, int(w * K)), joint='curve')
def frame(c):
    d = np.gradient(c, axis=0); d /= np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9); return d, np.stack([-d[:, 1], d[:, 0]], 1)
def stem(c, w0, w1, t0, t1, parts=26):
    """茎：根もとから先へ細くなり、順に育つ"""
    d, n = frame(c); s = np.linspace(0, 1, len(c)); w = (w0 + (w1 - w0) * s)[:, None] / 2; L, R = c + n * w, c - n * w; I = np.linspace(0, len(c) - 1, parts + 1).astype(int)
    for a, b in zip(I[:-1], I[1:]): poly(np.concatenate([L[a:b + 2], R[a:b + 2][::-1]]), 'l', t0 + (t1 - t0) * a / len(c), edge=False)
    for e in (L, R): gline(e, .0024)
def leaf(p, a, L, t, bend=.5, lobes=4, wd=.36, side=1):
    """アカンサスの葉：反った中筋の両側に、丸い切れ込みの入った裂片が並ぶ"""
    s = np.linspace(0, 1, 60); an = a + bend * side * s ** 1.3; c = p + np.cumsum(np.stack([np.cos(an), np.sin(an)], 1) * L / 59, 0); c -= c[0] - p; d, n = frame(c)
    env = np.sin(np.pi * np.clip(s * .93 + .05, 0, 1) ** .72) ** .8; saw = (s * lobes) % 1.; lob = .62 + .38 * np.sin(np.pi * np.clip(saw * 1.02, 0, 1)) ** .55 * (1 - .15 * saw); lob = np.where(s > .93, .62 + .38 * 0, lob); w = L * wd * env * lob; w[-1] = 0
    fw = d * (L * .055 * np.sin(np.pi * saw))[:, None]     # 裂片の先は葉先へ向く
    A, B = c + n * w[:, None] + fw, c - n * w[:, None] * .86 + fw; k = 5; I = np.linspace(0, 59, k + 1).astype(int)
    for a_, b_ in zip(I[:-1], I[1:]): poly(np.concatenate([A[a_:b_ + 1], B[a_:b_ + 1][::-1]]), 'l', t + .13 * a_ / 59, edge=False)
    gline(np.concatenate([A, B[::-1], A[:1]]), .0024); gline(c[:54], .0030)
    for q in range(lobes):
        i = int((q + .12) / lobes * 59); j = min(59, int((q + .62) / lobes * 59))
        for E in (A, B): gline(np.stack([c[i], c[i] * .45 + E[j] * .5 + c[j] * .05, E[j] * .80 + c[j] * .20]), .0018)
def flower(p, R, t, rot=0., double=True):
    """五弁の花：花びらが中心から外へひらく"""
    for ring, (r, off, dt) in enumerate(((R, 0, .0), (R * .60, np.pi / 5, .05)) if double else ((R, 0, .0),)):
        for k in range(5):
            a = rot + off + k * 2 * np.pi / 5; u = np.linspace(-1, 1, 41); hw = .60; th = a + u * hw * (1 - .10 * abs(u)); e = r * (1 - .30 * abs(u) ** 2.6 - .10 * np.exp(-(u / .16) ** 2)); tip = np.stack([np.cos(th) * e, np.sin(th) * e], 1); base = np.array([np.cos(a), np.sin(a)]) * r * .12
            for q0, q1 in ((1., .66), (.66, .33), (.33, 0.)): poly(np.concatenate([p + base + (tip - base) * q0, (p + base + (tip - base) * q1)[::-1]]), 'p', t + dt + .16 * q0, edge=False)
            gline(np.concatenate([[p + base], p + tip, [p + base]]), .0026)
            for v in (-.45, 0., .45): i = int((v + 1) * 20); gline(np.stack([p + base * 1.6, p + base + (tip[i] - base) * .62]), .0016)
    a = np.linspace(0, 2 * np.pi, 25); q = p + np.stack([np.cos(a), np.sin(a)], 1) * R * .17; poly(q, 'p', t); gline(q, .003)
    for ox in range(-1, 2):
        for oy in range(-1, 2): c = (p + [ox * P, oy * P]) * K; r = R * .125 * K; dr['g'].ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], fill=255)
def bud(p, a, L, t):
    s = np.linspace(0, 1, 24); d = np.array([np.cos(a), np.sin(a)]); n = np.array([-d[1], d[0]]); w = L * .30 * np.sin(np.pi * s ** .7) ** .9
    poly(np.concatenate([p + d * (s * L)[:, None] + n * w[:, None], (p + d * (s * L)[:, None] - n * w[:, None])[::-1]]), 'p', t + .1); gline(np.stack([p, p + d * L * .8]), .002)
    for sg in (-1, 1): leaf(p - d * L * .05, a + sg * .55, L * .62, t, bend=-.5 * sg, lobes=2, wd=.26, side=1)
def spiral(p, a0, R, turn, sg, n=150):
    """茎から分かれて巻く渦。sg=+1 左巻き。だんだん半径が縮む"""
    s = np.linspace(0, 1, n); rad = R * (1 - .80 * s ** .85); da = sg * turn * 2 * np.pi / n; an = a0; q = [np.array(p, float)]
    ln = turn * 2 * np.pi * R * .62 / n
    for i in range(1, n): an += sg * ln / max(rad[i], .018) ; q.append(q[-1] + ln * np.array([np.cos(an), np.sin(an)]))
    return np.array(q)
# ---- 組み立て：幅 1.25m に一本の主茎。上へ波を打ち、左右へ交互に渦を出す。隣の茎は半分ずれる
Hh = P / 4      # 渦ひとつぶんの高さ
for col in range(2):
    x0 = .625 + 1.25 * col; ph = col * .5; y = np.linspace(0, P, 801); f = lambda y: x0 + .150 * np.sin(2 * np.pi * (y / (2 * Hh) + ph))
    late = []
    c = np.stack([f(y), y], 1); I = np.linspace(0, 800, 9).astype(int)
    for a, b in zip(I[:-1], I[1:]): seg = c[a:min(b + 2, 801)]; stem(seg, .0155, .0155, 0., .16, parts=10)
    for k in range(4):
        sg = 1 if (k % 2 == 0) ^ (col == 1) else -1; y1 = (k + .02) * Hh + .02; p = np.array([f(y1), y1]); q = f(y1 + .01) - f(y1); a = np.arctan2(.01, q)
        sp = spiral(p, a - sg * .02, .405, 1.62, sg, 220); s0 = .12
        stem(sp, .0150, .0060, s0, .62, parts=48); d, n = frame(sp)
        # 葉：渦の外側と内側へ
        for j, (u, sd, L, b) in enumerate(((.075, -1, .165, .9), (.150, 1, .150, .8), (.215, -1, .185, .95), (.285, 1, .130, .75), (.345, -1, .190, .95), (.42, 1, .115, .75), (.475, -1, .180, .95), (.55, 1, .092, .7), (.605, -1, .150, .95), (.675, 1, .070, .7), (.73, -1, .118, .95), (.80, 1, .056, .7), (.86, -1, .080, .9))):
            i = int(u * 219); an = np.arctan2(d[i, 1], d[i, 0]); late.append(('leaf', sp[i], an + sg * sd * .55, L * rng.uniform(.94, 1.06), s0 + .5 * u + .06, sg * sd * b * (.75 if sd < 0 else -.5), 5 if L > .14 else 4 if L > .10 else 3, L))
        for u in (.185, .445):   # 渦の外へこぼれる実
            i = int(u * 219); o = n[i] * -sg; e = sp[i] + o * .010; tp_ = [e + o * r_ + d[i] * q_ for r_, q_ in ((.050, .0), (.038, .022), (.036, -.020))]
            for z_ in tp_: gline(np.stack([e, z_]), .0026); late.append(('berry', z_, .0095, s0 + .5 * u + .16))
        late.append(('flower', sp[-1], .118 if k % 2 == 0 else .106, .70, rng.uniform(0, 6)))
        # 主茎から出る小さな蕾と巻きひげ
        y2 = y1 + .30; p2 = np.array([f(y2), y2]); a2 = np.pi / 2 + sg * .95; tq = spiral(p2, a2, .105, .95, -sg, 70); stem(tq, .0075, .0035, .22, .5, parts=12); late.append(('bud', tq[-1], np.arctan2(*(tq[-1] - tq[-4])[::-1]), .078, .56))
        y3 = y1 + .47; p3 = np.array([f(y3), y3]); late.append(('leaf', p3, np.pi / 2 - sg * .75, .150, .20, sg * .8, 3, .1)); late.append(('leaf', p3 + [0, .02], np.pi / 2 + sg * .8, .120, .24, -sg * .8, 3, .08))
    for o in late:
        if o[0] == 'leaf': leaf(o[1], o[2], o[3], o[4], bend=o[5], lobes=o[6], wd=.34)
    for o in late:
        if o[0] == 'berry': th = np.linspace(0, 2 * np.pi, 17); c_ = o[1] + np.stack([np.cos(th), np.sin(th)], 1) * o[2]; poly(c_, 'p', o[3], edge=False); gline(c_, .0022)
        if o[0] == 'bud': bud(*o[1:])
        elif o[0] == 'flower': flower(o[1], o[2], o[3], o[4])
# 向かい合う渦のあいだに、葉に囲まれた一輪。その上下に小さな五弁の花
for (x, y) in ((1.25, .325), (1.25, 1.575), (0., .95), (0., 2.20)):
    c_ = np.array([x, y])
    for k in range(5): a = np.pi / 2 + k * 2 * np.pi / 5; leaf(c_ + np.array([np.cos(a), np.sin(a)]) * .05, a, .165, .34, bend=.35, lobes=3, wd=.30, side=1)
    for k in range(5): a = np.pi / 2 + (k + .5) * 2 * np.pi / 5; e = c_ + np.array([np.cos(a), np.sin(a)]) * .165; gline(np.stack([c_, e]), .0026); th = np.linspace(0, 2 * np.pi, 17); q = e + np.stack([np.cos(th), np.sin(th)], 1) * .011; poly(q, 'p', .56, edge=False); gline(q, .0022)
    flower(c_, .088, .62, np.pi / 2 + np.pi / 5)
    for dy in (-.235, .235): flower(c_ + [0, dy], .030, .70, np.pi / 2, double=False)
A = {k: np.asarray(v) for k, v in im.items()}; down = lambda a: a.reshape(N, SS, N, SS).astype('f4').mean((1, 3))
# 育つ順番は、形の無い所へも最も近い形の値を広げておく（縮小しても縁が乱れない）
t = A['t'][::4, ::4]; pad = 96; tp = np.pad(t, pad, mode='wrap'); ix = ndimage.distance_transform_edt(tp == 0, return_distances=False, return_indices=True); tf = tp[tuple(ix)].astype('f4'); tf = ndimage.gaussian_filter(tf, 1.2)[pad:-pad, pad:-pad]; tf = np.asarray(Image.fromarray(tf).resize((N, N), Image.BICUBIC)); tn = down(A['t']); cv = down((A['t'] > 0) * 255.) / 255; tf = np.where(cv > .98, tn, tf)
out = np.stack([down(A['l']), down(A['p']), down(A['g']), np.clip(tf, 1, 255)]); out = np.round(out).astype('u1')
d = out.copy(); d[:, :, 1:] = out[:, :, 1:] - out[:, :, :-1]; z = zlib.compress(d.tobytes(), 9); open(sys.argv[1], 'wb').write(z); print(f'模様 {N}×{N}、{len(z) / 1e6:.2f} MB、葉 {out[0].mean() / 255:.2f} 花 {out[1].mean() / 255:.2f} 金 {out[2].mean() / 255:.2f}')
if len(sys.argv) > 2:
    l, p, g, t = [out[i].astype('f4')[..., None] / 255 for i in range(4)]; w = np.array([.93, .92, .90]); a = w + (np.array([.55, .70, .60]) - w) * l; a = a + (np.array([.93, .62, .68]) - a) * p; a = a + (np.array([.75, .58, .30]) - a) * g; v = np.concatenate([a, np.repeat(t, 3, -1)], 1); Image.fromarray((np.clip(v, 0, 1) * 255).astype('u1')[::-1]).resize((2400, 1200), Image.LANCZOS).save(sys.argv[2])

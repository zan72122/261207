"""枝を育てる：再帰の規則（L-system 型）と、養分点への陣取り（space colonization）。枝は 節の列 dict(P,R,...) で返し、tubes/skin/threads で実体にする。"""
import numpy as np, numba as nb
from kit import norm, rot, spline, curves
from .faces import tube
def branch(rg, p=(0, 0, 0), d=(0, 1, 0), L=.3, r=.03, depth=5, n=(2, 3), spread=(22, 42), ratio=(.72, .88), taper=.72, wander=9, up=.15, stop=.0, flat=None, seg=5):
    """一本の幹から再帰的に分かれる枝。返り値: [(点列(k,3), 半径(k,), 深さ)]。up=上へ向く力、flat=法線を与えるとその平面内に広がる（扇）"""
    out = []; p0 = np.asarray(p, float); st = [(p0, norm(np.asarray(d, float)), L, r, 0)]
    while st:
        p, d, L, r, k = st.pop(); X = [p]; 
        for i in range(seg):
            d = d + rg.normal(0, np.radians(wander), 3) + np.array([0, up / seg, 0])
            if flat is not None: d = d - np.asarray(flat) * (d @ np.asarray(flat)) * .85
            d = norm(d); p = p + d * L / seg; X.append(p)
        r1 = r * taper; out.append((np.array(X), np.linspace(r, r1, seg + 1), k))
        if k >= depth or (stop and rg.random() < stop * k / depth): continue
        m = rg.integers(n[0], n[1] + 1); a0 = rg.uniform(0, 360)
        for j in range(m):
            a = np.radians(rg.uniform(*spread)); ax = np.asarray(flat, float) * (1 if j % 2 else -1) if flat is not None else rot(d, a0 + 360 * j / m + rg.uniform(-25, 25)) @ norm(np.cross(d, [1., 0, 0] if abs(d[0]) < .8 else [0, 0, 1.])); st.append((p, norm(rot(ax, np.degrees(a)) @ d), L * rg.uniform(*ratio), r1 * (rg.uniform(.80, .98) if m > 1 else 1), k + 1))
    return out
def colonize(A, root, di=.5, dk=.08, step=.04, it=400, seed=0, bias=(0, 0, 0)):
    """養分点 A(n,3) を奪い合いながら伸びる枝。戻り値 (節の位置, 親の番号)。葉脈・扇珊瑚・つる・街路に"""
    from scipy.spatial import cKDTree
    A = np.asarray(A, float).copy(); X = [np.asarray(q, float) for q in np.atleast_2d(root)]; par = [-1] * len(X); rg = np.random.default_rng(seed); b = np.asarray(bias, float)
    for _ in range(it):
        if not len(A): break
        T = cKDTree(np.array(X)); d, i = T.query(A); k = d < di
        if not k.any(): break
        D = {}; v = norm(A[k] - np.array(X)[i[k]])
        for j, q in zip(i[k], v): D[j] = D.get(j, 0) + q
        for j, q in D.items(): e = norm(norm(q) + b + rg.normal(0, .08, 3)); X.append(X[j] + e * step); par.append(j)
        d, _ = cKDTree(np.array(X)).query(A); A = A[d > dk]
        if len(X) > 60000: break
    return np.array(X), np.array(par)
def pipes(X, par, r0=.004, p=2.3, rmax=None):
    """根へ向かって枝を束ねて太らせる（ダ・ヴィンチの規則）。戻り値 節の半径"""
    w = np.zeros(len(X)); ch = np.bincount(par[par >= 0], minlength=len(X)); w[ch == 0] = r0 ** p
    for i in range(len(X) - 1, -1, -1):
        if par[i] >= 0: w[par[i]] += w[i]
    r = w ** (1 / p); return np.minimum(r, rmax) if rmax else r
def chains(X, par, R):
    """節の木を、分岐から先端までの線の列 [(点列, 半径, 0)] へほどく"""
    ch = [[] for _ in X]; 
    for i, q in enumerate(par):
        if q >= 0: ch[q].append(i)
    out = []; st = [(i, None) for i, q in enumerate(par) if q < 0]
    while st:
        i, q = st.pop(); L = [q, i] if q is not None else [i]
        while ch[i]:
            c = sorted(ch[i], key=lambda j: -R[j]); st += [(j, i) for j in c[1:]]; i = c[0]; L.append(i)
        if len(L) > 1: out.append((X[L], np.r_[R[L[1]], R[L[1:]]] if q is not None else R[L], 0))
    return out
def tubes(br, n=8, smooth=0):
    """枝→筒の網（速い）。根元は親の中へ沈むので継ぎ目は目立たない"""
    V, I, K, o = [], [], [], 0
    for P, R, k in br:
        if smooth: q = spline(np.c_[P, R, 0 * R], smooth); P, R = q[:, :3], np.maximum(q[:, 3], 1e-5)
        v, i = tube(P, R, max(4, n - k) if n > 6 else n); V.append(v); I.append(i + o); K.append(np.full(len(v), k)); o += len(v)
    return np.concatenate(V), np.concatenate(I), np.concatenate(K)
def skin(br, h, k=.6, pad=3.0):
    """枝→滑らかに融け合う網（場の彫刻。寄りに耐える）。h=格子の細かさ(m)、k=継ぎ目の丸み（半径の倍率）"""
    from sculpt import Clay, bake, polygonize
    c = Clay(); lo, hi = np.full(3, 1e9), np.full(3, -1e9)
    for P, R, _ in br: c.loft(P, np.maximum(R, h * .9), k=max(float(np.mean(R)) * k, h)); lo = np.minimum(lo, (P - R[:, None]).min(0)); hi = np.maximum(hi, (P + R[:, None]).max(0))
    f = bake(c, lo - pad * h, hi + pad * h, h); return polygonize(f)
def threads(name, br, C=None, smooth=0):
    """枝→糸の実体（最も軽い。扇珊瑚・海藻・つるに）"""
    S = [np.c_[P, R] for P, R, _ in br]; S = [spline(q, smooth) for q in S] if smooth else S
    for q in S: q[:, 3] = np.maximum(q[:, 3], 1e-5)
    col = None if C is None else np.concatenate([np.broadcast_to(C(q[:, :3]) if callable(C) else C, (len(q), 3)) for q in S]); curves(name, S, C=col); return name

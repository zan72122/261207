"""姫の焼き出し：体→衣装→髪→眉まつ毛→花冠の位置を計算し、src/princess/base/princess.bin へ量子化して書く。
SKIN_NPZ=素体(顔変形ずみ) CLOTH_BIN=cloth.cpp の実行形式  bake.py 出力.bin"""
import os, sys, json, time, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import body, dress, pose as pp
from scipy.spatial import cKDTree
import bpy
from mathutils.bvhtree import BVHTree
from mathutils import Vector
t0 = time.time(); log = lambda *a: print(f"[{time.time() - t0:5.1f}s]", *a, flush=True)
rng = np.random.default_rng(5); ss = pp.sstep; unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
EYE_C, EYE_R = np.array([.0350, -.1166, 1.5328]), .0166
HM = pp.HEAD_M
def head(p): return body.to_scene(p @ HM[:3, :3].T + HM[:3, 3])
def tri(F): return np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]])
def vnorm(P, T): n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); return unit(np.stack([np.bincount(T.ravel(), np.repeat(n[:, k], 3), minlength=len(P)) for k in range(3)], 1))
def compact(P, T, *A): u, inv = np.unique(T, return_inverse=True); return (P[u], inv.reshape(-1, 3), *[a[u] for a in A])
def clip(P, T, s, *A):
    """スカラー s>=0 の側だけ残す。境目の三角形は正確に切る。戻り値の最後は切り口の辺"""
    P, A = list(P), [list(a) for a in A]; s = list(s); cache, out, edge = {}, [], []
    def cut(a, b):
        k = (min(a, b), max(a, b))
        if k not in cache: w = s[a] / (s[a] - s[b]); cache[k] = len(P); P.append(P[a] * (1 - w) + P[b] * w); s.append(0.0); [q.append(q[a] * (1 - w) + q[b] * w) for q in A]
        return cache[k]
    for t in T:
        i = [v for v in t if s[v] >= 0]
        if len(i) == 3: out.append(t); continue
        if not i: continue
        k = [v >= 0 for v in (s[t[0]], s[t[1]], s[t[2]])]; r = k.index(True) if len(i) == 1 else k.index(False); a, b, c = t[r], t[(r + 1) % 3], t[(r + 2) % 3]
        if len(i) == 1: x, y = cut(a, b), cut(a, c); out.append((a, x, y)); edge.append((x, y))
        else: x, y = cut(a, b), cut(a, c); out += [(x, b, c), (x, c, y)]; edge.append((y, x))
    return (np.array(P), np.array(out), *[np.array(a) for a in A], edge)
def loops(edge):
    """切り口の辺を折れ線へつなぐ。戻り値 [(番号列, 閉じているか)] 長い順"""
    nx = {}; [(nx.setdefault(a, []).append(b), nx.setdefault(b, []).append(a)) for a, b in edge]; seen, out = set(), []
    for a in sorted(nx, key=lambda k: len(nx[k])):          # 端点から先に歩く
        if a in seen: continue
        L = [a]; seen.add(a); c = a
        while True:
            q = [b for b in nx[c] if b not in seen]
            if not q: break
            c = q[0]; seen.add(c); L.append(c)
        out.append((L, len(L) > 2 and a in nx[c]))
    return sorted(out, key=lambda x: -len(x[0]))
def resample(P, m, closed=False):
    P = np.asarray(P, float); Q = np.concatenate([P, P[:1]]) if closed else P; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; u = np.linspace(0, d[-1], m, endpoint=not closed); return np.stack([np.interp(u, d, Q[:, k]) for k in range(3)], 1)
def grid_T(nu, nv, closed=False): i, k = np.meshgrid(np.arange(nu if closed else nu - 1), np.arange(nv - 1)); i, k = i.ravel(), k.ravel(); a = k * nu + i; b = k * nu + (i + 1) % nu; return np.concatenate([np.stack([a, a + nu, b], 1), np.stack([b, a + nu, b + nu], 1)])
def tube(P, r, sides=6, closed=False):
    P = np.asarray(P, float); n = len(P); r = np.broadcast_to(r, (n,)); T = unit(np.roll(P, -1, 0) - np.roll(P, 1, 0)) if closed else unit(np.gradient(P, axis=0)); N = np.zeros_like(P); N[0] = unit(np.cross(T[0], np.cross([.01, 1, .02], T[0])))
    for i in range(1, n): v = N[i - 1] - T[i] * (N[i - 1] @ T[i]); N[i] = unit(v)
    B = np.cross(T, N); a = np.arange(sides) / sides * 2 * np.pi; V = P[:, None] + (N[:, None] * np.cos(a)[None, :, None] + B[:, None] * np.sin(a)[None, :, None]) * r[:, None, None]; X = grid_T(sides, n, True)
    if closed: m = (n - 1) * sides; k = np.arange(sides); X = np.concatenate([X, np.stack([m + k, k, m + (k + 1) % sides], 1), np.stack([m + (k + 1) % sides, k, (k + 1) % sides], 1)])
    return V.reshape(-1, 3), X[:, ::-1]
meshes, strands, points = {}, {}, {}
def put(name, P, T, mask, N=None): P, T, mask = compact(np.asarray(P), np.asarray(T), np.asarray(mask, float)) if N is None else (P, T, mask); meshes[name] = (P, T, vnorm(P, T) if N is None else N, np.clip(mask, 0, 1)); log(name, len(P), "頂点", len(T), "三角形")
def putS(name, P, tint, rad, m): P = np.stack([resample(p, m) for p in P]) if P.shape[1] != m else P; strands[name] = (P, np.clip(tint, 0, 1), rad); log(name, P.shape)

# ------------------------------------------------------------------ 体
d = body.load(); R, F = d["rest"].astype(float), d["F"]
for s_ in (1, -1):      # 上まぶたを眼球に沿って少し下ろし、やわらかい眼差しにする
    v_ = R - EYE_C * [s_, 1, 1]; el = np.degrees(np.arctan2(v_[:, 2], -v_[:, 1])); w_ = ss(6, 20, el) * ss(66, 32, el) * ss(.031, .022, np.linalg.norm(v_, axis=1)) * ss(.0185, .007, np.abs(v_[:, 0])) * (R[:, 1] < -.10); a_ = np.radians(-7.5) * w_; R[:, 1], R[:, 2] = EYE_C[1] + v_[:, 1] * np.cos(a_) + v_[:, 2] * np.sin(a_), EYE_C[2] - v_[:, 1] * np.sin(a_) + v_[:, 2] * np.cos(a_)
P = body.to_scene(body.posed(R, F)); T = tri(F); N = vnorm(P, T); names = pp.nearest_owner_names(R); log("姿勢")
ax, az = np.abs(R[:, 0]), R[:, 1]; torso = (ax < np.interp(R[:, 2], [.86, 1.0, 1.05, 1.10, 1.15, 1.20, 1.30], [.215, .170, .146, .146, .148, .152, .160])) & (R[:, 2] < 1.42)
neck_f = 1.212 + .046 * np.exp(-((ax - .068) / .034) ** 2) + .010 * ss(.09, .15, ax); neck_b = 1.215; fr = ss(.02, -.03, az); NECK = neck_f * fr + neck_b * (1 - fr)          # 胸元の線（ハート形、背は水平）
# ------------------------------------------------------------------ 身頃
sel = torso & (R[:, 2] > .95) & (R[:, 2] < 1.33); tb = T[sel[T].all(1)]; pb, tb, rb, nb, nk = compact(P, tb, R, N, NECK); e = np.concatenate([tb[:, [0, 1]], tb[:, [1, 2]], tb[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); dg = np.maximum(np.bincount(e[:, 0], minlength=len(pb)), 1)[:, None]
q = pb + nb * .006
for it in range(140):      # 張った布：谷は渡り、体からは必ず 5mm 離れる
    a = np.stack([np.bincount(e[:, 0], q[e[:, 1], k], minlength=len(q)) for k in range(3)], 1) / dg; q = q + (a - q) * .6; g = ((q - pb) * nb).sum(1); q += nb * np.maximum(.005 - g, 0)[:, None]
s1 = np.minimum(nk - rb[:, 2], pb[:, 1] - (dress.WAIST_Y - .02)); qv, tv, rv, edge = clip(q, tb, s1, rb); ang = np.arctan2(qv[:, 0], qv[:, 2]); hgt = (qv[:, 1] - 1.06) / .22
put("bodice", qv, tv, np.stack([hgt, ang / (2 * np.pi) + .5, np.zeros(len(qv)), np.ones(len(qv))], 1))
V, TT, o = [], [], 0; points["neckline"] = np.zeros((0, 3)); q0 = qv
for L, cl in loops(edge):
    if len(L) < 12 or q0[L][:, 1].mean() < 1.15: continue
    rim = resample(q0[L], max(12, len(L)), cl)
    for _ in range(4): m_ = (np.roll(rim, 1, 0) + 2 * rim + np.roll(rim, -1, 0)) / 4; rim = m_ if cl else np.concatenate([rim[:1], m_[1:-1], rim[-1:]])
    log("胸元の縁", len(L), cl, rim[0].round(3), rim[-1].round(3)); v, t = tube(rim, .0036, 7, cl); V.append(v); TT.append(t + o); o += len(v); ln = np.linalg.norm(np.diff(rim, axis=0), axis=1).sum(); points["neckline"] = np.concatenate([points["neckline"], resample(rim, max(2, int(ln / .011)), cl)])
v = np.concatenate(V); put("piping", v, np.concatenate(TT), np.tile([.5, .5, 0, 1], (len(v), 1)))
# ------------------------------------------------------------------ スカート（布計算）と花弁の重ね
own = torso & (R[:, 2] > .85) & (R[:, 2] < 1.2); G = dress.skirt(P, own); nv, nu = G.shape[:2]; log("布計算", G.shape)
sm = G.copy()
for _ in range(2): sm[1:-1] = (sm[:-2] + 2 * sm[1:-1] + sm[2:]) / 4; sm = (np.roll(sm, 1, 1) + 2 * sm + np.roll(sm, -1, 1)) / 4
def gn(A): n = np.cross(np.roll(A, -1, 1) - np.roll(A, 1, 1), np.gradient(A, axis=0)); n = unit(n); c = A.mean(1, keepdims=True); return n if (n[4] * (A[4] - c[4])).sum() > 0 else -n
UV = np.stack(np.meshgrid(np.arange(nu) / nu, np.linspace(0, 1, nv)), -1); put("skirt", sm.reshape(-1, 3), grid_T(nu, nv, True), np.stack([UV[..., 1], UV[..., 0], np.zeros((nv, nu)), np.ones((nv, nu))], -1).reshape(-1, 4))
SN = gn(sm)
for _ in range(6): SN = unit((np.roll(SN, 2, 1) + 2 * SN + np.roll(SN, -2, 1)))
def at(A, u, v): u = (u % 1) * nu; v = np.clip(v, 0, 1) * (nv - 1); i, k = np.floor(u).astype(int), np.minimum(np.floor(v).astype(int), nv - 2); f, g = (u - i)[..., None], (v - k)[..., None]; return (A[k, i % nu] * (1 - f) + A[k, (i + 1) % nu] * f) * (1 - g) + (A[k + 1, i % nu] * (1 - f) + A[k + 1, (i + 1) % nu] * f) * g
V, TT, M, o = [], [], [], 0
for lay, (cnt, ln, wd, lift, ph) in enumerate([(7, .66, .118, .010, .02), (7, .43, .112, .021, .092), (9, .21, .078, .031, .05)]):
    for i in range(cnt):
        uc, L = ph + i / cnt + rng.normal(0, .004), ln * rng.uniform(.92, 1.08); a, t = np.meshgrid(np.linspace(-1, 1, 19), np.linspace(0, 1, 30)); hw = wd * (.62 + .38 * ss(0, .5, t)) * np.sqrt(np.clip(1 - np.clip((t - .50) / .50, 0, 1) ** 2.4, .0, 1)); tt = t * L * (1 - .05 * a ** 2 * t) - .018 * np.exp(-(a / .22) ** 2) * ss(.8, 1, t); u = uc + a * hw
        off = lift * ss(0, .12, t) + .010 * np.abs(a) ** 3 * ss(.1, .7, t) + (.030 + .012 * lay) * ss(.55, 1.0, t) ** 2 + .006 * np.cos(a * 4.7 + i) * ss(.3, 1, t) + rng.uniform(0, .004); p = at(sm, u, tt) + at(SN, u, tt) * off[..., None]
        V.append(p.reshape(-1, 3)); TT.append(grid_T(19, 30) + o); o += a.size; M.append(np.stack([t, (a + 1) / 2, np.full_like(t, .2 + .25 * lay), np.full_like(t, rng.random())], -1).reshape(-1, 4))
put("petals", np.concatenate(V), np.concatenate(TT), np.concatenate(M))
# ------------------------------------------------------------------ 花弁の袖（二の腕を巡る二重の花弁）
V, TT, M, o = [], [], [], 0
for s in "LR":
    a0, a1 = dress.j(f"shoulder.{s}"), dress.j(f"elbow.{s}"); D = unit(a1 - a0); ks = np.char.startswith(names.astype(str), f"shoulder.{s}") | np.char.startswith(names.astype(str), f"clavicle.{s}"); base = a0 + D * .045; rel = P - base; along = rel @ D; k = ks & (np.abs(along) < .012) & (np.linalg.norm(rel, axis=1) < .10); X = unit(np.cross(D, [0, 0, 1.0])); Y = np.cross(D, X); th = np.arctan2(rel[k] @ Y, rel[k] @ X); rr = np.linalg.norm(rel[k] - np.outer(along[k], D), axis=1)
    rad = lambda x: np.array([rr[np.abs(np.angle(np.exp(1j * (th - y)))) < .35].max() if (np.abs(np.angle(np.exp(1j * (th - y)))) < .35).any() else np.median(rr) for y in x.ravel()]).reshape(x.shape)
    for lay in range(2):
        for i in range(6):
            a, t = np.meshgrid(np.linspace(-1, 1, 11), np.linspace(0, 1, 14)); L = (.098, .066)[lay] * rng.uniform(.92, 1.08); hw = .64 * (.80 + .3 * ss(0, .5, t)) * np.sqrt(np.clip(1 - np.clip((t - .5) / .5, 0, 1) ** 2.4, 0, 1)); w = (i + .5 * lay) / 6 * 2 * np.pi + a * hw; r = rad(np.linspace(0, 1, 1) * 0 + w[0]) [None] * np.ones_like(w) if False else rad(w); r = r + .008 + .005 * lay + .020 * ss(0, .6, t) + .016 * ss(.6, 1, t) ** 2 + .006 * np.abs(a) ** 3
            p = base + D * ((t * L) - .012)[..., None] + (X * np.cos(w)[..., None] + Y * np.sin(w)[..., None]) * r[..., None]; V.append(p.reshape(-1, 3)); TT.append(grid_T(11, 14) + o); o += a.size; M.append(np.stack([t, (a + 1) / 2, np.full_like(t, .5 + .3 * lay), np.full_like(t, rng.random())], -1).reshape(-1, 4))
    v, t = tube(np.stack([base - D * .012 + (X * np.cos(x) + Y * np.sin(x)) * (float(rad(np.array([x]))[0]) + .008) for x in np.arange(40) / 40 * 2 * np.pi]), .0045, 6, True); V.append(v); TT.append(t + o); o += len(v); M.append(np.tile([0, .5, .95, 1], (len(v), 1)))
put("sleeve", np.concatenate(V), np.concatenate(TT), np.concatenate(M))
# ------------------------------------------------------------------ 腰の帯と、風に流れるリボン
V, TT, M, o = [], [], [], 0; wr = dress.waist_ring(P, own, 96, dress.WAIST_Y, .0135)
h = np.linspace(-1, 1, 7); band = np.stack([wr + np.array([0, .023 * y, 0]) + unit(wr - wr.mean(0)) * (.0045 * (1 - y * y)) for y in h]); 
for r in range(7): band[r] += np.array([0, 0, 0]); 
V.append(band[::-1].reshape(-1, 3)); TT.append(grid_T(96, 7, True) + o); o += 96 * 7; M.append(np.tile([.5, .5, .1, 1], (96 * 7, 1)))
bk = wr[np.argmin(wr[:, 2])]; wd = unit(dress.WIND + np.array([0, -1.0, 0]))
for i, (L, dx, ph) in enumerate([(1.02, .020, .3), (.84, -.022, 1.9), (.30, .05, .9), (.28, -.05, 2.2)]):
    u = np.linspace(0, 1, 44); c = bk + np.array([dx, 0, -.006]) + np.outer(u * L, wd) + np.stack([dx * 2.2 * u + .045 * np.sin(u * 7 + ph) * u, .10 * np.sin(u * 3.1) - .06 * u + .035 * np.sin(u * 9 + ph) * u, -.05 * u + .02 * np.cos(u * 8 + ph) * u], 1)
    if i > 1: a = np.linspace(0, 2 * np.pi, 44); s = np.sign(dx); c = bk + np.stack([s * (.012 + .062 * (1 - np.cos(a)) / 1.0), .030 * np.sin(a) - .02 * (1 - np.cos(a)), -.012 - .018 * (1 - np.cos(a))], 1)
    tg = unit(np.gradient(c, axis=0)); up = unit(np.array([0, 1, 0]) + .5 * np.stack([np.sin(u * 5 + ph), 0 * u, np.cos(u * 6 + ph)], 1) * u[:, None]); sd = unit(up - (up * tg).sum(1, keepdims=True) * tg); w = (.021 if i < 2 else .017) * (1 - .15 * u); p = np.stack([c + sd * (w * y)[:, None] for y in np.linspace(-1, 1, 5)], 1); V.append(p.reshape(-1, 3)); TT.append(grid_T(5, 44) + o); o += 220; M.append(np.stack([np.repeat(u, 5) if i < 2 else np.zeros(220), np.tile(np.linspace(0, 1, 5), 44), np.full(220, .1), np.ones(220)], 1))
put("sash", np.concatenate(V), np.concatenate(TT), np.concatenate(M)); fd = wr[np.argmin(np.abs(np.arctan2(wr[:, 0], wr[:, 2]) - np.radians(-28)))]; points["waistflower"] = np.array([fd + unit((fd - wr.mean(0)) * [1, 0, 1]) * .008])
# ------------------------------------------------------------------ 見える肌だけを残して間引く
vis = ~(torso & (R[:, 2] < NECK - .012)) & (R[:, 2] > .30) & ~((R[:, 2] < 1.0) & (ax < np.interp(R[:, 2], [.3, .8, 1.0], [.25, .235, .20]))); K = T[vis[T].all(1)]; pk, tk, rk = compact(P, K, R)
me = bpy.data.meshes.new("s"); me.from_pydata(pk.tolist(), [], tk.tolist()); ob = bpy.data.objects.new("s", me); bpy.context.scene.collection.objects.link(ob); face = (rk[:, 2] > 1.415) & (rk[:, 1] < -.045) & (np.abs(rk[:, 0]) < .078); vg = ob.vertex_groups.new(name="g"); wgt = np.where(face, .02, np.where(rk[:, 2] > 1.415, 1.0, .55)); [vg.add([int(i)], float(w), "REPLACE") for i, w in enumerate(wgt)]
mo = ob.modifiers.new("d", "DECIMATE"); mo.ratio = .56; mo.vertex_group = "g"; mo.vertex_group_factor = 1.0; ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); pd = np.array([v.co[:] for v in ev.vertices]); td = np.array([p.vertices[:] for p in ev.polygons]); log("間引き", len(pk), "→", len(pd))
kd = cKDTree(P); dd, ii = kd.query(pd); nd = N[ii]; rd = R[ii]
import hair_scalp as hs
qh = rd - hs.HEAD_C; th = np.degrees(np.arccos(np.clip(qh[:, 2] / np.linalg.norm(qh, axis=1), -1, 1))); ph = np.degrees(np.arctan2(qh[:, 0], -qh[:, 1])); scalp = np.where(rd[:, 2] > 1.38, hs.density(th, ph, 7.0), 0)
sx = np.array([.0155, .022, .031, .041, .050, .0572]); sz = np.array([1.5624, 1.5636, 1.5649, 1.5652, 1.5631, 1.5590]); wdh = np.array([.0014, .0027, .0031, .0026, .0017, .0007]); xa = np.abs(rd[:, 0]); bz = np.interp(xa, sx, sz); bw = np.interp(xa, sx, wdh); brow = np.exp(-((rd[:, 2] - bz) / (bw * 1.05)) ** 2) * ss(.0135, .018, xa) * ss(.0595, .054, xa) * (rd[:, 1] < -.06)
# 遮蔽：衣装と肌を合わせて半球へ光線を飛ばす
occ = [("skin", pd, td)] + [(n, *meshes[n][:2]) for n in ("bodice", "sleeve", "sash")]; VV, FF, o = [], [], 0
for _, p, t in occ: VV.append(p); FF.append(t + o); o += len(p)
bvh = BVHTree.FromPolygons(np.concatenate(VV).tolist(), np.concatenate(FF).tolist()); RAY = 20; g = (np.arange(RAY) + .5) / RAY; pa = np.arange(RAY) * 2.39996; hz = np.sqrt(1 - g * .96); hr = np.sqrt(1 - hz ** 2); ao = np.zeros(len(pd))
for i in range(len(pd)):
    n = nd[i]; a = np.cross(n, [0, 1, 0] if abs(n[1]) < .9 else [1, 0, 0]); a /= np.linalg.norm(a) + 1e-9; b = np.cross(n, a); D = (hr * np.cos(pa + i))[:, None] * a + (hr * np.sin(pa + i))[:, None] * b + hz[:, None] * n; og = Vector(pd[i] + n * .0012); hit = 0
    for v in D:
        h = bvh.ray_cast(og, Vector(v), .16)
        if h[0] is not None: hit += 1 - h[3] / .16 * .7
    ao[i] = 1 - hit / RAY
ea = np.concatenate([td[:, [0, 1]], td[:, [1, 2]], td[:, [2, 0]]]); ea = np.concatenate([ea, ea[:, ::-1]]); dg = np.maximum(np.bincount(ea[:, 0], minlength=len(pd)), 1)
for _ in range(3): ao = .4 * ao + .6 * np.bincount(ea[:, 0], ao[ea[:, 1]], minlength=len(pd)) / dg
log("遮蔽", ao.min(), ao.mean()); m = lambda k: d[k][ii]
put("skin", pd, td, np.stack([m("lip"), m("blush"), np.clip(m("lid") * .8 + m("lidedge") * .6, 0, 1), m("lashline"), np.clip(m("under"), 0, 1), np.clip(m("hand"), 0, 1), np.clip(scalp + brow * 0, 0, 1), ao], 1), nd); meshes["skin_brow"] = brow
# ------------------------------------------------------------------ 髪
os.environ.setdefault("SKIN_NPZ", ""); import hair_paths as hp
wl = dress.WIND; wb = np.array([wl[0], -wl[2], wl[1]]); fl = HM[:3, :3].T @ unit(wb); hp.FLOW = fl; log("髪から見た風", np.round(fl, 2))
_lp = hp.lock_params
def lock_params(Rt, r):
    o = _lp(Rt, r); el = np.interp(Rt[:, 2], [1.42, 1.50, 1.58, 1.635], [-1.10, -.86, -.58, -.38]) + r.normal(0, .12, len(Rt)); az = Rt[:, 0] * 3.0 + r.normal(0, .10, len(Rt)); d = hp.unit(np.stack([np.sin(az), np.cos(az), np.sin(el)], -1) + (fl - [0, .914, 0]) * .75); o["dir"] = d; p1 = hp.unit(np.cross(d, [1.0, 0, 0]) + r.normal(0, .25, d.shape)); p1 = hp.unit(p1 - (p1 * d).sum(1, keepdims=True) * d); o["perp1"], o["perp2"] = p1, np.cross(d, p1); o["amp"] *= .80; o["length"] = r.uniform(.60, .86, len(Rt)); return o
hp.lock_params = lock_params; H = hp.build(N=5600, seed=20261225, n_lock=52, n_mid=640); log("髪", H["pos"].shape)
H0 = hp.Head(); a = np.arange(34) / 34 * 2 * np.pi; dirs = np.stack([np.sin(a), -np.cos(a), .92 - .30 * np.cos(a) * -1], -1); dirs = unit(dirs * [1, 1, 1]); c = np.array([0, -.045, 1.515]); r_ = np.linspace(.05, .22, 90); CR = []
for v in dirs: sd, _ = H0.query(c + np.outer(r_, v)); CR.append(c + v * r_[np.argmin(np.abs(sd - .013))])
CR = np.array(CR); CR = (np.roll(CR, 1, 0) + 2 * CR + np.roll(CR, -1, 0)) / 4; _, cn = H0.query(CR); points["crown"] = head(CR); points["crownN"] = unit(body.to_scene(cn @ HM[:3, :3].T))
kc = cKDTree(resample(CR, 400, True))
def tame(S, it=3, lift=.0125):      # 節をならし、花冠の下では頭へ沿わせる
    S = S.copy()
    for _ in range(it): S[:, 1:-1] = .5 * S[:, 1:-1] + .25 * (S[:, :-2] + S[:, 2:])
    X = S.reshape(-1, 3); dd, _ = kc.query(X); i = np.where(dd < .034)[0]; sd, nn = H0.query(X[i]); lim = lift * (.45 + .55 * rng.random(len(i))); w = ss(.034, .018, dd[i]); X[i] -= nn * (np.maximum(sd - lim, 0) * w)[:, None]; S = X.reshape(S.shape); S[:, 2:-1] = .5 * S[:, 2:-1] + .25 * (S[:, 1:-2] + S[:, 3:]); return S
ks = (names != "head"); kb = cKDTree(P[ks]); Pb, Nb = P[ks], N[ks]
def outside(S, mg=.006):       # 首・肩・背中・ドレスにめり込んだ点を外へ押す
    X = S.reshape(-1, 3).copy(); low = X[:, 1] < 1.44
    for _ in range(3): dd, i = kb.query(X[low]); sd = ((X[low] - Pb[i]) * Nb[i]).sum(1); mv = np.where(dd < .09, np.clip(mg - sd, 0, .05), 0); X[low] += Nb[i] * mv[:, None]
    return X.reshape(S.shape)
hr_ = outside(head(tame(H["pos"], 4))); keep = np.linspace(0, H["pos"].shape[1] - 1, 22).round().astype(int); putS("hair", hr_[:, keep], H["tint"], 255 * np.clip(H["rad"][:, 0] / H["rad"][:, 0].max(), .4, 1) / 255, 22)
fz = rng.choice(len(H["fuzz_pos"]), 800, replace=False); putS("fuzz", head(tame(H["fuzz_pos"][fz], 1, .006)), rng.uniform(.35, .75, 800), rng.uniform(.4, .8, 800), 9)
br = [b[rng.choice(len(b), 70, replace=False)] for b in H["braids"]]; br = np.concatenate(br); putS("braid", head(tame(br, 5))[:, np.linspace(0, br.shape[1] - 1, 64).round().astype(int)], rng.uniform(.3, .8, len(br)), rng.uniform(.6, 1, len(br)), 64)
ws = np.concatenate([w[rng.choice(len(w), 16, replace=False)] for w in H["wisps"]]); putS("wisp", outside(head(tame(ws, 6)))[:, np.linspace(0, ws.shape[1] - 1, 30).round().astype(int)], rng.uniform(.45, .9, len(ws)), rng.uniform(.6, 1, len(ws)), 30)
# ------------------------------------------------------------------ 眉・まつ毛
hv = (R[:, 2] > 1.50) & (R[:, 2] < 1.62) & (R[:, 1] < -.05); th_ = T[hv[T].all(1)]; bt = BVHTree.FromPolygons(R.tolist(), th_.tolist()); B, BT = [], []
for s in (1, -1):
    for _ in range(330):
        u = rng.beta(1.35, 1.75); f = lambda y, x=np.linspace(0, 1, 6): np.interp(u, x, y); v = rng.uniform(-1, 1); x0, z0 = f(sx), f(sz) + v * f(wdh); sl = f([.34, .24, .14, -.04, -.40, -.60]); up = np.interp(u, [0, .12, .4, 1], [1.35, .85, .25, -.25]) - v * .45; dv = unit(np.array([1.0, 0, sl * .5 + up + rng.normal(0, .10)])); L = np.interp(u, [0, .3, .8, 1], [.0050, .0074, .0070, .0046]) * rng.uniform(.75, 1.12); pts = []
        for t in np.linspace(0, 1, 6):
            q = np.array([x0, 0, z0]) + (dv * (1 - .65 * t) + unit(np.array([1.0, 0, sl])) * .65 * t) * L * t; h = bt.ray_cast(Vector((s * q[0], -.4, q[2])), Vector((0, 1, 0)))
            if h[0] is None: break
            pts.append(np.array(h[0]) + np.array(h[1]) * (.00025 + .0006 * np.sin(t * 2.5)))
        if len(pts) == 6: B.append(pts); BT.append(rng.random())
putS("brow", head(np.array(B)), np.array(BT), rng.uniform(.7, 1, len(B)), 6)
B = []
for s in (1, -1):
    c = EYE_C * [s, 1, 1]; k = np.where((d["lidedge"] > .985) & (np.sign(R[:, 0]) == s) & (np.linalg.norm(R - c, axis=1) < .032))[0]; q = R[k] - c; an = np.arctan2(q[:, 2], q[:, 0] * s); th = np.linspace(-np.pi, np.pi, 90, endpoint=False); ring = []
    for a in th: w = np.exp(-(np.angle(np.exp(1j * (an - a))) / .06) ** 2) + 1e-12; ring.append((R[k] * w[:, None]).sum(0) / w.sum())
    ring = np.array(ring)
    for _ in range(3): ring = .5 * ring + .25 * (np.roll(ring, 1, 0) + np.roll(ring, -1, 0))
    if s == 1: log("瞼の縁", len(k), (ring - c).min(0), (ring - c).max(0)); points["lidL"] = head(ring)
    else: points["lidR"] = head(ring)
    out = unit((ring - c) * [1, 0, 1]); ra = lambda a, X: (lambda f: X[int(f) % 90] * (1 - f % 1) + X[(int(f) + 1) % 90] * (f % 1))((a + np.pi) / (2 * np.pi) * 90)
    def lash(a, L, up, side, curl):
        o = ra(a, out); p = ra(a, ring) + o * .0008 + np.array([0, -.0007, 0]); pts = [p]
        for t in np.linspace(0, 1, 9)[1:]: dv = unit(np.array([0, -1.0, 0]) * (1 - t * .85) + o * (up + curl * t ** 1.3) + np.array([s, 0, 0]) * side * (.6 + .6 * t)); p = p + dv * L / 8; pts.append(p)
        B.append(pts)
    cl = np.sort((np.arange(24) + rng.uniform(-.35, .35, 24)) / 24); cL = rng.uniform(.84, 1.08, 24)
    for i in range(150): u = (i + rng.uniform(-.4, .4)) / 150; ci = np.argmin(np.abs(cl - u)); lash(np.pi * .965 - u * np.pi * .95, np.interp(u, [0, .2, .55, .82, 1], [.0046, .0074, .0100, .0122, .0096]) * cL[ci] * (1 - 5 * abs(u - cl[ci])) * rng.uniform(.9, 1.05), .02, np.interp(u, [0, .3, .6, 1], [-.35, -.05, .28, .95]) + (cl[ci] - u) * 9 + rng.normal(0, .04), 1.55)
    for i in range(44): u = .12 + .86 * (i + rng.uniform(-.4, .4)) / 44; lash(-np.pi + u * np.pi, np.interp(u, [.1, .6, 1], [.0018, .0036, .0046]) * rng.uniform(.75, 1.1), .18, np.interp(u, [0, .5, 1], [-.25, .15, .75]) + rng.normal(0, .08), .55)
B = np.array(B); putS("lash", head(B), np.r_[np.zeros(150), np.ones(44), np.zeros(150), np.ones(44)], np.ones(len(B)), 9)
# ------------------------------------------------------------------ 花冠の置き場（髪の上を一周。後ろ下がりの輪）と耳飾り
points["eyes"] = np.concatenate([head(np.array([EYE_C * [s, 1, 1] for s in (1, -1)])), body.to_scene((np.array([[0, -1.0, 0], [0, 0, 1.0], [1.0, 0, 0]])) @ HM[:3, :3].T)])   # 左眼, 右眼, 正面, 上, 左
points["hand"] = np.array([dress.j("palm.L"), dress.j("palm.R"), dress.j("middle1.L") if "middle1.L" in pp.GLOBAL_POS else dress.j("palm.L")]); pr = [(s * .073, -.012, 1.482) for s in (1, -1)]; points["ear"] = head(np.array(pr))
# ------------------------------------------------------------------ 書き出し
B, meta = bytearray(), {"meshes": {}, "strands": {}, "points": {k: np.round(v, 5).tolist() for k, v in points.items()}}
def add(a): 
    while len(B) % 4: B.append(0)
    o = len(B); B.extend(a.tobytes()); return o
def oct_(n): n = n / np.abs(n).sum(1, keepdims=True); f = np.where(n[:, 2:3] < 0, (1 - np.abs(n[:, [1, 0]])) * np.where(n[:, :2] >= 0, 1, -1), n[:, :2]); return np.round(f * 32767).astype(np.int16)
brow = meshes.pop("skin_brow")
for k, (p, t, n, mk) in meshes.items():
    lo, hi = p.min(0), p.max(0); c, h = (lo + hi) / 2, float((hi - lo).max() / 2 * 1.0001); q = np.zeros((len(p), 4), np.int16); q[:, :3] = np.round((p - c) / h * 32767); mk = np.pad(mk, ((0, 0), (0, 8 - mk.shape[1]))) if mk.shape[1] < 8 else mk; q[:, 3] = np.round((brow if k == "skin" else np.zeros(len(p))) * 32767)
    vb = np.zeros((len(p), 20), np.uint8); vb[:, :8] = q.view(np.uint8).reshape(-1, 8); vb[:, 8:12] = oct_(n).view(np.uint8).reshape(-1, 4); vb[:, 12:20] = np.round(mk * 255); meta["meshes"][k] = dict(n=len(p), v=add(vb), i=add(t.astype(np.uint16 if len(p) < 65536 else np.uint32)), ni=int(t.size), u32=len(p) >= 65536, c=c.tolist(), h=h)
for k, (p, tn, rd_) in strands.items():
    lo, hi = p.min((0, 1)), p.max((0, 1)); c, h = (lo + hi) / 2, float((hi - lo).max() / 2 * 1.0001); meta["strands"][k] = dict(n=p.shape[0], m=p.shape[1], p=add(np.round((p - c) / h * 32767).astype(np.int16)), a=add(np.stack([np.round(tn * 255), np.round(rd_ * 255), rng.integers(0, 256, len(p)), rng.integers(0, 256, len(p))], 1).astype(np.uint8)), c=c.tolist(), h=h)
js = json.dumps(meta).encode(); js += b" " * (-len(js) % 4); import zlib; open(sys.argv[1], "wb").write(zlib.compress(np.array([0x50524e43, len(js)], np.uint32).tobytes() + js + bytes(B), 9)); log("書き出し", (8 + len(js) + len(B)) / 1e6, "MB")
if len(sys.argv) > 2:
    import look; from PIL import Image; Q, NN, CC = [], [], []
    col = dict(skin=(.95, .78, .68), bodice=(.95, .82, .85), piping=(.9, .75, .5), skirt=(.96, .86, .84), petals=(.95, .62, .72), sleeve=(.95, .66, .74), sash=(.75, .45, .6))
    for k, (p, t, n, mk) in meshes.items():
        w = rng.dirichlet([1, 1, 1], len(t) * 3); q = (p[np.repeat(t, 3, 0)] * w[..., None]).sum(1); m = (n[np.repeat(t, 3, 0)] * w[..., None]).sum(1); Q += [q, q]; NN += [m, -m]; CC += [np.tile(col[k], (len(q), 1)), np.tile(np.array(col[k]) * .6, (len(q), 1))]
    for k, (p, tn, _) in strands.items():
        if k in ("fuzz",): continue
        q = np.concatenate([p[:, :-1] * (1 - f) + p[:, 1:] * f for f in np.linspace(0, 1, 9)[:-1]], 1).reshape(-1, 3); Q.append(q); NN.append(np.tile([.5, .4, .7], (len(q), 1))); CC.append(np.tile((.88, .70, .42) if k in ("hair", "braid", "wisp") else (.3, .2, .15), (len(q), 1)))
    q = points["crown"]; Q.append(q.repeat(60, 0) + rng.normal(0, .006, (len(q) * 60, 3))); NN.append(np.tile([.3, .5, .8], (len(q) * 60, 1))); CC.append(np.tile((1, .5, .6), (len(q) * 60, 1)))
    Q, NN, CC = map(np.concatenate, (Q, NN, CC)); Image.fromarray(np.concatenate([look.splat(Q, NN, CC, a, span=2.0, w=640) for a in (-22, 60, 180)] + [look.splat(Q, NN, CC, -22, span=.52, cy=1.50, cx=0, w=840)], 1)).save(sys.argv[2])

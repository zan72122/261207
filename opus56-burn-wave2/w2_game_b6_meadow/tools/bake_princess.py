"""姫の焼き直し：B6 本体の姫（姿勢が焼き付いた princess.bin）を、骨で動かせる基本姿勢へ戻し、重みを付けて書き出す。
python3 tools/bake_princess.py <w2_webgpu_petal_meadow のフォルダ> <出力フォルダ>
出力は raw（後段の tools/pack_princess.mjs が間引きと量子化をする）"""
import sys, os, json, zlib, struct, numpy as np
SRC, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
sys.path.insert(0, os.path.join(SRC, "tools/princess")); import pose as pp
from scipy.spatial import cKDTree
ss = pp.sstep; unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12); rng = np.random.default_rng(6)
raw = zlib.decompress(open(os.path.join(SRC, "src/princess/base/princess.bin"), "rb").read()); n = struct.unpack("<II", raw[:8])[1]; meta = json.loads(raw[8:8 + n]); B = raw[8 + n:]
toP = lambda p: np.stack([p[..., 0], -p[..., 2], p[..., 1]], -1)   # y上+z前 → 姿勢計算の座標（z上 -y前）
toS = lambda p: np.stack([p[..., 0], p[..., 2], -p[..., 1]], -1)
def octd(f): f = f / 32767.; v = np.stack([f[:, 0], f[:, 1], 1 - np.abs(f).sum(1)], 1); k = v[:, 2] < 0; t = (1 - np.abs(v[k][:, [1, 0]])) * np.where(v[k][:, :2] >= 0, 1, -1); v[k, :2] = t; return unit(v)
def mesh(k):
    m = meta["meshes"][k]; v = np.frombuffer(B, np.uint8, m["n"] * 20, m["v"]).reshape(-1, 20); p = v[:, :8].copy().view(np.int16).reshape(-1, 4) / 32767.; N = octd(v[:, 8:12].copy().view(np.int16).reshape(-1, 2).astype(float)); I = np.frombuffer(B, np.uint32 if m["u32"] else np.uint16, m["ni"], m["i"]).reshape(-1, 3).astype(np.int64); return p[:, :3] * m["h"] + m["c"], N, I, np.concatenate([v[:, 12:20] / 255., p[:, 3:4]], 1)
def strand(k): m = meta["strands"][k]; p = np.frombuffer(B, np.int16, m["n"] * m["m"] * 3, m["p"]).reshape(m["n"], m["m"], 3) / 32767. * m["h"] + m["c"]; a = np.frombuffer(B, np.uint8, m["n"] * 4, m["a"]).reshape(-1, 4) / 255.; return p, a
# ---------------- 重み：指と手のひらは手首へまとめる
KEEP = ["pelvis", "spine1", "chest", "upperchest", "neck", "head", "clavicle.L", "shoulder.L", "elbow.L", "wrist.L", "clavicle.R", "shoulder.R", "elbow.R", "wrist.R", "hip.L", "knee.L", "ankle.L", "hip.R", "knee.R", "ankle.R"]
def fold(o):
    while o not in KEEP: o = pp.PARENT[o]
    return KEEP.index(o)
own2keep = np.array([fold(o) for o in pp._OWNERS])
def blendDQ(p0, idx, w):
    q0, qe = pp._Q0[idx], pp._QE[idx]; s = np.sign((q0 * q0[:, :1]).sum(-1))[..., None]; s = np.where(s == 0, 1., s); a = (w[..., None] * s * q0).sum(1); b = (w[..., None] * s * qe).sum(1); n_ = np.linalg.norm(a, axis=1, keepdims=True) + 1e-12; return a / n_, b / n_
def qrot(q, v): u = q[:, 1:]; return v + 2 * np.cross(u, np.cross(u, v) + q[:, :1] * v)
def skin(p0, torso=False):
    idx, w = pp.skin_weights(p0, torso_only=torso); a, b = blendDQ(p0, idx, w); t = 2 * pp.qmul(b, np.concatenate([a[:, :1], -a[:, 1:]], -1))[:, 1:]; return qrot(a, p0) + t, a, idx, w
def unpose(P, torso=False, bones=None):
    """姿勢後の点 → 基本姿勢。候補の骨ごとに戻して、一番つじつまの合う所から反復で詰める"""
    p = toP(P); best = np.full(len(p), 1e9); X = p.copy()
    for o in (bones or pp._OWNERS):
        c = (p - pp.BONE_T[o]) @ pp.BONE_R[o]; f, *_ = skin(c, torso); e = np.linalg.norm(f - p, axis=1); k = e < best; best[k] = e[k]; X[k] = c[k]
    for it in range(40):
        f, a, _, _ = skin(X, torso); d = p - f; X = X + 0.8 * qrot(a * [1, -1, -1, -1], d)
    f, a, idx, w = skin(X, torso); e = np.linalg.norm(f - p, axis=1); print("  戻し誤差 mm 平均 %.2f 最大 %.2f" % (e.mean() * 1e3, e.max() * 1e3)); return X, a
def keepw(X, torso=False):
    idx, w = pp.skin_weights(X, torso_only=torso); W = np.zeros((len(X), len(KEEP))); np.add.at(W, (np.arange(len(X))[:, None], own2keep[idx]), w); return W
def top4(W): i = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, i, 1); return i.astype(np.uint8), w / w.sum(1, keepdims=True)
out = {"bones": KEEP, "parent": [KEEP.index(pp.PARENT[b]) if pp.PARENT[b] else -1 for b in KEEP], "rest": {b: toS(pp.REST[b]).round(5).tolist() for b in KEEP}, "toe": {s: toS(pp.REST["toe." + s]).round(5).tolist() for s in "LR"}, "parts": {}}
HM = pp.HEAD_M; unhead = lambda P: toS((toP(P) - HM[:3, 3]) @ HM[:3, :3]); unheadv = lambda N: toS(toP(N) @ HM[:3, :3])
npz = {}
def put(k, X, N, I, A, W): i, w = top4(W); npz[k + "_p"], npz[k + "_n"], npz[k + "_i"], npz[k + "_a"], npz[k + "_bi"], npz[k + "_bw"] = toS(X).astype(np.float32), toS(N).astype(np.float32), I.astype(np.uint32), A.astype(np.float32), i, w.astype(np.float32)
# ---------------- 肌
P, N, I, A = mesh("skin"); print("skin", len(P), len(I)); X, a = unpose(P); N0 = qrot(a * [1, -1, -1, -1], toP(N)); W = keepw(X)
# 指：伸びきった基本姿勢から、軽く丸めた自然な手へ（指の骨で一度だけ曲げる）
R0 = pp.REST
def curl_hand(X, N0):
    X, N0 = X.copy(), N0.copy(); idx, w = pp.skin_weights(X); names = np.array(pp._OWNERS, object)
    for s, sg in (("L", 1), ("R", -1)):
        fwd = unit(R0[f"palm.{s}"] - R0[f"wrist.{s}"]); lat = unit(np.array([1., 0, 0]) - fwd * fwd[0]) * sg; up = np.cross(fwd, lat); ax = -lat if False else lat
        G = {f"palm.{s}": (np.eye(3), np.zeros(3))}
        for nm, cs in (("index", (14, 20, 14)), ("middle", (20, 26, 18)), ("ring", (26, 30, 20)), ("pinky", (30, 32, 22)), ("thumb", (4, 14, 12))):
            pr = f"palm.{s}"
            for i, c in enumerate(cs, 1): j = f"{nm}{i}.{s}"; Rp, tp = G[pr]; Rl = pp.rotmat(ax, c * sg * (-1)); R = Rp @ Rl; t = Rp @ R0[j] + tp - R @ R0[j]; G[j] = (R, t); pr = j
        Rm = np.tile(np.eye(3), (len(names), 1, 1)); Tm = np.zeros((len(names), 3))
        for k_, o in enumerate(names):
            if o in G: Rm[k_], Tm[k_] = G[o]
        hand = np.isin(names[idx], list(G)).any(1) & (X[:, 0] * sg > 0); x = X[hand]; wi, ii = w[hand], idx[hand]; X[hand] = np.einsum("nk,nkij,nj->ni", wi, Rm[ii], x) + np.einsum("nk,nki->ni", wi, Tm[ii]); N0[hand] = unit(np.einsum("nk,nkij,nj->ni", wi, Rm[ii], N0[hand]))
    return X, N0
X, N0 = curl_hand(X, N0)
# まばたき：上まぶたを眼球の中心まわりに下ろす重み
EYE = np.array([.0350, -.1166, 1.5328]); lid = np.zeros(len(X))
for s in (1, -1): v = X - EYE * [s, 1, 1]; el = np.degrees(np.arctan2(v[:, 2], -v[:, 1])); d = np.linalg.norm(v, axis=1); lid = np.maximum(lid, ss(2, 14, el) * ss(78, 40, el) * ss(.034, .0235, d) * ss(.0225, .012, np.abs(v[:, 0])) * (X[:, 1] < -.10))
put("skin", X, N0, I, np.concatenate([A, lid[:, None]], 1), W)
# ---------------- 身頃・縁
for k in ("bodice", "piping"): P, N, I, A = mesh(k); print(k, len(P)); X, a = unpose(P, True); put(k, X, qrot(a * [1, -1, -1, -1], toP(N)), I, A, keepw(X, True))
# ---------------- 袖：肩の骨について動く
P, N, I, A = mesh("sleeve"); print("sleeve", len(P)); X = toP(P).copy(); N0 = toP(N).copy(); W = np.zeros((len(P), len(KEEP)))
for s, sg in (("L", 1), ("R", -1)):
    k = P[:, 0] * sg > 0; X[k] = (toP(P[k]) - pp.BONE_T[f"shoulder.{s}"]) @ pp.BONE_R[f"shoulder.{s}"]; N0[k] = toP(N[k]) @ pp.BONE_R[f"shoulder.{s}"]; a0, a1 = R0[f"shoulder.{s}"], R0[f"elbow.{s}"]; t = ((X[k] - a0) @ (a1 - a0)) / ((a1 - a0) @ (a1 - a0)); w = ss(-.05, .28, t) * .55 + .45; W[k, KEEP.index(f"shoulder.{s}")] = w; W[k, KEEP.index(f"clavicle.{s}")] = 1 - w
put("sleeve", X, N0, I, A, W)
# ---------------- 目・まつ毛・眉（頭の骨に固定）
E = np.array(meta["points"]["eyes"]); out["eyes"] = np.concatenate([unhead(E[:2]), unheadv(E[2:])]).round(5).tolist(); out["crown"] = unhead(np.array(meta["points"]["crown"])).round(5).tolist(); out["crownN"] = unheadv(np.array(meta["points"]["crownN"])).round(5).tolist(); out["ear"] = unhead(np.array(meta["points"]["ear"])).round(5).tolist()
npz["neck_p"] = toS(unpose(np.array(meta["points"]["neckline"]), True)[0]).astype(np.float32)
for k in ("brow", "lash", "braid"): p, a = strand(k); npz[k + "_s"], npz[k + "_sa"] = unhead(p).astype(np.float32), a.astype(np.float32)
# ---------------- 髪：風に流れる形 A（本体のまま）と、背中へ下りる形 B（重力と体への当たりで解く）
p, a = strand("hair"); H = unhead(p); print("hair", H.shape)
sk = toS(X * 0 + X) if False else npz["skin_p"]; body_p = np.concatenate([npz["skin_p"], npz["bodice_p"], npz["sleeve_p"]]); body_n = np.concatenate([npz["skin_n"], npz["bodice_n"], npz["sleeve_n"]])
hand = (np.abs(body_p[:, 0]) > .19) & (body_p[:, 1] < 1.25); tree = cKDTree(body_p[~hand]); bn = body_n[~hand]; bp = body_p[~hand]
# 頭の丸みに沿って後ろへ流れ、耳の後ろを回り、背中へゆるく波打って下りる
HC, HR = np.array([0, 1.535, .008]), np.array([.083, .098, .108])
tk = (~hand) & (np.abs(body_p[:, 0]) < .19) & (body_p[:, 1] < 1.45) & (body_p[:, 1] > .98); bk_ = body_p[tk]
gy, gx = np.linspace(.98, 1.44, 24), np.linspace(-.18, .18, 19); ZB = np.zeros((24, 19))
for i_, y_ in enumerate(gy):
    for j_, x_ in enumerate(gx): k_ = np.hypot(bk_[:, 1] - y_, bk_[:, 0] - x_) < .028; ZB[i_, j_] = bk_[k_, 2].min() if k_.any() else np.nan
for j_ in range(19): v_ = ZB[:, j_]; ok = ~np.isnan(v_); ZB[:, j_] = np.interp(np.arange(24), np.where(ok)[0], v_[ok]) if ok.any() else -.06
from scipy.ndimage import gaussian_filter, map_coordinates
ZB = np.minimum(ZB, gaussian_filter(ZB, 1.2)); ZB = np.minimum(ZB, -.062); ZB = np.minimum.accumulate(ZB[::-1], 0)[::-1]; ZB = gaussian_filter(ZB, 1.4)   # 一番張り出した所からは、まっすぐ下りる
def zback(x, y): return map_coordinates(ZB, [np.clip((y - .98) / (1.44 - .98) * 23, 0, 23), np.clip((x + .18) / .36 * 18, 0, 18)], order=1)
def rel(S0, a_):
    n_, m = S0.shape[:2]; L = np.linalg.norm(np.diff(S0, axis=1), axis=2).sum(1); r = S0[:, 0]; q = (r - HC) / HR; lay = np.clip(.5 + .5 * q[:, 1] + .35 * q[:, 2], 0, 1) * .8 + .2 * rng.random(n_)   # 前と上の毛ほど外側の層
    cl = cKDTree(r).query(r[rng.permutation(n_)[:90]])[1]; own = cKDTree(r[cl]).query(r)[1]; ph = rng.random(90)[own] * 6.28 + rng.normal(0, .35, n_); am = (.009 + .013 * rng.random(90))[own]
    Lb = np.clip(L * .80, .10, .60 + .12 * rng.random(90)[own]) * rng.uniform(.95, 1.03, n_); ns = 160; h = Lb / ns; P = r.copy(); out = [P.copy()]; d = unit(S0[:, 1] - S0[:, 0]); x0 = None
    e0 = np.linalg.norm(q, axis=1); lift = np.maximum(e0, 1.0)
    for k in range(ns):
        s = (k + 1) / ns; z, y, x = P[:, 2], P[:, 1], P[:, 0]; dn = ss(.050, -.075, z) * ss(1.66, 1.60, y); dn = np.maximum(dn, ss(1.47, 1.43, y)); dn = np.maximum(dn, .16 + .10 * ss(.05, .08, np.abs(x)))
        w = np.stack([-x * .4 * (1 - dn) + np.clip(x / .07, -1, 1) * .16 * ss(1.46, 1.36, y) * ss(1.1, 1.2, y), -dn, -(1 - dn) - .10 * dn], 1); d = unit(d * (.72 + .14 * ss(0, .2, s)) + unit(w) * (.28 - .14 * ss(0, .2, s))); P = P + d * h[:, None]
        t = ss(0, .30, s); u = (P - HC) / HR; el = np.linalg.norm(u, axis=1); tgt = np.minimum(e0 + .004 + 1.2 * s, 1.03 + (.05 + .16 * lay) * t); low = ss(1.50, 1.455, P[:, 1]); k_ = (el < tgt) & (low < 1); P = np.where(k_[:, None], HC + u / el[:, None] * HR * (el + (tgt - el) * np.clip(1 - low, 0, 1) * .8)[:, None], P)
        u = (P - HC) / HR; el = np.linalg.norm(u, axis=1); k_ = (el > tgt + .03) & (low < 1); P = np.where(k_[:, None], HC + u / el[:, None] * HR * (el + (tgt + .03 - el) * np.clip(1 - low, 0, 1) * .35)[:, None], P)
        neck = ss(1.50, 1.42, P[:, 1]); zb = np.where(P[:, 1] < 1.44, zback(P[:, 0], P[:, 1]), -.066) - .012 - .034 * lay; f = neck * .22; P[:, 2] = np.where(P[:, 2] > zb, P[:, 2] + (zb - P[:, 2]) * f, P[:, 2] + (zb - P[:, 2]) * f * .30)
        lim = .150 * (1 - .22 * ss(.55, 1, s)); ex = np.abs(P[:, 0]) - lim; P[:, 0] -= np.sign(P[:, 0]) * np.maximum(ex, 0) * .12 * neck; out.append(P.copy())
    O = np.stack(out, 1); s = np.linspace(0, 1, ns + 1)[None]; g = ss(.28, .75, s); O[..., 0] += am[:, None] * g * np.sin(s * 15.5 + ph[:, None]); O[..., 2] += am[:, None] * .8 * g * np.sin(s * 15.5 + ph[:, None] + 1.4)
    for _ in range(10): O[:, 2:-1] = .5 * O[:, 2:-1] + .25 * (O[:, 1:-2] + O[:, 3:])
    return O
# 束：根もとが近い線をまとめ、代表の線を選ぶ（根もとの分布を保つ）
NC = 1500; r0 = H[:, 0]; pick = [int(rng.integers(len(H)))]; dmin = np.linalg.norm(r0 - r0[pick[0]], axis=1)
nrand = 700; perm = rng.permutation(len(H))[:nrand].tolist(); pick = perm; dmin = cKDTree(r0[pick]).query(r0)[0]
while len(pick) < NC: k = int(np.argmax(dmin * (.6 + .4 * rng.random(len(H))))); pick.append(k); dmin = np.minimum(dmin, np.linalg.norm(r0 - r0[k], axis=1))
H, a = H[pick], a[pick]; m2 = 18
def resamp(S, m):
    o = np.zeros((len(S), m, 3)); 
    for i, q in enumerate(S): d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; u = np.linspace(0, 1, m) ** 1.15 * d[-1]; o[i] = np.stack([np.interp(u, d, q[:, k]) for k in range(3)], 1)
    return o
A_ = resamp(H, m2); sm = resamp(rel(A_, a), m2)
# 生え際から後ろへ流れる毛が頭の丸みの内側へもぐらないよう、皮膚の表面から少し浮かせる（耳のまわりは除く）
hk = (npz["skin_p"][:, 1] > 1.46) & ~((np.abs(npz["skin_p"][:, 0]) > .064) & (npz["skin_p"][:, 1] < 1.556) & (npz["skin_p"][:, 2] < .040)); hp, hn = npz["skin_p"][hk], npz["skin_n"][hk]; ht = cKDTree(hp); sk_ = np.linspace(0, 1, m2)[None]; up_ = np.random.default_rng(3).random(len(sm))[:, None]
for it in range(5):
    d_, i_ = ht.query(sm.reshape(-1, 3), k=4); w_ = 1 / (d_ + 1e-4); w_ /= w_.sum(1, keepdims=True); n_ = unit((hn[i_] * w_[..., None]).sum(1)); sd = ((sm.reshape(-1, 3) - (hp[i_] * w_[..., None]).sum(1)) * n_).sum(1).reshape(sm.shape[:2])
    lf = .0010 + (.0065 + .0060 * up_) * ss(0, .22, sk_); on = ss(1.468, 1.492, sm[..., 1]) * ss(.13, .04, d_[:, 0].reshape(sm.shape[:2])); on[:, 0] = 0; ps = np.maximum(lf - sd, 0) * on; sm = sm + n_.reshape(sm.shape) * ps[..., None]
    if it < 4: sm[:, 2:-1] = .6 * sm[:, 2:-1] + .2 * (sm[:, 1:-2] + sm[:, 3:])
npz["hairA"], npz["hairB"], npz["hair_a"] = A_.astype(np.float32), sm.astype(np.float32), a.astype(np.float32); print("髪B 範囲", sm.min((0, 1)), sm.max((0, 1)))
# ---------------- 腰の輪（スカートの付け根。基本姿勢）
Q = npz["bodice_p"]; k = np.abs(Q[:, 1] - 1.075) < .014; q = Q[k]; c = q.mean(0); an = np.arctan2(q[:, 0] - c[0], q[:, 2] - c[2]); r = np.hypot(q[:, 0] - c[0], q[:, 2] - c[2]); t = np.arange(64) / 64 * 2 * np.pi; R = np.array([np.max(r[np.abs(np.angle(np.exp(1j * (an - x)))) < .14]) for x in t])
for _ in range(6): R = (np.roll(R, 1) + 2 * R + np.roll(R, -1)) / 4
out["waist"] = {"c": c.round(5).tolist(), "r": R.round(5).tolist()}; print("腰", c, R.min(), R.max())
np.savez(os.path.join(OUT, "princess_raw.npz"), **npz); json.dump(out, open(os.path.join(OUT, "princess_raw.json"), "w")); print({k: v.shape for k, v in npz.items()})

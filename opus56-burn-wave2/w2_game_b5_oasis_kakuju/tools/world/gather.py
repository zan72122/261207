"""原版の区画（原型＋配置）を、ゲームの網に作り替える：折り目つき法線 → 段階ごとの間引き → 置いた場所の座標へ。
使い方: python gather.py <b5フォルダ> <作業フォルダ> <区画>   → work/geo_<区画>.npz, work/obj_<区画>.json
触れる相手（群）は、名前つきの物とその部品（戸・窓・灯り…）、そして名前のない散らし物も1つずつ"""
import sys, os, json, ctypes as C, numpy as np, time, zlib
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..')); import mo
B5, OUT, Z = sys.argv[1:4]; L = C.CDLL(os.path.join(OUT, 'libbake.so')); fp = lambda a: a.ctypes.data_as(C.POINTER(C.c_float)); ip = lambda a: a.ctypes.data_as(C.POINTER(C.c_int))
MATS = json.load(open(os.path.join(HERE, 'mats.json'))); MI = {m: i for i, m in enumerate(MATS)}
ERR = [.0065, .015, .034, .085, .26, .75, 1.9]; TH = [0, 9.5, 30, 92, 215, 530, 1160]; CAM = 82.  # 目の動ける範囲（±CAM m）から見た1画素ほどの誤差
FOL = {'crop','palm_leaf', 'palm_dry', 'leaf_green', 'leaf_silver', 'reed', 'grass_dry', 'flower_pink', 'flower_white', 'flower_violet', 'rope'}
DOORM = {'wood', 'wood_dark', 'wood_pale', 'iron', 'gold', 'copper', 'gold_old', 'cloth_red', 'cloth_teal', 'cloth_saffron', 'cloth_cream', 'cloth_stripe', 'cloth_stripe_teal', 'cloth_violet', 'cloth_rose', 'plaster_sky', 'tile_blue', 'tile_turq'}
WINM = {'glass_warm', 'glass_rose', 'glass_teal', 'wood', 'wood_dark', 'wood_pale', 'gold', 'iron', 'shade', 'copper'}; LAMPM = {'lamp_glow', 'flame', 'star_glow', 'iron', 'gold', 'copper', 'gold_old', 'glass_warm', 'glass_rose', 'glass_teal', 'wood_dark', 'rope'}; WATM = {'pool'}
d = os.path.join(B5, 'zones', Z, 'out'); A = np.load(os.path.join(d, 'geo.npz')); names = json.load(open(os.path.join(d, 'mats.json'))); LST = json.load(open(os.path.join(d, 'list.json'))); SEM = json.load(open(os.path.join(d, 'sem.json'))); t0 = time.time()
def eul(a, b, c): ca, sa, cb, sb, cc, sc = np.cos(a), np.sin(a), np.cos(b), np.sin(b), np.cos(c), np.sin(c); return np.array([[cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa], [sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa], [-sb, cb * sa, cb * ca]])
sem_of = {}; k = 0
for n, i, sid, np_ in LST: assert SEM[k]['id'] == sid; sem_of[(n, i)] = SEM[k:k + 1 + np_]; k += 1 + np_
assert k == len(SEM)
def okt(n): s = np.abs(n).sum(1, keepdims=True); q = n / np.maximum(s, 1e-9); x, y = q[:, 0].copy(), q[:, 1].copy(); m = q[:, 2] < 0; x2 = (1 - np.abs(y)) * np.where(x >= 0, 1, -1); y2 = (1 - np.abs(x)) * np.where(y >= 0, 1, -1); return np.stack([np.where(m, x2, x), np.where(m, y2, y)], 1)
OBJ, INST, stat = [], [], {}; KEEP = {}
for n in names:
    P, F, M, T, X = [A[n + '|' + q] for q in 'PFMTX']; F = F.astype('i4'); r2 = (X[:, :2] ** 2).sum(1); X = X.astype('f8'); X[:, 2] -= r2 / (2 * 6.371e6)
    ar = np.linalg.norm(np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]), axis=1); F, M = F[ar > 1e-9], M[ar > 1e-9]
    if not len(F): continue
    if n.startswith('cairn'):  # 積んだ石のすき間を詰める：上の石を順に下ろして、少し重ねる
        _, wi = np.unique(np.round(P / 2e-5).astype('i8'), axis=0, return_inverse=True); wf = wi.ravel()[F]; ncc, lc = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[wf[:, 0], wf[:, 1]], np.r_[wf[:, 1], wf[:, 2]])), shape=(int(wi.max()) + 1,) * 2), directed=False); lc = lc[wi.ravel()]; P = P.copy(); top_ = None; dn_ = 0.
        for c in sorted(range(ncc), key=lambda c: P[lc == c][:, 2].min()):
            m_ = lc == c; lo_, hi_ = P[m_][:, 2].min() - dn_, P[m_][:, 2].max() - dn_
            if top_ is not None and lo_ > top_ - .12 * (hi_ - lo_): g_ = lo_ - (top_ - .14 * (hi_ - lo_)); dn_ += g_; hi_ -= g_
            P[m_, 2] -= dn_; top_ = hi_ if top_ is None else max(top_, hi_)
    mats = names[n]; mid = np.array([MI.get(m if isinstance(m, str) else 'adobe', 0) for m in mats], 'i4')[np.clip(M, 0, len(mats) - 1)]; ctr = (P.min(0) + P.max(0)) / 2; rad = float(np.linalg.norm(P.max(0) - P.min(0)) / 2); sc = float(np.median(np.abs(X[:, 6:9])))
    # 部品（戸・窓・灯り）を面ごとに見分ける。最初に置いた物の部品の箱を、原型の座標へ戻して使う
    fp_ = np.zeros(len(F), 'i4'); S0 = sem_of.get((n, 0)); nparts = len(S0) - 1 if S0 else 0; fc = P[F].mean(1)
    if nparts:
        R0 = eul(*X[0, 3:6]); w = (fc * X[0, 6:9]) @ R0.T + X[0, :3]; w[:, 2] += 0; nm = np.array(MATS)[mid]
        for q, e in enumerate(S0[1:], 1):
            ty, bx = e['type'], e['bounds']; a = np.radians(e['yaw_deg']); u = w - np.array(e['position']) + [0, 0, r2[0] / (2 * 6.371e6)]; ux, uy = u[:, 0] * np.cos(a) + u[:, 1] * np.sin(a), -u[:, 0] * np.sin(a) + u[:, 1] * np.cos(a); tol = .10 if ty == 'window' else .07; pad = .12 if ty in ('door', 'window') else tol; ok = (np.abs(ux) < bx[0] / 2 + tol) & (np.abs(uy) < bx[2] / 2 + pad) & (np.abs(u[:, 2]) < bx[1] / 2 + tol) & (fp_ == 0); S = {'door': DOORM, 'window': WINM, 'lamp': LAMPM, 'water': WATM}.get(ty)
            if S: ok &= np.isin(nm, list(S))
            elif ty == 'character' or e['id'].endswith(('.use', '.counter', '.talk', '.body', '.pet')): ok &= False
            fp_[ok] = q
        for q, e in enumerate(S0[1:], 1):
            if e['type'] == 'lamp' and not (fp_ == q).any(): fp_[(fp_ == 0) & np.isin(nm, ['lamp_glow', 'flame', 'star_glow'])] = q
    # 溶接（位置・材質・部品が同じ点を1つに）。間引いてから、段ごとに折り目つき法線を付け直す
    q = np.round(P / 2e-5).astype('i8'); fl = F.ravel(); key = np.stack([q[fl, 0], q[fl, 1], q[fl, 2], np.repeat(mid, 3), np.repeat(fp_, 3)], 1); _, fi, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); F0 = inv.ravel().reshape(-1, 3); F0 = F0[(F0[:, 0] != F0[:, 1]) & (F0[:, 1] != F0[:, 2]) & (F0[:, 0] != F0[:, 2])]; VP, VM, VQ = P[fl[fi]], np.repeat(mid, 3)[fi], np.repeat(fp_, 3)[fi]; VT = np.bincount(inv.ravel(), np.nan_to_num(T[fl].astype('f8'))) / np.bincount(inv.ravel()); _, wid0 = np.unique(np.round(VP / 2e-5).astype('i8'), axis=0, return_inverse=True); wid0 = wid0.ravel()
    def finish(f, W=None):
        """網 1段ぶん：法線を付け、（点, 法線）が同じ角をまとめる"""
        W = VP if W is None else W
        if not len(f): return dict(P=VP[:0], N=VP[:0], M=VM[:0], T=VT[:0], Q=VQ[:0], F=f)
        N = np.zeros((len(f) * 3, 3), 'f4'); Pc, Fc, w = np.ascontiguousarray(W, 'f4'), np.ascontiguousarray(f, 'i4'), np.ascontiguousarray(wid0, 'i4'); L.crease(fp(Pc), ip(w), int(w.max()) + 1, ip(Fc), len(f), C.c_float(np.cos(np.radians(42))), fp(N)); c = f.ravel(); nq = np.round(N * 40).astype('i8') + 64; k = ((c.astype('i8') << 24) | (nq[:, 0] << 16) | (nq[:, 1] << 8) | nq[:, 2]); _, fi, inv = np.unique(k, return_index=True, return_inverse=True); return dict(P=W[c[fi]], N=N[fi], M=VM[c[fi]], T=VT[c[fi]], Q=VQ[c[fi]], F=inv.ravel().reshape(-1, 3))
    # 必要な段だけ作る：置いた場所のうち、いちばん近い所の段から
    dd = np.maximum(0, np.hypot(np.maximum(np.abs(X[:, 0]) - CAM, 0), np.maximum(np.abs(X[:, 1]) - CAM, 0)) - rad * sc); base = np.array([max(k for k, e in enumerate(TH) if e <= q) for q in dd]); lv = {}
    ty0 = S0[0]['type'] if S0 else 'scatter'; fine = .55 if ty0 in ('character', 'animal') else .6 if rad * sc < .5 else 1.35 if rad * sc > 4 else 1.
    leaf = np.isin(np.array(MATS)[VM[F0[:, 0]]], list(FOL - {'rope'})); hard, soft = F0[~leaf], F0[leaf]; cur, cul = hard, soft; EX = {}
    if len(soft):  # 葉：つながった1枚ずつの中心と向き。遠い段では枚数を減らし、残した葉の幅を広げて茂りの濃さを保つ
        nl = np.arange(len(VP)); g = coo_matrix((np.ones(len(soft) * 2), (np.r_[wid0[soft[:, 0]], wid0[soft[:, 1]]], np.r_[wid0[soft[:, 1]], wid0[soft[:, 2]]])), shape=(int(wid0.max()) + 1,) * 2); _, lab = connected_components(g, directed=False); lv_ = lab[wid0]; use = np.unique(soft); lu = lv_[use]; u, lu = np.unique(lu, return_inverse=True); cnt = np.bincount(lu).astype('f8'); cen = np.stack([np.bincount(lu, VP[use][:, q]) / cnt for q in range(3)], 1); dv = VP[use] - cen[lu]; cov = np.zeros((len(u), 3, 3))
        for a_ in range(3):
            for b_ in range(3): cov[:, a_, b_] = np.bincount(lu, dv[:, a_] * dv[:, b_])
        ev, ew = np.linalg.eigh(cov); ax, sd = ew[:, :, 2], ew[:, :, 1]; rnd = np.random.default_rng(zlib.crc32(n.encode())).random(len(u)); lf = np.full(len(VP), -1); lf[use] = lu; nu = len(u); tl = np.einsum('ij,ij->i', dv, ax[lu]); lo_, hi_ = np.full(nu, 1e9), np.full(nu, -1e9); np.minimum.at(lo_, lu, tl); np.maximum.at(hi_, lu, tl); ln = np.maximum(hi_ - lo_, 1e-4)
        tri = VP[soft]; fa = np.linalg.norm(np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), axis=1) / 2; fl_ = lf[soft[:, 0]]; Ar = np.bincount(fl_, fa, nu); f1 = np.zeros(nu, 'i8'); f1[fl_[::-1]] = np.arange(len(soft))[::-1]; v1 = soft[f1, 0]
        def node(t):  # 葉の軸に沿った位置 t(0..1) での中心
            w = np.maximum(0, 1 - np.abs((tl - lo_[lu]) / ln[lu] - t) * 3.5) + 1e-6; W = np.bincount(lu, w, nu); c = np.stack([np.bincount(lu, VP[use][:, q] * w, nu) / W for q in range(3)], 1); return c + ax * (lo_ + t * ln - np.einsum('ij,ij->i', c - cen, ax))[:, None]
        N0, N1, N2 = node(0.), node(.45), node(1.); LEAFN = nu
    # つながった部品ごとに見張る：細い柱が潰れて消えたり、積んだ石が縮んで離れたりしないように、面積と大きさを保つ
    fit = {}
    if len(hard):
        g_ = coo_matrix((np.ones(len(hard) * 2), (np.r_[wid0[hard[:, 0]], wid0[hard[:, 1]]], np.r_[wid0[hard[:, 1]], wid0[hard[:, 2]]])), shape=(int(wid0.max()) + 1,) * 2); nc_, lb_ = connected_components(g_, directed=False); VC = lb_[wid0]
        farea = lambda f: np.linalg.norm(np.cross(VP[f[:, 1]] - VP[f[:, 0]], VP[f[:, 2]] - VP[f[:, 0]]), axis=1) / 2
        def boxes(f): v = np.unique(f); lo, hi = np.full((nc_, 3), 1e9), np.full((nc_, 3), -1e9); np.minimum.at(lo, VC[v], VP[v]); np.maximum.at(hi, VC[v], VP[v]); return lo, hi, v
        HC = VC[hard[:, 0]]; HA = np.bincount(HC, farea(hard), nc_); HL, HH, _ = boxes(hard); EXT = np.sort(np.maximum(HH - HL, 0), 1)
    def hold(f, ev):
        big = (EXT[:, 2] > 3.0 * ev) & (HA / np.maximum(EXT[:, 2], 1e-9) > 1.1 * ev)  # 画面で3画素より長く、およそ3分の1画素より太い部品だけ
        for q_ in (.5, .25, .12, .05):
            a1 = np.bincount(VC[f[:, 0]], farea(f), nc_) if len(f) else np.zeros(nc_); lost = big & (a1 < .62 * HA)
            if not lost.any(): break
            r_ = mo.simplify(VP, hard[lost[HC]], 1, ev * q_, None, None, None, mo.ABS)[0]; f = np.concatenate([f[~lost[VC[f[:, 0]]]], r_]) if len(f) else r_
        if not len(f): return f, None
        lo, hi, v = boxes(f); w0, w1 = HH - HL, hi - lo; ok = big[:, None] & (w1 > .5 * w0) & (w1 < .995 * w0); sc_ = np.where(ok, w0 / np.maximum(w1, 1e-9), 1.); of_ = np.where(ok, HL, lo); c_ = VC[v]; return f, (v, of_[c_] + (VP[v] - lo[c_]) * sc_[c_])
    for k in range(int(base.min()), len(ERR)):
        if k > base.max() + 3: break
        e = ERR[k] / sc * (fine if k < 3 else 1) * (.2 if S0 and k < 4 and len(hard) * len(X) < 6000 else 1.)  # 数も面も少ない物は、元の形に近いまま
        if len(cur):
            cur = mo.simplify(VP, cur, 1, e, None, None, None, mo.ABS | mo.PRUNE)[0]
            if k: cur, fit[k] = hold(cur, ERR[k] / sc)
        f2 = cur
        if len(soft):
            # 0段は元の形、1段から先は葉1枚＝菱形（2面）。枚数を減らした分だけ幅を広げ、茂りの面積を保つ
            if k == 0 or len(soft) <= nu * 2: s1 = mo.simplify(VP, soft, 1, min(.0035 / sc, (.022 if rad * sc < 2.2 else .11) * float(np.median(2 * Ar / ln))), None, None, None, mo.ABS)[0] if k == 0 else soft
            if k and (len(soft) > nu * 2 or k > 1):
                kp = (0, 1, .42, .15, .05, .012, .003)[k]; nk = max(1 if k < 5 else 0, int(np.ceil(nu * kp))); nk = min(nk, (1 << 30, 5200, 1500, 420, 90, 16, 4)[k]); order = np.argsort(rnd / (Ar * ln + 1e-9) ** .35)[:nk]; g = np.minimum(Ar.sum() / max(Ar[order].sum(), 1e-9), 60.); wl = np.sqrt(g) ** .8; w_ = (Ar[order] * 2 / ln[order]) * g / wl * .5; mid_ = N1[order]; L0, L2 = mid_ + (N0[order] - mid_) * wl, mid_ + (N2[order] - mid_) * wl; o = len(VP); q4 = np.stack([L0, mid_ - sd[order] * w_[:, None], mid_ + sd[order] * w_[:, None], L2], 1).reshape(-1, 3); a_ = o + np.arange(len(order)) * 4; VP = np.concatenate([VP, q4]).astype(VP.dtype); rp = np.repeat(v1[order], 4); VM, VQ, VT = np.concatenate([VM, VM[rp]]), np.concatenate([VQ, VQ[rp]]), np.concatenate([VT, VT[rp]]); wid0 = np.concatenate([wid0, wid0.max() + 1 + np.arange(len(q4))]); s1 = np.concatenate([np.stack([a_, a_ + 1, a_ + 2], 1), np.stack([a_ + 1, a_ + 3, a_ + 2], 1)]) if len(order) else soft[:0]
            f2 = np.concatenate([cur, s1])
        cap_ = max(8, .22 * (2 * rad * sc / max(TH[k], 5.) / .00062) ** 2)  # この段が使われる距離での画素の広さから
        if k >= 4 and not len(soft) and len(f2) > cap_: f2 = mo.sloppy(VP, F0, int(cap_), 1.)
        if not len(f2) and not any(len(q) for q in lv.values()): f2 = mo.sloppy(VP, F0, 12, 1.); f2 = f2 if len(f2) else F0[np.argsort(-np.linalg.norm(np.cross(VP[F0[:, 1]] - VP[F0[:, 0]], VP[F0[:, 2]] - VP[F0[:, 0]]), axis=1))[:12]]
        lv[k] = f2
    def held(k):
        if fit.get(k) is None: return None
        W = VP.copy(); W[fit[k][0]] = fit[k][1]; return W
    lv = {k: finish(v, held(k)) for k, v in lv.items()}; stat[n] = (len(F), {k: len(v['F']) for k, v in lv.items()}, len(X))
    for i, x in enumerate(X):
        b = int(base[i]); R = eul(*x[3:6]); s = x[6:9]; flip = np.prod(np.sign(s)) < 0; go = len(OBJ); E = sem_of.get((n, i)); m0 = lv[b] if len(lv[b]['F']) else next((lv[k] for k in sorted(lv) if len(lv[k]['F'])), None)
        if m0 is None: m0 = finish(F0)
        p0 = (m0['P'] * s) @ R.T + x[:3]; lo, hi = p0.min(0), p0.max(0); has = set(np.unique(m0['Q']).tolist())
        def G(id_, ty, pos, sz, yaw, mv=None, it=None): return dict(id=id_, t=ty, p=[round(float(pos[0]), 3), round(float(pos[2]), 3), round(float(-pos[1]), 3)], s=[round(float(v), 3) for v in sz], y=round(float(yaw), 1), k=n, **({'mv': mv} if mv else {}), **({'it': it} if it else {}))
        if E:
            e = E[0]; OBJ.append(G(e['id'], e['type'], [x[0], x[1], x[2]], [hi[0] - lo[0], hi[2] - lo[2], hi[1] - lo[1]], np.degrees(x[5])))
            for q2, e2 in enumerate(E[1:], 1): g = G(e2['id'], e2['type'], e2['position'], e2['bounds'], e2['yaw_deg'], e2.get('movable'), e2.get('interact')); g['of'] = go; g['v'] = int(q2 in has); OBJ.append(g)
        else: OBJ.append(G(f'{Z}.{n}~{i}', 'scatter', x[:3], [hi[0] - lo[0], hi[2] - lo[2], hi[1] - lo[1]], np.degrees(x[5])))
        INST.append((go, b, float(dd[i]), *((lo + hi) / 2).tolist(), rad * sc))
    KEEP[n] = dict(lv={k: {q: (w.astype('f4') if w.dtype.kind == 'f' else w.astype('u4')) for q, w in v.items()} for k, v in lv.items()}, X=X.astype('f8'), base=base, dd=dd, go=[q[0] for q in INST[-len(X):]], typed=bool(sem_of.get((n, 0))), rad=rad, ctr=ctr)
import pickle; pickle.dump(KEEP, open(os.path.join(OUT, f'pro_{Z}.pkl'), 'wb')); json.dump(OBJ, open(os.path.join(OUT, f'obj_{Z}.json'), 'w')); json.dump(stat, open(os.path.join(OUT, f'stat_{Z}.json'), 'w'))
far = lambda n: sum(len(KEEP[n]['lv'][int(b)]['F']) for b, d in zip(KEEP[n]['base'], KEEP[n]['dd']) if d >= 40); print(Z, '%.0fs' % (time.time() - t0), '群', len(OBJ), '遠 面', sum(far(n) for n in KEEP), '近 固有 面/点', [sum(len(v['lv'][k]['F']) for v in KEEP.values() if k in v['lv'] and v['dd'].min() < 40) for k in range(4)], [sum(len(v['lv'][k]['P']) for v in KEEP.values() if k in v['lv'] and v['dd'].min() < 40) for k in range(4)], flush=True)

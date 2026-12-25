"""遊びの中で本当に通ったカメラ（自走 3 本の記録）から、元の世界と軽い世界へ同じ視線を撃ち、「元では当たるのに、軽い世界では抜ける」所だけを、間引く前の網（m0）から足す。
手前の端の柱の裏・段の外がわの壁・低い庭など。色は元の世界の中で焼く → patch.npz（a6 が最後に足す）"""
from a3_cull import *; from a5_bake import subdivide, compact
from b1_beads import isball; from scipy.spatial import cKDTree
SKIP = ('床', '宝の貝', 's1_clam', '円花', '大昆布', '草', '帯昆布', '羽藻', 's1_drip', 's1_bed', 's6_seabed', 's2_steps', 'topA', 'topB', 'topC', 'stone', 's3_pave', 's1_sprock', 'rho', 'ane', 'mos', 'dai')
def wall(O, nm, kof, cam, off, i1, t1, n):
    """庭の外がわの石積みの壁：手すりの外からだけ見えるので、最初の選別で株ごと落ちていた。見えた石とその隣を、表がわの面だけの軽い石で戻す"""
    def remesh(q, n):
        P, I = q['P'].astype(np.float32), q['I'].astype(np.uint32); sz = np.ptp(P, axis=0).max(); best = None
        for e in np.geomspace(.004, .6, 26):
            for sl in (0, 1):
                J_, _r = simp([0, len(I)], I, P, q['N'].astype(np.float32), [.03] * 3, [e * sz], sloppy=sl)
                if 12 <= len(J_) <= n: return np.unique(J_, return_inverse=True)
                if len(J_) >= 12 and (best is None or len(J_) < len(best)): best = J_
        print('石', len(I), '→', len(best)); return np.unique(best, return_inverse=True)
    W, V = [], []; J = [j for j, o in enumerate(O) if o['name'].startswith('stone')]
    for j in J:
        p = O[j]['M'][:, :3, 3]; h = np.bincount(i1[(i1 >= off[j]) & (i1 < off[j + 1]) & (t1 > 0) & (t1 < 24)] - off[j], minlength=len(p)); V.append(p[h > 0]); W += [(j, i) for i in range(len(p)) if (j, i) not in kof]
    T = cKDTree(np.concatenate(V)); PP, NN, II, MM, o_, c = [], [], [], [], 0, {}; cs = cam[cam[:, 1] > 11.5][:, 1:4]; cs = cs[::max(1, len(cs) // 300)]
    for j, i in W:
        o = O[j]; M = o['M'][i].astype(float); d, _ = T.query(M[:, 3])
        if d > .75: continue
        if j not in c: q = read(o['path']); g, f = remesh(q, n); c[j] = (q['P'][g].astype(float), q['N'][g].astype(float), f.reshape(-1, 3))
        P, N, I = c[j]; P = P @ M[:, :3].T + M[:, 3]; N = N @ np.linalg.inv(M[:, :3]); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); fn = ntri(P, I); fn *= np.sign((fn * N[I].sum(1)).sum(1))[:, None]; fn /= np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-12); ct = P[I].mean(1); v = cs[None] - ct[:, None]; l = np.linalg.norm(v, axis=2); k = (((v * fn[:, None]).sum(2) > .12 * l) & (l < 20)).sum(1) > 3; f = I[k]
        if len(f): PP.append(P); NN.append(N); II.append(f + o_); MM.append(np.full(len(P), 0)); o_ += len(P)
    return np.concatenate(PP), np.concatenate(NN), np.concatenate(II), len(PP)
if __name__ == '__main__':
    t0 = time.time(); spp = int(sys.argv[1]); BT = int(sys.argv[2]); logs = sys.argv[3:]; O, m, L, tr = world2(); MK = list(m); off = np.r_[0, np.cumsum([len(o['M']) for o in O])]; rg = np.random.default_rng(11); N_, Q_ = 2400, 1500
    cam = np.concatenate([np.array(json.load(open(f))).reshape(-1, 8)[20:] for f in logs]); z = np.load(f'{TMP}/m0.npz'); P, N, M, I, K, D, nm = (z[k] for k in ('P', 'N', 'M', 'I', 'K', 'D', 'names')); kof = {tuple(a): k for k, a in enumerate(nm.tolist())}; w = np.load(f'{TMP}/out/world_base.npz' if os.path.exists(f'{TMP}/out/world_base.npz') else f'{TMP}/out/world.npz'); fn = f'{TMP}/b6.tsg'; write(fn, w['P'], w['N'], np.ones_like(w['P']), w['I'])
    bad = np.array([isball(o) or bool(o.get('dyn')) or is_floor(o) or o['name'] in FLOOR1 or o['name'].startswith(SKIP) for o in O]); s1 = scene(sceneobs(O), m); s2 = scene([dict(file=fn, mat='chalk')] + sceneobs([o for o in O if o['dyn']]), m); pp, dd, kk = [], [], []; no = 0; tot = 0
    for a_ in ('refine', 'rho', 'coral', 'fans'):      # 形ごと作り直した株は比べない
        q = np.load(f'{TMP}/{a_}.npz'); R_ = np.unique(q['R'] if 'R' in q else q['K']); [kof.__setitem__(tuple(nm[k].tolist()), -2) for k in R_ if k >= 0]
    cf = f'{TMP}/b6rays.npz'; ho, hk = [], []
    for b in range(0 if os.path.exists(cf) else BT):
        c = cam[rg.integers(0, len(cam), N_)]; C = c[:, 1:4] + rg.normal(0, .12, (N_, 3)); f = c[:, 4:7] + [0, .95, 0] - C; f /= np.linalg.norm(f, axis=1, keepdims=True); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r, axis=1, keepdims=True); u = np.cross(r, f); d = (f[:, None] + r[:, None] * rg.uniform(-.58, .58, (N_, Q_, 1)) + u[:, None] * rg.uniform(-.44, .44, (N_, Q_, 1))).reshape(-1, 3); d /= np.linalg.norm(d, axis=1, keepdims=True); C = np.repeat(C, Q_, 0)
        a = rays(s1, C, d); t1 = a['t'].copy(); i1 = a['i'].astype(np.int64); t2 = rays(s2, C, d)['t']; j = np.clip(np.searchsorted(off, i1, 'right') - 1, 0, len(O) - 1); g = (t1 > 0) & (t1 < 22) & ~bad[j] & ((t2 <= 0) | (t2 > t1 + np.maximum(.16, .03 * t1))); h = np.flatnonzero((t1 > 0) & (t1 < 22) & ~bad[j] & ~g & (rg.random(len(t1)) < .2)); kh = np.array([kof.get((a_, b_), -1) for a_, b_ in zip(j[h].tolist(), (i1[h] - off[j[h]]).tolist())], int); ho.append((C[h] + d[h] * t1[h, None])[kh >= 0].astype(np.float32)); hk.append(kh[kh >= 0]); g = np.flatnonzero(g); k = np.array([kof.get((a_, b_), -1) for a_, b_ in zip(j[g].tolist(), (i1[g] - off[j[g]]).tolist())], int); no += (k == -1).sum(); tot += len(d); v = k >= 0; pp.append(C[g[v]] + d[g[v]] * t1[g[v], None]); dd.append(d[g[v]]); kk.append(k[v])
        if (b + 1) % 4 == 0: tick(t0, b + 1, sum(map(len, kk)) / tot, '株ごと無い', no / tot)
    if pp: pp, dd, kk, ho, hk = map(np.concatenate, (pp, dd, kk, ho, hk)); np.savez(cf, pp=pp, dd=dd, kk=kk, ho=ho, hk=hk)
    q = np.load(cf); pp, dd, kk, ho, hk = (q[a] for a in ('pp', 'dd', 'kk', 'ho', 'hk')); od = np.argsort(K, kind='stable'); bb = np.searchsorted(K[od], np.arange(len(nm) + 1)); cn = np.zeros(len(I), int); vd = np.zeros((len(I), 3)); T = P[I].astype(float); ct = T.mean(1); nn = ntri(P.astype(float), I); nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-12)
    cd = np.zeros(len(I), int)
    def tri_of(t, q):      # 面までの距離＝面からの高さ＋三角の外へ出た分
        _, c = cKDTree(ct[t]).query(q, k=min(12, len(t))); c = c.reshape(len(q), -1); A = T[t[c]]; h = np.abs(((q[:, None] - A[:, :, 0]) * nn[t[c]]).sum(-1)); v0, v1, v2 = A[:, :, 1] - A[:, :, 0], A[:, :, 2] - A[:, :, 0], q[:, None] - A[:, :, 0]; d00, d01, d11, d20, d21 = (v0 * v0).sum(-1), (v0 * v1).sum(-1), (v1 * v1).sum(-1), (v2 * v0).sum(-1), (v2 * v1).sum(-1); de = np.maximum(d00 * d11 - d01 ** 2, 1e-18); y, x = (d11 * d20 - d01 * d21) / de, (d00 * d21 - d01 * d20) / de; ou = np.maximum(np.maximum(-y, -x), y + x - 1).clip(0); return t[c[np.arange(len(q)), (h + ou * np.sqrt(np.maximum(d00, d11))).argmin(1)]]
    o1, o2 = np.argsort(kk, kind='stable'), np.argsort(hk, kind='stable'); b1, b2 = (np.searchsorted(a_[o_], np.arange(len(nm) + 1)) for a_, o_ in ((kk, o1), (hk, o2)))
    for k in np.unique(kk):
        t = od[bb[k]:bb[k + 1]]; w = o1[b1[k]:b1[k + 1]]
        if not len(t) or len(w) < 24: continue
        e = tri_of(t, pp[w]); np.add.at(cn, e, 1); np.add.at(vd, e, -dd[w]); w = o2[b2[k]:b2[k + 1]]
        if len(w): np.add.at(cd, tri_of(t, ho[w].astype(float)), 5)
    MS = int(os.environ.get('W2MS', 6)); seen = (cn >= MS) & (cn > .6 * (cn + cd)); print('抜けの視線', len(pp), '割り当て', cn.sum(), {a: (int(((cn >= a) & (cn > .6 * (cn + cd))).sum()), round(float(cn[(cn >= a) & (cn > .6 * (cn + cd))].sum() / len(pp)), 3)) for a in (2, 4, 6, 10, 16, 30)}); np.save(f'{TMP}/b6cn.npy', np.stack([cn, cd], 1)); _, wv = np.unique(np.round(P / 2e-4).astype(np.int64), axis=0, return_inverse=True); J = wv.ravel()[I]; v = np.zeros(J.max() + 1, bool); v[J[seen].ravel()] = True; add = v[J].any(1) & ~seen; ks = np.zeros(len(nm), bool); ks[K[seen]] = True; add &= ks[K]
    # 縁の一周ぶん：証拠の面と同じ向きを向く、つながった面だけ
    sg = np.sign((nn * vd).sum(1)); tr_ = cKDTree(ct[seen]); q = np.flatnonzero(add); _, i = tr_.query(ct[q]); e = np.flatnonzero(seen)[i]; add[q[(nn[q] * nn[e]).sum(1) < .3]] = False; sg[q] = sg[e]; use = seen | add; sg[sg == 0] = 1; print('足す三角', use.sum()); st = {}
    I2, K2, s_ = I[use].astype(np.int64), K[use], sg[use]; fl = s_ < 0; I2[fl] = I2[fl][:, ::-1]; key = I2 * 2 + fl[:, None]; uq, r = np.unique(key, return_inverse=True); I2 = r.reshape(-1, 3); P2, N2, M2 = P[uq // 2], N[uq // 2] * np.where(uq % 2, -1, 1)[:, None], M[uq // 2]; fn_ = ntri(P2, I2); fn_ /= np.maximum(np.linalg.norm(fn_, axis=1, keepdims=True), 1e-12); sm = np.zeros_like(P2, float); [np.add.at(sm, I2[:, a], fn_) for a in range(3)]; w = (N2 * sm).sum(1) < 0; N2[w] *= -1      # 法線は見える側へ
    for k, n in zip(*np.unique(K2, return_counts=True)): a = O[nm[k][0]]; a = f"s{a['sec']}/{a['name']}"; st[a] = st.get(a, 0) + int(n)
    print('視線の割合', cn[use].sum() / len(pp)); print(sorted(((b, a) for a, b in st.items()), reverse=True)[:40])
    if spp == 0: sys.exit()
    V = np.zeros((len(P2), 1), np.float32); V[I2.ravel(), 0] = np.repeat(D[K2, 1], 3); from a3_cull import tube; P2, N2, _c, M2, V, I2, K2 = subdivide(P2, N2, np.ones_like(P2), M2, V, I2, K2, .16, .60); d_ = tube(P2).astype(np.float32); e_ = np.where(V[:, 0] > 0, V[:, 0], .0011 * d_); lf = np.maximum(.0028, 1.5 * e_); hz = np.load(f'{TMP}/hole.npz'); wP, wN, wI, wn = wall(O, nm.tolist(), kof, cam, off, hz['i1'], hz['t1'], int(os.environ.get('W2WL', 30))); kt = next(k for k, (j, i) in enumerate(nm.tolist()) if O[j]['name'] == 's3_trim'); print('壁の石', wn, '三角', len(wI)); I2 = np.concatenate([I2, wI + len(P2)]); K2 = np.r_[K2, np.full(len(wI), kt, K2.dtype)]; P2, N2, M2, d_, lf = np.r_[P2, wP], np.r_[N2, wN], np.r_[M2, np.full(len(wP), MK.index('chalk'), M2.dtype)], np.r_[d_, tube(wP).astype(np.float32)], np.r_[lf, np.full(len(wP), .02, np.float32)]; print('割ったあと', len(I2)); by = np.zeros(len(P2), np.int64); by[I2.ravel()] = np.repeat(K2, 3)
    from a6_final import smooth_irr, lum
    q = bake(s1, P2, N2, spp, np.maximum(d_ * .002, .003), lf, lf * 3.2 + .004, 'b6'); ok = (q['k'] > 0) & (q['c'].sum(1) > 1e-3); print('当たらず', (~ok).mean(), '裏返した側', (~ok)[uq.size and np.arange(len(P2)) < len(uq)][(uq % 2) == 1].mean(), '表の側', (~ok)[:len(uq)][(uq % 2) == 0].mean()); c, sn = smooth_irr(I2, N2, q['c'], q['s'], q['a'], ok, 2); bd = ~np.isfinite(c).all(1) | (c.sum(1) < 1e-3); _, ii = cKDTree(P2[~bd]).query(P2[bd]); c[bd] = c[~bd][ii]; sn[bd] = sn[~bd][ii]
    np.savez(f'{TMP}/patch.npz', P=P2.astype(np.float32), N=N2.astype(np.float32), K=by, I=I2, c=c, lit=np.clip(lum(sn) / np.maximum(lum(c), 1e-5), 0, 1).astype(np.float32), mat=M2); tick(t0, 'done', len(P2), len(I2))

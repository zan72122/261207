"""GLB の材料：焼いた網と絵を $W2TMP/glb/ へ（形ごとの .bin と manifest.json、絵は WebP）。組み立ては pack.mjs"""
import sys, glob; from a6_final import *; from PIL import Image; from scipy.ndimage import distance_transform_edt, uniform_filter
OUT = f'{TMP}/glb'; os.makedirs(OUT, exist_ok=True); MAN = []; lum = lambda a: a @ np.array([.3, .55, .15]); what = sys.argv[1].split(',') if len(sys.argv) > 1 else ['world', 'beads', 'floor', 'shells', 'creatures', 'princess', 'nav', 'pano']; t0 = time.time()
def lit_(c, s): return np.clip(lum(s) / np.maximum(lum(c), 1e-5), 0, 1)
def put(name, P, N, I, X=None, lit=None, pr=None, uv=None, tex=None, extra=None, grp=None, clear=None):
    u, r = np.unique(np.asarray(I).ravel(), return_inverse=True); g = lambda a, t: None if a is None else np.ascontiguousarray(np.asarray(a)[u], t); I = r.astype(np.uint32); at = dict(POSITION=g(P, np.float32), NORMAL=None if N is None else g(np.clip(np.asarray(N) / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9), -1, 1), np.float32)); 
    if X is not None: at['COLOR_0'] = np.c_[np.clip(np.asarray(X)[u], 0, 1), np.clip(np.asarray(lit)[u], 0, 1)] * 255 + .5; at['COLOR_0'] = at['COLOR_0'].astype(np.uint8)
    if pr is not None: at['_PARAM'] = (np.clip(np.asarray(pr)[u], 0, 1) * 255 + .5).astype(np.uint8)
    if uv is not None: at['TEXCOORD_0'] = g(uv, np.float32)
    if clear is not None: at['_CLEAR'] = g(clear, np.float32)[:, None]
    e = dict(name=name, n=len(u), nt=len(I) // 3, attrs={}, tex=tex, extra=extra, group=grp or name.split('_')[0]); f = open(f'{OUT}/{name}.bin', 'wb'); o = 0
    for k, a in list(at.items()) + [('INDEX', I)]:
        if a is None: continue
        b = a.tobytes(); f.write(b); e['attrs'][k] = [o, len(b), str(a.dtype), a.shape[1] if a.ndim > 1 else 1]; o += len(b)
    f.close(); MAN.append(e); return e
def webp(name, X, A, q=90): im = np.concatenate([np.clip(X, 0, 1), np.clip(A, 0, 1)[..., None]], -1); f = f'{OUT}/{name}.webp'; Image.fromarray((im * 255 + .5).astype(np.uint8), 'RGBA').save(f, 'WEBP', quality=q, method=6, exact=True, alpha_quality=80); return name + '.webp'
def fill(X, ok): i = distance_transform_edt(~ok, return_distances=False, return_indices=True); return X[tuple(i)]
def load(k): q = np.load(f'{TMP}/{k}.npz'); return {a: q[a] for a in q.files}
if 'world' in what:
    z = load('out/world'); I, P, K = z['I'], z['P'], z['K']; ct = np.zeros((K.max() + 1, 3)); n = np.bincount(K, minlength=K.max() + 1); c = P[I].mean(1); [np.add.at(ct[:, a], K, c[:, a]) for a in range(3)]; ct /= np.maximum(n, 1)[:, None]; big = n > 12000; key = np.where(big[K][:, None], c, ct[K]); r = np.linalg.norm(key - [-3, 0, -13], axis=1); cell = np.where(r < 34, 9, np.where(r < 90, 30, 110)); lv = np.where(r < 34, 0, np.where(r < 90, 1, 2)); from a2_merge import tube; far = tube(c) > 20.; lv = lv + 3 * far; sn = z['sand'] & bool(os.path.exists(f'{TMP}/sand.npz')); lv = np.where(sn, 9, lv); cell = np.where(sn, 14, cell); q = np.floor(key[:, [0, 2]] / cell[:, None]).astype(int); id_ = K * 2 + sn; [q.__setitem__(t, [9000 + int(k), 0]) or lv.__setitem__(t, 9 if k % 2 else 0) for k in np.unique(id_[big[K]]) for t in [id_ == k] if np.ptp(P[I[t].ravel()], axis=0).max() < 90];      # 大きな一続きの面は切り分けない（升目の境に、量子化のすき間が点線のように見えるため）
    u, g = np.unique(np.c_[lv, q], axis=0, return_inverse=True); g = g.ravel(); od = np.argsort(g, kind='stable'); b = np.r_[0, np.cumsum(np.bincount(g))]; print('chunks', len(u))
    for k in range(len(u)): put(('s_' if u[k, 0] == 9 else 'f_' if u[k, 0] > 2 else 'w_') + str(k), P, z['N'], I[od[b[k]:b[k + 1]]], z['X'], z['lit'], z['pr'], grp='world')
    tick(t0, 'world', len(I), '砂', int(sn.sum()))
    if sn.any(): q = load('sand'); C = q['c'].astype(np.float32); Sf = q['s'].astype(np.float32); X = np.clip(disp(C.reshape(-1, 3)), 0, 1).reshape(C.shape); t = webp('sand', X, .3 + .7 * lit_(C, Sf), int(os.environ.get('W2SQ', 80))); put('sandtex', np.array([[0, -60, 0], [.01, -60, 0], [0, -60, .01]], np.float32), None, [[0, 1, 2]], uv=np.array([[0, 0], [1, 0], [0, 1.]]), tex=t, extra=dict(lo=q['lo'].tolist(), hi=q['hi'].tolist()), grp='world'); tick(t0, 'sand', os.path.getsize(f'{OUT}/{t}'))
if 'beads' in what:                                    # 玉飾り：中心・半径・色だけ。遊びの側で本物の球の網を並べる
    z = load('beads')
    if os.path.exists(f'{TMP}/polyps.npz'): q = load('polyps'); z = {**{k: np.concatenate([z[k], q[k]]) for k in ('P', 'r', 'c', 's', 'mat')}, 'names': z['names'], 'ax': np.concatenate([z['P'] * 0, q['ax']])}      # 丸い珊瑚の粒：軸の向きを 2 バイトに詰める
    if os.path.exists(f'{TMP}/more.npz'): q = load('more'); z = {**{k: np.concatenate([z[k], q[k]]) for k in ('P', 'r', 'c', 's', 'mat', 'ax')}, 'names': z['names']}      # 足切りで落ちていた、道のそばの粒
    from scipy.spatial import cKDTree as KT_; w_ = np.flatnonzero(np.array(z['names'])[z['mat']] == 's3_dew'); c_ = z['c'].astype(float).copy(); s_ = z['s'].astype(float).copy(); _, i_ = KT_(z['P'][w_]).query(z['P'][w_], k=16); lu = c_[w_] @ [.21, .72, .07]; L7 = np.percentile(lu[i_], 72, axis=1); bad = lu < .62 * L7; W_ = (lu[i_] > .8 * L7[:, None]).astype(float)[..., None]; c_[w_[bad]] = ((c_[w_][i_] * W_).sum(1) / W_.sum(1))[bad] * .66; s_[w_[bad]] = ((s_[w_][i_] * W_).sum(1) / W_.sum(1))[bad] * .5; z['c'], z['s'] = c_, s_; print('となりの玉にめりこんで黒く焼けた粒を直す', bad.sum(), '/', len(w_))
    w_ = np.flatnonzero(np.linalg.norm(z['ax'], axis=1) > .5); _, i_ = KT_(z['P'][w_]).query(z['P'][w_], k=14); c_, s_ = z['c'].copy(), z['s'].copy(); q_ = np.sort(c_[w_][i_] @ [.21, .72, .07], axis=1)[:, 4:5]; W_ = (c_[w_][i_] @ [.21, .72, .07] >= q_).astype(float)[..., None]; c_[w_] = .34 * c_[w_] + .66 * (c_[w_][i_] * W_).sum(1) / W_.sum(1); s_[w_] = .34 * s_[w_] + .66 * (s_[w_][i_] * W_).sum(1) / W_.sum(1)      # 丸い刈り込み珊瑚：粒ごとの焼きむらを、となりの粒とならす
    for k_ in np.unique(z['mat']):      # 物にめりこんで 1 粒だけ真っ黒に焼けた真珠は、近くの同じ物質の粒の色へ
        w_ = np.flatnonzero(z['mat'] == k_)
        if len(w_) < 12: continue
        _, i_ = KT_(z['P'][w_]).query(z['P'][w_], k=9); lu = c_[w_] @ [.21, .72, .07]; md = np.median(lu[i_], axis=1); g_ = lu < .30 * md; W_ = (lu[i_] > .7 * md[:, None]).astype(float)[..., None]; c_[w_[g_]] = ((c_[w_][i_] * W_).sum(1) / np.maximum(W_.sum(1), 1))[g_] * .7; s_[w_[g_]] = ((s_[w_][i_] * W_).sum(1) / np.maximum(W_.sum(1), 1))[g_] * .5
    z['c'], z['s'] = c_, s_
    if os.path.exists(f'{TMP}/rho.npz'): q = load('rho'); z = {**{k: np.concatenate([z[k], q[k]]) for k in ('P', 'r', 'c', 's', 'mat', 'ax')}, 'names': z['names']}      # 石灰藻の丸玉のこぶ
    X, l, pr, P, r = disp(z['c']), lit_(z['c'], z['s']), params(z['mat'], list(z['names'])), z['P'], z['r']; pr[:, 2] = 0;
    if os.path.exists(f'{TMP}/rho.npz'): g = np.arange(len(P) - len(load('rho')['P']), len(P)); v = X[g] ** 2; v = np.clip(lum(v)[:, None] + (v - lum(v)[:, None]) * 1.55, 0, 1) * .70; X[g] = np.sqrt(v); pr[g, 0] *= .4
    if 'ax' in z:
        g = np.flatnonzero(np.linalg.norm(z['ax'], axis=1) > .5); a = z['ax'][g] / np.abs(z['ax'][g]).sum(1, keepdims=True); o = a[:, [0, 2]].copy(); w = a[:, 1] < 0; o[w] = (1 - np.abs(a[w][:, [2, 0]])) * np.where(a[w][:, [0, 2]] >= 0, 1, -1); pr[g, 2:4] = (np.round((o + 1) * 127) + 1) / 255; pr[g, 0] *= .4; v = X[g] ** 2; v = np.clip(lum(v)[:, None] + (v - lum(v)[:, None]) * 1.62, 0, 1) * .80; X[g] = np.sqrt(v); r = r.copy(); r[g] *= .84
    q = np.linalg.norm(P - [-3, 0, -13], axis=1); lv = (r > .055) * 1; cell = np.where(q < 34, 8., 24.); u, g = np.unique(np.c_[lv, cell, np.floor(P[:, [0, 2]] / cell[:, None])], axis=0, return_inverse=True); g = g.ravel()
    for k in range(len(u)): w = np.flatnonzero(g == k); n = len(w); put(f'beads_{k}', P[w], None, np.r_[np.arange(n), np.full(-n % 3, n - 1)].reshape(-1, 3), X[w], l[w], pr[w], clear=r[w], extra=dict(big=int(u[k, 0]), n=n), grp='beads')
    tick(t0, 'beads', len(P), 'chunks', len(u))
if 'floor' in what:
    z = load('floor'); C = z['c'].astype(np.float32); from scipy.ndimage import binary_dilation, median_filter; L_ = lum(C); bad = binary_dilation(L_ < .018, np.ones((3, 7))); W_ = C.shape[1] // 4; Sf = z['s'].astype(np.float32)
    from scipy.ndimage import label, find_objects
    for q in (2, 3):      # 回廊の床の模様の継ぎ目に開いた細いくさび形のすき間（ひび割れに見える）は、すぐ前後のタイルの色で埋める
        sl = slice(q * W_, (q + 1) * W_); lb, _ = label(L_[:, sl] < .07); w = np.zeros(lb.shape, bool)
        for k, o in enumerate(find_objects(lb)):
            if o[1].stop - o[1].start > 120 and o[0].stop - o[0].start < 40: w[o] |= lb[o] == k + 1
        if w.any(): w = binary_dilation(w, np.ones((7, 9))); i = distance_transform_edt(w, sampling=(1., 4.), return_distances=False, return_indices=True); C[:, sl] = C[:, sl][tuple(i)]; Sf[:, sl] = Sf[:, sl][tuple(i)]; print('くさびを埋めた', int(w.sum()))
    for q in range(4):      # 縁石の下や親柱の根もとの真っ黒な画素は、内がわの色で埋める
        sl = slice(q * W_, (q + 1) * W_); i = distance_transform_edt(~bad[:, sl] , return_distances=False, return_indices=True) if False else distance_transform_edt(bad[:, sl], sampling=(3., 1.), return_distances=False, return_indices=True); C[:, sl] = C[:, sl][tuple(i)]; Sf[:, sl] = Sf[:, sl][tuple(i)]
    X = disp(C.reshape(-1, 3)).reshape(C.shape); l = lit_(C, Sf); t = webp('floor', X, .3 + .7 * l, int(os.environ.get('W2FQ', 84))); H, W4 = l.shape; W = W4 // 4
    for k, nm in enumerate(('path', 'corr')):
        G = z[nm]; ny, nu = G.shape[:2]
        for hf in (0, 1):
            a = np.unique(np.linspace(0, ny // 2, 61).round().astype(int)) + hf * (ny // 2); j = np.linspace(*((1, nu - 2) if nm == 'path' else (0, nu - 1)), 7).round().astype(int); g = G[a][:, j].copy(); e_ = g[-1] - g[-2]; g[-1] += (e_ / np.linalg.norm(e_, axis=1, keepdims=True) * .03 - [0, .0015, 0]) * (hf == 0); vv = (a - hf * (ny // 2)) / (ny // 2); uu = j / (nu - 1); U_, V_ = np.meshgrid((k * 2 + hf + (3 + uu * (W - 6)) / W) / 4, (2 + vv * (H - 4)) / H); m, n = len(a), len(j); i0 = (np.arange(m - 1)[:, None] * n + np.arange(n - 1)).ravel(); I = np.concatenate([np.stack([i0, i0 + 1, i0 + n], 1), np.stack([i0 + 1, i0 + n + 1, i0 + n], 1)]); f = np.cross(g.reshape(-1, 3)[I[0, 1]] - g.reshape(-1, 3)[I[0, 0]], g.reshape(-1, 3)[I[0, 2]] - g.reshape(-1, 3)[I[0, 0]]); I = I if f[1] > 0 else I[:, ::-1]; gn = np.tile([0, 1., 0], (m * n, 1)); put(f'floor_{nm}{hf}', g.reshape(-1, 3), gn, I, None, None, np.tile([.34, .40, 0, 0], (m * n, 1)) if nm == 'path' else np.tile([.42, .30, 0, 0], (m * n, 1)), np.stack([U_.ravel(), V_.ravel()], 1), t, grp='floor')
    tick(t0, 'floor')
if 'shells' in what:
    for f in sorted(glob.glob(f'{TMP}/tcl_*.npz')):
        k = os.path.basename(f)[4:-4]; z = load('tcl_' + k); c, s = smooth_irr(z['I'].astype(np.int64), z['N'], z['c'], z['s'], z['a'], z['ok']); pr = np.tile([.62, .85, 0, 0], (len(z['P']), 1)).astype(np.float32); pr[:, 2] = z['h']; P_, N_, I_ = z['P'], z['N'], z['I'].astype(np.int64)
        if k == 'mother': from momlid import finish; P_, N_, I_, c, s, pr = finish(P_, N_, I_, z['h'], c, s, z['a'], pr, load('mom_pearls'))
        put(k, P_, N_, I_, disp(c), lit_(c, s), pr, grp='shells')
    tick(t0, 'shells')
if 'creatures' in what:
    for f in sorted(glob.glob(f'{TMP}/cr_*.npz')):
        k = os.path.basename(f)[3:-4]; z = load('cr_' + k); c, s = smooth_irr(z['I'].astype(np.int64), z['N'], z['c'], z['s'], z['a'], z['ok'], 1); T_ = np.array([1., .64, .54], np.float32) if k.startswith('anthias') else 1.; c, s = c * T_, s * T_; X = disp(c); mk = sorted(set(z['m'].tolist())); pr = params(np.array([mk.index(m) for m in z['m']]), mk); pr[:, 0] = np.maximum(pr[:, 0], .3); pr[:, 3] = .5 if k.startswith('jelly') else 0; put('cr_' + k, z['P'], z['N'], z['I'], X, lit_(c, s), pr, grp='creatures')
        if k in ('anthiasA', 'anthiasB', 'silver', 'tangA', 'tangB'):      # 遠い群れのための軽い形
            I = z['I'].astype(np.int64); sz = np.ptp(z['P'], axis=0).max(); lt = lit_(c, s)
            for e_ in (.004, .007, .011, .016, .024, .035, .05):
                J, _ = simp([0, len(I)], I, z['P'], np.c_[z['N'], X, lt], [.02] * 3 + [.25] * 4, [e_ * sz], sloppy=1)
                if len(J) < .24 * len(I): break
            print(k, len(I), '→', len(J), e_); put('cr_' + k + '_l', z['P'], z['N'], J, X, lt, pr, grp='creatures')
    tick(t0, 'creatures')
if 'pano' in what:                                     # 遠景の絵：色と、投影の元からの距離（アルファ＝対数）。距離が立体と合う所だけに貼る
    for k in 'nsm':
        if not os.path.exists(f'{TMP}/pano_{k}.npz'): continue
        z = load('pano_' + k); zz = z['z']; ok = z['ok'] & (zz > 1) & (np.abs(zz - 100.) > 1e-3); i = distance_transform_edt(~ok, return_distances=False, return_indices=True); C = z['c'].astype(np.float32)[tuple(i)]; dd = zz[tuple(i)]; A = np.clip(np.log(np.maximum(dd, 1.) / 15.) / np.log(100.), 0, 1)
        from scipy.ndimage import maximum_filter, minimum_filter; ed = maximum_filter(dd, 3) / np.maximum(minimum_filter(dd, 3), 1e-3) > float(os.environ.get('W2PE', 1.3)); bd, bc = dd.copy(), C.copy()      # 手前の葉と奥の砂の境目：混ざった色・距離が「暗いふちどり」に見えるので、境目の 1 画素は貼らず、色は奥の側から借りる
        for a_ in (-1, 0, 1):
            for b_ in (-1, 0, 1): v = np.roll(dd, (a_, b_), (0, 1)); g = ed & (v > bd); bd[g] = v[g]; bc[g] = np.roll(C, (a_, b_), (0, 1))[g]
        C = bc; A = np.where(ed, 0., A); print('境目', k, ed.mean().round(3)); im = np.concatenate([np.clip(disp(C.reshape(-1, 3)).reshape(C.shape), 0, 1), (.3 + .7 * A)[..., None]], -1); f = f'{OUT}/pano_{k}.webp'; Image.fromarray((im * 255 + .5).astype(np.uint8), 'RGBA').save(f, 'WEBP', quality=int(os.environ.get('W2PQ', 84)), method=5, exact=True, alpha_quality=int(os.environ.get('W2PA', 90)))
        put('pano_' + k, np.array([[0, -50, 0], [.01, -50, 0], [0, -50, .01]], np.float32), None, [[0, 1, 2]], uv=np.array([[0, 0], [1, 0], [0, 1.]]), tex=f'pano_{k}.webp', extra=dict(C=z['C'].tolist(), ang=z['ang'].tolist(), px=C.shape[1])); tick(t0, 'pano', k, os.path.getsize(f), ok.mean())
if 'princess' in what:
    TX_ = {}
    def tx(k, dark=False, q=92):
        z = load('pt_' + k); C, Sn = z['c'].astype(np.float32), z['s'].astype(np.float32); ok = z['ok'].astype(bool)
        if k in ('skirt', 'bodice'):                   # 向きを変えても桃色に見えるよう、大きな明暗（陽と陰）を弱め、ひだの細かな濃淡は残す
            from scipy.ndimage import gaussian_filter as gf; w = ok.astype(np.float32); sg = 40 if k == 'skirt' else 34; low = np.stack([gf(C[..., a] * w, sg) / np.maximum(gf(w, sg), 1e-3) for a in range(3)], -1); T = np.array([.74, .345, .40], np.float32); C = C * np.clip(T / np.maximum(low, .02), .3, 4) ** .72; Sn = C * 0
        if dark:                                       # ひだの奥の黒い筋：まわりよりずっと暗い画素は、となりの色を少し暗くして埋める
            from scipy.ndimage import gaussian_filter as gf, binary_dilation as bd; L = lum(C); w = np.where(ok, 1., 0.); M = uniform_filter(L * w, (9, 61)) / np.maximum(uniform_filter(w, (9, 61)), 1e-3); bad = ~ok | (L < .55 * M) | (L < .06) | (C[..., 2] > C[..., 0] * .86); bad = bd(bad, np.ones((5, 9))); good = (~bad).astype(np.float32); F, W = 0, 0
            for sg in (2, 5, 12, 30, 80): a = gf(good, (sg, sg * .7), mode=('nearest', 'wrap')); a_ = a * (1 - W); a_ = np.where(a > .04, 1, a / .04) * (1 - W); F = F + np.stack([gf(C[..., q] * good, (sg, sg * .7), mode=('nearest', 'wrap')) for q in range(3)], -1) / np.maximum(a, 1e-4)[..., None] * a_[..., None]; W = W + a_
            F = (F + np.array([.74, .345, .40]) * (1 - W)[..., None]); b = gf(bad.astype(np.float32), 1.2)[..., None]; b = np.maximum(b, bad[..., None]); C = (C * (1 - b) + F * .90 * b).astype(np.float32); ok = np.ones_like(ok); print('埋めたひだの奥', bad.mean())
        if k == 'face':                                # 絵のふち数画素は、焼いたときに外の色が混じる。ふちを捨てて、内側の肌の色をぼかして外へ延ばす（あごの継ぎ目・縮小したときのにじみ止め）
            from scipy.ndimage import gaussian_filter as gf, binary_erosion as be, label; lb = label(~ok)[0]; ed = np.unique(np.r_[lb[0], lb[-1], lb[:, 0], lb[:, -1]]); sz = np.bincount(lb.ravel()); sz[0] = 0; sz[ed] = 0; eye = np.argsort(-sz)[:2]; ou = np.isin(lb, ed[ed > 0]); hole = np.isin(lb, eye); sh = ~ok & ~ou & ~hole; g1 = gf((~sh & ok).astype(np.float32), 1.6); C, Sn = [np.where((sh & (g1 > .01))[..., None], np.stack([gf(A[..., a] * (ok & ~sh), 1.6) for a in range(3)], -1) / np.maximum(g1, 1e-3)[..., None], A) for A in (C, Sn)]; ok = ok | (sh & (g1 > .01)); from scipy.ndimage import binary_closing as bc; m0 = np.s_[400:480, 620:872]; D = lum(C[m0]) < .10; Dc = bc(D, np.ones((9, 9))) & ~D; g2 = gf(D.astype(np.float32), 2.); C[m0] = np.where(Dc[..., None], np.stack([gf(C[m0][..., a] * D, 2.) for a in range(3)], -1) / np.maximum(g2, 1e-3)[..., None], C[m0]);      # 唇の合わせ目：暗い線の中に混じった唇の色の粒をならす
            ok = be(ok | hole, iterations=5, border_value=0) & ok; w = ok.astype(np.float32); sm = lambda A, g: np.stack([gf(A[..., a] * w, g) for a in range(3)], -1) / np.maximum(gf(w, g), 1e-6)[..., None]; C, Sn = [np.where(ok[..., None], A, np.where((gf(w, 6) > .02)[..., None], sm(A, 6), fill(sm(A, 6), gf(w, 6) > .02))) for A in (C, Sn)]
            ok = ~hole
        C, Sn = fill(C, ok), fill(Sn, ok); XT, AT = disp(C.reshape(-1, 3)).reshape(C.shape), .3 + .7 * lit_(C, Sn); TX_[k] = (XT, AT); return webp('pr_' + k, XT, AT, q)
    PR = dict(face=(.30, 0), hair=(.30, .05), skirt=(.10, .16), bodice=(.22, .30), eyes=(1, 0)); SS = lambda w, g, n: np.stack([np.full(len(w), g), np.full(len(w), n), w, 0 * w], 1)
    for k in ('face', 'skirt', 'bodice', 'eyes'): z = load('pm_' + k); put('pr_' + k, z['P'], z['N'], z['I'], None, None, SS(z['w'], *PR[k]), z['uv'], tx(k, k == 'skirt'), grp='princess')
    # 髪：下地の殻（頂点の色）＋元の糸から切り出した毛束（1 本 8 点の折れ線。遊びの側で細い帯へ広げる）。明るさは「外へどれだけ開けているか」だけを焼き、陽は遊びの中で当てる
    from scipy.ndimage import gaussian_filter as gf, map_coordinates; from scipy.spatial import cKDTree
    hv = load('hairvol'); hv_ = gf(hv['av'], 1.2); sway = lambda P: np.clip((1.36 - P[:, 1]) / .42, 0, 1) * .45; open_ = lambda a: .38 + .74 * np.clip(a / .42, 0, 1) ** .62; A0 = np.array([.600, .322, .146], np.float32); SK = np.array([.66, .43, .33], np.float32); sk = lambda P: np.clip(1 - np.abs(map_coordinates(hv_d, ((P - hv['lo']) / float(hv['v']) - .5).T, order=1, mode='nearest')) / .010, 0, 1); from scipy.ndimage import distance_transform_edt as edt; hv_d = (edt(hv['B'] < .5) * float(hv['v'])).astype(np.float32)      # 肌からの距離。生え際で毛の色を肌へなじませる
    q = load('fiber'); K = int(q['K']); P, N, tt = q['P'], q['N'], q['T']; n = len(P) // K; rg = np.random.default_rng(4); rs = np.repeat(rg.normal(0, 1, n), K); hu = np.repeat(rg.normal(0, 1, n), K); c = A0 * (np.exp(rs * .16) * (.80 + .34 * tt) * open_(q['ao']))[:, None] * np.stack([1 + 0 * hu, 1 + .035 * hu, 1 + .10 * hu], 1); rt = (np.clip(1 - tt / .035, 0, 1) * sk(P) * .75)[:, None]; c = c * (1 - rt) + SK * rt; i = np.repeat(np.arange(n), K); k = np.tile(np.arange(K), n)
    put('pr_fiber', P, N, np.arange(n * K)[:n * K // 3 * 3].reshape(-1, 3) if n * K % 3 == 0 else np.r_[np.arange(n * K), np.full(-(n * K) % 3, n * K - 1)].reshape(-1, 3), np.sqrt(np.clip(c, 0, 1)), tt, np.stack([(i & 255) / 255, (i >> 8) / 255, k / 255, sway(P)], 1), grp='fiber', extra=dict(n=n, k=K))
    z = read(f'{TMP}/pr_hairshell.tsg'); P, N = z['P'], z['N']; ao = map_coordinates(hv_, ((P + N * .004 - hv['lo']) / float(hv['v']) - .5).T, order=1, mode='nearest'); t_ = cKDTree(q['P']).query(P, k=6)[1]; c = A0 * (.78 * (.80 + .34 * tt[t_].mean(1)) * open_(ao))[:, None]; I = z['I'].astype(np.int64); I = I[~(((tt[t_].min(1) < .05) & (sk(P) > .35)) | ((P[:, 1] < 1.44) & (sk(P) > .55)))[I].any(1)]; y = read(f'{TMP}/pr_scalp.tsg'); cy = np.tile(SK * .62 + A0 * .30, (len(y['P']), 1)) * (.55 + .45 * np.clip(map_coordinates(hv_, ((y['P'] + y['N'] * .006 - hv['lo']) / float(hv['v']) - .5).T, order=1, mode='nearest') / .35, 0, 1))[:, None]      # 生え際では殻をやめて、地肌から毛束が直接生える
    print('髪の下地', len(I)); put('pr_hair', P, N, I, np.sqrt(np.clip(c, 0, 1)), np.ones(len(P)), SS(sway(P), *PR['hair']), grp='princess')
    # 袖：薄い布。すき間の割合を透け具合に
    zs = [load('pm_sleeve' + s) for s in 'LR']; ts = [load('pt_sleeve' + s) for s in 'LR']; o = len(zs[0]['P']); C = np.concatenate([fill(t['c'].astype(np.float32), t['ok'].astype(bool)) for t in ts], 0); kk = [t['k'].astype(np.float32) for t in ts]; A = np.concatenate([uniform_filter(k / max(k.max(), 1), 5) for k in kk], 0); uv = np.concatenate([z['uv'] * [1, .5] + [0, .5 * i] for i, z in enumerate(zs)]); t = webp('pr_sleeves', disp(C.reshape(-1, 3)).reshape(C.shape), np.clip(A, .02, .96)); put('pr_sleeves', *[np.concatenate([z[a] for z in zs]) for a in 'PN'], np.concatenate([zs[0]['I'], zs[1]['I'] + o]), None, None, SS(np.concatenate([z['w'] for z in zs]), .3, .4), uv, t, grp='princess')
    # 頂点で色を持つ部分：服に隠れる肌を除き、色と形の差で減らす
    for k in ('body', 'lash', 'jewel'):
        z = load('pe_' + k); P, N, I = z['P'], z['N'], z['I'].astype(np.int64); a = np.full((len(P), 3), .4, np.float32); c, s = smooth_irr(I, N, z['c'], z['s'], a, z['ok'], 2 if k == 'body' else 0); 
        if k == 'body': L = lum(c); md = np.median(L[L > np.percentile(L, 40)]); tn = np.median(c[L > md], 0); L2 = md * (np.maximum(L, 1e-3) / md) ** .36; c = (.3 * c / np.maximum(L, 1e-3)[:, None] + .7 * tn / lum(tn)) * L2[:, None] * np.array([1.0, .98, 1.06], np.float32); s = c * 0      # 髪の影で青黒くなる背中と腕：大きな明暗を弱め、陽は遊びの中で当てる
        X, l = disp(c), lit_(c, s); as_ = np.zeros(len(P), np.float32)
        if k == 'body':      # 顔（絵）と首・地肌（頂点の色）の境目：顔に近い所ほど、顔の色と顔の光り方へ寄せる
            fz = load('pm_face'); FX, FA = TX_['face']; fu = fz['uv']; fx = np.clip((fu[:, 0] * FX.shape[1]).astype(int), 0, FX.shape[1] - 1); fy = np.clip((fu[:, 1] * FX.shape[0]).astype(int), 0, FX.shape[0] - 1); from scipy.ndimage import uniform_filter as uf; FX = np.stack([uf(FX[..., a], 9) for a in range(3)], -1); FA = uf(FA, 9); fT = cKDTree(fz['P']); near = lambda Q: (lambda d, i: (d.min(1), FX[fy[i], fx[i]].mean(1), FA[fy[i], fx[i]].mean(1)))(*fT.query(Q, k=6))
            d_, fc, fa = near(P); as_ = np.exp(-(d_ / .030) ** 2).astype(np.float32); X = X * (1 - as_[:, None]) + fc * as_[:, None]; l = l * (1 - as_) + fa * as_
            c0 = P[I].mean(1); n0 = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); n0 /= np.maximum(np.linalg.norm(n0, axis=1, keepdims=True), 1e-9); n0 *= np.sign((n0 * N[I].sum(1)).sum(1))[:, None]; rg = np.random.default_rng(3); D = rg.normal(size=(24, 3)); D /= np.linalg.norm(D, axis=1, keepdims=True); d = np.tile(D, (len(I), 1)); q = np.repeat(np.arange(len(I)), 24); d *= np.sign((d * n0[q]).sum(1))[:, None]; ob = []
            for m in ('skirt', 'bodice'): g = load('pm_' + m); f = f'{TMP}/pc_{m}.tsg'; write(f, g['P'], g['N'], np.ones_like(g['P']), g['I']); ob.append(dict(file=f, mat='chalk'))
            f = f'{TMP}/pc.in'; np.c_[c0[q] + n0[q] * .001, d].astype(np.float32).tofile(f); sc = dict(objects=ob, materials=dict(chalk=dict(col=[1, 1, 1])), lights=[], env={}, cam=dict(pos=[0, 0, 0], look=[0, 0, -1], fov=40), w=1, h=1, spp=1, depth=2, rays=f); run(sc, f'{TMP}/pc.out', log=False); h = (np.fromfile(f'{TMP}/pc.out', np.float32).reshape(-1, 12)[:, 0] > 0).reshape(-1, 24).sum(1); kp = (h < 22) | (c0[:, 1] > 1.31);      # 肩から上の肌は、毛のすき間から見えるので残す
            print('hidden skin', (~kp).sum(), 'of', len(I)); J, _ = simp([0, kp.sum()], I[kp], P, np.c_[N, X, l * .5], [.5, .5, .5, 6, 6, 6, 3], [.00035], sloppy=2); I = J; y = read(f'{TMP}/pr_scalp.tsg'); d_, fc, fa = near(y['P']); b_ = np.exp(-(d_ / .016) ** 2)[:, None]; cy = np.sqrt(SK * .62 + A0 * .30) * (1 - b_) + fc * b_; sh = y['P'][:, 1] < 1.455; nb = cKDTree(P).query(y['P'][sh], k=8)[1]; cy[sh] = X[nb].mean(1); fa[sh] = l[nb].mean(1); ay = np.ones(len(sh), np.float32); ay[sh] = as_[nb].mean(1); I = np.concatenate([I, y['I'].astype(np.int64) + len(P)]); P, N, X, l, as_ = np.concatenate([P, y['P']]), np.concatenate([N, y['N']]), np.concatenate([X, cy.astype(X.dtype)]), np.r_[l, fa], np.r_[as_, ay]; zw = np.r_[z['w'], np.zeros(len(y['P']), z['w'].dtype)]; z = dict(w=zw); print('body', len(I))
        put('pr_' + k, P, N, I, X, l, SS(z['w'], *dict(body=(.13, 0), lash=(0, 0), jewel=(1, .35))[k]) + np.stack([as_ * (.17 if k == 'body' else 0), 0 * as_, 0 * as_, as_], 1), grp='princess')
    tick(t0, 'princess')
if 'nav' in what:
    z = load('nav'); g, c = z['ground'], z['clear']; nx, nz = g.shape; X, Z = np.meshgrid(float(z['x0']) + np.arange(nx) * float(z['step']), float(z['z0']) + np.arange(nz) * float(z['step']), indexing='ij'); a = np.fromfile(os.path.join(CA, 'caustic.f32'), np.float32).reshape(1024, 1024); a = a[:1024, :1024].reshape(512, 2, 512, 2).mean((1, 3)); v = np.clip(np.sqrt(a) * .30, 0, 1); Image.fromarray((np.stack([v] * 3, -1) * 255).astype(np.uint8)).save(f'{OUT}/caus.webp', 'WEBP', quality=82, method=6); n = nx * nz; put('nav', np.stack([X, g, Z], -1).reshape(-1, 3), None, np.arange(n - n % 3).reshape(-1, 3) if n % 3 == 0 else np.r_[np.arange(n), [n - 1] * (3 - n % 3)].reshape(-1, 3), tex='caus.webp', clear=c.reshape(-1), extra=dict(x0=float(z['x0']), z0=float(z['z0']), step=float(z['step']), nx=nx, nz=nz)); tick(t0, 'nav')
f = f'{OUT}/manifest.json'; old = json.load(open(f)) if os.path.exists(f) else []; gs = {e['group'] for e in MAN}; json.dump([e for e in old if e['group'] not in gs] + MAN, open(f, 'w')); print({g: sum(e['nt'] for e in json.load(open(f)) if e['group'] == g) for g in sorted({e['group'] for e in json.load(open(f))})})

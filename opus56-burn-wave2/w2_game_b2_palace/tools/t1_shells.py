"""開く貝の網：殻ごとに軽くし、開いた姿のまま世界の光で焼く → tcl_<n>.npz（P,N,I,c,s,h,m）と shells.json（蝶番・真珠・正面）"""
from a3_cull import *; from orient import orient; from clams import *; from a5_bake import subdivide, compact
if __name__ == '__main__':
    t0 = time.time(); spp = int(sys.argv[1]) if len(sys.argv) > 1 else 8; O, m, L, tr = world2(); MK = list(m); ALL = []; J = []
    def lighten(P, N, C, I, S, h, mats, e, el):
        """殻ごと・物質ごとに減らしてから、el の目に刻む"""
        g = S.astype(int) * 2 + (h[I].mean(1) > .5); od = np.argsort(g, kind='stable'); I, S, g = I[od], S[od], g[od]; b = np.flatnonzero(np.r_[True, np.diff(g) > 0, True]); A = np.c_[N, np.sqrt(np.maximum(C, 0)), h * 3]; Q, r = simp(b, I, P, A, [.4, .4, .4, 3, 3, 3, 8], np.full(len(b) - 1, e)); mv = np.zeros(len(P), int); mv[I.ravel()] = np.repeat(S, 3); Q, P, N, C, h, mv = compact(Q, P, N, C, h, mv); import a5_bake as a5; a5.tube = lambda X: np.full(len(X), el); P, N, C, mv, V, Q, _ = subdivide(P, N, C, mv, h[:, None], Q, np.arange(len(Q)), 1., 0.); return P, N, C, Q, V[:, 0], np.array([MK.index(x) for x in mats])[mv]
    for n, p, i, M, k, s0, s1, tn in tr:
        R = M[:, :3] / np.linalg.norm(M[:, 0]); s = np.linalg.norm(M[:, 0]); P = apply(M, k['P']); a = lighten(P, k['N'] @ R.T, k['C'] * tn, k['I'], k['S'], k['h'], k['mats'], .0030, .060); ALL.append((f'clam{n}',) + a); ax = R[:, 0]; J.append(dict(name=f'clam{n}', src=f's{p[0]}/{p[1]}#{i}', pivot=apply(M, k['pivot'][None])[0], axis=ax, angle=k['angle'], pearl=apply(M, k['pearl'][0][None])[0], r=k['pearl'][1] * s, sink=R @ k['sink'][0] * s, shrink=k['sink'][1], front=R[:, 2], up=R[:, 1], width=k['width'] * s, scale0=s0, scale1=s1, pos=M[:, 3])); print('clam', n, len(a[3]), end=' | ')
    mo, hinge, f, side, pr, (TL, TU) = mother(); G = []; o_ = 0
    for q in mo:
        g = q['q']; I = g['I'].astype(np.int64)[q['keep']]; I, P, N, C, h = compact(I, g['P'], g['N'], g.get('C', np.ones_like(g['P'])), q['h']); r = lighten(P, N, C, I, np.zeros(len(I), int), h, ['nacre'], .0032, .055); G.append((r[0], r[1], r[2], r[3] + o_, r[4], r[5])); o_ += len(r[0]); print(q['name'], len(r[3]), end=' | ')
    ALL.append(('mother',) + tuple(np.concatenate([g[k] for g in G]) for k in range(6))); ax = np.cross(np.array([0, 1., 0]), f); J.append(dict(name='mother', src='s1/s1_clam', pivot=hinge, axis=np.cross([0, 1., 0], f), angle=72., sink=np.array([0, -.11, 0]) - f * .06, shrink=.60, pearl=pr[0], r=pr[1], front=f, up=np.array([0, 1., 0]), width=1.76, scale0=1, scale1=1, pos=hinge + f * .5)); print()
    # 見える側を表に（開いた姿で、まわりの目から）
    for q, a in enumerate(ALL): v, N2, I2 = orient(a[1], a[2], a[4], 'or_' + a[0]); ALL[q] = (a[0], a[1][v], N2, a[3][v], I2, a[5][v], a[6][v])
    # 閉じる向きの検査：角度ぶん回すと上の殻の先が下がること
    for a, j in zip(ALL, J):
        x = a[1][a[5] > .9]; tip = x[np.argmax(x[:, 1])] - j['pivot']; k = j['axis'] / np.linalg.norm(j['axis']); w = np.radians(j['angle']); a_ = 0; y = tip * np.cos(w) + np.cross(k, tip) * np.sin(w) + k * (k @ tip) * (1 - np.cos(w)); 
        fr = np.array(j['front']); assert y @ fr > tip @ fr and y[1] < tip[1] + .02, (j['name'], tip, y)
        print(j['name'], 'tip(前,上)', (tip @ fr).round(2), tip[1].round(2), '→', (y @ fr).round(2), y[1].round(2))
    s = scene(sceneobs(O), m); P = np.concatenate([a[1] for a in ALL]); N = np.concatenate([a[2] for a in ALL]); r = bake(s, P, N, spp, .006, .0035, .02, 't1'); a_ = 0; tick(t0, 'baked', len(P), 'ok', (r['k'] > 0).mean())
    for a, j in zip(ALL, J): n = len(a[1]); sl = slice(a_, a_ + n); a_ += n; np.savez(f"{TMP}/tcl_{a[0]}.npz", P=a[1], N=a[2], I=a[4], h=a[5], m=a[6], c=r['c'][sl], s=r['s'][sl], a=r['a'][sl], ok=r['k'][sl] > 0)
    json.dump(J, open(f'{TMP}/shells.json', 'w'), default=lambda x: np.asarray(x).tolist(), ensure_ascii=False, indent=1); tick(t0, 'tris', sum(len(a[4]) for a in ALL))

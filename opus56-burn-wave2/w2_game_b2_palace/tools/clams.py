"""開く貝：B2 の貝の部品を「下の殻・上の殻（蝶番のまわりに回る）・蝶番の板」に分ける。大粒の真珠は外して、実行時に動く球に替える"""
from common import *
from kit import rot, norm
# (意味マップの id の元, 区画, 部品名, 元の配置に最も近い座標, 目当ての幅 m, 向きの補正角)  ← 位置は B2 のまま。S2 の蛤は 5 歳の指で押せる大きさへ拡大する
TREASURE = [(2, '貝5', (-7.2, 4.4), 1.02, (.80, .60)), (3, 'clam2', (7.7, -3.4), 1.04, None), (2, '貝5', (-3.8, -6.6), .98, (.50, .87)), (3, 'clam1', (8.2, -9.2), .98, None), (2, '貝5', (-9.4, -9.8), .92, (.35, .94)), (2, '貝5', (-2.2, -18.4), 1.0, (.62, .78)), (3, 'clam1', (9.8, -19.5), 1.08, None), (2, '貝5', (-2.8, -26.1), 1.0, (.62, .78))]
def comp(P, I):
    """つながりの島の番号（同じ位置の頂点はつながっているとみなす）"""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    _, r = np.unique(np.round(P / 1e-5).astype(np.int64), axis=0, return_inverse=True); r = r.ravel(); J = r[I]; n = r.max() + 1; _, l = connected_components(coo_matrix((np.ones(len(J) * 2), (np.r_[J[:, 0], J[:, 1]], np.r_[J[:, 1], J[:, 2]])), shape=(n, n)), directed=False); return l[r]
def kind(sec, name, obs):
    """単位の貝：dict(P,N,C,I,S, h=上の殻なら1, mats, pivot, angle(閉じるための回転・度, x軸まわり), pearl=(中心,半径), front=+z)"""
    o = [o for o in obs if o['sec'] == sec and o['name'] == name and head(o['path'])[1] == 0][0]; q = read(o['path']); P, N, C, I, S = q['P'], q['N'], q['C'], q['I'].astype(np.int64), q['S']; M = o.get('mats') or [o['mat']]; h = np.zeros(len(P), np.float32); k = comp(P, I); u, n = np.unique(k, return_counts=True)
    if sec == 2:
        y, z0 = (.38 - .10) * .24, -.60 * .24; pv = np.array([0, y, z0]); ang = 104.; pearl = (np.array([0, .0763, .0042]) + [0, .012, 0], .0696); top = P[:, 1] > y + .05
    else: pv = np.array([0, .42, 0]); ang = 82.; pearl = (np.array([0, .40, .50]), .185); top = P[:, 1] > .75
    # 上の殻＝いちばん高い所まで伸びる島
    c = [a for a in u if P[k == a][:, 1].max() > pv[1] + (.18 if sec == 2 else .8) and P[k == a][:, 1].min() > pv[1] - .12]; h[np.isin(k, c)] = 1; keep = np.ones(len(I), bool)
    if sec == 3: keep = np.array([M[s] != 'pearl_s' for s in S])      # 部品の中の真珠は外す
    return dict(P=P, N=N, C=C, I=I[keep], S=S[keep], h=h, mats=M, pivot=pv, angle=ang, pearl=pearl, sink=(np.array([0, -.015, 0]), .97) if sec == 2 else (np.array([0, -.15, -.04]), .80), width=float(np.ptp(P[:, 0])), top=c)
def treasures(obs):
    """[(番号, 部品, 元の配置番号, 新しい行列 3x4, 単位の貝)]"""
    out = []; K = {}
    for n, (sec, name, xz, w, fr) in enumerate(TREASURE):
        if (sec, name) not in K: K[(sec, name)] = kind(sec, name, obs)
        k = K[(sec, name)]; o = [o for o in obs if o['sec'] == sec and o['name'] == name][0]; p = o['M'][:, [0, 2], 3]; i = int(np.argmin(np.linalg.norm(p - xz, axis=1))); M = o['M'][i].astype(float).copy(); s = np.linalg.norm(M[:, 0])
        if fr: u = norm(M[:, 1]); z = norm(np.array([fr[0], 0, fr[1]]) - u * (u @ [fr[0], 0, fr[1]])); M[:, :3] = np.stack([np.cross(u, z), u, z], 1) * s
        M[:, :3] *= w / k['width'] / s; out.append((n, (sec, name), i, M, k, s, w / k['width'], o['tn'][i].copy()))
    return out
def mother():
    """母貝（泉のシャコ貝）：下殻 13 度・上殻 52 度。蝶番の軸は殻の幅の向き。h は「上の殻と同じだけ回る割合」（蝶番の板は途中の値）"""
    sys.path.insert(0, os.path.join(B2, 'world', 's1_path')); import spring as sp
    sh, hinge, f = sp.clam_mesh(); side = np.cross([0, 1., 0], f); A = read(f'{CA}/s1_clam.tsg'); from scipy.spatial import cKDTree; TL, TU = cKDTree(sh[0][0]), cKDTree(sh[1][0]); out = []
    for n in ('s1_clam', 's1_hinge', 's1_drip'):
        q = A if n == 's1_clam' else read(f'{CA}/{n}.tsg'); P = q['P'].astype(float); dl, du = TL.query(P)[0], TU.query(P)[0]
        if n == 's1_hinge': r = P - hinge; el = np.degrees(np.arctan2(r[:, 1], r @ f)); h = np.clip((el - 13) / 39, 0, 1); bad = np.hypot(r[:, 1], r @ f) < .06; h[bad] = .5; keep = np.ones(len(q['I']), bool)
        elif n == 's1_clam': h = (du < dl).astype(float); keep = np.ones(len(q['I']), bool)
        else: h = (du < dl).astype(float); on = np.minimum(dl, du) < .035; keep = on[q['I']].all(1) & (np.ptp(h[q['I']], axis=1) == 0)
        out.append(dict(name=n, q=q, h=h.astype(np.float32), keep=keep))
    return out, hinge, f, side, (hinge + f * .60 + np.array([0, .10, 0]), .185), (TL, TU)
DYN1 = ('s1_clam', 's1_hinge', 's1_bigpearl')
def world2(light=False):
    """焼き込みと網づくりに使う世界：泳ぐ物・泡・大粒の真珠を除き、宝の貝は新しい大きさで置き直す。dyn=True は静かな網には入れない（別の部品として書き出す）"""
    from a1_visible import skip
    obs, m, L = world(); tr = treasures(obs); O = []; gone = {}
    for n, p, i, M, k, s0, s1, tn in tr: gone.setdefault(p, []).append(i)
    for o in obs:
        if skip(o) or o['name'] == 's1_bigpearl': continue
        o = dict(o); p = (o['sec'], o['name']); o['idx'] = np.arange(len(o['M']))
        if p in gone:
            q = np.setdiff1d(np.arange(len(o['M'])), gone[p]); o['M'], o['tn'], o['idx'] = o['M'][q], o['tn'][q], q; f = f"{TMP}/x_{os.path.basename(o['path'])[:-4]}.ins"; np.c_[o['M'].reshape(-1, 12), o['tn']].astype(np.float32).tofile(f); o['ins'] = f
        o['dyn'] = o['name'] in DYN1; O.append(o)
    for n, p, i, M, k, s0, s1, tn in tr:
        f = f'{TMP}/tc{n}.tsg'; write(f, apply(M, k['P']), k['N'] @ (M[:, :3] / np.linalg.norm(M[:, 0])).T, k['C'] * tn, k['I'], k['S']); O.append(dict(name=f'宝の貝{n}', sec=p[0], path=f, file=f, mats=k['mats'], M=np.eye(3, 4, dtype=np.float32)[None], tn=np.ones((1, 3), np.float32), ins=None, dyn=True, idx=np.array([0])))
    return O, m, L, tr
def sceneobs(O): return [dict(file=o['path'], **({'mats': o['mats']} if o.get('mats') else {'mat': o['mat']}), **({'insts': o['ins']} if o['ins'] else {})) for o in O]
if __name__ == '__main__':
    t0 = time.time(); O, m, L, tr = world2(); tick(t0, len(O))
    for n, p, i, M, k, s0, s1, tn in tr: f = M[:, 2] / np.linalg.norm(M[:, 2]); print(n, p, i, M[:, 3].round(2), 'front', f.round(2), 'det', np.linalg.det(M[:, :3]).round(2), 'scale %.2f→%.2f' % (s0, s1))
    q, hinge, f, side, pr, _ = mother(); print('mother', hinge.round(3), f.round(3), pr[0].round(3), [(a['name'], len(a['q']['P']), float(a['h'].mean().round(2)), int(a['keep'].sum())) for a in q]); tick(t0)

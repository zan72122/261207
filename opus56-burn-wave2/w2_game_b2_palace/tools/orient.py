"""面の表裏をそろえる（貝・生き物用）。まわりの目から見えた側を、ひと続きの面ごとの多数決で表にする"""
from common import *; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
def orient(P, N, I, tag='or', cams=None, n=400000):
    """戻り値 (頂点の取り出し v, 新しい N, 新しい I)。v で他の頂点の値も並べ直す"""
    import common; I = np.asarray(I, np.int64); f = f'{TMP}/{tag}.tsg'; write(f, P, N, np.ones_like(P), I); c = (P.min(0) + P.max(0)) / 2; R = np.linalg.norm(P - c, axis=1).max()
    if cams is None: k = np.arange(96) + .5; th = np.arccos(1 - 2 * k / 96); ph = k * 2.399963; cams = c + R * 1.9 * np.stack([np.sin(th) * np.cos(ph), np.cos(th), np.sin(th) * np.sin(ph)], 1)
    np.asarray(cams, np.float32).tofile(f'{TMP}/{tag}.in'); s = scene([dict(file=f, mat='chalk')], dict(chalk=dict(col=[1, 1, 1]))); s.update(vis=f'{TMP}/{tag}.in', visn=n, prim=True); old = common.BAKE; common.BAKE = '/tmp/claude-0/s/082130935698/scratchpad/bt2/release/tsumugi'
    try: run(s, f'{TMP}/{tag}.out', log=False)
    finally: common.BAKE = old
    q = np.fromfile(f'{TMP}/{tag}.out', np.uint32).astype(np.int64); np_ = (len(q) - 2) // 2; hit, back = q[2:2 + len(I)], q[2 + np_:2 + np_ + len(I)]; nv = len(P); _, w = np.unique(np.round(P / 1e-5).astype(np.int64), axis=0, return_inverse=True); e = np.concatenate([I[:, [0, 1]], I[:, [1, 2]]]); _, cc = connected_components(coo_matrix((np.ones(len(e), np.int8), (e[:, 0], e[:, 1])), shape=(nv, nv)), directed=False); k = cc[I[:, 0]]; sc = np.bincount(k, hit - 2. * back, minlength=cc.max() + 1); fl = sc[k] < 0
    # 巻きは合っていても法線だけ逆のものもある：三角形の向きと法線の符号を先に見る
    g = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); face = np.where(fl[:, None], -g, g); u, r = np.unique(I.ravel() * 2 + np.repeat(fl, 3), return_inverse=True); v, gg = u // 2, u % 2; J = r.reshape(-1, 3).copy(); J[fl] = J[fl][:, ::-1]; N2 = N[v].copy(); acc = np.zeros((len(v), 3)); [np.add.at(acc, J[:, a], face) for a in range(3)]; sg = np.sign(np.einsum('ij,ij->i', acc, N2)); sg[sg == 0] = 1; N2 *= sg[:, None].astype(np.float32)
    print(tag, '裏返した面', round(float(fl.mean()), 3), '法線の反転', round(float((sg < 0).mean()), 3), '見えない面', round(float((hit == 0).mean()), 3), flush=True); return v, N2, J

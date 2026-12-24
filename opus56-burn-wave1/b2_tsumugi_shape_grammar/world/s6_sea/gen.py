"""S6 海底・海藻林・泳ぐ者・海山：python3 world/s6_sea/gen.py → cache/s6.json（引数に段の名を並べると、その段だけ彫り直して合わせる：gen.py swim forest）
 段の順＝海底の網(seabed) → 泳ぐ者(swim) → 岩礁と海藻林(forest) → 急斜面の岩棚(slope) → 左手前の小径(lane) → 参道の背後と右の庭の手前(back) → 海山・帆船・列柱(far) → 小物と物語(small)。後の段は前の段の実体（網の高さ・船の位置）を読む。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from world.s6_sea.common import *
STAGES = ['seabed', 'swim', 'forest', 'slope', 'cliff', 'lane', 'back', 'far', 'small']
SWIM = ('鯨', 'anthias', 'silver', 'tang', 'butter', 'angel', 'veil', 'puff', '鱏', '亀', '海月')
def clear(b):
    """他区画の実形状（solid.npz）に触れた物：泳ぐ者は 0.7m ずつ上へ逃がし（8回まで）、だめなら・植物や岩なら置かない"""
    from world.s6_sea.occupy import BOX, CV; n = ((BOX[1] - BOX[0]) / CV).astype(int); Zs = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'solid.npz')); TB = {q: np.unpackbits(Zs[q])[:n.prod()].astype(bool) for q in 'AB'}; up = gone = 0; ROCK = ('棚', '角', '控', '露頭', '転石', '段礁')      # 岩は珊瑚や草と触れてよいので、建物と滝だけをよける
    def hit(M, V, A, c=2): q = np.floor((np.einsum('nij,mj->nmi', M[:, :, :3], V) + M[:, None, :, 3] - BOX[0]) / CV).astype(int); k = ((q >= 0) & (q < n)).all(-1); q = np.clip(q, 0, n - 1); return (A[q[..., 0] * n[1] * n[2] + q[..., 1] * n[2] + q[..., 2]] & k).sum(1) >= c
    from scipy.spatial import cKDTree
    HM, HL = Zs['HM'], Zs['HL']; HC = HM[:, :, 3] + np.einsum('nij,nj->ni', HM[:, :, :3], (HL[:, :3] + HL[:, 3:]) / 2); HR = np.linalg.norm((HL[:, 3:] - HL[:, :3])[:, [0, 2]], axis=1) / 2 * np.linalg.norm(HM[:, :, 0], axis=1) + 2.5; HT = cKDTree(HC[:, [0, 2]]) if len(HC) else None; HI = np.linalg.inv(HM[:, :, :3]) if len(HC) else None; inn = 0
    def indoor(M, V):
        """家の中に点の1割以上が入っている物（家ごとに逆行列で中へ入れて見る。立体の表の外の丘の家も、大きな目印の建物も調べる）"""
        h = np.zeros(len(M), bool)
        if HT is None or not len(M): return h
        for i, g in enumerate(cKDTree(M[:, [0, 2], 3]).query_ball_point(HC[:, [0, 2]], HR)):
            if g: L = np.einsum('ij,nmj->nmi', HI[i], np.einsum('nij,mj->nmi', M[g][:, :, :3], V) + M[g][:, None, :, 3] - HM[i, :, 3]); h[g] |= ((L > HL[i, :3]) & (L < HL[i, 3:])).all(-1).mean(1) > .08
        return h
    for k in list(b.buf):
        if k in ('泡', '珠', '真珠') or k.startswith(('峰', '稜', '帆船', '巨柱', '冠木', '灯家', '壁板')) or k.startswith(('蝶魚', '海馬')): continue
        d = load(b.parts[k][0]['file']); V = (d['P'] if 'P' in d else d['CP'][:, :3]).astype(float); m = sum(len(q[0]) for q in b.buf[k]); V = V[np.random.default_rng(2).choice(len(V), min(len(V), 500 if m < 900 else 60), replace=False)]; L = []
        for M, t in b.buf[k]:
            M = np.array(M, copy=True); A = TB['B' if k.startswith(ROCK + ('受',)) else 'A']; h = hit(M.astype(float), V, A, .2 * len(V) if k[0] == '受' else 2)      # 受け岩は他区画の岩に接するのが役目なので、建物へ2割以上入った物だけ外す
            if k.startswith(SWIM):
                for _ in range(8):
                    if not h.any(): break
                    up += int(h.sum()); M[h, 1, 3] += .7; h[h] = hit(M[h].astype(float), V, A)
            else: w = indoor(M.astype(float), V[:60]); inn += int((w & ~h).sum()); h = h | w
            gone += int(h.sum()); L.append((M[~h], t[~h] if t is not None and np.ndim(t) == 2 and len(t) == len(M) else t))
        b.buf[k] = L
    print(f'  他区画との接触：上へ逃がした延べ {up} 回、置かなかった物 {gone} 個（うち家の中だけで見つけた物 {inn}）')
RIM = ('岩柱', '天然橋', '段礁', '峰', '稜線')                                          # 裾の全周が埋まっているべき物
LOW = ('大昆布', '帯昆布', '海草', '転石', '帆立', '巻貝', '海星', '雲丹', '円貝', '蟹', 'ヤドカリ', '砂の宮殿', '大巻貝', '大シャコ', '壺', '錨')   # いちばん低い所が触れていればよい物
def floating(b):
    """浮き検査：大きな物は裾の全周、小さな物は最下部が、彫った網より 4cm 以上浮いていないか（稜線の棚の上の物は棚に置くので除く）"""
    c = b.buf['稜線'][0][0][0][:, 3].astype(float); bad = n = 0
    for k, L in b.buf.items():
        if not k.startswith(RIM + LOW): continue
        M = np.concatenate([a for a, _ in L]).astype(float); M = M if k == '稜線' or k[0] == '峰' else M[np.hypot(M[:, 0, 3] - c[0], M[:, 2, 3] - c[2]) > 175]; f = b.parts[k][0]['file']
        if not len(M): continue
        if k.startswith(RIM): g = np.array([gap(f, m)[1].max() for m in M])
        else: d = load(f); V = (d['P'] if 'P' in d else d['CP'][:, :3]).astype(float); V = V[np.argsort(V[:, 1])]; lo = np.concatenate([V[:: max(1, len(V) // 400)], V[:20]]); W_ = np.einsum('nij,mj->nmi', M[:, :, :3], lo) + M[:, None, :, 3]; g = (W_[..., 1] - stick(W_[..., 0], W_[..., 2])).min(1)
        if k.startswith('転石'):                                                            # 崖の岩板の段に載る小石は、壁の側へ .7m 寄せた所の海底と比べる
            from world.s6_sea.cliff import zone; z_ = np.flatnonzero((g > .04) & (zone(M[:, 0, 3], M[:, 2, 3]) > 0))
            if len(z_): nh = norm(gnormal(M[z_, 0, 3], M[z_, 2, 3], 1.6) * [1, 0, 1]); X_ = W_[z_] - nh[:, None] * .7; g[z_] = (W_[z_][..., 1] - stick(X_[..., 0], X_[..., 2])).min(1)
        q = g > .04; n += len(M); bad += int(q.sum())
        if q.any(): print('   浮き:', k, int(q.sum()), '/', len(M), '最大', round(float(g.max()), 2), 'm', M[g.argmax(), :, 3].round(1))
    print(f'  浮き検査：{n} 個中 {bad} 個'); return bad
def aside(b):
    """大シャコ貝の口に葉がかからないよう、丈に応じて植物をよける（葉は潮下へ流れるので、潮上側ほど広く）"""
    from world.s6_sea.small import clams; C = clams()
    for k, L in b.buf.items():                                                              # 参道の端の広場と、その階段の先 6m は空ける
        if k.startswith(SWIM) or k in ('泡', '真珠') or k.startswith(('峰', '稜', '帆船', '冠木', '灯家')): continue
        d = load(b.parts[k][0]['file']); R = min(np.hypot(*(d['P'] if 'P' in d else d['CP'][:, :3])[:, [0, 2]].T).max(), 6.)
        for i, (M, t) in enumerate(L): m = R * np.linalg.norm(M[:, :, 0], axis=1) * (.6 if k != '円貝' else .1); keep = (apron(M[:, 0, 3], M[:, 2, 3]) > 2. + m) & (np.hypot(M[:, 0, 3] - PLAZA[0], M[:, 2, 3] - PLAZA[1]) > 6.2 + m); L[i] = (M[keep], t[keep] if t is not None and np.ndim(t) == 2 and len(t) == len(M) else t)
    for k, L in b.buf.items():
        if not k.startswith(('帯昆布', '大昆布', '海草', '羽藻', 'あおさ')): continue
        h = {'帯': 4.2, '大': 9., '海': .9, '羽': 1.2, 'あ': .5}[k[0]]
        for i, (M, t) in enumerate(L):
            s = np.linalg.norm(M[:, :, 0], axis=1); keep = np.ones(len(M), bool)
            for x, z, r, _ in C: dx, dz = M[:, 0, 3] - x, M[:, 2, 3] - z; up = np.clip(dx * TIDE[0] + dz * TIDE[2], -h * s, 0); keep &= np.hypot(dx - up * TIDE[0], dz - up * TIDE[2]) > 1.35 * r + .30 * h * s
            L[i] = (M[keep], t[keep] if t is not None and np.ndim(t) == 2 and len(t) == len(M) else t)
def main(only):
    t = time.time()
    for n in STAGES:
        if not only or n in only: __import__(f'world.s6_sea.{n}', fromlist=['build']).build()
    b = merge(STAGES); from world.s6_sea.cliff import lift; lift(b); aside(b); clear(b); from world.s6_sea.fit import fit; fit(b); b.write(dict(浮き=floating(b))); print(f'S6 通し {time.time() - t:.0f}s')
if __name__ == '__main__': main(sys.argv[1:])

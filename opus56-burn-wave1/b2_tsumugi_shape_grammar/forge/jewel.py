"""飾り：首に沿わせた銀の鎖（一環ずつ）と氷の雫、耳の雫。肌の場に触れる高さで置く。"""
from kit import *
import field
from field import samp
from hall import crystal
PARTS = [('jw_chain', 'silver'), ('jw_gem', 'gem'), ('jw_cap', 'silver'), ('jw_k', 'pearl')]
def build():
    B = np.load(os.path.join(CACHE, 'posed.npz')); D = np.load(os.path.join(CACHE, 'head.npz')); H = D['H']; n0 = B['J_neck01']; f = field.bake(B['v'], B['I'], n0 - [.16, .14, .16], n0 + [.16, .12, .16], .003); fw = np.array([0, 0, 1.]) @ rot([0, 1, 0], -50).T; sd = np.cross([0, 1., 0], fw); up = np.array([0, 1., 0]); W, G, GN, GI, K, KR, CAP = [], [], [], [], [], [], []; o = 0
    def ring(drop, back):
        """喉元で drop だけ下がる首回りの線"""
        th = np.linspace(0, 2 * np.pi, 720, endpoint=False); P = []
        for a in th:
            fr = np.cos(a); y = back - (back + drop) * (.5 + .5 * fr) ** 1.6; c = n0 + up * y - fw * .012; d = fw * fr + sd * np.sin(a); r = .02
            while r < .14 and samp(f['g'], f['o'], f['h'], *(c + d * r)) < .0011: r += .0004
            P.append(c + d * r)
        from scipy.ndimage import gaussian_filter1d as gf
        return gf(np.array(P), 4, axis=0, mode='wrap')
    P = ring(.052, .030); q = np.concatenate([P, P[:1]]); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); m = int(L[-1] / .0021); s = np.linspace(0, L[-1], m, endpoint=False); C = np.stack([np.interp(s, L, q[:, k]) for k in range(3)], 1); T = norm(np.roll(C, -1, 0) - np.roll(C, 1, 0)); Nn = norm(C - (n0 + (C - n0) @ up[:, None] * up)); Bn = np.cross(T, Nn)
    # 粗い場（3mm）は鎖骨や首の筋の稜線を知らない。彫り終わった肌の頂点までの高さを測り、沈む所だけ鎖をなだらかに持ち上げる
    from scipy.spatial import cKDTree; from scipy.ndimage import maximum_filter1d, gaussian_filter1d; b = load('body'); q = b['P'].astype(float); u = np.linalg.norm(q - C.mean(0), axis=1) < .16; q, qn = q[u], b['N'][u].astype(float); tr = cKDTree(q)
    def height(X): _, i = tr.query(X, k=12); return np.einsum('nkj,nkj->nk', X[:, None] - q[i], qn[i]).min(1)
    h0 = height(C)
    for _ in range(4): C = C + Nn * gaussian_filter1d(maximum_filter1d(np.clip(.0014 - height(C), 0, None), 9, mode='wrap'), 2.5, mode='wrap')[:, None]
    T = norm(np.roll(C, -1, 0) - np.roll(C, 1, 0)); Bn = np.cross(T, Nn); print('鎖の肌からの高さ mm 前 最小 %.2f ・沈み %d環 → 後 最小 %.2f ・沈み %d環' % (h0.min() * 1e3, (h0 < .0009).sum(), height(C).min() * 1e3, (height(C) < .0009).sum()))
    a = np.linspace(0, 2 * np.pi, 15)
    for k in range(m): e = Nn[k] if k % 2 else Bn[k]; e = norm(e * .8 + (Bn[k] if k % 2 else Nn[k]) * .3); W.append(np.concatenate([C[k] + T[k] * (np.cos(a) * .00155)[:, None] + e * (np.sin(a) * .00085)[:, None], np.full((15, 1), .00026)], 1))
    def drop(p, s, tilt=None):
        nonlocal o
        X, I, N = crystal(6, .017, .0042, .45, .22); R = np.stack([sd, up, fw], 1); X = X * s @ R.T + p; G.append(X); GN.append(N @ R.T); GI.append(I + o); o += len(X); a = np.linspace(0, 2 * np.pi, 20)
        for r, y in ((.0012, -.0002), (.0022, -.0016), (.0033, -.0030)): W.append(np.concatenate([p + s * (up * y + (sd * np.cos(a)[:, None] + fw * np.sin(a)[:, None]) * r), np.full((20, 1), .00030 * s)], 1))
    front = C[np.argmax(C @ fw - 3 * (C @ up))]; j = np.argmin(np.linalg.norm(C - front, axis=1))
    for dk, sc in ((0, 1.25), (-7, .72), (7, .72), (-14, .55), (14, .55)): i = (j + dk) % m; p = C[i] + Nn[i] * .0016 - up * .0016; K.append(p); KR.append(.0011 * sc + .0003); drop(p - up * .0012, sc)
    for dk in range(-60, 61, 6): i = (j + dk) % m; (abs(dk) > 16) and (K.append(C[i] + Nn[i] * .0006), KR.append(.00105))
    ear = D['ear'] > .5; PE = D['Q'][ear]
    for sg in (1, -1):
        e = PE[PE[:, 0] * sg > 0]; lo = e[e[:, 1] < e[:, 1].min() + .0045]; p = lo.mean(0) + np.array([sg * .0012, .0016, .0008]); p = p @ H[:3, :3].T + H[:3, 3]; K.append(p); KR.append(.0021); a = np.linspace(0, 2 * np.pi, 20); W.append(np.concatenate([p - up * .0036 + up * (np.cos(a) * .0020)[:, None] + fw * (np.sin(a) * .0011)[:, None], np.full((20, 1), .00028)], 1)); drop(p - up * .0056, 1.15)
    curves('jw_chain', W); mesh('jw_gem', np.concatenate(G), np.concatenate(GI), N=np.concatenate(GN)); spheres('jw_k', np.array(K), np.array(KR), C=lch(.93, .018, 30)); spheres('jw_cap', np.array(K), np.array(KR) * .3); print('jewel links', m, 'front', front)
if __name__ == '__main__': build()

"""段瀑の水の帯と真珠の筋：海底と S6 の岩の前面を光線で測り、その手前を通って受け皿の水面へ沈める。形の素は『単位の滝』と同じ式"""
from props import *
import json, os
from scipy import ndimage as nd
from amp.scatter import rays
STRIPS = []                                            # 決まった帯（原点, 横, 外向き, 局所の網 nu×nv×3）。岩を退ける判定に使う
WL = .27                                               # 水盤の縁から水底までの深さ（半径に対する比）。帯はここまで沈める
_S = []
def cliffscene():
    if not _S: _S.extend(o for o in json.load(open(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'cache', 's6.json')))['objects'] if 's6_seabed' in o['file'] or 's6_rk_' in o['file'])
    return _S
def front(X, D, reach=3.5):
    """点 X から外向き D へ見て、崖の面がどれだけ前に出ているか(m)。負なら崖は後ろ"""
    s = X.shape[:-1]; X, D = X.reshape(-1, 3), np.broadcast_to(D, X.shape).reshape(-1, 3); t = rays(cliffscene(), X + D * reach, -D, tag='s4_water')['t']; return np.where(t < 0, -9., reach - t).reshape(s)
def downhill(X):
    """宮殿座標の点 X(n,3) のまわり 2.5m で均した、斜面の下り向き（水平の単位ベクトル）"""
    e = 2.5; x, z = X[:, 0], X[:, 2]; g = -np.stack([gy(x + e, z) - gy(x - e, z), 0 * x, gy(x, z + e) - gy(x, z - e)], 1); return g / np.maximum(np.linalg.norm(g, axis=1), 1e-6)[:, None]
def settle(P, fr, tg, clear=.12):
    """P(n,nu,nv,3) 局所の面, fr(n,3,3)=原点・横・外向き, tg(n,4)=受け皿の心の局所 x,z・水底の局所 y・半径。斜面の下り向きへ押して崖の手前へ出し、下端を受け皿の内へ沈める。戻り値 (面, 押した最大の量)"""
    n, nu, nv = P.shape[:3]; W = np.linspace(0, 1, nv); up = np.array([0, 1., 0]); Y = P.copy(); wd = lambda Q: fr[:, None, None, 0] + Q[..., :1] * fr[:, None, None, 1] + Q[..., 1:2] * up + Q[..., 2:3] * fr[:, None, None, 2]
    mid = fr[:, 0] + .5 * tg[:, :1] * fr[:, 1] + .5 * tg[:, 1:2] * fr[:, 2] - O; N = downhill(mid); nl = np.stack([(N * fr[:, 1]).sum(1), (N * fr[:, 2]).sum(1)], 1); Z = np.broadcast_to(N[:, None, None], P.shape); su, sv = max(1, nu // 24), max(1, nv // 24); iu = np.unique(np.r_[np.arange(0, nu, su), nu - 1]); iv = np.unique(np.r_[np.arange(0, nv, sv), nv - 1]); big = np.zeros(n)
    def push(Q, tail):
        f = front(wd(Q[:, iu][:, :, iv]), Z[:, iu][:, :, iv]); d = np.clip(f + clear, 0, 1.6); k = (1, min(5, len(iu)), 5); d = nd.gaussian_filter(nd.maximum_filter(d, k), (0, 1.1 if len(iu) > 3 else 0, 1.1)); u_, v_ = np.meshgrid(np.interp(np.arange(nu), iu, np.arange(len(iu))), np.interp(np.arange(nv), iv, np.arange(len(iv))), indexing='ij'); d = np.stack([nd.map_coordinates(d[i], [u_, v_], order=1) for i in range(n)]) * ss(-.05, .05, W) * tail; big[:] = np.maximum(big, d.reshape(n, -1).max(1)); return d
    def move(Q, d): Q[..., 0] += d * nl[:, None, None, 0]; Q[..., 2] += d * nl[:, None, None, 1]
    move(Y, push(Y, 1.)); e = Y[:, :, -1]; yw, R = tg[:, 2][:, None], tg[:, 3][:, None]; v = e[..., [0, 2]] - tg[:, None, :2]; m = v.mean(1, keepdims=True); lm = np.maximum(np.linalg.norm(m, axis=-1, keepdims=True), 1e-6); v = v - m + m * np.minimum(1, .50 * R[..., None] / lm)
    for it in range(4):
        q = v + tg[:, None, :2]; q = np.stack([q[..., 0], np.broadcast_to(yw + .05 * R + .03, q.shape[:2]), q[..., 1]], -1)[:, :, None]; f = front(wd(q), Z[:, :, :1])[:, :, 0]; dz = np.clip(f + .14, 0, 1.6); dz = nd.gaussian_filter1d(nd.maximum_filter1d(dz, 9, axis=1), 2.5, axis=1) if nu > 9 else dz; v = v + dz[..., None] * nl[:, None]; v = v * np.minimum(1, .70 * R / np.maximum(np.linalg.norm(v, axis=-1).max(1, keepdims=True), 1e-6))[..., None]
    q = v + tg[:, None, :2]; E = np.stack([q[..., 0], np.broadcast_to(yw - .04, q.shape[:2]), q[..., 1]], -1); r = ss(.42, 1, W)[None, None, :, None]; Y = Y + r * (E[:, :, None] - Y[:, :, -1:])
    clear += .08
    for _ in range(3): move(Y, push(Y, 1 - ss(.88, 1, W)))
    return Y, big
def overwater(X, gap=.10):
    """真珠の筋 X(n,3)：帯の面をまたいで途切れて見えないように、重なる区間の 6 割以上が手前にある筋は全部を面の手前へ、ほかは全部を裏へ通す"""
    D = np.zeros((len(X), 3))
    for o, ex, ez, P in STRIPS:
        if np.hypot(*(X.mean(0) - o)[[0, 2]]) > 8: continue
        q = X - o; lx, ly, lz = q @ ex, q[:, 1], q @ ez; nu, nv = P.shape[:2]; ym = P[nu // 2, :, 1]; t = np.interp(-ly, -ym, np.arange(nv)); j = np.round(t).astype(int); x0, x1 = P[0, j, 0], P[-1, j, 0]; u = (lx - x0) / np.where(np.abs(x1 - x0) < 1e-6, 1e-6, x1 - x0); z = nd.map_coordinates(P[..., 2], [np.clip(u, 0, 1) * (nu - 1), t], order=1); m = (u > -.02) & (u < 1.02) & (ly < -.05) & (ly > ym[-1] - .02) & (np.abs(lz - z) < 1.0)
        if m.sum() < 3: continue
        k = np.clip(z + gap - lz, 0, None) if (lz[m] > z[m]).mean() >= .6 else -np.clip(lz - z + .13, 0, None); k = np.where(m, k, 0); g = np.abs(k) > np.linalg.norm(D, axis=1); D[g] = k[g, None] * ez
    return X + (nd.gaussian_filter1d(D, .7, axis=0) if len(X) > 3 else D)
def cuts(name, M):
    """部品 name の配置 M(m,3,4) のうち、水の帯の面を突き抜ける物に True"""
    from kit import load
    D = load(name); V_ = (D['P'] if 'P' in D else D['CP'])[:, :3].astype(float); V_ = V_[::max(1, len(V_) // 1500)]; out = np.zeros(len(M), bool)
    for k, m in enumerate(M):
        X = V_ @ m[:, :3].T + m[:, 3]
        for o, ex, ez, P in STRIPS:
            if np.hypot(*(m[[0, 2], 3] - o[[0, 2]])) > 8: continue
            q = X - o; lx, ly, lz = q @ ex, q[:, 1], q @ ez; nu, nv = P.shape[:2]; ym = P[nu // 2, :, 1]; j = np.clip(np.round(np.interp(-ly, -ym, np.arange(nv))).astype(int), 0, nv - 1); x0, x1 = P[0, j, 0], P[-1, j, 0]; u = (lx - x0) / np.where(np.abs(x1 - x0) < 1e-6, 1e-6, x1 - x0); g = (u > -.03) & (u < 1.03) & (ly < .05) & (ly > ym[-1]); dz = lz - P[np.clip(np.round(u * (nu - 1)).astype(int), 0, nu - 1), j, 2]
            if (dz[g] > -.04).any() and (dz[g] < .04).any(): out[k] = True; break
    return out
def clear_rocks():
    """最後のまとめ：段瀑の近くに置いた岩・珊瑚・磯巾着のうち、水の帯を突き抜ける物を外す"""
    C = np.array([s[0] for s in STRIPS]); n = 0
    for nm, L in B.buf.items():
        if not any(k in nm for k in ('rock', 'coral', 'anem')): continue
        for i, (M, t) in enumerate(L):
            M = np.asarray(M); M3 = M.reshape(-1, 3, 4); k = np.nonzero((np.linalg.norm(M3[:, None, :, 3] - C[None], axis=-1) < 9).any(1))[0]
            if len(k) and (c := cuts(nm, M3[k])).any(): f = np.ones(len(M3), bool); f[k[c]] = False; n += int(c.sum()); L[i] = (M3[f], np.asarray(t)[f] if t is not None and np.ndim(t) == 2 and len(t) == len(M3) else t)
    print('水の帯を突き抜けるので外した物', n)
def ripple():
    """着水の輪：半径1、二重の低い波（水面 y=0 に載る）"""
    def mk():
        g = Geo(); T = np.linspace(0, 2 * np.pi, 97)
        for r, h, k in ((.45, .030, 5), (.72, .024, 7), (.98, .016, 9)): rr = r * (1 + .05 * np.sin(k * T + r * 9)); g.add(ow(tube(np.stack([np.sin(T) * rr, 0 * T, np.cos(T) * rr], 1), h, 8, mode='up')), 'nacre', (.915, .045, 205))
        return g
    return memo('ripple', mk)

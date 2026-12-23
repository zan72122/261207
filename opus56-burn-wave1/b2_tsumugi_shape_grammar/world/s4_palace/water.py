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
def settle(P, fr, tg, clear=.12):
    """P(n,nu,nv,3) 局所の面, fr(n,3,3)=原点・横・外向き, tg(n,4)=受け皿の心の局所 x,z・水底の局所 y・半径。崖の手前へ出し、下端を受け皿の内へ沈める"""
    n, nu, nv = P.shape[:3]; W = np.linspace(0, 1, nv); up = np.array([0, 1., 0]); Y = P.copy(); wd = lambda Q: fr[:, None, None, 0] + Q[..., :1] * fr[:, None, None, 1] + Q[..., 1:2] * up + Q[..., 2:3] * fr[:, None, None, 2]; Z = np.broadcast_to(fr[:, None, None, 2], P.shape); su, sv = max(1, nu // 24), max(1, nv // 24); iu = np.unique(np.r_[np.arange(0, nu, su), nu - 1]); iv = np.unique(np.r_[np.arange(0, nv, sv), nv - 1])
    def push(Q, tail):
        f = front(wd(Q[:, iu][:, :, iv]), Z[:, iu][:, :, iv]); d = np.clip(f + clear, 0, 3.4); k = (1, min(5, len(iu)), 5); d = nd.gaussian_filter(nd.maximum_filter(d, k), (0, 1.1 if len(iu) > 3 else 0, 1.1)); u_, v_ = np.meshgrid(np.interp(np.arange(nu), iu, np.arange(len(iu))), np.interp(np.arange(nv), iv, np.arange(len(iv))), indexing='ij'); return np.stack([nd.map_coordinates(d[i], [u_, v_], order=1) for i in range(n)]) * ss(0, .07, W) * tail
    Y[..., 2] += push(Y, 1.)
    e = Y[:, :, -1].copy(); xc, zc, yw, R = (tg[:, i][:, None] for i in range(4)); m = (e[..., 2] - zc).mean(1, keepdims=True); z = zc + np.clip(m, -.50 * R, .50 * R) + np.clip(e[..., 2] - zc - m, -.10 * R, .10 * R); x = e[..., 0] - xc
    for _ in range(3):
        hx = np.sqrt(np.clip((.74 * R) ** 2 - (z - zc) ** 2, (.12 * R) ** 2, None)); x = x * np.minimum(1, (hx / np.maximum(np.abs(x), 1e-6)).min(1, keepdims=True)) if nu > 1 else np.clip(x, -hx, hx)
        q = np.stack([x + xc, np.broadcast_to(yw + .10 * R + .05, x.shape), z], -1)[:, :, None]; f = front(wd(q), Z[:, :, :1])[:, :, 0]; dz = np.clip(f + .16, 0, 3); dz = nd.gaussian_filter1d(nd.maximum_filter1d(dz, 9, axis=1), 2.5, axis=1) if nu > 9 else dz; z = np.minimum(z + dz, zc + .62 * R)
    E = np.stack([x + xc, np.broadcast_to(yw - .04, x.shape), z], -1); r = ss(.42, 1, W)[None, None, :, None]; Y = Y + r * (E[:, :, None] - Y[:, :, -1:]); Y[..., 2] += push(Y, 1 - ss(.90, 1, W)); return Y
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
def ripple():
    """着水の輪：半径1、二重の低い波（水面 y=0 に載る）"""
    def mk():
        g = Geo(); T = np.linspace(0, 2 * np.pi, 97)
        for r, h, k in ((.45, .030, 5), (.72, .024, 7), (.98, .016, 9)): rr = r * (1 + .05 * np.sin(k * T + r * 9)); g.add(ow(tube(np.stack([np.sin(T) * rr, 0 * T, np.cos(T) * rr], 1), h, 8, mode='up')), 'nacre', (.915, .045, 205))
        return g
    return memo('ripple', mk)

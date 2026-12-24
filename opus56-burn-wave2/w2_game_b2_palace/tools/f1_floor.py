"""床の絵：参道（真珠の敷石と金線）と回廊の床を、真上から光輸送器で焼いた 4096² の一枚にまとめ、床の形に沿った帯の網へ貼る"""
from a2_merge import *; from uvtex import *; from kit import develop, save, ss
from layout import CORR
ZN = ZN2             # 絵の帯は南の門の手前まで（姫が振り返っても見える）
def strips(O):
    """[(名前, 中心線 (n,3), 横の断面 [(u, 下げ)] )]"""
    p = PATH[(PATH[:, 2] < ZN + .45) & (PATH[:, 2] > ZF - .4)]; c = np.concatenate([o['M'][:, :, 3] for o in O if o['sec'] == 2 and o['name'].startswith('床')]); c = c[(c[:, 2] < CZ[0] + 2) & (c[:, 2] > CZ[1] - 2)]; c = c[np.argsort(-c[:, 2])]; d0, d1 = norm_(c[0] - c[1]) * 2.25, norm_(c[-1] - c[-2]) * 2.25; c = np.concatenate([[c[0] + d0], c, [c[-1] + d1]])
    a = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; q = np.stack([np.interp(np.linspace(0, a[-1], 500), a, c[:, k]) for k in range(3)], 1); return p, q
def norm_(v): return v / np.linalg.norm(v)
def band(p, us, n):
    """中心線 p に沿う帯：戻り値 位置の格子 (n, len(us), 3)（高さは中心線のまま）と横向き"""
    a = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; t = np.linspace(0, a[-1], n); q = np.stack([np.interp(t, a, p[:, k]) for k in range(3)], 1); d = np.gradient(q, axis=0); d[:, 1] = 0; d /= np.linalg.norm(d, axis=1, keepdims=True)
    from scipy.ndimage import gaussian_filter1d as gf
    d = gf(d, n * .004, axis=0, mode='nearest'); d /= np.linalg.norm(d, axis=1, keepdims=True); r = np.stack([-d[:, 2], 0 * d[:, 0], d[:, 0]], 1); return q[:, None] + r[:, None] * np.asarray(us)[None, :, None], a[-1]
if __name__ == '__main__':
    t0 = time.time(); RES = int(sys.argv[1]) if len(sys.argv) > 1 else 1024; spp = int(sys.argv[2]) if len(sys.argv) > 2 else 4; O, m, L, tr = world2(); pa, co = strips(O); s = scene(sceneobs(O), m); T = {}
    small = scene(sceneobs([o for o in O if (is_floor(o) or o['name'] in FLOOR1) or (o['sec'] == 2 and o['name'].startswith('床'))]), m); W = RES // 4
    # 断面：参道は ±2.33m の平ら、回廊は ±2.97m と縁の落ち込み
    US = dict(path=np.linspace(-2.40, 2.40, 25), corr=np.linspace(-2.965, 2.965, 25)); out = {}
    for k, p in (('path', pa), ('corr', co)):
        n = 2 * RES + 1; ny = 641 if k == 'path' else 481; G, ln = band(p, US[k], ny); X = G.reshape(-1, 3); r = rays(small, X + [0, .35, 0], np.tile([0, -1., 0], (len(X), 1))) if False else None
        q = X.copy(); q[:, 1] += .35; f = f'{TMP}/fl.in'; np.c_[q, np.tile([0, -1., 0], (len(q), 1))].astype(np.float32).tofile(f); s2 = dict(small); s2['rays'] = f; run(s2, f'{TMP}/fl.out', log=False); h = np.fromfile(f'{TMP}/fl.out', np.float32).reshape(-1, 12); y = np.where(h[:, 0] > 0, h[:, 2], np.nan).reshape(ny, -1)
        from scipy.ndimage import median_filter, gaussian_filter1d
        ym = np.nanmedian(np.where(np.abs(y - G[..., 1]) < .16, y, np.nan), axis=1); ym = np.where(np.isfinite(ym), ym, np.interp(np.arange(ny), np.flatnonzero(np.isfinite(ym)), ym[np.isfinite(ym)])); ym = gaussian_filter1d(median_filter(ym, 9), 2.0); G[..., 1] = ym[:, None]; print(k, 'length', ln, 'height dev', np.nanpercentile(np.abs(y - ym[:, None]), [50, 90, 99]).round(4)); out[k] = (G, ln)
    # 焼く：4 本の列（参道の手前・奥、回廊の手前・奥）
    PX_, NX_ = [], []
    for k in ('path', 'corr'):
        G, ln = out[k]; u = (np.arange(W) + .5) / W; u = np.clip((u * W - 3) / (W - 6), 0, 1)      # 端 3 画素は塗り足し
        for half in (0, 1):
            v = (np.arange(RES) + .5) / RES; v = np.clip((v * RES - 2) / (RES - 4), 0, 1) * .5 + half * .5; iy = v * (G.shape[0] - 1); ix = u * (G.shape[1] - 1); i0 = np.minimum(iy.astype(int), G.shape[0] - 2); j0 = np.minimum(ix.astype(int), G.shape[1] - 2); a, b = (iy - i0)[:, None, None], (ix - j0)[None, :, None]; g = lambda i, j: G[i][:, j]; P = (g(i0, j0) * (1 - b) + g(i0, j0 + 1) * b) * (1 - a) + (g(i0 + 1, j0) * (1 - b) + g(i0 + 1, j0 + 1) * b) * a; PX_.append(P)
    P = np.concatenate(PX_, 1).reshape(-1, 3); N = np.tile([0, 1., 0], (len(P), 1)); r = bake(s, P, N, spp, .004 * 1024 / W, .030, .16, 'floor'); H = RES; F = lambda x: x.reshape(H, W * 4, -1); ok = r['k'].reshape(H, W * 4) > 0; c, su, al = [dilate(F(r[k]), ok) for k in 'csa']; tick(t0, 'baked', ok.mean())
    nn = np.zeros_like(c); nn[..., 1] = 1; C = denoise(c, al, nn); SU = denoise(su, al, nn); np.savez(f'{TMP}/floor.npz', c=C.astype(np.float16), s=SU.astype(np.float16), a=al.astype(np.float16), path=out['path'][0], corr=out['corr'][0]); save(np.rot90(develop(C)), f'{TMP}/floor.png'); tick(t0, 'done')

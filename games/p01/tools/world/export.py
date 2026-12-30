"""造形・部品・光をゲーム用に書き出す：<作業>/raw/*.json,*.raw → pack.mjs が圧縮して assets/ に置く。
使い方: python export.py <作業フォルダ> <assets/tex>"""
import sys, os, json
sys.argv = [sys.argv[0], sys.argv[1], 'export', sys.argv[2]]
import numpy as np
from PIL import Image
import bake as B, props, decor
from layout import L
from grid import World
S = sys.argv[1]; TEX = sys.argv[3]; R = f'{S}/raw'; os.makedirs(R, exist_ok=True); os.makedirs(TEX, exist_ok=True); meshes = []
def tri(F): return np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]])
def clean(V, T):
    a = np.linalg.norm(np.cross(V[T[:, 1]]-V[T[:, 0]], V[T[:, 2]]-V[T[:, 0]]), axis=1); return T[a > 1e-9]
def emit(name, V, N, T, uv=None, uv1=None, col=None, X=None, skin=None, **meta):
    T = clean(V, T); used = np.unique(T); mp = np.zeros(len(V), int); mp[used] = np.arange(len(used)); T = mp[T]; pick = lambda a: None if a is None else np.asarray(a)[used]
    d = dict(name=name, nv=len(used), nt=len(T), attrs={}, **meta); blob = [T.astype(np.uint32).tobytes()]
    for k, a, ty in (('position', V, 'f4'), ('normal', N, 'f4'), ('uv', uv, 'f4'), ('uv1', uv1, 'f4'), ('color', col, 'f4'), ('aux', X, 'f4'), ('skinIndex', None if skin is None else skin[0], 'f4'), ('skinWeight', None if skin is None else skin[1], 'f4')):
        if a is None: continue
        q = pick(a).astype(ty); d['attrs'][k] = q.shape[1]; blob.append(q.tobytes())
    open(f'{R}/{name}.raw', 'wb').write(b''.join(blob)); meshes.append(d)
MATG = dict(pave='pave', ashlar='ashlar', limestone='limestone', rock='rock', sand='sand', mosaic='mosaic', medallion='medallion', trim='trim', panel='panel')
if __name__ == '__main__':
    for a in range(5):
        d = B.build_arrays(a); print('area', a, 'texel/m', round(d['dens'], 1))
        for m in np.unique(d['M']): f = d['F'][d['M'] == m]; emit(f"a{a}_{B.MATS[m]}", d['V'], d['N'], tri(f), d['U0'], d['U1'], kind='world', area=a, mat=B.MATS[m])
    for k, d in props.all_props().items(): emit('p_'+k, d['V'], d['N'], tri(d['F']), d['U'], col=d['C'], X=d['X'] if np.abs(d['X']).max() > 0 else None, kind='prop')
    json.dump(meshes, open(f'{R}/world.json', 'w'))
    # ---- 光テクスチャ：LA = (full - sun) / LB = (灯り1, 灯り2, 太陽)。どちらも sqrt(x/範囲) で 8bit に
    from scipy import ndimage as ndi
    RA, RL, RS = 2.4, 2.4, 1.2
    for a in range(6):
        try: q = {k: np.load(f'{S}/lm{a}_{k}.npy').astype(np.float32) for k in ('full', 'sun', 'la', 'lb')}
        except FileNotFoundError: print('no bake', a); continue
        sun = q['sun']; A = np.clip(q['full']-sun, 0, None); s = sun.mean(-1)/(B.SUN*np.mean([1, .93, .78])/np.pi)
        A8 = np.sqrt(np.clip(A/RA, 0, 1)); L8 = np.stack([np.sqrt(np.clip(q['la'].mean(-1)/RL, 0, 1)), np.sqrt(np.clip(q['lb'].mean(-1)/RL, 0, 1)), np.sqrt(np.clip(s/RS, 0, 1))], -1)
        if a == 5:  # 明るさの地図：壁や岩の中（まっ黒）は、いちばん近い場所の値で埋める。壁の上の花や、塔の中の板が拾うため
            m = ndi.binary_dilation(A8.max(-1) < .176, iterations=1); ix = ndi.distance_transform_edt(m, return_distances=False, return_indices=True); g = lambda im: ndi.gaussian_filter(im[ix[0], ix[1]], (2.5, 2.5, 0)); A8, L8 = np.where(m[..., None], g(A8), A8), np.where(m[..., None], g(L8), L8)
        for nm, im in (('a', A8), ('b', L8)): Image.fromarray((im*255+.5).astype(np.uint8)).save(f'{TEX}/lm{a}{nm}.webp', quality=88, method=6)
        print('lm', a, A.shape, 'mean', A.mean().round(3), 'p99', np.percentile(A, 99).round(2), 'lamp p99', np.percentile(q['la'], 99.5).round(2), np.percentile(q['lb'], 99.5).round(2), 'sun max', s.max().round(2))
    # ---- 歩ける場所：0.25m の升目。高さと種類
    x0, x1, z0, z1, c = -14, 14, -98, 18, .25; nx, nz = int((x1-x0)/c), int((z1-z0)/c); X, Z = np.meshgrid(x0+(np.arange(nx)+.5)*c, z0+(np.arange(nz)+.5)*c, indexing='ij'); H = np.full(X.shape, -99.); K = np.zeros(X.shape, np.uint8)
    def area(m, h, k=1): H[m] = np.broadcast_to(h, X.shape)[m]; K[m] = k
    st = lambda zz0, zz1, y0, y1, n: y0+(y1-y0)/n*np.clip(np.floor((Z-zz0)/(zz1-zz0)*n)+1, 0, n)
    area((np.abs(X) < 10.6) & (Z < 13.4) & (Z > -8.05), 0); area((np.abs(X) < 4) & (Z >= 13.4) & (Z < 14), 0); area((np.abs(X) < 3.9) & (Z >= 14) & (Z < 17.1), st(17.2, 14, -1.6, 0, 8))
    area((np.abs(X) < 8.7) & (Z <= -12.95) & (Z > -14.2), 0); area((np.abs(X) < 4.35) & (Z <= -14.2) & (Z > -17.4), st(-14.2, -17.4, 0, 1.8, 9)); area((np.abs(X) < 11.4) & (Z <= -17.4) & (Z > -40.9), 1.8)
    area((np.abs(X) < .33) & (Z <= -34.1) & (Z > -39.0), 1.64); area((np.abs(X) < 4.2) & (Z <= -38.45) & (Z > -38.95), 1.64)
    area((np.abs(X) < 2.15) & (Z <= -40.9) & (Z > -42.1), 1.8, 1); area((np.abs(X) < 2.8) & (Z <= -42.1) & (Z > -45), st(-42.1, -45, 1.8, 3.4, 8)); area((np.abs(X) < 11.5) & (Z <= -45) & (Z > -50.95), 3.4)
    area((X > -7.9) & (X < -6.3) & (Z <= -50.95) & (Z > -56), st(-51, -56, 3.4, .8, 13)+.2, 2); area((X > -7.9) & (X < -5.15) & (Z <= -56) & (Z > -59.45), .8, 2)
    area((np.abs(X) < 11.4) & (Z <= -64.05) & (Z > -69), 3.4); area((np.abs(X) < 1.38) & (Z <= -64.05) & (Z > -69), 3.31); area((np.abs(X) < 5) & (np.abs(X) > 1.75) & (Z <= -69) & (Z > -76.2), st(-69, -76.2, 3.4, 6.6, 16)); area((np.abs(X) < 5) & (Z <= -76.2) & (Z > -78.5), 6.6); area(np.hypot(X, Z+87) < 9.9, 6.6)
    # 浮き貝の道（水位しだい）
    for i, s in enumerate(L['shells']): area(np.hypot(X-s['p'][0], Z-s['p'][1]) < s['r']*.86, 0, 3)
    area((np.abs(X) < .75) & (Z < -8.0) & (Z > -13.0) & (K == 0), 0, 3)
    import temple
    for b in temple.W.blocks+[('c', v['p'][0], v['p'][2], .55) for v in L['valves'].values() if not v.get('wall')]+[('c', s['p'][0], s['p'][2], .85) for s in L['springs']]:
        if b[0] == 'c': K[np.hypot(X-b[1], Z-b[2]) < b[3]+.20] = 0
        elif b[0] == 'r': K[(X > b[1]-.12) & (X < b[2]+.12) & (Z > b[3]-.12) & (Z < b[4]+.12)] = 0
        elif b[0] == 'ring': K[(np.hypot(X-b[1], Z-b[2]) > b[3]) & (Z < -78.3)] = 0
    for n, x, y, z, yaw, s, g in decor.D:
        rad = {'stag': .34, 'fan': .30, 'plat': .85, 'naut': .55, 'conc': .75}.get(n[:4], 0)*s
        if n[:3] == 'fan': rad = .3*s
        if rad: K[(np.hypot(X-x, Z-z) < rad+.1) & (np.abs(H-y) < 1)] = 0
    # 段差の行き来は 0.45m まで。つながらない島は消す
    json.dump(dict(x0=x0, z0=z0, c=c, nx=nx, nz=nz), open(f'{R}/nav.json', 'w')); (np.round(H*100).clip(-9900, 9900).astype(np.int16)).T.tofile(f'{R}/nav_h.raw'); K.T.tofile(f'{R}/nav_k.raw')
    L['decor'] = decor.D; L['lmRange'] = [RA, RL, RS]; L['probe'] = dict(b=B.PB); L['columns'] = temple.W.cols; json.dump(L, open(f'{R}/layout.json', 'w'), separators=(',', ':'))
    im = np.where(K.T[..., None] == 0, 20, 90)+((H.T[..., None]+2)*14).clip(0, 150)*(K.T[..., None] > 0); Image.fromarray(np.repeat(im.clip(0, 255).astype(np.uint8), 3, -1)[::-1].copy()).resize((nx*3, nz*3), 0).save(f'{S}/nav.png'); print('nav cells', (K > 0).sum())

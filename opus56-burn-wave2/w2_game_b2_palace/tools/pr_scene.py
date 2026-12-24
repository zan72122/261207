"""姫だけの場面（足元が原点、正面が +z）。陽は B2 の姫に当たる向きのまま、姫の座標へ回して持ち込む"""
from common import *
from kit import rot, lch, lcl, light, insts, norm, path
import stance
R0 = rot([0, 1, 0], -stance.YAW); T0 = np.c_[R0, -R0 @ stance.ORIGIN]; HEAD = -36.0; RL = rot([0, 1, 0], -HEAD)
def loc(X): return (np.asarray(X, float) - stance.ORIGIN) @ R0.T
def floor_mesh():
    f = f'{TMP}/pr_floor.tsg'
    if not os.path.exists(f): a = np.linspace(0, 2 * np.pi, 65)[:-1]; P = np.concatenate([[[0, -.004, 0]], np.stack([np.sin(a) * 7, 0 * a - .004, np.cos(a) * 7], 1)]); i = np.arange(64); write(f, P, np.tile([0, 1., 0], (65, 1)), np.tile(lch(.83, .035, 48), (65, 1)), np.stack([0 * i, 1 + i, 1 + (i + 1) % 64], 1))
    return dict(file=f, mat='sand')
def objects(only=None, skip=()):
    """[(名前, dict)]。名前は部品ファイル名"""
    import look, dress, hair, jewel, facehair
    from palette import MATS as WM
    ob = []; P = insts('w2_pr', [T0])
    for o in look.person() + [dict(file=k, mat=m) for k, m in dress.PARTS + [('hair', 'hair')] + hair.PARTS + jewel.PARTS]:
        o = dict(o); n = os.path.basename(o['file']); f = path(o['file'])
        if not os.path.exists(f) or (only and n not in only) or n in skip: continue
        if 'insts' in o: M = np.fromfile(o['insts'], np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4); A = np.einsum('ij,njk->nik', R0, M); A[:, :, 3] += T0[:, 3]; o['insts'] = insts('w2_' + os.path.basename(o['insts'])[:-4], A)
        else: o['insts'] = P
        o['file'] = f; ob.append((n, o))
    m = dict(WM); m.update(look.MATS); m.update(hair.MATS); m.update(dress.MATS); m['hair'] = dict(m['hair'], col=[1.0, .90, .97]); m['eye_iris'] = dict(m['eye_iris'], col=[1.25, 1.5, 1.42]); m['satin'] = dict(col=lcl(.775, .098, 5), rough=.50, f0=.050, spec=[1.0, .82, .84], sheen=[.16, .09, .10], sheen_rough=.35, aniso=.55); return ob, m
def pscene(only=None, skip=(), floor=True, panel=True, **k):
    from scene import LIGHTS, ENV
    ob, m = objects(only, skip); L = [dict(LIGHTS[0], p=(RL @ np.array(LIGHTS[0]['p'])).tolist())]
    if panel: q = dict(LIGHTS[1]); q.update({a: (RL @ np.array(q[a])).tolist() for a in 'puv'}); L.append(q)
    E = {a: b for a, b in ENV.items() if a not in ('caustic', 'swell')}; E['glow_dir'] = (RL @ np.array(ENV['glow_dir'])).tolist()
    return dict(objects=[o for _, o in ob] + ([floor_mesh()] if floor else []), materials=m, lights=L, env=E, cam=dict(pos=[0, 0, 0], look=[0, 0, -1], fov=40), w=1, h=1, spp=1, depth=24, clamp=8.0, **k), [n for n, _ in ob]

"""場面の組み立て：区画の断片(cache/s*.json) ＋ 姫 ＋ 光 ＋ 物質。どの画角もこの一つの場面を見る。"""
import glob, json
from world.layout import *
from world.palette import MATS as WM
HEAD = -36.0                                    # 姫の進む向き（+z から反時計まわりの度）
def princess(mode):
    """mode: full=本番の全身 / proxy=下見用の軽い写し / none"""
    if mode == 'none': return [], {}
    import look, dress, stance, hair, jewel, facehair
    R = rot([0, 1, 0], HEAD - stance.YAW); t = -R @ stance.ORIGIN; t[1] = float(ground(0, 0)) + .35 + .012; T = np.c_[R, t]
    if mode == 'proxy':
        if not os.path.exists(path('px_hair')): proxy()
        I = insts('px', [T]); return [dict(file='px_body', mat='px_skin', insts=I), dict(file='px_dress', mat='px_cloth', insts=I), dict(file='px_hair', mat='px_hair', insts=I)], dict(px_skin=dict(col=lcl(.80, .06, 42), rough=.5), px_cloth=dict(col=lcl(.775, .098, 5), rough=.5), px_hair=dict(col=lcl(.74, .08, 76), rough=.5))
    ob = []; P = insts('princess', [T])
    for o in look.person() + [dict(file=k, mat=m) for k, m in dress.PARTS + [('hair', 'hair')] + hair.PARTS + jewel.PARTS]:
        o = dict(o)
        if 'insts' in o: M = np.fromfile(o['insts'], np.float32).reshape(-1, 15)[:, :12].reshape(-1, 3, 4); o['insts'] = insts(os.path.basename(o['insts'])[:-4] + '_w', mul(T[None], M))
        else: o['insts'] = P
        ob.append(o)
    m = dict(look.MATS); m.update(hair.MATS); m.update(dress.MATS); m['hair'] = dict(m['hair'], col=[1.0, .90, .97])          # 青い水の光の下で金髪が緑へ転ばないよう、緑だけ少し抑える
    m['eye_iris'] = dict(m['eye_iris'], col=[1.25, 1.5, 1.42]); m['satin'] = dict(col=lcl(.775, .098, 5), rough=.50, f0=.050, spec=[1.0, .82, .84], sheen=[.16, .09, .10], sheen_rough=.35, aniso=.55); return ob, m
def proxy():
    """下見用の軽い写し：胴着・スカート・手足と頭・まばらな髪。衣の下は作らない"""
    import cloth, dress; d = np.load(os.path.join(CACHE, 'sk_satin.npz')); f = dress.bodyfield(); th, v, sf = dress.bodice(f, 360, 90); T, V = np.meshgrid(th, v, indexing='ij'); B = sf(T.ravel(), V.ravel(), .002); I0 = cloth.gridtris(int(d['nu']), int(d['nv'])); mesh('px_dress', np.concatenate([d['X'], B]), np.concatenate([I0, tri_grid(360, 90, True) + len(d['X'])]))
    m = load('body_d'); o = m['I'][::1]; q = np.round(m['P'] / .006).astype(np.int64); _, fi, inv = np.unique(q, axis=0, return_index=True, return_inverse=True); I = inv.ravel()[o.ravel()].reshape(-1, 3); I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]; mesh('px_body', m['P'][fi], np.unique(I, axis=0))
    h = load('hair'); o = h['off'].ravel(); curves('px_hair', [h['CP'][o[i]:o[i + 1]][::3] * [1, 1, 1, 9] for i in np.arange(0, len(o) - 1, 60)])
def panel(c, aim, w, h, le, **k):
    c, a = np.array(c, float), np.array(aim, float); n = norm(a - c); u = norm(np.cross([0, 1, 0], n)) * w; v = norm(np.cross(n, u)) * h; return dict(p=(c - u / 2 - v / 2).tolist(), u=u.tolist(), v=v.tolist(), le=le, **k)
LIGHTS = [dict(p=list(map(float, SUN)), sun=1.3, wide=5, le=light(.955, .062, 58, 2300)),
          panel([-2.17, .35, 1.24], [-.07, 1.49, .17], .50, .80, light(.97, .040, 66, 17), cam=False, focus=5)]      # 瞳に映る小さな明かり（位置は tools/glint.py が視線と画角の反射から逆算）
ENV = dict(up=light(.80, .085, 228, .80), mid=light(.52, .120, 250, .40), down=light(.45, .10, 300, .24), pu=.70, pd=.45, glow=light(.93, .060, 200, .9), glow_dir=list(map(float, SUN)), glow_pow=9.0, caustic=dict(file=os.path.join(CACHE, 'caustic.f32'), size=9.0, amt=.85))
WATER_ON = True                                   # 背景監査に通った（critique/r7_*）ので、水の霞みと、寄り2点だけの浅い被写界深度を使う
WATER = dict(sig_a=[.00039, .00010, .00006], sig_s=[.00008, .00012, .00015], g=.6, beam=4.0, start=14.)      # ごく弱い霞み：200m 先の宮殿で赤が約8%、640m の大聖堂で約25% 減る
def sectors():
    """出来ている区画と、まだ無い区画の代わりの量塊(m*)"""
    r = []
    for k in '123456':
        r += [q + k for q in 'sm' if os.path.exists(os.path.join(CACHE, q + k + '.json'))][:1]
    return r
def scene(only=None, princess_mode=None, princess_=None, water=False, **k):
    """only: 区画名の列（None=全部）。'ground' を含めると下見用の地面を足す"""
    pm = k.pop('princess', 'proxy'); S = sectors() if only is None else only; obs, m = princess(pm) if pm != 'none' else ([], {}); m = {**WM, **m}; L = list(LIGHTS); have = False
    for s in S:
        f = os.path.join(CACHE, s + '.json')
        if s == 'ground': continue
        if not os.path.exists(f): print('まだ無い区画:', s); continue
        J = json.load(open(f)); L += J['lights']; m.update(J.get('mats', {})); have |= any('s6_seabed' in o['file'] for o in J['objects'])
        for o in J['objects']: obs.append({**o, **({'insts': os.path.join(ROOT, o['insts'])} if 'insts' in o else {})})
    if not have:
        if not os.path.exists(path('ground_base')): base_mesh()
        obs.append(dict(file='ground_base', mat='sand'))
    E = dict(ENV)
    if not os.path.exists(ENV['caustic']['file']): caustic()
    f = os.path.join(CACHE, 'swell.f32')
    if os.path.exists(f): E['swell'] = dict(file=f, x0=-700., z0=-1150., x1=900., z1=450.)      # うねりの斑（world/swell.py）
    if water: E['water'] = WATER
    return dict(objects=obs, materials=m, lights=L, env=E, cam=cam(CAMS['wide']['pos'], CAMS['wide']['look'], CAMS['wide']['fov']), depth=24, clamp=8.0)

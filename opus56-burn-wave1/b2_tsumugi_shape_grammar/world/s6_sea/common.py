"""S6 の共通の道具：段（stage）ごとの袋、潮の向き、カメラの画面座標、束の合成。"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import pickle, time
from world.layout import *
from world.palette import *
TIDE = norm(np.array([-.80, 0, .60]))            # 潮の流れ：右奥から左手前へ（姫の髪・裾と同じ向き）
EYE = np.array(CAMS['wide']['pos'], float); _f = norm(np.array(CAMS['wide']['look'], float) - EYE); _r = norm(np.cross(_f, [0, 1., 0])); _u = np.cross(_r, _f); _t = np.tan(np.radians(CAMS['wide']['fov'] / 2))
def screen(P):
    """世界座標 → 全景の画面座標（0..1100, 0..688）と奥行き"""
    q = np.asarray(P, float) - EYE; z = q @ _f; return 550 + (q @ _r) / z / _t * 344, 344 - (q @ _u) / z / _t * 344, z
def unscreen(x, y, d):
    """全景の画面座標（1100×688 の画素）と目からの距離 → 世界座標"""
    x, y, d = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float), np.asarray(d, float)); v = norm(_f + ((x - 550) / 344 * _t)[..., None] * _r + ((344 - y) / 344 * _t)[..., None] * _u); return EYE + v * d[..., None]
def basis(T, up=(0, 1, 0), roll=None):
    """進行方向 T(n,3) を +z、背を +y にする回転の列 (n,3,3)。roll=傾き(rad)"""
    T = norm(T); U = np.broadcast_to(np.asarray(up, float), T.shape); X = norm(np.cross(U, T)); Y = np.cross(T, X)
    if roll is not None: c, s = np.cos(roll)[:, None], np.sin(roll)[:, None]; X, Y = X * c + Y * s, Y * c - X * s
    return np.stack([X, Y, T], -1)
def place(P, R, s=1.0): s = np.broadcast_to(np.asarray(s, float).reshape(-1, 1, 1) if np.ndim(s) else np.asarray(s, float), (len(P), 1, 1)); return np.concatenate([R * s, np.asarray(P, float)[:, :, None]], -1)
def lathe_like(path, R, prof, n): """線に沿う断面の網。prof(t,ang)->(横,縦) の倍率"""
class Stage:
    """段：一つの主題（海底・魚・海藻…）が作った袋を保存し、後で合わせる"""
    def __init__(s, name): s.name = name; s.b = Bag('s6', name); s.t = time.time()
    def save(s): pickle.dump(dict(parts=s.b.parts, buf=s.b.buf, objs=s.b.objs, log=s.b.log, mats=s.b.mats), open(os.path.join(CACHE, f's6_stage_{s.name}.pkl'), 'wb')); print(f'  段 {s.name}: {time.time() - s.t:.1f}s', flush=True)
def merge(names):
    b = Bag('s6', '海底・海藻林・泳ぐ者・海山'); 
    for n in names:
        f = os.path.join(CACHE, f's6_stage_{n}.pkl')
        if not os.path.exists(f): continue
        q = pickle.load(open(f, 'rb')); b.parts.update(q['parts']); b.objs += q['objs']; b.mats.update(q['mats'])
        for k, v in q['buf'].items(): b.buf.setdefault(k, []).extend(v)
        for k, v in q['log'].items(): b.log[k] = (max(b.log.get(k, 0), v) if '深さ' in k else b.log.get(k, 0) + v)
    return b

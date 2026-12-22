# 髪・まつ毛に共通の、numpy で毛束を作る道具
from nf import *


def curves_ob(name, S, R, mat, c='PRINCESS', per_curve=None, per_point=None):
    """S (m,k,3) と半径 R (m,k) か (k,) から Hair Curves を一括生成"""
    S = np.asarray(S, np.float32)
    m, k = S.shape[:2]
    R = np.broadcast_to(np.asarray(R, np.float32), (m, k))
    cu = bpy.data.hair_curves.new(name)
    cu.add_curves([k] * m)
    cu.set_types(type='CATMULL_ROM')
    cu.position_data.foreach_set('vector', S.ravel())
    ra = cu.attributes.get('radius') or cu.attributes.new('radius', 'FLOAT', 'POINT')
    ra.data.foreach_set('value', R.ravel())
    for a, x in (per_curve or {}).items():
        cu.attributes.new(a, 'FLOAT', 'CURVE').data.foreach_set('value', np.asarray(x, np.float32).ravel())
    for a, x in (per_point or {}).items():
        cu.attributes.new(a, 'FLOAT', 'POINT').data.foreach_set('value', np.asarray(x, np.float32).ravel())
    cu.materials.append(mat)
    return link(bpy.data.objects.new(name, cu), c)


def resample(P, n):
    """(k,3) の折れ線を等間隔 n 点に"""
    P = np.asarray(P, float)
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    q = np.linspace(0, d[-1], n)
    return np.stack([np.interp(q, d, P[:, i]) for i in range(3)], 1), d[-1]


def smooth_path(P, it=4, w=.5):
    P = P.copy()
    for _ in range(it):
        P[1:-1] = P[1:-1] * (1 - w) + (P[:-2] + P[2:]) * w * .5
    return P


def batch_frames(P, up):
    """(m,k,3) の束に、回転の少ない T,N,B を付ける。up は (m,3)"""
    T = np.gradient(P, axis=1)
    T /= np.linalg.norm(T, axis=2, keepdims=True) + 1e-12
    N = np.zeros_like(T)
    n = up - T[:, 0] * (up * T[:, 0]).sum(1, keepdims=True)
    N[:, 0] = n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)
    for i in range(1, P.shape[1]):
        n = N[:, i - 1] - T[:, i] * (N[:, i - 1] * T[:, i]).sum(1, keepdims=True)
        N[:, i] = n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)
    return T, N, np.cross(T, N)


def hair_mat(name, base, dark, light, rough=.28, radial=.32, rand=.22, coat=0.0):
    m, n = material(name)
    r = n.attr('rnd')
    t = n.attr('t')
    col = n.mix(r, dark, light)
    col = n.mix(n.rng(t, .0, .16, .38, 0, True), col, dark)       # 根元は少し暗い
    col = n.mix(n.rng(t, .55, 1.0, 0, .45, True), col, light)     # 毛先は明るい
    col = n.mix(.35, col, base)
    n.out(n('ShaderNodeBsdfHairPrincipled', {'parametrization': 'COLOR', 'model': 'CHIANG'}, Color=col, Roughness=rough, Radial_Roughness=radial, Coat=coat, IOR=1.55, Random_Roughness=.15, Random=r))
    return m

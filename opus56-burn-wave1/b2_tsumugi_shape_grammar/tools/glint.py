"""測定：姫の角膜のどこへ窓明かりを映すか、から光の板の位置を逆算する。python3 tools/glint.py → 顔カメラの候補と板の中心"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.join(sys.path[0], 'world'))
from world.scene import *
import stance
def frame():
    R = rot([0, 1, 0], HEAD - stance.YAW); t = -R @ stance.ORIGIN; t[1] = float(ground(0, 0)) + .35 + .012; return np.c_[R, t]
T = frame(); D = np.load(os.path.join(CACHE, 'head.npz')); H = D['H']; M = np.r_[T, [[0, 0, 0, 1]]] @ np.r_[H[:3], [[0, 0, 0, 1]]]; C = load('eye_cornea')
def eye(s): return xf(D['ec' + s][None], M[:3])[0]
def solve(pos, target=(-4.0, 1.3), dist=2.6):
    out = []
    for s in 'lr':
        m = mul(T, np.fromfile(os.path.join(CACHE, f'eye_{s}.ins'), np.float32)[:12].reshape(3, 4)); P = xf(C['P'], m); N = norm(C['N'] @ m[:, :3].T); q = ((P - M[:3, 3]) @ M[:3, :3] - D['ec' + s]) * 1e3
        i = np.argsort(np.hypot(q[:, 0] - target[0], q[:, 1] - target[1]) + 100 * (q[:, 2] < 8))[:6]; p = P[i].mean(0); n = norm(N[i].mean(0)); V = norm(np.asarray(pos) - p); r = 2 * (n @ V) * n - V; out.append(p + r * dist); ir = m[:, 3] + m[:, 2] * .0128; print(s, '虹彩の中心(頭の座標mm)', np.round(((ir - M[:3, 3]) @ M[:3, :3] - D['ec' + s]) * 1e3, 1), '板', out[-1].round(3))
    return np.array(out)
if __name__ == '__main__':
    import look; E = (eye('l') + eye('r')) / 2; d = T[:, :3] @ norm([-.915, .052, 1.45]); print('眼の間', E.round(3), '顔カメラの向き', d.round(3), 'ヨー', np.degrees(np.arctan2(d[0], d[2])).round(1)); look.eyes()
    for q in (1.7, 5.0): p = E + d * q; print('cam', q, p.round(3)); s = solve(p); print('平均', s.mean(0).round(3))

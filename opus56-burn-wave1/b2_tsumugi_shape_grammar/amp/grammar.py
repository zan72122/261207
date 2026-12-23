"""形の文法（Shape Grammar）。区画 Scope（箱）を、規則で割り・繰り返し・置き換えていく。終端は袋へ部品を置くか、網を彫る。
  g = Grammar(bag, seed=1)
  @g.rule('塔')                      # 同じ記号に複数の規則 → w の重みで抽選。when(区画) が False の規則は候補から外れる
  def _(g, s): a, b = s.split('y', [3, '1r']); g('胴', a); g('屋根', b)
  g('塔', Scope(o=(0,0,0), s=(6,30,6)))"""
import numpy as np
from kit import rot, norm, spline
class Scope:
    """向きのある箱。o=底面の角ではなく『底面の中心』、s=(幅x, 高さy, 奥行z)、R=3x3 の向き、a=引き継ぐ属性"""
    __slots__ = ('o', 's', 'R', 'a', 'd')
    def __init__(self, o=(0, 0, 0), s=(1, 1, 1), R=None, a=None, d=0, yaw=None):
        self.o = np.asarray(o, float); self.s = np.asarray(s, float); self.R = np.asarray(R, float) if R is not None else (rot([0, 1, 0], yaw) if yaw is not None else np.eye(3)); self.a = dict(a or {}); self.d = d
    def at(s, x=0, y=0, z=0): """局所座標(m) → 世界""" ; return s.o + s.R @ np.array([x, y, z], float)
    def sub(s, x=0, y=0, z=0, w=None, h=None, d=None, yaw=0, **a):
        """局所のずらしと新しい寸法で子の箱を作る"""
        return Scope(s.at(x, y, z), s=(s.s[0] if w is None else w, s.s[1] if h is None else h, s.s[2] if d is None else d), R=s.R @ rot([0, 1, 0], yaw) if yaw else s.R, a={**s.a, **a}, d=s.d + 1)
    def _cut(s, L, sizes):
        ab = sum(q for q in sizes if not isinstance(q, str)); rel = sum(float(q[:-1]) for q in sizes if isinstance(q, str)); k = (L - ab) / rel if rel else 0; return [float(q[:-1]) * max(k, 0) if isinstance(q, str) else q for q in sizes]
    def split(s, ax, sizes):
        """軸 'x'|'y'|'z' に沿って割る。数=メートル、'1r'=残りの比"""
        k = 'xyz'.index(ax); L = s._cut(s.s[k], sizes); out = []; p = 0.0 if k == 1 else -s.s[k] / 2
        for l in L:
            c = np.zeros(3); c[k] = p if k == 1 else p + l / 2; q = s.s.copy(); q[k] = l; out.append(Scope(s.at(*c), s=q, R=s.R, a=s.a, d=s.d + 1)); p += l
        return out
    def repeat(s, ax, size, odd=False):
        """size に近い幅で隙間なく繰り返す"""
        k = 'xyz'.index(ax); n = max(1, int(round(s.s[k] / size))); n += odd and n % 2 == 0; return s.split(ax, ['1r'] * n)
    def polar(s, n, r=None, face=True, a0=0.0, w=None, h=None, d=None):
        """中心のまわりに n 個。各子の +z が外を向く"""
        r = min(s.s[0], s.s[2]) / 2 if r is None else r; w = 2 * r * np.tan(np.pi / max(n, 3)) if w is None else w; out = []
        for i in range(n): a = a0 + 360.0 * i / n; c = np.sin(np.radians(a)) * r, np.cos(np.radians(a)) * r; out.append(Scope(s.at(c[0], 0, c[1]), s=(w, s.s[1] if h is None else h, s.s[2] if d is None else d), R=s.R @ rot([0, 1, 0], a) if face else s.R, a={**s.a, 'i': i, 'n': n}, d=s.d + 1))
        return out
    def faces(s):
        """四つの側面の壁（幅×高さ×厚み0、+z が外）"""
        w, h, d = s.s; return [Scope(s.at(0, 0, d / 2), s=(w, h, 0), R=s.R, a=s.a, d=s.d + 1), Scope(s.at(w / 2, 0, 0), s=(d, h, 0), R=s.R @ rot([0, 1, 0], 90), a=s.a, d=s.d + 1), Scope(s.at(0, 0, -d / 2), s=(w, h, 0), R=s.R @ rot([0, 1, 0], 180), a=s.a, d=s.d + 1), Scope(s.at(-w / 2, 0, 0), s=(d, h, 0), R=s.R @ rot([0, 1, 0], -90), a=s.a, d=s.d + 1)]
    def M(s, size=None, unit=False, k=1.0):
        """部品を置く変換。size=部品の元寸(w,h,d) を与えると箱に合わせて伸縮、unit=True は単位寸法の部品、どちらも無ければ倍率 k"""
        q = s.s / np.asarray(size, float) if size is not None else (s.s if unit else np.broadcast_to(np.asarray(k, float), (3,))); return np.c_[s.R * np.where(np.abs(q) < 1e-9, 1e-3, q), s.o]
def along(curve, step, size=(1, 1, 1), off=0.0, a=None, up=(0, 1, 0), level=True, rep=None):
    """曲線に沿って step ごとに箱を並べる（+z が進行方向。右手系なので +x は進行方向に向かって左手。off=+x へのずらし）"""
    P = np.asarray(curve, float); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); n = max(1, int(round(L[-1] / step))) if rep is None else rep; c = (np.arange(n) + .5) * L[-1] / n; f = lambda q: np.stack([np.interp(q, L, P[:, k]) for k in range(3)], 1); e = L[-1] / n * .5; T = f(np.minimum(c + e, L[-1])) - f(np.maximum(c - e, 0)); Q = f(c); out = []
    for i in range(n):
        t = T[i].copy(); 
        if level: t[1] = 0
        z = norm(t); x = norm(np.cross(np.asarray(up, float), z)); y = np.cross(z, x); w = np.asarray(size, float).copy(); w[2] = L[-1] / n; out.append(Scope(Q[i] + x * off, s=w, R=np.stack([x, y, z], 1), a={**(a or {}), 'i': i, 'n': n, 't': c[i] / L[-1]}))
    return out
class Grammar:
    def __init__(s, bag, seed=0, maxdepth=24): s.bag, s.rg, s.rules, s.stat, s.maxd, s.deep = bag, np.random.default_rng(seed), {}, {}, maxdepth, 0
    def rule(s, sym, w=1.0, when=None):
        def deco(f): s.rules.setdefault(sym, []).append((w, when, f)); return f
        return deco
    def __call__(s, sym, sc, **a):
        if a: sc = Scope(sc.o, s=sc.s, R=sc.R, a={**sc.a, **a}, d=sc.d)
        if sc.d > s.maxd: return
        s.deep = max(s.deep, sc.d); L = [(w, f) for w, c, f in s.rules.get(sym, []) if c is None or c(sc)]; assert sym in s.rules, f'規則がない記号 {sym}'
        if not L: return
        s.stat[sym] = s.stat.get(sym, 0) + 1; w = np.array([x[0] for x in L], float); L[s.rg.choice(len(L), p=w / w.sum())][1](s, sc)
    def put(s, name, sc, size=None, unit=False, k=1.0, tint=None): """終端：部品 name を箱 sc に置く"""; s.bag.put(name, sc.M(size, unit, k), tint)
    def done(s): """導出の統計を袋に記す""" ; s.bag.log.update({'記号': len(s.rules), '規則': sum(len(v) for v in s.rules.values()), '導出回数': sum(s.stat.values()) + s.bag.log.get('導出回数', 0), '最大深さ': max(s.deep, s.bag.log.get('最大深さ', 0))}); return s.stat

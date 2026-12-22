# ホタル：モデル（発光する小さな立体）、渦と群れの運動（時刻 t の関数）、短い光の尾
from nf import *
import layout as L

GLOW = (.88, .19, 114)
CORE = (.96, .13, 108)
AXIS_TILT = math.radians(10)
TURNS = 2.25


def ell(r, c, nu=14, nv=20, cut=None):
    """軸方向 y の楕円体。cut=(y0,y1) 比率で一部だけ"""
    th = np.linspace(*(cut or (0.0, 1.0)), nu) * np.pi
    a = np.linspace(0, 2 * np.pi, nv, endpoint=False)
    T, A = np.meshgrid(th, a, indexing='ij')
    V = np.stack([r[0] * np.sin(T) * np.cos(A), -r[1] * np.cos(T), r[2] * np.sin(T) * np.sin(A)], -1).reshape(-1, 3) + c
    return V, [tuple(f) for f in grid_faces(nu, nv, close_v=True)]


def model(strength):
    """全長 14mm。頭が -Y、腹の先（発光部）が +Y。戻り値はメッシュ"""
    mb, n = material('NF_FF_Body')
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=ok(.24, .035, 300, 'ff_elytra'), Roughness=.32, Coat_Weight=.4))
    mp, n = material('NF_FF_Pronotum')
    n.out(n('ShaderNodeBsdfPrincipled', Base_Color=ok(.66, .12, 15, 'ff_pronotum'), Roughness=.4, Subsurface_Weight=.3, Subsurface_Scale=.002))
    mw, n = material('NF_FF_Wing')
    n.out(n.mixsh(.32, n('ShaderNodeBsdfTransparent', Color=ok(.96, .02, 110)), n('ShaderNodeBsdfPrincipled', {}, Base_Color=ok(.80, .05, 105, 'ff_wing'), Roughness=.25, Transmission_Weight=.5)))
    mg, n = material('NF_FF_Glow')
    # 発光部：芯は明るい黄、縁は黄緑。明るさは個体ごとの属性 b
    lw = n.new('ShaderNodeLayerWeight')
    n.put(lw.inputs['Blend'], .45)
    col = n.mix(lw.outputs['Facing'], ok(*CORE, 'firefly_core'), ok(*GLOW, 'firefly_glow'))
    b = n.attr('b', typ='INSTANCER')
    lp = n.new('ShaderNodeLightPath')
    # 画面と映り込みに見える明るさと、周囲を照らす強さを分ける（黄色かぶりを防ぐ）
    vis = n.m('MAXIMUM', lp.outputs['Is Camera Ray'], lp.outputs['Is Glossy Ray'])
    st = n.mixf(vis, strength[1], strength[0])
    n.out(n('ShaderNodeEmission', Color=col, Strength=n.m('MULTIPLY', st, b)))
    mg.cycles.emission_sampling = 'FRONT'
    parts, idx = [], []

    def add(g, k):
        parts.append(g)
        idx.extend([k] * len(g[1]))
    mm = .001
    add(ell((2.15 * mm, 4.3 * mm, 1.5 * mm), (0, 1.0 * mm, .55 * mm)), 0)          # 胴・鞘翅
    add(ell((1.75 * mm, 1.5 * mm, .95 * mm), (0, -3.6 * mm, .5 * mm)), 1)           # 前胸
    add(ell((.95 * mm, .95 * mm, .8 * mm), (0, -5.1 * mm, .2 * mm)), 0)             # 頭
    add(ell((1.75 * mm, 3.4 * mm, 1.35 * mm), (0, 4.6 * mm, -.25 * mm), 20, 26), 2)  # 発光部
    for sg in (1, -1):
        P = np.array([(sg * .4, -5.7, .5), (sg * 1.1, -6.6, .9), (sg * 1.9, -7.3, 1.0)]) * mm
        add(tube(P, [.13 * mm, .11 * mm, .07 * mm], 6), 0)
        # 翅：根元から斜め後ろへ開いた、反りのある薄い面
        u, v = np.meshgrid(np.linspace(0, 1, 12), np.linspace(0, 1, 7), indexing='ij')
        w = 2.7 * np.sin(np.pi * np.clip(u * .92 + .06, 0, 1)) ** .7
        X = sg * (1.0 + 8.2 * u)
        Y = -1.8 + 3.8 * u + (v - .35) * w
        Zq = 1.5 + 3.6 * u + .5 * np.sin(np.pi * u) - .5 * (v - .5) ** 2
        add((np.stack([X, Y, Zq], -1).reshape(-1, 3) * mm, [tuple(f) for f in grid_faces(12, 7)]), 3)
    V, F = join_geo(parts)
    return mesh_data('FF_model', V, F, mats=[mb, mp, mg, mw], mat_idx=idx)


# ───────── 渦：1本の細い帯が 2.25 周して昇る ─────────
def _radius(u):
    return np.interp(u, [0, .2, .4, .7, 1.0], [1.62, 1.32, 1.08, .86, .56])


def helix(u, th0=0.0):
    """帯の中心線。u=0 が水面近く、1 が頭上。石の中心を通る傾いた軸のまわり"""
    r = _radius(u)
    th = th0 + 2 * np.pi * TURNS * u
    P = np.stack([r * np.cos(th), r * np.sin(th) * .96, .10 + 2.50 * u], -1)
    c, s = math.cos(AXIS_TILT), math.sin(AXIS_TILT)      # 上端が奥（+Y）へ倒れる → 正面から輪が読める
    z = P[:, 2] - 1.1
    return np.stack([P[:, 0], P[:, 1] * c + z * s, 1.1 + z * c - P[:, 1] * s], -1)


class Swarm:
    def __init__(self, n_vortex=640, n_loose=60, n_forest=330, n_far=260, seed=21):
        r = np.random.default_rng(seed)
        self.r, self.nv = r, n_vortex
        self.u0 = r.uniform(0, 1, n_vortex) ** 1.22
        k = r.choice([.55, 1.0, 2.2], n_vortex, p=[.50, .38, .12])
        self.j = r.normal(size=(n_vortex, 3)) * (.062 * k)[:, None] * (1.25 - .55 * self.u0)[:, None]
        self.sp = r.uniform(.85, 1.15, n_vortex)
        self.ph = r.uniform(0, 2 * np.pi, n_vortex + n_loose + n_forest + n_far)
        self.per = r.uniform(1.9, 4.2, len(self.ph))
        a, d = r.uniform(0, 2 * np.pi, n_loose), r.uniform(1.1, 3.0, n_loose)
        loose = np.stack([d * np.cos(a), d * np.sin(a) * .8, r.uniform(.15, 2.6, n_loose)], -1)
        # 森：3〜8匹の群れ。高さは対数正規（中央0.9m）
        F = []
        while len(F) < n_forest:
            y = r.uniform(3.0, 17) if r.uniform() < .86 else r.uniform(-4.5, 3)
            x = r.normal(0, 2.6 + .42 * max(y, 0))
            if y < 3 and L.shore(x, y) < -1.2 and r.uniform() < .8:
                continue
            if abs(x + .1) < 1.0 and y < 2:
                continue
            h = float(np.clip(r.lognormal(math.log(.9), .45), .12, 4))
            for _ in range(r.integers(3, 9)):
                q = np.array([x, y, 0]) + r.normal(size=3) * [.75, .75, 0]
                g = max(float(L.ground(q[0], q[1])), 0)
                F.append([q[0], q[1], g + max(h + r.normal(0, .22), .10)])
        G = []
        while len(G) < n_far:                          # 奥の層：原画の「光の帯」
            y = r.uniform(13, 27)
            x = r.normal(0, 9)
            G.append([x, y, max(float(L.ground(x, y)), 0) + np.clip(r.lognormal(math.log(.75), .5), .1, 3)])
        self.base = np.concatenate([loose, np.array(F[:n_forest]), np.array(G)])
        self.k3 = r.uniform(0, 6.28, (len(self.base), 6))
        self.am = r.uniform(.10, .30, (len(self.base), 1))
        self.dim = np.concatenate([r.uniform(.55, 1.15, n_vortex), r.uniform(.6, 1.2, n_loose), r.uniform(.45, 1.1, n_forest), r.uniform(.4, .9, n_far)])
        self.size = np.concatenate([r.uniform(.80, 1.05, n_vortex), r.uniform(.9, 1.15, len(self.base))])
        # 遠い個体は、画面上で粒が消えないよう大きめにする
        dcam = np.linalg.norm(self.base - np.array([-.9, -7.6, 1.5]), axis=1)
        self.size[n_vortex:] *= np.clip(dcam / 9.0, 1, 2.7)

    def at(self, t, gather=1.0):
        """時刻 t[秒] の位置・進行方向・明るさ。gather 0→1 で散った状態から渦へ集まる"""
        u = np.mod(self.u0 + .016 * self.sp * t, 1.0)
        th = .30 * t
        P = helix(u, th)
        T = helix(np.minimum(u + .004, 1.02), th + .02) - P
        w = np.stack([np.sin(.9 * t + self.ph[:self.nv] + q) for q in (0, 2.1, 4.2)], -1) * .018
        P = P + self.j + w
        fade = smooth(0, .035, u) * (1 - smooth(.955, 1.0, u))
        if np.any(np.asarray(gather) < 1):
            far = P * [1.9, 1.7, 1.0] + np.stack([np.sin(self.ph[:self.nv] * 3), np.cos(self.ph[:self.nv] * 5), .5 * np.sin(self.ph[:self.nv] * 7)], -1) * .9
            far[:, 2] = np.maximum(far[:, 2], .12)
            g = smooth(0, 1, np.clip(gather * 1.5 - .5 * self.u0, 0, 1))[:, None]
            P = far * (1 - g) + P * g
        B = self.base + self.am * np.stack([np.sin(.62 * t + self.k3[:, i]) + .5 * np.sin(1.31 * t + self.k3[:, i + 3]) for i in range(3)], -1) * [1, 1, .55]
        D = np.stack([np.cos(.62 * t + self.k3[:, i]) for i in range(3)], -1) * [1, 1, .5]
        pos = np.concatenate([P, B])
        d = np.concatenate([T / (np.linalg.norm(T, axis=1, keepdims=True) + 1e-9), D / (np.linalg.norm(D, axis=1, keepdims=True) + 1e-9)])
        # 明滅：なめらかに息づく。渦の個体はほぼ点きっぱなし
        bl = .5 + .5 * np.sin(2 * np.pi * t / self.per + self.ph)
        br = self.dim * np.where(np.arange(len(pos)) < self.nv, .55 + .45 * bl, .12 + .88 * smooth(.12, .75, bl))
        br[:self.nv] *= np.where(np.asarray(gather) < 1, np.maximum(fade, .3), fade)
        return pos, d, br


def rot_euler(d):
    """頭(-Y)が進行方向 d を向く XYZ オイラー角。腹の先は少し下がる"""
    yaw = np.arctan2(d[:, 0], -d[:, 1])
    pit = -np.arcsin(np.clip(d[:, 2], -1, 1)) * .5 - .25
    return np.stack([pit, np.zeros(len(d)), yaw], -1)


def keep_face_clear(pos, br, cam, face, rx=.24, rz=.30):
    """カメラから見て顔の楕円に重なる、顔より手前の粒を消灯する"""
    cam, face = np.array(cam, float), np.array(face, float)
    f = face - cam
    D = np.linalg.norm(f)
    f /= D
    rt = np.cross(f, [0, 0, 1.0])
    rt /= np.linalg.norm(rt)
    up = np.cross(rt, f)
    q = pos - cam
    dep = q @ f
    k = D / np.maximum(dep, .05)
    e = ((q @ rt) * k / rx) ** 2 + ((q @ up) * k / rz) ** 2
    hit = (dep > .02) & (dep < D + .12) & (e < 1)
    return np.where(hit, 0.0, br)


def trails(sw, t, br, strength, share=.36, seed=5):
    """渦の個体の一部に付く 3〜8cm の光の尾。軌道に沿う先細りの立体の管"""
    r = np.random.default_rng(seed)
    nv = sw.nv
    pick = np.nonzero((r.uniform(size=nv) < share) & (br[:nv] > .05))[0]
    dur = r.uniform(.05, .15, nv)
    K = 9
    Q = np.stack([sw.at(t - dur.max() * (1 - k / (K - 1)))[0][:nv] for k in range(K)], 1)     # 共通の時間幅で標本化
    m, n = material('NF_FF_Trail')
    lp = n.new('ShaderNodeLightPath')
    vis = n.m('MAXIMUM', lp.outputs['Is Camera Ray'], lp.outputs['Is Glossy Ray'])
    n.out(n('ShaderNodeEmission', Color=ok(*GLOW, 'firefly_glow'), Strength=n.m('MULTIPLY', n.m('MULTIPLY', n.attr('b'), strength[0]), n.m('MULTIPLY', vis, .22))))
    parts, b = [], []
    for i in pick:
        L_ = r.uniform(.025, .075)
        P = Q[i]
        d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P[::-1], axis=0), axis=1))])
        # 進行方向と逆へ L_ だけさかのぼる（足りない分は接線で延長）
        T = P[-1] - P[-2]
        T = T / (np.linalg.norm(T) + 1e-9)
        s = np.linspace(0, L_, K)
        C = np.stack([np.interp(s, d, P[::-1][:, a]) for a in range(3)], 1)
        over = s > d[-1]
        if over.any():
            T0 = (P[0] - P[1]) / (np.linalg.norm(P[0] - P[1]) + 1e-9)
            C[over] = P[0] + T0 * (s[over] - d[-1])[:, None]
        V, F = tube(C, .00085 * (1 - .80 * np.linspace(0, 1, K)), 6)
        parts.append((V, F))
        b.append(np.repeat(br[i] * (1 - np.linspace(0, 1, K)) ** 1.5, 6))
    V, F = join_geo(parts)
    return bpy.data.objects.new('FireflyTrails', mesh_data('FireflyTrails', V, F, mats=[m], attrs={'b': np.concatenate(b)}))

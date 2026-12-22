"""場面：配置・物質・光・カメラを一か所で決める。光は 鍵=朝日の暖色 / 充填=氷窓の寒色 / 環境=天と地で色分け。"""
from look import *
import stance, cloth, dress, hair, jewel, sys, ground
YAWU = -14.0; SCU = .93; PL = .10
def uni_place():
    """鼻梁の一点を指先に合わせる"""
    tip = np.load(os.path.join(CACHE, 'posed.npz'))['tip']; an = np.radians(-50); a = np.array([np.cos(an), np.sin(an), 0]); n = np.array([-a[1], a[0], 0]); p = np.array([.405, 1.535, 0]) + a * .455 * .60 + n * .455 * .082 + np.array([0, 0, .455 * .128]); R = rot([0, 1, 0], YAWU); t = tip - R @ (p * SCU); t[1] = PL; print('nose y', (p * SCU)[1] + PL, 'tip y', tip[1], 'uni at', t); return R * SCU, t
ICE = dict(kind='glass', ior=1.31, rough=.06, sig_a=[1.9, .50, .22], sig_s=1.2, g=.75, cloud=.95, cloud_f=5)
MATS2 = dict(
 eyeice=dict(col=lcl(.36, .070, 262), rough=.10, f0=.045),
 dawn=dict(col=[.001, .001, .001], f0=0, emit=[1, 1, 1]),
 gobo=dict(col=lcl(.62, .05, 245), rough=.9, f0=.01, cam_hide=True),
 snow=dict(col=lcl(.918, .029, 274), rough=.7, f0=.02, glint=.05, glint_size=.0009), floor=dict(col=[1, 1, 1], rough=.72, f0=.02, glint=.05, glint_size=.0007),
 water=dict(kind='glass', rough=.0, ior=1.333, shadow_skip=True, sig_a=[1.4, .45, .18]),
 brick=dict(kind='glass', ior=1.31, rough=.30, sig_a=[1.6, .42, .30], sig_s=0),
 arcade=dict(ICE, rough=.035, sig_s=1.6, cloud=.97, cloud_f=5, cloud_y=.4, sig_a=[1.7, .47, .25], frost=.05), pillar=dict(ICE, rough=.03, sig_s=.8, sig_a=[1.5, .43, .24]), pvoid=dict(ICE, cavity=True, rough=.04, sig_s=0, sig_a=[1.5, .43, .24]),
 unicorn=dict(ICE, rough=.24, sig_s=34, g=.45, cloud=.8, cloud_f=6, sig_a=[1.25, .36, .14], frost=.27, frost_col=lcl(.935, .036, 252), clear=[*np.load(os.path.join(CACHE, 'posed.npz'))['tip'], .36]), base=dict(ICE, rough=.07, sig_s=1.6, cloud=.95, cloud_f=6, sig_a=[3.6, 1.05, .40]), void=dict(ICE, cavity=True, rough=.05, sig_s=0, sig_a=[3.6, 1.05, .40]), swan=dict(ICE, rough=.12, sig_s=16, g=.6, cloud=.8, cloud_f=9, sig_a=[1.3, .36, .16]), plinth=dict(ICE, rough=.07, sig_s=5, sig_a=[1.7, .52, .19], frost=.06),
 chand=dict(ICE, rough=.05, sig_s=3, sig_a=[1.2, .3, .2]), crystal=dict(kind='glass', rough=.0, ior=1.45, disp=.05, sig_a=[.6, .15, .1]),
 flame=dict(col=[.001, .001, .001], f0=0, emit=[30, 30, 30]),
 satin=dict(col=lcl(.775, .098, 5), rough=.50, f0=.050, spec=[1.0, .82, .84], sheen=[.16, .09, .10], sheen_rough=.35, aniso=.55), tulle=dict(col=lcl(.86, .062, 8), rough=.6, trans=.5, f0=.03),
 petal=dict(col=[1, 1, 1], rough=.50, f0=.025, trans=.42, trans_col=lcl(.97, .02, 60), sheen=[.05, .05, .05]), leaf=dict(col=[1, 1, 1], rough=.42, f0=.035, trans=.35, trans_col=lcl(.95, .06, 120)))
def objects(parts):
    o = []; R, t = uni_place()
    if 'princess' in parts: o += person() + [dict(file='hair', mat='hair')] + [dict(file=k, mat=m) for k, m in hair.PARTS + jewel.PARTS]
    if 'dress' in parts: o += DRESS()
    if 'uni' in parts: o += UNI(R, t)
    if 'hall' in parts:
        o += [dict(file='hall_shell', mat='snow'), dict(file='hall_end', mat='snow'), dict(file='hall_bricks', mat='brick')]; A = []
        for z in (-4.6, -2.65, -.70): pass
        for x, s in ((-2.75, 1), (2.75, -1)):
            for z in (-4.9, -2.95, -1.0): r = rot([0, 1, 0], -90); A.append(np.concatenate([r, np.array([[x], [.0], [z]])], 1))
        o += [dict(file='hall_arcade', mat='arcade', insts=insts('arc', A))]
        o += [dict(file='hall_pillar', mat='pillar', insts=insts('pil', [np.concatenate([np.eye(3), np.array([[x], [0], [z]])], 1) for x, z in ((-2.33, 1.55), (2.27, 1.35))]))]
        o += [dict(file='veil', mat='pvoid', insts=os.path.join(CACHE, 'veil.ins')), dict(file='voids', mat='pvoid', insts=os.path.join(CACHE, 'pbub.ins'))]
        c = np.array([-.15, 2.62, -2.2]); o += [dict(file='chand', mat='chand', insts=insts('ch', [np.concatenate([np.eye(3), c[:, None]], 1)])), dict(file='chand_beads', mat='crystal', insts=insts('ch', [np.concatenate([np.eye(3), c[:, None]], 1)]))]; b = np.fromfile(os.path.join(CACHE, 'chand_x.ins'), np.float32).reshape(-1, 15); m = b[:, :12].reshape(-1, 3, 4).copy(); m[:, :, 3] += c; o.append(dict(file='crystal', mat='crystal', insts=insts('ch_x', m))); fl = np.load(os.path.join(CACHE, 'chand_flames.npy')) + c; o += [dict(file='flame', mat='flame', insts=insts('flames', [np.concatenate([np.eye(3), q[:, None] - [[0], [.012], [0]]], 1) for q in fl])), dict(file='chain', mat='silver', insts=insts('ch', [np.concatenate([np.eye(3), c[:, None]], 1)]))]
        for (x, z, a, s) in ((1.95, -1.7, 158, 1.12), (-2.0, -1.9, 18, 1.12)): r = rot([0, 1, 0], a) * s; o += [dict(file='swan', mat='swan', insts=insts(f'sw{a}', [np.concatenate([r, np.array([[x], [.790], [z]])], 1)])), dict(file='plinth', mat='plinth', insts=insts(f'pl{a}', [np.concatenate([np.eye(3) * .95, np.array([[x], [.012], [z]])], 1)]))]
    gobo(); dawn(); o += [dict(file='gobo', mat='gobo'), dict(file='dawn', mat='dawn')]
    if 'floor' in parts:
        o += [dict(file='floor', mat='floor'), dict(file='water', mat='water')]; o += [dict(file=k, mat='leaf' if k[0] == 'g' else 'petal', insts=i) for k, i in json.load(open(os.path.join(CACHE, 'flora.json')))]
    return o
def UNI(R, t): return [dict(file='unicorn', mat='unicorn'), dict(file='uni_eye', mat='eyeice'), dict(file='base', mat='base'), dict(file='voids', mat='void', insts=os.path.join(CACHE, 'voids.ins')), dict(file='drops', mat='water')]
def DRESS():
    if os.path.exists(path('dr_satin')): return [dict(file=k, mat=m) for k, m in dress.PARTS]
    f = dress.bodyfield(); th, vv, surf = dress.bodice(f); T, V = np.meshgrid(th, np.linspace(0, 1, 300), indexing='ij'); mesh('t_bod', surf(T.ravel(), V.ravel()), cloth.gridtris(len(th), 300)[:, ::-1]); o = [dict(file='t_bod', mat='satin')]
    d = np.load(os.path.join(CACHE, 'sk_satin.npz')); mesh('t_sk_satin', d['X'], cloth.gridtris(int(d['nu']), int(d['nv']))); return o + [dict(file='t_sk_satin', mat='satin')]
SUN = np.array([-5.6, 6.3, 9.0]); AIM = np.array([-.25, .95, .15])
def panel(c, to, w, h, le, **k):
    """中心 c から to を向く w×h の面光源"""
    F = norm(np.subtract(to, c)); U = norm(np.cross(F, [0, 1, 0])); V = np.cross(U, F); p = np.array(c) - U * w / 2 + V * h / 2; return dict(p=list(map(float, p)), u=list(map(float, U * w)), v=list(map(float, -V * h)), le=le, **k)
def gobo():
    """朝日の通り道：画角の外に建つ雪壁の三連の尖頭窓。床と壁に光の窓模様を落とす"""
    F = norm(AIM - SUN); U = norm(np.cross(F, [0, 1, 0])); V = np.cross(U, F); O = AIM - F * 5.4; n = 520; a = np.linspace(-6, 6, n); A, B = np.meshgrid(a, a, indexing='ij')
    def win(cx, hw, y0, y1): d = np.abs(A - cx); top = y1 - (d / hw) ** 1.7 * hw * .9; return (d < hw) & (B > y0) & (B < top)
    hole = win(.0, 1.20, -1.55, 1.65) | win(-2.15, .55, -1.3, 1.0) | win(2.05, .50, -1.3, 1.0) | win(-3.7, .45, -1.3, .8) | win(3.4, .45, -1.3, .8); P = (O + A[..., None] * U + B[..., None] * V).reshape(-1, 3); q = np.arange(n * n).reshape(n, n); k = ~hole[:-1, :-1]; I = np.concatenate([np.stack([q[:-1, :-1][k], q[1:, :-1][k], q[1:, 1:][k]], 1), np.stack([q[:-1, :-1][k], q[1:, 1:][k], q[:-1, 1:][k]], 1)]); mesh('gobo', P, I)
def dawn():
    """窓の外の夜明け空：地平の淡い桃から天頂の青へ。氷レンガ越しににじんで見える発光面"""
    n = 160; x = np.linspace(-4.2, 3.6, n); y = np.linspace(-1, 6, n); X, Y = np.meshgrid(x, y, indexing='ij'); r = np.hypot((X - .75) / 1.9, (Y - .55) / 1.45); w = np.exp(-r ** 1.7)[..., None]; v = ss(.3, 4.6, Y)[..., None]
    up, mid, low = light(.72, .100, 252, .70), light(.86, .066, 238, 1.25), light(.94, .070, 54, 3.1); rose = np.array(light(.87, .085, 338, 2.0)); sky = np.array(up) * v + np.array(mid) * (1 - v); q1, q2 = ss(.02, .46, w), ss(.38, .95, w); C = (sky * (1 - q1) + rose * q1) * (1 - q2) + np.array(low) * q2;   # 青と桃を直に混ぜると灰になる → 薔薇色を経由
    P = np.stack([X, Y, 0 * X - 7.2], -1).reshape(-1, 3); q = np.arange(n * n).reshape(n, n); I = np.concatenate([np.stack([q[:-1, :-1], q[1:, :-1], q[1:, 1:]], -1).reshape(-1, 3), np.stack([q[:-1, :-1], q[1:, 1:], q[:-1, 1:]], -1).reshape(-1, 3)]); mesh('dawn', P, I, C=C.reshape(-1, 3))
def lights():
    return [panel(SUN, AIM, .95, .95, light(.95, .058, 64, 600), cam=False, wide=6.5),                                  # 鍵：朝日（左手前の高窓を通る・暖色）
            panel([-1.88, .44, 1.38], [.58, 1.50, .10], .50, .80, light(.97, .038, 70, 36), cam=False, focus=5),             # 高窓の返し：瞳に映る小さな窓（位置は視線と画角の反射から逆算）
            dict(p=[-2.6, 4.6, -4.8], u=[4.6, 0, 0], v=[0, 0, 5.4], le=light(.84, .072, 250, .62), cam=False),                # 天窓：雪の天井から降りる青い空
            dict(p=[3.4, 1.4, 3.2], u=[0, 2.0, 0], v=[-.9, 0, 1.4], le=light(.82, .075, 262, 1.6), cam=False),               # 充填：右手前からの寒色
            dict(p=[-3.1, .15, -4.6], u=[0, .5, 0], v=[0, 0, 2.6], le=light(.66, .13, 300, .8), cam=False)]                  # 側廊の足元に菫色（原画の広間の色）
ENV = dict(up=light(.80, .075, 252, .55), mid=light(.82, .065, 246, .40), down=light(.62, .08, 298, .24), fog=.0075, fog_g=.5)
CAMS = dict(hem=cam([.30, .75, 3.1], [.42, .03, .75], 15, aperture=.001), eye=cam([-.36, 1.52, 1.55], [.5425, 1.4850, .176], 1.10, aperture=.0008), stitch=cam([.0, 1.20, 1.45], [0.5648, 1.1085, 0.1505], 1.75, aperture=.0010), full=cam([-.10, 1.28, 5.6], [-.16, 1.08, 0], 26, aperture=.012, focus=5.45), port=cam([-.42, 1.52, 1.75], [.52, 1.45, .10], 17, aperture=.0022, focus=1.80), bust=cam([-.55, 1.42, 2.4], [.40, 1.28, .10], 20, aperture=.0022, focus=2.42),
 hand=cam([-.35, 1.55, 1.35], [.00, 1.36, .22], 17, aperture=.006, focus=1.2), floor=cam([-.62, .52, 3.15], [-.50, .10, 1.2], 30, aperture=.005, focus=1.75), bloom=cam([1.20, .46, 2.62], [.28, .14, .95], 27, aperture=.005, focus=1.55), emb=cam([.0, 1.20, 1.45], [.555, 1.115, .12], 10.5, aperture=.004, focus=1.38), face=cam([-.36, 1.52, 1.55], [.555, 1.468, .10], 11.5, aperture=.005, focus=1.66), lhand=cam([.2, 1.05, 2.2], [.72, .86, .28], 11, aperture=.004, focus=1.95), swan=cam([1.0, 1.3, 1.6], [1.93, 1.05, -1.7], 20), chand=cam([-.12, 1.9, 2.2], [-.15, 2.85, -2.2], 28), dress=cam([-.1, 1.05, 2.5], [.50, .72, .2], 22, aperture=.004, focus=2.3), uni=cam([-.9, 1.25, 4.2], [-.72, .98, 0], 30), wide=cam([-.12, 1.44, 6.7], [-.12, 1.25, 0], 30.5, aperture=.012, focus=6.45), touch=cam([-.42, 1.50, 1.62], [-.03, 1.375, .16], 18, aperture=.006, focus=1.45))
def scene(view='full', parts=('princess', 'dress', 'uni', 'hall', 'floor'), **kw):
    m = dict(MATS); m.update(MATS2); m.update(hair.MATS); m.update(getattr(dress, 'MATS', {})); return dict(objects=objects(parts), materials=m, lights=lights(), env=ENV, cam=CAMS[view] if isinstance(view, str) else view, **kw)
if __name__ == '__main__':
    v = sys.argv[1]; w, h, spp = [int(x) for x in sys.argv[2:5]]; mode = sys.argv[5] if len(sys.argv) > 5 and sys.argv[5] != 'x' else ''; crop = [float(x) for x in sys.argv[6].split(',')] if len(sys.argv) > 6 else None
    print(peek(scene(v), 's_' + v, w, h, spp, crop=crop, mode=mode))

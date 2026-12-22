"""場面：配置・物質・光・カメラを一か所で決める。光は 鍵=朝日の暖色 / 充填=氷窓の寒色 / 環境=天と地で色分け。"""
from look import *
import stance, cloth, dress, hair, sys, ground
YAWU = -14.0; SCU = .93; PL = .10
def uni_place():
    """鼻梁の一点を指先に合わせる"""
    tip = np.load(os.path.join(CACHE, 'posed.npz'))['tip']; an = np.radians(-50); a = np.array([np.cos(an), np.sin(an), 0]); n = np.array([-a[1], a[0], 0]); p = np.array([.405, 1.535, 0]) + a * .455 * .62 + n * .455 * .100; R = rot([0, 1, 0], YAWU); t = tip - R @ (p * SCU); t[1] = PL; print('nose y', (p * SCU)[1] + PL, 'tip y', tip[1], 'uni at', t); return R * SCU, t
ICE = dict(kind='glass', ior=1.31, rough=.06, sig_a=[2.3, .52, .36], sig_s=1.2, g=.75, cloud=.95, cloud_f=5)
MATS2 = dict(
 snow=dict(col=lcl(.945, .012, 235), rough=.7, f0=.02, glint=.05, glint_size=.0009), floor=dict(col=[1, 1, 1], rough=.72, f0=.02, glint=.05, glint_size=.0007),
 water=dict(kind='glass', ior=1.333, shadow_skip=True, sig_a=[1.5, .35, .25]),
 brick=dict(kind='glass', ior=1.31, rough=.30, sig_a=[1.6, .42, .30], sig_s=0),
 arcade=dict(ICE, rough=.16, sig_s=9, cloud=.9, cloud_f=4), pillar=dict(ICE, rough=.05, sig_s=1.5, sig_a=[2.6, .75, .42]),
 unicorn=dict(ICE, rough=.14, sig_s=26, g=.6, cloud=.85, cloud_f=7, sig_a=[1.5, .36, .24]), swan=dict(ICE, rough=.12, sig_s=16, g=.6, cloud=.8, cloud_f=9, sig_a=[1.6, .38, .24]), plinth=dict(ICE, rough=.05, sig_s=2.5, sig_a=[4.2, 1.0, .5]),
 chand=dict(ICE, rough=.05, sig_s=3, sig_a=[1.2, .3, .2]), crystal=dict(kind='glass', ior=1.45, disp=.05, sig_a=[.6, .15, .1]),
 flame=dict(col=[0, 0, 0], f0=0, emit=light(.90, .10, 72, 26)),
 satin=dict(col=lcl(.775, .098, 5), rough=.50, f0=.050, spec=[1.0, .82, .84], sheen=[.16, .09, .10], sheen_rough=.35, aniso=.55), tulle=dict(col=lcl(.86, .062, 8), rough=.6, trans=.5, f0=.03),
 petal=dict(col=[1, 1, 1], rough=.50, f0=.025, trans=.42, trans_col=lcl(.97, .02, 60), sheen=[.05, .05, .05]), leaf=dict(col=[1, 1, 1], rough=.42, f0=.035, trans=.35, trans_col=lcl(.95, .06, 120)))
def objects(parts):
    o = []; R, t = uni_place()
    if 'princess' in parts: o += person() + [dict(file='hair', mat='hair')]
    if 'dress' in parts: o += DRESS()
    if 'uni' in parts: o += UNI(R, t)
    if 'hall' in parts:
        o += [dict(file='hall_shell', mat='snow'), dict(file='hall_end', mat='snow'), dict(file='hall_bricks', mat='brick')]; A = []
        for z in (-4.6, -2.65, -.70): pass
        for x, s in ((-2.75, 1), (2.75, -1)):
            for z in (-4.9, -2.95, -1.0): r = rot([0, 1, 0], -90); A.append(np.concatenate([r, np.array([[x], [.0], [z]])], 1))
        o += [dict(file='hall_arcade', mat='arcade', insts=insts('arc', A))]
        o += [dict(file='hall_pillar', mat='pillar', insts=insts('pil', [np.concatenate([np.eye(3), np.array([[x], [0], [z]])], 1) for x, z in ((-2.35, 1.55), (2.45, 1.35))]))]
        c = np.array([-.15, 2.62, -2.2]); o += [dict(file='chand', mat='chand', insts=insts('ch', [np.concatenate([np.eye(3), c[:, None]], 1)])), dict(file='chand_beads', mat='crystal', insts=insts('ch', [np.concatenate([np.eye(3), c[:, None]], 1)]))]; b = np.fromfile(os.path.join(CACHE, 'chand_x.ins'), np.float32).reshape(-1, 15); m = b[:, :12].reshape(-1, 3, 4).copy(); m[:, :, 3] += c; o.append(dict(file='crystal', mat='crystal', insts=insts('ch_x', m))); fl = np.load(os.path.join(CACHE, 'chand_flames.npy')) + c; spheres('flames', fl, .013); o.append(dict(file='flames', mat='flame'))
        for (x, z, a, s) in ((1.95, -1.7, 158, 1.12), (-2.0, -1.9, 18, 1.12)): r = rot([0, 1, 0], a) * s; o += [dict(file='swan', mat='swan', insts=insts(f'sw{a}', [np.concatenate([r, np.array([[x], [.843 * .95], [z]])], 1)])), dict(file='plinth', mat='plinth', insts=insts(f'pl{a}', [np.concatenate([np.eye(3) * .95, np.array([[x], [.012], [z]])], 1)]))]
    if 'floor' in parts:
        o += [dict(file='floor', mat='floor'), dict(file='water', mat='water')]; o += [dict(file=k, mat='leaf' if k[0] == 'g' else 'petal', insts=i) for k, i in json.load(open(os.path.join(CACHE, 'flora.json')))]
    return o
def UNI(R, t): return [dict(file='unicorn', mat='unicorn')]
def DRESS():
    if os.path.exists(path('dr_satin')): return [dict(file=k, mat=m) for k, m in dress.PARTS]
    f = dress.bodyfield(); th, vv, surf = dress.bodice(f); T, V = np.meshgrid(th, np.linspace(0, 1, 300), indexing='ij'); mesh('t_bod', surf(T.ravel(), V.ravel()), cloth.gridtris(len(th), 300)[:, ::-1]); o = [dict(file='t_bod', mat='satin')]
    d = np.load(os.path.join(CACHE, 'sk_satin.npz')); mesh('t_sk_satin', d['X'], cloth.gridtris(int(d['nu']), int(d['nv']))); return o + [dict(file='t_sk_satin', mat='satin')]
def lights():
    fl = np.load(os.path.join(CACHE, 'chand_flames.npy')) + [-.15, 2.62, -2.2]
    return [dict(p=[-3.5, 1.7, 2.6], u=[0, 1.9, .5], v=[1.5, 0, 1.7], le=light(.95, .062, 68, 17), cam=False),     # 朝日（左手前の高窓）
            dict(p=[-2.6, .0, -6.0], u=[4.6, 0, 0], v=[0, 4.6, 0], le=light(.95, .022, 215, 3.4), nee=False),              # 氷窓の外光
            dict(p=[3.4, 1.4, 3.2], u=[0, 2.0, 0], v=[-.9, 0, 1.4], le=light(.86, .06, 250, 1.5), cam=False)]                # 右手前からの寒色
ENV = dict(up=light(.80, .045, 235, .55), mid=light(.80, .035, 230, .42), down=light(.60, .05, 300, .25), fog=.012, fog_g=.45)
CAMS = dict(full=cam([-.10, 1.28, 5.6], [-.16, 1.08, 0], 26, aperture=.012, focus=5.45), port=cam([-.42, 1.52, 1.75], [.52, 1.45, .10], 17, aperture=.006, focus=1.90), bust=cam([-.55, 1.42, 2.4], [.40, 1.28, .10], 20, aperture=.006, focus=2.5),
 hand=cam([-.35, 1.55, 1.35], [.00, 1.36, .22], 17, aperture=.006, focus=1.2), floor=cam([-.45, .55, 2.6], [-.45, .06, .75], 26, aperture=.006, focus=1.9), uni=cam([-.6, 1.3, 3.2], [-.55, 1.15, 0], 26))
def scene(view='full', parts=('princess', 'dress', 'uni', 'hall', 'floor'), **kw):
    m = dict(MATS); m.update(MATS2); m.update(hair.MATS); m.update(getattr(dress, 'MATS', {})); return dict(objects=objects(parts), materials=m, lights=lights(), env=ENV, cam=CAMS[view] if isinstance(view, str) else view, **kw)
if __name__ == '__main__':
    v = sys.argv[1]; w, h, spp = [int(x) for x in sys.argv[2:5]]; mode = sys.argv[5] if len(sys.argv) > 5 and sys.argv[5] != 'x' else ''; crop = [float(x) for x in sys.argv[6].split(',')] if len(sys.argv) > 6 else None
    print(peek(scene(v), 's_' + v, w, h, spp, crop=crop, mode=mode))
